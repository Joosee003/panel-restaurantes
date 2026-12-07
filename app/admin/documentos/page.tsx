"use client";

// Fichas de llamada, informes y guías que el PC copia a la nube (gh_documentos).
import { useEffect, useState } from "react";
import Link from "next/link";
import { aBlob, documento, documentos } from "../pc/puente";
import "../pc/pantalla-pc.css";

type Doc = { ruta: string; tipo: string; tamano: number; actualizado_en: string };

const GRUPOS: { carpeta: string; titulo: string }[] = [
  { carpeta: "fichas", titulo: "Fichas de llamada" },
  { carpeta: "informes", titulo: "Informes de clientes" },
  { carpeta: "integracion", titulo: "Guías y avisos" },
];

const fecha = (iso: string) => new Date(iso).toLocaleDateString("es-ES", { day: "numeric", month: "short" });

export default function DocumentosPage() {
  const [lista, setLista] = useState<Doc[] | null>(null);
  const [error, setError] = useState("");
  const [visor, setVisor] = useState<{ url: string; nombre: string; tipo: string } | null>(null);

  useEffect(() => {
    documentos().then(setLista).catch((e: Error) => setError(e.message));
  }, []);

  const abrir = async (ruta: string) => {
    const d = await documento(ruta).catch(() => null);
    if (!d) return setError("No se pudo abrir ese documento.");
    setVisor({ url: URL.createObjectURL(aBlob(d)), nombre: ruta.split("/").pop() || ruta, tipo: d.tipo });
  };

  return (
    <div className="ghpc">
      <header className="ghpc-barra">
        <Link href="/admin/inicio" className="ghpc-volver">← Inicio</Link>
        <strong>Documentos</strong>
      </header>
      <div className="ghdoc">
        {error && <p className="ghpc-aviso">{error}</p>}
        {lista === null && !error && <p>Cargando…</p>}
        {lista?.length === 0 && <p>Aún no hay documentos copiados. Aparecerán cuando tu PC los suba.</p>}
        {lista &&
          GRUPOS.map((g) => {
            const docs = lista
              .filter((d) => d.ruta.startsWith(g.carpeta + "/") && !d.ruta.includes("/capturas/") && !d.ruta.includes("/__"))
              .sort((a, b) => b.actualizado_en.localeCompare(a.actualizado_en));
            if (!docs.length) return null;
            return (
              <section key={g.carpeta}>
                <h2>{g.titulo}</h2>
                <ul>
                  {docs.map((d) => (
                    <li key={d.ruta}>
                      <button type="button" onClick={() => abrir(d.ruta)}>
                        <span>{d.ruta.slice(g.carpeta.length + 1)}</span>
                        <small>{fecha(d.actualizado_en)} · {Math.max(1, Math.round(d.tamano / 1024))} KB</small>
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
      </div>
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
