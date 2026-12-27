# sidebar-kit

Barra lateral reutilizable para aplicaciones React 19: se encoge a íconos, filtra al escribir, fija y renombra en el lugar, funciona con teclado, cambia entre tema claro y oscuro y transforma sus íconos con [morphicons](https://www.morphicons.com/docs). No exige Next.js ni Tailwind, y no incluye marca, rutas, autenticación ni datos de ningún proyecto.

**Estado:** versión 1.0.0, en un repo privado. Falta probarla en un proyecto real.

## Instalar

En un proyecto con `components.json`, y con acceso al repo mediante `gh auth login` o `GITHUB_TOKEN`:

```bash
npx shadcn@latest add agonzalez1704/sidebar-kit/sidebar-kit
```

Si el proyecto no usa shadcn, copia los tres archivos de `registry/sidebar-kit/` a `components/sidebar-kit/` e instala:

```bash
npm install @base-ui/react morphicons lucide
```

## Usar en Next.js

Un archivo cliente propio de cada proyecto conecta el enrutador:

```tsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Folder, FolderOpen, House } from "lucide";
import { Sidebar, type SidebarGroup } from "@/components/sidebar-kit/sidebar";

const groups: SidebarGroup[] = [
  {
    id: "menu",
    title: "Menú",
    items: [
      { id: "home", label: "Inicio", href: "/", icon: House },
      { id: "files", label: "Archivos", href: "/archivos", icon: Folder, activeIcon: FolderOpen, badge: 3 },
    ],
  },
];

export function AppSidebar() {
  return (
    <Sidebar
      groups={groups}
      currentPath={usePathname()}
      renderLink={(props) => <Link {...props} href={props.href!} />}
      brand={{ name: "Mi app", logo: "M" }}
    />
  );
}
```

En el layout, `SidebarScript` evita el parpadeo al recargar encogida y `SidebarTrigger` puede ir en cualquier parte. En móvil abre el cajón, así que siempre debe haber uno visible fuera de la barra:

```tsx
<html lang="es" suppressHydrationWarning>
  <head><SidebarScript /></head>
  <body>
    <div style={{ display: "flex" }}>
      <AppSidebar />
      <main><SidebarTrigger />{children}</main>
    </div>
  </body>
</html>
```

Sin Next.js, pasa la ruta actual en `currentPath` y el enlace de tu enrutador en `renderLink`; `SidebarScript` no hace falta. [demo/main.tsx](demo/main.tsx) usa todas las opciones.

## Opciones

| Propiedad | Para qué |
|---|---|
| `groups` | Grupos y filas. El ícono es obligatorio en el primer nivel; hay un nivel de submenú (`items`). Una fila sin `href` y con `onSelect` es un botón. |
| `brand`, `workspaces`, `onWorkspaceChange` | Encabezado; con `workspaces` se vuelve selector. |
| `headerTrigger` | Pone también el botón de encoger dentro del encabezado. |
| `search` | `"mod+k"` (por defecto), `"/"`, `"sin-atajo"` o `false`. |
| `onPin`, `onRename`, `onDelete` | Acciones del menú "…" en filas con `editable: true`. Aparecen solo las que pases. Fijar y renombrar se ven al instante y se revierten si la promesa falla. **`onDelete` se llama sin confirmar: la confirmación es de tu app.** |
| `theme`, `onThemeChange` | Control claro/oscuro. Compatible con `next-themes`. |
| `footer`, `footerCollapsed` | Contenido fijo inferior, abierta y encogida. |
| `labels` | Todos los textos; por defecto en español. |

**Íconos:** se importan de `lucide`, no de `lucide-react`. Otras colecciones se convierten con `svgToIcon`, de `morphicons/adapters`.

## Cambiar colores y medidas

Redefine las variables `--sk-*` en tu CSS; la lista está al inicio de [sidebar.css](registry/sidebar-kit/sidebar.css). Si tu proyecto ya define `--sidebar`, `--sidebar-border`, `--sidebar-ring` o `--sidebar-foreground`, se heredan. El oscuro se activa con `.dark` o `[data-theme="dark"]`.

```css
/* Activo en bloque sólido; suma --sk-radius: 999px para forma de píldora. */
:root { --sk-active: #171717; --sk-text-active: #fff; }
```

## Desarrollar

```bash
pnpm install
pnpm dev
pnpm test
pnpm exec playwright install
pnpm test:browser
```

Decisiones, medidas y criterios de cada característica: [PLAN.md](PLAN.md). Licencia [MIT](LICENSE).
