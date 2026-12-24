/* Accueil : stade 3D vivant en fond (situations du laboratoire jouées en boucle) et l'essentiel de la saison. */
{
const ROOT=document.getElementById('app-home');const $=s=>ROOT.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pc=x=>x<.005?'<1%':x>.995?'>99%':Math.round(x*100)+'%';
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const PAIRS=[['433','442'],['4231','433'],['352','4231'],['433','532'],['3421','442'],['442','433']];

/* ---------- héros 3D ---------- */
let S=null,FR=[],t=0,pair=0,sit=0,raf=0,lastTs=0,lab='';
const team=(k,us)=>({us,s:FORM[k].s,r:FORM[k].s.map(x=>x.role)});
const tag=(T,i)=>{const s=T.s[i];return s.type==='CB'?'CB':s.type==='FB'?(s.y<50?'LB':'RB'):s.type==='WB'?(s.y<50?'LWB':'RWB'):s.type==='W'?(s.y<50?'LW':'RW'):s.type};
function load(){
 const [a,b]=PAIRS[pair%PAIRS.length],US=team(a,true),TH=team(b,false),St=SITS[sit%SITS.length];
 FR=ENG.frames(St,US,TH);t=0;
 lab={us:US.s.map((_,i)=>tag(US,i)),th:TH.s.map((_,i)=>tag(TH,i))};
 const cap=$('#hero-cap');cap.innerHTML=(ARDOISE.lang==='fr'?`En direct : ${esc(St.n.toLowerCase())}, ${esc(FORM[a].n)} contre ${esc(FORM[b].n)} · <a href="#lab-${a}-${b}">ouvrir dans le labo</a>`:`Live: ${esc(St.n.toLowerCase())}, ${esc(FORM[a].n)} against ${esc(FORM[b].n)} · <a href="#lab-${a}-${b}">open in the lab</a>`);
}
const ease=f=>f<.5?2*f*f:1-((-2*f+2)**2)/2,lerp=(a,b,f)=>a+(b-a)*f;
function frame(){
 const n=FR.length,k=Math.min(n-2,Math.floor(t)),f=t-k,e=ease(Math.min(1,f)),A=FR[k],B=FR[k+1],fb=Math.min(1,f/.55);
 const mk=(a,b)=>a.map((p,j)=>({x:lerp(p.x,b[j].x,e),y:lerp(p.y,b[j].y,e)}));
 const bd=Math.hypot((B.ball[0]-A.ball[0])*1.05,(B.ball[1]-A.ball[1])*.68);
 S.setFrame({us:mk(A.us,B.us),th:mk(A.th,B.th),ball:[lerp(A.ball[0],B.ball[0],fb),lerp(A.ball[1],B.ball[1],fb),fb<1?Math.sin(Math.PI*fb)*Math.max(0,bd-14)*.14:0],sel:null,labelsUs:lab.us,labelsTh:lab.th,arrows:[]});
}
function tick(ts){
 raf=0;if(ROOT.hidden||!S)return;
 const dt=lastTs?Math.min(.1,(ts-lastTs)/1000):0;lastTs=ts;t+=dt/2.2;
 if(t>=FR.length-1+.6){sit++;if(sit%2===0)pair++;load()}
 frame();raf=requestAnimationFrame(tick);
}
function start(){
 if(!S){S=A3D.Stadium($('#hero3d'),{cam:'low',auto:true,noOrbit:true,fov:34});if(!S)return;S.setView(.62,.16,50);load()}
 if(reduce){frame();return}
 if(!raf){lastTs=0;raf=requestAnimationFrame(tick)}
}

/* ---------- l'essentiel de la saison ---------- */
function now(){
 if(!DATA.length||!DATA[0].T)return;
 const day=d=>new Date(d+'T12:00:00').toLocaleDateString(ARDOISE.lang==='fr'?'fr-FR':'en-GB',{day:'numeric',month:'short'});
 const cards=DATA.map(L=>{
  const T=[...L.T].sort((a,b)=>b.title-a.title),f=T[0];
  let close=null;L.f.forEach(x=>{const m=L.P[L.idx[x[0]]][L.idx[x[1]]],g=Math.abs(m.h-m.a);if(!close||g<close.g)close={x,m,g}});
  return `<a class="nowc" href="#matchday-${L.key}"><span class="lg">${esc(L.name)}</span><b>${esc(f.name)}</b><span class="big">${pc(f.title)}</span><span class="mut">title chance · next ${esc(T[1].name)} ${pc(T[1].title)}</span>${close?`<span class="cl">Closest next: ${esc(L.T[L.idx[close.x[0]]].name)} v ${esc(L.T[L.idx[close.x[1]]].name)}</span>`:''}</a>`});
 const as=DATA.map(L=>L.asOf).sort().pop();
 $('#now').innerHTML=cards.join('');
 $('#home-foot').textContent=`Works offline as a single file. Results to ${day(as)}${DATA.some(L=>L.source==='snapshot')?' (feed snapshot)':' (open data, public domain)'}; every remaining fixture simulated 10,000 times.`;
}
function poll(){if(DATA.length&&DATA[0].T){now();return}setTimeout(poll,120)}

$('#hero-k').addEventListener('click',()=>window.dispatchEvent(new CustomEvent('ardoise:palette')));
addEventListener('ardoise:route',e=>{if(e.detail.app==='home'){start();now()}});
const io=new IntersectionObserver(es=>{if(es[0].isIntersecting&&!ROOT.hidden)start()});io.observe($('#hero3d'));
if(!ROOT.hidden)start();
poll();
}
