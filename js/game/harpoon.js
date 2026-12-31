/* the pirates' harpoon: before they rob a ship they stand off from it, fire an iron across with a rope behind it, and haul themselves in. It stays in the hull until they have what they came for */
const IRONS=(()=>{const wood=lam(0x9a6a3a),iron=lam(0x6f7d8a),edge=lam(0xe4ecf1),ink=new T3.MeshBasicMaterial({color:0x4a2c17,side:T3.BackSide}),o=new T3.Group(),/* laid along x, its point at 0 and the ring for the rope at the far end */
  add=(g,k,x,turn=0,fat=0)=>{const q=mesh(g,k);q.position.x=x;q.rotation.z=turn;o.add(q);if(fat){const e=new T3.Mesh(g,ink);e.position.x=x;e.rotation.z=turn;e.scale.set(fat,1.040,fat);o.add(e)}return q};
  add(new T3.CylinderGeometry(.042,.042,.720,6),wood,-.640,PI/2,1.700);add(new T3.CylinderGeometry(.058,.058,.110,6),iron,-.330,PI/2,1.400);add(new T3.ConeGeometry(.115,.300,4),edge,-.150,-PI/2,1.350);
  for(const s of [-1,1]){const q=add(new T3.BoxGeometry(.190,.035,.050),iron,-.330,0);q.position.z=s*.095;q.rotation.y=s*.600}
  const ring=mesh(new T3.TorusGeometry(.070,.024,5,8),iron);ring.position.x=-1.030;ring.rotation.x=PI/2;o.add(ring);o.scale.setScalar(1.350);return o})();
/* the rope: short lengths laid end to end, light and dark by turns like the strands of a real one, with a soft brown edge */
const PLIES=26,ROPE=(()=>{const g=new T3.CylinderGeometry(1,1,1,5);g.rotateZ(PI/2);const make=k=>{const m=new T3.InstancedMesh(g,k,PLIES);m.frustumCulled=false;return m},a=make(lam(0xffffff)),b=make(new T3.MeshBasicMaterial({color:0x4a2c17,side:T3.BackSide})),o=new T3.Group();for(let i=0;i<PLIES;i++)a.setColorAt(i,new T3.Color(i%2?'#d9ab62':'#fff0c4'));a.castShadow=true;o.add(a,b);o.a=a;o.b=b;return o})();
/* the one in the air or in a hull: who fired it, the ship it is for, where its point is, how slack the rope hangs, how hard the rope is shaking */
let iron=null;const bit=new T3.Object3D();
/* where the side of a hull is, seen from its middle towards (u,v) */
const rail=(m,[l,w],u,v)=>{const r=m.rotation.y,a=u*Math.cos(r)-v*Math.sin(r),b=u*Math.sin(r)+v*Math.cos(r);return l*w/Math.hypot(w*a,l*b)},
  /* from the pirates to the ship: the way over, how far apart they lie, and the two ends of the shot */
  span=(c,m,size,deep=0)=>{const p=c.position,q=m.position,d=Math.hypot(q.x-p.x,q.z-p.z)||1,u=(q.x-p.x)/d,v=(q.z-p.z)/d,e=rail(c,[1.250,.470],u,v)*.700,f=rail(m,size,-u,-v)*(.860-.300*deep);return{u,v,a:V(p.x+u*e,p.y+.620,p.z+v*e),z:V(q.x-u*f,q.y+.300+(m.sway?m.sway[0]:0),q.z-v*f)}};
/* where they can lie to fire: off either beam if there is room, else wherever is clearest of land, docks and other ships. way: [the step, which way from it, how far] */
function standOff(c,b){const q=STEP[b.at],home=BAY?[BAY.x-q.x,BAY.z-q.z]:[Math.abs(q.x)<1?1:-q.x,0],clear=(x,z)=>Math.min(...LANDS.map(P=>Math.hypot(P.x-x,P.z-z)-P.r-1),...PORTS.map(P=>Math.hypot(P.x+P.ox*1.500-x,P.z+P.oz*1.500-z)-2.400),...G.boats.filter(o=>o!==b&&!o.gone&&o.port==null).map(o=>Math.hypot(STEP[o.at].x-x,STEP[o.at].z-z)-1.300),...CREW.filter(o=>o!==c).map(o=>Math.hypot(o.position.x-x,o.position.z-z)-1.300),...EYE.filter(e=>e.visible).map(e=>Math.hypot(e.position.x-x,e.position.z-z)-3.300),7.300-Math.abs(x),z-TOP,END-z);
  let best=null,top=-99;for(const off of [3.500,3.100,2.700,2.300])for(let k=0;k<12;k++){const a=q.r+PI/2+k*PI/6,u=Math.cos(a),v=-Math.sin(a),s=Math.min(.300,clear(q.x+u*off,q.z+v*off))*4+off*.450+Math.abs(Math.cos(k*PI/6))*.900+.200*Math.sign(u*home[0]+v*home[1]);if(s>top){top=s;best={i:b.at,u,v,off}}}
  c.userData.way=best;return best}
/* each frame: the iron keeps its place in the hull as the ship rolls, and the rope hangs between the two */
function tether(dt){const h=iron;if(!h)return;if(!loose.has(h.o)){iron=null;return}const {u,v,a,z}=span(h.c,h.m,h.size,h.set);h.buzz*=Math.exp(-dt*4);
  /* t: how much of the way over it has got */
  const t=h.t,x=a.x+(z.x-a.x)*t,y=a.y+(z.y-a.y)*t+h.arc*Math.sin(t*PI),w=a.z+(z.z-a.z)*t;h.spear.position.set(x,y,w);h.spear.rotation.set(0,Math.atan2(-v,u),h.set*-.160+(1-h.set)*h.arc*1.400*Math.cos(t*PI)+h.buzz*.120*Math.sin(clock*60));h.spear.updateMatrixWorld();
  const e=h.spear.localToWorld(V(-1.040,0,0)),far=Math.hypot(e.x-a.x,e.y-a.y,e.z-a.z),pt=s=>{const c=Math.sin(s*PI);return[a.x+(e.x-a.x)*s-v*c*(.110*h.wave*Math.sin(s*15-clock*26)),Math.max(.060,a.y+(e.y-a.y)*s-h.slack*4*s*(1-s)+c*h.buzz*.110*Math.sin(clock*75+s*9)),a.z+(e.z-a.z)*s+u*c*(.110*h.wave*Math.sin(s*15-clock*26))]};
  /* still in its gun: there is no rope to see yet */ROPE.visible=(e.x-a.x)*u+(e.z-a.z)*v>.050;let p=pt(0);for(let i=0;i<PLIES;i++){const q=pt((i+1)/PLIES),dx=q[0]-p[0],dy=q[1]-p[1],dz=q[2]-p[2],l=Math.hypot(dx,dy,dz);bit.position.set((p[0]+q[0])/2,(p[1]+q[1])/2,(p[2]+q[2])/2);bit.rotation.set(0,Math.atan2(-dz,dx),Math.atan2(dy,Math.hypot(dx,dz)),'YXZ');bit.scale.set(l*1.080,.055,.055);bit.updateMatrix();ROPE.a.setMatrixAt(i,bit.matrix);bit.scale.set(l*1.100,.088,.088);bit.updateMatrix();ROPE.b.setMatrixAt(i,bit.matrix);p=q}
  ROPE.a.instanceMatrix.needsUpdate=ROPE.b.instanceMatrix.needsUpdate=true}
/* bits thrown off along (u,v): smoke from the gun, or planks from the hull */
function burst(p,u,v,n,tones,size){if(CALM)n=Math.ceil(n/3);for(let i=0;i<n;i++){const s=(Math.random()-.5)*1.800,k=(1+Math.random()*1.800)*size,q=fleck(p.x,p.y,p.z,(u-v*s)*k,(.900+Math.random()*2)*size,(v+u*s)*k,.450+Math.random()*.350,.070+Math.random()*.070);q.dry=1;q.c=tones[i%tones.length]}}
const SMOKE=['#ffffff','#dfe6ea','#b9c4cc'].map(c=>new T3.Color(c)),SPLINTERS=['#e8b878','#9a6a3a','#5a3519','#ffffff'].map(c=>new T3.Color(c));
/* stand off, fire, strike, and haul in */
async function harpoon(c,b){const m=models[b.id],way=standOff(c,b),size=SKIRT[kit(b)],o=launch(new T3.Group());o.add(IRONS,ROPE);o.visible=false;iron={c,m,size,o,spear:IRONS,t:0,arc:.350,set:0,wave:1,slack:.100,buzz:0};const h=iron;
  await wait(620);o.visible=true;tether(0);const s=span(c,m,size);play('harpoon');burst(s.a,s.u,s.v,12,SMOKE,1);rock1(c.userData.w??=[0,0,0,0,0,0],c.rotation.y,-s.u,-s.v,1.300);
  await tween(300,t=>h.t=t);
  const {u,v,z}=span(c,m,size),[side,bow]=tip1(m.rotation.y,u,v);h.t=1;h.set=1;h.buzz=1;play('harpoon',1);burst(z,-u,-v,30,SPLINTERS,1.500);kick(m,-1.300,side*9,bow*3.200);splash({x:z.x-u*.150,z:z.z-v*.150},.700,{by:m});
  /* the blow shoves the ship along, and the rope brings it up short */
  const x=m.position.x,y=m.position.z;await tween(600,t=>{const e=Math.sin(t*PI)*(1-t*.450)*.500;m.position.x=x+u*e;m.position.z=y+v*e;h.wave=1-t;h.slack=.100*(1-t)+.020;if(!CALM)scene.position.set(.085*Math.sin(t*60)*(1-t)**2,0,.085*Math.cos(t*52)*(1-t)**2)});m.position.x=x;m.position.z=y;scene.position.set(0,0,0);
  play('harpoon',2);h.wave=0;h.buzz=.600;kick(m,-.400,-side*2.200,-bow);const from=way.off,to=Math.min(from,2.600);await tween(560,t=>{way.off=from+(to-from)*ease(t);h.slack=.020+.060*t})}
/* the iron is torn out and wound back in, and they come alongside */
async function castOff(){const h=iron;if(!h)return;const {u,v,z}=span(h.c,h.m,h.size),[side,bow]=tip1(h.m.rotation.y,u,v);play('harpoon',3);burst(z,-u,-v,8,SPLINTERS,.800);kick(h.m,.500,-side*3,-bow);h.set=0;h.arc=.250;h.wave=.600;h.slack=.150;await tween(360,t=>h.t=1-t*t);land1(h.o);iron=null;delete h.c.userData.way}
