import { useId, useMemo, useState, type FormEvent } from 'react';
import { Check, Edit3 } from 'lucide-react';
import {
  AnimatedNumber,
  IS_TEST_ENV,
  LayoutGroup,
  MotionCollapse,
  MotionPop,
  SPRING_PILL,
  SparkleBurst,
  TRANSITION_REDUCED,
  m,
  useReducedMotion,
} from '../../lib/motion';
import { playSparkle, playSwitch } from '../../lib/soundFx';
import type { QuarterId, QuarterlyCheckin } from '../../types/ielts';
import { Badge, Button, Card } from '../../components/ui';
import {
  QUARTERS,
  calculateIeltsOverall,
  formatBand,
  hasCheckinContent,
  parseOptionalBand,
  parseOptionalCount,
  toDraft,
  type CheckinDraft,
} from './dashboardHelpers';

export interface QuarterlyCheckinsCardProps {
  checkins: Partial<Record<QuarterId, QuarterlyCheckin>>;
  saveCheckin: (checkin: QuarterlyCheckin) => void;
  numberFormatter: Intl.NumberFormat;
  className?: string;
}

const SKILL_FIELDS = [
  ['listening', 'Listening'],
  ['reading', 'Reading'],
  ['writing', 'Writing'],
  ['speaking', 'Speaking'],
] as const;

export function QuarterlyCheckinsCard({
  checkins,
  saveCheckin,
  numberFormatter,
  className = '',
}: QuarterlyCheckinsCardProps) {
  const reducedMotion = useReducedMotion();
  const quarterGroupId = useId();
  const [editingQuarter, setEditingQuarter] = useState<QuarterId | null>(null);
  const [confirmClearQuarter, setConfirmClearQuarter] =
    useState<QuarterId | null>(null);
  const [draft, setDraft] = useState<CheckinDraft>(() => toDraft());
  const [checkinError, setCheckinError] = useState<string | null>(null);
  const [savedQuarterNotice, setSavedQuarterNotice] =
    useState<QuarterId | null>(null);
  const [saveSparkleKey, setSaveSparkleKey] = useState(0);
  const [spotlightOverride, setSpotlightOverride] =
    useState<QuarterId | null>(null);

  const defaultSpotlightQuarter = useMemo<QuarterId>(() => {
    for (let i = QUARTERS.length - 1; i >= 0; i -= 1) {
      if (hasCheckinContent(checkins[QUARTERS[i].id])) {
        return QUARTERS[i].id;
      }
    }
    return QUARTERS[0].id;
  }, [checkins]);

  const activeSpotlightQuarter = spotlightOverride ?? defaultSpotlightQuarter;
  const spotlightMeta =
    QUARTERS.find((q) => q.id === activeSpotlightQuarter) ?? QUARTERS[0];
  const spotlightRecord = checkins[activeSpotlightQuarter];
  const spotlightOverall = calculateIeltsOverall(
    spotlightRecord?.listening,
    spotlightRecord?.reading,
    spotlightRecord?.writing,
    spotlightRecord?.speaking,
  );
  const spotlightReachedTarget =
    spotlightOverall !== null && spotlightOverall >= 8.0;

  const openEditorForQuarter = (quarter: QuarterId) => {
    setSpotlightOverride(quarter);
    setEditingQuarter(quarter);
    setConfirmClearQuarter(null);
    setDraft(toDraft(checkins[quarter]));
    setCheckinError(null);
    setSavedQuarterNotice(null);
  };

  const handleClearCheckin = (quarter: QuarterId) => {
    saveCheckin({
      quarter,
      notes: '',
      updatedAt: new Date().toISOString(),
    });
    setCheckinError(null);
    setConfirmClearQuarter(null);
    setEditingQuarter(null);
    setSavedQuarterNotice(null);
  };

  const handleSaveCheckin = (event: FormEvent, quarter: QuarterId) => {
    event.preventDefault();
    const vocabRes = parseOptionalCount(draft.vocabEstimate);
    const unknownRes = parseOptionalCount(draft.unknownPer300, 300);
    const lRes = parseOptionalBand(draft.listening);
    const rRes = parseOptionalBand(draft.reading);
    const wRes = parseOptionalBand(draft.writing);
    const sRes = parseOptionalBand(draft.speaking);

    if (!vocabRes.valid) {
      setCheckinError('詞量請填 0 以上整數。');
      return;
    }
    if (!unknownRes.valid) {
      setCheckinError('生字數請填 0 至 300 整數。');
      return;
    }
    if (!lRes.valid || !rRes.valid || !wRes.valid || !sRes.valid) {
      setCheckinError('分數需介乎 0.0 至 9.0（0.5 一級）。');
      return;
    }

    const nextCheckin: QuarterlyCheckin = {
      quarter,
      notes: draft.notes.trim(),
      updatedAt: new Date().toISOString(),
      ...(vocabRes.value !== undefined ? { vocabEstimate: vocabRes.value } : {}),
      ...(unknownRes.value !== undefined
        ? { unknownPer300: unknownRes.value }
        : {}),
      ...(lRes.value !== undefined ? { listening: lRes.value } : {}),
      ...(rRes.value !== undefined ? { reading: rRes.value } : {}),
      ...(wRes.value !== undefined ? { writing: wRes.value } : {}),
      ...(sRes.value !== undefined ? { speaking: sRes.value } : {}),
    };

    const hasSavedContent = hasCheckinContent(nextCheckin);
    saveCheckin(nextCheckin);
    setSpotlightOverride(quarter);
    setCheckinError(null);
    setConfirmClearQuarter(null);
    setEditingQuarter(null);
    setSavedQuarterNotice(hasSavedContent ? quarter : null);
    if (hasSavedContent) {
      playSparkle();
      setSaveSparkleKey((prev) => prev + 1);
    }
  };

  const { draftOverall, filledSkillsCount } = useMemo(() => {
    const l = parseOptionalBand(draft.listening);
    const r = parseOptionalBand(draft.reading);
    const w = parseOptionalBand(draft.writing);
    const s = parseOptionalBand(draft.speaking);
    const filled = [l, r, w, s].filter(
      (res) => res.valid && res.value !== undefined,
    ).length;
    if (!l.valid || !r.valid || !w.valid || !s.valid) {
      return { draftOverall: null, filledSkillsCount: filled };
    }
    return {
      draftOverall: calculateIeltsOverall(l.value, r.value, w.value, s.value),
      filledSkillsCount: filled,
    };
  }, [draft.listening, draft.reading, draft.speaking, draft.writing]);

  return (
    <Card
      as="section"
      elevation="raised"
      padding="lg"
      className={['min-w-0', className].filter(Boolean).join(' ')}
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="type-section">每季檢視（2026-12 → 2027-Q4）</h2>
          <p className="mt-0.5 type-caption">
            依官方 0.25 / 0.75 進位規則計算四科 IELTS Overall Band
          </p>
        </div>
        <Badge tone="pine" size="sm">
          目標 ≥ 8.0
        </Badge>
      </div>

      {/* Quarter Spotlight: Flat 2-Layer Layout (Pill Selector + 5 Equal-Height Cards + Independent Metadata Row) */}
      <div className="mt-4">
        <LayoutGroup id={quarterGroupId}>
          <div
            className="inline-flex max-w-full flex-wrap items-center gap-1 rounded-[var(--radius-inner)] bg-paper-recessed border border-hairline-subtle p-1"
            role="group"
            aria-label="快速切換焦點季度"
          >
            {QUARTERS.map((q) => {
              const selected = q.id === activeSpotlightQuarter;
              const recorded = hasCheckinContent(checkins[q.id]);
              return (
                <button
                  key={q.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => {
                    if (q.id !== activeSpotlightQuarter) {
                      playSwitch();
                    }
                    setSpotlightOverride(q.id);
                  }}
                  className={[
                    'relative inline-flex min-h-11 pointer-fine:min-h-9 items-center gap-1.5 rounded-[var(--radius-control)] px-3 py-1 text-xs font-medium cursor-pointer ui-pressable transition-colors duration-150 motion-reduce:transition-none',
                    selected
                      ? 'text-ink-primary'
                      : 'text-ink-secondary ui-hover-surface',
                  ].join(' ')}
                >
                  {selected && (
                    <m.span
                      layoutId={
                        IS_TEST_ENV ? undefined : 'dashboard-quarter-pill'
                      }
                      aria-hidden="true"
                      data-quarter-pill="active"
                      className="pointer-events-none absolute inset-0 rounded-[var(--radius-control)] bg-paper-surface dark:bg-paper-hover border border-hairline-default shadow-[var(--shadow-card)] dark:shadow-none"
                      transition={
                        reducedMotion ? TRANSITION_REDUCED : SPRING_PILL
                      }
                    />
                  )}
                  <span className="relative z-10 inline-flex items-center gap-1.5">
                    <span className="font-ipa tabular-nums-data">{q.label}</span>
                    {recorded && (
                      <span
                        aria-hidden="true"
                        className="size-1.5 rounded-full bg-pine-solid"
                      />
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </LayoutGroup>

        {/* 5 Strict Equal-Height Metric Cards (Overall + Listening/Reading/Writing/Speaking) */}
        <div
          data-quarterly-metrics-grid="true"
          className="mt-4 grid grid-cols-2 items-stretch gap-2.5 sm:grid-cols-5"
        >
          {/* Overall Band Stamp Card */}
          <div
            data-band-stamp="true"
            className={[
              'col-span-2 sm:col-span-1 flex min-w-0 flex-col justify-between rounded-[var(--radius-inner)] border px-3.5 py-3 transition-colors duration-200 ease-[var(--ease-out)] motion-reduce:transition-none',
              spotlightReachedTarget
                ? 'bg-status-ok-bg border-status-ok-border'
                : 'bg-pine-tint border-pine-tint-border',
            ].join(' ')}
          >
            <span className="block truncate text-xs font-medium text-ink-tertiary">
              {spotlightReachedTarget ? '已達 Band 8.0 目標' : '模考估計總分'}
            </span>
            <span
              translate="no"
              className={[
                'mt-1.5 block font-ipa text-2xl font-semibold leading-none tabular-nums-data',
                spotlightReachedTarget ? 'text-status-ok-text' : 'text-pine-ink',
              ].join(' ')}
            >
              {spotlightOverall !== null ? (
                <AnimatedNumber value={spotlightOverall} decimals={1} />
              ) : (
                formatBand(spotlightOverall)
              )}
            </span>
            <span className="mt-1.5 block truncate text-[11px] font-medium text-ink-tertiary tabular-nums-data">
              {spotlightMeta.label} · Overall
            </span>
          </div>

          {/* 4-Skill Band Cards */}
          {SKILL_FIELDS.map(([field, label]) => {
            const skillScore = spotlightRecord?.[field];
            return (
              <div
                key={field}
                className="flex min-w-0 flex-col justify-between rounded-[var(--radius-inner)] bg-paper-recessed border border-hairline-subtle px-3.5 py-3"
              >
                <span className="block truncate text-xs font-medium text-ink-tertiary">
                  {label}
                </span>
                <span className="mt-1.5 block font-ipa text-2xl font-semibold leading-none text-ink-primary tabular-nums-data">
                  {skillScore !== undefined ? (
                    <AnimatedNumber
                      value={skillScore}
                      decimals={1}
                      duration={0.36}
                    />
                  ) : (
                    formatBand(skillScore)
                  )}
                </span>
                <span className="mt-1.5 block truncate text-[11px] text-ink-tertiary">
                  {skillScore !== undefined ? '分項 Band' : '未填寫'}
                </span>
              </div>
            );
          })}
        </div>

        {/* Independent Full-Width Metadata & Spotlight Action Strip */}
        <div
          data-quarterly-meta-row="true"
          className="mt-3.5 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-hairline-subtle pt-3"
        >
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-secondary tabular-nums-data">
            <span className="font-medium text-ink-primary">
              {spotlightMeta.label} · {spotlightMeta.targetHint}
            </span>
            <span>
              詞彙量估算：
              {spotlightRecord?.vocabEstimate !== undefined
                ? numberFormatter.format(spotlightRecord.vocabEstimate)
                : '—'}
            </span>
            <span>
              300 字生字：
              {spotlightRecord?.unknownPer300 !== undefined
                ? `${spotlightRecord.unknownPer300} / 300`
                : '—'}
            </span>
          </div>
          <Button
            variant="ghost"
            size="sm"
            leftIcon={<Edit3 className="size-3.5" />}
            onClick={() => {
              if (editingQuarter === activeSpotlightQuarter) {
                setEditingQuarter(null);
                setConfirmClearQuarter(null);
              } else {
                openEditorForQuarter(activeSpotlightQuarter);
              }
            }}
            className="shrink-0"
          >
            {editingQuarter === activeSpotlightQuarter
              ? '收起表單'
              : hasCheckinContent(spotlightRecord)
                ? `編輯 ${spotlightMeta.label}`
                : `填寫 ${spotlightMeta.label}`}
          </Button>
        </div>
      </div>

      {/* Compact 5-Quarter Timeline Ledger with Inline Disclosure Forms */}
      <div className="mt-3 divide-y divide-hairline-subtle border-t border-hairline-subtle">
        {QUARTERS.map((q) => {
          const record = checkins[q.id];
          const hasContent = hasCheckinContent(record);
          const isEditing = editingQuarter === q.id;
          const overall = calculateIeltsOverall(
            record?.listening,
            record?.reading,
            record?.writing,
            record?.speaking,
          );
          const isBand8 = overall !== null && overall >= 8.0;

          return (
            <div key={q.id} className="py-2.5 sm:py-3 scroll-mt-16">
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                    <span className="font-ipa text-sm font-semibold text-ink-primary tabular-nums-data">
                      {q.label}
                    </span>
                    <span className="type-caption">{q.targetHint}</span>
                    {overall !== null && (
                      <Badge tone={isBand8 ? 'ok' : 'pine'} size="sm">
                        {isBand8
                          ? `Overall ${overall.toFixed(1)} · 達標`
                          : `Overall ${overall.toFixed(1)}`}
                      </Badge>
                    )}
                    {!hasContent && (
                      <span className="text-xs text-ink-tertiary">未記錄</span>
                    )}
                    {savedQuarterNotice === q.id && !isEditing && (
                      <MotionPop
                        delight
                        y={4}
                        initialScale={0.92}
                        className="relative inline-flex items-center gap-1 text-xs font-medium text-status-ok-text"
                      >
                        <Check className="size-3.5" aria-hidden="true" />
                        <span>已儲存</span>
                        <SparkleBurst
                          burstKey={saveSparkleKey}
                          tone="gold"
                          size={44}
                          className="z-20"
                        />
                      </MotionPop>
                    )}
                  </div>

                  {hasContent && record && (
                    <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-ink-secondary tabular-nums-data break-words">
                      <span>
                        L {formatBand(record.listening)} · R{' '}
                        {formatBand(record.reading)} · W{' '}
                        {formatBand(record.writing)} · S{' '}
                        {formatBand(record.speaking)}
                      </span>
                      {(record.vocabEstimate !== undefined ||
                        record.unknownPer300 !== undefined) && (
                        <span className="text-ink-tertiary">
                          詞量{' '}
                          {record.vocabEstimate !== undefined
                            ? numberFormatter.format(record.vocabEstimate)
                            : '—'}{' '}
                          · 生字{' '}
                          {record.unknownPer300 !== undefined
                            ? `${record.unknownPer300}/300`
                            : '—'}
                        </span>
                      )}
                    </div>
                  )}

                  {hasContent && record?.notes && !isEditing && (
                    <p className="mt-1 text-xs text-ink-secondary truncate">
                      {record.notes}
                    </p>
                  )}
                </div>

                <Button
                  variant="secondary"
                  size="sm"
                  leftIcon={<Edit3 className="size-3.5" />}
                  onClick={() => {
                    if (isEditing) {
                      setEditingQuarter(null);
                      setConfirmClearQuarter(null);
                    } else {
                      openEditorForQuarter(q.id);
                    }
                  }}
                  aria-expanded={isEditing}
                  className="shrink-0"
                >
                  {isEditing ? '收起' : hasContent ? '編輯' : '記錄'}
                </Button>
              </div>

              <MotionCollapse open={isEditing}>
                <div
                  className={[
                    'pt-3.5',
                    !isEditing ? 'pointer-events-none' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                >
                  <form
                    noValidate
                    onSubmit={(e) => handleSaveCheckin(e, q.id)}
                    className="rounded-[var(--radius-inner)] bg-paper-recessed border border-hairline-subtle p-4 sm:p-5 space-y-4"
                  >
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor={`vocab-est-${q.id}`}
                          className="block type-label mb-1.5"
                        >
                          詞量估計
                        </label>
                        <input
                          id={`vocab-est-${q.id}`}
                          name="vocabEstimate"
                          type="number"
                          inputMode="numeric"
                          min={0}
                          placeholder="7500"
                          value={draft.vocabEstimate}
                          onChange={(e) =>
                            setDraft((prev) => ({
                              ...prev,
                              vocabEstimate: e.target.value,
                            }))
                          }
                          className="w-full min-h-11 rounded-[var(--radius-control)] bg-paper-surface border border-hairline-default focus:border-pine-solid px-3.5 py-2 text-base text-ink-primary tabular-nums-data"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor={`unknown-300-${q.id}`}
                          className="block type-label mb-1.5"
                        >
                          生字數 / 300
                        </label>
                        <input
                          id={`unknown-300-${q.id}`}
                          name="unknownPer300"
                          type="number"
                          inputMode="numeric"
                          min={0}
                          max={300}
                          placeholder="8"
                          value={draft.unknownPer300}
                          onChange={(e) =>
                            setDraft((prev) => ({
                              ...prev,
                              unknownPer300: e.target.value,
                            }))
                          }
                          className="w-full min-h-11 rounded-[var(--radius-control)] bg-paper-surface border border-hairline-default focus:border-pine-solid px-3.5 py-2 text-base text-ink-primary tabular-nums-data"
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1.5 mt-1 mb-2.5">
                        <span className="type-label">分項成績（0.5 級距）</span>
                        {draftOverall !== null ? (
                          <Badge
                            tone={draftOverall >= 8.0 ? 'ok' : 'pine'}
                            size="sm"
                          >
                            Overall {draftOverall.toFixed(1)}
                            {draftOverall >= 8.0 ? ' · 達標' : ''}
                          </Badge>
                        ) : (
                          filledSkillsCount > 0 && (
                            <span className="text-xs text-ink-tertiary">
                              填齊 4 科自動計算 Overall
                            </span>
                          )
                        )}
                      </div>
                      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                        {SKILL_FIELDS.map(([field, label]) => (
                          <div key={field}>
                            <label
                              htmlFor={`${field}-${q.id}`}
                              className="block text-xs font-medium text-ink-secondary mb-1.5"
                            >
                              {label}
                            </label>
                            <input
                              id={`${field}-${q.id}`}
                              name={field}
                              type="number"
                              inputMode="decimal"
                              min={0}
                              max={9}
                              step={0.5}
                              placeholder="7.5"
                              value={draft[field]}
                              onChange={(e) =>
                                setDraft((prev) => ({
                                  ...prev,
                                  [field]: e.target.value,
                                }))
                              }
                              className="w-full min-h-11 rounded-[var(--radius-control)] bg-paper-surface border border-hairline-default focus:border-pine-solid px-3.5 py-2 text-base text-ink-primary font-ipa tabular-nums-data"
                            />
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor={`notes-${q.id}`}
                        className="block type-label mb-1.5"
                      >
                        筆記
                      </label>
                      <textarea
                        id={`notes-${q.id}`}
                        name="notes"
                        rows={2}
                        placeholder="弱項或下季重點…"
                        value={draft.notes}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            notes: e.target.value,
                          }))
                        }
                        className="w-full rounded-[var(--radius-control)] bg-paper-surface border border-hairline-default focus:border-pine-solid px-3.5 py-2.5 text-base text-ink-primary"
                      />
                    </div>

                    <MotionCollapse open={Boolean(checkinError)}>
                      {checkinError && (
                        <p
                          role="alert"
                          className="rounded-[var(--radius-control)] bg-status-err-bg border border-status-err-border px-3.5 py-2.5 text-sm text-status-err-text"
                        >
                          {checkinError}
                        </p>
                      )}
                    </MotionCollapse>

                    <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
                      <div className="min-w-0">
                        {hasContent && confirmClearQuarter !== q.id && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setConfirmClearQuarter(q.id)}
                            className="text-status-err-text"
                          >
                            清除
                          </Button>
                        )}
                        <MotionCollapse
                          open={hasContent && confirmClearQuarter === q.id}
                        >
                          <div
                            role="alert"
                            className="flex flex-col gap-2.5 rounded-[var(--radius-control)] border border-status-err-border bg-status-err-bg px-3.5 py-2.5 sm:flex-row sm:items-center sm:justify-between"
                          >
                            <span className="text-xs font-medium text-status-err-text">
                              確定清除此季紀錄？
                            </span>
                            <div className="flex shrink-0 items-center justify-end gap-2">
                              <Button
                                variant="danger"
                                size="sm"
                                onClick={() => handleClearCheckin(q.id)}
                              >
                                確認清除
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setConfirmClearQuarter(null)}
                              >
                                取消清除
                              </Button>
                            </div>
                          </div>
                        </MotionCollapse>
                      </div>
                      <div className="flex shrink-0 items-center justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setEditingQuarter(null);
                            setConfirmClearQuarter(null);
                            setCheckinError(null);
                          }}
                        >
                          取消
                        </Button>
                        <Button type="submit" variant="primary" size="sm">
                          儲存
                        </Button>
                      </div>
                    </div>
                  </form>
                </div>
              </MotionCollapse>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
