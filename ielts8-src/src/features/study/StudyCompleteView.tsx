import { Award, BarChart3, Calendar, CheckCircle2, Home, Volume2 } from 'lucide-react';
import type { SessionMode, VocabEntry } from '../../types/ielts';
import type { UseSpeechReturn } from '../../hooks/useSpeech';
import { Badge, Button, type BadgeTone } from '../../components/ui';

export type ReviewOutcome =
  | 'matured'
  | 'solid'
  | 'requeued_passed'
  | 'hard'
  | 'again';

export interface ReviewedWordSummary {
  entry: VocabEntry;
  wasCorrect: boolean;
  outcome?: ReviewOutcome;
}

export interface StudyCompleteViewProps {
  mode: SessionMode;
  cardsReviewed: number;
  newWordsLearned: number;
  correctCount: number;
  totalAttempts: number;
  durationSec: number;
  currentStreak?: number;
  reviewedEntries: readonly ReviewedWordSummary[];
  tomorrowDueCount?: number;
  speech: UseSpeechReturn;
  onReturnHome: () => void;
  onNavigateDashboard: () => void;
}

const OUTCOME_BADGE: Record<ReviewOutcome, { label: string; tone: BadgeTone }> = {
  matured: { label: '新熟字 Box 5', tone: 'pine' },
  solid: { label: '穩固', tone: 'ok' },
  requeued_passed: { label: '重溫後過關', tone: 'info' },
  hard: { label: '有啲難', tone: 'warn' },
  again: { label: '待再溫', tone: 'err' },
};

function resolveOutcome(item: ReviewedWordSummary): ReviewOutcome {
  if (item.outcome) return item.outcome;
  return item.wasCorrect ? 'solid' : 'again';
}

function splitStudyDuration(seconds: number): { mins: number; secs: number } {
  const safe = Math.max(1, Math.round(seconds));
  return {
    mins: Math.floor(safe / 60),
    secs: safe % 60,
  };
}

export function StudyCompleteView({
  mode,
  cardsReviewed,
  newWordsLearned,
  correctCount,
  totalAttempts,
  durationSec,
  currentStreak,
  reviewedEntries,
  tomorrowDueCount,
  speech,
  onReturnHome,
  onNavigateDashboard,
}: StudyCompleteViewProps) {
  const accuracyPercent =
    totalAttempts > 0 ? Math.round((correctCount / totalAttempts) * 100) : 100;

  const newlyMaturedEntries = reviewedEntries.filter(
    (item) => resolveOutcome(item) === 'matured'
  );

  const duration = splitStudyDuration(durationSec);
  const streakDisplay = typeof currentStreak === 'number' && currentStreak > 0 ? currentStreak : null;

  return (
    <div className="mx-auto max-w-3xl space-y-8 py-4">
      {/* Museum-Editorial Completion Plate */}
      <section className="arch-sheet bg-paper-surface border border-hairline-default rounded-none p-6 sm:p-9 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-hairline-default">
          <Badge tone="ok" size="md" className="rounded-[2px]">
            <CheckCircle2 className="size-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
            <span>
              {mode === 'daily10' ? '10 分鐘完整打卡完成' : '2 分鐘保底打卡完成'}
            </span>
          </Badge>

          <span
            translate="no"
            className="font-ipa text-xs text-ink-muted tabular-nums-data tracking-wide"
          >
            BAND 8.0 · {mode === 'daily10' ? 'DAILY 10' : 'FLOOR 2'}
          </span>
        </div>

        {/* Monumental Session Summary Header */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-5">
          <div className="min-w-0 space-y-2">
            <h1 className="type-title text-ink-primary">今日訓練已安全紀錄</h1>
            <p className="type-body text-ink-secondary max-w-[54ch]">
              {mode === 'daily10'
                ? '熱力圖已寫入深松綠完整打卡紀錄，保持穩定輸入與主動回憶節奏。'
                : '熱力圖已保留淺松綠保底打卡紀錄，忙碌日子同樣守住每日連續習慣。'}
            </p>
          </div>

          <div className="shrink-0 sm:text-right border-l sm:border-l-0 border-hairline-default pl-4 sm:pl-0">
            <p className="type-caption text-ink-tertiary">
              {streakDisplay !== null ? '連續打卡' : '本輪準確率'}
            </p>
            {streakDisplay !== null ? (
              <p className="mt-0.5 flex items-baseline sm:justify-end gap-1">
                <span translate="no" className="type-display-num text-ink-primary">
                  {String(streakDisplay).padStart(2, '0')}
                </span>
                <span className="font-sans text-sm text-ink-tertiary">日</span>
              </p>
            ) : (
              <p className="mt-0.5 flex items-baseline sm:justify-end gap-0.5">
                <span translate="no" className="type-display-num text-ink-primary">
                  {accuracyPercent}
                </span>
                <span className="font-ipa text-base text-ink-tertiary">%</span>
              </p>
            )}
          </div>
        </div>

        {newlyMaturedEntries.length > 0 && (
          <div
            role="status"
            className="flex items-start gap-2.5 rounded-[2px] bg-pine-tint border border-pine-tint-border px-4 py-3 text-sm font-medium text-pine-ink"
          >
            <Award className="size-4 shrink-0 mt-0.5" strokeWidth={1.5} aria-hidden="true" />
            <p className="min-w-0 leading-relaxed">
              恭喜！本輪有 {newlyMaturedEntries.length} 個詞彙晉升 Box 5 熟字（
              <span lang="en">
                {newlyMaturedEntries.map((m) => m.entry.word).join(' · ')}
              </span>
              ），21 日後再檢視。
            </p>
          </div>
        )}

        {/* 1px Hairline Breakdown Ledger (Bodoni Moda numerals strictly for Latin/Arabic digits) */}
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,6.5rem),1fr))] sm:grid-cols-4 gap-px bg-hairline-default border-y border-hairline-default">
          <div className="bg-paper-surface py-4 px-3 sm:px-3.5 min-w-0">
            <p className="type-caption text-ink-secondary truncate">完成卡片</p>
            <p translate="no" className="mt-1.5 type-display-num text-ink-primary">
              {cardsReviewed}
            </p>
          </div>

          <div className="bg-paper-surface py-4 px-3 sm:px-3.5 min-w-0">
            <p className="type-caption text-ink-secondary truncate">新學詞彙</p>
            <p translate="no" className="mt-1.5 type-display-num text-ink-primary">
              {newWordsLearned}
            </p>
          </div>

          <div className="bg-paper-surface py-4 px-3 sm:px-3.5 min-w-0">
            <p className="type-caption text-ink-secondary truncate">本輪準確率</p>
            <p className="mt-1.5 flex items-baseline gap-0.5">
              <span translate="no" className="type-display-num text-ink-primary">
                {accuracyPercent}
              </span>
              <span className="font-ipa text-sm text-ink-tertiary">%</span>
            </p>
          </div>

          <div className="bg-paper-surface py-4 px-3 sm:px-3.5 min-w-0">
            <p className="type-caption text-ink-secondary truncate">訓練時間</p>
            <p className="mt-1.5 flex flex-wrap items-baseline gap-x-1">
              {duration.mins > 0 && (
                <>
                  <span translate="no" className="type-display-num text-ink-primary">
                    {duration.mins}
                  </span>
                  <span className="font-sans text-xs text-ink-tertiary">分</span>
                </>
              )}
              <span translate="no" className="type-display-num text-ink-primary">
                {duration.mins > 0 ? String(duration.secs).padStart(2, '0') : duration.secs}
              </span>
              <span className="font-sans text-xs text-ink-tertiary">秒</span>
            </p>
          </div>
        </div>

        {/* Tomorrow Next-Step Cue */}
        <div className="flex items-start gap-2.5 text-sm text-ink-secondary">
          <Calendar
            className="size-4 shrink-0 mt-0.5 text-pine-ink"
            strokeWidth={1.5}
            aria-hidden="true"
          />
          <p className="min-w-0 leading-relaxed">
            {typeof tomorrowDueCount === 'number' && tomorrowDueCount > 0 ? (
              <>
                明日預計到期{' '}
                <span className="font-medium text-ink-primary tabular-nums-data">
                  {tomorrowDueCount} 詞
                </span>
                ，將自動進入語境填空與主動回憶，鞏固記憶曲線。
              </>
            ) : (
              '明日可繼續學習新詞或做 2 分鐘速溫，維持每日連續紀錄。'
            )}
          </p>
        </div>

        {/* Crisp Primary & Secondary Return Actions */}
        <div className="flex flex-col sm:flex-row gap-3 pt-1">
          <Button
            variant="primary"
            size="md"
            leftIcon={<Home className="size-4" strokeWidth={1.5} />}
            onClick={onReturnHome}
            className="sm:flex-1 min-h-12 rounded-[2px]"
          >
            返回今日主頁
          </Button>
          <Button
            variant="secondary"
            size="md"
            leftIcon={<BarChart3 className="size-4" strokeWidth={1.5} />}
            onClick={onNavigateDashboard}
            className="sm:flex-1 min-h-12 rounded-[2px]"
          >
            查看 365 熱力圖
          </Button>
        </div>
      </section>

      {/* Open Hairline Ledger of Reviewed Words */}
      {reviewedEntries.length > 0 && (
        <section
          aria-labelledby="session-reviewed-heading"
          className="arch-section border-t border-hairline-strong pt-6 space-y-3"
        >
          <div className="flex items-baseline justify-between gap-2">
            <h2
              id="session-reviewed-heading"
              className="type-section text-ink-primary"
            >
              今輪接觸詞彙（{reviewedEntries.length}）
            </h2>
          </div>

          <ul className="arch-ledger divide-y divide-hairline-default border-y border-hairline-default bg-paper-surface">
            {reviewedEntries.map((item) => {
              const { entry } = item;
              const outcome = resolveOutcome(item);
              const badgeMeta = OUTCOME_BADGE[outcome];

              return (
                <li key={entry.id} className="px-4 sm:px-5 py-3.5 space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5 min-w-0">
                      <span
                        lang="en"
                        className="type-ledger-word text-ink-primary"
                      >
                        {entry.word}
                      </span>
                      <span className="font-ipa text-xs text-ink-tertiary">
                        {entry.ipa}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <Badge tone={badgeMeta.tone} size="sm" className="rounded-[2px]">
                        {badgeMeta.label}
                      </Badge>
                      {speech.isSupported && (
                        <button
                          type="button"
                          aria-label={`朗讀 ${entry.word}`}
                          onClick={() => speech.speak(entry.word)}
                          className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-[2px] text-ink-secondary cursor-pointer ui-pressable motion-reduce:transition-none hover:bg-paper-hover hover:text-ink-primary"
                        >
                          <Volume2 className="size-4" strokeWidth={1.5} aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div>
                  <p className="text-sm text-ink-secondary leading-relaxed">
                    {entry.zhMeaning}
                  </p>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}
