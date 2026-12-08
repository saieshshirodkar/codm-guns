#!/usr/bin/env python3
"""Rebuild js/data.js from the images sitting in assets/.

    python3 tools/generate-data.py

Display names come from the filenames. Files listed in NAMES below use their
curated spelling; anything else falls back to a name derived from the filename
itself, so dropping new images into an assets/<Folder>/ directory is enough -
run this and the site picks them up.

Filenames are never renamed or modified. js/data.js is written, and when the
solid/ port is present it is synced from the same scan: solid/src/data.ts,
solid/src/styles.css (derived from css/style.css), solid/public/assets and
solid/public/fonts copies, and the hero-image preload in both index.html
files. Run from the repo root; the formatting step needs bun on PATH.
"""

import json
import os
import re
import shutil
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ASSETS = os.path.join(ROOT, "assets")
OUT = os.path.join(ROOT, "js", "data.js")
SOLID = os.path.join(ROOT, "solid")
SOLID_SRC = os.path.join(SOLID, "src")

# category key -> folder name inside assets/
CATEGORIES = [
    ("assault-rifles", "Assault rifles"),
    ("snipers", "Snipers"),
    ("lmg", "LMG"),
    ("smg", "SMG"),
    ("shotgun", "Shotgun"),
    ("marksman", "Marksman"),
]

# folder name -> displayed label, matches the in-game weapon class names
CATEGORY_LABELS = {
    "Assault rifles": "Assault Rifle",
    "Snipers": "Sniper",
}

# exact filename stem -> display name
NAMES = {
    # Assault rifles
    "01_AR_Type 25": "Type 25",
    "02_AR_M16": "M16",
    "03_AR_AK117": "AK117",
    "04_AR_AK-47": "AK-47",
    "05_AR_ASM10": "ASM10",
    "06_AR_M4": "M4",
    "07_AR_BK57": "BK57",
    "08_AR_LK24": "LK24",
    "09_AR_ICR-1": "ICR-1",
    "10_AR_Man-O-War": "Man-O-War",
    "11_AR_KN-44": "KN-44",
    "12_AR_HBRa3": "HBRa3",
    "13_AR_HVK-30": "HVK-30",
    "14_AR_DR-H": "DR-H",
    "15_AR_Peacekeeper_MK2": "Peacekeeper MK2",
    "16_AR_FF_.556": "FF .556",
    "17_AR_AS_VAL": "AS VAL",
    "18_AR_CR-56_AMAX": "CR-56 AMAX",
    "19_AR_M13": "M13",
    "20_AR_Swordfish": "Swordfish",
    "21_AR_Kilo_141": "Kilo 141",
    "22_AR_Oden": "Oden",
    "23_AR_Krig_6": "Krig 6",
    "24_AR_EM2": "EM2",
    "25_AR_Maddox": "Maddox",
    "26_AR_FFAR_1": "FFAR-1",
    "27_AR_Grau_5.56": "Grau 5.56",
    "28_AR_Groza": "Groza",
    "29_AR_Type_19": "Type 19",
    "30_AR_BP50": "BP50",
    "31_AR_LAG_53": "LAG-53",
    # Snipers
    "01_SR_XPR-50": "XPR-50",
    "02_SR_Arctic_.50": "Arctic .50",
    "03_SR_M21_EBR": "M21 EBR",
    "04_SR_DL_Q33": "DL Q33",
    "05_SR_Locus": "Locus",
    "06_SR_NA-45": "NA-45",
    "07_SR_Outlaw": "Outlaw",
    "08_SR_Rytec_AMR": "Rytec AMR",
    "09_SR_SVD": "SVD",
    "10_SR_Koshka": "Koshka",
    "11_SR_ZRG_20mm": "ZRG 20mm",
    "12_SR_HDR": "HDR",
    "13_SR_LW3-Tundra": "LW3-Tundra",
    "14_SR_3-Line_Rifle": "3-Line Rifle",
    # LMG
    "01_LMG_S36": "S36",
    "02_LMG_UL736": "UL736",
    "03_LMG_RPD": "RPD",
    "04_LMG_M4LMG": "M4 LMG",
    "05_LMG_Chopper": "Chopper",
    "06_LMG_Holger_26": "Holger 26",
    "07_LMG_Hades": "Hades",
    "08_LMG_PKM": "PKM",
    "09_LMG_Dingo": "Dingo",
    "10_LMG_Bruen_MK9": "Bruen MK9",
    "11_LMG_MG42": "MG42",
    "12_LMG_RAAL_MG": "RAAL MG",
}


def derive_name(stem):
    """Fallback display name for a filename with no curated entry.

    '13_SMG_QQ9' -> 'QQ9'   '14_SR_3-Line_Rifle' -> '3-Line Rifle'
    """
    s = re.sub(r"^\d+_[A-Za-z]+_", "", stem)
    return s.replace("_", " ").strip()


def jpeg_size(path):
    with open(path, "rb") as fh:
        if fh.read(2) != b"\xff\xd8":
            return None
        fh.seek(0)
        while True:
            byte = fh.read(1)
            if not byte:
                return None
            if byte != b"\xff":
                continue
            while byte == b"\xff":
                byte = fh.read(1)
                if not byte:
                    return None
            marker = byte[0]
            if marker in (0xD8, 0x01) or 0xD0 <= marker <= 0xD7:
                continue
            head = fh.read(2)
            if len(head) < 2:
                return None
            length = int.from_bytes(head, "big")
            if marker in (0xC0, 0xC1, 0xC2, 0xC3, 0xC5, 0xC6, 0xC7,
                          0xC9, 0xCA, 0xCB, 0xCD, 0xCE, 0xCF):
                fh.read(1)
                height = int.from_bytes(fh.read(2), "big")
                width = int.from_bytes(fh.read(2), "big")
                return width, height
            if length < 2:
                return None
            fh.seek(length - 2, 1)


def png_size(path):
    with open(path, "rb") as fh:
        head = fh.read(24)
    if head[:8] != b"\x89PNG\r\n\x1a\n":
        return None
    return int.from_bytes(head[16:20], "big"), int.from_bytes(head[20:24], "big")


def webp_size(path):
    with open(path, "rb") as fh:
        head = fh.read(30)
    if head[:4] != b"RIFF" or head[8:12] != b"WEBP":
        return None
    chunk = head[12:16]
    if chunk == b"VP8X":
        return (
            int.from_bytes(head[24:27], "little") + 1,
            int.from_bytes(head[27:30], "little") + 1,
        )
    if chunk == b"VP8 ":
        return (
            int.from_bytes(head[26:28], "little") & 0x3FFF,
            int.from_bytes(head[28:30], "little") & 0x3FFF,
        )
    if chunk == b"VP8L":
        bits = int.from_bytes(head[21:25], "little")
        return (bits & 0x3FFF) + 1, ((bits >> 14) & 0x3FFF) + 1
    return None


def image_size(path):
    if path.lower().endswith((".jpg", ".jpeg")):
        return jpeg_size(path)
    if path.lower().endswith(".png"):
        return png_size(path)
    if path.lower().endswith(".webp"):
        return webp_size(path)
    return None


def sync_tree(src, dst):
    if not os.path.isdir(src):
        return
    if os.path.isdir(dst):
        shutil.rmtree(dst)
    shutil.copytree(src, dst)


def write_solid_data(groups, out_path):
    stripped = [
        {
            "key": g["key"],
            "category": g["category"],
            "weapons": [
                {k: w[k] for k in ("name", "img", "w", "h") if k in w}
                for w in g["weapons"]
            ],
        }
        for g in groups
    ]
    header = (
        "export interface Weapon {\n"
        "  name: string;\n"
        "  img: string;\n"
        "  w?: number;\n"
        "  h?: number;\n"
        "}\n\n"
        "export interface Group {\n"
        "  key: string;\n"
        "  category: string;\n"
        "  weapons: Weapon[];\n"
        "}\n\n"
    )
    body = (
        "export const arsenal = "
        + json.dumps(stripped, indent=2, ensure_ascii=False)
        + " satisfies Group[];\n"
    )
    with open(out_path, "w", encoding="utf-8") as fh:
        fh.write(header + body)


def patch_hero_preload(index_path, first_img):
    if not first_img or not os.path.isfile(index_path):
        return
    with open(index_path, encoding="utf-8") as fh:
        text = fh.read()
    new, n = re.subn(r'href="assets/[^"]+"', 'href="' + first_img + '"', text, count=1)
    if n == 0:
        print("  warning: no hero preload href found in " + index_path)
        return
    if new != text:
        with open(index_path, "w", encoding="utf-8") as fh:
            fh.write(new)


def sync_solid(groups):
    sync_tree(ASSETS, os.path.join(SOLID, "public", "assets"))
    sync_tree(
        os.path.join(ROOT, "fonts"), os.path.join(SOLID, "public", "fonts")
    )

    data_ts = os.path.join(SOLID_SRC, "data.ts")
    write_solid_data(groups, data_ts)

    styles_src = os.path.join(ROOT, "css", "style.css")
    styles_out = os.path.join(SOLID_SRC, "styles.css")
    with open(styles_src, encoding="utf-8") as fh:
        css = fh.read().replace('url("../fonts/', 'url("/fonts/')
    with open(styles_out, "w", encoding="utf-8") as fh:
        fh.write(css)

    first_img = groups[0]["weapons"][0]["img"] if groups else None
    patch_hero_preload(os.path.join(ROOT, "index.html"), first_img)
    patch_hero_preload(os.path.join(SOLID, "index.html"), first_img)

    if shutil.which("bun"):
        result = subprocess.run(
            ["bun", "x", "oxfmt", "--write", data_ts, styles_out],
            cwd=ROOT,
            capture_output=True,
            text=True,
        )
        if result.returncode != 0:
            print("  warning: oxfmt failed, solid files left unformatted")
            print(result.stdout + result.stderr)
    else:
        print("  warning: bun not found, solid files left unformatted")

    print("synced solid/")


def main():
    if not os.path.isdir(ASSETS):
        raise SystemExit("no assets/ directory at " + ASSETS)

    groups = []
    derived = []

    for key, folder in CATEGORIES:
        dirpath = os.path.join(ASSETS, folder)
        if not os.path.isdir(dirpath):
            continue

        files = sorted(
            f for f in os.listdir(dirpath)
            if f.lower().endswith((".jpg", ".jpeg", ".png", ".webp"))
        )

        weapons = []
        for fname in files:
            stem = os.path.splitext(fname)[0]
            display = NAMES.get(stem)
            if display is None:
                display = derive_name(stem)
                derived.append(fname)

            rel = os.path.relpath(os.path.join(dirpath, fname), ROOT)
            rel = (
                rel.replace(os.sep, "/")
                .replace(" ", "%20")
                .replace("#", "%23")
                .replace("?", "%3F")
            )

            size = image_size(os.path.join(dirpath, fname))
            entry = {"name": display, "file": fname, "img": rel}
            if size:
                entry["w"], entry["h"] = size

            weapons.append(entry)

        if weapons:
            groups.append({
                "key": key,
                "category": CATEGORY_LABELS.get(folder, folder),
                "weapons": weapons,
            })

    total = sum(len(g["weapons"]) for g in groups)

    lines = [
        "export const ARSENAL = " + json.dumps(groups, indent=2, ensure_ascii=False) + ";",
        "",
        "",
    ]

    with open(OUT, "w", encoding="utf-8") as fh:
        fh.write("\n".join(lines))

    if os.path.isdir(SOLID_SRC):
        sync_solid(groups)

    for g in groups:
        print("  %-16s %2d" % (g["category"], len(g["weapons"])))
    print("total:", total)

    if derived:
        print("\nname derived from filename (add to NAMES to curate):")
        for f in derived:
            print("  " + f)

    return 0


if __name__ == "__main__":
    sys.exit(main())
