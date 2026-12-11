/* Role archetypes, systems, situations and the rule-based movement engine. */
var PHX=["presses the ball","closes the nearest passing lane"];
var AR={
skp:{t:"GK",n:"Sweeper-keeper",a:[8,50],m:{buildup:[9,50,"joins the build-up as an extra passer"],hpress:[16,50,"sweeps behind the high line"]},sum:"A goalkeeper who acts as an eleventh outfield player.",wb:["Offers a passing option behind the centre-backs","Breaks a press with driven or long passes"],wo:["Starts high to cover the space behind the back line","Leaves the box early to clear through balls"],tr:"After a save, the first look is forward.",x:["Passing range","Reading the game","Speed off the line"]},
gk:{t:"GK",n:"Shot-stopper",a:[5,50],m:{buildup:[4,50,"stays on his line and keeps it simple"],box:[3,50,"commands the six-yard box"]},sum:"A keeper who protects the goal first and keeps distribution safe.",wb:["Plays the simple pass or goes long to a target","Rarely leaves the box with the ball"],wo:["Holds a deep starting position","Dominates crosses and the six-yard box"],tr:"Quick throw or kick to start counters.",x:["Reflexes","Handling","Command of the area"]},
ofb:{t:"FB",n:"Overlapping full-back",a:[62,5],m:{buildup:[28,4,"stays wide and low to stretch the press"],settle:[62,5,"holds the width"],final:[86,6,"overlaps on the outside"],counter:[70,6,"sprints forward on the outside"],box:[7,30,"covers the far post"],hpress:[44,10,"pushes up onto their winger"]},sum:"Provides width so the winger in front of him can play inside.",wb:["Holds the touchline when the winger moves inside","Overlaps to create a 2 v 1 and cross or cut back"],wo:["Defends his winger one against one","Tucks in to cover the far post on crosses"],tr:"Must recover sixty metres when the ball is lost: the anchor covers his space.",x:["Endurance","Crossing","Recovery pace"]},
ifb:{t:"FB",n:"Inverted full-back",a:[44,33],m:{buildup:[26,34,"tucks inside next to the pivot"],settle:[46,34,"steps into midfield as an extra player"],final:[60,32,"holds the half-space as rest defence"],counter:[48,32,"stays inside to protect the centre"],box:[7,30],hpress:[42,14]},sum:"A full-back who moves into midfield when his team has the ball.",wb:["Forms a box or a back three plus two in build-up","Adds a passer in midfield so the winger stays wide"],wo:["Back to full-back position immediately","Defends the centre against counters first"],tr:"Already inside when the ball is lost, so central counters are blocked.",x:["Press resistance","Positional sense","Passing under pressure"]},
dfb:{t:"FB",n:"Defensive full-back",a:[38,12],m:{buildup:[22,10,"stays deep as a safe outlet"],settle:[40,12,"stays back to form a back three"],final:[50,14,"holds position for rest defence"],box:[7,30,"tucks in at the far post"]},sum:"A full-back who rarely attacks so the team keeps a solid base.",wb:["Plays the safe pass to the winger","Forms a back three when the other full-back attacks"],wo:["Wins duels against wingers","Keeps the back line compact"],tr:"Stays home: the counter never finds space behind him.",x:["One-against-one defending","Discipline","Heading"]},
wb:{t:"WB",n:"Attacking wing-back",a:[72,5],m:{buildup:[40,4,"holds the touchline high"],settle:[70,5,"gives the team its width"],final:[88,6,"attacks the byline"],counter:[74,5,"bursts forward on the flank"],block:[20,8,"drops to make a back five"],box:[8,14,"drops onto the far post"],hpress:[52,8,"jumps onto their full-back"]},sum:"The only width on his side in a back-three system.",wb:["Holds the touchline high and pins their full-back","Arrives at the far post for crosses from the other side"],wo:["Drops to make a back five","Jumps to press their full-back on the trigger"],tr:"Covers the whole flank in both directions, every time.",x:["Engine","Crossing","Speed"]},
dwb:{t:"WB",n:"Defensive wing-back",a:[54,7],m:{buildup:[30,5],settle:[54,6,"supports from behind the ball"],final:[68,8,"supports from behind"],counter:[52,6],block:[17,9,"drops into a back five"],box:[7,14],hpress:[40,9]},sum:"A wing-back who prioritises the back five over attacking width.",wb:["Supports behind the ball rather than in front of it","Recycles possession to switch play"],wo:["First job is the back five","Doubles up on dangerous wingers"],tr:"Rarely caught upfield.",x:["Defending","Positioning","Work rate"]},
bpd:{t:"CB",n:"Ball-playing centre-back",a:[30,null],m:{buildup:[13,null,"splits wide to receive"],settle:[34,null,"steps up into midfield space"],final:[46,null,"pushes up to the halfway line"],box:[6,44,"attacks the ball at the near post"]},sum:"A centre-back who starts attacks with passes and carries.",wb:["Splits wide in build-up and breaks lines with passes","Carries the ball into midfield when no one presses"],wo:["Steps out aggressively to win the ball","Attacks crosses at the near post"],tr:"Pushes the line up after every clearance.",x:["Passing range","Composure","Aerial duels"]},
ccb:{t:"CB",n:"Covering centre-back",a:[25,null],m:{buildup:[11,null,"stays deepest to cover"],settle:[28,null,"stays as the last man"],final:[38,null,"guards against the counter"],box:[5,56,"guards the six-yard box"]},sum:"The partner who covers the space behind the line.",wb:["Plays simple, safe passes","Always stays behind the ball"],wo:["Covers behind the aggressive centre-back","Protects the six-yard box on crosses"],tr:"Last man against counters: delays, never dives in.",x:["Pace","Reading the game","Calmness"]},
wcb:{t:"CB",n:"Overlapping wide centre-back",a:[34,22],m:{buildup:[14,18,"splits very wide"],settle:[36,22],final:[56,28,"overlaps into the half-space"],box:[6,34]},sum:"The outside centre-back of a back three who joins attacks.",wb:["Splits very wide in build-up","Overlaps the wing-back into the half-space"],wo:["Steps out to the wide forward","Covers the wing-back’s space"],tr:"Must judge when to join and when to stay.",x:["Carrying","Stamina","Timing"]},
lib:{t:"CB",n:"Libero",a:[30,50],m:{buildup:[10,50,"drops deepest to start play"],settle:[34,50,"steps into midfield with the ball"],final:[42,50],box:[5,50]},sum:"The central defender of a back three who steps into midfield.",wb:["Starts every attack from the deepest point","Steps into midfield to create a spare man"],wo:["Organises the back three","Sweeps behind the other centre-backs"],tr:"Reads danger before it develops.",x:["Vision","Organisation","Passing"]},
anc:{t:"DM",n:"Anchor",a:[40,null],m:{buildup:[28,null,"shows in front of the centre-backs"],settle:[42,null,"stays behind the ball"],final:[50,null,"screens against counters"],block:[28,null,"screens the space between the lines"],box:[18,null,"guards the edge of the box"]},sum:"The midfielder who protects the back line and keeps the team balanced.",wb:["Always available for the safe pass","Stays behind the ball as rest defence"],wo:["Screens passes into the space between the lines","Guards the edge of the box on crosses"],tr:"First to stop the counter, often with a tactical foul.",x:["Positioning","Tackling","Discipline"]},
drop:{t:"DM",n:"Regista",a:[38,null],m:{buildup:[15,50,"drops between the centre-backs to make a back three"],settle:[40,null,"dictates from deep"],final:[46,null,"recycles possession"],box:[18,null]},sum:"A deep playmaker who directs the game from in front of, or between, the centre-backs.",wb:["Drops between the centre-backs to beat a two-man press","Switches play with long passes"],wo:["Holds the centre rather than chasing","Needs a runner beside him to cover ground"],tr:"His first pass decides whether the counter happens.",x:["Vision","Long passing","Calm under pressure"]},
bwm:{t:"DM",n:"Ball-winning midfielder",a:[46,null],m:{buildup:[34,null],settle:[50,null],final:[58,null,"waits to win the second ball"],block:[34,null,"hunts the ball"],hpress:[64,50,"jumps onto their pivot"],box:[18,null]},sum:"An aggressive midfielder whose main job is to win the ball back.",wb:["Keeps it simple after winning the ball","Stays close for the second ball"],wo:["Jumps onto their pivot when the press starts","Hunts the ball in midfield"],tr:"Turns regains into counters with the first pass.",x:["Tackling","Stamina","Aggression"]},
dlp:{t:"CM",n:"Holding playmaker",a:[48,40],m:{buildup:[32,38,"drops to collect"],settle:[48,40],final:[56,40,"recycles from deep"],box:[18,40]},sum:"A central midfielder who sets the tempo from a deeper position.",wb:["Drops to collect from the centre-backs","Recycles and switches rather than running beyond"],wo:["Holds a central position","Covers when the other midfielder presses"],tr:"Looks for the forward pass at once.",x:["Passing","Tempo","Awareness"]},
b2b:{t:"CM",n:"Box-to-box midfielder",a:[60,36],m:{buildup:[40,36],settle:[60,36],final:[80,42,"arrives late in the box"],counter:[70,40,"breaks forward to support"],box:[17,40,"tracks back to the edge of the box"]},sum:"Covers both boxes: arrives late to finish, and tracks back to defend.",wb:["Arrives late in the box when the ball is wide","Carries the ball through midfield"],wo:["Presses and recovers across midfield","Tracks back to the edge of the box"],tr:"First to support counters, first to chase back.",x:["Engine","Timing of runs","Tackling"]},
mez:{t:"CM",n:"Mezzala",a:[66,26],m:{buildup:[42,28],settle:[64,24,"drifts into the half-space"],final:[83,28,"runs into the channel"],counter:[74,30],box:[18,34]},sum:"A central midfielder who drifts wide into the half-space to create overloads.",wb:["Occupies the half-space between full-back and centre-back","Runs into the channel behind their full-back"],wo:["Presses their full-back or central midfielder","Recovers into a midfield three"],tr:"Turns up in the wide channel on counters.",x:["Dribbling","Runs in behind","Creativity"]},
am:{t:"AM",n:"Advanced playmaker",a:[72,null],m:{buildup:[50,null,"drops into the pocket to help"],settle:[70,null,"finds the pocket between their lines"],final:[76,null,"looks for the final pass"],counter:[66,null,"receives on the half-turn"],block:[46,null,"screens their pivot"],hpress:[70,50,"marks their pivot"]},sum:"The 10: receives between the lines and plays the final pass.",wb:["Finds pockets between their midfield and defence","Plays the through ball or the pass to the free winger"],wo:["Screens their pivot","Presses backward passes"],tr:"Turns and drives at the defence on counters.",x:["Vision","Turning","Final pass"]},
ss:{t:"AM",n:"Shadow striker",a:[78,null],m:{settle:[76,null],final:[88,44,"runs beyond the striker"],counter:[86,null,"sprints in behind"],block:[48,null]},sum:"An attacking midfielder who plays like a second striker.",wb:["Runs beyond the striker into the box","Attacks the space the striker’s drop creates"],wo:["Presses their centre-backs with the striker","Drops to screen their pivot"],tr:"One of the first in behind on every counter.",x:["Off-ball runs","Finishing","Acceleration"]},
if:{t:"W",n:"Inside forward",a:[80,26],m:{buildup:[56,10],settle:[78,22],final:[86,34,"cuts inside towards goal"],counter:[88,30,"runs diagonally in behind"],block:[40,14],hpress:[72,24,"curves his run to block the pass to the full-back"],box:[26,10,"tracks back"]},sum:"A wide forward who attacks goal from the flank, often on his stronger foot.",wb:["Cuts inside to shoot or combine","Leaves the touchline for the full-back"],wo:["Presses with curved runs to cut off the full-back","Tracks back to the edge of the box"],tr:"Diagonal runs in behind on counters.",x:["Dribbling","Finishing","Acceleration"]},
wng:{t:"W",n:"Winger",a:[80,6],m:{buildup:[56,5],settle:[76,5,"holds the width"],final:[90,6,"goes to the byline to cross"],counter:[86,6,"sprints down the line"],hpress:[72,14],box:[26,8,"tracks back"]},sum:"A wide forward who stays on the touchline and beats the full-back on the outside.",wb:["Holds the width so the half-space opens","Goes to the byline to cross or cut back"],wo:["Defends the full-back’s overlaps","Presses the outside channel"],tr:"Stretches the counter down the touchline.",x:["Pace","Crossing","One against one"]},
wm:{t:"W",n:"Wide midfielder",a:[68,10],m:{buildup:[44,8],settle:[66,10],final:[80,12,"supports wide"],counter:[70,10],block:[32,12,"tracks back to protect the full-back"],box:[22,10,"tracks back to the box"]},sum:"A wide player in a midfield four: as much defender as attacker.",wb:["Gives width and crosses","Combines with the full-back"],wo:["Forms a flat four with the central midfielders","Doubles up against their winger"],tr:"Must sprint both ways every time.",x:["Work rate","Crossing","Discipline"]},
af:{t:"ST",n:"Advanced forward",a:[88,null],m:{buildup:[70,null,"pins their centre-backs"],settle:[86,null,"stays on the last line"],final:[92,46,"attacks the near post"],counter:[92,null,"runs in behind"],hpress:[86,null,"presses the centre-back"],block:[50,null]},sum:"A striker who lives on the shoulder of the last defender.",wb:["Pins the centre-backs so midfielders get space","Attacks the near post and runs in behind"],wo:["Presses their centre-backs","Screens the pass into their pivot"],tr:"First run in behind on every regain.",x:["Pace","Finishing","Movement"]},
f9:{t:"ST",n:"False 9",a:[70,null],m:{buildup:[58,null],settle:[68,null,"drops off to create a spare midfielder"],final:[78,null,"drops to the edge of the box"],counter:[62,null,"comes short to link play"],hpress:[80,null],block:[46,null]},sum:"A centre-forward who drops into midfield, dragging a defender out or creating a free man.",wb:["Drops between the lines to receive","Leaves the centre for wingers and midfielders to run into"],wo:["Screens their pivot","Leads a lower press"],tr:"Links the counter rather than finishing it.",x:["Vision","Close control","Passing"]},
tm:{t:"ST",n:"Target forward",a:[84,null],m:{buildup:[72,null,"is the outlet for a long ball"],settle:[84,null,"holds the ball up"],final:[91,54,"attacks the far post"],counter:[80,null,"is the outlet for long balls"],hpress:[80,null],block:[50,null]},sum:"A physical striker who wins long balls and crosses.",wb:["Holds the ball up for runners","Attacks crosses at the far post"],wo:["Defends set pieces in his own box","Blocks the centre-back’s passing lane"],tr:"The release valve when the team is under pressure.",x:["Strength","Heading","Hold-up play"]},
p:{t:"ST",n:"Pressing forward",a:[84,null],m:{settle:[84,null],final:[90,null],counter:[88,null],hpress:[90,null,"leads the press"],block:[54,null,"screens the pass into midfield"]},sum:"A striker whose defending starts the team’s press.",wb:["Works the channels","Attacks crosses"],wo:["Leads the press on their centre-backs and keeper","Uses curved runs to force play one way"],tr:"Wins the ball high and finishes the counter.",x:["Intensity","Stamina","Anticipation"]}};
var COMPAT={GK:["skp","gk"],FB:["ofb","ifb","dfb"],WB:["wb","dwb"],CB4:["bpd","ccb"],CB3:["wcb","ccb","bpd","lib"],DM:["anc","drop","bwm","dlp"],CM:["b2b","mez","dlp","bwm"],AM:["am","ss"],W:["if","wng","wm"],ST:["af","f9","tm","p"]};
function S(t,x,y,r){return{type:t,x:x,y:y,role:r}}
var FORM={
"433":{n:"4-3-3",s:[S("GK",4,50,"skp"),S("FB",20,15,"ofb"),S("CB",17,38,"bpd"),S("CB",17,62,"ccb"),S("FB",20,85,"ofb"),S("DM",28,50,"anc"),S("CM",38,35,"mez"),S("CM",38,65,"b2b"),S("W",42,14,"if"),S("W",42,86,"wng"),S("ST",52,50,"af")]},
"4231":{n:"4-2-3-1",s:[S("GK",4,50,"skp"),S("FB",20,15,"ofb"),S("CB",17,38,"bpd"),S("CB",17,62,"ccb"),S("FB",20,85,"ifb"),S("DM",30,40,"drop"),S("DM",30,60,"bwm"),S("W",40,15,"if"),S("AM",44,50,"am"),S("W",40,85,"wng"),S("ST",54,50,"af")]},
"442":{n:"4-4-2",s:[S("GK",4,50,"gk"),S("FB",20,15,"ofb"),S("CB",17,38,"bpd"),S("CB",17,62,"ccb"),S("FB",20,85,"dfb"),S("W",33,15,"wm"),S("CM",31,40,"b2b"),S("CM",31,60,"dlp"),S("W",33,85,"wm"),S("ST",47,42,"p"),S("ST",47,58,"tm")]},
"352":{n:"3-5-2",s:[S("GK",4,50,"skp"),S("WB",22,10,"wb"),S("CB",16,30,"wcb"),S("CB",14,50,"lib"),S("CB",16,70,"wcb"),S("WB",22,90,"wb"),S("CM",33,32,"mez"),S("DM",30,50,"drop"),S("CM",33,68,"b2b"),S("ST",48,42,"af"),S("ST",48,58,"tm")]},
"3421":{n:"3-4-2-1",s:[S("GK",4,50,"skp"),S("WB",22,10,"wb"),S("CB",16,30,"wcb"),S("CB",14,50,"ccb"),S("CB",16,70,"wcb"),S("WB",22,90,"wb"),S("DM",32,40,"anc"),S("DM",32,60,"bwm"),S("AM",42,32,"ss"),S("AM",42,68,"am"),S("ST",52,50,"af")]},
"532":{n:"5-3-2",s:[S("GK",4,50,"gk"),S("WB",18,10,"dwb"),S("CB",13,30,"wcb"),S("CB",11,50,"ccb"),S("CB",13,70,"wcb"),S("WB",18,90,"dwb"),S("CM",27,30,"b2b"),S("DM",25,50,"anc"),S("CM",27,70,"b2b"),S("ST",42,42,"tm"),S("ST",42,58,"af")]}};
var MODES={buildup:{ref:15,k:.25},settle:{ref:58,k:.3},final:{ref:82,k:.22},counter:{ref:55,k:.3},block:{def:1,ref:45,k:.32,press:1},hpress:{def:1,ref:85,k:.3,off:22,press:2},box:{def:1,ref:12,k:.12,off:-14,press:1},cpress:{def:1,ref:70,k:.35,off:14,press:3},recover:{def:1,ref:40,k:.2,off:-8}};
var SITS=[
{k:"build",n:"Build-up under pressure",d:"From a goal kick through the first line of their press.",s:[
 {p:"us",h:"GK",m:["buildup","hpress"],c:"Goal kick. The opponent pushes up to press."},
 {p:"us",h:"CB:L",m:["buildup","hpress"],c:"The left centre-back receives wide; their nearest forward presses."},
 {p:"us",h:"DM",m:["buildup","hpress"],c:"Into the pivot, between the pressers: the first line is beaten."},
 {p:"us",h:"CM:L",m:["settle","block"],c:"Into the left half-space, facing forward. Their block has to retreat."},
 {p:"us",h:"W:L",m:["settle","block"],carry:3,c:"Out to the left flank with time to turn and attack."}]},
{k:"switch",n:"Positional attack and switch",d:"Draw their block to one side, then attack the other.",s:[
 {p:"us",h:"CM:L",m:["settle","block"],c:"Possession on the left of midfield. Their block slides towards the ball."},
 {p:"us",h:"FB:L",m:["settle","block"],c:"Width on the left drags their wide player out."},
 {p:"us",h:"DM",m:["settle","block"],c:"Back through the pivot to change the angle."},
 {p:"us",h:"CB:R",m:["settle","block"],c:"The ball travels to the far side faster than their block can slide."},
 {p:"us",h:"W:R",m:["final","block"],carry:4,c:"Switch done: one against one on the weak side while runners attack the box."}]},
{k:"cutback",n:"Wide overload and cut-back",d:"Create a free runner on the flank, then pull it back.",s:[
 {p:"us",h:"W:L",m:["settle","block"],c:"The ball reaches the left flank near their box."},
 {p:"us",h:"W:L",m:["final","box"],carry:3,c:"Everyone moves: support on the flank, a run to the near post, a late arrival at the edge."},
 {p:"us",h:"FB:L",m:["final","box"],c:"The ball goes to the free runner on the left."},
 {p:"us",h:"NEAR:80,44",m:["final","box"],c:"Cut-back towards the penalty spot, one of the best chances a team can create."}]},
{k:"cpress",n:"Losing the ball: counter-press",d:"The five seconds after losing the ball high up the pitch.",s:[
 {p:"us",h:"NEAR:76,50",m:["final","box"],c:"Attacking in the final third, with a rest defence behind the ball."},
 {p:"them",h:"NEARBALL",m:["cpress","block"],c:"Ball lost. The nearest players sprint to it; the others cut the forward passes."},
 {p:"us",h:"NEARBALL",m:["final","box"],c:"Won back within seconds, high up, while their defence is still disorganised."},
 {p:"us",h:"ST",m:["final","box"],c:"Quick attack before they recover their shape."}]},
{k:"block",n:"Mid-block: slide and step up",d:"Defend as one unit that moves with the ball.",s:[
 {p:"them",h:"CB:L",m:["block","settle"],c:"They circulate at the back. Your block waits compact in the middle third."},
 {p:"them",h:"FB:L",m:["block","settle"],c:"Pass to their full-back: the whole block slides across and gives up the far side."},
 {p:"them",h:"DM",m:["block","settle"],c:"Back inside: compact again around the ball."},
 {p:"them",h:"CB:R",m:["block","settle"],c:"Switch to the other centre-back: slide together and keep the distances short."},
 {p:"them",h:"GK",m:["hpress","buildup"],c:"The backward pass to the keeper is the trigger: the whole team steps up."}]},
{k:"press",n:"High press from a goal kick",d:"Force them wide, then trap them on the touchline.",s:[
 {p:"them",h:"GK",m:["hpress","buildup"],c:"Their goal kick. Your front line blocks the central routes."},
 {p:"them",h:"CB:R",m:["hpress","buildup"],c:"Pass to a centre-back: the press starts, curved runs show him towards the touchline."},
 {p:"them",h:"FB:R",m:["hpress","buildup"],c:"Trigger: the pass to their full-back. The touchline becomes an extra defender."},
 {p:"us",h:"NEARBALL",m:["counter","recover"],c:"Ball won high up the pitch: attack at once."},
 {p:"us",h:"ST",m:["counter","recover"],c:"Straight at goal before they recover."}]},
{k:"counter",n:"Counter-attack",d:"Win it deep and attack the space they leave.",s:[
 {p:"them",h:"NEAR:70,40",m:["block","settle"],c:"They attack in your half; your block protects the centre."},
 {p:"us",h:"DM",m:["counter","recover"],c:"Ball won. First look forward: runners break in behind."},
 {p:"us",h:"W:L",m:["counter","recover"],c:"One pass into the space beside their recovering midfield."},
 {p:"us",h:"ST",m:["counter","recover"],c:"Through ball before their back line can reorganise."}]},
{k:"cross",n:"Defending a cross",d:"Protect the box, then win the second ball.",s:[
 {p:"them",h:"W:R",m:["box","final"],c:"Their winger attacks the byline. Your back line drops into the box."},
 {p:"them",h:"W:R",m:["box","final"],carry:4,c:"Near post, centre and far post covered; midfielders guard the edge for cut-backs."},
 {p:"us",h:"NEAR:8,50",m:["box","final"],c:"The cross is headed clear."},
 {p:"us",h:"NEAR:24,50",m:["counter","recover"],c:"Second ball won at the edge of the box: everyone pushes out together."}]}];
var ENG=(function(){
 function cl(v,a,b){return Math.max(a,Math.min(b,v))}
 function sideY(v,sy){return sy<50?v:sy>50?100-v:50}
 function teamPos(T,mode,tb){
  var M=MODES[mode];
  var P=T.s.map(function(s,i){
   var ar=AR[T.r[i]],b=ar.m[mode],x,y,ph=null;
   if(s.type==="GK"){x=b?b[0]:(M.def?4:ar.a[0]);y=50+.2*(tb[1]-50);if(b)ph=b[2]||null;return{x:x,y:y,ph:ph}}
   if(b){x=b[0];y=b[1];ph=b[2]||null}else if(M.def){x=s.x;y=s.y}else{x=ar.a[0];y=ar.a[1]}
   if(y==null)y=(!M.def&&s.type==="CB")?50+(s.y-50)*(mode==="buildup"?1.9:1.4):s.y;
   else if(b||!M.def)y=sideY(y,s.y);
   if(M.def){x=x+(b?0:(M.off||0))+M.k*(tb[0]-M.ref);y=50+(y-50)*.74+.38*(tb[1]-50)}
   else{x=x+M.k*(tb[0]-M.ref);y=y+.15*(tb[1]-50)}
   return{x:cl(x,5,95),y:cl(y,3,97),ph:ph};
  });
  if(M.press){var o=P.map(function(p,i){return[i,(p.x-tb[0])*(p.x-tb[0])*1.1+(p.y-tb[1])*(p.y-tb[1])*.46]}).filter(function(a){return T.s[a[0]].type!=="GK"}).sort(function(a,b){return a[1]-b[1]});
   o.slice(0,M.press).forEach(function(a,n){var p=P[a[0]];if(n===0){p.x=cl(tb[0]-2.5,3,95);p.y=tb[1];p.ph=PHX[0]}else{p.x+=(tb[0]-p.x)*.55;p.y+=(tb[1]-p.y)*.55;p.ph=PHX[1]}})}
  return P;
 }
 function resolve(spec,T,P,tb){
  var S=T.s,parts=spec.split(":"),k=parts[0],sd=parts[1],all=S.map(function(s,i){return i});
  function of(types){return all.filter(function(i){return types.indexOf(S[i].type)>=0})}
  function near(pt,list){return list.slice().sort(function(a,b){var da=(P[a].x-pt[0])*(P[a].x-pt[0])+(P[a].y-pt[1])*(P[a].y-pt[1]),db=(P[b].x-pt[0])*(P[b].x-pt[0])+(P[b].y-pt[1])*(P[b].y-pt[1]);return da-db})[0]}
  function side(list){if(!list.length)return null;var s=list.slice().sort(function(a,b){return S[a].y-S[b].y});return sd==="R"?s[s.length-1]:sd==="C"?s[Math.floor(s.length/2)]:s[0]}
  var outf=all.filter(function(i){return S[i].type!=="GK"});
  if(k==="NEAR"){var q=sd.split(",").map(Number);return near(q,outf)}
  if(k==="NEARBALL")return near(tb,outf);
  if(k==="GK")return of(["GK"])[0];
  if(k==="CB")return side(of(["CB"]));
  if(k==="FB")return side(of(["FB","WB"]));
  if(k==="DM"){var m=of(["DM"]);if(!m.length)m=of(["CM"]);return m.sort(function(a,b){return Math.abs(S[a].y-50)-Math.abs(S[b].y-50)||S[a].x-S[b].x})[0]}
  if(k==="CM"){var c=of(["CM"]);if(c.length<2)c=of(["CM","DM","AM"]);var r=side(c);return r==null?near(tb,outf):r}
  if(k==="W"){var w=of(["W"]).filter(function(i){return sd==="R"?S[i].y>50:S[i].y<50});if(!w.length)w=of(["AM"]).filter(function(i){return sd==="R"?S[i].y>50:S[i].y<50});if(!w.length)w=of(["WB","FB"]).filter(function(i){return sd==="R"?S[i].y>50:S[i].y<50});return w[0]}
  if(k==="AM"){var a=of(["AM"]);return a.length?side(a):near([72,50],outf)}
  if(k==="ST"){var t=of(["ST"]);return t.length?side(t):near([88,50],outf)}
  return near(tb,outf);
 }
 function toT(T,p){return T.us?p.slice():[100-p[0],100-p[1]]}
 function frames(sit,US,TH){
  var ball=[30,50];
  return sit.s.map(function(st){
   var Pt=st.p==="us"?US:TH,Dt=st.p==="us"?TH:US,mP=st.m[st.p==="us"?0:1],mD=st.m[st.p==="us"?1:0];
   var tb0=toT(Pt,ball),p1=teamPos(Pt,mP,tb0),hi=resolve(st.h,Pt,p1,tb0);
   var hb=[Math.min(95,p1[hi].x+(st.carry||0)),p1[hi].y];
   ball=Pt.us?hb.slice():[100-hb[0],100-hb[1]];
   var pP=teamPos(Pt,mP,toT(Pt,ball));pP[hi]={x:hb[0],y:hb[1],ph:pP[hi].ph};
   var pD=teamPos(Dt,mD,toT(Dt,ball));
   var g=function(T,P){return P.map(function(p){return T.us?{x:p.x,y:p.y,ph:p.ph}:{x:100-p.x,y:100-p.y,ph:p.ph}})};
   var us=g(US,st.p==="us"?pP:pD),th=g(TH,st.p==="us"?pD:pP);
   return{us:us,th:th,ball:ball.slice(),hi:hi,p:st.p,c:st.c,m:st.p==="us"?mP:mD};
  });
 }
 return{frames:frames,teamPos:teamPos};
})();
