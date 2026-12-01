"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowUpRight,
  Globe,
  LayoutDashboard,
  MessageCircle,
  Plus,
  QrCode,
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
          {restaurant.services.map((service) => (
            <span key={service} className="on">
              {service}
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

/** Lo primero de la ficha: accesos directos a todo lo que tiene el restaurante. */
export function RestaurantLinks({
  restaurant,
  chat,
  onPanel,
}: {
  restaurant: RestaurantOverview;
  chat: string | null;
  onPanel: () => void;
}) {
  const [from, to] = palette(restaurant.id);
  const items = [
    restaurant.links.web && {
      key: "web",
      icon: <Globe size={22} />,
      label: "Su web",
      detail: "Ver la web pública",
      href: restaurant.links.web,
    },
    restaurant.links.google && {
      key: "google",
      icon: <Star size={22} />,
      label: "Reseñas en Google",
      detail: "Abrir su ficha de Google",
      href: restaurant.links.google,
    },
    restaurant.links.opinion && {
      key: "opinion",
      icon: <QrCode size={22} />,
      label: "Página de opinión",
      detail: "La que abre el QR de las mesas",
      href: restaurant.links.opinion,
    },
    chat && {
      key: "whatsapp",
      icon: <MessageCircle size={22} />,
      label: "WhatsApp",
      detail: "Escribir al restaurante",
      href: chat,
    },
  ].filter(Boolean) as {
    key: string;
    icon: React.ReactNode;
    label: string;
    detail: string;
    href: string;
  }[];
  return (
    <div className="hub-links">
      <button
        className="hub-link main"
        onClick={onPanel}
        style={{ background: `linear-gradient(135deg, ${from}, ${to})` }}
      >
        <span className="hub-link-icon">
          <LayoutDashboard size={24} />
        </span>
        <span>
          <strong>Su panel</strong>
          <small>Entrar como el restaurante</small>
        </span>
        <ArrowUpRight size={18} />
      </button>
      {items.map((item) => (
        <a
          key={item.key}
          className="hub-link"
          href={item.href}
          target="_blank"
          rel="noopener noreferrer"
        >
          <span className="hub-link-icon">{item.icon}</span>
          <span>
            <strong>{item.label}</strong>
            <small>{item.detail}</small>
          </span>
          <ArrowUpRight size={18} />
        </a>
      ))}
    </div>
  );
}
