/* ---------- the shipyard: your own ship, to turn round and look at, and the paint, flags and stickers that stars buy ---------- */
/* flags, twelve dots by eight, and stickers, nine by nine, each with its price in stars. Together with the paints that are sold, everything costs 27: three stars from each of the nine maps */
const DYES={r:0xd8321c,w:0xfff6dc,k:0x1b2330,y:0xffc62e,b:0x2f6fd8,t:0x138a8a,o:0xf0661c,g:0x7f93a3,p:0xfb4f97,l:0x9fd0e4};
const FLAGS=[['No flag',0],
  ['Stripes',1,['rrrrrrrrrrrr','rrrrrrrrrrrr','wwwwwwwwwwww','wwwwwwwwwwww','rrrrrrrrrrrr','rrrrrrrrrrrr','wwwwwwwwwwww','wwwwwwwwwwww']],
  ['Chequers',1,['kkkwwwkkkwww','kkkwwwkkkwww','wwwkkkwwwkkk','wwwkkkwwwkkk','kkkwwwkkkwww','kkkwwwkkkwww','wwwkkkwwwkkk','wwwkkkwwwkkk']],
  ['Sunrise',1,['oooooyyooooo','oyoooyyoooyo','ooyooooooyoo','oooowwwwoooo','yyowwwwwwoyy','ooowwwwwwooo','bbbbbbbbbbbb','bbbbbbbbbbbb']],
  ['Storm',2,['bbbbwwwwbbbb','bbbwbbbbwbbb','bbwbbwwbbwbb','bbwbwbbwbwbb','bbwbwbwwbwbb','bbbwbbbbbwbb','bbbbwwwwwbbb','bbbbbbbbbbbb']],
  ['Shark',2,['tttttttttttt','tttttwtttttt','ttttwwtttttt','tttwwwtttttt','ttwwwwtttttt','twwwwwwttttt','lltllltllltl','tlltlltltllt']],
  ['Skull',2,['kkkkwwwwkkkk','kkkwwwwwwkkk','kkkwkwwkwkkk','kkkwwwwwwkkk','kkkkwkkwkkkk','kwkkkwwkkkwk','kkwwkkkkwwkk','kwkkwwwwkkwk']]];
const STICKERS=[['No sticker',0],
  ['Heart',1,['.........','.pp...pp.','pppp.pppp','pwwpppppp','pwppppppp','.ppppppp.','..ppppp..','...ppp...','....p....']],
  ['Star',1,['....y....','....y....','...yyy...','yyyywyyyy','.yywyyyy.','..yyyyy..','..yyyyy..','.yyy.yyy.','.y.....y.']],
  ['Lightning',2,['....yyyy.','...yyyy..','..yyyy...','.yyyyyyy.','....yyy..','...yyy...','..yyy....','..yy.....','..y......']],
  ['Banana',2,['......k..','......yy.','.....yyy.','.....yyyy','....yyyyy','...yyyyy.','kyyyyyyy.','.yyyyyy..','...yy....']],
  ['Eye',3,['.........','..wwwww..','.wwbbbww.','wwbbkbbww','wwbkkkbww','wwbbkbbww','.wwbbbww.','..wwwww..','.........']],
  ['Jaws',3,['wwwwwwwww','w.w.w.w.w','kkkkkkkkk','krrrrrrrk','krrrrrrrk','krrrrrrrk','kkkkkkkkk','w.w.w.w.w','wwwwwwwww']]];
const PIGMENT=Object.fromEntries(Object.entries(DYES).map(([k,v])=>[k,'#'+v.toString(16).padStart(6,'0')]));
/* a picture built out of thin blocks, one for each run of a colour, so that it bakes into the ship like everything else */
function tiles(rows,d,deep,make){const o=new T3.Group(),w=rows[0].length,h=rows.length;rows.forEach((l,y)=>{for(let x=0;x<w;){const c=l[x];let n=1;while(l[x+n]===c)n++;if(c!=='.'){const q=mesh(new T3.BoxGeometry(n*d,d,deep),make(DYES[c]),false);q.position.set((x+n/2-w/2)*d,(h/2-y-.5)*d,0);o.add(q)}x+=n}});return o}
/* where each kind of ship wears them. The flagstaff at the stern: x, and the deck it stands on. The sticker on both sides: x, how far up, how far out, and how the side leans. And once more on a board over the foredeck, to be seen from above: x and y */
const PEGS={'':[-.900,.300,-.060,.158,.262,.300,.655,.420],t:[-.950,.290,-.060,.153,.306,.330,.700,.410],f:[-.830,.290,-.060,.120,.232,.360,.640,.345],s:[-.900,.200,.180,.100,.262,0,.700,.385],w:[-1.030,.290,-.060,.160,.332,.340,.420,.385]},bright=c=>new T3.MeshBasicMaterial({color:c}),/* with a line of ink round it, so that it shows on a hull of its own colour */inked=rows=>{const o=new T3.Group(),w=rows[0].length,b=tiles(rows,.029,.004,bright);rows.forEach((l,y)=>{for(let x=0;x<w;){let n=0;while(l[x+n]&&l[x+n]!=='.')n++;if(n){const q=mesh(new T3.BoxGeometry(n*.029+.022,.051,.006),bright(0x24150c),false);q.position.set((x+n/2-w/2)*.029,(rows.length/2-y-.5)*.029,-.006);o.add(q)}x+=n+1}});o.add(b);return o};
/* on the board everything is seen from above, so there the flag lies over on its side */
function dressUp(o,k,look,upright){const [fx,fy,sx,sy,sz,lean,dx,dy]=PEGS[k],f=FLAGS[Math.floor(look/7)],s=STICKERS[look%7];
  if(f&&f[2]){const pole=mesh(new T3.CylinderGeometry(.016,.020,.900,6),lam(0xe9dcc0),false),knob=mesh(new T3.SphereGeometry(.032,6,5),lam(0xffd238),false),cloth=new T3.Group(),back=mesh(new T3.BoxGeometry(12*.046+.034,8*.046+.034,.008),lam(0x141c28),false);pole.position.set(fx,fy+.420,0);knob.position.set(fx,fy+.890,0);cloth.add(back,tiles(f[2],.046,.018,lam));cloth.position.set(fx-.290,fy+(upright?.670:.780),0);/* it lifts a little at the free end, as cloth does in the wind */cloth.rotation.set(upright?0:-1.050,0,-.070);o.add(pole,knob,cloth)}
  if(s&&s[2]){for(const z of [-1,1]){const q=inked(s[2]);q.position.set(sx,sy,z*(sz+.016));q.rotation.order='YXZ';q.rotation.set(lean,z<0?PI:0,0);o.add(q)}
    const q=new T3.Group(),b=mesh(new T3.BoxGeometry(.290,.290,.030),lam(0x141c28),false);b.position.z=-.022;q.add(b,tiles(s[2],.029,.012,bright));q.rotation.set(-PI/2,0,-PI/2,'YXZ');q.position.set(dx,dy,0);o.add(q)}
  return o}

/* ---------- what has been earned, bought and put on ---------- */
/* the first shelf, k, is the tree of ships: they are opened by all the stars won, and cost none of them */
const WARES={c:PAINTS.map(([name,,cost=0])=>[name,cost]),f:FLAGS,s:STICKERS};
const bought=()=>{const b=read('bermuda-bought');return Array.isArray(b)?[...new Set(b)].filter(id=>typeof id==='string'&&WARES[id[0]]&&WARES[id[0]][id.slice(1)]&&WARES[id[0]][id.slice(1)][1]>0):[]},paidFor=(kind,i)=>!WARES[kind][i][1]||bought().includes(kind+i),owns=(kind,i)=>together()||paidFor(kind,i);
const purse=()=>Math.max(0,starSum()-bought().reduce((t,id)=>t+WARES[id[0]][id.slice(1)][1],0));
/* a flag and a sticker are one number: seven times the flag, and the sticker. This is what the save's own ship wears; only what is paid for counts */
const isLook=n=>Number.isInteger(n)&&n>=0&&n<=48,soloLook=()=>{const n=read('bermuda-outfit');if(!isLook(n))return 0;const f=Math.floor(n/7),s=n%7;return(paidFor('f',f)?f*7:0)+(paidFor('s',s)?s:0)};
/* how ships are dressed when people play together, whichever save is open: the four colours, and what each seat wears. Until something is changed it is as in the save. With friends, this phone's own ship is the first */
const crewLook=()=>{const t=read('bermuda-together')||{},own=read('bermuda-paints');return{paints:hues(t.paints)?t.paints:hues(own)?own:[0,1,2,3],wear:[0,1,2,3].map(p=>isLook(t.wear?.[p])?t.wear[p]:p?0:soloLook())}};
/* which seat is this phone's own, and which one the shipyard is dressing */
const berth0=()=>Math.max(0,G.seats.indexOf('you')),mySeat=()=>yard&&G.seats[yard.p]==='you'?yard.p:berth0(),outfit=(p=mySeat())=>together()?crewLook().wear[net?0:p]:soloLook();
/* keep the colours, or a flag and sticker, where they belong */
const keepPaints=h=>together()?write('bermuda-together',{...crewLook(),paints:h}):write('bermuda-paints',h),keepLook=(p,n)=>{if(!together())return write('bermuda-outfit',n);const t=crewLook();t.wear[net?0:p]=n;write('bermuda-together',t)};
/* h with colour k moved to seat p, and the seat that had it given p's */
const swapped=(h,p,k)=>{h=[...h];const q=h.indexOf(k);if(q>=0)h[q]=h[p];h[p]=k;return h};
/* who wears what, by the colour of the ship. With friends the referee says, colours too; on one phone, every person at the table */
function flags(){for(const k in WEAR)delete WEAR[k];if(net)(net.wear||[]).forEach((n,p)=>{if(n>0&&n<49)WEAR[TINT[p]]=n});else if(G){dye(together()?crewLook().paints:read('bermuda-paints'));G.seats.forEach((k,p)=>{const n=k==='you'?outfit(p):0;if(n)WEAR[TINT[p]]=n})}}

/* ---------- the room ---------- */
let yard=null;$('#charts').addEventListener('close',()=>{if(yard)shutYard()});const YSCENE=new T3.Scene();{/* the sun is part of the dock; this only softens the side that is in the shade */const l=new T3.DirectionalLight(0xfff0cf,.20);l.position.set(-2,4,8);YSCENE.add(l,new T3.HemisphereLight(0xdcecff,0xc9b684,.72))}
/* the two tabs at the head of the map room and the shipyard */
function tabs(on){const d=document.createElement('div');d.id='tabs';roomily(()=>{for(const [k,t] of [['map','Map'],['yard','Shipyard']]){const b=document.createElement('button'),lit=k===on,small=innerHeight<420,q=type(t,small?14:17,lit?PALE:INK),w=q.width+24,h=small?27:32,c=fine(w+2,h+3),g=c.getContext('2d');lie(g,strip(w,h,lit?'red':'plain'),0,0);g.drawImage(q,12,(h-3)/2-q.height/2);b.dataset.tab=k;b.setAttribute('aria-pressed',lit);b.setAttribute('aria-label',t);b.append(fit(c));d.append(b)}});return d}
function tabTo(k){play('tap');if(k==='yard'){if(!yard)yardRoom()}else if(yard){shutYard();chartKey='';chartRoom()}}
const shutYard=()=>{yard=null;chartKey=''};
const worn=kind=>kind==='k'?-1:kind==='c'?net?.wish??HUE[mySeat()]:kind==='f'?Math.floor(outfit()/7):outfit()%7;
function yardRoom(){yard={p:berth0(),tab:'k',try:-1,yaw:-.500,up:.300,zoom:1,t:0,held:new Map(),still:CALM,dirty:true};drawYard();if(!$('#charts').open)$('#charts').showModal()}
function drawYard(){roomily(()=>{const u=grain(),wide=innerWidth>innerHeight,big=ROOMY>1,W=Math.floor(Math.min(innerWidth-8-EDGE.l-EDGE.r,big?1000:9999)/u),H=Math.floor(Math.min(innerHeight-8-EDGE.t-EDGE.b,big?(wide?680:980):9999)/u),low=H<300,c=fine(W+2,H+3),g=c.getContext('2d'),box=document.createElement('div'),head=low?36:48,foot=low?36:46,Y=yard,kind=Y.tab,list=WARES[kind]||[];
  lie(g,panel(W,H),0,0);const mid=(q,x,y)=>g.drawImage(q,x-q.width/2,y-q.height/2),press=(x,y,w,h,label,data)=>{const b=document.createElement('button');Object.assign(b.dataset,data);b.setAttribute('aria-label',label);Object.assign(b.style,{left:(x+w/2)*u+'px',top:(y+h/2)*u+'px',width:w*u+'px',height:h*u+'px'});box.append(b);return b},key=(t,x,y,w,h,tone,data,label=t,most=low?13:15)=>{lie(g,strip(w,h,tone),x,y);{let z=most,ink=tone==='red'||tone==='blue'?PALE:INK,q=type(t,z,ink);while(q.width>w-6&&z>8)q=type(t,--z,ink);mid(q,x+w/2,y+(h-3)/2)};press(x,y,w,h,label,data)};
  /* where things go: the ship above and the shop below, or side by side */
  const cw0=wide?Math.floor(W/2):W,shopX=wide?cw0+2:14,shopW=W-shopX-14,shopH=low?172:190,vx=14,vy=head,vw=(wide?cw0-6:W-14)-vx,vh=(wide?H-foot-4:H-foot-shopH)-vy,top=wide?Math.max(head,Math.round((head+H-foot-shopH)/2)):vy+vh+6;
  g.fillStyle=INK;g.fillRect(vx-1.500,vy-1.500,vw+3,vh+3);g.fillStyle='#a9e3f2';g.fillRect(vx,vy,vw,vh);
  if(!Y.cv||Y.cv.width!==vw||Y.cv.height!==vh){Y.cv=sheet(vw,vh);Y.cv.id='slipway';Y.cv.tabIndex=0;Y.cv.setAttribute('role','img');handle(Y.cv)}Y.cv.setAttribute('aria-label','Your ship. Drag to look round it, pinch to zoom');fit(Y.cv);Object.assign(Y.cv.style,{position:'absolute',left:vx*u+'px',top:vy*u+'px'});Y.dirty=true;
  /* the shelves */
  const names=[['k','Ships'],['c','Colours'],['f','Flags'],['s','Stickers']],tw=Math.floor((shopW-9)/4);/* all four in one size */let sz=low?13:15;while(sz>8&&names.some(([,t])=>type(t,sz,INK).width>tw-6))sz--;names.forEach(([k,t],i)=>key(t,shopX+i*(tw+3),top,tw,26,k===kind?'blue':'plain',{shelf:k},t,sz));
  if(kind==='k')treeOf(g,shopX,top+32,shopW,low,press,mid);else{
  const shown=list.map((_,i)=>i),rows=kind==='c'?3:2,cols=Math.ceil(shown.length/rows),cell=Math.min(66,Math.floor(shopW/cols)),left=shopX+Math.floor((shopW-cell*cols)/2),/* the plain colours have no price, so their two rows can be low */low2=rows>2?28:44,on=worn(kind);
  shown.forEach(i=>{const [name,cost]=list[i],/* a colour that a friend has is theirs */theirs=kind==='c'&&!!net&&on!==i&&net.taken(i),x=left+(i%cols)*cell,ch=i<cols*(rows-1)?low2:44,y=top+32+Math.floor(i/cols)*(low2+2),w=cell-3,own=owns(kind,i),q=fine(w+3,ch+4);choice(q.getContext('2d'),w,ch,on===i?RUST:Y.try===i?BLUE:'');g.globalAlpha=theirs?.320:1;g.drawImage(q,x,y);
    const cx=x+w/2,cy=y+(own?ch/2-1.500:16);if(kind==='c'){const r=Math.min(10,Math.floor(w/2)-4);g.fillStyle=INK;for(let j=-r-1;j<=r+1;j++){const h=Math.round(Math.sqrt((r+1)**2-j*j));g.fillRect(Math.round(cx)-h,Math.round(cy)+j,h*2,1)}g.fillStyle=wash(g,PAINTS[i][1],Math.round(cx)-r,r*2);for(let j=-r;j<=r;j++){const h=Math.round(Math.sqrt(r*r-j*j));g.fillRect(Math.round(cx)-h,Math.round(cy)+j,h*2,1)}g.fillStyle='#ffffff99';g.fillRect(Math.round(cx)-5,Math.round(cy)-5,3,2)}
    else if(list[i][2])dab(g,list[i][2],Math.round(cx),Math.round(cy),kind==='f'&&w>=40?2:kind==='s'?2:1,kind==='f');else mid(type('None',12,INK),cx,cy);
    if(!own){const thin=w<40,t=type(''+cost,thin?11:13,INK),k=thin?.750:1,l=cx-(t.width+13*k)/2;g.drawImage(t,l,y+ch-12-t.height/2);pip(g,l+t.width+6.500*k,y+ch-12.500,k,true)}
    g.globalAlpha=1;press(x,y,w,ch,name+(theirs?', taken':own?on===i?', on your ship':'':`, ${cost} star${cost>1?'s':''}`),{ware:i}).disabled=theirs});
  /* what the chosen thing is, and the way to buy it */
  const ty=top+32+(rows-1)*(low2+2)+50,have=purse(),bh=low?28:32;if(Y.try>=0){const [name,cost]=list[Y.try],ok=have>=cost,t=ok?`Buy ${name} for ${cost} star${cost>1?'s':''}`:`${name}: ${cost-have} more star${cost-have>1?'s':''} needed`;if(ok){const w=Math.min(shopW,type(t,low?13:15,PALE).width+28);key(t,shopX+Math.round((shopW-w)/2),ty,w,bh,'red',{buy:Y.try})}else mid(type(t,14,INK),shopX+shopW/2,ty+bh/2)}
  else mid(type(list[on][0],16,INK),shopX+shopW/2,ty+bh/2)}
  /* the stars there are to spend */
  const tag=fine(60,32),shared=together(),crew=net?[]:seated().filter(p=>G.seats[p]==='you');if(!shared){const have=kind==='k'?starSum():purse(),t=type(''+have,17,INK),w=t.width+34;resize(tag,w+3,31);const p=tag.getContext('2d');lie(p,tile(w,28),0,0);pip(p,15.5,14,1,true);p.drawImage(t,24,13-t.height/2);tag.style.cssText=`position:absolute;left:${(vx+5)*u}px;top:${(vy+5)*u}px`;tag.setAttribute('role','img');tag.setAttribute('aria-label',have+(kind==='k'?' stars won':' stars to spend'))}
  /* or, with several people at one phone, whose ship this is */
  if(shared)crew.forEach((p,i)=>{const w=Math.min(48,Math.floor((vw-10)/crew.length)-3),h=low?28:33,x=vx+5+i*(w+3),q=fine(w+3,h+4),t=q.getContext('2d'),pic=portrait(TINT[p],p),k=Math.min((w-10)/pic.width,(h-9)/pic.height);choice(t,w,h,p===mySeat()?RUST:'');t.drawImage(pic,(w-pic.width*k)/2,(h-3-pic.height*k)/2,pic.width*k,pic.height*k);const b=press(x,vy+5,w,h,NAMES[p]+' ship',{berth:p});b.setAttribute('aria-pressed',p===mySeat());b.style.zIndex=1;b.append(fit(q))});
  const back=type('Back',low?13:15,INK),bw=back.width+22,bt=low?25:28;key('Back',wide?16:W-bw-16,H-bt-(low?9:14),bw,bt,'plain',{});box.lastChild.id='shut';if(!low){const say=shared?'Everything is unlocked':'Win maps to earn stars';let z=12,t=type(say,z,SOFT);while(!wide&&t.width>W-bw-42&&z>7)t=type(say,--z,SOFT);if(!wide)g.drawImage(t,18,Math.round(H-28-t.height/2));else mid(t,shopX+shopW/2,H-28)}
  /* with friends there is no map to turn to, only the name of the room */if(net)mid(type('Shipyard',low?17:21,INK),W/2,head/2+2);
  box.prepend(fit(c),Y.cv,...shared?[]:[fit(tag)]);if(!net)box.append(tabs('yard'));$('#list').replaceChildren(box);if(Y.focus){box.querySelector(Y.focus)?.focus({preventScroll:true});Y.focus=''}})}
/* the tree: four ships joined by a line that winds from the first to the last, gold as far as the stars have opened it. Each cell has a likeness, a name, and the stars it takes; under them, what the one that was tapped can do */
function treeOf(g,x0,y0,w,low,press,mid){const sum=together()?Infinity:starSum(),have=TREE.filter(t=>sum>=t.stars).length,gap=14,cw=Math.min(104,Math.floor((w-gap)/2)),ch=low?38:46,row=low?5:9,x1=x0+Math.floor((w-2*cw-gap)/2),tint=PAINTS[worn('c')][1],at=[[0,0],[1,0],[1,1],[0,1]].map(([i,j])=>[x1+i*(cw+gap),y0+j*(ch+row)]),line=(x,y,l,h,on)=>{g.fillStyle=INK;g.fillRect(x-1,y-1,l+2,h+2);g.fillStyle=on?GOLD:'#b4c9d4';g.fillRect(x,y,l,h)};
  line(at[0][0]+cw-4,y0+20,gap+6,3,have>1);line(at[1][0]+(cw>>1)-1,y0+ch-4,3,row+5,have>2);line(at[3][0]+cw-4,at[3][1]+20,gap+6,3,have>3);
  TREE.forEach((t,i)=>{const [x,y]=at[i],own=i<have,name=KIT[t.k],c=fine(cw+3,ch+4),p=c.getContext('2d');choice(p,cw,ch,yard.try===i?BLUE:'')
    /* one still locked is only a shadow */const pic=shoot('tree'+t.k+tint,()=>makeBoat(tint,0,t.k,0),50,29,2.550,{y:.340}),k=fine(50,29),q=k.getContext('2d');q.drawImage(pic,0,0);if(!own){q.globalCompositeOperation='source-in';q.fillStyle='#1b2536';q.fillRect(0,0,50,29)}
    own?low?p.drawImage(k,Math.round((cw-40)/2),1,40,23):p.drawImage(k,Math.round((cw-50)/2),2):low?p.drawImage(k,5,3,34,20):cw<96?p.drawImage(k,5,7,34,20):p.drawImage(k,7,2);g.drawImage(c,x,y);if(!own){const n=type(''+t.stars,14,INK),r=x+cw-9;g.drawImage(n,r-n.width,Math.round(y+(low?12:16)-n.height/2));pip(g,Math.round(r-n.width-9)+.5,y+(low?12.5:16.5),1,false)}const n=type(name,12,INK);g.drawImage(n,Math.round(x+(cw-n.width)/2),Math.round(y+(low?28:34)-n.height/2)-1);
    press(x,y,cw,ch,name+(own?', unlocked':`, unlocks at ${t.stars} stars`),{ware:i})});
  /* the words, on as many lines as they need */
  const t=TREE[yard.try],next=TREE[have],more=n=>`${n-sum} more star${n-sum>1?'s':''}`,say=t?[...yard.try<have?[]:[`${KIT[t.k]}: ${more(t.stars)} needed`],t.say]:[next?`${more(next.stars)} for the ${KIT[next.k].toLowerCase()}`:'Every ship is unlocked','Buy unlocked ships at a shipyard on the map.'],z0=low?11:12;let y=y0+2*ch+row+(low?9:12);
  for(const s of say){/* a little smaller, if that saves a second line */const z=[z0,z0-1,z0-2].find(q=>type(s,q,INK).width<=w)||z0;let row='';for(const word of s.split(' ')){const tryIt=row?row+' '+word:word;if(row&&type(tryIt,z,INK).width>w){mid(type(row,z,INK),x0+w/2,y);y+=z+1;row=word}else row=tryIt}mid(type(row,z,INK),x0+w/2,y);y+=z+2}}
/* a small picture out of dots, with an ink edge */
function dab(g,rows,x,y,k,solid){const w=rows[0].length,h=rows.length,X=x-Math.round(w*k/2),Y=y-Math.round(h*k/2);g.fillStyle=INK;rows.forEach((l,j)=>[...l].forEach((c,i)=>{if(c!=='.')g.fillRect(X+i*k-1,Y+j*k-1,k+2,k+2)}));rows.forEach((l,j)=>[...l].forEach((c,i)=>{if(c!=='.'){g.fillStyle=PIGMENT[c];g.fillRect(X+i*k,Y+j*k,k,k)}}))}
/* a finger or the mouse takes the camera round the ship, two fingers or the wheel bring it closer */
const nearer=k=>{yard.zoom=clamp(yard.zoom*k,.750,2.600);yard.dirty=true};
function handle(c){const gap=()=>{const [a,b]=[...yard.held.values()];return Math.hypot(a[0]-b[0],a[1]-b[1])};
  c.addEventListener('pointerdown',e=>{if(!yard)return;yard.still=true;yard.held.set(e.pointerId,[e.clientX,e.clientY]);try{c.setPointerCapture(e.pointerId)}catch(x){}});
  c.addEventListener('pointermove',e=>{const h=yard&&yard.held.get(e.pointerId);if(!h)return;const two=yard.held.size===2,was=two?gap():0,dx=e.clientX-h[0],dy=e.clientY-h[1];yard.held.set(e.pointerId,[e.clientX,e.clientY]);if(two){if(was>10)nearer(gap()/was)}else{yard.yaw+=dx*.011;yard.up=clamp(yard.up+dy*.008,.170,1.400);yard.dirty=true}});
  for(const k of ['pointerup','pointercancel'])c.addEventListener(k,e=>yard&&yard.held.delete(e.pointerId));c.addEventListener('wheel',e=>{e.preventDefault();if(yard){yard.still=true;nearer(Math.exp(-clamp(e.deltaY,-120,120)*.0025))}},{passive:false});
  c.addEventListener('keydown',e=>{const t={ArrowLeft:[-.200,0],ArrowRight:[.200,0],ArrowUp:[0,.120],ArrowDown:[0,-.120]}[e.key];if(yard&&'+=-'.includes(e.key)){e.preventDefault();return nearer(e.key==='-'?.800:1.250)}if(!yard||!t)return;e.preventDefault();yard.still=true;yard.yaw+=t[0];yard.up=clamp(yard.up+t[1],.170,1.400);yard.dirty=true})}
/* a ship that is still locked is only a dark shape, with just enough light on it to look solid. The models share their materials, so each gets a dark twin */
const SILHOUETTES=new Map(),shaded=m=>{let q=SILHOUETTES.get(m);if(!q){SILHOUETTES.set(m,q=m.clone());q.onBeforeCompile=k=>{k.fragmentShader=k.fragmentShader.replace('#include <tonemapping_fragment>','gl_FragColor.rgb=vec3(.045,.065,.105)+vec3(.030,.036,.045)*step(.30,dot(gl_FragColor.rgb,vec3(.30,.59,.11)));\n#include <tonemapping_fragment>')};q.customProgramCacheKey=()=>'shaded'}return q};
/* called every frame: draws the ship again whenever it has moved */
function launchpad(dt){const Y=yard;if(!Y||!Y.cv||!$('#charts').open)return;if(!Y.still){Y.yaw+=dt*.220;Y.dirty=true}/* the lamp goes on swinging, but for that alone fewer pictures will do */Y.t+=dt;Y.wait=(Y.wait||0)-dt;if(Y.wait>0||!Y.dirty&&(CALM||Y.wait>-.030))return;Y.dirty=false;Y.wait=.028;
  const pick=k=>Y.tab===k&&Y.try>=0?Y.try:worn(k),locked=!together()&&Y.tab==='k'&&Y.try>=0&&starSum()<TREE[Y.try].stars,tint=PAINTS[pick('c')][1],m=makeBoat(tint,0,Y.tab==='k'&&Y.try>=0?TREE[Y.try].k:'',pick('f')*7+pick('s'),1),W=Y.cv.width,H=Y.cv.height,span=Math.max(3.400,2.800*W/H)/Y.zoom,D=dock();m.position.set(.120,DOCKUP,0);/* the thick dark edge that the board needs looks clumsy this close */m.traverse(q=>{if(q.material?.side===T3.BackSide)q.visible=false;else if(locked&&q.isMesh)q.material=shaded(q.material)});gaze(Y.t,Y.yaw,Y.up);D.place.add(m);YSCENE.add(D.place,D.pool,D.far);
  if(Y.rt&&(Y.rt.width!==W||Y.rt.height!==H)){Y.rt.dispose();Y.rt=null}Y.rt??=new T3.WebGLRenderTarget(W,H,{minFilter:T3.NearestFilter,magFilter:T3.NearestFilter});const im=develop(YSCENE,Y.rt,W,H,span,Y.up,GAZEY,FAINT);D.place.remove(m);Y.cv.getContext('2d').putImageData(im,0,0)}
function shelf(k){yard.tab=k;yard.try=-1;yard.focus=`[data-shelf=${k}]`;play('tap');drawYard()}
/* put on what is owned; anything else is only tried on, until it is bought */
function ware(i){const k=yard.tab;yard.focus=`[data-ware="${i}"]`;if(k==='k'){yard.try=yard.try===i?-1:i;yard.dirty=true;play('tap')}else if(owns(k,i)){wearIt(k,i);play('seat',1)}else{yard.try=yard.try===i?-1:i;play('tap')}drawYard()}
function wearIt(k,i){yard.try=-1;const p=mySeat();if(k==='c'){if(net){keepPaints(swapped(crewLook().paints,0,i));net.wish=i}else keepPaints(swapped(HUE,p,i))}else{const n=outfit();keepLook(p,k==='f'?i*7+n%7:Math.floor(n/7)*7+i)}if(net)net.dress();else seats()}
function dressSeat(p){yard.p=p;yard.try=-1;yard.focus=`[data-berth="${p}"]`;play('seat',1);drawYard()}
function buy(i){const k=yard.tab,cost=WARES[k][i][1];if(owns(k,i)||purse()<cost)return play('miss');write('bermuda-bought',[...bought(),k+i]);if(!owns(k,i))return play('miss');wearIt(k,i);yard.focus=`[data-ware="${i}"]`;play('chaching',cost);drawYard()}
