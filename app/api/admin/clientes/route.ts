import "server-only";

import { NextResponse } from "next/server";
import { authorizeAgency } from "@/lib/admin/authorize";
import { CLIENTES, OCULTOS } from "@/lib/admin/clientes";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const auth = await authorizeAgency(request);
  if ("error" in auth)
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  return NextResponse.json(
    { clientes: CLIENTES, ocultos: OCULTOS },
    { headers: { "Cache-Control": "no-store" } },
  );
}
