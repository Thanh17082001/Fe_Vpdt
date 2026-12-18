/** Case- and accent-insensitive text for Vietnamese search ("luong" finds "lương"). */
export const normalizeText = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase();

export function toggleKeys(
  selected: ReadonlySet<string>,
  keys: Iterable<string>,
  isOn: boolean,
): Set<string> {
  const next = new Set(selected);
  for (const key of keys) {
    if (isOn) next.add(key);
    else next.delete(key);
  }
  return next;
}

export function diffKeys(initial: ReadonlySet<string>, current: ReadonlySet<string>) {
  const added = [...current].filter((key) => !initial.has(key)).length;
  const removed = [...initial].filter((key) => !current.has(key)).length;
  return { added, removed };
}
