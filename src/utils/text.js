export const clean = (value) => String(value ?? "").trim();

export const normalize = (value) => clean(value).toLocaleLowerCase("id").replace(/\s+/g, " ");

export const collator = new Intl.Collator("id", { numeric: true, sensitivity: "base" });

export const toPositiveNumber = (value) => (Number(value) > 0 ? Number(value) : null);
