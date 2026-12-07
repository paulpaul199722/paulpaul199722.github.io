# `/home/` Anti-AI-Slop Manifesto & Design Constitution

> **Audience:** `director-editorial`, `director-tactile`, `director-kinetic`, `home-builder`, and `slop-auditor`.  
> **Scope:** Paul's static HTML/CSS bilingual (`zh-Hant-HK` + English) personal hub at `/home/` (`/Users/paul/Dev/paulpaul199722.github.io/home/`), showcasing 4 daily personal web tools (`/ielts8/`, `/1takepass/`, `/workout/`, `/pillsreminder/`) and quietly linking 5 secondary ChillPark/legal endpoints (`/`, `/support/`, `/privacy-policy/`, `/ad-report/`, `/app-ads.txt`).  
> **Rule of precedence:** Where a CJK rule conflicts with a Latin rule (e.g. heading weight `600–700` vs `400–500`, full-width punctuation vs Latin punctuation), **the CJK rule wins for Chinese text**. Every rule below is grounded directly in the installed skills verified in `skills-lock.json`.

---

## Section 1: Complete Installed Skills Registry

### 1.1 Twelve Newly Installed Anti-AI-Slop & Web Craft Skills

All 12 skills are cleanly installed in `.agents/skills/` and locked in `skills-lock.json`:

| # | Skill | Exact `SKILL.md` Path | Concrete Non-Obvious Takeaway for `/home/` |
|---|---|---|---|
| 1 | **`humanizer-zh-tw`** | `.agents/skills/humanizer-zh-tw/SKILL.md` | Catches 31 ZH-TC AI writing tells English linters miss—especially Group F (`層疊的「的」`, `「進行＋動詞」`, `被字句堆疊`, `四字詞排比`, `「隨著……的發展」`, `套話收尾`) and `不是 X，而是 Y` fake contrasts—while strictly forbidding invented numbers or changing factual certainty. Enforces `「」` / `『』` over straight quotes. |
| 2 | **`editorial-portfolio-chapters`** | `.agents/skills/editorial-portfolio-chapters/SKILL.md` | Lead with the real work before explaining the maker; let the strongest work change scale instead of repeating identical rounded cards or a SaaS bento grid; **never** hide titles, metadata, or launch actions until hover; keep desktop margins generous (`40–64px`), shadows near zero, and resolve legal/secondary links cleanly in the footer without competing with primary work. |
| 3 | **`unslop`** | `.agents/skills/unslop/SKILL.md` (+ `references/cjk.md`, `references/signs.md`) | Enforces a 5-line Direction (`Product / Character / World / Moments / Signature`) and **"One bright element, quiet chrome"** so cleaning slop doesn't collapse into a sterile grey template. `references/cjk.md` overrides Latin type rules: CJK headings need `600–700` weight (not `500`), zero synthesized italics, `1.5–1.7` body leading, and `line-break: strict`. |
| 4 | **`good-css`** | `.agents/skills/good-css/SKILL.md` (+ `references/*.md`) | Replaces `max-width` wrapper divs and breakpoint ladders with a named-line `.content-grid` (`full-width` / `breakout` / `content`), `subgrid` row alignment (never on the same element as `container-type`), `light-dark()` single-token theming, `oklch(L 0 none)` (using `none`, never `0`, so `color-mix()` doesn't drift toward red), stretched `::after` whole-card links + `:has(:focus-visible)`, and `clamp()` zoom safety (`max <= 2.5 × min`). |
| 5 | **`color-expert`** | `.agents/skills/color-expert/SKILL.md` (+ `references/historical/albers-interaction-of-color.md`) | Color is relational (Albers simultaneous contrast): test swatches *in context*, not in isolation. **Character-first harmony** (lightness + chroma band) predicts mood better than hue-wheel geometry, and **60–30–10** prevents "three equally-sized gorillas fighting." Separate reference tokens → semantic roles → derived CSS (`color-mix` / relative color syntax) instead of hardcoded hexes. |
| 6 | **`oklch-skill`** | `.agents/skills/oklch-skill/SKILL.md` (+ `accessibility-contrast.md`, `palette-generation.md`, `gamut-and-tailwind.md`) | Fix contrast by adjusting **OKLCH `L` only** (keep `C` and `H` fixed; chroma barely affects contrast). Enforce APCA `\|Lc\| >= 60` (normal) / `>= 45` (large) and `<= 10°` hue drift across scale steps; equalize multi-hue vividness by **% of each hue's max chroma** (not equal absolute `C`), gamut-clamped for sRGB with optional `@media (color-gamut: p3)` upgrades. |
| 7 | **`remove-animations`** | `.agents/skills/remove-animations/SKILL.md` | Reverses the burden of proof for motion: delete animations on keyboard triggers, high-frequency surfaces seen 100+×/day (like Paul's daily launcher), and static facts/numbers (`300 詞`, `300 題`, `60 分鐘`, `4 日`). Bans repeated per-section scroll-reveal cascades (`IntersectionObserver` fade-ups) and flags hidden `opacity: 0` start states as removal hazards. |
| 8 | **`make-interfaces-feel-better`** | `.agents/skills/make-interfaces-feel-better/SKILL.md` (+ `surfaces.md`, `animations.md`) | 1px/10ms craft checklist: replay states at **10% speed** in DevTools; concentric radii (`outer = inner + padding` when padding `<= 24px`); optical padding (`icon-side = text-side - 2px`); pure `oklch(0 0 0 / 0.1)` light / `oklch(1 0 0 / 0.1)` dark `1px` inset image outlines (tinted outlines read as dirt); zero-JS two-node icon crossfade (`scale 0.25→1`, `blur 4px→0`, `cubic-bezier(0.2, 0, 0, 1)`); `scale(0.96)` press (never `< 0.95`); match SVG stroke (`1.5px` beside 400 text, `2px` beside 600). |
| 9 | **`better-typography`** | `.agents/skills/better-typography/SKILL.md` (+ `spacing-and-sizing.md`, `wrapping-and-punctuation.md`, `variable-fonts-and-opentype.md`, `details-and-accessibility.md`) | One `ch` equals the wide `0` glyph, so a 60–75 char Latin measure is **`45ch–60ch`** (Tailwind's `65ch` overflows to 80+ chars!). Use CSS properties (`font-variant-numeric: tabular-nums`, `font-weight`), never raw `font-feature-settings`/`font-variation-settings` for standard axes; unitless line-height (`>= 1.4` for anything wrapping `>= 3` lines); weight `>= 400` below `18px`; `text-underline-position: from-font`; root-only font smoothing. |
| 10 | **`better-layout`** | `.agents/skills/better-layout/SKILL.md` | Group by proximity first—inter-group spacing must be **`>= 2×` intra-group spacing**—before reaching for borders or card boxes. Use content-driven breakpoints ("hold structure until it breaks"), `>= 24px` between borderless text/icon controls, `minmax(0, 1fr)` / `min-width: 0` against track blowout, `width: 100%` (never `100vw`), `scroll-padding-block-start` for sticky chrome, and strict DOM = visual reading order (no CSS `order` reshuffling). |
| 11 | **`better-writing`** | `.agents/skills/better-writing/SKILL.md` | Inventory nouns and verbs first so all 4 app cards and the ChillPark footer speak one consistent vocabulary. Verb-first action labels (`開始今日練習`, `Start mock test`), destination-specific links (never bare `Learn more` or `Click here`), one capitalization policy per element type, plain first-pass words, and whole strings without variable concatenation. |
| 12 | **`better-accessibility`** | `.agents/skills/better-accessibility/SKILL.md` (+ `focus-and-keyboard.md`, `hit-areas.md`) | Two-walk verification (keyboard-only + screen-reader) grounded in WCAG 2.2 AA: native `<a href>` preserving Cmd/Ctrl/middle-click; `:focus-visible` ring meeting `>= 3:1` adjacent contrast (`1.4.11`) + `2px` perimeter (`2.4.13`) + `forced-colors` survival; Focus Not Obscured (`2.4.11`); non-overlapping `>= 44px` touch / `>= 40px` desktop hit targets + `pointer-events: none` on decorative layers; 200% zoom (`1.4.4`) and `320px` reflow (`1.4.10`). |

### 1.2 Pre-Existing Foundation Skills Cross-Checked (Zero Redundancy, Clear Roles)

| Skill | Exact Path | Key Rules Integrated Below |
|---|---|---|
| **`frontend-design`** | `.agents/skills/frontend-design/SKILL.md` | Names the 5 current AI-slop default clusters (including the **Claude `#F4F1EA` cream + `#D97757` terracotta + italic serif** tell, broadsheet hairline monoculture, and ALL-CAPS eyebrows / `A · B · C` / `→` button chrome); bans single-word italic/colored accenting inside headlines. |
| **`impeccable`** | `.agents/skills/impeccable/SKILL.md` (+ `reference/craft-floor.md`, `layout.md`, `typeset.md`, `colorize.md`) | Hard bans in `craft-floor.md`: eyebrow kickers above headings, one-sided colored vertical bars on rounded cards, ghost cards (1px border + wide drop shadow), `feTurbulence` SVG noise/grain, unmotivated `01 / 02 / 03` numbering, emoji icons, and unstyled browser chrome (`::selection`, `caret-color`, scrollbars). |
| **`interface-design`** | `.agents/skills/interface-design/SKILL.md` | Swap Test, Squint Test, Signature Test, and Token Test (domain-named tokens like `--paper` / `--ink` / `--pine`, not `--gray-700`); weight + opacity carry more hierarchy than tiny size nudges; dark mode uses surface lightness steps + subtle hairlines rather than drop shadows. |
| **`mobile-native`** | `.agents/skills/mobile-native/SKILL.md` | Real-phone platform floor: `@media (hover: hover) and (pointer: fine)` on every `:hover`, `-webkit-tap-highlight-color: transparent` + `:active` press feedback, `100svh` for document/hero vs `100dvh` for bottom-pinned shells, `viewport-fit=cover` + `env(safe-area-inset-*)`, dual `theme-color` metas, `touch-action: manipulation`, never `user-scalable=no`. |
| **`web-design-guidelines`** | `.agents/skills/web-design-guidelines/SKILL.md` (+ `references/command.md`) | Terse `file:line` compliance floor: `translate="no"` on brand names/identifiers (`IELTS 8.0`, `1TakePass`, `ChillPark`), explicit `width`/`height` on images to prevent CLS, `<link rel="preconnect">` discipline, `aria-hidden="true"` on decorative SVGs, no `<div onClick>`. |
| **`ghostwriter`** | `.agents/skills/ghostwriter/references/tells.md` | English structural AI tells (padding, em-dash crutches, `"not just X, it's Y"`, slogan fragments, participle tails, press-release verbs) plus the 4 prose tests: **Cold Read, Transplant, Boring Version, Deletion**. |

---

## Section 2: 15 Concrete "AI Slop" Telltales & Why Humans Spot Them Immediately

Humans rarely name CSS properties when they spot an AI-built page—they feel **zero specificity and mechanical repetition** within 500 milliseconds. Every Art Director and `slop-auditor` must kill all 15 telltales below.

### A. Visual & Layout Tells

1. **The Identical 4-Card SaaS Bento Grid (Flat Equal Weight)**  
   *What it looks like:* Four identical rounded rectangles in a rigid `2×2` grid, each with a top-left icon badge, a bold title, two lines of copy, a muted pill tag, and a bottom-right `→` button, all padded identically.  
   *Why humans spot it:* Real tools used at different moments of a day do not have identical visual weight. Equal-size boxes with equal gaps tell the eye nobody decided what matters (`editorial-portfolio-chapters`, `interface-design`, `impeccable/craft-floor.md`).
2. **Template Chrome: Eyebrow Kickers, Unmotivated `01 / 02 / 03`, and Pill-Badge Spam**  
   *What it looks like:* A tracked-out ALL-CAPS eyebrow (`PERSONAL PROJECTS` / `FEATURED TOOLS`) above every heading, arbitrary `01`–`04` numbers on non-sequential items, glowing `PWA` / `Live ✨` / `New` pills, and `→` glued onto every link.  
   *Why humans spot it:* Eyebrow kickers and decoration pills pad weak headings instead of letting clear typography stand alone (`impeccable/craft-floor.md`, `frontend-design`, `unslop/references/signs.md`). *(Note: Chronological time-of-day ordering—morning commute → spare 15 min → evening 60 min → sick-day schedule—is real sequence metadata, not decorative numbering.)*
3. **Default AI Aesthetic Costumes (Claude Cream/Terracotta, Purple Glow, Glassmorphism, One-Sided Card Bars)**  
   *What it looks like:* Either `#F4F1EA` warm beige + `#D97757` terracotta + high-contrast italic serif accenting, OR dark `#0B0B0B` with purple-to-blue radial blobs, frosted glass cards, neon borders, `feTurbulence` noise overlays, or a thick colored vertical stripe down the left edge of each card.  
   *Why humans spot it:* These are today's strongest model priors—they appear regardless of subject matter (`frontend-design`, `unslop`, `impeccable/craft-floor.md`). Paul's actual repo already lives on crisp off-white paper (`#FAF7F3`/`#FAF9F6`) and Hong Kong road-sign/Oxford pine green (`H ≈ 160°`)—never terracotta or violet nebula.

### B. Typography & CJK Tells

4. **Latin-Swapped CJK Slop (Weak 500 Headings, Fake Slanted Han Italics, System Fallback Drift)**  
   *What it looks like:* Setting `font-family: 'Inter', sans-serif` (leaving browsers to stitch random PingFang/Heiti/Microsoft JhengHei glyphs per line), using `font-weight: 500` on Chinese headings so they blur into `400` body copy, or putting `<em>` / `font-style: italic` on Traditional Chinese.  
   *Why humans spot it:* Chinese glyphs have dense strokes and **no true italic**. Browser-sheared Han characters and mismatched fallback weights immediately scream "Latin template with translated text pasted in" (`unslop/references/cjk.md`).
5. **Measure Overflow (`65ch` = 80+ Chars), Cramped Multi-Line Leading & Single-Word Headline Accents**  
   *What it looks like:* Applying Tailwind's `max-w-prose` (`65ch`), which actually holds 80–90 Latin characters because `0` is wider than average letters; setting `line-height: 1.15` on 3-line card summaries; or painting *one word* in the `<h1>` italic or accent-colored (`Built for *daily* focus`).  
   *Why humans spot it:* Wide lines tire the eye on return sweeps, tight multi-line Chinese collides vertically, and the single-accented-word headline is the #1 generated-landing-page cliché (`better-typography`, `frontend-design`).
6. **Mixed/Keyboard Punctuation & Proportional Jumping Numerals**  
   *What it looks like:* Straight quotes `"四日食藥表"`, half-width commas `,` inside Chinese sentences, `...` instead of `…`, hyphen ranges `60-90` instead of `60–90`, middle-dot metadata soup (`A · B · C · D · E`), and proportional digits on aligned counts (`300`, `87`, `60`, `4`).  
   *Why humans spot it:* Native Hong Kong readers immediately register half-width punctuation inside Traditional Chinese as machine output (`unslop/references/cjk.md`, `humanizer-zh-tw`, `better-typography`).

### C. Color & Surface Tells

7. **HSL Hue Drift, Mechanical Dark Mode & Unclamped Out-of-Gamut Chroma**  
   *What it looks like:* Light/dark palettes tweaked in HSL (causing blues to drift 15–20° toward purple and yellows to blow out lightness), dark mode built by blindly inverting hexes and keeping heavy black drop shadows, or high-chroma `oklch()` values that silently clip to mud on sRGB monitors.  
   *Why humans spot it:* Surfaces feel muddy, unrelated, or harshly glowing in dark mode—losing the quiet paper/ink temperature of light mode (`oklch-skill`, `color-expert`, `interface-design`).
8. **"Four Loud Accents Fighting" (Per-Card Rainbow Color-Coding)**  
   *What it looks like:* Assigning IELTS bright emerald, 1TakePass traffic green, Workout neon orange, and PillsReminder baby-blue as full-saturation fills, glowing shadows, or heavy borders across the page.  
   *Why humans spot it:* Violates Albers simultaneous contrast and the 60–30–10 rule—"three equally-sized gorillas fighting" (`color-expert`). On a 4-app launcher, loud per-app hues turn the page into a kids' flashcard app instead of one coherent home.
9. **Ghost Cards, Tinted "Dirty" Image Outlines & Unstyled Browser Chrome**  
   *What it looks like:* Stacking a `1px` solid border *and* a blurry `rgba(0,0,0,0.1)` drop shadow on the same card; framing previews with slate/tinted borders that tint muddy against light backgrounds; leaving default OS bright-blue `::selection`, raw scrollbars, and un-offset underlines.  
   *Why humans spot it:* Mixed depth strategies look undecided, tinted image edges read as dirt, and default browser chrome exposes an assembled template rather than a finished piece (`impeccable/craft-floor.md`, `make-interfaces-feel-better`).

### D. Motion & Tactile Tells

10. **Scroll-Reveal Cascades & Decorative Infinite Loops**  
    *What it looks like:* Every section and card starting at `opacity: 0; translateY(24px)` and fading up via `IntersectionObserver` as you scroll, paired with `animate-pulse` "active" dots, floating icons, or parallax drift.  
    *Why humans spot it:* On a short personal hub revisited daily, hiding content until scroll feels artificial and slow—and pulsing status dots on static web links lie about liveness (`remove-animations`, `unslop`, `frontend-design`).
11. **`transition: all`, Sluggish `ease-in`, Heavy Card Zoom (`hover:scale-105`) & Unconcentric Radii**  
    *What it looks like:* `transition: all 0.3s ease`, cards jumping `scale(1.04)` or `-6px` up on hover, and a `16px`-radius card padded by `12px` holding a `16px`-radius inner preview (pinched corners).  
    *Why humans spot it:* `ease-in` lags on frame 1, `hover:scale` jitters adjacent edges, and equal nested radii look subtly wrong to anyone who uses native macOS/iOS software (`make-interfaces-feel-better`, `remove-animations`, `good-css`).
12. **Mobile Browser Leaks (Sticky Hover, Gray Tap Flash, `100vh` Overflow)**  
    *What it looks like:* Tapping a card on iPhone leaves the desktop `:hover` highlight stuck, flashes Safari's translucent gray box, hides bottom content behind the dynamic URL bar (`100vh`), or traps content inside the Dynamic Island / home indicator.  
    *Why humans spot it:* Paul opens these tools on MTR commutes on his phone. Desktop-emulation CSS leaks instantly betray a fragile webpage (`mobile-native`).

### E. ZH-Hant-HK & English Copy Tells

13. **Press-Release Hype & Banned AI Vocabulary**  
    *What it looks like:* ZH: `解鎖`、`賦能`、`全方位`、`一站式`、`無縫`、`打造專屬`、`數碼體驗`、`高效生活`、`精心打磨`、`沉浸式`、`智慧管理`、`探索無限可能`、`至關重要`、`彰顯`. EN: `Crafted with passion`, `Seamless`, `Unlock`, `Curated digital garden`, `Empowering`, `Elevate`, `Holistic`, `Streamline`, `Built with love`, `Journey`, `Supercharge`, `Robust`.  
    *Why humans spot it:* Nobody texts a friend "我打造咗一個全方位無縫數碼體驗." If a word survives in a press release and dies in a WhatsApp message, it's slop (`ghostwriter/references/tells.md`, `humanizer-zh-tw`, `#83`).
14. **Formulaic AI Cadence & Structural Crutches**  
    *What it looks like:* `唔只係 X，更係 Y` / `"Not just X, it's Y"` fake antithesis; 3-word slogan fragments (`Simple. Fast. Calm.`); prose em-dash (`—` / `——`) addiction; `層疊的「的」`; `進行＋動詞` (`進行練習` instead of `練習`); `四字詞排比` (`穩定可靠、快速回應、易於維護`); `歡迎回來！👋` greeting headlines; trailing exclamation marks (`!`).  
    *Why humans spot it:* Even with hype words deleted, synthetic rhythm and fake rhetorical contrast expose LLM prose immediately (`humanizer-zh-tw` §§1–31, `ghostwriter/references/tells.md`).
15. **Generic SaaS Disguise & Unverified Fabrication**  
    *What it looks like:* Rebranding `/pillsreminder/` (`四日食藥表`) into "Smart Health & Medication Companion", inventing a bio ("Full-stack indie maker in HK") or fake user counts ("10,000+ practices completed"), using inconsistent CTAs (`Open` / `Launch` / `Explore` / `Click here`), or failing the **Transplant Test** (swap Paul's name out and the headline fits anyone).  
    *Why humans spot it:* Real personal work is oddly specific—`1am–8am 訓覺免食時段` and `87 張官方路牌` prove a real human in Hong Kong built this for their own week (`#83`, `better-writing`, `humanizer-zh-tw`).

---

## Section 3: The `/home/` Anti-AI-Slop Constitution

These rules are **binding** across all three art directions (`director-editorial`, `director-tactile`, `director-kinetic`), the production build (`home-builder`), and the final audit (`slop-auditor`).

### 3.1 Layout & Composition

1. **Break the Uniform 4-Card SaaS Bento.**  
   - Do **not** lay out `/ielts8/`, `/1takepass/`, `/workout/`, and `/pillsreminder/` as 4 identical equal-sized boxes with identical chrome.  
   - Express hierarchy through **scale, rhythm, or grouping** grounded in Paul's real week (`#83`)—for example: asymmetric editorial feature + supporting rows, a tactile time-of-day ledger (`朝早 10 分鐘` → `搭車 15 分鐘` → `收工 60 分鐘` → `病假四日表`), or weighted primary-vs-utility proportions where `/pillsreminder/` reads honestly as a focused household sheet rather than pretending to equal a 300-word spaced-repetition PWA.
2. **Work First, Quiet Colophon Last.**  
   - Lead immediately with the page title, one grounded 1–2 sentence lead, and Paul's 4 real web tools in the first viewport—no bloated marketing hero pushing all 4 tools below the fold, no self-indulgent "About Me" manifesto before the work (`editorial-portfolio-chapters`).  
   - Place **ChillPark** (`/`) and its 4 official endpoints (`/support/`, `/privacy-policy/`, `/ad-report/`, `/app-ads.txt`, plus `paulpaul199722@gmail.com`) in a quiet, clearly separated footer/colophon strip so visitors understand why `/` hosts ChillPark without competing with the 4 daily tools.
3. **Never Hide Core Information Behind Hover.**  
   - Every app entry must display its **title, daily rhythm / fact line, plain description, and clear launch affordance** at rest on both touch and desktop (`editorial-portfolio-chapters`).
4. **2× Group-Spacing Ratio & 4px Scale.**  
   - Every spacing token is a multiple of `4px` (`0.25rem`). Space *between* distinct groups must be **`>= 2×`** the space *within* a group (e.g., `8px` title-to-fact → `>= 16px` before description/action; `>= 48–64px` between major bands). Reach for whitespace and tonal shift before borders or containers (`better-layout`, `unslop`).
5. **Modern Intrinsic CSS Layout Primitives (`good-css` + `better-layout`).**  
   - Use a single named-line `.content-grid` (`[full-width-start] ... [breakout-start] ... [content-start] ... [content-end] ...`) instead of nested `.container` wrapper divs, with generous desktop margins (`clamp(1.25rem, 4vw, 4rem)` → `40–64px` on desktop).  
   - Where sibling entries sit side-by-side in a row, align internal bands (rhythm tag / title / copy / CTA) using **`grid-template-rows: subgrid`** with explicit `grid-row: span N` and local `row-gap`. **Critical CSS constraint:** never place `container-type: inline-size` and `subgrid` on the same element—put `container-type` on a separate non-shrink-to-fit ancestor.  
   - Guard against blowout & overflow: `minmax(0, 1fr)` on grid tracks, `min-width: 0` on grid/flex children, `width: 100%` (NEVER `100vw`), `overflow-x: clip` (NEVER `overflow: hidden` on `html`/`body`), logical properties (`padding-inline`, `margin-block`, `inset-inline-start`, `text-align: start`), and `scroll-padding-block-start` matching any sticky header height.  
   - **Content-driven breakpoints:** hold each layout structure until text measure or control clearance genuinely breaks; test `320px`, `390px`, `768px`, `1280px`, `1440px`, and `200%` browser zoom. Never reorder content visually with CSS `order` or `row-reverse` out of DOM reading sequence.

```css
/* Reference .content-grid scaffold (adapt --content / --breakout to art direction) */
.content-grid {
  --gutter: clamp(1.25rem, 3.5vw, 3.5rem);
  --content: 68rem;
  --breakout: 78rem;
  display: grid;
  grid-template-columns:
    [full-width-start] minmax(var(--gutter), 1fr)
    [breakout-start] minmax(0, calc((var(--breakout) - var(--content)) / 2))
    [content-start] min(100% - var(--gutter) * 2, var(--content)) [content-end]
    minmax(0, calc((var(--breakout) - var(--content)) / 2)) [breakout-end]
    minmax(var(--gutter), 1fr) [full-width-end];
}
.content-grid > * { grid-column: content; }
.content-grid > .breakout { grid-column: breakout; }
.content-grid > .full-width { grid-column: full-width; display: grid; grid-template-columns: inherit; }
```

---

### 3.2 Bilingual `zh-Hant-HK` + English Typography

1. **Language & Script Attributes.**  
   - Root element: `<html lang="zh-Hant-HK">` (ensures Hong Kong glyph forms and Chinese line-breaking rules).  
   - Mark English-only blocks/captions with `lang="en"`; wrap proper brand names/tokens (`IELTS 8.0`, `1TakePass`, `ChillPark`, `app-ads.txt`) with `translate="no"` so browser auto-translate never mangles them (`web-design-guidelines`, `unslop/references/cjk.md`).
2. **Real CJK + Latin Font Pairing & Weights.**  
   - Load a deliberate CJK family with real weights (e.g., `Noto Sans TC` or `Noto Serif TC` via `<link rel="preconnect">` + `display=swap`, subset to the exact weights used: `400`, `500`, `700` or `400`, `600`, `700`) paired with at most one Latin display/UI family (e.g. `Newsreader`, `Plus Jakarta Sans`, `Instrument Sans`, `IBM Plex Sans`) + optional mono strictly for tabular specs/timestamps. Never rely on a Latin-only font letting the browser fall back randomly for Han characters.  
   - **CJK Heading Weights (`600–700`):** Dense Traditional Chinese strokes require `font-weight: 600` or `700` on headings to separate cleanly from `400` body copy (`unslop/references/cjk.md`). Never use weight `100–300` below `28px`, and never use weight `< 400` below `18px` (`better-typography`).  
   - **Zero Fake CJK Italics:** Never apply `font-style: italic` to Han glyphs. Use weight, color, or `「」` brackets instead. If disabling synthesis, use narrow longhands (`font-synthesis-style: none`) only after verifying all declared weights are actually loaded.
3. **Line-Height, Measure, Tracking & Wrapping.**  
   - **Unitless `line-height` only:** CJK body `1.55–1.7`; English body `1.5–1.6`; any card/list description wrapping `>= 3` lines **`>= 1.4`**; headings `1.2–1.3`; display `1.1–1.2`.  
   - **Measure:** Cap English prose at **`45ch–60ch`** (`420–560px` at 16px, NOT `65ch`); cap Chinese body paragraphs at ~`26–36` full-width characters (`max-inline-size: 34em`–`44ch`) so scanning stays effortless.  
   - **Tracking:** `0` on CJK body and all small text (never negative tracking on `< 24px` text!). Large headings (`>= 24px`) may use `-0.01em` to `-0.025em` (floor `-0.04em` on huge Latin display only). No ALL-CAPS wide-tracked eyebrow labels.  
   - **Line breaking & wrapping:** `line-break: strict; overflow-wrap: break-word;` on CJK containers; `text-wrap: balance;` on `h1, h2, h3` only; `text-wrap: pretty;` on paragraphs; `text-align: start;` everywhere (no `justify`).  
   - **Fluid `clamp()` WCAG 1.4.4 guard:** Always use `rem + vw` (never bare `vw`), and keep `max <= 2.5 × min` on every fluid font token so `500%` zoom still scales legally.
4. **OpenType, Numerals, Underlines & Punctuation.**  
   - Use CSS properties, not raw tags: **`font-variant-numeric: tabular-nums`** on all counts/durations/times (`300 詞`, `87 張`, `20 題`, `60 分鐘`, `10 分鐘`, `4 日`, `1am–8am`), and keep `font-optical-sizing: auto`.  
   - Apply `-webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale;` **once on `:root`**, never per component.  
   - Links: `text-underline-position: from-font; text-decoration-thickness: from-font;` (or deliberate `1px` + `3px` offset), never `text-decoration-skip-ink: none`.  
   - **HK Traditional Chinese Punctuation:** Full-width `「」` (primary quotes), `『』` (inner quotes), `《》` (book/code titles like `《道路使用者守則》`), `、`, `，`, `。` (keep `。` on complete multi-sentence prose; omit trailing periods on headings, short labels, tags, and buttons). Use en-dash `–` for numeric/time ranges (`2025–2026`, `60–90 秒`, `1am–8am`), `…` not `...`, `&nbsp;` before short units where needed.

---

### 3.3 Perceptual Color & Surface Craft

1. **Ground Truth: Verified OKLCH DNA of Paul's Real Apps.**  
   Measured directly from Paul's existing repo files (`#83`):

   | Source App | Real Hex | Verified OKLCH | Perceptual Observation |
   |---|---|---|---|
   | IELTS Warm Paper | `#FAF7F3` | `oklch(0.977 0.006 75.4)` | Crisp barely-warm paper (`C = 0.006`) |
   | 1TakePass Paper | `#FAF9F6` | `oklch(0.982 0.004 91.4)` | Almost identical paper lightness (`L ≈ 0.98`) |
   | PillsReminder Warm Card | `#FFFAF0` | `oklch(0.986 0.014 84.6)` | Same warm-paper light family (`H ≈ 75–91°`) |
   | IELTS Oxford Pine | `#064E35` | `oklch(0.376 0.079 162.9)` | Deep authoritative pine—passes APCA on light |
   | 1TakePass HK Sign Green | `#007A4D` | `oklch(0.511 0.117 159.1)` | Only `3.8°` from IELTS pine—same hue family! |
   | PillsReminder Pale Blue | `#E3ECF7` | `oklch(0.940 0.018 253.3)` | Ultra-quiet low-chroma cool blue tint |
   | IELTS Night Ink | `#101714` | `oklch(0.196 0.012 167.1)` | Deep pine-tinted dark ink (never pure `#000`) |
   | 1TakePass Dark | `#0B0E13` | `oklch(0.163 0.012 260.6)` | Deep slate-night ink |

2. **Albers Simultaneous Contrast Strategy (No Rainbow Stripes!).**  
   - Because colors shift perceptually against their surround, all 4 apps must sit on **one unified neutral surface ramp** (warm off-white paper in light mode / deep tinted charcoal-ink in dark mode, `~60%` canvas + `~30%` secondary structure + `~10%` accent).  
   - **One Primary Accent** (`H ≈ 160°` pine/sign-green or the art direction's single committed world accent) owns focus, primary actions, and active state.  
   - **Subtle App Differentiation Without Clashing:** Distinguish the 4 tools via **structure, scale, iconography/micro-previews, or quiet whisper-low-chroma cues** (e.g., an `8px` status dot, a hairline tag tint `color-mix(in oklch, var(--app-cue) 10%, transparent)`, or equalized lightness/relative-chroma cues at matching `%` of max gamut chroma). Never paint loud saturated rainbow borders or 4 competing filled card backgrounds.
   - **Zero Red-Drift Neutrals:** Write pure grays/blacks/whites with `none` hue (`oklch(0.98 0 none)`, `oklch(0.18 0 none)`)—or deliberately tinted neutrals (`C <= 0.012`)—so `color-mix(in oklch, ...)` never drifts toward hue `0°` (red) (`good-css/references/foundations.md`).
3. **Mandatory APCA + WCAG Contrast Floor (Both Light & Dark).**  
   - **APCA targets:** Normal text **`|Lc| >= 60`** (aim `>= 75` for body copy); Large text (`>= 24px` or `>= 18.67px` bold) **`|Lc| >= 45`**; UI controls/icons **`|Lc| >= 30`**.  
   - **WCAG 2.2 AA legal floor:** Body text **`>= 4.5:1`**; Large text & UI boundaries/focus indicators **`>= 3:1`**.  
   - **Quick Lightness Gap Sanity Check:** Light bg (`L > 0.85`) requires primary text `L < 0.45`; Dark bg (`L < 0.25`) requires primary text `L > 0.75` (`oklch-skill`).  
   - **Fix rule:** When any pair fails, adjust **OKLCH `L` only** (keep `H` drift `<= 10°` across steps). Remember dark-mode typography compensation: slightly lighter weight or `+0.01em` tracking / slightly taller line-height if light-on-dark blooms (`impeccable/reference/typeset.md`).
   - **Gamut safety:** Base tokens must stay inside sRGB (`inGamut('rgb')`); optional wider vibrancy lives only inside `@media (color-gamut: p3)`.
4. **Light + Dark Token Architecture & Zero-FOUC `<head>` Bootstrap.**  
   - Define domain-named semantic tokens (`--paper`, `--surface`, `--ink`, `--ink-secondary`, `--ink-muted`, `--hairline`, `--accent`, `--focus-ring`) using native `color-scheme: light dark` and `light-dark(...)` (plus `[data-theme="light"]` / `[data-theme="dark"]` manual override for a theme toggle).  
   - **Zero-FOUC `<head>` snippet (mandatory in `/home/index.html` before stylesheet paint):**

```html
<meta name="color-scheme" content="light dark">
<meta name="theme-color" media="(prefers-color-scheme: light)" content="#FAF9F6">
<meta name="theme-color" media="(prefers-color-scheme: dark)" content="#101714">
<script>
  (() => {
    try {
      const saved = localStorage.getItem('home-theme');
      const theme = saved === 'light' || saved === 'dark' ? saved : null;
      if (theme) {
        document.documentElement.dataset.theme = theme;
        document.documentElement.style.colorScheme = theme;
      }
    } catch {}
  })();
</script>
```
   *(Update `<meta name="theme-color">` content dynamically on manual toggle so mobile Safari/Chrome status bar always matches the top surface color, per `mobile-native` §10.)*

5. **Surface Honesty & Browser Chrome Craft.**  
   - **Commit to ONE depth strategy:** either whisper-quiet hairlines (`oklch(... / 0.08–0.12)`) + tonal surface steps, OR layered transparent `box-shadow` elevation (light mode: 3-layer hairline + micro-lift + ambient; dark mode: collapse to a single `0 0 0 1px oklch(1 0 0 / 0.08)` ring). Never stack a `1px` border and a wide soft shadow on the same box (ghost card).  
   - **Image/preview outlines:** If any raster preview or app thumbnail is rendered, add `outline: 1px solid oklch(0 0 0 / 0.1); outline-offset: -1px;` in light mode and `oklch(1 0 0 / 0.1)` in dark mode—pure black/white alpha only, never tinted neutrals.  
   - **Style the browser chrome:** Theme `::selection`, `caret-color`, `:focus-visible`, and `scrollbar-gutter: stable` from the page palette (`impeccable/reference/craft-floor.md`).

---

### 3.4 Motion Subtraction & 1px/10ms Tactile Craft

1. **Apply Emil Kowalski's Subtraction Gate (`remove-animations`).**  
   `/home/` is a utility hub opened repeatedly throughout Paul's week. Daily repetition argues for **less motion, not more**:
   - **DELETE (Zero Tolerance):**
     - Any animation triggered by keyboard focus / Tab jumps.
     - Repeated `IntersectionObserver` / scroll-reveal fade-up cascades on cards or sections.
     - Count-up number animations on static facts (`300 詞`, `300 題`, `60 分鐘`, `4 日`).
     - Infinite loops (`animate-pulse`, `animate-ping`, breathing glows, floating cards, decorative parallax).
     - `hover:scale` / dramatic `-6px` hover jumps on cards or rows.
   - **KEEP / CAP (Earned Motion Budget):**
     - **Page load:** Default to immediate visibility (`opacity: 1`). If a direction (`director-kinetic` / `director-editorial`) earns **one** restrained load cue, cap it at `<= 280ms`, `<= 8px` rise, `<= 40ms` stagger, strictly inside `@media (prefers-reduced-motion: no-preference)`, with zero hidden-forever failure if JS fails or CSS is disabled.
     - **Hover & Press Feedback:** Gate every `:hover` inside `@media (hover: hover) and (pointer: fine)`. Use crisp surface/border/underline shifts (`120–180ms` enter, faster `100–130ms` exit) with **`cubic-bezier(0.23, 1, 0.32, 1)`** (NEVER `ease-in`, NEVER bouncy springs, NEVER `transition: all`). On `:active`, tactile press confirmation at `transform: scale(0.97)` or `0.96` (`>= 0.95`, `100–150ms`).
     - **Contextual Icon Swap (e.g., Light/Dark toggle):** Zero-JS or tiny-state two-node CSS crossfade (`scale: 0.25 → 1`, `opacity: 0 → 1`, `filter: blur(4px) → blur(0px)`, `300ms cubic-bezier(0.2, 0, 0, 1)`), with zero animation on initial page load.
     - **GPU-only properties:** Transition only `transform`, `opacity`, `color`, `background-color`, `border-color`, `text-decoration-color`, or opacity-faded shadow pseudo-elements (`good-css/references/motion.md`). Never animate `width`, `height`, `top`, `left`, `margin`, or `padding`.
     - **Opt-in Reduced Motion:** Wrap all movement/scale/blur transitions inside `@media (prefers-reduced-motion: no-preference)`. Keep instant static state cues (color, border, underline) active for everyone.
2. **1px / 10ms Tactile Craft (`make-interfaces-feel-better`).**  
   - **Concentric Radii:** Wherever a rounded child sits inside a padded rounded parent (`padding <= 24px`), enforce `border-radius: calc(var(--inner-radius) + var(--pad))` on the outer box (`good-css/references/spacing-and-shape.md`). Derive outer from inner so inner never collapses to `0`.  
   - **Optical Alignment:** In buttons/chips pairing text + icon, trim `2px` from the icon-side inline padding (`icon-side = text-side - 2px`). Optically nudge asymmetric arrows/triangles so visual weight centers.  
   - **Icon Discipline:** Zero emoji used as UI icons. If icons appear, draw them from **one** clean inline SVG stroke set at one weight (`1.5px` beside `400` text, `2px` beside `600`), colored via `currentColor`, inside equal-width boxes so labels align cleanly.  
   - **10%-Speed Verification:** Inspect every interactive transition at 10% speed in Chrome DevTools Animations panel (`slop-auditor` check) to verify interruptibility and zero jitter.

---

### 3.5 Copy, Semantic Navigation & Accessibility (WCAG 2.2 AA + Mobile Native)

1. **Copy Truthfulness & Anti-Slop Discipline (`#83` + `humanizer-zh-tw` + `better-writing`).**  
   - Ground every word in `app-curator`'s verified facts (`#83`):
     - `/ielts8/` — `300 個 B2→C1 學術詞` · 8 大題材 · 間隔複習（認字／語境填空／聽寫）· `平日 10 分鐘／2 分鐘保底` · `週日 80 字寫作`
     - `/1takepass/` — `300 題香港 1A 自動波甲部筆試` · `87 張官方路牌` · `20 題模擬試（16 題及格）` · `2025–2026 新例` · 錯題簿／路牌對比
     - `/workout/` — `60 分鐘啞鈴與自重分段訓練計時器` · `5 週 × 7 日課表` · 10 分鐘熱身／主訓練／`60–90 秒`組間休息／換器材／收操
     - `/pillsreminder/` — `四日食藥表` · 4 隻處方藥 · 相隔時數與忌奶提醒 · 下次食藥倒數 · `1am–8am 訓覺免食` · 即時同步剔格仔 *(keep this real, specific, and human—never call it a "HealthTech platform"!)*
   - **Hard Copy Bans:** Zero banned ZH/EN hype words (Section 2 #13), zero `不是 X，而是 Y` / `"Not just X, it's Y"` antithesis, zero 3-word slogan fragments, zero prose em-dashes (`—`), zero exclamation marks, zero invented user counts or fake bio claims. Refer to the author simply as **Paul**.  
   - **Action & Link Microcopy:** Verb-first action labels (`開始今日練習`, `操返張模擬卷`, `揀今日課表`, `睇食藥時間表` / `Open IELTS 8.0`, `Start mock test`, `Open timer`, `View checklist`). Every link makes sense out of context—never bare `Open` or `Learn more` repeated 4 times without naming its target.
2. **Semantic Navigation & Whole-Card Link Pattern (`better-accessibility` + `good-css`).**  
   - Every app entry and footer endpoint MUST be a real **`<a href="...">`** (never `<div onClick>` or JS `window.location`) so `Cmd/Ctrl+click`, middle-click, right-click copy URL, and status-bar URL preview work natively.  
   - **Do NOT wrap an entire multi-paragraph card in `<a>`** (screen readers read 60 words as a single unbroken link name). Instead, put `<a class="app-link" href="/ielts8/">` on the concise app heading and stretch its `::after` overlay across the `<article>` card:

```css
.app-entry { position: relative; }
.app-link::after { content: ""; position: absolute; inset: 0; }
.app-link:focus-visible { outline: 2px solid transparent; } /* Safari & forced-colors safe */
.app-entry:has(.app-link:focus-visible) {
  outline: 2px solid var(--focus-ring);
  outline-offset: 3px;
}
```
   - Never position an intermediate child between `.app-entry` and `.app-link`, and give any decorative glow/motif `pointer-events: none; aria-hidden: true;`.
3. **WCAG 2.2 Level AA Floor (`better-accessibility`).**  
   - Landmarks & Outline: Skip link (`<a class="skip-link" href="#main">跳至主要內容</a>`), `<header>`, single `<main id="main">`, `<footer>`, single `<h1>`, strictly descending headings (`h1` → `h2` → `h3`).  
   - Focus Rings: Visible `:focus-visible` everywhere (`>= 2px solid`, `>= 3:1` against adjacent light & dark surfaces, `outline-offset >= 2px`, survives `forced-colors: active`). Never write `outline: none`.  
   - Hit Targets: **`>= 44×44px`** on touch (`>= 40×40px` on dense desktop controls like theme toggle or language switch), extended via non-overlapping `::after` pseudo-elements when the visible icon is smaller (`inset: min(0px, (100% - 44px) / 2)`).  
   - Accessible Names: Icon-only controls (e.g., light/dark toggle) carry descriptive `aria-label` naming the action + `aria-pressed` if stateful; decorative SVGs carry `aria-hidden="true"`.  
   - Zoom & Reflow: Clean at `320px` width and `200%` text zoom with **zero horizontal scroll** (`1.4.4`, `1.4.10`).
4. **Mobile-Native Platform Baseline (`mobile-native`).**  
   - `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">` — **NEVER** `user-scalable=no` or `maximum-scale=1`.  
   - Pad edges/fixed chrome with `env(safe-area-inset-top/right/bottom/left, 0px)`.  
   - Use `min-block-size: 100svh` for the page/first viewport (`100dvh` only for bottom-pinned app chrome).  
   - Set `-webkit-tap-highlight-color: transparent; -webkit-text-size-adjust: 100%;` on `html`, `touch-action: manipulation;` on `a, button`, and `user-select: none; -webkit-user-select: none;` on `button` controls ONLY (keep `body` and links selectable).  
   - Gate `overscroll-behavior: none` on `html` inside `@media (pointer: fine)` (or omit on scrolling pages) so mobile pull-to-refresh still feels native (`web-design-guidelines`, `mobile-native`).

---

## Section 4: Art Direction Handoff & `slop-auditor` Pass/Fail Gate

### Guidance for the 3 Competing Art Directors

All three directions MUST satisfy every rule in Section 3 while diverging genuinely on **World, Topology, Typography Voice, and Signature Moment** (pass the `interface-design` Swap Test & Signature Test):

- **`director-editorial`** — Lean into Hong Kong print/editorial index craft (asymmetric column rhythm, crisp hairline structure, authoritative CJK + serif/grotesk pairing, scale contrast led by daily routines, near-zero shadow). Avoid broadsheet monotony (`frontend-design` #3) and `#F4F1EA`/`#D97757` Claude cream+terracotta.
- **`director-tactile`** — Lean into physical notebook / pocket-instrument tactility (whisper-quiet layered paper elevation or precision hairline cards with strict concentric radii, crisp `:active` press detent, quiet optical material cues per app without rainbow stripes or fake `feTurbulence` paper grain).
- **`director-kinetic`** — Lean into restrained, high-craft micro-precision (one purposeful focal interaction or live Hong Kong time-of-day rhythm highlight showing which of Paul's 4 tools fits *right now*—e.g. weekday morning → IELTS 8.0, evening → Workout—with zero scroll-reveal cascades, zero looping glows, and 100% static legibility under `prefers-reduced-motion`).

### 10-Point `slop-auditor` Release Gate (Must Score 10/10 Before Ship)

| # | Gate | Fail Trigger |
|---|---|---|
| 1 | **Anti-Bento & Work-First** | 4 identical equal-sized SaaS cards, or a tall marketing hero hiding all 4 tools below the fold. |
| 2 | **Zero AI Chrome** | Any eyebrow kicker above a heading, unmotivated `01–04`, emoji UI icon, gradient text, neon/purple glow, one-sided colored card bar, or `feTurbulence` noise. |
| 3 | **CJK + Latin Typography** | CJK heading weight `< 600`, italic Han characters, Latin measure `> 60ch`, missing `line-break: strict` or `tabular-nums`, or mixed half-width punctuation in ZH prose. |
| 4 | **OKLCH + APCA/WCAG Contrast** | Any hex-only unverified dark mode, APCA `\|Lc\| < 60` (normal) / `< 45` (large), WCAG `< 4.5:1` body / `< 3:1` UI, or 4 competing loud app accents. |
| 5 | **Zero-FOUC Theme & Chrome** | White flash on dark-mode reload, mismatched `<meta name="theme-color">`, or unstyled `::selection` / focus rings. |
| 6 | **Motion Subtraction** | Any `IntersectionObserver` scroll-reveal cascade, `animate-pulse` loop, count-up static number, `transition: all`, `ease-in`, `hover:scale`, or unguarded motion outside `prefers-reduced-motion: no-preference`. |
| 7 | **1px/10ms Surface Craft** | Equal nested border radii (`outer != inner + pad`), ghost card (1px border + wide blur shadow), or tinted `1px` image outline. |
| 8 | **Zero-Slop Factual Copy** | Any banned ZH/EN hype word, `不是 X，而是 Y`, prose em-dash, exclamation mark, invented stat, or sanitized `四日食藥表` copy. |
| 9 | **Semantic Links & WCAG 2.2 AA** | `<div onClick>` navigation, whole card wrapped in `<a>`, missing skip link / `:focus-visible` (`>= 3:1`), hit target `< 44px` touch, or horizontal overflow at `320px` / `200%` zoom. |
| 10 | **Mobile-Native Physics** | Ungated `:hover`, missing `-webkit-tap-highlight-color: transparent` + `:active` state, `100vh` shell cutoff, `viewport-fit=cover` omitted, or `user-scalable=no`. |
