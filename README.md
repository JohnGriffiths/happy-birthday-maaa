# happy-birthday-maaa 🎂

A birthday card, but make it a website.

**Live at:** https://johngriffiths.github.io/happy-birthday-maaa/

## What's in it

0. A ridiculously over-the-top movie-trailer intro (hazard warning, "In a world…", a loading bar that passes 9000%, lasers, airhorns)
1. An envelope that opens when you tap it
2. A cake with candles to blow out (tap them, or actually blow into the microphone), then confetti and the birthday song
3. A handwritten-style letter that types itself out
4. A present that reveals "reasons you're the best" one at a time
5. **Cake Catcher 3000**: a silly catching game (catch the good things, dodge the bad ones)
6. An optional polaroid photo wall

## Personalise it

Everything is in **`config.js`**: her name, the sign-off, number of candles, the message, the reasons, the photos, the intro text and the game items.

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
