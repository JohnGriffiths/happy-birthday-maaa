// Reads the item values table out of README.md, the one place those numbers live.
// Used by the game in the browser and by tools/check-values.js before each deploy.
(function (root) {
  const START = "<!-- item-values:start -->";
  const END = "<!-- item-values:end -->";
  const norm = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, "");
  const num = (cell) => {
    const t = String(cell).trim().replace(/[−–—]/g, "-").replace(/\*/g, "");
    if (t === "" || t === "-") return 0;
    return /^[+-]?\d+(\.\d+)?$/.test(t) ? Number(t) : NaN;
  };

  // Returns { values: { [itemId]: { points: {charId: n}, freq } }, errors: [] }
  function parseValues(readme, items, characters) {
    const errors = [];
    const values = {};
    const a = readme.indexOf(START), b = readme.indexOf(END);
    if (a < 0 || b < a) return { values, errors: ["README.md is missing the item values table markers."] };
    const rows = readme.slice(a + START.length, b).split("\n")
      .map((l) => l.trim()).filter((l) => l.startsWith("|"))
      .map((l) => l.replace(/^\||\|$/g, "").split("|").map((c) => c.trim()));
    if (rows.length < 3) return { values, errors: ["The item values table in README.md is empty."] };
    const head = rows[0].map(norm);
    const col = {};
    for (const c of characters) {
      col[c.id] = head.indexOf(norm(c.name));
      if (col[c.id] < 0) errors.push(`The table has no "${c.name}" column.`);
    }
    const freqCol = head.findIndex((h) => h.startsWith("howoften") || h.startsWith("freq"));
    if (freqCol < 0) errors.push('The table has no "How often" column.');
    const byName = {};
    for (const r of rows.slice(2)) byName[norm(r[0])] = r;
    for (const it of items) {
      const r = byName[norm(it.label)];
      if (!r) { errors.push(`"${it.label}" is missing from the table.`); continue; }
      const points = {};
      for (const c of characters) {
        if (col[c.id] < 0) continue;
        const v = num(r[col[c.id]] ?? "");
        if (Number.isNaN(v) || v < -5 || v > 5) errors.push(`"${it.label}" for ${c.name} must be a number from -5 to +5 (found "${r[col[c.id]]}").`);
        else points[c.id] = v;
      }
      const f = freqCol < 0 ? NaN : num(r[freqCol] ?? "");
      if (freqCol >= 0 && (Number.isNaN(f) || f < 0)) errors.push(`"${it.label}" needs a "How often" number of 0 or more (found "${r[freqCol]}").`);
      values[it.id] = { points, freq: f };
      delete byName[norm(it.label)];
    }
    for (const k of Object.keys(byName)) errors.push(`The table row "${byName[k][0]}" doesn't match any item in items.js.`);
    return { values, errors };
  }

  if (typeof module !== "undefined" && module.exports) module.exports = { parseValues };
  else root.parseValues = parseValues;
})(typeof window !== "undefined" ? window : globalThis);
