#!/usr/bin/env python3
"""Summarises a Mode B recording: for each event mark (enter-n / leave-n), how long the target took to start moving,
how long it took to settle, and how far its geometry, opacity and transform changed.

  python3 scripts/visual-audit/probe-summary.py <dir-with-probe.json> [--key target] [--window 1500]

Times are milliseconds after the mark. "Start" is the first row whose value differs from the value at the mark by more
than a small tolerance; "settle" is the last row that differs from the final value in the window. Values are the probe
tuples written by record.mjs: [x, y, w, h, opacity, transform, clipPath].
"""
import json
import sys

TOL = {"pos": 0.5, "opacity": 0.005}


def values(row, key):
    v = row.get(key)
    if not v:
        return None
    x, y, w, h, op, tf, clip = v
    return {"x": x, "y": y, "w": w, "h": h, "opacity": op, "transform": tf, "clip": clip}


def changed(a, b):
    if a is None or b is None:
        return False
    return (
        abs(a["x"] - b["x"]) > TOL["pos"]
        or abs(a["y"] - b["y"]) > TOL["pos"]
        or abs(a["w"] - b["w"]) > TOL["pos"]
        or abs(a["h"] - b["h"]) > TOL["pos"]
        or abs(a["opacity"] - b["opacity"]) > TOL["opacity"]
        or a["transform"] != b["transform"]
        or a["clip"] != b["clip"]
    )


def main():
    args = sys.argv[1:]
    if not args:
        sys.exit(__doc__)
    directory = args[0]
    key = args[args.index("--key") + 1] if "--key" in args else "target"
    window = float(args[args.index("--window") + 1]) if "--window" in args else 1500.0
    probe = json.load(open(f"{directory}/probe.json"))
    rows = probe["rows"]
    marks = probe.get("marks", [])
    print(f"{directory}  site={probe['site']}  viewport={probe['viewport']}  target={probe.get('targetSelector')}")
    if not marks:
        print("no marks in probe.json (run the script with window.__marks)")
        return
    for mark in marks:
        t0 = mark["t"]
        win = [r for r in rows if t0 <= r["t"] <= t0 + window]
        if not win:
            print(f"  {mark['name']}: no rows in window")
            continue
        base = values(win[0], key)
        final = values(win[-1], key)
        start = settle = None
        last_change = None
        for r in win:
            v = values(r, key)
            if changed(base, v):
                if start is None:
                    start = r["t"] - t0
                last_change = r["t"] - t0
        if base and final:
            moved = {
                "dy": round(final["y"] - base["y"], 1),
                "dx": round(final["x"] - base["x"], 1),
                "opacity": f"{base['opacity']:.3f}->{final['opacity']:.3f}",
                "transform_end": final["transform"] or "none",
            }
        else:
            moved = {}
        print(
            f"  {mark['name']:9} start={'-' if start is None else round(start)}ms "
            f"settle={'-' if last_change is None else round(last_change)}ms {moved}"
        )


if __name__ == "__main__":
    main()
