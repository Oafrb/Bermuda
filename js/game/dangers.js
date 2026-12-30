/* pirates: a black-sailed ship with a raised stern, guns along the side, and the skull and bones on her mainsail */
const corsair=new T3.Group(),SAILS=[];let bound=0;{const wood=lam(0x5a3519),pale=lam(0x9a6a3a),rail=lam(0x3a2110),gold=lam(0xe0a52e),iron=lam(0x1a1c22),add=(q,x,y,z)=>{q.position.set(x,y,z);corsair.add(q);return q},box=(w,h,d,m,x,y,z,k)=>add(k?lined(new T3.BoxGeometry(w,h,d),m,...k):mesh(new T3.BoxGeometry(w,h,d),m),x,y,z);
  add(lined(hullOf(hullPath,1.640,.660,.340,.200),wood,1.090,1.180,1.220),0,0,0);
  const deck=new T3.Shape();hullPath(deck,1.380,.480);const dg=new T3.ShapeGeometry(deck,4);dg.rotateX(-PI/2);add(mesh(dg,pale),-.020,.352,0);for(const z of [-.120,0,.120])box(1.000,.006,.016,rail,-.080,.356,z);
  /* the stern castle, its lit windows and lantern */
  box(.400,.200,.560,wood,-.600,.430,0,[1.140,1.120,1.120]);box(.330,.020,.460,pale,-.590,.540,0);for(const z of [-.250,.250])box(.400,.070,.040,gold,-.600,.565,z);box(.040,.070,.520,gold,-.790,.565,0);for(const z of [-.160,0,.160])add(mesh(new T3.BoxGeometry(.020,.090,.090),new T3.MeshBasicMaterial({color:0xffd766})),-.812,.420,z);
  add(lined(new T3.BoxGeometry(.090,.120,.090),new T3.MeshBasicMaterial({color:0xffc23e}),1.500,1.350,1.500),-.830,.690,0);
  /* guns, a hatch, and the spar over the bow */
  for(const k of [-1,1])for(const x of [-.260,-.020,.220]){const c=add(mesh(new T3.CylinderGeometry(.034,.044,.200,7),iron),x,.300,k*.360);c.rotation.x=PI/2}
  box(.200,.040,.200,rail,.330,.370,0);{const c=add(mesh(new T3.CylinderGeometry(.018,.032,.620,6),rail),.960,.560,0);c.rotation.z=-1.150}
    bake(corsair);
  /* sails: a grid of cloth, bellied by the wind, with a worn hem; the big one carries the mark */
  const cloth=big=>{const W=big?64:44,H=big?54:36,c=sheet(W,H),g=c.getContext('2d'),R=(x,y)=>{const f=Math.sin(x*12.989+y*78.233)*43758.545;return f-Math.floor(f)};
    for(let x=0;x<W;x++){const hem=Math.floor(3.500*R(x>>2,big?3:8)+1.500*Math.sin(x*.500));for(let y=0;y<H-Math.max(0,hem);y++){const e=x<2||x>W-3||y<2||y>H-Math.max(0,hem)-3,seam=x%(big?13:11)===0,n=R(x>>1,y>>1);g.fillStyle=e?'#0b0d12':seam?'#1c1f27':n>.880?'#3a3f4b':n<.120?'#23262f':'#2d313b';g.fillRect(x,y,1,1)}}
    if(big){const dot=(x,y,k)=>{g.fillStyle=k;g.fillRect(Math.round(x),Math.round(y),1,1)},bone='#f6ecd0',disc=(x,y,q,k)=>{for(let j=-q;j<=q;j++)for(let i=-q;i<=q;i++)if(i*i+j*j<=q*q+.600)dot(x+i,y+j,k)};
      for(const [k,f] of [['#0b0d12',1],[bone,0]])for(const d of [-1,1]){for(let t=-17;t<=17;t+=.500)disc(32+t*d,33+t*.600,1+f,k);for(const e of [-1,1])for(const [a,b] of [[1,-2],[2,2]])disc(32+e*(17+a)*d,33+e*(10.200+b),2+f,k)}
      const face=['...wwwwwwwww...','..wwwwwwwwwww..','.wwwwwwwwwwwww.','wwwwwwwwwwwwwww','wwwwwwwwwwwwwww','wwwwwwwwwwwwwww','wwkkkkwwwkkkkww','wkkkkkwwwkkkkkw','wkkkkkwwwkkkkkw','wwkkkwwkwwkkkww','.wwwwwkkkwwwww.','..wwwwwwwwwww..','...wwwwwwwww...','...wkwkwkwkw...','...wkwkwkwkw...','....wwwwwww....'],on=(x,y)=>!!face[y]&&!!face[y][x]&&face[y][x]!=='.';
      const u=1.400,w=21,h=22;for(let y=-2;y<h+2;y++)for(let x=-2;x<w+2;x++){const a=Math.floor(x/u),b=Math.floor(y/u);if(on(a,b))dot(22+x,9+y,face[b][a]==='w'?bone:'#0b0d12');else if([[2,0],[-2,0],[0,2],[0,-2]].some(([i,j])=>on(Math.floor((x+i)/u),Math.floor((y+j)/u))))dot(22+x,9+y,'#0b0d12')}}
    const t=new T3.CanvasTexture(c);t.magFilter=t.minFilter=T3.NearestFilter;t.generateMipmaps=false;return t};
  for(const [x,y,w,h,lean,big] of [[.420,.480,.940,.760,.620,0],[-.130,.520,1.400,1.080,.700,1]]){const g=new T3.PlaneGeometry(w,h,8,8),m=new T3.Mesh(g,new T3.MeshLambertMaterial({map:cloth(big),side:T3.DoubleSide,alphaTest:.500})),yard=mesh(new T3.CylinderGeometry(.030,.030,w*1.080,6),lam(0x3a2110)),o=new T3.Group();g.rotateY(PI/2);g.translate(0,h/2,0);m.castShadow=true;yard.rotation.x=PI/2;yard.position.y=h;const foot=yard.clone();foot.position.y=.010;foot.scale.setScalar(.800);const mast=mesh(new T3.CylinderGeometry(.024,.040,h+.420,7),lam(0x3a2110)),tub=big&&lined(new T3.CylinderGeometry(.110,.080,.110,8),lam(0x9a6a3a),1.250,1.200,1.250);mast.position.set(-.090,h/2,0);if(tub){tub.position.set(-.120,h+.130,0);o.add(tub)}o.add(m,yard,foot,mast);o.position.set(x,y,0);o.rotation.z=lean;corsair.add(o);SAILS.push({g,w,h,base:g.attributes.position.array.slice(),k:big?0:1.700,big})}
  {const g=new T3.PlaneGeometry(.420,.200,6,1);g.translate(-.210,0,0);const m=new T3.Mesh(g,new T3.MeshBasicMaterial({color:0xd22a1c,side:T3.DoubleSide}));m.position.set(-1.060,1.560,0);m.rotation.x=-.900;corsair.add(m);SAILS.push({g,flag:1,base:g.attributes.position.array.slice(),k:.600})}
  corsair.scale.setScalar(1.300);}
const CREW=[...Array(CREWS)].map((_,k)=>{const c=k?corsair.clone(true):corsair;scene.add(c);return c}),raider=at=>CREW[Math.max(0,G.pirate.findIndex(k=>LOOP[k].i===at))]||corsair;
/* the wind in the cloth: a full belly that swells and slackens, and a ripple running down to the hem */
function flap(){const t=CALM?0:clock,gust=1+.140*Math.sin(t*.900)+.080*Math.sin(t*2.300+1)+.250*dusk.value;for(const {g,w,h,base,k,flag} of SAILS){const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=base[i*3],y=base[i*3+1],z=base[i*3+2];
    if(flag){const u=-x/.420;p.setY(i,y+.060*u*Math.sin(t*7-u*5));p.setZ(i,z+.090*u*Math.sin(t*6-u*4+1));continue}
    const u=z/w*2,v=y/h,belly=(1-u*u*.850)*Math.sin(PI*(.120+.800*v));p.setX(i,x+.230*w*belly*gust+.030*(1-v)*Math.sin(t*5.200+v*6+u*2.500+k));p.setY(i,y+.035*(1-v)*(1-u*u)*h);p.setZ(i,z*(1-.070*Math.sin(PI*v)))}
  p.needsUpdate=true;g.computeVertexNormals()}}
/* it stands on its step, or draws alongside, towards open water, when a ship is on the same one */
function prowl(dt){CREW.forEach((c,k)=>{const q=LOOP[G.pirate[k]];if(!q)return;const e=1-Math.exp(-dt*8),p=c.position;let x=q.x,z=q.z;if(c.userData.fresh!==G.boats){c.userData.fresh=G.boats;p.set(x,0,z)}if(G.boats.some(b=>b.port==null&&b.at===q.i)){const u=BAY?BAY.x-x:Math.abs(x)<1?1:-x,v=BAY?BAY.z-z:0,d=Math.hypot(u,v)||1;x+=u/d*1.350;z+=v/d*1.350}
  p.set(p.x+(x-p.x)*e,.030*Math.sin(clock*2+k)+bound,p.z+(z-p.z)*e);let d=(q.r-c.rotation.y)%(2*PI);if(d>PI)d-=2*PI;if(d<-PI)d+=2*PI;c.rotation.set(.050*Math.sin(clock*1.600+k),c.rotation.y+d*e,0)})}
async function creep(){if(!CREWS)return;G.pirate=G.pirate.map(k=>(k+1)%LOOP.length);play('creep');await tween(320,t=>bound=Math.sin(t*PI)*.600);await wait(40)}

/* the police: white patrol boats with a blue band, a lamp of each colour turning on the roof, and a searchlight at the bow */
const COPS=[...Array(POLICE)].map(()=>{const c=new T3.Group(),o=mould('cop',()=>{const o=new T3.Group(),box=(w,h,d,k,x,y,z,...e)=>{const q=e.length?lined(new T3.BoxGeometry(w,h,d),lam(k),...e):mesh(new T3.BoxGeometry(w,h,d),lam(k));q.position.set(x,y,z);o.add(q)};
    o.add(lined(hullOf(hullPath,1.620,.620,.300,.250),lam(0xf7f9fb),1.100,1.200,1.240));for(const z of [-1,1]){box(.900,.110,.030,0x1d4fc4,-.180,.190,z*.294);box(.120,.110,.032,0xd8321c,.330,.190,z*.294)}
    box(.620,.260,.400,0x1b3a78,-.220,.430,0,1.120,1.140,1.160);box(.660,.040,.440,0xf7f9fb,-.220,.575,0);box(.020,.130,.330,0x9fd8ee,.100,.450,0);for(const z of [-1,1])box(.420,.120,.012,0x9fd8ee,-.200,.450,z*.204);
    box(.060,.220,.060,0x24384a,.440,.440,0);box(.170,.150,.170,0x24384a,.440,.590,0,1.200,1.200,1.200);box(.030,.340,.030,0x24384a,-.480,.740,0);return o});
  c.add(o);const lens0=new T3.Mesh(new T3.BoxGeometry(.030,.110,.120),new T3.MeshBasicMaterial({color:0xfff6c8}));lens0.position.set(.540,.590,0);c.add(lens0);
  c.userData.flash=[[0xff3524,-.095],[0x3f8cff,.095]].map(([k,z])=>{const q=new T3.Mesh(new T3.BoxGeometry(.130,.110,.160),new T3.MeshBasicMaterial({color:k}));q.position.set(-.180,.650,z);c.add(q);return q});c.scale.setScalar(1.300);scene.add(c);return c});
const glare=()=>G.cops.flatMap(c=>c.gone?[]:c.to),spotlit=o=>o.port==null&&glare().includes(o.path[o.path.length-1]),
  /* the police see as far as the next step on every side: a ship that ends its sail there, or right on top of them, is caught at once */watched=at=>G.cops.some(c=>!c.gone&&(c.at===at||NEXT[c.at].includes(at)||NEXT[at].includes(c.at))),hailed=o=>o.port==null&&watched(o.path[o.path.length-1]);
/* each frame: the boats ride the swell and ease from step to step, and their roof lamps take turns */
function beat1(dt){COPS.forEach((c,k)=>{const q=G.cops[k];if(!q){c.visible=false;return}if(q.gone){c.userData.set=0;if(!c.userData.held)c.visible=false;return}if(c.userData.held)return;c.visible=true;const s=STEP[q.at],p=c.position,e=1-Math.exp(-dt*7),first=!c.userData.set,go=q.to.length&&q.to[0]!==q.at&&STEP[q.to[0]],r=go?Math.atan2(s.z-go.z,go.x-s.x):s.r/* the bow points down the beam */;let x=s.x,z=s.z;if(G.boats.some(b=>!b.gone&&b.port==null&&b.at===q.at)){x+=Math.sin(s.r)*1.150;z+=Math.cos(s.r)*1.150}
    c.scale.setScalar(1.300);if(first){c.userData.set=1;p.set(x,0,z);c.rotation.y=r}p.set(p.x+(x-p.x)*e,.030*Math.sin(clock*2.200+k*2),p.z+(z-p.z)*e);c.rotation.set(.060*Math.sin(clock*1.700+k),c.rotation.y+turnTo2(c.rotation.y,r)*e,.030*Math.sin(clock*2.300+k));
    c.userData.flash.forEach((m,i)=>m.scale.setScalar(CALM||Math.floor(clock*3+k*.500)%2===i?1:.550))})}

/* the great white: grey above and white below, in three pieces that swing behind one another as it swims, with a jaw that drops open */
const JAWS=SHARK?(()=>{const o=new T3.Group(),GREY=0x7b90a2,PALE1=0xf3f1e6,DEEP=0x5b6f80,
    /* rings along the body, each [x, half its width, its top, its bottom], skinned with flat panels: grey down to the line, white under it */
    loft=(rings,line=-.020)=>{const n=12,p=[],c=[],a=new T3.Color(GREY),w=new T3.Color(PALE1),at=(r,i)=>{const t=i/n*2*PI,s=Math.cos(t);return[r[0],s>0?s*r[2]:-s*r[3],Math.sin(t)*r[1]]},tri=(...q)=>{const y=(q[0][1]+q[1][1]+q[2][1])/3,k=y>line?a:w;for(const v of q){p.push(...v);c.push(k.r,k.g,k.b)}};
      for(let j=1;j<rings.length;j++)for(let i=0;i<n;i++){const A=at(rings[j-1],i),B=at(rings[j-1],i+1),C=at(rings[j],i),D=at(rings[j],i+1);tri(A,B,C);tri(B,D,C)}
      const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(p,3));g.setAttribute('color',new T3.Float32BufferAttribute(c,3));g.computeVertexNormals();return g},
    skin=()=>new T3.MeshLambertMaterial({color:0xffffff,vertexColors:true}),
    /* a fin: a flat shape, given a little thickness */
    fin=(pts,k,d=.050)=>{const s=new T3.Shape();pts.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));const g=new T3.ExtrudeGeometry(s,{depth:d,bevelEnabled:false});g.translate(0,0,-d/2);return lined(g,lam(k),1.140,1.120,2)},
    put1=(to,q,x=0,y=0,z=0)=>{q.position.set(x,y,z);to.add(q);return q},rear=new T3.Group(),tail=new T3.Group(),jaw=new T3.Group();
  put1(o,lined(loft([[-.400,.230,.230,-.210],[-.100,.300,.280,-.270],[.200,.300,.270,-.250],[.450,.255,.230,-.120],[.700,.170,.170,-.030],[.900,.060,.075,.010],[.930,.010,.050,.030]]),skin(),1.050,1.080,1.120));
  put1(o,fin([[-.260,0],[.180,0],[-.140,.440],[-.240,.430]],DEEP,.060),-.040,.230,0);
  for(const s of [-1,1]){const f=put1(o,fin([[-.120,0],[.170,0],[-.170,.560],[-.260,.540]],DEEP),.120,-.060,s*.240);f.rotation.x=s*(PI/2-.120);
    put1(o,mesh(new T3.SphereGeometry(.042,8,6),new T3.MeshBasicMaterial({color:0x0b1118}),false),.560,.090,s*.205);for(let i=0;i<3;i++){const q=put1(o,mesh(new T3.BoxGeometry(.020,.130,.012),new T3.MeshBasicMaterial({color:0x2c3a46}),false),.300-i*.065,.020,s*.296);q.rotation.z=.150}}
  /* the mouth: red inside, a row of teeth above and one below */
  const gum=new T3.MeshBasicMaterial({color:0xa3262a}),tooth=new T3.MeshBasicMaterial({color:0xffffff}),teeth=(to,y,up)=>{for(let i=0;i<9;i++){const t=(i-4)/4*1.250,q=put1(to,new T3.Mesh(new T3.ConeGeometry(.026,.085,4),tooth),.500+.240*Math.cos(t),y,.185*Math.sin(t));if(!up)q.rotation.x=PI}};
  {const q=put1(o,new T3.Mesh(new T3.SphereGeometry(1,10,6),gum),.500,-.020,0);q.scale.set(.270,.035,.180)}teeth(o,-.060);
  jaw.add(lined(loft([[0,.235,.010,-.130],[.200,.205,.010,-.110],[.360,.120,.010,-.070],[.430,.020,.010,-.020]],.200),skin(),1.060,1.150,1.120));{const q=put1(jaw,new T3.Mesh(new T3.SphereGeometry(1,10,6),gum),.190,.010,0);q.scale.set(.210,.030,.165)}teeth(put1(jaw,new T3.Group(),-.340,0,0),.045,1);put1(o,jaw,.330,-.075,0);
  rear.add(lined(loft([[.040,.235,.230,-.215],[-.250,.160,.165,-.140],[-.520,.070,.085,-.060]]),skin(),1.050,1.080,1.140));put1(rear,fin([[-.060,0],[.060,0],[-.090,.110]],DEEP,.040),-.300,.130,0);put1(o,rear,-.380,0,0);
  tail.add(fin([[.090,-.060],[.090,.060],[-.260,.470],[-.330,.440],[-.170,.020],[-.270,-.260],[-.200,-.290]],DEEP));put1(rear,tail,-.500,.010,0);
  o.scale.setScalar(1.250);scene.add(o);
  /* how it moves: w is how hard it swims, open how wide its mouth is */
  let was=0;const swim=(dt,w,open)=>{was+=dt*(2.400+5*w);const a=CALM?.060:.120+.200*w;rear.rotation.y=a*Math.sin(was);tail.rotation.y=a*1.700*Math.sin(was-.900);jaw.rotation.z=-.850*open};return{o,swim,held:0,set:0,want:0,open:0}})():null;
/* it reaches as far as the next step on every side: a ship at sea there may be gone by the end of the go */
const stalked=at=>{const s=G.shark;return s!=null&&(s===at||NEXT[s].includes(at)||NEXT[at].includes(s))},preyed=o=>o.port==null&&stalked(o.path[o.path.length-1]);
/* each frame: it glides from step to step with its back and fin above the water, and leaves a thin line of foam */
function glide1(dt){if(!JAWS)return;const {o}=JAWS;if(JAWS.held){JAWS.swim(dt,JAWS.want,JAWS.open);return}if(G.shark==null){o.visible=false;return}o.visible=true;const s=STEP[G.shark],p=o.position,near=G.boats.some(b=>!b.gone&&b.port==null&&b.at===G.shark),x=s.x+(near?Math.sin(s.r)*1.200:0),z=s.z+(near?Math.cos(s.r)*1.200:0);
  if(!JAWS.set){JAWS.set=1;p.set(x,0,z);o.rotation.set(0,s.r,0)}const e=1-Math.exp(-dt*2.600),dx=(x-p.x)*e,dz=(z-p.z)*e,far=Math.hypot(x-p.x,z-p.z),w=clamp(far/1.500,0,1),r=far>.350?Math.atan2(-(z-p.z),x-p.x):s.r;
  p.set(p.x+dx,.060+(CALM?0:.035*Math.sin(clock*1.500)),p.z+dz);o.rotation.set(CALM?0:.050*Math.sin(clock*1.100),o.rotation.y+turnTo2(o.rotation.y,r)*(1-Math.exp(-dt*4)),0);JAWS.swim(dt,w,0);
  if(!CALM&&Math.random()<dt*(2+16*w)){const a=o.rotation.y,l=-1.050+Math.random()*.500,j=(Math.random()-.5)*.300;fleck(p.x+Math.cos(a)*l+Math.sin(a)*j,.055,p.z-Math.sin(a)*l+Math.cos(a)*j,(Math.random()-.5)*.200,0,(Math.random()-.5)*.200,.700+Math.random()*.500,.060+Math.random()*.050,1)}}
/* where it goes next, and which ship it goes for, if any: chance in a local game, the referee's word in a friends' game */
let prey=()=>{const near=G.boats.filter(b=>!b.gone&&b.port==null&&stalked(b.at)),bite=near.length&&Math.random()<BITE?near[rnd(near.length)]:null,from=bite?bite.at:G.shark,ways=NEXT[from].filter(x=>!shut(x));return{bite:bite?bite.id:null,to:ways.length?ways[rnd(ways.length)]:from}};
/* after every go the shark may sink a ship within its reach, and then it swims on a step */
async function hunt(){if(!SHARK)return;const it=net?await net.next('shark'):prey();if(it.bite!==null)await lunge(G.boats[it.bite]);G.shark=it.to;await wait(it.bite!==null?500:220)}
/* the attack: it comes round the ship with its fin up, goes under, and bursts out from below with its jaws wide. The ship goes down with it */
async function lunge(b){const you=who(b.p)==='You',m=models[b.id],{o}=JAWS,p=m.position.clone(),r=m.rotation.y,a=o.position.clone(),r0=o.rotation.y,near=Math.atan2(a.z-p.z,a.x-p.x),R=1.350;JAWS.held=1;JAWS.want=1;play('shark');shout('Shark!');
  /* once round the ship */
  await tween(1500,t=>{const c=near+t*PI*1.700,e=ease(Math.min(1,t*2.500)),x=p.x+R*Math.cos(c),z=p.z+R*Math.sin(c);o.position.set(a.x+(x-a.x)*e,.060-Math.max(0,t-.750)*3.200,a.z+(z-a.z)*e);o.rotation.set(0,r0+turnTo2(r0,-c-PI/2)*e,-Math.max(0,t-.750)*1.200)});
  o.visible=false;await wait(320);
  /* up through the water, beside the hull */
  const side=r+PI/2,sx=Math.cos(side)*.520,sz=-Math.sin(side)*.520;o.visible=true;JAWS.want=.300;play('bite');drops(p.x,p.z,CALM?8:34,1.500);wash(p.x,p.z,.600);let shut1=0;
  await tween(620,t=>{const u=1-(1-t)**3;JAWS.open=t<.550?1:Math.max(0,1-(t-.550)*5);if(t>.600&&!shut1){shut1=1;play('knock',16);drops(p.x,p.z,10,1)}o.position.set(p.x+sx*(1-u*.300),-1.500+2.050*u,p.z+sz*(1-u*.300));o.rotation.set(0,side+PI,1.050-.500*t);m.position.y=p.y+.300*Math.sin(t*PI*.700);m.rotation.set(.450*u,r,.250*Math.sin(t*PI*3)*(1-t))});
  /* and down together */
  if(b.hold.length){b.hold=[];stow(b)}play('sink');shout(you?'The shark sinks your ship!':`The shark sinks ${who(b.p)}’s ship`);const y0=m.position.y;await tween(1300,t=>{const e=t*t;o.position.y=.550-2.200*e;o.rotation.z=.550-1.500*t;m.position.y=y0-1.900*e;m.rotation.set(.450+.500*e,r+.500*e,.900*e)});splash(p);wash(p.x,p.z,.300);
  const s=STEP[b.at];b.at=-9;b.gone=SUNK;b.fresh=true;b.sunk=true;b.prev=-1;b.log=[];m.visible=false;m.rotation.set(0,0,0);chips();await wait(700);
  /* it comes up again where the ship was */
  o.position.set(s.x,-.700,s.z);o.rotation.set(0,s.r,0);JAWS.open=JAWS.held=0;shout('')}
