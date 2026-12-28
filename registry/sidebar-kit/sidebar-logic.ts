import type { IconNode } from "morphicons";

/** Icon data from "lucide", or the `d` of a stroked path on a 24×24 grid. */
export type SidebarIcon = IconNode | string;

export type SidebarItem = {
  id: string;
  label: string;
  badge?: string | number;
  disabled?: boolean;
  pinned?: boolean;
  /** Shows the "…" menu, with one action per callback the app passes. */
  editable?: boolean;
} & ({ href: string; onSelect?: never } | { href?: never; onSelect?: () => void });

export type SidebarParent = SidebarItem & {
  icon: SidebarIcon;
  /** The icon morphs into this one while the item is active. */
  activeIcon?: SidebarIcon;
  items?: SidebarItem[];
};

export type SidebarGroup = {
  id: string;
  title?: string;
  divider?: boolean;
  items: SidebarParent[];
};

const flatten = (groups: SidebarGroup[]): SidebarItem[] =>
  groups.flatMap((g) => g.items.flatMap((item) => [item, ...(item.items ?? [])]));

const cleanPath = (path: string) => path.replace(/[?#].*$/, "").replace(/(.)\/+$/, "$1") || "/";

/** The longest href that equals the path, or contains it up to a "/", wins. */
export function findActive(groups: SidebarGroup[], currentPath: string): string | undefined {
  const path = cleanPath(currentPath);
  let best: { id: string; length: number } | undefined;
  for (const { id, href } of flatten(groups)) {
    if (!href) continue;
    const target = cleanPath(href);
    const matches = path === target || (target !== "/" && path.startsWith(`${target}/`));
    if (matches && target.length > (best?.length ?? 0)) best = { id, length: target.length };
  }
  return best?.id;
}

export function findParent(groups: SidebarGroup[], id: string | undefined): string | undefined {
  return groups.flatMap((g) => g.items).find((item) => item.items?.some((child) => child.id === id))?.id;
}

const fold = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();

export type SidebarFilter = { visible: Set<string>; open: Set<string>; first?: string; count: number };

/** null when there is nothing to filter by. A matching parent keeps its children. */
export function filterItems(groups: SidebarGroup[], query: string): SidebarFilter | null {
  const needle = fold(query);
  if (!needle) return null;
  const visible = new Set<string>();
  const open = new Set<string>();
  const matches: SidebarItem[] = [];
  for (const parent of groups.flatMap((g) => g.items)) {
    const own = fold(parent.label).includes(needle);
    const children = (parent.items ?? []).filter((child) => fold(child.label).includes(needle));
    if (own) {
      matches.push(parent);
      parent.items?.forEach((child) => visible.add(child.id));
    }
    if (children.length) {
      matches.push(...children);
      children.forEach((child) => visible.add(child.id));
      open.add(parent.id);
    }
    if (own || children.length) visible.add(parent.id);
  }
  return { visible, open, first: matches.find((item) => !item.disabled)?.id, count: matches.length };
}

/** Pinned first; both halves keep the order the app sent. */
export const orderPinned = <T extends SidebarItem>(items: T[]): T[] => [
  ...items.filter((item) => item.pinned),
  ...items.filter((item) => !item.pinned),
];

export type SidebarChange = { id: string; pinned?: boolean; label?: string };

export function applyChange(groups: SidebarGroup[], { id, ...change }: SidebarChange): SidebarGroup[] {
  const patch = <T extends SidebarItem>(item: T): T => (item.id === id ? { ...item, ...change } : item);
  return groups.map((group) => ({
    ...group,
    items: group.items.map((item) => patch({ ...item, items: item.items?.map(patch) })),
  }));
}

/** Where an arrow key lands, or -1 when the key is not ours. Does not wrap. */
export function nextIndex(key: string, index: number, length: number): number {
  if (key === "ArrowDown") return Math.min(index + 1, length - 1);
  if (key === "ArrowUp") return Math.max(index - 1, 0);
  if (key === "Home") return 0;
  if (key === "End") return length - 1;
  return -1;
}
