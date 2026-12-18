# Cat-Jam Sync

A [Spicetify](https://spicetify.app) extension: the Cat-Jam cat in Spotify's bottom bar bobs its head on **every beat** of the song.

![Cat-Jam Sync preview](preview.png)

<!-- Placeholder image: replace preview.png with a GIF/screenshot of the cat in action. -->

## What it does

- Reads the beat grid of the current track with Spotify's audio analysis (`Spicetify.getAudioData`).
- Adapts the speed of the cat **beat by beat**, so it keeps up with songs that speed up, slow down or change tempo.
- Continuously corrects the phase drift: if the cat gets ahead or behind, it is nudged back onto the beat (or jumps straight there after a seek).
- **No BPM cap**: very slow and very fast songs are followed as they are.

## Differences from the original Cat-Jam Synced

| | [Cat-Jam Synced](https://github.com/BlafKing/spicetify-cat-jam-synced) | Cat-Jam Sync |
|---|---|---|
| Sync source | One average BPM per song | Every single beat of the song |
| Playback speed | Set once when the song starts | Updated beat by beat |
| Drift correction | No | Yes, continuous |
| Tempo changes inside a song | Not followed | Followed |
| "Better BPM" (danceability/energy) | Yes | No, uses the real beats |
| Minimum BPM of 70 | Yes (with "better BPM") | No limit |
| Settings | Spotify settings page | Constants at the top of the file |

## Installation

### One command (Windows, PowerShell, no admin)

```powershell
iwr -useb https://raw.githubusercontent.com/dd-ttt/spicetify-catjam-sync/main/install.ps1 | iex
```

The script finds your Extensions folder with `spicetify -c`, downloads `catjam-sync.js` there, then runs `spicetify config extensions catjam-sync.js` and `spicetify apply`. Spicetify must already be installed.

### Marketplace

Search for **Cat-Jam Sync** in the Spicetify Marketplace and click Install.

### Manual

1. Download [`catjam-sync.js`](catjam-sync.js).
2. Put it in your Spicetify Extensions folder:
   - Windows: `%appdata%\spicetify\Extensions\`
   - Linux / macOS: `~/.config/spicetify/Extensions/`

   (If yours is somewhere else, `spicetify -c` shows the config file; the `Extensions` folder is next to it.)
3. Run:

   ```bash
   spicetify config extensions catjam-sync.js
   spicetify apply
   ```

## Settings

Open `catjam-sync.js`, change the constants at the top, then run `spicetify apply`.

| Setting | Default | What it does |
|---|---|---|
| `OFFSET_MS` | `0` | Shifts the cat in time, in milliseconds. Positive = the cat moves earlier, negative = later. Useful if your audio output has latency (e.g. Bluetooth). |
| `SIZE_PX` | `65` | Width and height of the cat, in pixels. |
| `HALF_TIME` | `false` | `true` = the cat bobs on every other beat (half speed), nicer on very fast songs. |

## Uninstall

```powershell
iwr -useb https://raw.githubusercontent.com/dd-ttt/spicetify-catjam-sync/main/uninstall.ps1 | iex
```

Or manually:

```bash
spicetify config extensions catjam-sync.js-
spicetify apply
```

then delete `catjam-sync.js` from the Extensions folder. If you installed it from the Marketplace, uninstall it from there.

## Notes

- **Uninstall Cat-Jam Synced first** (from the Marketplace or your config), otherwise you will have two cats in the bottom bar.
- If a track has no beat analysis, the cat falls back to the song's **average BPM**; if there is no analysis at all, it plays at the video's normal speed.
- The cat video is loaded from the original Cat-Jam Synced repository, so an internet connection is needed.
- Logs are in the Spotify DevTools console, prefixed with `[CATJAM-SYNC]`.

## Credits

- The cat video (`catjam.webm`) and the idea come from **[BlafKing/spicetify-cat-jam-synced](https://github.com/BlafKing/spicetify-cat-jam-synced)** (MIT license, as declared in its `package.json`). Thanks!

## License

[MIT](LICENSE) © 2026 Davide Bonadeni
