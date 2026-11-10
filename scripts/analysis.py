#!/usr/bin/env python3
"""Compare lab and control gain scores from pixel-hills-tests.csv.

Prints descriptive statistics, a Shapiro-Wilk check, then Welch's t-test
or a Mann-Whitney U test, and Cohen's d (lab mean gain minus control mean gain).
"""

from __future__ import annotations

import sys
from pathlib import Path

import pandas as pd
from scipy import stats

ALPHA = 0.05


def cohens_d(lab: pd.Series, control: pd.Series) -> float | None:
    """Pooled Cohen's d. None when the combined sample does not vary."""
    n1 = len(lab)
    n2 = len(control)
    if n1 < 2 or n2 < 2:
        return None
    difference = float(lab.mean() - control.mean())
    pooled_num = (n1 - 1) * float(lab.var(ddof=1)) + (n2 - 1) * float(control.var(ddof=1))
    pooled = (pooled_num / (n1 + n2 - 2)) ** 0.5
    if pooled == 0:
        return 0.0 if difference == 0 else None
    return difference / pooled


def describe(frame: pd.DataFrame, group: str) -> None:
    arm = frame[frame["group"] == group]
    print(f"\n{group}")
    print(f"  students: {len(arm)}")
    for column in ("pre_score", "post_score", "gain"):
        values = pd.to_numeric(arm[column], errors="coerce").dropna()
        if values.empty:
            print(f"  {column}: n=0")
            continue
        if len(values) < 2:
            print(f"  {column}: n={len(values)} mean={values.mean():.3f} sd=not enough scores")
            continue
        print(f"  {column}: n={len(values)} mean={values.mean():.3f} sd={values.std(ddof=1):.3f}")


def main() -> int:
    if len(sys.argv) != 2:
        print("Usage: python scripts/analysis.py <folder-or-pixel-hills-tests.csv>", file=sys.stderr)
        return 1
    target = Path(sys.argv[1])
    csv_path = target / "pixel-hills-tests.csv" if target.is_dir() else target
    if not csv_path.is_file():
        print(f"Could not find {csv_path}", file=sys.stderr)
        return 1

    frame = pd.read_csv(csv_path)
    required = {"participant_id", "group", "pre_score", "post_score", "gain"}
    missing = sorted(required - set(frame.columns))
    if missing:
        print(f"The test file is missing columns: {', '.join(missing)}", file=sys.stderr)
        return 1

    print(f"File: {csv_path}")
    describe(frame, "lab")
    describe(frame, "control")

    gains = {
        group: pd.to_numeric(frame.loc[frame["group"] == group, "gain"], errors="coerce").dropna()
        for group in ("lab", "control")
    }
    print("\nNormality of gain scores (Shapiro-Wilk, alpha 0.05)")
    normal = True
    for group, values in gains.items():
        if len(values) < 3:
            normal = False
            print(f"  {group}: n={len(values)}, Shapiro-Wilk needs at least 3 scores")
            continue
        statistic, p_value = stats.shapiro(values)
        looks_normal = float(p_value) >= ALPHA
        normal = normal and looks_normal
        print(f"  {group}: W={statistic:.3f} p={p_value:.4f} normal={'yes' if looks_normal else 'no'}")

    lab = gains["lab"]
    control = gains["control"]
    if lab.empty or control.empty:
        print("\nBoth groups need at least one gain score before a comparison test.")
        return 0

    if normal:
        result = stats.ttest_ind(lab, control, equal_var=False)
        print("\nTest: Welch independent-samples t-test")
        print("  Used because both gain samples looked normal. Welch does not assume equal variances.")
        print(f"  t={result.statistic:.3f} p={result.pvalue:.4f}")
    else:
        result = stats.mannwhitneyu(lab, control, alternative="two-sided")
        print("\nTest: Mann-Whitney U")
        print("  Used because a gain sample was small or did not look normal.")
        print(f"  U={result.statistic:.3f} p={result.pvalue:.4f}")

    effect = cohens_d(lab, control)
    if effect is None:
        print("  Cohen's d: not defined for this sample")
    else:
        print(f"  Cohen's d (lab mean minus control mean)={effect:.3f}")
    print("\nThis describes the exported sample. It does not replace a check of the study design.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
