// src/services/api.js — centralised API calls

const BASE = process.env.REACT_APP_API_URL || "http://localhost:8000/api";

async function request(method, path, body = null, token = null) {
  const headers = { "Content-Type": "application/json" };
  if (token) headers["Authorization"] = `Bearer ${token}`;
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : null,
  });
  if (!res.ok) throw new Error(`API error ${res.status}`);
  return res.json();
}

// ── Needs ────────────────────────────────────────────────────
export const needsAPI = {
  list:    (zone, status = "open") => request("GET", `/needs?zone=${zone || ""}&status=${status}`),
  get:     (id)    => request("GET",   `/needs/${id}`),
  create:  (data)  => request("POST",  `/needs`, data),
  resolve: (id)    => request("PATCH", `/needs/${id}/resolve`),
};

// ── Volunteers ───────────────────────────────────────────────
export const volunteersAPI = {
  list:     (zone) => request("GET",   `/volunteers?zone=${zone || ""}`),
  register: (data) => request("POST",  `/volunteers`, data),
  setAvail: (id, val) => request("PATCH", `/volunteers/${id}/availability?is_available=${val}`),
};

// ── Matches ──────────────────────────────────────────────────
export const matchesAPI = {
  getMatches: (needId, topK = 5, weights = null) =>
    request("POST", `/matches`, { need_id: needId, top_k: topK, weights }),
  assign: (needId, volId) =>
    request("POST", `/matches/${needId}/assign?volunteer_id=${volId}`),
};

// ── Analytics ────────────────────────────────────────────────
export const analyticsAPI = {
  zones:   () => request("GET", "/analytics/zones"),
  summary: () => request("GET", "/analytics/summary"),
};
