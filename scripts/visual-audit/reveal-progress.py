#!/usr/bin/env python3
"""Pinned or scrubbed reveal progress against scroll distance, for two recordings of the same scroll script.

Distance is measured from the moment the reveal section's top reaches the viewport top (sectionY == 0 on the way down),
so both sites are compared on the same reference point. Clip progress is read from the first inset() value
(the top inset: starts at the window and goes to 0 at full bleed).
"""
import json, re, sys

def clip_top(clip, h):
    if not clip:
        return None
    m = re.search(r"inset\(\s*([\d.]+)px", clip)
    if m:
        return float(m.group(1))
    m = re.search(r"inset\(\s*([\d.]+)%", clip)
    return float(m.group(1)) / 100 * h if m else None

def series(path):
    rows = json.load(open(path))["rows"]
    out = []
    for r in rows:
        if "sceneList" not in r or "sceneImg" not in r:
            continue
        sl = r["sceneList"]
        img = r["sceneImg"]
        out.append({"sy": r["scrollY"], "secY": sl[1], "secH": sl[3], "clip": img[6] if len(img) > 6 else "", "stageY": (r.get("sceneStage") or [0, None])[1]})
    return out

def start_of_pin(rows):
    # scrollY at which the section top first reaches 0 on the way down.
    for r in rows:
        if r["secY"] <= 0:
            return r["sy"] - r["secY"]
    return None

for path in sys.argv[1:]:
    rows = series(path)
    if not rows:
        print(path, "no reveal rows")
        continue
    base = start_of_pin(rows)
    print(f"{path}: {len(rows)} rows, section top reaches viewport top at scrollY {base:.0f}")
    print("  offset px  section-h  clip-top(px)  stageY")
    for off in [-200, 0, 50, 100, 250, 500, 750, 1000, 1250, 1500, 1750, 2000]:
        target = base + off
        best = min(rows, key=lambda r: abs(r["sy"] - target))
        top = clip_top(best["clip"], 900)
        print(f"  {off:+6d}   {best['secH']:8.0f}   {('%.1f' % top) if top is not None else '-':>10}   {best['stageY'] if best['stageY'] is not None else '-'}")
