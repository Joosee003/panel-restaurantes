"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/app/(app)/lib/supabaseClient";

const euros = (centimos: number) =>
  (centimos / 100).toLocaleString("es-ES", {
    style: "currency", currency: "EUR",
    minimumFractionDigits: centimos % 100 ? 2 : 0, maximumFractionDigits: 2,
  });

type Estado = { tipo: "carga" } | { tipo: "ok"; centimos: number } | { tipo: "fallo"; texto: string };

export default function Ingresos() {
  const [estado, setEstado] = useState<Estado>({ tipo: "carga" });
  const [mes, setMes] = useState("");

  useEffect(() => {
    let activo = true;
    const poner = (e: Estado) => { if (activo) setEstado(e); };
    (async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (activo) setMes(new Date().toLocaleDateString("es-ES", { month: "long", timeZone: "Europe/Madrid" }));
        if (!session) return poner({ tipo: "fallo", texto: "Entra de nuevo para verlo" });
        const r = await fetch("/api/admin/ingresos", {
          headers: { Authorization: `Bearer ${session.access_token}` },
          cache: "no-store",
        });
        const d = (await r.json()) as { centimos?: number; error?: string };
        if (r.ok && typeof d.centimos === "number") return poner({ tipo: "ok", centimos: d.centimos });
        poner({ tipo: "fallo", texto: d.error === "STRIPE_SIN_CONECTAR" ? "Falta conectar Stripe" : "Stripe no responde ahora" });
      } catch {
        poner({ tipo: "fallo", texto: "Stripe no responde ahora" });
      }
    })();
    return () => { activo = false; };
  }, []);

  return (
    <section className="ghi-ingresos" aria-labelledby="ingresos-titulo" aria-busy={estado.tipo === "carga"}>
      <h2 id="ingresos-titulo">Ingresos mensuales</h2>
      <p className="ghi-ingresos-cifra" aria-live="polite">{estado.tipo === "ok" ? euros(estado.centimos) : "–"}</p>
      <p className="ghi-ingresos-mes">{estado.tipo === "fallo" ? estado.texto : mes}</p>
    </section>
  );
}
