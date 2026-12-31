/* ---------- the tutorial: a panel at the foot of the screen that says what to do next, and the hand that sees to it that everything comes up ---------- */
/* what there is to learn, in the order it is best met, and how to tell a way that leads there. G.learnt lists what the player has done; only a tutorial begun on this phone has one, and without it the map plays by chance like any other */
const last1=o=>o.path[o.path.length-1],TOPICS={
  card:o=>o.port==null&&!rival(o)&&MARK.get(last1(o))==='c',
  sell:o=>o.port!=null&&!!PORTS[o.port].pays,
  rob:o=>!!rival(o),
  yard:o=>o.port!=null&&PORTS[o.port].kind==='yard',
  storm:o=>o.port==null&&!rival(o)&&MARK.get(last1(o))==='s',
  load:o=>o.port!=null&&PORTS[o.port].stock>0};
const MART=PORTS.findIndex(P=>P.pays),learner=()=>fleet(G.turn)[0],/* what is aboard would win the game */rich=b=>G.cash[b.p]+fetches(b)>=GOAL;
/* the storm waits in the middle, clear of every lane, until somebody steers it */
function tutor(){if(G.learnt)return;G.learnt=[];G.tri=[0,-4.800*LONG]}
const noted=o=>{for(const k in TOPICS)if(TOPICS[k](o)&&!G.learnt.includes(k))G.learnt.push(k)};
/* the next thing to learn that one of these ways leads to, and that way. When there is none, or it is time to go home and win, the way that gets nearest to the market, or to more cargo */
function next1(list){if(!list.length)return['sail'];const b=list[0].b;if(!rich(b))for(const k in TOPICS)if(!G.learnt.includes(k)){const o=list.find(TOPICS[k]);if(o)return[k,o]}
  const want=rich(b)||b.hold.length>=cap(b)?[MART]:DOCKS.filter(i=>PORTS[i].stock&&G.stock[i]>0),far=o=>o.port!=null?want.includes(o.port)?-1:50:Math.min(...want.map(i=>reach(last1(o))[PORTS[i].at]))+(rival(o)?.500:0),o=list.reduce((m,q)=>far(q)<far(m)?q:m);
  return[far(o)<0?PORTS[o.port].pays?'sell':'load':'sail',o]}
/* every step on the shortest way to the market */
const homeward=b=>{const far=reach(b.at),mart=PORTS[MART].at;return STEP.map((_,x)=>x).filter(x=>far[x]+reach(x)[mart]===far[mart])};
/* the throw that leads there: the shortest that will do, or the one that gets furthest. Only the tutorial's dice are loaded */
/* the storm stays where it was sent, unless that shuts the learner's way */
function fated(){if(!G.learnt)return;const me=G.boats.find(o=>G.seats[o.p]!=='cpu');G.hold[0]=me.gone||!homeward(me).some(shut)?3:0;const b=learner();if(b.gone)return;const all=[1,2,3,4,5,6].map(n=>[n,routes(b,legs(b,n))]).filter(q=>q[1].length);if(!all.length)return;
  const every=all.flatMap(q=>q[1]),o=mine()?next1(every)[1]:decoy(every);return all.find(q=>q[1].includes(o))[0]}
/* the rival is there to be robbed, and then to be hit by the storm: it makes for a step past the market, and after that for the top of the map, and dawdles once it is there. It stops at nothing that would hold up the game */
function decoy(list){const robbed=G.learnt.includes('rob'),at=WAYS[robbed?'P0 RM':'P1 P2'][robbed?6:2],here=reach(list[0].b.at)[at],lazy=G.learnt.includes('storm')||!here||here>12,by=o=>(o.port!=null?90:0)+(rival(o)?99:0)+(MARK.has(last1(o))?40:0)+(lazy?o.path.length:reach(last1(o))[at]);return list.reduce((m,o)=>by(o)<by(m)?o:m)}
/* the cards are kind: a buyer who pays double for what is aboard, or a little money */
const windfall=p=>{const k=finest(fleet(p)[0]);return k&&!G.boom[p]?{i:4,good:k}:{i:3}};
/* a storm sent roughly at the rival finds it, and never comes down across the learner's own way to the market */
function struck(i,k){const b=learner(),way=homeward(b),free=(cones(i)[k]||[]).filter(([x,z])=>way.every(q=>Math.hypot(STEP[q].x-x,STEP[q].z-z)>CATCH+.200)),foe=G.boats.find(o=>o.p!==b.p&&!o.gone&&o.port==null),hit=foe?free.filter(([x,z])=>Math.hypot(STEP[foe.at].x-x,STEP[foe.at].z-z)<1.500):[],all=hit.length?hit:free;return all.length?all[rnd(all.length)].slice(0,2):null}

const ROLLS={card:()=>`Cargo is money, and the first to $${GOAL} wins. Tap the dice.`,
    sell:b=>rich(b)?'Your cargo will win the game. Tap the dice to reach the market.':G.boom[b.p]?`Your ${WORD[G.boom[b.p]]} now sells for double. Tap the dice to reach the $ market.`:'Tap the dice to reach the $ market.',
    rob:()=>'Your rival is just ahead. Tap the dice to catch it.',yard:()=>'Next is the shipyard. Tap the dice.',storm:()=>'Now for the storm. Tap the dice.',load:()=>'Next, load more cargo. Tap the dice.',
    sail:b=>rich(b)?'You have enough cargo to win. Take it to the market. Tap the dice.':'Tap the dice to sail on.'},
  PICKS={card:()=>'Tap the see-through ship. A ? step deals you a card.',
    sell:b=>rich(b)?'Tap the $ market to win. Other maps have other dangers: tap ? there to read about them.':'Tap the $ market to sell your cargo.',
    rob:()=>'Tap your rival. Landing right on a ship robs it and sends it home.',yard:()=>`Tap the shipyard. A better ship costs $${FEE} here.`,storm:()=>'Tap the swirl. Stop on one and you steer the storm.',
    load:()=>'Tap the port to load. Oil pays best.',sail:()=>OPTS.some(a=>OPTS.some(o=>o.path.some((x,i)=>i<a.path.length&&a.path[i]!==x)))?'The lane splits here. The way through the middle is shorter.':'Tap where to go.'};
/* what to say now, on the tutorial map and on the learner's own go */
const advice=()=>{if(!G.learnt||!$('#cover').hidden||!$('#card').hidden||phase==='over'||phase==='cover'||!G.boats.length||!mine())return'';const b=learner();
  if(phase==='aim')return'Storms swallow ships. Tap an arrow to send this one at your rival. It only roughly obeys.';
  if(phase==='roll')return b.gone?'The storm has your ship. It comes back next turn.':ROLLS[next1(routes(b,legs(b,fated())))[0]](b);
  if(phase==='pick')return picked?PICKS[next1(OPTS)[0]](b):'Tap your ship to pick it up.';return''};
/* looked at every frame, worked out afresh when something has changed, and written only when it reads differently. The tutorial runs faster than the other maps, most of all on the rival's go */
let coached='',heard='';function coach(){if(!LESSON||net)return;speed=phase==='over'?1:mine()?1.300:2;const key=[phase,G.round,G.turn,!!picked,$('#card').hidden,$('#cover').hidden].join();if(key===heard)return;heard=key;const t=advice();if(t===coached)return;coached=t;const d=$('#coach');d.hidden=!t;if(!t)return;d.textContent=t;aside(d);dress(d)}
/* the panel moves over, to the other side of a wide screen or up under the score cards of a tall one, if it would lie on what has to be tapped: the dice, the ship, where it goes, or the storm's arrows */
function aside(d){d.classList.remove('over');const [x,z,far]=phase==='aim'?[...eyeAt(aiming),3.600]:phase==='roll'?[dice[0].position.x,dice[0].position.z,1.300]:phase==='pick'?(q=>[q.x,q.z,1.300])(picked?ends(next1(OPTS)[1]):pose(learner())):[];if(!far)return;const p=seen(V(x,0,z)),q=seen(V(x+Math.cos(yaw)*far,0,z-Math.sin(yaw)*far)),m=Math.hypot(q.x-p.x,q.y-p.y),r=d.getBoundingClientRect();d.classList.toggle('over',p.x+m>r.left&&p.x-m<r.right&&p.y+m>r.top&&p.y-m<r.bottom)}
