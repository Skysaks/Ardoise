/* Palette de commandes (Ctrl K / ⌘ K) : aller partout en trois frappes, y compris « 352 v 4231 ». */
{
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=s=>String(s).normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
const dlg=document.getElementById('palette'),inp=document.getElementById('pal-q'),list=document.getElementById('pal-l');
const go=h=>{if(location.hash===h)window.dispatchEvent(new HashChangeEvent('hashchange'));else location.hash=h};
const click=(h,sel)=>{go(h);setTimeout(()=>{const b=document.querySelector(sel);if(b)b.click()},80)};
const fk=s=>{const k=s.replace(/[^0-9a-z]/gi,'').toLowerCase();return F.find(f=>f.k===k)||F.find(f=>f.n.replace(/[^0-9a-z]/gi,'').toLowerCase()===k)};

function items(){
 const I=[
  {g:'Go to',t:'Home',h:'#home'},{g:'Go to',t:'Forecasts',h:'#matchday',k:'predictions table probabilities'},{g:'Go to',t:'Tactics',h:'#coach',k:'formation counter plan'},
  {g:'Go to',t:'Movement lab',h:'#lab',k:'animation roles runs'},{g:'Go to',t:'Studio',h:'#studio',k:'content slides video'},{g:'Go to',t:'Match notebook',h:'#notes',k:'tag live analysis report half-time'},{g:'Tool',t:'Notebook demo match',h:'#notes-demo',k:'example report'},{g:'Go to',t:'Academy',h:'#academy',k:'learn course lessons analyst coach manager'},
  {g:'Tool',t:'Innovation lab',run:()=>{go('#coach');setTimeout(()=>{const t=document.getElementById('innov');if(t)t.scrollIntoView()},120)},k:'roles innovations inverted full-back false 9 press'},
  {g:'3D',t:'Movement in the 3D stadium',run:()=>click('#lab','#app-lab [data-view3d=on]'),k:'three stadium camera'},
  {g:'3D',t:'Player’s-eye camera',run:()=>{click('#lab','#app-lab [data-view3d=on]');setTimeout(()=>{const b=document.querySelector('#app-lab [data-cam=pov]');if(b)b.click()},200)},k:'pov first person'},
  {g:'3D',t:'Overload terrain',run:()=>click('#coach','#app-coach [data-terrain=on]'),k:'zones columns tactics'},
  {g:'3D',t:'Season skyline',run:()=>{go('#matchday');setTimeout(()=>{const b=document.querySelector('#app-matchday [data-sky=on]');if(b){b.click();b.scrollIntoView({block:'center'})}},120)},k:'heatmap positions bars'},
  {g:'Tool',t:'Add the latest results',run:()=>{go('#matchday');setTimeout(()=>{const t=document.getElementById('imp-txt');if(t){t.scrollIntoView({block:'center'});t.focus()}},120)},k:'import scores update'},
  {g:'Tool',t:'What if? Replay the season',run:()=>{go('#matchday');setTimeout(()=>{const t=document.getElementById('whatif');if(t)t.scrollIntoView()},120)},k:'scenario simulate result lock'},
  {g:'Tool',t:'How good is the model?',run:()=>{go('#matchday');setTimeout(()=>{const t=document.getElementById('eval');if(t)t.scrollIntoView()},120)},k:'evaluation calibration log loss'},
 ];
 DATA.forEach(L=>{I.push({g:'League',t:L.name,h:'#matchday-'+L.key});(L.teams||[]).forEach(t=>I.push({g:'Club',t:t.name,s:L.name,k:t.full+' '+t.abbr,run:()=>{go('#matchday-'+L.key);setTimeout(()=>{const s=document.getElementById('cl-sel');if(s){s.value=t.abbr;s.dispatchEvent(new Event('change'));document.getElementById('club').scrollIntoView()}},200)}}))});
 F.forEach(f=>I.push({g:'System',t:f.n,s:'Tactics',h:'#coach-'+f.k+'-442'}));
 SITS.forEach((s,i)=>I.push({g:'Situation',t:s.n,s:'Movement',run:()=>{go('#lab');setTimeout(()=>{const b=document.querySelector(`#app-lab #sits [data-id="s${i}"]`);if(b)b.click()},90)}}));
 INNOV.list.forEach(m=>I.push({g:'Innovation',t:m.n,s:'Tactics',k:m.tag+' '+INNOV.cat[m.cat],run:()=>{go('#coach');setTimeout(()=>ARDOISE.innov&&ARDOISE.innov(m.k),120)}}));
 ACAD.modules.forEach((m,mi)=>m.lessons.forEach(l=>I.push({g:'Lesson',t:l.t,s:`Academy · ${m.n}`,k:l.key.join(' '),h:'#academy-'+l.id})));
 I.push({g:'Academy',t:'Final check',h:'#academy-exam',k:'exam quiz test certificate'});
 I.push({g:'Academy',t:'Pitch drills',h:'#academy-practice',k:'practice exercise free man overload'},{g:'Academy',t:'Match situations',h:'#academy-cases',k:'cases decisions scenario half-time'},{g:'Academy',t:'Key terms',h:'#academy-words',k:'glossary flashcards vocabulary'},{g:'Academy',t:'Review my mistakes',h:'#academy-review',k:'missed questions'});
 ACAD.glossary.forEach(g=>I.push({g:'Term',t:g.t,s:'Academy',k:g.d,h:'#academy-words'}));
 document.querySelectorAll('#app-studio #tp [data-t]').forEach(b=>I.push({g:'Template',t:b.textContent.trim().split('\n')[0],s:'Studio',run:()=>click('#studio',`#app-studio #tp [data-t="${b.dataset.t}"]`)}));
 [['why','Why this forecast?','explain step by step poisson expected goals pourquoi comprendre'],['models','Models lab','compare models dixon coles elo ensemble log loss modèles comparer'],['stakes',"What's at stake",'stakes leverage swing round enjeux journée match décisif'],['lines','Points lines','points needed safety title threshold 40 points maintien lignes seuil'],['luck','Luck table','luck expected points xpts chance points attendus'],['pressure','Pressure calendar','pressure calendar rotation fixtures schedule stakes calendrier pression rotation planning'],['duel','Calibration duel','game play guess brier calibration jeu duel deviner']].forEach(([id,t,k])=>I.push({g:'Tool',t,k,run:()=>{close();go('#matchday');setTimeout(()=>{const e=document.getElementById(id);if(e)e.scrollIntoView()},160)}}));
 I.push({g:'Tool',t:'Team talk: present to the squad',run:()=>{close();ARDOISE.present&&ARDOISE.present()},k:'presenter mode slides meeting briefing causerie présentation réunion'});
 I.push({g:'Tool',t:ARDOISE.lang==='fr'?'Switch to English':'Passer en français',run:()=>ARDOISE.setLang(ARDOISE.lang==='fr'?'en':'fr'),k:'language langue english français anglais'});
 /* En français, titres et groupes passent par le traducteur ; l’anglais reste dans les mots-clés pour la recherche. */
 if(ARDOISE.lang==='fr'&&ARDOISE.tx){const T=x=>{if(!x)return x;const v=ARDOISE.tx(x);return v==null?x:v};I.forEach(i=>{const t0=i.t;i.t=T(i.t);i.g=T(i.g);if(i.s)i.s=T(i.s.replace(/^Academy · /,'Académie · '));i.k=(i.k||'')+' '+t0})}
 return I;
}
let ALL=null,cur=[],sel=0;
const ALIAS={barca:'barcelona',barça:'barcelona',real:'real madrid',atleti:'atletico',spurs:'tottenham','man utd':'man united',utd:'united',city:'man city',psg:'paris saint',om:'marseille',ol:'lyon',bayern:'bayern',bvb:'dortmund',inter:'inter',juve:'juventus',milan:'milan',gladbach:'monchengladbach',wolves:'wolverhampton',forest:'nottingham'};
const alias=q=>{let n=norm(q).trim();Object.keys(ALIAS).forEach(k=>{if(n===norm(k)||n.split(/\s+/).includes(norm(k)))n=n.replace(new RegExp('\\b'+norm(k)+'\\b'),ALIAS[k])});return n};
function match(q){
 const m=q.match(/^\s*([0-9a-z-]+)\s*(?:v|vs|versus|against|contre|x)\s*([0-9a-z-]+)\s*$/i);
 const out=[];
 if(m){const a=fk(m[1]),b=fk(m[2]);if(a&&b){out.push({g:ARDOISE.tr('Match-up','Duel'),t:ARDOISE.tr(`${a.n} against ${b.n}`,`${a.n} contre ${b.n}`),s:ARDOISE.tr('Tactics','Tactique'),h:`#coach-${a.k}-${b.k}`});if(FORM[a.k]&&FORM[b.k])out.push({g:ARDOISE.tr('Match-up','Duel'),t:ARDOISE.tr(`${a.n} against ${b.n}, animated`,`${a.n} contre ${b.n}, animé`),s:ARDOISE.tr('Movement','Mouvement'),h:`#lab-${a.k}-${b.k}`})}}
 const w=alias(q).split(/\s+/).filter(Boolean);
 if(!w.length)return out.concat(ALL.filter(i=>i.g!=='Club'&&i.g!=='System').slice(0,14));
 const sc=ALL.map(i=>{const hay=norm(i.t+' '+(i.s||'')+' '+(i.k||'')+' '+i.g),t=norm(i.t);let s=0;for(const x of w){const p=hay.indexOf(x);if(p<0)return null;s+=(t.startsWith(x)?3:t.includes(x)?2:1)}return{i,s}}).filter(Boolean).sort((a,b)=>b.s-a.s).slice(0,30).map(o=>o.i);
 return out.concat(sc);
}
function draw(){
 list.innerHTML=cur.length?cur.map((i,n)=>`<li role="option" id="pal-${n}" aria-selected="${n===sel}" data-n="${n}"><span class="pg">${esc(i.g)}</span><b>${esc(i.t)}</b>${i.s?`<span class="ps">${esc(i.s)}</span>`:''}</li>`).join(''):'<li class="none">Nothing found. Try a club, a system such as 3-5-2, or “433 v 442”.</li>';
 inp.setAttribute('aria-activedescendant',cur.length?'pal-'+sel:'');
 const a=list.querySelector('[aria-selected=true]');if(a)a.scrollIntoView({block:'nearest'});
}
function open(){ALL=ALL||items();inp.value='';sel=0;cur=match('');draw();try{dlg.showModal()}catch(e){dlg.setAttribute('open','')}inp.focus()}
function close(){try{dlg.close()}catch(e){dlg.removeAttribute('open')}}
function run(i){if(!i)return;close();if(i.run)i.run();else go(i.h)}
inp.addEventListener('input',()=>{sel=0;cur=match(inp.value);draw()});
inp.addEventListener('keydown',e=>{
 if(e.key==='ArrowDown'){e.preventDefault();sel=Math.min(cur.length-1,sel+1);draw()}
 else if(e.key==='ArrowUp'){e.preventDefault();sel=Math.max(0,sel-1);draw()}
 else if(e.key==='Enter'){e.preventDefault();run(cur[sel])}
});
list.addEventListener('click',e=>{const li=e.target.closest('[data-n]');if(li)run(cur[+li.dataset.n])});
dlg.addEventListener('click',e=>{if(e.target===dlg)close()});
addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();dlg.open?close():open()}else if(e.key==='/'&&!e.target.closest('input,textarea,select,[contenteditable]')&&!dlg.open){e.preventDefault();open()}});
addEventListener('ardoise:palette',open);
const kb=document.getElementById('pal-btn');if(kb)kb.addEventListener('click',open);
if(/Mac|iPhone|iPad/.test(navigator.platform||''))document.querySelectorAll('kbd.mk').forEach(k=>k.textContent='⌘ K');
}
