// small bridge: lets the older Python tests drive the Playwright that is installed for Node (nothing is installed)
const {chromium,firefox,webkit}=require('playwright'), rl=require('readline'); const O=new Map(); let N=0;
const KINDS=['Page','BrowserContext','Browser','Locator','FrameLocator','ElementHandle','JSHandle','Response','Request','Route','ConsoleMessage','Dialog','Keyboard','Mouse','Touchscreen','Frame','Download','APIRequestContext','APIResponse','Error','BrowserType','Clock'];
const send=o=>process.stdout.write(JSON.stringify(o)+'\n');
function reg(o,t){ if(!o.__sid){ try{ Object.defineProperty(o,'__sid',{value:++N,enumerable:false}) }catch(e){ N++; O.set(N,o); return {$o:N,t} } O.set(o.__sid,o) } return {$o:o.__sid,t} }
const kind=v=>(v&&v.constructor&&v.constructor.name||'').replace(/^_/,'').replace(/\d+$/,'');
function enc(v){ if(v===undefined||v===null) return null; if(typeof v==='function') return null; if(typeof v!=='object') return typeof v==='bigint'?Number(v):v; if(Buffer.isBuffer(v)) return {$b:v.toString('base64')}; if(Array.isArray(v)) return v.map(enc); if(v instanceof Error) return {$e:v.message,n:v.name,s:v.stack||''}; const t=kind(v); if(KINDS.includes(t)) return reg(v,t); if(v instanceof Map||v instanceof Set) return [...v].map(enc); if(v instanceof Date) return v.toISOString(); if(t&&t!=='Object') return null; const o={}; for(const k in v) o[k]=enc(v[k]); return o }
function dec(v){ if(v===null||typeof v!=='object') return v; if(Array.isArray(v)) return v.map(dec); if(v.$o) return O.get(v.$o); if(v.$re!==undefined) return new RegExp(v.$re,v.f||''); if(v.$b!==undefined) return Buffer.from(v.$b,'base64'); const o={}; for(const k in v) o[k]=dec(v[k]); return o }
const norm=e=>{ e=e.trim(); if(/^(async)?\s*function(\s|\()/.test(e)) e='('+e+')'; return e };
const inPage=({e,a})=>{ let r=(0,eval)(e); return typeof r==='function'?r(a):r }, onEl=(el,{e,a})=>{ let r=(0,eval)(e); return typeof r==='function'?r(el,a):r };
O.set('pw',{chromium,firefox,webkit});
async function run(d){ const o=d.o==='pw'?O.get('pw'):O.get(d.o); if(!o) throw new Error('object gone '+d.o); const a=(d.a||[]).map(dec), k=dec(d.k||{}), hk=Object.keys(k).length>0; let m=d.m;
  if(d.p){ let v=o[m]; if(typeof v==='function') v=v.call(o); return await v }
  if(m==='evaluate'||m==='evaluateHandle'){ const x={e:norm(a[0]),a:a.length>1?a[1]:k.arg}; const T=kind(o); return (T==='Page'||T==='Frame')?o[m](inPage,x):o[m](onEl,x) }
  if(m==='evaluateAll') return o.evaluateAll(onEl,{e:norm(a[0]),a:a[1]});
  if(m==='waitForFunction'){ const arg=k.arg; delete k.arg; return o.waitForFunction(inPage,{e:norm(a[0]),a:arg},k).then(()=>null) }
  if(m==='on'||m==='once'){ o[m](a[0],v=>send({ev:d.h,v:enc(v)})); return null }
  if(m==='route'){ await o.route(a[0],r=>send({ev:d.h,v:enc(r)})); return null }
  if(m==='addInitScript'){ return o.addInitScript(k.path?{path:k.path}:(a[0]!==undefined?a[0]:k.script)) }
  if(m==='launch'){ delete k.executablePath; return o.launch(k) }
  if(m==='waitForTimeout') return new Promise(r=>setTimeout(r,a[0]));
  if(typeof o[m]!=='function') throw new Error('no method '+m+' on '+(o.constructor&&o.constructor.name)); const r=await o[m](...a,...(hk?[k]:[])); if(m==='newContext'||m==='newPage'){ r.setDefaultTimeout(+process.env.PWT||30000); r.setDefaultNavigationTimeout(20000) } return m==='screenshot'?null:r }
rl.createInterface({input:process.stdin}).on('line',l=>{ let d; try{ d=JSON.parse(l) }catch(e){ return } if(d.m==='__quit'){ process.exit(0) } run(d).then(v=>send({id:d.id,v:enc(v)})).catch(e=>send({id:d.id,e:String(e&&e.message||e).slice(0,900),n:e&&e.name})) }).on('close',()=>process.exit(0));
process.on('unhandledRejection',()=>{});
