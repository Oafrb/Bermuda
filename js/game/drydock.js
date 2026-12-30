/* ---------- the dry dock that the ship stands in at the shipyard: open to the air, with the harbour behind, riveted steel and turning cogs, timber stilts under the hull, and a steel lamp swinging overhead ---------- */
/* everything that is only background is drawn at this strength, not blended. develop() reads it back to tell the room from the ship, so that the ship alone gets a line of ink round it */
const FAINT=.600,DOCKUP=.440;/* how high the stilts hold the keel */
const GAZEY=.700,LAMPY=4.080,LAMPX=.120;let DOCK=null;
/* grime: blotches and wide runs of brown, in square pixels, darker toward the foot of a thing. It is worked into the colours themselves, so it turns with whatever it is on */
const TIDE={value:0},SPECKLE='float hz(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float nz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hz(i),hz(i+vec2(1,0)),f.x),mix(hz(i+vec2(0,1)),hz(i+vec2(1,1)),f.x),f.y);}\n';
const grubby=o=>{o.children.forEach(m=>m.material.onBeforeCompile=k=>{k.vertexShader='varying vec3 gp;\n'+k.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ngp=position;');
  k.fragmentShader='varying vec3 gp;\n'+SPECKLE+k.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nvec3 g=(floor(gp*40.)+.5)/40.;float a=nz(vec2(g.x*2.3+g.z*1.7,g.y*2.1+g.z*2.6)+7.),b=nz(vec2(g.x*9.+g.z*5.,g.y*3.+g.z*8.));float dirt=smoothstep(.42,.80,a*.62+b*.38);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.50,.40,.29),floor(dirt*4.+.5)/4.);')});return o};
/* made the first time that somebody looks in. room and far stay put, cradle turns with the ship, lamp swings, cogs turn */
function dock(){if(DOCK)return DOCK;const stuff=c=>new T3.MeshPhongMaterial({color:c,shininess:0,specular:0,opacity:FAINT});
  const kit=(o,m)=>({box(x,y,z,l,h,w,c,rx=0,ry=0,rz=0){const q=mesh(new T3.BoxGeometry(l,h,w),m(c),false);q.position.set(x,y,z);q.rotation.set(rx,ry,rz);o.add(q);return q},
    rod(x,y,z,r,h,c,rx=0,rz=0,n=14,r2=r){const q=mesh(new T3.CylinderGeometry(r2,r,h,n),m(c),false);q.position.set(x,y,z);q.rotation.set(rx,0,rz);o.add(q);return q},
    ring(x,y,z,r,t,c,rx=0,a=2*PI,rz=0){const q=mesh(new T3.TorusGeometry(r,t,6,22,a),m(c),false);q.position.set(x,y,z);q.rotation.set(rx,0,rz);o.add(q);return q},
    cut(x,y,z,pts,deep,c,rz=0){const s=new T3.Shape();pts.forEach(([a,b],i)=>i?s.lineTo(a,b):s.moveTo(a,b));const q=mesh(new T3.ExtrudeGeometry(s,{depth:deep,bevelEnabled:false}),m(c),false);q.position.set(x,y,z);q.rotation.z=rz;o.add(q);return q}});
  const room=new T3.Group(),{box,rod,ring,cut}=kit(room,stuff),far=new T3.Group(),f=kit(far,c=>new T3.MeshBasicMaterial({color:c,opacity:FAINT})),B=-2.150,WOOD=0x8a5a34,BEAM=0x6b4226,STEEL=0x8796a0,DARK=0x3a444c,PLATE=0x5f7883,GIRDER=0x4b626e,BOLT=0xb4c1c6,RUST=0xb8683c;
  /* a bolt with a six-sided head, lying on the ground or let into something upright; and a nut */
  const bolt=(x,y,z,r=.034,flat=0,c=BOLT)=>rod(x,y,z,r,r*.900,c,flat?0:PI/2,0,6),hex=r=>Array.from({length:6},(_,i)=>[Math.cos(i*PI/3)*r,Math.sin(i*PI/3)*r]),
    nut=(x,y,z,r,deep,c,flat=0)=>{const s=new T3.Shape(),h=new T3.Path();hex(r).forEach(([a,b],i)=>i?s.lineTo(a,b):s.moveTo(a,b));h.absarc(0,0,r*.520,0,2*PI,true);s.holes.push(h);const q=mesh(new T3.ExtrudeGeometry(s,{depth:deep,bevelEnabled:false,curveSegments:8}),stuff(c),false);q.position.set(x,y,z);if(flat)q.rotation.x=-PI/2;room.add(q)};
  /* the floor is a plain raft of old timber on piles, with the water of the dock all round it, and behind it steel plates bolted together with the quay on top */
  [0x96704a,0x8a6541,0x9d774f,0x84603d].forEach((c,k)=>{for(let i=k;i<8;i+=4)box(0,-.050,-1.015+i*.290,3.300,.100,.278,c)});box(0,-.075,0,3.260,.070,2.280,0x3d2a1b);
  for(const x of [-1.560,-.520,.520,1.560])for(const z of [-1.120,1.120])rod(x,-.300,z,.075,.640,BEAM,0,0,10);for(const z of [-1.150,1.150])box(0,-.130,z,3.300,.090,.060,BEAM);
  box(0,.060,B,18,.920,.100,PLATE);box(0,.500,B-.470,18,.080,1.060,0xa89a7e);box(0,.500,B+.030,18,.100,.110,0xc4962c);box(0,-.220,B+.056,18,.200,.010,0x4a5a3a);
  for(let i=-9;i<=9;i++){box(i*.900+.450,.120,B+.060,.110,.720,.040,GIRDER);for(const y of [-.070,.090,.250,.410])bolt(i*.900+.450,y,B+.090,.030)}
  /* the crane that stands over the dock: riveted legs and a lattice beam */
  const strut=(x0,y0,x1,y1,z,w,c)=>box((x0+x1)/2,(y0+y1)/2,z,Math.hypot(x1-x0,y1-y0),w,.050,c,0,0,Math.atan2(y1-y0,x1-x0));
  for(const x of [-1.480,1.480]){box(x,1.500,B-.300,.250,2,.120,GIRDER);for(const e of [-1,1])box(x+e*.115,1.500,B-.225,.040,2,.050,RUST);box(x,.590,B-.260,.420,.100,.280,DARK);for(let y=.760;y<2.300;y+=.190)bolt(x,y,B-.225,.036);for(const e of [-1,1]){strut(x+e*.100,1.900,x+e*.520,2.280,B-.290,.090,RUST);bolt(x+e*.460,2.220,B-.250,.034)}}
  for(const y of [2.300,2.660])box(0,y,B-.280,9,.090,.140,GIRDER);for(let i=-10;i<10;i++){strut(i*.420,i%2?2.660:2.300,(i+1)*.420,i%2?2.300:2.660,B-.280,.060,RUST);bolt((i+.500)*.420+.210,i%2?2.300:2.660,B-.190,.034)}
  /* the plate that the winding gear is bolted to */
  box(-.660,.930,B-.330,1.160,.860,.060,PLATE);for(const e of [-1,1]){box(-.660,.930+e*.400,B-.295,1.180,.070,.050,GIRDER);for(let i=0;i<6;i++)bolt(-1.160+i*.200,.930+e*.400,B-.260,.026)}
  /* on the quay: oil drums, giant nuts and one of their bolts, a tool chest, crates, and steel girders waiting in a stack */
  for(const [x,z,c] of [[.700,.420,0x35647c],[1.110,.480,0x8f4630],[2.250,.400,0x35647c]]){const y=.540;rod(x,y+.290,B-z,.180,.560,c);for(const h of [.180,.400])rod(x,y+h,B-z,.190,.040,DARK);rod(x,y+.575,B-z,.155,.020,DARK)}
  nut(.420,.540,B-.200,.120,.090,STEEL,1);nut(.420,.630,B-.200,.105,.080,0xa3b0b6,1);nut(1.900,.680,B-.260,.140,.090,STEEL);rod(-1.960,.600,B-.200,.045,.460,0xa3b0b6,0,PI/2);rod(-1.720,.630,B-.200,.095,.080,STEEL,0,PI/2,6);
  box(3.900,.750,B-.400,.620,.420,.340,0xb5432e);box(3.900,.980,B-.400,.640,.060,.360,0x8c3122);
  for(const [x,y] of [[-3,.780],[-2.480,.780],[-2.740,1.200]])for(const h of [-.170,0,.170])box(x,y+h,B-.450,.480,h?.080:.260,.420,h?BEAM:0xb58450);
  for(const y of [.590,.760]){for(const h of [-.060,.060])box(3,y+h,B-.420,1.300,.030,.240,RUST);box(3,y,B-.420,1.300,.120,.050,0x8f4c2b)}
  bake(room);grubby(room);
  /* the water in the dock: square pixels, ten steps a second and a pale edge round whatever stands in it, like the sea on the board */
  const pool=new T3.Mesh(new T3.PlaneGeometry(18,16.600),stuff(0x3f7f80));pool.rotation.x=-PI/2;pool.position.set(0,-.300,B+8.300);pool.material.onBeforeCompile=k=>{k.uniforms.wt=TIDE;k.vertexShader='varying vec2 wp;\n'+k.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwp=(modelMatrix*vec4(position,1.)).xz;');
    k.fragmentShader='varying vec2 wp;uniform float wt;\n'+SPECKLE+k.fragmentShader.replace('#include <color_fragment>','vec2 q=(floor(wp*16.)+.5)/16.;float s=floor(wt*10.)*.1,n=nz(q*vec2(1.6,4.)+vec2(s*.25,s*.12))*.6+nz(q*vec2(3.1,7.)-vec2(s*.3,0.))*.4;vec2 e=abs(q)-vec2(1.65,1.18);float d=min(length(max(e,0.)),q.y+2.1);diffuseColor.rgb=n>.62?vec3(.44,.68,.64):n<.36?vec3(.17,.40,.42):diffuseColor.rgb;if(d<=0.)diffuseColor.rgb=vec3(.10,.22,.23);else if(d<.03+.10*nz(q*5.+s*.6))diffuseColor.rgb=vec3(.64,.75,.67);')};
  /* two cogs that turn each other */
  const cog=(n,r,c,x,y)=>{const o=new T3.Group(),k=kit(o,stuff),s=new T3.Shape(),h=new T3.Path(),at=(a,q)=>[Math.cos(a)*q,Math.sin(a)*q],w=2*PI/n;for(let i=0;i<n;i++)for(const [u,q] of [[-.270,r-.045],[-.160,r+.045],[.160,r+.045],[.270,r-.045]]){const p=at((i+u)*w,q);i||u>-.270?s.lineTo(...p):s.moveTo(...p)}h.absarc(0,0,r*.660,0,2*PI,true);s.holes.push(h);o.add(mesh(new T3.ExtrudeGeometry(s,{depth:.080,bevelEnabled:false,curveSegments:10}),stuff(c),false));
    for(let i=0;i<3;i++)k.box(0,0,.040,r*1.450,r*.170,.050,c,0,0,i*PI/3);k.rod(0,0,.060,r*.240,.120,DARK,PI/2,0,16);k.rod(0,0,.130,r*.150,.060,BOLT,PI/2,0,6);for(let i=0;i<6;i++){const [a,b]=at(i*PI/3,r*.790);k.rod(a,b,.090,.022,.030,BOLT,PI/2,0,6)}grubby(bake(o));o.position.set(x,y,B-.290);return o};
  const cogs=[cog(16,.330,0xc98a3c,-.860,.960),cog(10,.206,0x9fadb3,-.328,1.020)];
  /* the harbour far off: evening sky, sea, and the shapes of other cranes and sheds in the haze. Its own nought is the horizon */
  const sky=[0xe9cf9c,0x6b9ca6].map(c=>new T3.Color(c));for(let i=0;i<16;i++)f.box(0,i*.170+.085,-.300,40,.172,.010,sky[0].clone().lerp(sky[1],Math.min(1,i/13)).getHex());f.box(0,8.700,-.300,40,12,.010,0x6b9ca6);/* and a little below the horizon, or there would be a crack */f.box(0,-.200,-.310,40,.500,.010,0xe9cf9c);
  f.box(0,-10,-.200,40,20,.010,0x3f97a6);f.box(0,-.040,-.190,40,.080,.010,0x86c3c0);for(const [x,y,l] of [[-1.200,-.170,.500],[.300,-.130,.360],[1.500,-.210,.600],[-2.900,-.200,.500],[2.900,-.140,.400]])f.box(x,y,-.180,l,.026,.010,0x8fcac6);
  for(const [x,y,k] of [[-1.250,1.180,1],[1.050,.860,.800],[3,1.250,1.100],[-3.300,.800,.900]])for(const [a,b,r] of [[-.230,0,.110],[0,.050,.170],[.240,0,.120]]){const q=mesh(new T3.CircleGeometry(r*k,18),new T3.MeshBasicMaterial({color:0xfff2d4,opacity:FAINT}),false);q.scale.set(1.500,.700,1);q.position.set(x+a*k,y+b*k,-.250);far.add(q)}
  const line=(x0,y0,x1,y1,w,c)=>f.box((x0+x1)/2,(y0+y1)/2,-.100,Math.hypot(x1-x0,y1-y0),w,.010,c,0,0,Math.atan2(y1-y0,x1-x0)),HAZE=0x7fa3a6,HAZE2=0x96b3ae;
  for(const [x,k,d,c] of [[.260,1,1,HAZE],[-2.450,.900,1,HAZE],[2.250,1.150,-1,HAZE],[-.250,.620,-1,HAZE2],[3.700,.800,-1,HAZE2]]){const L=(a,b,e,g,w)=>line(x+a*k*d,b*k,x+e*k*d,g*k,w*k,c);L(-.110,0,-.050,.700,.040);L(.110,0,.050,.700,.040);for(let i=0;i<4;i++)L(-.100+i*.015,i*.170,.085-i*.015,i*.170+.170,.020);L(-.360,.720,.900,.720,.060);L(0,.720,0,1,.040);L(0,1,.850,.740,.020);L(0,1,-.340,.740,.020);L(-.300,.720,-.300,.560,.110);L(.720,.720,.720,.400,.016)}
  for(const [x,l,h,c] of [[-1.250,.800,.200,HAZE2],[-1.750,.440,.300,HAZE],[1.350,.900,.180,HAZE2],[3.100,1,.260,HAZE],[-3.500,1.100,.240,HAZE2]]){f.box(x,h/2,-.120,l,h,.010,c);f.cut(x,h,-.120,[[-l/2-.030,0],[l/2+.030,0],[l/2-.120,.090],[-l/2+.120,.090]],.010,c)}
  bake(far);
  /* what holds the ship up: blocks under the keel, posts beside them, and shores leaning in low on the hull, where they hide no sticker */
  const cradle=new T3.Group(),t=kit(cradle,c=>lam(c)),PINE=0xc98f56,OAK=0x9a6238,shadow=mesh(new T3.CircleGeometry(1,32),new T3.MeshPhongMaterial({color:0x5c4229,shininess:0,specular:0,opacity:FAINT}),false);shadow.scale.set(1.060,.430,1);shadow.rotation.x=-PI/2;shadow.position.y=.026;
  for(const z of [-.290,.290])t.box(0,.065,z,1.900,.080,.110,OAK);
  for(const x of [-.760,-.380,0,.380,.740]){t.box(x,.145,0,.120,.080,.700,PINE);t.box(x,.230,0,.150,.090,.200,OAK);t.box(x,.318,0,.120,.086,.170,PINE);t.box(x,.401,0,.170,.080,.200,OAK)}
  const shore=(x,y,z,z1,k)=>{const dy=y-.030,dz=z-z1,l=Math.hypot(dy,dz);for(const s of [-1,1]){t.box(x,.030+dy/2,s*(z+z1)/2,.070,l,.070,PINE,s*Math.atan2(dz,dy));t.box(x,.045,s*z1,.170,.050,.150,OAK);t.box(x,y,s*(z+.012),.150,.120,.040,k)}};
  for(const [x,z] of [[-.780,.290],[-.360,.325],[.400,.300],[.760,.200]])shore(x,DOCKUP+.085,z,z+.360,OAK);
  for(const x of [-.570,-.120,.140,.580])for(const s of [-1,1])t.rod(x,.270,s*.215,.040,.350,PINE,0,0,8);
  grubby(bake(cradle));cradle.add(shadow);
  /* the lamp hangs from a point far up, and its light goes with it */
  const lamp=new T3.Group(),light=new T3.Group(),shell=new T3.Group(),l=kit(shell,c=>lam(c,{side:T3.DoubleSide})),K=-2.420;l.rod(0,K/2+.350,0,.016,-K+.300,0x2b3238,0,0,6);l.rod(0,K+.160,0,.075,.170,0x4a555c,0,0,12,.050);
  {const pts=[[.080,.100],[.150,.070],[.250,-.010],[.380,-.120],[.420,-.170],[.420,-.200]].map(([a,b])=>new T3.Vector2(a,b)),hood=mesh(new T3.LatheGeometry(pts,28),lam(0x71808a,{side:T3.DoubleSide}),false);hood.position.y=K;shell.add(hood);l.ring(0,K-.195,0,.420,.020,0xaab6bc,PI/2)}bake(shell);
  const bulb=mesh(new T3.SphereGeometry(.125,14,10),new T3.MeshBasicMaterial({color:0xfff2b8}),false);bulb.position.y=K-.150;
  /* the beam only brightens what is behind it, and leaves the strength alone */
  const beam=new T3.Mesh(new T3.CylinderGeometry(.400,.980,1.650,28,1,true),new T3.MeshBasicMaterial({color:0xffd98a,transparent:true,opacity:.070,depthWrite:false,side:T3.FrontSide,blending:T3.CustomBlending,blendSrc:T3.SrcAlphaFactor,blendDst:T3.OneFactor,blendSrcAlpha:T3.ZeroFactor,blendDstAlpha:T3.OneFactor}));beam.position.y=K-1.020;
  const glow=new T3.SpotLight(0xffd896,.780,0,.720,.550,0);glow.position.y=K-.060;glow.target.position.y=K-3;lamp.add(shell,bulb,beam);light.add(glow,glow.target);
  return DOCK={room,pool,cradle,lamp,light,beam,far,cogs}}
/* seen from higher up the lamp is drawn up out of the picture, so that it never hides the ship; its light stays where it was */
function swing(t,up){const {lamp,light,beam,far,cogs}=dock(),a=CALM?.050:.115*Math.sin(t*1.900),b=CALM?0:.035*Math.sin(t*1.300+1);for(const q of [lamp,light]){q.position.set(LAMPX,LAMPY,-.250);q.rotation.set(b,0,a)}lamp.scale.set(1.120,1,1.120);lamp.position.y+=Math.max(0,up-.420)*6;lamp.visible=up<1.050;beam.material.opacity=.070*clamp(1-(up-.420)*5,0,1);
  TIDE.value=CALM?0:t;cogs[0].rotation.z=t*.350;cogs[1].rotation.z=PI/10-t*.350*1.600;/* the harbour is flat and stands upright behind the quay. The horizon is put where it should be seen: higher up the picture the further down one looks */far.position.set(0,GAZEY+(.880+(up-.300)*2-9*Math.sin(up))/Math.cos(up),-9)}
