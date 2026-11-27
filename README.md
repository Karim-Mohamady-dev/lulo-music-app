# Lulo — Music App (original rebuild)

An original rebuild of "Lulo", a music listening app, written from scratch in
React 19 + TypeScript + Vite + Tailwind CSS v4. All code, data, song/album/
artist names and cover artwork are invented originals — no source code, audio,
or imagery was copied from anyone. Album covers are pure CSS gradient panels
with typography; there are no photos and no external images.

## Features

- **Desktop app layout** — sage-green sidebar (Home, Library, Playlists, Liked,
  Settings) + main content + a bottom player bar that is always visible.
- **Home** — featured song ("Milk Foam Clouds" by Juniper Vale), top songs,
  and albums to explore.
- **Library tabs** — Songs / Albums / Artists.
  - Songs: full list with title, artist, album and duration; clicking a song
    loads it in the player.
  - Albums: 6 invented albums ("Steam & Static", "Red Moon Freestyle",
    "Glasshouse", "Night Dunes", "Paper Sun", "Velvet Static"); clicking one
    shows its track list.
  - Artists: cards with initials avatars, monthly listeners, and a Play
    button that loads the artist's top song.
- **Bottom player** — play/pause with a timer-based progress bar that
  advances while playing and moves to the next song at the end (loops through
  the list), next/previous buttons, click-to-seek progress bar, volume slider,
  and elapsed/total time display.
- **Favorites** — heart on every song and in the player; Liked view lists
  liked songs. Favorites, current song and volume persist in `localStorage`
  under `lulo-state-v1`.
- **Go Plus** — "Lulo Go Plus (demo)" card opens a modal listing ad-free
  listening, offline downloads and high-quality audio, with a clear note that
  it is a demo with no payment. The button never attempts any payment.
- **Search** — header search filters songs, albums and artists by title/artist.
- **Bilingual EN/AR** — full interface in English and Arabic with RTL support;
  preference saved under `lulo-lang`. Locales live in `locales/en/common.json`
  and `locales/ar/common.json` with exact key parity (73 keys each).
- **Demo data** — a "Demo data" badge is shown in the header; the player is a
  visual demo (no real audio files are used).

## Run

```bash
npm run build   # type-check + production build
npm run dev     # local dev server
```

Node modules are symlinked from the shared template
(`code-chill-copies/template/node_modules`); no install step is needed.
