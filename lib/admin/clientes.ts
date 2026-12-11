import "server-only";
import { enTuPC } from "./redPrivada";

// Restaurantes que ve el admin de GastroHelp (pantalla principal de /admin).
// Fuente: las fichas de cada cliente en GASTROHELP/clientes/<id>/ficha.json.
// Se entregan solo por /api/admin/clientes, después de comprobar que quien pide es admin.
// Los que no están aquí (New Talgo y restaurantes de prueba) no salen: no se borra nada.

export type EstadoServicio = "ok" | "wait" | "todo";

export type Metrica = {
  nombre: string;
  antes: string;
  fechaAntes: string;
  ahora: string | null;
  fechaAhora: string;
  nota?: string;
};

export type FotoFechada = { fecha: string; nota: string; foto: string | null };

export type ClienteAdmin = {
  id: string;
  nombre: string;
  ciudad: string;
  foto: string | null;
  heroe: string | null;
  letra: string;
  estado: { tipo: EstadoServicio; texto: string };
  contratado: string;
  desde: string;
  contacto: string;
  servicios: {
    icono: string;
    nombre: string;
    estado: EstadoServicio;
    nota: string;
    avance: number;
  }[];
  enlaces: { icono: string; nombre: string; url: string; local?: boolean }[];
  /** Nombre exacto en la plataforma (tabla restaurantes) para enlazar su panel, si lo tiene. */
  plataforma?: string;
  /** Dónde se entra a su panel (lo que usa el dueño), si ya lo tiene. */
  panel?: string;
  exito: {
    metricas: Metrica[];
    apartados: { icono: string; titulo: string; fotos: FotoFechada[] }[];
  };
};

const F = "/gh-admin/fotos";
const X = "/gh-admin/exito";
const HOY = "3 dic 2026";

export const OCULTOS = [
  "New Talgo",
  "GastroHelp Fidelización Prueba",
  "Restaurantes de prueba de reseñas",
];

export const CLIENTES: ClienteAdmin[] = [
  {
    id: "getares",
    nombre: "El Mirador de Getares",
    ciudad: "Algeciras",
    foto: `${F}/getares-brasa.webp`,
    heroe: `${F}/getares-vista.webp`,
    letra: "G",
    estado: { tipo: "wait", texto: "Se entrega el 18 dic" },
    contratado: "Pack completo",
    desde: "28 nov 2026",
    contacto: "Santiago",
    servicios: [
      { icono: "📍", nombre: "Ficha de Google", estado: "wait", nota: "Creada con 18 fotos. Falta el vídeo de verificación.", avance: 0.75 },
      { icono: "🌐", nombre: "Web", estado: "wait", nota: "Hecha con su carta. Falta publicarla y fotos del club.", avance: 0.8 },
      { icono: "📅", nombre: "Reservas online", estado: "wait", nota: "Funcionan en local. Faltan sus mesas reales.", avance: 0.7 },
      { icono: "🧾", nombre: "Panel de reservas", estado: "ok", nota: "Hoy, Mesas, Calendario y Ajustes listos.", avance: 1 },
      { icono: "🔎", nombre: "SEO local", estado: "todo", nota: "Plan preparado. Empieza al publicar la web.", avance: 0.2 },
    ],
    enlaces: [
      { icono: "🌐", nombre: "Web", url: "https://elmiradordegetares.com" },
      { icono: "📅", nombre: "Reservas", url: "https://elmiradordegetares.com/reservar" },
      { icono: "🧾", nombre: "Panel", url: "https://elmiradordegetares.com/panel" },
      { icono: "📍", nombre: "Google Maps", url: "https://www.google.com/maps/search/?api=1&query=36.09945297241211%2C-5.446557521820068" },
    ],
    panel: "https://elmiradordegetares.com/panel",
    exito: {
      metricas: [
        { nombre: "Ficha en Google", antes: "No existía", fechaAntes: "28 nov", ahora: "Creada", fechaAhora: HOY, nota: "18 fotos subidas. Falta que Google la verifique con el vídeo" },
        { nombre: "Reseñas en Google", antes: "0", fechaAntes: "28 nov", ahora: "0", fechaAhora: HOY, nota: "Empiezan cuando la ficha esté verificada" },
        { nombre: "Visitas a la web", antes: "0", fechaAntes: "28 nov · sin web", ahora: "0", fechaAhora: HOY + " · sin publicar" },
        { nombre: "Reservas desde la web", antes: "0", fechaAntes: "28 nov", ahora: "0", fechaAhora: HOY + " · sin publicar" },
      ],
      apartados: [
        { icono: "📍", titulo: "Ficha de Google", fotos: [
          { fecha: "28 nov 2026", nota: "El club no tenía ficha propia en Google.", foto: null },
          { fecha: "1 dic 2026", nota: "Ficha creada con sus datos y 18 fotos (esta es una de ellas). Aún no sale en Maps: falta el vídeo de verificación.", foto: `${F}/getares-parrillada.webp` },
        ] },
        { icono: "🌐", titulo: "Web y reservas", fotos: [
          { fecha: "28 nov 2026", nota: "Sin web propia.", foto: null },
          { fecha: HOY, nota: "Web montada con su carta y sus días, en local.", foto: `${X}/getares-web-2026-12-03.webp` },
          { fecha: HOY, nota: "Reservas online funcionando en local.", foto: `${X}/getares-reservas-2026-12-03.webp` },
        ] },
      ],
    },
  },
  {
    id: "fogon",
    nombre: "El Fogón Dominicano",
    ciudad: "Sevilla",
    foto: `${F}/fogon-picapollo.webp`,
    heroe: `${F}/fogon-neon.jpg`,
    letra: "F",
    estado: { tipo: "ok", texto: "Publicado el 7 dic" },
    contratado: "30 €/mes",
    desde: "1 dic 2026",
    contacto: "Claribel",
    servicios: [
      { icono: "📍", nombre: "Ficha de Google", estado: "ok", nota: "Web, carta y «Buscar mesa» ya salen en la ficha (visto el 11 dic). Sin reseñas nuevas desde el 3 dic.", avance: 0.9 },
      { icono: "🌐", nombre: "Web", estado: "ok", nota: "Publicada el 7 dic en elfogondominicano.es.", avance: 1 },
      { icono: "📋", nombre: "Carta digital con QR", estado: "ok", nota: "Publicada el 8 dic con los 10 platos y precios de su WhatsApp.", avance: 0.9 },
      { icono: "📅", nombre: "Reservas online", estado: "wait", nota: "Funcionan desde el 7 dic: 0 por la web y 3 apuntadas por teléfono en el panel. Faltan plazas y mesas.", avance: 0.8 },
      { icono: "🔎", nombre: "SEO local", estado: "wait", nota: "1.ª web en Google por «restaurante dominicano sevilla» (11 dic). Aún no sale en el mapa.", avance: 0.4 },
    ],
    enlaces: [
      { icono: "🌐", nombre: "Web", url: "https://elfogondominicano.es" },
      { icono: "📋", nombre: "Carta", url: "https://elfogondominicano.es/carta" },
      { icono: "📅", nombre: "Reservas", url: "https://elfogondominicano.es/reservar" },
      { icono: "🧾", nombre: "Panel", url: "https://elfogondominicano.es/panel" },
      { icono: "📍", nombre: "Google Maps", url: "https://maps.app.goo.gl/KKdRCxiyEkkZ4K6f6" },
      { icono: "📸", nombre: "Instagram", url: "https://www.instagram.com/elfog.ondominicano/" },
      { icono: "🎵", nombre: "TikTok", url: "https://www.tiktok.com/@el.fogn.dominican0" },
    ],
    panel: "https://elfogondominicano.es/panel",
    exito: {
      metricas: [
        { nombre: "Nota en Google", antes: "4,8", fechaAntes: "3 dic", ahora: "4,8", fechaAhora: "11 dic" },
        { nombre: "Reseñas en Google", antes: "27", fechaAntes: "3 dic", ahora: "27", fechaAhora: "11 dic", nota: "Ninguna nueva en 8 días" },
        { nombre: "Reseñas respondidas", antes: "2 de 27", fechaAntes: "3 dic, antes de responder", ahora: "27 de 27", fechaAhora: "11 dic", nota: "25 respuestas publicadas con tu okey" },
        { nombre: "Interacciones con la ficha", antes: "164", fechaAntes: "3 dic", ahora: "186", fechaAhora: "7 dic", nota: "Llamadas, rutas y visitas desde Google. 1.091 personas vieron la ficha en noviembre" },
        { nombre: "Personas que entran a la web desde la ficha", antes: "0", fechaAntes: "7 dic · sin enlace", ahora: "9", fechaAhora: "8–11 dic", nota: "Contadas en el servidor por el enlace de la ficha de Google" },
        { nombre: "Puesto en Google · «restaurante dominicano sevilla»", antes: "No salía", fechaAntes: "1 dic · sin web", ahora: "1.ª web, fuera del mapa", fechaAhora: "11 dic", nota: "En el mapa salen Bar Julia, Break GastroBar y Bar La Morena" },
        { nombre: "Reservas desde la web", antes: "0", fechaAntes: "1 dic", ahora: "0", fechaAhora: "11 dic · 4 días publicada", nota: "3 reservas apuntadas por teléfono en el panel el 8 dic. La portada solo ofrecía llamar" },
      ],
      apartados: [
        { icono: "📍", titulo: "Ficha de Google", fotos: [
          { fecha: HOY, nota: "4,8 con 27 reseñas, todas respondidas, y novedad de diciembre.", foto: `${X}/fogon-google-2026-12-03.webp` },
        ] },
        { icono: "🌐", titulo: "Web y carta", fotos: [
          { fecha: "1 dic 2026", nota: "Sin web ni carta digital.", foto: null },
          { fecha: HOY, nota: "Portada «Se enciende el Fogón», en local.", foto: `${X}/fogon-web-2026-12-03.webp` },
          { fecha: HOY, nota: "Carta digital en borrador.", foto: `${X}/fogon-carta-2026-12-03.webp` },
          { fecha: "7 dic 2026", nota: "Web publicada en elfogondominicano.es, con reservas y avisos por correo.", foto: null },
          { fecha: "8 dic 2026", nota: "Carta nueva publicada, y web, carta y reservas enlazadas en la ficha de Google.", foto: null },
          { fecha: "11 dic 2026", nota: "La web sale la primera en Google por «restaurante dominicano sevilla».", foto: null },
        ] },
      ],
    },
  },
  {
    id: "esther",
    nombre: "La Cantina de Esther",
    ciudad: "Molina de Segura",
    foto: `${F}/esther-fabada.webp`,
    heroe: `${F}/esther-asturias.webp`,
    letra: "E",
    estado: { tipo: "todo", texto: "Propuesta enviada" },
    contratado: "Web",
    desde: "30 nov 2026",
    contacto: "Esther",
    servicios: [
      { icono: "🌐", nombre: "Web", estado: "wait", nota: "Portada con concepto aprobado. Faltan sus fotos y su carta.", avance: 0.35 },
    ],
    enlaces: [
      { icono: "🌐", nombre: "Web", url: enTuPC.restaurante(4502, "/"), local: true },
      { icono: "📍", nombre: "Google Maps", url: "https://maps.app.goo.gl/Kj4xd36XALFG92zD6" },
    ],
    exito: {
      metricas: [
        { nombre: "Nota en Google", antes: "4,9", fechaAntes: "3 dic", ahora: "4,9", fechaAhora: HOY },
        { nombre: "Reseñas en Google", antes: "13", fechaAntes: "3 dic", ahora: "13", fechaAhora: HOY },
        { nombre: "Visitas a la web", antes: "0", fechaAntes: "30 nov · sin web", ahora: "0", fechaAhora: HOY + " · propuesta" },
      ],
      apartados: [
        { icono: "📍", titulo: "Ficha de Google", fotos: [
          { fecha: HOY, nota: "4,9 con 13 reseñas. Sin fotos propias ni web en la ficha.", foto: `${X}/esther-google-2026-12-03.webp` },
        ] },
        { icono: "🌐", titulo: "Web", fotos: [
          { fecha: "30 nov 2026", nota: "Sin web.", foto: null },
          { fecha: HOY, nota: "Portada de la propuesta, en local.", foto: `${X}/esther-web-2026-12-03.webp` },
        ] },
      ],
    },
  },
  {
    id: "bodegon",
    nombre: "Asador El Bodegón",
    ciudad: "",
    foto: null,
    heroe: null,
    letra: "B",
    estado: { tipo: "todo", texto: "Por empezar" },
    contratado: "Contratado",
    desde: "2 dic 2026",
    contacto: "Juan",
    servicios: [
      { icono: "🌐", nombre: "Web", estado: "todo", nota: "Esperando sus datos del formulario.", avance: 0.05 },
      { icono: "📅", nombre: "Reservas online", estado: "todo", nota: "Faltan horario y mesas.", avance: 0.05 },
      { icono: "🧾", nombre: "Panel de reservas", estado: "todo", nota: "Falta quién lo usará.", avance: 0.05 },
      { icono: "🔎", nombre: "SEO local", estado: "todo", nota: "Empieza con la web.", avance: 0.05 },
    ],
    enlaces: [
      { icono: "🌐", nombre: "Su web de ahora", url: "https://www.asadorelbodegon.com/" },
      { icono: "📍", nombre: "Google Maps", url: "https://maps.app.goo.gl/iLdKAkpWRKmpQPEX8" },
    ],
    exito: {
      metricas: [
        { nombre: "Nota en Google", antes: "4,8", fechaAntes: "3 dic", ahora: "4,8", fechaAhora: HOY },
        { nombre: "Reseñas en Google", antes: "232", fechaAntes: "3 dic", ahora: "232", fechaAhora: HOY },
        { nombre: "Reservas desde la web", antes: "Sin medir", fechaAntes: "su web actual", ahora: null, fechaAhora: "con la web nueva" },
      ],
      apartados: [
        { icono: "📍", titulo: "Ficha de Google", fotos: [
          { fecha: HOY, nota: "Así está al empezar: 4,8 con 232 reseñas.", foto: `${X}/bodegon-google-2026-12-03.webp` },
        ] },
        { icono: "🌐", titulo: "Web", fotos: [
          { fecha: HOY, nota: "Su web antes de GastroHelp (no la hemos hecho nosotros).", foto: `${X}/bodegon-web-2026-12-03.webp` },
        ] },
      ],
    },
  },
  {
    id: "hispanos",
    nombre: "Hispanos Grill",
    ciudad: "Cambre",
    foto: "https://hispanosgrill.com/wp-content/uploads/2024/12/parrillada-hispanos-grill-560x560.jpg",
    heroe: "https://hispanosgrill.com/wp-content/uploads/2024/12/hispanos-grill-vaca-03.jpg",
    letra: "H",
    estado: { tipo: "ok", texto: "Entregado" },
    contratado: "Reseñas y reputación",
    desde: "sep 2026",
    contacto: "",
    servicios: [
      { icono: "⭐", nombre: "Reseñas por WhatsApp", estado: "ok", nota: "Funcionando. Pide la opinión al cliente después de la visita.", avance: 1 },
      { icono: "📊", nombre: "Panel de reputación", estado: "ok", nota: "Opiniones, seguimiento y materiales QR. Se abre desde «Entrar en su panel».", avance: 1 },
    ],
    enlaces: [
      { icono: "📊", nombre: "Panel de reputación", url: "/opiniones-admin" },
      { icono: "🌐", nombre: "Su web", url: "https://hispanosgrill.com" },
      { icono: "📍", nombre: "Google Maps", url: "https://maps.app.goo.gl/7yQWWwVW6nxZz4NbA" },
      { icono: "📸", nombre: "Instagram", url: "https://www.instagram.com/hispanos_grill/" },
    ],
    plataforma: "Hispanos Grill",
    panel: "/opiniones-admin",
    exito: {
      metricas: [
        { nombre: "Nota en Google", antes: "Sin medir", fechaAntes: "sep 2026", ahora: "4,1", fechaAhora: HOY },
        { nombre: "Reseñas en Google", antes: "Sin medir", fechaAntes: "sep 2026", ahora: "376", fechaAhora: HOY },
        { nombre: "Opiniones por WhatsApp", antes: "0", fechaAntes: "sep 2026", ahora: "14", fechaAhora: "últimos 30 días", nota: "Valoración media 4,5 en el panel" },
      ],
      apartados: [
        { icono: "📍", titulo: "Ficha de Google", fotos: [
          { fecha: "sep 2026", nota: "No se guardó captura al empezar.", foto: null },
          { fecha: HOY, nota: "4,1 con 376 reseñas.", foto: `${X}/hispanos-google-2026-12-03.webp` },
        ] },
        { icono: "🌐", titulo: "Su web", fotos: [
          { fecha: HOY, nota: "Su web (no la llevamos nosotros).", foto: `${X}/hispanos-web-2026-12-03.webp` },
        ] },
      ],
    },
  },
];
