import { redirect } from "next/navigation";

// La lista de restaurantes está ahora en /admin. Se mantiene /admin/restaurantes/[id] (panel de cada uno).
export default function RestaurantsPage() {
  redirect("/admin");
}
