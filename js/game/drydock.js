/* ---------- the dry dock that the ship stands in at the shipyard: a grimy steel dock afloat in the harbour, with a timber deck, timber stilts under the hull, turning cogs, and a crane with a steel lamp swinging from it. Nothing in it turns: the camera goes round it ---------- */
/* everything that is only background is drawn at this strength, not blended. develop() reads it back to tell the room from the ship, so that the ship alone gets a line of ink round it */
const FAINT=.600,DOCKUP=.440;/* how high the stilts hold the keel */
const GAZEY=.700,LAMPX=.080,ARMY=3.150,/* the hook that the lamp hangs from, and how far down it hangs */HANG=-1.430,SEAY=-.420,/* how far the far shore slides past for a full turn of the camera */SHORE=24;let DOCK=null;
/* where the mooring posts stand */
const POSTS=[[-2.900,-1.750],[2.950,1.700],[2.750,-2],[-2.800,1.900]];
/* grime: blotches and wide runs of brown, in square pixels, darker toward the foot of a thing. It is worked into the colours themselves, so it turns with whatever it is on */
const TIDE={value:0},FACING={value:0},SPECKLE='float hz(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float nz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hz(i),hz(i+vec2(1,0)),f.x),mix(hz(i+vec2(0,1)),hz(i+vec2(1,1)),f.x),f.y);}\n';
const grubby=o=>{o.children.forEach(m=>m.material.onBeforeCompile=k=>{k.vertexShader='varying vec3 gp;\n'+k.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ngp=position;');
  k.fragmentShader='varying vec3 gp;\n'+SPECKLE+k.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nvec3 g=(floor(gp*40.)+.5)/40.;float a=nz(vec2(g.x*2.3+g.z*1.7,g.y*2.1+g.z*2.6)+7.),b=nz(vec2(g.x*9.+g.z*5.,g.y*3.+g.z*8.));float dirt=smoothstep(.42,.80,a*.62+b*.38);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.50,.40,.29),floor(dirt*4.+.5)/4.);')});return o};
/* made the first time that somebody looks in. All that stands still in the world is in place; pool and far are kept in front of the camera, and only slide */
function dock(){if(DOCK)return DOCK;const stuff=c=>new T3.MeshPhongMaterial({color:c,shininess:0,specular:0,opacity:FAINT});
  const kit=(o,m)=>({box(x,y,z,l,h,w,c,rx=0,ry=0,rz=0){const q=mesh(new T3.BoxGeometry(l,h,w),m(c),false);q.position.set(x,y,z);q.rotation.set(rx,ry,rz);o.add(q);return q},
    rod(x,y,z,r,h,c,rx=0,rz=0,n=14,r2=r){const q=mesh(new T3.CylinderGeometry(r2,r,h,n),m(c),false);q.position.set(x,y,z);q.rotation.set(rx,0,rz);o.add(q);return q},
    ring(x,y,z,r,t,c,rx=0,a=2*PI,rz=0){const q=mesh(new T3.TorusGeometry(r,t,6,22,a),m(c),false);q.position.set(x,y,z);q.rotation.set(rx,0,rz);o.add(q);return q},
    cut(x,y,z,pts,deep,c,rz=0){const s=new T3.Shape();pts.forEach(([a,b],i)=>i?s.lineTo(a,b):s.moveTo(a,b));const q=mesh(new T3.ExtrudeGeometry(s,{depth:deep,bevelEnabled:false}),m(c),false);q.position.set(x,y,z);q.rotation.z=rz;o.add(q);return q}});
  const room=new T3.Group(),{box,rod,ring,cut}=kit(room,stuff),far=new T3.Group(),coast=new T3.Group(),f=kit(far,c=>new T3.MeshBasicMaterial({color:c,opacity:FAINT})),h0=kit(coast,c=>new T3.MeshBasicMaterial({color:c,opacity:FAINT})),WOOD=0x8a5a34,BEAM=0x6b4226,STEEL=0x8796a0,DARK=0x3a444c,PLATE=0x5f7883,GIRDER=0x4b626e,BOLT=0xb4c1c6,RUST=0xb8683c;
  /* a bolt with a six-sided head, lying on the ground or let into something upright; and a nut */
  const bolt=(x,y,z,r=.034,flat=0,c=BOLT)=>rod(x,y,z,r,r*.900,c,flat?0:PI/2,0,6),hex=r=>Array.from({length:6},(_,i)=>[Math.cos(i*PI/3)*r,Math.sin(i*PI/3)*r]),
    nut=(x,y,z,r,deep,c,flat=0)=>{const s=new T3.Shape(),h=new T3.Path();hex(r).forEach(([a,b],i)=>i?s.lineTo(a,b):s.moveTo(a,b));h.absarc(0,0,r*.520,0,2*PI,true);s.holes.push(h);const q=mesh(new T3.ExtrudeGeometry(s,{depth:deep,bevelEnabled:false,curveSegments:8}),stuff(c),false);q.position.set(x,y,z);if(flat)q.rotation.x=-PI/2;room.add(q)};
  /* the deck: plain old timber, with a low steel sill round it */
  [0x96704a,0x8a6541,0x9d774f,0x84603d].forEach((c,k)=>{for(let i=k;i<8;i+=4)box(0,-.050,-1.015+i*.290,4.500,.100,.278,c)});box(0,-.090,0,4.480,.060,2.300,0x3d2a1b);
  /* the steel hull it floats on: plates, ribs and bolts, weed along the waterline, and old tyres to keep boats off */
  box(0,-.360,0,4.620,.560,2.500,PLATE);box(0,-.400,0,4.650,.120,2.530,0x46563a);
  const tyre=(x,z,turn)=>{const q=mesh(new T3.TorusGeometry(.120,.048,7,16),stuff(0x23282c),false);q.position.set(x,-.200,z);q.rotation.y=turn;room.add(q)};
  for(const e of [-1,1]){box(0,.010,e*1.230,4.660,.180,.120,GIRDER);box(0,.105,e*1.230,4.660,.030,.140,0xc4962c);box(e*2.300,.010,0,.120,.180,2.460,GIRDER);box(e*2.300,.105,0,.140,.030,2.600,0xc4962c);
    for(let i=0;i<8;i++){const x=-2.100+i*.600;box(x,-.220,e*1.262,.090,.300,.040,GIRDER);for(const y of [-.300,-.210,-.120])bolt(x,y,e*1.288,.028)}for(let i=0;i<4;i++){const z=-.900+i*.600;box(e*2.322,-.220,z,.040,.300,.090,GIRDER);for(const y of [-.300,-.210,-.120])rod(e*2.348,y,z,.028,.026,BOLT,0,PI/2,6)}
    for(const x of [-1.800,-.600,.600,1.800])tyre(x,e*1.340,0);for(const z of [-.600,.600])tyre(e*2.400,z,PI/2);
    /* bollards at the corners */for(const x of [-2.120,2.120]){rod(x,.080,e*1.040,.055,.180,DARK);rod(x,.175,e*1.040,.085,.040,DARK)}}
  /* posts in the water that the dock is moored to */
  for(const [x,z] of POSTS){for(const [a,b,h] of [[-.080,0,.960],[.080,.050,.860],[.010,-.090,.780]])rod(x+a,SEAY-.200+h/2,z+b,.075,h,BEAM,0,0,9);ring(x,SEAY+.350,z,.150,.024,0xc9ad78,PI/2)}
  /* at the bow end: oil drums, giant nuts and one of their bolts, a tool chest */
  for(const [x,z,c] of [[1.500,.760,0x35647c],[1.920,.680,0x8f4630]]){rod(x,.290,z,.180,.560,c);for(const h of [.180,.400])rod(x,h,z,.190,.040,DARK);rod(x,.575,z,.155,.020,DARK)}
  nut(1.860,.002,.120,.150,.110,STEEL,1);nut(1.860,.112,.120,.130,.100,0xa3b0b6,1);rod(1.780,.060,-.300,.045,.460,0xa3b0b6,0,PI/2);rod(2.020,.090,-.300,.095,.080,STEEL,0,PI/2,6);
  box(-1.780,.170,-.880,.460,.340,.270,0xb5432e);box(-1.780,.350,-.880,.480,.050,.290,0x8c3122);for(const h of [-.110,0,.110])box(-1.780,.190+h,.850,.380,h?.060:.180,.360,h?BEAM:0xb58450);
  /* the stand that the cogs turn on */
  for(const x of [-1.850,-1.318]){for(const e of [-1,1])box(x,.220,e*.150,.080,.460,.050,GIRDER);rod(x,.440,0,.030,.400,STEEL,PI/2);for(const e of [-1,1])bolt(x,.440,e*.200,.050)}box(-1.590,.030,0,.800,.060,.420,GIRDER);
  bake(room);grubby(room);
  /* the water, as far as the horizon: square pixels, ten steps a second and a pale edge round whatever stands in it, like the sea on the board. The sheet itself stays in front of the camera; what is painted on it belongs to the world and turns with that */
  const pool=new T3.Mesh(new T3.PlaneGeometry(1,1),stuff(0x3f7f80));pool.rotation.x=-PI/2;pool.material.onBeforeCompile=k=>{k.uniforms.wt=TIDE;k.uniforms.face=FACING;k.vertexShader='varying vec2 wp;\n'+k.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwp=(modelMatrix*vec4(position,1.)).xz;');
    k.fragmentShader='varying vec2 wp;uniform float wt,face;\n'+SPECKLE+k.fragmentShader.replace('#include <color_fragment>',`vec2 w=vec2(wp.x*cos(face)-wp.y*sin(face),wp.x*sin(face)+wp.y*cos(face)),q=(floor(w*16.)+.5)/16.;float s=floor(wt*10.)*.1,n=nz(q*vec2(1.6,3.2)+vec2(s*.25,s*.12)+40.)*.6+nz(q*vec2(3.1,5.6)-vec2(s*.3,0.)+80.)*.4;vec2 e=abs(q)-vec2(2.33,1.27);float d=length(max(e,0.));${POSTS.map(([x,z])=>`d=min(d,max(0.,length(q-vec2(${x.toFixed(3)},${z.toFixed(3)}))-.17));`).join('')}
      vec3 c=n>.62?vec3(.44,.68,.64):n<.36?vec3(.17,.40,.42):diffuseColor.rgb;if(d<.03+.10*nz(q*5.+s*.6+60.))c=vec3(.64,.75,.67);diffuseColor.rgb=mix(c,vec3(.45,.68,.68),floor(smoothstep(-2.5,-7.,wp.y)*5.)/5.*.8);`)};
  /* two cogs that turn each other */
  const cog=(n,r,c,x,y)=>{const o=new T3.Group(),k=kit(o,stuff),s=new T3.Shape(),h=new T3.Path(),at=(a,q)=>[Math.cos(a)*q,Math.sin(a)*q],w=2*PI/n;for(let i=0;i<n;i++)for(const [u,q] of [[-.270,r-.045],[-.160,r+.045],[.160,r+.045],[.270,r-.045]]){const p=at((i+u)*w,q);i||u>-.270?s.lineTo(...p):s.moveTo(...p)}h.absarc(0,0,r*.660,0,2*PI,true);s.holes.push(h);o.add(mesh(new T3.ExtrudeGeometry(s,{depth:.080,bevelEnabled:false,curveSegments:10}),stuff(c),false));
    for(let i=0;i<3;i++)k.box(0,0,.040,r*1.450,r*.170,.050,c,0,0,i*PI/3);k.rod(0,0,.060,r*.240,.120,DARK,PI/2,0,16);k.rod(0,0,.130,r*.150,.060,BOLT,PI/2,0,6);for(let i=0;i<6;i++){const [a,b]=at(i*PI/3,r*.790);k.rod(a,b,.090,.022,.030,BOLT,PI/2,0,6)}grubby(bake(o));o.position.set(x,y,-.040);return o};
  const cogs=[cog(16,.330,0xc98a3c,-1.850,.440),cog(10,.206,0x9fadb3,-1.318,.440)];
  /* the harbour far off: evening sky, sea, and the shapes of other cranes and sheds in the haze. Its own nought is the horizon */
  const sky=[0xe9cf9c,0x6b9ca6].map(c=>new T3.Color(c));for(let i=0;i<16;i++)f.box(0,i*.170+.085,-.300,40,.172,.010,sky[0].clone().lerp(sky[1],Math.min(1,i/13)).getHex());f.box(0,8.700,-.300,40,12,.010,0x6b9ca6);/* and a little below the horizon, or there would be a crack */f.box(0,-.300,-.310,40,.700,.010,0xe9cf9c);
  /* one shore a full turn long, with a bit over at either end */for(let o=-1;o<5;o++){const v=(o+3)%3,X=o*8,big=[1,.850,1.120][v];
  for(const [x,y,k] of [[-1.250,1.180,1],[1.050,.860,.800],[3,1.250,1.100],[-3.300,.800,.900]])for(const [a,b,r] of [[-.230,0,.110],[0,.050,.170],[.240,0,.120]]){const q=mesh(new T3.CircleGeometry(r*k,18),new T3.MeshBasicMaterial({color:0xfff2d4,opacity:FAINT}),false);q.scale.set(1.500,.700,1);q.position.set(X+x*1.100+a*k,y*[1,1.150,.900][v]+b*k,-.250);coast.add(q)}
  const line=(x0,y0,x1,y1,w,c)=>h0.box(X+(x0+x1)/2,(y0+y1)/2,-.100,Math.hypot(x1-x0,y1-y0),w,.010,c,0,0,Math.atan2(y1-y0,x1-x0)),HAZE=0x7fa3a6,HAZE2=0x96b3ae;
  for(const [x,k0,d,c] of [[.260+v*.500,1,1,HAZE],[-2.450+v*.400,.900,1-2*(v%2),HAZE],[2.250-v*.300,1.150,-1,HAZE],[-.250-v*.500,.620,-1,HAZE2],[3.700,.800,-1,HAZE2]]){const k=k0*big*.900,L=(a,b,e,g,w)=>line(x+a*k*d,b*k,x+e*k*d,g*k,w*k,c);L(-.110,0,-.050,.700,.040);L(.110,0,.050,.700,.040);for(let i=0;i<4;i++)L(-.100+i*.015,i*.170,.085-i*.015,i*.170+.170,.020);L(-.360,.720,.900,.720,.060);L(0,.720,0,1,.040);L(0,1,.850,.740,.020);L(0,1,-.340,.740,.020);L(-.300,.720,-.300,.560,.110);L(.720,.720,.720,.400,.016)}
  for(const [x,l,h,c] of [[-1.250,.800,.200,HAZE2],[-1.750,.440,.300,HAZE],[1.350,.900,.180,HAZE2],[3.100,1,.260,HAZE],[-3.500,1.100,.240,HAZE2]]){h0.box(X+x,h/2,-.120,l,h,.010,c);h0.cut(X+x,h,-.120,[[-l/2-.030,0],[l/2+.030,0],[l/2-.120,.090],[-l/2+.120,.090]],.010,c)}}
  bake(far);far.add(bake(coast));
  /* what holds the ship up: blocks under the keel, posts beside them, and shores leaning in low on the hull, where they hide no sticker */
  const cradle=new T3.Group(),t=kit(cradle,c=>lam(c)),PINE=0xc98f56,OAK=0x9a6238,shadow=mesh(new T3.CircleGeometry(1,32),new T3.MeshPhongMaterial({color:0x5c4229,shininess:0,specular:0,opacity:FAINT}),false);shadow.scale.set(1.060,.430,1);shadow.rotation.x=-PI/2;shadow.position.y=.026;
  for(const z of [-.290,.290])t.box(0,.065,z,1.900,.080,.110,OAK);
  for(const x of [-.760,-.380,0,.380,.740]){t.box(x,.145,0,.120,.080,.700,PINE);t.box(x,.230,0,.150,.090,.200,OAK);t.box(x,.318,0,.120,.086,.170,PINE);t.box(x,.401,0,.170,.080,.200,OAK)}
  const shore=(x,y,z,z1,k)=>{const dy=y-.030,dz=z-z1,l=Math.hypot(dy,dz);for(const s of [-1,1]){t.box(x,.030+dy/2,s*(z+z1)/2,.070,l,.070,PINE,s*Math.atan2(dz,dy));t.box(x,.045,s*z1,.170,.050,.150,OAK);t.box(x,y,s*(z+.012),.150,.120,.040,k)}};
  for(const [x,z] of [[-.780,.290],[-.360,.325],[.400,.300],[.760,.200]])shore(x,DOCKUP+.085,z,z+.360,OAK);
  for(const x of [-.570,-.120,.140,.580])for(const s of [-1,1])t.rod(x,.270,s*.215,.040,.350,PINE,0,0,8);
  grubby(bake(cradle));cradle.add(shadow);
  /* the lamp hangs from a point far up, and its light goes with it */
  const lamp=new T3.Group(),light=new T3.Group(),shell=new T3.Group(),l=kit(shell,c=>lam(c,{side:T3.DoubleSide})),K=HANG;l.rod(0,K/2+.100,0,.016,-K-.200,0x2b3238,0,0,6);l.rod(0,K+.160,0,.075,.170,0x4a555c,0,0,12,.050);
  {const pts=[[.080,.100],[.150,.070],[.250,-.010],[.380,-.120],[.420,-.170],[.420,-.200]].map(([a,b])=>new T3.Vector2(a,b)),hood=mesh(new T3.LatheGeometry(pts,28),lam(0x71808a,{side:T3.DoubleSide}),false);hood.position.y=K;shell.add(hood);l.ring(0,K-.195,0,.420,.020,0xaab6bc,PI/2)}bake(shell);
  const bulb=mesh(new T3.SphereGeometry(.125,14,10),new T3.MeshBasicMaterial({color:0xfff2b8}),false);bulb.position.y=K-.150;
  /* the beam only brightens what is behind it, and leaves the strength alone */
  const beam=new T3.Mesh(new T3.CylinderGeometry(.400,.980,1.650,28,1,true),new T3.MeshBasicMaterial({color:0xffd98a,transparent:true,opacity:.070,depthWrite:false,side:T3.FrontSide,blending:T3.CustomBlending,blendSrc:T3.SrcAlphaFactor,blendDst:T3.OneFactor,blendSrcAlpha:T3.ZeroFactor,blendDstAlpha:T3.OneFactor}));beam.position.y=K-1.020;
  const glow=new T3.SpotLight(0xffd896,.780,0,.720,.550,0);glow.position.y=K-.060;glow.target.position.y=K-3;lamp.add(shell,bulb,beam);light.add(glow,glow.target);
  /* the crane: a lattice mast at one corner, and an arm out over the ship. The hook is where the lamp hangs */
  const mast=new T3.Group(),k1=kit(mast,stuff),arm=new T3.Group(),k2=kit(arm,stuff),beam3=(k,a,b,w,c)=>{const A=V(...a),d=V(...b).sub(A),q=k.box(0,0,0,w,d.length(),w,c);q.position.copy(A).addScaledVector(d,.5);q.quaternion.setFromUnitVectors(V(0,1,0),d.normalize())},N=.110;
  k1.box(0,.060,0,.420,.120,.420,DARK);for(const a of [-N,N])for(const b of [-N,N])k1.box(a,1.600,b,.045,3.100,.045,GIRDER);for(let i=0;i<9;i++){const y=.150+i*.330,z=y+.330,o=i%2?-N:N;beam3(k1,[-o,y,N],[o,z,N],.026,RUST);beam3(k1,[-o,y,-N],[o,z,-N],.026,RUST);beam3(k1,[N,y,-o],[N,z,o],.026,RUST);beam3(k1,[-N,y,-o],[-N,z,o],.026,RUST)}
  k2.box(0,.080,0,.300,.200,.300,DARK);k2.box(-.480,.050,0,.300,.300,.260,0xc4962c);for(const y of [0,.220])for(const b of [-.080,.080])k2.box(1,y+.030,b,3.100,.040,.040,GIRDER);for(let i=0;i<8;i++)for(const b of [-.080,.080])beam3(k2,[.150+i*.290,i%2?.250:.030,b],[.440+i*.290,i%2?.030:.250,b],.026,RUST);
  const mx=1.980,mz=-.930,ax=LAMPX-mx,az=-mz;mast.position.set(mx,0,mz);arm.position.set(mx,ARMY,mz);arm.rotation.y=Math.atan2(-az,ax);k2.box(Math.hypot(ax,az),-.020,0,.160,.090,.220,DARK);grubby(bake(mast));grubby(bake(arm));
  /* the sun stays where it is too, so the light changes as the camera goes round */
  const sun=new T3.DirectionalLight(0xfff0cf,.420),place=new T3.Group();sun.position.set(-3,8,7);place.add(room,cradle,...cogs,mast,arm,lamp,light,sun,sun.target);
  return DOCK={place,pool,lamp,light,beam,far,coast,cogs,mast,arm}}
/* point the camera: yaw round, up over. Seen from higher up the arm and the lamp are drawn up out of the picture, so that they never hide the ship; the light stays where it was */
function gaze(t,yaw,up){const {place,pool,lamp,light,beam,far,coast,cogs,mast,arm}=dock(),a=CALM?.050:.170*Math.sin(t*1.900),b=CALM?0:.050*Math.sin(t*1.300+1),lift=Math.max(0,up-.420)*6;for(const q of [lamp,light]){q.position.set(LAMPX,ARMY,0);q.rotation.set(b,0,a)}lamp.scale.set(1.120,1,1.120);lamp.position.y+=lift;arm.position.y=ARMY+lift;mast.scale.y=1+Math.min(lift,1.500)/ARMY;lamp.visible=arm.visible=up<1.050;beam.material.opacity=.070*clamp(1-(up-.420)*5,0,1);
  TIDE.value=CALM?0:t;cogs[0].rotation.z=t*.350;cogs[1].rotation.z=PI/10-t*.350*1.600;
  place.rotation.y=FACING.value=yaw;const turn=yaw/(2*PI);coast.position.x=-(turn-Math.floor(turn))*SHORE;
  /* the horizon is put where it should be seen, higher up the picture the further down one looks. The water reaches just that far, and the far shore stands upright behind it */
  const h=.780+(up-.300)*2,far0=(h+(GAZEY-SEAY)*Math.cos(up))/Math.sin(up);pool.scale.set(40,far0+13,1);pool.position.set(0,SEAY,(13-far0)/2);far.position.set(0,GAZEY+(h-10.500*Math.sin(up))/Math.cos(up),-10.500)}
