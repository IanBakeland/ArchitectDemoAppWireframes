"""Convert the A@W innovations export (.xlsx) into src/data/innovations.json.

Usage:  python3 scripts/import-excel.py [path/to/export.xlsx]
Needs:  pip install openpyxl
Columns are matched by header name, so column order may change.
"""
import json, sys
from pathlib import Path
import openpyxl

ROOT = Path(__file__).resolve().parent.parent
src = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "data/source/innovations.xlsx"
ws = openpyxl.load_workbook(src, read_only=True).worksheets[0]
rows = ws.iter_rows(values_only=True)
header = [str(h).strip() for h in next(rows)]

def clean(v):
    return " ".join(str(v).split()) if v is not None else ""

out, seen, dupes = [], set(), 0
for i, r in enumerate(rows):
    c = {h: clean(v) for h, v in zip(header, r)}
    if not c.get("TitelEN"):
        continue
    pin = c["Scan & Pin QR"]
    if pin and not pin.startswith("http"):
        pin = "https://" + pin
    key = (c["Exposant"], c["TitelEN"], c["OmschrijvingEN"])
    if key in seen:  # the export contains a few exact duplicate rows
        dupes += 1
        continue
    seen.add(key)
    out.append({
        "id": f"{int(float(c['Standnummer']))}-{len(out) + 1}",  # stable while the export order is stable
        "exhibitor": c["Exposant"],
        "stand": int(float(c["Standnummer"])),
        "pinUrl": pin,  # Scan & Pin link is per exhibitor, not per product
        "title": {"en": c["TitelEN"], "de": c["TitelDE"]},
        "description": {"en": c["OmschrijvingEN"], "de": c["OmschrijvingDE"]},
        "category": {"en": c["CategorieEN"], "de": c["CategorieDE"]},
        "subcategory": {"en": c["SubcategorieEN"], "de": c["SubcategorieDE"]},
        # source uses http:// which redirects; the same files are served over https
        "images": [u.strip().replace("http://", "https://", 1) for u in c["Afbeeldingen"].split(",") if u.strip()],
    })

dest = ROOT / "src/data/innovations.json"
dest.write_text(json.dumps(out, ensure_ascii=False, indent=1))
print(f"{len(out)} innovations ({dupes} duplicate rows skipped) -> {dest.relative_to(ROOT)}")
