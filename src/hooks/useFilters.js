import { useState } from "react";
import { EMPTY_QUERY } from "../constants/filters";

// `draft` = isian di form. `applied` = filter yang sedang dipakai pada hasil.
export function useFilters() {
  const [draft, setDraft] = useState(EMPTY_QUERY);
  const [applied, setApplied] = useState(EMPTY_QUERY);

  const setKeyword = (keyword) => setDraft((old) => ({ ...old, keyword }));

  const setField = (key, value) =>
    setDraft((old) => ({ ...old, fields: { ...old.fields, [key]: value } }));

  const setExtra = (key, value) =>
    setDraft((old) => ({ ...old, extra: { ...old.extra, [key]: value } }));

  const apply = () => setApplied(draft);

  const reset = () => {
    setDraft(EMPTY_QUERY);
    setApplied(EMPTY_QUERY);
  };

  const hasPending = JSON.stringify(draft) !== JSON.stringify(applied);

  return { draft, applied, hasPending, setKeyword, setField, setExtra, apply, reset };
}
