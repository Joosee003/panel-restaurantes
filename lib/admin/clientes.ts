import "server-only";

// Restaurantes que ve el admin de GastroHelp (pantalla principal de /admin).
// Fuente: las fichas de cada cliente en GASTROHELP/clientes/<id>/ficha.json.
// Se entregan solo por /api/admin/clientes, después de comprobar que quien pide es admin.
// Los que no están aquí (New Talgo y restaurantes de prueba) no salen: no se borra nada.

export type EstadoServicio = "ok" | "wait" | "todo";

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
  hitos: { fecha: string; titulo: string; nota: string; foto: string | null }[];
  antes: string | null;
  ahora: string | null;
  metricas: { nombre: string; ahora: string; antes: string; cambio: string }[];
};

const F = "/gh-admin/fotos";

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
      { icono: "🌐", nombre: "Web", url: "http://localhost:4500/", local: true },
      { icono: "📅", nombre: "Reservas", url: "http://localhost:4500/reservar", local: true },
      { icono: "🧾", nombre: "Panel", url: "http://localhost:4500/panel", local: true },
      { icono: "📍", nombre: "Google Maps", url: "https://www.google.com/maps/search/?api=1&query=36.09945297241211%2C-5.446557521820068" },
    ],
    hitos: [
      { fecha: "28 nov 2026", titulo: "Empezamos", nota: "El club no tenía web ni ficha propia en Google.", foto: null },
      { fecha: "1 dic 2026", titulo: "Ficha de Google creada", nota: "Con datos y 18 fotos del sitio y de la brasa.", foto: `${F}/getares-parrillada.webp` },
      { fecha: "3 dic 2026", titulo: "Web y reservas montadas", nota: "Carta y días confirmados. Lista para publicar.", foto: `${F}/getares-arroz.webp` },
    ],
    antes: null,
    ahora: null,
    metricas: [],
  },
  {
    id: "fogon",
    nombre: "El Fogón Dominicano",
    ciudad: "Sevilla",
    foto: `${F}/fogon-picapollo.webp`,
    heroe: `${F}/fogon-neon.jpg`,
    letra: "F",
    estado: { tipo: "wait", texto: "Esperando a la dueña" },
    contratado: "30 €/mes",
    desde: "1 dic 2026",
    contacto: "Claribel",
    servicios: [
      { icono: "📍", nombre: "Ficha de Google", estado: "ok", nota: "Mejorada, novedad de diciembre y 25 reseñas respondidas.", avance: 1 },
      { icono: "🌐", nombre: "Web", estado: "wait", nota: "Portada hecha. Falta tu okey y el dominio.", avance: 0.6 },
      { icono: "📋", nombre: "Carta digital con QR", estado: "wait", nota: "En borrador. Falta la foto de su carta.", avance: 0.4 },
      { icono: "📅", nombre: "Reservas online", estado: "wait", nota: "Horario puesto. Faltan plazas y mesas.", avance: 0.5 },
      { icono: "🔎", nombre: "SEO local", estado: "todo", nota: "Google, Maps y buscadores con IA.", avance: 0.15 },
    ],
    enlaces: [
      { icono: "🌐", nombre: "Web", url: "http://localhost:4501/", local: true },
      { icono: "📋", nombre: "Carta", url: "http://localhost:4501/carta", local: true },
      { icono: "📅", nombre: "Reservas", url: "http://localhost:4501/reservar", local: true },
      { icono: "🧾", nombre: "Panel", url: "http://localhost:4501/panel", local: true },
      { icono: "📍", nombre: "Google Maps", url: "https://maps.app.goo.gl/KKdRCxiyEkkZ4K6f6" },
      { icono: "📸", nombre: "Instagram", url: "https://www.instagram.com/elfog.ondominicano/" },
      { icono: "🎵", nombre: "TikTok", url: "https://www.tiktok.com/@el.fogn.dominican0" },
    ],
    hitos: [
      { fecha: "1 dic 2026", titulo: "Empezamos", nota: "Recién abierto. Sin web ni redes cuidadas.", foto: `${F}/fogon-neon.jpg` },
      { fecha: "3 dic 2026", titulo: "Ficha de Google al día", nota: "Fotos nuevas, novedad de diciembre y 25 reseñas respondidas.", foto: `${F}/fogon-mofongo.webp` },
      { fecha: "Siguiente", titulo: "Web publicada", nota: "Aquí irá la captura cuando se publique.", foto: null },
    ],
    antes: `${F}/fogon-neon.jpg`,
    ahora: `${F}/fogon-bandera.webp`,
    metricas: [],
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
      { icono: "🌐", nombre: "Web", url: "http://localhost:4502/", local: true },
      { icono: "📍", nombre: "Google Maps", url: "https://maps.app.goo.gl/Kj4xd36XALFG92zD6" },
    ],
    hitos: [
      { fecha: "30 nov 2026", titulo: "Primer contacto", nota: "Cocina asturiana casera. Aún sin fotos propias.", foto: `${F}/esther-cachopo.webp` },
    ],
    antes: null,
    ahora: null,
    metricas: [],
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
    hitos: [
      { fecha: "2 dic 2026", titulo: "Empezamos", nota: "Falta la primera foto del local.", foto: null },
    ],
    antes: null,
    ahora: null,
    metricas: [],
  },
  {
    id: "hispanos",
    nombre: "Hispanos Grill",
    ciudad: "Cambre",
    foto: "https://hispanosgrill.com/wp-content/uploads/2024/12/parrillada-hispanos-grill-560x560.jpg",
    heroe: "https://hispanosgrill.com/wp-content/uploads/2024/12/hispanos-grill-vaca-03.jpg",
    letra: "H",
    estado: { tipo: "ok", texto: "Entregado" },
    contratado: "Reseñas por WhatsApp",
    desde: "sep 2026",
    contacto: "",
    servicios: [
      { icono: "⭐", nombre: "Reseñas por WhatsApp", estado: "ok", nota: "Funcionando. Pide la opinión al cliente después de la visita.", avance: 1 },
    ],
    enlaces: [
      { icono: "🌐", nombre: "Su web", url: "https://hispanosgrill.com" },
      { icono: "📍", nombre: "Google Maps", url: "https://maps.app.goo.gl/7yQWWwVW6nxZz4NbA" },
      { icono: "📸", nombre: "Instagram", url: "https://www.instagram.com/hispanos_grill/" },
    ],
    hitos: [
      { fecha: "sep 2026", titulo: "Empezamos", nota: "Falta la captura de su ficha de Google al empezar.", foto: null },
      { fecha: "Hoy", titulo: "Así está ahora", nota: "Falta una captura de su ficha de hoy para comparar.", foto: null },
    ],
    antes: null,
    ahora: null,
    metricas: [],
  },
];
