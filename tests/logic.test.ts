import assert from "node:assert/strict";
import { test } from "node:test";
import {
  applyChange, filterItems, findActive, findParent, nextIndex, orderPinned, type SidebarGroup,
} from "../registry/sidebar-kit/sidebar-logic.ts";

const icon = "M0 0h24";
const groups: SidebarGroup[] = [
  { id: "g", items: [
    { id: "home", label: "Inicio", href: "/", icon },
    { id: "admin", label: "Admin", href: "/admin", icon },
    { id: "orders", label: "Pedidos", href: "/admin/pedidos", icon },
    { id: "sales", label: "Ventas", href: "/ventas", icon },
    { id: "config", label: "Configuración", href: "/config", icon, items: [
      { id: "mail", label: "Correo", href: "/config/correo" },
      { id: "off", label: "Correo viejo", href: "/config/viejo", disabled: true },
    ] },
  ] },
];

test("active: longest match at a segment boundary", () => {
  assert.equal(findActive(groups, "/admin"), "admin");
  assert.equal(findActive(groups, "/admin/pedidos/7"), "orders");
  assert.equal(findActive(groups, "/admin/otros"), "admin");
  assert.equal(findActive(groups, "/ventas/?q=1#x"), "sales");
  assert.equal(findActive(groups, "/ventas-x"), undefined);
  assert.equal(findActive(groups, "/"), "home");
  assert.equal(findActive(groups, "/nada"), undefined);
  assert.equal(findParent(groups, "mail"), "config");
  assert.equal(findParent(groups, "home"), undefined);
});

test("filter: ignores accents and case, searches children", () => {
  assert.equal(filterItems(groups, "  "), null);
  const own = filterItems(groups, "CONFIGURACION")!;
  assert.deepEqual([...own.visible].sort(), ["config", "mail", "off"]);
  assert.equal(own.count, 1);
  const child = filterItems(groups, "corr")!;
  assert.deepEqual([...child.open], ["config"]);
  assert.equal(child.first, "mail");
  assert.equal(filterItems(groups, "viejo")!.first, undefined);
  assert.equal(filterItems(groups, "zzz")!.count, 0);
});

test("pinned first, stable, and reversible", () => {
  const ids = (list: { id: string }[]) => list.map((i) => i.id).join();
  let next = applyChange(applyChange(groups, { id: "sales", pinned: true }), { id: "admin", pinned: true });
  assert.equal(ids(orderPinned(next[0].items)), "admin,sales,home,orders,config");
  next = applyChange(applyChange(next, { id: "admin", pinned: false }), { id: "sales", pinned: false });
  assert.equal(ids(orderPinned(next[0].items)), ids(groups[0].items));
  assert.equal(applyChange(groups, { id: "mail", label: "X" })[0].items[4].items![0].label, "X");
});

test("arrows stop at the ends", () => {
  assert.equal(nextIndex("ArrowDown", 4, 5), 4);
  assert.equal(nextIndex("ArrowUp", 0, 5), 0);
  assert.equal(nextIndex("End", 0, 5), 4);
  assert.equal(nextIndex("a", 0, 5), -1);
});
