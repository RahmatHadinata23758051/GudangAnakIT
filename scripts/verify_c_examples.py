#!/usr/bin/env python3
"""
Compile-test standalone C code snippets extracted from translated chapters or
upstream/bgc/source/examples using gcc to validate technical correctness.
"""

from __future__ import annotations

import glob
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
UPSTREAM_EXAMPLES = ROOT / "upstream" / "bgc" / "source" / "examples"


def test_upstream_examples(limit: int | None = None) -> tuple[int, int]:
    c_files = sorted(UPSTREAM_EXAMPLES.glob("*.c"))
    if limit is not None:
        c_files = c_files[:limit]

    passed = 0
    failed = 0
    with tempfile.TemporaryDirectory() as tmp:
        for cf in c_files:
            rel = cf.relative_to(ROOT).as_posix()
            proc = subprocess.run(
                [
                    "wsl",
                    "gcc",
                    "-std=c17",
                    "-Wall",
                    "-Wextra",
                    rel,
                    "-o",
                    f"/tmp/verify_{cf.stem}",
                    "-lm",
                ],
                cwd=str(ROOT),
                capture_output=True,
                text=True,
            )
            if proc.returncode == 0:
                passed += 1
            else:
                failed += 1
                print(f"FAIL {cf.name}: {proc.stderr.strip()[:200]}")
    print(f"C compilation check: {passed} passed, {failed} failed (total {passed + failed})")
    return passed, failed


if __name__ == "__main__":
    lim = int(sys.argv[1]) if len(sys.argv) > 1 else None
    _, fail = test_upstream_examples(lim)
    sys.exit(0 if fail == 0 else 1)
