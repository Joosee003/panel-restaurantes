// Dinero que ha entrado por Stripe en el mes natural (hora de Madrid).

export type CargoStripe = {
  id: string;
  amount_captured: number;
  amount_refunded: number;
  currency: string;
  paid: boolean;
  status: string;
};

const partesMadrid = (d: Date) => {
  const p = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Madrid", year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23",
  }).formatToParts(d);
  const n = (t: string) => Number(p.find((x) => x.type === t)?.value);
  return { anio: n("year"), mes: n("month"), comoUtc: Date.UTC(n("year"), n("month") - 1, n("day"), n("hour"), n("minute"), n("second")) };
};

/** Segundo Unix en que empezó en Madrid el mes de `ahora`. */
export function inicioDeMes(ahora: Date): number {
  const { anio, mes } = partesMadrid(ahora);
  const medianocheUtc = Date.UTC(anio, mes - 1, 1);
  const desfase = partesMadrid(new Date(medianocheUtc)).comoUtc - medianocheUtc;
  return (medianocheUtc - desfase) / 1000;
}

/** Céntimos cobrados de verdad: ni fallidos, ni pendientes, ni lo devuelto. */
export function sumarCobrado(cargos: CargoStripe[]): number {
  return cargos
    .filter((c) => c.paid && c.status === "succeeded" && c.currency === "eur")
    .reduce((t, c) => t + c.amount_captured - c.amount_refunded, 0);
}

/** Lee solo cargos, con una clave restringida de lectura. Lanza si Stripe no responde bien. */
export async function cobradoEsteMes(clave: string, ahora = new Date(), pedir: typeof fetch = fetch): Promise<number> {
  const desde = inicioDeMes(ahora);
  let total = 0;
  let despues = "";
  for (;;) {
    const q = new URLSearchParams({ limit: "100", "created[gte]": String(desde) });
    if (despues) q.set("starting_after", despues);
    const r = await pedir(`https://api.stripe.com/v1/charges?${q}`, {
      headers: { Authorization: `Bearer ${clave}` },
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
    if (!r.ok) throw new Error(`STRIPE_${r.status}`);
    const d = (await r.json()) as { data: CargoStripe[]; has_more: boolean };
    total += sumarCobrado(d.data);
    if (!d.has_more || !d.data.length) return total;
    despues = d.data[d.data.length - 1].id;
  }
}
