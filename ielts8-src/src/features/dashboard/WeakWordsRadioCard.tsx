import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, Share2 } from 'lucide-react';
import { VOCAB_LIST } from '../../data/vocab';
import {
  buildWeakWordsDialoguePrompt,
  handoffToGemini,
  normalizeGeminiSkillName,
  selectWeakWordsForRadio,
  supportsMobileNativeShare,
} from '../../lib/geminiHandoff';
import {
  AnimatePresence,
  AnimatedNumber,
  EASE_OUT_EXPO,
  IS_TEST_ENV,
  MotionCollapse,
  SparkleBurst,
  TRANSITION_REDUCED,
  m,
  useReducedMotion,
} from '../../lib/motion';
import { playSparkle } from '../../lib/soundFx';
import type { WordProgress } from '../../types/ielts';
import { Badge, Button, Card } from '../../components/ui';
import {
  RADIO_HANDOFF_TITLE,
  RADIO_SHARE_TIMEOUT_MS,
  type RadioNotice,
} from './dashboardHelpers';

export interface WeakWordsRadioCardProps {
  progress: Record<string, WordProgress>;
  geminiSkillName?: string;
  numberFormatter: Intl.NumberFormat;
  className?: string;
}

export function WeakWordsRadioCard({
  progress,
  geminiSkillName,
  numberFormatter,
  className = '',
}: WeakWordsRadioCardProps) {
  const reducedMotion = useReducedMotion();
  const [radioNotice, setRadioNotice] = useState<RadioNotice | null>(null);
  const [radioAction, setRadioAction] = useState<'copy' | 'share' | null>(null);
  const [radioCopied, setRadioCopied] = useState(false);
  const [copySparkleKey, setCopySparkleKey] = useState(0);
  const radioAttemptRef = useRef(0);
  const radioCopyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (radioCopyTimerRef.current !== null) {
        window.clearTimeout(radioCopyTimerRef.current);
      }
    };
  }, []);

  const radioSelection = useMemo(
    () => selectWeakWordsForRadio(progress, VOCAB_LIST),
    [progress],
  );

  const resolvedSkillName = normalizeGeminiSkillName(geminiSkillName);
  const canShowNativeShare = supportsMobileNativeShare();

  const handleRadioHandoff = useCallback(
    async (preferShare: boolean) => {
      const requestedAction: 'copy' | 'share' = preferShare ? 'share' : 'copy';
      if (radioAction === requestedAction) return;

      const attemptId = ++radioAttemptRef.current;
      setRadioAction(requestedAction);
      try {
        const prompt = buildWeakWordsDialoguePrompt({
          skillName: resolvedSkillName,
          words: radioSelection.words,
          progress,
        });
        const result = await handoffToGemini(prompt, {
          title: RADIO_HANDOFF_TITLE,
          preferShare,
          ...(preferShare ? { shareTimeoutMs: RADIO_SHARE_TIMEOUT_MS } : {}),
        });

        if (attemptId !== radioAttemptRef.current) return;

        if (result.shared) {
          setRadioNotice({
            tone: 'ok',
            text: '已開啟分享選單，可將電台獨白 Prompt 傳送至 Gemini 朗讀。',
          });
        } else if (result.copied && result.opened) {
          setRadioCopied(true);
          playSparkle();
          setCopySparkleKey((prev) => prev + 1);
          if (radioCopyTimerRef.current !== null) {
            window.clearTimeout(radioCopyTimerRef.current);
          }
          radioCopyTimerRef.current = window.setTimeout(() => {
            setRadioCopied(false);
            radioCopyTimerRef.current = null;
          }, 2500);
          setRadioNotice({
            tone: 'ok',
            text: '已複製電台獨白 Prompt 並開啟 Gemini，貼上執行後即可點選「朗讀」。',
          });
        } else if (result.copied) {
          setRadioCopied(true);
          playSparkle();
          setCopySparkleKey((prev) => prev + 1);
          if (radioCopyTimerRef.current !== null) {
            window.clearTimeout(radioCopyTimerRef.current);
          }
          radioCopyTimerRef.current = window.setTimeout(() => {
            setRadioCopied(false);
            radioCopyTimerRef.current = null;
          }, 2500);
          setRadioNotice({
            tone: 'ok',
            text: '已複製電台獨白 Prompt，請前往 Gemini 貼上並點選「朗讀」。',
          });
        } else if (result.timedOut) {
          setRadioNotice({
            tone: 'neutral',
            text: '系統分享視窗未回應，請改按「複製電台獨白 Prompt 去 Gemini」。',
          });
        } else if (preferShare) {
          setRadioNotice({
            tone: 'neutral',
            text: '已取消分享，可改按「複製電台獨白 Prompt 去 Gemini」。',
          });
        } else {
          setRadioNotice({
            tone: 'warn',
            text: '未能自動複製 Prompt，請確認瀏覽器剪貼簿權限後再試。',
          });
        }
      } finally {
        if (attemptId === radioAttemptRef.current) {
          setRadioAction(null);
        }
      }
    },
    [progress, radioAction, radioSelection.words, resolvedSkillName],
  );

  return (
    <Card
      as="section"
      elevation="raised"
      padding="lg"
      aria-label="本週弱詞 3 分鐘英式電台獨白"
      className={['min-w-0', className].filter(Boolean).join(' ')}
    >
      <div className="flex flex-wrap sm:flex-nowrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h2 className="type-section">
            本週弱詞 3 分鐘英式電台獨白（去 Gemini 朗讀）
          </h2>
          <p className="mt-1.5 type-body text-ink-secondary max-w-[68ch]">
            優先抽取 Box 0–2 與較易答錯的弱項詞彙，請 Gemini 以單一 BBC
            英國電台主持口吻串連成約 3 分鐘獨白，直接語音朗讀通勤重聽。
          </p>
        </div>
        <Badge
          tone="neutral"
          size="sm"
          className="font-ipa shrink-0 whitespace-nowrap"
        >
          /{resolvedSkillName}
        </Badge>
      </div>

      {/* Recessed Summary Well */}
      <div className="mt-4 grid grid-cols-1 gap-3 rounded-[var(--radius-inner)] bg-paper-recessed border border-hairline-subtle p-3.5 sm:grid-cols-2 sm:gap-4 sm:p-4">
        <div className="min-w-0">
          <p className="type-label text-ink-tertiary">待鞏固弱詞</p>
          <div className="mt-1 flex flex-wrap items-baseline gap-x-1.5">
            <span translate="no" className="type-kpi text-ink-primary">
              <AnimatedNumber
                value={radioSelection.weakLearnedCount}
                format={(n) => numberFormatter.format(n)}
              />
            </span>
            <span className="text-sm text-ink-tertiary">詞</span>
          </div>
          <p className="mt-1.5 font-ipa text-xs text-ink-tertiary tabular-nums-data break-words">
            {radioSelection.usedStarterFallback
              ? `本次選取 ${radioSelection.words.length} 詞（含精選 Starter 補齊 10 詞）`
              : `本次選取 ${radioSelection.words.length} 詞 · 已學共 ${radioSelection.totalLearnedCount} 詞`}
          </p>
        </div>

        <div className="min-w-0 border-t border-hairline-subtle pt-3 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-4 flex flex-col justify-center">
          <p className="type-label text-ink-tertiary">獨白規格</p>
          <p className="mt-1 font-ipa text-base font-medium text-ink-primary tabular-nums-data">
            3 分鐘 · 單人英式電台主持
          </p>
          <p className="mt-1.5 text-xs text-ink-tertiary">
            純英文連續獨白（無雙人對話標籤），附香港繁體中文搭配速覽
          </p>
        </div>
      </div>

      {/* Weak-Word Capsules (Editorial English Serif Headwords) */}
      <ul
        aria-label="本次電台獨白詞彙清單"
        className="mt-4 flex flex-wrap gap-2"
      >
        {radioSelection.items.map((item) => (
          <li
            key={item.entry.id}
            className="inline-flex max-w-full items-baseline gap-2 rounded-[var(--radius-control)] border border-hairline-default bg-paper-canvas px-3 py-1.5"
          >
            <span
              lang="en"
              className="font-editorial text-[15px] leading-snug text-ink-primary break-words"
            >
              {item.entry.word}
            </span>
            <span className="font-ipa text-xs text-ink-tertiary tabular-nums-data shrink-0">
              {item.progress ? `Box ${item.progress.box}` : 'Starter'}
            </span>
          </li>
        ))}
      </ul>

      {/* Action Rail */}
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <span className="relative inline-flex max-w-full">
          <Button
            variant="pine"
            size="md"
            multiline
            loading={radioAction === 'copy'}
            disabled={radioSelection.words.length === 0}
            leftIcon={
              <span className="relative inline-flex size-4 items-center justify-center">
                {IS_TEST_ENV ? (
                  radioCopied ? (
                    <Check className="size-4" data-radio-icon="check" />
                  ) : (
                    <Copy className="size-4" data-radio-icon="copy" />
                  )
                ) : (
                  <AnimatePresence mode="popLayout" initial={false}>
                    <m.span
                      key={radioCopied ? 'check' : 'copy'}
                      initial={
                        reducedMotion
                          ? { opacity: 0 }
                          : { opacity: 0, scale: 0.85 }
                      }
                      animate={{ opacity: 1, scale: 1 }}
                      exit={
                        reducedMotion
                          ? { opacity: 0 }
                          : { opacity: 0, scale: 0.85 }
                      }
                      transition={
                        reducedMotion
                          ? TRANSITION_REDUCED
                          : { duration: 0.15, ease: EASE_OUT_EXPO }
                      }
                      className="pointer-events-none inline-flex items-center justify-center"
                    >
                      {radioCopied ? (
                        <Check className="size-4" data-radio-icon="check" />
                      ) : (
                        <Copy className="size-4" data-radio-icon="copy" />
                      )}
                    </m.span>
                  </AnimatePresence>
                )}
              </span>
            }
            onClick={() => void handleRadioHandoff(false)}
          >
            複製電台獨白 Prompt 去 Gemini
          </Button>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-[22px] top-1/2 z-20 size-0"
          >
            <SparkleBurst burstKey={copySparkleKey} tone="pine" size={38} />
          </span>
        </span>
        {canShowNativeShare && (
          <Button
            variant="secondary"
            size="md"
            loading={radioAction === 'share'}
            disabled={
              radioAction === 'copy' || radioSelection.words.length === 0
            }
            leftIcon={<Share2 className="size-4" />}
            onClick={() => void handleRadioHandoff(true)}
          >
            分享 Prompt
          </Button>
        )}
      </div>

      <MotionCollapse open={Boolean(radioNotice)}>
        {radioNotice && (
          <div className="pt-3.5">
            <p
              role={radioNotice.tone === 'warn' ? 'alert' : 'status'}
              aria-live="polite"
              className={[
                'rounded-[var(--radius-inner)] border px-3.5 py-2.5 text-sm',
                radioNotice.tone === 'ok'
                  ? 'bg-status-ok-bg border-status-ok-border text-status-ok-text'
                  : radioNotice.tone === 'warn'
                    ? 'bg-status-warn-bg border-status-warn-border text-status-warn-text'
                    : 'bg-paper-recessed border-hairline-subtle text-ink-secondary',
              ].join(' ')}
            >
              {radioNotice.text}
            </p>
          </div>
        )}
      </MotionCollapse>
    </Card>
  );
}
