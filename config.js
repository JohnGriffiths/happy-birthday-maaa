// ✏️  EDIT THIS FILE to personalise the card. Nothing else needs touching.
window.CARD = {
  // What you call her
  name: "Maaa",

  // Who it's from (shown at the bottom of the message)
  from: "All my love, J",

  // Number of candles on the cake (keep it under ~12 so it stays tappable)
  candles: 7,

  // The card message — one string per paragraph. Typed out like a letter.
  message: [
    "Happy birthday!",
    "A paper card felt too small for you, so I built you a whole website instead.",
    "Thank you for everything: the patience, the laughter, the advice I ignored and then realised you were right about.",
    "I hope this year is full of good food, good company and lots of reasons to smile.",
  ],

  // Reasons you love her. One opens each time she taps the present.
  reasons: [
    "You always know exactly what to say.",
    "Your cooking is still the best in the world.",
    "You laugh at your own jokes before you finish telling them.",
    "You taught me to be kind, even when it's hard.",
    "You've never once missed a birthday, a phone call or a chance to worry about me.",
    "You make every place feel like home.",
    "You're tougher than anyone I know.",
    "Out of everyone in the world, I got you. Lucky me.",
  ],

  // Optional photos. Put image files in the /photos folder and list them here.
  // Leave the list empty to hide the section.
  photos: [
    // { src: "photos/beach-1994.jpg", caption: "Beach, 1994" },
  ],

  // ---------- The ridiculous cinematic intro ----------
  intro: {
    trailer: [
      "In a world…",
      "…where birthdays happen only once a year…",
      "…one legend…",
      "…dares to get even more fabulous.",
    ],
    loading: [
      "Calibrating confetti cannons",
      "Inflating balloons (×10,000)",
      "Consulting the council of aunties",
      "Warming up the fog machine",
      "Teaching the cake to sing",
      "Negotiating with the fireworks union",
      "Polishing the disco ball",
      "Locating candles (all of them)",
      "Bribing the weather",
    ],
    critics: [
      "★★★★★ “Unbelievable.” — Everyone",
      "★★★★★ “I cried twice.” — The Cake",
      "★★★★★ “Birthday of the year.” — The Calendar",
      "★★★★★ “Too much. Perfect.” — The Neighbours",
    ],
  },

  // ---------- The game ----------
  game: {
    title: "Cake Catcher 3000",
    player: "🧺",
    // Good things: catch these
    good: [
      { emoji: "🍰", label: "CAKE", points: 10 },
      { emoji: "☕", label: "TEA", points: 5 },
      { emoji: "🌷", label: "FLOWERS", points: 5 },
      { emoji: "🎁", label: "PRESENT", points: 15 },
      { emoji: "💌", label: "A CALL FROM YOUR KID", points: 25 },
    ],
    // Bad things: catching one costs a heart
    bad: [
      { emoji: "🧾", label: "BILLS" },
      { emoji: "🕷️", label: "SPIDER" },
      { emoji: "⏰", label: "ALARM CLOCK" },
      { emoji: "🧦", label: "LOST SOCK" },
    ],
    // Shouted at score milestones
    shouts: ["NICE!", "WOW!", "UNSTOPPABLE!", "LEGENDARY!", "BIRTHDAY GOD MODE!", "SOMEONE CALL THE NEWS!"],
  },
};
