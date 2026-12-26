Ben's Tiếng Việt · build source 10 (14 Nov 2026)

What changed in 10: games tile + "Want more?" games row, Listen more card (daily southern podcast/YouTube pick),
Viết · Write it, say it (handwrite + photo, or type with Telex; four "make it longer" rounds; say it 3x with 30/20/12 s;
send to teacher), teacher page Writing panel (photo, text reply, voice reply), Progress page shows replies,
Nghe kỹ · Sharp ears (3-min vowel/tone pick-the-word drill, both voices, misses come back next day; first step of Today),
Speak now goes both ways (every 2nd item: hear the answer, ask the question; "Both ways" chip to switch off).

HOW TO BUILD 10 (or later): python3 patch10.py OLD_SRC NEW_SRC LIVE_INDEX OUT_DIR
 - OLD_SRC = the source folder whose v7 files are inside LIVE_INDEX now (for 10 that was build-source-9-2).
 - It swaps v7/v7.js, v7/v7.css, v7/sections.html into the live index.html.
 - First time only: it also moved the embedded clips (script tag audio6, 6.3 MB) out to audio/e6a.b64 and audio/e6b.b64.
   They are base64 TEXT on purpose: any mp3/binary file saved on Ben's Mac gets a 5,822-byte label added at the front,
   which shifts every clip. Text files are left alone. Page is now about 0.7 MB instead of 7 MB.
 - For the next version: download index.html from the repo, use build-source-10 as OLD_SRC. The audio6 step is skipped.

New server endpoints (functions/api/[[path]].js): w (GET/POST, student), w-voice (GET, student),
t/w-photo, t/w-voice (GET/POST), t/w-reply, t/w-del (teacher). KV keys: wi:ID (list), wp:ID:t (photo, 180 days),
wv:ID:t (teacher voice, 180 days). Student remove also deletes these.

Tests: tests/*.py with Playwright against site8/devserver.mjs (copy index.html, teacher.html, functions/, audio/ next to it).
The app script is inside a closure; the tests add  window.__T=function(c){ return eval(c) };  to a TEST copy only.

VERSION 11 (14 Nov 2026): AI conversation "Nói gì cũng được · Talk about anything" (first tile in Trò chuyện).
Optional topic (typed or a chip). Server prompt now: follow the learner's topic (open mode, up to 18 words),
keep speaking Vietnamese (simpler Vietnamese before any English), light corrections only, and a new "help" field:
a short English answer when the learner asks something in English. Applies to the 8 scenes too.
"🇬🇧 Ask in English" chip: listens once in en-US (base fix in patch10.py: r.lang=SPEECH.lang||'vi-VN').
Build for 11: python3 src/patch10.py <copy of src before the edit> src index.html OUT

VERSION 12 (14 Nov 2026) - classic Saigon look, time-based day
- All v12 code is the "12" block at the end of src/v7/v7.js and src/v7/v7.css.
- Card drawings: src/art/draw.py makes art/cards.json (100 drawings, keyed by the card's Vietnamese word).
  Run: python3 src/art/draw.py art/cards.json . The app fetches art/cards.json at start (z12Pic).
- Emoji are stripped from the interface at run time (z12Clean). The old Library (#today) keeps its emoji: they are the pictures in those games.
- Today: S.set.mins (10/30/60/90) picks the route (z12Stops). Practice seconds: S.d6[day].sec. Outside listening minutes: S.d6[day].out.
- New sessions: z12Recall (English to Vietnamese sentences), z12Playlist (listen only).
- Build: same as before (python3 src/patch10.py OLD_SRC src index.html OUT_DIR).

VERSION 13a (14 Nov 2026) - shadowing with a tone picture
- Block "13a" at the end of src/v7/v7.js. z13Shadow(onDone,n): plays the model clip, records you, plays both, draws both pitch lines.
- z13Pitch: autocorrelation pitch track, shown in semitones around each speaker's own middle, so a low and a high voice can be compared.
- In the 60 and 90 minute routes (key 'sh') and on the Practice tab.

VERSION 13b (14 Nov 2026) - levels, own words, sentence review, listening, weekly mission, monthly check
- Block "13b" at the end of src/v7/v7.js.
- IMPORTANT: the app only saves the top-level keys listed in merge(). New data therefore lives inside S.set:
  S.set.rc13 (sentence review), S.set.lc13 (listening), S.set.wm13 (weekly mission), S.set.chk13 (monthly checks), S.set.myc13 (own words), S.set.lvl (level opened by hand).
- Levels: Z13LV lists the decks in each level. A level opens at 80% learned of the one before (z13Level). fcOn is wrapped; cards already started stay on.
- New words to reach about 1,200 go in as levels 6 and up: add cards to content7 and a row to Z13LV.

VERSION 13c (14 Nov 2026) - 667 more words for foreigners living in Saigon (1,115 total)
- Source: src/words/w1.txt, w2.txt, w3.txt (one line per word: vi|en|sentence|sentence in English; "# n|vi|en" starts a level).
- Built into data/words13.json (levels 6 to 15), fetched at start by z13Words. Words already in the app are dropped when building.
- words.html is a plain page of the new words for the teacher to check.
- These words were drafted by Claude and are NOT yet checked by a teacher. Most have no recording yet and use word clips or the phone voice.

VERSION 13d (14 Nov 2026) - the teacher's side
- Server: GET /api/words (open) and POST /api/t/words (teacher key). Stored in KV as cfg:words = {e:{cardId:[vi,en,sentence,sentenceEn]}, d:{cardId:1}, a:[{id:'tw…',vi,en,xv,xe}]}.
- App: z13Teach applies edits, removals and the teacher's own words (deck 'tw', always open) to every learner.
- teacher.html: "Từ vựng · word list" button (words13) edits any of the words; the student page has a new panel (x13) with level, weekly missions, own words and monthly checks.

VERSION 14 (14 Nov 2026) - voice choice
- audio/index.json: every clip now has a 4th value, 1 = the man's voice (Đức Trí), 0 = the woman's (Kim Thanh). Worked out by measuring pitch (man about 70 to 130 Hz, woman 165 and up).
- 1,034 of the 2,824 texts exist only in the man's voice. To fix his voice for good, those need making again.
- S.set.vx: 'f' woman first (default), 'both', 'm'. The man's clips are not slowed below 0.9 unless S.set.vslow is 1. Settings has the switches.

VERSION 14b (14 Nov 2026) - quiet sound on iPhone
- Cause: the app kept the microphone stream open all the time. An iPhone then plays all sound in "call" mode (quiet, earpiece).
- Fix: the stream is opened only for a recording and closed 0.2 s after it stops (z14Get, z14Free; MediaRecorder.start is wrapped to count live recordings). SPEECH.on still means "the learner wants the mic".

VERSION 15 (14 Nov 2026) - first real voice
- 108 lines recorded by a real Saigon speaker (75 everyday phrases, 21 short sayings, 12 tone words) are in audio/r00.mp3, flagged 2 in audio/index.json.
- src/voice/build_voice.py REPO part1 part2 part3 cuts recordings at the pauses, evens the loudness and rebuilds r00.mp3. Run it again with new files to replace the voice. The original recordings are not kept in the repo.
- S.set.vx: 'r' real voice first (default), 'f' computer woman, 'm' computer man, 'both' mix.

VERSION 16 (14 Nov 2026) - mission rehearsals and the first three minutes
- z13Rehearse(missionIndex): the four phrases for that mission (Z13RH, all from recorded lines), copy them out loud (z13Shadow with a fixed list), then a mock run with a matching scene, then "go and do it".
- z13First(): what a new learner does straight after the welcome: answer "Anh tên gì?" out loud, copy two phrases and see the tone line, take away one street sentence. Then the first day starts.

VERSION 17 (14 Nov 2026) - recording page
- record.html?v=VOICEKEY&who=voice1|thay|voice2 : a speaker reads a line, taps record, it trims the silence, evens the loudness, saves a small WAV and uploads it. No files to send.
- Lines to record: data/voice-lines.json (1,076 lines, built by src/voice/make_lines.py from the app's own content, in priority order). Lines with {placeholders} (the question drills and scenes) are not in it yet.
- Server: cfg:voice = the recording key (made by POST /api/t/voice-key, teacher only). vo:<who>:<lineId> = the WAV. vo:index = {who:{lineId:[time,text]}}. vo:flags = lines a speaker marked as not natural. GET /api/voice/index and /api/voice/clip are open; POST /api/voice/rec and /flag need the key.
- App: block 17 reads /api/voice/index at start and plays those recordings first (real voice). Nothing has to be rebuilt when someone records.
- Teacher page: "Thu âm · recording links" shows the three links, the counts and the flagged lines.

VERSION 18 (14 Nov 2026) - ready-made situations, more lines to record, dusk skyline look
- Situations: src/situations/situations.txt (one block per situation: "# id|vi|en|tip", then "me|vi|en" or "them|vi|en" lines) -> data/situations.json. Written once, no AI cost at run time. To add one: add a block, rebuild the json (see the script in this commit), run src/voice/make_lines.py . so its lines join the recording list.
- App: block 18. z18Card on Today, z18Open (lines + tip), z18Mock (they talk, you answer). Learner suggestions go to POST /api/suggest (KV cfg:suggest), shown on the teacher's recording screen.
- Recording list is now 2,478 lines: adds the 8 situations (right after the 12 patterns) and the 667 new words with their sentences (at the end). Old line ids did not change.
- Look: new header (dusk skyline with the old yellow building in front) and a Saigon-at-night dark theme.

VERSION 19 (14 Nov 2026) - skins
- S.set.skin: 'night' (default), 'dusk', 'classic'. Set on <html data-skin>. Colours are CSS variables in block 19 of v7.css. Settings has a Look switch (z19Panel). The night header is made from the dusk one by z19Night().

VERSION 20 (14 Nov 2026) - Ben's own photos
- img/hero.jpg (sunrise skyline, Today header), img/alley.jpg (welcome screen), img/stall.jpg (situations card), img/river.jpg (outside listening card). Used in the night and dusk looks only; classic keeps the drawing. All four are Ben's own photos, cropped and shrunk to about 100 KB each.

VERSION 21 (14 Nov 2026) - the Ben character, red-star flags, no photos
- src/art/ben.py draws the cartoon of Ben, the red-star bunting, the scooter and the flag-alley welcome scene. It prints JSON with 'ov' (overlay added to the skyline header) and 'alley' (welcome scene); these are stored in v7.js as Z21OV and Z21AL.
- The photos in img/ are no longer shown (z20Photos is switched off). The files are still in the repo.

VERSION 22 (14 Nov 2026) - Thầy Tâm character
- src/art/ben.py also draws tam(): the teacher (black side-swept hair, round face, striped shirt, pointing). He stands next to Ben in the header and in the welcome alley, and his round avatar (Z21TA, z21Av) sits on the teacher's note on Today.
- The avatar is only put next to words the teacher actually wrote (his notes), not next to tips written for the app.

VERSION 24 (14 Nov 2026) - photo of your page from a laptop
- Writing, photo step: two new buttons (z24Extra). "Send it from my phone": the laptop makes a 10-character code, shows it as a QR code (lib/qrcode.js, Kazuhiko Arase, MIT) and polls GET /api/snap?t=CODE. The phone opens snap.html?t=CODE (or types the code at /snap.html), takes the photo and POSTs it. Stored in KV as sn:CODE for 15 minutes and deleted when collected. "Use this computer's camera": webcam preview and Snap.

VERSION 25 (14 Nov 2026) - easier day, hear it mark it, mouth guide
- Easier day: S.set.easy = today's key. z12Stops then returns a review-only route and fcFresh returns no new cards. Button under the time chips on Today.
- Hear it, mark it (z25Mark): one-syllable words that have a recording; six tone choices; shows where the mark goes and why (z25Where: on ơ in ươ; else on the vowel with a hat or hook; else one vowel; two vowels + final consonant = second; two vowels open = first; three = middle). Misses kept in S.set.mk13. On the Sounds page and in the 60 and 90 minute routes (key 'mk').
- Mouth guide (z25Mouth, Z25M): lip shapes and a short note for each vowel, vowel pair, endings and tones. Written for the app, not yet checked by a teacher. Learner's own class notes in S.set.mn13. Each sound lesson shows the matching entries in a fold-out at the top.

Version 26 · starting from zero (beginner path)
- Welcome now asks "Have you studied Vietnamese before?" (S.set.lvl0 = zero | some | more). Existing users are untouched.
- "zero" learners get a 14-step guided path on Today instead of the normal day (data/beginner.json, built by src/beginner/make.py).
  Each step: 2 to 4 short stops, plus a "with your teacher" box. State in S.set.z0 = {s:step, d:{'step:stop':1}, fin}.
- New mini-sessions: z26Explain (read first pages), z26Learn (meet words, then check), z26Quiz (review), z26Tone (which tone did you hear).
  Other stops reuse existing drills (vowels, marks, mouth guide, shadowing, restaurant situation, scene, story, monthly check).
- After step 14 the learner moves to the full app at 30 minutes. Settings has "My level" to switch either way.
- Teacher page: "Người mới · beginner guide" (what to do in class for each step) and the student's current step on their page.
- Recording page: new part z0 (29 beginner lines) after a3.

VERSION 27 (15 Nov 2026) - core course: grammar units that roll out the most common words in order
- Why: a check against a Vietnamese frequency list showed only 26% of word cards were in the top 1,000 words, the commonest glue words (và, nhưng, vì, nếu, đã, sẽ, đang) sat in level 15, and half the word cards appeared in one sentence only.
- Content: src/core/*.txt (format at the top of a1.txt). python3 src/core/make.py . [vn_word_frequencies.tsv] builds data/core.json and checks that every sentence uses only words taught up to that unit. Then run python3 src/voice/make_lines.py . so the recording list picks the lines up.
- 20 units so far (level A1, 275 words, 397 sentences). Drafted by Claude, NOT checked by a Vietnamese speaker.
- App: block "27" at the end of src/v7/v7.js. z27Apply turns each unit's words into cards (deck k01, k02 …; card id k01_1 …) and removes an older, not-yet-started card for the same word. z27Unit runs a unit: z27Gram (explanation + examples), z26Learn (words + quiz), z27Order (build the sentence), z27Gap (missing word), z27Say (say it, then check). State: S.set.k27 = {snd, d:{unitId:{t,o,on,g,gn,s,sn}|{skip}}}.
- A unit's cards open when the unit is done (fcOn is wrapped) and come first among new cards (fcFresh is wrapped).
- z27Rot: once a day each card's example sentence is picked from its own sentence plus up to 5 sentences from finished units that contain the word, so words come back in new sentences everywhere c.xv is used (cards, recall, listening, shadowing).
- Sounds first: the course card on Today asks for the first 8 sound lessons (single vowels and the vowel pairs) unless the learner says they know them (S.set.k27.snd) or finished the beginner path.
- Teacher: teacher.html button "Nền tảng · core course" (core27): edit the explanation, examples, words and class notes of any unit, leave a note, tick "checked". Stored in KV cfg:core via POST /api/t/core, read by the app from GET /api/core. The student page shows core progress and low drill scores.
- Recording: make_lines.py adds one part per unit (k01 …). They are added last so older line ids do not change, then moved up to sit after the beginner part.
- Tests: src/tests/t27.py (learner) and t27b.py (teacher, recording page).
- To rebuild index.html: python3 src/patch10.py OLD_SRC src OLD_INDEX OUT, where OLD_SRC and OLD_INDEX come from the last commit (git archive HEAD src index.html).

VERSION 28 (15 Nov 2026) - core course grows to 45 units (A1 1-20, A2 21-45): 817 words, 1,089 sentences
- New files src/core/a2a.txt (21-30), a2b.txt (31-40), a2c.txt (41-45). Files are read in name order.
- make.py with the frequency file also writes "top" into data/core.json: the top-1,000 words that are a card somewhere in the app (730 now). z27Top counts how many of them the learner has started; shown on the core card and the unit list.
- Of the top 1,000 on the frequency list: 633 are core-course words, 730 are a card somewhere. The rest are mostly film, news and northern words left out on purpose (list them with the script in the handoff doc if needed).
- The "one new thing" check in make.py works on syllables, so a compound made of known syllables passes even if the compound itself is new.

VERSION 29 (15 Nov 2026) - a day plan at the learner's level, and test practice
- Why: Ben said listening and speaking in the app were over his head. The old plan drew questions, stories and scenes from everything.
- z12Stops is wrapped: while z29On() (core course loaded, S.set.k27.full not set, not on the beginner path, not an easy day) the day is: Sharp ears, the next core unit (or a sound lesson until the sounds are done), cards, then Nghe (z27Hear), Nói (z27SayDay), Dấu (z29Write) and at 90 minutes Trả lời (z29Speak). All four draw only on z27Known(): sentences from finished core units. Stops are ticked with zDay('ku'|'kl'|'ks'|'kw'|'kq').
- The switch is a slip under the time buttons on Today (S.set.k27.full = 1 gives the old full plan back). z12Pool is also limited to started cards plus finished-unit sentences while at-my-level is on.
- Test practice (Practice tab, Thi thử): src/exam/make.py builds data/exam.json (9 speaking topics with 41 questions and example answers, 6 reading texts with 24 questions; each has a "gate" = core units needed). Task types follow the first parts of the Vietnamese proficiency test for foreigners; all wording is our own, nothing copied from a test paper, and no school is named.
  z29Hear1 (hear a question, pick the reply), z27Hear (hear a sentence, pick the meaning), z29Read, z29Write (pick the correctly tone-marked word; wrong options are made with z25Put), z29Speak (answer out loud; with the mic on the answer is recorded for the teacher as kind 'exam'). Scores: S.set.k27.ex[part] = {t,r,n}.
- Recording list: parts x1 (questions and example answers) and x2 (reading texts).
- Tests: src/tests/t29.py.

VERSION 30 (15 Nov 2026) - pictures, the questions people ask you every day, a fuller day plan
- Pictures: src/art/draw2.py adds 204 drawings (304 in all) in the same style: people and family words, actions, feelings, places, positions (trên, dưới, trong …), times of day and calendar words, qualities, colours, question words. It is run by draw.py (exec before saving): python3 src/art/draw.py art/cards.json . Helpers: fig() draws a person (feet at y=0, head at y=-92; limbs are point lists), Q() a question mark, bubble(), heart(), arrow(), cal(), clockface(), box(), ball().
  Pictures are keyed by the Vietnamese word, so a word with several meanings (phải, nên, hay, về, chỉ, ký …) is left without one on purpose.
  211 of the 817 core words now have a picture; the rest are grammar words, where the example sentence does the work.
- Everyday questions: data/exam.json "daily" (30 questions people in Saigon ask a foreigner, with one example answer each; written in src/exam/make.py DAILY). They are a card deck "dq" (first among new cards), a day stop "kd" (8 at a time) at 30, 60 and 90 minutes, the first row on the check page, and recording part x0 (right after the beginner part).
- Day plan at my level: 30 = ear, unit, cards, everyday questions; 60 adds listen, say it, marks; 90 adds a sound lesson, a speaking topic and 20 minutes of listening outside the app.
- "Test practice" is now "Kiểm tra · Can I do it?": the same checks, framed as "can you use what you learned". The course follows the research plan; the university test papers were only a reference for task types.
- Tests: src/tests/t30.py.

VERSION 31 — sound lessons: listening in the spelling step, word and sentence in one voice
- Step 3 (spelling rules) now plays the word first, with a big replay button. The word is
  worked out by filling the blank with the right answer (m_t + ắ = mắt). Yes/no rule
  questions have no word, so no sound.
- Recording list: new part v0 "Vần: từ và câu" right after the six tones (265 lines: every
  sound-lesson word, then every example sentence). Once recorded, the word and its sentence
  play in the same real voice. Until then the app may use the woman's computer voice for the
  word and the man's for the sentence (e.g. "me" vs "Tôi thích nước me."), which is why they
  sounded different. Recording list total: 4,385 lines.

VERSION 32 — everyone gets their own account that follows them
- At the end of the welcome screen the app makes a code for the new person automatically
  (POST /api/join). The home page shows it ("Your code · keep it") with Copy and Got it.
- The welcome screen has "Already using the app on another phone or computer? Sign in with
  your code". Signing in loads that person's progress and skips the welcome.
- Devices that were used before this (no code yet) show a "Save your progress online" card
  on the home page with Get my code / sign in.
- Lost code: the teacher page now shows each student's code next to their name (stored as
  metadata c on s:<id>; older students show it after their next save).
- Progress tab: "Start over as a new learner" clears this device and signs out; the old code
  still works online.

VERSION 33 — recording page: pick any part, by size
- Order now follows the line list itself (src/voice/make_lines.py): tones, sound lessons (v0),
  everyday questions, core course, then the older parts. Before this, record.html had its own
  ORDER list that pushed the new parts to the end.
- "Pick a part" list with size buttons: all / short (≤10) / medium (11–20) / long (21+). Each
  part shows lines left and rough minutes (about 20 seconds a line).

VERSION 34 — "A1 only" switch for the core course
- Core course → All units → Show levels: "A1 only" / "A1 + A2". Saved in S.set.k27.max, so it
  follows the learner's code. Default is A1 + A2.
- With A1 only: the card counts "unit x of 20", the list hides the 25 A2 units, A2 words never
  become cards, the day plan has no unit stop once A1 is done, and the card offers "Open A2".

VERSION 35 — levels for everyone, teacher controls A2 (replaces the version 34 learner switch)
- Every learner sees A1 only (20 units). A2 opens by itself when all A1 units are done (done or
  skipped with "I know this").
- Teacher page → a student → "Cấp độ · course level": Automatic / Open A2 now / Keep at A1.
  Stored as lv:<student id> (POST /api/t/level); sent to the app with GET /api/state as j.lv and
  copied into S.set.k27.t after each sync. Only works for learners with a code.
- z27N() = number of units in reach; used by the course card, unit list, end-of-unit screen,
  practice tile and the day plan.

VERSION 36 — grammar units end with "your own sentences" for the teacher
- After the three drills, each core unit asks for 3 sentences of the learner's own with that
  grammar, each with a Record button (record / stop / play back). "Send to my teacher" or
  "Skip for now". The end-of-unit screen has "Write more sentences for my teacher".
- Sends like Write it, say it: POST /api/w with ref 'g<time>' and u (unit id); each recording via
  zRecSave kind 'unit' with the same ref. Without a code it is kept on the device only.
- Teacher page: the piece shows under Writing tagged "grammar", with ▶ Hear it under each recorded
  sentence and the usual written / voice reply. Recordings also have a "Grammar" filter.
- Voice only for now; Ben said no video.

VERSION 37 (15 Nov 2026) - audit fix 1: one spine on Home
- Block "37" at the end of src/v7/v7.js. Only when the core course is on, not the beginner path, not the full plan (z37Spine).
- Z37.gate = units finished before an extra shows: weekly mission 5, monthly-check nudge 3, hands-free Speak now 5, Practice: Stories 5 and Games 5, real-life situations 10, "More ways to practise" folded until 20.
- Core card moved to the top of Home, under the code card. A line on it says what opens next.
- Situations: pet shop, girlfriend's family and gym (Z37.personal) sit under "More situations".
- More tab: the in-app "Thầy" tile (the student's own recordings view, #teach) renamed "Ghi âm · my recordings".
- Home sound line now says the course opens after the first 8 sound lessons and the rest are extra.

VERSION 38 (15 Nov 2026) - audit fix 2: A2 re-levelled, B1 preview, five plain A2 units
- Units u26 (although), u27 (càng…càng), u31 (việc/cách/điều/sự), u39 (về/theo/đối với), u41 (do/nhờ/tại/khỏi) moved to src/core/b1.txt with level B1 ("B1 preview"). Their words that are now taught earlier (giá, mắc, rẻ, ký, vui tính) were dropped from them.
- New A2 units: u46 days and dates (before u25 clock time), u48 shopping and bargaining (start of a2b), u47 describing people and places (in a2c before u42), u49 doctor and pharmacy, u50 phone, Grab and pickup (end of a2c). 50 units, 868 words, 1,170 sentences, 0 sentences with an untaught word.
- tiền mặt and mặc dropped from u37 (now taught in u48). A few sentences reworded so no sentence uses a word from the B1 units.
- z27N: A1 → A1+A2 → all. Teacher level can be A1, A2 or B1 (server accepts B1; teacher page button "Open B1 preview"). z27Lv(lv), z27LvDone(lv).
- Recording list rebuilt: 4,474 lines; new parts k46 to k50 sit inside the A2 order, B1 parts after the A2 ones.

VERSION 39 (15 Nov 2026) - audit fix 3: words come back more; graded stories
- src/core/extra.txt: extra review sentences per unit ("## uid" then "& vi|en"), 213 lines. make.py puts them in unit.xs and checks them for untaught words.
- src/core/stories.txt: 9 graded stories (g1 to g9) about Mike, one after units 5, 10, 15, 20, 26, 30, 35, 40, 45 (field "at" = position in the course). "+ word|English" lines are the few new words a story may add. make.py writes them to core.json "st" and checks every line.
- Words added to units so stories and sentences can use them: bà (u01), cười (u03), phòng and chợ (u05), vợ and chồng (u30), mươi and lăm (u46), bán (u48). Added at the END of each unit's word list so card ids do not move.
- A2 words seen 3+ times in the course text: 155 -> 304 of 497. Of the 10 most common words in each A2 unit: most now 3+.
- Block 38 in v7.js: z27Apply also feeds unit.xs into Z27.sent (card sentence rotation, at-my-level drills). z38Story turns a graded story into the normal story reader format; z38Open (all units up to "at" done); zStories lists unlocked graded stories first and hides locked ones; the core card on Home shows "Truyện mới · new story" when one is unlocked and unread. Core words are added to the tap-a-word glossary.
- Recording list: 4,840 lines. Each story is part g1..g9, placed right after the unit it follows; extra sentences are inside each unit's part.

VERSION 40 (15 Nov 2026) - audit fix 4: must-know words, each learned inside its sentence
- make.py writes unit.m = indices of the must-know words. A1 units: every word. A2 and B1 units: up to 12, picked in this order: the unit's key grammar words, words its example sentences use, a short ESSENTIAL list (make.py), then the most common words. 638 must-know, 239 optional.
- Block 39 in v7.js. z39Learn replaces the word step of a core unit: one must-know word per screen with its picture, meaning and its example sentence with the word highlighted (both play), then the 8-question check on must-know words, then an "Also in this unit · optional" screen with the other words (tap to hear), "Add these to my cards" (S.set.k27.opt[unitId]) and "Always add the extra words" (S.set.k27.optall).
- fcOn: an optional word only becomes a card if added (or already started). z39IsOpt(card). The unit card says "N must-know words (and M optional)" and a longer, more honest time.
- z26Learn is wrapped: when called by z27Unit (Z39.u set by the z27Unit wrapper) it hands over to z39Learn; the beginner path still uses the old screen.

VERSION 41 (15 Nov 2026) - audit fix 5: the Say step is recorded, compared and sent
- Block 40 in v7.js replaces z27Say. For the first 3 lines (Z40.rec) of a unit's Say step: after "I said it · show me" the learner records the line (z36Rec), sees their pitch line next to the model (z13Pitch, z13Graph), and the clip is saved with kind 'unit' and prompt "Unit N · say it: …" so it uploads to the teacher like the own sentences. The 4th line is not recorded. Score buttons unchanged.
- Teacher page: every recording with a text now has "Tone off:" chips (ngang, huyền, sắc, hỏi/ngã, nặng). A tap saves a note "Tone to fix: <tone>" about that line (existing t/note endpoint; toneTag in teacher.html).
- Student app: notes that start "Tone to fix:" show on Today as "Thầy cô · tones to fix" with a "Fix them now" button that runs shadowing on those lines (z13Shadow with items). Done lines are remembered in S.set.tf40 (note time).

VERSION 42 (15 Nov 2026) - audit fix 6: "Ngoài đường · on the street"
- src/core/street.txt: 79 lines, at least one per unit: "~ street form|course form|English|note" (tui, hông, dạ/dzậy, bữa nay, ổng/bả, kêu, xài, quẹo, mắc, ghê, dữ, chục, xíu…). make.py puts them in unit.street (not checked for untaught words on purpose: they are for understanding).
- Block 41 in v7.js: z41Street draws a panel under the examples on each unit's How-it-works screen, each line with a play button, the course form, English and a note.
- Teacher page core editor: new rows "Ngoài đường · on the street" (3 boxes + note, one empty row to add); saved as street in cfg:core; the server accepts it; z27Apply uses the teacher's version.
- Recording list: street lines are inside each unit's part, with the English marked "(Saigon street talk: say it casually)" so speakers read them the casual way. 4,917 lines.
- The unit's first button now says "Next · the N words" with the must-know count.

VERSION 43 (15 Nov 2026) - audit fix 7: who is who (xưng hô), and women learners
- New A1 unit u51 "anh · chị · em · chú · cô · bác · ông · bà" placed 7th (after u06). Words ông, chú, bác, cháu, ơi, tuổi; chú, bác, cháu, ơi, tuổi were removed from u36/u33 (A2) so they are not taught twice. A1 is now 21 units. Stories' "at" moved up by one. Street lines added for u51.
- Block 42 in v7.js. Welcome (z26Ask wrapper) asks "How should people address you?": As a man (anh) / As a woman (chị) -> S.set.g42 = 'm' | 'f'.
- z42Q(text): for women, a question's "anh" that means "you" becomes "chị" (not anh ấy / anh trai / anh + name / tiếng Anh / người Anh / nước Anh), vợ -> chồng, bạn gái -> bạn trai. z42Apply runs on Home render and rewrites Z29 everyday questions and speaking topics, C6.pairs questions and the everyday-question cards (keeps originals in _o, so switching back works). The first-three-minutes question uses it too.
- Recording list: new part x0c, the 28 everyday questions that change when asked to a woman. 4,954 lines.
- The family-tree picture for this unit comes with fix 8.

VERSION 44 (15 Nov 2026) - audit fix 8: teaching pictures
- Block 43 in v7.js, drawn in code (SVG/HTML, light and dark themes via currentColor), styles .z43* in v7.css:
  z43Tones (Saigon tone pitch lines, hỏi = ngã, nặng lifts at the end) on the beginner "The six tones" page and the Dấu page;
  z43Marks (where the tone mark goes, with examples) on the beginner "Two kinds of marks" page and the Dấu page;
  z43Family (who-is-who age ladder: you call them / you call yourself) on the beginner "you" page and unit u51;
  z43Time (đã, rồi, vừa, đang, sắp, sẽ on a line; chưa) on units u08, u09, u10, u11, u24, u45;
  z43Vowels (vowel chart: tongue forward/back, closed/open, round lips circled) in the mouth guide and folded inside the single-vowel sound lessons.
  Hooks: z26Explain pages call z43For(title); z27Gram, renderTones, z25Mouth and vanOpen are wrapped.
- Card drawings (src/art/draw2.py, art/cards.json): hôm qua, hôm nay, mai and tuần are now a strip of days with today pinned (days()), not near-identical calendars; uống has a glass of water at the mouth.
- nặng description fixed for Saigon (src/beginner/make.py, rebuilt data/beginner.json; and the mouth note in v7.js): low and short, lifts a little, no hard stop.

VERSION 45 (15 Nov 2026) - audit fix 9: A1 and A2 level checks with teacher sign-off
- Block 44 in v7.js. When all A1 (or A2) units are done and that check has not been taken (z44Due), the core card on Today shows "Kiểm tra A1 · level check". z44Open(lv): part 1 = 20 listening items (sentences from that level's units, pick the meaning out of 3); part 2 = 8 questions out loud (A1: the everyday questions; A2: 8 questions about past, plans, home, Saigon, health, shopping, friends, learning), each answer recorded with kind 'check' and prompt "A1 check · …" so it uploads to the teacher. Result in S.set.k27.lc44[lv] = {t, l, ln, s, sn} (synced with the state).
- Teacher page, student view: a "Kiểm tra A1 · level check" panel per check taken: listening score, answers recorded, a 6-item can-do checklist (Z44.can), and "Passed · open A2" / "Not yet · keep at A1" (A2 -> B1 preview). Marking sends a note to the student ("Level check A1: passed. Listening x/20. You can: … I have opened A2.") and sets the course level with the existing t/level endpoint. Recordings filter "Level checks" added.
- A2 still opens by itself when the A1 units are done (Ben's version 35 decision); the check is the teacher's sign-off and can hold a student at A1.

VERSION 46 (15 Nov 2026) - audit fix 10: the teacher's week, at a glance
- teacher.html, x45(): a "Tuần này · this week, for class" panel at the top of each student's page: recordings in the last 7 days by kind; words that keep slipping (core cards with 2+ lapses, word and meaning from data/core.json); grammar to go over (units with low drill scores); tones the teacher has marked (from "Tone to fix:" notes, most frequent first); and a numbered plan for the next class (warm-up, fix the weak words and tone, go back over a weak unit, the next unit with its in-class note, speaking task 1 = the unit's task, speaking task 2 = a role-play from a street line) with "Copy the plan".
- Tests for versions 37 to 46 are in src/tests (t37a, t38, t38b, t39, t40, t44, t45). t40, t44, t45 and t27b each need a fresh dev server (the teacher key can only be made once per run).

VERSION 46b (15 Nov 2026) - teacher page, recording links: a speaker's name and man/woman now save on their own (when you leave the box, press Enter or pick man/woman), not only with the Save button; the heading changes to the name straight away and says "Saved ✓".

VERSION 47 — teacher page: listen to each speaker's recordings
On Thu âm · recording links, each person with recordings has "▶ Nghe lại · listen to their recordings".
It lists their clips newest first: Vietnamese line, English, which part, and a player. "Play all" plays them one after another.
"Good" marks a clip as checked (saved in that browser only). "Redo" (tap twice) removes the clip from the server
(new endpoint t/voice-del, teacher key only); the app stops using it right away and the line goes back on the recording list.
Test: src/tests/t47.py.

VERSION 48 — welcome questions, a personal plan, and why that much study
Home card "Kế hoạch · your plan" → 14 one-tap questions (why, level, address, 3-month goal, 1–5 ratings for understanding
and speaking, hears Vietnamese daily?, weekly situations, hardest thing, time of day, minutes + days, classes a week,
practice partner, tried before, a date to work toward, their why in their own words). Saved in S.set.in48.
Plan screen: path (Sounds first / Living here / Family / Steady), 3-month can-do goal (5 lines), daily minutes and
new cards (10→5, 30→10, 60→15, 90→20), how to split the day, "why this much" (adds lines for what they said is hard),
rough time to A1 (~150 h) and A2 (~420 h), and what is realistic by their date. Applies S.set.mins and S.set.fcn,
puts their situations first in "I am about to…", and keeps "meeting the family" visible for the family path.
The unit order does NOT change: each unit only uses words already taught.
Home card after: goal ticks, this month's days, their own "why" when they missed 2 of the last 3 days,
a 2-tap re-rating every 4 weeks. Teacher page: "Kế hoạch · their plan" panel at the top of each student.
Test: src/tests/t48.py.

VERSION 49 — story loop: listen → read → retell
Home "story of the week" card for the graded stories (g1–g9): day 1 listen with the text blurred, day 2 read and listen,
day 3 retell out loud (60-second clock, "don't stop" rule, the learner's focus words shown, a "peek at how it starts"
hint), sent to the teacher as kind 'retell'. Then an optional second retell in 45 seconds (the 4/3/2 fluency idea:
same content, less time). One step a day by default, with "do it now anyway". The next graded story card shows only
after the retell. In any story, only the first 4 tapped words become cards (S.w with cid); more taps still show the
meaning. State: S.set.sl49[cid] = {d1, d2, r, rd, r2}. Teacher recordings have a "Retells" filter. Test: src/tests/t49.py.

VERSION 50 — "Ask Thầy why" and the weekly voice note
"?" next to every unit example and "? Ask Thầy" after tapping a word in any story: pick a ready question (word order,
why this word, when to use it, do Saigon people say it, another way to say it) and/or type one. Saved in S.set.ask50.
Teacher page: "Câu hỏi · their questions" panel with an answer box; the answer is a teacher note with about='ask:<t>',
so it reaches the student through the normal notes pull. Home shows "your teacher answered" until they read it
(S.set.seen50). Voice note of the week (once A1 is done or the teacher opened A2): 14 rotating topics, record about a
minute, sent as kind 'vnote' (S.set.vn50[week]). Teacher recordings: "Voice notes" filter; retells and voice notes no
longer show "not understood". The 14 topic questions need a check by a Saigon speaker. Test: src/tests/t50.py.

VERSION 51 — speak without freezing (from the speaking flow audit)
- Start-talking bar: zHear is wrapped, so wherever the app listens (questions, speak now, recall, scenes, story
  questions) a 3-second bar shows under "Your turn"; it turns green with "started in X s" when speech begins, and
  after 3 s says "say anything: a word, ừm…, a lifeline". Time to first speech is logged per day in S.set.lat51
  ({day:[sum ms, count]}), shown on the Home week panel (this week vs last, goal under 2 s) and the teacher's page.
  Only where the browser's speech recognition works (Chrome); not checked on iPhone.
- Soft 5-second clock on every "I said it · show me" prompt (English shown, say it in Vietnamese). Never fails you.
- Lifelines: 10 "when you're stuck" lines (Dạ?, Nói lại giùm được không?, Nói chậm chậm được không?, Ừm… để tôi
  nghĩ chút, Cái này tiếng Việt kêu là gì?, …). One-time Home slip after unit 2, a drill (uses z27Say), a Practice
  tile, and a "Stuck? Lifelines" fold on retell, voice note and speak-now screens. Need a Saigon speaker check.
- Home tidy: plan card moved under today's route; its goal list folds; the month grid is gone (the week panel
  already tracks days and minutes).
Test: src/tests/t51.py.

VERSION 52 — slow first, speed later (Ben: "hear things slow, get reps, then speed up")
Pace follows the level (S.set.pace52: 'slow' | 'auto' | 'push', in Settings). Auto: units 1–10 no clocks at all;
rest of A1 gentle clocks (start-talking 6 s, say-it 8 s); A2 on 3 s / 5 s. Time-to-start is still logged quietly.
"Reps" (Lặp lại): known sentences, each played slow three times (stage 1) or slow, slow, normal (stage 2+), with a
pause after each to say it; hands-free, no marking. In the day route after cards during A1, and on Practice.
Say-it prompts: when the microphone works, "🎤 Say it" listens first and then shows the answer; "Show me without
speaking" is still there. Brave ladder (7 weekly real-world steps) on the plan card for learners who said speaking
makes them nervous or who live here (S.set.brave52). Test: src/tests/t52.py (t51 now runs with pace 'push').
The mic version of say-it was not tested (no speech recognition in the test browser).

VERSION 53 — the teacher's course plan drives the app (E1/E2, 6 lessons each)
data/plan.json = the default plan; the teacher's saved plan (KV cfg:plan, GET /api/plan, POST t/plan) replaces it.
Level names: A1/A2 are shown as plan.names (E1/E2) by a text replacer in the app and on the teacher page; data keys
stay A1/A2, so no progress is touched. A lesson = a run of the existing units (lesson.last = id of its last unit);
unit order never changes. Parts per lesson, in the teacher's own order: Phát âm, Hội thoại, Từ vựng, Mẫu câu,
Thực hành nói, Thực hành viết, Đọc hiểu, Thực hành nghe, Thực tế (real-life task, ours).
Release: plan.rel (whole class) or KV rl:<student> via POST t/rel (one student) = {open: lessons open (0 = automatic),
next: lesson id, hw: note, hp: hidden parts}. z27N() is capped by it. The student's own setting comes back with
GET state as rl → S.set.rl53. Home: #z53 lesson card above the core card; "Lộ trình" course map; per-lesson part
counts in S.set.ls53. Teacher page: "Khóa học · course plan" (names, class release, each lesson: title, where it
ends, parts shown, real-life task, note, dialogues, video links) and "Lộ trình · their lessons" on each student.
Test: src/tests/t53.py (t44 selectors now say E1/E2).

VERSION 54 — the teacher's exercise types, made interactive (lesson.acts in the plan)
sub = swap-one-word drill (oral) · fix = build / transform the sentence, reusing z27Order (written) · reply = hear it,
choose the reply · tone = hear it, choose the tone marks (listening) · tf = short reading, tap a sentence for audio +
English, true/false (reading). Dialogues (lesson.dlg, "Name: Vietnamese | English", "# title | English"): tap a line
for audio + English, hear all, or play a role with your own lines hidden until you say them.
Bài 1 carries a full sample set modelled on Thầy Tâm's sample lesson "Xin lỗi, chị tên là gì?" — same teaching
points and exercise types, in sentences written for the app. Ben confirmed (17 Nov) that Thầy Tâm wrote his
sample lesson himself, so his own dialogues and sentences can go into the plan as they are. The samples use the
computer voice until recorded, and need his check. acts are edited in data/plan.json for now (the teacher page
keeps them on save and edits dialogues). Test: src/tests/t54.py.

VERSION 55 — cards: tap to record, tap to stop, record again
On the "say it" side of a card the microphone no longer starts by itself (it used to listen for 5 seconds as soon as
the card appeared). Now: "🎤 Tap to record" → "■ Tap to stop" → the result, and "↻ Record again" as often as wanted,
also after the answer is shown. No auto-stop on a pause (SPEECH.fast=60000 while recording; 20 s hard cap). Only the
last try is saved for the teacher, when the card is graded. If speech recognition gives up by itself, the card keeps
recording the sound until the learner taps stop and shows a player instead of "it heard".
Tests: src/tests/t55.py (no recognition) and t55b.py (recognition that fails at once). Not tested with real speech
recognition or on a phone.

VERSION 56 — one way to record everywhere: tap to record, tap to stop, try again
z56Btn(o) is the shared button (label, again, cap, start, interim, done). While it records: SPEECH.fast=60000 (no cut on
a pause), hard cap 20 s (45 s speaking topics, 60 s reading a paragraph, 15 s shadowing). If speech recognition ends by
itself with nothing heard, a plain MediaRecorder keeps recording until the tap (res.plain=true).
Now using it: recall (English → Vietnamese), unit say-it "🎤 Say it", first three minutes, shadowing, tongue twisters,
story "Read it", questions after a story (no longer starts by itself; "Show the answer" is there too), sound-lesson
sentence step (no longer starts by itself), speaking topics (record as often as you like; only the last one is sent,
when you tap "show an example").
z56Gate: the screens that listen by themselves (everyday question cards zCard, scenes zOpenScene, speak now z7Speak)
wait for a "🎤 Tap to answer" button while z52Stage()===1 (units 1–10, or pace "Slow and steady"); from stage 2 they
listen by themselves as before. Not gated: AI conversation, the timed say-it-three-times in writing (both call
zHear56), rapid fire and the games (they call listenFor directly).
Guards: listenFor wrapper clears a stale SPEECH.fast=60000; closeSheet stops any recording and sets SPEECH.fast=0
(this also fixes an old leak where "speak now" left SPEECH.fast at 1500 after closing).
Tests: src/tests/t56.py (run with "norec" = no speech recognition; without = recognition that fails at once) and
t56b.py (scene and question-card gates). t40 selector updated for the "Show me without speaking" label.
Not tested with real speech recognition or on a phone.

VERSION 57 — user guides, with pictures, for students and for the teacher
data/guide.json = both guides ({student, teacher}: sections of text, steps, lists, two-column rows and pictures).
Pictures: img/guide/*.jpg (14 screenshots of the real screens with a made-up student, "Anna").
To retake them after a design change: bash build.sh, then python3 src/tests/guide_shots.py (it seeds a local test
server; nothing real is used).
Student side: More → "Hướng dẫn · How the app works", a button at the bottom of Home, and the link …/#guide.
Teacher side: "Hướng dẫn · guide" button on the first page, with two tabs: For teachers / For students.
To change the wording, edit data/guide.json (no code change needed). Test: src/tests/t57.py.

VERSION 58 — "open everything" for one account
Teacher page → a student → "Lộ trình · their lessons" → tick "Open everything for this student" → Save. Stored as
rel.all=true in KV rl:<id>. In the app (z58All): z27N() = all units (B1 preview included), every lesson and graded
story open, the hidden tiles (Stories, Games, more ways to practise) shown, the weekly voice note on. Nothing is
marked as done and no progress changes. "Follow the class again" turns it off. Level checks still wait for a
finished level. Test: src/tests/t58.py.

TOOLS FOR THE NEXT CHAT (17 Nov) — src/tools/
build.sh  = builds index.html from src (uses the last commit as OLD), checks the script syntax, copies the site to
            /home/claude/site with the test hook (window.__T) and restarts the local test server on port 8890.
            It expects the repo at /home/claude/bens-tieng-viet; change R= at the top if it is somewhere else.
            Run it before every test in src/tests (each run gives a fresh server, so /api/setup works again).
chkst.py, recyc.py = story word check and word-recycling counts used when the stories were written.
Tests: python3 src/tests/tNN.py (Playwright, Chromium at /opt/pw-browsers/chromium-1243/chrome-linux64/chrome).
The frequency list for src/core/make.py is vn_word_frequencies.tsv from github.com/tabidots/vn-freqs.

VERSION 59 — new look and a Home hub (Ben: "too much, overwhelming; bigger boxes, colour, simple; a cartoon of the teacher saying welcome to your lesson")
Look: "Sáng · Bright" is the default (S.set.look59 = 'bright' | 'old'). It rides on the dusk skin (z19Skin returns 'dusk') and adds
data-look="bright" on <html>; all its CSS is under :root[data-look="bright"] at the end of v7.css. Font: Nunito (link added by JS).
Settings → Look still offers Night, Dusk and Classic (picking one sets look59='old').
Hub: new view 'hub' (#v-hub in sections.html, drawn by z59Hub). It is the landing page when the link has no #, and the first tab
(Trang chủ · Home). The Practice tab is hidden (the page is still at #prac and behind "Tất cả · All practice").
Order: Thầy Tâm's welcome (the cartoon from Z21TA, full body) → six tiles (Z59.tiles; a later block sets the action with
Z59.act[key]=fn; a tile with no action shows "Soon") → "Bài hôm nay · today's lesson" (z59Today): a ring with the level's percent,
bars for this lesson / the level / the week, Thầy's note for the student (rel.hw or lesson.note) when there is one, the 10/30/60/90
picker (S.set.mins) and Start (opens Today and presses its start button).
Today (#home) is unchanged except that, in the bright look, the mission, situations, outside listening and week panels fold under
one button (S.set.more59=1 keeps them open).

VERSION 60 — games on one clean screen (Wordwall idea: one set of words, many games)
z60Menu: pick a set (each open lesson = its units' words and sentences, plus "Tất cả · everything so far"), then a game.
Games: Match up (z60Match), Flash cards (z60Flash), Unjumble (z60Unj), Find the match (z60Find), Listen and choose (z60Listen).
Every game ends on the same screen: stars, score, time, play again, the same words in another game. Best scores: S.set.g60.
Other blocks add sets with Z60.extra.push(function(){ return [ {id,t,en,words:[{vi,en,ex,exen}],sents:[{vi,en}]} ] }).
z60Ears = the Nghe tile: the listening game for this lesson and for everything, story by ear, reps, listen-and-understand, playlist.
Test: src/tests/t60.py (hub + every game played to the end). Not tested: sound, a real phone.

VERSION 61 — stories you can read straight away
z61List (the Truyện tile): every story as a card, chapters as buttons, locked graded stories shown greyed with their unit.
z61Read(story, chapter): the text is visible from the start. Tap a word → a card with the word, its meaning, a play button, the whole
sentence with its English (tap to hear) and "+ Save to my cards" (S.w, the same store as before). "Nghe · play the story" reads it
sentence by sentence with the sentence lit; "English" shows the translation under each paragraph; "Slow" sets S.set.speed .75 / 1.
Questions fold open one at a time; "Xong" marks the chapter read (S.st[cid].n). Meanings: C6.gloss, topped up once with every core
unit word (z61Gloss). The Home "story of the week" loop (49) and the old #story page are unchanged.

VERSION 62 — Âm: letters and sounds as boards
data/sounds.json = letters (letter, sound name, example word), letter pairs, tones (with the Saigon contour path).
The vowel-pair boards come from C7.chart. z62Menu → z62Board(id, mode): Chạm · touch, Lật · one by one (swipe, arrows), Kiểm tra · test.
A tile plays its example word; once the sound itself has a recording (it.s, e.g. "bờ", "ia") that plays first (z62Play).
Seen and best: S.set.s62[boardId]. The 17 sound lessons (#van) are one tap below the boards.
Recording list: part "ab" (69 lines: sound names and vowel pairs on their own) is now FIRST in data/voice-lines.json.
record.html: a recording link with &part=ab opens straight on that part (any part id works).

VERSION 63 — Cảnh: tap-around scenes (from Thầy Tâm's "Ai? – Who?" sheets; Ben confirmed we may use them)
data/scenes.json: scenes (people with a "look", position, the action they are doing; actions; a model dialogue) and places.
Drawings are made in code: z63Person(look) draws a person (hair short / short2 / grey / bun / long / pony / kid, glasses, coat,
shirt colour), z63Bg / z63Fg the room, z63Svg the whole picture. To add a scene: add it to data/scenes.json; a new room needs a
case in z63Bg / z63Fg (otherwise it gets the classroom).
z63Scene(id, mode): Khám phá (tap a person: name tag, "Đây là …", "… đang …"), Kiểm tra (tap who you hear → "Đây là ai?" →
"… đang làm gì?", first-try score, S.set.s63[id].best), Mẫu câu (patterns, dialogue, every sentence, and the same words as a set
in the games: Z60.extra, set id 'S'+scene id). Three scenes built: family, hospital, school. Recording parts sc_fam, sc_hos,
sc_sch, sc_pl (55 lines) come right after "ab".

VERSION 64 — Mẫu câu: sentence builder, stage 1 of 5
z64Build: three structures (Đây là ai? · Đây là đâu? · … đang làm gì?). Tap a slot, pick a person / place / action, hear the
sentence; switch between Answer, Question and "…, phải không?". Words come from the scenes and data/scenes.json places.
Sentences made: S.set.b64 {n, seen}. Stages 2–5 are listed on the screen (from Thầy Tâm's "Structure 1" sheet) but not built.
Built sentences have no recording of their own: they play from word clips or the phone voice.
Test for 61–64: src/tests/t61.py.
NOT built: Google sign-in (needs a Google client ID that only Ben can create), more scenes, builder stages 2–5, new guide pictures.

VERSION 65 — six more scenes, better drawings, movement (Ben: "keep adding the next sections, keep making the pictures a bit better, add some animation")
Scenes: company, restaurant, transport (taxi), store, park, hotel added to data/scenes.json (9 in all), from the same "Ai? – Who?"
sheets. A person with "back":1 is drawn behind the furniture (z63Fg 'mid'); everyone else stands in front and is cut by 'top'.
z63Person: shading, eyebrows, hair shine, eye highlights, blinking (.z63eye), gentle breathing (.z63br), and new look options:
hat 'chef' | 'cap' | 'sun' (hatc = colour), tie (colour), apron, must (moustache), hc (hair colour).
Rooms (z63Bg / z63Fg) move: clock hands, clouds in the windows, the IV drip, chalk line, office chart, steam over the pot, taxi wheels
and road, sun rays, a bouncing ball, the desk bell. They use SVG <animate>, so they also run inside the small menu pictures.
Home: Thầy Tâm waves (an extra arm added in z59Tam), tile icons move a little; confetti (z60Conf) on any three-star result.
Scene menu is two columns on a phone.

VERSION 66 — sentence builder, stages 1 to 3 (nine structures)
z64Structs(D) lists the structures; each has slots, forms, opts, txt(), pic(), mk(values, form) → {p: parts, en}. To add one, add an
object there; the word lists are in data/scenes.json → build (things with their classifier, animals, rides, lands, goes).
Stage 1: Đây là ai? · Đây là đâu? · … đang làm gì?   Stage 2: Đó là cái gì? · Kia là con gì? · Đây là phương tiện gì?
Stage 3: … phải không? (jobs; with "Dạ phải" and "Không phải … không phải là …") · Anh là người nước nào? (eight flags, drawn in
Z64FL) · Em đến … để làm gì?
A stage opens after 10 different sentences in the stage before (S.set.b64.st[stage]); "Open it now" skips the wait (b64.open);
an "everything open" account has all three. Stages 4 and 5 (time and dates; prices, food, age) are named on the screen, not built.
Recording list: parts sc_com … sc_hot and sc_zb (builder questions, words and the stage-3 sentences) follow "ab". Total 5,196 lines.
Test: src/tests/t61.py covers all nine scenes and stages 1–3.

VERSION 67 — the games, lifted (Ben, after playing Match up on his iPhone: go through every game, better pictures and graphics,
make sure they all work, an elevated level)
Menu: two columns of cards, each with a drawn preview of the game (Z60G[].pv) and the stars you earned on that set.
Game bar: the game's icon and name, ✓ and ✗ counts that update as you play, a sound switch (S.set.fx60; z60Fx makes the chimes
with the Web Audio API, no files). Wrong answers also buzz on phones that support vibration.
Pictures: z60Pic puts every drawing in a soft colour tile; z60Take picks about two pictured words in three, so rounds look alive.
Match up: one grid, so a word and the meaning beside it are always the same height; each matched pair takes its own colour.
Flash cards: the card turns over in 3D; swipe a turned card right (got it) or left (again); "Card n of N".
Unjumble and the new Fill the gap (z60Gap, Điền từ) move whole words: z60Chunks keeps "cà phê", "Sài Gòn" and the like in one piece.
Find the match: coloured tiles, bigger picture clue. Listen and choose: a pulsing speaker.
End screen: Thầy Tâm with a speech bubble, stars, time and misses, confetti on three stars, the same words in another game.
All game buttons: touch-action manipulation (no double-tap zoom on an iPhone), no text selection, no grey tap flash.
Six games now: match, flash, unj, find, gap, listen. Test: src/tests/t60.py plays every one to the end.
Checked at phone size (393 px, touch) in the lab browser for anything running off the screen: games, listening corner, sound
boards, a scene check, the builder, the story reader. Not checked: a real iPhone, sound.

VERSION 68 — hide the story text, scenes that show what people are doing, pictures that match (Ben, from his iPhone: "hide the
text if you want for listening"; "what is grandma doing? But she's not doing anything"; in the check "it showed the name and
below same"; on Home "need more continuity with the images so everyone matches")
Stories (z61Read): a chip "Ẩn chữ · hide text" next to English and Slow. It blurs the story (class z68blind), hides the English,
turns off word taps and the English chip; play still works and the lit sentence is a little clearer. The choice is kept while
the app is open (Z68.blind), so the next chapter opens hidden too. It is not saved after a reload.
Scenes (z63Svg, not the small thumbnails): every person has a thought bubble by the head with the sign for what they are doing
(the same sign as on the action cards: book, TV, pencil, pot …). In the check, the person being asked about stands in a yellow
light, everyone else fades, and their bubble pulses (mark() adds .asking to the picture and .ask to the bubble).
Check answers: the buttons are words only now. Before, each "who is this?" button carried the person's face and each "what is …
doing?" button carried the action sign, so the picture gave the answer away. After a right "who" answer the name tag appears.
Games with a scene's words: each word in a scene set carries its own picture (pic: the scene person's face, or the action sign).
z60Play puts them in Z60.pix; z60Has and z60Pic use them first. Lesson sets are untouched and keep their own drawings.
Home hub: all six tiles have a drawing in the same cartoon style as the scenes (Z68ART, built from z63Person plus one prop:
a speech bubble with Â, word blocks, a star and a tick, a book, headphones and notes). z59Hub is wrapped to put them in; the old
line icons (Z59IC) are still there underneath if a drawing fails.
Tests: src/tests/t68.py (new). t60 and t61 still pass (t61's "English" click now finds the chip by name, because "hide text" is
the first chip). Looked at by eye in the lab browser at phone size: hub, all nine scenes, the three check questions, four games,
the story hidden and shown. Not checked: a real iPhone, sound. The guide pictures (img/guide) are older than this look.

VERSION 69 — art lift, pass 1 (Ben, 17 Nov: "go through the whole app and take the level of the graphics and pictures up a
whole 2-3 levels. Feels cheap. Look at the Viet app I showed you.")
The reference is the kids' Vietnamese alphabet app he linked in the "new look" chat. It could not be opened this time (the page
needed an approval and Ben was away), so this pass is from general knowledge of that glossy, shaded cartoon style.
People (z63Person, same "look" data, same size and anchors): light from the top left and shade on the right: bigger eyes with
whites, iris and two glints; eyelids and fuller brows; a smile with teeth for everyone except the grandparents; cheeks, ear and
jaw shade; a shadow under the fringe and under the chin; shine and shade on hair, hats, coats, ties and aprons; a neckline with
trim. No SVG gradients on purpose (they depend on ids, and an id inside a hidden page stops working in some browsers).
Because every screen uses z63Person, this changes Home tiles, scenes, scene games and the sentence builder at once.
Home tiles: light-to-shade colour, a gloss on the top half, a soft coloured shadow underneath, drawings 112 px wide.
Page: a soft blue glow at the top instead of flat grey; deeper shadows on panels, the scene picture, answer buttons and game
picture tiles. All in the bright look only.
NOT done in this pass (still the older style): Thầy Tâm on the Home welcome (outlined, a different hand), the ~100 word-card
drawings used in lesson games and cards (Z12.art), scene furniture and rooms, the line icons, the guide pictures.
Honest limit: code-drawn pictures can go up about one level per pass. The level of that app (painted artwork) needs real
illustration files: generated or bought, then placed in img/. That is a decision for Ben.
Tests: t68, t60, t61 pass. Looked at by eye at phone size. Not checked: a real iPhone.

VERSION 70 — one picture set through the whole app, the sound test fixed, the teacher page follows (Ben, 18 Nov: "I would like
everything reworked so it all goes. The alphabet section when you go to the test section is wrong. The teacher app should carry
through with the student app. Under the sounds section some have pictures and some don't. The photos all still need to be
updated to better higher level graphics." and "if you can find photos online go ahead and create your own new ones")
Pictures: the word pictures are now Microsoft's Fluent Emoji, 3D style (open licence, MIT: img/p/LICENSE.txt). They are real
illustration files, which is what version 69's notes said the next level needed.
  src/art/pics_map.txt   one line per word:  Vietnamese word | picture name.  Lines starting with "=" are menu-box titles.
  src/art/pics.py        python3 src/art/pics.py <checkout of github.com/microsoft/fluentui-emoji> .
                         writes img/p/<name>.webp (160 px, 579 files, 2.6 MB) and data/pics.json {map, emo, tile}.
                         map = word → picture, emo = emoji → picture (older decks mark cards with an emoji), tile = menu title → picture.
  block 70 in v7.js      z70Img(vi) gives the picture; z12Pic and z60Has are wrapped, so cards, units, games, sounds, scenes and
                         the builder all changed at once. People words (anh, chị, mẹ, bác sĩ … 43 of them, Z70L) are drawn with our
                         own cartoon people (z63Person) so they match the scenes. A word with no new picture keeps its old drawing.
                         z70Deco puts a picture on every menu box (.gpic / .settile): by emoji, by title, or by a pictured word in
                         the title; "Nền tảng N" boxes use a word from that unit. It runs after any page change (MutationObserver).
Coverage, measured: core course words 707 of 878 (1 old drawing, 170 none: grammar words with nothing to draw);
flashcard decks 1,040 of 1,739; every word on the sound boards; every menu box on Practice, Cards, Questions, Sound lessons, More.
Sounds: data/sounds.json v2. Each letter's example word now shows that letter clearly (a→lá, â→chân, e→xe, ê→ghế, g→gà, i→đi,
l→lửa, u→thu, x→xoài, y→ly) and letters carry v:1 for vowels. THE TEST WAS WRONG: it played the example word and offered letters
that were all inside that word, so several answers were right. Now the question says what to listen for ("Which letter does this
word start with?", "Which vowel is in this word?", "Which letters does this word start with?", "Which tone?", "Which sound is in
this word?"), wrong choices are never in the word (checked with the tone marks stripped), and the right answer shows the word,
its picture and its meaning before the next question. The first question plays inside the tap, for iPhone.
Recording list (data/voice-lines.json): rebuilt. Same 5,196 lines, same ids, same order; only the English hint on nine letter
lines changed ("as in lá"). Nothing already recorded is affected.
Teacher page (teacher.html): same bright look and font as the student app, and a new panel "Luyện tập · practice on their Home
page" (x70) on each student: games played and best scores, letters heard and sound-test scores, scenes checked, sentences built.
It reads what the student app already saves (S.set.g60, s62, s63, b64). Nothing new is stored on the server.
Tests: src/tests/t70.py (new). t61's sound test waits longer because the answer card stays up.
NOT done: Thầy Tâm on the Home welcome is still the older outlined drawing; scene rooms and furniture are still code-drawn;
the old Today header (skyline) is unchanged; guide pictures (img/guide) are older than this look; about 170 core words and 700
flashcard words have no picture. Not checked: a real iPhone, sound. New Vietnamese (the five test questions) is unchecked.

VERSION 71 — the rest of the list (Ben, 18 Nov: "Do every update beside the Google sign in")
This closes the "NOT done" list of version 70. Google sign-in is still not built (Ben's call, and it needs a client ID only he can make).
Thầy Tâm: the older outlined drawing is gone. z71Tam(wave) builds him from z63Person (look Z71T: short hair, navy shirt) plus a collar
and buttons (z71Shirt) and a waving arm (z71Arm). z59Tam (Home welcome, game mascot) and Z21TA (the round avatar on teacher notes)
both use it now.
Today header: in the bright look the old night skyline is replaced by z71Hdr: a daytime Saigon street in the same shaded style
(lotus-bud tower, tall stepped tower, the old yellow hall with its clock, trees, bunting, a scooter that drives past, Thầy Tâm waving).
z19Apply is wrapped; the picture carries data-k="bright71". The old looks (night, dusk, classic) keep their own headers.
Scene rooms and furniture: z63Bg and z63Fg are wrapped. Each of the nine rooms gets wall light, a skirting board, the wall's shadow and
boards on the floor (z71Room), window glare, lamps with a glow, plants, curtains, wall panels; furniture gets a shine on the top edge,
the top's shadow on its front, grain and an end in shade (z71Top), cushions, steam, ground shadows. The old drawing is still underneath,
so positions and tap areas are unchanged. Translucent shapes only, no gradients (same reason as version 69).
Word pictures: src/art/pics_map.txt now covers every core word (869) and every flashcard (1,739). Grammar and idea words get a sign that
hints at the meaning (vẫn → hourglass, nên → thumbs up, so với → scales). These hints are Claude's choices, not checked by a speaker.
722 picture files, 3.3 MB. ổng, bả and bạn trai are drawn as our own people.
Guide: all 14 pictures retaken in the new look by src/tests/guide_shots.py, plus a new one (s-hub.jpg). data/guide.json: new section
"Home: the six big boxes"; the lesson page is now called the Today page everywhere (it used to be called Home); the teacher guide
mentions the practice panel.
Tests: src/tests/t71.py (new).
NOT done: Google sign-in. More scenes (café, apartment, post office, daily services), an animals board, builder stages 4-5. A real
iPhone and sound are still unchecked. Thầy Tâm has not checked the Vietnamese written since version 59.

VERSION 72 — five more scenes (Ben, 18 Nov: "Keep going on the scenes")
New scenes, 14 in all now: Quán cà phê (caf), Chung cư (apt), Bưu điện (pos), Tiệm cắt tóc (sal), Chợ (mkt). Three people each, five or
six actions, the same Explore / Check / Sentences tabs and the same game word sets as the first nine.
Data: data/scenes.json (v 2). Words are Claude's, in Saigon usage where there is a choice (kêu món, tính tiền, trái cây); NOT from
Thầy Tâm's sheets and not checked by a speaker.
Drawing: block 72 in src/v7/v7.js. Z72.bg.<room>() and Z72.fg.<room>.mid/top(); z63Bg and z63Fg are wrapped to use them. The rooms are
drawn in the shaded style and the things in them (cups, parcels, fruit, fish, scissors, scooter) are pictures from the picture set
(z72P → img/p). Those pictures ignore taps (pointer-events none) so a tap on a parcel reaches the person holding it.
New line signs for the action bubbles are added to Z63IC (chat, door, wave, broom, mail, stamp, truck, scis, mirror, wash, razor,
brush, fruit, tag, scale, basket, pour). Action words and room things are listed in src/art/pics_map.txt ("version 72"; the "=prop"
lines are room things, not words).
Recording list: five new parts (sc_caf, sc_apt, sc_pos, sc_sal, sc_mkt), 60 lines; 5,256 lines in all. No old part changed.
Teacher page: knows the five new scene names; "scenes checked" counts out of 14.
Tests: src/tests/t72.py (new).
NOT done: an animals board, builder stages 4-5, Google sign-in. Not checked: a real iPhone, sound.

VERSION 73 — the sentence builder finished, and the animals board (Ben, 18 Nov: "Keep going update everything just not Google login")
Sentence builder: stages 4 and 5 are built, so there are 15 patterns in 5 stages (Ben's target: 2-3 at first, 10-15 by the end of
level one).
  Stage 4 · Bây giờ là mấy giờ? · Hôm nay là ngày mấy? · Hôm nay là thứ mấy?   (time, dates, days)
  Stage 5 · Cái này bao nhiêu tiền? · Món này tên là gì? · Anh bao nhiêu tuổi?  (prices, dishes, age)
Each has the same three forms (answer, question, "… phải không?"). Stage 4 opens after 10 sentences in stage 3, stage 5 after 10 in
stage 4 (z64Open, unchanged), or with "Open it now". Prices are said the Saigon way (hai chục ngàn, một trăm ngàn).
Code: z64Data and z64Structs are wrapped in block 73; z64Build was edited in place (built up to 5, the stage labels, the unlock hint).
Data: data/scenes.json (v 3) → build.times, dayn, months, wdays, whens, prices, dishes, ages.
Animals: Cảnh menu → "Con vật" (last tile). z73Zoo(): a farm picture with 16 animals from the picture set. Explore: tap an animal →
the word (con chó), "Đây là con gì?", "Đây là con chó.". Check: ten questions of two kinds (see the animal and choose the word; hear
the word and tap the animal). Saved as S.set.s63.ani {seen, best, n}, so the teacher page lists it with the scenes ("Con vật ·
animals"). The same 16 words are a word set in Games (id Sani). Data: build.zoo. "cọp" is taught, with "hổ" shown as northern.
Recording list: two new parts, sc_zc (103 lines) and sc_ani (24 lines); 5,383 lines in all. No old part changed.
Tests: src/tests/t73.py (new).
All new Vietnamese here is Claude's and unchecked. NOT done: Google sign-in. Not checked: a real iPhone, sound.
Known: "bàn" (table) shows a computer-desk picture because the picture set has no table.

VERSION 74 — thinking over tapping, more review, Saigon in real life, a cleaner way in (Ben, 18 Nov, after a video he sent:
"Language Apps Reviewed by a Linguist — What Actually Works" by Saniiat. Her points: single words out of context do not stick; you
remember what you had to think about, find yourself and say; apps rarely bring old words back in new sentences; collect your own
words; an app is the extra tool, the teacher is the main thing.)
Ben's answers: (1) the picture hint is a switch you can flip both ways; (2) goes with 1; (3) own sentence: built as OPTIONAL, it
never blocks; (4) save words everywhere; (5) "more quizzes and reviews back of what we learned"; (6) more Saigon material now,
teacher talks later; (8) keep it clean and simple without taking things away, and never make people dig. Also: "make sure there
are ways to add vocab of the learner … words added by students" can go to the teacher.
What was built (block 74 in src/v7/v7.js):
  Games: "Gợi ý · what the answers show" on the games menu: pictures + English (as before) / English only / pictures only.
    S.set.help74. z60Has and z60Shell are wrapped; pictures-only is a CSS class (z74pic) on the game sheet.
  Save to my cards: z74Save / z74SaveBtn / z74SaveList. In every scene (a fold-out list under the picture), the animals board, the
    builder ("+ Save this sentence"), the end of a game (words of that set that are not cards yet) and each Saigon item. They go
    into S.set.myc13, the same list as "Từ của tôi · my own words", so they become spaced cards at once.
  Own sentence: z74Own(from, hint, skip) → S.set.own74 [{t, vi, from}]. Under scenes (not on the Check tab), in the builder, at the
    end of the review (with "skip") and on each Saigon board. "Câu của tôi" in Find anything lists them.
  Review: z74Review(). 12 questions from everything learned so far (finished units, scenes opened, animals, own words, Saigon words
    heard), older and missed words first. Four kinds: hear → meaning, English or picture → Vietnamese, the missing word in an old
    sentence, put an old sentence in order. S.set.rv74 {n, best, last, t, miss}. Home marks it "due" after 6 days.
  Saigon: z74Saigon(). data/saigon.json: four boards (signs, on the menu, places in the city, the Saigon way), 60 items, each with
    a note, a sentence, a save button. Signs are drawn as sign plates. Each board is also a word set in Games (ids Gsign, Gmenu,
    Gplace, Gway). S.set.sg74.seen. Facts checked on the web on 18 Nov 2026: the post office dates (1886-1891), Landmark 81 (461 m,
    tallest in Vietnam), Dinh Độc Lập / Dinh Thống Nhất, official signs say "Cấm đỗ xe" while Saigon says "đậu xe", bắp / ngô.
    Everything else is general knowledge. None of it is checked by a speaker.
  Home: the three small buttons under the lesson are now one row of five: Ôn tập (review), Sài Gòn, Thẻ (cards), + Từ (add my own
    word, opens the existing z13AddWord), Tất cả (find anything).
  Find anything: z74Find(). Every part of the app in five groups with a search box (it ignores tone marks). Older tools are in a
    closed fold at the end. The More page has the same search box on top; its old tiles are still there. Nothing was removed.
Teacher page: new panel x74 on each student: review rounds and last score, words they keep missing, their own sentences, the words
they added themselves, Saigon words heard.
Recording list: new part sc_sg (71 lines); 5,454 lines in all. No old part changed.
Tests: src/tests/t74.py (new).
IDEAS, not built (Ben: "add to ideas"):
  - Teacher talks: short real clips of Thầy Tâm speaking naturally, with a tap-a-word transcript.
  - Real menus, signs and photos from Saigon (needs photos Ben or Thầy Tâm take; not from books or sites).
  - Count real progress: things said out loud and checked by the teacher, instead of taps and stars.
  - Record the own sentence as audio and send it with the text.
NOT done: Google sign-in. Not checked: a real iPhone, sound.

VERSION 75 — real photos on the Saigon boards, first three (Ben, 18 Nov: "Go ahead with the real Saigon signs and photos if you can")
What is built: any item in data/saigon.json can carry a 7th field {f, by, lic}: a photo's file name on Wikimedia Commons, its author
and its licence. z75Photo shows it when the item is opened, with "real photo: author · licence · Wikimedia Commons" under it as a
link to the photo's page; z75Credits lists them at the bottom of the board; rows with a photo carry a small camera.
The photo is LOADED FROM Wikimedia Commons (Special:FilePath/<name>?width=960), not copied into the app. Reason: the build machine
cannot reach photo sites, so the files could not be downloaded and checked here. If a photo does not load, its block removes itself.
Photos so far (licences read on each photo's Commons page, 18 Nov 2026):
  Chợ Bến Thành      ← "Ben Thanh Market (36350099003).jpg", Terrazzo, CC BY 2.0
  Nhà thờ Đức Bà     ← "Saigon Notre-Dame Cathedral (14056336858).jpg", son do (DoSon Photography), CC BY 2.0
  Bưu điện Thành phố ← "Saigon Central Post Office.JPG", Prenn, CC BY-SA 3.0 (the inside of the building)
To add one: find a photo on commons.wikimedia.org with a CC BY, CC BY-SA or public-domain licence, and add {f, by, lic} to the item.
NOT done: photos of real signs and menus. Free photo libraries have few good ones; the best are photos Ben or Thầy Tâm take on the
street. Those would be copied into the app (img/sg/) and need no credit line.
Tests: src/tests/t75.py (new). It checks the address, the credit and the fallback. It cannot check that the photos display, because
the lab has no route to Wikimedia: that needs a look on a real phone.

VERSION 76 — offline: the practice parts work with no internet (Ben, 18 Nov: "If I was on the plane no Wi-Fi could I use this app?"
then "I just want a version where I can play the games, maybe do the writing drills … I don't need every function offline. Build
what would work for me and then the rest can be used when it connects again.")
Before this the app needed the internet to open. Now:
  sw.js (site root)        a service worker. It keeps the app page, lesson data, pictures, fonts and the sound bundles on the device.
                           App page and .json data: internet first (3.5 s / 2.5 s), the saved copy if there is no answer, so an
                           online visit always gets the newest app. Pictures, sounds, fonts: the saved copy first.
                           It never handles /api/ (sync, recordings, AI chat) or teacher.html / record.html / snap.html / words.html.
  data/offline.json        the list of files to keep: 759 files (6.3 MB) + 27 sound bundles (32.8 MB).
                           Made by:  python3 src/tools/offline_list.py .     RUN IT AGAIN after adding pictures or data files.
  block 76 in v7.js        registers sw.js; 2.5 s after an online start it sends the list to sw.js (files already kept are skipped);
                           S.set.off76 {t, n, fail, v}. A chip under the Home row shows the state ("saved for offline" / "saving…" /
                           "offline now"). A yellow bar shows at the top when the phone is offline. z76Sheet() (Home chip, or Find
                           anything → Ngoại tuyến) explains what works offline and what waits, with a "save now" button.
  manifest.webmanifest, img/icon-180/192/512.png   so the app can sit on the Home Screen with its own icon (added to the page by
                           script, not in the HTML head, because the build takes the head from the last commit).
  src/tools/build.sh       now also copies sw.js and the manifest to the test site.
Works offline: games, cards, review, scenes and animals, the builder, letters and sounds, stories, the writing drill, the Saigon
boards, adding own words and sentences. Recorded voices come from the saved bundles; a word with no recording uses the phone's own
Vietnamese voice (that depends on the phone having one).
Waits for the internet: sending recordings, AI chat, new lessons and notes from the teacher, sync between devices, the real photos.
What is done offline is in localStorage as always and goes up at the next online visit.
Switch it off: open the site with ?nosw=1 (unregisters sw.js and clears the saved copy).
Tests: src/tests/t76.py (new): opens online, waits for the save, cuts the internet, reloads, plays a pair in Match up, opens the
writing drill, the review and a scene, checks pictures and a sound bundle come from the saved copy, goes back online, and checks the
switch-off address. NOT checked: a real iPhone, airplane mode on a real phone, Safari's own storage rules (Safari can clear a site's
saved copy after some weeks without a visit; adding the app to the Home Screen avoids most of that).

VERSION 77 — more movement, sharper pictures, drawn Saigon places (Ben, 18 Nov: "add more animation … upgrade the photos and movements to
up level the app". Asked what he meant, he chose: movement everywhere in chunks; pictures that move; better picture quality; better
cartoons; and for the Saigon photos "just make cartoon or drawing versions".)
MOVEMENT (block 77 in v7.css, all inside @media (prefers-reduced-motion:no-preference); with "reduce motion" on, nothing here moves)
  Screens glide in (.view → z77view). A sheet slides up (z77sheet). New parts of an open sheet arrive one after another.
  z77Watch (block 77 in v7.js): one MutationObserver on #sheet. It puts .z77in / .z77dl on new parts for under a second (z77Mark), then
    takes them off, so they never fight the game's own pop / shake classes (both are written with :where(), weight zero). If a screen adds
    more than 60 parts in a second it stops for 2 s. A button that gains the class "ok" gets a sparkle (z77Burst). It only adds classes.
  Pictures (.z70i): pop in; float on the flash card, the animals card and the Saigon tiles; squish when tapped (z77Tap → .z77tap);
    jump when the answer is right. Buttons press down; on a laptop tiles lift under the mouse. Home: the bars fill, the ring pops.
PICTURES
  src/art/pics.py now writes 256 px (was 160): the full size of the Fluent 3D set. All 736 remade. Same file names, data/pics.json unchanged.
  New: a name written  custom:<name>  in pics_map.txt uses our own drawing src/art/custom/<name>.png → img/p/x-<name>.webp.
  First one: bàn (table) → custom:table (src/art/custom/table.svg + .png). The computer-desk picture is no longer used for bàn.
  To run pics.py the checkout needs the metadata files:  git -C <checkout> sparse-checkout set --no-cone /LICENSE '/assets/*/metadata.json'
    first, or the emoji pass finds nothing and deletes about 95 pictures (it happened here once; "emoji 0" in its output is the sign).
  z77Pics: a phone that saved the old small pictures keeps them (pictures are "saved copy first"), so once per device, when online, the
    app deletes img/p/* from the saved copy and saves again. Marker: localStorage btv_pic77 (not in S, so it does not sync between devices).
DRAWN SAIGON PLACES
  src/art/sg.py → data/sgart.json: 12 drawings (320×200 SVG), one for every item on the Places board. Drawn by Claude from general
  knowledge of each place; not traced from a photo; NOT checked by anyone who knows the buildings. Parts move (riders, flag, clock,
  lanterns, boat, plane, neon) through classes z77cl/fl/rd/bt/bk/pl/sw/ln/wv/ck/ft/nt/wk/bd/sn in v7.css.
  z77SgDeco (wraps z74Saigon): each row shows a small still of its drawing; the open item shows the moving drawing. The three real
  photos (v75) are no longer loaded into the page: their credit line stays as a link to the photo's page, and the credits fold stays.
  To add a drawing: add a block to sg.py with the item's exact Vietnamese name, run  python3 src/art/sg.py .  then offline_list.py.
NOT done in 77: the people cartoons (Ben, Thầy Tâm, scene people) were not redrawn. They already blink, breathe, wave and hop; a real
  redraw is its own job and needs Ben to say what look he wants. No change to teacher.html, sw.js, sounds or any lesson content.
Offline list: 761 files (7.0 MB, was 6.3) + 27 sound bundles.
Tests: src/tests/t77.py (new) runs everything twice: normal, and with "reduce motion" on. t60 t61 t68 t70–t76 run again, all as before
  (t68 "word tap while hidden opens popup: False" was already so in v76). NOT checked: a real phone, how smooth it feels on an older
  phone, Safari, the one-time picture refresh on a phone that already saved v76.

VERSION 78 — the people redrawn in one style (Ben, 18 Nov: shown a sample of a flat style A and a more detailed style B, he chose B; then
"Tam: make a bit more Vietnamese in look, and me just a little bit older", sent a photo of himself, "close enough and blue [eyes]. Yes run
them through the whole app so it all feels the same".)
ONE FUNCTION DRAWS EVERYONE: z63Person(look, tall). Scene people (40 in data/scenes.json), family pictures on cards (Z70L), the Home tiles,
Thầy Tâm (Z71T) and now Ben. Block 78 holds a SECOND  function z63Person  declaration. In one script the last declaration of a name wins
from the start, so everything built while the app loads (tile art, the teacher badge Z21TA) uses the new one. The old one is still in
block 63/69, unused. To change how people look, edit the one in block 78.
  Kept: size, position, every look option (hair short/short2/long/pony/bun/grey/kid, shirt, glasses, must, coat, tie, apron, hats), the blink
  and breathing classes. Changed: a jaw instead of a round face, smaller almond eyes with a lid line, shaped brows, a nose, a new smile,
  hair texture, softer cheeks, slightly warmer default skin. No gradients and no ids (a person can be drawn many times on a page).
  New look options: hair 'fade' / 'quiff', hl, hd, sh, eye, brow, beard (a colour), lines.
Thầy Tâm: set inside z63Person (when the look is Z71T): black fade haircut, warmer skin, navy shirt. z71Arm's skin colour was edited in
  place to match (#EDC69A). Drawn from Ben's description, NOT from a photo of him.
Ben: Z78B + z78Ben() + z78BenEl(), from the photo Ben sent: short dark-blond hair lifted at the front, short beard, blue eyes, black button
  shirt, a few light lines. He was not on any screen before (the old full-body Ben from src/art/ben.py is in scene art that no longer
  shows). Now he stands beside Thầy Tâm on the end-of-round screen (z60Mascot wrapped), a little taller. That is the only place so far.
The samples shown in the chat were bigger waist-up portraits with gradients; the app version is the same look fitted to the existing
  small figures, so it is simpler than the sample.
NOT done: the two children ("kid" hair) use the same adult face. No change to the scene backgrounds, teacher.html, or any words.
Tests: src/tests/t78.py (new). t60 t61 t68 t70–t77 run again, same results as v77. NOT checked: a real phone; Thầy Tâm has not seen his cartoon.

VERSION 79 — recordings carry over; the recording page puts the most useful lines first (Ben, 18 Nov: "make those shared if they are
capital or not capital", "move up the things that help the most. However still let them choose if they want to do something else. Also when
something finished drop it to the bottom and move up unfinished ones".)
HOW IT ALREADY WORKED (found, not changed): make_lines.py never lists the same words twice, and the app finds a recording by its words, not
  by the screen. So one recording of a line already played everywhere that line appears. The 5,454 lines are 5,454 different lines:
  2,205 of 1 to 3 syllables (words, short phrases) and 3,249 sentences.
SAME WORDS = ONE RECORDING, WHATEVER THE CAPITALS OR PUNCTUATION
  29 groups of lines (30 extra lines) differed only by punctuation or a capital ("năm chục ngàn" / "Năm chục ngàn.").
  record.html: K() now also drops . , ! ? … ; : quotes, brackets and dashes, and squeezes spaces. A speaker is not asked for a twin.
  App: block 79 in v7.js wraps clipFor. Exact text first, as before; then the same words by z79K (same rule). Tone marks still count.
  data/voice-lines.json and the line ids are NOT changed (recordings are stored by id; removing a line would shift the ids after it).
  So the counts on the pages still say 5,454 lines; a twin simply shows as recorded when its partner is.
RECORDING ORDER (record.html, build())
  Each part is split in two: lines of 1 to 3 syllables, then sentences. All the word parts come first (157 parts), then all the sentence
  parts (180). Inside each group the order from make_lines.py is kept. Two headings on the page: "1 · words and short phrases", "2 · sentences".
  Part names for the server changed: <part>_w<n> and <part>_s<n> (was <part> or <part>_<n>). Only the "someone else is on this one" note
  used them, and those notes run out after 50 minutes. A link with &part=ab now opens the first unfinished part that starts with ab.
  Unchanged: the speaker can still tap any part; finished parts leave the list and sit at the bottom behind "show finished parts";
  opening a part starts on its first unrecorded line; the short / medium / long filter.
The Vietnamese labels added on the page ("từ ngắn", "câu", the help line) are by Claude and not checked by a speaker.
Tests: t60 t61 t68 t70–t76 and t78 run again, same results as v78; t77 was NOT run again this time (it is slow and touches nothing changed here).
  src/tests/t79.py (new; it fakes the server answers and adds a look-inside line to the page while testing, the real file is not
  changed). NOT checked: a real recording saved from a phone with the new part names; the real server; the teacher page's line counts.

VERSION 80 — simpler Home, tap any word, handbook (Ben, 18 Nov, after comparing with Lingora: "I don't want to just copy it. Take what they
do good and beat it… tap anywhere for words, clean up all the other stuff, make ours more simple. But keep the fun stuff we have and the
drill downs. Go ahead with your suggestions.")
HOME (z59Hub wrapped in block 80; #z-hub gets class z80). Order now: welcome · TODAY card · practice rooms · tools. Nothing removed.
  The today card moved above the six rooms. Inside it, z80Path(): "E1 · bài 4 / 6" and one numbered dot per lesson of the level
  (green tick = done, blue = now, faded = not open yet). A dot opens that lesson (z53Lesson); a closed one opens the course map (z53Road).
  The six rooms are the same buttons, three to a row and smaller. The tools row has a sixth button, Sổ tay · Handbook (two rows of three on a phone).
  "Start today" is unchanged: it still runs the same daily route (the route already mixes the new unit, cards that are due and listening).
TAP ANY WORD (z80Click → z80At → z80Show)
  One click listener on the page. It reads the word under the finger from the text itself (caretPositionFromPoint / caretRangeFromPoint),
  so no screen had to be re-drawn. It does nothing when the tap is on a button, link, input, anything with a pointer cursor, a story
  (stories keep their own popup), or its own card. The stretch of text between separators must look Vietnamese (has a Vietnamese letter,
  or every word in it is a known word), so English lines do not trigger it. The longest known phrase of up to 4 syllables wins
  ("cà phê sữa đá" before "cà phê"). The card: hear it, meaning, "▶ the whole line", "+ Save to my cards". Tapped word is marked yellow
  where the browser supports the Highlight API.
  Meanings come from z80Dict(): story glosses, cards, core-unit words, the extra word levels and the learner's own words (1,846 now).
  A Vietnamese word with no entry still opens the card with "no note for this word yet" and the sound.
  Limit: words printed ON buttons (game tiles, answers) are not tappable for meaning; that is on purpose.
HANDBOOK (z80Book): one sheet linking to the tones room, letters, sound lessons, sharp ears, the 15 patterns, the course map, everyday
  questions, Saigon, scenes; then a searchable word list (Vietnamese or English). It only links to rooms that already exist. Also listed in "find anything".
Tests: src/tests/t80.py (new). t71 (Home), t74 (tools row) and t61 (stories) run again. The other older tests were NOT run again this time.
NOT checked: a real phone (word tap depends on the browser finding the word under the finger; Safari on iPhone is the one to try first).

VERSION 81 — lesson quiz that matches the teacher's course (Ben, 18 Nov: "the quizzes should match with the course which the teacher set".
Also decided in the same message: cards are fine as they are; the course already has a road map the teacher can change; keep the fun
practice; the teacher's after-lesson follow-up waits until Ben has talked with Thầy Tâm; the AI talk partner only if it can be good.)
Every lesson page (z53Parts) has one more row: "Kiểm tra · Lesson quiz" (Z53.P.quiz, row added by z81Row).
  z81Pool(L): only things from that lesson: words and example sentences of the structures the learner has finished in it, plus the lines of
  the teacher's dialogues for that lesson (3 to 8 words). Built when the quiz opens, so if the teacher changes the lesson the quiz follows.
  z81Quiz(L): runs z74Review on that set: 10 questions, the same four kinds (hear, pick, missing word, put in order).
  z74Review(o) was edited in place to take {pool,R,title,n,done,back}. Called with nothing it is the review quiz exactly as before.
  Score per lesson: S.set.ls53[lessonId].qz = {n,best,last,t,miss}; the row shows the last score and "today". The review quiz record
  (S.set.rv74) is not touched by a lesson quiz. The row has no button until one structure of the lesson is done.
  The teacher page cannot hide this row yet (its hide list comes from data/plan.json "parts"; quiz is not in that list).
Tests: src/tests/t81.py (new), t74 (review quiz) run again. Others not re-run. NOT checked: a real phone.

VERSION 82 — cards tidied (Ben, 18 Nov: asked whether the cards are good enough; told "yes, three small fixes"; "Yes fix those things".
Also decided: no AI speech build-out for now, he will use ChatGPT for free conversation.)
1 · One Speed button. z82Speed(body) folds the five speed buttons of a card session behind "Speed: Slow ▾". Tap to open, pick, it folds again.
    Only in card sessions (fcSession). Other screens that show the speed row are unchanged.
2 · Two answer buttons. In fcSession the answer row is now "Again" and "Got it" ("Got it" = the old "Good"). A link under it, "More choices ·
    Hard / Easy", switches to the four Anki buttons and back; the choice is kept in S.set.fcg4. Keys 1 to 4 still work.
3 · New cards follow the lesson. fcFresh is wrapped: (1) cards of the lesson the learner is on, oldest structure first, (2) the everyday
    questions, (3) earlier lessons, (4) the topic levels. Only the order changed: which cards are open, the daily limit and the review
    schedule are the same. The Cards page says which lesson comes first (.z82note).
Tests: src/tests/t82.py (new). Older tests not re-run for this change. NOT checked: a real phone.

VERSION 83 (18 Nov 2026) - clearer game hints, Home back to rooms first, new welcome picture
- GAME HINTS: inside games a picture is only shown when it clearly shows the word (rain, sleep, coffee, dog).
  If the picture is a face, a hand, an arrow, a sign, or its keywords do not match the word's meaning,
  the game shows the English meaning instead. Rule lives in z83Vague (block 83). Data: pics.json now also
  has "vague", "sym" and "kw" (made by src/art/pics.py). About 330 words keep a picture, about 1,125 show English.
  Cards and word lists outside games are unchanged.
- HOME: rooms on top again, lesson card second. Path dots and Handbook stay. (z59Hub wrapper in block 83.)
- WELCOME PICTURE: the old teacher + Ben drawing (Z21AL) is redrawn with the new style-B Thay Tam and Ben.
- GUIDE: 9 of the 15 "how it works" screenshots re-made (img/guide) so they show the new look.
- FIX: the "inside a game" marker is cleared when a game closes (z83Clr).
- TESTED: src/tests/t83.py on the phone-size test browser, no errors. NOT tested: a real phone.
- No new Vietnamese written in this version.

VERSION 84 (18 Nov 2026) - our own drawings for words, and every game picture checked by eye
- 50 OWN DRAWINGS (src/art/words.py makes src/art/custom/w-*.svg + .png) cover 88 words an emoji could not show:
  eat, drink, go, want, like, understand, happy, hungry, more than, help, remember, late, friend, near, far, speak, ask,
  listen, tired, wait, buy, no, think, look, arrive, up, down, on, under, in, outside, many, few, they, family, I, alone,
  hand over, hold, strong, fall over, meet, hey, push, pull, lift, drop, queue, meeting, not understand.
  Wired in at the end of src/art/pics_map.txt (word | custom:w-name).
- CHECKED LIST: src/art/pics_ok.txt = 369 words whose existing picture was looked at and clearly shows the word.
  pics.py writes it to pics.json as "ok"; z83Vague lets those through.
- Result for the 1,456 game words: 781 show a picture (88 of them our own drawing), 675 show the English meaning.
  The 675 are grammar words and ideas with no clear picture yet. More drawings can be added in batches the same way.
- TO ADD A DRAWING: add X('name','word','meaning', ...) in words.py, run it, render the png, add a line to pics_map.txt, run pics.py.
- TESTED: src/tests/t84.py (drawings load, show in a game, no errors). NOT tested: a real phone.
- No new Vietnamese written.

VERSION 85 (18 Nov 2026) - batch 3 of our own drawings
- Redrew three weak ones: khong (arms crossed), hon (small pile vs big pile of apples), toi (glow moved behind the face).
- 42 new drawings: always / usually / sometimes / never (a week of ticks), agree, chat, forget, ready, clean, price, cheap,
  expensive, sell, choose, start, finished, short, weak, left, right, straight, middle, next to, in front, behind, opposite,
  upstairs, downstairs, go in, go out, all, a few, alike, different, dream, full, head, belly, pillow, fridge, broken, spill.
- More words share earlier drawings (biet -> hieu, cung nhau -> ban, ke -> noi ...).
- Now: 92 drawings cover 168 words. Of 1,456 game words 866 show a picture, 590 show English.
- Drawn but left out as not clear enough: chia doi, vai (shoulder).
- TESTED: src/tests/t84.py, no errors. NOT tested: a real phone.

VERSION 86-87 (18 Nov 2026) - full picture audit finished, and the drawings now use the Home screen people
- PEOPLE: Ben asked why the word drawings did not feel like the Home screen. They now use the same people
  (exported from the app's z63Person into src/art/people.json; words.py bust() and mini() place them, add arms, legs and moods).
- BATCH 4 and 5: 67 more drawings (we, this, that, who, what, how many, when, OK, wrong, more, yesterday / now / later,
  on time, follow, take, put, swap, explain, easy, hard, beautiful, short, thin, new, old, lose, around, face, throat, live,
  most, open, close, jump, fish sauce, soy sauce, pepper, tofu, rolls, nine, five, double, split, missing, enough, wide,
  tight, deep, ugly, cross, turn, turn back, nobody, sale, all gone, board, Vietnamese, translate, stove, towel, iron,
  pool, pavement, roundabout, T-junction, neck).
- AUDIT: every one of the 1,456 game words was looked at.
  src/art/pics_ok.txt = pictures kept. src/art/pics_no.txt = pictures turned down (15). pics.json has "ok" and "no".
- FINAL COUNT: 159 drawings cover 356 words. 1,092 words show a picture. 364 show the English meaning.
  The 364 are grammar words and ideas (because, but, very, still, should, quality, responsibility ...) that a picture cannot show.
- TESTED: src/tests/t84.py, no errors. NOT tested: a real phone.
- No new Vietnamese written.

VERSION 88 (18 Nov 2026) - first painted-style pictures made with Canva AI
- Ben compared our drawings with a kids' Vietnamese app and wanted that level, for adults. Canva's AI picture maker
  (his Pro account) gives it: people really doing the action.
- 11 pictures in: eat, drink, go, want, like, understand, not understand, happy, hungry, help, late.
  Originals in src/art/canva/. App copies are src/art/custom/c-*.png (256 px, white background removed). Wired at the end of pics_map.txt.
- Same few people every time: the man in the blue polo, the woman in the yellow blouse, the older woman with a bun.
  Canva media ids used as the look reference: man MAHbRDrOe3o, woman MAHbRGOW-9k, older woman MAHbRBFWy5o.
- Ben's brief for the rest: about 80% Vietnamese-looking people, some mix of others; do about 100 at a time; redo the Home tiles too.
- NOTE: the tool only hands back 200 px previews, so pictures are a little soft when shown big. Fine at hint size.
- TESTED: src/tests/t84.py, no errors. NOT tested: a real phone.

VERSION 89 (18 Nov 2026) - 6 more Canva AI pictures (speak, ask, listen, tired, buy, think). 17 in total.
- New helper: src/art/canva_add.py (see its first lines).
- Canva stopped the run with "Your credit usage is cooling down". It limits how many pictures can be made in a short time,
  so 100 at once is not possible. Next ones queued: wait, watch, meet, hand over, push, pull, remember, friend, lift, family.
- TESTED: src/tests/t84.py, no errors. NOT tested: a real phone.

VERSION 90 (18 Nov 2026) - 3 more Canva AI pictures (wait, watch, meet). 20 in total.
- Canva cooled down again after only 3, 45 minutes after the last run. So the real pace is slow: a few pictures per run.
- Still queued: hand over, push, pull, remember, friend, lift, family, hold, arrive, then the rest of the people drawings, then the Home tiles.
- TESTED: src/tests/t84.py, no errors. NOT tested: a real phone.

VERSION 91 (18 Nov 2026) - 2 more Canva AI pictures (hand over, pull). 22 in total.
- Canva pace so far: 17, then 3, then 2 per run with about 50 minutes between. Treat it as roughly 2-3 pictures an hour.
- Still queued: push, remember, friend, lift, family, hold, arrive, then the rest of the people drawings, then the Home tiles.
- TESTED: src/tests/t84.py, no errors. NOT tested: a real phone.

VERSION 92 (19 Nov 2026) - 1 more Canva AI picture (push). 23 in total.
- Canva let only 1 through after a 100 minute rest. The limit looks like a slow trickle, about 1 an hour, after the first 17.
- Still queued: remember, friend, lift, family, hold, arrive, then the rest of the people drawings, then the Home tiles.
- TESTED: src/tests/t84.py, no errors. NOT tested: a real phone.

VERSION 93 (19 Nov 2026) - 1 more Canva AI picture (remember). 24 in total.
- Canva again let only 1 through. Pace is about 1 an hour through this connection.
- Still queued: friend, lift, family, hold, arrive, then the rest of the people drawings, then the Home tiles.
- TESTED: src/tests/t84.py, no errors. NOT tested: a real phone.

VERSION 94 (19 Nov 2026) - picture sheets from ChatGPT (new, faster way). 33 painted pictures in total.
- Canva's connection only trickles about 1 picture an hour, so Ben asked for another way.
- NEW WAY: Ben makes one 3x3 sheet (9 scenes) in ChatGPT with our prompt and the "eat" picture as the look, sends it in the chat,
  and src/art/sheet_add.py cuts it into 9 pictures (keeps the painted background, rounds the corners).
- Sheet 1 in: friend, lift, family, hold, arrive, sell, choose, explain, follow.
- Ben likes the painted backgrounds better than plain white. So new sheets keep backgrounds, and the 24 white-background
  Canva pictures should be redone with backgrounds on later sheets.
- The hourly Canva runs are stopped (no need to spend his Canva allowance).
- TESTED: src/tests/t84.py, no errors. NOT tested: a real phone.

VERSION 95 (19 Nov 2026) - 7 more ChatGPT sheets cut in: 63 pictures. 96 painted pictures in total.
- Sheets A-G: no, me, alone, strong, fall, call, drop, queue, meeting / agree, chat, forget, ready, start, finished, take, put, swap /
  easy, hard, weak, thin, short, cheap, expensive, lose, dream / full, OK, wrong, more, on time, jump, live, go in, go out /
  up, down, on, under, in, outside, near, far, around / in front, behind, next to, middle, opposite, upstairs, downstairs, cross, turn back /
  we, they, this, that, who, what, how many, when, nobody.
- Painted pictures now cover 246 words. Code drawings (words.py) still cover 110 words: 64 drawings, mostly things, food, roads, amounts.
- Still to do on sheets: those 64, then redo the 24 white-background Canva ones with backgrounds, then the 6 Home tiles.
- TESTED: src/tests/t84.py, no errors. NOT tested: a real phone.

VERSION 96 (19 Nov 2026) - 9 more ChatGPT sheets cut in: 81 pictures. All word drawings are now painted.
- Sheets H-M: food and kitchen, roads and directions, amounts, same/different/new/old, body, room/price/shop ideas.
- Sheets N-P: the 24 early white-background Canva pictures redone with backgrounds, plus read, write, run.
- 153 painted pictures now cover 324 words. Only 10 code drawings stay on purpose (35 words): the week-tick calendars
  (always, usually, sometimes, never), yesterday / now / later strips, numbers 5 and 9, the Vietnam flag.
- Of 1,456 game words: 1,092 show a picture, 364 show the English meaning (grammar words).
- Still to do: the 6 Home screen tiles in the same painted quality.
- TESTED: src/tests/t84.py, no errors. NOT tested: a real phone.

VERSION 97 (19 Nov 2026) - gentle motion for the painted word pictures
- Every painted picture (file name x-c-...) pops in, then slowly zooms and drifts, a little differently from picture to picture.
  A tap still gives the jelly bounce. All CSS at the end of v7.css (z97drift). No new files, works offline.
- People who set "reduce motion" on their phone get no movement.
- Ben's plan for the Home screen: richer / rotating art there later; everything else keeps this simple movement.
- TESTED: src/tests/t97.py (painted moves, other pictures unchanged, reduce-motion off) and t84, no errors. NOT tested: a real phone.

VERSION 98 (19 Nov 2026) - richer Home screen and an opening scene
- HOME TILES: each of the 6 room tiles now shows painted art across the top that fades into the tile colour.
  Each tile has 3 pictures and changes to the next every few seconds (one tile at a time), with a slow zoom.
  Pictures: img/home/*.webp (400 px copies of the painted word pictures). Sets are in Z98.art (block 98 in v7.js).
- OPENING SCENE: when the app is opened, five painted cards fan in over a deep blue background with "Chao <name>!" and the app name,
  then it zooms away into Home. About 2.5 seconds, a tap skips it, once per app open, never on the very first set-up,
  and not for people who set "reduce motion".
- Thay Tam's hello card at the top is unchanged. Layout order is unchanged (rooms first).
- LATER: Ben's Home sheet from ChatGPT (teacher + tall student) can replace the hello card art and the opening cards.
- TESTED: src/tests/t98.py (art loads, changes, tiles still open rooms, opening shows once and leaves) and t84/t97. NOT tested: a real phone.
- v98 fix: img/home is now in the offline list, so the Home art and opening scene work with no internet.

VERSION 99 (19 Nov 2026) - the app updates itself, and shows its version number
- Ben opened the app after v98 and still saw the old one (the phone was showing its saved offline copy).
- NEW: Z99V in v7.js is the build number. build.sh writes it to data/ver.json. On opening (and when the app comes back to the front)
  the app asks the server for ver.json; if the server has a higher number it throws away the saved page and reloads once.
- RULE FOR EVERY RELEASE FROM NOW ON: raise Z99V by one before building.
- "Version 99" shows in small grey text at the bottom of Home, so Ben can see which one is running.
- A phone still on an older copy cannot run this check yet. One-time fix: open https://bens-tieng-viet.pages.dev/?nosw=1 once
  (it clears the saved copy), then open the normal link.
- TESTED: src/tests/t99.py (no reload when equal, one reload when newer, no loop) and t98. NOT tested: a real phone.

VERSION 100 (24 Nov 2026) - laptop layout and tidy-ups
- Ben uses the app mostly on his laptop, sometimes on his phone.
- Home on a wide screen (1180 px and up): two columns. Left: Thay Tam's hello and today's lesson card with Start, visible
  without scrolling. Right: the six painted rooms (2 x 3), the tip and the shortcut row. Phone layout unchanged. CSS block v100 at the end of v7.css.
- Shortcut row (Review, Sai Gon, Cards, + Tu, Handbook, Find anything): drawn line icons instead of emoji pictures (Z100I, z100Ico at the end of v7.js).
- Today: the city banner is a 240 px strip on screens 900 px and up (it used to fill the whole laptop screen).
- Sharp ears: no picture hints on the choices. Only some words had one (for example "5" on nam), which gave the answer away.
- build.sh has /home/claude paths; in a fresh clone run patch10.py by hand (see build.sh) and write data/ver.json.
- TESTED: src/tests/t100.py (new) at 1440, 1280 and 390 px, plus t99, t98, t97, t84 again. NOT tested: a real phone or Ben's laptop.
- Ben's picture (Z78B, the cartoon of him on the welcome screen and end-of-game screen): face lines off, beard and hair a touch warmer.
  He said it made him look like an old man.
- Games have their own voice speed: S.set.gsp, default Normal (1). Lessons keep the app-wide speed (Slow by default). A "Speed: Normal"
  button under the game header opens Slow / A bit slower / Normal / A bit faster. SP and speakOne are wrapped (z100InGame) so the game
  speed only applies while a game is open.

VERSION 116 (live 26 Dec 2026, after Ben's yes: "Just make it live"): Cách hỏi · how to ask questions. Ben: understand and practise basic question structures
(A1–A2), not just vocabulary, with back-and-forth feedback. Block 122 at the end of v7.js and v7.css (121 was taken by version 115's voices); content in data/qlab.json
(6 steps, 48 questions, 6 short talks).
- The steps: (1) ai · gì · đâu (2) mấy · bao nhiêu · nào (3) có … không / … phải không (4) … chưa (5) khi nào · tại sao · thế nào · bằng gì (6) hay · phải không · à.
- One idea runs through it: a Vietnamese question keeps the answer's word order; the asked-for part is swapped for a question word (or an ending is added).
  The answer's part is marked yellow, the question word blue.
- A round (about 5 minutes): 3 "which answer?" (hear a question, pick the answer it wants; no speaking yet), 6 "build the question" (word tiles plus a few wrong
  ones; or say it with the microphone on), then a short talk: they ask you (answer out loud or tap a reply), you ask them to find something out, they answer.
  "Trộn" mixes 10 questions from all steps. No step is locked.
- Feedback: z122Diag(item, tiles) names the mistake without giving the answer (try 1), says more (try 2), then shows the question (try 3), which comes back once at the
  end of the round. 15 kinds of mistake: tôi kept instead of anh, anh to chị/chú, no question word, the wrong question word, mấy vs bao nhiêu, không vs chưa (yet) and
  the reverse (habit), có là, missing có or không, khi nào at the wrong end, the question word moved to the front, nào / mấy on the wrong side, hay, vì in a question,
  a word missing or too many. After a right question the other person answers it out loud.
- Saved: S.set.ql122 {s:{stepId:{r,n,f}}}; review dates in S.srs with ids "ql:<id>" (gradeCard); day count S.d6[day].ql. Nothing older is renamed.
- Opened from the Practice page ("Cách hỏi · how to ask"), Find anything and the link #ask. Home is unchanged.
- Content scripts: make_sent.py reads the q list of data/qlab.json; make_lines.py adds part "ql" (95 lines) last, so no older line id changes; src/sent/extra.tsv has the
  English of the talk lines. Run make_sent.py, make_lines.py and offline_list.py after any change to data/qlab.json.
- NEW VIETNAMESE, NOT CHECKED BY THẦY TÂM (the screens say so; Ben chose to go live without waiting). Worth asking him: khi nào at the start (future) vs the end (past),
  which many speakers bend; bao nhiêu tuổi for adults; "Anh có vợ chưa?"; the Saigon wording of the talks.
- TESTED: node src/tests/t116.mjs (data, the checker on every question, a round clicked through on a stand-in page, mix); every screen walked inside the full app
  in Chromium at 360, 390 and 1366 px and in dark mode (no page errors, nothing wider than the screen); t112, t113, t115, t114 as listed in README-114.txt.
  NOT TESTED: the microphone, sound, a real phone.
- WAY BACK: revert this one commit (git revert) and push; version 115 comes back as it was.

VERSION 115 (live 26 Dec 2026, after Ben's yes). Block 121 at the end of v7.js, and the lookup inside block 102.
Found while checking version 114 on the live address, which the cloud machine can open since 26 Dec.
(121) THE RECORDED VOICES ARE BACK. The app did not play a single line that people recorded on the recording page (5,398 recordings by 5 people) from version 102 (24 Nov) to 114.
  The version 102 code for "smooth listening" replaced the lookup of blocks 14, 17 and 79 by "built-in sound files only". Also dead since then: Settings > Real voice first /
  Computer woman / Computer man, and "same words, other capitals or punctuation". So most sentences were pieced together from single words or read by the device's voice.
  - Lookup now (z102List, z121Real, z121Own, z121Pick, clipFor): a real recording first, then the built-in clip in the chosen voice, then the device's Vietnamese voice, then
    single words in ONE voice (that part of 102 stays). If two people recorded a line, the one who recorded most: the voice changes as little as possible.
  - Playing (playClip, z121Get): the recording is fetched whole and played from memory. The server sends no parts of a file, and an iPhone needs parts to play from a web address,
    so recordings probably never played on an iPhone before either. No internet, or nothing after 4 seconds: the next best voice. Two misses in a row: a minute without recordings.
  - Ahead of time: the next line of a story, and the lines of the unit you open (z121Pre). Not when the device is set to save data. The browser keeps a recording for a year.
  - z121Loud: the recordings were about 5 dB softer than the computer voices; each is brought to the same loudness when it is loaded. The files on the server stay as they are.
  - "Hear it, pick the meaning" (z13Listen) now uses recorded lines too: before only the few with a built-in clip (37 of 320 for the test learner).
(80) THE STORY'S PLAY BUTTON. Pressing the words on "Nghe · play the story" also opened a word card ("Dừng"), and its sound stopped the story after one line. On a phone nearly every
  time since version 114, on a laptop with the pause button. A button that changes its own words when pressed is a button, not a word to look up (z80Click: t.isConnected).
SIX LINES CORRECTED. Speakers corrected them and they were approved on the teacher page in November, which says "the words on the app's own screens change in the next app update".
  That had not happened: Kế bên nhà anh là nhà chị Lan. · Mike đến từ đâu? · Tôi đợi nửa tiếng rồi. · Tài xế đang chở khách. · chở khách · ga giường (was: drap giường).
  FROM NOW ON, with every update: open https://bens-tieng-viet.pages.dev/api/voice/linefix ({line id: {o: old, n: new}}), put new ones into the data, run make_lines.py and make_sent.py.
LINES WITHOUT A RECORDING: 410 of 5,946. That is 317 in the opposites drill (112), 76 of the 77 lines of the four readers (116) and 17 of 92 in "A day in David's life" (108). All 1,390 lesson
  sentences and all the older stories are recorded. The recording page already offers speakers exactly the lines nobody has recorded yet.
HOW THIS WAS MISSED: the recordings live on the live server only, so the local copy has none and every test ran without them. To test sound: t115.mjs brings its own made-up recordings;
  for the real ones answer the copy's /api/voice/index and /api/voice/clip with the live server's answers (read only, never write).
SAVED PROGRESS: nothing renamed, nothing new. The card "ga giường" keeps its number (w7_45).
TESTED: src/tests/t115.mjs (52 checks), press115.mjs (presses the buttons of all 149 pages like a finger or a mouse: 1,150 presses per size), t114, t112, t113, the 54 older tests (t10, t55 and t55b stop
  at the same old step as before), and the real recordings: listen and choose, a unit, a story. NOT TESTED: a real phone, a real iPhone, Ben's own laptop.

VERSION 114 (26 Dec 2026, LIVE after Ben's yes; made in a separate copy on 25 Dec while he was away). Blocks 114 to 120 at the end of v7.js and v7.css.
It is built on top of version 113 (branch only until then), so the "Save a copy of my progress" button went live with it.
What Ben asked for: go through the app, fix what is missing (English meanings, tap to translate), better pictures, fewer taps, a couple more short readers.
(114) EVERY WORD, EVERYWHERE. Tap any Vietnamese word on any screen for its card. On a button or tile, where a tap must still press it: press and hold (phone) or
  right-click / hold (laptop). First tap shows the phrase the word sits in (trà đá), a second tap just the word. Half a word on a tile says which word it belongs to
  (phê: part of "cà phê" · coffee). Bare practice sounds say "for sound practice". Lines with the learner's own name, district, job get their English too (Z114ME).
  About 490 words had no meaning and about 480 phrases showed the file name of their picture instead of English: all have English now.
  - Meanings by hand: src/sent/words.tsv (word TAB English; "!word" replaces what the content says, a plain word only fills a gap; the line starting with ~ lists
    practice sounds that have no meaning). Sentences and labels: src/sent/extra.tsv. Then run make_sent.py (--gaps shows what is still without English).
(115) FEWER TAPS. A right answer goes on by itself, the last tile drops in by itself, a missed question comes back once at the end, a half-done unit opens where you
  stopped, keys 1-9 / R / space / Esc on the laptop, "hands-free" listening. Switch: Settings > Fewer taps (S.set.an115, hands-free S.set.hf115).
  Counted: Unjumble 53 -> 23 taps, Listen and choose 20 -> 12, Fill the gap 17 -> 9, a unit 72 -> 64 with 5 more questions, a 30 minute day 134 -> 126.
(116) READERS. A Stories room (location.hash 'story') with four picture readers, one picture per part, and a 3 minute practice after each:
  r1 Mướp ở đâu?, r2 Cái thùng của bà Tư, r3 Lan trễ giờ rồi!, r4 Hồ bơi ở đâu? The text is in src/readers/readers.txt (format at the top; the 4th field of a
  question is the English of its answer), built by src/readers/make_readers.py into data/readers.json. NEW VIETNAMESE, NOT CHECKED BY THẦY TÂM: the app says so.
  Also: pictures inside the older stories, and "practise this story" for them.
(117) PICTURES. 734 of 1,767 words have a painted picture (it was 324 of 1,589), all from paintings Ben already had: larger (400 px), cropped, combined, plus weather, clock and
  calendar pictures. The other words keep their drawing on a soft painted backdrop. Menu boxes have picture covers. All 45 opposites have a picture for each word.
  - Order: python3 src/art/pics.py ... then ALWAYS python3 src/art/pics116.py . WORKDIR, then make_readers.py and offline_list.py. The list of words is src/art/pics116.txt.
  - Games never offer two answers with the same picture or the same meaning (there were 124 and 70 such questions).
  - NEXT PICTURES: src/art/sheets-next.txt has 16 ready ChatGPT sheets (144 pictures). When Ben sends a sheet: python3 src/art/sheet_next.py NUMBER sheet.png, then pics116.py.
(118) TODAY in two even columns on a laptop, a fifth shorter. A message from the teacher is at the top again (since v101 it sat at the very bottom). Cards page half as long.
(119) NO VIETNAMESE VOICE ON THE DEVICE. Lines without a recording are read by the device's own Vietnamese voice. Without one, the computer's English voice read them, or
  nothing was heard and the app waited up to 15 seconds. Now: never a foreign voice, a question asked by ear shows the words, the app goes on after a short reading pause,
  and a slim note says once per visit how to add a voice (until OK: localStorage btv_novoice, not part of the saved progress). "Phone voice" in the settings is ignored on such
  a device. With a Vietnamese voice nothing changes. (CORRECTED 26 Dec: this said that about 650 lesson sentences have no recording. They all have one; the app did not play them, see 115.)
(120) THE WORD CARD INSIDE A STORY covered the sentence you were reading (it was stuck to the bottom of the screen). Laptop: it opens right above the word. Phone: the page
  moves up so the word stays in view. Esc or a click beside it closes the card, not the story. The games "On the menu" and "The Saigon way" use the paintings too now.
SAVED PROGRESS: nothing renamed or removed. New things only in S.set (an115, hf115, n115, f115, k115, p116). Checked with progress made on the live version, there and back.
GUIDE: new text for all this, 15 new screenshots plus two more (s-reader, s-word), made with src/tests/guide_shots.py through src/tests/bridge.
FIXED ON THE WAY: a page error in "What people ask you", wrong English on about 60 phrases (a grammar note), labels without English.
VOICES (CORRECTED 26 Dec): the nine graded stories are recorded. Not recorded: 76 of the 77 lines of the four readers and the 317 lines of the opposites drill. On the recording page they are the
  parts rd_r1 to rd_r4 and "op". Making AI voices for them costs money, so that is Ben's choice.
TESTED: src/tests/README-114.txt (t114, audit114 on 149 screens at laptop and phone size, all 54 older tests on the live version and on this one). NOT TESTED: a real phone, a real
  microphone, Ben's own laptop.

VERSION 113 (23 Dec 2026): "Save a copy of my progress" on the Progress tab, above Start over. One JSON file {app,v,savedAt,state}; state is S as saved online. Phones open the share sheet, computers download.
- It only reads. There is no button to put a copy back yet: that would overwrite newer work, so do it by hand if ever needed (state goes back as localStorage[LS], or PUT /api/state with the owner's code).
- Code: block 113 at the end of v7.js. TESTED: node src/tests/t113.mjs, and the panel seen on the branch preview at phone size. NOT tested: a real iPhone share sheet.

VERSION 112 (23 Dec 2026, live): Từ trái nghĩa · opposites and questions. 45 pairs (data/opposites.json), Saigon words with the Northern word as a note.
Five steps a pair: see both words -> say the opposite -> tap the words to build the sentence -> answer a question -> hear an answer and ask the question. Also "Hỏi đáp" (10 questions only), all pairs, and the 7 question patterns.
- Opened from Find anything (extra practice), the Practice page, or the link #opposites. Home is not changed.
- Reuses: S.srs + gradeCard (ids "opp:<id>"), the English switch of the teacher's lessons (S.set.th108en), the tap-a-word card, zSay (no new recordings: whole clip if there is one, else word clips, else the device's Vietnamese voice).
- The Vietnamese was written for the app, not by the teacher. To change it: edit data/opposites.json, then run make_sent.py, make_lines.py and offline_list.py.
- make_lines.py now adds the 323 new lines as the last recording part ("op"). offline.json was out of date (it lacked thay.json and sent.json); rebuilding it put them in.
- Code: block 112 at the end of v7.js and v7.css. TESTED: node src/tests/t112.mjs (data, and the drill clicked through on a stand-in page). NOT tested: a real browser or phone, the microphone.

VERSION 111 (12 Dec 2026): Bài của thầy, Ben's asks. (1) Two ways in the reflex drill: English → Việt (as before) or Việt → English (S.set.th108dir='ve': you hear his Vietnamese question and say it in English, then his answer, and say that in English; the mic listens in English, SPEECH.lang='en-US', reset after). (2) "English: on/off" (S.set.th108en) puts English under his answers (reflex) and his sentences (mind map). The switches sit at the top of the drill and on its start screen.
- The English under his answers and sentences (aEn, sEn in data/thay.json, and the same lines at the end of src/sent/extra.tsv) was written for the app; his Vietnamese is unchanged.
- Tapping a word in his lessons now opens the word card (meaning, hear it, save it, whole sentence with English). His Vietnamese is drawn with zVi(...,false): tap-to-play words (colorize tap) stop the click, so the word card never opened. The English→Việt card still moves on when tapped; the Việt→English card does not (its words are tappable).

VERSION 110 (12 Dec 2026): Bài của thầy, reflex drill. The show button now sits below what it revealed (it was above the question). Tapping the English card does the next step, like his slides (Nhấp 1 / Nhấp 2). With the microphone off, a chip on the drill turns it on (micOn).

VERSION 109 (12 Dec 2026): Bài của thầy fix. On a phone, after answering, Got it / Not yet (and Tiếp in the mind map) fell below the screen, so it looked stuck. That row is now pinned to the bottom (.z108act, sticky) and each new step scrolls into view (z108See). The English card is shorter on a phone.

VERSION 108 (12 Dec 2026): Bài của thầy · the teacher's own lessons. Ben's teacher builds lessons in ChatGPT + PowerPoint (a mind map deck and an English-to-Vietnamese reflex deck).
They now live in data/thay.json and show as a "Bài của thầy" card on Home, right under today's lesson (left column on a laptop).
- HIS WORDING IS KEPT EXACTLY: titles, hint lines, button labels ("Ẩn thông tin", "Thu gọn nhánh"), keywords, sentences, questions, answers. Do not edit them in data/thay.json.
  Known oddities in his own deck, left as they are: "Giờ học" says 11 giờ 50 in the mind map but 11 giờ 30 elsewhere; the reflex deck starts at Phần 2.
- Mind map (z108MM): his topics -> activities -> "Từ khóa" -> say your own sentence (mic, not judged: he answers about his own life) -> his sample sentence, played. "Tiếp · next" walks through every activity.
- Reflex drill (z108PXStart / z108PX): pick all or one part, shuffle switch (S.set.th108sh). English -> say the question (judged against his question with zJudge) -> answer it (heard, not judged) -> his answer.
  "Not yet" saves the miss (S.set.th108.miss) and brings it back once in the same round; "Ôn câu sai" redoes the misses later. Got it on a first try clears the miss.
- His source: the Google Sheet "Luyện nói – Bài học" in Ben's Drive (folder "Luyện nói – Một ngày của David"). One tab per lesson part (Mindmap / Phản xạ); same "Tên bài" = one lesson.
  TO ADD OR UPDATE A LESSON: read his Sheet tabs, then write data/thay.json in the same shape (lessons[]: id, name, en, mm{title,who,info,img,foot,start,steps,topicHint,note,actHint,topics[{t,items[{a,k,s}]}]}, px{flow,foot,parts[{t,en,img,q[{en,vi,a}]}]}).
  Pictures go in img/thay/ (webp, new file name for a changed picture). Then run make_lines.py and make_sent.py (his lines are part "th_<id>" on the recording page).
- Code: block 108 at the end of v7.js; CSS block 108 at the end of v7.css. Test: src/tests/t108.py (1440 and 390 px).
- NOT tested: a real phone, or the microphone with real speech.

VERSION 107 (2026-11-25; 104 to 106 were previews): two ways everywhere, stories too. A highlight that starts or ends inside a word takes the whole word, and the story's own word card makes way for it. Closing or opening a screen clears the highlight and its card. Dialogue lines and reading sentences, where you tap the whole line for its English: once a line is open, tapping a word in it opens the word card (Z103L in block 103b). 1) Tap one word: the word card, as in 103 (word, meaning, hear it, save it, and the whole sentence with its English). In stories the story's own card does the same. 2) Press and drag across a sentence or a few words to highlight them: a card shows what you highlighted, what it means as a whole, a play button and Save. If those exact words have no English, it shows the sentence they are part of with its English, and only as a last resort word by word. The click at the end of a drag no longer opens a word card. A short tip under the word card (first 4 times) points to the second way. Off in hide-text mode.
- Code: block 103b at the end of v7.js (z103bSel, z103bMean, z103bShow; listens to selectionchange). CSS: .z103sel, .z103tip. Story sentences allow selection (.z61story .z61sent). Test: src/tests/t103.py.

VERSION 103 (2026-11-25): whole sentence. Tap any word: the card is the same as before (the word, what it means, hear it, save it), and under it there is now "Cả câu · whole sentence": the sentence or phrase the word sits in, with its own English, because the whole often means something a little different from the words one by one. Tap it to hear it. It replaces the old "▶ the whole line" chip, which had no English. Stories keep their own popup (it already shows each line in English).
- The English comes from data/sent.json (about 7,100 sentences and phrases). It is built by src/sent/make_sent.py from every content block in index.html, every data/*.json and art/cards.json, then src/sent/extra.tsv, which holds about 575 hand-written lines (Saigon usage) for text that had no English: the Q&A situations, delivery-call questions, story answers, the reading tests and their options, lesson titles, numbers. extra.tsv wins over the content, so corrections go there.
- AFTER ANY CONTENT CHANGE run:  python3 src/sent/make_sent.py .   (add --gaps to list Vietnamese lines that still have no English; what is left now is English notes, drill templates with ___ and the deliberate misspellings in the spelling drill.)
- Code: block 103 at the end of v7.js (z103Find reads the whole block of text around the word, so bold words, links and a "Name:" in front do not break the sentence). CSS: .z103s. Test: src/tests/t103.py.

VERSION 102 (2026-11-24): smooth listening. A phrase with no whole recording was stitched from single-word clips in random voices (man and woman mixed), which sounded choppy, e.g. in Listen and choose. Now the device's Vietnamese voice says it in one go when there is one; otherwise every word comes from the same voice. Whole recordings unchanged. Test: src/tests/t102.py.

VERSION 101 (24 Nov 2026) - Today in the painted style, main action first
- Top of Today: a strip of four painted scenes (img/home: an, ban2, noichuyen, gap) with short captions, three on a phone.
  The old flat city drawing is hidden with CSS (z12Hero puts it back if it is removed). Code: z101Today, Z101ART at the end of v7.js.
- Order on Today (CSS order, block v101): today's route with Start, how long today, the lesson's ten steps, sounds course,
  save online, your plan. On a laptop (1180 px+) two columns: route and the rest on the left, the lesson steps on the right.
- The older "How this app works" button is hidden when the newer "Huong dan · how the app works" guide button is there.
- TESTED: src/tests/t101.py (new), t100, t99, t98. NOT tested: a real phone or Ben's laptop.
