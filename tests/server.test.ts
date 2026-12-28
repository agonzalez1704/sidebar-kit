import { expect, test } from "bun:test";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { Sidebar } from "../registry/sidebar-kit/sidebar";

test("server HTML is the same for any saved theme, so hydration never breaks", () => {
  const html = (theme: "light" | "dark") =>
    renderToString(
      createElement(Sidebar, {
        theme,
        onThemeChange() {},
        currentPath: "/",
        brand: { name: "App", logo: "A" },
        groups: [{ id: "g", items: [{ id: "home", label: "Inicio", href: "/", icon: "M4 12h16" }] }],
      }),
    );
  expect(html("light")).toContain("Inicio");
  expect(html("light")).toBe(html("dark"));
});
