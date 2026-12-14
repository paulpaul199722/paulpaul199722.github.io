import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { createPortal } from 'react-dom';
import {
  CheckCircle2,
  Clock,
  RotateCcw,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import { useAppStore } from '../../context/AppStore';
import { useSpeech } from '../../hooks/useSpeech';
import {
  AnimatePresence,
  AudioWaveform,
  DUR_BASE,
  DUR_FAST,
  EASE_DRAWER,
  EASE_OUT_EXPO,
  IS_TEST_ENV,
  MotionCollapse,
  SPRING_SHEET,
  SPRING_SNAPPY,
  SparkleBurst,
  TRANSITION_REDUCED,
  animate,
  m,
  useDragControls,
  useIsPresent,
  useMotionValue,
  useReducedMotion,
  type PanInfo,
} from '../../lib/motion';
import { playSparkle, playTap } from '../../lib/soundFx';
import { normalizeHarvestLemma } from '../../lib/storage';
import {
  normalizeLookupToken,
  requestContextualWordExplain,
  type WordLookupResult,
} from '../../lib/wordLookup';
import { Badge, Button, MarkdownView } from '../ui';
import type {
  WordLookupRequest,
  WordLookupToastTone,
} from './WordLookupContext';

export interface WordLookupPopoverProps {
  request: WordLookupRequest | null;
  result: WordLookupResult | null;
  isLoadingLexicon: boolean;
  onClose: () => void;
  onToast?: (msg: string, tone?: WordLookupToastTone) => void;
}

export interface DesktopPopoverPosition {
  top: number;
  left: number;
  width: number;
  maxHeight: number;
  placement: 'bottom' | 'top';
}

const DESKTOP_GAP_PX = 8;
const VIEWPORT_MARGIN_PX = 12;
const DESKTOP_MAX_WIDTH_PX = 368;
const DESKTOP_ESTIMATED_HEIGHT_PX = 280;
const SHEET_DISMISS_OFFSET_PX = 84;
const SHEET_DISMISS_VELOCITY_PX = 420;

const INTERACTIVE_DRAG_IGNORE_SELECTOR =
  'button, a, input, select, textarea, [role="button"], [data-drag-ignore]';

const LOOKUP_POS_LABELS: Record<string, string> = {
  n: '名詞',
  noun: '名詞',
  v: '動詞',
  verb: '動詞',
  adj: '形容詞',
  adv: '副詞',
  prep: '介詞',
  conj: '連詞',
  pron: '代詞',
  det: '限定詞',
  aux: '助動詞',
  interj: '感嘆詞',
  num: '數詞',
  phr: '詞組',
  phrase: '詞組',
};

function formatPosLabel(pos: string): string {
  const key = pos.trim().toLowerCase();
  return LOOKUP_POS_LABELS[key] ?? pos.trim();
}

function readIsMobileLookupViewport(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return Boolean(window.matchMedia('(max-width: 639px)')?.matches);
}

function useIsMobileLookupViewport(): boolean {
  const [isMobile, setIsMobile] = useState<boolean>(readIsMobileLookupViewport);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }
    const media = window.matchMedia('(max-width: 639px)');
    if (!media) return;
    setIsMobile(Boolean(media.matches));
    const onChange = (event: MediaQueryListEvent) => setIsMobile(event.matches);
    media.addEventListener?.('change', onChange);
    return () => media.removeEventListener?.('change', onChange);
  }, []);

  return isMobile;
}

/**
 * Pure desktop positioning calculator with smart below/above placement (8px gap)
 * and strict 12px viewport clamping so the popover never creates horizontal overflow.
 */
export function computeDesktopPopoverPosition(
  anchorRect: Pick<DOMRect, 'top' | 'bottom' | 'left' | 'right' | 'width' | 'height'> | null | undefined,
  measuredWidth: number,
  measuredHeight: number,
  viewportWidth: number,
  viewportHeight: number
): DesktopPopoverPosition {
  const safeViewportWidth = Math.max(viewportWidth || 1024, 320);
  const safeViewportHeight = Math.max(viewportHeight || 768, 320);
  const maxAllowedWidth = Math.max(240, safeViewportWidth - VIEWPORT_MARGIN_PX * 2);
  const width = Math.min(
    measuredWidth > 0 ? measuredWidth : DESKTOP_MAX_WIDTH_PX,
    DESKTOP_MAX_WIDTH_PX,
    maxAllowedWidth
  );
  const maxHeight = Math.max(220, safeViewportHeight - VIEWPORT_MARGIN_PX * 2);
  const effectiveHeight = Math.min(
    measuredHeight > 0 ? measuredHeight : DESKTOP_ESTIMATED_HEIGHT_PX,
    maxHeight
  );

  const hasValidRect =
    Boolean(anchorRect) &&
    Number.isFinite(anchorRect!.left) &&
    Number.isFinite(anchorRect!.top) &&
    (anchorRect!.width > 0 ||
      anchorRect!.height > 0 ||
      anchorRect!.top > 0 ||
      anchorRect!.left > 0);

  if (!hasValidRect || !anchorRect) {
    return {
      top: Math.max(
        VIEWPORT_MARGIN_PX,
        Math.min(
          Math.round(safeViewportHeight * 0.2),
          safeViewportHeight - effectiveHeight - VIEWPORT_MARGIN_PX
        )
      ),
      left: Math.max(
        VIEWPORT_MARGIN_PX,
        Math.round((safeViewportWidth - width) / 2)
      ),
      width,
      maxHeight,
      placement: 'bottom',
    };
  }

  const anchorCenterX = anchorRect.left + anchorRect.width / 2;
  const rawLeft = anchorCenterX - width / 2;
  const left = Math.round(
    Math.max(
      VIEWPORT_MARGIN_PX,
      Math.min(rawLeft, safeViewportWidth - width - VIEWPORT_MARGIN_PX)
    )
  );

  const spaceBelow =
    safeViewportHeight - anchorRect.bottom - DESKTOP_GAP_PX - VIEWPORT_MARGIN_PX;
  const spaceAbove = anchorRect.top - DESKTOP_GAP_PX - VIEWPORT_MARGIN_PX;

  const placement: 'bottom' | 'top' =
    spaceBelow >= effectiveHeight || spaceBelow >= spaceAbove ? 'bottom' : 'top';

  const rawTop =
    placement === 'bottom'
      ? anchorRect.bottom + DESKTOP_GAP_PX
      : anchorRect.top - DESKTOP_GAP_PX - effectiveHeight;

  const top = Math.round(
    Math.max(
      VIEWPORT_MARGIN_PX,
      Math.min(rawTop, safeViewportHeight - effectiveHeight - VIEWPORT_MARGIN_PX)
    )
  );

  return {
    top,
    left,
    width,
    maxHeight,
    placement,
  };
}

interface WordLookupSurfaceProps {
  request: WordLookupRequest;
  result: WordLookupResult;
  isLoadingLexicon: boolean;
  isMobile: boolean;
  onClose: () => void;
  onToast?: (msg: string, tone?: WordLookupToastTone) => void;
}

function WordLookupSurface({
  request,
  result,
  isLoadingLexicon,
  isMobile,
  onClose,
  onToast,
}: WordLookupSurfaceProps) {
  const isPresent = useIsPresent();
  const reducedMotion = useReducedMotion();
  const {
    state,
    harvestWord,
    dismissHarvestedWord,
    requeueCoreWord,
  } = useAppStore();

  const { speak, stop, isSpeaking } = useSpeech({
    accent: state.settings.accent,
    rate: state.settings.speechRate,
  });

  const panelRef = useRef<HTMLDivElement | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  const dragControls = useDragControls();
  const dragBackdropOpacity = useMotionValue(1);

  const [sparkleSeq, setSparkleSeq] = useState(0);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiFeedback, setAiFeedback] = useState<string | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiExpanded, setAiExpanded] = useState(false);
  const aiReqSeqRef = useRef(0);

  const displayLemma =
    result.lemma || result.normalized || request.surfaceWord.trim();
  const lookupIdentity = `${displayLemma}::${request.surfaceWord}::${request.sourceSentence}`;

  const [desktopPos, setDesktopPos] = useState<DesktopPopoverPosition>(() =>
    computeDesktopPopoverPosition(
      request.anchorRect,
      DESKTOP_MAX_WIDTH_PX,
      DESKTOP_ESTIMATED_HEIGHT_PX,
      typeof window !== 'undefined' ? window.innerWidth : 1024,
      typeof window !== 'undefined' ? window.innerHeight : 768
    )
  );

  const recalculateDesktopPos = useCallback(() => {
    if (isMobile || typeof window === 'undefined') return;
    const rect = panelRef.current?.getBoundingClientRect();
    const measuredW = rect && rect.width > 0 ? rect.width : DESKTOP_MAX_WIDTH_PX;
    const measuredH =
      rect && rect.height > 0 ? rect.height : DESKTOP_ESTIMATED_HEIGHT_PX;
    setDesktopPos(
      computeDesktopPopoverPosition(
        request.anchorRect,
        measuredW,
        measuredH,
        window.innerWidth,
        window.innerHeight
      )
    );
  }, [isMobile, request.anchorRect]);

  useLayoutEffect(() => {
    recalculateDesktopPos();
  }, [recalculateDesktopPos, result, aiExpanded, aiFeedback, aiError]);

  useEffect(() => {
    if (isMobile || typeof window === 'undefined') return;
    const handleResize = () => recalculateDesktopPos();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [isMobile, recalculateDesktopPos]);

  // Reset per-word transient UI state & cancel stale audio/AI requests when target word changes
  useEffect(() => {
    aiReqSeqRef.current += 1;
    setSparkleSeq(0);
    setAiLoading(false);
    setAiFeedback(null);
    setAiError(null);
    setAiExpanded(false);
    stop();
  }, [lookupIdentity, stop]);

  // Capture-phase Esc handler: closes ONLY this lookup popover without closing underlying Modals
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        onCloseRef.current();
      }
    };
    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, []);

  // Desktop outside-click dismiss (ignores clicks inside popover or on another interactive word)
  useEffect(() => {
    if (isMobile || typeof document === 'undefined') return;
    const handleOutsidePress = (event: MouseEvent | TouchEvent) => {
      const target = event.target as HTMLElement | null;
      if (!target) return;
      if (panelRef.current?.contains(target)) return;
      if (target.closest('[data-lookup-word]')) return;
      onCloseRef.current();
    };
    document.addEventListener('mousedown', handleOutsidePress, true);
    document.addEventListener('touchstart', handleOutsidePress, true);
    return () => {
      document.removeEventListener('mousedown', handleOutsidePress, true);
      document.removeEventListener('touchstart', handleOutsidePress, true);
    };
  }, [isMobile]);

  // Mobile sheet body scroll lock (safely restores prior overflow state if a Modal is underneath)
  useEffect(() => {
    if (!isMobile || typeof document === 'undefined') return;
    dragBackdropOpacity.set(1);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isMobile, dragBackdropOpacity]);

  const vocabEntry = result.inVocabEntry;
  const vocabProgress = vocabEntry ? state.progress[vocabEntry.id] : undefined;
  const isAlreadyBox0 = vocabProgress?.box === 0;
  const harvestedKey = normalizeHarvestLemma(displayLemma);
  const harvestedRecord = harvestedKey
    ? state.harvestedWords?.[harvestedKey]
    : undefined;

  const trimmedSurface = request.surfaceWord.trim();
  const showSurfaceSubLabel =
    Boolean(displayLemma) &&
    trimmedSurface.toLowerCase() !== displayLemma.toLowerCase();

  const canUseByokAi =
    Boolean(state.settings.aiApiKeyLocalOnly.trim()) &&
    Boolean(request.sourceSentence.trim());

  const handlePronounce = () => {
    if (isSpeaking) {
      stop();
      return;
    }
    if (vocabEntry) {
      speak(displayLemma || vocabEntry.word, {
        audioKey: { wordId: vocabEntry.id, kind: 'word' },
      });
    } else {
      speak(displayLemma || trimmedSurface);
    }
  };

  const handleRequeueCore = () => {
    if (!vocabEntry) return;
    requeueCoreWord(vocabEntry.id);
    playSparkle();
    setSparkleSeq((prev) => prev + 1);
    onToast?.(`已將 ${vocabEntry.word} 設為 Box 0 優先重溫`, 'ok');
  };

  const handleHarvest = () => {
    const saved = harvestWord({
      lemma: displayLemma,
      surfaceWord: trimmedSurface,
      sourceSentence: request.sourceSentence,
      sourceWordId: request.sourceWordId,
    });
    if (!saved) return;
    playSparkle();
    setSparkleSeq((prev) => prev + 1);
    onToast?.(`已加入溫書：${saved.lemma}（明日 04:00 生成）`, 'ok');
  };

  const handleDismissHarvest = () => {
    if (!harvestedKey) return;
    playTap();
    dismissHarvestedWord(harvestedKey);
    onToast?.(`已取消收錄 ${harvestedKey}`, 'neutral');
  };

  const handleRequestAiExplain = async () => {
    if (!canUseByokAi || aiLoading) return;
    if (aiFeedback) {
      playTap();
      setAiExpanded((prev) => !prev);
      return;
    }

    playTap();
    const seq = ++aiReqSeqRef.current;
    setAiLoading(true);
    setAiError(null);
    setAiExpanded(true);

    const res = await requestContextualWordExplain({
      provider: state.settings.aiProvider,
      apiKey: state.settings.aiApiKeyLocalOnly.trim(),
      model: state.settings.aiModel || undefined,
      customBaseUrl: state.settings.aiCustomBaseUrl || undefined,
      word: trimmedSurface,
      lemma: displayLemma,
      sentence: request.sourceSentence,
      baseMeaning: result.zhMeaning || undefined,
    });

    if (aiReqSeqRef.current !== seq) return;
    setAiLoading(false);

    if (res.ok) {
      setAiFeedback(res.feedback);
      setAiError(null);
      setAiExpanded(true);
    } else {
      setAiFeedback(null);
      setAiError(res.error || 'AI 深解暫時未能回應，請稍後再試。');
      setAiExpanded(true);
    }
  };

  const handleSheetPointerDown = (event: ReactPointerEvent<HTMLElement>) => {
    if (!isMobile || IS_TEST_ENV) return;
    const target = event.target as HTMLElement | null;
    if (target?.closest(INTERACTIVE_DRAG_IGNORE_SELECTOR)) return;
    dragControls.start(event);
  };

  const handleSheetDrag = (
    _event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => {
    if (!isMobile) return;
    const dy = Math.max(0, info.offset.y);
    dragBackdropOpacity.set(Math.max(0.18, 1 - dy / 260));
  };

  const handleSheetDragEnd = (
    _event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => {
    if (!isMobile) return;
    const shouldDismiss =
      info.offset.y > SHEET_DISMISS_OFFSET_PX ||
      info.velocity.y > SHEET_DISMISS_VELOCITY_PX;
    if (shouldDismiss) {
      onCloseRef.current();
    } else {
      animate(
        dragBackdropOpacity,
        1,
        reducedMotion
          ? TRANSITION_REDUCED
          : { duration: 0.2, ease: EASE_OUT_EXPO }
      );
    }
  };

  const showSkeleton =
    isLoadingLexicon && !result.foundInLexicon && !result.zhMeaning;

  const bankPrefix =
    vocabEntry?.source === 'harvested' ? '自收詞庫' : '核心詞庫';
  const boxLabel = vocabProgress ? `Box ${vocabProgress.box}` : '未學';
  const isDerivativeOfCore =
    Boolean(vocabEntry) &&
    displayLemma.toLowerCase() !==
      normalizeLookupToken(vocabEntry!.word).toLowerCase();

  const innerContent = (
    <>
      {isMobile && (
        <div
          data-lookup-drag-handle="true"
          onPointerDown={handleSheetPointerDown}
          style={{ touchAction: 'none' }}
          className="flex justify-center pt-2.5 pb-1 shrink-0 cursor-grab active:cursor-grabbing"
          aria-hidden="true"
        >
          <span className="h-1 w-9 rounded-full bg-hairline-strong" />
        </div>
      )}

      {/* Header: Editorial Headword + Original Form + POS/IPA + Audio + Close */}
      <div
        onPointerDown={isMobile ? handleSheetPointerDown : undefined}
        style={isMobile ? { touchAction: 'pan-x' } : undefined}
        className="flex items-start justify-between gap-2.5 px-4 pt-3.5 pb-3 border-b border-hairline-subtle shrink-0 sm:px-4.5"
      >
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex flex-wrap items-baseline gap-2">
            <h2
              lang="en"
              translate="no"
              className="font-serif font-semibold text-[1.5rem] sm:text-[1.625rem] leading-[1.15] tracking-[-0.02em] text-ink-primary break-words [overflow-wrap:anywhere]"
            >
              {displayLemma}
            </h2>
            {showSurfaceSubLabel && (
              <span className="inline-flex items-center rounded-[var(--radius-sharp)] bg-paper-recessed border border-hairline-subtle px-1.5 py-0.5 text-xs font-medium text-ink-secondary">
                原文：{trimmedSurface}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {result.pos && (
              <Badge tone="neutral" size="sm" data-lookup-pos={result.pos}>
                {formatPosLabel(result.pos)}
              </Badge>
            )}
            {result.ipa && (
              <span
                lang="en"
                className="font-ipa text-sm text-ink-tertiary break-all"
              >
                {result.ipa}
              </span>
            )}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <Button
            variant={isSpeaking ? 'pine' : 'secondary'}
            size="icon"
            aria-label={isSpeaking ? '停止朗讀' : `朗讀 ${displayLemma}`}
            data-playing={isSpeaking ? 'true' : undefined}
            onClick={handlePronounce}
          >
            {isSpeaking ? (
              <AudioWaveform active bars={3} className="h-4 w-4 shrink-0" />
            ) : (
              <Volume2 className="size-4" aria-hidden="true" />
            )}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label="關閉查詞"
            onClick={() => onCloseRef.current()}
          >
            <X className="size-4" aria-hidden="true" />
          </Button>
        </div>
      </div>

      {/* Scrollable Body: Definition + Action Area + Optional BYOK AI Explain */}
      <div
        className={[
          'flex-1 overflow-y-auto scroll-contain px-4 pt-3.5 space-y-3.5 sm:px-4.5',
          isMobile
            ? 'pb-[max(1.25rem,env(safe-area-inset-bottom))]'
            : 'pb-4',
        ].join(' ')}
      >
        {/* Middle: 0ms Offline Meaning (or brief warm skeleton while loading) */}
        <div className="min-w-0">
          {showSkeleton ? (
            <div
              aria-busy="true"
              aria-label="載入釋義中…"
              data-lookup-skeleton="true"
              className="space-y-2 py-0.5"
            >
              <div className="h-5 w-4/5 rounded-[var(--radius-sharp)] bg-paper-recessed animate-pulse motion-reduce:animate-none" />
              <div className="h-4 w-3/5 rounded-[var(--radius-sharp)] bg-paper-recessed/75 animate-pulse motion-reduce:animate-none" />
            </div>
          ) : result.zhMeaning ? (
            <p className="text-base leading-[1.65] font-medium text-ink-primary">
              {result.zhMeaning}
            </p>
          ) : (
            <p className="text-base leading-[1.6] text-ink-secondary">
              離線字典暫未收錄此詞；你仍可加入溫書佇列，待明日 04:00 自動生成完整詞條。
            </p>
          )}
        </div>

        {/* Action Zone: Scenarios A / B / C / D */}
        <div className="relative space-y-2.5 pt-3 border-t border-hairline-subtle">
          <SparkleBurst
            burstKey={sparkleSeq}
            tone="pine"
            size={44}
            className="z-10"
          />

          {vocabEntry ? (
            /* Scenario A: Already in core/published vocab bank (never duplicate-harvest) */
            <div className="space-y-2.5" data-lookup-scenario="vocab-entry">
              <div className="flex flex-wrap items-center gap-1.5">
                <Badge
                  tone={
                    vocabProgress?.box === 5
                      ? 'ok'
                      : vocabProgress?.box === 0
                        ? 'warn'
                        : 'pine'
                  }
                  size="sm"
                >
                  {`${bankPrefix} · ${boxLabel}`}
                </Badge>
                {isDerivativeOfCore && (
                  <span className="text-xs text-ink-tertiary">
                    連動詞條：{vocabEntry.word}
                  </span>
                )}
              </div>

              {vocabEntry.upgradeFrom && (
                <div className="rounded-[var(--radius-control)] bg-pine-tint/70 border border-pine-tint-border px-3 py-2 text-sm leading-snug text-pine-ink">
                  <span className="font-semibold">Upgrade From：</span>
                  <span lang="en">{vocabEntry.upgradeFrom}</span>
                </div>
              )}

              {isAlreadyBox0 ? (
                <div className="flex items-center gap-2 rounded-[var(--radius-control)] bg-status-warn-bg border border-status-warn-border px-3 py-2.5 text-sm font-medium text-status-warn-text">
                  <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
                  <span>已在 Box 0 優先重溫</span>
                </div>
              ) : (
                <Button
                  variant="primary"
                  fullWidth
                  leftIcon={<RotateCcw className="size-4" />}
                  onClick={handleRequeueCore}
                >
                  設為 Box 0 優先重溫
                </Button>
              )}
            </div>
          ) : harvestedRecord?.status === 'pending' ? (
            /* Scenario B: Harvested & queued for nightly 04:00 generation */
            <div
              className="flex flex-wrap items-center justify-between gap-2"
              data-lookup-scenario="harvest-pending"
            >
              <Badge tone="pine" size="md">
                <Clock className="size-3.5 shrink-0" aria-hidden="true" />
                <span>排隊中（明日 04:00 生成）</span>
              </Badge>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleDismissHarvest}
              >
                取消收錄
              </Button>
            </div>
          ) : harvestedRecord?.status === 'published' ? (
            /* Scenario C: Published into vocab catalog */
            <div data-lookup-scenario="harvest-published">
              <Badge tone="ok" size="md">
                <CheckCircle2 className="size-3.5 shrink-0" aria-hidden="true" />
                <span>已收錄並生成入詞庫</span>
              </Badge>
            </div>
          ) : (
            /* Scenario D: New non-vocab word */
            <div className="space-y-2" data-lookup-scenario="harvest-new">
              <Button variant="primary" fullWidth onClick={handleHarvest}>
                ＋加入溫書
              </Button>
              {result.isCommonStopword && (
                <p className="text-xs leading-relaxed text-ink-tertiary">
                  常見基礎功能詞（按需要可收錄）
                </p>
              )}
            </div>
          )}
        </div>

        {/* Optional BYOK AI Contextual Deep Explain */}
        {canUseByokAi && (
          <div className="space-y-2.5 pt-3 border-t border-hairline-subtle">
            <Button
              variant="pine"
              size="sm"
              fullWidth
              loading={aiLoading}
              leftIcon={<Sparkles className="size-4" />}
              onClick={() => void handleRequestAiExplain()}
            >
              {aiLoading
                ? 'AI 深解中…'
                : aiFeedback
                  ? aiExpanded
                    ? '收起 AI 結合本句深解'
                    : '展開 AI 結合本句深解'
                  : 'AI 結合本句深解'}
            </Button>

            <MotionCollapse open={aiExpanded && Boolean(aiFeedback || aiError)}>
              {aiFeedback && (
                <div
                  data-lookup-ai-feedback="true"
                  className="rounded-[var(--radius-inner)] bg-paper-recessed border border-hairline-subtle px-3.5 py-3 text-sm"
                >
                  <MarkdownView
                    content={aiFeedback}
                    className="space-y-2 [&_p]:text-sm [&_p]:leading-relaxed [&_li]:text-sm [&_ul]:text-sm [&_ol]:text-sm"
                  />
                </div>
              )}
              {aiError && (
                <div
                  role="alert"
                  className="rounded-[var(--radius-control)] bg-status-err-bg border border-status-err-border px-3 py-2.5 text-sm text-status-err-text"
                >
                  {aiError}
                </div>
              )}
            </MotionCollapse>
          </div>
        )}
      </div>
    </>
  );

  if (isMobile) {
    return (
      <m.div
        initial={IS_TEST_ENV ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{
          opacity: 0,
          transition: { duration: DUR_FAST, ease: EASE_OUT_EXPO },
        }}
        transition={
          reducedMotion
            ? TRANSITION_REDUCED
            : { duration: DUR_BASE, ease: EASE_OUT_EXPO }
        }
        className={[
          'fixed inset-0 z-[70] flex items-end justify-center',
          isPresent ? '' : 'pointer-events-none',
        ]
          .filter(Boolean)
          .join(' ')}
        onMouseDown={(event) => {
          event.stopPropagation();
          if (isPresent && event.target === event.currentTarget) {
            onCloseRef.current();
          }
        }}
        onClick={(event) => {
          event.stopPropagation();
        }}
      >
        <m.div
          aria-hidden="true"
          data-lookup-backdrop="true"
          className="pointer-events-none fixed inset-0 bg-[var(--paper-backdrop)] backdrop-blur-[2px]"
          style={!IS_TEST_ENV ? { opacity: dragBackdropOpacity } : undefined}
        />

        <m.div
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-label={`查詞：${displayLemma}`}
          data-word-lookup-popover="true"
          data-lookup-mode="mobile"
          initial={
            IS_TEST_ENV
              ? false
              : reducedMotion
                ? { opacity: 0 }
                : { y: '100%', opacity: 0.94 }
          }
          animate={reducedMotion ? { opacity: 1 } : { y: 0, opacity: 1 }}
          exit={
            reducedMotion
              ? { opacity: 0, transition: { duration: 0.12, ease: EASE_OUT_EXPO } }
              : {
                  y: '100%',
                  opacity: 0.96,
                  transition: { duration: 0.22, ease: EASE_DRAWER },
                }
          }
          transition={reducedMotion ? TRANSITION_REDUCED : SPRING_SHEET}
          drag={!IS_TEST_ENV ? 'y' : false}
          dragControls={dragControls}
          dragListener={false}
          dragConstraints={{ top: 0 }}
          dragElastic={{ top: 0.12, bottom: 0 }}
          dragMomentum={false}
          dragSnapToOrigin
          dragTransition={{ bounceStiffness: 460, bounceDamping: 34 }}
          onDrag={handleSheetDrag}
          onDragEnd={handleSheetDragEnd}
          onMouseDown={(event) => event.stopPropagation()}
          onClick={(event) => event.stopPropagation()}
          className={[
            'relative z-10 flex flex-col w-full max-h-[82dvh] overflow-hidden',
            'bg-paper-surface text-ink-primary',
            'border-t border-x border-b-0 border-hairline-default',
            'rounded-t-[20px] rounded-b-none',
            'shadow-[var(--shadow-modal)] dark:shadow-none',
            isPresent ? '' : 'pointer-events-none',
          ]
            .filter(Boolean)
            .join(' ')}
        >
          {innerContent}
        </m.div>
      </m.div>
    );
  }

  const desktopEnterY = desktopPos.placement === 'top' ? 6 : -6;

  return (
    <div className="pointer-events-none fixed inset-0 z-[70]">
      <m.div
        ref={panelRef}
        role="dialog"
        aria-label={`查詞：${displayLemma}`}
        data-word-lookup-popover="true"
        data-lookup-mode="desktop"
        data-lookup-placement={desktopPos.placement}
        initial={
          IS_TEST_ENV
            ? false
            : reducedMotion
              ? { opacity: 0 }
              : { opacity: 0, scale: 0.96, y: desktopEnterY }
        }
        animate={reducedMotion ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
        exit={
          reducedMotion
            ? { opacity: 0, transition: { duration: 0.12, ease: EASE_OUT_EXPO } }
            : {
                opacity: 0,
                scale: 0.97,
                y: desktopEnterY * 0.6,
                transition: { duration: DUR_FAST, ease: EASE_OUT_EXPO },
              }
        }
        transition={reducedMotion ? TRANSITION_REDUCED : SPRING_SNAPPY}
        style={{
          position: 'fixed',
          top: desktopPos.top,
          left: desktopPos.left,
          width: desktopPos.width,
          maxHeight: desktopPos.maxHeight,
        }}
        onMouseDown={(event) => event.stopPropagation()}
        onClick={(event) => event.stopPropagation()}
        className={[
          'flex flex-col overflow-hidden',
          'bg-paper-surface text-ink-primary',
          'border border-hairline-default rounded-[var(--radius-card)]',
          'shadow-[var(--shadow-popover)] dark:shadow-none',
          isPresent ? 'pointer-events-auto' : 'pointer-events-none',
        ].join(' ')}
      >
        {innerContent}
      </m.div>
    </div>
  );
}

export function WordLookupPopover({
  request,
  result,
  isLoadingLexicon,
  onClose,
  onToast,
}: WordLookupPopoverProps) {
  const isMobile = useIsMobileLookupViewport();

  if (typeof document === 'undefined') return null;
  const isOpen = Boolean(request && result);
  if (IS_TEST_ENV && !isOpen) return null;

  const content =
    request && result ? (
      <WordLookupSurface
        key="word-lookup-surface"
        request={request}
        result={result}
        isLoadingLexicon={isLoadingLexicon}
        isMobile={isMobile}
        onClose={onClose}
        onToast={onToast}
      />
    ) : null;

  return createPortal(
    IS_TEST_ENV ? content : <AnimatePresence>{content}</AnimatePresence>,
    document.body
  );
}
