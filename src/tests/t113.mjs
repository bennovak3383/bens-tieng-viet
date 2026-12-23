// v113: "Save a copy of my progress". No browser needed:  node src/tests/t113.mjs
// Runs block 113 of index.html on a small stand-in page: computer download, phone share sheet, cancelled share, and place on the Progress tab.
import fs from 'node:fs'; import path from 'node:path'; import assert from 'node:assert/strict'; import { fileURLToPath } from 'node:url';
const R=path.join(path.dirname(fileURLToPath(import.meta.url)),'../..'), rd=f=>fs.readFileSync(path.join(R,f),'utf8'), html=rd('index.html');
assert.ok(html.includes(rd('src/v7/v7.js'))); assert.equal(JSON.parse(rd('data/ver.json')).v,+html.match(/var Z99V=(\d+)/)[1]);
const block=html.slice(html.lastIndexOf('/* ===== 113:'),html.indexOf('\ngo(location.hash',html.lastIndexOf('/* ===== 113:')));
async function scene({ua,share,abort}){
  const S={set:{},srs:{'opp:1':{ivl:3}},me:{name:'Ben'}}, saved=[], links=[], files=[]; let blob=null;
  const h=(tag,at,kids)=>({tag,...at,kids:[].concat(kids||[]),click(){ links.push(this.download) },remove(){}});
  const prog={kids:[],insertBefore(n,b){ this.kids.push([n,b]) }}, fresh={id:'z31fresh'};
  const $=s=>s==='#z-prog'?prog:s==='#z31fresh'?fresh:s==='#z113'?(prog.kids[0]||null):null;
  const nav={userAgent:ua,canShare:share?()=>true:undefined,share:async o=>{ files.push(o.files[0]); if(abort){ const e=new Error('x'); e.name='AbortError'; throw e } }};
  const url={createObjectURL:b=>{ blob=b; return 'blob:x' },revokeObjectURL(){}};
  const a=new Function('S','h','$','navigator','URL','document','save','setTimeout','Z99V','z8RenderProg',block+'\nreturn {render:z8RenderProg,name:z113Name}')(S,h,$,nav,url,{body:{appendChild(){}}},()=>saved.push(1),()=>{},113,()=>{});
  a.render(); a.render(); assert.equal(prog.kids.length,1,'one panel only'); assert.equal(prog.kids[0][1],fresh,'above Start over');
  const p=prog.kids[0][0], btn=p.kids.find(k=>k.tag==='button'), msg=p.kids[p.kids.length-1], before=JSON.stringify(S);
  btn.onclick(); await new Promise(r=>setImmediate(r)); await new Promise(r=>setImmediate(r));
  return {S,before,saved,links,files,blob,msg,name:a.name()} }
let r=await scene({ua:'Macintosh',share:true}); assert.deepEqual(r.links,[r.name]); assert.equal(r.files.length,0);
let j=JSON.parse(await r.blob.text()); assert.deepEqual(j.state,JSON.parse(r.before)); assert.equal(j.v,113); assert.ok(!/code/i.test(Object.keys(j).join())); assert.match(r.name,/^tieng-viet-progress-\d{4}-\d\d-\d\d\.json$/); assert.ok(r.S.set.copy113); assert.match(r.msg.textContent,/Copy made/); console.log('computer: file downloads and holds the progress');
r=await scene({ua:'iPhone',share:true}); assert.equal(r.links.length,0); assert.equal(r.files[0].name,r.name); assert.match(r.msg.textContent,/Copy made/); console.log('phone: share sheet gets the file');
r=await scene({ua:'iPhone',share:true,abort:true}); assert.equal(r.saved.length,0); assert.equal(JSON.stringify(r.S),r.before); assert.match(r.msg.textContent,/Not saved/); console.log('cancelled: nothing changed');
r=await scene({ua:'iPhone',share:false}); assert.deepEqual(r.links,[r.name]); console.log('older phone: falls back to a download; ALL PASS');
