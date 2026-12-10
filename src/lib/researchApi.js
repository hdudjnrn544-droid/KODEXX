const API_BASE = "https://gematrianumbers.com/api/v1";

async function request(path) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: { Accept: "application/json" }
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = payload?.error?.message || `Reference service returned ${response.status}`;
    throw new Error(message);
  }
  return payload;
}

export const researchApi = {
  stats: () => request("/stats"),
  ciphers: () => request("/ciphers"),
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
