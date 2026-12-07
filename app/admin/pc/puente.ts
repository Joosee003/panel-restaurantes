// Habla con el espejo del PC de José en Supabase (tablas gh_* mediante funciones gh_admin_*).
// Ver: supabase/migrations/20261207120000_gh_puente_captacion.sql y GASTROHELP/ops/puente/.
import { supabase } from "@/app/(app)/lib/supabaseClient";

export type App = "captacion" | "alta";
export type Respuesta = { datos: unknown; codigo: number; pendiente?: boolean };
export type Lectura = { datos: unknown; codigo: number | null; actualizado_en: string | null; pc_visto_en: string | null };

const espera = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** El PC se da por encendido si el puente ha preguntado en los últimos 2 minutos. */
export const pcEncendido = (visto: string | null) => !!visto && Date.now() - new Date(visto).getTime() < 120_000;

export async function leerUnaVez(app: App, clave: string): Promise<Lectura> {
  const { data, error } = await supabase.rpc("gh_admin_leer", { p_app: app, p_clave: clave });
  if (error) throw new Error(error.message);
  return data as Lectura;
}

/** Lee del espejo. Si aún no hay copia y el PC está encendido, espera a que la suba (hasta ~20 s). */
export async function leer(app: App, clave: string, alVer?: (l: Lectura) => void): Promise<Respuesta> {
  let l = await leerUnaVez(app, clave);
  alVer?.(l);
  for (let i = 0; l.datos === null && pcEncendido(l.pc_visto_en) && i < 10; i++) {
    await espera(2000);
    l = await leerUnaVez(app, clave);
    alVer?.(l);
  }
  if (l.datos === null) {
    return {
      datos: { error: pcEncendido(l.pc_visto_en) ? "El PC no ha contestado todavía. Prueba otra vez." : "Esto aún no está copiado. Se verá cuando enciendas el PC." },
      codigo: 503,
    };
  }
  return { datos: l.datos, codigo: l.codigo ?? 200 };
}

/** Pide una acción al PC y espera su respuesta hasta ~25 s; si no llega, queda pendiente. */
export async function ordenar(app: App, ruta: string, cuerpo: unknown): Promise<Respuesta> {
  const { data: id, error } = await supabase.rpc("gh_admin_ordenar", { p_app: app, p_ruta: ruta, p_cuerpo: cuerpo ?? {} });
  if (error) throw new Error(error.message);
  for (let i = 0; i < 17; i++) {
    await espera(i < 4 ? 1000 : 2000);
    const { data } = await supabase.rpc("gh_admin_orden", { p_id: id });
    const o = data as { estado: string; codigo: number | null; resultado: unknown } | null;
    if (o?.estado === "hecha" || o?.estado === "error") {
      return { datos: o.resultado ?? {}, codigo: o.codigo ?? (o.estado === "hecha" ? 200 : 500) };
    }
  }
  return { datos: { ok: true, pendiente: true }, codigo: 202, pendiente: true };
}

export async function documento(ruta: string): Promise<{ tipo: string; b64: string } | null> {
  const { data, error } = await supabase.rpc("gh_admin_documento", { p_ruta: ruta });
  if (error) throw new Error(error.message);
  return (data as { tipo: string; b64: string } | null) ?? null;
}

export async function documentos(): Promise<{ ruta: string; tipo: string; tamano: number; actualizado_en: string }[]> {
  const { data, error } = await supabase.rpc("gh_admin_documentos");
  if (error) throw new Error(error.message);
  return (data as never[]) ?? [];
}

export function aBlob(d: { tipo: string; b64: string }) {
  const bin = atob(d.b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new Blob([bytes], { type: d.tipo });
}
