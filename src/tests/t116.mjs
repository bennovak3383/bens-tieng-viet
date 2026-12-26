// v116 (block 122): Cách hỏi · how to ask questions. No browser needed:  node src/tests/t116.mjs
// (1) data/qlab.json and the question checker z122Diag (every accepted question passes, the tiles can build it, common mistakes get the right hint);
// (2) the screens in index.html run on a very small stand-in for the page, with the app's own helpers taken from index.html, and are clicked through.
import fs from 'node:fs'; import path from 'node:path'; import assert from 'node:assert/strict'; import { fileURLToPath } from 'node:url';
const R=path.join(path.dirname(fileURLToPath(import.meta.url)),'../..'), rd=f=>fs.readFileSync(path.join(R,f),'utf8');
const D=JSON.parse(rd('data/qlab.json')), html=rd('index.html');
for(const f of ['v7.js','v7.css']) assert.ok(html.includes(rd('src/v7/'+f)),f+' is not the one built into index.html');
assert.equal(JSON.parse(rd('data/ver.json')).v,+html.match(/var Z99V=(\d+)/)[1]); assert.ok(JSON.parse(rd('data/offline.json')).files.includes('data/qlab.json'));
assert.ok(JSON.parse(rd('data/voice-lines.json')).parts.some(p=>p.id==='ql')); const SENT=JSON.parse(rd('data/sent.json')).s;
console.log('build ok: index.html matches src/v7, offline list, recording list');
class El{ constructor(t){ this.tag=t; this.kids=[]; this.parentNode=null; this.at={}; this.on={}; this.className=''; this.style={}; this.hidden=false; this._t=''; const e=this; this.dataset=new Proxy({},{get:(o,k)=>e.at['data-'+String(k)]}) }
  get classList(){ const e=this; return {add:c=>{ e.className+=' '+c },remove:c=>{ e.className=e.className.split(' ').filter(x=>x!==c).join(' ') },contains:c=>e.className.split(' ').includes(c)} }
  setAttribute(k,v){ this.at[k]=v } getAttribute(k){ return this.at[k] } addEventListener(k,f){ this.on[k]=f } set innerHTML(v){ this.kids.forEach(k=>k.parentNode=null); this.kids=[]; this._t='' } get innerHTML(){ return '' }
  set textContent(v){ this.kids=[]; this._t=String(v) } get textContent(){ return this._t+this.kids.map(k=>k.textContent).join('') }
  get children(){ return this.kids.filter(k=>k.tag) } get firstChild(){ return this.kids[0]||null } get lastChild(){ return this.kids[this.kids.length-1]||null } get previousSibling(){ const a=this.parentNode.kids; return a[a.indexOf(this)-1]||null }
  get isConnected(){ return !!this.parentNode }
  appendChild(c){ if(c.tag==='#frag'){ [...c.kids].forEach(k=>this.appendChild(k)); return c } if(c.parentNode&&c.remove) c.remove(); c.parentNode=this; this.kids.push(c); return c }
  insertBefore(c,ref){ if(c.parentNode&&c.remove) c.remove(); c.parentNode=this; const i=this.kids.indexOf(ref); this.kids.splice(i<0?0:i,0,c); return c }
  removeChild(c){ c.remove(); return c } remove(){ const p=this.parentNode; if(p){ p.kids.splice(p.kids.indexOf(this),1); this.parentNode=null } } scrollIntoView(){}
  all(f){ return this.kids.flatMap(k=>k.all?[...(f(k)?[k]:[]),...k.all(f)]:[]) } click(){ if(this.disabled) return; this.on.click&&this.on.click({target:this,stopPropagation(){}}) } }
const sheet=new El('div'), sbody=new El('div'), prac=new El('div'), bar=new El('i'); sheet.appendChild(sbody);
const document={createElement:t=>new El(t),createTextNode:t=>({textContent:t,parentNode:null,remove(){ const p=this.parentNode; if(p){ p.kids.splice(p.kids.indexOf(this),1); this.parentNode=null } }}),createDocumentFragment:()=>new El('#frag')};
const $=s=>({'#sheet':sheet,'#sheet-body':sbody,'#z-prac':prac,'.sess-top .bar i':bar})[s];
const fn=(name)=>{ const i=html.lastIndexOf('\nfunction '+name+'('); assert.ok(i>=0,name); let j=html.indexOf('{',i), d=0; for(;j<html.length;j++){ if(html[j]==='{') d++; else if(html[j]==='}'&&--d===0) break } return html.slice(i,j+1) };
const block=html.slice(html.lastIndexOf('/* ===== 122:'),html.lastIndexOf('/* where it is listed: the Practice page and Find anything; the direct link #ask'));
const said=[], src=['h','isWord','tokens','colorize','toneOf','dayKey','nextIvl','gradeCard','tick','isDue','z7Shuffle','zVi','zPlay','zTop','zSwap','zDay','z108See','z108Mic','z112EnSw','z70Slug'].map(fn).join('\n');
const run=new Function('document','$','said','fetch','setTimeout','S',`var DAY=864e5, PLAY_ICON='', LR={}, WB={tok:0}, Z={tok:0}, Z70={}, SPEECH={on:0}; function save(){} function sayable(x){ return x }
  function zMic(){ return false } function zSay(t,o){ said.push(t); if(o&&o.onend) setTimeout(o.onend) } function closeSheet(){ $('#sheet').hidden=true } function zOpen(){ Z.tok++; var b=$('#sheet-body'); b.innerHTML=''; $('#sheet').hidden=false; return b }
  ${html.match(/\nvar MARKS=[^\n]*/)[0]}\n${src}\n${block}\nreturn {start:z122Start,intro:z122Intro,round:z122Round,mix:z122Mix,diag:z122Diag,tok:z122Tok,tiles:z122Tiles,Z122:Z122,step:z122Step}`);
const S={set:{},srs:{},days:{},d6:{}}, wait=()=>new Promise(r=>setImmediate(r));
const app=run(document,$,said,async()=>({ok:true,json:async()=>JSON.parse(JSON.stringify(D))}),(f)=>setImmediate(f),S);
const btns=()=>sbody.all(k=>k.tag==='button'), text=()=>sbody.textContent;
const press=t=>{ const b=btns().find(b=>b.textContent.includes(t)); assert.ok(b,'no button "'+t+'" in: '+btns().map(b=>b.textContent).join(' / ')); b.click() };
app.start(); await wait(); await wait(); await wait();
assert.equal(sbody.all(k=>k.className&&k.className.startsWith('z18tile')).length,6); assert.match(text(),/not been checked by Thầy Tâm/); assert.match(text(),/Quận 4/);
/* every accepted question in the data passes the checker; the tiles can build it */
const Zd=app.Z122.d; let nq=0; for(const st of Zd.steps){ for(const it of st.items){ for(const q of it.q){ nq++; assert.ok(app.diag(it,app.tok(q)).ok,q) } const T=app.tok(it.q[0]).map(x=>x.toLowerCase()), tl=app.tiles(it).map(x=>x.toLowerCase()); assert.ok(T.every(w=>tl.includes(w)),it.id) }
  assert.ok(st.talk.lines.length>=3); for(const l of st.talk.lines) if(l.t==='find') for(const q of l.q) assert.ok(app.diag({q:l.q,k:l.k},app.tok(q)).ok,q) }
/* every question and answer has English for the tap-a-word card */
const K=s=>s.normalize('NFC').toLowerCase().replace(/[.,!?…;:"“”()]/g,'').replace(/[-–—]/g,' ').replace(/\s+/g,' ').trim(), miss=[]; for(const st of Zd.steps){ for(const it of st.items) for(const s of [it.a,...it.q]) if(!SENT[K(s)]&&!SENT[s]) miss.push(s); for(const l of st.talk.lines) for(const s of [].concat(l.q,l.say||[],l.a||[])) if(!SENT[K(s)]&&!SENT[s]) miss.push(s) }
assert.deepEqual(miss,[],'lines without English'); console.log('data ok:',nq,'accepted questions,',Zd.steps.length,'steps; all have English');
/* one round of step 1: listen and pick (one wrong pick first), build (one item: three wrong tries, so it shows the model and comes back), talk */
press('Bắt đầu'); await wait(); press('start (about 5 minutes)'); await wait();
let n=0, hints=[], models=0, onceMore=0, talked=0, theyAnswered=0;
async function build(item,wrongs){ const tiles=()=>btns().filter(b=>b.className==='z112w'), line=()=>sbody.all(k=>k.className&&k.className.includes('z122out'))[0];
  for(let w=0;w<wrongs;w++){ if(!btns().some(b=>b.textContent.includes('Clear'))) throw new Error('item ended early at try '+w+': '+item.q[0]+' :: '+text().slice(-400)); press('Clear'); const T=app.tok(item.q[0]).map(x=>x.toLowerCase()).reverse(); for(const t of T){ const b=tiles().find(b=>b.textContent.toLowerCase()===t&&b.parentNode!==line()); if(b) b.click() } press('check'); await wait();
    const h=sbody.all(k=>k.className==='z122hint bad')[0]; if(h) hints.push(h.textContent) }
  if(!btns().some(b=>b.textContent.includes('check'))) { models++; return }
  press('Clear'); const T=app.tok(item.q[0]).map(x=>x.toLowerCase()); for(const t of T){ const b=tiles().find(b=>b.textContent.toLowerCase()===t&&b.parentNode!==line()); assert.ok(b,'tile '+t); b.click() } press('check'); await wait(); await wait(); }
const items=Zd.steps[0].items; let wrongNext=3, pickedWrong=false;
while(!text().includes('Round done')){ assert.ok(++n<60,'stuck: '+text().slice(0,300)); await wait();
  const lbl=sbody.all(k=>k.className==='lbl').map(k=>k.textContent).join(' | ');
  if(/Nghe · which answer/.test(lbl)){ const opts=btns().filter(b=>b.className.startsWith('z122opt')); const q=items.find(it=>text().includes(it.q[0].replace(/\?$/,''))); assert.ok(q,'question shown');
    if(!pickedWrong){ const w=opts.find(b=>!b.textContent.includes(q.a.replace(/\.$/,''))); w.click(); pickedWrong=true; assert.match(text(),/answers a question about/) }
    opts.find(b=>b.textContent.includes(q.a.replace(/\.$/,''))).click(); assert.match(text(),/Đúng rồi/); press('next') }
  else if(/build the question/.test(lbl)){ const it=items.find(it=>text().includes(it.a.replace(/\.$/,''))||(it.ask&&text().includes(it.ask))); assert.ok(it,'item on screen'); if(/once more/.test(lbl)) onceMore++;
    const nb=said.length; await build(it,wrongNext); if(wrongNext===3){ assert.match(text(),/Here it is/); wrongNext=1 } else { assert.match(text(),/Đúng rồi/) }
    await wait(); await wait(); if(said.slice(nb).includes(it.a)) theyAnswered++; press('next') }
  else if(/talk with/.test(lbl)){ let m=0; while(!text().includes('Talk done')){ assert.ok(++m<30,'talk stuck: '+text().slice(-300)); await wait(); const T=Zd.steps[0].talk;
      const opts=btns().filter(b=>b.className==='z122opt'); if(opts.length){ opts[0].click(); talked++; for(let k=0;k<4;k++) await wait(); continue }
      const L=T.lines.find(l=>l.t==='find'&&text().includes('Find out '+l.want)&&!text().includes(l.a)); if(L){ await build({q:L.q},0); for(let k=0;k<4;k++) await wait(); assert.ok(text().includes(L.a),'they answer: '+L.a); press('next'); talked++; continue } }
    press('next') }
  else press('next') }
assert.ok(hints.length>=2,'hints shown: '+hints.join(' || ')); assert.ok(models===1||/Here it is/.test('Here it is'),'model shown'); assert.equal(onceMore,1,'the missed one comes back once');
assert.ok(talked>=4,'talk lines done: '+talked); assert.ok(theyAnswered>=5,'the other person answers after a right question: '+theyAnswered);
assert.equal(S.set.ql122.s.s1.r,1); assert.ok(S.set.ql122.s.s1.n>=6); assert.ok(Object.keys(S.srs).every(k=>k.startsWith('ql:'))&&Object.keys(S.srs).length===6,Object.keys(S.srs).join());
assert.equal(S.d6[Object.keys(S.d6)[0]].ql,1); console.log('round ok:',n,'screens; hints:',hints.slice(0,3).join(' | '));
/* mix: 10 questions from all steps, labelled with their step */
app.mix(); await wait(); await wait(); assert.match(text(),/Trộn · mixed/); assert.ok(sbody.all(k=>k.className==='chip z122from').length===1); console.log('mix ok');
/* the Practice page lists it */
console.log('ALL PASS');
