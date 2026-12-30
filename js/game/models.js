/* weld a group into as few meshes as it can be drawn with. Plain colours go into the vertices, so parts that differ only in colour become one;
   turned and tiled copies of a texture are worked into the uv marks, so they share a single picture. What is left hangs straight off the group */
let serial=0;function bake(root){root.updateMatrixWorld(true);const inv=root.matrixWorld.clone().invert(),sets=new Map(),v=new T3.Vector2();
  root.traverse(o=>{if(!o.isMesh||o.isInstancedMesh)return;const g=(o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()).applyMatrix4(new T3.Matrix4().multiplyMatrices(inv,o.matrixWorld)),P=g.attributes.position,Q=g.attributes.normal,U=g.attributes.uv,parts=Array.isArray(o.material)?g.groups.map(q=>[o.material[q.materialIndex],q.start,q.count]):[[o.material,0,P.count]];
    for(const [m,at,n] of parts){const t=m.map,plain=t&&t.repeat.x===1&&t.repeat.y===1&&!t.rotation,pic=t?plain?t.uuid:(t.image.serial||=++serial):'',key=[m.type,m.side,m.transparent,m.opacity,m.emissive?m.emissive.getHex():'',pic,o.castShadow,o.receiveShadow].join();
      let k=sets.get(key);if(!k)sets.set(key,k={m,o,plain,p:[],n:[],c:[],u:[]});if(t)t.updateMatrix();
      for(let i=at;i<at+n;i++){k.p.push(P.getX(i),P.getY(i),P.getZ(i));k.n.push(Q.getX(i),Q.getY(i),Q.getZ(i));k.c.push(m.color.r,m.color.g,m.color.b);if(t){v.set(U.getX(i),U.getY(i)).applyMatrix3(t.matrix);k.u.push(v.x,v.y)}}}g.dispose()});
  root.children.length=0;for(const k of sets.values()){const g=new T3.BufferGeometry(),put=(n,a,w)=>g.setAttribute(n,new T3.Float32BufferAttribute(a,w));put('position',k.p,3);put('normal',k.n,3);put('color',k.c,3);if(k.u.length)put('uv',k.u,2);
    const m=k.m.clone();m.color.set(0xffffff);m.vertexColors=true;if(k.m.map&&!k.plain){const t=k.m.map.clone();t.repeat.set(1,1);t.rotation=0;t.needsUpdate=true;m.map=t}const o=new T3.Mesh(g,m);o.castShadow=k.o.castShadow;o.receiveShadow=k.o.receiveShadow;root.add(o)}return root}
/* make a model once, then hand out copies that share its shapes and colours */
const moulds=new Map(),mould=(key,make)=>{if(!moulds.has(key))moulds.set(key,bake(make()));return moulds.get(key).clone()};

/* small helpers: place shapes and weld them into one */
const mat=(x,y,z,rx=0,ry=0,rz=0,k=1)=>new T3.Matrix4().compose(V(x,y,z),new T3.Quaternion().setFromEuler(new T3.Euler(rx,ry,rz)),V(k,k,k));
const weld=list=>{const p=[],n=[];for(const [g,m] of list){const q=(g.index?g.toNonIndexed():g.clone()).applyMatrix4(m);p.push(...q.attributes.position.array);n.push(...q.attributes.normal.array)}const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(p,3));g.setAttribute('normal',new T3.Float32BufferAttribute(n,3));return g};
const paint=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));const t=new T3.CanvasTexture(c);t.wrapS=t.wrapT=T3.RepeatWrapping;t.anisotropy=8;return t};

/* cargo, in miniature: steel oil drums, printed coffee sacks, crates of bananas */
const DRUM=new T3.CylinderGeometry(.160,.160,.440,12),RIB=new T3.CylinderGeometry(.171,.171,.046,12),LID=new T3.CylinderGeometry(.125,.125,.020,12);
/* a banana lying on its side: a bent tube, fat in the middle and drawn in to a stem at one end and a tip at the other. fat thickens it, for its outline */
const nana=(ends,fat=0)=>{const p=[],ix=[],N=6;ends.forEach(([t,r],i)=>{const a=t*.800,R=.240;for(let k=0;k<N;k++){const u=k/N*2*PI,q=R+Math.cos(u)*(r+fat);p.push(q*Math.cos(a)-.200,Math.sin(u)*(r+fat),q*Math.sin(a));if(i){const c=i*N+k,d=i*N+(k+1)%N;ix.push(c-N,d-N,c,d-N,d,c)}}});
    const cap=(o,flip)=>{for(let k=1;k<N-1;k++)ix.push(o,...(flip?[o+k,o+k+1]:[o+k+1,o+k]))};cap(0,1);cap((ends.length-1)*N);const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return g},
  PEEL=[[-.930,.019],[-.720,.036],[-.350,.049],[.050,.051],[.450,.046],[.780,.027],[.900,.015]],NANA=nana(PEEL),NANAK=nana([[-1.160,.013],...PEEL,[.970,.010]],.012),STEM=nana([[-1.150,.015],[-.900,.017]]),NIB=nana([[.870,.017],[.960,.010]]);
/* how much higher a crate of bananas stands on top of another: its floor rests on the corner posts of the one below, clear of the fruit */
const CRATEUP=.210;
const SACK=(()=>{const g=new T3.BoxGeometry(.600,.240,.420,8,4,6),p=g.attributes.position;for(let i=0;i<p.count;i++){const u=p.getX(i)/.300,w=p.getZ(i)/.210;p.setY(i,p.getY(i)*(.300+.700*Math.sqrt((1-u**4*.98)*(1-w**4*.98))));p.setX(i,p.getX(i)*(.910+.090*w*w));p.setZ(i,p.getZ(i)*(.860+.140*u*u))}g.computeVertexNormals();return g})();
const burlap=(g,w,h)=>{g.fillStyle='#ecd4a2';g.fillRect(0,0,w,h);g.fillStyle='rgba(140,96,44,.22)';for(let i=0;i<w;i+=4)g.fillRect(i,0,1.500,h);for(let i=0;i<h;i+=4)g.fillRect(0,i,w,1.500)};
const jute=paint(32,32,g=>burlap(g,32,32)),print=paint(120,84,g=>{burlap(g,120,84);g.fillStyle='#2f6d92';g.fillRect(12,0,7,84);g.fillRect(101,0,7,84);g.translate(60,42);g.rotate(-.500);g.fillStyle='#45240f';g.beginPath();g.ellipse(0,0,29,20,0,0,7);g.fill();g.strokeStyle='#f0dcb0';g.lineWidth=5;g.beginPath();g.moveTo(-27,3);g.bezierCurveTo(-9,-13,9,13,27,-3);g.stroke()});
const cotton=new T3.MeshLambertMaterial({color:0xf4f7fa}),sweet=new T3.MeshLambertMaterial({map:paint(120,84,g=>{g.fillStyle='#ffffff';g.fillRect(0,0,120,84);g.fillStyle='#2f6fb5';g.fillRect(10,0,8,84);g.fillRect(102,0,8,84);g.fillStyle='#d8412f';g.fillRect(40,22,40,40);g.fillStyle='#ffffff';g.fillRect(46,28,28,28);g.fillStyle='#d8412f';g.fillRect(53,35,14,14)})}),SUGARM=[cotton,cotton,sweet,cotton,cotton,cotton],juteM=new T3.MeshLambertMaterial({map:jute}),SACKM=[juteM,juteM,new T3.MeshLambertMaterial({map:print}),juteM,juteM,juteM];
const unit=(kind,up)=>mould('u'+kind+(up?1:0),()=>unit0(kind,up)),load2=kind=>mould('l'+kind,()=>load0(kind));
function unit0(kind,up){const o=new T3.Group(),add=(q,x,y,z,rx=0,ry=0,rz=0)=>{q.position.set(x,y,z);q.rotation.set(rx,ry,rz);o.add(q)};
  if(kind==='oil'){const d=new T3.Group();d.add(lined(DRUM,lam(0x3f86ad),1.260,1.120,1.260));for(const y of [-.195,-.066,.066,.195]){const m=mesh(RIB,lam(Math.abs(y)>.1?0xffd238:0x2c6485));m.position.y=y;d.add(m)}if(up){const l=mesh(LID,lam(0x6fb0d0));l.position.y=.222;d.add(l);const b=mesh(new T3.CylinderGeometry(.036,.036,.030,8),lam(NAVY));b.position.set(.060,.240,0);d.add(b)}add(d,0,up?.230:.165,0,0,0,up?0:PI/2)}
  else if(kind==='coffee')add(lined(SACK,SACKM,1.140,1.260,1.190),0,.125,0);
  else if(kind==='sugar')add(lined(SACK,SUGARM,1.140,1.260,1.190),0,.125,0);
  else{const box=(x,y,z,l,h,w,c)=>add(mesh(new T3.BoxGeometry(l,h,w),lam(c)),x,y,z),rim=(x,y,z,l,h,w)=>add(new T3.Mesh(new T3.BoxGeometry(l,h,w),dark),x,y,z);
    /* a shallow crate on four feet, which lift it over the rim of a ship's hold, with the fruit laid side by side */
    for(const x of [-.137,.137])for(const z of [-.120,.120])box(x,.025,z,.050,.050,.050,0x5a3a18);box(0,.076,0,.460,.052,.400,0x6b4423);box(0,.103,0,.450,.006,.390,0x7d4a22);rim(0,.092,0,.536,.104,.476);
    for(const k of [-1,1]){for(const [y,c] of [[.069,0x8a5528],[.115,0xa56a34]]){box(0,y,k*.209,.410,.038,.022,c);box(k*.239,y,0,.022,.038,.350,c)}for(const z of [-.197,.197]){box(k*.227,(.050+CRATEUP+.050)/2,z,.040,CRATEUP,.040,0x8a5528);rim(k*.227,(.050+CRATEUP+.050)/2,z,.064,CRATEUP,.064)}}
    for(const k of [-1,0,1]){const x=k*.132;add(mesh(NANA,lam(0xffe23c)),x,.154,0);add(mesh(STEM,lam(0x8f9a3a)),x,.154,0);add(mesh(NIB,lam(0x4a3018)),x,.154,0);add(new T3.Mesh(NANAK,dark),x,.154,0)}}
  return o}
/* a working ship's outline: square in the stern and full in the beam almost to the bow, so there is deck for two whole cargoes */
const shipPath=(c,L,B)=>{c.moveTo(-L*.5,-B*.38);c.lineTo(-L*.5,B*.38);c.quadraticCurveTo(-L*.47,B*.5,-L*.34,B*.5);c.lineTo(L*.150,B*.5);c.quadraticCurveTo(L*.360,B*.440,L*.5,0);c.quadraticCurveTo(L*.360,-B*.440,L*.150,-B*.5);c.lineTo(-L*.34,-B*.5);c.quadraticCurveTo(-L*.47,-B*.5,-L*.5,-B*.38)};
const hullOf=(path,L,B,D,from)=>{const s=new T3.Shape();path(s,L,B);const g=new T3.ExtrudeGeometry(s,{depth:D,bevelEnabled:false,curveSegments:4});g.rotateX(-PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++)if(p.getY(i)<.01){p.setX(i,p.getX(i)*.86);p.setZ(i,p.getZ(i)*.73)}else p.setY(i,D+Math.max(0,p.getX(i)-from)*.260);g.computeVertexNormals();return g};
function load0(kind){const o=new T3.Group(),put=(x,y,z,k)=>{const u=unit0(kind);u.position.set(x,y,z);u.scale.setScalar(k);o.add(u)};if(kind==='banana')put(.020,0,0,1.080);else if(kind==='oil'){put(0,0,-.160,.960);put(.040,0,.160,.960)}else put(.020,0,0,1.060);return o}

/* a palm: bent trunk, eight drooping fronds, each inked by a larger dark one beneath */
const frond=(w,l)=>{const g=new T3.ConeGeometry(.500,1,5,6);g.translate(0,.500,0);g.rotateZ(-PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++){const t=p.getX(i);p.setXYZ(i,t*l,p.getY(i)*.100+l*(.340*t-.780*t*t),p.getZ(i)*w*(.450+2.600*t))}g.computeVertexNormals();return g};
const crown=(w,l,odd)=>weld([0,1,2,3].map(k=>[frond(w,l*(k%2?.900:1)),mat(0,0,0,0,(k*2+odd)*PI/4+.200,0)])),LEAFA=crown(.330,.800,0),LEAFB=crown(.330,.740,1),LEAFK=weld([[crown(.430,.860,0),mat(0,0,0)],[crown(.430,.800,1),mat(0,0,0)]]);
const TRUNK=weld([0,1,2,3,4].map(i=>[new T3.CylinderGeometry(.060-.005*i,.068-.005*i,.210,6),mat(.026*i*i,.100+.190*i,0,0,0,-.120*i)]));
const green=[lam(0xb9d267,{side:T3.DoubleSide,emissive:0x2c3a12}),lam(0x86b355,{side:T3.DoubleSide,emissive:0x1f3312})],inkM=new T3.MeshBasicMaterial({color:NAVY,side:T3.DoubleSide}),bark=lam(0xb07f45);


/* a beach hut on short stilts: cane walls, a mat for a door, and a deep shaggy roof of straw laid in three skirts, with a carved tiki standing guard */
function shed(){const o=new T3.Group(),add=(q,x,y,z,rx=0,ry=0,rz=0)=>{q.position.set(x,y,z);q.rotation.set(rx,ry,rz);o.add(q);return q},box=(x,y,z,l,h,w,c)=>add(mesh(new T3.BoxGeometry(l,h,w),lam(c)),x,y,z),rod=(x,y,z,k,h,c,rx=0,rz=0)=>add(mesh(new T3.CylinderGeometry(k,k,h,7),lam(c)),x,y,z,rx,0,rz);
  for(const x of [-.340,.340])for(const z of [-.420,0,.420])rod(x,.050,z,.035,.200,0x6b4423);add(lined(new T3.BoxGeometry(.860,.050,1.020),lam(0x9a6433),1.080,1.500,1.070),0,.135,0);for(let i=0;i<5;i++)box(0,.162,-.400+i*.200,.860,.004,.012,0x5b3517);
  add(lined(new T3.BoxGeometry(.600,.340,.780),lam(0xb07a3c),1.110,1.060,1.090),-.040,.330,0);for(const z of [-1,1])for(let i=0;i<7;i++)rod(-.300+i*.087,.330,z*.392,.034,.340,i%2?0xd9ae62:0xc4934a);for(const x of [-1,1])for(let i=0;i<9;i++)if(x<0||Math.abs(i-4)>1)rod(-.040+x*.302,.330,-.348+i*.087,.034,.340,i%2?0xd9ae62:0xc4934a);
  box(.262,.310,0,.020,.300,.250,0x2c190d);for(let i=0;i<4;i++)box(.290,.330-(i%2)*.012,-.090+i*.060,.012,.250-(i%2)*.030,.046,i%2?0xe8c476:0xc8973f);rod(.290,.470,0,.020,.330,0x6b4423,PI/2);for(const z of [-1,1]){box(-.040,.350,z*.428,.170,.130,.014,0x2c190d);box(-.040,.424,z*.450,.200,.020,.070,0x8a5a2a)}
  /* the straw: each skirt a ring whose lower edge hangs ragged, and loose stalks lying down the slope */
  const skirt=(y,h,a,b,c,n)=>{const g=new T3.CylinderGeometry(a,b,h,n,1,true),p=g.attributes.position;for(let i=0;i<p.count;i++)if(p.getY(i)<0){const k=Math.round((Math.atan2(p.getZ(i),p.getX(i))+PI)/(2*PI)*n)%n,j=[0,.070,.020,.095,.035][k%5];p.setXYZ(i,p.getX(i)*(1+j*.500),p.getY(i)-j*.700,p.getZ(i)*(1+j*.500))}g.scale(.900,1,1.080);g.computeVertexNormals();add(lined(g,new T3.MeshLambertMaterial({color:c,side:T3.DoubleSide}),1.080,1.060,1.070),-.020,y,0)},
    stalk=(t,y0,r0,y1,r1,c)=>{const a=V(Math.cos(t)*r0*.900-.020,y0,Math.sin(t)*r0*1.080),b=V(Math.cos(t)*r1*.900-.020,y1,Math.sin(t)*r1*1.080),q=mesh(new T3.BoxGeometry(.018,a.distanceTo(b),.018),lam(c),false);q.position.copy(a).add(b).multiplyScalar(.5);q.quaternion.setFromUnitVectors(V(0,1,0),a.clone().sub(b).normalize());o.add(q)};
  skirt(.560,.240,.440,.700,0xc89a40,20);skirt(.715,.230,.270,.520,0xdcb256,18);skirt(.880,.240,.060,.340,0xeccb74,15);for(let i=0;i<26;i++){const t=i*2.400;stalk(t,.668,.462,.452,.712,i%3?0x9a6f28:0xf0d68a);if(i<20)stalk(t+.300,.818,.292,.612,.532,i%3?0xa87c30:0xf6e2a0);if(i<13)stalk(t+.100,.985,.080,.772,.352,i%2?0xb98a38:0xfff0b8)}
  rod(-.020,1.010,0,.058,.060,0x7b4a26);for(let i=0;i<7;i++){const t=i/7*2*PI;add(mesh(new T3.CylinderGeometry(.006,.020,.150,5),lam(i%2?0xf0d68a:0xd2a54a)),-.020+Math.cos(t)*.045,1.085,Math.sin(t)*.045,Math.sin(t)*.420,0,-Math.cos(t)*.420)}
  /* the tiki */const tk=[.450,-.400];box(tk[0],.330,tk[1],.120,.420,.130,0x7b4a26);box(tk[0],.555,tk[1],.150,.050,.170,0xc93f26);for(const z of [-.034,.034])box(tk[0]+.062,.450,tk[1]+z,.012,.046,.040,0xfff0cc);box(tk[0]+.066,.395,tk[1],.022,.070,.026,0x5b3517);box(tk[0]+.062,.325,tk[1],.012,.050,.096,0x24120a);box(tk[0]+.068,.325,tk[1],.010,.018,.084,0xfff0cc);for(const y of [.200,.260])box(tk[0],y,tk[1],.128,.018,.138,0xe0a93c);
  o.userData=lam(0xffffff);return o}

/* a market stall under a striped awning */
const awning=(a,b)=>paint(64,64,g=>{for(let i=0;i<8;i++){g.fillStyle=i%2?a:b;g.fillRect(0,i*8,64,8)}}),CLOTH=[awning('#b8482f','#fff1d0'),awning('#1d3f66','#f0c04a')];
const SHADES=[];
function stall(rich){const o=new T3.Group(),k=rich?.940:1.060,top=new T3.Object3D(),bench=lined(new T3.BoxGeometry(.360,.280,k*.780),lam(0x9a6433),1.140,1.080,1.080);top.position.set(-.040,.640,0);top.rotation.z=-.300;top.scale.z=k;SHADES.push({top,rich});bench.position.set(.200,.140,0);o.add(top,bench);for(const z of [-.420,.420])for(const [x,h] of [[-.400,.760],[.320,.520]]){const p=mesh(new T3.CylinderGeometry(.030,.030,h,6),lam(0x5b3517));p.position.set(x,h/2,z*k);o.add(p)}return o}

/* boats */
const hullG=hullOf(shipPath,1.660,.590,.300,.420),slipG=hullOf(hullPath,1.360,.570,.300,.250);
/* the shipyard's quay: a red gantry crane over a half-plated hull, and steel in a stack */
function works(){const o=new T3.Group(),red=lam(0xc2472f),steel=lam(0x8fa3ae),add=(q,x,y,z)=>{q.position.set(x,y,z);o.add(q);return q},box=(w,h,d,m,x,y,z,...k)=>add(lined(new T3.BoxGeometry(w,h,d),m,...k),x,y,z);
  const h=add(lined(slipG,lam(0x8a4a32),1.100,1.200,1.200),.020,.040,.420);h.rotation.y=PI/2;h.scale.set(1.250,1,1.150);for(const z of [-.150,.120,.390,.660])add(mesh(new T3.BoxGeometry(.520,.060,.070),steel),.020,.360,z+.080);
  for(const x of [-.420,.420])for(const z of [-.560,1.420])box(.110,1.150,.110,red,x,.575,z,1.500,1.050,1.500);for(const x of [-.420,.420])box(.120,.120,2.180,red,x,1.180,.430,1.500,1.500,1.050);box(1.020,.140,.260,lam(0xffd238),0,1.290,.150,1.080,1.450,1.300);add(mesh(new T3.BoxGeometry(.030,.600,.030),lam(NAVY)),0,.950,.150);
  for(const [i,a] of [[0,.05],[1,-.08],[2,.04]]){const p=box(.620,.070,.460,steel,-.020,.040+i*.085,-1.220,1.090,1.200,1.120);p.rotation.y=a}return o}
