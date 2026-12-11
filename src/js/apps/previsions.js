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
 $('#sg').innerHTML=g;$('#ct').hidden=true;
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
function setSky(on){skyOn=on;ROOT.querySelectorAll('[data-sky]').forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.sky==='on')===on)));$('#sky').hidden=!on;$('#hmw').hidden=on;skyline()}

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
 setLab(pick?pick.i:0,pick?pick.j:1);table();europe();last();importUI();skyline();evaluation();whatif();club();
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
setTimeout(()=>{MODEL.run();const k=ARDOISE.param('matchday');set(byKey[k]?k:'epl')},30);
}
