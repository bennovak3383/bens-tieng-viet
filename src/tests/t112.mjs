// v112: opposites and questions. No browser needed:  node src/tests/t112.mjs
// (1) data/opposites.json is complete with no repeated pair or question; (2) the drill in index.html is run on a very small
// stand-in for the page, with the app's own helpers (h, tokens, zSwap, gradeCard ...) taken from index.html, and clicked through.
import fs from 'node:fs'; import path from 'node:path'; import assert from 'node:assert/strict'; import { fileURLToPath } from 'node:url';
const R=path.join(path.dirname(fileURLToPath(import.meta.url)),'../..'), rd=f=>fs.readFileSync(path.join(R,f),'utf8');
const D=JSON.parse(rd('data/opposites.json')), html=rd('index.html');
/* ---- 1 data ---- */
const VN=/[ăâđêôơưàáảãạằắẳẵặầấẩẫậèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ]/i, ids=new Set(), prs=new Set(), qs=new Set(), used=new Set(); let nq=0;
for(const p of D.pairs){
  for(const k of ['id','g','a','aEn','b','bEn','sa','saEn','sb','sbEn']) assert.ok(p[k]&&p[k].trim(),`${p.id}: ${k} missing`); assert.equal(typeof p.n,'string');
  assert.ok(!ids.has(p.id),'id twice: '+p.id); ids.add(p.id); const key=[p.a,p.b].sort().join('|'); assert.ok(!prs.has(key),'pair twice: '+key); prs.add(key);
  assert.ok(D.groups.some(g=>g[0]===p.g),'group: '+p.id); assert.ok(p.sa.toLowerCase().includes(p.a),`${p.id}: "${p.a}" not in "${p.sa}"`); assert.ok(p.sb.toLowerCase().includes(p.b),`${p.id}: "${p.b}" not in "${p.sb}"`);
  assert.ok(p.q.length>=2&&p.q.length<=3,p.id+': 2 or 3 questions');
  for(const q of p.q){ nq++; for(const k of ['p','q','qEn','a','aEn']) assert.ok(q[k]&&q[k].trim(),`${p.id}: question ${k} missing`);
    assert.ok(!qs.has(q.q),'question twice: '+q.q); qs.add(q.q); used.add(q.p); assert.ok(q.q.endsWith('?')&&q.qEn.endsWith('?'),q.q);
    const re={co:/có .*không\?$/i,hay:/ hay /,nao:/thế nào\?$/,nhu:/như thế nào\?$/,sao:/^sao /i,hon:/ hơn .*không\?$/,chua:/chưa\?$/}[q.p]; assert.ok(re&&re.test(q.q),`${q.p} does not fit: ${q.q}`) }
  for(const s of [p.sa,p.sb,...p.q.flatMap(q=>[q.q,q.a])]) { assert.equal(s,s.normalize('NFC')); assert.ok(/[.?!]$/.test(s),s); assert.ok(VN.test(s),s) } }
assert.equal(used.size,D.patterns.length);
console.log('data ok:',D.pairs.length,'pairs,',nq,'questions,',D.patterns.length,'patterns');
assert.equal(JSON.parse(rd('data/ver.json')).v,+html.match(/var Z99V=(\d+)/)[1]); assert.ok(JSON.parse(rd('data/offline.json')).files.includes('data/opposites.json'));
for(const f of ['v7.js','v7.css']) assert.ok(html.includes(rd('src/v7/'+f)),f+' is not the one built into index.html'); console.log('build ok: index.html matches src/v7');
/* ---- 2 drill ---- */
class El{ constructor(t){ this.tag=t; this.kids=[]; this.parentNode=null; this.at={}; this.on={}; this.className=''; this.style={}; this.hidden=false; this._t='' }
  get classList(){ const e=this; return {add:c=>{ e.className+=' '+c },remove:c=>{ e.className=e.className.split(' ').filter(x=>x!==c).join(' ') },contains:c=>e.className.split(' ').includes(c)} }
  setAttribute(k,v){ this.at[k]=v } addEventListener(k,f){ this.on[k]=f } set innerHTML(v){ this.kids=[]; this._t='' } get innerHTML(){ return '' }
  set textContent(v){ this.kids=[]; this._t=String(v) } get textContent(){ return this._t+this.kids.map(k=>k.textContent).join('') }
  get children(){ return this.kids.filter(k=>k.tag) } get lastChild(){ return this.kids[this.kids.length-1]||null } get previousSibling(){ const a=this.parentNode.kids; return a[a.indexOf(this)-1]||null }
  appendChild(c){ if(c.tag==='#frag'){ [...c.kids].forEach(k=>this.appendChild(k)); return c } if(c.parentNode&&c.remove) c.remove(); c.parentNode=this; this.kids.push(c); return c }
  removeChild(c){ c.remove(); return c } remove(){ const p=this.parentNode; if(p){ p.kids.splice(p.kids.indexOf(this),1); this.parentNode=null } } scrollIntoView(){}
  all(f){ return this.kids.flatMap(k=>k.all?[...(f(k)?[k]:[]),...k.all(f)]:[]) } click(){ this.on.click&&this.on.click({target:this,stopPropagation(){}}) } }
const sheet=new El('div'), sbody=new El('div'), prac=new El('div'), bar=new El('i'); sheet.appendChild(sbody);
const document={createElement:t=>new El(t),createTextNode:t=>({textContent:t,parentNode:null}),createDocumentFragment:()=>new El('#frag')};
const $=s=>({'#sheet':sheet,'#sheet-body':sbody,'#z-prac':prac,'.sess-top .bar i':bar})[s];
const fn=(name)=>{ const i=html.lastIndexOf('\nfunction '+name+'('); assert.ok(i>=0,name); let j=html.indexOf('{',i), d=0; for(;j<html.length;j++){ if(html[j]==='{') d++; else if(html[j]==='}'&&--d===0) break } return html.slice(i,j+1) };
const block=html.slice(html.lastIndexOf('/* ===== 112:'),html.indexOf('/* where it is listed'));
const said=[], src=['h','isWord','tokens','colorize','toneOf','dayKey','nextIvl','gradeCard','tick','isDue','z7Shuffle','zVi','zPlay','zTop','zSwap','zDay','z108See','z108Mic'].map(fn).join('\n');
const run=new Function('document','$','said','fetch','setTimeout','S',`var DAY=864e5, PLAY_ICON='', LR={}, WB={tok:0}, Z={tok:0}, SPEECH={on:0}; function save(){} function sayable(x){ return x }
  function zMic(){ return false } function zSay(t){ said.push(t) } function closeSheet(){ $('#sheet').hidden=true } function zOpen(){ Z.tok++; var b=$('#sheet-body'); b.innerHTML=''; $('#sheet').hidden=false; return b }
  ${html.match(/\nvar MARKS=[^\n]*/)[0]}\n${src}\n${block}\nreturn {start:z112Start,list:z112List,pats:z112Pats,qa:z112QA,pick:z112Pick,Z112:Z112,words:z112Words}`);
const S={set:{},srs:{},days:{},d6:{}}, wait=()=>new Promise(r=>setImmediate(r));
const app=run(document,$,said,async()=>({ok:true,json:async()=>D}),(f)=>setImmediate(f),S);
const btns=()=>sbody.all(k=>k.tag==='button'), press=t=>{ const b=btns().find(b=>b.textContent.includes(t)); assert.ok(b,'no button "'+t+'" in: '+btns().map(b=>b.textContent).join(' / ')); b.click() };
const text=()=>sbody.textContent;
app.start(); await wait(); await wait(); assert.match(text(),/0 of 45 pairs started/); press('start 5 pairs');
async function round(missFirst){ let n=0, built=0; while(!text().includes('Round done')){ assert.ok(++n<80,'stuck: '+text().slice(0,200)); await wait();
    if(btns().some(b=>b.className==='z112w')){ /* build: try a wrong word, then place the words in order */
      const bank=()=>btns().filter(b=>b.className.startsWith('z112w')&&!b.disabled), prompt=sbody.all(k=>k.className==='z12prompt')[0].textContent;
      const p=D.pairs.find(p=>p.saEn===prompt||p.sbEn===prompt), W=app.words(p.saEn===prompt?p.sa:p.sb); assert.equal(bank().length,W.length);
      const wrong=bank().find(b=>b.textContent!==W[0]); if(wrong){ wrong.click(); assert.ok(!wrong.disabled) }
      for(const w of W.slice(0,-1)) bank().find(b=>b.textContent===w).click(); assert.equal(bank().length,0,'since v114 the last word drops in by itself'); built++; press('next') }
    else if(btns().some(b=>b.textContent.includes('I said it'))){ press('I said it'); if(missFirst){ missFirst=false; press('Not yet') } else press('Got it') }
    else press('next') } return {n,built} }
let r=await round(true); assert.equal(r.n,25); assert.equal(r.built,5); assert.match(text(),/19 \/ 20/);
assert.deepEqual(Object.keys(S.srs),D.pairs.slice(0,5).map(p=>'opp:'+p.id)); assert.ok(Object.values(S.srs).every(x=>x.ivl===1&&x.due>Date.now())); assert.equal(S.d6[Object.keys(S.d6)[0]].op,1);
assert.deepEqual(app.pick(D.pairs,5).map(p=>p.id),D.pairs.slice(5,10).map(p=>p.id)); S.srs['opp:'+D.pairs[3].id].due=1; assert.equal(app.pick(D.pairs,5)[0].id,D.pairs[3].id); console.log('round ok: 25 steps, score, review dates, due pairs first');
app.qa(); r=await round(false); assert.equal(r.n,10); assert.match(text(),/10 \/ 10/); console.log('question round ok');
/* English off hides the English of a question; the switch shows it */
app.qa(); await wait(); const Q=D.pairs.flatMap(p=>p.q).find(q=>text().includes(q.qEn)); assert.equal(Q,undefined); press('English: off'); assert.ok(D.pairs.flatMap(p=>p.q).some(q=>text().includes(q.qEn))); assert.equal(S.set.th108en,true); console.log('English switch ok');
app.list(); assert.equal(sbody.all(k=>k.className==='z112row').length,45); app.pats(); assert.equal(sbody.all(k=>k.tag==='h2').length,7); assert.ok(said.length>40); console.log('lists ok; ALL PASS');
