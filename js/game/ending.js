/* ---------- the end of a game: every ship on show, every cargo sold told over again, then the places, the stars and the wooden spoon ---------- */
/* stars: three for a win in under TURNS turns with no ship lost to a storm, two for a win with no more than one lost, one for any win */
const earned=p=>!G.swept[p]&&G.round<TURNS?3:G.swept[p]<=1?2:1;
/* the best score on each map. Maps won before there were stars count for one, and the tutorial for none */
const stars=()=>{const s=read('bermuda-stars'),out={};for(const M of MAPS)if(!M.lesson){const n=[1,2,3].includes(s?.[M.id])?s[M.id]:wins().includes(M.id)?1:0;if(n)out[M.id]=n}return out},award=(id,n)=>{const s=stars();if(n>(s[id]||0)||!read('bermuda-stars'))write('bermuda-stars',{...s,[id]:Math.max(n,s[id]||0)})};
/* all the stars won, spent or not: they open the ships in the shipyard */
const starSum=()=>TRYING?999:Object.values(stars()).reduce((a,b)=>a+b,0);
/* one star, x and y its middle, k how many dots to each of its own */
function pip(g,x,y,k,on){const star=(r,c)=>{g.fillStyle=g.strokeStyle=c;g.lineJoin='round';g.lineWidth=r*.220;g.beginPath();for(let i=0;i<10;i++){const a=(i/5-.5)*Math.PI,q=(i%2?.520:1)*r;g[i?'lineTo':'moveTo'](x+q*Math.cos(a),y+k*.300+q*Math.sin(a))}g.closePath();g.fill();g.stroke()};star(6*k,INK);star(4.100*k,on?'#ffb91c':'#b4c9d4');if(on)star(2.500*k,'#ffdf5e')}
const COIN=['..kkkk..','.kyyggk.','kywyyggk','kyyggygk','kyyggygk','kyyyyggk','.kyyggk.','..kkkk..'],MINT={k:'#5a3208',y:'#ffd238',g:'#e09a1c',w:'#fff7cf'};
let showing=0;let squeeze=null;addEventListener('resize',()=>squeeze?.());const endWin=()=>{showing++;squeeze=null;$('#win').hidden=true;$('#win').replaceChildren()},NTH=['','1st','2nd','3rd','4th'];
/* p won, or nobody if it is below 0. With fresh the takings are counted up first; without, as on coming back to a finished game, it is all there at once */
function finale(p,more){roomily(()=>finale1(p,more))}
function finale1(p,{fresh,got=0,news,opens=[]}={}){let ROW=53,low=false,last=[0,0,9];const run=++showing,box=$('#win'),mineToo=p<0||G.seats[p]!=='cpu',host=!net||net.boss(),make=(tag,cls)=>{const d=document.createElement(tag);if(cls)d.className=cls;return d},card=make('div'),h=make('h2'),side=make('div','after'),say=p<0?'A draw!':who(p)==='You'?'You win!':who(p)+' wins!',title=t=>{h.setAttribute('aria-label',t);h.replaceChildren(roomily(()=>heading(t,30)))};
  let crew=seated();const place=q=>1+crew.filter(o=>G.cash[o]>G.cash[q]).length,most=Math.max(...crew.map(q=>G.sold[q].length)),
    u=grain(),W=Math.floor((Math.min(innerWidth-30,innerWidth>innerHeight&&innerHeight<480?innerWidth*.5:380*roomy())-44)/u),c=fine(W,crew.length*53),g=c.getContext('2d'),
    /* the ships of each fleet, taken with the same camera as every other likeness */
    pics=Object.fromEntries(crew.map(q=>[q,fleet(q).map(b=>shoot(['big',coat(TINT[q]),kit(b),b.n].join(),ship(TINT[q],[],kit(b)),56,35,girth(TINT[q]),aloft(TINT[q])))]));
  /* n sales told so far; done: the rest of the money counted in; from: the lowest place shown yet */
  const paint=(...a)=>{last=a;roomily(()=>paint1(...a))},paint1=(n,done,from,lift=0)=>{const g=c.getContext('2d');g.clearRect(0,0,W,c.height);crew.forEach((q,i)=>{const y=i*ROW,sales=G.sold[q],k=Math.min(n,sales.length),sum=sales.slice(0,k).reduce((t,s)=>t+s[1],0),put=place(q),x0=33;if(i){g.fillStyle='#a9c6d6';for(let x=2;x<W-2;x+=5)g.fillRect(x,y,2,1)}
      if(put>=from){const t=type(NTH[put],put===1?17:14,put===1?RUST:INK);g.drawImage(t,Math.round(16-t.width/2),Math.round(y+ROW*.470-t.height/2))}
      const m=type('$'+(done?G.cash[q]:sum),low?16:18,INK),w=type(who(q),11,SOFT);g.drawImage(m,W-m.width-3,y+(low?0:5));g.drawImage(w,W-w.width-3,y+(low?20:29));const right=W-Math.max(m.width,w.width,38)-8,step=Math.min(50,(right-x0-56)/Math.max(1,pics[q].length-1)),up=k<=sales.length&&n<=sales.length&&n>0?lift:0;pics[q].forEach((pic,j)=>low?g.drawImage(pic,Math.round(x0+j*Math.min(step,36)),y+2-up,35,22):g.drawImage(pic,Math.round(x0+j*step),y+1-up));
      const room=right-x0-14,gap=Math.min(12,room/Math.max(1,sales.length-1));for(let j=0;j<k;j++)goods(g,sales[j][0],Math.round(x0+j*gap),y+(low?23:36)-(j===n-1?lift*2:0))})};
  const v=make('span','say');v.textContent=crew.slice().sort((a,b)=>place(a)-place(b)).map(q=>`${NTH[place(q)]}: ${who(q)}, $${G.cash[q]}, ${G.sold[q].length} cargoes sold, ${G.lost[q]} ships lost`).join('. ');card.append(h,fit(c),v,side);card.dataset.paper='chart';box.replaceChildren(card);box.hidden=false;dress(card);cutter?.observe(card);
  /* where there is not enough height for it all, the rows are drawn closer, and then the lesser notes are left out, so that the buttons are always in sight */
  squeeze=()=>{const over=()=>card.scrollHeight>card.clientHeight+1;card.classList.remove('lean','bare');if(!over())return;if(!low){low=true;ROW=39;roomily(()=>{resize(c,W,crew.length*ROW);fit(c)});paint(...last)}for(const k of ['lean','bare'])if(over())card.classList.add(k);dress(card)};
  const live=()=>run===showing&&card.isConnected,rest=ms=>new Promise(r=>setTimeout(r,ms));let hurry=!fresh;
  /* what comes after the counting */
  const after=()=>{/* in order of place, now that they are known */crew=crew.slice().sort((a,b)=>place(a)-place(b));paint(most,1,1);title(say);side.replaceChildren();
    if(got){const d=make('div','stars'),k=roomily(()=>fit(fine(118,34))),q=k.getContext('2d'),draw=n=>{q.clearRect(0,0,118,34);for(let i=0;i<3;i++)pip(q,20+i*39,17,3,i<n)};d.setAttribute('role','img');d.setAttribute('aria-label',got+' of 3 stars');d.append(k);side.append(d);draw(0);(async()=>{for(let i=1;i<=got;i++){if(!CALM)await rest(330);if(!live())return;draw(i);play('chaching',i+1)}})();
      if(got<3){const t=make('p','small');t.textContent=`3 stars: win in under ${TURNS} turns and lose no ship to a storm.`;side.append(t)}}
    const worst=Math.max(...crew.map(q=>G.lost[q]));if(worst){const d=make('p','shoddy'),who1=crew.filter(q=>G.lost[q]===worst),k=roomily(()=>fit(fine(40,28))),q=k.getContext('2d'),pic=shoot(['end',coat(TINT[who1[0]]),'',0].join(),ship(TINT[who1[0]],[]),46,29,2.06);q.save();q.translate(20,17);q.rotate(.55);q.drawImage(pic,-22,-15);q.restore();q.fillStyle='#2f6fdc';for(let x=0;x<40;x++)q.fillRect(x,21+Math.round(1.4*Math.sin(x*.7)),1,8);const t=make('span');t.textContent=`Shoddy Sailor: ${who1.map(who).join(' and ')}, ${worst} ship${worst>1?'s':''} lost`;d.append(k,t);side.append(d)}
    if(LESSON&&!net){const q=make('p','small');q.textContent='That is all there is to it. Pick a map and set sail.';side.append(q)}
    if(opens.length){const q=make('p');q.textContent=`${opens.join(' and ')} unlocked! Buy ${opens.length>1?'them':'it'} at a shipyard on the map.`;side.append(q)}
    if(news){const q=make('p');q.textContent='New map unlocked!';side.append(q)}else if(!host){const q=make('p');q.textContent='Waiting for a retry';side.append(q)}
    const row=make('div',net&&host?'row trio':'row');for(const [id,t] of [...host?[['retry','Retry']]:[],...net&&host?[['regroup','Shipyard']]:[],['menu',net?'Menu':'Maps']]){const b=make('button');b.id=id;b.textContent=t;b.dataset.paper=id==='retry'?'red':'plain';row.append(b)}side.append(row);squeeze();row.childNodes.forEach(b=>{dress(b);cutter?.observe(b)});
    if(fresh){play(mineToo||!G.seats.includes('you')?'win':'lose');if(mineToo)shower(box,card)}};
  if(!fresh)return after();
  title('Cargo sold');paint(0,0,9);play('card');{const row=make('div','row'),b=make('button');b.textContent='Skip';b.dataset.paper='plain';b.onclick=()=>hurry=true;row.append(b);side.append(row);squeeze();dress(b)}
  (async()=>{const beat=Math.min(330,Math.max(110,4200/Math.max(1,most)));await rest(600);
    for(let n=1;n<=most&&!hurry;n++){if(!live())return;paint(n,0,9,3);play('pop',Math.min(9,n-1));play('clink');await rest(beat*.4);if(!live())return;paint(n,0,9);await rest(beat*.6)}
    /* cards, fines, pirates and ships bought make up the rest */
    if(!live())return;if(!hurry&&crew.some(q=>G.sold[q].reduce((t,s)=>t+s[1],0)!==G.cash[q])){title('Less costs, plus cards');await rest(700);if(!live())return;paint(most,1,9);play('fee');await rest(900)}
    for(let n=crew.length;n>=1&&!hurry;n--){if(!live())return;if(!crew.some(q=>place(q)===n))continue;paint(most,1,n);play('seat',n===1?0:1);await rest(n===2?700:480)}
    if(live())after()})()}
/* the coins: thrown up from behind the card in three handfuls, turning as they go; some bounce off the top of it */
function shower(box,card){const u=grain(),c=sheet(Math.ceil(innerWidth/u),Math.ceil(innerHeight/u)),g=c.getContext('2d'),W=c.width,H=c.height,r=card.getBoundingClientRect(),L=r.left/u,R=r.right/u,T=r.top/u+5,coins=[];c.className='rain';box.append(fit(c));
  const add=(k,late)=>{for(let i=0;i<k;i++)coins.push({x:L+(R-L)*(.150+.700*Math.random()),y:T+14,vx:(Math.random()-.5)*150,vy:-(120+Math.random()*170),a:Math.random()*6,s:6+Math.random()*7,t:-late-Math.random()*.250,up:true,hits:0})};
  if(CALM){for(let i=0;i<9;i++)coins.push({x:L+(R-L)*(i+.5)/9,y:T-3,a:0});paint();return}
  add(14,0);add(12,.550);add(12,1.150);let was=performance.now();
  function paint(){g.clearRect(0,0,W,H);for(const q of coins){if(q.t<0)continue;const w=Math.abs(Math.cos(q.a)),k=Math.max(1,Math.round(8*w)),x=Math.round(q.x-k/2),y=Math.round(q.y-4);for(let j=0;j<8;j++)for(let i=0;i<k;i++){const m=COIN[j][Math.min(7,Math.floor((i+.5)/k*8))];if(m!=='.'){g.fillStyle=MINT[m];g.fillRect(x+i,y+j,1,1)}}}}
  const step=now=>{if(!c.isConnected||box.hidden)return;const dt=Math.min(.040,(now-was)/1000);was=now;for(const q of coins){q.t+=dt;if(q.t<0)continue;if(!q.rung){q.rung=1;if(Math.random()<.5)play('clink')}q.vy+=330*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.a+=q.s*dt;if(q.up&&q.y<T-6)q.up=false;/* down onto the top edge of the card */if(!q.up&&q.vy>0&&q.y>T-3&&q.y<T+8&&q.x>L&&q.x<R&&q.hits<2){q.y=T-3;q.vy*=-.450;q.vx+=(q.x<(L+R)/2?-1:1)*(20+Math.random()*50);q.hits++;if(Math.random()<.4)play('clink')}}
    for(let i=coins.length;i--;)if(coins[i].y>H+10)coins.splice(i,1);paint();if(coins.length)requestAnimationFrame(step);else c.remove()};requestAnimationFrame(step)}
