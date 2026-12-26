// v115 check: presses the buttons of every page for real (a finger on the phone, the mouse on the laptop), right on their words, and looks for
//   (1) a word card that opens although a button was pressed, (2) a press that never reaches its button, (3) a button with something lying on top of it, (4) page errors.
// Needs the same local copy as t114 (src/tests/README-114.txt).   node src/tests/press115.mjs PORT PART/PARTS OUT.json [presses per page] [phone]
import { createRequire } from 'node:module'; import fs from 'node:fs';
const require=createRequire(import.meta.url), {chromium}=require('playwright');
const [,,PORT='8890',PART='1/1',OUT='',CLICKS='8',PHONE='']=process.argv, [pi,pn]=PART.split('/').map(Number);
const state=JSON.parse(fs.readFileSync(new URL('./state-mid.json',import.meta.url),'utf8'));
const b=await chromium.launch(), ctx=await b.newContext(Object.assign({viewport:PHONE?{width:390,height:844}:{width:1366,height:768},serviceWorkers:'block',reducedMotion:'reduce'},PHONE?{hasTouch:true,isMobile:true}:{}));
await ctx.addInitScript(s=>{ if(!localStorage.getItem('bensvn.progress.v1')) localStorage.setItem('bensvn.progress.v1',s) },JSON.stringify(state));
const pg=await ctx.newPage(), errs=[]; pg.on('pageerror',e=>errs.push(String(e).slice(0,200))); pg.on('dialog',d=>d.dismiss().catch(()=>{}));
await pg.goto(`http://localhost:${PORT}/`); await pg.waitForFunction(()=>window.__T&&__T("!!(Z27&&Z27.units&&Z27.units.length&&AUD.idx&&Z103.w)"),null,{timeout:30000}); await pg.waitForTimeout(1200);
await pg.evaluate(()=>{ __T(`zSay=function(t,o){ if(o&&o.onend) setTimeout(o.onend,15); return true }; speak=function(t,o){ if(o&&o.onend) setTimeout(o.onend,15); return true }; window.print=function(){}; window.open=function(){ return null }; ''`);
  window.addEventListener('click',e=>{ window.__c={t:e.target,b:null} },true); });
const entries=await pg.evaluate(()=>__T(`(function(){ var L=[]; 'hub home prac fc story more prog listen tones van quest today opposites'.split(' ').forEach(function(v){ L.push(['view '+v,"location.hash='"+v+"'"]) });
  z74Items().forEach(function(g,a){ g[1].forEach(function(x,c){ L.push(['room '+x[1],'z74Items()['+a+'][1]['+c+'][4]()']) }) });
  z12Stops().forEach(function(s,i){ L.push(['day '+s.k,'z12Stops()['+i+'].run(function(){})']) });
  Z27.units.forEach(function(u,i){ L.push(['unit '+(i+1),'z27Unit('+i+',function(){})']) });
  z61All&&zStories().forEach(function(s,i){ s.ch.forEach(function(c,j){ if(j<3) L.push(['story '+s.id+':'+j,'z61Read(zStories()['+i+'],'+j+')']) }) });
  try{ z61All().forEach(function(s,i){ L.push(['reader '+(s.id||i),'(function(){ var s=z61All()['+i+']; z61Read(s,0) })()']) }) }catch(e){}
  return L })()`));
const mine=entries.filter((_,i)=>i%pn===pi-1), res={pages:0,presses:0,card:{},lost:{},cover:{},errs}; let seed=11; const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
for(const [name,code] of mine){ const e0=errs.length; await pg.evaluate(()=>__T("try{closeSheet()}catch(e){}; try{z80Hide()}catch(e){}; ''")); await pg.evaluate(c=>__T('(function(){ try{ '+c+' }catch(e){ return String(e) } })()'),code).then(r=>{ if(r) errs.push(name+': '+r) }); await pg.waitForTimeout(260); res.pages++; const done=[];
  for(let k=0;k<+CLICKS;k++){ const p=await pg.evaluate(([r,done])=>{ const sh=document.querySelector('#sheet'), root=sh&&!sh.hidden?sh:document.body, vis=e=>{ const q=e.getBoundingClientRect(); return q.width>0&&q.height>0&&!e.disabled&&getComputedStyle(e).visibility!=='hidden' }; try{ __T('z80Hide()') }catch(e){}
      const B=[...root.querySelectorAll('button,a[href^="#"]')].filter(vis).filter(x=>!x.closest('.z80pop,details:not([open])')&&!x.matches('.z80w')&&!/^(start over|delete|xóa|log ?out|sign out|reset|remove)/i.test((x.innerText||x.getAttribute('aria-label')||'').trim())&&!/mic|rec\b|record/i.test(x.className+' '+(x.innerText||'').slice(0,20)));
      const key=x=>(x.className+'|'+(x.innerText||x.getAttribute('aria-label')||'').trim()).slice(0,60); let L=B.filter(x=>!done.includes(key(x))); if(!L.length) return null; const pr=L.filter(x=>/primary/.test(x.className)), x=(pr.length&&r[0]<.35)?pr[pr.length-1]:L[Math.floor(r[1]*L.length)];
      x.scrollIntoView({block:'center'}); const tw=document.createTreeWalker(x,4); let n,q=null,g0=null; while((n=tw.nextNode())&&!q){ if(!/[\p{L}]{2}/u.test(n.nodeValue)) continue; const g=document.createRange(), m=/[\p{L}]{2,}/u.exec(n.nodeValue); g.setStart(n,m.index); g.setEnd(n,m.index+m[0].length); const c=g.getBoundingClientRect(); const o=x.getBoundingClientRect(), cx=c.x+c.width/2, cy=c.y+c.height/2; if(c.width>2&&c.height>2&&cx>o.x+6&&cx<o.right-6&&cy>o.y+6&&cy<o.bottom-6){ q=c; g0=g; break } } if(!q) q=x.getBoundingClientRect();
      window.__b=x; window.__m=()=>{ const c=(n&&n.isConnected&&g0?g0:x).getBoundingClientRect(); return [c.x+c.width/2,c.y+c.height/2] };
      const X=q.x+q.width/2, Y=q.y+q.height/2, at=document.elementFromPoint(X,Y); window.__hit=0; x.addEventListener('click',()=>{ window.__hit=1 },{once:true,capture:true}); let ans=false; try{ window.__q=x; ans=__T('!!z114Done(window.__q)') }catch(e){}
      return {X,Y,key:key(x),in:Y>0&&Y<innerHeight&&X>0&&X<innerWidth,top:at&&(at===x||x.contains(at))?'':at?(at.tagName+'.'+String(at.className).slice(0,30)):'nothing',ans} },[[rnd(),rnd()],done]);
    if(!p) break; done.push(p.key); for(let i=0,l='';i<25;i++){ const m=await pg.evaluate(()=>window.__m()); if(m.join()===l){ p.X=m[0]; p.Y=m[1]; break } l=m.join(); await pg.waitForTimeout(40) } Object.assign(p,await pg.evaluate(([X,Y])=>{ const x=window.__b, at=document.elementFromPoint(X,Y); return {in:Y>0&&Y<innerHeight&&X>0&&X<innerWidth,top:at&&(at===x||x.contains(at))?'':at?(at.tagName+'.'+String(at.className).slice(0,30)):'nothing'} },[p.X,p.Y])); const lab=name+' · '+p.key.replace(/\s+/g,' '); if(!p.in){ continue } if(p.top){ res.cover[lab]=p.top; continue } if(PHONE) await pg.touchscreen.tap(p.X,p.Y); else await pg.mouse.click(p.X,p.Y); await pg.waitForTimeout(+process.env.WAIT||110); res.presses++;
    const r=await pg.evaluate(()=>({hit:window.__hit,card:(document.querySelector('.z80pop .z61pw b')||{}).textContent||''})); if(!r.hit&&!p.ans) res.lost[lab]=1; if(r.card&&!p.ans) res.card[lab]=r.card }
  if(errs.length>e0) (res.where=res.where||{})[name]=errs.slice(e0) }
if(OUT) fs.writeFileSync(OUT,JSON.stringify(res,null,1)); console.log(PART,PHONE||'laptop','pages',res.pages,'presses',res.presses,'cards',Object.keys(res.card).length,'lost',Object.keys(res.lost).length,'covered',Object.keys(res.cover).length,'errors',errs.length); await b.close();
