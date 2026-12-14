import type { RefObject } from 'react';
import {
  AlertCircle,
  Check,
  ChevronDown,
  ClipboardPaste,
  Copy,
  KeyRound,
  Settings2,
  Sparkles,
} from 'lucide-react';
import { Badge, Button, Card, MarkdownView } from '../../components/ui';
import type { AiReviewErrorCode } from '../../lib/aiReview';
import type { ParsedGeminiScores } from '../../lib/geminiHandoff';
import { GeminiBandScoreBar, formatBandScore } from './SundayHistoryList';

export interface StudioNotice {
  tone: 'ok' | 'pine' | 'warn';
  message: string;
}

export interface AiErrorState {
  message: string;
  code?: AiReviewErrorCode;
  missingKey?: boolean;
}

export interface ExaminerReviewPanelProps {
  resolvedSkillName: string;
  hasLocalAiKey: boolean;
  providerLabel: string;
  aiModel: string;
  aiCustomBaseUrl?: string;
  wordCount: number;
  wordGoal: number;
  usedWordCount: number;
  targetWordCount: number;
  copyJustSucceeded: boolean;
  pastePanelOpen: boolean;
  pasteDraft: string;
  pasteTextareaRef: RefObject<HTMLTextAreaElement | null>;
  studioNotice: StudioNotice | null;
  aiLoading: boolean;
  aiError: AiErrorState | null;
  aiFeedback: string | null;
  parsedFeedbackScores: ParsedGeminiScores | null;
  renderedFeedbackContent: string;
  copiedAiFeedback: boolean;
  aiFeedbackRef: RefObject<HTMLDivElement | null>;
  onOpenSyncModal: (section?: 'sync' | 'ai' | 'data') => void;
  onCopyPrompt: () => void;
  onPasteGeminiFeedback: () => void;
  onTogglePastePanel: () => void;
  onPasteDraftChange: (value: string) => void;
  onApplyGeminiFeedback: (raw: string) => void;
  onByokReview: () => void;
  onCopyAiFeedback: () => void;
}

const BAND_DIMENSION_CODES = ['TR', 'CC', 'LR', 'GRA'] as const;

/**
 * Right-rail AI Examiner Review Panel (Grammarly & WRITER web pattern):
 * Surfaces 4-dimension IELTS Band scores (or live draft readiness before grading),
 * clean dual-path review workflows (Key-free Gemini handoff + collapsible BYOK API),
 * and structured Markdown examiner feedback with one-click copy.
 */
export function ExaminerReviewPanel({
  resolvedSkillName,
  hasLocalAiKey,
  providerLabel,
  aiModel,
  aiCustomBaseUrl,
  wordCount,
  wordGoal,
  usedWordCount,
  targetWordCount,
  copyJustSucceeded,
  pastePanelOpen,
  pasteDraft,
  pasteTextareaRef,
  studioNotice,
  aiLoading,
  aiError,
  aiFeedback,
  parsedFeedbackScores,
  renderedFeedbackContent,
  copiedAiFeedback,
  aiFeedbackRef,
  onOpenSyncModal,
  onCopyPrompt,
  onPasteGeminiFeedback,
  onTogglePastePanel,
  onPasteDraftChange,
  onApplyGeminiFeedback,
  onByokReview,
  onCopyAiFeedback,
}: ExaminerReviewPanelProps) {
  const wordsGoalMet = wordCount >= wordGoal;
  const targetsGoalMet = targetWordCount > 0 && usedWordCount >= targetWordCount;

  return (
    <Card
      as="div"
      elevation="raised"
      padding="none"
    >
      {/* Examiner Sidebar Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline-subtle px-4 py-3.5 sm:px-5 sm:py-4">
        <div className="min-w-0">
          <h2 className="type-section">AI 考官批改室</h2>
          <p className="font-ipa text-xs text-ink-tertiary mt-0.5">
            /{resolvedSkillName}
          </p>
        </div>

        <Button
          variant="ghost"
          size="sm"
          leftIcon={<Settings2 className="size-3.5" />}
          onClick={() => onOpenSyncModal('ai')}
        >
          Gemini 技能設定
        </Button>
      </div>

      {/* Top Score / Draft Readiness Strip */}
      <div className="border-b border-hairline-subtle px-4 py-4 sm:px-5">
        {parsedFeedbackScores ? (
          <GeminiBandScoreBar scores={parsedFeedbackScores} />
        ) : (
          <div className="rounded-[var(--radius-inner)] border border-hairline-subtle bg-paper-recessed/70 p-3.5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-medium text-ink-secondary">
                IELTS 四維批改指標
              </span>
              <div className="flex items-center gap-1">
                {BAND_DIMENSION_CODES.map((code) => (
                  <span
                    key={code}
                    className="rounded-full border border-hairline-subtle bg-paper-surface px-2 py-0.5 font-ipa text-xs text-ink-tertiary"
                  >
                    {code}
                  </span>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="flex items-center justify-between gap-2 rounded-[var(--radius-control)] border border-hairline-subtle bg-paper-surface px-3 py-2">
                <span className="text-ink-tertiary">目標詞</span>
                <span
                  className={[
                    'inline-flex items-center gap-1 font-medium tabular-nums-data',
                    targetsGoalMet ? 'text-status-ok-text' : 'text-ink-primary',
                  ].join(' ')}
                >
                  {targetsGoalMet && (
                    <Check className="size-3.5 shrink-0" aria-hidden="true" />
                  )}
                  {usedWordCount}/{targetWordCount}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2 rounded-[var(--radius-control)] border border-hairline-subtle bg-paper-surface px-3 py-2">
                <span className="text-ink-tertiary">字數進度</span>
                <span
                  className={[
                    'inline-flex items-center gap-1 font-medium tabular-nums-data',
                    wordsGoalMet ? 'text-status-ok-text' : 'text-ink-primary',
                  ].join(' ')}
                >
                  {wordsGoalMet && (
                    <Check className="size-3.5 shrink-0" aria-hidden="true" />
                  )}
                  {wordCount}/{wordGoal}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Layered Dual Review Workflows */}
      <div className="px-4 py-4 sm:px-5 space-y-4">
        {/* Path 1: Free Gemini Examiner Handoff + Auto-Score Paste */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="type-label text-ink-primary">Gemini 考官批改</h3>
            <Button
              variant="ghost"
              size="sm"
              aria-expanded={pastePanelOpen}
              aria-controls="gemini-feedback-paste-panel"
              onClick={onTogglePastePanel}
            >
              {pastePanelOpen ? '收合貼上欄' : '手動貼上'}
            </Button>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              variant="pine"
              size="md"
              multiline
              className="w-full sm:w-auto lg:w-full text-left"
              leftIcon={
                copyJustSucceeded ? (
                  <Check className="size-4" />
                ) : (
                  <Copy className="size-4" />
                )
              }
              onClick={onCopyPrompt}
            >
              複製 Prompt 去 Gemini 批改
            </Button>

            <Button
              variant="secondary"
              size="md"
              multiline
              className="w-full sm:w-auto lg:w-full text-left"
              leftIcon={<ClipboardPaste className="size-4" />}
              onClick={onPasteGeminiFeedback}
            >
              貼上 Gemini 評語並自動記分
            </Button>
          </div>

          {pastePanelOpen && (
            <div
              id="gemini-feedback-paste-panel"
              data-editor-focused="true"
              className="rounded-[var(--radius-inner)] border border-hairline-subtle bg-paper-recessed/75 p-3.5 space-y-3 scroll-mb-24"
            >
              <label
                htmlFor="gemini-feedback-paste-textarea"
                className="block type-label text-ink-primary"
              >
                貼上 Gemini 完整評語
              </label>
              <textarea
                ref={pasteTextareaRef}
                id="gemini-feedback-paste-textarea"
                name="geminiFeedbackPaste"
                data-editor-focused="true"
                autoComplete="off"
                rows={6}
                value={pasteDraft}
                onChange={(e) => onPasteDraftChange(e.target.value)}
                placeholder="將 Gemini 回覆整段貼上（含文末 ielts8-score 或四項分數 JSON）…"
                className="w-full min-h-[144px] resize-y rounded-[var(--radius-control)] bg-paper-surface border border-hairline-default focus:border-pine-solid p-3.5 text-base leading-relaxed text-ink-primary scroll-mb-24"
              />
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  variant="pine"
                  size="md"
                  disabled={!pasteDraft.trim()}
                  onClick={() => onApplyGeminiFeedback(pasteDraft)}
                >
                  套用評語並記分
                </Button>
                {pasteDraft.trim() && (
                  <Button
                    variant="ghost"
                    size="md"
                    onClick={() => onPasteDraftChange('')}
                  >
                    清除
                  </Button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Unified Transient Status Notice (never stacks save + copy alerts) */}
        {studioNotice && (
          <p
            role={studioNotice.tone === 'warn' ? 'alert' : 'status'}
            aria-live="polite"
            className={[
              'rounded-[var(--radius-inner)] border px-3.5 py-2.5 text-sm',
              studioNotice.tone === 'ok'
                ? 'bg-status-ok-bg border-status-ok-border text-status-ok-text'
                : studioNotice.tone === 'pine'
                  ? 'bg-pine-tint border-pine-tint-border text-pine-ink'
                  : 'bg-status-warn-bg border-status-warn-border text-status-warn-text',
            ].join(' ')}
          >
            {studioNotice.message}
          </p>
        )}

        {/* Path 2: Collapsible BYOK Direct API Review */}
        <details className="group rounded-[var(--radius-inner)] border border-hairline-default bg-paper-recessed/50 overflow-hidden">
          <summary className="ui-control flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 px-3.5 py-2.5 text-sm font-medium text-ink-secondary ui-hover-surface transition-colors duration-150 motion-reduce:transition-none">
            <span className="min-w-0 truncate">進階：自備 API Key 直接批改</span>
            <div className="flex items-center gap-2 shrink-0">
              <Badge tone={hasLocalAiKey ? 'pine' : 'neutral'} size="sm">
                {hasLocalAiKey ? providerLabel : '未設 Key'}
              </Badge>
              <ChevronDown
                className="size-4 text-ink-tertiary transition-transform duration-150 motion-reduce:transition-none group-open:rotate-180"
                aria-hidden="true"
              />
            </div>
          </summary>

          <div className="space-y-3 border-t border-hairline-subtle bg-paper-surface/70 px-3.5 py-3.5">
            <div className="flex flex-wrap items-center gap-2 min-w-0 max-w-full">
              <Button
                variant="secondary"
                size="md"
                loading={aiLoading}
                leftIcon={<Sparkles className="size-4" />}
                onClick={onByokReview}
              >
                {aiLoading ? '批改中…' : 'AI 批改'}
              </Button>

              {hasLocalAiKey ? (
                <Button
                  variant="ghost"
                  size="sm"
                  leftIcon={<Settings2 className="size-3.5" />}
                  onClick={() => onOpenSyncModal('ai')}
                >
                  AI 設定（{providerLabel} · {aiModel}）
                </Button>
              ) : (
                <Button
                  variant="ghost"
                  size="sm"
                  leftIcon={<KeyRound className="size-3.5" />}
                  onClick={() => onOpenSyncModal('ai')}
                  className="text-pine-ink"
                >
                  設定本機 AI Key
                </Button>
              )}
            </div>

            {aiCustomBaseUrl?.trim() && (
              <p className="font-ipa type-caption break-all">
                自訂端點：{aiCustomBaseUrl.trim()}
              </p>
            )}

            {aiError && (
              <div
                role="alert"
                className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-control)] bg-status-warn-bg border border-status-warn-border px-3.5 py-3 text-sm text-status-warn-text"
              >
                <div className="flex items-start gap-2 min-w-0 flex-1">
                  <AlertCircle className="size-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{aiError.message}</span>
                </div>
                <div className="flex flex-wrap items-center gap-2 min-w-0 max-w-full">
                  {(aiError.code === 'rate_limit' ||
                    aiError.code === 'network' ||
                    aiError.code === 'timeout' ||
                    aiError.code === 'empty_response') && (
                    <Button
                      variant="secondary"
                      size="sm"
                      leftIcon={<Copy className="size-3.5" />}
                      onClick={onCopyPrompt}
                    >
                      複製 Prompt 去 Gemini 批改
                    </Button>
                  )}
                  {(aiError.missingKey || aiError.code === 'api_error') && (
                    <Button
                      variant="secondary"
                      size="sm"
                      leftIcon={<KeyRound className="size-4" />}
                      onClick={() => onOpenSyncModal('ai')}
                    >
                      前往 AI 設定
                    </Button>
                  )}
                </div>
              </div>
            )}
          </div>
        </details>
      </div>

      {/* Rendered Examiner Feedback Prose */}
      {aiFeedback && (
        <div
          ref={aiFeedbackRef}
          className="scroll-mt-20 min-w-0 border-t border-hairline-subtle px-4 py-4 sm:px-5 space-y-3.5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="ok" size="sm">
                AI 評語
              </Badge>
              {parsedFeedbackScores && (
                <Badge tone="pine" size="sm" translate="no" className="font-ipa">
                  Band {formatBandScore(parsedFeedbackScores.overall)}
                </Badge>
              )}
            </div>
            <Button
              variant="ghost"
              size="sm"
              leftIcon={
                copiedAiFeedback ? (
                  <Check className="size-3.5" />
                ) : (
                  <Copy className="size-3.5" />
                )
              }
              onClick={onCopyAiFeedback}
            >
              {copiedAiFeedback ? '已複製' : '複製'}
            </Button>
          </div>

          {renderedFeedbackContent.trim() && (
            <MarkdownView content={renderedFeedbackContent} />
          )}
        </div>
      )}
    </Card>
  );
}
