/* ---------- the three saves on the first screen. setup.js says what each one keeps ---------- */
/* do something as if another save were the open one */
const inSlot=(n,f)=>{const was=slot;slot=n;try{return f()}finally{slot=was}},used=n=>inSlot(n,()=>['bermuda-begun',KEY,'bermuda-stars','bermuda-won','bermuda-bought'].some(k=>read(k)!==null)),tally=n=>inSlot(n,()=>{const s=Object.values(stars());return{maps:s.length,stars:s.reduce((a,b)=>a+b,0)}});
const many=(n,w)=>`${n} ${w}${n===1?'':'s'}`,sum1=({maps,stars:s})=>`${many(maps,'map')} won, ${many(s,'star')}`;
/* a scrap for each save: its name, its stars and how many maps it has won. The one opened last is red, or the first if there are none yet */
function drawSlots(){const all=[...Array(SAVES).keys()].map(i=>i+1),ready=seated().length>1,none=!all.some(used),low=innerHeight<600&&roomy()===1,w=84,h=innerHeight<340?36:low?40:50;
  $('#slots').replaceChildren(...all.map(n=>{const on=used(n),lit=ready&&(none?n===1:on&&n===slot),ink=lit?PALE:ready?INK:'#8b683c',s=tally(n),box=document.createElement('div'),b=document.createElement('button'),c=fine(w+2,h+3),g=c.getContext('2d'),name=type('Save '+n,low?14:17,ink),mid=y=>q=>g.drawImage(q,Math.round((w-q.width)/2),Math.round(y-q.height/2));
    lie(g,strip(w,h,!ready?'worn':lit?'red':'plain',7+n*6),0,0);mid(h*.320)(name);if(!on)mid(h*.680)(type('New',low?12:14,ink));else{const a=type(''+s.stars,low?12:13,ink),m=type(many(s.maps,'map'),low?12:13,ink),x=Math.round((w-a.width-m.width-16)/2),y=Math.round(h*.680);pip(g,x+5.500,y,1,true);g.drawImage(a,x+12,Math.round(y-a.height/2));g.drawImage(m,x+16+a.width,Math.round(y-m.height/2))}
    b.dataset.slot=n;b.disabled=!ready;b.setAttribute('aria-label',on?`Load save ${n}. ${sum1(s)}`:`Start a new game in save ${n}`);b.append(fit(c));
    const d=document.createElement('button'),q=fine(56,25),p=q.getContext('2d'),t=type('Delete',12,INK);lie(p,strip(54,22,'plain',11+n*5),0,0);p.drawImage(t,Math.round((54-t.width)/2),Math.round((22-t.height)/2)-1);d.className='bin';d.dataset.bin=n;d.setAttribute('aria-label','Delete save '+n);d.append(fit(q));if(!on)d.style.visibility='hidden';box.append(b,d);return box}))}
/* turn to a save: its colours, and its game under way */
function turnSlot(n){slot=n;write('bermuda-slot',n);dye(read('bermuda-paints'));try{kept=localStorage.getItem(nameOf(KEY))}catch(e){kept=null}}
const wipe=n=>inSlot(n,()=>OWN.forEach(k=>write(k,null)));
/* an empty one starts with the colours now on the screen, if they are ones that nobody has to buy */
function openSlot(n){if(!used(n)){const h=[...HUE];wipe(n);inSlot(n,()=>{write('bermuda-begun',1);if(h.every(k=>!PAINTS[k][2]))write('bermuda-paints',h)})}turnSlot(n);seats();chartRoom()}
/* a question with one main answer, perhaps another, and a way back */
let onYes=null,onAlt=null;function ask1(title,text,yes,then,alt,other){titled($('#ask h2'),title,24);$('#ask p').textContent=text;$('#yes').textContent=yes;onYes=then;$('#alt').hidden=!alt;$('#alt').textContent=alt||'';onAlt=other||null;$('#ask').showModal();$('#no').focus({preventScroll:true});play('tap')}
function askBin(n){if(used(n))ask1(`Delete save ${n}?`,`${sum1(tally(n))}. This cannot be undone.`,'Delete',()=>{wipe(n);if(n===slot)turnSlot([...Array(SAVES).keys()].map(i=>i+1).find(used)||n);play('miss');seats()})}
/* a save holds one game under way, so another map would end it */
const underWay=()=>{const s=going();return s&&MAPS.find(M=>M.id===(s.map||'bermuda'))||CHART};
function askLeave(i){const s=going(),M=underWay();if(!s||M.lesson||!(s.round>1))return false;ask1('Game under way',`You are on turn ${s.round} of ${M.name}. A new game will end it.`,'Continue',carryOn,'New game',()=>choose1(i,true));return true}
function carryOn(){$('#charts').close();resume()}
