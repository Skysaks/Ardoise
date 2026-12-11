/* Academy: tracks, modules, lessons with figures and quizzes, a timeline of tactical innovations, a final check. */
{
const ROOT=document.getElementById('app-academy');const $=s=>ROOT.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const KEY='ardoise.academie';
const load=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'null')||{}}catch(e){return{}}};
const S=Object.assign({track:'analyst',done:{},name:'',exam:null,miss:{},drill:{n:0,ok:0,streak:0,best:0},box:{},cases:{},day:{d:'',l:0,dr:0,c:0},days:{last:'',n:0}},load());
// Daily session: one lesson, five drills, ten cards. Meeting all three keeps the streak of days alive.
const GOAL={l:1,dr:5,c:10},dayKey=(t=Date.now())=>new Date(t).toLocaleDateString('sv');
function today(){const d=dayKey();if(S.day.d!==d)S.day={d,l:0,dr:0,c:0};return S.day}
function bump(k){const t=today();t[k]++;if(t.l>=GOAL.l&&t.dr>=GOAL.dr&&t.c>=GOAL.c&&S.days.last!==t.d){S.days.n=S.days.last===dayKey(Date.now()-864e5)?S.days.n+1:1;S.days.last=t.d}save()}
const streakNow=()=>S.days.last===dayKey()||S.days.last===dayKey(Date.now()-864e5)?S.days.n:0;
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){/* stockage indisponible */}};
const LESSONS=[];ACAD.modules.forEach((m,mi)=>m.lessons.forEach((l,li)=>LESSONS.push(Object.assign({m,mi,li},l))));
const BY={};LESSONS.forEach(l=>BY[l.id]=l);
const FK={};F.forEach(f=>FK[f.k]=f);
const TR=()=>ACAD.tracks.find(t=>t.k===S.track)||ACAD.tracks[0];
const order=()=>{const t=TR(),first=t.modules.map(k=>ACAD.modules.find(m=>m.k===k)),rest=ACAD.modules.filter(m=>!t.modules.includes(m.k));return first.concat(rest)};
const doneN=()=>LESSONS.filter(l=>S.done[l.id]).length;
const nextLesson=()=>{for(const m of order())for(const l of m.lessons)if(!S.done[l.id])return l.id;return null};
// Options shuffled per question, the same way every time, so the right answer is not always in the same place.
function shuffled(q,seed){const idx=q.o.map((_,i)=>i);let h=0;for(const ch of seed)h=(h*31+ch.charCodeAt(0))|0;for(let i=idx.length-1;i>0;i--){h=(h*1103515245+12345)|0;const j=Math.abs(h)%(i+1);[idx[i],idx[j]]=[idx[j],idx[i]]}return idx}
function go(h){if(location.hash===h)window.dispatchEvent(new HashChangeEvent('hashchange'));else location.hash=h}
function tryIt(t){if(!t)return;go(t.h);setTimeout(()=>{if(t.iv&&ARDOISE.innov)ARDOISE.innov(t.iv);else if(t.scroll){const el=document.getElementById(t.scroll);if(el)el.scrollIntoView({block:'start'})}},140)}
function figure(f){if(!f||!FK[f.a]||!FK[f.b])return'';const A=FK[f.a],B=FK[f.b],r=f.mech&&f.mech.length?INNOV.build(A,f.mech):null;
 const cap=`${A.n} against ${B.n}, ${f.ph==='att'?'with the ball':'without the ball'}${r?`, with ${f.mech.map(k=>INNOV.by[k].n.toLowerCase()).join(' and ')}`:''}. White tint: your team has the numbers; blue: they do.${r?' Yellow: players who moved.':''}`;
 return `<figure class="afig">${INNOV.svg(r?r.A:A,B,f.ph,{ghost:r?A:null,label:cap})}<figcaption>${esc(cap)}</figcaption></figure>`}

/* ---------- home ---------- */
function home(){
 const t=TR(),n=doneN(),N=LESSONS.length,nx=nextLesson();
 const up=nx?BY[nx]:null,upFig=up&&(up.fig||LESSONS.find(l=>l.m===up.m&&l.fig)?.fig);
 ROOT.innerHTML=`<header class="ahero"><div class="in ahg"><div>
  <p class="kick">Ardoise Academy</p>
  <h1>Learn to read football, and what it changes on the job.</h1>
  <p class="sub">${ACAD.modules.length} modules, ${N} short lessons, each tied to a tool you can open. Pick the job you are aiming for: the path, the deliverables and the order of modules follow.</p>
  <div class="aprog"><div class="bar"><i style="width:${(n/N*100).toFixed(1)}%"></i></div><span><b>${n}</b> of ${N} lessons${S.exam&&S.exam.pass?' · final check passed':''}</span></div>
  <div class="atr" role="group" aria-label="Your track">${ACAD.tracks.map(x=>`<button type="button" data-tr="${x.k}" aria-pressed="${x.k===t.k}">${esc(x.n)}</button>`).join('')}</div>
 </div>${up?`<a class="anext" href="#academy-${up.id}"><span class="k">${n?'Up next':'Start here'} · module ${up.mi+1}</span>${upFig?figure(Object.assign({},upFig)).replace(/<figcaption>.*?<\/figcaption>/,''):''}<b>${esc(up.t)}</b><span class="mut">${esc(up.m.n)} · ${up.min} min</span></a>`:`<a class="anext" href="#academy-exam"><span class="k">All lessons done</span><b>Take the final check</b></a>`}</div></header>
 <section class="aday"><div class="in">${(()=>{const t=today(),it=[['l','lesson',nx?'#academy-'+nx:'#academy-exam'],['dr','drills','#academy-practice'],['c','cards','#academy-words']],all=it.every(([k])=>t[k]>=GOAL[k]);return `<b>Today’s session</b>${it.map(([k,l,h])=>`<a href="${h}" class="${t[k]>=GOAL[k]?'ok':''}"><i style="width:${Math.min(100,t[k]/GOAL[k]*100)}%"></i><span>${Math.min(t[k],GOAL[k])}/${GOAL[k]} ${l}</span></a>`).join('')}<em>${all?'Done for today. ':''}${streakNow()?`${streakNow()}-day streak`:'Complete all three to start a streak'}</em>`})()}</div></section>
 <section class="band"><div class="in">
  <div class="atrk"><div><span class="k">${esc(t.n)}</span><h2>${esc(t.job)}</h2><p class="mut">${esc(t.who)}</p>
   <button class="btn pri" type="button" id="ac-go">${nx?(n?'Continue: ':'Start: ')+esc(BY[nx].t):'Take the final check'}</button></div>
   <div><h3>What you deliver</h3><ul>${t.deliver.map(d=>`<li>${esc(d)}</li>`).join('')}</ul><h3>Getting there</h3><p>${esc(t.path)}</p></div></div>
 </div></section>
 <section class="band" style="background:var(--card)"><div class="in">
  <h2>Modules, in the order that suits a${/^[aeiou]/i.test(t.n)?'n':''} ${esc(t.n.toLowerCase())}</h2>
  <div class="amods">${order().map((m,i)=>{const d=m.lessons.filter(l=>S.done[l.id]).length,core=t.modules.includes(m.k);return `<article class="amod${d===m.lessons.length?' full':''}"><div class="mh"><span class="num">${String(ACAD.modules.indexOf(m)+1).padStart(2,'0')}</span>${core?'<span class="core">Core</span>':''}<span class="cnt">${d}/${m.lessons.length}</span></div><h3>${esc(m.n)}</h3><p>${esc(m.d)}</p><ol>${m.lessons.map(l=>`<li><a href="#academy-${l.id}"${S.done[l.id]?' class="ok"':''}><span>${esc(l.t)}</span><em>${l.min} min</em></a></li>`).join('')}</ol></article>`}).join('')}</div>
 </div></section>
 <section class="band"><div class="in">
  <h2>Learn by doing</h2>
  <p class="lede">Reading is the start. These three spaces make the knowledge stick: endless drills generated by the zone model, decisions to take as analyst, coach or manager, and cards that come back until you know them.</p>
  <div class="ado">
   <a class="adoc" href="#academy-practice"><span class="k">Practice</span><b>Pitch drills</b><p>Find the free zone, spot the danger, pick the counter-system, predict what an innovation changes. New questions every time.</p><em>${S.drill.n?`${S.drill.ok}/${S.drill.n} right · best streak ${S.drill.best}`:'Start a streak'}</em></a>
   <a class="adoc" href="#academy-cases"><span class="k">Decide</span><b>${ACAD.cases.length} match situations</b><p>Half-time at 0–1, a low block to break, a signing to judge: choose, then see why each option works or not.</p><em>${Object.keys(S.cases).length}/${ACAD.cases.length} decided</em></a>
   <a class="adoc" href="#academy-words"><span class="k">Remember</span><b>${ACAD.glossary.length} key terms</b><p>Flash cards with spaced repetition: the ones you miss come back first, the ones you know move on.</p><em>${ACAD.glossary.filter(g=>(S.box[g.t]||0)>=4).length}/${ACAD.glossary.length} mastered</em></a>
  </div>
  ${Object.keys(S.miss).length?`<p class="amiss">You have <b>${Object.keys(S.miss).length}</b> question${Object.keys(S.miss).length>1?'s':''} to review. <a href="#academy-review">Review them now →</a></p>`:''}
 </div></section>
 <section class="band"><div class="in">
  <h2>A century of tactical innovation</h2>
  <p class="lede">Each step changed what coaches ask of players, and what clubs recruit. Open any of them on the board or in the Innovation lab.</p>
  <div class="atl">${ACAD.timeline.map((e,i)=>`<article><span class="y">${esc(e.y)}</span><h3>${esc(e.t)}</h3><p>${esc(e.w)}</p><p class="c"><b>Consequence:</b> ${esc(e.c)}</p><button type="button" class="btn" data-tl="${i}">See it</button></article>`).join('')}</div>
 </div></section>
 <section class="band" style="background:var(--card)"><div class="in aex">
  <div><h2>Final check</h2><p class="lede">Fifteen questions drawn from every module. Score 80% or more to unlock a completion record you can download. ${S.exam?`Best score so far: <b>${S.exam.best}/15</b>.`:''}</p></div>
  <a class="btn pri" href="#academy-exam">Take the final check</a>
 </div></section>`;
}

/* ---------- lesson ---------- */
function lesson(id){
 const l=BY[id];if(!l)return home();
 const i=LESSONS.indexOf(l),pv=LESSONS[i-1],nx=LESSONS[i+1],t=TR();
 const jobs=[t.k].concat(['analyst','coach','manager'].filter(k=>k!==t.k));
 ROOT.innerHTML=`<article class="alesson"><div class="in">
  <nav class="crumb"><a href="#academy">Academy</a><span>›</span><span>Module ${l.mi+1} · ${esc(l.m.n)}</span></nav>
  <h1>${esc(l.t)}</h1><p class="meta">${l.min} min · lesson ${l.li+1} of ${l.m.lessons.length}${S.done[id]?' · <b class="okc">completed</b>':''}</p>
  <div class="agrid"><div class="atext">${l.body.map(p=>`<p>${esc(p)}</p>`).join('')}
   <aside class="akey"><b>Remember</b><ul>${l.key.map(k=>`<li>${esc(k)}</li>`).join('')}</ul></aside></div>
   <div>${figure(l.fig)}${l.try?`<button class="btn pri atry" type="button" id="ac-try">${esc(l.try.l)} →</button>`:''}</div></div>
  <h2>On the job</h2>
  <div class="ajobs">${jobs.map(k=>`<div class="${k===t.k?'me':''}"><span class="k">${esc(ACAD.tracks.find(x=>x.k===k).n)}</span><p>${esc(l.job[k])}</p></div>`).join('')}</div>
  <h2>Check yourself</h2>
  <div class="aquiz" id="aq">${l.quiz.map((q,qi)=>{const ord=shuffled(q,id+qi);return `<div class="aqq" data-q="${qi}"><p class="q">${esc(q.q)}</p><div class="opts">${ord.map(oi=>`<button type="button" data-o="${oi}">${esc(q.o[oi])}</button>`).join('')}</div><p class="ex" hidden></p></div>`}).join('')}</div>
  <p class="adone" id="adone" ${S.done[id]?'':'hidden'}>Lesson complete.</p>
  <nav class="apn">${pv?`<a class="btn" href="#academy-${pv.id}">← ${esc(pv.t)}</a>`:'<span></span>'}${nx?`<a class="btn pri" href="#academy-${nx.id}">${esc(nx.t)} →</a>`:'<a class="btn pri" href="#academy-exam">Final check →</a>'}</nav>
 </div></article>`;
 const got=new Set();
 $('#aq').addEventListener('click',e=>{const b=e.target.closest('button[data-o]');if(!b)return;const box=b.closest('.aqq'),qi=+box.dataset.q,q=l.quiz[qi],ok=+b.dataset.o===q.a;
  box.querySelectorAll('button').forEach(x=>{x.classList.remove('no');if(+x.dataset.o===q.a&&ok)x.classList.add('yes')});if(!ok){b.classList.add('no');const qid=id+':'+qi;S.miss[qid]=(S.miss[qid]||0)+1;save()}
  const ex=box.querySelector('.ex');ex.hidden=false;ex.className='ex '+(ok?'good':'bad');ex.textContent=(ok?'Right. ':'Not quite. ')+(ok?q.e:'Try another answer.');
  if(ok){got.add(qi);box.querySelectorAll('button').forEach(x=>x.disabled=true)}
  if(got.size===l.quiz.length&&!S.done[id]){S.done[id]=Date.now();bump('l');$('#adone').hidden=false}});
 const tb=$('#ac-try');if(tb)tb.addEventListener('click',()=>tryIt(l.try));
 scrollTo(0,0);
}

/* ---------- final check ---------- */
let EX=null;
function exam(){
 const pool=[];LESSONS.forEach(l=>l.quiz.forEach((q,qi)=>pool.push({l,q,qi})));
 for(let i=pool.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}
 EX={items:pool.slice(0,15),ans:{}};
 ROOT.innerHTML=`<article class="alesson"><div class="in">
  <nav class="crumb"><a href="#academy">Academy</a><span>›</span><span>Final check</span></nav>
  <h1>Final check</h1><p class="meta">15 questions from all modules · 80% to pass · answers revealed at the end</p>
  <div class="aquiz exam" id="ax">${EX.items.map((it,n)=>{const ord=shuffled(it.q,it.l.id+it.qi+'x');return `<div class="aqq" data-n="${n}"><p class="q"><span class="num">${n+1}</span>${esc(it.q.q)} <em class="mut">· ${esc(it.l.m.n)}</em></p><div class="opts">${ord.map(oi=>`<button type="button" data-o="${oi}" aria-pressed="false">${esc(it.q.o[oi])}</button>`).join('')}</div><p class="ex" hidden></p></div>`}).join('')}</div>
  <div class="acts"><button class="btn pri" type="button" id="ax-go">See my score</button><span class="mut" id="ax-n">0 of 15 answered</span></div>
  <div id="ax-res"></div>
 </div></article>`;
 $('#ax').addEventListener('click',e=>{const b=e.target.closest('button[data-o]');if(!b||EX.done)return;const box=b.closest('.aqq'),n=+box.dataset.n;EX.ans[n]=+b.dataset.o;box.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));$('#ax-n').textContent=`${Object.keys(EX.ans).length} of 15 answered`});
 $('#ax-go').addEventListener('click',()=>{if(EX.done)return;EX.done=true;let sc=0;
  ROOT.querySelectorAll('#ax .aqq').forEach(box=>{const n=+box.dataset.n,it=EX.items[n],a=EX.ans[n],ok=a===it.q.a;if(ok)sc++;box.querySelectorAll('button').forEach(x=>{x.disabled=true;if(+x.dataset.o===it.q.a)x.classList.add('yes');else if(+x.dataset.o===a)x.classList.add('no')});const ex=box.querySelector('.ex');ex.hidden=false;ex.className='ex '+(ok?'good':'bad');ex.innerHTML=`${ok?'Right.':'The answer: '+esc(it.q.o[it.q.a])+'.'} ${esc(it.q.e)} <a href="#academy-${it.l.id}">Review the lesson</a>`});
  ROOT.querySelectorAll('#ax .aqq').forEach(box=>{const it=EX.items[+box.dataset.n];if(EX.ans[+box.dataset.n]!==it.q.a){const qid=it.l.id+':'+it.qi;S.miss[qid]=(S.miss[qid]||0)+1}});
  const pass=sc>=12;S.exam={best:Math.max(sc,(S.exam&&S.exam.best)||0),pass:!!(pass||(S.exam&&S.exam.pass)),date:pass?new Date().toISOString().slice(0,10):(S.exam&&S.exam.date)||''};save();
  $('#ax-res').innerHTML=`<div class="ares ${pass?'pass':''}"><b>${sc}/15</b><p>${pass?'Passed. Put your name on your completion record.':'Below 80%. The explanations above link to the lessons to review; the next attempt draws new questions.'}</p>${pass?`<div class="cert"><label for="ac-name">Name on the record</label><input id="ac-name" maxlength="40" value="${esc(S.name)}" placeholder="Your name"><button class="btn pri" type="button" id="ac-cert">Download the record (PNG)</button></div>`:`<a class="btn" href="#academy-exam" id="ax-again">Try again</a>`}</div>`;
  if(pass){$('#ac-name').addEventListener('input',e=>{S.name=e.target.value;save()});$('#ac-cert').addEventListener('click',()=>cert(sc))}
  $('#ax-res').scrollIntoView({behavior:'smooth',block:'center'});
  if(!pass){const a=$('#ax-again');a.addEventListener('click',e=>{e.preventDefault();exam()})}});
 scrollTo(0,0);
}
let dl=null;ARDOISE.host('downloads').then(n=>{dl=n});
function cert(sc){
 const W=1600,H=1000,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),t=TR(),FD=getComputedStyle(document.documentElement).getPropertyValue('--f-display').trim(),FT=getComputedStyle(document.documentElement).getPropertyValue('--f-text').trim();
 x.fillStyle='#07110c';x.fillRect(0,0,W,H);x.strokeStyle='rgba(60,207,128,.5)';x.lineWidth=3;x.strokeRect(50,50,W-100,H-100);
 x.strokeStyle='rgba(255,255,255,.08)';x.lineWidth=4;x.beginPath();x.arc(W-60,H-60,420,0,7);x.stroke();x.beginPath();x.arc(W-60,H-60,160,0,7);x.stroke();
 x.fillStyle='#3ccf80';x.font=`600 30px ${FT}`;x.fillText('ARDOISE ACADEMY',120,170);
 x.fillStyle='#fff';x.font=`700 96px ${FD}`;x.fillText('COMPLETION RECORD',120,290);
 x.fillStyle='rgba(255,255,255,.75)';x.font=`400 34px ${FT}`;x.fillText('Football analysis: reading the game and what it changes on the job',120,360);
 const nm=(S.name||'').trim()||'—';let sz=120;do{x.font=`700 ${sz}px ${FD}`;sz-=4}while(x.measureText(nm.toUpperCase()).width>W-240&&sz>40);x.fillStyle='#fff';x.fillText(nm.toUpperCase(),120,540);
 x.fillStyle='rgba(255,255,255,.8)';x.font=`400 32px ${FT}`;
 x.fillText(`${LESSONS.filter(l=>S.done[l.id]).length} of ${LESSONS.length} lessons completed · final check ${sc}/15 · track: ${t.n}`,120,620);
 x.fillText(`Date: ${new Date().toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'})}`,120,670);
 x.fillStyle='rgba(255,255,255,.5)';x.font=`400 24px ${FT}`;x.fillText('Self-assessed learning record from the Ardoise app. It is not a coaching licence or an accredited qualification.',120,880);
 c.toBlob(async b=>{const name=`ardoise-academy-${(nm.replace(/[^\w]+/g,'-')||'record').toLowerCase()}.png`;if(dl){try{await dl.save({filename:name,data:b});return}catch(e){/* repli */}}const a=document.createElement('a'),u=URL.createObjectURL(b);a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000)},'image/png');
}

/* ---------- practice: drills generated by the zone model ---------- */
const MODS=F.filter(f=>!OLD_SYS.includes(f.k)),pick=a=>a[Math.floor(Math.random()*a.length)];
let EM=null;
function edgeOf(a,b){if(!EM){const M={},RA={};F.forEach(A=>{M[A.k]={};F.forEach(B=>{M[A.k][B.k]=E.T(A,B)})});F.forEach(A=>{RA[A.k]=MODS.reduce((s,B)=>s+M[A.k][B.k],0)/MODS.length});let MX=0;F.forEach(A=>F.forEach(B=>{MX=Math.max(MX,Math.abs(M[A.k][B.k]-RA[A.k]+RA[B.k]))}));EM={M,RA,MX}}return Math.round((EM.M[a][b]-EM.RA[a]+EM.RA[b])/EM.MX*100)}
function zoneSVG(a,reveal,picked,good){
 const X=x=>(x*1.05).toFixed(1),Y=y=>(y*.68).toFixed(1);let s='<svg viewBox="-2 -2 109 72" class="dpitch" role="img" aria-label="Pitch divided into 15 zones"><rect x="-2" y="-2" width="109" height="72" rx="3" fill="#1b6e41"/>';
 a.z.forEach((z,n)=>{const d=z.u-z.t,cls=['dz'];if(reveal&&good.includes(n))cls.push('good');if(reveal&&picked===n&&!good.includes(n))cls.push('bad');const fill=reveal?(d>0?`rgba(255,255,255,${Math.min(.45,d*.15)})`:d<0?`rgba(70,110,240,${Math.min(.6,-d*.2)})`:'transparent'):'transparent';
  s+=`<rect class="${cls.join(' ')}" data-z="${n}" x="${X(E.ZX[z.i])}" y="${Y(E.ZY[z.j])}" width="${((E.ZX[z.i+1]-E.ZX[z.i])*1.05).toFixed(1)}" height="${((E.ZY[z.j+1]-E.ZY[z.j])*.68).toFixed(1)}" fill="${fill}"/>`;
  if(reveal)s+=`<text x="${X((E.ZX[z.i]+E.ZX[z.i+1])/2)}" y="${(+Y((E.ZY[z.j]+E.ZY[z.j+1])/2)+1.3).toFixed(1)}" text-anchor="middle" font-size="3.6" font-weight="700" fill="#fff" stroke="rgba(0,0,0,.5)" stroke-width=".6" paint-order="stroke" font-family="IBM Plex Mono,monospace" pointer-events="none">${z.u}v${z.t}</text>`});
 s+='<g fill="none" stroke="rgba(255,255,255,.7)" stroke-width=".45" pointer-events="none"><rect x="0" y="0" width="105" height="68"/><line x1="52.5" y1="0" x2="52.5" y2="68"/><circle cx="52.5" cy="34" r="9.15"/><rect x="0" y="13.84" width="16.5" height="40.32"/><rect x="88.5" y="13.84" width="16.5" height="40.32"/></g><g pointer-events="none">';
 a.th.forEach(p=>{s+=`<circle cx="${X(p.x)}" cy="${Y(p.y)}" r="2.1" fill="#2a52c9" stroke="#fff" stroke-width=".4"/>`});
 a.us.forEach(p=>{if(p.deep&&p.role==='GK'){s+=`<circle cx="${X(p.x)}" cy="${Y(p.y)}" r="2.1" fill="#fff" stroke="#0d4a2e" stroke-width=".4"/>`;return}s+=`<circle cx="${X(p.x)}" cy="${Y(p.y)}" r="2.3" fill="#fff" stroke="#0d4a2e" stroke-width=".4"/><text x="${X(p.x)}" y="${(Y(p.y)-3).toFixed(1)}" text-anchor="middle" font-size="2.5" font-weight="700" fill="#fff" stroke="rgba(0,0,0,.45)" stroke-width=".5" paint-order="stroke" font-family="IBM Plex Mono,monospace">${p.role}</text>`});
 return s+'</g></svg>'}
function makeDrill(){
 for(let tries=0;tries<40;tries++){
  const kind=pick(['free','free','danger','counter','innov']),A=pick(MODS),B=pick(MODS);
  if(kind==='free'||kind==='danger'){const ph=kind==='free'?'att':'def',a=E.analyse(A,B,ph),d=a.z.map(z=>kind==='free'?z.u-z.t:z.t-z.u),mx=Math.max(...d);if(mx<1)continue;const good=d.map((v,n)=>v===mx?n:-1).filter(n=>n>=0);if(good.length>3)continue;
   return{kind,A,B,ph,a,good,q:kind==='free'?`Your ${A.n} has the ball against their ${B.n}. Tap the zone where you have the biggest numerical advantage.`:`They have the ball: your ${A.n} defends against their ${B.n}. Tap the zone where they outnumber you most.`,
    e:`Counts show your players v theirs who can reach each zone first (${kind==='free'?'white':'blue'} = advantage). The biggest margin is ${mx}. ${kind==='free'?'That is where the free man is most likely: build towards it.':'That is the zone to protect: shift a player or press its supply.'}`}}
  if(kind==='counter'){const c=[];while(c.length<3){const x=pick(MODS);if(x!==B&&!c.includes(x))c.push(x)}const sc=c.map(x=>edgeOf(x.k,B.k)),mx=Math.max(...sc);if(sc.filter(v=>v===mx).length>1||mx-Math.min(...sc)<12)continue;
   return{kind,B,c,sc,ans:sc.indexOf(mx),q:`Their team plays a ${B.n}. Which of these systems gives you the best structural edge?`,e:`Edges from the zone model: ${c.map((x,i)=>`${x.n} ${sc[i]>0?'+':''}${sc[i]}`).join(', ')}. Structure is a starting point: players and roles still decide.`}}
  if(kind==='innov'){const m=pick(INNOV.list),As=MODS.filter(f=>!INNOV.applicable(f,m.k));if(!As.length)continue;const A2=pick(As),r=INNOV.build(A2,[m.k]),m0=INNOV.metrics(A2,B,m.ph),m1=INNOV.metrics(r.A,B,m.ph),idx=m0.map((x,i)=>i).filter(i=>m0[i].k!=='score');const i=pick(idx),v0=m0[i].v[0],v1=m1[i].v[0],ans=v1>v0?0:v1===v0?1:2;
   return{kind,m,A:A2,B,ans,q:`In a ${A2.n} against a ${B.n}, you switch on “${m.n}”. What happens to “${m0[i].l}”${m0[i].fmt==='vs'?' (your players)':''}?`,opts:['It goes up','It stays the same','It goes down'],e:`${m0[i].l}: ${m0[i].fmt==='vs'?m0[i].v.join(' v ')+' → '+m1[i].v.join(' v '):v0+' → '+v1}. ${m.gain} The price: ${m.cost.charAt(0).toLowerCase()+m.cost.slice(1)}`}}
 }
 return null}
let DR=null;
function practice(){
 DR=makeDrill();const d=S.drill;
 ROOT.innerHTML=`<article class="alesson"><div class="in">
  <nav class="crumb"><a href="#academy">Academy</a><span>›</span><span>Practice</span></nav>
  <h1>Pitch drills</h1><p class="meta">Generated by the zone model: a new situation every time · <b>${d.ok}/${d.n}</b> right · streak <b>${d.streak}</b> · best <b>${d.best}</b></p>
  <div class="drill"><p class="q">${esc(DR.q)}</p><div id="dr-body"></div><p class="ex" id="dr-ex" hidden></p>
  <div class="acts"><button class="btn pri" type="button" id="dr-next" hidden>Next situation →</button>${DR.A&&DR.B?`<a class="btn" id="dr-board" href="#coach-${DR.A.k}-${DR.B.k}" hidden>Open on the board</a>`:''}</div></div>
  ${Object.keys(S.miss).length?`<p class="amiss">Also: <a href="#academy-review">review the ${Object.keys(S.miss).length} question${Object.keys(S.miss).length>1?'s':''} you missed →</a></p>`:''}
 </div></article>`;
 const body=$('#dr-body'),done=(ok,txt)=>{bump('dr');d.n++;if(ok){d.ok++;d.streak++;d.best=Math.max(d.best,d.streak)}else d.streak=0;save();const ex=$('#dr-ex');ex.hidden=false;ex.className='ex '+(ok?'good':'bad');ex.textContent=(ok?'Right. ':'Not this time. ')+txt;$('#dr-next').hidden=false;const bb=$('#dr-board');if(bb)bb.hidden=false;ROOT.querySelector('.meta').innerHTML=`Generated by the zone model: a new situation every time · <b>${d.ok}/${d.n}</b> right · streak <b>${d.streak}</b> · best <b>${d.best}</b>`};
 if(DR.kind==='free'||DR.kind==='danger'){body.innerHTML=zoneSVG(DR.a,false);body.querySelector('svg').addEventListener('click',e=>{const r=e.target.closest('[data-z]');if(!r||DR.done)return;DR.done=true;const z=+r.dataset.z;body.innerHTML=zoneSVG(DR.a,true,z,DR.good);done(DR.good.includes(z),DR.e)})}
 else{const opts=DR.kind==='counter'?DR.c.map(x=>x.n):DR.opts;body.innerHTML=`<div class="opts">${opts.map((o,i)=>`<button type="button" data-i="${i}">${esc(o)}</button>`).join('')}</div>`;
  body.addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(!b||DR.done)return;DR.done=true;const ok=+b.dataset.i===DR.ans;body.querySelectorAll('button').forEach(x=>{x.disabled=true;if(+x.dataset.i===DR.ans)x.classList.add('yes')});if(!ok)b.classList.add('no');done(ok,DR.e)})}
 $('#dr-next').addEventListener('click',practice);
 scrollTo(0,0);
}

/* ---------- review of missed questions ---------- */
function review(){
 const items=Object.keys(S.miss).map(k=>{const [lid,qi]=k.split(':');return BY[lid]&&BY[lid].quiz[+qi]?{k,l:BY[lid],qi:+qi,q:BY[lid].quiz[+qi]}:null}).filter(Boolean).sort((a,b)=>S.miss[b.k]-S.miss[a.k]);
 ROOT.innerHTML=`<article class="alesson"><div class="in">
  <nav class="crumb"><a href="#academy">Academy</a><span>›</span><span>Review</span></nav>
  <h1>Questions to review</h1><p class="meta">${items.length?'Answer correctly and the question leaves the list. The most missed come first.':'Nothing to review: every question you met was answered correctly.'}</p>
  <div class="aquiz" id="rv">${items.map((it,n)=>{const ord=shuffled(it.q,it.k+'r');return `<div class="aqq" data-n="${n}"><p class="q">${esc(it.q.q)} <em class="mut">· ${esc(it.l.t)}</em></p><div class="opts">${ord.map(oi=>`<button type="button" data-o="${oi}">${esc(it.q.o[oi])}</button>`).join('')}</div><p class="ex" hidden></p></div>`}).join('')}</div>
  <nav class="apn"><a class="btn" href="#academy">← Academy</a><a class="btn pri" href="#academy-practice">Pitch drills →</a></nav>
 </div></article>`;
 $('#rv').addEventListener('click',e=>{const b=e.target.closest('button[data-o]');if(!b)return;const box=b.closest('.aqq'),it=items[+box.dataset.n],ok=+b.dataset.o===it.q.a,ex=box.querySelector('.ex');
  ex.hidden=false;ex.className='ex '+(ok?'good':'bad');ex.innerHTML=ok?`Right. ${esc(it.q.e)}`:`Not quite. <a href="#academy-${it.l.id}">Reread “${esc(it.l.t)}”</a>`;
  if(ok){b.classList.add('yes');box.querySelectorAll('button').forEach(x=>x.disabled=true);delete S.miss[it.k];save()}else{b.classList.add('no');S.miss[it.k]++;save()}});
 scrollTo(0,0);
}

/* ---------- decision cases ---------- */
function cases(){
 const lab=['Weak','Partly right','Best'],cls=['bad','mid','good'];
 ROOT.innerHTML=`<article class="alesson"><div class="in">
  <nav class="crumb"><a href="#academy">Academy</a><span>›</span><span>Decide</span></nav>
  <h1>Match situations</h1><p class="meta">You are the analyst, the coach or the manager. Choose, then read why each option works or does not. There is often more than one defensible answer: the point is the reasoning.</p>
  <div class="acases">${ACAD.cases.map(c=>{const tr=ACAD.tracks.find(t=>t.k===c.role),ch=S.cases[c.id];return `<article class="acase" id="case-${c.id}"><div class="ch"><span class="k">${esc(tr.n)}</span>${ch!=null?`<span class="mut">decided</span>`:''}</div><h2>${esc(c.t)}</h2>
   <div class="cg"><div><p>${esc(c.s)}</p><p class="q">${esc(c.q)}</p><div class="opts" data-c="${c.id}">${c.o.map((o,i)=>`<button type="button" data-i="${i}">${esc(o.t)}</button>`).join('')}</div><div class="cres" hidden></div></div>${c.fig?figure(c.fig):''}</div></article>`}).join('')}</div>
 </div></article>`;
 ROOT.querySelectorAll('.acase .opts').forEach(box=>box.addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(!b)return;const c=ACAD.cases.find(x=>x.id===box.dataset.c),i=+b.dataset.i;S.cases[c.id]=i;save();
  box.querySelectorAll('button').forEach(x=>{const v=c.o[+x.dataset.i].v;x.disabled=true;if(v===2)x.classList.add('yes');else if(x===b)x.classList.add(v===0?'no':'mid')});
  const r=box.parentElement.querySelector('.cres');r.hidden=false;
  r.innerHTML=c.o.map((o,j)=>`<div class="cr ${cls[o.v]}${j===i?' mine':''}"><b>${lab[o.v]}${j===i?' · your choice':''}</b><p>${esc(o.e)}</p></div>`).join('')+`<div class="acts">${c.iv?`<button class="btn pri" type="button" data-iv="${c.iv}">See it in the Innovation lab</button>`:''}${c.learn&&BY[c.learn]?`<a class="btn" href="#academy-${c.learn}">Lesson: ${esc(BY[c.learn].t)}</a>`:''}</div>`;
  const ivb=r.querySelector('[data-iv]');if(ivb)ivb.addEventListener('click',()=>tryIt({h:'#coach',iv:c.iv}))}));
 scrollTo(0,0);
}

/* ---------- vocabulary: spaced-repetition cards (Leitner boxes) ---------- */
function words(){
 const G=ACAD.glossary,box=t=>S.box[t]||0;
 const next=()=>{const min=Math.min(...G.map(g=>box(g.t)));const pool=G.filter(g=>box(g.t)===min);return pick(pool)};
 let card=next(),shown=false;
 const draw=()=>{const m=G.filter(g=>box(g.t)>=4).length,counts=[0,1,2,3,4,5].map(b=>G.filter(g=>Math.min(5,box(g.t))===b).length);
  ROOT.innerHTML=`<article class="alesson"><div class="in">
   <nav class="crumb"><a href="#academy">Academy</a><span>›</span><span>Remember</span></nav>
   <h1>Key terms</h1><p class="meta"><b>${m}</b> of ${G.length} mastered · a card you know moves up a box and comes back later; a card you miss returns to box 1</p>
   <div class="boxes" aria-label="Cards per box">${counts.map((n,b)=>`<div><i style="height:${Math.max(4,n/G.length*100)}%"></i><span>${b===0?'New':'Box '+b}</span><b>${n}</b></div>`).join('')}</div>
   <div class="fcard${shown?' flip':''}" id="fc" tabindex="0" role="button" aria-label="Show the definition"><span class="k">${box(card.t)?'Box '+box(card.t):'New'}</span><b>${esc(card.t)}</b>${shown?`<p>${esc(card.d)}</p>`:'<p class="mut">Say the definition to yourself, then reveal it.</p>'}</div>
   <div class="acts">${shown?`<button class="btn" type="button" id="fc-no">Again</button><button class="btn pri" type="button" id="fc-yes">I knew it</button>`:`<button class="btn pri" type="button" id="fc-show">Show the definition</button>`}</div>
   <details class="gl"><summary>All ${G.length} terms</summary><dl>${G.map(g=>`<div><dt>${esc(g.t)}</dt><dd>${esc(g.d)}</dd></div>`).join('')}</dl></details>
  </div></article>`;
  const sh=()=>{shown=true;draw()};const s1=$('#fc-show');if(s1)s1.addEventListener('click',sh);$('#fc').addEventListener('click',()=>{if(!shown)sh()});
  const y=$('#fc-yes'),n=$('#fc-no');
  if(y)y.addEventListener('click',()=>{S.box[card.t]=Math.min(5,box(card.t)+1);bump('c');card=next();shown=false;draw()});
  if(n)n.addEventListener('click',()=>{S.box[card.t]=1;bump('c');card=next();shown=false;draw()})};
 draw();scrollTo(0,0);
}

/* ---------- events and routing ---------- */
ROOT.addEventListener('click',e=>{
 const tr=e.target.closest('[data-tr]');if(tr){S.track=tr.dataset.tr;save();home();return}
 const tl=e.target.closest('[data-tl]');if(tl){const ev=ACAD.timeline[+tl.dataset.tl];tryIt(ev.iv?{h:'#coach',iv:ev.iv}:{h:ev.h});return}
 if(e.target.closest('#ac-go')){const nx=nextLesson();go(nx?'#academy-'+nx:'#academy-exam')}
});
function show(){const p=ARDOISE.param('academy'),V={exam,practice,review,cases,words};if(V[p])V[p]();else if(BY[p])lesson(p);else home()}
addEventListener('ardoise:route',e=>{if(e.detail.app==='academy')show()});
if(!ROOT.hidden)show();else home();
ARDOISE.academy={lessons:LESSONS.map(l=>({id:l.id,t:l.t,m:l.m.n}))};
}
