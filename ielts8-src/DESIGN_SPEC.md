# IELTS 8.0 每日 10 分鐘 — Design System & UI Specification

This document is the authoritative visual, typographic, token, interaction, and layout contract for `ielts8-src/`. All UI builders (`ui-study-home`, `ui-kpi-studio`) and auditors (`ui-qa-auditor`) must follow these rules verbatim.

---

## 1. Web UI/UX Design Skills Read & Applied

Every decision below is grounded in the repository's installed design skills (read in full prior to authoring this spec):

| Skill | Source Path | Concrete Laws Enforced Here |
| --- | --- | --- |
| **frontend-design** | `.agents/skills/frontend-design/SKILL.md` | Distinctive editorial identity avoiding `#F4F1EA` + `#D97757` terracotta slop; max 2 font families per role; `<80ch` line measure; no all-caps eyebrows, decorative `01/02/03`, or single-word italic gimmicks; restraint over decoration. |
| **interface-design** | `.agents/skills/interface-design/SKILL.md` | Domain-grounded `--paper-*` / `--ink-*` / `--pine-*` token names; ~60/30/10 neutral-to-accent ratio; 4-level text hierarchy; inset inputs darker than surroundings; single focal point per view; passes Swap, Squint, Signature, and Token tests. |
| **impeccable** | `.agents/skills/impeccable/SKILL.md` & `reference/{craft-floor,operate,typeset,colorize}.md` | **Operate + Read** mode: earned familiarity, calm chrome, zero card-inside-card nesting, zero `border-l-4` left-edge rules on non-callouts, no emojis as UI icons, styled browser surfaces (`::selection`, `caret-color`, scrollbars, `tabular-nums`), OKLCH color ramps with reduced chroma near white/black, `>=4.5:1` body & placeholder contrast. |
| **mobile-native** | `.agents/skills/mobile-native/SKILL.md` | `viewport-fit=cover` + `interactive-widget=resizes-content`; never `user-scalable=no`; `100dvh` app shell; `env(safe-area-inset-*)`; `>=16px` inputs (no iOS zoom); `-webkit-tap-highlight-color: transparent`; `touch-action: manipulation`; `user-select: none` on controls only; `:active` press feedback (`scale(0.97)`); hover gated behind `@media (hover: hover) and (pointer: fine)`; dual `theme-color` meta tags. |
| **web-design-guidelines** | `.agents/skills/web-design-guidelines/references/command.md` | Semantic `<button>` / `<a>` / `<label>` before ARIA; `aria-label` on icon-only buttons; `aria-hidden="true"` on Lucide icons; `aria-live="polite"` on toasts/status; `:focus-visible` ring everywhere; `overscroll-behavior: contain` inside modals; `color-scheme` on `<html>`; `text-wrap: balance/pretty`; real `…` and curly quotes; `Intl.DateTimeFormat`/`Intl.NumberFormat`; `min-w-0` on shrinking flex children. |
| **ui-design** | `.agent/skills/ui-design/SKILL.md` (+ `direction/product-ui.md`, `guidelines/{colors,surfaces,dark-mode,buttons,dashboards,navigation}.md`) | One primary button per view; `48x48px` coarse-pointer hit-target helper on compact icon buttons (`44px` floor); no decorative icons inside stat/KPI cards; `truncate` on KPI labels; `@container` queries on dashboard cards; concentric radius (`outer = inner + padding`); no `font-weight` shift on active tabs; light layered ring+shadow vs `dark:shadow-none` + inner ring. |
| **product-design** | `.agent/skills/product-design/SKILL.md` | One primary action per screen; inline disclosure before modals; zero nested modals; two-step inline confirmation for destructive reset; distinct empty states (no entries yet vs filtered to zero); clear error recovery copy; keyboard equivalent for every card/tab interaction. |
| **typography-audit** | `.agent/skills/typography-audit/SKILL.md` | `16px` (`1rem`) readable body floor at all breakpoints; fixed rem role scale (~1.2x ratio, not `clamp()` on product UI); max 2 weights per view (`400`/`500` or `500`/`600`); load only used font weights; dark-mode optical weight/leading compensation. |
| **ui-animation** | `.agent/skills/ui-animation/SKILL.md` | Animate `transform` and `opacity` only (never `transition: all` or layout props); `100–250ms` custom ease-out `cubic-bezier(0.22, 1, 0.36, 1)`; `0ms` `:active` press initiation; modals enter from `scale(0.96)` (never `scale(0)`); `[data-theme-switching]` transition suppression on theme flip; `prefers-reduced-motion` preserves opacity/color feedback and drops spatial travel. |

---

## 2. Domain, Color World, Signature Element & Rejected Defaults

### Target Human & Usage Scene
A Hong Kong Cantonese-speaking professional with solid workplace English (`B1–B2`: *postpone*, *allocate*, *reliable*, *rough*) building an unhurried **10-minute weekday commute/desk habit** and a **Sunday ~80-word active-output practice** toward IELTS Band 8.0 through 2027.

### Domain Territory (Oxford / Cambridge Examination Folio)
1. **Uncoated linen examination paper** & nocturnal desk slate
2. **Annotated bilingual lexicon** (English academic headword, British IPA `/ˈmɪt.ɪ.ɡeɪt/`, collocation pairings, Cantonese/HK explanatory note)
3. **Leitner progressive recall boxes** (Box 0 New → Box 1–2 Guided Cloze → Box 3–5 Audio Dictation)
4. **Ruled cloze writing line** & proofreader's pass/revise marks
5. **365-day study ledger** distinguishing the 2-min survival floor from the 10-min full session

### Color World
- **Warm Rag Paper (`#FAF7F3`)**: Uncoated examination booklet canvas.
- **Pressed Vellum (`#FFFEFB`)**: Elevated reading & study card surface.
- **Iron-Gall Charcoal (`#151E1A`)**: Crisp ink-on-paper body text (never pure `#000`).
- **Oxford Examination Pine (`#064E35`)**: Single committed brand accent (aligned with `/ielts8/manifest.json` `#0E4D3B` & `icon.svg`), paired in dark mode with nocturnal spruce (`#146647` fills / `#73C59E` ink).
- **Milled Brass (`#68450F` text / `#FCEFD9` wash)**: Reserved exclusively for semantic `有啲難` (Hard) & `<80%` review-load caution.
- **Proofreader's Crimson (`#90272D` text / `#FEBEBA` wash)**: Reserved exclusively for semantic `重溫` (Again) & error states.

### Signature Element (Visible in 5 Specific Places)
1. **Editorial Bilingual Headword Lockup**: Study cards and Vocab detail pair `Newsreader` (English headword) with crisp `Plus Jakarta Sans` + `Noto Sans TC` explanations and `JetBrains Mono` IPA — giving lexical entries the authority of a printed dictionary without making UI chrome feel decorative.
2. **Ruled Cloze Blank (`______`)**: Fill-in-the-blank questions render an underline exam slot inline in the sentence (styled like a paper blank, not a heavy box), resolving into pine-tinted ink upon confirmation.
3. **Live Inflection Word Chips (Sunday Studio)**: Five same-topic word chips sit directly above the writing surface and flip smoothly from muted outline to verified pine fill the instant any accepted inflection (`acceptedForms` / `wordFamily`) is detected in the draft.
4. **Two-Intensity 365-Day Habit Seal**: The heatmap visually separates **2-min survival floor** (translucent sage wash) from **10-min full session** (deep pine seal), celebrating consistency without gamified noise.
5. **Calm Unified Feedback & Grading Rail**: Grading (`重溫 / 有啲難 / 識晒`) anchors cleanly in a single bottom slot paired with `Upgrade Anchor + Collocations + IELTS Tip`, with zero layout bounce.

### Rejected Defaults
1. **Rejected:** Tailwind `indigo-600`/`violet-500` + `slate-*`/`gray-*` or AI-slop `#F4F1EA` cream + `#D97757` terracotta → **Chosen:** Warm rag paper + Oxford pine + nocturnal ink-slate calibrated in OKLCH.
2. **Rejected:** Duolingo mascot/emoji confetti, card-inside-card mosaics, `border-l-4` accent stripes, icon-inside-every-KPI-box, ALL-CAPS tracked eyebrows → **Chosen:** Quiet Operate/Read layout, whitespace + `1px` opacity hairlines, plain-label tabular KPIs, single-stroke Lucide icons (`aria-hidden="true"`).
3. **Rejected:** Mobile website tells (`100vh`, `<16px` zooming inputs, sticky `:hover`, modal-over-modal settings, `font-weight` shift on active tabs) → **Chosen:** `100dvh`, `safe-area-inset-*`, `16px` input minimum, gated hover + `:active` scale, single-layer `<Modal>`, surface/color-only tab indicators.

---

## 3. Typography & Bilingual zh-Hant-HK / English Hierarchy

### Font Families
- **`--font-sans`**: `"Plus Jakarta Sans", "Noto Sans TC", -apple-system, BlinkMacSystemFont, "PingFang HK", "Microsoft JhengHei", sans-serif`
  - Owns all UI chrome, navigation, buttons, form controls, KPIs, zh-Hant-HK meanings, IELTS tips, and example sentences.
- **`--font-serif`**: `"Newsreader", Georgia, "Times New Roman", serif`
  - Reserved strictly for **English academic headwords** (`VocabEntry.word`) on study cards, completion review, and vocab drawer headers. Never used on buttons, tabs, Chinese headings, or KPI numbers.
- **`--font-mono`**: `"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace`
  - Reserved strictly for **IPA phonetics** (`VocabEntry.ipa`) and **Profile ID / API key inputs**. Never used for timestamps, badges, or nav labels.

### Type Scale & Roles (Fixed `rem` Scale, ~1.2x Ratio)
| Role | Token / Utility | Size | Weight | Line Height | Tracking | Usage |
| --- | --- | --- | --- | --- | --- | --- |
| **Lexical Headword** | `.type-headword` | `2rem` (32px) | `600` | `1.15` | `-0.02em` | Study card & Vocab detail English word (`--font-serif`) |
| **Page Title** | `.type-title` | `1.5rem` (24px) | `600` | `1.25` | `-0.02em` | View `<h1>` (`text-wrap: balance`) |
| **Section Heading** | `.type-section` | `1.125rem` (18px) | `600` | `1.35` | `-0.01em` | Card/panel titles (`text-wrap: balance`) |
| **KPI Hero Value** | `.type-kpi` | `1.75rem` (28px) | `600` | `1.1` | `-0.02em` | `tabular-nums` dashboard metrics |
| **Body / Study Sentence** | `.type-body` | `1rem` (16px) | `400` | `1.6` | `0` | **16px floor everywhere** (`text-wrap: pretty`, `max-width: 68ch`) |
| **Control / Label** | `.type-label` | `0.875rem` (14px) | `500` | `1.4` | `0` | Buttons, tabs, chip text, compact table cells |
| **Caption / Meta** | `.type-caption` | `0.75rem` (12px) | `500` | `1.4` | `0` | Dates, IPA, axis ticks (never uppercase tracking) |

### Non-Negotiable Typographic Rules
- **16px Body Floor:** All study sentences, Chinese explanations, prompt instructions, and form inputs (`input`, `textarea`, `select`) render at `>= 16px` (`1rem`) across mobile and desktop.
- **Max 2 Weights per View:** Default views pair `400` (body) + `500` (labels/buttons) or `400` + `600` (headings/KPIs). Do not mix `400`/`500`/`600`/`700` inside the same card.
- **Zero `font-weight` Shift on Nav/Tabs:** Active, hover, and default states use background tint, bottom rule, and color contrast only — never changing weight.
- **Tabular Numerals:** Apply `font-variant-numeric: tabular-nums` (`tabular-nums`) to streaks, due counts, timers, word counters, band scores, and accuracy percentages.
- **Punctuation & Formatting:** Use `…` (`載入中…`, `儲存中…`), curly quotes `「」` / `“` `”`, and `Intl.DateTimeFormat` / `Intl.NumberFormat` (`zh-HK`).

---

## 4. OKLCH Color, Surface & Contrast System

All color tokens live in `ielts8-src/src/styles/tokens.css` and switch seamlessly between `:root` (Light: Linen Folio & Oxford Pine) and `[data-theme="dark"]` (Dark: Nocturnal Ink-Slate). Every foreground/background pair is verified `>= 4.5:1` for text/placeholders and `>= 3.0:1` for controls/focus rings/heatmap differentiation.

### Semantic Tokens
| Category | Token | Light Value (`oklch`) | Dark Value (`oklch`) | Role |
| --- | --- | --- | --- | --- |
| **Surfaces** | `--paper-canvas` | `oklch(0.978 0.007 85)` (`#FAF7F3`) | `oklch(0.195 0.011 168)` (`#101714`) | Page canvas (`theme-color` match) |
| | `--paper-surface` | `oklch(0.996 0.003 85)` (`#FFFEFB`) | `oklch(0.235 0.012 168)` (`#19201D`) | Elevated cards, nav bar, modals |
| | `--paper-recessed` | `oklch(0.952 0.009 85)` (`#F2EFE8`) | `oklch(0.162 0.010 168)` (`#0A0F0D`) | Inset input wells, secondary strips |
| | `--paper-hover` | `oklch(0.932 0.011 85)` (`#ECE8E0`) | `oklch(0.270 0.013 168)` (`#202925`) | Hover state on secondary surfaces |
| **Ink (4 levels)** | `--ink-primary` | `oklch(0.225 0.016 165)` (15.97:1) | `oklch(0.935 0.008 85)` (15.07:1) | Headings, headwords, primary copy |
| | `--ink-secondary` | `oklch(0.405 0.018 165)` (8.38:1) | `oklch(0.785 0.011 160)` (9.31:1) | Supporting copy, zh meanings |
| | `--ink-tertiary` | `oklch(0.495 0.014 165)` (5.29:1) | `oklch(0.680 0.012 160)` (5.80:1) | Metadata, labels, **placeholders** |
| | `--ink-muted` | `oklch(0.550 0.012 165)` (4.77:1) | `oklch(0.635 0.010 160)` (4.86:1) | Disabled captions, quiet hints |
| **Accent (Oxford Pine)** | `--pine-solid` | `oklch(0.375 0.078 163)` | `oklch(0.455 0.092 162)` | Primary CTA, active progress fill |
| | `--pine-hover` | `oklch(0.325 0.068 163)` | `oklch(0.505 0.095 162)` | Pointer hover on `--pine-solid` |
| | `--pine-active` | `oklch(0.285 0.064 163)` | `oklch(0.415 0.088 162)` | Pressed state on `--pine-solid` |
| | `--pine-ink` | `oklch(0.365 0.074 163)` (9.63:1) | `oklch(0.760 0.100 162)` (8.87:1) | Text accent, active tab ink, links |
| | `--pine-tint` | `oklch(0.945 0.024 163)` | `oklch(0.265 0.034 163)` | Selected chip/tab soft fill |
| | `--pine-tint-border` | `oklch(0.810 0.052 163)` | `oklch(0.430 0.064 163)` | Selected chip/tab hairline |
| | `--on-accent` | `oklch(0.985 0.004 85)` (9.41:1) | `oklch(0.985 0.004 85)` (6.65:1) | Text/icons on `--pine-solid` |
| **Semantic Status** | `--status-ok-*` | `#E0F4E6` bg / `#0F4729` text (9.28:1) | `#13281B` bg / `#82CB9B` text (8.10:1) | `識晒`, word match, optimal accuracy |
| | `--status-warn-*` | `#FCEFD9` bg / `#68450F` text (7.56:1) | `#2F230E` bg / `#E5BC76` text (8.58:1) | `有啲難`, `<80%` review caution |
| | `--status-err-*` | `#FEEBEA` bg / `#90272D` text (7.28:1) | `#341A1A` bg / `#F79491` text (7.34:1) | `重溫`, error, destructive confirm |
| | `--status-info-*` | `#E1F1FB` bg / `#154F6C` text (7.71:1) | `#14252F` bg / `#82C0E5` text (7.96:1) | `>90%` step-up hint, sync info |
| **365-Day Heatmap** | `--heatmap-empty` | `oklch(0.942 0.009 85)` | `oklch(0.250 0.010 168)` | No study logged |
| | `--heatmap-floor2` | `oklch(0.790 0.072 162)` | `oklch(0.435 0.066 162)` | 2-min survival floor |
| | `--heatmap-daily10` | `oklch(0.410 0.084 163)` | `oklch(0.660 0.105 162)` | 10-min full session |
| | `--heatmap-today-ring` | `oklch(0.375 0.078 163)` | `oklch(0.760 0.100 162)` | Today indicator outline |
| **7-Day Accuracy Zones** | Insufficient (`<5` tries) | `neutral` badge | `neutral` badge | 「樣本累積中」 |
| | Low (`<80%`) | `--status-warn-*` | `--status-warn-*` | 「負擔偏重・建議用 2 分鐘保底」 |
| | Optimal (`80–90%`) | `--status-ok-*` | `--status-ok-*` | 「最佳鞏固區間 (80–90%)」 |
| | Good (`90–95%`) | `--status-ok-*` | `--status-ok-*` | 「表現穩定」 |
| | High (`>95%`) | `--status-info-*` | `--status-info-*` | 「掌握穩固・可加碼學新詞」 |
| **Hairlines & Focus** | `--hairline-subtle` | `oklch(0.225 0.016 165 / 0.08)` | `oklch(0.95 0.005 85 / 0.07)` | Row dividers, quiet grid lines |
| | `--hairline-default` | `oklch(0.225 0.016 165 / 0.14)` | `oklch(0.95 0.005 85 / 0.13)` | Card, input, button borders |
| | `--hairline-strong` | `oklch(0.225 0.016 165 / 0.25)` | `oklch(0.95 0.005 85 / 0.24)` | Active cloze underline, emphasis |
| | `--focus-ring` | `oklch(0.375 0.078 163)` | `oklch(0.760 0.100 162)` | `2px solid` + `2px` offset |

### Elevation & Geometry Rules
- **Single Committed Depth Strategy:**
  - **Light Mode:** Subtle `1px` hairline (`--hairline-default`) + whisper layered shadow (`--shadow-card`: `0 1px 2px oklch(0.225 0.016 165 / 0.04), 0 4px 12px -2px oklch(0.225 0.016 165 / 0.05)`).
  - **Dark Mode:** **Zero drop shadows (`box-shadow: none`)**; rely on `+4%` surface lightness (`--paper-surface`) + `1px` crisp `--hairline-default` ring.
- **Zero Card-Inside-Card Nesting:** Inside a `Card`, separate subsections using spacing (`space-y-4`) or `--hairline-subtle` dividers or recessed fills (`--paper-recessed`) — never another elevated card.
- **Concentric Radius Scale:**
  - `--radius-control`: `10px` (buttons, inputs, segmented items)
  - `--radius-inner`: `12px` (recessed boxes inside cards)
  - `--radius-card`: `16px` (cards, study panel, modal dialog on desktop)
  - `--radius-sheet`: `20px` (mobile bottom-anchored modal/sheet)
  - Rule: when a `Card` (`16px`) has `16px` padding around an inner button/well, inner radius is `<= 10px` (`outer >= inner + padding` or proportional concentric fit).
- **Browser Chrome Surfaces:** `::selection` uses `--pine-tint` + `--ink-primary`; `caret-color` uses `--pine-ink`; `color-scheme` follows active theme (`light` or `dark`) so native scrollbars and `<select>` controls stay native.

---

## 5. Mobile-Native PWA, Accessibility & Motion Spec

### Mobile-Native Floor
1. **Viewport:** `<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover, interactive-widget=resizes-content" />` (zoom NEVER disabled).
2. **Theme Chrome:** `<meta name="theme-color" content="#FAF7F3" media="(prefers-color-scheme: light)" />` and `<meta name="theme-color" content="#101714" media="(prefers-color-scheme: dark)" />`, synced dynamically in JS when user chooses Light/Dark/System manually.
3. **No-FOUC Bootstrap:** Inline `<head>` script resolves `ielts8_theme` from `localStorage` (default `'system'`) and sets `data-theme="light|dark"` + `style.colorScheme` before first paint.
4. **Height & Safe Area:** App shell uses `min-h-dvh` (`100dvh`), never `100vh`. Top header applies `pt-[env(safe-area-inset-top,0px)]`; mobile bottom nav and fixed action rails apply `pb-[env(safe-area-inset-bottom,0px)]`.
5. **Scroll Discipline:** `html` sets `overscroll-behavior: none` behind `@media (pointer: fine)` (keeping native coarse-pointer pull behavior predictable) or `overscroll-behavior-y: contain` in app shell, and modals/drawers strictly apply `overscroll-behavior: contain`.
6. **Touch & Zoom Discipline:**
   - `input, textarea, select { font-size: 16px; }` minimum — zero iOS Safari auto-zoom.
   - `button, a, [role="button"] { touch-action: manipulation; }` — zero 300ms click delay.
   - `user-select: none` on controls/tabs/chips ONLY; **never** on English sentences, headwords, or Chinese meanings (learners must be able to select/copy words).
   - `-webkit-tap-highlight-color: transparent` paired with immediate `:active { transform: scale(0.97); }`.
   - All `:hover` rules gated inside `@media (hover: hover) and (pointer: fine)` (Tailwind v4 built-in + custom CSS).
   - Hit targets `>= 44x44px` (`48x48px` transparent hit-area helper on compact icon buttons).

### Motion System (`ui-animation`)
- **Curves:**
  - `--ease-out`: `cubic-bezier(0.22, 1, 0.36, 1)` (entrances, modals, tab indicators, feedback reveal)
  - `--ease-press`: `cubic-bezier(0.25, 0.46, 0.45, 0.94)` (`120ms` `:active` press scale)
- **Durations:** Press `120ms`, button/chip tint `150ms`, modal/toast enter `200ms` (from `opacity: 0; transform: scale(0.96)` or `translateY(6px)`).
- **Strict Rules:** Animate ONLY `transform`, `opacity`, `background-color`, `border-color`, `color` — NEVER `transition: all`, `width`, or `height`. Zero staggered page-load entrances on Operate views.
- **Theme Switch Anti-Flash:** `ThemeToggle` sets `data-theme-switching="true"` on `<html>`, forces layout read, flips theme, and clears attribute on `requestAnimationFrame` so 50 elements don't cross-fade at once.
- **Reduced Motion:** Under `@media (prefers-reduced-motion: reduce)`, strip `transform` travel and keep gentle `opacity`/`color` transitions (`duration <= 120ms`).

---

## 6. Screen Blueprints (All 6 Core Surfaces)

### 6.1 App Shell (`今日` / `儀表板` / `週日產出` / `詞庫`)
- **Mobile (`< lg`):**
  - Slim sticky top bar (`52px` + `safe-area-inset-top`): Left `IELTS 8.0` wordmark (plain text, zero eyebrow), Right compact status pill (`同步狀態` button opening Settings/Sync modal) + `ThemeToggle` icon button (`48px` hit target).
  - Main workspace: `max-w-3xl mx-auto px-4 pt-4 pb-[calc(5.25rem+env(safe-area-inset-bottom,0px))]`.
  - Fixed bottom 4-tab bar (`64px` + `safe-area-inset-bottom`): `今日` (`BookOpen`), `儀表板` (`BarChart3`), `週日產出` (`PenLine`), `詞庫` (`Library`). Equal-width buttons with icon (`20px`) + `12px` label (`font-medium` constant — no weight shift on active; active uses `--pine-ink` + subtle top indicator or `--pine-tint` pill).
- **Desktop (`>= lg`):**
  - Single 3-section flex top header (`max-w-5xl mx-auto`): Left brand (`IELTS 8.0`), Center horizontal text-only nav links (`今日`, `儀表板`, `週日產出`, `詞庫` — **no icons in desktop header links** per `navigation.md`), Right Sync pill + `ThemeToggle`.
  - Bottom nav hidden (`lg:hidden`).

### 6.2 Home Launchpad (`今日`)
- **Focal Point:** The two-mode session trigger block — zero hero banner, zero decorative stat card grid.
- **Layout:**
  ```text
  [ Today Date (zh-HK) · Day Streak (tabular-nums) · Due Count ]  ← calm hairline strip
  ┌──────────────────────────────────────────────────────────┐
  │ 今日詞彙訓練                                              │
  │ 待溫習 {due} 詞 · 預計學 {new} 個新詞（約 10 分鐘）        │
  │                                                          │
  │ [ 開始今日 10 分鐘 ]   ← single solid Primary CTA         │
  │ [ 今日好忙（2 分鐘保底） ]  ← quiet Secondary button      │
  └──────────────────────────────────────────────────────────┘
  [ Quiet contextual line: Sunday writing reminder on Sun,   ]
  [ or today's completed summary if already logged today     ]
  ```
- **States:**
  - *Already completed today:* Primary CTA shifts gracefully to `再溫習一輪（自由練習）` while showing today's `cardsReviewed`, `newWordsLearned`, and `accuracy%` in a single horizontal summary strip.
  - *Sunday (`getDay() === 0`):* Shows a calm inline prompt linking directly to `週日產出` without pushing the daily 10-min CTA off-screen.
  - *Empty queue (0 due + all 300 learned):* Plain supportive message + button to browse `詞庫` or start a quick mastery refresh.

### 6.3 Progressive Study Session (Box 0 → Box 1–2 → Box 3–5)
- **Header Rail:** Back/Exit button (`離開`, 44px target) + slim `ProgressBar` + `12 / 18` (`tabular-nums`) + Accent (`en-GB`/`en-US`) & Rate (`1.0x`/`0.85x`) compact toggle.
- **Stage Routing by `WordProgress.box`:**
  - **Box 0 (Learn + Verify):**
    1. *Phase A (Learn Card):* English headword (`Newsreader` 32px) + POS badge + Band badge (`7.0/7.5/8.0`) + clickable IPA & Speaker button (`朗讀`) + `zhMeaning` + `upgradeFrom` (`reduce → mitigate`) + 2 collocations + example sentence. Primary action: `記住咗，入小測` (proceeds immediately to Phase B MCQ so learner actively tests recall).
    2. *Phase B (4-Choice MCQ):* `clozeSentence` rendered with **ruled underline blank**, 4 shuffled options (`clozeAnswer` + 3 `distractors`), full-width tap buttons (`>=48px` height, A/B/C/D keyboard shortcut `1–4` on desktop).
  - **Box 1–2 (Guided Recall — Cloze + Cue):**
    - `clozeSentence` with ruled blank + toggleable hints (`同義詞提示` showing `paraphrases` / `首字母提示` showing `m _ _ _ _ _ _ e`) + `16px` clean underline/inset `<input>` (`autocapitalize="none"`, `autocorrect="off"`, `spellCheck={false}`, `enterKeyhint="done"`). Primary button: `核對答案`.
  - **Box 3–5 (Independent Audio + Typing Cloze):**
    - Auto-plays spoken word/sentence (with visible `重播語音` button, zero dead silence trap if Web Speech API unavailable — displays clear fallback notice & shows `顯示中文提示` button) + `clozeSentence` blank + `16px` typing input.
- **Unified Calm Feedback Strip (Post-Answer):**
  - Appears cleanly in-place under the prompt: semantic status banner (`答啱！` / `差少少，正確答案係 mitigated`) + full `exampleSentence` + `zhMeaning` + `ieltsTip`.
  - Anchored grading row (`重溫` / `有啲難` / `識晒`) with keyboard shortcuts `1 / 2 / 3` and clear interval preview (`今日再溫` / `1 日後` / `3 日後`), advancing cleanly to the next card.
- **Session Completion Screen:**
  - Plain editorial summary: mode (`10 分鐘標準` / `2 分鐘保底`), duration, cards reviewed, new words learned, session accuracy (`tabular-nums`), words needing re-review, and single primary button `返回今日主頁`.

### 6.4 3-Layer KPI Dashboard (`儀表板`)
- **Strict `dashboards.md` Rules:** NO icons inside KPI stat cells; stat labels use `truncate`; numbers use `tabular-nums`; responsive widgets use `@container` queries (`@container/kpi`).
- **Layer 1 — Habit Consistency (365-Day Heatmap):**
  - Year switcher (`Tabs`: `2026-12` / `2027`), horizontal scrollable month-labeled grid on narrow viewports with clear legend (`未溫習` / `2 分鐘保底` / `10 分鐘完成`), and tap/focus tooltip or inline caption showing selected date's exact log (`2027-01-14 · 10 分鐘 · 18 詞`).
- **Layer 2 — Vocabulary Mastery & Health (Compact Hairline Metric Row):**
  - 4-column desktop / 2x2 mobile grid separated by `--hairline-subtle` borders (NOT 4 heavy rounded cards!):
    1. `已掌握 (Box 5)`: `{mature} / 300` + progress bar
    2. `近 7 日準確率`: `{acc}%` + semantic health pill (`<80%` warn / `80–90%` optimal / `90–95%` good / `>95%` high / `<5` tries neutral)
    3. `連續溫習`: `{streak} 日`
    4. `本週產出`: `{weeklyOutputs} 詞` (goal `5/week`)
- **Layer 3 — Quarterly IELTS Baseline Check-in (`2026-12` → `2027-Q4`):**
  - Clean responsive table (or stacked rows `<640px`) displaying `Vocab Est.`, `Unknown / 300`, `L / R / W / S` band scores, and `筆記`, with inline row edit drawer/disclosure (`儲存`) — no modal needed.

### 6.5 Sunday Output Studio (`週日產出`)
- **Top Workspace Controls:** Topic selector (`主題` — default matches this week's active topic) + `換題目` button + Mode toggle (`Tabs`: `Writing 約 80 字` vs `Speaking 1 分鐘自講`).
- **Prompt + 5 Target Word Chips (Signature Live Matcher):**
  - Curated Band 8 mini-prompt in clean 16px prose.
  - Below prompt: 5 clickable word chips from the same topic. Each chip toggles an inline popover/drawer with `zhMeaning` + `collocations` when tapped, and turns solid `--status-ok-bg` / `--status-ok-text` with a check icon (`aria-hidden="true"`) **live as the user types any matching `acceptedForms` / `wordFamily` variant**.
- **Writing Sheet / Speaking Recorder:**
  - *Writing mode:* `<textarea>` (`>=16px`, min-height `180px`, `--paper-recessed` inset surface) + live `字數 {wordCount} / 80` (`tabular-nums`) + `已用目標詞 {used}/5`.
  - *Speaking mode:* 1-minute countdown (`01:00`, `tabular-nums`) + `開始錄音 / 停止` (`MediaRecorder` with safe fallback if microphone denied/unsupported, letting user still time 1 min and type self-transcript notes!).
- **Dual AI Review & Persistence:**
  - `儲存草稿` (saves to `WritingEntry[]` + updates sync)
  - `複製考官批改 Prompt` (copies structured Band 8 prompt + draft + 5 target words; button morphs cleanly to `已複製` for 2s!)
  - `即時 AI 批改` (BYOK Gemini/OpenAI; if no API key stored locally, displays quiet inline link `請先喺右上角「設定」填入本機 API Key` rather than crashing).
- **Saved Output History:** Chronological list below with expandable feedback (never auto-clobbering the active editor).

### 6.6 Vocab Bank Browser (`詞庫`) & Sync/Settings Modal
- **Vocab Bank (`詞庫`):**
  - Sticky search bar (`16px` input, instant clear button) + horizontal scrollable Topic pills + Box filter (`全部 / 未學 / Box 1–3 / 已掌握 / 星標`) + count (`顯示 {n} / 300 詞`).
  - Clean single-list rows separated by `--hairline-subtle`: word (`Newsreader` 18px), POS + Band badge, `zhMeaning` truncated cleanly, Box level indicator, Star toggle (`48px` target), Audio button (`48px` target). Tapping a row expands or opens a clean single-level `<Modal>` showing full card details (`ipa`, `upgradeFrom`, `collocations`, `paraphrases`, `wordFamily`, `exampleSentence`, `ieltsTip`) + manual `標記為已掌握 / 重設為 Box 0` control.
- **Sync & Settings `<Modal>` (Single Layer — Zero Nested Modals):**
  - Profile ID (sync key across devices, with copy button & `儲存並同步` button + clear last-synced timestamp).
  - Audio preferences (`en-GB` vs `en-US`, `1.0x` vs `0.85x`).
  - Theme switcher (`ThemeToggle`: 淺色 / 深色 / 跟隨系統).
  - BYOK AI settings (`Gemini` / `OpenAI`, model input, local-only API key password input with explicit note:「API Key 只儲存在此裝置 `localStorage`，絕不上傳至雲端」).
  - Data export/import JSON (`匯出備份` / `匯入還原`) + **Two-Step Inline Reset** (`重設所有進度` reveals inline confirmation row `確定清除所有學習紀錄？此動作無法復原。` + `[取消]` + `[確認重設]`, zero nested confirm modal!).

---

## 7. Shared UI Primitive Inventory (`src/components/ui/`)

Import via `import { Button, Card, Badge, Modal, Toast, Tabs, ThemeToggle, ProgressBar } from '../components/ui';`.

- **`Button`**: `variant?: 'primary' | 'secondary' | 'ghost' | 'danger'` · `size?: 'sm' | 'md' | 'icon'` · `loading?: boolean` · `leftIcon?` / `rightIcon?` (`44px+` touch floor, `48px` transparent hit helper on `size="icon"`, optical icon-side padding, `:active` scale `0.97`, solid ring on primary, single primary CTA rule).
- **`Card`**: `elevation?: 'flat' | 'raised' | 'recessed'` · `padding?: 'none' | 'sm' | 'md' | 'lg'` · `as?: 'div' | 'section' | 'article'` (no nested cards; light layered shadow vs dark hairline ring).
- **`Badge`**: `tone?: 'neutral' | 'pine' | 'ok' | 'warn' | 'err' | 'info'` · `size?: 'sm' | 'md'` (non-interactive semantic status / Band / POS pills).
- **`Modal`**: `open: boolean` · `onClose: () => void` · `title: string` · `description?: string` · `size?: 'md' | 'lg'` · `footer?: ReactNode` (accessible `role="dialog" aria-modal="true"`, Escape + backdrop click close, focus trap, focus restoration to trigger on close, body scroll lock, `overscroll-behavior: contain`, responsive bottom sheet on mobile / centered dialog on `sm:+`).
- **`Toast` & `ToastStack`**: `aria-live="polite"` accessible region, semantic tone styling, dismissible close button (`44px` hit target), safe-area-bottom aware positioning.
- **`Tabs`**: `items: { id: string; label: string; badge?: string | number }[]` · `value: string` · `onChange: (id: string) => void` · `variant?: 'segmented' | 'underline'` (ROVING tabindex + Left/Right/Home/End keyboard arrows, zero `font-weight` shift on active state).
- **`ThemeToggle`**: `value: ThemePreference` · `onChange: (theme: ThemePreference) => void` · `compact?: boolean` (cycles or selects Light/Dark/System, updates `<html data-theme>`, `colorScheme`, `<meta name="theme-color">`, and suppresses transitions cleanly via `data-theme-switching`).
- **`ProgressBar`**: `value: number` · `max?: number` · `label?: string` · `tone?: 'pine' | 'ok' | 'warn'` (accessible `role="progressbar"` with smooth GPU-friendly transform or crisp width transitions via dedicated progress style).
