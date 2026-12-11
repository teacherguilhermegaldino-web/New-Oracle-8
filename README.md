# Oracle 8

A dark Magic 8-Ball inspired daily English word web app that reveals **one word and its definition per calendar day**, with cross-platform English voice pronunciation (Desktop, iOS Safari, and Android Chrome) and a 2-second pause between the word, definition, and example sentence.

## Repository Structure

- `index.html` — Page structure, audio controls, and typography links
- `styles.css` — Dark atmosphere theme tokens, sphere gradients, mobile touch optimizations, and shake/reveal animations
- `app.js` — Date-seeded daily word selection, daily reveal lock (`localStorage`), iOS/Android/Desktop Web Speech API (`en-US`) playback with 2-second section pauses, and midnight countdown timer

## Publish on GitHub Pages

1. Upload `index.html`, `styles.css`, and `app.js` to the root of a GitHub repository.
2. Open **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to **Deploy from a branch**, pick your branch (`main`) and `/ (root)`, then save.
