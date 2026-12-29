#!/usr/bin/env python3
"""Bundle sleepless/src/* and sleepless/data/*.json into a single sleepless/index.html."""

from __future__ import annotations

import json
import re
import subprocess
import sys
import tempfile
from pathlib import Path

ISLAND_IDS = ["yamagata", "ginzan", "sendai", "matsushima", "fox"]

FORBIDDEN_TOKENS = [
    "MCC",
    "find one more hotel",
    "甘溜溜",
    "OpenStreetMap",
]

# Match single- or multi-line local relative ES imports: import ... from './foo.js';
LOCAL_IMPORT_RE = re.compile(
    r"^\s*import\s+(?:[\s\S]*?\s+from\s+)?['\"]\.\/[^'\"]+\.js['\"]\s*;?\s*\n?",
    re.MULTILINE,
)

# Match Three.js import so we emit it cleanly once at top of bundled script
THREE_IMPORT_RE = re.compile(
    r"^\s*import\s+\*\s+as\s+THREE\s+from\s+['\"]three['\"]\s*;?\s*\n?",
    re.MULTILINE,
)

# Match leading `export ` on declarations (const/let/var/function/async function/class)
EXPORT_DECL_RE = re.compile(
    r"^export\s+(?=(?:default\s+)?(?:async\s+)?(?:function|const|let|var|class)\b)",
    re.MULTILINE,
)

# Match standalone `export { ... };` re-export lines
EXPORT_LIST_RE = re.compile(r"^\s*export\s*\{[^}]*\}\s*;?\s*\n?", re.MULTILINE)


def strip_module_glue(source: str) -> str:
    text = THREE_IMPORT_RE.sub("", source)
    text = LOCAL_IMPORT_RE.sub("", text)
    text = EXPORT_LIST_RE.sub("", text)
    text = EXPORT_DECL_RE.sub("", text)
    return text.strip()


def load_islands(data_dir: Path) -> dict:
    islands = {}
    for island_id in ISLAND_IDS:
        path = data_dir / f"{island_id}.json"
        if not path.is_file():
            raise FileNotFoundError(f"Missing baked island JSON: {path}")
        with path.open("r", encoding="utf-8") as fh:
            data = json.load(fh)
        if data.get("id") != island_id:
            raise ValueError(f"{path.name}: expected id={island_id!r}, got {data.get('id')!r}")
        islands[island_id] = data
    return islands


def validate_module_js(js_source: str) -> None:
    with tempfile.NamedTemporaryFile("w", suffix=".mjs", encoding="utf-8", delete=False) as tmp:
        tmp.write(js_source)
        tmp_path = Path(tmp.name)
    try:
        proc = subprocess.run(
            ["node", "--check", str(tmp_path)],
            capture_output=True,
            text=True,
            check=False,
        )
        if proc.returncode != 0:
            raise RuntimeError(f"node --check failed:\n{proc.stderr or proc.stdout}")
    finally:
        tmp_path.unlink(missing_ok=True)


def main() -> int:
    sleepless_dir = Path(__file__).resolve().parents[1]
    src_dir = sleepless_dir / "src"
    data_dir = sleepless_dir / "data"
    out_path = sleepless_dir / "index.html"

    template_path = src_dir / "index.template.html"
    css_path = src_dir / "ui.css"
    copy_path = src_dir / "copy.js"
    scene_path = src_dir / "scene.js"
    ui_path = src_dir / "ui.js"

    for required in (template_path, css_path, copy_path, scene_path, ui_path):
        if not required.is_file():
            print(f"ERROR: missing source file {required}", file=sys.stderr)
            return 1

    template_html = template_path.read_text(encoding="utf-8")
    css_text = css_path.read_text(encoding="utf-8").strip()
    copy_js = strip_module_glue(copy_path.read_text(encoding="utf-8"))
    scene_js = strip_module_glue(scene_path.read_text(encoding="utf-8"))
    ui_js = strip_module_glue(ui_path.read_text(encoding="utf-8"))

    islands = load_islands(data_dir)
    # Compact JSON; escape </ to prevent closing <script> prematurely
    islands_json = json.dumps(islands, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")

    # COPY sits right at the very top of the script after the Three.js import
    bundled_js = "\n\n".join(
        [
            "import * as THREE from 'three';",
            "// === COPY ===",
            copy_js,
            "// === SCENE ENGINE ===",
            scene_js,
            "// === UI & INTERACTIONS ===",
            ui_js,
        ]
    )

    if "</script" in bundled_js.lower():
        raise RuntimeError("Bundled JS contains a literal </script tag; please escape it.")

    # Verify JS syntax before writing final HTML
    validate_module_js(bundled_js)

    html = template_html
    for marker in ("/* __INLINE_CSS__ */", "__ISLAND_DATA__", "/* __INLINE_JS__ */"):
        if marker not in html:
            raise RuntimeError(f"Template missing required marker: {marker}")

    html = html.replace("/* __INLINE_CSS__ */", css_text, 1)
    html = html.replace("__ISLAND_DATA__", islands_json, 1)
    html = html.replace("/* __INLINE_JS__ */", bundled_js, 1)

    for marker in ("__INLINE_CSS__", "__ISLAND_DATA__", "__INLINE_JS__"):
        if marker in html:
            raise RuntimeError(f"Unreplaced template marker remaining: {marker}")

    for bad in FORBIDDEN_TOKENS:
        if bad in html:
            raise RuntimeError(f"Forbidden text found in output HTML: {bad!r}")

    out_path.write_text(html + ("\n" if not html.endswith("\n") else ""), encoding="utf-8")

    # Verify extracted module script from written index.html parses cleanly via node --check
    script_match = re.search(
        r'<script\s+type="module">\s*([\s\S]*?)\s*</script>',
        out_path.read_text(encoding="utf-8"),
    )
    if not script_match:
        raise RuntimeError("Could not locate <script type=\"module\"> in output HTML")
    validate_module_js(script_match.group(1))

    total_bytes = out_path.stat().st_size
    print(f"Built {out_path}")
    print(f"  CSS:   {len(css_text.encode('utf-8')) / 1024:6.1f} KB")
    print(f"  Data:  {len(islands_json.encode('utf-8')) / 1024:6.1f} KB (5 islands)")
    print(f"  JS:    {len(bundled_js.encode('utf-8')) / 1024:6.1f} KB")
    print(f"  Total: {total_bytes / 1024:6.1f} KB ({total_bytes:,} bytes)")
    print("  Syntax check (node --check): PASS")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
