/* ---------- sailing from map to map: the player's own ship on the sea of ocean.js, steered by hand, with a camera that follows it ---------- */
/* the ship: where it is, the way it points, and how it is moving */
const HELM={x:0,z:0,r:0,vx:0,vz:0,turn:0,t:0,near:-1,moved:false},/* no perspective: near or far, every dot covers as much water as any other */SAILCAM=new T3.OrthographicCamera(-1,1,1,-1,1,100),/* how fast it sails, and how steeply it is looked down on */KNOTS=8.600,LEANING=1.040;
/* what the player is asking of it: keys held down, or a finger or the mouse on the water */
const KEYS=new Set(),TILLER={id:null,x0:0,y0:0,x:0,y:0,mouse:false},COMPASS={ArrowUp:[0,-1],KeyW:[0,-1],ArrowDown:[0,1],KeyS:[0,1],ArrowLeft:[-1,0],KeyA:[-1,0],ArrowRight:[1,0],KeyD:[1,0]},THROW=46;
const idleHands=()=>{KEYS.clear();TILLER.id=null};
/* the little ship is the one last chosen in the shipyard, in its own paint, flag and sticker */
let skiff=null,skiffKey='';const FOAMS=[...Array(70)].map(()=>({t:9,x:0,z:0,u:0,v:0,k:0}));let foamAt=0,spill0=0,SUDS=null;
function fitOut(){flags();const p=mySeat(),tint=TINT[p],kind=skiffKind(),key=tint+'|'+kind+'|'+(WEAR[tint]||0);if(key===skiffKey)return;skiffKey=key;if(skiff)OCEAN.remove(skiff);skiff=makeBoat(tint,0,kind);skiff.halo.visible=false;skiff.scale.setScalar(1.100);OCEAN.add(skiff);
  if(!SUDS){SUDS=new T3.InstancedMesh(new T3.CircleGeometry(1,10),new T3.MeshBasicMaterial({color:0xffffff}),FOAMS.length);SUDS.geometry.rotateX(-PI/2);SUDS.frustumCulled=false;OCEAN.add(SUDS);}}
/* put to sea: where this save last left the ship, or off the first island */
let anchored='';function embark(){chartOcean();fitOut();const key=nameOf('bermuda-sailed');if(anchored!==key){anchored=key;const s=read('bermuda-sailed'),ok=Array.isArray(s)&&s.length===3&&s.every(Number.isFinite);[HELM.x,HELM.z,HELM.r]=ok?s:[ISLES[0].x+1.800,ISLES[0].z+5.600,.500];HELM.x=clamp(HELM.x,BOUNDS.x0,BOUNDS.x1);HELM.z=clamp(HELM.z,BOUNDS.z0,BOUNDS.z1);HELM.vx=HELM.vz=HELM.turn=0;FOAMS.forEach(f=>f.t=9);SAILCAM.userData.at=null}HELM.near=-1;if(!atSea()){document.body.classList.add('sailing');frame()}lap(true)}
function goAshore(){if(!atSea())return;document.body.classList.remove('sailing');frame();idleHands();lap(false);if(G&&anchored===nameOf('bermuda-sailed')&&!hosting)write('bermuda-sailed',[HELM.x,HELM.z,HELM.r].map(v=>Math.round(v*100)/100))}
$('#charts').addEventListener('close',()=>{if(!$('#charts').open)goAshore()});addEventListener('blur',idleHands);
/* which way the player wants to go, as seen on the screen, and how hard: nought to one */
function wish(){if(document.querySelector('dialog[open]:not(#charts)'))return[0,0];let x=0,y=0;for(const k of KEYS){x+=COMPASS[k][0];y+=COMPASS[k][1]}let l=Math.hypot(x,y);if(l)return[x/l,y/l];if(TILLER.id===null)return[0,0];
  /* a finger is pulled away from where it was put down; the mouse is simply followed */const from=TILLER.mouse?afloatAt(HELM.x,0,HELM.z):{x:TILLER.x0,y:TILLER.y0};x=TILLER.x-from.x;y=TILLER.y-from.y;l=Math.hypot(x,y);const k=TILLER.mouse?clamp((l-24)/90,0,1):clamp((l-7)/(THROW-7),0,1);return k?[x/l*k,y/l*k]:[0,0]}
/* what a ship is kept off by as a whole: the islands, their jetties and ships at anchor */
let SHOALS=null;const shoals=()=>SHOALS??=[...SEAMARKS.flatMap(q=>[[q.x,q.z,HULL0+COAST*(q.size-1)],[q.x,q.z+(COAST+.600)*q.size,1.300*q.size**.5],...(q.block||[]).map(([x,z,r])=>[q.x+x,q.z+z,r+.500])])];
/* a rock is met by the hull itself, which is three rounds in a row from stern to bow. So a ship can pass as close as it looks, a blow on the bow turns it aside, and it slides along a rock that it only brushes */
const RIBS=[.620,0,-.620],BEAM=.360;
function graze([x,z,k]){const H=HELM;for(const o of RIBS){const c=Math.cos(H.r),n=Math.sin(H.r),a=H.x+c*o-x,b=H.z-n*o-z,d=Math.hypot(a,b)||.001,deep=k+BEAM-d;if(deep<=0)continue;const u=a/d,v=b/d,twist=-o*(u*n+v*c),hit=-(H.vx*u+H.vz*v);H.x+=u*deep;H.z+=v*deep;H.r+=twist*deep*.800;if(hit<=0)continue;H.vx+=u*hit*1.200;H.vz+=v*hit*1.200;H.turn+=twist*hit*.500;if(hit>2.500&&!(H.bump>H.t)){H.bump=H.t+.700;play('thump',hit*1.500)}}}
function underHand(dt){const H=HELM,[wx,wy]=wish(),k=Math.hypot(wx,wy);H.t+=dt;
  /* it turns towards where it is asked to go, and gathers way as it comes round */
  let pull=0,turn=0;if(k){const d=turnTo2(H.r,Math.atan2(-wy,wx));turn=clamp(d*5,-3.400,3.400)*(.350+.650*k);pull=k*(.300+.700*Math.max(0,Math.cos(d)));if(!H.moved){H.moved=true;document.body.classList.add('underway');play('chug',.500)}}
  H.turn+=(turn-H.turn)*(1-Math.exp(-dt*9));H.r+=H.turn*dt;const gx=Math.cos(H.r)*KNOTS*pull,gz=-Math.sin(H.r)*KNOTS*pull,e=1-Math.exp(-dt*(k?2.300:1.300));H.vx+=(gx-H.vx)*e;H.vz+=(gz-H.vz)*e;
  /* past the edge a current brings it back */const out=outside(H.x,H.z);if(out>0){const c=clamp(out/2.500,0,1)*KNOTS*1.250;if(H.x<BOUNDS.x0)H.vx+=c*dt*3;if(H.x>BOUNDS.x1)H.vx-=c*dt*3;if(H.z<BOUNDS.z0)H.vz+=c*dt*3;if(H.z>BOUNDS.z1)H.vz-=c*dt*3}
  H.x=clamp(H.x+H.vx*dt,BOUNDS.x0-5,BOUNDS.x1+5);H.z=clamp(H.z+H.vz*dt,BOUNDS.z0-5,BOUNDS.z1+5);
  for(const [x,z,r] of shoals()){const a=H.x-x,b=H.z-z,d=Math.hypot(a,b)||.001;if(d>=r)continue;const u=a/d,v=b/d,hit=-(H.vx*u+H.vz*v);H.x=x+u*r;H.z=z+v*r;if(hit>0){H.vx+=u*hit*1.250;H.vz+=v*hit*1.250;if(hit>3.500&&!(H.bump>H.t)){H.bump=H.t+.700;play('thump',hit*1.500)}}}
  for(const l of STONES)if(Math.abs(l[0][0]-H.x)<4&&Math.abs(l[0][1]-H.z)<4)for(const q of l)graze(q);
  const go=Math.hypot(H.vx,H.vz)/KNOTS;
  /* the nearest island, if it is near enough to land on */let near=-1;for(const q of SEAMARKS)if(Math.hypot(H.x-q.x,H.z-q.z)<callOf(q)+(q.n===H.near?.700:0))near=q.n;if(near!==H.near){const first=H.near===-1;H.near=near;landCard(near);if(near>=0&&first&&H.moved)play('settle',1)}
  /* wash: two lines of foam from the quarters that spread and shrink away, and spray at the bow */
  spill0+=dt*go*26;while(spill0>1){spill0--;const s=foamAt%2?1:-1,c=Math.cos(H.r),n=Math.sin(H.r),bow=foamAt%5===0,along=bow?.800:-.800,wide=bow?.240:.260,f=FOAMS[foamAt++%FOAMS.length];f.t=0;f.x=H.x+c*along+n*wide*s;f.z=H.z-n*along+c*wide*s;const out=bow?1.300:.750;f.u=n*s*out*go+H.vx*.100;f.v=c*s*out*go+H.vz*.100;f.k=(bow?.130:.200)*(.600+.800*grit(foamAt,2))*(.500+.500*go)}
  FOAMS.forEach((f,i)=>{f.t+=dt/1.350;f.x+=f.u*dt;f.z+=f.v*dt;whiff.position.set(f.x,.020+i*.0004,f.z);whiff.rotation.set(0,0,0);whiff.scale.setScalar(f.t<1?Math.max(.0001,f.k*(.500+2.600*f.t)*(1-f.t)):.0001);whiff.updateMatrix();SUDS.setMatrixAt(i,whiff.matrix)});SUDS.instanceMatrix.needsUpdate=true;
  const w=CALM?0:1;skiff.position.set(H.x,.020+w*.035*Math.sin(H.t*2.100),H.z);skiff.rotation.order='YXZ';skiff.rotation.set(-H.turn*.070*go+w*.040*Math.sin(H.t*1.500),H.r,.060*go+w*.030*Math.sin(H.t*1.900+1));}
/* the camera looks down from the south, a little ahead of the ship, and moves by whole dots, so that nothing that lies still ever shimmers */
function lookout(dt){const w=innerWidth,tall=innerHeight+EDGE.up+EDGE.down,k=seaScale(w,tall),P=DOT.value.set(px/k,px/k/Math.sin(LEANING)),u=SAILCAM.userData,to=[HELM.x+HELM.vx*.400,HELM.z+HELM.vz*.300+(w>tall?-2.800:1.200)],q=landAt(HELM.near);
  /* at an island it settles on that, and makes room for the card */if(q){const [x,y]=restAt(q,k);to[0]+=(q.x-to[0])*(BERTHCARD.beside?1:.600)-x/k;to[1]=q.z-(y+EDGE.up-tall/2)/k/Math.sin(LEANING)}
  u.at=u.at?u.at.map((v,i)=>v+(to[i]-v)*(1-Math.exp(-dt*3.200))):to;
  const at=[onDot(u.at[0],'x'),onDot(u.at[1],'y')],D=50;u.w=target.width*px/k/2;u.h=target.height*px/k/2;SAILCAM.left=-u.w;SAILCAM.right=u.w;SAILCAM.top=u.h;SAILCAM.bottom=-u.h;SAILCAM.position.set(at[0],D*Math.sin(LEANING),at[1]+D*Math.cos(LEANING));SAILCAM.lookAt(at[0],0,at[1]);SAILCAM.updateProjectionMatrix();SAILCAM.updateMatrixWorld();
  /* the ship keeps step with the camera, or it would tremble against the sea */skiff.position.x=at[0]+onDot(HELM.x-u.at[0],'x');skiff.position.z=at[1]+onDot(HELM.z-u.at[1],'y');
  const {sun,sea0}=CHARTED,x=Math.round(at[0]*2)/2,z=Math.round(at[1]*2)/2;sun.target.position.set(x,0,z);sun.position.set(x-14,28,z+10);sea0.position.set(x,0,z)}
/* where a place on the ocean is on the screen, in the page's own pixels */
const spot0=V(0,0,0),afloatAt=(x,y,z)=>{spot0.set(x,y,z).project(SAILCAM);return{x:(innerWidth+spot0.x*target.width*px)/2,y:(innerHeight+EDGE.up+EDGE.down-spot0.y*target.height*px)/2-EDGE.up}};
/* drawn for every frame on the ocean */
function voyage(dt){if(!CHARTED||!skiff)return;OTIME.value=CALM?0:(OTIME.value+dt)%5000;time.value+=dt;underHand(dt);lookout(dt);const at=SAILCAM.userData.at;for(const q of SEAMARKS){const near=Math.abs(q.x-at[0])<SAILCAM.userData.w+8&&Math.abs(q.z-at[1])<SAILCAM.userData.h*1.150+9;q.model.visible=near;for(const o of [q.cop,...q.fins||[],...q.storms||[]])if(o)o.visible=near}for(const f of CHARTED.on)f(OTIME.value);
  signs();hangCard(seaScale(innerWidth,innerHeight+EDGE.up+EDGE.down));gl.shadowMap.needsUpdate=beat%2===0;gl.setRenderTarget(target);gl.clear();gl.render(OCEAN,SAILCAM)}

/* ---------- what lies over the ocean: a name over each island, and a card for the island that the ship is at ---------- */
/* the names hang over their islands, and keep off the buttons at the head */
function signs(){for(const q of SEAMARKS){const d=q.sign;if(!d)continue;let on=q.model.visible&&q.n!==HELM.near;if(on){const p=afloatAt(q.x,q.tall*.800,q.z-1.700*q.size),w=d.offsetWidth/2;on=p.x>-w&&p.x<innerWidth+w&&p.y>-10&&p.y<innerHeight+60;if(on)d.style.transform=`translate(${Math.round(p.x-w)}px,${Math.round(p.y-d.offsetHeight)}px)`}d.style.visibility=on?'':'hidden'}}
const signOf=(M,on,stars0,small)=>{const z=small?13:15,t=type(M.name,z,on?INK:SOFT),s=stars0===null||!on?0:38,w=Math.max(t.width+20,s+20)+(on?0:12),h=s?38:25,c=fine(w+2,h+4),g=c.getContext('2d');lie(g,tile(w,h,on?{}:{dark:.300}),0,0);g.drawImage(t,(w-t.width)/2+(on?0:6),11.500-t.height/2);if(!on)padlock(g,11,11);for(let i=0;s&&i<3;i++)pip(g,w/2+(i-1)*13,27.500,1,i<stars0);return fit(c)};
const padlock=(g,x,y)=>{g.strokeStyle=SOFT;g.lineWidth=1.800;g.beginPath();g.arc(x,y-2,2.700,PI,0);g.stroke();slab(g,x-4.500,y-1.500,9,7,1.800,SOFT)};
/* the card hangs over the island that the ship is at, or under it while the ship lies to the north, so that it never covers the ship. On a short wide screen there is no room for that, and it stands beside the island, on the side away from the ship */
const BERTHCARD={o:null,head:0,foot:0,beside:false,at:'over'},ISLETOP=q=>q.tall*.800*Math.cos(LEANING)+1.700*q.size*Math.sin(LEANING),JETTYEND=q=>(COAST+1.700)*q.size*Math.sin(LEANING);
function hangWhere(q){const B=BERTHCARD,x=HELM.x-q.x,z=HELM.z-q.z;if(B.beside){if(x>.800||B.at!=='right'&&x>-.800)B.at='left';else B.at='right'}else if(z<-2)B.at='under';else if(z>-.500||B.at!=='under')B.at='over';return B.at}
/* where on the screen the middle of that island should be, across from the middle and down from the top, for the card, the island and the ship all to be seen */
function restAt(q,k){const B=BERTHCARD,h=B.o?.offsetHeight||0,w=B.o?.offsetWidth||0,mid=innerHeight/2,at=hangWhere(q);if(B.beside)return[(at==='left'?1:-1)*w*.500,mid+(q.size>1?-22:8)];return[0,at==='under'?Math.min(mid,innerHeight-B.foot-h-14-JETTYEND(q)*k):Math.max(mid,B.head+h+14+ISLETOP(q)*k)]}
function hangCard(k){const B=BERTHCARD,o=B.o,q=landAt(HELM.near);if(!o||!q)return;const p=afloatAt(q.x,0,q.z),w=o.offsetWidth,h=o.offsetHeight,out=(COAST+.300)*q.size*k+12,x=B.beside?(B.at==='left'?p.x-out-w:p.x+out):p.x-w/2,y=B.beside?p.y-h/2:B.at==='under'?p.y+JETTYEND(q)*k+14:p.y-ISLETOP(q)*k-14-h;o.className=B.at;o.style.transform=`translate(${Math.round(clamp(x,4,innerWidth-w-4))}px,${Math.round(y)}px)`}
/* the card: the island's name, what it is like, the stars won there, and the way in */
let cardFor=null;function landCard(n){if(cardFor)cardFor(n)}
/* the water itself is what is steered by: put a finger down anywhere and pull it the way the ship should go. Nothing is drawn for it. The place it pulls from comes along behind a finger that goes far, so that turning back is always a short way */
function tiller(){const sea0=document.createElement('div'),T=TILLER;sea0.id='helm';sea0.tabIndex=-1;sea0.autofocus=true;sea0.setAttribute('role','application');sea0.setAttribute('aria-label','The ocean. Steer your ship with the arrow keys, and press Enter at an island to play its map');
  sea0.addEventListener('pointerdown',e=>{if(T.id!==null||e.button)return;T.id=e.pointerId;T.mouse=e.pointerType==='mouse';T.x=T.x0=e.clientX;T.y=T.y0=e.clientY;try{sea0.setPointerCapture(e.pointerId)}catch(x){}});
  sea0.addEventListener('pointermove',e=>{if(e.pointerId!==T.id)return;T.x=e.clientX;T.y=e.clientY;const x=T.x-T.x0,y=T.y-T.y0,l=Math.hypot(x,y),k=1-THROW/l;if(k>0){T.x0+=x*k;T.y0+=y*k}});
  for(const k of ['pointerup','pointercancel','lostpointercapture'])sea0.addEventListener(k,e=>{if(e.pointerId===T.id)T.id=null});return sea0}
document.addEventListener('keydown',e=>{if(!atSea()||e.ctrlKey||e.metaKey||e.altKey||document.querySelector('dialog[open]:not(#charts)'))return;if(COMPASS[e.code]){KEYS.add(e.code);e.preventDefault()}else if((e.key==='Enter'||e.key===' ')&&!e.repeat&&HELM.near>=0&&!e.target.closest?.('button')){e.preventDefault();if(HELM.near===HAVEN.n){if(!hosting)toYard()}else choose1(HELM.near)}});
document.addEventListener('keyup',e=>KEYS.delete(e.code));
