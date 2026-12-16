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

Pako vendor checksum (SHA-256): `ede2693a4a6a5126b9d35669062b358ecab6ae7b9b86a1cf302feb45a8514907`

The site picks up changes automatically on next visit or "Check for Updates".
