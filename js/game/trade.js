/* money: small green dollar signs that pop out of the store, drift up, sway and turn, and are gone */
const BUCKS=(()=>{const c=sheet(11,13),g=c.getContext('2d'),on=(x,y)=>DOLLAR[y]?.[x]==='k';for(let y=0;y<13;y++)for(let x=0;x<11;x++){const i=x-2,j=y-2;let near=false;for(let v=-1;v<=1;v++)for(let u=-1;u<=1;u++)if(on(i+u,j+v))near=true;if(on(i,j)||near){g.fillStyle=on(i,j)?!on(i-1,j)||!on(i,j-1)?'#c8ff8a':'#5fd04a':'#0e3b1c';g.fillRect(x,y,1,1)}}const t=new T3.CanvasTexture(c);t.magFilter=t.minFilter=T3.NearestFilter;t.generateMipmaps=false;return new T3.SpriteMaterial({map:t,alphaTest:.5,depthTest:false})})();
function bucks(p,n){for(let i=0;i<n;i++){const q=new T3.Sprite(BUCKS),a=(i-(n-1)/2)*.520+(Math.random()-.5)*.300,rise=1.050+Math.random()*.500,late=i*95,ms=1500+Math.random()*350,sway=Math.random()*6,big=.420+Math.random()*.100;q.renderOrder=9;q.visible=false;launch(q);
    tween(late+ms,t=>{const u=(t*(late+ms)-late)/ms;if(u<=0)return;q.visible=true;const up=1-(1-u)**1.900,grow=u<.160?1.250*ease(u/.160):u<.280?1.250-.250*ease((u-.160)/.120):1,fade=u>.680?1-ease((u-.680)/.320):1,turn=.350+.650*Math.abs(Math.cos(u*5.500+sway*.300));q.position.copy(p).addScaledVector(EYEY,.300+rise*up).add(speck.position.set(Math.cos(yaw)*(a*up+.100*Math.sin(u*7+sway)),0,-Math.sin(yaw)*(a*up+.100*Math.sin(u*7+sway))));q.scale.set(big*.850*turn*grow*fade,big*grow*fade,1)}).then(()=>land1(q))}}
/* the market's forklift: a tiny yellow truck with a driver in a hard hat. It faces along x, and its forks ride up and down the mast by themselves */
const truck=()=>{const o=new T3.Group(),ends=mould('truck',()=>{const g=new T3.Group(),add=(q,x,y,z,rx=0,rz=0)=>{q.position.set(x,y,z);q.rotation.set(rx,0,rz);g.add(q)},box=(x,y,z,l,h,w,c,rim)=>add(rim?lined(new T3.BoxGeometry(l,h,w),lam(c),1+.050/l,1+.050/h,1+.050/w):mesh(new T3.BoxGeometry(l,h,w),lam(c)),x,y,z);
    box(-.030,.125,0,.300,.110,.250,0xffb800,1);box(-.165,.170,0,.090,.150,.250,0x2b3a45,1);box(.030,.186,0,.130,.014,.190,0x5b3517);
    for(const x of [-.120,.080])for(const z of [-.130,.130])add(mesh(new T3.CylinderGeometry(.056,.056,.050,10),lam(0x18222c)),x,.056,z,PI/2);
    for(const z of [-.075,.075])box(.150,.230,z,.026,.400,.026,0x18222c);box(.150,.425,0,.030,.026,.176,0x18222c);
    box(-.050,.245,0,.080,.110,.120,0x2253b8);add(lined(new T3.SphereGeometry(.062,8,6),lam(0xfff3d2),1.250,1.250,1.250),-.045,.345,0);return g}),
  forks=mould('forks',()=>{const g=new T3.Group();for(const [x,y,z,l,h,w] of [[.180,.060,0,.024,.120,.210],[.310,.010,-.066,.260,.022,.044],[.310,.010,.066,.260,.022,.044]]){const q=mesh(new T3.BoxGeometry(l,h,w),lam(0xaebcc6));q.position.set(x,y,z);g.add(q)}return g});o.add(ends,forks);o.forks=forks;return o};
/* the market pays: the forklift comes out from under the awnings and along the pier beside the ship, turns to face her, lifts a piece off the deck and takes it in under the awnings, the pieces nearest the quay first. Each one rings the till and shows its price */
const TRUCK=1.150,REACH=.400*TRUCK,HOME=1.100,INDOORS=1.320,/* its top speed, the same on every trip however far it goes, and how long it takes to get there or to stop */PACE=2.100,PICKUP=.200,HOLDS=[[],[0],[1,0],[1,2,0],[3,1,2,0]];
/* drive a truck along a path q, which gives a place for every u from 0 to 1: measured out as it is really driven, bends and all, so that the wheels never turn faster than PACE. f gets u and how much of the way is behind it */
const drive=(q,f)=>{const N=40,run=[0];for(let i=1,a=q(0);i<=N;i++){const c=q(i/N);run.push(run[i-1]+Math.hypot(c[0]-a[0],c[1]-a[1]));a=c}const all=run[N],top=Math.min(PACE,all/PICKUP),T=all/top+PICKUP;
  return tween(T*1000,t=>{const s=t*T,d=clamp(s<PICKUP?top*s*s/(2*PICKUP):s>T-PICKUP?all-top*(T-s)**2/(2*PICKUP):top*(s-PICKUP/2),0,all);let i=1;while(i<N&&run[i]<d)i++;f((i-1+(d-run[i-1])/(run[i]-run[i-1]||1))/N,all?d/all:1)})};
/* from a to c, both between 0 and 1, slow at each end */
const soft=(x,a,c)=>{const t=clamp((x-a)/(c-a),0,1);return t*t*(3-2*t)};
/* the side of a ship in dock, 1 or -1, whose pier a truck should use: where the next berth is empty, if either is. Between equals, whichever is nearer to z */
const pierside=(b,z=99)=>{const P=PORTS[b.port],row=P.rows[b.slot],busy=s=>P.rows.includes(row+s)?G.boats.some(o=>o!==b&&!o.gone&&o.port===b.port&&P.rows[o.slot]===row+s)?1:0:2,off=s=>Math.abs((row+s/2)*GAP-z),d=busy(1)-busy(-1);return d?d<0?1:-1:off(1)<=off(-1)?1:-1};
/* its work done, a truck stands where it is and fades slowly away, while the game goes on. Trucks share their paint, so this one is given its own to fade */
const retire=car=>{const own=[];car.traverse(o=>{if(!o.isMesh)return;o.material=o.material.clone();o.material.transparent=true;own.push(o)});return tween(1800,t=>{const k=1-ease(t);for(const o of own){o.material.opacity=k;o.castShadow=k>.500}}).then(()=>{land1(car);own.forEach(o=>o.material.dispose())})};
async function haggle(b,all,at,fee){const m=models[b.id],P=PORTS[b.port],mid=P.rows[b.slot]*GAP,from=V(0,0,0),crates=m.cargo.children.slice(),order=HOLDS[all.length]||all.map((_,i)=>i).reverse();let sum=0;EYEY.set(0,1,0).applyQuaternion(cam.quaternion);
  /* the pier it uses, and the stall that serves it */
  const s=pierside(b),pier=mid+s*GAP/2,shop=P.stalls.reduce((a,z)=>Math.abs(z-pier-s*.350)<Math.abs(a-pier-s*.350)?z:a);
  /* everything here is in the port's own terms: x out along the pier, z across it, a the way the truck faces */
  const car=launch(truck()),park=(x,z,a)=>{const [X,Z]=P.spot(x,z);car.position.set(X,DECK,Z);car.rotation.y=P.turn+a},lane=x=>shop+(pier-shop)*soft(x,HOME,1.800),veer=x=>-Math.atan2(lane(x+.050)-lane(x-.050),.100),face=s*PI/2,forks=y=>car.forks.position.y=(y-DECK)/TRUCK;car.scale.setScalar(TRUCK);
  const along=(a,c,f)=>drive(u=>[a+(c-a)*u,lane(a+(c-a)*u)],(u,t)=>f(a+(c-a)*u,t));
  for(let j=0;j<order.length;j++){const k=all[order[j]],c=crates[order[j]]||m.cargo;c.getWorldPosition(from);const x=(from.x-P.x)*P.ox+(from.z-P.z)*P.oz,near=mid+s*REACH,low=from.y-.020*TRUCK,high=Math.max(.680,low+.140);
    play('forklift');await along(HOME,x,(u,t)=>{park(u,lane(u),veer(u)*(1-soft(t,.800,1)));forks(DECK+.040)});
    await tween(400,t=>{park(x,pier+(near-pier)*soft(t,.500,1),face*soft(t,0,.600));forks(DECK+.040+(low-DECK-.040)*soft(t,0,.500))});
    /* the forks take the weight: the piece leaves the deck and the ship comes up a little */
    const load=load2(k);load.rotation.y=PI-face+(sacks(k)?PI/2:0);load.position.set(REACH/TRUCK,.020,0);load.scale.setScalar(BS/TRUCK);if(c!==m.cargo)m.cargo.remove(c);car.forks.add(load);kick(m,.800,s*1.200,0);dust(from,k,5,.700);play(k);
    await tween(260,t=>forks(low+(high-low)*ease(t)));
    play('reverse');await tween(400,t=>park(x,near+(pier-near)*soft(t,0,.500),face+(s*PI-face)*soft(t,.350,1)));
    await along(x,INDOORS,(u,t)=>{park(u,lane(u),s*PI+veer(u)*soft(t,0,.200));forks(high+(DECK+.050-high)*soft(t,.250,.650));load.scale.setScalar((BS+(.700-BS)*t)/TRUCK)});
    car.forks.remove(load);sum+=fee(k);play('chaching',j);bucks(at,k==='oil'||k==='sugar'?4:k==='coffee'?3:2);price(P,fee(k),j);await wait(90)}
  /* the last piece in, it rolls back out on the pier and is done */
  along(HOME,2.050,(u,t)=>{park(u,lane(u),veer(u));forks(DECK+.040)}).then(()=>retire(car));m.laden=0;stow(b);await wait(320);return sum}
/* what one piece fetched, over the market: it springs up, jiggles and fades */
const price=(P,n,j)=>{const [x,z]=P.spot(-.300,0);pop(V(x,1.100,z),'+$'+n,' sold',j?j%2?18:-18:0)};
/* land the goods for money, then load what this port sells */
/* a crate through the air: a crouch, a spring, a lazy turn, and it comes down square with where it is going. y0, y1: which way it faces to begin with and in the end; grow: its size likewise */
async function hop(kind,a,c,{y0=0,y1=y0+2.400,grow=[1,1],ms=430}={}){const m=launch(load2(kind)),q=sacks(kind)?PI/2:0,far=Math.hypot(c.x-a.x,c.z-a.z),high=.850+.160*Math.min(3,far);await tween(ms,t=>{const lift=clamp((t-.140)/.860,0,1),e=lift*lift*(3-2*lift)*.350+lift*.650,down=t<.140?Math.sin(t/.140*PI):0,air=Math.sin(lift*PI),k=grow[0]+(grow[1]-grow[0])*e,s=.110*Math.sin(lift*PI*2.000+.6)*air;
  m.position.set(a.x+(c.x-a.x)*e,a.y+(c.y-a.y)*e+high*4*lift*(1-lift),a.z+(c.z-a.z)*e);m.rotation.set(.300*air*Math.sin(lift*4),y0+q+turnTo2(y0,y1)*ease(lift),.260*Math.sin(lift*PI*2)*air);m.scale.set(k*(1+.160*down-s*.500),k*(1-.260*down+s),k*(1+.160*down-s*.500))});land1(m)}
/* one more aboard: what is already on deck shuffles up, the new one drops into its own place, gives, and sits */
/* where the next piece will stand, and room made for it */
function berthOf(b){const m=models[b.id],n=b.hold.length,c=m.cargo,to=V(n?(n%2)*.600-.300:0,n>1?TALL[b.hold[n-2]]:0,0);c.updateWorldMatrix(true,false);c.localToWorld(to);if(n===1&&c.children[0]){const q=c.children[0];tween(300,t=>q.position.x=-.300*ease(t))}return to}
function settle(b,k,to){const c=models[b.id].cargo,n=b.hold.length;b.hold.push(k);stow(b);play(k);dust(to,k,10);const q=c.children[n];if(q)tween(380,t=>{const w=Math.exp(-t*4.500)*Math.cos(t*15);q.scale.set(1+.190*w,1-.300*w,1+.190*w)}).then(()=>q.scale.setScalar(1))}
async function aboard(b,k,from,y0=0){const to=berthOf(b);dust(from,k,6,.800);await hop(k,from,to,{y0,y1:models[b.id].rotation.y,grow:[1,BS]});settle(b,k,to)}
/* a port that supplies goods has a forklift too. It takes n pieces off the stack, one at a time: along the quay with each, out on the pier beside the ship, round to face her, and down on the deck. AISLE is how far out from the island it runs, between the goods and the bows */
const AISLE=1.420;
async function lading(b,n){const m=models[b.id],P=PORTS[b.port],k=P.kind,mid=P.rows[b.slot]*GAP,from=V(0,0,0),car=launch(truck()),turned=sacks(k)?PI/2:0;let x=AISLE,z=0,a=PI,s=0;
  const park=(X,Z,A)=>{x=X;z=Z;a=A;const [u,v]=P.spot(x,z);car.position.set(u,DECK,v);car.rotation.y=P.turn+a},forks=y=>car.forks.position.y=(y-DECK)/TRUCK,
    /* turn on the spot to face A, sliding to Z across the pier if need be, while f does whatever else */
    swing=(ms,A,Z,f)=>{const a0=a,z0=z,x0=x,d=turnTo2(a0,A);return tween(ms,t=>{park(x0,z0+(Z-z0)*(f?soft(t,.500,1):soft(t,0,.500)),a0+d*(f?soft(t,0,.600):soft(t,.350,1)));f?.(t)})},
    /* from z0 on the quay to x1 on the pier: straight along the lane, then round the corner */
    way=(z0,pier,x1)=>{const l=Math.abs(pier-z0),r=Math.min(.450,l),c=pier-Math.sign(pier-z0)*r,k=(l-r)/(l-r+r+x1-AISLE);return u=>{if(u<k)return[AISLE,z0+(c-z0)*u/k];const t=(u-k)/(1-k);return[AISLE+(x1-AISLE)*t*t,c+(pier-c)*(1-(1-t)**2)]}},
    /* driven either way along it, nose first */
    go=(q,f)=>{const a0=a;return drive(q,(u,t)=>{const [X,Z]=q(u),[x0,z0]=q(Math.max(0,u-.010)),[x1,z1]=q(Math.min(1,u+.010));park(X,Z,a0+turnTo2(a0,Math.atan2(z0-z1,x1-x0))*soft(t,0,.250));f?.(t)})};
  for(let j=0;j<n;j++){const i=--G.stock[b.port],crate=P.goods[Math.min(i,P.goods.length-1)];crate.getWorldPosition(from);const zc=crate.position.z,low=from.y-.020*TRUCK,to=berthOf(b),x1=(to.x-P.x)*P.ox+(to.z-P.z)*P.oz;s||=pierside(b,zc);const pier=mid+s*GAP/2,face=s*PI/2,sill=to.y-.020*TRUCK,high=Math.max(.680,sill+.120);
    /* up to the stack: the first time it springs up in front of it, after that it comes back along the pier for more */
    if(j){await go((q=>u=>q(1-u))(way(zc,pier,x)),t=>forks(high+(low-high)*soft(t,.300,1)));await swing(210,PI,zc)}
    else{park(AISLE,zc,PI);forks(low);play('forklift');await tween(240,t=>car.scale.setScalar(TRUCK*Math.max(.001,t<.700?1.150*ease(t/.700):1.150-.150*ease((t-.700)/.300))))}
    const load=load2(k),up=Math.max(low+.140,high);load.rotation.y=turned-PI;load.position.set(REACH/TRUCK,.020,0);load.scale.setScalar(1/TRUCK);car.forks.add(load);shelves();dust(from,k,6,.800);play(k);
    await tween(260,t=>forks(low+(up-low)*ease(t)));play('forklift');
    /* the piece is worked round on the forks as it goes, so that it comes down square with the ship */
    await go(way(zc,pier,x1),t=>{forks(up+(high-up)*t);load.rotation.y=turned-PI+turnTo2(-PI,PI-face)*soft(t,0,.600);load.scale.setScalar((1+(BS-1)*t)/TRUCK)});
    await swing(400,face,mid+s*REACH,t=>forks(high+(sill-high)*soft(t,.550,1)));
    car.forks.remove(load);settle(b,k,to);kick(m,0,-s*1.200,0);play('reverse');await swing(310,PI,pier)}
  /* and it is done */
  retire(car)}

async function trade(b){const P=PORTS[b.port],quay=V(0,0,0);P.pile.getWorldPosition(quay);
  if(P.pays&&b.hold.length){const all=b.hold,up=G.boom[b.p],fee=k=>PRICE[k]*(up===k?2:1);b.hold=[];if(all.includes(up)){G.boom[b.p]=null;shout('Double price for '+WORD[up]);chips()}G.sold[b.p].push(...all.map(k=>[k,fee(k)]));const sum=await haggle(b,all,quay,fee);shout('');return earn(b,sum,undefined,1)}
  /* one from the port each time it calls, two for a speedster, or as many as a tanker can hold, while there is room aboard and any left ashore */
  if(P.kind==='yard')return refit(b);
  if(P.goods){const n=Math.min(take(b),cap(b)-b.hold.length,G.stock[b.port]);if(n>0)await lading(b,n)}
  return false}
/* a ship sent back to a port with cargo takes on a fresh load; a market or a shipyard has nothing to give it */
const restock=async b=>{if(PORTS[b.port].goods&&!b.hold.length)await trade(b)};
/* put a ship back in the last dock it left, or the nearest one with a berth */
function moor(b){const home=PORTS[b.last].at,p=DOCKS.filter(k=>berth(k,b)!==undefined).sort((x,y)=>DIST[x][home]-DIST[y][home])[0];b.slot=berth(p,b);b.port=p;b.last=p;b.at=PORTS[p].at;b.prev=-1;b.log=[]}
/* the shipyard: pay, and the ship comes off the slip as a tanker */
async function refit(b){const can=fits(b)&&G.cash[b.p]>=FEE,more=roomy2(b.port,b);if(!can&&!more)return false;const old=models[b.id],at=V(0,0,0);let a;/* 0 a tanker, 1 a speedster, 2 neither, 3 another ship */
  const half=!plain(b);if(mine()){const pay=can&&half?[[more?b.tank?'New engines':'Bigger hold':`Pay $${FEE}`,b.tank?1:0]]:can?[['Tanker',0],['Speedster',1]]:[],list=[...pay,...more?[[can?'New ship':`Pay $${BOAT}`,3]]:[],['Not now',2]],
      tanker=`holds four and can fill up at one port, but sails ${DRAG} fewer steps`,speedster=`sails ${SPURT} more steps${CHART.fill?'':' and loads two at a time'}`,
      text=can&&more&&!half?`A tanker holds four, but sails ${DRAG} fewer steps. A speedster sails ${SPURT} more. A new ship joins your fleet. ${FEE===BOAT?`$${FEE} each.`:`$${FEE} an upgrade, $${BOAT} a ship.`}`:can?(half?b.tank?`$${FEE} for new engines? It will sail as far as you roll again.`:`$${FEE} for a bigger hold? It will carry four and can fill up at one port, but lose its extra steps.`:`$${FEE} each. A tanker ${tanker}. A speedster ${speedster}.`)+(more?` Or $${BOAT} for another ship.`:''):`$${BOAT} for another ship? You can have ${MOST}.`;
    a=await deal('Shipyard',text,list.map(q=>q[0]),2,scenic('yard',b),'yard',i=>list[i][1])}
  else{a=net?(await net.next('yard')).a:wants(b)?b.tank?1:b.fast?0:Math.random()<.300?0:1:grows(b.port,b)?3:2;if(a!==2)await deal('Shipyard',`${who(b.p)} buys ${a===3?'another ship':half?a?'new engines':'a bigger hold':a?'a speedster':'a tanker'} for $${a===3?BOAT:FEE}.`,[],0,scenic('yard',b))}if(a===2)return false;
  if(a===3)return commission(b);
  old.cargo.getWorldPosition(at);G.cash[b.p]-=FEE;play('fee');pop(at,'-$'+FEE);chips();await wait(420);play('hammer');await tween(620,t=>{old.position.y=Math.abs(Math.sin(t*PI*4))*.160;old.rotation.z=Math.sin(t*PI*8)*.090});
  b[a?'fast':'tank']=true;const m=makeBoat(TINT[b.p],0,kit(b));models[b.id]=m;scene.remove(old);scene.add(m);const q=pose(b);put(b,q);stow(b);splash(q);play('launch');await tween(520,t=>{const u=Math.sin(t*PI);m.position.y=q.y+u*.700;m.scale.setScalar(BS*(.700+.300*ease(t)+.160*u))});put(b,q);await wait(420);clearTrail();return false}
/* a new ship, plain and empty, slides into the next berth */
async function commission(b){const at=V(0,0,0),o={id:G.boats.length,p:b.p,n:fleet(b.p).length,at:b.at,prev:-1,port:b.port,slot:0,last:b.port,hold:[],log:[]};models[b.id].cargo.getWorldPosition(at);G.cash[b.p]-=BOAT;play('fee');pop(at,'-$'+BOAT);chips();await wait(420);
  o.slot=berth(b.port,o);const m=makeBoat(TINT[b.p],0,''),q=pose(o);G.boats.push(o);models.push(m);scene.add(m);put(o,q);stow(o);m.scale.setScalar(.01);play('hammer');await wait(560);splash(q);play('launch');await tween(560,t=>{m.position.y=q.y+Math.sin(t*PI)*.800;m.scale.setScalar(Math.max(.01,BS*(ease(t)+.160*Math.sin(t*PI))))});put(o,q);berthed(o);await wait(420);clearTrail();return false}
