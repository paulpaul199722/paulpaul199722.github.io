# IELTS 8.0 每日 10 分鐘 — Design System & UI Specification

This document is the authoritative visual, typographic, token, interaction, and layout contract for `ielts8-src/` (**Warm Editorial Study Folio × Tactile Calm PWA**). All Wave 2 feature builders and QA auditors must follow these rules verbatim.

---

## 1. Web UI/UX Design Skills Read & Applied

Every decision below is grounded in the repository's installed design skills:

| Skill | Source Path | Concrete Laws Enforced Here |
| --- | --- | --- |
| **frontend-design** | `.agents/skills/frontend-design/SKILL.md` | Distinctive editorial identity avoiding cold concrete (`#E6E6E2` / `0px`) or AI-slop terracotta; clear role separation across `Newsreader` + `Plus Jakarta Sans` / `Noto Sans TC` + `JetBrains Mono`; `<80ch` line measure; no all-caps eyebrows, decorative `01/02/03`, or single-word italic gimmicks. |
| **interface-design** | `.agents/skills/interface-design/SKILL.md` | Domain-grounded `--paper-*` / `--ink-*` / `--pine-*` token names; ~60/30/10 neutral-to-accent ratio; 4-level ink hierarchy; recessed inset surfaces; single focal point per view; crisp tactile warmth. |
| **impeccable** | `.agents/skills/impeccable/SKILL.md` & `reference/craft-floor.md` | **Operate + Read** mode: earned familiarity, calm chrome, zero card-inside-card nesting, zero decorative `border-l-4` stripes on rounded cards, no emojis as UI icons, styled browser surfaces (`::selection`, `caret-color`, `color-scheme`, `tabular-nums`), `>=4.5:1` body & placeholder contrast across every surface. |
| **mobile-native** | `.agents/skills/mobile-native/SKILL.md` | `viewport-fit=cover` + `interactive-widget=resizes-content`; never `user-scalable=no`; `100dvh` app shell; `env(safe-area-inset-*)`; `>=16px` inputs (no iOS zoom); `-webkit-tap-highlight-color: transparent`; `touch-action: manipulation`; `user-select: none` on controls only; immediate `:active` press feedback (`scale(0.98)`); all `:hover` strictly gated inside `@media (hover: hover) and (pointer: fine)`; dual `theme-color` meta tags (`#FAF7F3` / `#0F1513`). |
| **web-design-guidelines** | `.agents/skills/web-design-guidelines/references/command.md` | Semantic `<button>` / `<a>` / `<label>` before ARIA; `aria-label` on icon-only buttons; `aria-hidden="true"` on Lucide icons; `aria-live="polite"` on toasts/status; `:focus-visible` ring everywhere; `overscroll-behavior: contain` inside modals; `color-scheme` on `<html>`; `text-wrap: balance/pretty`; real `…` and curly quotes; `Intl.DateTimeFormat`/`Intl.NumberFormat`; `min-w-0` on shrinking flex children. |
| **ui-design** | `.agent/skills/ui-design/SKILL.md` | One primary Oxford Pine button per view; `44px` floor (`48px` transparent coarse-pointer hit extension on compact buttons); no decorative icons inside stat/KPI cards; `truncate` on KPI labels; concentric radius (`outer >= inner + padding`); zero `font-weight` shift on active tabs; light layered warm shadow vs dark `box-shadow: none` + `1px` crisp hairline. |
| **product-design** | `.agent/skills/product-design/SKILL.md` | One primary action per screen; inline disclosure before modals; zero nested modals; two-step inline confirmation for destructive reset; distinct empty states; keyboard equivalent for every card/tab interaction. |
| **typography-audit** | `.agent/skills/typography-audit/SKILL.md` | `16px` (`1rem`) readable body & input floor at all breakpoints; fixed rem role scale (~1.2x ratio); trimmed Google Font weights; dark-mode optical leading compensation (`1.68`). |
| **ui-animation** | `.agent/skills/ui-animation/SKILL.md` | Animate `transform` and `opacity` (plus color tints) only — never `transition: all` or layout props; custom ease-out `cubic-bezier(0.22, 1, 0.36, 1)`; immediate `:active` press (`110ms`); modals enter from `scale(0.96)` on desktop / `translateY(16px)` bottom sheet on mobile; `[data-theme-switching]` transition suppression on theme flip; `prefers-reduced-motion` preserves opacity/color feedback and drops spatial travel. |

---

## 2. Domain, Color World, Signature Element & Rejected Defaults

### Target Human & Usage Scene
A Hong Kong Cantonese-speaking professional with solid workplace English (`B1–B2`: *postpone*, *allocate*, *reliable*, *rough*) building an unhurried **10-minute weekday commute/desk habit** and a **Sunday ~80-word active-output practice** toward IELTS Band 8.0 through 2027.

### Domain Territory (Warm Editorial Study Folio × Tactile Calm PWA)
1. **Warm Rag Paper (`#FAF7F3`)** & **Nocturnal Study Slate (`#0F1513`)**
2. **Annotated bilingual lexicon** (`Newsreader` English academic headword, `JetBrains Mono` British IPA `/ˈmɪt.ɪ.ɡeɪt/`, collocation pairings, `Plus Jakarta Sans` + `Noto Sans TC` Cantonese/HK notes)
3. **Leitner progressive recall boxes** (Box 0 New → Box 1–2 Guided Cloze → Box 3–5 Audio Dictation)
4. **Ruled cloze writing line** & proofreader's pass/revise marks
5. **365-day study ledger** distinguishing the 2-min survival floor from the 10-min full session

### Color World
- **Warm Rag Paper (`#FAF7F3`)**: Uncoated examination booklet canvas.
- **Pressed Vellum (`#FFFEFB`)**: Elevated reading & study card surface with whisper warm shadow.
- **Iron-Gall Charcoal (`#151E1A`)**: Crisp ink-on-paper body text (never pure `#000`).
- **Oxford Pine (`#0E4D3B`)**: Single committed brand accent & primary CTA (`--btn-primary-bg`), paired in dark mode with **Spruce Mint (`#6EC49A` solid / `#7ED0A7` ink)** on **Nocturnal Study Slate (`#0F1513` canvas / `#17201D` surface)**.
- **Milled Brass (`#6F4910` / `#FBF0DC` light; `#E5BE78` / `#2B2111` dark)**: Reserved exclusively for semantic `有啲難` (Hard) & `<80%` review-load caution.
- **Proofreader's Crimson (`#96282E` / `#FDECEA` light; `#F49690` / `#30191A` dark)**: Reserved exclusively for semantic `重溫` (Again) & error states.

### Signature Elements (Visible in 5 Specific Places)
1. **Editorial Bilingual Headword Lockup**: Study cards and Vocab detail pair `Newsreader` (optical serif English headword) with crisp `Plus Jakarta Sans` + `Noto Sans TC` explanations and `JetBrains Mono` IPA.
2. **Ruled Cloze Blank (`______`)**: Fill-in-the-blank questions render a ruled underline exam slot (`rounded-t-[6px]`) inline in the sentence, resolving into Oxford Pine tint upon entry and semantic wash on confirmation.
3. **Live Inflection Word Chips (Sunday Studio)**: Five same-topic word chips sit directly above the writing surface and flip smoothly to verified pine/ok fill the instant any accepted inflection (`acceptedForms` / `wordFamily`) is detected in the draft.
4. **Two-Intensity 365-Day Habit Seal**: The heatmap separates **2-min survival floor** (`--heatmap-floor2`) from **10-min full session** (`--heatmap-daily10`), celebrating consistency without gamified noise.
5. **Calm Unified Feedback & Grading Rail**: Grading (`重溫 / 有啲難 / 識晒`) anchors cleanly in a single bottom slot paired with `Upgrade Anchor + Collocations + IELTS Tip`, with zero layout bounce.

### Rejected Defaults
1. **Rejected:** Cold limestone concrete (`#E6E6E2`) + pure black CTAs + `0px` razor corners, or generic indigo/violet & AI-slop `#F4F1EA` + `#D97757` terracotta → **Chosen:** Warm Rag Paper (`#FAF7F3`) + Oxford Pine (`#0E4D3B`) primary CTA + Nocturnal Study Slate (`#0F1513`) + Spruce Mint (`#6EC49A`).
2. **Rejected:** Duolingo mascot/emoji confetti, card-inside-card mosaics, `border-l-4` stripes on rounded boxes, icon-inside-every-KPI-box, ALL-CAPS tracked eyebrows → **Chosen:** Quiet Operate/Read layout, concentric radii (`10/12/16/20px`), plain-label tabular KPIs, single-stroke Lucide icons (`aria-hidden="true"`).
3. **Rejected:** Mobile website tells (`100vh`, `<16px` zooming inputs, sticky `:hover`, modal-over-modal settings, `font-weight` shift on active tabs) → **Chosen:** `100dvh`, `safe-area-inset-*`, `16px` input minimum, `@media (hover: hover) and (pointer: fine)` gated hover + `:active` `scale(0.98)`, single-layer responsive Bottom Sheet ⇄ Dialog `<Modal>`, surface/color-only tab indicators.

---

## 3. Typography & Bilingual zh-Hant-HK / English Hierarchy

### Font Families (`index.html` + `src/styles/tokens.css`)
- **`--font-serif`**: `"Newsreader", Georgia, "Times New Roman", serif` (`opsz 16..72`, `wght 500;600`)
  - Reserved strictly for **English academic headwords** (`.type-headword`, `.type-display-word`, `.type-ledger-word`, `.font-editorial`). Never used on buttons, tabs, Chinese headings, or KPI numbers.
- **`--font-sans`**: `"Plus Jakarta Sans", "Noto Sans TC", -apple-system, BlinkMacSystemFont, "PingFang HK", "Microsoft JhengHei", sans-serif` (`Plus Jakarta Sans 400;500;600;700`, `Noto Sans TC 400;500;600`)
  - Owns all UI chrome, navigation, buttons, form controls, KPIs, zh-Hant-HK meanings, IELTS tips, and example sentences.
- **`--font-mono`**: `"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace` (`wght 400;500`)
  - Reserved strictly for **IPA phonetics** (`.font-ipa`) and **Profile ID / API key inputs**.

### Type Scale & Roles (Fixed `rem` Scale, ~1.2x Ratio)
| Role | Utility Class | Size | Weight | Line Height | Tracking | Usage |
| --- | --- | --- | --- | --- | --- | --- |
| **Lexical Headword** | `.type-headword` | `2rem` (32px) | `600` | `1.15` | `-0.02em` | Study card & Vocab detail English word (`--font-serif`) |
| **Page Title** | `.type-title` | `1.5rem` (24px) | `600` | `1.25` | `-0.02em` | View `<h1>` (`text-wrap: balance`) |
| **Section Heading** | `.type-section` | `1.125rem` (18px) | `600` | `1.35` | `-0.01em` | Card/panel/modal titles (`text-wrap: balance`) |
| **KPI Hero Value** | `.type-kpi` | `1.75rem` (28px) | `600` | `1.1` | `-0.02em` | `tabular-nums` dashboard metrics (`--font-sans`) |
| **Body / Study Sentence** | `.type-body` | `1rem` (16px) | `400` | `1.6` (`1.68` dark) | `0` | **16px floor everywhere** (`text-wrap: pretty`) |
| **Control / Label** | `.type-label` | `0.875rem` (14px) | `500` | `1.4` | `0` | Buttons, tabs, chip text, compact labels |
| **Caption / Meta** | `.type-caption` | `0.75rem` (12px) | `500` | `1.4` | `0` | Dates, IPA metadata, axis ticks (never all-caps) |

### Non-Negotiable Typographic Rules
- **16px Body & Input Floor:** All study sentences, Chinese explanations, prompt instructions, and form inputs (`input`, `textarea`, `select`) render at `>= 16px` (`1rem`) across mobile and desktop.
- **Zero `font-weight` Shift on Nav/Tabs:** Active, hover, and default states keep constant `font-medium` (`500`), relying on surface elevation, color contrast, and indicator borders only.
- **Tabular Numerals:** Apply `tabular-nums` (`.tabular-nums-data` / `.type-kpi`) to streaks, due counts, timers, word counters, band scores, and accuracy percentages.
- **Punctuation & Formatting:** Use `…` (`載入中…`, `儲存中…`), curly quotes `「」` / `“` `”`, and `Intl.DateTimeFormat` / `Intl.NumberFormat` (`zh-HK`).

---

## 4. Color, Surface, Geometry & Contrast System

All color, radius, shadow, and motion tokens live in `ielts8-src/src/styles/tokens.css` and are mapped via Tailwind v4 `@theme inline` in `ielts8-src/src/index.css`. Every text/surface pair is verified `>= 4.5:1` WCAG AA contrast in both Light and Dark modes.

### Semantic Tokens
| Category | Token | Light Value (Warm Rag Paper) | Dark Value (Nocturnal Study Slate) | Role & Verified Contrast |
| --- | --- | --- | --- | --- |
| **Surfaces** | `--paper-canvas` (`--bg`) | `#FAF7F3` (`oklch(0.978 0.007 85)`) | `#0F1513` | Page canvas (`theme-color` sync) |
| | `--paper-surface` (`--surface`) | `#FFFEFB` (`oklch(0.996 0.003 85)`) | `#17201D` | Elevated cards, nav bar, modals |
| | `--paper-recessed` (`--surface-recessed`) | `#F2EFE8` (`oklch(0.952 0.009 85)`) | `#111916` | Inset input wells, tab tracks, recessed strips |
| | `--paper-hover` (`--surface-hover`) | `#EAE5DC` (`oklch(0.925 0.011 85)`) | `#1E2A26` | Capability-gated hover on neutral surfaces |
| **Ink (4 levels)** | `--ink-primary` (`--ink`) | `#151E1A` (15.95:1) | `#F0ECE4` (14.14–15.68:1) | Headings, headwords, primary copy |
| | `--ink-secondary` | `#3D4B44` (8.59:1) | `#C6C3BA` (9.45:1) | Supporting copy, zh meanings |
| | `--ink-tertiary` | `#5B6961` (5.40:1) | `#9AA39D` (6.42:1) | Metadata, labels, **placeholders** |
| | `--ink-muted` | `#637069` (4.51–5.14:1) | `#8C9690` (5.46–6.05:1) | Disabled captions, quiet hints |
| **Brand Accent** | `--pine-solid` / `--btn-primary-bg` | `#0E4D3B` | `#6EC49A` | Primary CTA, active progress fill |
| | `--pine-hover` | `#0A3D2E` | `#82D1AA` | Fine-pointer hover on primary CTA |
| | `--pine-active` | `#083024` | `#5CB489` | Pressed state on primary CTA |
| | `--pine-ink` | `#0E4D3B` (9.17:1) | `#7ED0A7` (9.10–10.09:1) | Text accent, active underline tab, links |
| | `--pine-tint` | `#E4F0EA` | `#172D25` | Selected chip/badge/pine button fill |
| | `--pine-tint-border` | `color-mix(in oklch, #0E4D3B 28%, transparent)` | `color-mix(in oklch, #6EC49A 34%, transparent)` | Selected chip/badge hairline |
| | `--on-accent` / `--btn-primary-fg` | `#FFFEFB` (9.71:1) | `#0B1A14` (8.55:1) | Text/icons on `--pine-solid` |
| **Semantic Status** | `--status-ok-*` | `#E4F0EA` bg / `#0E4D3B` text (8.38:1) | `#172D25` bg / `#7ED0A7` text (7.97:1) | `識晒`, word match, optimal accuracy |
| | `--status-warn-*` | `#FBF0DC` bg / `#6F4910` text (7.05:1) | `#2B2111` bg / `#E5BE78` text (9.01:1) | `有啲難`, `<80%` review caution |
| | `--status-err-*` | `#FDECEA` bg / `#96282E` text (6.96:1) | `#30191A` bg / `#F49690` text (7.51:1) | `重溫`, error, destructive confirm |
| | `--status-info-*` | `#E3F1FA` bg / `#16506E` text (7.57:1) | `#14242E` bg / `#89C2E6` text (8.27:1) | `>95%` step-up hint, sync info |
| **365-Day Heatmap** | `--heatmap-empty` | `#EAE5DC` | `#1C2622` | No study logged |
| | `--heatmap-floor2` | `#8BBFA7` | `#2E644F` | 2-min survival floor |
| | `--heatmap-daily10` | `#0E4D3B` | `#6EC49A` | 10-min full session |
| | `--heatmap-today-ring` | `#0E4D3B` | `#7ED0A7` | Today indicator outline |
| **Leitner Box Bars** | `--box-bar-5` → `--box-bar-1` | `#0E4D3B` → `#9DC4B6` | `#6EC49A` → `#1F4E3A` | Progressive pine/spruce ramp |
| | `--box-bar-0` | `#9B6E24` | `#E5BE78` | Unlearned / Box 0 queue |
| **Hairlines & Focus** | `--hairline-subtle` | `rgba(21, 30, 26, 0.08)` | `rgba(240, 236, 228, 0.08)` | Row dividers, recessed borders |
| | `--hairline-default` | `rgba(21, 30, 26, 0.13)` | `rgba(240, 236, 228, 0.14)` | Card, input, button borders |
| | `--hairline-strong` | `rgba(21, 30, 26, 0.26)` | `rgba(240, 236, 228, 0.28)` | Hover border emphasis, cloze baseline |
| | `--focus-ring` | `var(--pine-solid)` (`#0E4D3B`) | `var(--pine-ink)` (`#7ED0A7`) | `2px solid` + `2px` offset |

### Elevation & Concentric Geometry Rules
- **Single Committed Depth Strategy:**
  - **Light Mode:** Crisp `1px` `--hairline-default` border + soft warm elevation shadow:
    - `--shadow-card: 0 1px 2px rgba(21, 30, 26, 0.04), 0 4px 14px -4px rgba(21, 30, 26, 0.06)`
    - `--shadow-popover: 0 4px 16px -4px rgba(21, 30, 26, 0.10), 0 1px 3px rgba(21, 30, 26, 0.05)`
    - `--shadow-modal: 0 12px 36px -8px rgba(21, 30, 26, 0.16), 0 2px 8px rgba(21, 30, 26, 0.06)`
  - **Dark Mode:** **Zero drop shadows (`--shadow-card: none; --shadow-popover: none; --shadow-modal: none;`)**; hierarchy comes from surface lightness steps (`#0F1513` → `#17201D` → `#1E2A26`) + crisp `1px` `--hairline-default` borders.
- **Zero Card-Inside-Card Nesting:** Inside a `Card`, separate subsections using spacing (`space-y-4`), `--hairline-subtle` dividers, or `recessed` fills (`--paper-recessed`) — never another elevated card.
- **Concentric Radius Scale:**
  - `--radius-badge`: `8px` (compact tags; default `Badge` uses `rounded-full`)
  - `--radius-control`: `10px` (buttons, inputs, compact theme toggle)
  - `--radius-inner`: `12px` (recessed wells, segmented tab tracks, toast cards; inner active tab uses `calc(var(--radius-inner) - 4px) = 8px` inside `p-1`)
  - `--radius-card`: `16px` (cards, study panels, desktop modal dialog)
  - `--radius-sheet`: `20px` (mobile bottom-anchored modal sheet top corners)
- **Browser Chrome Surfaces:** `::selection` uses `--pine-tint` + `--ink-primary`; `caret-color` uses `--pine-ink`; `color-scheme` tracks active theme (`light` / `dark`).

---

## 5. Mobile-Native PWA, Accessibility & Motion Spec

### Mobile-Native Floor
1. **Viewport:** `<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover, interactive-widget=resizes-content" />` (zoom NEVER disabled).
2. **Theme Chrome:** `<meta name="theme-color" content="#FAF7F3" media="(prefers-color-scheme: light)" />` and `<meta name="theme-color" content="#0F1513" media="(prefers-color-scheme: dark)" />`, synced dynamically in `ThemeToggle.tsx` when toggling Light/Dark/System.
3. **No-FOUC Bootstrap:** Inline `<head>` script resolves active profile state → `ielts8_theme` → `paul_home_theme` → `'system'` and sets `data-theme`, `.dark`, `colorScheme`, and `<meta name="theme-color">` before first paint.
4. **Height & Safe Area:** App shell uses `100dvh`, never `100vh`. Headers apply `.safe-top`, bottom rails/modals apply `.safe-bottom` or `calc(... + env(safe-area-inset-bottom, 0px))`.
5. **Scroll Discipline:** Fine-pointer `html` applies `overscroll-behavior: none`; modal bodies strictly apply `.scroll-contain` (`overscroll-behavior: contain`).
6. **Touch & Hover Discipline:**
   - `input, textarea, select { font-size: 1rem; }` minimum — zero iOS Safari auto-zoom.
   - `button, a, [role="button"], summary { touch-action: manipulation; }` — zero 300ms click delay.
   - `user-select: none` on controls/tabs/radios ONLY; never on study sentences or meanings.
   - `-webkit-tap-highlight-color: transparent` paired with immediate `.ui-pressable:active { transform: scale(0.98); }`.
   - Every `:hover` style is strictly gated inside `@media (hover: hover) and (pointer: fine)` in `src/index.css` — zero sticky hover after touch taps.
   - Hit targets `>= 44x44px` (`min-h-11`, plus `48x48px` transparent coarse-pointer hit extension on `sm` and `icon` buttons).

### Motion System
- **Curves:** `--ease-out: cubic-bezier(0.22, 1, 0.36, 1)`, `--ease-press: cubic-bezier(0.25, 0.46, 0.45, 0.94)`, `--ease-icon: cubic-bezier(0.2, 0, 0, 1)`.
- **Durations:** Press `110ms`, hover/tint `150ms`, modal/toast enter `220ms` (mobile bottom sheet slides from `translateY(16px)`; desktop dialog enters from `scale(0.96) translateY(4px)`).
- **Theme Switch Anti-Flash:** `applyThemePreference` applies `[data-theme-switching="true"]` during flips and clears on double `requestAnimationFrame`.
- **Reduced Motion:** `@media (prefers-reduced-motion: reduce)` drops all spatial travel and keeps gentle `120ms` opacity/color transitions.

---

## 6. Screen Blueprints (6 Core Surfaces — Owned by Wave 2)

1. **App Shell (`今日` / `儀表板` / `週日產出` / `詞庫`)**: Slim mobile top bar + fixed bottom 4-tab bar with safe-area padding; desktop clean 3-section header (`max-w-5xl`).
2. **Home Launchpad (`今日`)**: Single Oxford Pine primary CTA (`開始今日 10 分鐘`) + calm secondary CTA (`今日好忙（2 分鐘保底）`) + quiet contextual status strip.
3. **Progressive Study Session (Box 0 → Box 1–2 → Box 3–5)**: `Newsreader` headword lockup, ruled `.cloze-blank`, audio playback with safe fallback, unified bottom grading rail (`重溫 / 有啲難 / 識晒`).
4. **3-Layer KPI Dashboard (`儀表板`)**: 365-day two-intensity heatmap, tabular hairline KPI metrics, Leitner Box 0–5 breakdown, and quarterly baseline check-in table.
5. **Sunday Output Studio (`週日產出`)**: Topic selector, `Tabs` mode switcher (`Writing` / `Speaking`), 5 live inflection word chips, `>=16px` recessed writing sheet, BYOK AI review rendered via `MarkdownView`.
6. **Vocab Bank (`詞庫`) & Sync/Settings Modal**: Sticky `16px` search bar, topic/box filter pills, single-layer Bottom Sheet / Dialog `<Modal>` for word details and settings (with two-step inline reset).

---

## 7. Shared UI Primitive Inventory (`src/components/ui/`)

Import via `import { Button, Card, Badge, Modal, Toast, ToastViewport, Tabs, ThemeToggle, ProgressBar, MarkdownView, POS_LABELS } from '../components/ui';`.

- **`Button`**: `variant?: 'primary' | 'pine' | 'secondary' | 'ghost' | 'danger'` · `size?: 'sm' | 'md' | 'icon'` · `fullWidth?: boolean` · `loading?: boolean` · `multiline?: boolean` · `leftIcon?` / `rightIcon?`
  - `primary` uses `--btn-primary-bg` (Oxford Pine / Spruce Mint) + `--btn-primary-fg`; `rounded-[var(--radius-control)]` (`10px`); `min-h-11` (`>=44px` floor, `48px` coarse hit extension on `sm`/`icon`); immediate `:active` `scale(0.98)`; all hover rules gated behind `@media (hover: hover) and (pointer: fine)`.
- **`Card`**: `elevation?: 'raised' | 'flat' | 'recessed'` · `padding?: 'none' | 'sm' | 'md' | 'lg'` · `as?: 'div' | 'section' | 'article'` · `interactive?: boolean`
  - `rounded-[var(--radius-card)]` (`16px`) for `raised`/`flat`, `rounded-[var(--radius-inner)]` (`12px`) for `recessed`; light `--shadow-card`, dark zero shadow (`dark:shadow-none`) + crisp `1px` hairline.
- **`Badge`**: `tone?: 'neutral' | 'pine' | 'ok' | 'warn' | 'err' | 'info'` · `size?: 'sm' | 'md'`
  - Soft pill capsule (`rounded-full`) with `>= 4.5:1` semantic contrast across all 6 tones.
- **`Tabs`**: `items: readonly TabItem<T>[]` · `value: T` · `onChange: (id: T) => void` · `ariaLabel: string` · `variant?: 'segmented' | 'underline'` · `fullWidth?: boolean`
  - Soft capsule segmented track (`bg-paper-recessed p-1 rounded-[var(--radius-inner)]`), concentric active pill (`rounded-[calc(var(--radius-inner)-4px)] bg-paper-surface text-ink-primary shadow-[var(--shadow-card)] dark:border-hairline-default dark:shadow-none`), zero `font-weight` shift, full roving tabindex + arrow/Home/End keyboard navigation.
- **`Modal`**: `open: boolean` · `onClose: () => void` · `title: string` · `description?: string` · `size?: 'md' | 'lg'` · `footer?: ReactNode` · `closeLabel?: string` · `initialFocusRef?: RefObject<HTMLElement | null>`
  - Responsive mobile Bottom Sheet (`rounded-t-[var(--radius-sheet)]`, top grabber pill, safe-area bottom inset, `overscroll-behavior: contain`) ⇄ desktop centered Dialog (`sm:rounded-[var(--radius-card)]`, `shadow-[var(--shadow-modal)] dark:shadow-none`), focus trap with closed-`<details>` guard, focus restoration, Escape & backdrop click close.
- **`ProgressBar`**: `value: number` · `max?: number` · `label?: string` · `tone?: 'pine' | 'ok' | 'warn'` · `size?: 'sm' | 'md'` · `showPercent?: boolean`
  - Soft pill track & fill (`rounded-full`), Oxford Pine default (`bg-pine-solid`), GPU `scaleX` transition with `motion-reduce:transition-none`.
- **`Toast` & `ToastViewport`**: `aria-live="polite"`, caps visible stack to 2, `z-[60]`, `rounded-[var(--radius-inner)]`, `--shadow-popover` (`dark:shadow-none`), safe-area-aware mobile/desktop docking.
- **`ThemeToggle`**: `value: ThemePreference` · `onChange: (theme: ThemePreference) => void` · `compact?: boolean`
  - Dynamically syncs `<html data-theme>`, `.dark`, `colorScheme`, and `<meta name="theme-color">` (`#FAF7F3` light / `#0F1513` dark), with `[data-theme-switching]` anti-flash suppression.
- **`MarkdownView`**: Safe zero-HTML-execution structured Markdown renderer aligned to warm folio radii (`rounded-[6px]` inline code, `rounded-[var(--radius-inner)]` fenced blocks, `1rem` body floor, Oxford Pine accent arrows).
