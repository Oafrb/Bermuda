/* the pirates come down on a ship: all its cargo, or a ransom if it has none, or they sink it */
const ball=new T3.SphereGeometry(.150,8,6);
async function plunder(){for(const b of G.boats)if(!b.gone&&b.port==null&&lairs().includes(b.at)){const m=models[b.id],corsair=raider(b.at),you=who(b.p)==='You',from=V(0,0,0),deck=()=>V(corsair.position.x,.700,corsair.position.z);play('raid');shout('Pirates!');await wait(800);m.cargo.getWorldPosition(from);
  if(b.hold.length){const all=b.hold.slice();shout(you?'They take your cargo':`They take ${who(b.p)}’s cargo`);play('robbed');for(const k of all){drop(b,k);stow(b);await hop(k,from,deck())}b.hold=[];stow(b);chips();await wait(700)}
  else if(G.cash[b.p]>=RANSOM){shout(you?`You pay $${RANSOM} ransom`:`${who(b.p)} pays $${RANSOM} ransom`);G.cash[b.p]-=RANSOM;play('robbed');pop(from,'-$'+RANSOM);chips();await wait(1300)}
  else{shout(you?'You can’t pay. Fire!':`${who(b.p)} can’t pay. Fire!`);await wait(500);const p=m.position.clone(),r=m.rotation.y;
    for(let i=0;i<3;i++){const s=new T3.Mesh(ball,new T3.MeshBasicMaterial({color:0x15181f})),a=deck(),c=V(p.x+(i-1)*.350,.250,p.z+(i%2?.200:-.150));launch(s);play('cannon');await tween(300,t=>s.position.set(a.x+(c.x-a.x)*t,a.y+(c.y-a.y)*t+Math.sin(t*PI)*.900,a.z+(c.z-a.z)*t));land1(s);s.material.dispose();splash(c,.300,{by:m});play('cannon',1);await tween(170,t=>m.rotation.set(.300*Math.sin(t*PI)*(i%2?-1:1),r,.080*i))}
    play('sink');await tween(1400,t=>{const e=t*t;m.position.y=p.y-1.500*e;m.rotation.set(.250*e,r+.500*e,.160+.900*e)});splash(p,.700,{by:m});b.at=-9;b.gone=SUNK;b.fresh=true;b.sunk=true;b.prev=-1;b.log=[];m.visible=false;m.rotation.set(0,0,0);chips();await wait(500)}
  shout('')}}
/* the volcano goes off: a rock for every step that has been glowing. A ship there loses its cargo and is thrown back to port. Then, more often than not, new steps begin to glow */
const boulder=new T3.IcosahedronGeometry(.300,0);
async function erupt(){if(G.aim.length){fire.wild=1;play('erupt');await tween(700,t=>{scene.position.set(.070*Math.sin(clock*70)*(1-t),0,.070*Math.cos(clock*63)*(1-t))});scene.position.set(0,0,0);
    const hit=G.boats.filter(b=>!b.gone&&b.port==null&&G.aim.includes(b.at)),fly=async(at,k)=>{await wait(k*170);const s=new T3.Mesh(boulder,new T3.MeshBasicMaterial({color:0x2a1716})),glow=new T3.Mesh(boulder,new T3.MeshBasicMaterial({color:0xff7a1c,side:T3.BackSide})),q=STEP[at],a=V(HILL.x,1.900,HILL.z),l=Math.hypot(q.x-a.x,q.z-a.z);glow.scale.setScalar(1.400);s.add(glow);launch(s);play('hurl');await tween(700+l*28,t=>{s.position.set(a.x+(q.x-a.x)*t,a.y*(1-t)+Math.sin(t*PI)*(2.600+l*.120)+.150*t,a.z+(q.z-a.z)*t);s.rotation.set(t*9,t*7,0);s.scale.setScalar(.700+.700*Math.sin(t*PI))});land1(s);s.material.dispose();glow.material.dispose();splash(q,.850);play('crash');const m=EMBERS[k];if(m)m.visible=false;
      const b=hit.find(b=>b.at===at);if(b)await tween(260,t=>models[b.id].rotation.z=.500*Math.sin(t*PI*2)*(1-t))};
    await Promise.all(G.aim.map(fly));for(const b of hit){b.hold=[];stow(b);chips();await sendHome(b)}
    tween(1500,t=>fire.wild=1-t)}
  let at;if(net)at=(await net.next('rocks')).at;else if(!G.aim.length&&Math.random()<.250)at=[];else{const set=new Set(),out=G.boats.filter(b=>!b.gone&&b.port==null&&!PORTAT.has(b.at)),sea=STEP.map((_,i)=>i).filter(i=>!PORTAT.has(i));for(let k=0;k<2&&out.length;k++)set.add(out[rnd(out.length)].at);while(set.size<5)set.add(sea[rnd(sea.length)]);at=[...set]}
  G.aim=at;embers();if(at.length){play('rumble');await wait(700)}}
/* a ship thrown clean across the water, back to port */
async function sendHome(b){const m=models[b.id];moor(b);const a=m.position.clone(),q=pose(b),r0=m.rotation.y;play('back');await tween(900,t=>{const e=ease(t),u=Math.sin(t*PI);m.position.set(a.x+(q.x-a.x)*e,a.y+(q.y-a.y)*e+u*2.600,a.z+(q.z-a.z)*e);m.rotation.set(0,r0+(q.r-r0+2*PI)*e,u*.250)});put(b,q);berthed(b,.550);play('bell');await restock(b);await wait(160)}
/* the police: once everyone has had a go each boat sails BEAT steps along the lanes, and its spotlight shows which. It takes either way at a parting, keeps out of the storms, and never makes for a step another of them has picked */
let beams=()=>{const ends=new Set();return G.cops.map(c=>{if(c.gone)return[];const to=[];let at=c.at;while(to.length<BEAT){const ways=NEXT[at].filter(x=>!shut(x));if(!ways.length)break;at=ways.length>1?ways[rnd(ways.length)]:ways[0];to.push(at)}while(to.length&&ends.has(to[to.length-1]))to.pop();ends.add(to.length?to[to.length-1]:c.at);return to})};
/* they sail along their beams, as far as the storm lets them. Every ship at rest in the way is caught */
async function patrol(){const seen=new Set(),live=G.cops.filter(c=>!c.gone&&c.to.length);if(!live.length)return;tell('The police move');play('creep');
  for(let j=0;j<BEAT;j++){let any=false;for(const c of live)if(j<c.to.length&&!c.halt){if(shut(c.to[j]))c.halt=true;else{seen.add(c.at=c.to[j]);any=true}}if(any)await wait(300)}
  for(const c of G.cops){delete c.halt;c.to=[]}
  for(const b of G.boats)if(!b.gone&&b.port==null&&seen.has(b.at))await nick(b);}
/* a caught ship loses its cargo and goes back to port, and its owner pays the fine if they can. What the police seize goes back to the warehouse it came from */
async function nick(b){const you=who(b.p)==='You',m=models[b.id],at=V(0,0,0),had=b.hold.length;m.cargo.getWorldPosition(at);play('siren');shout(you?'The police have you!':`The police catch ${who(b.p)}`);await tween(700,t=>m.rotation.z=.260*Math.sin(t*PI*4)*(1-t));
    for(const k of b.hold)G.stock[PORTS.findIndex(P=>P.kind===k)]++;b.hold=[];stow(b);shelves();if(had)splash(m.position,.350,{by:m});const pays=G.cash[b.p]>=TICKET;if(pays){G.cash[b.p]-=TICKET;pop(at,'-$'+TICKET)}play(pays?'fee':'drop');chips();shout(you?`Back to port${pays?`, and a $${TICKET} fine`:''}`:`${who(b.p)} goes back to port`);await wait(900);await sendHome(b);chips();shout('')}
/* a police boat the storm has swallowed comes a round nearer to coming back; then every spotlight picks its next steps */
async function watch(){for(const c of G.cops)if(c.gone){if(c.fresh)delete c.fresh;else if(!--c.gone){delete c.gone;c.at=ashore(()=>false);splash(STEP[c.at],.500);play('spat')}}
  (net?(await net.next('beam')).to:beams()).forEach((to,k)=>G.cops[k].to=to);play('flick');await wait(260)}
/* a sunk ship comes back at the dock it last left */
async function refloat(b){delete b.sunk;moor(b);const q=pose(b),m=models[b.id];put(b,q);stow(b);splash(q,.500,{by:m});play('back');await tween(700,t=>{const e=ease(t);m.position.y=q.y-1.200*(1-e);m.rotation.z=.400*Math.sin(t*PI*3)*(1-t)});put(b,q);berthed(b);play('bell');await restock(b);chips();await wait(220)}
async function pass(){const free=[0,1,2].filter(i=>!G.hold[i]);G.hold=G.hold.map(n=>Math.max(0,n-1));const s=seated();if(!s.includes(G.first))G.first=s[0];const n=s[(s.indexOf(G.turn)+1)%s.length];await creep();await plunder();await hunt();if(POLICE&&n===G.first)await patrol();if(HILL&&n===G.first)await erupt();
  /* the monsoon lasts until everyone has had two goes, and every storm moves after each of them */
  if(!STORMS){/* fair weather */}else if(STORMS>1){if(n===G.first&&free.length){await wait(200);const list=plan=[];for(const i of free)list.push([i,...await drift(i)]);await fly(list);plan=[]}}
  else if(G.wet){G.wet--;if(!G.wet)await dawn();else if(G.wet<s.length*2&&free.length){await wait(200);const list=plan=[];for(const i of free)list.push([i,...await drift(i)]);await fly(list);plan=[]}}
  else if(n===G.first&&free[0]===0){await wait(260);await fly([[0,...await drift()]])}await surface();if(spent())return finish('The cargo has run out');
  if(G.last==null){if(!G.stock.some(n=>n>0)){G.last=s.length*10;play('bell');shout('Ports empty: ten goes each');await wait(1900)}}else if(--G.last<=0)return finish('Time is up');else if(G.last===s.length){play('bell');shout('Last go each');await wait(1500)}
  if(POLICE&&n===G.first)await watch();if(net)return net.turn();G.turn=n;begin()}
/* nothing left ashore or afloat: whoever has most money wins */
const spent=()=>!G.stock.some(n=>n>0)&&!G.boats.some(b=>b.hold.length);
async function finish(why){shout(why);await wait(1800);const top=Math.max(...seated().map(p=>G.cash[p])),best=seated().filter(p=>G.cash[p]===top);win(best.length>1?-1:best[0])}
/* the end of a game: who won and with how much, over a shower of gold when it was a person, and two plain buttons */
const COIN=['..kkkk..','.kyyggk.','kywyyggk','kyyggygk','kyyggygk','kyyyyggk','.kyyggk.','..kkkk..'],MINT={k:'#5a3208',y:'#ffd238',g:'#e09a1c',w:'#fff7cf'};
const endWin=()=>{$('#win').hidden=true;$('#win').replaceChildren()};
function finale(p,fresh){const box=$('#win'),mineToo=p<0||G.seats[p]!=='cpu',host=!net||net.boss(),card=document.createElement('div'),h=document.createElement('h2'),say=p<0?'A draw!':who(p)==='You'?'You win!':who(p)+' wins!',row=document.createElement('div');h.setAttribute('aria-label',say);h.append(heading(say,34));card.append(h);
  {const money='$'+(p<0?Math.max(...seated().map(q=>G.cash[q])):G.cash[p]),t=type(money,30,INK),pic=p>=0&&portrait(TINT[p],p),pw=pic?pic.width+8:0,c=fine(pw+t.width+4,Math.max(t.height,pic?pic.height:0)+2),g=c.getContext('2d');if(pic)g.drawImage(pic,0,Math.round((c.height-pic.height)/2));g.drawImage(t,pw,Math.round((c.height-t.height)/2));const w=document.createElement('div');w.className='purse';w.append(fit(c));card.append(w)}
  if(fresh==='new'){const q=document.createElement('p');q.textContent='New map unlocked!';card.append(q)}else if(!host){const q=document.createElement('p');q.textContent='Waiting for a retry';card.append(q)}
  row.className='row';for(const [id,t] of [...host?[['retry','Retry']]:[],['menu','Menu']]){const b=document.createElement('button');b.id=id;b.textContent=t;if(id==='retry')b.className='go';row.append(b)}card.append(row);box.replaceChildren(card);box.hidden=false;if(fresh&&mineToo)shower(box,card)}
/* the coins: thrown up from behind the card in three handfuls, turning as they go; some bounce off the top of it */
function shower(box,card){const u=grain(),c=sheet(Math.ceil(innerWidth/u),Math.ceil(innerHeight/u)),g=c.getContext('2d'),W=c.width,H=c.height,r=card.getBoundingClientRect(),L=r.left/u,R=r.right/u,T=r.top/u+5,coins=[];c.className='rain';box.append(fit(c));
  const add=(k,late)=>{for(let i=0;i<k;i++)coins.push({x:L+(R-L)*(.150+.700*Math.random()),y:T+14,vx:(Math.random()-.5)*150,vy:-(120+Math.random()*170),a:Math.random()*6,s:6+Math.random()*7,t:-late-Math.random()*.250,up:true,hits:0})};
  if(CALM){for(let i=0;i<9;i++)coins.push({x:L+(R-L)*(i+.5)/9,y:T-3,a:0});paint();return}
  add(14,0);add(12,.550);add(12,1.150);let was=performance.now();
  function paint(){g.clearRect(0,0,W,H);for(const q of coins){if(q.t<0)continue;const w=Math.abs(Math.cos(q.a)),k=Math.max(1,Math.round(8*w)),x=Math.round(q.x-k/2),y=Math.round(q.y-4);for(let j=0;j<8;j++)for(let i=0;i<k;i++){const m=COIN[j][Math.min(7,Math.floor((i+.5)/k*8))];if(m!=='.'){g.fillStyle=MINT[m];g.fillRect(x+i,y+j,1,1)}}}}
  const step=now=>{if(!c.isConnected||box.hidden)return;const dt=Math.min(.040,(now-was)/1000);was=now;for(const q of coins){q.t+=dt;if(q.t<0)continue;if(!q.rung){q.rung=1;if(Math.random()<.5)play('clink')}q.vy+=330*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.a+=q.s*dt;if(q.up&&q.y<T-6)q.up=false;/* down onto the top edge of the card */if(!q.up&&q.vy>0&&q.y>T-3&&q.y<T+8&&q.x>L&&q.x<R&&q.hits<2){q.y=T-3;q.vy*=-.450;q.vx+=(q.x<(L+R)/2?-1:1)*(20+Math.random()*50);q.hits++;if(Math.random()<.4)play('clink')}}
    for(let i=coins.length;i--;)if(coins[i].y>H+10)coins.splice(i,1);paint();if(coins.length)requestAnimationFrame(step);else c.remove()};requestAnimationFrame(step)}
async function monsoon(){phase='busy';const on=G.wet>0;G.wet=seated().length*2+1;play('monsoon');shout('Monsoon season!');
  if(!on){G.more=[];G.hold[1]=G.hold[2]=0;for(const i of [1,2]){const q=await drift(i,1);G.more.push(q);const e=EYE[i];e.position.set(q[0],0,q[1]);e.scale.setScalar(.01);e.visible=true}}
  await tween(1500,t=>{dusk.value=Math.max(dusk.value,ease(t));if(!on)for(const i of [1,2])EYE[i].scale.setScalar(Math.max(.01,ease(t)))});
  if(!on)await snatch(G.more.map((q,i)=>[i+1,...q]));await wait(300)}
async function dawn(){G.wet=0;tell('The monsoon is over');await tween(1300,t=>{dusk.value=1-ease(t);for(const i of [1,2])EYE[i].scale.setScalar(Math.max(.01,1-ease(t)))});for(const i of [1,2])EYE[i].visible=false;G.more=[]}
/* chance cards: a small bill or a small windfall */
const LUCK=[[-2,'Harbour toll','Your annual harbour licence fee is up!<br>Pay $2.','toll'],[-1,'Customs','You pay $1 to clear your goods.','customs'],[-3,'Repairs','Your propeller broke on some low-lying coral!<br>Pay $3 to replace it.','repairs'],[2,'Fuel rebate','You overpaid your fuel duty. Receive a $2 rebate.','rebate']];
async function fortune(b){phase='busy';const [n,title,text,art]=LUCK[net?(await net.next('luck')).i:rnd(LUCK.length)],me=mine(),name=who(b.p),cash=G.cash[b.p],due=n<0?Math.min(-n,cash):n,at=V(0,0,0);models[b.id].cargo.getWorldPosition(at);play('card');cheer(b.at);await wait(680);
  const bill=n>0?`${name} gains $${n}.`:due?`${name} pays $${due}.`:`${name} has no money to pay.`;await deal(title,me?text+(n<0&&due<-n?due?` You only have $${due}.`:' You have no money, so they let you off.':''):bill,[n>0?`Take $${n}`:due?`Pay $${due}`:'Sail on'],0,scenic(art,b));
  if(n>0)return earn(b,n,at);if(due){G.cash[b.p]-=due;play('fee');pop(at,'-$'+due);chips();await wait(600)}return false}
/* a stop on a swirl: that player sends the storm where they like */
/* where a storm has been told to go, while the others are still being pointed: a small galaxy turning on the water */
const pins=[],unpin=()=>pins.splice(0).forEach(q=>{scene.remove(q);q.material.dispose()});
/* it shows the arrow that was tapped, not where the storm will really end up */
const pin=(i,to)=>{const [a,c]=eyeAt(i),u=to.x-a,v=to.z-c,w=sent||ways.find(w=>w.dir[0]?Math.abs(u)>Math.abs(v)&&u*w.dir[0]>0:Math.abs(v)>=Math.abs(u)&&v*w.dir[1]>0);if(!w)return;const q=new T3.Sprite(w.material.clone());q.material.color.copy(GILT);q.scale.setScalar(1.400);{const [x,z]=beside(a,c,w.dir,2.700);q.position.set(x,.900,z)}q.renderOrder=10;scene.add(q);pins.push(q)};
async function steer(){if(!STORMS)return pass();play('double');const all=G.wet>0,list=plan=[],me=mine();if(!me)await wait(300);
  for(const i of all?[0,1,2]:[0]){let q;if(me){aiming=i;sent=null;guide();shout(all?`Steer storm ${i+1} of 3`:'Steer the storm','',G.turn);$('#turn').classList.add('up');phase='aim'}
    if(net)q=await net.next('aim');else if(me)q=await new Promise(done=>aimers=done);else{const [x,z]=target4cpu(i);q={x,z}}
    phase='busy';$('#sr').innerHTML='';list.push([i,q.x,q.z]);if(all&&me){pin(i,q);play('tap');if(i<2)await wait(160)}}
  for(const [i] of list)G.hold[i]=seated().length;shout('');await fly(list,1);plan=[];return pass()}

/* somewhere new for storm i: along one line from where it is, or, for one just arriving, anywhere clear */
function wander(i=0,far,begin){const pick=a=>a[rnd(a.length)];if(far){let best=[-1,0,6.300*LONG];for(let k=0;k<400;k++){const x=(Math.random()-.5)*14.400,z=TOP+.600+Math.random()*(END-TOP-.600);if(!legal(x,z)||begin&&!offDocks(x,z))continue;const d=Math.min(...[G.tri,...G.more].map(q=>Math.hypot(q[0]-x,q[1]-z)));if(d>=APART+.500)return[x,z];if(d>best[0])best=[d,x,z]}return best.slice(1)}
  const from=i?G.more[i-1]:G.tri,all=tracks(i),short=all.filter(q=>Math.abs(q[0]-from[0])+Math.abs(q[1]-from[1])<11);return pick(short.length?short:all.length?all:[from])}
async function roll(){phase='busy';let ev=null;if(net){ev=await net.next('die');if(!ev.n)return idle0()}if(mine())tell(whose(G.turn),'',G.turn);$('#sr').innerHTML='';$('#pay').classList.add('dim');play('shake');G.dice=await throwDice(ev&&ev.n);const n=G.dice[0];play('rolled',n);if(!mine())tell(who(G.turn)+' rolled '+n);OPTS=ev?ev.opts.map(o=>({...o,b:G.boats[o.b]})):afloat(G.turn).flatMap(b=>routes(b,legs(b,n)));await wait(mine()?220:160);
  $('#pay').classList.remove('dim');
  if(!OPTS.length){shout(afloat(G.turn).length?'No room to move':'No ships to move');await wait(1000);return pass()}
  if(net){if(mine())offerShips();const o=OPTS[(await net.next('sail')).o];clearGhosts();picked=null;return sail(o)}
  if(!mine())return sail(choose());
  offerShips()}
