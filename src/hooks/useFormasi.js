import { useCallback, useEffect, useRef, useState } from "react";
import { SNAPSHOT_URL } from "../constants/config";
import { decodeBackup } from "../utils/backup";

async function requestSnapshot() {
  // `no-cache`: selalu cek versi terbaru, tetapi tetap boleh memakai cache bila belum berubah.
  const response = await fetch(SNAPSHOT_URL, { cache: "no-cache" });
  if (!response.ok) throw new Error(`Data formasi tidak ditemukan (HTTP ${response.status}).`);
  const snapshot = decodeBackup(await response.json());
  if (snapshot.rows.length === 0) throw new Error("Data formasi kosong.");
  return snapshot;
}

// Formasi 2026 dibaca dari snapshot statis milik web ini.
export function useFormasi() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [snapshotTime, setSnapshotTime] = useState(null);
  const latestRequest = useRef(0);

  const reload = useCallback(async () => {
    const requestId = ++latestRequest.current;
    setLoading(true);
    setError("");
    try {
      const snapshot = await requestSnapshot();
      if (requestId !== latestRequest.current) return;
      setData(snapshot.rows);
      setSnapshotTime(snapshot.fetchedAt);
    } catch (err) {
      if (requestId !== latestRequest.current) return;
      setError(err.message || "Gagal memuat data.");
    }
    setLoading(false);
  }, []);

  useEffect(() => { reload(); }, [reload]);

  return { data, loading, error, snapshotTime, reload };
}
