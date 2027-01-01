const T3=THREE,V=(x,y,z)=>new T3.Vector3(x,y,z);
const EDGE={t:0,r:0,b:0,l:0,up:0,down:0};function measure(){const c=getComputedStyle($('#gauge')),v=k=>parseFloat(c[k])||0,own=navigator.standalone||matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches,phone=matchMedia('(pointer:coarse)').matches;EDGE.t=v('paddingTop');EDGE.r=v('paddingRight');EDGE.b=v('paddingBottom');EDGE.l=v('paddingLeft');EDGE.up=phone&&!own?64:0;EDGE.down=!phone?0:!own?Math.min(220,Math.max(0,v('height')-innerHeight)+72):/* saved to an iPhone's home screen the page can be told it is shorter than the screen: the sea still goes all the way down */navigator.standalone?clamp((innerWidth>innerHeight?Math.min:Math.max)(screen.width,screen.height)-innerHeight,0,120):0;return EDGE}if(navigator.standalone)document.documentElement.classList.add('saved');measure();
/* where a place on the board is on the screen, in the page's own pixels */
const seen=v=>{const q=v.clone().project(cam);return{x:(q.x+1)/2*innerWidth,y:(1-q.y)/2*(innerHeight+EDGE.up+EDGE.down)-EDGE.up}};
/* on a screen wider than it is tall the score cards stand in a column at the left, if that leaves the board larger than a strip along the top would. How wide the column is, or 0 where there is none */
/* FLAT: how tall the board is when it lies on its side, in the lanes' own numbers: less than it is wide on a tall screen, as it is seen leaning back */
const FLAT=13.200,headroom=()=>roomy()>1?roomily(()=>71*grain()):innerHeight<560?103:95,column=()=>{const w=innerWidth,h=innerHeight;if(!(w>h*1.050))return 0;const c=roomily(()=>COLUMN*grain()),size=(a,b)=>Math.min((w-10-EDGE.l-EDGE.r-a)/28.800,(h-b-EDGE.t-EDGE.b*.700)/FLAT);return size(c,24)>size(0,headroom()+24)?c:0};
/* the course is drawn for a short screen and pulled longer to fill a tall one. Steps are counted at one fixed length, so every screen has the same number */
const SIDE=innerWidth>innerHeight*1.050,LONG=INVITE?1.200:(()=>{const w=innerWidth||1,h=/* an iPhone opens the saved game one status bar short of the screen, and lets it grow a moment later */navigator.standalone&&!SIDE?Math.max(innerHeight,screen.width,screen.height):innerHeight||1,col=SIDE?column():0,len=SIDE?w-10-EDGE.l-EDGE.r-col:h-104-EDGE.t-EDGE.b*.700,wide=SIDE?h-(col?24:headroom()+24)-EDGE.t-EDGE.b*.700:w;return clamp(((SIDE?FLAT:19.450)*len/wide-1.350)/24.500,1.120,1.500)})(),TOP=-13.200*LONG,END=11.300*LONG;
PORTS.forEach(P=>{P.z0=P.z;P.z=(P.z0+P.oz*3.900)*LONG-P.oz*3.900});for(const q of [BAY,HILL,SLICK])if(q){q.z=q.port===undefined?q.z*LONG:PORTS[q.port].z+q.z;if(q.rz)q.rz*=LONG}
/* a lane as one smooth line: it leaves and arrives along the headings above and bends evenly through the points between */
const course0=q=>{const C={},norm=v=>{const l=Math.hypot(v[0],v[1])||1;return[v[0]/l,v[1]/l]};for(const k in CROSS)C[k]=[CROSS[k][0],CROSS[k][1]*q];PORTS.forEach((P,i)=>C['P'+i]=[P.x+P.ox*3.900,(P.z0+P.oz*3.900)*q]);
  return LANES.map(([a,b,mid,,bend={}])=>{const p=[C[a],...mid.map(m=>[m[0],m[1]*q]),C[b]],n=p.length,D=p.slice(1).map((v,i)=>Math.hypot(v[0]-p[i][0],v[1]-p[i][1])),
    T=p.map((v,i)=>norm(!i?bend.out||HEAD[a]:i===n-1?bend.in||HEAD[b]:[0,1].map(k=>(p[i+1][k]-v[k])/D[i]*D[i-1]+(v[k]-p[i-1][k])/D[i-1]*D[i]))),line=[];
    for(let i=0;i<n-1;i++)for(let j=0;j<(i===n-2?61:60);j++){const t=j/60,u=t*t,w=u*t,h=[2*w-3*u+1,(w-2*u+t)*D[i],3*u-2*w,(w-u)*D[i]];line.push([0,1].map(k=>h[0]*p[i][k]+h[1]*T[i][k]+h[2]*p[i+1][k]+h[3]*T[i+1][k]))}
    const sum=[0];for(let i=1;i<line.length;i++)sum.push(sum[i-1]+Math.hypot(line[i][0]-line[i-1][0],line[i][1]-line[i-1][1]));const long=sum[sum.length-1];
    return{line,long,at(f){const d=f*long;let i=1;while(i<sum.length-1&&sum[i]<d)i++;const A=line[i-1],B=line[i],t=(d-sum[i-1])/(sum[i]-sum[i-1]||1);return{x:A[0]+(B[0]-A[0])*t,z:A[1]+(B[1]-A[1])*t,r:-Math.atan2(B[1]-A[1],B[0]-A[0])}}}})},LANE=course0(LONG),COUNT=course0(1.200).map(c=>Math.max(1,Math.round(c.long/(CHART.stride||2))));
for(const k in CROSS)CROSS[k][1]*=LONG;
/* every step on every lane, evenly spaced, and which steps touch */
const toward=k=>-Math.atan2(HEAD[k][1],HEAD[k][0]),STEP=[],NEXT=[],ID={},PORTAT=new Map(),MARK=new Map(),node=(x,z,r,cross)=>{STEP.push({x,z,r,cross,bay:!!BAY&&((x-BAY.x)/BAY.rx)**2+((z-BAY.z)/BAY.rz)**2<1});NEXT.push([]);return STEP.length-1},link=(a,b)=>NEXT[a].push(b);
PORTS.forEach((P,i)=>{CROSS['P'+i]=[P.x+P.ox*3.900,P.z+P.oz*3.900];P.at=ID['P'+i]=node(...CROSS['P'+i],toward('P'+i),1);PORTAT.set(P.at,i)});
for(const k in CHART.cross)ID[k]=node(...CROSS[k],toward(k),1);
const WAYS={};LANES.forEach(([a,b,,marks={}],lane)=>{const c=LANE[lane],n=COUNT[lane],way=WAYS[a+' '+b]=[ID[a]];let last=ID[a];for(let k=1;k<n;k++){const p=c.at(k/n),q=node(p.x,p.z,p.r);if(marks[k])MARK.set(q,marks[k]);link(last,q);way.push(q);last=q}link(last,ID[b])});const SIGN=i=>MARK.get(i)!=='c'&&(MARK.has(i)&&MARK.get(i)!=='o');
const N=STEP.length;
const reach=at=>{const d=Array(N).fill(99),q=[at];d[at]=0;while(q.length){const a=q.shift();for(const x of NEXT[a])if(d[x]>d[a]+1){d[x]=d[a]+1;q.push(x)}}return d};
const DIST=PORTS.map(P=>reach(P.at));
/* the pirate ship's round: every open step in its own waters, in lane order, then a short hop of its own back to the start.
   The dock step is left out, so a ship tying up is safe */
const LOOP=(CHART.round?CHART.round.split(' ').flatMap((a,i,all)=>i?WAYS[all[i-1]+' '+a]:[]):STEP.map((_,i)=>i).filter(i=>STEP[i].bay&&!PORTAT.has(i))).map(i=>({i,x:STEP[i].x,z:STEP[i].z,r:STEP[i].r}));if(BAY){const a=LOOP[LOOP.length-1],b=LOOP[0],/* counted at one fixed length, like the steps */n=Math.round(Math.hypot(b.x-a.x,(b.z-a.z)*1.200/LONG)/2.200),r=-Math.atan2(b.z-a.z,b.x-a.x);for(let k=1;k<n;k++)LOOP.push({i:-1,x:a.x+(b.x-a.x)*k/n,z:a.z+(b.z-a.z)*k/n,r})}
const lairs=()=>G.pirate.map(k=>LOOP[k].i),meets=o=>!!o.b.hold.length&&!tough(o.b)&&lairs().some(q=>o.path.includes(q)),/* a ship that stops where the pirates go next, or where a rock is about to land */nabbed=o=>o.port==null&&!tough(o.b)&&G.pirate.some(k=>LOOP[(k+1)%LOOP.length].i===o.path[o.path.length-1]),scorched=o=>o.port==null&&!o.b.deep&&G.aim.includes(o.path[o.path.length-1]),risky=o=>meets(o)||nabbed(o)||scorched(o)||spotlit(o)||hailed(o)||preyed(o);

/* ---------- renderer: a small picture scaled up in hard pixels ---------- */
const canvas=$('#sea');let gl;try{gl=new T3.WebGLRenderer({canvas,antialias:false,powerPreference:'low-power'})}catch(e){$('#load').textContent='This game needs WebGL, which this browser has switched off.';$('#cover').hidden=true;throw e}
gl.autoClear=false;gl.shadowMap.enabled=true;gl.shadowMap.autoUpdate=false;gl.shadowMap.type=T3.PCFShadowMap;gl.setClearColor(0xf5d687);
const scene=new T3.Scene(),above=new T3.Scene(),cam=new T3.PerspectiveCamera(17,1,1,160);
const target=new T3.WebGLRenderTarget(8,8,{minFilter:T3.NearestFilter,magFilter:T3.NearestFilter});
/* on a night chart, how much lamplight falls on each part of the screen: painted by gleam() in scenery.js, read by the shader below */
const GLOWS=NIGHT?new T3.WebGLRenderTarget(8,8,{depthBuffer:false}):null;
const post=new T3.Scene(),lens=new T3.OrthographicCamera(-1,1,1,-1,0,1),dusk={value:0},bolt={value:0},hour={value:0},SHINE=PORTS.length*2+15+Math.max(1,CREWS)+POLICE,/* for each police searchlight: the lamp, the water it falls on, and how strongly it burns */BEAMS=Math.max(1,POLICE),SPOTS=[...Array(BEAMS*2)].map(()=>V(0,0,0)),BURN=Array(BEAMS).fill(0),LAMPS=[...Array(SHINE)].map(()=>V(0,0,0)),ink=new T3.ShaderMaterial({uniforms:{t:{value:target.texture},night:dusk,flash:bolt,tm:hour,L:{value:LAMPS},B:{value:SPOTS},W:{value:BURN},lit:{value:GLOWS&&GLOWS.texture}},depthTest:false,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
  /* ordered dither onto few colours, with a little paper grain: an old painted screen */
  fragmentShader:`varying vec2 u;uniform sampler2D t;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}
  float b2(vec2 a){a=floor(a);return fract(a.x*.5+a.y*a.y*.75);}float b4(vec2 a){return b2(a*.5)*.25+b2(a);}
  uniform float night,flash,tm;${NIGHT?'uniform sampler2D lit;':''}uniform vec3 L[${SHINE}],B[${BEAMS*2}];uniform float W[${BEAMS}];
  /* one sheet of rain: slanted streaks in columns, each falling at its own pace */
  float rain(vec2 p,float w,float l,float v){p.x+=p.y*.24;float k=floor(p.x/w),r=h(vec2(k,w)),y=p.y/l+tm*v*(.85+.3*r)+r*37.,c=floor(y);return step(.52,h(vec2(k,c)))*step(fract(y),.30+.30*h(vec2(c,k)))*step(mod(floor(p.x),w),.5);}
  float mist(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  void main(){vec3 c=texture2D(t,u).rgb;vec2 p=gl_FragCoord.xy;float s=0.;
  if(night>.002){float a=0.;for(int i=0;i<${SHINE};i++){vec2 d=(p-L[i].xy)/max(L[i].z,.01);float q=max(0.,1.-dot(d,d));a+=q*q;}a=min(a,1.);
    float g=dot(c,vec3(.3,.59,.11));vec3 k=mix(vec3(g),c,.62)*vec3(.25,.34,.62)+vec3(.0,.012,.045);k+=smoothstep(.66,.92,g)*vec3(.17,.19,.22);k=mix(k,c*vec3(.80,.74,.72),.82*smoothstep(.20,.46,c.r-c.b));${NIGHT?'k*=vec3(.66,.68,.80);':''}k=mix(k,c*vec3(1.04,.88,.66),a*.80);
    ${NIGHT?`/* the little lamps along the lanes: a soft warm light on whatever is round them */
    float y=texture2D(lit,u).r;k=mix(k,vec3(1.,.77,.24)*(.42+.80*g),min(1.,y*1.05));`:''}
    ${POLICE?`/* the police searchlights. Each is a straight shaft as wide as the lamp where it starts, faint there and gathering as it goes, with no hard edge, and a bright pool on the water where it lands, drawn out along the beam. Mist drifts through it and it is full of grain */
    for(int j=0;j<${POLICE};j++){vec3 q=B[j*2],e=B[j*2+1];if(W[j]<.01)continue;vec2 v=e.xy-q.xy;float l=max(length(v),1.);v/=l;vec2 d=p-q.xy;float m=dot(d,v)/l,r=dot(d,vec2(-v.y,v.x)),x=r/mix(q.z,e.z,clamp(m,0.,1.4));
      float shaft=(1.-smoothstep(.30,1.05,abs(x)))*smoothstep(-.06,.32,m)*(1.-smoothstep(.92,1.42,m))*.74,a2=length(vec2((m-1.)*l/1.30,r))/e.z,pool=(1.-smoothstep(.15,1.10,a2))*.54+exp(-a2*a2*.95)*.24;
      float haze=.72+.56*mist(vec2(m*l,r)*.085+vec2(-tm*1.1,float(j)*9.));s=max(s,(1.-(1.-shaft*haze)*(1.-pool*(.80+.20*haze)))*W[j]);}
    if(s>.004){s*=.74+.44*h(floor(p)+floor(tm*14.)*vec2(7.,13.));k=mix(k,mix(vec3(g),c,.62)*vec3(1.32,1.20,.92)+vec3(.42,.36,.20)*(1.-min(g,1.)),min(s,1.)*.94);}`:''}
    k+=flash*(.10+.45*g)*vec3(.75,.85,1.);
    vec2 e=floor(p/23.);float z=floor(tm*6.+h(e)*9.);vec2 o=e*23.+3.+17.*vec2(h(e+z),h(e*1.7+z+4.)),b=abs(floor(p)-floor(o));k+=vec3(.20,.28,.36)*(1.-step(1.5,b.y))*step(1.5,b.x)*(1.-step(3.5,b.x))*step(.5,h(e+z*3.));
    k+=vec3(.42,.55,.70)*(1.+1.1*s)*(rain(p,7.,46.,7.5)*.42+rain(p*1.35+40.,8.,40.,5.2)*.24);c=mix(c,k,night);}
  c*=.975+.05*h(floor(p*.5));c=floor(c*19.+b4(p)*.92+.04)/19.;gl_FragColor=vec4(c,1.);}`});
post.add(new T3.Mesh(new T3.PlaneGeometry(2,2),ink));
const lamp=(s,q)=>{const l=new T3.DirectionalLight(0xfff0cf,.78);l.position.set(-9,17,-8);l.castShadow=true;l.shadow.mapSize.set(q,q);Object.assign(l.shadow.camera,{left:-19,right:19,top:19*Math.max(1,LONG*.950),bottom:-19*Math.max(1,LONG*.950),near:1,far:64});l.shadow.bias=-.002;s.add(l,new T3.HemisphereLight(0xdcecff,0xc9b684,.52));return l};
lamp(scene,2048);lamp(above,1024);
