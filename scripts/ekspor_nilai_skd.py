"""Ekspor nilai SKD dan SKB CPNS 2024 per formasi dari repo MBNug ke CSV.

Pakai (di komputer sendiri, hanya butuh Python 3):
    git clone --depth 1 https://github.com/MBNug/cpns2024-dashboard ../cpns2024-dashboard
    python3 scripts/ekspor_nilai_skd.py ../cpns2024-dashboard nilai_skd_2024.csv
"""
import csv
import gzip
import shutil
import sqlite3
import sys
import tempfile
from pathlib import Path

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


def main() -> int:
    if len(sys.argv) < 2:
        print(__doc__)
        return 1
    repo = Path(sys.argv[1])
    output = Path(sys.argv[2] if len(sys.argv) > 2 else "nilai_skd_2024.csv")
    source = repo / "data" / "cpns2024.db.gz"
    if not source.exists():
        print(f"File tidak ditemukan: {source}")
        return 1

    with tempfile.TemporaryDirectory() as folder:
        database = Path(folder) / "cpns2024.db"
        with gzip.open(source, "rb") as src, open(database, "wb") as dst:
            shutil.copyfileobj(src, dst)
        connection = sqlite3.connect(database)
        cursor = connection.execute(QUERY)
        header = [column[0] for column in cursor.description]
        rows = cursor.fetchall()
        connection.close()

    with open(output, "w", encoding="utf-8-sig", newline="") as file:
        writer = csv.writer(file)
        writer.writerow(header)
        writer.writerows(rows)

    print(f"Formasi dengan nilai SKD: {len(rows)}")
    print(f"Instansi                : {len({row[1] for row in rows})}")
    print(f"Disimpan di             : {output.resolve()}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
