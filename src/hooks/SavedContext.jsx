import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import {
  NOTE_LIMIT, SAVED_KEY, parseImport, readStorage, sanitize, snapshotOf, writeStorage
} from "../utils/saved";

const SavedContext = createContext(null);

// Formasi tersimpan disimpan di browser ini (localStorage), tanpa login dan tanpa server.
export function SavedProvider({ children }) {
  const [saved, setSaved] = useState(readStorage);
  const [persistent, setPersistent] = useState(true);
  const first = useRef(true);

  useEffect(() => {
    if (first.current) { first.current = false; return; }
    setPersistent(writeStorage(saved));
  }, [saved]);

  // Perubahan dari tab lain di browser yang sama.
  useEffect(() => {
    const onStorage = (event) => {
      if (event.key === SAVED_KEY || event.key === null) setSaved(readStorage());
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const toggle = useCallback((item) => {
    if (!item?.id) return;
    setSaved((current) => {
      if (current[item.id]) {
        const { [item.id]: _removed, ...rest } = current;
        return rest;
      }
      return { ...current, [item.id]: { savedAt: Date.now(), status: "naksir", note: "", info: snapshotOf(item) } };
    });
  }, []);

  const update = useCallback((id, patch) => {
    setSaved((current) => {
      if (!current[id]) return current;
      const next = { ...current[id], ...patch };
      if (typeof next.note === "string") next.note = next.note.slice(0, NOTE_LIMIT);
      return { ...current, [id]: next };
    });
  }, []);

  const remove = useCallback((id) => {
    setSaved((current) => {
      const { [id]: _removed, ...rest } = current;
      return rest;
    });
  }, []);

  const importText = useCallback((text) => {
    const incoming = parseImport(text);
    let added = 0;
    setSaved((current) => {
      added = Object.keys(incoming).filter((id) => !current[id]).length;
      return sanitize({ ...current, ...incoming });
    });
    return { total: Object.keys(incoming).length, added };
  }, []);

  const value = useMemo(() => ({
    saved, persistent, count: Object.keys(saved).length, toggle, update, remove, importText
  }), [saved, persistent, toggle, update, remove, importText]);

  return <SavedContext.Provider value={value}>{children}</SavedContext.Provider>;
}

export function useSaved() {
  const value = useContext(SavedContext);
  if (!value) throw new Error("useSaved harus dipakai di dalam SavedProvider.");
  return value;
}
