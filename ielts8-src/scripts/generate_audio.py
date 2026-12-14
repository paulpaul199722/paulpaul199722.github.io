#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11,<3.13"
# dependencies = [
#   "kokoro>=0.9.4",
#   "misaki[en]>=0.9.4",
#   "numpy>=1.26",
#   "en-core-web-sm @ https://github.com/explosion/spacy-models/releases/download/en_core_web_sm-3.8.0/en_core_web_sm-3.8.0-py3-none-any.whl",
# ]
# ///
"""Generate British RP (en-GB) neural speech MP3 clips for the IELTS 8.0 vocab catalog.

Uses Kokoro-82M (Apache 2.0, repo `hexgrad/Kokoro-82M`) with Misaki British English G2P
(`KPipeline(lang_code='b')`) and local FFmpeg (`libmp3lame`, mono 24 kHz 48 kbps CBR)
with EBU R128 loudness normalization (-16 LUFS, -1.5 dBTP).

Voice assignment (deterministic over global catalog index 0..N-1):
  - Word clips (`{id}-w.mp3`):    ALL entries (300 core + harvested) use `bf_emma` (British RP female)
  - Example clips (`{id}-ex.mp3`): even index -> `bf_emma`, odd index -> `bm_george`

Model and HuggingFace caches are kept strictly outside the git repository in
`~/.cache/ielts8-kokoro` (override with `--cache-dir`).
"""

from __future__ import annotations

import argparse
import concurrent.futures
import json
import math
import multiprocessing as mp
import os
import re
import shutil
import subprocess
import sys
import tempfile
import time
import warnings
from dataclasses import dataclass
from pathlib import Path
from typing import TYPE_CHECKING, Iterable

if TYPE_CHECKING:
    import numpy as np

# Configure cache & Apple Silicon MPS fallback BEFORE importing torch/kokoro/huggingface_hub.
DEFAULT_CACHE_DIR = Path.home() / ".cache" / "ielts8-kokoro"
os.environ.setdefault("HF_HOME", str(DEFAULT_CACHE_DIR / "hf"))
os.environ.setdefault("PYTORCH_ENABLE_MPS_FALLBACK", "1")
os.environ.setdefault("HF_HUB_DISABLE_TELEMETRY", "1")

IELTS8_SRC_DIR = Path(__file__).resolve().parents[1]
REPO_ROOT = IELTS8_SRC_DIR.parent
VOCAB_BATCH_A = IELTS8_SRC_DIR / "src" / "data" / "vocabBatchA.ts"
VOCAB_BATCH_B = IELTS8_SRC_DIR / "src" / "data" / "vocabBatchB.ts"
VOCAB_HARVESTED = IELTS8_SRC_DIR / "src" / "data" / "vocabHarvested.ts"
DEFAULT_OUTPUT_DIR = IELTS8_SRC_DIR / "public" / "audio" / "en-GB"

KOKORO_REPO_ID = "hexgrad/Kokoro-82M"
KOKORO_LANG_CODE = "b"  # British English (Misaki en-GB)
VOICE_WORD = "bf_emma"
VOICE_EXAMPLE_EVEN = "bf_emma"
VOICE_EXAMPLE_ODD = "bm_george"

SAMPLE_RATE = 24000
MP3_BITRATE = "48k"
TARGET_LUFS = -16.0
TARGET_TP_DB = -1.5
TARGET_LRA = 11.0
LIMITER_LINEAR = 10.0 ** (TARGET_TP_DB / 20.0)  # ~0.8414 (-1.5 dBFS)
MIN_CLIP_DURATION_SEC = 0.30

FFMPEG_CANDIDATES = ("/opt/homebrew/bin/ffmpeg", "ffmpeg")


@dataclass(frozen=True)
class VocabItem:
    index: int  # Global deterministic index across VOCAB_BATCH_A + VOCAB_BATCH_B + VOCAB_HARVESTED
    id: str
    word: str
    example_sentence: str

    @property
    def word_voice(self) -> str:
        return VOICE_WORD

    @property
    def example_voice(self) -> str:
        return VOICE_EXAMPLE_EVEN if self.index % 2 == 0 else VOICE_EXAMPLE_ODD


def find_ffmpeg() -> str:
    for candidate in FFMPEG_CANDIDATES:
        resolved = shutil.which(candidate) if not Path(candidate).is_absolute() else candidate
        if resolved and Path(resolved).exists():
            return resolved
    raise FileNotFoundError(
        "ffmpeg not found (checked /opt/homebrew/bin/ffmpeg and PATH)."
    )


def _unescape_js_string(raw: str) -> str:
    return (
        raw.replace("\\'", "'")
        .replace('\\"', '"')
        .replace("\\n", " ")
        .replace("\\t", " ")
        .replace("\\\\", "\\")
    )


def normalize_for_tts(text: str) -> str:
    """Normalize typographic punctuation so Misaki en-GB handles possessives/contractions cleanly.

    Without normalizing U+2019 (’) to ASCII apostrophe ('), Misaki treats tokens like
    "charity’s" or "nine o’clock" as quote-delimited fragments instead of English possessives.
    """
    normalized = (
        text.replace("\u2019", "'")
        .replace("\u2018", "'")
        .replace("\u201c", '"')
        .replace("\u201d", '"')
        .replace("\u00a0", " ")
    )
    return " ".join(normalized.split())


def _extract_array_object_blocks(content: str) -> list[str]:
    """Extract top-level `{ ... }` entry blocks from an exported VOCAB_* array literal."""
    match = re.search(r"export\s+const\s+VOCAB_\w+\b[^=]*=\s*\[", content)
    if not match:
        return []

    blocks: list[str] = []
    i = match.end()
    n = len(content)
    in_quote: str | None = None
    in_line_comment = False
    in_block_comment = False
    escaped = False
    brace_depth = 0
    bracket_depth = 1
    block_start: int | None = None

    while i < n:
        ch = content[i]
        nxt = content[i + 1] if i + 1 < n else ""

        if in_line_comment:
            if ch == "\n":
                in_line_comment = False
            i += 1
            continue

        if in_block_comment:
            if ch == "*" and nxt == "/":
                in_block_comment = False
                i += 2
                continue
            i += 1
            continue

        if in_quote is not None:
            if escaped:
                escaped = False
            elif ch == "\\":
                escaped = True
            elif ch == in_quote:
                in_quote = None
            i += 1
            continue

        if ch == "/" and nxt == "/":
            in_line_comment = True
            i += 2
            continue
        if ch == "/" and nxt == "*":
            in_block_comment = True
            i += 2
            continue
        if ch in ("'", '"', "`"):
            in_quote = ch
            i += 1
            continue

        if ch == "{":
            if brace_depth == 0 and bracket_depth == 1:
                block_start = i
            brace_depth += 1
        elif ch == "}":
            brace_depth -= 1
            if brace_depth == 0 and bracket_depth == 1 and block_start is not None:
                blocks.append(content[block_start : i + 1])
                block_start = None
        elif ch == "[":
            bracket_depth += 1
        elif ch == "]":
            bracket_depth -= 1
            if bracket_depth == 0:
                break

        i += 1

    return blocks


def _parse_vocab_batch(ts_path: Path, start_index: int) -> list[VocabItem]:
    """Read-only parse of VocabEntry objects from a TypeScript batch file."""
    content = ts_path.read_text(encoding="utf-8")
    blocks = _extract_array_object_blocks(content)
    items: list[VocabItem] = []

    id_re = re.compile(
        r"""^\s*["']?id["']?\s*:\s*(?:'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)")""",
        re.MULTILINE,
    )
    word_re = re.compile(
        r"""^\s*["']?word["']?\s*:\s*(?:'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)")""",
        re.MULTILINE,
    )
    ex_re = re.compile(
        r"""^\s*["']?exampleSentence["']?\s*:\s*(?:'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)")""",
        re.MULTILINE,
    )

    for offset, block in enumerate(blocks):
        m_id = id_re.search(block)
        m_word = word_re.search(block)
        m_ex = ex_re.search(block)
        if m_id and m_word and m_ex:
            id_raw = m_id.group(1) if m_id.group(1) is not None else m_id.group(2)
            word_raw = m_word.group(1) if m_word.group(1) is not None else m_word.group(2)
            ex_raw = m_ex.group(1) if m_ex.group(1) is not None else m_ex.group(2)
            item_id = _unescape_js_string(id_raw)
            word = _unescape_js_string(word_raw)
            example_sentence = _unescape_js_string(ex_raw)
        else:
            try:
                parsed = json.loads(block)
                item_id = str(parsed["id"])
                word = str(parsed["word"])
                example_sentence = str(parsed["exampleSentence"])
            except Exception as exc:
                raise ValueError(
                    f"Failed to parse VocabEntry #{offset} in {ts_path}: {block[:160]!r}"
                ) from exc
        items.append(
            VocabItem(
                index=start_index + offset,
                id=item_id,
                word=word,
                example_sentence=example_sentence,
            )
        )
    return items


def load_vocab_catalog() -> list[VocabItem]:
    """Read-only load of all vocab items in exact VOCAB_LIST order (core 0..299 + harvested 300+)."""
    batch_a = _parse_vocab_batch(VOCAB_BATCH_A, start_index=0)
    batch_b = _parse_vocab_batch(VOCAB_BATCH_B, start_index=len(batch_a))
    core_count = len(batch_a) + len(batch_b)
    harvested = (
        _parse_vocab_batch(VOCAB_HARVESTED, start_index=core_count)
        if VOCAB_HARVESTED.exists()
        else []
    )
    catalog = batch_a + batch_b + harvested
    ids = [item.id for item in catalog]
    if len(ids) != len(set(ids)):
        raise ValueError("Duplicate vocab IDs detected in catalog")
    if len(catalog) < 300:
        raise ValueError(f"Expected at least 300 vocab items, found {len(catalog)}")
    return catalog


def trim_and_polish_waveform(
    audio: np.ndarray,
    sr: int = SAMPLE_RATE,
    abs_thresh_db: float = -42.0,
    rel_thresh_db: float = -40.0,
    lead_pad_ms: float = 35.0,
    trail_pad_ms: float = 45.0,
    fade_in_ms: float = 5.0,
    fade_out_ms: float = 10.0,
) -> np.ndarray:
    """Trim excess leading/trailing silence from Kokoro output without clipping consonants."""
    import numpy as np

    wav = np.asarray(audio, dtype=np.float32).reshape(-1)
    if wav.size == 0:
        raise ValueError("Kokoro returned an empty waveform")

    peak = float(np.max(np.abs(wav)))
    if peak < 1e-5:
        raise ValueError(f"Kokoro returned near-silent waveform (peak={peak:.2e})")

    # Remove any tiny DC offset before trimming/encoding.
    wav = wav - float(np.mean(wav))
    peak = float(np.max(np.abs(wav)))

    abs_thresh = 10.0 ** (abs_thresh_db / 20.0)
    rel_thresh = peak * (10.0 ** (rel_thresh_db / 20.0))
    thresh = min(abs_thresh, rel_thresh)

    active = np.where(np.abs(wav) > thresh)[0]
    if active.size > 0:
        lead = int(sr * lead_pad_ms / 1000.0)
        trail = int(sr * trail_pad_ms / 1000.0)
        start = max(0, int(active[0]) - lead)
        end = min(wav.size, int(active[-1]) + 1 + trail)
        wav = wav[start:end].copy()

    # Smooth micro-fades to guarantee zero boundary clicks.
    fade_in = min(int(sr * fade_in_ms / 1000.0), wav.size // 4)
    fade_out = min(int(sr * fade_out_ms / 1000.0), wav.size // 4)
    if fade_in > 1:
        ramp = 0.5 * (1.0 - np.cos(np.linspace(0.0, math.pi, fade_in, dtype=np.float32)))
        wav[:fade_in] *= ramp
    if fade_out > 1:
        ramp = 0.5 * (1.0 + np.cos(np.linspace(0.0, math.pi, fade_out, dtype=np.float32)))
        wav[-fade_out:] *= ramp

    # Guarantee minimum clip duration (> 0.25s QA threshold) by symmetric zero-padding if ever needed.
    min_samples = int(sr * MIN_CLIP_DURATION_SEC)
    if wav.size < min_samples:
        deficit = min_samples - wav.size
        left = deficit // 2
        right = deficit - left
        wav = np.pad(wav, (left, right), mode="constant")

    return np.ascontiguousarray(wav, dtype=np.float32)


def _measure_loudnorm(ffmpeg_bin: str, pcm_bytes: bytes) -> dict[str, float] | None:
    """Run FFmpeg loudnorm Pass 1 in-memory via stdin pipe and parse JSON metrics."""
    cmd = [
        ffmpeg_bin,
        "-hide_banner",
        "-nostats",
        "-f",
        "f32le",
        "-ar",
        str(SAMPLE_RATE),
        "-ac",
        "1",
        "-i",
        "pipe:0",
        "-af",
        f"loudnorm=I={TARGET_LUFS}:TP={TARGET_TP_DB}:LRA={TARGET_LRA}:print_format=json",
        "-f",
        "null",
        "-",
    ]
    proc = subprocess.run(
        cmd,
        input=pcm_bytes,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.PIPE,
        check=True,
    )
    stderr_text = proc.stderr.decode("utf-8", errors="replace")
    match = re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", stderr_text, re.DOTALL)
    if not match:
        return None
    raw = json.loads(match.group(0))
    parsed: dict[str, float] = {}
    for key in ("input_i", "input_tp", "input_lra", "input_thresh", "target_offset"):
        try:
            val = float(raw[key])
        except (KeyError, ValueError, TypeError):
            return None
        if not math.isfinite(val):
            return None
        parsed[key] = val
    if parsed["input_i"] <= -60.0:
        return None
    return parsed


def _active_rms_gain_db(wav: np.ndarray, target_rms_db: float = -18.0) -> float:
    """Fallback linear gain calculation based on active-speech RMS."""
    import numpy as np

    peak = float(np.max(np.abs(wav)))
    if peak < 1e-6:
        return 0.0
    mask = np.abs(wav) > peak * (10.0 ** (-35.0 / 20.0))
    active = wav[mask] if np.any(mask) else wav
    rms = float(np.sqrt(np.mean(active.astype(np.float64) ** 2)))
    if rms < 1e-6:
        return 0.0
    cur_db = 20.0 * math.log10(rms)
    return max(-12.0, min(18.0, target_rms_db - cur_db))


def encode_normalized_mp3(
    ffmpeg_bin: str,
    wav: np.ndarray,
    output_path: Path,
    tmp_dir: Path,
) -> None:
    """Loudness-normalize and encode float32 24 kHz mono PCM to 48 kbps 24 kHz mono MP3.

    - Clips >= 3.0s (example sentences): two-pass linear EBU R128 `loudnorm` (-16 LUFS, -1.5 dBTP).
    - Short clips < 3.0s (single words / short phrases): tile to >= 4.0s ONLY for EBU R128 Pass 1
      measurement so ITU-R BS.1770 gating never mismeasures short clips, then apply exact linear
      `volume` gain + `-1.5 dBTP` `alimiter` to the ORIGINAL untiled waveform in Pass 2.
    """
    duration_sec = wav.size / SAMPLE_RATE
    pcm_bytes = wav.tobytes()

    if duration_sec >= 3.0:
        stats = _measure_loudnorm(ffmpeg_bin, pcm_bytes)
        if stats is not None:
            af_chain = (
                f"highpass=f=60,"
                f"loudnorm=I={TARGET_LUFS}:TP={TARGET_TP_DB}:LRA={TARGET_LRA}:"
                f"measured_I={stats['input_i']:.2f}:"
                f"measured_LRA={stats['input_lra']:.2f}:"
                f"measured_TP={stats['input_tp']:.2f}:"
                f"measured_thresh={stats['input_thresh']:.2f}:"
                f"offset={stats['target_offset']:.2f}:"
                f"linear=true:print_format=summary"
            )
        else:
            gain_db = _active_rms_gain_db(wav)
            af_chain = (
                f"highpass=f=60,volume={gain_db:.2f}dB,"
                f"alimiter=limit={LIMITER_LINEAR:.4f}:attack=2:release=40:level=false"
            )
    else:
        # Short single-word / phrase clip: tile ONLY for EBU R128 loudness estimation.
        import numpy as np

        reps = max(2, int(math.ceil(4.0 / max(duration_sec, 0.1))))
        tiled = np.tile(wav, reps)
        stats = _measure_loudnorm(ffmpeg_bin, tiled.tobytes())
        if stats is not None:
            gain_db = max(-12.0, min(18.0, TARGET_LUFS - stats["input_i"]))
        else:
            gain_db = _active_rms_gain_db(wav)
        af_chain = (
            f"highpass=f=60,volume={gain_db:.2f}dB,"
            f"alimiter=limit={LIMITER_LINEAR:.4f}:attack=2:release=40:level=false"
        )

    tmp_mp3 = tmp_dir / f"{output_path.stem}.{os.getpid()}.mp3"
    cmd = [
        ffmpeg_bin,
        "-hide_banner",
        "-loglevel",
        "error",
        "-y",
        "-f",
        "f32le",
        "-ar",
        str(SAMPLE_RATE),
        "-ac",
        "1",
        "-i",
        "pipe:0",
        "-af",
        af_chain,
        "-ac",
        "1",
        "-ar",
        str(SAMPLE_RATE),
        "-c:a",
        "libmp3lame",
        "-b:a",
        MP3_BITRATE,
        "-compression_level",
        "2",
        "-map_metadata",
        "-1",
        "-id3v2_version",
        "0",
        str(tmp_mp3),
    ]
    subprocess.run(cmd, input=pcm_bytes, check=True)
    output_path.parent.mkdir(parents=True, exist_ok=True)
    shutil.move(str(tmp_mp3), str(output_path))


def _synthesize_text(pipe, text: str, voice: str, speed: float) -> np.ndarray:
    import numpy as np

    chunks: list[np.ndarray] = []
    for _, _, audio in pipe(normalize_for_tts(text), voice=voice, speed=speed):
        if audio is None:
            continue
        arr = audio.detach().cpu().numpy() if hasattr(audio, "detach") else np.asarray(audio)
        chunks.append(np.asarray(arr, dtype=np.float32).reshape(-1))
    if not chunks:
        raise RuntimeError(f"Kokoro produced no audio chunks for text={text!r}, voice={voice!r}")
    return np.concatenate(chunks)


def _worker_process_shard(config: dict) -> list[dict]:
    """Synthesize and encode a shard of VocabItems inside one isolated worker process."""
    cache_dir = Path(config["cache_dir"])
    os.environ["HF_HOME"] = str(cache_dir / "hf")
    os.environ["PYTORCH_ENABLE_MPS_FALLBACK"] = "1"
    os.environ["HF_HUB_DISABLE_TELEMETRY"] = "1"

    warnings.filterwarnings("ignore", category=FutureWarning)
    warnings.filterwarnings("ignore", category=UserWarning, module="torch")

    import torch
    from kokoro import KPipeline

    device = config["device"]
    if device == "cpu":
        torch.set_num_threads(config["cpu_threads"])

    ffmpeg_bin = config["ffmpeg_bin"]
    output_dir = Path(config["output_dir"])
    word_speed = float(config["word_speed"])
    example_speed = float(config["example_speed"])
    overwrite = bool(config["overwrite"])
    worker_id = int(config.get("worker_id", 0))
    items: list[VocabItem] = config["items"]

    pipe = KPipeline(lang_code=KOKORO_LANG_CODE, repo_id=KOKORO_REPO_ID, device=device)
    # Preload both British RP voice packs once per worker.
    pipe.load_voice(VOICE_EXAMPLE_EVEN)
    pipe.load_voice(VOICE_EXAMPLE_ODD)

    results: list[dict] = []
    t_worker = time.time()
    with tempfile.TemporaryDirectory(prefix="ielts8_kokoro_") as tmp_dir_str:
        tmp_dir = Path(tmp_dir_str)
        for pos, item in enumerate(items, start=1):
            word_mp3 = output_dir / f"{item.id}-w.mp3"
            ex_mp3 = output_dir / f"{item.id}-ex.mp3"

            w_generated = False
            ex_generated = False

            if overwrite or not (word_mp3.exists() and word_mp3.stat().st_size > 0):
                raw_w = _synthesize_text(pipe, item.word, item.word_voice, word_speed)
                wav_w = trim_and_polish_waveform(raw_w)
                encode_normalized_mp3(ffmpeg_bin, wav_w, word_mp3, tmp_dir)
                w_generated = True

            if overwrite or not (ex_mp3.exists() and ex_mp3.stat().st_size > 0):
                raw_ex = _synthesize_text(
                    pipe, item.example_sentence, item.example_voice, example_speed
                )
                wav_ex = trim_and_polish_waveform(raw_ex)
                encode_normalized_mp3(ffmpeg_bin, wav_ex, ex_mp3, tmp_dir)
                ex_generated = True

            results.append(
                {
                    "index": item.index,
                    "id": item.id,
                    "word": item.word,
                    "word_voice": item.word_voice,
                    "example_voice": item.example_voice,
                    "word_bytes": word_mp3.stat().st_size,
                    "ex_bytes": ex_mp3.stat().st_size,
                    "w_generated": w_generated,
                    "ex_generated": ex_generated,
                }
            )
            if pos % 15 == 0 or pos == len(items):
                print(
                    f"[ielts8-audio][w{worker_id}] {pos}/{len(items)} entries "
                    f"({pos * 2} clips) in {time.time() - t_worker:.1f}s (last={item.id})",
                    flush=True,
                )
    return results


def _ensure_model_cached(cache_dir: Path) -> None:
    """Pre-download Kokoro-82M weights & British voices once before spawning workers."""
    os.environ["HF_HOME"] = str(cache_dir / "hf")
    os.environ["HF_HUB_DISABLE_TELEMETRY"] = "1"
    warnings.filterwarnings("ignore", category=FutureWarning)
    warnings.filterwarnings("ignore", category=UserWarning, module="torch")
    from kokoro import KPipeline

    pipe = KPipeline(lang_code=KOKORO_LANG_CODE, repo_id=KOKORO_REPO_ID, device="cpu")
    pipe.load_voice(VOICE_EXAMPLE_EVEN)
    pipe.load_voice(VOICE_EXAMPLE_ODD)
    del pipe


def _parse_only_ids(raw_values: list[str] | None) -> set[str] | None:
    if not raw_values:
        return None
    ids: set[str] = set()
    for val in raw_values:
        for token in val.split(","):
            tok = token.strip()
            if tok:
                ids.add(tok)
    return ids or None


def _select_items(
    catalog: list[VocabItem],
    only_ids: set[str] | None,
    limit: int | None,
) -> list[VocabItem]:
    selected = catalog
    if only_ids is not None:
        known = {item.id for item in catalog}
        unknown = sorted(only_ids - known)
        if unknown:
            raise ValueError(f"Unknown vocab IDs in --only-ids: {', '.join(unknown)}")
        selected = [item for item in selected if item.id in only_ids]
    if limit is not None:
        if limit < 1:
            raise ValueError("--limit must be >= 1")
        selected = selected[:limit]
    return selected


def _shard_round_robin(items: list[VocabItem], n_shards: int) -> list[list[VocabItem]]:
    shards: list[list[VocabItem]] = [[] for _ in range(n_shards)]
    for i, item in enumerate(items):
        shards[i % n_shards].append(item)
    return [s for s in shards if s]


def _has_valid_mp3(path: Path) -> bool:
    return path.exists() and path.stat().st_size > 0


def _find_missing_items(items: list[VocabItem], output_dir: Path) -> list[VocabItem]:
    return [
        it
        for it in items
        if not (
            _has_valid_mp3(output_dir / f"{it.id}-w.mp3")
            and _has_valid_mp3(output_dir / f"{it.id}-ex.mp3")
        )
    ]


def build_arg_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        description="Generate British RP (en-GB) Kokoro-82M MP3 clips for IELTS 8.0 core + harvested vocab."
    )
    parser.add_argument(
        "--output-dir",
        type=Path,
        default=DEFAULT_OUTPUT_DIR,
        help=f"Output directory for MP3 files (default: {DEFAULT_OUTPUT_DIR})",
    )
    parser.add_argument(
        "--cache-dir",
        type=Path,
        default=DEFAULT_CACHE_DIR,
        help=f"External cache directory for Kokoro/HF weights (default: {DEFAULT_CACHE_DIR})",
    )
    parser.add_argument(
        "--limit",
        type=int,
        default=None,
        help="Only process the first N vocab items in catalog order (or first N missing with --only-missing).",
    )
    parser.add_argument(
        "--only-ids",
        nargs="+",
        default=None,
        help="Only process specific vocab IDs (space or comma separated, e.g. v001,v006,v018).",
    )
    mode_group = parser.add_mutually_exclusive_group()
    mode_group.add_argument(
        "--only-missing",
        action="store_true",
        help="Only select and synthesize entries missing {id}-w.mp3 or {id}-ex.mp3 (fast-exits before loading torch/kokoro if 0 missing).",
    )
    mode_group.add_argument(
        "--skip-existing",
        action="store_true",
        help="Skip MP3 files that already exist and are non-empty (default behavior).",
    )
    mode_group.add_argument(
        "--overwrite",
        action="store_true",
        help="Regenerate and overwrite existing MP3 files.",
    )
    parser.add_argument(
        "--word-speed",
        type=float,
        default=1.00,
        help="Kokoro speaking speed for single words/phrases (default: 1.00).",
    )
    parser.add_argument(
        "--example-speed",
        type=float,
        default=1.24,
        help="Kokoro speaking speed for example sentences (~148 WPM British RP, default: 1.24).",
    )
    parser.add_argument(
        "--device",
        choices=("auto", "cpu", "mps"),
        default="auto",
        help="PyTorch inference device (default: auto; cpu for multi-worker, mps for single-worker on Apple Silicon).",
    )
    parser.add_argument(
        "--workers",
        type=int,
        default=0,
        help="Number of parallel synthesis worker processes (0 = auto: 4 on CPU for large batches, 1 for small runs/MPS).",
    )
    return parser


def main(argv: Iterable[str] | None = None) -> int:
    parser = build_arg_parser()
    args = parser.parse_args(list(argv) if argv is not None else None)

    catalog = load_vocab_catalog()
    only_ids = _parse_only_ids(args.only_ids)

    output_dir = args.output_dir.resolve()
    cache_dir = args.cache_dir.expanduser().resolve()

    # Guard against accidentally placing cache inside the git repo.
    try:
        cache_dir.relative_to(REPO_ROOT)
    except ValueError:
        pass
    else:
        raise ValueError(
            f"--cache-dir ({cache_dir}) must live outside the git repository ({REPO_ROOT})"
        )

    overwrite = bool(args.overwrite)
    only_missing = bool(args.only_missing)

    # Check which items actually need work BEFORE importing torch / kokoro / numpy.
    if only_missing:
        items = _select_items(catalog, only_ids=only_ids, limit=None)
        pending_items = _find_missing_items(items, output_dir)
        if args.limit is not None:
            if args.limit < 1:
                raise ValueError("--limit must be >= 1")
            pending_items = pending_items[: args.limit]
    else:
        items = _select_items(catalog, only_ids=only_ids, limit=args.limit)
        pending_items = items if overwrite else _find_missing_items(items, output_dir)

    if not pending_items:
        print(
            f"[ielts8-audio] All {len(items) * 2} requested MP3s already exist "
            f"({len(items)} entries, 0 missing); nothing to do (use --overwrite to regenerate).",
            flush=True,
        )
        return 0

    ffmpeg_bin = find_ffmpeg()
    output_dir.mkdir(parents=True, exist_ok=True)
    cache_dir.mkdir(parents=True, exist_ok=True)

    # Decide workers & device based on actual pending work.
    import torch

    work_count = len(pending_items)
    mps_available = bool(torch.backends.mps.is_available())
    if args.device == "mps":
        device = "mps"
        workers = 1
    elif args.device == "cpu":
        device = "cpu"
        workers = args.workers if args.workers > 0 else min(4, max(1, work_count))
    else:
        # auto
        if args.workers == 1 and mps_available:
            device = "mps"
            workers = 1
        elif work_count <= 8 and mps_available and args.workers == 0:
            device = "mps"
            workers = 1
        else:
            device = "cpu"
            workers = args.workers if args.workers > 0 else min(4, max(1, (os.cpu_count() or 4) // 2))

    workers = max(1, min(workers, work_count))
    cpu_threads = max(1, (os.cpu_count() or 4) // workers) if device == "cpu" else 4

    print(
        f"[ielts8-audio] Kokoro-82M ({KOKORO_REPO_ID}, lang='{KOKORO_LANG_CODE}') | "
        f"pending={work_count}/{len(items)} ({work_count * 2} target MP3s) | "
        f"device={device} workers={workers} | "
        f"speed=(word={args.word_speed:.2f}, ex={args.example_speed:.2f}) | "
        f"only_missing={only_missing} overwrite={overwrite} | out={output_dir} | cache={cache_dir}",
        flush=True,
    )

    t0 = time.time()

    if workers > 1:
        # Ensure HuggingFace weights & voices are cached before spawning workers.
        _ensure_model_cached(cache_dir)

    shards = _shard_round_robin(pending_items, workers)
    shard_configs = [
        {
            "worker_id": idx + 1,
            "cache_dir": str(cache_dir),
            "device": device,
            "cpu_threads": cpu_threads,
            "ffmpeg_bin": ffmpeg_bin,
            "output_dir": str(output_dir),
            "word_speed": args.word_speed,
            "example_speed": args.example_speed,
            "overwrite": overwrite,
            "items": shard,
        }
        for idx, shard in enumerate(shards)
    ]

    all_results: list[dict] = []
    if workers == 1:
        all_results = _worker_process_shard(shard_configs[0])
    else:
        ctx = mp.get_context("spawn")
        with concurrent.futures.ProcessPoolExecutor(max_workers=workers, mp_context=ctx) as pool:
            futures = [pool.submit(_worker_process_shard, cfg) for cfg in shard_configs]
            for fut in concurrent.futures.as_completed(futures):
                shard_res = fut.result()
                all_results.extend(shard_res)
                print(
                    f"[ielts8-audio] Progress: {len(all_results)}/{len(pending_items)} entries "
                    f"({len(all_results) * 2}/{len(pending_items) * 2} clips) in {time.time() - t0:.1f}s",
                    flush=True,
                )

    all_results.sort(key=lambda r: r["index"])
    elapsed = time.time() - t0
    gen_clips = sum(int(r["w_generated"]) + int(r["ex_generated"]) for r in all_results)
    word_bytes = sum(r["word_bytes"] for r in all_results)
    ex_bytes = sum(r["ex_bytes"] for r in all_results)
    batch_bytes = word_bytes + ex_bytes

    print(
        f"[ielts8-audio] Finished {len(all_results)} entries ({gen_clips} clips generated) "
        f"in {elapsed:.1f}s | batch_size={batch_bytes:,} bytes ({batch_bytes / 1e6:.2f} MB / "
        f"{batch_bytes / (1024 * 1024):.2f} MiB)",
        flush=True,
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
