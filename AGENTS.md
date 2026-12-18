# paulpaul199722.github.io — Agent Instructions

## Core Workflow & Language
- **Language**: Always reply in Hong Kong Traditional Chinese (`zh-Hant` / Cantonese). Never introduce Simplified Chinese characters into Hong Kong UI copy.
- **Session Memory**: Read `MEMORY.md` before planning or making edits, and append a concise, verified summary entry to `MEMORY.md` after finishing any task.
- **Auto-Push Preference**: After finishing and verifying changes in this repository, automatically commit and `git push origin main` (user preference recorded 2026-12-08). Never force-push or touch unrelated dirty files.
- **MCP & Skills**: Use installed MCP tools when helpful (`playwright`, `supabase`, `mobbin`, `context7`, `shadcn`, `gemini-desktop`, `cloudflare`). All 80 project skills live canonically in `.agents/skills/` and are symlinked 1:1 into `.codex/skills/` (invoke in Codex with `$<skill-name>`).

## Repository Map & Sub-App Isolation
This GitHub Pages repository hosts multiple independent static sites and Vite sub-apps. **Protected-site isolation rule**: when working on one sub-app, never modify unrelated sibling directories or root files (`index.html`, `styles.css`, `app-ads.txt`, `privacy-policy/`, `support/`, `ad-report/`, `1takepass/`, `workout/`, `pillsreminder/`, `home/`, `ielts8/`, `jp/`) — verify `0` unintended diff outside your target sub-app before committing.

| Sub-App | Source | Published Output | Verification & Build Commands |
| :--- | :--- | :--- | :--- |
| **`/home/`** (3D Nordic Cabin & Kyoto Sanctuary) | `home-src/` (Vite + TypeScript + Three.js + Blender 5.3) | `home/` | `cd home-src && npm run typecheck && npm run build` (keep mobile GLB/lightmap budgets & 60fps redlines) |
| **`/ielts8/`** (IELTS 8 Study PWA) | `ielts8-src/` (Vite + TypeScript + Vitest) | `ielts8/` | `cd ielts8-src && npm run validate:vocab && npm run typecheck && npm test && npm run build` |
| **`/jp/`** (Sendai & Zao Trip Guide PWA) | `jp-src/` (Vite + TypeScript + Vitest) | `jp/` | `cd jp-src && npm run validate:data && npm run typecheck && npm test && npm run build` (`0` visible Japanese kana, HK OTA-only links, pure comma-free HKD) |
| **`/1takepass/`**, **`/pillsreminder/`**, **`/workout/`** | Direct static HTML/CSS/JS | Same folder | Verify in Playwright Desktop (`1440×900`) & Mobile (`375×812`) with `0` console/page/404 errors and `0px` horizontal overflow |

## Shared Backend (Supabase)
- Shared Supabase project `zwrnjqzagbepowsiwzyf` (`ap-southeast-1`, Postgres 17) backs `1takepass` (`onetake_progress`, `onetake_exams`, `onetake_stats`) and `pillsreminder` (`doses`) using client-side publishable (`anon`) keys.
- Use the `supabase` MCP server for schema/data inspection; never commit service-role keys or personal secrets into this public repository.

## Quality & Verification Gates
- Verify UI changes in a real headless browser (Playwright) across Desktop (`1440×900`) and Mobile (`375×812`) in both Light and Dark themes when applicable: `0` console errors, `0` uncaught page errors, `0` broken assets/404s, and `0px` horizontal overflow.
- Keep `.agents/skills/` as the single source of truth for project skills; if a new skill is added to `.agents/skills/<name>`, also add a relative symlink `.codex/skills/<name> -> ../../.agents/skills/<name>`.
