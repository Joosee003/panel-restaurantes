"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/app/(app)/lib/supabaseClient";
import type { ClienteAdmin, EstadoServicio } from "@/lib/admin/clientes";
import "./admin-nuevo.css";

type Datos = { clientes: ClienteAdmin[]; ocultos: string[] };
type Vista = { tipo: "inicio" } | { tipo: "cliente"; id: string } | { tipo: "ajustes" };

const CLASE: Record<EstadoServicio, string> = { ok: "e-ok", wait: "e-wait", todo: "e-todo" };
const TEXTO: Record<EstadoServicio, string> = { ok: "Entregado", wait: "En marcha", todo: "Por empezar" };
const PANTALLAS_ANTES = [
  ["/admin/onboarding-restaurante", "Añadir restaurante"],
  ["/admin/webs", "Webs"],
  ["/admin/control", "Todos juntos"],
  ["/admin/herramientas", "Herramientas"],
] as const;

let cache: Datos | null = null;

function useDatos() {
  const [datos, setDatos] = useState<Datos | null>(cache);
  const [error, setError] = useState("");
  useEffect(() => {
    if (cache) return;
    let vivo = true;
    (async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) throw new Error("Tu sesión ha caducado. Vuelve a entrar.");
        const r = await fetch("/api/admin/clientes", {
          headers: { Authorization: `Bearer ${session.access_token}` },
          cache: "no-store",
        });
        if (!r.ok) throw new Error(r.status === 403 ? "Solo para GastroHelp." : "No se han podido cargar los restaurantes.");
        cache = (await r.json()) as Datos;
        if (vivo) setDatos(cache);
      } catch (e) {
        if (vivo) setError(e instanceof Error ? e.message : "No se han podido cargar los restaurantes.");
      }
    })();
    return () => { vivo = false; };
  }, []);
  return { datos, error };
}

const Flecha = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden>
    <path d="M7 17L17 7M8 7h9v9" />
  </svg>
);

function Foto({ src, letra, className }: { src: string | null; letra: string; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  if (src) return <img src={src} alt="" className={className} />;
  return <div className={`sin-foto ${className ?? ""}`}><span>{letra}</span></div>;
}

function Fondo() {
  const lienzo = useRef<HTMLCanvasElement>(null);
  const foco = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const cv = lienzo.current, f = foco.current;
    if (!cv || !f) return;
    const cx = cv.getContext("2d");
    if (!cx) return;
    const dpr = Math.min(2, devicePixelRatio || 1);
    let w = 0, h = 0, mx = 0.5, my = 0.3, id = 0;
    const manchas = [
      { c: "255,122,61", r: 0.55, x: 0.15, y: 0.2, s: 0.00011 },
      { c: "255,196,107", r: 0.45, x: 0.85, y: 0.15, s: 0.00015 },
      { c: "180,60,40", r: 0.6, x: 0.6, y: 0.95, s: 0.00009 },
      { c: "90,60,160", r: 0.5, x: 0.05, y: 0.85, s: 0.00013 },
    ];
    const chispas = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random(), v: 0.0004 + Math.random() * 0.0012, r: 0.6 + Math.random() * 1.8, f: Math.random() * 6 }));
    const tam = () => { w = cv.width = innerWidth * dpr; h = cv.height = innerHeight * dpr; };
    const mover = (e: PointerEvent) => { mx = e.clientX / innerWidth; my = e.clientY / innerHeight; f.style.left = e.clientX + "px"; f.style.top = e.clientY + "px"; };
    tam();
    addEventListener("resize", tam);
    addEventListener("pointermove", mover);
    const quieto = matchMedia("(prefers-reduced-motion:reduce)").matches;
    const pinta = (t: number) => {
      cx.fillStyle = "#08090d"; cx.fillRect(0, 0, w, h); cx.globalCompositeOperation = "lighter";
      manchas.forEach((m, i) => {
        const x = (m.x + Math.sin(t * m.s + i) * 0.08 + (mx - 0.5) * 0.05) * w, y = (m.y + Math.cos(t * m.s * 1.3 + i) * 0.06 + (my - 0.5) * 0.05) * h, r = m.r * Math.max(w, h);
        const g = cx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${m.c},.20)`); g.addColorStop(1, `rgba(${m.c},0)`); cx.fillStyle = g; cx.fillRect(0, 0, w, h);
      });
      chispas.forEach((p) => {
        p.y -= p.v; if (p.y < -0.02) { p.y = 1.02; p.x = Math.random(); }
        const a = 0.25 + 0.35 * Math.sin(t * 0.002 + p.f);
        cx.beginPath(); cx.arc((p.x + Math.sin(t * 0.0005 + p.f) * 0.01) * w, p.y * h, p.r * dpr, 0, 7);
        cx.fillStyle = `rgba(255,${150 + ((p.f * 15) | 0)},90,${a})`; cx.fill();
      });
      cx.globalCompositeOperation = "source-over";
      if (!quieto) id = requestAnimationFrame(pinta);
    };
    id = requestAnimationFrame(pinta);
    return () => { cancelAnimationFrame(id); removeEventListener("resize", tam); removeEventListener("pointermove", mover); };
  }, []);
  return (<><canvas id="fondo" ref={lienzo} /><div className="foco" ref={foco} /><div className="grano" /></>);
}

function Inicio({ clientes }: { clientes: ClienteAdmin[] }) {
  const router = useRouter();
  const [visibles, setVisibles] = useState(0);
  useEffect(() => {
    const t = clientes.map((_, i) => setTimeout(() => setVisibles(i + 1), 90 * i + 60));
    return () => t.forEach(clearTimeout);
  }, [clientes]);
  const enMarcha = clientes.filter((r) => r.estado.tipo === "wait").length;
  const listos = clientes.filter((r) => r.estado.tipo === "ok").length;
  return (
    <>
      <div className="titulo">
        <h1>Tus<br /><em>restaurantes</em></h1>
        <div className="resumen">
          <div><b>{clientes.length}</b><span>clientes</span></div>
          <div><b>{enMarcha}</b><span>en marcha</span></div>
          <div><b>{listos}</b><span>entregados</span></div>
        </div>
      </div>
      <section className="rejilla">
        {clientes.map((r, i) => (
          <article
            key={r.id}
            className={`ficha ${i < visibles ? "ver" : ""}`}
            tabIndex={0}
            role="link"
            aria-label={r.nombre}
            onClick={() => router.push(`/admin/cliente/${r.id}`)}
            onKeyDown={(e) => e.key === "Enter" && router.push(`/admin/cliente/${r.id}`)}
            onPointerMove={(e) => {
              if (e.pointerType !== "mouse") return;
              const c = e.currentTarget, b = c.getBoundingClientRect(), x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height;
              c.style.setProperty("--x", x * 100 + "%"); c.style.setProperty("--y", y * 100 + "%");
              c.style.transform = `perspective(900px) rotateY(${(x - 0.5) * 9}deg) rotateX(${(0.5 - y) * 9}deg) translateY(-6px)`;
            }}
            onPointerLeave={(e) => { e.currentTarget.style.transform = ""; }}
          >
            <div className="foto"><Foto src={r.foto} letra={r.letra} /></div>
            <div className="brillo" />
            <div className="arriba">
              <span className={`estado ${CLASE[r.estado.tipo]}`}>{r.estado.texto}</span>
              <span className="cuota">{r.contratado}</span>
            </div>
            <div className="cont">
              <h2>{r.nombre}</h2>
              <p>{[r.ciudad, "desde " + r.desde].filter(Boolean).join(" · ")}</p>
              <div className="segs">{r.servicios.map((s, k) => <i key={k} className={s.estado} />)}</div>
            </div>
            <span className="ir"><Flecha /></span>
          </article>
        ))}
      </section>
    </>
  );
}

function Comparar({ antes, ahora }: { antes: string; ahora: string }) {
  const caja = useRef<HTMLDivElement>(null);
  const tocando = useRef(false);
  useEffect(() => {
    const k = caja.current; if (!k) return;
    let t = 0, id = 0;
    const auto = () => { if (tocando.current) return; t += 0.012; k.style.setProperty("--c", 50 + Math.sin(t) * 30 + "%"); if (t < Math.PI * 2) id = requestAnimationFrame(auto); };
    id = requestAnimationFrame(auto);
    return () => cancelAnimationFrame(id);
  }, []);
  const mover = (x: number) => { const k = caja.current; if (!k) return; const b = k.getBoundingClientRect(); k.style.setProperty("--c", Math.min(100, Math.max(0, ((x - b.left) / b.width) * 100)) + "%"); };
  return (
    <div className="comparar aparece" ref={caja}
      onPointerDown={(e) => { tocando.current = true; e.currentTarget.setPointerCapture(e.pointerId); mover(e.clientX); }}
      onPointerMove={(e) => { if (e.buttons) mover(e.clientX); }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={ahora} alt="" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="antes-img" src={antes} alt="" />
      <span className="et" style={{ left: 14 }}>Cuando empezamos</span>
      <span className="et" style={{ right: 14 }}>Ahora</span>
      <div className="mango" />
    </div>
  );
}

function Cliente({ r }: { r: ClienteAdmin }) {
  const [pest, setPest] = useState<"servicios" | "enlaces" | "exito">("servicios");
  const barra = useRef<HTMLDivElement>(null);
  const [pastilla, setPastilla] = useState<CSSProperties>({});
  const [anillos, setAnillos] = useState(false);
  const [grande, setGrande] = useState<string | null>(null);
  useEffect(() => {
    if (!grande) return;
    const fuera = (e: KeyboardEvent) => { if (e.key === "Escape") setGrande(null); };
    window.addEventListener("keydown", fuera);
    return () => window.removeEventListener("keydown", fuera);
  }, [grande]);
  useEffect(() => {
    const b = barra.current?.querySelector<HTMLButtonElement>(`button[data-p="${pest}"]`);
    if (b) setPastilla({ left: b.offsetLeft, width: b.offsetWidth });
    setAnillos(false);
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setAnillos(true)));
    return () => cancelAnimationFrame(id);
  }, [pest]);
  const hechos = r.servicios.filter((s) => s.estado === "ok").length;
  let k = 0;
  return (
    <>
      <Link className="volver" href="/admin">← Restaurantes</Link>
      <section className="heroe">
        <Foto src={r.heroe ?? r.foto} letra={r.letra} />
        <div className="cont">
          <span className={`estado ${CLASE[r.estado.tipo]}`}>{r.estado.texto}</span>
          <h1>
            {r.nombre.split(" ").map((p, i) => (
              <span key={i}>
                <span className="pal">{[...p].map((l, j) => <span key={j} className="l" style={{ animationDelay: `${k++ * 28}ms` }}>{l}</span>)}</span>{" "}
              </span>
            ))}
          </h1>
          <p>{[r.ciudad, r.contacto && "Contacto: " + r.contacto].filter(Boolean).join(" · ")}</p>
          <div className="datos">
            <div><b>{r.contratado}</b><span>Lo contratado</span></div>
            <div><b>{r.desde}</b><span>Desde</span></div>
            <div><b>{hechos} de {r.servicios.length}</b><span>Servicios entregados</span></div>
          </div>
        </div>
      </section>
      <div className="pestanas" ref={barra}>
        <span className="pastilla" style={pastilla} />
        {([["servicios", "Servicios contratados"], ["enlaces", "Enlaces"], ["exito", "Caso de éxito"]] as const).map(([id, t]) => (
          <button key={id} data-p={id} className={pest === id ? "on" : ""} onClick={() => setPest(id)}>{t}</button>
        ))}
      </div>
      <div className="panel" key={pest}>
        {pest === "servicios" && (
          <div className="servicios">
            {r.servicios.map((s, i) => (
              <div key={i} className={`serv ${s.estado} aparece`} style={{ animationDelay: `${i * 70}ms` }}>
                <svg className="anillo" viewBox="0 0 46 46" aria-hidden>
                  <circle className="fondo" cx="23" cy="23" r="20" />
                  <circle className="val" cx="23" cy="23" r="20" style={{ strokeDashoffset: anillos ? 126 * (1 - s.avance) : 126 }} />
                </svg>
                <div className="ico">{s.icono}</div>
                <h3>{s.nombre}</h3>
                <p>{s.nota}</p>
                <span className={`estado ${CLASE[s.estado]}`}>{TEXTO[s.estado]}</span>
              </div>
            ))}
          </div>
        )}
        {pest === "enlaces" && (
          <div className="enlaces">
            {r.enlaces.map((e, i) => (
              <a key={i} className={`enl ${e.local ? "local" : ""} aparece`} style={{ animationDelay: `${i * 60}ms` }} href={e.url} target="_blank" rel="noopener noreferrer">
                <span className="ico">{e.icono}</span>
                <div><b>{e.nombre}</b><span className="url">{e.url.replace(/^https?:\/\//, "").replace(/\/$/, "")}</span></div>
                <span className="flecha"><Flecha /></span>
              </a>
            ))}
          </div>
        )}
        {pest === "exito" && (
          <>
            <h3 className="sec">Cómo va</h3>
            <div className="metricas">
              {r.exito.metricas.map((m, i) => (
                <div key={i} className={`met aparece ${m.ahora === null ? "pend" : ""}`} style={{ animationDelay: `${i * 70}ms` }}>
                  <span>{m.nombre}</span>
                  <b>{m.ahora ?? "—"}</b>
                  <div className="cuando">{m.ahora === null ? "" : "A "}{m.fechaAhora}</div>
                  <div className="antes">Al empezar: <strong>{m.antes}</strong> · {m.fechaAntes}</div>
                  {m.nota && <div className="nota">{m.nota}</div>}
                </div>
              ))}
            </div>
            {r.exito.apartados.map((ap, n) => {
              const conFoto = ap.fotos.filter((f) => f.foto);
              const pri = conFoto[0], ult = conFoto[conFoto.length - 1];
              return (
                <div key={n} className="apartado">
                  <h3 className="sec"><span className="ico-sec">{ap.icono}</span>{ap.titulo}</h3>
                  {pri && ult && pri !== ult && pri.fecha !== ult.fecha && <Comparar antes={pri.foto!} ahora={ult.foto!} />}
                  <div className="linea">
                    {ap.fotos.map((f, i) => (
                      <div key={i} className={`hito aparece ${f.foto ? "" : "sin"}`} style={{ animationDelay: `${i * 90}ms` }}>
                        {f.foto
                          ? <button className="ver-foto" onClick={() => setGrande(f.foto)} aria-label="Ver en grande">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img src={f.foto} alt="" loading="lazy" />
                            </button>
                          : <div className="hueco">Sin foto de este momento</div>}
                        <div><time>{f.fecha}</time><p>{f.nota}</p></div>
                      </div>
                    ))}
                    <div className="hito siguiente sin aparece" style={{ animationDelay: `${ap.fotos.length * 90}ms` }}>
                      <div className="hueco">Próxima captura</div>
                      <div><time>Más adelante</time><p>Se añade aquí para ver cómo cambia con el tiempo.</p></div>
                    </div>
                  </div>
                </div>
              );
            })}
          </>
        )}
      </div>
      {grande && (
        <div className="grande" onClick={() => setGrande(null)} role="dialog" aria-modal="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={grande} alt="" />
          <button aria-label="Cerrar">✕</button>
        </div>
      )}
    </>
  );
}

function Ajustes({ ocultos }: { ocultos: string[] }) {
  const router = useRouter();
  return (
    <>
      <div className="titulo"><h1>Ajustes</h1></div>
      <div className="ajustes">
        <div className="aj aparece" style={{ animationDelay: "0ms" }}>
          <div style={{ width: "100%" }}>
            <b>Ocultos del admin</b>
            <span>No se borran: solo dejan de salir en tu pantalla.</span>
            <div className="ocultos">{ocultos.map((o) => <span key={o}>{o}</span>)}</div>
          </div>
        </div>
        <div className="aj aparece" style={{ animationDelay: "60ms" }}>
          <div style={{ width: "100%" }}>
            <b>Herramientas</b>
            <span>Alta de restaurantes, webs y utilidades del panel.</span>
            <div className="viejas">{PANTALLAS_ANTES.map(([h, t]) => <Link key={h} href={h}>{t}</Link>)}</div>
          </div>
        </div>
        <div className="aj aparece" style={{ animationDelay: "120ms" }}>
          <div><b>Salir</b><span>Cerrar sesión en este dispositivo</span></div>
          <button className="der" style={{ color: "var(--ember)", fontWeight: 700 }} onClick={() => router.push("/logout")}>Salir</button>
        </div>
      </div>
    </>
  );
}

export default function AdminNuevo({ vista }: { vista: Vista }) {
  const { datos, error } = useDatos();
  const cliente = vista.tipo === "cliente" ? datos?.clientes.find((c) => c.id === vista.id) : undefined;
  const clave = vista.tipo === "cliente" ? vista.id : vista.tipo;
  useEffect(() => { window.scrollTo({ top: 0 }); }, [clave]);
  return (
    <div className="gha">
      <Fondo />
      <header className="barra">
        <Link className="marca" href="/admin"><i>GH</i> GastroHelp <small>admin</small></Link>
        <nav>
          <Link href="/admin" className={vista.tipo !== "ajustes" ? "on" : ""}>Restaurantes</Link>
          <Link href="/admin/ajustes" className={vista.tipo === "ajustes" ? "on" : ""}>Ajustes</Link>
        </nav>
      </header>
      <main className="gha-main">
        {error ? <div className="cargando">{error}</div>
          : !datos ? <div className="cargando">Cargando…</div>
          : vista.tipo === "inicio" ? <Inicio clientes={datos.clientes} />
          : vista.tipo === "ajustes" ? <Ajustes ocultos={datos.ocultos} />
          : cliente ? <Cliente r={cliente} />
          : <div className="cargando"><Link className="volver" href="/admin">← Ese restaurante no está. Volver</Link></div>}
      </main>
    </div>
  );
}
