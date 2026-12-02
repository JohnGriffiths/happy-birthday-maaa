// Run before each deploy: fails if the item values table in README.md is broken.
const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..");
global.window = {};
require(path.join(root, "items.js"));
const { parseValues } = require(path.join(root, "values.js"));
const G = global.window.GAME;
const { values, errors } = parseValues(fs.readFileSync(path.join(root, "README.md"), "utf8"), G.items, G.characters);
if (errors.length) {
  console.error("Problems with the item values table in README.md:\n" + errors.map((e) => "  - " + e).join("\n"));
  process.exit(1);
}
for (const c of G.characters) {
  if (!G.items.some((i) => values[i.id].points[c.id] > 0 && values[i.id].freq > 0)) {
    console.error(`${c.name} has nothing to catch: give at least one item positive points.`);
    process.exit(1);
  }
}
console.log(`Item values OK: ${G.items.length} items, ${G.characters.length} characters.`);
