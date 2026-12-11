// Mapa del Inicio de GastroHelp: cada zona y sus accesos.

export type Donde = "panel" | "red" | "web";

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
};

export type Zona = { id: string; titulo: string; accesos: Acceso[] };

export const DONDE: Record<Donde, string> = {
  panel: "Panel",
  red: "Tu PC",
  web: "Internet",
};

const captacion = "/admin/captacion";

export const ZONAS: Zona[] = [
  {
    id: "control",
    titulo: "Control",
    accesos: [
      {
        id: "control",
        nombre: "Todo lo que hay",
        linea: "Lo de hoy, dónde está cada cosa y todo lo que hemos hecho.",
        href: "/admin/mapa",
        icono: "compass",
        donde: "panel",
        grande: true,
        atajos: [
          { nombre: "Hoy", href: "/admin/mapa#hoy" },
          { nombre: "Mapa", href: "/admin/mapa#mapa" },
          { nombre: "Diario", href: "/admin/mapa#diario" },
          { nombre: "Mejoras", href: "/admin/mapa#mejoras" },
        ],
      },
    ],
  },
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
        linea: "Nuevo restaurante: datos, servicios y audio. Te da el formulario para el dueño.",
        href: "/admin/alta#nuevo",
        icono: "plus",
        donde: "panel",
      },
      {
        id: "paneles",
        nombre: "Entrar en su panel",
        linea: "Elige un restaurante y entra en su panel.",
        href: "/admin/paneles",
        icono: "door",
        donde: "panel",
      },
      {
        id: "webs",
        nombre: "Webs",
        linea: "La web de cada restaurante y cómo va.",
        href: "/admin/webs",
        icono: "globe",
        donde: "panel",
      },
      {
        id: "juntos",
        nombre: "Todos juntos",
        linea: "Servicios y cifras de todos de un vistazo.",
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
        href: captacion,
        icono: "radar",
        donde: "panel",
        grande: true,
        atajos: [
          { nombre: "Por revisar", href: `${captacion}#revisar` },
          { nombre: "Segundos intentos", href: `${captacion}#reintentos` },
          { nombre: "Llamadas y fichas", href: `${captacion}#llamadas` },
          { nombre: "Listas de WhatsApp", href: `${captacion}#listas` },
          { nombre: "Email", href: `${captacion}#email` },
          { nombre: "Clientes e informes", href: `${captacion}#clientes` },
        ],
      },
      {
        id: "llamadas",
        nombre: "Llamadas agendadas",
        linea: "Las llamadas que te han reservado en el calendario.",
        href: "https://app.cal.com/bookings/upcoming",
        icono: "phone",
        donde: "web",
      },
      {
        id: "embudo",
        nombre: "Embudo",
        linea: "De encontrado a cliente: dónde se pierde cada uno.",
        href: `${captacion}/embudo`,
        icono: "funnel",
        donde: "panel",
      },
      {
        id: "documentos",
        nombre: "Documentos",
        linea: "Fichas de llamada, informes y propuestas en PDF.",
        href: "/admin/documentos",
        icono: "file",
        donde: "panel",
      },
    ],
  },
];
