/**
 * Webs de clientes hechas fuera de este repositorio (una carpeta por cliente en el Escritorio).
 * Se actualiza a mano: cuando una web se publique, poner `stage: "publicada"` y su `url`.
 */
export type WebStage = "hecha" | "datos" | "dominio" | "publicada";

export type ClientWeb = {
  id: string;
  name: string;
  place: string;
  stage: WebStage;
  url: string | null;
  colors: [string, string];
  pending: string[];
  updated: string;
};

export const webStages: { key: WebStage; label: string }[] = [
  { key: "hecha", label: "Web hecha" },
  { key: "datos", label: "Datos del cliente" },
  { key: "dominio", label: "Dominio" },
  { key: "publicada", label: "Publicada" },
];

export const clientWebs: ClientWeb[] = [
  {
    id: "club-getares",
    name: "Club Social Playa de Getares",
    place: "Algeciras",
    stage: "datos",
    url: null,
    colors: ["#0b4f6c", "#5fb4c9"],
    pending: [
      "Nombre del restaurante y logo",
      "Dirección, teléfono y horario",
      "Mesas y plano de sala y terraza",
      "Carta con precios y fotos del club",
      "Razón social y NIF",
    ],
    updated: "2026-11-30",
  },
  {
    id: "el-fogon-dominicano",
    name: "El Fogón Dominicano",
    place: "Sevilla",
    stage: "datos",
    url: null,
    colors: ["#b91c1c", "#f59e0b"],
    pending: [
      "Acceso a su ficha de Google",
      "Carta completa con precios",
      "Horario de Navidad",
      "Si el teléfono tiene WhatsApp",
    ],
    updated: "2026-12-01",
  },
  {
    id: "la-cantina-de-esther",
    name: "La cantina de Esther",
    place: "Molina de Segura",
    stage: "datos",
    url: null,
    colors: ["#1e3a8a", "#facc15"],
    pending: [
      "Horario real y teléfono con WhatsApp",
      "Carta completa con precios",
      "Fotos de los platos y del local",
      "Titular y NIF para el aviso legal",
    ],
    updated: "2026-11-30",
  },
];
