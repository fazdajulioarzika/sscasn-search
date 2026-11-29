import { useCallback, useEffect, useState } from "react";
import { API_URL } from "../constants/config";

async function requestFormasi() {
  const response = await fetch(API_URL, { headers: { Accept: "application/json" } });
  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || `Server mengembalikan HTTP ${response.status}`);
  }
  if (result?.error !== false || !Array.isArray(result?.data)) {
    throw new Error(result?.message || "Format respons API tidak sesuai.");
  }
  return result.data;
}

export function useFormasi() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setData(await requestFormasi());
      setLastUpdated(new Date());
    } catch (err) {
      setError(err.message || "Gagal mengambil data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { reload(); }, [reload]);

  return { data, loading, error, lastUpdated, reload };
}
