# Happy Birthday, Maaa! 🎂

A birthday card for Maaa, in the form of a small website: an absurdly over-the-top intro, a cake with candles to blow out, a letter, and a family game with a shared leaderboard.

**Live site:** https://johngriffiths.github.io/happy-birthday-maaa/
**Straight to the game:** https://johngriffiths.github.io/happy-birthday-maaa/#play

## What's on the card

1. **The intro.** A hazard warning, a movie-trailer sequence ("In a world…"), a loading bar that goes past 9000%, then lasers, airhorns and a giant chrome HAPPY BIRTHDAY. It can be skipped at any point, or skipped straight to the game.
2. **The envelope.** Tap it and the card slides out.
3. **The cake.** Blow out the candles by tapping them or by actually blowing into the microphone. When the last one goes out, confetti flies and "Happy Birthday" plays.
4. **The letter.** A handwritten-style message that types itself out.
5. **The game: Love It or Dodge It.** See below.
6. **Photos.** An optional polaroid wall, hidden until photos are added.

All the sounds are generated in the browser, so there are no audio files.

## The game: Love It or Dodge It

Pick a player (Maaa, Paaa or Braaa), type your name, and catch the things that player loves while dodging the things they can't stand. Each round lasts 60 seconds. Every item makes its own sound when caught, and the Japanese film directors shout a word in Japanese.

Scores are saved to a shared family leaderboard, so everyone sees the same top scores whichever phone or computer they play on.

### Item values

**This table is the source for the game's numbers.** The game reads it directly from this file, so to change a value, edit the table here and save (commit) the change. The site updates itself a minute or two later.

<!-- item-values:start -->
| Item | Maaa | Paaa | Braaa | How often |
|---|:-:|:-:|:-:|:-:|
| Cake | +3 | +3 | +3 | 10 |
| Tea | +2 | +2 | +1 | 10 |
| Jigsaw Puzzle | +4 | +2 | +1 | 7 |
| GriffArt Photo Dump | +5 | +3 | +3 | 6 |
| Weekend Escape | +5 | +4 | +4 | 5 |
| Good Book | +3 | +3 | +2 | 7 |
| Bag of Maltesers | +5 | 0 | 0 | 6 |
| Ukulele Jazz | -4 | +5 | 0 | 7 |
| Japanese Film Directors | -1 | -1 | +4 | 6 |
| Big Dogs | -4 | -4 | 0 | 6 |
| Phone Camera | -2 | -2 | 0 | 6 |
| Garden Slugs | 0 | -4 | 0 | 7 |
| Existentialist Philosopher | -1 | +4 | -1 | 5 |
| Before Noon | 0 | 0 | -5 | 9 |
| Hairbrush | 0 | 0 | -3 | 8 |
<!-- item-values:end -->

How to edit it:

- **Points** run from **-5 to +5**. Positive means catch it, negative means dodge it.
- **0** means that item never falls for that player.
- **How often** is how frequently the item falls compared with the others: 10 is common, 1 is rare, 0 switches it off for everyone.
- Don't rename the items in the first column or the player names in the heading; the game matches rows by those names. Renaming or adding an item also needs a change in `items.js`.
- Leave the two hidden marker lines around the table in place.

If the table has a mistake (a missing row, or a number outside -5 to +5), the update is not published and the site keeps the previous version. The failed check appears under the repository's **Actions** tab with a message saying what to fix.

## Changing other things

| To change… | Edit |
|---|---|
| Her name, the letter, the sign-off, number of candles, intro text, photos | `config.js` |
| Item points and how often items fall | the table above |
| The items themselves (name, picture, sound) and the players | `items.js` |
| Player pictures | `characters/maa.png`, `paa.png`, `braa.png` (square images, shown as circles) |
| Where scores are saved | the address at the bottom of `items.js` |

To add photos to the polaroid wall, put the image files in `photos/` and list them in `config.js`:

```js
photos: [
  { src: "photos/beach-1994.jpg", caption: "Beach, 1994" },
],
```

## The leaderboard

Scores are stored in a Firebase Realtime Database (project `bdaygame-scores`). Each score records the player, the name typed in, the points and the time. The database rules let anyone add a score and read the list, but nobody can change or delete scores from the website.

**To reset the leaderboard**, set `resetAt` at the bottom of `items.js` to the current time (in UTC, for example `"2026-12-25T09:00:00Z"`). Scores saved before then are ignored everywhere, including any copies kept on people's devices.

To delete scores for good, or remove a single score, open the [Firebase console](https://console.firebase.google.com/project/bdaygame-scores/database), go to the **Data** tab and delete `scores` or the entry inside it.

If a device is offline, its scores are kept on that device only.

## How it's put together

It is a plain static website: HTML, CSS and JavaScript, with no build step and no libraries.

| File | What it does |
|---|---|
| `index.html` | The page |
| `config.js` | The card's personal content |
| `app.js`, `style.css` | Envelope, cake, letter, photos, confetti, the song |
| `intro.js`, `intro.css` | The over-the-top intro (and the game's styling) |
| `items.js` | Game players and items |
| `values.js` | Reads the item values table from this README |
| `game.js` | The game |
| `scores.js` | Saving and loading leaderboard scores |
| `tools/check-values.js` | Checks the item values table before each update is published |

### Publishing

Every change to the `main` branch is published automatically to GitHub Pages by `.github/workflows/pages.yml`. It takes a minute or two.

### Previewing on your own computer

```sh
python3 -m http.server
# then open http://localhost:8000
```

Opening `index.html` directly from a folder won't run the game, because the browser can't read the values table that way.

To check the table without publishing: `node tools/check-values.js`

## Privacy

This repository and the website are public: anyone with the link can see the card, the caricatures and the leaderboard names. Keep that in mind when adding photos or personal details.
