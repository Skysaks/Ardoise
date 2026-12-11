{
const tr=ARDOISE.tr;
const ROOT=document.getElementById('app-lab');const $=s=>ROOT.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const LS=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem(k)||'null');localStorage.setItem(k,JSON.stringify(v))}catch(e){return null}};
const st={fu:'433',ft:'442',sit:0,cs:null,t:0,play:false,spd:1,sel:6,side:'us',selT:0,roles:{},rolesT:{},custom:LS('ml.custom')||[],edit:false,quiz:null,stopAt:null};
const hm=('#'+ARDOISE.param('lab')).match(/^#(\d+)-(\d+)$/);if(hm&&FORM[hm[1]]&&FORM[hm[2]]){st.fu=hm[1];st.ft=hm[2]}
const opts=Object.entries(FORM).map(([k,f])=>`<option value="${k}">${esc(f.n)}</option>`).join('');$('#fu').innerHTML=opts;$('#ft').innerHTML=opts;
const rolesOf=(k,us)=>{const R=us?st.roles:st.rolesT;return R[k]||(R[k]=FORM[k].s.map(s=>s.role))};
const team=(k,us)=>({us,s:FORM[k].s,r:rolesOf(k,us)});
function lab(T,i){const s=T.s[i],r=T.r[i],L=s.y<45,R=s.y>55;switch(s.type){case'GK':return'GK';case'FB':return L?'LB':'RB';case'WB':return L?'LWB':'RWB';case'CB':return L?'LCB':R?'RCB':'CB';case'DM':return L?'LDM':R?'RDM':'DM';case'CM':return L?'LCM':R?'RCM':'CM';case'AM':return L?'LAM':R?'RAM':'AM';case'W':return r==='wm'?(L?'LM':'RM'):(L?'LW':'RW');case'ST':return L?'LS':R?'RS':'ST'}return s.type}
let US,TH,FR=[];
const seq=()=>st.cs!=null?st.custom[st.cs]:null;
const cp=p=>({x:+(+p.x).toFixed(1),y:+(+p.y).toFixed(1)});
function build(){const q=seq();if(q){st.fu=q.fu;st.ft=q.ft}US=team(st.fu,true);TH=team(st.ft,false);
 FR=q?q.steps.map(s=>({us:s.us.map(cp),th:s.th.map(cp),ball:s.ball.slice(),c:s.c,hi:-1})):ENG.frames(SITS[st.sit],US,TH);
 $('#sc').max=Math.max(1,FR.length-1);st.t=Math.max(0,Math.min(st.t,FR.length-1))}
const save=()=>LS('ml.custom',st.custom);

/* ---------- drawing ---------- */
const fig=$('#board'),PL=$('#pl');let G=null;
/* ---------- 3D stadium view ---------- */
const V3={on:false,s:null};
function push3d(A,B,e,fb,atEnd,hide){
 if(!V3.s)return;const w=atEnd?1:e,mk=(a,b)=>a.map((p,j)=>({x:lerp(p.x,b[j].x,w),y:lerp(p.y,b[j].y,w)}));
 const us=mk(A.us,B.us),th=mk(A.th,B.th),bd=Math.hypot((B.ball[0]-A.ball[0])*1.05,(B.ball[1]-A.ball[1])*.68);
 const bx=lerp(A.ball[0],B.ball[0],fb),by=lerp(A.ball[1],B.ball[1],fb),bh=atEnd||fb>=1?0:Math.sin(Math.PI*fb)*Math.max(0,bd-14)*.14,arrows=[];
 if(!atEnd)for(let i=0;i<22;i++){const u=i<11,j=u?i:i-11;if(hide&&u&&j===st.sel)continue;const c=(u?us:th)[j],b=(u?B.us:B.th)[j];if(Math.hypot((b.x-c.x)*1.05,(b.y-c.y)*.68)<3)continue;arrows.push({x1:c.x,y1:c.y,x2:b.x,y2:b.y,us:u,sel:u&&j===st.sel})}
 V3.s.setFrame({us,th,ball:[bx,by,bh],sel:hide?null:st.sel,labelsUs:US.s.map((_,j)=>lab(US,j)),labelsTh:TH.s.map((_,j)=>lab(TH,j)),arrows,pass:!atEnd&&!hide&&bd>14&&fb<1?{a:A.ball,b:B.ball,h:Math.min(5,bd*.06)}:null});
}
function set3d(on){
 V3.on=on;ROOT.querySelectorAll('[data-view3d]').forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.view3d==='on')===on)));
 $('#v3d').hidden=!on;fig.hidden=on;$('#cams').hidden=!on;
 if(on){if(st.quiz)endQuiz();if(st.edit)done();if(!V3.s)V3.s=A3D.Stadium($('#v3d'),{cam:'broadcast'});render.last=-1;render()}
}
ROOT.querySelectorAll('[data-view3d]').forEach(b=>b.addEventListener('click',()=>set3d(b.dataset.view3d==='on')));
$('#cams').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!V3.s)return;V3.s.setCam(b.dataset.cam);ROOT.querySelectorAll('#cams button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)))});
for(let k=0;k<23;k++){const g=document.createElementNS('http://www.w3.org/2000/svg','g');g.innerHTML=k<22?'<circle></circle><text text-anchor="middle" dominant-baseline="central" font-weight="700"></text>':'<circle r="6" fill="#ffd84d" stroke="#3a2e00" stroke-width="1.5"></circle>';g.dataset.k=k;if(k<11)g.dataset.i=k;PL.appendChild(g)}
function geo(){const W=fig.clientWidth,H=fig.clientHeight,v=H>W,pad=v?10:14,sc=v?Math.max(.01,Math.min((W-2*pad)/68,(H-2*pad)/105)):Math.max(.01,Math.min((W-2*pad)/105,(H-2*pad)/68)),pw=(v?68:105)*sc,ph=(v?105:68)*sc,x0=(W-pw)/2,y0=(H-ph)/2;
 return{v,sc,x0,y0,r:Math.max(10,Math.min(15,sc*1.8)),m:(xm,ym)=>v?[x0+ym*sc,y0+(105-xm)*sc]:[x0+xm*sc,y0+ym*sc]}}
const P=(x,y)=>G.m(x*1.05,y*.68);
function toPitch(cx,cy){const r=fig.getBoundingClientRect(),px=cx-r.left,py=cy-r.top;let xm,ym;if(G.v){ym=(px-G.x0)/G.sc;xm=105-(py-G.y0)/G.sc}else{xm=(px-G.x0)/G.sc;ym=(py-G.y0)/G.sc}return[Math.max(1,Math.min(99,xm/1.05)),Math.max(1,Math.min(99,ym/.68))]}
function rect(a,b,c,d,ex){const p=G.m(a,b),q=G.m(c,d);return `<rect x="${Math.min(p[0],q[0])}" y="${Math.min(p[1],q[1])}" width="${Math.abs(q[0]-p[0])}" height="${Math.abs(q[1]-p[1])}" ${ex}/>`}
function pitch(){G=geo();const L='fill="none" stroke="rgba(255,255,255,.72)" stroke-width="1.5"';let s='';
 for(let k=0;k<10;k++)if(k%2)s+=rect(k*10.5,0,(k+1)*10.5,68,'fill="rgba(255,255,255,.045)"');
 s+=rect(0,0,105,68,L);const a=G.m(52.5,0),b=G.m(52.5,68),c=G.m(52.5,34);
 s+=`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="rgba(255,255,255,.72)" stroke-width="1.5"/><circle cx="${c[0]}" cy="${c[1]}" r="${9.15*G.sc}" ${L}/>`;
 [[0,16.5,5.5,11],[105,88.5,99.5,94]].forEach(([e,pa,ga,sp])=>{s+=rect(e,13.84,pa,54.16,L)+rect(e,24.84,ga,43.16,L);const q=G.m(sp,34);s+=`<circle cx="${q[0]}" cy="${q[1]}" r="2" fill="rgba(255,255,255,.72)"/>`+rect(e===0?-1.8:105,30.34,e===0?0:106.8,37.66,'fill="rgba(255,255,255,.55)"')});
 $('#bg').innerHTML=s}
const ease=f=>f<.5?2*f*f:1-((-2*f+2)**2)/2,lerp=(a,b,f)=>a+(b-a)*f;
function render(){
 if(!G||!FR.length)return;
 const n=FR.length,t=Math.max(0,Math.min(n-1,st.t)),k=Math.max(0,Math.min(n-2,Math.floor(t))),f=n<2?0:t-k,e=ease(f),A=FR[k],B=FR[Math.min(n-1,k+1)],atEnd=n<2||t>=n-1-1e-6;
 const gs=PL.children,sel=st.sel,Q=st.quiz,hide=Q&&!Q.g;
 for(let i=0;i<22;i++){const us=i<11,j=us?i:i-11,a=(us?A.us:A.th)[j],b=(us?B.us:B.th)[j],w=atEnd?1:e,[px,py]=P(lerp(a.x,b.x,w),lerp(a.y,b.y,w)),g=gs[i];
  g.setAttribute('transform',`translate(${px},${py})`);const c=g.firstChild,tx=g.lastChild,T=us?US:TH,isSel=us&&j===sel;
  c.setAttribute('r',G.r);c.setAttribute('fill',us?'#fff':'#2a52c9');c.setAttribute('stroke',isSel?'#ffd84d':us?'#0d4a2e':'#fff');c.setAttribute('stroke-width',isSel?4:1.5);
  tx.textContent=lab(T,j);tx.setAttribute('fill',us?'#0d4a2e':'#fff');tx.setAttribute('font-size',G.r<12?9.5:11)}
 const fb=atEnd?1:Math.min(1,f/.55),[qx,qy]=P(lerp(A.ball[0],B.ball[0],fb),lerp(A.ball[1],B.ball[1],fb));
 gs[22].setAttribute('transform',`translate(${qx+G.r*.7},${qy-G.r*.7})`);
 let s='';
 if(!atEnd){for(let i=0;i<22;i++){const us=i<11,j=us?i:i-11;if(hide&&us&&j===sel)continue;const a=(us?A.us:A.th)[j],b=(us?B.us:B.th)[j];if(Math.hypot((b.x-a.x)*1.05,(b.y-a.y)*.68)<3)continue;
   const [x1,y1]=P(lerp(a.x,b.x,e),lerp(a.y,b.y,e)),[x2,y2]=P(b.x,b.y),dd=Math.hypot(x2-x1,y2-y1);if(dd<G.r*1.4)continue;const ux=(x2-x1)/dd,uy=(y2-y1)/dd;
   s+=`<line x1="${x1+ux*G.r}" y1="${y1+uy*G.r}" x2="${x2-ux*G.r*.6}" y2="${y2-uy*G.r*.6}" stroke="${us?'#fff':'#9fb4ff'}" stroke-width="${us&&j===sel?3:2}" stroke-opacity="${us?.85:.7}" ${us?'':'stroke-dasharray="5 4"'} marker-end="url(#${us?'mw':'mb'})"/>`}
  const [a1,a2]=P(A.ball[0],A.ball[1]),[b1,b2]=P(B.ball[0],B.ball[1]);if(!hide&&Math.hypot(b1-a1,b2-a2)>8)s+=`<line x1="${a1}" y1="${a2}" x2="${b1}" y2="${b2}" stroke="#ffd84d" stroke-width="2.5" stroke-dasharray="2 6" stroke-linecap="round" marker-end="url(#my)"/>`}
 if(sel!=null&&!hide&&n>1)s+=`<polyline points="${FR.map(F=>P(F.us[sel].x,F.us[sel].y).join(',')).join(' ')}" fill="none" stroke="#ffd84d" stroke-width="2" stroke-opacity=".55" stroke-linejoin="round"/>`;
 if(Q&&Q.g){const T=FR[Q.k+1].us[sel],[gx,gy]=P(Q.g[0],Q.g[1]),[tx,ty]=P(T.x,T.y);s+=`<line x1="${gx}" y1="${gy}" x2="${tx}" y2="${ty}" stroke="#ffd84d" stroke-width="2" stroke-dasharray="4 4"/><circle cx="${gx}" cy="${gy}" r="${G.r}" fill="none" stroke="#ffd84d" stroke-width="3" stroke-dasharray="4 3"/><circle cx="${tx}" cy="${ty}" r="${G.r+4}" fill="rgba(255,216,77,.25)" stroke="#ffd84d" stroke-width="3"/>`}
 $('#tr').innerHTML=s;$('#sc').value=t;
 if(V3.on)push3d(A,B,e,fb,atEnd,hide);
 const shown=atEnd?n-1:(f>.5?k+1:k);
 if(shown!==render.last){render.last=shown;caption(shown);if(st.edit)syncEd()}
}
function caption(i){
 const F=FR[i];if(!F)return;const ph=F.us.map((p,j)=>({j,p,d:Math.hypot(p.x-F.ball[0],(p.y-F.ball[1])*.65)})).filter(o=>o.p.ph).sort((a,b)=>(b.j===st.sel)-(a.j===st.sel)||a.d-b.d).slice(0,3);
 $('#cap').innerHTML=`<b>${tr(`Step ${i+1} of ${FR.length}`,`Étape ${i+1} sur ${FR.length}`)}</b><p>${esc(F.c||'')}</p>${ph.length?`<ul>${ph.map(o=>`<li><b style="display:inline">${esc(lab(US,o.j))}</b> (${esc(AR[US.r[o.j]].n.toLowerCase())}) ${esc(o.p.ph)}.</li>`).join('')}</ul>`:''}`;
 ROOT.querySelectorAll('#steps button').forEach((b,j)=>b.setAttribute('aria-current',j===i));
}
const ro=new ResizeObserver(()=>{pitch();render()});ro.observe(fig);

/* ---------- playback ---------- */
let last=0;
function loop(ts){if(!st.play){last=0;return}const dt=last?Math.min(.1,(ts-last)/1000):0;last=ts;const n=FR.length-1;
 st.t+=dt*st.spd/1.9;
 if(st.stopAt!=null&&st.t>=st.stopAt){st.t=st.stopAt;st.stopAt=null;setPlay(false)}else if(st.t>=n){st.t=n;setPlay(false)}render();if(st.play)requestAnimationFrame(loop)}
function setPlay(v){if(v&&FR.length<2)v=false;st.play=v;$('#pp').textContent=v?'Pause':(st.t>=FR.length-1?tr('Replay','Rejouer'):tr('Play','Lire'));if(v){if(st.t>=FR.length-1)st.t=0;last=0;requestAnimationFrame(loop)}}
const go=t=>{setPlay(false);st.t=Math.max(0,Math.min(FR.length-1,t));render()};
$('#pp').addEventListener('click',()=>{if(st.quiz)endQuiz();setPlay(!st.play)});
$('#nx').addEventListener('click',()=>go(Math.floor(st.t+1e-6)+1));
$('#pv').addEventListener('click',()=>go(Math.ceil(st.t-1e-6)-1));
$('#sc').addEventListener('input',e=>go(+e.target.value));
$('#spd').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;st.spd=+b.dataset.v;ROOT.querySelectorAll('#spd button').forEach(x=>x.setAttribute('aria-pressed',x===b))});
addEventListener('keydown',e=>{if(ROOT.hidden)return;if(e.target.closest('select,input,textarea'))return;if(e.key==='ArrowRight')$('#nx').click();else if(e.key==='ArrowLeft')$('#pv').click();else if(e.key===' '){e.preventDefault();$('#pp').click()}});

/* ---------- pointer: select, drag, quiz ---------- */
let drag=null;
const svg=$('#bs');
svg.addEventListener('pointerdown',e=>{if(!st.edit)return;const g=e.target.closest('g[data-k]');if(!g)return;e.preventDefault();drag=+g.dataset.k;try{svg.setPointerCapture(e.pointerId)}catch(_){}});
svg.addEventListener('pointermove',e=>{if(drag==null)return;const [x,y]=toPitch(e.clientX,e.clientY),q=seq(),s=q.steps[Math.round(st.t)],p={x:+x.toFixed(1),y:+y.toFixed(1)};if(drag<11)s.us[drag]=p;else if(drag<22)s.th[drag-11]=p;else s.ball=[p.x,p.y];build();render.last=-1;render()});
const endDrag=()=>{if(drag!=null){drag=null;save()}};svg.addEventListener('pointerup',endDrag);svg.addEventListener('pointercancel',endDrag);
svg.addEventListener('click',e=>{if(st.edit)return;const Q=st.quiz;if(Q&&!Q.g){guess(e);return}const g=e.target.closest('g[data-i]');if(g){st.side='us';select(+g.dataset.i)}});

/* ---------- quiz ---------- */
const qz=$('#qz');
function quizStart(k){if(V3.on)set3d(false);if(FR.length<2)return;setPlay(false);if(k==null)k=Math.floor(st.t+1e-6);if(k>=FR.length-1)k=0;st.t=k;const o=st.quiz||{n:0,pts:0};st.quiz={k,g:null,n:o.n,pts:o.pts};
 try{fig.scrollIntoView({block:'nearest',behavior:'smooth'})}catch(_){}qz.hidden=false;qz.innerHTML=`${tr(`<b>Quiz, step ${k+1}:</b> where does your <b>${esc(lab(US,st.sel))}</b> (${esc(AR[US.r[st.sel]].n.toLowerCase())}) go next? Tap the spot on the pitch.`,`<b>Quiz, étape ${k+1} :</b> où va ensuite ton <b>${esc(lab(US,st.sel))}</b> (${esc(AR[US.r[st.sel]].n.toLowerCase())}) ? Touche l’endroit sur le terrain.`)}${o.n?` <span class="mut">Score ${o.pts}/${o.n*3}</span>`:''} <button class="btn" type="button" data-q="end">${tr('End quiz','Terminer le quiz')}</button>`;render.last=-1;render()}
function guess(e){const Q=st.quiz,[x,y]=toPitch(e.clientX,e.clientY),T=FR[Q.k+1].us[st.sel],d=Math.hypot((x-T.x)*1.05,(y-T.y)*.68),pts=d<5?3:d<10?2:d<16?1:0;Q.g=[x,y];Q.n++;Q.pts+=pts;
 const v=tr(['Not this time','Close','Good read','Spot on'],['Pas cette fois','Pas loin','Bonne lecture','Dans le mille'])[pts];
 qz.innerHTML=`<b>${v}${tr(':',' :')}</b> ${tr(`${Math.round(d)} metres away.`,`à ${Math.round(d)} mètres.`)} ${T.ph?tr(`He ${esc(T.ph)}.`,`Il ${esc(T.ph)}.`):''} <span class="mut">Score ${Q.pts}/${Q.n*3}</span><div class="tools" style="margin-top:8px"><button class="btn" type="button" data-q="show">${tr('Show the move','Voir le mouvement')}</button>${Q.k+2<FR.length?`<button class="btn pri" type="button" data-q="next">${tr('Next question','Question suivante')}</button>`:''}<button class="btn" type="button" data-q="end">${tr('End quiz','Terminer le quiz')}</button></div>`;render()}
function endQuiz(){st.quiz=null;qz.hidden=true;render.last=-1;render()}
qz.addEventListener('click',e=>{const b=e.target.closest('button[data-q]');if(!b)return;const a=b.dataset.q,Q=st.quiz;if(a==='end')endQuiz();else if(a==='show'){st.stopAt=Q.k+1;st.play=true;last=0;requestAnimationFrame(loop)}else if(a==='next')quizStart(Q.k+1)});
$('#qb').addEventListener('click',()=>{if(st.edit)done();quizStart()});

/* ---------- editor ---------- */
function syncEd(){const q=seq();if(!q)return;const k=Math.round(st.t);$('#en').value=q.n;$('#ec').value=(q.steps[k]&&q.steps[k].c)||''}
function startEdit(){if(V3.on)set3d(false);setPlay(false);endQuiz();st.edit=true;st.t=Math.round(st.t);$('#ed').hidden=false;fig.classList.add('editing');refresh();syncEd()}
function done(){st.edit=false;$('#ed').hidden=true;fig.classList.remove('editing');save();refresh()}
function fromCurrent(all){const k=Math.round(st.t),src=all?FR:[FR[k]],base=seq()?seq().n:SITS[st.sit].n;
 st.custom.push({id:Date.now(),n:all?base+tr(' (my version)',' (ma version)'):tr('New situation','Nouvelle situation'),fu:st.fu,ft:st.ft,steps:src.map(F=>({us:F.us.map(cp),th:F.th.map(cp),ball:F.ball.map(v=>+(+v).toFixed(1)),c:all?F.c:tr('Describe this moment.','Décris ce moment.')}))});
 st.cs=st.custom.length-1;st.t=all?k:0;save();startEdit()}
$('#eb').addEventListener('click',()=>{if(seq())startEdit();else fromCurrent(true)});
$('#nb').addEventListener('click',()=>fromCurrent(false));
$('#en').addEventListener('input',e=>{const q=seq();if(q){q.n=e.target.value;save();$('#h1').textContent=q.n}});
$('#en').addEventListener('change',()=>sits());
$('#ec').addEventListener('input',e=>{const q=seq(),k=Math.round(st.t);if(q&&q.steps[k]){q.steps[k].c=e.target.value;FR[k].c=e.target.value;save();caption(k)}});
$('#ec').addEventListener('change',()=>sits());
$('#ea').addEventListener('click',()=>{const q=seq(),k=Math.round(st.t);q.steps.splice(k+1,0,JSON.parse(JSON.stringify(q.steps[k])));q.steps[k+1].c=tr('Next step: drag the players to their new positions.','Étape suivante : fais glisser les joueurs vers leurs nouvelles positions.');st.t=k+1;save();refresh();syncEd()});
$('#ex').addEventListener('click',()=>{const q=seq(),k=Math.round(st.t);if(q.steps.length<2)return;q.steps.splice(k,1);st.t=Math.min(k,q.steps.length-1);save();refresh();syncEd()});
$('#edel').addEventListener('click',()=>{const b=$('#edel');if(b.dataset.ok!=='1'){b.dataset.ok='1';b.textContent=tr('Tap again to delete','Touche encore pour supprimer');setTimeout(()=>{b.dataset.ok='';b.textContent=tr('Delete situation','Supprimer la situation')},2500);return}st.custom.splice(st.cs,1);st.cs=null;save();done()});
$('#ed1').addEventListener('click',done);
const io=$('#eio');
$('#ek').addEventListener('click',()=>{const t=JSON.stringify(seq()),b=$('#ek');io.hidden=false;io.value=t;io.select();try{navigator.clipboard.writeText(t).then(()=>{b.textContent=tr('Copied','Copié');setTimeout(()=>b.textContent=tr('Copy as code','Copier en code'),1500)},()=>{})}catch(e){}});
$('#ei').addEventListener('click',()=>{if(io.hidden||!io.value.trim()||io.value===JSON.stringify(seq())){io.hidden=false;io.value='';io.placeholder=tr('Paste situation code here, then press Import code again.','Colle ici le code de la situation, puis appuie de nouveau sur Importer un code.');io.focus();return}
 try{const q=JSON.parse(io.value);if(!q||!Array.isArray(q.steps)||!q.steps.length||!FORM[q.fu]||!FORM[q.ft]||q.steps.some(s=>!Array.isArray(s.us)||s.us.length!==11||!Array.isArray(s.th)||s.th.length!==11||!Array.isArray(s.ball)))throw 0;
  q.n=String(q.n||'Imported situation').slice(0,80);q.steps=q.steps.map(s=>({us:s.us.map(cp),th:s.th.map(cp),ball:[+s.ball[0]||50,+s.ball[1]||50],c:String(s.c||'').slice(0,240)}));q.id=Date.now();st.custom.push(q);st.cs=st.custom.length-1;st.t=0;io.value='';io.hidden=true;save();refresh();syncEd()}
 catch(e){io.placeholder=tr('That code could not be read. Paste a code copied from this lab.','Ce code est illisible. Colle un code copié depuis ce labo.');io.value=''}});

/* ---------- situations list ---------- */
function sits(){
 const items=SITS.map((s,i)=>({id:'s'+i,n:s.n,d:s.d,cur:st.cs==null&&st.sit===i,num:i+1})).concat(st.custom.map((q,i)=>({id:'c'+i,n:q.n,d:`Your situation, ${q.steps.length} step${q.steps.length>1?'s':''}`,cur:st.cs===i,num:'★'})));
 $('#sits').innerHTML=items.map(o=>`<button class="sit" type="button" data-id="${o.id}" aria-current="${o.cur}"><span class="n">${o.num}</span><b>${esc(o.n)}</b><span>${esc(o.d)}</span></button>`).join('');
 $('#steps').innerHTML=FR.map((F,i)=>`<li><button type="button" data-i="${i}"><i>${i+1}</i>${esc(F.c||'')}</button></li>`).join('');
 $('#eb').textContent=seq()?tr('Edit this situation','Modifier cette situation'):tr('Edit as my own','Modifier en version perso');
}
$('#sits').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const id=b.dataset.id;if(st.edit)done();endQuiz();if(id[0]==='s'){st.cs=null;st.sit=+id.slice(1)}else st.cs=+id.slice(1);st.t=0;refresh();setPlay(true)});
$('#steps').addEventListener('click',e=>{const b=e.target.closest('button');if(b)go(+b.dataset.i)});

/* ---------- roles ---------- */
function roster(){const us=st.side==='us',T=us?US:TH,cur=us?st.sel:st.selT,back3=T.s.some(s=>s.type==='WB');
 ROOT.querySelectorAll('#rtab button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.s===st.side));
 $('#ros').innerHTML=T.s.map((s,i)=>{const key=s.type==='CB'?(back3?'CB3':'CB4'):s.type;return `<li class="${i===cur?'on':''}"><button class="lb" type="button" data-i="${i}">${esc(lab(T,i))}</button><select data-i="${i}" aria-label="Role for ${esc(lab(T,i))}">${COMPAT[key].map(r=>`<option value="${r}"${r===T.r[i]?' selected':''}>${esc(AR[r].n)}</option>`).join('')}</select></li>`}).join('')}
function zoneSvg(i,us){const pts=[];SITS.forEach(s=>ENG.frames(s,US,TH).forEach(F=>pts.push((us?F.us:F.th)[i])));const mx=pts.reduce((a,p)=>a+p.x,0)/pts.length,my=pts.reduce((a,p)=>a+p.y,0)/pts.length;
 let s=`<svg viewBox="-2 -2 109 72" role="img" aria-label="${tr('Where this role plays','Où joue ce rôle')}"><rect x="-2" y="-2" width="109" height="72" fill="var(--pitch)"/><g fill="none" stroke="rgba(255,255,255,.6)" stroke-width=".6"><rect x="0" y="0" width="105" height="68"/><line x1="52.5" y1="0" x2="52.5" y2="68"/><circle cx="52.5" cy="34" r="9.15"/><rect x="0" y="13.84" width="16.5" height="40.32"/><rect x="88.5" y="13.84" width="16.5" height="40.32"/></g>`;
 pts.forEach(p=>s+=`<circle cx="${p.x*1.05}" cy="${p.y*.68}" r="2.6" fill="${us?'#ffd84d':'#9fb4ff'}" fill-opacity=".38"/>`);
 return s+`<circle cx="${mx*1.05}" cy="${my*.68}" r="3.4" fill="#fff" stroke="#0d4a2e" stroke-width="1"/><text x="${us?104:1}" y="66" text-anchor="${us?'end':'start'}" font-size="4" fill="rgba(255,255,255,.85)">${us?'attacking →':'← attacking'}</text></svg>`}
function card(){const us=st.side==='us',T=us?US:TH,i=us?st.sel:st.selT,a=AR[T.r[i]],seq2=[];
 SITS.forEach(s=>ENG.frames(s,US,TH).forEach(F=>{const p=(us?F.us:F.th)[i];if(p.ph&&!seq2.some(q=>q[1]===p.ph))seq2.push([s.n,p.ph])}));
 $('#card').innerHTML=`<span class="k">${tr(`${us?'Your':'Their'} ${esc(lab(T,i))} in a ${esc(FORM[us?st.fu:st.ft].n)}`,`${us?'Ton':'Leur'} ${esc(lab(T,i))} dans un ${esc(FORM[us?st.fu:st.ft].n)}`)}</span><h3>${esc(a.n)}</h3><p style="margin:0">${esc(a.sum)}</p>
 <h4>${tr('With the ball','Avec le ballon')}</h4><ul>${a.wb.map(x=>`<li>${esc(x)}</li>`).join('')}</ul><h4>${tr('Without the ball','Sans le ballon')}</h4><ul>${a.wo.map(x=>`<li>${esc(x)}</li>`).join('')}</ul><h4>${tr('In transition','En transition')}</h4><p style="margin:0">${esc(a.tr)}</p>
 <div class="chips">${a.x.map(x=>`<span>${esc(x)}</span>`).join('')}</div>
 <div class="zm"><div><h4 style="margin-top:0">${tr('Where he plays','Où il joue')}</h4>${zoneSvg(i,us)}<p class="mut" style="font-size:13px;margin:6px 0 0">${tr('Every position across the eight built-in situations; white dot: average.','Toutes ses positions dans les huit situations intégrées ; point blanc : moyenne.')}</p></div><div><h4 style="margin-top:0">${tr('His key actions','Ses actions clés')}</h4><ul class="seq">${seq2.slice(0,7).map(([n,p])=>`<li><b>${esc(n)}${tr(':',' :')}</b> ${esc(p)}</li>`).join('')||`<li>${tr('Mostly holds his position in these situations.','Tient surtout sa position dans ces situations.')}</li>`}</ul></div></div>`}
function select(i){if(st.side==='us')st.sel=i;else st.selT=i;roster();card();if(st.quiz&&!st.quiz.g)quizStart(st.quiz.k);render.last=-1;render()}
$('#rtab').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;st.side=b.dataset.s;roster();card()});
$('#ros').addEventListener('click',e=>{const b=e.target.closest('button.lb');if(b)select(+b.dataset.i)});
$('#ros').addEventListener('change',e=>{const s=e.target.closest('select');if(!s)return;const i=+s.dataset.i,us=st.side==='us';rolesOf(us?st.fu:st.ft,us)[i]=s.value;if(us)st.sel=i;else st.selT=i;build();sits();roster();card();render.last=-1;render()});

function refresh(){build();sits();roster();card();const q=seq();$('#h1').textContent=q?q.n:tr(`${FORM[st.fu].n} against ${FORM[st.ft].n}: ${SITS[st.sit].n.toLowerCase()}`,`${FORM[st.fu].n} contre ${FORM[st.ft].n} : ${SITS[st.sit].n.toLowerCase()}`);$('#fu').value=st.fu;$('#ft').value=st.ft;render.last=-1;render()}
$('#fu').addEventListener('change',e=>{const q=seq();if(q){q.fu=e.target.value;save()}st.fu=e.target.value;st.t=0;endQuiz();refresh()});
$('#ft').addEventListener('change',e=>{const q=seq();if(q){q.ft=e.target.value;save()}st.ft=e.target.value;st.t=0;endQuiz();refresh()});
addEventListener('ardoise:route',e=>{if(e.detail.app!=='lab')return;const m=('#'+ARDOISE.param('lab')).match(/^#(\d+)-(\d+)$/);if(m&&FORM[m[1]]&&FORM[m[2]]){st.cs=null;st.fu=m[1];st.ft=m[2];st.t=0;refresh()}});
pitch();refresh();st.t=1.45;render();
}
