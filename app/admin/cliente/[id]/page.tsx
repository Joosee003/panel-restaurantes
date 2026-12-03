import AdminNuevo from "../../nuevo/AdminNuevo";

export default async function ClientePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <AdminNuevo vista={{ tipo: "cliente", id }} />;
}
