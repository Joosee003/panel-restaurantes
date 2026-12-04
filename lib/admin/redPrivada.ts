// Dirección de tu PC dentro de tu red privada (Tailscale). Es la única que hay que
// cambiar si cambia el equipo o la red. Solo abre en tus dispositivos con Tailscale.
export const RED_PRIVADA =
  process.env.NEXT_PUBLIC_GH_RED_PRIVADA || "desktop-oh2pelc.tail3e9e99.ts.net";

export const enTuPC = {
  captacion: `https://${RED_PRIVADA}`,
  documentos: `https://${RED_PRIVADA}:8443`,
  altas: `https://${RED_PRIVADA}:10000`,
  /** Web y panel de los restaurantes que aún corren en tu PC (4500, 4501, 4502). */
  restaurante: (puerto: number, ruta = "/") => `http://${RED_PRIVADA}:${puerto}${ruta}`,
};
