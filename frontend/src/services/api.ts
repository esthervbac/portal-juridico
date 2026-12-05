const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

export function saveSession(token: string, user: object) {
  localStorage.setItem("pj_token", token);
  localStorage.setItem("pj_user", JSON.stringify(user));
  document.cookie = `pj_token=${token}; path=/; max-age=${60 * 60 * 24 * 7}; SameSite=Lax`;
}

export function clearSession() {
  localStorage.removeItem("pj_token");
  localStorage.removeItem("pj_user");
  document.cookie = "pj_token=; path=/; max-age=0";
}

export function getStoredUser() {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem("pj_user");
  return raw ? JSON.parse(raw) : null;
}

export async function apiFetch<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const token =
    typeof window !== "undefined" ? localStorage.getItem("pj_token") : null;

  const res = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || "Erro ao comunicar com o servidor.");
  }

  return data as T;
}
