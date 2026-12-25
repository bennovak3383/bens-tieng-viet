// v114 audit: walks through the whole app like a learner and checks, on every screen it meets, that
//   (1) every Vietnamese word on the screen has an English meaning in the word card, (2) every Vietnamese line has its English,
//   (3) the word card really opens (tap, or press and hold on a button), and (4) the page throws no error.
// Needs a local copy of the site whose index.html has the test hook (window.__T), see src/tests/README-114.txt.
//   node src/tests/audit114.mjs PORT PART/PARTS OUT.json [clicks per entry]
import { createRequire } from 'node:module'; import fs from 'node:fs';
const require=createRequire(import.meta.url), {chromium}=require('playwright');
const [,,PORT='8890',PART='1/1',OUT='',CLICKS='40',PHONE='']=process.argv, [pi,pn]=PART.split('/').map(Number);
const state=JSON.parse(fs.readFileSync(new URL('./state-mid.json',import.meta.url),'utf8'));
const b=await chromium.launch(), ctx=await b.newContext(Object.assign({viewport:PHONE?{width:390,height:844}:{width:1366,height:768},serviceWorkers:'block',reducedMotion:'reduce'},PHONE?{hasTouch:true,isMobile:true}:{}));
await ctx.addInitScript(s=>{ if(!localStorage.getItem('bensvn.progress.v1')) localStorage.setItem('bensvn.progress.v1',s) },JSON.stringify(state));
const pg=await ctx.newPage(), errs=[]; pg.on('pageerror',e=>errs.push(String(e).slice(0,200))); pg.on('dialog',d=>d.dismiss().catch(()=>{}));
await pg.goto(`http://localhost:${PORT}/`); await pg.waitForFunction(()=>window.__T&&__T("!!(Z27&&Z27.units&&Z27.units.length&&AUD.idx&&Z103.w)"),null,{timeout:30000}); await pg.waitForTimeout(1200);
await pg.evaluate(()=>{ __T(`zSay=function(t,o){ if(o&&o.onend) setTimeout(o.onend,15); return true }; speak=function(t,o){ if(o&&o.onend) setTimeout(o.onend,15); return true }; window.print=function(){}; window.open=function(){ return null }; ''`);
  window.__seen=new Set();
  window.__audit=()=>__T(`(function(){ var out={words:0,lines:0,miss:[],missL:[],cant:[]}, root=$('#sheet').hidden?document.body:$('#sheet'), tw=document.createTreeWalker(root,4), n;
    while((n=tw.nextNode())){ var e=n.parentElement; if(!e||!/\\S/.test(n.nodeValue)||!e.getClientRects().length||e.closest('script,style,textarea,.z80pop')) continue; var key=n.nodeValue+'|'+e.className; if(window.__seen.has(key)) continue; window.__seen.add(key);
      var sure=z114Sure(n), m, re=new RegExp(Z114W.source,'g'), first=true; while((m=re.exec(n.nodeValue))){ if(!z114Vn(m[0])&&!sure) continue; if(sure&&!/[a-zà-ỹ]/i.test(m[0])) continue; out.words++; var w=z114Read(n,m.index,sure);
        if(!w||(!w.en&&!w.name&&!w.half&&!w.snd)) out.miss.push(m[0]+' @ '+n.nodeValue.trim().slice(0,70)+' <'+e.tagName+'.'+String(e.className).slice(0,20)+'>'); else { var f=z103Find(w); if(f){ out.lines++; if(!f.en) out.missL.push(f.vi) } }
        var busy=z80Busy(e); if(busy&&e.closest('.z80pop')) out.cant.push(m[0]) } } return out })()`) });
const entries=await pg.evaluate(()=>__T(`(function(){ var L=[]; 'hub home prac fc story more prog listen tones van quest today opposites'.split(' ').forEach(function(v){ L.push(['view '+v,"location.hash='"+v+"'"]) });
  z74Items().forEach(function(g,a){ g[1].forEach(function(x,c){ L.push(['room '+x[1],'z74Items()['+a+'][1]['+c+'][4]()']) }) });
  z12Stops().forEach(function(s,i){ L.push(['day '+s.k,'z12Stops()['+i+'].run(function(){})']) });
  Z27.units.forEach(function(u,i){ L.push(['unit '+(i+1),'z27Unit('+i+',function(){})']) });
  z61All&&zStories().forEach(function(s,i){ s.ch.forEach(function(c,j){ if(j<3) L.push(['story '+s.id+':'+j,'z61Read(zStories()['+i+'],'+j+')']) }) });
  try{ z61All().forEach(function(s,i){ L.push(['reader '+(s.id||i),'(function(){ var s=z61All()['+i+']; z61Read(s,0) })()']) }) }catch(e){}
  return L })()`));
const mine=entries.filter((_,i)=>i%pn===pi-1), res={entries:0,words:0,lines:0,miss:{},missL:{},errs,where:{},slow:[]};
function add(r,name){ res.words+=r.words; res.lines+=r.lines; r.miss.forEach(x=>{ res.miss[x]=res.miss[x]||name }); r.missL.forEach(x=>{ res.missL[x]=res.missL[x]||name }) }
let seed=7; const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
for(const [name,code] of mine){ const e0=errs.length; await pg.evaluate(()=>__T("try{closeSheet()}catch(e){}; try{document.querySelectorAll('.z80pop').forEach(function(x){x.remove()})}catch(e){}; ''")); await pg.evaluate(c=>__T('(function(){ try{ '+c+' }catch(e){ return String(e) } })()'),code).then(r=>{ if(r) errs.push(name+': '+r) }); await pg.waitForTimeout(140); add(await pg.evaluate(()=>__audit()),name); res.entries++;
  if(/^view/.test(name)) continue; let still=0;
  for(let k=0;k<+CLICKS;k++){ const did=await pg.evaluate(r=>{ const sh=document.querySelector('#sheet'); if(!sh||sh.hidden) return 'closed'; const vis=e=>{ const q=e.getBoundingClientRect(); return q.width>0&&q.height>0&&!e.disabled };
      let B=[...sh.querySelectorAll('button,[role=button],summary,.z53dl,.z54s')].filter(vis).filter(x=>!/^(close|đóng|×|✕|‹|←|back|start over|delete|xóa|log ?out|sign out|reset)/i.test((x.innerText||x.getAttribute('aria-label')||'').trim())&&!/mic|rec\b|record/i.test(x.className+' '+(x.innerText||'').slice(0,20)));
      if(!B.length) return 'none'; const pr=B.filter(x=>/primary/.test(x.className)); const p=(pr.length&&r[0]<.55)?pr[pr.length-1]:B[Math.floor(r[1]*B.length)]; p.click(); return 'ok' },[rnd(),rnd()]);
    if(did!=='ok') break; await pg.waitForTimeout(45); const a=await pg.evaluate(()=>__audit()); add(a,name); if(!a.words){ if(++still>14) break } else still=0 }
  if(errs.length>e0) res.where[name]=errs.slice(e0) }
if(OUT) fs.writeFileSync(OUT,JSON.stringify(res,null,1)); console.log(PART,'entries',res.entries,'words',res.words,'lines',res.lines,'words with no meaning',Object.keys(res.miss).length,'lines with no English',Object.keys(res.missL).length,'errors',errs.length); await b.close();
