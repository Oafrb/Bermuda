/* the pirates' boarding plank: they come alongside a ship, drop a plank from their rail to its deck, and carry off what they take over it */
const PLANK=(()=>{const o=new T3.Group(),ink=new T3.MeshBasicMaterial({color:0x4a2c17,side:T3.BackSide}),/* one unit long, from the hinge at 0 to the far end */
  add=(w,h,d,k,x,y,z)=>{const q=mesh(new T3.BoxGeometry(w,h,d),lam(k));q.position.set(x,y,z);o.add(q)};
  for(const [z,k] of [[-.130,0xc99757],[0,0xdcae6c],[.130,0xc08c4c]])add(1,.050,.120,k,.5,0,z);for(const x of [.120,.310,.500,.690,.880])add(.045,.040,.390,0x8a5a30,x,.040,0);
  const e=new T3.Mesh(new T3.BoxGeometry(1.050,.100,.460),ink);e.position.x=.5;o.add(e);return o})();
/* the plank in use: whose it is, the ship it goes to, and how far it is let down, from 0, on end, to 1 */
let gang=null;const ABREAST=1.600;
/* how far the side of a hull is from its middle, towards (u,v) */
const rail=(m,[l,w],u,v)=>{const r=m.rotation.y,a=u*Math.cos(r)-v*Math.sin(r),b=u*Math.sin(r)+v*Math.cos(r);return l*w/Math.hypot(w*a,l*b)},
  /* the two ends of it: at the pirates' rail, and on the other ship's deck */
  span=(c,m,size)=>{const p=c.position,q=m.position,d=Math.hypot(q.x-p.x,q.z-p.z)||1,u=(q.x-p.x)/d,v=(q.z-p.z)/d,e=rail(c,[1.250,.470],u,v)*.700,f=rail(m,size,-u,-v)*.600;return{u,v,a:V(p.x+u*e,p.y+.600,p.z+v*e),z:V(q.x-u*f,q.y+.500+(m.sway?m.sway[0]:0),q.z-v*f)}};
/* which side they come up on: off either beam, whichever is clearer of land, docks, storms and other ships. Rather the far side of it as the screen has it, because from the near side their sails hide the plank; there they lie further off */
function alongside(c,b){const q=STEP[b.at],home=BAY?[BAY.x-q.x,BAY.z-q.z]:[Math.abs(q.x)<1?1:-q.x,0],clear=(x,z)=>Math.min(...LANDS.map(P=>Math.hypot(P.x-x,P.z-z)-P.r-.800),...PORTS.map(P=>Math.hypot(P.x+P.ox*1.500-x,P.z+P.oz*1.500-z)-2.200),...G.boats.filter(o=>o!==b&&!o.gone&&o.port==null).map(o=>Math.hypot(STEP[o.at].x-x,STEP[o.at].z-z)-1.200),...CREW.filter(o=>o!==c).map(o=>Math.hypot(o.position.x-x,o.position.z-z)-1.200),...EYE.filter(e=>e.visible).map(e=>Math.hypot(e.position.x-x,e.position.z-z)-3.300),8.800-Math.abs(x),z-TOP+1.300,END+1.300-z);
  let best=null,top=-99;for(const k of [-1,1]){const u=k*Math.sin(q.r),v=k*Math.cos(q.r),near=u*Math.sin(yaw)+v*Math.cos(yaw),off=ABREAST+.600*Math.max(0,near),s=Math.min(.200,clear(q.x+u*off,q.z+v*off))*4-.900*near+.300*Math.sign(u*home[0]+v*home[1]);if(s>top){top=s;best={i:b.at,u,v,off}}}c.userData.way=best}
/* each frame: it turns on its hinge at the rail, and its far end rides up and down with the ship it lies on */
function gangway(){const h=gang;if(!h)return;if(!loose.has(PLANK)){gang=null;return}const {u,v,a,z}=span(h.c,h.m,h.size),far=Math.hypot(z.x-a.x,z.z-a.z),lie=Math.atan2(z.y-a.y,far);PLANK.position.copy(a);PLANK.rotation.set(0,Math.atan2(-v,u),lie+(1.480-lie)*(1-h.down),'YXZ');PLANK.scale.set(Math.hypot(far,z.y-a.y)*h.out,1,1)}
/* alongside, and down with it: it falls, bangs on the deck, and bounces once */
async function board1(c,b){const m=models[b.id],h={c,m,size:SKIRT[kit(b)],down:0,out:.050};alongside(c,b);await wait(520);launch(PLANK);gang=h;gangway();play('plank');await tween(240,t=>h.out=.050+.950*ease(t));
  await tween(300,t=>h.down=t*t);const {u,v,z}=span(c,m,h.size),[side,bow]=tip1(m.rotation.y,u,v);play('plank',1);kick(m,-.900,-side*3,-bow);dust(z,'coffee',7,.700);splash({x:z.x-u*.450,z:z.z-v*.450},.260,{by:m});await tween(260,t=>h.down=1-.110*Math.sin(t*PI)*(1-t*.500));h.down=1;await wait(200)}
/* one piece of cargo, taken over the plank in short hops */
async function carry(k,from){const h=gang;if(!h)return;const q=launch(load2(k)),r=q.rotation.y;await tween(720,t=>{const {a,z,u,v}=span(h.c,h.m,h.size),up=Math.min(1,t/.250),on=clamp((t-.250)/.750,0,1),x=z.x+(a.x-u*.250-z.x)*on,y=z.y+(a.y-z.y)*on+.060,w=z.z+(a.z-v*.250-z.z)*on;q.position.set(from.x+(x-from.x)*up,from.y+(y-from.y)*up+(on?.170*Math.abs(Math.sin(on*PI*3)):.600*Math.sin(up*PI)),from.z+(w-from.z)*up);q.rotation.set(0,r,on?.120*Math.sin(on*PI*6):0)});land1(q)}
/* the plank goes back up. The pirates stay where they are, alongside */
async function unboard(){const h=gang;if(!h)return;play('plank',2);kick(h.m,.400);await tween(300,t=>h.down=1-ease(t));await tween(160,t=>h.out=1-.950*t);land1(PLANK);gang=null}
