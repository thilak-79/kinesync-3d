import csv
import sys
from pathlib import Path

import matplotlib.pyplot as plt


for filename in sys.argv[1:]:

    path = Path(filename)

    with path.open(encoding="utf-8") as f:
        rows = list(csv.DictReader(f))

    def read_column(name):
        return [
            float(row[name])
            if row[name]
            else float("nan")
            for row in rows
        ]

    timestamps = read_column("timestamp_s")

    left = read_column("left_knee_flexion")
    right = read_column("right_knee_flexion")

    fig, ax = plt.subplots(figsize=(12, 5))

    ax.plot(
        timestamps,
        left,
        label="Left knee",
        color="royalblue"
    )

    ax.plot(
        timestamps,
        right,
        label="Right knee",
        color="darkorange"
    )

    ax.set_title(path.stem + " — 2D knee flexion")
    ax.set_xlabel("Time (seconds)")
    ax.set_ylabel("Knee flexion (degrees)")
    ax.set_ylim(0, 180)
    ax.grid(alpha=0.3)
    ax.legend()

    fig.tight_layout()

    output = path.with_suffix(".png")
    fig.savefig(output, dpi=150)

    print(f"Saved: {output}")

    plt.close(fig)