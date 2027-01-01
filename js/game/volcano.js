/* ---------- the volcano at rest and in a temper: the smoke that stands over it, and the lava that runs down it and drips into the sea ---------- */
/* the smoke is balls of blocks, each face a flat tone, glowing as they leave the crater and breaking up into dots as they go. Each one keeps its own place and age and moves on a little every frame:
   nothing is worked out from the clock, so a change of temper speeds it up without a jump. It is drawn after the storms, which are painted over everything, as it rises higher than they do */
const blockBall=N=>{const p=[],n=[],q=[],inside=(x,y,z)=>Math.hypot(x,y,z)<=N/2+.1,k=2/N,c=(N-1)/2;for(let x=-c;x<=c;x++)for(let y=-c;y<=c;y++)for(let z=-c;z<=c;z++)if(inside(x,y,z))for(let a=0;a<3;a++)for(const s of [1,-1]){const d=[0,0,0];d[a]=s;if(inside(x+d[0],y+d[1],z+d[2]))continue;const u=[0,0,0],w=[0,0,0];u[(a+1)%3]=s;w[(a+2)%3]=1;for(const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){[x,y,z].forEach((o,m)=>p.push((o+(d[m]+i*u[m]+j*w[m])/2)*k));n.push(...d);q.push(x*k,y*k,z*k)}}
  const g=new T3.BufferGeometry();for(const [name,l] of [['position',p],['normal',n],['cube',q]])g.setAttribute(name,new T3.Float32BufferAttribute(l,3));return g};
const VENTS=84,reek=[],VENT=HILL&&(()=>{const g=new T3.InstancedBufferGeometry(),s=blockBall(6),q=()=>{const a=new T3.InstancedBufferAttribute(new Float32Array(VENTS*4),4);a.setUsage(T3.DynamicDrawUsage);return a};for(const k of ['position','normal','cube'])g.setAttribute(k,s.attributes[k]);g.setAttribute('at',q());g.setAttribute('form',q());g.instanceCount=0;
  /* at: where, and how big. form: how hot, how far gone, a number of its own, how dark */
  const m=new T3.Mesh(g,new T3.ShaderMaterial({transparent:true,vertexShader:`attribute vec4 at,form;attribute vec3 cube;varying vec3 n,v;varying vec4 f;void main(){f=form;n=normal;v=cube;gl_Position=projectionMatrix*modelViewMatrix*vec4(at.xyz+position*at.w,1.);}`,
    fragmentShader:`varying vec3 n,v;varying vec4 f;float h1(vec3 p){return fract(sin(dot(p,vec3(41.3,289.1,97.7)))*43758.5);}
    /* it goes block by block */
    void main(){float e=h1(floor(v*6.+.5));if(e*.97+.03<f.y)discard;float l=dot(normalize(n),vec3(-.30,.86,-.20))*.42+v.y*.55-v.x*.16-v.z*.12+(e-.5)*.10-f.w*.30+.08;
      vec3 c=l>.66?vec3(.66,.61,.60):l>.28?vec3(.50,.45,.46):l>-.12?vec3(.36,.32,.35):vec3(.24,.21,.25);
      float h=f.x*1.25-.34*l+(e-.5)*.20;if(h>.95)c=vec3(1.,.80,.30);else if(h>.66)c=vec3(.98,.47,.12);else if(h>.38)c=vec3(.66,.22,.11);else if(h>.20)c=mix(c,vec3(.42,.20,.16),.6);
      gl_FragColor=vec4(c,1.);}`}));m.frustumCulled=false;m.renderOrder=5.900;scene.add(m);return m})();
let fumes=0,temper=0,cough=6,aired=false;
const belch=(hot,up=1,r=.090)=>{if(reek.length>=VENTS)return;const a=Math.random()*2*PI,d=Math.sqrt(Math.random())*r;reek.push({x:HILL.x+Math.cos(a)*d+(yaw?0:.180),y:1.900,z:HILL.z+Math.sin(a)*d+(yaw?.180:-.080),u:Math.cos(a)*d*.500*up,v:(.560+Math.random()*.160)*up,w:Math.sin(a)*d*.500*up,t:0,life:4.600+Math.random()*1.200,k:.125+Math.random()*.055,far:.340+Math.random()*.190,hot,s:Math.random()*6.300,dim:Math.random()*.500+.250*(up-1)})};
function vent(dt,w){if(!aired){aired=true;for(let i=0;i<90;i++)vent(.050,0)}
  /* a blast: a bank of it thrown up at once. Now and then, left alone, the mountain coughs */
  if(w>temper+.040&&w>.300&&!fire.blown){fire.blown=true;for(let i=0;i<(CALM?4:16)*w;i++)belch(1.100,1.300+Math.random()*1.100,.340)}if(w<.150)fire.blown=false;temper=w;
  cough-=dt;if(cough<0){cough=17+Math.random()*16;if(w<.050&&aired&&board){play('rumble',.300);for(let i=0;i<(CALM?2:5);i++)belch(.900,1.150+Math.random()*.500,.220)}}
  fumes+=dt*(CALM?1.700:3.400)*(1+2.400*w);while(fumes>1){fumes--;belch(.620+.450*w+Math.random()*.200,1+.450*w*Math.random())}
  /* it drifts across the screen, to the side away from the dock, whichever way the board is turned */
  const s=yaw?-1:1,ax=s*Math.cos(yaw),az=-s*Math.sin(yaw),slow=CALM?.600:1,G0=VENT.geometry,A=G0.attributes.at,F=G0.attributes.form;let n=0;
  for(let i=reek.length;i--;){const q=reek[i];q.t+=dt*slow/q.life;if(q.t>=1){reek.splice(i,1);continue}const e=dt*slow,push=.200+.380*q.t,sway=.110*Math.sin(q.s+q.t*7);q.v+=(.560-q.v)*Math.min(1,e*1.300);q.u*=1-Math.min(1,e*.900);q.w*=1-Math.min(1,e*.900);q.x+=(q.u+ax*push+az*sway)*e;q.y+=q.v*(1-.450*q.t)*e;q.z+=(q.w+az*push+ax*sway)*e}
  for(const q of reek){const t=q.t,grow=q.k+(q.far-q.k)*(1-(1-t)**2);A.setXYZW(n,q.x,q.y,q.z,grow*Math.min(1,.350+t*9));F.setXYZW(n,Math.max(0,q.hot*(1-t*6.500)),t<.560?0:(t-.560)/.420,q.s+t*1.600,q.dim*(1-t));n++}
  G0.instanceCount=n;A.needsUpdate=F.needsUpdate=true;roil(w)}

/* the rivers that reach the sea: every so often a surge of fresh lava runs down one, and when it gets to the shelf at the bottom it gathers at the lip and falls off in gobs. Each hisses, steams, and lies cooling on the water until it is black */
const GOBS=HILL&&(()=>{const m=new T3.InstancedMesh(new T3.BoxGeometry(1.700,1.700,1.700),new T3.MeshBasicMaterial({color:0xffffff}),48),c=new T3.Color();for(let i=0;i<48;i++)m.setColorAt(i,c);m.count=0;m.frustumCulled=false;scene.add(m);return m})(),gobs=[],gob=new T3.Object3D(),COOLING=['#ffd75a','#ff9a22','#f2570f','#b02c0c','#5c1c16','#2f191d'].map(c=>new T3.Color(c));
function rivers(dt,w){fire.runs.forEach((r,i)=>{if(r.wait===undefined){r.wait=1.500+i*6;r.at=3;r.left=0;r.next=0;r.mist=0}
    if(r.at>=2.100){r.wait-=dt*(1+w);if(r.wait<=0){r.at=-.050;r.wait=7+Math.random()*6}}else{const was=r.at;r.at+=dt*.270*(1+.600*w);if(was<.960&&r.at>=.960){r.left=CALM?3:6;r.next=0;r.first=true}}r.heat.value=r.at;
    if(r.left&&(r.next-=dt)<=0){r.left--;r.next=.380+Math.random()*.350;const j=(Math.random()-.5)*.240;gobs.push({r,x:r.x-r.w*j,y:r.y,z:r.z+r.u*j,t:0,k:.105+Math.random()*.050,s:Math.random()*6,loud:r.first?1:.450,stage:0});r.first=false}
    /* it always steams a little there */
    r.mist-=dt;if(r.mist<=0){r.mist=(CALM?.900:.420)+Math.random()*.300;puffOut(r.x+r.u*.200+(Math.random()-.5)*.250,.100,r.z+r.w*.200+(Math.random()-.5)*.250,0,.350+Math.random()*.200,0,.800+Math.random()*.400,.045+Math.random()*.030,1)}});
  let n=0;for(let i=gobs.length;i--;){const q=gobs[i],r=q.r;q.t+=dt;
    if(q.stage===0){/* swelling at the lip, and sagging over it */const e=Math.min(1,q.t/.500);q.x+=r.u*dt*.200;q.z+=r.w*dt*.200;q.y-=dt*.060;gob.scale.set(q.k*e,q.k*e*(1+.500*e),q.k*e);if(e===1){q.stage=1;q.t=0;q.v=.300}}
    else if(q.stage===1){q.v-=5*dt;q.x+=r.u*.950*dt;q.z+=r.w*.950*dt;q.y+=q.v*dt;gob.scale.set(q.k*.900,q.k*1.450,q.k*.900);
      if(q.y<.060){q.stage=2;q.t=0;q.y=.055;splash(q,.130*q.loud+.060,{by:HILLP});play('sizzle',q.loud);for(let j=0;j<(CALM?2:4);j++)puffOut(q.x+(j%2?.160:-.160)+(Math.random()-.5)*.080,.120,q.z+(Math.random()-.7)*.240,(j%2?.500:-.500),.800+Math.random()*.600,-.250,.550+Math.random()*.400,.065+Math.random()*.045,1);if(!CALM)for(let j=0;j<4;j++){const a=Math.random()*2*PI,c=fleck(q.x,.120,q.z,Math.cos(a)*.800,1.500+Math.random(),Math.sin(a)*.800,1,.060);c.c=COALS[j%4]}}}
    else{const t=q.t/1.700;if(t>=1){gobs.splice(i,1);continue}q.x+=r.u*.110*dt;q.z+=r.w*.110*dt;q.y=.055+.014*Math.sin(clock*4+q.s)-.120*Math.max(0,t-.600);const e=1+.450*Math.min(1,t*6);gob.scale.set(q.k*e,q.k*.480,q.k*e)}
    gob.position.set(q.x,q.y,q.z);gob.updateMatrix();if(n<48){GOBS.setMatrixAt(n,gob.matrix);GOBS.setColorAt(n++,COOLING[q.stage<2?q.stage:Math.min(5,1+Math.floor(q.t/1.700*6.500))])}}
  GOBS.count=n;GOBS.instanceMatrix.needsUpdate=GOBS.instanceColor.needsUpdate=true}
