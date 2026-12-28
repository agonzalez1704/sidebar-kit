import { readFileSync } from "node:fs";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const bar = (page: Page) => page.locator(".sk-desktop");
const row = (page: Page, id: string) => bar(page).locator(`[data-sk-row="${id}"]`);
const item = (page: Page, id: string) => bar(page).locator(`[data-sk-item="${id}"]`);
const search = (page: Page) => bar(page).getByRole("searchbox");
const trigger = (page: Page) => page.locator("main .sk-trigger");
const left = (page: Page, selector: string) =>
  page.locator(selector).evaluateAll((els) => els.map((el) => el.getBoundingClientRect().left));
/** Waits for every CSS transition and scripted animation to end. */
const settle = (page: Page) =>
  page.evaluate(async () => {
    await new Promise(requestAnimationFrame);
    await new Promise(requestAnimationFrame);
    await Promise.allSettled(document.getAnimations().map((a) => a.finished));
  });
const textLeft = (page: Page) =>
  page.locator(".sk-desktop .sk-title").evaluateAll((els) =>
    els.map((el) => {
      const range = document.createRange();
      range.selectNodeContents(el);
      return range.getBoundingClientRect().left;
    }),
  );
const menuFor = async (page: Page, id: string) => {
  await item(page, id).locator(".sk-row").hover();
  await item(page, id).locator(".sk-more").click();
};

test("F01 header: with and without workspaces", async ({ page }) => {
  await page.goto("/");
  await bar(page)
    .getByRole("button", { name: /Mi aplicación/ })
    .click();
  await expect(page.getByRole("menuitem", { name: "Otro equipo" })).toBeVisible();
  await page.goto("/?plain");
  await expect(bar(page).locator(".sk-brand")).toHaveJSProperty("tagName", "DIV");
  await expect(bar(page).locator(".sk-theme")).toHaveCount(0);
});

test("F02 F05 F09 F11 structure and names", async ({ page }) => {
  await page.goto("/");
  await expect(bar(page).getByRole("list", { name: "Menú" })).toBeVisible();
  await expect(bar(page).getByRole("link", { name: /^Inicio$/ })).toHaveAttribute("aria-current", "page");
  await expect(bar(page).locator('[aria-current="page"]')).toHaveCount(1);
  await expect(row(page, "email").locator(".sk-badge")).toHaveText("0");
  await expect(row(page, "home").locator(".sk-badge")).toHaveCount(0);
  await expect(bar(page).locator(".sk-divider")).toHaveCount(1);
  await expect(bar(page).getByRole("link", { name: "Avisos" })).toHaveAttribute("aria-disabled", "true");
});

test("F04 F13 titles, icons and search share one edge, and icons never move", async ({ page }) => {
  await page.goto("/");
  const icons = await left(page, ".sk-desktop .sk-icon");
  expect(new Set([...icons, ...(await textLeft(page))].map((x) => x.toFixed(2)))).toEqual(new Set(["22.00"]));
  const widths = [(await bar(page).boundingBox())!.width];
  await trigger(page).click();
  await page.waitForTimeout(150);
  expect(await left(page, ".sk-desktop .sk-icon")).toEqual(icons);
  await settle(page);
  expect(await left(page, ".sk-desktop .sk-icon")).toEqual(icons);
  widths.push((await bar(page).boundingBox())!.width);
  expect(widths).toEqual([265, 65]); // 264 and 64, plus the border.
});

test("F06 search and footer stay put while the list scrolls", async ({ page }) => {
  await page.setViewportSize({ width: 1200, height: 600 });
  await page.goto("/?many");
  await row(page, "m59").scrollIntoViewIfNeeded();
  await expect(row(page, "m59")).toBeInViewport();
  await expect(search(page)).toBeInViewport({ ratio: 1 });
  await expect(bar(page).getByText("Ana Bravo")).toBeInViewport({ ratio: 1 });
});

test("F08 hover paints the whole row", async ({ page }) => {
  await page.goto("/");
  const box = bar(page).locator('[data-sk-item="people"] .sk-row');
  await box.hover();
  await expect(box).toHaveCSS("background-color", "rgb(231, 231, 231)");
});

test("F10 one highlight slides to the new row", async ({ page }) => {
  await page.goto("/");
  const marker = bar(page).locator(".sk-marker");
  await row(page, "email").click();
  const moving = await marker.evaluate((el) => el.getAnimations().length);
  expect(moving).toBe(1);
  await settle(page);
  await expect(marker).toHaveCount(1);
  expect(await marker.boundingBox()).toEqual(await item(page, "email").locator(".sk-row").boundingBox());
});

test("F12 F15 submenus fold; the highlight moves to the parent and back", async ({ page }) => {
  await page.goto("/");
  await expect(row(page, "engines")).toHaveAttribute("aria-expanded", "false");
  await expect(bar(page).getByRole("link", { name: "Segundo" })).toHaveCount(0);
  await row(page, "engines").click();
  await expect(row(page, "engines")).toHaveAttribute("aria-expanded", "true");
  await row(page, "two").click();
  await expect(item(page, "two").locator(".sk-marker")).toHaveCount(1);
  await trigger(page).click();
  await expect(item(page, "two").locator(".sk-marker")).toHaveCount(0);
  await expect(row(page, "engines")).toHaveAttribute("aria-current", "true");
  await trigger(page).click();
  await expect(item(page, "two").locator(".sk-marker")).toHaveCount(1);
  await page.goto("/motores/tercero");
  await expect(row(page, "engines")).toHaveAttribute("aria-expanded", "true");
});

test("F12 a parent with its own page has a link and a separate button", async ({ page }) => {
  await page.goto("/");
  await bar(page).getByRole("button", { name: "Submenú de Reportes" }).click();
  await expect(row(page, "monthly")).toBeVisible();
  await expect(row(page, "home")).toHaveAttribute("aria-current", "page");
});

test("F16 collapsed: tooltip, parent and search expand it", async ({ page }) => {
  await page.goto("/");
  await trigger(page).click();
  await settle(page);
  await row(page, "lists").hover();
  await expect(page.locator(".sk-tooltip")).toHaveText("Listas12");
  await expect(bar(page).getByRole("link", { name: /Listas/ })).toBeVisible();
  await row(page, "engines").click();
  await expect(page.locator("html")).not.toHaveAttribute("data-sidebar");
  await expect(row(page, "one")).toBeVisible();
  await trigger(page).click();
  await settle(page);
  await bar(page).getByRole("button", { name: "Buscar" }).click();
  await expect(search(page)).toBeFocused();
  await expect(page.locator("html")).not.toHaveAttribute("data-sidebar");
});

test("F11 collapsed: the count stays, on the icon's corner", async ({ page }) => {
  await page.goto("/");
  await trigger(page).click();
  await settle(page);
  const badge = row(page, "lists").locator(".sk-badge");
  await expect(badge).toHaveText("12");
  await expect(badge).toHaveCSS("opacity", "1");
  const box = (await badge.boundingBox())!;
  const cell = (await item(page, "lists").locator(".sk-row").boundingBox())!;
  expect(box.x).toBeGreaterThan(cell.x + cell.width / 2);
  expect(box.x + box.width).toBeLessThanOrEqual(cell.x + cell.width);
  expect(box.y + box.height).toBeLessThan(cell.y + cell.height / 2);
});

test("F14 the trigger renames itself, also inside the header", async ({ page }) => {
  await page.goto("/?header");
  const inside = bar(page).locator(".sk-trigger");
  await expect(inside).toHaveAccessibleName("Encoger el menú");
  await inside.click();
  await settle(page);
  await expect(inside).toHaveAccessibleName("Expandir el menú");
  const box = (await inside.boundingBox())!;
  expect(box.x + box.width / 2).toBe(32);
  await inside.click();
  await expect(page.locator("html")).not.toHaveAttribute("data-sidebar");
});

test("F17 the choice survives a reload, and blocked storage is harmless", async ({ page }) => {
  await page.goto("/");
  await trigger(page).click();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-sidebar", "collapsed");
  expect((await bar(page).boundingBox())!.width).toBe(65);
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new Error("blocked");
      },
    });
  });
  await page.reload();
  await trigger(page).click();
  await expect(page.locator("html")).toHaveAttribute("data-sidebar", "collapsed");
});

test("F18 filter, choose, clear", async ({ page }) => {
  await page.goto("/");
  await expect(bar(page)).toBeVisible(); // Mounted, so the shortcut is listening.
  await page.keyboard.press("ControlOrMeta+k");
  await expect(search(page)).toBeFocused();
  await page.keyboard.type("ema");
  await expect(bar(page).getByRole("link")).toHaveCount(1);
  await expect(bar(page).getByRole("status")).toHaveText("1 resultados");
  await page.keyboard.press("Enter");
  await expect(row(page, "email")).toHaveAttribute("aria-current", "page");
  await expect(search(page)).toHaveValue("");
  await expect(row(page, "home")).toBeVisible();
  await search(page).fill("CONFIGURACION");
  await expect(bar(page).getByRole("link")).toHaveText(["Configuración"]);
  await search(page).fill("segundo");
  await expect(row(page, "two")).toBeVisible();
  await page.keyboard.press("ArrowDown");
  await expect(row(page, "engines")).toBeFocused();
  await search(page).fill("zzz");
  await expect(bar(page).locator(".sk-empty")).toHaveText("Sin resultados");
  await search(page).press("Escape");
  await expect(search(page)).toHaveValue("");
});

test("F19 slash is ignored while typing elsewhere", async ({ page }) => {
  await page.goto("/?slash");
  await expect(bar(page).locator(".sk-kbd")).toHaveText("/");
  await page.locator("#note").focus();
  await page.keyboard.type("a/b");
  await expect(page.locator("#note")).toHaveValue("a/b");
  await page.locator("#note").blur();
  await page.keyboard.press("/");
  await expect(search(page)).toBeFocused();
  await expect(search(page)).toHaveValue("");
});

test("onSearch: the row and the shortcut call the app, and the menu stays whole", async ({ page }) => {
  await page.goto("/?palette");
  const palette = page.getByRole("dialog", { name: "Buscar en la app" });
  const button = bar(page).getByRole("button", { name: "Buscar" });
  await expect(search(page)).toHaveCount(0);
  await button.click();
  await expect(palette.getByRole("textbox")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(palette).toBeHidden();

  await trigger(page).click();
  await settle(page);
  await page.keyboard.press("ControlOrMeta+k");
  await expect(palette).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("data-sidebar", "collapsed");
  await page.keyboard.press("Escape");
  await button.click();
  await expect(palette).toBeVisible();
});

test("mobile: onSearch closes the drawer, by tap and by shortcut", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto("/?palette");
  const palette = page.getByRole("dialog", { name: "Buscar en la app" });
  const drawer = page.locator(".sk-mobile");
  for (const open of [
    () => drawer.getByRole("button", { name: "Buscar" }).click(),
    () => page.keyboard.press("ControlOrMeta+k"),
  ]) {
    await trigger(page).click();
    await expect(drawer).toBeVisible();
    await settle(page);
    await open();
    await expect(drawer).toHaveCount(0);
    await expect(palette.getByRole("textbox")).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(palette).toBeHidden();
  }
});

test("F20 F21 pin by keyboard, then unpin back to place", async ({ page }) => {
  await page.goto("/");
  const order = () =>
    bar(page)
      .locator('[data-sk-item^="f"]')
      .evaluateAll((els) => els.map((el) => (el as HTMLElement).dataset.skItem).join());
  const more = item(page, "f3").locator(".sk-more");
  await more.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("menuitem")).toHaveText(["Fijar", "Renombrar", "Eliminar"]);
  await page.keyboard.press("Escape");
  await expect(more).toBeFocused();
  await page.keyboard.press("Enter");
  await page.getByRole("menuitem", { name: "Fijar" }).press("Enter");
  await expect.poll(order).toBe("f3,f1,f2");
  await expect(more).toBeFocused();
  await expect(item(page, "f3").getByRole("img", { name: "Fijado" })).toBeVisible();
  await page.waitForTimeout(300); // Past the simulated save.
  expect(await order()).toBe("f3,f1,f2");
  await menuFor(page, "f3");
  await page.getByRole("menuitem", { name: "Desfijar" }).click();
  await expect.poll(order).toBe("f1,f2,f3");
});

test("F22 rename in place: Enter saves, Escape and empty cancel, blur saves", async ({ page }) => {
  await page.goto("/");
  const field = bar(page).locator(".sk-rename");
  const start = async () => {
    await menuFor(page, "f2");
    await page.getByRole("menuitem", { name: "Renombrar" }).click();
    await expect(field).toBeFocused();
  };
  await start();
  await page.waitForTimeout(250); // The closing menu must not steal focus.
  await expect(field).toBeFocused();
  expect(await field.evaluate((el: HTMLInputElement) => el.value.slice(el.selectionStart!, el.selectionEnd!))).toBe(
    "Creadores",
  );
  await page.keyboard.type("Nuevo");
  await page.keyboard.press("Enter");
  await expect(row(page, "f2")).toHaveText("Nuevo");
  await expect(row(page, "f2")).toBeFocused();
  await page.waitForTimeout(250);
  await expect(row(page, "f2")).toHaveText("Nuevo");
  await start();
  await page.keyboard.type("No");
  await page.keyboard.press("Escape");
  await expect(row(page, "f2")).toHaveText("Nuevo");
  await start();
  await field.fill("  ");
  await page.keyboard.press("Enter");
  await expect(row(page, "f2")).toHaveText("Nuevo");
  await start();
  await field.fill("Otro");
  await page.locator("h1").click();
  await expect(row(page, "f2")).toHaveText("Otro");
});

test("F22 a rejected change goes back and is announced", async ({ page }) => {
  await page.goto("/?fail");
  await menuFor(page, "f2");
  await page.getByRole("menuitem", { name: "Renombrar" }).click();
  await page.keyboard.type("Nuevo");
  await page.keyboard.press("Enter");
  await expect(row(page, "f2")).toHaveText("Nuevo");
  await expect(row(page, "f2")).toHaveText("Creadores");
  await expect(bar(page).getByRole("status")).toHaveText("No se pudo guardar el cambio");
});

test("F23 F24 delete waits for the app and focuses the neighbour; create is a button", async ({ page }) => {
  await page.goto("/");
  await item(page, "f2").locator(".sk-more").focus();
  await page.keyboard.press("Enter");
  await page.getByRole("menuitem", { name: "Eliminar" }).press("Enter");
  await expect(item(page, "f2")).toHaveCount(1);
  await expect(item(page, "f2")).toHaveCount(0);
  await expect(row(page, "f3")).toBeFocused();
  await bar(page).getByRole("button", { name: "Crear carpeta" }).click();
  await expect(bar(page).getByRole("link", { name: "Carpeta nueva" })).toBeVisible();
});

test("F25 arrows cross groups; the active row changes only on Enter", async ({ page }) => {
  await page.goto("/");
  await row(page, "home").focus();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowDown");
  await expect(row(page, "engines")).toBeFocused();
  await expect(bar(page).locator(".sk-ring")).toHaveCount(1);
  await expect(item(page, "home").locator(".sk-marker")).toHaveCount(1);
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowDown");
  await expect(row(page, "one")).toBeFocused();
  await page.keyboard.press("ArrowLeft");
  await expect(row(page, "engines")).toBeFocused();
  await page.keyboard.press("ArrowLeft");
  await expect(row(page, "engines")).toHaveAttribute("aria-expanded", "false");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowDown"); // Skips the disabled row, into the next group.
  await expect(row(page, "f1")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(row(page, "f1")).toHaveAttribute("aria-current", "page");
  await page.keyboard.press("End");
  await expect(row(page, "config")).toBeFocused();
  await page.keyboard.press("Home");
  await expect(row(page, "home")).toBeFocused();
});

test("F26 theme in one click, expanded and collapsed", async ({ page }) => {
  await page.goto("/");
  await bar(page).getByRole("button", { name: "Oscuro" }).click();
  await expect(page.locator("html")).toHaveClass("dark");
  await expect(bar(page).getByRole("button", { name: "Oscuro" })).toHaveAttribute("aria-pressed", "true");
  await expect(bar(page)).toHaveCSS("background-color", "rgb(19, 19, 19)");
  await expect(page.locator("html")).not.toHaveAttribute("data-sk-reveal");
  await trigger(page).click();
  await settle(page);
  await bar(page).getByRole("button", { name: "Tema: Claro" }).click();
  await expect(page.locator("html")).not.toHaveClass("dark");
});

test("F27 icons morph between states, and jump with reduced motion", async ({ page }) => {
  await page.goto("/");
  const shape = page.locator("main .sk-when-desktop path");
  const shapes = async () => {
    const seen = shape.evaluate(async (el) => {
      const all = new Set<string>();
      const end = performance.now() + 500;
      while (performance.now() < end) {
        all.add(el.getAttribute("d")!);
        await new Promise(requestAnimationFrame);
      }
      return all.size;
    });
    await trigger(page).click();
    return seen;
  };
  expect(await shapes()).toBeGreaterThan(4);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.waitForTimeout(100);
  expect(await shapes()).toBeLessThanOrEqual(2);
});

test("reduced motion: nothing animates", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const running = () => page.evaluate(() => document.getAnimations().length);
  await row(page, "email").click();
  expect(await running()).toBe(0);
  await trigger(page).click();
  expect(await running()).toBe(0);
  expect((await bar(page).boundingBox())!.width).toBe(65);
});

const openDrawer = async (page: Page) => {
  await page.goto("/");
  await trigger(page).click();
  await settle(page);
  return page.getByRole("dialog", { name: "Mi aplicación" });
};

test("mobile: dragging the drawer left closes it; a short drag brings it back", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 700 });
  const drawer = await openDrawer(page);
  const title = (await drawer.locator(".sk-title").first().boundingBox())!;
  const drag = async (dx: number) => {
    await page.mouse.move(200, title.y + 4);
    await page.mouse.down();
    for (let i = 1; i <= 8; i++) {
      await page.mouse.move(200 + (dx * i) / 8, title.y + 4);
      await page.waitForTimeout(30);
    }
  };
  await drag(60);
  expect((await drawer.boundingBox())!.x).toBeLessThan(40); // What the drawer's shadow fills.
  await page.mouse.up();
  await settle(page);
  await drag(-24);
  expect((await drawer.boundingBox())!.x).toBeLessThan(0);
  await page.waitForTimeout(300); // Held still: not a flick.
  await page.mouse.up();
  await settle(page);
  expect((await drawer.boundingBox())!.x).toBe(0);
  await drag(-190);
  await page.mouse.up();
  await expect(drawer).toHaveCount(0);
  await expect(trigger(page)).toBeFocused();
});

test("mobile: a finger closes the drawer from a link, and still scrolls and taps", async ({ browser, browserName }) => {
  test.skip(browserName !== "chromium", "Only Chromium can send real touches.");
  const context = await browser.newContext({ viewport: { width: 375, height: 420 }, hasTouch: true, isMobile: true });
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  const swipe = async (from: [number, number], to: [number, number], steps = 8) => {
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: from[0], y: from[1] }] });
    for (let i = 1; i <= steps; i++) {
      const at = (k: 0 | 1) => from[k] + ((to[k] - from[k]) * i) / steps;
      await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: at(0), y: at(1) }] });
      await page.waitForTimeout(16);
    }
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  };
  let drawer = await openDrawer(page);
  const people = (await drawer.getByRole("link", { name: "Personas" }).boundingBox())!;
  const y = people.y + people.height / 2;
  await swipe([150, y], [150, y - 150]);
  await expect.poll(() => drawer.locator("nav").evaluate((el) => el.scrollTop)).toBeGreaterThan(50);
  await expect(drawer).toBeVisible();
  drawer = await openDrawer(page); // A list still gliding would keep the next touch.
  await swipe([220, y], [30, y]);
  await expect(drawer).toHaveCount(0);
  await expect(page.locator("main header")).not.toContainText("/personas");
  drawer = await openDrawer(page);
  await swipe([200, y], [80, y], 2); // Under half the drawer, but quick.
  await expect(drawer).toHaveCount(0);
  drawer = await openDrawer(page);
  await drawer.getByRole("link", { name: "Personas" }).tap();
  await expect(page.locator("main header")).toContainText("/personas");
  await context.close();
});

test("mobile: drawer opens, traps focus, closes, and ignores the collapsed state", async ({ page }) => {
  await page.goto("/");
  await trigger(page).click(); // Collapsed on desktop.
  await page.setViewportSize({ width: 375, height: 700 });
  await expect(bar(page)).toBeHidden();
  await expect(trigger(page)).toHaveAccessibleName("Abrir el menú");
  await trigger(page).click();
  const drawer = page.getByRole("dialog", { name: "Mi aplicación" });
  await expect(drawer.getByText("Personas")).toBeVisible();
  await settle(page);
  expect((await drawer.locator(".sk-row").first().boundingBox())!.height).toBe(44);
  for (let i = 0; i < 40; i++) await page.keyboard.press("Tab");
  expect(await drawer.evaluate((el) => el.contains(document.activeElement))).toBe(true);
  await drawer.getByRole("searchbox").fill("ema");
  await drawer.getByRole("searchbox").press("Escape");
  await expect(drawer).toBeVisible();
  await expect(drawer.getByRole("searchbox")).toHaveValue("");
  await drawer.getByRole("searchbox").press("Escape");
  await expect(drawer).toHaveCount(0);
  await expect(trigger(page)).toBeFocused();
  await page.keyboard.press("ControlOrMeta+k");
  await expect(drawer.getByRole("searchbox")).toBeFocused();
  await drawer.getByRole("link", { name: "Personas" }).click();
  await expect(drawer).toHaveCount(0);
  await expect(page.locator("main header")).toContainText("/personas");
});

for (const theme of ["light", "dark"]) {
  test(`accessibility, ${theme}: open, collapsed, menu and drawer`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/motores/primero");
    if (theme === "dark") await bar(page).getByRole("button", { name: "Oscuro" }).click();
    const check = async (where: string) => {
      // Base UI's own markup: unnamed focus guards in Safari, and menus rendered outside any landmark.
      const axe = new AxeBuilder({ page }).exclude("[data-base-ui-focus-guard]");
      const { violations } = await (where === "menu" ? axe.disableRules("region") : axe).analyze();
      expect(violations.map((v) => `${where}: ${v.id} ${v.nodes.map((n) => n.target).join()}`)).toEqual([]);
    };
    await row(page, "people").hover();
    await check("open");
    await menuFor(page, "f1");
    await check("menu");
    await page.keyboard.press("Escape");
    await trigger(page).click();
    await check("collapsed");
    await page.setViewportSize({ width: 375, height: 700 });
    await trigger(page).click();
    await check("drawer");
  });
}

test("no React warnings or page errors", async ({ page }) => {
  const problems: string[] = [];
  page.on("console", (m) => m.type() === "error" && problems.push(m.text()));
  page.on("pageerror", (e) => problems.push(e.message));
  await page.goto("/");
  await row(page, "email").click();
  await trigger(page).click();
  expect(problems.filter((p) => !p.includes("favicon"))).toEqual([]);
});

test("neutral: no brand, router or auth inside the kit", async ({ browserName }) => {
  test.skip(browserName !== "chromium", "reads files, not a browser");
  for (const file of ["sidebar.tsx", "sidebar-logic.ts", "sidebar.css"]) {
    const source = readFileSync(`registry/sidebar-kit/${file}`, "utf8");
    expect(source).not.toMatch(/next\/|clerk|kindstep|leadora|findfluence|spokenby|blipquill|fiable|ruli|ifound/i);
  }
});
