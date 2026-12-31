{
const D=DATA,byKey={};D.forEach(x=>byKey[x.key]=x);
const ROOT=document.getElementById('app-matchday');const $=s=>ROOT.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pc=x=>Math.round(x*100),tr=ARDOISE.tr,FRL=ARDOISE.lang==='fr';
const fp=x=>x<.005?'<1%':x>.995?'>99%':Math.round(x*100)+'%';
const ord=n=>FRL?n+(n===1?'er':'e'):n+(n%10===1&&n%100!==11?'st':n%10===2&&n%100!==12?'nd':n%10===3&&n%100!==13?'rd':'th');
const tri=(h,d,a,c)=>`<div class="tri ${c||''}"><i style="flex:${h} 1 0;background:var(--g)"></i><i style="flex:${d} 1 0;background:var(--dr)"></i><i style="flex:${a} 1 0;background:var(--aw)"></i></div>`;
const when=iso=>new Date(iso).toLocaleString(ARDOISE.lang==='fr'?'fr-FR':'en-GB',{weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
const shade=v=>v>0?`color-mix(in oklab,var(--g) ${Math.round(Math.sqrt(v)*100)}%,var(--card))`:'var(--card)';
const day=d=>new Date(d+'T12:00:00').toLocaleDateString(ARDOISE.lang==='fr'?'fr-FR':'en-GB',{day:'numeric',month:'short',year:'numeric'});
const FD=getComputedStyle(document.documentElement).getPropertyValue('--f-display').trim()||'sans-serif',FT=getComputedStyle(document.documentElement).getPropertyValue('--f-text').trim()||'sans-serif';
const zone=(L,p)=>p<L.top?'zt':p>=L.N-L.drop?'zd':(L.po&&p===L.N-L.drop-1)?'zp':'';
let L=null,dlNs=null,cardBlob=null,sky=null,skyOn=false;const lab={h:0,a:1};
ARDOISE.host('downloads').then(n=>{dlNs=n});

function head(){
 const T=[...L.T].sort((a,b)=>b.title-a.title),f=T[0],s=T[1],ns=L.T.map(t=>t.n);
 $('#h1').textContent=f.title>=.4?tr(`${f.name} finish top in ${pc(f.title)}% of 10,000 simulated seasons`,`${f.name} termine en tête dans ${pc(f.title)} % des 10 000 saisons simulées`):tr(`An open race: ${f.name} finish top in only ${pc(f.title)}% of 10,000 simulated seasons`,`Course ouverte : ${f.name} ne termine en tête que dans ${pc(f.title)} % des 10 000 saisons simulées`);
 {const g=Math.min(...ns)===Math.max(...ns)?Math.min(...ns):Math.min(...ns)+tr(' to ',' à ')+Math.max(...ns);$('#sub').textContent=tr(`${L.name} ${L.season||''}, ${g} games played. Results to ${day(L.asOf)}${L.imported?`, including ${L.imported} you added`:''}; ${L.cal.length} fixtures left to play, each simulated from the official calendar.`,`${L.name} ${L.season||''}, ${g} journées jouées. Résultats au ${day(L.asOf)}${L.imported?`, dont ${L.imported} ajouté(s) par toi`:''} ; ${L.cal.length} matchs restants, chacun simulé selon le calendrier officiel.`)}
 $('#asof').textContent=day(L.asOf);
 const c4=L.T.filter(t=>t.top4>=.2&&t.top4<=.8).length,cd=L.T.filter(t=>t.drop+t.po*.5>=.25).length;
 const k=[[fp(f.title),tr(`${f.name}'s title chance`,`chance de titre de ${f.name}`)],[fp(s.title),tr(`${s.name}, the nearest challenger`,`${s.name}, le premier poursuivant`)],[c4,tr(`clubs with a 20–80% shot at the top ${L.top}`,`clubs entre 20 et 80 % de chances de finir dans le top ${L.top}`)],[cd,tr(`clubs facing a 1-in-4 or worse drop risk`,`clubs avec au moins une chance sur quatre de descendre`)]];
 $('#kf').innerHTML=k.map(x=>`<div><b>${esc(x[0])}</b><span>${esc(x[1])}</span></div>`).join('');
 ROOT.querySelectorAll('#lg button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===L.key));
}

function heat(){
 const T=[...L.T].sort((a,b)=>b.mean-a.mean),N=L.N,ps=[...Array(N).keys()];
 $('#hh').textContent=tr(`Where every ${L.name} club finishes, across 10,000 seasons`,`Où finit chaque club de ${L.name}, sur 10 000 saisons`);
 let h=`<thead><tr><th class="t">Club</th>${ps.map(p=>`<th class="${zone(L,p)}" scope="col">${p+1}</th>`).join('')}<th class="p">${tr('Proj. pts','Pts proj.')}</th></tr></thead><tbody>`;
 h+=T.map(t=>`<tr><th class="t" scope="row">${esc(t.name)}</th>${ps.map(p=>{const v=t.pos[p],dark=Math.sqrt(v)>.55;return `<td class="c" style="background:${shade(v)};${dark?'color:var(--bg);font-weight:650':''}" title="${esc(tr(`${t.name}: ${ord(p+1)} in ${(v*100).toFixed(1)}% of seasons`,`${t.name} : ${ord(p+1)} dans ${(v*100).toFixed(1)} % des saisons`))}">${v>=.01?pc(v):''}</td>`}).join('')}<td class="p">${Math.round(t.mean)}</td></tr>`).join('');
 $('#hm').innerHTML=h+'</tbody>';
 $('#hkey').innerHTML=`<span>${tr('Chance','Probabilité')}<span class="ramp">${[.01,.05,.15,.35,.7].map(v=>`<b style="background:${shade(v)}"></b>`).join('')}</span>${tr('1% to 70%+ (square-root scale, so small chances stay visible; numbers in %)','de 1 % à 70 %+ (échelle en racine carrée pour garder visibles les petites chances ; valeurs en %)')}</span><span><i style="background:var(--g)"></i>Top ${L.top}</span>${L.po?`<span><i style="background:color-mix(in srgb,var(--acc) 40%,transparent)"></i>${tr('Relegation play-off','Barrage de relégation')}</span>`:''}<span><i style="background:var(--acc)"></i>${tr('Relegation','Relégation')}</span>`;
}

function fixtures(){
 const F=L.f,t0=Math.min(...F.map(f=>Date.parse(f[2])));
 const S=F.filter(f=>Date.parse(f[2])<t0+6*864e5).sort((a,b)=>Date.parse(a[2])-Date.parse(b[2]));
 const rows=S.map(f=>{const i=L.idx[f[0]],j=L.idx[f[1]],m=L.P[i][j],fd=f[3]!=null?[f[3]/100,f[4]/100,f[5]/100]:null,df=fd?[m.h-fd[0],m.d-fd[1],m.a-fd[2]]:[0,0,0];let k=0;df.forEach((v,x)=>{if(Math.abs(v)>Math.abs(df[k]))k=x});return{f,i,j,m,fd,k,g:df[k]}});
 const feed=rows.some(r=>r.fd);
 let big=0;rows.forEach((r,x)=>{const a=feed?Math.abs(r.g):Math.max(r.m.h,r.m.a),b=feed?Math.abs(rows[big].g):Math.max(rows[big].m.h,rows[big].m.a);if(feed?a>b:Math.abs(r.m.h-r.m.a)<Math.abs(rows[big].m.h-rows[big].m.a))big=x});
 $('#fx').innerHTML=rows.map((r,x)=>{const H=L.T[r.i].name,A=L.T[r.j].name,tg=FRL?['victoire '+H,'le nul','victoire '+A][r.k]:[H+' win','a draw',A+' win'][r.k],n=Math.round(Math.abs(r.g)*100);
  let e;
  if(r.fd)e=(n<3?tr('In line with the feed','Conforme au flux'):`${tr('Model','Modèle')} <b>${r.g>0?'+':'−'}${n} pp</b> ${tr('on','sur')} ${esc(tg)}`)+`<br><span class="mut">${tr('Feed','Flux')} ${Math.round(r.f[3])} / ${Math.round(r.f[4])} / ${Math.round(r.f[5])}</span>`;
  else{const s=stats(r.m);e=`${tr('Likeliest','Le plus probable')} <b>${s.best[0]}–${s.best[1]}</b><br><span class="mut">xG ${r.m.lh.toFixed(1)} – ${r.m.la.toFixed(1)}</span>`}
  return `<button class="fr" type="button" data-h="${r.i}" data-a="${r.j}"><span class="when">${esc(when(r.f[2]))}</span><span class="m">${esc(H)} <span class="v">v</span> ${esc(A)}</span><span class="bars">${tri(r.m.h,r.m.d,r.m.a)}${r.fd?tri(...r.fd,'th'):''}<span class="lbl"><span>${pc(r.m.h)}%</span><span>${pc(r.m.d)}%</span><span>${pc(r.m.a)}%</span></span></span><span class="edge${x===big&&feed?' big':''}">${e}</span></button>`}).join('');
 if(!rows.length){$('#fxn').textContent=tr('No fixtures left in the calendar.','Plus aucun match au calendrier.');return rows}
 const b=rows[big];
 if(feed){const bt=FRL?['victoire '+L.T[b.i].name,'le nul','victoire '+L.T[b.j].name][b.k]:[L.T[b.i].name+' win','a draw',L.T[b.j].name+' win'][b.k];
  $('#fxn').innerHTML=tr(`<b>Biggest disagreement:</b> ${esc(L.T[b.i].name)} v ${esc(L.T[b.j].name)}. The model gives ${esc(bt)} ${pc([b.m.h,b.m.d,b.m.a][b.k])}%, the feed ${pc(b.fd[b.k])}%. (pp = percentage points.) The model only knows results; the feed may also price injuries, line-ups and chance quality, so a gap is a question worth asking, not an edge to bet on.`,`<b>Plus gros désaccord :</b> ${esc(L.T[b.i].name)} v ${esc(L.T[b.j].name)}. Le modèle donne ${esc(bt)} à ${pc([b.m.h,b.m.d,b.m.a][b.k])} %, le flux à ${pc(b.fd[b.k])} %. (pp = points de pourcentage.) Le modèle ne connaît que les résultats ; le flux peut aussi intégrer blessures, compositions et qualité des occasions : un écart est une question à poser, pas un avantage à parier.`)}
 else $('#fxn').innerHTML=tr(`<b>Closest call:</b> ${esc(L.T[b.i].name)} v ${esc(L.T[b.j].name)}, ${pc(b.m.h)}% against ${pc(b.m.a)}% with a ${pc(b.m.d)}% draw. Fixtures from the official calendar, round of ${esc(day(S[0][2].slice(0,10)))}.`,`<b>Le plus serré :</b> ${esc(L.T[b.i].name)} v ${esc(L.T[b.j].name)}, ${pc(b.m.h)} % contre ${pc(b.m.a)} %, avec ${pc(b.m.d)} % de nul. Matchs du calendrier officiel, journée du ${esc(day(S[0][2].slice(0,10)))}.`);
 return rows;
}

function sel(){const o=[...L.T.keys()].sort((a,b)=>L.T[a].name.localeCompare(L.T[b].name)).map(i=>`<option value="${i}">${esc(L.T[i].name)}</option>`).join('');$('#hs').innerHTML=o;$('#as').innerHTML=o}
function stats(m){let o=0,bt=0,best=[0,0],bv=0;m.m.forEach((r,i)=>r.forEach((v,j)=>{if(i+j>=3)o+=v;if(i&&j)bt+=v;if(v>bv){bv=v;best=[i,j]}}));return{o,bt,best,bv}}
function renderLab(){
 const m=L.P[lab.h][lab.a],H=L.T[lab.h],A=L.T[lab.a],s=stats(m);
 $('#hs').value=lab.h;$('#as').value=lab.a;
 const fd=L.f.find(f=>f[0]===H.abbr&&f[1]===A.abbr&&f[3]!=null),nx=L.cal.find(c=>c.h===L.teams.findIndex(t=>t.abbr===H.abbr)&&c.a===L.teams.findIndex(t=>t.abbr===A.abbr));
 $('#lr').innerHTML=`<div class="big3"><div><b>${pc(m.h)}%</b><span>${tr(esc(H.name)+' win','Victoire '+esc(H.name))}</span></div><div><b>${pc(m.d)}%</b><span>${tr('Draw','Nul')}</span></div><div><b>${pc(m.a)}%</b><span>${tr(esc(A.name)+' win','Victoire '+esc(A.name))}</span></div></div>${tri(m.h,m.d,m.a,'xl')}
 <dl class="facts"><div><dt>${tr('Expected goals','Buts attendus')}</dt><dd>${m.lh.toFixed(2)} – ${m.la.toFixed(2)}</dd></div><div><dt>${tr('Most likely score','Score le plus probable')}</dt><dd>${s.best[0]}–${s.best[1]} (${pc(s.bv)}%)</dd></div><div><dt>${tr('Over 2.5 goals','Plus de 2,5 buts')}</dt><dd>${pc(s.o)}%</dd></div><div><dt>${tr('Both teams score','Les deux équipes marquent')}</dt><dd>${pc(s.bt)}%</dd></div><div><dt>${tr(esc(H.name)+' clean sheet','Clean sheet '+esc(H.name))}</dt><dd>${pc(m.m.reduce((a,r)=>a+r[0],0))}%</dd></div><div><dt>${fd?tr('Feed for this fixture','Flux pour ce match'):tr('Strength gap','Écart de force')}</dt><dd>${fd?`${Math.round(fd[3])} / ${Math.round(fd[4])} / ${Math.round(fd[5])}`:`${(H.str-A.str>=0?'+':'−')+Math.abs(H.str-A.str).toFixed(2)} ${tr('goals/game','but(s)/match')}`}</dd></div><div><dt>${tr('Scheduled','Programmé')}</dt><dd>${nx?esc(when(nx.d.length>10?nx.d+':00':nx.d+'T15:00:00')):tr('Already played or not in the calendar','Déjà joué ou absent du calendrier')}</dd></div></dl>`;
 $('#sgc').textContent=tr(`Scoreline chances (%): ${H.name} goals down, ${A.name} goals across`,`Probabilité de chaque score (%) : buts de ${H.name} en lignes, buts de ${A.name} en colonnes`);
 let g='<div></div>'+[0,1,2,3,4,5].map(j=>`<div class="h">${j}</div>`).join('');
 for(let i=0;i<6;i++){g+=`<div class="h">${i}</div>`;for(let j=0;j<6;j++){const v=m.m[i][j],dk=Math.sqrt(v/s.bv)>.75;g+=`<div class="${i===s.best[0]&&j===s.best[1]?'best':''}" style="background:${shade(v/s.bv*.6)};${dk?'color:var(--bg)':''}" title="${esc(`${H.name} ${i}–${j} ${A.name}: ${(v*100).toFixed(1)}%`)}">${v>=.005?(v*100).toFixed(v>=.1?0:1):''}</div>`}}
 $('#sg').innerHTML=g;$('#ct').hidden=true;why();
}
function setLab(h,a){lab.h=h;lab.a=a===h?(h+1)%L.N:a;renderLab()}
function summary(){const m=L.P[lab.h][lab.a],H=L.T[lab.h].name,A=L.T[lab.a].name,s=stats(m);return tr(`${H} v ${A} (${L.name}). Model: ${H} ${pc(m.h)}%, draw ${pc(m.d)}%, ${A} ${pc(m.a)}%. Most likely score ${s.best[0]}–${s.best[1]}, expected goals ${m.lh.toFixed(1)}–${m.la.toFixed(1)}. Ardoise forecast, results to ${day(L.asOf)}.`,`${H} v ${A} (${L.name}). Modèle : ${H} ${pc(m.h)} %, nul ${pc(m.d)} %, ${A} ${pc(m.a)} %. Score le plus probable ${s.best[0]}–${s.best[1]}, buts attendus ${m.lh.toFixed(1)}–${m.la.toFixed(1)}. Prévision Ardoise, résultats au ${day(L.asOf)}.`)}

function card(){
 const m=L.P[lab.h][lab.a],H=L.T[lab.h].name,A=L.T[lab.a].name,s=stats(m),c=document.createElement('canvas');c.width=1080;c.height=1350;const x=c.getContext('2d'),F=FT;
 x.fillStyle='#0d4a2e';x.fillRect(0,0,1080,1350);x.strokeStyle='rgba(255,255,255,.13)';x.lineWidth=4;x.strokeRect(56,56,968,1238);x.beginPath();x.moveTo(56,600);x.lineTo(1024,600);x.stroke();
 const fit=(t,max,sz,w)=>{do{x.font=`${w} ${sz}px ${F}`;sz-=4}while(x.measureText(t).width>max&&sz>30)};
 x.fillStyle='rgba(255,255,255,.78)';x.font=`500 34px ${F}`;x.fillText(`${L.name} · ${tr('model forecast','prévision du modèle')}`,110,170);
 const fitD=(t,max,sz)=>{do{x.font=`700 ${sz}px ${FD}`;sz-=4}while(x.measureText(t).width>max&&sz>30)};x.fillStyle='#fff';fitD(H.toUpperCase(),860,118);x.fillText(H.toUpperCase(),110,320);x.fillStyle='rgba(255,255,255,.6)';x.font=`500 40px ${F}`;x.fillText('v',110,395);x.fillStyle='#fff';fitD(A.toUpperCase(),860,118);x.fillText(A.toUpperCase(),110,500);
 const P=[[m.h,tr('Home win','Victoire dom.'),'#3ccf80'],[m.d,tr('Draw','Nul'),'#c9d2cc'],[m.a,tr('Away win','Victoire ext.'),'#8fa8f5']];
 P.forEach((p,i)=>{const cx=110+i*300;x.fillStyle=p[2];x.font=`700 116px ${FD}`;x.fillText(pc(p[0])+'%',cx,790);x.fillStyle='rgba(255,255,255,.78)';x.font=`500 34px ${F}`;x.fillText(p[1],cx,845)});
 let bx=110;P.forEach(p=>{const w=860*p[0];x.fillStyle=p[2];x.fillRect(bx,900,Math.max(0,w-4),26);bx+=w});
 x.fillStyle='#fff';x.font=`700 44px ${F}`;x.fillText(`${tr('Most likely score','Score le plus probable')} ${s.best[0]}–${s.best[1]}`,110,1040);
 x.fillStyle='rgba(255,255,255,.82)';x.font=`500 36px ${F}`;x.fillText(`${tr('Expected goals','Buts attendus')} ${m.lh.toFixed(1)} – ${m.la.toFixed(1)}   ·   ${tr('Over 2.5','Plus de 2,5')} : ${pc(s.o)} %`,110,1100);
 x.fillStyle='rgba(255,255,255,.6)';x.font=`500 28px ${F}`;x.fillText(tr(`Ardoise · goal-based model · results to ${day(L.asOf)}`,`Ardoise · modèle fondé sur les buts · résultats au ${day(L.asOf)}`),110,1230);
 cardBlob=null;try{c.toBlob(b=>{cardBlob=b})}catch(e){}const u=c.toDataURL('image/png');$('#cimg').src=u;$('#dl').href=u;$('#dl').download=`${H}-v-${A}.png`.replace(/[^\w.-]+/g,'-');
 const d=$('#dlg');try{d.showModal()}catch(e){d.setAttribute('open','')}
}

function table(){
 const T=L.T,lo=Math.min(...T.map(t=>t.p10)),hi=Math.max(...T.map(t=>t.p90)),sp=hi-lo||1,pz=x=>((x-lo)/sp*100).toFixed(1),gd=L.gdKnown;
 const fm=f=>`<span class="fm">${[...f].map(c=>`<i class="${c}" title="${c==='W'?tr('Win','Victoire'):c==='D'?tr('Draw','Nul'):tr('Loss','Défaite')}">${FRL?{W:'V',D:'N',L:'D'}[c]:c}</i>`).join('')}</span>`;
 $('#pt').innerHTML=`<thead><tr><th style="text-align:left">#</th><th style="text-align:left">Club</th><th>P</th><th>W-D-L</th>${gd?'<th>GD</th>':''}<th>Pts</th><th style="text-align:left">Form</th><th title="${tr('Expected goals for and against per game, against an average side','Buts attendus pour et contre par match, face à une équipe moyenne')}">${tr('xG for / against','xG pour / contre')}</th><th>Strength</th><th style="text-align:left">Final points range</th><th>Title</th><th>Top ${L.top}</th><th>Drop</th></tr></thead><tbody>`+
 T.map((t,i)=>`<tr><td class="rk ${zone(L,i)}">${i+1}</td><td class="tl">${esc(t.name)}</td><td>${t.n}</td><td>${t.W}-${t.D}-${t.L}</td>${gd?`<td>${t.GF-t.GA>0?'+':''}${t.GF-t.GA}</td>`:''}<td><b>${t.pts}</b></td><td>${fm(t.form||'')}</td><td>${t.xgf.toFixed(2)} / ${t.xga.toFixed(2)}</td><td class="${t.str>=0?'pos':'neg'}">${(t.str>=0?'+':'−')+Math.abs(t.str).toFixed(2)}</td><td><div class="rng" title="${esc(tr(`${t.name}: ${Math.round(t.p10)} to ${Math.round(t.p90)} points, average ${t.mean.toFixed(1)}`,`${t.name} : de ${Math.round(t.p10)} à ${Math.round(t.p90)} points, moyenne ${t.mean.toFixed(1)}`))}"><i style="left:${pz(t.p10)}%;width:${(pz(t.p90)-pz(t.p10)).toFixed(1)}%"></i><b style="left:${pz(t.mean)}%"></b></div><span class="mut" style="font-size:13px">${Math.round(t.p10)}–${Math.round(t.p90)}</span></td><td>${fp(t.title)}</td><td>${fp(t.top4)}</td><td>${fp(t.drop+(t.po||0))}</td></tr>`).join('')+'</tbody>';
}

/* Ciel de probabilités en 3D : clubs en lignes, positions finales en colonnes, hauteur = probabilité */
function skyline(){
 if(sky){sky.dispose();sky=null}
 if(!skyOn)return;
 const T=[...L.T].sort((a,b)=>b.mean-a.mean),tip=$('#skytip');
 sky=A3D.Skyline($('#sky'),{rows:T.map(t=>t.name),cols:L.N,value:(r,c)=>T[r].pos[c],height:14,
  onHover:(u,e)=>{if(!u){tip.hidden=true;return}tip.hidden=false;tip.textContent=`${T[u.r].name}: ${ord(u.c+1)} in ${(u.v*100).toFixed(1)}% of seasons`;const rc=$('#sky').getBoundingClientRect();tip.style.left=Math.min(rc.width-220,e.clientX-rc.left+14)+'px';tip.style.top=(e.clientY-rc.top+14)+'px'}});
}
function setSky(on){skyOn=on;
ROOT.querySelectorAll('[data-sky]').forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.sky==='on')===on)));$('#sky').hidden=!on;$('#hmw').hidden=on;skyline()}

/* Focus club : distribution des places et calendrier restant */
let CL=null;
function club(abbr){
 if(abbr)CL=abbr;if(!L.idx[CL])CL=L.T[0].abbr;const t=L.T[L.idx[CL]],ti=L.idx[CL];
 $('#cl-sel').innerHTML=L.T.map(x=>`<option value="${x.abbr}"${x.abbr===CL?' selected':''}>${esc(x.name)}</option>`).join('');
 $('#cl-h').textContent=`Club focus: ${t.name}`;
 const N=L.N,mx=Math.max(...t.pos),W=N*22,H=120;let g=`<svg viewBox="0 0 ${W} ${H+18}" class="clpos" role="img" aria-label="${esc(tr(`${t.name}: chance of each final position`,`${t.name} : probabilité de chaque place finale`))}">`;
 t.pos.forEach((p,i)=>{const h=p/mx*(H-14),z=i<L.top?'var(--g)':i>=N-L.drop?'#c0392b':'#8aa196';g+=`<rect x="${i*22+3}" y="${H-h}" width="16" height="${Math.max(0,h)}" rx="3" fill="${z}"><title>${ord(i+1)}: ${(p*100).toFixed(1)}%</title></rect><text x="${i*22+11}" y="${H+14}" text-anchor="middle" class="ax">${i+1}</text>`;if(p>=.1)g+=`<text x="${i*22+11}" y="${H-h-4}" text-anchor="middle" class="ax">${Math.round(p*100)}</text>`});
 $('#cl-pos').innerHTML=g+'</svg>';
 const run=L.cal.filter(c=>L.teams[c.h].abbr===CL||L.teams[c.a].abbr===CL).map(c=>{const home=L.teams[c.h].abbr===CL,o=home?L.teams[c.a].abbr:L.teams[c.h].abbr,oi=L.idx[o],m=home?L.P[ti][oi]:L.P[oi][ti],w=home?m.h:m.a,l=home?m.a:m.h;return{d:c.d,home,o:L.T[oi],w,dr:m.d,l,xp:3*w+m.d}});
 const xp=run.reduce((s,r)=>s+r.xp,0),hard=[...run].sort((a,b)=>a.w-b.w).slice(0,3);
 $('#cl-k').innerHTML=`<div><b>${t.pts}</b><span>points now</span></div><div><b>${xp.toFixed(1)}</b><span>expected from ${run.length} matches left</span></div><div><b>${Math.round(t.p10)}–${Math.round(t.p90)}</b><span>final points, 8 seasons in 10</span></div>`;
 $('#cl-run').innerHTML=run.length?`<p class="mut">${tr('Hardest left:','Les plus durs à venir :')} ${hard.map(r=>`${esc(r.o.name)} (${r.home?tr('home','dom.'):tr('away','ext.')}, ${pc(r.w)} % ${tr('win','de victoire')})`).join(', ')}.</p><ol class="clrun">${run.slice(0,12).map(r=>`<li><span class="when">${esc(when(r.d.length>10?r.d+':00':r.d+'T15:00:00'))}</span><span class="m">${r.home?tr('v','reçoit'):tr('at','à')} ${esc(r.o.name)}</span>${tri(r.w,r.dr,r.l)}<span class="xp">${r.xp.toFixed(1)} pts</span></li>`).join('')}</ol>${run.length>12?`<p class="mut">${tr(`And ${run.length-12} more.`,`Et ${run.length-12} de plus.`)}</p>`:''}`:`<p class="mut">${tr('No matches left.','Plus de match à jouer.')}</p>`;
}
$('#cl-sel').addEventListener('change',e=>club(e.target.value));
$('#pt').addEventListener('click',e=>{const td=e.target.closest('td.tl');if(!td)return;const tr=td.parentElement,i=[...tr.parentElement.children].indexOf(tr);if(L.T[i]){club(L.T[i].abbr);$('#club').scrollIntoView({behavior:'smooth',block:'start'})}});

/* Scénarios : fixer des résultats et rejouer la saison */
let WI={};
function whatif(){
 WI={};const F2=L.f.slice(0,10);
 $('#wi-fx').innerHTML=F2.map((f,n)=>{const H=L.T[L.idx[f[0]]],A=L.T[L.idx[f[1]]];return `<div class="wir" data-n="${n}"><span class="m">${esc(H.name)} <span class="v">v</span> ${esc(A.name)}</span><div class="seg" role="group" aria-label="${esc(H.name+' v '+A.name)}"><button type="button" data-r="" aria-pressed="true">—</button><button type="button" data-r="h" aria-pressed="false">${tr(esc(H.abbr)+' win','Vict. '+esc(H.abbr))}</button><button type="button" data-r="d" aria-pressed="false">${tr('Draw','Nul')}</button><button type="button" data-r="a" aria-pressed="false">${tr(esc(A.abbr)+' win','Vict. '+esc(A.abbr))}</button></div></div>`}).join('')||`<p class="mut">${tr('No fixtures left.','Plus aucun match.')}</p>`;
 $('#wi-res').innerHTML='';$('#wi-go').disabled=true;$('#wi-msg').textContent='Pick at least one result.';
}
$('#wi-fx').addEventListener('click',e=>{const b=e.target.closest('button[data-r]');if(!b)return;const row=b.closest('.wir'),n=+row.dataset.n;row.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));if(b.dataset.r)WI[n]=b.dataset.r;else delete WI[n];const k=Object.keys(WI).length;$('#wi-go').disabled=!k;$('#wi-msg').textContent=k?tr(`${k} result${k>1?'s':''} fixed. Scorelines are set at 1–0, 1–1 or 0–1.`,`${k} résultat${k>1?'s':''} fixé${k>1?'s':''}. Les scores sont fixés à 1–0, 1–1 ou 0–1.`):tr('Pick at least one result.','Choisis au moins un résultat.')});
$('#wi-clr').addEventListener('click',whatif);
$('#wi-go').addEventListener('click',()=>{
 const F2=L.f.slice(0,10),list=Object.entries(WI).map(([n,r])=>{const f=F2[+n];return[f[0],f[1],r==='h'?1:r==='d'?1:0,r==='h'?0:r==='d'?1:1]});
 const b=$('#wi-go');b.disabled=true;$('#wi-msg').textContent='Replaying 10,000 seasons…';
 setTimeout(()=>{const L2=MODEL.whatIf(L.key,list);b.disabled=false;if(!L2)return;const by={};L2.T.forEach(t=>by[t.abbr]=t);
  const rows=L.T.map(t=>{const u=by[t.abbr],d=[u.title-t.title,u.top4-t.top4,(u.drop+(u.po||0))-(t.drop+(t.po||0))];return{t,u,d,m:Math.max(...d.map(Math.abs))}}).filter(r=>r.m>=.005).sort((a,b)=>b.m-a.m).slice(0,10);
  const cell=(a,b)=>{const d=Math.round((b-a)*1000)/10;return `<td>${fp(a)} → <b>${fp(b)}</b>${Math.abs(d)>=.5?` <span class="${d>0?'up':'dn'}">${d>0?'+':'−'}${Math.abs(d).toFixed(1)}</span>`:''}</td>`};
  $('#wi-msg').textContent=tr(`${list.length} result${list.length>1?'s':''} locked in. Changes of at least half a point, biggest first.`,`${list.length} résultat${list.length>1?'s':''} verrouillé${list.length>1?'s':''}. Variations d’au moins un demi-point, les plus fortes d’abord.`);
  $('#wi-res').innerHTML=rows.length?`<div class="scroll"><table class="wit"><thead><tr><th style="text-align:left">Club</th><th>Title</th><th>Top ${L.top}</th><th>Drop</th></tr></thead><tbody>${rows.map(r=>`<tr><td class="tl">${esc(r.t.name)}</td>${cell(r.t.title,r.u.title)}${cell(r.t.top4,r.u.top4)}${cell(r.t.drop+(r.t.po||0),r.u.drop+(r.u.po||0))}</tr>`).join('')}</tbody></table></div><p class="mut">One result rarely moves a season by much: that is the point of seeing it.</p>`:'<p class="mut">No club moves by half a point or more.</p>';
 },30);
});

/* L'outil se note lui-même */
let evTimer=0;
function evaluation(){
 clearTimeout(evTimer);$('#evn').innerHTML='<p class="mut">Scoring the model against past matchdays…</p>';$('#evc').innerHTML='';
 evTimer=setTimeout(()=>{
  const k=L.key,e=MODEL.evaluate(k);if(L.key!==k)return;
  $('#evh').textContent=tr(`How good is the model? ${L.name}, ${e.n} matches predicted before kick-off`,`Que vaut le modèle ? ${L.name}, ${e.n} matchs prédits avant le coup d’envoi`);
  if(!e.n){$('#evn').innerHTML=`<p class="mut">${tr('Not enough results yet to score the model in this league.','Pas encore assez de résultats pour noter le modèle dans ce championnat.')}</p>`;return}
  const gl=(1-e.ll/e.llBase)*100,gr=(1-e.rps/e.rpsBase)*100,better=gl>0&&gr>0;
  $('#evn').innerHTML=`<div class="evk"><div><b>${e.ll.toFixed(3)}</b><span>Log loss, model</span><em>${e.llBase.toFixed(3)} ${tr('for the naive guess','pour la référence naïve')}</em></div><div><b>${e.rps.toFixed(3)}</b><span>Ranked probability score</span><em>${e.rpsBase.toFixed(3)} ${tr('for the naive guess','pour la référence naïve')}</em></div></div>
  <p>${better?tr(`The model beats the naive guess on both scores (${gl.toFixed(1)}% and ${gr.toFixed(1)}% lower).`,`Le modèle bat la référence naïve sur les deux scores (${gl.toFixed(1)} % et ${gr.toFixed(1)} % plus bas).`):tr(`On this sample the model does not clearly beat the naive guess (${gl>=0?'':'+'}${(-gl).toFixed(1)}% and ${gr>=0?'':'+'}${(-gr).toFixed(1)}%).`,`Sur cet échantillon, le modèle ne bat pas nettement la référence naïve (${gl>=0?'':'+'}${(-gl).toFixed(1)} % et ${gr>=0?'':'+'}${(-gr).toFixed(1)} %).`)} ${e.n<120?tr('The sample is small: early-season ratings move a lot, and a few dozen matches cannot separate a good model from a lucky one.','L’échantillon est petit : les notes de début de saison bougent beaucoup, et quelques dizaines de matchs ne séparent pas un bon modèle d’un modèle chanceux.'):tr('Over this many matches the difference is meaningful.','Sur autant de matchs, l’écart est significatif.')}</p>
  <p class="mut">${tr('Right: when the model gave the home side a given chance, how often did the home side win? Dots on the diagonal mean the percentages can be taken at face value. The number by each dot is how many matches fall in that band.','À droite : quand le modèle donnait une certaine chance à l’équipe à domicile, à quelle fréquence a-t-elle gagné ? Des points sur la diagonale signifient que les pourcentages peuvent être pris tels quels. Le nombre près de chaque point est le nombre de matchs dans cette tranche.')}</p>`;
  const W=420,H=300,m={l:44,r:14,t:14,b:38},X=v=>m.l+v*(W-m.l-m.r),Y=v=>H-m.b-v*(H-m.t-m.b);
  let g=`<svg viewBox="0 0 ${W} ${H}" width="100%">`;
  [0,.25,.5,.75,1].forEach(v=>{g+=`<line x1="${X(0)}" x2="${X(1)}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--rule)"/><text x="${X(0)-8}" y="${Y(v)+4}" text-anchor="end" class="ax">${v*100}%</text><text x="${X(v)}" y="${H-m.b+20}" text-anchor="middle" class="ax">${v*100}%</text>`});
  g+=`<line x1="${X(0)}" y1="${Y(0)}" x2="${X(1)}" y2="${Y(1)}" stroke="var(--mut)" stroke-dasharray="4 4"/>`;
  e.bins.forEach(b=>{if(!b.n)return;const px=b.p/b.n,py=b.o/b.n,r=4+Math.sqrt(b.n)*1.2;g+=`<circle cx="${X(px)}" cy="${Y(py)}" r="${r.toFixed(1)}" fill="var(--g)" stroke="var(--card)" stroke-width="2"><title>${tr(`Model said ${pc(px)}% home win, home side won ${pc(py)}% (${b.n} matches)`,`Le modèle disait ${pc(px)} % de victoire à domicile, réalité ${pc(py)} % (${b.n} matchs)`)}</title></circle><text x="${X(px)+r+4}" y="${Y(py)+4}" class="ax">${b.n}</text>`});
  g+=`<text x="${X(.5)}" y="${H-4}" text-anchor="middle" class="ax">Model's home-win chance</text></svg>`;
  $('#evc').outerHTML=`<div id="evc" role="img" aria-label="${tr('Calibration of home-win probabilities','Calibration des probabilités de victoire à domicile')}">${g}</div>`;
 },60);
}


/* ---------- Pourquoi ce pronostic ? Les six étapes, avec les vrais nombres du match choisi ---------- */
const nf2=(x,d)=>Number(x).toLocaleString(FRL?'fr-FR':'en-GB',{minimumFractionDigits:d,maximumFractionDigits:d});
function plain(H,A,m){const fh=m.h>=m.a,fav=fh?H:A,p=Math.max(m.h,m.a),lab=p>=.7?tr('a big favourite','grand favori'):p>=.55?tr('the favourite','favori'):p>=.42?tr('a slight favourite','léger favori'):null;
 if(!lab)return tr(`A genuinely open match: nobody wins more than ${pc(p)} times in 100, and the draw comes up ${pc(m.d)} times.`,`Un match vraiment ouvert : personne ne gagne plus de ${pc(p)} fois sur 100, et le nul sort ${pc(m.d)} fois.`);
 return tr(`${fav} ${fh?'':'away '}are ${lab}: ${pc(p)} wins in 100 matches like this one. Even so, they fail to win ${100-pc(p)} times in 100.`,`${fav} est ${lab}${fh?'':' à l’extérieur'} : ${pc(p)} victoires sur 100 matchs comme celui-ci. Mais ${100-pc(p)} fois sur 100, il ne gagne pas.`)}
function bars(p,col,label){const W=260,H=120,m={l:8,r:8,t:16,b:26},n=6,bw=(W-m.l-m.r)/n-6,v=[...p.slice(0,5),p.slice(5).reduce((s,x)=>s+x,0)],mx=Math.max(...v);
 return `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="${esc(label)}">${v.map((x,k)=>{const h=(H-m.t-m.b)*x/mx,X=m.l+k*(bw+6);return `<rect x="${X}" y="${H-m.b-h}" width="${bw}" height="${h}" rx="4" fill="${col}"/><text x="${X+bw/2}" y="${H-m.b-h-4}" text-anchor="middle" class="ax">${pc(x)}%</text><text x="${X+bw/2}" y="${H-8}" text-anchor="middle" class="ax">${k<5?k:'5+'}</text>`}).join('')}</svg>`}
function icons(m){const n=[pc(m.h),pc(m.d)];n.push(100-n[0]-n[1]);let k=0,g='';['var(--g)','var(--dr)','var(--aw)'].forEach((c,t)=>{for(let i=0;i<n[t];i++){const x=k%10,y=Math.floor(k/10);g+=`<circle cx="${x*14+7}" cy="${y*14+7}" r="5.4" fill="${c}"/>`;k++}});return {svg:`<svg viewBox="0 0 140 140" width="140" height="140" aria-hidden="true">${g}</svg>`,n}}
function why(){const el=$('#whyb');if(!el||!L.Rv)return;const i=lab.h,j=lab.a,H=L.T[i],A=L.T[j],R=L.Rv,m=L.P[i][j],aH=Math.exp(R.att[i]),dA=Math.exp(-R.def[j]),aA=Math.exp(R.att[j]),dH=Math.exp(-R.def[i]);
 const pH=MODEL.pois(m.lh),pA=MODEL.pois(m.la),ic=icons(m);let mf=null;try{mf=MODELS.fixture(L,H.abbr,A.abbr)}catch(_){}
 const meter=(v,txt)=>`<div class="meter"><span class="bar" title="${tr('Middle line: league average (×1)','Trait central : moyenne du championnat (×1)')}"><i style="width:${Math.min(100,v/2*100)}%"></i></span><b>×${nf2(v,2)}</b><span class="mtx">${txt}</span></div>`;
 $('#whyh').textContent=tr(`Why ${pc(m.h)} / ${pc(m.d)} / ${pc(m.a)}? ${H.name} v ${A.name}, step by step`,`Pourquoi ${pc(m.h)} / ${pc(m.d)} / ${pc(m.a)} ? ${H.name}–${A.name}, étape par étape`);
 el.innerHTML=`<p class="plain"><b>${tr('In plain words','En clair')}</b>${esc(plain(H.name,A.name,m))}</p>
 <ol class="steps">
 <li><h3>${tr('1. How strong each side is','1. La force de chaque équipe')}</h3><p>${tr('From every goal scored and conceded this season (recent matches count more), each club gets two multipliers against an average side.','À partir de chaque but marqué et encaissé cette saison (les matchs récents pèsent plus), chaque club reçoit deux multiplicateurs face à une équipe moyenne.')}</p>${L.prior?`<p class="mut">${(()=>{const pr=[H,A].filter(t=>L.prior.promoted.includes(t.abbr)).map(t=>t.name);return tr(`Starting point: each club’s ${L.prior.saison} ratings, pulled towards the average (squads change in summer), worth ten matches; this season’s goals then take over.${pr.length?` ${pr.join(' and ')} ${pr.length>1?'were':'was'} promoted, so ${pr.length>1?'they start':'it starts'} at the level of the sides that went down.`:''}`,`Point de départ : les notes ${L.prior.saison} de chaque club, rapprochées de la moyenne (l’effectif change l’été), comptées comme dix matchs ; les buts de cette saison prennent ensuite le relais.${pr.length?` ${pr.join(' et ')} ${pr.length>1?'sont promus et partent':'est promu et part'} du niveau des clubs descendus.`:''}`)})()}</p>`:''}
  <div class="mtr"><b>${esc(H.name)}</b>${meter(aH,tr('goals scored vs average','buts marqués vs la moyenne'))}${meter(dH,tr('goals conceded vs average (lower is better)','buts encaissés vs la moyenne (plus bas = mieux)'))}<b>${esc(A.name)}</b>${meter(aA,tr('goals scored vs average','buts marqués vs la moyenne'))}${meter(dA,tr('goals conceded vs average (lower is better)','buts encaissés vs la moyenne (plus bas = mieux)'))}</div></li>
 <li><h3>${tr('2. Expected goals for this match','2. Les buts attendus de ce match')}</h3><p>${tr('Multiply the league’s average by the attack of one side and the defence of the other.','On multiplie la moyenne du championnat par l’attaque de l’un et la défense de l’autre.')}</p>
  <p class="eq">${esc(H.name)} : ${nf2(R.muH,2)} × ${nf2(aH,2)} × ${nf2(dA,2)} = <b>${nf2(m.lh,2)}</b><br>${esc(A.name)} : ${nf2(R.muA,2)} × ${nf2(aA,2)} × ${nf2(dH,2)} = <b>${nf2(m.la,2)}</b></p>
  <p class="mut">${tr(`The first number is the league’s average goals for a home side (${nf2(R.muH,2)}) or an away side (${nf2(R.muA,2)}): home advantage lives there.`,`Le premier nombre est la moyenne de buts d’une équipe à domicile (${nf2(R.muH,2)}) ou à l’extérieur (${nf2(R.muA,2)}) : l’avantage du terrain se loge là.`)}</p></li>
 <li><h3>${tr('3. From an average to every possible score','3. D’une moyenne à tous les scores possibles')}</h3><p>${tr('Goals are rare and fairly independent events, so their count follows a Poisson law: here is each side’s chance of scoring 0, 1, 2… goals.','Les buts sont des événements rares et assez indépendants : leur nombre suit une loi de Poisson. Voici la chance de chaque équipe de marquer 0, 1, 2… buts.')}</p>
  <div class="two"><figure><figcaption>${esc(H.name)}</figcaption>${bars(pH,'var(--g)',H.name)}</figure><figure><figcaption>${esc(A.name)}</figcaption>${bars(pA,'var(--aw)',A.name)}</figure></div></li>
 <li><h3>${tr('4. Crossing the two','4. Le croisement des deux')}</h3><p>${tr(`Each score in the grid is one chance multiplied by the other. Add up the cells: home score higher gives ${pc(m.h)}%, equal ${pc(m.d)}%, away higher ${pc(m.a)}%. No single score is likely: the most likely one happens only ${pc(stats(m).bv)} times in 100.`,`Chaque score de la grille est une chance multipliée par l’autre. On additionne les cases : domicile devant, ${pc(m.h)} % ; égalité, ${pc(m.d)} % ; extérieur devant, ${pc(m.a)} %. Aucun score n’est probable : le plus probable n’arrive que ${pc(stats(m).bv)} fois sur 100.`)}</p>${tri(m.h,m.d,m.a,'xl')}</li>
 <li><h3>${tr('5. What it means, in matches','5. Ce que ça veut dire, en matchs')}</h3><div class="freq">${ic.svg}<p>${tr(`Out of 100 matches like this one: <b>${ic.n[0]}</b> ${esc(H.name)} wins, <b>${ic.n[1]}</b> draws, <b>${ic.n[2]}</b> ${esc(A.name)} wins. Saying it in matches is easier to grasp than a percentage, and harder to mistake for a certainty.`,`Sur 100 matchs comme celui-ci : <b>${ic.n[0]}</b> victoires de ${esc(H.name)}, <b>${ic.n[1]}</b> nuls, <b>${ic.n[2]}</b> victoires de ${esc(A.name)}. Dit en matchs, c’est plus facile à saisir qu’un pourcentage, et plus difficile à prendre pour une certitude.`)}</p></div></li>
 ${mf?`<li><h3>${tr('6. Three other readings of the same match','6. Trois autres lectures du même match')}</h3><table class="mt"><thead><tr><th></th><th>1</th><th>${FRL?'N':'X'}</th><th>2</th></tr></thead><tbody>${[['poisson',tr('Poisson (above)','Poisson (ci-dessus)')],['dc','Dixon-Coles'],['elo','Elo'],['ens',tr('Average of the three','Moyenne des trois')]].map(([k,n])=>`<tr><th scope="row">${n}</th>${mf[k].map(x=>`<td>${pc(x)}%</td>`).join('')}</tr>`).join('')}</tbody></table>
  <p>${mf.spread<.06?tr(`The models agree to within ${pc(mf.spread)} points on the home win: the reading is robust.`,`Les modèles s’accordent à ${pc(mf.spread)} points près sur la victoire à domicile : la lecture est solide.`):tr(`The models differ by ${pc(mf.spread)} points on the home win: the method matters here, so hold the number loosely.`,`Les modèles divergent de ${pc(mf.spread)} points sur la victoire à domicile : la méthode compte ici, tenez ce chiffre avec souplesse.`)} <a href="#models">${tr('Compare the models →','Comparer les modèles →')}</a></p></li>`:''}
 </ol>`}

/* ---------- Labo des modèles ---------- */
let MS=0,mScope='one';
function models(){clearTimeout(MS);$('#mdb').innerHTML=`<p class="mut">${tr('Scoring four models on every past matchday…','Notation des quatre modèles sur chaque journée passée…')}</p>`;
 MS=setTimeout(()=>{const keys=mScope==='all'?D.map(x=>x.key):[L.key],B=MODELS.backtest(keys),k0=L.key;if(L.key!==k0)return;
  ROOT.querySelectorAll('#mdsc button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===mScope));
  const NM={poisson:'Poisson',dc:'Dixon-Coles',elo:'Elo',ens:tr('Average of the three','Moyenne des trois'),base:tr('Naive guess','Référence naïve')},best=['poisson','dc','elo','ens'].sort((a,b)=>B[a].ll-B[b].ll)[0];
  const verdict=k=>{if(k==='poisson')return tr('reference','référence');if(k==='base')return '';const v=B.vs[k];if(!v||!isFinite(v.se))return '—';const lo=v.mean-1.96*v.se,hi=v.mean+1.96*v.se;return hi<0?tr('better, beyond chance','meilleur, au-delà du hasard'):lo>0?tr('worse, beyond chance','moins bon, au-delà du hasard'):tr('no proven difference','pas d’écart démontré')};
  if(!B.n){$('#mdb').innerHTML=`<p class="mut">${tr('Not enough results yet.','Pas encore assez de résultats.')}</p>`;return}
  let h=`<div class="scroll"><table class="mtab"><thead><tr><th>${tr('Model','Modèle')}</th><th class="num">Log loss</th><th class="num">RPS</th><th class="num">Brier</th><th class="num">${tr('Right pick','Bon pronostic')}</th><th>${tr('Against Poisson','Face à Poisson')}</th></tr></thead><tbody>`;
  ['poisson','dc','elo','ens','base'].forEach(k=>{const o=B[k];h+=`<tr${k===best?' class="best"':''}><th scope="row">${NM[k]}${k===best?` <span class="tag">${tr('lowest','le plus bas')}</span>`:''}</th><td class="num">${nf2(o.ll,3)}</td><td class="num">${nf2(o.rps,3)}</td><td class="num">${nf2(o.br,3)}</td><td class="num">${pc(o.hit)}%</td><td>${verdict(k)}</td></tr>`});
  h+=`</tbody></table></div><p class="mut">${tr(`${B.n} matches, each predicted with only the results known the day before. Lower is better for the three scores. “Beyond chance” means the gap in log loss stays the same sign across a 95% interval of the paired differences (same matches, two models).`,`${B.n} matchs, chacun prédit avec les seuls résultats connus la veille. Plus bas, c’est mieux pour les trois scores. « Au-delà du hasard » : l’écart de log loss garde le même signe sur un intervalle à 95 % des différences appariées (mêmes matchs, deux modèles).`)}</p>`;
  const rows=L.f.slice(0,10).map(f=>{const r=MODELS.fixture(L,f[0],f[1]);return{f,r}}),mx=rows.slice().sort((a,b)=>b.r.spread-a.r.spread)[0];
  h+=`<h3 class="mh">${tr('Next fixtures, model by model','Prochains matchs, modèle par modèle')}</h3><div class="mfx">${rows.map(({f,r})=>`<div class="mrow${r===mx.r?' hot':''}"><div class="mm">${esc(L.T[L.idx[f[0]]].name)} – ${esc(L.T[L.idx[f[1]]].name)}${r===mx.r?` <span class="tag">${tr('biggest disagreement','plus gros désaccord')}</span>`:''}</div>${['poisson','dc','elo','ens'].map(k=>`<div class="mc"><span>${k==='ens'?tr('Avg','Moy.'):NM[k]}</span>${tri(r[k][0],r[k][1],r[k][2])}<em>${pc(r[k][0])} · ${pc(r[k][1])} · ${pc(r[k][2])}</em></div>`).join('')}</div>`).join('')}</div>`;
  const f0=MODELS.fixture(L,L.f[0][0],L.f[0][1]);
  h+=`<p class="mut">${tr(`Fitted on this league: Dixon-Coles correction ρ = ${f0.rho.toFixed(2)} (negative: more 0-0 and 1-1 than two independent Poissons); Elo home advantage ${MODELS.ELO_H} points, K = ${MODELS.ELO_K}, Davidson draw parameter ν = ${f0.nu.toFixed(2)}.`,`Calé sur ce championnat : correction de Dixon-Coles ρ = ${nf2(f0.rho,2)} (négatif : plus de 0-0 et de 1-1 que deux Poisson indépendantes) ; Elo avec ${MODELS.ELO_H} points d’avantage du terrain, K = ${MODELS.ELO_K}, paramètre de nul de Davidson ν = ${nf2(f0.nu,2)}.`)}</p>`;
  $('#mdb').innerHTML=h},80)}


/* ---------- Enjeux de la journée : ce que vaut chaque match pour le titre, la qualification et le maintien ---------- */
const ZN=z=>z==='title'?tr('title','titre'):z==='top'?tr(`top ${L.top}`,`top ${L.top}`):tr('relegation','relégation');
const nm=a=>L.T[L.idx[a]].name;
function stakes(){
 const S=(L.stakes||[]).filter(f=>f.items.length);
 if(!S.length){$('#stk').innerHTML=`<p class="mut">${tr('No fixture left to play.','Plus aucun match à jouer.')}</p>`;return}
 const mx=S[0].sum||1;
 $('#stkh').textContent=tr(`What's at stake: ${nm(S[0].h)} v ${nm(S[0].a)} moves the most`,`Les enjeux : ${nm(S[0].h)} – ${nm(S[0].a)} pèse le plus`);
 $('#stk').innerHTML=S.map((f,n)=>`<article class="sk${n===0?' top':''}"><header><button type="button" class="skm" data-h="${L.idx[f.h]}" data-a="${L.idx[f.a]}">${esc(nm(f.h))} <span>–</span> ${esc(nm(f.a))}</button><span class="skv" title="${tr('Sum of the swings in title, qualification and relegation chances, all clubs','Somme des écarts de chances de titre, de qualification et de relégation, tous clubs')}"><i style="width:${(f.sum/mx*100).toFixed(1)}%"></i></span><em>${Math.round(f.sum*100)} ${tr('pts at stake','pts en jeu')}</em></header>
 ${L.f.slice(0,10).some(x=>x[0]===f.h&&x[1]===f.a)?`<div class="skw"><span>${tr('Replay the season with','Rejouer la saison avec')}</span>${['h','d','a'].map(r=>`<button type="button" class="btn sm" data-wh="${r}" data-fh="${f.h}" data-fa="${f.a}">${r==='h'?tr(`${esc(f.h)} win`,`vict. ${esc(f.h)}`):r==='d'?tr('a draw','un nul'):tr(`${esc(f.a)} win`,`vict. ${esc(f.a)}`)}</button>`).join('')}</div>`:''}
 <div class="skl"><span></span><span>${tr('Home win','Victoire dom.')}</span><span>${tr('Draw','Nul')}</span><span>${tr('Away win','Victoire ext.')}</span></div>
 ${f.items.slice(0,n===0?5:3).map(it=>`<div class="skr${it.own?'':' oth'}"><span><b>${esc(nm(it.team))}</b> · ${ZN(it.zone)}</span>${it.p.map((v,o)=>{const hi=v===Math.max(...it.p),lo=v===Math.min(...it.p),good=it.zone==='drop'?lo:hi,bad=it.zone==='drop'?hi:lo;return`<span class="${hi?'hi ':''}${good?'gd':bad?'bd':''}"><i style="width:${Math.max(2,v*100).toFixed(1)}%"></i>${fp(v)}</span>`}).join('')}</div>`).join('')}
 </article>`).join('')+`<p class="note">${tr('Clubs in grey are not playing in that match: the result still moves their season. Each row reads left to right: the club’s chance if the home side wins, if it is a draw, if the away side wins. Green marks the best case for that club, red the worst.','Les clubs en gris ne jouent pas ce match : le résultat change quand même leur saison. Chaque ligne se lit de gauche à droite : la chance du club si l’équipe à domicile gagne, en cas de nul, si l’équipe à l’extérieur gagne. En vert le meilleur cas pour ce club, en rouge le pire.')}</p>`;
}

/* ---------- Lignes de points ---------- */
function lines(){
 const Ln=L.lines;if(!Ln)return;const r=a=>`${a[1]} <small>(${a[0]}–${a[2]})</small>`;
 $('#lnk').innerHTML=[[tr('Champion','Champion'),Ln.win,Ln.win90,'var(--g)'],[tr(`Last of the top ${L.top}`,`Dernier du top ${L.top}`),Ln.top,Ln.top90,'var(--dr)'],[tr('First club to stay up','Premier maintenu'),Ln.safe,Ln.safe90,'var(--aw)']].map(([t,a,n,c])=>`<div class="lnt"><span><i style="background:${c}"></i>${t}</span><b>${r(a)}</b><em>${tr('median points (80% range)','points médians (80 % des saisons)')}${n!=null?` · ${tr(`90% sure from ${n}`,`sûr à 90 % dès ${n}`)}`:''}</em></div>`).join('');
 const C=[[Ln.cWin,'var(--g)',tr('title','titre')],[Ln.cTop,'var(--dr)',`top ${L.top}`],[Ln.cSafe,'var(--aw)',tr('stay up','maintien')]],xs=Ln.cSafe.map(p=>p[0]),x0=Math.min(...xs),x1=Math.max(...xs);
 const W=640,H=240,m={l:40,r:70,t:12,b:30},X=x=>m.l+(x-x0)/(x1-x0||1)*(W-m.l-m.r),Y=y=>m.t+(1-y)*(H-m.t-m.b);
 let g='';[0,.25,.5,.75,1].forEach(v=>{g+=`<line x1="${m.l}" x2="${W-m.r}" y1="${Y(v)}" y2="${Y(v)}" class="gr"/><text x="${m.l-6}" y="${Y(v)+4}" text-anchor="end" class="ax">${v*100}%</text>`});
 for(let x=Math.ceil(x0/10)*10;x<=x1;x+=10)g+=`<text x="${X(x)}" y="${H-8}" text-anchor="middle" class="ax">${x}</text>`;
 C.forEach(([c,col,lab])=>{const p=c.filter(q=>q[0]>=x0&&q[0]<=x1);if(!p.length)return;g+=`<path d="${p.map((q,i)=>(i?'L':'M')+X(q[0]).toFixed(1)+' '+Y(q[1]).toFixed(1)).join('')}" fill="none" stroke="${col}" stroke-width="2"/>`;const e=p.find(q=>q[1]>=.5)||p[p.length-1];g+=`<text x="${X(e[0])-8}" y="${Y(.5)+4}" text-anchor="end" class="lb">${lab}</text>`});
 [[Ln.safe90,'var(--aw)'],[Ln.top90,'var(--dr)'],[Ln.win90,'var(--g)']].forEach(([x,c])=>{if(x!=null&&x>=x0&&x<=x1)g+=`<circle cx="${X(x)}" cy="${Y(.9)}" r="4.5" fill="${c}" stroke="var(--bg)" stroke-width="2"/>`});
 $('#lnc').innerHTML=`<svg viewBox="0 0 ${W} ${H}" class="lnsv" role="img" aria-label="${tr('Chance of each outcome by final points','Chance de chaque issue selon les points finaux')}">${g}<line class="cur" id="lncur" x1="0" x2="0" y1="${m.t}" y2="${H-m.b}" visibility="hidden"/></svg><p class="mut" id="lnr">${tr('Hover or drag across the chart to read any total.','Survolez ou glissez sur le graphique pour lire n’importe quel total.')}</p>`;
 const sv=$('#lnc svg'),at=(c,x)=>{const q=c.find(p=>p[0]===x);return q?q[1]:x<c[0][0]?0:1};
 sv.addEventListener('pointermove',e=>{const b=sv.getBoundingClientRect(),px=(e.clientX-b.left)/b.width*W,x=Math.round(x0+(px-m.l)/(W-m.l-m.r)*(x1-x0));if(x<x0||x>x1)return;const cu=$('#lncur');cu.setAttribute('x1',X(x));cu.setAttribute('x2',X(x));cu.setAttribute('visibility','visible');
  $('#lnr').textContent=tr(`With ${x} points: stays up ${fp(at(Ln.cSafe,x))}, top ${L.top} ${fp(at(Ln.cTop,x))}, title ${fp(at(Ln.cWin,x))}.`,`Avec ${x} points : maintien ${fp(at(Ln.cSafe,x))}, top ${L.top} ${fp(at(Ln.cTop,x))}, titre ${fp(at(Ln.cWin,x))}.`)});
 const rows=L.T.map(t=>{const left=L.total-t.n,pace=left?(t.mean-t.pts)/left:0,tg=t.top4>.15&&Ln.top90!=null?['top',Ln.top90]:t.drop>.02&&Ln.safe90!=null?['safe',Ln.safe90]:null;if(!tg)return null;const need=Math.max(0,tg[1]-t.pts),ppg=left?need/left:0;return{t,left,pace,tg,need,ppg}}).filter(Boolean);
 $('#lnt').innerHTML=`<h3>${tr('What each club still needs','Ce qu’il manque à chaque club')}</h3><div class="scroll"><table class="lntb"><thead><tr><th>Club</th><th>${tr('Target','Objectif')}</th><th class="num">${tr('Points needed','Points à prendre')}</th><th class="num">${tr('Per game','Par match')}</th><th class="num">${tr('Model pace','Rythme prévu')}</th></tr></thead><tbody>${rows.map(o=>`<tr><th scope="row">${esc(o.t.name)}</th><td>${o.tg[0]==='top'?`top ${L.top}`:tr('stay up','maintien')} (${o.tg[1]})</td><td class="num">${o.need}</td><td class="num">${o.ppg.toFixed(2)}</td><td class="num ${o.pace>=o.ppg?'pos':'neg'}">${o.pace.toFixed(2)}</td></tr>`).join('')}</tbody></table></div><p class="mut">${tr('Target: the total that was enough in 90% of simulated seasons. Model pace: points per game the model expects from the remaining fixtures. Green when the expected pace reaches the target.','Objectif : le total qui suffisait dans 90 % des saisons simulées. Rythme prévu : points par match attendus par le modèle sur les matchs restants. En vert quand ce rythme atteint l’objectif.')}</p>`;
}


/* ---------- Calendrier de pression : ce que pèse chaque match restant pour chaque club ---------- */
const dsh=d=>new Date(d.slice(0,10)+'T12:00:00').toLocaleDateString(ARDOISE.lang==='fr'?'fr-FR':'en-GB',{day:'numeric',month:'short'});
let PRC=null,PRN=12;
const mine=a=>(L.pressure||[]).filter(f=>f.h===a||f.a===a).map(f=>{const home=f.h===a,sd=home?f.hs:f.as;return{f,home,opp:home?f.a:f.h,sd,lev:sd.lev,o:home?[0,1,2]:[2,1,0]}});
function pressure(){
 const P=L.pressure||[];if(!P.length){$('#prg').innerHTML=`<p class="mut">${tr('No fixture left to play.','Plus aucun match à jouer.')}</p>`;$('#prp').innerHTML='';return}
 const rows=L.T.map(t=>({t,m:mine(t.abbr)})),mx=Math.max(...rows.flatMap(r=>r.m.slice(0,PRN).map(x=>x.lev)),.001);
 if(!PRC||L.idx[PRC]==null)PRC=rows.map(r=>({a:r.t.abbr,s:r.m.slice(0,6).reduce((x,y)=>x+y.lev,0)})).sort((x,y)=>y.s-x.s)[0].a;
 const all=P.flatMap(f=>[[f,f.h,f.hs],[f,f.a,f.as]]).sort((x,y)=>y[2].lev-x[2].lev)[0];
 $('#prh').textContent=tr(`The pressure calendar: ${nm(all[1])} v ${nm(all[1]===all[0].h?all[0].a:all[0].h)} is the heaviest match left`,`Le calendrier de pression : ${nm(all[1])} contre ${nm(all[1]===all[0].h?all[0].a:all[0].h)}, le match le plus lourd qui reste`);
 $('#prg').innerHTML=`<div class="prt" role="table" aria-label="${tr('Pressure of each remaining match, by club','Pression de chaque match restant, par club')}">${rows.map(({t,m})=>{const pk=m.slice(0,PRN).reduce((x,y)=>y.lev>x.lev?y:x,{lev:-1});return`<div class="prr${t.abbr===PRC?' on':''}" role="row"><button type="button" class="prn" data-c="${t.abbr}" role="rowheader">${esc(t.name)}</button><div class="prc">${m.slice(0,PRN).map((x,i)=>`<button type="button" class="prx${x===pk?' pk':''}" role="cell" data-c="${t.abbr}" data-i="${i}" style="--a:${(.08+.92*x.lev/mx).toFixed(3)}" title="${esc((x.home?'':'@ ')+nm(x.opp))} · ${dsh(x.f.d)} · ${(x.lev*100).toFixed(1)}">${x.home?'':'<i>@</i>'}${esc(x.opp)}</button>`).join('')}</div></div>`}).join('')}</div>
 <div class="prl"><span>${tr('Lower stakes','Enjeu faible')}</span><i></i><span>${tr('Higher stakes','Enjeu fort')}</span><span class="mut">${tr('@ = away. Outlined: the heaviest of the period. Tap a club or a match.','@ = à l’extérieur. Encadré : le plus lourd de la période. Touchez un club ou un match.')}</span></div>`;
 planner();
}
function planner(sel){
 const m=mine(PRC),t=L.T[L.idx[PRC]];if(!m.length){$('#prp').innerHTML='';return}
 const W=m.slice(0,PRN),mx=Math.max(...W.map(x=>x.lev),.001),ZL=z=>z==='title'?tr('title','titre'):z==='top'?`top ${L.top}`:tr('relegation','relégation');
 let wb=0,ws=-1;for(let i=0;i+3<=W.length;i++){const v=W[i].lev+W[i+1].lev+W[i+2].lev;if(v>ws){ws=v;wb=i}}
 const rest=W.map((x,i)=>({x,i})).filter(o=>o.i<wb||o.i>wb+2).sort((a,b)=>a.x.lev-b.x.lev).slice(0,2).sort((a,b)=>a.i-b.i);
 const rk=m.map(x=>x.lev).sort((a,b)=>b-a),cur=sel!=null?W[sel]:W.reduce((a,b)=>b.lev>a.lev?b:a);
 const res=[tr('if they win','s’ils gagnent'),tr('if it is a draw','en cas de nul'),tr('if they lose','s’ils perdent')];
 const pr=cur.o.map(o=>cur.sd.p[o]);
 $('#prp').innerHTML=`<h3>${tr(`${esc(t.name)}: the next ${W.length} matches`,`${esc(t.name)} : les ${W.length} prochains matchs`)}</h3>
 <div class="prb" role="list">${W.map((x,i)=>`<button type="button" role="listitem" class="prbi${i>=wb&&i<wb+3?' win':''}${x===cur?' cur':''}" data-i="${i}"><span class="prbn">${(x.lev*100).toFixed(1)}</span><span class="prbv" style="height:${Math.max(4,x.lev/mx*82).toFixed(1)}%"></span><b>${x.home?'':'@'}${esc(x.opp)}</b><em>${dsh(x.f.d)}</em></button>`).join('')}</div>
 <div class="prd"><p><b>${esc(t.name)} ${cur.home?tr('v','–'):tr('at','à')} ${esc(nm(cur.opp))}, ${dsh(cur.f.d).replace(/\.$/,'')}.</b> ${tr(`${ZL(cur.sd.z)} chance: ${pr.map((v,k)=>`${fp(v)} ${res[k]}`).join(', ')}. On average this result moves it by ${(cur.lev*100).toFixed(1)} points, #${rk.indexOf(cur.lev)+1} of ${m.length} matches left.`,`chance de ${ZL(cur.sd.z)} : ${pr.map((v,k)=>`${fp(v)} ${res[k]}`).join(', ')}. En moyenne, ce résultat la déplace de ${(cur.lev*100).toFixed(1)} points, n° ${rk.indexOf(cur.lev)+1} sur ${m.length} matchs restants.`)}</p>
 <p>${tr(`<b>Heaviest stretch:</b> ${W.slice(wb,wb+3).map(x=>(x.home?'':'@ ')+esc(nm(x.opp))).join(', ')} (${dsh(W[wb].f.d)} – ${dsh(W[Math.min(wb+2,W.length-1)].f.d)}). Have the strongest eleven fresh for it.`,`<b>Période la plus lourde :</b> ${W.slice(wb,wb+3).map(x=>(x.home?'':'à ')+esc(nm(x.opp))).join(', ')} (${dsh(W[wb].f.d)} – ${dsh(W[Math.min(wb+2,W.length-1)].f.d)}). Avoir le onze le plus fort frais pour ce moment-là.`)}${rest.length?' '+tr(`<b>Where rotation costs least:</b> ${rest.map(o=>(o.x.home?'':'@ ')+esc(nm(o.x.opp))+' ('+dsh(o.x.f.d)+')').join(', ')}.`,`<b>Là où faire tourner coûte le moins :</b> ${rest.map(o=>(o.x.home?'':'à ')+esc(nm(o.x.opp))+' ('+dsh(o.x.f.d)+')').join(', ')}.`):''}</p>
 <p class="mut">${tr('Pressure is what a result changes to the club’s league objective, weighted by how likely each result is; it is not how hard the opponent is. Cups, injuries and travel are not in the model. With 10,000 seasons, differences under about one point are noise.','La pression mesure ce qu’un résultat change à l’objectif du club en championnat, chaque résultat pondéré par sa probabilité ; ce n’est pas la difficulté de l’adversaire. Coupes, blessures et déplacements ne sont pas dans le modèle. Sur 10 000 saisons, les écarts de moins d’un point environ sont du bruit.')}</p></div>`;
}
$('#prg').addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(!b)return;PRC=b.dataset.c;$('#prg').querySelectorAll('.prr').forEach(r=>r.classList.toggle('on',r.querySelector('.prn').dataset.c===PRC));planner(b.dataset.i!=null?+b.dataset.i:null);if(b.dataset.i!=null)$('#prp').scrollIntoView({behavior:'smooth',block:'nearest'})});
$('#prp').addEventListener('click',e=>{const b=e.target.closest('.prbi');if(b)planner(+b.dataset.i)});
$('#prsc').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;PRN=+b.dataset.v;$('#prsc').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));pressure()});

/* ---------- Qui a eu de la chance ? ---------- */
let LKT=0;
/* Trajectoire de l'écart match après match : une chance qui s'accumule d'un coup ne se lit pas comme une chance régulière. */
const spark=(v,mx)=>{if(!v||v.length<2)return'<span class="lks"></span>';const W=90,H=22,X=i=>i/(v.length-1)*W,Y=y=>H/2-y/mx*(H/2-1);return`<svg class="lks" viewBox="0 0 ${W} ${H}" aria-hidden="true"><line x1="0" x2="${W}" y1="${H/2}" y2="${H/2}"/><path d="${v.map((y,i)=>(i?'L':'M')+X(i).toFixed(1)+' '+Y(y).toFixed(1)).join('')}"/></svg>`};
function luck(){clearTimeout(LKT);$('#lkb').innerHTML=`<p class="mut">${tr('Replaying every matchday…','Rejeu de chaque journée…')}</p>`;
 LKT=setTimeout(()=>{const k0=L.key,R=MODELS.luck(k0);if(L.key!==k0)return;if(!R.length){$('#lkb').innerHTML=`<p class="mut">${tr('Not enough results yet.','Pas encore assez de résultats.')}</p>`;return}
  const mx=Math.max(...R.map(o=>Math.abs(o.diff)),1),smx=Math.max(1,...R.flatMap(o=>o.s.map(Math.abs))),top=R[0],bot=R[R.length-1];
  $('#lkh').textContent=tr(`Who has been lucky? ${top.diff>0?nm(top.abbr)+' most, ':''}${bot.diff<0?nm(bot.abbr)+' least':''}`,`Qui a eu de la chance ? ${top.diff>0?nm(top.abbr)+' le plus':''}${top.diff>0&&bot.diff<0?', ':''}${bot.diff<0?nm(bot.abbr)+' le moins':''}`);
  $('#lkb').innerHTML=`<div class="lk">${R.map(o=>`<div class="lkr${Math.abs(o.z)>=1.65?' far':''}"><span class="lkn">${esc(nm(o.abbr))}</span><span class="lkb"><i class="${o.diff>=0?'p':'n'}" style="${o.diff>=0?'left:50%':'right:50%'};width:${(Math.abs(o.diff)/mx*50).toFixed(1)}%"></i></span><span class="num">${o.diff>=0?'+':'−'}${Math.abs(o.diff).toFixed(1)}</span>${spark(o.s,smx)}<span class="mut lkx">${o.pts} ${tr('pts','pts')} · ${o.xp.toFixed(1)} ${tr('expected','attendus')}</span></div>`).join('')}</div>
  <p class="mut">${tr(`The small line traces the gap match after match. Bold rows sit outside what normal luck explains (more than 1.65 standard deviations, from the spread of possible results in each game). Everything else is ordinary noise: a club can be 3 points above or below its games over a month without anything changing in how it plays.`,`La petite courbe suit l’écart match après match. Les lignes en gras sortent de ce que la chance ordinaire explique (plus de 1,65 écart type, calculé sur la dispersion des résultats possibles de chaque match). Le reste est du bruit ordinaire : un club peut être 3 points au-dessus ou en dessous de ses matchs sur un mois sans que rien ne change dans son jeu.`)}</p>`},120)}

/* ---------- Toi contre le modèle ---------- */
const DK='ardoise.duel';let DU=null,SER=null;
const dget=()=>{try{return JSON.parse(localStorage.getItem(DK))||{n:0,u:0,m:0,b:[0,0,0,0,0].map(()=>[0,0,0])}}catch(e){return{n:0,u:0,m:0,b:[0,0,0,0,0].map(()=>[0,0,0])}}};
const dset=v=>{try{localStorage.setItem(DK,JSON.stringify(v))}catch(e){}};
const brier=(p,o)=>p.reduce((s,v,k)=>s+(v-(k===o?1:0))**2,0);
function duel(next){
 const rows=MODELS.backtest([L.key]).rows;if(!rows.length){$('#dlw').innerHTML=`<p class="mut">${tr('Not enough results yet.','Pas encore assez de résultats.')}</p>`;return}
 if(next||!DU||DU.key!==L.key){let r=rows[Math.floor(Math.random()*rows.length)];if(SER){for(let t=0;t<20&&SER.seen.includes(r.d+r.h+r.a);t++)r=rows[Math.floor(Math.random()*rows.length)];SER.seen.push(r.d+r.h+r.a)}DU={key:L.key,r,c:[45,72],done:false}}
 drawDuel();
}
function drawDuel(){
 const r=DU.r,c=DU.c,p=[c[0],c[1]-c[0],100-c[1]],rec=dget(),H=nm(r.h),A=nm(r.a);
 let h=SER&&SER.k===L.key?`<div class="dlser"><b>${tr(`Series: match ${Math.min(SER.i+(DU.done?0:1),10)} of 10`,`Série : match ${Math.min(SER.i+(DU.done?0:1),10)} sur 10`)}</b><span>${tr(`You ${SER.w} – ${SER.l} model`,`Vous ${SER.w} – ${SER.l} modèle`)}</span><i style="width:${SER.i*10}%"></i></div>`:'';
 h+=`<div class="dlm"><span class="mut">${day(r.d)}</span><b>${esc(H)} <span>–</span> ${esc(A)}</b>${DU.done?`<strong class="dls">${r.hs}–${r.as}</strong>`:''}</div>
 <div class="dlbar" id="dlbar"><i style="flex:${p[0]} 1 0;background:var(--g)"></i><i style="flex:${p[1]} 1 0;background:var(--dr)"></i><i style="flex:${p[2]} 1 0;background:var(--aw)"></i>
 ${DU.done?'':c.map((v,k)=>`<span class="dlh" role="slider" tabindex="0" data-k="${k}" aria-label="${k?tr('Draw / away boundary','Limite nul / extérieur'):tr('Home / draw boundary','Limite domicile / nul')}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${v}" style="left:${v}%"></span>`).join('')}</div>
 <div class="dlv"><span>${tr('Home win','Victoire dom.')} <b>${p[0]}%</b></span><span>${tr('Draw','Nul')} <b>${p[1]}%</b></span><span>${tr('Away win','Victoire ext.')} <b>${p[2]}%</b></span></div>`;
 if(DU.done){const q=r.poisson.q,u=DU.bu,mb=DU.bm;
  h+=`<div class="dlr"><div><span>${tr('Model','Modèle')}</span>${tri(q[0],q[1],q[2])}<em>${pc(q[0])} · ${pc(q[1])} · ${pc(q[2])}</em></div>
  <p class="dlvd ${u<mb?'pos':u>mb?'neg':''}">${u<mb?tr('You beat the model on this one.','Vous battez le modèle sur ce match.'):u>mb?tr('The model wins this one.','Le modèle gagne ce match.'):tr('Dead heat.','Égalité parfaite.')} ${tr('Brier: you','Brier : vous')} ${nf2(u,3)} · ${tr('model','modèle')} ${nf2(mb,3)}</p></div>`}
 if(SER&&SER.k===L.key&&SER.i>=10&&DU.done){const u=SER.u/10,m=SER.m/10,won=u<m;h+=`<div class="dlend ${won?'pos':'neg'}"><b>${won?tr('Series won.','Série gagnée.'):tr('Series lost.','Série perdue.')}</b> ${tr(`Average Brier: you ${nf2(u,3)}, model ${nf2(m,3)}. Matches won: ${SER.w}, lost: ${SER.l}, level: ${10-SER.w-SER.l}.`,`Brier moyen : vous ${nf2(u,3)}, modèle ${nf2(m,3)}. Matchs gagnés : ${SER.w}, perdus : ${SER.l}, à égalité : ${10-SER.w-SER.l}.`)} ${won?tr('Beating a goals model over ten matches is hard: whatever you saw that it did not, write it down.','Battre un modèle de buts sur dix matchs est difficile : ce que vous avez vu et qu’il ne voit pas, notez-le.'):tr('Normal: the model sees every goal of the season at once. Look at where you were most confident and wrong.','Normal : le modèle voit d’un coup chaque but de la saison. Regardez où vous étiez le plus sûr de vous et dans l’erreur.')}</div>`}
 h+=`<div class="acts">${SER&&SER.k===L.key&&SER.i>=10&&DU.done?`<button class="btn pri" type="button" id="dl-ser">${tr('New series of 10','Nouvelle série de 10')}</button>`:DU.done?`<button class="btn pri" type="button" id="dl-nx">${tr('Next match','Match suivant')}</button>`:`<button class="btn pri" type="button" id="dl-go">${tr('Reveal the result','Révéler le résultat')}</button><button class="btn" type="button" id="dl-sk">${tr('Another match','Un autre match')}</button>`}${!SER||SER.k!==L.key?`<button class="btn" type="button" id="dl-ser">${tr('Play a series of 10','Jouer une série de 10')}</button>`:''}${rec.n?`<button class="btn" type="button" id="dl-rs">${tr('Reset my record','Remettre à zéro')}</button>`:''}</div>`;
 if(rec.n){const du=rec.u/rec.n,dm=rec.m/rec.n,cal=rec.b.map((b,i)=>b[2]>=4?{i,p:b[0]/b[2],o:b[1]/b[2],n:b[2]}:null).filter(Boolean),hi=cal.filter(x=>x.i>=3),gap=hi.length?hi.reduce((s,x)=>s+(x.p-x.o)*x.n,0)/hi.reduce((s,x)=>s+x.n,0):null;
  h+=`<div class="dlrec"><div><b>${rec.n}</b><span>${tr('matches played','matchs joués')}</span></div><div><b>${nf2(du,3)}</b><span>${tr('your average Brier','votre Brier moyen')}</span></div><div><b>${nf2(dm,3)}</b><span>${tr('model average Brier','Brier moyen du modèle')}</span></div><div><b class="${du<=dm?'pos':'neg'}">${du<=dm?tr('ahead','devant'):tr('behind','derrière')}</b><span>${tr('over your record','sur l’ensemble')}</span></div></div>`;
  if(cal.length)h+=`<p class="mut">${tr('Your calibration','Votre calibrage')} : ${cal.map(x=>tr(`when you say ${x.i*20}–${x.i*20+20}%, it happens ${pc(x.o)}% of the time`,`quand vous dites ${x.i*20}–${x.i*20+20} %, c’est arrivé ${pc(x.o)} % du temps`)).join(' · ')}.${gap!=null&&rec.n>=10?' '+(gap>.08?tr('You are overconfident on strong opinions: pull them towards the middle.','Vous êtes trop sûr de vous sur vos convictions fortes : rapprochez-les du centre.'):gap<-.08?tr('You are too timid on strong opinions: back them more.','Vous êtes trop prudent sur vos convictions fortes : assumez-les davantage.'):tr('Your strong opinions are well calibrated.','Vos convictions fortes sont bien calibrées.')):''}</p>`}
 $('#dlw').innerHTML=h;
}
function duelReveal(){const r=DU.r,c=DU.c,p=[c[0]/100,(c[1]-c[0])/100,(100-c[1])/100],rec=dget();DU.bu=brier(p,r.o);DU.bm=brier(r.poisson.q,r.o);DU.done=true;if(SER&&SER.k===L.key&&SER.i<10){SER.i++;SER.u+=DU.bu;SER.m+=DU.bm;SER.w+=DU.bu<DU.bm?1:0;SER.l+=DU.bu>DU.bm?1:0}
 rec.n++;rec.u+=DU.bu;rec.m+=DU.bm;p.forEach((v,k)=>{const b=rec.b[Math.min(4,Math.floor(v*5))];b[0]+=v;b[1]+=k===r.o?1:0;b[2]++});dset(rec);drawDuel()}
$('#dlw').addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;if(t.id==='dl-go')duelReveal();else if(t.id==='dl-nx'||t.id==='dl-sk')duel(true);else if(t.id==='dl-ser'){SER={k:L.key,i:0,u:0,m:0,w:0,l:0,seen:[]};duel(true)}else if(t.id==='dl-rs'){dset(null);try{localStorage.removeItem(DK)}catch(e){}drawDuel()}});
(()=>{let drag=null;const setC=(k,v)=>{const c=DU.c;v=Math.round(Math.max(0,Math.min(100,v)));if(k===0)c[0]=Math.min(v,c[1]);else c[1]=Math.max(v,c[0]);drawDuel();const hd=$(`.dlh[data-k="${k}"]`);if(hd&&drag==null)hd.focus()};
 const W=$('#dlw');
 W.addEventListener('pointerdown',e=>{const bar=e.target.closest('#dlbar');if(!bar||DU.done)return;const b=bar.getBoundingClientRect(),v=(e.clientX-b.left)/b.width*100,c=DU.c;drag=Math.abs(v-c[0])<=Math.abs(v-c[1])?0:1;if(c[0]===c[1])drag=v<c[0]?0:1;setC(drag,v);e.preventDefault()});
 addEventListener('pointermove',e=>{if(drag==null)return;const bar=$('#dlbar');if(!bar)return;const b=bar.getBoundingClientRect();setC(drag,(e.clientX-b.left)/b.width*100)});
 addEventListener('pointerup',()=>{drag=null});
 W.addEventListener('keydown',e=>{const hd=e.target.closest('.dlh');if(!hd)return;const k=+hd.dataset.k,st=e.shiftKey?10:1,d={ArrowRight:st,ArrowUp:st,ArrowLeft:-st,ArrowDown:-st}[e.key];if(d==null)return;e.preventDefault();setC(k,DU.c[k]+d)});
})();
$('#stk').addEventListener('click',e=>{const w=e.target.closest('[data-wh]');if(w){const n=L.f.slice(0,10).findIndex(f=>f[0]===w.dataset.fh&&f[1]===w.dataset.fa);if(n<0)return;whatif();const bt=$(`#wi-fx .wir[data-n="${n}"] button[data-r="${w.dataset.wh}"]`);if(!bt)return;bt.click();$('#whatif').scrollIntoView({behavior:'smooth'});$('#wi-go').click();return}});
$('#stk').addEventListener('click',e=>{const b=e.target.closest('.skm');if(b){setLab(+b.dataset.h,+b.dataset.a);$('#lab').scrollIntoView({behavior:'smooth'})}});

/* Import de résultats */
function importUI(){
 const n=L.imported;$('#imp-clr').hidden=!n;
 $('#imp-txt').placeholder=`${L.T[0].name} 2-1 ${L.T[1].name}\n${new Date().toISOString().slice(0,10)},${L.T[2].name},${L.T[3].name},0,0`;
}
$('#imp-go').addEventListener('click',()=>{
 const t=$('#imp-txt').value;if(!t.trim()){$('#imp-msg').textContent='Paste at least one result.';return}
 const b=$('#imp-go');b.disabled=true;$('#imp-msg').textContent='Re-running 10,000 seasons…';
 setTimeout(()=>{const k=L.key,r=MODEL.importResults(k,t);b.disabled=false;
  $('#imp-msg').textContent=`${r.added} ${tr('result'+(r.added===1?'':'s')+' added','résultat'+(r.added>1?'s ajoutés':' ajouté'))}${r.unknown.length?`${tr('; not understood: ',' ; non compris : ')}${r.unknown.slice(0,3).join(' | ')}${r.unknown.length>3?'…':''}`:''}${r.already&&r.already.length?`${tr('; already in the data: ',' ; déjà dans les données : ')}${r.already.slice(0,2).join(' | ')}${r.already.length>2?'…':''}`:''}. ${tr(`${r.total} of yours in ${byKey[k].name}.`,`${r.total} des tiens en ${byKey[k].name}.`)}`;
  if(r.added){$('#imp-txt').value='';L=null;set(k)}},30);
});
$('#imp-clr').addEventListener('click',()=>{const k=L.key;MODEL.clearImports(k);$('#imp-msg').textContent='Your results were removed.';L=null;set(k)});
ROOT.querySelectorAll('[data-sky]').forEach(b=>b.addEventListener('click',()=>setSky(b.dataset.sky==='on')));
$('#mdsc').addEventListener('click',e=>{const b=e.target.closest('button');if(b){mScope=b.dataset.v;models()}});

function europe(){
 $('#eul').innerHTML=D.map(x=>{const t=[...x.T].sort((a,b)=>b.title-a.title).slice(0,3);return `<button class="eb" type="button" data-k="${x.key}" aria-current="${x===L}"><h3>${esc(x.name)}</h3>${t.map(y=>`<div class="er"><span class="nm">${esc(y.name)}</span><span class="num">${fp(y.title)}</span><span class="bar"><i style="width:${(y.title*100).toFixed(1)}%"></i></span></div>`).join('')}</button>`}).join('');
 const lead=D.map(x=>[x,[...x.T].sort((a,b)=>b.title-a.title)[0]]).sort((a,b)=>b[1].title-a[1].title);
 $('#euh').textContent=tr(`Across Europe: ${lead[0][1].name} are the surest bet, ${lead[4][0].name} the most open`,`En Europe : ${lead[0][1].name} est le pari le plus sûr, ${lead[4][0].name} le championnat le plus ouvert`);
}

function last(){
 const R=L.r.map(r=>{const i=L.idx[r[0]],j=L.idx[r[1]],m=L.P[i][j];return{H:L.T[i].name,A:L.T[j].name,hs:r[2],as:r[3],p:r[2]>r[3]?m.h:r[2]===r[3]?m.d:m.a}}).sort((a,b)=>a.p-b.p),c=R.filter(r=>r.p<.25).length;
 $('#lh').textContent=tr(`Latest results: ${c} of ${R.length} the model rated under 25%`,`Derniers résultats : ${c} sur ${R.length} étaient sous 25 % pour le modèle`);
 $('#ls').innerHTML=R.map(r=>`<div class="lr${r.p<.25?' up':''}"><span class="sc">${esc(r.H)}<b>${r.hs}–${r.as}</b>${esc(r.A)}</span><span class="pb" title="${tr('Model chance of this outcome','Chance donnée par le modèle à cette issue')}"><i style="width:${(r.p*100).toFixed(1)}%"></i></span><span class="num">${pc(r.p)}%</span></div>`).join('');
}

function set(k){
 if(!byKey[k]||(L&&L.key===k))return;L=byKey[k];
 head();heat();const rows=fixtures();sel();
 const pick=rows.slice().sort((a,b)=>Math.min(L.T[b.i].r,L.T[b.j].r)-Math.min(L.T[a.i].r,L.T[a.j].r))[0];
 setLab(pick?pick.i:0,pick?pick.j:1);table();europe();last();importUI();skyline();evaluation();whatif();club();models();stakes();lines();PRC=null;pressure();luck();DU=null;SER=null;setTimeout(()=>duel(),200);
}
function go(k){set(k);if(location.hash!=='#matchday-'+k){try{location.hash='matchday-'+k}catch(e){}}}

$('#lg').addEventListener('click',e=>{const b=e.target.closest('button');if(b)go(b.dataset.k)});
$('#eul').addEventListener('click',e=>{const b=e.target.closest('button');if(b){go(b.dataset.k);ROOT.querySelector('.hd').scrollIntoView({behavior:'smooth'})}});
$('#fx').addEventListener('click',e=>{const b=e.target.closest('.fr');if(b){setLab(+b.dataset.h,+b.dataset.a);$('#lab').scrollIntoView({behavior:'smooth'})}});
$('#hs').addEventListener('change',e=>{const h=+e.target.value;setLab(h,lab.a===h?lab.h:lab.a)});
$('#as').addEventListener('change',e=>{const a=+e.target.value;if(a===lab.h){lab.h=lab.a}lab.a=a;renderLab()});
$('#sw').addEventListener('click',()=>setLab(lab.a,lab.h));
$('#mk').addEventListener('click',card);
$('#dl').addEventListener('click',e=>{if(!dlNs)return;e.preventDefault();const a=$('#dl');dlNs.save({filename:a.download,data:cardBlob||a.href}).catch(()=>{})});
$('#cls').addEventListener('click',()=>{const d=$('#dlg');try{d.close()}catch(e){d.removeAttribute('open')}});
$('#cp').addEventListener('click',()=>{const t=summary(),b=$('#cp'),ok=()=>{b.textContent='Copied';setTimeout(()=>b.textContent='Copy summary',1600)},no=()=>{const a=$('#ct');a.value=t;a.hidden=false;a.select()};try{navigator.clipboard.writeText(t).then(ok,no)}catch(e){no()}});
addEventListener('ardoise:route',e=>{if(e.detail.app==='matchday'&&e.detail.param)set(e.detail.param)});

$('#lg').innerHTML=D.map(x=>`<button type="button" data-k="${x.key}" aria-pressed="false">${esc(x.name)}</button>`).join('');
setTimeout(()=>{MODEL.run();const k=ARDOISE.param('matchday');set(Object.hasOwn(byKey,k)?k:'epl')},30);
}
