import "server-only";

import { NextResponse } from "next/server";
import { authorizeAgency } from "@/lib/admin/authorize";
import { cobradoEsteMes } from "@/lib/admin/ingresos";

export const runtime = "nodejs";
export const maxDuration = 30;

const SIN_CACHE = { headers: { "Cache-Control": "no-store" } };

export async function GET(request: Request) {
  const auth = await authorizeAgency(request);
  if ("error" in auth)
    return NextResponse.json({ error: auth.error }, { status: auth.status });

  // Clave restringida de Stripe: solo lectura de cargos.
  const clave = process.env.STRIPE_INGRESOS_KEY?.trim();
  if (!clave)
    return NextResponse.json({ error: "STRIPE_SIN_CONECTAR" }, { status: 503, ...SIN_CACHE });
  try {
    return NextResponse.json({ centimos: await cobradoEsteMes(clave) }, SIN_CACHE);
  } catch {
    return NextResponse.json({ error: "STRIPE_NO_RESPONDE" }, { status: 502, ...SIN_CACHE });
  }
}
