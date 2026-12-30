/* ---------- touch ---------- */
const ray=new T3.Raycaster(),ground=new T3.Plane(V(0,1,0),-.2);
const spot=e=>{const r=canvas.getBoundingClientRect();ray.setFromCamera({x:(e.clientX-r.left)/r.width*2-1,y:1-(e.clientY-r.top)/r.height*2},cam);return ray.ray.intersectPlane(ground,V(0,0,0))};
/* tap an arrow, or press and drag: the way it would go lights up, and it goes when the finger lifts */
const point=e=>{if(phase!=='aim'||!mine()||finger&&finger.id!==e.pointerId)return;const p=spot(e);if(!p)return;const was=finger&&finger.go,go=wayTo(p);finger={id:e.pointerId,go};if(go&&go!==was)play('flick')};
canvas.addEventListener('pointerdown',e=>{point(e);if(finger)try{canvas.setPointerCapture(e.pointerId)}catch(x){}});canvas.addEventListener('pointermove',e=>{if(finger||e.buttons)point(e)});canvas.addEventListener('pointercancel',()=>finger=null);
canvas.addEventListener('pointerup',e=>{const f=finger;if(!f||f.id!==e.pointerId)return;finger=null;if(f.go)send(f.go)});
canvas.addEventListener('click',e=>{if(phase!=='pick'&&phase!=='roll')return;const p=spot(e);if(!p)return;if(phase==='roll'){const d=dice[0].position,u=p.x-d.x,v=p.z-d.z;if(yaw?Math.abs(u+.500)<2&&Math.abs(v)<1.900:Math.abs(u)<1.900&&Math.abs(v+.500)<2)toss();return}
  /* a ship: pick it up. With one up: the end of its lit way sends it, another ship swaps, and anywhere else puts it back */
  const far=q=>Math.hypot(q.x-p.x,q.z-p.z),mineToo=afloat(G.turn).filter(b=>b!==picked&&OPTS.some(o=>o.b===b)).map(b=>[far(pose(b))+(picked?.250:0),()=>pickShip(b)]);
  const list=picked?[...mineToo,...OPTS.filter(o=>o.b===picked).map(o=>[Math.min(far(ends(o)),far(STEP[o.path[o.path.length-1]])),()=>sendOff(o)]),(q=>[far({x:q.x-Math.sin(yaw)*1.040,z:q.z-Math.cos(yaw)*1.040}),()=>offerShips()])(pose(picked))]:mineToo,hit=list.sort((a,b)=>a[0]-b[0])[0];
  if(hit&&hit[0]<1.500)return hit[1]();if(!picked)return;
  /* on the way but short of the end: the marker hops to show where to tap */
  if(course.some(m=>Math.hypot(m.position.x-p.x,m.position.z-p.z)<.900)){nudged=clock;play('tap')}else offerShips()});
document.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;const d=t.dataset;
  if(net&&(d.seat!==undefined||['play','new','retry','menu','mates','share'].includes(t.id)))net.press(t.id,d.seat);
  else if(d.seat!==undefined){G.seats[d.seat]=ORDER[(ORDER.indexOf(G.seats[d.seat])+1)%3];seats();$('#who'+d.seat).focus({preventScroll:true});play('seat',ORDER.indexOf(G.seats[d.seat]))}
  else if(d.roll&&phase==='roll')toss();else if(d.a!==undefined&&answer)answer(+d.a);else if(d.s!==undefined&&phase==='pick')pickShip(G.boats[d.s]);else if(d.o!==undefined&&phase==='pick')sendOff(OPTS[d.o]);else if(d.back&&phase==='pick')offerShips();else if(d.w!==undefined)send(ways[d.w]);
  else if(t.id==='play')chartRoom();else if(d.map!==undefined)choose1(+d.map);else if(t.id==='shut')$('#charts').close();else if(t.id==='cont')resume();else if(t.id==='q'||t.id==='how'){dials();turnTo(0);$('#help').showModal();play('tap')}
  else if(d.tin!==undefined)palette(+d.tin);else if(d.pot!==undefined)repaint(+d.pot);else if(t.id==='bones')bones();else if(t.id==='grade'){if(net){if(net.boss())net.tell({t:'level',l:(net.level+1)%3})}else{grade=(grade+1)%3;G.level=LESSON?0:grade;write('bermuda-level',grade);seats()}play('seat',2-(net?net.level:grade))}else if(d.die!==undefined)pickDie(+d.die);else if(t.id==='dry')$('#paints').close();
  else if(t.id==='ok'){if(pageAt<GUIDE.length-1)turnTo(pageAt+1);else $('#help').close();play('tap')}else if(t.id==='snd'){mute(sound);dials();play('banana')}else if(t.id==='mus'){hush(music);dials();play('tap')}
  else if(t.id==='new'){$('#help').close();lobby()}
  else if(t.id==='retry'){if(phase==='over'){play('tap');start()}}else if(t.id==='menu'){play('tap');lobby()}else if(t.id==='mates'){$('#said').textContent='';titled($('#friends h2'),'Play with friends',20);$('#friends').showModal();play('tap')}else if(t.id==='back')$('#friends').close();else if(t.id==='host'){$('#friends').close();chartRoom(1)}});
/* choosing paint: every colour on a real ship. One that another player has is swapped with them, but a friend's own choice is theirs */
/* one of a set to pick from: the chosen one is ringed in red ink */
const choice=(g,w,h,seed,on)=>{lie(g,strip(w,h,'plain',seed),0,0);if(on){g.fillStyle=RUST;for(const q of [3,4,5]){g.fillRect(q,q,w-2*q,1);g.fillRect(q,h-1-q,w-2*q,1);g.fillRect(q,q,1,h-2*q);g.fillRect(w-1-q,q,1,h-2*q)}}};
let brushFor=0;function palette(p){brushFor=p;titled($('#paints h2'),'Pick a colour',22);roomily(()=>$('#pots').replaceChildren(...PAINTS.map(([name,tint],k)=>{const b=document.createElement('button'),c=sheet(61,46),g=c.getContext('2d'),on=HUE[p]===k,at=HUE.indexOf(k),pic=portrait(tint,p);choice(g,59,43,71+k*3,on);g.drawImage(pic,-1,2);b.dataset.pot=k;b.setAttribute('aria-label',name+(on?', chosen':''));b.disabled=!!net&&at>=0&&at!==p&&net.who[at]==='human';b.append(fit(c));return b})));if(!$('#paints').open)$('#paints').showModal();play('tap')}
/* a likeness of each die, taken with the same materials as the real one */
function dieShot(k,W=34,H=W){const key='die'+k+W;if(shots.has(key))return shots.get(key);carve(k);const v=buoy.v.value,f=thru.value;buoy.v.value=0;thru.value=1;const c=shoot(key,()=>{const o=new T3.Group(),b=new T3.Group();b.add(new T3.Mesh(dieG,new T3.MeshBasicMaterial({color:0xa9dde2,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1})),...dice[0].children.slice(2).map(m=>{const q=new T3.Mesh(m.geometry,m.material);q.renderOrder=m.renderOrder;return q}));o.add(b);return o},W,H,3.050,{turn:.620,up:.620,y:0});buoy.v.value=v;thru.value=f;carve(DIE);return c}
diePic=w=>dieShot(DIE,w);
function bones(){titled($('#paints h2'),'Pick your dice',22);roomily(()=>$('#pots').replaceChildren(...DICE.map(([name],k)=>{const b=document.createElement('button'),c=fine(61,50),g=c.getContext('2d'),on=k===DIE;choice(g,59,47,71+k*3,on);g.drawImage(dieShot(k),12,6);b.dataset.die=k;b.setAttribute('aria-label',name+(on?', chosen':''));b.append(fit(c));return b})));if(!$('#paints').open)$('#paints').showModal();play('tap')}
function pickDie(k){DIE=k;cast();write('bermuda-dice',k);$('#paints').close();play('knock',9);seats()}
function repaint(k){const p=brushFor,h=[...HUE],q=h.indexOf(k);$('#paints').close();play('seat',1);if(net)return net.tell({t:'paint',p,c:k});if(q>=0)h[q]=h[p];h[p]=k;dye(h);write('bermuda-paints',h);seats()}
const toss=()=>net?net.ask({t:'roll'}):go(roll);
/* anything thrown through the air: remembered, so that it can be cleared away if the game is left half way through */
const loose=new Set(),launch=o=>{scene.add(o);loose.add(o);return o},land1=o=>{scene.remove(o);loose.delete(o)};
function halt(){endWin();[...loose].forEach(land1);scene.position.set(0,0,0);if(fire)fire.wild=0;dusk.value=0;bolt.value=0;token++;tweens=[];rolling=null;if(net)net.want=null;nod.visible=guides.visible=false;clearGhosts();picked=null;air.clear();calmed();swell.value=1;aimers=null;aiming=0;plan=[];unpin();bound=0;putAway();clearTrail();document.querySelectorAll('.pop,.slip').forEach(d=>d.remove())}
/* behind the start screen there is only open sea: rank upon rank of painted waves, the map kept back until the game begins */
function showcase(){models.forEach(m=>scene.remove(m));models=[];$('#cover').hidden=false;$('#top').hidden=$('#turn').hidden=$('#pay').hidden=true;frame();drawCover()}
function lobby(){halt();const s=LESSON&&!net&&read('bermuda-crew')||G.seats;G=fresh();G.seats=s;phase='cover';showcase()}
/* older saves lack some of what the game now keeps */
function mend(s){G=s;G.first??=G.turn;G.boats.forEach(b=>{b.hold??=b.cargo?[b.cargo.k]:[];delete b.cargo});if(!Array.isArray(G.pirate))G.pirate=[G.pirate||0];G.pirate=G.pirate.map(k=>k%LOOP.length);if(!STORMS){G.wet=0;G.more=[];G.tri=[99,99]}G.aim??=[];G.cops??=[];G.sharks??=fresh().sharks;delete G.shark;{const f=fresh();for(const k of ['round','sold','lost','swept','boom','anchor'])G[k]??=f[k];G.level??=1}G.stock??=PORTS.map(P=>P.stock);G.wet||=0;G.hold??=[0,0,0];G.more||=[]}
function resume(){const s=going();if(!s)return;const on=s.map||'bermuda';if(on!==CHART.id){try{localStorage.setItem('bermuda-map',on)}catch(e){}return leap2('on')}halt();if(!s.boats.every(b=>b.gone||STEP[b.at]&&(b.port==null||PORTS[b.port]&&b.slot<PORTS[b.port].n))){save();return start()}mend(s);play('open');enter()}
