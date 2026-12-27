import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { createServer } from "vite";

test("server HTML is the same for any saved theme, so hydration never breaks", async () => {
  const vite = await createServer({ configFile: false, logLevel: "error", appType: "custom", server: { middlewareMode: true, hmr: false, ws: false } });
  try {
    const { Sidebar } = await vite.ssrLoadModule("/registry/sidebar-kit/sidebar.tsx");
    const html = (theme: string) =>
      renderToString(
        createElement(Sidebar, {
          theme, onThemeChange() {}, currentPath: "/", brand: { name: "App", logo: "A" },
          groups: [{ id: "g", items: [{ id: "home", label: "Inicio", href: "/", icon: "M4 12h16" }] }],
        }),
      );
    assert.match(html("light"), /Inicio/);
    assert.equal(html("light"), html("dark"));
  } finally {
    await vite.close();
  }
});
