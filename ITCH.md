# itch.io package (hub)

`python3 tools/build_itch.py` → `dist-itch/` + `alaab-farfasha-itch.zip` (index.html at root, relative paths, 186 files, ~2 MB).

- Self-contained subset: 21 batch-1 games (the ones listed in NOTICE / QA'd). `--with-batch2` adds fruit-gym, slacking-evo,
  lighthouse-log, night-train, harbor-skirmish. Always excluded: makhbaz-haratna (external site), tiny-war-commander
  (1363 files > itch's 1000-file limit), last-light (horror, undecided), and the 235 games hosted on separate Vercel projects.
- No Firebase / Google sign-in / likes / stats / admin: `window.__ITCH__ = 1` is injected into the packaged index.html and play.html;
  `hub.js` and `play.html` return early on it. Live Vercel files behave exactly as before (the flag is undefined there).
- Six covers that showed Chinese text are replaced by real screenshots of the Arabic game (`tools/itch-covers/`).
- Apache-2.0 `LICENSE` + `NOTICE` are shipped in the zip; small credit line added to the packaged footer.
- Only external request: Google Fonts (Cairo, Lalezar) for the hub chrome; falls back to system fonts if blocked.
