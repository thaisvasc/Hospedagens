"use server";

import { AuthError } from "next-auth";
import { signIn } from "@/lib/auth";

export type LoginState = { error?: string; email?: string };

export async function login(
  _prevState: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const email = String(formData.get("email") ?? "");

  try {
    await signIn("credentials", {
      email,
      password: formData.get("password"),
      redirectTo: "/admin",
    });
  } catch (error) {
    // Login bem-sucedido lança NEXT_REDIRECT: precisa ser relançado.
    if (error instanceof AuthError) {
      return {
        error:
          error.type === "CredentialsSignin"
            ? "E-mail ou senha incorretos."
            : "Não foi possível entrar. Tente novamente.",
        email,
      };
    }
    throw error;
  }

  return {};
}
