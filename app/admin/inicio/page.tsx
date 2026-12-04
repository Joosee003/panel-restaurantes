import type { Metadata } from "next";
import InicioCentral from "./InicioCentral";

export const metadata: Metadata = {
  title: "Inicio | GastroHelp",
  robots: { index: false, follow: false },
};

export default function InicioPage() {
  return <InicioCentral />;
}
