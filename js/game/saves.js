/* ---------- the three saves on the first screen. setup.js says what each one keeps ---------- */
/* do something as if another save were the open one */
const inSlot=(n,f)=>{const was=slot;slot=n;try{return f()}finally{slot=was}},used=n=>inSlot(n,()=>['bermuda-begun',KEY,'bermuda-stars','bermuda-won','bermuda-bought'].some(k=>read(k)!==null)),tally=n=>inSlot(n,()=>{const s=Object.values(stars());return{maps:s.length,stars:s.reduce((a,b)=>a+b,0)}});
const many=(n,w)=>`${n} ${w}${n===1?'':'s'}`,sum1=({maps,stars:s})=>`${many(maps,'map')} won, ${many(s,'star')}`;
const binSign=(g,x,y)=>{slab(g,x-5.500,y-4.500,11,2,1,SOFT);slab(g,x-2,y-6,4,2,1,SOFT);slab(g,x-4.500,y-1.800,9,8,1.800,SOFT);for(const d of [-1.900,1.100])slab(g,x+d,y-.200,.900,4.800,.400,PALE)};
/* a row for each save: its name, the maps it has won and its stars, out of three for each map, with a bin at the end. The one opened last is red, or the first if there are none yet */
function drawSlots(){const all=[...Array(SAVES).keys()].map(i=>i+1),ready=seated().length>1,none=!all.some(used),{C,row:h}=deck(),y=(h-3)/2;let z=h<28?14:16;while(z>9&&type('Save 3',z,INK).width+type('27/27',z-1,INK).width+66>C-h-5)z--;
  $('#slots').replaceChildren(...all.map(n=>{const on=used(n),w=on?C-h-5:C,lit=ready&&(none?n===1:on&&n===slot),ink=lit?PALE:ready?INK:SOFT,s=tally(n),box=document.createElement('div'),b=document.createElement('button'),c=fine(w+(on?5:2),h+4),g=c.getContext('2d'),put=(t,x)=>g.drawImage(t,x,y-t.height/2),name=type('Save '+n,z,ink);
    lie(g,strip(w,h,!ready?'worn':lit?'red':'plain'),0,0);SIGNS.go(g,16,y,lit?PALE:ready?'#8db4c9':'#9fb4c0');put(name,28);if(!on){const t=type('New',z-1,ready&&!lit?BLUE:ink);put(t,w-t.width-12)}else{const a=type(s.stars+'/'+LEGS*3,z-1,ink),m=type(many(s.maps,'map'),z-2,lit?PALE:SOFT),x=w-a.width-12;put(a,x);pip(g,x-9.500,y,1,true);const room=x-18-28-name.width;if(m.width+18<=room)put(m,28+name.width+(room-m.width)/2)}
    b.dataset.slot=n;b.disabled=!ready;b.setAttribute('aria-label',on?`Load save ${n}. ${sum1(s)}`:`Start a new game in save ${n}`);b.append(fit(c));box.append(b);
    if(on){const d=document.createElement('button'),q=fine(h+2,h+4),p=q.getContext('2d');lie(p,strip(h,h,'plain'),0,0);binSign(p,h/2,y);d.className='bin';d.dataset.bin=n;d.setAttribute('aria-label','Delete save '+n);d.append(fit(q));box.append(d)}return box}))}
/* turn to a save: its colours, and its game under way */
function turnSlot(n){slot=n;write('bermuda-slot',n);dye(read('bermuda-paints'));try{kept=localStorage.getItem(nameOf(KEY))}catch(e){kept=null}}
const wipe=n=>inSlot(n,()=>OWN.forEach(k=>write(k,null)));
/* an empty one starts with the colours now on the screen, if they are ones that nobody has to buy. Those of a game for several people stay with it */
function openSlot(n){if(!used(n)){const h=[...HUE];wipe(n);inSlot(n,()=>{write('bermuda-begun',1);if(!together()&&h.every(k=>!PAINTS[k][2]))write('bermuda-paints',h)})}turnSlot(n);seats();chartRoom()}
/* a question with one main answer, perhaps another, and a way back */
let onYes=null,onAlt=null;function ask1(title,text,yes,then,alt,other){titled($('#ask h2'),title,24);$('#ask p').textContent=text;$('#yes').textContent=yes;onYes=then;$('#alt').hidden=!alt;$('#alt').textContent=alt||'';onAlt=other||null;$('#ask').showModal();$('#no').focus({preventScroll:true});play('tap')}
function askBin(n){if(used(n))ask1(`Delete save ${n}?`,`${sum1(tally(n))}. This cannot be undone.`,'Delete',()=>{wipe(n);if(n===slot)turnSlot([...Array(SAVES).keys()].map(i=>i+1).find(used)||n);play('miss');seats()})}
/* a save holds one game under way, so another map would end it */
const underWay=()=>{const s=going();return s&&MAPS.find(M=>M.id===(s.map||'bermuda'))||CHART};
function askLeave(i){const s=going(),M=underWay();if(!s||M.lesson||!(s.round>1))return false;ask1('Game under way',`You are on turn ${s.round} of ${M.name}. A new game will end it.`,'Continue',carryOn,'New game',()=>choose1(i,true));return true}
function carryOn(){$('#charts').close();resume()}
