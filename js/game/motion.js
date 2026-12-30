/* ---------- time ---------- */
let tweens=[];const tween=(ms,f)=>new Promise(r=>tweens.push({t:0,ms:ms||1,f,r})),wait=ms=>tween(ms,()=>{}),ease=t=>t<.5?2*t*t:1-(2-2*t)**2/2;
const go=async f=>{const k=token;try{await f()}catch(e){if(k===token)throw e}};

/* ---------- where a boat sits ---------- */
const dockAt=(P,b)=>{const q=P.berths[b.slot],k=b.tank?.050:b.fast?.010:-.060;return{...q,x:q.x+P.ox*k,z:q.z+P.oz*k}};
const bearing=at=>STEP[at].r;
const pose=b=>b.port!=null?dockAt(PORTS[b.port],b):{x:STEP[b.at].x,z:STEP[b.at].z,y:0,r:bearing(b.at,b.prev)};
const put=(b,q)=>{const m=models[b.id];m.position.set(q.x,q.y,q.z);m.rotation.set(0,q.r,0);m.scale.setScalar(BS);m.visible=true};
function lay(){air.clear();foam.length=0;models.forEach(m=>scene.remove(m));models=G.boats.map(b=>{const m=makeBoat(TINT[b.p],0,kit(b));scene.add(m);return m});G.boats.forEach(b=>{if(b.gone)models[b.id].visible=false;else put(b,pose(b));stow(b)});shelves();garage();embers();for(const c of COPS)c.userData.set=c.userData.held=0;for(const f of FINS)f.userData.set=f.userData.held=0;if(JAWS)JAWS.o.visible=false;tri.position.set(G.tri[0],0,G.tri[1]);G.more.forEach(([x,z],i)=>EYE[i+1].position.set(x,0,z));EYE.forEach((e,i)=>{e.visible=i<STORMS||G.wet>0;e.scale.setScalar(1)});dusk.value=NIGHT||G.wet?1:0}
/* in or out of a berth, slowly, like the weight it is. Out: the engine labours, it backs clear of the piles, and only then swings its bow round. In: it lines up off the berth, noses in between the piles, touches the quay and rebounds */
async function glide(b,q,ms){const w=gait(b),m=models[b.id],a=m.position.clone(),r0=m.rotation.y,z0=m.rotation.z,x0=m.rotation.x,d=turnTo2(r0,q.r),inn=b.port!=null,ax=inn?q.r:r0,ux=Math.cos(ax),uz=-Math.sin(ax),dx=q.x-a.x,dz=q.z-a.z,al=dx*ux+dz*uz,sx=dx-al*ux,sz=dz-al*uz,soft=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};noise(b,1,inn?.600:1);
  await tween(ms*w.pace,t=>{const u=clamp((t-.340)/.660,0,1),A=inn?u*u*(2.050-1.050*u):soft((t-.120)/.620),S=inn?soft(t/.480):soft((t-.480)/.520),R=inn?soft((t-.030)/.500):soft((t-.420)/.580),o=Math.max(0,1-t*3);m.toil=inn?(t<.5?.450:.850):t<.800?1:.500;
    m.position.set(a.x+ux*al*A+sx*S,a.y+(q.y-a.y)*soft(t*3),a.z+uz*al*A+sz*S);const heel=w.nod*(inn?Math.sin(clamp(t/.5,0,1)*PI):Math.sin(clamp((t-.420)/.580,0,1)*PI));m.rotation.set(x0*o-.120*heel*Math.sign(d),r0+d*R,z0*o+(inn?.030:-.045)*Math.sin(t*PI))});
  m.toil=0;put(b,q);if(!inn)return;
  berthed(b);play('thump',b.tank?16:b.fast?3:6);tween(760*w.pace,t=>{const e=.170*Math.sin(Math.min(1,t*1.250)*PI)*(1-t);m.position.x=q.x-ux*e;m.position.z=q.z-uz*e}).then(()=>{m.position.x=q.x;m.position.z=q.z});await wait(260)}
/* the short way round from one heading to another */
const turnTo2=(a,b)=>{let d=(b-a)%(2*PI);if(d>PI)d-=2*PI;if(d<-PI)d+=2*PI;return d};

const course=[],clearCourse=()=>{if(course.length){course.length=0;lightUp([])}};
/* the same mild yellow whoever sails it */
function chart(list){clearCourse();const seen=new Map(),add=(key,q,i,end)=>{const was=seen.get(key);if(was){was.end||=end;return}const m={key,q,i,end,position:{x:q.x,z:q.z}};course.push(m);seen.set(key,m)};
  list.forEach(o=>{const n=o.path.length;o.path.forEach((x,i)=>add(x,STEP[x],i,o.port==null&&i===n-1));if(o.port!=null)add('p'+o.port+'.'+o.slot,ends(o),n,true)});lightUp(course)}
function ripple(dt){bobble();floats(dt);gulls(dt);
  /* the cloud thins to a mesh of pixels while it lies over a way that is lit */
  for(const e of EYE){const v=e.userData.veil,over=course.some(m=>Math.hypot(m.position.x-e.position.x,m.position.z-e.position.z)<3.100);v.value+=clamp((over?.520:0)-v.value,-.050,.050)}}
const trail=[],lights=new T3.MeshBasicMaterial({color:0xfffbe8,transparent:true,opacity:.720,depthWrite:false}),clearTrail=()=>{clearCourse();trail.splice(0).forEach(q=>{scene.remove(q);if(q.material!==lights)q.material.dispose()});count.visible=false};
/* the running count over a ship: paper-white figures with an inked edge */
const rimmed=(t,size,fill,rim)=>{const a=type(t,size,rim,1),b=type(t,size,fill,1),c=sheet(a.width+4,a.height+4),g=c.getContext('2d');for(let y=0;y<5;y++)for(let x=0;x<5;x++)if((x-2)**2+(y-2)**2<7)g.drawImage(a,x,y);g.drawImage(b,2,2);return c},heading=(t,size)=>{let q=type(t,size,INK);const most=Math.min(276,innerWidth-74)/grain();while(q.width>most&&size>12)q=type(t,--size,INK);return fit(q)};
let DIGITS=new Map();const digit=n=>{if(!DIGITS.has(n)){const c=rimmed(String(n),26,PALE,INK),t=new T3.CanvasTexture(c);t.magFilter=t.minFilter=T3.NearestFilter;t.generateMipmaps=false;DIGITS.set(n,[t,c.width*.040,c.height*.040])}return DIGITS.get(n)};
const count=new T3.Sprite(new T3.SpriteMaterial({alphaTest:.5,depthTest:false,transparent:true}));count.center.set(.5,0);count.renderOrder=10;count.visible=false;scene.add(count);
const UNIT1=new T3.PlaneGeometry(1,1),flat=(g,o,q,y)=>{const x=new T3.Mesh(g,o);x.rotation.set(-PI/2,0,q.r);x.position.set(q.x,y,q.z);scene.add(x);trail.push(x);return x};
function splash(q){const o=new T3.MeshBasicMaterial({map:RING,transparent:true,depthWrite:false}),ring=flat(UNIT1,o,q,.060);tween(460,t=>{ring.scale.setScalar(1.500+Math.round(t*8)/8*2.300);o.opacity=1-Math.round(t*5)/5})}
/* Along the lane in hops, one to a step: up with a stretch, down with a squash and a splash. The course is a smooth curve through the steps,
   and it swings out round any ship lying in the way. pounce: the ship it ends on, which it jumps on from high above. on(i) is told as each step is reached */
async function run(b,path,{ms=300,pounce=null,port=false,on}){const m=models[b.id],P0=m.position.clone(),r0=m.rotation.y,last=STEP[path[path.length-1]],pts=[P0,...path.map(x=>STEP[x])].map(q=>[q.x,q.z]),n=path.length,{hop:high,give,nod:tip1,wash:wet}=gait(b),end=pose({at:path[n-1],prev:-1,port:null}).r;
  /* the curve, cut into short lengths, with how far along each one is */
  const G0=(i)=>pts[clamp(i,0,n)],line=[],reach=[0];let L=0;for(let i=0;i<n;i++)for(let j=0;j<16;j++){const t=j/16,[a,p,q,z]=[G0(i-1),G0(i),G0(i+1),G0(i+2)],f=c=>.500*(2*p[c]+(q[c]-a[c])*t+(2*a[c]-5*p[c]+4*q[c]-z[c])*t*t+(3*p[c]-a[c]-3*q[c]+z[c])*t*t*t),x=f(0),y=f(1);if(line.length){const w=line[line.length-1];L+=Math.hypot(x-w[0],y-w[1])}if(!j&&i)reach.push(L);line.push([x,y,L])}
  {const w=line[line.length-1];L+=Math.hypot(pts[n][0]-w[0],pts[n][1]-w[1]);line.push([...pts[n],L]);reach.push(L)}
  const spot0=s=>{s=clamp(s,0,L);let i=1;while(i<line.length-1&&line[i][2]<s)i++;const a=line[i-1],c=line[i],t=(s-a[2])/Math.max(1e-6,c[2]-a[2]);return[a[0]+(c[0]-a[0])*t,a[1]+(c[1]-a[1])*t]};
  /* ships lying on the way, and the clearer side to pass each on */
  const met=G.boats.filter(o=>o!==b&&!o.gone&&o.port==null).flatMap(o=>{const i=path.indexOf(o.at);if(i<0||i===n-1)return[];const s=reach[i+1],[x,z]=spot0(s),[u,v]=spot0(s+.200),h=Math.hypot(u-x,v-z)||1,nx=-(v-z)/h,nz=(u-x)/h,room=g=>Math.min(...LANDS.map(q=>Math.hypot(q.x-x-nx*g,q.z-z-nz*g)-q.r),...PORTS.map(q=>Math.hypot(q.x+q.ox*1.500-x-nx*g,q.z+q.oz*1.500-z-nz*g)-1.500),7.700-Math.abs(x+nx*g));return[{o,s,nx,nz,g:room(1.300)>=room(-1.300)?1:-1,done:0}]});
  const at=s=>{let [x,z]=spot0(s);for(const q of met){const u=(s-q.s)/1.900;if(Math.abs(u)<1){const e=q.g*.900*(1-u*u)**2;x+=q.nx*e;z+=q.nz*e}}return[x,z]};
  /* each step: this much of it in the air, the rest for the squash and a breath */
  const AIR=.540,big=pounce?ms*1.050:0,T=(pounce?n-1:n)*ms+big,face=[r0,...path.map(x=>bearing(x))];face[n]=pounce?face[n]:port?bearing(path[n-1]):end;let step=0,born=-1;
  await tween(T,t=>{const now=t*T,i=Math.min(n-1,Math.floor(now/ms+1e-9)),jump=pounce&&i===n-1,part=jump?clamp((now-i*ms)/big,0,1):clamp(now/ms-i,0,1),f=jump?part:Math.min(1,part/AIR),g=jump?0:clamp((part-AIR)/(.860-AIR),0,1),e=ease(f),u=Math.sin(f*PI),[x,z]=at(reach[i]+(reach[i+1]-reach[i])*e),
      lift=jump?1.900*4*f*(1-f)+.420*f*f:.950*high*u,down=Math.sin(g*PI)*(1-g*.300)*give,q=jump?u*.110:.180*u*give;
    m.toil=b.tank?f<1?.900:.500:f<1?.450:.100;m.position.set(x,lift,z);m.rotation.set(0,face[i]+turnTo2(face[i],face[i+1])*e,jump?.520*Math.cos(f*PI)*Math.min(1,f*6):.200*tip1*Math.sin(f*PI*2));m.scale.set(BS*(1-q*.400+.170*down),BS*(1+q-.300*down),BS*(1-q*.400+.170*down));
    for(const c of met)if(!c.done&&(i>path.indexOf(c.o.at)||i===path.indexOf(c.o.at)&&f>.800)){c.done=1;shoulder(models[c.o.id],c)}
    while(step<n&&(step<i||step===i&&f>1-1e-9)){on(step);born=clock;if(step<n-1||!pounce){const [a,c]=at(reach[step+1]);splash({x:a,z:c,r:0});drops(a,c,b.tank?14:b.fast?5:8,wet);if(b.tank){wash(a,c,.300);kick(m,-1.100,0,-.700)}wakeUp(b,a,c)}step++}
    count.position.set(x,lift+.950,z-.350);if(born>=0&&count.visible){const k=1+.550*Math.max(0,1-(clock-born)*5)**2;count.scale.set(count.w*k,count.h*k,1)}});
  m.toil=0;m.scale.setScalar(BS);if(!pounce){m.position.set(last.x,0,last.z);m.rotation.set(0,face[n],0);kick(m,-.500*wet/.750,0,-.500*wet/.750)}}
/* brushing past: water thrown up between the two hulls, the other ship heels over and is pushed off, then drifts back */
function shoulder(m,q){const p=m.position.clone(),g=-q.g;kick(m,-.500,(Math.random()<.500?-1:1)*4.200,1.600);play('slosh',1);const mx=p.x-q.nx*g*.450,mz=p.z-q.nz*g*.450;drops(mx,mz,14,1.150);wash(mx,mz,.260);tween(1100,t=>{const e=Math.sin(Math.PI*Math.min(1,t**.600))*(1-t*.300);m.position.x=p.x+q.nx*g*.420*e;m.position.z=p.z+q.nz*g*.420*e}).then(()=>{m.position.x=p.x;m.position.z=p.z})}
/* every ship close by feels the wash of one going past, moored or not */
function wakeUp(b,x,z){for(const q of [...RAFTS,...PLATES]){const d=Math.hypot(q.o.position.x-x,q.o.position.z-z);if(d<3.400){q.w[1]+=2.400*(1-d/3.400);q.w[3]+=(q.o.position.x>x?-1:1)*2.400*(1-d/3.400)}}G.boats.forEach(o=>{const m=models[o.id];if(o===b||o.gone||!m)return;const d=Math.hypot(m.position.x-x,m.position.z-z);if(d<3.400)kick(m,-.250*(1-d/3.400),(o.id%2?1:-1)*2.200*(1-d/3.400),.600*(1-d/3.400))})}
