export const API_URL = "http://localhost:8080";

// Appelle le backend avec le token, et renvoie { ok, status, data }
export async function apiFetch(chemin, options = {}) {
  const token = localStorage.getItem("token");
  const reponse = await fetch(`${API_URL}${chemin}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
  const data = await reponse.json().catch(() => ({}));
  return { ok: reponse.ok, status: reponse.status, data };
}