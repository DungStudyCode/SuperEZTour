/**
 * Stable-ID Media Sort Controller (M04 / M07)
 * Never depends on array index as identity; preserves Cover image state cleanly during reorder.
 */
export function reorderById<T extends { id: string }>(items: T[], sourceId: string, targetId: string): T[] {
  if (!sourceId || !targetId || sourceId === targetId) return items;
  const from = items.findIndex((item) => item.id === sourceId);
  const to = items.findIndex((item) => item.id === targetId);
  if (from < 0 || to < 0 || from === to) return items;
  const next = [...items];
  const [moved] = next.splice(from, 1);
  next.splice(to, 0, moved);
  return next;
}

export function moveByStep<T extends { id: string }>(items: T[], id: string, delta: -1 | 1): T[] {
  const index = items.findIndex((item) => item.id === id);
  const target = index + delta;
  if (index < 0 || target < 0 || target >= items.length) return items;
  const next = [...items];
  const [moved] = next.splice(index, 1);
  next.splice(target, 0, moved);
  return next;
}
