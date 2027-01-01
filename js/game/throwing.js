/* the die is always afloat: one motion that never switches off. A throw only hides the swell for as long as the die is in the air, and it swells up again from nothing as the die comes to rest */
const LOW=DS*RS-.800,bob={dunk:null,rise:0,eager:0,stir:0,foam:0,hop:0,t:0,x:0,z:0,w:[0,0,0,0,0,0]};buoy.v.value=1;
function beckon(call){const d=dice[0],dt=clamp(clock-bob.t,0,.050);bob.t=clock;buoy.t.value=clock%1000;const toward=(k,to,rate)=>bob[k]+=(to-bob[k])*(1-Math.exp(-dt*rate)),wet=d.visible&&(!rolling||!rolling.film||rolling.k>rolling.wet);
  toward('foam',wet?1:0,wet?3.500:14);if(wet||bob.foam<.050){bob.x=d.position.x;bob.z=d.position.z}steady(bob.w,dt);
  nod.userData.at.set(d.position.x,d.position.y+.350,d.position.z);if(nod.visible)bounce(nod);else nod.userData.born=clock;
  if(!d.visible||rolling&&!(rolling.k>rolling.firm)){bob.rise=bob.eager=bob.stir=0;poise=null;wallow(d);return}
  /* the swell takes over while the last of the throw is still dying away, so that there is no moment when the die lies dead still */
  const base=rolling?d.position.y:LOW;if(rolling)poise=(poise||new T3.Quaternion()).copy(d.quaternion);else poise??=d.quaternion.clone();const join=ease(bob.rise);bob.rise=Math.min(1,bob.rise+dt*.800);toward('stir',call?1:0,3);toward('eager',bob.stir,4);const f=ease(bob.rise)*(CALM?0:1);
  /* low in the water, rising and dipping with the swell; on your go it rides a little higher and rocks more, never in fits and starts */
  const e=bob.eager*f;bob.hop+=dt*(1.700+1.500*bob.eager);
  tilt.set((.062+.050*e)*f*Math.sin(clock*1.270)+.045*e*Math.sin(clock*3.900)+bob.w[0]*join,.070*e*Math.sin(clock*2.300),(.052+.050*e)*f*Math.sin(clock*1.030+1.300)+.045*e*Math.sin(clock*3.300+2)+bob.w[2]*join);d.quaternion.copy(rock.setFromEuler(tilt)).multiply(poise);
  d.position.y=base+(.130+.050*e)*f*Math.sin(bob.hop)+.080*e+bob.w[4]*join;wallow(d)}
/* the plunge: the faster the die comes down, the deeper it goes under and the longer it bobs and rocks before only the swell is left */
function plunge(r){const at=k=>r.film[k][0],end=r.film.length-1;let c=end;while(c>r.wet&&at(c).y<.450)c--;let fall=0;for(let k=Math.max(1,r.wet);k<=c;k++)fall=Math.max(fall,(at(k-1).y-at(k).y)*120);
  const a=at(Math.max(0,c-1)),b=at(Math.min(end,c+1)),x=(b.x-a.x)*60,z=(b.z-a.z)*60,go=Math.hypot(x,z);return{k:c,deep:clamp((fall+.250*go)*.026,.080,.420),x:go>.010?x/go:1,z:go>.010?z/go:0}}
const lurch=new T3.Quaternion(),pivot3=new T3.Vector3();
function wallow(d){const q=bob.dunk;if(!q||CALM)return;const t=clock-q.t,a=q.deep*Math.exp(-t*.700);if(a<.003){bob.dunk=null;return}
  d.position.y-=a*Math.sin(t*5.200);d.quaternion.premultiply(lurch.setFromAxisAngle(pivot3.set(q.z,0,-q.x),a*.600*Math.sin(t*4.300)))}
/* steering: an arrow each way the storm can be sent, with a fan of pale water beyond it, because it only roughly does as it is told */
const HEADINGS=[[1,0],[-1,0],[0,1],[0,-1]],FAN=1.050;let finger=null,sent=null/* the arrow just tapped */;const guides=new T3.Group(),CHALK=new T3.Color(0xfff6dc),ways=HEADINGS.map(d=>{const a=new T3.Sprite(DOWN.clone()),f=new T3.Mesh(new T3.RingGeometry(2.300,8.500,28,1,-FAN,FAN*2),new T3.MeshBasicMaterial({color:0xfff6dc,transparent:true,depthTest:false,depthWrite:false,side:T3.DoubleSide}));a.renderOrder=10;a.dir=d;a.fan=f;f.renderOrder=8;f.rotation.set(-PI/2,0,Math.atan2(-d[1],d[0]));guides.add(a,f);return a});guides.visible=false;scene.add(guides);
function guide(){const all=cones(aiming),none=all.every(l=>!l.length);ways.forEach((w,k)=>{const [x,z]=w.dir;w.visible=w.fan.visible=none||all[k].length>0;
  /* the drawn arrow points down; turn it to the way it goes on screen */w.material.rotation=yaw?x>0?0:x<0?PI:z>0?-PI/2:PI/2:x>0?PI/2:x<0?-PI/2:z>0?0:PI});
  const say=yaw?['down','up','left','right']:['right','left','down','up'];$('#sr').innerHTML=ways.map((w,k)=>w.visible?`<button data-w="${k}">Send the storm ${say[k]}</button>`:'').join('');sway()}
/* beside a storm, that way: kept on the screen, but never on top of the storm */
const beside=(a,c,[x,z],d)=>{const l=Math.max(1.700,Math.min(d,x>0?7.200-a:x<0?a+7.200:z>0?END+.500-c:c-TOP-1.500));return[a+x*l,c+z*l]};
function sway(){const [a,c]=eyeAt(aiming),go=finger&&finger.go;for(const w of ways){const on=w===go,d=3.300+.180*Math.sin(clock*6);{const [x,z]=beside(a,c,w.dir,d);w.position.set(x,.900,z)}w.scale.setScalar(on?2.500:2);w.material.color.copy(!go||on?GILT:CHALK);w.material.opacity=!go||on?1:.450;w.fan.position.set(a,.300,c);w.fan.material.opacity=on?.420:go?.060:.150+.050*Math.sin(clock*6)}}
/* the way nearest to where the finger is, seen from the storm */
const wayTo=p=>{const [a,c]=eyeAt(aiming),u=p.x-a,v=p.z-c;return Math.hypot(u,v)<.500?null:ways.filter(w=>w.visible).sort((m,n)=>n.dir[0]*u+n.dir[1]*v-m.dir[0]*u-m.dir[1]*v)[0]},
  send=w=>{const k=ways.indexOf(w);finger=null;if(phase!=='aim'||!mine()||k<0)return;sent=w;if(net){net.ask({t:'steer',d:k});return}if(aimers){const [x,z]=hurl(aiming,k),done=aimers;aimers=null;phase='busy';done({x,z})}};
/* square a die up to the viewer without changing its top face, then set it back down */
const square=q=>{const a=[V(1,0,0),V(0,1,0),V(0,0,1)].map(v=>v.applyQuaternion(q)).sort((a,b)=>Math.abs(a.y)-Math.abs(b.y))[0],h=Math.atan2(a.z,a.x),k=Math.round((h+yaw)/(PI/2))*(PI/2)-yaw;return new T3.Quaternion().setFromAxisAngle(V(0,1,0),h-k).multiply(q)};
const seat=()=>dice.forEach((d,i)=>{poise=bob.dunk=null;bob.rise=0;const n=G.dice?G.dice[i]:[5,2][i];const [x,z]=lies();d.position.set(x,LOW,z);d.quaternion.copy(square(new T3.Quaternion().setFromUnitVectors(V(...AX[FACE.indexOf(n)]),V(0,1,0))));d.scale.setScalar(RS);d.visible=true});
/* One whole throw, worked out before it is shown: the die leaps out of the water from exactly where and how it floats, skips
   over the sea, bounces off the islands, and as it slows the water takes hold: it sinks in, rights itself, drifts clear of
   the docks and comes to rest floating. There is no floor to land on and no step at which one motion is swapped for another */
const HALF=DS*RS,GRAV=38,GIRTH=1.120,CORNERS=[...Array(8)].map((_,i)=>V(i&1?HALF:-HALF,i&2?HALF:-HALF,i&4?HALF:-HALF)),MASS=2/3*HALF*HALF,UP=V(0,1,0);
/* how long the push lasts, the fastest spin, and how deep and for how long it crouches first */
const SHOVE=.130,SPIN=19,DIP=.340,CROUCH=.130;
const upper=q=>{let best=0,y=-2;const v=V(0,0,0);AX.forEach((a,i)=>{const h=v.set(...a).applyQuaternion(q).y;if(h>y){y=h;best=i}});return[best,y]};
const BUMPERS=LANDS.map(L=>{const R=(L.r*L.r+L.h*L.h)/(2*L.h);return{L,x:L.x,y:L.h-R,z:L.z,r:R+GIRTH}});
function flight(p0,q0){const p=p0.clone(),q=q0.clone(),v=V(0,0,0),w=V(0,0,0),h=1/240,film=[],r=V(0,0,0),u=V(0,0,0),f=V(0,0,0),tq=V(0,0,0),n=V(0,0,0),dq=new T3.Quaternion(),aim=Math.random()*PI*2,push=17+Math.random()*9,jump=V(Math.cos(aim)*push,13.500+Math.random()*2,Math.sin(aim)*push),spin=V(jump.z*.550+(Math.random()-.5)*14,(Math.random()-.5)*14,-jump.x*.550+(Math.random()-.5)*14),lo=yaw?-5.900:-6.500,top=TOP+1.200;
  let out=false,soft=0,rest=null,wet=0,hits=0,last=-1,seen=0,land=null,far=0,face=-1,firm=0;
  const bounce=(e,L)=>{const vn=v.dot(n);if(vn>=0)return;const k=e*(1-.700*soft);v.addScaledVector(n,-(1+k)*vn);/* a glancing blow sets it spinning */u.copy(v).addScaledVector(n,-v.dot(n));w.add(r.copy(n).multiplyScalar(-GIRTH).cross(u.multiplyScalar(-.120)).multiplyScalar(1/MASS));if(-vn>2.500){hits+=L?1:0;seen=-vn;land=L}};
  for(let i=0;i<1500;i++){const t=i*h;
    /* the push swells and fades, rather than striking all at once */
    if(t<SHOVE){const k=h/SHOVE*PI/2*Math.sin(PI*(t+h/2)/SHOVE);v.addScaledVector(jump,k);w.addScaledVector(spin,k)}
    if(!soft&&out&&(t>1.500||t>.750&&Math.hypot(v.x,v.z)<9)&&p.y<HALF*1.500){soft=1e-4;wet=film.length;rest=berthDie(p.x+v.x*.220,p.z+v.z*.220)}
    if(soft)soft=Math.min(1,soft+h/.500);
    /* the sea: a hard, springy skin to something fast, and soft water to something slow */
    const K=900*Math.pow(GRAV/(4*.800)/900,Math.min(1,soft*2.500)),damp=2.500*soft,give=.420+.580*soft;f.set(0,-GRAV,0);tq.set(0,0,0);let low=9;
    for(const c of CORNERS){r.copy(c).applyQuaternion(q);const y=p.y+r.y;low=Math.min(low,y);if(y>=0||!out)continue;u.copy(w).cross(r).add(v);let N=K*-y*(u.y>0?give:1)-damp*u.y;if(N<0)N=0;if(!soft&&u.y<-5&&t-last>.120){last=t;seen=-u.y}const g=-.200*(1-soft)*N/(Math.hypot(u.x,u.z)+.400);u.set(u.x*g,N,u.z*g);f.add(u);tq.add(r.cross(u))}
    if(!out&&low>.020)out=true;
    if(soft){/* it drifts to open water, turns its nearest side up and squares itself to the player */
      f.x+=soft*9*(rest[0]-p.x);f.z+=soft*9*(rest[1]-p.z);const [a,y]=upper(q),axis=V(...AX[a]).applyQuaternion(q);if(a!==face||y<.950){face=a;firm=film.length}tq.multiplyScalar(1-soft);const right=axis.cross(UP),sn=right.length();if(sn>1e-5)right.multiplyScalar(Math.atan2(sn,y)/sn);
      const side=[V(1,0,0),V(0,1,0),V(0,0,1)].map(b=>b.applyQuaternion(q)).sort((a,b)=>Math.abs(a.y)-Math.abs(b.y))[0],hd=Math.atan2(side.z,side.x);right.y+=hd-(Math.round((hd+yaw)/(PI/2))*(PI/2)-yaw);tq.addScaledVector(right,80*soft*MASS)}
    v.addScaledVector(f,h);w.addScaledVector(tq,h/MASS);v.x*=1-h*(.250+4.800*soft);v.z*=1-h*(.250+4.800*soft);w.multiplyScalar(1-h*(.300+10*soft));/* any faster and a cube only flickers */if(w.length()>SPIN)w.setLength(SPIN);
    p.addScaledVector(v,h);const a=w.length();if(a>1e-6)q.premultiply(dq.setFromAxisAngle(u.copy(w).multiplyScalar(1/a),a*h)).normalize();
    for(const b of BUMPERS){n.set(p.x-b.x,p.y-b.y,p.z-b.z);const d=n.length();if(d>=b.r)continue;/* always off to one side, so that it can never come to lie on top */n.y=Math.min(n.y,.700*Math.hypot(n.x,n.z)+.020);if(Math.hypot(n.x,n.z)<.010)n.x=.050;n.normalize();p.addScaledVector(n,Math.min(b.r-d,9*h));bounce(.600,b.L);/* an island never fires it straight up */v.y=Math.min(v.y,13)}
    for(const [x,z,over] of [[1,0,lo-p.x],[-1,0,p.x-6.500],[0,1,top-p.z],[0,-1,p.z-END]])if(over>0){n.set(x,0,z);p.addScaledVector(n,Math.min(over,9*h));bounce(.600,null)}
    if(i&1){film.push([p.clone(),q.clone(),seen,land]);seen=0;land=null}far=Math.max(far,Math.hypot(p.x-p0.x,p.z-p0.z));
    if(soft===1&&v.length()<.050&&w.length()<.050&&Math.hypot(p.x-rest[0],p.z-rest[1])<.040&&Math.abs(p.y-LOW)<.030&&upper(q)[1]>.9995)break}
  const ok=film.length<745&&!!rest,dead=film.length-1;if(ok){/* the last hair's breadth, spread over the whole of the settling */const e=V(rest[0]-p.x,LOW-p.y,rest[1]-p.z),fix=square(new T3.Quaternion().setFromUnitVectors(V(...AX[face]).applyQuaternion(q),UP).multiply(q)).multiply(q.clone().invert()),none=new T3.Quaternion();for(let k=wet;k<=dead;k++){const m=(k-wet)/(dead-wet),z=m*m*(3-2*m);film[k][0].addScaledVector(e,z);film[k][1].premultiply(none.clone().slerp(fix,z))}}
  return{film,ok,wet,hits,far,face,rest,firm:Math.max(firm,wet+32)}}
/* The throw is chosen while the die crouches in the water before its leap, a little of the work in each frame, so that nothing stalls at the tap */
function throwDice(n){n=n||1+Math.floor(Math.random()*6);return new Promise(done=>{const d=dice[0];d.visible=true;bob.dunk=null;
  rolling={from:d.position.clone(),set:d.quaternion.clone(),low:d.position.clone().setY(d.position.y-DIP),down:0,tries:0,mark:-1,best:null,rate:isBot(G.turn)?1.700:1.300,k:0,wet:1/0,firm:1/0,seen:0,n,done}})}
/* one more throw to choose from: best is one that strikes an island or two, goes far, is soon over, and need not be turned right round to show its number */
function rehearse(r){const f=flight(r.low,r.set),m=f.ok?1+(f.hits>0&&f.hits<5)+(f.far>4&&f.film.length<560)+(FACE[f.face]!==7-r.n):0;r.tries++;if(m>r.mark){r.mark=m;r.best=f}}
function tuck(r,dt){const d=dice[0],t0=performance.now();r.down=Math.min(1,r.down+dt*r.rate/1.300/CROUCH);d.position.lerpVectors(r.from,r.low,r.down*r.down*(3-2*r.down));d.quaternion.copy(r.set);
  do{if(r.mark>3||r.tries>13)break;rehearse(r)}while(r.down===1&&r.mark<1||performance.now()-t0<2);
  if(r.down<1)return;const {best,n}=r;
  if(!best.ok){/* it has never happened, but a throw must always end */best.rest=berthDie(d.position.x,d.position.z);best.face=upper(best.film[best.film.length-1][1])[0];best.last=1}
  /* how long it is in the air before it first strikes anything */const hit=best.film.findIndex(q=>q[2]>0);
  G.die=best.rest;Object.assign(r,best,{dunk:plunge(best),air:clamp(hit,50,100),turn:new T3.Quaternion().setFromUnitVectors(V(...AX[FACE.indexOf(n)]),V(...AX[best.face]))})}
const twist=new T3.Quaternion();
function physics(dt){const r=rolling,d=dice[0];if(!r.film)return tuck(r,dt);const end=r.film.length-1;r.k=Math.min(end,r.k+dt*r.rate*120);const a=Math.floor(r.k),b=Math.min(end,a+1),m=r.k-a;
  d.position.lerpVectors(r.film[a][0],r.film[b][0],m);d.quaternion.copy(r.film[a][1]).slerp(r.film[b][1],m);
  /* the side that was rolled is turned to the top while it is spinning through the air */
  {const z=clamp(r.k/r.air,0,1);d.quaternion.multiply(twist.identity().slerp(r.turn,z*z*(3-2*z)))}
  for(;r.seen<=a;r.seen++){const [q,,v,L]=r.film[r.seen];if(r.seen===2||r.seen===r.dunk.k){const down=r.seen!==2;if(down)bob.dunk={...r.dunk,t:clock};splash(q,down?.180+.600*r.dunk.deep:.300,{by:bob});play('drop')}if(!v)continue;if(L)bump(L,v);else{play('knock',v);if(q.y<HALF*2.200&&v>5)splash(q,.180,{by:bob})}}
  if(r.done&&(r.k>=r.firm||r.k>=end)){const f=r.done;r.done=null;f([r.n])}if(r.k>=end){if(r.last)seat();rolling=poise=null}}
