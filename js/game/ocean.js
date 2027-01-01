/* ---------- the ocean between the maps: one great sea with an island for each map, which sailing.js takes a boat across. North is away from the camera (-z), and every island has its jetty on the south side ---------- */
const OCEAN=new T3.Scene(),OTIME={value:0},/* how wide an island is as it is built, and how much smaller it is set down in the sea */COAST0=3.500,ISLE=.740,COAST=COAST0*ISLE,/* how near a boat can come to its middle, and how near is close enough to land */HULL0=3.400,CALL=7,/* one dot of the picture, measured on the water: across, and north to south. Everything out here is drawn in dots of this one size: see seaGrain() in screen.js */DOT={value:new T3.Vector2(.060,.066)},
  /* where each island lies. They wind away from the first to the last, far enough apart that the next is only just out of sight */
  PLACES={bermuda:[0,0],banana:[22,-15],slick:[2,-32],mayhem:[-25,-20],volcano:[-46,-38],triple:[-22,-55],pirates:[10,-60],night:[37,-45],shark:[55,-20]},
  /* what the sea is like round each: 1 oil, 2 night, 3 storm */WATERS={slick:1,night:2,triple:3},
  ISLES=MAPS.filter(M=>!M.lesson).map((M,n)=>{const [x,z]=PLACES[M.id]||[n*22,22];return{id:M.id,n,x,z,seed:n*1.700+.4,tall:3}}),
  /* the edge of the ocean: past it there is only mist */BOUNDS=(()=>{const X=ISLES.map(q=>q.x),Z=ISLES.map(q=>q.z);return{x0:Math.min(...X)-15,x1:Math.max(...X)+15,z0:Math.min(...Z)-15,z1:Math.max(...Z)+22}})(),
  outside=(x,z)=>Math.max(BOUNDS.x0-x,x-BOUNDS.x1,BOUNDS.z0-z,z-BOUNDS.z1,0);
/* how far out the shore of an island lies, looking along a. The sea's own sum below has to match */
const shoreAt=(q,a)=>COAST0*(1+.060*Math.sin(a*3+q.seed)+.040*Math.sin(a*5+q.seed*2)),
  /* rocks that stand in the sea: [x, z, how big]. They keep clear of the islands, and of the straight way from each to the next */
  ROCKS=(()=>{const l=[];for(let i=0;i<400&&l.length<46;i++){const x=BOUNDS.x0+4+(BOUNDS.x1-BOUNDS.x0-8)*grit(i,3),z=BOUNDS.z0+4+(BOUNDS.z1-BOUNDS.z0-8)*grit(7,i),off=ISLES.slice(1).every((b,k)=>{const a=ISLES[k],u=b.x-a.x,v=b.z+6-a.z-6,t=clamp(((x-a.x)*u+(z-a.z-6)*v)/(u*u+v*v),0,1);return Math.hypot(x-a.x-u*t,z-a.z-6-v*t)>3.500});if(off&&ISLES.every(q=>Math.hypot(q.x-x,q.z-z)>10)&&l.every(q=>Math.hypot(q[0]-x,q[1]-z)>6))l.push([x,z,.4+.500*grit(i,i+5)])}return l})();
/* what every kind of water out here is made with: random numbers, smooth noise, a 4x4 dither, and a net of bright lines like sunlight on a sea bed */
const SEANOISE=`float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.y);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  float d2(vec2 a){a=floor(a);return fract(a.x*.5+a.y*a.y*.75);}
  float net(vec2 p,float s){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 o=vec2(x,y),k=i+o;vec2 r=o+.5+.38*sin(s+6.28*vec2(h(k),h(k+17.3)))-f;float d=dot(r,r);if(d<a){b=a;a=d;}else b=min(b,d);}return sqrt(b)-sqrt(a);}`;
/* the sea: swells that roll down the chart and break, shallows with sunlight playing in them, and surf that runs in on every beach. One patch of water to each dot of the picture, and ten steps a second like the sea on the board */
const ocean0=()=>new T3.Mesh(new T3.PlaneGeometry(150,170),new T3.ShaderMaterial({uniforms:{t:OTIME,P:DOT,I:{value:ISLES.map(q=>new T3.Vector4(q.x,q.z,q.seed,WATERS[q.id]||0))}},vertexShader:'varying vec2 v;void main(){vec4 q=modelMatrix*vec4(position,1.);v=q.xz;gl_Position=projectionMatrix*viewMatrix*q;}',fragmentShader:`precision highp float;varying vec2 v;uniform float t;uniform vec2 P;uniform vec4 I[${ISLES.length}];
  ${SEANOISE}
  /* five blues, from the deep to the lit back of a swell */
  vec3 blue(float k){return k<1.?vec3(.055,.375,.655):k<2.?vec3(.075,.435,.715):k<3.?vec3(.100,.500,.770):k<4.?vec3(.150,.570,.820):vec3(.250,.660,.870);}
  void main(){vec2 cell=floor(v/P),q=(cell+.5)*P;float s=floor(t*10.)*.1,di=d2(mod(cell,4.)*.5)*.25+d2(mod(cell,4.))+.03;
    /* the island nearest to here */vec4 w=I[0];float d=1e9;for(int i=0;i<${ISLES.length};i++){vec2 r=q-I[i].xy;float l=dot(r,r);if(l<d){d=l;w=I[i];}}d=sqrt(d);
    vec2 way=(q-w.xy)/max(d,.01);float a=atan(way.y,way.x),e=d/(${COAST.toFixed(3)}*(1.+.06*sin(a*3.+w.z)+.04*sin(a*5.+w.z*2.))),wob=.10*(n(q*1.1+s*.25)-.5),kind=w.w;
    /* a swell: a long back that catches the light, a white lip where it breaks, and shade in front. They come in lengths, which swell up and die away, and lie down before an island */
    vec2 D=vec2(.33,.944);float side=dot(q,vec2(.944,-.33)),u=dot(q,D)*.50+1.5*n(q*vec2(.17,.13)+3.)+.34*n(q*.55+vec2(0.,s*.10))-s*.30,row=floor(u),f=u-row,
      amp=smoothstep(.50,.82,n(vec2(side*.30+row*5.3,row*3.1+s*.09)))*smoothstep(1.9,2.9,e),pool=n(q*vec2(.10,.15)+vec2(s*.03,0.))*.65+n(q*vec2(.33,.46)-s*.04)*.35;
    float lit=3.05-2.3*smoothstep(.34,.68,pool)+amp*(1.55*smoothstep(.12,.62,f)*step(f,.62)-1.15*step(.62,f)*(1.-smoothstep(.66,.98,f)));
    vec3 c=blue(clamp(lit+(di-.5)*.75,0.,4.9));
    /* the lip, thickest in the middle of its length and torn at the ends, and the lace it leaves behind it */
    float torn=n(vec2(side*2.3+row*9.,s*.55+row)),thick=P.y*.5*(1.+2.2*smoothstep(.45,.95,amp)),back=.62-f;
    if(amp>.26+.40*torn){if(back>0.&&back<thick)c=vec3(.93,.99,1.);else if(back>thick+P.y*.6&&back<.34*amp&&net(q*vec2(1.3,2.4)+vec2(0.,-s*.25),s*.9)<.15*(1.-back/(.34*amp)))c=mix(c,vec3(.70,.90,.96),.75);}
    /* now and then the sun winks on the water */
    {vec2 k=floor(cell/18.),o=abs(cell-k*18.-3.-floor(vec2(h(k+5.1),h(k+9.7))*12.));float r=h(k),b=fract(s*.17+r*9.);if(r>.45&&b<.14&&e>2.2){float z=b>.04&&b<.10?2.:1.;if(o.x+o.y<.5||min(o.x,o.y)<.5&&max(o.x,o.y)<z-.5+step(1.5,z)*.5)c=mix(c,vec3(1.),.85);}}
    /* the shallows, one shade to a step, with the net of sunlight in them */
    float glow=net(q*1.35+vec2(s*.10,-s*.06),s*1.1),web=step(glow,.085);
    c=mix(c,vec3(.14,.60,.80),step(di,smoothstep(3.1,2.5,e+wob*3.)));c=mix(c,vec3(.25,.75,.82),step(e+wob*1.6,1.95));c=mix(c,vec3(.45,.87,.84),step(e+wob,1.50));c=mix(c,vec3(.72,.95,.85),step(e+wob*.8,1.20));
    c=mix(c,c+vec3(.13,.11,.07),web*step(di,smoothstep(2.7,1.9,e))*step(1.16,e));
    /* oil lying on the water, with a sheen on it */
    bool oil=false;if(kind>.5&&kind<1.5){float o=n(q*.42+9.+s*.015)*.8+n(q*1.3+3.-s*.03)*.2,r=e+(o-.5)*1.3;if(r<2.05&&e>1.16){oil=true;float g=fract(o*2.2+s*.03);c=g<.035?vec3(.72,.34,.62):g<.070?vec3(.28,.60,.62):g<.105?vec3(.32,.32,.70):vec3(.085,.085,.16);c=mix(vec3(.13,.16,.28),c,step(.10,2.05-r));}}
    /* the night that hangs over one of them, and the gloom of the storms */
    if(kind>1.5){float k=step(di,smoothstep(${(CALL/COAST+.55).toFixed(2)},1.9,e+wob*2.));c=mix(c,kind<2.5?c*vec3(.30,.38,.66):c*vec3(.58,.68,.82),k);}
    /* surf: three waves at different points on their way in. Each rises out at sea as a few dashes, joins up, and runs up the beach. The last of it washes to and fro on the sand */
    for(int i=0;i<3;i++){float g=s*.085+float(i)/3.+.10*sin(a*2.+w.z),k=fract(g),on=1.02+.72*(1.-k)*(1.-k*.25),x=e+wob*.9-on;
      float gap=n(way*3.6+vec2(float(i)*7.+floor(g)*3.7,s*.06)),join=smoothstep(.02,.75,k);if(gap<.16+.62*join*(oil?.6:1.)){if(x>0.&&x<P.y*(.36+.30*k))c=vec3(.97,1.,1.);else if(x>0.&&x<.16*k&&di<.42*(1.-x/(.16*k)))c=mix(c,vec3(1.),.55);}}
    float lap=1.040+.040*sin(s*.9+a*2.)+.015*sin(s*1.7-a*3.);c=mix(c,vec3(1.),step(e+wob*.5,lap));
    /* beyond the last of the chart, banks of mist */
    vec2 o=max(vec2(${BOUNDS.x0.toFixed(1)},${BOUNDS.z0.toFixed(1)})-v,v-vec2(${BOUNDS.x1.toFixed(1)},${BOUNDS.z1.toFixed(1)}));float m=max(o.x,o.y)+6.*(n(v*.16+vec2(t*.05,0.))-.5)+2.5*(n(v*.55-t*.06)-.5);c=mix(c,vec3(.80,.93,.96),step(di,smoothstep(.5,5.,m))*.75);c=mix(c,vec3(.94,.98,.99),step(4.2,m));
    gl_FragColor=vec4(c,1.);}`}));
/* the stones each rock is made of, as they are drawn and as a ship runs into them: [x, z, how far out it reaches at the water] */
const STONES=ROCKS.map(([x,z,k],i)=>[[0,0,1],[.800,.300,.600]].slice(0,1+i%2).map(([a,b,c])=>[x+a*k,z+b*k,k*c]));
/* the water round the rocks: a pale shelf under it, a ring of foam that swells and sinks, and rings that run out from it */
const surf0=()=>{const pos=[],one=[],two=[];for(const l of STONES){const [a,b=a]=l,R=a[2]*1.6+1.1;for(const [u,w] of [[-1,-1],[-1,1],[1,1],[-1,-1],[1,1],[1,-1]]){pos.push(a[0]+u*R,.008,a[1]+w*R);one.push(...a);two.push(...b)}}const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(pos,3));g.setAttribute('one',new T3.Float32BufferAttribute(one,3));g.setAttribute('two',new T3.Float32BufferAttribute(two,3));
  const m=new T3.Mesh(g,new T3.ShaderMaterial({uniforms:{t:OTIME,P:DOT},vertexShader:'attribute vec3 one,two;varying vec3 A,B;varying vec2 v;void main(){A=one;B=two;v=position.xz;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',fragmentShader:`precision highp float;varying vec3 A,B;varying vec2 v;uniform float t;uniform vec2 P;
  ${SEANOISE}
  void main(){vec2 cell=floor(v/P),q=(cell+.5)*P;float s=floor(t*10.)*.1,di=d2(mod(cell,4.)*.5)*.25+d2(mod(cell,4.))+.03,e=min(distance(q,A.xy)-A.z,distance(q,B.xy)-B.z)+.16*(n(q*2.3+s*.30)-.5),k0=A.x*1.7+A.y;
    vec2 way=normalize(q-A.xy);vec4 c=vec4(0.);if(di<smoothstep(.85,.25,e))c=vec4(.20,.66,.83,1.);if(e<.34)c=vec4(.38,.81,.86,1.);
    for(int i=0;i<2;i++){float g=s*.22+float(i)*.5+fract(k0),k=fract(g),x=e-.12-.75*k;if(abs(x)<P.y*.62&&n(way*2.6+vec2(floor(g)*5.3+k0,float(i)*3.))>.28+.50*k)c=vec4(.90,.99,1.,1.);}
    if(e<.13+.07*sin(s*1.6+k0+2.*n(way*2.+s*.2)))c=vec4(1.);if(c.a<.5)discard;gl_FragColor=c;}`}));m.frustumCulled=false;return m};
/* the ground of an island: a beach, and a rise in the middle. hill is how high, heart where the green begins */
const KINDS={bermuda:{},banana:{hill:.450,heart:.740},slick:{sand:['#d9c08a'],grass:['#a89a68'],hill:.250},mayhem:{hill:.300},volcano:{sand:['#8b7f7c'],grass:['#6a9a4a'],hill:.300,heart:.780},triple:{sand:['#d3c9a4'],grass:['#6fa868']},pirates:{sand:['#efd79a'],grass:['#8f9c62'],hill:.350},night:{sand:['#8f97bd'],grass:['#40698a'],hill:.500},shark:{hill:.180,heart:.450}},
  rise=(q,x,z)=>{const k=KINDS[q.id]||{},f=Math.hypot(x,z)/shoreAt(q,Math.atan2(z,x));return f>.99?-.300:.320*Math.min(1,(1-f)*3.200)+(k.hill??.550)*Math.max(0,1-(f/.720)**2)**1.200};
function shoal(q){const A=72,R=16,pos=[],col=[],idx=[],k=KINDS[q.id]||{},C=l=>l.map(h=>new T3.Color(h)),sand=C(k.sand||['#fbde9a']),grass=C(k.grass||['#80c752']),heart=k.heart||.620;
  for(let i=0;i<=R;i++)for(let j=0;j<A;j++){const a=j/A*2*PI,f=i/R,r=shoreAt(q,a)*f,x=r*Math.cos(a),z=r*Math.sin(a),c=(f<heart+.060*Math.sin(a*4+q.seed)+.040*Math.sin(a*9)?grass:sand)[0];pos.push(x,f>.999?-.300:rise(q,x,z),z);col.push(c.r,c.g,c.b);if(i<R){const a0=i*A+j,b0=i*A+(j+1)%A;idx.push(a0,b0,a0+A,b0,b0+A,a0+A)}}
  const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(pos,3));g.setAttribute('color',new T3.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();return mesh(g,new T3.MeshLambertMaterial({vertexColors:true}),false)}
/* a storm's own dots are made the same as the picture's, and it goes from dot to dot */
const inDots=m=>{m.uniforms.P=DOT;m.fragmentShader='uniform vec2 P;'+m.fragmentShader.replace('(floor(u*15.)+.5)/15.','(floor(u/P)+.5)*P').replace(/floor\(u\*15\.\)/g,'floor(u/P)');return m},onDot=(v,k)=>Math.round(v/DOT.value[k])*DOT.value[k];
/* what makes each island its own. put() stands a thing on the ground at x, z; on.push() gives it something to do in every frame, and what is put with live() is left out of the one welded model, so that it can move */
const LANDMARKS={
  /* where it all begins: a hut among palms, and the black triangle with its red eye */
  bermuda({put,palm,live,on,q}){put(shed(),-1.300,.400,.500,1.350);palm(-2.200,-.500,2.700,1.400);palm(.300,1.300,.200,1.200);palm(2.200,.700,-.300,1.300);palm(-.700,-1.900,1.800,1.300);
    const t=new T3.Group(),face=(pts,c)=>{const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(pts.flat(),3));g.computeVertexNormals();t.add(new T3.Mesh(g,new T3.MeshBasicMaterial({color:c,side:T3.DoubleSide})))},T=[0,3.500,0],L=[-1.350,-.300,.500],F=[.350,-.300,1.250],R=[1.350,-.300,-.300],B=[-.200,-.300,-1.200];face([T,L,F],0x1b1830);face([T,F,R],0x332a5a);face([T,R,B],0x1b1830);face([T,B,L],0x151226);
    const eye=new T3.Group();for(const [r,c,z] of [[.400,0x5a1420,0],[.290,0xd8301f,.020],[.170,0xff7a4d,.040],[.070,0xfff1cf,.060]]){const m=new T3.Mesh(new T3.CircleGeometry(r,16),new T3.MeshBasicMaterial({color:c}));m.position.z=z;eye.add(m)}eye.position.set(-.300,.950,.810);eye.rotation.set(-.250,-.420,0);t.add(eye);live(t,.900,-.800);on.push(s=>eye.scale.setScalar(1+.080*Math.sin(s*1.700)));q.tall=4.200},
  /* a plantation: palms in rows, crates in a heap, and one enormous banana */
  banana({put,palm,q}){for(const [x,z,r,k] of [[-2.300,-.900,2.700,1.400],[-1.300,-1.900,2.200,1.500],[.200,-2.300,1.400,1.450],[1.600,-1.800,.700,1.500],[2.500,-.700,.100,1.350],[-2.600,.600,3.100,1.150],[2.500,.900,-.400,1.100]])palm(x,z,r,k);
    const b=new T3.Group(),n=new T3.Group(),K=6.400;for(const [g,c] of [[NANA,0xffe23c],[STEM,0x8f9a3a],[NIB,0x4a3018]])n.add(mesh(g,lam(c)));n.add(new T3.Mesh(NANAK,dark));n.scale.setScalar(K);n.rotation.set(0,0,-PI/2);n.position.y=1.550;b.add(n);b.rotation.y=-PI/2;put(b,0,-.700,0);
    for(const [x,z,l] of [[-1.300,1.200,0],[-.500,1.450,0],[-.900,1.300,1],[1.400,1.100,0]])put(unit('banana'),x,z,.200*x,1.500,l*CRATEUP*1.500);q.tall=3.100},
  /* a derrick that nods over the oil, and its drums */
  slick({put,live,on,q}){const t=new T3.Group(),bar=(a,b,w,c)=>{const A=V(...a),d=V(...b).sub(A),m=mesh(new T3.BoxGeometry(w,d.length(),w),lam(c));m.position.copy(A).addScaledVector(d,.5);m.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());t.add(m)},S=.850,T=.180,H=3.100,at=(u,v,f)=>{const k=S+(T-S)*f;return[u*k,H*f,v*k]},ring=[[-1,-1],[1,-1],[1,1],[-1,1]];
    for(const [u,v] of ring)bar(at(u,v,0),at(u,v,1),.100,0xc8432b);for(let i=0;i<4;i++)ring.forEach(([u,v],j)=>{const [w,z]=ring[(j+1)%4],f=i/4,g=(i+1)/4;bar(at(u,v,f),at(w,z,g),.055,0xfff0cf);bar(at(u,v,g),at(w,z,g),.070,0xc8432b)});
    const cap=lined(new T3.BoxGeometry(.620,.160,.620),lam(0x465560),1.100,1.200,1.100);cap.position.y=H;t.add(cap);put(t,-.900,-.700,.300);
    const jack=new T3.Group(),arm=lined(new T3.BoxGeometry(1.900,.170,.200),lam(0xffc52e),1.040,1.300,1.240),head=lined(new T3.CylinderGeometry(.260,.260,.220,10,1,false),lam(0xffc52e),1.150,1.100,1.150);head.rotation.x=PI/2;head.position.x=.980;jack.add(arm,head);jack.position.y=1.150;const o=new T3.Group(),leg=lined(new T3.CylinderGeometry(.060,.300,1.150,4),lam(0x465560),1.160,1.020,1.160);leg.position.y=.570;o.add(leg,jack);live(o,1.400,-.500,-.250);on.push(s=>jack.rotation.z=.240*Math.sin(s*1.500));
    for(const [x,z,r] of [[-1.700,1.100,0],[-1.150,1.350,1],[-1.500,1.700,2],[1.600,1.200,.5],[2.100,.900,1.500]])put(unit('oil',1),x,z,r,1.550);q.tall=4},
  /* two yards with one boat between them, up on its stilts */
  mayhem({put,palm,q}){for(const [x,r] of [[-2,.400],[2,-.400]]){const h=shed();h.userData.color.set(0x5d6f7a);put(h,x,-.500,r-PI/2,1.300)}const o=new T3.Group(),m=makeBoat('#d81e0c',0);m.halo.visible=false;m.position.y=.620;m.scale.setScalar(1.500);o.add(m);for(const x of [-.800,0,.800])for(const z of [-.330,.330]){const p=lined(new T3.BoxGeometry(.130,.700,.130),lam(0x8a5a34),1.250,1.040,1.250);p.position.set(x,.320,z);o.add(p)}put(o,0,.300,.250);
    const c=new T3.Group(),box=(l,h,w,k,x,y,z=0,tilt=0)=>{const b=lined(new T3.BoxGeometry(l,h,w),lam(k),1+.060/l,1+.060/h,1+.060/w);b.position.set(x,y,z);b.rotation.z=tilt;c.add(b)};box(.180,2.700,.180,0xffb91c,0,1.350);box(2.300,.150,.150,0xffb91c,.500,2.650);box(.340,.300,.300,0x465560,-.500,2.560);box(.030,.800,.030,0x24384a,1.450,2.200);box(.160,.120,.160,0x24384a,1.450,1.780);put(c,-.900,-1.500,0);palm(1.100,-1.900,1,1.300);palm(-2.600,1,3,1.100);q.tall=3.500},
  /* a volcano, awake */
  volcano({put,palm,live,on,q}){const A=26,R=7,pos=[],col=[],ix=[],C=h=>new T3.Color(h),rock=[C('#6b4a44'),C('#7b5750')],ash=C('#4c3634'),hot=C('#ff7a1f');for(let i=0;i<=R;i++)for(let j=0;j<A;j++){const f=i/R,a=j/A*2*PI,r=(.620+1.750*(1-f)**1.350)*(1+.070*Math.sin(a*5+f*3)+.040*Math.sin(a*9)),run=Math.sin(a*2+.6+f*.9)>.930&&f>.25,c=run?hot:f>.820?ash:rock[(i+j)&1];pos.push(r*Math.cos(a),2.900*f+.120*Math.sin(a*3)*f,r*Math.sin(a));col.push(c.r,c.g,c.b);if(i<R){const a0=i*A+j,b0=i*A+(j+1)%A;ix.push(a0,a0+A,b0,b0,a0+A,b0+A)}}
    const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(pos,3));g.setAttribute('color',new T3.Float32BufferAttribute(col,3));g.setIndex(ix);g.computeVertexNormals();live(mesh(g,new T3.MeshLambertMaterial({vertexColors:true,side:T3.DoubleSide})),0,-.700);
    const fire=new T3.MeshBasicMaterial({color:0xff7a1f}),pool=new T3.Mesh(new T3.CircleGeometry(.640,20),fire);pool.rotation.x=-PI/2;live(pool,0,-.700,0,2.660);const puffs=[...Array(6)].map((_,i)=>{const m=new T3.Mesh(new T3.IcosahedronGeometry(1,1),new T3.MeshBasicMaterial({color:i%2?0x6a5f63:0x857a7d}));live(m,0,-.700);return m});
    on.push(s=>{fire.color.setRGB(1,.480+.120*Math.sin(s*3.100),.120);puffs.forEach((m,i)=>{const f=(s*.130+i/6)%1;m.position.set(f*1.300+.120*Math.sin(s+i*2),3.100+f*2.300,-.700-f*.400);m.scale.setScalar(.120+.560*Math.sin(Math.min(1,f*1.150)*PI))})});
    palm(-2.600,.800,3,1.200);palm(2.500,1,-.200,1.250);palm(1.600,1.700,-1,1);q.tall=5},
  /* three storms going round a hut that has lost its palms' leaves to them */
  triple({put,palm,on,q}){put(shed(),0,-.100,-PI/2,1.400);palm(-1.700,-1,2.600,1.300);palm(1.800,-.900,.400,1.300);palm(-1.700,1.300,2.200,1);
    const none={value:0},storms=[0,1,2].map(i=>{const o=new T3.Group();[[1.450,.400,0],[1,.850,7]].forEach(([R,y,s],k)=>{const m=new T3.Mesh(new T3.PlaneGeometry(R*3.200,R*3.200),inDots(cloudM(R,1+i*20+s,0,none,none,none)));m.rotation.x=-PI/2;m.position.y=y;m.renderOrder=20+k;o.add(m)});OCEAN.add(o);return o});
    on.push(s=>storms.forEach((o,i)=>{const a=s*.170+i*2*PI/3;o.position.set(onDot(q.x+4.700*Math.cos(a),'x'),0,onDot(q.z-.300+3.800*Math.sin(a),'y'))}));q.tall=2.900;q.storms=storms},
  /* a great skull of bone with its face turned up to the sky, two crossed bones behind it, and a black ship at anchor */
  pirates({put,palm,live,on,q}){const bone=lam(0xe6dabc),worn=lam(0xd2c198),hole=new T3.MeshBasicMaterial({color:0x1d1526}),o=new T3.Group(),
      part=(g,m,x,y,z,a=1,b=1,c=1,edge=0)=>{const s=edge?lined(g,m,1+edge/a,1+edge/b,1+edge/c):mesh(g,m);s.position.set(x,y,z);s.scale.set(a,b,c);o.add(s);return s},ball=(r,d=2)=>new T3.IcosahedronGeometry(r,d);
    /* the dome, the cheeks, and the upper jaw that narrows down to the teeth */
    part(ball(1.300),bone,0,.420,-.150,1.080,1,1,.060);for(const e of [-1,1])part(ball(.420,1),bone,e*.860,-.440,.620,1,.800,.900,.140);part(new T3.CylinderGeometry(.800,.620,.800,10),bone,0,-.800,.420,1,1,.820,.090);
    /* the holes: two big eyes that lean in, and a nose like a heart upside down */
    for(const e of [-1,1]){const s=part(ball(.480),hole,e*.520,.020,1.000,1,1.080,.420);s.rotation.z=e*.280;part(ball(.110,1),new T3.MeshBasicMaterial({color:0xff5a2e}),e*.480,-.020,1.230,1,1,.400);const n=part(ball(.125,1),hole,e*.085,-.560,1.060,.800,1.350,.500);n.rotation.z=e*.420}
    /* the teeth, with dark between them, and a crack in the dome */
    part(new T3.BoxGeometry(1.060,.420,.200),hole,0,-1.040,1.000);for(let i=0;i<4;i++)part(new T3.BoxGeometry(.200,.360,.160),lam(0xfffbea),(i-1.500)*.255,-1.030,1.060);
    for(const [x,y,r,l] of [[.420,.900,.500,.460],[.600,.640,-.500,.340]]){const c=part(new T3.BoxGeometry(.060,l,.060),hole,x,y,Math.sqrt(Math.max(0,1.690-x*x-(y-.420)**2))-.130);c.rotation.z=r}
    o.rotation.x=-.880;put(o,0,-.300,0,1.080,.900);
    for(const e of [-1,1]){const c=new T3.Group(),rod=lined(new T3.CylinderGeometry(.170,.170,4.900,8),worn,1.400,1.020,1.400);rod.rotation.z=PI/2;c.add(rod);for(const x of [-2.450,2.450])for(const z of [-.170,.170]){const k=lined(ball(.260,1),worn,1.230,1.230,1.230);k.position.set(x,0,z);c.add(k)}put(c,0,-.450,e*.600,1,.120)}
    palm(-2.550,.350,2.900,1.150);palm(2.600,.300,.200,1.150);for(const [x,z] of [[-1.450,1.650],[1.650,1.500]]){const c=lined(new T3.BoxGeometry(.620,.360,.420),lam(0x8a4a24),1.100,1.160,1.140),g=mesh(new T3.BoxGeometry(.640,.070,.440),lam(0xffc52e)),d=new T3.Group();c.position.y=.180;g.position.y=.270;d.add(c,g);put(d,x,z,x*.300)}
    const ship=corsair.clone(true);ship.scale.setScalar(1.100);OCEAN.add(ship);on.push(s=>{ship.position.set(q.x+4.300,.030*Math.sin(s*2),q.z+1.200);ship.rotation.set(.050*Math.sin(s*1.600),2.100+.060*Math.sin(s*.400),0);if(Math.abs(HELM.x-q.x)<22&&Math.abs(HELM.z-q.z)<26)flap()});q.block=[[4.300,1.200,1.200]];q.tall=3.400},
  /* a lighthouse whose beam goes round, and a patrol boat that goes round too */
  night({put,palm,live,on,q}){const o=new T3.Group(),ring=(r0,r1,h,y,c)=>{const m=lined(new T3.CylinderGeometry(r1,r0,h,14),lam(c),1.090,1.020,1.090);m.position.y=y;o.add(m)};for(let i=0;i<5;i++)ring(.640-i*.065,.575-i*.065,.560,.280+i*.560,i%2?0xf4f7fa:0xd8321c);ring(.480,.480,.100,2.850,0x24384a);ring(.260,.260,.420,3.100,0xffe9a6);ring(.420,.050,.380,3.500,0xd8321c);put(o,-.300,-.800);
    /* the beam: two flat blades of light, drawn over whatever is behind them */
    const beam=new T3.Group(),s0=new T3.Shape();s0.moveTo(0,.100);s0.lineTo(6.500,1.100);s0.lineTo(6.500,-1.100);s0.lineTo(0,-.100);const glow=new T3.MeshBasicMaterial({color:0xffe9a6,transparent:true,opacity:.300,depthWrite:false,side:T3.DoubleSide});for(const r of [0,PI]){const m=new T3.Mesh(new T3.ShapeGeometry(s0),glow);m.rotation.set(-PI/2,0,r);beam.add(m)}live(beam,-.300,-.800,0,3.100);on.push(s=>beam.rotation.y=s*.700);
    for(const [x,z,l] of [[1.300,.900,0],[1.900,1.100,0],[1.600,1,1],[-1.500,1.400,0]])put(unit('sugar'),x,z,x,1.600,l*.450);palm(-2.300,.200,2.900,1.200);palm(2.300,-.700,.300,1.200);
    const c=new T3.Group();c.add(cop0());OCEAN.add(c);on.push(s=>{const a=-s*.160;c.position.set(q.x+5.200*Math.cos(a),.030*Math.sin(s*2.200),q.z-.400+4.300*Math.sin(a));c.rotation.y=Math.atan2(4.300*Math.cos(a),5.200*Math.sin(a));});q.cop=c;q.tall=4.300},
  /* a low beach with a bitten surfboard, and fins all round it */
  shark({put,palm,on,q}){palm(-1.700,-1.100,2.500,1.400);palm(-.800,-1.800,1.800,1.300);palm(2.100,-.900,.300,1.250);put(shed(),1,-.200,-.900,1.250);
    const b=new T3.Shape();b.moveTo(0,0);b.quadraticCurveTo(-.460,.900,0,2.100);b.quadraticCurveTo(.300,1.700,.330,1.350);b.lineTo(.150,1.250);b.lineTo(.290,1.120);b.lineTo(.110,.980);b.lineTo(.330,.820);b.quadraticCurveTo(.250,.300,0,0);const g=new T3.ExtrudeGeometry(b,{depth:.100,bevelEnabled:false}),o=new T3.Group();o.add(lined(g,lam(0xff6f4f),1.120,1.050,1.500));const line=mesh(new T3.BoxGeometry(.060,1.700,.020),lam(0xfff3d2));line.position.set(-.050,1,.110);o.add(line);o.rotation.z=-.140;put(o,-1.300,.900,.250,1.100);
    const sign=new T3.Group(),post=mesh(new T3.BoxGeometry(.100,1,.100),lam(0x6b4423)),face=lined(new T3.BoxGeometry(1,.620,.080),lam(0xffc52e),1.080,1.120,1.500),fin=mesh(new T3.ConeGeometry(.210,.420,3),new T3.MeshBasicMaterial({color:0x10243c}));post.position.y=.450;face.position.y=1.050;fin.position.set(0,1.030,.050);fin.scale.z=.100;sign.add(post,face,fin);put(sign,-.100,1.600,-.100);
    const fins=[0,1,2].map(()=>{const f=fin0();f.scale.multiplyScalar(.850);OCEAN.add(f);return f});on.push(s=>fins.forEach((f,i)=>{const d=i%2?-1:1,a=d*s*(.300+.050*i)+i*2.100,r=4.300+i*.550;f.position.set(q.x+r*Math.cos(a),0,q.z+r*.820*Math.sin(a));f.rotation.y=Math.atan2(-d*r*.820*Math.cos(a),-d*r*Math.sin(a))+.140*Math.sin(s*2+i);f.userData.fin1.rotation.x=.250}));q.fins=fins;q.tall=2.900}};
/* everything is made the first time somebody puts to sea */
let CHARTED=null;function chartOcean(){if(CHARTED)return CHARTED;const on=[],trees=[],shade0=new T3.MeshBasicMaterial({color:0x2f7a3c,side:T3.DoubleSide}),sea0=ocean0();sea0.rotation.x=-PI/2;OCEAN.add(sea0);
  const sun=new T3.DirectionalLight(0xfff0cf,.900);sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);Object.assign(sun.shadow.camera,{left:-25,right:25,top:25,bottom:-25,near:1,far:80});sun.shadow.bias=-.002;sun.shadow.normalBias=.050;OCEAN.add(sun,sun.target,new T3.HemisphereLight(0xe2f3ff,0xd9c08a,.620));
  for(const q of ISLES){const fixed=new T3.Group(),moving=new T3.Group(),stand=(to,o,x,z,r=0,k=1,up=0)=>{o.position.set(x,rise(q,x,z)+up,z);o.rotation.y+=r;o.scale.multiplyScalar(k);to.add(o);return o};
    const kit={q,on,/* what has been welded already has its colours in its corners, and is left as it is */put(o,x,z,r,k,up){let welded=false;o.traverse(m=>welded||=!!m.material?.vertexColors);return stand(welded?moving:fixed,o,x,z,r,k,up)},live:(o,x,z,r,up)=>stand(moving,o,x,z,r,1,up),palm(x,z,r,k){const o=new T3.Group(),head=new T3.Group(),low=mesh(LEAFK,shade0,false);low.position.y=-.012;low.scale.set(.940,1,.940);head.add(mesh(LEAFA,green[0]),mesh(LEAFB,green[1]),low);head.position.set(.440,.960,0);o.add(lined(TRUNK,bark,1.250,1.010,1.250),head);stand(fixed,o,x,z,r,k)}};
    (LANDMARKS[q.id]||LANDMARKS.bermuda)(kit);q.tall*=ISLE;
    /* the jetty */const pier=new T3.Group(),p={put(o,x,y,z){o.position.set(x,y,z);pier.add(o);return o}};quay(p,1.100,2.400,0,0);pier.position.set(0,-.060,COAST0+.650);fixed.add(pier);
    const o=new T3.Group();o.add(shoal(q),bake(fixed),moving);o.scale.setScalar(ISLE);o.position.set(q.x,0,q.z);OCEAN.add(o);q.model=o}
  /* the rocks, and the water round them */
  {const r=new T3.Group();STONES.forEach((l,i)=>{for(const [x,z,k] of l){const m=lined(new T3.DodecahedronGeometry(k,0),lam(i%3?0x8a8f98:0x9b8f86),1.080,1.080,1.080);m.position.set(x,k*.250,z);m.rotation.set(i,i*2,i*3);r.add(m)}});OCEAN.add(bake(r),surf0())}
  return CHARTED={sun,sea0,on}}
/* the way from each island to the next: dashes on the water, gold as far as it has been won */
const COURSE=new T3.Group(),WON=new T3.MeshBasicMaterial({color:0xffc52e}),AHEAD=new T3.MeshBasicMaterial({color:0xd7f1f7});OCEAN.add(COURSE);
function course1(won){if(!COURSE.children.length)for(let i=1;i<ISLES.length;i++){const a=ISLES[i-1],b=ISLES[i],p=[],A=[a.x,a.z+5.200],B=[b.x,b.z+5.200],u=B[0]-A[0],v=B[1]-A[1],L=Math.hypot(u,v),bend=(i%2?1:-1)*.090*L,at=f=>[A[0]+u*f-v/L*bend*Math.sin(f*PI),A[1]+v*f+u/L*bend*Math.sin(f*PI)],n=Math.round(L/1.300);
    for(let k=0;k<n;k++){const [x,z]=at((k+.2)/n),[x1,z1]=at((k+.720)/n);if([a,b].some(q=>Math.hypot(x-q.x,z-q.z)<4.900))continue;const d=Math.hypot(x1-x,z1-z),s=(x1-x)/d*.110,c=(z1-z)/d*.110,c0=[x-c,z+s],c1=[x1-c,z1+s],c2=[x1+c,z1-s],c3=[x+c,z-s];for(const q of [c0,c1,c2,c0,c2,c3])p.push(q[0],.015,q[1])}
    const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(p,3));const m=new T3.Mesh(g,AHEAD);COURSE.add(m)}
  COURSE.children.forEach((m,i)=>{m.material=won(i)?WON:AHEAD;m.material.side=T3.DoubleSide})}
