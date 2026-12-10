const API_BASE = "https://gematrianumbers.com/api/v1";

async function request(path, ttlMs = 300000) {
  const cacheKey = `kodexx:reference:${path}`;
  try {
    const cached = JSON.parse(sessionStorage.getItem(cacheKey) || "null");
    if (cached && cached.expiresAt > Date.now()) return cached.data;
  } catch {}

  const response = await fetch(`${API_BASE}${path}`, {
    headers: { Accept: "application/json" }
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = payload?.error?.message || `Reference service returned ${response.status}`;
    throw new Error(message);
  }
  try {
    sessionStorage.setItem(cacheKey, JSON.stringify({expiresAt:Date.now()+ttlMs,data:payload}));
  } catch {}
  return payload;
}

export const researchApi = {
  stats: () => request("/stats", 3600000),
  ciphers: () => request("/ciphers", 86400000),
  search: (query, category) => {
    const params = new URLSearchParams({ q: query, limit: "40" });
    if (category) params.set("category", category);
    return request(`/search?${params.toString()}`);
  },
  number: (value, cipher, category) => {
    const params = new URLSearchParams({ limit: "50" });
    if (cipher) params.set("cipher", cipher);
    if (category) params.set("category", category);
    return request(`/number/${encodeURIComponent(value)}?${params.toString()}`);
  },
  phrase: (text, cipher) => {
    const params = new URLSearchParams({ limit: "50" });
    if (cipher) params.set("cipher", cipher);
    return request(`/phrase/${encodeURIComponent(text)}?${params.toString()}`);
  },
  players: (league, query) => request(`/sports/${encodeURIComponent(league)}/players?${new URLSearchParams({ q: query, limit: "20" })}`),
  teams: (league, query) => request(`/sports/${encodeURIComponent(league)}/teams?${new URLSearchParams({ q: query, limit: "20" })}`),
  games: (league, date) => {
    const params = new URLSearchParams();
    if (date) params.set("date", date);
    return request(`/sports/${encodeURIComponent(league)}/games?${params.toString()}`);
  },
  research: (league, date) => {
    const params = new URLSearchParams();
    if (date) params.set("date", date);
    return request(`/sports/${encodeURIComponent(league)}/research?${params.toString()}`);
  },
  predictions: (date) => {
    const params = new URLSearchParams();
    if (date) params.set("date", date);
    return request(`/sports/MLB/predictions?${params.toString()}`);
  },
  patterns: (league) => request(`/sports/${encodeURIComponent(league)}/patterns?limit=50`)
};

export const EXTERNAL_DATA_NOTICE = "Live reference results are provided by Gematria Numbers. KODEXX does not copy or claim ownership of that provider's database.";
