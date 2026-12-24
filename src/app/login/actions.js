"use server";

import { AuthError } from "next-auth";
import { signIn, signOut } from "@/auth";

export async function login(previousState, formData) {
  try {
    await signIn("credentials", {
      email: formData.get("email"),
      password: formData.get("password"),
      redirectTo: "/",
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return {
        error: error.type === "CredentialsSignin"
          ? "Incorrect email or password."
          : "Sign-in is unavailable. Please try again.",
      };
    }
    throw error; // the redirect after a successful login
  }
}

export async function logout() {
  await signOut({ redirectTo: "/login" });
}
