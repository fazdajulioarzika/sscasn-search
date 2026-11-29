import { useDeferredValue, useMemo } from "react";
import { MAX_SUGGESTIONS } from "../constants/config";
import { listFieldValues } from "../utils/filtering";
import { normalize } from "../utils/text";

export function useSuggestions({ field, rows, query, open }) {
  const { text, exact } = query.fields[field.key];

  // Daftar pilihan hanya disusun ulang jika kolom LAIN berubah, tidak setiap ketikan di kolom ini.
  const otherFields = { ...query.fields, [field.key]: null };
  const signature = JSON.stringify([query.keyword, otherFields]);
  const options = useMemo(
    () => (open ? listFieldValues(rows, query, field.key) : []),
    // `query` sengaja diwakili oleh `signature`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [open, rows, signature, field.key]
  );

  const search = useDeferredValue(exact ? "" : normalize(text));
  const matches = useMemo(
    () => options.filter(([, norm]) => norm.includes(search)).map(([raw]) => raw),
    [options, search]
  );

  return { visible: matches.slice(0, MAX_SUGGESTIONS), total: matches.length };
}
