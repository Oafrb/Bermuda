/* ---------- things on the board ---------- */
/* a picture from a file. Until it arrives a painted stand-in is used, and it is asked for again as often as it takes, so a dropped connection never leaves the sea or the islands black */
const tex=(f,k,tones)=>{const c=sheet(128,128),g=c.getContext('2d'),w=(x,y)=>Math.sin(x*.090+1.700*Math.sin(y*.060))+Math.sin(y*.110-x*.040+1.300*Math.sin(x*.050));for(let y=0;y<128;y+=2)for(let x=0;x<128;x+=2){g.fillStyle=tones[clamp(Math.floor((w(x,y)+2)/4*tones.length+(Math.random()-.5)*1.200),0,tones.length-1)];g.fillRect(x,y,2,2)}const t=new T3.Texture(c);t.wrapS=t.wrapT=T3.MirroredRepeatWrapping;t.repeat.set(k,k);t.needsUpdate=true;
  let done=false;const get=n=>{if(done)return;const i=new Image(),late=setTimeout(()=>get(n+1),12000);i.onload=()=>{clearTimeout(late);if(done)return;done=true;t.image=i;t.needsUpdate=true};i.onerror=()=>{clearTimeout(late);setTimeout(()=>get(n+1),Math.min(5000,300*2**n))};i.src=!n&&window.ART?.[f]||'images/'+f+(n>1?'?'+n:'')};get(0);return t};
const dark0=()=>new T3.MeshBasicMaterial({color:0x11253a,side:T3.BackSide}),NAVY=0x11253a,lam=(c,o)=>new T3.MeshLambertMaterial({color:c,...o}),dark=new T3.MeshBasicMaterial({color:NAVY,side:T3.BackSide});
const mesh=(g,m,cast=true)=>{const o=new T3.Mesh(g,m);o.castShadow=cast;o.receiveShadow=true;return o};
/* heavy outline: the same shape, slightly larger, turned inside out */
const lined=(g,m,x=1.12,y=1.12,z=1.12)=>{const a=new T3.Group(),b=mesh(g,m);g.computeBoundingBox();const c=g.boundingBox.getCenter(V(0,0,0)),o=new T3.Mesh(g,dark);o.scale.set(x,y,z);o.position.set(c.x*(1-x),c.y*(1-y),c.z*(1-z));a.add(b,o);return a};
const water=mesh(new T3.PlaneGeometry(120,120),new T3.MeshLambertMaterial({map:tex('sea.jpg',3,['#2f7fa6','#3d90ae','#4a9fb4','#5cb0ba','#74c0bd'])}),false);water.rotation.x=-PI/2;water.scale.y=LONG;water.renderOrder=-3;scene.add(water);
/* the painted sea is never quite still: the picture itself sways, faint crests travel over it, and both grow stronger round a storm.
   It is all drawn like an old game: in square pixels, sixteen to the unit as on the printed lanes, moving ten steps a second, with a 4x4 dither in place of soft edges */
const swayT={value:0},EDDIES=[0,1,2].map(()=>V(0,0,0));water.material.onBeforeCompile=k=>{k.uniforms.wt=swayT;k.uniforms.wS={value:EDDIES};k.uniforms.wild=dusk;
  k.vertexShader='varying vec2 wp;\n'+k.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwp=(modelMatrix*vec4(position,1.)).xz;');
  k.fragmentShader='varying vec2 wp;uniform float wt,wild;uniform vec3 wS[3];float d2(vec2 a){a=floor(a);return fract(a.x*.5+a.y*a.y*.75);}float hp(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float np(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hp(i),hp(i+vec2(1,0)),f.x),mix(hp(i+vec2(0,1)),hp(i+vec2(1,1)),f.x),f.y);}\n'+k.fragmentShader.replace('#include <map_fragment>',`vec2 cell=floor(wp*16.),wq=(cell+.5)/16.,cm=mod(cell,4.);float ws=floor(wt*10.)*.1,di=d2(cm*.5)*.25+d2(cm)+.03;float st=0.;for(int i=0;i<3;i++){float d=distance(wq,wS[i].xy);st=max(st,wS[i].z*(1.-smoothstep(1.6,5.6,d)));}
    vec2 sw=vec2(sin(wq.y*1.30+ws*.70)+.6*sin(wq.x*.90-wq.y*2.10+ws*1.05),cos(wq.x*1.10-ws*.60)+.6*sin(wq.x*2.30+wq.y*.80-ws*.95));
    sw+=st*1.5*vec2(sin(wq.y*3.10+ws*2.3),cos(wq.x*2.90-ws*2.1));
    /* the monsoon: short steep seas driven slantwise, each with a dark trough, a pale back and a torn white crest, on the same small grid as everything else */
    float steep=0.,tall=0.,rip=0.,sea1=0.,cap=0.,lace=0.;if(wild>.004){vec2 g=wq;float run=dot(g,vec2(.50,.87)),side=dot(g,vec2(.87,-.50)),tk=wt*.62,bend=1.5*np(vec2(side*.55,run*.30-tk*.3))+.5*np(g*1.7+tk*.4),ph=run*.82-tk+bend,row=floor(ph);sea1=fract(ph);steep=pow(sea1,2.2)*(1.-smoothstep(.93,1.,sea1));tall=smoothstep(.30,.62,np(vec2(side*.62+row*5.3,row*3.7+wt*.10)));
    float ph2=run*1.9-side*.55-tk*1.7+np(g*1.3-tk*.5)*1.6;rip=pow(fract(ph2),3.)*smoothstep(.45,.75,np(vec2(side*1.3+floor(ph2)*3.1,floor(ph2)*7.7)));
    float torn=np(vec2(side*3.1+row*9.,run*7.-tk*3.));cap=smoothstep(.80,.90,sea1)*(1.-smoothstep(.955,.99,sea1))*step(.34,torn)*tall;lace=smoothstep(.50,.80,sea1)*(1.-step(.80,sea1))*step(.70,torn)*tall;}
    sw+=wild*2.6*vec2(sin(wq.y*2.30+wt*1.7)+.5*sin(wq.x*3.7+wt*2.6),cos(wq.x*2.10-wt*1.5)+steep*1.6);
    /* the picture is read one pixel at a time and sways by whole pixels */
    vec2 to=(wq-wp+floor(sw*1.024+.5)/16.)*.025;vec4 texelColor=mapTexelToLinear(texture2D(map,vUv+to*vec2(1.,-1./${LONG.toFixed(3)})));
    float cp=wq.y*2.10+wq.x*.75+1.7*sin(wq.x*.62+ws*.22)+.8*sin(wq.y*.47-ws*.17)-ws*.85,cr=sin(cp),brk=sin(wq.x*1.70-wq.y*.60+ws*.31)*sin(wq.x*.53+wq.y*.91-ws*.23);
    /* a crest: a hard pale line that breaks up into loose pixels at its ends, a thin wash trailing behind it and a line of shade under its front */
    float ends=step(di,smoothstep(.05,.42,brk)),top=step(.980,cr),front=step(cos(cp),0.),lift=ends*max(top,.42*(1.-front)*step(di,smoothstep(.80,.99,cr))),shade=ends*(1.-top)*front*step(.900,cr);
    float ch=sin(wq.x*3.30+2.2*sin(wq.y*1.10+ws*.9)-ws*1.9)*sin(wq.y*2.90-ws*1.4);
    texelColor.rgb*=1.+.022*cr;texelColor.rgb+=lift*vec3(.135,.145,.125)-shade*vec3(.050,.045,.030)+st*(step(di,smoothstep(.62,.86,ch))*vec3(.12,.14,.15)-step(di,smoothstep(.35,.9,-ch))*.055);
    texelColor.rgb*=1.+wild*(.30*steep*tall+.12*rip-.26*tall*(1.-smoothstep(0.,.34,sea1)));
    texelColor.rgb=mix(texelColor.rgb,vec3(.90,.97,1.),wild*clamp(cap*.70+lace*.24+step(.80,rip)*.26,0.,.92));
    diffuseColor*=texelColor;`)};

const hullPath=(c,L,B)=>{c.moveTo(-L*.5,-B*.36);c.lineTo(-L*.5,B*.36);c.quadraticCurveTo(-L*.46,B*.5,-L*.3,B*.5);c.lineTo(L*.06,B*.5);c.quadraticCurveTo(L*.24,B*.46,L*.5,0);c.quadraticCurveTo(L*.24,-B*.46,L*.06,-B*.5);c.lineTo(-L*.3,-B*.5);c.quadraticCurveTo(-L*.46,-B*.5,-L*.5,-B*.36)};
const BERTH=2.480,GAP=1.060;/* a shipyard's docks reach further out, and its ships lie wholly inside them */PORTS.forEach(P=>{P.dry=P.kind==='yard';P.berth=P.dry?2.370:BERTH;P.gap=P.dry?1.160:GAP});PORTS.forEach(P=>P.rows=[...Array(P.n)].map((_,i)=>i-(P.n-1)/2));
/* the lanes, on two sheets: soft washes of light on the water, and over them everything that is drawn, in hard pixels on a single grid like an old printed chart.
   Every step is a dashed outline of a ship, and its bow shows the way the lane runs */
/* set by the lanes below: lifts the steps of a route off the map, and rocks them */
let shoalM=null;/* the washes of colour on the sea, for the water in the dry docks */let lightUp=()=>{},bobble=()=>{};const PLATES=[];
const TINY=['..vvv..','..v.v..','...v...','.vvvvv.','...v...','v..v..v','.vvvvv.'],SMALL=['...vvv...','...v.v...','...vvv...','.vvvvvvv.','....v....','v...v...v','vv..v..vv','.vvvvvvv.','...vvv...'];
{const LEN=Math.ceil(-TOP+2)*2,K=Math.min(40,4000/LEN),lay=(c,hard)=>{const t=new T3.CanvasTexture(c);if(hard){t.magFilter=t.minFilter=T3.NearestFilter;t.generateMipmaps=false}else t.anisotropy=8;const p=new T3.Mesh(new T3.PlaneGeometry(17,LEN),new T3.MeshLambertMaterial({map:t,transparent:true,depthWrite:false}));p.rotation.x=-PI/2;p.position.y=hard?.024:.020;p.renderOrder=hard?1:-2.500;/* the soft washes are part of the sea: laid on it before anything else is drawn, so that a dock can be cut through both */if(!hard){shoalM=p.material;shoalM.userData.long=LEN;Object.assign(p.material,{transparent:false,blending:T3.CustomBlending,blendSrc:T3.SrcAlphaFactor,blendDst:T3.OneMinusSrcAlphaFactor})}p.receiveShadow=true;scene.add(p);return t};
  const c=sheet(17*K,LEN*K),g=c.getContext('2d');g.scale(K,K);g.translate(8.500,LEN/2);const boat=(g,L,B)=>{g.beginPath();hullPath(g,L,B)};
  /* shallows: thin washes of yellow-green laid over one another round each island and its dock */
  PORTS.forEach((P,n)=>{for(let k=0;k<9;k++){const a=k*2.4+n,d=.420*Math.sqrt(k),R=2.500+.900*Math.abs(Math.sin(k*3.7+n*1.3));g.save();g.translate(P.x+P.ox*1.050+d*Math.cos(a),P.z+P.oz*1.050+d*Math.sin(a));g.rotate(-P.turn);g.scale(R*1.220,R*(P.n>3?1.450:1));const q=g.createRadialGradient(0,0,.300,0,0,1);q.addColorStop(0,'rgba(240,232,156,.170)');q.addColorStop(.620,'rgba(206,226,152,.130)');q.addColorStop(1,'rgba(160,210,170,0)');g.fillStyle=q;g.beginPath();g.arc(0,0,1,0,7);g.fill();g.restore()}});
  const shore=(k,g)=>{g.beginPath();for(let i=0;i<=90;i++){const a=i/90*PI*2,w=k*(1+.045*Math.sin(a*3+1)+.035*Math.sin(a*7));g[i?'lineTo':'moveTo'](BAY.x+BAY.rx*w*Math.cos(a),BAY.z+BAY.rz*w*Math.sin(a))}g.closePath()};
  if(BAY){g.fillStyle='rgba(8,20,38,.200)';for(const k of [1.030,.950,.820,.640]){shore(k,g);g.fill()}}
  /* a volcano warms the water round it */
  if(HILL){const q=g.createRadialGradient(HILL.x,HILL.z,HILL.r*.800,HILL.x,HILL.z,HILL.r*1.900);q.addColorStop(0,'rgba(255,214,120,.620)');q.addColorStop(.450,'rgba(214,232,150,.300)');q.addColorStop(1,'rgba(160,210,170,0)');g.fillStyle=q;g.beginPath();g.arc(HILL.x,HILL.z,HILL.r*1.900,0,7);g.fill()}
  g.lineCap='round';for(const [w,a] of [[2.050,.110],[1.300,.130]]){g.beginPath();for(const c of LANE)c.line.forEach((p,i)=>g[i?'lineTo':'moveTo'](p[0],p[1]));g.lineWidth=w;g.strokeStyle=`rgba(236,250,240,${a})`;g.stroke()}
  /* a harbour: a gold patch of water from the piers out to the lane. A dry dock has none, so that the water in it is the same as the sea outside its gate */
  PORTS.forEach(P=>{if(P.dry)return;g.save();g.translate(P.x,P.z);g.rotate(-P.turn);g.scale(1,(P.n*P.gap+.300)/3.480);g.beginPath();g.moveTo(1.700,-1.740);g.lineTo(3.200,-1.740);g.bezierCurveTo(3.900,-1.740,3.900,-1.180,4.520,-1.060);g.lineTo(4.520,1.060);g.bezierCurveTo(3.900,1.180,3.900,1.740,3.200,1.740);g.lineTo(1.700,1.740);g.closePath();g.fillStyle='rgba(255,204,51,.420)';g.fill();g.scale(1,3.480/(P.n*P.gap+.300));for(const k of P.rows){g.save();g.translate(P.berth+.110,k*P.gap);g.rotate(PI);boat(g,1.840,.700);g.fillStyle='rgba(24,78,112,.300)';g.fill();g.restore()}g.restore()});lay(c);
  /* sixteen pixels to the unit. A shape is traced as usual, then each of its pixels is made all or nothing */
  const D=16,W=17*D,H=LEN*D,hard=sheet(W,H),h=hard.getContext('2d',{willReadFrequently:true}),S=72,small=sheet(S,S),q=small.getContext('2d',{willReadFrequently:true}),spot=(x,z)=>[Math.floor((x+8.500)*D),Math.floor((z+LEN/2)*D)],px=(x,y,k)=>{h.fillStyle=k;h.fillRect(x,y,1,1)};
  const bite=(g,w,hh,color,least)=>{const im=g.getImageData(0,0,w,hh),d=im.data,k=rgb(color);for(let i=0;i<d.length;i+=4){const on=d[i+3]>least;d[i]=k[0];d[i+1]=k[1];d[i+2]=k[2];d[i+3]=on?255:0}g.putImageData(im,0,0)};
  const shape=([x,y],r,color,draw,least=118)=>{q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,S,S);q.setLineDash([]);q.translate(S/2+.500,S/2+.500);q.scale(D,D);q.rotate(-r);q.fillStyle=q.strokeStyle='#000';draw(q);bite(q,S,S,color,least);h.drawImage(small,x-S/2,y-S/2)};
  const turned=m=>SIDE?[...m[0]].map((_,j)=>m.map(l=>l[m[0].length-1-j]).join('')):m,stamp=(rows,[x,y])=>{const m=turned(rows),w=m[0].length>>1,v=m.length>>1;m.forEach((l,j)=>[...l].forEach((k,i)=>{if(k!=='.')px(x-w+i,y-v+j,TONE[k])}))};
  const hull=(L,B)=>g=>{boat(g,L,B);g.fill()},line=(L,B,w,n)=>g=>{boat(g,L,B);if(n){const [bow,all]=girth(L,B),p=all/n;g.setLineDash([p*.660,p*.340]);g.lineDashOffset=p*.330-bow}g.lineWidth=w;g.stroke();g.lineDashOffset=0},
    girth=(L,B)=>{let [x,y]=[0,0],s=0,bow=0;const to=(a,b)=>{s+=Math.hypot(a-x,b-y);x=a;y=b;if(Math.abs(b)<1e-6&&a>0)bow=s};hullPath({moveTo(a,b){x=a;y=b},lineTo:to,quadraticCurveTo(c,d,a,b){const u=x,v=y;for(let i=1;i<=16;i++){const t=i/16,m=1-t;to(m*m*u+2*m*t*c+t*t*a,m*m*v+2*m*t*d+t*t*b)}}},L,B);return[bow,s]};
  PORTS.forEach(P=>{if(!P.dry)for(const k of P.rows){const u=BERTH+.110,v=k*GAP,at=spot(P.x+P.ox*u-P.oz*v,P.z+P.oz*u+P.ox*v);shape(at,P.turn+PI,'#fff8e6',line(1.840,.720,.120));P.ox&&!SIDE||P.oz&&SIDE?stamp(TINY,[at[0]-(SIDE?2:0),at[1]-(SIDE?0:2)]):stamp(SMALL,at)}});
  /* a parting of the ways: a chart-maker's roundel with a barred rim, and one bold arrow that splits in two. The arrow is built from whole pixels and then set dead centre */
  const roundel=([X,Y],[dx,dz])=>{const R=17,on=new Set(),set=(x,y)=>on.add(x+','+y),has=(x,y)=>on.has(x+','+y);
    /* a shaft three pixels thick, straight or on the slant, and a head on it: a triangle, or for a slanting one its corner */
    const shaft=(u,v,n)=>{for(let t=0;t<=n;t++)if(u&&v)for(const [a,b] of [[0,0],[1,0],[0,1],[1,-1],[-1,1]])set(u*(t+a),v*(t+b));else for(const w of [-1,0,1])set(u*t+(v?w:0),v*t+(u?w:0))},head=(u,v,tip)=>{if(u&&v)for(let a=0;a<7;a++)for(let b=0;a+b<7;b++)set(u*(tip-a),v*(tip-b));else for(let k=0;k<5;k++)for(let w=-k;w<=k;w++)set(u*(tip-k)+(v?w:0),v*(tip-k)+(u?w:0))};
    if(dx&&dz){shaft(-dx,-dz,4);for(const [u,v] of [[dx,0],[0,dz]]){shaft(u,v,9);head(u,v,12)}}
    else{shaft(-dx,-dz,8);for(const [u,v] of dx?[[dx,-1],[dx,1]]:[[-1,dz],[1,dz]]){shaft(u,v,6);head(u,v,9)}}
    const all=[...on].map(k=>k.split(',').map(Number)),mid=i=>{const v=all.map(p=>p[i]);return Math.round((Math.min(...v)+Math.max(...v))/2)},cx=mid(0),cy=mid(1),ink=(x,y)=>has(x+cx,y+cy),near=(x,y)=>{for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)if(ink(x+a,y+b))return true};
    for(let j=-R;j<=R;j++)for(let i=-R;i<=R;i++){const d=Math.hypot(i,j);if(d>R+.350)continue;const m=(MESH[j+R&3][i+R&3]+.500)/16,low=.500+(i+j)/(R*2.600);let k;
      if(d>R-.900)k=INK;else if(d>R-3.400){const bar=Math.floor((Math.atan2(j,i)/PI+2)*8+.500)&1;k=bar?low>m*.700+.300?'#4a2c15':'#64401f':low>m*.700+.300?'#dcb35c':'#f3d991'}else if(d>R-4.300)k=INK;
      else{k=low>.420+m*.560?'#cfa964':low>.120+m*.480?'#e2c587':'#f1ddac';if((i===0||j===0||Math.abs(i)===Math.abs(j))&&d>2&&d<11.500&&(i&1||j&1&&!i))k='#b98f4c'}
      if(ink(i,j))k=!ink(i-1,j)||!ink(i,j-1)?'#e8654a':!ink(i+1,j)||!ink(i,j+1)?'#7d150c':'#b9261a';else if(near(i,j))k=INK;else if(d<R-4.300&&near(i-1,j-1))k='#a5803f';px(X+i,Y+j,k)}};
  STEP.forEach((s,i)=>{const port=PORTAT.get(i),dot=MARK.get(i),at=spot(s.x,s.z);
    if(NEXT[i].length>1)roundel(at,FORK[Object.keys(FORK).find(k=>ID[k]===i)]);
    /* the way into a port: a gold plate with an anchor on it, or a hammer at the shipyard */
    else if(port!==undefined){shape(at,s.r,INK,hull(1.920,1.180));shape(at,s.r,'#e3a51f',hull(1.740,1.000));shape(at,s.r,INK,hull(1.500,.800));shape(at,s.r,'#f6e6bd',hull(1.420,.720));stamp(SMALL.map(l=>l.replace(/v/g,'k')),at)}
    else if(dot&&dot!=='o'&&dot!=='c'){shape(at,s.r,INK,hull(1.960,1.480));shape(at,s.r,{s:'#6aa3f5',m:'#ab84ec'}[dot],hull(1.820,1.340));shape(at,s.r,{s:'#0c1a3d',m:'#2b1a55'}[dot],hull(1.690,1.210));
      /* steer the storm: a little galaxy with an arrow each way it can be sent */
      if(dot==='s'){eddy(h,at[0]+.500,at[1]+.500,5);for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]])for(const [n,w] of [[7,1],[7,0],[7,-1],[8,0]])px(at[0]+u*n+(v?w:0),at[1]+v*n+(u?w:0),'#fff6dc')}else stamp(SQUALL,at)}
    else{h.globalAlpha=.340;shape([at[0]+1,at[1]+1],s.r,'#0a2747',line(1.560,.840,.135,10));h.globalAlpha=1;shape(at,s.r,'#fff8e6',line(1.560,.840,.135,10))}});
  /* old ink on old paper: the print is worn here and there, and has yellowed unevenly */
  {const im=h.getImageData(0,0,W,H),d=im.data,n=(x,y)=>{const f=Math.sin(x*12.989+y*78.233)*43758.545;return f-Math.floor(f)},soft=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j;return(n(i,j)*(1-u)+n(i+1,j)*u)*(1-v)+(n(i,j+1)*(1-u)+n(i+1,j+1)*u)*v};
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=(y*W+x)*4;if(d[i+3]<200)continue;const w=soft(x/5,y/5)*.700+n(x+.500,y+.500)*.300,k=w>.700?.880:w>.560?.950:1;d[i]*=k;d[i+1]*=k*(k<1?.985:1);d[i+2]*=k*(k<1?.940:1)}h.putImageData(im,0,0)}
  const print=lay(hard,1);
  /* a lit route. Each step is lifted off the map: its own printed pixels are cut out, washed with a mild yellow, given a little shadow, and rocked on the swell */
  /* the roundels are lifted off the print, exactly as drawn, to be laid on discs of their own that float */
  STEP.forEach((s,i)=>{if(NEXT[i].length<2)return;const [X,Y]=spot(s.x,s.z),c=sheet(37,37);c.getContext('2d').drawImage(hard,X-18,Y-18,37,37,0,0,37,37);const g=c.getContext('2d');for(let y=0;y<37;y++)for(let x=0;x<37;x++)if(Math.hypot(x-18,y-18)>17.350)g.clearRect(x,y,1,1);else h.clearRect(X-18+x,Y-18+y,1,1);PLATES.push({i,c,x:(X+.500)/D-8.500,z:(Y+.500)/D-LEN/2})});
  const whole=sheet(W,H),near=new Map(),cards=new Map(),up=[],slab=new T3.PlaneGeometry(S/D,S/D);whole.getContext('2d').drawImage(hard,0,0);
  /* how far outside a shape each pixel near it lies */
  const cells=(key,r,draw)=>{if(near.has(key))return near.get(key);q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,S,S);q.setLineDash([]);q.translate(S/2+.500,S/2+.500);q.scale(D,D);q.rotate(-r);q.fillStyle=q.strokeStyle='#000';draw(q);const d=q.getImageData(0,0,S,S).data,on=(x,y)=>x>=0&&y>=0&&x<S&&y<S&&d[(y*S+x)*4+3]>118,out=[];
    for(let y=0;y<S;y++)for(let x=0;x<S;x++){let k=0;if(!on(x,y)){k=9;for(let j=-4;j<=4;j++)for(let i=-4;i<=4;i++)if(on(x+i,y+j))k=Math.min(k,Math.hypot(i,j))}if(k<4.500)out.push([x,y,k])}near.set(key,out);return out};
  const card=(key,q0,end)=>{const id=key+(end?'e':'');if(cards.has(id))return cards.get(id);const berth=typeof key==='string',sign=!berth&&(NEXT[key].length>1||PORTAT.has(key)||SIGN(key));let at=spot(q0.x,q0.z),turn=q0.r,draw;
    if(berth){const P=PORTS[+key.slice(1).split('.')[0]],u=P.berth+.110,[x,z]=P.rows.map(k=>[P.x+P.ox*u-P.oz*k*P.gap,P.z+P.oz*u+P.ox*k*P.gap]).sort((a,b)=>Math.hypot(a[0]-q0.x,a[1]-q0.z)-Math.hypot(b[0]-q0.x,b[1]-q0.z))[0];at=spot(x,z);turn=P.turn+PI;draw=hull(1.960,.840)}
    else draw=NEXT[key].length>1?g=>{g.beginPath();g.arc(0,0,17.350/D,0,7);g.fill()}:PORTAT.has(key)?hull(1.920,1.180):SIGN(key)?hull(1.960,1.480):hull(1.695,.975);
    const c=sheet(S,S),g=c.getContext('2d'),im=g.createImageData(S,S),d=im.data,src=whole.getContext('2d').getImageData(at[0]-S/2,at[1]-S/2,S,S).data,near=cells(key,turn,draw),rim=sign?end?4.200:3.500:end?3.300:2.300,set=(x,y,k,a)=>{const i=(y*S+x)*4;d[i]=k[0];d[i+1]=k[1];d[i+2]=k[2];d[i+3]=a},WASH=rgb('#ffec86'),DEEP=rgb('#ffe266'),SUN=rgb('#ffe04e'),INKY=rgb('#6b4a1c'),SEA=rgb('#0d2c44'),n=(x,y)=>{const f=Math.sin(x*12.989+y*78.233)*43758.545;return f-Math.floor(f)};
    for(const [x,y,k] of near)if(k<=rim&&y+3<S)set(x,y+3,SEA,96);
    for(const [x,y,k] of near){if(k>rim)continue;const i=(y*S+x)*4,cream=src[i+3]>200&&src[i]>200&&src[i+2]>150;
      if(k>1)set(x,y,k>rim-1.100?INKY:end?SUN:WASH,255);
      else if(sign)set(x,y,src[i+3]>200?[src[i],src[i+1],src[i+2]]:WASH,255);
      else if(cream)set(x,y,berth?rgb('#ffffff'):rgb('#ffffff'),255);
      else set(x,y,k>0||n(x>>1,y>>1)>.720?DEEP:end?SUN:WASH,255)}
    g.putImageData(im,0,0);const t=new T3.CanvasTexture(c);t.magFilter=t.minFilter=T3.NearestFilter;t.generateMipmaps=false;
    const out={at,near,map:new T3.MeshBasicMaterial({map:t,transparent:true,alphaTest:.050,depthWrite:false}),x:at[0]/D-8.500,z:at[1]/D-LEN/2};cards.set(id,out);return out};
  lightUp=steps=>{up.splice(0).forEach(m=>scene.remove(m));h.clearRect(0,0,W,H);h.drawImage(whole,0,0);
    for(const {key,q:p,i,end} of steps){const c=card(key,p,end);for(const [x,y,k] of c.near)if(k<=2)h.clearRect(c.at[0]+x-S/2,c.at[1]+y-S/2,1,1);const m=new T3.Mesh(slab,c.map);m.rotation.x=-PI/2;m.position.set(c.x,end?.060:.046,c.z);m.renderOrder=end?3:2;m.userData={i,end,berth:typeof key==='string',born:clock+i*.055};m.scale.setScalar(.001);scene.add(m);up.push(m)}
    print.needsUpdate=true;bobble()};
  /* each pops up in turn, then they bob one after another towards the place where the ship will stop, which is the biggest and liveliest */
  bobble=()=>{for(const m of up){const {i,end,berth,born}=m.userData,t=clamp((clock-born)/.260,0,1),pop=t<1?1-(1-t)**2*(1-2.400*t):1,w=CALM?0:Math.max(0,Math.sin(clock*4.200-i*.850))**3,j=CALM?0:Math.sin(clock*(end?7.500:4.600)+i*1.900),big=berth?1+.030*w:end?1.060+.040*w:1+.045*w;m.scale.setScalar(Math.max(.001,pop*big));m.rotation.z=j*(berth?.025:end?.075:.040)}}}
