import { auth } from "@/configuration/firebase";

/**
 * Fetch wrapper that:
 * 1) gets the current Firebase ID token (if logged in),
 * 2) sends it in Authorization: Bearer ...,
 * 3) handles JSON send/receive ergonomically,
 * 4) optionally retries once on 401 with a fresh token.
 */
export async function fetchWithAuth(url, { json, retryOn401 = true, ...options } = {}) {
  // Attach JSON body & headers if you pass `json`
  const init = { ...options, headers: { ...(options?.headers || {}) } };
  if (json !== undefined) {
    init.method = init.method || "POST";
    init.headers["Content-Type"] = "application/json";
    init.body = JSON.stringify(json);
  }

  // Get token if logged in
  const user = auth.currentUser;
  const token = user ? await user.getIdToken() : null;
  if (token) init.headers.Authorization = `Bearer ${token}`;

  let res = await fetch(url, init);

  // If token might be expired, try once with a forced refresh
  if (retryOn401 && res.status === 401 && user) {
    const fresh = await user.getIdToken(true);
    init.headers.Authorization = `Bearer ${fresh}`;
    res = await fetch(url, init);
  }

}
