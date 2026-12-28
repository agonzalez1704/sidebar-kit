# sidebar-kit

Barra lateral reutilizable para aplicaciones React 19: se encoge a íconos, filtra al escribir, fija y renombra en el lugar, funciona con teclado, cambia entre tema claro y oscuro y transforma sus íconos con [morphicons](https://www.morphicons.com/docs). No exige Next.js ni Tailwind, y no incluye marca, rutas, autenticación ni datos de ningún proyecto.

**Estado:** versión 1.2.0, en uso en un proyecto real.

## Integrar

Elige una opción: [Claude](#claude), [Codex](#codex) o [Manual](#manual). Con Claude o Codex, abre las instrucciones, cópialas con el botón del bloque y pégalas.

### Claude

Pégalo en Claude Code, abierto en la carpeta de tu proyecto.

<details>
<summary><strong>Ver instrucciones para Claude</strong></summary>

```text
Integra sidebar-kit en este proyecto como su barra lateral.

1. Lee CLAUDE.md, si existe, y revisa el proyecto antes de editar: framework, enrutador, layout, gestor de paquetes, tema claro/oscuro, sesión y la navegación actual.

2. Instala el componente:
   npx shadcn@latest add "agonzalez1704/sidebar-kit/sidebar-kit#refs/tags/v1.2.0"
   - Usa la ruta completa de la etiqueta; "#v1.2.0" falla.
   - Si no hay components.json, no inicialices shadcn: clona esa etiqueta en una carpeta temporal, copia los tres archivos de registry/sidebar-kit/ a components/sidebar-kit/ e instala @base-ui/react, morphicons y lucide con el gestor del proyecto.

3. Lee SidebarProps en sidebar.tsx y los tipos de sidebar-logic.ts. No inventes propiedades ni edites esos archivos: la configuración va en un componente propio.

4. Crea ese componente (en Next.js, con "use client"):
   - Pasa groups, currentPath, renderLink con el enlace del enrutador, y brand.
   - Usa solo rutas que ya existan. Conserva permisos, contadores, usuario y cierre de sesión de la navegación actual.
   - Cada fila de primer nivel necesita un ícono de "lucide", no de "lucide-react". Hay un solo nivel de submenú.
   - Si la app ya tiene tema claro/oscuro, conecta theme y onThemeChange.
   - Si ya tiene una búsqueda o paleta propia, ábrela con onSearch y quita su atajo ⌘K anterior para que no se dispare dos veces. Si no, omite onSearch.

5. Conecta el layout:
   - La barra y el contenido van en un contenedor flex, con <main> en flex: 1 y min-width: 0.
   - Deja siempre un SidebarTrigger visible fuera de la barra en móvil (menos de 768 px): abre el cajón.
   - En Next.js, pon <SidebarScript /> en <head> y suppressHydrationWarning en <html>.
   - Quita la barra anterior solo cuando la nueva funcione.

6. Ajusta colores y medidas con las variables --sk-* en el CSS del proyecto. El oscuro se activa con .dark o [data-theme="dark"].

7. Comprueba tipos, lint, pruebas y compilación. Si puedes abrir un navegador, revisa: ruta activa, encoger y recargar, búsqueda, teclado, cajón móvil y ambos temas.

No hagas commit ni push. Al terminar, dime qué archivos cambiaste, qué comprobaste y qué quedó sin probar.
```

</details>

### Codex

Pégalo en Codex, abierto en la carpeta de tu proyecto.

<details>
<summary><strong>Ver instrucciones para Codex</strong></summary>

```text
Integra sidebar-kit en este proyecto como su barra lateral.

1. Lee AGENTS.md, si existe, y revisa el proyecto antes de editar: framework, enrutador, layout, gestor de paquetes, tema claro/oscuro, sesión y la navegación actual.

2. Instala el componente:
   npx shadcn@latest add "agonzalez1704/sidebar-kit/sidebar-kit#refs/tags/v1.2.0"
   - Usa la ruta completa de la etiqueta; "#v1.2.0" falla.
   - Si no hay components.json, no inicialices shadcn: clona esa etiqueta en una carpeta temporal, copia los tres archivos de registry/sidebar-kit/ a components/sidebar-kit/ e instala @base-ui/react, morphicons y lucide con el gestor del proyecto.

3. Lee SidebarProps en sidebar.tsx y los tipos de sidebar-logic.ts. No inventes propiedades ni edites esos archivos: la configuración va en un componente propio.

4. Crea ese componente (en Next.js, con "use client"):
   - Pasa groups, currentPath, renderLink con el enlace del enrutador, y brand.
   - Usa solo rutas que ya existan. Conserva permisos, contadores, usuario y cierre de sesión de la navegación actual.
   - Cada fila de primer nivel necesita un ícono de "lucide", no de "lucide-react". Hay un solo nivel de submenú.
   - Si la app ya tiene tema claro/oscuro, conecta theme y onThemeChange.
   - Si ya tiene una búsqueda o paleta propia, ábrela con onSearch y quita su atajo ⌘K anterior para que no se dispare dos veces. Si no, omite onSearch.

5. Conecta el layout:
   - La barra y el contenido van en un contenedor flex, con <main> en flex: 1 y min-width: 0.
   - Deja siempre un SidebarTrigger visible fuera de la barra en móvil (menos de 768 px): abre el cajón.
   - En Next.js, pon <SidebarScript /> en <head> y suppressHydrationWarning en <html>.
   - Quita la barra anterior solo cuando la nueva funcione.

6. Ajusta colores y medidas con las variables --sk-* en el CSS del proyecto. El oscuro se activa con .dark o [data-theme="dark"].

7. Comprueba tipos, lint, pruebas y compilación. Si puedes abrir un navegador, revisa: ruta activa, encoger y recargar, búsqueda, teclado, cajón móvil y ambos temas.

No hagas commit ni push. Al terminar, dime qué archivos cambiaste, qué comprobaste y qué quedó sin probar.
```

</details>

### Manual

#### Instalar

En un proyecto con `components.json`:

```bash
npx shadcn@latest add agonzalez1704/sidebar-kit/sidebar-kit
```

Eso instala lo último de `main`. Para fijar una versión usa la ruta completa de la etiqueta; la forma corta `#v1.2.0` falla en shadcn 4.24.1:

```bash
npx shadcn@latest add "agonzalez1704/sidebar-kit/sidebar-kit#refs/tags/v1.2.0"
```

Si el proyecto no usa shadcn, copia los tres archivos de `registry/sidebar-kit/` a `components/sidebar-kit/` e instala:

```bash
npm install @base-ui/react morphicons lucide
```

#### Usar en Next.js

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
  <head>
    <SidebarScript />
  </head>
  <body>
    <div style={{ display: "flex" }}>
      <AppSidebar />
      <main>
        <SidebarTrigger />
        {children}
      </main>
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
        "id": "settings",
        "label": "Ajustes",
        "icon": "Settings",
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

| Propiedad                                  | Para qué                                                                                                                                                                                                                        |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `groups`                                   | Grupos y filas. El ícono es obligatorio en el primer nivel; hay un nivel de submenú (`items`). Una fila sin `href` y con `onSelect` es un botón.                                                                                |
| `brand`, `workspaces`, `onWorkspaceChange` | Encabezado; con `workspaces` se vuelve selector.                                                                                                                                                                                |
| `headerTrigger`                            | Pone también el botón de encoger dentro del encabezado.                                                                                                                                                                         |
| `search`                                   | `"mod+k"` (por defecto), `"/"`, `"sin-atajo"` o `false`.                                                                                                                                                                        |
| `onSearch`                                 | La fila de búsqueda y su atajo llaman a esta función en vez de filtrar el menú: sirve para abrir tu propia paleta. Es el mismo botón con la barra encogida y en el cajón, que se cierra solo.                                   |
| `onPin`, `onRename`, `onDelete`            | Acciones del menú "…" en filas con `editable: true`. Aparecen solo las que pases. Fijar y renombrar se ven al instante y se revierten si la promesa falla. **`onDelete` se llama sin confirmar: la confirmación es de tu app.** |
| `theme`, `onThemeChange`                   | Control claro/oscuro. Compatible con `next-themes`.                                                                                                                                                                             |
| `footer`, `footerCollapsed`                | Contenido fijo inferior, abierta y encogida.                                                                                                                                                                                    |
| `labels`                                   | Todos los textos; por defecto en español.                                                                                                                                                                                       |

**Íconos:** se importan de `lucide`, no de `lucide-react`. Otras colecciones se convierten con `svgToIcon`, de `morphicons/adapters`.

## Cambiar colores y medidas

Redefine las variables `--sk-*` en tu CSS; la lista está al inicio de [sidebar.css](registry/sidebar-kit/sidebar.css). Si tu proyecto ya define `--sidebar`, `--sidebar-border`, `--sidebar-ring` o `--sidebar-foreground`, se heredan. El oscuro se activa con `.dark` o `[data-theme="dark"]`.

```css
/* Activo en bloque sólido; suma --sk-radius: 999px para forma de píldora. */
:root {
  --sk-active: #171717;
  --sk-text-active: #fff;
}
```

## Desarrollar

Necesitas pnpm y Bun 1.5 o posterior; `bun lint` no existe en versiones anteriores.

```bash
pnpm install
pnpm dev
bun test              # pruebas de lógica y de servidor
bun check             # tipos
bun lint
bun fmt               # con --check solo revisa
pnpm exec playwright install
pnpm test:browser
```

Decisiones, medidas y criterios de cada característica: [PLAN.md](PLAN.md). Licencia [MIT](LICENSE).
