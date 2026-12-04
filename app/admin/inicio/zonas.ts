// Mapa del Inicio de GastroHelp: cada zona y sus accesos.

/**
 * Dirección base de la red privada (Tailscale) del PC de captación.
 * Es la única que hay que cambiar si cambia el equipo o la red.
 * Captación sale por https (443) y los documentos por el puerto 8443.
 */
export const RED_PRIVADA =
  process.env.NEXT_PUBLIC_GH_RED_PRIVADA || "https://desktop-oh2pelc.tail3e9e99.ts.net";

const CAPTACION = RED_PRIVADA;
const DOCUMENTOS = `${RED_PRIVADA}:8443`;

export type Donde = "panel" | "red" | "pc" | "web";

export type Acceso = {
  id: string;
  nombre: string;
  linea: string;
  href: string;
  icono: string;
  donde: Donde;
  /** Tarjeta grande dentro de su zona. */
  grande?: boolean;
  /** Número en vivo que la pantalla rellena si lo tiene. */
  vivo?: "clientes";
  /** Atajos dentro de la misma herramienta. */
  atajos?: { nombre: string; href: string }[];
  /** En vez de abrir, copia este texto (comandos del PC). */
  copiar?: string;
};

export type Zona = { id: string; titulo: string; accesos: Acceso[] };

export const DONDE: Record<Donde, string> = {
  panel: "Panel",
  red: "Red privada",
  pc: "Solo en tu PC",
  web: "Internet",
};

export const ZONAS: Zona[] = [
  {
    id: "clientes",
    titulo: "Clientes",
    accesos: [
      {
        id: "restaurantes",
        nombre: "Mis restaurantes",
        linea: "Cada cliente con sus servicios, enlaces y caso de éxito.",
        href: "/admin",
        icono: "store",
        donde: "panel",
        grande: true,
        vivo: "clientes",
      },
      {
        id: "alta",
        nombre: "Dar de alta",
        linea: "Nuevo restaurante y su puesta en marcha paso a paso.",
        href: "/admin/onboarding-restaurante",
        icono: "plus",
        donde: "panel",
      },
      {
        id: "entrar",
        nombre: "Entrar en su panel",
        linea: "Abre el panel de un restaurante como lo ve el dueño.",
        href: "/admin/seleccionar-restaurante",
        icono: "door",
        donde: "panel",
      },
      {
        id: "webs",
        nombre: "Webs",
        linea: "Estado y enlaces de la web de cada restaurante.",
        href: "/admin/webs",
        icono: "globe",
        donde: "panel",
      },
      {
        id: "control",
        nombre: "Todos juntos",
        linea: "Reservas, clientes y actividad de todos a la vez.",
        href: "/admin/control",
        icono: "grid",
        donde: "panel",
      },
    ],
  },
  {
    id: "captacion",
    titulo: "Captación",
    accesos: [
      {
        id: "captacion",
        nombre: "Captar restaurantes",
        linea: "Leads, mensajes por aprobar, llamadas y seguimiento.",
        href: CAPTACION,
        icono: "radar",
        donde: "red",
        grande: true,
        atajos: [
          { nombre: "Por revisar", href: `${CAPTACION}/#revisar` },
          { nombre: "Segundos intentos", href: `${CAPTACION}/#reintentos` },
          { nombre: "Llamadas y fichas", href: `${CAPTACION}/#llamadas` },
          { nombre: "Listas de WhatsApp", href: `${CAPTACION}/#listas` },
          { nombre: "Email", href: `${CAPTACION}/#email` },
          { nombre: "Clientes e informes", href: `${CAPTACION}/#clientes` },
        ],
      },
      {
        id: "embudo",
        nombre: "Embudo",
        linea: "De encontrado a cliente: dónde se pierde cada uno.",
        href: `${CAPTACION}/embudo`,
        icono: "funnel",
        donde: "red",
      },
      {
        id: "documentos",
        nombre: "Documentos",
        linea: "Fichas de llamada, informes y propuestas en PDF.",
        href: DOCUMENTOS,
        icono: "file",
        donde: "red",
      },
      {
        id: "llamada",
        nombre: "Reserva de llamadas",
        linea: "Tu calendario público para que te reserven.",
        href: "https://cal.com/gastrohelp/llamada",
        icono: "phone",
        donde: "web",
      },
    ],
  },
  {
    id: "reputacion",
    titulo: "Reputación",
    accesos: [
      {
        id: "opiniones",
        nombre: "Panel de reputación",
        linea: "Opiniones, seguimiento y materiales QR por restaurante.",
        href: "/opiniones-admin",
        icono: "star",
        donde: "panel",
        grande: true,
      },
      {
        id: "acceso-reputacion",
        nombre: "Acceso de reputación",
        linea: "La puerta de entrada que usan los dueños.",
        href: "/reputacion/acceso",
        icono: "key",
        donde: "panel",
      },
    ],
  },
  {
    id: "taller",
    titulo: "Taller",
    accesos: [
      {
        id: "inicio-pc",
        nombre: "Pantalla de altas",
        linea: "Fichas de clientes y enlace del formulario al dueño.",
        href: "http://localhost:4400",
        icono: "monitor",
        donde: "pc",
        grande: true,
        atajos: [
          { nombre: "Getares", href: "http://localhost:4500" },
          { nombre: "Fogón Dominicano", href: "http://localhost:4501" },
          { nombre: "Cantina de Esther", href: "http://localhost:4502" },
        ],
      },
      {
        id: "formulario",
        nombre: "Formulario del dueño",
        linea: "Lo que rellena cada restaurante al empezar.",
        href: "https://gastrohelp-alta.vercel.app",
        icono: "form",
        donde: "web",
      },
      {
        id: "herramientas",
        nombre: "Herramientas",
        linea: "Utilidades del panel: invitaciones, cartas, QR.",
        href: "/admin/herramientas",
        icono: "tools",
        donde: "panel",
      },
      {
        id: "qa",
        nombre: "QA y consola",
        linea: "Estado de QA con gh.cmd. Toca para copiar el comando.",
        href: "#",
        icono: "terminal",
        donde: "pc",
        copiar: ".\\gh.cmd qa status",
      },
      {
        id: "ajustes",
        nombre: "Ajustes",
        linea: "Ocultos del admin, pantallas antiguas y salir.",
        href: "/admin/ajustes",
        icono: "settings",
        donde: "panel",
      },
    ],
  },
];
