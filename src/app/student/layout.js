import AppShell from "@/components/AppShell";
import { requireRole } from "@/lib/session";

export default async function Layout({ children }) {
  const user = await requireRole("student");
  return <AppShell user={user}>{children}</AppShell>;
}
