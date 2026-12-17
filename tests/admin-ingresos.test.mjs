import assert from "node:assert/strict";
import test from "node:test";
import { cobradoEsteMes, inicioDeMes, sumarCobrado } from "../lib/admin/ingresos.ts";

const cargo = (o) => ({ id: "ch_1", amount_captured: 2900, amount_refunded: 0, currency: "eur", paid: true, status: "succeeded", ...o });
const iso = (f) => new Date(inicioDeMes(new Date(f)) * 1000).toISOString();

test("el mes empieza a medianoche de Madrid, en invierno y en verano", () => {
  assert.equal(iso("2026-12-17T10:00:00Z"), "2026-11-30T23:00:00.000Z");
  assert.equal(iso("2026-07-10T10:00:00Z"), "2026-06-30T22:00:00.000Z");
  assert.equal(iso("2026-12-31T23:30:00Z"), "2026-12-31T23:00:00.000Z");
});

test("solo suma lo cobrado y resta lo devuelto", () => {
  assert.equal(sumarCobrado([
    cargo({ amount_captured: 3500 }),
    cargo({ paid: false, status: "failed", amount_captured: 0 }),
    cargo({ paid: false, status: "failed" }),
    cargo({ status: "pending" }),
    cargo({ amount_refunded: 900 }),
  ]), 5500);
});

test("recorre todas las páginas y no convierte un error en cero", async () => {
  const urls = [];
  const pedir = async (u) => {
    urls.push(u);
    return Response.json(urls.length === 1 ? { data: [cargo({ id: "ch_a" })], has_more: true } : { data: [cargo({ id: "ch_b" })], has_more: false });
  };
  assert.equal(await cobradoEsteMes("x", new Date("2026-12-17T10:00:00Z"), pedir), 5800);
  assert.match(urls[1], /starting_after=ch_a/);
  await assert.rejects(cobradoEsteMes("x", new Date(), async () => new Response("", { status: 401 })), /STRIPE_401/);
});
