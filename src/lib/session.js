import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { query } from "@/lib/db";
import { HOME } from "@/lib/roles";

// The role is read from the database on every request, never from the client
export const getCurrentUser = cache(async () => {
  const session = await auth();
  if (!session?.user?.id) return null;
  const [user] = await query(
    "SELECT user_id AS userId, login_email AS email, role FROM app_user WHERE user_id = ?",
    [session.user.id]
  );
  return user ?? null;
});

// Call at the top of every protected page and Server Action
export async function requireRole(...roles) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (!roles.includes(user.role)) redirect(HOME[user.role]);
  return user;
}
