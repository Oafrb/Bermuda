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
function prowl(dt){CREW.forEach((c,k)=>{const q=LOOP[G.pirate[k]];if(!q)return;const e=1-Math.exp(-dt*8),p=c.position;let x=q.x,z=q.z;if(c.userData.fresh!==G.boats){c.userData.fresh=G.boats;p.set(x,0,z)}if(G.boats.some(b=>b.port==null&&b.at===q.i)){const u=BAY?BAY.x-x:Math.abs(x)<1?1:-x,v=BAY?BAY.z-z:0,d=Math.hypot(u,v)||1;const w=c.userData.way;if(w&&w.i===q.i){/* alongside, on the side their plank is */x+=w.u*w.off;z+=w.v*w.off}else{x+=u/d*1.350;z+=v/d*1.350}}
  const w=c.userData.w??=[0,0,0,0,0,0];steady(w,dt);p.set(p.x+(x-p.x)*e,.030*Math.sin(clock*2+k)+bound+w[4],p.z+(z-p.z)*e);let d=(q.r-c.rotation.y)%(2*PI);if(d>PI)d-=2*PI;if(d<-PI)d+=2*PI;c.rotation.set(.050*Math.sin(clock*1.600+k)+w[0],c.rotation.y+d*e,w[2])})}
async function creep(){if(!CREWS)return;for(const c of CREW)delete c.userData.way;G.pirate=G.pirate.map(k=>(k+1)%LOOP.length);play('creep');await tween(320,t=>bound=Math.sin(t*PI)*.600);await wait(40)}

/* the police: white patrol boats with a blue band, a lamp of each colour turning on the roof, and a searchlight at the bow */
const cop0=()=>mould('cop',()=>{const o=new T3.Group(),box=(w,h,d,k,x,y,z,...e)=>{const q=e.length?lined(new T3.BoxGeometry(w,h,d),lam(k),...e):mesh(new T3.BoxGeometry(w,h,d),lam(k));q.position.set(x,y,z);o.add(q)};
    o.add(lined(hullOf(hullPath,1.620,.620,.300,.250),lam(0xf7f9fb),1.100,1.200,1.240));for(const z of [-1,1]){box(.900,.110,.030,0x1d4fc4,-.180,.190,z*.294);box(.120,.110,.032,0xd8321c,.330,.190,z*.294)}
    box(.620,.260,.400,0x1b3a78,-.220,.430,0,1.120,1.140,1.160);box(.660,.040,.440,0xf7f9fb,-.220,.575,0);box(.020,.130,.330,0x9fd8ee,.100,.450,0);for(const z of [-1,1])box(.420,.120,.012,0x9fd8ee,-.200,.450,z*.204);
    box(.060,.220,.060,0x24384a,.440,.440,0);box(.170,.150,.170,0x24384a,.440,.590,0,1.200,1.200,1.200);box(.030,.340,.030,0x24384a,-.480,.740,0);return o}),COPS=[...Array(POLICE)].map(()=>{const c=new T3.Group(),o=cop0();
  c.add(o);const lens0=new T3.Mesh(new T3.BoxGeometry(.030,.110,.120),new T3.MeshBasicMaterial({color:0xfff6c8}));lens0.position.set(.540,.590,0);c.add(lens0);
  c.userData.flash=[[0xff3524,-.095],[0x3f8cff,.095]].map(([k,z])=>{const q=new T3.Mesh(new T3.BoxGeometry(.130,.110,.160),new T3.MeshBasicMaterial({color:k}));q.position.set(-.180,.650,z);c.add(q);return q});c.scale.setScalar(1.300);scene.add(c);return c});
const glare=()=>G.cops.flatMap(c=>c.gone?[]:c.to),spotlit=o=>o.port==null&&!o.b.deep&&glare().includes(o.path[o.path.length-1]),
  /* the police look ahead: a ship that ends its sail on top of them, or on a step they could sail to next, is caught at once. The step behind them is safe */watched=at=>G.cops.some(c=>!c.gone&&(c.at===at||NEXT[c.at].includes(at))),hailed=o=>o.port==null&&!o.b.deep&&watched(o.path[o.path.length-1]);
/* each frame: the boats ride the swell and ease from step to step, and their roof lamps take turns */
function beat1(dt){COPS.forEach((c,k)=>{const q=G.cops[k];if(!q){c.visible=false;return}if(q.gone){c.userData.set=0;if(!c.userData.held)c.visible=false;return}if(c.userData.held)return;c.visible=true;const s=STEP[q.at],p=c.position,e=1-Math.exp(-dt*7),first=!c.userData.set,go=q.to.length&&q.to[0]!==q.at&&STEP[q.to[0]],r=go?Math.atan2(s.z-go.z,go.x-s.x):s.r/* the bow points down the beam */;let x=s.x,z=s.z;if(G.boats.some(b=>!b.gone&&b.port==null&&b.at===q.at)){x+=Math.sin(s.r)*1.150;z+=Math.cos(s.r)*1.150}
    c.scale.setScalar(1.300);if(first){c.userData.set=1;p.set(x,0,z);c.rotation.y=r}const w=c.userData.w??=[0,0,0,0,0,0];steady(w,dt);p.set(p.x+(x-p.x)*e,.030*Math.sin(clock*2.200+k*2)+w[4],p.z+(z-p.z)*e);c.rotation.set(.060*Math.sin(clock*1.700+k)+w[0],c.rotation.y+turnTo2(c.rotation.y,r)*e,.030*Math.sin(clock*2.300+k)+w[2]);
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
  o.scale.setScalar(1.250);o.visible=false;scene.add(o);
  /* how it moves: w is how hard it swims, open how wide its mouth is */
  let was=0;const swim=(dt,w,open)=>{was+=dt*(2.400+5*w);const a=CALM?.060:.120+.200*w;rear.rotation.y=a*Math.sin(was);tail.rotation.y=a*1.700*Math.sin(was-.900);jaw.rotation.z=-.850*open};return{o,swim}})():null;
/* all that shows of a shark until it strikes: a solid fin, thick at the root and drawn up to a swept-back tip, standing almost upright. It leans a little to whichever side shows it best from above */
const fin0=()=>{const o=new T3.Group(),up=new T3.Group(),/* one slice at each height: front, back, half its width, and its shade */RINGS=[[-.200,.460,-.400,.155,0x9db0bb],[.060,.400,-.330,.140,0x8ea3b0],[.300,.285,-.275,.112,0x7b929f],[.540,.130,-.270,.082,0x6a818f],[.760,-.060,-.310,.052,0x5b717f],[.930,-.270,-.400,.022,0x4e6371]],SLICE=[[0,0],[.180,.700],[.420,1],[.720,.620],[1,.060],[1,-.060],[.720,-.620],[.420,-1],[.180,-.700]];
  const solid=(fat,ink)=>{const n=SLICE.length,pos=[],col=[],k=new T3.Color(),at=([y,a,b,w],[f,s])=>[a+fat-(a-b+2*fat)*f,y+(y>.9?fat:0),s*w+Math.sign(s)*fat],tri=(c,a,b,d)=>{for(const v of [a,d,b]){pos.push(...v);k.setHex(ink??c);col.push(k.r,k.g,k.b)}};
    for(let j=0;j<RINGS.length-1;j++)for(let i=0;i<n;i++){const A=RINGS[j],B=RINGS[j+1],s=SLICE[i],e=SLICE[(i+1)%n],a=at(A,s),b=at(A,e),c=at(B,e),d=at(B,s);tri(A[4],a,b,c);tri(A[4],a,c,d)}
    const T=RINGS[RINGS.length-1];for(let i=1;i<n-1;i++)tri(T[4],at(T,SLICE[0]),at(T,SLICE[i]),at(T,SLICE[i+1]));const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(pos,3));g.setAttribute('color',new T3.Float32BufferAttribute(col,3));g.computeVertexNormals();return g};
  up.add(mesh(solid(0),new T3.MeshLambertMaterial({color:0xffffff,emissive:0x1a2831,vertexColors:true})),new T3.Mesh(solid(.026,0x2c4150),new T3.MeshBasicMaterial({vertexColors:true,side:T3.BackSide})));up.scale.setScalar(1.150);o.add(up);Object.assign(o.userData,{side:1,heel:0,sink:1,fin1:up});return o},FINS=[...Array(SHARK)].map(()=>{const o=fin0();o.visible=false;scene.add(o);return o}),
  /* a: its heading; sink: 0 up, 1 gone under */stand=(o,a,tip=0,sink=0)=>{const u=o.userData,{fin1}=u,c=Math.cos(a-yaw);if(Math.abs(c)>.200)u.side=c>0?-1:1;u.heel+=(u.side*.300-u.heel)*.120;o.rotation.y=u.r=a;fin1.rotation.x=u.heel+tip;fin1.position.y=-1.300*sink;u.sink=sink};
/* how many steps ahead of any step every other one lies. A ship is hunted while a shark is after it, and doomed if it ends its owner's go no more than FLEE steps ahead */
const FAR=SHARK?STEP.map((_,i)=>reach(i)):[],hunted=b=>!b.gone&&!tough(b)&&b.port==null&&G.sharks.some(s=>s.prey===b.id&&s.at>=0),doomed=(b,at)=>G.sharks.some(s=>s.prey===b.id&&s.at>=0&&FAR[s.at][at]<=FLEE),preyed=o=>o.port==null&&!tough(o.b)&&doomed(o.b,o.path[o.path.length-1]);
/* each frame: a fin comes up, glides from step to step weaving as it goes, or slides under. After a ship it is quicker, and throws more foam */
function cruise(dt){FINS.forEach((o,k)=>{const q=G.sharks[k],u=o.userData,p=o.position;if(u.held)return;if(!q||q.at<0){if(o.visible){u.up-=dt*1.600;stand(o,u.r,0,1-Math.max(0,u.up));if(u.up<=0){o.visible=false;u.set=0;splash(p,.140)}}else u.set=0;return}
  const s=STEP[q.at],on=q.prey>=0,near=G.boats.some(b=>!b.gone&&b.port==null&&b.at===q.at),x=s.x+(near?Math.sin(s.r)*1.150:0),z=s.z+(near?Math.cos(s.r)*1.150:0);
  if(!u.set||u.set!==1){u.set=1;u.up=0;u.t=k*2;p.set(x,0,z);u.r=s.r;o.visible=true;splash(p,.140)}u.up=Math.min(1,u.up+dt*.900);u.t+=dt*(on?3.200:1.700);
  const e=1-Math.exp(-dt*(on?3.200:2.200)),far=Math.hypot(x-p.x,z-p.z),r=far>.350?Math.atan2(-(z-p.z),x-p.x):s.r,w=clamp(far/1.500,0,1),a=u.r+turnTo2(u.r,r)*(1-Math.exp(-dt*4));p.set(p.x+(x-p.x)*e,0,p.z+(z-p.z)*e);
  stand(o,a+(CALM?0:.160*Math.sin(u.t*1.300)),CALM?0:.080*Math.sin(u.t),1-ease(u.up));u.r=a;})}
/* what each shark does after a go: chance in a local game, the referee's word in a friends' game. Out of sight, it may come up: anywhere on the lanes, or some way behind a ship. In sight, it wanders, slips under again, or sets off after a ship ahead of it.
   A hunted ship has its owner's next go to get more than FLEE steps clear, or into a dock; otherwise it is taken. If it gets clear the shark follows, or gives up */
let stalk=()=>{const now=[],taken=[],coin=Math.random;G.sharks.forEach((s,k)=>{let {at,prey}=s,bite=-1;const rest=[...now,...G.sharks.slice(k+1)],up=G.boats.filter(b=>!b.gone&&!tough(b)&&b.port==null&&!taken.includes(b.id)),free=up.filter(b=>!rest.some(q=>q.prey===b.id));
    const swim=(n,b)=>{while(n--){let ways=NEXT[at].filter(x=>!shut(x));if(b){if(FAR[at][b.at]<=1)break;const d=Math.min(99,...ways.map(x=>FAR[x][b.at]));ways=d<FAR[at][b.at]?ways.filter(x=>FAR[x][b.at]===d):[]}if(!ways.length)break;at=ways[rnd(ways.length)]}};
    if(at>=0&&shut(at))at=prey=-1;
    else if(at<0){if(coin()<.35){const open=STEP.map((_,i)=>i).filter(x=>!PORTAT.has(x)&&!shut(x)&&!rest.some(q=>q.at>=0&&(FAR[q.at][x]<4||FAR[x][q.at]<4))&&up.every(b=>FAR[x][b.at]>2)),b=free.length&&coin()<.7?free[rnd(free.length)]:null,by=b?open.filter(x=>FAR[x][b.at]<=5):[],spots=by.length?by:open;if(spots.length)at=spots[rnd(spots.length)]}}
    else if(prey>=0){const b=G.boats[prey];if(!up.includes(b)){prey=-1;if(coin()<.5)at=-1}else if(b.p!==G.turn)swim(1,b);else if(FAR[at][b.at]<=FLEE){bite=prey;taken.push(prey);at=prey=-1}else if(coin()<.35)at=prey=-1;else swim(1+rnd(3),b)}
    else{const near=free.filter(b=>FAR[at][b.at]<=SCENT);if(near.length&&coin()<.7)prey=near[rnd(near.length)].id;else if(coin()<.25)at=-1;else swim(1+rnd(3))}
    now.push({at,prey,bite})});return{now}};
async function hunt(){if(!SHARK)return;const {now}=net?await net.next('shark'):stalk(),was=G.sharks;for(let k=0;k<now.length;k++)if(now[k].bite>=0)await lunge(G.boats[now[k].bite],FINS[k]);
  G.sharks=now.map(({at,prey})=>({at,prey}));if(now.some((q,k)=>q.at>=0&&was[k].at<0))play('fin');
  /* a ship newly hunted is pointed out */
  for(let k=0;k<now.length;k++)if(now[k].prey>=0&&now[k].prey!==was[k].prey){const b=G.boats[now[k].prey],you=who(b.p)==='You';play('heart');pointer(pose(b),1,true);shout(you?'A shark is after your ship!':`A shark is after ${who(b.p)}`);await wait(you?1600:1100);clearGhosts();shout('')}
  await wait(200)}
/* the attack: the fin comes in and circles the ship, tighter and faster, and goes under. A moment of nothing; then the whole shark bursts out from below with its jaws wide, and the ship goes down with it */
async function lunge(b,fin){const you=who(b.p)==='You',m=models[b.id],{o}=JAWS,p=m.position.clone(),r=m.rotation.y,a=fin.position.clone(),near=Math.atan2(a.z-p.z,a.x-p.x);fin.userData.held=1;play('shark');shout('Shark!');
  await tween(2100,t=>{const c=near+PI*(2.200*t+1.800*t*t),R=1.700-.650*t,e=ease(Math.min(1,t*3.500)),x=p.x+R*Math.cos(c),z=p.z+R*Math.sin(c),sink=Math.max(0,t-.880)/.120;fin.position.set(a.x+(x-a.x)*e,0,a.z+(z-a.z)*e);stand(fin,-c-PI/2,.100*Math.sin(t*20),sink);m.rotation.z=.050*Math.sin(t*22)*t});
  fin.visible=false;splash(fin.position,.200);m.rotation.z=0;await wait(650);
  /* up through the water, beside the hull */
  const side=r+PI/2,sx=Math.cos(side)*.520,sz=-Math.sin(side)*.520;let open1=1,shut1=0;o.visible=true;play('bite');splash(p,1,{by:m});
  await tween(620,t=>{const u=1-(1-t)**3;open1=t<.550?1:Math.max(0,1-(t-.550)*5);JAWS.swim(.016,.3,open1);if(t>.600&&!shut1){shut1=1;play('knock',16);splash(p,.450,{by:m})}o.position.set(p.x+sx*(1-u*.300),-1.500+2.050*u,p.z+sz*(1-u*.300));o.rotation.set(0,side+PI,1.050-.500*t);m.position.y=p.y+.300*Math.sin(t*PI*.700);m.rotation.set(.450*u,r,.250*Math.sin(t*PI*3)*(1-t));if(!CALM)scene.position.set(.060*Math.sin(t*70)*(1-t),0,.060*Math.cos(t*61)*(1-t))});
  /* and down together */
  scene.position.set(0,0,0);if(b.hold.length){b.hold=[];stow(b)}play('sink');shout(you?'The shark sinks your ship!':`The shark sinks ${who(b.p)}’s ship`);const y0=m.position.y;await tween(1300,t=>{const e=t*t;o.position.y=.550-2.200*e;o.rotation.z=.550-1.500*t;m.position.y=y0-1.900*e;m.rotation.set(.450+.500*e,r+.500*e,.900*e)});splash(p,.700,{by:m});
  o.visible=false;G.lost[b.p]++;b.at=-9;b.gone=SUNK;b.fresh=true;b.sunk=true;b.prev=-1;b.log=[];m.visible=false;m.rotation.set(0,0,0);chips();await wait(700);fin.userData.held=fin.userData.set=0;shout('')}
