// 🎮 GAME DATA: characters and falling items.
//
// The numbers (points per character, how often each item falls) are NOT here:
// they live in the item values table in README.md, which the game reads directly.
// An item's `label` must match its row name in that table.
//
// Each item has:
//   emoji   what it looks like
//   img     optional picture used instead of the emoji (e.g. "items/beret.svg")
//   size    optional scale, 1 = normal
//   sound   what plays when it's caught: a name from the SOUNDS list in game.js
//           ("none" for silence, e.g. when the item speaks instead)
//   say     optional speech when caught: { lang, words: [...] } (one picked at random);
//           add voice: "female" or "male" to prefer that kind of voice
window.GAME = {
  title: "Love It or Dodge It",
  roundSeconds: 60,

  characters: [
    { id: "maa", name: "Maaa", img: "characters/maa.png" },
    { id: "paa", name: "Paaa", img: "characters/paa.png" },
    { id: "braa", name: "Braaa", img: "characters/braa.png" },
  ],

  items: [
    // ---- generally good things ----
    { id: "cake", label: "Cake", emoji: "🍰", sound: "yum" },
    { id: "tea", label: "Tea", emoji: "☕", sound: "slurp" },
    { id: "jigsaw", label: "Jigsaw Puzzle", emoji: "🧩", sound: "snap" },
    { id: "photodump", label: "GriffArt Photo Dump", emoji: "🖼️", sound: "photodump" },
    { id: "escape", label: "Weekend Escape", emoji: "🧳", sound: "vroom" },
    { id: "book", label: "Good Book", emoji: "📖", sound: "page" },
    { id: "maltesers", label: "Bag of Maltesers", emoji: "🍫", sound: "none",
      say: { lang: "en-GB", voice: "female", rate: 0.95, pitch: 1.2, words: ["Yummy!"] } },

    // ---- divisive things ----
    { id: "ukejazz", label: "Ukulele Jazz", emoji: "🪕", sound: "uke" },
    { id: "directors", label: "Japanese Film Directors", emoji: "🎬", sound: "clapper",
      say: { lang: "ja-JP", voice: "male", pitch: 0.9, words: ["カット！", "アクション！", "よーい、スタート！"] } },
    { id: "bigdogs", label: "Big Dogs", emoji: "🐕", size: 1.6, sound: "woof" },
    { id: "phonecam", label: "Phone Camera", emoji: "🤳", sound: "shutter" },
    { id: "existentialist", label: "Existentialist Philosopher", emoji: "🧐", img: "items/beret.svg", size: 1.2, sound: "doom",
      say: { lang: "fr-FR", voice: "male", pitch: 0.9, words: ["L'enfer, c'est les autres !", "À quoi bon ?", "L'existence précède l'essence.", "Sacré bleu !"] } },

    // ---- Paaa's nemeses ----
    { id: "slugs", label: "Garden Slugs", emoji: "🐌", sound: "squelch" },

    // ---- Braaa's nemeses ----
    { id: "beforenoon", label: "Before Noon", emoji: "⏰", sound: "alarm" },
    { id: "hairbrush", label: "Hairbrush", emoji: "🪮", sound: "brush" },
  ],

  // Shouted as the score climbs
  shouts: ["NICE!", "WOW!", "UNSTOPPABLE!", "LEGENDARY!", "BIRTHDAY GOD MODE!", "SOMEONE CALL THE NEWS!"],

  // Shared family leaderboard: the address of a Firebase Realtime Database.
  // Leave it empty and scores are saved on this device only.
  // resetAt: scores saved before this moment are ignored. Set it to the current time
  // (UTC, like "2026-12-25T09:00:00Z") to start a fresh leaderboard.
  scores: {
    url: "https://bdaygame-scores-default-rtdb.firebaseio.com",
    resetAt: "2026-12-02T08:45:06Z",
  },
};
