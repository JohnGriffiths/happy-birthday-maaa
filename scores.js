// Leaderboard storage. Uses a shared Firebase database when GAME.scores.url is set,
// and always keeps a copy on this device so the game works offline.
window.SCORES = (() => {
  const url = window.GAME?.scores?.url || "";
  const KEY = "cc3000-scores";
  const MAX = 100;
  const since = Date.parse(window.GAME?.scores?.resetAt || "") || 0;

  const clean = (list) =>
    (Array.isArray(list) ? list : [])
      .filter((e) => e && typeof e.c === "string" && Number.isFinite(e.s) && Number.isFinite(e.t) && e.t >= since)
      .map((e) => {
        const o = { c: e.c.slice(0, 12), s: Math.round(e.s), t: e.t };
        if (typeof e.n === "string" && e.n.trim()) o.n = e.n.trim().slice(0, 14);
        return o;
      });
  const merge = (a, b) => {
    const seen = new Set();
    return [...a, ...b]
      .filter((e) => { const k = `${e.c}|${e.s}|${e.t}`; if (seen.has(k)) return false; seen.add(k); return true; })
      .sort((x, y) => y.s - x.s || x.t - y.t)
      .slice(0, MAX);
  };

  const local = () => { try { return clean(JSON.parse(localStorage.getItem(KEY))); } catch { return []; } };
  const saveLocal = (list) => { try { localStorage.setItem(KEY, JSON.stringify(list)); } catch {} };

  // Firebase Realtime Database REST API: each score is its own record under /scores,
  // so two people finishing at the same moment can't overwrite each other.
  const endpoint = `${url.replace(/\/+$/, "")}/scores.json`;

  async function remote() {
    const r = await fetch(endpoint, { cache: "no-store" });
    if (!r.ok) throw new Error(`scores GET ${r.status}`);
    const j = await r.json();
    return clean(j ? Object.values(j) : []);
  }

  // Returns { list, shared }: shared is false when only this device's scores were available.
  async function load() {
    if (!url) return { list: local(), shared: false };
    try {
      const list = merge(await remote(), []);
      saveLocal(list);
      return { list, shared: true };
    } catch {
      return { list: local(), shared: false };
    }
  }

  async function submit(entry) {
    const [e] = clean([entry]);
    saveLocal(merge(local(), [e]));
    if (!url) return { list: local(), shared: false };
    try {
      const r = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(e) });
      if (!r.ok) throw new Error(`scores POST ${r.status}`);
      const list = merge(await remote(), [e]);
      saveLocal(list);
      return { list, shared: true };
    } catch {
      return { list: local(), shared: false };
    }
  }

  return { load, submit, enabled: !!url };
})();
