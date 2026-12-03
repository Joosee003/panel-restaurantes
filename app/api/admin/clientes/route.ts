import "server-only";

import { NextResponse } from "next/server";
import { authorizeAgency } from "@/lib/admin/authorize";
import { CLIENTES, OCULTOS } from "@/lib/admin/clientes";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const auth = await authorizeAgency(request);
  if ("error" in auth)
    return NextResponse.json({ error: auth.error }, { status: auth.status });

  // Enlace a su panel en GastroHelp para los que ya están dados de alta en la plataforma.
  const { data } = await auth.admin.from("restaurantes").select("id,nombre");
  const ids = new Map(
    ((data ?? []) as { id: string; nombre: string | null }[]).map((r) => [
      (r.nombre ?? "").trim().toLowerCase(),
      r.id,
    ]),
  );
  const clientes = CLIENTES.map((c) => {
    const id = c.plataforma
      ? ids.get(c.plataforma.trim().toLowerCase())
      : undefined;
    if (!id) return c;
    return {
      ...c,
      enlaces: [
        {
          icono: "🧭",
          nombre: "Su panel en GastroHelp",
          url: `/admin/restaurantes/${id}`,
        },
        ...c.enlaces,
      ],
    };
  });

  return NextResponse.json(
    { clientes, ocultos: OCULTOS },
    { headers: { "Cache-Control": "no-store" } },
  );
}
