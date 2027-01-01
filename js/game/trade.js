/* money: small green dollar signs that pop out of the store, drift up, sway and turn, and are gone */
const BUCKS=(()=>{const c=sheet(11,13),g=c.getContext('2d'),on=(x,y)=>DOLLAR[y]?.[x]==='k';for(let y=0;y<13;y++)for(let x=0;x<11;x++){const i=x-2,j=y-2;let near=false;for(let v=-1;v<=1;v++)for(let u=-1;u<=1;u++)if(on(i+u,j+v))near=true;if(on(i,j)||near){g.fillStyle=on(i,j)?!on(i-1,j)||!on(i,j-1)?'#c8ff8a':'#5fd04a':'#0e3b1c';g.fillRect(x,y,1,1)}}const t=new T3.CanvasTexture(c);t.magFilter=t.minFilter=T3.NearestFilter;t.generateMipmaps=false;return new T3.SpriteMaterial({map:t,alphaTest:.5,depthTest:false})})();
function bucks(p,n){for(let i=0;i<n;i++){const q=new T3.Sprite(BUCKS),a=(i-(n-1)/2)*.520+(Math.random()-.5)*.300,rise=1.050+Math.random()*.500,late=i*95,ms=1500+Math.random()*350,sway=Math.random()*6,big=.420+Math.random()*.100;q.renderOrder=9;q.visible=false;launch(q);
    tween(late+ms,t=>{const u=(t*(late+ms)-late)/ms;if(u<=0)return;q.visible=true;const up=1-(1-u)**1.900,grow=u<.160?1.250*ease(u/.160):u<.280?1.250-.250*ease((u-.160)/.120):1,fade=u>.680?1-ease((u-.680)/.320):1,turn=.350+.650*Math.abs(Math.cos(u*5.500+sway*.300));q.position.copy(p).addScaledVector(EYEY,.300+rise*up).add(speck.position.set(Math.cos(yaw)*(a*up+.100*Math.sin(u*7+sway)),0,-Math.sin(yaw)*(a*up+.100*Math.sin(u*7+sway))));q.scale.set(big*.850*turn*grow*fade,big*grow*fade,1)}).then(()=>land1(q))}}
/* the market's forklift: a tiny yellow truck that drives itself, under a barred roof with a lamp on it. It faces along x, and its forks ride up and down the mast by themselves */
const truck=()=>{const o=new T3.Group(),ends=mould('truck',()=>{const g=new T3.Group(),add=(q,x,y,z,rx=0,rz=0)=>{q.position.set(x,y,z);q.rotation.set(rx,0,rz);g.add(q)},box=(x,y,z,l,h,w,c,rim)=>add(rim?lined(new T3.BoxGeometry(l,h,w),lam(c),1+.050/l,1+.050/h,1+.050/w):mesh(new T3.BoxGeometry(l,h,w),lam(c)),x,y,z);
    box(-.050,.125,0,.230,.110,.250,0xffb800,1);box(-.150,.170,0,.070,.150,.250,0x2b3a45,1);box(-.020,.186,0,.110,.014,.190,0x5b3517);
    for(const x of [-.120,.025])for(const z of [-.130,.130])add(mesh(new T3.CylinderGeometry(.052,.052,.050,10),lam(0x18222c)),x,.052,z,PI/2);
    for(const z of [-.075,.075])box(.085,.230,z,.022,.400,.026,0x18222c);box(.085,.425,0,.026,.026,.176,0x18222c);
    for(const x of [-.165,.050])for(const z of [-.105,.105])box(x,.290,z,.020,.230,.020,0x18222c);for(const z of [-.105,.105])box(-.057,.408,z,.245,.022,.028,0xffb800,1);for(const x of [-.165,-.093,-.022,.050])box(x,.408,0,.026,.022,.200,0xffb800);
    add(mesh(new T3.CylinderGeometry(.024,.028,.040,8),lam(0xff6a1a)),-.165,.436,0);return g}),
  forks=mould('forks',()=>{const g=new T3.Group();for(const [x,y,z,l,h,w] of [[.108,.060,0,.016,.120,.210],[.276,.010,-.066,.330,.022,.044],[.276,.010,.066,.330,.022,.044]]){const q=mesh(new T3.BoxGeometry(l,h,w),lam(0xaebcc6));q.position.set(x,y,z);g.add(q)}return g});o.add(ends,forks);o.forks=forks;return o};
/* FRONT is how far ahead of a truck's middle its forks begin. INDOORS is how far out from the island it stops under the awnings of a market, and WAIT is where a market's truck stands idle, out on a pier */
const TRUCK=1.150,FRONT=.125*TRUCK,INDOORS=1.300,WAIT=1.980,FLOOR=DECK+.040,/* its top speed on every trip, how hard it pulls away and brakes, and how fast it may turn, in radians a second: it slows down for a bend */PACE=2.100,PULL=7,VEER=3.200,/* a port's truck, which loads, does everything in this much of the time that a market's takes */BRISK=.800,/* which pieces a market's truck takes off a ship on each trip, by their places on deck: a piece and the one on top of it, or two that stand side by side */HOLDS=[[],[[0]],[[1,0]],[[1],[0,2]],[[1,3],[0,2]]];
/* from a to c, both between 0 and 1, slow at each end */
const soft=(x,a,c)=>{const t=clamp((x-a)/(c-a),0,1);return t*t*(3-2*t)};
/* every market and every port with goods has one truck, which is always there. Its place is told in the port's own terms: x out along the pier, z across it, a the way it faces. free is what it is still busy with */
const place2=(t,x,z,a)=>{t.x=x;t.z=z;t.a=a;const [X,Z]=t.P.spot(x,z);t.car.position.set(X,DECK,Z);t.car.rotation.y=t.P.turn+a},hoist=(t,y)=>{t.y=y;t.car.forks.position.y=(y-DECK)/TRUCK};
/* a way to drive, through some corners, each rounded off to r where there is room. It is cut into even steps, and the heading at each is the average of those around it, so that it never changes all at once. Then the speed at each step: no more than PACE, less in a bend, and never up or down faster than PULL */
const route=(way,r=.420)=>{const raw=[way[0]];for(let i=1;i<way.length-1;i++){const [a,c,b]=[way[i-1],way[i],way[i+1]],la=Math.hypot(a[0]-c[0],a[1]-c[1]),lb=Math.hypot(b[0]-c[0],b[1]-c[1]),k=Math.min(r,la/(i>1?2:1),lb/(i<way.length-2?2:1));if(k<.010){raw.push(c);continue}const p=[c[0]+(a[0]-c[0])*k/la,c[1]+(a[1]-c[1])*k/la],q=[c[0]+(b[0]-c[0])*k/lb,c[1]+(b[1]-c[1])*k/lb];for(let j=0;j<=16;j++){const u=j/16*PI/2,e=1-Math.sin(u),g=1-Math.cos(u);raw.push([c[0]+(p[0]-c[0])*e+(q[0]-c[0])*g,c[1]+(p[1]-c[1])*e+(q[1]-c[1])*g])}}raw.push(way[way.length-1]);
  const run=[0];for(let i=1;i<raw.length;i++)run.push(run[i-1]+Math.hypot(raw[i][0]-raw[i-1][0],raw[i][1]-raw[i-1][1]));const all=run[run.length-1];if(all<.005)return null;
  const N=Math.max(12,Math.ceil(all/.020)),h=all/N,pts=[],dir=[];for(let i=0,j=1;i<=N;i++){const d=i*h;while(j<raw.length-1&&run[j]<d)j++;const u=clamp((d-run[j-1])/(run[j]-run[j-1]||1),0,1);pts.push([raw[j-1][0]+(raw[j][0]-raw[j-1][0])*u,raw[j-1][1]+(raw[j][1]-raw[j-1][1])*u])}
  for(let i=0;i<=N;i++){const a=pts[Math.max(0,i-1)],c=pts[Math.min(N,i+1)],q=Math.atan2(a[1]-c[1],c[0]-a[0]);dir.push(i?dir[i-1]+turnTo2(dir[i-1],q):q)}
  const W=Math.round(.140/h),face=dir.map((_,i)=>{const w=Math.min(W,i,N-i);let sum=0;for(let j=i-w;j<=i+w;j++)sum+=dir[j];return sum/(2*w+1)}),v=face.map((_,i)=>i&&i<N?Math.min(PACE,VEER*2*h/(Math.abs(face[i+1]-face[i-1])||.0001)):0);
  for(let i=1;i<=N;i++)v[i]=Math.min(v[i],Math.sqrt(v[i-1]**2+2*PULL*h));for(let i=N;i--;)v[i]=Math.min(v[i],Math.sqrt(v[i+1]**2+2*PULL*h));const at=[0];for(let i=1;i<=N;i++)at.push(at[i-1]+2*h/(v[i]+v[i-1]));return{pts,face,at,v,N}};
/* turn on the spot, starting and stopping gently, the longer the turn the longer it takes. It may edge over to z meanwhile */
const swivel=(t,A,z=t.z,f)=>{const a0=t.a,z0=t.z,d=turnTo2(a0,A);if(Math.abs(d)<.010&&Math.abs(z-z0)<.005)return;return tween((180+Math.abs(d)*210)*t.brisk,q=>{const e=soft(q,0,1);place2(t,t.x,z0+(z-z0)*e,a0+d*e);f?.(q)})};
/* drive a route nose first, or tail first when back is set. f gets how much of it is behind the truck */
async function ride(t,way,back,f){const R=route(way);if(!R)return;const {pts,face,at,v,N}=R,o=back?PI:0,T=at[N];await swivel(t,face[0]+o);if(back)play('reverse');else play('forklift');
  const a0=t.a,off=turnTo2(face[0]+o,a0);let i=1;return tween(T*1000*t.brisk,q=>{const s=q*T;while(i<N&&at[i]<s)i++;/* between two steps it speeds up or slows down evenly */const g=at[i]-at[i-1],m=s-at[i-1],u=clamp((v[i-1]*m+(v[i]-v[i-1])*m*m/(2*g))/((v[i]+v[i-1])*g/2),0,1),A=pts[i-1],C=pts[i];
    place2(t,A[0]+(C[0]-A[0])*u,A[1]+(C[1]-A[1])*u,face[i-1]+(face[i]-face[i-1])*u+o+off);f?.((i-1+u)/N)})}
/* how far a piece sticks out towards the truck when it is turned by a on the forks: what it carries is always clear of the mast, near side against the forks' back, even while it is worked round */
const sizes=new Map(),depth=(k,a)=>{if(!sizes.has(k))sizes.set(k,new T3.Box3().setFromObject(load2(k)));const {min,max}=sizes.get(k),c=Math.cos(a),n=Math.sin(a);return-Math.min(min.x*c,max.x*c)-Math.min(min.z*n,max.z*n)};
/* a truck carries one piece, or two with one on top of the other. kinds: what they are, the lower first; sacks lie a quarter turn round */
const quarter=(k,a)=>a+(sacks(k)?PI/2:0),reach2=(kinds,a)=>Math.max(...kinds.map(k=>depth(k,quarter(k,a))));
/* the pieces on the forks, turned by a and k times their size; far is how much further out than they need be */
const bear=(loads,kinds,a,k,far=0)=>loads.forEach((o,i)=>{o.rotation.y=quarter(kinds[i],a);o.scale.setScalar(k/TRUCK);o.position.set((FRONT+reach2(kinds,a)*k+far)/TRUCK,.020+(i?TALL[kinds[0]]*k/TRUCK:0),0)});
/* the line between the goods and the bows that a port's truck keeps to, just clear of the goods */
const aisle=P=>P.lane??=P.pile.position.x+.050+FRONT+new T3.Box3().setFromObject(unit(P.kind,1)).max.x*P.goods[0].scale.x;
/* a drift from one line to another a little to the side, while going from x0 to x1 */
const drift2=(x0,z0,x1,z1,end)=>{const q=[];for(let i=0;i<=24;i++){const u=i/24;q.push([x0+(x1-x0)*u,z0+(z1-z0)*soft(u,0,1)])}if(end-x1>.010)q.push([end,z1]);return q};
/* from the goods to a ship: out of the aisle and along a pier. When the pier is all but straight behind, it just drifts across to it */
const outward=(o,zc,pier,x)=>Math.abs(pier-zc)<.360?drift2(o,zc,Math.min(x,o+.700),pier,x):[[o,zc],[o,pier],[x,pier]];
/* from under the awnings to a ship. It is under the nearest awning that hides it */
const stallAt=(P,pier)=>P.stalls.map(z=>clamp(pier,z-.240,z+.240)).reduce((a,z)=>Math.abs(z-pier)<Math.abs(a-pier)?z:a),fromStall=(P,pier,x)=>drift2(INDOORS,stallAt(P,pier),WAIT,pier,x);
/* in front of the piece that goes next */
const nextUp=i=>{const P=PORTS[i];return P.goods[clamp(G.stock[i]-1,0,P.goods.length-1)].position.z};
/* every truck back in its place, with nothing on its forks */
function garage(){PORTS.forEach((P,i)=>{if(!P.pays&&!P.goods)return;if(P.truck)scene.remove(P.truck.car);const t=P.truck={P,car:truck(),free:null,brisk:P.goods?BRISK:1};t.car.scale.setScalar(TRUCK);scene.add(t.car);hoist(t,FLOOR);if(P.goods)place2(t,aisle(P),nextUp(i),PI);else place2(t,WAIT,GAP/2,PI)})}
/* something for a truck to do while the game goes on. Whatever needs it next waits until it is done */
const chore=(t,f)=>{const was=t.free;return t.free=(async()=>{await was;await f()})()};
/* the side of a ship in dock, 1 or -1, whose pier a truck should use: where the next berth is empty, if either is. Between equals, whichever is nearer to z, where the truck or the goods are */
const pierside=(b,z)=>{const P=PORTS[b.port],row=P.rows[b.slot],busy=s=>P.rows.includes(row+s)?G.boats.some(o=>o!==b&&!o.gone&&o.port===b.port&&P.rows[o.slot]===row+s)?1:0:2,off=s=>Math.abs((row+s/2)*GAP-z),d=busy(1)-busy(-1);return d?d<0?1:-1:off(1)<=off(-1)?1:-1};
/* a ship is coming in to a market: its truck goes round, under the awnings, to the pier it will be needed on */
function hail(b){const P=PORTS[b.port],t=P.truck;if(!t||!P.pays||!b.hold.length)return;const s=pierside(b,t.z),pier=(P.rows[b.slot]+s/2)*GAP;
  chore(t,()=>{if(Math.abs(t.z-pier)<.010)return;return ride(t,[[t.x,t.z],[INDOORS,t.z],[INDOORS,pier],[WAIT,pier]],Math.abs(turnTo2(t.a,PI))>PI/2)})}
/* the market pays: the forklift comes along the pier beside the ship, turns to face her, lifts pieces off the deck, two at a time where it can, takes them in under the awnings and backs out for the rest, those nearest the quay first. Each piece rings the till and shows its price */
async function haggle(b,all,at,fee){const m=models[b.id],P=PORTS[b.port],t=P.truck,mid=P.rows[b.slot]*GAP,from=V(0,0,0),crates=m.cargo.children.slice(),trips=HOLDS[all.length]||all.map((_,i)=>[i]).reverse();let sum=0,rung=0;EYEY.set(0,1,0).applyQuaternion(cam.quaternion);
  /* the pier it is already on, if that is beside the ship */
  await t.free;if(Math.abs(Math.abs(t.z-mid)-GAP/2)>.010){hail({...b,hold:all});await t.free}const s=t.z>mid?1:-1,pier=mid+s*GAP/2,face=s*PI/2,turned=PI-face;
  for(let j=0;j<trips.length;j++){const [i,i2]=trips[j],kinds=trips[j].map(q=>all[q]),k=kinds[0],c=crates[i]||m.cargo,c2=crates[i2];c.getWorldPosition(from);const x=(from.x-P.x)*P.ox+(from.z-P.z)*P.oz,low=from.y-.020*TRUCK,high=Math.max(.680,low+.140),near=FRONT+reach2(kinds,turned)*BS;
    if(j)await ride(t,fromStall(P,pier,x),true);else await ride(t,[[t.x,pier],[x,pier]],Math.abs(turnTo2(t.a,PI))<PI/2);
    /* a second piece that stands beside the first jumps up on it while the truck turns in */
    const beside=c2&&i2!==i+2;let up;if(beside){const a=c2.getWorldPosition(V(0,0,0));m.cargo.remove(c2);up=hop(kinds[1],a,V(from.x,from.y+TALL[k]*BS,from.z),{y0:m.rotation.y,y1:m.rotation.y,grow:[BS,BS],ms:380}).then(()=>{c2.position.set(c.position.x,TALL[k],c.position.z);m.cargo.add(c2)})}
    await swivel(t,face,mid+s*near,q=>hoist(t,FLOOR+(low-FLOOR)*soft(q,0,.600)));await up;
    /* the forks take the weight: the cargo leaves the deck and the ship comes up a little */
    const loads=kinds.map(load2);bear(loads,kinds,turned,BS);for(const q of [c,c2])if(q&&q!==m.cargo)m.cargo.remove(q);t.car.forks.add(...loads);kick(m,.800,s*1.200,0);dust(from,k,5,.700);play(k);
    await tween(260,q=>hoist(t,low+(high-low)*ease(q)));await swivel(t,PI,pier);
    await ride(t,fromStall(P,pier,x).reverse(),false,q=>{hoist(t,high+(FLOOR-high)*soft(q,.150,.700));bear(loads,kinds,turned,BS+(.700-BS)*q)});
    t.car.forks.remove(...loads);for(let n=0;n<kinds.length;n++){if(n)await wait(260);const q=kinds[n];sum+=fee(q);play('chaching',rung);bucks(at,q==='oil'||q==='sugar'?4:q==='coffee'?3:2);price(P,fee(q),rung++,n*36)}}
  /* the last of it in, the truck backs out on the pier and waits there for the next ship */
  chore(t,async()=>{await ride(t,fromStall(P,pier,WAIT),true);await swivel(t,PI)});m.laden=0;stow(b);await wait(320);return sum}
/* what one piece fetched, over the market: it springs up, jiggles and fades. down: how far below its usual place, when two are sold together */
const price=(P,n,j,down=0)=>{const [x,z]=P.spot(-.300,0);pop(V(x,1.100,z),'+$'+n,' sold',j?j%2?18:-18:0,down)};
/* land the goods for money, then load what this port sells */
/* a crate through the air: a crouch, a spring, a lazy turn, and it comes down square with where it is going. y0, y1: which way it faces to begin with and in the end; grow: its size likewise */
async function hop(kind,a,c,{y0=0,y1=y0+2.400,grow=[1,1],ms=430}={}){const m=launch(load2(kind)),q=sacks(kind)?PI/2:0,far=Math.hypot(c.x-a.x,c.z-a.z),high=.850+.160*Math.min(3,far);await tween(ms,t=>{const lift=clamp((t-.140)/.860,0,1),e=lift*lift*(3-2*lift)*.350+lift*.650,down=t<.140?Math.sin(t/.140*PI):0,air=Math.sin(lift*PI),k=grow[0]+(grow[1]-grow[0])*e,s=.110*Math.sin(lift*PI*2.000+.6)*air;
  m.position.set(a.x+(c.x-a.x)*e,a.y+(c.y-a.y)*e+high*4*lift*(1-lift),a.z+(c.z-a.z)*e);m.rotation.set(.300*air*Math.sin(lift*4),y0+q+turnTo2(y0,y1)*ease(lift),.260*Math.sin(lift*PI*2)*air);m.scale.set(k*(1+.160*down-s*.500),k*(1-.260*down+s),k*(1+.160*down-s*.500))});land1(m)}
/* one more aboard: what is already on deck shuffles up, the new one drops into its own place, gives, and sits */
/* where the next piece will stand, and room made for it */
function berthOf(b){const m=models[b.id],n=b.hold.length,c=m.cargo,to=V(n?(n%2)*.600-.300:0,n>1?TALL[b.hold[n-2]]:0,0);c.updateWorldMatrix(true,false);c.localToWorld(to);if(n===1&&c.children[0]){const q=c.children[0];tween(300,t=>q.position.x=-.300*ease(t))}return to}
function settle(b,k,to){const c=models[b.id].cargo,n=b.hold.length;b.hold.push(k);stow(b);play(k);dust(to,k,10);const q=c.children[n];if(q)tween(380,t=>{const w=Math.exp(-t*4.500)*Math.cos(t*15);q.scale.set(1+.190*w,1-.300*w,1+.190*w)}).then(()=>q.scale.setScalar(1))}
async function aboard(b,k,from,y0=0){const to=berthOf(b);dust(from,k,6,.800);await hop(k,from,to,{y0,y1:models[b.id].rotation.y,grow:[1,BS]});settle(b,k,to)}
/* a port's forklift takes n pieces off the stack, two at a time where it can: it backs out of the aisle and along the pier with them, turns to face the ship, puts them down on the deck and goes back for more. Then it waits in front of the next piece */
async function lading(b,n){const m=models[b.id],P=PORTS[b.port],t=P.truck,k=P.kind,mid=P.rows[b.slot]*GAP,from=V(0,0,0),out=aisle(P),had=b.hold.length,full=had+n,last=P.goods.length-1;let s=0,back;
  /* the places to fill on deck, and those filled so far. A pair goes down as it is carried where both its places are free, one over the other */
  const free=[...Array(n)].map((_,i)=>had+i),filled=[...Array(had)].map((_,i)=>i),
  seat=p=>{const v=V(full>1?(p%2)*.600-.300:0,p>1?TALL[b.hold[filled.indexOf(p-2)]??k]:0,0);m.cargo.updateWorldMatrix(true,false);return m.cargo.localToWorld(v)},
  land2=(p,to)=>{filled.push(p);filled.sort();b.hold.push(k);stow(b,full>1?filled:undefined);play(k);dust(to,k,10);const q=m.cargo.children[filled.indexOf(p)];if(q)tween(380,t=>{const w=Math.exp(-t*4.500)*Math.cos(t*15);q.scale.set(1+.190*w,1-.300*w,1+.190*w)})};
  await t.free;if(had===1){const q=m.cargo.children[0];if(q)tween(300,t=>q.position.x=-.300*ease(t))}
  for(let j=0;free.length;j++){const p=free.shift(),over=free.includes(p+2),p2=over?free.splice(free.indexOf(p+2),1)[0]:free.shift(),two=p2!==undefined,kinds=two?[k,k]:[k],i=Math.min(G.stock[b.port]-1,last);G.stock[b.port]-=kinds.length;
    P.goods[i].getWorldPosition(from);const zc=P.goods[i].position.z,low=from.y-.020*TRUCK,to=seat(p),x=(to.x-P.x)*P.ox+(to.z-P.z)*P.oz;s||=pierside(b,zc);const pier=mid+s*GAP/2,face=s*PI/2,sill=to.y-.020*TRUCK,high=Math.max(.680,sill+.120);
    if(j)await back(zc);else if(Math.abs(t.z-zc)>.010)await ride(t,[[t.x,t.z],[out,zc]]);await swivel(t,PI);
    const rest=t.y;if(low-rest>.050)await tween((120+(low-rest)*260)*t.brisk,q=>hoist(t,rest+(low-rest)*ease(q)));else hoist(t,low);
    const loads=kinds.map(load2),up=Math.max(low+.140,high),r0=-PI,r1=r0-face,far=Math.max(0,out-(from.x-P.x)*P.ox-(from.z-P.z)*P.oz-FRONT-reach2(kinds,r0));bear(loads,kinds,r0,1,far);t.car.forks.add(loads[0]);shelves();dust(from,k,6,.800);play(k);
    /* the next one on the stack jumps up on top of the first */
    if(two){await hop(k,P.goods[Math.max(0,i-1)].getWorldPosition(V(0,0,0)),V(from.x,from.y+TALL[k],from.z),{y0:P.turn,y1:P.turn,ms:340*t.brisk});t.car.forks.add(loads[1]);play(k)}
    await tween(260*t.brisk,q=>{hoist(t,low+(up-low)*ease(q));bear(loads,kinds,r0,1,far*(1-ease(q)))});
    /* the cargo is worked round on the forks as it goes, so that it comes down square with the ship */
    await ride(t,outward(out,zc,pier,x),true,q=>{hoist(t,up+(high-up)*soft(q,0,1));bear(loads,kinds,r0-face*soft(q,0,1),1+(BS-1)*q)});
    await swivel(t,face,mid+s*(FRONT+reach2(kinds,r1)*BS),q=>hoist(t,high+(sill-high)*soft(q,.600,1)));
    t.car.forks.remove(...loads);land2(p,to);kick(m,0,-s*1.200,0);
    if(over)land2(p2,to);else if(two){const a=V(to.x,to.y+TALL[k]*BS,to.z),c=seat(p2);await hop(k,a,c,{y0:m.rotation.y,y1:m.rotation.y,grow:[BS,BS],ms:380});land2(p2,c)}
    back=async zc=>{await swivel(t,PI,pier);await ride(t,outward(out,zc,pier,x).reverse(),false,q=>hoist(t,sill+(FLOOR-sill)*soft(q,0,.500)));await swivel(t,PI)}}
  chore(t,()=>back(nextUp(b.port)))}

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
async function refit(b){const can=fits(b)&&G.cash[b.p]>=FEE,more=roomy2(b.port,b);if(!can&&!more)return false;const old=models[b.id],at=V(0,0,0);let a;/* 0 a tanker, 1 a speedster, 2 nothing, 3 another ship, 4 a submarine, 5 a battleship */
  const half=!plain(b);if(mine()){const pay=can&&half?[[more?b.tank?'New engines':'Bigger hold':`Pay $${FEE}`,b.tank?1:0]]:can?jobs(b).map(a=>[KIT[TREE.find(t=>t.a===a).k],a]):[],list=[...pay,...more?[[can?'New ship':`Pay $${BOAT}`,3]]:[],['Not now',2]],
      text=can&&!half?`<span class="wares">${jobs(b).map(a=>TREE.find(t=>t.a===a)).map(t=>`<span><b>${KIT[t.k]}</b>: ${t.brief}</span>`).join('')}</span>${more&&FEE!==BOAT?`$${FEE} an upgrade, $${BOAT} a ship.`:`$${FEE} each.`}`:can?(b.tank?`$${FEE} for new engines? It will sail as far as you roll again.`:`$${FEE} for a bigger hold? It will carry four and can fill up at one port, but lose its extra steps.`)+(more?` Or $${BOAT} for another ship.`:''):`$${BOAT} for another ship? You can have ${MOST}.`;
    a=await deal('Shipyard',text,list.map(q=>q[0]),2,scenic('yard',b),'yard',i=>list[i][1])}
  else{a=net?(await net.next('yard')).a:wants(b)?craft(b):grows(b.port,b)?3:2;if(a!==2)await deal('Shipyard',`${who(b.p)} buys ${a===3?'another ship':half?a?'new engines':'a bigger hold':'a '+KIT[TREE.find(t=>t.a===a).k].toLowerCase()} for $${a===3?BOAT:FEE}.`,[],0,scenic('yard',b))}if(a===2)return false;
  if(a===3)return commission(b);
  old.cargo.getWorldPosition(at);G.cash[b.p]-=FEE;play('fee');pop(at,'-$'+FEE);chips();await wait(420);play('hammer');await tween(620,t=>{old.position.y=Math.abs(Math.sin(t*PI*4))*.160;old.rotation.z=Math.sin(t*PI*8)*.090});
  b[TREE.find(t=>t.a===a).is]=true;const m=makeBoat(TINT[b.p],0,kit(b));models[b.id]=m;m.dry=old.dry;scene.remove(old);scene.add(m);const q=pose(b);put(b,q);stow(b);if(m.dry)dust(V(q.x,.200,q.z),'coffee',14,1.200);else splash(q);play('launch');await tween(520,t=>{const u=Math.sin(t*PI);m.position.y=q.y+u*.700;m.scale.setScalar(BS*(.700+.300*ease(t)+.160*u))});put(b,q);await wait(420);clearTrail();return false}
/* a new ship, plain and empty, slides into the next berth */
async function commission(b){const at=V(0,0,0),o={id:G.boats.length,p:b.p,n:fleet(b.p).length,at:b.at,prev:-1,port:b.port,slot:0,last:b.port,hold:[],log:[]};models[b.id].cargo.getWorldPosition(at);G.cash[b.p]-=BOAT;play('fee');pop(at,'-$'+BOAT);chips();await wait(420);
  o.slot=berth(b.port,o);const m=makeBoat(TINT[b.p],0,''),q=pose(o);G.boats.push(o);models.push(m);scene.add(m);put(o,q);stow(o);m.scale.setScalar(.01);play('hammer');await wait(560);splash(q);play('launch');await tween(560,t=>{m.position.y=q.y+Math.sin(t*PI)*.800;m.scale.setScalar(Math.max(.01,BS*(ease(t)+.160*Math.sin(t*PI))))});put(o,q);berthed(o);await wait(420);clearTrail();return false}
