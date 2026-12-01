"use client";
import { ArrowUpRight, Check, Globe } from "lucide-react";
import { clientWebs, webStages, type ClientWeb } from "@/lib/admin/client-webs";

const stageLabel: Record<ClientWeb["stage"], string> = {
  hecha: "Web hecha",
  datos: "Esperando al cliente",
  dominio: "Falta el dominio",
  publicada: "Publicada",
};
const day = (value: string) =>
  new Date(`${value}T12:00:00Z`).toLocaleDateString("es-ES", {
    day: "numeric",
    month: "long",
  });

function WebCard({ web, index }: { web: ClientWeb; index: number }) {
  const current = webStages.findIndex((stage) => stage.key === web.stage);
  const live = web.stage === "publicada" && web.url;
  return (
    <article className="hub-card webs-card" style={{ animationDelay: `${index * 70}ms` }}>
      <div
        className="hub-card-cover webs-cover"
        style={{ background: `linear-gradient(135deg, ${web.colors[0]}, ${web.colors[1]})` }}
      >
        <span className="webs-browser" aria-hidden="true">
          <i /><i /><i />
          <b>{live ? web.url!.replace(/^https?:\/\//, "") : "sin publicar"}</b>
        </span>
        <span className={`hub-status ${live ? "good" : "warning"}`}>{stageLabel[web.stage]}</span>
      </div>
      <div className="hub-card-body">
        <div>
          <h2>{web.name}</h2>
          <p className="agency-muted webs-place">{web.place}</p>
        </div>
        <ol className="webs-steps" aria-label="En qué punto está">
          {webStages.map((stage, position) => (
            <li
              key={stage.key}
              className={position < current ? "done" : position === current ? "now" : ""}
            >
              <span>{position < current ? <Check size={12} /> : position + 1}</span>
              {stage.label}
            </li>
          ))}
        </ol>
        {web.pending.length > 0 && (
          <div className="webs-pending">
            <strong>Falta para publicarla</strong>
            <ul>
              {web.pending.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        )}
        <div className="webs-foot">
          <span className="agency-muted">Actualizado el {day(web.updated)}</span>
          {live && (
            <a className="hub-open" href={web.url!} target="_blank" rel="noopener noreferrer">
              Abrir web <ArrowUpRight size={16} />
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

export function WebsHome() {
  const published = clientWebs.filter((web) => web.stage === "publicada").length;
  return (
    <div className="agency-content">
      <div className="agency-page-heading">
        <div>
          <span className="agency-eyebrow">Webs</span>
          <h1>
            {clientWebs.length} webs en marcha<span className="hub-dot">.</span>
          </h1>
          <p>
            {published === 0
              ? "Todavía no hay ninguna publicada. Aquí ves en qué punto está cada una y qué falta."
              : `${published} publicadas. Aquí ves en qué punto está cada una y qué falta.`}
          </p>
        </div>
        <span className="webs-heading-icon" aria-hidden="true">
          <Globe size={26} />
        </span>
      </div>
      <div className="hub-grid">
        {clientWebs.map((web, index) => (
          <WebCard key={web.id} web={web} index={index} />
        ))}
      </div>
    </div>
  );
}
