#!/usr/bin/env python3
"""
Audit upstream/bgc/src/bgc_part_*.md and generate upstream/manifest.json.
Extracts chapters, sections, paragraphs, code blocks, tables, footnotes,
footnote-links, and source line ranges for 100% structural traceability.
"""

from __future__ import annotations

import glob
import hashlib
import json
import os
import re
import subprocess
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent.parent
UPSTREAM_DIR = ROOT / "upstream" / "bgc"
SRC_DIR = UPSTREAM_DIR / "src"
OUT_MANIFEST = ROOT / "upstream" / "manifest.json"


def get_git_info() -> dict[str, str]:
    try:
        commit = subprocess.check_output(
            ["git", "-C", str(UPSTREAM_DIR), "rev-parse", "HEAD"],
            text=True,
        ).strip()
        date = subprocess.check_output(
            ["git", "-C", str(UPSTREAM_DIR), "log", "-1", "--format=%ci"],
            text=True,
        ).strip()
    except Exception:
        commit = "unknown"
        date = "unknown"
    return {
        "repository": "https://github.com/beejjorgensen/bgc",
        "website": "https://beej.us/guide/bgc/html/",
        "commit": commit,
        "commit_date": date,
        "version": "v1.1.0, Copyright © November 24, 2026",
        "license": "CC BY-NC-ND 3.0 (with translation-in-entirety exception; C source code in public domain)",
    }


def strip_html_comments(lines: list[str]) -> list[tuple[int, str]]:
    """Return list of (1-based line_num, text) outside HTML <!-- ... --> comments."""
    result: list[tuple[int, str]] = []
    in_comment = False
    for idx, raw in enumerate(lines, start=1):
        line = raw
        if in_comment:
            if "-->" in line:
                line = line.split("-->", 1)[1]
                in_comment = False
            else:
                result.append((idx, ""))
                continue
        while "<!--" in line:
            before, rest = line.split("<!--", 1)
            if "-->" in rest:
                after = rest.split("-->", 1)[1]
                line = before + after
            else:
                line = before
                in_comment = True
                break
        result.append((idx, line))
    return result


def extract_balanced_brackets(text: str, start_idx: int) -> tuple[str, int]:
    """Given text[start_idx] == '[', extract balanced [...] content."""
    depth = 0
    i = start_idx
    while i < len(text):
        ch = text[i]
        if ch == "[":
            depth += 1
        elif ch == "]":
            depth -= 1
            if depth == 0:
                return text[start_idx + 1 : i], i + 1
        i += 1
    return text[start_idx + 1 :], len(text)


def clean_heading(raw: str) -> tuple[str, str | None]:
    m = re.search(r"\{#([^}]+)\}\s*$", raw)
    anchor = None
    title = raw.strip()
    if m:
        anchor = m.group(1)
        title = raw[: m.start()].strip()
    return title, anchor


def slugify(text: str) -> str:
    s = re.sub(r"`([^`]*)`", r"\1", text)
    s = re.sub(r"[^a-zA-Z0-9]+", "-", s.lower()).strip("-")
    return s or "section"


def strip_beej_directives(text: str) -> str:
    """Remove balanced Beej LaTeX index/hyphenation directives like [i[...]]< or [nh[...]]."""
    out: list[str] = []
    idx = 0
    n = len(text)
    while idx < n:
        matched = False
        for prefix in ("[nh[", "[is[", "[i["):
            if text.startswith(prefix, idx):
                # extract balanced from outer '[' at idx
                _, next_pos = extract_balanced_brackets(text, idx)
                if next_pos < n and text[next_pos] in ("<", ">", "T"):
                    next_pos += 1
                idx = next_pos
                matched = True
                break
        if not matched:
            out.append(text[idx])
            idx += 1
    return "".join(out).replace("[[pagebreak]]", "").strip()


def parse_file(path: Path, chapter_num: int) -> dict[str, Any]:
    raw_text = path.read_text(encoding="utf-8")
    raw_lines = raw_text.splitlines()
    clean_lines = strip_html_comments(raw_lines)

    part_name = path.name
    chapter_id = f"ch{chapter_num:02d}"

    sections: list[dict[str, Any]] = []
    paragraphs: list[dict[str, Any]] = []
    code_blocks: list[dict[str, Any]] = []
    tables: list[dict[str, Any]] = []
    footnotes: list[dict[str, Any]] = []
    references: list[dict[str, Any]] = []

    chapter_title = part_name
    chapter_anchor: str | None = None
    current_section_id = f"{chapter_id}-intro"

    i = 0
    n = len(clean_lines)
    para_buf: list[tuple[int, str]] = []
    p_count = 0
    c_count = 0
    t_count = 0
    fn_count = 0
    ref_count = 0

    def flush_para() -> None:
        nonlocal p_count, fn_count, ref_count
        if not para_buf:
            return
        start_line = para_buf[0][0]
        end_line = para_buf[-1][0]
        joined = " ".join(x[1].strip() for x in para_buf).strip()
        para_buf.clear()
        # Remove pure directives like [nh[...]] or [is[...]] or [i[...]] or [[pagebreak]]
        stripped_directives = strip_beej_directives(joined)
        if not stripped_directives:
            return

        p_count += 1
        pid = f"{chapter_id}-p{p_count:03d}"
        paragraphs.append(
            {
                "id": pid,
                "section_id": current_section_id,
                "line_start": start_line,
                "line_end": end_line,
                "sha256_prefix": hashlib.sha256(stripped_directives.encode("utf-8")).hexdigest()[:12],
                "preview": stripped_directives[:120],
            }
        )

        # Extract inline footnotes ^[ ... ]
        pos = 0
        while True:
            idx = joined.find("^[", pos)
            if idx == -1:
                break
            content, next_pos = extract_balanced_brackets(joined, idx + 1)
            fn_count += 1
            footnotes.append(
                {
                    "id": f"{chapter_id}-fn{fn_count:03d}",
                    "section_id": current_section_id,
                    "paragraph_id": pid,
                    "kind": "inline_footnote",
                    "line": start_line,
                    "text": content.strip(),
                }
            )
            pos = next_pos

        # Extract [fl[text|url]] and [flw[text|wiki]]
        for m in re.finditer(r"\[(flw?)\[([^|\]]+)\|([^\]]+)\]\]", joined):
            kind, label, target = m.group(1), m.group(2), m.group(3)
            ref_count += 1
            url = (
                f"https://en.wikipedia.org/wiki/{target}"
                if kind == "flw"
                else target
            )
            references.append(
                {
                    "id": f"{chapter_id}-ref{ref_count:03d}",
                    "section_id": current_section_id,
                    "paragraph_id": pid,
                    "kind": kind,
                    "label": label.strip(),
                    "url": url.strip(),
                }
            )

    while i < n:
        line_num, line = clean_lines[i]
        stripped = line.strip()

        # Code block fence
        if stripped.startswith("```"):
            flush_para()
            fence_start = line_num
            lang_info = stripped[3:].strip()
            code_lines: list[str] = []
            i += 1
            while i < n:
                ln, ltxt = clean_lines[i]
                if ltxt.strip().startswith("```"):
                    fence_end = ln
                    break
                code_lines.append(ltxt)
                i += 1
            else:
                fence_end = clean_lines[-1][0]
            c_count += 1
            code_body = "\n".join(code_lines)
            code_blocks.append(
                {
                    "id": f"{chapter_id}-code{c_count:03d}",
                    "section_id": current_section_id,
                    "line_start": fence_start,
                    "line_end": fence_end,
                    "lang": lang_info or "plain",
                    "lines": len(code_lines),
                    "sha256_prefix": hashlib.sha256(code_body.encode("utf-8")).hexdigest()[:12],
                }
            )
            i += 1
            continue

        # Headings
        hm = re.match(r"^(#{1,4})\s+(.+)$", stripped)
        if hm:
            flush_para()
            level = len(hm.group(1))
            title, anchor = clean_heading(hm.group(2))
            if level == 1:
                chapter_title = title
                chapter_anchor = anchor
                current_section_id = f"{chapter_id}-s00"
            else:
                sec_id = f"{chapter_id}-s{len(sections) + 1:02d}"
                current_section_id = sec_id
                sections.append(
                    {
                        "id": sec_id,
                        "level": level,
                        "title": title,
                        "anchor": anchor or slugify(title),
                        "line": line_num,
                    }
                )
            i += 1
            continue

        # Markdown table detection (header row followed by separator row |---|)
        if (
            stripped.startswith("|")
            and i + 1 < n
            and re.match(r"^\|[\s:|-]+\|?\s*$", clean_lines[i + 1][1].strip())
        ):
            flush_para()
            tbl_start = line_num
            tbl_rows: list[str] = [stripped]
            i += 1
            while i < n and clean_lines[i][1].strip().startswith("|"):
                tbl_rows.append(clean_lines[i][1].strip())
                i += 1
            tbl_end = clean_lines[i - 1][0]
            t_count += 1
            tables.append(
                {
                    "id": f"{chapter_id}-tbl{t_count:03d}",
                    "section_id": current_section_id,
                    "line_start": tbl_start,
                    "line_end": tbl_end,
                    "row_count": max(0, len(tbl_rows) - 2),
                }
            )
            continue

        # Blank line ends paragraph
        if not stripped:
            flush_para()
            i += 1
            continue

        para_buf.append((line_num, line))
        i += 1

    flush_para()

    return {
        "chapter_id": chapter_id,
        "chapter_number": chapter_num,
        "source_file": f"upstream/bgc/src/{part_name}",
        "source_title": chapter_title,
        "source_anchor": chapter_anchor or slugify(chapter_title),
        "line_count": len(raw_lines),
        "counts": {
            "sections": len(sections),
            "paragraphs": len(paragraphs),
            "code_blocks": len(code_blocks),
            "tables": len(tables),
            "footnotes": len(footnotes),
            "references": len(references),
        },
        "sections": sections,
        "paragraphs": paragraphs,
        "code_blocks": code_blocks,
        "tables": tables,
        "footnotes": footnotes,
        "references": references,
    }


def main() -> None:
    part_files = sorted(SRC_DIR.glob("bgc_part_*.md"))
    chapters = []
    totals = {
        "chapters": 0,
        "sections": 0,
        "paragraphs": 0,
        "code_blocks": 0,
        "tables": 0,
        "footnotes": 0,
        "references": 0,
    }
    for idx, p in enumerate(part_files, start=1):
        ch = parse_file(p, idx)
        chapters.append(ch)
        totals["chapters"] += 1
        for k in ("sections", "paragraphs", "code_blocks", "tables", "footnotes", "references"):
            totals[k] += ch["counts"][k]

    manifest = {
        "upstream": get_git_info(),
        "totals": totals,
        "chapters": chapters,
    }
    OUT_MANIFEST.write_text(json.dumps(manifest, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"Wrote {OUT_MANIFEST}")
    print("Totals:", json.dumps(totals, indent=2))


if __name__ == "__main__":
    main()
