import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { LayoutGroup, motion } from 'motion/react';
import { EMAIL_TEMPLATES } from '../../data/toolkitData';
import { useTripStore } from '../../context/TripStore';
import { interpolateEmail } from '../../lib/formatters';
import { SPRING_PILL } from '../../lib/motion';
import type { EmailFormValues, EmailTemplateId } from '../../types/trip';

type CopiedKind = 'subject' | 'body' | null;

interface FieldConfig {
  key: keyof EmailFormValues;
  label: string;
  placeholder: string;
  type?: 'text' | 'email';
  inputMode?: 'text' | 'email' | 'numeric';
  autoComplete?: string;
  maxLength?: number;
  mono?: boolean;
  relevantTemplates: EmailTemplateId[];
}

const FORM_FIELDS: FieldConfig[] = [
  {
    key: 'guestName',
    label: '英文姓名',
    placeholder: '護照英文拼音',
    type: 'text',
    autoComplete: 'name',
    maxLength: 64,
    relevantTemplates: ['dormy', 'wakamatsuya', 'hananoyu'],
  },
  {
    key: 'guestEmail',
    label: '電郵地址',
    placeholder: 'name@example.com',
    type: 'email',
    inputMode: 'email',
    autoComplete: 'email',
    maxLength: 100,
    mono: true,
    relevantTemplates: ['hananoyu'],
  },
  {
    key: 'stayARef',
    label: 'Stay A 預約編號',
    placeholder: '1/27–29 Dormy Inn',
    type: 'text',
    maxLength: 48,
    mono: true,
    relevantTemplates: ['dormy'],
  },
  {
    key: 'stayBRef',
    label: 'Stay B 預約編號',
    placeholder: '1/30–2/1 Dormy Inn',
    type: 'text',
    maxLength: 48,
    mono: true,
    relevantTemplates: ['dormy'],
  },
  {
    key: 'wakamatsuyaRef',
    label: '若松屋預約編號',
    placeholder: '1/29 藏王溫泉',
    type: 'text',
    maxLength: 48,
    mono: true,
    relevantTemplates: ['wakamatsuya'],
  },
  {
    key: 'bagCount',
    label: '大喼件數',
    placeholder: '2',
    type: 'text',
    inputMode: 'numeric',
    maxLength: 4,
    mono: true,
    relevantTemplates: ['dormy'],
  },
];

const EMPTY_FORM: EmailFormValues = {
  guestName: '',
  guestEmail: '',
  stayARef: '',
  stayBRef: '',
  wakamatsuyaRef: '',
  bagCount: '',
};

async function copyTextWithFallback(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to execCommand fallback for non-secure contexts or restricted browsers.
    }
  }

  if (typeof document === 'undefined') {
    return false;
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '0';
    textarea.style.left = '-9999px';
    textarea.style.opacity = '0';
    textarea.style.fontSize = '16px';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    textarea.setSelectionRange(0, text.length);
    const copied = document.execCommand('copy');
    document.body.removeChild(textarea);
    return copied;
  } catch {
    return false;
  }
}

export function EmailGeneratorSection() {
  const { emailForm, updateEmailForm, showToast } = useTripStore();
  const [activeId, setActiveId] = useState<EmailTemplateId>(
    EMAIL_TEMPLATES[0]?.id ?? 'dormy'
  );
  const [copiedKind, setCopiedKind] = useState<CopiedKind>(null);
  const [showJpPreview, setShowJpPreview] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const activeTemplate = useMemo(
    () => EMAIL_TEMPLATES.find((tpl) => tpl.id === activeId) ?? EMAIL_TEMPLATES[0],
    [activeId]
  );

  const interpolatedSubject = useMemo(
    () => (activeTemplate ? interpolateEmail(activeTemplate.subjectTemplate, emailForm) : ''),
    [activeTemplate, emailForm]
  );

  const interpolatedBody = useMemo(
    () => (activeTemplate ? interpolateEmail(activeTemplate.bodyTemplate, emailForm) : ''),
    [activeTemplate, emailForm]
  );

  const hasAnyValue = useMemo(
    () => Object.values(emailForm).some((value) => value.trim().length > 0),
    [emailForm]
  );

  const hasUnfilledPlaceholders = useMemo(
    () => interpolatedSubject.includes('[') || interpolatedBody.includes('['),
    [interpolatedSubject, interpolatedBody]
  );

  const triggerCopiedBadge = useCallback((kind: Exclude<CopiedKind, null>) => {
    setCopiedKind(kind);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopiedKind(null);
      copyTimerRef.current = null;
    }, 1800);
  }, []);

  const handleCopy = useCallback(
    async (kind: 'subject' | 'body') => {
      const targetText = kind === 'subject' ? interpolatedSubject : interpolatedBody;
      const ok = await copyTextWithFallback(targetText);
      if (ok) {
        triggerCopiedBadge(kind);
        showToast(kind === 'subject' ? '已複製日文電郵主旨' : '已複製日文電郵');
      } else {
        showToast('未能自動複製，請長按文字手動複製');
      }
    },
    [interpolatedSubject, interpolatedBody, showToast, triggerCopiedBadge]
  );

  const handleClearForm = useCallback(() => {
    updateEmailForm(EMPTY_FORM);
    showToast('已清除本機電郵欄位');
  }, [updateEmailForm, showToast]);

  if (!activeTemplate) {
    return null;
  }

  return (
    <section aria-labelledby="toolkit-email-heading" className="space-y-6">
      {/* Header + Local Privacy Note */}
      <div className="space-y-1.5">
        <div className="flex items-baseline justify-between gap-3">
          <h2
            id="toolkit-email-heading"
            className="font-serif text-lg font-semibold tracking-tight text-[var(--w-ink)]"
          >
            日文電郵草稿
          </h2>
          {hasAnyValue ? (
            <button
              type="button"
              onClick={handleClearForm}
              className="text-xs text-[var(--w-sub)] underline underline-offset-4 decoration-[var(--w-line)] cursor-pointer touch-manipulation py-1 px-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--w-accent)] rounded-sm"
            >
              清空欄位
            </button>
          ) : null}
        </div>
        <p className="text-xs leading-relaxed text-[var(--w-sub)]">
          只儲存在你嘅手機瀏覽器，絕不會上傳或公開
        </p>
      </div>

      {/* Compact Local-Only Form Grid */}
      <div className="rounded-xl border border-[var(--w-line)] bg-[var(--w-paper)] px-4 py-4 sm:px-5 sm:py-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
          {FORM_FIELDS.map((field) => {
            const inputId = `email-field-${field.key}`;
            const isRelevant = field.relevantTemplates.includes(activeTemplate.id);
            return (
              <div key={field.key} className="min-w-0 space-y-1">
                <label
                  htmlFor={inputId}
                  className="flex items-center justify-between gap-2 text-[11px] font-medium tracking-wide text-[var(--w-sub)]"
                >
                  <span>{field.label}</span>
                  {isRelevant ? (
                    <span
                      aria-hidden="true"
                      className="font-mono text-[10px] text-[var(--w-accent)]"
                    >
                      本篇適用
                    </span>
                  ) : null}
                </label>
                <input
                  id={inputId}
                  name={field.key}
                  type={field.type ?? 'text'}
                  inputMode={field.inputMode}
                  autoComplete={field.autoComplete ?? 'off'}
                  spellCheck={false}
                  maxLength={field.maxLength}
                  value={emailForm[field.key]}
                  placeholder={field.placeholder}
                  onChange={(event) =>
                    updateEmailForm({ [field.key]: event.target.value })
                  }
                  className={`w-full min-w-0 min-h-[40px] bg-transparent border-0 border-b border-[var(--w-line)] px-0 py-1.5 text-[16px] sm:text-sm text-[var(--w-ink)] placeholder:text-[var(--w-faint)] focus:border-[var(--w-accent)] focus:outline-none transition-colors rounded-none ${
                    field.mono ? 'font-mono tabular-nums' : 'font-sans'
                  }`}
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* 3 Clean Text Template Tabs */}
      <div className="space-y-4">
        <LayoutGroup id="jp-email-templates">
          <div
            role="tablist"
            aria-label="日文電郵範本"
            className="flex items-center gap-5 sm:gap-7 border-b border-[var(--w-line)] overflow-x-auto no-scrollbar"
          >
            {EMAIL_TEMPLATES.map((tpl) => {
              const isActive = tpl.id === activeTemplate.id;
              return (
                <button
                  key={tpl.id}
                  type="button"
                  role="tab"
                  id={`email-tab-${tpl.id}`}
                  aria-selected={isActive}
                  aria-controls={`email-panel-${tpl.id}`}
                  onClick={() => {
                    setActiveId(tpl.id);
                    setCopiedKind(null);
                  }}
                  className={`relative shrink-0 min-h-[44px] py-2.5 text-xs sm:text-sm whitespace-nowrap cursor-pointer touch-manipulation select-none transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-[var(--w-accent)] ${
                    isActive
                      ? 'font-medium text-[var(--w-ink)]'
                      : 'font-normal text-[var(--w-sub)] hover:text-[var(--w-ink)]'
                  }`}
                >
                  {tpl.label}
                  {isActive ? (
                    <motion.span
                      layoutId="email-template-underline"
                      transition={SPRING_PILL}
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-[1.5px] rounded-full bg-[var(--w-accent)]"
                    />
                  ) : null}
                </button>
              );
            })}
          </div>
        </LayoutGroup>

        {/* Active Template Panel */}
        <div
          role="tabpanel"
          id={`email-panel-${activeTemplate.id}`}
          aria-labelledby={`email-tab-${activeTemplate.id}`}
          className="space-y-3"
        >
          {/* Recipient & Usage Cue */}
          <div className="space-y-1 text-xs leading-relaxed">
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-[var(--w-ink)]">
              <span className="font-mono text-[10px] tracking-wider uppercase text-[var(--w-faint)]">
                TO
              </span>
              <span className="font-serif font-medium">{activeTemplate.recipient}</span>
            </div>
            <p className="text-[var(--w-sub)]">{activeTemplate.usageCue}</p>
          </div>

          {/* Crisp Letter Card: HK Summary + Direct Copy Bar + Collapsible Japanese Original */}
          <div className="rounded-xl border border-[var(--w-line)] bg-[var(--w-paper)] overflow-hidden">
            {/* Quiet Action Bar (Always Ready to Copy Without Reading Japanese) */}
            <div className="px-4 py-3.5 sm:px-5 bg-[var(--w-bg)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 min-w-0">
                <span className="text-xs text-[var(--w-sub)]">
                  {hasUnfilledPlaceholders
                    ? '尚有方括號欄位待填，上方輸入會即時套用'
                    : '已套用本機欄位，可直接複製貼上寄出'}
                </span>
                <button
                  type="button"
                  data-email-jp-toggle=""
                  aria-expanded={showJpPreview}
                  aria-controls={`email-jp-preview-${activeTemplate.id}`}
                  onClick={() => setShowJpPreview((prev) => !prev)}
                  className="inline-flex min-h-[32px] items-center gap-1 text-xs font-medium text-[var(--w-sub)] underline underline-offset-4 decoration-[var(--w-line)] cursor-pointer touch-manipulation select-none transition-colors hover:text-[var(--w-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--w-accent)] rounded-sm"
                >
                  <span>{showJpPreview ? '收起日文原文' : '展開日文原文'}</span>
                  <span aria-hidden="true" className="text-[10px]">
                    {showJpPreview ? '▴' : '▾'}
                  </span>
                </button>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => void handleCopy('subject')}
                  className="flex-1 sm:flex-none min-h-[40px] px-3.5 rounded-lg border border-[var(--w-line)] bg-[var(--w-paper)] text-xs font-medium text-[var(--w-ink)] cursor-pointer touch-manipulation active:scale-[0.98] transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--w-accent)]"
                >
                  {copiedKind === 'subject' ? '已複製 ✓' : '複製主旨'}
                </button>
                <button
                  type="button"
                  onClick={() => void handleCopy('body')}
                  className="flex-1 sm:flex-none min-h-[40px] px-4 rounded-lg bg-[var(--w-accent)] text-xs font-medium text-[var(--w-accent-ink)] cursor-pointer touch-manipulation active:scale-[0.98] transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--w-accent)] focus-visible:ring-offset-1"
                >
                  {copiedKind === 'body' ? '已複製 ✓' : '複製全文'}
                </button>
              </div>
            </div>

            {showJpPreview ? (
              <div
                id={`email-jp-preview-${activeTemplate.id}`}
                data-email-jp-preview=""
                className="border-t border-[var(--w-line)]"
              >
                {/* Subject Block */}
                <div className="px-4 py-3.5 sm:px-5 border-b border-[var(--w-line)] space-y-1">
                  <div className="font-mono text-[10px] tracking-wider uppercase text-[var(--w-faint)]">
                    SUBJECT · 日文主旨
                  </div>
                  <p className="font-serif text-sm font-medium leading-relaxed text-[var(--w-ink)] break-words select-text">
                    {interpolatedSubject}
                  </p>
                </div>

                {/* Body Block */}
                <div className="px-4 py-4 sm:px-5 sm:py-5">
                  <div className="font-mono text-[10px] tracking-wider uppercase text-[var(--w-faint)] mb-2">
                    BODY · 日文內文
                  </div>
                  <pre className="font-serif text-[13.5px] sm:text-sm leading-[1.85] text-[var(--w-ink)] whitespace-pre-wrap break-words m-0 select-text tabular-nums">
                    {interpolatedBody}
                  </pre>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}

export default EmailGeneratorSection;
