"use client";

import "./sidebar.css";
import {
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useOptimistic,
  useRef,
  useState,
  useSyncExternalStore,
  useTransition,
} from "react";
import { flushSync } from "react-dom";
import { Drawer } from "@base-ui/react/drawer";
import { Menu as Popover } from "@base-ui/react/menu";
import { Tooltip } from "@base-ui/react/tooltip";
import {
  ChevronDown,
  ChevronsUpDown,
  ChevronUp,
  Ellipsis,
  Menu,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Pencil,
  Pin,
  PinOff,
  Search,
  Sun,
  Trash2,
  X,
} from "lucide";
import { MorphIcon } from "morphicons/react";
import {
  applyChange,
  filterItems,
  findActive,
  findParent,
  nextIndex,
  orderPinned,
  type SidebarChange,
  type SidebarGroup,
  type SidebarIcon,
  type SidebarItem,
  type SidebarParent,
} from "./sidebar-logic";

export type { SidebarGroup, SidebarIcon, SidebarItem, SidebarParent } from "./sidebar-logic";

const LABELS = {
  navigation: "Principal",
  search: "Buscar",
  noResults: "Sin resultados",
  results: "resultados",
  collapse: "Encoger el menú",
  expand: "Expandir el menú",
  open: "Abrir el menú",
  close: "Cerrar el menú",
  submenu: "Submenú de",
  actions: "Acciones de",
  pin: "Fijar",
  unpin: "Desfijar",
  pinned: "Fijado",
  rename: "Renombrar",
  delete: "Eliminar",
  error: "No se pudo guardar el cambio",
  theme: "Tema",
  light: "Claro",
  dark: "Oscuro",
  workspace: "Cambiar de espacio",
};
export type SidebarLabels = typeof LABELS;

export type SidebarProps = {
  groups: SidebarGroup[];
  currentPath: string;
  /** Your router's link. Defaults to a plain <a>. */
  renderLink?: (props: React.ComponentProps<"a">) => React.ReactElement;
  brand: { name: string; logo: React.ReactNode; subtitle?: string };
  workspaces?: { id: string; name: string; logo?: React.ReactNode }[];
  onWorkspaceChange?: (id: string) => void;
  /** Puts the collapse button in the sidebar's own header. */
  headerTrigger?: boolean;
  search?: "mod+k" | "/" | "sin-atajo" | false;
  /** The search row and its shortcut call this instead of filtering the menu. */
  onSearch?: () => void;
  onPin?: (id: string, pinned: boolean) => void | Promise<void>;
  onRename?: (id: string, label: string) => void | Promise<void>;
  /** The kit deletes nothing: confirm, delete, and send the new groups. */
  onDelete?: (id: string) => void | Promise<void>;
  theme?: "light" | "dark";
  onThemeChange?: (theme: "light" | "dark") => void;
  footer?: React.ReactNode;
  /** Shown instead of `footer` while collapsed; without it the footer hides. */
  footerCollapsed?: React.ReactNode;
  labels?: Partial<SidebarLabels>;
};

/* ---------- Shared state: the trigger can live anywhere on the page ---------- */

const STORAGE_KEY = "sidebar-kit";
const listeners = new Set<() => void>();
let mobileOpen = false;

const emit = () => listeners.forEach((listener) => listener());
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};
const isCollapsed = () => document.documentElement.dataset.sidebar === "collapsed";

function setCollapsed(collapsed: boolean) {
  if (collapsed) document.documentElement.dataset.sidebar = "collapsed";
  else delete document.documentElement.dataset.sidebar;
  try {
    localStorage.setItem(STORAGE_KEY, collapsed ? "collapsed" : "expanded");
  } catch {
    // Storage blocked: the choice just isn't remembered.
  }
  emit();
}
function setMobileOpen(open: boolean) {
  mobileOpen = open;
  emit();
}

const useCollapsed = () => useSyncExternalStore(subscribe, isCollapsed, () => false);
const useMobileOpen = () =>
  useSyncExternalStore(
    subscribe,
    () => mobileOpen,
    () => false,
  );

const RESTORE = `try{if(localStorage.getItem("${STORAGE_KEY}")==="collapsed")document.documentElement.dataset.sidebar="collapsed"}catch(e){}`;

// Client-rendered apps have no server HTML to carry SidebarScript.
if (typeof document !== "undefined") {
  try {
    if (localStorage.getItem(STORAGE_KEY) === "collapsed") document.documentElement.dataset.sidebar = "collapsed";
  } catch {
    // Same as above.
  }
}

/** Server-rendered apps: put it in <head> so a collapsed sidebar never flashes open. */
export function SidebarScript({ nonce }: { nonce?: string }) {
  return <script nonce={nonce} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: RESTORE }} />;
}

const isShown = (element: Element | null | undefined) => !!element?.getClientRects().length;
const desktopSidebar = () => document.querySelector(".sk-desktop");

/* ---------- Motion ---------- */

const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

function Icon({ icon, label }: { icon: SidebarIcon; label?: string }) {
  return <MorphIcon icon={icon} label={label} size={20} strokeWidth={1.75} spring="snappy" reducedMotion="user" />;
}

/**
 * A highlight that lives inside whichever row owns it, so it follows that row
 * for free. When another row takes over, it starts where the old one was seen.
 */
function Slide({ className, from, ms }: { className: string; from: React.RefObject<DOMRect | null>; ms: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const element = ref.current!;
    const previous = from.current;
    from.current = null;
    if (previous && !reducedMotion()) {
      const now = element.getBoundingClientRect();
      const x = previous.left - now.left;
      const y = previous.top - now.top;
      if (x || y) {
        element.animate(
          { transform: [`translate(${x}px, ${y}px)`, "none"] },
          { duration: ms, easing: "cubic-bezier(.4,0,.2,1)" },
        );
      }
    }
    return () => {
      const box = element.getBoundingClientRect();
      from.current = box;
      // Only a highlight mounted in this same commit may take over.
      queueMicrotask(() => {
        if (from.current === box) from.current = null;
      });
    };
  }, [from, ms]);
  return <span ref={ref} className={className} aria-hidden />;
}

/** Folded content stays in the DOM to animate, out of reach of focus and screen readers. */
const fold = (open: boolean) => ({ "data-open": open, inert: !open });

/* ---------- Trigger ---------- */

export function SidebarTrigger({ className = "", labels }: { className?: string; labels?: Partial<SidebarLabels> }) {
  const collapsed = useCollapsed();
  const drawer = useMobileOpen();
  const text = { ...LABELS, ...labels };
  return (
    <button
      type="button"
      className={`sk-trigger ${className}`}
      onClick={(event) => {
        if (isShown(desktopSidebar())) return setCollapsed(!isCollapsed());
        event.currentTarget.focus(); // Safari doesn't on click, and the drawer returns focus here.
        setMobileOpen(!mobileOpen);
      }}
    >
      {/* CSS shows one of the two, so the breakpoint lives only there. */}
      <span className="sk-when-desktop">
        <Icon icon={collapsed ? PanelLeftOpen : PanelLeftClose} />
        <span className="sk-sr">{collapsed ? text.expand : text.collapse}</span>
      </span>
      <span className="sk-when-mobile">
        <Icon icon={drawer ? X : Menu} />
        <span className="sk-sr">{drawer ? text.close : text.open}</span>
      </span>
    </button>
  );
}

/* ---------- Sidebar ---------- */

type BodyProps = SidebarProps & {
  text: SidebarLabels;
  mobile: boolean;
  collapsed: boolean;
  inputRef: React.RefObject<HTMLInputElement | null>;
  status: string;
  save: (change: SidebarChange, callback: () => void | Promise<void>) => void;
};

export function Sidebar(props: SidebarProps) {
  const { search = "mod+k", onSearch } = props;
  const text = { ...LABELS, ...props.labels };
  const collapsed = useCollapsed();
  const drawer = useMobileOpen();
  const [groups, change] = useOptimistic(props.groups, applyChange);
  const [, startTransition] = useTransition();
  const [status, setStatus] = useState("");
  const desktopInput = useRef<HTMLInputElement>(null);
  const mobileInput = useRef<HTMLInputElement>(null);
  const openOnSearch = useRef(false);

  const save: BodyProps["save"] = (next, callback) => {
    setStatus("");
    startTransition(async () => {
      change(next);
      try {
        await callback();
      } catch {
        setStatus(text.error);
      }
    });
  };

  useEffect(() => {
    if (search !== "mod+k" && search !== "/") return;
    const onKeyDown = (event: KeyboardEvent) => {
      const typing = (event.target as Element).closest?.(
        "input, textarea, select, [contenteditable]:not([contenteditable=false])",
      );
      const hit =
        search === "/"
          ? event.key === "/" && !event.metaKey && !event.ctrlKey && !event.altKey && !typing
          : event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey) && !event.shiftKey && !event.altKey;
      if (!hit || event.defaultPrevented) return;
      event.preventDefault();
      if (onSearch) {
        setMobileOpen(false);
        onSearch();
      } else if (isShown(desktopSidebar())) {
        setCollapsed(false);
        desktopInput.current?.focus();
      } else if (mobileOpen) {
        mobileInput.current?.focus();
      } else {
        openOnSearch.current = true;
        setMobileOpen(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [search, onSearch]);

  useEffect(() => {
    if (!drawer) return;
    const onResize = () => isShown(desktopSidebar()) && setMobileOpen(false);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [drawer]);

  const shared = { ...props, search, groups, text, status, save };
  return (
    <Tooltip.Provider delay={120}>
      <aside className="sk sk-desktop" aria-label={props.brand.name}>
        <SidebarBody {...shared} mobile={false} collapsed={collapsed} inputRef={desktopInput} />
      </aside>
      <Drawer.Root open={drawer} onOpenChange={setMobileOpen} swipeDirection="left">
        <Drawer.Portal>
          <Drawer.Backdrop className="sk-backdrop" />
          <Drawer.Viewport>
            <Drawer.Popup
              className="sk sk-mobile"
              initialFocus={() => {
                const wanted = openOnSearch.current;
                openOnSearch.current = false;
                return wanted ? mobileInput.current : true;
              }}
            >
              <Drawer.Title className="sk-sr">{props.brand.name}</Drawer.Title>
              <SidebarBody {...shared} mobile collapsed={false} inputRef={mobileInput} />
            </Drawer.Popup>
          </Drawer.Viewport>
        </Drawer.Portal>
      </Drawer.Root>
    </Tooltip.Provider>
  );
}

function SidebarBody({
  groups,
  currentPath,
  renderLink = (props) => <a {...props} />,
  brand,
  workspaces,
  onWorkspaceChange,
  headerTrigger,
  search,
  onSearch,
  onPin,
  onRename,
  onDelete,
  theme,
  onThemeChange,
  footer,
  footerCollapsed,
  text,
  mobile,
  collapsed,
  inputRef,
  status,
  save,
}: BodyProps) {
  const uid = useId();
  const list = useRef<HTMLElement>(null);
  const markerFrom = useRef<DOMRect>(null);
  const ringFrom = useRef<DOMRect>(null);
  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState<string>();
  const [renaming, setRenaming] = useState<string>();
  const startedRename = useRef(false);

  const active = findActive(groups, currentPath);
  const activeParent = findParent(groups, active);
  const [opened, setOpened] = useState(() => new Set(activeParent ? [activeParent] : []));
  // Navigating into a submenu opens it.
  const [lastActive, setLastActive] = useState(active);
  if (active !== lastActive) {
    setLastActive(active);
    if (activeParent) setOpened(new Set(opened).add(activeParent));
  }

  const searchKeys = search === "mod+k" ? "Meta+K Control+K" : search === "/" ? "/" : undefined;
  const filter = useMemo(() => filterItems(groups, query), [groups, query]);
  const isOpen = (id: string) => !collapsed && (opened.has(id) || !!filter?.open.has(id));
  // A hidden child lends the highlight to its parent: nothing gets lost.
  const highlighted = activeParent && !isOpen(activeParent) ? activeParent : active;

  const toggle = (id: string, open = !isOpen(id)) => {
    const next = new Set(opened);
    if (open) next.add(id);
    else next.delete(id);
    setOpened(next);
    if (open && collapsed) setCollapsed(false);
  };

  const rows = () =>
    [...(list.current?.querySelectorAll<HTMLElement>("[data-sk-row]") ?? [])].filter((row) => !row.closest("[inert]"));
  const rowOf = (id: string) => list.current?.querySelector<HTMLElement>(`[data-sk-row="${CSS.escape(id)}"]`);

  /* Pinning: remember where every row was, then let them travel from there. */
  const before = useRef<Map<string, number>>(null);
  const items = () => [...(list.current?.querySelectorAll<HTMLElement>("[data-sk-item]") ?? [])];
  const order = JSON.stringify(
    groups.map((g) => orderPinned(g.items).map((i) => [i.id, i.items && orderPinned(i.items).map((c) => c.id)])),
  );
  useLayoutEffect(() => {
    const tops = before.current;
    before.current = null;
    if (!tops || reducedMotion()) return;
    for (const item of items()) {
      const top = tops.get(item.dataset.skItem!);
      const y = top === undefined ? 0 : top - item.offsetTop;
      if (y)
        item.animate(
          { transform: [`translateY(${y}px)`, "none"] },
          { duration: 240, easing: "cubic-bezier(.4,0,.2,1)" },
        );
    }
  }, [order]);

  /* Deleting: once the app stops sending the item, focus its neighbour. */
  const deleting = useRef<{ id: string; next?: string }>(null);
  useEffect(() => {
    const gone = deleting.current;
    if (!gone || rowOf(gone.id)) return;
    deleting.current = null;
    const frame = requestAnimationFrame(() => {
      const lost = !document.activeElement || document.activeElement === document.body;
      if (lost && gone.next) rowOf(gone.next)?.focus();
    });
    return () => cancelAnimationFrame(frame);
  }, [order]);

  const remove = (id: string) => {
    const ids = rows().map((row) => row.dataset.skRow!);
    const index = ids.indexOf(id);
    deleting.current = { id, next: ids[index + 1] ?? ids[index - 1] };
    save({ id }, () => onDelete!(id));
  };

  const onListKeyDown = (event: React.KeyboardEvent) => {
    const row = event.target as HTMLElement;
    const id = row.dataset.skRow;
    if (!id || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    const visible = rows();
    const next = nextIndex(event.key, visible.indexOf(row), visible.length);
    const isParent = groups.some((g) => g.items.some((item) => item.id === id && item.items?.length));
    if (next >= 0) visible[next].focus();
    else if (event.key === "ArrowRight" && isParent) toggle(id, true);
    else if (event.key === "ArrowLeft" && isParent) toggle(id, false);
    else if (event.key === "ArrowLeft" && findParent(groups, id)) rowOf(findParent(groups, id)!)?.focus();
    else return;
    event.preventDefault();
  };

  const onSearchKeyDown = (event: React.KeyboardEvent) => {
    if (event.nativeEvent.isComposing) return;
    if (event.key === "ArrowDown") rows()[0]?.focus();
    else if (event.key === "Enter" && filter?.first) rowOf(filter.first)?.click();
    else if (event.key === "Escape" && query) {
      setQuery("");
      event.stopPropagation(); // Clears first; a second Escape closes the drawer.
    } else return;
    event.preventDefault();
  };

  const finishRename = (item: SidebarItem, value: string | null, refocus: boolean) => {
    const label = value?.trim();
    flushSync(() => setRenaming(undefined));
    if (refocus) rowOf(item.id)?.focus();
    if (label && label !== item.label) save({ id: item.id, label }, () => onRename!(item.id, label));
  };

  const renderRow = (item: SidebarItem | SidebarParent, parent?: SidebarParent) => {
    const { id, label, badge, disabled, href } = item;
    const top = "icon" in item ? item : undefined;
    const children = top?.items?.length ? orderPinned(top.items) : undefined;
    const open = isOpen(id);
    const lit = id === highlighted;
    const editing = renaming === id;
    const icon = top && (
      <span className="sk-icon">
        <Icon icon={lit && top.activeIcon ? top.activeIcon : top.icon} />
      </span>
    );
    const chevron = <Icon icon={open ? ChevronUp : ChevronDown} />;

    const onClick = () => {
      item.onSelect?.();
      if (children && (!href || collapsed)) toggle(id);
      if (children && !href) return;
      setQuery("");
      if (mobile) setMobileOpen(false);
    };

    const props = {
      className: "sk-link",
      "data-sk-row": disabled ? undefined : id,
      "aria-current": id === active ? ("page" as const) : lit ? ("true" as const) : undefined,
      children: (
        <>
          {icon}
          <span className="sk-label">{label}</span>
          {badge !== undefined && <span className="sk-badge">{badge}</span>}
          {children && !href && <span className="sk-chevron">{chevron}</span>}
        </>
      ),
    };
    const link = disabled ? (
      <span {...props} role={href ? "link" : "button"} aria-disabled />
    ) : href ? (
      renderLink({ ...props, href, onClick })
    ) : (
      <button {...props} type="button" onClick={onClick} aria-expanded={children && open} />
    );

    const actions =
      item.editable &&
      !disabled &&
      [
        onPin && {
          icon: item.pinned ? PinOff : Pin,
          label: item.pinned ? text.unpin : text.pin,
          run: () => {
            before.current = new Map(items().map((el) => [el.dataset.skItem!, el.offsetTop]));
            save({ id, pinned: !item.pinned }, () => onPin(id, !item.pinned));
          },
        },
        onRename && {
          icon: Pencil,
          label: text.rename,
          run: () => {
            startedRename.current = true;
            setRenaming(id);
          },
        },
        onDelete && { icon: Trash2, label: text.delete, danger: true, run: () => remove(id) },
      ].filter((action) => !!action);

    return (
      <li key={id} className="sk-fold" data-sk-item={id} {...fold(!filter || filter.visible.has(id))}>
        <div className="sk-fold-in">
          <div
            className="sk-row"
            data-lit={lit || undefined}
            data-child={parent ? "" : undefined}
            data-editing={editing || undefined}
            data-disabled={disabled || undefined}
          >
            {lit && <Slide className="sk-marker" from={markerFrom} ms={280} />}
            {focused === id && <Slide className="sk-ring" from={ringFrom} ms={120} />}
            {editing ? (
              <span className="sk-link">
                {icon}
                <RenameField
                  label={`${text.rename} ${label}`}
                  value={label}
                  onDone={(value, key) => finishRename(item, value, key)}
                />
              </span>
            ) : (
              <Tooltip.Root disabled={!collapsed}>
                <Tooltip.Trigger render={link} />
                <Tooltip.Portal>
                  <Tooltip.Positioner side="right" sideOffset={12} className="sk-layer">
                    <Tooltip.Popup className="sk-tooltip">
                      {label}
                      {badge !== undefined && <span>{badge}</span>}
                    </Tooltip.Popup>
                  </Tooltip.Positioner>
                </Tooltip.Portal>
              </Tooltip.Root>
            )}
            {item.pinned && (
              <span className="sk-pin">
                <Icon icon={Pin} label={text.pinned} />
              </span>
            )}
            {children && href && !disabled && (
              <button
                type="button"
                className="sk-action"
                aria-label={`${text.submenu} ${label}`}
                aria-expanded={open}
                onClick={() => toggle(id)}
              >
                {chevron}
              </button>
            )}
            {!!actions && actions.length > 0 && !editing && (
              <Popover.Root>
                <Popover.Trigger className="sk-action sk-more" aria-label={`${text.actions} ${label}`}>
                  <Icon icon={Ellipsis} />
                </Popover.Trigger>
                <Popover.Portal>
                  <Popover.Positioner side="bottom" align="start" sideOffset={4} className="sk-layer">
                    <Popover.Popup
                      className="sk-menu"
                      finalFocus={() => {
                        const stay = startedRename.current;
                        startedRename.current = false;
                        return !stay;
                      }}
                    >
                      {actions.map((action) => (
                        <Popover.Item
                          key={action.label}
                          className="sk-menu-item"
                          data-danger={"danger" in action || undefined}
                          onClick={action.run}
                        >
                          <Icon icon={action.icon} />
                          {action.label}
                        </Popover.Item>
                      ))}
                    </Popover.Popup>
                  </Popover.Positioner>
                </Popover.Portal>
              </Popover.Root>
            )}
          </div>
          {children && (
            <div className="sk-fold" {...fold(open)}>
              <div className="sk-fold-in">
                <ul className="sk-sub" aria-label={label}>
                  {children.map((child) => renderRow(child, top))}
                </ul>
              </div>
            </div>
          )}
        </div>
      </li>
    );
  };

  const brandContent = (
    <>
      <span className="sk-logo">{brand.logo}</span>
      <span className="sk-label">
        <span className="sk-name">{brand.name}</span>
        {brand.subtitle && <span className="sk-subtitle">{brand.subtitle}</span>}
      </span>
    </>
  );

  return (
    <>
      <div className="sk-header" data-trigger={(headerTrigger && !mobile) || undefined}>
        {workspaces?.length ? (
          <Popover.Root>
            <Popover.Trigger className="sk-brand">
              {brandContent}
              <span className="sk-sr">{text.workspace}</span>
              <span className="sk-chevron">
                <Icon icon={ChevronsUpDown} />
              </span>
            </Popover.Trigger>
            <Popover.Portal>
              <Popover.Positioner side="bottom" align="start" sideOffset={4} className="sk-layer">
                <Popover.Popup className="sk-menu">
                  {workspaces.map((workspace) => (
                    <Popover.Item
                      key={workspace.id}
                      className="sk-menu-item"
                      onClick={() => onWorkspaceChange?.(workspace.id)}
                    >
                      {workspace.logo}
                      {workspace.name}
                    </Popover.Item>
                  ))}
                </Popover.Popup>
              </Popover.Positioner>
            </Popover.Portal>
          </Popover.Root>
        ) : (
          <div className="sk-brand">{brandContent}</div>
        )}
        {(headerTrigger || mobile) && <SidebarTrigger labels={text} />}
      </div>

      {search && onSearch && (
        <Tooltip.Root disabled={!collapsed}>
          <Tooltip.Trigger
            className="sk-search"
            aria-label={text.search}
            aria-haspopup="dialog"
            aria-keyshortcuts={searchKeys}
            onClick={() => {
              setMobileOpen(false);
              onSearch();
            }}
          >
            <span className="sk-icon">
              <Icon icon={Search} />
            </span>
            <span className="sk-label">{text.search}</span>
            {search !== "sin-atajo" && !mobile && <Shortcut keys={search} />}
          </Tooltip.Trigger>
          <Tooltip.Portal>
            <Tooltip.Positioner side="right" sideOffset={12} className="sk-layer">
              <Tooltip.Popup className="sk-tooltip">{text.search}</Tooltip.Popup>
            </Tooltip.Positioner>
          </Tooltip.Portal>
        </Tooltip.Root>
      )}
      {search && !onSearch && (
        <div className="sk-search" onClick={() => inputRef.current?.focus()}>
          <span className="sk-icon">
            <Icon icon={Search} />
          </span>
          <input
            ref={inputRef}
            type="text"
            role="searchbox"
            aria-label={text.search}
            aria-keyshortcuts={searchKeys}
            placeholder={text.search}
            autoComplete="off"
            spellCheck={false}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={onSearchKeyDown}
          />
          {!query && search !== "sin-atajo" && !mobile && <Shortcut keys={search} />}
          <Tooltip.Root disabled={!collapsed}>
            <Tooltip.Trigger
              className="sk-search-open"
              aria-label={text.search}
              onClick={() => {
                setCollapsed(false);
                inputRef.current?.focus();
              }}
            />
            <Tooltip.Portal>
              <Tooltip.Positioner side="right" sideOffset={12} className="sk-layer">
                <Tooltip.Popup className="sk-tooltip">{text.search}</Tooltip.Popup>
              </Tooltip.Positioner>
            </Tooltip.Portal>
          </Tooltip.Root>
        </div>
      )}

      {theme && onThemeChange && <ThemeControl theme={theme} onChange={onThemeChange} text={text} />}

      <nav
        ref={list}
        className="sk-list"
        aria-label={text.navigation}
        onKeyDown={onListKeyDown}
        onFocus={({ target }) => setFocused(target.matches(":focus-visible") ? target.dataset.skRow : undefined)}
        onBlur={() => setFocused(undefined)}
      >
        {groups.map((group) => (
          <div
            key={group.id}
            className="sk-fold sk-group"
            {...fold(!filter || group.items.some((item) => filter.visible.has(item.id)))}
          >
            <div className="sk-fold-in">
              {group.divider && <div className="sk-divider" />}
              {group.title && (
                <div className="sk-title" id={`${uid}-${group.id}`}>
                  {group.title}
                </div>
              )}
              <ul aria-labelledby={group.title && `${uid}-${group.id}`}>
                {orderPinned(group.items).map((item) => renderRow(item))}
              </ul>
            </div>
          </div>
        ))}
        {filter?.count === 0 && <p className="sk-empty">{text.noResults}</p>}
      </nav>

      {footer && (
        <div className="sk-footer" data-expanded>
          {footer}
        </div>
      )}
      {footerCollapsed && !mobile && (
        <div className="sk-footer" data-collapsed>
          {footerCollapsed}
        </div>
      )}
      <div className="sk-sr" role="status">
        {status || (filter && (filter.count ? `${filter.count} ${text.results}` : text.noResults))}
      </div>
    </>
  );
}

function RenameField({
  label,
  value,
  onDone,
}: {
  label: string;
  value: string;
  onDone: (value: string | null, byKey: boolean) => void;
}) {
  const ref = useRef<HTMLInputElement>(null);
  const done = useRef(false);
  useLayoutEffect(() => {
    ref.current!.focus();
    ref.current!.select();
  }, []);
  const finish = (result: string | null, byKey: boolean) => {
    if (done.current) return; // Removing a focused field fires blur too.
    done.current = true;
    onDone(result, byKey);
  };
  return (
    <input
      ref={ref}
      className="sk-rename"
      aria-label={label}
      defaultValue={value}
      onBlur={(event) => finish(event.target.value, false)}
      onKeyDown={(event) => {
        if (event.nativeEvent.isComposing) return;
        if (event.key === "Enter") finish(event.currentTarget.value, true);
        else if (event.key === "Escape") finish(null, true);
        else return;
        event.preventDefault();
        event.stopPropagation();
      }}
    />
  );
}

const never = () => () => {};
const isApple = () => /Mac|iPhone|iPad/.test(navigator.platform);

function Shortcut({ keys }: { keys: "mod+k" | "/" }) {
  const apple = useSyncExternalStore(never, isApple, () => true);
  return (
    <kbd className="sk-kbd" aria-hidden>
      {keys === "/" ? "/" : apple ? "⌘K" : "Ctrl K"}
    </kbd>
  );
}

function ThemeControl({
  theme: current,
  onChange,
  text,
}: {
  theme: "light" | "dark";
  onChange: (theme: "light" | "dark") => void;
  text: SidebarLabels;
}) {
  const from = useRef<DOMRect>(null);
  // The server can't know a theme saved in the browser: mark none until hydrated.
  const theme = useSyncExternalStore(
    never,
    () => current,
    () => undefined,
  );

  const change = (next: "light" | "dark", event: React.MouseEvent) => {
    if (next === theme) return;
    const apply = () => flushSync(() => onChange(next));
    if (!document.startViewTransition || reducedMotion()) return apply();
    const box = event.currentTarget.getBoundingClientRect();
    // A keyboard "click" has no coordinates: grow from the button instead.
    const x = event.detail ? event.clientX : box.left + box.width / 2;
    const y = event.detail ? event.clientY : box.top + box.height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const root = document.documentElement;
    root.dataset.skReveal = "";
    const transition = document.startViewTransition(apply);
    transition.ready
      .then(() =>
        root.animate(
          { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          { duration: 320, easing: "ease-in-out", pseudoElement: "::view-transition-new(root)" },
        ),
      )
      .catch(() => {}); // Skipped by the browser: the theme already changed.
    transition.finished.finally(() => delete root.dataset.skReveal);
  };

  const other = theme === "dark" ? "light" : "dark";
  return (
    <div className="sk-theme">
      <div className="sk-segments" role="group" aria-label={text.theme}>
        {(["light", "dark"] as const).map((option) => (
          <button key={option} type="button" aria-pressed={theme === option} onClick={(event) => change(option, event)}>
            {theme === option && <Slide className="sk-segment" from={from} ms={280} />}
            <Icon icon={option === "light" ? Sun : Moon} />
            {text[option]}
          </button>
        ))}
      </div>
      <button
        type="button"
        className="sk-theme-single"
        aria-label={`${text.theme}: ${text[other]}`}
        onClick={(event) => change(other, event)}
      >
        <Icon icon={theme === "dark" ? Moon : Sun} />
      </button>
    </div>
  );
}
