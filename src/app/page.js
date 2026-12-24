import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { HOME } from "@/lib/roles";

export default async function Home() {
  const user = await getCurrentUser();
  redirect(user ? HOME[user.role] : "/login");
}
