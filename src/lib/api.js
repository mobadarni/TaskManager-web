// src/lib/api.js
import axios from "axios";

const BASE = (import.meta.env.VITE_API_BASE ?? "http://127.0.0.1:8000").replace(/\/$/, "");

export const api = axios.create({
  baseURL: `${BASE}/api`,
  headers: { "Content-Type": "application/json" },
});

// Normalize Laravel pagination (or array) into { items, meta }
export function unwrapPage(res) {
  const payload = res.data ?? res;
  if (Array.isArray(payload)) {
    return { items: payload, meta: { current_page: 1, last_page: 1, total: payload.length } };
  }
  return {
    items: payload.data ?? [],
    meta: payload.meta ?? { current_page: 1, last_page: 1, total: (payload.data ?? []).length },
  };
}
