# sidebar-kit

Barra lateral reutilizable para aplicaciones React 19: se encoge a íconos, filtra al escribir, fija y renombra en el lugar, funciona con teclado, cambia entre tema claro y oscuro y transforma sus íconos con [morphicons](https://www.morphicons.com/docs). No exige Next.js ni Tailwind, y no incluye marca, rutas, autenticación ni datos de ningún proyecto.

**Estado:** versión 1.0.0, en un repo privado. Falta probarla en un proyecto real.

## Instalar

En un proyecto con `components.json`, y con acceso al repo mediante `gh auth login` o `GITHUB_TOKEN`:

```bash
npx shadcn@latest add agonzalez1704/sidebar-kit/sidebar-kit
```

Eso instala lo último de `main`. Para fijar una versión usa la ruta completa de la etiqueta; la forma corta `#v1.1.0` falla en shadcn 4.24.1:

```bash
npx shadcn@latest add "agonzalez1704/sidebar-kit/sidebar-kit#refs/tags/v1.1.0"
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

## Editar secciones y links

Cada grupo de `groups` es una sección (`title`) y cada fila lleva su link en `href`. Se muestran en el orden de la lista. No cambies el `id` al renombrar: con él se reconoce la fila.

Puedes escribirlos en TypeScript, como arriba, o en un JSON:

```json
[
  {
    "id": "menu",
    "title": "Menú",
    "items": [
      { "id": "home", "label": "Inicio", "href": "/", "icon": "House" },
      {
        "id": "settings", "label": "Ajustes", "icon": "Settings",
        "items": [{ "id": "team", "label": "Equipo", "href": "/ajustes/equipo", "badge": 3 }]
      }
    ]
  }
]
```

Un JSON no puede importar íconos, así que se escriben por nombre y un archivo los conecta. Para usar un ícono nuevo, agrégalo a `icons`; si falta, la compilación lo dice:

```ts
import { House, Settings } from "lucide";
import type { SidebarGroup } from "@/components/sidebar-kit/sidebar";
import menu from "./menu.json";

const icons = { House, Settings };

export const groups: SidebarGroup[] = menu.map((group) => ({
  ...group,
  items: group.items.map((item) => {
    const icon = icons[item.icon as keyof typeof icons];
    if (!icon) throw new Error(`menu.json: falta importar el ícono "${item.icon}" en menu.ts`);
    return { ...item, icon };
  }),
}));
```

Después, `<Sidebar groups={groups} … />`. Las filas que ejecutan una acción (`onSelect`) van en TypeScript, porque un JSON no guarda funciones.

## Opciones

| Propiedad | Para qué |
|---|---|
| `groups` | Grupos y filas. El ícono es obligatorio en el primer nivel; hay un nivel de submenú (`items`). Una fila sin `href` y con `onSelect` es un botón. |
| `brand`, `workspaces`, `onWorkspaceChange` | Encabezado; con `workspaces` se vuelve selector. |
| `headerTrigger` | Pone también el botón de encoger dentro del encabezado. |
| `search` | `"mod+k"` (por defecto), `"/"`, `"sin-atajo"` o `false`. |
| `onSearch` | La fila de búsqueda y su atajo llaman a esta función en vez de filtrar el menú: sirve para abrir tu propia paleta. Es el mismo botón con la barra encogida y en el cajón, que se cierra solo. |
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
