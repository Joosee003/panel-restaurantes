"use client";

// Muestra dentro del panel una pantalla que vive en el PC de José (captación, embudo, alta).
// La pantalla va aislada (iframe sandbox sin mismo origen): no ve la sesión ni el panel.
// Sus peticiones llegan aquí por postMessage y se resuelven contra el espejo de Supabase.
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { aBlob, documento, leer, ordenar, pcEncendido, type App, type Lectura } from "./puente";
import "./pantalla-pc.css";

type Mensaje = { gh: 1; id: string; op: "leer" | "ordenar" | "pantalla" | "documento" | "abrir" | "copiar"; ruta?: string; cuerpo?: unknown; nombre?: string; texto?: string };

const SANDBOX = "allow-scripts allow-forms allow-modals allow-popups allow-popups-to-escape-sandbox allow-downloads";

/** Código que se inyecta al principio de cada pantalla: cambia fetch, enlaces, iframes e imágenes. */
function envoltura(app: App, hash: string) {
  return `<script>(function(){
var APP=${JSON.stringify(app)},HASH=${JSON.stringify(hash)},n=0,esperando={};
window.__ghHash=HASH;
function pedir(op,d){return new Promise(function(ok){var id=(++n)+'-'+Math.random().toString(36).slice(2);esperando[id]=ok;window.top.postMessage(Object.assign({gh:1,id:id,op:op},d),'*');});}
window.addEventListener('message',function(e){var m=e.data;if(m&&m.gh===1&&m.res!==undefined&&esperando[m.id]){var f=esperando[m.id];delete esperando[m.id];f(m.res);}});
function ruta(u){var s=typeof u==='string'?u:(u&&u.url)||'';var x=/^https?:\\/\\/[^/]+(\\/.*)$/i.exec(s);if(x)s=x[1];return s.charAt(0)==='/'?s:'/'+s;}
window.fetch=function(u,o){o=o||{};var r=ruta(u),m=(o.method||'GET').toUpperCase(),c={};
 if(m!=='GET'&&o.body){try{c=JSON.parse(o.body);}catch(e){c={__texto:String(o.body)};}}
 return pedir(m==='GET'?'leer':'ordenar',{ruta:r,cuerpo:c}).then(function(x){return new Response(JSON.stringify(x.datos==null?{}:x.datos),{status:x.codigo||200,headers:{'Content-Type':'application/json'}});});};
try{Object.defineProperty(navigator,'clipboard',{value:{writeText:function(t){return pedir('copiar',{texto:String(t)});}}});}catch(e){}
document.addEventListener('click',function(e){var a=e.target&&e.target.closest&&e.target.closest('a[href]');if(!a)return;var h=a.getAttribute('href')||'';
 if(h.charAt(0)!=='/')return;e.preventDefault();
 if(/^\\/(fichas|informes|integracion)\\//.test(h))pedir('abrir',{ruta:h});else pedir('abrir',{ruta:h,cuerpo:{__metodo:'GET'}});},true);
function arreglar(el){if(!el||el.nodeType!==1)return;
 var lista=el.matches&&el.matches('iframe,img')?[el]:[];if(el.querySelectorAll)lista=lista.concat([].slice.call(el.querySelectorAll('iframe,img')));
 lista.forEach(function(x){var s=x.getAttribute('src')||'';
  if(x.tagName==='IFRAME'&&s.indexOf('/embudo')===0){x.removeAttribute('src');pedir('pantalla',{nombre:'embudo'}).then(function(h){x.srcdoc=h;});}
  if(x.tagName==='IMG'&&s.indexOf('/portada/')===0){x.removeAttribute('src');pedir('documento',{ruta:'portadas/'+s.slice(9)+'.jpg'}).then(function(d){if(d)x.src='data:'+d.tipo+';base64,'+d.b64;});}});}
new MutationObserver(function(ms){ms.forEach(function(m){if(m.type==='attributes')arreglar(m.target);else [].forEach.call(m.addedNodes,arreglar);});})
 .observe(document,{subtree:true,childList:true,attributes:true,attributeFilter:['src']});
if(HASH&&APP==='captacion'){var t=0,iv=setInterval(function(){var b=document.querySelector('[data-p="'+HASH+'"]');if(b){clearInterval(iv);b.click();}else if(++t>40)clearInterval(iv);},250);}
})();</script>`;
}

function preparar(html: string, app: App, hash: string) {
  let h = html;
  if (app === "alta") h = h.replace("const destino = location.hash.slice(1);", "const destino = window.__ghHash || location.hash.slice(1);");
  // Ajustes mínimos para que las pantallas del PC no se salgan de lado en el móvil.
  const movil = "<style>@media (max-width:600px){html,body{overflow-x:hidden}select,input,textarea,button{max-width:100%;min-width:0}pre{white-space:pre-wrap;word-break:break-word}}</style>";
  const inyectar = envoltura(app, hash) + movil;
  return /<head[^>]*>/i.test(h) ? h.replace(/<head[^>]*>/i, (m) => m + inyectar) : inyectar + h;
}

function haceCuanto(iso: string | null) {
  if (!iso) return "nunca";
  const s = Math.round((Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 90) return "ahora";
  if (s < 3600) return `hace ${Math.round(s / 60)} min`;
  if (s < 86400) return `hace ${Math.round(s / 3600)} h`;
  return `hace ${Math.round(s / 86400)} días`;
}

export default function PantallaPC({ app, pantalla, titulo }: { app: App; pantalla: string; titulo: string }) {
  const marco = useRef<HTMLIFrameElement>(null);
  const [html, setHtml] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [lectura, setLectura] = useState<Lectura | null>(null);
  const [pendientes, setPendientes] = useState(0);
  const [visor, setVisor] = useState<{ url: string; nombre: string; tipo: string } | null>(null);
  const [aviso, setAviso] = useState("");

  const verPC = useCallback((l: Lectura) => setLectura(l), []);

  useEffect(() => {
    const hash = window.location.hash.slice(1);
    leer(app, `/__pantalla/${pantalla}`, verPC)
      .then((r) => {
        const d = r.datos as { html?: string; error?: string };
        if (!d?.html) throw new Error(d?.error || "Pantalla no disponible");
        setHtml(preparar(d.html, app, hash));
      })
      .catch((e: Error) => setError(e.message));
  }, [app, pantalla, verPC]);

  // El contenido se pone cuando el marco ya está en la página: si va como atributo desde el
  // principio, algunos navegadores dejan el marco en blanco en la primera carga.
  useEffect(() => {
    const f = marco.current;
    if (!f || html === null) return;
    const t = window.setTimeout(() => { f.srcdoc = html; }, 0);
    return () => window.clearTimeout(t);
  }, [html]);

  const abrir = useCallback(async (ruta: string, cuerpo?: unknown) => {
    setAviso("Abriendo…");
    let doc = ruta.replace(/^\//, "");
    if (cuerpo) {
      const r = await ordenar(app, ruta, cuerpo);
      const d = r.datos as { __documento?: string; error?: string };
      if (r.pendiente) { setPendientes((n) => n + 1); setAviso("Pendiente: se preparará al encender el PC."); return; }
      if (!d?.__documento) { setAviso(d?.error || "No se pudo abrir."); return; }
      doc = d.__documento;
    }
    const d = await documento(decodeURIComponent(doc));
    if (!d) { setAviso("Este documento aún no está copiado. Se verá cuando enciendas el PC."); return; }
    setAviso("");
    setVisor({ url: URL.createObjectURL(aBlob(d)), nombre: doc.split("/").pop() || "documento", tipo: d.tipo });
  }, [app]);

  useEffect(() => {
    const alRecibir = async (e: MessageEvent) => {
      const m = e.data as Mensaje;
      if (!m || m.gh !== 1 || m.op === undefined || !marco.current?.contentWindow) return;
      const raiz = marco.current.contentWindow;
      let valido = e.source === raiz;
      for (let i = 0; !valido && i < raiz.frames.length; i++) valido = e.source === raiz.frames[i];
      if (!valido) return;
      const responder = (res: unknown) => (e.source as Window).postMessage({ gh: 1, id: m.id, res: res ?? null }, "*");
      try {
        if (m.op === "leer") return responder(await leer(app, String(m.ruta), verPC));
        if (m.op === "ordenar") {
          const r = await ordenar(app, String(m.ruta), m.cuerpo);
          if (r.pendiente) { setPendientes((n) => n + 1); setAviso("Pendiente: se hará cuando el PC esté encendido."); }
          return responder(r);
        }
        if (m.op === "pantalla" && m.nombre === "embudo") {
          const r = await leer(app, "/__pantalla/embudo");
          const d = r.datos as { html?: string };
          return responder(d?.html ? preparar(d.html, app, "") : "<p style='font-family:sans-serif'>Embudo no disponible todavía.</p>");
        }
        if (m.op === "documento") return responder(await documento(String(m.ruta)).catch(() => null));
        if (m.op === "abrir") { responder(true); return abrir(String(m.ruta), m.cuerpo); }
        if (m.op === "copiar") {
          await navigator.clipboard.writeText(String(m.texto)).catch(() => setAviso("No se pudo copiar: mantén pulsado el texto para copiarlo."));
          return responder(true);
        }
      } catch (err) {
        responder({ datos: { error: (err as Error).message }, codigo: 500 });
      }
    };
    window.addEventListener("message", alRecibir);
    return () => window.removeEventListener("message", alRecibir);
  }, [abrir, app, verPC]);

  const encendido = pcEncendido(lectura?.pc_visto_en ?? null);

  return (
    <div className="ghpc">
      <header className="ghpc-barra">
        <Link href="/admin/inicio" className="ghpc-volver">← Inicio</Link>
        <strong>{titulo}</strong>
        <span className={`ghpc-pc ${encendido ? "si" : "no"}`} title="Estado de tu PC">
          <i aria-hidden />
          {encendido ? "PC encendido" : `PC apagado · copia ${haceCuanto(lectura?.actualizado_en ?? null)}`}
        </span>
      </header>
      {(aviso || pendientes > 0) && (
        <div className="ghpc-aviso" role="status">
          {aviso || `${pendientes} acción(es) pendiente(s) de tu PC.`}
          <button type="button" onClick={() => { setAviso(""); setPendientes(0); }} aria-label="Cerrar aviso">×</button>
        </div>
      )}
      {error ? (
        <div className="ghpc-vacio">{error}</div>
      ) : html === null ? (
        <div className="ghpc-vacio">Cargando…</div>
      ) : (
        <iframe ref={marco} className="ghpc-marco" title={titulo} sandbox={SANDBOX} />
      )}
      {visor && (
        <div className="ghpc-visor" role="dialog" aria-label={visor.nombre}>
          <div className="ghpc-visor-barra">
            <span>{visor.nombre}</span>
            <a href={visor.url} target="_blank" rel="noreferrer" download={visor.nombre}>Abrir / descargar</a>
            <button type="button" onClick={() => { URL.revokeObjectURL(visor.url); setVisor(null); }}>Cerrar</button>
          </div>
          {visor.tipo.startsWith("image/") ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={visor.url} alt={visor.nombre} />
          ) : (
            <iframe src={visor.url} title={visor.nombre} sandbox={visor.tipo === "application/pdf" ? undefined : ""} />
          )}
        </div>
      )}
    </div>
  );
}
