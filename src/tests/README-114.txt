How to run the v114 tests (nothing here touches the live site or anyone's saved progress)

1. MAKE A TEST COPY OF THE SITE (outside the repo, never published)
   - Make a folder, for example ../site0, and link into it: data img audio lib art functions sw.js teacher.html record.html words.html
     (symbolic links are fine) plus devserver.mjs from src/site8. It keeps accounts in memory only.
   - Copy index.html into it and add one line right before "function z27Unit(ui,onDone){":
         window.__T=function(c){return eval(c)};
     That is the "test hook": it lets a test look inside the app. Never put it in the real index.html.
   - Start it:  cd ../site0 && node devserver.mjs   (port 8890)

2. THE NEW TESTS (Node + Playwright, no installation needed in Claude's cloud machine)
   - node src/tests/t114.mjs [PORT] [part of a section name]
       sections: words phone flow readers games opposites today data saved   (V=1 lists the passes too)
       70 checks: tap, hold and right-click any word; half words on tiles; fewer taps; the four readers and their practice; games without
       two right answers; opposites with pictures; Today; every word in the data has a meaning; saved progress stays as it was.
   - node src/tests/audit114.mjs PORT PART/PARTS OUT.json [clicks per screen] [phone]
       walks through the whole app like a learner (149 screens) and lists every Vietnamese word without a meaning, every line without
       English and every page error. Run the parts side by side, for example 1/12 to 12/12, three at a time. Result on 25 Dec 2026:
       laptop 22,684 words, phone 22,767 words, 0 without a meaning, 0 page errors. The lines it still lists are letters and grammar bits
       ("ưa mưa", "là B"), not sentences.
   - node src/tests/t112.mjs  and  node src/tests/t113.mjs   need no copy and no browser.
   - node src/tests/t115.mjs [PORT] [part of a section name]     (version 115: the recorded voices)
       sections: real device fail slow flow data phone loud fixes ownText.  52 checks with made-up recordings: recordings play and play first,
       one person says a whole line, a missing or slow recording never stops a lesson, all voices equally loud, the story's play button.
   - node src/tests/press115.mjs PORT PART/PARTS OUT.json [phone]
       presses every button on 149 pages like a finger or a mouse and lists presses that open a word card by mistake, do nothing or cause an
       error. WAIT=ms per press. A test copy has no recordings of its own: also listen with the live voice list (GET /api/voice/index and
       /api/voice/clip, read only, block every write).

3. SAVED PROGRESS
   - state-mid.json: a made-up learner in the middle of the course (used by the tests above).
   - state-v112.json: progress made by playing the live version (v112). Load it into localStorage "bensvn.progress.v1" to check that an
     update keeps everything: same known words, cards, units, stories, name and streak. New settings only ever go into S.set.

4. THE OLDER PYTHON TESTS (t10.py to t108.py)
   They need Python's Playwright. Where that is missing (Claude's cloud machine), use the small stand-in in src/tests/bridge, which passes each
   call to Node's Playwright:  PYTHONPATH=src/tests/bridge PWT=6000 python3 src/tests/t49.py   (PWT = longest wait in ms). All 54 were run that way on 25 Dec 2026, on the live version and on v114: same result on both.
   t10, t55 and t55b stop at the same old step on both (those screens changed long before v114).
   Each account test needs its own fresh server, because names can be taken only once.
   Changed for v114: t27, t29, t30 (questions you miss come back once, so there are more of them), t61 (opens the first story that is not
   a short reader), t78 (family pictures are paintings now), t112 (the last word drops in by itself), t113 (its block ends where 114 starts).

5. SCREENSHOTS FOR THE GUIDE (img/guide)
   guide_shots.py makes them. Make a copy of it, set OUT to an empty folder, R to this repo, B to the port of a fresh test server, take the
   executable_path out, and run it through the bridge (PWT=8000). Look at the pictures, then copy them to img/guide.
