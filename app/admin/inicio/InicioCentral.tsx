"use client";

import { useEffect, useState, type CSSProperties, type PointerEvent } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  DoorOpen,
  FileText,
  Filter,
  Globe,
  KeyRound,
  LayoutGrid,
  Monitor,
  NotebookPen,
  Phone,
  Plus,
  Radar,
  Settings,
  Star,
  Store,
  Terminal,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { supabase } from "@/app/(app)/lib/supabaseClient";
import { DONDE, ZONAS, type Acceso } from "./zonas";
import "../nuevo/admin-nuevo.css";
import "./inicio.css";

const ICONOS: Record<string, LucideIcon> = {
  store: Store, plus: Plus, door: DoorOpen, globe: Globe, grid: LayoutGrid, radar: Radar,
  funnel: Filter, file: FileText, phone: Phone, star: Star, key: KeyRound, monitor: Monitor,
  form: NotebookPen, tools: Wrench, terminal: Terminal, settings: Settings,
};

const CLAVE_INTRO = "gh-inicio-intro";
const LETRAS = "GastroHelp".split("");

type Vivo = { clientes: number; enMarcha: number } | null;

function useVivo(): Vivo {
  const [vivo, setVivo] = useState<Vivo>(null);
  useEffect(() => {
    let activo = true;
    (async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) return;
        const r = await fetch("/api/admin/clientes", {
          headers: { Authorization: `Bearer ${session.access_token}` },
          cache: "no-store",
        });
        if (!r.ok) return;
        const d = (await r.json()) as { clientes: { estado: { tipo: string } }[] };
        if (activo) setVivo({ clientes: d.clientes.length, enMarcha: d.clientes.filter((c) => c.estado.tipo === "wait").length });
      } catch {
        // Sin número: la tarjeta funciona igual.
      }
    })();
    return () => { activo = false; };
  }, []);
  return vivo;
}

type Fase = "espera" | "monta" | "abre" | "fuera";

function Intro({ fase, saltar }: { fase: Fase; saltar: () => void }) {
  if (fase === "fuera") return null;
  return (
    <div className={`ghi-intro f-${fase}`} onClick={saltar} role="presentation" aria-hidden>
      <div className="ghi-puerta arriba" />
      <div className="ghi-puerta abajo" />
      <div className="ghi-intro-luz" />
      <div className="ghi-intro-marca">
        <span className="ghi-intro-placa">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/gastrohelp-logo-ancho.png" alt="" />
        </span>
        <span className="ghi-intro-nombre">
          {LETRAS.map((l, i) => (
            <span key={i} style={{ "--i": i } as CSSProperties}>{l}</span>
          ))}
        </span>
        <span className="ghi-intro-linea" />
      </div>
      <span className="ghi-intro-saltar">Toca para entrar</span>
    </div>
  );
}

function useIntro() {
  const [fase, setFase] = useState<Fase>("espera");
  useEffect(() => {
    const reducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let vista = false;
    try { vista = sessionStorage.getItem(CLAVE_INTRO) === "1"; sessionStorage.setItem(CLAVE_INTRO, "1"); } catch { /* modo privado */ }
    const sin = reducido || vista;
    const t = [window.setTimeout(() => setFase(sin ? "fuera" : "monta"), 0)];
    if (!sin) t.push(window.setTimeout(() => setFase("abre"), 1550), window.setTimeout(() => setFase("fuera"), 2250));
    return () => t.forEach(clearTimeout);
  }, []);
  const saltar = () => {
    setFase((f) => (f === "monta" ? "abre" : f));
    window.setTimeout(() => setFase("fuera"), 650);
  };
  return { fase, saltar };
}

function foco(e: PointerEvent<HTMLElement>) {
  if (e.pointerType !== "mouse") return;
  const b = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--x", `${e.clientX - b.left}px`);
  e.currentTarget.style.setProperty("--y", `${e.clientY - b.top}px`);
}

function Tarjeta({ a, orden, vivo, avisar }: { a: Acceso; orden: number; vivo: Vivo; avisar: (t: string) => void }) {
  const Icono = ICONOS[a.icono] ?? LayoutGrid;
  const externo = !a.href.startsWith("/");
  const cuerpo = (
    <>
      <span className="ghi-luz" aria-hidden />
      <span className="ghi-cabeza">
        <span className="ghi-icono"><Icono size={a.grande ? 24 : 20} strokeWidth={1.8} /></span>
        <span className={`ghi-donde d-${a.donde}`}>{DONDE[a.donde]}</span>
      </span>
      <span className="ghi-texto">
        <span className="ghi-nombre">{a.nombre}</span>
        <span className="ghi-linea">{a.linea}</span>
      </span>
      {a.vivo === "clientes" && (
        <span className="ghi-vivo" aria-live="polite">
          <b>{vivo ? vivo.clientes : "–"}</b>
          <span>{vivo ? `clientes · ${vivo.enMarcha} en marcha` : "clientes"}</span>
        </span>
      )}
      <span className="ghi-flecha" aria-hidden><ArrowUpRight size={18} strokeWidth={2.2} /></span>
    </>
  );
  const clase = `ghi-tarjeta${a.grande ? " mayor" : ""}${a.atajos ? " con-atajos" : ""}`;
  const estilo = { "--o": orden } as CSSProperties;

  return (
    <div className={clase} style={estilo} onPointerMove={foco}>
      {a.copiar ? (
        <button
          type="button"
          className="ghi-area"
          onClick={async () => {
            try { await navigator.clipboard.writeText(a.copiar!); avisar("Comando copiado"); }
            catch { avisar(a.copiar!); }
          }}
        >
          {cuerpo}
        </button>
      ) : externo ? (
        <a className="ghi-area" href={a.href} target="_blank" rel="noreferrer">{cuerpo}</a>
      ) : (
        <Link className="ghi-area" href={a.href}>{cuerpo}</Link>
      )}
      {a.atajos && (
        <span className="ghi-atajos">
          {a.atajos.map((s) => (
            <a key={s.href} href={s.href} target="_blank" rel="noreferrer">{s.nombre}</a>
          ))}
        </span>
      )}
    </div>
  );
}

function saludo() {
  const h = new Date().getHours();
  return h < 6 ? "Buenas noches" : h < 14 ? "Buenos días" : h < 21 ? "Buenas tardes" : "Buenas noches";
}

export default function InicioCentral() {
  const { fase, saltar } = useIntro();
  const vivo = useVivo();
  const [aviso, setAviso] = useState("");
  const [hola, setHola] = useState("Hola");
  const [hoy, setHoy] = useState("");
  useEffect(() => {
    setHola(saludo());
    setHoy(new Date().toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long" }));
  }, []);
  useEffect(() => {
    if (!aviso) return;
    const t = window.setTimeout(() => setAviso(""), 2200);
    return () => clearTimeout(t);
  }, [aviso]);

  let orden = 0;
  return (
    <div className={`gha ghi ${fase === "monta" || fase === "espera" ? "tapado" : "visto"}`}>
      <Intro fase={fase} saltar={saltar} />
      <div className="ghi-fondo" aria-hidden />
      <header className="barra">
        <Link className="marca" href="/admin/inicio">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <span className="logo"><img src="/brand/gastrohelp-logo-ancho.png" alt="" /></span>
          <span className="marca-txt">GastroHelp</span>
        </Link>
        <nav>
          <Link href="/admin/inicio" className="on">Inicio</Link>
          <Link href="/admin">Restaurantes</Link>
          <Link href="/admin/ajustes">Ajustes</Link>
        </nav>
      </header>
      <main className="gha-main ghi-main">
        <div className="ghi-hola">
          <h1>{hola}, <em>José</em></h1>
          <p>{hoy}</p>
        </div>
        {ZONAS.map((z) => (
          <section key={z.id} className={`ghi-zona z-${z.id}`} aria-labelledby={`zona-${z.id}`}>
            <h2 id={`zona-${z.id}`}>{z.titulo}</h2>
            <div className="ghi-rejilla">
              {z.accesos.map((a) => (
                <Tarjeta key={a.id} a={a} orden={orden++} vivo={vivo} avisar={setAviso} />
              ))}
            </div>
          </section>
        ))}
      </main>
      <div className={`ghi-aviso${aviso ? " ver" : ""}`} role="status">{aviso}</div>
    </div>
  );
}
