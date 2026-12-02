# happy-birthday-maaa 🎂

A birthday card, but make it a website.

**Live at:** https://johngriffiths.github.io/happy-birthday-maaa/

## What's in it

0. A ridiculously over-the-top movie-trailer intro (hazard warning, "In a world…", a loading bar that passes 9000%, lasers, airhorns)
1. An envelope that opens when you tap it
2. A cake with candles to blow out (tap them, or actually blow into the microphone), then confetti and the birthday song
3. A handwritten-style letter that types itself out
4. **Love It or Dodge It**: pick Maaa, Paaa or Braaa, enter your name, and catch what that player loves while dodging what they don't. Scores go on a shared family leaderboard
5. An optional polaroid photo wall

## Personalise it

Everything is in **`config.js`**: her name, the sign-off, number of candles, the message, the photos and the intro text.

The game lives in **`items.js`**: the three characters, every falling item (emoji or image, sound, how often it falls) and its points from -5 to +5 for each character. A 0 means that item never falls for that character. Scores are saved to a shared Firebase Realtime Database (address at the bottom of `items.js`), with a copy on each device.

For photos, drop images into `photos/` and list them in `config.js`:

```js
photos: [
  { src: "photos/beach-1994.jpg", caption: "Beach, 1994" },
],
```

## Preview locally

```sh
python3 -m http.server
# open http://localhost:8000
```

## Hosting

Pushing to `main` deploys to GitHub Pages using `.github/workflows/pages.yml`
(Settings → Pages → Source: **GitHub Actions**).
