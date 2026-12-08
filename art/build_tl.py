import json, re, shutil, os, glob
R='/home/claude/bens-tieng-viet'; SRC=R+'/english'; DST=R+'/tagalog'; W='/tmp/w'; ART='/home/claude/art/out'
if os.path.exists(DST): shutil.rmtree(DST)
shutil.copytree(SRC, DST)
for f in glob.glob(DST+'/img/an-*.jpg')+[DST+'/img/ben.jpg']: os.remove(f)
for f in glob.glob(ART+'/*.jpg'): shutil.copy(f, DST+'/img/')
# ---- data
d=json.load(open(W+'/data.json'))
tl={}
for n in range(4):
    for x in json.load(open(f'{W}/tl{n}.json')): tl[(x['id'],x['i'])]=x
packs=[]
for p in d['PACKS']:
    if p['id'] in ('parking','night'): continue
    q={k:v for k,v in p.items() if k!='w'}; q['w']=[]
    for i,w in enumerate(p['w']):
        t=tl[(p['id'],i)]; w=list(w); w[2]=t['tl']
        if t['s']: w[4]=t['s']
        q['w'].append(w)
    packs.append(q)
P={p['id']:p for p in packs}
def swap(pid, old, new):
    for k,w in enumerate(P[pid]['w']):
        if w[0]==old: P[pid]['w'][k]=new; return
    raise SystemExit('missing '+old)
swap('holiday','lucky money',['godparents','noun','ninong at ninang','','Kids visit their {godparents} at Christmas.'])
swap('holiday','Lunar New Year',['feast','noun','handaan, salu-salo','','We have a big {feast} on Christmas Eve.'])
swap('biz3','promo girl',['influencer','noun','influencer','','We paid an {influencer} to post about our shop.'])
P['holiday']['d']='Christmas, fiestas, weddings, birthdays'
P['bf1']['t']='Talking with my boyfriend'
# sanity: every sentence has its word in braces
for p in packs:
    for w in p['w']:
        m=re.findall(r'\{(.+?)\}', w[4]); assert len(m)==1, (p['id'],w)
RESCUE=[["How do you say ___ in English?","Paano sabihin ang ___ sa Ingles?"],["Let me think for a second.","Sandali, mag-iisip muna ako."],["What I mean is…","Ang ibig kong sabihin ay…"],["It's kind of like…","Parang ganito siya…"],["Let me explain it another way.","Ipapaliwanag ko sa ibang paraan."],["Can you say that another way?","Puwede mo bang sabihin sa ibang paraan?"]]
S0={s['id']:s for s in d['SOUNDS']}
SOUNDS=[
 {"id":"fp","t":"F and P","vi":"Sa Tagalog, madalas nagiging /p/ ang /f/. Sa /f/, idikit nang bahagya ang ngipin sa itaas sa ibabang labi at hipan. Sa /p/, magdikit ang dalawang labi.","en":"F: top teeth on your lip, then blow. P: both lips together.","pairs":[["fan","pan"],["fast","past"],["coffee","copy"],["fork","pork"],["feel","peel"],["face","pace"]],"say":"Five friends had fresh pancakes and coffee."},
 dict(S0['th'],vi="Ilagay nang bahagya ang dulo ng dila sa pagitan ng mga ngipin at hipan. Hindi ito /t/ o /d/: \"think\", hindi \"tink\"."),
 {"id":"vb","t":"V and B","vi":"Ang /v/ ay parang /f/ pero may boses: ngipin sa itaas sa ibabang labi. Ang /b/ ay magkadikit ang dalawang labi. Huwag silang pagpalitin.","en":"V: teeth on your lip. B: both lips together.","pairs":[["vest","best"],["very","berry"],["van","ban"],["vote","boat"],["curve","curb"],["vowel","bowel"]],"say":"Vicky has a very big van."},
 dict(S0['ed'],vi="May tatlong tunog ang -ed: /t/ (worked), /d/ (played), /ɪd/ (wanted). Huwag itong kalimutan kapag nagkukuwento tungkol sa nakaraan."),
 dict(S0['s'],vi="Huwag kalimutan ang -s sa dulo ng maramihang pangngalan at ng pandiwa para sa he/she (he likes, two friends).",pairs=[["cat","cats"],["day","days"],["price","prices"],["like","likes"],["friend","friends"],["dog","dogs"]],say="She likes cats and has two big dogs."),
 dict(S0['sh'],vi="/ʃ/ (she): bilugan ang labi, medyo mahaba. /s/ (sea): patag ang labi. /tʃ/ (chair): maikli at matigas."),
 dict(S0['vowel'],vi="Nagbabago ang kahulugan sa maikli at mahabang patinig: ship (maikli) at sheep (mahaba, nakangiti ang labi)."),
 dict(S0['stress'],vi="May diin ang Ingles: isang pantig ang mas malakas at mas mahaba. Makinig at ulitin."),
]
T={t['id']:t for t in d['TOPICS']}
T['work']['m']="Most days I deal with a lot of messages and small problems. The most difficult part is when plans change at the last minute. I handle it by staying calm and making a list. My goal is to grow and learn new skills."
T['memory']['m']="I grew up in a small town, and we used to play outside until dark. One unforgettable day was my first trip to Manila. The city was huge and crowded, and I felt tiny. That day I realized I wanted a bigger life."
T['city'].update(t="Home and the city",q=["Do you like the place where you live now?","How is it different from your hometown?","What do you miss about home, and what would you never go back to?","If you could live anywhere for one year, where would you go, and what would you do there?"],f=["What I love about it is…","On the other hand, …","I miss… However, …","I'd rather live in… than…"],m="What I love about the city is the food and the energy. On the other hand, it is crowded and the traffic is awful. I miss my mom's cooking and the quiet evenings in the province. However, I'd rather stay here for now.")
T['money']['m']="The Boracay trip was expensive, but it was worth it because the memories are unforgettable. I'd rather spend money on experiences than on things. However, I'm convinced that saving up is important too. It depends on your goals."
T['culture'].update(t="The Philippines and America",q=["What do you know about life in America?","What is one difference between Filipino and American people that surprised you?","What is something about Filipino culture that is hard to explain to a foreigner?","If we had a family one day, what would you want to keep from each culture?"],f=["One thing that surprised me is…","It's hard to explain, but…","In the Philippines we… However, in America…","I would want to keep…"],m="One thing that surprised me is how direct Americans are. In the Philippines we often say things in a softer way. It's hard to explain, but family is part of every big decision here. Although the cultures are different, I think we can keep the best of both.")
TOPICS=[T[t['id']] for t in d['TOPICS']]
J=lambda o: json.dumps(o, ensure_ascii=False)
# ---- html
L=open(DST+'/index.html',encoding='utf8').read().split('\n')
def ln(n): return n-1
def find(prefix, start=0):
    for i in range(start,len(L)):
        if L[i] is not None and L[i].startswith(prefix): return i
    raise SystemExit('nf '+prefix)
a=find('const PACKS=['); b=find('];',a)
L[a]='const PACKS='+J(packs)+';'; 
for i in range(a+1,b+1): L[i]=None
i=find('const RESCUE='); L[i]='const RESCUE='+J(RESCUE)+';'
a=find('const TOPICS=['); b=find('];',a); L[a]='const TOPICS='+J(TOPICS)+';'
for i in range(a+1,b+1): L[i]=None
a=find('const SOUNDS=['); b=find('];',a); L[a]='const SOUNDS='+J(SOUNDS)+';'
for i in range(a+1,b+1): L[i]=None
# remove later PACKS.push blocks
for start in ('/* ---------- extra decks and pictures', '/* ---------- core B1-B2 decks'):
    a=find(start); b=find('PACKS.push(',a); c=b
    depth=0
    # block ends at a line that is exactly ');'
    while L[c] is None or not L[c].rstrip().endswith(');'): c+=1
    for i in range(b,c+1): L[i]=None
for i,s in enumerate(L):
    if s and (s.startswith('PACKS.push(...[')): L[i]=None
L=[s for s in L if s is not None]
H='\n'.join(L)
def rep(old,new,count=1):
    global H
    n=H.count(old)
    assert n>=1, ('missing',old)
    if count==1: assert n==1, ('dup',old,n)
    H=H.replace(old,new)
rep("<title>English with Ben</title>","<title>English with Grant</title>")
rep("['saigon','Saigon life']","['saigon','Pinoy food']")
rep("const KEY='ewb2'","const KEY='ewg1'")
rep("/* Ben's batches for An's own words","/* Batches for Alex's own words")
rep("in english/img/ without .webp","in tagalog/img/ without .webp")
rep("p:'from Ben'","p:'from Grant'")
rep("t:'From Ben',d:'Words Ben added for you'","t:'From Grant',d:'Words Grant added for you'")
rep("['ben','For Ben']","['ben','For Grant']")
rep("""const GAMES=[['match','Match up','Nối cặp',""","""const GAMES=[['match','Match up','Pagtapatin',""")
for o,n in [("'Thẻ'","'Mga card'"),("'Xếp câu'","'Ayusin ang pangungusap'"),("'Tìm từ'","'Hanapin'"),("'Điền từ'","'Punan ang patlang'"),("'Nghe và chọn'","'Makinig at pumili'"),("'Xếp chữ'","'Baybayin'"),("'Nhanh tay'","'Bilisan'")]: rep(o,n)
rep('<div class="htag">English with Ben</div><div class="hcap"><h1>Hi An</h1>','<div class="htag">English with Grant</div><div class="hcap"><h1>Hi Alex</h1>')
rep('<div class="note"><img src="img/ben.jpg" alt=""><div><b>Ben</b><br>Do your cards, play one game, then tell me about your day tonight.</div></div>','<div class="note"><img src="img/grant.jpg" alt=""><div><b>Grant</b><br>Do a few cards, play one game, then tell me about your day. Kaya mo \'yan!</div></div>')
rep('Trò chơi · Games','Mga laro · Games')
rep('Từ của em · My words','Mga salita ko · My words')
rep('Cài đặt · Settings','Settings')
rep('<span>Vietnamese help</span>','<span>Tagalog help</span>')
rep("const PH=[[.475,.19],[.5,.2],[.46,.13],[.495,.127],[.53,.17]].map((f,n)=>['an-'+(n+1),'Your English, all in one place.',f]);",
    "const PH=[[[.45,.35],'Your English, all in one place.'],[[.5,.35],'Maligayang Pasko! One word at a time.'],[[.48,.35],'A little every day, kahit konti lang.'],[[.5,.36],'Learn a word, treat yourself to halo-halo.'],[[.5,.35],'Your English, all in one place.']].map((x,n)=>['alex-'+(n+1),x[1],x[0]]);")
rep('src="img/an-4.jpg"','src="img/alex-4.jpg"')
rep("'Use one of these words with Ben today.'","'Use one of these words with Grant today.'")
rep('Chọn bộ từ · Which words','Pumili ng mga salita · Which words')
rep('then talk about it with Ben.','then talk about it with Grant.')
rep('data-a="save">Save for Ben</button>','data-a="save">Save for Grant</button>')
rep('/* ---------- My words (Dec 2026): An adds words she meets','/* ---------- My words: Alex adds words she meets')
rep("onto Ben's list (/api/en/queue)","onto Grant's list (/api/en/queue)")
rep('Ben adds example sentences and a picture for every 5 new words (MYDONE)','Example sentences and a picture come in batches of 5 (MYDONE)')
rep('`Ben adds example sentences and a picture for every 5 new words. Waiting now:','`Example sentences and a picture get added for every 5 new words. Waiting now:')
rep("'Ben has added sentences and pictures to all your words.'","'All your words have sentences and pictures.'")
rep("Your words will show up here. Ben adds example sentences and a picture for every 5 new words.","Your words will show up here. Example sentences and a picture get added for every 5 new words.")
rep('// Vietnamese meaning straight from the phone','// Tagalog meaning straight from the phone')
rep("&langpair=en%7Cvi'","&langpair=en%7Ctl'")
rep('<label>Nghĩa tiếng Việt · Meaning</label>','<label>Kahulugan sa Tagalog · Meaning</label>')
rep('placeholder="Nghĩa tiếng Việt"','placeholder="Kahulugan sa Tagalog"')
rep("'Added. That is 5: Ben can add sentences and pictures now.'","'Added. That is 5: sentences and pictures can be added now.'")
rep("<h3>An\\'s new words</h3>","<h3>Alex\\'s new words</h3>")
rep("<h3>An's new words (${items.length})</h3>","<h3>Alex's new words (${items.length})</h3>")
rep("'Ready for a batch: ask Claude to add example sentences and pictures for An\\'s new words.'","'Ready for a batch: 5 words are waiting for example sentences and pictures.'")
rep('/* ---------- for Ben ---------- */','/* ---------- for Grant ---------- */')
rep('<h2>For Ben</h2>','<h2>For Grant</h2>')
rep('placeholder="Meaning (Vietnamese or simple English)"','placeholder="Meaning (Tagalog or simple English)"')
rep('<div class="card" id="anq"><h3>An\'s new words</h3>','<div class="card" id="anq"><h3>Alex\'s new words</h3>')
open(DST+'/index.html','w',encoding='utf8').write(H)
# functions
os.makedirs(DST+'/functions/api/en',exist_ok=True)
lk=open(R+'/functions/api/en/look.js').read()
lk=lk.replace("// GET /api/en/look?w=word  ->  { ok, w, phon, senses:[{p,def}], vi, viAlt:[] }","// GET /api/en/look?w=word  ->  { ok, w, phon, senses:[{p,def}], vi, viAlt:[] }   (vi holds the Tagalog meaning; the field name is kept from An's app)")
lk=lk.replace("// Fills in the meaning when An adds a word","// Fills in the meaning when Alex adds a word").replace("Ben adds them in batches","they are added in batches")
lk=lk.replace("const UA = 'EnglishWithBen/1.0 (vocabulary helper; bens-tieng-viet.pages.dev)'","const UA = 'EnglishWithGrant/1.0 (vocabulary helper)'")
lk=lk.replace('langpair=en%7Cvi','langpair=en%7Ctl').replace('async function vietnamese(','async function tagalog(').replace('vietnamese(w)','tagalog(w)')
assert 'en%7Ctl' in lk and 'tagalog(w)' in lk
open(DST+'/functions/api/en/look.js','w').write(lk)
q=open(R+'/functions/api/en/queue.js').read()
q=q.replace("// An's new words, waiting for Ben to add example sentences and a picture (he does them in batches of 5).","// Alex's new words, waiting for example sentences and a picture (added in batches of 5).")
q=q.replace("(shown in the For Ben tab)","(shown in the For Grant tab)").replace("(sent by the app when An adds a word)","(sent by the app when Alex adds a word)").replace("(An deleted the word)","(Alex deleted the word)").replace("in english/index.html","in tagalog/index.html")
open(DST+'/functions/api/en/queue.js','w').write(q)
print('packs',len(packs),'words',sum(len(p['w']) for p in packs))
