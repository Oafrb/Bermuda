/* ---------- the shipyards on the board: a little yellow crane runs up and down the quay and fits out a ship on the stocks, and a board on the island says what the place is for ---------- */
/* the parts waiting at the end of the quay, in the order they are fitted: how tall each is, where it waits [x, z] and where it goes on the ship [along it, up] */
const FITTINGS=[{tall:.085,from:[.190,-1.060],to:[.270,.312]},{tall:.250,from:[-.200,-1.060],to:[-.420,.312]},{tall:.270,from:[.020,-1.470],to:[-.420,.562]}],
  STOCKS=.110,/* how high the blocks hold the keel */SLIPZ=.480,/* where the middle of the ship is */RIDE=1.030,/* how high the hook is when the crane travels */YARDS=[];
/* the crane's round, as [when, z, x, how high the hook is]: out to the parts, down, up, over to the ship, down and up again, for each part in turn. Then it stands back while the ship springs up finished, and a bare one takes its place */
const ROUND2=(()=>{const list=[[0,-.350,0,RIDE]],lift=[],drop=[];let t=0;const to=(s,z,x,y)=>list.push([t+=s,z,x,y]);
  for(const {tall,from:[x,z],to:[a,up]} of FITTINGS){to(1.500,z,x,RIDE);to(.550,z,x,tall+.010);lift.push(t);to(.550,z,x,RIDE);to(1.900,SLIPZ+a,0,RIDE);to(.500,SLIPZ+a,0,STOCKS+up+tall);drop.push(t);to(.250,SLIPZ+a,0,STOCKS+up+tall);to(.450,SLIPZ+a,0,RIDE)}
  to(1.100,-.900,0,RIDE);const done=t;to(3.600,-.900,0,RIDE);to(.900,-.350,0,RIDE);return{list,lift,drop,done,swap:done+3.200,all:t}})();
const cranePose=t=>{const l=ROUND2.list;let i=1;while(i<l.length-1&&l[i][0]<t)i++;const a=l[i-1],b=l[i],f=ease(clamp((t-a[0])/(b[0]-a[0]),0,1));return[1,2,3].map(k=>a[k]+(b[k]-a[k])*f)};
/* everything on the quay, its nought in the middle of it: z runs along the quay and the bow points down it */
function yardSet(tint){const o=new T3.Group(),steel=0x8fa3ae,gold=0xffc21f,kit=g=>({box:(x,y,z,l,h,w,c)=>{const q=mesh(new T3.BoxGeometry(l,h,w),lam(c));q.position.set(x,y,z);g.add(q);return q},ink:(x,y,z,l,h,w,c,e=.050)=>{const q=lined(new T3.BoxGeometry(l,h,w),lam(c),1+e/l,1+e/h,1+e/w);q.position.set(x,y,z);g.add(q);return q}});
  /* what stays put: two rails, the blocks under the keel, and a pallet for the parts */
  const still=new T3.Group(),s=kit(still);for(const x of [-.460,.460]){s.box(x,.014,0,.090,.028,3.260,0x3a444c);s.box(x,.036,0,.034,.030,3.260,0xb4c1c6);for(const z of [-1.640,1.640])s.ink(x,.070,z,.110,.140,.070,0xc2472f)}
  for(const z of [-.550,-.180,.190,.560])s.ink(0,.055,SLIPZ+z,.560,.110,.110,0x9a6238,.036);s.ink(0,.012,-1.250,.720,.024,.800,0x6b4423,.040);for(let i=0;i<5;i++)s.box(0,.030,-1.570+i*.160,.700,.016,.120,0xc08a52);bake(still);
  /* the ship on the stocks: only its paint is its own, so that the next one can be another colour */
  const ship=new T3.Group(),paintM=lam(tint),hull=mesh(hullOf(shipPath,1.560,.600,.300,.390),paintM),trimmings=new T3.Group(),t=kit(trimmings);
  {const line=new T3.Mesh(hull.geometry,dark);line.scale.set(1.060,1.120,1.150);line.position.y=-.018;trimmings.add(line);const wet=mesh(hullOf(shipPath,1.560,.600,.300,.390),lam(0x7c3326));wet.scale.set(.985,.400,.940);wet.position.y=-.006;trimmings.add(wet);
    /* no deck as yet: the dark of the hold, crossed by its ribs */t.box(.030,.302,0,1.180,.010,.430,0x33241c);for(let i=0;i<6;i++)t.box(-.500+i*.215,.312,0,.050,.026,.440,0xe0b070);t.box(.030,.314,0,1.180,.022,.050,0xe0b070)}
  bake(trimmings);ship.add(hull,trimmings);ship.rotation.y=-PI/2;ship.position.set(0,STOCKS,SLIPZ);
  /* the parts: a hatch, a wheelhouse and a funnel, each drawn lying as it does on the ship */
  const parts=FITTINGS.map((_,i)=>{const g=new T3.Group(),p=kit(g);if(i===0){p.ink(0,.035,0,.540,.070,.420,steel);p.box(0,.074,0,.440,.022,.320,0xc3d0d6);for(const x of [-.110,.110])p.box(x,.080,0,.024,.020,.320,0x5d6d78)}
    else if(i===1){p.ink(0,.115,0,.340,.230,.400,0xfff6e2);p.box(0,.238,0,.380,.030,.440,0xd8412f);for(const z of [-.120,0,.120])p.box(.172,.140,z,.012,.090,.090,0x24506e);for(const z of [-1,1])p.box(.040,.140,z*.202,.180,.090,.012,0x24506e)}
    else{for(const [y,h,r,c] of [[.090,.180,.095,0xffc21f],[.200,.060,.098,0xfff6e2],[.248,.044,.105,0x1a202b]]){const q=mesh(new T3.CylinderGeometry(r,r,h,10),lam(c));q.position.y=y;g.add(q)}const k=new T3.Mesh(new T3.CylinderGeometry(.128,.128,.290,10),dark);k.position.y=.135;g.add(k)}return bake(g)});
  /* the crane: a leg on each rail, two beams with black stripes across the top, and a trolley between them */
  const crane=new T3.Group(),frame0=new T3.Group(),c=kit(frame0);for(const x of [-.460,.460]){c.ink(x,.120,0,.130,.120,.560,0xe0a010);for(const z of [-.200,.200]){c.box(x,.070,z,.070,.110,.130,0x23303a);c.ink(x,.660,z*.850,.085,.980,.085,gold)}c.box(x,.620,0,.060,.060,.340,0xe0a010)}
  for(const z of [-.170,.170]){c.ink(0,1.200,z,1.120,.120,.100,gold);for(let i=0;i<4;i++)c.box(-.420+i*.280,1.200,z,.110,.126,.106,0x23303a)}bake(frame0);
  const trolley=new T3.Group(),k=kit(trolley);k.ink(0,1.260,0,.260,.120,.300,0xc2472f);k.box(0,1.326,0,.120,.020,.160,0xe9796a);bake(trolley);const sling=new T3.Group(),rope=mesh(new T3.BoxGeometry(.030,1,.030),lam(0x23303a)),hook=new T3.Group();kit(hook).ink(0,.055,0,.110,.090,.110,0x5d6d78,.040);bake(hook);sling.position.y=1.200;sling.add(rope,hook);trolley.add(sling);crane.add(frame0,trolley);
  o.add(still,ship,crane,...parts);
  return{o,ship,paintM,parts,crane,trolley,sling,rope,hook}}
/* put a yard's crane, parts and ship where they are at time t of the round */
function yardPose(y,t){const [z,x,h]=cranePose(t),pull=(cranePose(Math.max(0,t-.180))[0]-z)*.550,R=ROUND2;
  y.crane.position.z=z;y.trolley.position.x=x;/* the load lags behind the crane and swings level again as that slows */y.sling.rotation.x=-pull;const down=1.200-h;y.rope.scale.y=down;y.rope.position.y=-down/2;y.hook.position.y=-down;
  /* finished: it crouches, springs up and lands; later it is gone in a blink and a bare one is there */
  const u=clamp((t-R.done)/.700,0,1),air=Math.sin(PI*u),out=clamp((t-R.swap)/.250,0,1),back=t>R.swap?1-out:1,fresh=clamp(t/.450,0,1),k=Math.max(.001,t<R.done?ease(fresh)+.120*Math.sin(PI*fresh):back);
  y.ship.position.y=STOCKS+.260*air;y.ship.scale.set(k*(1-.080*air),k*(1+.160*air),k*(1-.080*air));
  FITTINGS.forEach(({tall,from,to},i)=>{const p=y.parts[i],host=t<R.lift[i]?y.o:t<R.drop[i]?y.sling:y.ship;if(p.parent!==host)host.add(p);p.scale.setScalar(1);p.rotation.y=host===y.ship?0:-PI/2;
    if(host===y.o){p.position.set(from[0],.036,from[1]);p.scale.setScalar(Math.max(.001,ease(clamp((t-.100*i)/.400,0,1))))}else if(host===y.sling)p.position.set(0,-down-tall,0);else p.position.set(to[0],to[1],0)})}
/* a yard standing still, for the picture on its card: the wheelhouse is on its way */
function works(){const y=yardSet(0xffffff);yardPose(y,ROUND2.lift[1]+1.100);return y.o}
/* a green arrow pointing up, in chunky pixels, for the board and for a ship just finished */
const RAISE=['...k...','..kkk..','.kkkkk.','kkkkkkk','..kkk..','..kkk..','..kkk..','..kkk..'],GREENUP='#7be04a';
const yardSign=()=>{const W=1.420,H=.940,c=document.createElement('canvas');c.width=W*50;c.height=H*50;const g=c.getContext('2d');for(let i=0;i<4;i++){g.fillStyle=['#b77f48','#a9713b','#c08a52','#ad7741'][i];g.fillRect(0,i*H*12.500,c.width,H*12.500);g.fillStyle='#5a3413';g.fillRect(0,i*H*12.500-1,c.width,2)}
  g.fillStyle='#3a2210';for(const x of [4,c.width-7])for(let i=0;i<4;i++)g.fillRect(x,i*H*12.500+4,3,3);
  const draw=(rows,u,x0,f)=>{for(const [a,q] of [[2,'#24150c'],[0,f]]){g.fillStyle=q;rows.forEach((l,y)=>[...l].forEach((p,x)=>{if(p==='k')g.fillRect(Math.round(x0+(x-l.length/2)*u)-a,Math.round(c.height/2+(y-rows.length/2)*u)-a,u+a*2,u+a*2)}))}};draw(HAMMER,3,c.width*.265,'#ffffff');draw(RAISE,4,c.width*.735,GREENUP);
  const t=new T3.CanvasTexture(c);t.magFilter=T3.NearestFilter;const wood=lam(0x7a4c25),o=new T3.Group(),lean=new T3.Group(),b=lined(new T3.BoxGeometry(W,H,.070),[wood,wood,wood,wood,new T3.MeshLambertMaterial({map:t}),wood],1+.120/W,1+.120/H,1.500);lean.add(b);lean.rotation.x=-1.020;lean.position.y=.620;o.add(lean);
  for(const x of [-W*.360,W*.360]){const q=lined(new T3.CylinderGeometry(.045,.050,.620,6),wood,1.700,1.050,1.700);q.position.set(x,.300,-.120);o.add(q)}return o};
/* the arrow in the round */
const raised=()=>{const o=new T3.Group(),u=.085,s=new T3.Shape();[[0,8],[3.500,4.500],[1.500,4.500],[1.500,0],[-1.500,0],[-1.500,4.500],[-3.500,4.500]].forEach(([x,y],i)=>s[i?'lineTo':'moveTo'](x*u,(y-4)*u));const g=new T3.ExtrudeGeometry(s,{depth:.140,bevelEnabled:false});g.translate(0,0,-.070);const a=lined(g,lam(0x63cf34,{emissive:0x1c5a10}),1.220,1.170,1.600);a.rotation.x=-.700;o.add(a);o.visible=false;return o};
for(const P of PORTS.filter(P=>P.kind==='yard')){const y=yardSet(PAINTS[0][1]),[x,z]=P.spot(1.180,0),[sx,sz]=P.spot(-.330,-.250),sign=yardSign(),up=raised(),k=Math.min(1,(P.n*GAP/2+.125)/1.715);y.o.position.set(x,DECK,z);y.o.rotation.y=P.turn;y.o.scale.setScalar(k);sign.position.set(sx,.080,sz);
  const sparks=new T3.InstancedMesh(new T3.BoxGeometry(1,1,1),new T3.MeshBasicMaterial({color:0xffd84a}),10);sparks.frustumCulled=false;sparks.visible=false;y.o.add(sparks);scene.add(y.o,sign,up);BOARDS.push(sign,up);YARDS.push(Object.assign(y,{P,up,sparks,k,lag:YARDS.length*9+4,lap:-1}))}
const glint0=new T3.Object3D();
/* each frame. Somebody who has asked for less movement sees a crane at rest */
function yards(){for(const y of YARDS){const R=ROUND2,T=CALM?(R.lift[2]+R.drop[2])/2:clock+y.lag,t=T%R.all,lap=Math.floor(T/R.all);if(CALM&&y.lap===lap)continue;if(y.lap!==lap){y.lap=lap;y.paintM.color.set(PAINTS[(lap+YARDS.indexOf(y)*2)%8][1])}yardPose(y,t);
    const n=R.drop.findIndex(d=>t>d&&t<d+.700);y.sparks.visible=n>=0;if(n>=0){const f=(t-R.drop[n])/.700,{to}=FITTINGS[n];for(let i=0;i<10;i++){const a=i*2.400+n,v=.300+.250*((i*7)%5)/4;glint0.position.set(Math.cos(a)*v*(.300+f),STOCKS+to[1]+.080+(1.500*f-1.900*f*f)*v*1.300,SLIPZ+to[0]+Math.sin(a)*v*(.300+f));glint0.scale.setScalar(.055*(1-f*.700));glint0.updateMatrix();y.sparks.setMatrixAt(i,glint0.matrix)}y.sparks.instanceMatrix.needsUpdate=true}
    const f=(t-R.done-.150)/2.400;y.up.visible=f>0&&f<1;if(y.up.visible){const [x,z]=y.P.spot(1.180,SLIPZ*y.k),s=Math.min(1,f*7),q=ease(s)+.250*Math.sin(PI*s);y.up.position.set(x,1.250+.750*ease(f),z);y.up.scale.setScalar(Math.max(.001,q*Math.min(1,(1-f)*6)))}}}
