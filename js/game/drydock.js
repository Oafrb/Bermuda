/* ---------- the dry dock that the ship stands in at the shipyard: a workshop wall behind, timber stilts under the hull, and a steel lamp swinging overhead ---------- */
/* everything that is only background is drawn at this strength, not blended. develop() reads it back to tell the room from the ship, so that the ship alone gets a line of ink round it */
const FAINT=.600,DOCKUP=.440;/* how high the stilts hold the keel */
const LAMPY=4.200,LAMPX=.120;let DOCK=null;
/* made the first time that somebody looks in. room stays put, cradle turns with the ship, lamp swings */
function dock(){if(DOCK)return DOCK;const stuff=c=>new T3.MeshPhongMaterial({color:c,shininess:0,specular:0,opacity:FAINT});
  const kit=(o,m)=>({box(x,y,z,l,h,w,c,rx=0,ry=0,rz=0){const q=mesh(new T3.BoxGeometry(l,h,w),m(c),false);q.position.set(x,y,z);q.rotation.set(rx,ry,rz);o.add(q);return q},
    rod(x,y,z,r,h,c,rx=0,rz=0,n=14,r2=r){const q=mesh(new T3.CylinderGeometry(r2,r,h,n),m(c),false);q.position.set(x,y,z);q.rotation.set(rx,0,rz);o.add(q);return q},
    ring(x,y,z,r,t,c,rx=0,a=2*PI,rz=0){const q=mesh(new T3.TorusGeometry(r,t,6,22,a),m(c),false);q.position.set(x,y,z);q.rotation.set(rx,0,rz);o.add(q);return q},
    cut(x,y,z,pts,deep,c,rz=0){const s=new T3.Shape();pts.forEach(([a,b],i)=>i?s.lineTo(a,b):s.moveTo(a,b));const q=mesh(new T3.ExtrudeGeometry(s,{depth:deep,bevelEnabled:false}),m(c),false);q.position.set(x,y,z);q.rotation.z=rz;o.add(q);return q}});
  const room=new T3.Group(),{box,rod,ring,cut}=kit(room,stuff),B=-1.900,F=B+.060,WOOD=0x8a5a34,BEAM=0x6b4226,STEEL=0x8796a0,DARK=0x3a444c;
  /* the floor, the stone step along the back, and the wall: broad boards in two close tones, darker toward the ground */
  box(0,-.050,8,18,.100,20,0xa39a8a);box(0,.070,B+.170,18,.140,.340,0x8b8375);
  for(let i=-9;i<=9;i++)box(i*.620,2.900,B,.620,5.800,.060,i%2?0x6f8f92:0x688789);box(0,.420,F,18,.560,.030,0x4d686c);box(0,.720,F+.010,18,.070,.050,BEAM);
  for(const x of [-3.900,-1.420,1.460,3.900]){box(x,2.900,F+.040,.170,5.800,.120,BEAM);for(const s of [-1,1])box(x+s*.270,2.480,F+.040,.110,.760,.090,WOOD,0,0,s*-.780)}box(0,2.780,F+.070,18,.200,.160,BEAM);
  /* tools hung on a board: a spanner, a hammer and a saw */
  {const x=-.740,y=1.330,z=F+.040;box(x,y,z,1.120,.800,.040,0xb98a55);for(const e of [-1,1]){box(x,y+e*.400,z+.015,1.180,.050,.060,BEAM);box(x+e*.565,y,z+.015,.050,.800,.060,BEAM)}const Z=z+.030;
    box(x-.380,y-.030,Z+.020,.075,.420,.040,STEEL);for(const e of [-1,1])ring(x-.380,y+e*.230,Z+.020,.068,.030,STEEL,0,4.600,e>0?2.370:-.780);
    box(x-.110,y-.060,Z+.020,.060,.480,.045,0xd9a05b);box(x-.110,y+.200,Z+.030,.250,.110,.070,DARK);
    cut(x+.120,y-.270,Z,[[0,0],[.110,0],[.200,.400],[.020,.400]],.025,0xc3ccd0);box(x+.230,y+.200,Z+.020,.230,.150,.050,0xb5432e)}
  /* a bronze propeller, waiting to be fitted */
  {const x=.900,y=1.330,z=F+.110;for(let i=0;i<4;i++){const a=i*PI/2+.400,q=mesh(new T3.SphereGeometry(1,12,8),stuff(i%2?0xc9923a:0xd6a147),false);q.scale.set(.150,.215,.030);q.position.set(x+Math.sin(a)*.230,y+Math.cos(a)*.230,z);q.rotation.set(0,.350,-a,'ZXY');room.add(q)}rod(x,y,z+.030,.085,.130,0x9c6a24,PI/2);rod(x,y,z+.100,.040,.060,0xe9c06c,PI/2)}
  /* a window on either side, with the sea beyond */
  for(const x of [-2.500,2.560]){box(x,1.600,F,1.240,.980,.040,BEAM);box(x,1.740,F+.014,1.080,.560,.040,0xbfe0e0);box(x,1.310,F+.014,1.080,.260,.040,0x3f97a6);box(x,1.600,F+.040,.055,.860,.030,BEAM);box(x,1.600,F+.040,1.100,.055,.030,BEAM)}
  /* a bench with a vice, tins of paint, drums, a tool chest and a coil of rope */
  box(-2.480,.660,B+.340,1.500,.080,.480,0xa06c3e);for(const x of [-3.140,-1.820])for(const z of [.160,.520])box(x,.380,B+z,.090,.500,.090,BEAM);box(-2.480,.360,B+.340,1.320,.060,.400,WOOD);
  box(-2.050,.760,B+.400,.200,.110,.130,STEEL);box(-2.050,.840,B+.350,.180,.080,.050,DARK);box(-2.050,.840,B+.470,.180,.080,.050,DARK);rod(-2.050,.770,B+.580,.018,.220,STEEL,PI/2);
  [[-2.920,0xc8402c],[-2.700,0xe0a92e],[-2.480,0x2f6fb5]].forEach(([x,c])=>{rod(x,.790,B+.330,.085,.170,0xc3ccd0);rod(x,.795,B+.330,.088,.090,c)});
  for(const [x,z,c] of [[2.060,.440,0x35647c],[2.480,.360,0xa8472f]]){rod(x,.370,B+z,.190,.560,c);for(const y of [.260,.480])rod(x,y,B+z,.200,.040,DARK);rod(x,.655,B+z,.165,.020,DARK)}
  box(3.100,.330,B+.420,.620,.420,.340,0xb5432e);box(3.100,.560,B+.420,.640,.060,.360,0x8c3122);ring(3.100,.600,B+.420,.090,.018,STEEL,0,PI);
  for(let i=0;i<3;i++)ring(-3.700,.050+i*.075,B+.750,.210-i*.012,.045,0xd2b27a,PI/2);
  /* the round steel plate that the cradle turns on, let into the floor, with yellow and black round the edge */
  rod(0,.004,0,1.330,.020,DARK,0,0,48);for(let i=0;i<32;i++){const q=mesh(new T3.RingGeometry(1.200,1.320,3,1,i*PI/16,PI/16),stuff(i%2?0x2b3238:0xd9a92c),false);q.rotation.x=-PI/2;q.position.y=.018;room.add(q)}rod(0,.012,0,1.200,.020,0x7d8a90,0,0,48);
  bake(room);
  /* what holds the ship up: blocks under the keel, posts beside them, and shores leaning in low on the hull, where they hide no sticker */
  const cradle=new T3.Group(),t=kit(cradle,c=>lam(c)),PINE=0xc98f56,OAK=0x9a6238,shadow=mesh(new T3.CircleGeometry(1,32),new T3.MeshPhongMaterial({color:0x4c565b,shininess:0,specular:0,opacity:FAINT}),false);shadow.scale.set(1.060,.430,1);shadow.rotation.x=-PI/2;shadow.position.y=.026;
  for(const z of [-.290,.290])t.box(0,.065,z,1.900,.080,.110,OAK);
  for(const x of [-.760,-.380,0,.380,.740]){t.box(x,.145,0,.120,.080,.700,PINE);t.box(x,.230,0,.150,.090,.200,OAK);t.box(x,.318,0,.120,.086,.170,PINE);t.box(x,.401,0,.170,.080,.200,OAK)}
  const shore=(x,y,z,z1,k)=>{const dy=y-.030,dz=z-z1,l=Math.hypot(dy,dz);for(const s of [-1,1]){t.box(x,.030+dy/2,s*(z+z1)/2,.070,l,.070,PINE,s*Math.atan2(dz,dy));t.box(x,.045,s*z1,.170,.050,.150,OAK);t.box(x,y,s*(z+.012),.150,.120,.040,k)}};
  for(const [x,z] of [[-.780,.290],[-.360,.325],[.400,.300],[.760,.200]])shore(x,DOCKUP+.085,z,z+.360,OAK);
  for(const x of [-.570,-.120,.140,.580])for(const s of [-1,1])t.rod(x,.270,s*.215,.040,.350,PINE,0,0,8);
  bake(cradle);cradle.add(shadow);
  /* the lamp hangs from a point far up, and its light goes with it */
  const lamp=new T3.Group(),light=new T3.Group(),shell=new T3.Group(),l=kit(shell,c=>lam(c,{side:T3.DoubleSide})),K=-2.420;l.rod(0,K/2+.200,0,.016,-K-.300,0x2b3238,0,0,6);l.rod(0,K+.160,0,.075,.170,0x4a555c,0,0,12,.050);
  {const pts=[[.080,.100],[.150,.070],[.250,-.010],[.380,-.120],[.420,-.170],[.420,-.200]].map(([a,b])=>new T3.Vector2(a,b)),hood=mesh(new T3.LatheGeometry(pts,28),lam(0x71808a,{side:T3.DoubleSide}),false);hood.position.y=K;shell.add(hood);l.ring(0,K-.195,0,.420,.020,0xaab6bc,PI/2)}bake(shell);
  const bulb=mesh(new T3.SphereGeometry(.125,14,10),new T3.MeshBasicMaterial({color:0xfff2b8}),false);bulb.position.y=K-.150;
  /* the beam only brightens what is behind it, and leaves the strength alone */
  const beam=new T3.Mesh(new T3.CylinderGeometry(.400,.980,1.650,28,1,true),new T3.MeshBasicMaterial({color:0xffd98a,transparent:true,opacity:.070,depthWrite:false,side:T3.FrontSide,blending:T3.CustomBlending,blendSrc:T3.SrcAlphaFactor,blendDst:T3.OneFactor,blendSrcAlpha:T3.ZeroFactor,blendDstAlpha:T3.OneFactor}));beam.position.y=K-1.020;
  const glow=new T3.SpotLight(0xffd896,.780,0,.720,.550,0);glow.position.y=K-.060;glow.target.position.y=K-3;lamp.add(shell,bulb,beam);light.add(glow,glow.target);
  return DOCK={room,cradle,lamp,light,beam}}
/* seen from higher up the lamp is drawn up out of the picture, so that it never hides the ship; its light stays where it was */
function swing(t,up){const {lamp,light,beam}=dock(),a=CALM?.050:.115*Math.sin(t*1.900),b=CALM?0:.035*Math.sin(t*1.300+1);for(const q of [lamp,light]){q.position.set(LAMPX,LAMPY,-.250);q.rotation.set(b,0,a)}lamp.position.y+=Math.max(0,up-.420)*6;lamp.visible=up<1.050;beam.material.opacity=.070*clamp(1-(up-.420)*5,0,1)}
