#!/usr/bin/env python3
"""Compares two probe.json files at fixed times after navigation start.

  python3 scripts/visual-audit/compare-probes.py <reference/probe.json> <local/probe.json> --names wordmark,cta --times 0,0.5,1,...
Each row prints the geometry of one named probe on both sites: x, y, width, height, opacity and transform.
"""
import argparse, json

def load(path):
    data = json.load(open(path))
    rows = data["rows"]
    t0 = rows[0]["t"] if rows else 0
    return data, rows, t0

def at(rows, t0, seconds, name):
    target = t0 + seconds * 1000
    best = None
    for r in rows:
        if name in r and (best is None or abs(r["t"] - target) < abs(best["t"] - target)):
            best = r
    return best[name] if best else None

def fmt(v):
    if v is None:
        return "-"
    x, y, w, h, o, tr = v
    t = tr if tr == "" else tr.replace("matrix(", "m(")[:44]
    return f"x{x:.0f} y{y:.0f} w{w:.0f} h{h:.0f} o{o:.2f} {t}"

p = argparse.ArgumentParser()
p.add_argument("reference")
p.add_argument("local")
p.add_argument("--pairs", required=True, help="ref_name:local_name,... (names as in each probe)")
p.add_argument("--times", default="0,0.5,1,1.5,2,2.5,3,3.5,4,4.5,5,6")
a = p.parse_args()
ref_data, ref_rows, ref_t0 = load(a.reference)
loc_data, loc_rows, loc_t0 = load(a.local)
times = [float(x) for x in a.times.split(",")]
pairs = [tuple(x.split(":")) for x in a.pairs.split(",")]
print(f"reference: {ref_data['url']} ({len(ref_rows)} frames)  local: {loc_data['url']} ({len(loc_rows)} frames)")
for rn, ln in pairs:
    print(f"\n== {rn} (reference) vs {ln} (local)")
    for s in times:
        print(f"  t={s:4.1f}s  REF {fmt(at(ref_rows, ref_t0, s, rn)):<64} LOC {fmt(at(loc_rows, loc_t0, s, ln))}")
