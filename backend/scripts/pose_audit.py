import argparse
import csv
from pathlib import Path

from app.schemas import (
    AnalysisOptions,
    KEY_JOINTS,
    PoseSequence
)
from app.processing.biomechanics import compute_angles
from app.processing.repetitions import detect_repetitions


parser = argparse.ArgumentParser()
parser.add_argument("files", nargs="+", type=Path)
parser.add_argument("--threshold", type=float, default=0.6)
args = parser.parse_args()

if not 0 <= args.threshold <= 1:
    parser.error("threshold must be between 0 and 1")


for path in args.files:

    seq = PoseSequence.model_validate_json(
        path.read_text(encoding="utf-8")
    )

    total = len(seq.frames)
    counts = dict.fromkeys(KEY_JOINTS, 0)
    rows = []
    detected = 0

    for frame in seq.frames:

        detected += any(
            v is not None
            for v in frame.landmarks.values()
        )

        pixels = {}

        for name in KEY_JOINTS:

            lm = frame.landmarks.get(name)

            ok = (
                lm is not None
                and lm.visibility is not None
                and lm.visibility >= args.threshold
                and (
                    lm.presence is None
                    or lm.presence >= args.threshold
                )
                and 0 <= lm.pixel[0] < seq.width
                and 0 <= lm.pixel[1] < seq.height
            )

            pixels[name] = lm.pixel if ok else None
            counts[name] += int(ok)

        rows.append({
            "timestamp": frame.timestamp,
            "angles": compute_angles(pixels)
        })

    reps = detect_repetitions(
        rows,
        AnalysisOptions()
    )

    both = sum(
        r["angles"]["left_knee_flexion"] is not None
        and r["angles"]["right_knee_flexion"] is not None
        for r in rows
    )

    output = path.with_name(
        path.stem + "_2d_angles.csv"
    )

    fields = [
        "timestamp_s",
        "left_knee_flexion",
        "right_knee_flexion",
        "left_trunk_thigh_angle",
        "right_trunk_thigh_angle",
        "knee_difference",
        "phase"
    ]

    with output.open(
        "w",
        newline="",
        encoding="utf-8"
    ) as f:

        writer = csv.DictWriter(
            f,
            fieldnames=fields
        )

        writer.writeheader()

        for r in rows:
            writer.writerow({
                "timestamp_s": r["timestamp"],
                **r["angles"],
                "phase": r["phase"]
            })

    print(f"\n{path.name}")
    print(f"Total frames: {total}")
    print(f"Detection rate: {detected / total:.1%}")

    for name, count in counts.items():
        print(f"{name}: {count / total:.1%}")

    print(
        f"Both knee angles available: "
        f"{both / total:.1%}"
    )

    complete = sum(
        r["status"] == "complete"
        for r in reps
    )

    print(f"Provisional 2D repetitions: {complete}")
    print(f"CSV saved: {output}")