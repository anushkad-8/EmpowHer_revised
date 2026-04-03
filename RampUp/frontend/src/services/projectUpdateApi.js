const BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:3001";

async function api(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "Content-Type": "application/json", ...options.headers },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || res.statusText);
  }
  return res.json();
}

export async function listUpdates(userId, { limit, skip } = {}) {
  const q = new URLSearchParams();
  if (limit != null) q.set("limit", limit);
  if (skip != null) q.set("skip", skip);
  const suffix = q.toString() ? `?${q}` : "";
  return api(`/api/project-updates/${userId}${suffix}`);
}

export async function createUpdate(userId, { author, authorRole, text, whyItMatters, tags }) {
  return api(`/api/project-updates/${userId}`, {
    method: "POST",
    body: JSON.stringify({ author, authorRole, text, whyItMatters, tags }),
  });
}

export async function getLeaveSummary(userId, { from, to, employeeName, role } = {}) {
  const q = new URLSearchParams();
  if (from) q.set("from", from);
  if (to) q.set("to", to);
  if (employeeName) q.set("employeeName", employeeName);
  if (role) q.set("role", role);
  const suffix = q.toString() ? `?${q}` : "";
  return api(`/api/project-updates/${userId}/summary${suffix}`);
}
