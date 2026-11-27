# Birthday site: how to finish and publish

All of the editing happens on your own laptop. Nothing needs installing, and any text editor works (VS Code, Notepad, TextEdit in plain-text mode).

## 1. Check it locally
Unzip `birthday-site.zip` and double-click `index.html`. Reload the page to replay the confetti.
(If the family video doesn't play when you open the file directly, that's just your browser being strict about local files. It works once the site is online.)

## 2. Edit the text
Open `script.js`. The `CONFIG` block at the top is all you need to touch:

```js
HER_NAME: "Her Name",          // her name or nickname
BIRTHDAY_DATE: "2026-12-01",   // YYYY-MM-DD, or "" to hide it
FROM: "all of us",
MESSAGE: "…your note…",        // \n\n starts a new paragraph
WORD_START: "then",            // soft words that float through the timeline ("" to hide)
WORD_LATER: "and now",
```
- Keep the quotes around each value. If your message contains a double quote ("), type it as \" or use curly quotes “ ”.
- The section headings are in `index.html`. (The gift card section has been removed.)
- Background music settings are in `CONFIG` too: `MUSIC_SRC` and `MUSIC_VOLUME` (see "Background music" below).

## 3. Photos = the timeline
As she scrolls, the page glides forward through the photos in the order they appear in the `PHOTOS` list in `script.js`. Put the oldest first and the newest last. The order doesn't have to be exact, just a loose story from then to now.

- The easy way: replace the files in `photos/` and keep the names (`photo-01.jpg` … `photo-20.jpg`). Order follows the numbers.
- To use more or fewer photos, add or remove lines in `PHOTOS`:
  ```js
  { src: "photos/photo-21.jpg", shape: "portrait", alt: "Us at the beach in Goa" },
  ```
  - `shape`: "portrait", "landscape" or "square" (how the polaroid crops it).
  - `alt`: a short description that screen readers read out.
- **How many?** There's no hard limit. 15–30 feels best. Each photo adds a little under one screen of scrolling (0.8 screens at the default pace), so 60 photos would get long. If you want fewer screens per photo, lower `UNIT` (0.8 by default) near the middle of `script.js`.
- **Size:** about 1600 px on the long edge, ~300 KB each. 30 photos ≈ 9 MB total, which loads fine on a phone because photos only load as she gets near them.
  - Convert HEIC (iPhone) to JPG. On a Mac, open in Preview, then File > Export > JPEG. On Windows, use the Photos app "Save as".
  - Resize with Preview (Tools > Adjust Size), Windows Photos > Resize, or squoosh.app (runs in the browser; quality ~75–80).
- File names are case-sensitive online: `Photo-01.JPG` is not the same as `photo-01.jpg`.

## 4. The family video (end of the timeline)
Choose ONE of the two options in `CONFIG`.

**Option A: upload the video file (simple, under 25 MB)**
1. GitHub's web upload accepts files up to **25 MB each**, so compress the video first with HandBrake (free, handbrake.fr):
   - Preset: "Fast 720p30". Video: H.264, Constant Quality RF 24–26, or an average bitrate of 3,000–5,000 kbps. Audio: AAC 128 kbps.
   - Rough guide: at 720p and ~4 Mbps, one minute ≈ 30 MB. So for a video longer than about 45 seconds, lower the bitrate (~2.5 Mbps), or use Option B.
   - Save it as `family.mp4`.
2. Put it in the `video/` folder and set `VIDEO_SRC: "video/family.mp4"`.
3. Poster (the still shown before play): replace `video/poster.jpg` with a nice frame from the video (a 1280×720 JPG, or 720×1280 for a vertical video).
4. Vertical phone video? Set `VIDEO_SHAPE: "portrait"`.

**Option B: unlisted YouTube (any length, best quality)**
1. Upload to YouTube, set Visibility to **Unlisted**, and copy the ID from the link (`https://youtu.be/AbC123xyz` → `AbC123xyz`).
2. Set `YOUTUBE_ID: "AbC123xyz"` and leave `VIDEO_SRC: ""`.
3. The YouTube player only loads when she presses play (privacy-friendly youtube-nocookie.com), so the page stays light.

If neither is set, the frame shows a tasteful placeholder.

## Background music
- The track is `music/music.mp3`. To swap it, replace that file (keep the name), or point `MUSIC_SRC` at another file. `MUSIC_SRC: ""` turns music off and hides the button.
- `MUSIC_VOLUME: 0.35` (0 to 1). iPhones and iPads ignore this and use the device volume.
- Browsers don't allow sound before the visitor interacts, so the music fades in on her first tap, click, key press or scroll (the tap that clears the confetti counts).
- It loops with a soft 1.5 s crossfade, fades out when the family video starts, and doesn't come back on its own after the video or after she mutes it. The round button in the bottom-right corner mutes or plays it.
- It pauses when she switches tabs and picks up again when she returns.
- Keep the mp3 small (a few MB). Upload the `music/` folder along with everything else.

## 5. Upload to GitHub Pages (free, by hand)
1. Sign in to github.com and click **+** (top right), then **New repository**.
2. Pick a name that's hard to guess, e.g. `hbd-7k3q-surprise`. Avoid her full name.
3. Set it to **Public**. A free account can only publish Pages from public repos. Tick **Add README**, then click **Create repository**.
4. Click **Add file > Upload files**. Drag in everything *inside* the unzipped folder: `index.html`, `styles.css`, `script.js`, `paper.png`, the `photos` and `video` folders, and `.nojekyll`. `index.html` must sit at the top level. Then click **Commit changes**.
   - Up to 100 files per upload and 25 MB per file. With many photos, upload `photos/` in a second batch.
   - `.nojekyll` is a hidden file. On a Mac, press Cmd+Shift+. in Finder to show it. If it's missing, use Add file > Create new file, name it `.nojekyll`, leave it empty and commit.
5. Go to **Settings > Pages**. Under "Build and deployment", set Source to **Deploy from a branch**, Branch to **main**, folder **/ (root)**, then click **Save**.
6. Wait 1–10 minutes, then click **Visit site**. The address looks like `https://<your-username>.github.io/hbd-7k3q-surprise/`.

To change something later, open the file on GitHub, click the pencil icon, edit and commit. Or upload a replacement file with the same name.

## 6. Privacy
- Anyone with the link can see the site, and the public repo shows the photos and video too. The page asks search engines not to list it (noindex), but treat it as public. An unlisted YouTube video is also viewable by anyone with its link.
- When the birthday is over, delete the repo (Settings > Danger Zone) or unpublish it in Settings > Pages.

## Details already handled
- The confetti falls slowly for a few seconds. If she taps, clicks, presses a key or scrolls early, it fades out softly. Phones set to "reduce motion" get a calm fade instead.
- Scrolling stays normal and native: the page doesn't hijack the wheel or swipe. The zoom simply follows her scroll, smoothed.
- Every photo, at the moment it's in focus, sits fully inside the screen at any phone or desktop size. Photos that have just passed grow and fade out quickly.
- With "reduce motion" on, the timeline becomes a calm column of photos that fade in, with no zoom.
- Fast on phones: only the few photos near the current spot are drawn, and they load just before they're needed.
