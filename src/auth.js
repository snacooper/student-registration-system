import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { authConfig } from "./auth.config";
import { query } from "@/lib/db";
import { hashPassword, verifyPassword } from "@/lib/password.mjs";

// Compared against when the email is unknown, so both cases take similar time
const dummyHash = hashPassword("not-a-real-password");

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      credentials: { email: {}, password: {} },
      async authorize(credentials) {
        const email = String(credentials?.email ?? "").trim();
        const password = String(credentials?.password ?? "");
        if (!email || !password || email.length > 150 || password.length > 200) return null;

        const [user] = await query(
          "SELECT user_id, login_email, password_hash FROM app_user WHERE login_email = ?",
          [email]
        );
        const valid = await verifyPassword(password, user?.password_hash ?? (await dummyHash));
        return user && valid ? { id: String(user.user_id), email: user.login_email } : null;
      },
    }),
  ],
});
