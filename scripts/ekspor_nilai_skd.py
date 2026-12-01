# Jalankan di Google Colab: ekspor nilai SKD CPNS 2024 per formasi ke CSV.
import gzip
import shutil
import sqlite3
import subprocess
from pathlib import Path

import pandas as pd
from google.colab import files

REPO = "cpns2024-dashboard"
if not Path(REPO).exists():
    subprocess.run(["git", "clone", "--depth", "1", f"https://github.com/MBNug/{REPO}"], check=True)

with gzip.open(f"{REPO}/data/cpns2024.db.gz", "rb") as sumber, open("cpns2024.db", "wb") as tujuan:
    shutil.copyfileobj(sumber, tujuan)

QUERY = """
SELECT s.formasi_id     AS formation_id,
       i.nama_instansi  AS instansi,
       f.jabatan_nm     AS jabatan,
       f.lokasi_nm      AS lokasi,
       s.jenis_formasi,
       f.jumlah_formasi AS kebutuhan,
       f.jumlah_pelamar AS pelamar,
       s.peserta_skb,
       s.n_lulus        AS lulus,
       s.skd_skb_min    AS skd_terendah_masuk_skb,
       s.skd_skb_median AS skd_median_peserta_skb,
       s.skd_skb_max    AS skd_tertinggi_peserta_skb,
       s.skd_min        AS skd_terendah_lulus,
       s.skd_median     AS skd_median_lulus,
       s.na_min         AS nilai_akhir_terendah_lulus,
       s.skd_max        AS skd_tertinggi_lulus,
       s.skb_min        AS skb_terendah_lulus,
       s.skb_median     AS skb_median_lulus,
       s.skb_max        AS skb_tertinggi_lulus
FROM formasi_scores_2024 s
JOIN formasi f USING (formasi_id)
JOIN instansi i USING (instansi_id)
WHERE s.skd_skb_n > 0
ORDER BY instansi, jabatan, lokasi
"""

koneksi = sqlite3.connect("cpns2024.db")
nilai = pd.read_sql_query(QUERY, koneksi)
koneksi.close()

print("Formasi dengan nilai SKD:", len(nilai))
print("Instansi:", nilai["instansi"].nunique())
print(nilai.head(3).T)

nilai.to_csv("nilai_skd_2024.csv", index=False, encoding="utf-8-sig")
files.download("nilai_skd_2024.csv")
