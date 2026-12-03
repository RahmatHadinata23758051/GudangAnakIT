#!/usr/bin/env python3
"""
Audit curriculum topic coverage and content quality of Understanding C chapters
against upstream/manifest.json syllabus topics.
Generates docs/CONTENT_COVERAGE.md and checks for missing chapters, missing
syllabus section coverage, placeholders, stiff 'Anda' phrasing, and MDX syntax pitfalls.
"""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MANIFEST_PATH = ROOT / "upstream" / "manifest.json"
CHAPTERS_DIR = ROOT / "src" / "content" / "chapters"
FUNDAMENTALS_DIR = ROOT / "src" / "content" / "fundamentals"
COVERAGE_MD_PATH = ROOT / "docs" / "CONTENT_COVERAGE.md"

PLACEHOLDER_PATTERNS = [
    r"\bTODO\b",
    r"\bTBD\b",
    r"\bFIXME\b",
    r"placeholder",
    r"akan segera hadir",
    r"coming soon",
    r"lorem ipsum",
]


def parse_frontmatter(text: str) -> dict[str, str]:
    m = re.match(r"^---\r?\n(.*?)\r?\n---", text, re.S)
    if not m:
        return {}
    fm: dict[str, str] = {}
    for line in m.group(1).splitlines():
        if ":" in line and not line.startswith(" ") and not line.startswith("-"):
            k, v = line.split(":", 1)
            fm[k.strip()] = v.strip().strip('"').strip("'")
    return fm


def find_chapter_files() -> dict[str, Path]:
    mapping: dict[str, Path] = {}
    for directory in (FUNDAMENTALS_DIR, CHAPTERS_DIR):
        if not directory.exists():
            continue
        for p in sorted(directory.glob("*.mdx")) + sorted(directory.glob("*.md")):
            fm = parse_frontmatter(p.read_text(encoding="utf-8"))
            cid = fm.get("chapterId")
            if cid:
                mapping[cid] = p
    return mapping


def audit() -> int:
    manifest = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
    chapter_files = find_chapter_files()

    lines: list[str] = [
        "# CONTENT_COVERAGE.md — Audit Cakupan Kurikulum & Kualitas Konten",
        "",
        f"- **Referensi Silabus**: {manifest['upstream']['repository']} (`{manifest['upstream']['commit'][:12]}`)",
        f"- **Versi Referensi**: {manifest['upstream']['version']}",
        f"- **Model Penulisan**: 100% Orisinal Berbahasa Indonesia (kode contoh C *public domain*)",
        "",
        "## Status Keseluruhan",
        "",
        "| ID | Bab / Topik Silabus | Status | File Konten | Topik Silabus | Blok Materi Inti | Kode | Temuan |",
        "|---|---|---|---|---:|---:|---:|---|",
    ]

    # Bab 0 row
    ch00_path = chapter_files.get("ch00")
    ch00_status = "Pending"
    ch00_notes = "Belum dibuat"
    if ch00_path:
        ch00_text = ch00_path.read_text(encoding="utf-8")
        ch00_fm = parse_frontmatter(ch00_text)
        ch00_status = ch00_fm.get("coverageStatus", "Pending")
        ch00_findings: list[str] = []
        for pat in PLACEHOLDER_PATTERNS:
            if re.search(pat, ch00_text, re.I):
                ch00_findings.append(f"placeholder:{pat}")
        if re.search(r"\bAnda\b", ch00_text):
            ch00_findings.append("formal-Anda")
        ch00_notes = ", ".join(ch00_findings) if ch00_findings else "OK (Orisinal)"
    lines.append(
        f"| `ch00` | Bab 0: Dasar-Dasar Komputer (Orisinal) | `{ch00_status}` | "
        f"`{ch00_path.relative_to(ROOT).as_posix() if ch00_path else '-'}` | - | - | - | {ch00_notes} |"
    )

    incomplete_count = 0 if ch00_status in ("Complete", "Technically validated", "Reviewed") else 1
    errors: list[str] = []

    for ch in manifest["chapters"]:
        cid = ch["chapter_id"]
        cpath = chapter_files.get(cid)
        counts = ch["counts"]
        if not cpath:
            incomplete_count += 1
            lines.append(
                f"| `{cid}` | {ch['source_title']} (`{Path(ch['source_file']).name}`) | `Pending` | `-` | "
                f"0/{counts['sections']} | 0 | 0 | File bab belum dibuat |"
            )
            continue

        text = cpath.read_text(encoding="utf-8")
        fm = parse_frontmatter(text)
        status = fm.get("coverageStatus", "Pending")

        # Syllabus section coverage via sourceRef="chXX-sYY" or explicit chXX-sYY anchor
        mapped_secs = set(re.findall(r"(ch\d{2}-s\d+)", text))
        sec_ok = sum(1 for s in ch["sections"] if s["id"] in mapped_secs)
        tb_blocks = re.findall(r"<TextbookLayer[^>]*>(.*?)</TextbookLayer>", text, re.S)
        code_fences = len(re.findall(r"```[a-zA-Z0-9_-]*\r?\n", text))

        findings: list[str] = []
        for pat in PLACEHOLDER_PATTERNS:
            if re.search(pat, text, re.I):
                findings.append(f"placeholder:{pat}")
        if status != "Complete":
            incomplete_count += 1
        if sec_ok < counts["sections"]:
            findings.append(f"sec:{sec_ok}/{counts['sections']}")
        if len(tb_blocks) == 0:
            findings.append("missing-TextbookLayer")
        if re.search(r"\bAnda\b", text):
            findings.append("formal-Anda")
        if re.search(r"^#{1,6}\s+.*\{#[a-zA-Z0-9_-]+\}\s*$", text, re.M):
            findings.append("pandoc-heading-anchor")
        if re.search(r'^\s*[a-zA-Z_][\w-]*="[^"]*\\"', text, re.M):
            findings.append("jsx-escaped-quote")

        if status in ("Complete", "Technically validated") and findings:
            errors.append(f"{cid}: status={status} tetapi ada temuan: {', '.join(findings)}")

        note = ", ".join(findings) if findings else "Lengkap 100%"
        rel = cpath.relative_to(ROOT).as_posix()
        lines.append(
            f"| `{cid}` | {ch['source_title']} | `{status}` | `{rel}` | "
            f"{sec_ok}/{counts['sections']} | {len(tb_blocks)} | {code_fences} | {note} |"
        )

    lines.extend(
        [
            "",
            f"**Ringkasan Audit**: `{42 - incomplete_count}/42` bab berstatus siap/lengkap.",
        ]
    )
    COVERAGE_MD_PATH.write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(f"Updated {COVERAGE_MD_PATH} (incomplete chapters: {incomplete_count}/42)")
    if errors:
        print("ERRORS:")
        for e in errors:
            print(" -", e)
        return 1
    if "--strict" in sys.argv and incomplete_count > 0:
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(audit())
