// 🎮 GAME DATA: characters, falling items and scoring all live here.
//
// Each item has:
//   emoji   what it looks like (or use  img: "items/slug.png"  for a picture)
//   size    optional scale, 1 = normal
//   freq    how often it falls (relative weight; 10 = common, 1 = rare)
//   sound   what plays when it's caught: a name from the SOUNDS list in game.js
//   say     optional speech when caught: { lang, words: [...] } (one picked at random)
//   points  score change per character, from -5 to +5.
//           0 means the item never falls for that character.
window.GAME = {
  title: "Love It or Dodge It",
  roundSeconds: 60,

  // img is the head shown in the game; emoji is used on the leaderboard
  characters: [
    { id: "maa", name: "Maaa", emoji: "👑", img: "characters/maa.png" },
    { id: "paa", name: "Paaa", emoji: "🎩", img: "characters/paa.png" },
    { id: "braa", name: "Braaa", emoji: "🧢", img: "characters/braa.png" },
  ],

  items: [
    // ---- generally good things ----
    { id: "cake", label: "Cake", emoji: "🍰", freq: 10, sound: "yum",
      points: { maa: 3, paa: 3, braa: 3 } },
    { id: "tea", label: "Tea", emoji: "☕", freq: 10, sound: "slurp",
      points: { maa: 2, paa: 2, braa: 1 } },
    { id: "jigsaw", label: "Jigsaw Puzzle", emoji: "🧩", freq: 7, sound: "snap",
      points: { maa: 4, paa: 2, braa: 1 } },
    { id: "photodump", label: "GriffArt Photo Dump", emoji: "🖼️", freq: 6, sound: "photodump",
      points: { maa: 5, paa: 3, braa: 3 } },
    { id: "escape", label: "Weekend Escape", emoji: "🧳", freq: 5, sound: "vroom",
      points: { maa: 5, paa: 4, braa: 4 } },
    { id: "book", label: "Good Book", emoji: "📖", freq: 7, sound: "page",
      points: { maa: 3, paa: 3, braa: 2 } },

    // ---- divisive things ----
    { id: "ukejazz", label: "Ukulele Jazz", emoji: "🪕", freq: 7, sound: "uke",
      points: { maa: -4, paa: 5, braa: 0 } },
    { id: "directors", label: "Japanese Film Directors", emoji: "🎬", freq: 6, sound: "clapper",
      say: { lang: "ja-JP", words: ["カット！", "アクション！", "よーい、スタート！"] },
      points: { maa: -3, paa: -3, braa: 0 } },
    { id: "bigdogs", label: "Big Dogs", emoji: "🐕", size: 1.6, freq: 6, sound: "woof",
      points: { maa: -4, paa: -4, braa: 0 } },
    { id: "phonecam", label: "Phone Camera", emoji: "🤳", freq: 6, sound: "shutter",
      points: { maa: -2, paa: -2, braa: 0 } },

    // ---- Paaa's nemeses ----
    { id: "slugs", label: "Garden Slugs", emoji: "🐌", freq: 7, sound: "squelch",
      points: { maa: 0, paa: -4, braa: 0 } },
    { id: "existentialist", label: "Existentialist Philosopher", emoji: "🧐", freq: 5, sound: "doom",
      say: { lang: "fr-FR", words: ["L'enfer, c'est les autres !", "À quoi bon ?"] },
      points: { maa: 0, paa: -3, braa: 0 } },

    // ---- Braaa's nemeses ----
    { id: "beforenoon", label: "Before Noon", emoji: "⏰", freq: 9, sound: "alarm",
      points: { maa: 0, paa: 0, braa: -5 } },
    { id: "hairbrush", label: "Hairbrush", emoji: "🪮", freq: 8, sound: "brush",
      points: { maa: 0, paa: 0, braa: -3 } },
  ],

  // Shouted as the score climbs
  shouts: ["NICE!", "WOW!", "UNSTOPPABLE!", "LEGENDARY!", "BIRTHDAY GOD MODE!", "SOMEONE CALL THE NEWS!"],

  // Shared family leaderboard: the address of a Firebase Realtime Database.
  // Leave it empty and scores are saved on this device only.
  scores: { url: "https://bdaygame-scores-default-rtdb.firebaseio.com" },
};
