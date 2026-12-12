{
const ROOT=document.getElementById('app-coach');const $=s=>ROOT.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const FK={};F.forEach(f=>FK[f.k]=f);
const TH=ARDOISE.lang==='fr'?['ton tiers','tiers médian','dernier tiers']:['your third','middle third','final third'],LN=ARDOISE.lang==='fr'?['aile gauche','demi-espace gauche','axe','demi-espace droit','aile droite']:['left wing','left half-space','centre','right half-space','right wing'];
const st={a:'433',b:'442',ph:'att',sty:'pos',amb:'bal',cb:'442'};
const LS=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem(k)||'null');localStorage.setItem(k,JSON.stringify(v))}catch(e){return null}};
const cust=LS('cr.cust')||{},names=LS('cr.names')||{};
function getF(k){const c=cust[k];if(!c)return FK[k];return{k,n:FK[k].n+ARDOISE.tr(' (custom)',' (perso)'),p:FK[k].p.map((r,i)=>{const q=r.slice();if(c.def[i]){q[1]=c.def[i][0];q[2]=c.def[i][1]}if(c.att[i]){q[3]=c.att[i][0];q[4]=c.att[i][1]}return q})}}
const MOD=F.filter(f=>!OLD_SYS.includes(f.k));
const M={},RA={};F.forEach(A=>{M[A.k]={};F.forEach(B=>{M[A.k][B.k]=E.T(A,B)})});F.forEach(A=>{RA[A.k]=MOD.reduce((s,B)=>s+M[A.k][B.k],0)/MOD.length});
const I=(a,b)=>M[a][b]-RA[a]+RA[b];let MX=0;F.forEach(A=>F.forEach(B=>{MX=Math.max(MX,Math.abs(I(A.k,B.k)))}));
const edge=(a,b)=>Math.round(I(a,b)/MX*100);
const sg=v=>(v>0?'+':v<0?'−':'')+Math.abs(v);
const opts=F.map(f=>`<option value="${f.k}">${esc(f.n)}</option>`).join('');
['#fa','#fb','#cb'].forEach(s=>$(s).innerHTML=opts);



/* ---------- board ---------- */
const fig=$('#board'),svg=$('#bs'),PL=$('#pl');
let geo=null;
for(let k=0;k<22;k++){const g=document.createElementNS('http://www.w3.org/2000/svg','g');g.setAttribute('class','pl');g.innerHTML='<circle></circle><text></text><text class="nm" text-anchor="middle" font-size="12" font-weight="600" fill="#fff" stroke="rgba(0,0,0,.5)" stroke-width="3" paint-order="stroke"></text>';PL.appendChild(g)}
function mkGeo(){const W=fig.clientWidth,H=fig.clientHeight,v=H>W,pad=v?10:14,sc=v?Math.max(.01,Math.min((W-2*pad)/68,(H-2*pad)/105)):Math.max(.01,Math.min((W-2*pad)/105,(H-2*pad)/68));
 const pw=(v?68:105)*sc,ph=(v?105:68)*sc,x0=(W-pw)/2,y0=(H-ph)/2;
 const m=(xm,ym)=>v?[x0+ym*sc,y0+(105-xm)*sc]:[x0+xm*sc,y0+ym*sc];
 return{W,H,v,sc,m,x0,y0,r:Math.max(11,Math.min(16,sc*1.9))}}
function rect(g,a,b,c,d,extra){const p=g.m(a,b),q=g.m(c,d);return `<rect x="${Math.min(p[0],q[0])}" y="${Math.min(p[1],q[1])}" width="${Math.abs(q[0]-p[0])}" height="${Math.abs(q[1]-p[1])}" ${extra}/>`}
function drawPitch(){
 geo=mkGeo();const g=geo,L='fill="none" stroke="rgba(255,255,255,.75)" stroke-width="1.6"';let s='';
 for(let k=0;k<10;k++)if(k%2)s+=rect(g,k*10.5,0,(k+1)*10.5,68,'fill="rgba(255,255,255,.045)"');
 s+=rect(g,0,0,105,68,L);const a=g.m(52.5,0),b=g.m(52.5,68);s+=`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="rgba(255,255,255,.75)" stroke-width="1.6"/>`;
 const c=g.m(52.5,34);s+=`<circle cx="${c[0]}" cy="${c[1]}" r="${9.15*g.sc}" ${L}/><circle cx="${c[0]}" cy="${c[1]}" r="2" fill="rgba(255,255,255,.75)"/>`;
 [[0,16.5,5.5,11],[105,88.5,99.5,94]].forEach(([e,pa,ga,sp])=>{s+=rect(g,e,13.84,pa,54.16,L)+rect(g,e,24.84,ga,43.16,L);const q=g.m(sp,34);s+=`<circle cx="${q[0]}" cy="${q[1]}" r="2" fill="rgba(255,255,255,.75)"/>`;s+=rect(g,e===0?-1.8:105,30.34,e===0?0:106.8,37.66,'fill="rgba(255,255,255,.55)"')});
 const lo=g.m(33.34,0),hi=g.m(66.67,0),lo2=g.m(33.34,68),hi2=g.m(66.67,68);
 s+=`<line x1="${lo[0]}" y1="${lo[1]}" x2="${lo2[0]}" y2="${lo2[1]}" stroke="rgba(255,255,255,.28)" stroke-dasharray="4 6"/><line x1="${hi[0]}" y1="${hi[1]}" x2="${hi2[0]}" y2="${hi2[1]}" stroke="rgba(255,255,255,.28)" stroke-dasharray="4 6"/>`;
 $('#bg').innerHTML=s;$('#dir').textContent=g.v?'upwards':'right';
}
function counts(a,f){let u=0,t=0;a.z.forEach(z=>{if(f(z)){u+=z.u;t+=z.t}});return[u,t]}
const FRL=ARDOISE.lang==='fr',tr=ARDOISE.tr;
const LBF={'Build-up (incl. goalkeeper)':'Relance (gardien compris)','Central midfield':'Milieu axial','Final third':'Dernier tiers','Left flank':'Côté gauche','Right flank':'Côté droit','Their build-up vs your press':'Leur relance contre ton pressing','Around your box':'Autour de ta surface','Your left flank':'Ton côté gauche','Your right flank':'Ton côté droit'};
const LB=l=>FRL?(LBF[l]||l):l,lbl=l=>FRL?LB(l).toLowerCase():l.toLowerCase(),pl=(n,w)=>n>1?w+'s':w;
function lines(a){
 const L=[],P=a.ph==='att';
 const add=(lab,[u,t],good,bad,even)=>L.push({lab,u,t,d:u-t,txt:u>t?good(u-t):u<t?bad(t-u):even});
 if(P){add('Build-up (incl. goalkeeper)',(([u,t])=>[u+1,t])(counts(a,z=>z.i===0)),n=>tr(`${n} spare player${n>1?'s':''} to start play`,`${n} ${pl(n,'joueur')} libre${n>1?'s':''} pour lancer le jeu`),n=>tr(`they can press you man for man with ${n} to spare: go long or add a midfielder`,`ils peuvent te presser homme contre homme avec ${n} en plus : joue long ou ajoute un milieu`),tr('matched: the goalkeeper must be your free man','à égalité : le gardien doit être ton joueur libre'));
  add('Central midfield',counts(a,z=>z.i===1&&z.j>0&&z.j<4),n=>tr(`a free man in the middle (${n} extra)`,`un joueur libre au milieu (${n} de plus)`),n=>tr(`outnumbered by ${n}: bypass the middle or drop a forward`,`en infériorité de ${n} : contourne le milieu ou fais décrocher un attaquant`),tr('even: individual duels decide it','à égalité : les duels individuels décident'));
  add('Final third',counts(a,z=>z.i===2),n=>tr(`${n} more attacker${n>1?'s':''} than defenders`,`${n} ${pl(n,'attaquant')} de plus que de défenseurs`),n=>tr(`their back line has ${n} spare: you need runners from deep`,`leur défense a ${n} joueur${n>1?'s':''} en plus : il te faut des appels venus de loin`),tr('one against one across the line','un contre un sur toute la ligne'));
  add('Left flank',counts(a,z=>z.i>0&&z.j===0),n=>tr(`overload on the left (+${n})`,`surnombre à gauche (+${n})`),n=>tr(`isolated on the left (−${n})`,`isolé à gauche (−${n})`),tr('matched on the left','égalité à gauche'));
  add('Right flank',counts(a,z=>z.i>0&&z.j===4),n=>tr(`overload on the right (+${n})`,`surnombre à droite (+${n})`),n=>tr(`isolated on the right (−${n})`,`isolé à droite (−${n})`),tr('matched on the right','égalité à droite'));}
 else{add('Their build-up vs your press',(([u,t])=>[u,t+1])(counts(a,z=>z.i===2)),n=>tr(`enough to press man for man (+${n})`,`assez pour presser homme contre homme (+${n})`),n=>tr(`${n} free player${n>1?'s':''} for them: press on triggers only`,`${n} ${pl(n,'joueur')} libre${n>1?'s':''} chez eux : presse seulement sur déclencheur`),tr('matched: pressing their goalkeeper is the question','à égalité : la question est de presser leur gardien'));
  add('Central midfield',counts(a,z=>z.i===1&&z.j>0&&z.j<4),n=>tr(`you outnumber them by ${n} centrally`,`tu es en surnombre de ${n} dans l’axe`),n=>tr(`they have ${n} free in the middle`,`ils ont ${n} joueur${n>1?'s':''} libre${n>1?'s':''} au milieu`),tr('even in the middle','égalité au milieu'));
  add('Around your box',counts(a,z=>z.i===0),n=>tr(`${n} spare defender${n>1?'s':''}`,`${n} ${pl(n,'défenseur')} en plus`),n=>tr(`they outnumber your back line by ${n}`,`ils sont ${n} de plus que ta défense`),tr('one against one at the back: risky','un contre un derrière : risqué'));
  add('Your left flank',counts(a,z=>z.i<2&&z.j===0),n=>tr(`covered on the left (+${n})`,`couvert à gauche (+${n})`),n=>tr(`exposed on the left (−${n})`,`exposé à gauche (−${n})`),tr('matched on the left','égalité à gauche'));
  add('Your right flank',counts(a,z=>z.i<2&&z.j===4),n=>tr(`covered on the right (+${n})`,`couvert à droite (+${n})`),n=>tr(`exposed on the right (−${n})`,`exposé à droite (−${n})`),tr('matched on the right','égalité à droite'));}
 return L;
}
function headline(A,B,ls){
 const k=ls.slice(1),pos=k.filter(x=>x.d>0).sort((a,b)=>b.d-a.d)[0],neg=k.filter(x=>x.d<0).sort((a,b)=>a.d-b.d)[0],P=st.ph==='att';
 const p=pos?tr(`${lbl(pos.lab)} ${pos.u} v ${pos.t} for you`,`${lbl(pos.lab)} ${pos.u} v ${pos.t} pour toi`):tr('no zone where you outnumber them','aucune zone où tu es en surnombre');
 const n=neg?tr(`${lbl(neg.lab)} ${neg.u} v ${neg.t} against`,`${lbl(neg.lab)} ${neg.u} v ${neg.t} contre toi`):tr('nowhere you are short','nulle part en infériorité');
 return `${A.n} v ${B.n} ${P?tr('with the ball','avec le ballon'):tr('without it','sans le ballon')}${FRL?' : ':': '}${p}, ${n}`;
}
function board(){
 if(!geo)drawPitch();
 const A=getF(st.a),B=FK[st.b],a=E.analyse(A,B,st.ph),g=geo;
 const gs=PL.children;
 a.us.concat(a.th).forEach((p,k)=>{const el=gs[k],[x,y]=g.m(p.x*1.05,p.y*.68),ours=k<11;el.style.transform=`translate(${x}px,${y}px)`;
  const c=el.firstChild,t=el.children[1],nm=el.children[2];nm.textContent=ours?((names[st.a]||[])[k]||''):'';nm.setAttribute('y',g.r+13);c.setAttribute('r',g.r);c.setAttribute('fill',ours?'#ffffff':'#2a52c9');c.setAttribute('stroke',ours?'#0d4a2e':'#ffffff');c.setAttribute('stroke-width','1.5');
  t.textContent=p.role;t.setAttribute('fill',ours?'#0d4a2e':'#ffffff');t.style.fontSize=(g.r<13?10.5:12)+'px'});
 $('#zn').innerHTML=a.z.map(z=>{const d=z.su-z.st,al=Math.min(.32,Math.abs(d)*.22);if(al<.03)return '';return rect(g,E.ZX[z.i]*1.05,E.ZY[z.j]*.68,E.ZX[z.i+1]*1.05,E.ZY[z.j+1]*.68,`fill="${d>0?'rgba(255,255,255,'+al+')':'rgba(60,100,235,'+(al*1.5)+')'}"`)}).join('');
 const ls=lines(a);
 $('#h1').textContent=headline(A,B,ls);
 $('#lines').innerHTML=ls.map(l=>`<li class="${l.d>0?'up':l.d<0?'dn':''}">${esc(LB(l.lab))}<b>${l.u} v ${l.t}</b><span>${esc(l.txt)}</span></li>`).join('');
 let zg='<div></div>'+TH.map(t=>`<div class="h" style="place-items:center">${t[0].toUpperCase()+t.slice(1)}</div>`).join('');
 for(let j=0;j<5;j++){zg+=`<div class="h">${LN[j][0].toUpperCase()+LN[j].slice(1)}</div>`;for(let i=0;i<3;i++){const z=a.z[i*5+j],d=z.su-z.st,pc=Math.min(80,Math.round(Math.abs(d)*55));zg+=`<div style="background:color-mix(in oklab,${d>0?'var(--g)':'var(--aw)'} ${pc}%,var(--card));${pc>45?'color:var(--bg)':''}" title="${esc(`${TH[i]}, ${LN[j]}: ${z.u} v ${z.t}`)}">${z.u} v ${z.t}</div>`}}
 $('#zg').innerHTML=zg;
 const e=A===FK[st.a]?edge(st.a,st.b):Math.max(-100,Math.min(100,Math.round((E.T(A,B)-RA[st.a]+RA[st.b])/MX*100)));const MV=['433','4231','442','352','3421','532'],an=$('#anim');an.hidden=!(MV.includes(st.a)&&MV.includes(st.b));an.href='#lab-'+st.a+'-'+st.b;$('#rs').hidden=!cust[st.a];$('#eg').textContent=sg(e);$('#egt').textContent=e>0?tr(`matchup edge for your ${A.n}`,`avantage du duel pour ton ${A.n}`):e<0?tr(`matchup edge for their ${B.n}`,`avantage du duel pour leur ${B.n}`):tr('an even fit','un emboîtement équilibré');
 const bi=$('#ebi');bi.style.background=e>=0?'var(--g)':'var(--aw)';bi.style.left=(e>=0?50:50+e/2)+'%';bi.style.width=Math.abs(e)/2+'%';
 $('#fa').value=st.a;$('#fb').value=st.b;
 ROOT.querySelectorAll('[data-ph]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.ph===st.ph));
 plan();
 if(T3.on)terrain(a);
 if(typeof innov==='function'&&$('#ivg'))innov();
}
const ro=new ResizeObserver(()=>{drawPitch();board()});ro.observe(fig);

/* ---------- 3D terrain: each zone rises with the side that outnumbers there ---------- */
const T3={on:false,s:null};
function terrain(a){
 if(!T3.s)return;
 T3.s.setZones(a.z.map(z=>{const d=z.su-z.st;return{x0:E.ZX[z.i],x1:E.ZX[z.i+1],y0:E.ZY[z.j],y1:E.ZY[z.j+1],h:Math.min(9,Math.abs(d)*4.2),color:d>0?'#3ccf80':'#4f78ff',opacity:Math.abs(d)<.05?0:Math.min(.75,.18+Math.abs(d)*.45)}}));
 T3.s.setFrame({us:a.us.map(p=>({x:p.x,y:p.y})),th:a.th.map(p=>({x:p.x,y:p.y})),ball:[st.ph==='att'?40:60,50,0],sel:null,labelsUs:a.us.map(p=>p.role),labelsTh:a.th.map(p=>p.role),arrows:[],smooth:true});
}
function setTerrain(on){
 T3.on=on;ROOT.querySelectorAll('[data-terrain]').forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.terrain==='on')===on)));
 $('#terr').hidden=!on;fig.hidden=on;
 if(on){if(!T3.s){T3.s=A3D.Stadium($('#terr'),{cam:'tactical',auto:true});if(T3.s)T3.s.setView(-0.9,0.62,98)}board()}
}
ROOT.querySelectorAll('[data-terrain]').forEach(b=>b.addEventListener('click',()=>setTerrain(b.dataset.terrain==='on')));

/* ---------- mini pitch ---------- */
function mini(A,B){const a=E.analyse(A,B,'att');let s=`<svg class="mini" viewBox="-2 -2 109 72" aria-hidden="true"><rect x="-2" y="-2" width="109" height="72" fill="var(--pitch)"/><rect x="0" y="0" width="105" height="68" fill="none" stroke="rgba(255,255,255,.6)" stroke-width=".6"/><line x1="52.5" y1="0" x2="52.5" y2="68" stroke="rgba(255,255,255,.6)" stroke-width=".6"/><circle cx="52.5" cy="34" r="9.15" fill="none" stroke="rgba(255,255,255,.6)" stroke-width=".6"/><rect x="0" y="13.84" width="16.5" height="40.32" fill="none" stroke="rgba(255,255,255,.6)" stroke-width=".6"/><rect x="88.5" y="13.84" width="16.5" height="40.32" fill="none" stroke="rgba(255,255,255,.6)" stroke-width=".6"/>`;
 a.th.forEach(p=>s+=`<circle cx="${p.x*1.05}" cy="${p.y*.68}" r="2.3" fill="#2a52c9" stroke="#fff" stroke-width=".5"/>`);a.us.forEach(p=>s+=`<circle cx="${p.x*1.05}" cy="${p.y*.68}" r="2.3" fill="#fff" stroke="#0d4a2e" stroke-width=".5"/>`);return s+'</svg>'}

/* ---------- counter-finder ---------- */
function counter(){
 const B=FK[st.cb],rank=MOD.filter(f=>f.k!==B.k).sort((x,y)=>I(y.k,B.k)-I(x.k,B.k)).slice(0,3);
 $('#cfh').textContent=tr(`Counter-finder: what troubles a ${B.n} most`,`Trouver la parade : ce qui gêne le plus un ${B.n}`);
 $('#cfl').innerHTML=rank.map(A=>{const r=[];['att','def'].forEach(ph=>{const a=E.analyse(A,B,ph);E.contrib(a).filter(c=>c.z.u>c.z.t).sort((x,y)=>y.c-x.c).slice(0,2).forEach(c=>{if(c.c>0)r.push({c:c.c,t:`${ph==='att'?tr('With the ball','Avec le ballon'):tr('Without it','Sans le ballon')}${tr(': ',' : ')}${TH[c.z.i]}, ${LN[c.z.j]} (${c.z.u} v ${c.z.t})`})})});
  r.sort((x,y)=>y.c-x.c);
  return `<div class="cc"><div class="hd"><h3>${esc(A.n)}</h3><b>${sg(edge(A.k,B.k))}</b></div>${mini(A,B)}<ul>${r.slice(0,3).map(x=>`<li>${esc(x.t)}</li>`).join('')}</ul><button class="btn" type="button" data-a="${A.k}" data-b="${B.k}">${tr('Load on board','Charger sur le tableau')}</button></div>`}).join('');
 $('#hth').textContent=tr(`How coaches usually beat a ${B.n}`,`Comment les entraîneurs battent souvent un ${B.n}`);
 $('#howl').innerHTML=COUNTER[B.k].map(t=>`<p>${esc(t)}</p>`).join('');
 $('#cb').value=st.cb;
}

/* ---------- matrix ---------- */
function matrix(){
 let bp=[0,null,null];MOD.forEach(A=>MOD.forEach(B=>{const e=edge(A.k,B.k);if(e>bp[0])bp=[e,A,B]}));
 $('#mxh').textContent=tr(`Every system against every system: the sharpest mismatch is ${bp[1].n} against ${bp[2].n}`,`Chaque système contre chaque système : le déséquilibre le plus net est ${bp[1].n} contre ${bp[2].n}`);
 $('#mx').innerHTML=`<thead><tr><th class="r">You ↓ · Them →</th>${MOD.map(f=>`<th scope="col">${esc(f.n.replace(' diamond','◇'))}</th>`).join('')}</tr></thead><tbody>`+MOD.map(A=>`<tr><th class="r" scope="row">${esc(A.n)}</th>${MOD.map(B=>{const e=edge(A.k,B.k),pc=Math.min(85,Math.round(Math.sqrt(Math.abs(e)/100)*90));return A.k===B.k?`<td style="background:var(--bg)" data-a="${A.k}" data-b="${B.k}" title="Mirror match">·</td>`:`<td data-a="${A.k}" data-b="${B.k}" style="background:color-mix(in oklab,${e>0?'var(--g)':'var(--aw)'} ${pc}%,var(--bg));${pc>50?'color:var(--bg)':''}" title="${esc(`${A.n} v ${B.n}: ${sg(e)}`)}">${sg(e)}</td>`}).join('')}</tr>`).join('')+'</tbody>';
}

/* ---------- plan ---------- */


function bands(A){let b=0,m=0,f=0;A.p.forEach(r=>{if(r[0]==='GK')return;if(r[3]<36)b++;else if(r[3]<68)m++;else f++});return `${b}-${m}-${f}`}
function near(p,list){let best=null,bd=1e9;list.forEach(q=>{const d=((p.x-q.x)*1.05)**2+((p.y-q.y)*.68)**2;if(d<bd){bd=d;best=q}});return best}
const side=y=>y<37?'left':y>63?'right':'central';
function plan(){
 const A=getF(st.a),B=FK[st.b],S=STY[st.sty],Am=AMB[st.amb],aa=E.analyse(A,B,'att'),ad=E.analyse(A,B,'def'),la=lines(aa),ld=lines(ad);
 const NM=(i,r)=>{const n=(names[st.a]||[])[i];return n?`${r} (${n})`:r};const duels=aa.us.map((p,i)=>[p,i]).filter(([p])=>p.x>=62&&p.role!=='GK').map(([p,i])=>{const q=near(p,aa.th);return tr(`Your ${/^[LR]/.test(p.role)?'':side(p.y)+' '}${NM(i,p.role)} against their ${q.role}`,`Ton ${NM(i,p.role)}${/^[LR]/.test(p.role)?'':' '+{left:'gauche',right:'droit',central:'axial'}[side(p.y)]} contre leur ${q.role}`)}).filter((v,i,s)=>s.indexOf(v)===i).slice(0,4);
 const mids=ad.th.filter(p=>/DM|CM|LH|RH|CH/.test(p.role)&&p.x>45).sort((x,y)=>Math.abs(x.y-50)-Math.abs(y.y-50)||y.x-x.x),piv=mids[0];
 const scr=piv?near(piv,ad.us.filter(p=>p.role!=='GK')):null;
 const best=(fn)=>MOD.filter(f=>f.k!==A.k).map(f=>[f,fn(f)]).sort((x,y)=>y[1]-x[1])[0][0];
 const hc=(a,fz)=>a.z.reduce((s,z)=>s+(fz(z)?z.u-z.t:0),0);
 const chase=best(f=>{const a=E.analyse(f,B,'att');return hc(a,z=>z.i===2)*10+E.phaseScore(a)}),hold=best(f=>{const a=E.analyse(f,B,'def');return hc(a,z=>z.i===0||(z.i===1&&z.j>0&&z.j<4))*10+E.phaseScore(a)});
 const weak=ld.slice(1).filter(l=>l.d<0).sort((x,y)=>x.d-y.d)[0],wa=la.slice(1).filter(l=>l.d<0).sort((x,y)=>x.d-y.d)[0];
 const ifs=[];
 if(weak){if(/flank/i.test(weak.lab)){const L=/left/i.test(weak.lab),wp=ad.us.filter(p=>p.role!=='GK'&&(L?p.y<30:p.y>70)).sort((x,y)=>y.x-x.x)[0];ifs.push(tr(`If they keep finding ${weak.t} v ${weak.u} on ${weak.lab.toLowerCase()}, drop your ${wp?wp.role:'wide player'} into the back line and defend as a five.`,`S’ils trouvent sans cesse un ${weak.t} v ${weak.u} sur ${lbl(weak.lab)}, fais descendre ton ${wp?wp.role:'joueur de couloir'} dans la ligne défensive et défends à cinq.`))}else ifs.push(tr(`If they keep winning the ${weak.lab.toLowerCase()} (${weak.t} v ${weak.u}), switch to ${hold.n} out of possession: it puts the most bodies where they hurt you.`,`S’ils gagnent sans cesse la zone « ${lbl(weak.lab)} » (${weak.t} v ${weak.u}), passe en ${hold.n} sans ballon : c’est lui qui met le plus de joueurs là où ils te font mal.`))}
 if(wa)ifs.push(tr(`If the ${wa.lab.toLowerCase()} stays ${wa.u} v ${wa.t} with the ball, move the play: ${/flank/i.test(wa.lab)?'switch to the other flank early':/Final/.test(wa.lab)?'send a midfielder into the box on every attack':'go around the middle through the full-backs'}.`,`Si la zone « ${lbl(wa.lab)} » reste à ${wa.u} v ${wa.t} avec le ballon, déplace le jeu : ${/flank/i.test(wa.lab)?'renverse tôt vers l’autre côté':/Final/.test(wa.lab)?'envoie un milieu dans la surface à chaque attaque':'contourne le milieu par les latéraux'}.`));
 ifs.push(tr(`If you are chasing the game after 65 minutes, move to ${chase.n}: of the ${MOD.length} modern systems it puts the most attackers into their final third against a ${B.n}.`,`Si tu cours après le score après 65 minutes, passe en ${chase.n} : des ${MOD.length} systèmes modernes, c’est celui qui met le plus d’attaquants dans leur dernier tiers face à un ${B.n}.`));
 ifs.push(tr(`If you are protecting a lead, close it out in ${hold.n}: the strongest out-of-possession structure against a ${B.n}.`,`Si tu protèges un avantage, ferme le match en ${hold.n} : la structure sans ballon la plus solide face à un ${B.n}.`));
 const g=la.slice(1).filter(l=>l.d>0).sort((x,y)=>y.d-x.d)[0];
 $('#doc').innerHTML=`<h3>${tr(`${esc(A.n)} against a ${esc(B.n)} that plays with ${esc(S.n)}`,`${esc(A.n)} contre un ${esc(B.n)} qui joue avec ${esc(S.n)}`)}</h3><p class="mut">${tr(`Goal: ${esc(Am.n)}. Shape in possession: ${bands(A)} (from the board). Matchup edge ${sg(edge(A.k,B.k))}.`,`Objectif : ${esc(Am.n)}. Organisation avec ballon : ${bands(A)} (d’après le tableau). Avantage du duel ${sg(edge(A.k,B.k))}.`)}</p>
 <h4>${tr('With the ball','Avec le ballon')}</h4><ul><li>${esc(S.inn)}</li>${g?`<li>${tr(`Your structural advantage: ${esc(g.lab.toLowerCase())}, ${g.u} v ${g.t}. Build your attacks through it.`,`Ton avantage structurel : ${esc(lbl(g.lab))}, ${g.u} v ${g.t}. Construis tes attaques par là.`)}</li>`:''}<li>${esc(LB(la[0].lab))}${tr(': ',' : ')}${la[0].u} v ${la[0].t}, ${esc(la[0].txt)}.</li></ul>
 <h4>${tr('Without the ball','Sans le ballon')}</h4><ul><li>${esc(Am.b)}</li><li>${esc(S.out)}</li>${piv&&scr?`<li>${tr(`Their ${esc(piv.role)} is their central outlet: your ${esc(NM(ad.us.indexOf(scr),scr.role))} screens him.`,`Leur ${esc(piv.role)} est leur relais axial : ton ${esc(NM(ad.us.indexOf(scr),scr.role))} le masque.`)}</li>`:''}<li>${esc(LB(ld[0].lab))}${tr(':',' :')} ${ld[0].u} v ${ld[0].t}, ${esc(ld[0].txt)}.</li></ul>
 <h4>Transitions</h4><ul><li>${esc(S.tr)}</li><li>${esc(Am.r)}</li></ul>
 <h4>${tr('Key duels','Duels clés')}</h4><ul>${duels.map(d=>`<li>${esc(d)}</li>`).join('')}</ul>
 <h4>${tr('In-game adjustments','Ajustements en cours de match')}</h4><ul>${ifs.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`;
 week([...S.th,...Am.th,'shape','setpiece','rondo']);
 ROOT.querySelectorAll('#sty button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===st.sty));
 ROOT.querySelectorAll('#amb button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===st.amb));
 $('#ct').hidden=true;
}

/* ---------- week ---------- */


function week(th){
 $('#wk').innerHTML=DAYS.map(([k,n,s,d])=>{const pick=DR.filter(x=>x.d.includes(k)).map(x=>[x,x.t.filter(t=>th.includes(t)).length]).sort((a,b)=>b[1]-a[1]).slice(0,k==='md1'?2:3);
  return `<div class="day"><h3>${n} <span>· ${s}</span></h3><p class="mut" style="margin:4px 0 0;font-size:14px">${d}</p>${pick.map(([x])=>`<div class="dr"><b>${esc(x.n)}</b><span class="f">${esc(x.f)}</span><p>${esc(x.c)}</p></div>`).join('')}</div>`}).join('');
}

/* ---------- cases ---------- */

$('#csl').innerHTML=CS.map(c=>`<div class="case"><span class="y">${esc(c.m)}</span><h3>${esc(c.t)}</h3>${mini(FK[c.a],FK[c.b])}<p>${esc(c.w)}</p><p class="l">${esc(c.l)}</p><button class="btn" type="button" data-a="${c.a}" data-b="${c.b}">${tr('Load','Charger')} ${esc(FK[c.a].n)} v ${esc(FK[c.b].n)}</button></div>`).join('');

/* ---------- events ---------- */
const load=(a,b)=>{st.a=a;st.b=b;st.ph='att';board();$('#h1').scrollIntoView({behavior:'smooth'})};
ROOT.querySelectorAll('[data-ph]').forEach(b=>b.addEventListener('click',()=>{st.ph=b.dataset.ph;board()}));
$('#fa').addEventListener('change',e=>{st.a=e.target.value;board()});
$('#fb').addEventListener('change',e=>{st.b=e.target.value;st.cb=st.b;board();counter()});
$('#cb').addEventListener('change',e=>{st.cb=e.target.value;counter()});
['#cfl','#csl'].forEach(s=>$(s).addEventListener('click',e=>{const b=e.target.closest('button[data-a]');if(b)load(b.dataset.a,b.dataset.b)}));
$('#mx').addEventListener('click',e=>{const t=e.target.closest('td[data-a]');if(t)load(t.dataset.a,t.dataset.b)});
$('#sty').addEventListener('click',e=>{const b=e.target.closest('button');if(b){st.sty=b.dataset.v;plan()}});
$('#amb').addEventListener('click',e=>{const b=e.target.closest('button');if(b){st.amb=b.dataset.v;plan()}});
$('#cpp').addEventListener('click',()=>{const t=$('#doc').innerText,b=$('#cpp'),ok=()=>{b.textContent=tr('Copied','Copié');setTimeout(()=>b.textContent=tr('Copy plan','Copier le plan'),1600)},no=()=>{const a=$('#ct');a.value=t;a.hidden=false;a.select()};try{navigator.clipboard.writeText(t).then(ok,no)}catch(e){no()}});

function squad(){const A=FK[st.a],nm=names[st.a]||[];$('#sqi').innerHTML=A.p.map((r,i)=>`<label><span>${esc(r[0])}</span><input data-i="${i}" value="${esc(nm[i]||'')}" maxlength="18" placeholder="${tr('Name','Nom')}" aria-label="${tr('Name for','Nom pour')} ${esc(r[0])}"></label>`).join('')}
$('#sqi').addEventListener('input',e=>{const t=e.target.closest('input');if(!t)return;(names[st.a]||(names[st.a]=Array(11).fill('')))[+t.dataset.i]=t.value;LS('cr.names',names);board()});
$('#fa').addEventListener('change',squad);
let drag=null;const svgB=$('#bs');
svgB.addEventListener('pointerdown',e=>{const g=e.target.closest('#pl g');if(!g)return;const k=[...PL.children].indexOf(g);if(k<0||k>10)return;e.preventDefault();drag=k;svgB.classList.add('dragging');try{svgB.setPointerCapture(e.pointerId)}catch(_){}});
svgB.addEventListener('pointermove',e=>{if(drag==null)return;const r=fig.getBoundingClientRect(),px=e.clientX-r.left,py=e.clientY-r.top,G=geo;let xm,ym;if(G.v){ym=(px-G.x0)/G.sc;xm=105-(py-G.y0)/G.sc}else{xm=(px-G.x0)/G.sc;ym=(py-G.y0)/G.sc}const x=Math.max(2,Math.min(98,xm/1.05)),y=Math.max(2,Math.min(98,ym/.68)),c=cust[st.a]||(cust[st.a]={att:{},def:{}});c[st.ph][drag]=[+x.toFixed(1),+y.toFixed(1)];board()});
const endD=()=>{if(drag!=null){drag=null;svgB.classList.remove('dragging');LS('cr.cust',cust)}};svgB.addEventListener('pointerup',endD);svgB.addEventListener('pointercancel',endD);
$('#rs').addEventListener('click',()=>{delete cust[st.a];LS('cr.cust',cust);board()});
/* ---------- innovation lab ---------- */
const iv={on:[],ph:'att'};
const ivEdge=A=>Math.max(-100,Math.min(100,Math.round((E.T(A,FK[st.b])-RA[st.a]+RA[st.b])/MX*100)));
function innov(){
 const A0=getF(st.a),B=FK[st.b],r=INNOV.build(A0,iv.on);
 $('#ivg').innerHTML=Object.entries(INNOV.cat).map(([c,lab])=>`<div class="ivcat"><b>${esc(lab)}</b><div>${INNOV.list.filter(m=>m.cat===c).map(m=>{const why=INNOV.applicable(A0,m.k);return `<button type="button" data-iv="${m.k}" aria-pressed="${iv.on.includes(m.k)}"${why?` disabled title="${esc(tr(`Not for a ${A0.n}: ${why}`,`Pas pour un ${A0.n} : ${why}`))}"`:` title="${esc(m.tag)}"`}>${esc(m.n)}</button>`}).join('')}</div></div>`).join('');
 const ph=iv.ph;ROOT.querySelectorAll('#ivp button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===ph));
 $('#ivf').innerHTML=INNOV.svg(r.A,B,ph,{ghost:A0,label:tr(`${A0.n} against ${B.n}, ${ph==='att'?'with the ball':'without the ball'}, after the selected innovations`,`${A0.n} contre ${B.n}, ${ph==='att'?'avec le ballon':'sans le ballon'}, après les innovations choisies`)});
 const m0=INNOV.metrics(A0,B,ph),m1=INNOV.metrics(r.A,B,ph),fmt=(m,v)=>m.fmt==='vs'?`${v[0]} v ${v[1]}`:m.fmt==='of'?`${v[0]} ${tr('of','sur')} ${v[1]}`:String(v[0]);
 $('#ivm').innerHTML='<tbody>'+m0.map((m,i)=>{const a=m0[i].v[0],b=m1[i].v[0],d=Math.round((b-a)*100)/100,good=m.k==='height'||m.k==='width'?0:(m.fmt==='vs'&&ph==='def'&&m.k==='box'?0:Math.sign(d));return `<tr><th scope="row">${esc(m.l)}</th><td>${fmt(m,m0[i].v)}</td><td class="ar">→</td><td><b>${fmt(m,m1[i].v)}</b></td><td class="${!d?'':good>0?'up':good<0?'dn':''}">${d?(d>0?'+':'−')+Math.abs(d):''}</td></tr>`}).join('')+'</tbody>';
 const e0=A0===FK[st.a]?edge(st.a,st.b):ivEdge(A0),e1=iv.on.length?ivEdge(r.A):e0;
 $('#ive').innerHTML=`${tr(`Matchup edge against their ${esc(B.n)}:`,`Avantage du duel face à leur ${esc(B.n)} :`)} <b>${sg(e0)}</b> → <b>${sg(e1)}</b>. <span class="mut">${tr('The model counts who can reach each zone, not pressing intensity or quality: a lower score can still be the right choice when the opponent cannot exploit it.','Le modèle compte qui peut atteindre chaque zone, pas l’intensité ni la qualité du pressing : un score plus bas peut rester le bon choix si l’adversaire ne sait pas l’exploiter.')}</span>`;
 $('#iv-apply').disabled=!r.notes.some(n=>n.ok);
 $('#ivc').innerHTML=r.notes.map(n=>{const m=INNOV.by[n.k];if(!n.ok)return `<article class="ivcard off"><h3>${esc(m.n)}</h3><p>${tr(`Not available for a ${esc(A0.n)}: ${esc(n.why)}.`,`Indisponible pour un ${esc(A0.n)} : ${esc(n.why)}.`)}</p></article>`;
  return `<article class="ivcard"><span class="k">${esc(INNOV.cat[m.cat])}</span><h3>${esc(m.n)}</h3><p class="tg">${esc(m.tag)}</p>${n.clash.length?`<p class="warn">${tr(`Moves the same player as ${n.clash.map(k=>esc(INNOV.by[k].n)).join(', ')}: the later choice wins.`,`Déplace le même joueur que ${n.clash.map(k=>esc(INNOV.by[k].n)).join(', ')} : le dernier choix l’emporte.`)}</p>`:''}<dl><div><dt>You gain</dt><dd>${esc(m.gain)}</dd></div><div><dt>You give away</dt><dd>${esc(m.cost)}</dd></div><div><dt>Player profile</dt><dd>${esc(m.profile)}</dd></div><div><dt>Coaching cue</dt><dd>${esc(m.cue)}</dd></div><div><dt>Train it</dt><dd>${esc(m.train)}</dd></div><div><dt>How opponents answer</dt><dd>${esc(m.answer)}</dd></div><div><dt>Seen at</dt><dd>${esc(m.seen)}</dd></div></dl></article>`}).join('')||'<p class="mut">Pick an innovation above to see its consequences.</p>';
 iv.last=r;
}
$('#ivg').addEventListener('click',e=>{const b=e.target.closest('button[data-iv]');if(!b||b.disabled)return;const k=b.dataset.iv;if(iv.on.includes(k))iv.on=iv.on.filter(x=>x!==k);else{iv.on.push(k);if(iv.on.length>3)iv.on.shift();iv.ph=INNOV.by[k].ph}$('#iv-msg').textContent='';innov()});
$('#ivp').addEventListener('click',e=>{const b=e.target.closest('button');if(b){iv.ph=b.dataset.v;innov()}});
$('#iv-clear').addEventListener('click',()=>{iv.on=[];$('#iv-msg').textContent='';innov()});
$('#iv-apply').addEventListener('click',()=>{const r=iv.last;if(!r)return;const base=FK[st.a],c={def:{},att:{}};r.A.p.forEach((q,i)=>{const o=base.p[i];if(q[1]!==o[1]||q[2]!==o[2])c.def[i]=[q[1],q[2]];if(q[3]!==o[3]||q[4]!==o[4])c.att[i]=[q[3],q[4]]});cust[st.a]=c;LS('cr.cust',cust);const names=iv.on.map(k=>INNOV.by[k].n).join(', ');iv.on=[];st.ph=iv.ph;board();innov();$('#iv-msg').textContent=tr(`Applied to your ${FK[st.a].n}: ${names}. Drag players to fine-tune; “Reset shape” restores the original.`,`Appliqué à ton ${FK[st.a].n} : ${names}. Fais glisser les joueurs pour affiner ; « Rétablir l’organisation » revient à l’original.`);ROOT.querySelector('#board').scrollIntoView({behavior:'smooth',block:'center'})});
/* Recherche automatique : toutes les innovations seules et par paires, notées par le même modèle de zones,
   contre l'adversaire choisi puis en moyenne contre tous les systèmes modernes (robustesse). */
function optimise(){
 const A0=getF(st.a),B=FK[st.b],ok=INNOV.list.filter(m=>!INNOV.applicable(A0,m.k)).map(m=>m.k),opp=F.filter(f=>!OLD_SYS.includes(f.k));
 const ps=(A,X,ph)=>E.phaseScore(E.analyse(A,X,ph)),a0=ps(A0,B,'att'),d0=ps(A0,B,'def'),T0=opp.map(f=>E.T(A0,f)),r2=x=>Math.round(x*100)/100,f2=x=>(x>0?'+':x<0?'−':'')+Math.abs(r2(x)).toFixed(2);
 const combos=ok.map(k=>[k]);for(let i=0;i<ok.length;i++)for(let j=i+1;j<ok.length;j++)combos.push([ok[i],ok[j]]);
 const res=combos.map(c=>{const r=INNOV.build(A0,c);if(r.notes.some(n=>!n.ok||n.clash.length))return null;const da=ps(r.A,B,'att')-a0,dd=ps(r.A,B,'def')-d0;return{c,r,da,dd,g:da+dd}}).filter(Boolean);
 // Une paire n'est gardée que si elle apporte plus que sa meilleure moitié : sinon la plus simple suffit.
 const one={};res.forEach(o=>{if(o.c.length===1)one[o.c[0]]=o.g});
 const keep=res.filter(o=>o.c.length===1||o.g>Math.max(one[o.c[0]]||0,one[o.c[1]]||0)+.05).sort((x,y)=>y.g-x.g||x.c.length-y.c.length);
 const pick=[],seen={};for(const o of keep){if(pick.length>=12)break;if(o.c.some(k=>(seen[k]||0)>=2))continue;o.c.forEach(k=>seen[k]=(seen[k]||0)+1);pick.push(o)}
 const top=pick.map(o=>{o.rob=opp.reduce((s,f,i)=>s+(E.T(o.r.A,f)-T0[i]),0)/opp.length;return o});
 const best=top.slice(0,5),robust=top.slice().sort((x,y)=>y.rob-x.rob)[0],nm=c=>c.map(k=>esc(INNOV.by[k].n)).join(' + ');
 if(!best.length||best[0].g<=0){$('#ivo').innerHTML=`<p class="mut">${tr(`Nothing in the catalogue improves your ${esc(A0.n)} against their ${esc(B.n)} on the zone model: your shape already wins the zones it can. Look at execution, not structure.`,`Rien dans le catalogue n’améliore ton ${esc(A0.n)} face à leur ${esc(B.n)} selon le modèle de zones : ton organisation gagne déjà les zones qu’elle peut gagner. Le levier est dans l’exécution, pas dans la structure.`)}</p>`;return}
 $('#ivo').innerHTML=`<h3>${tr(`Best mixes for your ${esc(A0.n)} against their ${esc(B.n)}`,`Meilleurs mélanges pour ton ${esc(A0.n)} face à leur ${esc(B.n)}`)}</h3><p class="mut">${tr(`${combos.length} single innovations and pairs tested; a pair is kept only when it beats its better half. No innovation may appear more than twice in the list. Figures are zone-balance points, the score in the table above.`,`${combos.length} innovations seules et paires testées ; une paire n’est gardée que si elle bat sa meilleure moitié. Aucune innovation n’apparaît plus de deux fois. Les chiffres sont des points d’équilibre des zones, le score du tableau ci-dessus.`)}</p><ol class="ivol">${best.map(o=>`<li><div><b>${nm(o.c)}</b><span>${[[o.da,tr('With the ball','Avec le ballon')],[o.dd,tr('Without the ball','Sans le ballon')]].filter(x=>Math.abs(x[0])>=.005).map(([v,l])=>`${l} <em class="${v>0?'up':'dn'}">${f2(v)}</em>`).join(' · ')} · ${tr('average against every modern system','moyenne face à tous les systèmes modernes')} <em class="${o.rob>0?'up':o.rob<0?'dn':''}">${f2(o.rob)}</em>${o===robust?` <span class="tag">${tr('most robust','le plus robuste')}</span>`:''}</span></div><button type="button" class="btn" data-try="${o.c.join(',')}">${tr('Try it','Essayer')}</button></li>`).join('')}</ol>${robust&&!best.includes(robust)?`<p class="mut">${tr(`Most robust across all opponents: ${nm(robust.c)} (${f2(robust.rob)} on average).`,`Le plus robuste face à tous les adversaires : ${nm(robust.c)} (${f2(robust.rob)} en moyenne).`)}</p>`:''}<p class="mut">${tr('The zone model rewards numbers and reach, not legs, quality or the risk when the ball is lost: every line still has a physical and a coaching cost, listed on its card. A big gain against one opponent with a small average is a plan for this match, not a new identity.','Le modèle de zones récompense le nombre et la portée, pas les jambes, la qualité ni le risque à la perte du ballon : chaque ligne garde un coût physique et pédagogique, détaillé sur sa fiche. Un gros gain contre un adversaire avec une petite moyenne, c’est un plan pour ce match, pas une nouvelle identité.')}</p>`;
}
$('#iv-opt').addEventListener('click',()=>{$('#ivo').innerHTML=`<p class="mut">${tr('Testing every combination…','Test de toutes les combinaisons…')}</p>`;setTimeout(optimise,30)});
$('#ivo').addEventListener('click',e=>{const b=e.target.closest('[data-try]');if(!b)return;iv.on=b.dataset.try.split(',');iv.ph=INNOV.by[iv.on[0]].ph;innov();ROOT.querySelector('#ivf').scrollIntoView({behavior:'smooth',block:'center'})});
ARDOISE.innov=k=>{if(!INNOV.by[k])return;if(INNOV.applicable(getF(st.a),k)){const A=F.find(f=>!OLD_SYS.includes(f.k)&&!INNOV.applicable(f,k));if(A){st.a=A.k;board();counter();squad()}}iv.on=[k];iv.ph=INNOV.by[k].ph;innov();ROOT.querySelector('#innov').scrollIntoView({block:'start'})};
const fromRoute=()=>{const m=ARDOISE.param('coach').match(/^([0-9a-z]+)-([0-9a-z]+)$/);if(m&&FK[m[1]]&&FK[m[2]]){st.a=m[1];st.b=m[2];st.cb=m[2];return true}return false};
fromRoute();
addEventListener('ardoise:route',e=>{if(e.detail.app==='coach'&&fromRoute()){board();counter();squad()}});
drawPitch();board();counter();matrix();squad();
/* État lu par le mode présentation (causerie) */
ARDOISE.coach=()=>{const A=getF(st.a),B=FK[st.b];return{A,B,amb:AMB[st.amb].n,sty:STY[st.sty].n,edge:edge(st.a,st.b),att:lines(E.analyse(A,B,'att')).map(l=>({lab:LB(l.lab),u:l.u,t:l.t,txt:l.txt})),def:lines(E.analyse(A,B,'def')).map(l=>({lab:LB(l.lab),u:l.u,t:l.t,txt:l.txt})),doc:$('#doc')}};
}
