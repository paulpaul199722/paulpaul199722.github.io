import { Award, BarChart3, Calendar, CheckCircle2, Home, Volume2 } from 'lucide-react';
import type { SessionMode, VocabEntry } from '../../types/ielts';
import type { UseSpeechReturn } from '../../hooks/useSpeech';
import { Badge, Button, Card, type BadgeTone } from '../../components/ui';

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

function formatStudyDuration(seconds: number): string {
  const safe = Math.max(1, Math.round(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  if (mins === 0) return `${secs} 秒`;
  return `${mins} 分 ${String(secs).padStart(2, '0')} 秒`;
}

export function StudyCompleteView({
  mode,
  cardsReviewed,
  newWordsLearned,
  correctCount,
  totalAttempts,
  durationSec,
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

  return (
    <div className="mx-auto max-w-2xl space-y-6 py-2">
      <Card elevation="raised" padding="lg">
        <div className="space-y-5">
          <Badge tone="ok" size="md">
            <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
            <span>
              {mode === 'daily10' ? '10 分鐘完整打卡完成' : '2 分鐘保底打卡完成'}
            </span>
          </Badge>

          <div>
            <h1 className="type-title">今日訓練已安全紀錄</h1>
            <p className="mt-1.5 type-body text-ink-secondary">
              {mode === 'daily10'
                ? '熱力圖已寫入深松綠完整打卡紀錄，繼續保持穩定節奏！'
                : '熱力圖已保留淺松綠保底打卡紀錄，忙碌日子都守住連續習慣。'}
            </p>
          </div>

          {newlyMaturedEntries.length > 0 && (
            <div
              role="status"
              className="flex items-start gap-2.5 rounded-[var(--radius-inner)] bg-pine-tint border border-pine-tint-border px-3.5 py-2.5 text-sm font-medium text-pine-ink"
            >
              <Award className="size-4 shrink-0 mt-0.5" aria-hidden="true" />
              <p className="min-w-0 leading-relaxed">
                恭喜！本輪有 {newlyMaturedEntries.length} 個詞彙晉升 Box 5 熟字（
                <span lang="en">
                  {newlyMaturedEntries.map((m) => m.entry.word).join(' · ')}
                </span>
                ），21 日後再檢視。
              </p>
            </div>
          )}

          {/* Hairline-divided 4-metric strip (zero nested card boxes) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 border-y border-hairline-subtle">
            <div className="py-3.5 pr-3 sm:px-3 min-w-0 border-r border-b sm:border-b-0 border-hairline-subtle">
              <p className="text-xs font-medium text-ink-secondary truncate">
                完成卡片
              </p>
              <p className="mt-1 type-kpi tabular-nums-data">
                {cardsReviewed}
              </p>
            </div>

            <div className="py-3.5 pl-3 sm:px-3 min-w-0 border-b sm:border-b-0 sm:border-r border-hairline-subtle">
              <p className="text-xs font-medium text-ink-secondary truncate">
                新學詞彙
              </p>
              <p className="mt-1 type-kpi tabular-nums-data">
                {newWordsLearned}
              </p>
            </div>

            <div className="py-3.5 pr-3 sm:px-3 min-w-0 border-r border-hairline-subtle">
              <p className="text-xs font-medium text-ink-secondary truncate">
                本輪準確率
              </p>
              <p className="mt-1 type-kpi tabular-nums-data">
                {accuracyPercent}%
              </p>
            </div>

            <div className="py-3.5 pl-3 sm:px-3 min-w-0">
              <p className="text-xs font-medium text-ink-secondary truncate">
                訓練時間
              </p>
              <p className="mt-1 type-kpi tabular-nums-data">
                {formatStudyDuration(durationSec)}
              </p>
            </div>
          </div>

          {/* Tomorrow Next-Step Cue */}
          <div className="flex items-start gap-2 text-sm text-ink-secondary">
            <Calendar className="size-4 shrink-0 mt-0.5 text-pine-ink" aria-hidden="true" />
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

          <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
            <Button
              variant="primary"
              size="md"
              leftIcon={<Home className="size-4" />}
              onClick={onReturnHome}
              className="sm:flex-1"
            >
              返回今日主頁
            </Button>
            <Button
              variant="secondary"
              size="md"
              leftIcon={<BarChart3 className="size-4" />}
              onClick={onNavigateDashboard}
              className="sm:flex-1"
            >
              查看 365 熱力圖
            </Button>
          </div>
        </div>
      </Card>

      {reviewedEntries.length > 0 && (
        <section aria-labelledby="session-reviewed-heading" className="space-y-2.5">
          <h2
            id="session-reviewed-heading"
            className="text-sm font-medium text-ink-secondary"
          >
            今輪接觸詞彙（{reviewedEntries.length}）
          </h2>

          <div className="overflow-hidden rounded-[var(--radius-card)] bg-paper-surface border border-hairline-default divide-y divide-hairline-subtle">
            {reviewedEntries.map((item) => {
              const { entry } = item;
              const outcome = resolveOutcome(item);
              const badgeMeta = OUTCOME_BADGE[outcome];

              return (
                <div key={entry.id} className="px-4 py-3 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 min-w-0">
                      <span
                        lang="en"
                        className="font-editorial text-lg font-semibold text-ink-primary"
                      >
                        {entry.word}
                      </span>
                      <span className="font-ipa text-xs text-ink-tertiary">
                        {entry.ipa}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <Badge tone={badgeMeta.tone} size="sm">
                        {badgeMeta.label}
                      </Badge>
                      {speech.isSupported && (
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`朗讀 ${entry.word}`}
                          onClick={() => speech.speak(entry.word)}
                        >
                          <Volume2 className="size-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                  <p className="text-sm text-ink-secondary leading-relaxed">
                    {entry.zhMeaning}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
