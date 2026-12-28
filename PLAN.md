# Plan: barra lateral reutilizable

## 1. Resumen

| Tema                   | Decisión recomendada                                                                                                                                                   |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Alcance de "agnóstica" | Agnóstica de proyecto, de enrutador y de Tailwind. No de framework: requiere React 19.                                                                                 |
| Distribución           | Registro shadcn servido directo desde el repo de GitHub. Copia tres archivos al proyecto. Sin npm.                                                                     |
| Dependencias           | `@base-ui/react` (menú, tooltip, diálogo), [`morphicons`](https://www.morphicons.com/docs) (dibuja y transforma los íconos) y `lucide` (datos de los íconos internos). |
| Estilos                | Un archivo CSS propio con variables. No modifica el `globals.css` del proyecto.                                                                                        |

**Construido en local el 26 de diciembre de 2026** con `sidebar-kit`, MIT y registro shadcn, aprobados por el dueño. Publicado en un repo privado de GitHub con la etiqueta `v1.0.0`. Falta el primer proyecto real, que requiere su visto bueno.

## 2. Fuentes y cómo leer este plan

| Clave | Archivo                      | Duración | Contenido                                                                            |
| ----- | ---------------------------- | -------- | ------------------------------------------------------------------------------------ |
| V1    | `SaveClip.App_AQOtwhzag…mp4` | 24.2 s   | Recorrido por seis sidebars. No se detectó voz: el mensaje va en textos en pantalla. |
| V2    | `SaveClip.App_AQMhsK1G…mp4`  | 24.4 s   | Consejo narrado en inglés sobre una sola regla: alinear títulos con íconos.          |

Cada dato lleva su origen:

- **Dicho**: lo afirma la voz o un texto en pantalla.
- **Mostrado**: se ve en la imagen, sin que se explique.
- **Deducido**: no está en los videos; es decisión de este plan.
- **Pedido**: lo solicitó el dueño aparte de los videos.

Los tiempos medidos salen de cuadros a 30 por segundo, con error de unos ±35 ms. Algunas tomas además tienen movimiento de cámara. Las medidas en px solo tienen escala confiable en V2, porque ahí el video rotula "12 px".

V1 cierra con la firma pixelfoldstudio.com. Se toman ideas de comportamiento; no se copian sus nombres, logos, ilustraciones, textos ni código.

## 3. Características

### Estructura

| #   | Característica                           | Origen                                                                          | Comportamiento y estados                                                                                                                                                                 | Se acepta cuando                                                                                                                                    |
| --- | ---------------------------------------- | ------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| F01 | Cabecera de espacio de trabajo           | Mostrado, V1 0:00 y 0:07                                                        | Logo, nombre, subtítulo opcional y flechas de selector. Los videos nunca abren el selector; **deducido**: abre un menú si la app pasa `workspaces`, y sin ellos no hay flechas ni botón. | Con y sin `workspaces` se ve igual salvo las flechas; el nombre largo se corta con puntos suspensivos.                                              |
| F02 | Grupos con título pequeño                | Dicho, V2 0:02–0:04                                                             | Cada grupo lleva un título pequeño encima. El título es opcional.                                                                                                                        | El título es el nombre accesible de su lista.                                                                                                       |
| F03 | Un ícono en cada enlace                  | Dicho, V2 0:04–0:05                                                             | Todo elemento de primer nivel exige `icon`. Los subelementos van sin ícono (mostrado, V1 0:12).                                                                                          | TypeScript rechaza un elemento de primer nivel sin `icon`.                                                                                          |
| F04 | **Títulos e íconos comparten un borde**  | Dicho, V2 0:07–0:20                                                             | El título empieza donde empieza el ícono, no donde empieza la caja gris. El error que muestra es de 12 px; el valor correcto es 0 px.                                                    | Distancia entre el borde izquierdo del título y el del contenedor del ícono = 0 px en todos los grupos y también en el buscador. Prueba automática. |
| F05 | Separadores                              | Mostrado, V1 0:07                                                               | Línea opcional antes de un grupo.                                                                                                                                                        | Es decorativa: el lector de pantalla no la anuncia.                                                                                                 |
| F06 | Cabecera fija y lista con desplazamiento | Mostrado, V1 0:07–0:08                                                          | La lista se desplaza; cabecera, buscador y pie quedan fijos (el pie fijo es **deducido**).                                                                                               | Con 60 elementos en 600 px de alto, el buscador y el pie siguen visibles.                                                                           |
| F07 | Pie                                      | Mostrado, V1 0:03 (usuario), 0:04 (medidor de créditos), 0:07 (Ayuda y Ajustes) | Espacio libre `footer`; la app pone usuario, medidor o enlaces. El kit no trae autenticación ni cobros.                                                                                  | Acepta cualquier nodo de React y puede recibir otro para la versión encogida.                                                                       |

### Estado y navegación

| #   | Característica             | Origen                                                                        | Comportamiento y estados                                                                                                        | Se acepta cuando                                                                        |
| --- | -------------------------- | ----------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| F08 | Caja gris al apuntar       | Dicho, V2 0:05–0:07                                                           | Estados: normal, apuntado, presionado, activo, foco y deshabilitado.                                                            | La caja cubre toda la fila; en pantallas táctiles no se queda pegada.                   |
| F09 | Elemento activo            | Mostrado, V1 0:00 (tarjeta blanca), 0:04 (píldora negra), 0:12 (bloque negro) | Un solo activo. Los tres estilos salen de variables CSS, no de una propiedad nueva.                                             | Tiene `aria-current="page"` y se distingue también por peso o borde, no solo por color. |
| F10 | El fondo activo se desliza | Mostrado, V1 0:05.8 y 0:12.67–0:12.93                                         | Un único fondo se mueve de una fila a otra; no aparece y desaparece.                                                            | Hay un solo nodo de fondo en el DOM y termina exactamente sobre la fila activa.         |
| F11 | Contadores                 | Mostrado, V1 0:04                                                             | Número a la derecha de la fila.                                                                                                 | Alineados entre sí; `badge={0}` se muestra y `undefined` no.                            |
| F12 | Submenús plegables         | Mostrado, V1 0:12.2–0:12.5; dicho: "Everything folds. Nothing gets lost."     | La flecha gira y los hijos se despliegan empujando lo de abajo. **Deducido**: si el activo es un hijo, su grupo inicia abierto. | `aria-expanded` correcto; los hijos plegados no reciben foco.                           |

### Encoger a íconos

| #   | Característica                | Origen                                                                             | Comportamiento y estados                                                                                                                                                                                                                                                                    | Se acepta cuando                                                                                                                     |
| --- | ----------------------------- | ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| F13 | Encoger y expandir            | Mostrado, V1 0:01.0–0:02.4                                                         | El ancho baja hasta dejar solo íconos, los textos se desvanecen y el contenido ocupa el espacio. **Los íconos no se mueven de lugar.** Desaparecen los títulos. Los contadores pasan a la esquina del ícono: en el video desaparecen, pero al probar en un proyecto real se perdían avisos. | La posición horizontal de cada ícono cambia 0 px entre ambos estados.                                                                |
| F14 | Botón para encoger            | Mostrado: en el encabezado del contenido (V1 0:13), dentro de la sidebar (V2 0:00) | `SidebarTrigger` se puede colocar en cualquiera de los dos lugares.                                                                                                                                                                                                                         | Un mismo botón encoge en escritorio y abre el cajón en móvil; su nombre accesible cambia.                                            |
| F15 | Nada se pierde al encoger     | Dicho y mostrado, V1 0:13.2–0:14.5                                                 | Si el activo es un hijo, el fondo activo pasa al ícono del padre.                                                                                                                                                                                                                           | Al expandir vuelve al hijo, con el submenú como estaba.                                                                              |
| F16 | Ayudas en la versión encogida | **Deducido**                                                                       | Tooltip con nombre y contador. Clic en un padre: expande la barra y abre su submenú. Clic en la lupa: expande y enfoca el buscador.                                                                                                                                                         | Todos los destinos siguen siendo accesibles con la barra encogida.                                                                   |
| F17 | Recordar la elección          | **Deducido**                                                                       | Se guarda en `localStorage`.                                                                                                                                                                                                                                                                | Al recargar encogida no hay un cuadro con la barra abierta ni avisos de hidratación. Si `localStorage` falla, funciona sin recordar. |

### Búsqueda

| #   | Característica      | Origen                                                                 | Comportamiento y estados                                                                                                                                                                                                                                             | Se acepta cuando                                                                                        |
| --- | ------------------- | ---------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| F18 | Filtrar al escribir | Dicho: "Type three letters. You're there."; mostrado, V1 0:04.5–0:06.1 | La lista se reduce en el lugar; desaparecen grupos sin resultados. Al elegir, el texto se borra, vuelve la lista completa y el fondo activo se desliza al destino. **Deducido**: ignora acentos y mayúsculas, busca también en los hijos y muestra "Sin resultados". | Con la demo, "ema" deja solo "Email"; "configuracion" encuentra "Configuración"; elegir borra el texto. |
| F19 | Atajo visible       | Mostrado: `⌘K` (V1 0:00) y `/` (V1 0:07)                               | Se elige uno o ninguno; la etiqueta se oculta al escribir. En Windows y Linux muestra `Ctrl K`.                                                                                                                                                                      | `/` no se activa mientras se escribe en otro campo.                                                     |

### Elementos editables

| #   | Característica        | Origen                                                                | Comportamiento y estados                                                                                                                                                                                                                          | Se acepta cuando                                                                                     |
| --- | --------------------- | --------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| F20 | Menú "…" por fila     | Mostrado, V1 0:08.0–0:08.3                                            | El botón aparece al apuntar la fila y abre Fijar, Renombrar y Eliminar. **Deducido**: también aparece con foco y siempre en táctil; solo lista acciones cuya función exista.                                                                      | Se opera completo sin ratón; al cerrar, el foco vuelve al botón.                                     |
| F21 | Fijar                 | Mostrado, V1 0:08.6–0:08.9                                            | La fila sube animada al inicio de su grupo y gana un ícono de pin. **Deducido**: los fijados conservan su orden entre sí y el menú pasa a decir "Desfijar".                                                                                       | Desfijar devuelve el elemento a su posición original.                                                |
| F22 | Renombrar en el lugar | Dicho: "Rename it in place. Keep moving."; mostrado, V1 0:09.2–0:10.5 | La fila se vuelve campo de texto con todo el nombre seleccionado y borde fuerte; se oculta "…". **Deducido**: Enter o salir guarda, Escape cancela, vacío o sin cambios cancela. Enter durante composición de texto (acentos, japonés) no guarda. | Se pinta de inmediato; si la app rechaza el cambio, vuelve el nombre anterior y se anuncia el error. |
| F23 | Eliminar              | Mostrado solo como opción, V1 0:08.3; nunca se ejecuta                | El kit avisa a la app con `onDelete` y no borra nada por su cuenta. La app confirma u ofrece deshacer.                                                                                                                                            | La fila solo desaparece cuando la app deja de enviarla; el foco pasa a la fila vecina.               |
| F24 | Crear                 | Mostrado, V1 0:07 ("Create folder")                                   | Fila normal con `onSelect` en vez de `href`.                                                                                                                                                                                                      | Se presenta como botón, no como enlace.                                                              |

### Teclado y tema

| #   | Característica            | Origen                                                          | Comportamiento y estados                                                                                                            | Se acepta cuando                                                                            |
| --- | ------------------------- | --------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| F25 | Flechas y Enter           | Dicho: "No mouse? No problem."; mostrado, V1 0:15.2–0:16.4      | Un borde de foco se desliza entre filas y cruza grupos; el activo no cambia hasta presionar Enter.                                  | Recorrido completo sin ratón; foco y activo se distinguen cuando están en filas diferentes. |
| F26 | Claro u oscuro en un clic | Dicho: "Light or dark. One click."; mostrado, V1 0:18.5–0:18.75 | Control de dos opciones con fondo deslizante. El tema nuevo se revela en un círculo que crece desde el clic y cubre toda la página. | La app conserva el control del tema. Sin View Transitions cambia al instante.               |

### Íconos que se transforman

| #   | Característica        | Origen | Comportamiento y estados                                                                                                                | Se acepta cuando                                                                                                                           |
| --- | --------------------- | ------ | --------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| F27 | Íconos con morphicons | Pedido | Todos los íconos de la barra se dibujan con `MorphIcon`. Si cambia el estado, un ícono se transforma en el otro en vez de reemplazarse. | Un clic rápido doble no produce saltos; el servidor y el navegador pintan el mismo SVG; con "reducir movimiento" el cambio es instantáneo. |

Dónde se transforman (los pares concretos son **deducidos**):

| Lugar                                                 | De                   | A               |
| ----------------------------------------------------- | -------------------- | --------------- |
| Flecha de submenú (F12)                               | `ChevronDown`        | `ChevronUp`     |
| Botón de encoger, escritorio (F14)                    | `PanelLeftClose`     | `PanelLeftOpen` |
| Botón del cajón, móvil                                | `Menu`               | `X`             |
| Control de tema con la barra encogida (F26)           | `Sun`                | `Moon`          |
| Elemento de navegación, si la app define `activeIcon` | por ejemplo `Folder` | `FolderOpen`    |

Los demás (lupa, "…", pin, lápiz, basura, selector) no tienen un segundo estado y quedan quietos. Con la barra expandida, el control de tema conserva sus dos opciones visibles, como en V1; encogida, se reduce a un solo botón.

**Mostrado pero fuera del kit:** las migas de pan (V1 0:00) y las tarjetas, tablas y listas del contenido. Pertenecen a la página, no a la barra.

**No aparece en ningún video:** versión móvil, selector abierto, submenú abierto con la barra encogida, estados de carga y error. Lo que este plan dice de eso es deducido.

## 4. Medidas

| Medida                          | V2 (aprox.)      | Valor del plan        |
| ------------------------------- | ---------------- | --------------------- |
| Ancho expandido                 | 278 px           | 264 px                |
| Ancho encogido                  | sin escala       | 64 px                 |
| Relleno lateral de la barra     | —                | 10 px                 |
| Relleno lateral de fila         | 12 px (rotulado) | 12 px                 |
| Alto de fila                    | 42–44 px         | 40 px; 44 px en móvil |
| Separación entre filas          | 4–6 px           | 2 px                  |
| Ícono                           | 18–20 px         | 20 px                 |
| Ícono a texto                   | 10 px            | 10 px                 |
| Radio de fila                   | sin medir        | 10 px                 |
| Texto de fila / título de grupo | sin medir        | 14 px / 12 px         |
| Espacio entre grupos            | sin medir        | 20 px                 |

Dos cuentas que deben cumplirse:

- Encogida: `10 + 12 + 20 + 12 + 10 = 64`. El ícono queda centrado sin moverse (F13).
- El título usa el mismo desplazamiento que el ícono, `10 + 12 = 22`, desde una sola variable (F04).

Al encoger, los títulos se vuelven invisibles pero conservan su alto, como en V1: las filas no saltan en vertical.

## 5. Animaciones

| Movimiento         | Medido en V1      | Duración         | Curva                         |
| ------------------ | ----------------- | ---------------- | ----------------------------- |
| Encoger / expandir | 430–450 ms        | 420 ms           | `cubic-bezier(.65,0,.35,1)`   |
| Desvanecer textos  | —                 | 200 ms           | `linear`                      |
| Fondo activo       | 270–300 ms        | 280 ms           | `cubic-bezier(.4,0,.2,1)`     |
| Borde de foco      | 70–130 ms         | 120 ms           | `ease-out`                    |
| Transformar ícono  | no aplica         | resorte `snappy` | rigidez 420, amortiguación 30 |
| Submenú            | 330–370 ms        | 320 ms           | `cubic-bezier(.4,0,.2,1)`     |
| Filtro y fijar     | 200–300 ms, a ojo | 240 ms           | `cubic-bezier(.4,0,.2,1)`     |
| Menú "…"           | —                 | 140 ms           | `ease-out`                    |
| Revelado del tema  | 170–200 ms        | 320 ms           | `ease-in-out`                 |
| Caja al apuntar    | —                 | 100 ms           | `linear`                      |

El revelado del tema es más lento que en el video a propósito: en un monitor grande el círculo recorre mucha más distancia.

Reglas:

- Los íconos se transforman con morphicons. Todo lo demás usa CSS y la Web Animations API, sin otra librería de animación.
- Con `prefers-reduced-motion: reduce` todas las duraciones son 0. morphicons **ignora esa preferencia por defecto**: cada `MorphIcon` debe llevar `reducedMotion="user"`.
- Una interacción a mitad de animación parte de la posición visible, sin saltos.
- El borde de foco se mueve en 120 ms, pero el foco real cambia al instante.

## 6. Tema

Variables propias con prefijo `--sk-`, definidas en el CSS del kit. Cuatro heredan de shadcn cuando el proyecto las tiene; así la barra toma los colores de la app.

| Variable             | Claro         | Oscuro        | Hereda de              |
| -------------------- | ------------- | ------------- | ---------------------- |
| `--sk-bg`            | `#fafafa`     | `#131313`     | `--sidebar`            |
| `--sk-border`        | `#e5e5e5`     | `#2a2a2a`     | `--sidebar-border`     |
| `--sk-ring`          | `#171717`     | `#fafafa`     | `--sidebar-ring`       |
| `--sk-strong`        | `#171717`     | `#fafafa`     | `--sidebar-foreground` |
| `--sk-text-active`   | `--sk-strong` | `--sk-strong` |                        |
| `--sk-text`          | `#525252`     | `#b4b4b4`     |                        |
| `--sk-title`         | `#6b6b6b`     | `#8f8f8f`     |                        |
| `--sk-hover`         | `#e7e7e7`     | `#262626`     |                        |
| `--sk-active`        | `#ffffff`     | `#222222`     |                        |
| `--sk-active-border` | `#e5e5e5`     | `#2e2e2e`     |                        |
| `--sk-field`         | `#f0f0f0`     | `#1e1e1e`     |                        |
| `--sk-badge`         | `#ececec`     | `#2a2a2a`     |                        |
| `--sk-popup`         | `#ffffff`     | `#1c1c1c`     |                        |
| `--sk-danger`        | `#b91c1c`     | `#f87171`     |                        |

- Los pares de texto y fondo con los valores por defecto dan entre 4.68:1 y 17.9:1, por encima de 4.5:1. Cuando se heredan colores del proyecto hay que volver a medir.
- El oscuro se activa con `.dark` o con `[data-theme="dark"]`, porque nuestros proyectos usan ambos.
- Estilo "tarjeta" (V1 0:00) es el predeterminado. Para "bloque negro": `--sk-active: #171717` y `--sk-text-active: #fff`. Para "píldora": lo anterior más `--sk-radius: 999px`.
- El CSS no lleva `@layer`, para que el reinicio de estilos de Tailwind no lo pise.

## 7. Teclado y accesibilidad

| Tecla            | Dónde                            | Acción                                                             |
| ---------------- | -------------------------------- | ------------------------------------------------------------------ |
| Tab / Shift+Tab  | Todo                             | Orden natural; cada enlace sigue siendo alcanzable                 |
| ↓ / ↑            | Lista                            | Fila visible siguiente o anterior, sin dar la vuelta               |
| Inicio / Fin     | Lista                            | Primera o última fila                                              |
| → / ←            | Fila con hijos                   | Abre / cierra; ← en un hijo sube al padre                          |
| Enter            | Fila                             | Navega, o ejecuta `onSelect`                                       |
| Espacio          | Fila que es botón                | Ejecuta                                                            |
| ⌘K, Ctrl+K o `/` | Página                           | Enfoca el buscador; expande la barra o abre el cajón si hace falta |
| ↓                | Buscador                         | Primer resultado                                                   |
| Enter            | Buscador con texto               | Abre el primer resultado                                           |
| Escape           | Buscador, renombrar, menú, cajón | Limpia, cancela o cierra                                           |

Solo ↑, ↓ y Enter aparecen en el video; lo demás es deducido.

- Estructura: `<nav aria-label>` con `<ul>`, `<li>` y `<a>`. No usa `role="menu"`, que es para comandos y no para navegación.
- Un padre con hijos y con `href` propio son dos controles: enlace y botón de flecha. Sin `href`, toda la fila es el botón.
- Los textos invisibles de la barra encogida siguen siendo el nombre accesible del enlace.
- El número de resultados se anuncia en una región `aria-live="polite"`.
- Fondo activo y borde de foco deslizantes llevan `aria-hidden`. En modo de alto contraste del sistema se usa el contorno nativo.
- Todos los textos internos se reciben en `labels`; por defecto, español.

## 8. Versión móvil (deducida)

- Por debajo de 768 px la barra se oculta y `SidebarTrigger` abre un cajón desde la izquierda, de `min(300px, 85vw)`.
- El cajón es un diálogo de Base UI: atrapa el foco, bloquea el desplazamiento del fondo, cierra con Escape, tocando fuera o deslizándolo a la izquierda, y devuelve el foco al botón.
- Siempre expandido, aunque en escritorio esté encogida. Se cierra al navegar.
- Filas de 44 px, "…" siempre visible y campos de 16 px para que iOS no haga zoom.
- Respeta `env(safe-area-inset-*)`.
- El punto de quiebre está en una sola línea del CSS. El JavaScript no lo repite: pregunta si la barra está visible. En nuestros proyectos varía: `fiable` usa 1280 px; `iFound` y `calzado-blade`, 768 px.
- No incluye deslizar para cerrar; ningún video lo muestra.

## 9. API

```tsx
type SidebarIcon = IconNode | string; // IconNode de "lucide", o el atributo d de un trazo de 24×24

type SidebarItem = {
  id: string;
  label: string;
  badge?: string | number;
  disabled?: boolean;
  pinned?: boolean;
  editable?: boolean; // muestra "…"
} & ({ href: string; onSelect?: never } | { href?: never; onSelect?: () => void });

type SidebarParent = SidebarItem & {
  icon: SidebarIcon; // obligatorio en el primer nivel
  activeIcon?: SidebarIcon; // el ícono se transforma en este al quedar activo
  items?: SidebarItem[]; // un solo nivel de hijos
};

type SidebarGroup = {
  id: string;
  title?: string;
  divider?: boolean;
  items: SidebarParent[];
};

type SidebarProps = {
  groups: SidebarGroup[];
  currentPath: string;
  renderLink?: (props: React.ComponentProps<"a">) => React.ReactElement; // por defecto <a>

  brand: { name: string; logo: React.ReactNode; subtitle?: string };
  workspaces?: { id: string; name: string; logo?: React.ReactNode }[];
  onWorkspaceChange?: (id: string) => void;

  headerTrigger?: boolean; // botón de encoger también en el encabezado

  search?: "mod+k" | "/" | "sin-atajo" | false; // por defecto "mod+k"
  onSearch?: () => void; // abre la búsqueda de la app en vez de filtrar

  onPin?: (id: string, pinned: boolean) => void | Promise<void>;
  onRename?: (id: string, label: string) => void | Promise<void>;
  onDelete?: (id: string) => void | Promise<void>;

  theme?: "light" | "dark"; // sin esto no se muestra el control
  onThemeChange?: (theme: "light" | "dark") => void;

  footer?: React.ReactNode;
  footerCollapsed?: React.ReactNode;
  labels?: Partial<SidebarLabels>;
};
```

Exporta `Sidebar`, `SidebarTrigger` y `SidebarScript`.

Reglas:

- **Los datos son de la app.** El kit recibe grupos ya filtrados por permisos y avisa cambios. Solo guarda si está encogido.
- **Íconos como datos:** se importan de `lucide`, no de `lucide-react`, porque morphicons no lee componentes. Al ser datos, pueden pasar de un componente de servidor a uno de cliente.
- **Otras colecciones:** Phosphor, Tabler o un SVG propio se convierten una vez con `svgToIcon`, de `morphicons/adapters`.
- **Accesibilidad de íconos:** no llevan `label`; el nombre lo da el texto del enlace o del botón.
- **Activo:** gana el `href` más largo que coincida con `currentPath` completo o hasta una `/`. Así `/ventas` no se activa en `/ventas-x`, y `/admin` no le gana a `/admin/pedidos`. Se ignoran parámetros y `#`.
- **Raíz:** un `href` de `/` solo coincide exacto.
- **Cambios inmediatos:** fijar y renombrar usan `useOptimistic`; si la promesa falla, se revierte.
- **Estado encogido:** vive en `html[data-sidebar="collapsed"]`. `SidebarScript` lo aplica antes de pintar, sin leer cookies en el servidor, así que las páginas pueden seguir siendo estáticas. El `<html>` necesita `suppressHydrationWarning`. Con una política CSP estricta, `SidebarScript` acepta `nonce`.

Uso en Next.js, con un archivo cliente pequeño propio de cada proyecto:

```tsx
"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sidebar, type SidebarGroup } from "@/components/sidebar-kit/sidebar";
import { Logo } from "@/components/logo";

export function AppSidebar({ groups }: { groups: SidebarGroup[] }) {
  return (
    <Sidebar
      groups={groups}
      currentPath={usePathname()}
      renderLink={(props) => <Link {...props} href={props.href!} />}
      brand={{ name: "Mi app", logo: <Logo /> }}
    />
  );
}
```

Y los grupos, en cualquier archivo:

```tsx
import { Folder, FolderOpen, House } from "lucide";

const groups: SidebarGroup[] = [
  {
    id: "menu",
    title: "Menú",
    items: [
      { id: "inicio", label: "Inicio", href: "/", icon: House },
      { id: "archivos", label: "Archivos", href: "/archivos", icon: Folder, activeIcon: FolderOpen },
    ],
  },
];
```

Con `cacheComponents`, `usePathname` va dentro de `<Suspense>`: envolver `AppSidebar` y usar como alternativa un `<aside>` del mismo ancho para que el contenido no salte.

## 10. Por qué estas decisiones

### Lo que hay en nuestros proyectos

| Proyecto                                   | Next | React | Tailwind | Base UI o Radix | Sidebar actual                                                                       |
| ------------------------------------------ | ---- | ----- | -------- | --------------- | ------------------------------------------------------------------------------------ |
| `fiable`, `fiable-app`, `fiable-ruli`      | 16.3 | 19    | 4        | Base UI         | `AppShell`: grupos, encoge a íconos, tooltip y cajón; mezcla marca, permisos y Clerk |
| `calzado-blade`                            | 16.3 | 19    | 4        | Base UI         | `AdminSidebar`: lista simple y cajón sin manejo de foco                              |
| `todo-distribuidor`                        | 16.3 | 19    | 4        | Base UI         | Casi la misma, con otros enlaces                                                     |
| `carrera`                                  | 16.5 | 19    | 4        | Base UI         | No se encontró                                                                       |
| `iFound`, `iFound-cotizar`                 | 16.2 | 19    | 4        | Radix           | Solo íconos, con cajón; mezcla marca y Clerk                                         |
| `auto-toon` y sus cuatro copias de trabajo | 16.0 | 19    | 4        | Radix           | Una retirada; hoy barras propias por vista                                           |
| `auto-toon-app*`, `vaibes`                 | Expo | 19    | —        | —               | Aplicaciones móviles: el kit no aplica                                               |

Ninguna tiene filtro, renombrar, fijar, fondo deslizante ni flechas.

### Agnóstica de proyecto, no de framework

Todos los proyectos web usan React 19. Hacerla para Vue o Svelte obligaría a usar Web Components, con peor renderizado en servidor y enlaces más difíciles de conectar con Next, para usuarios que hoy no existen. Lo que sí varía entre proyectos es enrutador, marca, permisos, forma de activar el oscuro y nombres de variables; todo eso entra por propiedades o por CSS.

Tampoco exige Tailwind. `calzado-blade` usa `--muted` y `--accent` con otro significado que `auto-toon`, y `fiable` guarda sus colores en otro formato. Un CSS propio evita esos choques.

### Por qué no partir de la sidebar de shadcn

Ya resuelve encoger, tooltip, cajón, submenús y contadores. No trae filtro, renombrar, fijar, fondo deslizante, flechas ni control de tema. Existe en versiones Radix y Base UI con API distintas, así que habría que mantener las diferencias por duplicado y no se podrían garantizar las mismas medidas. Se toma de ella la idea de las variables `--sidebar-*`.

### Distribución

| Opción                                         | A favor                                                                                                                                                                                        | En contra                                                                                |
| ---------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| **Registro shadcn desde GitHub (recomendada)** | Un comando; funciona con repo privado o público; versión fija por etiqueta; cada proyecto puede ajustar su copia; cinco de nuestras seis familias de proyectos web ya tienen `components.json` | Las mejoras no llegan solas: hay que reinstalar y revisar diferencias                    |
| Paquete npm                                    | Actualizar es subir versión                                                                                                                                                                    | Publicar y compilar; personalizar exige más propiedades; un cambio puede afectar a todos |
| Copiar a mano                                  | Nada que mantener                                                                                                                                                                              | Sin versiones                                                                            |

Se puede empezar por el registro y publicar en npm después sin cambiar el código.

## 11. Estructura del repo e instalación

```text
sidebar-kit/
├── registry.json
├── registry/sidebar-kit/
│   ├── sidebar.tsx            componente, botón y script
│   ├── sidebar-logic.ts       activo, filtro, orden y teclado; sin React
│   └── sidebar.css            medidas, tema y animaciones
├── demo/                      Vite + React, sin Tailwind ni Next
├── tests/
│   ├── logic.test.ts
│   ├── server.test.ts
│   └── sidebar.spec.ts
├── package.json
├── PLAN.md · README.md · LICENSE · CHANGELOG.md
```

La demo sin Next ni Tailwind es también la prueba de que el kit no depende de ellos. Usa datos inventados.

Comando para terceros:

```bash
npx shadcn@latest add "agonzalez1704/sidebar-kit/sidebar-kit#refs/tags/v1.0.0"
```

- **Privado:** el mismo comando, con `gh auth login` o `GITHUB_TOKEN`.
- **Sin shadcn:** copiar los tres archivos e instalar las tres dependencias.
- **Actualizar:** repetir con la etiqueta nueva y `--diff`; después `--overwrite`. Los cambios propios se pierden con `--overwrite`, así que conviene ajustar colores y medidas fuera de esos archivos.

Probado el 26 de diciembre de 2026 con shadcn 4.24.1, el kit real y la ruta de un archivo local, en Next 16.5.3 con Tailwind y en Vite sin Tailwind:

- Copió los tres archivos, agregó las dependencias, dejó el CSS del proyecto idéntico y ambos compilaron.
- En Next, con `next-themes`: sin avisos de hidratación, sin parpadeo al recargar encogida y con el revelado circular.
- Sin `components.json`, el comando se detiene a preguntar si lo crea. `fiable` y sus copias no lo tienen: ahí conviene copiar a mano.

La instalación desde GitHub, con el repo privado y `gh auth login`, también se probó: última versión y etiqueta fija.

## 12. Pruebas y orden de construcción

| Prueba              | Herramienta                              | Cubre                                                                |
| ------------------- | ---------------------------------------- | -------------------------------------------------------------------- |
| Lógica              | `bun test`                               | Activo, filtro con acentos, orden de fijados, fila siguiente         |
| Navegador           | Playwright en Chromium, WebKit y Firefox | F01–F27, incluida la medición de 0 px (F04, F13)                     |
| Accesibilidad       | `@axe-core/playwright`                   | Claro y oscuro, abierta, encogida y móvil                            |
| Movimiento reducido | Playwright                               | Ninguna animación activa, incluidos los íconos                       |
| Instalación         | Proyectos temporales                     | Next con Tailwind y Vite sin Tailwind; ambos compilan                |
| Neutralidad         | Búsqueda de texto                        | Ningún nombre de marca, ruta, `next/` ni Clerk dentro de `registry/` |

Cada paso termina con sus pruebas en verde:

1. **Base.** `package.json`, demo, `registry.json` y las tres piezas vacías. _Listo cuando la instalación local funciona en los dos proyectos temporales._
2. **Lógica pura** con sus pruebas.
3. **Estructura estática:** F01–F09, F11 y F24, en claro y oscuro, con los íconos ya dibujados por morphicons. _Listo cuando F04 mide 0 px._
4. **Encoger:** F13–F17. _Listo cuando los íconos se mueven 0 px y la recarga no parpadea._
5. **Fondo deslizante, submenús e íconos que se transforman:** F10, F12 y F27.
6. **Teclado y búsqueda:** F18, F19 y F25.
7. **Editables:** F20–F23, incluido el fallo de la app.
8. **Tema:** F26.
9. **Móvil:** sección 8.
10. **Cierre:** accesibilidad completa, tres navegadores, README con ejemplos, etiqueta `v1.0.0`.
11. **Primer proyecto real,** aparte y con permiso. Sugerido: `calzado-blade`; es la sidebar más simple, ya usa Base UI y tiene `components.json`.

Crear el repo en GitHub, hacerlo público o publicar la etiqueta requiere un visto bueno explícito.

**Riesgos por vigilar**

- El revelado circular depende de que la app cambie el tema de forma síncrona. Con `next-themes` funciona; con otra solución hay que comprobarlo.
- Los proyectos que hoy usan `lucide-react` deben importar de `lucide` los íconos de la barra, con versiones alineadas. `calzado-blade` y `todo-distribuidor` usan Phosphor: convertir con `svgToIcon` o cambiar a `lucide`.
- morphicons agrega unos 10 KB comprimidos, según su documentación, y otros 5 KB solo si se usan íconos rellenos. Lo mantiene una persona: se fija la versión y, si se abandona, basta cambiar un único componente interno.
- En `iFound` y `auto-toon`, Base UI convivirá con Radix: más código descargado, sin conflicto esperado. Se mide al integrarlos.
- `auto-toon` e `iFound` heredarán sus colores `--sidebar`; hay que revisar contraste ahí.

**No incluido, porque no aparece en los videos y nadie lo pidió:** arrastrar para ordenar, cambiar el ancho arrastrando, barra a la derecha, más de un nivel de submenús, atajo para encoger y soporte de derecha a izquierda.

## 13. Decisiones del dueño

Aprobadas el 26 de diciembre de 2026: nombre, licencia y distribución recomendados. El repo empezó privado; hacerlo público sigue pendiente.

| Decisión            | Recomendación                                               | Alternativas                                                                  |
| ------------------- | ----------------------------------------------------------- | ----------------------------------------------------------------------------- |
| Nombre              | `sidebar-kit`: describe lo que es                           | `riel`, `barra-lateral`                                                       |
| Licencia            | MIT: permite uso libre, también comercial                   | Apache-2.0, que agrega cláusula de patentes; o sin licencia, para uso interno |
| Distribución        | Registro shadcn desde GitHub                                | Paquete npm                                                                   |
| Visibilidad inicial | Privado hasta probarlo en un proyecto real; después público | Público desde el inicio                                                       |
