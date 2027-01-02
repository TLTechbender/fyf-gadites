export function cx(
  ...classes: Array<string | false | null | undefined>
): string {
  return classes.filter(Boolean).join(" ");
}

export function getAtPath(obj: unknown, path: string): unknown {
  return path.split(".").reduce<unknown>((acc, part) => {
    if (acc == null) return undefined;
    if (Array.isArray(acc)) return acc[Number(part)];
    return (acc as Record<string, unknown>)[part];
  }, obj);
}

export function setAtPath<T>(obj: T, path: string, value: unknown): T {
  const parts = path.split(".");
  const clone = (node: unknown): unknown => {
    if (Array.isArray(node)) return [...node];
    if (node && typeof node === "object")
      return { ...(node as Record<string, unknown>) };
    return node;
  };
  const root = clone(obj);
  let cursor = root as Record<string, unknown> | unknown[];
  for (let i = 0; i < parts.length - 1; i++) {
    const part = parts[i];
    const key = Array.isArray(cursor) ? Number(part) : part;
    const next = clone(
      (cursor as Record<string | number, unknown>)[key as string],
    );
    (cursor as Record<string | number, unknown>)[key as string] = next;
    cursor = next as Record<string, unknown> | unknown[];
  }
  const last = parts[parts.length - 1];
  (cursor as Record<string | number, unknown>)[
    Array.isArray(cursor) ? Number(last) : last
  ] = value;
  return root as T;
}
