/* landing right on another player's ship: take its best cargo, or for a tanker as much as it can hold, and send it back to port. It loses all it had, and loads afresh at the port */
async function ram(b,foe){const grab=haul(foe,Math.min(seize(b),cap(b)-b.hold.length)),from=V(0,0,0),m=models[foe.id];
  for(const k of grab){(m.cargo.children[foe.hold.indexOf(k)]||m.cargo).getWorldPosition(from);drop(foe,k);stow(foe);await aboard(b,k,from,m.rotation.y);await wait(grab.length>2?60:grab.length>1?120:320)}
  if(foe.hold.length){foe.hold=[];stow(foe);splash(m.position,.350,{by:m});play('drop')}
  moor(foe);const a=m.position.clone(),q=pose(foe),r0=m.rotation.y;let d=(q.r-r0)%(2*PI);if(d<0)d+=2*PI;play('back');splash(a,.700,{by:m});let shed=0;await tween(900,t=>{const e=ease(t),u=Math.sin(t*PI),k=.120*Math.sin(Math.min(1,t*5)*PI);m.position.set(a.x+(q.x-a.x)*e,a.y+(q.y-a.y)*e+u*2.600,a.z+(q.z-a.z)*e);m.rotation.set(0,r0+(d+2*PI)*e,u*.250);m.scale.set(BS*(1-k*.500),BS*(1+k),BS*(1-k*.500));/* it streams water as it goes */if(t-shed>.050&&t<.700){shed=t;drip(m.position)}});put(foe,q);berthed(foe,.550);play('bell');await restock(foe);await wait(220)}
/* a battleship fires on the first ship it passes at sea that is not its own: it loses its cargo, and goes back to port to load afresh */
async function broadside(b,foe){const m=models[b.id],f=models[foe.id],p=f.position.clone(),r=f.rotation.y;shout(who(foe.p)==='You'?'Fired on!':`Fire on ${who(foe.p)}!`);await volley(m,f,p,r);foe.hold=[];stow(foe);chips();await sendHome(foe);shout('')}
async function earn(b,n,at,rung){G.cash[b.p]+=n;await wait(150);const coins=rung?1:clamp(Math.ceil(n/4),1,4);if(!rung)play('cash',coins);if(at)pop(at,'+$'+n);chips();await wait(240+coins*110);return G.cash[b.p]>=GOAL}
/* chance cards: what happens when the pirates catch a laden ship in their waters */
let answer=null;
function card(title,text,buttons=[],art){$('#card').innerHTML=`<div data-paper="chart">${art||''}<h2 aria-label="${title}"></h2><p>${text}</p>${buttons.length?`<div class="row${buttons.length>3?' quad':buttons.length>2?' tri':''}">${buttons.map((t,i)=>`<button data-a="${i}" data-paper="${i?'plain':'red'}">${t}</button>`).join('')}</div>`:''}</div>`;$('#card h2').append(roomily(()=>heading(title,24)));$('#card').hidden=false;document.querySelectorAll('#card [data-paper]').forEach(dress);$('#card button')?.focus({preventScroll:true});return new Promise(r=>answer=r)}
const putAway=()=>{$('#card').hidden=true;answer=null};
/* people press a button; a bot's card is shown long enough to read */
const deal=async(title,text,buttons,bot,art,ask,as=a=>a)=>{let i=bot;const c=card(title,text,mine()?buttons:[],art);
  /* with friends: a choice waits for the referee's word, and a card that only tells you something puts itself away */
  if(net){if(ask){if(mine())c.then(a=>net.ask({t:'answer',a:as(a)}));i=(await Promise.all([net.next(ask),wait(mine()?1:1700)]))[0].a}else await(mine()?Promise.race([c,wait(7000)]):wait(2300));putAway();return i}
  if(mine())i=as(await c);else await wait(2300);putAway();return i};
async function raid(b){const corsair=raider(b.at),ev=net&&await net.next('raid'),k=finest(b),goods=WORD[k],me=mine(),name=who(b.p),ship=V(0,0,0);play('raid');shout('Pirates!');await wait(1000);
  models[b.id].cargo.getWorldPosition(ship);const lose=async()=>{drop(b,k);stow(b);play('robbed');await hop(k,ship,V(corsair.position.x,.700,corsair.position.z))},luck=ev?ev.bid==null?0:1:CREWS>1?0:Math.random();let won=false;
  if(luck<.330){await deal('Boarded',me?`The pirates take your ${goods}.`:`The pirates take ${name}’s ${goods}.`,['Hand it over'],0,scenic('boarded',b,k));await lose()}
  else{const bid=ev?ev.bid:LOWBID(k),sell=await deal('An offer',me?`They offer half the market price: $${bid} for your ${goods}. Refuse, and they may just take it.`:`They offer ${name} half price, $${bid}, for its ${goods}.`,[`Sell for $${bid}`,'Refuse'],bid>=PRICE[k]||Math.random()<.300?0:1,scenic('offer',b,k),'offer');
    if(sell===0){const to=V(corsair.position.x,.700,corsair.position.z);drop(b,k);G.sold[b.p].push([k,bid]);stow(b);await hop(k,ship,to);won=await earn(b,bid,ship)}
    else if(net?(await net.next('mood')).take:Math.random()<.340){await deal('Boarded',me?`They take your ${goods} anyway.`:`They take ${name}’s ${goods} anyway.`,['Hand it over'],0,scenic('robbed',b,k));await lose()}
    else await deal('They let it go',me?`You keep your ${goods}.`:`${name} keeps its ${goods}.`,['Sail on'],0,scenic('spared',b,k))}
  if(me)tell(whose(b.p),'',b.p);return won}
function pop(v,t,kind='',dx=0){const q=seen(v),d=document.createElement('div');d.className='pop'+kind;d.append(roomily(()=>fit(rimmed(t,kind?20:25,'#ffc928',INK))));d.style.left=(kind?clamp(q.x+dx,48,innerWidth-48):q.x)+'px';d.style.top=q.y+'px';document.body.append(d);setTimeout(()=>d.remove(),kind?1900:1500)}
async function sail(o){phase='busy';if(G.learnt&&mine())noted(o);if(mine())tell(whose(G.turn),'',G.turn);clearGhosts();const b=o.b;let hops=0;clearTrail();chart([o],b.p);if(b.tank&&b.port!=null&&PORTS[b.port].kind==='yard')play('foghorn');else noise(b,0,b.p);if(!mine())await wait(260);picked=null;await descend(b);if(b.port==null)noise(b,2,0);
  if(b.port!=null){await letOut(b);b.port=null;b.prev=-1;await glide(b,{...pose(b),r:bearing(o.path[0],b.at)},mine()?1350:1100)}
  /* it only stops on the way if the pirates have it */
  const foe=rival(o),prize=quarry(o);let from=0;while(from<o.path.length){let to=from;if(b.hold.length&&!tough(b)){while(to<o.path.length-1&&!lairs().includes(o.path[to]))to++}else to=o.path.length-1;const leg=o.path.slice(from,to+1),done=to===o.path.length-1;
    await run(b,leg,{ms:(mine()?400:340)*gait(b).pace,pounce:done&&foe?models[foe.id]:null,port:done&&o.port!=null,on:i=>{b.prev=b.at;b.at=leg[i];(b.log??=[]).push(b.at);flat(haloG,lights,STEP[b.at],.036).scale.setScalar(.880);play('pop',hops);if(i<leg.length-1)noise(b,2,hops);const [map,w,h]=digit(++hops);count.material.map=map;count.material.needsUpdate=true;count.w=w;count.h=h;count.visible=true}});
    if(done&&foe)await crunch(b,foe);if(b.hold.length&&!tough(b)&&lairs().includes(b.at)){count.visible=false;if(await raid(b)){clearTrail();return win(b.p)}}from=to+1}
  if(o.port==null&&!foe)await wait(200);count.visible=false;
  if(o.port!=null){b.port=o.port;b.slot=o.slot;b.last=o.port;b.prev=-1;b.log=[];hail(b);await glide(b,pose(b),mine()?1450:1200);play('bell');await shutIn(b);clearTrail();if(prize)await broadside(b,prize);if(await trade(b))return win(b.p)}
  else{if(prize)await broadside(b,prize);if(foe)await ram(b,foe)}
  if(b.port==null&&!b.deep&&watched(b.at))await nick(b);
  clearTrail();
  const mark=b.port==null&&MARK.get(b.at);
  if(mark==='c'){await wait(200);if(await fortune(b))return win(b.p)}else if(mark==='m'){await wait(200);await monsoon()}
  if(mark==='s')return steer();
  await pass()}
/* open water only: slide a point off any dock it would cover */
/* everywhere storm i could stop if it moves along one line only: clear of the docks and of the other storms */
const APART=6,eyeAt=i=>i?G.more[i-1]:G.tri;/* the moves settled so far, while the rest are still being chosen */let plan=[];
const legal=(x,z)=>PORTS.every(P=>Math.hypot(x-P.x-P.ox*1.150,z-P.z-P.oz*1.150)>=(P.n>3?3.900:2.950))&&(!HILL||Math.hypot(x-HILL.x,z-HILL.z)>=HILL.r+1.900),/* the water a storm sweeps over: from where it is to where it has been told to go, if it has. No two of them ever come within six steps of one another */
  sweep=k=>{const [a,c]=eyeAt(k),p=plan.find(q=>q[0]===k)||[k,a,c];return[Math.min(a,p[1]),Math.max(a,p[1]),Math.min(c,p[2]),Math.max(c,p[2])]},clear=([l,r,t,b],a,c,x,z)=>Math.hypot(Math.max(0,l-Math.max(a,x),Math.min(a,x)-r),Math.max(0,t-Math.max(c,z),Math.min(c,z)-b)),
  tracks=(i=0,least=2)=>{const [a,c]=eyeAt(i),rest=storms().map((_,k)=>k).filter(k=>k!==i).map(sweep);let out=[];for(const room of [APART,5,4.200]){const ok=(x,z)=>legal(x,z)&&rest.every(q=>clear(q,a,c,x,z)>=room);
    for(let x=-7.200;x<=7.201;x+=.200)if(Math.abs(x-a)>=least&&ok(x,c))out.push([x,c]);for(let z=TOP+.600;z<=END;z+=.200)if(Math.abs(z-c)>=least&&ok(a,z))out.push([a,z]);if(out.length||!rest.length)break}return out};
/* a player only points: across or up and down. The storm goes vaguely that way, up to FAN (60 degrees) off the line, and as far as it likes. For each of the four ways, all the places it might end up */
const cones=(i=0)=>{const [a,c]=eyeAt(i),near=storms().map((_,k)=>k).filter(k=>k!==i).map(sweep),out=[[],[],[],[]];for(let p=0;p<37;p++)for(let q=0;TOP+.600+q*.400<=END;q++){const x=-7.200+p*.400,z=TOP+.600+q*.400,u=x-a,v=z-c,l=Math.hypot(u,v);if(l<1.600||!legal(x,z))continue;const room=Math.min(99,...near.map(n=>clear(n,a,c,x,z)));HEADINGS.forEach((w,k)=>{if((u*w[0]+v*w[1])/l>Math.cos(FAN))out[k].push([x,z,l,room])})}
  return out.map(all=>{for(const room of [APART,5,4.200]){const ok=all.filter(q=>q[3]>=room),far=ok.filter(q=>q[2]>=3);if(ok.length)return far.length?far:ok}return[]})},
  hurl=(i,k)=>{const sure=G.learnt&&mine()&&struck(i,k);if(sure)return sure;const all=cones(i)[k]||[];if(!all.length)return[...eyeAt(i)];const d=3.500+Math.random()*6.500,by=q=>Math.abs(q[2]-d),near=all.filter(q=>by(q)<1),q=near.length?near[rnd(near.length)]:all.reduce((m,q)=>by(q)<by(m)?q:m);return[q[0],q[1]]};
const lit=(b,x,z)=>!b.gone&&!b.deep&&b.port==null&&Math.hypot(STEP[b.at].x-x,STEP[b.at].z-z)<CATCH;
/* move one storm or several, then see which ships they came down on */
async function fly(list,sent){phase='busy';aimers=null;setTimeout(unpin,600/speed);sky=true;chips();tell(list.length>1?'The storms move':'The storm moves');const many=list.length>1,from=list.map(([i])=>[EYE[i].position.x,EYE[i].position.z]),d=Math.max(...list.map(([,x,z],k)=>Math.hypot(x-from[k][0],z-from[k][1]))),hold=many?1100:sent?1300:1900+Math.random()*400,heat=v=>list.forEach(([i])=>EYE[i].userData.want=v);
  const trips=list.map(([i,x,z],k)=>{const [a,c]=from[k],l=Math.hypot(x-a,z-c)||1;return{i,a,c,x,z,l,u:(x-a)/l,v:(z-c)/l,back:Math.min(1.100,.350+l*.100),bow:(Math.random()<.5?-1:1)*Math.min(.900,l*.090)}}),place=(q,s,o,y=0)=>EYE[q.i].position.set(q.a+q.u*s-q.v*o,y,q.c+q.v*s+q.u*o);
  /* it gathers itself: draws slowly back, tight and spinning, away from where it means to go */
  mood.act='charge';mood.on=list.map(([i])=>i);mood.next=clock+hold/1000*.350;play('dread',hold/1000);await tween(hold,t=>{const e=t*t*(3-2*t);mood.want=.200+3.200*t*t;mood.stare=ease(Math.min(1,t*2));heat(ease(Math.max(0,(t-.120)/.880)));swell.value=1-.220*e;for(const q of trips)place(q,-q.back*e,0)});
  /* then one violent swoosh from there to here, a little past the mark, and back onto it */
  const ms=clamp(620+d*52,760,1350);mood.act='go';mood.want=4.200;mood.next=clock+.250;for(const [i] of list)strike(EYE[i],1.300);play('cloud',ms/1000);if(awake&&sea&&sound&&speed<4)thunder(.020);let wake=0;
  await tween(ms,t=>{const e=t<.420?.420*(t/.420)**2.200:1-.580*((1-t)/.580)**2.400,over=.420*Math.sin(PI*clamp((t-.620)/.380,0,1))**2;swell.value=.780+.500*Math.sin(PI*Math.min(1,t*1.100))**.800+.340*t;mood.stare=1-t;if(!CALM&&t>.220+wake*.220&&wake<3){wake++;for(const q of trips)splash(EYE[q.i].position,.900,{n:0,from:1.900})}for(const q of trips)place(q,-q.back+(q.l+q.back)*e+over*Math.min(1,q.l/4),q.bow*Math.sin(PI*e),.120*Math.sin(t*PI))});
  list.forEach(([i,x,z])=>{EYE[i].position.set(x,0,z);splash({x,z},1.300,{from:2.100});if(i)G.more[i-1]=[x,z];else G.tri=[x,z]});calmed();mood.next=clock+.500+Math.random()*.700;play('crash');const big=swell.value;
  await tween(many?450:650,t=>swell.value=1+(big-1)*(1-t)**2*Math.cos(t*7));await snatch(list);sky=false}
/* the storm opens its eye on a whirlpool, and the ships it came down on are dragged round and down it: they heel over, shed their cargo, go down by the bow, and the cloud slams shut over them.
   The way round is the way the cloud turns. from: what is taken, how far from the middle and at what angle, and which storm has it */
const SUCK=3000;async function engulf(from){const eyes=[...new Set(from.map(f=>f.i))],one=eyes.length===1&&!CALM,{x:cx,z:cz}=from[0],lean=new T3.Euler(),soft=(t,a,b)=>{const u=clamp((t-a)/(b-a),0,1);return u*u*(3-2*u)},open=v=>{for(const i of eyes)EYE[i].userData.gape.value=v};
  /* the ships go under one after another, those nearest first */
  from.sort((p,q)=>p.r-q.r).forEach((f,n)=>{f.end=.930-(from.length-1-n)*Math.min(.090,.220/from.length);f.off=turnTo2(PI/2-f.a,f.q.r);f.r=Math.max(f.r,.350);f.shed=(f.b?.hold||[]).map((k,j,all)=>({k,at:.260+.300*(j+.500)/all.length}))});
  play('caught',SUCK/1000);mood.act='go';mood.on=eyes;mood.want=3.600;mood.next=clock+.350;for(const i of eyes)EYE[i].userData.want=.850;let spat=0;
  await tween(SUCK,t=>{open(soft(t,0,.130)*(1-soft(t,.950,1)));swell.value=1.180-.080*soft(t,0,.200)+.030*Math.sin(t*40);if(one)closeUp(cx,cz,.600*soft(t,.020,.300));
    if(!CALM){const k=.035*soft(t,.300,.900);scene.position.set(k*Math.sin(t*170),0,k*Math.cos(t*143))}
    for(const f of from){const u=clamp(t/f.end,0,1),e=soft(u,.060,.800)**1.600,r=f.r*(1-e*.930),/* round ever faster, three times in all */n=f.a-6*PI*(.250*u+.750*u*u)*soft(u,0,.150),dive=soft(u,.760,1),grip=soft(u,0,.160);
      f.m.position.set(f.x+r*Math.cos(n),.300*Math.sin(PI*clamp((u-.600)/.300,0,1))+.100*Math.sin(u*31)*(1-dive)-2.900*dive*dive,f.z+r*Math.sin(n));
      lean.set(-.480*grip*(1-dive)*soft(u,.050,.450)-.160*grip*Math.sin(u*26)*(1-dive),PI/2-n+f.off*(1-grip)-.300*grip,-1.250*soft(u,.660,.900)+.120*Math.sin(u*34)*(1-dive),'YZX');f.m.quaternion.setFromEuler(lean);f.m.scale.setScalar(f.k*(1+.140*grip*(1-dive)));
      while(f.shed.length&&u>=f.shed[0].at){const {k}=f.shed.shift(),p=f.m.position,o=n-1.500,w=1.750;if(f.b)lade(f.m.cargo,f.shed.map(s=>s.k));const to=V(f.x+w*Math.cos(o),0,f.z+w*Math.sin(o));hop(k,V(p.x,.500,p.z),to,{y1:4,ms:520}).then(()=>splash(to,.220))}
      if(!f.down&&u>.860){f.down=1;splash(f,.700,{by:f.m,from:.300});play('gulp')}if(u>=1)f.m.visible=false}
    if(t-spat>.050&&t<.900){spat=t;if(!CALM)for(const i of eyes)drops(EYE[i].position.x,EYE[i].position.z,3,.500,1.900)}});
  /* shut: a clap of thunder, a burst of water, and the view draws back */
  open(0);calmed();mood.next=clock+.900;for(const i of eyes){strike(EYE[i],1.400);splash(EYE[i].position,1.300,{from:.600})}play('crash');
  await tween(620,t=>{const k=(1-t)**2;swell.value=1+.260*k*Math.cos(t*9);if(one)closeUp(cx,cz,.600*(1-soft(t,.150,1)));if(!CALM)scene.position.set(.110*k*Math.sin(t*46),0,.110*k*Math.cos(t*39))});scene.position.set(0,0,0);closeUp(0,0,0)}
async function snatch(list){const under=q=>list.find(([,x,z])=>Math.hypot(STEP[q.at].x-x,STEP[q.at].z-z)<CATCH),eye=b=>list.find(([,x,z])=>lit(b,x,z)),under1=G.boats.filter(eye),/* an anchor holds one ship, once */held=under1.filter(b=>G.anchor[b.p]&&!(G.anchor[b.p]=0)),got=under1.filter(b=>!held.includes(b)),law=G.cops.filter(c=>!c.gone&&under(c)),any=got.length+law.length>0;if(!any&&!held.length)play('miss');await tween(260,t=>swell.value=1+.180*t);
  if(any){const take1=(m,q,[i,x,z],k,b)=>({m,i,x,z,k,b,q,r:Math.hypot(q.x-x,q.z-z),a:Math.atan2(q.z-z,q.x-x)});await engulf([...got.map(b=>take1(models[b.id],pose(b),eye(b),BS,b)),...law.map(c=>{const m=COPS[G.cops.indexOf(c)];m.userData.held=1;return take1(m,STEP[c.at],under(c),1.300)})])}
  else await tween(240,t=>swell.value=1.180-.180*t);
  for(const c of law){c.at=-9;c.gone=AWOL;c.fresh=true;c.to=[];const u=COPS[G.cops.indexOf(c)];u.visible=false;u.userData.held=u.userData.set=0}
  if(got.length){for(const b of got){G.lost[b.p]++;G.swept[b.p]++;b.at=-9;b.gone=LOST;b.fresh=true;b.log=[];b.hold=[];stow(b);models[b.id].visible=false}chips()}if(held.length)await holdFast(held);if(any)await wait(300)}
/* the storm tears at a ship, but its anchor holds: it stays where it is, cargo and all */
async function holdFast(held){chips();play('anchor');shout(who(held[0].p)==='You'?'Your Steel Anchor holds!':`${who(held[0].p)}’s Steel Anchor holds!`);const eyes=EYE.filter(e=>held.some(b=>lit(b,e.position.x,e.position.z)));await tween(1500,t=>{for(const e of eyes)e.userData.gape.value=Math.min(1,Math.sin(t*PI)*2.200);held.forEach(b=>{const q=pose(b),m=models[b.id],k=(1-t)*Math.sin(t*PI*14);m.position.set(q.x+.090*k,q.y,q.z);m.rotation.set(.180*k,q.r+.220*(1-t)*Math.sin(t*PI*9),.260*k)})});for(const e of eyes)e.userData.gape.value=0;for(const b of held){put(b,pose(b));splash(pose(b))}shout('')}
/* at the end of its owner's go a lost ship is one go nearer; after the last the storm spits it out, empty, onto the nearest clear step to wherever the storm is now */
const ashore=taken=>{const [x,z]=G.tri;return STEP.map((q,i)=>[Math.hypot(q.x-x,q.z-z),i]).filter(([,i])=>!PORTAT.has(i)&&!shut(i)&&!taken(i)).sort((p,q)=>(p[0]<2.900)-(q[0]<2.900)||p[0]-q[0])[0][1]};/* clear of the ragged edge, so the ship can be seen */
async function surface(){for(const b of fleet(G.turn))if(b.gone&&!b.fresh&&!--b.gone){delete b.gone;if(b.sunk){await refloat(b);continue}const [x,z]=G.tri;
    b.at=ashore(i=>G.boats.some(o=>o!==b&&o.port==null&&o.at===i));b.prev=-1;b.log=[b.at];const q=pose(b),m=models[b.id];put(b,q);stow(b);m.scale.setScalar(.01);play('spat');await tween(240,t=>swell.value=1+.200*t);
    await tween(820,t=>{const e=1-(1-t)**2;swell.value=1.200-.200*t;m.position.set(x+(q.x-x)*e,q.y+Math.sin(t*PI)*2.400,z+(q.z-z)*e);m.rotation.set(0,q.r+(1-e)*11,Math.sin(t*PI)*.500);m.scale.setScalar(Math.max(.01,BS*Math.min(1,t*2.200)))});put(b,q);splash(q,.550,{by:m});kick(m,-2,2.500,0);play('pop',0);await wait(320);clearTrail()}}
async function win(p){if(net){const e=await net.next('over');net.adopt(e.G);p=G.over;net.phase='over'}G.over=p;save();/* what was open before: a first win counts as a star at once */const opened1=()=>TREE.filter(t=>starSum()>=t.stars).map(t=>KIT[t.k]),knew=opened1();const news=!together()&&p>=0&&G.seats[p]==='you'&&!wins().includes(CHART.id);if(news)write('bermuda-won',[...wins(),CHART.id]);const got=together()||p<0||G.seats[p]!=='you'||LESSON?0:earned(p);if(got)award(CHART.id,got);const opens=opened1().slice(knew.length);phase='over';chips();tell('');finale(p,{fresh:1,got,opens,news:news&&!ALL&&!LESSON&&MAPS.indexOf(CHART)<LEGS-1})}
