# Ben's Tiếng Việt

A Vietnamese speaking app (Southern / Saigon accent): sound lessons, Sharp ears, picture cards, Speak now (both ways), Write it say it, stories, scenes, AI conversation, and a teacher page.

- Live: https://bens-tieng-viet.pages.dev · teacher page: /teacher.html (needs the private teacher key)
- Hosting: Cloudflare Pages, project `bens-tieng-viet`. Every commit to `main` goes live in about a minute. No build step on Cloudflare.

## What is where
- `index.html` — the whole app (about 0.7 MB).
- `teacher.html` — teacher page.
- `functions/api/[[path]].js` — the server (Cloudflare Pages Function, Workers KV bound as `KV`).
- `audio/index.json` + `a00–a13.mp3`, `m00–m11.mp3` — voice clips, found by byte position. Never add anything to the front of a bundle.
- `audio/e6a.b64`, `e6b.b64` — more clips, stored as base64 text on purpose (binary files saved on a Mac get a header added).
- `src/` — the build source (v7 layer, content scripts, TTS scripts, local test server, tests). Read `src/README-10.txt` first.

## How to change the app
1. Edit `src/v7/v7.js`, `v7.css` or `sections.html`.
2. Run `python3 src/patch10.py OLD_SRC src index.html OUT` (OLD_SRC = a copy of `src/` from before your edit) to swap the new files into `index.html`.
3. Test with `src/site8/devserver.mjs` and the Playwright scripts in `src/tests/`.
4. Commit. Cloudflare puts it live.

Secrets (AI key) live in Cloudflare only, never in this repo.

## Bài của thầy (the teacher's own lessons)
- `data/thay.json` holds the teacher's lessons (mind map + reflex drill), copied word for word from his Google Sheet "Luyện nói – Bài học" in Ben's Drive. Pictures in `img/thay/`. Shown as the "Bài của thầy" card on Home.
- Never reword his content. To add a lesson, copy his new Sheet tabs into `data/thay.json` (shape in `src/README-10.txt`, version 108), then rebuild the recording list and `sent.json`.

## Recording lines (native speakers)
- `data/voice-lines.json` is the list speakers record from. It is built from the app's own content by `python3 src/voice/make_lines.py .` — **run it again after any change to the words, phrases, situations or stories** and commit the result. The recording page picks up the new list straight away.
- `data/sent.json` is the English of every Vietnamese sentence in the app, shown as "Cả câu · whole sentence" when you tap a word. It is built by `python3 src/sent/make_sent.py .` from the content plus `src/sent/extra.tsv` (hand-written English, which wins) — **run it again after any content change** and commit the result. Add `--gaps` to list lines that still have no English.
- Recordings count by their words, not by line number, so rebuilding the list never loses one. A changed line becomes a gap again; a new line is a gap; a removed line just drops off the list.
- Approved speaker fixes: `GET /api/voice/linefix` lists them (old → new wording). Put the new wording into the app content, then rebuild the list.

## English with Ben (An's English app)
- Live at `/english/`. A separate vocabulary app: spaced-review cards (53 decks), eight games, speaking prompts and a page for Ben.
- `english/index.html` is the whole app; `english/img/` holds its photos and the painted pictures it reuses from `img/p/`.
- Home page cover: the `PH` list in `english/index.html` sets the cover pictures (`english/img/an-N.jpg`), their caption and where An's face is in each (x, y as a share of the picture); `fitH` zooms and shifts each picture so her face sits in the middle of the cover. Cartoon pictures only: Ben does not want real photos of An on the site.
- No server part yet: progress is kept in the browser (localStorage key `ewb2`). It shares nothing with the Vietnamese app.
- No sign-in: the code screen was taken off on 2026-11-27 at Ben's request, so `/english/` opens for anyone with the link (pictures included). To bring a code back, restore `functions/english/_middleware.js` from commit bfcf2aa; its `CODE_HASH` and `COOKIE_SECRET` settings are still on the Pages project.
- Holidays group (added 2026-11-27): five decks, Christmas, Thanksgiving, Valentine's Day, Halloween and New Year's, 20 cards each. The cards live in `src/english/holidays.py`; `src/english/add_holidays.py` put them into `english/index.html` (it runs once). Deck pictures are `english/img/h-*.webp`, drawn from the shared pictures in `img/p/`.
- My words (added 2026-12-02, Ben's request): An types a word she came across on the My words tab (or the + tile on Home). `functions/api/en/look.js` fills in the meaning from free sources (dictionaryapi.dev and MyMemory, no key); she can edit it and add her own sentence. The word goes into her cards at once (`S.my`, saved on her phone) and onto Ben's list (`functions/api/en/queue.js`, KV key `en:q`), which the For Ben tab shows. Her own words don't count against the daily new-card number.
- Batches for My words: Ben adds example sentences and a picture for every 5 new words. Put them in `MYDONE` in `english/index.html` (word -> `{ex, ex2, pic}`; sentences mark the word with `{…}`, `pic` is a file name in `english/img/` without `.webp`), then take those words off the `en:q` list. `src/english/add_mywords.py` put the section in (it runs once).
- Voices: `english/audio/` holds one clip per word (`NNNw.mp3`) and per example sentence (`NNNs.mp3`), listed in `english/audio/index.json` by their text. Made with Kokoro (voices af_heart and am_michael, alternating by card).
- The site's offline worker (`sw.js`) saves pictures the first time they load and never refreshes them, so give a changed picture a new file name.

## Zelus (training and food log) — taken off the site for now
- Removed on 2026-11-19 at Ben's request, to come back later in its own home. The last version is in git history: commit `3820409` has `zelus/` and `functions/zelus/`.
- Its saved data was not touched: it is still in the `KV` namespace under keys starting `zl:`.
