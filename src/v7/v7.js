/* ===== Version 7: picture flashcards, stories as stories, simpler tabs ===== */
var C7=null; try{ C7=JSON.parse(document.getElementById('content7').textContent) }catch(e){ C7=null }
var FC=[], FCBY={};
function z7init(){ if(!C7) return; ['fc','fcn'].forEach(function(k){ if(!S[k]||typeof S[k]!=='object'||Array.isArray(S[k])) S[k]={} });
  if(typeof S.set.fcn!=='number') S.set.fcn=15; if(!S.set.fcdir) S.set.fcdir='both'; if(!S.set.fcoff||typeof S.set.fcoff!=='object') S.set.fcoff={}; if(typeof S.set.col7!=='boolean') S.set.col7=false;
  if(!z7init.done){ z7init.done=1; FC=C7.cards; FC.forEach(function(c){ FCBY[c.id]=c });
    var have={}; C6.stories.forEach(function(s){ have[s.id]=1 }); C7.stories.slice().reverse().forEach(function(s){ if(!have[s.id]) C6.stories.unshift(s) });
    for(var k in C7.gloss) if(!C6.gloss[k]) C6.gloss[k]=C7.gloss[k] } }
function z7col(el){ el.classList.toggle('nocolor',!S.set.col7); return el }
function z7ColChip(after){ var b=h('button',{class:'chip','aria-pressed':String(!!S.set.col7),text:'Tone colours',title:'Colour each word by its tone',onclick:function(){ S.set.col7=!S.set.col7; save(); b.setAttribute('aria-pressed',String(S.set.col7)); if(after) after() }}); return b }

/* ---- Stories that read like stories ---- */
function z7Paras(ch){ var out=[], cur=null; ch.lines.forEach(function(l,i){ var dlg=/[“"]/.test(l.vi), brk=i===0||l.p===1||(l.p===undefined&&(dlg||(i>0&&/[“"]/.test(ch.lines[i-1].vi))||cur.length>=4));
    if(brk){ cur=[]; out.push(cur) } cur.push(i) }); return out }
var zOpenStoryLines=zOpenStory;
function z7OpenStory(s,ci,onDone){ var body=zOpen(), tok=Z.tok, ch=s.ch[ci], cid=zChId(s,ci), mode=zRead(cid)?1:0, showEn=false, playing=-1, runId=0;
  body.appendChild(zTop(s.t,null,onDone?null:['Stories',function(){ closeSheet(); location.hash='story' }]));
  body.appendChild(h('div',{class:'stack',style:'gap:4px'},[h('span',{class:'lbl',text:s.ch.length>1?('Chapter '+(ci+1)+' of '+s.ch.length):'Story'}),h('h1',{text:ch.t}),ch.en?h('p',{class:'muted',text:ch.en}):null]));
  if(ch.pic||s.pic) body.appendChild(h('div',{class:'z7pic','aria-hidden':'true',text:ch.pic||s.pic}));
  var modes=h('div',{class:'row'}), story=z7col(h('div',{class:'z7story'})), glossBar=h('div',{class:'zgloss',hidden:true}), after=h('div',{class:'stack'}), sent=[], enEls=[];
  var MODES=[['Listen','Words blurred. Follow the story by ear first.'],['Listen and read','Follow the words while the voice reads.'],['Read alone','No voice. Read it out loud yourself.']];
  var tip=h('p',{class:'small muted',text:MODES[mode][1]});
  MODES.forEach(function(m,mi){ modes.appendChild(h('button',{class:'chip','aria-pressed':String(mi===mode),text:(mi+1)+' · '+m[0],onclick:function(){ mode=mi; stop(); $$('.chip',modes).forEach(function(c,k){ c.setAttribute('aria-pressed',String(k===mi)) }); story.classList.toggle('zblind',mode===0); tip.textContent=m[1]; if(mode<2) playAll(0) }})) });
  function tap(sp,key,phrase,l){ var g=C6.gloss[key], full=!S.w[key]&&z49Focus(cid).length>=Z49.cap; S.tap[key]=(S.tap[key]||0)+1; if(g&&l&&!full){ var w=S.w[key]||(S.w[key]={n:0,reps:0,due:Date.now()}); w.n++; w.vi=l.vi; w.en=l.en||''; w.cid=cid; w.t=s.t } save(); if(full) setTimeout(function(){ glossBar.appendChild(h('div',{class:'small muted',text:'You have your '+Z49.cap+' words for this chapter. That’s enough: use them in your retell.'})) },0);
    $$('.zw.now',story).forEach(function(x){ x.classList.remove('now') }); sp.classList.add('now'); glossBar.hidden=false; glossBar.innerHTML=''; glossBar.appendChild(h('b',{text:phrase})); glossBar.appendChild(document.createTextNode(g?' · '+g:' · no note for this word yet')); try{ glossBar.appendChild(h('button',{class:'chip z50q',text:'? Ask Thầy',onclick:function(){ stop(); z50Ask(l?l.vi:phrase,'story · '+(ch.t||s.t)) }})) }catch(e){} stop(); zSay(phrase.toLowerCase()) }
  z7Paras(ch).forEach(function(idx,pi){ var p=h('p',{class:'z7para'});
    idx.forEach(function(li){ var l=ch.lines[li], sp=h('span',{class:'z7sent'},[zGlossSpans(l.vi,function(a,b,c){ tap(a,b,c,l) })]); sent[li]=sp; p.appendChild(sp); p.appendChild(document.createTextNode(' ')) });
    var en=h('p',{class:'z7en',hidden:!showEn,text:idx.map(function(li){ return ch.lines[li].en||'' }).join(' ')}); enEls.push(en);
    var kids=[h('button',{class:'play z7pp','aria-label':'Play paragraph '+(pi+1),html:PLAY_ICON,onclick:function(){ stop(); playAll(idx[0],idx[idx.length-1]) }}),h('div',{style:'flex:1;min-width:0'},[p,en])];
    if(zMic()) (function(){ var target=idx.map(function(li){ return ch.lines[li].vi }).join(' '), out=h('div',{}), hd=h('p',{class:'small'}), rb=z56Btn({cls:'chip',label:'🎤 Read it',again:'↻ Read again',cap:60000,start:function(){ stop(); out.innerHTML=''; hd.textContent='Recording · read the paragraph, then tap to stop'; out.appendChild(hd); if(!out.isConnected) rb.parentNode.after(out) },interim:function(t){ hd.textContent=t },done:function(res){ if(tok!==Z.tok) return; var j=zJudge(target,res,null,false); out.innerHTML=''; out.appendChild(zHeardView(target,res,j)); zRecSave({kind:'story',ref:cid,target:target,heard:j.heard,score:Math.round(j.score*100)/100,ok:j.ok},res.blob) }}); kids.push(rb) })();
    story.appendChild(h('div',{class:'z7pw'},kids)) });
  function mark(i){ playing=i; sent.forEach(function(r,ri){ if(r) r.classList.toggle('on',ri===i) }); if(i>=0&&sent[i]&&sent[i].scrollIntoView) try{ sent[i].scrollIntoView({block:'center',behavior:'smooth'}) }catch(e){} }
  function stop(){ runId++; ZS.tok++; stopAudio(); try{ if(speechOK) speechSynthesis.cancel() }catch(e){} mark(-1); pb.textContent='▶ Play the chapter' }
  function playAll(from,to){ var my=++runId, i=from||0, end=to==null?ch.lines.length-1:to; pb.textContent='■ Stop';
    (function nx(){ if(my!==runId||tok!==Z.tok) return; if(i>end){ mark(-1); pb.textContent='▶ Play the chapter'; return } mark(i); zSay(ch.lines[i].vi,{onend:function(){ if(my!==runId) return; i++; setTimeout(nx,500) }}) })() }
  var pb=h('button',{class:'btn primary',text:'▶ Play the chapter',onclick:function(){ if(pb.textContent.charAt(0)==='■') stop(); else playAll(0) }});
  story.classList.toggle('zblind',mode===0);
  body.appendChild(modes); body.appendChild(tip);
  body.appendChild(h('div',{class:'row'},[pb,h('button',{class:'chip','aria-pressed':'false',text:'English',onclick:function(e){ showEn=!showEn; enEls.forEach(function(x){ x.hidden=!showEn }); e.target.setAttribute('aria-pressed',String(showEn)) }}),z7ColChip(function(){ z7col(story) }),h('button',{class:'chip',text:'Line by line',title:'The older one-line-at-a-time view',onclick:function(){ stop(); zOpenStoryLines(s,ci,onDone) }})]));
  body.appendChild(gmSpeedRow()); body.appendChild(story); body.appendChild(glossBar);
  if(ch.new&&ch.new.length){ var nw=h('details',{},[h('summary',{class:'small muted',text:'New words in this chapter ('+ch.new.length+')'})]); nw.appendChild(h('div',{class:'row',style:'margin-top:8px'},ch.new.map(function(w){ return h('button',{class:'chip',text:w+' · '+(C6.gloss[w]||''),onclick:function(){ stop(); zSay(w.replace(/\s*\.\.\.\s*/,' ')) }}) }))); body.appendChild(nw) }
  body.appendChild(h('p',{class:'note',text:'You do not need every word. Get the gist and keep going. Tap any word to see it. The first 4 you tap become your words for this chapter: they come back as cards, and you use them when you retell the story.'}));
  body.appendChild(after);
  function fin(){ stop(); var r=S.st[cid]||(S.st[cid]={n:0}); r.n++; r.last=Date.now(); zDay('s'); tick(); save(); if(onDone) onDone(); else { var nx=ci+1<s.ch.length?ci+1:-1; zSwap(body,[h('div',{class:'panel',style:'align-items:center;text-align:center'},[h('span',{class:'lbl',text:'Chapter read'}),h('h1',{text:r.n===1?'Xong rồi!':'Read '+r.n+' times'}),nx>=0?h('button',{class:'btn primary wide',text:'Next chapter: '+s.ch[nx].t,onclick:function(){ zOpenStory(s,nx) }}):h('p',{class:'muted',text:'That was the last chapter of this story.'}),h('button',{class:'btn wide',text:'Back to stories',onclick:function(){ closeSheet(); location.hash='story' }})])]) } }
  function questions(){ stop(); var qi=0; (function ask(){ if(tok!==Z.tok) return; after.innerHTML=''; if(qi>=ch.qs.length){ fin(); return } var q=ch.qs[qi], view=h('div',{}), out=h('div',{class:'stack'},[view]), hd=h('p',{class:'heard'}), shownA=false, tapq=zMic()?z56Btn({cls:'btn primary',label:'🎤 Tap to answer',again:'↻ Answer again',start:function(){ hd.textContent='Recording… answer, then tap to stop' },interim:function(t){ hd.textContent=t },done:function(res){ if(tok!==Z.tok) return; hd.textContent=''; var j=zJudge(q.a,res,null,false); view.innerHTML=''; view.appendChild(zHeardView(q.a,res,j)); zRecSave({kind:'story',ref:cid,target:q.a,prompt:q.q,heard:j.heard,score:Math.round(j.score*100)/100,ok:j.ok},res.blob); if(!shownA){ shownA=true; show() } }}):null;
      function show(){ out.appendChild(h('div',{class:'panel rf-reveal'},[h('div',{class:'row',style:'flex-wrap:nowrap'},[h('div',{style:'flex:1;min-width:0'},[zVi(q.a,20),q.aEn?h('div',{class:'small muted',text:q.aEn}):null]),zPlay(q.a)])])); out.appendChild(h('button',{class:'btn primary wide',id:'rf-next',text:qi+1<ch.qs.length?'Next question':'Finish the chapter',onclick:function(){ qi++; ask() }})) }
      after.appendChild(h('div',{class:'panel'},[h('span',{class:'lbl',text:'About the story · '+(qi+1)+' of '+ch.qs.length+' · answer out loud'}),h('div',{class:'row',style:'flex-wrap:nowrap'},[h('div',{style:'flex:1;min-width:0'},[zVi(q.q,22),h('div',{class:'small muted',text:q.en||''})]),zPlay(q.q)]),hd,
        zMic()?tapq:null,h('button',{class:'btn'+(zMic()?'':' primary'),text:'Show the answer',onclick:function(e){ e.target.remove(); if(tapq) tapq.z56.kill(); if(!shownA){ shownA=true; zSay(q.a); show() } }})]));
      after.appendChild(out); try{ after.scrollIntoView({block:'start',behavior:'smooth'}) }catch(e){}
      zSay(q.q,{onend:function(){ if(tok!==Z.tok||!zMic()) return; hd.textContent='Your turn · tap, answer out loud, tap again' }}) })() }
  body.appendChild(h('button',{class:'btn primary wide',text:ch.qs&&ch.qs.length?'I read it · questions about the story':'I read it · finish',onclick:function(e){ e.target.remove(); if(ch.qs&&ch.qs.length) questions(); else fin() }}));
  if(mode<2) setTimeout(function(){ if(tok===Z.tok&&playing<0) playAll(0) },500) }
zOpenStory=z7OpenStory;

/* ---- Picture flashcards (Anki-style: Again / Hard / Good / Easy) ---- */
function fcDirs(){ return S.set.fcdir==='both'?['l','p']:[S.set.fcdir] }
function fcOn(c){ return !S.set.fcoff[c.c] }
function fcNewToday(){ return S.fcn[dayKey()]||0 }
function fcStartOfDay(){ var d=new Date(); d.setHours(0,0,0,0); return d.getTime() }
function fcCounts(cat){ var now=Date.now(), due=0, seen=0, learned=0, total=0, sod=fcStartOfDay(); FC.forEach(function(c){ if(cat?c.c!==cat:!fcOn(c)) return; total++; var any=false, all=true; fcDirs().forEach(function(d){ var st=S.fc[c.id+'|'+d]; if(st){ any=true; if(st.due<=now) due++; if(!(st.ivl>=1)) all=false } else all=false }); if(any) seen++; if(any&&all) learned++ }); return {due:due,seen:seen,learned:learned,total:total} }
function fcFresh(){ var out=[], sod=fcStartOfDay(), dirs=fcDirs(); FC.forEach(function(c){ if(!fcOn(c)) return; var l=S.fc[c.id+'|l'], p=S.fc[c.id+'|p'];
    if(dirs.length===2){ if(!l) out.push(c.id+'|l'); else if(!p&&l.first<sod) out.push(c.id+'|p') } else if(!S.fc[c.id+'|'+dirs[0]]) out.push(c.id+'|'+dirs[0]) });
  var by={}, order=[]; out.forEach(function(k){ var c=FCBY[k.split('|')[0]].c; if(!by[c]){ by[c]=[]; order.push(c) } by[c].push(k) }); var rr=[], more=true; for(var r=0;more;r++){ more=false; order.forEach(function(c){ if(by[c][r]){ rr.push(by[c][r]); more=true } }) }
  return rr }
function fcQueue(max){ var now=Date.now(), due=[]; FC.forEach(function(c){ if(!fcOn(c)) return; fcDirs().forEach(function(d){ var k=c.id+'|'+d, st=S.fc[k]; if(st&&st.due<=now) due.push(k) }) });
  due.sort(function(a,b){ return S.fc[a].due-S.fc[b].due }); var fresh=fcFresh().slice(0,Math.max(0,S.set.fcn-fcNewToday())), q=[], i=0, j=0;
  while(i<due.length||j<fresh.length){ for(var k=0;k<3&&i<due.length;k++) q.push(due[i++]); if(j<fresh.length) q.push(fresh[j++]) }
  return max?q.slice(0,max):q }
function fcViEl(text,size){ return z7col(h('div',{class:'fcvi',style:size?'font-size:'+size+'px':''},[colorize(text,false)])) }
function fcSession(onDone,max){ var body=zOpen(), tok=Z.tok, queue=fcQueue(max||0), i=0, done=0, right=0, first={}, total=queue.length;
  body.appendChild(zTop('Thẻ · cards',0,onDone?null:['Cards',function(){ closeSheet(); location.hash='fc' }])); try{ z82Speed(body) }catch(e){}   /* v82: the speed buttons fold into one */
  function end(){ document.onkeydown=null; zDay('fc'); tick(); save(); var c=fcCounts(), tomorrow=0, t=fcStartOfDay()+2*DAY; for(var k in S.fc) if(S.fc[k].due<t&&FCBY[k.split('|')[0]]) tomorrow++;
    zSwap(body,[h('div',{class:'panel',style:'align-items:center;text-align:center'},[h('span',{class:'lbl',text:'Cards done for now'}),h('div',{class:'score',text:right+' / '+done}),h('p',{class:'muted',text:'Right first time. '+c.learned+' of '+c.total+' cards learned. About '+tomorrow+' due by tomorrow.'}),h('button',{class:'btn primary wide',id:'rf-next',text:onDone?'Next part':'Done',onclick:function(){ if(onDone) onDone(); else { closeSheet(); location.hash='fc' } }})])]) }
  if(!queue.length){ zSwap(body,[h('div',{class:'panel'},[h('p',{text:'Nothing due and no new cards left for today. Come back tomorrow, or raise “new cards a day” on the Cards page.'}),h('button',{class:'btn primary wide',text:onDone?'Next part':'Done',onclick:function(){ if(onDone) onDone(); else closeSheet() }})])]); return }
  function next(){ if(tok!==Z.tok) return; if(i>=queue.length) return end(); var bar=$('.sess-top .bar i',body); if(bar) bar.style.width=Math.round(i/queue.length*100)+'%';
    var key=queue[i], cid=key.split('|')[0], dir=key.split('|')[1], c=FCBY[cid], st=S.fc[key], isNew=!st, shown=false, fcr=null, out=h('div',{class:'stack'}), ctl=h('div',{class:'stack'});
    var front=h('div',{class:'panel fcard'});
    if(dir==='l'){ var hid=h('div',{class:'fchide',hidden:true},[fcViEl(c.vi)]);
      front.appendChild(h('span',{class:'lbl',text:(isNew?'New · ':'')+'Listen · what does it mean?'})); front.appendChild(h('button',{class:'fcbig',html:PLAY_ICON,'aria-label':'Play again',onclick:function(){ zSay(c.vi) }})); front.appendChild(hid);
      front.appendChild(h('button',{class:'chip',text:'Show the word',onclick:function(e){ hid.hidden=false; e.target.remove() }})) }
    else { front.appendChild(h('span',{class:'lbl',text:(isNew?'New · ':'')+'Say it in Vietnamese, out loud'})); front.appendChild(z12Pic(c.vi,'')); front.appendChild(h('div',{class:'muted',text:c.en}));
      /* 55: tap to record, tap to stop, record again as often as you like; the last try is what goes to the teacher */
      if(zMic()){ var hd=h('p',{class:'heard'}), view=h('div',{style:'width:100%'}), rb=h('button',{class:'btn primary wide z55rec',text:'🎤 Tap to record'}); fcr={on:false,last:null};
        fcr.stop=function(){ if(!fcr.on) return; fcr.on=false; SPEECH.fast=0; try{ if(SPEECH.cur) SPEECH.cur.abort() }catch(e){} try{ if(fcr.mr){ fcr.mr.onstop=null; fcr.mr.stop(); fcr.mr=null } }catch(e){} rb.classList.remove('on'); rb.textContent=fcr.last?'↻ Record again':'🎤 Tap to record'; hd.textContent='' };
        rb.onclick=function(){ if(tok!==Z.tok) return; if(fcr.on){ fcr.user=true; var tries=0; (function end(){ if(!fcr.on) return; if(fcr.mr){ try{ fcr.mr.stop() }catch(e){} } else if(SPEECH.cur) SPEECH.cur.stop(); else if(tries++<10) setTimeout(end,150) })(); return }
          var my=fcr; my.on=true; my.user=false; try{ stopAudio() }catch(e){} view.innerHTML='';
          function shut(){ my.on=false; my.mr=null; rb.classList.remove('on'); rb.classList.remove('primary'); rb.textContent='↻ Record again'; hd.textContent='' }
          /* if speech recognition gives up by itself (no connection, some phones), keep recording the sound until the learner taps stop */
          function plain(){ try{ if(!SPEECH.stream||!window.MediaRecorder) return false; var ch=[], mr=new MediaRecorder(SPEECH.stream); mr.ondataavailable=function(e){ if(e.data&&e.data.size) ch.push(e.data) };
            mr.onstop=function(){ if(tok!==Z.tok||!rb.isConnected) return; var bl=new Blob(ch,{type:mr.mimeType||'audio/webm'}), au=h('audio',{controls:'controls',style:'width:100%'}); try{ au.src=URL.createObjectURL(bl) }catch(e){} shut();
              view.innerHTML=''; view.appendChild(h('div',{class:'panel zheard'},[h('span',{class:'lbl',text:'Your recording'}),au,h('p',{class:'small muted',text:'Listen to yourself, then show the answer and compare.'})])); my.last={res:{blob:bl,alts:[]},j:{heard:'',score:0,ok:false}} };
            mr.start(); my.mr=mr; setTimeout(function(){ try{ if(my.mr===mr&&mr.state!=='inactive') mr.stop() }catch(e){} },20000); return true }catch(e){ return false } } hd.textContent='Recording… say it, then tap to stop'; rb.textContent='■ Tap to stop'; rb.classList.add('on'); Z56.arm=true; SPEECH.fast=60000;
          zHear(20000,function(t){ if(my.on&&t) hd.textContent=t }).then(function(res){ SPEECH.fast=0; if(!my.on||tok!==Z.tok||!rb.isConnected) return; if(!my.user&&!(res.alts||[]).length&&res.total<15000&&plain()) return; shut();
            var j=zJudge(c.vi,res,null,false); view.innerHTML=''; view.appendChild(zHeardView(c.vi,res,j)); my.last={res:res,j:j} }) };
        front.appendChild(rb); front.appendChild(hd); front.appendChild(view) } }
    function reveal(){ if(shown) return; shown=true; ctl.innerHTML=''; if(fcr) fcr.stop();
      out.appendChild(h('div',{class:'panel fcback rf-reveal'},[z12Pic(c.vi,'sm'),h('div',{class:'row',style:'justify-content:center;flex-wrap:nowrap'},[fcViEl(c.vi),zPlay(c.vi)]),h('div',{class:'fcen',text:c.en}),
        c.xv?h('div',{class:'fcex'},[h('div',{class:'row',style:'flex-wrap:nowrap;justify-content:center'},[fcViEl(c.xv,19),zPlay(c.xv)]),h('div',{class:'small muted',text:c.xe})]):null]));
      /* v82: two buttons by default (Again / Got it = "Good"); the four Anki buttons are one tap away and the choice is remembered (S.set.fcg4) */
      var gr=h('div',{class:'fcgrade'}), more=h('button',{class:'z82more'});
      function grades(){ gr.innerHTML=''; var four=!!S.set.fcg4; gr.classList.toggle('two',!four); (four?[['Again',0,'1'],['Hard',1,'2'],['Good',2,'3'],['Easy',3,'4']]:[['Again',0,'1'],['Got it',2,'3']]).forEach(function(b){ var n=nextIvl(st?{ivl:st.ivl,ease:st.ease,reps:st.reps,lapses:st.lapses}:null,b[1]);
        gr.appendChild(h('button',{class:'btn fcg'+b[1],onclick:function(){ grade(b[1]) }},[h('b',{text:b[0]}),h('small',{text:(n.ivl===0?'<10 min':ivlLabel(n.ivl))+' · '+b[2]})])) }); more.textContent=four?'Fewer choices · just Again / Got it':'More choices · Hard / Easy' }
      more.onclick=function(){ S.set.fcg4=S.set.fcg4?0:1; save(); grades() }; grades();
      out.appendChild(gr); out.appendChild(more); zSay(c.vi); try{ out.scrollIntoView({block:'nearest',behavior:'smooth'}) }catch(e){} }
    function grade(g){ if(fcr){ fcr.stop(); var lr=fcr.last; if(lr&&lr.res&&lr.res.blob){ try{ zRecSave({kind:'card',ref:cid,target:c.vi,heard:lr.j.heard,score:Math.round(lr.j.score*100)/100,ok:lr.j.ok},lr.res.blob) }catch(e){} } } var n=nextIvl(st?{ivl:st.ivl,ease:st.ease,reps:st.reps,lapses:st.lapses}:null,g); n.due=n.ivl===0?Date.now()+10*60000:fcStartOfDay()+n.ivl*DAY+4*3600000; n.first=(st&&st.first)||Date.now(); S.fc[key]=n;
      if(isNew){ var d=dayKey(); S.fcn[d]=(S.fcn[d]||0)+1 } if(!first[key]){ first[key]=1; done++; if(g>=2) right++ } if(g===0) queue.splice(Math.min(queue.length,i+4),0,key);
      save(); i++; next() }
    ctl.appendChild(h('button',{class:'btn primary wide',id:'rf-next',text:'Show the answer (space)',onclick:reveal}));
    zSwap(body,[h('span',{class:'lbl',text:(i+1)+' / '+queue.length+' · '+(C7.cats[c.c]?C7.cats[c.c][0]:'')}),front,ctl,out]);
    document.onkeydown=function(ev){ if(tok!==Z.tok){ document.onkeydown=null; return } if(ev.target&&/INPUT|TEXTAREA/.test(ev.target.tagName)) return; if(ev.key===' '||ev.key==='Enter'){ ev.preventDefault(); if(!shown) reveal() } else if(shown&&/^[1-4]$/.test(ev.key)) grade(+ev.key-1); else if(ev.key==='r') zSay(c.vi) };
    if(dir==='l') setTimeout(function(){ if(tok===Z.tok) zSay(c.vi) },300) }
  next() }
function fcBrowse(cat){ var body=zOpen(), m=C7.cats[cat]; body.appendChild(zTop(m[0]+' · '+m[1],null,['Cards',function(){ closeSheet(); location.hash='fc' }]));
  body.appendChild(h('h1',{text:m[2]+' '+m[0]})); var list=h('div',{class:'stack'});
  FC.filter(function(c){ return c.c===cat }).forEach(function(c){ var l=S.fc[c.id+'|l'], p=S.fc[c.id+'|p'], tag=(l||p)?((l&&l.ivl>=1)||(p&&p.ivl>=1)?'learning':'seen'):'new';
    list.appendChild(h('div',{class:'panel fcrow'},[z12Pic(c.vi,'xs'),h('div',{style:'flex:1;min-width:0'},[fcViEl(c.vi,20),h('div',{class:'small muted',text:c.en+' · '+tag}),c.xv?h('div',{class:'small',text:c.xv}):null]),zPlay(c.vi)])) });
  body.appendChild(list) }
function fcRender(){ var el=$('#z-fc'); if(!el||!C7) return; el.innerHTML=''; var c=fcCounts(), q=fcQueue(), newLeft=Math.max(0,S.set.fcn-fcNewToday()), fresh=Math.min(newLeft,fcFresh().length);
  el.appendChild(h('div',{class:'panel'},[h('div',{class:'stats'},[h('div',{class:'stat'},[h('span',{class:'lbl',text:'Due now'}),h('strong',{text:String(c.due)})]),h('div',{class:'stat'},[h('span',{class:'lbl',text:'New today'}),h('strong',{text:String(fresh)})]),h('div',{class:'stat'},[h('span',{class:'lbl',text:'Learned'}),h('strong',{text:c.learned+' / '+c.total})])]),
    h('button',{class:'btn primary wide',style:'min-height:56px;font-size:17px',text:q.length?('Study '+q.length+' cards'):'Nothing due · come back tomorrow',disabled:!q.length,onclick:function(){ fcSession() }})]));
  var setp=h('div',{class:'panel'},[h('h3',{text:'Settings'})]), nrow=h('div',{class:'row'},[h('span',{class:'small muted',text:'New cards a day'})]);
  [5,10,15,25,40].forEach(function(n){ nrow.appendChild(h('button',{class:'chip','aria-pressed':String(S.set.fcn===n),text:String(n),onclick:function(){ S.set.fcn=n; save(); fcRender() }})) });
  var drow=h('div',{class:'row'},[h('span',{class:'small muted',text:'Card sides'})]); [['both','Both ways'],['l','Hear it → meaning'],['p','Picture → say it']].forEach(function(d){ drow.appendChild(h('button',{class:'chip','aria-pressed':String(S.set.fcdir===d[0]),text:d[1],onclick:function(){ S.set.fcdir=d[0]; save(); fcRender() }})) });
  setp.appendChild(nrow); setp.appendChild(drow); setp.appendChild(h('div',{class:'row'},[z7ColChip()])); setp.appendChild(h('p',{class:'small muted',text:'New words first come as “hear it → what does it mean”. The next day the same word comes back as “picture → say it”. Again / Hard / Good / Easy sets when you see it next, like Anki. Keys: space to flip, 1–4 to grade.'}));
  var grid=h('div',{class:'setgrid'}); Object.keys(C7.cats).forEach(function(k,ki){ var m=C7.cats[k], cc=fcCounts(k), off=!!S.set.fcoff[k];
    grid.appendChild(h('div',{class:'settile gt'+(ki%6)+(off?' fcoff':'')},[h('span',{class:'gpic','aria-hidden':'true',text:m[2]}),h('b',{text:m[0]}),h('span',{class:'small muted',text:m[1]+' · '+cc.learned+'/'+cc.total}),
      h('div',{class:'row',style:'margin-top:6px'},[h('button',{class:'chip','aria-pressed':String(!off),text:off?'Off':'On',onclick:function(){ if(off) delete S.set.fcoff[k]; else S.set.fcoff[k]=1; save(); fcRender() }}),h('button',{class:'chip',text:'See all',onclick:function(){ fcBrowse(k) }})])])) });
  el.appendChild(h('h2',{text:'Decks · tap On / Off'})); el.appendChild(grid); el.appendChild(setp) }

/* ---- Home: one plan, one progress line ---- */
function z7RenderHome(){ var el=$('#z-home'); if(!el) return; el.innerHTML=''; var ids=zAllIds(), c=zCount(ids), td=zTodayDone(), ss=zStories(), read=0; ss.forEach(function(s){ s.ch.forEach(function(x,i){ if(zRead(zChId(s,i))) read++ }) });
  var d=$('#z-date'); if(d) d.textContent=new Date().toLocaleDateString('vi-VN',{weekday:'long',day:'numeric',month:'numeric'});
  var nx=zNextChapter(), sc=zNextScene(), fresh=ids.filter(function(i){ return !S.q[i] }).length, fq=fcQueue(20).length, any=td.w||td.van||td.fc||td.q||td.s||td.sc;
  function row(n,title,sub,ok,go){ return h('button',{class:'planrow zrow'+(ok?' done':''),onclick:go},[h('span',{class:'pnum',text:ok?'✓':String(n)}),h('div',{style:'flex:1;min-width:0;text-align:left'},[h('b',{text:title}),h('div',{class:'small muted',text:sub})])]) }
  el.appendChild(h('div',{class:'panel',id:'z-plan'},[h('h2',{text:'Hôm nay · today'}),
    h('button',{class:'btn primary wide',id:'z-start',style:'min-height:60px;font-size:18px',text:any?'Continue today\'s session':'Start today\'s session',onclick:function(){ zToday() }}),
    row(1,'Sounds · 5 min','Tones warm-up, then: '+vanNext().t,!!(td.w&&td.van),function(){ if(!zTodayDone().w) zWarm(function(){ vanOpen(vanNext(),function(){ closeSheet() }) }); else vanOpen(vanNext()) }),
    row(2,'Cards · 5 min',fq?fq+' picture cards':'None due',!!td.fc,function(){ fcSession(null,20) }),
    row(3,'Speaking · 8 min',c.due+' due'+(fresh?' · '+Math.min(4,fresh)+' new':''),!!td.q,function(){ zReviewNow() }),
    row(4,'Story · 10 min',nx?(nx.s.t+' · '+nx.s.ch[nx.i].t):'Reread an old chapter',!!td.s,function(){ var n=zNextChapter()||zOldChapter(); if(n) zOpenStory(n.s,n.i); else location.hash='story' }),
    row(5,'Scene · 5 min',sc.t+' · '+sc.en,!!td.sc,function(){ zOpenScene(zNextScene()) }),
    h('p',{class:'small muted z7prog',text:zWeekDays()+' of 7 days this week · '+fcCounts().learned+' cards learned · '+c.down+' questions down · '+read+' chapters read'})]));
  el.appendChild(h('div',{class:'row between z7mic'},[h('span',{class:'small'},[h('span',{class:'micdot'+(SPEECH.on?' on':'')}),document.createTextNode(SPEECH.on?' Microphone on':' Microphone off')]),h('button',{class:'chip',text:SPEECH.on?'Turn off':'Turn on',onclick:function(e){ if(SPEECH.on){ micOff(); renderMic(); zRenderHome() } else micOn().then(function(){ renderMic(); zRenderHome() },function(){ e.target.replaceWith(h('span',{class:'small muted',text:'Not allowed here. Works on the Mac copy or the website.'})) }) }})])) }
zRenderHome=z7RenderHome;
function z7Today(){ var steps=[], td=zTodayDone();
  function chain(k){ return function(){ if(k+1<steps.length) steps[k+1](chain(k+1)); else zDoneDay() } }
  if(!td.w) steps.push(function(n){ zWarm(n) });
  if(!td.van) steps.push(function(n){ vanOpen(vanNext(),n) });
  if(!td.fc&&fcQueue(1).length) steps.push(function(n){ fcSession(n,20) });
  if(!td.q) steps.push(function(n){ zReviewNow(n) });
  if(!td.s) steps.push(function(n){ var a=zNextChapter()||zOldChapter(); if(!a) return n(); zOpenStory(a.s,a.i,function(){ if(zWordsDue().length) zWordCards(n,8); else n() }) });
  if(!td.sc) steps.push(function(n){ zOpenScene(zNextScene(),n) });
  if(!steps.length) return zDoneDay(); steps[0](chain(0)) }
zToday=z7Today;
function z7RenderMore(){ var el=$('#z-more'); if(!el) return; el.innerHTML=''; var g=h('div',{class:'setgrid'});
  [['🎵','Dấu','Tones, any time',function(){ location.hash='tones' }],['🙋','Câu trả lời của tôi','My answers',function(){ zOpenMe() }],['🗂️','Thư viện','Games, class sheets, older tools',function(){ location.hash='today' }],['📝','Thêm truyện','Add a story or text',function(){ zAddStory() }],['⚙️','Cài đặt','Settings, voice, speed',function(){ openSettings() }]].forEach(function(r,ri){
    g.appendChild(h('button',{class:'settile gt'+(ri%6),onclick:r[3]},[h('span',{class:'gpic','aria-hidden':'true',text:r[0]}),h('b',{text:r[1]}),h('span',{class:'small muted',text:r[2]})])) });
  el.appendChild(g) }
var MOREV=['more','quest','tones','today','qa','cards','listen'];
VIEWS.push('fc','more');
go=function(v){ if(VIEWS.indexOf(v)<0) v='home'; VIEWS.forEach(function(k){ var s=$('#v-'+k); if(s) s.hidden=k!==v }); $$('.tab').forEach(function(t){ var on=t.dataset.go===v||(t.dataset.go==='more'&&MOREV.indexOf(v)>=0); if(on) t.setAttribute('aria-current','page'); else t.removeAttribute('aria-current') }); window.scrollTo(0,0) };
var zRenderAll6=zRenderAll;
zRenderAll=function(){ z7init(); zRenderAll6(); fcRender(); z7RenderMore() };
z7init();

/* ---- Welcome: a first-time visitor knows what this is and what to do ---- */
function z7Welcome(force){ if(!C7) return; if(S.set.ob7&&!force) return; if(!S.set.ob7&&(S.updatedAt||0)>0&&Object.keys(S.q||{}).length){ S.set.ob7=1; save(); return } var body=zOpen(), other=h('input',{type:'text',placeholder:'Not in the list? Type your country',autocomplete:'off'}), step=0, nm=h('input',{type:'text',placeholder:'Your first name',autocomplete:'off',value:force?(S.me.name||''):''}), ctry=C6.slots.filter(function(s){ return s.k==='country' })[0], sel=h('select',{},(ctry?ctry.o:[]).map(function(o){ var op=h('option',{value:o[0],text:o[1]+' · '+o[0]}); if(S.me.country===o[0]) op.selected=true; return op }));
  function done(start){ var n=nm.value.trim(), oc=z7Country(other.value); if(n&&n!==S.me.name){ if(!force&&S.me.name==='Ben'&&n!=='Ben') ['home','district','job','age','year','building','street','floor','apt','phone'].forEach(function(k){ if(k in S.me) S.me[k]='' }); S.me.name=n } if(oc) S.me.country=oc; else if(sel.value) S.me.country=sel.value; S.set.ob7=1; save(); try{ z31Join() }catch(e){} closeSheet(); if(start) setTimeout(function(){ try{ z13First() }catch(e){ zToday() } },150) }
  function dots(){ return h('div',{class:'z7dots'},[0,1,2].map(function(k){ return h('i',{class:k===step?'on':''}) })) }
  function tile(e,t,s){ return h('div',{class:'z7how'},[h('span',{class:'gpic sm','aria-hidden':'true',text:e}),h('div',{},[h('b',{text:t}),h('div',{class:'small muted',text:s})])]) }
  function draw(){ var kids=[dots()];
    function line(n,t,d){ return h('div',{class:'z13how'},[h('span',{class:'z13lvn',text:String(n)}),h('div',{},[h('b',{text:t}),h('div',{class:'small muted',text:d})])]) }
    if(step===0) kids.push(h('div',{class:'z13wel z21wel',html:Z21AL}),h('span',{class:'z12sg',style:'color:var(--tile);font-size:12px',text:'SÀI GÒN'}),h('h1',{text:'Xin chào.'}),h('p',{class:'muted',text:'Speak and understand Vietnamese the way Saigon says it. A little, out loud, most days.'}),
      h('div',{class:'panel'},[h('span',{class:'lbl',text:'Your first name'}),nm,h('span',{class:'lbl',text:'Where are you from?'}),sel,other]),
      z26Ask(),
      h('button',{class:'btn primary wide',text:'Next',onclick:function(e){ if(!S.set.lvl0&&!force){ var m=$('#z26need'); if(m) m.hidden=false; return } step=1; draw() }}),force?null:z31SignIn(function(){ closeSheet(); try{ renderAll() }catch(e){} }));
    else if(step===1){ var tm=h('div',{class:'z12times'}); [[10,'Ghé nhanh'],[30,'Ngắn'],[60,'Vừa'],[90,'Dài']].forEach(function(r){ tm.appendChild(h('button',{class:'z12time','aria-pressed':String((S.set.mins||60)===r[0]),onclick:function(){ S.set.mins=r[0]; save(); draw() }},[h('b',{text:r[0]+'′'}),h('span',{text:r[1]})])) });
      kids.push(h('h1',{text:'How a day works'}),h('p',{class:'muted',text:'Tell it how long you have. It lays out the day and takes you through it, one stop at a time.'}),
      h('div',{class:'panel'},[h('span',{class:'lbl',text:'How long on a normal day? You can change it any day.'}),tm]),
      h('div',{class:'panel'},[line(1,'Listen','Train your ear on tones and real sentences.'),line(2,'Copy','Say it after the voice and hear yourself next to it.'),line(3,'Speak','Answer everyday questions about your own life.'),line(4,'Use it','One small real-life mission a week, wherever you are.')]),
      h('button',{class:'btn primary wide',text:'Next',onclick:function(){ step=2; draw() }})) }
    else kids.push(h('h1',{text:'Three habits that make it work'}),
      h('div',{class:'panel'},[line(1,'Say it out loud','Every time. Reading silently will not get you speaking.'),line(2,'Go slow','Every screen with sound has speed buttons. Slow is the normal setting.'),line(3,'Six days a week','Short days count. One day off is part of the plan.')]),
      h('div',{class:'panel'},[h('b',{text:'Turn the microphone on'}),h('div',{class:'small muted',text:'The app can then show what it heard and let you hear yourself. You can do this later on the Today page.'}),h('button',{class:'btn wide',text:zMic()?'Microphone is on':'Turn it on now',onclick:function(e){ if(zMic()) return; micOn().then(function(){ try{ renderMic() }catch(x){} e.target.textContent='Microphone is on' },function(){ e.target.textContent='Not allowed here. Try again later.' }) }})]),
      h('button',{class:'btn primary wide',style:'min-height:56px;font-size:17px',text:'Start my first day',onclick:function(){ done(true) }}),h('button',{class:'btn wide',text:'Look around first',onclick:function(){ done(false) }}));
    if(step>0) kids.push(h('button',{class:'chip',style:'align-self:center',text:'‹ Back',onclick:function(){ step--; draw() }}));
    zSwap(body,kids) }
  body.appendChild(zTop('Welcome',null,null)); draw(); if(!force){ S.set.ob7=1; try{ localStorage.setItem(LS,JSON.stringify(S)) }catch(e){} } }
var z7RenderHomeA=zRenderHome;
zRenderHome=function(){ z7RenderHomeA(); var hh=$('#v-home .zhero h1'); if(hh) hh.textContent='Chào '+((S.me&&S.me.name)||'bạn')+'.'; var el=$('#z-home'); if(el) el.appendChild(h('button',{class:'btn wide',text:'❓ How this app works',onclick:function(){ z7Welcome(true) }})) };
setTimeout(function(){ try{ z7Welcome() }catch(e){} },600);

/* ---- Speak now: hands-free. It asks, you answer straight away, it types what it heard, next. ---- */
function z7Shuffle(a){ for(var i=a.length-1;i>0;i--){ var j=Math.floor(Math.random()*(i+1)), t=a[i]; a[i]=a[j]; a[j]=t } return a }
function z7Speak(n,onDone){ var body=zOpen(), tok=Z.tok, N=n||20, ids=z7Shuffle(zAllIds().slice()).sort(function(a,b){ return ((S.q[a]&&S.q[a].sp)||0)-((S.q[b]&&S.q[b].sp)||0) }).slice(0,N), i=0, ok=0, said=0, firsts=[], paused=false, showQ=!!S.set.spq, timer=null;
  body.appendChild(zTop('Nói ngay · speak now',0,null));
  function alive(){ return tok===Z.tok }
  function wait(ms,fn){ clearTimeout(timer); timer=setTimeout(function(){ if(alive()&&!paused) fn() },ms) }
  if(!zMic()){ zSwap(body,[h('div',{class:'panel',style:'align-items:center;text-align:center'},[h('div',{class:'fcpic sm','aria-hidden':'true',text:'🎤'}),h('h1',{text:'Turn the microphone on'}),h('p',{class:'muted',text:'Speak now needs the microphone: it asks a question out loud, listens to your answer and types back what it heard. Works in Chrome on a computer.'}),h('button',{class:'btn primary wide',text:'Turn on the microphone',onclick:function(e){ micOn().then(function(){ renderMic(); if(alive()) z7Speak(n,onDone) },function(){ e.target.replaceWith(h('p',{class:'small',style:'color:var(--bad)',text:'The browser did not allow the microphone. Click the lock icon in the address bar, allow the microphone, and try again.'})) }) }})])]); return }
  function end(){ clearTimeout(timer); document.onkeydown=null; zDay('sp'); tick(); save(); var avg=firsts.length?Math.round(firsts.reduce(function(a,b){return a+b},0)/firsts.length/100)/10:0;
    zSwap(body,[h('div',{class:'panel',style:'align-items:center;text-align:center'},[h('span',{class:'lbl',text:'Round done'}),h('div',{class:'score',text:ok+' / '+said}),h('p',{class:'muted',text:'answers understood'+(avg?' · you started speaking after '+avg+' s on average':'')+'. Every answer is saved on the Teacher page.'}),h('button',{class:'btn primary wide',id:'rf-next',text:'Go again · '+N+' more',onclick:function(){ z7Speak(N,onDone) }}),h('button',{class:'btn wide',text:onDone?'Next part':'Done',onclick:function(){ if(onDone) onDone(); else closeSheet() }})])]) }
  function next(){ if(!alive()){ SPEECH.fast=0; return } SPEECH.fast=1500; clearTimeout(timer); if(SPEECH.cur) SPEECH.cur.abort(); if(i>=ids.length){ SPEECH.fast=0; return end() } var bar=$('.sess-top .bar i',body); if(bar) bar.style.width=Math.round(i/ids.length*100)+'%';
    var id=ids[i], p=zP(id), ans0=zAns(p), rev=S.set.both!==false&&i%2===1&&!!ans0, say1=rev?ans0:p.q, ans=rev?p.q:ans0, tries=0, status=h('p',{class:'z7status',text:'Listen…'}), heard=h('p',{class:'heard z7heard'}), out=h('div',{class:'stack'}), qbox=h('div',{class:'z7q'+(showQ?'':' hid')},[zVi(say1,24),h('div',{class:'small muted',text:rev?zAnsEn(p):(p.qEn||'')})]);
    var ctl=h('div',{class:'row',style:'justify-content:center'},[h('button',{class:'chip','aria-pressed':String(S.set.both!==false),text:'⇄ Both ways',onclick:function(e){ S.set.both=S.set.both===false; save(); e.target.setAttribute('aria-pressed',String(S.set.both!==false)) }}),h('button',{class:'chip','aria-pressed':String(showQ),text:'Show the question',onclick:function(e){ showQ=!showQ; S.set.spq=showQ; save(); qbox.classList.toggle('hid',!showQ); e.target.setAttribute('aria-pressed',String(showQ)) }}),h('button',{class:'chip',text:'Hear it again (R)',onclick:function(){ ask() }}),h('button',{class:'chip',text:'Skip (S)',onclick:function(){ i++; next() }}),h('button',{class:'chip',text:'Pause (P)',onclick:function(e){ paused=!paused; e.target.textContent=paused?'Resume (P)':'Pause (P)'; if(paused){ clearTimeout(timer); if(SPEECH.cur) SPEECH.cur.abort(); ZS.tok++; stopAudio(); status.textContent='Paused' } else ask() }})]);
    function listen(){ if(!alive()||paused){ if(!alive()) SPEECH.fast=0; return } status.textContent=rev?'🎤 Your turn · ask the question':'🎤 Your turn · answer now'; status.className='z7status on'; heard.textContent='';
      zHear(8000,function(t){ heard.textContent=t }).then(function(res){ if(!alive()||paused) return; status.className='z7status'; var j=zJudge(ans,res,p,!rev), s=zQNew(id); s.sp=(s.sp||0)+1; said++; tries++; if(res.first) firsts.push(res.first);
        zRecSave({kind:'q',ref:id,lv:9,target:ans,prompt:say1,heard:j.heard,score:Math.round(j.score*100)/100,ok:j.ok,ms:res.first},res.blob);
        heard.textContent=j.heard||'(nothing heard)'; out.innerHTML='';
        if(j.ok){ ok++; status.textContent='✓ Understood'+(res.first?' · started in '+(Math.round(res.first/100)/10)+' s':''); status.className='z7status good'; out.appendChild(h('div',{class:'panel rf-reveal'},[h('span',{class:'lbl',text:rev?'The question':(zMine(p)?'Your saved answer':'Example answer')}),zVi(ans,20)])); save(); wait(1300,function(){ i++; next() }) }
        else { s.miss=(s.miss||0)+1; status.textContent=j.heard?'Not quite · listen, then say it again':'I did not hear you · listen, then say it'; status.className='z7status bad'; out.appendChild(h('div',{class:'panel rf-reveal'},[h('span',{class:'lbl',text:rev?'The question':(zMine(p)?'Your saved answer':'Example answer · your own answer is fine too')}),zVi(ans,22),h('div',{class:'small muted',text:rev?(p.qEn||''):zAnsEn(p)})])); save();
          zSay(ans,{onend:function(){ if(!alive()||paused) return; if(tries<2) wait(300,listen); else wait(900,function(){ i++; next() }) }}) } }) }
    function ask(){ if(!alive()) return; clearTimeout(timer); if(SPEECH.cur) SPEECH.cur.abort(); status.textContent='Listen…'; status.className='z7status'; out.innerHTML=''; heard.textContent=''; zSay(say1,{onend:function(){ wait(120,listen) }}) }
    zSwap(body,[h('span',{class:'lbl',text:(i+1)+' / '+ids.length+' · '+ok+' understood · '+(rev?'⇄ hear the answer, ask the question':'hear the question, answer it')}),h('div',{class:'panel fcard z7sp'},[p.pic?h('div',{class:'fcpic sm','aria-hidden':'true',text:p.pic}):null,qbox,status,heard]),ctl,out]);
    document.onkeydown=function(ev){ if(!alive()){ document.onkeydown=null; return } if(ev.target&&/INPUT|TEXTAREA/.test(ev.target.tagName)) return; var k=ev.key.toLowerCase(); if(k==='r') ask(); else if(k==='s'){ i++; next() } else if(k==='p') ctl.lastChild.click() };
    wait(350,ask) }
  next() }
var z7RenderHomeB=zRenderHome;
zRenderHome=function(){ z7RenderHomeB(); var el=$('#z-home'), plan=$('#z-plan'); if(!el||!plan) return; var td=zTodayDone();
  var b=h('button',{class:'btn wide z7speakbtn',onclick:function(){ z7Speak(20) }},[h('span',{class:'gpic sm','aria-hidden':'true',text:'🎤'}),h('div',{style:'text-align:left;flex:1'},[h('b',{text:'Nói ngay · speak now'}),h('div',{class:'small',text:'It asks, you answer out loud, it types what it heard. 20 questions, hands-free.'+(td.sp?' Done '+td.sp+'× today.':'')})])]);
  plan.parentNode.insertBefore(b,plan) };


/* ---- 7.5: speed control on every screen; more countries, or type your own ---- */
var zTop6=zTop;
zTop=function(label,frac,back){ var top=zTop6(label,frac,back); if(/^(Welcome|Câu trả lời)/.test(label)) return top; return h('div',{class:'z7topwrap'},[top,h('div',{class:'z7speed'},[h('span',{class:'small muted',text:'🐢 Speed'}),speedChips()])]) };
gmSpeedRow=function(){ return h('span',{hidden:true}) };
var Z7C=C7?C7.countries:[];
function z7Country(v){ v=(v||'').trim(); if(!v) return ''; var lo=v.toLowerCase(); for(var i=0;i<Z7C.length;i++){ var c=Z7C[i]; if(c[0].toLowerCase()===lo||c[1].toLowerCase()===lo||(c[2]&&c[2].toLowerCase().split('|').indexOf(lo)>=0)) return c[0] } return v.charAt(0).toUpperCase()+v.slice(1) }
var zOpenMe6=zOpenMe;
zOpenMe=function(back){ zOpenMe6(back); var sel=Array.prototype.slice.call(document.querySelectorAll('#sheet select')).filter(function(s){ return Array.prototype.some.call(s.options,function(o){ return o.value==='Mỹ' }) })[0]; if(!sel) return;
  var inp=h('input',{type:'text',placeholder:'Not in the list? Type your country (English is fine)',autocomplete:'off'}); inp.addEventListener('change',function(){ var v=z7Country(inp.value); if(!v) return; S.me.country=v; save(); zOpenMe(back) }); sel.parentNode.appendChild(inp) };

/* ---- 7.6: Vần · vowel sounds room (built from Ben's class notes) ---- */
VIEWS.push('van'); MOREV.push('van');
function vanBest(id){ return (S.set.van&&S.set.van[id])||null }
function vanSave(id,k,v){ if(!S.set.van||typeof S.set.van!=='object') S.set.van={}; var r=S.set.van[id]||(S.set.van[id]={}); if(!(r[k]>=v)) r[k]=v; save() }
function vanCard(it,big){ return h('div',{class:'panel vancard'},[z12Pic(it[0],big?'sm':'xs'),h('div',{class:'row',style:'justify-content:center;flex-wrap:nowrap'},[fcViEl(it[0],big?34:26),zPlay(it[0])]),h('div',{class:'small muted',text:it[1]}),h('div',{class:'vansent'},[h('div',{class:'row',style:'justify-content:center;flex-wrap:nowrap'},[fcViEl(it[3],16),zPlay(it[3])]),h('div',{class:'small muted',text:it[4]})])]) }
function vanOpen(g,onDone){ var body=zOpen(), tok=Z.tok, NS=(g.quiz&&g.quiz.length)?4:3; function back(){ if(onDone) onDone(); else { closeSheet(); location.hash='van' } } body.appendChild(zTop('Vần · '+g.t,0,['Sounds',function(){ closeSheet(); location.hash='van' }]));
  function bar(f){ var b=$('.sess-top .bar i',body); if(b) b.style.width=Math.round(f*100)+'%' }
  function learn(){ bar(0); var kids=[h('span',{class:'lbl',text:'Step 1 of '+NS+' · listen and copy'}),h('h1',{text:g.t}),h('p',{class:'note',text:g.tip})];
    g.sets.forEach(function(st){ kids.push(h('div',{class:'vanset n'+st.length},st.map(function(it){ return vanCard(it,false) }))) });
    kids.push(h('button',{class:'btn primary wide',id:'rf-next',text:'Next · which one did you hear?',onclick:hear})); zSwap(body,kids) }
  function hear(){ var qs=[], i=0, right=0; g.sets.forEach(function(st){ st.forEach(function(it){ qs.push([it,st]) }) }); z7Shuffle(qs); qs=qs.concat(z7Shuffle(qs.slice())).slice(0,Math.max(8,Math.min(12,qs.length)));
    (function q(){ if(tok!==Z.tok) return; if(i>=qs.length){ vanSave(g.id,'h',Math.round(right/qs.length*100)); return heardDone(right,qs.length) } bar((1+i/qs.length)/NS); var it=qs[i][0], st=qs[i][1], done=false, fb=h('p',{class:'z7status'}), opts=h('div',{class:'vanset n'+st.length});
      st.forEach(function(o){ opts.appendChild(h('button',{class:'panel vanopt',onclick:function(e){ if(done) return; done=true; var ok=o===it; if(ok) right++; $$('.vanopt',opts).forEach(function(b,bi){ b.classList.add(st[bi]===it?'ok':(st[bi]===o?'no':'dim')) }); fb.textContent=ok?'✓ Đúng rồi':'✗ It was “'+it[0]+'” · '+it[1]; fb.className='z7status '+(ok?'good':'bad');
          zSay(it[0],{onend:function(){ if(tok!==Z.tok) return; if(!ok){ setTimeout(function(){ zSay(o[0]) },350) } }}); nx.hidden=false; nx.focus() }},[z12Pic(o[0],'xs'),fcViEl(o[0],28),h('div',{class:'small muted',text:o[1]})])) });
      var nx=h('button',{class:'btn primary wide',id:'rf-next',hidden:true,text:i+1<qs.length?'Next':'See my score',onclick:function(){ i++; q() }});
      zSwap(body,[h('span',{class:'lbl',text:'Step 2 of '+NS+' · which one did you hear? · '+(i+1)+' / '+qs.length}),h('div',{class:'panel fcard',style:'min-height:150px'},[h('button',{class:'fcbig','aria-label':'Play again',html:PLAY_ICON,onclick:function(){ zSay(it[0]) }}),h('button',{class:'chip',text:'Hear it in a sentence',onclick:function(){ zSay(it[3]) }}),fb]),opts,nx]);
      setTimeout(function(){ if(tok===Z.tok) zSay(it[0]) },350) })() }
  function heardDone(r,n){ zSwap(body,[h('div',{class:'panel',style:'align-items:center;text-align:center'},[h('span',{class:'lbl',text:'Listening'}),h('div',{class:'score',text:r+' / '+n}),h('p',{class:'muted',text:r>=n*.85?'Your ear has this one. Now your mouth.':'Go round again if you like, or carry on to saying them.'}),h('button',{class:'btn primary wide',id:'rf-next',text:NS===4?'Next · the spelling rules':'Next · say them',onclick:NS===4?quiz:say}),h('button',{class:'btn wide',text:'Listen round again',onclick:hear})])]) }
  function quiz(){ var qs=g.quiz.slice(), i=0, right=0;
    (function q(){ if(tok!==Z.tok) return; if(i>=qs.length){ vanSave(g.id,'q',Math.round(right/qs.length*100)); return zSwap(body,[h('div',{class:'panel',style:'align-items:center;text-align:center'},[h('span',{class:'lbl',text:'Spelling rules'}),h('div',{class:'score',text:right+' / '+qs.length}),h('p',{class:'muted',text:right===qs.length?'All correct.':'The rule is in the note at the top of step 1 if you want to read it again.'}),h('button',{class:'btn primary wide',id:'rf-next',text:'Next · say them',onclick:say}),h('button',{class:'btn wide',text:'Rules again',onclick:quiz})])]) }
      bar((2+i/qs.length)/NS); var it=qs[i], done=false, fb=h('p',{class:'z7status'}), why=h('p',{class:'small muted'}), opts=h('div',{class:'vanq'});
      it[1].forEach(function(o,oi){ opts.appendChild(h('button',{class:'btn vanqb',text:o,onclick:function(){ if(done) return; done=true; var ok=oi===it[2]; if(ok) right++; $$('.vanqb',opts).forEach(function(b,bi){ b.classList.add(bi===it[2]?'ok':(bi===oi?'no':'dim')) }); fb.textContent=ok?'✓ Đúng rồi':'✗ It is “'+it[1][it[2]]+'”'; fb.className='z7status '+(ok?'good':'bad'); why.textContent=it[3]||''; var w=hw?[hw]:(it[3]||'').match(/^[^\s:.]+/); if(w&&/[^\x00-\x7f]|^[a-z]+$/.test(w[0])&&!/^(No|Short|Nothing|A|Start|After|Before|q)$/.test(w[0])) zSay(w[0]); nx.hidden=false; nx.focus() }})) });
      var nx=h('button',{class:'btn primary wide',id:'rf-next',hidden:true,text:i+1<qs.length?'Next':'See my score',onclick:function(){ i++; q() }});
      var pt=it[0].split(' · ')[0], hw=/_/.test(pt)?pt.replace(/_+/,it[1][it[2]]):'';
      zSwap(body,[h('span',{class:'lbl',text:'Step 3 of 4 · listen, then pick the spelling · '+(i+1)+' / '+qs.length}),h('div',{class:'panel fcard',style:'min-height:130px'},[hw?h('div',{class:'row',style:'justify-content:center'},[h('button',{class:'play z13big','aria-label':'Hear it again',html:PLAY_ICON,onclick:function(){ zSay(hw) }})]):null,h('div',{class:'vanprompt',text:it[0]}),fb,why]),opts,nx]); if(hw) setTimeout(function(){ if(tok===Z.tok) zSay(hw) },300) })() }
  function say(){ var items=[], i=0, ok=0; g.sets.forEach(function(st){ st.forEach(function(it){ items.push(it) }) });
    (function q(){ if(tok!==Z.tok) return; if(i>=items.length){ if(zMic()) vanSave(g.id,'s',Math.round(ok/items.length*100)); zDay('van'); tick(); return zSwap(body,[h('div',{class:'panel',style:'align-items:center;text-align:center'},[h('span',{class:'lbl',text:'Xong rồi'}),zMic()?h('div',{class:'score',text:ok+' / '+items.length}):null,h('p',{class:'muted',text:zMic()?'sentences understood. The recordings are on the Teacher page for Thầy Tâm.':'Done. Turn the microphone on to have the app check you.'}),h('button',{class:'btn primary wide',id:'rf-next',text:onDone?'Next part':'Back to sounds',onclick:back})])]) }
      bar((NS-1+i/items.length)/NS); var it=items[i], out=h('div',{class:'stack'}), st=h('p',{class:'z7status'}), hd=h('p',{class:'heard z7heard'});
      var okd=false, tapb=zMic()?z56Btn({cls:'btn primary',label:'🎤 Tap to say it',again:'↻ Try again',start:function(){ st.textContent='Recording… say the sentence, then tap to stop'; st.className='z7status on'; out.innerHTML='' },interim:function(t){ hd.textContent=t },done:function(res){ if(tok!==Z.tok) return; st.className='z7status'; st.textContent=''; hd.textContent=''; var j=zJudge(it[3],res,null,false); if(j.ok&&!okd){ okd=true; ok++ } out.innerHTML=''; out.appendChild(zHeardView(it[3],res,j)); zRecSave({kind:'clip',ref:'van:'+g.id,target:it[3],heard:j.heard,score:Math.round(j.score*100)/100,ok:j.ok},res.blob) }}):null;
      function listen(){ if(tok!==Z.tok||!zMic()) return; st.textContent='🎤 Your turn · tap, say the sentence, tap again'; st.className='z7status on' }
      zSwap(body,[h('span',{class:'lbl',text:'Step '+NS+' of '+NS+' · say it · '+(i+1)+' / '+items.length}),vanCard(it,true),st,hd,h('div',{class:'row',style:'justify-content:center'},[tapb,h('button',{class:'btn'+(zMic()?'':' primary'),id:'rf-next',text:i+1<items.length?'Next':'Finish',onclick:function(){ if(tapb) tapb.z56.kill(); if(SPEECH.cur) SPEECH.cur.abort(); i++; q() }})]),out]);
      setTimeout(function(){ if(tok!==Z.tok) return; zSay(it[0],{onend:function(){ setTimeout(function(){ if(tok!==Z.tok) return; zSay(it[3],{onend:function(){ setTimeout(listen,150) }}) },300) }}) },350) })() }
  learn() }
function vanTwist(){ var body=zOpen(), tok=Z.tok; body.appendChild(zTop('Vần · tongue twisters',null,['Sounds',function(){ closeSheet(); location.hash='van' }])); body.appendChild(h('h1',{text:'Say the whole line'})); body.appendChild(h('p',{class:'muted',text:'Slow first. Listen, then say it. With the microphone on, the app shows which words it heard.'}));
  C7.twist.forEach(function(t){ var out=h('div',{}), hd=h('p',{class:'heard'}); body.appendChild(h('div',{class:'panel'},[h('div',{class:'row',style:'flex-wrap:nowrap'},[h('div',{style:'flex:1;min-width:0'},[fcViEl(t[0],22),h('div',{class:'small muted',text:t[1]}),h('div',{class:'small',text:t[2]})]),zPlay(t[0])]),
      zMic()?z56Btn({cls:'chip',label:'🎤 Say it',again:'↻ Try again',start:function(){ out.innerHTML=''; hd.textContent='Recording… tap to stop' },interim:function(x){ hd.textContent=x },done:function(res){ if(tok!==Z.tok) return; hd.textContent=''; var j=zJudge(t[0],res,null,false); out.innerHTML=''; out.appendChild(zHeardView(t[0],res,j)); zRecSave({kind:'clip',ref:'van:twist',target:t[0],heard:j.heard,score:Math.round(j.score*100)/100,ok:j.ok},res.blob) }}):null,hd,out])) }) }
function vanRender(){ var el=$('#z-van'); if(!el||!C7||!C7.van) return; el.innerHTML='';
  var tb=h('table',{class:'vanrule'},[h('tr',{},[h('th',{text:'Sound'}),h('th',{text:'Before a final consonant'}),h('th',{text:'At the end of the word'})])]);
  C7.rule.forEach(function(r){ tb.appendChild(h('tr',{},[h('td',{text:r[0]}),h('td',{},[h('b',{text:r[1]}),h('div',{class:'small muted',text:r[2]})]),h('td',{},[h('b',{text:r[3]}),h('div',{class:'small muted',text:r[4]})])])) });
  el.appendChild(h('details',{class:'panel',open:!S.set.van},[h('summary',{},[h('b',{text:'One sound, two spellings'})]),h('p',{class:'small muted',text:'Three gliding sounds. Each slides to a soft “uh”, so the last a in ia, ưa, ua is said “uh”, not “ah”. yê is the same “ee-uh”, written that way at the start of a word or after u: yêu, tuyết, chuyện.'}),h('div',{style:'overflow-x:auto'},[tb])]));
  if(C7.chart){ var ch=h('details',{class:'panel'},[h('summary',{},[h('b',{text:'Bảng vần · every vowel sound, tap to hear'})])]); C7.chart.forEach(function(r){ ch.appendChild(h('span',{class:'lbl',text:r[0]})); ch.appendChild(h('div',{class:'row'},r[1].map(function(c){ return h('button',{class:'chip vanchip',onclick:function(){ zSay(c[1]) }},[h('b',{text:c[0]}),document.createTextNode(' '+c[1])]) }))) }); el.appendChild(ch) }
  var nxt=vanNext(), secs=[], by={}; C7.van.forEach(function(g){ var s=g.sec||''; if(!by[s]){ by[s]=[]; secs.push(s) } by[s].push(g) });
  el.insertBefore(h('div',{class:'panel'},[h('div',{class:'row between'},[h('div',{},[h('span',{class:'lbl',text:'Next lesson'}),h('h2',{text:nxt.t}),h('div',{class:'small muted',text:nxt.en})]),h('span',{class:'small muted',text:vanDoneCount()+' of '+C7.van.length+' done'})]),h('button',{class:'btn primary wide',style:'min-height:52px',text:'Start · '+nxt.t,onclick:function(){ vanOpen(nxt) }}),h('div',{class:'row'},[h('button',{class:'chip',text:'🎵 Dấu · the six tones',onclick:function(){ location.hash='tones' }}),h('button',{class:'chip',text:'🌀 Tongue twisters',onclick:vanTwist})])]),el.firstChild);
  var gi=0; secs.forEach(function(s){ if(s) el.appendChild(h('h2',{class:'vansec',text:s})); var grid=h('div',{class:'setgrid'}); by[s].forEach(function(g){ var b=vanBest(g.id), dn=vanDone(g.id); grid.appendChild(h('button',{class:'settile gt'+(gi++%6)+(g===nxt?' vannext':''),onclick:function(){ vanOpen(g) }},[h('span',{class:'gpic','aria-hidden':'true',text:g.pic}),h('b',{text:(dn?'✓ ':'')+g.t}),h('span',{class:'small muted',text:g.en}),h('span',{class:'small',text:b?('ear '+(b.h!=null?b.h+'%':'–')+(g.quiz&&g.quiz.length?' · rules '+(b.q!=null?b.q+'%':'–'):'')+' · mouth '+(b.s!=null?b.s+'%':'–')):g.sets.length+' sets · not started'})])) }); el.appendChild(grid) });
  el.appendChild(h('p',{class:'note',text:'The single-word sounds here are computer-made and no native speaker has checked them yet. Trust Thầy Tâm’s mouth over these clips, and tell him which ones sound wrong.'})) }
function vanDone(id){ var b=vanBest(id); return !!(b&&b.h!=null) }
function vanDoneCount(){ return C7.van.filter(function(g){ return vanDone(g.id) }).length }
function vanNext(){ for(var i=0;i<C7.van.length;i++) if(!vanDone(C7.van[i].id)) return C7.van[i]; var worst=C7.van[0], w=101; C7.van.forEach(function(g){ var b=vanBest(g.id), v=Math.min(b.h==null?100:b.h,b.q==null?100:b.q); if(v<w){ w=v; worst=g } }); return worst }
var zRenderAll7=zRenderAll; zRenderAll=function(){ zRenderAll7(); vanRender() };
var z7RenderMore6=z7RenderMore; z7RenderMore=function(){ z7RenderMore6(); var g=$('#z-more .setgrid'); if(g) g.insertBefore(h('button',{class:'settile gt2',onclick:function(){ location.hash='teach' }},[h('span',{class:'gpic','aria-hidden':'true',text:'🧑‍🏫'}),h('b',{text:'Thầy'}),h('span',{class:'small muted',text:'Teacher page: recordings, slow answers, notes'})]),g.firstChild) };


/* ---- 8.0: one clear path. Tabs: Today, Sounds, Cards, Speak, Stories, More ---- */
MOREV=['more','today','qa','cards','listen','teach'];
go=function(v){ if(VIEWS.indexOf(v)<0) v='home'; VIEWS.forEach(function(k){ var s=$('#v-'+k); if(s) s.hidden=k!==v }); var tab=v==='tones'?'van':(MOREV.indexOf(v)>=0?'more':v); $$('.tab').forEach(function(t){ if(t.dataset.go===tab) t.setAttribute('aria-current','page'); else t.removeAttribute('aria-current') }); window.scrollTo(0,0) };
var zRenderAll8=zRenderAll; zRenderAll=function(){ zRenderAll8(); var q=$('#v-quest'); if(q&&!$('#z8-speak')){ var b=h('button',{class:'btn wide z7speakbtn',id:'z8-speak',onclick:function(){ z7Speak(20) }},[h('span',{class:'gpic sm','aria-hidden':'true',text:'🎤'}),h('div',{style:'text-align:left;flex:1'},[h('b',{text:'Nói ngay · speak now'}),h('div',{class:'small',text:'Hands-free: it asks, you answer out loud, it types what it heard. 20 questions.'})])]); var first=q.querySelector('.stack'); if(first&&first.nextSibling) q.insertBefore(b,first.nextSibling); else q.appendChild(b) } };

/* ---- 9.0: sign in with a code, save online, teacher notes; tabs: Today · Practice · Progress · More ---- */
var ACC=null, ACCN=[], ACCS={t:0,timer:null,busy:false,msg:''};
try{ ACC=JSON.parse(localStorage.getItem('bensvn.account')||'null') }catch(e){ ACC=null }
function accSet(a){ ACC=a; try{ if(a) localStorage.setItem('bensvn.account',JSON.stringify(a)); else localStorage.removeItem('bensvn.account') }catch(e){} }
function accDays(n){ var c=0; for(var i=0;i<n;i++){ var d=S.d6&&S.d6[dayKey(new Date(Date.now()-i*DAY))]; if(d&&(d.q||d.s||d.sc||d.w||d.fc||d.van||d.sp)) c++ } return c }
function accSum(){ var read=0; try{ zStories().forEach(function(s){ s.ch.forEach(function(x,i){ if(zRead(zChId(s,i))) read++ }) }) }catch(e){} var c={down:0}; try{ c=zCount(zAllIds()) }catch(e){} return {d:accDays(7),fc:fcCounts().learned,q:c.down||0,van:vanDoneCount(),st:read,day:Date.now()} }
function accMsg(t){ ACCS.msg=t; var el=$('#z8-sync'); if(el) el.textContent=t }
function accPush(now){ if(!ACC||!ACC.code) return; clearTimeout(ACCS.timer); var wait=now?0:Math.max(1500,60000-(Date.now()-ACCS.t)); ACCS.timer=setTimeout(function(){ if(ACCS.busy) return accPush(); ACCS.busy=true; ACCS.t=Date.now();
    fetch('/api/state',{method:'PUT',headers:{'Content-Type':'application/json','X-Code':ACC.code,'X-Sum':encodeURIComponent(JSON.stringify(accSum()))},body:JSON.stringify(S)}).then(function(r){ accMsg(r.ok?'Saved online · '+new Date().toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'}):(r.status===401?'Code not recognised. Sign in again.':'Could not save online just now. Still saved on this device.')) },function(){ accMsg('Offline. Saved on this device; will try again.') }).then(function(){ ACCS.busy=false }) },wait) }
function accPull(first){ if(!ACC||!ACC.code) return Promise.resolve(false); return fetch('/api/state',{headers:{'X-Code':ACC.code}}).then(function(r){ if(r.status===401){ accMsg('Code not recognised. Sign in again.'); return false } if(!r.ok) return false; return r.json().then(function(j){ ACCN=j.notes||[];  if(j.id&&!ACC.id){ ACC.id=j.id; accSet(ACC) } var st=j.state||{};
      if((st.updatedAt||0)>(S.updatedAt||0)||(first&&st.updatedAt)){ merge(st); migrate(); z7init(); try{ localStorage.setItem(LS,JSON.stringify(S)) }catch(e){} renderAll() } else { if(S.updatedAt) accPush(true); z8RenderProg() }
      try{ var r53=j.rl||null; if(JSON.stringify(S.set.rl53||null)!==JSON.stringify(r53)){ S.set.rl53=r53; save(); setTimeout(function(){ try{ zRenderHome() }catch(e){} },0) } }catch(e){}
      try{ var kk=z27St(), nt=j.lv||''; if((kk.t||'')!==nt){ kk.t=nt; save(); setTimeout(function(){ try{ Z27.rd=''; z27Rot(); zRenderHome() }catch(e){} },0) } }catch(e){} accMsg('Saved online'); return true }) },function(){ accMsg('Offline. Saved on this device.'); return false }) }
var save8=save; save=function(){ save8(); accPush() };
var zRecSave8=zRecSave; zRecSave=function(meta,blob){ if(ACC&&ACC.code&&blob&&blob.size&&blob.size<1400000){ var m={kind:meta.kind,ref:meta.ref,target:meta.target,heard:meta.heard,prompt:meta.prompt,ok:meta.ok,score:meta.score,ms:meta.ms}; try{ fetch('/api/rec',{method:'POST',headers:{'Content-Type':blob.type||'audio/webm','X-Code':ACC.code,'X-Meta':encodeURIComponent(JSON.stringify(m))},body:blob}).catch(function(){}) }catch(e){} } return zRecSave8(meta,blob) };
function accPanel(){ var p=h('div',{class:'panel',id:'z8-acc'});
  if(ACC&&ACC.code){ p.appendChild(h('span',{class:'lbl',text:'Saved online'})); p.appendChild(h('div',{class:'row between'},[h('div',{},[h('div',{class:'small muted',text:'Your code · use it to sign in on your phone'}),h('div',{class:'z8code',text:ACC.code.slice(0,4)+'-'+ACC.code.slice(4)})]),h('button',{class:'chip',text:'Copy',onclick:function(e){ try{ navigator.clipboard.writeText(ACC.code); e.target.textContent='Copied' }catch(x){} }})]));
    p.appendChild(h('p',{class:'small muted',id:'z8-sync',text:ACCS.msg||'Your progress and recordings save online, so your teacher can review them.'}));
    p.appendChild(h('div',{class:'row'},[h('button',{class:'chip',text:'Save now',onclick:function(){ accMsg('Saving…'); accPush(true) }}),h('button',{class:'chip',text:'Sign out on this device',onclick:function(){ if(confirm('Sign out here? Your work stays saved online and on this device.')){ accSet(null); ACCN=[]; z8RenderProg() } }})])) }
  else { var code=h('input',{type:'text',placeholder:'Your 8-letter code',autocomplete:'off',style:'text-transform:uppercase'}), msg=h('p',{class:'small',style:'color:var(--bad)'});
    p.appendChild(h('span',{class:'lbl',text:'Save online'})); p.appendChild(h('p',{class:'muted',text:'Right now your work is saved only in this browser. Get a code to save it online: it follows you to your phone, and your teacher can review your recordings.'}));
    p.appendChild(h('button',{class:'btn primary wide',text:'Get my code',onclick:function(e){ e.target.disabled=true; msg.textContent=''; fetch('/api/join',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:(S.me&&S.me.name)||'Student'})}).then(function(r){ return r.json().then(function(j){ if(!r.ok||!j.code) throw new Error(j.error||'x'); accSet({id:j.id,code:j.code}); accPush(true); z8RenderProg() }) }).catch(function(err){ e.target.disabled=false; msg.textContent=(err&&err.message&&err.message!=='x'&&!/fetch|JSON|token/i.test(err.message))?err.message:'Could not reach the server. Online saving only works on the website.' }) }}));
    p.appendChild(h('details',{},[h('summary',{class:'small muted',text:'I already have a code'}),h('div',{class:'row',style:'margin-top:8px;flex-wrap:nowrap'},[code,h('button',{class:'btn',text:'Sign in',onclick:function(){ var c=code.value.toUpperCase().replace(/[^A-Z0-9]/g,''); if(c.length<8){ msg.textContent='The code has 8 letters and numbers.'; return } msg.textContent=''; accSet({code:c}); accPull(true).then(function(ok){ if(!ok){ accSet(null); msg.textContent='That code was not found.'; } z8RenderProg() }) }})])])); p.appendChild(msg) }
  return p }
function z8RenderProg(){ var el=$('#z-prog'); if(!el) return; el.innerHTML=''; var sum=accSum(), td=zTodayDone(), dots=h('div',{class:'z8dots'});
  for(var i=13;i>=0;i--){ var t=Date.now()-i*DAY, d=S.d6&&S.d6[dayKey(new Date(t))], on=!!(d&&(d.q||d.s||d.sc||d.w||d.fc||d.van||d.sp||d.ear||d.wr)); dots.appendChild(h('i',{class:on?'on':'',title:new Date(t).toLocaleDateString()})) }
  el.appendChild(h('div',{class:'panel'},[h('span',{class:'lbl',text:'Last 14 days'}),dots,h('div',{class:'stats'},[h('div',{class:'stat'},[h('span',{class:'lbl',text:'This week'}),h('strong',{text:sum.d+' / 7'}),h('span',{class:'small muted',text:'days practised'})]),h('div',{class:'stat'},[h('span',{class:'lbl',text:'Sounds'}),h('strong',{text:sum.van+' / '+C7.van.length}),h('span',{class:'small muted',text:'lessons'})]),h('div',{class:'stat'},[h('span',{class:'lbl',text:'Cards'}),h('strong',{text:String(sum.fc)}),h('span',{class:'small muted',text:'learned'})]),h('div',{class:'stat'},[h('span',{class:'lbl',text:'Questions'}),h('strong',{text:String(sum.q)}),h('span',{class:'small muted',text:'answered in time'})]),h('div',{class:'stat'},[h('span',{class:'lbl',text:'Stories'}),h('strong',{text:String(sum.st)}),h('span',{class:'small muted',text:'chapters read'})])])]));
  if(ACCN.length){ var np=h('div',{class:'panel'},[h('h2',{text:'From your teacher'})]); ACCN.slice(0,12).forEach(function(n){ np.appendChild(h('div',{class:'z8note'},[h('div',{class:'small muted',text:new Date(n.t).toLocaleDateString()+(n.about?' · about: '+n.about:'')}),h('div',{text:n.text})])) }); el.appendChild(np) }
  var weak=[]; try{ zAllIds().forEach(function(id){ var s=S.q[id]; if(s&&(s.miss||0)>0) weak.push([id,s.miss]) }); weak.sort(function(a,b){ return b[1]-a[1] }) }catch(e){}
  if(weak.length){ var wp=h('div',{class:'panel'},[h('h2',{text:'Needs work'}),h('p',{class:'small muted',text:'Questions you have missed most. Tap one to hear it.'})]); weak.slice(0,6).forEach(function(w){ var p=zP(w[0]); if(!p) return; wp.appendChild(h('div',{class:'row',style:'flex-wrap:nowrap'},[h('div',{style:'flex:1;min-width:0'},[zVi(p.q,17),h('div',{class:'small muted',text:(p.qEn||'')+' · missed '+w[1]+'×'})]),zPlay(p.q)])) }); el.appendChild(wp) }
  el.appendChild(accPanel());
  el.appendChild(h('button',{class:'btn wide',text:'My recordings on this device',onclick:function(){ location.hash='teach' }})) }
function z8RenderPrac(){ var el=$('#z-prac'); if(!el) return; el.innerHTML=''; var nx=null, vn=vanNext(), c={due:0}; try{ nx=zNextChapter(); c=zCount(zAllIds()) }catch(e){} var fq=fcQueue().length;
  function tile(pic,vi,en,next,go,k){ return h('button',{class:'settile z8tile gt'+k,onclick:go},[h('span',{class:'gpic','aria-hidden':'true',text:pic}),h('b',{text:vi}),h('span',{class:'small muted',text:en}),h('span',{class:'z8next',text:next})]) }
  el.appendChild(h('div',{class:'setgrid z8grid'},[
    tile('👄','Âm · Sounds','Tones, vowels and the spelling rules','Next: '+vn.t,function(){ location.hash='van' },0),
    tile('🃏','Thẻ · Cards','Picture cards, a few new ones a day',fq?fq+' cards ready':'Nothing due',function(){ location.hash='fc' },1),
    tile('🎤','Nói · Speak','Answer questions out loud, scenes',(c.due||0)+' questions due',function(){ location.hash='quest' },2),
    tile('📖','Truyện · Stories','Short picture stories, then a quick practice',(function(){ var x; try{ x=z116Next('') }catch(e){} x=x||nx; return x?('Next: '+(x.s.ch.length>1?x.s.ch[x.i].t:x.s.t)):'Reread a chapter' })(),function(){ z61List() },3)])) }
MOREV=['more','today','qa','cards','listen','teach'];
var PRACV=['prac','van','fc','quest','story','tones'];
VIEWS.push('prac','prog');
go=function(v){ if(VIEWS.indexOf(v)<0) v='home'; VIEWS.forEach(function(k){ var s=$('#v-'+k); if(s) s.hidden=k!==v }); var tab=PRACV.indexOf(v)>=0?'prac':(MOREV.indexOf(v)>=0?'more':v); $$('.tab').forEach(function(t){ if(t.dataset.go===tab) t.setAttribute('aria-current','page'); else t.removeAttribute('aria-current') }); var bk=$('#z8-back'); if(bk) bk.hidden=!(PRACV.indexOf(v)>0); try{ if(v==='prog') z8RenderProg(); if(v==='prac') z8RenderPrac() }catch(e){} window.scrollTo(0,0) };
var zRenderAll9=zRenderAll; zRenderAll=function(){ zRenderAll9(); z8RenderPrac(); z8RenderProg(); };
if(!$('#z8-back')){ var bk8=h('button',{class:'chip',id:'z8-back',hidden:true,text:'‹ Practice',onclick:function(){ location.hash='prac' }}); var app8=$('#app'); if(app8) app8.insertBefore(bk8,app8.firstChild) }
if(ACC&&ACC.code) setTimeout(function(){ accPull(false) },1200);

/* ---- 9.1: Trò chuyện · talk with the AI (needs sign-in, teacher switch, and an AI key on the server) ---- */
var CHATS=[
 ['open','🌏','Nói gì cũng được','Talk about anything','','anh','em'],
 ['free','💬','Nói chuyện tự do','Free small talk','You are a friendly neighbour of about the same age. Chat about daily life: where they live, work, food, the weekend, learning Vietnamese.','anh','em'],
 ['cafe','☕','Ở quán cà phê','At a café','You work at a small Saigon café. Take the order: drink, hot or iced, sugar, here or to go, then the price and payment.','anh','em'],
 ['ship','📦','Shipper gọi','The delivery call','You are a delivery driver phoning the customer. You are downstairs and need the building, floor and apartment number, and whether they come down or you leave it with the guard.','anh','em'],
 ['cho','🧺','Ở chợ','At the market','You sell fruit and clothes at a market stall. The customer asks prices and bargains. Give prices in ngàn.','anh','chị'],
 ['meet','🤝','Gặp người mới','Meeting someone new','You are meeting the learner for the first time at a friend’s dinner. Ask their name, where they are from, their work, how long they have been in Vietnam, why they are here.','anh','em'],
 ['grab','🛵','Đi Grab','A Grab ride','You are a Grab driver. Confirm the destination, ask where to stop, make small talk about traffic and the weather, and say the fare.','anh','em'],
 ['gym','🏋️','Ở phòng gym','At the gym','You are a regular at the gym chatting between sets: what they train today, how often, their work, food.','anh','em'],
 ['home','🔧','Sửa đồ trong nhà','Something broke at home','You manage the apartment. The tenant reports a problem (aircon, water, wifi). Ask what is wrong, which room, and arrange a time for the repair.','anh','chị']];
function z9Chat(sc,topic){ var engOnce=false, body=zOpen(), tok=Z.tok, hist=[], busy=false, showEn=!!S.set.chen, log=h('div',{class:'z9log'}), status=h('p',{class:'z7status'}), inp=h('input',{type:'text',placeholder:'…or type your answer',autocomplete:'off'}), fixes=[], turns=0;
  body.appendChild(zTop('Trò chuyện · '+sc[3],null,['Speak',function(){ closeSheet(); location.hash='quest' }]));
  function alive(){ return tok===Z.tok }
  function say(text,done){ ZS.tok++; stopAudio(); if(clipFor(text)) return zSay(text,{onend:done}); var fired=false, end=function(){ if(fired) return; fired=true; clearTimeout(g); if(done) done() }, g=setTimeout(end,2500+text.split(/\s+/).length*900); if(!speakPhone(text,{rate:SP(),onend:end})) end() }
  function bubble(who,vi,en){ var b=h('div',{class:'z9b '+who},[z7col(h('div',{class:'z9vi'},[who==='ai'?zGlossSpans(vi,function(sp,key,phrase){ var g=C6.gloss[key]; sp.title=g||''; status.textContent=phrase+(g?' · '+g:''); status.className='z7status'; zSay(phrase.toLowerCase()) }):document.createTextNode(vi)]))]); if(en) b.appendChild(h('div',{class:'z9en small muted',hidden:!showEn,text:en})); if(who==='ai') b.appendChild(h('button',{class:'play z9play','aria-label':'Play again',html:PLAY_ICON,onclick:function(){ say(vi) }})); log.appendChild(b); try{ b.scrollIntoView({block:'end',behavior:'smooth'}) }catch(e){} return b }
  function fail(j,status0){ busy=false; var t=(j&&j.error)||'Could not reach the AI.'; status.className='z7status bad'; status.textContent=t; if(!j||j.code==='ai'||!j.code){ pendBox.innerHTML=''; pendBox.appendChild(h('button',{class:'chip',text:'↻ Try again',onclick:function(){ pendBox.innerHTML=''; aiTurn(null) }})) } if(j&&j.code==='signin') log.appendChild(h('button',{class:'btn primary',text:'Go to Progress to get a code',onclick:function(){ closeSheet(); location.hash='prog' }})) }
  function ask(mode){ return fetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json','X-Code':(ACC&&ACC.code)||''},body:JSON.stringify({mode:mode||'talk',open:sc[0]==='open',scene:sc[0]==='open'?z11Scene(topic):sc[4],you:sc[5],them:sc[6],name:(S.me&&S.me.name)||'',history:hist})}).then(function(r){ return r.json().then(function(j){ if(!r.ok) throw j; return j }) }) }
  function aiTurn(mine){ if(!alive()||busy) return; busy=true; status.className='z7status'; status.textContent='…'; ask().then(function(j){ if(!alive()) return; busy=false; status.textContent=''; if(j.help) log.appendChild(h('div',{class:'z11help'},[h('span',{class:'lbl',text:'🇬🇧 In English'}),h('div',{text:j.help})]));
      if(mine&&j.fix&&j.fix.replace(/[.?!,\s]/g,'').toLowerCase()!==mine.text.replace(/[.?!,\s]/g,'').toLowerCase()){ fixes.push([mine.text,j.fix,j.note]); mine.el.appendChild(h('div',{class:'z9fix'},[h('span',{class:'lbl',text:'Better'}),h('div',{class:'row',style:'flex-wrap:nowrap'},[z7col(h('div',{style:'flex:1;font-weight:600'},[colorize(j.fix,false)])),zPlay(j.fix)]),j.note?h('div',{class:'small muted',text:j.note}):null])) }
      hist.push({role:'assistant',content:j.vi}); bubble('ai',j.vi,j.en); say(j.vi,function(){ setTimeout(function(){ if(alive()&&zMic()&&!busy&&!pend) listen() },500) }) },function(j){ if(alive()) fail(j) }) }
  function mineTurn(text,blob){ if(!text||busy) return; turns++; var b=bubble('me',text); hist.push({role:'user',content:text}); var last=hist.length>1?hist[hist.length-2].content:''; if(blob) zRecSave({kind:'chat',ref:sc[0],target:text,prompt:last,heard:text,score:1,ok:true},blob); zDay('chat'); save(); aiTurn({text:text,el:b}) }
  var pend=null;
  function cancelPend(){ if(pend){ clearInterval(pend.timer); pend=null } pendBox.innerHTML='' }
  function listen(){ if(!alive()||busy) return; cancelPend(); if(SPEECH.cur) SPEECH.cur.abort(); SPEECH.fast=4000; status.className='z7status on'; var eng=engOnce; engOnce=false; SPEECH.lang=eng?'en-US':''; status.textContent=eng?'🇬🇧 Ask your question in English':'🎤 Your turn · take your time';
    zHear56(20000,function(t){ status.textContent=(eng?'🇬🇧 ':'🎤 ')+t }).then(function(res){ SPEECH.fast=0; SPEECH.lang=''; if(!alive()) return; status.className='z7status'; var t=(res.alts&&res.alts[0])||res.text||''; t=String(t).trim(); if(!t){ status.textContent='I did not hear anything. Tap Speak to try again, or type.'; return }
      status.textContent=''; inp.value=t; var left=4, lab=h('span',{class:'small muted',text:'Sending in '+left+'…'});
      pendBox.innerHTML=''; pendBox.appendChild(h('div',{class:'row'},[lab,h('button',{class:'chip',text:'Send now',onclick:function(){ go1() }}),h('button',{class:'chip',text:'🎤 Say it again',onclick:function(){ inp.value=''; listen() }}),h('button',{class:'chip',text:'Let me fix the text',onclick:function(){ cancelPend(); inp.focus() }})]));
      function go1(){ var v=inp.value.trim(), bl=res.blob; cancelPend(); inp.value=''; if(v) mineTurn(v,bl) }
      pend={timer:setInterval(function(){ if(!alive()){ cancelPend(); return } left--; if(left<=0) go1(); else lab.textContent='Sending in '+left+'…' },1000)} }) }
  var micb=h('button',{class:'btn primary',style:'white-space:nowrap;flex:none',text:'🎤 Speak',onclick:function(){ ZS.tok++; stopAudio(); try{ speechSynthesis.cancel() }catch(e){} if(zMic()) listen(); else micOn().then(function(){ renderMic(); listen() },function(){ status.className='z7status bad'; status.textContent='The browser did not allow the microphone. You can type instead.' }) }});
  inp.addEventListener('keydown',function(e){ if(e.key==='Enter'&&inp.value.trim()){ cancelPend(); if(SPEECH.cur) SPEECH.cur.abort(); SPEECH.fast=0; var t=inp.value.trim(); inp.value=''; mineTurn(t) } }); inp.addEventListener('input',function(){ if(pend) cancelPend() });
  var hintBox=h('div',{class:'stack'}), pendBox=h('div',{});
  zSwap(body,[h('div',{class:'stack',style:'gap:4px'},[h('span',{class:'lbl',text:sc[2]}),h('p',{class:'small muted',text:sc[0]==='open'?('Talk about anything'+(topic?' · topic: '+topic:'')+'. Stuck? Type or ask in English and it explains, then keeps going in Vietnamese.'):('You are '+sc[5]+', the other person is '+sc[6]+'. Tap a word to hear it. Mistakes are fine: keep talking.')})]),log,status,pendBox,hintBox,
    h('div',{class:'row',style:'flex-wrap:nowrap'},[micb,inp]),
    h('div',{class:'row'},[h('button',{class:'chip',text:'🇬🇧 Ask in English',onclick:function(){ ZS.tok++; stopAudio(); try{ speechSynthesis.cancel() }catch(e){} engOnce=true; if(zMic()) listen(); else micOn().then(function(){ renderMic(); listen() },function(){ engOnce=false; status.className='z7status bad'; status.textContent='No microphone. Type your question in English instead.' }) }}),h('button',{class:'chip','aria-pressed':String(showEn),text:'English',onclick:function(e){ showEn=!showEn; S.set.chen=showEn; save(); $$('.z9en',log).forEach(function(x){ x.hidden=!showEn }); e.target.setAttribute('aria-pressed',String(showEn)) }}),
      h('button',{class:'chip',text:'💡 What could I say?',onclick:function(){ hintBox.innerHTML=''; hintBox.appendChild(h('p',{class:'small muted',text:'…'})); ask('hint').then(function(j){ hintBox.innerHTML=''; (j.hints||[]).forEach(function(x){ hintBox.appendChild(h('div',{class:'panel',style:'padding:10px 12px'},[h('div',{class:'row',style:'flex-wrap:nowrap'},[z7col(h('div',{style:'flex:1;font-weight:600'},[colorize(x.vi,false)])),zPlay(x.vi)]),h('div',{class:'small muted',text:x.en})])) }); if(!(j.hints||[]).length) hintBox.appendChild(h('p',{class:'small muted',text:'No ideas came back. Try again.'})) },function(j){ hintBox.innerHTML=''; fail(j) }) }}),
      h('button',{class:'chip',text:'Finish · see my corrections',onclick:function(){ ZS.tok++; stopAudio(); try{ speechSynthesis.cancel() }catch(e){} if(SPEECH.cur) SPEECH.cur.abort(); tick(); var kids=[h('span',{class:'lbl',text:'Conversation done'}),h('h1',{text:'You spoke '+turns+(turns===1?' time':' times')})]; if(fixes.length){ kids.push(h('p',{class:'muted',text:'Say each corrected line out loud once.'})); fixes.forEach(function(f){ kids.push(h('div',{class:'panel',style:'padding:12px'},[h('div',{class:'small muted',text:'You said: '+f[0]}),h('div',{class:'row',style:'flex-wrap:nowrap'},[z7col(h('div',{style:'flex:1;font-weight:600;font-size:18px'},[colorize(f[1],false)])),zPlay(f[1])]),f[2]?h('div',{class:'small muted',text:f[2]}):null])) }) } else kids.push(h('p',{class:'muted',text:turns?'No corrections this time.':'Nothing said yet.'})); kids.push(h('button',{class:'btn primary wide',text:'Another conversation',onclick:function(){ closeSheet(); location.hash='quest'; setTimeout(z9Pick,200) }})); kids.push(h('button',{class:'btn wide',text:'Done',onclick:function(){ closeSheet() }})); zSwap(body,kids) }})])]);
  aiTurn(null) }
function z9Pick(){ var body=zOpen(); body.appendChild(zTop('Trò chuyện · conversation',null,['Speak',function(){ closeSheet(); location.hash='quest' }]));
  var g=h('div',{class:'setgrid'}); CHATS.forEach(function(sc,i){ g.appendChild(h('button',{class:'settile gt'+(i%6),onclick:function(){ if(sc[0]==='open') z11Topic(sc); else z9Chat(sc) }},[h('span',{class:'gpic','aria-hidden':'true',text:sc[1]}),h('b',{text:sc[2]}),h('span',{class:'small muted',text:sc[3]})])) });
  zSwap(body,[h('div',{class:'stack',style:'gap:4px'},[h('span',{class:'lbl',text:'Trò chuyện · talk with the AI'}),h('h1',{text:'Pick a situation'}),h('p',{class:'muted',text:'A real back-and-forth in simple Saigon Vietnamese. It talks, you answer out loud, and it quietly shows a better way to say it when you slip.'})]),
    (ACC&&ACC.code)?null:h('div',{class:'panel'},[h('p',{text:'You need your code first, so the conversation can be saved for your teacher.'}),h('button',{class:'btn primary',text:'Go to Progress to get a code',onclick:function(){ closeSheet(); location.hash='prog' }})]),g,
    h('p',{class:'note',text:'The AI’s voice is your device’s Vietnamese voice, not the recorded Saigon voices, so it will sound different. What it says is written by an AI and has not been checked by a teacher.'})]) }
var zRenderAll10=zRenderAll; zRenderAll=function(){ zRenderAll10(); var q=$('#v-quest'), sp=$('#z8-speak'); if(q&&sp&&!$('#z9-chat')){ var b=h('button',{class:'btn wide z7speakbtn',id:'z9-chat',onclick:z9Pick},[h('span',{class:'gpic sm','aria-hidden':'true',text:'🗨️'}),h('div',{style:'text-align:left;flex:1'},[h('b',{text:'Trò chuyện · talk with the AI'}),h('div',{class:'small',text:'A real conversation: café, delivery call, market, small talk. It answers what you actually say.'})])]); sp.parentNode.insertBefore(b,sp.nextSibling) } };

/* ===== 10 (14 Nov 2026): games in view, listen more, write it say it, sharp ears, both ways ===== */
var LISTEN10=[
 ['🎧','VTM · Southern Vietnamese','Podcast. A Saigon teacher talks a little slower than normal, no script.','https://podcasts.apple.com/podcast/id1724614337'],
 ['📻','HowToVietnamese · Southern lessons','Podcast with slow short stories in the southern accent.','https://podcasts.apple.com/podcast/id1531464942'],
 ['▶️','Learn Vietnamese with Annie','YouTube. Saigon-based teacher, southern accent, short lessons.','https://www.youtube.com/results?search_query=Learn+Vietnamese+with+Annie+southern'],
 ['▶️','Southern Vietnamese For Foreigners','YouTube. Saigon dialect, pronunciation and everyday phrases.','https://www.youtube.com/results?search_query=Southern+Vietnamese+For+Foreigners+SVFF'],
 ['🎧','Go Vietnamese','Podcast. Conversations and stories; pick the southern episodes.','https://creators.spotify.com/pod/profile/go-vietnamese/'],
 ['▶️','Tiếng Việt Ơi','YouTube. Mixed accents: choose the episodes marked Southern.','https://www.youtube.com/results?search_query=Tieng+Viet+Oi+southern+listening']];
function z10ListenPick(){ var n=Math.floor(Date.now()/DAY); return LISTEN10[n%LISTEN10.length] }
function z10ListenCard(){ var x=z10ListenPick();
  return h('div',{class:'panel z10listen'},[h('span',{class:'lbl',text:'Nghe thêm · listen more (outside the app)'}),h('div',{class:'row',style:'flex-wrap:nowrap;align-items:flex-start'},[h('span',{class:'gpic sm','aria-hidden':'true',text:x[0]}),h('div',{style:'flex:1;min-width:0'},[h('b',{text:x[1]}),h('div',{class:'small muted',text:x[2]})])]),
    h('p',{class:'small',text:'10 minutes. First time, just listen. Second time, pause after one sentence and say it back. A new pick every day.'}),
    h('a',{class:'btn wide',href:x[3],target:'_blank',rel:'noopener',text:'Open '+x[1].split(' · ')[0]})]) }
function z10Games(){ closeSheet(); location.hash='today'; setTimeout(function(){ var p=document.getElementById('games-panel')||document.getElementById('path-panel'); try{ if(p) p.scrollIntoView({behavior:'smooth'}) }catch(e){} },150) }
function z10MoreRow(){ return h('div',{class:'panel'},[h('span',{class:'lbl',text:'Want more?'}),h('div',{class:'setgrid'},[
  h('button',{class:'settile gt4',onclick:function(){ z10Write() }},[h('span',{class:'gpic','aria-hidden':'true',text:'✍️'}),h('b',{text:'Viết · Write it, say it'}),h('span',{class:'small muted',text:'Write a question and build up the answer'})]),
  h('button',{class:'settile gt5',onclick:z10Games},[h('span',{class:'gpic','aria-hidden':'true',text:'🎲'}),h('b',{text:'Trò chơi · Games'}),h('span',{class:'small muted',text:'Match up, unjumble, sorting, rapid fire'})]),
  h('button',{class:'settile gt0',onclick:function(){ zEar10() }},[h('span',{class:'gpic','aria-hidden':'true',text:'👂'}),h('b',{text:'Nghe kỹ · Sharp ears'}),h('span',{class:'small muted',text:'3 more minutes of tones and vowels'})])])]) }
var zDoneDay10=zDoneDay; zDoneDay=function(){ zDoneDay10(); var body=$('#sheet-body'); if(!body) return; body.appendChild(z10MoreRow()); body.appendChild(z10ListenCard()) };
var z8RenderPrac10=z8RenderPrac; z8RenderPrac=function(){ z8RenderPrac10(); var g=$('#z-prac .z8grid'); if(!g) return; var wn=(S.wlog||[]).length;
  g.appendChild(h('button',{class:'settile z8tile gt4',onclick:function(){ z10Write() }},[h('span',{class:'gpic','aria-hidden':'true',text:'✍️'}),h('b',{text:'Viết · Write'}),h('span',{class:'small muted',text:'Write it, build it, say it, send it to your teacher'}),h('span',{class:'z8next',text:wn?wn+' sent':'Start with one question'})]));
  g.appendChild(h('button',{class:'settile z8tile gt5',onclick:z10Games},[h('span',{class:'gpic','aria-hidden':'true',text:'🎲'}),h('b',{text:'Trò chơi · Games'}),h('span',{class:'small muted',text:'All the picture games, the path and rapid fire'}),h('span',{class:'z8next',text:'Open the games'})]));
  g.appendChild(h('button',{class:'settile z8tile gt0',onclick:function(){ zEar10() }},[h('span',{class:'gpic','aria-hidden':'true',text:'👂'}),h('b',{text:'Nghe kỹ · Sharp ears'}),h('span',{class:'small muted',text:'Hear the difference: tones and vowels, both voices'}),h('span',{class:'z8next',text:(zEarDue10().length?zEarDue10().length+' sounds to redo':'3 minutes')})]));
  var el=$('#z-prac'); el.appendChild(z10ListenCard()) };

/* ---- Sharp ears: hear one word (either voice), pick it from look-alikes; misses come back next day ---- */
function zEarSets10(){ var upto=0; C7.van.forEach(function(g,i){ if(vanDone(g.id)||g===vanNext()) upto=Math.max(upto,i) }); var out=[]; C7.van.slice(0,upto+1).forEach(function(g){ (g.sets||[]).forEach(function(st,si){ if(st.length>=2) out.push({id:g.id+':'+si,g:g,w:st}) }) }); return out }
function zEarDue10(){ var e=S.set.ear||{}, now=Date.now(); return Object.keys(e).filter(function(k){ return e[k]&&e[k].due&&e[k].due<=now }) }
function zEarPlay10(word,vi,done){ var c=AUD.idx&&AUD.idx.clips?(AUD.idx.clips[word]||AUD.idx.clips[word.toLowerCase()]):null; if(c&&c.length&&S.set.src!=='phone'){ var k=c.length>1?(vi%c.length):0; stopAudio(); return playClip(c[k],SP(),done,function(){ zSay(word,{onend:done}) }) } zSay(word,{onend:done}) }
function zEar10(onDone){ var body=zOpen(), tok=Z.tok, sets=zEarSets10(), N=12, n=0, right=0, due=zEarDue10(), queue=[];
  if(!S.set.ear||typeof S.set.ear!=='object') S.set.ear={};
  body.appendChild(zTop('Nghe kỹ · sharp ears',0,null));
  due.forEach(function(k){ var p=k.split('|'); var st=sets.filter(function(x){ return x.id===p[0] })[0]; if(st) queue.push({st:st,w:+p[1]}) });
  while(queue.length<N&&sets.length){ var st=sets[Math.floor(Math.random()*sets.length)]; queue.push({st:st,w:Math.floor(Math.random()*st.w.length)}) }
  queue=queue.slice(0,N);
  function alive(){ return tok===Z.tok }
  function finish(){ zDay('ear'); tick(); save(); zSwap(body,[h('div',{class:'panel',style:'align-items:center;text-align:center'},[h('span',{class:'lbl',text:'Done'}),h('div',{class:'score',text:right+' / '+queue.length}),h('p',{class:'muted',text:'Missed sounds come back tomorrow, in the other voice too.'}),h('button',{class:'btn primary wide',id:'rf-next',text:onDone?'Next part':'Done',onclick:function(){ if(onDone) onDone(); else closeSheet() }}),onDone?null:h('button',{class:'btn wide',text:'Go again',onclick:function(){ zEar10() }})])]) }
  function round(){ if(!alive()) return; if(n>=queue.length) return finish(); var bar=$('.sess-top .bar i',body); if(bar) bar.style.width=Math.round(n/queue.length*100)+'%';
    var it=queue[n], st=it.st, tw=st.w[it.w], voice=Math.floor(Math.random()*2), status=h('p',{class:'z7status',text:'Which word did you hear?'}), opts=h('div',{class:'z10opts'}), done=false, key=st.id+'|'+it.w;
    z7Shuffle(st.w.slice()).forEach(function(w){ opts.appendChild(h('button',{class:'btn z10opt',onclick:function(e){ if(done) return; done=true; var ok=w[0]===tw[0];
      if(ok){ right++; e.currentTarget.classList.add('good'); status.textContent='✓ '+tw[0]+' · '+tw[1]+' · now the other voice'; status.className='z7status good'; if(S.set.ear[key]) delete S.set.ear[key]; save(); zEarPlay10(tw[0],voice+1,function(){ setTimeout(function(){ if(alive()){ n++; round() } },500) }) }
      else { e.currentTarget.classList.add('bad'); Array.prototype.forEach.call(opts.children,function(b){ if(b.dataset.w===tw[0]) b.classList.add('good') }); status.textContent='It was '+tw[0]+' ('+tw[1]+'). Listen: '+tw[0]+' … then '+w[0]; status.className='z7status bad'; S.set.ear[key]={due:Date.now()+DAY*0.8,n:((S.set.ear[key]||{}).n||0)+1}; save();
        zEarPlay10(tw[0],voice,function(){ setTimeout(function(){ zEarPlay10(w[0],voice,function(){ if(!alive()) return; opts.appendChild(h('button',{class:'btn primary wide',text:'Next',onclick:function(){ n++; round() }})) }) },400) }) } },'data-w':w[0]},[h('span',{class:'z10pic','aria-hidden':'true',text:w[2]||''}),h('b',{text:w[0]}),h('span',{class:'small muted',text:w[1]})])) });
    zSwap(body,[h('span',{class:'lbl',text:(n+1)+' / '+queue.length+' · '+st.g.t+' · voice '+(voice+1)}),h('div',{class:'panel',style:'align-items:center;text-align:center'},[h('button',{class:'btn primary',text:'▶ Hear it again',onclick:function(){ zEarPlay10(tw[0],voice) }}),status]),opts]);
    setTimeout(function(){ if(alive()) zEarPlay10(tw[0],voice) },300) }
  if(!queue.length){ zSwap(body,[h('p',{class:'muted',text:'Open the first sound lesson first.'})]); return } round() }
var zToday10=zToday; zToday=function(){ if(!zTodayDone().ear) zEar10(function(){ zToday10() }); else zToday10() };
var zRenderHome10=zRenderHome; zRenderHome=function(){ zRenderHome10(); var plan=$('#z-plan'); if(!plan) return; var td=zTodayDone(), first=plan.querySelector('.zrow');
  var r=h('button',{class:'planrow zrow'+(td.ear?' done':''),onclick:function(){ zEar10() }},[h('span',{class:'pnum',text:td.ear?'✓':'👂'}),h('div',{style:'flex:1;min-width:0;text-align:left'},[h('b',{text:'Sharp ears · 3 min'}),h('div',{class:'small muted',text:'Hear the difference: tones and vowels in both voices'+(zEarDue10().length?' · '+zEarDue10().length+' to redo':'')})])]);
  if(first) plan.insertBefore(r,first); var el=$('#z-home'); if(el) el.appendChild(z10ListenCard()) };

/* ---- Write it, say it ---- */
var W10=[['Khi nào? · When?','Add when: hôm nay, hôm qua, mỗi ngày, buổi sáng, lúc 7 giờ, cuối tuần'],['Ở đâu? · Where?','Add where: ở nhà, ở quán, ở Quận 4, gần đây, ở phòng gym'],['Với ai? · Who with?','Add who with: với bạn, với gia đình, một mình, với thầy'],['Tại sao? · Why?','Add why: vì, tại vì, nên, để … (because, so, in order to)']];
var TELEX10='Telex: s = sắc (á) · f = huyền (à) · r = hỏi (ả) · x = ngã (ã) · j = nặng (ạ) · aa = â · aw = ă · ee = ê · oo = ô · ow = ơ · uw = ư · dd = đ';
function z10Mode(){ return S.set.wmode==='type'?'type':'hand' }
function z10Write(){ var body=zOpen(); body.appendChild(zTop('Viết · write it, say it',null,['Practice',function(){ closeSheet(); location.hash='prac' }]));
  var used=S.set.wq||{}, ids=zAllIds().filter(function(i){ var p=zP(i); return p&&p.q&&zAns(p) }), pick=z7Shuffle(ids.slice()).sort(function(a,b){ return (used[a]||0)-(used[b]||0) }).slice(0,6), own=h('input',{type:'text',placeholder:'Or type a question from class (Vietnamese)',autocomplete:'off'});
  body.appendChild(h('div',{class:'panel'},[h('h1',{text:'Pick a question'}),h('p',{class:'muted',text:'You write the question, then an answer, then make the answer longer four times. Then you say it out loud three times, faster each time, and send it to your teacher.'}),z10ModeSwitch(function(){})]));
  var list=h('div',{class:'stack'}); pick.forEach(function(id){ var p=zP(id); list.appendChild(h('button',{class:'btn wide z10q',onclick:function(){ z10Steps({id:id,q:p.q,qEn:p.qEn||'',ex:zAns(p)}) }},[h('div',{style:'text-align:left;flex:1'},[h('b',{text:p.q}),h('div',{class:'small muted',text:(p.qEn||'')+(used[id]?' · written '+used[id]+'×':'')})])])) });
  body.appendChild(list); body.appendChild(h('div',{class:'panel'},[own,h('button',{class:'btn',text:'Use my question',onclick:function(){ var v=own.value.trim(); if(v) z10Steps({id:'',q:v,qEn:'',ex:''}) }})]));
  if((S.wlog||[]).length) body.appendChild(h('button',{class:'btn wide',text:'My writing and teacher replies',onclick:function(){ closeSheet(); location.hash='prog' }})) }
function z10ModeSwitch(onch){ var a=h('button',{class:'chip'}), b=h('button',{class:'chip'}); function draw(){ var m=z10Mode(); a.setAttribute('aria-pressed',String(m==='hand')); b.setAttribute('aria-pressed',String(m==='type')); a.textContent='✍️ Write by hand'+(m==='hand'?' ✓':''); b.textContent='⌨️ Type it'+(m==='type'?' ✓':'') }
  a.onclick=function(){ S.set.wmode='hand'; save(); draw(); onch() }; b.onclick=function(){ S.set.wmode='type'; save(); draw(); onch() }; draw();
  return h('div',{class:'stack',style:'gap:6px'},[h('div',{class:'row'},[a,b]),h('div',{class:'small muted',text:'Writing by hand is suggested: it sticks better. Switch any time.'})]) }
function z10Steps(Q){ var body=zOpen(), tok=Z.tok, step=0, lines=[], photo='', total=2+W10.length; function alive(){ return tok===Z.tok }
  body.appendChild(zTop('Viết · '+Q.q,0,['Back',function(){ z10Write() }]));
  function stepTitle(k){ if(k===0) return ['Write the question','Copy it carefully, with every tone mark.']; if(k===1) return ['Write a short answer','Answer about your real life. One short sentence is fine.']; var w=W10[k-2]; return ['Make it longer · '+w[0],'Write your whole answer again and add one thing. '+w[1]] }
  function draw(){ if(!alive()) return; var bar=$('.sess-top .bar i',body); if(bar) bar.style.width=Math.round(step/(total+2)*100)+'%'; if(step>=total) return z10Photo();
    var t=stepTitle(step), m=z10Mode(), ta=h('textarea',{rows:'3',class:'z10ta',placeholder:m==='type'?'Type here with the Vietnamese keyboard (Telex)':'(Optional) type it here too',autocomplete:'off',spellcheck:'false'}), hint=h('p',{class:'small muted z10telex',hidden:!S.set.wtelex,text:TELEX10}), prev=lines.slice(0,step).filter(Boolean);
    ta.value=lines[step]||(step>=2?(lines[step-1]||''):'');
    var kids=[h('span',{class:'lbl',text:'Step '+(step+1)+' of '+total}),h('h1',{text:t[0]}),h('p',{class:'muted',text:t[1]})];
    if(step===0) kids.push(h('div',{class:'row',style:'flex-wrap:nowrap'},[h('div',{style:'flex:1'},[zVi(Q.q,24),Q.qEn?h('div',{class:'small muted',text:Q.qEn}):null]),zPlay(Q.q)]));
    if(step===1&&Q.ex) kids.push(h('details',{},[h('summary',{class:'small',text:'Stuck? See an example answer'}),zVi(Q.ex,18),h('div',{},[zPlay(Q.ex)])]));
    if(prev.length&&step>=1) kids.push(h('div',{class:'z10prev'},[h('span',{class:'lbl',text:'So far'})].concat(prev.map(function(l){ return h('div',{class:'small',text:l}) }))));
    if(m==='hand') kids.push(h('div',{class:'z10paper',text:step===0?'✍️ Write the question on your paper.':(step===1?'✍️ Write your answer under the question.':'✍️ Write the whole answer again on a new line, with the new part added.')}));
    kids.push(z10ModeSwitch(function(){ lines[step]=ta.value.trim(); draw() }));
    kids.push(ta); kids.push(h('button',{class:'chip',text:S.set.wtelex?'Hide Telex keys':'Show Telex keys',onclick:function(e){ S.set.wtelex=!S.set.wtelex; save(); hint.hidden=!S.set.wtelex; e.target.textContent=S.set.wtelex?'Hide Telex keys':'Show Telex keys' }})); kids.push(hint);
    var err=h('p',{class:'z7status bad',hidden:true});
    kids.push(h('div',{class:'row'},[step>0?h('button',{class:'btn',text:'‹ Back',onclick:function(){ lines[step]=ta.value.trim(); step--; draw() }}):null,h('button',{class:'btn primary',id:'rf-next',text:m==='hand'?'Done · next':'Next',onclick:function(){ var v=ta.value.trim(); if(m==='type'&&!v){ err.hidden=false; err.textContent='Type it first, or switch to Write by hand.'; return } lines[step]=v; step++; draw() }}),step>=3?h('button',{class:'btn',text:'That is enough · finish',onclick:function(){ var v=ta.value.trim(); lines[step]=(v&&v!==lines[step-1])?v:''; lines.length=step+1; step=total; draw() }}):null]));
    kids.push(err); zSwap(body,[h('div',{class:'panel'},kids)]); try{ if(m==='type') ta.focus() }catch(e){} }
  function z10Photo(){ var m=z10Mode(), prev=h('div',{class:'z10photo'}), inp=h('input',{type:'file',accept:'image/*',capture:'environment',hidden:true}), st=h('p',{class:'small muted'});
    inp.addEventListener('change',function(){ var f=inp.files&&inp.files[0]; if(!f) return; st.textContent='Getting the photo ready…'; z10Shrink(f,function(d){ photo=d; prev.innerHTML=''; if(d){ prev.appendChild(h('img',{src:d,alt:'Your page'})); st.textContent='Looks good? You can take it again.' } else st.textContent='Could not read that photo. Try again.' }) });
    var kids=[h('span',{class:'lbl',text:'Photo of your page'}),h('h1',{text:m==='hand'?'Take a photo of your page':'Add a photo (optional)'}),h('p',{class:'muted',text:m==='hand'?'Your teacher will see your handwriting and the tone marks.':'You typed it, so the teacher can already read it. Add a photo only if you also wrote it out.'}),inp,h('button',{class:'btn wide',text:'📷 Take or choose a photo',onclick:function(){ inp.click() }}),z24Extra(function(d){ photo=d; prev.innerHTML=''; if(d){ prev.appendChild(h('img',{src:d,alt:'Your page'})); st.textContent='Looks good? You can take it again.' } }),prev,st,
      h('button',{class:'btn primary wide',id:'rf-next',text:'Next · say it out loud',onclick:function(){ z10Say() }})];
    zSwap(body,[h('div',{class:'panel'},kids)]) }
  function finalLine(){ var ls=lines.slice(1).filter(Boolean); return ls.length?ls[ls.length-1]:'' }
  function z10Say(){ var fl=finalLine(), secs=[30,20,12], k=0, recs=0, outs=h('div',{class:'stack'}); if(!alive()) return;
    if(!zMic()){ zSwap(body,[h('div',{class:'panel'},[h('h1',{text:'Say it out loud'}),h('p',{class:'muted',text:'This step needs the microphone (Chrome on a computer or phone).'}),h('button',{class:'btn primary wide',text:'Turn on the microphone',onclick:function(e){ micOn().then(function(){ renderMic(); z10Say() },function(){ e.target.replaceWith(h('p',{class:'small',style:'color:var(--bad)',text:'The microphone was not allowed. You can still send your writing.'})) }) }}),h('button',{class:'btn wide',text:'Skip · send without recordings',onclick:function(){ z10Send(0) }})])]); return }
    function one(){ if(!alive()) return; if(k>=secs.length) return z10Send(recs); var left=secs[k], ring=h('div',{class:'score',text:left+' s'}), status=h('p',{class:'z7status on',text:'🎤 Go · say your whole answer'}), heard=h('p',{class:'heard z7heard'}), iv;
      zSwap(body,[h('div',{class:'panel',style:'align-items:center;text-align:center'},[h('span',{class:'lbl',text:'Say it '+(k+1)+' of 3 · '+secs[k]+' seconds'}),fl?zVi(fl,20):h('p',{class:'muted',text:'Read your longest answer from your paper.'}),h('p',{class:'small muted',text:k===0?'Take your time.':(k===1?'Again, a bit faster.':'Last time, fastest. Try not to look.')}),ring,status,heard]),outs]);
      iv=setInterval(function(){ if(!alive()){ clearInterval(iv); return } left--; ring.textContent=Math.max(0,left)+' s'; if(left<=0) clearInterval(iv) },1000);
      SPEECH.fast=3000; zHear56(secs[k]*1000,function(t){ heard.textContent=t }).then(function(res){ clearInterval(iv); SPEECH.fast=0; if(!alive()) return; var j=fl?zJudge(fl,res,null,false):{ok:!!(res.alts&&res.alts.length),score:0,heard:(res.alts||[])[0]||''};
        if(res.blob&&res.blob.size){ recs++; zRecSave({kind:'write',ref:'w'+Q.t0,target:fl||Q.q,prompt:Q.q,heard:j.heard,score:Math.round((j.score||0)*100)/100,ok:j.ok,ms:res.first},res.blob) }
        outs.appendChild(h('div',{class:'small',text:'Round '+(k+1)+': '+(j.heard||'(nothing heard)')})); k++; setTimeout(one,900) }) }
    one() }
  function z10Send(recs){ if(!alive()) return; var ls=lines.filter(Boolean), st=h('p',{class:'z7status',text:'Sending to your teacher…'}), body2=[h('div',{class:'panel',style:'align-items:center;text-align:center'},[h('span',{class:'lbl',text:'Done'}),h('h1',{text:'Giỏi lắm!'}),h('div',{class:'stack',style:'text-align:left;width:100%'},ls.map(function(l){ return h('div',{text:l}) })),st])];
    zSwap(body,body2); if(!S.wlog) S.wlog=[]; S.wlog.unshift({t:Date.now(),q:Q.q,lines:ls,mode:z10Mode()}); S.wlog=S.wlog.slice(0,60); if(Q.id){ if(!S.set.wq) S.set.wq={}; S.set.wq[Q.id]=(S.set.wq[Q.id]||0)+1 } zDay('wr'); tick(); save();
    var after=[h('button',{class:'btn primary wide',text:'Write another',onclick:function(){ z10Write() }}),h('button',{class:'btn wide',text:'Done',onclick:closeSheet})];
    if(!ACC||!ACC.code){ st.className='z7status bad'; st.textContent='Saved on this device. To send it to your teacher, get your code on the Progress page first.'; after.unshift(h('button',{class:'btn wide',text:'Go to Progress',onclick:function(){ closeSheet(); location.hash='prog' }})); after.forEach(function(b){ body.lastChild.appendChild(b) }); return }
    fetch('/api/w',{method:'POST',headers:{'Content-Type':'application/json','X-Code':ACC.code},body:JSON.stringify({q:Q.q,qEn:Q.qEn,mode:z10Mode(),lines:ls,photo:photo,recs:recs})}).then(function(r){ return r.json().then(function(j){ if(!r.ok) throw j; return j }) }).then(function(){ st.className='z7status good'; st.textContent='✓ Sent to your teacher'+(recs?' with '+recs+' recordings':'')+'. Their reply will show on your Progress page.' },function(j){ st.className='z7status bad'; st.textContent=((j&&j.error)||'Could not send.')+' It is saved on this device.' }).then(function(){ after.forEach(function(b){ body.lastChild.appendChild(b) }) }) }
  Q.t0=Date.now(); draw() }
function z10Shrink(file,cb){ var r=new FileReader(); r.onload=function(){ var img=new Image(); img.onload=function(){ var M=1600, w=img.width, hh=img.height, sc=Math.min(1,M/Math.max(w,hh)), c=document.createElement('canvas'); c.width=Math.round(w*sc); c.height=Math.round(hh*sc); c.getContext('2d').drawImage(img,0,0,c.width,c.height); var q=.75, d=c.toDataURL('image/jpeg',q); while(d.length>1400000&&q>.35){ q-=.1; d=c.toDataURL('image/jpeg',q) } cb(d) }; img.onerror=function(){ cb('') }; img.src=r.result }; r.onerror=function(){ cb('') }; r.readAsDataURL(file) }
/* Progress page: my writing and the teacher's replies */
var z8RenderProg10=z8RenderProg; z8RenderProg=function(){ z8RenderProg10(); var el=$('#z-prog'); if(!el) return; var p=h('div',{class:'panel',id:'z10wr'},[h('h2',{text:'Viết · my writing'})]), anchor=el.querySelector('.panel:nth-of-type(2)');
  if(anchor&&anchor.nextSibling) el.insertBefore(p,anchor.nextSibling); else el.appendChild(p);
  if(!ACC||!ACC.code){ var loc=S.wlog||[]; p.appendChild(h('p',{class:'small muted',text:loc.length?loc.length+' pieces saved on this device. Get your code below to send them to your teacher and see replies.':'Nothing yet. Practice → Viết to write your first one.'})); return }
  p.appendChild(h('p',{class:'small muted',text:'Loading…'}));
  fetch('/api/w',{headers:{'X-Code':ACC.code}}).then(function(r){ return r.json() }).then(function(j){ var it=j.items||[]; p.lastChild.remove(); if(!it.length){ p.appendChild(h('p',{class:'small muted',text:'Nothing sent yet. Practice → Viết to write your first one.'})); return }
    it.slice(0,12).forEach(function(x){ var slot=h('div',{}), rep=x.reply||{};
      p.appendChild(h('div',{class:'z10item'},[h('div',{class:'small muted',text:new Date(x.t).toLocaleDateString()+' · '+(x.mode==='type'?'typed':'handwritten')+(x.photo?' · photo':'')+(x.recs?' · '+x.recs+' recordings':'')}),h('b',{text:x.q}),h('div',{class:'small',text:(x.lines||[]).slice(1).slice(-1)[0]||''}),
        (rep.text||rep.voice)?h('div',{class:'z8note'},[h('div',{class:'small muted',text:'Teacher replied '+new Date(rep.t).toLocaleDateString()}),rep.text?h('div',{text:rep.text}):null,rep.voice?h('button',{class:'chip',text:'▶ Play the teacher’s voice reply',onclick:function(e){ e.target.disabled=true; fetch('/api/w-voice?t='+x.t,{headers:{'X-Code':ACC.code}}).then(function(r){ if(!r.ok) throw 0; return r.blob() }).then(function(b){ var a=h('audio',{controls:'controls',autoplay:'autoplay'}); a.src=URL.createObjectURL(b); slot.innerHTML=''; slot.appendChild(a); e.target.remove() }).catch(function(){ e.target.disabled=false; slot.textContent='Could not load the voice reply.' }) }}):null,slot]):h('div',{class:'small muted',text:'Waiting for the teacher'})])) }) }).catch(function(){ p.lastChild.textContent='Could not load your writing right now.' }) };
/* 10: the clips that used to sit inside the page (script tag audio6) now live in audio/e6a.b64 and audio/e6b.b64 (the mp3 bytes as base64 text, so no Mac or upload tool can add a header to the front).
   audio6idx maps text -> [part (0 or 1), byte offset, byte length]. */
zAudioExtra=function(){ if(!AUD.idx||AUD.idx.x6) return; var el=document.getElementById('audio6idx'), j; if(!el) return; try{ j=JSON.parse(el.textContent) }catch(e){ return }
  if(!AUD.idx.bundles) AUD.idx.bundles=[]; if(!AUD.idx.clips) AUD.idx.clips={}; var n=AUD.idx.bundles.length; AUD.idx.x6=1; AUD.idx.bundles.push('e6a.b64','e6b.b64');
  Object.keys(j).forEach(function(k){ var v=j[k]; if(!AUD.idx.clips[k]) AUD.idx.clips[k]=[[n+v[0],v[1],v[2]]] }) };
var loadBundle10=loadBundle; loadBundle=function(i){ var nm=AUD.idx&&AUD.idx.bundles&&AUD.idx.bundles[i]; if(!window.__AUDIO&&nm&&/\.b64$/.test(nm)){ if(!AUD.buf[i]) AUD.buf[i]=fetch('audio/'+nm).then(function(r){ if(!r.ok) throw new Error('bundle'); return r.text() }).then(function(t){ return b64buf(t.trim()) }).catch(function(e){ delete AUD.buf[i]; throw e }); return AUD.buf[i] } return loadBundle10(i) };

/* ---- 11: Talk about anything (open AI conversation, optional topic, English questions allowed) ---- */
function z11Scene(topic){ return 'Open conversation with a friendly Saigon local about the same age as the learner. Talk about whatever the learner brings up and follow their lead; if they change topic, go with it.'+(topic?' Start with this topic: '+String(topic).slice(0,120)+'.':' Start by asking how their day is going.') }
function z11Topic(sc){ var body=zOpen(), inp=h('input',{type:'text',placeholder:'Your topic (English or Vietnamese) · or leave empty',autocomplete:'off'});
  body.appendChild(zTop('Nói gì cũng được',null,['Back',function(){ z9Pick() }]));
  var chips=h('div',{class:'row'}); ['Phòng gym · the gym','Đồ ăn · food','Cuối tuần · the weekend','Công việc · work','Gia đình · family','Du lịch · travel','Tết','Sài Gòn'].forEach(function(t){ chips.appendChild(h('button',{class:'chip',text:t,onclick:function(){ z9Chat(sc,t) }})) });
  inp.addEventListener('keydown',function(e){ if(e.key==='Enter') z9Chat(sc,inp.value.trim()) });
  zSwap(body,[h('div',{class:'panel'},[h('span',{class:'lbl',text:'Talk about anything'}),h('h1',{text:'What do you want to talk about?'}),h('p',{class:'muted',text:'It talks with you in simple Saigon Vietnamese and keeps the conversation going. It only corrects what matters. If you ask something in English, it answers in a line of English and carries on in Vietnamese.'}),inp,h('button',{class:'btn primary wide',text:'Start',onclick:function(){ z9Chat(sc,inp.value.trim()) }}),h('span',{class:'small muted',text:'Or pick one:'}),chips])]) }


/* ===== 12 · classic Saigon look, time-based day, drawn cards, recall, listen-only ===== */
var Z12={art:{},act:Date.now(),n:0};
var Z12HDR="<svg viewBox=\"0 0 390 150\" preserveAspectRatio=\"xMidYMax slice\" aria-hidden=\"true\"> <rect x=\"0\" y=\"0\" width=\"390\" height=\"128\" fill=\"#CFE3DE\"></rect> <circle cx=\"330\" cy=\"26\" r=\"15\" fill=\"#F6E7B8\"></circle> <path d=\"M0 40 Q95 50 195 38 T390 44\" fill=\"none\" stroke=\"#2B1D14\" stroke-width=\"1.2\"></path> <path d=\"M40 60 L40 44 L64 30 L88 44 L88 60 Z M302 60 L302 44 L326 30 L350 44 L350 60 Z\" fill=\"#B5432B\" stroke=\"#2B1D14\" stroke-width=\"2\" stroke-linejoin=\"round\"></path> <rect x=\"20\" y=\"58\" width=\"350\" height=\"70\" fill=\"#E8B23A\" stroke=\"#2B1D14\" stroke-width=\"2\" stroke-linejoin=\"round\"></rect> <path d=\"M150 58 L150 34 Q195 6 240 34 L240 58 Z\" fill=\"#E8B23A\" stroke=\"#2B1D14\" stroke-width=\"2\" stroke-linejoin=\"round\"></path> <circle cx=\"195\" cy=\"38\" r=\"11\" fill=\"#FBF4E6\" stroke=\"#2B1D14\" stroke-width=\"2\" stroke-linejoin=\"round\"></circle> <path d=\"M195 38 V31 M195 38 L200 41\" stroke=\"#2B1D14\" stroke-width=\"1.8\" stroke-linecap=\"round\"></path> <path d=\"M20 68 H370\" stroke=\"#FBF4E6\" stroke-width=\"4\"></path><path d=\"M20 58 H370\" stroke=\"#2B1D14\" stroke-width=\"2\" stroke-linejoin=\"round\" fill=\"none\"></path> <path d=\"M170 128 V96 a25 25 0 0 1 50 0 V128 Z\" fill=\"#1F5A45\" stroke=\"#2B1D14\" stroke-width=\"2\" stroke-linejoin=\"round\"></path> <path d=\"M195 71 V128 M176 90 H214 M172 106 H218\" stroke=\"#FBF4E6\" stroke-width=\"1.4\"></path> <path d=\"M36 122 V92 a11 11 0 0 1 22 0 V122 Z M70 122 V92 a11 11 0 0 1 22 0 V122 Z M104 122 V92 a11 11 0 0 1 22 0 V122 Z M264 122 V92 a11 11 0 0 1 22 0 V122 Z M298 122 V92 a11 11 0 0 1 22 0 V122 Z M332 122 V92 a11 11 0 0 1 22 0 V122 Z\" fill=\"#3A8C8C\" stroke=\"#2B1D14\" stroke-width=\"2\" stroke-linejoin=\"round\"></path> <path d=\"M47 82 V122 M81 82 V122 M115 82 V122 M275 82 V122 M309 82 V122 M343 82 V122\" stroke=\"#2B1D14\" stroke-width=\"1.4\"></path> <path d=\"M38 98 h18 M38 106 h18 M38 114 h18 M72 98 h18 M72 106 h18 M72 114 h18 M106 98 h18 M106 106 h18 M106 114 h18 M266 98 h18 M266 106 h18 M266 114 h18 M300 98 h18 M300 106 h18 M300 114 h18 M334 98 h18 M334 106 h18 M334 114 h18\" stroke=\"#CFE3DE\" stroke-width=\"1\"></path> <path d=\"M8 128 V70\" stroke=\"#2B1D14\" stroke-width=\"3\" stroke-linecap=\"round\"></path> <path d=\"M8 70 q-16 -6 -22 6 M8 70 q-4 -18 -18 -16 M8 70 q8 -18 22 -12 M8 70 q18 -6 24 8 M8 70 q2 -14 14 -18\" fill=\"none\" stroke=\"#1F5A45\" stroke-width=\"4\" stroke-linecap=\"round\"></path> <g transform=\"translate(120 96)\"> <circle cx=\"10\" cy=\"24\" r=\"8\" fill=\"#FBF4E6\" stroke=\"#2B1D14\" stroke-width=\"2\" stroke-linejoin=\"round\"></circle><circle cx=\"46\" cy=\"24\" r=\"8\" fill=\"#FBF4E6\" stroke=\"#2B1D14\" stroke-width=\"2\" stroke-linejoin=\"round\"></circle> <path d=\"M22 12 h22 q6 0 8 10 h-14 q-2 -6 -10 -6 h-6 Z\" fill=\"#3A8C8C\" stroke=\"#2B1D14\" stroke-width=\"2\" stroke-linejoin=\"round\"></path> <rect x=\"24\" y=\"6\" width=\"20\" height=\"6\" rx=\"3\" fill=\"#2B1D14\"></rect> <path d=\"M14 -2 q-5 14 0 26 h6 q-3 -12 0 -26 Z\" fill=\"#FBF4E6\" stroke=\"#2B1D14\" stroke-width=\"2\" stroke-linejoin=\"round\"></path> <path d=\"M10 -4 h10\" stroke=\"#2B1D14\" stroke-width=\"2.4\" stroke-linecap=\"round\"></path> </g> <defs><pattern id=\"gbm\" width=\"22\" height=\"22\" patternUnits=\"userSpaceOnUse\"><rect width=\"22\" height=\"22\" fill=\"#FBF4E6\"></rect><path d=\"M0 0 h11 v11 h-11 Z M11 11 h11 v11 h-11 Z\" fill=\"#1F5A45\"></path><circle cx=\"11\" cy=\"11\" r=\"2.6\" fill=\"#E8B23A\"></circle></pattern></defs> <rect x=\"0\" y=\"128\" width=\"390\" height=\"22\" fill=\"url(#gbm)\"></rect> <path d=\"M0 128 h390\" stroke=\"#2B1D14\" stroke-width=\"2\"></path> </svg>";
var Z12ICON={"home": "<svg width=\"22\" height=\"22\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M4 11 L12 4 L20 11 V20 H14 V14 H10 V20 H4 Z\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linejoin=\"round\"></path></svg>", "prac": "<svg width=\"22\" height=\"22\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M6 4 V20 M6 6 H16 L14 9 L16 12 H6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></svg>", "prog": "<svg width=\"22\" height=\"22\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M4 19 h16 M7 16 v-5 M12 16 V7 M17 16 v-8\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\"></path></svg>", "more": "<svg width=\"22\" height=\"22\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><circle cx=\"5\" cy=\"12\" r=\"1.8\" fill=\"currentColor\"></circle><circle cx=\"12\" cy=\"12\" r=\"1.8\" fill=\"currentColor\"></circle><circle cx=\"19\" cy=\"12\" r=\"1.8\" fill=\"currentColor\"></circle></svg>"};
(function(){ try{ var l=document.createElement('link'); l.rel='stylesheet'; l.href='https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700&family=Oswald:wght@500&display=swap'; document.head.appendChild(l) }catch(e){} })();
try{ fetch('art/cards.json').then(function(r){ return r.ok?r.json():{} }).then(function(j){ Z12.art=j||{}; try{ if($('#sheet').hidden) zRenderHome() }catch(e){} }).catch(function(){}) }catch(e){}
function z12Pic(vi,cls){ var a=Z12.art[String(vi||'').normalize('NFC')], el=h('div',{class:'fcpic z12pic '+(cls||'')+(a?'':' nopic'),'aria-hidden':'true'}); if(a) el.innerHTML='<svg viewBox="0 0 160 160">'+a+'</svg>'; return el }

/* no emoji in the interface (the old Library games keep theirs: they are the pictures there) */
var Z12RX=/(?:[\u{1F000}-\u{1FAFF}\u{2600}-\u{2712}\u{2716}\u{2718}-\u{27BF}\u{2B00}-\u{2BFF}\u{23E9}-\u{23FA}\u{231A}\u{231B}\u{2328}\u{FE0F}\u{200D}\u{20E3}])+[ \t]*/gu;
function z12Clean(n){ var p=n.parentNode; if(!p||p.nodeType!==1||/^(SCRIPT|STYLE|TEXTAREA)$/.test(p.tagName)) return; var t=n.nodeValue; if(!t) return; Z12RX.lastIndex=0; if(!Z12RX.test(t)) return; Z12RX.lastIndex=0;
  if(p.closest('#v-today,.pic,[data-keep]')||(location.hash==='#today'&&p.closest('#sheet'))) return;
  var s=t.replace(Z12RX,''); if(!s.trim()&&/^(BUTTON|A)$/.test(p.tagName)&&p.childNodes.length===1) return; if(s!==t) n.nodeValue=s }
function z12Walk(r){ if(r.nodeType===3) return z12Clean(r); if(r.nodeType!==1) return; var w=document.createTreeWalker(r,NodeFilter.SHOW_TEXT,null), n, l=[]; while((n=w.nextNode())) l.push(n); l.forEach(z12Clean) }
try{ z12Walk(document.body); new MutationObserver(function(ms){ ms.forEach(function(m){ if(m.type==='characterData') z12Clean(m.target); else for(var i=0;i<m.addedNodes.length;i++) z12Walk(m.addedNodes[i]) }) }).observe(document.body,{childList:true,subtree:true,characterData:true}) }catch(e){}

/* practice time: counts while a session is open and you are active */
['pointerdown','keydown'].forEach(function(e){ document.addEventListener(e,function(){ Z12.act=Date.now() },true) });
setInterval(function(){ var sh=$('#sheet'); if(!sh||sh.hidden||document.hidden||Date.now()-Z12.act>300000) return; var d=dayKey(); if(!S.d6[d]) S.d6[d]={}; S.d6[d].sec=(S.d6[d].sec||0)+15; Z12.n++; if(Z12.n%4===0) save() },15000);

function z12Mins(){ var m=S.set.mins; return (m===10||m===30||m===60||m===90)?m:60 }
function z12Time(m){ return m>=60?(Math.floor(m/60)+' h '+('0'+(m%60)).slice(-2)):(m+' min') }
function z12Week(){ var d=new Date(), dow=(d.getDay()+6)%7, mon=d.getTime()-dow*DAY, out=[], n=0, mins=0; for(var i=0;i<7;i++){ var k=dayKey(new Date(mon+i*DAY)), x=S.d6[k]||{}, on=!!S.days[k]; if(on) n++; mins+=Math.round((x.sec||0)/60)+(x.out||0); out.push({on:on,today:i===dow,l:['T2','T3','T4','T5','T6','T7','CN'][i]}) } return {days:out,n:n,mins:mins} }
function z12Stops(){ var m=z12Mins(), td=zTodayDone(), nx=null, sc=null, vn=null, c={due:0}, fq=0; try{ nx=zNextChapter()||zOldChapter(); sc=zNextScene(); vn=vanNext(); c=zCount(zAllIds()); fq=fcQueue(0).length }catch(e){}
  var A={
    ear:{t:'Nghe kỹ',en:'Sharp ears',min:3,sub:'Tones and vowels, in both voices',done:!!td.ear,run:function(n){ zEar10(n) }},
    van:{t:'Âm',en:'Sound lesson',min:5,sub:vn?vn.t:'',done:!!td.van,run:function(n){ vanOpen(vanNext(),n) }},
    fc:{t:'Thẻ',en:'Cards',min:m===30?4:7,sub:fq?fq+' ready':'None due right now',done:!!td.fc,run:function(n){ fcSession(n,m===30?10:20) }},
    q:{t:'Hỏi – Đáp',en:'Questions, out loud',min:8,sub:(c.due||0)+' due',done:!!td.q,run:function(n){ zReviewNow(n) }},
    rc:{t:'Nói lại',en:'English to Vietnamese',min:6,sub:'See the English, say the whole sentence',done:!!td.rc,run:function(n){ z12Recall(n,m===90?10:8) }},
    s:{t:'Truyện',en:'Story',min:10,sub:nx?(nx.s.t+' · '+nx.s.ch[nx.i].t):'Reread a chapter',done:!!td.s,run:function(n){ var a=zNextChapter()||zOldChapter(); if(!a){ if(n) n(); else location.hash='story'; return } zOpenStory(a.s,a.i,n) }},
    sc:{t:'Tình huống',en:'Scene',min:6,sub:sc?(sc.t+' · '+sc.en):'',done:!!td.sc,run:function(n){ zOpenScene(zNextScene(),n) }},
    sp:{t:'Nói ngay',en:'Speak now',min:m===10?6:8,sub:'It asks, you answer, hands-free',done:!!td.sp,run:function(n){ z7Speak(m===10?8:12,n) }},
    wr:{t:'Viết',en:'Write it, say it',min:8,sub:'One question, built up, sent to your teacher',done:!!td.wr,run:function(){ z10Write() }},
    out:{t:'Nghe ngoài phố',en:'Listening outside the app',min:20,sub:'Log it in the card below',done:(td.out||0)>=20,run:null}};
  return ({10:['ear','sp'],30:['ear','fc','q','s'],60:['ear','van','fc','q','rc','s','sc','wr'],90:['ear','van','fc','q','rc','s','sc','sp','wr','out']})[m].map(function(k){ var x=A[k]; x.k=k; return x }) }
zToday=function(){ var tried={}; function step(){ var st=z12Stops().filter(function(x){ return !x.done&&x.run&&!tried[x.k]&&!(x.k==='fc'&&!fcQueue(1).length) }); if(!st.length) return zDoneDay(); var x=st[0]; tried[x.k]=1; x.run(step) } step() };
function z12Head(vi,en){ return h('div',{class:'z12h'},[h('h2',{text:vi}),h('span',{class:'z12en',text:en})]) }
function z12Hero(){ var z=$('#v-home .zhero'); if(!z) return; if(!z.querySelector('.z12scene')){ z.insertBefore(h('div',{class:'z12scene',html:Z12HDR}),z.firstChild); z.insertBefore(h('span',{class:'z12sg',text:'SÀI GÒN'}),z.children[1]) }
  var hh=z.querySelector('h1'); if(hh) hh.textContent='Chào '+((S.me&&S.me.name)||'bạn')+'.'; var p=z.querySelector('p'); if(p) p.textContent='Saigon Vietnamese, out loud. Six days a week.' }
function z12Out(){ var x=z10ListenPick(), got=zTodayDone().out||0;
  function add(n){ return h('button',{class:'chip',text:'+'+n+' min',onclick:function(){ var d=dayKey(); if(!S.d6[d]) S.d6[d]={}; S.d6[d].out=(S.d6[d].out||0)+n; tick(); save(); zRenderHome() }}) }
  return h('div',{class:'panel z12out',id:'z12-out'},[z12Head('Nghe ngoài phố','Listening outside the app'),
    h('p',{class:'small',text:'The app teaches the pieces. Hours of real Saigon speech make them stick. Today\'s pick:'}),
    h('div',{},[h('b',{text:x[1]}),h('div',{class:'small muted',text:x[2]})]),
    h('a',{class:'btn wide',href:x[3],target:'_blank',rel:'noopener',text:'Open '+x[1].split(' · ')[0]}),
    h('div',{class:'row between'},[h('span',{class:'small',text:got?('Logged today: '+got+' min'):'Listened? Log it:'}),h('div',{class:'row'},[add(10),add(20),add(30),got?h('button',{class:'chip',text:'Reset',onclick:function(){ S.d6[dayKey()].out=0; save(); zRenderHome() }}):null])])]) }
zRenderHome=function(){ var el=$('#z-home'); if(!el) return; el.innerHTML=''; z12Hero();
  var m=z12Mins(), stops=z12Stops(), left=stops.filter(function(x){ return !x.done&&x.run }).length, any=stops.some(function(x){ return x.done });
  var chips=h('div',{class:'z12times',role:'group','aria-label':'How long today'});
  [[10,'Ghé nhanh'],[30,'Ngắn'],[60,'Vừa'],[90,'Dài']].forEach(function(r){ chips.appendChild(h('button',{class:'z12time','aria-pressed':String(m===r[0]),onclick:function(){ S.set.mins=r[0]; save(); zRenderHome() }},[h('b',{text:r[0]+'′'}),h('span',{text:r[1]})])) });
  el.appendChild(h('div',{class:'z12sec'},[z12Head('Hôm nay có bao lâu?','How long today?'),chips]));
  var list=h('ol',{class:'z12route'}), cur=false;
  stops.forEach(function(x){ var isCur=!x.done&&!cur; if(isCur) cur=true;
    list.appendChild(h('li',{class:'z12stop'+(x.done?' done':'')+(isCur?' cur':'')},[h('span',{class:'z12dot','aria-hidden':'true',text:x.done?'✓':''}),
      h('button',{class:'z12stopb',onclick:function(){ if(x.run) x.run(); else { var c=$('#z12-out'); try{ if(c) c.scrollIntoView({behavior:'smooth',block:'center'}) }catch(e){} } }},[h('span',{class:'z12st'},[h('b',{text:x.t}),h('span',{class:'z12en',text:x.en})]),h('span',{class:'small muted',text:x.sub+(x.done?' · done':'')})]),
      h('span',{class:'z12min',text:x.min+'′'})])) });
  el.appendChild(h('div',{class:'panel z12plan',id:'z-plan'},[z12Head('Lộ trình hôm nay','Today\'s route'),list,
    h('button',{class:'btn primary wide',id:'z-start',text:!left?'Xong hôm nay · done for today':(any?'Tiếp tục · continue':'Bắt đầu · start'),onclick:function(){ zToday() }}),
    m!==10&&m!==90?h('button',{class:'btn wide',text:'Nói ngay · speak now, hands-free',onclick:function(){ z7Speak(20) }}):null]));
  el.appendChild(z12Out());
  var w=z12Week(), line=h('div',{class:'z12week',role:'img','aria-label':w.n+' of 6 days this week'}); w.days.forEach(function(d){ line.appendChild(h('div',{class:'z12day'+(d.on?' on':'')+(d.today?' today':'')},[h('i'),h('span',{text:d.l})])) });
  el.appendChild(h('div',{class:'panel z12wk'},[z12Head('Tuần này','This week'),line,h('p',{class:'z12wkn',text:w.n+' of 6 days'+(w.n>=6?' · goal met':'')+' · '+z12Time(w.mins)+' spoken and heard'}),h('p',{class:'small muted',text:'The goal is six days a week, any length. One day off is part of the plan.'})]));
  var notes=[]; try{ notes=(ACCN||[]).slice().sort(function(a,b){ return (b.t||0)-(a.t||0) }) }catch(e){}
  if(notes.length){ var nt=notes[0]; el.appendChild(h('div',{class:'z12slip z21has'},[z21Av(),h('span',{class:'z12lbl',text:'Thầy Tâm · from your teacher · '+new Date(nt.t).toLocaleDateString()}),h('p',{text:nt.text||nt.note||''}),notes.length>1?h('button',{class:'chip',text:'All '+notes.length+' notes',onclick:function(){ location.hash='prog' }}):null])) }
  el.appendChild(h('div',{class:'row between z7mic'},[h('span',{class:'small'},[h('span',{class:'micdot'+(SPEECH.on?' on':'')}),document.createTextNode(SPEECH.on?' Microphone on':' Microphone off')]),h('button',{class:'chip',text:SPEECH.on?'Turn off':'Turn on',onclick:function(e){ if(SPEECH.on){ micOff(); renderMic(); zRenderHome() } else micOn().then(function(){ renderMic(); zRenderHome() },function(){ e.target.replaceWith(h('span',{class:'small muted',text:'Not allowed here. Works on the Mac copy or the website.'})) }) }})]));
  el.appendChild(h('button',{class:'btn wide',text:'How this app works',onclick:function(){ z7Welcome(true) }})) };

/* tab icons */
(function(){ try{ $$('#tabs .tab').forEach(function(t){ var k=t.getAttribute('data-go'); if(Z12ICON[k]&&!t.querySelector('svg')) t.insertAdjacentHTML('afterbegin',Z12ICON[k]) }) }catch(e){} })();

/* ---- Nói lại: see the English, say the Vietnamese sentence ---- */
function z12Pool(){ var ids={}; Object.keys(S.fc||{}).forEach(function(k){ ids[k.split('|')[0]]=1 }); var seen=[], rest=[]; FC.forEach(function(c){ if(!c.xv||!c.xe) return; (ids[c.id]?seen:rest).push(c) }); return {seen:seen,rest:rest} }
function z12Recall(onDone,n){ var body=zOpen(), tok=Z.tok, N=n||8, P=z12Pool(), q=z13RcPick(P,N); var i=0, got=0, total=q.length, redo={};
  function alive(){ return tok===Z.tok&&!$('#sheet').hidden }
  function fin(){ if(onDone) onDone(); else closeSheet() }
  body.appendChild(zTop('Nói lại · English to Vietnamese',0,onDone?null:['Practice',function(){ closeSheet(); location.hash='prac' }]));
  if(!q.length){ zSwap(body,[h('div',{class:'panel'},[h('p',{text:'No sentences yet. Do a round of cards first.'}),h('button',{class:'btn wide',text:'Done',onclick:fin})])]); return }
  function end(){ zDay('rc'); tick(); save(); zSwap(body,[h('div',{class:'panel',style:'align-items:center;text-align:center'},[h('span',{class:'lbl',text:'Round done'}),h('div',{class:'score',text:got+' / '+total}),h('p',{class:'muted',text:'sentences you could say from the English, first try.'}),h('button',{class:'btn primary wide',text:onDone?'Next part':'Done',onclick:fin}),h('button',{class:'btn wide',text:'Go again',onclick:function(){ z12Recall(onDone,N) }})])]) }
  function show(){ if(!alive()) return; if(i>=q.length) return end(); var c=q[i], out=h('div',{class:'stack'}), heard=h('p',{class:'heard'}), bar=$('.sess-top .bar i',body); if(bar) bar.style.width=Math.round(Math.min(i,total)/total*100)+'%';
    var say=null, showb=null;
    function reveal(res){ if(say&&!res) say.remove(); if(showb) showb.remove(); out.innerHTML=''; if(res){ try{ var j=zJudge(c.xv,res,{},false); heard.textContent=j.heard||'(nothing heard)'; out.appendChild(zHeardView(c.xv,res,j)) }catch(e){} }
      out.appendChild(h('div',{class:'panel rf-reveal'},[h('span',{class:'lbl',text:'The sentence'}),h('div',{class:'row',style:'flex-wrap:nowrap;justify-content:center'},[zVi(c.xv,24),zPlay(c.xv)]),h('div',{class:'small muted',text:c.vi+' · '+c.en})]));
      out.appendChild(h('div',{class:'row z12two'},[h('button',{class:'btn',text:'Not yet',onclick:function(){ if(!redo[c.id]){ redo[c.id]=1; q.push(c); z13RcGrade(c.id,false) } i++; show() }}),h('button',{class:'btn primary',text:'Got it',onclick:function(){ if(!redo[c.id]){ got++; z13RcGrade(c.id,true) } i++; show() }})]));
      zSay(c.xv) }
    if(zMic()) say=z56Btn({label:'🎤 Say it',again:'↻ Say it again',start:function(){ heard.textContent='Recording… say it, then tap to stop' },interim:function(t){ heard.textContent=t },done:function(res){ if(!alive()) return; reveal(res) }});
    showb=h('button',{class:'btn wide',text:zMic()?'Show the answer':'I said it · show the answer',onclick:function(){ try{ if(say&&say.z56) say.z56.kill(); if(SPEECH.cur) SPEECH.cur.abort() }catch(e){} reveal(null) }});
    zSwap(body,[h('span',{class:'lbl',text:(i<total?(i+1)+' / '+total:'Once more')+' · say it in Vietnamese, out loud'}),h('div',{class:'panel fcard z12rc'},[z12Pic(c.vi,'sm'),h('div',{class:'z12prompt',text:c.xe}),heard]),say,showb,out]) }
  show() }

/* ---- Nghe thôi: listen-only playlist of sentences from cards you have started ---- */
function z12Playlist(){ var body=zOpen(), tok=Z.tok, P=z12Pool(), src=P.seen.length>=8?P.seen:P.seen.concat(P.rest.slice(0,20)), q=z7Shuffle(src.slice()).sort(function(a,b){ var r=S.set.rc13||{}; return ((r[a.id]&&r[a.id].ivl)||0)-((r[b.id]&&r[b.id].ivl)||0) }).slice(0,30), i=0, paused=false, showT=false, timer=null, played=0;
  function alive(){ return tok===Z.tok&&!$('#sheet').hidden }
  body.appendChild(zTop('Nghe thôi · listen only',null,['Practice',function(){ closeSheet(); location.hash='prac' }]));
  if(!q.length){ zSwap(body,[h('div',{class:'panel'},[h('p',{text:'No sentences yet. Do a round of cards first.'}),h('button',{class:'btn wide',text:'Done',onclick:closeSheet})])]); return }
  var num=h('div',{class:'score'}), txt=h('div',{class:'z12pltxt'}), pb=h('button',{class:'btn primary',text:'Pause'});
  function draw(){ var c=q[i]; num.textContent=(i+1)+' / '+q.length; txt.innerHTML=''; if(showT){ txt.appendChild(zVi(c.xv,22)); txt.appendChild(h('div',{class:'small muted',text:c.xe})) } else txt.appendChild(h('div',{class:'small muted',text:'Text hidden. Listen first.'})) }
  function play(){ if(!alive()||paused) return; draw(); var c=q[i], rep=0; (function once(){ zSay(c.xv,{onend:function(){ if(!alive()||paused) return; rep++; if(rep<2) timer=setTimeout(once,1500); else { played++; Z12.act=Date.now(); if(played===10){ zDay('pl'); tick(); save() } timer=setTimeout(function(){ i=(i+1)%q.length; play() },1800) } }}) })() }
  pb.onclick=function(){ paused=!paused; pb.textContent=paused?'Play':'Pause'; clearTimeout(timer); if(paused){ ZS.tok++; try{ stopAudio() }catch(e){} } else play() };
  zSwap(body,[h('div',{class:'panel',style:'align-items:center;text-align:center'},[h('span',{class:'lbl',text:'Each sentence plays twice'}),num,txt,
    h('div',{class:'row',style:'justify-content:center'},[pb,h('button',{class:'btn',text:'Next',onclick:function(){ clearTimeout(timer); ZS.tok++; try{ stopAudio() }catch(e){} i=(i+1)%q.length; if(paused) draw(); else play() }}),h('button',{class:'btn','aria-pressed':'false',text:'Show text',onclick:function(e){ showT=!showT; e.target.setAttribute('aria-pressed',String(showT)); e.target.textContent=showT?'Hide text':'Show text'; draw() }})]),
    h('p',{class:'small muted',text:'Nothing to tap. Good for the bus, the gym, washing up. The sentences come from cards you have started, so you already know most of the words.'})])]);
  play() }
var z8RenderPrac12=z8RenderPrac; z8RenderPrac=function(){ z8RenderPrac12(); var el=$('#z-prac'); if(!el) return;
  el.appendChild(h('div',{class:'panel'},[z12Head('Thêm cách luyện','More ways to practise'),h('div',{class:'setgrid'},[
    h('button',{class:'settile gt2',onclick:function(){ z12Recall() }},[h('b',{text:'Nói lại · English to Vietnamese'}),h('span',{class:'small muted',text:'See the English, say the whole sentence'})]),
    h('button',{class:'settile gt0',onclick:function(){ z12Playlist() }},[h('b',{text:'Nghe thôi · Listen only'}),h('span',{class:'small muted',text:'A hands-free playlist of sentences you know'})])])])) };

/* ===== 13a · Nhại lại: copy the voice, hear both, see your tone ===== */
var Z13={ac:null};
function z13Decode(ab){ return new Promise(function(res,rej){ try{ if(!Z13.ac){ var C=window.AudioContext||window.webkitAudioContext; Z13.ac=new C() } var p=Z13.ac.decodeAudioData(ab.slice(0),res,rej); if(p&&p.catch) p.catch(rej) }catch(e){ rej(e) } }) }
/* pitch track: returns points [[time 0..1, semitones from the speaker's own middle]] */
function z13Pitch(buf){ var src=buf.getChannelData(0), k=Math.max(1,Math.round(buf.sampleRate/12000)), sr=buf.sampleRate/k, n=Math.floor(src.length/k), x=new Float32Array(n), i, j, s;
  for(i=0;i<n;i++){ s=0; for(j=0;j<k;j++) s+=src[i*k+j]; x[i]=s/k }
  var W=Math.round(sr*0.04), hop=Math.round(sr*0.01), lo=Math.floor(sr/420), hi=Math.floor(sr/70), peak=0, f=[], cor=new Float32Array(hi+2);
  for(i=0;i<n;i++){ var a=Math.abs(x[i]); if(a>peak) peak=a }
  for(s=0;s+W+hi<n;s+=hop){ var r0=0; for(i=0;i<W;i++) r0+=x[s+i]*x[s+i]; if(Math.sqrt(r0/W)<Math.max(0.008,peak*0.07)){ f.push(0); continue }
    var best=0, l; for(l=lo;l<=hi;l++){ var r=0, r1=0; for(i=0;i<W;i++){ r+=x[s+i]*x[s+i+l]; r1+=x[s+i+l]*x[s+i+l] } cor[l]=r/Math.sqrt(r0*r1+1e-12); if(cor[l]>best) best=cor[l] }
    var bl=0; if(best>0.55) for(l=lo+1;l<hi;l++){ if(cor[l]>=0.9*best&&cor[l]>=cor[l-1]&&cor[l]>=cor[l+1]){ bl=l; break } }
    f.push(bl?sr/bl:0) }
  var v=f.filter(function(q){ return q>0 }).sort(function(a,b){ return a-b }); if(v.length<6) return [];
  var med=v[Math.floor(v.length/2)], st=f.map(function(q){ return q>0?12*Math.log(q/med)/Math.LN2:null });
  st=st.map(function(q){ return q!==null&&Math.abs(q)<=14?q:null });
  var sm=st.map(function(q,i){ if(q===null) return null; var w=[]; for(var d=-2;d<=2;d++){ var z=st[i+d]; if(z!==null&&z!==undefined) w.push(z) } if(w.length<3) return null; w.sort(function(a,b){ return a-b }); return w[Math.floor(w.length/2)] });
  var a0=-1, a1=-1; sm.forEach(function(q,i){ if(q!==null){ if(a0<0) a0=i; a1=i } }); if(a0<0||a1-a0<5) return [];
  var out=[]; for(i=a0;i<=a1;i++) if(sm[i]!==null) out.push([(i-a0)/(a1-a0),sm[i]]); return out }
function z13Path(p){ var d='', last=-1; p.forEach(function(q){ var X=10+q[0]*280, Y=60-Math.max(-9,Math.min(9,q[1]))*5.2; d+=(last<0||q[0]-last>0.09?'M':'L')+X.toFixed(1)+' '+Y.toFixed(1)+' '; last=q[0] }); return d }
function z13At(p,t){ var b=null, bd=9; p.forEach(function(q){ var d=Math.abs(q[0]-t); if(d<bd){ bd=d; b=q[1] } }); return bd<0.12?b:null }
function z13Diff(a,b){ var s=0, n=0; for(var i=0;i<=24;i++){ var x=z13At(a,i/24), y=z13At(b,i/24); if(x!==null&&y!==null){ s+=Math.abs(x-y); n++ } } return n>=8?s/n:null }
function z13Graph(model,you){ var box=h('div',{class:'z13graph'}), d=model.length&&you.length?z13Diff(model,you):null;
  box.innerHTML='<svg viewBox="0 0 300 120" role="img" aria-label="Pitch of the model voice and of your voice"><path d="M10 60 H290" stroke="currentColor" stroke-opacity=".25" stroke-dasharray="3 4"/>'+(model.length?'<path d="'+z13Path(model)+'" fill="none" stroke="#1F5A45" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/>':'')+(you.length?'<path d="'+z13Path(you)+'" fill="none" stroke="#B5432B" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>':'')+'</svg>';
  box.appendChild(h('div',{class:'z13key'},[h('span',{class:'z13k m',text:'Model voice'}),h('span',{class:'z13k y',text:'You'})]));
  box.appendChild(h('p',{class:'small muted',text:!you.length?'I could not find your voice in the recording. Get closer to the microphone and try again.':(!model.length?'No model line for this one. Listen to both and compare by ear.':(d===null?'Compare the two lines by eye.':(d<1.8?'The shape is close. Listen to both to check.':(d<3.2?'Partly there. Look where your line leaves the green one.':'A different shape. Listen again and copy the rise and fall.'))))+' High is up, low is down. The line is a rough guide, your ear and your teacher decide.'}));
  return box }
function z13Clip(text){ var c=null; try{ c=clipFor(text) }catch(e){} return c }
function z13Shadow(onDone,n,items){ var body=zOpen(), tok=Z.tok, N=n||8, P=z12Pool(), src=P.seen.length>=N?P.seen:P.seen.concat(P.rest.slice(0,N)), q=items||z7Shuffle(src.slice()).slice(0,N), i=0, sent=items?true:!!S.set.shs, mine=null;
  function alive(){ return tok===Z.tok&&!$('#sheet').hidden }
  function fin(){ if(onDone) onDone(); else closeSheet() }
  body.appendChild(zTop('Nhại lại · shadow',0,onDone?null:['Practice',function(){ closeSheet(); location.hash='prac' }]));
  if(!zMic()){ zSwap(body,[h('div',{class:'panel',style:'align-items:center;text-align:center'},[h('h1',{text:'Turn the microphone on'}),h('p',{class:'muted',text:'Shadowing records you so you can hear yourself next to the model voice.'}),h('button',{class:'btn primary wide',text:'Turn the microphone on',onclick:function(){ micOn().then(function(){ try{ renderMic() }catch(e){} z13Shadow(onDone,N,items) },function(){}) }}),h('button',{class:'btn wide',text:onDone?'Skip this part':'Close',onclick:fin})])]); return }
  if(!q.length){ zSwap(body,[h('div',{class:'panel'},[h('p',{text:'Nothing to shadow yet. Do a round of cards first.'}),h('button',{class:'btn wide',text:'Done',onclick:fin})])]); return }
  function end(){ zDay('sh'); tick(); save(); zSwap(body,[h('div',{class:'panel',style:'align-items:center;text-align:center'},[h('span',{class:'lbl',text:'Round done'}),h('div',{class:'score',text:String(q.length)}),h('p',{class:'muted',text:'copied out loud. This is the fastest way to fix tones: little and often.'}),h('button',{class:'btn primary wide',text:onDone?'Next part':'Done',onclick:fin}),h('button',{class:'btn wide',text:'Go again',onclick:function(){ z13Shadow(onDone,N,items) }})])]) }
  function show(){ if(!alive()) return; if(i>=q.length) return end(); var c=q[i], text=sent?c.xv:c.vi, en=sent?c.xe:c.en, clip=z13Clip(text), model=[], you=[], url=null, status=h('p',{class:'z7status',text:'Listen first.'}), out=h('div',{class:'stack'}), bar=$('.sess-top .bar i',body); if(bar) bar.style.width=Math.round(i/q.length*100)+'%';
    if(mine){ try{ mine.pause() }catch(e){} mine=null }
    var tones=tokens(text).filter(isWord).map(function(w){ return TONES[toneOf(w.toLowerCase())].k }).join(' · ');
    if(clip) loadBundle(clip[0]).then(function(ab){ return z13Decode(ab.slice(clip[1],clip[1]+clip[2])) }).then(function(b){ model=z13Pitch(b) }).catch(function(){});
    function playModel(cb){ function done(){ if(alive()&&cb) cb() } if(clip) playClip(clip,Math.max(.6,Math.min(1.5,SP())),done,function(){ zSay(text,{onend:done}) }); else zSay(text,{onend:done}) }
    function playMine(cb){ if(!url){ if(cb) cb(); return } try{ mine=new Audio(url); mine.onended=function(){ if(cb) cb() }; mine.onerror=function(){ if(cb) cb() }; var p=mine.play(); if(p&&p.catch) p.catch(function(){ if(cb) cb() }) }catch(e){ if(cb) cb() } }
    function both(){ status.textContent='Model…'; playModel(function(){ setTimeout(function(){ if(!alive()) return; status.textContent='You…'; playMine(function(){ if(alive()) status.textContent='Same shape? Try again or go on.' }) },350) }) }
    var rec=z56Btn({label:'🎤 Tap to record',again:'↻ Record again',cap:15000,start:function(){ status.textContent='Recording… say it, then tap to stop'; status.className='z7status on' },done:function(res){ if(!alive()) return; status.className='z7status'; status.textContent=''; out.innerHTML='';
        if(!res.blob||!res.blob.size){ status.textContent='No recording came through. Check the microphone and try again.'; return }
        try{ if(url) URL.revokeObjectURL(url) }catch(e){} url=URL.createObjectURL(res.blob);
        try{ var j=zJudge(text,res,{},false); out.appendChild(h('p',{class:'small muted',style:'text-align:center',text:'It heard: '+(j.heard||'nothing clear')})) }catch(e){}
        res.blob.arrayBuffer().then(z13Decode).then(function(b){ you=z13Pitch(b) }).catch(function(){ you=[] }).then(function(){ if(!alive()) return; out.appendChild(z13Graph(model,you));
          out.appendChild(h('div',{class:'row z12two'},[h('button',{class:'btn',text:'Hear both again',onclick:both}),h('button',{class:'btn primary',text:'Next',onclick:function(){ i++; show() }})])); both() }) }});
    zSwap(body,[h('span',{class:'lbl',text:(i+1)+' / '+q.length+' · listen, then copy it exactly'}),
      items?null:h('div',{class:'row',style:'justify-content:center'},[h('button',{class:'chip','aria-pressed':String(!sent),text:'Words',onclick:function(){ sent=false; S.set.shs=0; save(); show() }}),h('button',{class:'chip','aria-pressed':String(sent),text:'Sentences',onclick:function(){ sent=true; S.set.shs=1; save(); show() }})]),
      h('div',{class:'panel fcard z13card'},[sent?null:z12Pic(c.vi,'sm'),h('div',{class:'row',style:'justify-content:center;flex-wrap:nowrap'},[fcViEl(text,sent?24:38),h('button',{class:'play','aria-label':'Play the model',html:PLAY_ICON,onclick:function(){ playModel() }})]),h('div',{class:'muted',text:en}),h('div',{class:'small muted',text:'Tones: '+tones}),status]),
      rec,out,h('button',{class:'btn wide',text:'Skip',onclick:function(){ i++; show() }})]);
    setTimeout(function(){ if(alive()) playModel(function(){ status.textContent='Now tap Record, copy it, and tap again to stop.' }) },350) }
  show() }
(function(){ var st=z12Stops; z12Stops=function(){ var a=st(), m=z12Mins(); if(m===60||m===90){ var td=zTodayDone(), x={k:'sh',t:'Nhại lại',en:'Shadow',min:5,sub:'Copy the voice, hear both, see your tone',done:!!td.sh,run:function(n){ z13Shadow(n,m===90?10:8) }}, at=1; a.forEach(function(s,i){ if(s.k==='van') at=i+1 }); a.splice(at,0,x) } return a } })();
var z8RenderPrac13=z8RenderPrac; z8RenderPrac=function(){ z8RenderPrac13(); var el=$('#z-prac'), g=el&&el.lastChild&&el.lastChild.querySelector('.setgrid'); if(!g) return;
  g.insertBefore(h('button',{class:'settile gt3',onclick:function(){ z13Shadow() }},[h('b',{text:'Nhại lại · Shadow'}),h('span',{class:'small muted',text:'Copy the voice, hear yourself next to it, see your tone'})]),g.firstChild) };


/* ===== 13b · levels, own words, sentence review, listening, weekly mission, monthly check ===== */
function z13Fix(){ ['rc13','lc13','wm13'].forEach(function(k){ if(!S.set[k]||typeof S.set[k]!=='object'||Array.isArray(S.set[k])) S.set[k]={} }); ['chk13','myc13'].forEach(function(k){ if(!Array.isArray(S.set[k])) S.set[k]=[] }) } z13Fix();
/* ---- levels: words open as you learn ---- */
var Z13LV=[{t:'Khởi đầu · Start',c:['p75','pat']},{t:'Ăn, đi, ở đâu · Eat, move, places',c:['food','place','move']},{t:'Làm gì, thế nào · Doing and describing',c:['verb','adj']},{t:'Nhà và người · Home and people',c:['home','wear','ppl','time']},{t:'Đời sống · Daily life',c:['money','say','body','job','color','animal']}];
var Z13CL={}; Z13LV.forEach(function(L,i){ L.c.forEach(function(c){ Z13CL[c]=i+1 }) });
function z13Started(c){ return !!(S.fc[c.id+'|l']||S.fc[c.id+'|p']) }
function z13LvStat(n){ var cats=Z13LV[n-1].c, t=0, l=0, d=fcDirs(); FC.forEach(function(c){ if(cats.indexOf(c.c)<0||S.set.fcoff[c.c]) return; t++; var all=true; d.forEach(function(k){ var st=S.fc[c.id+'|'+k]; if(!(st&&st.ivl>=1)) all=false }); if(all) l++ }); return {total:t,learned:l} }
function z13Level(){ var now=Date.now(); if(Z13.lvT&&now-Z13.lvT<1500) return Z13.lv; var lv=1; while(lv<Z13LV.length){ var st=z13LvStat(lv); if(st.total&&st.learned/st.total<0.8) break; lv++ } lv=Math.max(lv,Math.min(Z13LV.length,S.set.lvl||1)); Z13.lv=lv; Z13.lvT=now; return lv }
var fcOn13=fcOn; fcOn=function(c){ if(!fcOn13(c)) return false; var n=Z13CL[c.c]; return !n||n<=z13Level()||z13Started(c) };
function z13Mine(){ if(!C7||!FC.length) return; if(!C7.cats.mine) C7.cats.mine=['Từ của tôi','My own words','']; S.set.myc13.forEach(function(w){ if(!FCBY[w.id]){ var c={id:w.id,c:'mine',e:'',vi:w.vi,en:w.en,xv:w.xv||w.vi,xe:w.xe||w.en}; FC.push(c); FCBY[c.id]=c } }) }
var z7init13=z7init; z7init=function(){ z13Fix(); z7init13(); try{ z13Mine() }catch(e){} };
function z13AddWord(){ z13Mine(); var body=zOpen(), vi=h('input',{type:'text',placeholder:'Vietnamese word or phrase, with its marks',autocomplete:'off',autocapitalize:'off'}), en=h('input',{type:'text',placeholder:'English meaning',autocomplete:'off'}), xv=h('input',{type:'text',placeholder:'A sentence with it (optional)',autocomplete:'off',autocapitalize:'off'}), xe=h('input',{type:'text',placeholder:'That sentence in English (optional)',autocomplete:'off'}), msg=h('p',{class:'small muted',text:'Your word goes straight into your cards. It uses the phone voice until your teacher records it, and it is marked as yours so your teacher can check the spelling.'}), list=h('div',{class:'stack'});
  body.appendChild(zTop('Từ của tôi · my own words',null,['Cards',function(){ closeSheet(); location.hash='fc' }]));
  function draw(){ list.innerHTML=''; S.set.myc13.slice().reverse().forEach(function(w){ list.appendChild(h('div',{class:'panel fcrow'},[h('div',{style:'flex:1;min-width:0'},[fcViEl(w.vi,20),h('div',{class:'small muted',text:w.en})]),zPlay(w.vi),h('button',{class:'chip',text:'Remove',onclick:function(){ S.set.myc13=S.set.myc13.filter(function(x){ return x.id!==w.id }); var k=FC.indexOf(FCBY[w.id]); if(k>=0) FC.splice(k,1); delete FCBY[w.id]; delete S.fc[w.id+'|l']; delete S.fc[w.id+'|p']; save(); draw() }})])) }) }
  zSwap(body,[h('div',{class:'panel'},[h('h1',{text:'Add a word you want'}),vi,en,xv,xe,h('button',{class:'btn primary wide',text:'Add to my cards',onclick:function(){ var v=vi.value.normalize('NFC').trim(), e=en.value.trim(); if(!v||!e){ msg.textContent='It needs the Vietnamese and the English.'; return } if(FC.some(function(c){ return c.vi.toLowerCase()===v.toLowerCase() })){ msg.textContent='That one is already in your cards.'; return }
      S.set.myc13.push({id:'my'+Date.now().toString(36),vi:v,en:e,xv:xv.value.normalize('NFC').trim(),xe:xe.value.trim(),t:Date.now()}); z13Mine(); save(); vi.value=en.value=xv.value=xe.value=''; msg.textContent='Added. It will come up with your new cards.'; draw() }}),msg]),h('span',{class:'lbl',text:'Your words'}),list]); draw() }
function z13LevelPanel(){ var lv=z13Level(), box=h('div',{class:'panel z13lv'},[z12Head('Cấp độ','Levels')]);
  box.appendChild(h('p',{class:'small muted',text:'New words open level by level. The next level opens on its own when you have learned 80% of the one before.'}));
  Z13LV.forEach(function(L,i){ var n=i+1, st=z13LvStat(n), open=n<=lv, pct=st.total?Math.round(st.learned/st.total*100):0;
    box.appendChild(h('div',{class:'z13lvrow'+(open?'':' lock')},[h('span',{class:'z13lvn',text:String(n)}),h('div',{style:'flex:1;min-width:0'},[h('b',{text:L.t}),h('div',{class:'small muted',text:open?(st.learned+' of '+st.total+' learned'):'Locked · '+st.total+' words'}),h('div',{class:'z13bar'},[h('i',{style:'width:'+pct+'%'})])])])) });
  if(lv<Z13LV.length) box.appendChild(h('button',{class:'btn wide',text:'Go faster · open level '+(lv+1)+' now',onclick:function(){ S.set.lvl=lv+1; Z13.lvT=0; save(); fcRender(); zRenderHome() }}));
  var per=h('div',{class:'row'}); [5,10,15,25].forEach(function(n){ per.appendChild(h('button',{class:'chip','aria-pressed':String(S.set.fcn===n),text:n+' a day',onclick:function(){ S.set.fcn=n; save(); fcRender() }})) });
  box.appendChild(h('div',{class:'row between'},[h('span',{class:'small',text:'New words'}),per]));
  box.appendChild(h('button',{class:'btn wide',text:'Add my own word',onclick:z13AddWord}));
  return box }
var fcRender13=fcRender; fcRender=function(){ try{ z13Mine() }catch(e){} fcRender13(); var el=$('#z-fc'); if(el&&el.children.length) el.insertBefore(z13LevelPanel(),el.children[1]||null) };

/* ---- sentence review on a schedule ---- */
function z13RcPick(P,N){ var now=Date.now(), rc=S.set.rc13, due=[], fresh=[]; P.seen.forEach(function(c){ var s=rc[c.id]; if(!s) fresh.push(c); else if(s.due<=now) due.push(c) }); due.sort(function(a,b){ return rc[a.id].due-rc[b.id].due });
  var q=due.slice(0,N); if(q.length<N) q=q.concat(z7Shuffle(fresh).slice(0,N-q.length));
  if(q.length<N) q=q.concat(P.seen.filter(function(c){ return q.indexOf(c)<0 }).sort(function(a,b){ return rc[a.id].due-rc[b.id].due }).slice(0,N-q.length));
  if(q.length<N) q=q.concat(P.rest.filter(fcOn).slice(0,N-q.length)); return q }
function z13RcGrade(id,ok){ var s=S.set.rc13[id]||{ivl:0,n:0}; s.n++; if(ok){ s.ivl=s.ivl?Math.min(120,Math.round(s.ivl*24)/10):1; s.due=Date.now()+s.ivl*DAY } else { s.ivl=0; s.due=Date.now()+600000 } S.set.rc13[id]=s; save() }
function z13RcDue(){ var now=Date.now(), n=0; for(var k in S.set.rc13) if(S.set.rc13[k].due<=now&&FCBY[k]) n++; return n }

/* ---- Nghe hiểu: hear a sentence, pick what it means ---- */
function z13Listen(onDone,n,cb){ var body=zOpen(), tok=Z.tok, N=n||10, P=z12Pool(), has=function(c){ return !AUD.idx||!AUD.idx.clips||S.set.src==='phone'||z102List(c.xv) }, all=P.seen.concat(P.rest.filter(fcOn)).filter(has), seenN=P.seen.filter(has).length;
  var pool=(seenN>=N?all.slice(0,seenN):all.slice(0,Math.max(N*3,seenN))), q=z7Shuffle(pool.slice()).sort(function(a,b){ var x=S.set.lc13[a.id]||{}, y=S.set.lc13[b.id]||{}; return ((y.m||0)-(x.m||0))||((x.n||0)-(y.n||0)) }).slice(0,N), i=0, right=0;
  function alive(){ return tok===Z.tok&&!$('#sheet').hidden }
  function fin(){ if(cb) cb(right,q.length); else if(onDone) onDone(); else closeSheet() }
  body.appendChild(zTop('Nghe hiểu · listen and understand',0,(onDone||cb)?null:['Practice',function(){ closeSheet(); location.hash='prac' }]));
  if(q.length<3){ zSwap(body,[h('div',{class:'panel'},[h('p',{text:'Not enough sentences yet. Do a round of cards first.'}),h('button',{class:'btn wide',text:'Done',onclick:fin})])]); return }
  function end(){ zDay('lc'); tick(); save(); zSwap(body,[h('div',{class:'panel',style:'align-items:center;text-align:center'},[h('span',{class:'lbl',text:'Round done'}),h('div',{class:'score',text:right+' / '+q.length}),h('p',{class:'muted',text:'understood by ear, no text. The ones you missed come back first next time.'}),h('button',{class:'btn primary wide',text:(onDone||cb)?'Next part':'Done',onclick:fin}),cb?null:h('button',{class:'btn wide',text:'Go again',onclick:function(){ z13Listen(onDone,N) }})])]) }
  function show(){ if(!alive()) return; if(i>=q.length) return end(); var c=q[i], bar=$('.sess-top .bar i',body), out=h('div',{class:'stack'}), opts=[c], tries=0, answered=false; if(bar) bar.style.width=Math.round(i/q.length*100)+'%';
    while(opts.length<3&&tries++<60){ var o=all[Math.floor(Math.random()*all.length)]; if(!opts.some(function(x){ return x.xe===o.xe })) opts.push(o) } opts.sort(function(){ return Math.random()-.5 }); var at=Math.floor(Math.random()*opts.length), ci=opts.indexOf(c); opts[ci]=opts[at]; opts[at]=c;
    var list=h('div',{class:'stack'}); opts.forEach(function(o){ var b=h('button',{class:'btn wide z13opt',text:o.xe,onclick:function(){ if(answered) return; answered=true; var ok=o===c, s=S.set.lc13[c.id]||{n:0,m:0}; s.n++; s.m=ok?0:1; S.set.lc13[c.id]=s; if(ok) right++; b.classList.add(ok?'good':'bad'); if(!ok) [].forEach.call(list.children,function(x,k){ if(opts[k]===c) x.classList.add('good') });
        out.appendChild(h('div',{class:'panel rf-reveal'},[h('span',{class:'lbl',text:ok?'Right':'It said'}),h('div',{class:'row',style:'flex-wrap:nowrap;justify-content:center'},[zVi(c.xv,22),zPlay(c.xv)]),h('div',{class:'small muted',text:c.xe})])); out.appendChild(h('button',{class:'btn primary wide',text:'Next',onclick:function(){ i++; show() }})); save() }}); list.appendChild(b) });
    zSwap(body,[h('span',{class:'lbl',text:(i+1)+' / '+q.length+' · what did you hear?'}),h('div',{class:'panel',style:'align-items:center'},[h('button',{class:'play z13big','aria-label':'Play it again',html:PLAY_ICON,onclick:function(){ zSay(c.xv) }}),h('span',{class:'small muted',text:'Tap to hear it again'})]),list,out]);
    setTimeout(function(){ if(alive()) zSay(c.xv) },300) }
  show() }

/* ---- weekly mission ---- */
var Z13MS=[['Order a drink or a meal fully in Vietnamese and ask one follow-up question: how much, what is good, less sugar.','Order in Vietnamese at a Vietnamese restaurant or shop near you. None nearby? Do the whole order out loud on a call with your teacher or a friend.'],
 ['Ask someone for directions and say back what they told you.','Send a 30-second voice message in Vietnamese to a friend or your teacher about your day.'],
 ['Have a two-minute chat with a driver, a barista or a neighbour: where they are from, how long they have lived here.','A 10-minute call with a Vietnamese friend or tutor. No English for the first five minutes.'],
 ['Buy something at a market, ask the price and say the number back.','Watch 10 minutes of a Saigon vlog, write down five words you caught, and say each one in a sentence out loud.'],
 ['Introduce yourself to one new person.','Record a one-minute introduction of yourself and send it to your teacher.'],
 ['Ask a local to teach you one new word, and use it the same day.','Teach a friend or family member five Vietnamese words, saying each one clearly.'],
 ['Book or ask for something by phone or voice message: a haircut, a delivery, a table.','Leave a Vietnamese voice message for a friend making a plan for when you are back.'],
 ['Tell someone what you did last weekend.','Record yourself telling what you did last weekend, then listen back once.'],
 ['Say something nice about someone\'s food or shop and keep the chat going for three turns.','Shadow one minute of a Saigon video, three times through.']];
function z13WeekKey(){ var d=new Date(), dow=(d.getDay()+6)%7; return dayKey(new Date(d.getTime()-dow*DAY)) }
function z13Mission(){ var wk=z13WeekKey(), m=S.set.wm13[wk]||{}, any=S.set.msm==='any', w=Math.floor(new Date(wk).getTime()/(7*DAY)), box=h('div',{class:'panel z13ms',id:'z13-ms'},[z12Head('Nhiệm vụ tuần này','This week\'s mission')]);
  if(m.done){ box.appendChild(h('p',{text:Z13MS[m.i][m.any?1:0]})); box.appendChild(h('p',{class:'z12wkn',text:'Done this week.'+(m.note?' Your note: '+m.note:'')})); return box }
  box.appendChild(h('div',{class:'row'},[h('button',{class:'chip','aria-pressed':String(!any),text:'In Vietnam',onclick:function(){ S.set.msm='vn'; save(); zRenderHome() }}),h('button',{class:'chip','aria-pressed':String(any),text:'Anywhere',onclick:function(){ S.set.msm='any'; save(); zRenderHome() }})]));
  if(typeof m.i==='number'){ var note=h('textarea',{rows:'2',placeholder:'How did it go? One line is enough.'}); box.appendChild(h('p',{text:Z13MS[m.i][any?1:0]}));
    box.appendChild(h('button',{class:'btn primary wide',text:'Luyện trước · rehearse it first (2 min)',onclick:function(){ z13Rehearse(m.i) }})); box.appendChild(note); box.appendChild(h('div',{class:'row z12two'},[h('button',{class:'btn',text:'Pick another',onclick:function(){ delete S.set.wm13[wk]; save(); zRenderHome() }}),h('button',{class:'btn',text:'I did it',onclick:function(){ S.set.wm13[wk]={i:m.i,any:any,done:Date.now(),note:note.value.trim().slice(0,300),txt:Z13MS[m.i][any?1:0]}; tick(); save(); zRenderHome() }})])); return box }
  box.appendChild(h('p',{class:'small muted',text:'One real-life task a week. Pick one of three.'}));
  [0,1,2].forEach(function(k){ var idx=(w*3+k)%Z13MS.length; box.appendChild(h('button',{class:'btn wide z13pick',text:Z13MS[idx][any?1:0],onclick:function(){ S.set.wm13[wk]={i:idx}; save(); zRenderHome() }})) }); return box }

/* ---- monthly check ---- */
var Z13CAN=['Greet someone, say my name and where I am from','Order food and drink and ask the price','Understand prices and numbers at normal speed','Give a driver directions: left, right, stop here','Say what I did yesterday and what I will do tomorrow','Ask what, where, when, how much, and understand the answer','Hear the difference between the tones in single words','Chat for two minutes without switching to English','Get the gist when two locals talk slowly','Read a simple menu or sign out loud with the right tones'];
function z13CheckDue(){ var last=S.set.chk13.length?S.set.chk13[S.set.chk13.length-1].t:0; return Date.now()-last>28*DAY }
function z13Check(){ var body=zOpen(), tok=Z.tok, R={t:Date.now(),can:[],lis:null,rec:false};
  function alive(){ return tok===Z.tok&&!$('#sheet').hidden }
  function top(b,frac){ b.innerHTML=''; b.appendChild(zTop('Kiểm tra hằng tháng · monthly check',frac,null)) }
  function finish(){ var d=fcDirs(), words=0, sent=0, mins=0, k; FC.forEach(function(c){ if(d.every(function(x){ var st=S.fc[c.id+'|'+x]; return st&&st.ivl>=1 })) words++ }); for(k in S.set.rc13) if(S.set.rc13[k].ivl>=1) sent++; for(k in S.d6) if(Date.now()-new Date(k).getTime()<30*DAY) mins+=Math.round((S.d6[k].sec||0)/60)+(S.d6[k].out||0);
    R.words=words; R.sent=sent; R.mins=mins; var prev=S.set.chk13.length?S.set.chk13[S.set.chk13.length-1]:null; S.set.chk13.push(R); tick(); save(); var b=zOpen(); top(b,1);
    function sum(x){ return x.can.reduce(function(a,v){ return a+v },0) } function row(l,now,was){ return h('div',{class:'row between'},[h('span',{text:l}),h('b',{text:now+(was!==null&&was!==undefined?'  (last time '+was+')':'')})]) }
    b.appendChild(h('div',{class:'panel'},[h('span',{class:'lbl',text:'Saved'}),h('h1',{text:'Your check for '+new Date(R.t).toLocaleDateString()}),row('Can do',sum(R)+' / '+Z13CAN.length*2,prev?sum(prev)+' / '+Z13CAN.length*2:null),row('Understood by ear',R.lis?R.lis[0]+' / '+R.lis[1]:'skipped',prev&&prev.lis?prev.lis[0]+' / '+prev.lis[1]:null),row('Words learned',words,prev?prev.words:null),row('Sentences you can say',sent,prev?prev.sent:null),row('Time in the last 30 days',z12Time(mins),prev?z12Time(prev.mins||0):null),h('p',{class:'small muted',text:R.rec?'Your speaking sample is saved. Find it on the Progress tab and play it next to last month\'s.':'No speaking sample this time.'}),h('button',{class:'btn primary wide',text:'Done',onclick:function(){ closeSheet(); try{ z8RenderProg(); zRenderHome() }catch(e){} }})])) }
  function speak(){ var b=zOpen(); tok=Z.tok; top(b,.7); var mr=null, chunks=[], t0=0, timer=null, clock=h('div',{class:'score',text:'0:00'}), btn=h('button',{class:'btn primary wide',text:'Start recording'}), msg=h('p',{class:'small muted',text:'Up to two minutes. Do not prepare. Stop whenever you run out.'});
    function stop(){ clearInterval(timer); try{ if(mr&&mr.state!=='inactive') mr.stop() }catch(e){} }
    btn.onclick=function(){ if(mr){ stop(); return } (SPEECH.stream?Promise.resolve():micOn().then(function(){ try{ renderMic() }catch(e){} })).then(function(){ chunks=[]; mr=new MediaRecorder(SPEECH.stream); mr.ondataavailable=function(e){ if(e.data&&e.data.size) chunks.push(e.data) };
        mr.onstop=function(){ var blob=new Blob(chunks,{type:mr.mimeType||'audio/webm'}); zRecSave({kind:'check',ref:'check',lv:0,target:'Monthly speaking sample',prompt:'Talk about yourself for up to two minutes',heard:'',score:0,ok:true,ms:0},blob).then(function(){ R.rec=!!blob.size; finish() }) };
        mr.start(); t0=Date.now(); btn.textContent='Stop and save'; timer=setInterval(function(){ var s=Math.floor((Date.now()-t0)/1000); clock.textContent=Math.floor(s/60)+':'+('0'+s%60).slice(-2); Z12.act=Date.now(); if(s>=120||!alive()) stop() },500) },function(){ msg.textContent='The microphone is not allowed here. You can skip this part.' }) };
    b.appendChild(h('div',{class:'panel',style:'align-items:center;text-align:center'},[h('span',{class:'lbl',text:'Part 3 of 3 · speaking sample'}),h('h1',{text:'Talk about yourself'}),h('p',{class:'muted',text:'In Vietnamese: who you are, where you live, what you did this week, what you will do tomorrow. Anything you can say.'}),clock,btn,msg,h('button',{class:'btn wide',text:'Skip this part',onclick:function(){ stop(); mr=null; finish() }})])) }
  function cando(){ top(body,.1); var vals=Z13CAN.map(function(){ return 0 }), list=h('div',{class:'stack'}); Z13CAN.forEach(function(t,k){ var r=h('div',{class:'row'}); ['Not yet','With effort','Easily'].forEach(function(l,v){ r.appendChild(h('button',{class:'chip','aria-pressed':String(v===0),text:l,onclick:function(){ vals[k]=v; [].forEach.call(r.children,function(x,j){ x.setAttribute('aria-pressed',String(j===v)) }) }})) }); list.appendChild(h('div',{class:'panel z13can'},[h('b',{text:t}),r])) });
    body.appendChild(h('span',{class:'lbl',text:'Part 1 of 3 · what can you do today?'})); body.appendChild(h('p',{class:'muted',text:'Be honest. This is for you and your teacher, so you can see the change month to month.'})); body.appendChild(list);
    body.appendChild(h('button',{class:'btn primary wide',text:'Next · listening',onclick:function(){ R.can=vals; z13Listen(null,10,function(r,t){ R.lis=[r,t]; speak() }) }})) }
  top(body,0); body.appendChild(h('div',{class:'panel'},[h('h1',{text:'Monthly check'}),h('p',{class:'muted',text:'About ten minutes, once a month. Three parts: what you can do, ten sentences by ear, and a two-minute speaking sample. It saves the result so you can see real change.'}),h('button',{class:'btn primary wide',text:'Start',onclick:cando})])) }
function z13CheckPanel(){ var box=h('div',{class:'panel'},[z12Head('Kiểm tra hằng tháng','Monthly check')]); function sum(x){ return x.can.reduce(function(a,v){ return a+v },0) }
  if(!S.set.chk13.length) box.appendChild(h('p',{class:'small muted',text:'Do the first one now. It is your starting line.'}));
  S.set.chk13.slice(-6).forEach(function(x){ box.appendChild(h('div',{class:'row between small'},[h('b',{text:new Date(x.t).toLocaleDateString()}),h('span',{text:'Can do '+sum(x)+'/'+Z13CAN.length*2+' · By ear '+(x.lis?x.lis[0]+'/'+x.lis[1]:'–')+' · '+x.words+' words · '+(x.sent||0)+' sentences'})])) });
  var recs=h('div',{class:'stack'}); box.appendChild(recs); try{ zRecAll().then(function(all){ all.filter(function(r){ return r.kind==='check'&&r.blob }).slice(0,6).forEach(function(r){ var a=h('audio',{controls:'controls',preload:'none',style:'width:100%'}); try{ a.src=URL.createObjectURL(r.blob) }catch(e){} recs.appendChild(h('div',{},[h('div',{class:'small muted',text:'Speaking sample · '+new Date(r.t).toLocaleDateString()}),a])) }) }) }catch(e){}
  box.appendChild(h('button',{class:'btn'+(z13CheckDue()?' primary':'')+' wide',text:S.set.chk13.length?'Do this month\'s check':'Do the first check',onclick:z13Check})); return box }
var z8RenderProg13=z8RenderProg; z8RenderProg=function(){ z8RenderProg13(); var el=$('#z-prog'); if(el) el.insertBefore(z13CheckPanel(),el.firstChild) };

/* ---- wire into Today, routes, Practice ---- */
(function(){ var st=z12Stops; z12Stops=function(){ var a=st(), m=z12Mins(), td=zTodayDone(); a.forEach(function(s){ if(s.k==='rc'){ var d=z13RcDue(); s.sub=d?d+' due for review':'See the English, say the whole sentence' } }); if(m!==10) a.splice(1,0,{k:'lc',t:'Nghe hiểu',en:'Listen and understand',min:4,sub:'Hear a sentence, pick what it means',done:!!td.lc,run:function(n){ z13Listen(n,m===30?8:10) }}); return a } })();
var zRenderHome13=zRenderHome; zRenderHome=function(){ zRenderHome13(); var el=$('#z-home'), out=$('#z12-out'); if(!el||!out) return; el.insertBefore(z13Mission(),out);
  if(z13CheckDue()) el.insertBefore(h('div',{class:'z12slip z13nudge'},[h('span',{class:'z12lbl',text:'Monthly check'}),h('p',{text:S.set.chk13.length?'It has been a month. Ten minutes to see what changed.':'Set your starting line. Ten minutes, once a month.'}),h('button',{class:'chip',text:'Do it now',onclick:z13Check})]),out) };
var z8RenderPrac13b=z8RenderPrac; z8RenderPrac=function(){ z8RenderPrac13b(); var el=$('#z-prac'), g=el&&el.lastChild&&el.lastChild.querySelector('.setgrid'); if(!g) return;
  g.appendChild(h('button',{class:'settile gt1',onclick:function(){ z13Listen() }},[h('b',{text:'Nghe hiểu · Listen and understand'}),h('span',{class:'small muted',text:'Hear a sentence, pick what it means'})])) };

/* ===== 13c · more words for foreigners living here: levels 6 and up, loaded from data/words13.json ===== */
function z13Words(){ var j=Z13.wj; if(!j||!j.levels||!C7||!FC.length) return; j.levels.forEach(function(L){ if(Z13CL[L.c]) return; var t=L.t.split(' · '); C7.cats[L.c]=[t[0],t[1]||'','']; Z13LV.push({t:L.t,c:[L.c]}); Z13CL[L.c]=Z13LV.length;
    L.cards.forEach(function(w){ if(FCBY[w.id]) return; var c={id:w.id,c:L.c,e:'',vi:w.vi,en:w.en,xv:w.xv,xe:w.xe}; FC.push(c); FCBY[c.id]=c }) }); Z13.lvT=0 }
var z7init13c=z7init; z7init=function(){ z7init13c(); try{ z13Words() }catch(e){} };
try{ fetch('data/words13.json').then(function(r){ return r.ok?r.json():null }).then(function(j){ if(!j) return; Z13.wj=j; z13Words(); try{ z13Teach() }catch(e){} try{ fcRender(); if($('#sheet').hidden) zRenderHome() }catch(e){} }).catch(function(){}) }catch(e){}


/* ===== 13d · the teacher's word fixes and additions (saved on the website, apply to every learner) ===== */
function z13Teach(){ var w=Z13.tw; if(!w||!C7||!FC.length) return; var k, c;
  for(k in (w.e||{})){ c=FCBY[k]; var r=w.e[k]; if(c&&r&&r[0]&&r[1]){ c.vi=r[0]; c.en=r[1]; c.xv=r[2]||r[0]; c.xe=r[3]||r[1] } }
  for(k in (w.d||{})){ c=FCBY[k]; if(c){ var i=FC.indexOf(c); if(i>=0) FC.splice(i,1); delete FCBY[k] } }
  if((w.a||[]).length&&!C7.cats.tw) C7.cats.tw=['Từ của thầy','From your teacher',''];
  (w.a||[]).forEach(function(r){ if(FCBY[r.id]||(w.d||{})[r.id]) return; c={id:r.id,c:'tw',e:'',vi:r.vi,en:r.en,xv:r.xv||r.vi,xe:r.xe||r.en}; FC.push(c); FCBY[c.id]=c }) }
var z7init13d=z7init; z7init=function(){ z7init13d(); try{ z13Teach() }catch(e){} };
try{ fetch('/api/words').then(function(r){ return r.ok?r.json():null }).then(function(j){ if(!j) return; Z13.tw=j; z13Teach(); try{ fcRender() }catch(e){} }).catch(function(){}) }catch(e){}

/* ===== 13f · Nghe truyện: a whole story chapter by ear, then questions ===== */
function z13Story(onDone){ var body=zOpen(), tok=Z.tok, ss=zStories(), all=[], L=S.set.ls13||(S.set.ls13={});
  ss.forEach(function(s){ s.ch.forEach(function(c,i){ if(c.lines&&c.lines.length>=5&&c.lines.every(function(l){ return l.en })) all.push({s:s,i:i,c:c,id:zChId(s,i)}) }) });
  function alive(){ return tok===Z.tok&&!$('#sheet').hidden }
  function fin(){ if(onDone) onDone(); else closeSheet() }
  body.appendChild(zTop('Nghe truyện · story by ear',0,onDone?null:['Practice',function(){ closeSheet(); location.hash='prac' }]));
  if(!all.length){ zSwap(body,[h('div',{class:'panel'},[h('p',{text:'No stories yet.'}),h('button',{class:'btn wide',text:'Done',onclick:fin})])]); return }
  var read=all.filter(function(x){ return zRead(x.id) }), pool=read.length?read:all.slice(0,1); pool.sort(function(a,b){ return (L[a.id]||0)-(L[b.id]||0) }); var X=pool[0], lines=X.c.lines, li=0, paused=false, timer=null, heardAll=false;
  var where=h('div',{class:'score',text:'1 / '+lines.length}), pb=h('button',{class:'btn primary',text:'Pause'}), go=h('button',{class:'btn wide',text:'Skip to the questions',onclick:function(){ quiz() }});
  function play(){ if(!alive()||paused) return; if(li>=lines.length){ heardAll=true; where.textContent='The end'; pb.textContent='Play again'; paused=true; li=0; go.className='btn primary wide'; go.textContent='Now the questions'; return } where.textContent=(li+1)+' / '+lines.length; Z12.act=Date.now();
    zSay(lines[li].vi,{onend:function(){ if(!alive()||paused) return; li++; timer=setTimeout(play,450) }}) }
  pb.onclick=function(){ paused=!paused; pb.textContent=paused?'Play':'Pause'; clearTimeout(timer); if(paused){ ZS.tok++; try{ stopAudio() }catch(e){} } else play() };
  function text(){ var box=h('div',{class:'panel'},[h('span',{class:'lbl',text:'The text'})]); lines.forEach(function(l){ box.appendChild(h('div',{class:'row',style:'flex-wrap:nowrap;align-items:flex-start'},[h('div',{style:'flex:1;min-width:0'},[zVi(l.vi,18),h('div',{class:'small muted',text:l.en})]),zPlay(l.vi)])) }); return box }
  function quiz(){ clearTimeout(timer); paused=true; ZS.tok++; try{ stopAudio() }catch(e){} var qs=z7Shuffle(lines.slice()).slice(0,Math.min(4,lines.length)), qi=0, right=0;
    function end(){ L[X.id]=(L[X.id]||0)+1; zDay('ls'); tick(); save(); zSwap(body,[h('div',{class:'panel',style:'align-items:center;text-align:center'},[h('span',{class:'lbl',text:X.s.t+' · '+X.c.t}),h('div',{class:'score',text:right+' / '+qs.length}),h('p',{class:'muted',text:'lines understood by ear. Read the text below, then listen once more another day.'}),h('button',{class:'btn primary wide',text:onDone?'Next part':'Done',onclick:fin}),h('button',{class:'btn wide',text:'Another chapter',onclick:function(){ z13Story(onDone) }})]),text()]) }
    function show(){ if(!alive()) return; if(qi>=qs.length) return end(); var c=qs[qi], opts=[c], tries=0, answered=false, out=h('div',{class:'stack'}), bar=$('.sess-top .bar i',body); if(bar) bar.style.width=Math.round((qi+1)/(qs.length+1)*100)+'%';
      while(opts.length<3&&tries++<60){ var o=lines[Math.floor(Math.random()*lines.length)]; if(!opts.some(function(x){ return x.en===o.en })) opts.push(o) } opts.sort(function(){ return Math.random()-.5 }); var at=Math.floor(Math.random()*opts.length), ci=opts.indexOf(c); opts[ci]=opts[at]; opts[at]=c;
      var list=h('div',{class:'stack'}); opts.forEach(function(o){ var b=h('button',{class:'btn wide z13opt',text:o.en,onclick:function(){ if(answered) return; answered=true; var ok=o===c; if(ok) right++; b.classList.add(ok?'good':'bad'); if(!ok) [].forEach.call(list.children,function(x,k){ if(opts[k]===c) x.classList.add('good') });
          out.appendChild(h('div',{class:'panel rf-reveal'},[h('div',{class:'row',style:'flex-wrap:nowrap;justify-content:center'},[zVi(c.vi,20),zPlay(c.vi)]),h('div',{class:'small muted',text:c.en})])); out.appendChild(h('button',{class:'btn primary wide',text:'Next',onclick:function(){ qi++; show() }})) }}); list.appendChild(b) });
      zSwap(body,[h('span',{class:'lbl',text:'Question '+(qi+1)+' of '+qs.length+' · which line was this?'}),h('div',{class:'panel',style:'align-items:center'},[h('button',{class:'play z13big','aria-label':'Play it again',html:PLAY_ICON,onclick:function(){ zSay(c.vi) }}),h('span',{class:'small muted',text:'Tap to hear it again'})]),list,out]); setTimeout(function(){ if(alive()) zSay(c.vi) },300) }
    show() }
  zSwap(body,[h('div',{class:'panel',style:'align-items:center;text-align:center'},[h('span',{class:'lbl',text:(read.length?'A chapter you have read':'Chapter one')+' · no text'}),h('h1',{text:X.s.t}),h('p',{class:'muted',text:X.c.t+' · '+X.c.en}),where,h('div',{class:'row',style:'justify-content:center'},[pb,h('button',{class:'btn',text:'From the start',onclick:function(){ clearTimeout(timer); ZS.tok++; try{ stopAudio() }catch(e){} li=0; paused=false; pb.textContent='Pause'; play() }})]),h('p',{class:'small muted',text:'Just follow the story. You will not catch every word, and that is fine. Listen twice if you like.'})]),go]);
  setTimeout(play,400) }
(function(){ var st=z12Stops; z12Stops=function(){ var a=st(), m=z12Mins(), td=zTodayDone(); if(m===90){ var at=a.length; a.forEach(function(s,i){ if(s.k==='s') at=i+1 }); a.splice(at,0,{k:'ls',t:'Nghe truyện',en:'Story by ear',min:5,sub:'A whole chapter, no text, then questions',done:!!td.ls,run:function(n){ z13Story(n) }}) } return a } })();
var z8RenderPrac13f=z8RenderPrac; z8RenderPrac=function(){ z8RenderPrac13f(); var el=$('#z-prac'), g=el&&el.lastChild&&el.lastChild.querySelector('.setgrid'); if(!g) return;
  g.appendChild(h('button',{class:'settile gt2',onclick:function(){ z13Story() }},[h('b',{text:'Nghe truyện · Story by ear'}),h('span',{class:'small muted',text:'A whole chapter with no text, then questions'})])) };

/* ===== 14 · voice choice: each clip in audio/index.json carries a 4th value, 1 = the man's voice ===== */
var clipFor14=clipFor; clipFor=function(text){ if(!AUD.idx||!AUD.el||S.set.src==='phone') return null; var k=String(text).normalize('NFC').trim(), c=AUD.idx.clips[k]||AUD.idx.clips[k.toLowerCase()]; if(!c||!c.length) return null; var v=S.set.vx||'r'; if(v==='both'||c.length<2) return pick(c); var order={r:[2,0,1],f:[0,2,1],m:[1,2,0]}[v]||[2,0,1]; for(var i=0;i<order.length;i++){ var m=c.filter(function(x){ return (x[3]||0)===order[i] }); if(m.length) return pick(m) } return pick(c) };
var playClip14=playClip; playClip=function(c,rate,onend,fb){ if(c&&c[3]===1&&S.set.vslow!==1) rate=Math.max(rate,0.9); return playClip14(c,rate,onend,fb) };
function z14Voice(){ var box=h('div',{class:'panel'},[h('span',{class:'lbl',text:'Which voice'})]), r=h('div',{class:'row'});
  [['r','Real voice first'],['f','Computer woman'],['m','Computer man'],['both','Mix them']].forEach(function(o){ r.appendChild(h('button',{class:'chip','aria-pressed':String((S.set.vx||'r')===o[0]),text:o[1],onclick:function(){ S.set.vx=o[0]; save(); [].forEach.call(r.children,function(x,i){ x.setAttribute('aria-pressed',String(['r','f','m','both'][i]===o[0])) }) }})) });
  box.appendChild(r); box.appendChild(h('p',{class:'small muted',text:'A real Saigon speaker has recorded the first everyday phrases, short sayings and tone words. Everything else still uses the two computer-made voices. The computer man is not slowed down as much, because slowing made him muddy.'}));
  box.appendChild(h('button',{class:'chip','aria-pressed':String(S.set.vslow===1),text:'Slow the man\'s voice down fully too',onclick:function(e){ S.set.vslow=S.set.vslow===1?0:1; save(); e.target.setAttribute('aria-pressed',String(S.set.vslow===1)) }})); return box }
var openSettings14=openSettings; openSettings=function(){ openSettings14(); try{ var b=$('#sheet-body'); if(b&&!b.querySelector('.z14v')){ var p=z14Voice(); p.classList.add('z14v'); b.insertBefore(p,b.children[1]||null) } }catch(e){} };
(function(){ try{ var s=$('#z-settings'); if(s){ var n=s.cloneNode(true); s.parentNode.replaceChild(n,s); n.addEventListener('click',function(){ openSettings() }) } }catch(e){} })();

/* ===== 14b · hold the microphone only while recording (an iPhone plays everything quietly while a page holds the mic) ===== */
var Z14={rec:0,t:null};
function z14Live(){ try{ return !!(SPEECH.stream&&SPEECH.stream.getAudioTracks().some(function(t){ return t.readyState==='live' })) }catch(e){ return false } }
function z14Get(){ if(z14Live()) return Promise.resolve(); if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia) return Promise.reject(new Error('none')); return navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}}).then(function(st){ SPEECH.stream=st }) }
function z14Free(){ if(Z14.rec>0) return; try{ if(SPEECH.stream) SPEECH.stream.getTracks().forEach(function(t){ t.stop() }) }catch(e){} SPEECH.stream=null }
function z14Idle(ms){ clearTimeout(Z14.t); Z14.t=setTimeout(z14Free,ms||200) }
(function(){ var MR=window.MediaRecorder; if(!MR||!MR.prototype) return; var st=MR.prototype.start; MR.prototype.start=function(){ Z14.rec++; clearTimeout(Z14.t); var done=false; function end(){ if(done) return; done=true; Z14.rec=Math.max(0,Z14.rec-1); z14Idle(200) } this.addEventListener('stop',end); this.addEventListener('error',end); try{ return st.apply(this,arguments) }catch(e){ end(); throw e } } })();
var micOn14=micOn; micOn=function(){ return micOn14().then(function(r){ z14Idle(1500); return r }) };
var listenFor14=listenFor; listenFor=function(ms,a,b){ if(!SPEECH.on||z14Live()) return listenFor14(ms,a,b); var go=function(){ listenFor14(ms,a,b) }; z14Get().then(go,go) };


/* ===== 16 · mission rehearsals and the first three minutes ===== */
var Z13RH=[[[["Cho tôi một ly cà phê sữa đá.","One iced milk coffee, please."],["Ở đây có món gì ngon?","What's good here?"],["Món này có cay không?","Is this dish spicy?"],["Bao nhiêu tiền?","How much?"]],"sc-cafe"],[[["Chỗ này ở đâu?","Point at the map or photo."],["Đi đến đây như thế nào?","How do I get here?"],["Rẽ trái.","Turn left."],["Anh nói lại được không?","Could you say that again?"]],"sc-grab"],[[["Anh tên gì?","What's your name?"],["Anh sống ở đâu?","Where do you live?"],["Anh làm nghề gì?","What do you do for work?"],["Rất vui được gặp anh.","Very nice to meet you."]],"sc-meet"],[[["Cái này bao nhiêu tiền?","How much is this?"],["Mắc quá!","Too expensive!"],["Bớt chút được không?","Can you knock a bit off?"],["Tôi lấy cái này.","I'll take this one."]],"sc-pay"],[[["Chào anh.","Hello (to a man a bit older)."],["Tôi tên là Ben.","My name is Ben."],["Tôi là người Mỹ.","I'm American."],["Tôi đang học tiếng Việt.","I'm learning Vietnamese."]],"sc-meet"],[[["Cái này tiếng Việt nói sao?","How do you say this in Vietnamese?"],["Cái này là gì?","What is this?"],["Anh nói chậm một chút được không?","Could you speak a bit slower?"],["cảm ơn","thank you"]],""],[[["Anh giúp tôi được không?","Can you help me?"],["Khi nào xong?","When will it be finished?"],["Mấy giờ mình gặp nhau?","What time shall we meet?"],["Anh nói lại được không?","Could you say that again?"]],"sc-deliv"],[[["Tôi đi tập gym.","I'm going to the gym."],["Tôi tập xong rồi.","I've finished working out."],["Tôi hơi mệt.","I'm a bit tired."],["Mình đi ăn nha?","Shall we go eat?"]],""],[[["Ở đây có món gì ngon?","What's good here?"],["Chất lượng có tốt không?","Is the quality good?"],["Tôi lấy cái này.","I'll take this one."],["cảm ơn","thank you"]],"sc-cafe"]];
function z13Items(ph){ return ph.map(function(p,k){ return {id:'rh'+k,vi:p[0],en:p[1],xv:p[0],xe:p[1]} }) }
function z13Rehearse(mi){ var R=Z13RH[mi]||Z13RH[0], any=S.set.msm==='any', sc=null; try{ sc=C6.scenes.filter(function(x){ return x.id===R[1] })[0] }catch(e){}
  function last(){ var b=zOpen(); b.appendChild(zTop('Nhiệm vụ · mission',1,null)); b.appendChild(h('div',{class:'panel',style:'align-items:center;text-align:center'},[h('span',{class:'lbl',text:'Ready'}),h('h1',{text:'Now go and do it for real.'}),h('p',{class:'muted',text:Z13MS[mi][any?1:0]}),h('p',{class:'small muted',text:'It will not go perfectly. That is the point. Come back and write one line about how it went.'}),h('button',{class:'btn primary wide',text:'Done',onclick:function(){ closeSheet(); try{ zRenderHome() }catch(e){} }})])) }
  function mock(){ if(!sc) return last(); var b=zOpen(); b.appendChild(zTop('Luyện trước · rehearsal',.6,null)); b.appendChild(h('div',{class:'panel',style:'align-items:center;text-align:center'},[h('span',{class:'lbl',text:'Step 2 of 2 · mock run'}),h('h1',{text:sc.t}),h('p',{class:'muted',text:sc.en+'. The app plays the other person. You answer out loud, like you will on the street.'}),h('button',{class:'btn primary wide',text:'Start the mock run',onclick:function(){ zOpenScene(sc,last) }}),h('button',{class:'btn wide',text:'Skip',onclick:last})])) }
  var body=zOpen(), list=h('div',{class:'stack'}); body.appendChild(zTop('Luyện trước · rehearsal',.1,null));
  R[0].forEach(function(p){ list.appendChild(h('div',{class:'panel',style:'padding:14px'},[h('div',{class:'row',style:'flex-wrap:nowrap'},[h('div',{style:'flex:1;min-width:0'},[zVi(p[0],20),h('div',{class:'small muted',text:p[1]})]),zPlay(p[0])])])) });
  zSwap(body,[h('span',{class:'lbl',text:'Step 1 of 2 · the phrases you will need'}),h('p',{class:'muted',text:Z13MS[mi][any?1:0]}),list,h('button',{class:'btn primary wide',text:zMic()?'Copy them out loud':'Copy them out loud (turns the microphone on)',onclick:function(){ z13Shadow(mock,4,z13Items(R[0])) }}),h('button',{class:'btn wide',text:'I know these · go to the mock run',onclick:mock})]) }
function z13First(){ var name=(S.me&&S.me.name)||'', mine='Tôi tên là '+(name||'…')+'.';
  function three(){ var b=zOpen(), t='Cho tôi một ly cà phê sữa đá.'; b.appendChild(zTop('Ba phút đầu · your first three minutes',.8,null));
    b.appendChild(h('div',{class:'panel',style:'align-items:center;text-align:center'},[h('span',{class:'lbl',text:'3 of 3 · one sentence for the street today'}),h('div',{class:'row',style:'flex-wrap:nowrap;justify-content:center'},[zVi(t,24),zPlay(t)]),h('p',{class:'muted',text:'One iced milk coffee, please.'}),h('p',{class:'small muted',text:'Say it three times. Then use it today, even if you point at the menu while you say it.'})]));
    b.appendChild(h('div',{class:'panel'},[h('b',{text:'That is how this works.'}),h('div',{class:'small muted',text:'A Saigon voice, you speaking out loud, and something real to use. Every day is built from those three.'})]));
    b.appendChild(h('button',{class:'btn primary wide',style:'min-height:56px;font-size:17px',text:'Start my first day',onclick:function(){ S.set.first13=1; save(); zToday() }})); b.appendChild(h('button',{class:'btn wide',text:'Look around first',onclick:function(){ S.set.first13=1; save(); closeSheet() }})); setTimeout(function(){ zSay(t) },350) }
  function two(){ z13Shadow(three,2,z13Items([['cảm ơn','thank you'],['Chào anh.','Hello (to a man about your age)']])) }
  var body=zOpen(), tok=Z.tok, q=z42Q('Anh tên gì?'), heard=h('p',{class:'heard'}), say=null; body.appendChild(zTop('Ba phút đầu · your first three minutes',.1,null));
  if(zMic()) say=z56Btn({label:'🎤 Tap to answer out loud',again:'↻ Say it again',start:function(){ heard.textContent='Recording… answer, then tap to stop' },interim:function(t){ heard.textContent=t },done:function(res){ if(tok!==Z.tok) return; var t=(res.alts&&res.alts[0])||''; heard.textContent=t?('It heard: '+t):(res.plain?'Recorded. Tap to say it again, or go on.':'It did not catch that. No problem.') }});
  zSwap(body,[h('span',{class:'lbl',text:'1 of 3 · someone in Saigon asks you'}),h('div',{class:'panel',style:'align-items:center;text-align:center'},[h('button',{class:'play z13big','aria-label':'Play the question',html:PLAY_ICON,onclick:function(){ zSay(q) }}),zVi(q,26),h('div',{class:'muted',text:'What is your name?'})]),
    h('div',{class:'panel',style:'align-items:center;text-align:center'},[h('span',{class:'lbl',text:'You answer, out loud'}),h('div',{class:'row',style:'flex-wrap:nowrap;justify-content:center'},[zVi(mine,24),zPlay(mine)]),h('div',{class:'small muted',text:'My name is '+(name||'…')+'.'}),heard]),
    say,h('button',{class:'btn'+(say?'':' primary')+' wide',text:'I said it · next',onclick:two})]);
  setTimeout(function(){ if(tok===Z.tok) zSay(q) },400) }


/* ===== 17 · recordings made on the recording page (record.html) are used straight from the website ===== */
var Z17={map:{}};
try{ fetch('/api/voice/index').then(function(r){ return r.ok?r.json():null }).then(function(j){ if(!j) return; var m={}; Object.keys(j).forEach(function(w){ Object.keys(j[w]||{}).forEach(function(i){ var r=j[w][i], k=String(r[1]||'').normalize('NFC').trim(); if(!k) return; (m[k]=m[k]||[]).push('v:/api/voice/clip?w='+w+'&i='+i+'&t='+r[0]) }) }); Z17.map=m }).catch(function(){}) }catch(e){}
var clipFor17=clipFor; clipFor=function(text){ var v=S.set.vx||'r'; if(AUD.el&&S.set.src!=='phone'&&(v==='r'||v==='both')){ var k=String(text).normalize('NFC').trim(), m=Z17.map[k]||Z17.map[k.toLowerCase()]; if(m&&m.length&&(v==='r'||Math.random()<.5)) return [pick(m),0,1e12,2] } return clipFor17(text) };
var loadBundle17=loadBundle; loadBundle=function(i){ if(typeof i==='string'&&i.slice(0,2)==='v:'){ if(!AUD.buf[i]) AUD.buf[i]=fetch(i.slice(2)).then(function(r){ if(!r.ok) throw new Error('clip'); return r.arrayBuffer() }).catch(function(e){ delete AUD.buf[i]; throw e }); return AUD.buf[i] } return loadBundle17(i) };
var playClip17=playClip; playClip=function(c,rate,onend,fb){ if(!c||typeof c[0]!=='string'||c[0].slice(0,2)!=='v:') return playClip17(c,rate,onend,fb);
  var tok=++AUD.tok, failed=false, a=AUD.el; function fail(){ if(failed||tok!==AUD.tok) return; failed=true; if(fb) fb() }
  try{ a.onended=function(){ if(tok===AUD.tok&&onend) onend() }; a.onerror=fail; a.src=c[0].slice(2); a.defaultPlaybackRate=rate; a.playbackRate=rate; var pr=a.play(); if(pr&&pr.catch) pr.catch(fail) }catch(e){ fail() } };


/* ===== 18 · ready-made situations (written once, no AI cost), new dusk skyline header ===== */
var Z18={s:[]};
Z12HDR="<svg viewBox=\"0 0 390 150\" preserveAspectRatio=\"xMidYMax slice\" aria-hidden=\"true\"><defs><linearGradient id=\"z18sky\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#2B2A6B\"/><stop offset=\".45\" stop-color=\"#8A3F86\"/><stop offset=\".78\" stop-color=\"#F0703C\"/><stop offset=\"1\" stop-color=\"#F7B655\"/></linearGradient><linearGradient id=\"z18riv\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#3B2F73\"/><stop offset=\"1\" stop-color=\"#171A3F\"/></linearGradient><pattern id=\"z18win\" width=\"6\" height=\"7\" patternUnits=\"userSpaceOnUse\"><rect x=\"1.5\" y=\"2\" width=\"2.2\" height=\"2.6\" fill=\"#FFD27A\" opacity=\".85\"/></pattern></defs><rect width=\"390\" height=\"128\" fill=\"url(#z18sky)\"/><circle cx=\"262\" cy=\"118\" r=\"20\" fill=\"#FFD98A\" opacity=\".9\"/><path d=\"M0 34 q40 -8 80 -2 t70 0\" stroke=\"#F7A8A0\" stroke-width=\"3\" fill=\"none\" opacity=\".45\" stroke-linecap=\"round\"/><path d=\"M230 26 q40 -10 90 -3 t60 2\" stroke=\"#F9C0A0\" stroke-width=\"3\" fill=\"none\" opacity=\".4\" stroke-linecap=\"round\"/><g fill=\"#3A2A6E\"><rect x=\"0\" y=\"92\" width=\"26\" height=\"36\"/><rect x=\"30\" y=\"80\" width=\"20\" height=\"48\"/><rect x=\"118\" y=\"86\" width=\"22\" height=\"42\"/><rect x=\"216\" y=\"74\" width=\"24\" height=\"54\"/><rect x=\"244\" y=\"92\" width=\"26\" height=\"36\"/><rect x=\"342\" y=\"84\" width=\"22\" height=\"44\"/><rect x=\"368\" y=\"96\" width=\"22\" height=\"32\"/></g><g fill=\"#1D1B4D\"><rect x=\"54\" y=\"68\" width=\"26\" height=\"60\"/><rect x=\"84\" y=\"94\" width=\"30\" height=\"34\"/><rect x=\"190\" y=\"88\" width=\"22\" height=\"40\"/><rect x=\"274\" y=\"60\" width=\"16\" height=\"68\"/><path d=\"M148 128 L150 70 Q156 30 172 12 Q182 34 184 70 L186 128 Z\"/><ellipse cx=\"192\" cy=\"58\" rx=\"13\" ry=\"3.2\"/><path d=\"M300 128 V74 h4 V56 h4 V40 h4 V26 h3 V8 h2 V26 h3 V40 h4 V56 h4 V74 h4 V128 Z\"/></g><g fill=\"url(#z18win)\"><rect x=\"54\" y=\"70\" width=\"26\" height=\"56\"/><rect x=\"84\" y=\"96\" width=\"30\" height=\"30\"/><rect x=\"190\" y=\"90\" width=\"22\" height=\"36\"/><rect x=\"274\" y=\"62\" width=\"16\" height=\"64\"/><rect x=\"152\" y=\"72\" width=\"32\" height=\"54\"/><rect x=\"302\" y=\"76\" width=\"32\" height=\"50\"/><rect x=\"308\" y=\"44\" width=\"20\" height=\"30\"/></g><path d=\"M172 12 Q182 34 184 70 L186 128\" fill=\"none\" stroke=\"#F7B655\" stroke-width=\"1.2\" opacity=\".8\"/><path d=\"M316 8 V26\" stroke=\"#FF6B6B\" stroke-width=\"1.6\"/><g stroke=\"#2B1D14\" stroke-width=\"1.6\" stroke-linejoin=\"round\"><rect x=\"20\" y=\"106\" width=\"92\" height=\"22\" fill=\"#E8B23A\"/><path d=\"M20 106 L34 96 H48 L52 106 Z M80 106 L84 96 H98 L112 106 Z\" fill=\"#B5432B\"/><path d=\"M56 106 V92 Q66 82 76 92 V106 Z\" fill=\"#F3DFA6\"/><path d=\"M66 84 V72\" fill=\"none\"/><path d=\"M66 72 h8 v5 h-8 Z\" fill=\"#D8362B\" stroke-width=\"1\"/></g><g fill=\"#FFF3C4\" stroke=\"#2B1D14\" stroke-width=\"1\"><path d=\"M26 126 v-10 a4 4 0 0 1 8 0 v10 Z M38 126 v-10 a4 4 0 0 1 8 0 v10 Z M86 126 v-10 a4 4 0 0 1 8 0 v10 Z M98 126 v-10 a4 4 0 0 1 8 0 v10 Z M61 126 v-14 a5 5 0 0 1 10 0 v14 Z\"/></g><rect y=\"128\" width=\"390\" height=\"22\" fill=\"url(#z18riv)\"/><path d=\"M0 128 h390\" stroke=\"#2B1D14\" stroke-width=\"1.6\"/><g stroke-linecap=\"round\" opacity=\".8\"><path d=\"M240 134 h44 M250 140 h26 M256 146 h14\" stroke=\"#FFD98A\" stroke-width=\"1.6\"/><path d=\"M160 134 h22 M306 135 h18 M60 134 h14 M196 141 h10 M92 140 h18\" stroke=\"#F7B655\" stroke-width=\"1.2\"/><path d=\"M20 136 h30 M120 145 h24 M330 143 h34\" stroke=\"#C86AA0\" stroke-width=\"1.2\"/></g><path d=\"M118 139 h26 l-4 5 h-18 Z\" fill=\"#171A3F\" stroke=\"#FFD98A\" stroke-width=\".8\"/></svg>";
try{ fetch('data/situations.json').then(function(r){ return r.ok?r.json():null }).then(function(j){ if(!j) return; Z18.s=j.s||[]; try{ if($('#sheet').hidden) zRenderHome() }catch(e){} }).catch(function(){}) }catch(e){}
function z18Mock(st){ var body=zOpen(), tok=Z.tok, T=st.turns, i=0, showT=false; function alive(){ return tok===Z.tok&&!$('#sheet').hidden }
  body.appendChild(zTop('Diễn thử · mock run',0,['Back',function(){ z18Open(st) }]));
  function end(){ var d=S.set.sit18||(S.set.sit18={}); d[st.id]=(d[st.id]||0)+1; zDay('sit'); tick(); save(); zSwap(body,[h('div',{class:'panel',style:'align-items:center;text-align:center'},[h('span',{class:'lbl',text:st.vi}),h('h1',{text:'Now go and do it for real.'}),h('p',{class:'muted',text:'Run it once more on the way there. It will not go exactly like this, and that is fine.'}),h('button',{class:'btn primary wide',text:'Done',onclick:function(){ closeSheet(); try{ zRenderHome() }catch(e){} }}),h('button',{class:'btn wide',text:'Run it again',onclick:function(){ z18Mock(st) }})])]) }
  function show(){ if(!alive()) return; if(i>=T.length) return end(); var t=T[i], bar=$('.sess-top .bar i',body), out=h('div',{class:'stack'}); if(bar) bar.style.width=Math.round(i/T.length*100)+'%';
    var nx=h('button',{class:'btn primary wide',text:'Next',onclick:function(){ i++; show() }});
    if(!t[0]){ var tx=h('div',{style:showT?'':'display:none'},[zVi(t[1],22),h('div',{class:'small muted',text:t[2]})]);
      zSwap(body,[h('span',{class:'lbl',text:(i+1)+' / '+T.length+' · they say'}),h('div',{class:'panel',style:'align-items:center;text-align:center'},[h('button',{class:'play z13big','aria-label':'Hear it again',html:PLAY_ICON,onclick:function(){ zSay(t[1]) }}),tx,h('button',{class:'chip','aria-pressed':String(showT),text:'Show the words',onclick:function(e){ showT=!showT; tx.style.display=showT?'':'none'; e.target.setAttribute('aria-pressed',String(showT)) }})]),nx]); setTimeout(function(){ if(alive()) zSay(t[1]) },300) }
    else { var ans=h('button',{class:'btn wide',text:'Show a good answer',onclick:function(){ out.innerHTML=''; out.appendChild(h('div',{class:'panel rf-reveal'},[h('div',{class:'row',style:'flex-wrap:nowrap;justify-content:center'},[zVi(t[1],22),zPlay(t[1])])])); zSay(t[1]) }});
      zSwap(body,[h('span',{class:'lbl',text:(i+1)+' / '+T.length+' · your turn, out loud'}),h('div',{class:'panel',style:'align-items:center;text-align:center'},[h('span',{class:'lbl',text:'Say this in Vietnamese'}),h('div',{class:'z12prompt',text:t[2]})]),ans,out,nx]) } }
  show() }
function z18Open(st){ var body=zOpen(), me=st.turns.filter(function(t){ return t[0] }), them=st.turns.filter(function(t){ return !t[0] });
  body.appendChild(zTop('Tôi sắp… · I am about to…',null,['Close',function(){ closeSheet() }]));
  function rows(a){ var d=h('div',{class:'stack'}); a.forEach(function(t){ d.appendChild(h('div',{class:'row',style:'flex-wrap:nowrap;align-items:flex-start'},[h('div',{style:'flex:1;min-width:0'},[zVi(t[1],19),h('div',{class:'small muted',text:t[2]})]),zPlay(t[1])])) }); return d }
  zSwap(body,[h('h1',{text:st.vi}),h('p',{class:'muted',text:st.en}),h('div',{class:'z12slip',style:'transform:none'},[h('span',{class:'z12lbl',text:'Before you go'}),h('p',{style:'font-size:16px;font-family:var(--font)',text:st.tip})]),
    h('button',{class:'btn primary wide',text:'1 · Copy your lines out loud',onclick:function(){ z13Shadow(function(){ z18Mock(st) },me.length,me.map(function(t,k){ return {id:'s'+k,vi:t[1],en:t[2],xv:t[1],xe:t[2]} })) }}),
    h('button',{class:'btn wide',text:'2 · Mock run: they talk, you answer',onclick:function(){ z18Mock(st) }}),
    h('div',{class:'panel'},[h('span',{class:'lbl',text:'What you will say'}),rows(me)]),h('div',{class:'panel'},[h('span',{class:'lbl',text:'What you will hear'}),rows(them)]),
    h('p',{class:'small muted',text:'These lines were written for the app and are waiting for a teacher\'s check. Until a real voice records them they use joined word clips or your phone\'s voice.'})]) }
function z18Card(){ var done=S.set.sit18||{}, box=h('div',{class:'panel z18sit',id:'z18-sit'},[z12Head('Tôi sắp…','I am about to…'),h('p',{class:'small muted',text:'Pick the real situation you are walking into. Learn what you will say and what you will hear, then try it in a mock run.'})]), g=h('div',{class:'z18grid'});
  Z18.s.forEach(function(st){ g.appendChild(h('button',{class:'z18tile'+(done[st.id]?' done':''),onclick:function(){ z18Open(st) }},[h('b',{text:st.vi}),h('span',{class:'small muted',text:st.en+(done[st.id]?' · practised':'')})])) }); box.appendChild(g);
  var inp=h('input',{type:'text',placeholder:'A situation you want added…',autocomplete:'off'}), msg=h('span',{class:'small muted',text:'Missing one? Ask for it and it gets added for everyone.'});
  box.appendChild(h('div',{class:'row',style:'flex-wrap:nowrap'},[inp,h('button',{class:'btn',style:'width:auto;flex:none',text:'Send',onclick:function(e){ var t=inp.value.trim(); if(t.length<3) return; e.target.disabled=true; fetch('/api/suggest',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text:t,name:(S.me&&S.me.name)||''})}).then(function(r){ if(!r.ok) throw 0; inp.value=''; msg.textContent='Sent. Thank you.' }).catch(function(){ msg.textContent='Could not send it right now.' }).then(function(){ e.target.disabled=false }) }})])); box.appendChild(msg); return box }
var zRenderHome18=zRenderHome; zRenderHome=function(){ zRenderHome18(); var el=$('#z-home'), at=$('#z13-ms')||$('#z12-out'); if(!el||!at||!Z18.s.length) return; el.insertBefore(z18Card(),at) };


/* ===== 19 · skins: night (default), dusk, classic ===== */
function z19Skin(){ var k=S.set.skin; return (k==='dusk'||k==='classic')?k:'night' }
function z19Night(){ return Z12HDR.replace('stop-color="#2B2A6B"','stop-color="#070A24"').replace('stop-color="#8A3F86"','stop-color="#1B1650"').replace('stop-color="#F0703C"','stop-color="#4A237A"').replace('stop-color="#F7B655"','stop-color="#B0407F"')
  .replace('<circle cx="262" cy="118" r="20" fill="#FFD98A" opacity=".9"/>','<circle cx="336" cy="26" r="9" fill="#FFF1C9"/><g fill="#fff" opacity=".8"><circle cx="30" cy="18" r="1"/><circle cx="96" cy="30" r=".8"/><circle cx="140" cy="12" r="1"/><circle cx="228" cy="22" r=".9"/><circle cx="286" cy="14" r="1"/><circle cx="372" cy="46" r=".8"/></g>')
  .replace(/fill="#3A2A6E"/,'fill="#241C5C"').replace(/fill="#1D1B4D"/,'fill="#0E0F33"')
  .replace('<path d="M316 8 V26" stroke="#FF6B6B" stroke-width="1.6"/>','<path d="M316 8 V26" stroke="#FF4D7E" stroke-width="2"/><rect x="216" y="74" width="24" height="54" fill="#E0263C"/><path d="M228 86 l2.6 7 h7 l-5.6 4.4 2 7 -6 -4.2 -6 4.2 2 -7 -5.6 -4.4 h7 Z" fill="#FFD23F"/><path d="M150 70 Q156 30 172 12" fill="none" stroke="#6FE3FF" stroke-width="1.2" opacity=".9"/><path d="M300 128 V74 h4 V56 h4 V40 h4 V26" fill="none" stroke="#FF4D7E" stroke-width="1" opacity=".8"/>')
  .replace('stop-color="#3B2F73"','stop-color="#1A1550"').replace('stop-color="#171A3F"','stop-color="#060820"').replace('stroke="#C86AA0" stroke-width="1.2"','stroke="#FF4D7E" stroke-width="1.4"').replace('M160 134 h22 M306 135 h18','M160 134 h22 M306 135 h18 M222 134 h14 M224 141 h10') }
function z19Apply(){ var k=z19Skin(); try{ document.documentElement.setAttribute('data-skin',k); var sc=$('#v-home .zhero .z12scene'); if(sc&&sc.getAttribute('data-k')!==k){ sc.innerHTML=k==='classic'?Z12HDR:(k==='night'?z19Night():Z12HDR).replace('</svg>',Z21OV+'</svg>'); sc.setAttribute('data-k',k) } z20Photos(); var m=document.querySelector('meta[name="theme-color"]'); if(m) m.setAttribute('content',k==='night'?'#0E1030':(k==='dusk'?'#FFD9B8':'#F3EADB')) }catch(e){} }
var zRenderHome19=zRenderHome; zRenderHome=function(){ zRenderHome19(); z19Apply() }; z19Apply();
function z19Panel(){ var box=h('div',{class:'panel z19p'},[h('span',{class:'lbl',text:'Look'})]), r=h('div',{class:'row'});
  [['night','Sài Gòn đêm · Night'],['dusk','Hoàng hôn · Dusk'],['classic','Xưa · Classic']].forEach(function(o){ r.appendChild(h('button',{class:'chip','aria-pressed':String(z19Skin()===o[0]),text:o[1],onclick:function(){ S.set.skin=o[0]; save(); z19Apply(); [].forEach.call(r.children,function(x,i){ x.setAttribute('aria-pressed',String(['night','dusk','classic'][i]===o[0])) }) }})) }); box.appendChild(r); return box }
var openSettings19=openSettings; openSettings=function(){ openSettings19(); try{ var b=$('#sheet-body'); if(b&&!b.querySelector('.z19p')) b.insertBefore(z19Panel(),b.children[1]||null) }catch(e){} };


/* ===== 20 · Ben's own photos in the night and dusk looks ===== */
function z20Photos(){ try{ var on=false; [['#z18-sit','img/stall.jpg','A street food stall in Saigon'],['#z12-out','img/river.jpg','A boat on the canal at sunset']].forEach(function(r){ var box=$(r[0]); if(!box) return; var im=box.querySelector('.z20ban'); if(on&&!im){ im=document.createElement('img'); im.className='z20ban'; im.src=r[1]; im.alt=r[2]; im.loading='lazy'; box.insertBefore(im,box.firstChild) } else if(!on&&im) im.remove() }) }catch(e){} }


/* ===== 21 · the Ben character (drawn by src/art/ben.py), red-star bunting, no photos ===== */
var Z21OV="<path d=\"M0 137 h390 v13 h-390 Z\" fill=\"#231A45\"/><path d=\"M0 137 h390\" stroke=\"#F7B655\" stroke-width=\"1.2\" opacity=\".8\"/><path d=\"M366 137 V70 q0 -8 -10 -8\" fill=\"none\" stroke=\"#0E0F33\" stroke-width=\"2.4\" stroke-linecap=\"round\"/><circle cx=\"354\" cy=\"63\" r=\"3.4\" fill=\"#FFE9A8\"/><path d=\"M354 64 L318 137 H384 Z\" fill=\"#FFE9A8\" opacity=\".20\"/><path d=\"M-4 4 Q98 21 200 2\" fill=\"none\" stroke=\"#1B1230\" stroke-width=\"1\"/><g transform=\"translate(3.2 6.0) rotate(5)\"><path d=\"M0 0 h11.0 v12.0 l-5.5 -3.4 l-5.5 3.4 Z\" fill=\"#E0263C\" stroke=\"#1B1230\" stroke-width=\".6\"/><path d=\"M5.5 2.2 L6.2 4.1 L8.2 4.2 L6.6 5.4 L7.2 7.4 L5.5 6.2 L3.8 7.4 L4.4 5.4 L2.8 4.2 L4.8 4.1 Z\" fill=\"#FFD23F\"/></g><g transform=\"translate(28.8 9.1) rotate(-6)\"><path d=\"M0 0 h11.0 v12.0 l-5.5 -3.4 l-5.5 3.4 Z\" fill=\"#E0263C\" stroke=\"#1B1230\" stroke-width=\".6\"/><path d=\"M5.5 2.2 L6.2 4.1 L8.2 4.2 L6.6 5.4 L7.2 7.4 L5.5 6.2 L3.8 7.4 L4.4 5.4 L2.8 4.2 L4.8 4.1 Z\" fill=\"#FFD23F\"/></g><g transform=\"translate(54.2 11.1) rotate(5)\"><path d=\"M0 0 h11.0 v12.0 l-5.5 -3.4 l-5.5 3.4 Z\" fill=\"#E0263C\" stroke=\"#1B1230\" stroke-width=\".6\"/><path d=\"M5.5 2.2 L6.2 4.1 L8.2 4.2 L6.6 5.4 L7.2 7.4 L5.5 6.2 L3.8 7.4 L4.4 5.4 L2.8 4.2 L4.8 4.1 Z\" fill=\"#FFD23F\"/></g><g transform=\"translate(79.8 12.0) rotate(-6)\"><path d=\"M0 0 h11.0 v12.0 l-5.5 -3.4 l-5.5 3.4 Z\" fill=\"#E0263C\" stroke=\"#1B1230\" stroke-width=\".6\"/><path d=\"M5.5 2.2 L6.2 4.1 L8.2 4.2 L6.6 5.4 L7.2 7.4 L5.5 6.2 L3.8 7.4 L4.4 5.4 L2.8 4.2 L4.8 4.1 Z\" fill=\"#FFD23F\"/></g><g transform=\"translate(105.2 11.7) rotate(5)\"><path d=\"M0 0 h11.0 v12.0 l-5.5 -3.4 l-5.5 3.4 Z\" fill=\"#E0263C\" stroke=\"#1B1230\" stroke-width=\".6\"/><path d=\"M5.5 2.2 L6.2 4.1 L8.2 4.2 L6.6 5.4 L7.2 7.4 L5.5 6.2 L3.8 7.4 L4.4 5.4 L2.8 4.2 L4.8 4.1 Z\" fill=\"#FFD23F\"/></g><g transform=\"translate(130.8 10.4) rotate(-6)\"><path d=\"M0 0 h11.0 v12.0 l-5.5 -3.4 l-5.5 3.4 Z\" fill=\"#E0263C\" stroke=\"#1B1230\" stroke-width=\".6\"/><path d=\"M5.5 2.2 L6.2 4.1 L8.2 4.2 L6.6 5.4 L7.2 7.4 L5.5 6.2 L3.8 7.4 L4.4 5.4 L2.8 4.2 L4.8 4.1 Z\" fill=\"#FFD23F\"/></g><g transform=\"translate(156.2 7.9) rotate(5)\"><path d=\"M0 0 h11.0 v12.0 l-5.5 -3.4 l-5.5 3.4 Z\" fill=\"#E0263C\" stroke=\"#1B1230\" stroke-width=\".6\"/><path d=\"M5.5 2.2 L6.2 4.1 L8.2 4.2 L6.6 5.4 L7.2 7.4 L5.5 6.2 L3.8 7.4 L4.4 5.4 L2.8 4.2 L4.8 4.1 Z\" fill=\"#FFD23F\"/></g><g transform=\"translate(181.8 4.2) rotate(-6)\"><path d=\"M0 0 h11.0 v12.0 l-5.5 -3.4 l-5.5 3.4 Z\" fill=\"#E0263C\" stroke=\"#1B1230\" stroke-width=\".6\"/><path d=\"M5.5 2.2 L6.2 4.1 L8.2 4.2 L6.6 5.4 L7.2 7.4 L5.5 6.2 L3.8 7.4 L4.4 5.4 L2.8 4.2 L4.8 4.1 Z\" fill=\"#FFD23F\"/></g><path d=\"M190 2 Q292 22 394 6\" fill=\"none\" stroke=\"#1B1230\" stroke-width=\"1\"/><g transform=\"translate(197.2 4.4) rotate(5)\"><path d=\"M0 0 h11.0 v12.0 l-5.5 -3.4 l-5.5 3.4 Z\" fill=\"#E0263C\" stroke=\"#1B1230\" stroke-width=\".6\"/><path d=\"M5.5 2.2 L6.2 4.1 L8.2 4.2 L6.6 5.4 L7.2 7.4 L5.5 6.2 L3.8 7.4 L4.4 5.4 L2.8 4.2 L4.8 4.1 Z\" fill=\"#FFD23F\"/></g><g transform=\"translate(222.8 8.2) rotate(-6)\"><path d=\"M0 0 h11.0 v12.0 l-5.5 -3.4 l-5.5 3.4 Z\" fill=\"#E0263C\" stroke=\"#1B1230\" stroke-width=\".6\"/><path d=\"M5.5 2.2 L6.2 4.1 L8.2 4.2 L6.6 5.4 L7.2 7.4 L5.5 6.2 L3.8 7.4 L4.4 5.4 L2.8 4.2 L4.8 4.1 Z\" fill=\"#FFD23F\"/></g><g transform=\"translate(248.2 11.0) rotate(5)\"><path d=\"M0 0 h11.0 v12.0 l-5.5 -3.4 l-5.5 3.4 Z\" fill=\"#E0263C\" stroke=\"#1B1230\" stroke-width=\".6\"/><path d=\"M5.5 2.2 L6.2 4.1 L8.2 4.2 L6.6 5.4 L7.2 7.4 L5.5 6.2 L3.8 7.4 L4.4 5.4 L2.8 4.2 L4.8 4.1 Z\" fill=\"#FFD23F\"/></g><g transform=\"translate(273.8 12.6) rotate(-6)\"><path d=\"M0 0 h11.0 v12.0 l-5.5 -3.4 l-5.5 3.4 Z\" fill=\"#E0263C\" stroke=\"#1B1230\" stroke-width=\".6\"/><path d=\"M5.5 2.2 L6.2 4.1 L8.2 4.2 L6.6 5.4 L7.2 7.4 L5.5 6.2 L3.8 7.4 L4.4 5.4 L2.8 4.2 L4.8 4.1 Z\" fill=\"#FFD23F\"/></g><g transform=\"translate(299.2 13.1) rotate(5)\"><path d=\"M0 0 h11.0 v12.0 l-5.5 -3.4 l-5.5 3.4 Z\" fill=\"#E0263C\" stroke=\"#1B1230\" stroke-width=\".6\"/><path d=\"M5.5 2.2 L6.2 4.1 L8.2 4.2 L6.6 5.4 L7.2 7.4 L5.5 6.2 L3.8 7.4 L4.4 5.4 L2.8 4.2 L4.8 4.1 Z\" fill=\"#FFD23F\"/></g><g transform=\"translate(324.8 12.5) rotate(-6)\"><path d=\"M0 0 h11.0 v12.0 l-5.5 -3.4 l-5.5 3.4 Z\" fill=\"#E0263C\" stroke=\"#1B1230\" stroke-width=\".6\"/><path d=\"M5.5 2.2 L6.2 4.1 L8.2 4.2 L6.6 5.4 L7.2 7.4 L5.5 6.2 L3.8 7.4 L4.4 5.4 L2.8 4.2 L4.8 4.1 Z\" fill=\"#FFD23F\"/></g><g transform=\"translate(350.2 10.7) rotate(5)\"><path d=\"M0 0 h11.0 v12.0 l-5.5 -3.4 l-5.5 3.4 Z\" fill=\"#E0263C\" stroke=\"#1B1230\" stroke-width=\".6\"/><path d=\"M5.5 2.2 L6.2 4.1 L8.2 4.2 L6.6 5.4 L7.2 7.4 L5.5 6.2 L3.8 7.4 L4.4 5.4 L2.8 4.2 L4.8 4.1 Z\" fill=\"#FFD23F\"/></g><g transform=\"translate(375.8 7.9) rotate(-6)\"><path d=\"M0 0 h11.0 v12.0 l-5.5 -3.4 l-5.5 3.4 Z\" fill=\"#E0263C\" stroke=\"#1B1230\" stroke-width=\".6\"/><path d=\"M5.5 2.2 L6.2 4.1 L8.2 4.2 L6.6 5.4 L7.2 7.4 L5.5 6.2 L3.8 7.4 L4.4 5.4 L2.8 4.2 L4.8 4.1 Z\" fill=\"#FFD23F\"/></g><g transform=\"translate(226 147) scale(0.62)\" stroke=\"#1B1230\" stroke-width=\"1.6\" stroke-linejoin=\"round\"><circle cx=\"0\" cy=\"-8\" r=\"8\" fill=\"#F6F1E7\"/><circle cx=\"38\" cy=\"-8\" r=\"8\" fill=\"#F6F1E7\"/><path d=\"M12 -20 h22 q6 0 8 10 h-14 q-2 -6 -10 -6 h-6 Z\" fill=\"#3A8C8C\"/><rect x=\"14\" y=\"-26\" width=\"20\" height=\"6\" rx=\"3\" fill=\"#1B1230\"/><path d=\"M4 -34 q-5 14 0 26 h6 q-3 -12 0 -26 Z\" fill=\"#F6F1E7\"/><path d=\"M0 -36 h10\" stroke-width=\"2.4\" stroke-linecap=\"round\" fill=\"none\"/></g><g transform=\"translate(296 146) scale(0.6)\"><ellipse cx=\"1\" cy=\"1\" rx=\"20\" ry=\"3.600\" fill=\"#000\" opacity=\".28\"/><path d=\"M-10 -44 L-11 -5 h8 L-1 -44 Z M1 -44 L5 -5 h8 L11 -44 Z\" fill=\"#CFC6B4\" stroke=\"#1B1230\" stroke-width=\"1.6\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M-14 -5 h12 v5 h-14 q-2 -4 2 -5 Z M3 -5 h12 q4 1 2 5 h-14 Z\" fill=\"#F6F1E7\" stroke=\"#1B1230\" stroke-width=\"1.6\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M-14 -76 q14 -6 28 0 l-3 34 q-11 4 -22 0 Z\" fill=\"#27336B\" stroke=\"#1B1230\" stroke-width=\"1.6\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M0 -78 V-42\" stroke=\"#1B2450\" stroke-width=\"1.2\"/><circle cx=\"0\" cy=\"-66\" r=\".9\" fill=\"#F6F1E7\"/><circle cx=\"0\" cy=\"-57\" r=\".9\" fill=\"#F6F1E7\"/><circle cx=\"0\" cy=\"-48\" r=\".9\" fill=\"#F6F1E7\"/><path d=\"M-13 -70 q-6 8 -6 17\" fill=\"none\" stroke=\"#27336B\" stroke-width=\"7.5\" stroke-linecap=\"round\"/><path d=\"M-19 -53 l0 12\" fill=\"none\" stroke=\"#EDBE95\" stroke-width=\"5.5\" stroke-linecap=\"round\"/><circle cx=\"-19\" cy=\"-38\" r=\"4.4\" fill=\"#EDBE95\" stroke=\"#1B1230\" stroke-width=\"1.6\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M-22 -46 h6\" stroke=\"#15151A\" stroke-width=\"2.4\" stroke-linecap=\"round\"/><path d=\"M12 -70 q9 -3 14 -12\" fill=\"none\" stroke=\"#27336B\" stroke-width=\"7.5\" stroke-linecap=\"round\"/><path d=\"M26 -82 l5 -11\" fill=\"none\" stroke=\"#EDBE95\" stroke-width=\"5.5\" stroke-linecap=\"round\"/><circle cx=\"32\" cy=\"-96\" r=\"4.4\" fill=\"#EDBE95\" stroke=\"#1B1230\" stroke-width=\"1.6\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M33.5 -100 l3 -8\" stroke=\"#EDBE95\" stroke-width=\"3\" stroke-linecap=\"round\"/><path d=\"M-7 -80 l7 7 l7 -7 l-2.500 -4 h-9 Z\" fill=\"#1B2450\" stroke=\"#1B1230\" stroke-width=\"1.6\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><rect x=\"-4\" y=\"-88\" width=\"8\" height=\"8\" fill=\"#E3B189\"/><path d=\"M-12.500 -104 q0 -15 12.500 -15 q12.500 0 12.500 15 q0 9 -4 14 q-8.500 7 -17 0 q-4 -5 -4 -14 Z\" fill=\"#EDBE95\" stroke=\"#1B1230\" stroke-width=\"1.6\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M-12.500 -103 q-1 -6 0 -10 q6 -1 9 -4 q10 2 16 12 q1 -2 0 -5 q-2 -12 -13 -13 q-12 -1 -13 9 q-1 6 1 11 Z\" fill=\"#3A3A44\"/><path d=\"M-12 -112 q4 -13 15 -12 q9 0 10 9 q-5 -5 -12 -4 q-8 1 -13 7 Z\" fill=\"#15141A\" stroke=\"#1B1230\" stroke-width=\"1.6\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"-4.800\" cy=\"-102\" r=\"1.4\" fill=\"#1B1230\"/><circle cx=\"4.800\" cy=\"-102\" r=\"1.4\" fill=\"#1B1230\"/><path d=\"M-8 -106.500 l6 -.8 M2 -107.300 l6 .8\" stroke=\"#15141A\" stroke-width=\"1.5\" stroke-linecap=\"round\"/><path d=\"M-4.500 -94 q5 3.600 9.500 -.6\" fill=\"none\" stroke=\"#1B1230\" stroke-width=\"1.5\" stroke-linecap=\"round\"/></g><g transform=\"translate(340 146) scale(0.6)\"><ellipse cx=\"2\" cy=\"1\" rx=\"26\" ry=\"4\" fill=\"#000\" opacity=\".28\"/><path d=\"M-13 -50 L-15 -4 h11 L-2 -50 Z M2 -50 L7 -4 h11 L14 -50 Z\" fill=\"#4A463F\" stroke=\"#1B1230\" stroke-width=\"1.6\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M-19 -4 h15 v5 h-17 q-2 -4 2 -5 Z M5 -4 h15 q4 1 2 5 h-17 Z\" fill=\"#B5622B\" stroke=\"#1B1230\" stroke-width=\"1.6\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M-21 1 h17 M5 1 h17\" stroke=\"#F6F1E7\" stroke-width=\"1.6\"/><path d=\"M-12 -96 q-10 6 -12 18 l-6 30\" fill=\"none\" stroke=\"#17171B\" stroke-width=\"7\" stroke-linecap=\"round\"/><path d=\"M-18 -90 q18 -9 36 0 l-2 42 q-16 5 -32 0 Z\" fill=\"#1F1F24\" stroke=\"#1B1230\" stroke-width=\"1.6\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M-17 -84 q-9 10 -8 26\" fill=\"none\" stroke=\"#1F1F24\" stroke-width=\"9\" stroke-linecap=\"round\"/><path d=\"M-25 -58 l-1 14\" fill=\"none\" stroke=\"#F0BE98\" stroke-width=\"7\" stroke-linecap=\"round\"/><circle cx=\"-26\" cy=\"-41\" r=\"5\" fill=\"#F0BE98\" stroke=\"#1B1230\" stroke-width=\"1.6\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M-29 -50 h7\" stroke=\"#8A5A32\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><path d=\"M15 -84 q10 -4 16 -16 l3 -12\" fill=\"none\" stroke=\"#1F1F24\" stroke-width=\"9\" stroke-linecap=\"round\"/><path d=\"M30 -99 l5 -15\" fill=\"none\" stroke=\"#F0BE98\" stroke-width=\"7\" stroke-linecap=\"round\"/><circle cx=\"36\" cy=\"-118\" r=\"5.5\" fill=\"#F0BE98\" stroke=\"#1B1230\" stroke-width=\"1.6\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M31.5 -108 l6 2\" stroke=\"#15151A\" stroke-width=\"2.6\" stroke-linecap=\"round\"/><path d=\"M-6 -92 q8 -6 14 2\" fill=\"none\" stroke=\"#2C2C33\" stroke-width=\"3\" stroke-linecap=\"round\"/><rect x=\"-5\" y=\"-98\" width=\"10\" height=\"10\" fill=\"#E8B48E\"/><path d=\"M-13 -116 q0 -15 13 -15 q13 0 13 15 q0 13 -5 18 q-8 6 -16 0 q-5 -5 -5 -18 Z\" fill=\"#F0BE98\" stroke=\"#1B1230\" stroke-width=\"1.6\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M-12.5 -110 q1 10 4.5 13.5 q8 6 16 0 q3.5 -3.5 4.5 -13.5 q-3 9 -12.5 9 q-9.500 0 -12.5 -9 Z\" fill=\"#B97A4E\" opacity=\".55\"/><path d=\"M-14 -117 q-3 -15 9 -19 q10 -5 18 2 q5 5 2 15 q-3 -8 -9 -9 q-11 -2 -20 11 Z\" fill=\"#C98A3F\" stroke=\"#1B1230\" stroke-width=\"1.6\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"-5\" cy=\"-114\" r=\"1.5\" fill=\"#1B1230\"/><circle cx=\"5.500\" cy=\"-114\" r=\"1.5\" fill=\"#1B1230\"/><path d=\"M-8 -118.500 h6 M3 -118.500 h6\" stroke=\"#9A6A34\" stroke-width=\"1.4\" stroke-linecap=\"round\"/><path d=\"M-6 -106 q6 7 12.500 0 Z\" fill=\"#fff\" stroke=\"#1B1230\" stroke-width=\"1.2\" stroke-linejoin=\"round\"/></g>";
var Z21AL="<svg viewBox=\"0 0 390 220\" aria-hidden=\"true\"><rect width=\"390\" height=\"220\" fill=\"#CFE6E8\"/><path d=\"M150 0 h90 v120 h-90 Z\" fill=\"#E9F3EE\"/><path d=\"M168 30 h54 v90 h-54 Z\" fill=\"#B9D7CF\"/><path d=\"M0 0 H150 V132 L0 196 Z\" fill=\"#E8B23A\" stroke=\"#1B1230\" stroke-width=\"1.6\"/><path d=\"M390 0 H240 V132 L390 196 Z\" fill=\"#F3DFA6\" stroke=\"#1B1230\" stroke-width=\"1.6\"/><path d=\"M0 196 L150 132 H240 L390 196 V220 H0 Z\" fill=\"#9A958C\" stroke=\"#1B1230\" stroke-width=\"1.6\"/><path d=\"M196 134 L214 220 M150 150 H240\" stroke=\"#7F7A72\" stroke-width=\"1.2\" fill=\"none\"/><path d=\"M22 70 h40 v104 l-40 17 Z\" fill=\"#1F5A45\" stroke=\"#1B1230\" stroke-width=\"1.6\"/><path d=\"M42 70 V182 M22 100 h40 M22 132 h40\" stroke=\"#0F3A2C\" stroke-width=\"1.2\"/><path d=\"M86 60 h36 v50 h-36 Z\" fill=\"#3A8C8C\" stroke=\"#1B1230\" stroke-width=\"1.6\"/><path d=\"M104 60 v50 M86 76 h36 M86 92 h36\" stroke=\"#CFE6E8\" stroke-width=\"1\"/><path d=\"M300 52 h44 v62 h-44 Z\" fill=\"#3A8C8C\" stroke=\"#1B1230\" stroke-width=\"1.6\"/><path d=\"M322 52 v62 M300 72 h44 M300 92 h44\" stroke=\"#CFE6E8\" stroke-width=\"1\"/><path d=\"M262 74 h22 v54 h-22 Z\" fill=\"#B5432B\" stroke=\"#1B1230\" stroke-width=\"1.6\"/><path d=\"M0 22 Q120 60 240 30 M60 0 Q150 46 300 8 M130 10 Q230 50 390 40\" fill=\"none\" stroke=\"#1B1230\" stroke-width=\"1.4\"/><path d=\"M-6 26 Q87 55 180 44\" fill=\"none\" stroke=\"#1B1230\" stroke-width=\"1\"/><g transform=\"translate(-0.2 29.9) rotate(5)\"><path d=\"M0 0 h15.0 v17.0 l-7.5 -4.8 l-7.5 4.8 Z\" fill=\"#E0263C\" stroke=\"#1B1230\" stroke-width=\".6\"/><path d=\"M7.5 3.2 L8.5 5.8 L11.2 5.9 L9.1 7.6 L9.8 10.3 L7.5 8.8 L5.2 10.3 L5.9 7.6 L3.8 5.9 L6.5 5.8 Z\" fill=\"#FFD23F\"/></g><g transform=\"translate(26.4 36.6) rotate(-6)\"><path d=\"M0 0 h15.0 v17.0 l-7.5 -4.8 l-7.5 4.8 Z\" fill=\"#E0263C\" stroke=\"#1B1230\" stroke-width=\".6\"/><path d=\"M7.5 3.2 L8.5 5.8 L11.2 5.9 L9.1 7.6 L9.8 10.3 L7.5 8.8 L5.2 10.3 L5.9 7.6 L3.8 5.9 L6.5 5.8 Z\" fill=\"#FFD23F\"/></g><g transform=\"translate(52.9 41.6) rotate(5)\"><path d=\"M0 0 h15.0 v17.0 l-7.5 -4.8 l-7.5 4.8 Z\" fill=\"#E0263C\" stroke=\"#1B1230\" stroke-width=\".6\"/><path d=\"M7.5 3.2 L8.5 5.8 L11.2 5.9 L9.1 7.6 L9.8 10.3 L7.5 8.8 L5.2 10.3 L5.9 7.6 L3.8 5.9 L6.5 5.8 Z\" fill=\"#FFD23F\"/></g><g transform=\"translate(79.5 45.0) rotate(-6)\"><path d=\"M0 0 h15.0 v17.0 l-7.5 -4.8 l-7.5 4.8 Z\" fill=\"#E0263C\" stroke=\"#1B1230\" stroke-width=\".6\"/><path d=\"M7.5 3.2 L8.5 5.8 L11.2 5.9 L9.1 7.6 L9.8 10.3 L7.5 8.8 L5.2 10.3 L5.9 7.6 L3.8 5.9 L6.5 5.8 Z\" fill=\"#FFD23F\"/></g><g transform=\"translate(106.1 46.8) rotate(5)\"><path d=\"M0 0 h15.0 v17.0 l-7.5 -4.8 l-7.5 4.8 Z\" fill=\"#E0263C\" stroke=\"#1B1230\" stroke-width=\".6\"/><path d=\"M7.5 3.2 L8.5 5.8 L11.2 5.9 L9.1 7.6 L9.8 10.3 L7.5 8.8 L5.2 10.3 L5.9 7.6 L3.8 5.9 L6.5 5.8 Z\" fill=\"#FFD23F\"/></g><g transform=\"translate(132.6 46.9) rotate(-6)\"><path d=\"M0 0 h15.0 v17.0 l-7.5 -4.8 l-7.5 4.8 Z\" fill=\"#E0263C\" stroke=\"#1B1230\" stroke-width=\".6\"/><path d=\"M7.5 3.2 L8.5 5.8 L11.2 5.9 L9.1 7.6 L9.8 10.3 L7.5 8.8 L5.2 10.3 L5.9 7.6 L3.8 5.9 L6.5 5.8 Z\" fill=\"#FFD23F\"/></g><g transform=\"translate(159.2 45.4) rotate(5)\"><path d=\"M0 0 h15.0 v17.0 l-7.5 -4.8 l-7.5 4.8 Z\" fill=\"#E0263C\" stroke=\"#1B1230\" stroke-width=\".6\"/><path d=\"M7.5 3.2 L8.5 5.8 L11.2 5.9 L9.1 7.6 L9.8 10.3 L7.5 8.8 L5.2 10.3 L5.9 7.6 L3.8 5.9 L6.5 5.8 Z\" fill=\"#FFD23F\"/></g><path d=\"M170 46 Q283 54 396 22\" fill=\"none\" stroke=\"#1B1230\" stroke-width=\"1\"/><g transform=\"translate(176.6 46.8) rotate(5)\"><path d=\"M0 0 h15.0 v17.0 l-7.5 -4.8 l-7.5 4.8 Z\" fill=\"#E0263C\" stroke=\"#1B1230\" stroke-width=\".6\"/><path d=\"M7.5 3.2 L8.5 5.8 L11.2 5.9 L9.1 7.6 L9.8 10.3 L7.5 8.8 L5.2 10.3 L5.9 7.6 L3.8 5.9 L6.5 5.8 Z\" fill=\"#FFD23F\"/></g><g transform=\"translate(204.9 47.6) rotate(-6)\"><path d=\"M0 0 h15.0 v17.0 l-7.5 -4.8 l-7.5 4.8 Z\" fill=\"#E0263C\" stroke=\"#1B1230\" stroke-width=\".6\"/><path d=\"M7.5 3.2 L8.5 5.8 L11.2 5.9 L9.1 7.6 L9.8 10.3 L7.5 8.8 L5.2 10.3 L5.9 7.6 L3.8 5.9 L6.5 5.8 Z\" fill=\"#FFD23F\"/></g><g transform=\"translate(233.1 47.1) rotate(5)\"><path d=\"M0 0 h15.0 v17.0 l-7.5 -4.8 l-7.5 4.8 Z\" fill=\"#E0263C\" stroke=\"#1B1230\" stroke-width=\".6\"/><path d=\"M7.5 3.2 L8.5 5.8 L11.2 5.9 L9.1 7.6 L9.8 10.3 L7.5 8.8 L5.2 10.3 L5.9 7.6 L3.8 5.9 L6.5 5.8 Z\" fill=\"#FFD23F\"/></g><g transform=\"translate(261.4 45.3) rotate(-6)\"><path d=\"M0 0 h15.0 v17.0 l-7.5 -4.8 l-7.5 4.8 Z\" fill=\"#E0263C\" stroke=\"#1B1230\" stroke-width=\".6\"/><path d=\"M7.5 3.2 L8.5 5.8 L11.2 5.9 L9.1 7.6 L9.8 10.3 L7.5 8.8 L5.2 10.3 L5.9 7.6 L3.8 5.9 L6.5 5.8 Z\" fill=\"#FFD23F\"/></g><g transform=\"translate(289.6 42.3) rotate(5)\"><path d=\"M0 0 h15.0 v17.0 l-7.5 -4.8 l-7.5 4.8 Z\" fill=\"#E0263C\" stroke=\"#1B1230\" stroke-width=\".6\"/><path d=\"M7.5 3.2 L8.5 5.8 L11.2 5.9 L9.1 7.6 L9.8 10.3 L7.5 8.8 L5.2 10.3 L5.9 7.6 L3.8 5.9 L6.5 5.8 Z\" fill=\"#FFD23F\"/></g><g transform=\"translate(317.9 38.1) rotate(-6)\"><path d=\"M0 0 h15.0 v17.0 l-7.5 -4.8 l-7.5 4.8 Z\" fill=\"#E0263C\" stroke=\"#1B1230\" stroke-width=\".6\"/><path d=\"M7.5 3.2 L8.5 5.8 L11.2 5.9 L9.1 7.6 L9.8 10.3 L7.5 8.8 L5.2 10.3 L5.9 7.6 L3.8 5.9 L6.5 5.8 Z\" fill=\"#FFD23F\"/></g><g transform=\"translate(346.1 32.6) rotate(5)\"><path d=\"M0 0 h15.0 v17.0 l-7.5 -4.8 l-7.5 4.8 Z\" fill=\"#E0263C\" stroke=\"#1B1230\" stroke-width=\".6\"/><path d=\"M7.5 3.2 L8.5 5.8 L11.2 5.9 L9.1 7.6 L9.8 10.3 L7.5 8.8 L5.2 10.3 L5.9 7.6 L3.8 5.9 L6.5 5.8 Z\" fill=\"#FFD23F\"/></g><g transform=\"translate(374.4 25.8) rotate(-6)\"><path d=\"M0 0 h15.0 v17.0 l-7.5 -4.8 l-7.5 4.8 Z\" fill=\"#E0263C\" stroke=\"#1B1230\" stroke-width=\".6\"/><path d=\"M7.5 3.2 L8.5 5.8 L11.2 5.9 L9.1 7.6 L9.8 10.3 L7.5 8.8 L5.2 10.3 L5.9 7.6 L3.8 5.9 L6.5 5.8 Z\" fill=\"#FFD23F\"/></g><path d=\"M40 86 Q120 107 200 96\" fill=\"none\" stroke=\"#1B1230\" stroke-width=\"1\"/><g transform=\"translate(50.0 89.9) rotate(5)\"><path d=\"M0 0 h12.0 v14.0 l-6.0 -3.9 l-6.0 3.9 Z\" fill=\"#E0263C\" stroke=\"#1B1230\" stroke-width=\".6\"/><path d=\"M6.0 2.8 L6.8 4.8 L9.0 4.9 L7.2 6.3 L7.8 8.4 L6.0 7.2 L4.2 8.4 L4.8 6.3 L3.0 4.9 L5.2 4.8 Z\" fill=\"#FFD23F\"/></g><g transform=\"translate(82.0 95.7) rotate(-6)\"><path d=\"M0 0 h12.0 v14.0 l-6.0 -3.9 l-6.0 3.9 Z\" fill=\"#E0263C\" stroke=\"#1B1230\" stroke-width=\".6\"/><path d=\"M6.0 2.8 L6.8 4.8 L9.0 4.9 L7.2 6.3 L7.8 8.4 L6.0 7.2 L4.2 8.4 L4.8 6.3 L3.0 4.9 L5.2 4.8 Z\" fill=\"#FFD23F\"/></g><g transform=\"translate(114.0 99.0) rotate(5)\"><path d=\"M0 0 h12.0 v14.0 l-6.0 -3.9 l-6.0 3.9 Z\" fill=\"#E0263C\" stroke=\"#1B1230\" stroke-width=\".6\"/><path d=\"M6.0 2.8 L6.8 4.8 L9.0 4.9 L7.2 6.3 L7.8 8.4 L6.0 7.2 L4.2 8.4 L4.8 6.3 L3.0 4.9 L5.2 4.8 Z\" fill=\"#FFD23F\"/></g><g transform=\"translate(146.0 99.7) rotate(-6)\"><path d=\"M0 0 h12.0 v14.0 l-6.0 -3.9 l-6.0 3.9 Z\" fill=\"#E0263C\" stroke=\"#1B1230\" stroke-width=\".6\"/><path d=\"M6.0 2.8 L6.8 4.8 L9.0 4.9 L7.2 6.3 L7.8 8.4 L6.0 7.2 L4.2 8.4 L4.8 6.3 L3.0 4.9 L5.2 4.8 Z\" fill=\"#FFD23F\"/></g><g transform=\"translate(178.0 97.9) rotate(5)\"><path d=\"M0 0 h12.0 v14.0 l-6.0 -3.9 l-6.0 3.9 Z\" fill=\"#E0263C\" stroke=\"#1B1230\" stroke-width=\".6\"/><path d=\"M6.0 2.8 L6.8 4.8 L9.0 4.9 L7.2 6.3 L7.8 8.4 L6.0 7.2 L4.2 8.4 L4.8 6.3 L3.0 4.9 L5.2 4.8 Z\" fill=\"#FFD23F\"/></g><path d=\"M196 96 Q284 104 372 80\" fill=\"none\" stroke=\"#1B1230\" stroke-width=\"1\"/><g transform=\"translate(204.7 97.1) rotate(5)\"><path d=\"M0 0 h12.0 v14.0 l-6.0 -3.9 l-6.0 3.9 Z\" fill=\"#E0263C\" stroke=\"#1B1230\" stroke-width=\".6\"/><path d=\"M6.0 2.8 L6.8 4.8 L9.0 4.9 L7.2 6.3 L7.8 8.4 L6.0 7.2 L4.2 8.4 L4.8 6.3 L3.0 4.9 L5.2 4.8 Z\" fill=\"#FFD23F\"/></g><g transform=\"translate(234.0 98.0) rotate(-6)\"><path d=\"M0 0 h12.0 v14.0 l-6.0 -3.9 l-6.0 3.9 Z\" fill=\"#E0263C\" stroke=\"#1B1230\" stroke-width=\".6\"/><path d=\"M6.0 2.8 L6.8 4.8 L9.0 4.9 L7.2 6.3 L7.8 8.4 L6.0 7.2 L4.2 8.4 L4.8 6.3 L3.0 4.9 L5.2 4.8 Z\" fill=\"#FFD23F\"/></g><g transform=\"translate(263.3 97.1) rotate(5)\"><path d=\"M0 0 h12.0 v14.0 l-6.0 -3.9 l-6.0 3.9 Z\" fill=\"#E0263C\" stroke=\"#1B1230\" stroke-width=\".6\"/><path d=\"M6.0 2.8 L6.8 4.8 L9.0 4.9 L7.2 6.3 L7.8 8.4 L6.0 7.2 L4.2 8.4 L4.8 6.3 L3.0 4.9 L5.2 4.8 Z\" fill=\"#FFD23F\"/></g><g transform=\"translate(292.7 94.4) rotate(-6)\"><path d=\"M0 0 h12.0 v14.0 l-6.0 -3.9 l-6.0 3.9 Z\" fill=\"#E0263C\" stroke=\"#1B1230\" stroke-width=\".6\"/><path d=\"M6.0 2.8 L6.8 4.8 L9.0 4.9 L7.2 6.3 L7.8 8.4 L6.0 7.2 L4.2 8.4 L4.8 6.3 L3.0 4.9 L5.2 4.8 Z\" fill=\"#FFD23F\"/></g><g transform=\"translate(322.0 90.0) rotate(5)\"><path d=\"M0 0 h12.0 v14.0 l-6.0 -3.9 l-6.0 3.9 Z\" fill=\"#E0263C\" stroke=\"#1B1230\" stroke-width=\".6\"/><path d=\"M6.0 2.8 L6.8 4.8 L9.0 4.9 L7.2 6.3 L7.8 8.4 L6.0 7.2 L4.2 8.4 L4.8 6.3 L3.0 4.9 L5.2 4.8 Z\" fill=\"#FFD23F\"/></g><g transform=\"translate(351.3 83.8) rotate(-6)\"><path d=\"M0 0 h12.0 v14.0 l-6.0 -3.9 l-6.0 3.9 Z\" fill=\"#E0263C\" stroke=\"#1B1230\" stroke-width=\".6\"/><path d=\"M6.0 2.8 L6.8 4.8 L9.0 4.9 L7.2 6.3 L7.8 8.4 L6.0 7.2 L4.2 8.4 L4.8 6.3 L3.0 4.9 L5.2 4.8 Z\" fill=\"#FFD23F\"/></g><g transform=\"translate(300 176)\" stroke=\"#1B1230\" stroke-width=\"1.6\" fill=\"none\"><circle cx=\"0\" cy=\"0\" r=\"15\"/><circle cx=\"42\" cy=\"0\" r=\"15\"/><path d=\"M0 0 L16 -24 H36 L42 0 M16 -24 L24 0 H0 M32 -32 h10 M12 -30 h10\"/></g><g transform=\"translate(182 214) scale(1.42)\"><ellipse cx=\"2\" cy=\"1\" rx=\"26\" ry=\"4\" fill=\"#000\" opacity=\".28\"/><path d=\"M-13 -50 L-15 -4 h11 L-2 -50 Z M2 -50 L7 -4 h11 L14 -50 Z\" fill=\"#4A463F\" stroke=\"#1B1230\" stroke-width=\"1.6\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M-19 -4 h15 v5 h-17 q-2 -4 2 -5 Z M5 -4 h15 q4 1 2 5 h-17 Z\" fill=\"#B5622B\" stroke=\"#1B1230\" stroke-width=\"1.6\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M-21 1 h17 M5 1 h17\" stroke=\"#F6F1E7\" stroke-width=\"1.6\"/><path d=\"M-12 -96 q-10 6 -12 18 l-6 30\" fill=\"none\" stroke=\"#17171B\" stroke-width=\"7\" stroke-linecap=\"round\"/><path d=\"M-18 -90 q18 -9 36 0 l-2 42 q-16 5 -32 0 Z\" fill=\"#1F1F24\" stroke=\"#1B1230\" stroke-width=\"1.6\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M-17 -84 q-9 10 -8 26\" fill=\"none\" stroke=\"#1F1F24\" stroke-width=\"9\" stroke-linecap=\"round\"/><path d=\"M-25 -58 l-1 14\" fill=\"none\" stroke=\"#F0BE98\" stroke-width=\"7\" stroke-linecap=\"round\"/><circle cx=\"-26\" cy=\"-41\" r=\"5\" fill=\"#F0BE98\" stroke=\"#1B1230\" stroke-width=\"1.6\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M-29 -50 h7\" stroke=\"#8A5A32\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><path d=\"M15 -84 q10 -4 16 -16 l3 -12\" fill=\"none\" stroke=\"#1F1F24\" stroke-width=\"9\" stroke-linecap=\"round\"/><path d=\"M30 -99 l5 -15\" fill=\"none\" stroke=\"#F0BE98\" stroke-width=\"7\" stroke-linecap=\"round\"/><circle cx=\"36\" cy=\"-118\" r=\"5.5\" fill=\"#F0BE98\" stroke=\"#1B1230\" stroke-width=\"1.6\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M31.5 -108 l6 2\" stroke=\"#15151A\" stroke-width=\"2.6\" stroke-linecap=\"round\"/><path d=\"M-6 -92 q8 -6 14 2\" fill=\"none\" stroke=\"#2C2C33\" stroke-width=\"3\" stroke-linecap=\"round\"/><rect x=\"-5\" y=\"-98\" width=\"10\" height=\"10\" fill=\"#E8B48E\"/><path d=\"M-13 -116 q0 -15 13 -15 q13 0 13 15 q0 13 -5 18 q-8 6 -16 0 q-5 -5 -5 -18 Z\" fill=\"#F0BE98\" stroke=\"#1B1230\" stroke-width=\"1.6\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M-12.5 -110 q1 10 4.5 13.5 q8 6 16 0 q3.5 -3.5 4.5 -13.5 q-3 9 -12.5 9 q-9.500 0 -12.5 -9 Z\" fill=\"#B97A4E\" opacity=\".55\"/><path d=\"M-14 -117 q-3 -15 9 -19 q10 -5 18 2 q5 5 2 15 q-3 -8 -9 -9 q-11 -2 -20 11 Z\" fill=\"#C98A3F\" stroke=\"#1B1230\" stroke-width=\"1.6\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"-5\" cy=\"-114\" r=\"1.5\" fill=\"#1B1230\"/><circle cx=\"5.500\" cy=\"-114\" r=\"1.5\" fill=\"#1B1230\"/><path d=\"M-8 -118.500 h6 M3 -118.500 h6\" stroke=\"#9A6A34\" stroke-width=\"1.4\" stroke-linecap=\"round\"/><path d=\"M-6 -106 q6 7 12.500 0 Z\" fill=\"#fff\" stroke=\"#1B1230\" stroke-width=\"1.2\" stroke-linejoin=\"round\"/></g><g transform=\"translate(92 212) scale(1.3)\"><ellipse cx=\"1\" cy=\"1\" rx=\"20\" ry=\"3.600\" fill=\"#000\" opacity=\".28\"/><path d=\"M-10 -44 L-11 -5 h8 L-1 -44 Z M1 -44 L5 -5 h8 L11 -44 Z\" fill=\"#CFC6B4\" stroke=\"#1B1230\" stroke-width=\"1.6\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M-14 -5 h12 v5 h-14 q-2 -4 2 -5 Z M3 -5 h12 q4 1 2 5 h-14 Z\" fill=\"#F6F1E7\" stroke=\"#1B1230\" stroke-width=\"1.6\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M-14 -76 q14 -6 28 0 l-3 34 q-11 4 -22 0 Z\" fill=\"#27336B\" stroke=\"#1B1230\" stroke-width=\"1.6\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M0 -78 V-42\" stroke=\"#1B2450\" stroke-width=\"1.2\"/><circle cx=\"0\" cy=\"-66\" r=\".9\" fill=\"#F6F1E7\"/><circle cx=\"0\" cy=\"-57\" r=\".9\" fill=\"#F6F1E7\"/><circle cx=\"0\" cy=\"-48\" r=\".9\" fill=\"#F6F1E7\"/><path d=\"M-13 -70 q-6 8 -6 17\" fill=\"none\" stroke=\"#27336B\" stroke-width=\"7.5\" stroke-linecap=\"round\"/><path d=\"M-19 -53 l0 12\" fill=\"none\" stroke=\"#EDBE95\" stroke-width=\"5.5\" stroke-linecap=\"round\"/><circle cx=\"-19\" cy=\"-38\" r=\"4.4\" fill=\"#EDBE95\" stroke=\"#1B1230\" stroke-width=\"1.6\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M-22 -46 h6\" stroke=\"#15151A\" stroke-width=\"2.4\" stroke-linecap=\"round\"/><path d=\"M12 -70 q9 -3 14 -12\" fill=\"none\" stroke=\"#27336B\" stroke-width=\"7.5\" stroke-linecap=\"round\"/><path d=\"M26 -82 l5 -11\" fill=\"none\" stroke=\"#EDBE95\" stroke-width=\"5.5\" stroke-linecap=\"round\"/><circle cx=\"32\" cy=\"-96\" r=\"4.4\" fill=\"#EDBE95\" stroke=\"#1B1230\" stroke-width=\"1.6\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M33.5 -100 l3 -8\" stroke=\"#EDBE95\" stroke-width=\"3\" stroke-linecap=\"round\"/><path d=\"M-7 -80 l7 7 l7 -7 l-2.500 -4 h-9 Z\" fill=\"#1B2450\" stroke=\"#1B1230\" stroke-width=\"1.6\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><rect x=\"-4\" y=\"-88\" width=\"8\" height=\"8\" fill=\"#E3B189\"/><path d=\"M-12.500 -104 q0 -15 12.500 -15 q12.500 0 12.500 15 q0 9 -4 14 q-8.500 7 -17 0 q-4 -5 -4 -14 Z\" fill=\"#EDBE95\" stroke=\"#1B1230\" stroke-width=\"1.6\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M-12.500 -103 q-1 -6 0 -10 q6 -1 9 -4 q10 2 16 12 q1 -2 0 -5 q-2 -12 -13 -13 q-12 -1 -13 9 q-1 6 1 11 Z\" fill=\"#3A3A44\"/><path d=\"M-12 -112 q4 -13 15 -12 q9 0 10 9 q-5 -5 -12 -4 q-8 1 -13 7 Z\" fill=\"#15141A\" stroke=\"#1B1230\" stroke-width=\"1.6\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"-4.800\" cy=\"-102\" r=\"1.4\" fill=\"#1B1230\"/><circle cx=\"4.800\" cy=\"-102\" r=\"1.4\" fill=\"#1B1230\"/><path d=\"M-8 -106.500 l6 -.8 M2 -107.300 l6 .8\" stroke=\"#15141A\" stroke-width=\"1.5\" stroke-linecap=\"round\"/><path d=\"M-4.500 -94 q5 3.600 9.500 -.6\" fill=\"none\" stroke=\"#1B1230\" stroke-width=\"1.5\" stroke-linecap=\"round\"/></g></svg>";

/* 22 · Thầy Tâm character */
var Z21TA="<svg viewBox=\"-27 -127 54 54\" aria-hidden=\"true\"><defs><clipPath id=\"z21c\"><circle cx=\"0\" cy=\"-100\" r=\"27\"/></clipPath></defs><circle cx=\"0\" cy=\"-100\" r=\"27\" fill=\"#FFC24A\"/><g clip-path=\"url(#z21c)\"><g transform=\"translate(0 3) scale(1.15)\"><ellipse cx=\"1\" cy=\"1\" rx=\"20\" ry=\"3.600\" fill=\"#000\" opacity=\".28\"/><path d=\"M-10 -44 L-11 -5 h8 L-1 -44 Z M1 -44 L5 -5 h8 L11 -44 Z\" fill=\"#CFC6B4\" stroke=\"#1B1230\" stroke-width=\"1.6\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M-14 -5 h12 v5 h-14 q-2 -4 2 -5 Z M3 -5 h12 q4 1 2 5 h-14 Z\" fill=\"#F6F1E7\" stroke=\"#1B1230\" stroke-width=\"1.6\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M-14 -76 q14 -6 28 0 l-3 34 q-11 4 -22 0 Z\" fill=\"#27336B\" stroke=\"#1B1230\" stroke-width=\"1.6\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M0 -78 V-42\" stroke=\"#1B2450\" stroke-width=\"1.2\"/><circle cx=\"0\" cy=\"-66\" r=\".9\" fill=\"#F6F1E7\"/><circle cx=\"0\" cy=\"-57\" r=\".9\" fill=\"#F6F1E7\"/><circle cx=\"0\" cy=\"-48\" r=\".9\" fill=\"#F6F1E7\"/><path d=\"M-13 -70 q-6 8 -6 17\" fill=\"none\" stroke=\"#27336B\" stroke-width=\"7.5\" stroke-linecap=\"round\"/><path d=\"M-19 -53 l0 12\" fill=\"none\" stroke=\"#EDBE95\" stroke-width=\"5.5\" stroke-linecap=\"round\"/><circle cx=\"-19\" cy=\"-38\" r=\"4.4\" fill=\"#EDBE95\" stroke=\"#1B1230\" stroke-width=\"1.6\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M-22 -46 h6\" stroke=\"#15151A\" stroke-width=\"2.4\" stroke-linecap=\"round\"/><path d=\"M-7 -80 l7 7 l7 -7 l-2.500 -4 h-9 Z\" fill=\"#1B2450\" stroke=\"#1B1230\" stroke-width=\"1.6\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><rect x=\"-4\" y=\"-88\" width=\"8\" height=\"8\" fill=\"#E3B189\"/><path d=\"M-12.500 -104 q0 -15 12.500 -15 q12.500 0 12.500 15 q0 9 -4 14 q-8.500 7 -17 0 q-4 -5 -4 -14 Z\" fill=\"#EDBE95\" stroke=\"#1B1230\" stroke-width=\"1.6\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M-12.500 -103 q-1 -6 0 -10 q6 -1 9 -4 q10 2 16 12 q1 -2 0 -5 q-2 -12 -13 -13 q-12 -1 -13 9 q-1 6 1 11 Z\" fill=\"#3A3A44\"/><path d=\"M-12 -112 q4 -13 15 -12 q9 0 10 9 q-5 -5 -12 -4 q-8 1 -13 7 Z\" fill=\"#15141A\" stroke=\"#1B1230\" stroke-width=\"1.6\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"-4.800\" cy=\"-102\" r=\"1.4\" fill=\"#1B1230\"/><circle cx=\"4.800\" cy=\"-102\" r=\"1.4\" fill=\"#1B1230\"/><path d=\"M-8 -106.500 l6 -.8 M2 -107.300 l6 .8\" stroke=\"#15141A\" stroke-width=\"1.5\" stroke-linecap=\"round\"/><path d=\"M-4.500 -94 q5 3.600 9.500 -.6\" fill=\"none\" stroke=\"#1B1230\" stroke-width=\"1.5\" stroke-linecap=\"round\"/></g></g><circle cx=\"0\" cy=\"-100\" r=\"26\" fill=\"none\" stroke=\"#1B1230\" stroke-width=\"2\"/></svg>";
function z21Av(){ return h('div',{class:'z21av','aria-hidden':'true',html:Z21TA}) }


/* ===== 24 · photo of your page from a laptop: scan a code with your phone, or use this computer's camera ===== */
function z24Fit(src,w,hh){ var M=1600, sc=Math.min(1,M/Math.max(w,hh)), c=document.createElement('canvas'); c.width=Math.round(w*sc); c.height=Math.round(hh*sc); c.getContext('2d').drawImage(src,0,0,c.width,c.height); var q=.8, d=c.toDataURL('image/jpeg',q); while(d.length>1400000&&q>.35){ q-=.1; d=c.toDataURL('image/jpeg',q) } return d }
function z24Extra(onPhoto){ var box=h('div',{class:'stack z24'}), area=h('div',{class:'stack'}), timer=null, stream=null, tok=Z.tok;
  function alive(){ return tok===Z.tok&&!$('#sheet').hidden&&document.body.contains(box) }
  function stop(){ clearInterval(timer); timer=null; try{ if(stream) stream.getTracks().forEach(function(t){ t.stop() }) }catch(e){} stream=null }
  function phone(){ stop(); area.innerHTML=''; var A='ABCDEFGHJKMNPQRSTUVWXYZ23456789', t='', rnd=new Uint8Array(10); crypto.getRandomValues(rnd); for(var i=0;i<10;i++) t+=A[rnd[i]%A.length];
    var link=location.origin+'/snap.html?t='+t, qr=h('div',{class:'z24qr'}), msg=h('p',{class:'small muted',text:'Waiting for the photo from your phone…'});
    area.appendChild(h('div',{class:'panel',style:'align-items:center;text-align:center'},[h('b',{text:'Point your phone camera at this code'}),qr,h('p',{class:'small muted',text:'No code scanner? On your phone open '+location.host+'/snap.html and type this code:'}),h('div',{class:'z24code',text:t.slice(0,5)+'-'+t.slice(5)}),msg]));
    function draw(){ try{ var q=qrcode(0,'M'); q.addData(link); q.make(); qr.innerHTML=q.createSvgTag({cellSize:5,margin:3,scalable:true}) }catch(e){ qr.textContent='' } }
    if(window.qrcode) draw(); else { var sc=document.createElement('script'); sc.src='lib/qrcode.js'; sc.onload=draw; document.head.appendChild(sc) }
    var n=0; timer=setInterval(function(){ if(!alive()||++n>300){ stop(); if(n>300) msg.textContent='The code ran out. Tap the button again for a new one.'; return } fetch('/api/snap?t='+t).then(function(r){ return r.json() }).then(function(j){ if(j&&j.photo&&timer){ stop(); area.innerHTML=''; onPhoto(j.photo) } }).catch(function(){}) },2500) }
  function cam(){ stop(); area.innerHTML=''; var vid=h('video',{autoplay:'autoplay',playsinline:'playsinline',muted:'muted',class:'z24vid'}), msg=h('p',{class:'small muted',text:'Hold the page up so it fills the picture, keep it still, then snap.'});
    area.appendChild(h('div',{class:'panel',style:'align-items:center;text-align:center'},[vid,msg,h('button',{class:'btn primary wide',text:'Snap',onclick:function(){ if(!vid.videoWidth) return; var d=z24Fit(vid,vid.videoWidth,vid.videoHeight); stop(); area.innerHTML=''; onPhoto(d) }})]));
    navigator.mediaDevices.getUserMedia({video:{width:{ideal:1920},height:{ideal:1080},facingMode:'environment'},audio:false}).then(function(s){ if(!alive()){ s.getTracks().forEach(function(t){ t.stop() }); return } stream=s; vid.srcObject=s; var ch=setInterval(function(){ if(!alive()){ clearInterval(ch); stop() } },1500) },function(){ msg.textContent='The camera was not allowed. Use the phone code instead.' }) }
  box.appendChild(h('button',{class:'btn wide',text:'Send it from my phone (scan a code)',onclick:phone}));
  if(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia) box.appendChild(h('button',{class:'btn wide',text:'Use this computer\'s camera',onclick:cam}));
  box.appendChild(area); return box }


/* ===== 25 · easier day, hear-it-mark-it tone drill, mouth guide ===== */
/* ---- easier today: review only, nothing new ---- */
function z25Easy(){ return S.set.easy===dayKey() }
var fcFresh25=fcFresh; fcFresh=function(){ return z25Easy()?[]:fcFresh25() };
(function(){ var st=z12Stops; z12Stops=function(){ if(!z25Easy()) return st(); var td=zTodayDone(), due=0; try{ due=fcQueue(0).length }catch(e){}
  return [{k:'ear',t:'Nghe kỹ',en:'Sharp ears',min:3,sub:'Tones and vowels you have met',done:!!td.ear,run:function(n){ zEar10(n) }},
    {k:'fc',t:'Thẻ',en:'Cards, review only',min:5,sub:due?due+' to review, nothing new':'Nothing due',done:!!td.fc,run:function(n){ fcSession(n,15) }},
    {k:'sh',t:'Nhại lại',en:'Copy phrases you know',min:5,sub:'Everyday phrases in the real voice',done:!!td.sh,run:function(n){ var p=z7Shuffle(FC.filter(function(c){ return c.c==='p75' }).slice(0,24)).slice(0,8); z13Shadow(n,8,p.map(function(c){ return {id:c.id,vi:c.vi,en:c.en,xv:c.vi,xe:c.en} })) }},
    {k:'s',t:'Truyện',en:'Reread a story',min:7,sub:'One you have read before',done:!!td.s,run:function(n){ var a=null; try{ a=zOldChapter()||zNextChapter() }catch(e){} if(!a){ if(n) n(); return } zOpenStory(a.s,a.i,n) }}] } })();
var zRenderHome25=zRenderHome; zRenderHome=function(){ zRenderHome25(); var el=$('#z-home'), sec=el&&el.querySelector('.z12sec'); if(!sec) return;
  if(z25Easy()) sec.appendChild(h('div',{class:'z12slip z25easy',style:'transform:none'},[h('span',{class:'z12lbl',text:'Easy day'}),h('p',{style:'font-size:16px;font-family:var(--font)',text:'Review only today. Nothing new, about 20 minutes, and it counts toward your six days.'}),h('button',{class:'chip',text:'Back to a normal day',onclick:function(){ S.set.easy=''; save(); zRenderHome() }})]));
  else sec.appendChild(h('button',{class:'x z25ov',text:'Thấy quá sức? · Feeling overwhelmed? Make today easier',onclick:function(){ S.set.easy=dayKey(); save(); zRenderHome() }})) };

/* ---- where the tone mark goes ---- */
var Z25V='aăâeêioôơuưy', Z25Q='ăâêôơ';
function z25Strip(w){ return String(w).normalize('NFD').replace(/[̣́̀̉̃]/g,'').normalize('NFC') }
function z25Where(b){ var s=b.toLowerCase(), i=0; if(s.slice(0,2)==='qu') i=2; else if(s.slice(0,2)==='gi'&&s.length>2&&Z25V.indexOf(s[2])>=0) i=2; while(i<s.length&&Z25V.indexOf(s[i])<0) i++; var a=i; while(i<s.length&&Z25V.indexOf(s[i])>=0) i++; var e=i, n=e-a, fin=e<s.length, k;
  if(n<=0) return null; if(s.slice(a,e).indexOf('ươ')>=0) return {at:a+s.slice(a,e).indexOf('ươ')+1,why:'In ươ the mark goes on the ơ.'};
  for(k=a;k<e;k++) if(Z25Q.indexOf(s[k])>=0) return {at:k,why:'The mark goes on the vowel that already has a hat or a hook ('+s[k]+').'};
  if(n===1) return {at:a,why:'One vowel, so the mark sits on it.'};
  if(n===2) return fin?{at:a+1,why:'Two vowels and then a closing consonant: the mark goes on the second vowel.'}:{at:a,why:'Two vowels at the end of the word: the mark goes on the first one.'};
  return {at:a+1,why:'Three vowels: the mark goes on the middle one.'} }
function z25Put(b,m){ var w=z25Where(b); if(!w) return b; return (b.slice(0,w.at+1)+m+b.slice(w.at+1)).normalize('NFC') }
function z25Pool(){ var out=[], seen={}; FC.forEach(function(c){ var w=c.vi; if(!w||/\s/.test(w)||seen[w]) return; if(AUD.idx&&AUD.idx.clips&&!AUD.idx.clips[w]) return; var b=z25Strip(w), t=toneOf(w.toLowerCase()); if(!/^[\p{L}]+$/u.test(w)||!z25Where(b)) return; if(z25Put(b,t?MARKS[t]:'')!==w) return; seen[w]=1; out.push({w:w,b:b,t:t,en:c.en}) }); return out }
function z25Mark(onDone,n){ var body=zOpen(), tok=Z.tok, N=n||12, M=S.set.mk13||(S.set.mk13={}), pool=z25Pool(), q=z7Shuffle(pool.slice()).sort(function(a,b){ return (M[b.w]||0)-(M[a.w]||0) }).slice(0,N), i=0, right=0, hoi=3, nga=4;
  TONES.forEach(function(t,k){ if(t.k==='hỏi') hoi=k; if(t.k==='ngã') nga=k });
  function alive(){ return tok===Z.tok&&!$('#sheet').hidden } function fin(){ if(onDone) onDone(); else closeSheet() }
  body.appendChild(zTop('Nghe rồi bỏ dấu · hear it, mark it',0,onDone?null:['Sounds',function(){ closeSheet(); location.hash='van' }]));
  if(q.length<4){ zSwap(body,[h('div',{class:'panel'},[h('p',{text:'Not enough words with sound yet.'}),h('button',{class:'btn wide',text:'Done',onclick:fin})])]); return }
  function end(){ zDay('mk'); tick(); save(); zSwap(body,[h('div',{class:'panel',style:'align-items:center;text-align:center'},[h('span',{class:'lbl',text:'Round done'}),h('div',{class:'score',text:right+' / '+q.length}),h('p',{class:'muted',text:'marks you heard and placed. The ones you missed come back first.'}),h('button',{class:'btn primary wide',text:onDone?'Next part':'Done',onclick:fin}),h('button',{class:'btn wide',text:'Go again',onclick:function(){ z25Mark(onDone,N) }})])]) }
  function show(){ if(!alive()) return; if(i>=q.length) return end(); var c=q[i], out=h('div',{class:'stack'}), grid=h('div',{class:'z25grid'}), done=false, bar=$('.sess-top .bar i',body); if(bar) bar.style.width=Math.round(i/q.length*100)+'%';
    TONES.forEach(function(t,k){ var b=h('button',{class:'z25opt',onclick:function(){ if(done) return; done=true; var ok=k===c.t, near=!ok&&((k===hoi&&c.t===nga)||(k===nga&&c.t===hoi)); if(ok||near) right++; M[c.w]=ok?0:(M[c.w]||0)+1; b.classList.add(ok?'good':(near?'near':'bad')); [].forEach.call(grid.children,function(x,j){ if(j===c.t) x.classList.add('good') });
        var w=z25Where(c.b); out.appendChild(h('div',{class:'panel rf-reveal'},[h('span',{class:'lbl',text:ok?'Right':(near?'Same sound in Saigon, different spelling':'It was')}),h('div',{class:'row',style:'flex-wrap:nowrap;justify-content:center'},[fcViEl(c.w,34),zPlay(c.w)]),h('div',{class:'muted',text:c.en+' · '+TONES[c.t].k}),near?h('p',{class:'small',text:'In Saigon hỏi and ngã sound alike, so your ear cannot tell you which one to write. This word is spelled with '+TONES[c.t].k+'. It has to be learned word by word.'}):null,c.t?h('p',{class:'small muted',text:w.why}):h('p',{class:'small muted',text:'Ngang: level, no mark.'})]));
        out.appendChild(h('button',{class:'btn primary wide',text:'Next',onclick:function(){ i++; show() }})); save() }},[h('b',{text:z25Put(c.b,k?MARKS[k]:'')}),h('span',{text:t.k})]); grid.appendChild(b) });
    zSwap(body,[h('span',{class:'lbl',text:(i+1)+' / '+q.length+' · which mark did you hear?'}),h('div',{class:'panel',style:'align-items:center;text-align:center'},[h('button',{class:'play z13big','aria-label':'Hear it again',html:PLAY_ICON,onclick:function(){ zSay(c.w) }}),h('div',{class:'z25base',text:c.b}),h('span',{class:'small muted',text:'The word with no tone mark. Tap to hear it again.'})]),grid,out]); setTimeout(function(){ if(alive()) zSay(c.w) },300) }
  show() }

/* ---- mouth guide (app notes, not yet checked by a teacher) ---- */
var Z25L={open:[16,18],wide:[22,13],spread:[23,6],round:[8,8],roundopen:[12,15],relax:[15,9]};
function z25Lips(a,b){ function one(k,x){ var d=Z25L[k]; return '<ellipse cx="'+x+'" cy="24" rx="'+(d[0]+4)+'" ry="'+(d[1]+4)+'" fill="#D9605C" stroke="#1B1230" stroke-width="1.6"/><ellipse cx="'+x+'" cy="24" rx="'+d[0]+'" ry="'+d[1]+'" fill="#3A1420"/>'+(d[1]>9?'<rect x="'+(x-d[0]*.6)+'" y="'+(24-d[1])+'" width="'+(d[0]*1.2)+'" height="4" rx="2" fill="#fff"/>':'') }
  return h('div',{class:'z25lips','aria-hidden':'true',html:'<svg viewBox="0 0 '+(b?130:60)+' 48">'+one(a,30)+(b?'<path d="M62 24 h12 m-5 -5 l5 5 -5 5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>'+one(b,100):'')+'</svg>'}) }
var Z25M=[
 {k:'a',ex:'cá',s:['open'],ids:['aaa'],t:'Jaw drops, mouth wide open, tongue low and flat. A long sound.'},
 {k:'ă',ex:'ăn',s:['open'],ids:['aaa'],t:'The same mouth as a, but short and clipped. It always needs a letter after it.'},
 {k:'â',ex:'sân',s:['relax'],ids:['aaa'],t:'A short, relaxed “uh”. Jaw only half open. Think of ơ said quickly.'},
 {k:'e',ex:'xe',s:['wide'],ids:['eei'],t:'An open “eh”, like in “bed”. Jaw fairly low, lips pulled wide.'},
 {k:'ê',ex:'tên',s:['spread'],ids:['eei'],t:'Tighter than e, like the start of “day”, but hold it still. Do not slide to “ee”.'},
 {k:'i · y',ex:'đi',s:['spread'],ids:['eei'],t:'Lips wide in a smile, tongue high and forward: “ee”.'},
 {k:'o',ex:'có',s:['roundopen'],ids:['ooo'],t:'An open “aw”, like in “law”. Lips round, jaw drops.'},
 {k:'ô',ex:'cô',s:['round'],ids:['ooo'],t:'A closed “oh”. Lips round and pushed forward. Keep it still, no slide to “oo”.'},
 {k:'ơ',ex:'phở',s:['relax'],ids:['ooo'],t:'“Uh” with relaxed lips, not rounded. It is ô with the lips let go.'},
 {k:'u',ex:'bún',s:['round'],ids:['u','ua'],t:'“oo” with small, tight, round lips. Tongue pulled back.'},
 {k:'ư',ex:'thư',s:['spread'],ids:['u','uo'],t:'Say “oo”, keep your tongue exactly where it is, and pull your lips into a smile. The sound stays at the back of the mouth; only the lips change.'},
 {k:'iê · ia',ex:'bia',s:['spread','relax'],ids:['ie','uye'],t:'Start on a clear i with a smile, then let the mouth relax open toward “uh”. One smooth slide. Spelled ia at the end of a word, iê when a letter follows.'},
 {k:'ươ · ưa',ex:'mưa',s:['spread','relax'],ids:['uo'],t:'Start on ư (smile, tongue back), then relax open toward ơ. Spelled ưa at the end of a word, ươ when a letter follows.'},
 {k:'uô · ua',ex:'mua',s:['round','relax'],ids:['ua'],t:'Start on u with round lips, then relax them open toward “uh”. Spelled ua at the end of a word, uô when a letter follows.'},
 {k:'ai · ay · ây',ex:'hai',s:['open','spread'],ids:['ai'],t:'ai: a long a, then slide up to i. ay: a short a and a quick slide. ây: start from “uh” and slide up quickly.'},
 {k:'ao · au · âu',ex:'sao',s:['open','round'],ids:['ao'],t:'ao: a long a that closes to o, lips round at the end. au: a short a, quick. âu: start from “uh”, lips round quickly.'},
 {k:'oi · ôi · ơi · ui · ưi',ex:'tôi',s:['round','spread'],ids:['oi'],t:'Say the first vowel fully, then slide the tongue up to i. Lips start round for oi, ôi, ui and unrounded for ơi, ưi.'},
 {k:'Âm cuối · endings',ex:'học',s:['roundopen','round'],ids:['end'],t:'Final p, t, c are stopped, not released: close and hold, no puff of air. After o, ô, u, a final ng or c ends with the lips closed (ông, học). In Saigon a final n usually sounds like ng, and a final t like c.'},
 {k:'Dấu · tones',ex:'mả',s:['relax'],ids:['tone'],t:'Ngang: level and fairly high. Sắc: rises. Huyền: low and falling, relaxed. Hỏi and ngã in Saigon: dip, then rise, the same sound. Nặng: low and short; in Saigon it dips and lifts a little at the end, with no hard stop.'}];
function z25Entry(m){ return h('div',{class:'z25m'},[z25Lips(m.s[0],m.s[1]),h('div',{style:'flex:1;min-width:0'},[h('div',{class:'row',style:'flex-wrap:nowrap;gap:8px'},[h('b',{class:'z25k',text:m.k}),zPlay(m.ex),h('span',{class:'small muted',text:m.ex})]),h('div',{class:'small',text:m.t})])]) }
function z25Notes(){ var ta=h('textarea',{rows:'3',placeholder:'What your teacher tells you about your mouth, tongue or lips. It saves as you type.'}); ta.value=S.set.mn13||''; var t=null; ta.addEventListener('input',function(){ clearTimeout(t); t=setTimeout(function(){ S.set.mn13=ta.value.slice(0,3000); save() },600) }); return h('div',{class:'panel'},[h('span',{class:'lbl',text:'Ghi chú của tôi · my notes from class'}),ta]) }
function z25Mouth(){ var body=zOpen(); body.appendChild(zTop('Miệng · mouth guide',null,['Sounds',function(){ closeSheet(); location.hash='van' }]));
  var list=h('div',{class:'panel'},[h('span',{class:'lbl',text:'Shape of the lips, front view'})]); Z25M.forEach(function(m){ list.appendChild(z25Entry(m)) });
  zSwap(body,[h('h1',{text:'How to shape your mouth'}),h('p',{class:'muted',text:'Watch a Vietnamese speaker\'s lips whenever you can, and use a mirror or your phone camera on yourself. These notes were written for the app and are waiting for your teacher\'s check.'}),z25Notes(),list]) }
var vanOpen25=vanOpen; vanOpen=function(g,onDone){ vanOpen25(g,onDone); try{ var top=$('#sheet-body').firstChild, es=Z25M.filter(function(m){ return m.ids.indexOf(g.id)>=0 }); if(top&&es.length){ var d=h('details',{class:'z25d'},[h('summary',{text:'Miệng · how to shape your mouth'})]); es.forEach(function(m){ d.appendChild(z25Entry(m)) }); if(S.set.mn13) d.appendChild(h('p',{class:'small muted',text:'My notes: '+S.set.mn13})); top.appendChild(d) } }catch(e){} };
var vanRender25=vanRender; vanRender=function(){ vanRender25(); var el=$('#z-van'); if(!el) return; el.insertBefore(h('div',{class:'panel'},[z12Head('Luyện thêm','Drill it in'),h('div',{class:'setgrid'},[
  h('button',{class:'settile gt3',onclick:function(){ z25Mark() }},[h('b',{text:'Nghe rồi bỏ dấu · Hear it, mark it'}),h('span',{class:'small muted',text:'Hear a word, choose the tone mark, see where it goes'})]),
  h('button',{class:'settile gt0',onclick:function(){ z25Mouth() }},[h('b',{text:'Miệng · Mouth guide'}),h('span',{class:'small muted',text:'Lip shapes for every vowel and pair, plus your own notes'})])])]),el.firstChild) };
(function(){ var st=z12Stops; z12Stops=function(){ var a=st(); if(z25Easy()) return a; var m=z12Mins(), td=zTodayDone(); if(m===60||m===90){ var at=1; a.forEach(function(s,i){ if(s.k==='van') at=i+1 }); a.splice(at,0,{k:'mk',t:'Bỏ dấu',en:'Hear it, mark it',min:3,sub:'Hear a word, choose its tone mark',done:!!td.mk,run:function(n){ z25Mark(n,10) }}) } return a } })();


/* ===== 26 · starting from zero: a 14-step guided path with the teacher (data/beginner.json) ===== */
var Z26=null;
try{ fetch('data/beginner.json').then(function(r){ return r.ok?r.json():null }).then(function(j){ if(!j) return; Z26=j; try{ if($('#sheet').hidden) zRenderHome() }catch(e){} }).catch(function(){}) }catch(e){}
function z26Ask(){ var r=h('div',{class:'stack'}), opts=[['zero','Never · I am starting from zero','A guided path: tones, sounds, first words, step by step with your teacher.'],['some','A little','The full app, set to short days and fewer new words.'],['more','A few months or more','The full app as it is.']];
  opts.forEach(function(o){ r.appendChild(h('button',{class:'z26opt','aria-pressed':String(S.set.lvl0===o[0]),onclick:function(){ S.set.lvl0=o[0]; if(o[0]==='zero'){ var z=z26St(); z.fin=0 } if(o[0]==='some'){ if(!S.set.mins) S.set.mins=30; S.set.fcn=10 } save(); [].forEach.call(r.children,function(x,i){ x.setAttribute('aria-pressed',String(opts[i][0]===o[0])) }); var m=$('#z26need'); if(m) m.hidden=true; try{ if($('#sheet').hidden) zRenderHome() }catch(e){} }},[h('b',{text:o[1]}),h('span',{class:'small muted',text:o[2]})])) });
  return h('div',{class:'panel'},[h('span',{class:'lbl',text:'Have you studied Vietnamese before?'}),r,h('p',{class:'z7status bad',id:'z26need',hidden:true,text:'Pick one so the app starts at the right place.'})]) }
function z26St(){ var z=S.set.z0; if(!z||typeof z!=='object'||Array.isArray(z)) z=S.set.z0={s:0,d:{}}; if(!z.d) z.d={}; if(typeof z.s!=='number') z.s=0; return z }
function z26On(){ return S.set.lvl0==='zero'&&!!Z26&&!z26St().fin }
function z26Pool(upto){ var out=[], seen={}; for(var i=0;i<=upto&&i<Z26.steps.length;i++) Z26.steps[i].stops.forEach(function(sp){ (sp.items||[]).forEach(function(it){ if(!seen[it[0]]){ seen[it[0]]=1; out.push(it) } }) }); return out }
function z26Done(si,ki){ var z=z26St(), sp=Z26.steps[si].stops[ki]; if(sp.type==='check') return (S.set.chk13||[]).length>0; return !!z.d[si+':'+ki] }
function z26Quiz(items,n,onDone,label){ var body=zOpen(), tok=Z.tok, q=z7Shuffle(items.slice()).slice(0,n), i=0, right=0; function alive(){ return tok===Z.tok&&!$('#sheet').hidden } function fin(){ if(onDone) onDone(); else closeSheet() }
  body.appendChild(zTop(label||'Ôn lại · quick review',0,null));
  if(items.length<3){ fin(); return }
  function end(){ tick(); save(); zSwap(body,[h('div',{class:'panel',style:'align-items:center;text-align:center'},[h('span',{class:'lbl',text:'Done'}),h('div',{class:'score',text:right+' / '+z115N(q)}),h('p',{class:'muted',text:right>=z115N(q)*.7?'You know these. On you go.':'Not there yet, and that is normal. They come back in the next review.'}),h('button',{class:'btn primary wide',text:'Next',onclick:fin})])]) }
  function show(){ if(!alive()) return; if(i>=q.length) return end(); var c=q[i], opts=[c], tries=0, done=false, out=h('div',{class:'stack'}), bar=$('.sess-top .bar i',body); if(bar) bar.style.width=Math.round(i/q.length*100)+'%';
    while(opts.length<3&&tries++<60){ var o=items[Math.floor(Math.random()*items.length)]; if(!opts.some(function(x){ return x[1]===o[1] })) opts.push(o) } opts.sort(function(){ return Math.random()-.5 }); var at=Math.floor(Math.random()*opts.length), ci=opts.indexOf(c); opts[ci]=opts[at]; opts[at]=c;
    var list=h('div',{class:'stack'}); opts.forEach(function(o){ var b=h('button',{class:'btn wide z13opt',text:o[1],onclick:function(){ if(done) return; done=true; var ok=o===c; right+=z115Again(ok,q,i); b.classList.add(ok?'good':'bad'); if(!ok) [].forEach.call(list.children,function(x,k){ if(opts[k]===c) x.classList.add('good') }); out.appendChild(h('div',{class:'panel rf-reveal'},[h('div',{class:'row',style:'flex-wrap:nowrap;justify-content:center'},[zVi(c[0],24),zPlay(c[0])]),h('div',{class:'small muted',text:c[1]})])); out.appendChild(h('button',{class:'btn primary wide',text:'Next',onclick:function(){ i++; show() }})) }}); list.appendChild(b) });
    zSwap(body,[h('span',{class:'lbl',text:z115Lab(i,q)+' · what does it mean?'}),h('div',{class:'panel',style:'align-items:center'},[h('button',{class:'play z13big','aria-label':'Hear it again',html:PLAY_ICON,onclick:function(){ zSay(c[0]) }}),h('span',{class:'small muted',text:'Tap to hear it again'})]),list,out]); setTimeout(function(){ if(alive()) zSay(c[0]) },300) }
  show() }
function z26Learn(items,onDone,title){ var body=zOpen(), tok=Z.tok, i=0; function alive(){ return tok===Z.tok&&!$('#sheet').hidden }
  body.appendChild(zTop(title||'Từ mới · new words',0,null));
  function show(){ if(!alive()) return; if(i>=items.length){ z26Quiz(items,Math.min(8,items.length),onDone,'Kiểm tra · check'); return } var c=items[i], bar=$('.sess-top .bar i',body); if(bar) bar.style.width=Math.round(i/items.length*100)+'%';
    zSwap(body,[h('span',{class:'lbl',text:(i+1)+' / '+items.length+' · listen, then say it out loud twice'}),h('div',{class:'panel fcard wcard',style:'align-items:center;text-align:center'},[z12Pic(c[0],'sm'),h('div',{class:'row',style:'flex-wrap:nowrap;justify-content:center'},[fcViEl(c[0],c[0].length>14?26:40),zPlay(c[0])]),h('div',{class:'z26en',text:c[1]})]),
      h('button',{class:'btn primary wide',text:'I said it · next',onclick:function(){ i++; show() }}),i>0?h('button',{class:'btn wide',text:'‹ Back',onclick:function(){ i--; show() }}):null]);
    setTimeout(function(){ if(!alive()) return; zSay(c[0],{onend:function(){ setTimeout(function(){ if(alive()&&items[i]===c) zSay(c[0]) },900) }}) },300) }
  show() }
function z26Explain(id,onDone){ var body=zOpen(), tok=Z.tok, i=0, pages=[]; function fin(){ if(onDone) onDone(); else closeSheet() }
  if(id==='how') pages=Z26.how.map(function(p){ return {h:p[0],t:p[1],w:p[2]||[]} });
  else if(id==='tones') pages=[{h:'The six tones',t:'Tap each one. Listen to the shape of the voice, not the word. Then say it.',rows:Z26.tones},{h:'A note on Saigon',t:'In the south, hỏi and ngã sound the same. So your ear hears five shapes, but writing has six marks. That is normal, and the app will remind you.',w:[]}];
  else if(id==='you') pages=[{h:'No single word for “you”',t:'You choose a family word by the other person’s age compared with yours. Getting this right is how you sound polite.',rows:Z26.you},{h:'It goes both ways',t:'If you call someone anh or chị, you can call yourself em. If you are older, they call you anh or chị and themselves em. When unsure, tôi for yourself is always fine.',w:[]}];
  else pages=Z26.num.map(function(p){ return {h:p[0],t:p[1],w:[]} });
  body.appendChild(zTop('Đọc trước · read this first',0,null));
  function show(){ var p=pages[i], bar=$('.sess-top .bar i',body), kids=[h('span',{class:'lbl',text:(i+1)+' / '+pages.length}),h('h1',{text:p.h}),h('p',{class:'z26p',text:p.t})]; if(bar) bar.style.width=Math.round(i/pages.length*100)+'%'; try{ var g43=z43For(p.h); if(g43) kids.push(g43) }catch(e){}
    if(p.w&&p.w.length){ var g=h('div',{class:'z25grid'}); p.w.forEach(function(w){ g.appendChild(h('button',{class:'z25opt',onclick:function(){ zSay(w[0]) }},[h('b',{text:w[0]}),h('span',{text:w[1]})])) }); kids.push(g) }
    if(p.rows){ var l=h('div',{class:'panel'}); p.rows.forEach(function(r){ l.appendChild(h('div',{class:'z25m'},[h('div',{style:'flex:1;min-width:0'},[h('div',{class:'row',style:'flex-wrap:nowrap;gap:8px'},[h('b',{class:'z25k',text:r[0]}),zPlay(r[0]),h('span',{class:'small',text:r[1]})]),h('div',{class:'small muted',text:r[2]})])])) }); kids.push(l) }
    kids.push(h('button',{class:'btn primary wide',text:i<pages.length-1?'Next':'Got it',onclick:function(){ if(i<pages.length-1){ i++; show() } else fin() }})); if(i>0) kids.push(h('button',{class:'btn wide',text:'‹ Back',onclick:function(){ i--; show() }}));
    zSwap(body,kids) }
  show() }
function z26Run(si,ki){ var z=z26St(), st=Z26.steps[si], sp=st.stops[ki]; function done(){ z.d[si+':'+ki]=1; tick(); save(); z26Next(si) } function mark(){ z.d[si+':'+ki]=1; save() }
  var learned=[]; st.stops.forEach(function(x){ (x.items||[]).forEach(function(it){ learned.push(it) }) });
  try{
    if(sp.type==='explain') z26Explain(sp.id,done);
    else if(sp.type==='learn') z26Learn(sp.items,done,sp.t+' · '+sp.en);
    else if(sp.type==='copy') z13Shadow(done,8,learned.slice(-8).map(function(it,k){ return {id:'z'+k,vi:it[0],en:it[1],xv:it[0],xe:it[1]} }));
    else if(sp.type==='ear') zEar10(done);
    else if(sp.type==='tone') z26Tone(done);
    else if(sp.type==='van'){ var g=C7.van.filter(function(x){ return x.id===sp.id })[0]; if(g) vanOpen(g,done); else done() }
    else if(sp.type==='mark') z25Mark(done,8);
    else if(sp.type==='mouth'){ mark(); z25Mouth() }
    else if(sp.type==='me'){ mark(); zOpenMe(['Back',function(){ closeSheet(); zRenderHome() }]) }
    else if(sp.type==='sit'){ mark(); var s8=Z18.s.filter(function(x){ return x.id===sp.id })[0]; if(s8) z18Open(s8); else z26Next(si) }
    else if(sp.type==='scene'){ var sc=C6.scenes.filter(function(x){ return x.id===sp.id })[0]; if(sc) zOpenScene(sc,done); else done() }
    else if(sp.type==='story'){ var a=zNextChapter()||zOldChapter(); if(a) zOpenStory(a.s,a.i,done); else done() }
    else if(sp.type==='check') z13Check();
    else if(sp.type==='review') z26Quiz(z26Pool(si),8,done);
    else done();
  }catch(e){ done() } }
function z26Next(si){ var st=Z26.steps[si], k=-1; for(var i=0;i<st.stops.length;i++) if(!z26Done(si,i)){ k=i; break } if(k>=0) return z26Run(si,k); z26StepDone(si) }
function z26StepDone(si){ var z=z26St(), st=Z26.steps[si], last=si>=Z26.steps.length-1, body=zOpen(); body.appendChild(zTop('Bước đầu · starting from zero',1,null));
  body.appendChild(h('div',{class:'panel',style:'align-items:center;text-align:center'},[h('span',{class:'lbl',text:'Step '+(si+1)+' of '+Z26.steps.length+' done'}),h('h1',{text:last?'You are no longer starting from zero.':'Xong bước '+(si+1)+'. Giỏi lắm!'}),h('p',{class:'muted',text:last?'The full app is open now: pick how long you have each day, and it lays out the day. Start with 30 minutes.':'One step a day is the right pace. Come back tomorrow, or carry on if you still have energy.'})]));
  body.appendChild(h('div',{class:'z12slip',style:'transform:none'},[h('span',{class:'z12lbl',text:'Với thầy cô · with your teacher'}),h('p',{style:'font-size:16px;font-family:var(--font)',text:st.teach})]));
  body.appendChild(h('button',{class:'btn primary wide',text:last?'Open the full app':'Go on to step '+(si+2),onclick:function(){ if(last){ z.fin=1; S.set.lvl0='some'; if(!S.set.mins||S.set.mins>30) S.set.mins=30; save(); closeSheet(); zRenderHome() } else { z.s=si+1; save(); z26Next(z.s) } }}));
  if(!last) body.appendChild(h('button',{class:'btn wide',text:'That is enough for today',onclick:function(){ z.s=si+1; save(); closeSheet(); zRenderHome() }})) }
function z26Card(){ var z=z26St(), si=Math.min(z.s,Z26.steps.length-1), st=Z26.steps[si], list=h('ol',{class:'z12route'}), cur=false, left=0, dots=h('div',{class:'z26dots',role:'img','aria-label':'Step '+(si+1)+' of '+Z26.steps.length});
  Z26.steps.forEach(function(x,k){ dots.appendChild(h('i',{class:k<si?'on':(k===si?'now':'')})) });
  st.stops.forEach(function(sp,k){ var d=z26Done(si,k), isCur=!d&&!cur; if(isCur) cur=true; if(!d) left++; list.appendChild(h('li',{class:'z12stop'+(d?' done':'')+(isCur?' cur':'')},[h('span',{class:'z12dot','aria-hidden':'true',text:d?'✓':''}),h('button',{class:'z12stopb',onclick:function(){ z26Run(si,k) }},[h('span',{class:'z12st'},[h('b',{text:sp.t}),h('span',{class:'z12en',text:sp.en})])]),h('span',{class:'z12min',text:(sp.min||5)+'′'})])) });
  var box=h('div',{class:'panel z12plan z26card',id:'z26'},[h('span',{class:'lbl',text:'Bước đầu · starting from zero · step '+(si+1)+' of '+Z26.steps.length}),dots,h('h2',{text:st.vi}),h('p',{class:'z12en',style:'font-size:15px',text:st.en+'. '+st.why}),list,
    h('button',{class:'btn primary wide',id:'z26-start',text:left?(left<st.stops.length?'Tiếp tục · continue':'Bắt đầu · start'):'Xong bước này · finish this step',onclick:function(){ z26Next(si) }}),
    h('div',{class:'z12slip',style:'transform:none'},[h('span',{class:'z12lbl',text:'Với thầy cô · with your teacher'}),h('p',{style:'font-size:16px;font-family:var(--font)',text:st.teach})]),
    h('div',{class:'row between'},[si>0?h('button',{class:'x z25ov',text:'‹ Go back a step',onclick:function(){ z.s=si-1; save(); zRenderHome() }}):h('span'),h('button',{class:'x z25ov',text:'I know this · skip the step',onclick:function(){ if(si>=Z26.steps.length-1) return; z.s=si+1; save(); zRenderHome() }})])]);
  return box }
var zRenderHome26=zRenderHome; zRenderHome=function(){ zRenderHome26(); if(!z26On()) return; var el=$('#z-home'); if(!el) return; ['.z12sec','#z-plan','#z18-sit','#z13-ms','.z13nudge'].forEach(function(q){ [].forEach.call(el.querySelectorAll(q),function(x){ if(!x.closest('#z26')) x.style.display='none' }) });
  el.insertBefore(z26Card(),el.firstChild); el.appendChild(h('button',{class:'x z25ov',text:'Not a beginner? Open the full app instead',onclick:function(){ S.set.lvl0='some'; save(); zRenderHome() }})) };
var zToday26=zToday; zToday=function(){ if(z26On()){ var z=z26St(); return z26Next(Math.min(z.s,Z26.steps.length-1)) } zToday26() };
var openSettings26=openSettings; openSettings=function(){ openSettings26(); try{ var b=$('#sheet-body'); if(b&&!b.querySelector('.z26set')){ var p=z26Ask(); p.classList.add('z26set'); p.firstChild.textContent='My level'; b.insertBefore(p,b.children[1]||null) } }catch(e){} };

function z26Tone(onDone){ var body=zOpen(), tok=Z.tok, N=12, n=0, right=0, W=['ma','má','mà','mả','mã','mạ','ba','bá','bà','bả','bã','bạ','la','lá','là','lả','lã','lạ','ca','cá','cà','cả','cạ','ta','tá','tà','tả','tạ'], last='';
  var O=[[0,'a','ngang · level'],[2,'á','sắc · rising'],[1,'à','huyền · falling'],[3,'ả / ã','hỏi, ngã · dipping'],[5,'ạ','nặng · low, short']];
  function alive(){ return tok===Z.tok&&!$('#sheet').hidden } function fin(){ if(onDone) onDone(); else closeSheet() }
  body.appendChild(zTop('Nghe thanh · which tone?',0,null));
  function show(){ if(!alive()) return; if(n>=N){ tick(); save(); zSwap(body,[h('div',{class:'panel',style:'align-items:center;text-align:center'},[h('span',{class:'lbl',text:'Done'}),h('div',{class:'score',text:right+' / '+N}),h('p',{class:'muted',text:right>=9?'Your ear is tuning in. This drill comes back, and it gets easier.':'Normal for a first try. Tell your teacher which ones you mixed up; this is exactly what class is for.'}),h('button',{class:'btn primary wide',text:'Next',onclick:fin})])]); return }
    var w; do{ w=W[Math.floor(Math.random()*W.length)] }while(w===last); last=w; var t=toneOf(w); if(t===4) t=3; var done=false, out=h('div',{class:'stack'}), g=h('div',{class:'z25grid'}), bar=$('.sess-top .bar i',body); if(bar) bar.style.width=Math.round(n/N*100)+'%';
    O.forEach(function(o){ var b=h('button',{class:'z25opt',onclick:function(){ if(done) return; done=true; var ok=o[0]===t; if(ok) right++; b.classList.add(ok?'good':'bad'); if(!ok) [].forEach.call(g.children,function(x,k){ if(O[k][0]===t) x.classList.add('good') });
        out.appendChild(h('div',{class:'panel rf-reveal',style:'align-items:center'},[h('div',{class:'row',style:'flex-wrap:nowrap;justify-content:center'},[zVi(w,32),zPlay(w)]),h('div',{class:'small muted',text:ok?'Yes. Say it once yourself.':'Listen again, then say it once yourself.'})])); out.appendChild(h('button',{class:'btn primary wide',text:'Next',onclick:function(){ n++; show() }})) }},[h('b',{text:o[1]}),h('span',{text:o[2]})]); g.appendChild(b) });
    zSwap(body,[h('span',{class:'lbl',text:(n+1)+' / '+N+' · listen to the shape of the voice'}),h('div',{class:'panel',style:'align-items:center'},[h('button',{class:'play z13big','aria-label':'Hear it again',html:PLAY_ICON,onclick:function(){ zSay(w) }}),h('span',{class:'small muted',text:'Tap to hear it again'})]),g,out]); setTimeout(function(){ if(alive()) zSay(w) },300) }
  show() }


/* ===== 27 · core course: grammar units that roll out the most common words, in order (data/core.json) ===== */
var Z27=null, Z27C=null;
function z27St(){ var k=S.set.k27; if(!k||typeof k!=='object'||Array.isArray(k)) k=S.set.k27={d:{}}; if(!k.d||typeof k.d!=='object') k.d={}; return k }
function z27A1(){ var n=0; Z27.units.forEach(function(u){ if(u.lv==='A1') n++ }); return n }
function z27A1Done(){ var k=z27St(); return Z27.units.every(function(u){ return u.lv!=='A1'||k.d[u.id] }) }
function z27N(){ var t=z27St().t||'', a1=z27A1(), a2=z27Lv('A2'); if(t==='B1') return Z27.units.length; if(t==='A1') return a1; if(t==='A2') return z27LvDone('A2')?Z27.units.length:a1+a2; if(!z27A1Done()) return a1; return z27LvDone('A2')?Z27.units.length:a1+a2 }
function z27Lv(lv){ var n=0; Z27.units.forEach(function(u){ if(u.lv===lv) n++ }); return n }
function z27LvDone(lv){ var k=z27St(); return Z27.units.every(function(u){ return u.lv!==lv||k.d[u.id] }) }
function z27Idx(){ var k=z27St(); for(var i=0;i<Z27.units.length;i++) if(!k.d[Z27.units[i].id]) return i; return Z27.units.length }
function z27Cat(u){ return 'k'+u.id.slice(1) }
function z27Clean(w){ return String(w).toLowerCase().replace(/[.,!?…:;“”"]/g,'') }
function z27Apply(){ if(!Z27||!C7||!FC.length) return; var own={}; Z27.sent=[]; Z27.keys=[];
  Z27.units.forEach(function(u,ui){ var cat=z27Cat(u), o=Z27C&&Z27C.u&&Z27C.u[u.id]; if(!u.o0) u.o0={how:u.how,ex:u.ex,w:u.w,teach:u.teach};
    if(!u.o0.street) u.o0.street=u.street||[]; u.street=(o&&o.street)||u.o0.street; u.how=(o&&o.how)||u.o0.how; u.ex=(o&&o.ex)||u.o0.ex; u.teach=(o&&o.teach)||u.o0.teach; u.w=(o&&o.w&&o.w.length===u.o0.w.length)?o.w:u.o0.w;
    C7.cats[cat]=['Nền tảng '+(ui+1),u.lv+' · '+u.en,''];
    u.w.forEach(function(w,wi){ var id=cat+'_'+(wi+1), c=FCBY[id]; if(!c){ c={id:id,c:cat,e:'',k27:ui}; FC.push(c); FCBY[id]=c } c.vi=w[0]; c.en=w[1]; c.xv=w[2]||w[0]; c.xe=w[3]||w[1]; delete c.xv0; own[w[0].toLowerCase()]=1 });
    u.ex.forEach(function(e){ Z27.sent.push([e[0],e[1],ui]) }); u.w.forEach(function(w){ if(w[2]) Z27.sent.push([w[2],w[3],ui]) });
    u.key.forEach(function(k){ if(Z27.keys.indexOf(k)<0) Z27.keys.push(k) }) });
  for(var i=FC.length-1;i>=0;i--){ var c=FC[i]; if(c.k27==null&&own[String(c.vi).toLowerCase()]&&['p75','say','pat','mine','tw'].indexOf(c.c)<0&&!z13Started(c)){ FC.splice(i,1); delete FCBY[c.id] } }
  Z27.on=1; Z27.rd=''; Z13.lvT=0; z27Rot() }
/* a card's example sentence changes from day to day, drawn from the units already finished, so common words keep coming back in new sentences */
function z27Rot(){ if(!Z27||!Z27.on) return; var open=z27Idx(), day=Math.floor(Date.now()/864e5), tag=day+':'+open; if(Z27.rd===tag) return; Z27.rd=tag;
  var pool=Z27.sent.filter(function(s){ return s[2]<open }), toks=pool.map(function(s){ return ' '+z27Clean(s[0]).replace(/\s+/g,' ').trim()+' ' });
  FC.forEach(function(c,ci){ if(!c.xv||['p75','say','pat'].indexOf(c.c)>=0) return; if(c.xv0==null){ c.xv0=c.xv; c.xe0=c.xe } var w=' '+z27Clean(c.vi)+' ', alt=[[c.xv0,c.xe0]];
    if(c.k27==null||c.k27<open) for(var i=0;i<pool.length&&alt.length<6;i++) if(toks[i].indexOf(w)>=0&&pool[i][0]!==c.xv0) alt.push(pool[i]);
    var p=alt[(day+ci)%alt.length]; c.xv=p[0]; c.xe=p[1] }) }
var fcOn27=fcOn; fcOn=function(c){ if(c.k27!=null&&Z27){ if(S.set.fcoff[c.c]) return false; var u=Z27.units[c.k27]; return !!(u&&z27St().d[u.id])||z13Started(c) } return fcOn27(c) };
var fcFresh27=fcFresh; fcFresh=function(){ var a=fcFresh27(), d=[], k=[], r=[]; a.forEach(function(x){ var c=FCBY[x.split('|')[0]]; (c&&c.c==='dq'?d:(c&&c.k27!=null?k:r)).push(x) }); return d.concat(k,r) };
var z7init27=z7init; z7init=function(){ z7init27(); try{ z27Apply() }catch(e){} };
var z13Words27=z13Words; z13Words=function(){ z13Words27(); try{ z27Apply() }catch(e){} };
var z13Teach27=z13Teach; z13Teach=function(){ z13Teach27(); try{ if(Z27&&Z27.on){ FC.forEach(function(c){ delete c.xv0 }); Z27.rd=''; z27Rot() } }catch(e){} };
try{ fetch('data/core.json').then(function(r){ return r.ok?r.json():null }).then(function(j){ if(!j||!j.units) return; Z27=j; z27Apply(); try{ fcRender(); if($('#sheet').hidden) zRenderHome() }catch(e){}
  fetch('/api/core').then(function(r){ return r.ok?r.json():null }).then(function(o){ if(o&&o.u&&Object.keys(o.u).length){ Z27C=o; z27Apply() } }).catch(function(){}) }).catch(function(){}) }catch(e){}
function z27Top(){ if(!Z27||!Z27.top) return null; var set={}, n=0; Z27.top.forEach(function(w){ set[w]=1 }); var got={}; FC.forEach(function(c){ var v=String(c.vi).toLowerCase(); if(set[v]&&!got[v]&&z13Started(c)){ got[v]=1; n++ } }); return {n:n,of:Z27.top.length,top:Z27.topn||1000} }
function z27Snd(){ var z=S.set.z0; return !!z27St().snd||(z&&z.fin)||vanDoneCount()>=8 }
function z27Gram(u,ui,next){ var body=zOpen(); body.appendChild(zTop('Nền tảng · core course · '+u.lv+' · unit '+(ui+1),0,null));
  var ex=h('div',{class:'panel z27exs'}); u.ex.forEach(function(e){ ex.appendChild(h('div',{class:'z27ex'},[h('div',{style:'flex:1;min-width:0'},[zVi(e[0],20),h('div',{class:'small muted',text:e[1]})]),zPlay(e[0])])) });
  var how=h('div',{class:'z27how'}); u.how.forEach(function(t){ how.appendChild(h('p',{text:t})) });
  zSwap(body,[h('span',{class:'lbl',text:'How it works'}),h('h1',{class:'z27pat',text:u.vi}),h('p',{class:'z12en',style:'font-size:16px',text:u.en}),how,h('span',{class:'lbl',text:'Listen, then say each one out loud'}),ex,h('button',{class:'btn primary wide',id:'z27-go',text:'Next · the '+z39Must(u).length+' words',onclick:next})]) }
function z27Order(list,next,score){ var body=zOpen(), tok=Z.tok, i=0; function alive(){ return tok===Z.tok&&!$('#sheet').hidden } body.appendChild(zTop('Xếp câu · put it in order',0,null));
  function show(){ if(!alive()) return; if(i>=list.length) return next(); var s=list[i], raw=s[0].split(/\s+/).filter(function(w){ return z27Clean(w) }), want=raw.map(z27Clean), pool=z7Shuffle(raw.map(function(w,k){ return {w:want[k],t:w.replace(/[.,!?…:;“”"]/g,''),k:k} })), got=[], done=false, line=h('div',{class:'z27line'}), tray=h('div',{class:'z27tray'}), out=h('div',{class:'stack'}), bar=$('.sess-top .bar i',body); if(bar) bar.style.width=Math.round(i/list.length*100)+'%';
    if(want.length>1&&pool.map(function(p){ return p.w }).join(' ')===want.join(' ')) pool.reverse();
    function draw(){ line.innerHTML=''; tray.innerHTML=''; got.forEach(function(p,gi){ line.appendChild(h('button',{class:'z27tile on',text:p.t,onclick:function(){ if(done) return; got.splice(gi,1); draw() }})) }); if(!got.length) line.appendChild(h('span',{class:'small muted',text:'Tap the words in the right order'}));
      pool.forEach(function(p){ if(got.indexOf(p)>=0) return; tray.appendChild(h('button',{class:'z27tile',text:p.t,onclick:function(){ if(done) return; got.push(p); draw(); if(got.length===want.length) check(); else z115Last(got,pool,want,function(q){ if(done||got.length!==want.length-1) return; got.push(q); draw(); check() }) }})) }) }
    function check(){ done=true; var ok=got.map(function(p){ return p.w }).join(' ')===want.join(' '); if(i<z115N(list)){ if(ok) score.o++; score.on++ } z115Again(ok,list,i); line.classList.add(ok?'good':'bad');
      out.appendChild(h('div',{class:'panel rf-reveal'},[h('span',{class:'lbl',text:ok?'Right':'It goes like this'}),h('div',{class:'row',style:'flex-wrap:nowrap;justify-content:center'},[zVi(s[0],22),zPlay(s[0])])])); out.appendChild(h('button',{class:'btn primary wide',text:'Next',onclick:function(){ i++; show() }})); zSay(s[0]) }
    zSwap(body,[h('span',{class:'lbl',text:z115Lab(i,list)+' · build the sentence'}),h('div',{class:'panel',style:'align-items:center;text-align:center'},[h('div',{class:'z26en',text:s[1]})]),line,tray,out]); draw() }
  show() }
function z27Gap(list,next,score){ var body=zOpen(), tok=Z.tok, i=0; function alive(){ return tok===Z.tok&&!$('#sheet').hidden } body.appendChild(zTop('Điền từ · which word fits?',0,null));
  function show(){ if(!alive()) return; if(i>=list.length) return next(); var g=list[i], done=false, out=h('div',{class:'stack'}), grid=h('div',{class:'z25grid'}), opts=[g.k], tries=0, bar=$('.sess-top .bar i',body); if(bar) bar.style.width=Math.round(i/list.length*100)+'%';
    var ks=list.keys&&list.keys.length>3?list.keys:Z27.keys; while(opts.length<3&&tries++<80){ var o=ks[Math.floor(Math.random()*ks.length)]; if(opts.indexOf(o)<0&&(' '+z27Clean(g.s[0])+' ').indexOf(' '+o+' ')<0) opts.push(o) } z7Shuffle(opts);
    opts.forEach(function(o){ var b=h('button',{class:'z25opt',onclick:function(){ if(done) return; done=true; var ok=o===g.k; if(i<z115N(list)){ if(ok) score.g++; score.gn++ } z115Again(ok,list,i); b.classList.add(ok?'good':'bad'); if(!ok) [].forEach.call(grid.children,function(x,k){ if(opts[k]===g.k) x.classList.add('good') });
        out.appendChild(h('div',{class:'panel rf-reveal'},[h('div',{class:'row',style:'flex-wrap:nowrap;justify-content:center'},[zVi(g.s[0],22),zPlay(g.s[0])]),h('div',{class:'small muted',text:g.s[1]})])); out.appendChild(h('button',{class:'btn primary wide',text:'Next',onclick:function(){ i++; show() }})); zSay(g.s[0]) }},[h('b',{text:o})]); grid.appendChild(b) });
    zSwap(body,[h('span',{class:'lbl',text:z115Lab(i,list)+' · pick the missing word'}),h('div',{class:'panel',style:'align-items:center;text-align:center'},[h('div',{class:'vi z27gap',text:g.t}),h('div',{class:'z26en',text:g.s[1]})]),grid,out]) }
  show() }
function z27Say(list,next,score){ var body=zOpen(), tok=Z.tok, i=0; function alive(){ return tok===Z.tok&&!$('#sheet').hidden } body.appendChild(zTop('Nói · say it in Vietnamese',0,null));
  function show(){ if(!alive()) return; if(i>=list.length) return next(); var s=list[i], out=h('div',{class:'stack'}), bar=$('.sess-top .bar i',body), btn=h('button',{class:'btn primary wide',text:'I said it · show me',onclick:function(){ btn.remove(); zSay(s[0]);
      out.appendChild(h('div',{class:'panel rf-reveal'},[h('div',{class:'row',style:'flex-wrap:nowrap;justify-content:center'},[zVi(s[0],22),zPlay(s[0])]),h('div',{class:'small muted',text:'Say it once more with the voice.'})]));
      out.appendChild(h('div',{class:'row'},[h('button',{class:'btn primary',style:'flex:1',text:'I had it',onclick:function(){ score.s++; score.sn++; i++; show() }}),h('button',{class:'btn',style:'flex:1',text:'Not yet',onclick:function(){ score.sn++; i++; show() }})])) }}); if(bar) bar.style.width=Math.round(i/list.length*100)+'%';
    zSwap(body,[h('span',{class:'lbl',text:(i+1)+' / '+list.length+' · say it out loud first'}),h('div',{class:'panel',style:'align-items:center;text-align:center'},[h('h1',{style:'font-size:24px',text:s[1]})]),btn,out]) }
  show() }
function z27Gaps(u){ var out=[], keys=u.key.slice().sort(function(a,b){ return b.length-a.length }); u.ex.concat(u.w.map(function(w){ return [w[2],w[3]] })).forEach(function(s){ if(!s[0]) return; var ws=s[0].split(/\s+/), cl=ws.map(z27Clean);
    for(var ki=0;ki<keys.length;ki++){ var kt=keys[ki].split(' '); for(var p=0;p+kt.length<=cl.length;p++){ var hit=true; for(var q=0;q<kt.length;q++) if(cl[p+q]!==kt[q]){ hit=false; break }
        if(hit&&cl.length>kt.length){ var last=ws[p+kt.length-1], tail=(last.match(/[.,!?…:;]+$/)||[''])[0]; out.push({s:s,k:keys[ki],t:ws.slice(0,p).concat(['____'+tail]).concat(ws.slice(p+kt.length)).join(' ')}); return } } } });
  return out }
function z27Unit(ui,onDone){ var u=Z27.units[ui]; if(!u) return; var sc={o:0,on:0,g:0,gn:0,s:0,sn:0}, all=u.ex.concat(u.w.map(function(w){ return [w[2],w[3]] })).filter(function(s){ return s[0]&&s[1] });
  var ord=z7Shuffle(all.filter(function(s){ var n=s[0].split(/\s+/).length; return n>=3&&n<=7 })).slice(0,4), gaps=z7Shuffle(z27Gaps(u)).slice(0,5), say=z7Shuffle(u.ex.slice()).slice(0,4);
  function fin(){ var k=z27St(); k.d[u.id]={t:Date.now(),o:sc.o,on:sc.on,g:sc.g,gn:sc.gn,s:sc.s,sn:sc.sn}; zDay('ku'); tick(); save(); Z27.rd=''; z27Rot(); Z13.lvT=0;
    var body=zOpen(), last=ui>=z27N()-1; body.appendChild(zTop('Nền tảng · core course',1,null));
    body.appendChild(h('div',{class:'panel',style:'align-items:center;text-align:center'},[h('span',{class:'lbl',text:'Unit '+(ui+1)+' of '+z27N()+' done'}),h('h1',{text:'Xong! '+u.vi}),h('p',{class:'muted',text:'Order '+sc.o+'/'+sc.on+' · missing word '+sc.g+'/'+sc.gn+' · said '+sc.s+'/'+sc.sn+'. The '+u.w.length+' words are now in your cards and will come back in new sentences.'})]));
    body.appendChild(h('div',{class:'z12slip',style:'transform:none'},[h('span',{class:'z12lbl',text:'Với thầy cô · with your teacher'}),h('p',{style:'font-size:16px;font-family:var(--font)',text:u.teach})]));
    if(onDone){ body.appendChild(h('button',{class:'btn primary wide',text:'Carry on with today',onclick:onDone})); return }
    body.appendChild(h('button',{class:'btn primary wide',text:'Review the new words now',onclick:function(){ fcSession(function(){ closeSheet(); zRenderHome() },20) }}));
    body.appendChild(h('button',{class:'btn wide',text:'Write more sentences for my teacher',onclick:function(){ z27Mine(u,ui,function(){ closeSheet(); zRenderHome() }) }}));
    if(!last) body.appendChild(h('button',{class:'btn wide',text:'Go on to unit '+(ui+2),onclick:function(){ z27Unit(ui+1) }}));
    body.appendChild(h('button',{class:'btn wide',text:'That is enough for today',onclick:function(){ closeSheet(); zRenderHome() }})) }
  z115Run(u,ui,[function(n){ z27Gram(u,ui,n) },function(n){ Z39.u=u; z26Learn(u.w.map(function(w){ return [w[0],w[1]] }),n,'Từ mới · the words for this unit') },function(n){ z27Order(ord,n,sc) },function(n){ z27Gap(gaps,n,sc) },function(n){ z27Say(say,n,sc) },function(n){ z27Mine(u,ui,n) }],sc,fin) }
function z27List(){ var body=zOpen(), k=z27St(), cur=z27Idx(); body.appendChild(zTop('Nền tảng · core course',0,null));
  var tp=z27Top(); var kids=[h('h1',{text:'All units'}),tp?h('p',{class:'small',text:'Most common words: '+tp.n+' of '+tp.of+' started (top-'+tp.top+' list).'}):null,h('p',{class:'small muted',text:'Each unit is one piece of grammar and the common words that go with it. Do them in order; tap any unit to open it or do it again.'})], lv='';
  Z27.units.forEach(function(u,ui){ if(ui>=z27N()){ if(ui===z27N()) kids.push(h('p',{class:'small muted',text:(u.lv==='B1'?'B1 preview · '+(Z27.units.length-ui)+' units · harder grammar for later; opens when you finish A2, or when your teacher opens it':'Level A2 · '+(Z27.units.length-ui)+' units · '+(z27St().t==='A1'?'your teacher will open it when you are ready':'opens when you finish the A1 units, or sooner if your teacher opens it'))})); return } if(u.lv!==lv){ lv=u.lv; kids.push(h('span',{class:'lbl',text:'Level '+lv})) } var d=k.d[u.id];
    kids.push(h('button',{class:'panel z27row'+(d?' done':'')+(ui===cur?' cur':''),onclick:function(){ z27Unit(ui) }},[h('span',{class:'z13lvn',text:d?'✓':String(ui+1)}),h('div',{style:'flex:1;min-width:0;text-align:left'},[h('b',{text:u.vi}),h('div',{class:'small muted',text:u.en+' · '+u.w.length+' words'})])])) });
  zSwap(body,kids) }
function z27Card(){ var n=z27N(), i=z27Idx(), k=z27St(), box=h('div',{class:'panel z12plan z27card',id:'z27'});
  var dots=h('div',{class:'z26dots',role:'img','aria-label':'Unit '+Math.min(i+1,n)+' of '+n}); Z27.units.slice(0,n).forEach(function(x,q){ dots.appendChild(h('i',{class:k.d[x.id]?'on':(q===i?'now':'')})) });
  if(!z27Snd()){ var vn=vanNext(); box.appendChild(h('span',{class:'lbl',text:'Nền tảng · core course'})); box.appendChild(h('h2',{text:'Âm trước · sounds first'}));
    box.appendChild(h('p',{class:'z12en',style:'font-size:15px',text:'The tones and the vowel pairs come before grammar, so you can hear what is being said. '+vanDoneCount()+' of the first 8 sound lessons done. The course opens after those 8; the other '+Math.max(0,C7.van.length-8)+' are extra practice.'}));
    box.appendChild(h('button',{class:'btn primary wide',text:'Next sound lesson'+(vn?' · '+vn.t:''),onclick:function(){ if(vn) vanOpen(vn,function(){ closeSheet(); zRenderHome() }); else location.hash='van' }}));
    box.appendChild(h('button',{class:'x z25ov',text:'I already know the tones and vowel pairs · open the course',onclick:function(){ k.snd=1; save(); zRenderHome() }})); return box }
  if(i>=n&&n<Z27.units.length){ var dn=Z27.units[n-1].lv, nx2=Z27.units[n].lv==='B1'?'the B1 preview':'A2'; box.appendChild(h('span',{class:'lbl',text:'Nền tảng · core course · '+dn})); box.appendChild(dots); box.appendChild(h('h2',{text:dn+' done · all '+n+' units'})); box.appendChild(h('p',{class:'z12en',style:'font-size:15px',text:'Keep doing your cards and the day plan. Your teacher will open '+nx2+' when you are ready.'})); box.appendChild(h('button',{class:'btn wide',text:'All units',onclick:z27List})); return box }
  if(i>=n){ box.appendChild(h('span',{class:'lbl',text:'Nền tảng · core course'})); box.appendChild(dots); box.appendChild(h('h2',{text:'All '+n+' units done'})); box.appendChild(h('p',{class:'z12en',style:'font-size:15px',text:'More units are being added. Until then, redo any unit; the words keep coming back in your cards.'})); box.appendChild(h('button',{class:'btn wide',text:'All units',onclick:z27List})); return box }
  var u=Z27.units[i]; box.appendChild(h('span',{class:'lbl',text:'Nền tảng · core course · '+u.lv+' · unit '+(i+1)+' of '+n})); box.appendChild(dots); box.appendChild(h('h2',{text:u.vi}));
  box.appendChild(h('p',{class:'z12en',style:'font-size:15px',text:u.en+'. One piece of grammar, '+z39Must(u).length+' must-know words'+(u.w.length>z39Must(u).length?' (and '+(u.w.length-z39Must(u).length)+' optional)':'')+', three short drills. About '+Math.round(z39Must(u).length*0.6+12)+' minutes.'}));
  var tp=z27Top(); if(tp) box.appendChild(h('p',{class:'small muted z27top',text:'Most common words: you have started '+tp.n+' of the '+tp.of+' in the app that are on the top-'+tp.top+' list.'}));
  box.appendChild(h('button',{class:'btn primary wide',id:'z27-start',text:'Bắt đầu · start unit '+(i+1),onclick:function(){ z27Unit(i) }}));
  box.appendChild(h('div',{class:'z12slip',style:'transform:none'},[h('span',{class:'z12lbl',text:'Với thầy cô · with your teacher'}),h('p',{style:'font-size:16px;font-family:var(--font)',text:u.teach})]));
  box.appendChild(h('div',{class:'row between'},[h('button',{class:'x z25ov',text:'All units',onclick:z27List}),h('button',{class:'x z25ov',text:'I know this · skip the unit',onclick:function(){ k.d[u.id]={t:Date.now(),skip:1}; save(); Z27.rd=''; z27Rot(); zRenderHome() }})])); return box }
var zRenderHome27=zRenderHome; zRenderHome=function(){ zRenderHome27(); try{ if(!Z27||!Z27.on||z26On()) return; var el=$('#z-home'); if(!el||el.querySelector('#z27')) return; z27Rot(); var at=el.querySelector('#z-plan'); el.insertBefore(z27Card(),at&&at.parentNode===el?at:el.firstChild) }catch(e){} };
var z8RenderPrac27=z8RenderPrac; z8RenderPrac=function(){ z8RenderPrac27(); try{ if(!Z27||!Z27.on) return; var el=$('#z-prac'), g=el&&el.querySelector('.setgrid'); if(!g) return; var i=z27Idx(), n=z27N();
  g.insertBefore(h('button',{class:'settile gt1',onclick:z27List},[h('b',{text:'Nền tảng · Core course'}),h('span',{class:'small muted',text:i>=n?'All '+n+' units done':'Unit '+(i+1)+' of '+n+' · grammar and the most common words'})]),g.firstChild) }catch(e){} };


/* ===== 29 · a day plan at the learner's level, and test practice (data/exam.json) ===== */
var Z29=null; try{ fetch('data/exam.json').then(function(r){ return r.ok?r.json():null }).then(function(j){ if(j&&j.speak){ Z29=j; try{ z29Deck(); fcRender(); if($('#sheet').hidden) zRenderHome() }catch(e){} } }).catch(function(){}) }catch(e){}
/* 30: the questions people ask you every day, as a card deck (question on the front, an example answer under it) */
function z29Deck(){ if(!Z29||!Z29.daily||!C7||!FC.length) return; C7.cats.dq=['Câu hỏi hằng ngày','What people ask you every day','']; Z29.daily.q.forEach(function(q,i){ var id='dq_'+(i+1), c=FCBY[id]; if(!c){ c={id:id,c:'dq',e:''}; FC.push(c); FCBY[id]=c } c.vi=q[0]; c.en=q[1]; c.xv=q[2]; c.xe=q[3] }) }
var z7init30=z7init; z7init=function(){ z7init30(); try{ z29Deck() }catch(e){} };
function z27Known(){ var open=Math.max(1,z27Idx()); return Z27.sent.filter(function(s){ return s[2]<open&&s[0]&&s[1] }) }
function z29On(){ return !!(Z27&&Z27.on)&&!z27St().full&&!z26On()&&!z25Easy() }
function z29Save(part,r,n){ var k=z27St(); if(!k.ex||typeof k.ex!=='object') k.ex={}; k.ex[part]={t:Date.now(),r:r,n:n}; tick(); save() }
function z29End(body,title,r,n,onDone,note){ zSwap(body,[h('div',{class:'panel',style:'align-items:center;text-align:center'},[h('span',{class:'lbl',text:title}),h('div',{class:'score',text:r+' / '+n}),h('p',{class:'muted',text:note||(r>=n*.7?'Good. This is at your level.':'Not there yet, and that is fine. These use only things from units you have done, so they will come.')}),h('button',{class:'btn primary wide',text:onDone?'Next':'Done',onclick:function(){ if(onDone) onDone(); else { closeSheet(); zRenderHome() } }})])]) }
/* hear a sentence from the finished units, pick what it means */
function z27Hear(onDone,n){ var body=zOpen(), tok=Z.tok, pool=z27Known(), q=z7Shuffle(pool.slice()).slice(0,n||8), i=0, right=0; function alive(){ return tok===Z.tok&&!$('#sheet').hidden }
  body.appendChild(zTop('Nghe · listen, only what you have learned',0,null));
  function show(){ if(!alive()) return; if(i>=q.length){ zDay('kl'); z29Save('h2',right,z115N(q)); return z29End(body,'Listening',right,z115N(q),onDone) } var c=q[i], opts=[c], tries=0, done=false, out=h('div',{class:'stack'}), list=h('div',{class:'stack'}), bar=$('.sess-top .bar i',body); if(bar) bar.style.width=Math.round(i/q.length*100)+'%';
    while(opts.length<3&&tries++<80){ var o=pool[Math.floor(Math.random()*pool.length)]; if(!opts.some(function(x){ return x[1]===o[1] })) opts.push(o) } z7Shuffle(opts);
    opts.forEach(function(o){ var b=h('button',{class:'btn wide z13opt',text:o[1],onclick:function(){ if(done) return; done=true; var ok=o===c; right+=z115Again(ok,q,i); b.classList.add(ok?'good':'bad'); if(!ok) [].forEach.call(list.children,function(x,k){ if(opts[k]===c) x.classList.add('good') });
        out.appendChild(h('div',{class:'panel rf-reveal'},[h('div',{class:'row',style:'flex-wrap:nowrap;justify-content:center'},[zVi(c[0],22),zPlay(c[0])]),h('div',{class:'small muted',text:'Say it once yourself.'})])); out.appendChild(h('button',{class:'btn primary wide',text:'Next',onclick:function(){ i++; show() }})) }}); list.appendChild(b) });
    zSwap(body,[h('span',{class:'lbl',text:z115Lab(i,q)+' · what did you hear?'}),h('div',{class:'panel',style:'align-items:center'},[h('button',{class:'play z13big','aria-label':'Hear it again',html:PLAY_ICON,onclick:function(){ zSay(c[0]) }}),h('span',{class:'small muted',text:'Tap to hear it again, as often as you like'})]),list,out]); setTimeout(function(){ if(alive()) zSay(c[0]) },300) }
  show() }
function z27SayDay(onDone){ var sc={s:0,sn:0}; z27Say(z7Shuffle(z27Known().slice()).slice(0,6),function(){ zDay('ks'); z29Save('s2',sc.s,sc.sn); var body=zOpen(); body.appendChild(zTop('Nói · say it',1,null)); z29End(body,'Speaking',sc.s,sc.sn,onDone) },sc) }
/* pick the correctly marked word (same task as the first writing part of the test) */
function z29Vars(w){ var b=z25Strip(w), t=toneOf(w.toLowerCase()); if(!/^[\p{L}]+$/u.test(w)||!z25Where(b)||z25Put(b,t?MARKS[t]:'')!==w) return null; var v=[]; for(var k=0;k<6;k++){ var x=z25Put(b,k?MARKS[k]:''); if(x!==w&&v.indexOf(x)<0) v.push(x) } return v.length>=3?z7Shuffle(v).slice(0,3):null }
function z29Write(onDone,n){ var body=zOpen(), tok=Z.tok, items=[], i=0, right=0; function alive(){ return tok===Z.tok&&!$('#sheet').hidden }
  z7Shuffle(z27Known().slice()).forEach(function(sn){ if(items.length>=(n||8)) return; var ws=sn[0].split(/\s+/), idx=z7Shuffle(ws.map(function(w,k){ return k })); for(var j=0;j<idx.length;j++){ var raw=ws[idx[j]], w=raw.replace(/[.,!?…:;“”"]/g,''), tail=(raw.match(/[.,!?…:;]+$/)||[''])[0]; if(w.length<2||w!==w.toLowerCase()) continue; var v=z29Vars(w); if(v){ items.push({s:sn,w:w,o:z7Shuffle(v.concat([w])),t:ws.slice(0,idx[j]).concat(['____'+tail]).concat(ws.slice(idx[j]+1)).join(' ')}); break } } });
  body.appendChild(zTop('Dấu · pick the right marks',0,null));
  function show(){ if(!alive()) return; if(i>=items.length){ zDay('kw'); z29Save('w1',right,z115N(items)); return z29End(body,'Marks',right,z115N(items),onDone) } var g=items[i], done=false, out=h('div',{class:'stack'}), grid=h('div',{class:'z25grid'}), bar=$('.sess-top .bar i',body); if(bar) bar.style.width=Math.round(i/items.length*100)+'%';
    g.o.forEach(function(o){ var b=h('button',{class:'z25opt',onclick:function(){ if(done) return; done=true; var ok=o===g.w; right+=z115Again(ok,items,i); b.classList.add(ok?'good':'bad'); if(!ok) [].forEach.call(grid.children,function(x,k){ if(g.o[k]===g.w) x.classList.add('good') });
        out.appendChild(h('div',{class:'panel rf-reveal'},[h('div',{class:'row',style:'flex-wrap:nowrap;justify-content:center'},[zVi(g.s[0],22),zPlay(g.s[0])])])); out.appendChild(h('button',{class:'btn primary wide',text:'Next',onclick:function(){ i++; show() }})); zSay(g.s[0]) }},[h('b',{text:o})]); grid.appendChild(b) });
    zSwap(body,[h('span',{class:'lbl',text:z115Lab(i,items)+' · which spelling is right?'}),h('div',{class:'panel',style:'align-items:center;text-align:center'},[h('div',{class:'vi z27gap',text:g.t}),h('div',{class:'z26en',text:g.s[1]})]),grid,out]) }
  if(!items.length){ if(onDone) onDone(); else closeSheet(); return } show() }
function z29Topics(){ if(!Z29) return []; var done=Object.keys(z27St().d).length, t=Z29.speak.filter(function(x){ return x.gate<=done+1 }); return (Z29.daily?[Z29.daily]:[]).concat(t.length?t:[Z29.speak[0]]) }
function z29Texts(){ if(!Z29) return []; var done=Object.keys(z27St().d).length, t=Z29.read.filter(function(x){ return x.gate<=done+1 }); return t.length?t:[Z29.read[0]] }
/* hear a question, pick the reply (first listening part of the test) */
function z29Hear1(onDone){ var body=zOpen(), tok=Z.tok, all=[], i=0, right=0; z29Topics().forEach(function(t){ t.q.forEach(function(x){ all.push(x) }) }); var q=z7Shuffle(all.slice()).slice(0,8); function alive(){ return tok===Z.tok&&!$('#sheet').hidden }
  body.appendChild(zTop('Nghe câu hỏi · hear the question, pick the reply',0,null));
  function show(){ if(!alive()) return; if(i>=q.length){ z29Save('h1',right,z115N(q)); return z29End(body,'Questions by ear',right,z115N(q),onDone) } var c=q[i], opts=[c], tries=0, done=false, out=h('div',{class:'stack'}), list=h('div',{class:'stack'}), bar=$('.sess-top .bar i',body); if(bar) bar.style.width=Math.round(i/q.length*100)+'%';
    while(opts.length<3&&tries++<80){ var o=all[Math.floor(Math.random()*all.length)]; if(!opts.some(function(x){ return x[2]===o[2] })) opts.push(o) } z7Shuffle(opts);
    opts.forEach(function(o){ var b=h('button',{class:'btn wide z13opt',onclick:function(){ if(done) return; done=true; var ok=o===c; right+=z115Again(ok,q,i); b.classList.add(ok?'good':'bad'); if(!ok) [].forEach.call(list.children,function(x,k){ if(opts[k]===c) x.classList.add('good') });
        out.appendChild(h('div',{class:'panel rf-reveal'},[h('span',{class:'lbl',text:'The question was'}),h('div',{class:'row',style:'flex-wrap:nowrap;justify-content:center'},[zVi(c[0],22),zPlay(c[0])]),h('div',{class:'small muted',text:c[1]})])); out.appendChild(h('button',{class:'btn primary wide',text:'Next',onclick:function(){ i++; show() }})) }},[zVi(o[2],18,false)]); list.appendChild(b) });
    zSwap(body,[h('span',{class:'lbl',text:z115Lab(i,q)+' · how would you answer?'}),h('div',{class:'panel',style:'align-items:center'},[h('button',{class:'play z13big','aria-label':'Hear it again',html:PLAY_ICON,onclick:function(){ zSay(c[0]) }}),h('span',{class:'small muted',text:'Tap to hear the question again'})]),list,out]); setTimeout(function(){ if(alive()) zSay(c[0]) },300) }
  show() }
/* read a short text, answer four questions */
function z29Read(onDone){ var body=zOpen(), tok=Z.tok, ts=z29Texts(), k=z27St(), seen=(k.exr||0), T=ts[seen%ts.length], i=0, right=0; function alive(){ return tok===Z.tok&&!$('#sheet').hidden }
  body.appendChild(zTop('Đọc · read and answer',0,null)); var txt=h('div',{class:'panel z29txt'},[h('h2',{text:T.vi})]); T.text.forEach(function(x){ txt.appendChild(zVi(x,19)) });
  function show(){ if(!alive()) return; if(i>=T.q.length){ k.exr=seen+1; z29Save('r1',right,T.q.length); return z29End(body,'Reading',right,T.q.length,onDone) } var c=T.q[i], done=false, out=h('div',{class:'stack'}), list=h('div',{class:'stack'}), bar=$('.sess-top .bar i',body); if(bar) bar.style.width=Math.round(i/T.q.length*100)+'%';
    c[1].forEach(function(o,oi){ var b=h('button',{class:'btn wide z13opt',text:o,onclick:function(){ if(done) return; done=true; var ok=oi===c[2]; if(ok) right++; b.classList.add(ok?'good':'bad'); if(!ok) list.children[c[2]].classList.add('good'); out.appendChild(h('button',{class:'btn primary wide',text:'Next',onclick:function(){ i++; show() }})) }}); list.appendChild(b) });
    zSwap(body,[txt,h('span',{class:'lbl',text:'Question '+(i+1)+' of '+T.q.length}),h('div',{class:'vi',style:'font-size:20px',text:c[0]}),list,out]); if(i>0) setTimeout(function(){ var l=$('#sheet-body .lbl:last-of-type'); if(list.scrollIntoView) list.scrollIntoView({block:'center'}) },50) }
  show() }
/* answer social questions out loud, one topic at a time (first speaking part of the test) */
function z29Speak(onDone,ti,lim){ var body=zOpen(), tok=Z.tok, ts=z29Topics(), k=z27St(), dl=!!(Z29&&Z29.daily), at=ti!=null?ti%ts.length:(dl&&ts.length>1?1+(k.exs||0)%(ts.length-1):(k.exs||0)%ts.length), T=ts[at], isD=dl&&T===Z29.daily, i=0, right=0; T={vi:T.vi,en:T.en,q:lim&&T.q.length>lim?z7Shuffle(T.q.slice()).slice(0,lim):T.q.slice()}; function alive(){ return tok===Z.tok&&!$('#sheet').hidden }
  body.appendChild(zTop('Trả lời · answer about yourself · '+T.vi,0,null));
  function show(){ if(!alive()) return; if(i>=T.q.length){ if(ti==null) k.exs=at; zDay(isD?'kd':'kq'); z29Save(isD?'dq':'s1',right,z115N(T.q)); return z29End(body,T.vi+' · '+T.en,right,z115N(T.q),onDone,'Tell your teacher which questions you could not answer. These are the questions an examiner, a neighbour or a taxi driver asks first.') } var c=T.q[i], out=h('div',{class:'stack'}), qbox=h('div',{class:'stack'}), heard=h('p',{class:'small muted',text:''}), bar=$('.sess-top .bar i',body); if(bar) bar.style.width=Math.round(i/T.q.length*100)+'%';
    function reveal(){ ans.remove(); if(rec) rec.remove(); out.appendChild(h('div',{class:'panel rf-reveal'},[h('span',{class:'lbl',text:'One way to answer · change it so it is true for you'}),h('div',{class:'row',style:'flex-wrap:nowrap;justify-content:center'},[zVi(c[2],22),zPlay(c[2])]),h('div',{class:'small muted',text:c[3]})]));
      out.appendChild(h('div',{class:'row'},[h('button',{class:'btn primary',style:'flex:1',text:'I could answer',onclick:function(){ right+=z115Again(true,T.q,i); i++; show() }}),h('button',{class:'btn',style:'flex:1',text:'Not yet',onclick:function(){ z115Again(false,T.q,i); i++; show() }})])) }
    var showq=h('button',{class:'chip',text:'Show the question',onclick:function(){ showq.remove(); qbox.appendChild(zVi(c[0],22)); qbox.appendChild(h('div',{class:'small muted',text:c[1]})) }});
    var lastR=null; function keep(){ try{ if(rec&&rec.z56) rec.z56.kill(); if(lastR&&lastR.blob) zRecSave({kind:'exam',ref:'x'+at+'_'+i,lv:0,target:c[2],prompt:c[0],heard:(lastR.alts&&lastR.alts[0])||'',score:0,ok:true,ms:lastR.first||0},lastR.blob) }catch(e){} lastR=null }
    var ans=h('button',{class:'btn primary wide',text:'I answered out loud · show an example',onclick:function(){ keep(); reveal() }}), rec=null;
    try{ if(zMic()) rec=z56Btn({cls:'btn wide',label:'🎤 Record my answer for my teacher',again:'↻ Record again',cap:45000,start:function(){ heard.textContent='Recording… answer in a full sentence, then tap to stop' },interim:function(t){ heard.textContent='Heard: '+t },done:function(res){ if(!alive()) return; lastR=res; heard.textContent=((res.alts&&res.alts[0])?'Heard: '+res.alts[0]+'. ':'')+'Recorded. Record again if you like, then show an example. Your last recording goes to your teacher.' }}) }catch(e){}
    zSwap(body,[h('span',{class:'lbl',text:z115Lab(i,T.q)+' · listen, then answer out loud in a full sentence'}),h('div',{class:'panel',style:'align-items:center'},[h('button',{class:'play z13big','aria-label':'Hear the question again',html:PLAY_ICON,onclick:function(){ zSay(c[0]) }}),h('span',{class:'small muted',text:'Tap to hear the question again'}),showq,qbox]),rec,ans,heard,out]); setTimeout(function(){ if(alive()) zSay(c[0]) },300) }
  show() }
function z29Exam(){ var body=zOpen(), k=z27St(), ex=k.ex||{}, ts=z29Topics(); body.appendChild(zTop('Kiểm tra · can I do it?',0,null));
  function row(key,vi,en,run){ var r=ex[key]; return h('button',{class:'panel z27row',onclick:run},[h('div',{style:'flex:1;min-width:0;text-align:left'},[h('b',{text:vi}),h('div',{class:'small muted',text:en+(r?' · last time '+r.r+'/'+r.n:'')})])]) }
  var kids=[h('h1',{text:'Can I do it?'}),h('p',{class:'small muted',text:'Quick checks that you can use what you have learned: answer the questions people ask you, understand what you hear, read a short text, put the marks on words. The same kinds of task appear in proficiency tests, so these double as test practice. Made only from what you have studied so far.'}),
    row('h1','Nghe 1 · hear the question, pick the reply','Listening',function(){ z29Hear1(z29Exam) }),row('h2','Nghe 2 · hear it, pick the meaning','Listening',function(){ z27Hear(z29Exam,10) }),
    row('r1','Đọc · read a short text, answer 4 questions','Reading',function(){ z29Read(z29Exam) }),row('w1','Viết · pick the correctly marked word','Writing, part 1',function(){ z29Write(z29Exam,10) }),
    h('span',{class:'lbl',text:'Nói · answer out loud'})];
  ts.forEach(function(t,ti){ kids.push(h('button',{class:'panel z27row',onclick:function(){ z29Speak(z29Exam,ti,ti===0&&Z29.daily?10:0) }},[h('div',{style:'flex:1;min-width:0;text-align:left'},[h('b',{text:t.vi}),h('div',{class:'small muted',text:t.en+' · '+t.q.length+' questions'})])])) });
  if(Z29&&ts.length<Z29.speak.length) kids.push(h('p',{class:'small muted',text:(Z29.speak.length-ts.length)+' more topics open as you finish more core units.'}));
  zSwap(body,kids) }
/* the day plan at the learner's level: sounds, the next core unit, cards, then listening, speaking and marks made only from finished units */
(function(){ var st=z12Stops; z12Stops=function(){ if(!z29On()) return st(); var m=z12Mins(), td=zTodayDone(), i=z27Idx(), u=i<z27N()?Z27.units[i]:null, due=0, vn=null, snd=z27Snd(); try{ due=fcQueue(0).length; vn=vanNext() }catch(e){}
  var A={ear:{t:'Nghe kỹ',en:'Sharp ears',min:3,sub:'Tones and vowels',done:!!td.ear,run:function(n){ zEar10(n) }},
    van:{t:'Âm',en:'Sound lesson',min:5,sub:vn?vn.t:'',done:!!td.van,run:function(n){ vanOpen(vanNext(),n) }},
    ku:u?{t:'Nền tảng',en:'Core unit '+(i+1),min:Math.round(u.w.length*.45+6),sub:u.vi+' · '+u.en,done:!!td.ku,run:function(n){ z27Unit(z27Idx(),n) }}:null,
    fc:{t:'Thẻ',en:'Cards',min:6,sub:due?due+' ready':'None due right now',done:!!td.fc,run:function(n){ fcSession(n,m<=30?12:20) }},
    kl:{t:'Nghe',en:'Listen · only what you have learned',min:4,sub:'Hear a sentence, pick the meaning',done:!!td.kl,run:function(n){ z27Hear(n,8) }},
    ks:{t:'Nói',en:'Say it · only what you have learned',min:4,sub:'See the English, say the Vietnamese',done:!!td.ks,run:function(n){ z27SayDay(n) }},
    kw:{t:'Dấu',en:'Pick the right marks',min:3,sub:'Which spelling is right?',done:!!td.kw,run:function(n){ z29Write(n,8) }},
    kq:Z29?{t:'Trả lời',en:'Answer about yourself',min:5,sub:'One topic, out loud',done:!!td.kq,run:function(n){ z29Speak(n) }}:null,
    kd:Z29&&Z29.daily?{t:'Câu hỏi hằng ngày',en:'What people ask you',min:4,sub:'How tall, where from, married, visiting or living here…',done:!!td.kd,run:function(n){ z29Speak(n,0,8) }}:null,
    out:{t:'Nghe ngoài phố',en:'Listening outside the app',min:20,sub:'Log it in the card below',done:(td.out||0)>=20,run:null}};
  var core=snd?'ku':'van', plan=({10:['ear',core],30:['ear',core,'fc','kd'],60:['ear',core,'fc','kd','kl','ks','kw'],90:['ear',snd?'van':null,core,'fc','kd','kl','ks','kw','kq','out']})[m]||['ear',core,'fc','kd'];
  var none=!Object.keys(z27St().d).length;
  return plan.filter(function(k,x){ return k&&A[k]&&plan.indexOf(k)===x&&!(none&&['kl','ks','kw','kq'].indexOf(k)>=0) }).map(function(k){ var x=A[k]; x.k=k; return x }) } })();
var z12Pool29=z12Pool; z12Pool=function(){ var P=z12Pool29(); try{ if(!Z27||!Z27.on||z27St().full) return P; var extra=z27Known().map(function(s){ var hsh=0; for(var c=0;c<s[0].length;c++) hsh=(hsh*31+s[0].charCodeAt(c))|0; return {id:'ks'+(hsh>>>0).toString(36),vi:s[0],en:s[1],xv:s[0],xe:s[1]} }), seen=P.seen.concat(extra); return seen.length>=8?{seen:seen,rest:[]}:P }catch(e){ return P } };
var zRenderHome29=zRenderHome; zRenderHome=function(){ zRenderHome29(); try{ if(!Z27||!Z27.on||z26On()) return; var el=$('#z-home'), sec=el&&el.querySelector('.z12sec'), k=z27St(); if(!sec||sec.querySelector('.z29lv')) return;
  sec.appendChild(h('div',{class:'z12slip z29lv',style:'transform:none'},[h('span',{class:'z12lbl',text:k.full?'Full plan':'Đúng trình độ · at my level'}),h('p',{style:'font-size:16px;font-family:var(--font)',text:(k.full?'Today uses everything in the app: questions, stories, scenes. If it feels over your head, switch back.':'Today uses only the sounds, your next core unit, the questions people ask you, and listening and speaking made from units you have finished.')+' After the app, the rest of the day counts too: listen to Saigon speech, and say something to a real person.'}),h('button',{class:'chip',text:k.full?'Keep it at my level':'I am ready for more · use the full plan',onclick:function(){ k.full=k.full?0:1; save(); zRenderHome() }})])) }catch(e){} };
var z8RenderPrac29=z8RenderPrac; z8RenderPrac=function(){ z8RenderPrac29(); try{ if(!Z27||!Z27.on) return; var el=$('#z-prac'), g=el&&el.querySelector('.setgrid'); if(!g) return;
  g.insertBefore(h('button',{class:'settile gt3',onclick:z29Exam},[h('b',{text:'Kiểm tra · Can I do it?'}),h('span',{class:'small muted',text:'The questions people ask you, listening, reading and marks, at your level'})]),g.children[1]||null) }catch(e){} };

/* ===== 31 · everyone who opens the link gets their own account: a code is made at the end of welcome; a second phone or computer signs in with it ===== */
function z31Fmt(c){ return c.slice(0,4)+'-'+c.slice(4) }
function z31Join(){ if(ACC&&ACC.code) return Promise.resolve(true); if(ACCS.joining) return ACCS.joining;
  ACCS.joining=fetch('/api/join',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:(S.me&&S.me.name)||'Student'})}).then(function(r){ return r.json().then(function(j){ if(!r.ok||!j.code) return false; accSet({id:j.id,code:j.code}); S.set.k31new=1; save(); accPush(true); try{ zRenderHome() }catch(e){} try{ z8RenderProg() }catch(e){} return true }) }).catch(function(){ return false }).then(function(ok){ ACCS.joining=null; return ok });
  return ACCS.joining }
function z31SignIn(onOk){ var code=h('input',{type:'text',placeholder:'Your 8-letter code',autocomplete:'off',style:'text-transform:uppercase'}), msg=h('p',{class:'small'});
  return h('details',{class:'panel z31in'},[h('summary',{class:'small',text:'Already using the app on another phone or computer? Sign in with your code'}),h('div',{class:'row',style:'margin-top:8px;flex-wrap:nowrap'},[code,h('button',{class:'btn',text:'Sign in',onclick:function(){ var c=code.value.toUpperCase().replace(/[^A-Z0-9]/g,''); if(c.length<8){ msg.textContent='The code has 8 letters and numbers.'; return } msg.textContent='Checking…'; var old=ACC; accSet({code:c}); accPull(true).then(function(ok){ if(!ok){ accSet(old); msg.textContent='That code was not found. Ask your teacher or Ben for it.'; return } S.set.ob7=1; S.set.k31new=0; save(); msg.textContent=''; if(onOk) onOk() }) }})]),msg]) }
function z31Card(){ var old=$('#z31acc'); if(old) old.remove(); var p=null;
  if(ACC&&ACC.code&&S.set.k31new) p=h('div',{class:'panel',id:'z31acc'},[h('span',{class:'lbl',text:'Your code · keep it'}),h('div',{class:'z8code',text:z31Fmt(ACC.code)}),h('p',{class:'small muted',text:'Your progress saves online under this code. On a computer or another phone, open the same link and tap “Sign in with your code”. Take a screenshot of this now. It is always on the Progress tab too, and your teacher can see it if you lose it.'}),h('div',{class:'row'},[h('button',{class:'chip',text:'Copy',onclick:function(e){ try{ navigator.clipboard.writeText(ACC.code); e.target.textContent='Copied' }catch(x){} }}),h('button',{class:'chip',text:'Got it',onclick:function(){ S.set.k31new=0; save(); p.remove() }})])]);
  else if(!(ACC&&ACC.code)&&S.set.ob7) p=h('div',{class:'panel',id:'z31acc'},[h('span',{class:'lbl',text:'Save your progress online'}),h('p',{class:'small muted',text:'Right now it is only on this device. Get a code so it follows you between your phone and computer.'}),h('button',{class:'btn primary wide',text:'Get my code',onclick:function(e){ e.target.disabled=true; z31Join().then(function(ok){ if(!ok){ e.target.disabled=false; e.target.textContent='Could not reach the site. Try again.' } }) }}),z31SignIn(function(){ try{ renderAll() }catch(e){} })]);
  var el=$('#z-home'); if(p&&el) el.insertBefore(p,el.firstChild) }
var zRenderHome31=zRenderHome; zRenderHome=function(){ zRenderHome31(); z31Card() };
function z31Fresh(){ if(!confirm('Start over as a new learner? This clears everything on this device and signs you out. Your old code still works if you ever want that progress back.')) return; try{ localStorage.removeItem(LS); localStorage.removeItem('bensvn.account') }catch(e){} location.hash='home'; location.reload() }
var z8RenderProg31=z8RenderProg; z8RenderProg=function(){ z8RenderProg31(); var el=$('#z-prog'); if(el&&!$('#z31fresh')) el.appendChild(h('div',{class:'panel',id:'z31fresh'},[h('span',{class:'lbl',text:'Start over'}),h('p',{class:'small muted',text:'Clear this device and begin again as a new learner with a new code.'}),h('button',{class:'btn wide',style:'color:var(--bad)',text:'Start over as a new learner',onclick:z31Fresh})])) };

/* ===== 36 · grammar: write your own sentences, say each one, send them to the teacher (last step of every core unit) ===== */
function z36Rec(onBlob){ var st=null, mr=null, ch=[], slot=h('span',{}), b=h('button',{class:'chip',text:'🎤 Record'});
  function off(){ try{ if(st) st.getTracks().forEach(function(t){ t.stop() }) }catch(e){} st=null }
  b.onclick=function(){ if(mr&&mr.state==='recording'){ mr.stop(); return }
    if(!navigator.mediaDevices||!window.MediaRecorder){ slot.textContent=' Recording does not work in this browser.'; return }
    navigator.mediaDevices.getUserMedia({audio:true}).then(function(s0){ st=s0; ch=[]; mr=new MediaRecorder(s0); mr.ondataavailable=function(e){ if(e.data&&e.data.size) ch.push(e.data) };
      mr.onstop=function(){ off(); var bl=new Blob(ch,{type:mr.mimeType||'audio/webm'}); b.textContent='🎤 Record again'; b.classList.remove('on'); slot.innerHTML=''; if(bl.size<800){ slot.textContent=' Too short, try again.'; onBlob(null); return } var a=h('audio',{controls:'controls'}); a.src=URL.createObjectURL(bl); slot.appendChild(a); onBlob(bl) };
      mr.start(); b.textContent='■ Stop'; b.classList.add('on'); slot.textContent=' Recording… say your sentence, then tap Stop.' }).catch(function(){ slot.textContent=' The microphone was not allowed.' }) };
  return {el:h('div',{class:'row z36rec',style:'align-items:center;gap:8px;flex-wrap:wrap'},[b,slot]),stop:function(){ try{ if(mr&&mr.state==='recording'){ mr.onstop=null; mr.stop() } }catch(e){} off() }} }
function z27Mine(u,ui,next){ var body=zOpen(), N=3, rows=[], recs=[];
  body.appendChild(zTop('Của bạn · your own sentences',0,null));
  var ex=(u.ex||[]).slice(0,2);
  var kids=[h('span',{class:'lbl',text:'Last step · unit '+(ui+1)+' · '+u.lv}),h('h1',{text:'Now make your own'}),
    h('p',{class:'muted',text:'Write '+N+' sentences of your own with '+u.vi+' ('+u.en+'). Use your life: your day, your work, people you know. Then record each one. They go to your teacher, who can reply in writing or by voice.'}),
    ex.length?h('div',{class:'panel'},[h('span',{class:'lbl',text:'Like these'})].concat(ex.map(function(e){ return h('div',{},[zVi(e[0],18),h('div',{class:'small muted',text:e[1]})]) }))):null];
  for(var i=0;i<N;i++)(function(i){ var ta=h('textarea',{rows:'2',lang:'vi',placeholder:'Sentence '+(i+1)+' in Vietnamese',autocomplete:'off',style:'width:100%'}), r=z36Rec(function(bl){ recs[i]=bl }); rows.push({ta:ta,r:r});
    kids.push(h('div',{class:'panel'},[h('span',{class:'lbl',text:'Sentence '+(i+1)}),ta,r.el])) })(i);
  var hint=h('p',{class:'small muted',hidden:!S.set.wtelex,text:TELEX10}), st=h('p',{class:'z7status'});
  kids.push(h('button',{class:'chip',text:'Telex keys',onclick:function(){ S.set.wtelex=!S.set.wtelex; save(); hint.hidden=!S.set.wtelex }}),hint,st);
  function stopAll(){ rows.forEach(function(r){ r.r.stop() }) }
  kids.push(h('button',{class:'btn primary wide',id:'rf-next',text:'Send to my teacher',onclick:function(e){ var lines=[], blobs=[]; rows.forEach(function(r,i){ var v=r.ta.value.trim(); if(v){ lines.push(v); blobs.push(recs[i]||null) } });
    if(!lines.length){ st.className='z7status bad'; st.textContent='Write at least one sentence first.'; return } stopAll(); e.target.disabled=true; z36Send(u,ui,lines,blobs,st,next) }}));
  kids.push(h('button',{class:'btn wide',text:'Skip for now',onclick:function(){ stopAll(); next() }}));
  body.appendChild(h('div',{class:'stack'},kids.filter(Boolean))) }
function z36Send(u,ui,lines,blobs,st,next){ var t0=Date.now(), ref='g'+t0, n=0; var k=z27St(); if(!k.my) k.my={}; k.my[u.id]=(k.my[u.id]||0)+1;
  if(!S.wlog) S.wlog=[]; S.wlog.unshift({t:t0,q:'Nền tảng '+(ui+1)+' · '+u.vi,lines:lines,mode:'type'}); S.wlog=S.wlog.slice(0,60); zDay('wr'); tick(); save();
  blobs.forEach(function(b,i){ if(b){ n++; zRecSave({kind:'unit',ref:ref,target:lines[i],prompt:'Unit '+(ui+1)+' · '+u.vi,ok:true,score:0,heard:'',ms:0},b) } });
  function done(msg,good){ st.className='z7status '+(good?'good':'bad'); st.textContent=msg; var b=$('#rf-next'); if(b) b.replaceWith(h('button',{class:'btn primary wide',text:'Carry on',onclick:next})) }
  if(!ACC||!ACC.code) return done('Saved on this device. To send it to your teacher you need your code (Progress page).',false);
  st.className='z7status'; st.textContent='Sending to your teacher…';
  fetch('/api/w',{method:'POST',headers:{'Content-Type':'application/json','X-Code':ACC.code},body:JSON.stringify({q:'Nền tảng '+(ui+1)+' · '+u.vi,qEn:u.en,mode:'type',lines:lines,recs:n,ref:ref,u:u.id})}).then(function(r){ return r.json().then(function(j){ if(!r.ok) throw j; return j }) })
    .then(function(){ done('✓ Sent to your teacher'+(n?' with '+n+' recording'+(n>1?'s':''):'')+'. The reply will show on your Progress page.',true) },function(j){ done(((j&&j.error)||'Could not send.')+' It is saved on this device.',false) }) }

/* ===== 37 · audit fix 1: one spine. Home leads with the one next thing (sounds, then the next core unit). Extras appear as the learner gets to them. ===== */
var Z37={gate:{sit:10,ms:5,chk:3,speak:5,games:5,story:5,more:20}, personal:['thucung','ramat','phonggym']};
function z37Done(){ try{ return Z27&&Z27.on?Object.keys(z27St().d).length:99 }catch(e){ return 99 } }
function z37Spine(){ try{ return !!(Z27&&Z27.on)&&!z26On()&&!z27St().full }catch(e){ return false } }
var zRenderHome37=zRenderHome; zRenderHome=function(){ zRenderHome37(); try{ if(!z37Spine()) return; var el=$('#z-home'); if(!el) return; var n=z37Done(), G=Z37.gate;
  function hide(q){ [].forEach.call(el.querySelectorAll(q),function(x){ x.style.display='none' }) }
  if(n<G.sit) hide('#z18-sit'); if(n<G.ms) hide('#z13-ms'); if(n<G.chk) hide('.z13nudge');
  if(n<G.speak) [].forEach.call(el.querySelectorAll('button'),function(b){ if(/speak now, hands-free/.test(b.textContent)) b.style.display='none' });
  var core=el.querySelector('#z27'), acc=el.querySelector('#z31acc'); if(core){ el.insertBefore(core, acc?acc.nextSibling:el.firstChild) }
  var sit=el.querySelector('#z18-sit .z18grid'); if(sit&&!sit.dataset.z37){ sit.dataset.z37=1; var more=h('div',{class:'z18grid'}), det=h('details',{class:'z37more'},[h('summary',{class:'small',text:'More situations'}),more]);
    [].slice.call(sit.children).forEach(function(b,i){ var st=Z18.s[i]; if(st&&Z37.personal.indexOf(st.id)>=0) more.appendChild(b) }); if(more.children.length) sit.parentNode.insertBefore(det,sit.nextSibling) }
  if(!el.querySelector('#z37next')&&core){ var nx=h('p',{class:'small muted',id:'z37next',text:n<G.ms?'More of the app opens as you finish units: weekly missions after unit '+G.ms+', stories and games after unit '+G.story+', real-life situations after unit '+G.sit+'.':''}); if(nx.textContent) core.appendChild(nx) } }catch(e){} };
var z8RenderPrac37=z8RenderPrac; z8RenderPrac=function(){ z8RenderPrac37(); try{ if(!z37Spine()) return; var el=$('#z-prac'); if(!el) return; var n=z37Done(), G=Z37.gate;
  [].forEach.call(el.querySelectorAll('.settile'),function(t){ var b=t.querySelector('b'), x=b?b.textContent:''; if((/^Trò chơi/.test(x)&&n<G.games)||(/^Truyện/.test(x)&&n<G.story)) t.style.display='none' });
  [].forEach.call(el.querySelectorAll('.panel, section, div'),function(p){ if(p.dataset.z37||!p.querySelector) return; var hd=p.firstElementChild; if(hd&&/Thêm cách luyện/.test(hd.textContent)&&p.querySelector('.setgrid')&&n<G.more&&!p.closest('details')){ p.dataset.z37=1; var d=h('details',{class:'z37more'},[h('summary',{class:'small',text:'More ways to practise (open when you want extra)'})]); p.parentNode.insertBefore(d,p); d.appendChild(p) } }) }catch(e){} };
var z7RenderMore37=z7RenderMore; z7RenderMore=function(){ z7RenderMore37(); try{ [].forEach.call(document.querySelectorAll('#z-more .settile'),function(t){ var b=t.querySelector('b'); if(b&&b.textContent==='Thầy'){ b.textContent='Ghi âm · my recordings'; var s=t.querySelector('.small'); if(s) s.textContent='Your recordings, slow answers and notes from your teacher' } }) }catch(e){} };

/* ===== 38 · audit fix 3: extra review sentences per unit feed the rotation; a graded story opens after every few units ===== */
var z27Apply38=z27Apply; z27Apply=function(){ z27Apply38(); try{ if(!Z27||!Z27.units) return; Z27.units.forEach(function(u,ui){ (u.xs||[]).forEach(function(x){ Z27.sent.push([x[0],x[1],ui]) }) });
  if(typeof C6!=='undefined'&&C6.gloss){ Z27.units.forEach(function(u){ u.w.forEach(function(w){ var k=w[0].toLowerCase(); if(!C6.gloss[k]) C6.gloss[k]=w[1] }) }); (Z27.st||[]).forEach(function(g){ g.new.forEach(function(n){ var k=n[0].toLowerCase(); if(!C6.gloss[k]) C6.gloss[k]=n[1] }) }) } }catch(e){} };
function z38Story(g){ if(!g._s) g._s={id:g.id,t:g.t,en:g.en+' · after unit '+g.at,pic:'',lv:0,core:1,ch:[{t:g.t,en:g.en,pic:'',new:g.new.map(function(n){ return n[0] }),lines:g.lines.map(function(l){ return {vi:l.vi,en:l.en,p:0} }),qs:g.qs}]}; return g._s }
function z38Open(g){ try{ return Z27&&Z27.on&&Z27.units.slice(0,g.at).every(function(u){ return !!z27St().d[u.id] }) }catch(e){ return false } }
function z38Unread(){ if(!Z27||!Z27.st) return null; for(var i=0;i<Z27.st.length;i++){ var g=Z27.st[i]; if(z38Open(g)&&!zRead(zChId(z38Story(g),0))) return g } return null }
var zStories38=zStories; zStories=function(){ var a=zStories38(); try{ if(!Z27||!Z27.st) return a; var g=Z27.st.filter(z38Open).map(z38Story); return g.concat(a.filter(function(s){ return !s.core })) }catch(e){ return a } };
var zRenderHome38=zRenderHome; zRenderHome=function(){ zRenderHome38(); try{ var core=$('#z27'), g=z38Unread(); if(!core||!g||core.querySelector('.z38st')) return;
  core.appendChild(h('div',{class:'z12slip z38st',style:'transform:none'},[h('span',{class:'z12lbl',text:'Truyện mới · new story'}),h('p',{style:'font-size:16px;font-family:var(--font)',text:g.t+' · '+g.en+'. Made only from the words you have learned so far.'}),h('button',{class:'btn primary wide',text:'Read it',onclick:function(){ zOpenStory(z38Story(g),0,function(){ closeSheet(); zRenderHome() }) }})])) }catch(e){} };

/* ===== 39 · audit fix 4: about 10 to 12 must-know words per unit, each learned inside its sentence; the other words are optional ===== */
var Z39={u:null};
function z39Must(u){ return u&&u.m?u.m:(u?u.w.map(function(w,i){ return i }):[]) }
function z39IsOpt(c){ try{ if(c.k27==null||!Z27) return false; var u=Z27.units[c.k27], wi=parseInt(String(c.id).split('_')[1],10)-1; return !!u&&z39Must(u).indexOf(wi)<0 }catch(e){ return false } }
function z39OptOn(u){ var k=z27St(); return !!k.optall||!!(k.opt&&k.opt[u.id]) }
var fcOn39=fcOn; fcOn=function(c){ if(!fcOn39(c)) return false; if(z39IsOpt(c)&&!z13Started(c)&&!z39OptOn(Z27.units[c.k27])) return false; return true };
var z27Unit39=z27Unit; z27Unit=function(ui,onDone){ Z39.u=Z27&&Z27.units[ui]; return z27Unit39(ui,onDone) };
function z39Mark(sent,word){ var t=String(sent), lo=t.toLowerCase(), wd=String(word).toLowerCase(), i=-1, f=0; while((f=lo.indexOf(wd,f))>=0){ var b=f?lo.charAt(f-1):' ', e=lo.charAt(f+wd.length)||' '; if(/[\s“”"'(,.!?…:;-]/.test(b)&&/[\s“”"'),.!?…:;-]/.test(e)){ i=f; break } f++ } if(i<0) return [zVi(t,18)]; return [h('div',{class:'vi z39sent',style:'font-size:18px'},[t.slice(0,i),h('b',{class:'z39hl',text:t.slice(i,i+word.length)}),t.slice(i+word.length)])] }
function z39Learn(u,onDone){ var body=zOpen(), tok=Z.tok, must=z39Must(u).map(function(i){ return u.w[i] }), opt=u.w.filter(function(w,i){ return z39Must(u).indexOf(i)<0 }), i=z115W(u,null,must.length); function alive(){ return tok===Z.tok&&!$('#sheet').hidden }
  body.appendChild(zTop('Từ mới · the words for this unit',0,null));
  function extra(){ if(!opt.length) return onDone(); body=zOpen(); body.appendChild(zTop('Từ mới · optional words',0,null)); var k=z27St(); if(!k.opt) k.opt={}; var list=h('div',{class:'stack'});
    opt.forEach(function(w){ list.appendChild(h('div',{class:'z27ex'},[h('div',{style:'flex:1;min-width:0'},[zVi(w[0],18),h('div',{class:'small muted',text:w[1]})]),zPlay(w[0])])) });
    var add=h('button',{class:'chip','aria-pressed':String(!!k.opt[u.id]),text:k.opt[u.id]?'✓ They will be in my cards':'Add these to my cards',onclick:function(){ k.opt[u.id]=k.opt[u.id]?0:1; save(); add.setAttribute('aria-pressed',String(!!k.opt[u.id])); add.textContent=k.opt[u.id]?'✓ They will be in my cards':'Add these to my cards' }});
    var all=h('button',{class:'chip','aria-pressed':String(!!k.optall),text:'Always add the extra words',onclick:function(){ k.optall=k.optall?0:1; save(); all.setAttribute('aria-pressed',String(!!k.optall)) }});
    zSwap(body,[h('span',{class:'lbl',text:'Also in this unit · optional'}),h('h1',{text:opt.length+' more words'}),h('p',{class:'muted',text:'You do not need these yet. They show up in the drills with their meaning. Add them to your cards if you want more.'}),h('div',{class:'panel'},[list]),h('div',{class:'row'},[add,all]),h('button',{class:'btn primary wide',text:'Next',onclick:onDone})]) }
  function show(){ if(!alive()) return; if(i>=must.length){ z26Quiz(must.map(function(w){ return [w[0],w[1]] }),Math.min(8,must.length),extra,'Kiểm tra · check'); return } z115W(u,i); var w=must[i], bar=$('.sess-top .bar i',body); if(bar) bar.style.width=Math.round(i/must.length*100)+'%';
    var sent=w[2]&&w[2]!==w[0]?h('div',{class:'panel z39ctx'},[h('span',{class:'lbl',text:'In a sentence'}),h('div',{class:'row',style:'flex-wrap:nowrap;align-items:center'},[h('div',{style:'flex:1;min-width:0'},z39Mark(w[2],w[0]).concat([h('div',{class:'small muted',text:w[3]||''})])),zPlay(w[2])])]):null;
    zSwap(body,[h('span',{class:'lbl',text:(i+1)+' / '+must.length+' · must-know · listen, then say the word and the sentence out loud'}),h('div',{class:'panel fcard wcard',style:'align-items:center;text-align:center'},[z12Pic(w[0],'sm'),h('div',{class:'row',style:'flex-wrap:nowrap;justify-content:center'},[fcViEl(w[0],w[0].length>14?26:40),zPlay(w[0])]),h('div',{class:'z26en',text:w[1]})]),sent,
      h('button',{class:'btn primary wide',text:'I said it · next',onclick:function(){ i++; show() }}),i>0?h('button',{class:'btn wide',text:'‹ Back',onclick:function(){ i--; show() }}):null]);
    setTimeout(function(){ if(!alive()) return; zSay(w[0],{onend:function(){ setTimeout(function(){ if(alive()&&must[i]===w&&w[2]) zSay(w[2]) },700) }}) },300) }
  show() }
var z26Learn39=z26Learn; z26Learn=function(items,onDone,title){ if(title==='Từ mới · the words for this unit'&&Z39.u&&Z39.u.w&&Z39.u.w.length===items.length){ var u=Z39.u; Z39.u=null; return z39Learn(u,onDone) } return z26Learn39(items,onDone,title) };

/* ===== 40 · audit fix 5: the Say step records 3 lines, shows your pitch line next to the model, and sends them to the teacher; the teacher's tone marks come back as practice ===== */
var Z40={rec:3};
z27Say=function(list,next,score){ var body=zOpen(), tok=Z.tok, i=0, ui=-1, ref='s'+Date.now(), sent=0; function alive(){ return tok===Z.tok&&!$('#sheet').hidden }
  try{ ui=Z27.units.indexOf(Z39.last||null) }catch(e){}
  body.appendChild(zTop('Nói · say it in Vietnamese',0,null));
  function show(){ if(!alive()) return; if(i>=list.length) return next(); var s=list[i], out=h('div',{class:'stack'}), bar=$('.sess-top .bar i',body), rec=i<Z40.rec, model=[];
    var clip=z13Clip(s[0]); if(clip&&rec) loadBundle(clip[0]).then(function(ab){ return z13Decode(ab.slice(clip[1],clip[1]+clip[2])) }).then(function(b){ model=z13Pitch(b) }).catch(function(){});
    var btn=h('button',{class:'btn primary wide',text:'I said it · show me',onclick:function(){ btn.remove(); zSay(s[0]);
      out.appendChild(h('div',{class:'panel rf-reveal'},[h('div',{class:'row',style:'flex-wrap:nowrap;justify-content:center'},[zVi(s[0],22),zPlay(s[0])]),h('div',{class:'small muted',text:rec?'Now record it, copying the voice. It goes to your teacher.':'Say it once more with the voice.'})]));
      var graph=h('div',{}), mark=h('div',{class:'row'},[h('button',{class:'btn primary',style:'flex:1',text:'I had it',onclick:function(){ if(i<z115N(list)){ score.s++; score.sn++ } i++; show() }}),h('button',{class:'btn',style:'flex:1',text:'Not yet',onclick:function(){ if(i<z115N(list)) score.sn++; z115Again(false,list,i); i++; show() }})]);
      if(rec){ var r=z36Rec(function(bl){ graph.innerHTML=''; if(!bl) return; sent++;
          try{ zRecSave({kind:'unit',ref:ref,target:s[0],prompt:(ui>=0?'Unit '+(ui+1)+' · ':'')+'say it: '+s[1],ok:true,score:0,heard:'',ms:0},bl) }catch(e){}
          bl.arrayBuffer().then(z13Decode).then(function(b){ graph.appendChild(z13Graph(model,z13Pitch(b))) }).catch(function(){ graph.appendChild(h('p',{class:'small muted',text:'Could not draw the pitch line for this recording.'})) }) });
        out.appendChild(h('div',{class:'panel'},[h('span',{class:'lbl',text:'Record · '+(i+1)+' of '+Math.min(Z40.rec,list.length)+' for your teacher'}),r.el,graph])); }
      out.appendChild(mark) }}); if(bar) bar.style.width=Math.round(i/list.length*100)+'%';
    zSwap(body,[h('span',{class:'lbl',text:z115Lab(i,list)+' · say it out loud first'}),h('div',{class:'panel',style:'align-items:center;text-align:center'},[h('h1',{style:'font-size:24px',text:s[1]})]),btn,out]) }
  show() };
var z27Unit40=z27Unit; z27Unit=function(ui,onDone){ Z39.last=Z27&&Z27.units[ui]; return z27Unit40(ui,onDone) };
/* teacher tone marks: a note that starts "Tone to fix:" comes back as a shadowing round on Today */
function z40Fixes(){ var seen={}, out=[]; try{ (ACCN||[]).forEach(function(n){ if(!/^Tone to fix:/.test(n.text||'')||!n.about) return; var k=n.about; if(seen[k]) return; seen[k]=1; if((S.set.tf40||{})[n.t]) return; out.push(n) }) }catch(e){} return out.slice(0,8) }
var zRenderHome40=zRenderHome; zRenderHome=function(){ zRenderHome40(); try{ var el=$('#z-home'), fx=z40Fixes(); if(!el||!fx.length||el.querySelector('#z40fix')) return; var at=el.querySelector('#z27');
  var box=h('div',{class:'z12slip',id:'z40fix',style:'transform:none'},[h('span',{class:'z12lbl',text:'Thầy cô · tones to fix'}),h('p',{style:'font-size:16px;font-family:var(--font)',text:'Your teacher marked '+fx.length+' line'+(fx.length>1?'s':'')+' where a tone was off. Copy each one and watch your pitch line.'}),
    h('div',{class:'small muted',text:fx.map(function(n){ return n.text.replace(/^Tone to fix:\s*/,'')+' → '+n.about }).join(' · ')}),
    h('button',{class:'btn primary wide',text:'Fix them now',onclick:function(){ z13Shadow(function(){ if(!S.set.tf40) S.set.tf40={}; fx.forEach(function(n){ S.set.tf40[n.t]=1 }); save(); closeSheet(); zRenderHome() },fx.length,fx.map(function(n){ return {vi:n.about,en:'',xv:n.about,xe:n.text.replace(/^Tone to fix:\s*/,'Tone to fix: ')} })) }})]);
  if(at&&at.parentNode===el) el.insertBefore(box,at.nextSibling); else el.insertBefore(box,el.firstChild) }catch(e){} };

/* ===== 41 · audit fix 6: "Ngoài đường · on the street": how Saigon people actually say it, on the How-it-works screen of every unit ===== */
function z41Street(u){ if(!u||!u.street||!u.street.length) return null; var box=h('div',{class:'panel z41st'},[h('span',{class:'lbl',text:'Ngoài đường · on the street in Saigon'}),h('p',{class:'small muted',text:'What you will actually hear. Learn the course form first; understand these.'})]);
  u.street.forEach(function(s){ box.appendChild(h('div',{class:'z41row'},[h('div',{style:'flex:1;min-width:0'},[zVi(s[0],19),h('div',{class:'small muted',text:'Course: '+s[1]+' · '+s[2]}),s[3]?h('div',{class:'small z41note',text:s[3]}):null]),zPlay(s[0])])) }); return box }
var z27Gram41=z27Gram; z27Gram=function(u,ui,next){ z27Gram41(u,ui,next); try{ var ex=$('#sheet-body .z27exs'), st=z41Street(u); if(ex&&st&&!$('#sheet-body .z41st')) ex.parentNode.insertBefore(st,ex.nextSibling) }catch(e){} };

/* ===== 42 · audit fix 7: who is who. The welcome asks how people should address you; questions to a woman use chị (and chồng, bạn trai) ===== */
var Z42={last:''};
function z42F(){ return S.set.g42==='f' }
function z42Q(t){ if(!z42F()||!t) return t; var w=String(t).split(/(\s+)/);
  for(var i=0;i<w.length;i++){ var m=/^([“"(]*)(anh|Anh)([.,!?…”")]*)$/.exec(w[i]); if(!m) continue; var prev=(w[i-2]||'').toLowerCase(), next=(w[i+2]||'');
    if(/^(tiếng|người|nước)$/.test(prev)||/^(ấy|trai|ta)\b/i.test(next)||(/^[A-ZĐ]/.test(next)&&!/^(Có|Là)$/.test(next))) continue; w[i]=m[1]+(m[2]==='Anh'?'Chị':'chị')+m[3] }
  return w.join('').replace(/(^|[\s“"(])vợ(?=[\s.,!?…”")]|$)/g,'$1chồng').replace(/bạn gái/g,'bạn trai') }
function z42Apply(){ var key=(S.set.g42||'')+'|'+(Z29?1:0)+'|'+(typeof C6!=='undefined'&&C6.pairs?1:0)+'|'+FC.length; if(key===Z42.last) return; Z42.last=key;
  try{ if(Z29){ (Z29.daily&&Z29.daily.q||[]).forEach(function(q){ if(q._o==null) q._o=q[0]; q[0]=z42Q(q._o) }); (Z29.speak||[]).forEach(function(t){ (t.q||[]).forEach(function(q){ if(q._o==null) q._o=q[0]; q[0]=z42Q(q._o) }) }) } }catch(e){}
  try{ (C6.pairs||[]).forEach(function(p){ if(p._o==null) p._o=p.q; p.q=z42Q(p._o) }) }catch(e){}
  try{ FC.forEach(function(c){ if(c.c!=='dq') return; if(c._o==null) c._o=c.vi; c.vi=z42Q(c._o) }) }catch(e){} }
var zRenderHome42=zRenderHome; zRenderHome=function(){ try{ z42Apply() }catch(e){} zRenderHome42() };
var z26Ask42=z26Ask; z26Ask=function(){ var box=z26Ask42(), r=h('div',{class:'row',style:'gap:8px'}), opts=[['m','As a man','People call you anh'],['f','As a woman','People call you chị']];
  opts.forEach(function(o){ r.appendChild(h('button',{class:'z26opt',style:'flex:1','aria-pressed':String(S.set.g42===o[0]),onclick:function(){ S.set.g42=o[0]; save(); Z42.last=''; z42Apply(); [].forEach.call(r.children,function(x,i){ x.setAttribute('aria-pressed',String(opts[i][0]===o[0])) }) }},[h('b',{text:o[1]}),h('span',{class:'small muted',text:o[2]})])) });
  return h('div',{class:'stack'},[h('div',{class:'panel'},[h('span',{class:'lbl',text:'How should people address you?'}),r,h('p',{class:'small muted',text:'Vietnamese has no plain "you". The app asks you questions the way people in Saigon would.'})]),box]) };

/* ===== 43 · audit fix 8: teaching pictures. Saigon tone chart, vowel chart, who-is-who ladder, time line, where the tone mark goes ===== */
function z43Svg(w,hh,inner,label){ var d=h('div',{class:'z43g'}); d.innerHTML='<svg viewBox="0 0 '+w+' '+hh+'" role="img" aria-label="'+label+'">'+inner+'</svg>'; return d }
function z43Tones(){ var X0=56, X1=330, Y=function(l){ return 176-(l-1)*36 }, o='', T=[['ngang','ma','#3A8C8C',[[0,3.3],[1,3.3]]],['huyền','mà','#7A6BB0',[[0,2.4],[1,1.2]]],['sắc','má','#B5432B',[[0,3],[.35,3.2],[1,5]]],['hỏi = ngã','mả · mã','#E8A33A',[[0,2.4],[.45,1.2],[1,3.8]]],['nặng','mạ','#5E7F3A',[[0,2.1],[.4,1.1],[.62,1.6]]]];
  for(var l=1;l<=5;l++) o+='<line x1="'+X0+'" x2="'+X1+'" y1="'+Y(l)+'" y2="'+Y(l)+'" stroke="currentColor" stroke-opacity=".15"/><text x="'+(X0-10)+'" y="'+(Y(l)+4)+'" font-size="11" text-anchor="end" fill="currentColor" opacity=".6">'+(l===5?'5 high':l===1?'1 low':l)+'</text>';
  T.forEach(function(t,i){ var pts=t[3].map(function(q){ return [X0+14+q[0]*(X1-X0-104),Y(q[1])] }), d='M'+pts[0][0]+' '+pts[0][1]; for(var k=1;k<pts.length;k++){ var a=pts[k-1], b=pts[k]; d+=' Q'+((a[0]+b[0])/2)+' '+(k===1&&pts.length>2?b[1]:a[1])+' '+b[0]+' '+b[1] }
    var e=pts[pts.length-1]; o+='<path d="'+d+'" fill="none" stroke="'+t[2]+'" stroke-width="5" stroke-linecap="round"/><circle cx="'+e[0]+'" cy="'+e[1]+'" r="4" fill="'+t[2]+'"/>';
    o+='<text x="'+(X1-62)+'" y="'+(30+i*30)+'" font-size="13" fill="'+t[2]+'" font-weight="700">'+t[1]+'</text><text x="'+(X1-62)+'" y="'+(44+i*30)+'" font-size="10.5" fill="currentColor" opacity=".75">'+t[0]+'</text>' });
  var box=z43Svg(340,196,o,'Saigon tones drawn as pitch lines'); box.appendChild(h('p',{class:'small muted',text:'How the voice moves in Saigon speech: high is up, low is down. Hỏi and ngã sound the same here. Nặng is low and short and lifts a little at the end. A rough guide for your ear; your teacher has the last word.'})); return box }
function z43Vowels(){ var o='<path d="M40 24 L290 24 L250 176 L110 176 Z" fill="none" stroke="currentColor" stroke-opacity=".25" stroke-width="2"/>', V=[['i',52,30,0],['ư',172,30,0],['u',282,30,1],['ê',78,82,0],['ơ  â',170,82,0],['ô',266,82,1],['e',100,134,0],['o',254,134,1],['a  ă',176,170,0]];
  V.forEach(function(v){ o+=(v[3]?'<circle cx="'+v[1]+'" cy="'+(v[2]-5)+'" r="15" fill="none" stroke="#B5432B" stroke-width="2" stroke-dasharray="3 3"/>':'')+'<text x="'+v[1]+'" y="'+v[2]+'" font-size="20" font-weight="700" text-anchor="middle" fill="currentColor">'+v[0]+'</text>' });
  o+='<text x="40" y="196" font-size="10.5" fill="currentColor" opacity=".7">tongue forward</text><text x="290" y="196" font-size="10.5" text-anchor="end" fill="currentColor" opacity=".7">tongue back</text><text x="8" y="40" font-size="10.5" fill="currentColor" opacity=".7">closed</text><text x="8" y="176" font-size="10.5" fill="currentColor" opacity=".7">open</text>';
  var box=z43Svg(320,204,o,'Vowel chart'); box.appendChild(h('p',{class:'small muted',text:'Where the tongue is for each vowel. Top: mouth nearly closed; bottom: open. Circled ones (u, ô, o) have round lips; ư and ơ are said with flat lips in the same place. â is a short ơ, ă is a short a.'})); return box }
function z43Family(){ var rows=[['ông · bà','your grandparents’ age','cháu (or con)',3],['bác','older than your parents','cháu',2],['chú · cô','your parents’ age','cháu (or con)',2],['anh · chị','a bit older than you','em',1],['bạn','your age, a friend','mình · tôi',1],['em','younger than you','anh · chị',0]], box=h('div',{class:'z43g z43fam'},[h('div',{class:'z43famh'},[h('span',{text:'You call them'}),h('span',{text:'who'}),h('span',{text:'You call yourself'})])]);
  rows.forEach(function(r){ var dots=h('span',{class:'z43age','aria-hidden':'true'}); for(var k=0;k<4;k++) dots.appendChild(h('i',{class:k<=r[3]?'on':''}));
    box.appendChild(h('div',{class:'z43famr'},[h('b',{text:r[0]}),h('span',{class:'small muted'},[dots,' '+r[1]]),h('b',{class:'z43me',text:r[2]})])) });
  box.appendChild(h('p',{class:'small muted',text:'Older people at the top. Not sure? Go one row up: it is polite. To staff and strangers about your age, anh / chị and em are safe.'})); return box }
function z43Time(){ var o='<line x1="12" x2="322" y1="70" y2="70" stroke="currentColor" stroke-width="3" stroke-opacity=".5"/><path d="M314 62 L326 70 L314 78" fill="none" stroke="currentColor" stroke-width="3" stroke-opacity=".5"/><circle cx="170" cy="70" r="9" fill="#B5432B"/><text x="170" y="100" text-anchor="middle" font-size="12" fill="currentColor">now</text>';
  [['đã',28,'#7A6BB0','past'],['rồi',72,'#7A6BB0','already'],['vừa',116,'#3A8C8C','just now'],['đang',170,'#B5432B','right now'],['sắp',222,'#E8A33A','about to'],['sẽ',282,'#5E7F3A','will']].forEach(function(t){ o+='<text x="'+t[1]+'" y="50" text-anchor="middle" font-size="16" font-weight="700" fill="'+t[2]+'">'+t[0]+'</text><text x="'+t[1]+'" y="'+(t[0]==='đang'?118:100)+'" text-anchor="middle" font-size="10.5" fill="currentColor" opacity=".75">'+(t[0]==='đang'?'':t[3])+'</text><line x1="'+t[1]+'" x2="'+t[1]+'" y1="58" y2="66" stroke="'+t[2]+'" stroke-width="3"/>' });
  o+='<text x="12" y="140" font-size="12" fill="currentColor">vừa = mới = just · chưa = not yet: Ăn chưa? → Chưa. / Rồi.</text>';
  var box=z43Svg(340,150,o,'Time line for đã, rồi, vừa, đang, sắp, sẽ'); box.appendChild(h('p',{class:'small muted',text:'Vietnamese verbs never change. These little words in front (or rồi at the end) tell you when. Often people leave them out when the time is clear.'})); return box }
function z43Marks(){ var ex=[['má','one vowel: on it'],['ở · ấy · cũng','a vowel with a hat or horn (ă â ê ô ơ ư) takes it'],['tiền · muốn · người','a pair before a final consonant: on the second vowel'],['của · mía · hai','a pair at the end of the word: on the first vowel'],['hoà / hòa · thuỷ / thủy','oa, oe, uy: both spellings are seen in Saigon']], box=h('div',{class:'z43g z43mk'});
  ex.forEach(function(e){ box.appendChild(h('div',{class:'z43mkr'},[h('div',{class:'z43mkw'},[colorize(e[0],true)]),h('span',{class:'small muted',text:e[1]})])) });
  box.appendChild(h('p',{class:'small muted',text:'Where the tone mark sits. You hear the tone on the whole syllable; the mark just has a fixed home.'})); return box }
function z43For(title){ if(title==='The six tones') return z43Tones(); if(title==='Two kinds of marks') return z43Marks(); if(/No single word for/.test(title)) return z43Family(); return null }
var z27Gram43=z27Gram; z27Gram=function(u,ui,next){ z27Gram43(u,ui,next); try{ var ex=$('#sheet-body .z27exs'); if(!ex||$('#sheet-body .z43g')) return; var g=u.id==='u51'?z43Family():(['u08','u09','u10','u11','u24','u45'].indexOf(u.id)>=0?z43Time():null); if(g) ex.parentNode.insertBefore(g,ex) }catch(e){} };
var renderTones43=renderTones; renderTones=function(){ renderTones43(); try{ var v=$('#v-tones'); if(v&&!v.querySelector('.z43g')){ var at=v.querySelector('h1,h2'); var wrap=h('div',{class:'stack'},[z43Tones(),z43Marks()]); if(at&&at.parentNode) at.parentNode.insertBefore(wrap,at.nextSibling); else v.insertBefore(wrap,v.firstChild) } }catch(e){} };
var z25Mouth43=z25Mouth; z25Mouth=function(){ z25Mouth43(); setTimeout(function(){ try{ var b=$('#sheet-body'), h1=b&&b.querySelector('h1'); if(b&&h1&&!b.querySelector('.z43g')) h1.parentNode.insertBefore(z43Vowels(),h1.nextSibling.nextSibling) }catch(e){} },60) };
var vanOpen43=vanOpen; vanOpen=function(g,onDone){ vanOpen43(g,onDone); try{ if(!g||!/^[aăâeêioôơuư ·]+$/.test(String(g.t||''))) return; var b=$('#sheet-body'); if(b&&!b.querySelector('.z43g')){ var top=b.querySelector('.sess-top'); var d=h('details',{class:'z43det'},[h('summary',{class:'small',text:'Vowel chart: where your tongue goes'}),z43Vowels()]); if(top&&top.nextSibling) b.insertBefore(d,top.nextSibling); else b.appendChild(d) } }catch(e){} };

/* ===== 44 · audit fix 9: level checks. When the A1 (or A2) units are done: 20 listening items and a recorded 8-question interview; the teacher marks it and opens the next level ===== */
var Z44={can:{A1:['Introduce yourself (name, country, job, where you live)','Answer the everyday questions people ask you','Order food and drinks, ask the price','Ask simple questions (gì, đâu, ai, mấy, bao nhiêu)','Understand slow, clear speech about yourself','Tones clear enough to be understood'],A2:['Talk about what you did and what you plan to do','Describe people and places','Shop and bargain, pay','Explain a problem at a pharmacy or doctor','Handle a phone call or a Grab pickup','Give a reason (vì … nên …) and an opinion (tôi thấy …)']}};
function z44St(){ var k=z27St(); if(!k.lc44||typeof k.lc44!=='object') k.lc44={}; return k.lc44 }
function z44Pool(lv){ var out=[]; try{ Z27.sent.forEach(function(s){ var u=Z27.units[s[2]]; if(u&&u.lv===lv&&s[0].split(/\s+/).length>=3&&s[0].split(/\s+/).length<=9) out.push(s) }) }catch(e){} return out }
function z44Qs(lv){ var q=[]; try{ q=(Z29&&Z29.daily&&Z29.daily.q||[]).map(function(x){ return [x[0],x[1]] }) }catch(e){} if(lv==='A2') q=[['Cuối tuần rồi anh làm gì?','What did you do last weekend?'],['Năm sau anh định làm gì?','What do you plan to do next year?'],['Nhà anh ở đâu? Nhà anh như thế nào?','Where do you live? What is it like?'],['Anh thích Sài Gòn không? Tại sao?','Do you like Saigon? Why?'],['Lần cuối anh bị bệnh, anh làm gì?','The last time you were sick, what did you do?'],['Anh đi chợ hay siêu thị? Anh mua gì?','Do you shop at the market or the supermarket? What do you buy?'],['Bạn thân của anh là người như thế nào?','What is your best friend like?'],['Anh học tiếng Việt như thế nào?','How do you learn Vietnamese?']].map(function(x){ return [z42Q(x[0]),x[1]] }); return q.slice(0,8) }
function z44Open(lv,onDone){ var body=zOpen(), tok=Z.tok, pool=z7Shuffle(z44Pool(lv).slice()), items=pool.slice(0,20), i=0, right=0, qs=z44Qs(lv), qi=0, recs=0, ref='lc'+lv+Date.now(); function alive(){ return tok===Z.tok&&!$('#sheet').hidden }
  function fin(){ if(onDone) onDone(); else { closeSheet(); zRenderHome() } }
  body.appendChild(zTop('Kiểm tra '+lv+' · level check',0,null));
  function intro(){ zSwap(body,[h('span',{class:'lbl',text:'About 15 minutes'}),h('h1',{text:'The '+lv+' check'}),h('p',{class:'muted',text:'Two parts. 1: hear 20 sentences and pick what each one means. 2: answer 8 questions out loud; your answers are recorded and go to your teacher, who marks the check and opens the next level.'}),h('button',{class:'btn primary wide',text:'Start part 1',onclick:listen}),h('button',{class:'btn wide',text:'Not now',onclick:fin})]) }
  function listen(){ if(!alive()) return; if(i>=items.length) return speakIntro(); var s=items[i], opts=[s], tries=0, done=false, bar=$('.sess-top .bar i',body); if(bar) bar.style.width=Math.round(i/(items.length+qs.length)*100)+'%';
    while(opts.length<3&&tries++<80){ var o=pool[Math.floor(Math.random()*pool.length)]; if(o&&!opts.some(function(x){ return x[1]===o[1] })) opts.push(o) } opts=z7Shuffle(opts);
    var out=h('div',{class:'stack'}), list=h('div',{class:'stack'}); opts.forEach(function(o){ var b=h('button',{class:'btn wide z13opt',text:o[1],onclick:function(){ if(done) return; done=true; if(o===s){ right++; b.classList.add('good') } else b.classList.add('bad'); out.appendChild(h('div',{class:'panel'},[zVi(s[0],18),h('div',{class:'small muted',text:s[1]})])); out.appendChild(h('button',{class:'btn primary wide',text:'Next',onclick:function(){ i++; listen() }})) }}); list.appendChild(b) });
    zSwap(body,[h('span',{class:'lbl',text:'Part 1 · '+(i+1)+' / '+items.length+' · listen, then pick the meaning'}),h('div',{class:'panel',style:'align-items:center'},[h('button',{class:'fcbig',html:PLAY_ICON,'aria-label':'Play the sentence',onclick:function(){ zSay(s[0]) }})]),list,out]); setTimeout(function(){ if(alive()) zSay(s[0]) },300) }
  function speakIntro(){ zSwap(body,[h('span',{class:'lbl',text:'Part 1 done · '+right+' / '+items.length}),h('h1',{text:'Part 2: answer out loud'}),h('p',{class:'muted',text:'You will hear '+qs.length+' questions. Tap Record, answer in a full sentence, tap Stop. Say as much as you can; mistakes are fine. Your teacher listens to these.'}),h('button',{class:'btn primary wide',text:'Start part 2',onclick:speak})]) }
  function speak(){ if(!alive()) return; if(qi>=qs.length) return end(); var q=qs[qi], bar=$('.sess-top .bar i',body), got=false; if(bar) bar.style.width=Math.round((items.length+qi)/(items.length+qs.length)*100)+'%';
    var r=z36Rec(function(bl){ if(!bl) return; if(!got){ got=true; recs++ } try{ zRecSave({kind:'check',ref:ref,target:q[0],prompt:lv+' check · '+q[0],ok:true,score:0,heard:'',ms:0},bl) }catch(e){} });
    zSwap(body,[h('span',{class:'lbl',text:'Part 2 · '+(qi+1)+' / '+qs.length}),h('div',{class:'panel',style:'align-items:center;text-align:center'},[h('div',{class:'row',style:'flex-wrap:nowrap;justify-content:center'},[zVi(q[0],22),zPlay(q[0])]),h('details',{},[h('summary',{class:'small',text:'English'}),h('p',{class:'small muted',text:q[1]})])]),r.el,
      h('button',{class:'btn primary wide',text:'Next question',onclick:function(){ r.stop(); qi++; speak() }})]); setTimeout(function(){ if(alive()) zSay(q[0]) },300) }
  function end(){ var st=z44St(); st[lv]={t:Date.now(),l:right,ln:items.length,s:recs,sn:qs.length}; zDay('chk'); tick(); save(); try{ accPush(true) }catch(e){}
    zSwap(body,[h('div',{class:'panel',style:'align-items:center;text-align:center'},[h('span',{class:'lbl',text:lv+' check done'}),h('div',{class:'score',text:right+' / '+items.length}),h('p',{class:'muted',text:'Listening score. '+recs+' of '+qs.length+' answers recorded'+(ACC&&ACC.code?' and sent to your teacher.':'. Get your code on the Progress page so your teacher can hear them.')+' Your teacher will mark the check and tell you what to work on.'}),h('button',{class:'btn primary wide',text:'Done',onclick:fin})])]) }
  if(items.length<6){ zSwap(body,[h('p',{text:'Not enough material yet for this check.'}),h('button',{class:'btn wide',text:'Close',onclick:fin})]); return }
  intro() }
function z44Due(){ try{ if(!Z27||!Z27.on||z26On()) return null; var st=z44St(); if(z27LvDone('A1')&&!st.A1) return 'A1'; if(z27LvDone('A2')&&!st.A2) return 'A2' }catch(e){} return null }
var zRenderHome44=zRenderHome; zRenderHome=function(){ zRenderHome44(); try{ var core=$('#z27'), lv=z44Due(); if(!core||!lv||core.querySelector('.z44c')) return;
  core.insertBefore(h('div',{class:'z12slip z44c',style:'transform:none'},[h('span',{class:'z12lbl',text:'Kiểm tra '+lv+' · level check'}),h('p',{style:'font-size:16px;font-family:var(--font)',text:'You have finished the '+lv+' units. Take the '+lv+' check (about 15 minutes): 20 listening items and 8 questions to answer out loud for your teacher.'}),h('button',{class:'btn primary wide',text:'Take the '+lv+' check',onclick:function(){ z44Open(lv) }})]),core.firstChild.nextSibling) }catch(e){} };

/* ===== 48 · welcome questions → a personal path, a daily dose and why; Home plan card; 4-week re-check; shown to the teacher ===== */
var Z48={
  why:[['live','I live or work in Vietnam','Daily life here'],['family','My partner or their family','To really talk with them'],['work','For work','Colleagues, clients, meetings'],['travel','Travel','Trips around Vietnam'],['me','Just for me','I love the language or the place']],
  goal:[['around','Get around on my own','Order, Grab, shop, ask the way'],['chat','Small talk with locals','Neighbours, drivers, people at the café'],['family','Talk with my partner’s family','Greetings, meals, the questions they ask'],['work','Talk at work','Introduce myself, meetings, small talk']],
  can:{around:['Order food and drinks and ask the price','Tell a Grab driver where to go and where to stop','Buy at the market: how much, cheaper, I’ll take it','Ask where something is and understand the answer','Say you don’t understand and ask them to say it again slowly'],
    chat:['Say who you are, where you’re from, what you do, where you live','Answer the everyday questions people ask you','Ask the same questions back','Talk about your day: what you did, what you’ll do','Keep a 3-minute chat going with a neighbour or driver'],
    family:['Greet each family member with the right word (ông, bà, cô, chú, anh, chị, em)','Introduce yourself and your work to the family','Answer questions about your family and your plans','Praise the food and say thank you properly','Follow slow family chat about food, home and plans'],
    work:['Introduce yourself and your role','Talk about times, days and dates for meetings','Ask simple questions and check you understood','Explain a simple problem and ask for help','Small talk with colleagues at lunch']},
  around:[['yes','Yes, every day','I live here or with Vietnamese speakers'],['some','Sometimes','A few times a week'],['no','Not really','Only in class and in the app']],
  sit:[['nhahang','Café, restaurant'],['grab','Grab, taxi'],['market','Market, shops'],['suachua','Landlord, repairs'],['nhathuoc','Pharmacy, doctor'],['ramat','Partner’s family'],['hangxom','Neighbours'],['office','Office, colleagues'],['phonggym','Gym'],['cattoc','Haircut']],
  hard:[['tones','Tones','Hearing them or saying them'],['fast','Fast speech','I can’t catch what people say'],['remember','Remembering words','They don’t stick'],['shy','Nervous to speak','I freeze or switch to English']],
  when:[['am','Morning'],['commute','Commute'],['lunch','Lunch break'],['pm','Evening']],
  buddy:[['partner','My partner'],['friends','Friends'],['work','Colleagues'],['none','No one yet']],
  tried:[['apps','Apps (Duolingo, etc.)'],['class','A class or school'],['tutor','A private tutor'],['video','YouTube, podcasts'],['none','Nothing yet']],
  mins:[[10,'10 min','Busy days'],[30,'30 min','Steady'],[60,'60 min','Recommended'],[90,'90 min','Fast track']],
  days:[3,4,5,6,7], cls:[[0,'None'],[1,'1'],[2,'2'],[3,'3 or more']],
  fcn:{10:5,30:10,60:15,90:20}, A1:150, A2:420 };
function z48St(){ var s=S.set.in48; if(!s||typeof s!=='object'||Array.isArray(s)) s=S.set.in48={}; ['sit','hard','tried','r'].forEach(function(k){ if(!Array.isArray(s[k])) s[k]=[] }); return s }
function z48Done(){ return !!(S.set.in48&&S.set.in48.t) }
function z48Lb(list,v){ for(var i=0;i<list.length;i++) if(list[i][0]===v) return list[i][1]; return '' }
function z48Path(s){ s=s||z48St(); if(S.set.lvl0==='zero'&&!(z26St().fin)) return 'sounds'; if(s.why==='family'||s.goal==='family') return 'family'; if(s.around==='yes'&&(s.why==='live'||s.goal==='around'||s.goal==='chat')) return 'here'; return 'steady' }
var Z48P={sounds:['Sounds first','You start from zero, so the first 2–3 weeks are the sounds: tones, vowels and your first words, step by step with your teacher. Then the course opens.'],
  here:['Living here','You hear Vietnamese every day, so the street is your classroom. Each week you take one thing from the app and try it outside, and the real-life situations you picked come first.'],
  family:['Family','You want to talk with people you love. Family words and how to address each person come early, then everyday chat and short stories you can retell at dinner.'],
  steady:['Steady','The course in order, a little every day. Cards for words, lessons for grammar, speaking every day, and your teacher each week.']};
function z48Hours(s){ var m=s.mins||60, d=s.days||6, c=s.cls||0; return Math.max(0.5,m/60*d+c*1.5) }
function z48Months(h,hrs){ var w=h/hrs; return w<9?Math.max(1,Math.round(w))+' weeks':Math.round(w/4.33)+' months' }
function z48Dose(s){ var m=s.mins||60, n=Z48.fcn[m]||15, cards=m<=10?m:Math.round(m*(m>=90?0.25:m>=60?0.35:0.5)/5)*5, sp=s.when;
  var split=m<=10?'All 10 minutes on cards. Add listening in dead time: the commute, the gym, washing up.':m<=30?'About '+cards+' minutes of cards, then '+(m-cards)+' minutes of lesson and speaking.':(sp==='am'||sp==='commute'?'Morning: cards (about '+cards+' min). Evening: lesson and speaking (about '+(m-cards)+' min).':'Two short sittings beat one long one: cards first (about '+cards+' min), the lesson and speaking later (about '+(m-cards)+' min).');
  return {n:n,split:split} }
function z48Why(s){ var m=s.mins||60, out=['Short and daily beats long and rare. Memory holds when practice is spread out, and the cards are built around coming back each day. Six days a week, one day off.','Each new card turns into about 8–10 reviews over the next month, so new cards set your daily load, not minutes. '+Z48.fcn[m]+' new cards a day fits '+m+' minutes and keeps the pile from growing.'];
  if(m<=10) out.push('10 minutes is the floor: less than that and reviews pile up faster than you clear them.'); if(m>=90) out.push('Past about 20 new cards a day, more cards bring burnout, not progress. Your extra time goes to listening and stories instead.');
  if(s.hard.indexOf('shy')>=0) out.push('You said speaking makes you nervous, so every day has a little speaking, alone with the app first, then with your teacher. Small and often is how the nerves go.');
  if(s.hard.indexOf('fast')>=0) out.push('You said fast speech is hard, so use the hands-free listening on the commute or at the gym. Ears need hours, not effort.');
  if(s.hard.indexOf('tones')>=0) out.push('You said tones are hard: do the say-it step out loud every time and look at your pitch line. Your teacher hears your recordings each week.');
  if(s.hard.indexOf('remember')>=0) out.push('You said words don’t stick: never skip a day of cards, even 5 minutes. Missing days is what makes words fall out.');
  return out }
function z48Est(s){ var hrs=z48Hours(s), pre=S.set.lvl0==='more'?60:S.set.lvl0==='some'?20:0, a1=Math.max(10,Z48.A1-pre), a2=Math.max(20,Z48.A2-pre), r={hrs:hrs,a1:z48Months(a1,hrs),a2:z48Months(a2,hrs)};
  if(s.ev&&s.evd){ var wk=(new Date(s.evd).getTime()-Date.now())/(7*DAY); if(wk>0){ var got=wk*hrs+pre; r.ev='By '+s.ev+' ('+new Date(s.evd).toLocaleDateString()+'), at this pace you’ll have about '+Math.round(wk*hrs)+' hours in. '+(got>=Z48.A2?'That’s A2: you can handle most everyday talk.':got>=Z48.A1?'That’s past A1: the basics, everyday questions and simple chat.':got>=Z48.A1*0.5?'That’s halfway to A1: greetings, introducing yourself, ordering, the most common questions.':'That’s the start: sounds, greetings and a few key phrases. More minutes a day would get you further.') } }
  return r }
function z48Apply(){ var s=z48St(); if(!s.t) return; try{ if(s.mins) S.set.mins=s.mins; if(s.mins&&Z48.fcn[s.mins]) S.set.fcn=Z48.fcn[s.mins] }catch(e){} try{ z48Sit() }catch(e){} }
function z48Sit(){ var s=z48St(); if(!Z18||!Z18.s||!Z18.s.length) return; var pick=s.sit||[]; if(z48Path(s)==='family'||pick.indexOf('ramat')>=0){ var i=Z37.personal.indexOf('ramat'); if(i>=0) Z37.personal.splice(i,1) }
  Z18.s.sort(function(a,b){ var x=pick.indexOf(a.id), y=pick.indexOf(b.id); return (x<0?99:x)-(y<0?99:y) }) }
function z48Open(){ var s=z48St(), body=zOpen(), step=0, tmp=JSON.parse(JSON.stringify(s)); delete tmp.t;
  body.appendChild(zTop('Kế hoạch · your plan',0,null));
  function one(list,key,sub){ var r=h('div',{class:'stack'}); list.forEach(function(o){ r.appendChild(h('button',{class:'z26opt','aria-pressed':String(tmp[key]===o[0]),onclick:function(){ tmp[key]=o[0]; draw() }},[h('b',{text:o[1]}),o[2]?h('span',{class:'small muted',text:o[2]}):null])) }); return r }
  function many(list,key){ var r=h('div',{class:'z48chips'}); list.forEach(function(o){ var on=tmp[key].indexOf(o[0])>=0; r.appendChild(h('button',{class:'z48chip','aria-pressed':String(on),onclick:function(){ var a=tmp[key], i=a.indexOf(o[0]); if(i>=0) a.splice(i,1); else { if(o[0]==='none') a.length=0; else { var j=a.indexOf('none'); if(j>=0) a.splice(j,1) } a.push(o[0]) } draw() }},[h('b',{text:o[1]}),o[2]?h('span',{class:'small muted',text:' · '+o[2]}):null])) }); return r }
  function rate(key,label){ var r=h('div',{class:'z48rate'}); [1,2,3,4,5].forEach(function(n){ r.appendChild(h('button',{class:'z48chip','aria-pressed':String(tmp[key]===n),text:String(n),onclick:function(){ tmp[key]=n; draw() }})) }); return h('div',{class:'stack',style:'gap:6px'},[h('b',{text:label}),r]) }
  if(!tmp.why) tmp.why=''; ['sit','hard','tried'].forEach(function(k){ if(!Array.isArray(tmp[k])) tmp[k]=[] });
  var Q=[
    {q:'Why are you learning Vietnamese?',ok:function(){ return !!tmp.why },el:function(){ return one(Z48.why,'why') }},
    {q:'Have you studied Vietnamese before?',ok:function(){ return !!S.set.lvl0 },el:function(){ return z26Ask() }},
    {q:'In 3 months, what do you most want to be able to do?',sub:'This becomes your main goal. You can change it any time.',ok:function(){ return !!tmp.goal },el:function(){ return one(Z48.goal,'goal') }},
    {q:'Where are you now? 1 = not at all, 5 = easily.',ok:function(){ return tmp.ear&&tmp.spk },el:function(){ return h('div',{class:'stack'},[rate('ear','Understanding people when they talk to you'),rate('spk','Saying what you want to say')]) }},
    {q:'Do you hear Vietnamese around you every day?',ok:function(){ return !!tmp.around },el:function(){ return one(Z48.around,'around') }},
    {q:'Which of these do you face most weeks?',sub:'Pick as many as you like. These come first in the real-life situations.',ok:function(){ return true },el:function(){ return many(Z48.sit,'sit') }},
    {q:'What’s hardest for you so far?',sub:'Pick any. Your plan and your teacher will focus there.',ok:function(){ return true },el:function(){ return many(Z48.hard,'hard') }},
    {q:'When do you usually have time?',ok:function(){ return !!tmp.when },el:function(){ return one(Z48.when,'when') }},
    {q:'Honestly, how long on a normal day?',sub:'Pick what you will really do, not what you hope to do. A plan you keep beats a big plan you drop.',ok:function(){ return !!tmp.mins&&!!tmp.days },el:function(){ var d=h('div',{class:'z48chips'}); Z48.days.forEach(function(n){ d.appendChild(h('button',{class:'z48chip','aria-pressed':String(tmp.days===n),text:n+' days',onclick:function(){ tmp.days=n; draw() }})) });
      var r=h('div',{class:'stack'}); Z48.mins.forEach(function(o){ r.appendChild(h('button',{class:'z26opt','aria-pressed':String(tmp.mins===o[0]),onclick:function(){ tmp.mins=o[0]; draw() }},[h('b',{text:o[1]}),h('span',{class:'small muted',text:o[2]})])) }); return h('div',{class:'stack'},[r,h('b',{text:'Days a week'}),d]) }},
    {q:'Classes with a teacher each week?',ok:function(){ return typeof tmp.cls==='number' },el:function(){ var r=h('div',{class:'z48chips'}); Z48.cls.forEach(function(o){ r.appendChild(h('button',{class:'z48chip','aria-pressed':String(tmp.cls===o[0]),text:o[1],onclick:function(){ tmp.cls=o[0]; draw() }})) }); return r }},
    {q:'Who can you practise with?',ok:function(){ return !!tmp.buddy },el:function(){ return one(Z48.buddy,'buddy') }},
    {q:'What have you tried before?',sub:'For your teacher, so they know where you’re coming from.',ok:function(){ return true },el:function(){ return many(Z48.tried,'tried') }},
    {q:'Anything you’re working toward?',sub:'Optional. Tết with the family, a move, a trip, a meeting. It helps set the pace.',ok:function(){ return true },el:function(){ var t=h('input',{type:'text',placeholder:'e.g. Tết with Linh’s family',value:tmp.ev||'',oninput:function(){ tmp.ev=t.value.trim() }}), d=h('input',{type:'date',value:tmp.evd||'',onchange:function(){ tmp.evd=d.value }}); return h('div',{class:'stack'},[t,d]) }},
    {q:'Why does this matter to you? In your own words.',sub:'Optional. We’ll show it to you on the days it’s hard to start.',ok:function(){ return true },el:function(){ var t=h('textarea',{rows:'3',placeholder:'e.g. I want to joke with my girlfriend’s mum without her translating.',oninput:function(){ tmp.mine=t.value.trim() }}); t.value=tmp.mine||''; return t }}
  ];
  function draw(){ if(step>=Q.length) return plan(); var q=Q[step], bar=$('.sess-top .bar i',body); if(bar) bar.style.width=Math.round(step/Q.length*100)+'%'; var need=h('p',{class:'z7status bad',hidden:true,text:'Pick one to go on.'});
    zSwap(body,[h('span',{class:'lbl',text:(step+1)+' / '+Q.length}),h('h2',{text:q.q}),q.sub?h('p',{class:'small muted',text:q.sub}):null,q.el(),need,
      h('div',{class:'row'},[step?h('button',{class:'btn',text:'‹ Back',onclick:function(){ step--; draw() }}):null,h('button',{class:'btn primary',style:'flex:1',text:step===Q.length-1?'See my plan':'Next',onclick:function(){ if(!q.ok()){ need.hidden=false; return } step++; draw() }})])]) }
  function plan(){ var bar=$('.sess-top .bar i',body); if(bar) bar.style.width='100%'; tmp.r=Array.isArray(s.r)?s.r.slice():[]; if(!tmp.r.length||!s.t) tmp.r=[{t:Date.now(),ear:tmp.ear,spk:tmp.spk}];
    var p=z48Path(tmp), d=z48Dose(tmp), e=z48Est(tmp), why=z48Why(tmp);
    zSwap(body,[h('span',{class:'lbl',text:'Your plan'}),h('h1',{text:Z48P[p][0]}),h('p',{class:'muted',text:Z48P[p][1]}),
      h('div',{class:'panel'},[h('span',{class:'lbl',text:'Your goal for the next 3 months'}),h('ol',{},(Z48.can[tmp.goal]||[]).map(function(c){ return h('li',{text:c}) }))]),
      h('div',{class:'panel'},[h('span',{class:'lbl',text:'Each day'}),h('p',{},[h('b',{text:tmp.mins+' minutes, '+tmp.days+' days a week · '+d.n+' new cards a day'})]),h('p',{class:'small',text:d.split}),tmp.buddy&&tmp.buddy!=='none'?h('p',{class:'small',text:'Once a week, use one thing from the app with '+({partner:'your partner',friends:'your friends',work:'your colleagues'}[tmp.buddy]||'someone')+'. Say it, don’t explain it.'}):null,tmp.around==='yes'?h('p',{class:'small',text:'Once a week, try one line from the app out in the street. The Home page gives you the mission.'}):null]),
      h('div',{class:'panel'},[h('span',{class:'lbl',text:'Why this much'}),h('ul',{},why.map(function(w){ return h('li',{class:'small',text:w}) }))]),
      h('div',{class:'panel'},[h('span',{class:'lbl',text:'How long it takes, roughly'}),h('p',{class:'small',text:'About '+(Math.round(e.hrs*10)/10)+' hours a week with your classes. At that pace: A1 in about '+e.a1+', A2 in about '+e.a2+'.'}),e.ev?h('p',{class:'small',text:e.ev}):null,h('p',{class:'small muted',text:'These are planning estimates, not promises. Vietnamese takes English speakers longer than most European languages. Showing up most days matters more than any single day.'})]),
      h('button',{class:'btn primary wide',text:s.t?'Save my plan':'Start my plan',onclick:function(){ tmp.t=Date.now(); tmp.path=p; S.set.in48=tmp; z48Apply(); save(); try{ accPush&&accPush(true) }catch(e){} closeSheet(); try{ zRenderHome() }catch(e){} }}),
      h('button',{class:'btn wide',text:'‹ Change my answers',onclick:function(){ step=0; draw() }})]) }
  draw() }
function z48Recheck(){ var s=z48St(), last=s.r.length?s.r[s.r.length-1].t:s.t; return s.t&&Date.now()-last>28*DAY }
function z48Missed(){ var n=0; for(var i=1;i<=3;i++){ if(!S.days[dayKey(new Date(Date.now()-i*DAY))]) n++ } return n>=2&&!S.days[dayKey()] }
function z48Month(){ var now=new Date(), y=now.getFullYear(), m=now.getMonth(), n=new Date(y,m+1,0).getDate(), first=(new Date(y,m,1).getDay()+6)%7, g=h('div',{class:'z48cal'}), hit=0;
  ['M','T','W','T','F','S','S'].forEach(function(d){ g.appendChild(h('b',{text:d})) }); for(var i=0;i<first;i++) g.appendChild(h('span',{}));
  for(var d=1;d<=n;d++){ var k=dayKey(new Date(y,m,d)), on=!!S.days[k]; if(on) hit++; g.appendChild(h('i',{class:(on?'on':'')+(d===now.getDate()?' td':''),title:k})) } return {g:g,n:hit} }
function z48Card(){ var s=z48St(), box=h('div',{class:'panel z48card',id:'z48'});
  if(!s.t){ box.appendChild(z12Head('Kế hoạch của bạn','Your plan')); box.appendChild(h('p',{class:'small',text:'Answer a few quick questions (about 2 minutes). You get a path that fits why you’re learning, how much to study each day and why, and your teacher sees it before class.'})); box.appendChild(h('button',{class:'btn primary wide',text:'Set up my plan',onclick:z48Open})); return box }
  var p=s.path||z48Path(s), mo=z48Month(); box.appendChild(z12Head('Kế hoạch · '+Z48P[p][0],'Your plan'));
  if(s.mine&&z48Missed()) box.appendChild(h('p',{class:'z48why',text:'“'+s.mine+'”'}));
  var ticks=s.can||{}, gl=h('div',{class:'stack',style:'gap:4px'}); (Z48.can[s.goal]||[]).forEach(function(c,i){ gl.appendChild(h('label',{class:'z48can'},[h('input',{type:'checkbox',checked:ticks[i]?'checked':null,onchange:function(e){ s.can=s.can||{}; if(e.target.checked) s.can[i]=Date.now(); else delete s.can[i]; save() }}),h('span',{class:'small',text:c})])) });
  box.appendChild(h('span',{class:'lbl',text:'Goal: '+z48Lb(Z48.goal,s.goal)+' · tick what you can do'})); box.appendChild(gl);
  box.appendChild(h('span',{class:'lbl',text:'This month · '+mo.n+' days'})); box.appendChild(mo.g);
  box.appendChild(h('p',{class:'small muted',text:s.mins+' min a day, '+s.days+' days a week · '+(Z48.fcn[s.mins]||15)+' new cards a day'}));
  if(z48Recheck()){ var t={}; function rr(k,l){ var r=h('div',{class:'z48rate'}); [1,2,3,4,5].forEach(function(n){ r.appendChild(h('button',{class:'z48chip',text:String(n),'aria-pressed':'false',onclick:function(){ t[k]=n; [].forEach.call(r.children,function(b,j){ b.setAttribute('aria-pressed',String(j===n-1)) }); if(t.ear&&t.spk){ s.r.push({t:Date.now(),ear:t.ear,spk:t.spk}); save(); try{ accPush&&accPush(true) }catch(e){} zRenderHome() } }})) }); return h('div',{class:'stack',style:'gap:4px'},[h('span',{class:'small',text:l}),r]) }
    var f=s.r[0]||{}; box.appendChild(h('div',{class:'z12slip',style:'transform:none'},[h('span',{class:'z12lbl',text:'4-week check · 2 taps'}),h('p',{class:'small',text:'Same two questions as when you started (you said '+(f.ear||'?')+' and '+(f.spk||'?')+'). Your teacher sees the change.'}),rr('ear','Understanding people'),rr('spk','Saying what you want')])) }
  else if(s.r.length>1){ var a=s.r[0], b=s.r[s.r.length-1]; box.appendChild(h('p',{class:'small',text:'Since you started: understanding '+a.ear+' → '+b.ear+', speaking '+a.spk+' → '+b.spk+'.'})) }
  box.appendChild(h('button',{class:'btn wide',text:'See my plan or change it',onclick:z48Open})); return box }
var zRenderHome48=zRenderHome; zRenderHome=function(){ try{ z48Sit() }catch(e){} zRenderHome48(); try{ var el=$('#z-home'); if(!el||el.querySelector('#z48')) return; var core=el.querySelector('#z27'), c=z48Card(); if(core&&core.parentNode===el) el.insertBefore(c,core.nextSibling); else el.insertBefore(c,el.firstChild) }catch(e){} };
try{ z48Apply() }catch(e){}

/* ===== 49 · story loop: day 1 listen (no text) → day 2 read and listen → day 3 retell out loud, using your 3–4 words; retell goes to the teacher ===== */
var Z49={cap:4};
function z49Focus(cid){ return Object.keys(S.w||{}).filter(function(k){ return S.w[k]&&S.w[k].cid===cid }) }
function z49St(cid){ var a=S.set.sl49; if(!a||typeof a!=='object'||Array.isArray(a)) a=S.set.sl49={}; return a[cid]||(a[cid]={}) }
function z49Step(cid){ var st=z49St(cid); return st.r?3:st.d2?2:(st.d1||zRead(cid))?1:0 }
function z49Cur(){ try{ if(!Z27||!Z27.st) return null; for(var i=0;i<Z27.st.length;i++){ var g=Z27.st[i]; if(!z38Open(g)) continue; var cid=zChId(z38Story(g),0); if(z49Step(cid)<3) return g } }catch(e){} return null }
function z49Today(cid){ var st=z49St(cid), k=dayKey(); return st.d1===k||st.d2===k||st.rd===k }
function z49Go(g,force){ var s=z38Story(g), cid=zChId(s,0), st=z49St(cid), n=z49Step(cid);
  function back(){ closeSheet(); zRenderHome() }
  if(n===0) zOpenStory(s,0,function(){ st.d1=dayKey(); save(); back() });
  else if(n===1) zOpenStory(s,0,function(){ st.d2=dayKey(); save(); back() });
  else z49Retell(s,0,back) }
function z49Retell(s,ci,onDone){ var body=zOpen(), tok=Z.tok, ch=s.ch[ci], cid=zChId(s,ci), st=z49St(cid), fw=z49Focus(cid), blob=null, round=st.r?2:1, timer=null;
  if(fw.length<3) (ch.new||[]).forEach(function(w){ if(fw.length<4&&fw.indexOf(w)<0) fw.push(w) });
  body.appendChild(zTop('Kể lại · retell',null,null));
  var secs=round===1?60:45, clock=h('div',{class:'z49clock',text:String(secs)}), hint=h('div',{class:'stack',hidden:true}), sendB=h('button',{class:'btn primary wide',disabled:'disabled',text:'Send to Thầy'}), msg=h('p',{class:'small muted'});
  (ch.lines||[]).filter(function(l,i){ return i===0||l.p===1||i%3===0 }).slice(0,4).forEach(function(l){ hint.appendChild(h('p',{class:'small muted',text:'… '+l.vi.split(' ').slice(0,3).join(' ')+' …'})) });
  var rec=z36Rec(function(b){ blob=b; if(timer){ clearInterval(timer); timer=null } if(b){ sendB.disabled=false; msg.textContent='Listen back once. Then send it, even if it’s messy. Messy is how it starts.' } });
  rec.el.querySelector('button').addEventListener('click',function(){ if(timer) return; var left=secs; clock.textContent=String(left); clock.classList.add('on'); timer=setInterval(function(){ if(tok!==Z.tok){ clearInterval(timer); return } left--; clock.textContent=left>0?String(left):'Time · finish your sentence'; if(left<=0){ clearInterval(timer); timer=null } },1000) });
  sendB.onclick=function(){ if(!blob) return; sendB.disabled=true; msg.textContent='Sending…'; zRecSave({kind:'retell',ref:cid,prompt:'Retell'+(round===2?' (second time, faster)':'')+': '+(ch.t||s.t),target:fw.map(function(w){ return z114As(w,ch) }).join(', ')},blob).then(function(){ st.r=st.r||Date.now(); st.rd=dayKey(); if(round===2) st.r2=Date.now(); tick(); save(); zSwap(body,[h('div',{class:'panel',style:'align-items:center;text-align:center'},[h('span',{class:'lbl',text:'Sent to Thầy'}),h('h1',{text:'Giỏi lắm!'}),h('p',{class:'muted',text:round===1?'That was the hard part: making it come out of your mouth. One more thing that builds speed: tell it again, in 45 seconds this time. Same story, less time, fewer pauses.':'Second time is always smoother. That smoothness is what you’re training.'}),round===1?h('button',{class:'btn primary wide',text:'Tell it again · 45 seconds',onclick:function(){ z49Retell(s,ci,onDone) }}):null,h('button',{class:'btn wide',text:'Done',onclick:function(){ if(onDone) onDone(); else closeSheet() }})])]) }).catch(function(e){ sendB.disabled=false; msg.textContent='Not sent: '+(e&&e.message||'check your connection') }) };
  zSwap(body,[h('span',{class:'lbl',text:round===1?'Day 3 · say it':'Again, faster'}),h('h1',{text:ch.t||s.t}),
    h('p',{class:'muted',text:round===1?'Tell the story out loud in your own words. 3 to 6 sentences. Broken Vietnamese is fine. The only rule: don’t stop. If a word won’t come, say it another way, or skip it and keep going.':'Same story, 45 seconds. Don’t fix mistakes, just keep going.'}),
    fw.length?h('div',{class:'panel'},[h('span',{class:'lbl',text:'Try to use your words'}),h('div',{class:'row'},fw.map(function(w){ return h('button',{class:'chip',text:z114As(w,ch)+(C6.gloss[w]?' · '+C6.gloss[w]:''),onclick:function(){ zSay(w) }}) }))]):null,
    clock,rec.el,msg,sendB,
    h('button',{class:'btn wide',text:'Stuck? Peek at how it starts',onclick:function(e){ hint.hidden=!hint.hidden }}),hint,
    h('button',{class:'btn wide',text:'Hear the story once more first',onclick:function(){ rec.stop(); zOpenStory(s,ci,function(){ z49Retell(s,ci,onDone) }) }})]) }
function z49Card(g){ var s=z38Story(g), cid=zChId(s,0), n=z49Step(cid), td=z49Today(cid), st=z49St(cid), L=[['Listen','No text. Just follow it.'],['Read and listen','Words on, voice on.'],['Retell','Say it out loud, to Thầy.']];
  var steps=h('div',{class:'z49steps'}); L.forEach(function(x,i){ steps.appendChild(h('div',{class:'z49s'+(i<n?' done':i===n?' now':'')},[h('b',{text:(i<n?'✓ ':(i+1)+' · ')+x[0]}),h('span',{class:'small muted',text:x[1]})])) });
  var kids=[h('span',{class:'z12lbl',text:(n?'Truyện tuần này':'Truyện mới')+' · story of the week'}),h('p',{style:'font-size:16px;font-family:var(--font)',text:g.t+' · '+g.en+'. Made only from words you know.'}),steps];
  if(td&&n>0){ kids.push(h('p',{class:'small muted',text:'Done for today. Step '+(n+1)+' tomorrow: sleeping on it is part of how it sticks.'})); kids.push(h('button',{class:'btn wide',text:'Do step '+(n+1)+' now anyway',onclick:function(){ z49Go(g,true) }})) }
  else kids.push(h('button',{class:'btn primary wide',text:'Day '+(n+1)+' · '+L[n][0],onclick:function(){ z49Go(g) }}));
  return h('div',{class:'z12slip z49c',style:'transform:none'},kids) }
var zRenderHome49=zRenderHome; zRenderHome=function(){ zRenderHome49(); try{ var core=$('#z27'); if(!core) return; var old=core.querySelector('.z38st'); if(old) old.remove(); var g=z49Cur(); if(!g||core.querySelector('.z49c')) return; core.appendChild(z49Card(g)) }catch(e){} };

/* ===== 50 · "Ask Thầy why" on any sentence (answers come back as teacher notes) + a weekly 1-minute voice note on a topic (A2) ===== */
var Z50={why:['Why this word order?','Why this word here?','When do I use this?','Do people in Saigon really say it like this?','How do I say it another way?'],
  topics:[['Cuối tuần rồi bạn làm gì?','What did you do last weekend?'],['Kể về gia đình bạn.','Tell me about your family.'],['Một ngày bình thường của bạn thế nào?','What is a normal day like for you?'],['Bạn thích món ăn Việt Nam nào nhất? Tại sao?','Your favourite Vietnamese food, and why.'],['Bạn sống ở đâu? Khu đó thế nào?','Where do you live? What is the area like?'],['Kể về công việc của bạn.','Tell me about your work.'],['Tuần sau bạn định làm gì?','What are you planning to do next week?'],['Kể về một người bạn của bạn.','Tell me about one of your friends.'],['Lần đầu bạn đến Việt Nam là khi nào? Bạn thấy sao?','Your first time in Vietnam: when, and how was it?'],['Khi rảnh bạn thích làm gì?','What do you like to do in your free time?'],['Lần gần nhất bạn đi mua sắm, bạn mua gì?','The last time you went shopping: what did you buy?'],['Thời tiết ở Sài Gòn khác ở nước bạn thế nào?','Saigon weather compared with your country.'],['Kể về một chuyến đi bạn thích.','Tell me about a trip you liked.'],['Ở Sài Gòn, điều gì làm bạn ngạc nhiên?','What surprised you in Saigon?']]};
function z50L(){ var a=S.set.ask50; if(!Array.isArray(a)) a=S.set.ask50=[]; return a }
function z50Ans(q){ try{ for(var i=0;i<(ACCN||[]).length;i++){ var n=ACCN[i]; if(n.about==='ask:'+q.t) return n } }catch(e){} return null }
function z50Ask(sent,where){ var body=zOpen(), pick='', ta=h('textarea',{rows:'3',placeholder:'Your question, in English is fine (optional)'}), msg=h('p',{class:'small muted'});
  body.appendChild(zTop('Hỏi Thầy · ask your teacher',null,null)); var chips=h('div',{class:'z48chips'});
  Z50.why.forEach(function(w){ chips.appendChild(h('button',{class:'z48chip','aria-pressed':'false',text:w,onclick:function(e){ pick=pick===w?'':w; [].forEach.call(chips.children,function(b){ b.setAttribute('aria-pressed',String(b.textContent===pick)) }) }})) });
  zSwap(body,[h('span',{class:'lbl',text:'About this sentence'}),h('div',{class:'panel'},[zVi(sent,20),zPlay(sent)]),h('span',{class:'lbl',text:'What do you want to know?'}),chips,ta,
    h('button',{class:'btn primary wide',text:'Send to Thầy',onclick:function(e){ var q=(pick+(pick&&ta.value.trim()?' ':'')+ta.value.trim()).trim(); if(!q){ msg.textContent='Pick a question or type one.'; return } e.target.disabled=true; z50L().unshift({t:Date.now(),s:String(sent).slice(0,200),q:q.slice(0,300),w:where||''}); S.set.ask50=z50L().slice(0,60); save(); try{ accPush&&accPush(true) }catch(er){}
      zSwap(body,[h('div',{class:'panel',style:'align-items:center;text-align:center'},[h('span',{class:'lbl',text:'Sent'}),h('h1',{text:'Câu hỏi hay!'}),h('p',{class:'muted',text:'Good question. Thầy sees it before your next class, and the answer comes back here and on Home. Noticing things like this is how grammar sticks.'}),h('button',{class:'btn wide',text:'See my questions',onclick:z50List}),h('button',{class:'btn primary wide',text:'Back',onclick:function(){ closeSheet() }})])]) }}),msg,
    h('button',{class:'btn wide',text:'See my questions',onclick:z50List})]) }
function z50List(){ var body=zOpen(), a=z50L(); body.appendChild(zTop('Câu hỏi của bạn · your questions',null,null)); var kids=[];
  if(!a.length) kids.push(h('p',{class:'muted',text:'No questions yet. Tap a word in a story, or the ? next to a unit example, and ask Thầy why.'}));
  a.forEach(function(q){ var an=z50Ans(q); if(an){ S.set.seen50=S.set.seen50||{}; S.set.seen50[q.t]=1 } kids.push(h('div',{class:'panel'},[h('div',{class:'row',style:'flex-wrap:nowrap'},[h('div',{style:'flex:1;min-width:0'},[zVi(q.s,18)]),zPlay(q.s)]),h('p',{class:'small'},[h('b',{text:'You: '}),document.createTextNode(q.q)]),an?h('p',{class:'small'},[h('b',{text:'Thầy: '}),document.createTextNode(an.text)]):h('p',{class:'small muted',text:'Waiting for Thầy · '+new Date(q.t).toLocaleDateString()})])) }); save();
  zSwap(body,kids) }
function z50New(){ var n=0; z50L().forEach(function(q){ if(z50Ans(q)&&!(S.set.seen50||{})[q.t]) n++ }); return n }
var z27Gram50=z27Gram; z27Gram=function(u,ui,next){ z27Gram50(u,ui,next); try{ var rows=$$('#sheet-body .z27exs .z27ex'); rows.forEach(function(r,i){ var e=u.ex[i]; if(!e||r.querySelector('.z50q')) return; r.appendChild(h('button',{class:'chip z50q',title:'Ask Thầy about this sentence',text:'?',onclick:function(){ z50Ask(e[0],'unit '+(ui+1)) }})) }) }catch(e){} };
function z50VnOn(){ try{ return !!(Z27&&Z27.on)&&(z27A1Done()||z27St().t==='A2'||z27St().t==='B1') }catch(e){ return false } }
function z50Topic(){ var wk=z13WeekKey(), n=Math.floor(new Date(wk).getTime()/(7*DAY)); return Z50.topics[n%Z50.topics.length] }
function z50Vn(){ var body=zOpen(), tp=z50Topic(), wk=z13WeekKey(), blob=null, timer=null, tok=Z.tok, clock=h('div',{class:'z49clock',text:'0:00'}), send=h('button',{class:'btn primary wide',disabled:'disabled',text:'Send to Thầy'}), msg=h('p',{class:'small muted'});
  body.appendChild(zTop('Tin nhắn thoại · voice note',null,null));
  var rec=z36Rec(function(b){ blob=b; if(timer){ clearInterval(timer); timer=null } if(b){ send.disabled=false; msg.textContent='Listen once if you like, then send it. Don’t redo it to make it perfect.' } });
  rec.el.querySelector('button').addEventListener('click',function(){ if(timer) return; var t0=Date.now(); clock.classList.add('on'); timer=setInterval(function(){ if(tok!==Z.tok){ clearInterval(timer); return } var sec=Math.floor((Date.now()-t0)/1000); clock.textContent=Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0')+(sec>=60?' · nice, finish when ready':'') },500) });
  send.onclick=function(){ if(!blob) return; send.disabled=true; msg.textContent='Sending…'; zRecSave({kind:'vnote',ref:'vn:'+wk,prompt:'Voice note: '+tp[0],target:tp[1]},blob).then(function(){ S.set.vn50=S.set.vn50||{}; S.set.vn50[wk]=Date.now(); tick(); save(); zSwap(body,[h('div',{class:'panel',style:'align-items:center;text-align:center'},[h('span',{class:'lbl',text:'Sent'}),h('h1',{text:'Hay quá!'}),h('p',{class:'muted',text:'A whole minute of your own Vietnamese. Thầy will listen before class. A new topic comes next week.'}),h('button',{class:'btn primary wide',text:'Done',onclick:function(){ closeSheet(); zRenderHome() }})])]) }).catch(function(e){ send.disabled=false; msg.textContent='Not sent: '+(e&&e.message||'check your connection') }) };
  zSwap(body,[h('span',{class:'lbl',text:'This week’s topic'}),h('h1',{text:tp[0]}),h('p',{class:'z12en',style:'font-size:16px',text:tp[1]}),zPlay(tp[0]),
    h('p',{class:'muted',text:'Talk for about a minute, like a voice message to a friend. No script, no notes. Simple words are fine. If you get stuck, say “ừm…”, then say it a simpler way and keep going.'}),clock,rec.el,msg,send]) }
var zRenderHome50=zRenderHome; zRenderHome=function(){ zRenderHome50(); try{ var el=$('#z-home'), core=$('#z27'); if(!el) return; var wk=z13WeekKey();
  var nw=z50New(); if(nw&&!el.querySelector('.z50ans')){ var sl=h('div',{class:'z12slip z50ans',style:'transform:none'},[h('span',{class:'z12lbl',text:'Thầy trả lời · your teacher answered'}),h('p',{class:'small',text:nw===1?'One of your questions has an answer.':nw+' of your questions have answers.'}),h('button',{class:'btn primary wide',text:'Read it',onclick:z50List})]); if(core&&core.parentNode===el) el.insertBefore(sl,core); else el.insertBefore(sl,el.firstChild) }
  if(core&&z50VnOn()&&!(S.set.vn50||{})[wk]&&!core.querySelector('.z50vn')){ var tp=z50Topic(); core.appendChild(h('div',{class:'z12slip z50vn',style:'transform:none'},[h('span',{class:'z12lbl',text:'Tin nhắn thoại · voice note of the week'}),h('p',{style:'font-size:16px;font-family:var(--font)',text:tp[0]}),h('p',{class:'small muted',text:tp[1]+' · about 1 minute, to Thầy'}),h('button',{class:'btn primary wide',text:'Record it',onclick:z50Vn})])) } }catch(e){} };

/* ===== 51 · speak without freezing: a start-talking clock wherever the app listens, time-to-start tracked by week,
   "lifelines" (what to say when you're stuck), a soft clock on say-it prompts, and a tidier Home ===== */
var Z51={goal:3000,life:[['Dạ?','Sorry? (I didn’t catch that)'],['Nói lại giùm được không?','Could you say that again?'],['Nói chậm chậm được không?','Could you speak a bit slower?'],['Ừm… để tôi nghĩ chút.','Um… let me think a second.'],['Cái này tiếng Việt kêu là gì?','What do you call this in Vietnamese?'],['Tôi không biết nói sao.','I don’t know how to say it.'],['Ý tôi là…','I mean…'],['… nghĩa là gì?','What does … mean?'],['Vậy hả?','Oh really? (keeps it going)'],['Đúng rồi.','That’s right.']]};
function z51Log(ms){ if(!ms||ms>15000) return; var a=S.set.lat51; if(!a||typeof a!=='object'||Array.isArray(a)) a=S.set.lat51={}; var k=dayKey(), r=a[k]||(a[k]=[0,0]); r[0]+=ms; r[1]++;
  var ks=Object.keys(a).sort(); while(ks.length>70) delete a[ks.shift()] }
function z51Avg(from,to){ var a=S.set.lat51||{}, s=0, n=0; for(var t=from;t<to;t+=DAY){ var r=a[dayKey(new Date(t))]; if(r){ s+=r[0]; n+=r[1] } } return n?{s:Math.round(s/n/100)/10,n:n}:null }
function z51Bar(secs,label){ var i=h('i',{}), lb=h('span',{class:'small',text:label||'Start talking. “Ừm…” counts.'}), el=h('div',{class:'z51bar'},[h('div',{class:'z51t'},[i]),lb]), t0=Date.now(), over=null;
  setTimeout(function(){ i.style.transition='width '+secs+'s linear'; i.style.width='0%' },30); over=setTimeout(function(){ if(!el.classList.contains('ok')){ el.classList.add('late'); lb.textContent='Say anything: a word, “ừm…”, a lifeline. Then keep going.' } },secs*1000);
  return {el:el,ok:function(){ clearTimeout(over); if(el.classList.contains('ok')) return; el.classList.add('ok'); var s=Math.round((Date.now()-t0)/100)/10; i.style.transition='none'; i.style.width='100%'; lb.textContent='✓ Started in '+s+' s'+(s<=2?' · quick!':'') },stop:function(){ clearTimeout(over); el.remove() }} }
var zHear51=zHear; zHear=function(ms,onInterim){ var b=null; try{ var sb=$('#sheet-body'); if(sb&&!$('#sheet').hidden){ var at=sb.querySelector('.z7status.on')||[].slice.call(sb.querySelectorAll('p.heard')).pop(), sec=z52Sec('hear'); if(at&&sec){ b=z51Bar(sec); at.parentNode.insertBefore(b.el,at.nextSibling) } } }catch(e){}
  return zHear51(ms,function(t){ if(b&&t) b.ok(); if(onInterim) onInterim(t) }).then(function(res){ try{ if(res&&res.first) z51Log(res.first); if(b&&!(res&&res.first)) b.stop(); else if(b) setTimeout(function(){ try{ b.el.remove() }catch(e){} },1500) }catch(e){} return res }) };
/* soft clock on "say it" prompts (English shown, say it in Vietnamese): 5 seconds, then "say what you have" */
(function(){ var seen=new WeakSet(); function scan(){ try{ var sb=$('#sheet-body'); if(!sb) return; [].forEach.call(sb.querySelectorAll('button.btn.primary'),function(b){ if(seen.has(b)||!/^I said it/.test(b.textContent)) return; seen.add(b); try{ z52Mic(b) }catch(e){} var sec=z52Sec('say'); if(!sec) return; var c=z51Bar(sec,'Say it before the bar runs out. Rough is fine.'); b.parentNode.insertBefore(c.el,b); b.addEventListener('click',function(){ c.ok(); setTimeout(function(){ c.stop() },900) }) }) }catch(e){} }
  try{ new MutationObserver(scan).observe(document.body,{childList:true,subtree:true}) }catch(e){} })();
function z51Life(open){ var d=h('details',{class:'z51life'},[h('summary',{text:'Stuck? Lifelines · khi bị kẹt'})]); if(open) d.open=true; var g=h('div',{class:'stack',style:'gap:6px;margin-top:8px'});
  Z51.life.forEach(function(l){ g.appendChild(h('div',{class:'row',style:'flex-wrap:nowrap;gap:8px;align-items:center'},[zPlay(l[0]),h('div',{style:'flex:1;min-width:0'},[h('b',{text:l[0]}),h('div',{class:'small muted',text:l[1]})])])) }); d.appendChild(g); return d }
function z51Drill(){ var sc={s:0,sn:0}; S.set.life51=S.set.life51||{}; try{ Z39.last=null }catch(e){} z27Say(z7Shuffle(Z51.life.map(function(l){ return [l[0],l[1]] })),function(){ S.set.life51.t=Date.now(); S.set.life51.s=sc.s; S.set.life51.n=sc.sn; zDay('sp'); tick(); save(); var body=zOpen(); body.appendChild(zTop('Lifelines',null,null)); zSwap(body,[h('div',{class:'panel',style:'align-items:center;text-align:center'},[h('span',{class:'lbl',text:'Lifelines'}),h('div',{class:'score',text:sc.s+' / '+sc.sn}),h('p',{class:'muted',text:'These are what stop you freezing. When a word won’t come, you never go silent: you say “ừm… để tôi nghĩ chút”, or “nói chậm chậm được không?”, and the talk keeps going. They’re under “Stuck?” wherever you speak, and this drill is on the Practice page any time.'}),h('button',{class:'btn primary wide',text:'Done',onclick:function(){ closeSheet(); zRenderHome() }})])]) },sc) }
/* lifelines on every free-speaking screen */
(function(){ function add(){ try{ var sb=$('#sheet-body'); if(!sb||sb.querySelector('.z51life')) return; var rec=sb.querySelector('.z49clock'); if(rec){ rec.parentNode.insertBefore(z51Life(false),rec); return } var st=sb.querySelector('.z7status'); if(st&&/Nói ngay|speak now|Hỏi – Đáp|Questions|Tình huống/i.test((sb.querySelector('.sess-top')||{}).textContent||'')) st.parentNode.appendChild(z51Life(false)) }catch(e){} }
  try{ new MutationObserver(function(){ add() }).observe(document.body,{childList:true,subtree:true}) }catch(e){} })();
/* lifelines into the cards (as a small deck), once the learner has done the drill */
function z51Week(){ var now=Date.now(), t=new Date(); t.setHours(0,0,0,0); var end=t.getTime()+DAY; return {a:z51Avg(end-7*DAY,end),b:z51Avg(end-14*DAY,end-7*DAY)} }
var zRenderHome51=zRenderHome; zRenderHome=function(){ zRenderHome51(); try{ var el=$('#z-home'); if(!el) return;
  /* tidy: the day's route first, then the course card, then the plan card (compact) */
  var plan=el.querySelector('#z-plan'), sec=el.querySelector('.z12sec'), core=el.querySelector('#z27'), p48=el.querySelector('#z48');
  if(p48&&plan&&p48.compareDocumentPosition(plan)&Node.DOCUMENT_POSITION_FOLLOWING){ var after=plan; if(after.parentNode===el) el.insertBefore(p48,after.nextSibling) }
  if(p48&&!p48.dataset.z51){ p48.dataset.z51=1; var cal=p48.querySelector('.z48cal'); if(cal){ var lb=cal.previousSibling; cal.remove(); if(lb&&/THIS MONTH|This month/i.test(lb.textContent)) lb.remove() }
    var goalLb=[].slice.call(p48.querySelectorAll('.lbl')).filter(function(x){ return /Goal:/.test(x.textContent) })[0]; if(goalLb){ var list=goalLb.nextSibling, d=h('details',{class:'z51goal'},[h('summary',{text:goalLb.textContent.replace(' · tick what you can do','')+' · '+p48.querySelectorAll('.z48can input:checked').length+' of '+p48.querySelectorAll('.z48can').length})]); goalLb.parentNode.insertBefore(d,goalLb); goalLb.remove(); if(list) d.appendChild(list) }
 }
  /* week panel: how fast you start answering */
  var wk=el.querySelector('.z12wk'); if(wk&&!wk.querySelector('.z51lat')){ var w=z51Week(); wk.appendChild(h('p',{class:'small z51lat',text:z52Stage()===1?'No clocks yet. For now: hear it slow, say it, again and again. Timing comes in later'+(S.set.pace52==='slow'?' (you chose slow and steady).':', after unit 10.'):w.a?'Time to start answering: '+w.a.s+' s this week'+(w.b?' (last week '+w.b.s+' s)':'')+' · goal: under 2 s. Speed comes from saying things often, not from knowing more.':'Time to start answering: shows here once you answer out loud with the microphone on. Goal: under 2 seconds.'})) }
  /* lifelines drill: once, early */
  var k=z27St(), n=0; try{ Z27.units.forEach(function(u){ if(k.d[u.id]) n++ }) }catch(e){}
  if(core&&n>=2&&!(S.set.life51&&S.set.life51.t)&&!core.querySelector('.z51c')) core.appendChild(h('div',{class:'z12slip z51c',style:'transform:none'},[h('span',{class:'z12lbl',text:'Khi bị kẹt · lifelines'}),h('p',{style:'font-size:16px;font-family:var(--font)',text:'10 lines that stop you freezing: “say that again?”, “slower please”, “um, let me think”. 3 minutes.'}),h('button',{class:'btn primary wide',text:'Learn the lifelines',onclick:z51Drill})])) }catch(e){} };
var z8RenderPrac51=z8RenderPrac; z8RenderPrac=function(){ z8RenderPrac51(); try{ var el=$('#z-prac'); if(!el||el.querySelector('.z51pt')) return; el.appendChild(h('button',{class:'btn wide z51pt',onclick:z51Drill},[h('b',{text:'Khi bị kẹt · lifelines'}),h('span',{text:' · what to say when you’re stuck'})])) }catch(e){} };

/* ===== 52 · slow first, speed later: pace follows the level; "Reps" (slow ×2, then normal); say-it uses the mic when it can; brave ladder ===== */
function z52Done(){ var n=0; try{ var k=z27St(); Z27.units.forEach(function(u){ if(k.d[u.id]) n++ }) }catch(e){} return n }
function z52Stage(){ var p=S.set.pace52||'auto'; if(p==='slow') return 1; if(p==='push') return 3; var n=z52Done(); if(n<10) return 1; try{ if(!z27A1Done()) return 2 }catch(e){} return 3 }
function z52Sec(kind){ var st=z52Stage(); if(st===1) return 0; return kind==='hear'?(st===2?6:3):(st===2?8:5) }
function z52Pool(n){ var out=[], seen={}; try{ (z27Known?z27Known():[]).forEach(function(x){ if(x&&x[0]&&!seen[x[0]]){ seen[x[0]]=1; out.push(x) } }) }catch(e){} if(out.length<n){ try{ var k=z27St(); Z27.units.forEach(function(u){ if(k.d[u.id]) (u.ex||[]).forEach(function(e){ if(!seen[e[0]]){ seen[e[0]]=1; out.push([e[0],e[1]]) } }) }) }catch(e){} } return z7Shuffle(out).slice(0,n) }
function z52Reps(onDone,n){ var body=zOpen(), tok=Z.tok, list=z52Pool(n||8), i=0, paused=false, st=z52Stage(), plan=st===1?[S.set.speed||.75,S.set.speed||.75,S.set.speed||.75]:[Math.min(.75,S.set.speed||.75),Math.min(.75,S.set.speed||.75),1];
  function alive(){ return tok===Z.tok&&!$('#sheet').hidden } function fin(){ zDay('rp'); tick(); save(); if(onDone) onDone(); else closeSheet() }
  body.appendChild(zTop('Lặp lại · reps',0,onDone?null:['Practice',function(){ closeSheet(); location.hash='prac' }]));
  if(!list.length){ zSwap(body,[h('p',{class:'muted',text:'Finish a unit first, then the reps use its sentences.'}),h('button',{class:'btn wide',text:'Done',onclick:fin})]); return }
  var vi=h('div',{}), en=h('div',{class:'small muted'}), cue=h('p',{class:'z52cue'}), dots=h('div',{class:'z52dots'}), pb=h('button',{class:'btn wide',text:'Pause'});
  pb.onclick=function(){ paused=!paused; pb.textContent=paused?'Go on':'Pause'; if(!paused) step() };
  var r=0;
  function step(){ if(!alive()||paused) return; var bar=$('.sess-top .bar i',body); if(bar) bar.style.width=Math.round(i/list.length*100)+'%';
    if(i>=list.length){ zSwap(body,[h('div',{class:'panel',style:'align-items:center;text-align:center'},[h('span',{class:'lbl',text:'Reps done'}),h('div',{class:'score',text:String(list.length*plan.length)}),h('p',{class:'muted',text:'times you heard it and said it. That’s how sounds get into your mouth: slow, again, again. No rush.'}),h('button',{class:'btn primary wide',text:onDone?'Next part':'Done',onclick:fin}),h('button',{class:'btn wide',text:'Another round',onclick:function(){ z52Reps(onDone,n) }})])]); return }
    var s=list[i]; vi.innerHTML=''; vi.appendChild(zVi(s[0],24)); en.textContent=s[1]; dots.innerHTML=''; plan.forEach(function(x,k){ dots.appendChild(h('i',{class:k<r?'on':k===r?'now':''})) });
    cue.textContent=plan[r]>=1?'Normal speed · listen…':'Slow · listen…'; var t0=Date.now();
    zSay(s[0],{rate:plan[r],onend:function(){ if(!alive()) return; var d=Date.now()-t0, gap=Math.max(1800,Math.min(7000,d*1.4+900)); cue.textContent='Your turn · say it'; cue.classList.add('on'); setTimeout(function(){ cue.classList.remove('on'); if(!alive()||paused) return; r++; if(r>=plan.length){ r=0; i++ } step() },gap) }}) }
  zSwap(body,[h('span',{class:'lbl',text:st===1?'Hear it slow, say it. Three times each.':'Slow, slow, then normal speed. Say it each time.'}),h('div',{class:'panel',style:'align-items:center;text-align:center'},[vi,en,dots,cue]),pb,h('p',{class:'small muted',text:'Hands-free. Nobody is marking you. Say it out loud every time, even if it’s quiet.'})]); setTimeout(step,400) }
/* say-it: when the microphone works, saying it is how you move on (no clock at the start) */
function z52Mic(b){ if(!zMic()||b.dataset.z52) return; b.dataset.z52=1; var heard=h('p',{class:'heard'}), first=true, m=z56Btn({label:'🎤 Say it',again:'↻ Say it again',start:function(){ heard.textContent='Recording… say it, then tap to stop' },interim:function(t){ heard.textContent=t },done:function(res){ var got=res&&(res.alts||[]).length; heard.textContent=got?('It heard: '+res.alts[0]):(res&&res.plain?'Recorded.':'Didn’t catch it. That’s fine.'); if(first){ first=false; try{ b.click() }catch(e){} } }});
  b.textContent='Show me without speaking'; b.classList.remove('primary'); b.parentNode.insertBefore(m,b); b.parentNode.insertBefore(heard,b) }
/* brave ladder: one small real-world step a week, for anyone who said speaking makes them nervous, or who lives here */
var Z52B=[['Say one line to the app, out loud','Do a Reps round with your voice, not in your head.'],['Send Thầy a retell','Your first recording to a real person. He’s on your side.'],['One line to a café or shop','“Cho tôi một ly cà phê sữa đá.” That’s all. Then smile.'],['Ask a price at the market','“Cái này bao nhiêu?” Listen to the number. Say “cảm ơn”.'],['Three lines with a Grab driver','Hello, where you’re going, thank you.'],['Ask someone a question','A neighbour, a guard, a server: “Anh/chị khỏe không?”, then one more question.'],['A 3-minute chat','Use your lifelines when you get stuck. Don’t switch to English.']];
function z52Ladder(){ var s=S.set.in48||{}; if(!s.t) return null; if(!((s.hard||[]).indexOf('shy')>=0||s.path==='here'||s.around==='yes')) return null; var b=S.set.brave52||(S.set.brave52={n:0,t:0}); if(b.n>=Z52B.length) return null;
  var wait=b.t&&Date.now()-b.t<6*DAY, r=Z52B[b.n], box=h('div',{class:'z52lad'},[h('span',{class:'lbl',text:'Brave ladder · step '+(b.n+1)+' of '+Z52B.length}),h('b',{text:r[0]}),h('span',{class:'small muted',text:r[1]})]);
  if(wait) box.appendChild(h('span',{class:'small muted',text:'Done for this week ✓ Next step next week.'})); else box.appendChild(h('button',{class:'btn wide',text:'I did it',onclick:function(){ b.n++; b.t=Date.now(); save(); zRenderHome() }})); return box }
var zRenderHome52=zRenderHome; zRenderHome=function(){ zRenderHome52(); try{ var p=$('#z48'); if(p&&!p.querySelector('.z52lad')){ var l=z52Ladder(); if(l){ var last=p.lastChild; p.insertBefore(l,last) } } }catch(e){} };
/* Reps in the day route while the clocks are off, and on the Practice page always */
(function(){ var st=z12Stops; z12Stops=function(){ var a=st(); try{ if(z52Stage()<3&&z52Done()>=1){ var td=zTodayDone(), at=0; a.forEach(function(x,k){ if(x.k==='fc') at=k+1 }); a.splice(at,0,{k:'rp',t:'Lặp lại',en:'Reps',min:5,sub:'Hear it slow, say it, three times',done:!!td.rp,run:function(n){ z52Reps(n,8) }}) } }catch(e){} return a } })();
var z8RenderPrac52=z8RenderPrac; z8RenderPrac=function(){ z8RenderPrac52(); try{ var el=$('#z-prac'); if(!el||el.querySelector('.z52pt')) return; el.appendChild(h('button',{class:'btn wide z52pt',onclick:function(){ z52Reps(null,8) }},[h('b',{text:'Lặp lại · reps'}),h('span',{text:' · hear it slow, say it, again'})])) }catch(e){} };
/* pace setting */
var openSettings52=openSettings; openSettings=function(){ openSettings52(); try{ var b=$('#sheet-body'); if(!b||b.querySelector('.z52set')) return; var cur=S.set.pace52||'auto', r=h('div',{class:'stack'}), O=[['slow','Slow and steady','No clocks. Slow audio, lots of repeats.'],['auto','Auto (recommended)','No clocks for units 1–10, gentle clocks for the rest of A1, quicker at A2.'],['push','Push me','Clocks from the start. For when you want the pressure.']];
  O.forEach(function(o){ r.appendChild(h('button',{class:'z26opt','aria-pressed':String(cur===o[0]),onclick:function(){ S.set.pace52=o[0]; save(); [].forEach.call(r.children,function(x,i){ x.setAttribute('aria-pressed',String(O[i][0]===o[0])) }) }},[h('b',{text:o[1]}),h('span',{class:'small muted',text:o[2]})])) });
  var p=h('div',{class:'panel z52set'},[h('span',{class:'lbl',text:'Pace · speaking clocks'}),r]); b.insertBefore(p,b.children[1]||null) }catch(e){} };

/* ===== 53 · the teacher's course plan drives the app: levels E1/E2 (names only; data keys stay A1/A2), 6 lessons each,
   6 parts per lesson (sounds, words, structure, listen, speak, real life). The teacher releases lessons and parts for the
   class or for one student, sets "next up" and a homework note. Everything else in the app stays as extra practice. ===== */
var Z53={plan:null,P:{sounds:['Phát âm','Pronunciation'],dialog:['Hội thoại','Dialogues'],vocab:['Từ vựng','Vocabulary'],sample:['Mẫu câu','Sample sentences'],oral:['Thực hành nói','Oral practice'],written:['Thực hành viết','Written practice'],reading:['Đọc hiểu','Reading'],listening:['Thực hành nghe','Listening'],life:['Thực tế','Real life']}};
function z53Set(p){ if(!p||!Array.isArray(p.lessons)||!p.lessons.length) return; Z53.plan=p; try{ localStorage.setItem('plan53',JSON.stringify(p)) }catch(e){} try{ z53Names(document.body); if($('#sheet').hidden) zRenderHome() }catch(e){} }
try{ var p53=JSON.parse(localStorage.getItem('plan53')||'null'); if(p53&&p53.lessons) Z53.plan=p53 }catch(e){}
try{ fetch('data/plan.json').then(function(r){ return r.ok?r.json():null }).then(function(d){ if(d&&!Z53.plan) z53Set(d); return fetch('/api/plan').then(function(r){ return r.ok?r.json():null }).then(function(j){ if(j&&j.lessons&&j.lessons.length){ try{ var by={}; ((d&&d.lessons)||[]).forEach(function(l){ by[l.id]=l }); j.lessons.forEach(function(l){ var f=by[l.id]; if(f){ if(l.acts===undefined) l.acts=f.acts; if(l.dlg===undefined) l.dlg=f.dlg } }) }catch(e){} z53Set(j) } else if(d) z53Set(d) }) }).catch(function(){}) }catch(e){}
function z53Nm(lv){ var n=(Z53.plan&&Z53.plan.names)||{}; return n[lv]||lv }
/* level names on screen: every "A1"/"A2" the app prints is shown with the teacher's name for it */
function z53Names(root){ try{ var n=(Z53.plan&&Z53.plan.names)||{}; if(!n.A1&&!n.A2) return; var w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,null), t, a=[]; while((t=w.nextNode())) if(/\bA[12]\b/.test(t.nodeValue)) a.push(t);
  a.forEach(function(t){ var p=t.parentNode; if(p&&/^(SCRIPT|STYLE|TEXTAREA)$/.test(p.nodeName)) return; t.nodeValue=t.nodeValue.replace(/\bA([12])\b/g,function(m,d){ return n['A'+d]||m }) }) }catch(e){} }
try{ new MutationObserver(function(ms){ ms.forEach(function(m){ if(m.type==='characterData') z53Names(m.target.parentNode||document.body); else [].forEach.call(m.addedNodes,function(x){ if(x.nodeType===1) z53Names(x); else if(x.nodeType===3&&x.parentNode) z53Names(x.parentNode) }) }) }).observe(document.body,{childList:true,subtree:true,characterData:true}) }catch(e){}
function z53On(){ return !!(Z53.plan&&Z27&&Z27.on&&Z27.units&&Z27.units.length) }
function z53Ls(){ var out=[], ids=Z27.units.map(function(u){ return u.id }), prev=-1, nlv={}; Z53.plan.lessons.forEach(function(l,i){ var to=ids.indexOf(l.last); if(to<=prev) return; nlv[l.lv]=(nlv[l.lv]||0)+1; out.push({l:l,i:out.length,n:nlv[l.lv],from:prev+1,to:to}); prev=to });
  out.forEach(function(L){ L.of=nlv[L.l.lv] }); return out }
function z53Rel(){ return S.set.rl53||(Z53.plan&&Z53.plan.rel)||{} }
function z53Cap(){ var r=z53Rel(), ls=z53Ls(); if(!r.open||!ls.length) return null; return ls[Math.min(r.open,ls.length)-1].to+1 }
var z27N53=z27N; z27N=function(){ var n=z27N53(); try{ if(z53On()&&(z27St().t||'')!=='B1'){ var c=z53Cap(); if(c!=null) return c } }catch(e){} return n };
function z53Open(L){ return L.from<z27N() }
function z53UDone(L){ var k=z27St().d, n=0; for(var i=L.from;i<=L.to;i++) if(k[Z27.units[i].id]) n++; return n }
function z53St(id){ var a=S.set.ls53; if(!a||typeof a!=='object'||Array.isArray(a)) a=S.set.ls53={}; return a[id]||(a[id]={}) }
function z53Hid(L){ var r=z53Rel(), a=(L.l.hide||[]).concat(r.hp||[]).concat((r.hide&&r.hide[L.l.id])||[]); return a }
function z53Cur(){ var ls=z53Ls(), r=z53Rel(), open=ls.filter(z53Open); if(!open.length) return ls[0]||null; if(r.next){ for(var i=0;i<open.length;i++) if(open[i].l.id===r.next) return open[i] }
  for(var j=0;j<open.length;j++) if(z53UDone(open[j])<open[j].to-open[j].from+1) return open[j]; return open[open.length-1] }
function z53Story(L){ try{ for(var i=0;i<Z27.st.length;i++){ var g=Z27.st[i]; if(g.at>L.from&&g.at<=L.to+1) return g } }catch(e){} return null }
function z53Vid(L,k){ var u=L.l.video&&L.l.video[k]; if(!u||!/^https?:\/\//i.test(u)) return null; return h('button',{class:'chip z53v',text:'▶ Thầy’s video',onclick:function(){ try{ window.open(u,'_blank','noopener') }catch(e){} }}) }
function z53Dlgs(L){ var out=[], cur=null; String(L.l.dlg||'').split(/\n/).forEach(function(ln){ ln=ln.trim(); if(!ln){ cur=null; return } if(ln.charAt(0)==='#'){ var a=ln.slice(1).split('|'); cur={t:a[0].trim(),en:(a[1]||'').trim(),lines:[]}; out.push(cur); return }
    var m=ln.match(/^([^:|]{1,24}):\s*(.+)$/); if(!m) return; if(!cur){ cur={t:'',en:'',lines:[]}; out.push(cur) } var b=m[2].split('|'); cur.lines.push([m[1].trim(),b[0].trim(),(b[1]||'').trim()]) }); return out.filter(function(d){ return d.lines.length }) }
function z53Dlg(L,back){ var body=zOpen(), tok=Z.tok, ds=z53Dlgs(L), di=0; body.appendChild(zTop('Hội thoại · dialogues',null,null));
  function alive(){ return tok===Z.tok&&!$('#sheet').hidden }
  function draw(role){ var d=ds[di], who=[], rows=[]; d.lines.forEach(function(l){ if(who.indexOf(l[0])<0) who.push(l[0]) });
    var list=h('div',{class:'stack',style:'gap:8px'}); d.lines.forEach(function(l,k){ var mine=role===l[0], en=h('div',{class:'small muted',hidden:!mine,text:l[2]||''}), vi=h('span',{text:l[1]}), r=h('button',{class:'z53dl'+(mine?' me':''),onclick:function(){ en.hidden=false; vi.hidden=false; zSay(l[1]) }},[h('b',{class:'small',text:l[0]+(mine?' · you':'')}),vi,en]); if(mine) vi.hidden=true; rows.push(r); list.appendChild(r) });
    var cue=h('p',{class:'z52cue'}), go=h('button',{class:'btn primary wide',hidden:true,text:'I said it · next'});
    function run(k){ if(!alive()) return; rows.forEach(function(r,x){ r.classList.toggle('now',x===k) }); if(k>=d.lines.length){ cue.textContent=role?'Done. Swap roles and go again.':''; go.hidden=true; return } var l=d.lines[k]; rows[k].scrollIntoView({block:'center',behavior:'smooth'});
      if(role&&l[0]===role){ cue.textContent='Your line · say it from the English, out loud'; cue.classList.add('on'); go.hidden=false; go.textContent='I said it · check'; go.onclick=function(){ var sp=rows[k].querySelector('span'); if(sp&&sp.hidden){ sp.hidden=false; zSay(l[1]); go.textContent='Next line'; return } cue.classList.remove('on'); go.hidden=true; run(k+1) } } else { cue.textContent='Listen…'; zSay(l[1],{onend:function(){ setTimeout(function(){ run(k+1) },350) }}) } }
    var kids=[h('span',{class:'lbl',text:'Dialogue '+(di+1)+' of '+ds.length}),d.t?h('h2',{text:d.t}):null,d.en?h('p',{class:'small muted',text:d.en}):null,h('p',{class:'small muted',text:'Tap a line to hear it and see the English. Then tap a word in it for just that word.'}),list,cue,go,
      h('button',{class:'btn wide',text:'▶ Hear the whole dialogue',onclick:function(){ draw('') }}),
      h('div',{class:'row',style:'gap:8px;flex-wrap:wrap'},who.map(function(w){ return h('button',{class:'chip','aria-pressed':String(role===w),text:'Be '+w,onclick:function(){ draw(w) }}) })),
      h('div',{class:'row',style:'gap:8px'},[di>0?h('button',{class:'btn',text:'‹ Back',onclick:function(){ di--; draw() }}):null,h('button',{class:'btn primary',style:'flex:1',text:di<ds.length-1?'Next dialogue':'Done',onclick:function(){ if(di<ds.length-1){ di++; draw() } else back() }})])];
    zSwap(body,kids); if(role!==undefined) setTimeout(function(){ run(0) },400) }
  draw() }
function z53Parts(L,after){ var st=z53St(L.l.id), td=dayKey(), hid=z53Hid(L), nU=L.to-L.from+1, dU=z53UDone(L), idx=z27Idx(), box=h('div',{class:'z53parts'}), some=dU>0||idx>L.from;
  function done(k){ st[k]=td; st[k+'n']=(st[k+'n']||0)+1; save(); try{ accPush&&accPush(true) }catch(e){} }
  function back(k){ return function(){ if(k) done(k); closeSheet(); if(after) after(); else zRenderHome() } }
  function row(k,sub,state,label,run){ if(hid.indexOf(k)>=0) return; var n=box.children.length+1, P=Z53.P[k];
    box.appendChild(h('div',{class:'z53p'+(state?' done':'')},[h('div',{class:'z53pt'},[h('b',{text:n+' · '+P[0]+' · '+P[1]+(state?'  ✓'+(state===true?'':' '+state):'')}),h('span',{class:'small muted',text:sub})]),h('div',{class:'row',style:'gap:6px;justify-content:flex-end;flex-wrap:nowrap'},[z53Vid(L,k),label?h('button',{class:'btn'+(state?'':' primary'),style:'min-height:38px;padding:6px 14px',text:label,onclick:run}):null])])) }
  function t(k){ return st[k]===td?'today':'' }
  var vn=null; try{ vn=vanNext() }catch(e){}
  row('sounds',vn?'Sound lesson: '+vn.t+(vn.en?' · '+vn.en:''):'Tones and vowels',t('sounds'),st.sounds?'Again':'Start',function(){ if(vn) vanOpen(vn,back('sounds')); else { closeSheet(); location.hash='van' } });
  var ds=z53Dlgs(L); if(ds.length) row('dialog',ds.length+' short dialogue'+(ds.length>1?'s':'')+': hear them, tap for English, then play a role from memory',t('dialog'),st.dialog?'Again':'Open',function(){ z53Dlg(L,back('dialog')) });
  row('vocab',dU?'Cards for this lesson’s words, plus the ones you keep missing':'The words come in with each structure below. Then review them here.',t('vocab'),dU?'Cards':'',function(){ fcSession(back('vocab'),20) });
  var nextU=-1; for(var i=L.from;i<=L.to;i++) if(!z27St().d[Z27.units[i].id]){ nextU=i; break }
  if(nextU<0) row('sample','All '+nU+' structures done. Open the list to redo one.',true,'List',function(){ z27List() });
  else if(idx<L.from&&!z58All()) row('sample','This lesson builds on the words before it. First: '+Z27.units[idx].en,'','Catch up',function(){ z27Unit(idx,back('')) });
  else row('sample','Structure '+(nextU-L.from+1)+' of '+nU+' · '+Z27.units[nextU].en,dU?dU+'/'+nU:'','Learn',function(){ z27Unit(nextU,back('')) });
  var slow=z52Stage()===1; row('oral',slow?'Hear it slow, say it, three times each':'Say it in Vietnamese from the English, out loud',t('oral'),(some||z54Acts(L,'oral').length)?(st.oral?'Again':'Speak'):'',function(){ z54Run(L,'oral',function(){ if(!some) return back('oral')(); if(slow) z52Reps(back('oral'),8); else z27SayDay(back('oral')) }) });
  row('written','Put the words in order, then fill in the missing word',t('written'),(dU||z54Acts(L,'written').length)?(st.written?'Again':'Write'):'',function(){ z54Run(L,'written',function(){ if(!dU) return back('written')(); var us=[]; for(var i=L.from;i<=L.to;i++) if(z27St().d[Z27.units[i].id]) us.push(Z27.units[i]); var all=[], gaps=[]; us.forEach(function(u){ all=all.concat(u.ex.concat(u.w.map(function(w){ return [w[2],w[3]] })).filter(function(x){ return x[0]&&x[1] })); gaps=gaps.concat(z27Gaps(u)) });
    var ord=z7Shuffle(all.filter(function(x){ var n=x[0].split(/\s+/).length; return n>=3&&n<=7 })).slice(0,5), sc={o:0,on:0,g:0,gn:0}; z27Order(ord,function(){ z27Gap(z7Shuffle(gaps).slice(0,5),back('written'),sc) },sc) }) });
  var g=z53Story(L), gopen=g&&z38Open(g), gs=g?z49Step(zChId(z38Story(g),0)):0;
  if(z54Acts(L,'reading').length) row('reading','A short text: tap any sentence for the English, then true or false',t('reading'),st.reading?'Again':'Read',function(){ z54Run(L,'reading',back('reading')) });
  else if(g) row('reading',gopen?g.t+' · '+g.en+' · listen, read, answer, then retell':g.t+' · opens when this lesson’s structures are done',gs>=3?true:(gs?gs+'/3':''),gopen?(gs>=3?'Again':'Day '+(Math.min(gs,2)+1)):'',function(){ if(gs>=3) zOpenStory(z38Story(g),0,back('reading')); else z49Go(g) });
  row('listening',z54Acts(L,'listening').length?'Hear it and choose the right reply, then the right tones':'Hear a sentence, choose what it means',t('listening'),(some||z54Acts(L,'listening').length)?(st.listening?'Again':'Listen'):'',function(){ z54Run(L,'listening',function(){ if(!some) return back('listening')(); z27Hear(back('listening'),8) }) });
  try{ z81Row(L,row,st,dU,after,td) }catch(e){}   /* v81: the lesson quiz */
  if(L.l.life) row('life',L.l.life,st.life?true:'',st.life?'':'I did it',function(){ st.life=td; save(); try{ accPush&&accPush(true) }catch(e){} if(after) after(); else zRenderHome() });
  return box }
function z53Card(){ var L=z53Cur(); if(!L) return null; var r=z53Rel(), nU=L.to-L.from+1, dU=z53UDone(L), ls=z53Ls(), box=h('div',{class:'panel z53card',id:'z53'});
  box.appendChild(z12Head('Bài '+L.n+' · '+L.l.t,z53Nm(L.l.lv)+' · lesson '+L.n+' of '+L.of+' · '+L.l.en));
  var note=(r.next===L.l.id&&r.hw)||L.l.note||(!r.next&&r.hw)||''; if(note) box.appendChild(h('div',{class:'z12slip',style:'transform:none'},[h('span',{class:'z12lbl',text:'Thầy dặn · from your teacher'}),h('p',{style:'font-size:16px;font-family:var(--font)',text:note})]));
  box.appendChild(z53Parts(L));
  var last=ls.filter(z53Open).pop(), nx=ls[L.i+1];
  if(dU>=nU&&last&&last.i===L.i&&nx&&z53Cap()!=null) box.appendChild(h('p',{class:'small muted',text:'Structures done. Bài '+nx.n+' ('+z53Nm(nx.l.lv)+') opens when Thầy releases it. Until then: cards, reps, the story and speaking below are all yours.'}));
  box.appendChild(h('button',{class:'btn wide',text:'Lộ trình · the whole course',onclick:z53Road})); return box }
function z53Road(){ var body=zOpen(), ls=z53Ls(), lv=''; body.appendChild(zTop('Lộ trình · course map',null,null)); var kids=[h('p',{class:'small muted',text:'Your teacher’s course: '+ls.length+' lessons. Each lesson has the same parts: pronunciation, dialogues, vocabulary, sample sentences, oral and written practice, reading, listening. Your teacher opens lessons as you go.'})];
  ls.forEach(function(L){ if(L.l.lv!==lv){ lv=L.l.lv; kids.push(h('h2',{text:z53Nm(lv)})) } var open=z53Open(L), nU=L.to-L.from+1, dU=z53UDone(L), st=z53St(L.l.id), all=dU>=nU;
    kids.push(h('button',{class:'stu z53l'+(open?'':' lock'),disabled:open?null:'disabled',onclick:function(){ z53Lesson(L) }},[h('div',{},[h('b',{text:'Bài '+L.n+' · '+L.l.t}),h('div',{class:'small muted',text:L.l.en})]),h('div',{class:'small muted',style:'text-align:right',text:open?(all?'✓ structures done':dU+' of '+nU+' structures')+(st.life?' · real life ✓':''):'Opens with Thầy'})])) });
  zSwap(body,kids) }
function z53Lesson(L){ var body=zOpen(); body.appendChild(zTop('Bài '+L.n+' · '+z53Nm(L.l.lv),null,['Course map',z53Road])); zSwap(body,[h('h1',{text:L.l.t}),h('p',{class:'muted',text:L.l.en}),z53Parts(L,function(){ z53Lesson(L) })]) }
var zRenderHome53=zRenderHome; zRenderHome=function(){ zRenderHome53(); try{ var el=$('#z-home'); if(!el||!z53On()) return; var old=el.querySelector('#z53'); if(old) old.remove(); var c=z53Card(), core=el.querySelector('#z27'); if(!c) return; if(core&&core.parentNode===el) el.insertBefore(c,core); else el.insertBefore(c,el.firstChild) }catch(e){} };

/* ===== 54 · the teacher's exercise types, made interactive (data in the plan: lesson.acts). sub = substitution drill (oral),
   fix = transform / rearrange by building the sentence (written), reply = hear it and choose the reply, tone = hear it and
   choose the tone marks (listening), tf = short reading with tap-for-English and true/false (reading) ===== */
var Z54M={sub:'oral',fix:'written',reply:'listening',tone:'listening',tf:'reading'};
function z54Acts(L,part){ return ((L.l&&L.l.acts)||[]).filter(function(a){ return Z54M[a.k]===part }) }
function z54Run(L,part,done){ var acts=z54Acts(L,part), i=0, F={sub:z54Sub,fix:z54Fix,reply:z54Pick,tone:z54Pick,tf:z54Tf}; function nx(){ if(i>=acts.length) return done(); var a=acts[i++]; try{ F[a.k](a,nx) }catch(e){ nx() } } nx() }
function z54Bare(t){ return String(t).normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D').normalize('NFC') }
function z54Sub(a,next){ var body=zOpen(), tok=Z.tok, k=-1; body.appendChild(zTop('Thay thế · swap one word',0,null)); function full(w){ return a.f.replace('___',w) }
  function intro(){ var list=h('div',{class:'stack',style:'gap:8px'}); a.o.forEach(function(o){ list.appendChild(h('button',{class:'z53dl',onclick:function(){ zSay(full(o[0])) }},[h('span',{text:full(o[0])}),h('div',{class:'small muted',text:a.en+' · '+o[1]})])) });
    zSwap(body,[h('span',{class:'lbl',text:'One pattern, many people'}),h('h1',{text:a.f}),h('p',{class:'muted',text:a.en+'. Only one word changes. Tap each line to hear it, and say it after the voice.'}),list,h('button',{class:'btn primary wide',text:'Now you say them',onclick:function(){ k=0; ask() }})]) }
  function ask(){ if(tok!==Z.tok) return; var bar=$('.sess-top .bar i',body); if(bar) bar.style.width=Math.round(k/a.o.length*100)+'%'; if(k>=a.o.length) return next(); var o=a.o[k], out=h('div',{class:'stack'}), b=h('button',{class:'btn primary wide',text:'I said it · show me'});
    b.onclick=function(){ b.remove(); out.appendChild(h('div',{class:'panel rf-reveal'},[h('div',{class:'row',style:'flex-wrap:nowrap;justify-content:center'},[zVi(full(o[0]),24),zPlay(full(o[0]))])])); zSay(full(o[0])); out.appendChild(h('button',{class:'btn primary wide',id:'rf-next',text:k<a.o.length-1?'Next':'Done',onclick:function(){ k++; ask() }})) };
    zSwap(body,[h('span',{class:'lbl',text:(k+1)+' / '+a.o.length+' · say it to'}),h('h1',{text:o[1]}),h('p',{class:'z12en',style:'font-size:18px',text:a.f+'  ·  '+a.en}),b,out]) }
  intro() }
function z54Fix(a,next){ z27Order(a.q.map(function(x){ return [x[0],x[1]] }),next,{o:0,on:0}) }
function z54Pick(a,next){ var body=zOpen(), tok=Z.tok, i=0, right=0, tone=a.k==='tone'; body.appendChild(zTop(tone?'Nghe · hear it, choose the tones':'Nghe · hear it, choose the reply',0,null));
  function show(){ if(tok!==Z.tok) return; var bar=$('.sess-top .bar i',body); if(bar) bar.style.width=Math.round(i/a.q.length*100)+'%'; if(i>=a.q.length){ zSwap(body,[h('div',{class:'panel',style:'align-items:center;text-align:center'},[h('span',{class:'lbl',text:'Done'}),h('div',{class:'score',text:right+' / '+a.q.length}),h('button',{class:'btn primary wide',text:'Next',onclick:next})])]); return }
    var q=a.q[i], heard=q[0], good=tone?q[0]:q[2], opts=z7Shuffle(tone?[q[0],q[1],q[2]]:[q[2],q[3],q[4]]), done=false, list=h('div',{class:'stack'}), out=h('div',{class:'stack'});
    opts.forEach(function(o){ var b=h('button',{class:'btn wide z13opt',text:o,onclick:function(){ if(done) return; done=true; var ok=o===good; if(ok) right++; b.classList.add(ok?'good':'bad'); if(!ok) [].forEach.call(list.children,function(x,k){ if(opts[k]===good) x.classList.add('good') });
        out.appendChild(h('div',{class:'panel rf-reveal'},tone?[h('div',{class:'row',style:'flex-wrap:nowrap;justify-content:center'},[zVi(q[0],24),zPlay(q[0])]),h('div',{class:'small muted',text:q[3]+' · say it once yourself.'})]:[h('div',{class:'small muted',text:'They said'}),h('div',{class:'row',style:'flex-wrap:nowrap;justify-content:center'},[zVi(q[0],20),zPlay(q[0])]),h('div',{class:'small muted',text:q[1]}),h('div',{class:'small muted',text:'You answer'}),h('div',{class:'row',style:'flex-wrap:nowrap;justify-content:center'},[zVi(q[2],20),zPlay(q[2])])]));
        if(!tone) zSay(q[2]); out.appendChild(h('button',{class:'btn primary wide',id:'rf-next',text:'Next',onclick:function(){ i++; show() }})) }}); list.appendChild(b) });
    zSwap(body,[h('span',{class:'lbl',text:(i+1)+' / '+a.q.length}),h('h2',{text:tone?'Which one did you hear?':'Someone says this to you. What do you answer?'}),tone?h('p',{class:'z12en',style:'font-size:20px',text:z54Bare(q[0])+'  ·  '+q[3]}):null,h('button',{class:'btn wide',text:'🔊 Hear it again',onclick:function(){ zSay(heard) }}),list,out]); setTimeout(function(){ if(tok===Z.tok) zSay(heard) },350) }
  show() }
function z54Tf(a,next){ var body=zOpen(), left=a.s.length, right=0; body.appendChild(zTop('Đọc hiểu · reading',null,null));
  var pass=h('div',{class:'z54pass'}); a.p.forEach(function(x){ var en=h('span',{class:'small muted',hidden:true,text:' ('+x[1]+') '}), sp=h('span',{class:'z54s',text:x[0]+' ',onclick:function(){ en.hidden=false; zSay(x[0]) }}); pass.appendChild(sp); pass.appendChild(en) });
  var qs=h('div',{class:'stack'}), end=h('div',{class:'stack'});
  a.s.forEach(function(x){ var fb=h('div',{class:'small muted'}), row=h('div',{class:'row',style:'gap:8px'}), done=false; [['Đúng · true',true],['Sai · false',false]].forEach(function(o){ var b=h('button',{class:'btn z13opt',style:'flex:1',text:o[0],onclick:function(){ if(done) return; done=true; var ok=o[1]===x[1]; if(ok) right++; b.classList.add(ok?'good':'bad'); fb.textContent=(ok?'✓ ':'✗ ')+x[2]; left--; if(!left) end.appendChild(h('button',{class:'btn primary wide',text:right+' of '+a.s.length+' · next',onclick:next})) }}); row.appendChild(b) });
    qs.appendChild(h('div',{class:'panel'},[h('div',{class:'row',style:'flex-wrap:nowrap;gap:8px'},[h('div',{style:'flex:1'},[zVi(x[0],18)]),zPlay(x[0])]),row,fb])) });
  zSwap(body,[h('span',{class:'lbl',text:'Read it. Tap a sentence to hear it and see the English, then tap a word in it for just that word.'}),h('div',{class:'panel'},[pass,h('button',{class:'btn wide',text:'▶ Hear it all',onclick:function(){ zSay(a.p.map(function(x){ return x[0] }).join(' ')) }})]),h('span',{class:'lbl',text:'True or false?'}),qs,end]) }

/* ===== 56 · one way to record everywhere: tap to record, tap to stop, try again. Nothing cuts you off on a pause.
   z56Btn = the button. z56Gate = for the screens that used to start listening by themselves (everyday questions, scenes,
   speak now): while the pace is "slow" (units 1–10 or Slow and steady) they wait for a tap; later they listen by themselves. ===== */
var Z56={arm:false,cur:null,tap:function(){ try{ return z52Stage()===1 }catch(e){ return true } }};
function z56Btn(o){ var b=h('button',{class:(o.cls||'btn primary wide')+' z55rec',text:o.label}), st={on:false,n:0,mr:null,user:false}; b.z56=st;
  function shut(){ st.on=false; st.mr=null; SPEECH.fast=0; if(Z56.cur===st) Z56.cur=null; b.classList.remove('on'); b.textContent=st.n?(o.again||'↻ Try again'):o.label }
  st.kill=function(){ if(!st.on) return; try{ if(st.mr){ st.mr.onstop=null; st.mr.stop() } else if(SPEECH.cur) SPEECH.cur.abort() }catch(e){} st.n=Math.max(0,st.n-1); shut() };
  b.addEventListener('click',function(){
    if(st.on){ st.user=true; var tries=0; (function end(){ if(!st.on) return; if(st.mr){ try{ st.mr.stop() }catch(e){} } else if(SPEECH.cur) SPEECH.cur.stop(); else if(tries++<10) setTimeout(end,150) })(); return }
    if(Z56.cur) Z56.cur.kill(); try{ stopAudio(); ZS.tok++ }catch(e){}
    st.on=true; st.user=false; st.n++; Z56.cur=st; var t0=Date.now(), cap=o.cap||20000; if(o.start) o.start(); b.textContent='■ Tap to stop'; b.classList.add('on');
    function fin(res){ if(!st.on) return; shut(); if(!b.isConnected) return; o.done(res) }
    /* if speech recognition gives up by itself (no connection, some phones), keep recording the sound until the tap */
    function plain(){ try{ if(!SPEECH.stream||!window.MediaRecorder) return false; var ch=[], mr=new MediaRecorder(SPEECH.stream); mr.ondataavailable=function(e){ if(e.data&&e.data.size) ch.push(e.data) };
      mr.onstop=function(){ var bl=new Blob(ch,{type:mr.mimeType||'audio/webm'}), u=null; try{ u=URL.createObjectURL(bl) }catch(e){} fin({alts:[],url:u,blob:bl,first:0,total:Date.now()-t0,plain:true}) };
      mr.start(); st.mr=mr; setTimeout(function(){ try{ if(st.mr===mr&&mr.state!=='inactive') mr.stop() }catch(e){} },Math.max(2000,cap-(Date.now()-t0))); return true }catch(e){ return false } }
    Z56.arm=true; SPEECH.fast=60000;
    zHear(cap,function(t){ if(st.on&&t&&o.interim) o.interim(t) }).then(function(res){ SPEECH.fast=0; if(!st.on) return; if(!st.user&&!(res.alts||[]).length&&Date.now()-t0<cap-3000&&b.isConnected&&plain()) return; fin(res) }) });
  return b }
var listenFor56=listenFor; listenFor=function(ms,a,b){ if(!Z56.arm&&SPEECH.fast===60000) SPEECH.fast=0; Z56.arm=false; return listenFor56(ms,a,b) };
var closeSheet56=closeSheet; closeSheet=function(){ try{ if(Z56.cur) Z56.cur.kill(); SPEECH.fast=0 }catch(e){} return closeSheet56.apply(this,arguments) };
var zHear56=zHear;
function z56Gate(ms,onInterim){ return new Promise(function(resolve){ var sb=$('#sheet-body'), at=sb&&!$('#sheet').hidden&&(sb.querySelector('.z7status.on')||[].slice.call(sb.querySelectorAll('p.heard')).pop());
  if(!at){ zHear56(ms,onInterim).then(resolve); return }
  [].forEach.call(sb.querySelectorAll('.z56gate'),function(x){ try{ x.z56.kill() }catch(e){} x.remove() });
  [].forEach.call(sb.querySelectorAll('p,div,span'),function(x){ if(!x.children.length&&/^Listening · /.test(x.textContent)) x.textContent='Your turn · tap, say it, tap again' });
  if(/Your turn · (answer now|ask the question)$/.test(at.textContent)) at.textContent=at.textContent.replace(/ · (answer now|ask the question)$/,function(m,w){ return ' · tap, '+(w==='answer now'?'answer':'ask the question')+', tap again' });
  [].forEach.call(sb.querySelectorAll('button'),function(x){ if(x.textContent==='I\'m done') x.hidden=true });
  var mo=null, b=z56Btn({label:'🎤 Tap to answer',again:'🎤 Tap to answer',cap:Math.max(ms,20000),interim:onInterim,done:function(res){ clean(); resolve(res) }}); b.classList.add('z56gate');
  function clean(){ try{ mo&&mo.disconnect() }catch(e){} b.remove() }
  at.parentNode.insertBefore(b,at.nextSibling);
  try{ mo=new MutationObserver(function(){ if(!at.isConnected||!b.isConnected||(!b.z56.on&&sb.querySelector('#rf-next'))){ try{ b.z56.kill() }catch(e){} clean() } }); mo.observe(sb,{childList:true,subtree:true}) }catch(e){} }) }
zHear=function(ms,onInterim){ if(Z56.arm||!zMic()||!Z56.tap()) return zHear56(ms,onInterim); return z56Gate(ms,onInterim) };

/* ===== 57 · user guide (data/guide.json, pictures in img/guide): More → Hướng dẫn, a button at the bottom of Home, and #guide ===== */
var Z57={g:null};
function z57Load(){ return Z57.g?Promise.resolve(Z57.g):fetch('data/guide.json').then(function(r){ return r.json() }).then(function(j){ Z57.g=j; return j }) }
function z57Blocks(s){ var out=[]; (s.b||[]).forEach(function(b){
    if(typeof b==='string') out.push(h('p',{text:b}));
    else if(b.ol) out.push(h('ol',{class:'z57l'},b.ol.map(function(x){ return h('li',{text:x}) })));
    else if(b.ul) out.push(h('ul',{class:'z57l'},b.ul.map(function(x){ return h('li',{text:x}) })));
    else if(b.tb) out.push(h('div',{class:'z57tb'},b.tb.map(function(r){ return h('div',{class:'z57r'},[h('b',{text:r[0]}),h('span',{text:r[1]})]) })));
    else if(b.img) out.push(h('figure',{class:'z57f'},[h('img',{src:'img/guide/'+b.img,alt:b.cap||'',loading:'lazy'}),b.cap?h('figcaption',{class:'small muted',text:b.cap}):null])) });
  return out }
function z57Guide(){ var body=zOpen(); body.appendChild(zTop('Hướng dẫn · how it works',null,null)); zSwap(body,[h('p',{class:'muted',text:'Loading…'})]);
  z57Load().then(function(g){ var G=g.student, toc=h('div',{class:'z57toc'}), kids=[h('h1',{text:G.title}),h('p',{class:'muted',text:G.intro}),toc];
    G.sections.forEach(function(s,i){ var sec=h('div',{class:'panel z57s'},[h('span',{class:'lbl',text:(i+1)+(s.vi?' · '+s.vi:'')}),h('h2',{text:s.t})].concat(z57Blocks(s)));
      toc.appendChild(h('button',{class:'chip',text:(i+1)+' · '+s.t,onclick:function(){ try{ sec.scrollIntoView({block:'start',behavior:'smooth'}) }catch(e){} }})); kids.push(sec) });
    kids.push(h('button',{class:'btn primary wide',text:'Done',onclick:function(){ closeSheet() }})); zSwap(body,kids) }).catch(function(){ zSwap(body,[h('p',{class:'muted',text:'The guide could not load. Check your connection and try again.'})]) }) }
var z7RenderMore57=z7RenderMore; z7RenderMore=function(){ z7RenderMore57(); try{ var g=$('#z-more .setgrid'); if(g&&!g.querySelector('.z57t')) g.insertBefore(h('button',{class:'settile gt3 z57t',onclick:z57Guide},[h('span',{class:'gpic','aria-hidden':'true',text:'📖'}),h('b',{text:'Hướng dẫn'}),h('span',{class:'small muted',text:'How the app works'})]),g.firstChild) }catch(e){} };
var zRenderHome57=zRenderHome; zRenderHome=function(){ zRenderHome57(); try{ var el=$('#z-home'); if(el&&!el.querySelector('.z57h')) el.appendChild(h('button',{class:'btn wide z57h',onclick:z57Guide},[h('b',{text:'Hướng dẫn'}),h('span',{text:' · how the app works'})])) }catch(e){} };
try{ var z57Hash=function(){ if(location.hash==='#guide'){ try{ history.replaceState(null,'','#home') }catch(e){ location.hash='home' } setTimeout(function(){ try{ if(S.set.ob7&&$('#sheet').hidden) z57Guide() }catch(e){} },900) } }; window.addEventListener('hashchange',z57Hash); z57Hash() }catch(e){}

/* ===== 58 · "everything open" for one account (the owner, or to show the app): set by the teacher on that student's page
   (rel.all). Every lesson, unit, story and tool is open without marking anything as done. Progress is not touched. ===== */
function z58All(){ try{ return !!(S.set.rl53&&S.set.rl53.all) }catch(e){ return false } }
var z27N58=z27N; z27N=function(){ try{ if(z58All()&&Z27&&Z27.units) return Z27.units.length }catch(e){} return z27N58() };
var z38Open58=z38Open; z38Open=function(g){ try{ if(z58All()) return !!(Z27&&Z27.on) }catch(e){} return z38Open58(g) };
var z37Done58=z37Done; z37Done=function(){ return z58All()?99:z37Done58() };
var z50VnOn58=z50VnOn; z50VnOn=function(){ try{ if(z58All()) return !!(Z27&&Z27.on) }catch(e){} return z50VnOn58() };
var zRenderHome58=zRenderHome; zRenderHome=function(){ zRenderHome58(); try{ var c=$('#z53'); if(c&&z58All()&&!c.querySelector('.z58n')){ var b=c.querySelector('button.btn.wide:last-of-type'); c.insertBefore(h('p',{class:'small muted z58n',text:'Everything is open on this account: every lesson, story and tool, in any order. Your teacher set this.'}),c.lastChild) } }catch(e){} };


/* ===== 59 · bright look (the default) and the Home hub: Thầy Tâm welcomes you, one "continue" button, six big tiles =====
   Look: S.set.look59 = 'bright' (default) | 'old' (then S.set.skin night/dusk/classic applies as before).
   Hub: view 'hub' (#v-hub). It is the landing page when the link has no #; "Hôm nay · Today" keeps the full day plan. */
function z59Bright(){ return S.set.look59!=='old' }
var z19Skin59=z19Skin; z19Skin=function(){ return z59Bright()?'dusk':z19Skin59() };
var z19Apply59=z19Apply; z19Apply=function(){ z19Apply59(); try{ var r=document.documentElement; if(z59Bright()){ r.setAttribute('data-look','bright'); var m=document.querySelector('meta[name="theme-color"]'); if(m) m.setAttribute('content','#F3F6FB') } else r.removeAttribute('data-look') }catch(e){} };
(function(){ try{ if(!document.getElementById('z59font')){ var l=document.createElement('link'); l.id='z59font'; l.rel='stylesheet'; l.href='https://fonts.googleapis.com/css2?family=Nunito:wght@500;600;700;800;900&display=swap'; document.head.appendChild(l) } }catch(e){} })();
z19Panel=function(){ var box=h('div',{class:'panel z19p'},[h('span',{class:'lbl',text:'Look'})]), r=h('div',{class:'row'}), O=[['bright','Sáng · Bright'],['night','Sài Gòn đêm · Night'],['dusk','Hoàng hôn · Dusk'],['classic','Xưa · Classic']];
  function cur(){ return z59Bright()?'bright':z19Skin59() }
  O.forEach(function(o){ r.appendChild(h('button',{class:'chip','aria-pressed':String(cur()===o[0]),text:o[1],onclick:function(){ if(o[0]==='bright') S.set.look59='bright'; else { S.set.look59='old'; S.set.skin=o[0] } save(); z19Apply(); [].forEach.call(r.children,function(x,i){ x.setAttribute('aria-pressed',String(O[i][0]===o[0])) }) }})) }); box.appendChild(r); return box };
z19Apply();

var Z59IC={
  snd:'<svg viewBox="0 0 48 48" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 36 L14 12 L22 36 M9 28 h10"/><path class="z59w1" d="M30 20 q6 4 0 12"/><path class="z59w2" d="M36 14 q11 10 0 24"/></svg>',
  scn:'<svg viewBox="0 0 48 48" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 22 L24 7 L43 22 M10 19 V41 H38 V19"/><circle cx="19" cy="27" r="3.4"/><circle cx="30" cy="27" r="3.4"/><path d="M13 41 q0 -8 6 -8 q6 0 6 8 M24 41 q0 -8 6 -8 q6 0 6 8"/></svg>',
  bld:'<svg viewBox="0 0 48 48" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="27" width="17" height="14" rx="3"/><rect x="26" y="27" width="17" height="14" rx="3"/><rect x="15" y="9" width="18" height="14" rx="3"/><path d="M24 23 v4"/></svg>',
  gam:'<svg viewBox="0 0 48 48" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="6" width="15" height="15" rx="4"/><rect x="27" y="6" width="15" height="15" rx="4"/><rect x="6" y="27" width="15" height="15" rx="4"/><path d="M29 35 l4 4 l8 -9"/></svg>',
  sto:'<svg viewBox="0 0 48 48" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M24 12 q-8 -5 -18 -3 V37 q10 -2 18 3 q8 -5 18 -3 V9 q-10 -2 -18 3 Z M24 12 V40"/><path d="M11 17 h7 M11 24 h7 M30 17 h7 M30 24 h7"/></svg>',
  lis:'<svg viewBox="0 0 48 48" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M8 28 V24 a16 16 0 0 1 32 0 v4"/><rect x="5" y="27" width="9" height="14" rx="4"/><rect x="34" y="27" width="9" height="14" rx="4"/></svg>',
  go:'<svg width="34" height="34" viewBox="0 0 34 34"><circle cx="17" cy="17" r="17" fill="rgba(255,255,255,.25)"/><path d="M13 10 L24 17 L13 24 Z" fill="#fff"/></svg>' };
function z59Tam(){ var inner=''; try{ var a=Z21TA.indexOf('<g transform='), b=Z21TA.lastIndexOf('</g></g>'); if(a>=0&&b>a) inner=Z21TA.slice(a,b)+'<g><path d="M13 -70 q9 -3 13 -15" fill="none" stroke="#27336B" stroke-width="7.500" stroke-linecap="round"/><path d="M26 -85 l3 -11" fill="none" stroke="#EDBE95" stroke-width="5.500" stroke-linecap="round"/><circle cx="29.500" cy="-100" r="4.800" fill="#EDBE95" stroke="#1B1230" stroke-width="1.600"/><animateTransform attributeName="transform" type="rotate" values="-6 13 -70;16 13 -70;-6 13 -70;16 13 -70;-6 13 -70;-6 13 -70" keyTimes="0;.12;.24;.36;.48;1" dur="3.200s" repeatCount="indefinite"/></g></g>' }catch(e){} return h('div',{class:'z59tam','aria-hidden':'true',html:'<svg viewBox="-32 -146 64 152">'+inner+'</svg>'}) }
/* the tiles: [key, colour, shadow, Vietnamese, English, icon, action, badge] — later blocks replace an action by setting Z59.act[key] */
var Z59={act:{}, tiles:[
  ['snd','#2F7BF6','#1E5BC6','Âm','Letters and sounds','snd',function(){ location.hash='van' }],
  ['scn','#12A26E','#0B7A52','Cảnh','Tap around a scene','scn',null],
  ['bld','#7C5CFC','#5A3FD0','Mẫu câu','Build sentences','bld',null],
  ['gam','#FF8A1F','#D96A06','Trò chơi','Games','gam',function(){ try{ z10Games() }catch(e){ location.hash='prac' } }],
  ['sto','#F0527A','#C93A5F','Truyện','Stories','sto',function(){ location.hash='story' }],
  ['lis','#0FA8A1','#0A807B','Nghe','Listening','lis',null] ]};
function z59Ring(pct,lab){ var r=34, c=2*Math.PI*r, off=c*(1-Math.max(0,Math.min(100,pct))/100);
  return h('div',{class:'z59ring',html:'<svg viewBox="0 0 84 84"><circle cx="42" cy="42" r="'+r+'" fill="none" stroke="#E3EAF5" stroke-width="9"/><circle class="arc" cx="42" cy="42" r="'+r+'" fill="none" stroke="#12A26E" stroke-width="9" stroke-linecap="round" stroke-dasharray="'+c.toFixed(1)+'" stroke-dashoffset="'+c.toFixed(1)+'" data-off="'+off.toFixed(1)+'" transform="rotate(-90 42 42)"/></svg><b>'+pct+'%</b><span>'+lab+'</span>'}) }
function z59Bar(lab,n,of,col){ return h('div',{class:'z59bar'},[h('div',{class:'t'},[h('span',{text:lab}),h('b',{text:n+' / '+of})]),h('div',{class:'tr'},[h('i',{style:'width:'+(of?Math.round(n/of*100):0)+'%;background:'+(col||'#2F7BF6')})])]) }
function z59Today(){ /* the part under the tiles: where you are, what Thầy set, how long today, start */
  var p=h('div',{class:'panel z59day'}), cur=null, lv='', lvN='', done=0, tot=0, ld=0, lt=0, bn=0;
  try{ if(z53On()){ cur=z53Cur(); if(cur){ lv=cur.l.lv; lvN=z53Nm(lv); ld=z53UDone(cur); lt=cur.to-cur.from+1; z53Ls().filter(function(x){ return x.l.lv===lv }).forEach(function(x,k){ if(x.l.id===cur.l.id) bn=k+1 }) } } }catch(e){}
  try{ var k=z27St().d; if(!lv){ var nu=Z27.units[Math.min(Z27.units.length-1,Object.keys(k).length)]; lv=nu?nu.lv:'A1'; lvN=lv } Z27.units.forEach(function(u){ if(u.lv===lv){ tot++; if(k[u.id]) done++ } }) }catch(e){}
  var pct=tot?Math.round(done/tot*100):0, wk={n:0}; try{ wk=z12Week() }catch(e){}
  var beg=false; try{ beg=z26On() }catch(e){}
  p.appendChild(h('div',{class:'z59dh'},[z59Ring(pct,lvN||'course'),h('div',{class:'z59dt'},[h('span',{class:'lbl',text:'Bài hôm nay · today’s lesson'}),h('h2',{text:beg?'Bắt đầu từ đầu · first steps':(cur?('Bài '+bn+' · '+cur.l.t):'Your plan for today')}),h('p',{class:'muted',text:beg?'Sounds, tones and your first words, one step at a time.':(cur?(cur.l.en||''):'The next unit, your cards and some listening.')})])]));
  if(!beg){ if(cur) p.appendChild(z59Bar('This lesson · units done',ld,lt,'#2F7BF6')); p.appendChild(z59Bar((lvN||'Course')+' · units done',done,tot,'#12A26E')) }
  var dots=h('div',{class:'z59wk'}); (wk.days||[]).forEach(function(d){ dots.appendChild(h('span',{class:(d.on?'on ':'')+(d.today?'td':'')},[h('i'),document.createTextNode(d.l)])) });
  p.appendChild(h('div',{class:'z59bar'},[h('div',{class:'t'},[h('span',{text:'This week · goal 6 days'}),h('b',{text:(wk.n||0)+' / 6'})]),dots]));
  try{ var r=z53Rel(), note=(r&&r.hw)||(cur&&cur.l.note)||''; if(note) p.appendChild(h('div',{class:'z59note'},[z21Av(),h('div',{},[h('b',{text:'Thầy Tâm'}),h('p',{text:note})])])) }catch(e){}
  if(!beg){ var mins=60; try{ mins=z12Mins() }catch(e){} var row=h('div',{class:'z59mins'}), go=h('button',{class:'btn primary wide'});
    function lab(){ go.textContent='Bắt đầu · start today ('+mins+' min)' }
    [[10,'Quick'],[30,'Short'],[60,'Medium'],[90,'Long']].forEach(function(o){ row.appendChild(h('button',{'aria-pressed':String(o[0]===mins),onclick:function(){ mins=o[0]; S.set.mins=mins; save(); [].forEach.call(row.children,function(x,i){ x.setAttribute('aria-pressed',String([10,30,60,90][i]===mins)) }); lab() }},[h('b',{text:o[0]+'′'}),h('small',{text:o[1]})])) });
    p.appendChild(h('span',{class:'lbl',text:'How long today?'})); p.appendChild(row); lab();
    go.onclick=function(){ location.hash='home'; setTimeout(function(){ try{ zRenderHome(); var b=$('#z-plan .btn.primary'); if(b) b.click() }catch(e){} },80) }; p.appendChild(go) }
  p.appendChild(h('button',{class:'btn wide',text:beg?'Open my first steps':'See the whole lesson',onclick:function(){ location.hash='home' }}));
  setTimeout(function(){ try{ var a=p.querySelector('.z59ring .arc'); if(a) a.setAttribute('stroke-dashoffset',a.getAttribute('data-off')) }catch(e){} },60);
  return p }
function z59Hub(){ var box=$('#z-hub'); if(!box) return; box.innerHTML='';
  var nm=(S.me&&S.me.name)||'';
  box.appendChild(h('div',{class:'z59hero'},[ h('div',{class:'z59t0'},[ h('span',{class:'z59hi',text:'Thầy Tâm'}), h('h1',{text:nm?('Chào '+nm+'!'):'Xin chào!'}), h('div',{class:'z59bub',text:'Welcome to your lesson.'}) ]), z59Tam() ]));
  var g=h('div',{class:'z59grid'});
  Z59.tiles.forEach(function(t){ var act=Z59.act[t[0]]||t[6]; var b=h('button',{class:'z59t z59-'+t[0],style:'--c:'+t[1]+';--sh:'+t[2],onclick:function(){ if(act) act(); }},[ h('div',{class:'ic',html:Z59IC[t[5]]}), h('div',{},[h('b',{text:t[3]}),h('span',{text:t[4]})]) ]);
    if(!act){ b.appendChild(h('em',{text:'Soon'})); b.style.opacity='.72' } g.appendChild(b) });
  box.appendChild(g);
  box.appendChild(z59Today());
  var more=h('div',{class:'z59more'});
  [['Thẻ','Cards',function(){ location.hash='fc' }],['Nói','Speak',function(){ location.hash='quest' }],['Tất cả','All practice',function(){ location.hash='prac' }]].forEach(function(m){ more.appendChild(h('button',{onclick:m[2]},[document.createTextNode(m[0]),h('small',{text:m[1]})])) });
  box.appendChild(more) }
VIEWS.push('hub');
var go59=go; go=function(v){ if((v==='home'||!v)&&!location.hash) v='hub'; go59(v); if(v==='hub'){ try{ z59Hub() }catch(e){} } };
var renderAll59=renderAll; renderAll=function(){ renderAll59(); try{ var s=$('#v-hub'); if(s&&!s.hidden) z59Hub() }catch(e){} };
(function(){ try{ var nav=$('#tabs'); if(!nav||nav.querySelector('[data-go="hub"]')) return;
  var b=h('button',{class:'tab','data-go':'hub',html:'<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="7" height="7" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="13" y="4" width="7" height="7" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="4" y="13" width="7" height="7" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="13" y="13" width="7" height="7" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/></svg><b>Trang chủ</b>Home'});
  b.addEventListener('click',function(){ if(location.hash!=='#hub') location.hash='hub'; else go('hub') }); nav.insertBefore(b,nav.firstChild);
  var p=nav.querySelector('[data-go="prac"]'); if(p) p.style.display='none' }catch(e){} })();
/* Today page, simpler: the lesson, the core unit and today's route stay; the extras fold under one button (S.set.more59=1 keeps them open) */
var zRenderHome59=zRenderHome; zRenderHome=function(){ zRenderHome59(); try{ var zh=$('#z-home'); if(!zh||!z59Bright()) { if(zh) zh.classList.remove('z59less'); return }
  var old=zh.querySelector('.z59fold'); if(old) old.remove(); var plan=$('#z-plan'); if(!plan||plan.parentNode!==zh) return;
  var open=!!S.set.more59; zh.classList.toggle('z59less',!open);
  var b=h('button',{class:'btn wide z59fold',text:open?'Show less':'More for today · missions, situations, your week',onclick:function(){ S.set.more59=open?0:1; save(); zRenderHome() }});
  zh.insertBefore(b,plan.nextSibling) }catch(e){} };


/* ===== 60 · Games, one clean screen: pick a set of words (a lesson, or everything so far), then pick a game. Same content, many games.
   Games: Match up, Flash cards, Unjumble, Find the match, Listen and choose. Sets come from the open lessons (core units);
   other blocks can add sets with Z60.extra.push(function(){ return [set,…] }).  set = {id,t,en,words:[{vi,en,ex,exen}],sents:[{vi,en}]}
   Best scores: S.set.g60[setId+':'+game] = {best (percent), n (times played), t}. ===== */
var Z60={extra:[],sel:null,byK:{}};
function z60Has(vi){ try{ if(Z60.pix&&Z60.pix[vi]) return true; return !!Z12.art[String(vi||'').normalize('NFC')] }catch(e){ return false } }
function z60En(en){ en=String(en||'').split(';')[0].trim(); return en.length>34?en.slice(0,32)+'…':en }
function z60FromUnits(us){ var W=[], seen={}, X=[], ss={};
  function add(vi,en){ if(!vi||ss[vi]) return; var n=vi.trim().split(/\s+/).length; if(n<3||n>8) return; ss[vi]=1; X.push({vi:vi,en:en||''}) }
  us.forEach(function(u){ (u.w||[]).forEach(function(w){ var k=String(w[0]).toLowerCase(); if(seen[k]) return; seen[k]=1; W.push({vi:w[0],en:w[1],ex:w[2]||'',exen:w[3]||''}) });
    (u.ex||[]).forEach(function(e){ add(e[0],e[1]) }); (u.w||[]).forEach(function(w){ if(w[2]) add(w[2],w[3]) }) });
  return {words:W,sents:X} }
function z60Sets(){ var out=[], n=0; try{ n=z27N() }catch(e){} if(!Z27||!Z27.units) return out; n=Math.max(n,1);
  try{ if(z53On()){ var cnt={}; z53Ls().forEach(function(L){ cnt[L.l.lv]=(cnt[L.l.lv]||0)+1; if(L.from>=n) return; var d=z60FromUnits(Z27.units.slice(L.from,Math.min(L.to+1,n))); if(d.words.length<4) return;
      out.push({id:'L'+L.l.id,t:'Bài '+cnt[L.l.lv],en:z53Nm(L.l.lv)+' · '+(L.l.en||L.l.t),lesson:L.l.id,words:d.words,sents:d.sents}) }) } }catch(e){ out=[] }
  if(!out.length){ for(var i=0;i<n;i+=3){ var d=z60FromUnits(Z27.units.slice(i,Math.min(i+3,n))); if(d.words.length>=4) out.push({id:'U'+i,t:'Units '+(i+1)+'–'+Math.min(i+3,n),en:'',words:d.words,sents:d.sents}) } }
  if(out.length>1){ var all=z60FromUnits(Z27.units.slice(0,n)); out.push({id:'all',t:'Tất cả',en:'Everything so far',words:all.words,sents:all.sents}) }
  Z60.extra.forEach(function(f){ try{ (f()||[]).forEach(function(s){ out.push(s) }) }catch(e){} });
  return out }
function z60Default(sets){ try{ var c=z53Cur(); if(c) for(var i=0;i<sets.length;i++) if(sets[i].lesson===c.l.id) return sets[i] }catch(e){} return sets[0] }
function z60Best(set,g){ var o=(S.set.g60||{})[set.id+':'+g.k]; return o&&o.n?o:null }
var Z60P=['#E4EEFF','#FFE6EC','#E0F5EC','#FFF0D9','#EEE8FF','#DBF4F1'], Z60D=['#2F7BF6','#F0527A','#12A26E','#FF8A1F','#7C5CFC','#0FA8A1'];
function z60Hash(t){ var n=0; t=String(t); for(var i=0;i<t.length;i++) n=(n*31+t.charCodeAt(i))%997; return n }
function z60Pic(vi,cls){ var px=Z60.pix&&Z60.pix[vi], el=px?h('div',{class:'fcpic z12pic '+(cls||'xs')+' z68px','aria-hidden':'true',html:px}):z12Pic(vi,cls||'xs'); el.classList.add('z60pf'); el.style.background=Z60P[z60Hash(vi)%6]; return el }
/* prefer words that have a picture (about two in three), so the games look alive, without dropping the picture-less words */
function z60Take(words,n){ var w=shuffle(words), pic=w.filter(function(x){ return z60Has(x.vi) }), no=w.filter(function(x){ return !z60Has(x.vi) }), np=Math.min(pic.length,Math.ceil(n*.67)), out=pic.slice(0,np).concat(no.slice(0,n-np)); if(out.length<n) out=out.concat(pic.slice(np,np+n-out.length)); return shuffle(out) }
/* split a sentence into the pieces a learner moves: known two- and three-syllable words stay in one piece (cà phê, Sài Gòn) */
function z60Chunks(vi){ try{ z61Gloss() }catch(e){} var m=String(vi).trim().match(/^(.*?)([.?!…]*)$/), ws=m[1].split(/\s+/), out=[], i=0, G=C6.gloss||{};
  function key(a){ return a.join(' ').toLowerCase().replace(/[,;:“”"()]/g,'').normalize('NFC') }
  while(i<ws.length){ var n=1; for(var len=3;len>=2;len--){ if(i+len<=ws.length&&G[key(ws.slice(i,i+len))]&&!/[,;:]$/.test(ws.slice(i,i+len-1).join(' '))){ n=len; break } } out.push(ws.slice(i,i+n).join(' ')); i+=n }
  return {parts:out,end:m[2]||''} }
/* small sounds: right, wrong, finished. S.set.fx60===0 turns them off (the bell in the game bar) */
var Z60A=null;
function z60Fx(k){ if(S.set.fx60===0) return; try{ var C=window.AudioContext||window.webkitAudioContext; if(!C) return; Z60A=Z60A||new C(); if(Z60A.state==='suspended') Z60A.resume();
    var t=Z60A.currentTime+.01, seq={ok:[[660,0,.09],[990,.08,.16]],no:[[196,0,.18]],win:[[523,0,.12],[659,.11,.12],[784,.22,.12],[1047,.33,.3]],flip:[[420,0,.05]]}[k]||[];
    seq.forEach(function(n){ var o=Z60A.createOscillator(), g=Z60A.createGain(); o.type=k==='no'?'triangle':'sine'; o.frequency.value=n[0]; g.gain.setValueAtTime(.0001,t+n[1]); g.gain.linearRampToValueAtTime(.1,t+n[1]+.012); g.gain.exponentialRampToValueAtTime(.0001,t+n[1]+n[2]); o.connect(g); g.connect(Z60A.destination); o.start(t+n[1]); o.stop(t+n[1]+n[2]+.03) });
    if(k==='no'&&navigator.vibrate) navigator.vibrate(60) }catch(e){} }
var Z60G=[
  {k:'match',t:'Match up',vi:'Nối cặp',d:'Tap a word, then its meaning.',c:'#2F7BF6',need:'words',ic:'<path d="M6 12 h12 M6 24 h12 M6 36 h12 M30 12 h12 M30 24 h12 M30 36 h12"/><path d="M18 12 C24 12 24 36 30 36 M18 36 C24 36 24 24 30 24 M18 24 C24 24 24 12 30 12" stroke-width="2"/>',
    pv:'<rect x="12" y="10" width="34" height="14" rx="5" fill="#fff"/><rect x="12" y="29" width="34" height="14" rx="5" fill="#fff" opacity=".75"/><rect x="12" y="48" width="34" height="14" rx="5" fill="#fff" opacity=".55"/><rect x="74" y="10" width="34" height="14" rx="5" fill="#fff" opacity=".55"/><rect x="74" y="29" width="34" height="14" rx="5" fill="#fff" opacity=".75"/><rect x="74" y="48" width="34" height="14" rx="5" fill="#FFD23F"/><path d="M46 17 C62 17 58 55 74 55" fill="none" stroke="#FFD23F" stroke-width="3.500" stroke-linecap="round"/>'},
  {k:'flash',t:'Flash cards',vi:'Thẻ',d:'See it, say it, turn it over.',c:'#F0527A',need:'words',ic:'<rect x="6" y="12" width="26" height="20" rx="4"/><path d="M14 38 h24 a4 4 0 0 0 4 -4 V18"/><path d="M13 22 h12"/>',
    pv:'<g transform="rotate(-10 60 36)"><rect x="34" y="12" width="46" height="48" rx="8" fill="#fff" opacity=".55"/></g><g transform="rotate(7 60 36)"><rect x="40" y="10" width="46" height="50" rx="8" fill="#fff"/><text x="63" y="43" text-anchor="middle" font-size="22" font-weight="900" fill="#F0527A" font-family="Nunito,sans-serif">Aa</text></g>'},
  {k:'unj',t:'Unjumble',vi:'Xếp câu',d:'Put the words back in order.',c:'#7C5CFC',need:'sents',ic:'<rect x="4" y="18" width="11" height="12" rx="3"/><rect x="18.500" y="18" width="11" height="12" rx="3"/><rect x="33" y="18" width="11" height="12" rx="3"/><path d="M12 10 q12 -8 24 0 M36 10 l-1 -5 M36 10 l-5 1"/>',
    pv:'<g transform="rotate(-8 28 30)"><rect x="12" y="20" width="30" height="18" rx="6" fill="#fff"/></g><g transform="rotate(6 62 44)"><rect x="46" y="34" width="32" height="18" rx="6" fill="#FFD23F"/></g><g transform="rotate(-4 94 26)"><rect x="80" y="16" width="28" height="18" rx="6" fill="#fff" opacity=".75"/></g><path d="M22 58 h76" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-dasharray="2 7" opacity=".8"/>'},
  {k:'find',t:'Find the match',vi:'Tìm từ',d:'Tap the right word until none are left.',c:'#12A26E',need:'words',ic:'<circle cx="21" cy="21" r="12"/><path d="M30 30 L42 42"/><path d="M16 21 l4 4 l7 -8"/>',
    pv:'<rect x="12" y="10" width="28" height="16" rx="5" fill="#fff" opacity=".6"/><rect x="46" y="10" width="28" height="16" rx="5" fill="#fff"/><rect x="80" y="10" width="28" height="16" rx="5" fill="#fff" opacity=".6"/><rect x="12" y="32" width="28" height="16" rx="5" fill="#fff"/><rect x="46" y="32" width="28" height="16" rx="5" fill="#FFD23F"/><rect x="80" y="32" width="28" height="16" rx="5" fill="#fff" opacity=".6"/><circle cx="66" cy="46" r="13" fill="none" stroke="#fff" stroke-width="4"/><path d="M75 56 l10 10" stroke="#fff" stroke-width="5" stroke-linecap="round"/>'},
  {k:'gap',t:'Fill the gap',vi:'Điền từ',d:'One word is missing. Pick it.',c:'#FF8A1F',need:'sents',ic:'<path d="M5 16 h14 M29 16 h14 M5 30 h8 M35 30 h8"/><rect x="17" y="24" width="14" height="12" rx="3"/>',
    pv:'<rect x="10" y="14" width="26" height="12" rx="4" fill="#fff"/><rect x="42" y="12" width="34" height="16" rx="5" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="5 4"/><rect x="82" y="14" width="26" height="12" rx="4" fill="#fff"/><rect x="18" y="42" width="24" height="16" rx="6" fill="#fff" opacity=".7"/><rect x="48" y="42" width="24" height="16" rx="6" fill="#FFD23F"/><rect x="78" y="42" width="24" height="16" rx="6" fill="#fff" opacity=".7"/>'},
  {k:'listen',t:'Listen and choose',vi:'Nghe và chọn',d:'No text. Hear it, pick what it means.',c:'#0FA8A1',need:'words',ic:'<path d="M8 28 V24 a16 16 0 0 1 32 0 v4"/><rect x="5" y="27" width="9" height="14" rx="4"/><rect x="34" y="27" width="9" height="14" rx="4"/>',
    pv:'<path d="M22 28 h9 l12 -10 v36 l-12 -10 h-9 Z" fill="#fff"/><path d="M50 26 q8 10 0 20 M58 18 q14 18 0 36" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/><rect x="78" y="16" width="30" height="14" rx="5" fill="#fff" opacity=".7"/><rect x="78" y="40" width="30" height="14" rx="5" fill="#FFD23F"/>'} ];
Z60G.forEach(function(g){ Z60.byK[g.k]=g });
function z60Icon(g){ return '<svg viewBox="0 0 48 48" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">'+g.ic+'</svg>' }
function z60Ok(g,set){ return g.need==='sents'?set.sents.length>=3:set.words.length>=4 }
function z60Menu(setId){ var body=zOpen(), sets=z60Sets();
  body.appendChild(zTop('Trò chơi · games',null,null)); body.classList.add('z60b');
  if(!sets.length){ body.appendChild(h('div',{class:'panel'},[h('p',{text:'Finish your first unit and the games open with its words.'}),h('button',{class:'btn primary wide',text:'OK',onclick:closeSheet})])); return }
  var cur=sets.filter(function(s){ return s.id===(setId||Z60.sel) })[0]||z60Default(sets); Z60.sel=cur.id;
  body.appendChild(h('div',{class:'stack',style:'gap:2px'},[h('h1',{text:'Pick a game'}),h('p',{class:'muted',text:'Same words, different games. Choose the words, then how to play.'})]));
  var chips=h('div',{class:'z60sets'}); sets.forEach(function(s){ chips.appendChild(h('button',{class:'z60set','aria-pressed':String(s===cur),onclick:function(){ z60Menu(s.id) }},[h('b',{text:s.t}),h('span',{text:s.en||''}),h('small',{text:s.words.length+' words'+(s.sents.length?' · '+s.sents.length+' sentences':'')})])) });
  body.appendChild(chips); setTimeout(function(){ try{ var on=chips.querySelector('[aria-pressed="true"]'); if(on) chips.scrollLeft=Math.max(0,chips.scrollLeft+on.getBoundingClientRect().left-chips.getBoundingClientRect().left-16) }catch(e){} },0);
  var grid=h('div',{class:'z60grid'});
  Z60G.forEach(function(g,i){ var ok=z60Ok(g,cur), b=z60Best(cur,g);
    var el=h('button',{class:'z60g',disabled:!ok,style:'--c:'+g.c+';animation-delay:'+(i*.05)+'s',onclick:function(){ z60Play(g.k,cur) }},[h('div',{class:'pv',html:'<svg viewBox="0 0 120 70">'+g.pv+'</svg>'}),h('div',{class:'tx'},[h('b',{text:g.t}),h('i',{text:g.vi}),h('span',{text:ok?g.d:'Not enough sentences in this set yet.'})])]);
    if(b){ var st=b.best>=90?3:(b.best>=65?2:1), sv=''; for(var k=0;k<3;k++) sv+='<svg viewBox="0 0 48 48" class="'+(k<st?'on':'')+'"><path d="M24 4 l6 13 l14 2 l-10 10 l2.500 14 L24 36.500 L11.500 43 L14 29 L4 19 l14 -2 Z"/></svg>'; el.appendChild(h('em',{html:sv})) } grid.appendChild(el) });
  body.appendChild(grid) }
function z60Play(k,set){ var g=Z60.byK[k], px={}; try{ (set.words||[]).forEach(function(w){ if(w.pic) px[w.vi]=w.pic }) }catch(e){} Z60.pix=px; ({match:z60Match,flash:z60Flash,unj:z60Unj,find:z60Find,gap:z60Gap,listen:z60Listen})[k](g,set) }
function z60Shell(g,set,total){ var body=zOpen(), tok=Z.tok, t0=Date.now(), st={ok:0,miss:0,done:0,total:total}; body.classList.add('z60b'); body.classList.add('z60play');
  var bar=h('i',{style:'width:0%;background:'+g.c}), clock=h('span',{class:'z60clk',text:'0:00'}), okc=h('b',{text:'0'}), noc=h('b',{text:'0'});
  var fx=h('button',{class:'z60fx','aria-label':'Game sounds','aria-pressed':String(S.set.fx60!==0),html:'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9 h4 l5 -4 v14 l-5 -4 h-4 Z"/><path class="w" d="M16.500 9 q2.500 3 0 6"/></svg>',onclick:function(){ S.set.fx60=(S.set.fx60===0?1:0); save(); fx.setAttribute('aria-pressed',String(S.set.fx60!==0)); z60Fx('ok') }});
  body.appendChild(h('div',{class:'sess-top'},[h('button',{class:'x',text:'‹ Games',onclick:function(){ z60Menu(set.id) }}),h('div',{class:'bar'},[bar]),clock,h('button',{class:'x',text:'Close',onclick:closeSheet})]));
  body.appendChild(h('div',{class:'z60hd',style:'--c:'+g.c},[h('span',{class:'z60gi',html:z60Icon(g)}),h('div',{class:'z60ht'},[h('b',{text:g.t}),h('span',{text:set.t+(set.en?' · '+set.en:'')})]),h('span',{class:'z60sc ok'},[okc]),h('span',{class:'z60sc no'},[noc]),fx]));
  var stage=h('div',{class:'z60stage'}); body.appendChild(stage);
  function alive(){ return tok===Z.tok&&document.body.contains(stage)&&!$('#sheet').hidden }
  var iv=setInterval(function(){ if(!alive()){ clearInterval(iv); return } var s=Math.floor((Date.now()-t0)/1000); clock.textContent=Math.floor(s/60)+':'+('0'+s%60).slice(-2) },500);
  return {body:body,stage:stage,st:st,alive:alive,prog:function(){ bar.style.width=Math.round(st.done/Math.max(1,st.total)*100)+'%'; okc.textContent=st.ok; noc.textContent=st.miss },
    right:function(el){ z60Fx('ok'); if(el){ el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop') } },wrong:function(el){ z60Fx('no'); if(el) z60Shake(el) },
    finish:function(){ clearInterval(iv); z60End(g,set,st,Math.floor((Date.now()-t0)/1000)) }} }
function z60Mascot(text){ var m=h('div',{class:'z60mas'}); try{ m.appendChild(z59Tam()) }catch(e){} m.appendChild(h('div',{class:'z59bub',text:text})); return m }
function z60End(g,set,st,secs){ var body=zOpen(); body.classList.add('z60b'); var pct=st.total?Math.round(st.ok/st.total*100):0, stars=pct>=90?3:(pct>=65?2:1);
  var G=S.set.g60||(S.set.g60={}), k=set.id+':'+g.k, o=G[k]||{}, was=o.best; o.n=(o.n||0)+1; if(!(o.best>=pct)) o.best=pct; o.t=Date.now(); G[k]=o; save();
  body.appendChild(zTop(g.t,1,null)); setTimeout(function(){ z60Fx('win') },250);
  var sv=''; for(var i=0;i<3;i++) sv+='<svg viewBox="0 0 48 48" class="'+(i<stars?'on':'')+'" style="animation-delay:'+(i*.18)+'s"><path d="M24 4 l6 13 l14 2 l-10 10 l2.500 14 L24 36.500 L11.500 43 L14 29 L4 19 l14 -2 Z"/></svg>';
  body.appendChild(h('div',{class:'z60end',style:'--c:'+g.c},[z60Mascot(pct>=90?'Xuất sắc!':(pct>=65?'Tốt lắm!':'Cố lên!')),h('div',{class:'z60stars',html:sv}),h('div',{class:'z60big',text:st.ok+' / '+st.total}),h('p',{class:'muted',text:pct>=90?'Excellent. First try on nearly all of them.':(pct>=65?'Well done. One more round and it sticks.':'Keep going. Play it again and it sticks.')}),h('span',{class:'z60time',text:'⏱ '+Math.floor(secs/60)+':'+('0'+secs%60).slice(-2)+'   ·   ✗ '+st.miss}),
    (was!=null&&pct>was)?h('p',{class:'z60new',text:'New best: '+pct+'% (was '+was+'%)'}):null]));
  if(stars===3) body.appendChild(z60Conf());
  body.appendChild(h('button',{class:'btn primary wide',text:'Chơi lại · play again',onclick:function(){ z60Play(g.k,set) }}));
  body.appendChild(h('p',{class:'lbl',style:'margin:10px 2px 0',text:'Same words, another game'}));
  var row=h('div',{class:'z60sw'}); Z60G.forEach(function(x){ if(x===g||!z60Ok(x,set)) return; row.appendChild(h('button',{class:'z60swb',onclick:function(){ z60Play(x.k,set) }},[h('div',{class:'ic',style:'background:'+x.c,html:z60Icon(x)}),h('span',{text:x.t})])) }); body.appendChild(row);
  body.appendChild(h('button',{class:'btn wide',text:'All games',onclick:function(){ z60Menu(set.id) }})) }
function z60Conf(){ var box=h('div',{class:'z60conf','aria-hidden':'true'}), C=['#2F7BF6','#F0527A','#12A26E','#FF8A1F','#7C5CFC','#FFC83D']; for(var i=0;i<26;i++) box.appendChild(h('i',{style:'left:'+(4+Math.random()*92)+'%;background:'+C[i%6]+';animation-delay:'+(Math.random()*.5).toFixed(2)+'s;animation-duration:'+(1.6+Math.random()*1.2).toFixed(2)+'s;transform:rotate('+Math.round(Math.random()*360)+'deg)'})); return box }
function z60Shake(el){ el.classList.remove('no'); void el.offsetWidth; el.classList.add('no'); setTimeout(function(){ el.classList.remove('no') },450) }

/* Match up: 6 pairs a round, up to 3 rounds. Each row is a word and a meaning (not its own); a matched pair takes one colour. */
function z60Match(g,set){ var pool=z60Take(set.words,18), rounds=[]; while(pool.length>=4&&rounds.length<3) rounds.push(z117Six(pool));
  var total=0; rounds.forEach(function(r){ total+=r.length }); var sh=z60Shell(g,set,total), st=sh.st, ri=0;
  function round(){ var R=rounds[ri], selL=null, selR=null, left=R.length, missed={}, nm=0; sh.stage.innerHTML='';
    sh.stage.appendChild(h('p',{class:'z60tip',text:'Tap a word, then its meaning.'+(rounds.length>1?'  Round '+(ri+1)+' of '+rounds.length:'')}));
    var grid=h('div',{class:'z60cols'}), Ls=shuffle(R), Rs=shuffle(R);
    function check(){ if(!selL||!selR) return; var a=selL, b=selR; selL=selR=null; a.el.classList.remove('sel'); b.el.classList.remove('sel');
      if(a.w===b.w){ var c=nm++%6; [a.el,b.el].forEach(function(e){ e.classList.add('ok'); e.disabled=true; e.style.setProperty('--pc',Z60D[c]); e.style.setProperty('--pb',Z60P[c]) }); sh.right(a.el); sh.right(b.el); if(!missed[a.w.vi]) st.ok++; st.done++; sh.prog(); left--;
        if(!left) setTimeout(function(){ if(!sh.alive()) return; ri++; if(ri<rounds.length) round(); else sh.finish() },800) }
      else { missed[a.w.vi]=1; missed[b.w.vi]=1; st.miss++; sh.prog(); sh.wrong(a.el); z60Shake(b.el) } }
    Ls.forEach(function(w,i){ var lb=h('button',{class:'z60tile l'},[h('b',{text:w.vi})]); lb.onclick=function(){ zSay(w.vi); if(selL) selL.el.classList.remove('sel'); selL={w:w,el:lb}; lb.classList.add('sel'); check() };
      var r=Rs[i], rb=h('button',{class:'z60tile r'}); if(z60Has(r.vi)) rb.appendChild(z60Pic(r.vi)); rb.appendChild(h('span',{text:z60En(r.en)})); rb.onclick=function(){ if(selR) selR.el.classList.remove('sel'); selR={w:r,el:rb}; rb.classList.add('sel'); check() };
      grid.appendChild(lb); grid.appendChild(rb) }); z117Dup(grid,'.z60tile.r');
    sh.stage.appendChild(grid) }
  round() }

/* Flash cards: the card really turns over. Front: picture and word (and its sound). Back: meaning and the word in a sentence.
   "Again" brings a card back once; on a phone you can also swipe the turned card left (again) or right (got it). */
function z60Flash(g,set){ var q=z60Take(set.words,12), n0=q.length, sh=z60Shell(g,set,q.length), st=sh.st, again={}, seen=0;
  function show(){ if(!q.length){ sh.finish(); return } var w=q[0], flipped=false, x0=null, c=z60Hash(w.vi)%6; sh.stage.innerHTML='';
    var front=h('div',{class:'z60face f',style:'--pb:'+Z60P[c]+';--pc:'+Z60D[c]},[h('span',{class:'wm','aria-hidden':'true',text:w.vi.charAt(0).toUpperCase()}),z60Has(w.vi)?z60Pic(w.vi,'sm'):null,h('div',{class:'z60vi',text:w.vi}),h('small',{text:'Say it out loud, then tap to turn over'})]);
    var back=h('div',{class:'z60face b'},[h('div',{class:'z60en',text:w.en}),w.ex?h('div',{class:'z60ex'},[h('b',{text:w.ex}),h('span',{text:w.exen||''})]):null]);
    var card=h('button',{class:'z60card',onclick:function(){ flipped=!flipped; card.classList.toggle('flip',flipped); btns.hidden=!flipped; z60Fx('flip'); if(flipped&&w.ex) zSay(w.ex); else zSay(w.vi) }},[h('div',{class:'z60in'},[front,back])]);
    function grade(ok){ if(ok){ if(!again[w.vi]) st.ok++; st.done++; q.shift(); z60Fx('ok') } else { if(!again[w.vi]){ again[w.vi]=1; q.push(q.shift()) } else { st.done++; st.miss++; q.shift() } } sh.prog(); show() }
    card.addEventListener('touchstart',function(e){ x0=e.touches[0].clientX },{passive:true}); card.addEventListener('touchend',function(e){ if(x0==null||!flipped) return; var dx=e.changedTouches[0].clientX-x0; x0=null; if(Math.abs(dx)>70){ e.preventDefault(); grade(dx>0) } });
    var hear=h('button',{class:'z60hear',html:PLAY_ICON+'<span>Nghe · hear it</span>',onclick:function(){ zSay(flipped&&w.ex?w.ex:w.vi) }});
    var btns=h('div',{class:'z60yn',hidden:true},[h('button',{class:'z60n',text:'Again',onclick:function(){ grade(false) }}),h('button',{class:'z60y',text:'Got it',onclick:function(){ grade(true) }})]);
    sh.stage.appendChild(h('p',{class:'z60tip',style:'text-align:center',text:'Card '+Math.min(n0,st.done+1)+' of '+n0}));
    sh.stage.appendChild(card); sh.stage.appendChild(hear); sh.stage.appendChild(btns); zSay(w.vi) }
  show() }

/* Unjumble: the English is the clue, the tiles are the Vietnamese words. Tap to place, tap again to take back. */
function z60Unj(g,set){ var q=shuffle(set.sents.filter(function(s){ return z60Chunks(s.vi).parts.length>=3 })).slice(0,8), sh=z60Shell(g,set,q.length), st=sh.st, i=0;
  function show(){ if(i>=q.length){ sh.finish(); return } var s=q[i], ck=z60Chunks(s.vi), words=ck.parts, end=ck.end, missed=0, solved=false; sh.stage.innerHTML='';
    var ord=words.map(function(_,k){ return k }), tries=0; do{ ord=shuffle(ord); tries++ }while(tries<8&&words.length>1&&ord.every(function(v,k){ return v===k }));
    var line=h('div',{class:'z60line'}), tray=h('div',{class:'z60tray'}), endEl=h('span',{class:'z60endp',text:end});
    var chk=h('button',{class:'btn primary wide',text:'Kiểm tra · check',disabled:true}), msg=h('p',{class:'z60msg'});
    function upd(){ chk.disabled=solved||tray.children.length>0; var got=[].map.call(line.querySelectorAll('.z60w'),function(x){ return x.textContent }), n=got.length, good=!solved&&n>=words.length-1&&got.join(' ').toLowerCase()===words.slice(0,n).join(' ').toLowerCase(); if(good) setTimeout(function(){ if(solved||line.querySelectorAll('.z60w').length!==n) return; if(tray.children.length===1) line.insertBefore(tray.firstChild,endEl); if(!tray.children.length){ chk.disabled=false; chk.onclick() } },n===words.length?120:260) }
    ord.forEach(function(k,n){ var t=h('button',{class:'z60w',style:'--pb:'+Z60P[n%6]+';--pc:'+Z60D[n%6],text:words[k]}); t.onclick=function(){ if(solved) return; if(t.parentNode===tray) line.insertBefore(t,endEl); else tray.appendChild(t); msg.textContent=''; upd() }; tray.appendChild(t) });
    line.appendChild(endEl);
    function win(shown){ solved=true; line.classList.add('ok'); if(!missed&&!shown) st.ok++; st.done++; sh.prog(); if(!shown) sh.right(line); zSay(s.vi); chk.textContent=i+1<q.length?'Tiếp · next':'Xong · finish'; chk.disabled=false; chk.onclick=function(){ i++; show() }; msg.textContent=shown?'This is the order. Say it out loud.':'Đúng rồi! Say it out loud.' }
    chk.onclick=function(){ var got=[].map.call(line.querySelectorAll('.z60w'),function(x){ return x.textContent }); if(got.join(' ').toLowerCase()===words.join(' ').toLowerCase()){ win(false); return }
      missed++; st.miss++; sh.prog(); z60Fx('no'); [].forEach.call(line.querySelectorAll('.z60w'),function(x,k){ if(x.textContent.toLowerCase()!==words[k].toLowerCase()) z60Shake(x) }); msg.textContent='Not yet. The red ones are in the wrong place.';
      if(missed>=2&&!sh.stage.querySelector('.z60show')) sh.stage.appendChild(h('button',{class:'btn wide z60show',text:'Show me the answer',onclick:function(){ [].slice.call(sh.stage.querySelectorAll('.z60w')).forEach(function(x){ x.remove() }); words.forEach(function(w,n){ line.insertBefore(h('button',{class:'z60w',style:'--pb:'+Z60P[n%6]+';--pc:'+Z60D[n%6],text:w}),endEl) }); var b=sh.stage.querySelector('.z60show'); if(b) b.remove(); win(true) }})) };
    sh.stage.appendChild(h('div',{class:'z60clue'},[h('div',{},[h('span',{class:'lbl',text:'Say this in Vietnamese · '+(i+1)+' / '+q.length}),h('b',{text:s.en||'Put the words in order'})]),h('button',{class:'play','aria-label':'Hear it',html:PLAY_ICON,onclick:function(){ zSay(s.vi) }})]));
    sh.stage.appendChild(line); sh.stage.appendChild(tray); sh.stage.appendChild(msg); sh.stage.appendChild(chk) }
  show() }

/* Find the match: eight words on the table. The meaning shows on top; tap its word and it leaves. */
function z60Find(g,set){ var W=z60Take(set.words,8), q=shuffle(W), sh=z60Shell(g,set,W.length), st=sh.st, missed=false, busy=false;
  var clue=h('div',{class:'z60find'}), grid=h('div',{class:'z60fg'});
  function ask(){ if(!q.length){ sh.finish(); return } var w=q[0]; missed=false; busy=false; clue.innerHTML=''; if(z60Has(w.vi)) clue.appendChild(z60Pic(w.vi,'xs big')); clue.appendChild(h('div',{},[h('span',{class:'lbl',text:'Find the word for · '+(W.length-q.length+1)+' / '+W.length}),h('b',{text:z60En(w.en)})])); clue.classList.remove('pop'); void clue.offsetWidth; clue.classList.add('pop') }
  W.forEach(function(w,n){ var b=h('button',{class:'z60tile f',style:'--pb:'+Z60P[n%6]+';--pc:'+Z60D[n%6]},[h('b',{text:w.vi})]); b.onclick=function(){ if(busy||b.classList.contains('gone')) return; if(w===q[0]){ busy=true; b.classList.add('ok'); sh.right(b); zSay(w.vi); if(!missed) st.ok++; st.done++; sh.prog(); q.shift(); setTimeout(function(){ if(!sh.alive()) return; b.classList.add('gone'); ask() },650) } else { missed=true; st.miss++; sh.prog(); sh.wrong(b) } }; grid.appendChild(b) });
  sh.stage.appendChild(clue); sh.stage.appendChild(grid); ask() }

/* Fill the gap: a sentence with one piece missing. The English is underneath. Pick the piece. */
function z60Gap(g,set){ var known={}; set.words.forEach(function(w){ known[w.vi.toLowerCase()]=1 });
  var items=[]; shuffle(set.sents).forEach(function(s){ if(items.length>=8) return; var ck=z60Chunks(s.vi), c=[]; ck.parts.forEach(function(p,i){ var k=p.toLowerCase().replace(/[,;:“”"()]/g,''); if(known[k]&&i>0) c.push(i) }); if(!c.length) ck.parts.forEach(function(p,i){ if(i>0&&!/[,;:“”"()]/.test(p)) c.push(i) }); if(!c.length||ck.parts.length<3) return; items.push({s:s,ck:ck,i:c[Math.floor(Math.random()*c.length)]}) });
  var sh=z60Shell(g,set,items.length), st=sh.st, qi=0, bank=[], mean={}; set.words.forEach(function(w){ bank.push(w.vi); mean[w.vi.toLowerCase()]=w.en });
  function show(){ if(qi>=items.length){ sh.finish(); return } var it=items[qi], ans=it.ck.parts[it.i], al=ans.toLowerCase(), done=false, missed=false; sh.stage.innerHTML=''; sh.stage.setAttribute('data-a',ans);
    var opts=shuffle([ans].concat(shuffle(bank.filter(function(x){ return x.toLowerCase()!==al&&!z117Same(mean[al],mean[x.toLowerCase()])&&it.ck.parts.map(function(p){ return p.toLowerCase() }).indexOf(x.toLowerCase())<0 })).slice(0,3)));
    var line=h('div',{class:'z60gapl'}), blank=h('span',{class:'z60blank',text:'\u00a0'}); it.ck.parts.forEach(function(p,i){ if(i) line.appendChild(document.createTextNode(' ')); if(i===it.i) line.appendChild(blank); else line.appendChild(h('span',{text:p})) }); line.appendChild(h('span',{text:it.ck.end}));
    var nextB=h('button',{class:'btn primary wide',text:qi+1<items.length?'Tiếp · next':'Xong · finish',hidden:true,onclick:function(){ qi++; show() }}), og=h('div',{class:'z60opts two'});
    opts.forEach(function(o,n){ var b=h('button',{class:'z60opt gap',style:'--pb:'+Z60P[n%6]+';--pc:'+Z60D[n%6]},[h('span',{text:o})]); b.setAttribute('data-k',o); b.onclick=function(){ if(done) return; if(o===ans){ done=true; b.classList.add('ok'); blank.textContent=ans; blank.classList.add('ok'); if(!missed) st.ok++; st.done++; sh.prog(); sh.right(line); zSay(it.s.vi); nextB.hidden=false } else { missed=true; st.miss++; sh.prog(); sh.wrong(b); b.classList.add('bad') } }; og.appendChild(b) });
    sh.stage.appendChild(h('div',{class:'z60gapc'},[h('span',{class:'lbl',text:'Which word is missing? · '+(qi+1)+' / '+items.length}),line,h('p',{class:'z60gape',text:it.s.en||''})])); sh.stage.appendChild(og); sh.stage.appendChild(nextB) }
  show() }

/* Listen and choose: no text. Words first, then whole sentences. */
function z60Listen(g,set){ var ws=z60Take(set.words,set.sents.length>=4?6:10).map(function(w){ return {vi:w.vi,en:z60En(w.en),k:'w'} }), ss=set.sents.length>=4?shuffle(set.sents.filter(function(s){ return s.en })).slice(0,4).map(function(s){ return {vi:s.vi,en:s.en,k:'s'} }):[];
  var q=ws.concat(ss), sh=z60Shell(g,set,q.length), st=sh.st, i=0;
  function show(){ if(i>=q.length){ sh.finish(); return } var it=q[i], pool=(it.k==='w'?set.words.map(function(w){ return {vi:w.vi,en:z60En(w.en)} }):set.sents.filter(function(s){ return s.en })).filter(function(x){ return x.vi!==it.vi&&x.en!==it.en });
    var opts=shuffle([it].concat(it.k==='w'?z117Pick(it,shuffle(pool),3):shuffle(pool).slice(0,2))), done=false; sh.stage.innerHTML=''; sh.stage.setAttribute('data-a',it.en);
    var big=h('button',{class:'z60spk','aria-label':'Play',html:'<svg viewBox="0 0 48 48" width="54" height="54"><path d="M8 18 h8 l11 -9 v30 l-11 -9 h-8 Z" fill="#fff"/><path d="M33 17 q6 7 0 14 M38 11 q11 13 0 26" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/></svg>',onclick:function(){ zSay(it.vi) }});
    var reveal=h('div',{class:'z60rev'}), nextB=h('button',{class:'btn primary wide',text:i+1<q.length?'Tiếp · next':'Xong · finish',hidden:true,onclick:function(){ i++; show() }});
    var ol=h('div',{class:'z60opts'+(it.k==='w'?' two':'')});
    opts.forEach(function(o){ var b=h('button',{class:'z60opt'}); if(it.k==='w'&&z60Has(o.vi)) b.appendChild(z60Pic(o.vi)); b.appendChild(h('span',{text:o.en})); b.onclick=function(){ if(done) return; done=true; var ok=o===it; b.classList.add(ok?'ok':'bad'); if(ok){ st.ok++; sh.right(b) } else { st.miss++; sh.wrong(b); [].forEach.call(ol.children,function(c,k){ if(opts[k]===it) c.classList.add('ok') }) }
        st.done++; sh.prog(); reveal.appendChild(h('b',{text:it.vi})); reveal.appendChild(h('span',{text:it.en})); nextB.hidden=false; if(!ok) zSay(it.vi) }; ol.appendChild(b) }); z117Dup(ol,'.z60opt');
    sh.stage.appendChild(h('div',{class:'z60lis'},[h('div',{class:'z60ring'},[big]),h('span',{class:'lbl',text:(it.k==='w'?'Nghe · which word is it?':'Nghe · what does it mean?')+'  '+(i+1)+' / '+q.length})])); sh.stage.appendChild(ol); sh.stage.appendChild(reveal); sh.stage.appendChild(nextB);
    setTimeout(function(){ if(sh.alive()&&!done) zSay(it.vi) },250) }
  show() }
Z59.act.gam=function(){ z60Menu() };

/* Listening corner (the Nghe tile): everything that is ears only, in one place */
function z60Ears(){ var body=zOpen(); body.classList.add('z60b'); body.appendChild(zTop('Nghe · listening',null,null));
  body.appendChild(h('div',{class:'stack',style:'gap:2px'},[h('h1',{text:'Just listen'}),h('p',{class:'muted',text:'Ears first. The more you hear, the easier everything else gets.'})]));
  var grid=h('div',{class:'z60grid'}), sets=z60Sets(), cur=sets.length?z60Default(sets):null, all=sets.filter(function(s){ return s.id==='all' })[0];
  function card(c,t,vi,d,ic,fn){ grid.appendChild(h('button',{class:'z60g',style:'--c:'+c,onclick:fn},[h('div',{class:'pv ico',html:'<svg viewBox="0 0 48 48" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">'+ic+'</svg>'}),h('div',{class:'tx'},[h('b',{text:t}),h('i',{text:vi}),h('span',{text:d})])])) }
  if(cur) card('#0FA8A1','Listen and choose','Nghe và chọn','This lesson: hear it, pick the meaning.',Z60.byK.listen.ic,function(){ z60Play('listen',cur) });
  if(all) card('#2F7BF6','Everything so far','Nghe lại hết','The same game with all the words you have met.',Z60.byK.listen.ic,function(){ z60Play('listen',all) });
  card('#F0527A','Story by ear','Nghe truyện','A whole story with no text, then questions.','<path d="M24 12 q-8 -5 -18 -3 V37 q10 -2 18 3 q8 -5 18 -3 V9 q-10 -2 -18 3 Z M24 12 V40"/>',function(){ z13Story() });
  card('#7C5CFC','Slow, slow, normal','Lặp lại','Hear a sentence three times and say it back.','<path d="M10 24 a14 14 0 1 1 5 10.500 M10 36 v-9 h9"/>',function(){ z52Reps() });
  card('#FF8A1F','Hear it, pick the meaning','Nghe hiểu','Whole sentences from units you have finished.','<path d="M6 14 h36 M6 24 h24 M6 34 h30"/>',function(){ z13Listen() });
  card('#18203A','Hands-free playlist','Nghe thôi','Sentences in a row. For walking or the gym.','<path d="M16 10 L38 24 L16 38 Z"/>',function(){ z12Playlist() });
  body.appendChild(grid) }
Z59.act.lis=function(){ z60Ears() };


/* ===== 61 · Stories you can read: the text is there from the start, tap any word for its sound and meaning, play the whole story or one
   sentence, show the English when you need it. Opened from the Truyện tile (z61List → z61Read). The Home "story of the week" loop (49) is unchanged. ===== */
function z61Gloss(){ try{ if(Z27&&Z27.units&&!Z27._g61){ Z27._g61=1; Z27.units.forEach(function(u){ (u.w||[]).forEach(function(w){ var k=String(w[0]).toLowerCase().normalize('NFC'); if(!C6.gloss[k]) C6.gloss[k]=w[1] }) }) } }catch(e){} }
function z61All(){ var a=[]; try{ a=zStories().slice() }catch(e){} try{ if(Z27&&Z27.st) Z27.st.forEach(function(g){ if(!z38Open(g)){ var s=z38Story(g); a.push({id:s.id,t:s.t,en:g.en,ch:s.ch,core:1,lock:g.at}) } }) }catch(e){}
  a.sort(function(x,y){ return (x.core?0:1)-(y.core?0:1) }); return a }
var Z61C=['#F0527A','#2F7BF6','#12A26E','#7C5CFC','#FF8A1F','#0FA8A1'];
function z61List(){ var body=zOpen(); body.classList.add('z60b'); body.appendChild(zTop('Truyện · stories',null,null));
  body.appendChild(h('div',{class:'stack',style:'gap:2px'},[h('h1',{text:'Pick a story'}),h('p',{class:'muted',text:'Read it, tap any word to hear it and see what it means.'})]));
  var list=h('div',{class:'z61list'}), all=z61All(), n=0;
  all.forEach(function(s){ var c=Z61C[n++%Z61C.length], card=h('div',{class:'z61s'+(s.lock?' lock':''),style:'--c:'+c},[h('div',{class:'z61b',html:'<svg viewBox="0 0 48 48" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M24 12 q-8 -5 -18 -3 V37 q10 -2 18 3 q8 -5 18 -3 V9 q-10 -2 -18 3 Z M24 12 V40"/></svg>'}),h('div',{class:'z61t'},[h('b',{text:s.t}),h('span',{text:s.lock?('Opens after unit '+s.lock):(String(s.en||'').split(' · ')[0])})])]);
    if(!s.lock){ var row=h('div',{class:'z61ch'}); s.ch.forEach(function(ch,i){ var rd=zRead(zChId(s,i)); row.appendChild(h('button',{class:rd?'done':'',onclick:function(){ z61Read(s,i) }},[document.createTextNode(s.ch.length>1?((i+1)+' · '+ch.t):'Đọc · read'),rd?h('i',{text:' ✓'}):null])) }); card.appendChild(row) }
    list.appendChild(card) });
  if(!all.length) list.appendChild(h('div',{class:'panel'},[h('p',{text:'Stories open as you finish units.'})]));
  body.appendChild(list) }
function z61Read(s,ci){ z61Gloss(); var body=zOpen(), tok=Z.tok, ch=s.ch[ci], cid=zChId(s,ci), showEn=false, playing=false, run=0, sent=[], ens=[]; body.classList.add('z60b'); body.classList.add('z61r');
  function alive(){ return tok===Z.tok&&!$('#sheet').hidden&&document.body.contains(story) }
  body.appendChild(h('div',{class:'sess-top'},[h('button',{class:'x',text:'‹ Stories',onclick:function(){ z61List() }}),h('span',{style:'flex:1'}),h('button',{class:'x',text:'Close',onclick:closeSheet})]));
  body.appendChild(z116Head(s,ch,h('div',{class:'stack',style:'gap:2px'},[h('span',{class:'lbl',text:s.ch.length>1?(s.t+' · '+(ci+1)+' / '+s.ch.length):(s.rd?'Đọc ngắn · short reader':'Truyện · story')}),h('h1',{text:ch.t}),ch.en?h('p',{class:'muted',text:ch.en}):null])));
  var playB=h('button',{class:'z61play'}), enB=h('button',{class:'chip','aria-pressed':'false',text:'English'}), hideB=h('button',{class:'chip z68hide','aria-pressed':'false',html:'<em>Ẩn chữ · </em>hide text'}), hideN=h('p',{class:'small muted z68hn',hidden:true,text:'Text hidden. Just listen. Tap “Hiện chữ · show text” when you want to check.'}), slowB=h('button',{class:'chip','aria-pressed':String((S.set.speed||1)<=.75),text:'Slow'});
  function lab(){ playB.innerHTML=(playing?'<svg viewBox="0 0 24 24" width="20" height="20"><rect x="5" y="4" width="5" height="16" rx="1.500" fill="#fff"/><rect x="14" y="4" width="5" height="16" rx="1.500" fill="#fff"/></svg><span>Dừng<em> · pause</em></span>':'<svg viewBox="0 0 24 24" width="20" height="20"><path d="M7 4 L20 12 L7 20 Z" fill="#fff"/></svg><span>Nghe<em> · play the story</em></span>') }
  function stop(){ run++; playing=false; lab(); try{ ZS.tok++; stopAudio(); if(speechOK) speechSynthesis.cancel() }catch(e){} sent.forEach(function(x){ x.classList.remove('on') }) }
  function playFrom(i){ stop(); playing=true; lab(); var my=run; (function nx(){ if(my!==run||!alive()) return; if(i>=sent.length){ stop(); return } sent.forEach(function(x){ x.classList.remove('on') }); var el=sent[i]; el.classList.add('on'); try{ el.scrollIntoView({block:'center',behavior:'smooth'}) }catch(e){} zSay(ch.lines[i].vi,{onend:function(){ if(my!==run) return; i++; setTimeout(nx,380) }}); if(ch.lines[i+1]) z121Pre([ch.lines[i+1].vi]) })() }
  playB.onclick=function(){ if(playing) stop(); else playFrom(0) };
  enB.onclick=function(){ showEn=!showEn; enB.setAttribute('aria-pressed',String(showEn)); ens.forEach(function(e){ e.hidden=!showEn }) };
  slowB.onclick=function(){ var slow=slowB.getAttribute('aria-pressed')!=='true'; S.set.speed=slow?.75:1; save(); slowB.setAttribute('aria-pressed',String(slow)) };
  function blind(on){ Z68.blind=!!on; story.classList.toggle('z68blind',!!on); hideB.setAttribute('aria-pressed',String(!!on)); hideB.innerHTML=on?'<em>Hiện chữ · </em>show text':'<em>Ẩn chữ · </em>hide text'; hideN.hidden=!on; enB.disabled=!!on; if(on){ pop.hidden=true; ens.forEach(function(e){ e.hidden=true }) } else ens.forEach(function(e){ e.hidden=!showEn }) }
  hideB.onclick=function(){ blind(!Z68.blind) };
  lab(); body.appendChild(h('div',{class:'z61bar'},[playB,hideB,enB,slowB])); body.appendChild(hideN);
  var story=h('div',{class:'z61story nocolor'}), pop=h('div',{class:'z61pop',hidden:true});
  function tap(sp,key,phrase,li){ if(Z68.blind) return; stop(); var l=ch.lines[li], g=C6.gloss[key]||C6.gloss[String(phrase).toLowerCase()]||'', name=!g&&/^[A-ZÀ-Ỹ]/.test(phrase);
    [].forEach.call(story.querySelectorAll('.zw.now'),function(x){ x.classList.remove('now') }); sp.classList.add('now'); S.tap[key]=(S.tap[key]||0)+1; save();
    pop.hidden=false; pop.innerHTML='';
    pop.appendChild(h('div',{class:'z61pw'},[h('button',{class:'play','aria-label':'Hear the word',html:PLAY_ICON,onclick:function(){ zSay(String(phrase).toLowerCase()) }}),h('div',{},[h('b',{text:phrase}),h('span',{text:g||(name?'a name':'no note for this word yet')})]),h('button',{class:'x',text:'×','aria-label':'Close',onclick:function(){ pop.hidden=true; sp.classList.remove('now') }})]));
    pop.appendChild(h('button',{class:'z61ps',onclick:function(){ zSay(l.vi) }},[h('span',{html:PLAY_ICON}),h('div',{},[h('b',{text:l.vi}),l.en?h('span',{text:l.en}):null])]));
    try{ var n103=S.set.tip103||0; if(n103<4){ S.set.tip103=n103+1; pop.appendChild(h('p',{class:'z103tip',text:'Tip: press and drag across a sentence to see what it means as a whole.'})) } }catch(e){}
    if(g&&!S.w[key]) pop.appendChild(h('button',{class:'chip z61sv',text:'+ Save to my cards',onclick:function(ev){ S.w[key]={n:1,reps:0,due:Date.now(),vi:l.vi,en:l.en||'',cid:cid,t:s.t}; save(); ev.target.textContent='Saved ✓'; ev.target.disabled=true }}));
    z120Near(pop,sp); zSay(String(phrase).toLowerCase()) }
  function paras(){ if(ch.lines.some(function(l){ return l.p===1 })) return z7Paras(ch); var out=[], cur=null; ch.lines.forEach(function(l,i){ var q=/^[“"]/.test(l.vi), pq=i>0&&/^[“"]/.test(ch.lines[i-1].vi); if(i===0||cur.length>=3||q||pq){ cur=[]; out.push(cur) } cur.push(i) }); return out }
  function tidy(el){ var ns=[].slice.call(el.childNodes); ns.forEach(function(n,i){ if(n.nodeType!==3) return; if(/[“(]\s+$/.test(n.nodeValue)) n.nodeValue=n.nodeValue.replace(/\s+$/,''); var nx=ns[i+1]; if(/[“(]$/.test(n.nodeValue)&&nx&&nx.nodeType===3&&!nx.nodeValue.trim()) nx.nodeValue='' }) }
  paras().forEach(function(idx){ var p=h('p',{class:'z61p'}), en=h('p',{class:'z61en',hidden:true}), et=[];
    idx.forEach(function(li){ var l=ch.lines[li], sp=h('span',{class:'z61sent'},[zGlossSpans(l.vi,function(a,b,c){ tap(a,b,c,li) })]); tidy(sp); sent[li]=sp; p.appendChild(sp); p.appendChild(document.createTextNode(' ')); if(l.en) et.push(l.en) });
    en.textContent=et.join(' '); ens.push(en); var pc=z116Pic(s,ch,ci,idx); if(pc) story.appendChild(h('div',{class:'z116row'},[z116Img(pc,'z116im'),h('div',{class:'z116tx'},[p,en])])); else { story.appendChild(p); story.appendChild(en) } });
  body.appendChild(story); body.appendChild(pop); if(Z68.blind) blind(true);
  if(ch.qs&&ch.qs.length){ var qs=h('div',{class:'z61qs'},[h('h2',{text:'Câu hỏi · questions'})]); ch.qs.forEach(function(q){ var a=h('div',{class:'z61a',hidden:true},[h('b',{text:q.a||''})]);
      qs.appendChild(h('div',{class:'z61q'},[h('div',{class:'z61qr'},[h('button',{class:'play','aria-label':'Hear the question',html:PLAY_ICON,onclick:function(){ zSay(q.q) }}),h('div',{},[h('b',{text:q.q}),q.en?h('span',{text:q.en}):null])]),h('button',{class:'chip',text:'Say your answer, then tap to check',onclick:function(ev){ a.hidden=false; ev.target.hidden=true; if(q.a) zSay(q.a) }}),a])) }); body.appendChild(qs) }
  var nextI=ci+1<s.ch.length?ci+1:-1;
  function fin(){ stop(); (S.st[cid]||(S.st[cid]={n:0})).n++; tick(); save() } /* v114: reading counts for the streak too */
  var nx=nextI>=0?null:z116Next(s.id);
  if(z116Can(ch)) body.appendChild(h('button',{class:'btn wide z116go',onclick:function(){ fin(); z116Prac(s,ci) }},[h('b',{text:'Luyện · practise this story'}),h('span',{text:'About 3 minutes: build its sentences, fill in the words, say them'})]));
  body.appendChild(h('button',{class:'btn primary wide',text:nextI>=0?'Xong · next chapter':(nx?'Xong · next: '+nx.s.t:'Xong · I read it'),onclick:function(){ fin(); if(nextI>=0) z61Read(s,nextI); else if(nx) z61Read(nx.s,nx.i); else z61List() }})) }
Z59.act.sto=function(){ z61List() };


/* ===== 62 · Âm: letters and sounds as big boards (data/sounds.json + C7.chart). Three ways through every board, like a picture book:
   Chạm · touch (tap any tile: hear it, see its word), Lật · one at a time (swipe or arrows, or let it play), Kiểm tra · test (hear one, pick it).
   Boards: alphabet (29), consonant pairs, six tones, the vowel-pair groups. Seen/best: S.set.s62[boardId] = {seen:{k:1}, best, n}.
   Until a real voice records the sound itself (recording part "ab"), a tile plays its example word. ===== */
var Z62={d:null,C:['#2F7BF6','#F0527A','#12A26E','#FF8A1F','#7C5CFC','#0FA8A1']};
function z62Load(cb){ if(Z62.d){ cb(); return } fetch('data/sounds.json').then(function(r){ return r.json() }).then(function(j){ Z62.d=j; cb() }).catch(function(){ Z62.d={letters:[],pairs:[],tones:[]}; cb() }) }
function z62Boards(){ var d=Z62.d||{}, out=[];
  out.push({id:'abc',t:'Bảng chữ cái',en:'The alphabet',sub:'29 letters',c:'#2F7BF6',items:(d.letters||[]).map(function(x){ return {k:x.k,s:x.s,w:x.w,en:x.en,up:1,v:x.v} })});
  out.push({id:'cc',t:'Phụ âm ghép',en:'Letter pairs',sub:'ch, nh, ng, th…',c:'#7C5CFC',items:(d.pairs||[]).map(function(x){ return {k:x.k,s:x.s,w:x.w,en:x.en} })});
  out.push({id:'tone',t:'Sáu thanh',en:'The six tones',sub:'ma má mà mả mã mạ',c:'#F0527A',items:(d.tones||[]).map(function(x){ return {k:x.w,s:'',w:x.w,en:x.k+' · '+x.how,path:x.path,nm:x.k} })});
  try{ var N={'The six diphthong spellings':['Nguyên âm đôi','Two-part vowels','ia iê · ưa ươ · ua uô'],'Ending in i / y':['Vần có i / y','Ending in i or y','ai ay ây oi ôi ơi…'],'Ending in o / u':['Vần có o / u','Ending in o or u','ao au âu eo êu…'],'With “w” in front':['Vần có âm đệm','With a “w” sound first','oa oe uê uy uâ']}, cs=['#12A26E','#FF8A1F','#0FA8A1','#2F7BF6'];
    C7.chart.slice(1).forEach(function(g,i){ var n=N[g[0]]||[g[0],g[0],'']; out.push({id:'v'+i,t:n[0],en:n[1],sub:n[2],c:cs[i%4],items:g[1].map(function(p){ return {k:p[0],s:p[0],w:p[1],en:(C6.gloss[p[1]]||'')} })}) }) }catch(e){}
  return out.filter(function(b){ return b.items.length }) }
function z62St(id){ var a=S.set.s62||(S.set.s62={}); return a[id]||(a[id]={seen:{}}) }
function z62Play(it,done){ var said=false; function word(){ if(said) return; said=true; zSay(it.w,{onend:done}) }
  try{ if(it.s&&it.s!==it.w&&clipFor(it.s)){ zSay(it.s,{onend:function(){ setTimeout(word,150) }}); return } }catch(e){} word() }
function z62Menu(){ z62Load(function(){ var body=zOpen(); body.classList.add('z60b'); body.appendChild(zTop('Âm · letters and sounds',null,null));
  body.appendChild(h('div',{class:'stack',style:'gap:2px'},[h('h1',{text:'Hear it, say it'}),h('p',{class:'muted',text:'Tap, listen, copy out loud. Then test your ears.'})]));
  var g=h('div',{class:'z62menu'}); z62Boards().forEach(function(b){ var st=z62St(b.id), seen=Object.keys(st.seen||{}).length;
    g.appendChild(h('button',{class:'z62m',style:'--c:'+b.c,onclick:function(){ z62Board(b.id) }},[h('div',{class:'z62mk',text:b.id==='tone'?'á à ả':(b.items[0].k+' '+b.items[1].k+' '+(b.items[2]?b.items[2].k:''))}),h('b',{text:b.t}),h('span',{text:b.en}),h('small',{text:seen+' / '+b.items.length+' heard'+(st.best!=null?' · test '+st.best+'%':'')})])) });
  body.appendChild(g);
  body.appendChild(h('button',{class:'z60g row',onclick:function(){ closeSheet(); location.hash='van' }},[h('div',{class:'ic',style:'background:#18203A',html:'<svg viewBox="0 0 48 48" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M8 38 V10 h20 l12 12 v16 Z M28 10 v12 h12"/></svg>'}),h('div',{class:'tx'},[h('b',{text:'Sound lessons'}),h('i',{text:'Bài học âm'}),h('span',{text:'17 short lessons with the spelling rules and mouth notes.'})])])) }) }
function z62Tile(it,i,big,bare){ var b=h('button',{class:'z62t'+(big?' big':''),style:'--c:'+Z62.C[i%6]});
  if(it.path){ b.appendChild(h('span',{class:'z62tp',html:'<svg viewBox="0 0 60 44"><path d="'+it.path+'" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/></svg>'})); b.appendChild(h('b',{text:it.k})); b.appendChild(h('small',{text:it.nm})) }
  else { b.appendChild(h('b',{text:it.up?(it.k.toUpperCase()+' '+it.k):it.k})); if(!bare&&(big||!it.up)) b.appendChild(h('small',{text:it.w})) }
  return b }
function z62Board(id,mode){ var B=z62Boards().filter(function(b){ return b.id===id })[0]; if(!B){ z62Menu(); return } var body=zOpen(), tok=Z.tok, st=z62St(id), run=0; body.classList.add('z60b'); mode=mode||'touch';
  function alive(){ return tok===Z.tok&&!$('#sheet').hidden }
  body.appendChild(h('div',{class:'sess-top'},[h('button',{class:'x',text:'‹ Sounds',onclick:function(){ run++; z62Menu() }}),h('span',{class:'lbl',text:B.t+' · '+B.en}),h('span',{style:'flex:1'}),h('button',{class:'x',text:'Close',onclick:closeSheet})]));
  var tabs=h('div',{class:'z62tabs'}); [['touch','Chạm','Touch'],['flip','Lật','One by one'],['test','Kiểm tra','Test']].forEach(function(m){ tabs.appendChild(h('button',{'aria-pressed':String(m[0]===mode),onclick:function(){ run++; z62Board(id,m[0]) }},[h('b',{text:m[1]}),h('small',{text:m[2]})])) }); body.appendChild(tabs);
  var stage=h('div',{class:'z60stage'}); body.appendChild(stage);
  function seen(it){ if(!st.seen[it.k]){ st.seen[it.k]=1; save() } }
  function show(card,it,i){ card.innerHTML=''; card.style.setProperty('--c',Z62.C[i%6]); var big=h('div',{class:'z62big'});
    if(it.path) big.appendChild(h('span',{class:'z62tp',html:'<svg viewBox="0 0 60 44"><path d="'+it.path+'" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/></svg>'}));
    big.appendChild(h('b',{text:it.up?(it.k.toUpperCase()+' '+it.k):it.k})); if(it.s&&it.s!==it.k) big.appendChild(h('i',{text:'“'+it.s+'”'}));
    card.appendChild(big); var wd=h('div',{class:'z62wd'}); try{ if(z60Has(it.w)) wd.appendChild(z12Pic(it.w,'xs')) }catch(e){} wd.appendChild(h('div',{},[h('b',{text:it.w}),h('span',{text:it.en||''})])); card.appendChild(wd) }
  if(mode==='touch'){ var card=h('button',{class:'z62card',onclick:function(){ if(cur) z62Play(cur) }}), grid=h('div',{class:'z62grid'+(B.items.length<=6?' six':'')}), cur=null, tiles=[];
    card.appendChild(h('p',{class:'z62hint',text:'Tap a tile to hear it'}));
    function pick(i,then){ var it=B.items[i]; cur=it; tiles.forEach(function(t){ t.classList.remove('on') }); tiles[i].classList.add('on'); tiles[i].classList.remove('pop'); void tiles[i].offsetWidth; tiles[i].classList.add('pop'); show(card,it,i); seen(it); z62Play(it,then) }
    B.items.forEach(function(it,i){ var t=z62Tile(it,i); t.onclick=function(){ run++; allB.textContent='▶ Nghe hết · play them all'; pick(i) }; tiles.push(t); grid.appendChild(t) });
    var allB=h('button',{class:'btn wide',text:'▶ Nghe hết · play them all',onclick:function(){ if(allB.textContent.charAt(0)==='■'){ run++; allB.textContent='▶ Nghe hết · play them all'; return } var my=++run, i=0; allB.textContent='■ Dừng · stop'; (function nx(){ if(my!==run||!alive()) return; if(i>=B.items.length){ allB.textContent='▶ Nghe hết · play them all'; return } var d=false; function go(){ if(d) return; d=true; i++; setTimeout(nx,500) } pick(i,go); setTimeout(go,4200) })() }});
    stage.appendChild(card); stage.appendChild(grid); stage.appendChild(allB) }
  else if(mode==='flip'){ var i=0, card2=h('div',{class:'z62card tall'}), cnt=h('span',{class:'z62cnt'}), x0=null;
    function go(d){ i=(i+d+B.items.length)%B.items.length; draw() }
    function draw(){ var it=B.items[i]; show(card2,it,i); card2.classList.remove('pop'); void card2.offsetWidth; card2.classList.add('pop'); cnt.textContent=(i+1)+' / '+B.items.length; seen(it); z62Play(it) }
    card2.addEventListener('click',function(){ z62Play(B.items[i]) });
    card2.addEventListener('touchstart',function(e){ x0=e.touches[0].clientX },{passive:true}); card2.addEventListener('touchend',function(e){ if(x0==null) return; var dx=e.changedTouches[0].clientX-x0; x0=null; if(Math.abs(dx)>40) go(dx<0?1:-1) });
    stage.appendChild(card2); stage.appendChild(h('div',{class:'z62nav'},[h('button',{'aria-label':'Back',text:'‹',onclick:function(){ go(-1) }}),cnt,h('button',{'aria-label':'Next',text:'›',onclick:function(){ go(1) }})]));
    stage.appendChild(h('p',{class:'z60tip',style:'text-align:center',text:'Swipe or use the arrows. Tap the card to hear it again. Say it out loud each time.'})); draw() }
  else { /* 70: the test asks one clear thing. Alphabet: a consonant = the letter the word STARTS with, a vowel = the only vowel IN the word.
       Wrong choices never appear in the word you hear, so there is one right answer. */
    var q=shuffle(B.items).slice(0,Math.min(10,B.items.length)), qi=0, ok=0, first=true;
    function bare(t){ return String(t).normalize('NFD').replace(/[̣̀́̃̉]/g,'').normalize('NFC').toLowerCase() }
    function ask(){ if(qi>=q.length){ fin(); return } var it=q[qi], wb=bare(it.w), done=false, miss=false;
      var pool=B.items.filter(function(x){ if(x===it||x.k===it.k) return false; if(id==='tone') return true; var xb=bare(x.k); if(id==='abc') return (!!x.v===!!it.v)&&wb.indexOf(xb)<0; if(id==='cc') return wb.indexOf(xb)!==0; return wb.indexOf(xb)<0 });
      var opts=shuffle([it].concat(shuffle(pool).slice(0,3)));
      var Q=id==='abc'?(it.v?['Nguyên âm nào?','Which vowel is in this word?']:['Chữ đầu là gì?','Which letter does this word start with?']):(id==='cc'?['Bắt đầu bằng gì?','Which letters does this word start with?']:(id==='tone'?['Thanh nào?','Which one do you hear?']:['Vần nào?','Which sound is in this word?']));
      stage.innerHTML=''; stage.setAttribute('data-a',it.k);
      stage.appendChild(h('div',{class:'z62q'},[h('div',{},[h('b',{text:Q[0]}),h('span',{text:Q[1]})]),h('small',{text:(qi+1)+' / '+q.length})]));
      stage.appendChild(h('div',{class:'z60lis'},[h('div',{class:'z60ring'},[h('button',{class:'z60spk',style:'background:'+B.c+';box-shadow:0 6px 0 rgba(0,0,0,.25)','aria-label':'Play',html:'<svg viewBox="0 0 48 48" width="54" height="54"><path d="M8 18 h8 l11 -9 v30 l-11 -9 h-8 Z" fill="#fff"/><path d="M33 17 q6 7 0 14 M38 11 q11 13 0 26" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/></svg>',onclick:function(){ z62Play(it) }})]),h('button',{class:'z60hear',html:PLAY_ICON+'<span>Nghe lại · hear it again</span>',onclick:function(){ z62Play(it) }})]));
      var g2=h('div',{class:'z62grid six'}), rev=h('div',{class:'z62rev'});
      opts.forEach(function(o){ var t=z62Tile(o,B.items.indexOf(o),true,true); t.setAttribute('data-k',o.k);
        t.onclick=function(){ if(done||t.classList.contains('wrong')) return; if(o===it){ done=true; t.classList.add('right'); ok+=miss?0:1; qi++; try{ z60Fx('ok') }catch(e){}
            var wd=h('div',{class:'z62wd'}); try{ if(z60Has(it.w)) wd.appendChild(z12Pic(it.w,'xs')) }catch(e){} wd.appendChild(h('div',{},[h('b',{text:it.w}),h('span',{text:it.en||''})])); rev.appendChild(wd);
            setTimeout(function(){ if(alive()) ask() },1500) }
          else { miss=true; try{ z60Fx('no') }catch(e){} z60Shake(t); t.classList.add('wrong') } }; g2.appendChild(t) });
      stage.appendChild(g2); stage.appendChild(rev);
      if(first){ first=false; z62Play(it) } else setTimeout(function(){ if(alive()&&!done) z62Play(it) },200) }
    function fin(){ var pct=Math.round(ok/q.length*100); st.n=(st.n||0)+1; if(!(st.best>=pct)) st.best=pct; save(); stage.innerHTML=''; var stars=pct>=90?3:(pct>=65?2:1), sv=''; for(var i=0;i<3;i++) sv+='<svg viewBox="0 0 48 48" class="'+(i<stars?'on':'')+'" style="animation-delay:'+(i*.15)+'s"><path d="M24 4 l6 13 l14 2 l-10 10 l2.500 14 L24 36.500 L11.500 43 L14 29 L4 19 l14 -2 Z"/></svg>';
      stage.appendChild(h('div',{class:'z60end'},[h('div',{class:'z60stars',html:sv}),h('div',{class:'z60big',text:ok+' / '+q.length}),h('p',{class:'muted',text:pct>=90?'Tai tốt lắm! Sharp ears.':'Go back to Touch, listen again, then try once more.'})]));
      if(stars===3) stage.appendChild(z60Conf()); stage.appendChild(h('button',{class:'btn primary wide',text:'Làm lại · again',onclick:function(){ z62Board(id,'test') }})); stage.appendChild(h('button',{class:'btn wide',text:'All sounds',onclick:function(){ z62Menu() }})) }
    ask() } }
Z59.act.snd=function(){ z62Menu() };


/* ===== 63 · Cảnh: tap-around scenes (data/scenes.json; words and patterns from Thầy Tâm's "Ai? – Who?" sheets, drawings our own).
   Each scene: Khám phá · explore (tap a person: the word, "Đây là …", "… đang …"), Kiểm tra · check (tap who you hear, "Đây là ai?",
   "… đang làm gì?"), Mẫu câu · sentences (patterns + model dialogue, and the same words in the games). People are drawn by z63Person
   from a small "look"; backgrounds by z63Bg. Best check score: S.set.s63[sceneId].  ===== */
var Z63={d:null};
function z63Load(cb){ if(Z63.d){ cb(); return } fetch('data/scenes.json').then(function(r){ return r.json() }).then(function(j){ Z63.d=j; cb() }).catch(function(){ Z63.d={scenes:[],places:[]}; cb() }) }
function z63Lc(s){ s=String(s||''); return s.charAt(0).toLowerCase()+s.slice(1) }
function z63Person(L,tall){ L=L||{}; var skin=L.skin||'#F8D4B0', sh='#E4AC86', grey=(L.hair==='grey'||L.hair==='bun'), hc=grey?'#B9BFCA':(L.hc||'#2B2233'), hl=grey?'#EEF1F6':'#6A5C80', hd=grey?'#8F97A6':'#120C18', shirt=L.shirt||'#2F7BF6', o='', bot=tall?150:46;
  /* v69: the same people, drawn with light and shade (no gradients, so nothing depends on ids): highlight top-left, shade bottom-right */
  if(L.hair==='long') o+='<path d="M-23 -36 Q-26 -62 0 -60 Q26 -62 23 -36 L26 4 Q15 10 12 -6 L-12 -6 Q-15 10 -26 4 Z" fill="'+hc+'"/><path d="M23 -36 L26 4 Q19 9 15 0 Q20 -14 19 -34 Z" fill="'+hd+'" opacity=".5"/><path d="M-23.500 -30 Q-25 -12 -24.500 0" fill="none" stroke="'+hl+'" stroke-width="2" stroke-linecap="round" opacity=".5"/>';
  if(L.hair==='pony') o+='<path d="M16 -50 Q42 -46 32 -8 Q28 -24 17 -32 Z" fill="'+hc+'"/><path d="M27 -44 Q35 -34 31.500 -16" fill="none" stroke="'+hl+'" stroke-width="2.200" stroke-linecap="round" opacity=".55"/>';
  o+='<g class="z63br"><path d="M-32 '+bot+' Q-35 -5 -12 -8 L12 -8 Q35 -5 32 '+bot+' Z" fill="'+shirt+'"/><path d="M32 '+bot+' Q35 0 25 -4 Q19 14 20 '+bot+' Z" fill="rgba(0,0,20,.17)"/><path d="M-32 '+bot+' Q-35 0 -25 -4 Q-22 14 -23 '+bot+' Z" fill="rgba(0,0,20,.08)"/><path d="M-28.500 14 Q-31 -2 -13 -6 Q-21.500 0 -22.500 15 Z" fill="rgba(255,255,255,.26)"/>';
  if(L.coat) o+='<path d="M-32 '+bot+' Q-35 -5 -12 -8 L-5 '+bot+' Z M32 '+bot+' Q35 -5 12 -8 L5 '+bot+' Z" fill="#fff"/><path d="M-32 '+bot+' Q-35 0 -26 -4 Q-23 14 -24 '+bot+' Z M32 '+bot+' Q35 0 26 -4 Q21 14 22 '+bot+' Z" fill="rgba(60,80,120,.13)"/><path d="M-12 -8 L-5 '+bot+' M12 -8 L5 '+bot+'" fill="none" stroke="rgba(60,80,120,.22)" stroke-width="1.400"/><path d="M-11 -8 Q-13 18 0 20 Q13 18 11 -8" fill="none" stroke="#3B4A6B" stroke-width="2.600" stroke-linecap="round"/><circle cx="0" cy="24" r="5" fill="#3B4A6B"/><circle cx="0" cy="24" r="2.200" fill="#C9D4E6"/><circle cx="-1" cy="23" r=".9" fill="#fff"/>';
  else if(L.tie) o+='<path d="M-10 -8 L0 4 L10 -8 Z" fill="#fff"/><path d="M-12 -9 L-3 6 L0 2 L-8 -10 Z M12 -9 L3 6 L0 2 L8 -10 Z" fill="rgba(255,255,255,.2)"/><path d="M-3 0 h6 l2.500 22 l-5.500 6 l-5.500 -6 Z" fill="'+L.tie+'"/><path d="M0 0 h3 l2.500 22 l-5.500 6 Z" fill="rgba(0,0,0,.16)"/>';
  else if(L.apron) o+='<path d="M-15 8 h30 v'+(bot-8)+' h-30 Z" fill="#fff"/><path d="M6 8 h9 v'+(bot-8)+' h-9 Z" fill="rgba(60,80,120,.10)"/><path d="M-15 8 L-9 -8 M15 8 L9 -8" fill="none" stroke="#fff" stroke-width="3"/><path d="M-8 20 h16 v9 q-8 4 -16 0 Z" fill="none" stroke="rgba(60,80,120,.25)" stroke-width="1.300"/>';
  else o+='<path d="M-9.500 -8 L0 4 L9.500 -8 Z" fill="'+skin+'"/><path d="M-10.500 -8.500 L0 4.800 L10.500 -8.500" fill="none" stroke="rgba(255,255,255,.6)" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/><path d="M-10.500 -6 L0 7.300 L10.500 -6" fill="none" stroke="rgba(0,0,20,.14)" stroke-width="1.600" stroke-linecap="round" stroke-linejoin="round"/>';
  o+='</g><path d="M-7 -18 h14 v11 q-7 7 -14 0 Z" fill="'+sh+'"/><path d="M-7 -18 h14 v4.500 Q0 -8 -7 -13.500 Z" fill="rgba(120,60,30,.24)"/>';
  o+='<circle cx="-20" cy="-33" r="4.800" fill="'+skin+'"/><circle cx="20" cy="-33" r="4.800" fill="'+skin+'"/><path d="M-21.800 -35 q-1.800 2 0 4 M21.800 -35 q1.800 2 0 4" fill="none" stroke="'+sh+'" stroke-width="1.500" stroke-linecap="round"/>';
  o+='<ellipse cx="0" cy="-36" rx="20" ry="22" fill="'+skin+'"/><path d="M-17.500 -24.500 Q0 -3.500 17.500 -24.500 Q19.800 -30 19.900 -38 Q17 -22 6 -17.500 Q-6 -15 -17.500 -24.500 Z" fill="'+sh+'" opacity=".42"/><path d="M-16.500 -47 Q-19.300 -39 -17.800 -31" fill="none" stroke="rgba(255,255,255,.45)" stroke-width="2.400" stroke-linecap="round"/>';
  var top={short:'M-21 -38 Q-23 -61 0 -60 Q23 -61 21 -38 Q16 -51 2 -51 Q-12 -51 -21 -38 Z',short2:'M-21 -38 Q-25 -63 2 -61 Q23 -60 21 -40 Q10 -53 -8 -49 Q-16 -46 -21 -38 Z',grey:'M-21 -40 Q-22 -59 0 -59 Q22 -59 21 -40 Q14 -51 0 -51 Q-14 -51 -21 -40 Z',bun:'M-21 -40 Q-22 -59 0 -59 Q22 -59 21 -40 Q14 -51 0 -51 Q-14 -51 -21 -40 Z',long:'M-21 -38 Q-23 -61 0 -60 Q23 -61 21 -38 Q12 -53 -4 -51 Q-14 -48 -21 -38 Z',pony:'M-21 -38 Q-23 -61 0 -60 Q23 -61 21 -38 Q12 -53 -4 -51 Q-14 -48 -21 -38 Z',kid:'M-21 -38 Q-23 -61 0 -60 Q23 -61 21 -38 Q16 -49 6 -51 L2 -45 L-3 -51 Q-14 -50 -21 -38 Z'}[L.hair||'short'];
  o+='<path d="'+top+'" transform="translate(0 2.600)" fill="'+sh+'" opacity=".6"/>';
  if(L.hair==='bun') o+='<circle cx="0" cy="-62" r="8.500" fill="'+hc+'"/><path d="M-5 -66 q4 -3 8 -1" fill="none" stroke="'+hl+'" stroke-width="2" stroke-linecap="round" opacity=".8"/>';
  o+='<path d="'+top+'" fill="'+hc+'"/><path d="M-15 -53 Q-4 -60.500 10 -56.500 Q-3 -57 -12.500 -49.500 Z" fill="'+hl+'" opacity=".6"/><path d="M21 -38 Q22.500 -52 14 -57.500 Q19 -49 17.500 -44.500 Z" fill="'+hd+'" opacity=".45"/>'; if(L.hair==='kid') o+='<path d="M-2 -60 q3 -9 9 -6" fill="none" stroke="'+hc+'" stroke-width="3.200" stroke-linecap="round"/>';
  if(L.hat==='chef') o+='<path d="M-19 -50 h38 v-9 h-38 Z" fill="#fff" stroke="#DCE3EE" stroke-width="1.200"/><path d="M-21 -58 q-9 -16 6 -19 q4 -11 15 -7 q11 -4 15 7 q15 3 6 19 Z" fill="#fff" stroke="#DCE3EE" stroke-width="1.200"/><path d="M8 -58 q9 -1 12 -8 q3 6 1 8 Z M-19 -52 h38 v2 h-38 Z" fill="rgba(60,80,120,.12)"/>';
  if(L.hat==='cap') o+='<path d="M-21 -45 Q-22 -64 0 -63 Q22 -64 21 -45 Z" fill="'+(L.hatc||'#E2434B')+'"/><path d="M-14 -55 Q-6 -61.500 4 -60" fill="none" stroke="rgba(255,255,255,.4)" stroke-width="2.400" stroke-linecap="round"/><path d="M-22 -46 h44 q10 0 12 6 h-48 q-8 0 -8 -6 Z" fill="'+(L.hatc||'#E2434B')+'"/><path d="M-22 -46 h44 q10 0 12 6 h-48 q-8 0 -8 -6 Z" fill="rgba(0,0,0,.18)"/>';
  if(L.hat==='sun') o+='<ellipse cx="0" cy="-50" rx="33" ry="8" fill="'+(L.hatc||'#F6D58A')+'"/><ellipse cx="6" cy="-47.500" rx="26" ry="4.500" fill="rgba(120,80,0,.14)"/><path d="M-19 -50 Q-20 -68 0 -68 Q20 -68 19 -50 Z" fill="'+(L.hatc||'#F6D58A')+'"/><path d="M-13 -60 Q-6 -66 3 -65.500" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="2.400" stroke-linecap="round"/><path d="M-19 -52 h38" stroke="#E2434B" stroke-width="3.500"/>';
  o+='<ellipse cx="-13.500" cy="-26.500" rx="4.600" ry="3.100" fill="#F58A8A" opacity=".45"/><ellipse cx="13.500" cy="-26.500" rx="4.600" ry="3.100" fill="#F58A8A" opacity=".45"/><path d="M-11.800 -42 q4 -2.700 8 -.500 M3.800 -42.500 q4 -2.200 8 .500" fill="none" stroke="'+(grey?'#8F97A6':'#2B2233')+'" stroke-width="2.100" stroke-linecap="round"/>';
  o+='<g class="z63eye" style="animation-delay:-'+((L.shirt||'x').charCodeAt(1)%40/10)+'s"><ellipse cx="-7.500" cy="-33.800" rx="4.300" ry="4.900" fill="#fff"/><ellipse cx="7.500" cy="-33.800" rx="4.300" ry="4.900" fill="#fff"/><circle cx="-7.100" cy="-33.300" r="3.150" fill="#4A2C1C"/><circle cx="7.900" cy="-33.300" r="3.150" fill="#4A2C1C"/><circle cx="-7.100" cy="-33.300" r="1.650" fill="#140C10"/><circle cx="7.900" cy="-33.300" r="1.650" fill="#140C10"/><circle cx="-8.300" cy="-34.800" r="1.150" fill="#fff"/><circle cx="6.700" cy="-34.800" r="1.150" fill="#fff"/><circle cx="-6.100" cy="-32.100" r=".55" fill="#fff" opacity=".85"/><circle cx="8.900" cy="-32.100" r=".55" fill="#fff" opacity=".85"/><path d="M-12.200 -35.300 Q-7.500 -40.600 -2.900 -35.600 M2.900 -35.600 Q7.500 -40.600 12.200 -35.300" fill="none" stroke="#2B2233" stroke-width="1.600" stroke-linecap="round"/></g><path d="M-1.500 -29.300 q1.500 2 3.200 0" fill="none" stroke="#D0906A" stroke-width="1.700" stroke-linecap="round"/>';
  o+=((grey||L.must)?'<path d="M-6 -24.500 Q0 -18.500 6 -24.500" fill="none" stroke="#2B2233" stroke-width="2.100" stroke-linecap="round"/>':'<path d="M-6.400 -25.200 Q0 -15.600 6.400 -25.200 Q0 -23.400 -6.400 -25.200 Z" fill="#7E2A35"/><path d="M-5.300 -24.800 Q0 -23.200 5.300 -24.800 L4.500 -23.300 Q0 -21.900 -4.500 -23.300 Z" fill="#fff"/><path d="M-3 -20.200 Q0 -22.200 3 -20.200 Q0 -17.800 -3 -20.200 Z" fill="#F0808F"/>');
  if(L.must) o+='<path d="M-7 -27 Q0 -30.500 7 -27" fill="none" stroke="#B9BFCA" stroke-width="3" stroke-linecap="round"/>';
  if(L.glasses) o+='<circle cx="-7.500" cy="-34" r="6.600" fill="rgba(255,255,255,.22)" stroke="#3B4A6B" stroke-width="1.900"/><circle cx="7.500" cy="-34" r="6.600" fill="rgba(255,255,255,.22)" stroke="#3B4A6B" stroke-width="1.900"/><path d="M-1 -34.500 q1 -1 2 0 M-14 -34.500 L-19 -36 M14 -34.500 L19 -36" fill="none" stroke="#3B4A6B" stroke-width="1.700" stroke-linecap="round"/><path d="M-11.500 -37.500 q1.500 -2 4 -2.300 M3.500 -37.500 q1.500 -2 4 -2.300" fill="none" stroke="#fff" stroke-width="1.200" stroke-linecap="round" opacity=".9"/>';
  return o }
function z63Av(L){ return '<svg viewBox="-34 -72 68 80" aria-hidden="true"><circle cx="0" cy="-30" r="38" fill="#EAF1FB"/><clipPath id="z63c"><circle cx="0" cy="-30" r="38"/></clipPath><g clip-path="url(#z63c)">'+z63Person(L,true)+'</g></svg>' }
function z63Cloud(x,y,sc,dur){ return '<g opacity=".95"><g transform="translate('+x+' '+y+') scale('+sc+')"><path d="M0 12 a9 9 0 0 1 9 -9 a12 12 0 0 1 22 2 a8 8 0 0 1 9 7 Z" fill="#fff"/></g><animateTransform attributeName="transform" type="translate" values="0 0;18 0;0 0" dur="'+dur+'s" repeatCount="indefinite"/></g>' }
function z63Win(x,y,w,hh){ return '<clipPath id="z63w'+x+'"><rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+hh+'" rx="5"/></clipPath><rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+hh+'" rx="5" fill="#BFE3FF"/><g clip-path="url(#z63w'+x+')">'+z63Cloud(x+4,y+8,.8,9)+'</g><rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+hh+'" rx="5" fill="none" stroke="#fff" stroke-width="5"/><path d="M'+(x+w/2)+' '+y+' v'+hh+' M'+x+' '+(y+hh/2)+' h'+w+'" stroke="#fff" stroke-width="3"/>' }
function z63Bg(k){
  if(k==='home') return '<rect width="360" height="250" fill="#FFF1DC"/><rect y="206" width="360" height="44" fill="#F1D4A8"/>'+z63Win(146,14,68,50)+'<rect x="26" y="22" width="44" height="34" rx="4" fill="#FFD877" stroke="#E8B64A" stroke-width="3"/><path d="M32 50 l10 -12 l8 8 l6 -6 l8 10 Z" fill="#12A26E"/><circle cx="310" cy="36" r="15" fill="#fff" stroke="#E0C9A4" stroke-width="3"/><path d="M310 36 v-9" stroke="#8A6A3A" stroke-width="2.400" stroke-linecap="round"><animateTransform attributeName="transform" type="rotate" from="0 310 36" to="360 310 36" dur="12s" repeatCount="indefinite"/></path><path d="M310 36 h6" stroke="#8A6A3A" stroke-width="2.400" stroke-linecap="round"/>';
  if(k==='hospital') return '<rect width="360" height="250" fill="#E6F6F1"/><rect y="204" width="360" height="46" fill="#C9E6DC"/>'+z63Win(24,18,62,48)+'<rect x="286" y="16" width="46" height="46" rx="10" fill="#fff"/><path d="M309 25 v28 M295 39 h28" stroke="#E2434B" stroke-width="9" stroke-linecap="round"><animate attributeName="opacity" values="1;.55;1" dur="2s" repeatCount="indefinite"/></path><path d="M338 74 V214" stroke="#9FB4C6" stroke-width="3"/><rect x="329" y="76" width="18" height="26" rx="5" fill="#CFEBFF" stroke="#9FB4C6" stroke-width="2"/><circle cx="338" cy="106" r="2.200" fill="#5AAEEA"><animate attributeName="cy" values="104;126" dur="1.400s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;1;0" dur="1.400s" repeatCount="indefinite"/></circle><rect x="186" y="96" width="18" height="130" rx="6" fill="#B7C7D9"/><rect x="204" y="104" width="96" height="50" rx="14" fill="#fff" stroke="#DCE6F0" stroke-width="2"/>';
  if(k==='office') return '<rect width="360" height="250" fill="#EEF1FA"/><rect y="212" width="360" height="38" fill="#D9DEEC"/><rect x="198" y="16" width="144" height="76" rx="6" fill="#CFE6FF"/><path d="M206 92 V62 h16 v30 M226 92 V46 h20 v46 M250 92 V58 h14 v34 M268 92 V38 h22 v54 M294 92 V66 h16 v26 M314 92 V52 h18 v40" fill="#A9C4EA"/><rect x="198" y="16" width="144" height="76" rx="6" fill="none" stroke="#fff" stroke-width="5"/><path d="M270 16 v76" stroke="#fff" stroke-width="3"/><rect x="22" y="20" width="100" height="64" rx="6" fill="#fff" stroke="#C9D4E6" stroke-width="2"/><path d="M34 72 v-14 M48 72 v-22 M62 72 v-18 M76 72 v-30 M90 72 v-38" stroke="#2F7BF6" stroke-width="8" stroke-linecap="round"/><path d="M32 48 L50 40 L66 44 L84 30 L104 26" fill="none" stroke="#F0527A" stroke-width="2.600" stroke-linecap="round" stroke-dasharray="90" stroke-dashoffset="90"><animate attributeName="stroke-dashoffset" values="90;0;0" dur="4s" repeatCount="indefinite"/></path>';
  if(k==='rest') return '<rect width="360" height="250" fill="#FFF3E0"/><rect y="212" width="360" height="38" fill="#EBD3B0"/><rect x="12" y="38" width="118" height="116" rx="10" fill="#FFDDAA" stroke="#D9A066" stroke-width="4"/><path d="M20 62 h102" stroke="#D9A066" stroke-width="3"/><rect x="26" y="48" width="14" height="12" rx="3" fill="#9FB4C6"/><rect x="46" y="46" width="12" height="14" rx="3" fill="#E2434B"/><rect x="98" y="48" width="16" height="12" rx="3" fill="#12A26E"/><path d="M242 20 v18 M226 38 h32 l-6 16 h-20 Z" fill="#FFC83D" stroke="#E8B64A" stroke-width="2"/><rect x="286" y="30" width="52" height="40" rx="5" fill="#fff" stroke="#E0C9A4" stroke-width="3"/><path d="M294 62 q8 -18 16 -6 q6 -10 14 6 Z" fill="#F0527A"/><text x="182" y="34" text-anchor="middle" font-size="15" font-weight="900" fill="#C98F4E" font-family="Nunito,sans-serif">NHÀ HÀNG</text>';
  if(k==='taxi') return '<rect width="360" height="250" fill="#CFE9FF"/>'+z63Cloud(30,18,1.2,11)+z63Cloud(230,30,.9,8)+'<path d="M0 150 V112 h34 v-26 h30 v26 h26 V96 h38 v54 M210 150 V100 h34 v-22 h28 v22 h30 v-14 h34 v-20 h24 v84 Z" fill="#B7D3F2"/><rect y="150" width="360" height="100" fill="#8DC98F"/><rect y="186" width="360" height="64" fill="#6B7280"/><path d="M0 232 h360" stroke="#fff" stroke-width="4" stroke-dasharray="26 22"><animate attributeName="stroke-dashoffset" values="0;48" dur=".8s" repeatCount="indefinite"/></path><path d="M66 150 Q82 76 140 72 H236 Q288 76 306 150 Z" fill="#FFC83D"/><path d="M92 148 Q100 92 144 88 H170 V148 Z M188 148 V88 H232 Q272 92 284 148 Z" fill="#E4F3FF"/><rect x="152" y="54" width="56" height="20" rx="5" fill="#18203A"/><text x="180" y="69" text-anchor="middle" font-size="13" font-weight="900" fill="#FFD23F" font-family="Nunito,sans-serif">TAXI</text>';
  if(k==='store') return '<rect width="360" height="250" fill="#F4F0FF"/><rect y="212" width="360" height="38" fill="#DDD6F3"/><rect x="170" y="18" width="180" height="150" rx="8" fill="#fff" stroke="#C9C2E8" stroke-width="3"/><path d="M170 66 h180 M170 116 h180" stroke="#C9C2E8" stroke-width="4"/>'+[[182,34,'#F0527A'],[208,30,'#FFC83D'],[234,36,'#12A26E'],[262,32,'#2F7BF6'],[290,34,'#FF8A1F'],[318,30,'#7C5CFC'],[184,82,'#0FA8A1'],[212,86,'#F0527A'],[240,80,'#FFC83D'],[268,84,'#7C5CFC'],[296,82,'#12A26E'],[322,86,'#2F7BF6'],[186,134,'#FF8A1F'],[214,130,'#2F7BF6'],[242,136,'#F0527A'],[270,132,'#0FA8A1'],[298,134,'#FFC83D'],[324,130,'#12A26E']].map(function(b){ return '<rect x="'+b[0]+'" y="'+b[1]+'" width="20" height="'+(66-b[1]+(b[1]>70?50:0)+(b[1]>120?50:0))+'" rx="4" fill="'+b[2]+'"/>' }).join('')+'<rect x="18" y="16" width="118" height="30" rx="8" fill="#7C5CFC"/><text x="77" y="37" text-anchor="middle" font-size="15" font-weight="900" fill="#fff" font-family="Nunito,sans-serif">CỬA HÀNG</text>';
  if(k==='park') return '<rect width="360" height="250" fill="#CDEBFF"/><g><circle cx="312" cy="40" r="17" fill="#FFD23F"/><g stroke="#FFD23F" stroke-width="4" stroke-linecap="round"><path d="M312 12 v-7 M312 68 v7 M284 40 h-7 M340 40 h7 M292 20 l-5 -5 M332 60 l5 5 M292 60 l-5 5 M332 20 l5 -5"/><animateTransform attributeName="transform" type="rotate" from="0 312 40" to="360 312 40" dur="20s" repeatCount="indefinite"/></g></g>'+z63Cloud(36,22,1.3,12)+z63Cloud(170,14,.9,9)+'<path d="M0 150 Q90 96 180 140 Q270 104 360 144 V250 H0 Z" fill="#9BD98A"/><path d="M0 190 Q120 160 240 186 Q310 198 360 180 V250 H0 Z" fill="#7CCB73"/><rect x="232" y="96" width="9" height="56" fill="#9A6B3F"/><circle cx="236" cy="84" r="30" fill="#4FB26B"/><circle cx="216" cy="98" r="18" fill="#5CC27A"/><circle cx="256" cy="100" r="18" fill="#43A560"/><rect x="18" y="108" width="7" height="44" fill="#9A6B3F"/><circle cx="22" cy="98" r="22" fill="#5CC27A"/>';
  if(k==='hotel') return '<rect width="360" height="250" fill="#FFF6E9"/><rect y="212" width="360" height="38" fill="#EAD9C0"/><rect x="100" y="14" width="160" height="34" rx="10" fill="#B5835A"/><text x="180" y="38" text-anchor="middle" font-size="17" font-weight="900" fill="#FFE9B8" font-family="Nunito,sans-serif">KHÁCH SẠN</text><rect x="20" y="62" width="74" height="52" rx="6" fill="#fff" stroke="#E0C9A4" stroke-width="3"/>'+[30,46,62,78].map(function(x,i){ return '<circle cx="'+x+'" cy="76" r="3" fill="#B5835A"/><rect x="'+(x-3)+'" y="80" width="6" height="'+(10+i%2*5)+'" rx="2" fill="'+['#FFC83D','#F0527A','#2F7BF6','#12A26E'][i]+'"/>' }).join('')+'<circle cx="312" cy="46" r="16" fill="#fff" stroke="#E0C9A4" stroke-width="3"/><path d="M312 46 v-10" stroke="#8A6A3A" stroke-width="2.400" stroke-linecap="round"><animateTransform attributeName="transform" type="rotate" from="0 312 46" to="360 312 46" dur="12s" repeatCount="indefinite"/></path><path d="M312 46 h7" stroke="#8A6A3A" stroke-width="2.400" stroke-linecap="round"/><path d="M336 212 v-40" stroke="#4FB26B" stroke-width="4"/><path d="M336 176 q-18 -8 -14 -26 q14 6 14 26 q0 -22 16 -28 q4 18 -16 28" fill="#5CC27A"/><rect x="324" y="206" width="24" height="22" rx="4" fill="#D98C5F"/>';
  return '<rect width="360" height="250" fill="#EAF2FF"/><rect y="210" width="360" height="40" fill="#D5E3FA"/><rect x="134" y="16" width="208" height="96" rx="8" fill="#8A5A2B"/><rect x="140" y="22" width="196" height="84" rx="4" fill="#2E6B57"/><text x="238" y="58" text-anchor="middle" font-size="22" font-weight="800" fill="#fff" font-family="Nunito,sans-serif">Xin chào!</text><path d="M196 74 h84" stroke="#fff" stroke-width="2.500" stroke-linecap="round" stroke-dasharray="84" stroke-dashoffset="84" opacity=".8"><animate attributeName="stroke-dashoffset" values="84;0;0;84" dur="5s" repeatCount="indefinite"/></path>'+z63Win(18,20,58,46) }
function z63Fg(k,when){ /* furniture: 'mid' sits between the back people and the front people, 'top' in front of everyone */
  if(k==='home'&&when==='mid') return '<rect x="26" y="126" width="308" height="70" rx="26" fill="#F9C784"/><rect x="14" y="160" width="332" height="90" rx="22" fill="#F7A94B"/><rect x="14" y="150" width="34" height="100" rx="14" fill="#F29A36"/><rect x="312" y="150" width="34" height="100" rx="14" fill="#F29A36"/>';
  if(k==='hospital'&&when==='top') return '<path d="M196 178 h156 v72 h-156 Z" fill="#9AD0F5"/><path d="M196 178 h156 v14 h-156 Z" fill="#fff"/><rect x="186" y="170" width="170" height="10" rx="5" fill="#B7C7D9"/>';
  if(k==='school'&&when==='top') return '<rect x="150" y="206" width="204" height="44" fill="#C98F4E"/><rect x="144" y="198" width="216" height="14" rx="5" fill="#E2AE6E"/><rect x="186" y="188" width="40" height="12" rx="2" fill="#fff" stroke="#C9D4E6"/><rect x="278" y="188" width="40" height="12" rx="2" fill="#FFE08A" stroke="#E8B64A"/>';
  if(k==='office'&&when==='top') return '<rect x="184" y="204" width="176" height="46" fill="#B98F68"/><rect x="178" y="196" width="188" height="14" rx="5" fill="#D9B38C"/><rect x="232" y="168" width="60" height="34" rx="5" fill="#3B4A6B"/><circle cx="262" cy="185" r="5" fill="#C9D4E6"><animate attributeName="opacity" values="1;.4;1" dur="2.400s" repeatCount="indefinite"/></circle><rect x="222" y="200" width="80" height="6" rx="3" fill="#56678C"/><rect x="318" y="180" width="18" height="18" rx="4" fill="#fff" stroke="#C9D4E6" stroke-width="2"/>';
  if(k==='rest'&&when==='mid') return '<rect x="6" y="152" width="130" height="34" rx="6" fill="#D9A066"/><rect x="6" y="152" width="130" height="8" rx="4" fill="#E9BE8A"/><path d="M92 150 v-14 h26 v14 Z M88 138 h34" fill="#9FB4C6" stroke="#7F93A6" stroke-width="2.500" stroke-linecap="round"/><g fill="none" stroke="#fff" stroke-width="2.600" stroke-linecap="round" opacity=".9"><path d="M98 130 q-4 -6 0 -12 M106 130 q-4 -6 0 -12 M114 130 q-4 -6 0 -12"/><animateTransform attributeName="transform" type="translate" values="0 2;0 -5;0 2" dur="2.400s" repeatCount="indefinite"/><animate attributeName="opacity" values=".2;.9;.2" dur="2.400s" repeatCount="indefinite"/></g>';
  if(k==='rest'&&when==='top') return '<ellipse cx="222" cy="108" rx="22" ry="5" fill="#B7C7D9"/><path d="M208 106 q14 -18 28 0 Z" fill="#fff" stroke="#DCE3EE" stroke-width="1.500"/><circle cx="222" cy="92" r="2.500" fill="#B7C7D9"/><rect x="236" y="206" width="130" height="44" fill="#C98F4E"/><rect x="230" y="198" width="140" height="14" rx="5" fill="#E2AE6E"/><ellipse cx="296" cy="198" rx="24" ry="6" fill="#fff" stroke="#DCE3EE" stroke-width="1.500"/><ellipse cx="296" cy="196" rx="14" ry="3.500" fill="#FFC83D"/><rect x="336" y="182" width="12" height="18" rx="3" fill="#CFEBFF" stroke="#9FB4C6" stroke-width="1.500"/>';
  if(k==='taxi'&&when==='top') return '<rect x="24" y="144" width="314" height="62" rx="24" fill="#FFC83D"/><path d="M24 172 h314" stroke="#18203A" stroke-width="7" stroke-dasharray="9 9"/><path d="M180 146 v58" stroke="#E0A91E" stroke-width="2.500"/><rect x="118" y="154" width="18" height="5" rx="2.500" fill="#E0A91E"/><rect x="222" y="154" width="18" height="5" rx="2.500" fill="#E0A91E"/><rect x="326" y="158" width="14" height="12" rx="4" fill="#FFF3B0"/><rect x="22" y="158" width="10" height="12" rx="4" fill="#E2434B"/>'+[92,272].map(function(x){ return '<circle cx="'+x+'" cy="208" r="25" fill="#18203A"/><g><circle cx="'+x+'" cy="208" r="12" fill="#C9D4E6"/><path d="M'+x+' 197 v22 M'+(x-11)+' 208 h22" stroke="#18203A" stroke-width="3"/><animateTransform attributeName="transform" type="rotate" from="0 '+x+' 208" to="360 '+x+' 208" dur="1.200s" repeatCount="indefinite"/></g>' }).join('');
  if(k==='store'&&when==='mid') return '<rect x="8" y="166" width="152" height="84" rx="8" fill="#9A82FF"/><rect x="4" y="160" width="160" height="14" rx="6" fill="#C4B5FF"/><rect x="106" y="132" width="42" height="30" rx="5" fill="#3B4A6B"/><rect x="112" y="138" width="30" height="12" rx="2" fill="#B8F5D2"><animate attributeName="opacity" values="1;.5;1" dur="1.800s" repeatCount="indefinite"/></rect>';
  if(k==='store'&&when==='top') return '<path d="M286 196 h52 l-6 34 h-40 Z" fill="#FF8A1F"/><path d="M294 196 q18 -30 36 0" fill="none" stroke="#D96A06" stroke-width="4" stroke-linecap="round"/><circle cx="302" cy="194" r="8" fill="#E2434B"/><rect x="314" y="182" width="12" height="16" rx="3" fill="#12A26E"/>';
  if(k==='park'&&when==='top') return '<path d="M0 226 Q60 214 120 224 Q200 236 270 222 Q320 214 360 226 V250 H0 Z" fill="#5DB85B"/><g fill="#fff"><circle cx="40" cy="234" r="3"/><circle cx="150" cy="238" r="3"/><circle cx="230" cy="234" r="3"/></g><g fill="#FFD23F"><circle cx="40" cy="234" r="1.200"/><circle cx="150" cy="238" r="1.200"/><circle cx="230" cy="234" r="1.200"/></g><g><circle cx="334" cy="206" r="13" fill="#fff" stroke="#18203A" stroke-width="2"/><path d="M334 198 l6 5 l-2.500 7 h-7 l-2.500 -7 Z" fill="#18203A"/><animateTransform attributeName="transform" type="translate" values="0 0;0 -22;0 0" keyTimes="0;.5;1" calcMode="spline" keySplines=".3 0 .7 1;.3 0 .7 1" dur="1.100s" repeatCount="indefinite"/></g>';
  if(k==='hotel'&&when==='mid') return '<rect x="0" y="176" width="214" height="74" fill="#B5835A"/><rect x="0" y="168" width="222" height="14" rx="5" fill="#D9A777"/><path d="M0 204 h214" stroke="#9A6B45" stroke-width="3"/><g><path d="M160 166 q0 -14 14 -14 q14 0 14 14 Z" fill="#FFC83D"/><circle cx="174" cy="150" r="3" fill="#E0A91E"/><rect x="156" y="164" width="36" height="5" rx="2.500" fill="#E0A91E"/><animateTransform attributeName="transform" type="rotate" values="0 174 166;-5 174 166;5 174 166;0 174 166;0 174 166" keyTimes="0;.06;.12;.18;1" dur="3s" repeatCount="indefinite"/></g>';
  if(k==='hotel'&&when==='top') return '<rect x="306" y="196" width="40" height="54" rx="7" fill="#2F7BF6"/><path d="M316 196 v-14 h20 v14" fill="none" stroke="#1E5BC6" stroke-width="4" stroke-linecap="round"/><path d="M306 214 h40" stroke="#1E5BC6" stroke-width="3"/>';
  return '' }
function z63Svg(sc,mini){ var id='z63k'+sc.id+(mini?'m':''), o='<svg viewBox="0 0 360 250" class="z63svg">'+'<clipPath id="'+id+'"><rect width="360" height="250" rx="'+(mini?0:22)+'"/></clipPath><g clip-path="url(#'+id+')">'+z63Bg(sc.bg), back='', front='';
  sc.people.forEach(function(p,i){ var g='<g class="z63p" data-i="'+i+'" transform="translate('+p.x+' '+p.y+') scale('+p.s+')"><ellipse class="z63halo" cx="0" cy="-34" rx="33" ry="35"/><g class="z63pi">'+z63Person(p.look,!p.back)+'<rect x="-34" y="-70" width="68" height="'+(p.back?118:140)+'" fill="transparent"/></g></g>'; if(p.back) back+=g; else front+=g });
  (sc.deco||[]).forEach(function(p){ var g='<g transform="translate('+p.x+' '+p.y+') scale('+p.s+')">'+z63Person(p.look,!p.back)+'</g>'; if(p.back) back+=g; else front+=g });
  var bub=''; if(!mini) sc.people.forEach(function(p,i){ var a=(sc.actions||[]).filter(function(x){ return x.k===p.act })[0]; if(!a) return; var bx=p.x+25*p.s, by=p.y-(p.look&&p.look.hat?70:57)*p.s; bx=Math.max(15,Math.min(345,bx)); by=Math.max(15,by);
    bub+='<g class="z63b" data-i="'+i+'" transform="translate('+bx.toFixed(1)+' '+by.toFixed(1)+')"><g class="z63bi"><circle r="12.5" fill="#fff" stroke="'+(sc.c||'#18203A')+'" stroke-width="1.800"/><circle cx="-9.500" cy="10.500" r="2.600" fill="#fff" stroke="'+(sc.c||'#18203A')+'" stroke-width="1.300"/><g transform="translate(-8.400 -8.400) scale(.35)" fill="none" stroke="#18203A" stroke-width="3.600" stroke-linecap="round" stroke-linejoin="round">'+(Z63IC[a.ic]||Z63IC.paper)+'</g></g></g>' });
  return o+back+z63Fg(sc.bg,'mid')+front+z63Fg(sc.bg,'top')+bub+'</g></svg>' }
var Z63IC={book:'<path d="M24 13 q-8 -5 -17 -3 v26 q9 -2 17 3 q8 -5 17 -3 V10 q-9 -2 -17 3 Z M24 13 v26"/>',pot:'<path d="M9 22 h30 v8 a10 10 0 0 1 -10 10 h-10 a10 10 0 0 1 -10 -10 Z M5 22 h38 M17 14 q-3 -4 0 -8 M25 14 q-3 -4 0 -8 M33 14 q-3 -4 0 -8"/>',pencil:'<path d="M10 38 l3 -10 l19 -19 l7 7 l-19 19 Z M28 13 l7 7 M10 38 h28"/>',tv:'<rect x="6" y="11" width="36" height="24" rx="4"/><path d="M17 41 h14 M24 35 v6 M20 20 l8 3.500 l-8 3.500 Z"/>',steth:'<path d="M12 6 v12 a8 8 0 0 0 16 0 V6 M20 26 v6 a8 8 0 0 0 16 0 v-4"/><circle cx="36" cy="24" r="4"/>',paper:'<path d="M12 6 h18 l8 8 v28 h-26 Z M30 6 v8 h8 M18 22 h14 M18 29 h14 M18 36 h8"/>',bed:'<path d="M5 36 V14 M5 28 h38 v8 M43 28 v-4 a6 6 0 0 0 -6 -6 H19 v10"/><circle cx="12" cy="22" r="3.500"/>',pill:'<rect x="6" y="16" width="36" height="16" rx="8" transform="rotate(-30 24 24)"/><path d="M19 15.500 l9 15.500"/>',board:'<rect x="6" y="8" width="36" height="24" rx="3"/><path d="M14 40 l6 -8 M34 40 l-6 -8 M13 16 h14 M13 22 h9"/>',laptop:'<rect x="10" y="10" width="28" height="20" rx="3"/><path d="M4 36 h40 l-4 -6 h-32 Z"/>',meet:'<circle cx="14" cy="14" r="5"/><circle cx="34" cy="14" r="5"/><path d="M6 30 q0 -8 8 -8 q8 0 8 8 M26 30 q0 -8 8 -8 q8 0 8 8 M8 38 h32 M24 30 v8"/>',phone:'<path d="M12 6 q-6 2 -4 10 q5 18 22 24 q8 2 10 -4 l-8 -7 l-5 4 q-8 -4 -11 -12 l4 -5 Z"/>',tray:'<path d="M6 30 h36 M10 30 q14 -24 28 0 M24 12 v-3 M18 38 h12 M24 30 v8"/>',eat:'<path d="M8 24 h32 a16 16 0 0 1 -32 0 Z M30 6 L20 24 M36 8 L24 24"/>',cup:'<path d="M10 14 h24 l-3 26 h-18 Z M34 20 h4 a4 4 0 0 1 0 10 h-5 M14 22 h16"/>',knife:'<path d="M10 40 L34 8 q6 10 -4 20 l-8 2 Z M10 40 l8 -10"/>',car:'<path d="M6 30 v-6 l6 -2 l5 -10 h14 l5 10 l6 2 v6 Z M6 30 h36"/><circle cx="14" cy="32" r="4"/><circle cx="34" cy="32" r="4"/>',up:'<path d="M10 40 h8 v-10 h8 v-10 h8 v-10 h6 M30 20 l8 -8 M38 20 v-8 h-8"/>',down:'<path d="M10 8 h8 v10 h8 v10 h8 v10 h6 M30 32 l8 8 M38 32 v8 h-8"/>',money:'<rect x="5" y="13" width="38" height="22" rx="4"/><circle cx="24" cy="24" r="6"/><path d="M11 19 v10 M37 19 v10"/>',cart:'<path d="M4 8 h6 l5 22 h22 l4 -16 H12"/><circle cx="18" cy="38" r="3"/><circle cx="34" cy="38" r="3"/>',box:'<path d="M6 16 l18 -8 l18 8 v18 l-18 8 l-18 -8 Z M6 16 l18 8 l18 -8 M24 24 v18"/>',run:'<circle cx="30" cy="9" r="4"/><path d="M14 22 l8 -6 l8 2 l4 8 l7 2 M26 18 l-4 12 l8 6 l-2 8 M22 30 l-6 6 h-8"/>',walk:'<circle cx="25" cy="8" r="4"/><path d="M25 14 v14 l6 14 M25 28 l-7 14 M17 22 l8 -6 l8 6"/>',ball:'<circle cx="24" cy="24" r="16"/><path d="M24 14 l8 6 l-3 9 h-10 l-3 -9 Z M24 8 v6 M38 18 l-6 2 M34 38 l-5 -9 M14 38 l5 -9 M10 18 l6 2"/>',bench:'<path d="M6 22 h36 M6 28 h36 M10 28 v12 M38 28 v12 M10 22 v-8 M38 22 v-8 M6 14 h36"/>',flex:'<path d="M6 24 h36 M10 16 v16 M38 16 v16 M4 20 v8 M44 20 v8"/>',key:'<circle cx="15" cy="24" r="8"/><path d="M23 24 h20 M36 24 v7 M42 24 v5"/>',bellh:'<path d="M8 34 h32 M10 34 a14 14 0 0 1 28 0 M24 20 v-5 M20 15 h8 M6 40 h36"/>',cal:'<rect x="7" y="10" width="34" height="30" rx="4"/><path d="M7 19 h34 M16 6 v8 M32 6 v8 M16 28 l5 5 l10 -10"/>',bag:'<rect x="10" y="16" width="28" height="26" rx="4"/><path d="M18 16 v-6 h12 v6 M10 26 h28"/>'};
function z63Ic(k,c){ return '<svg viewBox="0 0 48 48" fill="none" stroke="'+(c||'#18203A')+'" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round">'+(Z63IC[k]||Z63IC.paper)+'</svg>' }
function z63Sents(sc){ var out=[]; sc.people.forEach(function(p){ var a=sc.actions.filter(function(x){ return x.k===p.act })[0]; out.push({vi:'Đây là '+z63Lc(p.subj)+'.',en:'This is '+z63Lc(p.ens)+'.',p:p}); if(a) out.push({vi:p.subj+' đang '+a.k+'.',en:p.ens+' is '+a.ing+'.',p:p,a:a}) }); return out }
Z60.extra.push(function(){ if(!Z63.d) return []; return Z63.d.scenes.map(function(sc){ return {id:'S'+sc.id,t:sc.vi,en:'Scene · '+sc.en,words:sc.people.map(function(p){ return {vi:p.k,en:p.en,ex:'Đây là '+z63Lc(p.subj)+'.',exen:'This is '+z63Lc(p.ens)+'.',pic:(/^x-c-/.test((Z70.map||{})[z70Key(p.k)]||'')?z70Img(p.k):'')||z63Av(p.look)} }).concat(sc.actions.map(function(a){ return {vi:a.k,en:a.en,ex:'',exen:'',pic:z70Img(a.k)||z63Ic(a.ic,sc.c)} })),sents:z63Sents(sc).filter(function(s){ return s.vi.split(/\s+/).length>=3 }).map(function(s){ return {vi:s.vi,en:s.en} })} }) });
function z63Menu(){ z63Load(function(){ var body=zOpen(); body.classList.add('z60b'); body.appendChild(zTop('Cảnh · scenes',null,null));
  body.appendChild(h('div',{class:'stack',style:'gap:2px'},[h('h1',{text:'Who is this?'}),h('p',{class:'muted',text:'Tap the people in the picture. Hear who they are and what they are doing.'})]));
  var g=h('div',{class:'z63menu'}); Z63.d.scenes.forEach(function(sc){ var st=(S.set.s63||{})[sc.id];
    g.appendChild(h('button',{class:'z63m',onclick:function(){ z63Scene(sc.id) }},[h('div',{class:'z63th',html:z63Svg(sc,true)}),h('div',{class:'z63mt'},[h('b',{text:sc.vi}),h('span',{text:sc.en+' · '+sc.people.length+' people · '+sc.actions.length+' actions'}),st&&st.best!=null?h('em',{text:'Check '+st.best+'%'}):null])])) });
  try{ g.appendChild(z73Tile()) }catch(e){}
  body.appendChild(g); body.appendChild(h('p',{class:'z60tip',text:'Tip: tap everyone first (Khám phá · Explore), then take the check (Kiểm tra).'})) }) }
function z63Scene(id,mode){ var sc=Z63.d.scenes.filter(function(x){ return x.id===id })[0]; if(!sc){ z63Menu(); return } var body=zOpen(), tok=Z.tok; body.classList.add('z60b'); mode=mode||'see';
  function alive(){ return tok===Z.tok&&!$('#sheet').hidden }
  body.appendChild(h('div',{class:'sess-top'},[h('button',{class:'x',text:'‹ Scenes',onclick:function(){ z63Menu() }}),h('span',{class:'lbl',text:sc.vi+' · '+sc.en}),h('span',{style:'flex:1'}),h('button',{class:'x',text:'Close',onclick:closeSheet})]));
  var tabs=h('div',{class:'z62tabs'}); [['see','Khám phá','Explore'],['quiz','Kiểm tra','Check'],['say','Mẫu câu','Sentences']].forEach(function(m){ tabs.appendChild(h('button',{'aria-pressed':String(m[0]===mode),onclick:function(){ z63Scene(id,m[0]) }},[h('b',{text:m[1]}),h('small',{text:m[2]})])) }); body.appendChild(tabs);
  var pic=h('div',{class:'z63pic',html:z63Svg(sc)}), tags=[], PS=[].slice.call(pic.querySelectorAll('.z63p'));
  sc.people.forEach(function(p,i){ var t=h('span',{class:'z63tag',style:'left:'+(p.x/360*100)+'%;top:'+Math.max(9,(p.y-(p.look&&p.look.hat?86:72)*p.s)/250*100)+'%',text:p.k,hidden:true}); tags.push(t); pic.appendChild(t) });
  function mark(i,cls){ PS.forEach(function(g){ g.classList.remove('on'); g.classList.remove('ask') }); pic.classList.toggle('asking',i>=0&&cls==='ask'); [].forEach.call(pic.querySelectorAll('.z63b'),function(b){ b.classList.toggle('ask',i>=0&&+b.getAttribute('data-i')===i) }); if(i>=0){ var g=PS.filter(function(x){ return +x.getAttribute('data-i')===i })[0]; if(g){ g.classList.add(cls||'on'); void g.getBoundingClientRect() } } }
  function act(k){ return sc.actions.filter(function(x){ return x.k===k })[0] }
  function line(vi,en){ return h('button',{class:'z63ln',onclick:function(){ zSay(vi) }},[h('span',{html:PLAY_ICON}),h('div',{},[h('b',{text:vi}),h('span',{text:en})])]) }
  var stage=h('div',{class:'z60stage'});
  if(mode==='see'){ var info=h('div',{class:'z63info'},[h('p',{class:'z62hint',style:'color:var(--muted)',text:'Tap a person in the picture'})]), allOn=false;
    function pick(i){ var p=sc.people[i], a=act(p.act); mark(i); tags.forEach(function(t,k){ t.hidden=!(allOn||k===i) }); info.innerHTML='';
      info.appendChild(h('div',{class:'z63who'},[h('div',{class:'z63av',html:z63Av(p.look)}),h('div',{},[h('b',{text:p.k}),h('span',{text:p.en}),p.alt?h('small',{text:'also: '+p.alt}):null]),h('button',{class:'play','aria-label':'Hear it',html:PLAY_ICON,onclick:function(){ zSay(p.k) }})]));
      info.appendChild(line('Đây là '+z63Lc(p.subj)+'.','This is '+z63Lc(p.ens)+'.')); if(a) info.appendChild(line(p.subj+' đang '+a.k+'.',p.ens+' is '+a.ing+'.'));
      var s=S.set.s63||(S.set.s63={}), o=s[sc.id]||(s[sc.id]={}); o.seen=o.seen||{}; if(!o.seen[p.k]){ o.seen[p.k]=1; save() } zSay(p.k) }
    PS.forEach(function(g){ g.addEventListener('click',function(){ pick(+g.getAttribute('data-i')) }) });
    stage.appendChild(pic); stage.appendChild(info);
    stage.appendChild(h('button',{class:'chip',style:'align-self:flex-start','aria-pressed':'false',text:'Show every name',onclick:function(e){ allOn=!allOn; e.target.setAttribute('aria-pressed',String(allOn)); tags.forEach(function(t){ t.hidden=!allOn }) }}));
    stage.appendChild(h('h2',{class:'z59h2',text:'Hành động · actions'}));
    var ag=h('div',{class:'z63acts'}); sc.actions.forEach(function(a){ ag.appendChild(h('button',{class:'z63a',onclick:function(){ zSay(a.k) }},[h('span',{class:'ic',html:z70Img(a.k)||z63Ic(a.ic,sc.c)}),h('b',{text:a.k}),h('small',{text:a.en})])) }); stage.appendChild(ag) }
  else if(mode==='quiz'){ var n=Math.min(4,sc.people.length), A=shuffle(sc.people).slice(0,n).map(function(p){ return {t:'tap',p:p} }), B=shuffle(sc.people).slice(0,n).map(function(p){ return {t:'who',p:p} }), C=shuffle(sc.people).slice(0,n).map(function(p){ return {t:'do',p:p} }), q=A.concat(B,C), qi=0, ok=0;
    var bar=h('i',{style:'width:0%'}), ask=h('div',{class:'z63ask'}), opts=h('div',{class:'z63opts'});
    stage.appendChild(h('div',{class:'bar'},[bar])); stage.appendChild(ask); stage.appendChild(pic); stage.appendChild(opts);
    function next(){ qi++; bar.style.width=Math.round(qi/q.length*100)+'%'; setTimeout(function(){ if(alive()) show() },750) }
    function show(){ if(qi>=q.length){ fin(); return } var it=q[qi], p=it.p, miss=false, done=false, pi=sc.people.indexOf(p); tags.forEach(function(t){ t.hidden=true }); opts.innerHTML=''; ask.innerHTML=''; stage.setAttribute('data-t',it.t); stage.setAttribute('data-a',it.t==='do'?p.act:p.k);
      PS.forEach(function(g){ g.onclick=null });
      if(it.t==='tap'){ mark(-1); ask.appendChild(h('button',{class:'play','aria-label':'Hear it',html:PLAY_ICON,onclick:function(){ zSay(p.k) }})); ask.appendChild(h('div',{},[h('span',{class:'lbl',text:'Chạm vào · tap'}),h('b',{text:p.k})]));
        PS.forEach(function(g){ g.onclick=function(){ if(done) return; var i=+g.getAttribute('data-i'); if(i===pi){ done=true; mark(i); tags[i].hidden=false; if(!miss) ok++; next() } else { miss=true; g.classList.remove('no'); void g.getBoundingClientRect(); g.classList.add('no'); setTimeout(function(){ g.classList.remove('no') },450) } } }); zSay(p.k) }
      else { var Q=it.t==='who'?'Đây là ai?':(p.subj+' đang làm gì?'), list=it.t==='who'?shuffle(sc.people).map(function(x){ return {k:x.k,en:x.en,av:x.look} }):shuffle(sc.actions).map(function(x){ return {k:x.k,en:x.en,ic:x.ic} }), ans=it.t==='who'?p.k:p.act;
        if(it.t==='who') list=shuffle([list.filter(function(x){ return x.k===ans })[0]].concat(list.filter(function(x){ return x.k!==ans }).slice(0,3)));
        mark(pi,'ask'); ask.appendChild(h('button',{class:'play','aria-label':'Hear it',html:PLAY_ICON,onclick:function(){ zSay(Q) }})); ask.appendChild(h('div',{},[h('span',{class:'lbl',text:it.t==='who'?'Who is this? Look at the person in the light.':('What is '+z63Lc(p.ens)+' doing? Look at the bubble.')}),h('b',{text:Q})]));
        opts.classList.add('z68w'); list.forEach(function(o){ var b=h('button',{class:'z63o z68o'},[h('b',{text:o.k})]); b.setAttribute('data-k',o.k);
          b.onclick=function(){ if(done) return; if(o.k===ans){ done=true; b.classList.add('ok'); if(it.t==='who'&&tags[pi]) tags[pi].hidden=false; if(!miss) ok++; zSay(it.t==='who'?('Đây là '+z63Lc(p.subj)+'.'):(p.subj+' đang '+ans+'.')); next() } else { miss=true; z60Shake(b) } }; opts.appendChild(b) }); zSay(Q) } }
    function fin(){ var pct=Math.round(ok/q.length*100), s=S.set.s63||(S.set.s63={}), o=s[sc.id]||(s[sc.id]={}); o.n=(o.n||0)+1; if(!(o.best>=pct)) o.best=pct; save(); stage.innerHTML=''; var stars=pct>=90?3:(pct>=65?2:1), sv=''; for(var i=0;i<3;i++) sv+='<svg viewBox="0 0 48 48" class="'+(i<stars?'on':'')+'" style="animation-delay:'+(i*.15)+'s"><path d="M24 4 l6 13 l14 2 l-10 10 l2.500 14 L24 36.500 L11.500 43 L14 29 L4 19 l14 -2 Z"/></svg>';
      stage.appendChild(h('div',{class:'z60end'},[h('div',{class:'z60stars',html:sv}),h('div',{class:'z60big',text:ok+' / '+q.length}),h('p',{class:'muted',text:pct>=90?'Giỏi lắm! You know this scene.':'Explore the picture once more, then check again.'})]));
      if(stars===3) stage.appendChild(z60Conf()); stage.appendChild(h('button',{class:'btn primary wide',text:'Làm lại · again',onclick:function(){ z63Scene(id,'quiz') }})); stage.appendChild(h('button',{class:'btn wide',text:'Mẫu câu · the sentences',onclick:function(){ z63Scene(id,'say') }})); stage.appendChild(h('button',{class:'btn wide',text:'All scenes',onclick:function(){ z63Menu() }})) }
    show() }
  else { stage.appendChild(h('div',{class:'z63pat'},[h('span',{class:'lbl',text:'Mẫu câu · the two patterns'}),h('div',{class:'z63pr'},[h('b',{text:'Đây là ai?'}),h('i',{text:'→'}),h('b',{text:'Đây là + người.'})]),h('div',{class:'z63pr'},[h('b',{text:'… đang làm gì?'}),h('i',{text:'→'}),h('b',{text:'… đang + việc.'})]),h('p',{class:'small muted',text:'Who is this? → This is … · What is … doing? → … is …ing.'})]));
    stage.appendChild(h('h2',{class:'z59h2',text:'Hội thoại · dialogue'})); var dl=h('div',{class:'z63dl'}); (sc.dlg||[]).forEach(function(d,i){ dl.appendChild(h('button',{class:'z63d '+(i%2?'b':'a'),onclick:function(){ zSay(d[0]) }},[h('b',{text:(i%2?'B: ':'A: ')+d[0]}),h('span',{text:d[1]})])) }); stage.appendChild(dl);
    stage.appendChild(h('h2',{class:'z59h2',text:'Mọi người · everyone'})); z63Sents(sc).forEach(function(s){ stage.appendChild(line(s.vi,s.en)) });
    stage.appendChild(h('button',{class:'btn primary wide',text:'Chơi với các từ này · games with these words',onclick:function(){ z60Menu('S'+sc.id) }}));
    stage.appendChild(h('button',{class:'btn wide',text:'Mẫu câu · build your own sentences',onclick:function(){ z64Build() }})) }
  body.appendChild(stage) }
Z59.act.scn=function(){ z63Menu() };

/* ===== 64 · Mẫu câu: build sentences from a structure. Stage 1 = three structures (Đây là ai? · Đây là đâu? · … đang làm gì?).
   Tap a slot, pick a word, hear the whole sentence; flip it into the question or add "phải không?". The words come from the scenes.
   Later stages (listed, not open yet) follow Thầy Tâm's "Structure 1" sheet. Sentences made: S.set.b64 = {n, seen:{sentence:1}}. ===== */
var Z64PL={'bệnh viện':'<path d="M10 40 V14 h28 v26 M4 40 h40 M24 19 v10 M19 24 h10 M20 40 v-6 h8 v6"/>','trường học':'<path d="M6 40 V20 l18 -10 l18 10 v20 M4 40 h40 M20 40 v-10 h8 v10 M24 10 V4 h7 v4 h-7"/>','nhà hàng':'<path d="M14 6 v14 a4 4 0 0 0 8 0 V6 M18 6 v36 M32 6 q-6 6 -6 16 h6 Z M32 6 v36"/>','quán cà phê':'<path d="M8 18 h24 v12 a10 10 0 0 1 -10 10 h-4 a10 10 0 0 1 -10 -10 Z M32 22 h4 a5 5 0 0 1 0 10 h-4 M15 12 q-2 -3 0 -6 M23 12 q-2 -3 0 -6"/>','siêu thị':'<path d="M4 8 h6 l5 22 h22 l4 -16 H12"/><circle cx="18" cy="38" r="3"/><circle cx="34" cy="38" r="3"/>','khách sạn':'<path d="M8 42 V8 h22 v34 M30 20 h10 v22 M4 42 h40 M14 15 h4 M22 15 h4 M14 23 h4 M22 23 h4 M17 42 v-8 h6 v8"/>','sân bay':'<path d="M4 28 l40 -12 l-6 10 l-12 4 l-6 12 l-4 -1 l2 -9 l-8 2 l-3 4 l-3 -1 l2 -6 Z"/>','công ty':'<path d="M10 42 V6 h20 v36 M30 18 h8 v24 M4 42 h40 M16 13 h8 M16 20 h8 M16 27 h8 M16 34 h8"/>','công viên':'<path d="M16 42 V30 M16 30 a10 10 0 1 1 0.100 0 M34 42 V34 M34 34 a7 7 0 1 1 0.100 0 M4 42 h40"/>','ngân hàng':'<path d="M6 18 L24 6 L42 18 Z M10 18 v18 M19 18 v18 M29 18 v18 M38 18 v18 M4 40 h40 M6 36 h36"/>','bưu điện':'<rect x="6" y="12" width="36" height="26" rx="3"/><path d="M6 14 l18 14 l18 -14"/>','nhà thuốc':'<rect x="8" y="8" width="32" height="32" rx="8"/><path d="M24 15 v18 M15 24 h18"/>','nhà':'<path d="M6 22 L24 8 L42 22 M10 20 V42 H38 V20 M20 42 V30 h8 v12"/>'};
Z64PL['nhà ga']='<path d="M10 34 V12 a6 6 0 0 1 6 -6 h16 a6 6 0 0 1 6 6 v22 Z M10 22 h28 M16 34 l-4 8 M32 34 l4 8 M17 28 h2 M29 28 h2"/>'; Z64PL['bảo tàng']='<path d="M6 18 L24 6 L42 18 Z M10 18 v18 M19 18 v18 M29 18 v18 M38 18 v18 M4 40 h40 M6 36 h36"/>'; Z64PL['tiệm cắt tóc']='<circle cx="12" cy="34" r="6"/><circle cx="36" cy="34" r="6"/><path d="M16 30 L38 6 M32 30 L10 6"/>';
var Z64FL={'Việt Nam':'<rect width="48" height="32" fill="#DA251D"/><path d="M24 7 l2.700 8.200 h8.600 l-7 5.100 l2.700 8.200 l-7 -5.100 l-7 5.100 l2.700 -8.200 l-7 -5.100 h8.600 Z" fill="#FFDE00"/>','Mỹ':'<rect width="48" height="32" fill="#fff"/><path d="M0 2.300 h48 M0 7 h48 M0 11.600 h48 M0 16.200 h48 M0 20.800 h48 M0 25.400 h48 M0 30 h48" stroke="#B22234" stroke-width="2.500"/><rect width="21" height="17.500" fill="#3C3B6E"/>','Trung Quốc':'<rect width="48" height="32" fill="#DE2910"/><path d="M9 4 l1.700 5 h5.300 l-4.300 3.100 l1.700 5 l-4.400 -3.100 l-4.300 3.100 l1.600 -5 l-4.300 -3.100 h5.300 Z" fill="#FFDE00"/><g fill="#FFDE00"><circle cx="19" cy="4" r="1.300"/><circle cx="22" cy="8" r="1.300"/><circle cx="22" cy="13" r="1.300"/><circle cx="19" cy="17" r="1.300"/></g>','Hàn Quốc':'<rect width="48" height="32" fill="#fff"/><path d="M16 16 a8 8 0 0 1 16 0 a4 4 0 0 1 -8 0 a4 4 0 0 0 -8 0 Z" fill="#CD2E3A"/><path d="M32 16 a8 8 0 0 1 -16 0 a4 4 0 0 1 8 0 a4 4 0 0 0 8 0 Z" fill="#0047A0"/><g stroke="#000" stroke-width="1.600"><path d="M6 8 l6 -4 M7.500 10 l6 -4 M34.500 6 l6 4 M36 4 l6 4 M6 24 l6 4 M7.500 22 l6 4 M34.500 26 l6 -4 M36 28 l6 -4"/></g>','Nhật Bản':'<rect width="48" height="32" fill="#fff"/><circle cx="24" cy="16" r="9" fill="#BC002D"/>','Anh':'<rect width="48" height="32" fill="#012169"/><path d="M0 0 L48 32 M48 0 L0 32" stroke="#fff" stroke-width="6"/><path d="M0 0 L48 32 M48 0 L0 32" stroke="#C8102E" stroke-width="2.500"/><path d="M24 0 v32 M0 16 h48" stroke="#fff" stroke-width="10"/><path d="M24 0 v32 M0 16 h48" stroke="#C8102E" stroke-width="5.500"/>','Pháp':'<rect width="16" height="32" fill="#0055A4"/><rect x="16" width="16" height="32" fill="#fff"/><rect x="32" width="16" height="32" fill="#EF4135"/>','Đức':'<rect width="48" height="10.700" fill="#000"/><rect y="10.700" width="48" height="10.700" fill="#DD0000"/><rect y="21.300" width="48" height="10.700" fill="#FFCE00"/>'};
function z64Flag(k){ return '<svg viewBox="0 0 48 32" style="border-radius:6px;box-shadow:0 0 0 1.500px #DCE3EE"><clipPath id="z64f"><rect width="48" height="32" rx="4"/></clipPath><g clip-path="url(#z64f)">'+(Z64FL[k]||'')+'</g></svg>' }
function z64Art(k){ var p=z70Img(k); if(p) return p; var a=''; try{ a=Z12.art[String(k).normalize('NFC')]||'' }catch(e){} return '<svg viewBox="0 0 160 160" style="background:#FFF7E8;border-radius:22%">'+a+'</svg>' }
function z64Data(){ var D=Z63.d, BD=D.build||{}, people=[], acts=[], sA={}, sP={};
  D.scenes.forEach(function(sc){ sc.people.forEach(function(p){ if(sP[p.subj]) return; sP[p.subj]=1; people.push({k:p.k,en:p.en,who:z63Lc(p.subj),whoEn:z63Lc(p.ens),subj:p.subj,subjEn:p.ens,look:p.look,act:p.act}) }); sc.actions.forEach(function(a){ if(!sA[a.k]){ sA[a.k]=1; acts.push({k:a.k,en:a.en,ing:a.ing,ic:a.ic}) } }) });
  var T=function(k,en,cl){ return {k:k,en:en,cl:cl||'cái',art:k} };
  return {people:people,acts:acts,places:D.places.map(function(p){ return {k:p[0],en:p[1],pl:p[0]} }),
    things:(BD.things||[]).map(function(x){ return T(x[0],x[1],x[2]) }),
    animals:(BD.animals||[]).map(function(x){ return {k:x[0],en:x[1],art:'con '+x[0]} }),
    rides:(BD.rides||[]).map(function(x){ return {k:x[0],en:x[1],art:x[0]} }),
    pron:[['Anh','You (a man)','are',0],['Chị','You (a woman)','are',0],['Em','You (younger)','are',0],['Họ','They','are',1],['Anh ấy','He','is',0],['Cô ấy','She','is',0]].map(function(x){ return {k:x[0],en:x[1],be:x[2],pl:x[3],txt:x[0]} }),
    jobs:[['sinh viên','a student','students',{hair:'short',shirt:'#FFC83D'}],['bác sĩ','a doctor','doctors',{hair:'short',glasses:1,shirt:'#8FD3C8',coat:1}],['giáo viên','a teacher','teachers',{hair:'long',shirt:'#F0527A'}],['đầu bếp','a chef','chefs',{hair:'short',shirt:'#FFFFFF',hat:'chef'}],['tài xế','a driver','drivers',{hair:'short',shirt:'#2F7BF6',hat:'cap',hatc:'#2B3A67'}],['nhân viên','a staff member','staff',{hair:'pony',shirt:'#E2434B',hat:'cap',hatc:'#E2434B'}],['giám đốc','a director','directors',{hair:'short2',glasses:1,shirt:'#2B3A67',tie:'#E2434B'}],['lễ tân','a receptionist','receptionists',{hair:'pony',shirt:'#2B3A67',tie:'#FFC83D'}]].map(function(x){ return {k:x[0],a:x[1],pls:x[2],en:x[1].replace(/^an? /,''),look:x[3]} }),
    lands:(BD.lands||[]).map(function(x){ return {k:x[0],en:x[1],flag:x[0]} }),
    goes:(BD.goes||[]).map(function(x){ return {k:x[0],en:x[1],pl:x[0],why:x[2],whyEn:x[3]} }) } }
var Z64F3=[['a','Trả lời','Answer'],['q','Câu hỏi','Question'],['p','… phải không?','…, right?']];
function z64Structs(D){ function E(vi,en,f){ return f==='p'?[vi+', phải không?',en+', right?']:[vi+'.',en+'.'] }
  var why=D.goes.map(function(g){ return {k:g.why,en:g.whyEn,pl:g.k} });
  return [
  {id:'ai',stage:1,t:'Đây là ai?',en:'Who is this?',c:'#12A26E',slots:['who'],forms:Z64F3,opts:{who:D.people},lab:{who:['Chọn người','pick a person']},txt:function(k,o){ return o.who },pic:function(v){ return z63Av(v.who.look) },
    mk:function(v,f){ return f==='q'?{p:['Đây là ai?'],en:'Who is this?'}:{p:['Đây là ',{s:'who'},f==='p'?', phải không?':'.'],en:E('','This is '+v.who.whoEn,f)[1]} }},
  {id:'dau',stage:1,t:'Đây là đâu?',en:'Where is this?',c:'#2F7BF6',slots:['place'],forms:Z64F3,opts:{place:D.places},lab:{place:['Chọn nơi','pick a place']},txt:function(k,o){ return o.k },pic:function(v){ return {pl:v.place.k} },
    mk:function(v,f){ return f==='q'?{p:['Đây là đâu?'],en:'Where is this?'}:{p:['Đây là ',{s:'place'},f==='p'?', phải không?':'.'],en:E('','This is the '+v.place.en,f)[1]} }},
  {id:'lam',stage:1,t:'… đang làm gì?',en:'What is … doing?',c:'#7C5CFC',slots:['subj','act'],forms:Z64F3,opts:{subj:D.people,act:D.acts},lab:{subj:['Chọn người','pick a person'],act:['Chọn việc','pick an action']},txt:function(k,o){ return k==='subj'?o.subj:o.k },pic:function(v){ return z63Av(v.subj.look) },link:function(v,k,o){ if(k==='subj'){ var a=D.acts.filter(function(a){ return a.k===o.act })[0]; if(a) v.act=a } },
    mk:function(v,f){ return f==='q'?{p:[{s:'subj'},' đang làm gì?'],en:'What is '+z63Lc(v.subj.subjEn)+' doing?'}:{p:[{s:'subj'},' đang ',{s:'act'},f==='p'?', phải không?':'.'],en:E('',v.subj.subjEn+' is '+v.act.ing,f)[1]} }},
  {id:'cai',stage:2,t:'Đó là cái gì?',en:'What is that?',c:'#FF8A1F',slots:['thing'],forms:Z64F3,opts:{thing:D.things},lab:{thing:['Chọn đồ vật','pick a thing']},txt:function(k,o){ return o.cl+' '+o.k },pic:function(v){ return z64Art(v.thing.art) },
    mk:function(v,f){ return f==='q'?{p:['Đó là cái gì?'],en:'What is that?'}:{p:['Đó là ',{s:'thing'},f==='p'?', phải không?':'.'],en:E('','That is '+v.thing.en,f)[1]} }},
  {id:'con',stage:2,t:'Kia là con gì?',en:'What animal is that?',c:'#12A26E',slots:['animal'],forms:Z64F3,opts:{animal:D.animals},lab:{animal:['Chọn con vật','pick an animal']},txt:function(k,o){ return 'con '+o.k },pic:function(v){ return z64Art(v.animal.art) },
    mk:function(v,f){ return f==='q'?{p:['Kia là con gì?'],en:'What animal is that over there?'}:{p:['Kia là ',{s:'animal'},f==='p'?', phải không?':'.'],en:E('','That over there is '+v.animal.en,f)[1]} }},
  {id:'xe',stage:2,t:'Đây là phương tiện gì?',en:'What kind of transport is this?',c:'#2F7BF6',slots:['ride'],forms:Z64F3,opts:{ride:D.rides},lab:{ride:['Chọn phương tiện','pick a way to travel']},txt:function(k,o){ return o.k },pic:function(v){ return z64Art(v.ride.art) },
    mk:function(v,f){ return f==='q'?{p:['Đây là phương tiện gì?'],en:'What kind of transport is this?'}:{p:['Đây là ',{s:'ride'},f==='p'?', phải không?':'.'],en:E('','This is '+v.ride.en,f)[1]} }},
  {id:'nghe',stage:3,t:'… phải không?',en:'…, right? (jobs)',c:'#F0527A',slots:['pron','job'],forms:[['a','Câu nói','Statement'],['p','… phải không?','…, right?'],['n','Không phải','No, not'],['y','Dạ phải','Yes']],opts:{pron:D.pron,job:D.jobs},lab:{pron:['Chọn người','pick who'],job:['Chọn nghề','pick a job']},txt:function(k,o){ return o.k },pic:function(v){ return z63Av(v.job.look) },
    mk:function(v,f){ var j=v.pron.pl?v.job.pls:v.job.a, S=v.pron.en.replace(/ \(.*\)/,''), be=v.pron.be; if(f==='p') return {p:[{s:'pron'},' là ',{s:'job'},', phải không?'],en:S+' '+be+' '+j+', right?'}; if(f==='n') return {p:['Không phải. ',{s:'pron'},' không phải là ',{s:'job'},'.'],en:'No. '+S+' '+be+' not '+j+'.'}; if(f==='y') return {p:['Dạ phải. ',{s:'pron'},' là ',{s:'job'},'.'],en:'Yes. '+S+' '+be+' '+j+'.'}; return {p:[{s:'pron'},' là ',{s:'job'},'.'],en:S+' '+be+' '+j+'.'} }},
  {id:'nuoc',stage:3,t:'Anh là người nước nào?',en:'Which country are you from?',c:'#0FA8A1',slots:['land'],forms:Z64F3,opts:{land:D.lands},lab:{land:['Chọn nước','pick a country']},txt:function(k,o){ return o.k },pic:function(v){ return {flag:v.land.k} },
    mk:function(v,f){ return f==='q'?{p:['Anh là người nước nào?'],en:'Which country are you from?'}:(f==='p'?{p:['Anh là người ',{s:'land'},', phải không?'],en:'You are '+v.land.en+', right?'}:{p:['Tôi là người ',{s:'land'},'.'],en:'I am '+v.land.en+'.'}) }},
  {id:'de',stage:3,t:'Em đến … để làm gì?',en:'What do you go there for?',c:'#7C5CFC',slots:['go','why'],forms:[['a','Trả lời','Answer'],['q','Câu hỏi','Question']],opts:{go:D.goes,why:why},lab:{go:['Chọn nơi','pick a place'],why:['Chọn việc','pick what you do there']},txt:function(k,o){ return o.k },pic:function(v){ return {pl:v.go.k} },link:function(v,k,o){ if(k==='go'){ var w=why.filter(function(w){ return w.k===o.why })[0]; if(w) v.why=w } },
    mk:function(v,f){ return f==='q'?{p:['Em đến ',{s:'go'},' để làm gì?'],en:'What do you go to '+v.go.en+' for?'}:{p:['Em đến ',{s:'go'},' để ',{s:'why'},'.'],en:'I go to '+v.go.en+' to '+v.why.en+'.'} }} ] }
function z64Open(st,B){ if(st<=1) return true; try{ if(z58All()) return true }catch(e){} return (B.open||1)>=st||((B.st||{})[st-1]||0)>=10 }
function z64Build(si,stage){ z63Load(function(){ var body=zOpen(); body.classList.add('z60b'); var D=z64Data(), ALL=z64Structs(D), B=S.set.b64||(S.set.b64={n:0,seen:{}}); B.st=B.st||{}; B.seen=B.seen||{};
  if(stage==null) stage=B.cur||1; if(!z64Open(stage,B)) stage=1; var ST=ALL.filter(function(x){ return x.stage===stage }); si=Math.min(si||0,ST.length-1); var X=ST[si], val={}, form=X.forms[0][0], active=X.slots[0];
  X.slots.forEach(function(k){ val[k]=X.opts[k][0] }); if(X.link) X.slots.forEach(function(k){ X.link(val,k,val[k]) }); if(B.cur!==stage){ B.cur=stage; save() }
  body.appendChild(zTop('Mẫu câu · build sentences',null,null));
  var road=h('div',{class:'z64stages'}), note=h('div',{class:'z64note',hidden:true}); [1,2,3,4,5].forEach(function(n){ var built=n<=5, open=built&&z64Open(n,B), cnt=(B.st[n]||0);
    road.appendChild(h('button',{class:(n===stage?'on ':'')+(open?'':'lock'),onclick:function(){ if(!built){ note.hidden=false; note.innerHTML=''; note.appendChild(h('span',{text:'Stage '+n+' is not built yet.'})); return } if(z64Open(n,B)){ z64Build(0,n); return } note.hidden=false; note.innerHTML=''; note.appendChild(h('span',{text:'Stage '+n+' opens after 10 sentences in stage '+(n-1)+'.'})); note.appendChild(h('button',{class:'chip',text:'Open it now',onclick:function(){ B.open=n; save(); z64Build(0,n) }})) }},[h('b',{text:String(n)}),h('small',{text:built?(open?(cnt+' made'):'10 to open'):'soon'})])) });
  body.appendChild(h('div',{class:'z64road'},[h('b',{text:'Chặng '+stage+' / 5'}),h('span',{text:['','Who, where, doing what','Things, animals, transport','Jobs, countries, why you go','Time, dates, days','Prices, food, age'][stage]||''}),h('em',{text:(B.n||0)+' sentences made'})])); body.appendChild(road); body.appendChild(note);
  var tabs=h('div',{class:'z64st'}); ST.forEach(function(s,i){ tabs.appendChild(h('button',{'aria-pressed':String(i===si),style:'--c:'+s.c,onclick:function(){ z64Build(i,stage) }},[h('b',{text:s.t}),h('small',{text:s.en})])) }); body.appendChild(tabs);
  var card=h('div',{class:'z64card',style:'--c:'+X.c}), forms=h('div',{class:'z64forms n'+X.forms.length}), grid=h('div',{class:'z64grid'}), gl=h('span',{class:'lbl'});
  function made(){ var m=X.mk(val,form), vi=m.p.map(function(x){ return typeof x==='string'?x:X.txt(x.s,val[x.s]) }).join(''); return {m:m,vi:vi,en:m.en} }
  function say(){ var t=made(); if(!B.seen[t.vi]){ B.seen[t.vi]=1; B.n=(B.n||0)+1; B.st[stage]=(B.st[stage]||0)+1; save(); var em=body.querySelector('.z64road em'); if(em) em.textContent=B.n+' sentences made'; var sb=road.children[stage-1]; if(sb) sb.querySelector('small').textContent=B.st[stage]+' made'; var nb=road.children[stage]; if(nb&&stage<5&&z64Open(stage+1,B)&&nb.classList.contains('lock')){ nb.classList.remove('lock'); nb.classList.add('new'); nb.querySelector('small').textContent='open!' } } zSay(t.vi) }
  function draw(){ var t=made(), s=h('div',{class:'z64s'}), pic=h('div',{class:'z64pic'}), pv=X.pic(val), has={};
    if(typeof pv==='string') pic.innerHTML=pv; else if(pv.pl&&z70Img(pv.pl)){ pic.classList.add('p3'); pic.innerHTML=z70Img(pv.pl) } else if(pv.pl){ pic.classList.add('pl'); pic.innerHTML='<svg viewBox="0 0 48 48" fill="none" stroke="#fff" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round">'+(Z64PL[pv.pl]||Z64PL['nhà'])+'</svg>' } else if(pv.flag){ pic.classList.add('fl'); pic.innerHTML=z64Flag(pv.flag) }
    t.m.p.forEach(function(x){ if(typeof x==='string') s.appendChild(h('span',{text:x})); else { has[x.s]=1; s.appendChild(h('button',{class:'z64slot'+(x.s===active?' on':''),text:X.txt(x.s,val[x.s]),onclick:function(){ active=x.s; draw() }})) } });
    card.innerHTML=''; card.appendChild(pic); card.appendChild(s); card.appendChild(h('p',{class:'z64en',text:t.en})); card.appendChild(h('button',{class:'z64play',html:PLAY_ICON+'<span>Nghe · hear it, then say it</span>',onclick:say})); try{ card.appendChild(z74SaveBtn(t.vi,t.en,'','','+ Save this sentence')) }catch(e){}
    [].forEach.call(forms.children,function(b,i){ b.setAttribute('aria-pressed',String(X.forms[i][0]===form)) });
    grid.innerHTML=''; if(!has[active]){ var first=X.slots.filter(function(k){ return has[k] })[0]; if(first){ active=first; draw(); return } gl.textContent=''; grid.appendChild(h('p',{class:'z60tip',text:'This is the question. Tap “'+X.forms[0][2]+'” to answer it with a new word.'})); return }
    gl.textContent=X.lab[active][0]+' · '+X.lab[active][1];
    X.opts[active].forEach(function(o){ var on=(val[active]===o), ic=o.look?h('span',{class:'z63av sm',html:z63Av(o.look)}):(o.ic?h('span',{class:'ic'+(z70Img(o.k)?' art':''),html:z70Img(o.k)||z63Ic(o.ic,X.c)}):(o.pl?h('span',{class:'ic'+(z70Img(o.pl)?' art':''),html:z70Img(o.pl)||('<svg viewBox="0 0 48 48" fill="none" stroke="'+X.c+'" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round">'+(Z64PL[o.pl]||Z64PL['nhà'])+'</svg>')}):(o.art?h('span',{class:'ic art',html:z64Art(o.art)}):(o.flag?h('span',{class:'ic fl',html:z64Flag(o.flag)}):null))));
      grid.appendChild(h('button',{class:'z64o'+(on?' on':''),onclick:function(){ val[active]=o; if(X.link) X.link(val,active,o); draw(); say() }},[ic,h('b',{text:X.txt(active,o)}),h('small',{text:o.en})])) }) }
  X.forms.forEach(function(f){ forms.appendChild(h('button',{onclick:function(){ form=f[0]; draw(); say() }},[h('b',{text:f[1]}),h('small',{text:f[2]})])) });
  body.appendChild(card); body.appendChild(forms); body.appendChild(gl); body.appendChild(grid); try{ body.appendChild(z74Own('Builder: '+X.t,'Use this pattern to say something true about you. Say it out loud too. Thầy Tâm will see it.')) }catch(e){}
  body.appendChild(h('p',{class:'z60tip',text:'15 patterns in 5 stages. Change one word at a time and say each new sentence out loud.'}));
  draw() }) }
Z59.act.bld=function(){ z64Build() };
z63Load(function(){});
/* the Cảnh tile on Home shows two of the people instead of a line icon */
try{ Z59IC.scn='<svg viewBox="-62 -66 124 84">'+'<g transform="translate(-28 0)">'+z63Person({hair:'grey',glasses:1,shirt:'#FFFFFF'},false)+'</g><g transform="translate(28 4) scale(.92)">'+z63Person({hair:'long',shirt:'#FFD23F'},false)+'</g></svg>' }catch(e){}

/* ===== 68 · (1) stories: "Ẩn chữ · hide text" for listening; (2) scenes: every person has a bubble that shows what they are doing, the
   person being asked about stands in the light, and the answer buttons are words only; (3) games with a scene's words use that
   scene's own faces and action signs; (4) Home: all six tiles have a drawing in the same cartoon style. ===== */
var Z68={blind:false};
function z68P(L,x,y,sc){ return '<g transform="translate('+x+' '+y+')'+(sc?' scale('+sc+')':'')+'">'+z63Person(L,false)+'</g>' }
var Z68ART={};
try{ var W='#FFFFFF', Y='#FFD23F';
  Z68ART.snd='<svg viewBox="-62 -66 124 84">'+z68P({hair:'short2',shirt:W},-30,0)+'<path d="M14 -62 h38 a9 9 0 0 1 9 9 v22 a9 9 0 0 1 -9 9 h-22 l-13 11 l3 -11 h-6 a9 9 0 0 1 -9 -9 v-22 a9 9 0 0 1 9 -9 Z" fill="#fff"/><text x="33" y="-28.500" text-anchor="middle" font-family="Nunito,Arial,sans-serif" font-weight="900" font-size="29" fill="#2F7BF6">Â</text></svg>';
  Z68ART.scn='<svg viewBox="-62 -66 124 84">'+z68P({hair:'grey',glasses:1,shirt:W},-28,0)+z68P({hair:'long',shirt:Y},28,4,.92)+'</svg>';
  Z68ART.bld='<svg viewBox="-62 -66 124 84">'+z68P({hair:'pony',shirt:Y},-30,0)+'<rect x="17" y="-58" width="30" height="21" rx="6" fill="#fff"/><rect x="2" y="-32" width="28" height="21" rx="6" fill="#FFD23F"/><rect x="34" y="-32" width="28" height="21" rx="6" fill="#FFB3C7"/><path d="M25 -47.500 h14 M9 -21.500 h14 M41 -21.500 h14" stroke="rgba(24,32,58,.4)" stroke-width="3.400" stroke-linecap="round"/></svg>';
  Z68ART.gam='<svg viewBox="-62 -66 124 84">'+z68P({hair:'kid',shirt:W},-30,2,.96)+'<path d="M24 4 l6 13 l14 2 l-10 10 l2.500 14 L24 36.500 L11.500 43 L14 29 L4 19 l14 -2 Z" transform="translate(4 -66) scale(1.05)" fill="#FFE066"/><rect x="26" y="-14" width="30" height="24" rx="7" fill="#fff"/><path d="M34 -2 l5 5 l10 -11" fill="none" stroke="#12A26E" stroke-width="4.200" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  Z68ART.sto='<svg viewBox="-62 -66 124 84">'+z68P({hair:'bun',glasses:1,shirt:W},-30,0)+'<path d="M31 -44 q-11 -8 -27 -4 v36 q16 -4 27 4 q11 -8 27 -4 v-36 q-16 -4 -27 4 Z" fill="#fff"/><path d="M31 -44 v40" stroke="#F0527A" stroke-width="2.400"/><path d="M10 -34 h14 M10 -26 h14 M10 -18 h14 M38 -34 h14 M38 -26 h14 M38 -18 h14" stroke="#F7A8BC" stroke-width="3.200" stroke-linecap="round"/></svg>';
  Z68ART.lis='<svg viewBox="-62 -66 124 84"><g transform="translate(-30 0)">'+z63Person({hair:'short',shirt:Y},false)+'<path d="M-24 -32 Q-26 -67 0 -66 Q26 -67 24 -32" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/><rect x="-30" y="-43" width="10" height="20" rx="5" fill="#fff"/><rect x="20" y="-43" width="10" height="20" rx="5" fill="#fff"/></g><path d="M22 -20 v-28 l24 -7 v28" fill="none" stroke="#fff" stroke-width="4.400" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="15.500" cy="-19" rx="7.500" ry="5.800" fill="#fff"/><ellipse cx="39.500" cy="-26" rx="7.500" ry="5.800" fill="#fff"/></svg>';
}catch(e){}
var z59Hub68=z59Hub; z59Hub=function(){ z59Hub68(); try{ Object.keys(Z68ART).forEach(function(k){ var ic=document.querySelector('#z-hub .z59-'+k+' .ic'); if(ic){ ic.innerHTML=Z68ART[k]; ic.classList.add('art') } }) }catch(e){} };


/* ===== 70 · Pictures, one level up: every word picture now comes from a professional illustration set (Microsoft Fluent Emoji, 3D style,
   MIT licence; img/p/*.webp, word → file in data/pics.json, built by src/art/pics.py from src/art/pics_map.txt). People words are drawn as
   our own cartoon people (Z70L → z63Av) so they match the scenes. z12Pic is wrapped, so cards, units, games, sounds, scenes and the builder
   all change at once; a word that is in neither list keeps its older drawing (Z12.art) or shows none. ===== */
var Z70={map:null};
var Z70L=(function(){ var A={hair:'short',shirt:'#2F7BF6'}, C={hair:'pony',shirt:'#7C5CFC'}, E={hair:'kid',shirt:'#FFC83D'}, O={hair:'grey',glasses:1,must:1,shirt:'#7A8CA8'}, B={hair:'bun',glasses:1,shirt:'#C9809A'}, M={hair:'long',shirt:'#F0527A'}, F={hair:'short2',shirt:'#12A26E'}, T={hair:'short2',glasses:1,shirt:'#27336B',tie:'#E2434B'}, G={hair:'pony',glasses:1,shirt:'#0FA8A1'}, S={hair:'short',shirt:'#FFC83D'}, D={hair:'short',glasses:1,shirt:'#8FD3C8',coat:1};
  return {'anh':A,'chị':C,'em':E,'ông':O,'bà':B,'mẹ':M,'má':M,'ba':F,'bố':F,'cha':F,'thầy':T,'cô':G,'giáo viên':G,'chú':{hair:'short',shirt:'#FF8A1F'},'bác':{hair:'grey',shirt:'#12A26E'},'cháu':{hair:'kid',shirt:'#F0527A'},'bé':E,'trẻ':E,'già':O,
    'vợ':{hair:'long',shirt:'#F7A8C0'},'chồng':{hair:'short',shirt:'#2B3A67',tie:'#C9D4E6'},'con trai':{hair:'kid',shirt:'#2F7BF6'},'con gái':{hair:'pony',shirt:'#F0527A'},'đàn ông':F,'phụ nữ':M,'bạn gái':{hair:'long',shirt:'#F0527A'},'người':{hair:'short2',shirt:'#0FA8A1'},
    'người lớn':{hair:'long',shirt:'#F0527A',hat:'sun'},'sếp':{hair:'short2',glasses:1,shirt:'#2B3A67',tie:'#E2434B'},'giám đốc':{hair:'short2',glasses:1,shirt:'#2B3A67',tie:'#E2434B'},'nhân viên':{hair:'pony',shirt:'#E2434B',hat:'cap',hatc:'#E2434B',apron:1},
    'học sinh':S,'sinh viên':S,'học viên':{hair:'pony',shirt:'#12A26E'},'bác sĩ':D,'đầu bếp':{hair:'short',shirt:'#FFFFFF',hat:'chef'},'lễ tân':{hair:'pony',shirt:'#2B3A67',tie:'#FFC83D'},'tài xế':{hair:'short',shirt:'#2F7BF6',hat:'cap',hatc:'#2B3A67'},
    'khách':{hair:'short2',shirt:'#F0527A'},'khách hàng':{hair:'long',shirt:'#0FA8A1'},'hành khách':{hair:'long',shirt:'#F0527A'},'bệnh nhân':{hair:'short2',shirt:'#BFD9FF'},'đồng nghiệp':{hair:'long',shirt:'#12A26E'}} })();
function z70Key(vi){ return String(vi||'').toLowerCase().normalize('NFC') }
/* v114: a painted picture (x-c-…) wins over the code-drawn figure of that person */
function z70Ppl(k){ return Z70L[k]&&!(Z70.map&&String(Z70.map[k]||'').indexOf('x-c-')===0)?Z70L[k]:null }
function z70Has(vi){ var k=z70Key(vi); return !!(Z70L[k]||(Z70.map&&Z70.map[k])||z70Card(k)) }
/* v114: a painting fills its box; a single object (a key, a bus) stands on a soft painted backdrop: zb-t table, zb-r room, zb-p park, zb-h hill, zb-s sky, zb-w water, zb-d street, zb-n plain */
function z70Slug(f){ return f?'<img class="z70i'+(f.indexOf('x-')===0?'':' zb zb-'+((Z70.bg||{})[f]||'t'))+'" src="img/p/'+f+'.webp" alt="" loading="lazy" decoding="async" draggable="false">':'' }
function z70Emo(g){ return Z70.emo&&Z70.emo[String(g||'').replace(/\ufe0f/g,'').trim()]||'' }
/* older decks mark a card with an emoji instead of a drawing: use the matching picture for those words too */
function z70Card(k){ if(!Z70.ce){ if(!Z70.emo||typeof C7==='undefined'||!C7.cards||!C7.cards.length) return ''; Z70.ce={}; C7.cards.forEach(function(c){ var f=z70Emo(c.e); if(f&&c.vi){ var q=z70Key(c.vi); if(!Z70.ce[q]) Z70.ce[q]=f } }) } return Z70.ce[k]||'' }
function z70Img(vi){ var k=z70Key(vi); if(z70Ppl(k)) return z63Av(Z70L[k]); return z70Slug(Z70.map&&Z70.map[k]||z70Card(k)) }
var z12Pic70=z12Pic; z12Pic=function(vi,cls){ var p=''; try{ p=z70Img(vi) }catch(e){} if(!p) return z12Pic70(vi,cls); return h('div',{class:'fcpic z12pic '+(cls||'')+' z70p'+(z70Ppl(z70Key(vi))?' ppl':''),'aria-hidden':'true',html:p}) };
var z60Has70=z60Has; z60Has=function(vi){ return z60Has70(vi)||z70Has(vi) };
/* menu boxes: every tile gets a picture — by its emoji if it has one, else by its title, else by a pictured word inside the title */
function z70Tile(t,used){ t=z70Key(t).replace(/\s+/g,' ').trim(); if(!t) return ''; var T=Z70.tile||{}, a=[t].concat(t.split(' · ')), i, n, k, p;
  for(i=0;i<a.length;i++) if(T[a[i]]) return z70Slug(T[a[i]]);
  var m=/^nền tảng (\d+)$/.exec(t);
  if(m&&typeof Z27!=='undefined'&&Z27.units){ var u=Z27.units[+m[1]-1], first='';
    if(u&&u.w&&Z70.map&&used) for(i=0;i<u.w.length;i++){ k=String(Z70.map[z70Key(u.w[i][0])]||''); if(k.indexOf('x-c-')!==0) continue; p=z70Slug(k); if(used[p]) continue; used[p]=1; return p } /* v114: a painted one first */
    if(u&&u.w) for(i=0;i<u.w.length;i++){ k=z70Key(u.w[i][0]); if(z70Ppl(k)) continue; p=z70Slug(Z70.map&&Z70.map[k]); if(!p) continue; if(!first) first=p; if(used&&used[p]) continue; if(used) used[p]=1; return p }
    return first||z70Slug(T['nền tảng']) }
  var ws=a[1]?a[1].split(' '):t.split(' ');
  for(n=Math.min(4,ws.length);n>=2;n--) for(i=0;i+n<=ws.length;i++){ k=ws.slice(i,i+n).join(' '); if(T[k]) return z70Slug(T[k]); if(Z70.map&&Z70.map[k]) return z70Slug(Z70.map[k]) }
  for(i=0;i<ws.length;i++) if(T[ws[i]]) return z70Slug(T[ws[i]]);
  return '' }
function z70Deco(){ Z70.q=0; if(!Z70.map) return; var used={};
  [].forEach.call(document.querySelectorAll('.gpic:not(.z70g)'),function(e){ try{
    var p='', tx=e.textContent, par=e.parentNode, b=par&&(par.querySelector('b')||par.querySelector('h2,h3')), own=b&&z117Own(b.textContent); p=z70Slug(own||(tx&&((Z70.ico||{})[tx.replace(/\ufe0f/g,'').trim()]||z70Emo(tx)))||'');
    if(!p&&b) p=z70Tile(b.textContent,used);
    if(p){ e.innerHTML=p; e.classList.add('z70g'); if(par&&par.classList.contains('settile')&&par.firstElementChild===e) par.classList.add('z117') } else if(!tx) e.classList.add('z70g','z70none') }catch(x){} });
  [].forEach.call(document.querySelectorAll('.settile:not(.z70s)'),function(t){ try{ t.classList.add('z70s'); if(t.querySelector('.gpic,.z12pic,.z70i,svg')) return; var b=t.querySelector('b'); var p=b&&z70Tile(b.textContent,used); if(p){ t.insertBefore(h('span',{class:'gpic z70g','aria-hidden':'true',html:p}),t.firstChild); t.classList.add('z117') } }catch(x){} }) }
/* the painting named for this menu box, if there is one: whole title first, then each part of it */
function z117Own(t){ t=z70Key(t).replace(/\s+/g,' ').trim(); var T=Z70.tile||{}, a=[t].concat(t.split(' · ')), i; for(i=0;i<a.length;i++) if(T[a[i]]&&T[a[i]].indexOf('x-c-')===0) return T[a[i]]; return '' }
function z70Kick(){ if(Z70.q) return; Z70.q=1; (window.requestAnimationFrame||setTimeout)(z70Deco) }
try{ new MutationObserver(z70Kick).observe(document.documentElement,{childList:true,subtree:true}) }catch(e){}
fetch('data/pics.json').then(function(r){ return r.json() }).then(function(j){ Z70.map=j.map||{}; Z70.emo=j.emo||{}; Z70.tile=j.tile||{}; Z70.ico=j.ico||{}; Z70.bg=j.bg||{}; Z70.vague=j.vague||[]; Z70.kw=j.kw||{}; Z70.sym=j.sym||[]; Z70.ok=j.ok||[]; Z70.no=j.no||[]; /* v83, v84, v86 */ try{ renderAll() }catch(e){} z70Kick() }).catch(function(){ Z70.map={} });

/* ===== 71 · the last old drawings, brought up to the shaded style =====
   Thầy Tâm (Home welcome, game mascot, the round avatar) is now one of our shaded people with a waving arm.
   The Today header is a bright daytime Saigon street in the same style (bright look only; the old looks keep their skylines). */
var Z71T={hair:'short2',shirt:'#27336B'};
function z71Shirt(){ return '<path d="M-12.500 -9 L-2.500 6 L0 1.500 L-8 -10.500 Z M12.500 -9 L2.500 6 L0 1.500 L8 -10.500 Z" fill="#3C4C97"/><path d="M-12.500 -9 L-2.500 6 L-1.300 3.800 L-9.500 -9.800 Z" fill="rgba(255,255,255,.16)"/><path d="M0 4 V150" stroke="rgba(0,0,20,.28)" stroke-width="1.400"/><circle cx="0" cy="15" r="1.700" fill="#E9EEF8"/><circle cx="0" cy="30" r="1.700" fill="#E9EEF8"/><circle cx="0" cy="45" r="1.700" fill="#E9EEF8"/><circle cx="0" cy="60" r="1.700" fill="#E9EEF8"/>' }
function z71Arm(){ var sk='#EDC69A'; /* v78: matches Thầy Tâm's new face (was #F8D4B0) */
  return '<g><path d="M25 3 Q42 3 41 -17" fill="none" stroke="#27336B" stroke-width="14" stroke-linecap="round"/><path d="M29 8 Q46 6 46 -15" fill="none" stroke="rgba(0,0,20,.2)" stroke-width="4" stroke-linecap="round"/>'+
    '<g><path d="M41 -17 L43 -39" fill="none" stroke="#27336B" stroke-width="12.500" stroke-linecap="round"/><path d="M37.500 -19 L39.300 -38" fill="none" stroke="rgba(255,255,255,.2)" stroke-width="2.600" stroke-linecap="round"/><path d="M46.800 -18 L48.300 -38" fill="none" stroke="rgba(0,0,20,.2)" stroke-width="3" stroke-linecap="round"/>'+
    '<path d="M43 -40.500 L43.400 -44.500" fill="none" stroke="#F4F7FC" stroke-width="13.500" stroke-linecap="butt"/>'+
    '<path d="M39.300 -56 L38 -64.500 M42.800 -57.500 L42.400 -67 M46.300 -57.500 L46.900 -66.500 M49.600 -55.500 L51.300 -63 M37.500 -50.500 L32.800 -54" fill="none" stroke="'+sk+'" stroke-width="3.900" stroke-linecap="round"/>'+
    '<ellipse cx="44" cy="-52" rx="7.600" ry="8.200" fill="'+sk+'"/><path d="M48 -59 Q53.500 -52 48.500 -45 Q45 -43.500 41 -44.500 Q49 -47 48 -59 Z" fill="#E4AC86" opacity=".55"/><path d="M39 -55.500 Q38 -52 39.300 -48.500" fill="none" stroke="rgba(255,255,255,.5)" stroke-width="1.800" stroke-linecap="round"/>'+
    '<animateTransform attributeName="transform" type="rotate" values="-9 41 -17;15 41 -17;-9 41 -17;15 41 -17;-9 41 -17;-9 41 -17" keyTimes="0;.12;.24;.36;.48;1" dur="3.200s" repeatCount="indefinite"/></g></g>' }
function z71Tam(wave){ return z63Person(Z71T,true)+z71Shirt()+(wave?z71Arm():'') }
z59Tam=function(){ return h('div',{class:'z59tam z71tam','aria-hidden':'true',html:'<svg viewBox="-40 -80 100 141">'+z71Tam(true)+'</svg>'}) };
try{ Z21TA='<svg viewBox="-34 -70 68 68" aria-hidden="true"><circle cx="0" cy="-36" r="34" fill="#FFC24A"/><clipPath id="z71c"><circle cx="0" cy="-36" r="34"/></clipPath><g clip-path="url(#z71c)"><g transform="translate(0 4)">'+z71Tam(false)+'</g></g></svg>' }catch(e){}
function z71Bld(x,y,w,c,win){ var hh=172-y, o='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+hh+'" rx="3" fill="'+c+'"/><rect x="'+(x+w*.68)+'" y="'+y+'" width="'+(w*.32)+'" height="'+hh+'" fill="rgba(10,30,90,.13)"/><rect x="'+x+'" y="'+y+'" width="2.600" height="'+hh+'" fill="rgba(255,255,255,.35)"/>';
  if(win) for(var r=y+8;r<160;r+=11) for(var q=x+6;q<x+w-7;q+=9) o+='<rect x="'+q+'" y="'+r+'" width="4.500" height="5.500" rx="1" fill="'+((r*7+q*3)%5===0?'#FFE9A6':'rgba(255,255,255,.62)')+'"/>';
  return o }
function z71Tree(x,y,s){ return '<g transform="translate('+x+' '+y+') scale('+s+')"><rect x="-2.500" y="-6" width="5" height="16" rx="2" fill="#9A6A45"/><circle cx="0" cy="-16" r="14" fill="#2FB36F"/><circle cx="-9" cy="-9" r="9" fill="#2FB36F"/><circle cx="9" cy="-9" r="9" fill="#27A062"/><path d="M5 -29 Q16 -22 13 -8 Q20 -12 16 -3 Q6 -1 4 -8 Q11 -17 5 -29 Z" fill="rgba(0,60,30,.2)"/><path d="M-9 -22 Q-4 -28 3 -27" fill="none" stroke="rgba(255,255,255,.5)" stroke-width="2.600" stroke-linecap="round"/></g>' }
function z71Hdr(){ var o='<svg viewBox="0 0 360 200" preserveAspectRatio="xMidYMax slice" aria-hidden="true">', i, C=['#F0527A','#FFC83D','#2F7BF6','#12A26E','#FF8A2B','#7C5CFC'];
  o+='<rect width="360" height="200" fill="#BDE2FF"/><rect y="112" width="360" height="62" fill="#DDF0FF"/><circle cx="298" cy="46" r="34" fill="#FFE27A" opacity=".4"/><circle cx="298" cy="46" r="22" fill="#FFD23F"/><path d="M285 36 Q291 27 301 26" fill="none" stroke="rgba(255,255,255,.7)" stroke-width="3" stroke-linecap="round"/>';
  o+=z63Cloud(28,30,1.250,13)+z63Cloud(170,18,.9,17)+z63Cloud(230,62,.7,11);
  /* far skyline */
  o+='<path d="M0 172 V128 h22 v-14 h20 v22 h16 V104 h24 v30 h18 v-20 h22 v26 h30 V110 h20 v24 h26 v-16 h24 v20 h20 V112 h22 v18 h30 v-12 h24 v20 h22 v36 Z" fill="#A6CDF2"/>';
  /* the lotus-bud tower with its helipad, and the stepped tall tower */
  o+='<path d="M86 172 L90 74 Q101 40 112 74 L116 172 Z" fill="#5E9BEA"/><path d="M104 54 Q110 62 112 74 L116 172 H106 Z" fill="rgba(10,30,90,.16)"/><path d="M90.500 78 L92.500 60" stroke="rgba(255,255,255,.5)" stroke-width="2.400" stroke-linecap="round"/><ellipse cx="121" cy="92" rx="14" ry="3.600" fill="#3F7FD6"/><ellipse cx="121" cy="91" rx="14" ry="3" fill="#8DBDF5"/>';
  for(i=0;i<8;i++) o+='<path d="M'+(91+i*.2)+' '+(84+i*11)+' H'+(114-i*.2)+'" stroke="rgba(255,255,255,.4)" stroke-width="2"/>';
  o+='<path d="M236 172 V70 h8 V52 h7 V34 h5 V52 h7 V70 h8 V172 Z" fill="#6FA8F0"/><path d="M256 34 V52 h7 V70 h8 V172 h-12 Z" fill="rgba(10,30,90,.15)"/><path d="M253.500 34 V20" stroke="#6FA8F0" stroke-width="2"/><rect x="237" y="72" width="2.600" height="100" fill="rgba(255,255,255,.4)"/>';
  for(i=0;i<9;i++) o+='<path d="M241 '+(80+i*10)+' H266" stroke="rgba(255,255,255,.38)" stroke-width="2"/>';
  o+=z71Bld(20,96,34,'#8AB9F2',1)+z71Bld(128,106,30,'#9CC6F6',1)+z71Bld(196,92,32,'#7FB1EE',1)+z71Bld(322,100,38,'#8AB9F2',1);
  /* the old yellow hall with its clock tower */
  o+='<rect x="146" y="132" width="78" height="40" fill="#FFDF94"/><rect x="200" y="132" width="24" height="40" fill="rgba(140,80,0,.12)"/><path d="M142 133 H228 L220 122 H150 Z" fill="#E8674A"/><path d="M196 122 H220 L228 133 H204 Z" fill="rgba(90,10,0,.16)"/><rect x="176" y="100" width="18" height="34" fill="#FFE9B5"/><rect x="188" y="100" width="6" height="34" fill="rgba(140,80,0,.12)"/><path d="M173 101 L185 84 L197 101 Z" fill="#E8674A"/><path d="M185 84 L197 101 H189 Z" fill="rgba(90,10,0,.18)"/><circle cx="185" cy="112" r="5" fill="#fff" stroke="#C98A2B" stroke-width="1.300"/><path d="M185 112 V108.500 M185 112 H187.800" stroke="#5A3A12" stroke-width="1.200" stroke-linecap="round"/><path d="M185 84 V76" stroke="#C98A2B" stroke-width="1.500"/><path d="M185 76 h8 v5 h-8 Z" fill="#E2434B"/>';
  for(i=0;i<5;i++) o+='<path d="M'+(152+i*15)+' 172 v-18 q4.500 -7 9 0 v18 Z" fill="'+(i===2?'#B5713B':'#FFF6DC')+'"/>';
  o+=z71Tree(60,166,.95)+z71Tree(136,168,.7)+z71Tree(232,168,.75)+z71Tree(312,166,.9);
  /* street */
  o+='<rect y="170" width="360" height="30" fill="#E9EEF7"/><rect y="170" width="360" height="3" fill="#CBD6E8"/><path d="M0 187 H360" stroke="#fff" stroke-width="2.400" stroke-dasharray="16 12"/>';
  /* bunting */
  o+='<path d="M-4 6 Q90 30 180 12 Q270 -2 364 16" fill="none" stroke="#7A8CA8" stroke-width="1.200"/>';
  for(i=0;i<15;i++){ var x=8+i*24.500, t=x/360, y=(x<180?6+ (x/180)*18*(1-(x/180))*4+ (x/180)*6 : 12+((x-180)/180)*4-Math.sin((x-180)/180*Math.PI)*9); o+='<path d="M'+(x-5)+' '+y.toFixed(1)+' h10 l-5 11 Z" fill="'+C[i%6]+'"/>' }
  o+='<g><image href="img/p/motor-scooter.webp" x="0" y="158" width="34" height="34"/><animateTransform attributeName="transform" type="translate" values="380 0;-60 0" dur="15s" repeatCount="indefinite"/></g>';
  o+='<g transform="translate(288 164) scale(.62)">'+z71Tam(true)+'</g>';
  return o+'</svg>' }
var z19Apply71=z19Apply; z19Apply=function(){ z19Apply71(); try{ var sc=$('#v-home .zhero .z12scene'); if(sc&&z59Bright()&&sc.getAttribute('data-k')!=='bright71'){ sc.innerHTML=z71Hdr(); sc.setAttribute('data-k','bright71') } }catch(e){} };
/* 71 · scene rooms and furniture: light, shade and a few more things in each room. The old drawing stays underneath;
   z63Bg and z63Fg are wrapped and add layers (no gradients: translucent shapes only, so nothing depends on ids). */
function z71W(x,y,w,hh,op,r){ return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+hh+'" rx="'+(r||0)+'" fill="#fff" opacity="'+op+'"/>' }
function z71D(x,y,w,hh,op,r){ return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+hh+'" rx="'+(r||0)+'" fill="#1B2440" opacity="'+op+'"/>' }
function z71Room(F,tone){ /* wall light, a skirting board, the wall's shadow on the floor, floor sheen and boards */
  var o='<ellipse cx="60" cy="20" rx="210" ry="130" fill="#fff" opacity=".2"/><ellipse cx="330" cy="'+(F-10)+'" rx="120" ry="90" fill="'+tone+'" opacity=".07"/>', f='';
  f+=z71W(0,F-5,360,5,.6)+'<rect y="'+F+'" width="360" height="6" fill="'+tone+'" opacity=".16"/>'+'<path d="M-20 250 L70 '+F+' M90 250 L130 '+F+' M270 250 L230 '+F+' M380 250 L290 '+F+' M180 250 V'+F+'" stroke="'+tone+'" stroke-width="1.300" opacity=".14"/><ellipse cx="120" cy="'+(F+30)+'" rx="130" ry="12" fill="#fff" opacity=".2"/>';
  return [o,f] }
function z71Plant(x,y,s,pot){ return '<g transform="translate('+x+' '+y+') scale('+s+')"><path d="M0 0 Q-20 -12 -17 -36 Q-3 -26 0 0 Q-4 -30 8 -46 Q17 -26 0 0 Q8 -22 24 -26 Q22 -8 0 0" fill="#3DBB74"/><path d="M0 0 Q-4 -30 8 -46 Q17 -26 0 0" fill="#2A9D5C"/><path d="M-13 -30 Q-10 -18 -4 -8 M7 -40 Q5 -24 2 -8" fill="none" stroke="rgba(255,255,255,.4)" stroke-width="1.600" stroke-linecap="round"/><path d="M-11 -1 h22 l-3 20 h-16 Z" fill="'+(pot||'#E08A5B')+'"/><path d="M4 -1 h7 l-3 20 h-5 Z" fill="rgba(0,0,0,.16)"/><rect x="-12.500" y="-3" width="25" height="5" rx="2.500" fill="'+(pot||'#E08A5B')+'"/><rect x="-12.500" y="-3" width="25" height="2" rx="1" fill="rgba(255,255,255,.35)"/></g>' }
function z71Glare(x,y,w,hh){ return '<path d="M'+(x+w*.12)+' '+(y+hh)+' L'+(x+w*.42)+' '+y+' h'+(w*.14)+' L'+(x+w*.26)+' '+(y+hh)+' Z M'+(x+w*.36)+' '+(y+hh)+' L'+(x+w*.66)+' '+y+' h'+(w*.05)+' L'+(x+w*.41)+' '+(y+hh)+' Z" fill="#fff" opacity=".42"/>' }
function z71Top(x,y,w,front,hh){ /* a table, desk or counter: shine along the top edge, the top's shadow on the front, grain, shade at one end */
  return z71W(x+4,y+1.500,w-8,3,.5,1.500)+z71D(front[0],y+14,front[1],6,.17)+'<path d="M'+(front[0]+8)+' '+(y+28)+' h'+(front[1]*.5)+' M'+(front[0]+front[1]*.3)+' '+(y+40)+' h'+(front[1]*.55)+'" stroke="#1B2440" stroke-width="1.400" stroke-linecap="round" opacity=".1"/>'+z71D(front[0]+front[1]-18,y+14,18,hh||40,.1) }
var z63Bg71=z63Bg; z63Bg=function(k){ var b=z63Bg71(k), x='', R=null, i;
  try{
    if(k==='home'){ R=z71Room(206,'#8A5A1E');
      for(i=0;i<15;i++) x+=z71W(i*24,0,12,201,.2);
      x+='<path d="M140 8 h80 v6 h-80 Z" fill="#C98F4E"/><path d="M138 12 q10 30 2 60 h14 q-6 -30 0 -60 Z M222 12 q-10 30 -2 60 h-14 q6 -30 0 -60 Z" fill="#F58A6B"/><path d="M146 12 q-3 30 0 60 h4 q-4 -30 0 -60 Z M214 12 q3 30 0 60 h-4 q4 -30 0 -60 Z" fill="rgba(255,255,255,.3)"/>';
      x+='<path d="M214 64 L300 206 H170 L146 64 Z" fill="#fff" opacity=".13"/>'+z71Glare(150,18,60,42);
      x+='<path d="M342 206 V96" stroke="#B98F68" stroke-width="3.500"/><path d="M324 96 h36 l-8 -28 h-20 Z" fill="#FFE39A"/><path d="M346 68 h6 l8 28 h-10 Z" fill="rgba(180,110,0,.18)"/><ellipse cx="342" cy="100" rx="34" ry="16" fill="#FFE9A6" opacity=".35"/>'+z71D(22,58,52,3,.1)+z71D(296,54,30,3,.08) }
    else if(k==='hospital'){ R=z71Room(204,'#1F6B5A');
      x+=z71W(0,138,360,61,.42)+'<path d="M0 138 h360" stroke="#9CCFC0" stroke-width="2"/>'; for(i=1;i<9;i++) x+='<path d="M'+(i*40)+' 138 v61" stroke="#9CCFC0" stroke-width="1" opacity=".5"/>';
      x+=z71Glare(28,22,54,40)+'<path d="M86 66 L150 204 H40 L24 66 Z" fill="#fff" opacity=".14"/>';
      x+='<path d="M100 10 h120" stroke="#9FB4C6" stroke-width="3" stroke-linecap="round"/><path d="M104 12 q8 60 2 126 h30 q-7 -66 0 -126 Z" fill="#BFE8DD"/><path d="M112 12 q5 60 1 126 M124 12 q5 60 1 126" stroke="rgba(20,90,70,.16)" stroke-width="2" fill="none"/><path d="M104 12 q8 60 2 126 h6 q4 -66 -2 -126 Z" fill="rgba(255,255,255,.4)"/>';
      x+=z71D(204,142,96,10,.08,5)+z71W(210,108,60,5,.8,2.500)+z71W(188,100,4,120,.5,2)+z71D(286,60,46,3,.07) }
    else if(k==='office'){ R=z71Room(212,'#27336B');
      x+=z71Glare(202,20,64,68)+z71Glare(274,20,64,68)+'<path d="M342 92 L420 212 H250 L198 92 Z" fill="#fff" opacity=".12"/>'+z71D(22,84,100,3,.1)+z71D(198,92,144,3,.08);
      x+='<path d="M150 0 v14" stroke="#7A8CA8" stroke-width="2"/><path d="M134 14 h32 l6 12 h-44 Z" fill="#fff"/><path d="M160 14 h6 l6 12 h-9 Z" fill="rgba(40,60,110,.14)"/><ellipse cx="150" cy="30" rx="34" ry="12" fill="#FFF3B8" opacity=".5"/>'+z71Plant(156,212,.9,'#7A8CA8') }
    else if(k==='rest'){ R=z71Room(212,'#8A5A1E');
      x+='<rect y="150" width="360" height="57" fill="#E7B97F" opacity=".55"/><path d="M0 150 h360" stroke="#C98F4E" stroke-width="2.500"/>'; for(i=1;i<12;i++) x+='<path d="M'+(i*30)+' 152 v54" stroke="#C98F4E" stroke-width="1.200" opacity=".5"/>';
      x+=z71D(20,66,102,84,.1,4)+z71W(16,40,110,4,.5,2)+'<ellipse cx="242" cy="62" rx="42" ry="20" fill="#FFE9A6" opacity=".5"/><path d="M258 40 l-5 13 h-8 Z" fill="rgba(160,100,0,.2)"/>';
      x+='<path d="M60 0 v10" stroke="#B98F68" stroke-width="2"/><path d="M48 10 h24 l5 12 h-34 Z" fill="#E2434B"/><path d="M66 10 h6 l5 12 h-8 Z" fill="rgba(90,0,0,.2)"/><ellipse cx="60" cy="26" rx="26" ry="9" fill="#FFE9A6" opacity=".5"/>'+z71D(286,68,52,3,.1)+z71Plant(348,212,.8) }
    else if(k==='taxi'){ x+=z71Glare(96,90,70,56)+z71Glare(192,90,74,56)+'<path d="M82 132 Q96 84 140 78 H236 Q282 82 298 132" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".5"/><path d="M236 72 Q288 76 306 150 H292 Q276 96 232 88 Z" fill="rgba(140,80,0,.16)"/>';
      for(i=0;i<3;i++) x+='<rect x="'+(8+i*30)+'" y="'+(122-(i%2)*8)+'" width="6" height="7" rx="1" fill="#fff" opacity=".55"/><rect x="'+(250+i*28)+'" y="'+(100+(i%2)*10)+'" width="6" height="7" rx="1" fill="#fff" opacity=".55"/>';
      x+='<rect y="182" width="360" height="5" fill="#C9D0DA"/><rect y="186" width="360" height="5" fill="rgba(0,0,0,.14)"/>'+z71Tree(20,150,1)+z71Tree(338,152,.9) }
    else if(k==='store'){ R=z71Room(212,'#4A3AA0');
      x+=z71D(172,66,176,5,.12)+z71D(172,116,176,5,.12)+z71D(330,20,18,146,.07);
      [[182,34],[208,30],[234,36],[262,32],[290,34],[318,30],[184,82],[212,86],[240,80],[268,84],[296,82],[322,86],[186,134],[214,130],[242,136],[270,132],[298,134],[324,130]].forEach(function(p){ x+=z71W(p[0]+2,p[1]+3,4,(p[1]>120?26:p[1]>70?24:26),.38,2)+z71D(p[0]+14,p[1]+2,6,(p[1]>120?30:p[1]>70?28:28),.1,2)+z71W(p[0]+4,p[1]+12,12,7,.55,1.500) });
      x+='<path d="M0 0 h168 v10 q-14 12 -28 0 q-14 12 -28 0 q-14 12 -28 0 q-14 12 -28 0 q-14 12 -28 0 q-14 12 -28 0 Z" fill="#F0527A" opacity=".0"/>'+z71W(22,18,110,4,.3,2)+z71D(18,46,118,3,.1) }
    else if(k==='park'){ x+='<path d="M0 150 Q90 96 180 140 Q270 104 360 144" fill="none" stroke="#fff" stroke-width="5" opacity=".35"/><path d="M0 190 Q120 160 240 186 Q310 198 360 180" fill="none" stroke="#fff" stroke-width="4" opacity=".3"/><path d="M250 74 Q268 86 262 110 Q274 104 270 116 Q250 122 240 112 Q258 100 250 74 Z" fill="rgba(0,60,20,.2)"/><path d="M216 70 Q226 58 240 58" fill="none" stroke="rgba(255,255,255,.5)" stroke-width="4" stroke-linecap="round"/><path d="M8 88 Q14 80 24 80" fill="none" stroke="rgba(255,255,255,.5)" stroke-width="3.500" stroke-linecap="round"/><path d="M30 92 Q46 100 38 118 Q28 122 22 116 Q36 108 30 92 Z" fill="rgba(0,60,20,.18)"/>';
      x+='<path d="M120 250 Q150 200 132 168 Q150 164 160 170 Q186 206 176 250 Z" fill="#F3E3B5" opacity=".9"/><path d="M160 170 Q186 206 176 250 h-12 Q172 208 152 168 Z" fill="rgba(140,100,20,.14)"/>';
      x+='<rect x="268" y="150" width="62" height="6" rx="3" fill="#C98F4E"/><rect x="268" y="138" width="62" height="6" rx="3" fill="#D9A777"/><path d="M276 156 v16 M322 156 v16 M276 138 v14 M322 138 v14" stroke="#9A6B45" stroke-width="4" stroke-linecap="round"/>'+z71W(270,139,58,2,.4,1);
      [[70,176,'#F0527A'],[84,184,'#FFC83D'],[300,196,'#7C5CFC'],[312,190,'#F0527A'],[200,150,'#fff']].forEach(function(f){ x+='<circle cx="'+f[0]+'" cy="'+f[1]+'" r="3.200" fill="'+f[2]+'"/><circle cx="'+f[0]+'" cy="'+f[1]+'" r="1.200" fill="#FFE27A"/>' }) }
    else if(k==='hotel'){ R=z71Room(212,'#8A5A1E');
      for(i=0;i<8;i++) x+='<rect x="'+(i*48)+'" y="126" width="40" height="76" rx="4" fill="none" stroke="#E3CDA8" stroke-width="2.500"/>';
      x+=z71W(104,16,152,4,.3,2)+z71D(100,48,160,3,.12)+z71D(20,114,74,3,.1)+'<path d="M60 0 v12 M300 0 v8" stroke="#B5835A" stroke-width="2"/><path d="M46 12 h28 l6 14 h-40 Z" fill="#FFE39A"/><path d="M68 12 h6 l6 14 h-9 Z" fill="rgba(160,100,0,.2)"/><ellipse cx="60" cy="30" rx="32" ry="11" fill="#FFF0B8" opacity=".55"/>' }
    else { R=z71Room(210,'#27336B');
      x+=z71Glare(22,24,50,38)+'<path d="M76 66 L140 210 H34 L18 66 Z" fill="#fff" opacity=".14"/>'+z71W(142,24,192,5,.14)+z71D(322,22,14,84,.12)+'<rect x="134" y="108" width="208" height="7" rx="3" fill="#A8713A"/>'+z71W(136,108.500,204,2,.35,1)+'<rect x="150" y="104" width="16" height="5" rx="2" fill="#fff"/><rect x="172" y="104" width="12" height="5" rx="2" fill="#FFC83D"/><rect x="300" y="100" width="22" height="9" rx="2" fill="#F0527A"/>'+z71D(134,115,208,3,.1);
      x+='<rect x="18" y="84" width="64" height="44" rx="4" fill="#fff" stroke="#C9D4E6" stroke-width="2"/>'+['a','ă','â','b','c','d'].map(function(c,q){ return '<text x="'+(30+(q%3)*20)+'" y="'+(102+Math.floor(q/3)*18)+'" text-anchor="middle" font-size="13" font-weight="900" fill="'+['#F0527A','#2F7BF6','#12A26E','#FF8A1F','#7C5CFC','#0FA8A1'][q]+'" font-family="Nunito,sans-serif">'+c+'</text>' }).join('') }
    if(R){ var a=b.indexOf('/>'); if(a>0){ var c=b.indexOf('/>',a+2); if(c>0) b=b.slice(0,a+2)+R[0]+b.slice(a+2,c+2)+R[1]+b.slice(c+2); } }
  }catch(e){ x='' }
  return b+x };
var z63Fg71=z63Fg; z63Fg=function(k,when){ var b=z63Fg71(k,when), pre='', x=''; if(!b) return b;
  try{
    if(k==='home'&&when==='mid'){ x+='<path d="M52 131 H308" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".5"/><path d="M128 132 v28 M232 132 v28" stroke="#B5701E" stroke-width="2" opacity=".3"/>'+z71D(48,155,264,7,.12)+'<path d="M54 166 H306" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".4"/>'+z71W(19,156,7,54,.32,3.500)+z71D(336,156,9,94,.14,4)+z71W(317,156,6,40,.25,3);
      x+='<g transform="rotate(-10 52 150)"><rect x="38" y="136" width="30" height="27" rx="7" fill="#12A26E"/><rect x="38" y="136" width="30" height="8" rx="4" fill="rgba(255,255,255,.3)"/></g><g transform="rotate(9 306 150)"><rect x="292" y="136" width="30" height="27" rx="7" fill="#F0527A"/><rect x="292" y="136" width="30" height="8" rx="4" fill="rgba(255,255,255,.3)"/></g>' }
    else if(k==='hospital'&&when==='top'){ x+=z71D(196,192,156,4,.12)+'<path d="M206 204 Q270 196 346 206" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".45"/><path d="M230 250 Q240 222 228 196 M300 250 Q292 226 304 196" fill="none" stroke="#2B6FA8" stroke-width="1.600" opacity=".25"/>'+z71D(332,192,20,58,.1)+z71W(190,171,162,3,.6,1.500) }
    else if(k==='school'&&when==='top'){ x+=z71Top(144,198,216,[150,204])+z71D(186,200,40,2,.12)+z71D(278,200,40,2,.12)+'<path d="M192 192 h26 M192 195 h18 M284 192 h26" stroke="#9FB4C6" stroke-width="1.200" opacity=".8"/><rect x="238" y="186" width="26" height="5" rx="2.500" fill="#F0527A"/><path d="M264 186 l7 2.500 l-7 2.500 Z" fill="#FFE0B0"/>' }
    else if(k==='office'&&when==='top'){ x+=z71Top(178,196,188,[184,176])+'<path d="M236 170 h24 L246 200 h-10 Z" fill="#fff" opacity=".13"/>'+z71D(222,206,80,3,.14,1.500)+z71D(316,198,22,3,.14,1.500)+z71W(320,182,4,13,.7,2)+'<g fill="none" stroke="#fff" stroke-width="2.200" stroke-linecap="round" opacity=".8"><path d="M323 176 q-3 -5 0 -10 M331 176 q-3 -5 0 -10"/><animateTransform attributeName="transform" type="translate" values="0 2;0 -4;0 2" dur="2.600s" repeatCount="indefinite"/><animate attributeName="opacity" values=".15;.8;.15" dur="2.600s" repeatCount="indefinite"/></g>' }
    else if(k==='rest'&&when==='mid'){ x+=z71W(10,153,122,2.500,.5,1)+z71D(6,160,130,5,.16)+z71D(118,160,18,26,.1)+z71W(92,137,4,12,.5,2)+'<ellipse cx="46" cy="150" rx="18" ry="4" fill="#fff"/><ellipse cx="46" cy="148.500" rx="11" ry="2.600" fill="#F2A14A"/><path d="M38 146 q8 -9 16 0 Z" fill="#7CCB73"/>' }
    else if(k==='rest'&&when==='top'){ x+=z71Top(230,198,140,[236,130])+z71D(274,203,46,3,.12,1.500)+z71W(338,184,3,13,.8,1.500)+'<path d="M212 104 q6 -9 14 -10" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/>'+'<path d="M262 190 v10 M266 190 v10 M264 196 v6" stroke="#9FB4C6" stroke-width="1.600" stroke-linecap="round"/>' }
    else if(k==='taxi'&&when==='top'){ pre='<ellipse cx="181" cy="236" rx="158" ry="7" fill="#000" opacity=".22"/>';
      x+='<path d="M46 150 H316" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".55"/><path d="M30 190 H332 Q340 206 316 206 H46 Q20 206 30 190 Z" fill="rgba(140,80,0,.2)"/><ellipse cx="344" cy="164" rx="16" ry="10" fill="#FFF7C8" opacity=".5"/>';
      [92,272].forEach(function(c){ x+='<circle cx="'+c+'" cy="208" r="25" fill="none" stroke="#000" stroke-width="5" opacity=".28"/><path d="M'+(c-18)+' 196 A21 21 0 0 1 '+(c+4)+' 187.500" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".3"/>' }) }
    else if(k==='store'&&when==='mid'){ x+=z71W(8,161,152,3,.5,1.500)+z71D(8,174,152,6,.16)+z71D(140,174,20,76,.1)+z71W(14,180,5,60,.14,2.500)+'<path d="M110 134 h16 L116 160 h-8 Z" fill="#fff" opacity=".14"/>'+z71D(104,162,46,3,.16,1.500) }
    else if(k==='store'&&when==='top'){ x+='<path d="M324 196 h14 l-6 34 h-12 Z" fill="rgba(120,50,0,.2)"/><path d="M290 202 h44" stroke="#fff" stroke-width="2.600" stroke-linecap="round" opacity=".45"/><circle cx="299" cy="191" r="2.400" fill="#fff" opacity=".7"/><path d="M296 208 v18 M306 208 v18 M316 208 v18 M326 208 v18" stroke="#D96A06" stroke-width="1.600" opacity=".5"/><ellipse cx="312" cy="232" rx="26" ry="4" fill="#000" opacity=".14"/>' }
    else if(k==='park'&&when==='top'){ x+='<path d="M0 226 Q60 214 120 224 Q200 236 270 222 Q320 214 360 226" fill="none" stroke="#fff" stroke-width="3" opacity=".3"/><g fill="none" stroke="#3E9C46" stroke-width="2.200" stroke-linecap="round"><path d="M86 232 l-3 -8 M90 232 l1 -10 M94 232 l4 -7 M196 240 l-3 -8 M200 240 l1 -10 M204 240 l4 -7 M296 232 l-3 -8 M300 232 l1 -10"/></g><ellipse cx="334" cy="222" rx="11" ry="3" fill="#000" opacity=".16"><animate attributeName="rx" values="11;6;11" dur="1.100s" repeatCount="indefinite"/></ellipse>' }
    else if(k==='hotel'&&when==='mid'){ x+=z71Top(0,168,222,[0,214],70)+'<path d="M26 184 v62 M80 184 v62 M134 184 v62 M188 184 v62" stroke="#8A5A36" stroke-width="2" opacity=".35"/>'+z71W(166,153,5,8,.6,2.500)+z71D(154,169,40,2.500,.16,1) }
    else if(k==='hotel'&&when==='top'){ x+=z71W(310,200,6,44,.3,3)+z71D(334,198,12,52,.14,5)+'<circle cx="326" cy="224" r="4" fill="#FFC83D"/><ellipse cx="326" cy="250" rx="26" ry="4" fill="#000" opacity=".16"/>' }
  }catch(e){ x='' }
  return pre+b+x };
/* 71 · three more people words drawn as our own people */
try{ Z70L['ổng']=Z70L['anh']; Z70L['bả']=Z70L['chị']; Z70L['bạn trai']=Z70L['anh'] }catch(e){}

/* ===== 72 · five more scenes: café, apartment building, post office, hair salon, market =====
   Data in data/scenes.json (ids caf, apt, pos, sal, mkt). Rooms are drawn here in the shaded style, with pictures from the
   picture set (img/p) for the things in them: cups, parcels, fruit, fish. New line signs for the action bubbles. */
try{ var Z72I={chat:'<path d="M8 11 h32 v21 h-18 l-8 7 v-7 h-6 Z M15 19 h18 M15 25 h11"/>',door:'<rect x="13" y="6" width="22" height="36" rx="2"/><circle cx="30" cy="25" r="1.600"/><path d="M7 42 h34"/>',wave:'<path d="M17 27 V12 a3 3 0 0 1 6 0 v10 M23 20 V9 a3 3 0 0 1 6 0 v12 M29 21 V13 a3 3 0 0 1 6 0 v15 a13 13 0 0 1 -13 13 h-1 a11 11 0 0 1 -9 -5 l-7 -11 a3 3 0 0 1 5 -3 l4 5"/>',broom:'<path d="M31 5 L21 26 M12 26 h17 l4 15 h-25 Z M15 33 v8 M21 33 v8 M27 33 v8"/>',mail:'<rect x="6" y="12" width="36" height="24" rx="3"/><path d="M6 14 l18 13 l18 -13"/>',stamp:'<rect x="10" y="8" width="28" height="32" rx="2" stroke-dasharray="3 3.500"/><circle cx="24" cy="21" r="6"/><path d="M17 33 h14"/>',truck:'<path d="M4 13 h24 v21 h-24 Z M28 20 h9 l7 8 v6 h-16 Z"/><circle cx="13" cy="36" r="4"/><circle cx="35" cy="36" r="4"/>',scis:'<circle cx="13" cy="35" r="5"/><circle cx="35" cy="35" r="5"/><path d="M16 31 L34 8 M32 31 L14 8"/>',mirror:'<ellipse cx="24" cy="19" rx="12" ry="14"/><path d="M24 33 v9 M16 42 h16 M19 12 l-3 6"/>',wash:'<path d="M10 18 a14 14 0 0 1 28 0 Z M16 25 v5 M24 25 v9 M32 25 v5 M20 34 v5 M28 34 v5"/>',razor:'<path d="M10 9 h22 v9 h-22 Z M21 18 v6 M18 24 h6 v17 h-6 Z"/>',brush:'<path d="M30 6 l11 11 l-16 13 l-8 -8 Z M17 22 l-9 8 q-2 9 2 11 q9 -2 13 -12"/>',fruit:'<path d="M24 16 q-12 -6 -14 8 q0 14 9 18 q5 1 5 -1 q0 2 5 1 q9 -4 9 -18 q-2 -14 -14 -8 Z M24 16 q0 -6 5 -9"/>',tag:'<path d="M6 24 L24 6 h16 v16 L22 40 Z"/><circle cx="33" cy="14" r="3"/>',scale:'<path d="M24 8 v32 M14 40 h20 M8 14 h32 M8 14 l-5 12 a6 6 0 0 0 10 0 Z M40 14 l-5 12 a6 6 0 0 0 10 0 Z"/>',basket:'<path d="M6 20 h36 l-4 20 h-28 Z M14 20 l8 -12 M34 20 l-8 -12 M17 26 v8 M24 26 v8 M31 26 v8"/>',pour:'<path d="M8 7 h18 v9 h-18 Z M17 16 v6 M10 26 h14 l-2 14 h-10 Z M24 30 h4 a3 3 0 0 1 0 6 h-4 M36 7 v33 M31 40 h10"/>'}; for(var z72k in Z72I) if(!Z63IC[z72k]) Z63IC[z72k]=Z72I[z72k] }catch(e){}
function z72P(n,x,y,w,sh){ return (sh?'<ellipse cx="'+(x+w/2)+'" cy="'+(y+w*.94)+'" rx="'+(w*.4)+'" ry="'+(w*.09)+'" fill="#000" opacity=".16"/>':'')+'<image href="img/p/'+n+'.webp" x="'+x+'" y="'+y+'" width="'+w+'" height="'+w+'" pointer-events="none"/>' }
function z72Sign(x,y,w,t,bg,fg){ return '<rect x="'+x+'" y="'+(y+3)+'" width="'+w+'" height="30" rx="9" fill="#000" opacity=".12"/><rect x="'+x+'" y="'+y+'" width="'+w+'" height="30" rx="9" fill="'+bg+'"/><rect x="'+(x+4)+'" y="'+(y+2.500)+'" width="'+(w-8)+'" height="4" rx="2" fill="#fff" opacity=".28"/><text x="'+(x+w/2)+'" y="'+(y+21)+'" text-anchor="middle" font-size="15" font-weight="900" fill="'+fg+'" font-family="Nunito,sans-serif">'+t+'</text>' }
function z72Lamp(x,len,c){ return '<path d="M'+x+' 0 v'+len+'" stroke="#8A6A4A" stroke-width="2"/><path d="M'+(x-13)+' '+(len+13)+' q13 -22 26 0 Z" fill="'+c+'"/><path d="M'+(x+4)+' '+(len+2)+' q7 4 9 11 h-7 Z" fill="rgba(0,0,0,.16)"/><ellipse cx="'+x+'" cy="'+(len+18)+'" rx="26" ry="9" fill="#FFE9A6" opacity=".5"/>' }
function z72Wall(wall,floor,F,tone){ var R=z71Room(F,tone); return '<rect width="360" height="250" fill="'+wall+'"/>'+R[0]+'<rect y="'+F+'" width="360" height="'+(250-F)+'" fill="'+floor+'"/>'+R[1] }
function z72Counter(x,y,w,front,top){ return '<rect x="'+x+'" y="'+(y+8)+'" width="'+w+'" height="'+(250-y)+'" fill="'+front+'"/><rect x="'+(x-4)+'" y="'+y+'" width="'+(w+8)+'" height="12" rx="5" fill="'+top+'"/>'+z71Top(x-4,y,w+8,[x,w],250-y-14) }
var Z72={bg:{},fg:{}};
Z72.bg.cafe=function(){ var o=z72Wall('#FFF0E0','#E6C9A3',212,'#8A5A1E'), i;
  o+='<rect y="150" width="360" height="57" fill="#D9A777" opacity=".5"/><path d="M0 150 h360" stroke="#B98556" stroke-width="2.500"/>'; for(i=1;i<12;i++) o+='<path d="M'+(i*30)+' 152 v54" stroke="#B98556" stroke-width="1.200" opacity=".5"/>';
  o+=z72Sign(112,10,150,'QUÁN CÀ PHÊ','#6B3F22','#FFE9C4');
  o+='<rect x="12" y="24" width="82" height="52" rx="5" fill="#2E4B43" stroke="#A8713A" stroke-width="4"/><text x="53" y="42" text-anchor="middle" font-size="10" font-weight="900" fill="#fff" font-family="Nunito,sans-serif">CÀ PHÊ</text><path d="M22 50 h40 M22 58 h30 M22 66 h36" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".7"/><path d="M70 50 h14 M70 58 h14 M70 66 h14" stroke="#FFD877" stroke-width="2" stroke-linecap="round"/>'+z71D(12,78,82,3,.1);
  o+='<rect x="8" y="110" width="132" height="5" rx="2" fill="#A8713A"/>'+z71D(8,115,132,3,.12)+z72P('teacup-without-handle',14,88,22)+z72P('bubble-tea',42,86,24)+z72P('tropical-drink',72,86,24)+z72P('hot-beverage',104,87,23);
  o+=z63Win(272,50,70,56)+z71Glare(276,54,62,48)+'<path d="M342 106 L400 212 H250 L272 106 Z" fill="#fff" opacity=".12"/>'+z72Lamp(292,14,'#E2434B')+z72Lamp(330,22,'#FFC83D')+z71Plant(346,212,.85);
  return o };
Z72.fg.cafe={mid:function(){ var o=z72Counter(0,152,150,'#8A5630','#C98F4E');
    o+='<rect x="100" y="112" width="42" height="40" rx="6" fill="#5B6B8C"/><rect x="128" y="112" width="14" height="40" rx="6" fill="rgba(0,0,30,.2)"/><rect x="96" y="106" width="50" height="9" rx="4.500" fill="#3B4A6B"/>'+z71W(103,116,4,30,.3,2)+'<circle cx="112" cy="124" r="3" fill="#FFC83D"/><circle cx="122" cy="124" r="3" fill="#F0527A"/><path d="M118 134 v6" stroke="#C9D4E6" stroke-width="4" stroke-linecap="round"/><rect x="111" y="142" width="14" height="10" rx="2" fill="#fff"/><g fill="none" stroke="#fff" stroke-width="2.200" stroke-linecap="round"><path d="M114 104 q-3 -5 0 -10 M124 104 q-3 -5 0 -10"/><animateTransform attributeName="transform" type="translate" values="0 2;0 -5;0 2" dur="2.400s" repeatCount="indefinite"/><animate attributeName="opacity" values=".15;.85;.15" dur="2.400s" repeatCount="indefinite"/></g>';
    o+='<ellipse cx="42" cy="152" rx="34" ry="5" fill="#fff"/>'+z72P('croissant',10,126,28)+z72P('shortcake',42,124,30); return o },
  top:function(){ return '<rect x="294" y="206" width="14" height="44" fill="#8A5630"/><ellipse cx="301" cy="206" rx="64" ry="13" fill="#8A5630"/><ellipse cx="301" cy="201" rx="64" ry="13" fill="#D9A777"/><ellipse cx="290" cy="198" rx="40" ry="6" fill="#fff" opacity=".25"/>'+z72P('hot-beverage',262,176,28,1)+z72P('teacup-without-handle',312,180,24,1) }};
Z72.bg.apt=function(){ var o='<rect width="360" height="250" fill="#E4F4F2"/><ellipse cx="60" cy="20" rx="210" ry="130" fill="#fff" opacity=".22"/>', i, j;
  for(i=0;i<5;i++) o+='<path d="M0 '+(52+i*34)+' h360" stroke="#C5E2DE" stroke-width="1.500"/>';
  o+='<rect y="212" width="360" height="38" fill="#D5DDE6"/>'+z71W(0,207,360,5,.6)+'<rect y="212" width="360" height="6" fill="#27336B" opacity=".14"/><path d="M-20 250 L70 212 M90 250 L130 212 M270 250 L230 212 M380 250 L290 212 M180 250 V212" stroke="#27336B" stroke-width="1.300" opacity=".14"/>';
  o+=z72Sign(96,8,168,'CHUNG CƯ','#0FA8A1','#fff');
  o+='<path d="M112 60 h136 l10 -14 h-156 Z" fill="#12B5AD"/><path d="M200 46 h58 l-10 14 h-48 Z" fill="rgba(0,60,60,.16)"/><rect x="122" y="60" width="116" height="152" rx="4" fill="#3B4A6B"/><rect x="128" y="66" width="50" height="146" rx="2" fill="#BFE3FF"/><rect x="182" y="66" width="50" height="146" rx="2" fill="#CDE9FF"/>'+z71Glare(130,68,46,142)+z71Glare(184,68,46,142)+'<rect x="172" y="130" width="4" height="26" rx="2" fill="#FFD877"/><rect x="184" y="130" width="4" height="26" rx="2" fill="#FFD877"/>';
  o+='<rect x="250" y="112" width="26" height="40" rx="4" fill="#9FB4C6"/><rect x="254" y="116" width="18" height="10" rx="2" fill="#18203A"/>'; for(i=0;i<3;i++) for(j=0;j<3;j++) o+='<circle cx="'+(257+j*6)+'" cy="'+(132+i*6)+'" r="1.700" fill="#fff"/>';
  for(i=0;i<2;i++) for(j=0;j<3;j++) o+='<rect x="'+(14+j*30)+'" y="'+(78+i*30)+'" width="26" height="26" rx="3" fill="#8FA6BB"/><rect x="'+(14+j*30)+'" y="'+(78+i*30)+'" width="26" height="5" rx="2" fill="rgba(255,255,255,.35)"/><rect x="'+(20+j*30)+'" y="'+(90+i*30)+'" width="14" height="3" rx="1.500" fill="#18203A" opacity=".6"/><circle cx="'+(35+j*30)+'" cy="'+(98+i*30)+'" r="1.600" fill="#FFD877"/>';
  o+=z71D(14,136,86,3,.1)+'<path d="M300 70 v10" stroke="#7A8CA8" stroke-width="3"/><path d="M290 80 h20 l-3 14 h-14 Z" fill="#FFE39A"/><ellipse cx="300" cy="100" rx="24" ry="10" fill="#FFF0B8" opacity=".6"/>'+z72P('potted-plant',96,168,40,1)+z72P('potted-plant',230,168,40,1);
  return o };
Z72.fg.apt={top:function(){ return z72P('package',228,202,40,1)+z72P('motor-scooter',300,186,62,1) }};
Z72.bg.post=function(){ var o=z72Wall('#FFF6E6','#E3D2B8',212,'#8A5A1E'), i;
  o+=z72Sign(92,10,176,'BƯU ĐIỆN','#E2434B','#FFE27A');
  o+='<rect x="6" y="84" width="150" height="5" rx="2" fill="#B5835A"/><rect x="6" y="50" width="150" height="5" rx="2" fill="#B5835A"/>'+z71D(6,89,150,3,.12)+z71D(6,55,150,3,.12)+z72P('package',10,26,26)+z72P('package',40,28,24)+z72P('envelope',72,30,22)+z72P('package',104,26,26)+z72P('envelope',14,62,22)+z72P('package',44,60,26)+z72P('package',76,62,24)+z72P('envelope',112,64,20);
  o+='<rect x="212" y="54" width="70" height="52" rx="5" fill="#fff" stroke="#E0C9A4" stroke-width="3"/>'+z72P('world-map',220,56,54)+z71D(212,108,70,3,.1);
  o+='<circle cx="320" cy="76" r="16" fill="#fff" stroke="#E0C9A4" stroke-width="3"/><path d="M320 76 v-10" stroke="#8A6A3A" stroke-width="2.400" stroke-linecap="round"><animateTransform attributeName="transform" type="rotate" from="0 320 76" to="360 320 76" dur="12s" repeatCount="indefinite"/></path><path d="M320 76 h7" stroke="#8A6A3A" stroke-width="2.400" stroke-linecap="round"/>'+z72Lamp(30,6,'#FFC83D');
  o+=z72P('postbox',238,154,62,1);
  return o };
Z72.fg.post={mid:function(){ return z72Counter(0,158,170,'#B5835A','#D9A777')+'<path d="M40 176 v70 M100 176 v70" stroke="#8A5A36" stroke-width="2" opacity=".3"/>'+z72P('balance-scale',128,122,38)+z72P('envelope',6,138,24) },
  top:function(){ return z72P('package',180,170,46)+z72P('package',318,200,44,1) }};
Z72.bg.salon=function(){ var o=z72Wall('#FFEAF1','#EAD4DD',212,'#8A2F55'), i, m;
  o+=z72Sign(90,8,180,'TIỆM CẮT TÓC','#F0527A','#fff');
  [[38,50],[158,50]].forEach(function(q){ o+='<rect x="'+(q[0]+3)+'" y="'+(q[1]+4)+'" width="88" height="96" rx="16" fill="#000" opacity=".08"/><rect x="'+q[0]+'" y="'+q[1]+'" width="88" height="96" rx="16" fill="#D6ECFF" stroke="#fff" stroke-width="6"/>'+z71Glare(q[0]+6,q[1]+6,76,84); for(i=0;i<6;i++) o+='<circle cx="'+(q[0]+8+i*14.400)+'" cy="'+(q[1]-6)+'" r="3.200" fill="#FFE27A"/><circle cx="'+(q[0]+8+i*14.400)+'" cy="'+(q[1]-6)+'" r="6" fill="#FFE9A6" opacity=".4"/>' });
  o+='<rect x="28" y="152" width="232" height="7" rx="3" fill="#fff"/>'+z71D(28,159,232,3,.1)+z72P('lotion-bottle',134,128,24)+z72P('lotion-bottle',16,130,22)+z72P('scissors',242,132,20)+z72P('barber-pole',2,58,30);
  o+='<rect x="86" y="116" width="70" height="104" rx="18" fill="#8A6BFF"/><rect x="134" y="116" width="22" height="104" rx="11" fill="rgba(20,0,80,.18)"/>'+z71W(91,122,6,80,.3,3)+z71Plant(346,212,.8,'#F0527A');
  return o };
Z72.fg.salon={mid:function(){ var o='<path d="M90 176 Q120 164 150 176 L170 250 H70 Z" fill="#F4F7FC"/><path d="M150 176 L170 250 h-18 Z" fill="rgba(60,80,120,.12)"/><path d="M96 178 Q120 170 144 178" fill="none" stroke="rgba(60,80,120,.25)" stroke-width="1.600"/><rect x="66" y="184" width="14" height="46" rx="7" fill="#6E52E0"/><rect x="160" y="184" width="14" height="46" rx="7" fill="#6E52E0"/>'+z71W(68,186,4,30,.3,2);
    o+=z72Counter(280,166,84,'#C9809A','#F3B6CB')+'<rect x="300" y="140" width="38" height="26" rx="5" fill="#3B4A6B"/><rect x="305" y="145" width="28" height="11" rx="2" fill="#B8F5D2"><animate attributeName="opacity" values="1;.5;1" dur="1.800s" repeatCount="indefinite"/></rect>'; return o },
  top:function(){ return '<g transform="rotate(-24 172 108)">'+z72P('scissors',160,96,26)+'</g>' }};
Z72.bg.market=function(){ var o='<rect width="360" height="250" fill="#CDEBFF"/>'+z63Cloud(120,6,1,12)+z63Cloud(250,2,.8,9), i;
  o+='<path d="M0 150 V100 h40 v-16 h36 v22 h30 V88 h44 v24 h36 V96 h40 v-12 h44 v20 h40 V92 h50 v58 Z" fill="#B7D3F2"/><rect y="150" width="360" height="100" fill="#EADBC0"/><rect y="150" width="360" height="6" fill="#8A5A1E" opacity=".12"/><path d="M-20 250 L80 156 M110 250 L140 156 M250 250 L220 156 M380 250 L280 156" stroke="#8A5A1E" stroke-width="1.300" opacity=".12"/>';
  /* awnings */
  o+='<path d="M4 62 V160 M166 62 V160 M194 62 V160 M356 62 V160" stroke="#8A6A4A" stroke-width="4" stroke-linecap="round"/>';
  for(i=0;i<8;i++) o+='<path d="M'+(i*21.500)+' 22 h21.500 v34 q-10.750 12 -21.500 0 Z" fill="'+(i%2?'#fff':'#E2434B')+'"/>';
  for(i=0;i<8;i++) o+='<path d="M'+(188+i*21.500)+' 22 h21.500 v34 q-10.750 12 -21.500 0 Z" fill="'+(i%2?'#fff':'#12A26E')+'"/>';
  o+='<rect x="0" y="18" width="172" height="8" rx="3" fill="#B5343B"/><rect x="188" y="18" width="172" height="8" rx="3" fill="#0C7C54"/>'+z71W(0,26,172,5,.3)+z71W(188,26,172,5,.3)+z71D(0,62,172,8,.1)+z71D(188,62,172,8,.1);
  o+='<path d="M180 22 v36" stroke="#8A6A4A" stroke-width="2"/><rect x="152" y="58" width="56" height="26" rx="6" fill="#FFC83D"/><rect x="155" y="60" width="50" height="4" rx="2" fill="#fff" opacity=".4"/><text x="180" y="77" text-anchor="middle" font-size="15" font-weight="900" fill="#7A3E00" font-family="Nunito,sans-serif">CHỢ</text>';
  o+='<path d="M24 60 v12" stroke="#8A6A4A" stroke-width="1.500"/>'+z72P('banana',10,68,30)+'<path d="M148 60 v10" stroke="#8A6A4A" stroke-width="1.500"/>'+z72P('coconut',136,68,26);
  o+='<path d="M246 60 v22" stroke="#7A8CA8" stroke-width="2"/><circle cx="246" cy="94" r="13" fill="#fff" stroke="#7A8CA8" stroke-width="3"/><path d="M246 94 l5 -8" stroke="#E2434B" stroke-width="2" stroke-linecap="round"><animateTransform attributeName="transform" type="rotate" values="-20 246 94;25 246 94;-20 246 94" dur="3s" repeatCount="indefinite"/></path><path d="M246 107 v8 M232 115 h28 q-14 14 -28 0" fill="#C9D4E6" stroke="#7A8CA8" stroke-width="2"/>';
  return o };
Z72.fg.market={mid:function(){ var o='<rect x="0" y="166" width="170" height="84" fill="#B98556"/><path d="M0 190 h170 M0 214 h170 M42 166 v84 M106 166 v84" stroke="#8A5A36" stroke-width="2" opacity=".4"/><rect x="-4" y="158" width="178" height="11" rx="4" fill="#D9A777"/>'+z71Top(-4,158,178,[0,170],70);
    o+=z72P('watermelon',2,122,44)+z72P('pineapple',38,108,44)+z72P('peach',78,134,28)+z72P('grapes',128,126,36)+z72P('banana',100,128,34)+z72P('tangerine',60,138,28)+z72P('red-apple',24,140,26);
    o+='<rect x="194" y="168" width="170" height="82" fill="#4F86B0"/><path d="M194 196 h170 M194 222 h170" stroke="#2F5F86" stroke-width="2" opacity=".5"/><rect x="190" y="156" width="178" height="14" rx="5" fill="#DFF3FF"/><path d="M196 160 l6 4 l6 -4 l6 4 l6 -4 l6 4 l6 -4 l6 4 l6 -4 l6 4 l6 -4 l6 4 l6 -4 l6 4 l6 -4 l6 4 l6 -4 l6 4 l6 -4 l6 4 l6 -4 l6 4 l6 -4 l6 4 l6 -4 l6 4 l6 -4" fill="none" stroke="#fff" stroke-width="2"/>'+z71D(194,170,170,6,.16)+z71D(346,170,18,80,.1);
    o+=z72P('fish',196,128,38)+z72P('crab',236,132,32)+z72P('shrimp',268,134,28)+z72P('fish',324,130,34); return o },
  top:function(){ return z72P('leafy-green',226,180,28)+z72P('carrot',246,184,22)+z72P('basket',218,194,46,1) }};
var z63Bg72=z63Bg; z63Bg=function(k){ try{ if(Z72.bg[k]) return Z72.bg[k]() }catch(e){} return z63Bg72(k) };
var z63Fg72=z63Fg; z63Fg=function(k,when){ try{ if(Z72.fg[k]) return Z72.fg[k][when]?Z72.fg[k][when]():'' }catch(e){} return z63Fg72(k,when) };

/* ===== 73 · sentence builder stages 4 and 5 (time, dates, days · prices, dishes, age) and the animals board =====
   Data: data/scenes.json → build.times, dayn, months, wdays, whens, prices, dishes, ages, zoo.
   Builder: z64Data and z64Structs are wrapped; six new patterns bring the builder to 15 patterns in 5 stages.
   Animals: z73Zoo() — a farm picture to tap (word, "Đây là con …"), and a check with two kinds of question
   (see the animal, choose the word · hear the word, tap the animal). Saved in S.set.s63.ani like a scene. ===== */
var z64Data73=z64Data; z64Data=function(){ var D=z64Data73(), BD=(Z63.d&&Z63.d.build)||{};
  function L(k,f){ return (BD[k]||[]).map(f) }
  D.times=L('times',function(x){ return {k:x[0],en:x[1],art:x[0]} });
  D.dayn=L('dayn',function(x){ return {k:x[0],en:x[1],art:'ngày '+x[0]} });
  D.months=L('months',function(x){ return {k:x[0],en:x[1],art:x[0]} });
  D.wdays=L('wdays',function(x){ return {k:x[0],en:x[1],art:x[0]} });
  D.whens=L('whens',function(x){ return {k:x[0],en:x[1],be:x[2],art:x[0].toLowerCase()} });
  D.prices=L('prices',function(x){ return {k:x[0],en:x[1],art:x[0]} });
  D.dishes=L('dishes',function(x){ return {k:x[0],en:x[1],art:x[0]} });
  D.ages=L('ages',function(x){ return {k:x[0],en:x[1],art:'tuổi hai mươi'} });
  return D };
var z64Structs73=z64Structs; z64Structs=function(D){ var A=z64Structs73(D);
  function tail(f){ return f==='p'?', phải không?':'.' } function tEn(en,f){ return en+(f==='p'?', right?':'.') } function cap(t){ return t.charAt(0).toUpperCase()+t.slice(1) } function txt(k,o){ return o.k }
  if(!D.times||!D.times.length) return A;
  A.push({id:'gio',stage:4,t:'Bây giờ là mấy giờ?',en:'What time is it now?',c:'#2F7BF6',slots:['time'],forms:Z64F3,opts:{time:D.times},lab:{time:['Chọn giờ','pick a time']},txt:txt,pic:function(v){ return z64Art(v.time.art) },
    mk:function(v,f){ return f==='q'?{p:['Bây giờ là mấy giờ?'],en:'What time is it now?'}:{p:['Bây giờ là ',{s:'time'},tail(f)],en:tEn('It is '+v.time.en+' now',f)} }});
  A.push({id:'ngay',stage:4,t:'Hôm nay là ngày mấy?',en:'What is the date today?',c:'#F0527A',slots:['dayn','month'],forms:Z64F3,opts:{dayn:D.dayn,month:D.months},lab:{dayn:['Chọn ngày','pick the day'],month:['Chọn tháng','pick the month']},txt:function(k,o){ return k==='dayn'?'ngày '+o.k:o.k },pic:function(v){ return z64Art(v.dayn.art) },
    mk:function(v,f){ return f==='q'?{p:['Hôm nay là ngày mấy?'],en:'What is the date today?'}:{p:['Hôm nay là ',{s:'dayn'},' ',{s:'month'},tail(f)],en:tEn('Today is the '+v.dayn.en+' of '+v.month.en,f)} }});
  A.push({id:'thu',stage:4,t:'Hôm nay là thứ mấy?',en:'What day is it today?',c:'#12A26E',slots:['when','wday'],forms:Z64F3,opts:{when:D.whens,wday:D.wdays},lab:{when:['Chọn ngày','pick which day'],wday:['Chọn thứ','pick the weekday']},txt:txt,pic:function(v){ return z64Art(v.wday.art) },
    mk:function(v,f){ return f==='q'?{p:[{s:'when'},' là thứ mấy?'],en:'What day '+v.when.be+' '+(v.when.en==='today'?'it today':v.when.en)+'?'}:{p:[{s:'when'},' là ',{s:'wday'},tail(f)],en:tEn(cap(v.when.en)+' '+v.when.be+' '+v.wday.en,f)} }});
  A.push({id:'tien',stage:5,t:'Cái này bao nhiêu tiền?',en:'How much is this?',c:'#FF8A1F',slots:['thing','price'],forms:Z64F3,opts:{thing:D.things,price:D.prices},lab:{thing:['Chọn đồ vật','pick a thing'],price:['Chọn giá','pick a price']},txt:function(k,o){ return k==='thing'?cap(o.cl)+' '+o.k:o.k },pic:function(v){ return z64Art(v.thing.art) },
    mk:function(v,f){ var n=v.thing.en.replace(/^an? /,''); return f==='q'?{p:[{s:'thing'},' này bao nhiêu tiền?'],en:'How much is this '+n+'?'}:{p:[{s:'thing'},' này ',{s:'price'},tail(f)],en:tEn('This '+n+' is '+v.price.en,f)} }});
  A.push({id:'mon',stage:5,t:'Món này tên là gì?',en:'What is this dish called?',c:'#E2434B',slots:['dish'],forms:Z64F3,opts:{dish:D.dishes},lab:{dish:['Chọn món','pick a dish']},txt:txt,pic:function(v){ return z64Art(v.dish.art) },
    mk:function(v,f){ return f==='q'?{p:['Món này tên là gì?'],en:'What is this dish called?'}:{p:['Món này tên là ',{s:'dish'},tail(f)],en:tEn('This dish is called '+v.dish.k+' ('+v.dish.en+')',f)} }});
  A.push({id:'tuoi',stage:5,t:'Anh bao nhiêu tuổi?',en:'How old are you?',c:'#7C5CFC',slots:['pron','age'],forms:Z64F3,opts:{pron:D.pron,age:D.ages},lab:{pron:['Chọn người','pick who'],age:['Chọn tuổi','pick an age']},txt:txt,pic:function(v){ return z64Art(v.age.art) },
    mk:function(v,f){ var S=v.pron.en.replace(/ \(.*\)/,''), be=v.pron.be, lc=S==='You'||S==='They'||S==='He'||S==='She'?S.toLowerCase():S; return f==='q'?{p:[{s:'pron'},' bao nhiêu tuổi?'],en:'How old '+be+' '+lc+'?'}:{p:[{s:'pron'},' ',{s:'age'},' tuổi'+tail(f)],en:tEn(S+' '+be+' '+v.age.en+' years old',f)} }});
  return A };
/* ---- animals ---- */
var Z73POS={'chim':[296,46,34],'khỉ':[254,80,40],'voi':[288,124,64],'cọp':[224,150,52],'rắn':[316,200,38],'bò':[118,104,56],'trâu':[178,92,56],'ngựa':[56,124,54],'dê':[4,152,46],'heo':[146,172,48],'gà':[96,178,42],'chó':[192,208,48],'mèo':[250,224,42],'thỏ':[302,248,38],'vịt':[66,232,38],'cá':[124,254,34]};
function z73St(){ var a=S.set.s63||(S.set.s63={}); return a.ani||(a.ani={seen:{}}) }
function z73List(){ return (((Z63.d||{}).build||{}).zoo||[]).map(function(x){ return {k:x[0],vi:'con '+x[0],en:x[1],p:x[2],alt:x[3]||''} }) }
function z73Img(a){ return '<img class="z70i" src="img/p/'+a.p+'.webp" alt="" draggable="false">' }
function z73Svg(mini){ var o='<svg viewBox="0 0 360 300" class="z73svg">', L=z73List(), i;
  o+='<rect width="360" height="300" fill="#C9E9FF"/><circle cx="52" cy="40" r="20" fill="#FFD23F"/><circle cx="52" cy="40" r="30" fill="#FFE27A" opacity=".4"/>'+z63Cloud(120,14,1.1,12)+z63Cloud(210,34,.8,9);
  o+='<path d="M0 132 Q70 92 150 120 Q240 86 360 124 V300 H0 Z" fill="#A5DE8F"/><path d="M0 132 Q70 92 150 120 Q240 86 360 124" fill="none" stroke="#fff" stroke-width="4" opacity=".35"/><path d="M0 196 Q120 168 230 190 Q300 204 360 186 V300 H0 Z" fill="#84D07A"/><path d="M0 262 Q110 244 220 262 Q300 274 360 258 V300 H0 Z" fill="#6CC267"/>';
  /* barn */
  o+='<rect x="16" y="78" width="78" height="58" fill="#E2574B"/><rect x="72" y="78" width="22" height="58" fill="rgba(90,0,0,.16)"/><path d="M8 82 L55 46 L102 82 Z" fill="#B5343B"/><path d="M55 46 L102 82 H84 Z" fill="rgba(60,0,0,.2)"/><path d="M12 80 L55 48" stroke="#fff" stroke-width="2.500" opacity=".4"/><rect x="42" y="100" width="26" height="36" rx="2" fill="#7A2A26"/><path d="M42 100 L68 136 M68 100 L42 136" stroke="#fff" stroke-width="2.500"/><rect x="46" y="60" width="18" height="14" rx="2" fill="#FFF3D6" stroke="#fff" stroke-width="2"/>';
  /* fence, tree, pond */
  for(i=0;i<7;i++) o+='<rect x="'+(108+i*22)+'" y="150" width="5" height="22" rx="2" fill="#C98F4E"/>'; o+='<rect x="104" y="154" width="142" height="4" rx="2" fill="#E2AE6E"/><rect x="104" y="164" width="142" height="4" rx="2" fill="#E2AE6E"/>';
  o+='<rect x="304" y="96" width="12" height="96" rx="4" fill="#9A6A45"/><rect x="311" y="96" width="5" height="96" fill="rgba(0,0,0,.15)"/><path d="M308 118 Q286 112 270 118" fill="none" stroke="#9A6A45" stroke-width="7" stroke-linecap="round"/><circle cx="310" cy="66" r="42" fill="#2FB36F"/><circle cx="276" cy="86" r="24" fill="#2FB36F"/><circle cx="340" cy="90" r="26" fill="#27A062"/><path d="M324 28 Q352 46 346 84 Q360 78 356 100 Q336 108 326 94 Q344 70 324 28 Z" fill="rgba(0,60,30,.2)"/><path d="M284 46 Q296 30 316 30" fill="none" stroke="rgba(255,255,255,.5)" stroke-width="4" stroke-linecap="round"/>';
  o+='<ellipse cx="110" cy="266" rx="92" ry="26" fill="#5DB7EE"/><ellipse cx="110" cy="262" rx="92" ry="24" fill="#8FD3F7"/><path d="M50 258 q10 -5 20 0 M130 270 q10 -5 20 0 M90 250 q8 -4 16 0" fill="none" stroke="#fff" stroke-width="2.200" stroke-linecap="round" opacity=".8"/>';
  [[30,214,'#F0527A'],[20,236,'#FFC83D'],[226,280,'#fff'],[282,286,'#F0527A'],[344,226,'#FFC83D'],[190,268,'#7C5CFC']].forEach(function(f){ o+='<circle cx="'+f[0]+'" cy="'+f[1]+'" r="3.400" fill="'+f[2]+'"/><circle cx="'+f[0]+'" cy="'+f[1]+'" r="1.300" fill="#FFE27A"/>' });
  L.forEach(function(a,i){ var q=Z73POS[a.k]; if(!q) return; o+='<g class="z73a" data-i="'+i+'" data-k="'+a.k+'"><ellipse cx="'+(q[0]+q[2]/2)+'" cy="'+(q[1]+q[2]*.93)+'" rx="'+(q[2]*.36)+'" ry="'+(q[2]*.08)+'" fill="#000" opacity=".16"/><image href="img/p/'+a.p+'.webp" x="'+q[0]+'" y="'+q[1]+'" width="'+q[2]+'" height="'+q[2]+'"'+(mini?' pointer-events="none"':'')+'/></g>' });
  return o+'</svg>' }
function z73Tile(){ var st=z73St(), n=z73List().length; return h('button',{class:'z63m z73m',onclick:function(){ z73Zoo() }},[h('div',{class:'z63th',html:z73Svg(true)}),h('div',{class:'z63mt'},[h('b',{text:'Con vật'}),h('span',{text:'Animals · '+n+' animals · Đây là con gì?'}),st.best!=null?h('em',{text:'Check '+st.best+'%'}):null])]) }
function z73Zoo(mode){ z63Load(function(){ var L=z73List(), body=zOpen(), tok=Z.tok, st=z73St(); body.classList.add('z60b'); mode=mode||'see';
  function alive(){ return tok===Z.tok&&!$('#sheet').hidden }
  body.appendChild(h('div',{class:'sess-top'},[h('button',{class:'x',text:'‹ Scenes',onclick:function(){ z63Menu() }}),h('span',{class:'lbl',text:'Con vật · Animals'}),h('span',{style:'flex:1'}),h('button',{class:'x',text:'Close',onclick:closeSheet})]));
  var tabs=h('div',{class:'z62tabs'}); [['see','Khám phá','Explore'],['test','Kiểm tra','Check']].forEach(function(m){ tabs.appendChild(h('button',{'aria-pressed':String(m[0]===mode),onclick:function(){ z73Zoo(m[0]) }},[h('b',{text:m[1]}),h('small',{text:m[2]})])) }); body.appendChild(tabs);
  var stage=h('div',{class:'z60stage'}); body.appendChild(stage);
  if(mode==='see'){ var pic=h('div',{class:'z63pic z73pic',html:z73Svg(false)}), card=h('div',{class:'z73card'}), cnt=h('p',{class:'z60tip',style:'text-align:center'});
    function count(){ cnt.textContent=Object.keys(st.seen).length+' of '+L.length+' animals heard' }
    function pick(i){ var a=L[i]; [].forEach.call(pic.querySelectorAll('.z73a'),function(g){ g.classList.toggle('on',+g.getAttribute('data-i')===i) }); if(!st.seen[a.k]){ st.seen[a.k]=1; save() } count();
      card.innerHTML=''; card.appendChild(h('div',{class:'z73who'},[h('span',{class:'z73big',html:z73Img(a)}),h('div',{},[h('b',{text:a.vi}),h('span',{text:a.en+(a.alt?' · also: '+a.alt:'')})]),h('button',{class:'z73pl','aria-label':'Play',html:PLAY_ICON,onclick:function(){ zSay(a.vi) }})]));
      [['Đây là con gì?','What animal is this?'],['Đây là '+a.vi+'.','This is '+a.en+'.']].forEach(function(l){ card.appendChild(h('button',{class:'z73ln',onclick:function(){ zSay(l[0]) }},[h('span',{class:'pl',html:PLAY_ICON}),h('div',{},[h('b',{text:l[0]}),h('small',{text:l[1]})])])) });
      zSay(a.vi,{onend:function(){ if(alive()) setTimeout(function(){ if(alive()&&pic.querySelector('.z73a.on')&&+pic.querySelector('.z73a.on').getAttribute('data-i')===i) zSay('Đây là '+a.vi+'.') },250) }}) }
    card.appendChild(h('p',{class:'z62hint',style:'color:var(--muted);text-align:center;margin:0',text:'Tap an animal in the picture'}));
    pic.addEventListener('click',function(e){ var g=e.target.closest?e.target.closest('.z73a'):null; if(g) pick(+g.getAttribute('data-i')) });
    stage.appendChild(pic); stage.appendChild(card); stage.appendChild(cnt); count(); try{ stage.appendChild(z74SaveList(L.map(function(a){ return {vi:a.vi,en:a.en,xv:'Đây là '+a.vi+'.',xe:'This is '+a.en+'.'} }))) }catch(e){} }
  else { var q=shuffle(L.slice()).slice(0,10), qi=0, ok=0;
    function ask(){ if(qi>=q.length){ fin(); return } var a=q[qi], kind=qi%2?'pic':'word', done=false, miss=false, opts=shuffle([a].concat(shuffle(L.filter(function(x){ return x!==a })).slice(0,3)));
      stage.innerHTML=''; stage.setAttribute('data-a',a.k); stage.setAttribute('data-t',kind);
      stage.appendChild(h('div',{class:'z62q'},[h('div',{},kind==='word'?[h('b',{text:'Đây là con gì?'}),h('span',{text:'What animal is this?'})]:[h('b',{text:'Con nào?'}),h('span',{text:'Listen, then tap the animal you hear'})]),h('small',{text:(qi+1)+' / '+q.length})]));
      if(kind==='word') stage.appendChild(h('div',{class:'z73show',html:z73Img(a)}));
      else stage.appendChild(h('button',{class:'z60hear',style:'align-self:center',html:PLAY_ICON+'<span>Nghe lại · hear it again</span>',onclick:function(){ zSay(a.vi) }}));
      var g=h('div',{class:'z73opts '+kind}), rev=h('div',{class:'z62rev'});
      opts.forEach(function(o){ var b=h('button',{class:'z73o','data-k':o.k,html:kind==='pic'?z73Img(o):''}); if(kind==='word') b.appendChild(h('b',{text:o.vi}));
        b.onclick=function(){ if(done||b.classList.contains('wrong')) return; if(o===a){ done=true; b.classList.add('right'); ok+=miss?0:1; qi++; try{ z60Fx('ok') }catch(e){}
            rev.appendChild(h('div',{class:'z62wd'},[h('div',{class:'fcpic z12pic xs z70p',html:z73Img(a)}),h('div',{},[h('b',{text:'Đây là '+a.vi+'.'}),h('span',{text:'This is '+a.en+'.'})])])); zSay('Đây là '+a.vi+'.'); setTimeout(function(){ if(alive()) ask() },1900) }
          else { miss=true; try{ z60Fx('no') }catch(e){} try{ z60Shake(b) }catch(e){} b.classList.add('wrong') } }; g.appendChild(b) });
      stage.appendChild(g); stage.appendChild(rev); if(kind==='pic') zSay(a.vi) }
    function fin(){ var pct=Math.round(ok/q.length*100); st.n=(st.n||0)+1; if(!(st.best>=pct)) st.best=pct; save(); stage.innerHTML=''; stage.removeAttribute('data-a'); var stars=pct>=90?3:(pct>=65?2:1), sv=''; for(var i=0;i<3;i++) sv+='<svg viewBox="0 0 48 48" class="'+(i<stars?'on':'')+'" style="animation-delay:'+(i*.15)+'s"><path d="M24 4 l6 13 l14 2 l-10 10 l2.500 14 L24 36.500 L11.500 43 L14 29 L4 19 l14 -2 Z"/></svg>';
      stage.appendChild(h('div',{class:'z60end'},[h('div',{class:'z60stars',html:sv}),h('div',{class:'z60big',text:ok+' / '+q.length}),h('p',{class:'muted',text:pct>=90?'Giỏi lắm! You know your animals.':'Go back to Explore, tap them again, then try once more.'})]));
      if(stars===3) try{ stage.appendChild(z60Conf()) }catch(e){} stage.appendChild(h('button',{class:'btn primary wide',text:'Làm lại · again',onclick:function(){ z73Zoo('test') }})); stage.appendChild(h('button',{class:'btn wide',text:'All scenes',onclick:function(){ z63Menu() }})) }
    ask() } }) }
try{ Z60.extra.push(function(){ var L=z73List(); if(!L.length) return []; return [{id:'Sani',t:'Con vật',en:'Scene · Animals',words:L.map(function(a){ return {vi:a.vi,en:a.en,ex:'Đây là '+a.vi+'.',exen:'This is '+a.en+'.',pic:z73Img(a)} }),sents:L.map(function(a){ return {vi:'Đây là '+a.vi+'.',en:'This is '+a.en+'.'} })}] }) }catch(e){}

/* ===== 74 · thinking over tapping (after the "Language Apps Reviewed by a Linguist" video Ben sent), and a cleaner way in =====
   (1) Games: one switch for what the answers show — pictures + English, English only, or pictures only (S.set.help74).
   (2) "+ Save to my cards" in scenes, animals, the builder, the end of a game and the Saigon boards (goes into S.set.myc13,
       the same place as "Từ của tôi · my own words", so the teacher sees what students add).
   (3) "Câu của tôi · my own sentence": optional, never blocks (S.set.own74).
   (4) Ôn tập · review quiz: old words in four kinds of question (S.set.rv74).
   (5) Sài Gòn: signs, menu, places, the Saigon way of saying things (data/saigon.json, S.set.sg74).
   (6) Home: one tidy row under the lesson (Review, Saigon, Cards, + my word, Find anything). "Find anything" lists every part
       of the app in groups, with a search box; the More page gets the same search box. Nothing was removed. ===== */
var Z74={sg:null};
function z74InFC(vi){ try{ var v=String(vi).toLowerCase(); return FC.some(function(c){ return c.vi.toLowerCase()===v }) }catch(e){ return false } }
function z74Save(vi,en,xv,xe){ vi=String(vi||'').normalize('NFC').trim(); if(!vi||z74InFC(vi)) return false; S.set.myc13=S.set.myc13||[]; S.set.myc13.push({id:'my'+Date.now().toString(36)+(S.set.myc13.length%36).toString(36),vi:vi,en:en||'',xv:xv||'',xe:xe||'',t:Date.now(),src:'app'}); try{ z13Mine() }catch(e){} save(); return true }
function z74SaveBtn(vi,en,xv,xe,label){ var have=z74InFC(vi), b=h('button',{class:'chip z74sv',text:have?'In my cards ✓':(label||'+ Save to my cards')}); if(have) b.disabled=true; b.onclick=function(ev){ try{ ev.stopPropagation() }catch(e){} z74Save(vi,en,xv,xe); b.textContent='Saved ✓'; b.disabled=true }; return b }
function z74SaveList(items,label){ items=(items||[]).filter(function(x){ return x&&x.vi }); var d=h('details',{class:'z74list'},[h('summary',{text:(label||'+ Lưu từ · save words to my cards')+' ('+items.length+')'})]); items.forEach(function(it){ d.appendChild(h('div',{class:'z74row'},[h('div',{},[h('b',{text:it.vi}),h('span',{text:it.en||''})]),z74SaveBtn(it.vi,it.en,it.xv,it.xe,'+ Save')])) }); return d }
/* (1) what the answers show */
function z74Help(){ return S.set.help74||'both' }
var z60Has74=z60Has; z60Has=function(vi){ try{ if(z74Help()==='en'){ var b=$('#sheet-body'); if(b&&b.classList.contains('z60play')) return false } }catch(e){} return z60Has74(vi) };
var z60Shell74=z60Shell; z60Shell=function(g,set,total){ var sh=z60Shell74(g,set,total); try{ $('#sheet-body').classList.toggle('z74pic',z74Help()==='pic') }catch(e){} return sh };
var z60Menu74=z60Menu; z60Menu=function(setId){ z60Menu74(setId); try{ var body=$('#sheet-body'), grid=body.querySelector('.z60grid'); if(!grid||body.querySelector('.z74help')) return; var row=h('div',{class:'z74help'},[h('span',{class:'lbl',text:'Gợi ý · what the answers show'})]), r=h('div',{class:'z74seg'});
    [['both','Hình + English','pictures and English'],['en','English','no picture hints'],['pic','Hình','pictures, no English']].forEach(function(o){ r.appendChild(h('button',{'aria-pressed':String(z74Help()===o[0]),'data-k':o[0],onclick:function(){ S.set.help74=o[0]; save(); [].forEach.call(r.children,function(c){ c.setAttribute('aria-pressed',String(c.getAttribute('data-k')===o[0])) }) }},[h('b',{text:o[1]}),h('small',{text:o[2]})])) });
    row.appendChild(r); body.insertBefore(row,grid) }catch(e){} };
var z60End74=z60End; z60End=function(g,set,st,secs){ z60End74(g,set,st,secs); try{ var items=(set.words||[]).filter(function(w){ return !z74InFC(w.vi) }).map(function(w){ return {vi:w.vi,en:w.en,xv:w.ex||'',xe:w.exen||''} }); if(items.length) $('#sheet-body').appendChild(z74SaveList(items)) }catch(e){} };
/* (3) my own sentence — optional */
function z74Own(from,hint,skip){ var L=S.set.own74||(S.set.own74=[]), ta=h('textarea',{rows:2,placeholder:'Viết một câu về bạn · one sentence about you, in Vietnamese',autocapitalize:'off',autocomplete:'off'}), msg=h('p',{class:'small muted',text:hint||'One true sentence about your own life, with the words from here. Say it out loud too. Thầy Tâm will see it.'}), list=h('div',{class:'z74mine'}), row=h('div',{class:'row'}), box=h('div',{class:'panel z74own'},[h('div',{class:'z74oh'},[h('b',{text:'Câu của tôi · my own sentence'}),h('span',{text:'optional'})]),msg,ta,row,list]);
  function draw(){ list.innerHTML=''; L.slice(-3).reverse().forEach(function(o){ list.appendChild(h('button',{class:'z74ms',onclick:function(){ zSay(o.vi) }},[h('span',{html:PLAY_ICON}),h('i',{text:o.vi})])) }) }
  row.appendChild(h('button',{class:'btn primary',text:'Lưu · save for Thầy Tâm',onclick:function(){ var v=ta.value.normalize('NFC').trim(); if(v.length<3){ msg.textContent='Write your sentence first. Or leave it: this part is optional.'; return } L.push({t:Date.now(),vi:v.slice(0,200),from:from||''}); if(L.length>120) L.splice(0,L.length-120); save(); try{ accPush(true) }catch(e){} ta.value=''; msg.textContent='Saved ✓  Now say it out loud twice.'; draw() }}));
  if(skip) row.appendChild(h('button',{class:'btn',text:'Bỏ qua · skip',onclick:function(){ box.remove() }}));
  draw(); return box }
function z74Mine(){ var body=zOpen(), L=S.set.own74||[]; body.classList.add('z60b'); body.appendChild(zTop('Câu của tôi · my own sentences',null,null)); body.appendChild(z74Own('My sentences')); var box=h('div',{class:'stack'}); L.slice().reverse().forEach(function(o){ box.appendChild(h('button',{class:'z73ln',onclick:function(){ zSay(o.vi) }},[h('span',{class:'pl',html:PLAY_ICON}),h('div',{},[h('b',{text:o.vi}),h('small',{text:(o.from||'')+' · '+new Date(o.t).toLocaleDateString()})])])) }); if(!L.length) box.appendChild(h('p',{class:'z60tip',text:'Nothing yet. Your sentences from scenes, the builder and the review show up here.'})); body.appendChild(box) }
var z63Scene74=z63Scene; z63Scene=function(id,mode){ z63Scene74(id,mode); try{ var sc=Z63.d.scenes.filter(function(x){ return x.id===id })[0], body=$('#sheet-body'); if(!sc||!body||body.querySelector('.z74own')) return; var cur=0; [].forEach.call(body.querySelectorAll('.z62tabs button'),function(b,i){ if(b.getAttribute('aria-pressed')==='true') cur=i }); if(cur===1) return;
    var items=sc.people.map(function(p){ return {vi:p.k,en:p.en,xv:'Đây là '+z63Lc(p.subj)+'.',xe:'This is '+z63Lc(p.ens)+'.'} }).concat(sc.actions.map(function(a){ return {vi:a.k,en:a.en,xv:'',xe:''} }));
    body.appendChild(z74SaveList(items)); body.appendChild(z74Own('Scene: '+sc.vi,'Who is in your life, and what are they doing? One true sentence, like “Bạn tôi đang uống cà phê.” Say it out loud too. Thầy Tâm will see it.')) }catch(e){} };
/* (4) review quiz */
function z74Pool(){ var out=[], seen={}, d=(S.set.k27&&S.set.k27.d)||{}, n=0;
  function add(vi,en,xv,xe,src){ var k=String(vi||'').toLowerCase(); en=String(en||'').split(';')[0].trim(); if(!k||!en||seen[k]) return; seen[k]=1; out.push({vi:vi,en:en,xv:xv||'',xe:xe||'',src:src,o:n++}) }
  try{ Z27.units.forEach(function(u){ if(d[u.id]) (u.w||[]).forEach(function(w){ add(w[0],w[1],w[2],w[3],'lesson') }) }) }catch(e){}
  try{ var s63=S.set.s63||{}; ((Z63.d&&Z63.d.scenes)||[]).forEach(function(sc){ if(!s63[sc.id]) return; sc.people.forEach(function(p){ add(p.k,p.en,'Đây là '+z63Lc(p.subj)+'.','This is '+z63Lc(p.ens)+'.','scene') }); sc.actions.forEach(function(a){ add(a.k,a.en,'','','scene') }) }); if(s63.ani) z73List().forEach(function(a){ add(a.vi,a.en,'Đây là '+a.vi+'.','This is '+a.en+'.','animals') }) }catch(e){}
  try{ (S.set.myc13||[]).forEach(function(w){ add(w.vi,w.en,w.xv,w.xe,'mine') }) }catch(e){}
  try{ var sg=(S.set.sg74||{}).seen||{}; ((Z74.sg||{}).boards||[]).forEach(function(b){ b.items.forEach(function(it){ if(sg[it[0]]) add(it[0],it[1],it[3],it[4],'saigon') }) }) }catch(e){}
  if(out.length<8) try{ (Z27.units[0].w||[]).forEach(function(w){ add(w[0],w[1],w[2],w[3],'lesson') }) }catch(e){}
  return out }
function z74Parts(xv){ var p=[]; try{ p=z60Chunks(xv).parts||[] }catch(e){} if(!p.length) p=String(xv).replace(/[.?!…]+$/,'').split(/\s+/); return p.map(function(x){ return typeof x==='string'?x:(x.t||x.vi||String(x)) }) }
function z74Review(o){ o=(o&&o.pool)?o:{}; /* v81: o = {pool,R,title,n,done,back} runs the same quiz on a given set of items (the lesson quiz). With no o it is the review quiz, as before. */ z63Load(function(){ var P=o.pool||z74Pool(), R=o.R||S.set.rv74||(S.set.rv74={n:0,miss:{}}), body=zOpen(), tok=Z.tok; R.miss=R.miss||{}; body.classList.add('z60b');
  function alive(){ return tok===Z.tok&&!$('#sheet').hidden }
  body.appendChild(h('div',{class:'sess-top'},[h('span',{class:'lbl',text:o.title||'Ôn tập · Review'}),h('span',{style:'flex:1'}),h('button',{class:'x',text:'Close',onclick:closeSheet})]));
  var stage=h('div',{class:'z60stage'}); body.appendChild(stage);
  if(P.length<4){ stage.appendChild(h('div',{class:'panel'},[h('p',{text:'Finish your first lesson and the review opens with its words.'}),h('button',{class:'btn primary wide',text:'OK',onclick:closeSheet})])); return }
  var q=P.map(function(x){ return {x:x,s:(R.miss[x.vi]||0)*3+Math.random()*2+(1-x.o/P.length)} }).sort(function(a,b){ return b.s-a.s }).slice(0,o.n||12).map(function(a){ return a.x }); q=shuffle(q);
  var qi=0, ok=0, missed=[];
  function others(it,n){ return z117Pick(it,shuffle(P.filter(function(x){ return x!==it&&x.en!==it.en&&x.vi.toLowerCase()!==it.vi.toLowerCase() })),n) }
  function kindOf(it,i){ var parts=it.xv?z74Parts(it.xv):[], hasW=it.xv&&it.xv.toLowerCase().indexOf(it.vi.toLowerCase())>=0&&it.xv.split(/\s+/).length>=3, k=['hear','gap','pick','order'][i%4]; if(k==='gap'&&!hasW) k='pick'; if(k==='order'&&!(parts.length>=3&&parts.length<=8)) k='hear'; return k }
  function ask(){ if(qi>=q.length){ fin(); return } var it=q[qi], kind=kindOf(it,qi), done=false, miss=false, rev=h('div',{class:'z62rev'});
    function right(){ done=true; ok+=miss?0:1; if(miss){ missed.push(it); R.miss[it.vi]=(R.miss[it.vi]||0)+1 } else if(R.miss[it.vi]){ R.miss[it.vi]--; if(R.miss[it.vi]<=0) delete R.miss[it.vi] } qi++; try{ z60Fx('ok') }catch(e){}
      var wd=h('div',{class:'z62wd'}); try{ if(z70Has(it.vi)) wd.appendChild(z12Pic(it.vi,'xs')) }catch(e){} wd.appendChild(h('div',{},[h('b',{text:it.vi+' = '+it.en}),h('span',{text:it.xv||''})])); rev.appendChild(wd); zSay(it.xv&&kind!=='hear'&&kind!=='pick'?it.xv:it.vi); setTimeout(function(){ if(alive()) ask() },1900) }
    function wrong(el){ miss=true; try{ z60Fx('no') }catch(e){} try{ z60Shake(el) }catch(e){} }
    var Q={hear:['Nghe · nghĩa là gì?','Listen. What does it mean?'],pick:['Tiếng Việt là gì?','How do you say it in Vietnamese?'],gap:['Từ nào còn thiếu?','Which word is missing?'],order:['Xếp lại câu','Put the sentence in order']}[kind];
    stage.innerHTML=''; stage.setAttribute('data-t',kind); stage.setAttribute('data-a',kind==='order'?z74Parts(it.xv).join(' '):it.vi);
    stage.appendChild(h('div',{class:'z62q'},[h('div',{},[h('b',{text:Q[0]}),h('span',{text:Q[1]})]),h('small',{text:(qi+1)+' / '+q.length})]));
    if(kind==='order'){ var parts=z74Parts(it.xv), line=h('div',{class:'z74line'}), bank=h('div',{class:'z74bank'}), put=[];
      stage.appendChild(h('p',{class:'z74clue',text:it.xe||it.en})); stage.appendChild(line); stage.appendChild(bank);
      shuffle(parts.map(function(w,i){ return {w:w,i:i} })).forEach(function(o){ var b=h('button',{class:'z74w','data-i':String(o.i),text:o.w}); b.onclick=function(){ if(done||b.disabled) return; b.disabled=true; put.push(o); line.appendChild(h('span',{text:o.w}));
          if(put.length===parts.length){ if(put.map(function(x){ return x.w }).join(' ')===parts.join(' ')){ line.classList.add('right'); right() } else { wrong(line); setTimeout(function(){ if(!alive()||done) return; put=[]; line.innerHTML=''; [].forEach.call(bank.children,function(c){ c.disabled=false }) },700) } } }; bank.appendChild(b) }) }
    else { var opts=shuffle([it].concat(others(it,3)));
      if(kind==='hear') stage.appendChild(h('button',{class:'z60hear',style:'align-self:center',html:PLAY_ICON+'<span>Nghe lại · hear it again</span>',onclick:function(){ zSay(it.vi) }}));
      else if(kind==='pick'){ var c=h('div',{class:'z74clue big'}); try{ if(z74Help()!=='en'&&z70Has(it.vi)&&!(z74Help()==='pic'&&z83Vague(it.vi))) c.appendChild(z12Pic(it.vi,'sm')) }catch(e){} if(!(z74Help()==='pic'&&c.firstChild)) c.appendChild(h('b',{text:it.en})); stage.appendChild(c) }
      else { var ix=it.xv.toLowerCase().indexOf(it.vi.toLowerCase()); stage.appendChild(h('div',{class:'z74clue big'},[h('b',{text:it.xv.slice(0,ix)+'_____'+it.xv.slice(ix+it.vi.length)}),h('span',{text:it.xe||''})])) }
      var g=h('div',{class:'z73opts word'}); opts.forEach(function(o){ var b=h('button',{class:'z73o z74o','data-k':o.vi},[h('b',{text:kind==='hear'?o.en:o.vi})]); b.onclick=function(){ if(done||b.classList.contains('wrong')) return; if(o===it){ b.classList.add('right'); right() } else { b.classList.add('wrong'); wrong(b) } }; g.appendChild(b) }); stage.appendChild(g);
      if(kind==='hear') zSay(it.vi) }
    stage.appendChild(rev) }
  function fin(){ var pct=Math.round(ok/q.length*100); R.n=(R.n||0)+1; if(!(R.best>=pct)) R.best=pct; R.last=pct; R.t=Date.now(); try{ if(o.done) o.done(ok,q.length,pct) }catch(e){} save(); try{ accPush(true) }catch(e){} stage.innerHTML=''; stage.removeAttribute('data-a'); stage.removeAttribute('data-t');
    var stars=pct>=90?3:(pct>=65?2:1), sv=''; for(var i=0;i<3;i++) sv+='<svg viewBox="0 0 48 48" class="'+(i<stars?'on':'')+'" style="animation-delay:'+(i*.15)+'s"><path d="M24 4 l6 13 l14 2 l-10 10 l2.500 14 L24 36.500 L11.500 43 L14 29 L4 19 l14 -2 Z"/></svg>';
    stage.appendChild(h('div',{class:'z60end'},[h('div',{class:'z60stars',html:sv}),h('div',{class:'z60big',text:ok+' / '+q.length}),h('p',{class:'muted',text:pct>=90?'Nhớ tốt lắm! These words are staying with you.':'The ones you missed come back first next time.'})]));
    if(missed.length){ stage.appendChild(h('span',{class:'lbl',text:'Xem lại · look at these again'})); missed.forEach(function(it){ stage.appendChild(h('button',{class:'z73ln',onclick:function(){ zSay(it.xv||it.vi) }},[h('span',{class:'pl',html:PLAY_ICON}),h('div',{},[h('b',{text:it.vi+' = '+it.en}),h('small',{text:it.xv?(it.xv+'  '+(it.xe||'')):''})])])) }) }
    if(o.back) stage.appendChild(h('button',{class:'btn primary wide z81back',text:'‹ Về bài học · back to the lesson',onclick:function(){ try{ o.back() }catch(e){} }}));
    stage.appendChild(z74Own(o.pool?'Lesson quiz':'Review','Pick one word from this round and say something true about you with it. Thầy Tâm will see it.',true));
    stage.appendChild(h('button',{class:'btn primary wide',text:'Làm lại · another round',onclick:function(){ z74Review() }})); stage.appendChild(h('button',{class:'btn wide',text:'Xong · done',onclick:closeSheet})) }
  ask() }) }
/* (5) Saigon in real life */
function z74SgLoad(cb){ if(Z74.sg){ cb&&cb(); return } fetch('data/saigon.json').then(function(r){ return r.json() }).then(function(j){ Z74.sg=j; cb&&cb() }).catch(function(){ Z74.sg={boards:[]}; cb&&cb() }) }
function z74SgPic(it){ return /^(ok|no|info|warn)$/.test(it[5])?'':z70Slug(it[5]) }
function z74Saigon(bid){ z74SgLoad(function(){ var body=zOpen(), D=Z74.sg.boards||[], st=S.set.sg74||(S.set.sg74={seen:{}}); st.seen=st.seen||{}; body.classList.add('z60b');
  var B=D.filter(function(b){ return b.id===bid })[0];
  if(!B){ body.appendChild(zTop('Sài Gòn · in real life',null,null)); body.appendChild(h('div',{class:'stack',style:'gap:2px'},[h('h1',{text:'Saigon, outside the app'}),h('p',{class:'muted',text:'Words you will read and hear on the street today. Tap, listen, then go and use one.'})]));
    var g=h('div',{class:'z74sgm'}); D.forEach(function(b){ var n=b.items.filter(function(it){ return st.seen[it[0]] }).length; g.appendChild(h('button',{class:'z74sgt',style:'--c:'+b.c,onclick:function(){ z74Saigon(b.id) }},[h('span',{class:'pi',html:z70Slug(b.p)}),h('b',{text:b.t}),h('span',{text:b.en}),h('small',{text:n+' / '+b.items.length+' heard'})])) }); body.appendChild(g);
    body.appendChild(h('p',{class:'z60tip',text:'Thầy Tâm has not checked these yet. If someone in Saigon says it another way, trust them and tell your teacher.'})); return }
  body.appendChild(h('div',{class:'sess-top'},[h('button',{class:'x',text:'‹ Sài Gòn',onclick:function(){ z74Saigon() }}),h('span',{class:'lbl',text:B.t+' · '+B.en}),h('span',{style:'flex:1'}),h('button',{class:'x',text:'Close',onclick:closeSheet})]));
  body.appendChild(h('p',{class:'muted',text:B.intro||''})); var list=h('div',{class:'z74sgl'});
  B.items.forEach(function(it){ var more=h('div',{class:'z74sgx',hidden:true}), pic=z74SgPic(it), row=h('div',{class:'z74sgi'+(st.seen[it[0]]?' seen':''),'data-k':it[0]});
    var head=h('button',{class:'z74sgh',onclick:function(){ var was=more.hidden; [].forEach.call(list.querySelectorAll('.z74sgx'),function(x){ x.hidden=true }); more.hidden=!was; if(!st.seen[it[0]]){ st.seen[it[0]]=1; save(); row.classList.add('seen') } zSay(it[0]) }},[pic?h('span',{class:'pi',html:pic}):h('span',{class:'z74plate '+it[5],text:it[0]}),h('div',{},[pic?h('b',{text:it[0]}):null,h('span',{text:it[1]})]),h('span',{class:'pl',html:PLAY_ICON})]);
    try{ var ph=z75Photo(it[6]); if(ph){ more.appendChild(ph); row.classList.add('hasph'); head.appendChild(h('span',{class:'z75cam',title:'Real photo',html:z70Slug('camera')})) } }catch(e){}
    if(it[2]) more.appendChild(h('p',{class:'small',text:it[2]}));
    if(it[3]) more.appendChild(h('button',{class:'z73ln',onclick:function(){ zSay(it[3]) }},[h('span',{class:'pl',html:PLAY_ICON}),h('div',{},[h('b',{text:it[3]}),h('small',{text:it[4]||''})])]));
    more.appendChild(z74SaveBtn(it[0],it[1],it[3],it[4])); row.appendChild(head); row.appendChild(more); list.appendChild(row) });
  body.appendChild(list); try{ var cr=z75Credits(B); if(cr) body.appendChild(cr) }catch(e){}
  body.appendChild(h('button',{class:'btn primary wide',text:'Chơi với các từ này · play games with these words',onclick:function(){ z60Menu('G'+B.id) }}));
  body.appendChild(z74Own('Saigon: '+B.t,'Where did you see or hear one of these today? Write one sentence. Thầy Tâm will see it.')) }) }
try{ Z60.extra.push(function(){ return ((Z74.sg||{}).boards||[]).map(function(b){ return {id:'G'+b.id,t:b.t,en:'Sài Gòn · '+b.en,words:b.items.map(function(it){ return {vi:it[0],en:it[1],ex:it[3]||'',exen:it[4]||'',pic:z74SgPic(it)||undefined} }),sents:b.items.filter(function(it){ return it[3]&&it[3].split(/\s+/).length>=3 }).map(function(it){ return {vi:it[3],en:it[4]} })} }) }) }catch(e){}
z74SgLoad();
/* (6) a cleaner way in */
function z74Items(){ function H(v){ return function(){ try{ closeSheet() }catch(e){} location.hash=v } } function F(f){ return function(){ try{ f() }catch(e){} } }
  return [
  ['Mỗi ngày · every day',[
    ['Bài hôm nay','Today’s lesson','today lesson teacher plan homework','spiral-calendar',H('home')],
    ['Âm','Letters and sounds','alphabet abc tones vowels sound board test pronunciation','speaker-high-volume',F(function(){ z62Menu() })],
    ['Cảnh','Scenes','scene who is this people family cafe market hospital school tap picture','people-hugging',F(function(){ z63Menu() })],
    ['Con vật','Animals','animals farm dog cat con vat','dog',F(function(){ z73Zoo() })],
    ['Mẫu câu','Build sentences','sentence builder patterns grammar time price age mau cau','puzzle-piece',F(function(){ z64Build() })],
    ['Trò chơi','Games','games match up flash cards unjumble find gap listen tro choi','video-game',F(function(){ z60Menu() })],
    ['Truyện','Stories','stories read listen tap word truyen','open-book',F(function(){ z61List() })],
    ['Nghe','Listening','listening ears shadow nghe','headphone',F(function(){ z60Ears() })],
    ['Ôn tập','Review quiz','review quiz old words test mixed on tap','clipboard',F(function(){ z74Review() })],
    ['Sài Gòn','Saigon in real life','saigon signs menu places northern southern real life street','cityscape',F(function(){ z74Saigon() })]]],
  ['Luyện thêm · extra practice',[
    ['Thẻ','Cards','cards flashcards decks levels spaced the','card-index',H('fc')],
    ['Nói','Speak: questions and answers','speak speaking questions answers chat ai noi','microphone',H('quest')],
    ['Bài âm','Sound lessons','sound lessons vowels spelling mouth guide','ear',H('van')],
    ['Dấu','Tones','tones six marks dau','musical-notes',H('tones')],
    ['Viết','Write it, say it','write writing viet','pencil',F(function(){ z10Write() })],
    ['Nghe kỹ','Sharp ears','sharp ears minimal pairs','ear',F(function(){ zEar10() })],
    ['Luyện tập','The Practice page','practice page all luyen tap','books',H('prac')]]],
  ['Của tôi · mine',[
    ['+ Từ của tôi','Add my own word','add word my own vocabulary vocab new word tu cua toi','pencil',F(function(){ z13AddWord() })],
    ['Câu của tôi','My own sentences','my own sentences cau cua toi','memo',F(function(){ z74Mine() })],
    ['Tiến độ','Progress','progress percent streak tien do','chart-increasing',H('prog')],
    ['Ghi âm','My recordings and teacher notes','recordings teacher notes ghi am','studio-microphone',H('teach')],
    ['Câu trả lời của tôi','My answers','my answers about me','memo',F(function(){ zOpenMe() })],
    ['Thêm truyện','Add a story or text','add story text import','books',F(function(){ zAddStory() })]]],
  ['Trợ giúp · help and settings',[
    ['Hướng dẫn','How the app works','guide help how huong dan','compass',F(function(){ z57Guide() })],
    ['Ngoại tuyến','Offline: use it with no internet','offline plane airplane flight no internet wifi ngoai tuyen','airplane',F(function(){ z76Sheet() })],
    ['Cài đặt','Settings: voice, speed, look','settings voice speed look bright night cai dat','gear',F(function(){ openSettings() })]]],
  ['Cũ hơn · older tools',[
    ['Thư viện','Library: game path, class sheets, older drills','library old thu vien','card-file-box',H('today')],
    ['Trò chơi cũ','Older picture games','old games sorting rapid','game-die',F(function(){ z10Games() })]]]] }
function z74Bare(t){ return String(t).normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D').toLowerCase() }
function z74FindInto(el,full){ var G=z74Items(), inp=h('input',{type:'search',class:'z74q',placeholder:'Tìm · find anything (cards, tones, games …)',autocomplete:'off','aria-label':'Find anything'}), out=h('div',{class:'z74res'});
  function rowOf(it){ return h('button',{class:'z74it',onclick:it[4]},[h('span',{class:'pi',html:z70Slug(it[3])}),h('div',{},[h('b',{text:it[0]}),h('span',{text:it[1]})])]) }
  function draw(){ var qv=z74Bare(inp.value.trim()); out.innerHTML=''; if(qv){ var hits=[]; G.forEach(function(g){ g[1].forEach(function(it){ if(z74Bare(it[0]+' '+it[1]+' '+it[2]).indexOf(qv)>=0) hits.push(it) }) }); if(!hits.length) out.appendChild(h('p',{class:'z60tip',text:'Nothing with that name. Try another word, like “cards” or “tones”.'})); hits.forEach(function(it){ out.appendChild(rowOf(it)) }); return }
    if(!full) return; G.forEach(function(g,gi){ var last=gi===G.length-1, box=last?h('details',{class:'z74grp'},[h('summary',{text:g[0]})]):h('div',{class:'z74grp'},[h('span',{class:'lbl',text:g[0]})]); g[1].forEach(function(it){ box.appendChild(rowOf(it)) }); out.appendChild(box) }) }
  inp.addEventListener('input',draw); el.appendChild(inp); el.appendChild(out); draw() }
function z74Find(){ var body=zOpen(); body.classList.add('z60b'); body.appendChild(zTop('Tất cả · everything',null,null)); z74FindInto(body,true) }
var z59Hub74=z59Hub; z59Hub=function(){ z59Hub74(); try{ var m=document.querySelector('#z-hub .z59more'); if(!m) return; m.innerHTML=''; m.classList.add('z74strip'); var rv=S.set.rv74||{}, due=!rv.t||(Date.now()-rv.t)>6*864e5;
    [['rev','Ôn tập',due?'Review · due':'Review quiz',function(){ z74Review() },'clipboard'],['sg','Sài Gòn','Real life',function(){ z74Saigon() },'cityscape'],['fc','Thẻ','Cards',function(){ location.hash='fc' },'card-index'],['add','+ Từ','Add my word',function(){ z13AddWord() },'pencil'],['all','Tất cả','Find anything',function(){ z74Find() },'magnifying-glass-tilted-left']].forEach(function(x){ m.appendChild(h('button',{class:'z74b z74-'+x[0]+(x[0]==='rev'&&due?' due':''),onclick:x[3]},[h('span',{class:'pi',html:z70Slug(x[4])}),h('b',{text:x[1]}),h('small',{text:x[2]})])) }) }catch(e){} };
var z7RenderMore74=z7RenderMore; z7RenderMore=function(){ z7RenderMore74(); try{ var el=$('#z-more'); if(!el||el.querySelector('.z74q')) return; var box=h('div',{class:'z74mf'}); z74FindInto(box,false); box.appendChild(h('button',{class:'chip',text:'Xem tất cả · see everything in one list',onclick:function(){ z74Find() }})); el.insertBefore(box,el.firstChild) }catch(e){} };

/* ===== 75 · real photos on the Saigon boards =====
   An item in data/saigon.json may carry a 7th field {f: file name on Wikimedia Commons, by: author, lic: licence}. The photo is
   loaded from Commons (not copied into the app), with the author, the licence and a link to its page under it. If it does not load,
   the photo block removes itself and the item looks as before. */
function z75Url(f,w){ return 'https://commons.wikimedia.org/wiki/Special:FilePath/'+encodeURIComponent(f)+'?width='+(w||960) }
function z75Page(f){ return 'https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(String(f).replace(/ /g,'_')) }
function z75Photo(p){ if(!p||!p.f) return null; var fig=h('figure',{class:'z75fig'}), img=h('img',{src:z75Url(p.f,960),alt:'',loading:'lazy',referrerpolicy:'no-referrer'}); img.onerror=function(){ try{ fig.remove() }catch(e){} }; fig.appendChild(img);
  fig.appendChild(h('figcaption',{},[h('a',{href:z75Page(p.f),target:'_blank',rel:'noopener',text:'Ảnh thật · real photo: '+p.by+' · '+p.lic+' · Wikimedia Commons'})])); return fig }
function z75Credits(B){ var L=B.items.filter(function(it){ return it[6]&&it[6].f }); if(!L.length) return null; var d=h('details',{class:'z74list'},[h('summary',{text:'Ảnh · photo credits ('+L.length+')'})]); L.forEach(function(it){ d.appendChild(h('div',{class:'z74row'},[h('div',{},[h('b',{text:it[0]}),h('span',{text:it[6].by+' · '+it[6].lic+' · Wikimedia Commons'})]),h('a',{class:'chip',href:z75Page(it[6].f),target:'_blank',rel:'noopener',text:'Source'})])) }); return d }

/* ===== 76 · offline: the practice parts work with no internet (Ben, 18 Nov: "If I was on the plane no Wi-Fi could I use this app?")
   sw.js keeps the app, its data, pictures and sound bundles on the device. data/offline.json is the list (src/tools/offline_list.py).
   The page registers sw.js, sends it the list once it is online, and shows where it stands: a chip on Home, a bar when offline,
   and a sheet (Find anything → Ngoại tuyến). Nothing here touches /api/: sync, recordings and AI chat wait for the internet.
   Add ?nosw=1 to the address to switch it off and clear the saved copy. ===== */
var Z76={st:null,cb:null,busy:false};
function z76Can(){ try{ return 'serviceWorker' in navigator && (location.protocol==='https:'||location.hostname==='localhost'||location.hostname==='127.0.0.1') }catch(e){ return false } }
function z76Ready(){ var o=S.set.off76; return !!(o&&o.t&&!o.fail) }
function z76Save(cb){ if(!z76Can()){ cb&&cb({err:'This browser cannot save the app for offline use.'}); return } if(Z76.busy){ Z76.cb=cb||Z76.cb; return } Z76.busy=true; Z76.cb=cb||null;
  fetch('data/offline.json',{cache:'no-cache'}).then(function(r){ return r.json() }).then(function(j){ Z76.v=j.v; Z76.mb=(j.mb||0)+(j.audio_mb||0); var files=(j.files||[]).concat(j.audio||[]); Z76.st={done:0,total:files.length,fail:0,end:false}; z76Chip();
    return navigator.serviceWorker.ready.then(function(reg){ var w=reg.active||navigator.serviceWorker.controller; if(!w) throw new Error('no worker'); w.postMessage({t:'save',files:files,id:Date.now()}) }) })
  .catch(function(){ Z76.busy=false; var c=Z76.cb; Z76.cb=null; c&&c({err:'Could not start. Check the internet and try again.'}) }) }
function z76Chip(){ try{ var m=document.querySelector('#z-hub'); if(!m) return; var c=m.querySelector('.z76chip'); if(!z76Can()){ if(c) c.remove(); return } if(!c){ c=h('button',{class:'z76chip',onclick:function(){ z76Sheet() }}); m.appendChild(c) }
    var st=Z76.st, off=navigator.onLine===false; c.className='z76chip'+(off?' off':(z76Ready()?' ok':''));
    c.textContent=off?'Không có mạng · offline now. Practice still works.':(Z76.busy&&st?('Đang lưu · saving for offline… '+st.done+' / '+st.total):(z76Ready()?'✓ Ngoại tuyến · saved for offline':'Ngoại tuyến · save for offline')) }catch(e){} }
function z76Bar(){ try{ var off=navigator.onLine===false, b=document.querySelector('.z76bar'); document.documentElement.classList.toggle('z76off',off); if(off&&!b){ b=h('button',{class:'z76bar',text:'Không có mạng · offline. Games, cards, writing and review work. The rest waits for the internet.',onclick:function(){ z76Sheet() }}); document.body.appendChild(b) } else if(!off&&b) b.remove(); z76Chip() }catch(e){} }
function z76Sheet(){ var body=zOpen(); body.classList.add('z60b'); body.appendChild(zTop('Ngoại tuyến · offline',null,null)); var off=navigator.onLine===false, msg=h('p',{class:'z76msg'}), bar=h('div',{class:'z76prog'},[h('i',{})]), btn=h('button',{class:'btn primary wide',text:'Lưu ngay · save for offline now'});
  function show(){ var st=Z76.st, o=S.set.off76; if(Z76.busy&&st){ msg.textContent='Saving… '+st.done+' of '+st.total+' files. Keep this page open.'; bar.firstChild.style.width=Math.round(st.done/Math.max(1,st.total)*100)+'%'; btn.disabled=true } else if(z76Ready()){ msg.textContent='✓ Saved on this device ('+o.n+' files, '+new Date(o.t).toLocaleDateString()+'). You can open the app with no internet.'; bar.firstChild.style.width='100%'; btn.disabled=off; btn.textContent='Lưu lại · save again' } else { msg.textContent=!z76Can()?'This browser cannot save the app for offline use. Try Safari or Chrome.':(off?'You are offline now and the app was not saved yet. Connect once and it saves itself.':(o&&o.fail?('Almost: '+o.fail+' files did not save. Tap to try again.'):'Not saved yet. Tap the button while you are on Wi-Fi. It is about '+Math.round(Z76.mb||40)+' MB with the sounds.')); btn.disabled=off||!z76Can() } }
  btn.onclick=function(){ z76Save(function(st){ if(st&&st.err){ msg.textContent=st.err; btn.disabled=false; return } show() }); show() };
  body.appendChild(h('div',{class:'panel'},[h('h1',{text:'Use it with no internet'}),msg,bar,btn,h('p',{class:'small muted',text:'The app saves itself the first time you open it online. Open it once on Wi-Fi before a flight and check for the tick here.'})]));
  body.appendChild(h('div',{class:'panel'},[h('span',{class:'lbl',text:'Works offline'}),h('p',{text:'Games · cards · review quiz · scenes and animals · sentence builder · letters and sounds · stories · writing drill · Saigon boards · adding your own words and sentences.'}),h('span',{class:'lbl',text:'Waits for the internet'}),h('p',{text:'Sending recordings to your teacher · talking with the AI · new lessons and notes from your teacher · keeping your phone and computer in step · the real photos.'}),h('p',{class:'small muted',text:'What you do offline is saved on this device and goes to your teacher the next time you open the app online.'})]));
  body.appendChild(h('div',{class:'panel'},[h('span',{class:'lbl',text:'iPhone and iPad'}),h('p',{text:'In Safari, tap Share, then “Add to Home Screen”. Open the app from that icon once while you are online. It then opens like a normal app, with or without internet.'}),h('span',{class:'lbl',text:'Sound'}),h('p',{text:'Recorded voices are saved too. A word with no recording uses the phone’s own Vietnamese voice.'})]));
  Z76.ui=show; show() }
try{ if(z76Can()){
  if(/[?&]nosw=1/.test(location.search)){ navigator.serviceWorker.getRegistrations().then(function(rs){ rs.forEach(function(r){ r.unregister() }) }); function z76Wipe(){ try{ caches.keys().then(function(ks){ ks.forEach(function(k){ caches.delete(k) }) }) }catch(e){} } z76Wipe(); setTimeout(z76Wipe,1500); setTimeout(z76Wipe,4000); delete S.set.off76; save() }
  else { [['link',{rel:'manifest',href:'manifest.webmanifest'}],['link',{rel:'apple-touch-icon',href:'img/icon-180.png'}],['meta',{name:'apple-mobile-web-app-capable',content:'yes'}],['meta',{name:'mobile-web-app-capable',content:'yes'}],['meta',{name:'apple-mobile-web-app-title',content:'Tiếng Việt'}]].forEach(function(x){ try{ var e=document.createElement(x[0]); Object.keys(x[1]).forEach(function(k){ e.setAttribute(k,x[1][k]) }); document.head.appendChild(e) }catch(e2){} });
    navigator.serviceWorker.addEventListener('message',function(e){ var d=e.data||{}; if(d.t!=='saved') return; Z76.st={done:d.done,total:d.total,fail:d.fail,end:!!d.end}; if(d.end){ Z76.busy=false; S.set.off76={t:Date.now(),n:d.total-d.fail,fail:d.fail,v:Z76.v}; save() } z76Chip(); try{ if(Z76.ui&&document.querySelector('#sheet-body .z76prog')) Z76.ui() }catch(x){} if(d.end){ var c=Z76.cb; Z76.cb=null; c&&c(Z76.st) } });
    navigator.serviceWorker.register('sw.js').then(function(){ setTimeout(function(){ if(navigator.onLine===false) return; fetch('data/offline.json',{cache:'no-cache'}).then(function(r){ return r.json() }).then(function(j){ Z76.mb=(j.mb||0)+(j.audio_mb||0); var o=S.set.off76; if(!(o&&o.v===j.v&&!o.fail)) z76Save() }).catch(function(){}) },2500) }).catch(function(){}) }
  window.addEventListener('online',z76Bar); window.addEventListener('offline',z76Bar); setTimeout(z76Bar,600) } }catch(e){}
var z59Hub76=z59Hub; z59Hub=function(){ z59Hub76(); z76Chip() };

/* ===== 77 · movement, sharper pictures, drawn Saigon places =====
   Movement is CSS (block 77 in v7.css) and only runs when the device does not ask for reduced motion.
   z77Watch: puts a short "arrive" class on new parts of an open sheet, and a sparkle on a right answer. It only adds classes; it never changes what a screen does.
   z77SgDeco: the Places board shows our own drawings (data/sgart.json, made by src/art/sg.py). A real photo, where there is one, stays as a link with its credit.
   z77Pics: pictures went from 160 px to 256 px under the same file names, so a phone that saved the old ones must fetch them again (once). */
var Z77={n:0,t0:0,hold:0,art:null};
function z77Calm(){ try{ return !!(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches) }catch(e){ return false } }
function z77Burst(el){ try{ if(z77Calm()||!el||!el.getBoundingClientRect) return; var r=el.getBoundingClientRect(); if(!r.width||r.bottom<0||r.top>innerHeight) return;
  var box=document.createElement('div'), cols=['#FFC83D','#12A26E','#2F7BF6','#FF7A59','#7A54E8','#FFDD00'], n=10, i, p; box.className='z77burst'; box.setAttribute('aria-hidden','true'); box.style.left=(r.left+r.width/2)+'px'; box.style.top=(r.top+r.height/2)+'px';
  for(i=0;i<n;i++){ p=document.createElement('i'); if(i%2) p.className='s'; p.style.setProperty('--a',(i*36+Math.random()*20-10)+'deg'); p.style.setProperty('--d',(Math.min(90,r.width/2+18)+Math.random()*26)+'px'); p.style.setProperty('--c',cols[i%cols.length]); p.style.animationDelay=(Math.random()*.06)+'s'; box.appendChild(p) }
  document.body.appendChild(box); setTimeout(function(){ try{ box.remove() }catch(e){} },900) }catch(e){} }
function z77Mark(el,cls,d){ try{ el.classList.add(cls); if(d) el.style.setProperty('--z77d',d+'s'); setTimeout(function(){ try{ el.classList.remove(cls); el.style.removeProperty('--z77d') }catch(e){} },760+d*1000) }catch(e){} }
function z77Watch(){ var sheet=document.getElementById('sheet'); if(!sheet||!window.MutationObserver||z77Calm()) return;
  var BLOCK=/^(DIV|P|BUTTON|SECTION|H1|H2|H3|UL|OL|FIGURE|DETAILS|FORM|LABEL|TEXTAREA)$/, DEAL='.z60tile,.z60opt,.z73o,.z74o,.z74w,.z74sgi,.z74sgt,.z63a,.z60g,.z64o,.settile';
  new MutationObserver(function(ms){ var now=Date.now(), k=0; if(now<Z77.hold) return; if(now-Z77.t0>1000){ Z77.t0=now; Z77.n=0 }
    ms.forEach(function(m){
      if(m.type==='attributes'){ var t=m.target; if(t.classList&&t.classList.contains('ok')&&!/(^|\s)ok(\s|$)/.test(m.oldValue||'')&&(t.tagName==='BUTTON'||t.matches('.z60blank,.z60line'))&&!(t.z77t&&now-t.z77t<700)){ t.z77t=now; z77Burst(t) } return }
      [].forEach.call(m.addedNodes,function(n){ if(n.nodeType!==1||!BLOCK.test(n.tagName)||n.classList.contains('sess-top')||n.classList.contains('z77burst')) return; if(++Z77.n>60){ Z77.hold=now+2000; return }
        var kids=[]; try{ kids=[].slice.call(n.matches(DEAL)?[]:n.querySelectorAll(DEAL),0,14) }catch(e){}
        if(n.matches(DEAL)){ z77Mark(n,'z77dl',Math.min(k++,10)*.035); return }
        if(kids.length){ kids.forEach(function(c,i){ z77Mark(c,'z77dl',.05+i*.035) }) } else if(m.target.id==='sheet-body'||m.target.classList.contains('z60stage')) z77Mark(n,'z77in',Math.min(k++,6)*.04) }) }) }).observe(sheet,{subtree:true,childList:true,attributes:true,attributeFilter:['class'],attributeOldValue:true}) }
function z77Tap(e){ try{ var t=e.target&&e.target.closest&&e.target.closest('button,[role="button"]'); if(!t) return; var im=t.querySelector('.z70i,.z12pic svg'); if(!im) return; im.classList.remove('z77tap'); void im.getBoundingClientRect(); im.classList.add('z77tap') }catch(x){} }
try{ if(!z77Calm()){ document.addEventListener('pointerdown',z77Tap,{passive:true}); document.addEventListener('animationend',function(e){ try{ if(e.animationName==='z77jelly') e.target.classList.remove('z77tap') }catch(x){} }) } z77Watch() }catch(e){}
/* drawn Saigon places */
function z77ArtLoad(cb){ if(Z77.art){ cb(); return } fetch('data/sgart.json').then(function(r){ return r.json() }).then(function(j){ Z77.art=j.art||{}; cb() }).catch(function(){ Z77.art={}; cb() }) }
function z77Svg(k,sfx){ var s=Z77.art&&Z77.art[k]; return s?s.replace(/id="g(\w)"/g,'id="g$1'+sfx+'"').replace(/url\(#g(\w)\)/g,'url(#g$1'+sfx+')'):'' }
function z77Fig(k){ var s=z77Svg(k,'f'); return s?h('figure',{class:'z77fig'},[h('div',{class:'z77art',html:s}),h('figcaption',{text:'Hình vẽ · our own drawing'})]):null }
function z77SgDeco(){ var body=$('#sheet-body'); if(!body) return; [].forEach.call(body.querySelectorAll('.z74sgi[data-k]'),function(row){ var k=row.getAttribute('data-k'), fig=z77Fig(k), more=row.querySelector('.z74sgx'); if(!fig||!more||row.classList.contains('z77has')) return; row.classList.add('z77has');
  var old=more.querySelector('.z75fig'); if(old){ var a=old.querySelector('figcaption a'); if(a) more.insertBefore(h('p',{class:'z77real'},[a]),old); old.remove() }
  more.insertBefore(fig,more.firstChild); var pi=row.querySelector('.z74sgh .pi'); if(pi){ pi.classList.add('z77th'); pi.innerHTML=z77Svg(k,'t'); var sv=pi.querySelector('svg'); if(sv) sv.setAttribute('preserveAspectRatio','xMidYMid slice') } }) }
var z74Saigon77=z74Saigon; z74Saigon=function(bid){ z74SgLoad(function(){ z77ArtLoad(function(){ z74Saigon77(bid); try{ z77SgDeco() }catch(e){} }) }) };
/* pictures are sharper now: a phone that kept the old small ones fetches the new ones once */
function z77Pics(){ try{ if(!window.caches||localStorage.getItem('btv_pic77')) return; fetch('data/offline.json',{cache:'no-cache'}).then(function(r){ if(!r.ok) throw 0; return caches.open('btv-1') }).then(function(c){ return c.keys().then(function(ks){ return Promise.all(ks.filter(function(q){ return /\/img\/p\//.test(q.url) }).map(function(q){ return c.delete(q) })) }) }).then(function(gone){ localStorage.setItem('btv_pic77','1'); if(gone&&gone.length){ try{ delete S.set.off76; save(); if(typeof z76Can==='function'&&z76Can()&&!/[?&]nosw=1/.test(location.search)) setTimeout(function(){ z76Save() },1500) }catch(e){} } }).catch(function(){}) }catch(e){} }
try{ setTimeout(z77Pics,600) }catch(e){}


/* ===== 78 · people redrawn in one style ("style B", chosen by Ben 18 Nov) =====
   Every person in the app is drawn by z63Person: scene people, family pictures on cards, the Home tiles, Thầy Tâm.
   This is a second  function z63Person  declaration. In one script the LAST declaration of a name is the one that exists from the start,
   so the older parts above (Home tile art, Thầy Tâm's badge) are built with this one too. The old one (block 63/69) is left in place, unused.
   Same size, same position and same look options as before (hair, shirt, glasses, hats, coat, tie, apron, must). What changed: a jaw instead of a
   round face, smaller almond eyes with a lid line, shaped brows, a real nose and smile, texture in the hair, softer cheeks.
   New options: hair 'fade' and 'quiff', hl / hd (hair light / dark), sh (skin shade), eye, brow, beard (a colour), lines (a little older).
   No gradients and no ids, so a person can be drawn any number of times on one page. */
function z63Person(L,tall){ L=L||{};
  if(typeof Z71T!=='undefined'&&L===Z71T) L={hair:'fade',hc:'#0B0B10',hl:'#565663',skin:'#EDC69A',sh:'#D39E6C',shirt:'#27336B'};   /* Thầy Tâm */
  var skin=L.skin||'#F3CFA6', sh=L.sh||'#DBA574', grey=(L.hair==='grey'||L.hair==='bun'), hc=grey?'#B9BFCA':(L.hc||'#17141C'), hl=grey?'#EEF1F6':(L.hl||'#5B5670'), hd=grey?'#8F97A6':(L.hd||'#07060A'), shirt=L.shirt||'#2F7BF6', eye=L.eye||'#2A170E', brow=grey?'#8F97A6':(L.brow||'#17141C'), ln='#B9814F', o='', bot=tall?150:46, male=(L.hair==='fade'||L.hair==='quiff');
  if(L.hair==='long') o+='<path d="M-23 -36 Q-26 -62 0 -60 Q26 -62 23 -36 L26 4 Q15 10 12 -6 L-12 -6 Q-15 10 -26 4 Z" fill="'+hc+'"/><path d="M23 -36 L26 4 Q19 9 15 0 Q20 -14 19 -34 Z" fill="'+hd+'" opacity=".5"/><path d="M-23.500 -30 Q-25 -12 -24.500 0 M-20.500 -26 Q-21.500 -12 -20 -2" fill="none" stroke="'+hl+'" stroke-width="1.600" stroke-linecap="round" opacity=".5"/>';
  if(L.hair==='pony') o+='<path d="M16 -50 Q42 -46 32 -8 Q28 -24 17 -32 Z" fill="'+hc+'"/><path d="M27 -44 Q35 -34 31.500 -16 M24 -40 Q30 -32 28.500 -22" fill="none" stroke="'+hl+'" stroke-width="1.800" stroke-linecap="round" opacity=".55"/>';
  o+='<g class="z63br"><path d="M-32 '+bot+' Q-35 -5 -12 -8 L12 -8 Q35 -5 32 '+bot+' Z" fill="'+shirt+'"/><path d="M32 '+bot+' Q35 0 25 -4 Q19 14 20 '+bot+' Z" fill="rgba(0,0,20,.17)"/><path d="M-32 '+bot+' Q-35 0 -25 -4 Q-22 14 -23 '+bot+' Z" fill="rgba(0,0,20,.08)"/><path d="M-28.500 14 Q-31 -2 -13 -6 Q-21.500 0 -22.500 15 Z" fill="rgba(255,255,255,.2)"/>';
  if(L.coat) o+='<path d="M-32 '+bot+' Q-35 -5 -12 -8 L-5 '+bot+' Z M32 '+bot+' Q35 -5 12 -8 L5 '+bot+' Z" fill="#fff"/><path d="M-32 '+bot+' Q-35 0 -26 -4 Q-23 14 -24 '+bot+' Z M32 '+bot+' Q35 0 26 -4 Q21 14 22 '+bot+' Z" fill="rgba(60,80,120,.13)"/><path d="M-12 -8 L-5 '+bot+' M12 -8 L5 '+bot+'" fill="none" stroke="rgba(60,80,120,.22)" stroke-width="1.400"/><path d="M-11 -8 Q-13 18 0 20 Q13 18 11 -8" fill="none" stroke="#3B4A6B" stroke-width="2.600" stroke-linecap="round"/><circle cx="0" cy="24" r="5" fill="#3B4A6B"/><circle cx="0" cy="24" r="2.200" fill="#C9D4E6"/><circle cx="-1" cy="23" r=".9" fill="#fff"/>';
  else if(L.tie) o+='<path d="M-10 -8 L0 4 L10 -8 Z" fill="#fff"/><path d="M-12 -9 L-3 6 L0 2 L-8 -10 Z M12 -9 L3 6 L0 2 L8 -10 Z" fill="rgba(255,255,255,.2)"/><path d="M-3 0 h6 l2.500 22 l-5.500 6 l-5.500 -6 Z" fill="'+L.tie+'"/><path d="M0 0 h3 l2.500 22 l-5.500 6 Z" fill="rgba(0,0,0,.16)"/>';
  else if(L.apron) o+='<path d="M-15 8 h30 v'+(bot-8)+' h-30 Z" fill="#fff"/><path d="M6 8 h9 v'+(bot-8)+' h-9 Z" fill="rgba(60,80,120,.10)"/><path d="M-15 8 L-9 -8 M15 8 L9 -8" fill="none" stroke="#fff" stroke-width="3"/><path d="M-8 20 h16 v9 q-8 4 -16 0 Z" fill="none" stroke="rgba(60,80,120,.25)" stroke-width="1.300"/>';
  else o+='<path d="M-9.500 -8 L0 4 L9.500 -8 Z" fill="'+skin+'"/><path d="M-9.500 -8 L0 4 L9.500 -8 L6 -8 L0 -1 L-6 -8 Z" fill="'+sh+'" opacity=".55"/><path d="M-10.500 -8.500 L0 4.800 L10.500 -8.500" fill="none" stroke="rgba(255,255,255,.5)" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"/><path d="M-10.500 -6 L0 7.300 L10.500 -6" fill="none" stroke="rgba(0,0,20,.14)" stroke-width="1.600" stroke-linecap="round" stroke-linejoin="round"/>';
  /* neck, ears, face with a jaw */
  o+='</g><path d="M-6.500 -18 h13 v11 q-6.500 6.500 -13 0 Z" fill="'+sh+'"/><path d="M-6.500 -18 h13 v5 Q0 -7.500 -6.500 -13 Z" fill="rgba(110,55,25,.28)"/>';
  o+='<ellipse cx="-20" cy="-33.600" rx="4" ry="5.200" fill="'+skin+'"/><ellipse cx="20" cy="-33.600" rx="4" ry="5.200" fill="'+sh+'"/><path d="M-21.400 -36 q-1.700 2.400 0 4.800 M21.400 -36 q1.700 2.400 0 4.800" fill="none" stroke="'+ln+'" stroke-width="1.100" stroke-linecap="round" opacity=".8"/>';
  o+='<path d="M-20 -38 Q-20 -58 0 -58 Q20 -58 20 -38 Q20 -24.500 12 -17 Q6.500 -12.500 0 -12.500 Q-6.500 -12.500 -12 -17 Q-20 -24.500 -20 -38 Z" fill="'+skin+'"/><path d="M12 -17 Q20 -24.500 20 -38 Q19.600 -46 17 -51 Q18.500 -28 6 -13.500 Q9.500 -14.800 12 -17 Z" fill="'+sh+'" opacity=".5"/><path d="M-16.800 -47 Q-19.200 -40 -18 -32" fill="none" stroke="rgba(255,255,255,.4)" stroke-width="2" stroke-linecap="round"/>';
  if(L.beard) o+='<path d="M-19.200 -31 Q-17.500 -17.500 -8.500 -13.800 Q0 -11.300 8.500 -13.800 Q17.500 -17.500 19.200 -31 Q16 -21.500 10 -20.400 Q9 -25.600 0 -26 Q-9 -25.600 -10 -20.400 Q-16 -21.500 -19.200 -31 Z" fill="'+L.beard+'" opacity=".5"/><path d="M-12 -15.600 Q-6 -12.300 0 -12 Q6 -12.300 12 -15.600 Q6 -13.600 0 -13.400 Q-6 -13.600 -12 -15.600 Z" fill="#D9D3C8" opacity=".35"/>';
  var top={short:'M-21 -38 Q-23 -61 0 -60 Q23 -61 21 -38 Q16 -51 2 -51 Q-12 -51 -21 -38 Z',short2:'M-21 -38 Q-25 -63 2 -61 Q23 -60 21 -40 Q10 -53 -8 -49 Q-16 -46 -21 -38 Z',grey:'M-21 -40 Q-22 -59 0 -59 Q22 -59 21 -40 Q14 -51 0 -51 Q-14 -51 -21 -40 Z',bun:'M-21 -40 Q-22 -59 0 -59 Q22 -59 21 -40 Q14 -51 0 -51 Q-14 -51 -21 -40 Z',long:'M-21 -38 Q-23 -61 0 -60 Q23 -61 21 -38 Q12 -53 -4 -51 Q-14 -48 -21 -38 Z',pony:'M-21 -38 Q-23 -61 0 -60 Q23 -61 21 -38 Q12 -53 -4 -51 Q-14 -48 -21 -38 Z',kid:'M-21 -38 Q-23 -61 0 -60 Q23 -61 21 -38 Q16 -49 6 -51 L2 -45 L-3 -51 Q-14 -50 -21 -38 Z',
    fade:'M-18 -48.400 Q-18 -70 4 -70 Q24 -68.500 21.500 -49 Q15 -58 4 -56 Q-8 -53.600 -18 -48.400 Z',quiff:'M-18.500 -46.600 Q-20 -64.100 1 -66.700 Q15 -68.500 20 -61.500 Q23 -56.200 21 -48.400 Q16 -56.200 6 -56.200 Q-8 -55.400 -18.500 -46.600 Z'}[L.hair||'short'];
  if(male) o+='<path d="M-20.300 -36 Q-23 -59.700 0 -62.400 Q23 -59.700 20.300 -36 Q19 -45.700 15.500 -50 L-15.500 -50 Q-19 -45.700 -20.300 -36 Z" fill="'+(L.hair==='quiff'?(L.hd||hc):hc)+'" opacity=".82"/>';
  else o+='<path d="'+top+'" transform="translate(0 2.600)" fill="'+sh+'" opacity=".6"/>';
  if(L.hair==='bun') o+='<circle cx="0" cy="-62" r="8.500" fill="'+hc+'"/><path d="M-5 -66 q4 -3 8 -1" fill="none" stroke="'+hl+'" stroke-width="2" stroke-linecap="round" opacity=".8"/>';
  o+='<path d="'+top+'" fill="'+hc+'"/>';
  if(male) o+='<path d="M-12 -58 Q-4 -66.700 9 -66.700 M-7 -55.400 Q1 -63.200 15 -63.200 M1 -56.200 Q9 -60.600 19 -58" fill="none" stroke="'+hl+'" stroke-width="1.300" stroke-linecap="round" opacity=".8"/>';
  else o+='<path d="M-15 -53 Q-4 -60.500 10 -56.500 Q-3 -57 -12.500 -49.500 Z" fill="'+hl+'" opacity=".5"/><path d="M-17 -47.500 Q-10 -56 0 -57.500 M-11 -50.500 Q-2 -56 8 -55.500" fill="none" stroke="'+hl+'" stroke-width="1.100" stroke-linecap="round" opacity=".7"/><path d="M21 -38 Q22.500 -52 14 -57.500 Q19 -49 17.500 -44.500 Z" fill="'+hd+'" opacity=".45"/>';
  if(L.hair==='kid') o+='<path d="M-2 -60 q3 -9 9 -6" fill="none" stroke="'+hc+'" stroke-width="3.200" stroke-linecap="round"/>';
  if(L.hat==='chef') o+='<path d="M-19 -50 h38 v-9 h-38 Z" fill="#fff" stroke="#DCE3EE" stroke-width="1.200"/><path d="M-21 -58 q-9 -16 6 -19 q4 -11 15 -7 q11 -4 15 7 q15 3 6 19 Z" fill="#fff" stroke="#DCE3EE" stroke-width="1.200"/><path d="M8 -58 q9 -1 12 -8 q3 6 1 8 Z M-19 -52 h38 v2 h-38 Z" fill="rgba(60,80,120,.12)"/>';
  if(L.hat==='cap') o+='<path d="M-21 -45 Q-22 -64 0 -63 Q22 -64 21 -45 Z" fill="'+(L.hatc||'#E2434B')+'"/><path d="M-14 -55 Q-6 -61.500 4 -60" fill="none" stroke="rgba(255,255,255,.4)" stroke-width="2.400" stroke-linecap="round"/><path d="M-22 -46 h44 q10 0 12 6 h-48 q-8 0 -8 -6 Z" fill="'+(L.hatc||'#E2434B')+'"/><path d="M-22 -46 h44 q10 0 12 6 h-48 q-8 0 -8 -6 Z" fill="rgba(0,0,0,.18)"/>';
  if(L.hat==='sun') o+='<ellipse cx="0" cy="-50" rx="33" ry="8" fill="'+(L.hatc||'#F6D58A')+'"/><ellipse cx="6" cy="-47.500" rx="26" ry="4.500" fill="rgba(120,80,0,.14)"/><path d="M-19 -50 Q-20 -68 0 -68 Q20 -68 19 -50 Z" fill="'+(L.hatc||'#F6D58A')+'"/><path d="M-13 -60 Q-6 -66 3 -65.500" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="2.400" stroke-linecap="round"/><path d="M-19 -52 h38" stroke="#E2434B" stroke-width="3.500"/>';
  /* face */
  if(L.lines) o+='<path d="M-9 -46.200 Q0 -48 9 -46.200" fill="none" stroke="'+ln+'" stroke-width=".8" stroke-linecap="round" opacity=".5"/><path d="M-15.500 -33 l-2 -1 M15.500 -33 l2 -1 M-10.500 -27 Q-12.500 -22.600 -10.500 -18.200 M10.500 -27 Q12.500 -22.600 10.500 -18.200" fill="none" stroke="'+ln+'" stroke-width=".8" stroke-linecap="round" opacity=".5"/>';
  o+='<circle cx="-13.500" cy="-24.500" r="4" fill="#E8866C" opacity=".18"/><circle cx="13.500" cy="-24.500" r="4" fill="#E8866C" opacity=".18"/>';
  o+='<path d="M-13.500 -40.100 Q-8.500 -42.400 -3 -41 L-3.200 -39.200 Q-8.500 -40.500 -13 -38.300 Z M13.500 -40.100 Q8.500 -42.400 3 -41 L3.200 -39.200 Q8.500 -40.500 13 -38.300 Z" fill="'+brow+'"/>';
  o+='<g class="z63eye" style="animation-delay:-'+((L.shirt||'x').charCodeAt(1)%40/10)+'s"><path d="M-12.500 -33.900 Q-8 -37.200 -3.500 -34.400 Q-8 -31.400 -12.500 -33.900 Z M12.500 -33.900 Q8 -37.200 3.500 -34.400 Q8 -31.400 12.500 -33.900 Z" fill="#fff"/><circle cx="-7.800" cy="-34.200" r="2.350" fill="'+eye+'"/><circle cx="7.800" cy="-34.200" r="2.350" fill="'+eye+'"/><circle cx="-7.800" cy="-34.200" r="1.150" fill="#07050A"/><circle cx="7.800" cy="-34.200" r="1.150" fill="#07050A"/><circle cx="-7" cy="-35" r=".7" fill="#fff"/><circle cx="8.600" cy="-35" r=".7" fill="#fff"/><path d="M-13 -33.700 Q-8 -37.700 -3 -34.400 M13 -33.700 Q8 -37.700 3 -34.400" fill="none" stroke="#17141C" stroke-width="1.250" stroke-linecap="round"/></g>';
  o+='<path d="M-.5 -32.600 Q-1 -29.100 -2.500 -27.400" fill="none" stroke="'+ln+'" stroke-width=".9" stroke-linecap="round" opacity=".7"/><path d="M-3.700 -26.900 Q-3 -25.100 -1 -25.600 Q0 -24.700 1 -25.600 Q3 -25.100 3.700 -26.900" fill="none" stroke="'+ln+'" stroke-width="1.150" stroke-linecap="round"/>';
  if(L.beard) o+='<path d="M-8 -23.300 Q0 -26.300 8 -23.300 Q0 -24.700 -8 -23.300 Z" fill="'+L.beard+'" opacity=".75"/>';
  o+=((grey||L.must)?'<path d="M-6 -21.600 Q0 -16.600 6 -21.600" fill="none" stroke="#3A2A2A" stroke-width="1.700" stroke-linecap="round"/>':'<path d="M-7.300 -22.100 Q0 -19.800 7.300 -22.100 Q5.500 -15.700 0 -15.700 Q-5.500 -15.700 -7.300 -22.100 Z" fill="#7A2B2B"/><path d="M-6.400 -21.700 Q0 -19.800 6.400 -21.700 Q6 -19.600 0 -19.200 Q-6 -19.600 -6.400 -21.700 Z" fill="#fff"/><path d="M-3.400 -17.200 Q0 -18.800 3.400 -17.200 Q2 -15.700 0 -15.700 Q-2 -15.700 -3.400 -17.200 Z" fill="#DB7474"/>');
  if(L.must) o+='<path d="M-7 -23.600 Q0 -27 7 -23.600" fill="none" stroke="#B9BFCA" stroke-width="2.600" stroke-linecap="round"/>';
  if(L.glasses) o+='<circle cx="-7.800" cy="-34.200" r="6.300" fill="rgba(255,255,255,.2)" stroke="#3B4A6B" stroke-width="1.700"/><circle cx="7.800" cy="-34.200" r="6.300" fill="rgba(255,255,255,.2)" stroke="#3B4A6B" stroke-width="1.700"/><path d="M-1.500 -34.700 q1.500 -1 3 0 M-14 -34.700 L-19 -36 M14 -34.700 L19 -36" fill="none" stroke="#3B4A6B" stroke-width="1.500" stroke-linecap="round"/><path d="M-11.500 -37.700 q1.500 -2 4 -2.300 M4 -37.700 q1.500 -2 4 -2.300" fill="none" stroke="#fff" stroke-width="1" stroke-linecap="round" opacity=".9"/>';
  return o }
/* Ben, from the photo he sent (18 Nov): short dark-blond hair lifted at the front, short beard, blue eyes, black button shirt. He stands a little taller than Thầy Tâm. */
/* v100: Ben said the drawing made him look like an old man. Face lines off (they read as wrinkles), beard and hair a touch warmer. */
var Z78B={hair:'quiff',hc:'#B48A4E',hl:'#E2C083',hd:'#735530',skin:'#FCE3CE',sh:'#EDBE9C',eye:'#3F6FA8',brow:'#7A5C33',beard:'#9C7440',lines:0,shirt:'#1F1F24'};
function z78Ben(wave){ var arm=''; try{ if(wave) arm=z71Arm().split('#27336B').join('#1F1F24').split('#EDC69A').join(Z78B.skin).split('#F4F7FC').join('#33333B') }catch(e){}
  return z63Person(Z78B,true)+'<path d="M-12.500 -9 L-2.500 6 L0 1.500 L-8 -10.500 Z M12.500 -9 L2.500 6 L0 1.500 L8 -10.500 Z" fill="#33333B"/><path d="M0 4 V150" stroke="rgba(0,0,0,.4)" stroke-width="1.400"/><circle cx="0" cy="15" r="1.600" fill="#4A4A55"/><circle cx="0" cy="30" r="1.600" fill="#4A4A55"/><circle cx="0" cy="45" r="1.600" fill="#4A4A55"/>'+arm }
function z78BenEl(){ return h('div',{class:'z59tam z78ben','aria-hidden':'true',html:'<svg viewBox="-40 -80 100 141">'+z78Ben(true)+'</svg>'}) }
/* the end-of-round screen: Ben stands beside Thầy Tâm */
var z60Mascot78=z60Mascot; z60Mascot=function(text){ var m=z60Mascot78(text); try{ m.insertBefore(z78BenEl(),m.firstChild) }catch(e){} return m };


/* ===== 79 · one recording for the same words, whatever the capitals or punctuation =====
   Before: a real recording played only where the text matched exactly (apart from capitals). "Tại sao?" recorded did not play for "tại sao".
   Now clipFor tries the exact text first, as before, and then the same words with punctuation, capitals and extra spaces taken out (z79K).
   record.html uses the same rule (its K), so a speaker is not asked for the same words twice. */
function z79K(t){ return String(t==null?'':t).normalize('NFC').toLowerCase().replace(/[.,!?…;:"“”()]/g,'').replace(/[-–—]/g,' ').replace(/\s+/g,' ').trim() }
var Z79={src:null,real:{},aud:null,audk:{}};
function z79Real(){ if(Z79.src!==Z17.map){ Z79.src=Z17.map; Z79.real={}; Object.keys(Z17.map||{}).forEach(function(k){ var q=z79K(k); if(q) Z79.real[q]=(Z79.real[q]||[]).concat(Z17.map[k]) }) } return Z79.real }
function z79Aud(){ var c=AUD.idx&&AUD.idx.clips; if(!c) return {}; if(Z79.aud!==c){ Z79.aud=c; Z79.audk={}; Object.keys(c).forEach(function(k){ var q=z79K(k); if(q&&!Z79.audk[q]) Z79.audk[q]=k }) } return Z79.audk }
var clipFor79=clipFor; clipFor=function(text){ try{ var v=S.set.vx||'r', k=String(text).normalize('NFC').trim(), q=z79K(text);
    if(q&&AUD.el&&S.set.src!=='phone'&&(v==='r'||v==='both')&&!(Z17.map[k]||Z17.map[k.toLowerCase()])){ var m=z79Real()[q]; if(m&&m.length&&(v==='r'||Math.random()<.5)) return [pick(m),0,1e12,2] }
    var c=clipFor79(text); if(c||!q) return c; var k2=z79Aud()[q]; return (k2&&k2!==k&&k2!==k.toLowerCase())?clipFor79(k2):null }catch(e){ return clipFor79(text) } };


/* ===== 80 · simpler Home (the path first), tap any word, a handbook =====
   Home order is now: welcome · TODAY (lesson number, the numbered path, start) · the six rooms (smaller) · tools. Nothing was removed.
   z80Path: the lessons of the level as numbered dots (done / now / next). Tap one to open that lesson; "Course map" opens the whole map.
   z80Word: tap any Vietnamese word in plain text anywhere in the app → what it means, hear it, save it. It never fires on buttons, links,
     inputs or anything else that is tappable, and stories keep their own word popup. No text is re-drawn for it: it reads the word under the finger.
   z80Book: Sổ tay · handbook. Tones, letters, sound lessons, sentence patterns and a word list in one place. It only links to rooms that exist. */
var Z80={dict:null,n:0,pop:null};
function z80Dict(){ var seen=0; try{ seen=(C7.cards||[]).length+((S.set.myc13||[]).length)+((Z13&&Z13.wj)?1:0)+((Z27&&Z27.units)?Z27.units.length:0) }catch(e){} if(Z80.dict&&Z80.n===seen) return Z80.dict;
  var d={}; function add(vi,en){ try{ var k=z79K(vi); if(k&&en&&!d[k]&&k.split(' ').length<=4) d[k]=String(en) }catch(e){} }
  try{ z61Gloss(); Object.keys(C6.gloss||{}).forEach(function(k){ add(k,C6.gloss[k]) }) }catch(e){}
  try{ (C7.cards||[]).forEach(function(c){ add(c.vi,c.en) }) }catch(e){}
  try{ (Z27.units||[]).forEach(function(u){ (u.w||[]).forEach(function(w){ add(w[0],w[1]) }) }) }catch(e){}
  try{ ((Z13.wj&&Z13.wj.levels)||[]).forEach(function(L){ (L.cards||[]).forEach(function(c){ add(c.vi,c.en) }) }) }catch(e){}
  try{ (S.set.myc13||[]).forEach(function(c){ add(c.vi,c.en) }) }catch(e){}
  Z80.dict=d; Z80.n=seen; return d }
var Z80VN=/[ăâđêôơưàáảãạằắẳẵặầấẩẫậèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ]/i;
function z80Busy(el){ for(var n=el,i=0;n&&n!==document.body&&i<12;n=n.parentNode,i++){ if(n.nodeType!==1) continue; var tg=n.tagName; if(/^(BUTTON|A|INPUT|TEXTAREA|SELECT|LABEL|SUMMARY|OPTION|svg|SVG|AUDIO|VIDEO|CANVAS)$/.test(tg)||n.isContentEditable||n.getAttribute('role')==='button'||n.classList.contains('z61story')||n.classList.contains('z80pop')||n.classList.contains('z80no')) return true; try{ if(getComputedStyle(n).cursor==='pointer') return true }catch(e){} } return false }
function z80At(x,y){ var r=null, node=null, off=0; try{ if(document.caretPositionFromPoint){ var p=document.caretPositionFromPoint(x,y); if(p){ node=p.offsetNode; off=p.offset } } else if(document.caretRangeFromPoint){ r=document.caretRangeFromPoint(x,y); if(r){ node=r.startContainer; off=r.startOffset } } }catch(e){}
  if(!node||node.nodeType!==3) return null; var s=node.nodeValue, toks=[], re=/[^\s.,!?…;:"“”()\[\]·|\/—–+=<>0-9]+/g, m; while((m=re.exec(s))) toks.push({w:m[0],a:m.index,b:m.index+m[0].length});
  var ti=-1; for(var i=0;i<toks.length;i++) if(off>=toks[i].a&&off<=toks[i].b){ ti=i; break } if(ti<0) return null;
  function box(a,b){ var g=document.createRange(); g.setStart(node,toks[a].a); g.setEnd(node,toks[b].b); return g }
  try{ var q=box(ti,ti).getBoundingClientRect(); if(x<q.left-3||x>q.right+3||y<q.top-3||y>q.bottom+3) return null }catch(e){ return null }
  /* the stretch of text between separators (· | — and sentence ends) that holds the word: it must look Vietnamese */
  var lo=ti, hi=ti; while(lo>0&&!/[·|—–.!?…:;()\/]/.test(s.slice(toks[lo-1].b,toks[lo].a))) lo--; while(hi<toks.length-1&&!/[·|—–.!?…:;()\/]/.test(s.slice(toks[hi].b,toks[hi+1].a))) hi++;
  var D=z80Dict(), seg=s.slice(toks[lo].a,toks[hi].b), allIn=true; for(i=lo;i<=hi;i++) if(!D[z79K(toks[i].w)]) allIn=false; if(!Z80VN.test(seg)&&!allIn) return null;
  /* longest known phrase (up to 4 syllables) that includes the tapped word */
  for(var len=Math.min(4,hi-lo+1);len>=1;len--) for(var a=Math.max(lo,ti-len+1);a<=ti&&a+len-1<=hi;a++){ var ph=s.slice(toks[a].a,toks[a+len-1].b), k=z79K(ph); if(D[k]) return {vi:ph.replace(/\s+/g,' '),en:D[k],range:box(a,a+len-1),line:seg.trim()} }
  if(!Z80VN.test(toks[ti].w)) return null; return {vi:toks[ti].w,en:'',range:box(ti,ti),line:seg.trim()} }
function z80Hide(){ try{ if(Z80.pop){ Z80.pop.remove(); Z80.pop=null } if(window.CSS&&CSS.highlights) CSS.highlights.delete('z80') }catch(e){} }
function z80Show(w){ z80Hide(); try{ if(window.CSS&&CSS.highlights&&window.Highlight) CSS.highlights.set('z80',new Highlight(w.range)) }catch(e){}
  var low=w.vi.charAt(0).toLowerCase()+w.vi.slice(1), p=h('div',{class:'z80pop z61pop',role:'dialog','aria-label':'Word'});
  p.appendChild(h('div',{class:'z61pw'},[h('button',{class:'play','aria-label':'Hear the word',html:PLAY_ICON,onclick:function(){ zSay(low) }}),h('div',{},[h('b',{text:w.vi}),h('span',{text:w.en||'no note for this word yet'})]),h('button',{class:'x',text:'×','aria-label':'Close',onclick:z80Hide})]));
  var row=h('div',{class:'z80row'}); if(w.line&&z79K(w.line)!==z79K(w.vi)&&w.line.length<=90) row.appendChild(h('button',{class:'chip z61sv',text:'▶ '+w.line,onclick:function(){ zSay(w.line) }}));
  try{ if(w.en){ var sb=z74SaveBtn(low,w.en,'',''); sb.classList.add('z61sv'); row.appendChild(sb) } }catch(e){} if(row.children.length) p.appendChild(row);
  document.body.appendChild(p); Z80.pop=p; try{ S.tap[z79K(w.vi)]=(S.tap[z79K(w.vi)]||0)+1; if(!S.set.tip80){ S.set.tip80=1; var tp=document.querySelector('.z80tip'); if(tp) tp.remove() } save() }catch(e){} try{ zSay(low) }catch(e){} }
function z80Click(e){ try{ if(e.defaultPrevented||(typeof Z68!=='undefined'&&Z68.blind&&!$('#sheet').hidden)) return; var t=e.target; if(Z80.pop&&Z80.pop.contains(t)) return; if(!t||!t.isConnected||z80Busy(t)){ if(Z80.pop&&!(t&&t.closest&&t.closest('.z80pop'))) z80Hide(); return }   /* v115: a button that changed its own words when it was pressed (the story's play button) is still a button, not a word to look up */
   
    var w=z80At(e.clientX,e.clientY); if(w) z80Show(w); else z80Hide() }catch(x){} }
try{ document.addEventListener('click',z80Click); window.addEventListener('hashchange',z80Hide); var closeSheet80=closeSheet; closeSheet=function(){ z80Hide(); return closeSheet80.apply(this,arguments) }; var zOpen80=zOpen; zOpen=function(){ z80Hide(); return zOpen80.apply(this,arguments) } }catch(e){}
/* the numbered path on Home */
function z80Path(){ try{ if(!z53On()||z26On()) return null; var cur=z53Cur(); if(!cur) return null; var ls=z53Ls().filter(function(x){ return x.l.lv===cur.l.lv }), box=h('div',{class:'z80path z80no'}), row=h('div',{class:'z80dots'}), at=0;
    ls.forEach(function(L,k){ var nU=L.to-L.from+1, dU=z53UDone(L), done=dU>=nU, now=L.l.id===cur.l.id, open=z53Open(L); if(now) at=k+1;
      row.appendChild(h('button',{class:'z80d'+(done?' done':'')+(now?' now':'')+(!open?' lock':''),title:L.l.t,'aria-label':'Bài '+(k+1)+': '+L.l.t+(done?' (done)':now?' (now)':open?'':' (not open yet)'),onclick:function(){ if(open) z53Lesson(L); else z53Road() }},[document.createTextNode(done?'✓':String(k+1))])) });
    box.appendChild(h('div',{class:'z80ph'},[h('b',{text:z53Nm(cur.l.lv)+' · bài '+at+' / '+ls.length}),h('button',{class:'z80map',text:'Lộ trình · course map ›',onclick:function(){ z53Road() }})])); box.appendChild(row); return box }catch(e){ return null } }
/* Sổ tay · handbook */
function z80Book(){ var body=zOpen(); body.classList.add('z60b'); body.appendChild(zTop('Sổ tay · handbook',null,null));
  body.appendChild(h('p',{class:'muted',text:'The things you look up again and again, in one place.'}));
  function go(v){ return function(){ try{ closeSheet() }catch(e){} location.hash=v } }
  var G=[['Âm và dấu · sounds and tones',[['Dấu','The six tones','musical-notes',go('tones')],['Chữ cái','Letters and sound boards','speaker-high-volume',function(){ z62Menu() }],['Bài âm','Sound lessons: vowel pairs, spelling, mouth','ear',go('van')],['Nghe kỹ','Sharp ears: words that sound close','ear',function(){ zEar10() }]]],
         ['Câu · sentences',[['Mẫu câu','15 sentence patterns, step by step','puzzle-piece',function(){ z64Build() }],['Lộ trình','Course map: every lesson and its grammar','spiral-calendar',function(){ z53Road() }],['Hỏi đáp','Questions people ask you every day','microphone',go('quest')]]],
         ['Đời sống · real life',[['Sài Gòn','Signs, menus, places, the Saigon way','cityscape',function(){ z74Saigon() }],['Cảnh','Scenes: who is who, what they do','people-hugging',function(){ z63Menu() }]]]];
  G.forEach(function(g){ body.appendChild(h('h3',{class:'z80h',text:g[0]})); var grid=h('div',{class:'z80bk'}); g[1].forEach(function(x){ grid.appendChild(h('button',{class:'z80bi',onclick:function(){ try{ x[3]() }catch(e){} }},[h('span',{class:'pi',html:z70Slug(x[2])}),h('div',{},[h('b',{text:x[0]}),h('small',{text:x[1]})])])) }); body.appendChild(grid) });
  body.appendChild(h('h3',{class:'z80h',text:'Từ điển · word list'}));
  var D=z80Dict(), keys=Object.keys(D).sort(function(a,b){ return a.localeCompare(b,'vi') }), inp=h('input',{type:'search',class:'z74q',placeholder:'Tìm từ · find a word (Vietnamese or English)',autocomplete:'off','aria-label':'Find a word'}), out=h('div',{class:'z80wl'}), cnt=h('p',{class:'small muted'});
  function draw(){ var q=z74Bare(inp.value.trim()), n=0; out.innerHTML=''; var hit=keys.filter(function(k){ return !q||z74Bare(k).indexOf(q)>=0||String(D[k]).toLowerCase().indexOf(q)>=0 }); hit.slice(0,q?60:24).forEach(function(k){ n++; out.appendChild(h('button',{class:'z80w',onclick:function(ev){ try{ ev.stopPropagation() }catch(e){} var g=document.createRange(); g.selectNodeContents(ev.currentTarget.firstChild); z80Show({vi:k,en:D[k],range:g,line:''}) }},[h('b',{text:k}),h('span',{text:D[k]})])) });
    cnt.textContent=q?(hit.length+' found'+(hit.length>n?' · showing '+n:'')):(keys.length+' words · type to search') }
  inp.oninput=draw; body.appendChild(inp); body.appendChild(cnt); body.appendChild(out); draw();
  body.appendChild(h('p',{class:'small muted',text:'Tip: anywhere in the app, tap a Vietnamese word in a sentence to hear it and see what it means.'})) }
/* Home: today first, rooms smaller, handbook in the tools row */
var z59Hub80=z59Hub; z59Hub=function(){ z59Hub80(); try{ var hub=$('#z-hub'); if(!hub) return; hub.classList.add('z80');
    var day=hub.querySelector('.z59day'), grid=hub.querySelector('.z59grid'); if(day&&grid){ hub.insertBefore(day,grid); var hd=day.querySelector('.z59dh'), pth=z80Path(); if(pth&&hd) day.insertBefore(pth,hd.nextSibling) }
    if(grid&&!hub.querySelector('.z80rooms')) hub.insertBefore(h('h2',{class:'z80rooms',text:'Luyện tập · practice rooms'}),grid);
    if(!S.set.tip80&&grid) hub.insertBefore(h('p',{class:'z80tip',text:'Mẹo · tip: tap any Vietnamese word to hear it and see the English. If the word is on a button, hold it, or right-click it.'}),hub.querySelector('.z80rooms'));
    var m=hub.querySelector('.z59more.z74strip'); if(m&&!m.querySelector('.z74-book')){ var b=h('button',{class:'z74b z74-book',onclick:function(){ z80Book() }},[h('span',{class:'pi',html:z70Slug('books')}),h('b',{text:'Sổ tay'}),h('small',{text:'Handbook'})]); m.insertBefore(b,m.querySelector('.z74-all')) } }catch(e){} };
try{ var I80=z74Items; z74Items=function(){ var a=I80(); try{ a[0][1].push(['Sổ tay','Handbook: tones, patterns, word list','handbook reference tones patterns dictionary word list so tay look up','books',function(){ z80Book() }]) }catch(e){} return a } }catch(e){}


/* ===== 81 · lesson quiz: a quiz that matches the teacher's course =====
   Every lesson page has one more row, "Kiểm tra · Lesson quiz". Its questions come only from that lesson: the words and example sentences of the
   structures the learner has finished in it, and the lines of the teacher's dialogues for that lesson. It is the review quiz (z74Review) run on
   that set, so it has the same four kinds of question (hear, pick, missing word, put in order). When the teacher changes the lesson, the quiz
   follows, because it is built when it opens. Score is kept per lesson in S.set.ls53[lesson].qz = {n,best,last,t,miss} and shows on the row. */
try{ Z53.P.quiz=['Kiểm tra','Lesson quiz'] }catch(e){}
function z81Pool(L){ var out=[], seen={}, d=z27St().d, n=0;
  function add(vi,en,xv,xe,src){ vi=String(vi||'').trim(); en=String(en||'').split(';')[0].trim(); var k=vi.toLowerCase(); if(!k||!en||seen[k]) return; seen[k]=1; out.push({vi:vi,en:en,xv:xv||'',xe:xe||'',src:src,o:n++}) }
  for(var i=L.from;i<=L.to;i++){ var u=Z27.units[i]; if(!u||!d[u.id]) continue; (u.w||[]).forEach(function(w){ add(w[0],w[1],w[2],w[3],'word') }); (u.ex||[]).forEach(function(e){ var m=String(e[0]||'').split(/\s+/).length; if(m>=3&&m<=8) add(e[0],e[1],e[0],e[1],'sentence') }) }
  if(out.length) try{ z53Dlgs(L).forEach(function(dg){ (dg.lines||dg.li||[]).forEach(function(ln){ var vi=ln.vi||ln[1], en=ln.en||ln[2], m=String(vi||'').split(/\s+/).length; if(m>=3&&m<=8) add(vi,en,vi,en,'dialogue') }) }) }catch(e){}
  return out }
function z81Quiz(L,after){ var st=z53St(L.l.id); st.qz=st.qz||{n:0,miss:{}}; var P=z81Pool(L);
  z74Review({pool:P,R:st.qz,n:10,title:'Kiểm tra · bài '+L.n+' · lesson quiz',done:function(){ st.quiz=dayKey() },back:function(){ if(after) after(); else z53Lesson(L) }}) }
function z81Row(L,row,st,dU,after,td){ var q=st.qz||{}, n=z81Pool(L).length;
  row('quiz',dU?(n+' things from this lesson: its words, its sentences and Thầy’s dialogues'+(q.n?' · best '+q.best+'%':'')):'Opens when you finish the first structure of this lesson',q.n?(st.quiz===td?'today · '+q.last+'%':q.last+'%'):'',(dU&&n>=4)?(q.n?'Again':'Quiz'):'',function(){ z81Quiz(L,after) }) }


/* ===== 82 · cards: one Speed button, two answer buttons, new cards follow the lesson =====
   z82Speed: in a card session the five speed buttons are folded behind one "Speed: Slow ▾" button (the same buttons, shown when it is tapped).
   Two answer buttons are in fcSession itself (see the v82 note there).
   fcFresh (wrapped): new cards now come in this order: (1) the lesson the learner is on, oldest unfinished structure first,
   (2) the everyday questions, (3) earlier lessons, (4) the topic levels. Before it was everyday questions, then all finished lessons mixed, then topics.
   Only the ORDER of new cards changed. Which cards are open, how many are new each day and when a card comes back are all unchanged. */
function z82Speed(body){ var w=body.querySelector('.z7speed'); if(!w||w.classList.contains('z82f')) return; var row=w.querySelector('.speed'), lab=w.querySelector('span'); if(!row||!lab) return; w.classList.add('z82f');
  function name(){ var on=row.querySelector('[aria-pressed="true"]')||row.querySelector('.on')||row.querySelector('.chip.sel'); if(on) return on.textContent.trim(); try{ var k=S.set.speed||1, b=null; SPEEDS.forEach(function(x){ if(Math.abs(x.k-k)<.01) b=x.l }); return b||'Normal' }catch(e){ return '' } }
  var btn=h('button',{class:'chip z82sp','aria-expanded':'false'}); function draw(){ btn.textContent='Speed: '+name()+(row.hidden?' ▾':' ▴') } row.hidden=true; lab.replaceWith(btn);
  btn.onclick=function(){ row.hidden=!row.hidden; btn.setAttribute('aria-expanded',String(!row.hidden)); draw() }; row.addEventListener('click',function(){ setTimeout(function(){ row.hidden=true; btn.setAttribute('aria-expanded','false'); draw() },160) }); draw() }
var fcFresh82=fcFresh; fcFresh=function(){ var a=fcFresh82(); try{ if(!a.length||!z53On()) return a; var cur=z53Cur(); if(!cur) return a; var now=[], dq=[], old=[], rest=[];
    a.forEach(function(x){ var c=FCBY[x.split('|')[0]]; if(c&&c.c==='dq') dq.push(x); else if(c&&c.k27!=null) (c.k27>=cur.from&&c.k27<=cur.to?now:old).push(x); else rest.push(x) });
    now.sort(function(x,y){ return FCBY[x.split('|')[0]].k27-FCBY[y.split('|')[0]].k27 }); return now.concat(dq,old,rest) }catch(e){ return a } };
var fcRender82=fcRender; fcRender=function(){ fcRender82(); try{ var el=$('#z-fc'); if(!el||el.querySelector('.z82note')||!z53On()) return; var cur=z53Cur(), b=el.querySelector('.btn.primary'); if(!cur||!b) return; var n=0; z53Ls().filter(function(x){ return x.l.lv===cur.l.lv }).forEach(function(x,k){ if(x.l.id===cur.l.id) n=k+1 });
    b.parentNode.insertBefore(h('p',{class:'small muted z82note',text:'New cards follow your lesson: the words of bài '+n+' come first, then the everyday questions.'}),b.nextSibling) }catch(e){} };


/* ===== 83 · Home order back, clearer game hints, the welcome picture =====
   HOME (Ben, 18 Nov evening: "the new home page feels more busy when you put the lesson at the top, the other way looks cleaner"):
     back to welcome · six big rooms · today's lesson · tools. The numbered path stays inside the lesson card and the Handbook stays in the tools row.
   GAMES ("these emojis are not good enough, need something that makes way more sense"): data/pics.json now lists the pictures that are a
     symbol, a face or a hand sign (key "vague", made by src/art/pics.py). In a game, a word with one of those shows its English meaning
     instead of the picture (z83Vague → z60Has). Things you can point at (food, animals, places, objects, people, colours) keep their picture.
   WELCOME PICTURE: Z21AL (the drawing on the first-run welcome screen) still had the first cartoons of Thầy Tâm and Ben. It is now the two
     current figures (z71Tam, z78Ben) in front of a simple skyline. */
var Z83={vg:null};
/* A picture is a real hint only when it SHOWS the meaning. Test: does the word's English meaning share a word (or the first four letters of one)
   with what the emoji set says the picture is (Z70.kw)? "cà phê = coffee" + picture "hot beverage, coffee, tea" → yes. "hơn = more" + picture "chart increasing" → no.
   If the meaning is not known, fall back to the list of symbol / face / hand pictures (Z70.vague). People drawings and our own drawings always count. */
var Z83STOP={the:1,and:1,not:1,for:1,with:1,you:1,are:1,one:1,from:1,that:1,this:1,have:1,very:1,what:1,how:1,can:1,get:1,per:1,out:1,off:1,too:1,its:1,your:1,face:1,sign:1,button:1,mark:1,symbol:1,person:1,hand:1,man:1,woman:1};
function z83Vague(vi){ try{ var k=z70Key(vi); if(Z70L[k]) return false; var sl=(Z70.map&&Z70.map[k])||z70Card(k); if(!sl) return false; if(sl.indexOf('x-')===0) return false; if(!Z83.no){ Z83.no={}; (Z70.no||[]).forEach(function(s){ Z83.no[s]=1 }) } if(Z83.no[k]||Z83.no[String(vi||'').toLowerCase().normalize('NFC')]) return true; /* v86: turned down by eye */ if(!Z83.ok){ Z83.ok={}; (Z70.ok||[]).forEach(function(s){ Z83.ok[s]=1 }) } if(Z83.ok[k]||Z83.ok[String(vi||'').toLowerCase().normalize('NFC')]) return false; /* v84: checked by eye */
    if(!Z83.sy){ Z83.sy={}; (Z70.sym||[]).forEach(function(s){ Z83.sy[s]=1 }) } if(Z83.sy[sl]) return true;
    var g=''; try{ g=z80Dict()[z79K(vi)]||'' }catch(e){} var kw=Z70.kw&&Z70.kw[sl];
    if(g&&kw){ var a=(g.toLowerCase().match(/[a-z]{3,}/g)||[]).filter(function(w){ return !Z83STOP[w] }), b=kw.split(' ').filter(function(w){ return !Z83STOP[w] }), hit=false;
      a.forEach(function(x){ b.forEach(function(y){ if(x===y||(x.length>=4&&y.length>=4&&x.slice(0,4)===y.slice(0,4))) hit=true }) }); return !hit }
    if(!Z83.vg){ Z83.vg={}; (Z70.vague||[]).forEach(function(s){ Z83.vg[s]=1 }) } return !!Z83.vg[sl] }catch(e){ return false } }
var z60Has83=z60Has; z60Has=function(vi){ try{ var b=$('#sheet-body'); if(b&&b.classList.contains('z60play')&&z83Vague(vi)) return false }catch(e){} return z60Has83(vi) };
var z59Hub83=z59Hub; z59Hub=function(){ z59Hub83(); try{ var hub=$('#z-hub'); if(!hub) return; hub.classList.remove('z80'); var day=hub.querySelector('.z59day'), grid=hub.querySelector('.z59grid'), hd=hub.querySelector('.z80rooms'), tip=hub.querySelector('.z80tip');
    if(hd) hd.remove(); if(day&&grid) hub.insertBefore(grid,day); if(tip&&day) hub.insertBefore(tip,day.nextSibling) }catch(e){} };
try{ Z21AL='<svg viewBox="0 0 390 220" aria-hidden="true"><rect width="390" height="220" fill="#CFE6FF"/><circle cx="300" cy="64" r="46" fill="#FFE39A"/>'+
  '<g fill="#A9C7F2"><rect x="0" y="120" width="44" height="100"/><rect x="48" y="96" width="30" height="124"/><rect x="82" y="132" width="40" height="88"/><rect x="286" y="112" width="34" height="108"/><rect x="324" y="88" width="28" height="132"/><rect x="356" y="128" width="34" height="92"/></g>'+
  '<g fill="#BFD6F7"><rect x="128" y="140" width="36" height="80"/><rect x="232" y="146" width="46" height="74"/></g><rect x="0" y="196" width="390" height="24" fill="#8FCF8A"/>'+
  '<g transform="translate(150 150) scale(-1.02 1.02)">'+z71Tam(true)+'</g><g transform="translate(246 142) scale(1.12)">'+z78Ben(true)+'</g></svg>' }catch(e){}
/* v83: the "inside a game" marker is cleared when the game closes, so cards and lists get their pictures back */
function z83Clr(){ try{ var b=$('#sheet-body'); if(b) b.classList.remove('z60play') }catch(e){} }
try{ var closeSheet83=closeSheet; closeSheet=function(){ var r=closeSheet83.apply(this,arguments); z83Clr(); return r }; var zOpen83=zOpen; zOpen=function(){ z83Clr(); return zOpen83.apply(this,arguments) } }catch(e){}
/* ===== v98: a richer Home. Each room tile shows painted art that changes every few seconds, and the app opens with a short welcome scene.
   Pictures are in img/home (400 px copies of the painted word pictures). Nothing else on Home moves. ===== */
var Z98={art:{snd:['noi','hoi','oi'],scn:['ban2','mua','quanh'],bld:['giaithich','noichuyen','viet'],gam:['vui','xong','chungta'],sto:['doc','nho','giadinh'],lis:['nghe','xem','hieu']},t:0,n:0};
function z98Tiles(){ var hub=$('#z-hub'); if(!hub) return;
  Z59.tiles.forEach(function(t,i){ var b=hub.querySelector('.z59-'+t[0]), a=Z98.art[t[0]]; if(!b||!a||b.querySelector('.z98ph')) return;
    var ph=h('div',{class:'z98ph','aria-hidden':'true'}); a.forEach(function(k,j){ var im=document.createElement('img'); im.src='img/home/'+k+'.webp'; im.alt=''; im.decoding='async'; im.draggable=false; if(j===0) im.className='on'; ph.appendChild(im) });
    b.classList.add('z98t'); b.insertBefore(ph,b.firstChild) });
  clearInterval(Z98.t); Z98.t=setInterval(function(){ try{ var hb=$('#z-hub'), v=$('#v-hub'); if(!hb||!v||v.hidden||document.hidden) return; var ts=hb.querySelectorAll('.z98ph'); if(!ts.length) return;
    var ph=ts[Z98.n%ts.length]; Z98.n++; var ims=ph.querySelectorAll('img'), cur=0; [].forEach.call(ims,function(m,j){ if(m.classList.contains('on')) cur=j }); ims[cur].classList.remove('on'); ims[(cur+1)%ims.length].classList.add('on') }catch(e){} },1500) }
var z59Hub98=z59Hub; z59Hub=function(){ z59Hub98(); try{ z98Tiles() }catch(e){} };
/* the opening scene: once each time the app is opened, about two seconds, a tap skips it */
function z98Open(){ try{ if(!S.set||!S.set.ob7) return; if(sessionStorage.getItem('z98')) return; sessionStorage.setItem('z98','1'); if(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    var nm=(S.me&&S.me.name)||'', cards=['giadinh','an','ban','noichuyen','vui'], o=h('div',{id:'z98sp',role:'presentation'});
    var fan=h('div',{class:'fan'}); cards.forEach(function(k,i){ var c=h('div',{class:'cd c'+i}); var im=document.createElement('img'); im.src='img/home/'+k+'.webp'; im.alt=''; c.appendChild(im); fan.appendChild(c) });
    o.appendChild(h('div',{class:'sun'})); o.appendChild(fan); o.appendChild(h('div',{class:'tt'},[h('small',{text:nm?('Chào '+nm+'!'):'Xin chào!'}),h('b',{text:'Ben’s Tiếng Việt'})]));
    document.body.appendChild(o); var done=false; function end(){ if(done) return; done=true; o.classList.add('out'); setTimeout(function(){ try{ o.remove() }catch(e){} },560) }
    o.addEventListener('click',end); setTimeout(end,2500) }catch(e){} }
try{ z98Open() }catch(e){}
/* ===== v99: the app checks for a newer version by itself. Z99V is this build's number (raise it by one with every release;
   build.sh copies it into data/ver.json). If the phone is showing an older saved copy, it throws that copy away and reloads once.
   A small "Version N" line at the bottom of Home shows which one is running. ===== */
var Z99V=116;
function z99Check(){ try{ if(navigator.onLine===false) return; fetch('data/ver.json?t='+Date.now(),{cache:'no-store'}).then(function(r){ return r.ok?r.json():null }).then(function(j){ if(!j||!j.v||j.v<=Z99V) return;
      var k='z99r'+j.v; if(sessionStorage.getItem(k)) return; sessionStorage.setItem(k,'1'); sessionStorage.removeItem('z98');
      var go=function(){ location.reload() }; try{ caches.keys().then(function(ks){ return Promise.all(ks.map(function(n){ return caches.open(n).then(function(c){ return Promise.all([c.delete('./'),c.delete('index.html'),c.delete(location.pathname)]) }) })) }).then(go,go) }catch(e){ go() } }).catch(function(){}) }catch(e){} }
try{ z99Check(); document.addEventListener('visibilitychange',function(){ if(!document.hidden) z99Check() }) }catch(e){}
var z59Hub99=z59Hub; z59Hub=function(){ z59Hub99(); try{ var hub=$('#z-hub'); if(hub&&!hub.querySelector('.z99v')) hub.appendChild(h('div',{class:'z99v',text:'Version '+Z99V})) }catch(e){} };
/* ===== v100: laptop layout and tidy-ups. Ben mostly uses a laptop.
   - Shortcut row under the lesson card: drawn line icons instead of emoji pictures (z100Ico).
   - The rest is CSS at the end of v7.css (block v100): two-column Home on wide screens, shorter Today banner,
     Sharp ears choices without picture hints. ===== */
var Z100I={
  rev:['#E08A00','<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4.5V11h-6.5"/>'],
  sg:['#12A26E','<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>'],
  fc:['#7C5CFC','<rect x="3.5" y="6.5" width="12.5" height="14" rx="2.2"/><path d="M8 3.5h10.3a2.2 2.2 0 0 1 2.2 2.2V17"/>'],
  add:['#F0527A','<circle cx="12" cy="12" r="8.5"/><path d="M12 8v8M8 12h8"/>'],
  book:['#2F7BF6','<path d="M3 5.6C5.6 4 9 4 12 6c3-2 6.4-2 9-.4V19c-2.6-1.5-6-1.5-9 .5-3-2-6.4-2-9-.5z"/><path d="M12 6v13.4"/>'],
  all:['#0FA8A1','<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>']};
function z100Ico(){ try{ Object.keys(Z100I).forEach(function(k){ var b=document.querySelector('#z-hub .z74-'+k), pi=b&&b.querySelector('.pi'); if(!pi||pi.dataset.z100) return; var c=Z100I[k];
      pi.dataset.z100='1'; pi.classList.add('z100i'); pi.style.setProperty('--c',c[0]);
      pi.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+c[1]+'</svg>' }) }catch(e){} }
var z59Hub100=z59Hub; z59Hub=function(){ z59Hub100(); z100Ico() };
try{ z100Ico() }catch(e){}
/* v100: games have their own speed (Ben: "the speech on the game card was really slow"). Lessons keep the app-wide speed (Slow by default);
   inside a game the voice uses S.set.gsp (default Normal). A "Speed: Normal ▾" button in the game header opens the choices. */
var Z100GS=[{k:.75,l:'Slow'},{k:.9,l:'A bit slower'},{k:1,l:'Normal'},{k:1.15,l:'A bit faster'}];
function z100InGame(){ try{ var b=document.getElementById('sheet-body'); return !!(b&&b.classList.contains('z60play')) }catch(e){ return false } }
var SP100=SP; SP=function(){ if(z100InGame()) return S.set.gsp||1; return SP100() };
var speakOne100=speakOne; speakOne=function(text,o){ if(z100InGame()){ o=Object.assign({},o||{}); if(!o.rate) o.rate=S.set.gsp||1 } return speakOne100(text,o) };
function z100GameSpeed(){ var cur=function(){ var k=S.set.gsp||1, l='Normal'; Z100GS.forEach(function(x){ if(Math.abs(x.k-k)<.01) l=x.l }); return l };
  var row=h('div',{class:'speed z100gs',hidden:true}), btn=h('button',{class:'chip z82sp z100gsb','aria-expanded':'false'});
  function draw(){ btn.textContent='Speed: '+cur()+(row.hidden?' ▾':' ▴'); Array.prototype.forEach.call(row.children,function(c,i){ c.setAttribute('aria-pressed',String(Math.abs(Z100GS[i].k-(S.set.gsp||1))<.01)) }) }
  Z100GS.forEach(function(x){ row.appendChild(h('button',{class:'chip',text:x.l,onclick:function(){ S.set.gsp=x.k; save(); row.hidden=true; btn.setAttribute('aria-expanded','false'); draw() }})) });
  btn.onclick=function(){ row.hidden=!row.hidden; btn.setAttribute('aria-expanded',String(!row.hidden)); draw() }; draw();
  return h('div',{class:'z100gsw'},[btn,row]) }
var z60Shell100=z60Shell; z60Shell=function(g,set,total){ var sh=z60Shell100(g,set,total); try{ var hd=sh.body.querySelector('.z60hd'); if(hd&&!sh.body.querySelector('.z100gsw')) hd.parentNode.insertBefore(z100GameSpeed(),hd.nextSibling) }catch(e){} return sh };
/* ===== v101: Today in the painted style, and the main action first.
   - The flat city drawing at the top of Today is now a strip of four painted scenes (a day in Saigon: phở, the market,
     coffee with a friend, meeting someone). Pictures are the img/home ones, already in the offline list.
   - Order (CSS, block v101): today's route with Start, how long today, then the lesson, the sounds course, saving online, your plan.
     On a laptop: route on the left, the lesson's ten steps on the right.
   - The older "How this app works" button is hidden; "Hướng dẫn · how the app works" (the newer guide) stays. ===== */
var Z101ART=[['an','Ăn phở'],['ban2','Đi chợ'],['noichuyen','Cà phê'],['gap','Gặp bạn']];
function z101Today(){ try{ var hero=$('#v-home .zhero'); if(!hero) return; var sc=hero.querySelector('.z12scene');
    if(!hero.querySelector('.z101strip')){ var st=h('div',{class:'z101strip','aria-hidden':'true'});
      Z101ART.forEach(function(a){ var f=h('figure',{},[]), im=document.createElement('img'); im.src='img/home/'+a[0]+'.webp'; im.alt=''; im.decoding='async'; im.draggable=false; f.appendChild(im); f.appendChild(h('figcaption',{text:a[1]})); st.appendChild(f) });
      hero.insertBefore(st,hero.firstChild) }
    var s2=hero.querySelector('.z101strip'); if(s2&&hero.firstChild!==s2) hero.insertBefore(s2,hero.firstChild)
    var zh=$('#z-home'); if(zh&&zh.querySelector('.z57h')) Array.prototype.forEach.call(zh.querySelectorAll(':scope>button.btn.wide'),function(b){ if(b.textContent.trim()==='How this app works') b.hidden=true }) }catch(e){} }
var zRenderHome101=zRenderHome; zRenderHome=function(){ zRenderHome101(); z101Today() };
try{ z101Today() }catch(e){}
/* ---- v102: smooth listening. A phrase with no whole recording used to be stitched from single-word clips,
   each word in a random voice (man, woman, real), so it sounded choppy. Now: one voice per phrase, and if this
   device has a Vietnamese voice, it says the unrecorded phrase in one smooth go instead of stitching. ---- */
/* v115: where a line is looked up. This version 102 code used to look in the built-in sound files only, so from version 102 to 114 the lines people had
   recorded on the recording page (17, about 5,300) were never played, the choice "Real voice first / Computer woman / Computer man" (14) did nothing,
   and "same words, other capitals or punctuation" (79) was off. Now: a real recording first, then the built-in clip in the voice you chose. More in block 121. */
var Z102V=null, Z102OFF=false, Z121={off:0,n:0,bad:{},buf:{},q:[],miss:0,who:null,src:null};
function z121Real(text){ if(Date.now()<Z121.off) return null; var k=String(text).normalize('NFC').trim(), q=z79K(k), m=Z17.map[k]||Z17.map[k.toLowerCase()]||(q&&z79Real()[q]); if(!m||!m.length) return null;
  if(Z121.src!==Z17.map){ Z121.src=Z17.map; Z121.who={}; Object.keys(Z17.map).forEach(function(x){ Z17.map[x].forEach(function(u){ var w=z121Who(u); Z121.who[w]=(Z121.who[w]||0)+1 }) }) }
  var l=m.filter(function(u){ return !Z121.bad[u] }).map(function(u){ return [u,0,1e12,2,z121Who(u)] }); l.sort(function(a,b){ return Z121.who[b[4]]-Z121.who[a[4]] }); return l.length?l:null }   /* two people recorded it: the one who recorded most, so the voice changes as little as possible */
function z121Who(u){ return (/[?&]w=(\w+)/.exec(u)||[])[1]||'' }
function z121Own(text){ var C=AUD.idx&&AUD.idx.clips; if(!C) return null; var k=String(text).normalize('NFC').trim(), c=C[k]||C[k.toLowerCase()], q; if(!c&&(q=z79K(k))) c=C[z79Aud()[q]]; return c&&c.length?c:null }
function z121Pick(c){ var o={r:[2,0,1],f:[0,2,1],m:[1,2,0]}[S.set.vx||'r'], i, m; if(o&&c.length>1){ if(c[0][4]) return c[0]; for(i=0;i<3;i++){ m=c.filter(function(x){ return x[3]===o[i] }); if(m.length) return pick(m) } } return pick(c) }
function z102List(text){ if(!AUD.el||S.set.src==='phone') return null; var v=S.set.vx||'r', o=z121Own(text), r=(v==='f'||v==='m')&&o?null:z121Real(text); return r?(v==='both'&&o?r.concat(o):r):o }
clipFor=function(text){ var c=z102List(text), w=!/\s/.test(String(text).trim()), m; if(!c||(Z102OFF&&w)) return null;
  if(Z102V!=null&&(w||!c[0][4])){ m=(z121Own(text)||c).filter(function(x){ return x[3]===Z102V }); if(m.length) return pick(m) } return z121Pick(c) };
function z102Voice(lists){ var n={}; lists.forEach(function(l){ var seen={}; l.forEach(function(x){ var v=x[3]==null?-1:x[3]; if(!seen[v]){ seen[v]=1; n[v]=(n[v]||0)+1 } }) }); var best=null; Object.keys(n).forEach(function(v){ if(v!=='-1'&&(best===null||n[v]>n[best]||(n[v]===n[best]&&+v<+best))) best=v }); return best===null?null:+best }
var zSay101=zSay; zSay=function(text,o){ var t=String(text).normalize('NFC').trim();
  if(z102List(t)){ Z102V=null; return zSay101(text,o) }
  var lists=tokens(zDigits(t)).filter(isWord).map(function(w){ return z121Own(w.toLowerCase())||z102List(w.toLowerCase()) });
  if(!lists.length||!lists.every(Boolean)){ Z102V=null; return zSay101(text,o) }
  if(speechOK&&VOICES.length){ Z102OFF=true; try{ return zSay101(text,o) } finally{ Z102OFF=false } }
  Z102V=z102Voice(lists); return zSay101(text,o) };
var speak101=speak; speak=function(text,o){ var c=z102List(text), v=null, ws; if(c&&!c[0][4]) v=z121Pick(c)[3]; else if(c&&S.set.wbw&&(ws=tokens(String(text)).filter(isWord)).length>1) v=z102Voice(ws.map(function(w){ return z121Own(w.toLowerCase())||[] }));   /* word by word: the words in one voice, then the recorded person says it whole */
  Z102V=v===undefined?null:v; return speak101(text,o) };
/* ===== 103 · whole sentence =====
   Tap a word anywhere: the card still shows the word, what it means, hear it and save it, exactly as before. Under that it now shows
   the whole sentence (or phrase) the word sits in, with its own English, because a whole sentence often says something a little
   different from its words one by one. Tap the sentence to hear it. Stories keep their own popup, which already shows the line in English.
   The English comes from data/sent.json, built by src/sent/make_sent.py from every content file plus src/sent/extra.tsv (hand-written
   English, which wins). Rebuild it after any content change:  python3 src/sent/make_sent.py .
   The sentence is read from the whole block of text around the word, so bold words, links or a "Name:" in front do not break it. */
var Z103={s:null,busy:null};
function z103Load(){ if(Z103.s) return Promise.resolve(Z103.s); if(Z103.busy) return Z103.busy;
  try{ Z103.busy=fetch('data/sent.json').then(function(r){ return r.ok?r.json():null }).then(function(j){ if(!j||!j.s) throw 0; Z103.s=j.s; Z103.w=j.w||{}; Z103.o=j.o||{}; Z103.z={}; String(j.z||'').split(' ').forEach(function(k){ if(k) Z103.z[k]=1 }); try{ z114Gloss() }catch(e){} return j.s }).catch(function(){ Z103.busy=null; return null }) }catch(e){ Z103.busy=null; return Promise.resolve(null) } return Z103.busy }
function z103Name(t){ return String(t||'').replace(/^\s*[^:“”"|·]{1,24}:\s+(?=\S)/,'') }
function z103En(t){ var k=z79K(t); if(!k) return ''; var s=Z103.s||{}; if(s[k]) return s[k]; var k2=z79K(z103Name(t)); if(k2&&s[k2]) return s[k2];
  try{ var cs=(S.set.myc13||[]).concat(C7.cards||[]); for(var i=0;i<cs.length;i++){ var c=cs[i]; if(c&&c.vi&&c.en&&(z79K(c.vi)===k||z79K(c.vi)===k2)) return String(c.en) } }catch(e){} return '' }
function z103Inline(n){ try{ var d=getComputedStyle(n).display; return d==='inline'||d==='contents' }catch(e){ return true } }
function z103Text(node,off){ /* the text of the block around a text node, with a line break wherever a block starts or ends, and where the tap is in it */
  var b=node.parentNode; while(b&&b!==document.body&&b.nodeType===1&&z103Inline(b)) b=b.parentNode; if(!b||b===document.body) b=node.parentNode;
  var T='', pos=-1, last=null, tw=document.createTreeWalker(b,NodeFilter.SHOW_TEXT,null), n;
  while((n=tw.nextNode())){ var p=n.parentNode; while(p&&p!==b&&z103Inline(p)) p=p.parentNode; if(last!==null&&p!==last) T+='\n'; last=p; if(n===node) pos=T.length+off; T+=n.nodeValue }
  return pos<0?null:{t:T,p:pos} }
function z103Cands(T,p){ function span(re){ var a=p, b=p; while(a>0&&!re.test(T.charAt(a-1))) a--; while(b<T.length&&!re.test(T.charAt(b))) b++; return [a,b] }
  var L=span(/\n/), line=T.slice(L[0],L[1]).trim();
  var G=span(/[\n|·—–]/), seg=T.slice(G[0],G[1]).trim();
  var a=p, b=p; while(a>G[0]&&!/[.!?…]/.test(T.charAt(a-1))) a--; while(b<G[1]&&!/[.!?…]/.test(T.charAt(b))) b++; while(b<G[1]&&/[.!?…”"’)]/.test(T.charAt(b))) b++;
  var sent=T.slice(a,b).replace(/^[\s“"(]+|[\s(]+$/g,'').trim();
  function q(x){ x=String(x||'').replace(/\s+/g,' ').trim(); var o=(x.match(/[“]/g)||[]).length, c=(x.match(/[”]/g)||[]).length; if(c>o) x=x.replace(/”+$/,'').trim(); if(o>c) x=x.replace(/^“+/,'').trim(); return x }
  var out=[], seen=[]; [[sent,0],[z103Name(sent),0],[seg,0],[z103Name(seg),0],[line,1]].forEach(function(x){ var t=q(x[0]); if(t&&seen.indexOf(t)<0){ seen.push(t); out.push({t:t,wide:x[1]}) } }); return out }
function z103Find(w){ try{ var r=w.range, at=z103Text(r.startContainer,r.startOffset); if(!at) return null; var cs=z103Cands(at.t,at.p), wk=z79K(w.vi);
    cs=cs.filter(function(x){ var k=z79K(x.t); return k&&k!==wk&&k.split(' ').length>1&&Z80VN.test(x.t)&&x.t.length<=220 }); if(!cs.length) return null;
    for(var i=0;i<cs.length;i++){ var en=z103En(cs[i].t); if(en) return {vi:z103Name(cs[i].t),en:String(en).replace(/^[“"]+|[”"]+$/g,'')} }
    var o=cs.filter(function(x){ return !x.wide&&x.t.length<=160 })[0]; return o?{vi:z103Name(o.t),en:'',all:cs.map(function(x){ return x.t })}:null }catch(e){ return null } }
function z103Box(f){ var en=h('span',{class:'z103e'+(f.en?'':' z103no'),text:f.en||(Z103.s?'':'…')}); if(!f.en&&Z103.s) en.hidden=true;
  var b=h('button',{class:'z61ps z103s','aria-label':'Hear the whole sentence',onclick:function(){ zSay(f.vi) }},[h('span',{class:'z103p',html:PLAY_ICON}),h('div',{},[h('small',{text:'Cả câu · whole sentence'}),h('b',{text:f.vi}),en])]);
  if(!Z103.s) z103Load().then(function(){ var e2=''; (f.all||[f.vi]).some(function(x){ e2=z103En(x); return !!e2 }); en.textContent=e2; en.hidden=!e2; en.className='z103e' }); return b }
var z80Show103=z80Show; z80Show=function(w){ var f=w&&w.range?z103Find(w):null; z80Show103.apply(this,arguments);
  try{ var p=Z80.pop; if(!p||!f) return; var row=p.querySelector('.z80row');
    if(row) Array.prototype.slice.call(row.querySelectorAll('.chip')).forEach(function(c){ if(/^▶ /.test(c.textContent||'')) c.remove() });   /* the old "▶ the whole line" chip: the sentence box below plays it too */
    var box=z103Box(f); if(row){ p.insertBefore(box,row); if(!row.children.length) row.remove() } else p.appendChild(box) }catch(e){} };
try{ setTimeout(function(){ z103Load() },1200) }catch(e){}

/* ===== 103b · Highlight to see the whole meaning. Everywhere in the app, stories too: tap one word for that word (as before),
   or press and drag to highlight a sentence or a few words and see what they mean together. The meaning comes from data/sent.json:
   the exact words first, then each sentence in them, then the sentence they sit in, and word by word only as a last resort. ===== */
var Z103b={t:0,last:'',drag:0};
function z103bSel(){ try{ var s=window.getSelection&&getSelection(); if(!s||s.isCollapsed||!s.rangeCount) return null; var a=document.activeElement;
    if(a&&(/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)||a.isContentEditable)) return null;
    var r=s.getRangeAt(0).cloneRange(), c=r.commonAncestorContainer, el=c.nodeType===1?c:c.parentNode; if(!el||(el.closest&&el.closest('.z80pop,input,textarea,[contenteditable],[hidden]'))||!el.getClientRects().length) return null;
    /* a drag that starts or ends inside a word takes the whole word */
    var L=/[A-Za-z0-9\u00C0-\u024F\u1E00-\u1EFF\u0300-\u036F]/;
    try{ var a=r.startContainer, o=r.startOffset; if(a.nodeType===3){ while(o>0&&L.test(a.nodeValue.charAt(o-1))) o--; r.setStart(a,o) }
      var b=r.endContainer, e=r.endOffset; if(b.nodeType===3){ while(e<b.nodeValue.length&&L.test(b.nodeValue.charAt(e))) e++; r.setEnd(b,e) } }catch(x){}
    var t=String(r.toString()||'').normalize('NFC').replace(/\s+/g,' ').replace(/^[\s·|—–:;,]+|[\s·|—–:;,]+$/g,'').trim();
    if(!t||t.length>400||!Z80VN.test(t)) return null; var n=(t.match(/[^\s.,!?…;:"“”()\[\]·|\/—–+=<>0-9]+/g)||[]).length; if(n<2) return null;
    return {t:t,r:r} }catch(e){ return null } }
function z103bClean(x){ return String(x||'').replace(/^[“"]+|[”"]+$/g,'').trim() }
function z103bMean(t,r){ var en=z103En(t); if(en) return {en:z103bClean(en)};
  var parts=t.match(/[^.!?…]+[.!?…]*[”"’)]*/g)||[t]; if(parts.length>1){ var all=[]; if(parts.every(function(p){ p=p.trim(); if(!p) return true; var e=z103En(p); if(e) all.push(z103bClean(e)); return !!e })&&all.length) return {en:all.join(' ')} }
  try{ var at=z103Text(r.startContainer,r.startOffset); if(at){ var cs=z103Cands(at.t,at.p), tk=z79K(t);
      for(var i=0;i<cs.length;i++){ var ck=z79K(cs[i].t); if(ck&&ck!==tk&&ck.indexOf(tk)>=0&&cs[i].t.length<=220){ var e2=z103En(cs[i].t); if(e2) return {part:z103Name(cs[i].t),en:z103bClean(e2)} } } } }catch(e){}
  try{ var D=z80Dict(), w=t.match(/[^\s.,!?…;:"“”()\[\]·|\/—–+=<>0-9]+/g)||[], out=[], i2=0; while(i2<w.length){ var hit=null;
      for(var L=Math.min(4,w.length-i2);L>=1&&!hit;L--){ var ph=w.slice(i2,i2+L).join(' '), g=D[z79K(ph)]; if(g){ hit={vi:ph,en:String(g).split(/[;,]/)[0].trim(),n:L} } }
      if(hit){ out.push(hit.vi+' = '+hit.en); i2+=hit.n } else { out.push(w[i2]+' = ?'); i2++ } } if(out.length) return {words:out.join(' · ')} }catch(e){}
  return {} }
function z103bShow(t,r){ if(Z103b.last===t&&Z80.pop&&Z80.pop.classList.contains('z103sel')) return; z80Hide(); Z103b.last=t;
  var p=h('div',{class:'z80pop z61pop z103sel',role:'dialog','aria-label':'What you highlighted'}), en=h('span',{class:'z103e',text:Z103.s?'':'…'}), extra=h('div',{class:'z103x'}), row=h('div',{class:'z80row'});
  p.appendChild(h('div',{class:'z61pw'},[h('button',{class:'play','aria-label':'Hear it',html:PLAY_ICON,onclick:function(){ zSay(t) }}),h('div',{},[h('small',{class:'z103k',text:'Phần bạn chọn · what you highlighted'}),h('b',{class:'z103v',text:t}),en]),h('button',{class:'x',text:'×','aria-label':'Close',onclick:function(){ z80Hide(); Z103b.last=''; try{ getSelection().removeAllRanges() }catch(e){} }})]));
  p.appendChild(extra); p.appendChild(row);
  function fill(){ var m=z103bMean(t,r); extra.innerHTML=''; row.innerHTML='';
    if(m.en&&!m.part){ en.textContent=m.en; en.className='z103e'; try{ var sb=z74SaveBtn(t,m.en,'',''); sb.classList.add('z61sv'); row.appendChild(sb) }catch(e){} }
    else if(m.part){ en.textContent='Part of the sentence below'; en.className='z103e z103no'; extra.appendChild(z103Box({vi:m.part,en:m.en})) }
    else if(m.words){ en.textContent='No meaning for these words together yet. Word by word:'; en.className='z103e z103no'; extra.appendChild(h('p',{class:'z103w',text:m.words})) }
    else { en.textContent='No meaning for these words together yet.'; en.className='z103e z103no' }
    row.hidden=!row.children.length; extra.hidden=!extra.children.length }
  try{ [].forEach.call(document.querySelectorAll('.z61pop:not(.z80pop)'),function(x){ x.hidden=true }); [].forEach.call(document.querySelectorAll('.zw.now'),function(x){ x.classList.remove('now') }) }catch(e){}   /* the story's own word card makes way */
  document.body.appendChild(p); Z80.pop=p; if(Z103.s) fill(); else { row.hidden=extra.hidden=true; z103Load().then(function(){ if(Z80.pop===p) fill() }) }
  try{ S.set.tip103=9; save() }catch(e){} }
function z103bCheck(){ try{ if(typeof Z68!=='undefined'&&Z68.blind&&!$('#sheet').hidden) return; var s=z103bSel(); if(s) z103bShow(s.t,s.r) }catch(e){} }
try{ document.addEventListener('selectionchange',function(){ clearTimeout(Z103b.t); Z103b.t=setTimeout(z103bCheck,Z103b.drag?900:450) });
  document.addEventListener('pointerdown',function(e){ Z103b.drag=1; if(!(e.target&&e.target.closest&&e.target.closest('.z80pop'))) Z103b.last='' },true);
  document.addEventListener('pointerup',function(e){ Z103b.drag=0; clearTimeout(Z103b.t); if(e.target&&e.target.closest&&e.target.closest('button,a,.z80pop')) return; Z103b.t=setTimeout(z103bCheck,60) },true);
  document.addEventListener('touchend',function(){ Z103b.drag=0; clearTimeout(Z103b.t); Z103b.t=setTimeout(z103bCheck,300) },true);
  /* the click that ends a drag across words is not a tap on one word, so it opens no word card (stories included) */
  document.addEventListener('click',function(e){ try{ var t=e.target; if(t&&t.closest&&t.closest('button,a,input,textarea,select,label,.z80pop')) return; if(z103bSel()){ e.stopPropagation(); e.preventDefault() } }catch(x){} },true) }catch(e){}
/* lines you tap for their English (dialogue lines, reading sentences): the first tap still plays the line and shows its English;
   once it is open, tapping a word in it opens the word card for that word instead of playing the line again */
var Z103L=[['.z53dl',function(el){ var e=el.querySelector('div.small.muted'), v=el.querySelector('span'); return e&&!e.hidden&&v&&!v.hidden }],
  ['.z54s',function(el){ var n=el.nextSibling; return n&&n.nodeType===1&&!n.hidden }]];
try{ document.addEventListener('click',function(e){ try{ if(typeof Z68!=='undefined'&&Z68.blind&&!$('#sheet').hidden) return; var t=e.target; if(!t||!t.closest) return;
    for(var i=0;i<Z103L.length;i++){ var el=t.closest(Z103L[i][0]); if(!el) continue; if(!Z103L[i][1](el)) return; if(t.closest('.play,.z80pop')) return;
      var w=z80At(e.clientX,e.clientY); if(!w||!Z80VN.test(w.vi)&&!w.en) return; e.stopPropagation(); e.preventDefault(); z80Show(w); return } }catch(x){} },true) }catch(e){}
/* a screen that closes or opens takes the highlight with it */
try{ var closeSheet103b=closeSheet; closeSheet=function(){ try{ getSelection().removeAllRanges() }catch(e){} Z103b.last=''; return closeSheet103b.apply(this,arguments) }; var zOpen103b=zOpen; zOpen=function(){ try{ getSelection().removeAllRanges() }catch(e){} Z103b.last=''; return zOpen103b.apply(this,arguments) } }catch(e){}
/* a short hint under the word card, the first few times, so the second way is easy to find */
var z80Show103b=z80Show; z80Show=function(w){ z80Show103b.apply(this,arguments); try{ var p=Z80.pop, n=S.set.tip103||0; if(!p||n>=4) return; S.set.tip103=n+1; save(); p.appendChild(h('p',{class:'z103tip',text:'Tip: press and drag across a sentence to see what it means as a whole.'})) }catch(e){} };

/* ===== 108: Bài của thầy · the teacher's own lessons (data/thay.json, built from his Google Sheet; his wording is kept as is)
   Two ways to study each lesson: his mind map (topic → activity → keyword → say your own sentence → his sample sentence)
   and his reflex drill (English → say the Vietnamese question → answer it → his answer). Misses come back (S.set.th108). ===== */
var Z108={L:[]};
try{ fetch('data/thay.json').then(function(r){ return r.ok?r.json():null }).then(function(j){ if(!j) return; Z108.L=j.lessons||[]; z108Put() }).catch(function(){}) }catch(e){}
function z108St(){ return S.set.th108||(S.set.th108={miss:{},done:{}}) }
function z108See(el){ try{ setTimeout(function(){ if(el&&el.isConnected) el.scrollIntoView({block:'start',behavior:'smooth'}) },80) }catch(e){} }
function z108Mic(o){ return zMic()?z56Btn(o):null }
function z108Card(){ var box=h('div',{class:'panel z108',id:'z108'},[z12Head('Bài của thầy','From your teacher'),h('p',{class:'small muted',text:'Your teacher\'s own lessons, in his words. Use them before and after class.'})]);
  Z108.L.forEach(function(L){ var st=z108St(), nm=Object.keys(st.miss).filter(function(k){ return k.indexOf(L.id+':')===0 }).length;
    var row=h('div',{class:'z108les'},[h('div',{class:'z108nm'},[L.mm&&L.mm.img?h('img',{src:L.mm.img,alt:'',class:'z108av'}):null,h('div',{},[h('b',{text:L.name}),h('span',{class:'small muted',text:L.en||''})])])]), btns=h('div',{class:'z108btns'});
    if(L.mm) btns.appendChild(h('button',{class:'btn',text:'Sơ đồ · mind map',onclick:function(){ z108MM(L) }}));
    if(L.px) btns.appendChild(h('button',{class:'btn primary',text:'Phản xạ · reflex drill',onclick:function(){ z108PXStart(L) }}));
    if(nm) btns.appendChild(h('button',{class:'btn',text:'Ôn câu sai · '+nm+' to redo',onclick:function(){ z108PX(L,z108Misses(L),'Ôn câu sai · redo') }}));
    row.appendChild(btns); box.appendChild(row) });
  return box }
/* on Home (the hub), right under today's lesson; on a laptop it sits in the left column */
var z59Hub108=z59Hub; z59Hub=function(){ z59Hub108(); z108Put() };
function z108Put(){ try{ var hub=$('#z-hub'); if(!hub||!Z108.L.length) return; var old=$('#z108'); if(old) old.remove(); var day=hub.querySelector('.z59day'), c=z108Card(); if(day) hub.insertBefore(c,day.nextSibling); else hub.appendChild(c) }catch(e){} }

/* --- his mind map --- */
function z108MM(L){ var M=L.mm, body=zOpen(), tok=Z.tok, ti=-1, ai=-1, step=0, hide=false, mine='';
  function alive(){ return tok===Z.tok&&!$('#sheet').hidden }
  body.appendChild(zTop(L.name+' · sơ đồ',null,null));
  function draw(){ if(!alive()) return; var k=[];
    k.push(h('div',{class:'z108title',text:M.title}));
    k.push(h('div',{class:'z108who'},[M.img?h('img',{src:M.img,alt:''}):null,h('div',{},[h('b',{text:M.who}),h('div',{class:'small',style:'white-space:pre-line',text:M.info})])]));
    var tg=h('div',{class:'z108grid'}); M.topics.forEach(function(t,i){ tg.appendChild(h('button',{class:'z108t'+(i===ti?' on':''),text:t.t,onclick:function(){ ti=i; ai=-1; step=0; hide=false; draw() }})) }); k.push(tg);
    if(ti<0){ k.push(h('div',{class:'panel z108hint',text:M.start})); k.push(h('div',{class:'panel z108steps',text:M.steps})) }
    else { var T=M.topics[ti], ag=h('div',{class:'z108grid a'});
      T.items.forEach(function(it,j){ ag.appendChild(h('button',{class:'z108a'+(j===ai?' on':''),text:it.a,onclick:function(){ if(ai===j){ step=Math.min(2,step+1) } else { ai=j; step=1; mine='' } hide=false; draw() }})) }); k.push(ag);
      if(ai<0){ k.push(h('div',{class:'panel z108hint',text:M.topicHint})); k.push(h('div',{class:'panel',text:M.note})) }
      else { var it=T.items[ai];
        if(!hide){ k.push(h('div',{class:'panel z108kw'},[h('span',{text:'Từ khóa: '}),zVi(it.k,20,false)]));
          if(step<2){ var heard=h('p',{class:'heard',text:mine});
            k.push(h('div',{class:'panel z108sen muted',text:M.actHint}));
            var mic=z108Mic({label:'🎤 Tự đặt câu · say your own sentence',again:'↻ Say it again',start:function(){ heard.textContent='Listening… say your sentence, then tap to stop' },interim:function(t){ heard.textContent=t },done:function(res){ if(!alive()) return; mine=(res.alts&&res.alts[0])||res.text||''; heard.textContent=mine?'You said: '+mine:'I did not hear anything. Try again, or just say it and look.' }});
            if(mic) k.push(mic); k.push(heard);
            k.push(h('button',{class:'btn wide',text:'Xem câu mẫu · see his sentence',onclick:function(){ step=2; draw() }})) }
          else { k.push(h('div',{class:'panel z108sen'},[h('div',{class:'row',style:'flex-wrap:nowrap;justify-content:center'},[zVi(it.s,21,false),zPlay(it.s)]),S.set.th108en&&it.sEn?h('p',{class:'z108en2',text:it.sEn}):null])); if(mine) k.push(h('p',{class:'small muted',text:'You said: '+mine}));
            setTimeout(function(){ if(alive()) zSay(it.s) },200); var d=z108St().done; d[L.id+':m:'+ti+':'+ai]=1; save() } }
        var nx=ai+1<T.items.length?h('button',{class:'btn primary',text:'Tiếp · next ›',onclick:function(){ ai++; step=1; mine=''; hide=false; draw() }}):(ti+1<M.topics.length?h('button',{class:'btn primary',text:'Chủ đề tiếp · next topic ›',onclick:function(){ ti++; ai=-1; step=0; draw() }}):null);
        k.push(h('div',{class:'row z108tools z108act'},[h('button',{class:'chip','aria-pressed':String(hide),text:'Ẩn thông tin',onclick:function(){ hide=!hide; draw() }}),h('button',{class:'chip',text:'Thu gọn nhánh',onclick:function(){ ai=-1; step=0; hide=false; draw() }}),h('button',{class:'chip','aria-pressed':String(!!S.set.th108en),text:S.set.th108en?'English: on':'English: off',onclick:function(){ S.set.th108en=!S.set.th108en; save(); draw() }}),nx])) } }
    k.push(h('p',{class:'small muted z108foot',text:M.foot}));
    zSwap(body,[h('div',{class:'stack z108mm'},k)]); zDay('th') }
  draw() }

/* --- his reflex drill --- */
function z108All(L){ var a=[]; L.px.parts.forEach(function(p,pi){ p.q.forEach(function(q,qi){ a.push({key:L.id+':'+pi+':'+qi,p:p,n:qi+1,q:q}) }) }); return a }
function z108Misses(L){ var m=z108St().miss; return z108All(L).filter(function(x){ return m[x.key] }) }
function z108Dir(){ return S.set.th108dir==='ve'?'ve':'ev' }
function z108Sw(redraw){ /* the two switches, on the start screen and inside the drill */
  var ve=z108Dir()==='ve', en=!!S.set.th108en;
  return h('div',{class:'row z108sw'},[
    h('button',{class:'chip','aria-pressed':String(!ve),text:'English → Việt',onclick:function(){ S.set.th108dir='ev'; save(); redraw() }}),
    h('button',{class:'chip','aria-pressed':String(ve),text:'Việt → English',onclick:function(){ S.set.th108dir='ve'; save(); redraw() }}),
    h('button',{class:'chip','aria-pressed':String(en),text:en?'English: on':'English: off',onclick:function(){ S.set.th108en=!en; save(); redraw() }})]) }
function z108PXStart(L){ var body=zOpen(), P=L.px, all=z108All(L), sh=!!S.set.th108sh;
  body.appendChild(zTop(L.name+' · phản xạ',null,null));
  var k=[h('h1',{text:L.name}),
    h('p',{class:'muted',text:z108Dir()==='ve'?'Việt → English: you hear his Vietnamese and say it in English.':P.flow}),
    h('span',{class:'lbl',text:'Which way'}),z108Sw(function(){ z108PXStart(L) }),
    h('div',{class:'row'},[h('button',{class:'chip','aria-pressed':String(sh),text:'Trộn · shuffle',onclick:function(e){ sh=!sh; S.set.th108sh=sh; save(); e.target.setAttribute('aria-pressed',String(sh)) }})]),
    h('button',{class:'btn primary wide',text:'Tất cả · all '+all.length+' questions',onclick:function(){ z108PX(L,all) }})];
  var g=h('div',{class:'z18grid'}); P.parts.forEach(function(p,pi){ var it=all.filter(function(x){ return x.p===p }); g.appendChild(h('button',{class:'z18tile',onclick:function(){ z108PX(L,it) }},[h('b',{text:p.t}),h('span',{class:'small muted',text:p.en+' · '+it.length})])) });
  k.push(h('span',{class:'lbl',text:'Or one part'})); k.push(g); var ms=z108Misses(L);
  if(ms.length) k.push(h('button',{class:'btn wide',text:'Ôn câu sai · redo the '+ms.length+' you missed',onclick:function(){ z108PX(L,ms,'Ôn câu sai · redo') }}));
  zSwap(body,k) }
function z108PX(L,items,label){ var body=zOpen(), tok=Z.tok, P=L.px, q=items.slice(), i=0, got=0, total=q.length, redo={}, st=z108St();
  if(S.set.th108sh) q=z7Shuffle(q);
  function alive(){ return tok===Z.tok&&!$('#sheet').hidden }
  function vi(t,en,size,showEn){ return h('div',{class:'panel z108q'},[h('div',{class:'row',style:'flex-wrap:nowrap;justify-content:center'},[zVi(t,size||22,false),zPlay(t)]),en?h('p',{class:'z108en2',style:showEn?'':'display:none',text:en}):null]) }
  body.appendChild(zTop(label||(L.name+' · phản xạ'),0,['Back',function(){ SPEECH.lang=''; z108PXStart(L) }]));
  function end(){ SPEECH.lang=''; zDay('th'); tick(); save(); zSwap(body,[h('div',{class:'panel',style:'align-items:center;text-align:center'},[h('span',{class:'lbl',text:'Round done'}),h('div',{class:'score',text:got+' / '+total}),h('p',{class:'muted',text:'you had first try.'}),h('button',{class:'btn primary wide',text:'Done',onclick:function(){ closeSheet(); z108Put() }}),h('button',{class:'btn wide',text:'Go again',onclick:function(){ z108PX(L,items,label) }})])]) }
  function show(){ if(!alive()) return; SPEECH.lang=''; if(i>=q.length) return end(); var x=q[i], ve=z108Dir()==='ve', showEn=!!S.set.th108en, s=0, out=h('div',{class:'stack'}), heard=h('p',{class:'heard'}), bar=$('.sess-top .bar i',body); if(bar) bar.style.width=Math.round(Math.min(i,total)/total*100)+'%';
    var mic=null, btn=h('button',{class:'btn wide'});
    function said(res){ var t=(res&&res.alts&&res.alts[0])||(res&&res.text)||''; return h('p',{class:'small muted',text:'You said: '+(t||'(nothing heard)')}) }
    function listen(o){ if(!zMic()) return null; var lang=ve?'en-US':''; return z56Btn({label:o.label,again:o.again,start:function(){ SPEECH.lang=lang; heard.textContent=o.hint },interim:function(t){ heard.textContent=t },done:function(r){ SPEECH.lang=''; if(alive()) step(r) }}) }
    function step(res){ if(mic){ try{ mic.z56.kill() }catch(e){} mic.remove(); mic=null } heard.textContent='';
      if(s===0){
        if(res&&!ve){ try{ var j=zJudge(x.q.vi,res,{},false); out.appendChild(zHeardView(x.q.vi,res,j)) }catch(e){} } else if(res) out.appendChild(said(res));
        if(ve){ out.appendChild(h('div',{class:'panel z108q'},[h('span',{class:'lbl',text:'In English'}),h('div',{class:'z12prompt',style:'font-size:20px',text:x.q.en})]));
          out.appendChild(h('span',{class:'lbl',text:'Câu trả lời · now say his answer in English'})); out.appendChild(vi(x.q.a,x.q.aEn,20,false)); zSay(x.q.a) }
        else { out.appendChild(vi(x.q.vi,x.q.en,22,false)); zSay(x.q.vi) }
        s=1; mic=listen(ve?{label:'🎤 Say his answer in English',again:'↻ Again',hint:'Listening in English…'}:{label:'🎤 Trả lời · answer it',again:'↻ Answer again',hint:'Listening… answer, then tap to stop'});
        if(mic) btn.parentNode.insertBefore(mic,btn); btn.textContent=ve?'Show the English':(mic?'Show his answer':'I answered · show his answer'); z108See(btn) }
      else { if(res) out.appendChild(said(res));
        if(ve){ var e2=out.querySelector('.z108q:last-child .z108en2')||[].slice.call(out.querySelectorAll('.z108en2')).pop(); if(e2) e2.style.display=''; }
        else out.appendChild(h('div',{class:'panel z108ans'},[h('span',{class:'lbl',text:'Câu trả lời'}),h('div',{class:'row',style:'flex-wrap:nowrap;justify-content:center'},[zVi(x.q.a,20,false),zPlay(x.q.a)]),x.q.aEn?h('p',{class:'z108en2',style:showEn?'':'display:none',text:x.q.aEn}):null,h('p',{class:'small muted',text:'His example. Your own true answer counts too.'})]));
        btn.remove(); if(!ve) zSay(x.q.a);
        out.appendChild(h('div',{class:'row z12two z108act'},[h('button',{class:'btn',text:'Not yet',onclick:function(){ st.miss[x.key]=1; save(); if(!redo[x.key]){ redo[x.key]=1; q.push(x) } i++; show() }}),h('button',{class:'btn primary',text:'Got it',onclick:function(){ if(!redo[x.key]){ got++; delete st.miss[x.key] } save(); i++; show() }})]));
        z108See(out.lastChild.previousSibling||out) } }
    btn.textContent=ve?'Show the English':(zMic()?'Show the question':'I said it · show the question'); btn.onclick=function(){ step(null) };
    mic=listen(ve?{label:'🎤 Say it in English',again:'↻ Again',hint:'Listening in English…'}:{label:'🎤 Hỏi · say the question',again:'↻ Say it again',hint:'Listening… ask it in Vietnamese, then tap to stop'});
    /* his slides: tap 1 shows the question, tap 2 the answer. Tapping the prompt card does the same here. */
    var card=ve?h('div',{class:'panel fcard z12rc z108en'},[h('div',{class:'row',style:'flex-wrap:nowrap;justify-content:center'},[zVi(x.q.vi,24,false),zPlay(x.q.vi)]),h('p',{class:'small muted',text:'Say it in English'}),heard])
      :h('div',{class:'panel fcard z12rc z108en z108tap',onclick:function(){ if(btn.isConnected) btn.click() }},[h('div',{class:'z12prompt',text:x.q.en}),heard]);
    var micSw=zMic()?null:h('button',{class:'chip z108mic',text:'🎤 Turn on the microphone to answer out loud',onclick:function(e){ e.target.disabled=true; micOn().then(function(){ try{ renderMic() }catch(x){} show() },function(){ e.target.textContent='Microphone not allowed here. Tap the card or the button instead.' }) }});
    zSwap(body,[z108Sw(show),h('div',{class:'z108part'},[x.p.img?h('img',{src:x.p.img,alt:''}):null,h('div',{},[h('b',{text:x.p.t}),h('span',{class:'small muted',text:x.p.en})])]),
      h('span',{class:'lbl',text:(i<total?(i+1)+' / '+total:'Once more')+' · '+(ve?'TIẾNG VIỆT → ENGLISH':P.flow)}),card,micSw,mic,out,btn,h('p',{class:'small muted z108foot',text:ve?'':P.foot})]);
    if(ve) setTimeout(function(){ if(alive()) zSay(x.q.vi) },250) }
  show() }
/* the Home card's "to redo" count stays current after a drill is closed */
try{ var closeSheet108=closeSheet; closeSheet=function(){ try{ SPEECH.lang='' }catch(e){} var r=closeSheet108.apply(this,arguments); try{ if($('#z108')) z108Put() }catch(e){} return r } }catch(e){}

/* ===== 112: Từ trái nghĩa · opposites and questions (data/opposites.json, 45 pairs). Five steps for each pair: see both words → say the
   opposite → build the sentence → answer a question → hear an answer and ask the question. "Hỏi đáp" is questions only.
   Review dates use the app's own cards (S.srs, ids "opp:<id>", gradeCard). The English switch is the one in the teacher's lessons (S.set.th108en).
   Opened from Find anything, the Practice page, or the link #opposites. Home is unchanged. ===== */
var Z112={d:null}, Z112N=5;
function z112Load(cb){ if(Z112.d) return cb(Z112.d); fetch('data/opposites.json').then(function(r){ if(!r.ok) throw 0; return r.json() }).then(function(j){ Z112.d=j; cb(j) }).catch(function(){ cb(null) }) }
function z112Id(p){ return 'opp:'+p.id }
function z112Pat(k){ return Z112.d.patterns.filter(function(x){ return x[0]===k })[0] }
/* due pairs first, then new ones in list order, then the ones due soonest */
function z112Pick(ps,n){ function due(p){ return S.srs[z112Id(p)].due }
  var seen=ps.filter(function(p){ return S.srs[z112Id(p)] }).sort(function(a,b){ return due(a)-due(b) }), now=seen.filter(function(p){ return isDue(z112Id(p)) });
  return now.concat(ps.filter(function(p){ return !S.srs[z112Id(p)] }),seen.filter(function(p){ return now.indexOf(p)<0 })).slice(0,n) }
/* the steps for one pair; which word, sentence and questions come up changes with each review */
function z112Steps(p){ var st=S.srs[z112Id(p)], r=st?st.reps+st.lapses:0, n=p.q.length;
  return [{k:'see',p:p},{k:'opp',p:p,flip:r%2},{k:'bld',p:p,flip:(r+1)%2},{k:'ans',p:p,q:p.q[r%n]},{k:'ask',p:p,q:p.q[(r+1)%n],last:1}] }
function z112Words(t){ return tokens(t).filter(isWord).map(function(w,i){ return i||/^(Sài|Grab)$/.test(w)?w:w.charAt(0).toLowerCase()+w.slice(1) }) }
function z112EnSw(redraw){ var en=!!S.set.th108en; return h('button',{class:'chip','aria-pressed':String(en),text:en?'English: on':'English: off',onclick:function(){ S.set.th108en=!en; save(); redraw() }}) }
function z112Line(t,en,size,force){ return h('div',{class:'z112ln'},[h('div',{class:'row',style:'flex-wrap:nowrap;justify-content:center'},[zVi(t,size||22,false),zPlay(t)]),en&&(force||S.set.th108en)?h('p',{class:'z108en2',text:en}):null]) }

/* v114: a picture for each word of the pair. pa / pb in data/opposites.json = the picture to use when the word's own one is missing or does not show the contrast */
function z112Im(p,k,cls){ try{ var f=p['p'+k]||z117Src(p[k]); return f?h('div',{class:'fcpic z12pic '+(cls||'sm')+' z70p z112im','aria-hidden':'true',html:z70Slug(f)}):null }catch(e){ return null } }
var Z112C={do:'x-c-moi',ng:'x-c-vui',no:'x-c-rong',y:'x-c-k-ngon',v:'x-c-mo2'};
function z112Start(){ var body=zOpen(), tok=Z.tok; body.appendChild(zTop('Từ trái nghĩa · opposites and questions',null,null)); body.appendChild(h('p',{class:'muted',text:'Loading…'}));
  z112Load(function(D){ if(tok!==Z.tok||$('#sheet').hidden) return; if(!D){ zSwap(body,[h('p',{class:'muted',text:'The word list did not load. Check the internet and open this again.'}),h('button',{class:'btn wide',text:'Try again',onclick:z112Start})]); return }
    var ps=D.pairs, seen=ps.filter(function(p){ return S.srs[z112Id(p)] }), due=ps.filter(function(p){ return isDue(z112Id(p)) }).length;
    var g=h('div',{class:'z18grid z112g'}); D.groups.forEach(function(G){ var it=ps.filter(function(p){ return p.g===G[0] }), n=it.filter(function(p){ return S.srs[z112Id(p)] }).length;
      g.appendChild(h('button',{class:'z18tile'+(n===it.length?' done':''),onclick:function(){ z112Pairs(it) }},[z112Im({pc:Z112C[G[0]]},'c'),h('b',{text:G[1]}),h('span',{class:'small muted',text:G[2]+' · '+n+' / '+it.length})])) });
    zSwap(body,[h('h1',{text:'Từ trái nghĩa'}),h('p',{class:'muted',text:'Learn two opposite words together, put them in a sentence, then answer and ask questions with them.'}),
      h('div',{class:'row z108sw'},[z112EnSw(z112Start)]),
      h('button',{class:'btn primary wide',text:'Bắt đầu · start '+Z112N+' pairs',onclick:function(){ z112Pairs(ps) }}),
      h('button',{class:'btn wide',text:'Hỏi đáp · 10 questions only',onclick:z112QA}),
      h('p',{class:'small muted',text:seen.length+' of '+ps.length+' pairs started'+(due?' · '+due+' to review':'')}),
      h('span',{class:'lbl',text:'Or pick a group'}),g,
      h('button',{class:'btn wide',text:'Xem hết · see all the pairs',onclick:z112List}),
      h('button',{class:'btn wide',text:'Mẫu câu hỏi · the question patterns',onclick:z112Pats})]) }) }
function z112List(){ var body=zOpen(), D=Z112.d; body.appendChild(zTop('Từ trái nghĩa · all pairs',null,['Back',z112Start]));
  D.groups.forEach(function(G){ body.appendChild(h('span',{class:'lbl',text:G[1]+' · '+G[2]})); var box=h('div',{class:'panel z112all'});
    D.pairs.filter(function(p){ return p.g===G[0] }).forEach(function(p){ box.appendChild(h('div',{class:'z112row'},[h('div',{},[zVi(p.a,19,false),h('span',{class:'small muted',text:p.aEn})]),zPlay(p.a),h('div',{},[zVi(p.b,19,false),h('span',{class:'small muted',text:p.bEn})]),zPlay(p.b)])) }); body.appendChild(box) }) }
function z112Pats(){ var body=zOpen(), D=Z112.d; body.appendChild(zTop('Mẫu câu hỏi · question patterns',null,['Back',z112Start]));
  D.patterns.forEach(function(P){ var ex=[]; D.pairs.forEach(function(p){ p.q.forEach(function(q){ if(q.p===P[0]) ex.push(q) }) });
    body.appendChild(h('div',{class:'panel'},[h('h2',{text:P[1]}),h('p',{class:'small muted',text:P[2]})].concat(ex.slice(0,2).map(function(q){ return h('div',{class:'z112ex'},[z112Line(q.q,q.qEn,19,true),z112Line(q.a,q.aEn,17,true)]) })))) }) }

function z112Pairs(ps){ var L=z112Pick(ps,Z112N), q=[]; L.forEach(function(p){ q=q.concat(z112Steps(p)) }); z112Run(q,'Từ trái nghĩa',function(){ z112Pairs(ps) },L.length) }
function z112QA(){ var ps=Z112.d.pairs, st=ps.filter(function(p){ return S.srs[z112Id(p)] }), all=[]; (st.length>=5?st:ps).forEach(function(p){ p.q.forEach(function(x){ all.push({p:p,q:x}) }) });
  z112Run(z7Shuffle(all).slice(0,10).map(function(x,i){ return {k:i%2?'ask':'ans',p:x.p,q:x.q} }),'Hỏi đáp',z112QA,0) }
function z112Run(q,label,again,nPairs){ var body=zOpen(), tok=Z.tok, i=0, got=0, asked=0, miss={}, mic=null;
  function alive(){ return tok===Z.tok&&!$('#sheet').hidden }
  function kill(){ if(mic){ try{ mic.z56.kill() }catch(e){} mic.remove(); mic=null } }
  function say(t){ setTimeout(function(){ if(alive()) zSay(t) },200) }
  function next(ok){ var x=q[i]; kill(); if(x.k!=='see'){ asked++; if(ok) got++; else miss[x.p.id]=(miss[x.p.id]||0)+1 }
    if(x.last) gradeCard(z112Id(x.p),miss[x.p.id]>1?0:miss[x.p.id]?1:2); i++; show() }
  function end(){ zDay('op'); tick(); save(); zSwap(body,[h('div',{class:'panel',style:'align-items:center;text-align:center'},[h('span',{class:'lbl',text:'Round done'}),h('div',{class:'score',text:got+' / '+asked}),
      h('p',{class:'muted',text:nPairs?nPairs+' pairs practised. The ones you missed come back sooner.':'questions you had.'}),h('button',{class:'btn primary wide',text:'Tiếp · another round',onclick:again}),h('button',{class:'btn wide',text:'Done',onclick:z112Start})])]) }
  function act(kids){ return h('div',{class:'row z12two z108act'},kids) }
  function grade(){ return act([h('button',{class:'btn',text:'Not yet',onclick:function(){ next(false) }}),h('button',{class:'btn primary',text:'Got it',onclick:function(){ next(true) }})]) }
  /* say it out loud, then look. target = what the microphone checks against (null: it only writes down what it heard) */
  function speak(o){ var out=h('div',{class:'stack'}), heard=h('p',{class:'heard'}), btn=h('button',{class:'btn wide',text:zMic()?o.show:'I said it · '+o.show.charAt(0).toLowerCase()+o.show.slice(1),onclick:function(){ reveal(null) }});
    function reveal(res){ if(!alive()||!btn.parentNode) return; kill(); heard.textContent='';
      if(res&&o.target){ try{ out.appendChild(zHeardView(o.target,res,zJudge(o.target,res,{},false))) }catch(e){} } else if(res) out.appendChild(h('p',{class:'small muted',text:'You said: '+((res.alts&&res.alts[0])||res.text||'(nothing heard)')}));
      o.answer.forEach(function(k){ if(k) out.appendChild(k) }); btn.remove(); out.appendChild(grade()); say(o.say); z108See(out.lastChild.previousSibling||out) }
    mic=z108Mic({label:o.mic,again:'↻ Say it again',start:function(){ heard.textContent='Listening… say it in Vietnamese, then tap to stop' },interim:function(t){ heard.textContent=t },done:reveal});
    var micSw=zMic()?null:h('button',{class:'chip z108mic',text:'🎤 Turn on the microphone to answer out loud',onclick:function(e){ e.target.disabled=true; micOn().then(function(){ try{ renderMic() }catch(x){} if(alive()) show() },function(){ e.target.textContent='Microphone not allowed here. Say it, then tap the button.' }) }});
    return [h('div',{class:'panel fcard z12rc z108en'},o.card.concat([heard])),micSw,mic,out,btn] }
  /* tap the words in order */
  function build(vi,en){ var W=z112Words(vi), at=0, bad=0, line=h('div',{class:'z112out'}), bank=h('div',{class:'z112bank'}), out=h('div',{class:'stack'}), skip=h('button',{class:'btn wide',text:'Show the sentence',onclick:function(){ bad=9; done() }});
    function done(){ if(!skip.parentNode) return; bank.remove(); skip.remove(); line.remove(); out.appendChild(h('div',{class:'panel z108q'},[z112Line(vi,'',22)])); say(vi);
      out.appendChild(h('p',{class:'small muted',style:'text-align:center',text:bad>2?'Say it out loud twice, then go on.':'Đúng rồi! Now say it out loud.'})); out.appendChild(act([h('button',{class:'btn primary',text:'Tiếp · next ›',onclick:function(){ next(bad<=2) }})])) }
    z7Shuffle(W.map(function(w,k){ return k })).forEach(function(k){ var b=h('button',{class:'z112w',text:W[k],onclick:function(){ if(b.disabled) return;
        if(W[k]===W[at]){ b.disabled=true; line.appendChild(h('span',{text:W[k]})); at++; if(at===W.length) done(); else if(at===W.length-1){ var r=[].filter.call(bank.children,function(x){ return !x.disabled })[0]; if(r) r.click() } }   /* v114: the last word drops in by itself */
        else { bad++; b.classList.add('bad'); setTimeout(function(){ b.classList.remove('bad') },450) } }}); bank.appendChild(b) });
    return [h('div',{class:'panel fcard z12rc z108en'},[h('div',{class:'z12prompt',text:en}),line]),bank,out,skip] }
  function show(){ if(!alive()) return; kill(); if(i>=q.length) return end(); var x=q[i], p=x.p, L, k, bar=$('.sess-top .bar i',body); if(bar) bar.style.width=Math.round(i/q.length*100)+'%';
    if(x.k==='see'){ L='1 · Hai từ · see the pair';
      k=[h('div',{class:'z112two'},[['a','sa'],['b','sb']].map(function(s){ return h('div',{class:'panel z112side'},[z112Im(p,s[0]),z112Line(p[s[0]],p[s[0]+'En'],28,true),z112Line(p[s[1]],p[s[1]+'En'],18,true)]) })),
        p.n?h('p',{class:'small muted',style:'text-align:center',text:p.n}):null,act([h('button',{class:'btn primary',text:'Tiếp · next ›',onclick:function(){ next(true) }})])]; say(p.a+', '+p.b) }
    else if(x.k==='opp'){ var A=x.flip?'b':'a', B=x.flip?'a':'b'; L='2 · Trái nghĩa · say the opposite';
      k=speak({card:[z112Im(p,A),z112Line(p[A],p[A+'En'],30),h('p',{class:'small muted',text:'What is the opposite?'})],target:p[B],mic:'🎤 Say the opposite',show:'Show the opposite',say:p[B],answer:[h('div',{class:'panel z108q'},[z112Im(p,B),z112Line(p[B],p[B+'En'],28,true)])]}); say(p[A]) }
    else if(x.k==='bld'){ L='3 · Đặt câu · build the sentence'; k=x.flip?build(p.sb,p.sbEn):build(p.sa,p.saEn) }
    else { var P=z112Pat(x.q.p), hint=h('div',{class:'z112pat'},[h('b',{text:P[1]}),h('span',{class:'small muted',text:P[2]})]);
      if(x.k==='ans'){ L=(nPairs?'4 · ':'')+'Trả lời · answer the question';
        k=speak({card:[z112Line(x.q.q,x.q.qEn,24),h('p',{class:'small muted',text:'Answer it in Vietnamese. Try to use '+p.a+' or '+p.b+'.'})],target:null,mic:'🎤 Trả lời · answer',show:'Show an answer',say:x.q.a,
          answer:[h('div',{class:'panel z108ans'},[h('span',{class:'lbl',text:'One good answer'}),z112Line(x.q.a,x.q.aEn,21),h('p',{class:'small muted',text:'Your own true answer counts too.'})])]}); say(x.q.q) }
      else { L=(nPairs?'5 · ':'')+'Đặt câu hỏi · ask the question';
        k=speak({card:[h('span',{class:'lbl',text:'The answer is'}),z112Line(x.q.a,x.q.aEn,24),h('p',{class:'small muted',text:'What was the question?'}),hint],target:x.q.q,mic:'🎤 Hỏi · ask the question',show:'Show the question',say:x.q.q,
          answer:[h('div',{class:'panel z108q'},[z112Line(x.q.q,x.q.qEn,22)])]}); say(x.q.a) } }
    zSwap(body,[h('div',{class:'row between'},[h('span',{class:'lbl',text:L}),/^(see|bld)$/.test(x.k)?null:z112EnSw(show)])].concat(k)) }   /* v114: these two steps always show the English, so no switch there */
  body.appendChild(zTop(label,0,['Back',z112Start])); show() }

/* where it is listed: the Practice page and Find anything */
var z8RenderPrac112=z8RenderPrac; z8RenderPrac=function(){ z8RenderPrac112(); try{ var el=$('#z-prac'); if(!el||el.querySelector('.z112pt')) return; el.appendChild(h('button',{class:'btn wide z112pt',onclick:z112Start},[h('b',{text:'Từ trái nghĩa · opposites'}),h('span',{text:' · learn two words together, then ask and answer'})])) }catch(e){} };
var z74Items112=z74Items; z74Items=function(){ var G=z74Items112(); try{ G[1][1].splice(2,0,['Từ trái nghĩa','Opposites and questions','opposites questions answer ask describe adjectives words trai nghia hoi dap','puzzle-piece',function(){ z112Start() }]) }catch(e){} return G };
/* the direct link #opposites (waits for the first-time set-up to finish) */
function z112Hash(){ if(location.hash!=='#opposites') return; try{ history.replaceState(null,'','#prac') }catch(e){} go('prac'); var n=0; (function w(){ if(S.set.ob7&&$('#sheet').hidden) return z112Start(); if(++n<200) setTimeout(w,900) })() }
try{ window.addEventListener('hashchange',z112Hash); setTimeout(z112Hash,900) }catch(e){}

/* ===== 113: a copy of your progress as a file (Progress tab, under the online code). Reads only: it never changes or uploads anything ===== */
function z113Name(){ var d=new Date(), p=function(n){ return (n<10?'0':'')+n }; return 'tieng-viet-progress-'+d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())+'.json' }
function z113Data(){ return JSON.stringify({app:'bens-tieng-viet',v:Z99V,savedAt:new Date().toISOString(),state:S}) }
function z113Save(msg){ var name=z113Name(), txt=z113Data(), done=function(){ S.set.copy113=Date.now(); save(); msg.textContent='Copy made: '+name };
  try{ var f=new File([txt],name,{type:'application/json'}); if(navigator.canShare&&navigator.canShare({files:[f]})&&/iPhone|iPad|Android/i.test(navigator.userAgent)) return navigator.share({files:[f],title:name}).then(done,function(e){ msg.textContent=e&&e.name==='AbortError'?'Not saved. Nothing changed.':'Could not open the share sheet. Try again on a computer.' }) }catch(e){}
  try{ var u=URL.createObjectURL(new Blob([txt],{type:'application/json'})), a=h('a',{href:u,download:name}); document.body.appendChild(a); a.click(); a.remove(); setTimeout(function(){ URL.revokeObjectURL(u) },4000); done() }catch(e){ msg.textContent='This browser could not make the file.' } }
function z113Panel(){ var t=S.set.copy113, msg=h('p',{class:'small muted',text:t?'Last copy: '+new Date(t).toLocaleDateString():'No copy made on this device yet.'});
  return h('div',{class:'panel',id:'z113'},[h('span',{class:'lbl',text:'Keep a copy'}),h('p',{class:'small muted',text:'Makes one small file with all your progress. Save it to Google Drive or Files once a month. It has no recordings and not your sign-in code.'}),h('button',{class:'btn wide',text:'Save a copy of my progress',onclick:function(){ z113Save(msg) }}),msg]) }
var z8RenderProg113=z8RenderProg; z8RenderProg=function(){ z8RenderProg113(); try{ var el=$('#z-prog'); if(!el||$('#z113')) return; el.insertBefore(z113Panel(),$('#z31fresh')||null) }catch(e){} };

/* ===== 114 · every word, everywhere =====
   Asked by Ben (25 Dec 2026): go through the missing English meanings and the tap-to-translate behaviour.
   Before: tapping a word in a drill only played it, words on buttons and answers could not be looked up at all, a phrase could run
   across a comma, about 430 words had no meaning, and story words used a smaller word list than the rest of the app.
   Now there is one word list (cards, units, glosses, plus "w" and "o" in data/sent.json, made from src/sent/words.tsv) and one card:
     - tap a word in any text, drills included
     - press and hold (or right-click) a word on a button, an answer, or a line that does something else when tapped
     - once a question is answered, a normal tap on an answer opens the card too
     - tap the same word again inside a phrase for just that one word; the parts of a phrase are listed under it
     - on a laptop the card opens next to the word, on a phone at the bottom; Esc closes the card first, not the whole lesson
   Words of a hidden story (Z68.blind) stay hidden. Test: src/tests/t114.mjs, audit of every screen: src/tests/audit114.mjs */
var Z114={cur:null,r:null,sw:0,tm:0,h:null,g:null,d:null,raf:0};
var Z114W=/[^\s.,!?…;:"“”„()\[\]{}·•|\/\\—–\-+=<>→←↑↓▶✓✕×*&%$#@~^0-9]+/g;
/* words that are written the same in English: in a text without Vietnamese marks around them they are English */
var Z114EN={}; 'a ai an at atm ban bay ben bi bun ca can canada california arizona con david do em gay gym ha hana hang hay ho him in jake karaoke kia la landmark len leo long lung may me menu mike no o on online peter phoenix piano pin sang say shipper sim size so song sung taxi ten the them then thin thu tim tin to tom ton tong tranh u vi walker wifi yoga zalo grab am'.split(' ').forEach(function(w){ Z114EN[w]=1 });
var Z114ST={}; 'the and for you with not are was that this from who what very has have its can too more'.split(' ').forEach(function(w){ Z114ST[w]=1 });
function z114Vn(w){ return Z80VN.test(String(w).normalize('NFC')) }
/* the one word list */
var z80Dict114=z80Dict; z80Dict=function(){ var d=z80Dict114(); if(Z103.w&&Z114.d!==d){ Object.keys(Z103.o||{}).forEach(function(k){ d[k]=Z103.o[k] }); Object.keys(Z103.w).forEach(function(k){ if(!d[k]) d[k]=Z103.w[k] }); Z114.d=d } return d };
function z114Gloss(){ if(!Z103.w||typeof C6==='undefined'||!C6.gloss||Z114.g===C6.gloss) return; try{ z61Gloss() }catch(e){} var G=C6.gloss; Object.keys(Z103.o||{}).forEach(function(k){ G[k]=Z103.o[k] }); Object.keys(Z103.w).forEach(function(k){ if(!G[k]) G[k]=Z103.w[k] }); Z114.g=G }
var zGlossSpans114=zGlossSpans; zGlossSpans=function(){ try{ z114Gloss() }catch(e){} return zGlossSpans114.apply(this,arguments) };
/* the text of the block around a text node (inline pieces joined, a line break where a block or a <br> ends), with a map back to the nodes */
function z114Block(node,off){ var b=node.parentNode; while(b&&b!==document.body&&b.nodeType===1&&z103Inline(b)) b=b.parentNode; if(!b||b===document.body) b=node.parentNode;
  var T='', map=[], pos=-1, last=null, tw=document.createTreeWalker(b,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT,null), n;
  while((n=tw.nextNode())){ if(n.nodeType===1){ if(n.tagName==='BR') T+='\n'; continue }
    var p=n.parentNode; while(p&&p!==b&&z103Inline(p)) p=p.parentNode; if(last!==null&&p!==last) T+='\n'; last=p; if(n===node) pos=T.length+off; map.push([T.length,n]); T+=n.nodeValue }
  return pos<0?null:{t:T,p:pos,m:map} }
z103Text=function(node,off){ var r=z114Block(node,off); return r?{t:r.t,p:r.p}:null };
function z114Pt(m,i,end){ for(var k=m.length-1;k>=0;k--) if(end?i>m[k][0]:i>=m[k][0]) return [m[k][1],Math.min(i-m[k][0],m[k][1].nodeValue.length)]; return [m[0][1],0] }
function z114Sent(en){ return /[.?!]\)?$/.test(String(en).trim())||/\b(I|you|he|she|we|they|it's|I'm|you're|is|are|am)\b/.test(String(en).split(';')[0]) }   /* a whole sentence on a card, not a word */
function z114Stem(v){ var o={}; String(v).replace(/\([^)]*\)/g,'').toLowerCase().replace(/[a-z]{3,}/g,function(x){ if(!Z114ST[x]) o[x.replace(/(ing|ed|es|s|y|ie|e)$/,'')]=1; return x }); return o }
function z114Share(a,b){ var x=z114Stem(a), y=z114Stem(b); return Object.keys(x).some(function(k){ return y[k] }) }
function z114Short(en){ var s=String(en).split(';').slice(0,2).join(';').trim(); if(s.length>34) s=String(en).split(';')[0].trim(); return s.length>40?s.slice(0,38).replace(/\s+\S*$/,'')+'…':s }
/* the word at a place in the text: the longest known word or phrase that holds it, never across a comma, a dot or a line */
function z114Read(node,off,sure){ var B=z114Block(node,off); if(!B) return null; var T=B.t, toks=[], m, ti=-1, i; Z114W.lastIndex=0;
  while((m=Z114W.exec(T))) toks.push({w:m[0],a:m.index,b:m.index+m[0].length});
  for(i=0;i<toks.length;i++) if(B.p>=toks[i].a&&B.p<=toks[i].b){ ti=i; break } if(ti<0) return null;
  function cut(j){ var s=T.slice(toks[j].b,toks[j+1].a); return /[^\s\-]/.test(s)||/\n/.test(s) }
  var lo=ti, hi=ti; while(lo>0&&!cut(lo-1)) lo--; while(hi<toks.length-1&&!cut(hi)) hi++;
  var D=z80Dict(), K=toks.map(function(t){ return z79K(t.w) });
  if(!sure&&!z114Vn(toks[ti].w)){ if(!D[K[ti]]) return null; var marks=false, odd=false, plain=true;
    for(i=lo;i<=hi;i++){ if(z114Vn(toks[i].w)) marks=true; else if(!D[K[i]]) odd=true; if(!Z114EN[K[i]]) plain=false }
    if(odd){ if(Z114EN[K[ti]]||!((ti>lo&&z114Vn(toks[ti-1].w))||(ti<hi&&z114Vn(toks[ti+1].w)))) return null } else if(!marks&&plain) return null }
  var seg=T.slice(toks[lo].a,toks[hi].b).replace(/\s+/g,' ').trim();
  function word(a,b){ var g=document.createRange(), s=z114Pt(B.m,toks[a].a,false), e=z114Pt(B.m,toks[b].b,true); g.setStart(s[0],s[1]); g.setEnd(e[0],e[1]);
    var w={vi:T.slice(toks[a].a,toks[b].b).replace(/\s+/g,' '),en:D[K.slice(a,b+1).join(' ')]||'',range:g,line:seg}; if(!w.en&&a===b&&/^[A-ZÀ-ỸĐ]/.test(w.vi)) w.name=1; return w }
  var best=null; for(var len=Math.min(4,hi-lo+1);len>=2&&!best;len--) for(var a=Math.max(lo,ti-len+1);a<=ti&&a+len-1<=hi;a++){ var e0=D[K.slice(a,a+len).join(' ')]; if(e0&&!(len>2&&z114Sent(e0))){ best=[a,a+len-1]; break } }
  var one=word(ti,ti); if(!best) return one.en?one:z114Half(one,K[ti],node);
  var w=word(best[0],best[1]), n=best[1]-best[0]+1, parts=[];
  if(n===2){ var p1=D[K[best[0]]], p2=D[K[best[1]]]; if(p1&&p2&&(z114Share(w.en,p1)||z114Share(w.en,p2))) parts=[[best[0],best[0]],[best[1],best[1]]] }
  else for(i=best[0];i<=best[1];){ for(len=Math.min(n-1,best[1]-i+1);len>1;len--) if(D[K.slice(i,i+len).join(' ')]) break; if(D[K.slice(i,i+len).join(' ')]) parts.push([i,i+len-1]); i+=len }
  var fam={whole:function(){ var x=word(best[0],best[1]); x.fam=fam; x.one=one; return x },en:w.en,vi:w.vi,parts:parts.map(function(q){ var x=word(q[0],q[1]); return {vi:x.vi,en:x.en,go:function(){ x.fam=fam; x.part=1; return x }} })};
  w.fam=fam; if(one.en||one.name){ one.fam=fam; one.part=1; w.one=one } return w }
/* a tile can hold half of a word that means nothing on its own (phê, gòn, xế): say which word it belongs to, first the one whose other half is on the same screen */
function z114Half(w,k,node){ try{ var D=z80Dict(), cap=/^[A-ZÀ-ỸĐ]/.test(w.vi); if(Z114.hd!==D||Z114.hw!==Z103.w){ var H={}; Object.keys(D).forEach(function(x){ var p=x.split(' '); if(p.length>1&&p.length<5&&!(p.length>2&&z114Sent(D[x]))) p.forEach(function(q){ (H[q]=H[q]||[]).push(x) }) }); Z114.hd=D; Z114.hw=Z103.w; Z114.hm=H }
    if((Z103.z||{})[k]){ w.name=0; w.snd=1; return w } var L=Z114.hm[k]; if(!L) return w; var e=node.nodeType===1?node:node.parentNode, box=(e.closest&&e.closest('#sheet-body,.view'))||document.body, t=z79K(box.textContent), n=function(x){ return x.split(' ').length };
    var fit=L.filter(function(x){ return x.split(' ').every(function(q){ return t.indexOf(q)>=0 }) }); if(cap&&!fit.length) return w;
    var x=(fit.length?fit:L).slice().sort(function(a,b){ return n(a)-n(b) })[0], en=D[x], vi=cap&&/^[A-ZÀ-ỸĐ]/.test(en)?x.split(' ').map(function(q){ return q.charAt(0).toUpperCase()+q.slice(1) }).join(' '):x;
    w.name=0; w.half={vi:vi,en:en}; w.part=1; w.fam={vi:vi,en:en,parts:[],whole:function(){ return {vi:vi,en:en,range:w.range,line:w.line} }} }catch(e){} return w }
/* what is written under the finger. It measures the words themselves, so it also works on buttons, where the browser gives no text position */
function z114Hit(x,y,el){ el=el||document.elementFromPoint(x,y); if(!el||el.nodeType!==1||(el.closest&&el.closest('input,textarea,select,.zhid:not(.on),.z7q.hid,.zblind'))) return null;   /* hidden words stay hidden */
  function inside(rs){ for(var i=0;i<rs.length;i++) if(x>=rs[i].left-3&&x<=rs[i].right+3&&y>=rs[i].top-3&&y<=rs[i].bottom+3) return true; return false }
  var tw=document.createTreeWalker(el,NodeFilter.SHOW_TEXT,null), g=document.createRange(), n, k=0, m;
  while((n=tw.nextNode())&&k++<900){ if(!/\S/.test(n.nodeValue)) continue; g.selectNodeContents(n); if(!inside(g.getClientRects())) continue;
    Z114W.lastIndex=0; while((m=Z114W.exec(n.nodeValue))){ g.setStart(n,m.index); g.setEnd(n,m.index+m[0].length); if(inside(g.getClientRects())) return {n:n,o:m.index} } }
  return null }
function z114Sure(n){ var e=n.parentNode; return !!(e&&e.closest&&e.closest('.z27tile,.z60tile.l,.vi,.tapw,.zw,[lang="vi"],.w0,.w1,.w2,.w3,.w4,.w5')) }   /* text the app itself wrote as Vietnamese */
z80At=function(x,y,el){ var p=z114Hit(x,y,el); return p?z114Read(p.n,p.o,z114Sure(p.n)):null };
function z114Same(a,b){ return !!(a&&b&&a.startContainer===b.startContainer&&a.startOffset===b.startOffset&&a.endContainer===b.endContainer&&a.endOffset===b.endOffset) }
/* the card: next to the word on a wide screen, at the bottom on a phone */
function z114Place(){ var p=Z80.pop, r=Z114.r; if(!p) return; var wide=false; try{ wide=matchMedia('(min-width:900px)').matches }catch(e){} var b=null; if(wide&&r) try{ var rs=r.getClientRects(); b=rs.length?rs[0]:null }catch(e){}
  if(!b||(!b.width&&!b.height)){ p.classList.remove('z114near','up'); p.style.left=p.style.top=p.style.right=p.style.bottom=''; return }
  if(b.bottom<0||b.top>innerHeight){ z80Hide(); return }
  p.classList.add('z114near'); var W=p.offsetWidth, H=p.offsetHeight, x=Math.max(12,Math.min(innerWidth-W-12,b.left+b.width/2-W/2)), y=b.bottom+12, up=false;
  if(y+H>innerHeight-10){ if(b.top-H-12>8){ y=b.top-H-12; up=true } else { y=Math.max(8,innerHeight-H-10); if(b.right+W+14<innerWidth) x=b.right+14; else if(b.left-W-14>0) x=b.left-W-14 } }
  p.classList.toggle('up',up); p.style.left=Math.round(x)+'px'; p.style.top=Math.round(y)+'px'; p.style.right=p.style.bottom='auto'; p.style.setProperty('--ax',Math.round(Math.max(18,Math.min(W-18,b.left+b.width/2-x)))+'px') }
function z114Dress(w,held){ var p=Z80.pop; if(!p||!w) return; Z114.cur=w; Z114.r=w.range||null; var none=function(){ if(!w.half&&!w.en&&w.range) z114Half(w,z79K(w.vi),w.range.startContainer); return w.half?'part of “'+w.half.vi+'” · '+z114Short(w.half.en):w.snd?'for sound practice, no meaning here':w.name?'a name':'no note for this word yet' }, sp=p.querySelector('.z61pw div span');
  if(sp&&!w.en){ sp.textContent=Z103.w?none():'…'; if(!Z103.w) z103Load().then(function(){ if(Z80.pop!==p) return; sp.textContent=z80Dict()[z79K(w.vi)]||none(); z114Place() }) }
  var se=p.querySelector('.z103s'), sv=se&&se.querySelector('b'), sx=se&&se.querySelector('.z103e'); function wbw(){ if(!sx||(sx.textContent&&sx.textContent!=='…')) return; var t=z114Words(sv.textContent); if(t){ sx.textContent='Word by word: '+t; sx.className='z103e z103no'; sx.hidden=false } }
  if(se){ if(Z103.s) wbw(); else z103Load().then(function(){ setTimeout(function(){ if(Z80.pop===p){ wbw(); z114Place() } },30) }) }
  var f=w.fam; if(f){ var L=(w.part?[{vi:f.vi,en:f.en,go:f.whole}]:[]).concat(f.parts); if(L.length>(w.part?0:1)) p.insertBefore(h('div',{class:'z114p'},L.map(function(q){ var on=w.part&&q.vi===w.vi; return h('button',{class:'z114c'+(on?' on':''),onclick:function(ev){ ev.stopPropagation(); z80Show(q.go()) }},[h('b',{text:q.vi}),h('span',{text:z114Short(q.en)})]) })),p.querySelector('.z61pw').nextSibling) }
  try{ if(!held&&(S.set.tip103||0)>=4&&(S.set.tip114||0)<3&&!p.querySelector('.z103tip')){ S.set.tip114=(S.set.tip114||0)+1; save(); p.appendChild(h('p',{class:'z103tip',text:'Tip: words on buttons and answers work too. Press and hold one, or right-click it.'})) } }catch(e){}
  z114Place() }
var z80Hide114=z80Hide; z80Hide=function(){ Z114.cur=null; Z114.r=null; return z80Hide114.apply(this,arguments) };
var z80Show114=z80Show; z80Show=function(w,held){ var c=Z80.pop&&Z114.cur; if(w&&w.one&&c&&z114Same(c.range,w.range)) w=w.one; z80Show114.call(this,w); try{ z114Dress(w,held) }catch(e){} };
var z103bShow114=z103bShow; z103bShow=function(t,r){ z103bShow114.apply(this,arguments); try{ if(Z80.pop&&Z80.pop.classList.contains('z103sel')){ Z114.r=r; z114Place(); if(!Z103.s) z103Load().then(z114Place) } }catch(e){} };
/* the whole sentence around a word. Notes in English that hold a Vietnamese word ("Ask Thầy Tâm to check them.") are not a sentence to translate:
   there it takes just the Vietnamese stretch. Labels with a number, a tick or a plus sign use the English of the label itself. No English at all: word by word. */
var Z114FN={}; 'the is are of and to with for in on at this that it you your my a an not has have he she they we i be do'.split(' ').forEach(function(w){ Z114FN[w]=1 });
function z114Eng(t){ var D=z80Dict(), n=0, sc=0, m; var re=new RegExp(Z114W.source,'g'); while((m=re.exec(t))){ n++; var x=m[0]; if(z114Vn(x)) continue; var k=z79K(x); if(Z114FN[k]){ sc+=D[k]?.5:1; continue } if(D[k]||x.length<3) continue; sc+=/^[A-Z]/.test(x)?.5:1 } return n>0&&(sc>=2||sc/n>=.25) }
function z114Run(T,p){ var D=z80Dict(), toks=[], m, i, ti=-1, re=new RegExp(Z114W.source,'g'); while((m=re.exec(T))) toks.push({w:m[0],a:m.index,b:m.index+m[0].length}); for(i=0;i<toks.length;i++) if(p>=toks[i].a&&p<=toks[i].b){ ti=i; break } if(ti<0) return '';
  function ok(j){ var x=toks[j].w; return z114Vn(x)||(D[z79K(x)]&&!Z114EN[z79K(x)]) } function cut(j){ return /[^\s,\-0-9]|\n/.test(T.slice(toks[j].b,toks[j+1].a)) }
  var lo=ti, hi=ti; while(lo>0&&!cut(lo-1)&&ok(lo-1)) lo--; while(hi<toks.length-1&&!cut(hi)&&ok(hi+1)) hi++; return T.slice(toks[lo].a,toks[hi].b).replace(/\s+/g,' ').trim() }
function z114As(w,ch){ try{ var T=(ch.lines||[]).map(function(l){ return l.vi }).join(' \n '), L=T.toLowerCase(), i=-1; while((i=L.indexOf(w,i+1))>=0){ if(/[\p{L}]/u.test(T[i-1]||'')||/[\p{L}]/u.test(T[i+w.length]||'')) continue; if(i&&!/(^|[.?!:“"\n])\s*[“"]?$/.test(T.slice(0,i))) return T.substr(i,w.length) } if(/^[^;(]*\(a (family )?name\)/.test(C6.gloss[w]||'')) return w.charAt(0).toUpperCase()+w.slice(1) }catch(e){} return w }   /* saved words are kept in small letters: show one the way the story writes it (người Úc) */
function z114First(en){ var x=String(en||''), y=x.replace(/\([^)]*\)/g,'').split(/[;,]/)[0].trim(); return y||x.replace(/[()]/g,'').split(/[;,]/)[0].trim() }
/* the learner's own answers (name, district, job … filled into a sentence by the app): the English is filled in the same way. Only an exact match counts. */
var Z114ME={ten:'My name is {name}.',nuoc:'I’m from {country}.','den-tu':'I come from {home}.',song:'I live in {district}.',c20:'I’m living in {district}.',tuoi:'I’m {age} years old.','sinh-nam':'I was born in {year}.',nghe:'I’m {job}.','so-dt':'My phone number is {phone}.',dv1:'I live in the {building} apartment building, {district}.',dv2:'{building} apartment building, {street} Street, {district}.',dv3:'I’m on floor {floor}.',dv4:'Room number {apt}.',dv7:'That’s right. I’m {name}.',dv9:'The apartment building is on {street} Street.'};
function z114Me(t){ try{ var f=function(x){ return z79K(x).replace(/^(dạ )?(em|anh|chị|mình|con) /,'tôi ') }, k=f(t), D=z80Dict(); if(!k||!S.me||!C6.tpl) return ''; for(var id in Z114ME){ var vi=C6.tpl[id]&&zFill(C6.tpl[id]); if(!vi||f(vi)!==k) continue;
    return Z114ME[id].replace(/\{(\w+)\}/g,function(_,q){ var v=String(S.me[q]).trim(), en=z114First(D[z79K(v)]); if(q==='district') return v.replace(/^(quận|q\.)\s*/i,'District '); if(q==='country') return en||v; if(q==='job') return en?(/^(a|an|the) /.test(en)?'':/^[aeiou]/i.test(en)?'an ':'a ')+en:v; return v }) } }catch(e){} return '' }
var z103En114=z103En; z103En=function(t){ var en=z103En114(t); if(en) return en; t=String(t||'').trim(); var x=t.replace(/^[\s+▶→•✓:"“\-]+|[\s✓✕×›→"”\-]+$/g,'').trim(); if(x!==t){ en=z103En114(x); if(en) return en }
  en=z114Me(x); if(en) return en;
  var m=x.match(/^(\D+?)\s+(\d+)(?:\s*\/\s*\d+)?$/); if(m){ en=z103En114(m[1])||z114First(z80Dict()[z79K(m[1])]); if(en) return en.charAt(0).toUpperCase()+en.slice(1)+' '+m[2] }
  m=z79K(x).match(/^(đây|đó|kia) là (.+)$/); if(m){ en=z114First(z80Dict()[m[2]]); if(en) return (m[1]==='đây'?'This is ':'That is ')+(/^(a|an|the|some) /.test(en)?'':/^[aeiou]/i.test(en)?'an ':'a ')+en+'.' }
  var ps=x.match(/[^.!?…]+[.!?…]*[”"’)]*/g)||[]; if(ps.length>1){ var all=[]; if(ps.every(function(p){ p=p.trim(); if(!/[^\s.!?…”"’)]/.test(p)) return true; var e=z103En114(p)||z103En114(p.replace(/^[“"]+|[”"]+$/g,'')); if(e) all.push(String(e).replace(/^[“"]+|[”"]+$/g,'')); return !!e })&&all.length) return all.join(' ') }
  return '' };
z103Find=function(w){ try{ var r=w.range, at=z103Text(r.startContainer,r.startOffset); if(!at) return null; var cs=z103Cands(at.t,at.p), wk=z79K(w.vi), run=z114Run(at.t,at.p); if(run) cs.push({t:run,wide:0});
    cs=cs.filter(function(x){ var k=z79K(x.t); return k&&k!==wk&&k.split(' ').length>1&&Z80VN.test(x.t)&&x.t.length<=220 }); if(!cs.length) return null;
    for(var i=0;i<cs.length;i++){ var en=z103En(cs[i].t); if(en) return {vi:z103Name(cs[i].t),en:String(en).replace(/^[“"]+|[”"]+$/g,'')} }
    var o=cs.filter(function(x){ return !x.wide&&x.t.length<=160&&!z114Eng(x.t) })[0]; return o?{vi:z103Name(o.t).replace(/^[\s+▶→•✓]+|[\s✓✕×›→]+$/g,''),en:'',all:cs.map(function(x){ return x.t })}:null }catch(e){ return null } };
function z114Words(t){ try{ var D=z80Dict(), w=String(t).match(Z114W)||[], out=[], i=0; while(i<w.length){ var hit=null; for(var L=Math.min(4,w.length-i);L>=1&&!hit;L--){ var ph=w.slice(i,i+L).join(' '), g=D[z79K(ph)]; if(g&&!(L>2&&z114Sent(g))) hit=[ph,z114First(g),L] } if(hit){ out.push(hit[0]+' = '+hit[1]); i+=hit[2] } else i++ } return out.join(' · ') }catch(e){ return '' } }
function z114Off(){ return typeof Z68!=='undefined'&&Z68.blind&&!$('#sheet').hidden }
function z114Quiet(){ try{ if(LR.stopFn) LR.stopFn(); WB.tok++; $$('.tapw.now').forEach(function(x){ x.classList.remove('now') }) }catch(e){} }
/* a question that has been answered: its answers are now something to read, not to press */
function z114Done(b){ if(!b||b.classList.contains('primary')||b.closest('.z80pop')) return false; var g=b.parentNode; return !!(g&&(b.classList.contains('good')||b.classList.contains('bad')||b.classList.contains('ok')||/opt/.test(b.className))&&g.querySelector('.good,.ok')) }
try{
  document.addEventListener('click',function(e){ try{ if(Z114.sw){ var late=Date.now()-Z114.sw>900; Z114.sw=0; if(!late){ e.stopImmediatePropagation(); e.preventDefault(); return } }   /* the click that ends a press-and-hold presses nothing */
      if(e.defaultPrevented||z114Off()) return; var t=e.target; if(!t||!t.closest||t.closest('.z80pop')) return; var tw=t.closest('.tapw'), w=null;
      if(tw&&tw.firstChild&&tw.firstChild.nodeType===3) w=z114Read(tw.firstChild,0,true); else { var b=t.closest('button'); if(b&&z114Done(b)) w=z80At(e.clientX,e.clientY,b) }
      if(w){ e.stopPropagation(); e.preventDefault(); z114Quiet(); z80Show(w) } }catch(x){} },true);
  document.addEventListener('pointerdown',function(e){ clearTimeout(Z114.tm); Z114.h=null; try{ if(e.button||z114Off()) return; var t=e.target; if(!t||!t.closest||t.closest('.z80pop,.z61story,input,textarea,select,canvas,[contenteditable]')||!z80Busy(t)) return;
      var x=e.clientX, y=e.clientY; Z114.h=[x,y]; Z114.tm=setTimeout(function(){ try{ var w=z80At(x,y); if(!w) return; Z114.held=Date.now(); z114Quiet(); z80Show(w,true) }catch(q){} },420) }catch(q){} },true);
  document.addEventListener('pointermove',function(e){ if(Z114.h&&(Math.abs(e.clientX-Z114.h[0])>9||Math.abs(e.clientY-Z114.h[1])>9)){ clearTimeout(Z114.tm); Z114.h=null } },{capture:true,passive:true});
  document.addEventListener('pointerup',function(){ clearTimeout(Z114.tm); if(Z114.held){ Z114.held=0; Z114.sw=Date.now() } Z114.h=null },true);
  document.addEventListener('pointercancel',function(){ clearTimeout(Z114.tm); Z114.h=null; Z114.held=0 },true);
  document.addEventListener('contextmenu',function(e){ try{ if(z114Off()) return; var t=e.target; if(!t||!t.closest||t.closest('.z80pop,.z61story,input,textarea,select,[contenteditable]')||!z80Busy(t)) return; if(Z114.held){ e.preventDefault(); return }
      var w=z80At(e.clientX,e.clientY); if(w){ e.preventDefault(); clearTimeout(Z114.tm); z114Quiet(); z80Show(w,true) } }catch(q){} },true);
  window.addEventListener('keydown',function(e){ if(e.key==='Escape'&&Z80.pop){ e.stopImmediatePropagation(); e.preventDefault(); z80Hide(); Z103b.last=''; try{ getSelection().removeAllRanges() }catch(x){} } },true);
  ['scroll','resize'].forEach(function(v){ window.addEventListener(v,function(){ if(!Z80.pop||Z114.raf) return; Z114.raf=requestAnimationFrame(function(){ Z114.raf=0; try{ z114Place() }catch(x){} }) },{capture:true,passive:true}) });
}catch(e){}

/* ===== 115 · fewer taps, more learning =====
   Asked by Ben (25 Dec 2026): improve the click-through and the efficiency, so it is a better way to learn.
   1. After a right answer the app says the word or sentence once more and then moves on by itself; the Next button fills up while it waits.
      Any tap, key or scroll stops it, a wrong answer always waits for you, and it can be turned off (S.set.an115=0, also in Settings).
   2. What you miss comes back once at the end of the same drill (z115Again). It does not change the score.
   3. A core unit remembers the step and the word where you stopped (S.set.k27.p), so closing it half way loses nothing.
   4. New words and say-it questions can run hands-free (S.set.hf115): it leaves time to say them out loud, then goes on or shows the answer.
   5. Keys on a laptop: 1-9 pick an answer, R hears it again, space goes on. Space no longer skips a question that is not answered yet.
   6. On a phone, Home has a start button at the top; before, it was below the six rooms. */
var Z115={v:null,t:0,btn:null,last:null,q:0};
function z115N(q){ return q.n0||q.length }
/* putting words in order: when every word so far is right, the last one drops in by itself */
function z115Last(got,pool,want,put){ if(got.length!==want.length-1||got.some(function(p,i){ return p.w!==want[i] })) return; var r=pool.filter(function(p){ return got.indexOf(p)<0 })[0]; if(r) setTimeout(function(){ put(r) },260) }
function z115Again(ok,q,i){ if(q.n0==null) q.n0=q.length; if(ok) return i<q.n0?1:0; if(i<q.n0) q.push(q[i]); return 0 }
function z115Lab(i,q){ return i>=z115N(q)?'Once more · the ones you missed':(i+1)+' / '+z115N(q) }
function z115Pos(u){ var k=z27St(), p=k.p; return p&&u&&p.u===u.id&&Date.now()-p.t<21*864e5?p:null }
function z115W(u,i,n){ var p=z115Pos(u); if(i==null) return p&&p.i===1&&p.w>0&&p.w<n?p.w:0; if(p&&p.i===1){ p.w=i; p.t=Date.now(); save() } }
function z115Run(u,ui,steps,sc,fin){ var k=z27St(), p=z115Pos(u), back=p&&p.i>0&&p.i<steps.length;
  function dots(i){ try{ var tp=$('#sheet-body .sess-top'); if(!tp||tp.querySelector('.z115d')) return; var d=h('div',{class:'z115d','aria-label':'Step '+(i+1)+' of '+steps.length}); steps.forEach(function(x,n){ d.appendChild(h('i',{class:n<i?'ok':n===i?'on':''})) }); tp.appendChild(d) }catch(e){} }
  function go(i){ if(i>=steps.length){ delete z27St().p; return fin() } z27St().p={u:u.id,i:i,w:z115W(u,null,99),t:Date.now(),sc:sc}; save(); steps[i](function(){ go(i+1) }); dots(i); if(back){ back=false; note(i) } }
  function note(i){ try{ var tp=$('#sheet-body .sess-top'); if(tp) tp.appendChild(h('p',{class:'z115b'},[document.createTextNode('Carrying on where you stopped: step '+(i+1)+' of '+steps.length+'. '),h('button',{class:'chip',text:'Start this unit again',onclick:function(){ delete z27St().p; save(); z27Unit(ui,Z115.done||undefined) }})])) }catch(e){} }
  if(back) Object.keys(sc).forEach(function(x){ if(p.sc&&+p.sc[x]) sc[x]=+p.sc[x] }); go(back?p.i:0) }
var z27Unit115=z27Unit; z27Unit=function(ui,onDone){ Z115.done=onDone||null; return z27Unit115(ui,onDone) };
/* the voice: when did the last line start, and has it finished */
var zSay115=zSay; zSay=function(text,o){ var me={s:Date.now(),e:0,t:String(text).normalize('NFC').trim()}, p={}, k; Z115.v=me; for(k in (o||{})) p[k]=o[k]; var oe=p.onend; p.onend=function(){ me.e=Date.now(); if(oe) oe.apply(this,arguments) }; return zSay115(text,p) };
function z115Vis(e){ if(!e||e.hidden||e.disabled) return false; var r=e.getBoundingClientRect(); return r.width>0&&r.height>0 }
function z115Stop(){ clearTimeout(Z115.t); var b=Z115.btn; Z115.btn=null; if(b){ b.classList.remove('z115w','z115go') } }
function z115Laptop(){ try{ return matchMedia('(hover:hover) and (pointer:fine)').matches }catch(e){ return false } }
/* the answers on screen that can still be picked */
function z115Opts(){ var sh=$('#sheet'); if(!sh||sh.hidden||sh.querySelector('.fcgrade,.z115set')) return []; var a=[].filter.call(sh.querySelectorAll('.z13opt,.z25opt,.z10opt,.z60opt'),z115Vis); if(a.length){ if([].some.call(sh.querySelectorAll('.btn.primary'),function(b){ return z115Vis(b)&&!/Hear it again|Nghe lại/.test(b.textContent) })) return []; return a.some(function(b){ return /\b(good|ok)\b/.test(b.className) })?[]:a.length>9?[]:a }
  var y=[].filter.call(sh.querySelectorAll('.btn.primary'),function(b){ return /^I (had it|could answer)$/.test(b.textContent)&&z115Vis(b) })[0]; return y?[].filter.call(y.parentNode.children,z115Vis):[] }
function z115Keys(){ var a=z115Laptop()?z115Opts():[]; [].forEach.call($('#sheet').querySelectorAll('[data-k115]'),function(b){ if(a.indexOf(b)<0) b.removeAttribute('data-k115') }); a.forEach(function(b,i){ if(b.getAttribute('data-k115')!==String(i+1)) b.setAttribute('data-k115',String(i+1)) });
  if(a.length>1&&(S.set.k115||0)<15&&!$('#sheet-body .z115h')){ S.set.k115=(S.set.k115||0)+1; $('#sheet-body').appendChild(h('p',{class:'z115h',text:'Keys: 1 to '+a.length+' to answer · R to hear it again · space to go on'})) } }
function z115State(){ var b=Z115.last, sb=$('#sheet-body'); if(!b||!sb||b.classList.contains('z60show')) return ''; if(/opt\b/.test(b.className)&&b.isConnected) return /\b(good|ok)\b/.test(b.className)?'right':/\bbad\b/.test(b.className)?'wrong':''; var l=sb.querySelector('.z27line,.z60line'); return l?(/\b(good|ok)\b/.test(l.className)?'right':/\bbad\b/.test(l.className)?'wrong':''):'' }
function z115Said(){ var sb=$('#sheet-body'), r=sb.querySelectorAll('.rf-reveal .vi'), g=sb.querySelector('.z60rev b'); return r.length?r[r.length-1].textContent:g?g.textContent:'' }
function z115Note(b,hf,on){ if(!b.isConnected||b.parentNode.querySelector('.z115n')) return; if(!hf){ if(on){ if((S.set.n115||0)>=10) return; S.set.n115=(S.set.n115||0)+1 } else { if((S.set.f115||0)>=4) return; S.set.f115=(S.set.f115||0)+1 } }
  var key=hf?'hf115':'an115', p=h('p',{class:'z115n'},[document.createTextNode(on?(hf?(/next$/.test(b.textContent)?'Hands-free: listen, say it out loud, and it goes on. ':'Hands-free: say it out loud, then the answer shows. '):'After a right answer it goes on by itself. Any tap stops it. '):''),h('button',{class:'chip',text:on?'Turn off':(hf?(/next$/.test(b.textContent)?'Hands-free: go on by itself':'Hands-free: show it by itself'):'Go on by itself after a right answer'),onclick:function(ev){ ev.stopPropagation(); S.set[key]=on?0:1; S.set.n115=0; S.set.f115=0; save(); z115Stop(); p.remove(); if(!on) z115Auto(b,hf); else z115Note(b,hf,false) }})]); p.z115b=b; b.parentNode.insertBefore(p,b.nextSibling) }
function z115Auto(b,hf){ if(!b.isConnected) return; var on=hf?!!S.set.hf115:S.set.an115!==0; z115Note(b,hf,on); if(!on) return; z115Stop(); Z115.btn=b; b.classList.add('z115w'); var t0=Date.now(), game=!!$('#sheet-body').classList.contains('z60play'), quiet=hf?1250:140;
  var txt=hf?[].map.call($('#sheet-body').querySelectorAll('.fcard .vi,.z39ctx .vi,.z39ctx .row'),function(x){ return x.textContent }).join(' '):z115Said(), n=(txt.match(Z114W)||[]).length||3, ms=hf?(/answered/.test(b.textContent)?9000:/show me/.test(b.textContent)?Math.max(4500,Math.min(9000,2500+450*(($('#sheet-body h1')||b).textContent.split(/\s+/).length))):Math.max(1800,Math.min(5200,900+300*n))):game?Math.max(650,Math.min(1800,350+130*n)):Math.max(900,Math.min(3000,600+220*n));
  (function wait(){ if(Z115.btn!==b) return; if(!b.isConnected||$('#sheet').hidden||Z80.pop){ z115Stop(); return } var v=Z115.v, now=Date.now(), mine=v&&v.s>=t0-500, busy=mine&&!v.e&&now-v.s<15000, since=mine&&v.e?now-v.e:now-t0;
    if(busy||since<quiet||(hf&&!mine&&now-t0<(/next$/.test(b.textContent)?3500:900))){ Z115.t=setTimeout(wait,110); return }
    b.style.setProperty('--d',ms+'ms'); b.classList.add('z115go'); Z115.t=setTimeout(function(){ if(Z115.btn!==b) return; var ok=z115Vis(b)&&b.isConnected&&!Z80.pop&&!document.hidden; z115Stop(); if(ok) b.click() },ms) })() }
/* looks at the screen after every change: numbers the answers, sees when a question has just been answered */
function z115Look(){ Z115.q=0; try{ var sh=$('#sheet'); if(!sh||sh.hidden){ z115Stop(); return } [].forEach.call(sh.querySelectorAll('.z115n'),function(n){ if(n.z115b&&!n.z115b.isConnected) n.remove() }); z115Keys(); var bs=[].filter.call(sh.querySelectorAll('.btn.primary'),z115Vis), b=bs[bs.length-1]; if(!b) return; var t=b.textContent.trim();
    if(/^I (said it · (next|show me)$|answered out loud)/.test(t)){ if(!b.z115){ b.z115=1; z115Auto(b,true) } return }
    if(b.z115||!/^(next|tiếp · next( ›)?|xong · finish)$/i.test(t)) return; var st=z115State(); if(!st) return; b.z115=1;
    var said=z115Said(), v=Z115.v; if(said&&!(v&&Date.now()-v.s<300)) zSay(said);
    try{ var r=b.getBoundingClientRect(); if(r.bottom>innerHeight-8) b.scrollIntoView({block:'end',behavior:'smooth'}) }catch(e){}
    if(st==='right') z115Auto(b,false) }catch(e){} }
try{ new MutationObserver(function(){ if(!Z115.q){ Z115.q=1; setTimeout(z115Look,0) } }).observe($('#sheet'),{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','disabled']});
  document.addEventListener('click',function(e){ var b=e.target&&e.target.closest?e.target.closest('button'):null; if(b&&b.closest('#sheet')&&!b.classList.contains('primary')) Z115.last=b },true);
  document.addEventListener('pointerdown',function(){ if(Z115.btn) z115Stop() },true);
  ['wheel','touchmove'].forEach(function(v){ document.addEventListener(v,function(){ if(Z115.btn) z115Stop() },{capture:true,passive:true}) });
  window.addEventListener('keydown',function(e){ try{ var sh=$('#sheet'), t=e.target; if(!sh||sh.hidden||e.ctrlKey||e.metaKey||e.altKey||(t&&(/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName||'')||t.isContentEditable))) return; if(!/^(Shift|Control|Alt|Meta)$/.test(e.key)&&Z115.btn&&e.key!==' '&&e.key!=='Enter') z115Stop();
      if((typeof RF!=='undefined'&&RF)||sh.querySelector('.fcgrade,#rf-repeat')) return;
      if(/^[1-9]$/.test(e.key)){ var o=z115Opts()[+e.key-1]; if(o){ e.preventDefault(); e.stopImmediatePropagation(); o.click() } return }
      if(e.key==='r'||e.key==='R'){ var c=[].filter.call(sh.querySelectorAll('.z13big,.z60spk,button'),function(b){ return z115Vis(b)&&(b.matches('.z13big,.z60spk')||/Hear it again|Nghe lại/.test(b.textContent)) }), rv=[].filter.call(sh.querySelectorAll('.rf-reveal .play'),z115Vis), pl=rv[rv.length-1]||c[0]||[].filter.call(sh.querySelectorAll('.play'),z115Vis)[0]; if(pl&&!document.onkeydown){ e.preventDefault(); e.stopImmediatePropagation(); pl.click() } return }
      if((e.key===' '||e.key==='Enter')&&!sh.querySelector('#rf-next')){ var f=document.activeElement; if(f&&f.tagName==='BUTTON'&&sh.contains(f)&&f.matches(':focus-visible')&&z115Vis(f)&&!/opt\b/.test(f.className)){ e.stopImmediatePropagation(); return }   /* reached with the Tab key: that button, not the last one */
        var bs=sh.querySelectorAll('.btn.primary'), lb=bs[bs.length-1]; if(lb&&!z115Vis(lb)){ var vb=[].filter.call(bs,z115Vis).pop(); e.preventDefault(); e.stopImmediatePropagation(); if(vb) vb.click() } } }catch(x){} },true) }catch(e){}
/* settings */
var openSettings115=openSettings; openSettings=function(){ openSettings115(); try{ var b=$('#sheet-body'); if(!b||b.querySelector('.z115set')) return; var row=h('div',{class:'row'});
    [['an115','Go on by itself after a right answer',function(){ return S.set.an115!==0 }],['hf115','Hands-free: new words and say-it questions',function(){ return !!S.set.hf115 }]].forEach(function(x){ var c=h('button',{class:'chip',text:x[1],'aria-pressed':String(x[2]()),onclick:function(){ S.set[x[0]]=x[2]()?0:1; save(); c.setAttribute('aria-pressed',String(x[2]())) }}); row.appendChild(c) });
    b.insertBefore(h('div',{class:'panel z115set'},[h('span',{class:'lbl',text:'Fewer taps'}),row,h('p',{class:'small muted',text:'Any tap, key or scroll stops it. A wrong answer always waits for you. Hands-free gives you time to say it, then goes on or shows the answer. Keys on a laptop: 1 to 9 pick an answer, R hears it again, space goes on.'})]),b.children[2]||null) }catch(e){} };
/* phone: start from the top of Home */
var z59Hub115=z59Hub; z59Hub=function(){ z59Hub115(); try{ var hub=$('#z-hub'), grid=hub&&hub.querySelector('.z59grid'), day=hub&&hub.querySelector('.z59day'), go=day&&day.querySelector('.btn.primary'); if(!grid||!go) return; var old=hub.querySelector('.z115s'); if(old) old.remove();
    var p=z27St().p, u=p&&Z27&&Z27.units[z27Idx()], half=u&&p.u===u.id&&p.i>0; if(half) go.textContent='Tiếp tục · carry on (step '+(p.i+1)+' of 6)';
    var ti=day.querySelector('h2,h3'), b=h('button',{class:'z115s',onclick:function(){ go.click() }},[h('span',{class:'z115p',html:PLAY_ICON}),h('span',{},[h('b',{text:go.textContent}),h('small',{text:ti?ti.textContent:''})])]); grid.parentNode.insertBefore(b,grid) }catch(e){} };


/* ===== 116 · v114: short readers, pictures inside the stories, practice from the story you just read, sharper painted pictures =====
   Readers: data/readers.json, made by src/readers/make_readers.py from src/readers/readers.txt (four short ones, a painting for each part,
   written by Claude, not teacher-checked yet: the list says so). The same file names a cover for every older story and paintings for some of
   their paragraphs. Readers are never locked and are not part of the daily path. "Read" is kept where all stories keep it: S.st[id:chapter].
   Practice results: S.set.p116[id:chapter] = best % (a new key; nothing existing changes). */
var Z116={d:null,q:[],on:0};
function z116Fl(){ var q=Z116.q.splice(0); q.forEach(function(f){ try{ f() }catch(e){} }) }
function z116Load(cb){ if(Z116.d){ if(cb) cb(); return } if(cb) Z116.q.push(cb); if(Z116.on) return; Z116.on=1;
  fetch('data/readers.json').then(function(r){ if(!r.ok) throw 0; return r.json() }).then(function(j){ Z116.d=j; z116Fl() }).catch(function(){ Z116.on=0; z116Fl() }) }
function z116Gl(){ if(Z116.g||!Z116.d) return; try{ (Z116.d.r||[]).forEach(function(r){ (r.w||[]).forEach(function(w){ var k=z70Key(w[0]); if(!C6.gloss[k]) C6.gloss[k]=w[1] }) }); Z116.g=1 }catch(e){} }
var z61Gloss116=z61Gloss; z61Gloss=function(){ z61Gloss116(); z116Gl() };
function z116S(r){ if(!r._s) r._s={id:r.id,t:r.t,en:r.en,rd:1,core:0,lv:0,pic:'',ch:[{t:r.t,en:r.en,pic:'',w:r.w,new:r.w.map(function(x){ return x[0] }),lines:r.l.map(function(l,i){ return {vi:l.vi,en:l.en,pic:l.pic||'',p:i===0||l.pic?1:0} }),qs:r.q}]}; return r._s }
var z61All116=z61All; z61All=function(){ return ((Z116.d||{}).r||[]).map(z116S).concat(z61All116()) };
function z116Img(n,cls){ var im=h('img',{class:cls,src:'img/p/x-c-'+n+'.webp',alt:'',decoding:'async',draggable:'false'}); im.onerror=function(){ im.remove() }; return im }
function z116Cov(s){ var r=s.rd&&s.ch[0].lines[0].pic, c=((Z116.d||{}).cov||{})[s.id]; return r||(c&&c[0])||'' }
/* the painting that goes with a paragraph: the reader's own, or the one named for an older story */
function z116Pic(s,ch,ci,idx){ try{ if(ch.lines[idx[0]].pic) return ch.lines[idx[0]].pic; if(ci||s.rd) return ''; var m=((Z116.d||{}).par||{})[s.id]; if(!m) return ''; for(var i=0;i<idx.length;i++) if(m[idx[i]]) return m[idx[i]] }catch(e){} return '' }
function z116Head(s,ch,ti){ var box=h('div',{class:'z116h'}), c=s.rd?'':z116Cov(s), nw=(ch.w||(ch.new||[]).map(function(w){ return [w,C6.gloss[z70Key(w)]||''] })).filter(function(w){ return w[1] }).slice(0,10);
  box.appendChild(h('div',{class:'z116ht'},[c?z116Img(c,'z116hi'):null,ti]));
  if(nw.length) box.appendChild(h('div',{class:'z116nw'},[h('span',{class:'lbl',text:'Từ mới · new words, tap to hear'})].concat(nw.map(function(w){ return h('button',{class:'z116w',onclick:function(){ zSay(w[0]) }},[h('b',{text:w[0]}),h('span',{text:w[1]})]) }))));
  if(s.rd) box.appendChild(h('p',{class:'small muted',text:'New story. Thầy Tâm has not checked it yet.'})); return box }
/* the next story that is open and has an unread chapter, looking after the given one first */
function z116Next(id){ var a=z61All().filter(function(s){ return !s.lock }), k=0, i, j, s; for(i=0;i<a.length;i++) if(a[i].id===id) k=i+1;
  for(i=0;i<a.length;i++){ s=a[(k+i)%a.length]; if(s.id===id) continue; for(j=0;j<s.ch.length;j++) if(!zRead(zChId(s,j))) return {s:s,i:j} } return null }
function z116Card(s,nx){ var n=s.ch.length, rd=s.ch.map(function(c,i){ return !!zRead(zChId(s,i)) }), k=rd.filter(Boolean).length, at=Math.max(0,rd.indexOf(false)), c=z116Cov(s), best=(S.set.p116||{})[zChId(s,0)], isN=nx&&nx.s.id===s.id;
  var sub=s.lock?'Opens after unit '+s.lock:n>1?(k?k+' of '+n+' chapters read':n+' chapters'):(k?'Read'+(best!=null?' · practice '+best+'%':''):(s.ch[0].lines||[]).length+' sentences');
  var card=h('div',{class:'z61s z116c'+(s.lock?' lock':'')+(k===n?' ok':'')+(isN?' nx':'')},[
    h('button',{class:'z116o','aria-label':'Read '+s.t,onclick:function(){ if(!s.lock) z61Read(s,at) }},[h('span',{class:'z116i'},[c?z116Img(c,'z116ii'):null,k===n?h('i',{text:'✓'}):null]),h('span',{class:'z61t'},[isN?h('em',{text:'Đọc tiếp · read this next'}):null,h('b',{text:s.t}),h('span',{text:String(s.en||'').split(' · ')[0]}),h('small',{text:sub})])])]);
  if(s.lock) card.firstChild.disabled=true;
  else { var row=h('div',{class:'z61ch'}); s.ch.forEach(function(ch,i){ row.appendChild(h('button',{class:rd[i]?'done':'',onclick:function(){ z61Read(s,i) }},n>1?[document.createTextNode((i+1)+' · '+ch.t),rd[i]?h('i',{text:' ✓'}):null]:rd[i]?[document.createTextNode('Đọc lại'),h('em',{text:' · again'})]:[document.createTextNode('Đọc · read')])) }); card.appendChild(row) }
  return card }
function z116List(){ z61Gloss(); var body=zOpen(); body.classList.add('z60b'); body.classList.add('z116l'); body.appendChild(zTop('Truyện · stories',null,null)); var all=z61All(), nx=z116Next('');
  body.appendChild(h('div',{class:'stack',style:'gap:2px'},[h('h1',{text:'Pick a story'}),h('p',{class:'muted',text:'Read it, and tap any word to hear it and see what it means.'})]));
  [['Đọc ngắn · short readers','A picture for every part, then a 3 minute practice. New: Thầy Tâm has not checked these yet.',function(s){ return s.rd }],['Theo bài · stories from your units','Made only from words you have learned. The next one opens as you finish units.',function(s){ return s.core }],['Của tôi · my own texts','Stories and texts you added.',function(s){ return s.mine }],['Truyện dài · longer stories','Read a chapter at a time.',function(s){ return !s.rd&&!s.core&&!s.mine }]].forEach(function(g){ var a=all.filter(g[2]); if(!a.length) return;
    body.appendChild(h('div',{class:'z116s'},[h('h2',{text:g[0]}),h('p',{class:'small muted',text:g[1]})])); var l=h('div',{class:'z61list z116g'+(a.some(function(s){ return s.ch.length>1 })?'':' z116sh')}); a.forEach(function(s){ l.appendChild(z116Card(s,nx)) }); body.appendChild(l) });
  if(!all.length) body.appendChild(h('div',{class:'panel'},[h('p',{text:'Stories open as you finish units.'})]));
  body.appendChild(h('div',{class:'z117more'},[h('button',{class:'btn wide',text:'Add my own story or text',onclick:function(){ zAddStory() }}),h('button',{class:'btn wide',text:'The older story page',onclick:function(){ closeSheet(); location.hash='story' }})])) }
z61List=function(){ z116Load(z116List) };
/* practice made from the chapter's own sentences: build 4, fill in 4, say 3 */
function z116Ls(ch){ var out=[]; (ch.lines||[]).forEach(function(l){ if(!l.en) return; var c=function(t){ return String(t).replace(/[“”"]/g,'').replace(/\s+/g,' ').trim() }, v=c(l.vi), n=v.split(' ').length; if(/[.!?…]\s+\S/.test(v)) return; out.push({s:[v,c(l.en)],n:n}) }); return out }
function z116Can(ch){ return z116Ls(ch).filter(function(x){ return x.n>=3&&x.n<=10 }).length>=4 }
function z116Prac(s,ci){ var ch=s.ch[ci], cid=zChId(s,ci), sc={o:0,on:0,g:0,gn:0,s:0,sn:0}, L=z116Ls(ch), sh=function(a,b){ return z7Shuffle(L.filter(function(x){ return x.n>=a&&x.n<=b }).map(function(x){ return x.s })) };
  var ord=sh(4,8); if(ord.length<4) ord=ord.concat(sh(3,10).filter(function(x){ return ord.indexOf(x)<0 })); ord=ord.slice(0,4);
  var keys=(ch.w?ch.w.map(function(w){ return w[0] }):(ch.new||[])).map(z27Clean), gaps=z27Gaps({key:keys,ex:L.map(function(x){ return x.s }),w:[]}), one={};
  if(gaps.length<4){ var used=gaps.map(function(g){ return g.s }); gaps=gaps.concat(z27Gaps({key:Z27.keys.filter(function(k){ return k.length>1 }),ex:L.map(function(x){ return x.s }).filter(function(x){ return used.indexOf(x)<0 }),w:[]})) }
  gaps=z7Shuffle(gaps).sort(function(a,b){ return (keys.indexOf(b.k)>=0)-(keys.indexOf(a.k)>=0) }).filter(function(g){ if(one[g.k]>=2) return false; one[g.k]=(one[g.k]||0)+1; return true }).slice(0,4); gaps.keys=keys.length>3?keys:null;
  var say=sh(3,8).filter(function(x){ return ord.indexOf(x)<0 }).slice(0,3); if(say.length<3) say=say.concat(ord.slice(0,3-say.length));
  function end(){ var r=sc.o+sc.g+sc.s, n=sc.on+sc.gn+sc.sn, pc=n?Math.round(r/n*100):0, m=S.set.p116||(S.set.p116={}), nx=ci+1<s.ch.length?{s:s,i:ci+1}:z116Next(s.id); m[cid]=Math.max(m[cid]||0,pc); tick(); save();
    var body=zOpen(); body.appendChild(zTop('Luyện · practice',1,null));
    body.appendChild(h('div',{class:'panel z116e',style:'align-items:center;text-align:center'},[z116Cov(s)?z116Img(z116Cov(s),'z116hi'):null,h('span',{class:'lbl',text:s.t}),h('div',{class:'score',text:r+' / '+n}),h('p',{class:'muted',text:pc>=80?'Giỏi lắm! You can use these sentences now.':'Good work. Read it once more tomorrow and it will stick.'})]));
    if(nx) body.appendChild(h('button',{class:'btn primary wide',text:(nx.s.id===s.id?'Next chapter: '+nx.s.ch[nx.i].t:'Next story: '+nx.s.t),onclick:function(){ z61Read(nx.s,nx.i) }}));
    body.appendChild(h('button',{class:'btn wide',text:'Read this one again',onclick:function(){ z61Read(s,ci) }})); body.appendChild(h('button',{class:'btn wide',text:'All stories',onclick:function(){ z61List() }})) }
  function st3(){ if(say.length) z27Say(say,end,sc); else end() } function st2(){ if(gaps.length) z27Gap(gaps,st3,sc); else st3() } if(ord.length) z27Order(ord,st2,sc); else st2() }
/* the reader hides the speed row; take its class off again when another screen opens */
var zOpen116=zOpen; zOpen=function(){ var b=zOpen116.apply(this,arguments); try{ b.classList.remove('z61r'); b.classList.remove('z116l') }catch(e){} return b };
var closeSheet116=closeSheet; closeSheet=function(){ var r=closeSheet116.apply(this,arguments); try{ $('#sheet-body').classList.remove('z116l') }catch(e){} return r };
/* devices keep saved copies of the pictures: drop the old small paintings once, so the sharper ones (same names) are fetched. Only pictures. */
function z116Pics(){ try{ if(!window.caches||localStorage.getItem('btv_pic116')) return; caches.open('btv-1').then(function(c){ return c.keys().then(function(ks){ return Promise.all(ks.filter(function(q){ return /\/img\/(p\/x-c-|guide\/)/.test(q.url) }).map(function(q){ return c.delete(q) })) }) }).then(function(gone){ localStorage.setItem('btv_pic116','1'); if(gone&&gone.length){ try{ delete S.set.off76; save(); if(typeof z76Can==='function'&&z76Can()&&!/[?&]nosw=1/.test(location.search)) setTimeout(function(){ z76Save() },1500) }catch(e){} } }).catch(function(){}) }catch(e){} }
setTimeout(function(){ z116Load(); z116Pics() },1600);

/* ===== 117 · v114 · better looking menus: the picture is the cover of its box; single objects stand on a painted backdrop (img/p/bg-*.webp, src/art/backs.py) ===== */
var Z117={open:{}};
/* side menu: with no Practice tab on show, the rooms (cards, stories, sounds ...) belong to Home */
var go117=go; go=function(v){ var r=go117.apply(this,arguments); try{ z117Nav() }catch(e){} return r };
function z117Nav(){ var t=$$('.tab').filter(function(x){ return x.getClientRects().length }); if(!t.length||t.some(function(x){ return x.getAttribute('aria-current')==='page' })) return; var v=$$('.view').filter(function(x){ return !x.hidden })[0], k=v&&v.getAttribute('data-view'), hub=t.filter(function(x){ return x.dataset.go==='hub' })[0]; if(hub&&PRACV.indexOf(k)>=0) hub.setAttribute('aria-current','page') }
/* full rows on the laptop: 9 boxes in 3 x 3, 8 in 4 x 2, 6 in 3 x 2 */
function z117Cols(g){ var n=g.children.length, w=g.clientWidth; if(w<700||n<6){ g.style.gridTemplateColumns=''; return } var c=n===6||n===9?3:n===5||n===10||n===15?5:4; if(w>1080&&n>9) c++; g.style.gridTemplateColumns='repeat('+c+',minmax(0,1fr))' }
function z117Grids(){ $$('#z-prac .setgrid,#z-more .setgrid,#v-quest .setgrid').forEach(z117Cols) }
/* Cards page: your level and the next one, the rest folded; the 51 course decks folded under one line. A tap on a deck picture shows its words. */
function z117Fold(id,sum,box){ var d=h('details',{class:'z117f'},[h('summary',{},sum),box]); if(Z117.open[id]) d.open=true; d.addEventListener('toggle',function(){ Z117.open[id]=d.open; if(d.open) try{ z70Kick() }catch(e){} }); return d }
function z117Cards(){ var el=$('#z-fc'); if(!el||el.querySelector('.z117f')) return; var lv=el.querySelector('.z13lv');
  if(lv){ var rows=[].slice.call(lv.querySelectorAll('.z13lvrow')), cur=0; rows.forEach(function(r,i){ if(!r.classList.contains('lock')) cur=i }); var rest=rows.filter(function(r,i){ return i!==cur&&i!==cur+1 }), last=rows[Math.min(cur+1,rows.length-1)];
    if(rest.length>1){ var bx=h('div',{class:'stack',style:'gap:0'}); last.parentNode.insertBefore(z117Fold('lv',[h('b',{text:'All '+rows.length+' levels'}),h('span',{class:'small muted',text:' · '+rest.length+' more'})],bx),last.nextSibling); rest.forEach(function(r){ bx.appendChild(r) }) } }
  var gs=el.querySelectorAll('.setgrid'), g=gs[gs.length-1]; if(!g) return; var core=[].filter.call(g.children,function(t){ var b=t.querySelector('b'); return b&&/^Nền tảng \d+$/.test(b.textContent.trim()) });
  if(core.length>8){ var kn=0, tot=0, cg=h('div',{class:'setgrid'}); core.forEach(function(t){ var m=/(\d+)\/(\d+)\s*$/.exec((t.querySelector('.small')||{}).textContent||''); if(m){ kn+=+m[1]; tot+=+m[2] } cg.appendChild(t) }); g.parentNode.insertBefore(z117Fold('core',[h('b',{text:'Nền tảng · decks from the course units'}),h('span',{class:'small muted',text:' · '+core.length+' decks · '+kn+' of '+tot+' learned'})],cg),g.nextSibling) } }
document.addEventListener('click',function(e){ var p=e.target&&e.target.closest?e.target.closest('#z-fc .settile>.gpic,#z-fc .settile>b'):null; if(!p) return; var b=[].filter.call(p.parentNode.querySelectorAll('button'),function(x){ return x.textContent==='See all' })[0]; if(b) b.click() });
var fcRender117=fcRender; fcRender=function(){ var r=fcRender117.apply(this,arguments); try{ z117Cards() }catch(e){} return r };
var z8RenderPrac117=z8RenderPrac; z8RenderPrac=function(){ var r=z8RenderPrac117.apply(this,arguments); try{ z117Grids() }catch(e){} return r };
window.addEventListener('hashchange',function(){ setTimeout(z117Grids,60); setTimeout(z117Nav,80) }); window.addEventListener('resize',function(){ clearTimeout(Z117.rt); Z117.rt=setTimeout(z117Grids,150) });
setTimeout(function(){ try{ z117Cards(); z117Grids(); z117Nav() }catch(e){} },1700);
/* fair answers in the games: the choices never share one picture or one meaning ("mấy" and "bao nhiêu" are both "how many"); if two pictures
   must be the same, both get their English back in the pictures-only mode */
function z117Src(x){ try{ var v=x.vi||x, m=/img\/p\/([^"]+)\.webp/.exec(String((Z60.pix&&Z60.pix[v])||z70Img(v)||'')); return m?m[1]:'' }catch(e){ return '' } }
function z117Mean(en){ return String(en||'').toLowerCase().replace(/\([^)]*\)/g,' ').split(/[;,\/=]| or /).map(function(t){ return t.replace(/[^a-z' ]/g,' ').replace(/\s+/g,' ').trim().replace(/^(to be|to|a|an|the) /,'') }).filter(Boolean) }
function z117Same(a,b){ if(!a||!b) return false; var B=z117Mean(b); return z117Mean(a).some(function(x){ return B.indexOf(x)>=0 }) }
function z117Pick(it,list,n){ var got=[it], pic=[z117Src(it)], out=[], left=[]; list.forEach(function(x){ if(out.length>=n) return; var p=z117Src(x); if((p&&pic.indexOf(p)>=0)||got.some(function(g){ return z117Same(g.en,x.en) })){ left.push(x); return } out.push(x); got.push(x); pic.push(p) }); return out.concat(left.slice(0,n-out.length)) }
function z117Six(pool){ var a=z117Pick(pool[0],pool.slice(1),5); a.unshift(pool[0]); a.forEach(function(x){ pool.splice(pool.indexOf(x),1) }); return a }
function z117Dup(box,sel){ var n={}, a=[].map.call(box.querySelectorAll(sel),function(b){ var i=b.querySelector('.z60pf img'), k=i?i.getAttribute('src'):''; if(k) n[k]=(n[k]||0)+1; return [b,k] }); a.forEach(function(x){ if(x[1]&&n[x[1]]>1) x[0].classList.add('z117en') }) }

/* two game sets ("On the menu", "Say it the Saigon way") bring their own small pictures: where the app has a painting for the word, the painting wins */
var z60Sets117=z60Sets; z60Sets=function(){ var L=z60Sets117.apply(this,arguments); try{ L.forEach(function(s){ if(s.id==='Sani') return; s.words.forEach(function(w){ if(w.pic&&String(w.pic).indexOf('/x-c-')<0&&String(z70Img(w.vi)||'').indexOf('/x-c-')>=0) w.pic='' }) }) }catch(e){} return L };
/* ===== 118 · v114 · Today page. What the teacher sent (an answer, a tone to fix) comes first again (since v101 it sat at the very bottom).
   Laptop: two even columns, lesson and core unit on the right, so the page is about a fifth shorter. Phone order is unchanged. ===== */
var Z118={};
function z118Cols(){ var zh=$('#z-home'); if(!zh) return; var kids=[].slice.call(zh.children);
  if(!window.matchMedia('(min-width:1180px)').matches){ if(zh.classList.contains('z118')){ zh.classList.remove('z118'); kids.forEach(function(e){ e.style.gridRow='' }) } return }
  if(!zh.getClientRects().length) return; zh.classList.add('z118'); var y=[0,0,0];
  kids.map(function(e,i){ var c=getComputedStyle(e); return {e:e,o:(+c.order||0)*1000+i,c:c.gridColumnEnd==='-1'?0:c.gridColumnStart==='2'?2:1,h:e.getClientRects().length?e.offsetHeight+(parseFloat(c.marginTop)||0)+(parseFloat(c.marginBottom)||0):0} }).filter(function(x){ return x.h>0 }).sort(function(a,b){ return a.o-b.o }).forEach(function(x){
    var n=Math.ceil((x.h+18)/4), at=x.c?y[x.c]:Math.max(y[1],y[2]), v=(at+1)+' / span '+n; if(x.e.style.gridRow!==v) x.e.style.gridRow=v; if(x.c) y[x.c]=at+n; else y[1]=y[2]=at+n }) }
function z118Soon(){ if(Z118.q) return; Z118.q=1; requestAnimationFrame(function(){ Z118.q=0; try{ z118Cols() }catch(e){} }) }
function z118Watch(){ var zh=$('#z-home'); if(!zh||!window.ResizeObserver) return; if(Z118.ro) Z118.ro.disconnect(); else { new MutationObserver(function(){ z118Watch() }).observe(zh,{childList:true}); window.addEventListener('resize',z118Soon) }
  Z118.ro=new ResizeObserver(z118Soon); [].forEach.call(zh.children,function(e){ Z118.ro.observe(e) }); z118Cols() }
var zRenderHome118=zRenderHome; zRenderHome=function(){ var r=zRenderHome118.apply(this,arguments); try{ z118Watch() }catch(e){} return r };
/* ===== 119 · v114 · lines without a recording, on a device without a Vietnamese voice.
   Before: the computer's English voice read the Vietnamese, or nothing was heard and the app waited up to 15 seconds for a line that never started.
   Now: Vietnamese is never read by a foreign voice. The app goes on after a short reading pause, a question asked by ear shows the words instead,
   and a note says once how to add a Vietnamese voice (free). On a device that has one, nothing changes. ===== */
var Z119={};
function z119None(){ try{ var a=speechOK?speechSynthesis.getVoices():[]; return a.length>0&&!a.some(function(v){ return /^vi/i.test(v.lang) }) }catch(e){ return false } }
function z119How(){ var u=navigator.userAgent||''; if(/iPhone|iPad/.test(u)||(/Macintosh/.test(u)&&navigator.maxTouchPoints>1)) return 'To add one: Settings › Accessibility › Spoken Content (or Read & Speak) › Voices › Vietnamese.';
  if(/Android/.test(u)) return 'To add one: open Settings, search for “text-to-speech”, and install the Vietnamese voice.';
  if(/Macintosh/.test(u)) return 'To add one for free: System Settings › Accessibility › Read & Speak (older Macs: Spoken Content) › System voice › Vietnamese. Then restart the browser.';
  if(/Windows/.test(u)) return (/Edg\//.test(u)?'To add one':'Quickest fix: open the app in Microsoft Edge, which has Vietnamese voices built in. Or add one')+' for free: Settings › Time & language › Speech › Add voices › Vietnamese. Then restart the browser.'; return 'You can add one in the text-to-speech settings of this device.' }
function z119Note(){ try{ if(Z119.n||localStorage.getItem('btv_novoice')) return; var sh=$('#sheet'), host=sh&&!sh.hidden?sh:[].filter.call(document.querySelectorAll('.view'),function(v){ return !v.hidden })[0]; if(!host) return; Z119.n=1; Z119.t=Date.now();
  var how=h('p',{hidden:true,text:z119How()}), box=Z119.box=h('div',{class:'z119n',role:'status'},[h('div',null,[h('b',{text:'No sound on some lines?'}),document.createTextNode(' They have no recording yet, and this device has no Vietnamese voice.'),how]),h('button',{class:'chip',text:'How to add one',onclick:function(){ how.hidden=false; Z119.t=Infinity; this.remove() }}),h('button',{class:'chip',text:'OK',onclick:function(){ try{ localStorage.setItem('btv_novoice','1') }catch(e){} box.remove() }})]); host.insertBefore(box,host.firstChild) }catch(e){} }
/* the note stays for the question it came with; it comes back on the next visit until OK is pressed */
document.addEventListener('click',function(e){ var b=Z119.box; if(b&&b.isConnected&&Date.now()-Z119.t>5000&&e.target&&e.target.closest&&e.target.closest('#sheet .btn.primary')) b.remove() },true);
/* a question asked by ear that nobody can hear: show the words, so it can still be answered */
function z119Read(t){ try{ var sb=$('#sheet-body'), b=[].filter.call(sb.querySelectorAll('.z13big,.z60spk'),z115Vis)[0]; if(!b||sb.querySelector('.z119t')||sb.innerText.normalize('NFC').indexOf(t)>=0) return; b.parentNode.insertBefore(h('div',{class:'z119t'},[zVi(t,24),h('span',{class:'small muted',text:'No sound for this one on this device, so read it.'})]),b.nextSibling) }catch(e){} }
speakPhone=function(text,o){ o=o||{}; if(!speechOK) return false; var me=Z115.v, n=(String(text).match(Z114W)||[]).length||1, done=false; if(me&&me.t!==text&&zDigits(me.t)!==text) me=null;
  function silent(none){ if(done) return; done=true; if(me&&!me.e) me.e=Date.now(); if(none){ z119Note(); if(me&&me===Z115.v) z119Read(me.t) } if(o.onend) setTimeout(o.onend,none?Math.max(700,Math.min(5000,300*n)):60) }
  try{ speechSynthesis.cancel(); if(z119None()){ setTimeout(function(){ silent(true) },0); return true }
    var u=new SpeechSynthesisUtterance(text), v=null; u.lang='vi-VN'; if(o.anyVoice&&VOICES.length) v=pick(VOICES); else if(S.set.voice) v=VOICES.filter(function(x){ return x.voiceURI===S.set.voice })[0]; if(!v&&VOICES.length) v=VOICES[0]; if(v) u.voice=v;
    u.rate=Math.max(.4,Math.min(1.6,(o.rate||S.set.speed||1)*(S.set.base||1))); if(o.onend) u.onend=o.onend;
    u.onerror=function(e){ var x=e&&e.error||''; if(!/^(interrupted|canceled)$/.test(x)) silent(!VOICES.length&&!/^(not-allowed|network)$/.test(x)) }; speechSynthesis.speak(u); return true }catch(e){ return false } };
/* "use my phone's voice" is saved with your progress, so it also reaches a computer that has no Vietnamese voice: use the recordings there */
var z102List119=z102List; z102List=function(text){ if(S.set.src!=='phone'||!z119None()) return z102List119(text); S.set.src=''; try{ return z102List119(text) } finally{ S.set.src='phone' } };
/* ===== 120 · v114 · the word card inside a story.
   Before: it was stuck to the bottom of the screen and covered the very sentence you were reading. Now, on a laptop, it opens right above the word, over the part you have already read.
   On a phone it stays at the bottom and the page moves up, so the word you tapped is still in view. Esc or a click beside it closes the card, not the story. ===== */
function z120Pop(){ return [].filter.call(document.querySelectorAll('.z61pop:not(.z80pop)'),function(p){ return !p.hidden&&p.getClientRects().length })[0]||null }
function z120Hide(){ var p=z120Pop(); if(!p) return false; p.hidden=true; [].forEach.call(document.querySelectorAll('.z61story .zw.now'),function(x){ x.classList.remove('now') }); return true }
function z120Near(p,w){ try{ var host=p.parentNode, wide=matchMedia('(min-width:900px)').matches; p.classList.toggle('z120',wide); p.classList.remove('up'); p.style.left=p.style.top='';
  if(!wide){ var n=0, fit=function(){ if(p.hidden||!w.classList.contains('now')) return; var over=w.getBoundingClientRect().bottom+14-p.getBoundingClientRect().top; if(over>1) $('#sheet').scrollBy({top:over,behavior:'smooth'}); if(!n++) setTimeout(fit,420) }; requestAnimationFrame(fit); return }
  var o=host.getBoundingClientRect(), rs=w.getClientRects(), b=rs[0]||w.getBoundingClientRect(), W=p.offsetWidth, H=p.offsetHeight, x=Math.max(12,Math.min(innerWidth-W-12,b.left+b.width/2-W/2)), y=b.top-H-12, up=true;
  if(y<8){ y=b.bottom+12; up=false }   /* above the word: that part you have read already */
  p.classList.toggle('up',up); p.style.left=Math.round(x-o.left)+'px'; p.style.top=Math.round(y-o.top)+'px'; p.style.setProperty('--ax',Math.round(Math.max(18,Math.min(W-18,b.left+b.width/2-x)))+'px') }catch(e){} }
window.addEventListener('keydown',function(e){ if(e.key==='Escape'&&!Z80.pop&&z120Hide()){ e.stopImmediatePropagation(); e.preventDefault() } },true);
document.addEventListener('click',function(e){ var t=e.target; if(t&&t.closest&&t.closest('.z61pop,.z61story .zw')) return; z120Hide() },true);
/* ===== 121 · v115 · the voices people recorded are back.
   Which line is played is decided at 102 (z102List, clipFor). Here: playing a recording, and what happens when it cannot be fetched.
   - A recording is fetched first and played as a file in memory, like the built-in ones. The server does not send parts of a file, and an iPhone needs parts to play straight from a web address.
   - No internet, or nothing after 4 seconds: the built-in clip, then the device's Vietnamese voice, then the words one by one in one voice. Two misses in a row: recordings are left out for a minute.
   - The next lines are fetched ahead (a story read aloud, the unit you open), so there is no gap. Not when the phone is set to save data. ===== */
function z121Is(c){ return !!c&&typeof c[0]==='string'&&c[0].slice(0,2)==='v:' }
function z121Get(u){ if(!Z121.buf[u]){ Z121.q.push(u); if(Z121.q.length>80) delete Z121.buf[Z121.q.shift()]; Z121.buf[u]=fetch(u.slice(2)).then(function(r){ if(!r.ok) throw new Error('clip'); return r.arrayBuffer() }).then(z121Loud); Z121.buf[u].catch(function(){ delete Z121.buf[u] }) } return Z121.buf[u] }
/* the recordings are about 5 dB softer than the computer voices: bring each one to the same loudness (never past the top, so nothing crackles) */
function z121Loud(ab){ try{ var d=new DataView(ab), L=d.byteLength, p=12, id=0, n=0; if(d.getUint32(0)!==0x52494646||d.getUint16(34,true)!==16) return ab; while(p+8<=L){ id=d.getUint32(p); n=d.getUint32(p+4,true); if(id===0x64617461) break; p+=8+n+(n&1) } if(id!==0x64617461||p%2) return ab;
  var a=new Int16Array(ab,p+8,Math.floor(Math.min(n,L-p-8)/2)), W=Math.round(d.getUint32(24,true)/100), e=[], pk=1, m=0, i, j, q=0, k=0, g; for(i=0;i+W<=a.length;i+=W){ var t=0; for(j=i;j<i+W;j++){ t+=a[j]*a[j]; if(Math.abs(a[j])>pk) pk=Math.abs(a[j]) } t=Math.sqrt(t/W); e.push(t); if(t>m) m=t }
  e.forEach(function(x){ if(x>m*.15){ q+=x*x; k++ } }); if(!k||m<60) return ab; g=Math.min(6500/Math.sqrt(q/k),31000/pk,3); if(g>1.05) for(i=0;i<a.length;i++) a[i]=Math.max(-32767,Math.min(32767,a[i]*g)) }catch(x){} return ab }
var loadBundle121=loadBundle; loadBundle=function(i){ return typeof i==='string'&&i.slice(0,2)==='v:'?z121Get(i):loadBundle121(i) };
var playClip121=playClip; playClip=function(c,rate,onend,fb){ if(!z121Is(c)) return playClip121(c,rate,onend,fb);
  var tok=++AUD.tok, u=c[0], a=AUD.el, done=false, t=setTimeout(function(){ fail(true) },4000);
  function fail(net){ if(done) return; done=true; clearTimeout(t); if(tok!==AUD.tok) return; if(net){ if(navigator.onLine!==false) Z121.bad[u]=1; if(navigator.onLine===false||++Z121.n>1){ Z121.off=Date.now()+60000; Z121.bad={}; Z121.n=0 } } Z121.miss=1; try{ if(fb) fb() } finally{ Z121.miss=0 } }
  z121Get(u).then(function(ab){ if(done) delete Z121.bad[u];   /* came after all, only too late: fine for the next time */
    if(done||tok!==AUD.tok){ clearTimeout(t); return } if(AUD.url) try{ URL.revokeObjectURL(AUD.url) }catch(e){}
    AUD.url=URL.createObjectURL(new Blob([ab],{type:'audio/wav'})); a.onended=function(){ if(tok===AUD.tok&&onend) onend() }; a.onerror=function(){ if(!done) fail(true); else if(tok===AUD.tok&&onend) onend() }; a.src=AUD.url; a.defaultPlaybackRate=rate; a.playbackRate=rate;
    var p=a.play(); if(p&&p.then) p.then(function(){ done=true; clearTimeout(t); Z121.n=0 },function(e){ fail(!/NotAllowed|Abort/.test(e&&e.name||'')) }); else { done=true; clearTimeout(t) } },function(){ fail(true) }) };
var speakPhone121=speakPhone; speakPhone=function(text,o){ if(!Z121.miss) return speakPhone121(text,o); Z121.miss=0; o=o||{};
  var c=z121Own(text), rate=Math.max(.5,Math.min(1.5,o.rate||S.set.speed||1)); if(c){ playClip(z121Pick(c),rate,o.onend,function(){ speakPhone121(text,o) }); return true }
  var ws=tokens(zDigits(text)).filter(isWord).map(function(w){ return w.toLowerCase() }), L=ws.map(z121Own); if(VOICES.length||!ws.length||!L.every(Boolean)) return speakPhone121(text,o);
  Z102V=z102Voice(L); var P=ws.map(function(w,i){ var m=L[i].filter(function(x){ return x[3]===Z102V }); return pick(m.length?m:L[i]) }), i=0, last=0; Z102V=null; rate=Math.max(.6,Math.min(1.5,rate+.25));
  (function nx(){ if(last&&AUD.tok!==last) return; if(i>=P.length){ if(o.onend) o.onend(); return } playClip(P[i++],rate,function(){ setTimeout(nx,60) },function(){ setTimeout(nx,20) }); last=AUD.tok })(); return true };
function z121Pre(L){ try{ if((navigator.connection||{}).saveData||navigator.onLine===false) return; var a=[]; L.forEach(function(t){ var c=t&&z102List(t); if(c&&z121Is(c[0])&&a.indexOf(c[0][0])<0) a.push(c[0][0]) }); var my=Z121.pre=(Z121.pre||0)+1; (function nx(){ var u=a.shift(); if(!u||my!==Z121.pre||$('#sheet').hidden) return; z121Get(u).then(nx,function(){}) })() }catch(e){} }
var z27Unit121=z27Unit; z27Unit=function(ui,onDone){ var x=z27Unit121(ui,onDone); try{ var u=Z27.units[ui]; setTimeout(function(){ if(!$('#sheet').hidden) z121Pre((u.w||[]).map(function(w){ return w[0] }).concat(Z27.sent.filter(function(q){ return q[2]===ui }).map(function(q){ return q[0] })).slice(0,40)) },700) }catch(e){} return x };

/* ===== 122: Cách hỏi · how questions work (data/qlab.json, 6 steps, 48 questions, A1–A2). Ben, 26 Dec 2026: understand and practise basic question
   structures, not just vocabulary, with back-and-forth feedback. Built on: structured input first (hear a question, pick the answer it wants), then
   build the question from the answer with prompts before answers (a hint, then a stronger hint, then the model), then a short talk where you answer
   and also have to ask to find something out. The Vietnamese is Claude's, NOT CHECKED BY THẦY TÂM (the screen says so).
   Saved: S.set.ql122 = {s:{stepId:{r:rounds, n:asked, f:right first time}}}; review dates in S.srs (ids "ql:<item id>", gradeCard).
   Opened from the Practice page, Find anything and the link #ask. Home is unchanged. ===== */
var Z122={d:null,ch:null,pr:null};
function z122Load(cb){ if(Z122.d) return cb(Z122.d); fetch('data/qlab.json').then(function(r){ if(!r.ok) throw 0; return r.json() }).then(function(j){ z122Prep(j); Z122.d=j; cb(j) }).catch(function(){ cb(null) }) }
function z122Prep(D){ Z122.ch=D.chunks.map(function(c){ return c.normalize('NFC').toLowerCase().split(' ') }).sort(function(a,b){ return b.length-a.length });
  var pr={}; Z122.pr=pr; function look(s){ String(s).split(/[.!?]\s+/).forEach(look1) } function look1(s){ z122Tok(s).forEach(function(w,i){ if(i&&/\p{Lu}/u.test(w)) pr[w.toLowerCase()]=w }) }
  D.steps.forEach(function(st){ st.items.forEach(function(it){ look(it.a); it.q.forEach(look) }); st.talk.lines.forEach(function(l){ (l.q?[].concat(l.q):[]).forEach(look) }) }); Z122.pr=pr }
/* a sentence as tiles: no punctuation, words that belong together (cà phê, bao nhiêu) stay one tile */
function z122Tok(s){ var w=String(s).normalize('NFC').replace(/[?.,!…]/g,' ').trim().split(/\s+/).filter(Boolean), out=[], i=0;
  while(i<w.length){ var hit=null; for(var c=0;c<Z122.ch.length&&!hit;c++){ var C=Z122.ch[c]; if(C.length>1&&i+C.length<=w.length&&C.every(function(x,k){ return w[i+k].toLowerCase()===x })) hit=C }
    if(hit){ out.push(w.slice(i,i+hit.length).join(' ')); i+=hit.length } else out.push(w[i++]) } return out }
function z122Low(a){ return a.map(function(x){ return x.toLowerCase() }) }
/* how a tile is shown: lower case, except names (Mỹ, Grab, Quận 4) */
function z122Show(t){ var l=t.toLowerCase(); return Z122.pr[l]||l }
var Z122Q=['phải không','khi nào','tại sao','bao nhiêu','bao lâu','thế nào','bằng gì','ai','gì','đâu','mấy','nào','sao','chưa','hay','à','không'];
/* the question words in a list of tiles (không and chưa only count at the end; gì after bằng is bằng gì) */
function z122Qw(a){ var L=z122Low(a), f=[]; L.forEach(function(x,i){ var last=i===L.length-1;
    if(x==='không'){ if(last) f.push(L[i-1]==='phải'?null:'không'); return } if(x==='phải'&&L[i+1]==='không'&&i+1===L.length-1){ f.push('phải không'); return }
    if(x==='gì'&&L[i-1]==='bằng'){ f.push('bằng gì'); return } if(x==='chưa'&&!last) return; if(x==='nào'&&L[i-1]==='thế') return;
    if(Z122Q.indexOf(x)>=0) f.push(x) }); return f.filter(Boolean) }
function z122Mean(w){ var m=Z122.d.words[w]; return m?m[1]:'' }
function z122Lev(a,b){ var d=[],i,j; for(i=0;i<=a.length;i++){ d[i]=[i]; for(j=1;j<=b.length;j++) d[i][j]=i?Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1)):j } return d[a.length][b.length] }
function z122Sub(a,b){ var j=0; for(var i=0;i<b.length&&j<a.length;i++) if(b[i]===a[j]) j++; return j===a.length }   /* a is in b, in order */
function z122Same(a,b){ return a.length===b.length&&a.slice().sort().join('|')===b.slice().sort().join('|') }
var Z122P=['tôi','anh','chị','chú','em','cô'];
/* What is wrong with a question the learner built, as two prompts: m1 points at the rule without giving the answer, m2 says more.
   x = an item (or a talk line): q = accepted questions, k = the question word it teaches, g = the part of the answer it asks for. */
function z122Diag(x,built){ var B=z122Low(built), Ts=x.q.map(function(t){ return z122Low(z122Tok(t)) });
  if(!B.length) return {ok:false,code:'empty',m1:'Tap the tiles to build the question.',m2:'Tap the tiles to build the question.'};
  for(var i=0;i<Ts.length;i++) if(Ts[i].join('|')===B.join('|')) return {ok:true,code:'ok',t:x.q[i]};
  var T=Ts.slice().sort(function(a,b){ return z122Lev(a,B)-z122Lev(b,B) })[0], k=x.k, g=x.g?'“'+x.g+'”':'', start='It starts: '+(function(t){ return t.charAt(0).toUpperCase()+t.slice(1) })(T.slice(0,2).map(z122Show).join(' '))+' …';
  var pT=T.filter(function(w){ return Z122P.indexOf(w)>=0 })[0], pB=B.filter(function(w){ return Z122P.indexOf(w)>=0 })[0], qT=z122Qw(T), qB=z122Qw(B);
  function r(code,m1,m2){ return {ok:false,code:code,m1:m1,m2:m2||m1} }
  /* 1 the person: you ask about them, so tôi becomes anh / chị / chú */
  if(pB==='tôi'&&pT&&pT!=='tôi') return r('pron','You are asking them, so tôi is not right here.','The answer says tôi. When you ask, say '+pT+(pT==='anh'?' (or chị to a woman).':'.'));
  if(pB&&pT&&pB!==pT&&T.indexOf(pB)<0) return r('pron2','Check who you are talking to.','You are talking to '+(x.who||'them')+': say '+pT+', not '+pB+'.');
  if(B.indexOf('vì')>=0&&T.indexOf('vì')<0) return r('vi','Vì means “because”: it belongs in the answer.','Ask why with tại sao (or sao) at the start.');
  if(k==='không'&&B.indexOf('có')>=0&&B[B.length-1]!=='không'&&!/^(chưa|à|phải không)$/.test(B[B.length-1])&&!(B[B.indexOf('có')+1]==='là')) return r('nokhong','A có question closes with something at the very end.','Put không at the very end: có … không?');
  /* 2 no question word at all */
  if(!qB.length&&z122Sub(B,T)&&B.length<T.length) return r('noqw','Nearly. The word that asks about '+z122Mean(k)+' is missing.','Add '+(k==='không'?'có … không':k)+'.');
  if(!qB.length) return x.g?r('noqw','That is still the answer. Swap '+g+' for the word that asks about '+z122Mean(k)+'.','Swap '+g+' for '+k+'.')
                           :r('noqw','That is still a statement. It needs the question word or ending that asks about '+z122Mean(k)+'.','This one is made with '+(k==='không'?'có … không':k==='phải không'?'… phải không':k)+'.');
  /* 3 the wrong question word */
  if(qB.indexOf(k)<0&&qT.indexOf(k)>=0){ var w=qB.filter(function(y){ return qT.indexOf(y)<0 })[0]||qB[0];
    if((w==='mấy'&&k==='bao nhiêu')||(w==='bao nhiêu'&&k==='mấy')) return r('mbn','Close: right idea, other number word.',k==='mấy'?'Mấy is for small numbers: the time, a floor, a day, children. Use mấy here.':'Bao nhiêu is for prices, bigger numbers, an adult’s age and height. Use bao nhiêu here.');
    if(w==='không'&&k==='chưa') return r('notyet','This asks whether it has happened yet.','For “yet” questions end with chưa. The answer is rồi (already) or chưa (not yet).');
    if(w==='chưa'&&k==='không') return r('habit','This is not about “yet”. It is a habit or a fact.','For habits and facts use có … không: '+z122Show(T.join(' '))+'?');
    if((w==='không'||B.indexOf('có')>=0)&&k==='phải không') return r('cola','With là and a noun (a job, a country) you don’t use có … không.','Say the sentence with là, then add phải không at the end.');
    if(w==='ai'&&T.indexOf('tên')>=0) return r('name','A name is a thing you ask with gì, even for a person.','Anh tên là gì? (what is your name) — ai is for “who is this person”.');
    if(w==='vì') return r('vi','Vì means “because”: it belongs in the answer.','Ask why with tại sao (or sao) at the start.');
    return r('qw',w+' asks about '+z122Mean(w)+'. Here you want '+(x.g?z122Mean(k)+': '+g:z122Mean(k))+'.','Use '+k+(k==='không'?' (có … không)':'')+'.') }
  /* 4 có … không */
  if(k==='không'){ var hasCo=B.indexOf('có')>=0, endK=B[B.length-1]==='không';
    if(B.indexOf('có')>=0&&B[B.indexOf('có')+1]==='là') return r('cola','Có and là don’t go together in a question.','With là and a noun, say the sentence and add phải không. With an action or a describing word, use có … không.');
    if(hasCo&&!endK) return r('nokhong','A có question closes with something at the very end.','Put không at the very end: có … không?');
    if(!hasCo&&endK&&T.indexOf('có')>=0) return r('noco','The question needs a word before the action or describing word.','Put có before it: '+z122Show(T.slice(0,T.indexOf('có')+2).join(' '))+' … không?') }
  if(k==='phải không'&&B.indexOf('có')>=0&&T.indexOf('có')<0) return r('cola','With là and a noun you don’t need có.','Say the sentence with là, then add phải không.');
  /* 5 khi nào: the start asks about later, the end about the past */
  if(k==='khi nào'&&qB.indexOf('khi nào')>=0&&z122Same(B,T)){ var fut=T[0]==='khi nào';
    return r('when',fut?'Is this about the future or the past? Look at '+g+'.':'Is this about the future or the past? Look at '+g+'.',fut?'It is about later, so khi nào goes at the start.':'It already happened, so khi nào goes at the end.') }
  /* 6 the question word was moved to the front, English style */
  if(z122Same(B,T)&&qB.length&&B[0]===qB[0]&&T[0]!==B[0]&&['tại sao','sao','khi nào'].indexOf(qB[0])<0)
    return r('front','In Vietnamese the question word does not move to the front.','Keep the answer’s order and put '+qB[0]+' where '+(g||'the answer')+' was. '+start);
  /* 7 nào / mấy on the wrong side of their word */
  if(z122Same(B,T)){ var wk=T.indexOf(k), bk=B.indexOf(k);
    if(wk>0&&bk>=0&&(k==='nào'||k==='mấy')){ var nb=T[wk+1]&&B[bk-1]===T[wk+1]?T[wk+1]:T[wk-1];
      if(k==='nào'&&B[bk+1]===T[wk-1]) return r('after','Nào is on the wrong side.','Nào comes after its word: '+z122Show(T[wk-1]+' nào')+'.');
      if(k==='mấy'&&(B[bk+1]===T[wk-1]||B[bk-1]===T[wk+1])) return r('mayside','Mấy is on the wrong side of its word.','Here it is '+z122Show(T[wk-1]==='là'||wk===0?'mấy '+T[wk+1]:T[wk-1]+' mấy')+(x.note?' — '+x.note:'.')) }
    if(k==='hay') return r('order','Right words. Check the order of the two choices.','Put hay between the two choices: … '+z122Show(T[T.indexOf('hay')-1])+' hay '+z122Show(T[T.indexOf('hay')+1])+' …');
    return r('order','All the right words, not quite in order.','Say the answer to yourself and keep its order. '+start) }
  /* 8 a word missing or one too many */
  if(z122Sub(B,T)){ var miss=T.filter(function(w,i){ return B.indexOf(w)<0 }); return r('short','Nearly. Something is missing.','Missing: '+miss.map(z122Show).join(', ')+'.') }
  if(z122Sub(T,B)){ var ex=B.filter(function(w){ return T.indexOf(w)<0 });
    if(ex.indexOf('có')>=0&&k==='không') return r('extra','One word too many.','Có is already in the sentence (there is): no second có.');
    if(ex.indexOf('vì')>=0) return r('vi','Vì means “because”: it belongs in the answer.','Ask why with tại sao (or sao) at the start.');
    return r('extra','One word too many.','Take out: '+ex.map(z122Show).join(', ')+'.') }
  return r('other','Not quite. Start from the answer: keep its order and swap the part you want to know for a question word.',start) }

/* tiles for an item: the question's words plus a few wrong ones from the same family */
var Z122D={'ai':['gì','đâu'],'gì':['ai','đâu'],'đâu':['gì','ai'],'mấy':['bao nhiêu','nào'],'bao nhiêu':['mấy','nào'],'nào':['gì','mấy'],'không':['chưa','là'],'chưa':['không'],
  'phải không':['có','không'],'khi nào':['đâu','mấy'],'tại sao':['vì'],'thế nào':['gì'],'bằng gì':['thế nào'],'hay':['không','và'],'à':['không']};
function z122Tiles(x){ var T=z122Tok(x.q[0]).map(z122Show), d=[].concat(x.d||[],Z122D[x.k]||[]), have=z122Low(T);
  d=d.filter(function(w){ return have.indexOf(w)<0&&!(w==='có'&&x.k==='không') }).slice(0,2);
  if(have.indexOf('anh')>=0) d.push('tôi'); else if(have.indexOf('chị')>=0||have.indexOf('chú')>=0) d.push('anh');
  d=d.filter(function(w,i){ return have.indexOf(w)<0&&d.indexOf(w)===i });
  if(x.k==='phải không'){ T=T.filter(function(w){ return w!=='phải không' }); T.push('phải không') }
  return z7Shuffle(T.concat(d)) }
/* the answer with the part the question asks for marked, and the question with its question word marked the same way */
function z122Mark(text,part,size){ var box=h('div',{class:'vi z122m',style:'font-size:'+(size||22)+'px'}), i=part?text.indexOf(part):-1;
  if(i<0){ box.appendChild(colorize(text,true)); return box }
  if(i) box.appendChild(colorize(text.slice(0,i),true)); if(i) box.appendChild(document.createTextNode(' '));
  box.appendChild(h('span',{class:'z122gap'},[colorize(part,true)])); var rest=text.slice(i+part.length); if(/^\s/.test(rest)) box.appendChild(document.createTextNode(' ')); if(rest.trim()) box.appendChild(colorize(rest.trim(),true)); return box }
function z122QMark(q,k,size){ var L=z122Tok(q), lo=z122Low(L), at=-1; if(k==='phải không'||k==='không'||k==='chưa'||k==='à'){ at=lo.length-1 } else at=lo.indexOf(k);
  if(k==='bằng gì') at=lo.indexOf('gì'); if(k==='tại sao'&&at<0) at=lo.indexOf('sao');
  var box=h('div',{class:'vi z122m',style:'font-size:'+(size||22)+'px'});
  L.forEach(function(w,i){ if(i) box.appendChild(document.createTextNode(' ')); var el=h('span',{},[colorize(w,true)]); if(i===at||(k==='không'&&lo[i]==='có'&&lo.indexOf('có')===i&&lo[lo.length-1]==='không')||(k==='hay'&&lo[i]==='hay')) el.className='z122qw'; if(k==='bằng gì'&&i===at-1) el.className='z122qw'; box.appendChild(el) });
  box.appendChild(document.createTextNode('?')); return box }
function z122St(id){ var o=S.set.ql122||(S.set.ql122={s:{}}); return o.s[id]||(o.s[id]={r:0,n:0,f:0}) }
function z122Id(it){ return 'ql:'+it.id }
function z122Step(id){ return Z122.d.steps.filter(function(s){ return s.id===id })[0] }
function z122Of(it){ return Z122.d.steps.filter(function(s){ return s.items.indexOf(it)>=0 })[0] }
var Z122PIC={s1:'x-c-ai',s2:'x-c-baonhieu',s3:'x-c-hoi',s4:'x-c-an',s5:'x-c-khinao',s6:'x-c-chon'};
function z122Pic(id,cls){ try{ return h('div',{class:'fcpic z12pic '+(cls||'sm')+' z70p z122pic','aria-hidden':'true',html:z70Slug(Z122PIC[id])}) }catch(e){ return null } }
var Z122NOTE='The Vietnamese here was written for the app and has not been checked by Thầy Tâm yet.';

function z122Start(){ var body=zOpen(), tok=Z.tok; body.appendChild(zTop('Cách hỏi · how to ask',null,null)); body.appendChild(h('p',{class:'muted',text:'Loading…'}));
  z122Load(function(D){ if(tok!==Z.tok||$('#sheet').hidden) return; if(!D){ zSwap(body,[h('p',{class:'muted',text:'The questions did not load. Check the internet and open this again.'}),h('button',{class:'btn wide',text:'Try again',onclick:z122Start})]); return }
    var all=[]; D.steps.forEach(function(s){ all=all.concat(s.items) }); var due=all.filter(function(it){ return isDue(z122Id(it)) }).length, nx=D.steps.filter(function(s){ return !z122St(s.id).r })[0]||D.steps[0];
    var g=h('div',{class:'z18grid z122g'}); D.steps.forEach(function(s,i){ var st=z122St(s.id);
      g.appendChild(h('button',{class:'z18tile'+(st.r?' done':''),onclick:function(){ z122Intro(s) }},[z122Pic(s.id),h('b',{text:(i+1)+' · '+s.t}),h('span',{class:'small muted',text:s.en+(st.r?' · '+st.f+' / '+st.n+' first try':'')})])) });
    zSwap(body,[h('div',{class:'z122hero'},[h('h1',{text:'Cách hỏi'}),h('p',{class:'muted',text:'Vietnamese questions keep the answer’s word order. You swap the part you want to know for a question word, or add an ending like không, chưa or phải không. Six steps, from “who, what, where” to “or” and “right?”.'})]),
      h('div',{class:'z122eg panel'},[h('span',{class:'lbl',text:'The one big idea'}),z122Mark('Tôi ở Quận 4.','Quận 4',21),h('div',{class:'z122arrow',text:'↓'}),z122QMark('Anh ở đâu?','đâu',21)]),
      h('button',{class:'btn primary wide',text:(z122St(nx.id).r?'Tiếp · ':'Bắt đầu · ')+nx.t,onclick:function(){ z122Intro(nx) }}),
      h('button',{class:'btn wide',text:'Trộn · mix the steps (10 questions)'+(due?' · '+due+' to review':''),onclick:function(){ z122Mix() }}),
      h('span',{class:'lbl',text:'Or pick a step'}),g,h('p',{class:'small muted',text:Z122NOTE})]) }) }
/* a step: the rule, two examples, then one round (listen and pick → build → talk) */
function z122Intro(s){ var body=zOpen(); body.appendChild(zTop('Cách hỏi · '+s.t,null,['Back',z122Start]));
  var ex=s.items.slice(0,2).map(function(it){ return h('div',{class:'z122pair'},[h('div',{class:'z122side'},[h('span',{class:'lbl',text:'Answer'}),h('div',{class:'row'},[z122Mark(it.a,it.g,19),zPlay(it.a)])]),h('div',{class:'z122side'},[h('span',{class:'lbl',text:'Question'}),h('div',{class:'row'},[z122QMark(it.q[0].replace(/\?$/,''),it.k,19),zPlay(it.q[0])]),h('span',{class:'small muted',text:it.qEn})])]) });
  zSwap(body,[h('div',{class:'z122top'},[z122Pic(s.id,'md'),h('div',{},[h('h1',{text:s.t}),h('p',{class:'muted',text:s.en})])]),
    h('div',{class:'panel z122rule'},[h('span',{class:'lbl',text:'The rule'}),h('p',{text:s.rule}),h('div',{class:'z122keys'},s.keys.map(function(k){ return h('span',{class:'chip'},[h('b',{text:k[0]}),' '+k[1]]) }))]),
    h('div',{class:'panel z122exs'},ex),
    h('button',{class:'btn primary wide',text:'Bắt đầu · start (about 5 minutes)',onclick:function(){ z122Round(s) }}),
    h('button',{class:'btn wide',text:'Chỉ đặt câu hỏi · just build questions',onclick:function(){ z122Run(z7Shuffle(s.items.slice()).slice(0,6).map(function(it){ return {k:'bld',it:it} }),s.t,function(){ z122Intro(s) },s) }}),
    h('button',{class:'btn wide',text:'Nói chuyện · just the talk with '+s.talk.who,onclick:function(){ z122Run([{k:'talk',s:s}],s.t,function(){ z122Intro(s) },s) }}),
    h('p',{class:'small muted',text:Z122NOTE})]) }
function z122Pick(items,n){ var seen=items.filter(function(it){ return S.srs[z122Id(it)] }), due=seen.filter(function(it){ return isDue(z122Id(it)) });
  return due.concat(z7Shuffle(items.filter(function(it){ return !S.srs[z122Id(it)] })),z7Shuffle(seen.filter(function(it){ return due.indexOf(it)<0 }))).slice(0,n) }
function z122Round(s){ var L=z122Pick(s.items,6), hear=z7Shuffle(s.items.slice()).slice(0,3);
  z122Run(hear.map(function(it){ return {k:'hear',it:it} }).concat(L.map(function(it){ return {k:'bld',it:it} }),[{k:'talk',s:s}]),s.t,function(){ z122Round(s) },s) }
function z122Mix(){ z122Load(function(D){ if(!D) return z122Start(); var all=[]; D.steps.forEach(function(s){ all=all.concat(s.items) });
  var L=z122Pick(all,10); z122Run(z7Shuffle(L).map(function(it){ return {k:'bld',it:it,mix:1} }),'Trộn · mixed',z122Mix,null) }) }

/* one round. q = [{k:'hear'|'bld'|'talk', ...}] */
function z122Run(q,label,again,step){ var body=zOpen(), tok=Z.tok, i=0, got=0, asked=0, mic=null, back=[];
  function alive(){ return tok===Z.tok&&!$('#sheet').hidden }
  function kill(){ if(mic){ try{ mic.z56.kill() }catch(e){} mic.remove(); mic=null } }
  function say(t,d){ setTimeout(function(){ if(alive()) zSay(t) },d||200) }
  function act(kids){ return h('div',{class:'row z12two z108act'},kids) }
  function next(){ kill(); i++; show() }
  function end(){ zDay('ql'); if(step){ var st=z122St(step.id); st.r++ } tick(); save();
    zSwap(body,[h('div',{class:'panel',style:'align-items:center;text-align:center'},[h('span',{class:'lbl',text:'Round done'}),h('div',{class:'score',text:got+' / '+asked}),
      h('p',{class:'muted',text:asked?'questions right on the first try. The ones that needed help come back sooner.':''}),
      h('button',{class:'btn primary wide',text:'Tiếp · another round',onclick:again}),h('button',{class:'btn wide',text:'Done',onclick:z122Start})])]) }
  /* 1 · structured input: hear a question, pick the answer it is asking for (no speaking yet) */
  function hear(it){ var s=z122Of(it), others=z7Shuffle(s.items.filter(function(o){ return o!==it&&o.k!==it.k&&o.a!==it.a })).slice(0,2);
    if(others.length<2) others=others.concat(z7Shuffle(s.items.filter(function(o){ return o!==it&&others.indexOf(o)<0 })).slice(0,2-others.length));
    var opts=z7Shuffle([it].concat(others)), out=h('div',{class:'stack'}), done=false, first=true;
    var box=h('div',{class:'z122opts'},opts.map(function(o){ var b=h('button',{class:'z122opt'},[zVi(o.a,19,false),S.set.th108en?h('span',{class:'small muted',text:o.aEn}):null]);
      b.addEventListener('click',function(){ if(done) return; if(o===it){ done=true; b.classList.add('ok'); if(first) got++; asked++;
          out.appendChild(h('div',{class:'panel z122why ok'},[h('b',{text:'Đúng rồi!'}),h('p',{text:(it.g?it.k+' asks about '+z122Mean(it.k)+' → '+it.g+'.':'It asks about '+z122Mean(it.k)+', so this answer fits.')})]));
          say(it.a); out.appendChild(h('div',{class:'stack'},[h('button',{class:'btn primary wide',text:'Tiếp · next ›',onclick:next})])); z108See(out) }   /* its own block: the app's auto-next (115) puts its note beside it */
        else { first=false; b.classList.add('bad'); b.disabled=true; out.innerHTML=''; out.appendChild(h('div',{class:'panel z122why'},[h('p',{text:'That one answers a question about '+z122Mean(o.k)+'. Listen again: which word in the question asks for something?'})])); say(it.q[0],100) } }); return b }));
    say(it.q[0]);
    return [h('div',{class:'panel fcard z12rc z122card'},[h('span',{class:'lbl',text:'Listen to the question'}),h('div',{class:'row',style:'flex-wrap:nowrap;justify-content:center'},[z122QMark(it.q[0].replace(/\?$/,''),it.k,24),zPlay(it.q[0])]),S.set.th108en?h('p',{class:'z108en2',text:it.qEn}):null,h('p',{class:'small muted',text:'Which answer is it asking for?'})]),box,out] }
  /* 2 · build the question; wrong tries get a prompt, then a stronger one, then the model. The other person then answers it. */
  function build(x,onOk,whoLine){ var tiles=z122Tiles(x), line=h('div',{class:'z112out z122out'}), bank=h('div',{class:'z112bank'}), out=h('div',{class:'stack'}), tries=0, done=false, hint=h('div',{class:'z122hint',hidden:true});
    function placed(){ return [].map.call(line.children,function(b){ return b.dataset.w }) }
    function put(b){ if(done) return; hint.hidden=true; if(b.parentNode===bank){ line.appendChild(b) } else bank.appendChild(b) }
    tiles.forEach(function(t){ var b=h('button',{class:'z112w','data-w':t,text:t,onclick:function(){ put(b) }}); bank.appendChild(b) });
    function check(words,heard){ if(done) return; var d=z122Diag(x,words);
      if(d.ok){ done=true; finish(true,d.t,heard); return }
      if(d.code==='empty'){ hint.hidden=false; hint.textContent=d.m1; return }
      tries++; hint.hidden=false; hint.className='z122hint bad'; hint.innerHTML='';
      if(heard) hint.appendChild(h('p',{class:'small',text:'It heard: '+heard}));
      if(tries===1) hint.appendChild(h('p',{text:d.m1}));
      else if(tries===2){ hint.appendChild(h('p',{text:d.m2})); if(x.note) hint.appendChild(h('p',{class:'small muted',text:x.note})) }
      else { done=true; finish(false,x.q[0]) } }
    function finish(ok,t,heard){ kill(); bank.remove(); chk.remove(); clr.remove(); hint.remove(); if(micB) micB.remove(); line.innerHTML=''; line.classList.add('fin');
      line.appendChild(z122QMark(t.replace(/\?$/,''),x.k,22)); line.appendChild(zPlay(t));
      out.appendChild(h('div',{class:'panel z122why'+(ok?' ok':'')},[h('b',{text:ok?(tries?'Đúng rồi — after '+tries+' hint'+(tries>1?'s':'')+'.':'Đúng rồi!'):'Here it is. Say it out loud twice.'}),
        x.note?h('p',{class:'small',text:x.note}):null,(!ok&&x.g)?h('p',{class:'small',text:'Answer: '+x.a.replace(x.g,'['+x.g+']')+'  →  '+x.k+' takes the place of '+x.g+'.'}):null]));
      var said=false; zSay(t,{onend:function(){ if(said||!whoLine) return; said=true; setTimeout(function(){ if(alive()) whoLine() },350) }});
      out.appendChild(act([h('button',{class:'btn primary',text:'Tiếp · next ›',onclick:function(){ onOk(ok&&!tries,tries) }})])); z108See(out) }
    var chk=h('button',{class:'btn primary',text:'Kiểm tra · check',onclick:function(){ check(placed()) }}), clr=h('button',{class:'btn',text:'↺ Clear',onclick:function(){ [].slice.call(line.children).forEach(function(b){ bank.appendChild(b) }); hint.hidden=true }});
    var micB=zMic()?z108Mic({label:'🎤 Or say the question',again:'↻ Say it again',start:function(){ hint.hidden=false; hint.className='z122hint'; hint.textContent='Listening… ask the question, then tap to stop' },interim:function(t){ hint.textContent=t },
      done:function(res){ var alt=(res&&((res.alts&&res.alts[0])||res.text))||''; if(!alt){ hint.textContent='Nothing heard. Try again or use the tiles.'; return }
        var ok=x.q.some(function(t){ try{ return zJudge(t,res,{},false).ok }catch(e){ return false } }); if(ok){ done=true; finish(true,x.q[0],alt); return } check(z122Tok(alt),alt) }}):null;
    mic=micB;
    return [line,hint,bank,act([clr,chk]),micB,out] }
  function bld(x){ var it=x.it, s=z122Of(it), card=h('div',{class:'panel fcard z12rc z122card'},it.g?[h('span',{class:'lbl',text:'The answer is'}),h('div',{class:'row',style:'flex-wrap:nowrap;justify-content:center'},[z122Mark(it.a,it.g,23),zPlay(it.a)]),S.set.th108en?h('p',{class:'z108en2',text:it.aEn}):null,h('p',{class:'small muted',text:'Ask for the part that is marked.'})]
        :[h('span',{class:'lbl',text:'You want to know'}),h('p',{class:'z122want',text:it.ask}),h('span',{class:'lbl',text:'They will answer'}),h('div',{class:'row',style:'flex-wrap:nowrap;justify-content:center'},[zVi(it.a,20,false),zPlay(it.a)])]);
    var parts=build(it,function(first,tries){ asked++; if(first) got++; gradeCard(z122Id(it),first?2:tries<3?1:0); var st=z122St(s.id); st.n++; if(first) st.f++; if(!first&&tries>=3&&!x.again){ q.push({k:'bld',it:it,again:1}) } next() },
      function(){ zSay(it.a) });
    if(x.mix) card.insertBefore(h('span',{class:'chip z122from',text:s.t}),card.firstChild);
    return [card].concat(parts) }
  /* 3 · a short talk: they ask you (answer out loud or pick a reply), you ask them to find something out (built and checked the same way) */
  function talk(s){ var T=s.talk, j=0, chat=h('div',{class:'z122chat'}), ctl=h('div',{class:'stack'}), firstAll=true;
    function bub(me,vi,en){ var b=h('div',{class:'z122b'+(me?' me':'')},[h('span',{class:'lbl',text:me?'You':T.who}),h('div',{class:'row',style:'flex-wrap:nowrap;gap:6px'},[zVi(vi,19,false),zPlay(vi)]),en&&S.set.th108en?h('span',{class:'small muted',text:en}):null]); chat.appendChild(b); z108See(b); return b }
    function step(){ kill(); ctl.innerHTML=''; if(!alive()) return; if(j>=T.lines.length){ asked++; if(firstAll) got++; ctl.appendChild(h('p',{class:'small muted',style:'text-align:center',text:'Talk done. Play it back: tap ▶ on each line.'})); ctl.appendChild(act([h('button',{class:'btn primary',text:'Tiếp · next ›',onclick:next})])); return }
      var L=T.lines[j];
      if(L.t==='hear'){ bub(false,L.q,L.qEn); say(L.q,300); var o=h('div',{class:'z122opts'},L.say.map(function(a){ return h('button',{class:'z122opt',onclick:function(){ bub(true,a); zSay(a); j++; setTimeout(step,900) }},[zVi(a,18,false)]) }));
        var m=zMic()?z108Mic({label:'🎤 Answer out loud',again:'↻ Say it again',done:function(res){ var alt=(res&&((res.alts&&res.alts[0])||res.text))||''; if(!alt) return; bub(true,alt); j++; setTimeout(step,700) }}):null; mic=m;
        ctl.appendChild(h('span',{class:'lbl',text:'Answer '+T.who+' — about your own life is fine'})); if(m) ctl.appendChild(m); ctl.appendChild(h('p',{class:'small muted',text:m?'Or tap a reply:':'Say it out loud, then tap the reply that is closest:'})); ctl.appendChild(o) }
      else { var x={q:L.q,k:L.k,d:L.d,who:T.who+' ('+T.whoEn+')',note:L.note};
        ctl.appendChild(h('div',{class:'panel z122card'},[h('span',{class:'lbl',text:'Your turn: ask '+T.who}),h('p',{class:'z122want',text:'Find out '+L.want+'.'})]));
        build(x,function(first){ if(!first) firstAll=false; j++; step() },function(){ bub(true,L.q[0]); setTimeout(function(){ if(!alive()) return; bub(false,L.a,L.aEn); zSay(L.a) },900) }).forEach(function(k){ if(k) ctl.appendChild(k) }) } }
    setTimeout(step,0);
    return [h('div',{class:'panel z122who'},[h('b',{text:T.who}),h('span',{class:'small muted',text:T.whoEn})]),chat,ctl] }
  function show(){ if(!alive()) return; kill(); if(i>=q.length) return end(); var x=q[i], L, k, bar=$('.sess-top .bar i',body); if(bar) bar.style.width=Math.round(i/q.length*100)+'%';
    if(x.k==='hear'){ L='1 · Nghe · which answer?'; k=hear(x.it) }
    else if(x.k==='bld'){ L=(step?'2 · ':'')+'Đặt câu hỏi · build the question'+(x.again?' · once more':''); k=bld(x) }
    else { L=(step?'3 · ':'')+'Nói chuyện · talk with '+x.s.talk.who; k=talk(x.s) }
    zSwap(body,[h('div',{class:'row between'},[h('span',{class:'lbl',text:L+' · '+(i+1)+' / '+q.length}),z112EnSw(show)])].concat(k)) }
  body.appendChild(zTop(label,0,['Back',z122Start])); show() }

/* where it is listed: the Practice page and Find anything; the direct link #ask */
var z8RenderPrac122=z8RenderPrac; z8RenderPrac=function(){ z8RenderPrac122(); try{ var el=$('#z-prac'); if(!el||el.querySelector('.z122pt')) return; el.appendChild(h('button',{class:'btn wide z122pt',onclick:z122Start},[h('b',{text:'Cách hỏi · how to ask'}),h('span',{text:' · build questions from answers, then use them in a short talk'})])) }catch(e){} };
var z74Items122=z74Items; z74Items=function(){ var G=z74Items122(); try{ G[1][1].splice(3,0,['Cách hỏi','How to ask questions','questions ask question words who what where how much when why yet or cach hoi dat cau hoi ai gi dau may bao nhieu khi nao tai sao chua','x-c-hoi',function(){ z122Start() }]) }catch(e){} return G };
function z122Hash(){ if(location.hash!=='#ask') return; try{ history.replaceState(null,'','#prac') }catch(e){} go('prac'); var n=0; (function w(){ if(S.set.ob7&&$('#sheet').hidden) return z122Start(); if(++n<200) setTimeout(w,900) })() }
try{ window.addEventListener('hashchange',z122Hash); setTimeout(z122Hash,900) }catch(e){}
