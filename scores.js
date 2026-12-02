// Leaderboard storage. Uses a shared JSON document when GAME.scores.url is set,
// and always keeps a copy on this device so the game works offline.
window.SCORES = (() => {
  const url = window.GAME?.scores?.url || "";
  const KEY = "cc3000-scores";
  const MAX = 100;

  const clean = (list) =>
    (Array.isArray(list) ? list : [])
      .filter((e) => e && typeof e.c === "string" && Number.isFinite(e.s) && Number.isFinite(e.t))
      .map((e) => ({ c: e.c.slice(0, 12), s: Math.round(e.s), t: e.t }));
  const merge = (a, b) => {
    const seen = new Set();
    return [...a, ...b]
      .filter((e) => { const k = `${e.c}|${e.s}|${e.t}`; if (seen.has(k)) return false; seen.add(k); return true; })
      .sort((x, y) => y.s - x.s || x.t - y.t)
      .slice(0, MAX);
  };

  const local = () => { try { return clean(JSON.parse(localStorage.getItem(KEY))); } catch { return []; } };
  const saveLocal = (list) => { try { localStorage.setItem(KEY, JSON.stringify(list)); } catch {} };

  async function remote() {
    const r = await fetch(url, { headers: { Accept: "application/json" }, cache: "no-store" });
    if (!r.ok) throw new Error(`scores GET ${r.status}`);
    const j = await r.json();
    return clean(j.scores);
  }

  // Returns { list, shared }: shared is false when only this device's scores were available.
  async function load() {
    if (!url) return { list: local(), shared: false };
    try {
      const list = merge(await remote(), local());
      saveLocal(list);
      return { list, shared: true };
    } catch {
      return { list: local(), shared: false };
    }
  }

  async function submit(entry) {
    saveLocal(merge(local(), clean([entry])));
    if (!url) return { list: local(), shared: false };
    try {
      // Read the latest list first so two people playing at once don't wipe each other out
      const list = merge(await remote(), local());
      const r = await fetch(url, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ scores: list }),
      });
      if (!r.ok) throw new Error(`scores PUT ${r.status}`);
      saveLocal(list);
      return { list, shared: true };
    } catch {
      return { list: local(), shared: false };
    }
  }

  return { load, submit, enabled: !!url };
})();
