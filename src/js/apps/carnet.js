/* Match notebook: tag a match live (or on video), see the picture build up, get a structured report,
   suggestions tied to the Innovation lab and the Academy, and a shareable card. */
{
const ROOT=document.getElementById('app-notes');const $=s=>ROOT.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const KEY='ardoise.carnet',tr=ARDOISE.tr,FR=ARDOISE.lang==='fr';
const DB=(()=>{try{return JSON.parse(localStorage.getItem(KEY)||'null')||{matches:[],cur:null}}catch(e){return{matches:[],cur:null}}})();
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(DB))}catch(e){/* stockage indisponible */}};
const FK={};F.forEach(f=>FK[f.k]=f);
const MECH=FR?{cutback:'Centre en retrait',cross:'Centre',through:'Passe en profondeur',combo:'Combinaison',counter:'Contre-attaque',setpiece:'Coup de pied arrêté',solo:'Action individuelle'}:{cutback:'Cut-back',cross:'Cross',through:'Through ball',combo:'Combination',counter:'Counter-attack',setpiece:'Set piece',solo:'Individual action'};
const THIRD=FR?['propre tiers','tiers médian','dernier tiers']:['own third','middle third','final third'];
const TFR={'Shots (in box)':'Tirs (dans la surface)','Chances':'Occasions','Regains: own / mid / final':'Récupérations : propre / médian / dernier','Corners':'Corners','Press won / played through':'Pressing gagnant / contourné'};
const cur=()=>DB.matches.find(m=>m.id===DB.cur)||null;
const name=(m,s)=>s==='us'?m.us:m.th;
let tick=0,view='live';

/* ---------- clock ---------- */
const now=()=>Date.now();
function elapsed(m){return m.clock.run?m.clock.acc+(now()-m.clock.since):m.clock.acc}
function minute(m){return Math.floor(elapsed(m)/60000)+(m.clock.half===2?45:0)+1}
function fmt(m){const e=elapsed(m)/1000,base=m.clock.half===2?45*60:0,t=base+e;return `${String(Math.floor(t/60)).padStart(2,'0')}:${String(Math.floor(t%60)).padStart(2,'0')}`}
function toggle(m){if(m.clock.run){m.clock.acc+=now()-m.clock.since;m.clock.run=false}else{m.clock.since=now();m.clock.run=true}save();live()}

/* ---------- tags ---------- */
function tag(s,k,d,z){const m=cur();if(!m)return;m.tags.push({h:m.clock.half,min:minute(m),s,k,d:d||'',z:z==null?null:z});save();live();flash(s,k,d,z)}
function flash(s,k,d,z){const m=cur(),el=$('#nb-flash');if(!el)return;el.textContent=`${minute(m)}′ ${name(m,s)} : ${label({k,d,z})}`;el.classList.remove('on');void el.offsetWidth;el.classList.add('on')}
function label(t){return t.k==='goal'?tr('Goal','But'):t.k==='shot'?(t.d==='box'?tr('Shot in the box','Tir dans la surface'):tr('Shot from distance','Tir de loin')):t.k==='chance'?`${tr('Chance','Occasion')} (${MECH[t.d]||t.d})`:t.k==='regain'?`${tr('Regain in','Récupération dans le')} ${THIRD[t.z]}`:t.k==='corner'?'Corner':t.k==='fk'?tr('Free kick in range','Coup franc bien placé'):t.k==='press'?(t.d==='won'?tr('Press won the ball','Pressing gagnant'):tr('Press played through','Pressing contourné')):t.k==='note'?(t.o==='int'?tr('Interpretation: ','Interprétation : '):tr('Observation: ','Observation : '))+t.d:t.k}

/* ---------- figures ---------- */
function stats(m,h){const T=m.tags.filter(t=>!h||t.h===h),c=(s,f)=>T.filter(t=>t.s===s&&f(t)).length,o={};
 ['us','th'].forEach(s=>{o[s]={goals:c(s,t=>t.k==='goal'),shots:c(s,t=>t.k==='shot'||t.k==='goal'),box:c(s,t=>(t.k==='shot'&&t.d==='box')||t.k==='goal'),chances:c(s,t=>t.k==='chance'),mech:Object.fromEntries(Object.keys(MECH).map(k=>[k,c(s,t=>t.k==='chance'&&t.d===k)])),reg:[0,1,2].map(z=>c(s,t=>t.k==='regain'&&t.z===z)),corners:c(s,t=>t.k==='corner'),fk:c(s,t=>t.k==='fk'),pwon:c(s,t=>t.k==='press'&&t.d==='won'),pbroken:c(s,t=>t.k==='press'&&t.d==='broken')}});
 return o}
// Rules of thumb that turn counts into questions for the staff, each tied to a tool or a lesson.
function advice(m){const S=stats(m),u=S.us,t=S.th,A=[],reg=x=>x.reg[0]+x.reg[1]+x.reg[2],p=(n,w)=>n>1?w+'s':w;
 if(t.reg[2]>=4&&t.reg[2]>=reg(t)*.4)A.push({w:3,txt:tr(`${m.th} won the ball ${t.reg[2]} times in your build-up third. Add a free man in build-up (pivot between the centre-backs, goalkeeper as an extra player) or go longer to break their press.`,`${m.th} a récupéré le ballon ${t.reg[2]} fois dans ton tiers de relance. Ajoute un joueur libre à la relance (sentinelle entre les centraux, gardien en joueur de plus) ou joue plus long pour casser leur pressing.`),iv:'salida',l:'buildup'});
 if(t.mech.counter>=2)A.push({w:3,txt:tr(`${t.mech.counter} of their chances came on the counter. Check your rest defence: how many players stay behind the ball when you attack?`,`${t.mech.counter} de leurs occasions sont venues en contre. Vérifie ta structure de sécurité : combien de joueurs restent derrière le ballon quand tu attaques ?`),iv:'rest',l:'restdef'});
 if(t.mech.cross>=3)A.push({w:2,txt:tr(`${t.mech.cross} of their chances came from crosses. Review box defending and who blocks the crosser.`,`${t.mech.cross} de leurs occasions sont venues de centres. Revois la défense de la surface et qui bloque le centreur.`),l:'box'});
 if(u.shots>=6&&u.box<u.shots/2)A.push({w:2,txt:tr(`Only ${u.box} of your ${u.shots} shots came from inside the box. Look for higher-quality chances: runners into the half-spaces for cut-backs.`,`Seulement ${u.box} de tes ${u.shots} tirs sont venus de la surface. Cherche des occasions de meilleure qualité : des appels dans les demi-espaces pour des centres en retrait.`),iv:'cutback',l:'chances'});
 if(u.reg[2]>=4)A.push({w:2,txt:tr(`You regained the ball ${u.reg[2]} times in their third. The press works: keep its trigger and make sure the next pass goes forward.`,`Tu as récupéré le ballon ${u.reg[2]} fois dans leur tiers. Le pressing fonctionne : garde son déclencheur et assure-toi que la passe suivante va vers l’avant.`),l:'triggers'});
 if(u.pbroken>=3&&u.pbroken>u.pwon)A.push({w:3,txt:tr(`Your press was played through ${u.pbroken} times for ${u.pwon} regains. Either fix the trigger and the cover behind the first presser, or drop into a compact mid-block.`,`Ton pressing a été contourné ${u.pbroken} fois pour ${u.pwon} récupération${u.pwon>1?'s':''}. Corrige le déclencheur et la couverture derrière le premier presseur, ou recule en bloc médian compact.`),iv:'midblock',l:'blocks'});
 if(t.mech.setpiece+t.corners>=6||t.mech.setpiece>=2)A.push({w:2,txt:tr(`They created ${t.mech.setpiece} ${p(t.mech.setpiece,'chance')} from set pieces and won ${t.corners} corners. Review marking roles and the second ball.`,`Ils se sont créé ${t.mech.setpiece} ${p(t.mech.setpiece,'occasion')} sur coups de pied arrêtés et ont obtenu ${t.corners} corners. Revois les rôles au marquage et le second ballon.`),l:'box'});
 if(u.corners>=5&&!u.mech.setpiece)A.push({w:1,txt:tr(`${u.corners} corners, no chance from them. A set-piece routine is worth rehearsing this week.`,`${u.corners} corners, aucune occasion. Une combinaison sur coup de pied arrêté mérite d’être répétée cette semaine.`),l:'corners'});
 if(u.chances&&u.mech.cross>=u.chances*.6&&u.chances>=4)A.push({w:1,txt:tr(`Most of your chances (${u.mech.cross} of ${u.chances}) came from crosses: predictable against a deep block. Try overloading one side to isolate a winger.`,`La plupart de tes occasions (${u.mech.cross} sur ${u.chances}) sont venues de centres : prévisible face à un bloc bas. Essaie de surcharger un côté pour isoler un ailier.`),iv:'oi',l:'chances'});
 if(!A.length)A.push({w:0,txt:tr('No strong pattern yet. Keep tagging: rules of thumb need a few events per category before they say anything.','Pas encore de tendance nette. Continue à taguer : les règles empiriques ont besoin de quelques événements par catégorie avant de dire quelque chose.')});
 return A.sort((a,b)=>b.w-a.w)}

/* ---------- views ---------- */
function setup(){
 const opt=k=>F.map(f=>`<option value="${f.k}"${f.k===k?' selected':''}>${esc(f.n)}</option>`).join('');
 ROOT.innerHTML=`<header class="nbh"><div class="in"><p class="kick">Match notebook</p><h1>Tag the match. Read the pattern. Brief the staff.</h1>
  <p class="sub">One click per event, live or on video. The notebook counts, draws the momentum, drafts the report by moment and suggests where to look in the Innovation lab and the Academy.</p></div></header>
 <section class="band"><div class="in nbset">
  <form id="nb-new" class="nbform"><h2>New match</h2>
   <div class="row2"><label>Your team<input name="us" maxlength="30" placeholder="Us"></label><label>Opponent<input name="th" maxlength="30" placeholder="Opponent"></label></div>
   <div class="row2"><label>Your system<select name="su">${opt('433')}</select></label><label>Their system<select name="st">${opt('442')}</select></label></div>
   <label>Competition or note<input name="note" maxlength="60" placeholder="League, matchday, video or live"></label>
   <div class="acts"><button class="btn pri" type="submit">Start tagging</button><button class="btn" type="button" id="nb-demo">Open a demo match</button></div>
   <p class="mut">The demo is invented data, there to explore the report.</p></form>
  <div><h2>Your matches</h2>${DB.matches.length?`<ul class="nblist">${DB.matches.slice().reverse().map(m=>{const S=stats(m);return `<li><button type="button" data-open="${m.id}"><b>${esc(m.us)} ${S.us.goals}–${S.th.goals} ${esc(m.th)}</b><span>${esc(m.date)}${m.note?' · '+esc(m.note):''} · ${m.tags.length} ${tr('events','événements')}${m.demo?tr(' · demo',' · démo'):''}</span></button><button type="button" class="del" data-del="${m.id}" aria-label="Delete this match">×</button></li>`}).join('')}</ul>`:'<p class="mut">None yet. Your matches stay in this browser; export them as JSON to keep a copy.</p>'}
   <label class="btn imp">Import a match (JSON)<input type="file" accept="application/json" id="nb-imp" hidden></label>
   <div class="nbhow"><h3>How to use it</h3><ol><li>Start the clock at kick-off (space bar).</li><li>One click per event: the team, the action, the zone.</li><li>Add short notes: mark each as observation or interpretation.</li><li>At half-time, open the report: three points for the dressing room.</li></ol><p><a href="#academy-watching">Lesson: watching like an analyst →</a></p></div></div>
 </div></section>`;
 $('#nb-new').addEventListener('submit',e=>{e.preventDefault();const f=new FormData(e.target);const m={id:'m'+now(),us:f.get('us').trim()||tr('Us','Nous'),th:f.get('th').trim()||tr('Opponent','Adversaire'),su:f.get('su'),st:f.get('st'),note:f.get('note').trim(),date:new Date().toISOString().slice(0,10),clock:{half:1,acc:0,run:false,since:0},tags:[]};DB.matches.push(m);DB.cur=m.id;save();view='live';live()});
 $('#nb-demo').addEventListener('click',openDemo);
 $('#nb-imp').addEventListener('change',async e=>{const f=e.target.files[0];if(!f)return;try{const m=JSON.parse(await f.text());if(!m||!Array.isArray(m.tags)||!m.us||!m.th)throw 0;m.id='m'+now();m.tags=m.tags.filter(t=>t&&['us','th'].includes(t.s)&&typeof t.k==='string').map(t=>({h:t.h===2?2:1,min:Math.max(1,Math.min(130,+t.min||1)),s:t.s,k:String(t.k).slice(0,12),d:String(t.d||'').slice(0,280),z:t.z==null?null:Math.max(0,Math.min(2,+t.z)),o:t.o==='int'?'int':t.o==='obs'?'obs':undefined}));m.clock={half:1,acc:0,run:false,since:0};m.su=FK[m.su]?m.su:'433';m.st=FK[m.st]?m.st:'442';m.us=String(m.us).slice(0,30);m.th=String(m.th).slice(0,30);m.note=String(m.note||'').slice(0,60);m.date=String(m.date||'').slice(0,10);DB.matches.push(m);DB.cur=m.id;save();view='report';report()}catch(_){alertBox(tr('This file is not a notebook export.','Ce fichier n’est pas un export du carnet.'))}});
}
function alertBox(t){const p=document.createElement('p');p.className='nbwarn';p.textContent=t;ROOT.querySelector('.nbset').prepend(p);setTimeout(()=>p.remove(),4000)}
function pad(s){const m=cur(),k={us:['1','2','3','q','w'],th:['7','8','9','p','o']}[s];
 return `<div class="nbpad ${s}"><h3>${esc(name(m,s))}</h3>
  <div class="grp"><span>Finishing</span><button data-t="${s}|goal">Goal</button><button data-t="${s}|shot|box">Shot in box <kbd>${k[3]}</kbd></button><button data-t="${s}|shot|out">Shot from distance <kbd>${k[4]}</kbd></button></div>
  <div class="grp"><span>Chance from</span>${Object.entries(MECH).map(([x,l])=>`<button data-t="${s}|chance|${x}">${l}</button>`).join('')}</div>
  <div class="grp"><span>Regain in</span>${THIRD.map((l,z)=>`<button data-t="${s}|regain||${z}">${FR?['propre','médian','dernier'][z]:l.replace(' third','')} <kbd>${k[z]}</kbd></button>`).join('')}</div>
  <div class="grp"><span>Set pieces</span><button data-t="${s}|corner">Corner</button><button data-t="${s}|fk">Free kick in range</button></div>
  <div class="grp"><span>Their press…</span><button data-t="${s}|press|won">won the ball</button><button data-t="${s}|press|broken">was played through</button></div>
 </div>`.replace('Their press…','Pressing by '+esc(name(m,s)))}
function live(){
 const m=cur();if(!m)return setup();if(view==='report')return report();
 const S=stats(m);
 ROOT.innerHTML=`<div class="nbtop"><div class="in">
  <button class="btn" type="button" id="nb-back">← Matches</button>
  <div class="nbscore"><b>${esc(m.us)}</b><span>${S.us.goals} – ${S.th.goals}</span><b>${esc(m.th)}</b></div>
  <div class="nbclock"><span id="nb-time">${fmt(m)}</span><em>${m.clock.half===1?tr('1st half','1re période'):tr('2nd half','2e période')}</em><button class="btn pri" type="button" id="nb-run">${m.clock.run?'Pause':tr('Start','Lancer')} <kbd>${tr('space','espace')}</kbd></button><button class="btn" type="button" id="nb-minus" aria-label="Minus one minute">−1′</button><button class="btn" type="button" id="nb-plus" aria-label="Plus one minute">+1′</button>${m.clock.half===1?'<button class="btn" type="button" id="nb-half">Half-time</button>':''}</div>
  <div class="nbtabs"><button type="button" aria-pressed="true">Tag</button><button type="button" id="nb-rep" aria-pressed="false">Report</button></div>
 </div></div>
 <section class="band nblive"><div class="in">
  <p class="nbflash" id="nb-flash" aria-live="polite"></p>
  <div class="nbpads">${pad('us')}${pad('th')}</div>
  <form class="nbnote" id="nb-note"><input name="t" maxlength="280" placeholder="Note (N): what you see, or what you think it means" autocomplete="off"><div class="seg" role="group" aria-label="Kind of note"><button type="button" data-o="obs" aria-pressed="true">Observation</button><button type="button" data-o="int" aria-pressed="false">Interpretation</button></div><button class="btn pri" type="submit">Add</button></form>
  <div class="nbside">
   <div><h3>Momentum</h3>${momentum(m)}<p class="mut">${tr(`Each bar is five minutes: shots, chances, goals and regains in the final third, ${esc(m.us)} up, ${esc(m.th)} down.`,`Chaque barre vaut cinq minutes : tirs, occasions, buts et récupérations dans le dernier tiers, ${esc(m.us)} en haut, ${esc(m.th)} en bas.`)}</p></div>
   <div><h3>So far</h3>${table(S,m)}</div>
   <div><h3>Last events <button class="lnk" type="button" id="nb-undo">Undo last <kbd>z</kbd></button></h3><ol class="nbev">${m.tags.slice(-8).reverse().map(t=>`<li><b>${t.min}′</b> ${esc(name(m,t.s))}: ${esc(label(t))}</li>`).join('')||'<li class="mut">Nothing tagged yet.</li>'}</ol></div>
  </div>
 </div></section>`;
 let o='obs';
 $('#nb-back').addEventListener('click',()=>{DB.cur=null;save();setup()});
 $('#nb-run').addEventListener('click',()=>toggle(m));
 $('#nb-minus').addEventListener('click',()=>{m.clock.acc=Math.max(0,m.clock.acc-60000);save();live()});
 $('#nb-plus').addEventListener('click',()=>{m.clock.acc+=60000;save();live()});
 const hb=$('#nb-half');if(hb)hb.addEventListener('click',()=>{m.clock={half:2,acc:0,run:false,since:0};save();view='report';report(1)});
 $('#nb-rep').addEventListener('click',()=>{view='report';report()});
 $('#nb-undo').addEventListener('click',()=>{m.tags.pop();save();live()});
 ROOT.querySelectorAll('[data-t]').forEach(b=>b.addEventListener('click',()=>{const [s,k,d,z]=b.dataset.t.split('|');tag(s,k,d,z===undefined||z===''?null:+z)}));
 ROOT.querySelectorAll('#nb-note [data-o]').forEach(b=>b.addEventListener('click',()=>{o=b.dataset.o;ROOT.querySelectorAll('#nb-note [data-o]').forEach(x=>x.setAttribute('aria-pressed',x===b))}));
 $('#nb-note').addEventListener('submit',e=>{e.preventDefault();const v=e.target.t.value.trim();if(!v)return;m.tags.push({h:m.clock.half,min:minute(m),s:'us',k:'note',d:v,o});save();live()});
}
function momentum(m){const end=Math.max(90,...m.tags.map(t=>t.min)),bins=Math.ceil(end/5),v=Array.from({length:bins},()=>[0,0]);
 m.tags.forEach(t=>{const w=t.k==='goal'?3:t.k==='chance'?2:t.k==='shot'?1:t.k==='regain'&&t.z===2?1:0;if(!w)return;const i=Math.min(bins-1,Math.floor((t.min-1)/5));v[i][t.s==='us'?0:1]+=w});
 const mx=Math.max(3,...v.flat()),W=bins*10,H=64;let s=`<svg viewBox="0 0 ${W} ${H}" class="nbmom" role="img" aria-label="Momentum by five-minute block"><line x1="0" x2="${W}" y1="${H/2}" y2="${H/2}" stroke="var(--rule)"/><line x1="${45/5*10}" x2="${45/5*10}" y1="0" y2="${H}" stroke="var(--mut)" stroke-dasharray="2 2"/>`;
 v.forEach((p,i)=>{const a=p[0]/mx*(H/2-2),b=p[1]/mx*(H/2-2);if(a)s+=`<rect x="${i*10+1.5}" y="${H/2-a}" width="7" height="${a}" rx="1.5" fill="var(--g)"><title>${(i*5)+1}–${(i+1)*5}′: ${m.us} ${p[0]}</title></rect>`;if(b)s+=`<rect x="${i*10+1.5}" y="${H/2}" width="7" height="${b}" rx="1.5" fill="#4f78ff"><title>${(i*5)+1}–${(i+1)*5}′: ${m.th} ${p[1]}</title></rect>`});
 return s+'</svg>'}
function table(S,m){const r=(l,a,b)=>`<tr><td>${a}</td><th scope="row">${tr(l,TFR[l]||l)}</th><td>${b}</td></tr>`;
 return `<table class="nbt"><thead><tr><th>${esc(m.us)}</th><th></th><th>${esc(m.th)}</th></tr></thead><tbody>${r('Shots (in box)',`${S.us.shots} (${S.us.box})`,`${S.th.shots} (${S.th.box})`)}${r('Chances',S.us.chances,S.th.chances)}${r('Regains: own / mid / final',S.us.reg.join(' / '),S.th.reg.join(' / '))}${r('Corners',S.us.corners,S.th.corners)}${r('Press won / played through',`${S.us.pwon} / ${S.us.pbroken}`,`${S.th.pwon} / ${S.th.pbroken}`)}</tbody></table>`}

function report(half){
 const m=cur();if(!m)return setup();const S=stats(m,half),A=advice(m),U=S.us,T=S.th;
 const mechs=x=>Object.entries(x.mech).filter(e=>e[1]).sort((a,b)=>b[1]-a[1]).map(([k,n])=>`${MECH[k].toLowerCase()} ${n}`).join(', ')||tr('none tagged','aucune taguée');
 const notes=o=>m.tags.filter(t=>t.k==='note'&&(t.o||'obs')===o);
 const H=FR?['Comment ils jouent','Où tu leur fais mal','Où ils te font mal']:['How they play','Where you hurt them','Where they hurt you'];
 const sentences={
  [H[0]]:[tr(`System on paper: ${FK[m.st]?FK[m.st].n:m.st}.`,`Système sur le papier : ${FK[m.st]?FK[m.st].n:m.st}.`),tr(`Their chances came from: ${mechs(T)}.`,`Leurs occasions sont venues de : ${mechs(T)}.`),tr(`They regained the ball ${T.reg[2]} times in your build-up third, ${T.reg[1]} in midfield and ${T.reg[0]} in their own third.`,`Ils ont récupéré le ballon ${T.reg[2]} fois dans ton tiers de relance, ${T.reg[1]} au milieu et ${T.reg[0]} dans leur propre tiers.`),T.pwon+T.pbroken?tr(`Their press won the ball ${T.pwon} times and was played through ${T.pbroken} times.`,`Leur pressing a récupéré le ballon ${T.pwon} fois et a été contourné ${T.pbroken} fois.`):''],
  [H[1]]:[tr(`${U.shots} shots, ${U.box} from inside the box; ${U.chances} chances (${mechs(U)}).`,`${U.shots} tirs, dont ${U.box} dans la surface ; ${U.chances} occasions (${mechs(U)}).`),tr(`You regained the ball ${U.reg[2]} times in their third.`,`Tu as récupéré le ballon ${U.reg[2]} fois dans leur tiers.`),U.corners?tr(`${U.corners} corners.`,`${U.corners} corners.`):''],
  [H[2]]:[tr(`${T.shots} shots against, ${T.box} from inside the box.`,`${T.shots} tirs concédés, dont ${T.box} dans la surface.`),T.mech.counter?tr(`${T.mech.counter} chance${T.mech.counter===1?'':'s'} against on the counter.`,`${T.mech.counter} occasion${T.mech.counter===1?'':'s'} concédée${T.mech.counter===1?'':'s'} en contre.`):'',T.corners+T.fk?tr(`${T.corners} corners and ${T.fk} free kicks in range against.`,`${T.corners} corners et ${T.fk} coups francs bien placés concédés.`):'']};
 ROOT.innerHTML=`<div class="nbtop"><div class="in">
  <button class="btn" type="button" id="nb-back">← Matches</button>
  <div class="nbscore"><b>${esc(m.us)}</b><span>${S.us.goals} – ${S.th.goals}</span><b>${esc(m.th)}</b></div>
  <div class="nbclock"><em>${half?tr('First-half report','Rapport de première période'):tr('Report','Rapport')}${m.demo?tr(' · demo data',' · données de démonstration'):''}</em></div>
  <div class="nbtabs"><button type="button" id="nb-tag" aria-pressed="false">Tag</button><button type="button" aria-pressed="true">Report</button></div>
 </div></div>
 <section class="band"><div class="in nbrep">
  <div class="nbmain">
   ${half?`<div class="nbht"><b>${tr('Half-time: three points for the dressing room','Mi-temps : trois points pour le vestiaire')}</b><ol>${A.slice(0,3).map(a=>`<li>${esc(a.txt)}</li>`).join('')}</ol><p class="mut">${tr('Rule: two or three points, one change.','Règle : deux ou trois points, un changement.')} <a href="#academy-halftime">${tr('Lesson: half-time →','Leçon : la mi-temps →')}</a></p></div>`:''}
   ${Object.entries(sentences).map(([h,l])=>`<h2>${h}</h2><ul>${l.filter(Boolean).map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`).join('')}
   <h2>Notes</h2><div class="nbnotes"><div><h3>Observations</h3><ul>${notes('obs').map(t=>`<li><b>${t.min}′</b> ${esc(t.d)}</li>`).join('')||'<li class="mut">None.</li>'}</ul></div><div><h3>Interpretations</h3><ul>${notes('int').map(t=>`<li><b>${t.min}′</b> ${esc(t.d)}</li>`).join('')||'<li class="mut">None.</li>'}</ul><p class="mut">Check each interpretation against at least two clips before it goes in the report.</p></div></div>
  </div>
  <aside class="nbaside">
   <h3>Momentum</h3>${momentum(m)}
   <h3>${tr('Figures','Chiffres')}${half?tr(' (first half)',' (1re période)'):''}</h3>${table(S,m)}
   <h3>Where to look next</h3><ol class="nbadv">${A.map(a=>`<li><p>${esc(a.txt)}</p>${a.iv||a.l?`<div class="acts">${a.iv?`<button class="btn" type="button" data-iv="${a.iv}">${tr(`${esc(INNOV.by[a.iv].n)} in the lab`,`${esc(INNOV.by[a.iv].n)} dans le labo`)}</button>`:''}${a.l?`<a class="btn" href="#academy-${a.l}">Lesson</a>`:''}</div>`:''}</li>`).join('')}</ol>
   <p class="mut">Rules of thumb from counts you tagged: they point at questions to check on video, not at conclusions.</p>
   <div class="acts"><button class="btn pri" type="button" id="nb-png">Share card (PNG)</button><button class="btn" type="button" data-present>Present to the squad</button><button class="btn" type="button" id="nb-md">Report (.md)</button><button class="btn" type="button" id="nb-csv">Events (.csv)</button><button class="btn" type="button" id="nb-json">Backup (.json)</button></div>
  </aside>
 </div></section>`;
 $('#nb-back').addEventListener('click',()=>{DB.cur=null;save();setup()});
 $('#nb-tag').addEventListener('click',()=>{view='live';live()});
 ROOT.querySelectorAll('[data-iv]').forEach(b=>b.addEventListener('click',()=>{location.hash=`#coach-${m.su}-${m.st}`;setTimeout(()=>ARDOISE.innov&&ARDOISE.innov(b.dataset.iv),160)}));
 const file=(ext)=>`${(m.us+'-'+m.th).replace(/[^\w]+/g,'-').toLowerCase()}-${m.date}.${ext}`;
 $('#nb-md').addEventListener('click',()=>download(new Blob([markdown(m,S,A,sentences,notes)],{type:'text/markdown'}),file('md')));
 $('#nb-csv').addEventListener('click',()=>download(new Blob(['half,minute,team,event,detail,third\n'+m.tags.map(t=>[t.h,t.min,name(m,t.s),t.k,`"${String(t.d).replace(/"/g,'""')}"`,t.z==null?'':THIRD[t.z]].join(',')).join('\n')],{type:'text/csv'}),file('csv')));
 $('#nb-json').addEventListener('click',()=>download(new Blob([JSON.stringify({us:m.us,th:m.th,su:m.su,st:m.st,note:m.note,date:m.date,tags:m.tags},null,1)],{type:'application/json'}),file('json')));
 $('#nb-png').addEventListener('click',()=>card(m,S,A).toBlob(b=>download(b,file('png')),'image/png'));
 scrollTo(0,0);
}
function markdown(m,S,A,sentences,notes){
 let s=`# ${m.us} ${S.us.goals}–${S.th.goals} ${m.th}\n\n${m.date}${m.note?' · '+m.note:''}${m.demo?tr(' · demo data',' · données de démonstration'):''}\n\n`;
 Object.entries(sentences).forEach(([h,l])=>{s+=`## ${h}\n\n${l.filter(Boolean).map(x=>'- '+x).join('\n')}\n\n`});
 s+=`## ${tr('Where to look next','Pistes')}\n\n${A.map(a=>'- '+a.txt).join('\n')}\n\n## Observations\n\n${notes('obs').map(t=>`- ${t.min}′ ${t.d}`).join('\n')||tr('- None','- Aucune')}\n\n## ${tr('Interpretations (to verify on video)','Interprétations (à vérifier en vidéo)')}\n\n${notes('int').map(t=>`- ${t.min}′ ${t.d}`).join('\n')||tr('- None','- Aucune')}\n\n---\nArdoise · ${tr('match notebook','carnet de match')}\n`;
 return s}
let dl=null;ARDOISE.host('downloads').then(n=>{dl=n});
async function download(blob,fname){if(dl){try{await dl.save({filename:fname,data:blob});return}catch(e){/* repli */}}const a=document.createElement('a'),u=URL.createObjectURL(blob);a.href=u;a.download=fname;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000)}
function card(m,S,A){
 const W=1080,H=1350,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),cs=getComputedStyle(document.documentElement),FD=cs.getPropertyValue('--f-display').trim(),FT=cs.getPropertyValue('--f-text').trim();
 x.fillStyle='#07110c';x.fillRect(0,0,W,H);x.fillStyle='#3ccf80';x.font=`600 28px ${FT}`;x.fillText(tr(`MATCH NOTEBOOK${m.demo?' · DEMO DATA':''}`,`CARNET DE MATCH${m.demo?' · DONNÉES DE DÉMO':''}`),80,110);
 const fit=(t,max,sz)=>{do{x.font=`700 ${sz}px ${FD}`;sz-=4}while(x.measureText(t).width>max&&sz>30)};
 x.fillStyle='#fff';fit(m.us.toUpperCase(),620,96);x.fillText(m.us.toUpperCase(),80,230);fit(m.th.toUpperCase(),620,96);x.fillText(m.th.toUpperCase(),80,340);
 x.font=`700 150px ${FD}`;x.textAlign='right';x.fillText(String(S.us.goals),W-80,240);x.fillText(String(S.th.goals),W-80,350);x.textAlign='left';
 const rows=[[tr('Shots','Tirs'),S.us.shots,S.th.shots],[tr('In the box','Dans la surface'),S.us.box,S.th.box],[tr('Chances','Occasions'),S.us.chances,S.th.chances],[tr('Regains in final third','Récupérations dernier tiers'),S.us.reg[2],S.th.reg[2]],['Corners',S.us.corners,S.th.corners]];
 let y=470;rows.forEach(r=>{const tot=Math.max(1,r[1]+r[2]);x.fillStyle='rgba(255,255,255,.7)';x.font=`500 30px ${FT}`;x.textAlign='center';x.fillText(r[0],W/2,y);x.font=`700 44px ${FD}`;x.fillStyle='#fff';x.textAlign='left';x.fillText(String(r[1]),80,y+6);x.textAlign='right';x.fillText(String(r[2]),W-80,y+6);x.textAlign='left';
  const bw=W-160,a=bw*r[1]/tot;x.fillStyle='#3ccf80';x.fillRect(80,y+24,a,10);x.fillStyle='#4f78ff';x.fillRect(80+a,y+24,bw-a,10);y+=100});
 x.fillStyle='#3ccf80';x.font=`600 26px ${FT}`;x.fillText(tr('KEY POINTS','POINTS CLÉS'),80,y+20);x.fillStyle='#fff';x.font=`400 30px ${FT}`;let yy=y+70;
 A.slice(0,3).forEach((a,i)=>{const words=a.txt.split(' ');let line=(i+1)+'. ';words.forEach(w=>{if(x.measureText(line+w).width>W-160){x.fillText(line,80,yy);yy+=40;line='   '}line+=w+' '});x.fillText(line,80,yy);yy+=56});
 x.fillStyle='rgba(255,255,255,.5)';x.font=`400 24px ${FT}`;x.fillText(`${m.date}${m.note?' · '+m.note:''} · ${tr('tagged with Ardoise','tagué avec Ardoise')}`,80,H-70);
 return c}

/* ---------- demo match (invented) ---------- */
function demo(){let seed=7;const r=()=>(seed=(seed*16807)%2147483647)/2147483647,tags=[];
 const add=(h,min,s,k,d,z,o)=>tags.push({h,min,s,k,d:d||'',z:z==null?null:z,o});
 for(let i=0;i<70;i++){const h=i<35?1:2,min=(h===1?0:45)+1+Math.floor(r()*45),s=r()<.55?'us':'th',p=r();
  if(p<.3)add(h,min,s,'regain','',s==='th'?(r()<.5?2:1):Math.floor(r()*3));
  else if(p<.48)add(h,min,s,'shot',s==='us'&&r()<.55?'out':'box');
  else if(p<.66)add(h,min,s,'chance',s==='th'?(r()<.45?'counter':'cross'):['cutback','cross','combo','through','setpiece'][Math.floor(r()*5)]);
  else if(p<.78)add(h,min,s,'corner');
  else if(p<.9)add(h,min,s,'press',s==='us'&&r()<.6?'broken':'won');
  else add(h,min,s,'fk')}
 add(1,23,'th','goal');add(2,61,'us','goal');add(2,78,'us','goal');
 add(1,12,'us','note',tr('Their 6 drops between the centre-backs; our 9 is alone against three.','Leur 6 descend entre les centraux ; notre 9 est seul contre trois.'),null,'obs');
 add(1,30,'us','note',tr('Our left-back is caught high when we lose the ball in midfield.','Notre latéral gauche est pris haut quand on perd le ballon au milieu.'),null,'obs');
 add(1,38,'us','note',tr('They are targeting our left side on purpose.','Ils visent notre côté gauche exprès.'),null,'int');
 add(2,55,'us','note',tr('After the switch to a mid-block, fewer regains for them in our third.','Après le passage en bloc médian, moins de récupérations pour eux dans notre tiers.'),null,'obs');
 tags.sort((a,b)=>a.min-b.min);
 return{id:'m'+now(),demo:true,us:'Ardoise FC',th:tr('Demo United','Démo United'),su:'4231',st:'433',note:tr('Demo data, invented','Données de démonstration, inventées'),date:new Date().toISOString().slice(0,10),clock:{half:2,acc:45*60000,run:false,since:0},tags}}

/* ---------- keyboard, clock refresh, routing ---------- */
addEventListener('keydown',e=>{if(ROOT.hidden||view!=='live'||!cur()||e.target.closest('input,textarea,select,dialog'))return;if(e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key.toLowerCase(),m=cur();
 const map={'1':['us','regain','',0],'2':['us','regain','',1],'3':['us','regain','',2],'7':['th','regain','',0],'8':['th','regain','',1],'9':['th','regain','',2],q:['us','shot','box'],w:['us','shot','out'],p:['th','shot','box'],o:['th','shot','out']};
 if(k===' '){e.preventDefault();toggle(m)}else if(map[k]){e.preventDefault();tag(...map[k])}else if(k==='z'){m.tags.pop();save();live()}else if(k==='n'){e.preventDefault();const i=ROOT.querySelector('#nb-note input');if(i)i.focus()}});
setInterval(()=>{const m=cur();if(ROOT.hidden||!m||!m.clock.run||view!=='live')return;const t=$('#nb-time');if(t)t.textContent=fmt(m)},500);
function openDemo(){let m=DB.matches.find(x=>x.demo);if(!m){m=demo();DB.matches.push(m)}DB.cur=m.id;save();view='report';report()}
/* Dernier match tagué, lu par le mode présentation */
ARDOISE.notebook=()=>{const m=cur()&&cur().tags.length?cur():DB.matches.filter(x=>x.tags.length).slice(-1)[0];if(!m)return null;const S=stats(m);return{us:m.us,th:m.th,score:[S.us.goals,S.th.goals],date:m.date,demo:!!m.demo,shots:[S.us.shots,S.th.shots],advice:advice(m).filter(a=>a.w>0).slice(0,3).map(a=>a.txt)}};
function show(){const p=ARDOISE.param('notes');if(p==='demo')return openDemo();if(cur())return view==='report'?report():live();setup()}
addEventListener('ardoise:route',e=>{if(e.detail.app==='notes')show()});
if(!ROOT.hidden)show();else setup();
}
