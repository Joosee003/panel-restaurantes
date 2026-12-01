"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowUpRight,
  CalendarDays,
  Globe,
  MapPin,
  MessageCircle,
  Plus,
  RefreshCw,
  Star,
} from "lucide-react";
import type { RestaurantOverview } from "@/lib/admin/overview";
import { DataState, PeriodPicker } from "./AgencyViews";
import { useAgencyOverview } from "./useAgencyOverview";

const integer = new Intl.NumberFormat("es-ES");
const rating = (value: number | null) =>
  value === null ? "—" : value.toFixed(1).replace(".", ",");

const palettes = [
  ["#1d4ed8", "#60a5fa"],
  ["#0f766e", "#5eead4"],
  ["#b45309", "#fcd34d"],
  ["#be123c", "#fda4af"],
  ["#6d28d9", "#c4b5fd"],
  ["#0369a1", "#7dd3fc"],
];
function palette(id: string) {
  let hash = 0;
  for (const char of id) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return palettes[hash % palettes.length];
}

/** Canales que se pueden seguir desde la ficha. Web y SEO local aún no tienen datos guardados. */
export function channels(restaurant: RestaurantOverview) {
  return [
    { key: "web", label: "Web", on: false },
    { key: "seo", label: "SEO local", on: false },
    { key: "reservas", label: "Reservas", on: restaurant.features.bookings },
    {
      key: "opiniones",
      label: "Opiniones",
      on: restaurant.features.opinions || restaurant.features.reviews,
    },
  ];
}

export function Sparkline({
  values,
  color,
  height = 56,
}: {
  values: number[];
  color: string;
  height?: number;
}) {
  const width = 240;
  const max = Math.max(1, ...values);
  const step = values.length > 1 ? width / (values.length - 1) : width;
  const points = values.map(
    (value, index) =>
      [index * step, height - 4 - (value / max) * (height - 10)] as const,
  );
  const line = points
    .map(([x, y], index) => `${index ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`)
    .join(" ");
  const gradient = `spark-${color.replace("#", "")}`;
  return (
    <svg
      className="hub-spark"
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradient} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.28" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      {points.length > 1 && (
        <>
          <path
            d={`${line} L${width},${height} L0,${height} Z`}
            fill={`url(#${gradient})`}
          />
          <path
            d={line}
            fill="none"
            stroke={color}
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        </>
      )}
    </svg>
  );
}

function HubCard({
  restaurant,
  index,
}: {
  restaurant: RestaurantOverview;
  index: number;
}) {
  const [from, to] = palette(restaurant.id);
  const activity = restaurant.series.map(
    (day) => day.bookings + day.opinions + day.confirmed,
  );
  const total = activity.reduce((sum, value) => sum + value, 0);
  const warning = restaurant.insights.some((item) => item.tone === "warning");
  const first = restaurant.features.bookings
    ? { label: "Reservas", value: restaurant.metrics.bookings.current }
    : { label: "Opiniones", value: restaurant.metrics.opinions.current };
  return (
    <Link
      href={`/admin/restaurantes/${restaurant.id}`}
      className="hub-card"
      style={{ animationDelay: `${index * 60}ms` }}
    >
      <div className="hub-card-cover" style={{ background: `linear-gradient(135deg, ${from}, ${to})` }}>
        <span className="hub-initials">
          {restaurant.name.slice(0, 2).toLocaleUpperCase("es")}
        </span>
        <span className={`hub-status ${restaurant.demo ? "demo" : warning ? "warning" : "good"}`}>
          {restaurant.demo ? "Demo" : warning ? "Revisar" : "Al día"}
        </span>
      </div>
      <div className="hub-card-body">
        <h2>{restaurant.name}</h2>
        <div className="hub-chips">
          {channels(restaurant).map((channel) => (
            <span key={channel.key} className={channel.on ? "on" : ""}>
              {channel.label}
            </span>
          ))}
        </div>
        <div className="hub-card-numbers">
          <div>
            <strong>{integer.format(first.value)}</strong>
            <span>{first.label}</span>
          </div>
          <div>
            <strong>
              {rating(restaurant.metrics.rating.current)}
              {restaurant.metrics.rating.current !== null && <Star size={15} />}
            </strong>
            <span>Valoración</span>
          </div>
          <div>
            <strong>{integer.format(total)}</strong>
            <span>Movimientos</span>
          </div>
        </div>
        <Sparkline values={activity} color={from} />
        <span className="hub-open">
          Abrir ficha <ArrowUpRight size={16} />
        </span>
      </div>
    </Link>
  );
}

export function RestaurantsHome() {
  const [days, setDays] = useState(30);
  const [scope, setScope] = useState<"clients" | "demos">("clients");
  const { data, loading, error, reload } = useAgencyOverview(days);
  const list = useMemo(
    () =>
      (data?.restaurants ?? []).filter((row) =>
        scope === "demos" ? row.demo : !row.demo,
      ),
    [data, scope],
  );
  const demos = data?.restaurants.filter((row) => row.demo).length ?? 0;
  return (
    <div className="agency-content">
      <div className="agency-page-heading">
        <div>
          <span className="agency-eyebrow">Tus restaurantes</span>
          <h1>
            {data ? `${list.length} ${scope === "demos" ? "demos" : "restaurantes"}` : "Tus restaurantes"}
            <span className="hub-dot">.</span>
          </h1>
          <p>Entra en cada uno para ver su web, su SEO local, sus reservas y sus opiniones.</p>
        </div>
        <Link href="/admin/onboarding-restaurante?nuevo=1" className="agency-button">
          <Plus size={17} />
          Añadir restaurante
        </Link>
      </div>
      <div className="agency-toolbar">
        <div className="agency-actions">
          <fieldset className="agency-segments">
            <legend className="sr-only">Qué restaurantes ver</legend>
            <button aria-pressed={scope === "clients"} onClick={() => setScope("clients")}>
              Clientes
            </button>
            <button aria-pressed={scope === "demos"} onClick={() => setScope("demos")}>
              Demos <span>{demos}</span>
            </button>
          </fieldset>
          <PeriodPicker days={days} onChange={setDays} />
        </div>
        <button className="agency-icon-button" disabled={loading} onClick={reload} aria-label="Actualizar">
          <RefreshCw size={17} className={loading ? "animate-spin" : ""} />
        </button>
      </div>
      {loading || error || !data ? (
        <DataState loading={loading} error={error} retry={reload} />
      ) : list.length === 0 ? (
        <div className="agency-empty">
          <h2>No hay {scope === "demos" ? "demos" : "restaurantes"} todavía</h2>
        </div>
      ) : (
        <RestaurantsGrid restaurants={list} />
      )}
    </div>
  );
}

export function RestaurantsGrid({ restaurants }: { restaurants: RestaurantOverview[] }) {
  return (
    <div className="hub-grid">
      {restaurants.map((restaurant, index) => (
        <HubCard key={restaurant.id} restaurant={restaurant} index={index} />
      ))}
    </div>
  );
}

/** Franja de canales en la cabecera de la ficha. */
export function ChannelStrip({
  restaurant,
  onSelect,
}: {
  restaurant: RestaurantOverview;
  onSelect: (tab: string) => void;
}) {
  const icons: Record<string, React.ReactNode> = {
    web: <Globe size={18} />,
    seo: <MapPin size={18} />,
    reservas: <CalendarDays size={18} />,
    opiniones: <MessageCircle size={18} />,
  };
  return (
    <div className="hub-strip">
      {channels(restaurant).map((channel) => (
        <button key={channel.key} className={channel.on ? "on" : ""} onClick={() => onSelect(channel.key)}>
          <span className="hub-strip-icon">{icons[channel.key]}</span>
          <span>
            <strong>{channel.label}</strong>
            <small>{channel.on ? "Con datos" : "Sin conectar"}</small>
          </span>
        </button>
      ))}
    </div>
  );
}

const pending = {
  web: {
    icon: <Globe size={22} />,
    title: "Estadísticas de la web",
    text: "Cuando instalemos el contador en su web verás aquí cuánta gente entra, desde dónde llega y cuántos acaban reservando.",
    metrics: ["Visitas", "Personas distintas", "Clics en Reservar", "Visitas que reservan"],
  },
  seo: {
    icon: <MapPin size={22} />,
    title: "SEO local en Google",
    text: "Cuando conectemos su ficha de Google Business Profile verás aquí cuántas veces aparece en Google y Maps y qué hace la gente al verla.",
    metrics: ["Veces que aparece", "Vistas en Maps", "Llamadas", "Cómo llegar"],
  },
} as const;

export function PendingChannel({ kind }: { kind: "web" | "seo" }) {
  const info = pending[kind];
  return (
    <section className="agency-card hub-pending">
      <div className="hub-pending-head">
        <span className="hub-pending-icon">{info.icon}</span>
        <div>
          <span className="agency-pill neutral">Sin conectar todavía</span>
          <h2>{info.title}</h2>
          <p className="agency-muted">{info.text}</p>
        </div>
      </div>
      <div className="hub-pending-metrics">
        {info.metrics.map((label) => (
          <div key={label}>
            <span>{label}</span>
            <strong>—</strong>
          </div>
        ))}
      </div>
      <div className="hub-pending-chart" aria-hidden="true">
        {Array.from({ length: 24 }, (_, index) => (
          <i key={index} style={{ height: `${30 + ((index * 37) % 60)}%` }} />
        ))}
        <span>Aquí aparecerá la evolución día a día</span>
      </div>
    </section>
  );
}
