"""Export the observatory art from its original painted sheets. Requires Pillow."""
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[3]
MASTERS = ROOT / "art/masters/arena/observatory"
OUT = ROOT / "public/art/arena/observatory"
OUT.mkdir(parents=True, exist_ok=True)


def export(image, filename, size, quality=88):
    image.resize(size, Image.Resampling.LANCZOS).save(OUT / filename, quality=quality, method=6)


export(Image.open(MASTERS / "ground.png"), "courtyard.webp", (1536, 960), 84)
cover = Image.open(MASTERS / "cover.png")
export(cover.crop((60, 118, 1420, 578)), "planter-wide.webp", (432, 146))
export(cover.crop((1650, 5, 1910, 719)), "planter-tall.webp", (150, 412))
parapet = Image.open(MASTERS / "parapet.png")
export(parapet.crop((0, 253, 2172, 572)), "parapet.webp", (576, 85))

# Register each pose to the hips and boot baseline so strides do not slide when flipped.
crew = Image.open(MASTERS / "crew.png")
atlas = Image.new("RGBA", (4 * 144, 2 * 160))
bounds = (0, 350, 760, 1175, 1536)
hip_centres = ((172, 574, 974, 1334), (163, 552, 960, 1320))
for team, (top, bottom, baseline) in enumerate(((0, 510, 484), (510, 1024, 1009))):
    for pose, hip in enumerate(hip_centres[team]):
        left, right = bounds[pose:pose + 2]
        cell = Image.new("RGBA", (450, 500))
        cell.paste(crew.crop((left, top, right, bottom)), (225 + left - hip, 495 + top - baseline))
        atlas.paste(cell.resize((144, 160), Image.Resampling.LANCZOS), (pose * 144, team * 160))
atlas.save(OUT / "operatives.webp", quality=94, method=6)

instruments = Image.open(MASTERS / "instruments.png")
export(instruments.crop((89, 9, 905, 1011)), "orrery.webp", (196, 241))
export(instruments.crop((1035, 411, 1375, 989)), "console.webp", (102, 173))

# Each team has a back and a front row. Register hips and soles across footfalls.
# The advancing boot appears higher in the rear view and lower in the front view.
vertical = Image.new("RGBA", (5 * 144, 4 * 160))
rows = [
    ("blue", 0, 492, 473, (198, 495, 776, 1031, 1316)),
    ("blue", 493, 1024, 1013, (210, 500, 781, 1044, 1337)),
    ("orange", 0, 501, 485, (182, 476, 766, 1053, 1338)),
    ("orange", 501, 1024, 1004, (185, 476, 766, 1054, 1351)),
]
columns = (0, 340, 638, 925, 1210, 1536)
for row, (team, top, bottom, baseline, hips) in enumerate(rows):
    master = Image.open(MASTERS / f"{team}-vertical-walk.png")
    poses = (0, 1, 2, 3, 4) if row % 2 == 0 else (0, 1, 4, 3, 2)
    # One scale per row preserves the slight height changes within a step.
    cell_h = baseline - top + 13
    cell_w = round(cell_h * 144 / 160)
    for frame, pose in enumerate(poses):
        left, right = columns[pose:pose + 2]
        cell = Image.new("RGBA", (cell_w, cell_h))
        cell.paste(master.crop((left, top, right, bottom)),
                   (cell_w // 2 + left - hips[pose], cell_h - 4 + top - baseline))
        vertical.paste(cell.resize((144, 160), Image.Resampling.LANCZOS), (frame * 144, row * 160))
vertical.save(OUT / "operatives-vertical.webp", quality=92, method=6)
