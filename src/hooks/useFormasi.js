import { useCallback, useEffect, useRef, useState } from "react";
import {
  API_DOWNLOAD_TIMEOUT_MS, API_RESPONSE_TIMEOUT_MS, API_URL, BACKUP_URL
} from "../constants/config";
import { decodeBackup } from "../utils/backup";

async function requestLive() {
  const controller = new AbortController();
  let timer = setTimeout(() => controller.abort(), API_RESPONSE_TIMEOUT_MS);

  try {
    const response = await fetch(API_URL, {
      headers: { Accept: "application/json" },
      signal: controller.signal
    });
    // Server sudah menjawab, beri waktu lebih lama untuk mengunduh data yang besar.
    clearTimeout(timer);
    timer = setTimeout(() => controller.abort(), API_DOWNLOAD_TIMEOUT_MS);

    // Halaman error (misalnya 502) belum tentu berupa JSON.
    const result = await response.json().catch(() => null);
    if (controller.signal.aborted) throw new Error("Timeout");
    if (!response.ok) {
      throw new Error(result?.message || `Server mengembalikan HTTP ${response.status}`);
    }
    if (result?.error !== false || !Array.isArray(result?.data)) {
      throw new Error(result?.message || "Format respons API tidak sesuai.");
    }
    if (result.data.length === 0) throw new Error("Data dari API masih kosong.");
    return result.data;
  } catch (err) {
    if (controller.signal.aborted) throw new Error("Server BKN terlalu lama merespons.");
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

async function requestBackup() {
  const response = await fetch(BACKUP_URL);
  if (!response.ok) throw new Error(`Data cadangan tidak ditemukan (HTTP ${response.status}).`);
  return decodeBackup(await response.json());
}

export function useFormasi() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState(null);
  // Berisi waktu data cadangan jika yang tampil bukan data langsung.
  const [backupTime, setBackupTime] = useState(null);
  const latestRequest = useRef(0);
  const hasLiveData = useRef(false);

  const reload = useCallback(async () => {
    const requestId = ++latestRequest.current;
    // Hasil dari permintaan lama diabaikan.
    const isOutdated = () => requestId !== latestRequest.current;
    setLoading(true);
    setError("");

    try {
      const rows = await requestLive();
      if (isOutdated()) return;
      hasLiveData.current = true;
      setData(rows);
      setLastUpdated(new Date());
      setBackupTime(null);
    } catch (liveError) {
      if (isOutdated()) return;
      // Data langsung yang sudah tampil lebih baru daripada cadangan.
      const backup = hasLiveData.current ? null : await requestBackup().catch(() => null);
      if (isOutdated()) return;
      if (backup) {
        setData(backup.rows);
        setBackupTime(backup.fetchedAt);
      } else {
        setError(liveError.message || "Gagal mengambil data.");
      }
    }
    setLoading(false);
  }, []);

  useEffect(() => { reload(); }, [reload]);

  return { data, loading, error, lastUpdated, backupTime, reload };
}
