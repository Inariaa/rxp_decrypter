# RXP Guide Generator

Free web tool to generate Rested XP guide strings for any BattleTag.

**Live:** https://inariaa.github.io/rxp_decrypter/

## How it works

- Fetches the latest encrypted guide from this repo (`guide.txt` / `guide_de.txt`)
- Re-encrypts it with your BattleTag in the browser
- You copy the result and paste it into RXPGuides in-game

## Files

| File | Purpose |
|------|---------|
| `index.html` | The web tool (GitHub Page) |
| `guide.txt` | English guide  |
| `guide_de.txt` | German guide  |
| `vendor/pako.min.js` | Pinned local copy of Pako 2.1.0 |
| `vendor/pako.LICENSE` | Pako MIT license |
| `sw.js` | Service worker for offline support |

Pako vendor checksum (SHA-256): `ede2693a4a6a5126b9d35669062b358ecab6ae7b9b86a1cf302feb45a8514907`

The site picks up changes automatically on next visit or "Check for Updates".

## Offline support

A service worker (`sw.js`) caches the app shell and the guide files so the tool
keeps working after the first visit, even with no connection. While online it
refreshes the cached guides in the background (stale-while-revalidate); offline
it serves the last cached copy. Bump `CACHE_VERSION` in `sw.js` to force a
cache refresh after a deploy.

> Note: a user who has cached an old guide will see the new guide the next time
> they visit while online; the cached copy is served until then.
