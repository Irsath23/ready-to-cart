"""Replace any label-side photos in the current catalog with front package photos."""

import json
import time
from pathlib import Path

import import_openfoodfacts as source

seed_path = source.ROOT / "product-catalog-extra.js"
raw = seed_path.read_text(encoding="utf-8")
products = json.loads(raw.split("=", 1)[1].strip().rstrip(";"))
front = [item for item in products if "/front" in item["image"]]
needed = source.TARGET_PRODUCTS - len(front)
if needed <= 0:
    print("All imported photos already show the front of the package.")
    raise SystemExit(0)

used = {item["barcode"] for item in products}
extra = {}
for offset in (4_733_300, 4_411_100, 3_777_700, 2_888_800, 1_555_500):
    _, rows = source.fetch_page(offset)
    for entry in rows:
        item = source.product_from_row(entry.get("row", {}), 0)
        if item and item["barcode"] not in used and "/front" in item["image"]:
            extra.setdefault(item["barcode"], item)
    print(f"Read one additional page; found {len(extra)} new front photos.")
    if len(extra) >= needed:
        break
    time.sleep(3)

if len(extra) < needed:
    raise RuntimeError(f"Need {needed} front photos, found only {len(extra)}. No files were changed.")

new_items = list(extra.values())
new_items.sort(key=lambda item: not item.pop("_englishName", False))
for item in new_items:
    item.pop("_frontPhoto", None)
combined = front + new_items[:needed]
for product_id, item in enumerate(combined, start=1001):
    item["id"] = product_id
source.write_outputs(combined)
print(f"Saved {len(combined)} imported products; every image URL is a front package photo.")
