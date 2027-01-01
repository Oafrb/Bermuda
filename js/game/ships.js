/* ---------- the paints that are more than a plain colour ---------- */
/* each is a few lines for the graphics chip, worked out dot by dot on the ship itself, so that the pattern goes with it. p is the place on the ship, bow at +x; n is which way the side faces in the world; ft is the time. What comes back is the paint, before the light falls on it */
const GLAZES={
  Rainbow:`float k=mod(floor((p.x-p.z*.45+p.y*.45+2.)/.19),6.);c=k<1.?vec3(1.,.16,.13):k<2.?vec3(1.,.50,.05):k<3.?vec3(1.,.86,.12):k<4.?vec3(.20,.78,.22):k<5.?vec3(.13,.52,1.):vec3(.60,.27,.95);`,
  Chrome:`c=metal(p,n,vec3(.20,.29,.37),vec3(.52,.64,.73),vec3(.84,.92,.97),vec3(1.25,1.28,1.30));`,
  Gold:`c=metal(p,n,vec3(.50,.26,.02),vec3(.86,.55,.05),vec3(1.,.77,.16),vec3(1.35,1.22,.66));`,
  Sunset:`float k=(p.x+.95)/1.9+(grain(p)-.5)*.10;k=clamp(k,0.,1.)*4.;c=mix(vec3(.36,.18,.72),vec3(.86,.22,.58),clamp(k,0.,1.));c=mix(c,vec3(1.,.30,.34),clamp(k-1.,0.,1.));c=mix(c,vec3(1.,.53,.14),clamp(k-2.,0.,1.));c=mix(c,vec3(1.,.83,.22),clamp(k-3.,0.,1.));`,
  Galaxy:`float a=cloud(p*3.1+4.),b=cloud(p*4.3+17.);c=mix(vec3(.07,.05,.24),vec3(.25,.13,.58),smoothstep(.30,.60,a));c=mix(c,vec3(.80,.24,.72),smoothstep(.54,.76,b)*.85);c=mix(c,vec3(.12,.50,.86),smoothstep(.60,.80,a)*.8);float s=grain(p+3.);if(s>.955)c=vec3(1.45,1.40,1.30)*(.62+.38*sin(ft*2.2+s*900.));`,
  Lava:`vec3 q=p*3.3+cloud(p*5.)*.7,i=floor(q),f=q-i;float d=9.,e=9.;for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)for(int z=-1;z<2;z++){vec3 o=vec3(x,y,z);float l=length(o+vec3(rough(i+o),rough(i+o+7.),rough(i+o+13.))-f);if(l<d){e=d;d=l;}else if(l<e)e=l;}float w=e-d,h=.5+.5*sin(ft*1.3+p.x*3.);c=mix(vec3(.20,.10,.11),vec3(.30,.15,.14),rough(i));if(w<.20)c=vec3(.66,.11,.04);if(w<.125)c=vec3(1.25,.38+.10*h,.05);if(w<.050)c=vec3(1.5,.92+.20*h,.25);`};
const GLAZET={value:0},COATS=[1,.640,.620,.600,.420];/* the shades of its paint that a hull has: see shade() */
const GLOSS=`varying vec3 fp,fn;varying float fc;uniform float ft;
float rough(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float grain(vec3 p){return rough(floor(p*26.+.5)+3.);}
float cloud(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(rough(i),rough(i+vec3(1,0,0)),f.x),mix(rough(i+vec3(0,1,0)),rough(i+vec3(1,1,0)),f.x),f.y),mix(mix(rough(i+vec3(0,0,1)),rough(i+vec3(1,0,1)),f.x),mix(rough(i+vec3(0,1,1)),rough(i+vec3(1,1,1)),f.x),f.y),f.z);}
/* polished metal: bright sky above, a dark line where the sea meets it, light off the water below; over the flat parts, bars of light that slide as the ship turns */
vec3 metal(vec3 p,vec3 n,vec3 a,vec3 b,vec3 c,vec3 d){float side=1.-smoothstep(.35,.75,abs(n.y)),u=side>.5?p.y*3.1+.10*sin(p.x*5.):fract((p.x+p.z*.7)*.85+n.x*.3+ft*.05)*.95,k=u+dot(n.xz,vec2(.45,.35))*side*.35;k=fract(k);return k<.16?b:k<.30?c:k<.38?d:k<.56?c:k<.68?b:k<.78?a:k<.90?b:c;}
`;
function glaze(m,tint){const {name}=FINISH[tint];m.onBeforeCompile=k=>{k.uniforms.ft=GLAZET;k.vertexShader='attribute float coat;varying vec3 fp,fn;varying float fc;\n'+k.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfp=position;fn=mat3(modelMatrix)*normal;fc=coat;');
  k.fragmentShader=GLOSS+k.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>\nif(fc>.01){vec3 p=floor(fp*26.+.513)/26.,n=normalize(fn),c=vec3(1.);${GLAZES[name]}diffuseColor.rgb=c*fc;}`)};
  m.customProgramCacheKey=()=>'glaze'+name;/* a copy of a material leaves this behind, unless told */m.clone=()=>glaze(new m.constructor().copy(m),tint);return m}

const roof=(o,tint,l,w,x,y,tilt=0)=>{const q=mesh(new T3.BoxGeometry(l,.050,w),lam(tint));q.position.set(x,y,0);q.rotation.z=tilt;o.add(q)};
const SHAPE={'':[boat0,.080,.310,1.160,1.020],t:[tanker0,.050,.345,1.230,1.130],f:[speed0,.090,.265,1.260,.980],s:[sub0,.200,.300,1.230,.960],w:[war0,.100,.340,1.330,1.180]};
function makeBoat(tint,ghost,k='',look=WEAR[tint]||0,upright=0){const [make,x,y,sx,sz]=SHAPE[k],o=mould((ghost?'g':'b')+k+tint+(look&&!ghost?'.'+look+(upright?'u':''):''),()=>look&&!ghost?dressUp(make(tint,ghost),k,look,upright):make(tint,ghost),!ghost&&FINISH[tint]?tint:'');if(ghost)o.children.forEach(c=>{c.material=c.material.clone();c.renderOrder=5});
  else{const c=new T3.Group(),hl=new T3.Mesh(haloG,haloM);hl.rotation.x=-PI/2;hl.position.y=.030;hl.visible=false;hl.scale.set(sx,sz,1);c.position.set(x,y,0);/* everything that rides on the water hangs from one frame, so a ship can fidget without losing its place */const body=new T3.Group();body.add(...o.children.slice(),c);o.add(hl,body);if(k==='s'){const q=new T3.Mesh(haloG,new T3.MeshBasicMaterial({color:0x0b3a5c,transparent:true,opacity:0,depthWrite:false}));q.rotation.x=-PI/2;q.scale.set(1,.620,1);q.visible=false;o.add(q);o.murk=q;o.down=0;body.add(o.scope=mould('scope',scope0))}o.halo=hl;o.cargo=c;o.body=body;o.fuss=0;o.afloat=1;o.toil=o.work=0;/* how far it is pushed down, rolled and pitched off its rest, and how fast each is moving */o.sway=[0,0,0,0,0,0];o.rotation.order='YXZ'}return o}

/* small things that make a hull a ship. All of it is baked into the one model, so it costs nothing to draw */
const shade=(c,k)=>new T3.Color(c).multiplyScalar(k).getHex(),IRON=0x5d6d78,GLASS=0x24506e,SOLE=0x5a3a24;
/* half the hull's width at x along it, h of the way up its side */
const flank=(path,L,B)=>{const s=new T3.Shape();path(s,L,B);const pts=s.getPoints(10).filter(q=>q.y>=0);return(x,h)=>{const k=.860+.140*h,x0=x/k;let best=0;for(let i=1;i<pts.length;i++){const a=pts[i-1],c=pts[i];if((a.x-x0)*(c.x-x0)<=0&&a.x!==c.x)best=Math.max(best,a.y+(c.y-a.y)*(x0-a.x)/(c.x-a.x))}return best*(.730+.270*h)}};
function trim(o,tint,{path,L,B,D,bay,sole,house,ports,holes}){const box=(x,y,z,l,h,w,c,tilt=0)=>{const q=mesh(new T3.BoxGeometry(l,h,w),lam(c),false);q.position.set(x,y,z);q.rotation.z=tilt;o.add(q);return q},rod=(x,y,z,k,h,c,rx=0,rz=0,n=8)=>{const q=mesh(new T3.CylinderGeometry(k,k,h,n),lam(c),false);q.position.set(x,y,z);q.rotation.set(rx,0,rz);o.add(q);return q},wide=flank(path,L,B);
  /* the wet part of the hull, darker, with a pale line painted round the top of it */
  const band=(lo,hi,c,out)=>{const u=new T3.Shape();path(u,L,B);const g=new T3.ExtrudeGeometry(u,{depth:1,bevelEnabled:false,curveSegments:4});g.rotateX(-PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++){const h=p.getY(i)<.5?lo:hi;p.setXYZ(i,p.getX(i)*(.860+.140*h)*out,h*D,p.getZ(i)*(.730+.270*h)*out)}g.computeVertexNormals();o.add(mesh(g,lam(c),false))};band(0,.300,shade(tint,.420),1.020);band(.300,.390,0xfff0cf,1.024);
  /* the hold: a sunken floor of dark planks inside a raised rim */
  const [x0,x1,w]=bay,l=x1-x0,mid=(x0+x1)/2;box(mid,sole-.009,0,l,.018,w*2,SOLE);for(let i=1;i<6;i++)box(x0+l*i/6,sole+.001,0,.014,.004,w*2,shade(SOLE,.550));for(const z of [-1,1])box(mid,sole+.014,z*(w+.018),l+.072,.064,.036,shade(tint,.640));for(const x of [x0-.018,x1+.018])box(x,sole+.014,0,.036,.064,w*2+.036,shade(tint,.640));
  /* scuppers along the side to let the water out, each with its stain, and portholes toward the bow */
  for(const z of [-1,1]){for(const x of holes){const at=wide(x,.780);box(x,D*.780,z*(at+.004),.075,.040,.020,0x0c1a28);box(x,D*.560,z*(wide(x,.560)+.003),.026,.070,.012,shade(tint,.620))}for(const x of ports){const at=wide(x,.700);rod(x,D*.740,z*(at+.004),.047,.020,0x16293a,PI/2);rod(x,D*.740,z*(at+.010),.028,.020,0xffe9a6,PI/2)}}
  /* the wheelhouse: glass across the front and round the sides, a door aft, a darker foot */
  const [hx,hy,hl,hh,hw,lean=0]=house,fx=hx+hl/2;for(const z of [-1,1]){box(hx+hl*.170,hy+hh*.160,z*(hw/2+.004),hl*.420,hh*.340,.012,GLASS,lean);box(hx-hl*.270,hy-hh*.060,z*(hw/2+.005),hl*.300,hh*.700,.014,0x7b4a26,lean);rod(hx-hl*.180,hy-hh*.080,z*(hw/2+.014),.010,.012,0xffd238,PI/2)}
  for(let i=0;i<3;i++)box(fx+.004-lean*hh*.160,hy+hh*.180,(i-1)*hw*.300,.014,hh*.360,hw*.240,i===1?0x3a7596:GLASS,lean);box(hx,hy-hh*.440,0,hl+.016,hh*.120,hw+.016,shade(tint,.600),lean);
  /* the foredeck: a winch, two bollards, and an anchor either side of the bow */
  const bow=L*.360,up=D+Math.max(0,bow-L*.250)*.260;box(bow,up+.022,0,.085,.055,.120,IRON);rod(bow,up+.050,0,.026,.150,0x2b3a45,PI/2);for(const z of [-1,1]){rod(bow-.120,up+.020,z*.130,.022,.070,0x1b2b38);const at=wide(L*.390,.800);box(L*.390,D*.820,z*(at+.010),.030,.095,.020,0x1b2b38);box(L*.390,D*.700,z*(at+.004),.085,.026,.022,0x1b2b38)}
  return{box,rod}}
/* a speedster: a lean, low hull with a knife of a bow, a white flash down the deck, and everything raked back */
function speed0(tint,ghost){const o=new T3.Group(),mt=c=>ghost?new T3.MeshBasicMaterial({color:c,transparent:true,opacity:.62,depthWrite:false}):lam(c),add=(g,m,a,b,c,tilt,...k)=>{const q=ghost||!k.length?new T3.Mesh(g,m):lined(g,m,...k);if(!ghost&&!k.length){q.castShadow=true;q.receiveShadow=true}q.position.set(a,b,c);q.rotation.z=tilt;o.add(q)};
  const s=new T3.Shape();s.moveTo(-.840,-.190);s.lineTo(-.840,.190);s.quadraticCurveTo(-.790,.275,-.560,.275);s.lineTo(.150,.265);s.quadraticCurveTo(.560,.195,1.000,0);s.quadraticCurveTo(.560,-.195,.150,-.265);s.lineTo(-.560,-.275);s.quadraticCurveTo(-.790,-.275,-.840,-.190);
  const g=new T3.ExtrudeGeometry(s,{depth:.230,bevelEnabled:false,curveSegments:5});g.rotateX(-PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++)if(p.getY(i)<.01){p.setX(i,p.getX(i)*.840);p.setZ(i,p.getZ(i)*.660)}else p.setY(i,.230+Math.max(0,p.getX(i)-.350)*.200);g.computeVertexNormals();
  add(g,mt(tint),0,0,0,0,1.090,1.240,1.280);add(new T3.BoxGeometry(.240,.180,.320),mt(0xfff6dc),-.600,.300,0,.200,1.200,1.160,1.240);if(!ghost)roof(o,tint,.260,.345,-.580,.400,.200);add(new T3.CylinderGeometry(.062,.078,.260,8),mt(ghost?tint:NAVY),-.705,.460,0,.520,1.300,1.080,1.300);
  if(!ghost){add(new T3.BoxGeometry(.300,.020,.085),mt(0xfff6dc),.800,.330,0,.200);add(new T3.BoxGeometry(.040,.200,.440),mt(tint),-.830,.320,0,.250,1.700,1.140,1.140);
    const box=(x,y,z,l,h,w,c,tl=0)=>{const q=mesh(new T3.BoxGeometry(l,h,w),lam(c),false);q.position.set(x,y,z);q.rotation.z=tl;o.add(q)},rod=(x,y,z,k,h,c,rx=0,rz=0)=>{const q=mesh(new T3.CylinderGeometry(k,k,h,8),lam(c),false);q.position.set(x,y,z);q.rotation.set(rx,0,rz);o.add(q)},rim=shade(tint,.640);
    box(.060,.250,0,.980,.026,.330,SOLE);for(let i=1;i<6;i++)box(-.430+.980*i/6,.264,0,.014,.004,.330,shade(SOLE,.550));for(const z of [-1,1]){box(.060,.270,z*.180,1.040,.056,.030,rim);for(const x of [-.460,-.260,-.060,.120]){box(x,.170,z*.256,.075,.034,.024,0x0c1a28)}box(-.560,.330,z*.164,.110,.070,.012,GLASS,.200);box(-.660,.295,z*.165,.065,.120,.012,0x7b4a26,.200);rod(-.800,.330,z*.110,.022,.200,0xa9b8c0,0,PI/2-.250)}for(const x of [-.440,.565])box(x,.270,0,.030,.056,.390,rim);
    for(let i=0;i<3;i++)box(-.484,.330,(i-1)*.098,.014,.075,.078,i===1?0x3a7596:GLASS,.200);rod(-.720,.505,0,.074,.050,0xfff0cf,0,.520)}return o}
/* a tanker: long, low and flat, with its bridge right aft */
const tankG=hullOf(shipPath,1.780,.690,.290,.500);
function tanker0(tint,ghost){const o=new T3.Group(),mt=c=>ghost?new T3.MeshBasicMaterial({color:c,transparent:true,opacity:.62,depthWrite:false}):lam(c),add=(g,m,a,b,c,...k)=>{const q=ghost?new T3.Mesh(g,m):k.length?lined(g,m,...k):mesh(g,m);q.position.set(a,b,c);o.add(q)};
  add(tankG,mt(tint),0,0,0,1.090,1.200,1.230);add(new T3.BoxGeometry(.230,.330,.460),mt(0xfff6dc),-.720,.440,0,1.240,1.100,1.180);if(!ghost)roof(o,tint,.260,.490,-.720,.620);add(new T3.CylinderGeometry(.080,.090,.260,8),mt(ghost?tint:NAVY),-.740,.720,0,1.260,1.080,1.260);
  if(!ghost){add(new T3.BoxGeometry(1.240,.030,.500),mt(0x8f4a34),.050,.305,0);add(new T3.BoxGeometry(1.220,.050,.040),mt(0xe9dcc0),.050,.335,0);
    const {box,rod}=trim(o,tint,{path:shipPath,L:1.780,B:.690,D:.290,bay:[-.560,.490,.250],sole:.322,house:[-.720,.440,.230,.330,.460],ports:[.440,.580],holes:[-.480,-.260,-.040,.160]});
    /* the pipework: a main down the middle, branches to each side, and a valve wheel at every joint */
    rod(-.035,.345,0,.024,1.020,0xe9dcc0,0,PI/2);for(const x of [-.420,-.035,.360]){rod(x,.345,0,.018,.440,0xc9b98f,PI/2);for(const z of [-.200,.200]){rod(x,.372,z,.030,.030,0xd8412f)}}
    for(let i=0;i<3;i++)box(-.600,.400,(i-1)*.135,.012,.055,.085,GLASS);rod(-.740,.770,0,.0865,.055,0xfff0cf);rod(-.740,.855,0,.092,.022,0x07131f)}return o}
function boat0(tint,ghost){const o=new T3.Group(),mt=c=>ghost?new T3.MeshBasicMaterial({color:c,transparent:true,opacity:.62,depthWrite:false}):lam(c),add=(g,m,a,b,c,...k)=>{const q=ghost?new T3.Mesh(g,m):lined(g,m,...k);q.position.set(a,b,c);o.add(q)};
  add(hullG,mt(tint),0,0,0,1.110,1.200,1.260);add(new T3.BoxGeometry(.260,.240,.360),mt(0xfff6dc),-.655,.420,0,1.230,1.120,1.220);if(!ghost)roof(o,tint,.290,.390,-.655,.555);add(new T3.CylinderGeometry(.085,.095,.300,8),mt(ghost?tint:NAVY),-.670,.680,0,1.250,1.080,1.250);
  if(!ghost){const {box,rod}=trim(o,tint,{path:shipPath,L:1.660,B:.590,D:.300,bay:[-.455,.530,.205],sole:.312,house:[-.655,.420,.260,.240,.360],ports:[.400,.530],holes:[-.420,-.200,.020,.220]});
    rod(-.670,.735,0,.0925,.060,0xfff0cf);rod(-.670,.835,0,.0975,.022,0x07131f);/* a vent, a lifebelt */box(-.575,.595,-.105,.070,.040,.070,IRON);const belt=mesh(new T3.TorusGeometry(.042,.016,5,10),lam(0xff7a3c),false);belt.position.set(-.655,.590,-.010);belt.rotation.x=PI/2;belt.position.x=-.560;o.add(belt)}
  return o}
/* its periscope is a part of its own, so it can be raised. Most of the pipe is down inside the tower until then */
function scope0(){const o=new T3.Group(),add=(g,c,x,y,k)=>{const q=k?lined(g,lam(c),...k):mesh(g,lam(c));q.position.set(x,y,0);o.add(q)};
  add(new T3.CylinderGeometry(.024,.024,.620,8),IRON,-.390,.705,[1.800,1.040,1.800]);add(new T3.BoxGeometry(.130,.066,.066),IRON,-.350,1.010,[1.250,1.450,1.450]);add(new T3.BoxGeometry(.012,.044,.046),0x9fd8ee,-.280,1.010);return o}
/* a submarine: a round hull low in the water, a tower with its periscope, and fins at the stern. Its cargo is lashed to the casing ahead of the tower */
function sub0(tint,ghost){const o=new T3.Group(),mt=c=>ghost?new T3.MeshBasicMaterial({color:c,transparent:true,opacity:.62,depthWrite:false}):lam(c),add=(g,m,x,y,z,k,rx=0,rz=0)=>{const q=ghost||!k?mesh(g,m,!ghost):lined(g,m,...k);q.position.set(x,y,z);q.rotation.set(rx,0,rz);o.add(q);return q},box=(l,h,w,c,x,y,z,k,rz=0)=>add(new T3.BoxGeometry(l,h,w),mt(c),x,y,z,k,0,rz),rod=(r,h,c,x,y,z,k,rx=0,rz=0,n=8)=>add(new T3.CylinderGeometry(r,r,h,n),mt(c),x,y,z,k,rx,rz);
  /* the hull, turned on a lathe: blunt at the bow, drawn out to a point astern */
  const g=new T3.LatheGeometry([[0,-.930],[.055,-.900],[.130,-.700],[.215,-.420],[.255,-.120],[.260,.350],[.235,.600],[.170,.780],[.085,.870],[0,.900]].map(([r,y])=>new T3.Vector2(r,y)),14);g.rotateZ(-PI/2);add(g,mt(tint),0,.110,0,[1.050,1.170,1.170]);
  box(1.180,.060,.270,ghost?tint:shade(tint,.640),.050,.335,0,ghost?0:[1.050,1.300,1.140]);
  /* the tower, leaning a little into the wind, with its fins, its lookout and its periscope */
  box(.340,.330,.200,0xfff6dc,-.430,.520,0,[1.160,1.110,1.280]);box(.360,.050,.220,tint,-.430,.700,0);
  /* fins at the stern */
  box(.200,.030,.620,ghost?tint:shade(tint,.640),-.760,.130,0,ghost?0:[1.200,1.800,1.080]);box(.190,.360,.034,ghost?tint:shade(tint,.640),-.780,.250,0,ghost?0:[1.200,1.110,1.900]);
  if(ghost)return o;
  rod(.012,.200,IRON,-.500,.800,.040);
  box(.150,.024,.460,shade(tint,.640),-.380,.560,0);for(const z of [-1,1]){rod(.052,.020,0x16293a,-.400,.500,z*.104,0,PI/2);rod(.032,.024,0xffe9a6,-.400,.500,z*.106,0,PI/2);
    /* a pale line along the side, and lit portholes toward the bow */box(.900,.034,.020,0xfff0cf,.020,.150,z*.254);for(const x of [.460,.600]){const w=x>.5?.232:.249;rod(.040,.020,0x16293a,x,.200,z*w*.930,0,PI/2);rod(.024,.024,0xffe9a6,x,.200,z*w*.940,0,PI/2)}}
  /* the deck: planks across the casing, a hatch at the bow, and a brass screw behind */
  for(let i=0;i<8;i++)box(.014,.004,.250,shade(tint,.420),-.140+i*.105,.367,0);rod(.070,.040,IRON,.560,.380,0);rod(.045,.090,0xe0a52e,-.950,.110,0,0,0,PI/2);for(const a of [0,1])box(.024,a?.300:.060,a?.060:.300,0xe0a52e,-.980,.110,0);
  return o}
/* a battleship: long and broad, a turret with two guns at the bow, a stepped bridge and a stout funnel */
const warG=hullOf(shipPath,1.960,.740,.310,.520);
function war0(tint,ghost){const o=new T3.Group(),mt=c=>ghost?new T3.MeshBasicMaterial({color:c,transparent:true,opacity:.62,depthWrite:false}):lam(c),add=(g,m,x,y,z,...k)=>{const q=ghost?new T3.Mesh(g,m):k.length?lined(g,m,...k):mesh(g,m);q.position.set(x,y,z);o.add(q);return q},STEEL=0x9fb0ba,DARK=0x465560;
  add(warG,mt(tint),0,0,0,1.080,1.190,1.210);
  const turret=(x,y,s)=>{add(new T3.CylinderGeometry(.150,.165,.060,10),mt(ghost?tint:DARK),x,y,0);add(new T3.BoxGeometry(.250,.120,.290),mt(ghost?tint:STEEL),x,y+.085,0,1.180,1.300,1.160);for(const z of [-.070,.070]){const q=add(new T3.CylinderGeometry(.026,.032,.300,7),mt(ghost?tint:DARK),x+s*.250,y+.120,z,...ghost?[]:[1.500,1.060,1.500]);q.rotation.z=PI/2-s*.120}};
  turret(.680,.345,1);
  add(new T3.BoxGeometry(.290,.270,.440),mt(0xfff6dc),-.420,.450,0,1.200,1.130,1.140);add(new T3.BoxGeometry(.200,.190,.280),mt(ghost?tint:STEEL),-.400,.680,0,1.260,1.160,1.200);add(new T3.CylinderGeometry(.075,.088,.250,8),mt(ghost?tint:NAVY),-.545,.740,0,1.280,1.080,1.280);
  if(ghost)return o;
  roof(o,tint,.240,.330,-.395,.795);
  const {box,rod}=trim(o,tint,{path:shipPath,L:1.960,B:.740,D:.310,bay:[-.230,.480,.250],sole:.322,house:[-.420,.450,.290,.270,.440],ports:[.300,.440,.580],holes:[-.560,-.360,-.160,.040]});
  for(let i=0;i<3;i++)box(-.298,.690,(i-1)*.085,.012,.070,.062,GLASS);rod(-.545,.790,0,.083,.050,0xfff0cf);rod(-.545,.868,0,.088,.022,0x07131f);
  /* a mast with its yard and a rangefinder, and a small gun on either side */
  rod(-.370,.960,0,.016,.300,DARK);box(-.370,1.030,0,.024,.024,.240,DARK);box(-.370,.850,0,.070,.050,.230,STEEL);for(const z of [-1,1]){box(-.150,.375,z*.305,.100,.070,.070,STEEL);rod(-.050,.390,z*.305,.014,.130,DARK,0,PI/2)}
  return o}
/* now and then a leaf or two goes tumbling across the whole screen on the wind, its shadow running over the sea beneath */
const LEAVES=(()=>{const p=[],tone=[];let lit=1;const add=(...v)=>v.forEach(q=>{p.push(...q);tone.push(lit,lit,lit)}),rib=[[-.500,.020,0],[-.200,0,0],[.150,0,0],[.500,.060,0]];for(const k of [-1,1]){lit=k<0?1:.720;const side=[[-.500,.020,0],[-.220,.110,k*.200],[.120,.120,k*.215],[.500,.060,0]];for(let i=0;i<3;i++)add(rib[i],side[i],side[i+1],rib[i],side[i+1],rib[i+1])}lit=.450;add([-.480,.020,-.030],[-.480,.020,.030],[-.760,.070,0]);
  const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(p,3));g.setAttribute('color',new T3.Float32BufferAttribute(tone,3));const q=new T3.InstancedMesh(g,new T3.MeshBasicMaterial({side:T3.DoubleSide,vertexColors:true}),4);q.castShadow=true;q.frustumCulled=false;q.visible=false;scene.add(q);return q})(),
  TINTS=['#b4d458','#86b545','#f0bb48','#dd8a3a'].map(c=>new T3.Color(c)),blown=[];let nextLeaf=6;
const shoreOf=(x,y,h)=>{const o=V(x,y,.5).unproject(cam).sub(cam.position);return cam.position.clone().addScaledVector(o,(h-cam.position.y)/o.y)};
function gust(dt){if(clock>nextLeaf&&!blown.length){nextLeaf=clock+10+Math.random()*10;const y=-.550+Math.random()*1.200,n=1+rnd(3);for(let i=0;i<n;i++){const h=2.300+Math.random()*1.200,a=shoreOf(-1.150,y+(Math.random()-.5)*.300,h),b=shoreOf(1.150,y+(Math.random()-.5)*.900,h);LEAVES.setColorAt(i,TINTS[rnd(4)]);blown.push({i,a,b,t:-i*(.090+Math.random()*.120),v:.150+Math.random()*.050,p:Math.random()*6,k:.560+Math.random()*.150})}LEAVES.instanceColor.needsUpdate=true;if(board&&awake)play('rustle')}
  if(!blown.length)return;LEAVES.visible=true;for(let i=0;i<4;i++){whiff.position.set(0,-9,0);whiff.scale.setScalar(.0001);whiff.updateMatrix();LEAVES.setMatrixAt(i,whiff.matrix)}
  for(const l of blown){/* it hurries, hangs, dips and loops: never a straight line */l.t+=dt*l.v*(1+.550*Math.sin(l.t*13+l.p)+1.200*dusk.value);if(l.t<=0)continue;const t=l.t,w=t*15+l.p,o=.550*Math.sin(w*.700)+.320*Math.sin(w*1.700);whiff.position.lerpVectors(l.a,l.b,t);whiff.position.x+=Math.sin(yaw)*o+.220*Math.cos(w*1.300);whiff.position.z+=Math.cos(yaw)*o+.220*Math.sin(w*1.300);whiff.position.y+=.450*Math.sin(w*.900);whiff.rotation.set(.950*Math.sin(w*.900),w*.800+l.p,.800*Math.sin(w*1.100));whiff.scale.setScalar(l.k);whiff.updateMatrix();LEAVES.setMatrixAt(l.i,whiff.matrix)}
  for(let i=blown.length;i--;)if(blown[i].t>=1)blown.splice(i,1);LEAVES.instanceMatrix.needsUpdate=true;if(!blown.length)LEAVES.visible=false}
/* a wisp of smoke from every funnel: a few pale puffs that swell, drift off on the wind and are gone */
const PUFFS=12,smokes=new T3.InstancedMesh(new T3.IcosahedronGeometry(1,0),new T3.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.820,depthWrite:false}),12*PUFFS),puffs=[...Array(12*PUFFS)].map((_,i)=>({t:-(i%PUFFS)/PUFFS-Math.floor(i/PUFFS)*.137%1,x:0,y:0,z:0,k:.8+Math.random()*.4,d:0})),CLEAN=new T3.Color('#f6f1e4'),SOOT=new T3.Color('#4a433f'),TAR=new T3.Color('#0d0b0c'),FUG=new T3.Color('#2b2728'),haze=new T3.Color();for(let i=0;i<12*PUFFS;i++)smokes.setColorAt(i,CLEAN);smokes.frustumCulled=false;scene.add(smokes);
/* how each kind of ship carries itself. pace: how long a step or a berthing takes; hop: how high it leaps; give: how far it squashes; nod: how much its bow swings; wash: the water it throws; spring: how quickly it rights itself.
   b is a tanker with a speedster's engines */
const GAITS={'':{pace:1,hop:1,give:1,nod:1,wash:.750,spring:1},t:{pace:1.500,hop:.420,give:.500,nod:.450,wash:1.250,spring:.420},f:{pace:.680,hop:.860,give:.700,nod:1.350,wash:.480,spring:1.700},s:{pace:1.050,hop:.300,give:.600,nod:.600,wash:.600,spring:.900},w:{pace:1.250,hop:.500,give:.550,nod:.600,wash:1.100,spring:.550},b:{pace:1.150,hop:.520,give:.550,nod:.600,wash:1.150,spring:.550}},gait=b=>GAITS[b.tank&&b.fast?'b':kit(b)],
  /* its horn, its engine under strain, and its engine on the move */VOICES={'':['toot','chug'],t:['bellow','throb','growl'],f:['beep','rev','zip'],s:['beep','chug'],w:['foghorn','throb','growl']},noise=(b,i,arg)=>{const n=VOICES[kit(b)][i];if(n)play(n,arg)};
const STACK={'':[-.670,.870],t:[-.740,.880],f:[-.765,.590],s:[-.430,.740],w:[-.545,.880]},whiff=new T3.Object3D(),tip=V(0,0,0);
/* idling, four small pale puffs in turn. Working, seven, quicker, bigger and darker, thrown up harder: chug, chug, chug. A speedster burns cleaner, with fewer and smaller. A tanker pours out all twelve, thick and black, even lying still */
function smoke(dt){puffs.forEach((u,i)=>{const id=Math.floor(i/PUFFS),m=models[id],b=G.boats[id],w=m?m.work:0,tar=b&&b.tank,lean=b&&b.fast&&!tar,rank=i%PUFFS*7%PUFFS,go=dt*(.420+.500*Math.max(w,u.d));u.t+=go;if(u.t>=1||u.t<0&&u.t+go>=0||u.t>=0&&!u.on){u.t=u.t>=1?0:Math.max(u.t,0);u.on=!(b&&b.sub)&&(tar||rank<(lean?2:4)||w>.150&&rank<(lean?5:7));u.d=w;u.live=1;if(m&&b){const [x,y]=STACK[kit(b)];tip.set(x,y,0);m.localToWorld(tip);u.x=tip.x;u.y=tip.y;u.z=tip.z}smokes.setColorAt(i,tar?haze.copy(FUG).lerp(TAR,Math.min(1,u.d*2)):haze.copy(CLEAN).lerp(SOOT,Math.min(1,u.d*(lean?.350:.850))));smokes.instanceColor.needsUpdate=true}
    const on=u.on&&u.live&&u.t>=0&&m&&b&&m.visible&&m.scale.x>.6,blow=1+2.500*dusk.value,up=1-(1-u.t)**(1+1.200*u.d);whiff.position.set(u.x+u.t*.340*blow,u.y+up*(.520+.380*u.d)*(tar?1.450:1),u.z-u.t*.160*blow);whiff.rotation.set(0,0,0);whiff.scale.setScalar(on?u.k*(tar?2.100:lean?.750:1)*(.040+.030*u.d+(.090+.075*u.d)*u.t)*Math.min(1,(1-u.t)*2.600):.0001);whiff.updateMatrix();smokes.setMatrixAt(i,whiff.matrix)});smokes.instanceMatrix.needsUpdate=true}
/* show what each quay still holds */
const shelves=()=>PORTS.forEach((P,i)=>P.stack?.forEach(q=>{q.count=Math.min(G.stock[i],P.goods.length);q.visible=q.count>0}));
let models=[];const haloG=(()=>{const s=new T3.Shape();hullPath(s,1.890,1.160);return new T3.ShapeGeometry(s)})(),haloM=new T3.MeshBasicMaterial({color:0xfffbe8,transparent:true,opacity:.8,depthWrite:false});const BS=1.160;
/* every cargo is carried at its real size: two in line along the deck, and on a tanker a second pair stacked on the first */
const sacks=k=>k==='coffee'||k==='sugar',TALL={oil:.385,banana:CRATEUP*1.080,coffee:.305,sugar:.305},/* places: where on deck each piece stands, when that is not simply one after another. 0 and 1 are on the deck side by side, 2 and 3 on top of them */lade=(c,hold,places)=>{c.clear();const at=places||hold.map((_,i)=>i);hold.forEach((k,i)=>{const q=load2(k),n=at[i];if(sacks(k))q.rotation.y=PI/2;q.position.set(places||hold.length>1?(n%2)*.600-.300:0,n>1?TALL[hold[at.indexOf(n-2)]]:0,0);c.add(q)})};
function stow(b,places){chips();const m=models[b.id],n=b.hold.length;/* every crate that comes aboard presses the ship down, and every one that leaves lets it up */if(m.laden!==undefined&&m.laden!==n)kick(m,n>m.laden?-1.150:.800,(Math.random()-.5)*2.200,(Math.random()-.5)*1.200);m.laden=n;lade(m.cargo,b.hold,places)}
/* a push on a ship: down, over on its side, or by the bow. The springs in fidget() bring it back, a little less each time */
const kick=(m,y=0,roll=0,pitch=0)=>{const w=m.sway;if(!w)return;w[1]+=y;w[3]+=roll;w[5]+=pitch};
