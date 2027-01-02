function isPlainObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

/** Recursively merge a JSONB override onto a typed base (arrays replace, undefined skips). */
export function mergeDeep<T extends Record<string, unknown>>(
  base: T,
  override: unknown,
): T {
  if (!isPlainObject(override)) return base;
  const out: Record<string, unknown> = { ...base };
  for (const [key, value] of Object.entries(override)) {
    if (value === undefined) continue;
    const prev = out[key];
    out[key] =
      isPlainObject(prev) && isPlainObject(value)
        ? mergeDeep(prev, value)
        : value;
  }
  return out as T;
}
