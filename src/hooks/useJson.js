import { useEffect, useState } from "react";

// File yang sudah diunduh disimpan selama halaman terbuka.
const cache = new Map();

function loadJson(url) {
  if (!cache.has(url)) {
    const request = fetch(url).then(async (response) => {
      if (!response.ok) throw new Error(`File data tidak ditemukan (HTTP ${response.status}).`);
      try {
        return await response.json();
      } catch {
        throw new Error("File data tidak ditemukan atau bukan JSON.");
      }
    });
    request.catch(() => cache.delete(url));
    cache.set(url, request);
  }
  return cache.get(url);
}

// `transform` harus fungsi yang tetap (dibuat di luar komponen). `url` boleh null.
export function useJson(url, transform) {
  const [result, setResult] = useState({ url: null, data: null, error: "" });

  useEffect(() => {
    if (!url) return undefined;
    let active = true;
    loadJson(url)
      .then((json) => active && setResult({ url, data: transform(json), error: "" }))
      .catch((error) => active && setResult({ url, data: null, error: error.message }));
    return () => { active = false; };
  }, [url, transform]);

  const ready = Boolean(url) && result.url === url;

  return {
    data: ready ? result.data : null,
    loading: Boolean(url) && !ready,
    error: ready ? result.error : ""
  };
}
