"""Adds An's "My words" section to english/index.html (Dec 2026). Runs once; fails loudly if the page changed.
An adds a word (meaning filled in from a free dictionary, editable). It goes into her cards at once and onto
Ben's list (/api/en/queue). Ben adds example sentences and a picture in batches of 5: those go into MYDONE below."""
import sys, pathlib
p = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else 'english/index.html')
s = p.read_text()
assert 'vWords' not in s, 'already added'
def rep(old, new):
    global s
    n = s.count(old); assert n == 1, (n, old[:80]); s = s.replace(old, new)

# ---- CSS
rep("</style>", """/* My words */
.lk{margin-top:12px}.lk label{display:block;font-family:var(--head);font-size:.82rem;letter-spacing:.12em;text-transform:uppercase;color:var(--muted);margin:16px 2px 6px}
.lkw{display:flex;gap:8px}.lkw input{flex:1;min-width:0}
.sense{display:block;width:100%;text-align:left;background:var(--surface);border:2px solid var(--line);border-radius:14px;padding:10px 12px;margin:6px 0;font-weight:600}
.sense.on{border-color:var(--accent);background:#E4EDFF}.sense i{font-style:normal;color:var(--muted);font-size:.82rem;margin-right:6px}
.addart{height:92px;margin-bottom:8px;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#3F78EA,#7558F0);color:#fff;font-family:var(--head);font-size:3rem}
.spin{display:inline-block;width:18px;height:18px;border:3px solid var(--line);border-top-color:var(--accent);border-radius:50%;animation:sp 1s linear infinite;vertical-align:middle;margin-right:8px}@keyframes sp{to{transform:rotate(360deg)}}
</style>""")

# ---- state and the deck
rep("let S={cards:{},days:{},answers:[],mine:[],", "let S={cards:{},days:{},answers:[],mine:[],my:[],")
rep("const ALL=()=>{const o=[];PACKS.forEach",
    "/* Ben's batches for An's own words: word -> {ex, ex2, pic}. ex/ex2 mark the word with {…}; pic is a file name in english/img/ without .webp. */\n"
    "const MYDONE={};\n"
    "const ALL=()=>{const o=[];(S.my||[]).forEach(m=>{const D=MYDONE[m.w]||{};o.push({w:m.w,p:m.p||'my word',vi:m.vi||m.def,b:'',def:m.def||'',ex:D.ex||m.ex||'',ex2:D.ex2||'',pack:'my',pic:D.pic||'',my:1,done:!!MYDONE[m.w]})});PACKS.forEach")
rep("const decks=()=>PACKS.concat(", "const decks=()=>((S.my||[]).length?[{id:'my',t:'My words',d:'Words you added',w:S.my.map(m=>[m.w])}]:[]).concat(PACKS).concat(")
rep("const GROUPS=[['rel','Relationships'],", "const GROUPS=[['my','My words'],['rel','Relationships'],")
rep('const GOF={"xmas": "hol",', 'const GOF={"my": "my", "xmas": "hol",')

# her own words come first and do not use up the daily new-card number
rep("const newLeft=()=>Math.max(0,S.perDay-(D().nw||0));",
    "const newLeft=()=>Math.max(0,S.perDay-(D().nw||0));\nconst freshList=pid=>pid?newList(pid).slice(0,pid==='my'?99:8):newList().filter(x=>x.my).concat(newList().filter(x=>!x.my).slice(0,newLeft()));")
rep("const due=dueList().length,nw=Math.min(newLeft(),newList().length),", "const due=dueList().length,nw=freshList().length,")
rep("const fresh=newList(pid).slice(0,pid?8:newLeft()).map(x=>({x,nw:true}));", "const fresh=freshList(pid).map(x=>({x,nw:true}));")

# fill-the-gap needs a sentence with the word marked
rep("const qs=shuffle(pool(8).filter(x=>x.ex||id!=='gap')).slice(0,n);", "const qs=shuffle(pool(8).filter(x=>id!=='gap'||/\\{/.test(x.ex))).slice(0,n);")

# card back: her English meaning and Ben's second sentence
rep("${x.ex?`<div class=\"ex\">${exHtml(x.ex)}</div>`:''}`;\n    const front=",
    "${x.ex?`<div class=\"ex\">${exHtml(x.ex)}</div>`:''}${x.def&&x.def!==x.vi?`<div class=\"muted\" style=\"margin-top:8px\">${esc(x.def)}</div>`:''}${x.ex2?`<div class=\"ex\">${exHtml(x.ex2)}</div>`:''}`;\n    const front=")

# ---- tab
rep("const ICON={home:", "const ICON={words:'<path d=\"M5 4h11l3 3v13H5z\"/><path d=\"M12 9v7M8.5 12.5h7\"/>',home:")
rep("const TABS=[['home','Home'],", "const TABS=[['home','Home'],['words','My words'],")
rep("({home:vHome,games:vGames,speak:vSpeak,ben:vBen})[t](arg)", "({home:vHome,words:vWords,games:vGames,speak:vSpeak,ben:vBen})[t](arg)")

# ---- Home: My words row with an Add tile
rep("${GROUPS.map(g=>{const ds=decks().filter(p=>grp(p)===g[0]);return ds.length?",
    "<div class=\"cap\">Từ của em · My words</div><div class=\"scroll\"><button class=\"dtile\" data-a=\"addw\"><div class=\"addart\">+</div><b>Add a word</b><span>Found a new word? Keep it.</span></button>${decks().filter(p=>p.id==='my').map(deckTile).join('')}</div>\n  ${GROUPS.filter(g=>g[0]!=='my').map(g=>{const ds=decks().filter(p=>grp(p)===g[0]);return ds.length?")
rep("if(b.dataset.a==='study')(due+nw)?study():go('games');", "if(b.dataset.a==='addw')go('words');else if(b.dataset.a==='study')(due+nw)?study():go('games');")
rep("const p=decks().find(x=>x.id===pid),all=", "if(pid==='my')return go('words');const p=decks().find(x=>x.id===pid),all=")

# ---- For Ben: An's waiting words
rep("""  <div class="card"><h3>Words that are not sticking</h3>""",
    """  <div class="card" id="anq"><h3>An's new words</h3><p class="muted" style="margin:0"><span class="spin"></span>Loading…</p></div>
  <div class="card"><h3>Words that are not sticking</h3>""")
rep("""  $('#app').onclick=e=>{const b=e.target.closest('button');if(!b)return;
    if(b.dataset.a==='add'){""",
    """  benQueue();
  $('#app').onclick=e=>{const b=e.target.closest('button');if(!b)return;
    if(b.dataset.a==='add'){""")

# ---- the My words page
rep("/* ---------- for Ben ---------- */", r"""/* ---------- My words (Dec 2026): An adds words she meets ----------
   A word goes into her cards at once (S.my, saved on her phone like the rest) and onto Ben's list (/api/en/queue).
   The meaning comes from a free dictionary (/api/en/look). Ben adds example sentences and a picture for every 5 new words (MYDONE). */
const waiting=()=>(S.my||[]).filter(m=>!MYDONE[m.w]).length;
async function qSend(){for(const m of (S.my||[]).filter(m=>!m.q)){try{const r=await fetch('/api/en/queue',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({w:m.w,vi:m.vi,def:m.def,ex:m.ex})});if(!r.ok)return;m.q=1;save()}catch(e){return}}}
const reEsc=t=>t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
// mark the word in her sentence with {…} so the games can use it (catches simple forms: plays, played, playing)
function braceIt(sent,w){const stem=w.length>3&&/e$/.test(w)&&!/ /.test(w)?w.slice(0,-1):w;
  const re=new RegExp("(^|[^A-Za-z])("+reEsc(stem)+(/ /.test(w)?'':"(?:s|es|d|ed|ing|'s|r|er|ers|ies|ied)?")+")(?![A-Za-z])",'i');
  return re.test(sent)?sent.replace(re,(m,a,b)=>a+'{'+b+'}'):sent}
let LK=null;
function vWords(){
  const list=ALL().filter(x=>x.my),n=waiting();
  R(`<h2>My words</h2><p class="muted" style="margin-top:0">Heard or read a word you want to keep? Type it here. It goes into your cards and your games straight away.</p>
  <div class="card"><div class="lkw"><input type="text" id="lw" placeholder="Type a word, e.g. awkward" autocapitalize="none" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="search" maxlength="40"><button class="btn" data-a="look">Look up</button></div><div id="lk"></div></div>
  ${list.length?`<p class="muted">${n?`Ben adds example sentences and a picture for every 5 new words. Waiting now: <b>${Math.min(n,5)} of 5</b>${n>5?` (${n} in all)`:''}.`:'Ben has added sentences and pictures to all your words.'}</p>
  <div class="row sb"><h2 style="margin:14px 0 4px">Your words (${list.length})</h2><button class="btn alt sm" data-a="study">Study them</button></div>
  ${list.map(x=>{const c=S.cards[x.w];return `<div class="li">${x.pic?img(x.pic,'thumb'):''}<div style="flex:1;min-width:0"><b>${esc(x.w)}</b> <span class="muted">${esc(x.p)}</span><br><span class="vi">${esc(x.vi)}</span></div><span class="chip ${c?(c.s>=4?'g':''):'r'}">${c?(c.s>=4?'strong':'learning'):'new'}</span><button class="btn alt sm" data-say="${esc(x.w)}" aria-label="Listen">▸</button><button class="btn alt sm" data-del="${esc(x.w)}" aria-label="Delete">×</button></div>`}).join('')}`
  :'<p class="muted">Your words will show up here. Ben adds example sentences and a picture for every 5 new words.</p>'}`);
  const inp=$('#lw');inp.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();look(inp.value)}};
  $('#app').onclick=e=>{const b=e.target.closest('button');if(!b)return;const a=b.dataset.a;
    if(a==='look')look(inp.value);else if(a==='study')study('my');else if(b.dataset.say)say(b.dataset.say);
    else if(b.dataset.del){if(b.dataset.sure!=='1'){b.dataset.sure='1';b.textContent='Delete?';setTimeout(()=>{if(b.isConnected){b.dataset.sure='';b.textContent='×'}},3000);return}
      const w=b.dataset.del;S.my=S.my.filter(y=>y.w!==w);delete S.cards[w];save();fetch('/api/en/queue?w='+encodeURIComponent(w),{method:'DELETE'}).catch(()=>{});toast('Deleted.');vWords()}
    else lkClick(b)}}
async function look(raw){
  const w=String(raw||'').trim().replace(/\s+/g,' ').replace(/[’`]/g,"'").replace(/^[^A-Za-z]+|[^A-Za-z]+$/g,'');
  if(!w)return toast('Type a word first.');if(!/^[A-Za-z][A-Za-z' \-]{0,39}$/.test(w))return toast('Type one English word or a short phrase.');
  const have=ALL().find(x=>x.w.toLowerCase()===w.toLowerCase());if(have){toast(have.my?'That word is already in My words.':'That word is already in your cards ('+((decks().find(p=>p.id===have.pack)||{}).t||'a deck')+').');return}
  try{document.activeElement.blur()}catch(e){}
  const lw=w.toLowerCase();$('#lk').innerHTML='<p class="muted"><span class="spin"></span>Looking it up…</p>';
  const me=LK={w:lw,sense:0};
  const d=await fetch('/api/en/look?w='+encodeURIComponent(lw)).then(r=>r.ok?r.json():null).catch(()=>null);if(LK!==me)return;
  me.d=d||{};me.off=!d;drawLk()}
function drawLk(){const L=LK,d=L.d,ss=d.senses||[];
  $('#lk').innerHTML=`<div class="lk"><div class="row sb"><div><div class="big" style="margin:0">${esc(L.w)}</div><span class="muted">${esc([ss[0]&&ss[0].p,d.phon].filter(Boolean).join(' · '))}</span></div><button class="btn alt sm" data-say="${esc(L.w)}">▸ Listen</button></div>
  ${L.off?'<p class="muted">I could not look it up just now (no internet?). You can still add it: type the meaning yourself.</p>':!d.ok?'<p class="muted">I could not find this one. You can still add it: type the meaning yourself.</p>':''}
  <label>Nghĩa tiếng Việt · Meaning</label><input type="text" id="ev" value="${esc(d.vi||'')}" placeholder="Nghĩa tiếng Việt" maxlength="80">
  ${(d.viAlt||[]).length?`<div style="margin-top:6px">${d.viAlt.map(v=>`<button class="chip" data-vi="${esc(v)}" style="border:0">${esc(v)}</button>`).join('')}</div>`:''}
  ${ss.length?`<label>English meaning · pick one</label>${ss.map((x,i)=>`<button class="sense ${i===L.sense?'on':''}" data-sense="${i}"><i>${esc(x.p)}</i>${esc(x.def)}</button>`).join('')}`:''}
  <label>Your sentence · if you like</label><textarea id="eo" placeholder="Where did you see or hear “${esc(L.w)}”? Write the sentence." style="min-height:64px" maxlength="200"></textarea>
  <button class="btn wide big3" data-a="addw" style="margin-top:16px">Add to my cards</button></div>`}
function lkClick(b){const L=LK;if(!L||!L.d)return;
  if(b.dataset.vi){$('#ev').value=b.dataset.vi;return}
  if(b.dataset.sense){L.sense=+b.dataset.sense;document.querySelectorAll('.sense').forEach(x=>x.classList.toggle('on',+x.dataset.sense===L.sense));return}
  if(b.dataset.a==='addw')addWord()}
function addWord(){const L=LK,sn=(L.d.senses||[])[L.sense]||{},vi=$('#ev').value.trim(),own=$('#eo').value.trim();
  if(!vi&&!sn.def)return toast('Type the meaning first.');
  if(ALL().some(x=>x.w.toLowerCase()===L.w))return toast('That word is already in your cards.');
  S.my=S.my||[];S.my.unshift({id:'m'+Date.now().toString(36),w:L.w,p:sn.p||'',vi:vi||sn.def,def:sn.def||'',ex:own?braceIt(own,L.w):'',t:Date.now(),q:0});save();LK=null;
  const n=waiting();toast(n>=5&&n%5===0?'Added. That is 5: Ben can add sentences and pictures now.':'Added. It is in your cards now.');vWords();qSend()}
async function benQueue(){const el=$('#anq');let items=null;try{const r=await fetch('/api/en/queue');if(r.ok)items=(await r.json()).items}catch(e){}
  if(!el.isConnected)return;
  if(!items){el.innerHTML='<h3>An\'s new words</h3><p class="muted" style="margin:0">Could not load the list just now.</p>';return}
  el.innerHTML=`<h3>An's new words (${items.length})</h3>${items.length?`<p class="muted" style="margin:0 0 8px">${items.length>=5?'Ready for a batch: ask Claude to add example sentences and pictures for An\'s new words.':`Waiting for ${5-items.length} more before a batch of 5.`}</p>${items.map(x=>`<div style="margin:6px 0"><b>${esc(x.w)}</b> <span class="muted">${esc(x.vi)}</span>${x.ex?`<div class="muted" style="font-size:.88rem">${esc(x.ex.replace(/[{}]/g,''))}</div>`:''}</div>`).join('')}`:'<p class="muted" style="margin:0">None yet. Words An adds in My words show up here.</p>'}`}

/* ---------- for Ben ---------- */""")
rep("try{speechSynthesis.getVoices()}catch(e){}\ngo('home');", "try{speechSynthesis.getVoices()}catch(e){}\ngo('home');qSend();")
p.write_text(s); print('ok', len(s))
