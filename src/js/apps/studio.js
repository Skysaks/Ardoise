{
const ROOT=document.getElementById('app-studio');const $=s=>ROOT.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const LS=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem(k)||'null');localStorage.setItem(k,JSON.stringify(v))}catch(e){return null}};
const saved=LS('studio.brand')||{};
const st={tpl:'forecast',fmt:'P',theme:saved.theme||'pitch',acc:saved.acc||'#3ccf80',brand:saved.brand||'Hors Cadre',handle:saved.handle==null?'@ace_iglesias':saved.handle,slide:0,
 lg:'epl',fx:'0',h:0,a:1,sty:'pos',amb:'bal',term:'half',cover:false,close:false,hook:'',cta:'',metric:'title',fa:'433',fb:'442',ph:'att',mu:'433',mt:'442',sit:'0',role:'ifb',sys:'442',cs:0,qk:1,qp:'auto',custom:LS('studio.custom')};
const FMT={P:[1080,1350],S:[1080,1080],V:[1080,1920],L:[1920,1080]};
const THEMES={
 pitch:{bg:'#0d4a2e',ink:'#ffffff',mut:'rgba(255,255,255,.72)',card:'rgba(255,255,255,.09)',pitch:'#1b6e41',line:'rgba(255,255,255,.7)',home:'#3ccf80',draw:'#c9d2cc',away:'#8fa8f5'},
 night:{bg:'#0a110d',ink:'#eef4f0',mut:'rgba(238,244,240,.66)',card:'rgba(255,255,255,.07)',pitch:'#14532f',line:'rgba(255,255,255,.66)',home:'#3ccf80',draw:'#8e9a94',away:'#7896f2'},
 chalk:{bg:'#ffffff',ink:'#0c1611',mut:'#55645c',card:'#eef3ef',pitch:'#1b6e41',line:'rgba(255,255,255,.75)',home:'#0f7a45',draw:'#aab4ae',away:'#2a52c9'}};
const FNT='"Source Sans 3",system-ui,-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif';
const font=(w,s)=>`${w} ${Math.round(s)}px ${FNT}`;
const pc=x=>Math.round(x*100);
let PAGE=null,AP=1,QE=null;const ez=f=>f<.5?2*f*f:1-((-2*f+2)**2)/2;
let DATE='';const SRCL=()=>{const L=DATA.find(x=>x.key===st.lg)||DATA[0];return L&&L.source==='snapshot'?'feed snapshot':'openfootball, public domain'};
const tag=s=>'#'+String(s).replace(/[^A-Za-z0-9À-ÿ]/g,'');

/* ---------- canvas kit ---------- */
function lines(c,text,maxW){const out=[];String(text).split('\n').forEach(par=>{let ln='';par.split(' ').forEach(w=>{const t=ln?ln+' '+w:w;if(c.measureText(t).width>maxW&&ln){out.push(ln);ln=w}else ln=t});out.push(ln)});return out}
function para(c,text,x,y,maxW,size,weight,color,lh,max){c.font=font(weight,size);c.fillStyle=color;const L=lines(c,text,maxW).slice(0,max||99);L.forEach((l,i)=>c.fillText(l,x,y+i*size*(lh||1.25)));return y+L.length*size*(lh||1.25)}
function fitSize(c,text,maxW,size,weight,min){let s=size;do{c.font=font(weight,s);if(c.measureText(text).width<=maxW)break;s-=2}while(s>(min||20));return s}
function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function chrome(c,W,H,T,i,n,src){if(PAGE){i=PAGE.i;n=PAGE.n}const u=Math.min(W,H)/1080,story=H>W*1.5,ty=story?250*u:96*u,fy=H-(story?300:54)*u;c.fillStyle=T.bg;c.fillRect(0,0,W,H);c.textAlign='left';c.textBaseline='alphabetic';
 c.save();c.globalAlpha=st.theme==='chalk'?.07:.08;c.strokeStyle=T.ink;c.lineWidth=5*u;c.beginPath();c.arc(W+40*u,H+40*u,440*u,0,7);c.stroke();c.beginPath();c.arc(W+40*u,H+40*u,170*u,0,7);c.stroke();c.restore();
 const ini=(st.brand||'').split(/\s+/).filter(Boolean).slice(0,2).map(w=>w[0]).join('').toUpperCase();let bx=64*u;
 if(ini){c.fillStyle=st.acc;rr(c,64*u,ty-42*u,56*u,56*u,14*u);c.fill();c.fillStyle='#0b120e';c.font=font(900,24*u);c.textAlign='center';c.fillText(ini,92*u,ty-5*u);c.textAlign='left';bx=136*u}
 c.fillStyle=T.ink;c.font=font(800,32*u);c.fillText(st.brand||'',bx,ty);
 if(st.handle){c.fillStyle=T.mut;c.font=font(500,28*u);c.textAlign='right';c.fillText(st.handle,W-64*u,ty);c.textAlign='left'}
 c.fillStyle=T.mut;c.font=font(500,21*u);if(src){const L=lines(c,src,W-(n>1?380:128)*u);c.fillText(L[0]+(L.length>1?'…':''),64*u,fy)}
 if(n>1){const dw=18*u,gx=W-64*u-(n-1)*dw*1.6-dw;for(let k=0;k<n;k++){c.beginPath();c.arc(gx+k*dw*1.6+dw/2,fy-8*u,k===i?7*u:5*u,0,7);c.fillStyle=k===i?st.acc:T.mut;c.globalAlpha=k===i?1:.45;c.fill();c.globalAlpha=1}}
 return u}
function region(W,H,u){const story=H>W*1.5,top=(story?330:150)*u,bot=H-(story?360:110)*u,side=64*u;if(W>H*1.2)return{land:true,text:{x:side,y:top,w:W*.38,h:bot-top},vis:{x:W*.38+side*1.5,y:top-20*u,w:W*.62-side*2.5,h:bot-top+20*u}};return{land:false,text:{x:side,y:top,w:W-2*side,h:bot-top},vis:null}}
function arrow(c,x1,y1,x2,y2,col,w,dash){const a=Math.atan2(y2-y1,x2-x1),h=w*3.4;c.strokeStyle=col;c.fillStyle=col;c.lineWidth=w;c.setLineDash(dash||[]);c.beginPath();c.moveTo(x1,y1);c.lineTo(x2-Math.cos(a)*h*.8,y2-Math.sin(a)*h*.8);c.stroke();c.setLineDash([]);c.beginPath();c.moveTo(x2,y2);c.lineTo(x2-h*Math.cos(a-.45),y2-h*Math.sin(a-.45));c.lineTo(x2-h*Math.cos(a+.45),y2-h*Math.sin(a+.45));c.closePath();c.fill()}
function pitch(c,b,T,u,vert){const v=vert==null?b.h>b.w*1.05:vert,sc=v?Math.min(b.w/68,b.h/105):Math.min(b.w/105,b.h/68),pw=(v?68:105)*sc,ph=(v?105:68)*sc,x0=b.x+(b.w-pw)/2,y0=b.y+(b.h-ph)/2;
 const m=(xm,ym)=>v?[x0+ym*sc,y0+(105-xm)*sc]:[x0+xm*sc,y0+ym*sc];const R=(a,bb,cc,d)=>{const p=m(a,bb),q=m(cc,d);return[Math.min(p[0],q[0]),Math.min(p[1],q[1]),Math.abs(q[0]-p[0]),Math.abs(q[1]-p[1])]};
 c.fillStyle=T.pitch;rr(c,x0-14*u,y0-14*u,pw+28*u,ph+28*u,18*u);c.fill();
 for(let k=0;k<10;k++)if(k%2){c.fillStyle='rgba(255,255,255,.045)';c.fillRect(...R(k*10.5,0,(k+1)*10.5,68))}
 c.strokeStyle=T.line;c.lineWidth=Math.max(1.5,2*u);c.strokeRect(...R(0,0,105,68));const a=m(52.5,0),bb=m(52.5,68),cc=m(52.5,34);c.beginPath();c.moveTo(...a);c.lineTo(...bb);c.stroke();c.beginPath();c.arc(cc[0],cc[1],9.15*sc,0,7);c.stroke();
 [[0,16.5,5.5],[105,88.5,99.5]].forEach(([e,pa,ga])=>{c.strokeRect(...R(e,13.84,pa,54.16));c.strokeRect(...R(e,24.84,ga,43.16))});
 return{m,sc,v,P:(x,y)=>m(x*1.05,y*.68),r:Math.max(15*u,Math.min(32*u,sc*2.4))}}
function dot(c,x,y,r,fill,stroke,label,ink,u,hl){c.beginPath();c.arc(x,y,r,0,7);c.fillStyle=fill;c.fill();c.lineWidth=hl?6*u:2*u;c.strokeStyle=hl?'#ffd84d':stroke;c.stroke();if(label){c.fillStyle=ink;c.font=font(800,Math.min(r*.72,label.length>2?r*.62:r*.8));c.textAlign='center';c.textBaseline='middle';c.fillText(label,x,y+1);c.textAlign='left';c.textBaseline='alphabetic'}}
function tri(c,x,y,w,h,ps,cols,u){let cx=x;ps.forEach((p,i)=>{const ww=Math.max(0,w*p-(i<2?4*u:0));c.fillStyle=cols[i];rr(c,cx,y,Math.max(ww,1),h,Math.min(h/2,8*u));c.fill();cx+=w*p})}

/* ---------- shared data helpers ---------- */
const LG=()=>DATA.find(x=>x.key===st.lg)||DATA[0];
function mstats(m){let o=0,bt=0,best=[0,0],bv=0;m.m.forEach((r,i)=>r.forEach((v,j)=>{if(i+j>=3)o+=v;if(i&&j)bt+=v;if(v>bv){bv=v;best=[i,j]}}));return{o,bt,best,bv}}
const when=iso=>new Date(iso).toLocaleString(ARDOISE.lang==='fr'?'fr-FR':'en-GB',{weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
const FK={};F.forEach(f=>FK[f.k]=f);const MOD=F.filter(f=>!OLD_SYS.includes(f.k));
let CM=null;function coachM(){if(CM)return CM;const M={},RA={};F.forEach(A=>{M[A.k]={};F.forEach(B=>M[A.k][B.k]=E.T(A,B))});F.forEach(A=>RA[A.k]=MOD.reduce((s,B)=>s+M[A.k][B.k],0)/MOD.length);let MX=0;const I=(a,b)=>M[a][b]-RA[a]+RA[b];F.forEach(A=>F.forEach(B=>MX=Math.max(MX,Math.abs(I(A.k,B.k)))));CM={edge:(a,b)=>Math.round(I(a,b)/MX*100)};return CM}
function zl(a){const cnt=f=>{let u=0,t=0;a.z.forEach(z=>{if(f(z)){u+=z.u;t+=z.t}});return[u,t]},L=[],add=(lab,[u,t])=>L.push({lab,u,t,d:u-t});
 if(a.ph==='att'){add('Build-up',(([u,t])=>[u+1,t])(cnt(z=>z.i===0)));add('Central midfield',cnt(z=>z.i===1&&z.j>0&&z.j<4));add('Final third',cnt(z=>z.i===2));add('Left flank',cnt(z=>z.i>0&&z.j===0));add('Right flank',cnt(z=>z.i>0&&z.j===4))}
 else{add('Pressing their build-up',(([u,t])=>[u,t+1])(cnt(z=>z.i===2)));add('Central midfield',cnt(z=>z.i===1&&z.j>0&&z.j<4));add('Around your box',cnt(z=>z.i===0));add('Your left flank',cnt(z=>z.i<2&&z.j===0));add('Your right flank',cnt(z=>z.i<2&&z.j===4))}return L}
function mlab(T,i){const s=T.s[i],r=T.r[i],L=s.y<45,R=s.y>55;switch(s.type){case'GK':return'GK';case'FB':return L?'LB':'RB';case'WB':return L?'LWB':'RWB';case'CB':return L?'LCB':R?'RCB':'CB';case'DM':return L?'LDM':R?'RDM':'DM';case'CM':return L?'LCM':R?'RCM':'CM';case'AM':return L?'LAM':R?'RAM':'AM';case'W':return r==='wm'?(L?'LM':'RM'):(L?'LW':'RW');case'ST':return L?'LS':R?'RS':'ST'}return s.type}
const mteam=(k,us,ov)=>{const r=FORM[k].s.map(s=>s.role);if(ov)ov.forEach(([i,rk])=>r[i]=rk);return{us,s:FORM[k].s,r}};
function seqFrames(){if(st.sit==='c'&&st.custom){const q=st.custom;return{n:q.n,US:mteam(q.fu,true),TH:mteam(q.ft,false),FR:q.steps.map(s=>({us:s.us,th:s.th,ball:s.ball,c:s.c}))}}
 const S=SITS[+st.sit]||SITS[0],US=mteam(st.mu,true),TH=mteam(st.mt,false);return{n:S.n,US,TH,FR:ENG.frames(S,US,TH)}}
function roleCtx(rk){for(const fk of ['433','4231','352','442','3421','532']){const f=FORM[fk],b3=f.s.some(s=>s.type==='WB');for(let i=0;i<11;i++){const s=f.s[i],key=s.type==='CB'?(b3?'CB3':'CB4'):s.type;if(COMPAT[key].includes(rk)&&(s.y<=50))return{fk,i}}}return{fk:'433',i:0}}

/* ---------- drawing helpers for boards ---------- */
function drawFrame(c,pt,u,US,TH,A,B,e,hl,opt){opt=opt||{};const lerp=(a,b)=>a+(b-a)*e;
 if(B&&opt.arrows!==false){for(let i=0;i<22;i++){const us=i<11,j=us?i:i-11;if(opt.hide===j&&us)continue;const a=(us?A.us:A.th)[j],b=(us?B.us:B.th)[j];if(Math.hypot((b.x-a.x)*1.05,(b.y-a.y)*.68)<3)continue;const [x1,y1]=pt.P(lerp(a.x,b.x),lerp(a.y,b.y)),[x2,y2]=pt.P(b.x,b.y),d=Math.hypot(x2-x1,y2-y1);if(d<pt.r*1.6)continue;const ux=(x2-x1)/d,uy=(y2-y1)/d;arrow(c,x1+ux*pt.r,y1+uy*pt.r,x2-ux*pt.r*.4,y2-uy*pt.r*.4,us?'rgba(255,255,255,.9)':'rgba(159,180,255,.85)',(us&&j===hl?5:3.2)*u,us?null:[10*u,7*u])}
  const [a1,a2]=pt.P(A.ball[0],A.ball[1]),[b1,b2]=pt.P(B.ball[0],B.ball[1]);if(Math.hypot(b1-a1,b2-a2)>10*u&&!opt.noPass)arrow(c,a1,a2,b1,b2,'#ffd84d',4*u,[4*u,10*u])}
 for(let i=0;i<22;i++){const us=i<11,j=us?i:i-11,a=(us?A.us:A.th)[j],b=B?(us?B.us:B.th)[j]:a,[x,y]=pt.P(lerp(a.x,b.x),lerp(a.y,b.y));dot(c,x,y,pt.r,us?'#ffffff':'#2a52c9',us?'#0d4a2e':'#ffffff',mlab(us?US:TH,j),us?'#0d4a2e':'#ffffff',u,us&&j===hl)}
 const fb=B?Math.min(1,e/.55):0,bx=A.ball[0]+((B?B.ball[0]:A.ball[0])-A.ball[0])*fb,by=A.ball[1]+((B?B.ball[1]:A.ball[1])-A.ball[1])*fb,[qx,qy]=pt.P(bx,by);c.beginPath();c.arc(qx+pt.r*.7,qy-pt.r*.7,pt.r*.42,0,7);c.fillStyle='#ffd84d';c.fill();c.lineWidth=2*u;c.strokeStyle='#3a2e00';c.stroke()}
function boardF(c,b,T,u,A,B,ph,vert){c.fillStyle=T.mut;c.font=font(600,24*u);c.fillText(`White: ${A.n} ${ph==='att'?'with':'without'} the ball. Blue: ${B.n}.`,b.x,b.y+4*u);b={x:b.x,y:b.y+26*u,w:b.w,h:b.h-26*u};const pt=pitch(c,b,T,u,vert),a=E.analyse(A,B,ph);
 a.z.forEach(z=>{const d=z.su-z.st,al=Math.min(.3,Math.abs(d)*.2);if(al<.03)return;const p=pt.P(E.ZX[z.i],E.ZY[z.j]),q=pt.P(E.ZX[z.i+1],E.ZY[z.j+1]);c.fillStyle=d>0?`rgba(255,255,255,${al})`:`rgba(60,100,235,${al*1.5})`;c.fillRect(Math.min(p[0],q[0]),Math.min(p[1],q[1]),Math.abs(q[0]-p[0]),Math.abs(q[1]-p[1]))});
 a.th.forEach(p=>{const [x,y]=pt.P(p.x,p.y);dot(c,x,y,pt.r,'#2a52c9','#fff',p.role,'#fff',u)});a.us.forEach(p=>{const [x,y]=pt.P(p.x,p.y);dot(c,x,y,pt.r,'#fff','#0d4a2e',p.role,'#0d4a2e',u)});return a}

/* ---------- templates ---------- */
const ICON={scene3d:'<path d="M3 18l9-5 9 5-9 4z"/><path d="M12 13V3"/><circle cx="12" cy="5" r="2"/>',sky3d:'<path d="M4 20V12M9 20V6M14 20v-9M19 20V9"/><path d="M2 20h20"/>',terr3d:'<path d="M3 17l9 4 9-4-9-4z"/><path d="M8 15V9M12 17V7M16 15v-4"/>',europe:'<path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/><circle cx="12" cy="12" r="9"/>',upsets:'<path d="M12 4l9 16H3z"/><path d="M12 10v4M12 17v.5"/>',shape:'<circle cx="6" cy="7" r="2"/><circle cx="18" cy="7" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="6" cy="17" r="2"/><circle cx="18" cy="17" r="2"/>',plan:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h4"/>',week:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',term:'<path d="M5 4h11l3 3v13H5z"/><path d="M9 10h6M9 14h6"/>',forecast:'<circle cx="12" cy="12" r="9"/><path d="M12 3v18M3 12h18"/>',round:'<path d="M4 6h16M4 12h16M4 18h16"/>',race:'<path d="M5 20V10M12 20V4M19 20v-7"/>',matchup:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M12 5v14"/>',anim:'<path d="M5 18l5-7 4 4 5-9"/><circle cx="19" cy="6" r="1.5"/>',role:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 15-5 16 0"/>',beat:'<path d="M4 20L20 4M14 4h6v6"/>',hist:'<path d="M12 7v5l3 3"/><circle cx="12" cy="12" r="9"/>',quiz:'<path d="M9 9a3 3 0 1 1 4 2.8c-.8.4-1 1-1 2.2M12 17v.5"/>'};
const TPL={};

TPL.forecast={n:'Match forecast',ctl(){const L=LG(),fx=L.f.map((f,i)=>[f,i]);return sel('lg','League',DATA.map(x=>[x.key,x.name]))+sel('fx','Fixture',fx.map(([f,i])=>[String(i),`${L.T[L.idx[f[0]]].name} v ${L.T[L.idx[f[1]]].name}`]).concat([['c','Any two clubs…']]))+(st.fx==='c'?`<div class="row2">${sel('h','Home',L.T.map((t,i)=>[String(i),t.name]))}${sel('a','Away',L.T.map((t,i)=>[String(i),t.name]))}</div>`:'')},
 pick(){const L=LG();if(st.fx==='c')return{L,i:+st.h,j:+st.a===+st.h?(+st.h+1)%L.N:+st.a,f:null};let f=L.f[+st.fx];if(!f){f=L.f[0];st.fx='0'}if(!f)return{L,i:0,j:1,f:null};return{L,i:L.idx[f[0]],j:L.idx[f[1]],f}},
 slides(){return[(c,W,H,T)=>{const{L,i,j,f}=this.pick(),m=L.P[i][j],s=mstats(m),Hn=L.T[i].name,An=L.T[j].name,u=chrome(c,W,H,T,0,1,`Goal-based Poisson model, 10,000 simulated seasons. Data: ${SRCL()}, results to ${DATE}.`),R=region(W,H,u),b=R.land?R.text:R.text;
  let y=b.y+20*u;c.fillStyle=st.acc;c.font=font(700,30*u);c.fillText(`${L.name}${f?' · '+when(f[2]):''}`,b.x,y);
  const ts=fitSize(c,Hn.length>An.length?Hn:An,b.w,R.land?110*u:(H>W*1.5?130*u:112*u),850,40*u);y+=30*u+ts*.9;c.fillStyle=T.ink;c.font=font(850,ts);c.fillText(Hn,b.x,y);y+=ts*.62;c.fillStyle=T.mut;c.font=font(600,38*u);c.fillText('v',b.x,y);y+=ts*.95;c.fillStyle=T.ink;c.font=font(850,ts);c.fillText(An,b.x,y);
  const B=R.land?R.vis:{x:b.x,y:Math.max(y+60*u,H*.47),w:b.w,h:0};let yy=R.land?B.y+120*u:B.y;const cw=B.w/3,cols=[T.home,T.draw,T.away],labs=[`${Hn} win`,'Draw',`${An} win`];
  [m.h,m.d,m.a].forEach((p0,k)=>{const p=p0*AP;c.fillStyle=cols[k];c.font=font(850,fitSize(c,'100%',cw-24*u,(R.land?150:116)*u,850,40*u));c.fillText(pc(p)+'%',B.x+k*cw,yy+110*u);c.fillStyle=T.mut;c.font=font(600,28*u);c.fillText(labs[k].length>16?labs[k].slice(0,15)+'…':labs[k],B.x+k*cw,yy+156*u)});
  yy+=200*u;c.fillStyle=T.card;rr(c,B.x,yy,B.w,26*u,8*u);c.fill();tri(c,B.x,yy,B.w*AP,26*u,[m.h,m.d,m.a],cols,u);yy+=90*u;c.globalAlpha=clamp01((AP-.55)/.45);
  const facts=[['Most likely score',`${s.best[0]}–${s.best[1]}`],['Expected goals',`${m.lh.toFixed(1)} – ${m.la.toFixed(1)}`],['Over 2.5 goals',pc(s.o)+'%'],['Both teams score',pc(s.bt)+'%']];
  facts.forEach(([k,v],n)=>{const x=B.x+(n%2)*B.w/2,yv=yy+Math.floor(n/2)*110*u;c.fillStyle=T.mut;c.font=font(600,26*u);c.fillText(k,x,yv);c.fillStyle=T.ink;c.font=font(800,52*u);c.fillText(v,x,yv+58*u)});
  if(f&&f[3]!=null){c.fillStyle=T.mut;c.font=font(600,26*u);c.fillText(`Market feed: ${Math.round(f[3])}% / ${Math.round(f[4])}% / ${Math.round(f[5])}%`,B.x,yy+250*u)}c.globalAlpha=1}]},
 anim:'reveal',hooks(){const{L,i,j}=this.pick();return[`Who wins ${L.T[i].name} v ${L.T[j].name}? We ran the numbers.`,`${L.T[i].name} v ${L.T[j].name}: the model has a favourite.`,'One match, three outcomes, real probabilities.']},
 text(){const{L,i,j,f}=this.pick(),m=L.P[i][j],s=mstats(m),Hn=L.T[i].name,An=L.T[j].name,fav=m.h>m.a?Hn:An,fp=Math.max(m.h,m.a);
  const mk=f&&f[3]!=null,gap=mk?Math.round((m.h-f[3]/100)*100):null;
  return{ig:`${Hn} v ${An}, ${L.name}.\n\nOur model: ${Hn} ${pc(m.h)}%, draw ${pc(m.d)}%, ${An} ${pc(m.a)}%. Most likely score ${s.best[0]}–${s.best[1]}, expected goals ${m.lh.toFixed(1)} to ${m.la.toFixed(1)}.${mk?`\n\nThe market feed has ${Hn} at ${Math.round(f[3])}%. ${Math.abs(gap)>=5?`That is a ${Math.abs(gap)}-point gap: our model only knows results, the market also prices injuries and line-ups.`:'Model and market agree.'}`:''}\n\nWho are you backing?\n\n${tag(L.name)} ${tag(Hn)} ${tag(An)} #FootballAnalytics #Football`,
  x:`${Hn} v ${An}: ${fav} ${pc(fp)}% to win in our model, draw ${pc(m.d)}%. Most likely ${s.best[0]}–${s.best[1]}.${mk?` Market: ${Math.round(f[3])}/${Math.round(f[4])}/${Math.round(f[5])}.`:''}`,
  nl:`${Hn} against ${An} looks ${fp>.55?'one-sided':fp>.42?'leaning one way':'genuinely open'}. Our goal-based model makes ${fav} ${pc(fp)}% favourites, with a ${pc(m.d)}% chance of a draw and ${s.best[0]}–${s.best[1]} the single most likely score (${pc(s.bv)}%). ${mk?`The market feed is at ${Math.round(f[3])}/${Math.round(f[4])}/${Math.round(f[5])}; where the two disagree, the market probably knows something about team news that results alone cannot show.`:''}`}}};

TPL.round={n:'Round predictions',ctl(){return sel('lg','League',DATA.map(x=>[x.key,x.name]))},
 anim:'reveal',hooks(){const{L}=this.rows();return[`Every ${L.name} match this round, in one graphic.`,'The safest bet and the coin flip of the round.','Ten matches, thirty probabilities.']},
 rows(){const L=LG(),F2=L.f,t0=Math.min(...F2.map(f=>Date.parse(f[2])));return{L,R:F2.filter(f=>Date.parse(f[2])<t0+6*864e5).slice(0,10).map(f=>{const i=L.idx[f[0]],j=L.idx[f[1]];return{f,H:L.T[i].name,A:L.T[j].name,m:L.P[i][j]}})}},
 slides(){return[(c,W,H,T)=>{const{L,R}=this.rows(),u=chrome(c,W,H,T,0,1,`Goal-based Poisson model. Data: ${SRCL()}, results to ${DATE}.`),side=64*u;let y=region(W,H,u).text.y+40*u;
  c.fillStyle=st.acc;c.font=font(700,30*u);c.fillText(L.name,side,y);y+=74*u;c.fillStyle=T.ink;c.font=font(850,68*u);c.fillText('This round in numbers',side,y);y+=50*u;
  const land=W>H*1.2,cols=land?2:1,cw=(W-2*side-(cols-1)*40*u)/cols,rows=Math.ceil(R.length/cols),rh=Math.min(land?150*u:116*u,(BOT(W,H,u)-y-30*u)/rows);
  R.forEach((r,k)=>{const cx=side+Math.floor(k/rows)*(cw+40*u),cy=y+(k%rows)*rh+rh*.32;c.fillStyle=T.ink;c.font=font(750,Math.min(32*u,rh*.28));c.fillText(r.H,cx,cy);c.textAlign='right';c.fillText(r.A,cx+cw,cy);c.textAlign='left';
   const rp=clamp01(AP*1.7-k*.07);tri(c,cx,cy+rh*.12,cw*rp,Math.min(18*u,rh*.15),[r.m.h,r.m.d,r.m.a],[T.home,T.draw,T.away],u);c.font=font(700,Math.min(24*u,rh*.22));c.fillStyle=T.mut;const ly=cy+rh*.12+Math.min(18*u,rh*.15)+Math.min(28*u,rh*.26);c.fillText(pc(r.m.h)+'%',cx,ly);c.textAlign='center';c.fillText(pc(r.m.d)+'%',cx+cw/2,ly);c.textAlign='right';c.fillText(pc(r.m.a)+'%',cx+cw,ly);c.textAlign='left'})}]},
 text(){const{L,R}=this.rows(),top=R.slice().sort((a,b)=>Math.max(b.m.h,b.m.a)-Math.max(a.m.h,a.m.a))[0],open=R.slice().sort((a,b)=>Math.max(a.m.h,a.m.a)-Math.max(b.m.h,b.m.a))[0],fav=r=>r.m.h>r.m.a?r.H:r.A;
  return{ig:`${L.name}: the whole round in one graphic.\n\nBiggest favourite: ${fav(top)} (${pc(Math.max(top.m.h,top.m.a))}%) in ${top.H} v ${top.A}.\nClosest call: ${open.H} v ${open.A}, nobody above ${pc(Math.max(open.m.h,open.m.a))}%.\n\nWhich result would surprise you most?\n\n${tag(L.name)} #FootballAnalytics #Predictions`,
  x:`${L.name} round, model view: safest pick ${fav(top)} (${pc(Math.max(top.m.h,top.m.a))}%), most open ${open.H} v ${open.A}.`,
  nl:`Across the ${R.length} ${L.name} fixtures this round, the model's strongest call is ${fav(top)} at ${pc(Math.max(top.m.h,top.m.a))}%, and the most open match is ${open.H} against ${open.A}. Remember that even the strongest favourite here loses or draws ${100-pc(Math.max(top.m.h,top.m.a))} times in 100.`}}};

TPL.race={n:'Title race',ctl(){return sel('lg','League',DATA.map(x=>[x.key,x.name]))+seg('metric','Race',[['title','Title'],['top4','Top 4'],['drop','Relegation']])},
 data(){const L=LG(),k=st.metric,val=t=>k==='drop'?t.drop+(t.po||0):t[k];return{L,k,val,T:L.T.slice().sort((a,b)=>val(b)-val(a)).slice(0,8)}},
 slides(){return[(c,W,H,T)=>{const{L,k,val,T:R}=this.data(),u=chrome(c,W,H,T,0,1,`10,000 simulated seasons. Data: ${SRCL()}, results to ${DATE}.`),side=64*u,lab={title:'title',top4:'top 4',drop:'relegation'}[k];let y=region(W,H,u).text.y+40*u;
  c.fillStyle=st.acc;c.font=font(700,30*u);c.fillText(`${L.name} · ${lab} race`,side,y);y+=20*u;y=para(c,`${R[0].name} ${k==='drop'?'are most at risk':'lead the way'}: ${pc(val(R[0]))}%`,side,y+64*u,W-2*side,66*u,850,T.ink,1.08,3)+10*u;
  const rh=Math.min(110*u,(BOT(W,H,u)-y-30*u)/R.length),bw=W-2*side-300*u;
  R.forEach((t,n)=>{const cy=y+n*rh+rh*.55,v=val(t);c.fillStyle=T.ink;c.font=font(750,Math.min(34*u,rh*.36));c.fillText(t.name,side,cy);c.fillStyle=T.card;rr(c,side+300*u,cy-rh*.24,bw-120*u,rh*.3,6*u);c.fill();const vp=v*clamp01(AP*1.6-n*.07);c.fillStyle=n===0?st.acc:T.home;rr(c,side+300*u,cy-rh*.24,Math.max(6*u,(bw-120*u)*vp),rh*.3,6*u);c.fill();c.fillStyle=T.ink;c.font=font(800,Math.min(34*u,rh*.36));c.textAlign='right';c.fillText(v<.005?'<1%':pc(vp)+'%',W-side,cy);c.textAlign='left';c.fillStyle=T.mut;c.font=font(500,Math.min(22*u,rh*.22));c.fillText(`${t.pts} pts now, ${Math.round(t.mean)} projected`,side,cy+rh*.3)})}]},
 anim:'reveal',hooks(){const{L,val,T:R}=this.data();return[`We simulated the ${L.name} 10,000 times.`,`${R[0].name}: ${pc(val(R[0]))}%. Is it over?`,`The ${L.name} race, in probabilities, not opinions.`]},
 text(){const{L,k,val,T:R}=this.data(),lab={title:'title',top4:'top-four',drop:'relegation'}[k];return{ig:`${L.name} ${lab} race after 10,000 simulated seasons.\n\n${R.slice(0,4).map((t,i)=>`${i+1}. ${t.name}: ${pc(val(t))}%`).join('\n')}\n\nToo high, too low? Tell us below.\n\n${tag(L.name)} #FootballAnalytics`,
  x:`${L.name} ${lab} odds from 10,000 simulated seasons: ${R.slice(0,3).map(t=>`${t.name} ${pc(val(t))}%`).join(', ')}.`,
  nl:`We played out the rest of the ${L.name} season 10,000 times. In the ${lab} race, ${R[0].name} come out on top in ${pc(val(R[0]))}% of them, ahead of ${R[1].name} (${pc(val(R[1]))}%). Each club's final total varies by around fifteen points between a poor and a hot run, which is why nothing here is settled yet.`}}};

TPL.matchup={n:'Tactical matchup',ctl(){const o=F.map(f=>[f.k,f.n]);return `<div class="row2">${sel('fa','Your system',o)}${sel('fb','Opponent',o)}</div>`+seg('ph','Phase',[['att','With the ball'],['def','Without it']])},
 slides(){return[(c,W,H,T)=>{const A=FK[st.fa],B=FK[st.fb],u=chrome(c,W,H,T,0,1,'Structural model: numbers per zone, not a prediction of the result.'),R=region(W,H,u),b=R.text;const a=E.analyse(A,B,st.ph),L=zl(a),k=L.slice(1),pos=k.filter(x=>x.d>0).sort((x,y)=>y.d-x.d)[0],neg=k.filter(x=>x.d<0).sort((x,y)=>x.d-y.d)[0];
  let y=b.y+20*u;c.fillStyle=st.acc;c.font=font(700,30*u);c.fillText(`${A.n} v ${B.n} · ${st.ph==='att'?'with the ball':'without the ball'}`,b.x,y);
  const head=pos?`${pos.lab} ${pos.u} v ${pos.t} for the ${A.n}${neg?`, ${neg.lab.toLowerCase()} ${neg.u} v ${neg.t} against`:''}`:`No zone where the ${A.n} has the numbers`;
  y=para(c,head,b.x,y+70*u,b.w,R.land?58*u:60*u,850,T.ink,1.08,4)+16*u;
  if(R.land){L.forEach((l,n)=>{c.fillStyle=T.mut;c.font=font(600,28*u);c.fillText(l.lab,b.x,y+n*64*u+30*u);c.fillStyle=l.d>0?T.home:l.d<0?'#ff6b57':T.ink;c.font=font(800,34*u);c.textAlign='right';c.fillText(`${l.u} v ${l.t}`,b.x+b.w,y+n*64*u+30*u);c.textAlign='left'});boardF(c,R.vis,T,u,A,B,st.ph,false)}
  else{const bh=BOT(W,H,u)-y-(W>=H?20*u:190*u);boardF(c,{x:b.x,y,w:b.w,h:bh},T,u,A,B,st.ph,false);if(W<H){const yy=y+bh+40*u;L.slice(1,5).forEach((l,n)=>{const x=b.x+(n%2)*b.w/2,yv=yy+Math.floor(n/2)*70*u;c.fillStyle=T.mut;c.font=font(600,24*u);c.fillText(l.lab,x,yv);c.fillStyle=l.d>0?T.home:l.d<0?'#ff6b57':T.ink;c.font=font(800,34*u);c.fillText(`${l.u} v ${l.t}`,x+250*u,yv)})}}}]},
 text(){const A=FK[st.fa],B=FK[st.fb],a=E.analyse(A,B,st.ph),L=zl(a),e=coachM().edge(st.fa,st.fb),best=L.slice(1).sort((x,y)=>y.d-x.d)[0],worst=L.slice(1).sort((x,y)=>x.d-y.d)[0];
  return{ig:`${A.n} against ${B.n}: where are the numbers ${st.ph==='att'?'with the ball':'without it'}?\n\n${L.map(l=>`${l.lab}: ${l.u} v ${l.t}`).join('\n')}\n\nThe ${A.n} is strongest in ${best.lab.toLowerCase()} and most exposed in ${worst.lab.toLowerCase()}. Matchup edge on our structural model: ${e>0?'+':''}${e}.\n\nHow would you exploit it?\n\n#Tactics #FootballTactics #${A.n.replace(/\W/g,'')}`,
  x:`${A.n} v ${B.n} ${st.ph==='att'?'in possession':'out of possession'}: ${best.lab.toLowerCase()} ${best.u} v ${best.t}, ${worst.lab.toLowerCase()} ${worst.u} v ${worst.t}. Structure is where the plan starts.`,
  nl:`Put a ${A.n} against a ${B.n} and the shapes alone tell a story. ${st.ph==='att'?'With the ball':'Without the ball'}, the ${A.n} has ${best.u} against ${best.t} in ${best.lab.toLowerCase()} but ${worst.u} against ${worst.t} in ${worst.lab.toLowerCase()}. Players and intensity decide matches, but this is where a game plan begins.`}}};

TPL.anim={n:'Animated situation',anim:{dur:()=>{const n=seqFrames().FR.length;return(n-1)*2.4+2.4},draw(c,W,H,T,t){const q=seqFrames(),n=q.FR.length,tt=Math.max(0,t-1.2),k=Math.min(n-1,Math.floor(tt/2.4)),f=k>=n-1?0:Math.min(1,(tt-k*2.4)/(2.4*.8));drawAnim(c,W,H,T,q,k,ez(f),0,1)}},hooks(){const q=seqFrames();return[`Watch the runs, not the ball: ${q.n.toLowerCase()}.`,`${q.n}, step by step.`,'Pause it. Where would you go?']},ctl(){const o=Object.entries(FORM).map(([k,f])=>[k,f.n]);return `<div class="row2">${sel('mu','Your system',o)}${sel('mt','Opponent',o)}</div>`+sel('sit','Situation',SITS.map((s,i)=>[String(i),s.n]).concat(st.custom?[['c','Imported: '+st.custom.n]]:[]))+imp()},
 slides(){const q=seqFrames();return q.FR.map((Fk,k)=>(c,W,H,T)=>drawAnim(c,W,H,T,q,k,0,k,q.FR.length))},
 text(){const q=seqFrames(),steps=q.FR.map((F,k)=>{const ph=F.us.map((p,j)=>[p,j]).filter(([p])=>p.ph).slice(0,2).map(([p,j])=>`the ${mlab(q.US,j)} ${p.ph}`);return `Step ${k+1}. ${F.c}${ph.length?' Watch '+ph.join(', and ')+'.':''}`});
  return{ig:`${q.n}: ${q.US.s===FORM[st.mu].s?FORM[st.mu].n:''} against a ${FORM[q.TH===undefined?'442':st.mt].n}, step by step.\n\n${q.FR.map((F,k)=>`${k+1}. ${F.c}`).join('\n')}\n\nSave it for your next session.\n\n#Tactics #Coaching #FootballTactics`,
  x:`${q.n} in ${q.FR.length} steps. Watch the runs, not the ball.`,
  script:steps.join('\n\n'),
  nl:`This week's breakdown: ${q.n.toLowerCase()}. ${q.FR.map(F=>F.c).join(' ')}`}}};
function drawAnim(c,W,H,T,q,k,e,si,n,hl){const u=chrome(c,W,H,T,si,n,'Teaching model: rule-based movement, not tracking data.'),R=region(W,H,u),b=R.text,A=q.FR[k],B=q.FR[Math.min(q.FR.length-1,k+1)],last=k>=q.FR.length-1;
 let y=b.y+20*u;c.fillStyle=st.acc;c.font=font(700,30*u);c.fillText(`${q.n} · step ${Math.min(q.FR.length,k+(e>.5?2:1))}/${q.FR.length}`,b.x,y);
 const cap=q.FR[Math.min(q.FR.length-1,k+(e>.5?1:0))].c||'';
 if(R.land){y=para(c,cap,b.x,y+70*u,b.w,46*u,800,T.ink,1.15,7);drawFrame(c,pitch(c,R.vis,T,u,false),u,q.US,q.TH,A,last?null:B,e,hl==null?null:hl)}
 else{const capH=W>=H?150*u:250*u;y=para(c,cap,b.x,y+62*u,b.w,W>=H?38*u:44*u,800,T.ink,1.15,4)+20*u;const pt=pitch(c,{x:b.x,y,w:b.w,h:BOT(W,H,u)-y-10*u},T,u,H>W*1.5);drawFrame(c,pt,u,q.US,q.TH,A,last?null:B,e,hl==null?null:hl)}}

TPL.role={n:'Role explainer',anim:{dur:()=>5*2.4+2.4,draw(c,W,H,T,t){const C=TPL.role.ctx(),FR=ENG.frames(SITS[1],C.US,C.TH),q={n:`${C.a.n}: positional attack`,US:C.US,TH:C.TH,FR},n=FR.length,tt=Math.max(0,t-1.2),k=Math.min(n-1,Math.floor(tt/2.4)),f=k>=n-1?0:Math.min(1,(tt-k*2.4)/(2.4*.8));drawAnim(c,W,H,T,q,k,ez(f),0,1,C.i)}},hooks(){const a=AR[st.role];return[`What does ${/^[aeiou]/i.test(a.n)?'an':'a'} ${a.n.toLowerCase()} actually do?`,`The ${a.n.toLowerCase()}, explained in five slides.`,`Not every ${a.t==='FB'?'full-back':'player'} plays the same role.`]},ctl(){return sel('role','Role',Object.entries(AR).map(([k,a])=>[k,a.n]))},
 ctx(){const rk=st.role,{fk,i}=roleCtx(rk),US=mteam(fk,true,[[i,rk]]),TH=mteam('442',false),acts=[];SITS.forEach(S=>ENG.frames(S,US,TH).forEach(F=>{const p=F.us[i];if(p.ph&&!acts.some(a=>a[1]===p.ph))acts.push([S.n,p.ph])}));return{rk,a:AR[rk],fk,i,US,TH,acts}},
 slides(){const C=this.ctx(),a=C.a,n=5,S=[];
  const head=(c,W,H,T,k,kick,title)=>{const u=chrome(c,W,H,T,k,n,`${a.n} in a ${FORM[C.fk].n}. Teaching model.`),R=region(W,H,u),b=R.text;let y=b.y+20*u;c.fillStyle=st.acc;c.font=font(700,30*u);c.fillText(kick,b.x,y);y=para(c,title,b.x,y+74*u,b.w,R.land?64*u:70*u,850,T.ink,1.06,3);return{u,R,b,y}};
  const pitchFrame=(c,W,H,T,o,F,y)=>{const box=o.R.land?o.R.vis:{x:o.b.x,y:y+30*o.u,w:o.b.w,h:BOT(W,H,o.u)-y-40*o.u};drawFrame(c,pitch(c,box,T,o.u,o.R.land?false:box.h>box.w*1.3),o.u,C.US,C.TH,F,null,0,C.i,{arrows:false})};
  S.push((c,W,H,T)=>{const o=head(c,W,H,T,0,'Role explained',`What does ${/^[aeiou]/i.test(a.n)?'an':'a'} ${a.n.toLowerCase()} do?`);let y=para(c,a.sum,o.b.x,o.y+20*o.u,o.b.w,36*o.u,500,T.mut,1.3,4);const box=o.R.land?o.R.vis:{x:o.b.x,y:y+30*o.u,w:o.b.w,h:BOT(W,H,o.u)-y-40*o.u},pt=pitch(c,box,T,o.u,false),pts=[];SITS.forEach(Sx=>ENG.frames(Sx,C.US,C.TH).forEach(F=>pts.push(F.us[C.i])));pts.forEach(p=>{const [x,yy]=pt.P(p.x,p.y);c.beginPath();c.arc(x,yy,pt.r*.7,0,7);c.fillStyle='rgba(255,216,77,.35)';c.fill()});c.fillStyle='#fff';c.font=font(700,24*o.u);const [lx,ly]=pt.P(60,96);c.fillText('Where he plays across 8 situations',Math.min(lx,box.x+20*o.u),ly)});
  const fs=ENG.frames(SITS[1],C.US,C.TH)[2],fd=ENG.frames(SITS[4],C.US,C.TH)[1];
  S.push((c,W,H,T)=>{const o=head(c,W,H,T,1,'With the ball',a.wb[0]);const y=para(c,a.wb[1],o.b.x,o.y+20*o.u,o.b.w,36*o.u,500,T.mut,1.3,3);pitchFrame(c,W,H,T,o,fs,y)});
  S.push((c,W,H,T)=>{const o=head(c,W,H,T,2,'Without the ball',a.wo[0]);const y=para(c,a.wo[1],o.b.x,o.y+20*o.u,o.b.w,36*o.u,500,T.mut,1.3,3);pitchFrame(c,W,H,T,o,fd,y)});
  S.push((c,W,H,T)=>{const o=head(c,W,H,T,3,'Key actions','His runs, situation by situation');let y=o.y+30*o.u;const box=o.R.land?o.R.vis:o.b;let yy=o.R.land?box.y+60*o.u:y;C.acts.slice(0,6).forEach(([sn,ph])=>{c.fillStyle=st.acc;c.font=font(700,26*o.u);c.fillText(sn,box.x,yy);yy=para(c,ph[0].toUpperCase()+ph.slice(1),box.x,yy+46*o.u,box.w,38*o.u,750,T.ink,1.2,2)+30*o.u});if(!C.acts.length)para(c,'Mostly holds his position: his value is in where he stands.',box.x,yy,box.w,38*o.u,700,T.ink)});
  S.push((c,W,H,T)=>{const o=head(c,W,H,T,4,'Profile','What the role demands');let y=o.y+40*o.u;const box=o.R.land?o.R.vis:o.b;let yy=o.R.land?box.y+80*o.u:y;a.x.forEach(x=>{c.font=font(800,46*o.u);const w=c.measureText(x).width+60*o.u;c.fillStyle=T.card;rr(c,box.x,yy-50*o.u,w,74*o.u,37*o.u);c.fill();c.fillStyle=T.ink;c.fillText(x,box.x+30*o.u,yy);yy+=100*o.u});para(c,`In transition: ${a.tr}`,box.x,yy+30*o.u,box.w,34*o.u,500,T.mut,1.3,4);para(c,'Who plays this role best right now? Tell us below.',box.x,(BOT(W,H,o.u)-60*o.u),box.w,34*o.u,800,st.acc,1.2,2)});
  return S},
 text(){const C=this.ctx(),a=C.a;return{ig:`What does ${/^[aeiou]/i.test(a.n)?'an':'a'} ${a.n.toLowerCase()} actually do?\n\n${a.sum}\n\nWith the ball: ${a.wb.join('; ').toLowerCase()}.\nWithout it: ${a.wo.join('; ').toLowerCase()}.\nIn transition: ${a.tr}\n\nNeeds: ${a.x.join(', ').toLowerCase()}.\n\nWho plays it best right now?\n\n#Tactics #FootballTactics ${tag(a.n)}`,
  x:`The ${a.n.toLowerCase()} in one line: ${a.sum}`,
  nl:`Role of the week: the ${a.n.toLowerCase()}. ${a.sum} With the ball, he ${a.wb[0].toLowerCase()}; without it, he ${a.wo[0].toLowerCase()}. It demands ${a.x.join(', ').toLowerCase()}.`,
  script:`Slide 1. What does a ${a.n.toLowerCase()} do? ${a.sum}\n\nSlide 2. With the ball: ${a.wb.join('. ')}.\n\nSlide 3. Without the ball: ${a.wo.join('. ')}.\n\nSlide 4. Key actions: ${C.acts.slice(0,4).map(x=>x[1]).join('; ')}.\n\nSlide 5. It demands ${a.x.join(', ').toLowerCase()}. Who does it best?`}}};

TPL.beat={n:'How to beat a system',ctl(){return sel('sys','System',MOD.map(f=>[f.k,f.n]))},
 data(){const B=FK[st.sys],e=coachM().edge,rank=MOD.filter(f=>f.k!==B.k).sort((x,y)=>e(y.k,B.k)-e(x.k,B.k)).slice(0,3);return{B,rank,e,P:COUNTER[B.k]}},
 slides(){const D=this.data(),n=6,S=[];
  const head=(c,W,H,T,k,kick,title,sz)=>{const u=chrome(c,W,H,T,k,n,'Structural model plus common coaching principles.'),R=region(W,H,u),b=R.text;let y=b.y+20*u;c.fillStyle=st.acc;c.font=font(700,30*u);c.fillText(kick,b.x,y);y=para(c,title,b.x,y+74*u,b.w,(sz||62)*u,850,T.ink,1.08,5);return{u,R,b,y}};
  const bd=(c,H,T,o,A,B,ph,y)=>{boardF(c,o.R.land?o.R.vis:{x:o.b.x,y:y+30*o.u,w:o.b.w,h:BOT(W,H,o.u)-y-40*o.u},T,o.u,A,B,ph,false)};
  S.push((c,W,H,T)=>{const o=head(c,W,H,T,0,'Tactics',`How to beat a ${D.B.n}`,84);bd(c,H,T,o,D.rank[0],D.B,'def',o.y)});
  D.P.forEach((p,k)=>S.push((c,W,H,T)=>{const o=head(c,W,H,T,k+1,`Principle ${k+1}`,p,R0(W,H)?50:54);bd(c,H,T,o,D.rank[k]||D.rank[0],D.B,'att',o.y)}));
  S.push((c,W,H,T)=>{const o=head(c,W,H,T,4,'The shapes that trouble it most','Three counter-systems');let y=o.y+40*o.u;const box=o.R.land?o.R.vis:o.b;let yy=o.R.land?box.y+80*o.u:y;D.rank.forEach(f=>{c.fillStyle=T.ink;c.font=font(850,64*o.u);c.fillText(f.n,box.x,yy+40*o.u);c.fillStyle=T.home;c.textAlign='right';c.fillText((D.e(f.k,D.B.k)>0?'+':'')+D.e(f.k,D.B.k),box.x+box.w,yy+40*o.u);c.textAlign='left';yy+=120*o.u});para(c,'Matchup edge on a −100 to +100 scale: how well the two shapes fit, not who wins.',box.x,yy+20*o.u,box.w,28*o.u,500,T.mut,1.3,3)});
  S.push((c,W,H,T)=>{const o=head(c,W,H,T,5,'Your turn',`Which ${D.B.n} have you struggled against?`);para(c,'Save this for your next game plan, and tell us below which principle worked for your team.',o.b.x,o.y+30*o.u,o.b.w,38*o.u,600,T.mut,1.3,5)});
  return S},
 text(){const D=this.data();return{ig:`How to beat a ${D.B.n}, in three principles:\n\n${D.P.map((p,i)=>`${i+1}. ${p}`).join('\n')}\n\nShapes that trouble it most on our structural model: ${D.rank.map(f=>f.n).join(', ')}.\n\nSave it for your next game plan.\n\n#Tactics #Coaching #FootballTactics`,
  x:`Beating a ${D.B.n}: ${D.P[0].split(':')[0].toLowerCase()}. Best counter-shapes on our model: ${D.rank.map(f=>f.n).join(', ')}.`,
  nl:`Facing a ${D.B.n} this weekend? ${D.P.join(' ')} On our structural model, the ${D.rank[0].n} is the shape that fits best against it.`}}};
const R0=(W,H)=>W>H*1.2;

TPL.hist={n:'Tactical history',ctl(){return sel('cs','Match',CS.map((c,i)=>[String(i),`${c.y}: ${c.t}`]))},
 slides(){const C=CS[+st.cs]||CS[0],n=4,S=[];
  const head=(c,W,H,T,k,kick,title,sz)=>{const u=chrome(c,W,H,T,k,n,C.m),R=region(W,H,u),b=R.text;let y=b.y+20*u;c.fillStyle=st.acc;c.font=font(700,30*u);c.fillText(kick,b.x,y);y=para(c,title,b.x,y+74*u,b.w,(sz||70)*u,850,T.ink,1.06,4);return{u,R,b,y}};
  S.push((c,W,H,T)=>{const o=head(c,W,H,T,0,`Tactical history · ${C.y}`,C.t,86);boardF(c,o.R.land?o.R.vis:{x:o.b.x,y:o.y+40*o.u,w:o.b.w,h:(BOT(W,H,o.u)-40*o.u)-o.y-40*o.u},T,o.u,FK[C.a],FK[C.b],'att',false)});
  S.push((c,W,H,T)=>{const o=head(c,W,H,T,1,'What happened',C.m,44);const box=o.R.land?o.R.vis:o.b;para(c,C.w,box.x,(o.R.land?box.y+60*o.u:o.y+40*o.u),box.w,42*o.u,600,T.ink,1.35,14)});
  S.push((c,W,H,T)=>{const o=head(c,W,H,T,2,'The lesson',C.l,68)});
  S.push((c,W,H,T)=>{const o=head(c,W,H,T,3,'Try it yourself',`Load ${FK[C.a].n} against ${FK[C.b].n} and see where the numbers fall.`,58);para(c,'Which match changed how you see the game? Tell us below.',o.b.x,o.y+40*o.u,o.b.w,38*o.u,700,st.acc,1.3,3)});
  return S},
 text(){const C=CS[+st.cs]||CS[0];return{ig:`${C.t} (${C.m}).\n\n${C.w}\n\nThe lesson: ${C.l}\n\nWhich match changed how you see the game?\n\n#FootballHistory #Tactics #FootballTactics`,x:`${C.t}, ${C.y}. ${C.l}`,nl:`From the archive: ${C.t}, ${C.m}. ${C.w} ${C.l}`}}};

TPL.quiz={n:'Quiz',anim:{dur:()=>10,draw(c,W,H,T,t){const S=TPL.quiz.slides();if(t<5){S[0](c,W,H,T);const u=Math.min(W,H)/1080;if(t>1.5){const n=Math.max(1,3-Math.floor(t-2));c.save();c.fillStyle='rgba(0,0,0,.35)';c.beginPath();c.arc(W-150*u,H*.3,90*u,0,7);c.fill();c.fillStyle='#ffd84d';c.font=font(900,110*u);c.textAlign='center';c.textBaseline='middle';c.fillText(String(n),W-150*u,H*.3+6*u);c.restore()}}else{QE=ez(clamp01((t-5)/2.2));S[1](c,W,H,T);QE=null}}},hooks(){const D=this.data();return[`Where does the ${mlab(D.q.US,D.p)} go next? 90% get this wrong.`.replace('90% get this wrong','Only one answer is right'),'Think like a coach: A, B or C?','Pause the video before the answer.']},ctl(){const o=Object.entries(FORM).map(([k,f])=>[k,f.n]),q=seqFrames(),n=q.FR.length;if(+st.qk>n-1)st.qk=Math.max(1,n-1);
  return `<div class="row2">${sel('mu','Your system',o)}${sel('mt','Opponent',o)}</div>`+sel('sit','Situation',SITS.map((s,i)=>[String(i),s.n]).concat(st.custom?[['c','Imported: '+st.custom.n]]:[]))+`<div class="row2">${sel('qk','Question at step',Array.from({length:n-1},(_,i)=>[String(i+1),`Step ${i+1}`]))}${sel('qp','Player',[['auto','Biggest run (auto)']].concat(q.US.s.map((s,i)=>[String(i),mlab(q.US,i)])))}</div>`+imp()},
 data(){const q=seqFrames(),k=Math.min(q.FR.length-2,Math.max(0,+st.qk-1)),A=q.FR[k],B=q.FR[k+1];let p=st.qp==='auto'?null:+st.qp;if(p==null){let best=0,bd=-1;for(let j=1;j<11;j++){const d=Math.hypot((B.us[j].x-A.us[j].x)*1.05,(B.us[j].y-A.us[j].y)*.68);if(d>bd){bd=d;best=j}}p=best}
  const c0=A.us[p],t=B.us[p],v=[t.x-c0.x,t.y-c0.y],len=Math.hypot(v[0],v[1]),rot=(a,s)=>[c0.x+(v[0]*Math.cos(a)-v[1]*Math.sin(a))*s,c0.y+(v[0]*Math.sin(a)+v[1]*Math.cos(a))*s],cl=q=>[Math.max(5,Math.min(95,q[0])),Math.max(5,Math.min(95,q[1]))];
  let d1=len<5?[c0.x+10,c0.y]:rot(2.1,.9),d2=len<5?[c0.x,c0.y+(c0.y<50?14:-14)]:rot(-1.9,.75);const opts=[[t.x,t.y],cl(d1),cl(d2)],order=[[0,1,2],[1,0,2],[2,1,0]][k%3];return{q,k,A,B,p,opts:order.map(i=>opts[i]),ans:order.indexOf(0)}},
 slides(){const D=this.data(),L=['A','B','C'],lab=mlab(D.q.US,D.p);
  const base=(c,W,H,T,k,title,ans)=>{const u=chrome(c,W,H,T,k,2,`${D.q.n}, step ${D.k+1}. Teaching model.`),R=region(W,H,u),b=R.text;let y=b.y+20*u;c.fillStyle=st.acc;c.font=font(700,30*u);c.fillText(ans?'Answer':'Quiz',b.x,y);y=para(c,title,b.x,y+70*u,b.w,R.land?56*u:60*u,850,T.ink,1.08,4);
   const box=R.land?R.vis:{x:b.x,y:y+30*u,w:b.w,h:BOT(W,H,u)-y-40*u},pt=pitch(c,box,T,u,R.land?false:box.h>box.w*1.3);drawFrame(c,pt,u,D.q.US,D.q.TH,D.A,ans?D.B:null,ans?(QE==null?1:QE):0,D.p,{hide:ans?null:D.p,noPass:!ans});
   D.opts.forEach((o,i)=>{const [x,yy]=pt.P(o[0],o[1]),ok=ans&&i===D.ans;c.beginPath();c.arc(x,yy,pt.r*1.05,0,7);c.fillStyle=ok?'#ffd84d':ans?'rgba(255,255,255,.25)':'rgba(255,216,77,.92)';c.fill();c.lineWidth=3*u;c.strokeStyle='#3a2e00';c.stroke();c.fillStyle='#1a1400';c.font=font(900,pt.r*1.1);c.textAlign='center';c.textBaseline='middle';c.fillText(L[i],x,yy+1);c.textAlign='left';c.textBaseline='alphabetic'});
   if(ans&&(QE==null||QE>.98)){const [x1,y1]=pt.P(D.A.us[D.p].x,D.A.us[D.p].y),[x2,y2]=pt.P(D.B.us[D.p].x,D.B.us[D.p].y);if(Math.hypot(x2-x1,y2-y1)>pt.r*2)arrow(c,x1,y1,x2,y2,'#ffd84d',6*u)}};
  return[(c,W,H,T)=>base(c,W,H,T,0,`Where does the ${lab} go next: A, B or C?`,false),(c,W,H,T)=>{const ph=D.B.us[D.p].ph;base(c,W,H,T,1,`${L[D.ans]}. ${ph?`The ${lab} ${ph}.`:`The ${lab} moves to ${L[D.ans]}.`}`,true)}]},
 text(){const D=this.data(),lab=mlab(D.q.US,D.p),ph=D.B.us[D.p].ph;return{ig:`Quiz: ${D.q.n.toLowerCase()}.\n\nThe ball is moving. Where does the ${lab} go next: A, B or C?\n\nAnswer in the comments, then swipe for the solution.\n\n#FootballQuiz #Tactics #Coaching`,x:`Tactics quiz: where does the ${lab} go next? A, B or C. Answer below.`,nl:`Test yourself: in "${D.q.n.toLowerCase()}", where should the ${lab} go next? Answer: ${['A','B','C'][D.ans]}${ph?`, because he ${ph}`:''}.`}}};


/* ---------- v2: new templates ---------- */
const BOT=(W,H,u)=>H-(H>W*1.5?360:110)*u;
const clamp01=v=>Math.max(0,Math.min(1,v));
function headK(c,W,H,T,kick,title,size,src){const u=chrome(c,W,H,T,0,1,src),R=region(W,H,u),b=R.text;let y=b.y+20*u;c.fillStyle=st.acc;c.font=font(700,30*u);c.fillText(kick,b.x,y);y=para(c,title,b.x,y+74*u,b.w,(size||64)*u,850,T.ink,1.07,4);return{u,R,b,y}}
const visBox=(o,H,W,y)=>o.R.land?o.R.vis:{x:o.b.x,y:y+30*o.u,w:o.b.w,h:BOT(W,H,o.u)-y-40*o.u};

TPL.europe={n:'Europe’s title races',ctl(){return ''},
 rows(){return DATA.map(L=>{const T2=L.T.slice().sort((a,b)=>b.title-a.title);return{L,a:T2[0],b:T2[1]}}).sort((x,y)=>y.a.title-x.a.title)},
 slides(){return[(c,W,H,T)=>{const R=this.rows(),o=headK(c,W,H,T,'Big five · 10,000 simulated seasons each',`${R[0].a.name} are the surest bet, the ${R[4].L.name} the most open`,58,`Data: ${SRCL()}, results to ${DATE}.`),box=o.R.land?o.R.vis:{x:o.b.x,y:o.y+40*o.u,w:o.b.w,h:BOT(W,H,o.u)-o.y-40*o.u},rh=box.h/5;
  R.forEach((r,k)=>{const p=clamp01(AP*1.8-k*.18),y=box.y+k*rh+rh*.3,u=o.u;c.fillStyle=T.mut;c.font=font(700,26*u);c.fillText(r.L.name,box.x,y);c.fillStyle=T.ink;c.font=font(850,44*u);c.fillText(r.a.name,box.x,y+50*u);c.textAlign='right';c.fillStyle=st.acc;c.fillText(pc(r.a.title*p)+'%',box.x+box.w,y+50*u);c.textAlign='left';
   c.fillStyle=T.card;rr(c,box.x,y+70*u,box.w,16*u,8*u);c.fill();c.fillStyle=T.home;rr(c,box.x,y+70*u,Math.max(8*u,box.w*r.a.title*p),16*u,8*u);c.fill();c.fillStyle=T.mut;c.font=font(500,24*u);c.fillText(`next: ${r.b.name} ${pc(r.b.title*p)}%`,box.x,y+120*u)})}]},
 hooks(){const R=this.rows();return[`One of Europe's title races is already over. Which one?`,`${R[0].a.name}: ${pc(R[0].a.title)}% after 10,000 simulations.`,`The ${R[4].L.name} is the only real race left.`]},
 text(){const R=this.rows();return{ig:`Europe's five title races, each simulated 10,000 times:\n\n${R.map(r=>`${r.L.name}: ${r.a.name} ${pc(r.a.title)}% (${r.b.name} ${pc(r.b.title)}%)`).join('\n')}\n\nWhich one will flip?\n\n#Football #FootballAnalytics #PremierLeague #LaLiga #SerieA #Bundesliga #Ligue1`,x:`Title odds after 10,000 sims each: ${R.map(r=>`${r.a.name} ${pc(r.a.title)}%`).join(', ')}.`,nl:`Across the big five, ${R[0].a.name} have the most settled title race (${pc(R[0].a.title)}%), while the ${R[4].L.name} is wide open with ${R[4].a.name} on only ${pc(R[4].a.title)}%.`}},
 anim:'reveal'};

TPL.upsets={n:'Last matchday surprises',ctl(){return sel('lg','League',DATA.map(x=>[x.key,x.name]))},
 rows(){const L=LG();return{L,R:L.r.map(r=>{const i=L.idx[r[0]],j=L.idx[r[1]],m=L.P[i][j];return{H:L.T[i].name,A:L.T[j].name,hs:r[2],as:r[3],p:r[2]>r[3]?m.h:r[2]===r[3]?m.d:m.a}}).sort((a,b)=>a.p-b.p)}},
 slides(){return[(c,W,H,T)=>{const{L,R}=this.rows(),n=R.filter(r=>r.p<.25).length,o=headK(c,W,H,T,`${L.name} · last matchday`,`${n} result${n===1?'':'s'} our model rated under 25%`,60,'Chance of each result in the model, with current ratings.'),box=o.R.land?o.R.vis:{x:o.b.x,y:o.y+30*o.u,w:o.b.w,h:BOT(W,H,o.u)-o.y-30*o.u},rh=Math.min(110*o.u,box.h/R.length),u=o.u;
  R.forEach((r,k)=>{const p=clamp01(AP*1.6-k*.06),y=box.y+k*rh+rh*.45,up=r.p<.25;c.globalAlpha=p;c.fillStyle=T.ink;c.font=font(750,Math.min(32*u,rh*.32));c.fillText(`${r.H} ${r.hs}–${r.as} ${r.A}`,box.x,y);c.textAlign='right';c.fillStyle=up?'#ff6b57':T.mut;c.font=font(800,Math.min(32*u,rh*.32));c.fillText(pc(r.p)+'%',box.x+box.w,y);c.textAlign='left';
   c.fillStyle=T.card;rr(c,box.x,y+rh*.16,box.w,rh*.12,4*u);c.fill();c.fillStyle=up?'#ff6b57':T.draw;rr(c,box.x,y+rh*.16,Math.max(4*u,box.w*r.p*p),rh*.12,4*u);c.fill();c.globalAlpha=1})}]},
 hooks(){const{R}=this.rows();return[`${R[0].H} ${R[0].hs}–${R[0].as} ${R[0].A} had a ${pc(R[0].p)}% chance. It happened anyway.`,'A 25% shot lands one week in four. Here is this week.','The results nobody saw coming, in numbers.']},
 text(){const{L,R}=this.rows(),u=R.filter(r=>r.p<.25);return{ig:`${L.name}, last matchday: the results our model saw least coming.\n\n${R.slice(0,5).map(r=>`${r.H} ${r.hs}–${r.as} ${r.A}: ${pc(r.p)}%`).join('\n')}\n\nA 25% outcome happens one week in four. Which surprised you most?\n\n${tag(L.name)} #FootballAnalytics`,x:`${L.name} last matchday: ${u.length} results under 25% in our model. Biggest shock: ${R[0].H} ${R[0].hs}–${R[0].as} ${R[0].A} (${pc(R[0].p)}%).`,nl:`The biggest surprise of the last ${L.name} matchday was ${R[0].H} ${R[0].hs}–${R[0].as} ${R[0].A}, a result our model gave ${pc(R[0].p)}%. ${u.length} of ${R.length} results came in under 25%, which is roughly what a normal weekend produces.`}},
 anim:'reveal'};

TPL.shape={n:'Formation explainer',ctl(){return sel('sys','System',F.map(f=>[f.k,f.n]))},
 pos(f,ph){return f.p.map(r=>({role:r[0],x:ph==='att'?r[3]:r[1],y:ph==='att'?r[4]:r[2]}))},
 bands(A,ph){let b=0,m=0,f=0;A.p.forEach(r=>{if(r[0]==='GK')return;const x=ph==='att'?r[3]:r[1];if(x<(ph==='att'?36:24))b++;else if(x<(ph==='att'?68:46))m++;else f++});return `${b}-${m}-${f}`},
 board(c,box,T,u,A,w,arrows){const pt=pitch(c,box,T,u,false),d=this.pos(A,'def'),a=this.pos(A,'att');
  if(arrows)d.forEach((p,i)=>{const [x1,y1]=pt.P(p.x,p.y),[x2,y2]=pt.P(a[i].x,a[i].y),dd=Math.hypot(x2-x1,y2-y1);if(dd>pt.r*2.2){const ux=(x2-x1)/dd,uy=(y2-y1)/dd;arrow(c,x1+ux*pt.r,y1+uy*pt.r,x2-ux*pt.r,y2-uy*pt.r,'rgba(255,216,77,.8)',3.5*u,[8*u,6*u])}});
  d.forEach((p,i)=>{const x=p.x+(a[i].x-p.x)*w,y=p.y+(a[i].y-p.y)*w,[px,py]=pt.P(x,y);dot(c,px,py,pt.r,'#fff','#0d4a2e',p.role,'#0d4a2e',u)})},
 slides(){const A=FK[st.sys]||FK['433'],e=coachM().edge,opp=MOD.filter(f=>f.k!==A.k).map(f=>[f,e(A.k,f.k)]).sort((x,y)=>y[1]-x[1]),S=[];
  S.push((c,W,H,T)=>{const o=headK(c,W,H,T,'Formation explainer',`The ${A.n} without the ball: a ${this.bands(A,'def')}`,62,'Hand-drawn shapes from the Coach’s Room.');this.board(c,visBox(o,H,W,o.y),T,o.u,A,0,false)});
  S.push((c,W,H,T)=>{const o=headK(c,W,H,T,'With the ball',`It becomes a ${this.bands(A,'att')}`,62,'Arrows: each player’s move from the defensive shape.');this.board(c,visBox(o,H,W,o.y),T,o.u,A,1,true)});
  if(COUNTER[A.k])S.push((c,W,H,T)=>{const o=headK(c,W,H,T,'How teams beat it',`Three ways to hurt a ${A.n}`,62,'Common coaching principles.');let y=o.y+30*o.u;const bx=o.R.land?o.R.vis:o.b;if(o.R.land)y=bx.y+60*o.u;COUNTER[A.k].forEach((t,k)=>{c.fillStyle=st.acc;c.font=font(850,52*o.u);c.fillText(String(k+1),bx.x,y+40*o.u);y=para(c,t,bx.x+70*o.u,y,bx.w-70*o.u,38*o.u,650,T.ink,1.28,5)+40*o.u})});
  S.push((c,W,H,T)=>{const o=headK(c,W,H,T,'Matchups',`Where the ${A.n} fits best and worst`,62,'Matchup edge, −100 to +100, structural model.');const bx=o.R.land?o.R.vis:o.b;let y=o.R.land?bx.y+70*o.u:o.y+50*o.u;[...opp.slice(0,3),...opp.slice(-2)].forEach(([f,v],k)=>{if(k===3){y+=20*o.u}c.fillStyle=T.ink;c.font=font(800,48*o.u);c.fillText(`v ${f.n}`,bx.x,y+40*o.u);c.textAlign='right';c.fillStyle=v>0?T.home:'#ff6b57';c.fillText((v>0?'+':'')+v,bx.x+bx.w,y+40*o.u);c.textAlign='left';y+=96*o.u})});
  return S},
 hooks(){const A=FK[st.sys]||FK['433'];return[`The ${A.n} is two systems in one.`,`Why a ${A.n} becomes a ${this.bands(A,'att')} with the ball.`,`Everything you need to know about the ${A.n}.`]},
 text(){const A=FK[st.sys]||FK['433'];return{ig:`The ${A.n}, explained.\n\nWithout the ball it defends as a ${this.bands(A,'def')}. With the ball it becomes a ${this.bands(A,'att')}.\n\n${COUNTER[A.k]?'How teams beat it:\n'+COUNTER[A.k].map((t,i)=>`${i+1}. ${t}`).join('\n'):''}\n\nSave it for your next session.\n\n#Tactics #FootballTactics #Coaching`,x:`The ${A.n}: ${this.bands(A,'def')} without the ball, ${this.bands(A,'att')} with it. Shapes move; numbers on a teamsheet don't.`,nl:`A formation is two shapes. The ${A.n} defends as a ${this.bands(A,'def')} and attacks as a ${this.bands(A,'att')}; the runs between the two are where coaching happens.`,script:`The ${A.n}. Without the ball, it's a ${this.bands(A,'def')}. Watch what happens when they win it: it becomes a ${this.bands(A,'att')}. ${COUNTER[A.k]?'To beat it: '+COUNTER[A.k][0]:''}`}},
 anim:{dur:()=>7.5,draw(c,W,H,T,t){const A=FK[st.sys]||FK['433'],w=t<1.3?0:t<3.3?ez((t-1.3)/2):t<4.8?1:t<6.8?1-ez((t-4.8)/2):0,ph=w>.5?'with the ball':'without the ball';const o=headK(c,W,H,T,`The ${A.n} · ${ph}`,w>.5?`With the ball: ${TPL.shape.bands(A,'att')}`:`Without the ball: ${TPL.shape.bands(A,'def')}`,62,'Hand-drawn shapes from the Coach’s Room.');TPL.shape.board(c,visBox(o,H,W,o.y),T,o.u,A,w,false)}}};

TPL.plan={n:'Game plan card',ctl(){const o=F.map(f=>[f.k,f.n]);return `<div class="row2">${sel('fa','Your system',o)}${sel('fb','Opponent',o)}</div>`+seg('sty','They play',[['pos','Build-up'],['dir','Direct'],['low','Low block'],['hp','High press']])+seg('amb','Ambition',[['dom','Dominate'],['bal','Balanced'],['und','Underdog']])},
 data(){const A=FK[st.fa],B=FK[st.fb],S=STY[st.sty||'pos'],Am=AMB[st.amb||'bal'],aa=E.analyse(A,B,'att'),ad=E.analyse(A,B,'def'),la=zl(aa),g=la.slice(1).sort((x,y)=>y.d-x.d)[0],w=zl(ad).slice(1).sort((x,y)=>x.d-y.d)[0];
  const near=(p,list)=>list.slice().sort((a,b)=>((a.x-p.x)**2+(a.y-p.y)**2)-((b.x-p.x)**2+(b.y-p.y)**2))[0];
  const duels=aa.us.filter(p=>p.x>=62&&p.role!=='GK').map(p=>`Your ${p.role} v their ${near(p,aa.th).role}`).filter((v,i,s)=>s.indexOf(v)===i).slice(0,3);return{A,B,S,Am,g,w,duels}},
 slides(){return[(c,W,H,T)=>{const D=this.data(),u=chrome(c,W,H,T,0,1,'Game plan built from the structural model.'),R=region(W,H,u),side=64*u;let y=R.text.y+20*u;
  c.fillStyle=st.acc;c.font=font(700,30*u);c.fillText(`Game plan · ${D.A.n} v ${D.B.n}`,side,y);y=para(c,`Against ${D.S.n}, to ${D.Am.n}`,side,y+66*u,W-2*side,54*u,850,T.ink,1.08,2)+10*u;
  const secs=[['With the ball',[D.S.inn,D.g&&D.g.d>0?`Build through ${D.g.lab.toLowerCase()}: ${D.g.u} v ${D.g.t}.`:'']],['Without the ball',[D.Am.b,D.S.out]],['Transitions',[D.S.tr]],['Key duels',D.duels],['Watch out',[D.w&&D.w.d<0?`${D.w.lab}: ${D.w.u} v ${D.w.t} when they attack.`:'No zone where you are short without the ball.',D.Am.r]]];
  const cols=W>H*1.2?2:1,cw=(W-2*side-(cols-1)*48*u)/cols,fs=W>=H?22*u:(H>W*1.5?27*u:24*u);let cx=side,cy=y+20*u,start=cy,colH=BOT(W,H,u)-start;
  const lim=BOT(W,H,u)-fs;secs.forEach(([h,items])=>{if(cy>lim-fs*3&&(cols===1||cx!==side))return;const need=60*u+items.filter(Boolean).length*fs*3.2;if(cols>1&&cy+need>start+colH&&cx===side){cx+=cw+48*u;cy=start}c.fillStyle=st.acc;c.font=font(800,fs*1.15);c.fillText(h,cx,cy+fs);cy+=fs*1.7;items.filter(Boolean).forEach(t=>{if(cy>lim-fs*2)return;c.fillStyle=T.ink;c.font=font(800,fs);c.fillText('•',cx,cy+fs);cy=para(c,t,cx+fs*1.1,cy+fs,cw-fs*1.1,fs,500,T.ink,1.3,4)+fs*.35});cy+=fs*.6})}]},
 text(){const D=this.data();return{ig:`Game plan: ${D.A.n} against a ${D.B.n} that plays with ${D.S.n}.\n\nWith the ball: ${D.S.inn}\nWithout it: ${D.Am.b} ${D.S.out}\nTransitions: ${D.S.tr}\nKey duels: ${D.duels.join('; ')}.\n\nWhat would you change?\n\n#Coaching #Tactics #GamePlan`,x:`${D.A.n} v ${D.B.n} (${D.S.n}): ${D.S.inn.split(':')[0]}.`,nl:`If you play a ${D.A.n} against a ${D.B.n} that relies on ${D.S.n}, start here: ${D.S.inn} ${D.S.out} ${D.S.tr}`}}};

TPL.week={n:'Training week',ctl(){return seg('sty','Opponent plays',[['pos','Build-up'],['dir','Direct'],['low','Low block'],['hp','High press']])+seg('amb','Ambition',[['dom','Dominate'],['bal','Balanced'],['und','Underdog']])},
 data(){const th=[...STY[st.sty||'pos'].th,...AMB[st.amb||'bal'].th,'shape','setpiece','rondo'];return DAYS.map(([k,n,s,d])=>({n,s,d,dr:DR.filter(x=>x.d.includes(k)).map(x=>[x,x.t.filter(t=>th.includes(t)).length]).sort((a,b)=>b[1]-a[1]).slice(0,2).map(x=>x[0])}))},
 slides(){return[(c,W,H,T)=>{const D=this.data(),o=headK(c,W,H,T,`Training week · against ${STY[st.sty||'pos'].n}`,'Four days to prepare the match',60,'A common tactical-periodisation week. Adapt sizes to your squad.'),u=o.u,land=W>H*1.2,cols=land?4:2,side=64*u,gap=28*u,cw=(W-2*side-(cols-1)*gap)/cols,top=o.y+30*u,rows=Math.ceil(4/cols),rh=(BOT(W,H,u)-top)/rows;
  D.forEach((d,k)=>{const x=side+(k%cols)*(cw+gap),y=top+Math.floor(k/cols)*rh;c.fillStyle=T.card;rr(c,x,y,cw,rh-gap,20*u);c.fill();c.fillStyle=st.acc;c.font=font(850,40*u);c.fillText(d.n,x+24*u,y+56*u);c.fillStyle=T.mut;c.font=font(700,24*u);c.fillText(d.s,x+24*u,y+90*u);let yy=y+140*u;d.dr.forEach(dr=>{yy=para(c,dr.n,x+24*u,yy,cw-48*u,28*u,800,T.ink,1.2,2);yy=para(c,dr.f,x+24*u,yy+4*u,cw-48*u,21*u,500,T.mut,1.3,2)+22*u})})}]},
 text(){const D=this.data();return{ig:`Our training week against a team that plays with ${STY[st.sty||'pos'].n}:\n\n${D.map(d=>`${d.n} (${d.s.toLowerCase()}): ${d.dr.map(x=>x.n).join(', ')}`).join('\n')}\n\nCoaches: what would you add?\n\n#Coaching #TrainingSession #Football`,x:`Prep week: ${D.map(d=>`${d.n} ${d.dr[0].n}`).join(' · ')}.`,nl:`How we would prepare: ${D.map(d=>`${d.n}, ${d.s.toLowerCase()}: ${d.dr.map(x=>x.n.toLowerCase()).join(' and ')}`).join('; ')}.`}}};

const GLOSS=[
 {k:'half',n:'Half-spaces',d:'The two vertical lanes between the centre and each wing. Hard to defend because they sit between full-back and centre-back.'},
 {k:'rest',n:'Rest defence',d:'The players who stay behind the ball while you attack, ready to stop the counter before it starts.'},
 {k:'trigger',n:'Pressing trigger',d:'An agreed cue for the whole team to press together: a backward pass, a heavy touch, a pass towards the touchline.'},
 {k:'block',n:'Block height',d:'Where your back line and midfield sit without the ball: high, mid or low. It decides how much space is behind you.'},
 {k:'cpress',n:'Counter-press',d:'Pressing straight after losing the ball, usually for about five seconds, before dropping into shape.'},
 {k:'third',n:'Third-man run',d:'A passes to B, who lays it first time to C running into space. It beats man-marking because C was never A’s target.'},
 {k:'pin',n:'Pinning',d:'Holding a position to keep a defender busy, so space opens for someone else.'},
 {k:'overload',n:'Overload to isolate',d:'Crowd one side to drag the opponent across, then switch to a one-against-one on the other.'}];
TPL.term={n:'Glossary card',ctl(){return sel('term','Term',GLOSS.map(g=>[g.k,g.n]))},
 g(){return GLOSS.find(x=>x.k===st.term)||GLOSS[0]},
 slides(){return[(c,W,H,T)=>{const g=this.g(),o=headK(c,W,H,T,'Football vocabulary',g.n,78,'Diagram from the movement engine, 4-3-3 against 4-4-2.');const y=para(c,g.d,o.b.x,o.y+16*o.u,o.b.w,34*o.u,500,T.mut,1.35,4),box=visBox(o,H,W,y),u=o.u;
  const US=mteam('433',true),TH=mteam('442',false),fr=i=>ENG.frames(SITS[i],US,TH);
  if(g.k==='half'||g.k==='block'){const pt=pitch(c,box,T,u,false);if(g.k==='half'){[[20,37],[63,80]].forEach(([a,b])=>{const p=pt.P(0,a),q=pt.P(100,b);c.fillStyle='rgba(255,216,77,.3)';c.fillRect(p[0],p[1],q[0]-p[0],q[1]-p[1]);c.fillStyle='#fff';c.font=font(800,26*u);c.fillText('Half-space',p[0]+20*u,p[1]+(q[1]-p[1])/2+9*u)})}else{[[62,'High'],[45,'Mid'],[30,'Low']].forEach(([x,l])=>{const p=pt.P(x,0),q=pt.P(x,100);c.strokeStyle='#ffd84d';c.lineWidth=4*u;c.setLineDash([12*u,8*u]);c.beginPath();c.moveTo(...p);c.lineTo(...q);c.stroke();c.setLineDash([]);c.fillStyle='#fff';c.font=font(800,26*u);c.fillText(l+' block',p[0]+10*u,p[1]+34*u)})}return}
  const pt=pitch(c,box,T,u,false);
  if(g.k==='rest'){const F0=fr(3)[0];drawFrame(c,pt,u,US,TH,F0,null,0,null,{arrows:false});F0.us.forEach((p,i)=>{if(i&&p.x<F0.ball[0]-22){const [x,y]=pt.P(p.x,p.y);c.beginPath();c.arc(x,y,pt.r*1.5,0,7);c.strokeStyle='#ffd84d';c.lineWidth=4*u;c.stroke()}})}
  else if(g.k==='trigger'){const f=fr(5);drawFrame(c,pt,u,US,TH,f[1],f[2],0,null)}
  else if(g.k==='cpress'){const f=fr(3);drawFrame(c,pt,u,US,TH,f[0],f[1],0,null)}
  else if(g.k==='third'){const f=fr(0);drawFrame(c,pt,u,US,TH,f[1],f[2],0,null);const [a,b]=pt.P(f[2].ball[0],f[2].ball[1]),[cc,d]=pt.P(f[3].ball[0],f[3].ball[1]);arrow(c,a,b,cc,d,'#ffd84d',5*u,[4*u,10*u])}
  else{const f=fr(1);drawFrame(c,pt,u,US,TH,f[g.k==='pin'?3:0],f[g.k==='pin'?4:1],0,null)}}]},
 text(){const g=this.g();return{ig:`Football vocabulary: ${g.n.toLowerCase()}.\n\n${g.d}\n\nWhich term should we explain next?\n\n#Tactics #FootballTactics #Coaching`,x:`${g.n}: ${g.d}`,nl:`Term of the week, ${g.n.toLowerCase()}: ${g.d}`}}};

/* ---------- controls ---------- */
const val=k=>String(st[k]);
function sel(k,l,o){return `<label class="f" for="c_${k}">${esc(l)}</label><select id="c_${k}" data-k="${k}">${o.map(([v,t])=>`<option value="${esc(v)}"${String(v)===val(k)?' selected':''}>${esc(t)}</option>`).join('')}</select>`}
function seg(k,l,o){return `<label class="f">${esc(l)}</label><div class="seg" data-seg="${k}">${o.map(([v,t])=>`<button type="button" data-v="${v}" aria-pressed="${v===val(k)}">${esc(t)}</button>`).join('')}</div>`}
function imp(){return `<details style="margin-top:12px"><summary style="cursor:pointer;font-size:14px;font-weight:600">Import a situation from the Movement Lab</summary><textarea id="imp" rows="3" placeholder="In the Movement Lab, open your situation, press Edit then Copy as code, and paste it here." style="margin-top:8px"></textarea><button class="btn" id="impb" type="button" style="margin-top:8px">Import</button></details>`}
function ctl(){$('#ctl').innerHTML=TPL[st.tpl].ctl()}
ROOT.querySelector('#xc').addEventListener('change',e=>{const t=e.target;if(t.id==='xcv')st.cover=t.checked;if(t.id==='xcl')st.close=t.checked;st.slide=0;render()});
['#xh','#xa'].forEach(s=>ROOT.querySelector(s).addEventListener('input',e=>{st[s==='#xh'?'hook':'cta']=e.target.value;render()}));
$('#ctl').addEventListener('change',e=>{const s=e.target.closest('select[data-k]');if(!s)return;st[s.dataset.k]=s.value;if(s.dataset.k==='lg'){st.fx='0';st.h=0;st.a=1}st.slide=0;ctl();render()});
$('#ctl').addEventListener('click',e=>{const b=e.target.closest('[data-seg] button');if(b){st[b.parentNode.dataset.seg]=b.dataset.v;ctl();render();return}
 if(e.target.id==='impb'){try{const q=JSON.parse($('#imp').value);if(!q||!Array.isArray(q.steps)||!q.steps.length||!FORM[q.fu]||!FORM[q.ft]||q.steps.some(s=>!Array.isArray(s.us)||s.us.length!==11||!Array.isArray(s.th)||s.th.length!==11||!Array.isArray(s.ball)))throw 0;
  q.n=String(q.n||'Imported situation').slice(0,80);q.steps=q.steps.map(s=>({us:s.us.map(p=>({x:+p.x,y:+p.y})),th:s.th.map(p=>({x:+p.x,y:+p.y})),ball:[+s.ball[0],+s.ball[1]],c:String(s.c||'').slice(0,240)}));st.custom=q;LS('studio.custom',q);st.sit='c';st.slide=0;ctl();render();status('Situation imported.')}catch(_){status('That code could not be read: copy it again from the Movement Lab.')}}});

/* ---------- 3D templates: an off-screen stadium and skyline rendered into the slide ---------- */
const OFF=document.createElement('div');OFF.setAttribute('aria-hidden','true');OFF.style.cssText='position:fixed;left:-12000px;top:0;width:1080px;height:1080px;pointer-events:none';document.body.appendChild(OFF);
let S3=null;const SK3={};
if(st.cam3==null)st.cam3='broadcast';if(st.sk3==null)st.sk3='title';
function stad(){if(S3===null){const h=document.createElement('div');h.style.cssText='width:100%;height:100%';OFF.appendChild(h);S3=A3D.Stadium(h,{capture:true,noOrbit:true})||false}return S3}
const CAMS3={broadcast:[0,.55,84],tactical:[-Math.PI/2,.62,92],top:[0,1.5,118],low:[.6,.16,50]};
function no3d(c,b,T,u){c.fillStyle=T.card;rr(c,b.x,b.y,b.w,b.h,24*u);c.fill();c.fillStyle=T.mut;c.font=font(600,28*u);c.fillText('3D needs WebGL, which this browser does not offer.',b.x+30*u,b.y+60*u)}
function blit(c,src,b,u){c.save();rr(c,b.x,b.y,b.w,b.h,24*u);c.clip();c.drawImage(src,b.x,b.y,b.w,b.h);c.restore()}
function box3(W,H,u,R,y){return R.land?R.vis:{x:R.text.x,y,w:R.text.w,h:Math.max(200*u,BOT(W,H,u)-y-10*u)}}
function frame3(q,k,e){const n=q.FR.length,A=q.FR[k],B=q.FR[Math.min(n-1,k+1)],last=k>=n-1,w=last?1:e,fb=last?1:Math.min(1,e/.55),L=(a,b,f)=>a+(b-a)*f;
 const mk=(a,b)=>a.map((p,j)=>({x:L(p.x,b[j].x,w),y:L(p.y,b[j].y,w)})),bd=Math.hypot((B.ball[0]-A.ball[0])*1.05,(B.ball[1]-A.ball[1])*.68);
 let foc=0,fd=1e9;B.us.forEach((p,j)=>{const d=Math.hypot(p.x-B.ball[0],p.y-B.ball[1]);if(d<fd){fd=d;foc=j}});
 const arrows=[];if(!last)A.us.forEach((p,j)=>{const b=B.us[j],cx=L(p.x,b.x,w),cy=L(p.y,b.y,w);if(Math.hypot((b.x-cx)*1.05,(b.y-cy)*.68)>3)arrows.push({x1:cx,y1:cy,x2:b.x,y2:b.y,us:true,sel:j===foc})});
 return{us:mk(A.us,B.us),th:mk(A.th,B.th),ball:[L(A.ball[0],B.ball[0],fb),L(A.ball[1],B.ball[1],fb),fb<1?Math.sin(Math.PI*fb)*Math.max(0,bd-14)*.14:0],sel:foc,
  labelsUs:q.US.s.map((_,j)=>mlab(q.US,j)),labelsTh:q.TH.s.map((_,j)=>mlab(q.TH,j)),arrows,pass:!last&&bd>14&&fb<1?{a:A.ball,b:B.ball,h:Math.min(5,bd*.06)}:null}}
function draw3d(c,W,H,T,q,k,e,si,n,orb){
 const u=chrome(c,W,H,T,si,n,'Teaching model in a 3D stadium: rule-based movement, not tracking data.'),R=region(W,H,u),b=R.text,last=k>=q.FR.length-1;
 let y=b.y+20*u;c.fillStyle=st.acc;c.font=font(700,30*u);c.fillText(`${q.n} · step ${Math.min(q.FR.length,k+(e>.5?2:1))}/${q.FR.length}`,b.x,y);
 const cap=q.FR[Math.min(q.FR.length-1,k+(e>.5&&!last?1:0))].c||'';
 if(R.land)para(c,cap,b.x,y+70*u,b.w,44*u,800,T.ink,1.15,7);else y=para(c,cap,b.x,y+60*u,b.w,W>=H?34*u:42*u,800,T.ink,1.15,3)+16*u;
 const bx=box3(W,H,u,R,y),S=stad();if(!S){no3d(c,bx,T,u);return}
 S.setFrame(frame3(q,k,e));if(st.cam3==='pov')S.setCam('pov');else{const port=bx.h>bx.w*1.05,v=port&&(st.cam3==='broadcast'||st.cam3==='low')?[-Math.PI/2+(st.cam3==='low'?.4:0),st.cam3==='low'?.16:.52,st.cam3==='low'?48:70]:CAMS3[st.cam3]||CAMS3.broadcast;S.setView(v[0]+(orb||0),v[1],v[2])}
 blit(c,S.render(Math.round(bx.w),Math.round(bx.h)),bx,u)}
TPL.scene3d={n:'3D stadium replay',
 anim:{dur:()=>{const n=seqFrames().FR.length;return(n-1)*2.4+2.4},draw(c,W,H,T,t){const q=seqFrames(),n=q.FR.length,tt=Math.max(0,t-1.2),k=Math.min(n-1,Math.floor(tt/2.4)),f=k>=n-1?0:Math.min(1,(tt-k*2.4)/(2.4*.8));draw3d(c,W,H,T,q,k,ez(f),0,1,st.cam3==='broadcast'?Math.sin(t*.25)*.35:0)}},
 hooks(){const q=seqFrames();return[`${q.n}, from inside the stadium.`,'Same move, every angle. Watch the yellow ring.',st.cam3==='pov'?'This is what the player sees. Where do you pass?':'Freeze it. Who is free?']},
 ctl(){const o=Object.entries(FORM).map(([k,f])=>[k,f.n]);return `<div class="row2">${sel('mu','Your system',o)}${sel('mt','Opponent',o)}</div>`+sel('sit','Situation',SITS.map((s,i)=>[String(i),s.n]).concat(st.custom?[['c','Imported: '+st.custom.n]]:[]))+sel('cam3','Camera',[['broadcast','Broadcast, slow orbit'],['tactical','Tactical, high side'],['top','Overhead'],['low','Pitch level'],['pov','Player’s eye (ring)']])},
 slides(){const q=seqFrames();return q.FR.map((Fk,k)=>(c,W,H,T)=>draw3d(c,W,H,T,q,k,0,k,q.FR.length,0))},
 text(){const q=seqFrames();return{ig:`${q.n}, rebuilt in a 3D stadium.\n\n${q.FR.map((F,k)=>`${k+1}. ${F.c}`).join('\n')}\n\nThe yellow ring follows the player the ball is going to.\n\n#Tactics #FootballAnalysis #3D`,x:`${q.n} in 3D, ${q.FR.length} steps. Follow the ring.`,script:q.FR.map((F,k)=>`Step ${k+1}. ${F.c}`).join('\n\n'),nl:`We rebuilt ${q.n.toLowerCase()} in a 3D stadium. ${q.FR.map(F=>F.c).join(' ')}`}}};

function skyOf(L,metric){const key=L.key+metric+L.asOf+L.imported;if(SK3.key===key&&SK3.s)return SK3.s;if(SK3.s)SK3.s.dispose();SK3.key=key;SK3.host&&SK3.host.remove();
 const h=document.createElement('div');h.style.cssText='width:1080px;height:1080px';OFF.appendChild(h);SK3.host=h;
 const Tm=[...L.T].sort((a,b)=>b.mean-a.mean);SK3.s=A3D.Skyline(h,{rows:Tm.map(t=>t.name),cols:L.N,value:(r,cc)=>Tm[r].pos[cc],height:14,capture:true,static:true,bg:'#07110c'})||null;return SK3.s}
TPL.sky3d={n:'3D season skyline',anim:{dur:()=>7,draw(c,W,H,T,t){TPL.sky3d.draw(c,W,H,T,Math.min(1,t/1.6),t)}},
 hooks(){const L=LG(),f=[...L.T].sort((a,b)=>b.title-a.title)[0];return[`The whole ${L.name} season in one 3D picture.`,`${f.name}: the tallest tower in ${pc(f.title)}% of seasons.`,'Every bar is a club finishing in a place. Find yours.']},
 ctl(){return sel('lg','League',DATA.map(x=>[x.key,x.name]))},
 draw(c,W,H,T,grow,t){const L=LG(),u=chrome(c,W,H,T,0,1,`10,000 simulated seasons. Data: ${SRCL()}, results to ${DATE}.`),R=region(W,H,u),b=R.text,f=[...L.T].sort((a,b)=>b.title-a.title)[0];
  let y=b.y+20*u;c.fillStyle=st.acc;c.font=font(700,30*u);c.fillText(`${L.name} · where every club finishes`,b.x,y);
  y=para(c,`${f.name} top the table in ${pc(f.title)}% of 10,000 seasons`,b.x,y+(R.land?80:66)*u,b.w,R.land?56*u:(W>=H?44*u:52*u),800,T.ink,1.1,R.land?6:2)+10*u;
  if(!R.land){c.fillStyle=T.mut;c.font=font(600,24*u);c.fillText('Rows: clubs by projected points. Columns: final position. Height: chance.',b.x,y+6*u);y+=30*u}
  const bx=box3(W,H,u,R,y),S=skyOf(L);if(!S){no3d(c,bx,T,u);return}
  S.setGrow(grow==null?1:grow);S.setAngle(-.35+Math.sin((t||0)*.35)*.35,.75);blit(c,S.render(Math.round(bx.w),Math.round(bx.h)),bx,u)},
 slides(){return[(c,W,H,T)=>this.draw(c,W,H,T,1,0)]},
 text(){const L=LG(),Tm=[...L.T].sort((a,b)=>b.title-a.title);return{ig:`The ${L.name} season, simulated 10,000 times and drawn in 3D.\n\nEach row is a club, each column a final position; the taller the bar, the likelier the finish.\n\n${Tm.slice(0,3).map(t=>`${t.name}: ${pc(t.title)}% title`).join('\n')}\n\n${tag(L.name)} #FootballAnalytics`,x:`${L.name} in 3D: ${Tm[0].name} ${pc(Tm[0].title)}% to win the title, ${Tm[1].name} ${pc(Tm[1].title)}%.`,nl:`We drew every simulated ${L.name} finish as a skyline. ${Tm[0].name} have the tallest tower at the top (${pc(Tm[0].title)}%).`}}};

let T3S=null;
function terrOf(){if(T3S===null){const h=document.createElement('div');h.style.cssText='width:100%;height:100%';OFF.appendChild(h);T3S=A3D.Stadium(h,{capture:true,noOrbit:true})||false}return T3S}
TPL.terr3d={n:'3D overload map',anim:{dur:()=>6,draw(c,W,H,T,t){TPL.terr3d.draw(c,W,H,T,-0.9+t*.18)}},
 hooks(){return[`${F.find(f=>f.k===st.fa).n} against ${F.find(f=>f.k===st.fb).n}: where the numbers are.`,'Green towers: you outnumber them. Blue: they outnumber you.','Count the players, then pick the side to attack.']},
 ctl(){const o=F.map(f=>[f.k,f.n]);return `<div class="row2">${sel('fa','Your system',o)}${sel('fb','Opponent',o)}</div>`+seg('ph','Phase',[['att','In possession'],['def','Out of possession']])},
 draw(c,W,H,T,az){const A=F.find(f=>f.k===st.fa),B=F.find(f=>f.k===st.fb),a=E.analyse(A,B,st.ph),u=chrome(c,W,H,T,0,1,'Structural zone model: counts who can reach each zone first.'),R=region(W,H,u),b=R.text;
  let y=b.y+20*u;c.fillStyle=st.acc;c.font=font(700,30*u);c.fillText(st.ph==='att'?'With the ball':'Without the ball',b.x,y);
  const up=a.z.filter(z=>z.su-z.st>.3).length,dn=a.z.filter(z=>z.st-z.su>.3).length;
  y=para(c,`${A.n} v ${B.n}: ${up} zones where you have more, ${dn} where they do`,b.x,y+(R.land?80:66)*u,b.w,R.land?56*u:(W>=H?42*u:50*u),800,T.ink,1.1,R.land?6:2)+16*u;
  const bx=box3(W,H,u,R,y),S=terrOf();if(!S){no3d(c,bx,T,u);return}
  S.setZones(a.z.map(z=>{const d=z.su-z.st;return{x0:E.ZX[z.i],x1:E.ZX[z.i+1],y0:E.ZY[z.j],y1:E.ZY[z.j+1],h:Math.min(9,Math.abs(d)*4.2),color:d>0?'#3ccf80':'#4f78ff',opacity:Math.abs(d)<.05?0:Math.min(.75,.18+Math.abs(d)*.45)}}));
  S.setFrame({us:a.us.map(p=>({x:p.x,y:p.y})),th:a.th.map(p=>({x:p.x,y:p.y})),ball:[st.ph==='att'?40:60,50,0],sel:null,labelsUs:a.us.map(p=>p.role),labelsTh:a.th.map(p=>p.role),arrows:[]});
  S.setView(az==null?-0.9:az,.62,96);blit(c,S.render(Math.round(bx.w),Math.round(bx.h)),bx,u)},
 slides(){return[(c,W,H,T)=>this.draw(c,W,H,T)]},
 text(){const A=F.find(f=>f.k===st.fa),B=F.find(f=>f.k===st.fb);return{ig:`${A.n} against ${B.n}, ${st.ph==='att'?'in possession':'out of possession'}, as a 3D map. Green towers: zones where you have more players within reach; blue: where they do.\n\n#Tactics #Coaching`,x:`${A.n} v ${B.n} in 3D: where each side outnumbers the other.`,nl:`A 3D overload map of ${A.n} against ${B.n}: the height of each zone is the margin in players who can reach it first.`}}};

/* ---------- render ---------- */
const cv=$('#cv'),cx=cv.getContext('2d');let SL=[];
function status(t){$('#status').textContent=t}
function T(){return THEMES[st.theme]}
const ORDER=['forecast','round','race','sky3d','europe','upsets','matchup','shape','terr3d','plan','week','anim','scene3d','role','beat','hist','quiz','term'];
function hookOf(tp){try{const h=tp.hooks?tp.hooks():[];return h[0]||tp.n}catch(_){return tp.n}}
function coverSlide(tp){return(c,W,H,T)=>{const u=chrome(c,W,H,T,0,1,''),R=region(W,H,u),b=R.text,h=st.hook||hookOf(tp),sz=fitSize(c,h.split(' ').sort((a,b)=>b.length-a.length)[0],b.w,(R.land?96:104)*u,900,40*u);c.fillStyle=st.acc;c.font=font(700,32*u);let y=b.y+(R.land?80:(H>W*1.5?260:150))*u;c.fillText(tp.n,b.x,y);y=para(c,h,b.x,y+sz*1.1,R.land?W-2*b.x:b.w,sz,900,T.ink,1.04,6);c.fillStyle=T.mut;c.font=font(700,34*u);c.fillText('Swipe →',b.x,y+70*u)}}
function closeSlide(){return(c,W,H,T)=>{const u=chrome(c,W,H,T,0,1,''),R=region(W,H,u),b=R.text,t=st.cta||`Follow ${st.handle||st.brand} for more breakdowns like this`;let y=b.y+(H>W*1.5?300:180)*u;y=para(c,t,b.x,y,R.land?W-2*b.x:b.w,84*u,900,T.ink,1.06,5)+50*u;let x=b.x;['Save','Share','Comment'].forEach(w=>{c.font=font(800,34*u);const ww=c.measureText(w).width+56*u;c.fillStyle=T.card;rr(c,x,y,ww,68*u,34*u);c.fill();c.fillStyle=T.ink;c.fillText(w,x+28*u,y+46*u);x+=ww+16*u})}}
function slidesOf(tp){let S=tp.slides();if(S.length>1||st.cover||st.close){if(st.cover)S=[coverSlide(tp),...S];if(st.close)S=[...S,closeSlide()]}return S.map((f,i,a)=>(c,W,H,T)=>{PAGE={i,n:a.length};try{f(c,W,H,T)}finally{PAGE=null}})}
function animOf(tp){if(!tp.anim)return null;if(tp.anim==='reveal')return{dur:()=>5.5,draw(c,W,H,T,t){AP=ez(clamp01((t-.3)/2.4));try{tp.slides()[0](c,W,H,T)}finally{AP=1}}};return tp.anim}
function render(){const tp=TPL[st.tpl],[W,H]=FMT[st.fmt];{const L=LG();DATE=L&&L.asOf?new Date(L.asOf+'T12:00:00').toLocaleDateString(ARDOISE.lang==='fr'?'fr-FR':'en-GB',{day:'numeric',month:'short',year:'numeric'}):''}SL=slidesOf(tp);if(st.slide>=SL.length)st.slide=0;cv.width=W;cv.height=H;try{SL[st.slide](cx,W,H,T())}catch(err){cx.fillStyle='#300';cx.fillRect(0,0,W,H);cx.fillStyle='#fff';cx.font=font(600,30);cx.fillText('Could not draw this slide: '+err.message,40,80)}
 $('#h1').textContent=`${tp.n}: ${SL.length>1?SL.length+' slides':'1 graphic'}, ${{P:'portrait 1080 × 1350',S:'square 1080 × 1080',V:'story 1080 × 1920',L:'landscape 1920 × 1080'}[st.fmt]}`;
 const sp=$('#strip');sp.innerHTML='';if(SL.length>1)SL.forEach((f,i)=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-label','Slide '+(i+1));b.setAttribute('aria-current',i===st.slide);const t=document.createElement('canvas'),s=.12;t.width=W*s;t.height=H*s;const tc=t.getContext('2d');tc.scale(s,s);try{f(tc,W,H,T())}catch(_){}b.appendChild(t);b.addEventListener('click',()=>{st.slide=i;render()});sp.appendChild(b)});
 $('#dv').hidden=$('#pa').hidden=!animOf(tp);$('#dz').hidden=SL.length<2;
 ROOT.querySelectorAll('#tp button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.t===st.tpl));
 ROOT.querySelectorAll('#fmt button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===st.fmt));
 ROOT.querySelectorAll('#thm button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===st.theme));
 texts()}
function texts(){const tp=TPL[st.tpl],t=tp.text();if(tp.hooks){try{t.hooks=tp.hooks().map((h,i)=>`${i+1}. ${h}`).join('\n')}catch(_){}}const B=[['hooks','Hook ideas (first line or cover)'],['ig','Instagram or LinkedIn caption'],['x','X or Threads post'],['nl','Newsletter paragraph'],['script','Voiceover script']].filter(([k])=>t[k]);
 $('#tx').innerHTML=B.map(([k,l])=>`<div class="tb"><div class="hd"><b>${l}</b><span>${t[k].length} characters</span></div><pre id="t_${k}">${esc(t[k])}</pre><button class="btn" type="button" data-cp="${k}">Copy</button></div>`).join('')}
$('#tx').addEventListener('click',e=>{const b=e.target.closest('button[data-cp]');if(!b)return;const p=$('#t_'+b.dataset.cp),t=p.textContent;try{navigator.clipboard.writeText(t).then(()=>{b.textContent='Copied';setTimeout(()=>b.textContent='Copy',1500)},()=>{selectText(p)})}catch(_){selectText(p)}});
function selectText(el){const r=document.createRange();r.selectNodeContents(el);const s=getSelection();s.removeAllRanges();s.addRange(r);status('Text selected: copy it with your keyboard or menu.')}

/* ---------- export ---------- */
let dl=null;ARDOISE.host('downloads').then(n=>{dl=n});
async function save(blob,name){if(dl){try{await dl.save({filename:name,data:blob});status('Saved '+name);return}catch(e){if(e&&e.code==='declined'){status('Download cancelled.');return}}}
 try{const a=document.createElement('a'),u=URL.createObjectURL(blob);a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);status('Downloaded '+name)}catch(e){status('This viewer blocks downloads. Use the offline file of the studio to export.')}}
const slug=()=>`${st.tpl}-${st.fmt}`.toLowerCase();
const toBlob=cnv=>new Promise(r=>cnv.toBlob(r,'image/png'));
$('#dp').addEventListener('click',async()=>{save(await toBlob(cv),`${slug()}-${st.slide+1}.png`)});
let CRC=null;function crc32(d){if(!CRC){CRC=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;CRC[n]=c>>>0}}let c=0xFFFFFFFF;for(let i=0;i<d.length;i++)c=CRC[(c^d[i])&255]^(c>>>8);return(c^0xFFFFFFFF)>>>0}
function zip(files){const enc=new TextEncoder(),parts=[],cen=[];let off=0;files.forEach(f=>{const nm=enc.encode(f.name),crc=crc32(f.data),h=new DataView(new ArrayBuffer(30));h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(8,0,true);h.setUint32(14,crc,true);h.setUint32(18,f.data.length,true);h.setUint32(22,f.data.length,true);h.setUint16(26,nm.length,true);parts.push(h.buffer,nm,f.data);
 const c=new DataView(new ArrayBuffer(46));c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);c.setUint16(6,20,true);c.setUint32(16,crc,true);c.setUint32(20,f.data.length,true);c.setUint32(24,f.data.length,true);c.setUint16(28,nm.length,true);c.setUint32(42,off,true);cen.push(c.buffer,nm);off+=30+nm.length+f.data.length});
 const cs=cen.reduce((s,b)=>s+(b.byteLength||b.length),0),e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,cs,true);e.setUint32(16,off,true);return new Blob([...parts,...cen,e.buffer],{type:'application/zip'})}
$('#dz').addEventListener('click',async()=>{status('Preparing slides…');const [W,H]=FMT[st.fmt],files=[];for(let i=0;i<SL.length;i++){const c=document.createElement('canvas');c.width=W;c.height=H;SL[i](c.getContext('2d'),W,H,T());files.push({name:`${slug()}-${String(i+1).padStart(2,'0')}.png`,data:new Uint8Array(await (await toBlob(c)).arrayBuffer())})}save(zip(files),`${slug()}-slides.zip`)});
let playing=false;
$('#pa').addEventListener('click',()=>{const A=animOf(TPL[st.tpl]);if(!A||playing)return;playing=true;const [W,H]=FMT[st.fmt],d=A.dur();let t0=null;const b=$('#pa');b.textContent='Playing…';
 const step=ts=>{if(t0==null)t0=ts;const t=(ts-t0)/1000;A.draw(cx,W,H,T(),Math.min(t,d));if(t<d)requestAnimationFrame(step);else{playing=false;b.textContent='Play animation';render()}};requestAnimationFrame(step)});
$('#dv').addEventListener('click',()=>{const A=animOf(TPL[st.tpl]);if(!A)return;if(typeof MediaRecorder==='undefined'){status('Video recording is not supported in this browser.');return}
 const types=['video/mp4;codecs=avc1','video/mp4','video/webm;codecs=vp9','video/webm'],mt=types.find(t=>{try{return MediaRecorder.isTypeSupported(t)}catch(_){return false}});if(!mt){status('Video recording is not supported in this browser.');return}
 const [W,H]=FMT[st.fmt],c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),dur=A.dur()+.6,stream=c.captureStream(30),rec=new MediaRecorder(stream,{mimeType:mt,videoBitsPerSecond:8e6}),chunks=[],b=$('#dv');
 rec.ondataavailable=e=>{if(e.data&&e.data.size)chunks.push(e.data)};rec.onstop=()=>{b.disabled=false;b.textContent='Record video';save(new Blob(chunks,{type:mt.split(';')[0]}),`${slug()}.${mt.includes('mp4')?'mp4':'webm'}`)};
 let t0=null;b.disabled=true;const step=ts=>{if(t0==null)t0=ts;const t=(ts-t0)/1000;A.draw(g,W,H,T(),Math.min(t,dur-.6));b.textContent=`Recording ${Math.min(100,Math.round(t/dur*100))}%`;if(t<dur)requestAnimationFrame(step);else rec.stop()};
 A.draw(g,W,H,T(),0);rec.start(200);requestAnimationFrame(step)});

/* ---------- chrome controls ---------- */
$('#tp').innerHTML=ORDER.map(k=>[k,TPL[k]]).map(([k,t])=>`<button type="button" data-t="${k}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">${(ICON[k]||ICON.forecast)}</svg>${esc(t.n)}</button>`).join('');
$('#tp').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;st.tpl=b.dataset.t;st.slide=0;ctl();render()});
$('#fmt').addEventListener('click',e=>{const b=e.target.closest('button');if(b){st.fmt=b.dataset.v;render()}});
$('#thm').addEventListener('click',e=>{const b=e.target.closest('button');if(b){st.theme=b.dataset.v;keep();render()}});
const keep=()=>LS('studio.brand',{brand:st.brand,handle:st.handle,theme:st.theme,acc:st.acc});
$('#bn').value=st.brand;$('#bh').value=st.handle;$('#ac').value=st.acc;
$('#bn').addEventListener('input',e=>{st.brand=e.target.value;keep();render()});$('#bh').addEventListener('input',e=>{st.handle=e.target.value;keep();render()});$('#ac').addEventListener('input',e=>{st.acc=e.target.value;keep();render()});
addEventListener('keydown',e=>{if(ROOT.hidden)return;if(e.target.closest('input,select,textarea'))return;if(e.key==='ArrowRight'&&st.slide<SL.length-1){st.slide++;render()}else if(e.key==='ArrowLeft'&&st.slide>0){st.slide--;render()}});
const fontsReady=document.fonts&&document.fonts.load?Promise.all(['400','600','700'].map(w=>document.fonts.load(`${w} 40px "Source Sans 3"`))).catch(()=>{}):Promise.resolve();
fontsReady.then(()=>setTimeout(()=>{MODEL.run();ctl();render()},30));
}
