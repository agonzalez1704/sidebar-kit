import { expect, test } from "bun:test";
import {
  applyChange,
  filterItems,
  findActive,
  findParent,
  nextIndex,
  orderPinned,
  type SidebarGroup,
} from "../registry/sidebar-kit/sidebar-logic.ts";

const icon = "M0 0h24";
const groups: SidebarGroup[] = [
  {
    id: "g",
    items: [
      { id: "home", label: "Inicio", href: "/", icon },
      { id: "admin", label: "Admin", href: "/admin", icon },
      { id: "orders", label: "Pedidos", href: "/admin/pedidos", icon },
      { id: "sales", label: "Ventas", href: "/ventas", icon },
      {
        id: "config",
        label: "Configuración",
        href: "/config",
        icon,
        items: [
          { id: "mail", label: "Correo", href: "/config/correo" },
          { id: "off", label: "Correo viejo", href: "/config/viejo", disabled: true },
        ],
      },
    ],
  },
];

test("active: longest match at a segment boundary", () => {
  expect(findActive(groups, "/admin")).toBe("admin");
  expect(findActive(groups, "/admin/pedidos/7")).toBe("orders");
  expect(findActive(groups, "/admin/otros")).toBe("admin");
  expect(findActive(groups, "/ventas/?q=1#x")).toBe("sales");
  expect(findActive(groups, "/ventas-x")).toBeUndefined();
  expect(findActive(groups, "/")).toBe("home");
  expect(findActive(groups, "/nada")).toBeUndefined();
  expect(findParent(groups, "mail")).toBe("config");
  expect(findParent(groups, "home")).toBeUndefined();
});

test("filter: ignores accents and case, searches children", () => {
  expect(filterItems(groups, "  ")).toBeNull();
  const own = filterItems(groups, "CONFIGURACION")!;
  expect([...own.visible].sort()).toEqual(["config", "mail", "off"]);
  expect(own.count).toBe(1);
  const child = filterItems(groups, "corr")!;
  expect([...child.open]).toEqual(["config"]);
  expect(child.first).toBe("mail");
  expect(filterItems(groups, "viejo")!.first).toBeUndefined();
  expect(filterItems(groups, "zzz")!.count).toBe(0);
});

test("pinned first, stable, and reversible", () => {
  const ids = (list: { id: string }[]) => list.map((i) => i.id).join();
  let next = applyChange(applyChange(groups, { id: "sales", pinned: true }), { id: "admin", pinned: true });
  expect(ids(orderPinned(next[0].items))).toBe("admin,sales,home,orders,config");
  next = applyChange(applyChange(next, { id: "admin", pinned: false }), { id: "sales", pinned: false });
  expect(ids(orderPinned(next[0].items))).toBe(ids(groups[0].items));
  expect(applyChange(groups, { id: "mail", label: "X" })[0].items[4].items![0].label).toBe("X");
});

test("arrows stop at the ends", () => {
  expect(nextIndex("ArrowDown", 4, 5)).toBe(4);
  expect(nextIndex("ArrowUp", 0, 5)).toBe(0);
  expect(nextIndex("End", 0, 5)).toBe(4);
  expect(nextIndex("a", 0, 5)).toBe(-1);
});
