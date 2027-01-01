/* ---------- the battleship's guns: her turret comes round, each shot is a flash and a bank of smoke, and every hit leaves a burning hole in the ship it strikes ---------- */
/* powder smoke: a lick of flame at the gun, then white, then grey as it thins */
const POWDER=['#ffe27a','#fff6e0','#f4efe6','#e2dcd2','#cbc5bd','#aea9a4'].map(c=>new T3.Color(c)),SPLINTS=['#ffe27a','#ff9a2a','#8a5a30','#3a2c2f','#c9a26a'].map(c=>new T3.Color(c)),
  GEM=new T3.OctahedronGeometry(1,0),LUMP0=new T3.IcosahedronGeometry(1,0),[FLAME,GLARE,CHAR,SHOT]=['#ff8a1e','#fff3b8','#1d1517','#15181f'].map(c=>new T3.MeshBasicMaterial({color:c})),GLOWING=['#ffe27a','#ff8a22','#c8330c','#4a1a12'].map(c=>new T3.Color(c)),
  /* how far the turret can turn from the bow before the bridge is in its way, and half the beam of each kind of ship at the deck */TRAIN=1.750,BEAM0={'':.290,t:.340,f:.265,s:.220,w:.365};
/* the tongue of fire at a gun's mouth, pointing along x */
const tongue=()=>{const o=new T3.Group(),add=(m,x,l,w)=>{const q=new T3.Mesh(GEM,m);q.position.x=x;q.scale.set(l,w,w);o.add(q);return q};add(FLAME,.300,.420,.170);add(GLARE,.220,.280,.110);for(const s of [-1,1]){const q=add(FLAME,.080,.070,.070);q.scale.z=.260;q.position.z=s*.130}return o};
/* one gun goes off. g: -1 or 1, which of the two. Gives back where its mouth is */
function blast(m,g){const n=CALM?.350:1;m.updateMatrixWorld(true);const a=m.guns.localToWorld(V(.300,0,g*.070)),d=m.guns.localToWorld(V(1.300,0,g*.070)).sub(a).normalize(),jet=launch(tongue()),halo=launch(blaze(2.200,BURST));
  jet.position.copy(a);jet.rotation.set(0,Math.atan2(-d.z,d.x),Math.asin(clamp(d.y,-1,1)),'YXZ');halo.position.copy(a).addScaledVector(d,.250);play('cannon');
  tween(190,t=>jet.scale.setScalar((CALM?.700:1.700)*(t<.300?.600+t/.750:1-(t-.300)/.700*.900))).then(()=>land1(jet));tween(230,t=>halo.scale.setScalar((CALM?1.200:2.200)*(1-t*t))).then(()=>land1(halo));
  /* most of the smoke is blown out ahead, and the rest rolls out to either side */
  for(let i=0;i<18*n;i++){const v=.800+i/18/n*5.200,j=()=>(Math.random()-.5)*.800;puffOut(a.x+d.x*.100,a.y,a.z+d.z*.100,d.x*v+j(),d.y*v*.500+.150+Math.random()*.250,d.z*v+j(),1+Math.random()*.900,.150+Math.random()*.130,2)}
  for(let i=0;i<8*n;i++){const s=i%2?1:-1,v=.900+Math.random()*1.300;puffOut(a.x,a.y-.050,a.z,-d.z*s*v,.100+Math.random()*.200,d.x*s*v,.800+Math.random()*.600,.120+Math.random()*.100,2)}
  /* the blast flattens the sea, the guns jump back, and she heels away from it */
  splash({x:a.x+d.x*.500,z:a.z+d.z*.500},.220,{by:m,n:0});const [side,bow]=tip1(m.rotation.y,-d.x,-d.z);kick(m,-.450,side*3.400*(CALM?.400:1),bow*1.500);tween(420,t=>m.guns.position.x=.120-.130*(t<.120?t/.120:1-ease((t-.120)/.880)));return a}
/* the hole a shot leaves, on the edge of the deck where it can be seen from above: charred wood round a hot middle that cools. It is part of the ship until she is mended */
function hole(f,b,x,side){const o=new T3.Group(),hot=new T3.Mesh(LUMP0,new T3.MeshBasicMaterial({color:GLOWING[0]})),rim=new T3.Mesh(LUMP0,CHAR);rim.scale.set(.185,.150,.050);hot.scale.set(.105,.085,.062);rim.rotation.z=x*9;o.add(rim,hot);o.position.set(x,.290,side*(BEAM0[kit(b)]-.030));o.rotation.x=side>0?-PI/4:-PI*.750;f.body.add(o);
  tween(2600,t=>hot.material.color.copy(GLOWING[Math.min(3,Math.floor(t*4))]));return{mend:()=>tween(900,t=>o.scale.setScalar(Math.max(.01,1-t))).then(()=>{f.body.remove(o);hot.material.dispose()})}}
/* a shot strikes: a flash, splinters, black smoke. She is knocked over by it and shoved along */
function shellHit(f,c,u,v){const n=CALM?.350:1,halo=launch(blaze(2.600,BURST));halo.position.copy(c);tween(CALM?180:280,t=>halo.scale.setScalar(2.600*(1-t*t))).then(()=>land1(halo));play('cannon',1);splash({x:c.x-u*.300,z:c.z-v*.300},.380,{by:f});
  for(let i=0;i<16*n;i++){const a=Math.atan2(-v,-u)+(Math.random()-.5)*3.200,w=.900+Math.random()*2.200,q=fleck(c.x,c.y+.100,c.z,Math.cos(a)*w,2+Math.random()*2.800,Math.sin(a)*w,1.500,.070+Math.random()*.070);q.c=SPLINTS[i%5]}
  for(let i=0;i<9*n;i++){const a=Math.random()*2*PI,w=.500+Math.random()*.900;puffOut(c.x,c.y+.080,c.z,Math.cos(a)*w,.600+Math.random()*.900,Math.sin(a)*w,.650+Math.random()*.500,.160+Math.random()*.110)}
  const [side,bow]=tip1(f.rotation.y,u,v);kick(f,-.800,side*5.500*(CALM?.400:1),bow*2.200)}
/* she brings her guns to bear, turning her side to the other ship if it lies astern, and fires three times: one gun, the other, then both. The holes stay until mend() */
async function salvo(b,foe){const m=models[b.id],f=models[foe.id],p=f.position.clone(),r0=m.rotation.y,dx=p.x-m.position.x,dz=p.z-m.position.z,far=Math.hypot(dx,dz)||1,u=dx/far,v=dz/far,rel=turnTo2(r0,Math.atan2(-dz,dx)),aim=clamp(rel,-TRAIN,TRAIN),swing=rel-aim,rise=.100+Math.min(.300,far*.035),
    /* which side of the other ship faces her */fr=f.rotation.y,side=-u*Math.sin(fr)-v*Math.cos(fr)<0?-1:1,holes=[];
  play('creep');if(swing)splash(m.position,.300,{by:m});await tween(340+260*Math.abs(rel),t=>{const e=ease(t);m.rotation.y=r0+swing*e;m.turret.rotation.y=aim*e;m.guns.rotation.z=.050+rise*e});await wait(120);
  for(let i=0;i<3;i++){const x=[-.420,.360,-.040][i],from=(i<2?[i?1:-1]:[-1,1]).map(g=>blast(m,g));f.updateMatrixWorld(true);const c=f.body.localToWorld(V(x,.300,side*(BEAM0[kit(foe)]-.030)));
    await Promise.all(from.map(async(a,k)=>{const s=launch(new T3.Group()),to=V(c.x+k*(-v)*.200,c.y,c.z+k*u*.200),up=.200+far*.090;let left=.100;s.add(new T3.Mesh(ball,SHOT),blaze(.700));
      await tween(200+far*38,t=>{s.position.set(a.x+(to.x-a.x)*t,a.y+(to.y-a.y)*t+Math.sin(t*PI)*up,a.z+(to.z-a.z)*t);if(t>left&&t<.950){left=t+(CALM?.250:.080);puffOut(s.position.x,s.position.y,s.position.z,0,.100,0,.450,.075,2)}});land1(s);if(!k)holes.push(hole(f,foe,x,side));shellHit(f,to,u,v)}));
    if(i===2)jettison(foe,u,v);
    /* shoved by each hit, and on fire after the first */await tween(i<2?300:620,t=>{const e=.160*(CALM?.400:1)*Math.sin(t*PI);f.position.set(p.x+u*e,p.y,p.z+v*e);ablaze(f,.250+.250*i)});f.position.copy(p)}
  tween(620,t=>{const e=1-ease(t);m.rotation.y=r0+swing*e;m.turret.rotation.y=aim*e;m.guns.rotation.z=.050+rise*e});
  return()=>holes.forEach(h=>h.mend())}
