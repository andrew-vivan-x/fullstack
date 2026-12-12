// src/lib/api/auth.ts (browser)
import { authClient } from "./client";
import { toApiError } from "./error-handler";

export type User = { id: string; email: string; role: string };

export async function login(email: string, password: string): Promise<User> {
  try {
    const { data } = await authClient.post<{ user: User }>("/login", { email, password });
    return data.user;
  } catch (error) {
    throw toApiError(error);
  }
}

export async function logout(): Promise<void> {
  try {
    await authClient.post("/logout");
  } catch (error) {
    throw toApiError(error);
  }
}
