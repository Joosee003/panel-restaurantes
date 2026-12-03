export type PublicConfig = {
  restaurante_id: string;
  restaurante_nombre: string;
  slug: string;
  google_review_url: string;
  logo_url: string | null;
  color_primary: string;
  color_secondary: string;
  color_background: string;
  headline: string;
  subheadline: string;
  auto_open_google: boolean;
  google_delay_ms: number;
  low_rating_threshold: number;
  contact_prompt_enabled: boolean;
};

export type CopyState = "idle" | "copied" | "empty" | "failed";
export type ReviewStep = "rating" | "details" | "handoff";
export type AspectKey =
  | "comida"
  | "servicio"
  | "ambiente"
  | "espera"
  | "limpieza"
  | "calidad_precio";
export type ContactType = "telefono" | "email" | "ninguno";
export type ReviewEventType =
  | "view"
  | "rating_selected"
  | "details_opened"
  | "submitted"
  | "copy_succeeded"
  | "copy_failed"
  | "google_opened"
  | "returned_from_google";

export type CompletedSession = {
  rating: number;
  comment: string;
  name: string;
  aspects: AspectKey[];
  copyState: CopyState;
  completedAt: number;
};

export const allowedOrigins = new Set([
  "mesa",
  "caja",
  "entrada",
  "portacuentas",
  "redes",
]);

export const aspectDefinitions: Array<{
  key: AspectKey;
  label: string;
}> = [
  {
    key: "comida",
    label: "Comida",
  },
  {
    key: "servicio",
    label: "Servicio",
  },
  {
    key: "ambiente",
    label: "Ambiente",
  },
  {
    key: "espera",
    label: "Tiempo de espera",
  },
  {
    key: "limpieza",
    label: "Limpieza",
  },
  {
    key: "calidad_precio",
    label: "Calidad-precio",
  },
];

export const ratingCopy: Record<
  number,
  {
    label: string;
    helper: string;
    detailTitle: string;
    detailHelper: string;
  }
> = {
  1: {
    label: "Muy mala",
    helper: "Sentimos que la experiencia no estuviera a la altura.",
    detailTitle: "Ayúdanos a entender qué falló",
    detailHelper: "Marca los puntos que deberíamos revisar. Tu opinión llegará directamente al restaurante.",
  },
  2: {
    label: "Mejorable",
    helper: "Gracias por decírnoslo con claridad.",
    detailTitle: "¿Qué deberíamos mejorar?",
    detailHelper: "Selecciona los aspectos que más influyeron en tu valoración.",
  },
  3: {
    label: "Bien",
    helper: "La experiencia fue correcta, pero todavía podemos mejorar.",
    detailTitle: "¿Qué detalle habría marcado la diferencia?",
    detailHelper: "Puedes destacar lo bueno y señalar qué faltó para que fuera una experiencia excelente.",
  },
  4: {
    label: "Muy buena",
    helper: "Nos alegra saber que disfrutaste.",
    detailTitle: "¿Qué destacarías de la experiencia?",
    detailHelper: "Marca lo que más te gustó y, si quieres, cuéntalo con tus palabras.",
  },
  5: {
    label: "Excelente",
    helper: "Muchas gracias. Nos encanta saber que lo disfrutaste.",
    detailTitle: "¿Qué fue lo mejor de tu visita?",
    detailHelper: "Selecciona tus puntos favoritos y, si quieres, cuéntalo con tus palabras.",
  },
};

const SESSION_LIFETIME = 45 * 60 * 1000;
export const tokenKey = (slug: string) => `gastrohelp-opinion-token:${slug}`;
export const draftKey = (slug: string) => `gastrohelp-opinion-draft:${slug}`;
export const completedKey = (slug: string) => `gastrohelp-opinion-completed:${slug}`;
export const redirectKey = (slug: string) => `gastrohelp-google-redirect:${slug}`;
export const eventKey = (slug: string, event: string) =>
  `gastrohelp-opinion-event:${slug}:${event}`;

export function sessionGet(key: string) {
  try {
    return window.sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

export function sessionSet(key: string, value: string) {
  try {
    window.sessionStorage.setItem(key, value);
  } catch {
    // Storage is an enhancement; the flow remains usable without it.
  }
}

export function sessionRemove(key: string) {
  try {
    window.sessionStorage.removeItem(key);
  } catch {
    // Storage is optional.
  }
}

export function readCompletedSession(slug: string): CompletedSession | null {
  const raw = sessionGet(completedKey(slug));
  if (!raw) return null;

  try {
    const value = JSON.parse(raw) as CompletedSession;
    if (Date.now() - value.completedAt < SESSION_LIFETIME) return value;
  } catch {
    // Ignore malformed session data.
  }

  sessionRemove(completedKey(slug));
  sessionRemove(redirectKey(slug));
  return null;
}

export function createSubmissionToken(slug: string) {
  const key = tokenKey(slug);
  const stored = sessionGet(key);
  if (stored) return stored;
  const token = crypto.randomUUID();
  sessionSet(key, token);
  return token;
}

export async function copyText(text: string) {
  if (!text.trim()) return false;

  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Continue with the legacy fallback.
  }

  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.readOnly = true;
    textarea.style.cssText = "position:fixed;left:-9999px;top:0;opacity:0";
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    textarea.setSelectionRange(0, textarea.value.length);
    const copied = document.execCommand("copy");
    textarea.remove();
    return copied;
  } catch {
    return false;
  }
}

export function toggleAspect(current: AspectKey[], aspect: AspectKey) {
  return current.includes(aspect)
    ? current.filter((item) => item !== aspect)
    : [...current, aspect].slice(0, 6);
}

export function normalizeContactType(value: string): ContactType {
  return value === "telefono" || value === "email" ? value : "ninguno";
}

export function isValidContact(type: ContactType, value: string) {
  const clean = value.trim();
  if (type === "telefono") return /^[+\d][\d\s().-]{6,24}$/.test(clean);
  if (type === "email") return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean);
  return false;
}

export function trackPublicEvent({
  slug,
  token,
  event,
  origin,
  rating,
  once = false,
}: {
  slug: string;
  token: string;
  event: ReviewEventType;
  origin: string;
  rating?: number;
  once?: boolean;
}) {
  if (once) {
    const key = eventKey(slug, event);
    if (sessionGet(key) === "done") return;
    sessionSet(key, "done");
  }

  void fetch(`/api/opiniones/${encodeURIComponent(slug)}/events`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      submissionToken: token,
      eventType: event,
      origen: origin,
      rating: rating ?? null,
    }),
    keepalive: true,
  }).catch(() => {
    // Analytics must never block the customer experience.
  });
}
