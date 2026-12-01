import { useCallback, useEffect, useRef, useState } from "react";
import {
  API_DOWNLOAD_TIMEOUT_MS, API_EVENT_URL, API_RESPONSE_TIMEOUT_MS, API_SPF_URL, API_URL, BACKUP_URL
} from "../constants/config";
import { isTargetEvent } from "../utils/event";
import { decodeBackup } from "../utils/backup";

async function fetchJson(url) {
  const controller = new AbortController();
  let timer = setTimeout(() => controller.abort(), API_RESPONSE_TIMEOUT_MS);

  try {
    const response = await fetch(url, {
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
    return result.data;
  } catch (err) {
    if (controller.signal.aborted) throw new Error("Server BKN terlalu lama merespons.");
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

// Alur baru BKN: /event untuk mencari event target, lalu /spf/{event_id}.
async function requestByEvent() {
  const events = await fetchJson(API_EVENT_URL);
  const targets = events.filter((event) => event?.event_id && isTargetEvent(event));
  if (targets.length === 0) throw new Error("Event Seleksi CASN Nasional 2026 tidak ditemukan di BKN.");
  const parts = await Promise.all(
    targets.map((event) => fetchJson(`${API_SPF_URL}/${encodeURIComponent(event.event_id)}`))
  );
  return parts.flat();
}

async function requestLive() {
  let rows;
  try {
    rows = await requestByEvent();
  } catch (eventError) {
    console.warn("[FormasiFinder] Alur per event gagal, mencoba alur lama:", eventError);
    try {
      rows = await fetchJson(API_URL);
    } catch (oldError) {
      throw new Error(`${eventError.message} (alur lama: ${oldError.message})`);
    }
  }
  if (rows.length === 0) throw new Error("Data dari API masih kosong.");
  return rows;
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
  // Alasan data langsung gagal dimuat, ditampilkan di banner cadangan.
  const [liveError, setLiveError] = useState("");
  const latestRequest = useRef(0);
  const hasLiveData = useRef(false);

  const reload = useCallback(async () => {
    const requestId = ++latestRequest.current;
    // Hasil dari permintaan lama diabaikan.
    const isOutdated = () => requestId !== latestRequest.current;
    setLoading(true);
    setError("");

    try {
      // Satu kali coba ulang: 502 dari BKN sering hilang pada percobaan kedua.
      const rows = await requestLive().catch(async (firstError) => {
        console.warn("[FormasiFinder] Percobaan 1 gagal:", firstError);
        return requestLive();
      });
      if (isOutdated()) return;
      hasLiveData.current = true;
      setData(rows);
      setLastUpdated(new Date());
      setBackupTime(null);
      setLiveError("");
    } catch (liveError) {
      console.warn("[FormasiFinder] Data langsung gagal, memakai cadangan:", liveError);
      if (isOutdated()) return;
      setLiveError(liveError.message || "Penyebab tidak diketahui.");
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

  return { data, loading, error, lastUpdated, backupTime, liveError, reload };
}
