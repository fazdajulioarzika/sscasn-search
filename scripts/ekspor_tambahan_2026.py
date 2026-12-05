#!/usr/bin/env python3
"""Ekspor data tambahan formasi 2026 dari cpns2026.db.gz milik repo MBNug.

Pakai:
  python3 scripts/ekspor_tambahan_2026.py ../cpns2024-dashboard tambahan_2026.json

Isi hasilnya (dibaca scripts/impor-mbnug.mjs):
  rows     : per formasi, unit kerja, mode SKB, tag tes tambahan, dan pembanding 2024
  instansi : per kode instansi, tunjangan kinerja (tukin) acuan
Hanya library bawaan Python.
"""
import gzip
import json
import os
import shutil
import sqlite3
import sys
import tempfile

BANDING = [
    ("level", "match_level_2024"), ("label", "match_label_2024"), ("kursi", "kursi_2024"),
    ("pelamar", "pelamar_2024"), ("rasio", "rasio_2024"), ("peluang", "peluang_2024_pct"),
    ("ketat", "status_keketatan_2024"), ("baris", "row_count_2024"),
    ("peserta", "n_peserta_skb_2024"), ("lulus", "n_lulus_2024"),
    ("akhirMin", "nilai_akhir_2024_min"), ("akhirMed", "nilai_akhir_2024_median"),
    ("akhirMax", "nilai_akhir_2024_max"),
    ("skdMin", "skd_2024_lulus_min"), ("skdMed", "skd_2024_lulus_median"),
    ("skdMax", "skd_2024_lulus_max"), ("skdMasukMin", "skd_2024_skb_min"),
    ("skbMin", "skb_2024_lulus_min"), ("skbMed", "skb_2024_lulus_median"),
    ("skbMax", "skb_2024_lulus_max"), ("sumber", "sumber_nilai_2024"),
]


def main():
    if len(sys.argv) != 3:
        sys.exit("Pakai: python3 scripts/ekspor_tambahan_2026.py <folder repo MBNug> <hasil.json>")
    folder, out = sys.argv[1:]
    source = os.path.join(folder, "data", "cpns2026.db.gz")
    if not os.path.exists(source):
        sys.exit(f"File tidak ditemukan: {source}")

    with tempfile.TemporaryDirectory() as tmp:
        db_path = os.path.join(tmp, "cpns2026.db")
        with gzip.open(source, "rb") as src, open(db_path, "wb") as dst:
            shutil.copyfileobj(src, dst)
        db = sqlite3.connect(db_path)
        db.row_factory = sqlite3.Row

        cols = ", ".join(f"b.{column}" for _, column in BANDING)
        query = (
            "SELECT f.formasi_id, f.unit_eselon1, f.skb_mode, f.skb_tags, " + cols +
            " FROM formasi f LEFT JOIN banding_2024 b ON b.formasi_id = f.formasi_id"
        )
        rows = {}
        for row in db.execute(query):
            tags = [t for t in (row["skb_tags"] or "").split("|") if t]
            item = {"unit": row["unit_eselon1"] or None, "mode": row["skb_mode"] or None, "tags": tags}
            if row["match_level_2024"]:
                item["banding"] = {
                    key: row[column] for key, column in BANDING if row[column] is not None
                }
            rows[row["formasi_id"]] = item

        instansi = {
            r["instansi_id"]: {
                "nama": r["instansi_nm"], "kategori": r["kategori_instansi"],
                "tukinMin": r["tukin_min"], "tukinMax": r["tukin_max"], "tukinSumber": r["tukin_sumber"],
            }
            for r in db.execute("SELECT * FROM instansi")
        }
        db.close()

    with open(out, "w", encoding="utf-8") as file:
        json.dump({"rows": rows, "instansi": instansi}, file, ensure_ascii=False, separators=(",", ":"))
    matched = sum(1 for r in rows.values() if "banding" in r)
    print(f"Formasi: {len(rows)}, dengan pembanding 2024: {matched}, instansi: {len(instansi)}")
    print(f"Ditulis: {out}")


main()
