import "./demo.css";
import { StrictMode, useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Bell,
  ChartColumn,
  CircleHelp,
  FileText,
  Folder,
  FolderOpen,
  FolderPlus,
  House,
  List,
  Mail,
  Settings,
  Sparkles,
  Users,
} from "lucide";
import { Sidebar, SidebarTrigger, type SidebarGroup } from "../registry/sidebar-kit/sidebar";

// ?fail rejects every change, ?slash uses "/", ?palette searches in a dialog, ?header moves the trigger, ?plain drops the extras, ?many adds rows.
const flags = new URLSearchParams(location.search);
document.documentElement.dataset.look = flags.get("look") ?? "";

type FolderItem = { id: string; label: string; pinned?: boolean };
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function App() {
  const [path, setPath] = useState(location.pathname);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [folders, setFolders] = useState<FolderItem[]>([
    { id: "f1", label: "Lanzamiento de verano" },
    { id: "f2", label: "Creadores" },
    { id: "f3", label: "Favoritos del equipo" },
  ]);

  const palette = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const onPop = () => setPath(location.pathname);
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  const change = async (update: (list: FolderItem[]) => FolderItem[]) => {
    await wait(150);
    if (flags.has("fail")) throw new Error("rejected");
    setFolders(update);
  };

  const groups: SidebarGroup[] = [
    {
      id: "menu",
      title: "Menú",
      items: [
        { id: "home", label: "Inicio", href: "/", icon: House },
        { id: "people", label: "Personas", href: "/personas", icon: Users },
        { id: "lists", label: "Listas", href: "/listas", icon: List, badge: 12 },
        { id: "email", label: "Email", href: "/email", icon: Mail, badge: 0 },
        {
          id: "engines",
          label: "Motores",
          icon: Sparkles,
          items: [
            { id: "one", label: "Primero", href: "/motores/primero" },
            { id: "two", label: "Segundo", href: "/motores/segundo" },
            { id: "three", label: "Tercero", href: "/motores/tercero" },
          ],
        },
        {
          id: "reports",
          label: "Reportes",
          href: "/reportes",
          icon: ChartColumn,
          items: [{ id: "monthly", label: "Mensual", href: "/reportes/mensual" }],
        },
        { id: "soon", label: "Avisos", href: "/avisos", icon: Bell, disabled: true },
      ],
    },
    {
      id: "folders",
      title: "Carpetas",
      divider: true,
      items: [
        ...folders.map((f) => ({
          ...f,
          href: `/carpetas/${f.id}`,
          icon: Folder,
          activeIcon: FolderOpen,
          editable: true,
        })),
        {
          id: "create",
          label: "Crear carpeta",
          icon: FolderPlus,
          onSelect: () => setFolders((list) => [...list, { id: `f${Date.now()}`, label: "Carpeta nueva" }]),
        },
      ],
    },
    {
      id: "help",
      title: "Ayuda",
      items: [
        { id: "guide", label: "Guía", href: "/guia", icon: FileText },
        { id: "support", label: "Soporte", href: "/soporte", icon: CircleHelp },
        { id: "config", label: "Configuración", href: "/configuracion", icon: Settings },
        ...(flags.has("many")
          ? Array.from({ length: 60 }, (_, i) => ({
              id: `m${i}`,
              label: `Fila ${i}`,
              href: `/fila/${i}`,
              icon: FileText,
            }))
          : []),
      ],
    },
  ];
  const plain = flags.has("plain");

  return (
    <div className="layout">
      <Sidebar
        groups={groups}
        currentPath={path}
        renderLink={(props) => (
          <a
            {...props}
            onClick={(event) => {
              event.preventDefault();
              history.pushState(null, "", props.href + location.search);
              setPath(props.href!);
              props.onClick?.(event);
            }}
          />
        )}
        brand={{
          name: "Mi aplicación",
          subtitle: plain ? undefined : "Equipo de prueba",
          logo: <span className="logo">M</span>,
        }}
        workspaces={
          plain
            ? undefined
            : [
                { id: "a", name: "Equipo de prueba" },
                { id: "b", name: "Otro equipo" },
              ]
        }
        headerTrigger={flags.has("header")}
        search={flags.has("slash") ? "/" : "mod+k"}
        onSearch={flags.has("palette") ? () => palette.current?.open || palette.current?.showModal() : undefined}
        onPin={(id, pinned) => change((list) => list.map((f) => (f.id === id ? { ...f, pinned } : f)))}
        onRename={(id, label) => change((list) => list.map((f) => (f.id === id ? { ...f, label } : f)))}
        onDelete={(id) => change((list) => list.filter((f) => f.id !== id))}
        theme={plain ? undefined : theme}
        onThemeChange={(next) => {
          document.documentElement.classList.toggle("dark", next === "dark");
          setTheme(next);
        }}
        footer={
          plain ? undefined : (
            <div className="user">
              <span className="avatar">AB</span>Ana Bravo
            </div>
          )
        }
        footerCollapsed={
          <div className="user">
            <span className="avatar">AB</span>
          </div>
        }
      />
      <main>
        <header>
          <SidebarTrigger />
          <span>{path}</span>
        </header>
        <h1>Contenido</h1>
        <p>
          <label htmlFor="note">Nota</label> <input id="note" />
        </p>
      </main>
      <dialog ref={palette} aria-label="Buscar en la app">
        <input aria-label="Qué buscas" />
      </dialog>
    </div>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
