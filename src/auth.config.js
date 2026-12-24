// Settings shared by the proxy and the server. No database code here.
export const authConfig = {
  pages: { signIn: "/login" },
  session: { strategy: "jwt", maxAge: 8 * 60 * 60 },
  providers: [],
  callbacks: {
    // First check only: is someone signed in? Roles are checked against the database.
    authorized({ auth }) {
      return Boolean(auth?.user);
    },
    session({ session, token }) {
      session.user.id = token.sub;
      return session;
    },
  },
};
