import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { ROLE_HOME } from "@/lib/permissions";

export default async function HomePage() {
  const session = await getSession();
  if (session.akunId && session.peran) {
    redirect(ROLE_HOME[session.peran]);
  }
  redirect("/login");
}
