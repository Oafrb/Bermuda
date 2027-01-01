/* ---------- the shipyards on the board: a small dry dock for each ship, a little yellow crane runs up and down the quay and fits out a ship on the stocks, and a board on the island says what the place is for ---------- */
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
  for(const z of [-.550,-.180,.190,.560])s.ink(0,.055,SLIPZ+z,.560,.110,.110,0x9a6238,.036);s.ink(0,.012,-1.250,.720,.024,.800,0x6b4423,.040);for(let i=0;i<5;i++)s.box(0,.030,-1.570+i*.160,.700,.016,.120,0xc08a52);
  /* the wear of a working deck: boards let in newer or older than the rest, each with its nails; curls of shaved wood and offcuts by the ship; a spill of paint, a coil of rope, a sawn plank on its way to be used */
  for(const [x,z,l,c] of [[-.180,1.518,.300,0xd9a869],[.200,1.386,.340,0x7e5230],[.170,-.660,.400,0xd9a869],[-.220,-.528,.320,0x7e5230]]){s.box(x,.006,z,l,.012,.112,c);for(const e of [-1,1])for(const f of [-.026,.026])s.box(x+e*(l/2-.030),.013,z+f,.020,.008,.020,0x3a2210)}
  for(const [x,z,a] of [[-.365,.200,.4],[-.375,.620,1.3],[.365,.360,2.1],[.375,.860,.9],[.355,-.060,2.7],[-.250,1.300,.2],[-.130,1.390,1.8]]){const q=s.box(x,.014,z,.075,.022,.026,0xf0cf94);q.rotation.y=a;const p=s.box(x+.040,.012,z+.055,.030,.018,.026,0xe2b877);p.rotation.y=a+.8}
  {const q=s.ink(.060,.032,1.560,.460,.040,.075,0xe0b070,.030);q.rotation.y=.180;for(const [x,z,k] of [[.300,-.420,.075],[.345,-.360,.040],[.250,-.355,.030]])s.box(x,.012,z,k,.012,k,0xd8412f);
    for(const [r,y] of [[.082,.022],[.066,.052]]){const c=mesh(new T3.TorusGeometry(r,.022,6,14),lam(0xe6cf9a));c.rotation.x=PI/2;c.position.set(-.310,y,1.530);still.add(c)}}
  bake(still);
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
/* the board on the island: a ship and a green arrow, cut out of wood and painted, on planks in a yellow frame. It is drawn on a slope that leans back to face the camera: x to the right, y up, z towards whoever looks */
const signFace=()=>{const o=new T3.Group(),poly=pts=>{const s=new T3.Shape();pts.forEach(([x,y],i)=>s[i?'lineTo':'moveTo'](x,y));s.closePath();return s},
    /* a flat piece with a navy edge of the same width all the way round */
    cut=(pts,c,x,y,z,d,e=.045)=>{const s=poly(pts),put=q=>{q.position.set(x,y,z);o.add(q)};put(mesh(new T3.ExtrudeGeometry(s,{depth:d,bevelEnabled:false}),lam(c)));if(e)put(new T3.Mesh(new T3.ExtrudeGeometry(s,{depth:d*.550,bevelEnabled:true,bevelThickness:.004,bevelSize:e,bevelSegments:1}),new T3.MeshBasicMaterial({color:NAVY})))},
    box=(w,h,c,x,y,z,d,e)=>cut([[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]],c,x,y,z,d,e);
  for(const x of [-.500,.500])box(.110,.500,0x7a4c25,x,-.700,-.060,.060);
  /* planks with a dark gap between them, and a little grain */
  box(1.500,1.020,0x5a3413,0,0,0,.060);[0xb77f48,0xad7741,0xc08a52,0xa9713b].forEach((c,i)=>{const y=-.383+i*.255;box(1.500,.225,c,0,y,.055,.015,0);for(let k=0;k<4;k++)box(.160+.050*(k%3),.020,shade(c,.820),-.520+k*.340+.060*(i%2),y+[-.060,.040,-.020,.070][(k+i)%4],.066,.006,0)});
  for(const y of [-.490,.490])box(1.600,.100,0xffc21f,0,y,.030,.060,.040);for(const x of [-.750,.750])box(.100,1.080,0xffc21f,x,0,.032,.060,.040);
  const k=.920,at=(x,y)=>[-.240+x*k,-.060+y*k];box(.138,.184,0xffc21f,...at(-.120,.300),.075,.040);box(.331,.184,0xfff0cf,...at(-.070,.130),.075,.050);cut([[-.405,.028],[.478,.028],[.313,-.202],[-.313,-.202]],0xd8412f,-.240,-.060,.085,.060);for(const x of [-.150,.010])box(.064,.064,0x24506e,...at(x,.130),.127,.010,0);
  cut([[0,.344],[.292,.034],[.120,.034],[.120,-.327],[-.120,-.327],[-.120,.034],[-.292,.034]],0x63d832,.440,0,.085,.060);return o},
  yardSign=()=>mould('yardsign',()=>{const o=new T3.Group(),f=signFace();f.rotation.x=-1.020;f.position.set(0,.680,-.130);o.add(f);return o});
/* the arrow in the round */
const raised=()=>{const o=new T3.Group(),u=.085,s=new T3.Shape();[[0,8],[3.500,4.500],[1.500,4.500],[1.500,0],[-1.500,0],[-1.500,4.500],[-3.500,4.500]].forEach(([x,y],i)=>s[i?'lineTo':'moveTo'](x*u,(y-4)*u));const g=new T3.ExtrudeGeometry(s,{depth:.140,bevelEnabled:false});g.translate(0,0,-.070);const a=lined(g,lam(0x63cf34,{emissive:0x1c5a10}),1.220,1.170,1.600);a.rotation.x=-.700;o.add(a);o.visible=false;return o};
for(const P of PORTS.filter(P=>P.kind==='yard')){const y=yardSet(PAINTS[0][1]),[x,z]=P.spot(.840,0),[sx,sz]=P.spot(-.330,-.250),sign=yardSign(),up=raised(),k=Math.min(1,(P.n*P.gap/2+.085)/1.715);y.o.position.set(x,DECK,z);y.o.rotation.y=P.turn;y.o.scale.setScalar(k);sign.position.set(sx,.080,sz);
  const sparks=new T3.InstancedMesh(new T3.BoxGeometry(1,1,1),new T3.MeshBasicMaterial({color:0xffd84a}),10);sparks.frustumCulled=false;sparks.visible=false;y.o.add(sparks);scene.add(y.o,sign,up);BOARDS.push(sign,up);YARDS.push(Object.assign(y,{P,up,sparks,k,lag:YARDS.length*9+4,lap:-1}))}
const glint0=new T3.Object3D();
/* each frame. Somebody who has asked for less movement sees a crane at rest */
function yards(dt){docks(dt);for(const y of YARDS){const R=ROUND2,T=CALM?(R.lift[2]+R.drop[2])/2:clock+y.lag,t=T%R.all,lap=Math.floor(T/R.all);if(CALM&&y.lap===lap)continue;if(y.lap!==lap){y.lap=lap;y.paintM.color.set(PAINTS[(lap+YARDS.indexOf(y)*2)%8][1])}yardPose(y,t);
    const n=R.drop.findIndex(d=>t>d&&t<d+.700);y.sparks.visible=n>=0;if(n>=0){const f=(t-R.drop[n])/.700,{to}=FITTINGS[n];for(let i=0;i<10;i++){const a=i*2.400+n,v=.300+.250*((i*7)%5)/4;glint0.position.set(Math.cos(a)*v*(.300+f),STOCKS+to[1]+.080+(1.500*f-1.900*f*f)*v*1.300,SLIPZ+to[0]+Math.sin(a)*v*(.300+f));glint0.scale.setScalar(.055*(1-f*.700));glint0.updateMatrix();y.sparks.setMatrixAt(i,glint0.matrix)}y.sparks.instanceMatrix.needsUpdate=true}
    const f=(t-R.done-.150)/2.400;y.up.visible=f>0&&f<1;if(y.up.visible){const [x,z]=y.P.spot(.840,SLIPZ*y.k),s=Math.min(1,f*7),q=ease(s)+.250*Math.sin(PI*s);y.up.position.set(x,1.250+.750*ease(f),z);y.up.scale.setScalar(Math.max(.001,q*Math.min(1,(1-f)*6)))}}}

/* ---------- the dry docks: one to a berth. Empty, a dock stands open and full of water. When a ship is in, the gate swings up behind it and the water runs out until it sits on its blocks; before it sails, the water comes back and the gate drops ---------- */
/* PITDEEP: how far down the floor is, SINKS: how far a ship goes down with the water. The dock lies between IN0 and IN1, and WIDE to each side of its middle */
const PITDEEP=.480,SINKS=.310,IN0=1.080,IN1=3.400,WIDE=.495,/* seconds for the gate, and for the water */SWING=.450,DRAIN=1.050,BASINS=[];
/* the hole: drawn straight after the sea, it says that nothing is there yet, so that whatever is below the sea shows inside it and nowhere else */
const holeM=new T3.ShaderMaterial({colorWrite:false,depthFunc:T3.AlwaysDepth,vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z=gl_Position.w*.99999;}',fragmentShader:'void main(){gl_FragColor=vec4(1.);}'});
function pit(){const o=new T3.Group(),box=(x,y,z,l,h,w,c)=>{const q=mesh(new T3.BoxGeometry(l,h,w),lam(c));q.position.set(x,y,z);o.add(q)},mid=(IN0+IN1)/2,l=IN1-IN0;
  /* a floor of old planks laid across the dock, no two quite alike: a nail or two at each end, a knot here and there, a newer board let in, and dark wet wood down each side where the water runs off */
  box(mid,-PITDEEP-.060,0,l,.060,WIDE*2,0x2e2117);const n=17,step=l/n;for(let i=0;i<n;i++){const x=IN0+(i+.500)*step,fresh=i===6||i===13,c=fresh?0xd0a066:[0x9a6c40,0x8a5e36,0xa87a4a,0x94683c,0x805631][i*3%5];box(x,-PITDEEP-.025,0,step-.022,.050,WIDE*2-.010,c);
    for(const s of [-1,1]){box(x,-PITDEEP+.002,s*(WIDE-.070),step-.022,.006,.130,shade(c,.620));for(const e of i%2?[0]:[-.028,.028])box(x+e,-PITDEEP+.008,s*(WIDE-.170),.022,.010,.022,fresh?0xe8eef0:0x2b2018)}
    if(i%4===1)box(x,-PITDEEP+.003,(i%3-1)*.200+.060,.050,.008,.070,shade(c,.550));if(i%5===2)box(x+.020,-PITDEEP+.003,-.140,.024,.008,.200,shade(c,.740))}
  /* an iron strap along each side holds the boards down */
  for(const s of [-1,1]){box(mid,-PITDEEP+.012,s*.300,l,.014,.040,0x55636c);for(let i=0;i<7;i++)box(IN0+.200+i*.330,-PITDEEP+.022,s*.300,.036,.012,.036,0xb4c1c6)}
  /* walls in three steps of stone, green with weed as high as the water comes */
  for(const s of [-1,1]){for(const [y,h,c] of [[-.390,.180,0x6f7a5c],[-.210,.180,0x7d8a62],[-.060,.120,0x9aa07c]])box(mid,y,s*(WIDE+.020),l,h-.012,.040,c);box(mid,-.250,s*(WIDE+.034),l,.520,.040,0x3f4238)}
  box(IN0-.020,-.240,0,.040,.520,WIDE*2,0x3b3d38);box(IN1+.020,-.260,0,.040,.480,WIDE*2,0x5d6d78);
  /* the blocks that the keel comes down on */
  for(let i=0;i<6;i++){box(1.500+i*.340,-PITDEEP+.050,0,.130,.100,.480,0x9a6238);box(1.500+i*.340,-PITDEEP+.130,0,.110,.070,.180,0xc98f56)}return o}
/* the gate: a ribbed steel flap with a striped top, hinged along its foot below the water */
function flap0(){const o=new T3.Group(),box=(x,y,z,l,h,w,c,e)=>{const q=e?lined(new T3.BoxGeometry(l,h,w),lam(c),1+e/l,1+e/h,1+e/w):mesh(new T3.BoxGeometry(l,h,w),lam(c));q.position.set(x,y,z);o.add(q)};box(0,.260,0,.070,.520,WIDE*2-.020,0x6d8795,.040);for(let i=0;i<5;i++)box(.044,.250,-.360+i*.180,.030,.440,.040,0x4b626e);
  box(0,.545,0,.120,.070,WIDE*2-.010,0xffc21f,.045);for(let i=0;i<4;i++)box(0,.546,-.360+i*.240,.124,.074,.090,0x23303a);return o}
/* this scrap of sea is painted from the same picture, at the same place, as the sea round it */
const poolG=(P,v,long,wide=120)=>{const p=[],uv=[];for(const [x,z] of [[IN0,-WIDE],[IN0,WIDE],[IN1,WIDE],[IN1,-WIDE]]){const [X,Z]=P.spot(x,z+v);p.push(X,0,Z);uv.push(X/wide+.500,.500-Z/long)}const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(p,3));g.setAttribute('normal',new T3.Float32BufferAttribute([0,1,0,0,1,0,0,1,0,0,1,0],3));g.setAttribute('uv',new T3.Float32BufferAttribute(uv,2));g.setIndex([0,1,2,0,2,3]);return g};
const LAMPR=new T3.MeshBasicMaterial({color:0xff4a35}),LAMPG=new T3.MeshBasicMaterial({color:0x6bf04a});
for(const P of PORTS.filter(P=>P.dry))P.rows.forEach((row,slot)=>{const v=row*P.gap,o=new T3.Group(),below=mould('pit',pit),gate=mould('gate',flap0),g=poolG(P,v,120*LONG),hole=new T3.Mesh(g,holeM),pool=mesh(g,water.material,false),bulb=new T3.Mesh(new T3.BoxGeometry(.095,.075,.095),LAMPG),lamp=lined(new T3.BoxGeometry(.070,.150,.070),lam(0x23303a),1.500,1.200,1.500),
    suds=new T3.InstancedMesh(new T3.BoxGeometry(1,1,1),new T3.MeshBasicMaterial({color:0xffffff}),16),[x,z]=P.spot(0,v);o.position.set(x,0,z);o.rotation.y=P.turn;gate.position.set(IN1+.060,-.240,0);lamp.position.set(IN1-.330,DECK+.070,WIDE+.085);bulb.position.set(IN1-.330,DECK+.180,WIDE+.085);o.add(below,gate,lamp,bulb);
    hole.renderOrder=-2;pool.renderOrder=-1.900;/* everything that colours the sea outside colours this too: the shallows, and the oil if there is any */[[poolG(P,v,shoalM.userData.long,17),shoalM],...SLICK?[[g,SLICK.sheet]]:[]].forEach(([g,m],i)=>{const q=new T3.Mesh(g,m);q.position.y=.003*(i+1);q.receiveShadow=true;q.renderOrder=-1.800+i*.100;pool.add(q)});hole.position.y=.006;suds.frustumCulled=false;scene.add(o,hole,pool,suds);BASINS.push({P,slot,v,below,gate,hole,pool,bulb,suds,full:1,shut:0,busy:0})});
const basinOf=b=>b.port==null?null:BASINS.find(q=>q.P===PORTS[b.port]&&q.slot===b.slot),
  /* the ship in a dock, once it has come to rest there; one that is about to sail no longer counts, so that the water comes in */
  lodger=q=>G.boats.find(b=>{if(b.gone||b.port==null||PORTS[b.port]!==q.P||b.slot!==q.slot||q.busy||picked===b)return false;const m=models[b.id],[x,z]=[m.position.x,m.position.z],to=dockAt(q.P,b);return m.visible&&Math.hypot(x-to.x,z-to.z)<(q.held?.400:.060)&&(q.held||m.position.y<.200)});
/* all of them as they ought to be, at once: a game has just been laid out */
function settleDocks(){for(const q of BASINS){q.busy=0;const in0=G.boats.some(b=>!b.gone&&basinOf(b)===q);q.held=in0;q.full=in0?0:1;q.shut=in0?1:0}docks(0)}
function docks(dt){if(!BASINS.length)return;for(const m of models)m.dry=0;const quick=CALM?3:1;
  for(const q of BASINS){const was=q.full,b=lodger(q);q.held=!!b;
    if(b){if(q.shut<1){if(!q.shut)play('slosh',.500);q.shut=Math.min(1,q.shut+dt/SWING*quick);if(q.shut===1){const [x,z]=q.P.spot(IN1+.150,q.v);splash({x,z},.200);play('slosh',.900)}}else q.full=Math.max(0,q.full-dt/DRAIN*quick)}
    else if(q.full<1){if(!q.full)play('slosh',.900);q.full=Math.min(1,q.full+dt/DRAIN*quick*1.300)}else if(q.shut>0){if(q.shut===1){const [x,z]=q.P.spot(IN1+.300,q.v);splash({x,z},.260)}q.shut=Math.max(0,q.shut-dt/SWING*quick)}
    const wet=q.full,y=-PITDEEP*(1-wet),open=wet<1;q.below.visible=q.hole.visible=open;q.pool.visible=open&&wet>0;q.pool.position.y=y;q.gate.rotation.z=-1.900*(1-ease(q.shut));q.gate.visible=q.shut>0;q.bulb.material=q.shut?LAMPR:LAMPG;
    /* whoever has this berth goes down with the water, but no further than the blocks */
    const own=G.boats.find(b=>!b.gone&&basinOf(b)===q),m=own&&models[own.id];if(m){m.dry=Math.min(SINKS,-y)/BS;if(!air.has(own.id))m.halo.position.y=.030-m.dry}
    /* foam turning on the water while it rises or falls, and a jet pumped out over the gate while it falls */
    q.suds.visible=open&&wet>0&&was!==wet;if(q.suds.visible){for(let i=0;i<16;i++){const a=i*2.400+clock*(1.500+(i%3)*.500),f=((i*7)%16)/16,[x,z]=q.P.spot((IN0+IN1)/2+.300+.850*f*Math.cos(a),q.v+(i%2?1:-1)*(WIDE-.070-.080*f*Math.abs(Math.sin(a))));glint0.position.set((Math.floor(x*16)+.500)/16,y+.012,(Math.floor(z*16)+.500)/16);glint0.scale.set(i%3?.0625:.125,.012,.0625);glint0.updateMatrix();q.suds.setMatrixAt(i,glint0.matrix)}q.suds.instanceMatrix.needsUpdate=true;
      if(wet<was&&!CALM&&Math.random()<dt*40){const s=Math.random()<.5?-1:1,[x,z]=q.P.spot(IN1+.100,q.v+s*.250),v=.700+Math.random()*.500;fleck(x,.180,z,q.P.ox*v,.600+Math.random()*.500,q.P.oz*v,1.200,.060+Math.random()*.050)}}}}
/* wait for a ship's dock to fill and open, or to shut and drain. What it waits for goes on by itself, each frame */
async function letOut(b){const q=basinOf(b);if(!q)return;q.busy=1;const ms=((1-q.full)*DRAIN/1.300+q.shut*SWING)*1000/(CALM?3:1);await wait(ms+40);q.busy=0}
async function shutIn(b){const q=basinOf(b);if(q)await wait((SWING+DRAIN)*1000/(CALM?3:1)+40)}
