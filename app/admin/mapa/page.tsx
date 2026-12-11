import PantallaPC from "../pc/PantallaPC";

// Control: lo de hoy, el mapa de direcciones, el diario de lo hecho y las mejoras.
// Los datos salen de GASTROHELP/ops/control en el PC de José y suben por el puente.
export default function ControlPage() {
  return <PantallaPC app="alta" pantalla="control" titulo="Control" />;
}
