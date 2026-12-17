#!/usr/bin/env python3
"""Side-by-side comparison video: reference on the left, localhost on the right, each frame labelled with its time and scroll position.

  python3 scripts/visual-audit/side-by-side.py <reference-dir> <local-dir> <out.mp4> [--panel-width 720] [--step 0.2]

Each directory holds video.webm and probe.json from record.mjs. Time labels come from each video's own clock. Scroll
labels come from the probe rows (scrollY per animation frame, wall clock relative to videoStart), sampled every --step
seconds. Both recordings start when the page context is created and run the same script, so they line up within about
a fraction of a second; the two clocks are not forced to match beyond that. Needs an ffmpeg with drawtext and hstack
(ffmpeg-full). Set FFMPEG to override the binary.
"""
import json
import os
import subprocess
import sys

FONT = "/System/Library/Fonts/Supplemental/Arial.ttf"
FFMPEG = os.environ.get("FFMPEG", "/opt/homebrew/opt/ffmpeg-full/bin/ffmpeg")


def esc(text):
    # drawtext and filtergraph escaping: colon, backslash, quote, comma, percent.
    return text.replace("\\", "\\\\").replace(":", "\\:").replace("'", "\\'").replace(",", "\\,").replace("%", "\\%")


def scroll_segments(probe_path, step):
    probe = json.load(open(probe_path))
    rows = probe["rows"]
    start = probe["videoStart"]
    samples = {}
    for row in rows:
        t = (row["t"] - start) / 1000.0
        if t < 0:
            continue
        samples[int(t / step)] = (round(t, 2), row["scrollY"])
    ordered = [samples[k] for k in sorted(samples)]
    segments = []
    for i, (t, y) in enumerate(ordered):
        end = ordered[i + 1][0] if i + 1 < len(ordered) else t + step
        segments.append((t, end, y))
    return segments


def side_chain(label, segments, panel_width, index):
    parts = [f"[{index}:v]scale={panel_width}:-2,setsar=1"]
    parts.append(
        f"drawtext=fontfile={FONT}:text='{esc(label)}':x=12:y=12:fontsize=20:fontcolor=white:box=1:boxcolor=black@0.6:boxborderw=8"
    )
    parts.append(
        f"drawtext=fontfile={FONT}:text='time %{{pts\\:hms}}':x=12:y=44:fontsize=18:fontcolor=white:box=1:boxcolor=black@0.6:boxborderw=8"
    )
    chain = ",".join(parts)
    # Scroll position labels: one drawtext per sampled segment, shown only while its time window is active.
    scroll_parts = []
    for t0, t1, y in segments:
        scroll_parts.append(
            f"drawtext=fontfile={FONT}:text='scrollY {y}':x=12:y=76:fontsize=18:fontcolor=white:box=1:boxcolor=black@0.6:boxborderw=8"
            f":enable='between(t\\,{t0}\\,{t1})'"
        )
    return chain + ("," + ",".join(scroll_parts) if scroll_parts else "")


def main():
    args = sys.argv[1:]
    if len(args) < 3:
        sys.exit(__doc__)
    ref_dir, local_dir, out = args[0], args[1], args[2]
    panel_width = int(args[args.index("--panel-width") + 1]) if "--panel-width" in args else 720
    step = float(args[args.index("--step") + 1]) if "--step" in args else 0.2

    ref_segments = scroll_segments(os.path.join(ref_dir, "probe.json"), step)
    local_segments = scroll_segments(os.path.join(local_dir, "probe.json"), step)

    graph = (
        side_chain("REFERENCE  framerusercontent site", ref_segments, panel_width, 0)
        + "[ref];"
        + side_chain("LOCALHOST  Next.js build", local_segments, panel_width, 1)
        + "[loc];"
        + "[ref][loc]hstack=inputs=2:shortest=1[out]"
    )
    # Passed as one argument (no shell), so the filtergraph needs only its own escaping.
    subprocess.run(
        [
            FFMPEG, "-v", "error", "-y",
            "-i", os.path.join(ref_dir, "video.webm"),
            "-i", os.path.join(local_dir, "video.webm"),
            "-filter_complex", graph,
            "-map", "[out]", "-r", "25", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "23",
            out,
        ],
        check=True,
    )
    print(f"wrote {out}")


if __name__ == "__main__":
    main()
