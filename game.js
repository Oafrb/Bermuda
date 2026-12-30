{
const $=s=>document.querySelector(s),KEY='bermuda-8',PI=Math.PI,rnd=n=>Math.floor(Math.random()*n),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const PAINTS=[['Red','#d81e0c',.340,.060],['Yellow','#ffb700',.300,.040],['White','#ffffff',0,0],['Black','#1a202b',.420,.180],['Green','#138a2c',.360,.080],['Purple','#7527c4',.400,.120],['Orange','#fb6204',.340,.050],['Pink','#fb4f97',.320,.060]];
const NAMES=[],TINT=[],HUE=[],hues=h=>Array.isArray(h)&&h.length===4&&h.every(k=>Number.isInteger(k)&&k>=0&&k<PAINTS.length)&&new Set(h).size===4,dye=h=>{(hues(h)?h:[0,1,2,3]).forEach((k,p)=>{HUE[p]=k;NAMES[p]=PAINTS[k][0];TINT[p]=PAINTS[k][1]})};
let portrait=null,diePic=null;try{dye(JSON.parse(localStorage.getItem('bermuda-paints')))}catch(e){dye()}
const ORDER=['you','cpu','off'],LABEL={you:'You',cpu:'Bot',off:'Off',pal:'Friend',open:'Open',away:'Away'};

/* ---------- playing with friends: an invite is the page's own address with an eight-letter code after a # ---------- */
const LETTERS='ABCDEFGHJKMNPQRSTUVWXYZ23456789',INVITE=(/^#([A-HJ-KM-NP-Z2-9]{8})$/.exec(location.hash)||[])[1]||'',MET=typeof RTCPeerConnection==='function'&&!!(window.crypto&&crypto.subtle)&&!window.claude,/* the paid app, where there is one: a page let in by app/desktop or app/android */APP=window.BermudaApp;
const read=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},write=(k,v)=>{try{if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
/* the secret that proves a seat is yours stays on this phone */
const keys=()=>read('bermuda-seats')||{},keep=(code,key)=>{const k=keys();delete k[code];if(key)k[code]=key;write('bermuda-seats',Object.fromEntries(Object.entries(k).slice(-6)))};
/* while a friends' game is on, net holds the line to the referee; at any other time it is null */
let net=null;
/* ---------- the map: three ports that supply goods, two markets that buy them, and the lanes between ---------- */
const CATCH=2.050,GOAL=CHART.goal,ROOM=2,SPURT=2,DRAG=2,FEE=CHART.fee||10,LOWBID=k=>Math.ceil(PRICE[k]/2)/* what pirates pay: half the market price, in whole dollars */,/* how many goes a storm keeps a ship: just the one where each player starts with a single ship; and how many rounds it keeps the police */LOST=CHART.fleet.length>1?5:1,AWOL=5,RANSOM=5,SUNK=3,PRICE={oil:10,banana:2,coffee:3,sugar:20},WORD={banana:'bananas',coffee:'coffee',oil:'oil',sugar:'sugar'},/* a night chart: the police, how far they sail a round and what they fine; what a new ship costs, and how many a player may have */NIGHT=!!CHART.night,POLICE=CHART.police||0,BEAT=CHART.beat||0,TICKET=5,BOAT=CHART.boat||0,MOST=3,/* the great white, and how often it goes for a ship within its reach: two times in five */SHARK=CHART.shark||0,BITE=.4;
const PAY={oil:PRICE.oil/2.500,banana:PRICE.banana/2.500,coffee:PRICE.coffee/2.500,sugar:PRICE.sugar/2.500};/* PAY is what a bot reckons a cargo is worth */
const worth=b=>b.hold.reduce((t,k)=>t+PAY[k],0),finest=b=>[...b.hold].sort((x,y)=>PAY[y]-PAY[x])[0],drop=(b,k)=>b.hold.splice(b.hold.indexOf(k),1),cap=b=>b.tank?ROOM*2:ROOM,/* how many it loads at one call, and how many it can seize from another ship */take=b=>b.tank?ROOM*2:b.fast||CHART.fill?ROOM:1,seize=b=>b.tank?ROOM*2:CHART.fill?ROOM:1,/* a speedster sails further than it rolled, a heavy tanker less far, but always a step */legs=(b,n)=>Math.max(1,n+(b.fast?SPURT:0)-(b.tank?DRAG:0)),plain=b=>!b.tank&&!b.fast,/* some yards will do both jobs on one ship */fits=b=>CHART.both?!b.tank||!b.fast:plain(b),kit=b=>b.tank?'t':b.fast?'f':'',KIT={t:'Tanker',f:'Speedster','':'Ship'},haul=(b,n)=>[...b.hold].sort((x,y)=>PAY[y]-PAY[x]).slice(0,Math.max(0,n)),listed=b=>b.hold.map(k=>WORD[k]).join(' and ')||'nothing';
/* the chart now on the table, from maps.js: its ports, crossroads, headings and lanes */
const PORTS=CHART.ports.map(([x,z,ox,oz,kind,stock=0,n=3])=>({x,z,ox,oz,kind,stock,n,pays:kind==='market'?1:0,turn:-Math.atan2(oz,ox)})),CROSS=Object.fromEntries(Object.entries(CHART.cross).map(([k,v])=>[k,[...v]])),HEAD=CHART.head,LANES=CHART.lanes,FORK=CHART.fork,CREWS=CHART.pirates||0,STORMS=CHART.storms;
/* the pirates' own waters, a volcano, and oil on the sea, on the charts that have them */
const BAY=CHART.bay&&{...CHART.bay},HILL=CHART.volcano&&{...CHART.volcano},SLICK=CHART.slick&&{...CHART.slick};
const DOCKS=PORTS.map((_,i)=>i),SLOTS=n=>[...Array(n).keys()].sort((a,b)=>Math.abs(a-(n-1)/2)-Math.abs(b-(n-1)/2)||b-a);

let G,phase='cover',token=0,speed=1,sound=true,OPTS=[],aimers=null,aiming=0;
const fresh=()=>({seats:['you','cpu','cpu','off'],boats:[],cash:[0,0,0,0],turn:0,first:0,tri:[0,6.300],wet:0,more:[],hold:[0,0,0],die:null,stock:PORTS.map(P=>P.stock),last:null,dice:null,over:null,pirate:Array(CREWS).fill(0),aim:[],cops:[],shark:null,map:CHART.id});
/* the game under way, kept as it stood when the last go began, for Continue */
let kept=null;const save=()=>{if(net)return;kept=JSON.stringify(G);try{localStorage.setItem(KEY,kept)}catch(e){}},going=()=>{try{const s=JSON.parse(kept);return s&&s.seats&&s.boats&&s.cash&&s.boats.length&&s.over==null?s:null}catch(e){return null}};
const seated=()=>[0,1,2,3].filter(p=>G.seats[p]!=='off'),mine=()=>G.seats[G.turn]==='you',fleet=p=>G.boats.filter(b=>b.p===p),afloat=p=>fleet(p).filter(b=>!b.gone);

/* ---------- sound: every noise is made here from simple waves; only the music is a recording ---------- */
const LOUD=2.300;let ac=null,out,room,hiss,sea,awake=false;try{sound=localStorage.getItem('bermuda-sound')!=='0'}catch(e){}
function rig(c){ac=c;out=c.createGain();out.gain.value=sound?LOUD:0;const press=c.createDynamicsCompressor();press.threshold.value=-14;press.ratio.value=5;out.connect(press).connect(c.destination);
  hiss=c.createBuffer(1,c.sampleRate*2,c.sampleRate);const h=hiss.getChannelData(0);for(let i=0;i<h.length;i++)h[i]=Math.random()*2-1;
  const tail=c.createBuffer(2,c.sampleRate*.9,c.sampleRate);for(const k of [0,1]){const d=tail.getChannelData(k);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(1-i/d.length)**3.200}
  room=c.createConvolver();room.buffer=tail;const wet=c.createGain();wet.gain.value=.300;room.connect(wet).connect(out)}
/* one note: frequency f gliding to g, starting at t, lasting l */
function note(f,t,l,{g=f,v=.12,type='sine',a=.004,cut=0,wob=0,rate=6,echo=1,to=null}={}){const o=ac.createOscillator(),e=ac.createGain();t+=ac.currentTime+.010;o.type=type;o.frequency.setValueAtTime(f,t);if(g!==f)o.frequency.exponentialRampToValueAtTime(g,t+l);
  if(wob){const w=ac.createOscillator(),d=ac.createGain();w.frequency.value=rate;d.gain.value=f*wob;w.connect(d).connect(o.frequency);w.start(t);w.stop(t+l+.05)}
  e.gain.setValueAtTime(.0001,t);e.gain.exponentialRampToValueAtTime(v,t+a);e.gain.exponentialRampToValueAtTime(.0001,t+l);let n=o;if(cut){const q=ac.createBiquadFilter();q.type='lowpass';q.frequency.value=cut;n=o.connect(q)}n.connect(e);e.connect(to||out);if(echo)e.connect(room);o.start(t);o.stop(t+l+.05)}
/* a gust: noise whose pitch and strength climb to one peak, k of the way through, and fall away again */
function gust(t,l,k,[f0,f1,f2],{q=1,v=.2,type='bandpass',to=null}={}){const b=ac.createBufferSource(),w=ac.createBiquadFilter(),e=ac.createGain(),n=33,F=new Float32Array(n),A=new Float32Array(n);t+=ac.currentTime+.010;for(let i=0;i<n;i++){const x=i/(n-1),u=x<k?x/k:1-(x-k)/(1-k),c=u*u*(3-2*u);F[i]=x<k?f0*(f1/f0)**c:f2*(f1/f2)**c;A[i]=v*c*(x<k?c:1)}
  b.buffer=hiss;b.loop=true;w.type=type;w.Q.value=q;w.frequency.setValueCurveAtTime(F,t,l);e.gain.value=0;e.gain.setValueCurveAtTime(A,t,l);b.connect(w).connect(e).connect(to||out);b.start(t,Math.random());b.stop(t+l+.05)}
/* one puff of filtered noise */
function puff(t,l,{f=1000,g=f,q=1,v=.1,type='bandpass',a=.004,to=null}={}){const b=ac.createBufferSource(),k=ac.createBiquadFilter(),e=ac.createGain();t+=ac.currentTime+.010;b.buffer=hiss;b.loop=true;k.type=type;k.Q.value=q;k.frequency.setValueAtTime(f,t);k.frequency.exponentialRampToValueAtTime(g,t+l);e.gain.setValueAtTime(.0001,t);e.gain.exponentialRampToValueAtTime(v,t+a);e.gain.exponentialRampToValueAtTime(.0001,t+l);b.connect(k).connect(e).connect(to||out);b.start(t,Math.random());b.stop(t+l+.05)}
const wood=(f,t,v=.16)=>{note(f,t,.240,{v});note(f*3.930,t,.060,{v:v*.35})},ding=(f,t,v=.09,l=.9)=>{note(f,t,l,{v});note(f*2.760,t,l*.45,{v:v*.40});note(f*5.400,t,l*.15,{v:v*.22})};
const SCALE=[523,587,659,784,880,1047,1175,1319,1568,1760],HORN=[294,349,392,247];
const SOUNDS={
  tap(){note(520,0,.100,{g:900,v:.240})},
  seat(k=0){wood([523,392,294][k],0,.180)},
  open(){[392,523,659].forEach((f,i)=>wood(f,i*.080,.170));ding(1319,.240,.050)},
  yours(){note(659,0,.160,{v:.140,type:'triangle'});note(880,.110,.320,{v:.140,type:'triangle'})},
  shake(){for(let i=0;i<6;i++){puff(i*.045,.030,{f:2200+Math.random()*1800,q:2,v:.260});note(300+Math.random()*260,i*.045,.050,{v:.120,type:'triangle'})}},
  knock(v=8){const p=Math.min(1,v/16);wood([330,392,440,523,587][Math.floor(Math.random()*5)],0,.070+.200*p);puff(0,.030,{f:2600,q:1.500,v:.050+.120*p})},
  rolled(n=7){wood(SCALE[n-1],0,.150);wood(SCALE[n+1],.100,.170)},
  /* two friendly toots, a different pitch for each fleet */
  toot(p=0){for(const [t,l] of [[0,.120],[.170,.300]])for(const [m,v] of [[1,.170],[1.500,.100],[2.010,.060]])note(HORN[p]*m,t,l,{type:'sawtooth',v,a:.020,cut:1700,wob:.006})},
  /* one hull against another, and the wash */
  ram(){wood(131,0,.340);note(110,.010,.220,{g:58,v:.340,type:'triangle'});puff(0,.090,{f:700,g:260,q:.8,v:.520});puff(.060,.340,{f:1900,g:480,q:.7,v:.240})},
  /* the pirate ship's own step: a low knock on old timber */
  creep(){note(165,0,.130,{g:262,v:.300,type:'triangle',echo:0});note(98,.030,.200,{v:.200,type:'triangle'});puff(0,.030,{f:800,q:1,v:.220})},
  /* each step along the course: one clear pop, a little higher every time */
  pop(i=0){const f=SCALE[i%10]*.500;note(f,0,.095,{g:f*2.700,v:.800,a:.002,echo:0});note(f*2,.035,.200,{v:.300});puff(0,.018,{f:3000,q:1,v:.340});note(170,0,.070,{g:85,v:.340,type:'triangle',echo:0})},
  flick(){puff(0,.030,{f:3600+Math.random()*900,q:2,v:.420});note(900,0,.040,{v:.160,type:'triangle',echo:0})},
  settle(k=0){wood(k?784:523,0,.200);wood(k?1175:784,.070,.170)},
  bell(){ding(1175,0,.100);ding(1175,.180,.075);wood(196,0,.150)},
  /* a full drum set down on planks: a dull boom and a ringing, uneven clank */
  oil(){for(const [t,k] of [[0,1],[.115,.550]]){for(const [f,v,l] of [[418,.150,.300],[689,.110,.240],[1137,.080,.170],[1893,.055,.110],[2710,.030,.070]])note(f*(1+t*.300),t,l,{v:v*k});note(96,t,.160,{g:70,v:.200*k,type:'triangle',echo:0});puff(t,.025,{f:3200,q:1.500,v:.110*k})}},
  /* a sack of beans: a soft thud, then the rustle as they settle */
  coffee(){note(128,0,.150,{g:78,v:.210,type:'triangle'});puff(0,.120,{type:'lowpass',f:900,g:300,q:.600,v:.150});for(let i=0;i<13;i++)puff(.020+i*.027+Math.random()*.018,.022+Math.random()*.030,{f:3200+Math.random()*3600,q:1.800,v:(.150-i*.009)*(.600+Math.random()*.600)});puff(.030,.340,{f:4600,g:3000,q:.900,v:.060,a:.050})},
  /* a sack of sugar: softer than beans, and finer grained */
  sugar(){note(142,0,.140,{g:88,v:.200,type:'triangle'});puff(0,.110,{type:'lowpass',f:1000,g:340,q:.600,v:.140});puff(.030,.420,{f:6800,g:4200,q:.800,v:.110,a:.040})},
  /* a wooden crate: a knock, and the slats creak as they take the weight */
  banana(){wood(233,0,.150);wood(311,.045,.070);let t=.090;for(let i=0;i<9;i++){const f=310+90*Math.sin(i*.700)+Math.random()*30;note(f,t,.030,{g:f*.820,v:.060,type:'sawtooth',cut:1500,echo:0});t+=.017+.004*Math.abs(i-4)}note(420,.090,.200,{g:300,v:.026,type:'sawtooth',cut:1300,wob:.040,rate:31})},
  thump(v=8){const p=Math.min(1,v/16);note(150,0,.200,{g:62,v:.200+.240*p,type:'triangle',a:.003});puff(0,.140,{f:900,g:260,q:.700,v:.100+.140*p});puff(.030,.260,{f:3800,g:2200,q:.800,v:.030+.040*p})},
  /* a till: the drawer rattles, then the bell. Each crate rings a little higher than the last */
  chaching(i=0){const k=2**(Math.min(i,5)*2/12);for(const [t,f] of [[0,2600],[.035,3400],[.070,2200]])puff(t,.030,{f,q:1.600,v:.200});note(180,0,.060,{g:120,v:.160,type:'triangle',echo:0});ding(1568*k,.120,.130,.75);ding(2093*k,.165,.110,.90)},
  /* the forklift: a small motor pulling away, and two beeps as it backs up */
  forklift(){note(92,0,.420,{g:138,v:.070,type:'sawtooth',a:.050,cut:620,wob:.050,rate:27,echo:0})},
  reverse(){for(const t of [.020,.170])note(1245,t,.090,{v:.045,type:'triangle',a:.008,echo:0});note(120,0,.480,{g:86,v:.060,type:'sawtooth',a:.040,cut:560,wob:.050,rate:24,echo:0})},
  cash(n=1){for(let i=0;i<n;i++){ding(1480,i*.150,.075,.4);ding(1976,i*.150+.055,.075,.5);puff(i*.150,.040,{f:7800,q:2,v:.050})}ding(2349,n*.150,.055,.8)},
  /* a ship lifted off the water, and put back */
  lift(){note(196,0,.460,{g:392,v:.110,type:'triangle',a:.050});puff(0,.460,{f:420,g:1500,q:1.200,v:.130,a:.140})},
  rustle(){puff(0,1.900,{f:1500,g:700,q:1.300,v:.045,a:.700});puff(.500,1.500,{f:3600,g:2400,q:1.800,v:.014,a:.500})},
  /* an engine taking the strain: slow heavy beats that gather pace */
  chug(k=1){let t=0;for(let i=0;i<7;i++){puff(t,.110,{type:'lowpass',f:420,g:110,q:.700,v:.230*k,a:.010});note(62,t,.120,{g:44,v:.170*k,type:'triangle',echo:0});t+=.210-.016*i}},
  /* a tanker: one long blast, an octave down */
  /* leaving a dockyard, a foghorn instead: low and short, two reeds a shade apart that beat together, sagging as the breath runs out. The overtones carry it on a phone's small speaker */
  foghorn(){for(const [f,v] of [[82,.200],[83.500,.160],[164,.130],[247,.100],[329,.060]]){note(f,0,1.050,{type:'sawtooth',v,a:.060,cut:620});note(f,.420,.560,{g:f*.840,type:'sawtooth',v:v*.800,a:.120,cut:480})}puff(0,.700,{type:'lowpass',f:420,g:160,q:.600,v:.090,a:.080})},
  bellow(p=0){for(const [m,v] of [[.500,.200],[.750,.130],[1.005,.110],[2.010,.030]])note(HORN[p]*m,0,.850,{type:'sawtooth',v,a:.070,cut:900,wob:.005,rate:4})},
  /* its engine: a deep slow pounding over a drone. Each beat has something higher in it too, or a phone's small speaker would lose it */
  throb(k=1){note(58,0,1.950,{g:74,v:.110*k,type:'sawtooth',cut:420,a:.250,wob:.030,rate:8,echo:0});let t=0;for(let i=0;i<8;i++){puff(t,.170,{type:'lowpass',f:300,g:70,q:.700,v:.230*k,a:.012});note(52,t,.200,{g:33,v:.230*k,type:'triangle',echo:0});note(104,t,.180,{g:66,v:.140*k,type:'sawtooth',cut:560,echo:0});t+=.270-.012*i}},
  growl(){puff(0,.260,{type:'lowpass',f:280,g:65,q:.700,v:.260,a:.015});note(50,0,.340,{g:34,v:.280,type:'triangle',a:.010,echo:0});note(100,0,.440,{g:70,v:.160,type:'sawtooth',cut:560,a:.020,wob:.030,rate:9,echo:0})},
  /* a speedster: two quick beeps, high up */
  beep(p=0){for(const [t,l] of [[0,.070],[.110,.150]])for(const [m,v] of [[2,.100],[3,.060]])note(HORN[p]*m,t,l,{type:'sawtooth',v,a:.008,cut:3400})},
  /* its engine: a small one that screams up through two gears */
  rev(k=1){for(const [t,l,f,g] of [[0,.340,130,330],[.300,.620,210,560]]){note(f,t,l,{g,v:.140*k,type:'sawtooth',cut:2100,a:.030,wob:.045,rate:44,echo:0});note(f*2.010,t,l,{g:g*2.010,v:.045*k,type:'sawtooth',cut:2800,a:.030,echo:0})}puff(.050,.800,{f:1100,g:3000,q:1.200,v:.060*k,a:.200})},
  zip(i=0){const f=250+22*Math.min(i,8);note(f,0,.200,{g:f*1.750,v:.150,type:'sawtooth',cut:2300,a:.015,wob:.045,rate:46,echo:0});note(f*2.010,0,.180,{g:f*3.500,v:.060,type:'sawtooth',cut:3000,a:.015,echo:0})},
  /* two hulls sliding past each other */
  slosh(k=1){puff(0,.420,{f:900,g:420,q:.700,v:.200*k,a:.050});puff(.070,.380,{f:2600,g:1300,q:.800,v:.090*k,a:.060});note(210,.020,.200,{g:120,v:.070*k,type:'triangle',a:.020})},
  drop(){puff(0,.300,{f:1500,g:360,q:.7,v:.200});note(175,0,.180,{g:98,v:.150,type:'triangle'})},
  /* the storm draws breath: a wind that is sucked in, higher and tighter, over a low growl, and stops dead */
  dread(l=1.3){gust(0,l,.940,[150,1150,700],{q:2.200,v:.200});gust(0,l,.960,[70,260,120],{type:'lowpass',q:.700,v:.420});for(const [f,v] of [[55,.150],[58.300,.110],[110,.050]])note(f,0,l*1.020,{g:f*1.500,type:'sawtooth',cut:420,v,a:l*.900,wob:.010,rate:3.100})},
  /* and lets go: one great swoosh that tears past, with a crack as it leaves and a howl inside it */
  cloud(l=1.2){const m=l*1.250;puff(0,.500,{type:'lowpass',f:700,g:55,q:.500,v:.360,a:.008});note(74,0,.550,{g:30,type:'triangle',v:.360,a:.006});
    gust(0,m,.420,[90,620,60],{type:'lowpass',q:.600,v:.520});gust(0,m,.440,[240,1750,170],{q:.900,v:.340});gust(.020,m*.920,.460,[1300,5200,700],{q:.700,v:.200});gust(0,m,.400,[190,760,120],{q:7,v:.300});gust(.060,m*.900,.450,[290,1130,170],{q:9,v:.180})},
  /* a small dry snap of lightning, and the storm letting go of its breath */
  crackle(k=1){for(let i=0;i<4;i++)puff(i*.022+Math.random()*.030,.030+Math.random()*.030,{f:2300+Math.random()*3200,q:.900,v:(.045+Math.random()*.050)*k});puff(.030,.380,{type:'lowpass',f:520,g:90,q:.400,v:.110*k,a:.020})},
/* it lands: a heavy slap on the water, then spray */
  crash(){puff(0,.700,{type:'lowpass',f:520,g:48,q:.600,v:.420,a:.006});note(66,0,.750,{g:29,type:'triangle',v:.300,a:.006});puff(.030,1.300,{f:2300,g:420,q:.600,v:.200,a:.050});puff(.140,1.900,{type:'highpass',f:2600,g:3600,q:.400,v:.050,a:.200})},
  miss(){puff(0,.800,{f:520,g:150,q:2.500,v:.120,a:.120});note(98,0,.700,{g:73,v:.110,type:'triangle',a:.080})},
  caught(){note(1320,0,1.050,{g:165,v:.110,a:.030,wob:.035,rate:8});for(let i=0;i<9;i++){const f=280+Math.random()*420;note(f,.200+i*.095+Math.random()*.040,.080,{g:f*1.900,v:.080})}},
  raid(){for(const [t,f,v] of [[0,98,.300],[.170,98,.200],[.340,87,.340],[.700,98,.300],[.870,98,.200],[1.040,73,.360]])note(f,t,.300,{g:f*.700,v,type:'triangle'});[[0,220,.300],[.340,208,.300],[.700,220,.250],[1.040,165,.650]].forEach(([t,f,l])=>{note(f,t,l,{type:'sawtooth',v:.085,a:.030,cut:1100});note(f*1.189,t,l,{type:'sawtooth',v:.055,a:.030,cut:1100})})},
  /* the police: a blip of the siren, two quick whoops, each swept up and let fall */
  siren(){const o=ac.createOscillator(),k=ac.createBiquadFilter(),e=ac.createGain(),t=ac.currentTime+.010,f=o.frequency,g=e.gain;o.type='sawtooth';k.type='bandpass';k.frequency.value=1250;k.Q.value=.800;g.setValueAtTime(.0001,t);
    for(const [s,l] of [[0,.240],[.260,.280]]){const u=t+s;f.setValueAtTime(620,u);f.exponentialRampToValueAtTime(1500,u+l*.550);f.exponentialRampToValueAtTime(760,u+l);g.setValueAtTime(.0001,u);g.exponentialRampToValueAtTime(.170,u+.018);g.setValueAtTime(.170,u+l*.700);g.exponentialRampToValueAtTime(.0001,u+l)}
    o.connect(k).connect(e);e.connect(out);e.connect(room);o.start(t);o.stop(t+.600)},
  /* the shark: something large stirring far down, and the water closing over it */
  shark(){gust(0,1.700,.850,[45,190,60],{type:'lowpass',q:1.400,v:.480});note(41,0,1.700,{g:87,type:'sawtooth',cut:260,v:.200,a:1.200,wob:.020,rate:5});gust(.250,1.300,.700,[500,1500,420],{q:1.200,v:.090})},
  /* it breaks the surface, and the jaws shut on the hull */
  bite(){puff(0,.900,{type:'lowpass',f:900,g:70,q:.500,v:.480,a:.008});puff(.020,.900,{f:2600,g:500,q:.600,v:.240,a:.030});for(let i=0;i<5;i++){puff(.340+i*.045,.050,{f:1500+Math.random()*1500,q:1.500,v:.300});wood(120+Math.random()*90,.340+i*.050,.200)}note(98,.330,.380,{g:41,type:'triangle',v:.340})},
  cannon(hit){if(hit){puff(0,.300,{type:'lowpass',f:900,g:120,q:.600,v:.300});wood(150,0,.200)}else{puff(0,.380,{type:'lowpass',f:520,g:60,q:.500,v:.480});note(82,0,.260,{g:38,v:.340,type:'triangle'})}},
  sink(){[0,.180,.330,.520,.690,.900].forEach((t,i)=>note(260-i*28,t,.130,{g:420-i*36,v:.090}));puff(0,1.200,{type:'lowpass',f:700,g:140,q:.500,v:.200})},
  /* the volcano: a low growl as it takes aim, then the blast, and each rock whistling down */
  rumble(){gust(0,1.500,.450,[60,150,55],{type:'lowpass',q:.800,v:.500});for(let i=0;i<5;i++)note(46+i*3,i*.230,.300,{g:36,type:'triangle',v:.140,a:.030})},
  erupt(){puff(0,1.400,{type:'lowpass',f:600,g:42,q:.500,v:.480,a:.010});note(62,0,1.100,{g:26,type:'triangle',v:.340,a:.008});gust(.050,1.700,.180,[160,900,90],{q:.700,v:.300})},
  hurl(){const f=700+Math.random()*300;gust(0,.900,.150,[f,f*1.300,170],{q:5,v:.150})},
  robbed(){[[330,0],[294,.140],[233,.280],[165,.420]].forEach(([f,t])=>note(f,t,.200,{type:'sawtooth',v:.110,a:.010,cut:1300}));puff(.050,.350,{f:1800,g:300,q:1,v:.160})},
  back(){note(260,0,.090,{g:780,v:.180});[784,988,1175].forEach((f,i)=>ding(f,.080+i*.070,.050,.4))},
  monsoon(){puff(0,1.500,{type:'lowpass',f:500,g:80,q:.300,v:.700,a:.060});puff(.250,2.200,{f:300,g:110,q:.600,v:.420,a:.200});[[147,0],[175,.180],[139,.420]].forEach(([f,t])=>{note(f,t,1.300,{type:'sawtooth',v:.090,a:.080,cut:900,wob:.010});note(f*2,t,1.100,{type:'triangle',v:.080,a:.080})})},
  card(){puff(0,.070,{f:3200,g:1700,q:1,v:.300,a:.010});wood(659,.070,.160);wood(988,.150,.140)},
  fee(){[1976,1480,1175].forEach((f,i)=>ding(f,i*.130,.075,.35));wood(196,.400,.180)},
  spat(){puff(0,.300,{f:240,g:1500,q:1.400,v:.420,a:.120});note(196,.120,.420,{g:784,v:.170,wob:.030,rate:9});puff(.300,.420,{f:2400,g:700,q:.8,v:.260});[784,988,1175].forEach((f,i)=>ding(f,.480+i*.070,.050,.4))},
  hammer(){for(const t of [0,.150,.300,.450]){ding(1420,t,.110,.22);note(2230,t,.060,{v:.090,type:'triangle'});puff(t,.030,{f:3200,q:1.500,v:.260})}},
  launch(){puff(0,.500,{f:1700,g:420,q:.7,v:.320,a:.030});for(const m of [1,1.500,2.010])note(147*m,.120,.900,{type:'sawtooth',v:.150/m,a:.050,cut:1200,wob:.005});[784,988,1319].forEach((f,i)=>ding(f,.350+i*.090,.060,.5))},
  double(){[523,659,784,1047].forEach((f,i)=>wood(f,i*.075,.170));ding(1568,.320,.060)},
  win(){const b=.135;[[523,0,1],[659,1,1],[587,2,1],[784,3,2],[698,5,1],[880,6,2],[784,8,1],[988,9,1],[1175,10,1],[1047,11,4]].forEach(([f,t,l])=>{wood(f,t*b,.130);note(f,t*b,l*b+.120,{type:'triangle',v:.055})});[[131,0],[196,3],[175,6],[196,8],[131,11]].forEach(([f,t])=>note(f,t*b,.300,{type:'triangle',v:.140}));for(const t of [12,13.500])for(const f of [262,330,392])note(f,t*b,t===12?.130:.420,{type:'sawtooth',v:.045,a:.020,cut:1200});for(let i=0;i<7;i++)ding(SCALE[3+i%7]*2,(11.500+i*.600)*b,.026,.4)},
  /* one gold coin against another */
  clink(){const f=2600+Math.random()*1500;ding(f,0,.050,.35);ding(f*1.480,.012,.030,.25)},
  lose(){[[392,0,.200],[349,.230,.200],[311,.460,.200],[262,.690,.650]].forEach(([f,t,l],i)=>{note(f,t,l,{type:'sawtooth',v:.150,a:.025,cut:1500,wob:i===3?.030:0,rate:5.500})})},
  gull(){const n=2+Math.floor(Math.random()*2),f=1250+Math.random()*350;for(let i=0;i<n;i++){note(f,i*.260,.090,{g:f*1.350,v:.016,type:'triangle',a:.020});note(f*1.350,i*.260+.080,.170,{g:f*.820,v:.020,type:'triangle',a:.010,wob:.020,rate:14})}}};
function play(name,arg){if(!awake||!sound||speed>4||!ac)return;try{SOUNDS[name](arg)}catch(e){}}
/* browsers allow sound only after a touch, so the first tap starts it; the sea then laps quietly underneath */
function thunder(at){const k=.700+Math.random()*.500;[[0,1.100,1],[.550,1.700,.700],[1.500,2.900,.550]].forEach(([t,l,v])=>{puff(at+t*k,l,{type:'lowpass',f:420,g:70,q:.300,v:BOOM*v,a:.120,to:sea});puff(at+t*k,l*.800,{f:260,g:120,q:.600,v:BOOM*.600*v,a:.200,to:sea})})}
const BOOM=.200;let sheets=null;let nextBoom=0;
function weather(){if(!sound||speed>4||ac.state!=='running')return;const t=ac.currentTime;if(t>nextBoom){if(nextBoom)thunder(.100);nextBoom=t+(nextBoom?20+Math.random()*26:7)}}
function airs(){/* waves near and far, wind that rises and falls, and rain */
  for(const [type,f,q,v,rate,sweep] of [['lowpass',380,1,.050,.110,0],['lowpass',900,1,.018,.170,0],['bandpass',430,2.600,.034,.073,190],['bandpass',760,5,.012,.047,260],['highpass',4800,.500,.0036,.090,0]]){const b=ac.createBufferSource(),k=ac.createBiquadFilter(),g=ac.createGain(),w=ac.createOscillator(),d=ac.createGain();b.buffer=hiss;b.loop=true;b.playbackRate.value=.900+Math.random()*.200;k.type=type;k.Q.value=q;k.frequency.value=f;g.gain.value=v;w.frequency.value=rate;d.gain.value=v*.650;w.connect(d).connect(g.gain);if(sweep){const x=ac.createGain();x.gain.value=sweep;w.connect(x).connect(k.frequency)}b.connect(k).connect(g).connect(sea);b.start(0,Math.random());w.start()}}
/* the monsoon's rain: a wide hiss and a lower drumming, faded in and out */
function downpour(on){if(!ac||!sea)return;if(!sheets){sheets=ac.createGain();sheets.gain.value=0;sheets.connect(sea);for(const [type,f,q,v] of [['highpass',2600,.400,.052],['bandpass',900,.700,.060],['lowpass',260,.700,.050]]){const b=ac.createBufferSource(),k=ac.createBiquadFilter(),g=ac.createGain();b.buffer=hiss;b.loop=true;k.type=type;k.frequency.value=f;k.Q.value=q;g.gain.value=v;b.connect(k).connect(g).connect(sheets);b.start(0,Math.random())}}sheets.gain.setTargetAtTime(on?.580:0,ac.currentTime,on?.900:1.200)}
/* the music: one recording, kept well under everything else. It has its own volume, apart from the other sounds, so either can be off without the other.
   music.mp3 is sixteen bars with the last notes' ringing laid over the first, and half a second of the same loop again at each end, so the turn falls inside the recording and the silence that mp3 adds is never heard */
const HUM=.200,TURN=.500,ROUND=79.175238;let music=sound,tune=null,tape=null,fetching=false;try{const m=localStorage.getItem('bermuda-music');if(m)music=m!=='0'}catch(e){}
function band(){if(!ac||!music||tune)return;
  if(!tape){if(fetching)return;fetching=true;fetch('music.mp3').then(r=>{if(!r.ok)throw r;return r.arrayBuffer()}).then(b=>new Promise((yes,no)=>ac.decodeAudioData(b,yes,no))).then(t=>{tape=t;band()}).catch(()=>{}).then(()=>{fetching=false});return}
  const b=ac.createBufferSource();tune=ac.createGain();tune.gain.value=0;b.buffer=tape;b.loop=true;b.loopStart=TURN;b.loopEnd=TURN+Math.round(ROUND*tape.sampleRate)/tape.sampleRate;b.connect(tune).connect(ac.destination);b.start(0,TURN);tune.gain.setTargetAtTime(HUM,ac.currentTime,.600)}
function hush(on){music=!on;try{localStorage.setItem('bermuda-music',music?'1':'0')}catch(e){}if(tune)tune.gain.setTargetAtTime(music?HUM:0,ac.currentTime,.080);else band()}
function wake(){try{if(!ac){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;rig(new C())}if(ac.state!=='running')ac.resume().catch(()=>{});awake=true;
  if(!sea){sea=ac.createGain();sea.gain.value=0;sea.connect(out);airs()}band()}catch(e){}}
/* phones cut a page's sound when it is left, and sometimes never truly give it back: it stays "interrupted", or says it is running while its clock stands still. So it is checked on every return, and if it is dead it is thrown away and a new one is made at the next touch */
let dead=false,afresh=()=>{};const nap=ms=>new Promise(r=>setTimeout(r,ms));
async function listen(){if(!ac||!awake||document.hidden)return;const was=ac;try{if(was.state!=='running')was.resume().catch(()=>{})}catch(e){}await nap(350);if(ac!==was||document.hidden)return;const t=was.currentTime;await nap(250);if(ac===was&&!document.hidden)dead=was.state!=='running'||was.currentTime===t}
function touched(){if(dead&&ac){dead=false;const old=ac;ac=null;sea=null;sheets=null;tune=null;nextBoom=0;try{old.close().catch(()=>{})}catch(e){}wake();afresh()}else wake();if(ac&&ac.state!=='running')setTimeout(listen,60)}
for(const k of ['pointerup','touchend','click','keydown'])document.addEventListener(k,touched,true);
document.addEventListener('visibilitychange',()=>{if(!ac||!awake)return;if(document.hidden)try{ac.suspend().catch(()=>{})}catch(e){}else listen()});for(const k of ['pageshow','focus'])addEventListener(k,()=>listen());
const lap=on=>{if(sea)sea.gain.setTargetAtTime(on?1:0,ac.currentTime,.800)};
const dials=()=>{$('#snd').textContent=sound?'Sound on':'Sound off';$('#mus').textContent=music?'Music on':'Music off'};
function mute(on){sound=!on;try{localStorage.setItem('bermuda-sound',sound?'1':'0')}catch(e){}if(out)out.gain.setTargetAtTime(sound?LOUD:0,ac.currentTime,.030)}

/* ---------- flat bits of interface ---------- */

/* a pot of the player's own paint: tap it to choose another */
const POT=['..kkkkkkkkkk..','.kccccccccccк.'.replace('к','k'),'kccwcccccccccк'.replace('к','k'),'kkcccccccccckk','kpkkkkkkkkkkpk','kpppcckppcpppk'.replace('ckp','cpp'),'kpppccpppcpppk','kqppcpppppppqk','kqpppppppppqqk','.kqqqqqqqqqqk.','..kkkkkkkkkk..'];
function pot(p){const c=sheet(46,27),g=c.getContext('2d'),tone={k:INK,c:TINT[p],w:'#ffffff',p:'#e6ded0',q:'#b3a792'};lie(g,torn(44,24,61+p*5,{dark:.060}),0,0);POT.forEach((l,y)=>[...l].forEach((q,x)=>{if(q!=='.'){g.fillStyle=tone[q];g.fillRect(11+x,6+y,1,1)}}));g.fillStyle=INK;for(const [x,y,w] of [[29,11,5],[30,12,3],[31,13,1]])g.fillRect(x,y,w,1);return fit(c)}
function seats(){roomily(berths)}
function berths(){const row=$('#who');row.replaceChildren(...G.seats.map((k,p)=>{const off=k==='off'||k==='open',c=fine(68,68),g=c.getContext('2d'),b=document.createElement('button'),box=document.createElement('div'),t=type(LABEL[k],15,off?INK:onPaint(p));lie(g,torn(66,64,41+p*7,off?{dark:.200}:{tint:TINT[p],band:23}),0,0);g.globalAlpha=off?.700:1;g.drawImage(t,Math.round((66-t.width)/2),Math.round(12.500-t.height/2));g.globalAlpha=off?.300:1;const pic=portrait&&portrait(off?'#a5834f':TINT[p],p);if(pic)g.drawImage(pic,Math.round((66-pic.width)/2),21);b.className='seat';b.id='who'+p;b.dataset.seat=p;b.setAttribute('aria-label',NAMES[p]+': '+LABEL[k]);b.append(fit(c));box.className='berth';box.append(b);
    const d=document.createElement('button');d.className='tin';d.dataset.tin=p;d.setAttribute('aria-label','Change colour, now '+NAMES[p]);d.append(pot(p));if(off||net&&p!==net.you&&!(net.boss()&&k==='cpu'))d.style.visibility='hidden';box.append(d);return box}));
  /* the row of small things: every one on the same square of paper */
  const token=(b,seed,draw)=>{const c=fine(44,43),g=c.getContext('2d');lie(g,strip(42,40,'plain',seed),0,0);draw(g);b.replaceChildren(fit(c))};
  token($('#how'),57,g=>{g.save();g.translate(21,20);blocks(g,QUERY,1.120);g.restore()});if(diePic)token($('#bones'),64,g=>g.drawImage(diePic(28),7,6));
  const on=!net&&!!going(),low=innerHeight<600&&roomy()===1,H=innerHeight<340?30:low?35:46,wide=168,plate=(b,say,ready,kind,h=H,seed=8)=>{const lit=kind==='red'||kind==='blue',t=type(say,h<46?say.length>9?14:17:say.length>9?19:22,lit?PALE:ready?INK:'#8b683c'),c=fine(wide+2,h+3),g=c.getContext('2d');b.setAttribute('aria-label',say);lie(g,strip(wide,h,ready||lit?kind:'worn',seed),0,0);g.drawImage(t,Math.round((wide-t.width)/2),Math.round((h-t.height)/2)-1);b.replaceChildren(fit(c));b.disabled=!ready;b.style.opacity=ready||!lit?1:.6};
  plate($('#play'),net?net.label():'New Game',net?net.ready():seated().length>1,on?'plain':'red');$('#cont').hidden=!!net;if(!net)plate($('#cont'),'Continue',on,on?'red':'plain',H,15);$('#set').classList.toggle('kept',on);
  if(!$('#mates').hidden)plate($('#mates'),net?'Leave':'Play with friends',true,net?'plain':'blue',low?H:36,19)}
/* the name in poster type, its last A cut as the black triangle */
function drawTitle(){const u=grain(),wide=innerWidth>=innerHeight&&innerWidth>=560,W=Math.min(net&&innerHeight<660?200:300,Math.floor((wide?innerWidth*.440:innerWidth-14)/u)),
  bounds=c=>{const d=c.getContext('2d').getImageData(0,0,c.width*FINE,c.height*FINE).data,w=c.width*FINE,h=c.height*FINE;let a=w,b=0,t=h,e=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(d[(y*w+x)*4+3]){a=Math.min(a,x);b=Math.max(b,x);t=Math.min(t,y);e=Math.max(e,y)}return{x:a/FINE,y:t/FINE,w:(b-a+1)/FINE,h:(e-t+1)/FINE}},per=bounds(type('BERMUD',40,INK)),cap40=bounds(type('E',40,INK));
  const z=Math.max(12,Math.floor(40*(W-38)/(per.w+cap40.h*1.180+3))),t=type('BERMUD',z,INK),m=bounds(t),e=bounds(type('E',z,INK)),cap=e.h,tw=Math.round(cap*1.180),H=Math.ceil(m.h)+36,c=$('#logo');resize(c,W+2,H+3);fit(c);const g=c.getContext('2d'),x=Math.round((W-m.w-tw-3)/2),y=18;lie(g,chartSheet(W,H,12),0,0);g.drawImage(t,x-m.x,y-m.y);
  const tx=x+m.w+3+tw/2,ty=y+e.y-m.y;const F=FINE,dot=v=>Math.round(v*F)/F;for(let j=0;j<=cap;j+=1/F){const h=dot(j/cap*tw/2);g.fillStyle='#0b0d14';g.fillRect(dot(tx-h),dot(ty+j),h*2+1/F,1/F)}for(const [q,col] of [[.210,'#4a1518'],[.150,'#a82a22'],[.090,'#ff6a52'],[.040,'#ffe9c0']]){const k=Math.max(1,dot(cap*q));g.fillStyle=col;for(let j=-k;j<=k;j+=1/F){const h=dot(Math.sqrt(Math.max(0,k*k-j*j)));g.fillRect(dot(tx)-h,dot(ty+cap*.620+j),h*2+1/F,1/F)}}return c.height*u}
function drawCover(){const room=!!net&&net.phase==='lobby';$('#cover').classList.toggle('shared',!!net);$('#room').hidden=!net;$('#who').hidden=!!net&&!room;roomily(()=>{drawTitle();if(net)drawRoom()});seats()}
/* the waiting room: the code on a big scrap, and a button that sends it */
function drawRoom(){const u=grain(),wide=innerWidth>=innerHeight&&innerWidth>=560,W=Math.min(262,Math.floor((wide?innerWidth*(innerWidth<760?.380:.440):innerWidth-40)/u)),[top,foot]=net.words(),open=net.phase==='lobby',c=$('#room canvas'),a=type(top,17,INK),b=open?(q=>{let z=27,t=type(q,z,INK);while(t.width>W-42&&z>13)t=type(q,--z,INK);return t})(W<240?INVITE.slice(0,4)+'  '+INVITE.slice(4):INVITE.slice(0,4).split('').join(' ')+'    '+INVITE.slice(4).split('').join(' ')):null,d=foot?type(foot,14,'#7a4a24'):null,tight=innerHeight<660&&!wide,H=open?tight?98:116:84;resize(c,W+2,H+3);fit(c);const g=c.getContext('2d'),mid=(q,y)=>q&&g.drawImage(q,Math.round((W-q.width)/2),Math.round(y-q.height/2));lie(g,chartSheet(W,H,27),0,0);mid(a,open?tight?22:25:foot?31:42);mid(b,tight?47:56);mid(d,open?tight?74:89:55);$('#room .say').textContent=top+(open?'. Code '+INVITE.split('').join(' '):'')+(foot?'. '+foot:'');
  const s=$('#share');s.hidden=!open;const t=type(net.sent||'Send invite',17,PALE),w=t.width+34,k=fine(w+2,37);lie(k.getContext('2d'),strip(w,34,'blue',23),0,0);k.getContext('2d').drawImage(t,17,Math.round((34-t.height)/2)-1);s.replaceChildren(fit(k))}
/* who is who: "You" when one person plays, colours when several do, and every computer player is a bot */
const solo=()=>G.seats.filter(k=>k==='you').length===1,isBot=p=>G.seats[p]==='cpu',who=p=>isBot(p)?NAMES[p]+' bot':G.seats[p]==='pal'?NAMES[p]:solo()?'You':NAMES[p],whose=p=>G.seats[p]==='you'&&solo()?'Your turn':who(p)+'’s turn';
let sky=false,turnTo=()=>{};
/* little pictures of the goods, 14 pixels square */
const ART={w:'#ffffff',s:'#c3d2dc',k:'#11253a',b:'#3f86ad',l:'#9fd0e4',y:'#ffd238',Y:'#ffe97a',t:'#ecd4a2',d:'#c39a5c',n:'#45240f',c:'#fff3cf',g:'#7a5a1e',f:'#a5834f'},ICON={
oil:['...kkkkkkkk...','..kllllllllk..','..kkkkkkkkkk..','..kblbbbbbbk..','..kblbbkbbbk..','..kyyykkkyyk..','..kblbkkkbbk..','..kblkkkkkbk..','..kblkkkkkbk..','..kyyykkkyyk..','..kblbbbbbbk..','..kblbbbbbbk..','..kbbbbbbbbk..','...kkkkkkkk...'],
coffee:['....kk..kk....','....ktkktk....','.....kddk.....','....kttttk....','...kttttttk...','..kttttttttk..','.kttknnnkttdk.','.ktknnnncnktk.','kttknnncnnkttk','kttknncnnnkttk','.ktkncnnnnktk.','.kttknnnkttdk.','..kttttttddk..','...kkkkkkkk...'],
sugar:['.....kkkk.....','....kwwwwk....','.....kwwk.....','....kbbbbk....','...kwwwwwwk...','..kwwwwwwwwk..','.kwwwbbbbwwsk.','.kwwbwwwwwwsk.','kwwwwbbbwwwssk','kwwwwwwwbwwssk','.kwwbbbbwwssk.','.kwwwwwwwsssk.','..kkwwwssskk..','....kkkkkk....'],
banana:['..........kk..','.........kggk.','.........kyyk.','........kyyyyk','........kyykyk','.......kYyykyk','......kYyyykyk','kk...kYyyykyyk','kgkkkYyyykyyk.','kyyyyyyykyyyk.','.kyyyyykyyyk..','..kkkkkyyykk..','...kyyyykk....','....kkkk......'],
hull:['..............','..............','......f.......','......fff.....','......fffff...','......fff.....','......f.......','.ffffffffffff.','..ffffffffff..','...ffffffff...','..............','..............','..............','..............']};

/* ---------- torn paper, painted a pixel at a time ---------- */
/* the menus are drawn half as large again where there is room for it: roomily() does whatever it is given at that size */
let ROOMY=1;const roomy=()=>innerWidth>=800&&innerHeight>=600?1.500:1,grain=()=>{const d=window.devicePixelRatio||1;return Math.max(1,Math.round(1.333*d*ROOMY))/d},sheet=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
/* lettering is cut on a finer grid than the paper it lies on. A fine canvas is measured in the paper's own pixels, but holds FINE dots to each */
const dots=()=>(p=>p%2?p:Math.max(2,p/2))(Math.round(grain()*(window.devicePixelRatio||1)));let FINE=dots();const roomily=f=>{const k=ROOMY,n=FINE;ROOMY=roomy();FINE=dots();try{return f()}finally{ROOMY=k;FINE=n}},resize=(c,w,h,k=FINE)=>{delete c.width;delete c.height;c.width=Math.round(w*k);c.height=Math.round(h*k);const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.setTransform(k,0,0,k,0,0);for(const [n,v] of [['width',w],['height',h]])Object.defineProperty(c,n,{value:v,configurable:true,writable:true});c.fine=k;if(!g.plain){g.plain=g.drawImage;g.drawImage=(q,x,y,...a)=>q.fine&&!a.length?g.plain(q,x,y,q.width,q.height):g.plain(q,x,y,...a)}return c},fine=(w,h)=>resize(document.createElement('canvas'),w,h);
const MESH=[[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]],rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),blend=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const AGED=['#5c3a1a','#8f6531','#b98f4f','#d6b474','#e8cf9b','#f7e9c6'].map(rgb),INK='#24150c',PALE='#fff3d2',paint6=h=>{const c=rgb(h),k=rgb('#1c120a'),p=rgb('#fff3d2');return[blend(c,k,.640),blend(c,k,.400),blend(c,k,.180),c,blend(c,p,.200),blend(c,p,.420)]};
const SCRAPS=new Map(),INKS=new Map();
/* a scrap: ragged fibrous edge, foxing, a fold, an old cup ring; band paints the top of it, all paints the whole */
function torn(w,h,seed,{tint='',band=0,all=0,dark=0}={}){const key=[w,h,seed,tint,band,all,dark].join();if(SCRAPS.has(key))return SCRAPS.get(key);const c=sheet(w,h),g=c.getContext('2d'),im=g.createImageData(w,h),d=im.data;let a=seed*7919+13;
  const R=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  const wave=(n,s)=>{const v=Array.from({length:Math.ceil(n/s)+3},R);return x=>{const i=Math.floor(x/s),f=x/s-i;return v[i]+(v[i+1]-v[i])*f*f*(3-2*f)}},rag=n=>{const p=wave(n,10),q=wave(n,3.400),z=wave(n,1.300);return x=>1+2.100*p(x)+1.500*q(x)+.900*z(x)};
  const T=rag(w),B=rag(w),L=rag(h),E=rag(h),gw=Math.ceil(w/10)+3,gh=Math.ceil(h/10)+3,grid=Array.from({length:gw*gh},R),blot=(x,y)=>{const i=Math.floor(x/10),j=Math.floor(y/10),u=x/10-i,v=y/10-j,s=u*u*(3-2*u),t=v*v*(3-2*v),k=j*gw+i;return(grid[k]*(1-s)+grid[k+1]*s)*(1-t)+(grid[k+gw]*(1-s)+grid[k+gw+1]*s)*t};
  const cx=w*(.150+.700*R()),cy=h*(.200+.600*R()),cr=8+R()*8,fold=Math.round(w*(.300+.400*R())),brush=wave(w,4),P=tint?paint6(tint):null,deep=(x,y)=>Math.min(x-L(y),w-1-x-E(y),y-T(x),h-1-y-B(x));
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const e=deep(x,y),n=R();if(e<0)continue;const m=blot(x,y),wet=P&&e>1.700&&(all||y<band+2.500*brush(x));let v=(wet?.640:.800)+(m-.5)*(wet?.620:.460)+(n-.5)*.150-.340*Math.exp(-e/2.300)-dark;if(n<.006)v-=.380;if(Math.abs(Math.hypot(x-cx,y-cy)-cr)<.800&&m>.340)v-=.120;if(x===fold)v-=.170;if(x===fold+1)v+=.090;if(e<1.300)v=1.050-dark-(n<.250?.300:0);
    const q=(wet?P:AGED)[clamp(Math.floor(v*5+(MESH[y&3][x&3]-7.500)/16*.900+.5),0,5)],i=(y*w+x)*4;d[i]=q[0];d[i+1]=q[1];d[i+2]=q[2];d[i+3]=255}
  const solid=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&d[(y*w+x)*4+3]===255&&d[(y*w+x)*4]!==43;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4;if(!d[i+3]&&(solid(x-1,y)||solid(x+1,y)||solid(x,y-1)||solid(x,y+1))){d[i]=43;d[i+1]=26;d[i+2]=12;d[i+3]=255}}
  g.putImageData(im,0,0);SCRAPS.set(key,c);return c}
/* old display type, squared off to the same pixels */
const HAND='"Fell",Georgia,serif';
/* its numerals are old ones of every height, some no taller than an a. In the small pixel lettering each is drawn to the height of a capital, on one line, so that a price can be read at a glance */
const FIG=[[.031,0,.438,.484],[.063,0,.313,.5],[.016,-.016,.344,.484],[-.047,-.203,.344,.484],[-.031,-.25,.438,.453],[-.031,-.188,.406,.469],[.047,0,.547,.625],[.016,-.109,.438,.453],[.031,-.016,.453,.688],[-.031,-.219,.422,.453]].map(([a,b,c,d])=>{const k=.690/(d-b),h=1+(k-1)*.450;return{k,h,x:-a*h,y:.015-b*k,w:(c-a)*h}}),LINE=.756,/* small lettering gets a finer pen, so that its loops stay open */PEN=z=>z<32?.050+z*.006:.150+z*.014;
function type(t,size,color,k=FINE){const key=[t,size,color,k].join('|');if(INKS.has(key))return INKS.get(key);const z=Math.round(size*1.420),font=z+'px '+HAND,m=sheet(1,1).getContext('2d'),base=Math.round(z*1.040),gap=z*.070;m.font=font;
  const parts=String(t).match(/[0-9]|[^0-9]+/g)||[''],fig=q=>q>='0'&&q<='9'&&q.length===1,wide=q=>fig(q)?FIG[q].w*z+gap:m.measureText(q).width,head=parts[0],tail=parts[parts.length-1],left=(fig(head)?0:Math.ceil(Math.max(0,m.measureText(head).actualBoundingBoxLeft)))+2,run=parts.slice(0,-1).reduce((a,q)=>a+wide(q),0);
  /* the capitals sit exactly in the middle of the slip's height, with room for the tails above and below */
  const c=resize(document.createElement('canvas'),left+Math.ceil(run+(fig(tail)?wide(tail)-gap:Math.max(0,m.measureText(tail).actualBoundingBoxRight)))+3,Math.ceil(z*1.378),k),g=c.getContext('2d');g.font=font;g.fillStyle=g.strokeStyle=color;g.lineWidth=PEN(z);let x=left;
  for(const q of parts){g.save();if(fig(q)){const f=FIG[q];g.translate(x+f.x*z,base-f.y*z);g.scale(f.h,f.k);g.lineWidth=PEN(z)*.700}else g.translate(x,base);g.fillText(q,0,0);g.strokeText(q,0,0);g.restore();x+=wide(q)}
  const im=g.getImageData(0,0,Math.round(c.width*k),Math.round(c.height*k)),d=im.data,q=rgb(color);for(let i=0;i<d.length;i+=4){const on=d[i+3]>104;d[i]=q[0];d[i+1]=q[1];d[i+2]=q[2];d[i+3]=on?255:0}g.putImageData(im,0,0);INKS.set(key,c);return c}
/* lay a scrap down with a checkered shadow under it */
function lie(g,c,x,y){const s=sheet(c.width,c.height),k=s.getContext('2d');k.drawImage(c,0,0);k.globalCompositeOperation='source-in';k.fillStyle='#07131f';k.fillRect(0,0,s.width,s.height);k.globalCompositeOperation='destination-out';for(let j=0;j<s.height;j++)for(let i=(j+x+y)&1;i<s.width;i+=2)k.fillRect(i,j,1,1);g.drawImage(s,x+2,y+3);g.drawImage(c,x,y)}
function eddy(g,x,y,r,u=1){for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){const d=Math.hypot(i,j)/r;if(d>1.060)continue;const w=Math.sin(2*Math.atan2(j,i)+5.200*Math.log(d+.280));if(d>.720&&w<-.150)continue;g.fillStyle=d<.170?'#eaf4ff':w>.620?'#8fc4ff':w>.050?'#2f6fdc':w>-.500?'#143782':'#05060c';g.fillRect(x+i*u-u/2,y+j*u-u/2,u*1.030,u*1.030)}}
/* little pixel pictures for the other marked steps: a question mark, and a cloud with rain and lightning */
const DOLLAR=['...k...','.kkkkk.','kk.k.kk','kk.k...','.kkkkk.','...k.kk','kk.k.kk','.kkkkk.','...k...'],HAMMER=['.kkkkk...','kkkkkkkk.','kkkkkkkkk','.kkkkk.k.','...kk....','...kk....','...kk....','...kk....','...kk....'];
const QUERY=['....kkkkkkk.','..kkkkkkkkkk','.kkkkk.kkkkk','.kkkk...kkkk','..kk...kkkk.','......kkkk..','.....kkkkk..','....kkkk....','...kkkk.....','...kkk......','...kkk......','...kkk......','...kkk......','....kkk.....','............','............','.....kkk....','....kkkk....','...kkkkk....','...kkk......'],SQUALL=['.....wwww.....','..wwwwwwwww...','.wwwwwwwwwwww.','wwwwwwwwwwwwww','gggggggggggggg','.ggggyyyyggg..','.b..yyyy..b..b','b..yyyyyy.b.b.','b....yyy.b..b.','.b..yyy..b.b..','...yyy..b.....','...yy.........','...y..........'],TONE={v:'#ffffff',k:'#24150c',w:'#f2ecff',g:'#a99fd0',b:'#7fc0ff',y:'#ffd238'};
function blocks(g,rows,u){rows.forEach((l,y)=>[...l].forEach((q,x)=>{if(q!=='.'){g.fillStyle=TONE[q];g.fillRect((x-l.length/2)*u,(y-rows.length/2)*u,u*1.040,u*1.040)}}))}
/* a tiny ship side on, long and low if it is a tanker; a faint one is lost in the storm */
const LONGS={'':12,t:17,f:15};function little(g,x,y,col,k){const w=LONGS[k],q=k==='f'?[[0,6,w,1,col],[2,7,w-5,1,col],[10,5,5,1,col],[3,4,4,2,PALE],[1,2,2,3,col]]:[[0,5,w,1,col],[1,6,w-2,1,col],[2,7,w-4,1,col],[2,2,4,3,PALE],[3,0,2,2,col]];if(k==='t')q.push([8,3,3,2,PALE],[12,3,3,2,PALE]);g.fillStyle=INK;for(const [a,b,c,d] of q)g.fillRect(x+a-1,y+b-1,c+2,d+2);for(const [a,b,c,d,f] of q){g.fillStyle=f;g.fillRect(x+a,y+b,c,d)}return w}
function goods(g,k,x,y){ICON[k].forEach((row,j)=>[...row].forEach((q,i)=>{if(q!=='.'){g.fillStyle=ART[q];g.fillRect(x+i,y+j,1,1)}}))}
const fit=c=>{c.style.width=c.width*grain()+'px';c.style.height=c.height*grain()+'px';return c},onPaint=p=>[1,2,6,7].includes(HUE[p])?INK:PALE;
/* the strip: a scrap for each player in playing order, then the cloud. Money, and the ships of each fleet */
let stale=false;const chips=()=>{stale=true};
function drawStrip(){stale=false;const c=$('#top canvas'),u=grain(),s=seated(),n=s.length,f=Math.max(0,s.indexOf(G.first)),list=[...s.slice(f),...s.slice(0,f)],on=phase==='over'?G.over:G.turn,cw=34,qw=29,each=Math.min(92,Math.floor(((innerWidth-6)/u+3*(n+1)-cw-qw)/n)),W=n*each+cw+qw-3*(n+1);
  resize(c,W,68);fit(c);$('#top').style.width=W*u+'px';const g=c.getContext('2d'),mid=(q,x,w,y)=>g.drawImage(q,x+Math.round((w-q.width)/2),Math.round(y-q.height/2));
  const one=(p,i)=>{const act=p===on&&!sky,x=i*(each-3),y=act?6:0;lie(g,torn(each,58,31+p*7,{tint:TINT[p],band:18,dark:act?0:.130}),x,y);mid(type(isBot(p)?'Bot':G.seats[p]==='pal'?net&&!net.here[p]?'Away':NAMES[p]:solo()?'You':NAMES[p],14,onPaint(p)),x,each,y+11);mid(type('$'+G.cash[p],18,INK),x,each,y+31);const boats=fleet(p),long=boats.reduce((t,b)=>t+LONGS[kit(b)],0),step=Math.min(6,Math.floor((each-10-long)/2));let bx=x+Math.round((each-long-step*2)/2);for(const b of boats){g.globalAlpha=b.gone?.220:1;bx+=little(g,bx,y+44,TINT[p],kit(b))+step}g.globalAlpha=1};
  list.forEach((p,i)=>{if(p!==on||sky)one(p,i)});const x=n*(each-3),y=sky?6:1;lie(g,torn(cw,45,91,sky?{tint:'#2253b8',all:1}:{dark:.130}),x,y);g.fillStyle=INK;for(let j=-12;j<=12;j++){const h=Math.round(Math.sqrt(156-j*j));g.fillRect(x+16-h,y+21+j,h*2+1,1)}if(STORMS)eddy(g,x+16.500,y+21.500,11);else{g.fillStyle='#ffd238';for(let j=-6;j<=6;j++){const h=Math.round(Math.sqrt(42-j*j));g.fillRect(x+16-h,y+21+j,h*2+1,1)}for(let a=0;a<8;a++)for(const d of [9,10])g.fillRect(Math.round(x+16+d*Math.cos(a*PI/4)),Math.round(y+21+d*Math.sin(a*PI/4)),1,1)}
  lie(g,torn(qw,42,57,{dark:.080}),x+cw-3,1);blocks(((g.save(),g.translate(x+cw-3+qw/2,22)),g),QUERY,1);g.restore();list.forEach((p,i)=>{if(p===on&&!sky)one(p,i)});
  $('#top .say').textContent=list.map(p=>`${who(p)}: ${G.cash[p]} dollars, ${afloat(p).length} boats on the map, carrying ${afloat(p).map(listed).join(', ')||'nothing'}${fleet(p).filter(b=>b.gone).map(()=>', one ship lost').join('')}`).join('. ')}
/* routine turns are only spoken to screen readers; the paper slip comes out for rare events */
function tell(big,hint){const t=$('#turn'),v=document.createElement('span');v.className='say';v.textContent=big+(hint?'. '+hint:'');t.hidden=!big;t.replaceChildren(v);told=['']}
let told=[''];function shout(big,hint,p){$('#turn').classList.remove('up');told=[big,hint,p];const t=$('#turn'),me=p!==undefined;t.hidden=!big;if(!big)return;const ink=me?onPaint(p):INK,a=type(big,me?19:15,ink),b=hint?type(hint,14,ink):null,dab=!me&&big.startsWith(NAMES[G.turn])?12:0,w=a.width+(b?b.width+4:0)+dab+(me?26:22),h=me?36:29,c=fine(w+2,h+3),g=c.getContext('2d');lie(g,torn(w,h,big.length*3+(me?5:9),me?{tint:TINT[p],all:1}:{}),0,0);
  const y=Math.round((h-a.height)/2)-(me?0:1);if(dab){g.fillStyle=INK;g.fillRect(9,Math.round(h/2)-5,10,9);g.fillStyle=TINT[G.turn];g.fillRect(10,Math.round(h/2)-4,8,7)}g.drawImage(a,(me?13:11)+dab,y);if(b)g.drawImage(b,(me?17:15)+dab+a.width,y+Math.round(a.height*LINE-b.height*LINE));
  const v=document.createElement('span');v.className='say';v.textContent=big+(hint?'. '+hint:'');t.replaceChildren(fit(c),v);t.style.animation='none';t.offsetWidth;t.style.animation=''}
/* ---------- the chart-maker's hand: one style for the title, the menus, the guide and the great map ---------- */
const SAND=rgb('#e9cf8e'),DUNE=rgb('#f3dfa6'),SCRUB=rgb('#b9b663'),WOOD=rgb('#7f9a4a'),LEAF=rgb('#9db45c'),LAP=rgb('#3f5f66'),GLOW=[255,244,214],SEAS=rgb('#7fa79a'),BURN=rgb('#4a2a12'),FOLD=rgb('#7a5228'),COAST=rgb(INK),RUST='#b3261a',grit=(x,y)=>{const f=Math.sin(x*12.989+y*78.233)*43758.545;return f-Math.floor(f)};
/* lays a little of a colour over one pixel. On paper it keeps to the paper; bare, it paints on nothing at all */
const tinter=(d,W,H,bare)=>(x,y,k,a)=>{if(x<0||y<0||x>=W||y>=H)return;const i=(y*W+x)*4;if(bare){if(d[i+3]<a*255){d[i]=k[0];d[i+1]=k[1];d[i+2]=k[2];d[i+3]=a*255}return}if(d[i+3]<255)return;d[i]+=(k[0]-d[i])*a;d[i+1]+=(k[1]-d[i+1])*a;d[i+2]+=(k[2]-d[i+2])*a};
/* parchment: a thin wash of sea, scorched towards the edges, creased where it has been folded */
function parch(tint,W,H,across,down,{sea=1,burn=16}={}){for(let y=0;y<H;y++)for(let x=0;x<W;x++){const m=(MESH[y&3][x&3]+.500)/16,e=Math.min(x,y,W-1-x,H-1-y),blot=.5+.25*Math.sin(x*.031+1.300*Math.sin(y*.023))+.25*Math.sin(y*.037+x*.011);if(e>9)tint(x,y,SEAS,(blot*.420>m*.420?.340:.160)*sea);const b=Math.max(0,1-e/(burn+burn*.440*Math.sin(x*.070)+burn*.440*Math.sin(y*.090)));if(b>m*.900)tint(x,y,BURN,.380);
  for(const f of across){if(x===Math.round(f))tint(x,y,FOLD,.420);if(x===Math.round(f)+1)tint(x,y,GLOW,.300)}for(const f of down){if(y===Math.round(f))tint(x,y,FOLD,.420);if(y===Math.round(f)+1)tint(x,y,GLOW,.300)}}}
/* an island: rings of ink where the sea laps, a line of coast, sand, and a green heart */
function isle(tint,X,Y,n,R,on=true){const S=R+9,edge=a=>1+.130*Math.sin(a*3+n*2)+.090*Math.sin(a*5+n*4.300)+.050*Math.sin(a*9+n);for(let j=-S;j<=S;j++)for(let i=-S-6;i<=S+6;i++){const a=Math.atan2(j,i),q=Math.hypot(i*.860,j*1.080)/edge(a),m=(MESH[j&3][i&3]+.500)/16;if(q<R-.500){const k=q>R-1.900?COAST:q>R*.800?(m>.6?SAND:DUNE):q>R*.700?(m>.5?SCRUB:SAND):m<.22+.4*grit(i>>1,j>>1)?WOOD:LEAF;tint(X+i,Y+j,k,q>R-1.900?1:on?.920:.380)}else if(q<R+7)for(const [w,p] of [[2.800,.5],[5.600,.32]])if(Math.abs(q-R-w)<.550&&grit(Math.round(a*9),n+w)<p+.25)tint(X+i,Y+j,LAP,.620)}}
/* the measured border round a chart: two ruled lines, and between them dark and light by turns */
function border(g,w,h,at=6){const px=(x,y,k,a=1,b=1)=>{g.fillStyle=k;g.fillRect(x,y,a,b)},line=q=>{px(q,q,'#5c3a1a',w-2*q,1);px(q,h-1-q,'#5c3a1a',w-2*q,1);px(q,q,'#5c3a1a',1,h-2*q);px(w-1-q,q,'#5c3a1a',1,h-2*q)};
  const run=(len,f)=>{const n=Math.max(3,Math.round(len/13)|1);for(let i=0;i<n;i++){const a=Math.round(i*len/n),b=Math.round((i+1)*len/n);f(a,b-a,i%2?'#f3dfa6':'#6b4320')}};
  run(w-2*at-2,(a,l,k)=>{px(at+1+a,at+1,k,l,2);px(at+1+a,h-at-3,k,l,2)});run(h-2*at-2,(a,l,k)=>{px(at+1,at+1+a,k,2,l);px(w-at-3,at+1+a,k,2,l)});line(at);line(at+3);
  for(const x of [at-1,w-at-5])for(const y of [at-1,h-at-5]){px(x,y,INK,6,6);px(x+1,y+1,'#f3dfa6',4,4);px(x+2,y+2,RUST,2,2)}}
/* a whole sheet of chart, for the title and the dialogs */
const SHEETS=new Map(),cached=(key,make)=>{if(!SHEETS.has(key)){if(SHEETS.size>40)SHEETS.clear();SHEETS.set(key,make())}return SHEETS.get(key)};
function chartSheet(w,h,seed){return cached(['sheet',w,h,seed].join(),()=>{const c=sheet(w,h),g=c.getContext('2d');g.drawImage(torn(w,h,seed),0,0);const im=g.getImageData(0,0,w,h);parch(tinter(im.data,w,h),w,h,w>220?[w/3,w*2/3]:[w/2],h>110?[h/2]:[],{sea:.620,burn:9});g.putImageData(im,0,0);border(g,w,h);return c})}
/* a painted strip to press: red to go, blue for friends, bare paper for the rest, each with one fine line ruled inside its edge */
const STRIP={red:{tint:'#cf3a2a',all:1},blue:{tint:'#2253b8',all:1},plain:{dark:.040},worn:{dark:.200}};
function strip(w,h,kind,seed=8){return cached(['strip',w,h,kind,seed].join(),()=>{const c=sheet(w,h),g=c.getContext('2d'),q=h<30?4:5;g.drawImage(torn(w,h,seed,STRIP[kind]),0,0);g.globalAlpha=kind==='worn'?.300:.620;g.fillStyle=kind==='red'||kind==='blue'?'#f3dfa6':'#6b4320';g.fillRect(q+2,q,w-2*q-4,1);g.fillRect(q+2,h-1-q,w-2*q-4,1);g.fillRect(q,q+2,1,h-2*q-4);g.fillRect(w-1-q,q+2,1,h-2*q-4);for(const x of [q+1,w-2-q])for(const y of [q+1,h-2-q])g.fillRect(x,y,1,1);return c})}
/* anything on the page marked data-paper is given paper cut to its own size, and cut again when that changes */
const dress=el=>roomily(()=>{const w=Math.round(el.offsetWidth/grain()),h=Math.round(el.offsetHeight/grain()),k=el.dataset.paper;if(w<16||h<16)return;el.style.backgroundImage=`url(${cached(['url',w,h,k].join(),()=>(k==='chart'?chartSheet(w,h,4):strip(w,h,k,w%7+9)).toDataURL())})`}),cutter=window.ResizeObserver&&new ResizeObserver(l=>l.forEach(e=>dress(e.target)));
if(cutter)document.querySelectorAll('[data-paper]').forEach(el=>cutter.observe(el));
/* a heading with a dotted trail under it, ending at a red cross as on the great map */
function titled(h,text,size){const c=roomily(()=>{const most=Math.min(276,innerWidth-74)/grain();let t=type(text,size,INK);while(t.width>most&&size>12)t=type(text,--size,INK);const w=Math.max(t.width,110),c=fine(w,t.height+5),g=c.getContext('2d'),y=t.height,m=Math.round(w/2);g.drawImage(t,Math.round((w-t.width)/2),0);g.fillStyle='#17100b';for(let x=10;x<=46;x+=6)for(const q of [m-x,m+x-2])g.fillRect(q,y,2,2);g.fillStyle=RUST;for(let i=-3;i<=3;i++){g.fillRect(m+i-1,y+i+1,2,1);g.fillRect(m-i-1,y+i+1,2,1)}return fit(c)});h.setAttribute('aria-label',text);h.replaceChildren(c)}
document.documentElement.style.setProperty('--scrap',`url(${torn(168,206,4).toDataURL()})`);


if(!window.THREE){$('#load').textContent='The 3D parts could not load. Check your connection and reload.';$('#cover').hidden=true}
else main();

function main(){
const T3=THREE,V=(x,y,z)=>new T3.Vector3(x,y,z);
const EDGE={t:0,r:0,b:0,l:0,up:0,down:0};function measure(){const c=getComputedStyle($('#gauge')),v=k=>parseFloat(c[k])||0,own=navigator.standalone||matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches,phone=matchMedia('(pointer:coarse)').matches;EDGE.t=v('paddingTop');EDGE.r=v('paddingRight');EDGE.b=v('paddingBottom');EDGE.l=v('paddingLeft');EDGE.up=phone&&!own?64:0;EDGE.down=phone&&!own?Math.min(220,Math.max(0,v('height')-innerHeight)+72):0;return EDGE}measure();
/* where a place on the board is on the screen, in the page's own pixels */
const seen=v=>{const q=v.clone().project(cam);return{x:(q.x+1)/2*innerWidth,y:(1-q.y)/2*(innerHeight+EDGE.up+EDGE.down)-EDGE.up}};
/* the course is drawn for a short screen and pulled longer to fill a tall one. Steps are counted at one fixed length, so every screen has the same number */
const SIDE=innerWidth>innerHeight*1.050,LONG=INVITE?1.200:(()=>{const w=innerWidth||1,h=innerHeight||1,len=SIDE?w-10-EDGE.l-EDGE.r:h-104-EDGE.t-EDGE.b*.700,wide=SIDE?h-111-EDGE.t-EDGE.b*.700:w;return clamp((19.450*len/wide-1.350)/24.500,1.120,1.500)})(),TOP=-13.200*LONG,END=11.300*LONG;
PORTS.forEach(P=>{P.z0=P.z;P.z=(P.z0+P.oz*3.900)*LONG-P.oz*3.900});for(const q of [BAY,HILL,SLICK])if(q){q.z*=LONG;if(q.rz)q.rz*=LONG}
/* a lane as one smooth line: it leaves and arrives along the headings above and bends evenly through the points between */
const course0=q=>{const C={},norm=v=>{const l=Math.hypot(v[0],v[1])||1;return[v[0]/l,v[1]/l]};for(const k in CROSS)C[k]=[CROSS[k][0],CROSS[k][1]*q];PORTS.forEach((P,i)=>C['P'+i]=[P.x+P.ox*3.900,(P.z0+P.oz*3.900)*q]);
  return LANES.map(([a,b,mid,,bend={}])=>{const p=[C[a],...mid.map(m=>[m[0],m[1]*q]),C[b]],n=p.length,D=p.slice(1).map((v,i)=>Math.hypot(v[0]-p[i][0],v[1]-p[i][1])),
    T=p.map((v,i)=>norm(!i?bend.out||HEAD[a]:i===n-1?bend.in||HEAD[b]:[0,1].map(k=>(p[i+1][k]-v[k])/D[i]*D[i-1]+(v[k]-p[i-1][k])/D[i-1]*D[i]))),line=[];
    for(let i=0;i<n-1;i++)for(let j=0;j<(i===n-2?61:60);j++){const t=j/60,u=t*t,w=u*t,h=[2*w-3*u+1,(w-2*u+t)*D[i],3*u-2*w,(w-u)*D[i]];line.push([0,1].map(k=>h[0]*p[i][k]+h[1]*T[i][k]+h[2]*p[i+1][k]+h[3]*T[i+1][k]))}
    const sum=[0];for(let i=1;i<line.length;i++)sum.push(sum[i-1]+Math.hypot(line[i][0]-line[i-1][0],line[i][1]-line[i-1][1]));const long=sum[sum.length-1];
    return{line,long,at(f){const d=f*long;let i=1;while(i<sum.length-1&&sum[i]<d)i++;const A=line[i-1],B=line[i],t=(d-sum[i-1])/(sum[i]-sum[i-1]||1);return{x:A[0]+(B[0]-A[0])*t,z:A[1]+(B[1]-A[1])*t,r:-Math.atan2(B[1]-A[1],B[0]-A[0])}}}})},LANE=course0(LONG),COUNT=course0(1.200).map(c=>Math.max(1,Math.round(c.long/2)));
for(const k in CROSS)CROSS[k][1]*=LONG;
/* every step on every lane, evenly spaced, and which steps touch */
const toward=k=>-Math.atan2(HEAD[k][1],HEAD[k][0]),STEP=[],NEXT=[],ID={},PORTAT=new Map(),MARK=new Map(),node=(x,z,r,cross)=>{STEP.push({x,z,r,cross,bay:!!BAY&&((x-BAY.x)/BAY.rx)**2+((z-BAY.z)/BAY.rz)**2<1});NEXT.push([]);return STEP.length-1},link=(a,b)=>NEXT[a].push(b);
PORTS.forEach((P,i)=>{CROSS['P'+i]=[P.x+P.ox*3.900,P.z+P.oz*3.900];P.at=ID['P'+i]=node(...CROSS['P'+i],toward('P'+i),1);PORTAT.set(P.at,i)});
for(const k in CHART.cross)ID[k]=node(...CROSS[k],toward(k),1);
const WAYS={};LANES.forEach(([a,b,,marks={}],lane)=>{const c=LANE[lane],n=COUNT[lane],way=WAYS[a+' '+b]=[ID[a]];let last=ID[a];for(let k=1;k<n;k++){const p=c.at(k/n),q=node(p.x,p.z,p.r);if(marks[k])MARK.set(q,marks[k]);link(last,q);way.push(q);last=q}link(last,ID[b])});const SIGN=i=>MARK.get(i)!=='c'&&(MARK.has(i)&&MARK.get(i)!=='o');
const N=STEP.length;
const reach=at=>{const d=Array(N).fill(99),q=[at];d[at]=0;while(q.length){const a=q.shift();for(const x of NEXT[a])if(d[x]>d[a]+1){d[x]=d[a]+1;q.push(x)}}return d};
const DIST=PORTS.map(P=>reach(P.at));
/* the pirate ship's round: every open step in its own waters, in lane order, then a short hop of its own back to the start.
   The dock step is left out, so a ship tying up is safe */
const LOOP=(CHART.round?CHART.round.split(' ').flatMap((a,i,all)=>i?WAYS[all[i-1]+' '+a]:[]):STEP.map((_,i)=>i).filter(i=>STEP[i].bay&&!PORTAT.has(i))).map(i=>({i,x:STEP[i].x,z:STEP[i].z,r:STEP[i].r}));if(BAY){const a=LOOP[LOOP.length-1],b=LOOP[0],/* counted at one fixed length, like the steps */n=Math.round(Math.hypot(b.x-a.x,(b.z-a.z)*1.200/LONG)/2.200),r=-Math.atan2(b.z-a.z,b.x-a.x);for(let k=1;k<n;k++)LOOP.push({i:-1,x:a.x+(b.x-a.x)*k/n,z:a.z+(b.z-a.z)*k/n,r})}
const lairs=()=>G.pirate.map(k=>LOOP[k].i),meets=o=>!!o.b.hold.length&&lairs().some(q=>o.path.includes(q)),/* a ship that stops where the pirates go next, or where a rock is about to land */nabbed=o=>o.port==null&&G.pirate.some(k=>LOOP[(k+1)%LOOP.length].i===o.path[o.path.length-1]),scorched=o=>o.port==null&&G.aim.includes(o.path[o.path.length-1]),risky=o=>meets(o)||nabbed(o)||scorched(o)||spotlit(o)||hailed(o)||preyed(o);

/* ---------- renderer: a small picture scaled up in hard pixels ---------- */
const canvas=$('#sea');let gl;try{gl=new T3.WebGLRenderer({canvas,antialias:false,powerPreference:'low-power'})}catch(e){$('#load').textContent='This game needs WebGL, which this browser has switched off.';$('#cover').hidden=true;return}
gl.autoClear=false;gl.shadowMap.enabled=true;gl.shadowMap.autoUpdate=false;gl.shadowMap.type=T3.PCFShadowMap;gl.setClearColor(0xf5d687);
const scene=new T3.Scene(),above=new T3.Scene(),cam=new T3.PerspectiveCamera(17,1,1,160);
const target=new T3.WebGLRenderTarget(8,8,{minFilter:T3.NearestFilter,magFilter:T3.NearestFilter});
const post=new T3.Scene(),lens=new T3.OrthographicCamera(-1,1,1,-1,0,1),dusk={value:0},bolt={value:0},hour={value:0},SHINE=PORTS.length*2+15+Math.max(1,CREWS)+POLICE,/* for each police searchlight: the lamp, the water it falls on, and how strongly it burns */BEAMS=Math.max(1,POLICE),SPOTS=[...Array(BEAMS*2)].map(()=>V(0,0,0)),BURN=Array(BEAMS).fill(0),LAMPS=[...Array(SHINE)].map(()=>V(0,0,0)),ink=new T3.ShaderMaterial({uniforms:{t:{value:target.texture},night:dusk,flash:bolt,tm:hour,L:{value:LAMPS},B:{value:SPOTS},W:{value:BURN}},depthTest:false,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
  /* ordered dither onto few colours, with a little paper grain: an old painted screen */
  fragmentShader:`varying vec2 u;uniform sampler2D t;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}
  float b2(vec2 a){a=floor(a);return fract(a.x*.5+a.y*a.y*.75);}float b4(vec2 a){return b2(a*.5)*.25+b2(a);}
  uniform float night,flash,tm;uniform vec3 L[${SHINE}],B[${BEAMS*2}];uniform float W[${BEAMS}];
  /* one sheet of rain: slanted streaks in columns, each falling at its own pace */
  float rain(vec2 p,float w,float l,float v){p.x+=p.y*.24;float k=floor(p.x/w),r=h(vec2(k,w)),y=p.y/l+tm*v*(.85+.3*r)+r*37.,c=floor(y);return step(.52,h(vec2(k,c)))*step(fract(y),.30+.30*h(vec2(c,k)))*step(mod(floor(p.x),w),.5);}
  float mist(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  void main(){vec3 c=texture2D(t,u).rgb;vec2 p=gl_FragCoord.xy;float s=0.;
  if(night>.002){float a=0.;for(int i=0;i<${SHINE};i++){vec2 d=(p-L[i].xy)/max(L[i].z,.01);float q=max(0.,1.-dot(d,d));a+=q*q;}a=min(a,1.);
    float g=dot(c,vec3(.3,.59,.11));vec3 k=mix(vec3(g),c,.62)*vec3(.25,.34,.62)+vec3(.0,.012,.045);k+=smoothstep(.66,.92,g)*vec3(.17,.19,.22);k=mix(k,c*vec3(.80,.74,.72),.82*smoothstep(.20,.46,c.r-c.b));${NIGHT?'k*=vec3(.66,.68,.80);':''}k=mix(k,c*vec3(1.04,.88,.66),a*.80);
    ${POLICE?`/* the police searchlights. Each is a straight shaft as wide as the lamp where it starts, faint there and gathering as it goes, with no hard edge, and a bright pool on the water where it lands, drawn out along the beam. Mist drifts through it and it is full of grain */
    for(int j=0;j<${POLICE};j++){vec3 q=B[j*2],e=B[j*2+1];if(W[j]<.01)continue;vec2 v=e.xy-q.xy;float l=max(length(v),1.);v/=l;vec2 d=p-q.xy;float m=dot(d,v)/l,r=dot(d,vec2(-v.y,v.x)),x=r/mix(q.z,e.z,clamp(m,0.,1.4));
      float shaft=(1.-smoothstep(.30,1.05,abs(x)))*smoothstep(-.06,.32,m)*(1.-smoothstep(.92,1.42,m))*.74,a2=length(vec2((m-1.)*l/1.30,r))/e.z,pool=(1.-smoothstep(.15,1.10,a2))*.54+exp(-a2*a2*.95)*.24;
      float haze=.72+.56*mist(vec2(m*l,r)*.085+vec2(-tm*1.1,float(j)*9.));s=max(s,(1.-(1.-shaft*haze)*(1.-pool*(.80+.20*haze)))*W[j]);}
    if(s>.004){s*=.74+.44*h(floor(p)+floor(tm*14.)*vec2(7.,13.));k=mix(k,mix(vec3(g),c,.62)*vec3(1.32,1.20,.92)+vec3(.42,.36,.20)*(1.-min(g,1.)),min(s,1.)*.94);}`:''}
    k+=flash*(.10+.45*g)*vec3(.75,.85,1.);
    vec2 e=floor(p/23.);float z=floor(tm*6.+h(e)*9.);vec2 o=e*23.+3.+17.*vec2(h(e+z),h(e*1.7+z+4.)),b=abs(floor(p)-floor(o));k+=vec3(.20,.28,.36)*(1.-step(1.5,b.y))*step(1.5,b.x)*(1.-step(3.5,b.x))*step(.5,h(e+z*3.));
    k+=vec3(.42,.55,.70)*(1.+1.1*s)*(rain(p,7.,46.,7.5)*.42+rain(p*1.35+40.,8.,40.,5.2)*.24);c=mix(c,k,night);}
  c*=.975+.05*h(floor(p*.5));c=floor(c*19.+b4(p)*.92+.04)/19.;gl_FragColor=vec4(c,1.);}`});
post.add(new T3.Mesh(new T3.PlaneGeometry(2,2),ink));
const surf={value:0},shape={value:1},waters=new T3.Scene();waters.add(new T3.Mesh(new T3.PlaneGeometry(2,2),new T3.ShaderMaterial({uniforms:{t:surf,a:shape},depthTest:false,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`precision highp float;varying vec2 u;uniform float t,a;
  float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){return .5*n(p)+.3*n(p*2.1+7.)+.2*n(p*4.3+3.);}
  void main(){vec2 p=vec2((u.x-.5)*a,u.y);vec3 c=vec3(-1.);
    /* a few broad waves, nearest first: each a plain wash of colour with one pale crest, and nothing else drawn on it */
    for(float j=0.;j<6.;j++){float i=5.-j,f=i/5.,dir=mod(i,2.)<1.?1.:-1.,k=7.5-3.*f,m=.016+.016*f,x=p.x+dir*t*(.012+.014*f)+i*1.37,b=.930-.170*i+.006*sin(t*(.45+.10*i)+i*2.),ph=x*k+.50*sin(x*k*.43+i*3.+t*.18),w=.5+.5*sin(ph+.60*dir*cos(ph));w=w*w*(.55+.45*w);float d=b+m*(w*2.6-.8)+m*.45*sin(x*k*.5+i*1.9+t*.15)-u.y;if(d<=0.)continue;
      c=mix(mix(vec3(.46,.75,.74),vec3(.15,.36,.62),f),mix(vec3(.30,.62,.69),vec3(.08,.19,.42),f),smoothstep(0.,.190,d));c*=.86+.28*fb(vec2(x*4.5,u.y*7.+i*5.));
      c=mix(c,vec3(.97,.95,.85),step(d,.0035+.0065*w));break;}
    if(c.r<0.)c=mix(vec3(.50,.76,.74),vec3(.90,.86,.62),smoothstep(.93,1.06,u.y+.16*(fb(p*vec2(3.,5.)+vec2(t*.012,0.))-.5)));
    c=mix(vec3(.050,.110,.270),c,smoothstep(.012,.062,u.y));gl_FragColor=vec4(c,1.);}`})));
const lamp=(s,q)=>{const l=new T3.DirectionalLight(0xfff0cf,.78);l.position.set(-9,17,-8);l.castShadow=true;l.shadow.mapSize.set(q,q);Object.assign(l.shadow.camera,{left:-19,right:19,top:19*Math.max(1,LONG*.950),bottom:-19*Math.max(1,LONG*.950),near:1,far:64});l.shadow.bias=-.002;s.add(l,new T3.HemisphereLight(0xdcecff,0xc9b684,.52));return l};
lamp(scene,2048);lamp(above,1024);

/* ---------- things on the board ---------- */
/* a picture from a file. Until it arrives a painted stand-in is used, and it is asked for again as often as it takes, so a dropped connection never leaves the sea or the islands black */
const tex=(f,k,tones)=>{const c=sheet(128,128),g=c.getContext('2d'),w=(x,y)=>Math.sin(x*.090+1.700*Math.sin(y*.060))+Math.sin(y*.110-x*.040+1.300*Math.sin(x*.050));for(let y=0;y<128;y+=2)for(let x=0;x<128;x+=2){g.fillStyle=tones[clamp(Math.floor((w(x,y)+2)/4*tones.length+(Math.random()-.5)*1.200),0,tones.length-1)];g.fillRect(x,y,2,2)}const t=new T3.Texture(c);t.wrapS=t.wrapT=T3.MirroredRepeatWrapping;t.repeat.set(k,k);t.needsUpdate=true;
  let done=false;const get=n=>{if(done)return;const i=new Image(),late=setTimeout(()=>get(n+1),12000);i.onload=()=>{clearTimeout(late);if(done)return;done=true;t.image=i;t.needsUpdate=true};i.onerror=()=>{clearTimeout(late);setTimeout(()=>get(n+1),Math.min(5000,300*2**n))};i.src=!n&&window.ART?.[f]||f+(n>1?'?'+n:'')};get(0);return t};
const dark0=()=>new T3.MeshBasicMaterial({color:0x11253a,side:T3.BackSide}),NAVY=0x11253a,lam=(c,o)=>new T3.MeshLambertMaterial({color:c,...o}),dark=new T3.MeshBasicMaterial({color:NAVY,side:T3.BackSide});
const mesh=(g,m,cast=true)=>{const o=new T3.Mesh(g,m);o.castShadow=cast;o.receiveShadow=true;return o};
/* heavy outline: the same shape, slightly larger, turned inside out */
const lined=(g,m,x=1.12,y=1.12,z=1.12)=>{const a=new T3.Group(),b=mesh(g,m);g.computeBoundingBox();const c=g.boundingBox.getCenter(V(0,0,0)),o=new T3.Mesh(g,dark);o.scale.set(x,y,z);o.position.set(c.x*(1-x),c.y*(1-y),c.z*(1-z));a.add(b,o);return a};
const water=mesh(new T3.PlaneGeometry(120,120),new T3.MeshLambertMaterial({map:tex('sea.jpg',3,['#2f7fa6','#3d90ae','#4a9fb4','#5cb0ba','#74c0bd'])}),false);water.rotation.x=-PI/2;water.scale.y=LONG;scene.add(water);
/* the painted sea is never quite still: the picture itself sways, faint crests travel over it, and both grow stronger round a storm */
const swayT={value:0},EDDIES=[0,1,2].map(()=>V(0,0,0));water.material.onBeforeCompile=k=>{k.uniforms.wt=swayT;k.uniforms.wS={value:EDDIES};k.uniforms.wild=dusk;
  k.vertexShader='varying vec2 wp;\n'+k.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwp=(modelMatrix*vec4(position,1.)).xz;');
  k.fragmentShader='varying vec2 wp;uniform float wt,wild;uniform vec3 wS[3];float hp(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float np(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hp(i),hp(i+vec2(1,0)),f.x),mix(hp(i+vec2(0,1)),hp(i+vec2(1,1)),f.x),f.y);}\n'+k.fragmentShader.replace('#include <map_fragment>',`float st=0.;for(int i=0;i<3;i++){float d=distance(wp,wS[i].xy);st=max(st,wS[i].z*(1.-smoothstep(1.6,5.6,d)));}
    vec2 sw=vec2(sin(wp.y*1.30+wt*.70)+.6*sin(wp.x*.90-wp.y*2.10+wt*1.05),cos(wp.x*1.10-wt*.60)+.6*sin(wp.x*2.30+wp.y*.80-wt*.95));
    sw+=st*1.5*vec2(sin(wp.y*3.10+wt*2.3),cos(wp.x*2.90-wt*2.1));
    /* the monsoon: short steep seas driven slantwise, each with a dark trough, a pale back and a torn white crest, on the same small grid as everything else */
    float steep=0.,tall=0.,rip=0.,sea1=0.,cap=0.,lace=0.;if(wild>.004){vec2 g=floor(wp*14.)/14.;float run=dot(g,vec2(.50,.87)),side=dot(g,vec2(.87,-.50)),tk=wt*.62,bend=1.5*np(vec2(side*.55,run*.30-tk*.3))+.5*np(g*1.7+tk*.4),ph=run*.82-tk+bend,row=floor(ph);sea1=fract(ph);steep=pow(sea1,2.2)*(1.-smoothstep(.93,1.,sea1));tall=smoothstep(.30,.62,np(vec2(side*.62+row*5.3,row*3.7+wt*.10)));
    float ph2=run*1.9-side*.55-tk*1.7+np(g*1.3-tk*.5)*1.6;rip=pow(fract(ph2),3.)*smoothstep(.45,.75,np(vec2(side*1.3+floor(ph2)*3.1,floor(ph2)*7.7)));
    float torn=np(vec2(side*3.1+row*9.,run*7.-tk*3.));cap=smoothstep(.80,.90,sea1)*(1.-smoothstep(.955,.99,sea1))*step(.34,torn)*tall;lace=smoothstep(.50,.80,sea1)*(1.-step(.80,sea1))*step(.70,torn)*tall;}
    sw+=wild*2.6*vec2(sin(wp.y*2.30+wt*1.7)+.5*sin(wp.x*3.7+wt*2.6),cos(wp.x*2.10-wt*1.5)+steep*1.6);
    vec4 texelColor=mapTexelToLinear(texture2D(map,vUv+sw*vec2(.0016,-.0016/${LONG.toFixed(3)})));
    float cr=sin(wp.y*2.10+wp.x*.75+1.7*sin(wp.x*.62+wt*.22)+.8*sin(wp.y*.47-wt*.17)-wt*.85),brk=sin(wp.x*1.70-wp.y*.60+wt*.31)*sin(wp.x*.53+wp.y*.91-wt*.23);
    float lift=smoothstep(.80,.97,cr)*smoothstep(.05,.45,brk);
    float ch=sin(wp.x*3.30+2.2*sin(wp.y*1.10+wt*.9)-wt*1.9)*sin(wp.y*2.90-wt*1.4);
    texelColor.rgb*=1.+.022*cr;texelColor.rgb+=lift*vec3(.085,.095,.085)+st*(smoothstep(.62,.86,ch)*vec3(.12,.14,.15)-smoothstep(.35,.9,-ch)*.055);
    texelColor.rgb*=1.+wild*(.30*steep*tall+.12*rip-.26*tall*(1.-smoothstep(0.,.34,sea1)));
    texelColor.rgb=mix(texelColor.rgb,vec3(.90,.97,1.),wild*clamp(cap*.70+lace*.24+step(.80,rip)*.26,0.,.92));
    diffuseColor*=texelColor;`)};

const hullPath=(c,L,B)=>{c.moveTo(-L*.5,-B*.36);c.lineTo(-L*.5,B*.36);c.quadraticCurveTo(-L*.46,B*.5,-L*.3,B*.5);c.lineTo(L*.06,B*.5);c.quadraticCurveTo(L*.24,B*.46,L*.5,0);c.quadraticCurveTo(L*.24,-B*.46,L*.06,-B*.5);c.lineTo(-L*.3,-B*.5);c.quadraticCurveTo(-L*.46,-B*.5,-L*.5,-B*.36)};
const BERTH=2.480,GAP=1.060;PORTS.forEach(P=>P.rows=[...Array(P.n)].map((_,i)=>i-(P.n-1)/2));
/* the lanes, on two sheets: soft washes of light on the water, and over them everything that is drawn, in hard pixels on a single grid like an old printed chart.
   Every step is a dashed outline of a ship, and its bow shows the way the lane runs */
/* set by the lanes below: lifts the steps of a route off the map, and rocks them */
let lightUp=()=>{},bobble=()=>{};const PLATES=[];
const TINY=['..vvv..','..v.v..','...v...','.vvvvv.','...v...','v..v..v','.vvvvv.'],SMALL=['...vvv...','...v.v...','...vvv...','.vvvvvvv.','....v....','v...v...v','vv..v..vv','.vvvvvvv.','...vvv...'];
{const LEN=Math.ceil(-TOP+2)*2,K=Math.min(40,4000/LEN),lay=(c,hard)=>{const t=new T3.CanvasTexture(c);if(hard){t.magFilter=t.minFilter=T3.NearestFilter;t.generateMipmaps=false}else t.anisotropy=8;const p=new T3.Mesh(new T3.PlaneGeometry(17,LEN),new T3.MeshLambertMaterial({map:t,transparent:true,depthWrite:false}));p.rotation.x=-PI/2;p.position.y=hard?.024:.020;p.renderOrder=hard?1:-1;p.receiveShadow=true;scene.add(p);return t};
  const c=sheet(17*K,LEN*K),g=c.getContext('2d');g.scale(K,K);g.translate(8.500,LEN/2);const boat=(g,L,B)=>{g.beginPath();hullPath(g,L,B)};
  /* shallows: thin washes of yellow-green laid over one another round each island and its dock */
  PORTS.forEach((P,n)=>{for(let k=0;k<9;k++){const a=k*2.4+n,d=.420*Math.sqrt(k),R=2.500+.900*Math.abs(Math.sin(k*3.7+n*1.3));g.save();g.translate(P.x+P.ox*1.050+d*Math.cos(a),P.z+P.oz*1.050+d*Math.sin(a));g.rotate(-P.turn);g.scale(R*1.220,R*(P.n>3?1.450:1));const q=g.createRadialGradient(0,0,.300,0,0,1);q.addColorStop(0,'rgba(240,232,156,.170)');q.addColorStop(.620,'rgba(206,226,152,.130)');q.addColorStop(1,'rgba(160,210,170,0)');g.fillStyle=q;g.beginPath();g.arc(0,0,1,0,7);g.fill();g.restore()}});
  const shore=(k,g)=>{g.beginPath();for(let i=0;i<=90;i++){const a=i/90*PI*2,w=k*(1+.045*Math.sin(a*3+1)+.035*Math.sin(a*7));g[i?'lineTo':'moveTo'](BAY.x+BAY.rx*w*Math.cos(a),BAY.z+BAY.rz*w*Math.sin(a))}g.closePath()};
  if(BAY){g.fillStyle='rgba(8,20,38,.200)';for(const k of [1.030,.950,.820,.640]){shore(k,g);g.fill()}}
  /* a volcano warms the water round it */
  if(HILL){const q=g.createRadialGradient(HILL.x,HILL.z,HILL.r*.800,HILL.x,HILL.z,HILL.r*1.900);q.addColorStop(0,'rgba(255,214,120,.620)');q.addColorStop(.450,'rgba(214,232,150,.300)');q.addColorStop(1,'rgba(160,210,170,0)');g.fillStyle=q;g.beginPath();g.arc(HILL.x,HILL.z,HILL.r*1.900,0,7);g.fill()}
  g.lineCap='round';for(const [w,a] of [[2.050,.110],[1.300,.130]]){g.beginPath();for(const c of LANE)c.line.forEach((p,i)=>g[i?'lineTo':'moveTo'](p[0],p[1]));g.lineWidth=w;g.strokeStyle=`rgba(236,250,240,${a})`;g.stroke()}
  /* a harbour: a gold patch of water from the piers out to the lane */
  PORTS.forEach(P=>{g.save();g.translate(P.x,P.z);g.rotate(-P.turn);g.scale(1,(P.n*GAP+.300)/3.480);g.beginPath();g.moveTo(1.700,-1.740);g.lineTo(3.200,-1.740);g.bezierCurveTo(3.900,-1.740,3.900,-1.180,4.520,-1.060);g.lineTo(4.520,1.060);g.bezierCurveTo(3.900,1.180,3.900,1.740,3.200,1.740);g.lineTo(1.700,1.740);g.closePath();g.fillStyle='rgba(255,204,51,.420)';g.fill();g.scale(1,3.480/(P.n*GAP+.300));for(const k of P.rows){g.save();g.translate(BERTH+.110,k*GAP);g.rotate(PI);boat(g,1.840,.700);g.fillStyle='rgba(24,78,112,.300)';g.fill();g.restore()}g.restore()});lay(c);
  /* sixteen pixels to the unit. A shape is traced as usual, then each of its pixels is made all or nothing */
  const D=16,W=17*D,H=LEN*D,hard=sheet(W,H),h=hard.getContext('2d',{willReadFrequently:true}),S=72,small=sheet(S,S),q=small.getContext('2d',{willReadFrequently:true}),spot=(x,z)=>[Math.floor((x+8.500)*D),Math.floor((z+LEN/2)*D)],px=(x,y,k)=>{h.fillStyle=k;h.fillRect(x,y,1,1)};
  const bite=(g,w,hh,color,least)=>{const im=g.getImageData(0,0,w,hh),d=im.data,k=rgb(color);for(let i=0;i<d.length;i+=4){const on=d[i+3]>least;d[i]=k[0];d[i+1]=k[1];d[i+2]=k[2];d[i+3]=on?255:0}g.putImageData(im,0,0)};
  const shape=([x,y],r,color,draw,least=118)=>{q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,S,S);q.setLineDash([]);q.translate(S/2+.500,S/2+.500);q.scale(D,D);q.rotate(-r);q.fillStyle=q.strokeStyle='#000';draw(q);bite(q,S,S,color,least);h.drawImage(small,x-S/2,y-S/2)};
  const turned=m=>SIDE?[...m[0]].map((_,j)=>m.map(l=>l[m[0].length-1-j]).join('')):m,stamp=(rows,[x,y])=>{const m=turned(rows),w=m[0].length>>1,v=m.length>>1;m.forEach((l,j)=>[...l].forEach((k,i)=>{if(k!=='.')px(x-w+i,y-v+j,TONE[k])}))};
  const hull=(L,B)=>g=>{boat(g,L,B);g.fill()},line=(L,B,w,n)=>g=>{boat(g,L,B);if(n){const [bow,all]=girth(L,B),p=all/n;g.setLineDash([p*.660,p*.340]);g.lineDashOffset=p*.330-bow}g.lineWidth=w;g.stroke();g.lineDashOffset=0},
    girth=(L,B)=>{let [x,y]=[0,0],s=0,bow=0;const to=(a,b)=>{s+=Math.hypot(a-x,b-y);x=a;y=b;if(Math.abs(b)<1e-6&&a>0)bow=s};hullPath({moveTo(a,b){x=a;y=b},lineTo:to,quadraticCurveTo(c,d,a,b){const u=x,v=y;for(let i=1;i<=16;i++){const t=i/16,m=1-t;to(m*m*u+2*m*t*c+t*t*a,m*m*v+2*m*t*d+t*t*b)}}},L,B);return[bow,s]};
  PORTS.forEach(P=>{for(const k of P.rows){const u=BERTH+.110,v=k*GAP,at=spot(P.x+P.ox*u-P.oz*v,P.z+P.oz*u+P.ox*v);shape(at,P.turn+PI,'#fff8e6',line(1.840,.720,.120));P.ox&&!SIDE||P.oz&&SIDE?stamp(TINY,[at[0]-(SIDE?2:0),at[1]-(SIDE?0:2)]):stamp(SMALL,at)}});
  /* a parting of the ways: a chart-maker's roundel with a barred rim, and one bold arrow that splits in two. The arrow is built from whole pixels and then set dead centre */
  const roundel=([X,Y],[dx,dz])=>{const R=17,on=new Set(),set=(x,y)=>on.add(x+','+y),has=(x,y)=>on.has(x+','+y);
    /* a shaft three pixels thick, straight or on the slant, and a head on it: a triangle, or for a slanting one its corner */
    const shaft=(u,v,n)=>{for(let t=0;t<=n;t++)if(u&&v)for(const [a,b] of [[0,0],[1,0],[0,1],[1,-1],[-1,1]])set(u*(t+a),v*(t+b));else for(const w of [-1,0,1])set(u*t+(v?w:0),v*t+(u?w:0))},head=(u,v,tip)=>{if(u&&v)for(let a=0;a<7;a++)for(let b=0;a+b<7;b++)set(u*(tip-a),v*(tip-b));else for(let k=0;k<5;k++)for(let w=-k;w<=k;w++)set(u*(tip-k)+(v?w:0),v*(tip-k)+(u?w:0))};
    if(dx&&dz){shaft(-dx,-dz,4);for(const [u,v] of [[dx,0],[0,dz]]){shaft(u,v,9);head(u,v,12)}}
    else{shaft(-dx,-dz,8);for(const [u,v] of dx?[[dx,-1],[dx,1]]:[[-1,dz],[1,dz]]){shaft(u,v,6);head(u,v,9)}}
    const all=[...on].map(k=>k.split(',').map(Number)),mid=i=>{const v=all.map(p=>p[i]);return Math.round((Math.min(...v)+Math.max(...v))/2)},cx=mid(0),cy=mid(1),ink=(x,y)=>has(x+cx,y+cy),near=(x,y)=>{for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)if(ink(x+a,y+b))return true};
    for(let j=-R;j<=R;j++)for(let i=-R;i<=R;i++){const d=Math.hypot(i,j);if(d>R+.350)continue;const m=(MESH[j+R&3][i+R&3]+.500)/16,low=.500+(i+j)/(R*2.600);let k;
      if(d>R-.900)k=INK;else if(d>R-3.400){const bar=Math.floor((Math.atan2(j,i)/PI+2)*8+.500)&1;k=bar?low>m*.700+.300?'#4a2c15':'#64401f':low>m*.700+.300?'#dcb35c':'#f3d991'}else if(d>R-4.300)k=INK;
      else{k=low>.420+m*.560?'#cfa964':low>.120+m*.480?'#e2c587':'#f1ddac';if((i===0||j===0||Math.abs(i)===Math.abs(j))&&d>2&&d<11.500&&(i&1||j&1&&!i))k='#b98f4c'}
      if(ink(i,j))k=!ink(i-1,j)||!ink(i,j-1)?'#e8654a':!ink(i+1,j)||!ink(i,j+1)?'#7d150c':'#b9261a';else if(near(i,j))k=INK;else if(d<R-4.300&&near(i-1,j-1))k='#a5803f';px(X+i,Y+j,k)}};
  STEP.forEach((s,i)=>{const port=PORTAT.get(i),dot=MARK.get(i),at=spot(s.x,s.z);
    if(NEXT[i].length>1)roundel(at,FORK[Object.keys(FORK).find(k=>ID[k]===i)]);
    /* the way into a port: a gold plate with an anchor on it, or a hammer at the shipyard */
    else if(port!==undefined){shape(at,s.r,INK,hull(1.920,1.180));shape(at,s.r,'#e3a51f',hull(1.740,1.000));shape(at,s.r,INK,hull(1.500,.800));shape(at,s.r,'#f6e6bd',hull(1.420,.720));stamp(SMALL.map(l=>l.replace(/v/g,'k')),at)}
    else if(dot&&dot!=='o'&&dot!=='c'){shape(at,s.r,INK,hull(1.960,1.480));shape(at,s.r,{s:'#6aa3f5',m:'#ab84ec'}[dot],hull(1.820,1.340));shape(at,s.r,{s:'#0c1a3d',m:'#2b1a55'}[dot],hull(1.690,1.210));
      /* steer the storm: a little galaxy with an arrow each way it can be sent */
      if(dot==='s'){eddy(h,at[0]+.500,at[1]+.500,5);for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]])for(const [n,w] of [[7,1],[7,0],[7,-1],[8,0]])px(at[0]+u*n+(v?w:0),at[1]+v*n+(u?w:0),'#fff6dc')}else stamp(SQUALL,at)}
    else{h.globalAlpha=.340;shape([at[0]+1,at[1]+1],s.r,'#0a2747',line(1.560,.840,.135,10));h.globalAlpha=1;shape(at,s.r,'#fff8e6',line(1.560,.840,.135,10))}});
  /* old ink on old paper: the print is worn here and there, and has yellowed unevenly */
  {const im=h.getImageData(0,0,W,H),d=im.data,n=(x,y)=>{const f=Math.sin(x*12.989+y*78.233)*43758.545;return f-Math.floor(f)},soft=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j;return(n(i,j)*(1-u)+n(i+1,j)*u)*(1-v)+(n(i,j+1)*(1-u)+n(i+1,j+1)*u)*v};
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=(y*W+x)*4;if(d[i+3]<200)continue;const w=soft(x/5,y/5)*.700+n(x+.500,y+.500)*.300,k=w>.700?.880:w>.560?.950:1;d[i]*=k;d[i+1]*=k*(k<1?.985:1);d[i+2]*=k*(k<1?.940:1)}h.putImageData(im,0,0)}
  const print=lay(hard,1);
  /* a lit route. Each step is lifted off the map: its own printed pixels are cut out, washed with a mild yellow, given a little shadow, and rocked on the swell */
  /* the roundels are lifted off the print, exactly as drawn, to be laid on discs of their own that float */
  STEP.forEach((s,i)=>{if(NEXT[i].length<2)return;const [X,Y]=spot(s.x,s.z),c=sheet(37,37);c.getContext('2d').drawImage(hard,X-18,Y-18,37,37,0,0,37,37);const g=c.getContext('2d');for(let y=0;y<37;y++)for(let x=0;x<37;x++)if(Math.hypot(x-18,y-18)>17.350)g.clearRect(x,y,1,1);else h.clearRect(X-18+x,Y-18+y,1,1);PLATES.push({i,c,x:(X+.500)/D-8.500,z:(Y+.500)/D-LEN/2})});
  const whole=sheet(W,H),near=new Map(),cards=new Map(),up=[],slab=new T3.PlaneGeometry(S/D,S/D);whole.getContext('2d').drawImage(hard,0,0);
  /* how far outside a shape each pixel near it lies */
  const cells=(key,r,draw)=>{if(near.has(key))return near.get(key);q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,S,S);q.setLineDash([]);q.translate(S/2+.500,S/2+.500);q.scale(D,D);q.rotate(-r);q.fillStyle=q.strokeStyle='#000';draw(q);const d=q.getImageData(0,0,S,S).data,on=(x,y)=>x>=0&&y>=0&&x<S&&y<S&&d[(y*S+x)*4+3]>118,out=[];
    for(let y=0;y<S;y++)for(let x=0;x<S;x++){let k=0;if(!on(x,y)){k=9;for(let j=-4;j<=4;j++)for(let i=-4;i<=4;i++)if(on(x+i,y+j))k=Math.min(k,Math.hypot(i,j))}if(k<4.500)out.push([x,y,k])}near.set(key,out);return out};
  const card=(key,q0,end)=>{const id=key+(end?'e':'');if(cards.has(id))return cards.get(id);const berth=typeof key==='string',sign=!berth&&(NEXT[key].length>1||PORTAT.has(key)||SIGN(key));let at=spot(q0.x,q0.z),turn=q0.r,draw;
    if(berth){const P=PORTS[+key.slice(1).split('.')[0]],u=BERTH+.110,[x,z]=P.rows.map(k=>[P.x+P.ox*u-P.oz*k*GAP,P.z+P.oz*u+P.ox*k*GAP]).sort((a,b)=>Math.hypot(a[0]-q0.x,a[1]-q0.z)-Math.hypot(b[0]-q0.x,b[1]-q0.z))[0];at=spot(x,z);turn=P.turn+PI;draw=hull(1.960,.840)}
    else draw=NEXT[key].length>1?g=>{g.beginPath();g.arc(0,0,17.350/D,0,7);g.fill()}:PORTAT.has(key)?hull(1.920,1.180):SIGN(key)?hull(1.960,1.480):hull(1.695,.975);
    const c=sheet(S,S),g=c.getContext('2d'),im=g.createImageData(S,S),d=im.data,src=whole.getContext('2d').getImageData(at[0]-S/2,at[1]-S/2,S,S).data,near=cells(key,turn,draw),rim=sign?end?4.200:3.500:end?3.300:2.300,set=(x,y,k,a)=>{const i=(y*S+x)*4;d[i]=k[0];d[i+1]=k[1];d[i+2]=k[2];d[i+3]=a},WASH=rgb('#ffec86'),DEEP=rgb('#ffe266'),SUN=rgb('#ffe04e'),INKY=rgb('#6b4a1c'),SEA=rgb('#0d2c44'),n=(x,y)=>{const f=Math.sin(x*12.989+y*78.233)*43758.545;return f-Math.floor(f)};
    for(const [x,y,k] of near)if(k<=rim&&y+3<S)set(x,y+3,SEA,96);
    for(const [x,y,k] of near){if(k>rim)continue;const i=(y*S+x)*4,cream=src[i+3]>200&&src[i]>200&&src[i+2]>150;
      if(k>1)set(x,y,k>rim-1.100?INKY:end?SUN:WASH,255);
      else if(sign)set(x,y,src[i+3]>200?[src[i],src[i+1],src[i+2]]:WASH,255);
      else if(cream)set(x,y,berth?rgb('#ffffff'):rgb('#ffffff'),255);
      else set(x,y,k>0||n(x>>1,y>>1)>.720?DEEP:end?SUN:WASH,255)}
    g.putImageData(im,0,0);const t=new T3.CanvasTexture(c);t.magFilter=t.minFilter=T3.NearestFilter;t.generateMipmaps=false;
    const out={at,near,map:new T3.MeshBasicMaterial({map:t,transparent:true,alphaTest:.050,depthWrite:false}),x:at[0]/D-8.500,z:at[1]/D-LEN/2};cards.set(id,out);return out};
  lightUp=steps=>{up.splice(0).forEach(m=>scene.remove(m));h.clearRect(0,0,W,H);h.drawImage(whole,0,0);
    for(const {key,q:p,i,end} of steps){const c=card(key,p,end);for(const [x,y,k] of c.near)if(k<=2)h.clearRect(c.at[0]+x-S/2,c.at[1]+y-S/2,1,1);const m=new T3.Mesh(slab,c.map);m.rotation.x=-PI/2;m.position.set(c.x,end?.060:.046,c.z);m.renderOrder=end?3:2;m.userData={i,end,berth:typeof key==='string',born:clock+i*.055};m.scale.setScalar(.001);scene.add(m);up.push(m)}
    print.needsUpdate=true;bobble()};
  /* each pops up in turn, then they bob one after another towards the place where the ship will stop, which is the biggest and liveliest */
  bobble=()=>{for(const m of up){const {i,end,berth,born}=m.userData,t=clamp((clock-born)/.260,0,1),pop=t<1?1-(1-t)**2*(1-2.400*t):1,w=CALM?0:Math.max(0,Math.sin(clock*4.200-i*.850))**3,j=CALM?0:Math.sin(clock*(end?7.500:4.600)+i*1.900),big=berth?1+.030*w:end?1.060+.040*w:1+.045*w;m.scale.setScalar(Math.max(.001,pop*big));m.rotation.z=j*(berth?.025:end?.075:.040)}}}

/* weld a group into as few meshes as it can be drawn with. Plain colours go into the vertices, so parts that differ only in colour become one;
   turned and tiled copies of a texture are worked into the uv marks, so they share a single picture. What is left hangs straight off the group */
let serial=0;function bake(root){root.updateMatrixWorld(true);const inv=root.matrixWorld.clone().invert(),sets=new Map(),v=new T3.Vector2();
  root.traverse(o=>{if(!o.isMesh||o.isInstancedMesh)return;const g=(o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()).applyMatrix4(new T3.Matrix4().multiplyMatrices(inv,o.matrixWorld)),P=g.attributes.position,Q=g.attributes.normal,U=g.attributes.uv,parts=Array.isArray(o.material)?g.groups.map(q=>[o.material[q.materialIndex],q.start,q.count]):[[o.material,0,P.count]];
    for(const [m,at,n] of parts){const t=m.map,plain=t&&t.repeat.x===1&&t.repeat.y===1&&!t.rotation,pic=t?plain?t.uuid:(t.image.serial||=++serial):'',key=[m.type,m.side,m.transparent,m.opacity,m.emissive?m.emissive.getHex():'',pic,o.castShadow,o.receiveShadow].join();
      let k=sets.get(key);if(!k)sets.set(key,k={m,o,plain,p:[],n:[],c:[],u:[]});if(t)t.updateMatrix();
      for(let i=at;i<at+n;i++){k.p.push(P.getX(i),P.getY(i),P.getZ(i));k.n.push(Q.getX(i),Q.getY(i),Q.getZ(i));k.c.push(m.color.r,m.color.g,m.color.b);if(t){v.set(U.getX(i),U.getY(i)).applyMatrix3(t.matrix);k.u.push(v.x,v.y)}}}g.dispose()});
  root.children.length=0;for(const k of sets.values()){const g=new T3.BufferGeometry(),put=(n,a,w)=>g.setAttribute(n,new T3.Float32BufferAttribute(a,w));put('position',k.p,3);put('normal',k.n,3);put('color',k.c,3);if(k.u.length)put('uv',k.u,2);
    const m=k.m.clone();m.color.set(0xffffff);m.vertexColors=true;if(k.m.map&&!k.plain){const t=k.m.map.clone();t.repeat.set(1,1);t.rotation=0;t.needsUpdate=true;m.map=t}const o=new T3.Mesh(g,m);o.castShadow=k.o.castShadow;o.receiveShadow=k.o.receiveShadow;root.add(o)}return root}
/* make a model once, then hand out copies that share its shapes and colours */
const moulds=new Map(),mould=(key,make)=>{if(!moulds.has(key))moulds.set(key,bake(make()));return moulds.get(key).clone()};

/* small helpers: place shapes and weld them into one */
const mat=(x,y,z,rx=0,ry=0,rz=0,k=1)=>new T3.Matrix4().compose(V(x,y,z),new T3.Quaternion().setFromEuler(new T3.Euler(rx,ry,rz)),V(k,k,k));
const weld=list=>{const p=[],n=[];for(const [g,m] of list){const q=(g.index?g.toNonIndexed():g.clone()).applyMatrix4(m);p.push(...q.attributes.position.array);n.push(...q.attributes.normal.array)}const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(p,3));g.setAttribute('normal',new T3.Float32BufferAttribute(n,3));return g};
const paint=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));const t=new T3.CanvasTexture(c);t.wrapS=t.wrapT=T3.RepeatWrapping;t.anisotropy=8;return t};

/* cargo, in miniature: steel oil drums, printed coffee sacks, crates of bananas */
const DRUM=new T3.CylinderGeometry(.160,.160,.440,12),RIB=new T3.CylinderGeometry(.171,.171,.046,12),LID=new T3.CylinderGeometry(.125,.125,.020,12),CRATE=new T3.BoxGeometry(.500,.120,.480),NANA=(()=>{const g=new T3.TorusGeometry(.215,.058,6,10,PI*.640);g.rotateZ(-PI*.320);g.rotateX(-PI/2);g.translate(-.205,0,0);return g})();
const SACK=(()=>{const g=new T3.BoxGeometry(.600,.240,.420,8,4,6),p=g.attributes.position;for(let i=0;i<p.count;i++){const u=p.getX(i)/.300,w=p.getZ(i)/.210;p.setY(i,p.getY(i)*(.300+.700*Math.sqrt((1-u**4*.98)*(1-w**4*.98))));p.setX(i,p.getX(i)*(.910+.090*w*w));p.setZ(i,p.getZ(i)*(.860+.140*u*u))}g.computeVertexNormals();return g})();
const burlap=(g,w,h)=>{g.fillStyle='#ecd4a2';g.fillRect(0,0,w,h);g.fillStyle='rgba(140,96,44,.22)';for(let i=0;i<w;i+=4)g.fillRect(i,0,1.500,h);for(let i=0;i<h;i+=4)g.fillRect(0,i,w,1.500)};
const jute=paint(32,32,g=>burlap(g,32,32)),print=paint(120,84,g=>{burlap(g,120,84);g.fillStyle='#2f6d92';g.fillRect(12,0,7,84);g.fillRect(101,0,7,84);g.translate(60,42);g.rotate(-.500);g.fillStyle='#45240f';g.beginPath();g.ellipse(0,0,29,20,0,0,7);g.fill();g.strokeStyle='#f0dcb0';g.lineWidth=5;g.beginPath();g.moveTo(-27,3);g.bezierCurveTo(-9,-13,9,13,27,-3);g.stroke()});
const cotton=new T3.MeshLambertMaterial({color:0xf4f7fa}),sweet=new T3.MeshLambertMaterial({map:paint(120,84,g=>{g.fillStyle='#ffffff';g.fillRect(0,0,120,84);g.fillStyle='#2f6fb5';g.fillRect(10,0,8,84);g.fillRect(102,0,8,84);g.fillStyle='#d8412f';g.fillRect(40,22,40,40);g.fillStyle='#ffffff';g.fillRect(46,28,28,28);g.fillStyle='#d8412f';g.fillRect(53,35,14,14)})}),SUGARM=[cotton,cotton,sweet,cotton,cotton,cotton],juteM=new T3.MeshLambertMaterial({map:jute}),SACKM=[juteM,juteM,new T3.MeshLambertMaterial({map:print}),juteM,juteM,juteM];
const unit=(kind,up)=>mould('u'+kind+(up?1:0),()=>unit0(kind,up)),load2=kind=>mould('l'+kind,()=>load0(kind));
function unit0(kind,up){const o=new T3.Group(),add=(q,x,y,z,rx=0,ry=0,rz=0)=>{q.position.set(x,y,z);q.rotation.set(rx,ry,rz);o.add(q)};
  if(kind==='oil'){const d=new T3.Group();d.add(lined(DRUM,lam(0x3f86ad),1.260,1.120,1.260));for(const y of [-.195,-.066,.066,.195]){const m=mesh(RIB,lam(Math.abs(y)>.1?0xffd238:0x2c6485));m.position.y=y;d.add(m)}if(up){const l=mesh(LID,lam(0x6fb0d0));l.position.y=.222;d.add(l);const b=mesh(new T3.CylinderGeometry(.036,.036,.030,8),lam(NAVY));b.position.set(.060,.240,0);d.add(b)}add(d,0,up?.230:.165,0,0,0,up?0:PI/2)}
  else if(kind==='coffee')add(lined(SACK,SACKM,1.140,1.260,1.190),0,.125,0);
  else if(kind==='sugar')add(lined(SACK,SUGARM,1.140,1.260,1.190),0,.125,0);
  else{add(lined(CRATE,lam(0x8a5528),1.140,1.300,1.150),0,.060,0);for(const k of [-1,0,1])add(lined(NANA,lam(0xffe23c),1.260,1.300,1.140),.155*k+.030,.180,0);add(mesh(new T3.BoxGeometry(.440,.060,.075),lam(0x5a3a18)),0,.200,-.200)}
  return o}
/* a working ship's outline: square in the stern and full in the beam almost to the bow, so there is deck for two whole cargoes */
const shipPath=(c,L,B)=>{c.moveTo(-L*.5,-B*.38);c.lineTo(-L*.5,B*.38);c.quadraticCurveTo(-L*.47,B*.5,-L*.34,B*.5);c.lineTo(L*.150,B*.5);c.quadraticCurveTo(L*.360,B*.440,L*.5,0);c.quadraticCurveTo(L*.360,-B*.440,L*.150,-B*.5);c.lineTo(-L*.34,-B*.5);c.quadraticCurveTo(-L*.47,-B*.5,-L*.5,-B*.38)};
const hullOf=(path,L,B,D,from)=>{const s=new T3.Shape();path(s,L,B);const g=new T3.ExtrudeGeometry(s,{depth:D,bevelEnabled:false,curveSegments:4});g.rotateX(-PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++)if(p.getY(i)<.01){p.setX(i,p.getX(i)*.86);p.setZ(i,p.getZ(i)*.73)}else p.setY(i,D+Math.max(0,p.getX(i)-from)*.260);g.computeVertexNormals();return g};
function load0(kind){const o=new T3.Group(),put=(x,y,z,k)=>{const u=unit0(kind);u.position.set(x,y,z);u.scale.setScalar(k);o.add(u)};if(kind==='banana')put(.020,0,0,1.080);else if(kind==='oil'){put(0,0,-.160,.960);put(.040,0,.160,.960)}else put(.020,0,0,1.060);return o}

/* a palm: bent trunk, eight drooping fronds, each inked by a larger dark one beneath */
const frond=(w,l)=>{const g=new T3.ConeGeometry(.500,1,5,6);g.translate(0,.500,0);g.rotateZ(-PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++){const t=p.getX(i);p.setXYZ(i,t*l,p.getY(i)*.100+l*(.340*t-.780*t*t),p.getZ(i)*w*(.450+2.600*t))}g.computeVertexNormals();return g};
const crown=(w,l,odd)=>weld([0,1,2,3].map(k=>[frond(w,l*(k%2?.900:1)),mat(0,0,0,0,(k*2+odd)*PI/4+.200,0)])),LEAFA=crown(.330,.800,0),LEAFB=crown(.330,.740,1),LEAFK=weld([[crown(.430,.860,0),mat(0,0,0)],[crown(.430,.800,1),mat(0,0,0)]]);
const TRUNK=weld([0,1,2,3,4].map(i=>[new T3.CylinderGeometry(.060-.005*i,.068-.005*i,.210,6),mat(.026*i*i,.100+.190*i,0,0,0,-.120*i)]));
const green=[lam(0xb9d267,{side:T3.DoubleSide,emissive:0x2c3a12}),lam(0x86b355,{side:T3.DoubleSide,emissive:0x1f3312})],inkM=new T3.MeshBasicMaterial({color:NAVY,side:T3.DoubleSide}),bark=lam(0xb07f45);


/* a beach hut on short stilts: cane walls, a mat for a door, and a deep shaggy roof of straw laid in three skirts, with a carved tiki standing guard */
function shed(){const o=new T3.Group(),add=(q,x,y,z,rx=0,ry=0,rz=0)=>{q.position.set(x,y,z);q.rotation.set(rx,ry,rz);o.add(q);return q},box=(x,y,z,l,h,w,c)=>add(mesh(new T3.BoxGeometry(l,h,w),lam(c)),x,y,z),rod=(x,y,z,k,h,c,rx=0,rz=0)=>add(mesh(new T3.CylinderGeometry(k,k,h,7),lam(c)),x,y,z,rx,0,rz);
  for(const x of [-.340,.340])for(const z of [-.420,0,.420])rod(x,.050,z,.035,.200,0x6b4423);add(lined(new T3.BoxGeometry(.860,.050,1.020),lam(0x9a6433),1.080,1.500,1.070),0,.135,0);for(let i=0;i<5;i++)box(0,.162,-.400+i*.200,.860,.004,.012,0x5b3517);
  add(lined(new T3.BoxGeometry(.600,.340,.780),lam(0xb07a3c),1.110,1.060,1.090),-.040,.330,0);for(const z of [-1,1])for(let i=0;i<7;i++)rod(-.300+i*.087,.330,z*.392,.034,.340,i%2?0xd9ae62:0xc4934a);for(const x of [-1,1])for(let i=0;i<9;i++)if(x<0||Math.abs(i-4)>1)rod(-.040+x*.302,.330,-.348+i*.087,.034,.340,i%2?0xd9ae62:0xc4934a);
  box(.262,.310,0,.020,.300,.250,0x2c190d);for(let i=0;i<4;i++)box(.290,.330-(i%2)*.012,-.090+i*.060,.012,.250-(i%2)*.030,.046,i%2?0xe8c476:0xc8973f);rod(.290,.470,0,.020,.330,0x6b4423,PI/2);for(const z of [-1,1]){box(-.040,.350,z*.428,.170,.130,.014,0x2c190d);box(-.040,.424,z*.450,.200,.020,.070,0x8a5a2a)}
  /* the straw: each skirt a ring whose lower edge hangs ragged, and loose stalks lying down the slope */
  const skirt=(y,h,a,b,c,n)=>{const g=new T3.CylinderGeometry(a,b,h,n,1,true),p=g.attributes.position;for(let i=0;i<p.count;i++)if(p.getY(i)<0){const k=Math.round((Math.atan2(p.getZ(i),p.getX(i))+PI)/(2*PI)*n)%n,j=[0,.070,.020,.095,.035][k%5];p.setXYZ(i,p.getX(i)*(1+j*.500),p.getY(i)-j*.700,p.getZ(i)*(1+j*.500))}g.scale(.900,1,1.080);g.computeVertexNormals();add(lined(g,new T3.MeshLambertMaterial({color:c,side:T3.DoubleSide}),1.080,1.060,1.070),-.020,y,0)},
    stalk=(t,y0,r0,y1,r1,c)=>{const a=V(Math.cos(t)*r0*.900-.020,y0,Math.sin(t)*r0*1.080),b=V(Math.cos(t)*r1*.900-.020,y1,Math.sin(t)*r1*1.080),q=mesh(new T3.BoxGeometry(.018,a.distanceTo(b),.018),lam(c),false);q.position.copy(a).add(b).multiplyScalar(.5);q.quaternion.setFromUnitVectors(V(0,1,0),a.clone().sub(b).normalize());o.add(q)};
  skirt(.560,.240,.440,.700,0xc89a40,20);skirt(.715,.230,.270,.520,0xdcb256,18);skirt(.880,.240,.060,.340,0xeccb74,15);for(let i=0;i<26;i++){const t=i*2.400;stalk(t,.668,.462,.452,.712,i%3?0x9a6f28:0xf0d68a);if(i<20)stalk(t+.300,.818,.292,.612,.532,i%3?0xa87c30:0xf6e2a0);if(i<13)stalk(t+.100,.985,.080,.772,.352,i%2?0xb98a38:0xfff0b8)}
  rod(-.020,1.010,0,.058,.060,0x7b4a26);for(let i=0;i<7;i++){const t=i/7*2*PI;add(mesh(new T3.CylinderGeometry(.006,.020,.150,5),lam(i%2?0xf0d68a:0xd2a54a)),-.020+Math.cos(t)*.045,1.085,Math.sin(t)*.045,Math.sin(t)*.420,0,-Math.cos(t)*.420)}
  /* the tiki */const tk=[.450,-.400];box(tk[0],.330,tk[1],.120,.420,.130,0x7b4a26);box(tk[0],.555,tk[1],.150,.050,.170,0xc93f26);for(const z of [-.034,.034])box(tk[0]+.062,.450,tk[1]+z,.012,.046,.040,0xfff0cc);box(tk[0]+.066,.395,tk[1],.022,.070,.026,0x5b3517);box(tk[0]+.062,.325,tk[1],.012,.050,.096,0x24120a);box(tk[0]+.068,.325,tk[1],.010,.018,.084,0xfff0cc);for(const y of [.200,.260])box(tk[0],y,tk[1],.128,.018,.138,0xe0a93c);
  o.userData=lam(0xffffff);return o}

/* a market stall under a striped awning */
const awning=(a,b)=>paint(64,64,g=>{for(let i=0;i<8;i++){g.fillStyle=i%2?a:b;g.fillRect(0,i*8,64,8)}}),CLOTH=[awning('#b8482f','#fff1d0'),awning('#1d3f66','#f0c04a')];
const SHADES=[];
function stall(rich){const o=new T3.Group(),k=rich?.940:1.060,top=new T3.Object3D(),bench=lined(new T3.BoxGeometry(.360,.280,k*.780),lam(0x9a6433),1.140,1.080,1.080);top.position.set(-.040,.640,0);top.rotation.z=-.300;top.scale.z=k;SHADES.push({top,rich});bench.position.set(.200,.140,0);o.add(top,bench);for(const z of [-.420,.420])for(const [x,h] of [[-.400,.760],[.320,.520]]){const p=mesh(new T3.CylinderGeometry(.030,.030,h,6),lam(0x5b3517));p.position.set(x,h/2,z*k);o.add(p)}return o}

/* boats */
const hullG=hullOf(shipPath,1.660,.590,.300,.420),slipG=hullOf(hullPath,1.360,.570,.300,.250);
/* the shipyard's quay: a red gantry crane over a half-plated hull, and steel in a stack */
function works(){const o=new T3.Group(),red=lam(0xc2472f),steel=lam(0x8fa3ae),add=(q,x,y,z)=>{q.position.set(x,y,z);o.add(q);return q},box=(w,h,d,m,x,y,z,...k)=>add(lined(new T3.BoxGeometry(w,h,d),m,...k),x,y,z);
  const h=add(lined(slipG,lam(0x8a4a32),1.100,1.200,1.200),.020,.040,.420);h.rotation.y=PI/2;h.scale.set(1.250,1,1.150);for(const z of [-.150,.120,.390,.660])add(mesh(new T3.BoxGeometry(.520,.060,.070),steel),.020,.360,z+.080);
  for(const x of [-.420,.420])for(const z of [-.560,1.420])box(.110,1.150,.110,red,x,.575,z,1.500,1.050,1.500);for(const x of [-.420,.420])box(.120,.120,2.180,red,x,1.180,.430,1.500,1.500,1.050);box(1.020,.140,.260,lam(0xffd238),0,1.290,.150,1.080,1.450,1.300);add(mesh(new T3.BoxGeometry(.030,.600,.030),lam(NAVY)),0,.950,.150);
  for(const [i,a] of [[0,.05],[1,-.08],[2,.04]]){const p=box(.620,.070,.460,steel,-.020,.040+i*.085,-1.220,1.090,1.200,1.120);p.rotation.y=a}return o}

/* ports */
const isleTex=tex('isles.jpg',1,['#e8d092','#e2c784','#ecd79e','#d9c07c']),DECK=.370;isleTex.wrapS=isleTex.wrapT=T3.ClampToEdgeWrapping;isleTex.anisotropy=8;
const plank=paint(64,128,g=>{for(let i=0;i<8;i++){g.fillStyle=['#b98450','#a8733f','#c49260','#b07c48'][(i*3)%4];g.fillRect(0,i*16,64,16);g.fillStyle='rgba(70,38,14,.28)';for(let k=0;k<4;k++)g.fillRect(rnd(40),i*16+3+k*3,14+rnd(20),1);g.fillStyle='#4c2a10';g.fillRect(0,i*16+14,64,2);g.fillRect(5,i*16+6,2,2);g.fillRect(57,i*16+6,2,2)}});
const PALMS=[],posts=[],beam=lam(0x6d431f);
const land=new T3.Group();
PORTS.forEach((P,n)=>{const A=44,Rg=10,pos=[],uv=[],idx=[],edge=a=>(1.300*1.620/Math.hypot(1.620*Math.cos(a),1.300*Math.sin(a)))*(1+.050*Math.sin(a*3+n*2)+.035*Math.sin(a*5+n*4.300));
  for(let i=0;i<=Rg;i++)for(let k=0;k<A;k++){const a=k/A*PI*2,f=i/Rg,q=edge(a)*f,px=q*Math.cos(a),pz=q*Math.sin(a),y=f>.99?-.05:.130*Math.min(1,(1-f)*5)+.130*Math.exp(-((px+.450)**2+pz*pz)/.900)*(1+.3*Math.sin(px*7+n)*Math.sin(pz*6));pos.push(px,y,pz);uv.push((n%6+(px+1.800)/3.600)/6,1-(pz+2.100)/4.200);
    if(i<Rg){const a0=i*A+k,b0=i*A+(k+1)%A;idx.push(a0,b0,a0+A,b0,b0+A,a0+A)}}
  const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T3.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
  const o=new T3.Group();o.position.set(P.x,0,P.z);o.rotation.y=P.turn;o.add(mesh(g,new T3.MeshLambertMaterial({map:isleTex})));
  const band=(a,b,m,y)=>{const s=new T3.Shape(),h=new T3.Path();for(let k=0;k<=72;k++){const t=k/72*PI*2;s[k?'lineTo':'moveTo'](edge(t)*b*Math.cos(t),-edge(t)*b*Math.sin(t));h[k?'lineTo':'moveTo'](edge(t)*a*Math.cos(t),-edge(t)*a*Math.sin(t))}s.holes.push(h);const q=new T3.Mesh(new T3.ShapeGeometry(s),m);q.rotation.x=-PI/2;q.position.y=y;o.add(q)};
  band(.965,1.015,new T3.MeshBasicMaterial({color:NAVY}),.026);
  /* dock: a broad planked quay, four boarded piers, round piles */
  const deck=(w,d,x,z,across)=>{const g=new T3.BoxGeometry(w,.090,d),t=plank.clone();t.needsUpdate=true;if(across){t.rotation=PI/2;t.repeat.set(d,w*1.050)}else t.repeat.set(w,d*1.050);const q=lined(g,new T3.MeshLambertMaterial({map:t}),1+.090/w,1.350,1+.090/d);q.position.set(x,DECK-.045,z);o.add(q)};
  const under=(w,d,x,z)=>{const q=mesh(new T3.BoxGeometry(w,.110,d),beam);q.position.set(x,DECK-.150,z);o.add(q)};
  const wide=P.n*GAP+.280,ends=P.n/2;deck(P.kind==='market'||P.kind==='yard'?1.060:1.300,wide,P.kind==='market'||P.kind==='yard'?1.230:1.110,0);under(.120,wide+.040,1.740,0);
  for(const k of [...P.rows.map(k=>k-.500),ends]){deck(1.360,.250,2.440,k*GAP,1);under(1.340,.110,2.440,k*GAP);for(const [x,z] of [[3.060,0],[2.300,.150],[2.300,-.150]])if(Math.abs(k)<ends-.100||Math.sign(z)!==-Math.sign(k)||!z)posts.push([P,x,k*GAP+z,x>3?.700:.560])}
  for(const z of [-wide/2+.030,wide/2-.030])posts.push([P,.800,z,.560]);
  /* goods stacked on the quay */
  const pile=new T3.Group(),shop=P.kind==='market';if(shop)for(const z of P.stalls=P.x>0?[-1.120,0,1.120]:[-.620,.700]){const a=stall(P.x>0);a.position.z=z;pile.add(a)}else if(P.kind==='yard')pile.add(works());else P.goods=[...Array(Math.min(P.stock,28))].map((_,i)=>{const u=new T3.Object3D(),row=P.n>3?7:5,k=i%row,up=Math.floor(i/row);u.position.set([.030,-.040,.050,-.030,.020][k%5]+up*.050,up*(P.kind==='oil'?.500:P.kind==='banana'?.330:.300),(k-(row-1)/2)*.660);u.rotation.y=[.050,-.070,.040,.080,-.050][k%5];u.scale.setScalar(P.kind==='oil'?1.420:P.kind==='banana'?1.180:1.220);pile.add(u);return u});pile.position.set(P.goods?.950:1.180,DECK,0);o.add(pile);P.pile=pile;
  /* the island itself */
  const sh=shed();sh.position.set(-.150,.150,-.700);sh.userData.color.set(P.kind==='yard'?0x5d6f7a:!shop?0x3c7ea6:P.x>0?0xe3ab2f:0xb8482f);if(shop)sh.scale.setScalar(1.180);if(P.goods)o.add(sh);
  PALMS.push(...P.kind==="yard"?[{P,x:-1.000,z:.620,k:.700,ry:2.600},{P,x:-.050,z:1.080,k:.720,ry:1.700}]:[{P,x:-.560,z:.320,k:.860,ry:2.800},{P,x:.020,z:1.000,k:.760,ry:1.900}]);P.edge=edge;
  land.add(o);const at=(x,z)=>[P.x+x*Math.cos(P.turn)+z*Math.sin(P.turn),P.z-x*Math.sin(P.turn)+z*Math.cos(P.turn)];P.spot=at;
  P.berths=P.rows.map(k=>{const q=at(BERTH,k*GAP);return{x:q[0],z:q[1],y:0,r:P.turn+PI}})});
land.updateMatrixWorld(true);
/* the striped cloth over each stall: tied down at the back, loose at the front, with a scalloped edge hanging from it. It feels the very same wind as the palms on its island */
const cloth=(()=>{const n=24,p=[],uv=[],ix=[],w=[],quad=(rows,cols,at)=>{const o=p.length/3;for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++){const [x,y,z,free,u=.5]=at(i/rows,j/cols);p.push(x,y,z);uv.push(u,z+.5);w.push(free)}for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){const a=o+i*(cols+1)+j,b=a+cols+1;ix.push(a,a+1,b,b,a+1,b+1)}};
  const free=x=>Math.max(0,x)**1.300;quad(8,n,(a,b)=>[-.430+a*.860,.035,b-.500,free(a)]);quad(3,n,(a,b)=>[.430+.004,.035-a*(.105+.060*Math.abs(Math.sin(b*PI*8))),b-.500,1+a*1.100]);for(const e of [0,1])quad(8,1,(a,b)=>[-.430+a*.860,.035-(e?1-b:b)*.085,e?.500:-.500,free(a)+b*.150]);
  const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(p,3));g.setAttribute('uv',new T3.Float32BufferAttribute(uv,2));g.setAttribute('loose',new T3.Float32BufferAttribute(w,1));g.setIndex(ix);g.computeVertexNormals();return g})();
for(const q of SHADES){const wind={t:{value:0},w:{value:0}},flap=(m,out)=>{m.side=T3.DoubleSide;m.onBeforeCompile=k=>{k.uniforms.wt=wind.t;k.uniforms.ww=wind.w;k.vertexShader='attribute float loose;uniform float wt,ww;\n'+k.vertexShader.replace('#include <begin_vertex>',`vec3 transformed=vec3(position);{float z=position.z*6.2831,a=.22+ww,l=loose;
      transformed.y+=l*a*(.040*sin(z*1.1-wt*1.9+position.x*5.)+.022*sin(z*2.3+wt*2.9))+a*.075*sin(3.1416*clamp(position.x+.5,0.,1.))*(.55+.45*sin(wt*1.3));
      float h=max(0.,l-1.);transformed.x+=h*a*(.075*sin(wt*2.3-z*.9)+.040*sin(wt*3.7+z*1.7)+.060*ww);transformed.y+=h*a*.030*sin(wt*2.3-z*.9+1.);${out}}`)};m.customProgramCacheKey=()=>'cloth'+(out?1:0);return m},a=new T3.Mesh(cloth,flap(new T3.MeshLambertMaterial({map:CLOTH[q.rich?1:0]}),'')),b=new T3.Mesh(cloth,flap(new T3.MeshBasicMaterial({color:NAVY}),'transformed.y-=.028;transformed.x*=1.075;transformed.z*=1.050;if(l>1.)transformed.y-=.018*(l-1.);'));
  for(const m of [a,b]){m.frustumCulled=false;m.matrixAutoUpdate=false;m.matrix.copy(q.top.matrixWorld);scene.add(m)}a.castShadow=true;a.receiveShadow=true;const at=V(0,0,0).setFromMatrixPosition(q.top.matrixWorld);q.wind=wind;q.lag=SHADES.indexOf(q)*.900;q.P=PORTS.reduce((m,P)=>Math.hypot(P.x-at.x,P.z-at.z)<Math.hypot(m.x-at.x,m.z-at.z)?P:m)}
/* five of each cargo in one draw a part; the count drawn is the stock left */
PORTS.forEach(P=>{if(!P.goods)return;P.stack=unit(P.kind,1).children.map(c=>{const q=new T3.InstancedMesh(c.geometry,c.material,P.goods.length);P.goods.forEach((u,i)=>q.setMatrixAt(i,u.matrixWorld));q.castShadow=c.castShadow;q.receiveShadow=c.receiveShadow;q.frustumCulled=false;scene.add(q);return q})});
bake(land);scene.add(land);
const NOISE=`float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){return .5*n(p)+.3*n(p*2.1+7.)+.2*n(p*4.3+3.);}`,molten={t:{value:0},w:{value:0}};
/* oil: a thick black pool that creeps and curls, with a rainbow skin where it thins towards the edge, leaking from a wreck */
const FLOTSAM=[];if(SLICK){const S=SLICK,W=S.rx*2.700,H=S.rz*4.600,m=new T3.Mesh(new T3.PlaneGeometry(W,H),new T3.ShaderMaterial({uniforms:{t:molten.t,c:{value:new T3.Vector2(S.x,S.z)},r:{value:new T3.Vector2(S.rx,S.rz)}},transparent:true,depthWrite:false,vertexShader:'varying vec2 p;void main(){vec4 q=modelMatrix*vec4(position,1.);p=q.xz;gl_Position=projectionMatrix*viewMatrix*q;}',
  fragmentShader:`precision highp float;varying vec2 p;uniform float t;uniform vec2 c,r;${NOISE}
  float body(vec2 q){vec2 e=(q-c)/r;float d=length(e);d=min(d,length((q-c-vec2(2.4,-2.3))/vec2(2.3,1.5)));d=min(d,length((q-c-vec2(-5.0,2.5))/vec2(1.5,1.0))+.12);d=min(d,length((q-c-vec2(4.7,2.9))/vec2(1.3,.9))+.15);return 1.-d+(.50)*(fb(q*.62+vec2(t*.020,-t*.014))-.5)+.10*(n(q*2.3-t*.05)-.5);}
  void main(){vec2 q=floor(p*16.)/16.+.031;float v=body(q);if(v<-.20)discard;
    vec2 w=q+vec2(fb(q*.45+t*.030),fb(q*.45+9.-t*.026))*3.6;float film=fb(w*vec2(.42,.70));float edge=1.-smoothstep(.0,.34,v);
    /* the skin: bands of colour, one after another, as the film gets thicker */
    float band=film*1.7+v*2.6+t*.015;band=floor(band*18.)/18.;vec3 bow=.5+.5*cos(6.283*(band+vec3(.02,.36,.69)));bow=mix(vec3(dot(bow,vec3(.33))),bow,.82);bow=mix(bow,vec3(.96,.93,.88),.16);
    vec3 pitch=mix(vec3(.030,.026,.052),vec3(.085,.070,.130),smoothstep(.35,.70,fb(w*.8+4.)));
    float vein=smoothstep(.060,.0,abs(film-.52))+.8*smoothstep(.040,.0,abs(film-.40));
    vec3 k=mix(pitch,bow*vec3(.92,.88,.92),clamp(edge*edge*1.05+vein*.46,0.,1.));
    float glint=step(.93,n(w*vec2(2.1,6.5)+vec2(t*.10,0.)))*step(.10,v);k=mix(k,vec3(.93,.96,1.),glint*.75);
    float rim=step(0.,v)*step(v,.050);k=mix(k,vec3(.97,.95,.86),rim*.55);
    float a=v>0.?mix(.97,.80,edge):0.;if(v<=0.){float s=step(.58,fb(w*vec2(.9,1.6)));a=s*smoothstep(-.20,0.,v)*.42;k=bow;}
    if(a<.02)discard;gl_FragColor=vec4(k,a);}`}));m.rotation.x=-PI/2;m.position.set(S.x,.0215,S.z);m.renderOrder=0;scene.add(m)}
function wreck(){const S=SLICK,hulk=bake(tanker0(0x7a4a38));hulk.scale.setScalar(1.420);hulk.position.set(S.x+2.500,-.170,S.z-2.500);hulk.rotation.set(.260,.420,.240);scene.add(hulk);FLOTSAM.push({o:hulk,y:-.170,k:0,slow:1});
  for(const [i,[x,z]] of [[-.100,-2.150],[4.600,-1.900],[-3.300,1.900],[.700,2.500],[-4.800,-.400]].entries()){const o=new T3.Group(),b=lined(DRUM,lam([0x2f6f97,0xb8432f,0x2f6f97,0xc79a2a,0xb8432f][i]),1.250,1.120,1.250);b.rotation.z=PI/2;o.add(b);o.position.set(S.x+x,.060,S.z+z);o.rotation.y=i*1.700;o.scale.setScalar(.900);scene.add(o);FLOTSAM.push({o,y:.060,k:i*1.900+1})}}
/* the volcano: a gullied cone of banded rock over jungle and black sand, rivers of fire running down it to the sea, sparks, and a tall column of smoke */
let fire=null,HILLP=null;const reek=[],SPARKS=[],EMBERS=[];if(HILL){const A=96,Rg=36,pos=[],col=[],idx=[],R=HILL.r,wob=(x,y)=>{const f=Math.sin(x*12.989+y*78.233)*43758.545;return f-Math.floor(f)},soft=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,s=u*u*(3-2*u),t=v*v*(3-2*v);return(wob(i,j)*(1-s)+wob(i+1,j)*s)*(1-t)+(wob(i,j+1)*(1-s)+wob(i+1,j+1)*s)*t},shore=a=>1+.055*Math.sin(a*3+1)+.040*Math.sin(a*7)+.020*Math.sin(a*13+2),C=k=>new T3.Color(k);
  const RUNS=[[1.720,1.020,.150],[.180,.860,.115],[3.050,.700,.100],[4.700,.560,.090]],bendy=(m,f)=>m+.170*Math.sin(f*8+m*3)+.060*Math.sin(f*21+m),gap=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));
  const tall=(f,a)=>{const lip=2.480+.170*Math.sin(a*3+.6)+.110*Math.sin(a*7+2)-.300*Math.exp(-((gap(a,1.720)/.340)**2));if(f<.150)return 1.900;if(f<.215)return 1.900+(f-.150)/.065*(lip-1.900);const u=(1-f)/.785,gully=Math.abs(Math.sin(a*7+1.300*Math.sin(a*2)+2.200*f)),run=RUNS.some(([m,e])=>f<e&&gap(a,bendy(m,f))<.150)?1:0;return f>.995?-.050:.045+(lip-.045)*u**1.620-(.210*(1-gully)**2+.090*run)*Math.sin(PI*Math.min(1,u*1.050))+(f<.930?.055*(soft(a*14,f*24)-.5):0)};
  const lands=['#241619','#3a2324','#5a3630','#7d4c37','#a06a45'].map(C),leaf=['#2f5a34','#44753a','#639447','#86b04f'].map(C),beach=['#3d3437','#574a47','#d8bd80','#efd9a0'].map(C);
  for(let i=0;i<=Rg;i++)for(let k=0;k<A;k++){const a=k/A*PI*2,f=(i/Rg)**.920,q=f*R*(f>.5?1+(shore(a)-1)*(f-.5)*2:1),y=tall(f,a),g=soft(a*9.500,f*13),e=soft(a*26,f*40);pos.push(q*Math.cos(a),y,q*Math.sin(a));let c;const gully=Math.abs(Math.sin(a*7+1.300*Math.sin(a*2)+2.200*f)),jungle=.600+.120*(g-.5)*2;
    if(f<.150)c=lands[0];else if(f<.235)c=e>.5?lands[1]:lands[0];else if(f<jungle){const strata=(y*5.500+g*1.600)%1;let t=Math.floor((f-.235)*5.200+gully*1.700+strata*1.100+(e-.5)*1.200);c=lands[clamp(t,0,4)]}else if(f<.880){c=leaf[clamp(Math.floor(e*3+gully*1.300),0,3)]}else c=beach[clamp((f>.930?2:0)+(e>.55?1:0)-(g<.300?2:0),0,3)];col.push(c.r,c.g,c.b);
    if(i<Rg){const a0=i*A+k,b0=i*A+(k+1)%A;idx.push(a0,b0,a0+A,b0,b0+A,a0+A)}}
  let g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(pos,3));g.setAttribute('color',new T3.Float32BufferAttribute(col,3));g.setIndex(idx);g=g.toNonIndexed();{const c=g.attributes.color;for(let i=0;i<c.count;i+=3)for(const j of [1,2])c.setXYZ(i+j,c.getX(i),c.getY(i),c.getZ(i))}g.computeVertexNormals();
  const o=new T3.Group(),line=new T3.Mesh(g,dark0());line.scale.set(1.032,1.025,1.032);o.add(mesh(g,new T3.MeshLambertMaterial({vertexColors:true})),line);
  /* fire: pixels of heat sliding downhill, crusted black at the sides and cooling as they go */
  const lava=(strip)=>new T3.ShaderMaterial({uniforms:{t:molten.t,w:molten.w},transparent:true,side:T3.DoubleSide,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`precision highp float;varying vec2 u;uniform float t,w;${NOISE}
    void main(){${strip?`vec2 q=vec2(floor(u.x*9.)/9.+.055,floor(u.y*34.)/34.);float side=abs(q.x-.5)*2.;float heat=1.05-.50*u.y-.55*side*side+.75*(n(vec2(q.x*4.,q.y*15.-t*(1.1+w)))-.5)+.45*(n(vec2(q.x*8.,q.y*30.-t*2.1))-.5)+w*.35;if(side>.80+.30*n(vec2(q.y*22.,q.x)))discard;`:`vec2 q=floor(u*15.)/15.;float d=length(q-.5)*2.;float heat=.95-.45*d+.80*(fb(q*5.+vec2(t*.35,-t*.22))-.45)+.35*step(.80,n(q*7.+floor(t*1.6)))+w*.4;`}
      vec3 k=heat<.18?vec3(.17,.07,.08):heat<.34?vec3(.52,.10,.06):heat<.54?vec3(.90,.24,.05):heat<.76?vec3(1.,.50,.08):heat<.98?vec3(1.,.78,.20):vec3(1.,.96,.68);gl_FragColor=vec4(k,1.);}`});
  const lake=new T3.Mesh(new T3.CircleGeometry(R*.172,20),lava(0));lake.rotation.x=-PI/2;lake.position.y=2.020;o.add(lake);
  for(const [m,end,wide] of RUNS){const p=[],uv=[],ix=[],n=46;for(let i=0;i<=n;i++){const t=i/n,f=.160+(end-.160)*t,a=bendy(m,f),w=wide*(.900+.500*Math.sin(t*9+m)*.350+.350*t)*(t>.920?1+(t-.920)*5:1);for(let j=0;j<=4;j++){const b=a+(j/4-.5)*2*w*.300/Math.max(.220,f),ff=Math.min(f,1.060),q=ff*R*(ff>.5?1+(shore(b)-1)*(ff-.5)*2:1);p.push(q*Math.cos(b),(ff>.985?.040:tall(ff,b)+.050),q*Math.sin(b));uv.push(j/4,t);if(i<n&&j<4){const k=i*5+j;ix.push(k,k+1,k+5,k+1,k+6,k+5)}}}
    const sg=new T3.BufferGeometry();sg.setAttribute('position',new T3.Float32BufferAttribute(p,3));sg.setAttribute('uv',new T3.Float32BufferAttribute(uv,2));sg.setIndex(ix);o.add(new T3.Mesh(sg,lava(1)))}
  /* jungle: clumps of trees on the lower slopes, and black rocks along the shore */
  {const spots=[],stones=[];for(let i=0;i<150&&spots.length<54;i++){const a=wob(i,3)*PI*2,f=.660+.230*wob(i,7);if(RUNS.some(([m,e])=>f<e+.040&&gap(a,bendy(m,f))<.210))continue;spots.push([a,f,.105+.085*wob(i,11)])}for(let i=0;i<15;i++){const a=wob(i,21)*PI*2;stones.push([a,.985+.070*wob(i,5),.070+.080*wob(i,9)])}
    const set=(list,geo,mats,squash)=>{const q=mats.map(m=>new T3.InstancedMesh(geo,m,list.length)),d=new T3.Object3D();q[0].castShadow=true;list.forEach(([a,f,k],i)=>{const u=f*R*(1+(shore(a)-1)*(f-.5)*2);d.position.set(u*Math.cos(a),Math.max(.040,f>.98?.040:tall(f,a))+k*.450,u*Math.sin(a));d.rotation.set(i,i*2,0);q.forEach((m,j)=>{const s=k*(j?1.230:1);d.scale.set(s,s*squash,s);d.updateMatrix();m.setMatrixAt(i,d.matrix)});if(squash>.9)q[0].setColorAt(i,leaf[1+i%3])});q.forEach(m=>o.add(m))};
    set(spots,new T3.IcosahedronGeometry(1,1),[new T3.MeshLambertMaterial({color:0xffffff}),dark0()],.950);set(stones,new T3.IcosahedronGeometry(1,0),[lam(0x4a4048),dark0()],.700)}
  o.position.set(HILL.x,0,HILL.z);scene.add(o);
  const haze=new T3.Sprite(new T3.SpriteMaterial({map:paint(32,32,g=>{const q=g.createRadialGradient(16,16,1,16,16,16);q.addColorStop(0,'#ff9a35');q.addColorStop(.350,'#a83a12');q.addColorStop(1,'#000000');g.fillStyle=q;g.fillRect(0,0,32,32)}),blending:T3.AdditiveBlending,transparent:true,depthWrite:false}));haze.position.set(HILL.x,2.300,HILL.z);haze.scale.setScalar(2.600);scene.add(haze);fire={haze,wild:0};
  const ico=new T3.IcosahedronGeometry(1,1);for(let i=0;i<16;i++){const m=new T3.Mesh(ico,new T3.MeshBasicMaterial({color:0x4b3f42,transparent:true,depthWrite:false}));scene.add(m);reek.push({m,t:i/16,a:i*2.400,k:i%3})}
  /* where the biggest river meets the sea, it steams */
  for(let i=0;i<5;i++){const m=new T3.Mesh(ico,new T3.MeshBasicMaterial({color:0xf3efe6,transparent:true,depthWrite:false})),a=bendy(1.720,1)+(i-2)*.060;scene.add(m);reek.push({m,t:i/5,a:i,sea:[HILL.x+R*1.050*Math.cos(a),HILL.z+R*1.050*Math.sin(a)]})}
  {const q=new T3.InstancedMesh(new T3.BoxGeometry(1,1,1),new T3.MeshBasicMaterial({color:0xffb52e}),18);q.frustumCulled=false;scene.add(q);fire.sparks=q;for(let i=0;i<18;i++)SPARKS.push({t:-i*.130,a:i*2.400,v:1})}
  HILLP={turn:0,edge:a=>R*shore(a),spot:(x,z)=>[HILL.x+x,HILL.z+z]};for(const [a,k] of [[.620,.620],[1.050,.560],[2.350,.660],[2.720,.560],[3.700,.640],[5.300,.620],[5.900,.560]])PALMS.push({P:HILLP,x:R*.930*Math.cos(a),z:R*.930*Math.sin(a),k,ry:a})}
/* a step the volcano has its eye on glows until the rock lands: a ring of embers with a cross of cracks */
const SCAR=(()=>{const c=sheet(34,34),g=c.getContext('2d');for(let y=0;y<34;y++)for(let x=0;x<34;x++){const u=x-16.500,v=y-16.500,d=Math.hypot(u,v),a=Math.atan2(v,u),w=1.200*Math.sin(a*5)+.800*Math.sin(a*9+1);let k=0;if(d<15.500+w*.4&&d>12.500+w*.4)k=(x+y)%5?'#ff5a14':'#ffd23a';else if(d<16.600+w*.4&&d>11.400+w*.4)k='#5a1208';else if(d<9.500&&(Math.abs(u-v+w)<2.400||Math.abs(u+v+w)<2.400))k=Math.abs(u-v+w)<1.200||Math.abs(u+v+w)<1.200?'#ffb428':'#c22a0c';if(k){g.fillStyle=k;g.fillRect(x,y,1,1)}}const t=new T3.CanvasTexture(c);t.magFilter=t.minFilter=T3.NearestFilter;t.generateMipmaps=false;return t})();
function embers(){EMBERS.splice(0).forEach(m=>{scene.remove(m);m.material.dispose()});for(const [i,at] of (HILL?G.aim:[]).entries()){const m=new T3.Mesh(new T3.PlaneGeometry(1.900,1.900),new T3.MeshBasicMaterial({map:SCAR,transparent:true,alphaTest:.1,depthWrite:false}));m.rotation.set(-PI/2,0,i*1.300);m.position.set(STEP[at].x,.050,STEP[at].z);m.renderOrder=2;m.userData.k=i*1.700;scene.add(m);EMBERS.push(m)}}
const mote=new T3.Object3D();
function smoulder(){if(SLICK&&!FLOTSAM.length)wreck();molten.t.value=(CALM?.300:1)*clock%2000;for(const {o,y,k,slow} of FLOTSAM){o.position.y=y+(slow?.018:.030)*Math.sin(clock*(slow?.900:1.700)+k);if(!slow)o.rotation.set(.120*Math.sin(clock*1.300+k),o.rotation.y,.100*Math.sin(clock*1.100+k*2))}
  if(!fire)return;const f=.5+.5*Math.sin(clock*5)*Math.sin(clock*3.100+1),w=fire.wild;molten.w.value=w;fire.haze.material.opacity=.460+.200*f+.350*w;fire.haze.scale.setScalar(2.500+.300*f+2.000*w);
  SPARKS.forEach((q,i)=>{q.t+=.016*(1+w);if(q.t>1){q.t=0;q.a=Math.random()*6.300;q.v=.600+Math.random()*.800}const t=q.t,on=t>0&&!CALM;mote.position.set(HILL.x+Math.cos(q.a)*t*q.v*(1+w),2.200+(2.200*t-2.600*t*t)*q.v*(1+.800*w),HILL.z+Math.sin(q.a)*t*q.v*(1+w));mote.scale.setScalar(on?.075*(1-t*.600):.0001);mote.updateMatrix();fire.sparks.setMatrixAt(i,mote.matrix)});fire.sparks.instanceMatrix.needsUpdate=true;
  for(const m of EMBERS){const p=.5+.5*Math.sin(clock*6+m.userData.k);m.scale.setScalar(.920+.120*p);m.material.opacity=.720+.280*p}
  for(const q of reek){const m=q.m;if(q.sea){const t=(q.t+clock*.420)%1;m.position.set(q.sea[0]+.200*t,.100+.700*t,q.sea[1]-.150*t);m.scale.setScalar(.060+.200*t);m.material.opacity=.600*Math.min(1,t*5)*(1-t);continue}
    const t=(q.t+clock*(.085+.080*w))%1,k=(.200+.720*t)*(1+.500*w);m.position.set(HILL.x+t*t*2.100+.260*t*Math.sin(clock*.6+q.a),2.150+t*2.900,HILL.z-t*.900+.220*t*Math.cos(q.a+clock*.5));m.scale.set(k,k*.860,k);m.rotation.set(q.a+clock*.25,q.a,0);const lit=Math.max(0,1-t*5);m.material.color.setRGB([.260,.420,.560][q.k]*(1-lit)+.950*lit,[.215,.365,.510][q.k]*(1-lit)+.420*lit,[.225,.360,.500][q.k]*(1-lit)+.130*lit);m.material.opacity=(CALM?.350:.620)*Math.min(1,t*8)*(1-t)}}
/* market boards: a dollar painted on old planks, standing on the island where it can be read from above */
const BOARDS=PORTS.filter(P=>P.pays).map(P=>{const W=1.120,H=.940,c=document.createElement('canvas');c.width=W*50;c.height=H*50;const g=c.getContext('2d');for(let i=0;i<4;i++){g.fillStyle=['#b77f48','#a9713b','#c08a52','#ad7741'][i];g.fillRect(0,i*H*12.500,c.width,H*12.500);g.fillStyle='rgba(70,38,14,.300)';for(let k=0;k<5;k++)g.fillRect(rnd(c.width),i*H*12.500+3+k*2,8+rnd(18),1);g.fillStyle='#5a3413';g.fillRect(0,i*H*12.500-1,c.width,2)}
  g.fillStyle='#3a2210';for(const x of [4,c.width-7])for(let i=0;i<4;i++)g.fillRect(x,i*H*12.500+4,3,3);g.save();g.translate(c.width/2,c.height/2+1);const u=3.500,rows=DOLLAR,ink=(a,f)=>{g.fillStyle=f;rows.forEach((l,y)=>[...l].forEach((q,x)=>{if(q!=='.')g.fillRect((x-l.length/2)*u-a,(y-rows.length/2)*u-a,u+a*2,u+a*2)}))};ink(2,'#24150c');ink(0,'#ffffff');g.restore();
  const t=new T3.CanvasTexture(c);t.magFilter=T3.NearestFilter;const wood=lam(0x7a4c25),face=new T3.MeshLambertMaterial({map:t}),o=new T3.Group(),lean=new T3.Group(),b=lined(new T3.BoxGeometry(W,H,.070),[wood,wood,wood,wood,face,wood],1+.120/W,1+.120/H,1.500);lean.add(b);lean.rotation.x=-1.020;lean.position.y=.620;o.add(lean);for(const x of [-W*.360,W*.360]){const q=lined(new T3.CylinderGeometry(.045,.050,.620,6),wood,1.700,1.050,1.700);q.position.set(x,.300,-.120);o.add(q)}
  const [x,z]=CHART.id!=='bermuda'?P.spot(-.250,-.520):P.x>0?[P.x+.420,P.z-.060]:[P.x+.250,P.z+.420];o.position.set(x,.080,z);scene.add(o);return o});
{/* a claw hammer in chunky blocks, leaning so it can be read from above */for(const P of PORTS.filter(P=>P.kind==='yard')){const o=new T3.Group(),lean=new T3.Group(),h=new T3.Group(),add=(w,t,d,c,x,y)=>{const q=lined(new T3.BoxGeometry(w,t,d),lam(c),1+.110/w,1+.110/t,1+.110/d);q.position.set(x,y,0);h.add(q)};
  add(.150,.300,.150,0x8a4f22,0,-.420);add(.150,.300,.150,0xb9793a,0,-.130);add(.200,.150,.200,0x5b3517,0,.080);add(.360,.260,.260,0x9fb0b8,0,.270);add(.150,.350,.350,0xc9d4d8,-.250,.270);add(.150,.200,.260,0x7d8f98,.250,.300);add(.130,.130,.260,0x7d8f98,.375,.215);
  h.rotation.z=-.620;lean.add(h);lean.rotation.x=-1.000;lean.position.y=.560;o.add(lean);const [x,z]=P.spot(-.330,-.330);o.position.set(x,.080,z);o.scale.setScalar(1.120);scene.add(o);BOARDS.push(o)}}
/* palms: they nod in the breeze, and thrash when a storm is close or the monsoon is on */
const WOODS=[[TRUNK,bark,1],[LEAFA,green[0],1],[LEAFB,green[1],1],[LEAFK,inkM,0]].map(([g,m,c])=>{const q=new T3.InstancedMesh(g,m,PALMS.length);q.castShadow=!!c;q.receiveShadow=!!c;q.frustumCulled=false;scene.add(q);return q}),
  M4=()=>new T3.Matrix4(),bend=M4(),stem=M4(),head=M4(),leaf=M4(),low=M4().makeTranslation(0,-.170,0),axis=V(0,0,0),nodding=new T3.Quaternion(),eul=new T3.Euler(),ONE=V(1,1,1);
PALMS.forEach((p,i)=>{const [x,z]=p.P.spot(p.x,p.z);p.wx=x;p.wz=z;p.t=i*1.700;p.gale=0;p.base=new T3.Matrix4().compose(V(0,0,0),new T3.Quaternion().setFromAxisAngle(V(0,1,0),p.P.turn+p.ry),V(p.k,p.k,p.k));p.crown=M4().makeTranslation(.440,.960,0)});
let roar=0;function breeze(dt){let most=0;PALMS.forEach((p,i)=>{let near=0,a=-.500;for(const e of EYE)if(e.visible){const x=p.wx-e.position.x,z=p.wz-e.position.z,n=clamp(1-(Math.hypot(x,z)-1.800)/4.600,0,1);if(n>near){near=n;a=Math.atan2(z,x)+1.050}}
    const want=Math.max(near,dusk.value*.700);most=Math.max(most,near);p.gale+=(want-p.gale)*Math.min(1,dt*1.600);const w=p.gale;p.t+=dt*(1.150+4.600*w);p.a=(p.a??a)+Math.atan2(Math.sin(a-(p.a??a)),Math.cos(a-(p.a??a)))*Math.min(1,dt*1.500);
    const lean=.030+.032*Math.sin(p.t)+w*(.150+.090*Math.sin(p.t*1.370+1)+.050*Math.sin(p.t*2.900));axis.set(Math.sin(p.a),0,-Math.cos(p.a));nodding.setFromAxisAngle(axis,lean);bend.compose(V(p.wx,.160,p.wz),nodding,ONE);stem.multiplyMatrices(bend,p.base);
    head.multiplyMatrices(stem,p.crown);eul.set(Math.sin(p.t*1.900+2)*(.025+.110*w),Math.sin(p.t*1.270)*(.050+.200*w),Math.sin(p.t*2.300)*(.030+.130*w));leaf.makeRotationFromEuler(eul);head.multiply(leaf);
    WOODS[0].setMatrixAt(i,stem);WOODS[1].setMatrixAt(i,head);WOODS[2].setMatrixAt(i,head);leaf.multiplyMatrices(head,low);WOODS[3].setMatrixAt(i,leaf)});for(const q of WOODS)q.instanceMatrix.needsUpdate=true;for(const q of SHADES){const p=q.palm??=PALMS.find(p=>p.P===q.P)||PALMS[0],leafy=blown.length?.250:0;q.wind.t.value=CALM?0:p.t+q.lag;q.wind.w.value+=(p.gale+leafy+.100+.100*Math.sin(p.t*.310)-q.wind.w.value)*Math.min(1,dt*3)}
  roar+=(Math.max(most*.700,dusk.value)-roar)*Math.min(1,dt*1.200);swayT.value+=dt*(CALM?.250:1+.900*dusk.value);EYE.forEach((e,i)=>EDDIES[i].set(e.position.x,e.position.z,e.visible?.550+.450*dusk.value:0));candles();flap();smoulder();tide.value+=dt*(.170+.260*roar);chop.value=roar}
/* tiki torches: a bamboo pole, a woven basket and a lick of fire. Every island has one or two, never quite in the same place */
const WICKS=[],FLAMES=[['....r....','....r....','...ror...','...roo...','..rooor..','..royor..','.royyyor.','.royyyor.','.roywyor.','..oywyo..','...yyy...'],['...r.....','...rr....','..roor...','..rooor..','..royor..','.royyor..','.royyyor.','.roywyor.','.roywyor.','..oywyo..','...yyy...'],['.....r...','....rr...','...roor..','..rooor..','..royor..','..royyor.','.royyyor.','.roywyor.','.roywyor.','..oywyo..','...yyy...']].map(m=>{const c=sheet(9,11),g=c.getContext('2d');m.forEach((l,y)=>[...l].forEach((q,x)=>{if(q!=='.'){g.fillStyle={r:'#d8391a',o:'#ff8a22',y:'#ffd23c',w:'#fffbe0'}[q];g.fillRect(x,y,1,1)}}));const t=new T3.CanvasTexture(c);t.magFilter=t.minFilter=T3.NearestFilter;t.generateMipmaps=false;return t}),HAZE=paint(32,32,g=>{const q=g.createRadialGradient(16,16,1,16,16,16);q.addColorStop(0,'#ffb347');q.addColorStop(.300,'#a8541a');q.addColorStop(1,'#000000');g.fillStyle=q;g.fillRect(0,0,32,32)});
{const sticks=new T3.Group(),bamboo=lam(0xd2a558),knot=lam(0x8a5f28),weave=lam(0x9a5f2c),band=lam(0xe0b468),coal=lam(0x2a1710),places=[[.500,-1.270],[-1.130,-.260],[-.700,1.120],[.560,.420],[-.780,-1.120]];
  PORTS.forEach((P,n)=>{const seed=n*3+MAPS.indexOf(CHART)*2,two=(n*5+MAPS.indexOf(CHART)*3)%3!==0;for(const k of two?[0,1]:[0]){const [lx,lz]=places[(seed+k*2)%5],[x,z]=P.spot(lx,lz),h=.560+.150*((seed*7+k*3)%4)/3,a=seed*1.900+k*2.300,lean=.090+.050*((seed+k)%3),o=new T3.Group(),add=(m,y)=>{m.position.y=y;o.add(m)};
    add(lined(new T3.CylinderGeometry(.030,.036,h,6),bamboo,1.900,1.030,1.900),h/2);for(const f of [.330,.660])add(mesh(new T3.CylinderGeometry(.042,.042,.026,6),knot),h*f);add(lined(new T3.CylinderGeometry(.112,.052,.170,8),weave,1.300,1.180,1.300),h+.050);for(const [y,q] of [[.010,.078],[.070,.100],[.125,.119]])add(mesh(new T3.CylinderGeometry(q,q-.010,.024,8),band),h+y);add(mesh(new T3.CylinderGeometry(.086,.086,.020,8),coal),h+.138);
    o.position.set(x,.100,z);o.rotation.set(lean*Math.sin(a),a,lean*Math.cos(a));sticks.add(o);o.updateMatrixWorld(true);const tip=o.localToWorld(V(0,h+.120,0)),f=new T3.Sprite(new T3.SpriteMaterial({map:FLAMES[0],alphaTest:.500})),glow=new T3.Sprite(new T3.SpriteMaterial({map:HAZE,blending:T3.AdditiveBlending,transparent:true,depthWrite:false}));f.center.set(.5,0);f.position.copy(tip);glow.position.copy(tip).add(V(0,.120,0));scene.add(f,glow);WICKS.push({f,h:glow,k:WICKS.length*2.700})}});
  bake(sticks);scene.add(sticks)}
/* beachcombing: on some islands, never the same ones twice running, one tiny starfish or one tiny blue shell lies on the sand */
const FINDS=(()=>{const o=new T3.Group(),flat=(pts,h,c,k=1.260)=>{const s=new T3.Shape();pts.forEach(([x,y],i)=>s[i?'lineTo':'moveTo'](x,y));const g=new T3.ExtrudeGeometry(s,{depth:h,bevelEnabled:false});g.rotateX(-PI/2);return lined(g,lam(c),k,1.100,k)},
    star=()=>{const q=new T3.Group();q.add(flat([...Array(10)].map((_,i)=>{const a=i/10*2*PI,r=i%2?.052:.125;return[r*Math.cos(a),r*Math.sin(a)]}),.036,0xf0704a));const dot=mesh(new T3.CylinderGeometry(.024,.030,.016,5),lam(0xffb08a),false);dot.position.y=.042;q.add(dot);return q},
    shell=()=>{const q=new T3.Group(),fan=[[-.030,-.075],[.030,-.075]];for(let i=0;i<=6;i++){const a=(-.150+1.300*i/6)*PI,r=i%2?.098:.110;fan.push([r*Math.cos(a),.010+r*Math.sin(a)])}q.add(flat(fan,.040,0x4f9be0));for(const a of [-.620,0,.620]){const l=mesh(new T3.BoxGeometry(.016,.012,.125),lam(0xcfe8ff),false);l.position.set(.045*Math.sin(a),.046,-.022-.012*Math.cos(a));l.rotation.y=-a;q.add(l)}return q},
    put=[];
  /* what stands on an island hides the sand behind it, further from the eye the taller it is: each thing as a round patch of ground that cannot be seen, [x, z, how wide] */
  const hides=P=>{const all=[],lean=.546,tall=(x,z,h,r)=>all.push([x-(SIDE?lean*h:0),z-(SIDE?0:lean*h),r]),on=(x,z,h,r)=>{const [u,v]=P.spot(x,z);tall(u,v,h,r)};
    if(P.goods){on(-.150,-.700,.450,.680);on(-.150,-.700,.900,.350);on(.300,-1.100,.300,.200)}if(P.kind==='yard')for(const h of [.200,.560,.850])on(-.330,-.330,h,.420);if(P.pays)for(const b of BOARDS)if(Math.hypot(b.position.x-P.x,b.position.z-P.z)<1.500)for(const h of [.100,.450,.850])for(const k of [-.300,0,.300])tall(b.position.x+(SIDE?0:k),b.position.z+(SIDE?k:0),h,.360);
    for(const f of WICKS)if(Math.hypot(f.f.position.x-P.x,f.f.position.z-P.z)<2)for(const h of [0,.300,.600,.900])tall(f.f.position.x,f.f.position.z,h,.130);
    for(const p of PALMS)if(p.P===P){const [x,z]=P.spot(p.x,p.z),a=P.turn+p.ry;tall(x+.440*p.k*Math.cos(a),z-.440*p.k*Math.sin(a),.120+.960*p.k,.780*p.k);on(p.x,p.z,.200,.120)}
    for(let z=-P.n*GAP/2;z<=P.n*GAP/2+.010;z+=.350)for(let h=.370;h<=Math.max(1.150,.400+.500*Math.ceil(P.stock/(P.n>3?7:5)));h+=.300)on(1.180,z,h,.520);return all};
  const order=PORTS.map(P=>[Math.random(),P]).sort((a,b)=>a[0]-b[0]).map(q=>q[1]),many=Math.max(1,Math.round(PORTS.length*(.400+.250*Math.random())));
  for(const P of order){if(put.length>=many)break;const all=hides(P),good=[];for(let i=0;i<120;i++){const a=i/60*2*PI,f=i<60?.840:.740,x=P.edge(a)*f*Math.cos(a),z=P.edge(a)*f*Math.sin(a),[X,Z]=P.spot(x,z);if(x<.600)good.push([Math.min(...all.map(([u,v,r])=>Math.hypot(X-u,Z-v)-r)),x,z,X,Z])}
    good.sort((a,b)=>b[0]-a[0]);if(good[0][0]<.100)continue;const best=good.filter(q=>q[0]>=.100).slice(0,12),[,x,z,X,Z]=best[rnd(best.length)],kind=Math.random()<.5?'star':'shell',q=kind==='star'?star():shell();
    q.position.set(X,.112+.130*Math.exp(-((x+.450)**2+z*z)/.900),Z);q.rotation.set(0,Math.random()*2*PI,0);q.scale.setScalar(1.100);o.add(q);put.push({kind,P,x:X,z:Z})}
  if(put.length){bake(o);scene.add(o)}return Object.assign(put,{o})})();
function candles(){const dark=dusk.value;for(const {f,h,k} of WICKS){const c=CALM?0:.5*Math.sin(clock*7.300+k)+.3*Math.sin(clock*13.100+k*2.300)+.2*Math.sin(clock*23+k*.700);f.material.map=FLAMES[CALM?0:Math.floor(clock*8+k)%3];f.scale.set(.300*(1-.060*c),.390*(1+.170*c),1);f.center.x=.5+.050*c;h.material.opacity=(.340+.300*dark)*(1+.240*c);h.scale.setScalar((1.150+.650*dark)*(1+.060*c))}}
/* the tide: small waves run up every beach, one behind another, and fade out on the sand */
const tide={value:0},chop={value:0};{const pos=[],at=[],idx=[],A=72;[...PORTS,...HILLP?[HILLP]:[]].forEach((P,n)=>{const v0=pos.length/3;for(let k=0;k<=A;k++){const a=k/A*PI*2,q=P.edge(a);for(const [f,u] of [[.940,0],[1.340,1]]){const [x,z]=P.spot(q*f*Math.cos(a),q*f*Math.sin(a));pos.push(x,.040,z);at.push(u,a,n)}}for(let k=0;k<A;k++){const a=v0+k*2;idx.push(a,a+2,a+1,a+1,a+2,a+3)}});
  const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(pos,3));g.setAttribute('at',new T3.Float32BufferAttribute(at,3));g.setIndex(idx);
  const m=new T3.Mesh(g,new T3.ShaderMaterial({transparent:true,depthWrite:false,side:T3.DoubleSide,uniforms:{t:tide,c:chop},vertexShader:'attribute vec3 at;varying vec3 q;void main(){q=at;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec3 q;uniform float t,c;void main(){float a=0.,wob=.050*sin(q.y*5.+q.z*2.+t*5.)+.035*sin(q.y*11.-t*7.+q.z);
      for(float i=0.;i<3.;i++){float u=fract(t+i/3.+q.z*.37+.050*sin(q.y*2.+q.z)),p=1.02-.93*u*(1.25-.25*u)+wob,life=smoothstep(0.,.22,u)*(1.-smoothstep(.80,1.,u)),d=q.x-p;
        float gap=step(-.55-.4*c,sin(q.y*7.+i*4.+q.z*3.)+.6*sin(q.y*17.+i));a=max(a,life*gap*(step(abs(d),.045+.022*u+.020*c)*(.50+.25*c)));a=max(a,life*step(0.,d)*step(d,.20)*.16);}
      float wet=.10+.050*sin(t*6.283*3.+q.z)+wob*.6;a=max(a,step(q.x,wet)*.34);if(a<.02)discard;gl_FragColor=vec4(1.,.995,.95,a);}`}));m.frustumCulled=false;m.renderOrder=1;scene.add(m)}
/* all the piles in two draws */
{const body=new T3.InstancedMesh(new T3.CylinderGeometry(.088,.096,1,8),[lam(0x7a4c25),lam(0xf3dfae),lam(0x7a4c25)],posts.length),line=new T3.InstancedMesh(new T3.CylinderGeometry(.128,.136,1.050,8),dark,posts.length),d=new T3.Object3D();body.castShadow=true;body.frustumCulled=line.frustumCulled=false;posts.forEach(([P,x,z,h],i)=>{const q=P.spot(x,z);d.position.set(q[0],h/2-.050,q[1]);d.scale.set(1,h,1);d.updateMatrix();body.setMatrixAt(i,d.matrix);line.setMatrixAt(i,d.matrix)});scene.add(body,line)}

const roof=(o,tint,l,w,x,y,tilt=0)=>{const q=mesh(new T3.BoxGeometry(l,.050,w),lam(tint));q.position.set(x,y,0);q.rotation.z=tilt;o.add(q)};
const SHAPE={'':[boat0,.080,.310,1.160,1.020],t:[tanker0,.050,.345,1.230,1.130],f:[speed0,.090,.265,1.260,.980]};
function makeBoat(tint,ghost,k=''){const [make,x,y,sx,sz]=SHAPE[k],o=mould((ghost?'g':'b')+k+tint,()=>make(tint,ghost));if(ghost)o.children.forEach(c=>{c.material=c.material.clone();c.renderOrder=5});
  else{const c=new T3.Group(),hl=new T3.Mesh(haloG,haloM);hl.rotation.x=-PI/2;hl.position.y=.030;hl.visible=false;hl.scale.set(sx,sz,1);c.position.set(x,y,0);/* everything that rides on the water hangs from one frame, so a ship can fidget without losing its place */const body=new T3.Group();body.add(...o.children.slice(),c);o.add(hl,body);o.halo=hl;o.cargo=c;o.body=body;o.fuss=0;o.afloat=1;o.toil=o.work=0;/* how far it is pushed down, rolled and pitched off its rest, and how fast each is moving */o.sway=[0,0,0,0,0,0];o.rotation.order='YXZ'}return o}
/* small things that make a hull a ship. All of it is baked into the one model, so it costs nothing to draw */
const shade=(c,k)=>new T3.Color(c).multiplyScalar(k).getHex(),IRON=0x5d6d78,GLASS=0x24506e,SOLE=0x5a3a24;
/* half the hull's width at x along it, h of the way up its side */
const flank=(path,L,B)=>{const s=new T3.Shape();path(s,L,B);const pts=s.getPoints(10).filter(q=>q.y>=0);return(x,h)=>{const k=.860+.140*h,x0=x/k;let best=0;for(let i=1;i<pts.length;i++){const a=pts[i-1],c=pts[i];if((a.x-x0)*(c.x-x0)<=0&&a.x!==c.x)best=Math.max(best,a.y+(c.y-a.y)*(x0-a.x)/(c.x-a.x))}return best*(.730+.270*h)}};
function trim(o,tint,{path,L,B,D,bay,sole,house,ports,holes}){const box=(x,y,z,l,h,w,c,tilt=0)=>{const q=mesh(new T3.BoxGeometry(l,h,w),lam(c),false);q.position.set(x,y,z);q.rotation.z=tilt;o.add(q);return q},rod=(x,y,z,k,h,c,rx=0,rz=0,n=8)=>{const q=mesh(new T3.CylinderGeometry(k,k,h,n),lam(c),false);q.position.set(x,y,z);q.rotation.set(rx,0,rz);o.add(q);return q},wide=flank(path,L,B);
  /* the wet part of the hull, darker, with a pale line painted round the top of it */
  const band=(lo,hi,c,out)=>{const u=new T3.Shape();path(u,L,B);const g=new T3.ExtrudeGeometry(u,{depth:1,bevelEnabled:false,curveSegments:4});g.rotateX(-PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++){const h=p.getY(i)<.5?lo:hi;p.setXYZ(i,p.getX(i)*(.860+.140*h)*out,h*D,p.getZ(i)*(.730+.270*h)*out)}g.computeVertexNormals();o.add(mesh(g,lam(c),false))};band(0,.300,shade(tint,.420),1.020);band(.300,.390,0xfff0cf,1.024);
  /* the hold: a sunken floor of dark planks inside a raised rim */
  const [x0,x1,w]=bay,l=x1-x0,mid=(x0+x1)/2;box(mid,sole-.009,0,l,.018,w*2,SOLE);for(let i=1;i<6;i++)box(x0+l*i/6,sole+.001,0,.014,.004,w*2,shade(SOLE,.550));for(const z of [-1,1])box(mid,sole+.014,z*(w+.018),l+.072,.064,.036,shade(tint,.640));for(const x of [x0-.018,x1+.018])box(x,sole+.014,0,.036,.064,w*2+.036,shade(tint,.640));
  /* scuppers along the side to let the water out, each with its stain, and portholes toward the bow */
  for(const z of [-1,1]){for(const x of holes){const at=wide(x,.780);box(x,D*.780,z*(at+.004),.075,.040,.020,0x0c1a28);box(x,D*.560,z*(wide(x,.560)+.003),.026,.070,.012,shade(tint,.620))}for(const x of ports){const at=wide(x,.700);rod(x,D*.740,z*(at+.004),.047,.020,0x16293a,PI/2);rod(x,D*.740,z*(at+.010),.028,.020,0xffe9a6,PI/2)}}
  /* the wheelhouse: glass across the front and round the sides, a door aft, a darker foot */
  const [hx,hy,hl,hh,hw,lean=0]=house,fx=hx+hl/2;for(const z of [-1,1]){box(hx+hl*.170,hy+hh*.160,z*(hw/2+.004),hl*.420,hh*.340,.012,GLASS,lean);box(hx-hl*.270,hy-hh*.060,z*(hw/2+.005),hl*.300,hh*.700,.014,0x7b4a26,lean);rod(hx-hl*.180,hy-hh*.080,z*(hw/2+.014),.010,.012,0xffd238,PI/2)}
  for(let i=0;i<3;i++)box(fx+.004-lean*hh*.160,hy+hh*.180,(i-1)*hw*.300,.014,hh*.360,hw*.240,i===1?0x3a7596:GLASS,lean);box(hx,hy-hh*.440,0,hl+.016,hh*.120,hw+.016,shade(tint,.600),lean);
  /* the foredeck: a winch, two bollards, and an anchor either side of the bow */
  const bow=L*.360,up=D+Math.max(0,bow-L*.250)*.260;box(bow,up+.022,0,.085,.055,.120,IRON);rod(bow,up+.050,0,.026,.150,0x2b3a45,PI/2);for(const z of [-1,1]){rod(bow-.120,up+.020,z*.130,.022,.070,0x1b2b38);const at=wide(L*.390,.800);box(L*.390,D*.820,z*(at+.010),.030,.095,.020,0x1b2b38);box(L*.390,D*.700,z*(at+.004),.085,.026,.022,0x1b2b38)}
  return{box,rod}}
/* a speedster: a lean, low hull with a knife of a bow, a white flash down the deck, and everything raked back */
function speed0(tint,ghost){const o=new T3.Group(),mt=c=>ghost?new T3.MeshBasicMaterial({color:c,transparent:true,opacity:.62,depthWrite:false}):lam(c),add=(g,m,a,b,c,tilt,...k)=>{const q=ghost||!k.length?new T3.Mesh(g,m):lined(g,m,...k);if(!ghost&&!k.length){q.castShadow=true;q.receiveShadow=true}q.position.set(a,b,c);q.rotation.z=tilt;o.add(q)};
  const s=new T3.Shape();s.moveTo(-.840,-.190);s.lineTo(-.840,.190);s.quadraticCurveTo(-.790,.275,-.560,.275);s.lineTo(.150,.265);s.quadraticCurveTo(.560,.195,1.000,0);s.quadraticCurveTo(.560,-.195,.150,-.265);s.lineTo(-.560,-.275);s.quadraticCurveTo(-.790,-.275,-.840,-.190);
  const g=new T3.ExtrudeGeometry(s,{depth:.230,bevelEnabled:false,curveSegments:5});g.rotateX(-PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++)if(p.getY(i)<.01){p.setX(i,p.getX(i)*.840);p.setZ(i,p.getZ(i)*.660)}else p.setY(i,.230+Math.max(0,p.getX(i)-.350)*.200);g.computeVertexNormals();
  add(g,mt(tint),0,0,0,0,1.090,1.240,1.280);add(new T3.BoxGeometry(.240,.180,.320),mt(0xfff6dc),-.600,.300,0,.200,1.200,1.160,1.240);if(!ghost)roof(o,tint,.260,.345,-.580,.400,.200);add(new T3.CylinderGeometry(.062,.078,.260,8),mt(ghost?tint:NAVY),-.705,.460,0,.520,1.300,1.080,1.300);
  if(!ghost){add(new T3.BoxGeometry(.300,.020,.085),mt(0xfff6dc),.800,.330,0,.200);add(new T3.BoxGeometry(.040,.200,.440),mt(tint),-.830,.320,0,.250,1.700,1.140,1.140);
    const box=(x,y,z,l,h,w,c,tl=0)=>{const q=mesh(new T3.BoxGeometry(l,h,w),lam(c),false);q.position.set(x,y,z);q.rotation.z=tl;o.add(q)},rod=(x,y,z,k,h,c,rx=0,rz=0)=>{const q=mesh(new T3.CylinderGeometry(k,k,h,8),lam(c),false);q.position.set(x,y,z);q.rotation.set(rx,0,rz);o.add(q)},rim=shade(tint,.640);
    box(.060,.250,0,.980,.026,.330,SOLE);for(let i=1;i<6;i++)box(-.430+.980*i/6,.264,0,.014,.004,.330,shade(SOLE,.550));for(const z of [-1,1]){box(.060,.270,z*.180,1.040,.056,.030,rim);for(const x of [-.460,-.260,-.060,.120]){box(x,.170,z*.256,.075,.034,.024,0x0c1a28)}box(-.560,.330,z*.164,.110,.070,.012,GLASS,.200);box(-.660,.295,z*.165,.065,.120,.012,0x7b4a26,.200);rod(-.800,.330,z*.110,.022,.200,0xa9b8c0,0,PI/2-.250)}for(const x of [-.440,.565])box(x,.270,0,.030,.056,.390,rim);
    for(let i=0;i<3;i++)box(-.484,.330,(i-1)*.098,.014,.075,.078,i===1?0x3a7596:GLASS,.200);rod(-.720,.505,0,.074,.050,0xfff0cf,0,.520);rod(-.560,.430,.110,.010,.180,0x2b3a45,0,-.300)}return o}
/* a tanker: long, low and flat, with its bridge right aft */
const tankG=hullOf(shipPath,1.780,.690,.290,.500);
function tanker0(tint,ghost){const o=new T3.Group(),mt=c=>ghost?new T3.MeshBasicMaterial({color:c,transparent:true,opacity:.62,depthWrite:false}):lam(c),add=(g,m,a,b,c,...k)=>{const q=ghost?new T3.Mesh(g,m):k.length?lined(g,m,...k):mesh(g,m);q.position.set(a,b,c);o.add(q)};
  add(tankG,mt(tint),0,0,0,1.090,1.200,1.230);add(new T3.BoxGeometry(.230,.330,.460),mt(0xfff6dc),-.720,.440,0,1.240,1.100,1.180);if(!ghost)roof(o,tint,.260,.490,-.720,.620);add(new T3.CylinderGeometry(.080,.090,.260,8),mt(ghost?tint:NAVY),-.740,.720,0,1.260,1.080,1.260);
  if(!ghost){add(new T3.BoxGeometry(1.240,.030,.500),mt(0x8f4a34),.050,.305,0);add(new T3.BoxGeometry(1.220,.050,.040),mt(0xe9dcc0),.050,.335,0);
    const {box,rod}=trim(o,tint,{path:shipPath,L:1.780,B:.690,D:.290,bay:[-.560,.490,.250],sole:.322,house:[-.720,.440,.230,.330,.460],ports:[.440,.580],holes:[-.480,-.260,-.040,.160]});
    /* the pipework: a main down the middle, branches to each side, and a valve wheel at every joint */
    rod(-.035,.345,0,.024,1.020,0xe9dcc0,0,PI/2);for(const x of [-.420,-.035,.360]){rod(x,.345,0,.018,.440,0xc9b98f,PI/2);for(const z of [-.200,.200]){rod(x,.372,z,.030,.030,0xd8412f)}}
    for(let i=0;i<3;i++)box(-.600,.400,(i-1)*.135,.012,.055,.085,GLASS);rod(-.740,.770,0,.0865,.055,0xfff0cf);rod(-.740,.855,0,.092,.022,0x07131f);rod(-.800,.700,.130,.017,.260,0xa9b8c0);rod(-.660,.740,-.140,.012,.300,0x2b3a45);box(-.660,.900,-.140,.034,.034,.034,0xffd238)}return o}
function boat0(tint,ghost){const o=new T3.Group(),mt=c=>ghost?new T3.MeshBasicMaterial({color:c,transparent:true,opacity:.62,depthWrite:false}):lam(c),add=(g,m,a,b,c,...k)=>{const q=ghost?new T3.Mesh(g,m):lined(g,m,...k);q.position.set(a,b,c);o.add(q)};
  add(hullG,mt(tint),0,0,0,1.110,1.200,1.260);add(new T3.BoxGeometry(.260,.240,.360),mt(0xfff6dc),-.655,.420,0,1.230,1.120,1.220);if(!ghost)roof(o,tint,.290,.390,-.655,.555);add(new T3.CylinderGeometry(.085,.095,.300,8),mt(ghost?tint:NAVY),-.670,.680,0,1.250,1.080,1.250);
  if(!ghost){const {box,rod}=trim(o,tint,{path:shipPath,L:1.660,B:.590,D:.300,bay:[-.455,.530,.205],sole:.312,house:[-.655,.420,.260,.240,.360],ports:[.400,.530],holes:[-.420,-.200,.020,.220]});
    rod(-.670,.735,0,.0925,.060,0xfff0cf);rod(-.670,.835,0,.0975,.022,0x07131f);/* a steam pipe beside the funnel, a vent, a mast with its lamp, a lifebelt */rod(-.755,.690,.085,.017,.260,0xa9b8c0);rod(-.755,.690,-.085,.017,.200,0xa9b8c0);rod(-.560,.700,.105,.012,.260,0x2b3a45);box(-.560,.835,.105,.034,.034,.034,0xffd238);box(-.575,.595,-.105,.070,.040,.070,IRON);const belt=mesh(new T3.TorusGeometry(.042,.016,5,10),lam(0xff7a3c),false);belt.position.set(-.655,.590,-.010);belt.rotation.x=PI/2;belt.position.x=-.560;o.add(belt)}
  return o}
/* now and then a leaf or two goes tumbling across the whole screen on the wind, its shadow running over the sea beneath */
const LEAVES=(()=>{const p=[],tone=[];let lit=1;const add=(...v)=>v.forEach(q=>{p.push(...q);tone.push(lit,lit,lit)}),rib=[[-.500,.020,0],[-.200,0,0],[.150,0,0],[.500,.060,0]];for(const k of [-1,1]){lit=k<0?1:.720;const side=[[-.500,.020,0],[-.220,.110,k*.200],[.120,.120,k*.215],[.500,.060,0]];for(let i=0;i<3;i++)add(rib[i],side[i],side[i+1],rib[i],side[i+1],rib[i+1])}lit=.450;add([-.480,.020,-.030],[-.480,.020,.030],[-.760,.070,0]);
  const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(p,3));g.setAttribute('color',new T3.Float32BufferAttribute(tone,3));const q=new T3.InstancedMesh(g,new T3.MeshBasicMaterial({side:T3.DoubleSide,vertexColors:true}),4);q.castShadow=true;q.frustumCulled=false;q.visible=false;scene.add(q);return q})(),
  TINTS=['#b4d458','#86b545','#f0bb48','#dd8a3a'].map(c=>new T3.Color(c)),blown=[];let nextLeaf=6;
const shoreOf=(x,y,h)=>{const o=V(x,y,.5).unproject(cam).sub(cam.position);return cam.position.clone().addScaledVector(o,(h-cam.position.y)/o.y)};
function gust(dt){if(clock>nextLeaf&&!blown.length){nextLeaf=clock+10+Math.random()*10;const y=-.550+Math.random()*1.200,n=1+rnd(3);for(let i=0;i<n;i++){const h=2.300+Math.random()*1.200,a=shoreOf(-1.150,y+(Math.random()-.5)*.300,h),b=shoreOf(1.150,y+(Math.random()-.5)*.900,h);LEAVES.setColorAt(i,TINTS[rnd(4)]);blown.push({i,a,b,t:-i*(.090+Math.random()*.120),v:.150+Math.random()*.050,p:Math.random()*6,k:.560+Math.random()*.150})}LEAVES.instanceColor.needsUpdate=true;if(board&&awake)play('rustle')}
  if(!blown.length)return;LEAVES.visible=true;for(let i=0;i<4;i++){whiff.position.set(0,-9,0);whiff.scale.setScalar(.0001);whiff.updateMatrix();LEAVES.setMatrixAt(i,whiff.matrix)}
  for(const l of blown){/* it hurries, hangs, dips and loops: never a straight line */l.t+=dt*l.v*(1+.550*Math.sin(l.t*13+l.p)+1.200*dusk.value);if(l.t<=0)continue;const t=l.t,w=t*15+l.p,o=.550*Math.sin(w*.700)+.320*Math.sin(w*1.700);whiff.position.lerpVectors(l.a,l.b,t);whiff.position.x+=Math.sin(yaw)*o+.220*Math.cos(w*1.300);whiff.position.z+=Math.cos(yaw)*o+.220*Math.sin(w*1.300);whiff.position.y+=.450*Math.sin(w*.900);whiff.rotation.set(.950*Math.sin(w*.900),w*.800+l.p,.800*Math.sin(w*1.100));whiff.scale.setScalar(l.k);whiff.updateMatrix();LEAVES.setMatrixAt(l.i,whiff.matrix)}
  for(let i=blown.length;i--;)if(blown[i].t>=1)blown.splice(i,1);LEAVES.instanceMatrix.needsUpdate=true;if(!blown.length)LEAVES.visible=false}
/* a wisp of smoke from every funnel: a few pale puffs that swell, drift off on the wind and are gone */
const PUFFS=12,smokes=new T3.InstancedMesh(new T3.IcosahedronGeometry(1,0),new T3.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.820,depthWrite:false}),12*PUFFS),puffs=[...Array(12*PUFFS)].map((_,i)=>({t:-(i%PUFFS)/PUFFS-Math.floor(i/PUFFS)*.137%1,x:0,y:0,z:0,k:.8+Math.random()*.4,d:0})),CLEAN=new T3.Color('#f6f1e4'),SOOT=new T3.Color('#4a433f'),TAR=new T3.Color('#0d0b0c'),FUG=new T3.Color('#2b2728'),haze=new T3.Color();for(let i=0;i<12*PUFFS;i++)smokes.setColorAt(i,CLEAN);smokes.frustumCulled=false;scene.add(smokes);
/* how each kind of ship carries itself. pace: how long a step or a berthing takes; hop: how high it leaps; give: how far it squashes; nod: how much its bow swings; wash: the water it throws; spring: how quickly it rights itself.
   b is a tanker with a speedster's engines */
const GAITS={'':{pace:1,hop:1,give:1,nod:1,wash:.750,spring:1},t:{pace:1.500,hop:.420,give:.500,nod:.450,wash:1.250,spring:.420},f:{pace:.680,hop:.860,give:.700,nod:1.350,wash:.480,spring:1.700},b:{pace:1.150,hop:.520,give:.550,nod:.600,wash:1.150,spring:.550}},gait=b=>GAITS[b.tank&&b.fast?'b':kit(b)],
  /* its horn, its engine under strain, and its engine on the move */VOICES={'':['toot','chug'],t:['bellow','throb','growl'],f:['beep','rev','zip']},noise=(b,i,arg)=>{const n=VOICES[kit(b)][i];if(n)play(n,arg)};
const STACK={'':[-.670,.870],t:[-.740,.880],f:[-.765,.590]},whiff=new T3.Object3D(),tip=V(0,0,0);
/* idling, four small pale puffs in turn. Working, seven, quicker, bigger and darker, thrown up harder: chug, chug, chug. A speedster burns cleaner, with fewer and smaller. A tanker pours out all twelve, thick and black, even lying still */
function smoke(dt){puffs.forEach((u,i)=>{const id=Math.floor(i/PUFFS),m=models[id],b=G.boats[id],w=m?m.work:0,tar=b&&b.tank,lean=b&&b.fast&&!tar,rank=i%PUFFS*7%PUFFS,go=dt*(.420+.500*Math.max(w,u.d));u.t+=go;if(u.t>=1||u.t<0&&u.t+go>=0||u.t>=0&&!u.on){u.t=u.t>=1?0:Math.max(u.t,0);u.on=tar||rank<(lean?2:4)||w>.150&&rank<(lean?5:7);u.d=w;u.live=1;if(m&&b){const [x,y]=STACK[kit(b)];tip.set(x,y,0);m.localToWorld(tip);u.x=tip.x;u.y=tip.y;u.z=tip.z}smokes.setColorAt(i,tar?haze.copy(FUG).lerp(TAR,Math.min(1,u.d*2)):haze.copy(CLEAN).lerp(SOOT,Math.min(1,u.d*(lean?.350:.850))));smokes.instanceColor.needsUpdate=true}
    const on=u.on&&u.live&&u.t>=0&&m&&b&&m.visible&&m.scale.x>.6,blow=1+2.500*dusk.value,up=1-(1-u.t)**(1+1.200*u.d);whiff.position.set(u.x+u.t*.340*blow,u.y+up*(.520+.380*u.d)*(tar?1.450:1),u.z-u.t*.160*blow);whiff.rotation.set(0,0,0);whiff.scale.setScalar(on?u.k*(tar?2.100:lean?.750:1)*(.040+.030*u.d+(.090+.075*u.d)*u.t)*Math.min(1,(1-u.t)*2.600):.0001);whiff.updateMatrix();smokes.setMatrixAt(i,whiff.matrix)});smokes.instanceMatrix.needsUpdate=true}
/* show what each quay still holds */
const shelves=()=>PORTS.forEach((P,i)=>P.stack?.forEach(q=>{q.count=Math.min(G.stock[i],P.goods.length);q.visible=q.count>0}));
let models=[];const haloG=(()=>{const s=new T3.Shape();hullPath(s,1.890,1.160);return new T3.ShapeGeometry(s)})(),haloM=new T3.MeshBasicMaterial({color:0xfffbe8,transparent:true,opacity:.8,depthWrite:false});const BS=1.160;
/* every cargo is carried at its real size: two in line along the deck, and on a tanker a second pair stacked on the first */
const sacks=k=>k==='coffee'||k==='sugar',TALL={oil:.385,banana:.270,coffee:.305,sugar:.305},lade=(c,hold)=>{c.clear();hold.forEach((k,i)=>{const q=load2(k);if(sacks(k))q.rotation.y=PI/2;q.position.set(hold.length>1?(i%2)*.600-.300:0,i>1?TALL[hold[i-2]]:0,0);c.add(q)})};
function stow(b){chips();const m=models[b.id],n=b.hold.length;/* every crate that comes aboard presses the ship down, and every one that leaves lets it up */if(m.laden!==undefined&&m.laden!==n)kick(m,n>m.laden?-1.150:.800,(Math.random()-.5)*2.200,(Math.random()-.5)*1.200);m.laden=n;lade(m.cargo,b.hold)}
/* a push on a ship: down, over on its side, or by the bow. The springs in fidget() bring it back, a little less each time */
const kick=(m,y=0,roll=0,pitch=0)=>{const w=m.sway;if(!w)return;w[1]+=y;w[3]+=roll;w[5]+=pitch};

/* the cloud: a slow galaxy of black and blue pixels, drifting over the sea */
const time={value:0},swell={value:1},size={value:1},zap={value:0},cloudM=(R,seed,shade,veil,hot)=>new T3.ShaderMaterial({uniforms:{t:time,k:size,zap,hot,thin:veil,R:{value:R},s:{value:seed},shade:{value:shade}},/* it hangs over everything on the water: drawn after it all, so that no mast or roof ever cuts through a layer, and thinning to nothing at its edge, so that things sink into it and come out again bit by bit */transparent:true,depthWrite:false,depthTest:false,side:T3.DoubleSide,vertexShader:'varying vec2 u;void main(){u=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 u;uniform float t,k,R,s,shade,zap,hot;
  float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7))+s)*43758.5453);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  float fb(vec2 p){return .5*n(p)+.28*n(p*2.1+3.)+.15*n(p*4.3+7.)+.07*n(p*8.7);}
  mat2 rt(float a){float c=cos(a),d=sin(a);return mat2(c,-d,d,c);}
  uniform float thin;void main(){vec2 px=mod(floor(gl_FragCoord.xy),2.);if(thin>.01&&(px.x==px.y?(px.x<.5?.02:.27):(px.x<.5?.77:.51))<thin)discard;vec2 p=(floor(u*15.)+.5)/15./k;float r=length(p),w=2.3*log(r+.22);
    float a=fb(rt(w-t*.75)*p*1.5+s),b=fb(rt(w*.7-t*.42)*p*2.6+s*2.),tw=2.*(atan(p.y,p.x)+w)-t*1.5,arm=.5+.5*sin(tw),lip=.5*sin(tw)-.5*sin(tw+.75);
    float e=R*(.55+.58*a+.30*arm)-r;float hard=h(floor(u*15.)+floor(t*7.)*.13);if(e<=0.)discard;float body=min(1.,floor(smoothstep(-.04,.62,e)*6.+.35+.65*hard)/6.);
    if(shade>0.){gl_FragColor=vec4(.02,.06,.14,shade*smoothstep(0.,1.05,e));return;}
    float v=.42*a+.30*b+.44*arm*smoothstep(.2,1.4,r)+.20*lip*smoothstep(.3,1.1,r)-.24*smoothstep(1.1,0.,r);
    vec3 c=mix(vec3(.012,.016,.04),vec3(.03,.075,.22),smoothstep(.30,.52,v));c=mix(c,vec3(.10,.27,.70),smoothstep(.52,.72,v));c=mix(c,vec3(.42,.70,1.),smoothstep(.76,.92,v));c=mix(c,vec3(.17,.10,.34),.40*smoothstep(1.5,2.6,r)*smoothstep(.62,.40,v));
    /* white water: the bright back of each arm, and thin torn streaks wound along it */
    float streak=smoothstep(.80,.97,.5+.5*sin(tw*3.+7.*a+2.*b))*smoothstep(.25,.75,r)*smoothstep(.36,.60,arm*.6+a*.5),back=smoothstep(.74,.86,v+.10*lip);c=mix(c,vec3(.93,.97,1.),clamp(max(back,streak*.88),0.,1.));c=mix(c,vec3(.50,.72,1.),.75*smoothstep(.22,.02,e));
    /* the charge: violet, then rose, then amber, creeping outward from the eye along the arms */
    float on=smoothstep(0.,.60,hot*2.35-r*.80+.55*(v-.45));vec3 g=mix(vec3(.035,.015,.10),vec3(.23,.12,.56),smoothstep(.34,.56,v));g=mix(g,vec3(.62,.23,.44),smoothstep(.58,.74,v));g=mix(g,vec3(.97,.66,.27),smoothstep(.73,.90,v+.10*hot*smoothstep(1.7,.3,r)));c=mix(c,g,on*min(1.,hot*1.5)*(.90-.38*smoothstep(1.6,2.7,r)));
    /* the lip of the eye: torn, lopsided, and only ever lit along the arms */
    float lipr=.46+.34*(a-.5)+.16*(b-.5)+.07*sin(tw*.5+1.);float rim=smoothstep(.15,.02,abs(r-lipr))*smoothstep(.50,.92,arm)*step(.34,h(floor(u*9.)+floor(t*3.)));c=mix(c,mix(vec3(.46,.70,1.),vec3(1.,.86,.52),min(1.,hot*1.3)),rim*(.50+.45*hot));
    vec2 q=floor(rt(-t*.5)*u*12./k);float st=h(q+9.);if(st>.982)c=mix(c,vec3(.86,.94,1.),.45+.55*sin(t*3.+st*900.));
    c+=zap*vec3(.34,.46,.66)*smoothstep(.20,.62,v)*(.55+.45*h(floor(u*5.)+floor(zap*9.)));
    gl_FragColor=vec4(c,body);}`});
/* one storm, with its own shape; the second and third only come out in the monsoon */
const EYE=[0,1,2].map(id=>{const tri=new T3.Group(),veil={value:0},hot={value:0};
const layer=(m,y,x=0,z=0)=>{const q=new T3.Mesh(new T3.PlaneGeometry(8.600,8.600),m);q.rotation.x=-PI/2;q.position.set(x,y,z);q.renderOrder=5.100+y*.300;tri.add(q);return q};
const sheets=[layer(cloudM(2.950,1+id*20,.50,veil,hot),.045,.420,.360),layer(cloudM(2.550,1+id*20,0,veil,hot),.300),layer(cloudM(1.850,5+id*20,0,veil,hot),.780),layer(cloudM(1.150,8+id*20,0,veil,hot),1.220)].map((q,i)=>({q,x:q.position.x,z:q.position.z,pull:[-.070,-.110,.030,.130][i],i}));
/* flecks of white spray thrown round the edge */
const bits=(n,m,c)=>{const q=new T3.InstancedMesh(new T3.BoxGeometry(1,1,1),m,n);q.renderOrder=5.800;m.transparent=true;m.depthTest=m.depthWrite=false;q.frustumCulled=false;q.userData=[...Array(n)].map((_,i)=>({r:1.300+Math.random()*1.450,a:Math.random()*PI*2,y:.350+Math.random()*1.050,s:.070+Math.random()*.110,v:.500+Math.random()*.500,i}));if(c)q.userData.forEach(d=>q.setColorAt(d.i,new T3.Color(c[rnd(c.length)])));tri.add(q);return q};
const dust=bits(40,new T3.MeshBasicMaterial(),['#3f7fe0','#7fb8ff','#cfe4ff','#ffffff','#ffffff']),motes=bits(26,new T3.MeshBasicMaterial(),['#5b3fb0','#8a5ad0','#c25a86','#e8a03c','#ffe2a0']);motes.castShadow=dust.castShadow=false;motes.visible=false;tri.visible=!id;scene.add(tri);tri.userData={veil,hot,want:0,dust,motes,sheets,id,x:0,z:0,vx:0,vz:0};return tri}),tri=EYE[0];
/* its temper: how fast it turns, how hard its lights stare, and when it next flickers inside */
const mood={spin:0,rate:.750,want:.750,stare:0,next:4,act:'',on:[0]};const calmed=()=>{mood.want=.750;mood.stare=0;mood.act='';for(const e of EYE)e.userData.want=0};
/* forks of lightning: a jagged road from the cloud down to the sea with a branch or two, drawn as a coloured glow with a white core */
const SEGS=40,FORKS=[...Array(8)].map(()=>{const g=new T3.Group(),ms=[.270,.092].map((w,i)=>{const b=new T3.BufferGeometry(),p=new Float32Array(SEGS*18),m=new T3.MeshBasicMaterial({color:0xffffff,transparent:true,depthWrite:false,depthTest:false,side:T3.DoubleSide}),q=new T3.Mesh(b,m);b.setAttribute('position',new T3.BufferAttribute(p,3));q.frustumCulled=false;q.renderOrder=6+i;g.add(q);return{w,p,b,m}});g.visible=false;return{g,ms,life:0}}),COOL=new T3.Color(0x6f94ff),WARM=new T3.Color(0xf0a868);
function strike(e,k=1){if(CALM||!e)return;const f=FORKS.find(f=>f.life<=0);if(!f)return;const R=Math.random,a=R()*PI*2,r0=.500+R()*1.000,len=(1.650+R()*1.100)*(.700+.450*k),list=[];
  const road=(x,z,y,a,len,n,w,low)=>{const pts=[[x,z,y]];let q=a;for(let i=1;i<=n;i++){q=a+(R()-.5)*1.700;const l=len/n*(.700+.600*R()),[u,v,h]=pts[i-1],to=[u+l*Math.cos(q),v+l*Math.sin(q),y+(low-y)*i/n];list.push([u,v,h,...to,w*(1-.550*i/n)]);pts.push(to)}return pts};
  const main=road(r0*Math.cos(a),r0*Math.sin(a),1.150,a+(R()-.5)*.900,len,8,1,.080);for(let i=0,n=1+rnd(3);i<n;i++){const j=2+rnd(4),[x,z,y]=main[j];road(x,z,y,a+(R()<.5?-1:1)*(.550+R()*.700),len*(.300+R()*.250),3+rnd(2),.600,Math.max(.080,y-.450))}
  for(const {w,p,b} of f.ms){let o=0;for(const [x,z,y,u,v,h,t] of list.slice(0,SEGS)){const l=Math.hypot(u-x,v-z)||1,nx=-(v-z)/l*w*t/2,nz=(u-x)/l*w*t/2,ex=(u-x)/l*w*.250,ez=(v-z)/l*w*.250,A=[x-ex+nx,y,z-ez+nz],B=[x-ex-nx,y,z-ez-nz],C=[u+ex+nx,h,v+ez+nz],D=[u+ex-nx,h,v+ez-nz];for(const q of [A,B,C,C,B,D]){p[o++]=q[0];p[o++]=q[1];p[o++]=q[2]}}b.setDrawRange(0,o/3);b.attributes.position.needsUpdate=true}
  f.ms[0].m.color.copy(COOL).lerp(WARM,Math.min(1,e.userData.hot.value*1.200));e.add(f.g);f.life=.360;zap.value=Math.max(zap.value,.350+.350*k);if(board&&awake)play('crackle',k)}
function crackling(dt){for(const f of FORKS)if(f.life>0){f.life-=dt;/* bright, a blink of dark, then a fainter echo */const t=.360-f.life,o=t<.110?1:t<.150?0:t<.240?.950:Math.max(0,1-(t-.240)/.120)*.650;f.g.visible=o>.02&&f.life>0;f.ms[0].m.opacity=o*.620;f.ms[1].m.opacity=o}}
const dot=new T3.Object3D();function whirl(dt){const g=mood;g.rate+=(g.want*(1+.320*Math.sin(clock*.370)+.240*Math.sin(clock*.910+2))-g.rate)*Math.min(1,dt*2.400);g.spin+=dt*g.rate;time.value=g.spin%2000;size.value=swell.value*(1+.034*Math.sin(clock*.830)+.022*Math.sin(clock*1.970+1));crackling(dt);
  /* lightning: now and then at rest, quicker as it charges, quickest on the move */
  zap.value*=Math.exp(-dt*8);if(clock>g.next){const out=g.act?g.on:[0,1,2].filter(i=>EYE[i].visible),[a,b,k]={'':[2.600,5.200,.550],charge:[.360,.260,.450],go:[.420,.480,1]}[g.act];g.next=clock+a+Math.random()*b;strike(EYE[out[rnd(out.length)]],k*(.800+Math.random()*.500))}
  for(const e of EYE)if(e.visible){const u=e.userData,step=Math.max(dt,.004),nx=(e.position.x-u.x)/step,nz=(e.position.z-u.z)/step,jump=Math.hypot(nx,nz)>40;u.x=e.position.x;u.z=e.position.z;u.hot.value+=(u.want-u.hot.value)*Math.min(1,dt*(u.want>u.hot.value?7:.900));const lag=Math.min(1,dt*3.200);u.vx+=((jump?0:nx)-u.vx)*lag;u.vz+=((jump?0:nz)-u.vz)*lag;{const v=Math.hypot(u.vx,u.vz);if(v>9){u.vx*=9/v;u.vz*=9/v}}
    /* the crown leans the way it is going and the skirts drag behind; at rest every sheet drifts on its own */
    const cs=Math.cos(e.rotation.y),sn=Math.sin(e.rotation.y),lx=u.vx*cs-u.vz*sn,lz=u.vx*sn+u.vz*cs;for(const c of u.sheets){const j=c.i*2.100+u.id*1.700,w=c.i>1?1:.5;c.q.position.x=c.x+lx*c.pull+w*(.120*Math.sin(clock*.530+j)+.070*Math.sin(clock*1.310+j*2));c.q.position.z=c.z+lz*c.pull+w*(.120*Math.sin(clock*.470+j+1)+.070*Math.sin(clock*1.190+j*3))}
    {const q=u.dust;for(const d of q.userData){const a=d.a-g.spin*d.v*1.500/(.500+d.r*.500),r=(d.r+.170*Math.sin(clock*(.600+d.v)+d.i*1.900))*size.value,back=.055*d.r;dot.position.set(r*Math.cos(a)-lx*back,d.y+.110*Math.sin(clock*(.900+d.v)+d.i),r*Math.sin(a)-lz*back);dot.rotation.set(0,-a,0);dot.scale.setScalar(d.s*.800);dot.updateMatrix();q.setMatrixAt(d.i,dot.matrix)}q.instanceMatrix.needsUpdate=true}
    /* sparks of colour drawn in from the sea while it charges, spiralling faster as they near the eye */
    const h=u.hot.value,m=u.motes;m.visible=h>.040;if(m.visible){for(const d of m.userData){const p=(clock*(.420+.300*d.v)+d.i*.137)%1,r=3.300*(1-p)**1.300+.300,a=d.a+5.500*p*p+clock*.300;dot.position.set(r*Math.cos(a),.200+1.250*p,r*Math.sin(a));dot.rotation.set(0,-a,0);dot.scale.setScalar(Math.max(.001,h*(.060+.055*d.v)*Math.min(1,p*5)*Math.min(1,(1-p)*6)));dot.updateMatrix();m.setMatrixAt(d.i,dot.matrix)}m.instanceMatrix.needsUpdate=true}}}
const EMBER=new T3.Color(0x9cc6ff),FLASH=new T3.Color(0xbcd2ff),glow=new T3.PointLight(0x9cc6ff,.7,6,1.500);glow.position.y=1;tri.add(glow);

/* pirates: a black-sailed ship with a raised stern, guns along the side, and the skull and bones on her mainsail */
const corsair=new T3.Group(),SAILS=[];let bound=0;{const wood=lam(0x5a3519),pale=lam(0x9a6a3a),rail=lam(0x3a2110),gold=lam(0xe0a52e),iron=lam(0x1a1c22),add=(q,x,y,z)=>{q.position.set(x,y,z);corsair.add(q);return q},box=(w,h,d,m,x,y,z,k)=>add(k?lined(new T3.BoxGeometry(w,h,d),m,...k):mesh(new T3.BoxGeometry(w,h,d),m),x,y,z);
  add(lined(hullOf(hullPath,1.640,.660,.340,.200),wood,1.090,1.180,1.220),0,0,0);
  const deck=new T3.Shape();hullPath(deck,1.380,.480);const dg=new T3.ShapeGeometry(deck,4);dg.rotateX(-PI/2);add(mesh(dg,pale),-.020,.352,0);for(const z of [-.120,0,.120])box(1.000,.006,.016,rail,-.080,.356,z);
  /* the stern castle, its lit windows and lantern */
  box(.400,.200,.560,wood,-.600,.430,0,[1.140,1.120,1.120]);box(.330,.020,.460,pale,-.590,.540,0);for(const z of [-.250,.250])box(.400,.070,.040,gold,-.600,.565,z);box(.040,.070,.520,gold,-.790,.565,0);for(const z of [-.160,0,.160])add(mesh(new T3.BoxGeometry(.020,.090,.090),new T3.MeshBasicMaterial({color:0xffd766})),-.812,.420,z);
  add(lined(new T3.BoxGeometry(.090,.120,.090),new T3.MeshBasicMaterial({color:0xffc23e}),1.500,1.350,1.500),-.830,.690,0);
  /* guns, a hatch, and the spar over the bow */
  for(const k of [-1,1])for(const x of [-.260,-.020,.220]){const c=add(mesh(new T3.CylinderGeometry(.034,.044,.200,7),iron),x,.300,k*.360);c.rotation.x=PI/2}
  box(.200,.040,.200,rail,.330,.370,0);{const c=add(mesh(new T3.CylinderGeometry(.018,.032,.620,6),rail),.960,.560,0);c.rotation.z=-1.150}
    bake(corsair);
  /* sails: a grid of cloth, bellied by the wind, with a worn hem; the big one carries the mark */
  const cloth=big=>{const W=big?64:44,H=big?54:36,c=sheet(W,H),g=c.getContext('2d'),R=(x,y)=>{const f=Math.sin(x*12.989+y*78.233)*43758.545;return f-Math.floor(f)};
    for(let x=0;x<W;x++){const hem=Math.floor(3.500*R(x>>2,big?3:8)+1.500*Math.sin(x*.500));for(let y=0;y<H-Math.max(0,hem);y++){const e=x<2||x>W-3||y<2||y>H-Math.max(0,hem)-3,seam=x%(big?13:11)===0,n=R(x>>1,y>>1);g.fillStyle=e?'#0b0d12':seam?'#1c1f27':n>.880?'#3a3f4b':n<.120?'#23262f':'#2d313b';g.fillRect(x,y,1,1)}}
    if(big){const dot=(x,y,k)=>{g.fillStyle=k;g.fillRect(Math.round(x),Math.round(y),1,1)},bone='#f6ecd0',disc=(x,y,q,k)=>{for(let j=-q;j<=q;j++)for(let i=-q;i<=q;i++)if(i*i+j*j<=q*q+.600)dot(x+i,y+j,k)};
      for(const [k,f] of [['#0b0d12',1],[bone,0]])for(const d of [-1,1]){for(let t=-17;t<=17;t+=.500)disc(32+t*d,33+t*.600,1+f,k);for(const e of [-1,1])for(const [a,b] of [[1,-2],[2,2]])disc(32+e*(17+a)*d,33+e*(10.200+b),2+f,k)}
      const face=['...wwwwwwwww...','..wwwwwwwwwww..','.wwwwwwwwwwwww.','wwwwwwwwwwwwwww','wwwwwwwwwwwwwww','wwwwwwwwwwwwwww','wwkkkkwwwkkkkww','wkkkkkwwwkkkkkw','wkkkkkwwwkkkkkw','wwkkkwwkwwkkkww','.wwwwwkkkwwwww.','..wwwwwwwwwww..','...wwwwwwwww...','...wkwkwkwkw...','...wkwkwkwkw...','....wwwwwww....'],on=(x,y)=>!!face[y]&&!!face[y][x]&&face[y][x]!=='.';
      const u=1.400,w=21,h=22;for(let y=-2;y<h+2;y++)for(let x=-2;x<w+2;x++){const a=Math.floor(x/u),b=Math.floor(y/u);if(on(a,b))dot(22+x,9+y,face[b][a]==='w'?bone:'#0b0d12');else if([[2,0],[-2,0],[0,2],[0,-2]].some(([i,j])=>on(Math.floor((x+i)/u),Math.floor((y+j)/u))))dot(22+x,9+y,'#0b0d12')}}
    const t=new T3.CanvasTexture(c);t.magFilter=t.minFilter=T3.NearestFilter;t.generateMipmaps=false;return t};
  for(const [x,y,w,h,lean,big] of [[.420,.480,.940,.760,.620,0],[-.130,.520,1.400,1.080,.700,1]]){const g=new T3.PlaneGeometry(w,h,8,8),m=new T3.Mesh(g,new T3.MeshLambertMaterial({map:cloth(big),side:T3.DoubleSide,alphaTest:.500})),yard=mesh(new T3.CylinderGeometry(.030,.030,w*1.080,6),lam(0x3a2110)),o=new T3.Group();g.rotateY(PI/2);g.translate(0,h/2,0);m.castShadow=true;yard.rotation.x=PI/2;yard.position.y=h;const foot=yard.clone();foot.position.y=.010;foot.scale.setScalar(.800);const mast=mesh(new T3.CylinderGeometry(.024,.040,h+.420,7),lam(0x3a2110)),tub=big&&lined(new T3.CylinderGeometry(.110,.080,.110,8),lam(0x9a6a3a),1.250,1.200,1.250);mast.position.set(-.090,h/2,0);if(tub){tub.position.set(-.120,h+.130,0);o.add(tub)}o.add(m,yard,foot,mast);o.position.set(x,y,0);o.rotation.z=lean;corsair.add(o);SAILS.push({g,w,h,base:g.attributes.position.array.slice(),k:big?0:1.700,big})}
  {const g=new T3.PlaneGeometry(.420,.200,6,1);g.translate(-.210,0,0);const m=new T3.Mesh(g,new T3.MeshBasicMaterial({color:0xd22a1c,side:T3.DoubleSide}));m.position.set(-1.060,1.560,0);m.rotation.x=-.900;corsair.add(m);SAILS.push({g,flag:1,base:g.attributes.position.array.slice(),k:.600})}
  corsair.scale.setScalar(1.300);}
const CREW=[...Array(CREWS)].map((_,k)=>{const c=k?corsair.clone(true):corsair;scene.add(c);return c}),raider=at=>CREW[Math.max(0,G.pirate.findIndex(k=>LOOP[k].i===at))]||corsair;
/* the wind in the cloth: a full belly that swells and slackens, and a ripple running down to the hem */
function flap(){const t=CALM?0:clock,gust=1+.140*Math.sin(t*.900)+.080*Math.sin(t*2.300+1)+.250*dusk.value;for(const {g,w,h,base,k,flag} of SAILS){const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=base[i*3],y=base[i*3+1],z=base[i*3+2];
    if(flag){const u=-x/.420;p.setY(i,y+.060*u*Math.sin(t*7-u*5));p.setZ(i,z+.090*u*Math.sin(t*6-u*4+1));continue}
    const u=z/w*2,v=y/h,belly=(1-u*u*.850)*Math.sin(PI*(.120+.800*v));p.setX(i,x+.230*w*belly*gust+.030*(1-v)*Math.sin(t*5.200+v*6+u*2.500+k));p.setY(i,y+.035*(1-v)*(1-u*u)*h);p.setZ(i,z*(1-.070*Math.sin(PI*v)))}
  p.needsUpdate=true;g.computeVertexNormals()}}
/* it stands on its step, or draws alongside, towards open water, when a ship is on the same one */
function prowl(dt){CREW.forEach((c,k)=>{const q=LOOP[G.pirate[k]];if(!q)return;const e=1-Math.exp(-dt*8),p=c.position;let x=q.x,z=q.z;if(c.userData.fresh!==G.boats){c.userData.fresh=G.boats;p.set(x,0,z)}if(G.boats.some(b=>b.port==null&&b.at===q.i)){const u=BAY?BAY.x-x:Math.abs(x)<1?1:-x,v=BAY?BAY.z-z:0,d=Math.hypot(u,v)||1;x+=u/d*1.350;z+=v/d*1.350}
  p.set(p.x+(x-p.x)*e,.030*Math.sin(clock*2+k)+bound,p.z+(z-p.z)*e);let d=(q.r-c.rotation.y)%(2*PI);if(d>PI)d-=2*PI;if(d<-PI)d+=2*PI;c.rotation.set(.050*Math.sin(clock*1.600+k),c.rotation.y+d*e,0)})}
async function creep(){if(!CREWS)return;G.pirate=G.pirate.map(k=>(k+1)%LOOP.length);play('creep');await tween(320,t=>bound=Math.sin(t*PI)*.600);await wait(40)}

/* the police: white patrol boats with a blue band, a lamp of each colour turning on the roof, and a searchlight at the bow */
const COPS=[...Array(POLICE)].map(()=>{const c=new T3.Group(),o=mould('cop',()=>{const o=new T3.Group(),box=(w,h,d,k,x,y,z,...e)=>{const q=e.length?lined(new T3.BoxGeometry(w,h,d),lam(k),...e):mesh(new T3.BoxGeometry(w,h,d),lam(k));q.position.set(x,y,z);o.add(q)};
    o.add(lined(hullOf(hullPath,1.620,.620,.300,.250),lam(0xf7f9fb),1.100,1.200,1.240));for(const z of [-1,1]){box(.900,.110,.030,0x1d4fc4,-.180,.190,z*.294);box(.120,.110,.032,0xd8321c,.330,.190,z*.294)}
    box(.620,.260,.400,0x1b3a78,-.220,.430,0,1.120,1.140,1.160);box(.660,.040,.440,0xf7f9fb,-.220,.575,0);box(.020,.130,.330,0x9fd8ee,.100,.450,0);for(const z of [-1,1])box(.420,.120,.012,0x9fd8ee,-.200,.450,z*.204);
    box(.060,.220,.060,0x24384a,.440,.440,0);box(.170,.150,.170,0x24384a,.440,.590,0,1.200,1.200,1.200);box(.030,.340,.030,0x24384a,-.480,.740,0);return o});
  c.add(o);const lens0=new T3.Mesh(new T3.BoxGeometry(.030,.110,.120),new T3.MeshBasicMaterial({color:0xfff6c8}));lens0.position.set(.540,.590,0);c.add(lens0);
  c.userData.flash=[[0xff3524,-.095],[0x3f8cff,.095]].map(([k,z])=>{const q=new T3.Mesh(new T3.BoxGeometry(.130,.110,.160),new T3.MeshBasicMaterial({color:k}));q.position.set(-.180,.650,z);c.add(q);return q});c.scale.setScalar(1.300);scene.add(c);return c});
const glare=()=>G.cops.flatMap(c=>c.gone?[]:c.to),spotlit=o=>o.port==null&&glare().includes(o.path[o.path.length-1]),
  /* the police see as far as the next step on every side: a ship that ends its sail there, or right on top of them, is caught at once */watched=at=>G.cops.some(c=>!c.gone&&(c.at===at||NEXT[c.at].includes(at)||NEXT[at].includes(c.at))),hailed=o=>o.port==null&&watched(o.path[o.path.length-1]);
/* each frame: the boats ride the swell and ease from step to step, and their roof lamps take turns */
function beat1(dt){COPS.forEach((c,k)=>{const q=G.cops[k];if(!q){c.visible=false;return}if(q.gone){c.userData.set=0;if(!c.userData.held)c.visible=false;return}if(c.userData.held)return;c.visible=true;const s=STEP[q.at],p=c.position,e=1-Math.exp(-dt*7),first=!c.userData.set,go=q.to.length&&q.to[0]!==q.at&&STEP[q.to[0]],r=go?Math.atan2(s.z-go.z,go.x-s.x):s.r/* the bow points down the beam */;let x=s.x,z=s.z;if(G.boats.some(b=>!b.gone&&b.port==null&&b.at===q.at)){x+=Math.sin(s.r)*1.150;z+=Math.cos(s.r)*1.150}
    c.scale.setScalar(1.300);if(first){c.userData.set=1;p.set(x,0,z);c.rotation.y=r}p.set(p.x+(x-p.x)*e,.030*Math.sin(clock*2.200+k*2),p.z+(z-p.z)*e);c.rotation.set(.060*Math.sin(clock*1.700+k),c.rotation.y+turnTo2(c.rotation.y,r)*e,.030*Math.sin(clock*2.300+k));
    c.userData.flash.forEach((m,i)=>m.scale.setScalar(CALM||Math.floor(clock*3+k*.500)%2===i?1:.550))})}

/* the great white: grey above and white below, in three pieces that swing behind one another as it swims, with a jaw that drops open */
const JAWS=SHARK?(()=>{const o=new T3.Group(),GREY=0x7b90a2,PALE1=0xf3f1e6,DEEP=0x5b6f80,
    /* rings along the body, each [x, half its width, its top, its bottom], skinned with flat panels: grey down to the line, white under it */
    loft=(rings,line=-.020)=>{const n=12,p=[],c=[],a=new T3.Color(GREY),w=new T3.Color(PALE1),at=(r,i)=>{const t=i/n*2*PI,s=Math.cos(t);return[r[0],s>0?s*r[2]:-s*r[3],Math.sin(t)*r[1]]},tri=(...q)=>{const y=(q[0][1]+q[1][1]+q[2][1])/3,k=y>line?a:w;for(const v of q){p.push(...v);c.push(k.r,k.g,k.b)}};
      for(let j=1;j<rings.length;j++)for(let i=0;i<n;i++){const A=at(rings[j-1],i),B=at(rings[j-1],i+1),C=at(rings[j],i),D=at(rings[j],i+1);tri(A,B,C);tri(B,D,C)}
      const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(p,3));g.setAttribute('color',new T3.Float32BufferAttribute(c,3));g.computeVertexNormals();return g},
    skin=()=>new T3.MeshLambertMaterial({color:0xffffff,vertexColors:true}),
    /* a fin: a flat shape, given a little thickness */
    fin=(pts,k,d=.050)=>{const s=new T3.Shape();pts.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));const g=new T3.ExtrudeGeometry(s,{depth:d,bevelEnabled:false});g.translate(0,0,-d/2);return lined(g,lam(k),1.140,1.120,2)},
    put1=(to,q,x=0,y=0,z=0)=>{q.position.set(x,y,z);to.add(q);return q},rear=new T3.Group(),tail=new T3.Group(),jaw=new T3.Group();
  put1(o,lined(loft([[-.400,.230,.230,-.210],[-.100,.300,.280,-.270],[.200,.300,.270,-.250],[.450,.255,.230,-.120],[.700,.170,.170,-.030],[.900,.060,.075,.010],[.930,.010,.050,.030]]),skin(),1.050,1.080,1.120));
  put1(o,fin([[-.260,0],[.180,0],[-.140,.440],[-.240,.430]],DEEP,.060),-.040,.230,0);
  for(const s of [-1,1]){const f=put1(o,fin([[-.120,0],[.170,0],[-.170,.560],[-.260,.540]],DEEP),.120,-.060,s*.240);f.rotation.x=s*(PI/2-.120);
    put1(o,mesh(new T3.SphereGeometry(.042,8,6),new T3.MeshBasicMaterial({color:0x0b1118}),false),.560,.090,s*.205);for(let i=0;i<3;i++){const q=put1(o,mesh(new T3.BoxGeometry(.020,.130,.012),new T3.MeshBasicMaterial({color:0x2c3a46}),false),.300-i*.065,.020,s*.296);q.rotation.z=.150}}
  /* the mouth: red inside, a row of teeth above and one below */
  const gum=new T3.MeshBasicMaterial({color:0xa3262a}),tooth=new T3.MeshBasicMaterial({color:0xffffff}),teeth=(to,y,up)=>{for(let i=0;i<9;i++){const t=(i-4)/4*1.250,q=put1(to,new T3.Mesh(new T3.ConeGeometry(.026,.085,4),tooth),.500+.240*Math.cos(t),y,.185*Math.sin(t));if(!up)q.rotation.x=PI}};
  {const q=put1(o,new T3.Mesh(new T3.SphereGeometry(1,10,6),gum),.500,-.020,0);q.scale.set(.270,.035,.180)}teeth(o,-.060);
  jaw.add(lined(loft([[0,.235,.010,-.130],[.200,.205,.010,-.110],[.360,.120,.010,-.070],[.430,.020,.010,-.020]],.200),skin(),1.060,1.150,1.120));{const q=put1(jaw,new T3.Mesh(new T3.SphereGeometry(1,10,6),gum),.190,.010,0);q.scale.set(.210,.030,.165)}teeth(put1(jaw,new T3.Group(),-.340,0,0),.045,1);put1(o,jaw,.330,-.075,0);
  rear.add(lined(loft([[.040,.235,.230,-.215],[-.250,.160,.165,-.140],[-.520,.070,.085,-.060]]),skin(),1.050,1.080,1.140));put1(rear,fin([[-.060,0],[.060,0],[-.090,.110]],DEEP,.040),-.300,.130,0);put1(o,rear,-.380,0,0);
  tail.add(fin([[.090,-.060],[.090,.060],[-.260,.470],[-.330,.440],[-.170,.020],[-.270,-.260],[-.200,-.290]],DEEP));put1(rear,tail,-.500,.010,0);
  o.scale.setScalar(1.250);scene.add(o);
  /* how it moves: w is how hard it swims, open how wide its mouth is */
  let was=0;const swim=(dt,w,open)=>{was+=dt*(2.400+5*w);const a=CALM?.060:.120+.200*w;rear.rotation.y=a*Math.sin(was);tail.rotation.y=a*1.700*Math.sin(was-.900);jaw.rotation.z=-.850*open};return{o,swim,held:0,set:0,want:0,open:0}})():null;
/* it reaches as far as the next step on every side: a ship at sea there may be gone by the end of the go */
const stalked=at=>{const s=G.shark;return s!=null&&(s===at||NEXT[s].includes(at)||NEXT[at].includes(s))},preyed=o=>o.port==null&&stalked(o.path[o.path.length-1]);
/* each frame: it glides from step to step with its back and fin above the water, and leaves a thin line of foam */
function glide1(dt){if(!JAWS)return;const {o}=JAWS;if(JAWS.held){JAWS.swim(dt,JAWS.want,JAWS.open);return}if(G.shark==null){o.visible=false;return}o.visible=true;const s=STEP[G.shark],p=o.position,near=G.boats.some(b=>!b.gone&&b.port==null&&b.at===G.shark),x=s.x+(near?Math.sin(s.r)*1.200:0),z=s.z+(near?Math.cos(s.r)*1.200:0);
  if(!JAWS.set){JAWS.set=1;p.set(x,0,z);o.rotation.set(0,s.r,0)}const e=1-Math.exp(-dt*2.600),dx=(x-p.x)*e,dz=(z-p.z)*e,far=Math.hypot(x-p.x,z-p.z),w=clamp(far/1.500,0,1),r=far>.350?Math.atan2(-(z-p.z),x-p.x):s.r;
  p.set(p.x+dx,.060+(CALM?0:.035*Math.sin(clock*1.500)),p.z+dz);o.rotation.set(CALM?0:.050*Math.sin(clock*1.100),o.rotation.y+turnTo2(o.rotation.y,r)*(1-Math.exp(-dt*4)),0);JAWS.swim(dt,w,0);
  if(!CALM&&Math.random()<dt*(2+16*w)){const a=o.rotation.y,l=-1.050+Math.random()*.500,j=(Math.random()-.5)*.300;fleck(p.x+Math.cos(a)*l+Math.sin(a)*j,.055,p.z-Math.sin(a)*l+Math.cos(a)*j,(Math.random()-.5)*.200,0,(Math.random()-.5)*.200,.700+Math.random()*.500,.060+Math.random()*.050,1)}}
/* where it goes next, and which ship it goes for, if any: chance in a local game, the referee's word in a friends' game */
let prey=()=>{const near=G.boats.filter(b=>!b.gone&&b.port==null&&stalked(b.at)),bite=near.length&&Math.random()<BITE?near[rnd(near.length)]:null,from=bite?bite.at:G.shark,ways=NEXT[from].filter(x=>!shut(x));return{bite:bite?bite.id:null,to:ways.length?ways[rnd(ways.length)]:from}};
/* after every go the shark may sink a ship within its reach, and then it swims on a step */
async function hunt(){if(!SHARK)return;const it=net?await net.next('shark'):prey();if(it.bite!==null)await lunge(G.boats[it.bite]);G.shark=it.to;await wait(it.bite!==null?500:220)}
/* the attack: it comes round the ship with its fin up, goes under, and bursts out from below with its jaws wide. The ship goes down with it */
async function lunge(b){const you=who(b.p)==='You',m=models[b.id],{o}=JAWS,p=m.position.clone(),r=m.rotation.y,a=o.position.clone(),r0=o.rotation.y,near=Math.atan2(a.z-p.z,a.x-p.x),R=1.350;JAWS.held=1;JAWS.want=1;play('shark');shout('Shark!');
  /* once round the ship */
  await tween(1500,t=>{const c=near+t*PI*1.700,e=ease(Math.min(1,t*2.500)),x=p.x+R*Math.cos(c),z=p.z+R*Math.sin(c);o.position.set(a.x+(x-a.x)*e,.060-Math.max(0,t-.750)*3.200,a.z+(z-a.z)*e);o.rotation.set(0,r0+turnTo2(r0,-c-PI/2)*e,-Math.max(0,t-.750)*1.200)});
  o.visible=false;await wait(320);
  /* up through the water, beside the hull */
  const side=r+PI/2,sx=Math.cos(side)*.520,sz=-Math.sin(side)*.520;o.visible=true;JAWS.want=.300;play('bite');drops(p.x,p.z,CALM?8:34,1.500);wash(p.x,p.z,.600);let shut1=0;
  await tween(620,t=>{const u=1-(1-t)**3;JAWS.open=t<.550?1:Math.max(0,1-(t-.550)*5);if(t>.600&&!shut1){shut1=1;play('knock',16);drops(p.x,p.z,10,1)}o.position.set(p.x+sx*(1-u*.300),-1.500+2.050*u,p.z+sz*(1-u*.300));o.rotation.set(0,side+PI,1.050-.500*t);m.position.y=p.y+.300*Math.sin(t*PI*.700);m.rotation.set(.450*u,r,.250*Math.sin(t*PI*3)*(1-t))});
  /* and down together */
  if(b.hold.length){b.hold=[];stow(b)}play('sink');shout(you?'The shark sinks your ship!':`The shark sinks ${who(b.p)}’s ship`);const y0=m.position.y;await tween(1300,t=>{const e=t*t;o.position.y=.550-2.200*e;o.rotation.z=.550-1.500*t;m.position.y=y0-1.900*e;m.rotation.set(.450+.500*e,r+.500*e,.900*e)});splash(p);wash(p.x,p.z,.300);
  const s=STEP[b.at];b.at=-9;b.gone=SUNK;b.fresh=true;b.sunk=true;b.prev=-1;b.log=[];m.visible=false;m.rotation.set(0,0,0);chips();await wait(700);
  /* it comes up again where the ship was */
  o.position.set(s.x,-.700,s.z);o.rotation.set(0,s.r,0);JAWS.open=JAWS.held=0;shout('')}

/* ---------- dice: real tumbling cubes over the board ---------- */
const floor=new T3.Mesh(new T3.PlaneGeometry(80,80),new T3.ShadowMaterial({color:0x071c4a,opacity:.38}));floor.rotation.x=-PI/2;floor.receiveShadow=true;above.add(floor);
const DS=.940,FACE=[1,6,2,5,3,4],AX=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]],PIPS={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};
const dieG=(()=>{const g=new T3.BoxGeometry(2*DS,2*DS,2*DS,5,5,5),p=g.attributes.position,v=V(0,0,0),k=DS*.720,q=V(0,0,0);for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);q.set(clamp(v.x,-k,k),clamp(v.y,-k,k),clamp(v.z,-k,k));v.sub(q);if(v.lengthSq()>0)v.setLength(DS-k);v.add(q);p.setXYZ(i,v.x,v.y,v.z)}g.computeVertexNormals();return g})();
/* what the die is cut from: its deep and lit colours, the colour of its pips, how solid it is (glass 0, stone 1), and its grain: 0 veined, 1 wood, 2 speckled bone, 3 cracks of fire, 4 polished metal */
const DICE=[['Sea glass','#052499','#1a70f5','#fffff7',0,0],['Ruby','#5a000a','#e60f22','#fff3d2',.780,0],['Emerald','#03401f','#17b45a','#fffbe0',.250,0],['Old bone','#b08d5a','#f4e6c4','#24150c',1,2],['Driftwood','#4d2a13','#b87a40','#fff3d2',1,1],['Pirate gold','#8a4d06','#ffc52e','#3a1a08',1,4],['Night pearl','#0b0b16','#4a4866','#ffd15a',1,4],['Volcano','#120a0c','#4b2a28','#ffe38a',1,3]];
const CUT={dk:{value:new T3.Color()},lt:{value:new T3.Color()},pc:{value:new T3.Color()},op:{value:0},gr:{value:0}};let DIE=0;const carve=k=>{const [,a,b,c,o,g]=DICE[k];CUT.dk.value.set(a);CUT.lt.value.set(b);CUT.pc.value.set(c);CUT.op.value=o;CUT.gr.value=g};
{let k=0;try{k=+localStorage.getItem('bermuda-dice')||0}catch(e){}DIE=DICE[k]?k:0}
/* glass with pale pips: a dark rim, the far side seen through the near one, and light pooling on the water beyond it */
const thru={value:1},pips=FACE.map(n=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,64,64);g.fillStyle='#fff';for(const k of PIPS[n]){g.beginPath();g.arc(16+k%3*16,16+Math.floor(k/3)*16,n===1?9.500:6.600,0,7);g.fill()}return new T3.CanvasTexture(c)});
const buoy={v:{value:0},t:{value:0}},SWELL=`uniform float bv,bt;varying vec3 wp3;float level(){return mix(-9.,.035*sin(wp3.x*3.1+bt*2.1)+.030*sin(wp3.z*3.7-bt*1.6),step(.02,bv));}`,glass=back=>pips.map(m=>new T3.ShaderMaterial({uniforms:{m:{value:m},fade:thru,bv:buoy.v,bt:buoy.t,...CUT},transparent:true,depthWrite:false,depthTest:!back,side:back?T3.BackSide:T3.FrontSide,vertexShader:'varying vec3 nw,vw,lp,wp3;varying vec2 q;void main(){q=uv;lp=position;vec4 w=modelMatrix*vec4(position,1.);wp3=w.xyz;nw=mat3(modelMatrix)*normal;vw=cameraPosition-w.xyz;vec4 mvPosition=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mvPosition;}',
  fragmentShader:`varying vec3 nw,vw,lp;varying vec2 q;uniform sampler2D m;uniform float fade,op,gr;uniform vec3 dk,lt,pc;${SWELL}
    float hash(vec3 v){return fract(sin(dot(v,vec3(12.99,78.23,37.72)))*43758.5);}
    void under(){float l=level(),d=wp3.y-l;if(d<0.){gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.13,.47,.60),clamp(.52-d*.55,0.,.86));gl_FragColor.a*=.80;}}
    void main(){vec3 N=normalize(nw),V=normalize(vw),L=normalize(vec3(-9.,17.,-8.));float pip=texture2D(m,q).r;
    ${back?`float d=.5+.5*dot(-N,L);vec3 c=mix(dk*.9,lt,d);c=mix(c,mix(lt,vec3(1.),.45),pip*.75);gl_FragColor=vec4(c,.50*fade*(1.-op));under();`
    :`float f=pow(1.-clamp(dot(N,V),0.,1.),1.6),d=.5+.5*dot(N,L),s=pow(max(dot(N,normalize(L+V)),0.),46.),vein=smoothstep(.80,.98,sin(lp.x*2.7+lp.y*3.6-lp.z*2.2+.8));
    vec3 c;float a=clamp(.30+.58*f+.24*vein+s,0.,.97);
    if(gr<.5)c=mix(dk,lt,d)+f*mix(vec3(.34,.50,.40),lt*.35+.12,step(.05,op))+vein*vec3(.20,.24,.20)+s*vec3(.9,.95,1.);
    else if(gr<1.5){float w=lp.y*1.0+.16*sin(lp.x*3.1+lp.z*1.7)+.10*sin(lp.z*5.3),k=abs(fract((w+lp.z*.35)*2.6)-.5)*2.;c=mix(dk,lt,.25+.75*d)*(.72+.34*smoothstep(.12,.55,k));}
    else if(gr<2.5){vec3 g=floor(lp*7.);c=mix(dk,lt,.30+.70*d);c*=1.-.20*step(.90,hash(g))-.10*vein;c+=s*.25;}
    else if(gr<3.5){vec3 z=lp*2.1+.35*sin(lp.yzx*3.7);float k=abs(sin(z.x+1.3*sin(z.y))+sin(z.y*1.2+1.1*sin(z.z))+sin(z.z*1.1+z.x*.6))*.5,h=1.-smoothstep(.04,.17,k),q=1.-smoothstep(.10,.42,k);c=mix(dk,lt,d)+q*vec3(.55,.10,.0)+h*vec3(.75,.42,.05)*(.85+.25*sin(bt*2.3+lp.x*2.));}
    else c=mix(dk,lt,smoothstep(.10,.95,d))+vec3(1.,.93,.78)*(.75*s+.22*smoothstep(.55,.95,sin(lp.x*1.6+lp.y*2.2-lp.z*1.3+.6)))*(.45+lt)+f*lt*.45;
    a=mix(a,1.,op);
    c=mix(c,pc,pip);gl_FragColor=vec4(c,max(a*fade,pip*mix(.80,.98,fade)));under();float e=wp3.y-level();if(e>-.060&&e<.085)gl_FragColor=vec4(.97,1.,1.,.94);else if(e<=-.060&&e>-.170)gl_FragColor=vec4(mix(gl_FragColor.rgb,vec3(.70,.92,.94),.55),.80);`}}`}));
const hoop=new T3.ShaderMaterial({uniforms:{bv:buoy.v,bt:buoy.t},side:T3.BackSide,transparent:true,vertexShader:'varying vec3 wp3;void main(){vec4 w=modelMatrix*vec4(position,1.);wp3=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:`${SWELL}void main(){float d=wp3.y-level();gl_FragColor=d<-.02?vec4(.05,.19,.32,.88):vec4(.067,.145,.227,1.);}`});
const RS=.940,dice=[0].map(()=>{const o=new T3.Group(),solid=new T3.Mesh(dieG,new T3.MeshBasicMaterial({colorWrite:false,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1})),rim=new T3.Mesh(dieG,hoop),far=new T3.Mesh(dieG,glass(1)),near=new T3.Mesh(dieG,glass(0));solid.castShadow=true;solid.renderOrder=0;rim.scale.setScalar(1.085);rim.renderOrder=1;far.renderOrder=2;near.renderOrder=3;o.add(solid,rim,far,near);o.visible=false;above.add(o);return o});
/* the bright patch glass throws beside its shadow */
const spill=new T3.Mesh(new T3.PlaneGeometry(1,1),new T3.MeshBasicMaterial({map:paint(32,32,g=>{const q=g.createRadialGradient(16,16,1,16,16,16);q.addColorStop(0,'#ffffff');q.addColorStop(.35,'#8c8c8c');q.addColorStop(1,'#000000');g.fillStyle=q;g.fillRect(0,0,32,32)}),blending:T3.AdditiveBlending,transparent:true,depthWrite:false}));const cast=()=>{spill.material.color.set(DICE[DIE][2]).lerp(new T3.Color('#ffffff'),.180).multiplyScalar(1-DICE[DIE][4]);carve(DIE)};cast();spill.rotation.x=-PI/2;spill.renderOrder=1;above.add(spill);
/* where the die lies: wherever it last stopped, kept off the very edge */
const LANDS=[...PORTS.map(P=>({P,x:P.x,z:P.z,r:1.500,h:1.350})),...HILL?[{P:HILLP,x:HILL.x,z:HILL.z,r:HILL.r*.930,h:2.300}]:[]];
/* a place for the die to float: the open water nearest to where it stopped, clear of every island and dock */
const RESTS=[...LANDS,...PORTS.map(P=>({x:P.x+P.ox*2.100,z:P.z+P.oz*2.100,r:P.n>3?2.300:1.600}))];let POOLS=null;
const berthDie=(x,z)=>{const lo=yaw?-4.700:-6.500,top=TOP+(yaw?1.900:2.300);x=clamp(x,lo,6.500);z=clamp(z,top,END-.300);const room=(a,b)=>Math.min(...RESTS.map(q=>Math.hypot(q.x-a,q.z-b)-q.r-DS));if(room(x,z)>=.050)return[x,z];if(!POOLS){POOLS=[];for(let a=-6.500;a<=6.500;a+=.500)for(let b=TOP+1.900;b<=END-.300;b+=.500)if(room(a,b)>=.050)POOLS.push([a,b])}
  const ok=POOLS.filter(q=>q[0]>=lo&&q[1]>=top);return ok.length?ok.sort((p,q)=>Math.hypot(p[0]-x,p[1]-z)-Math.hypot(q[0]-x,q[1]-z))[0].slice():[x,z]},lies=()=>G.die||=berthDie((Math.random()-.5)*11,TOP+Math.random()*(END-TOP));
/* the die hits an island: a thump, a puff of sand, and its palms shake. A volcano spits */
function bump(L,v){play('thump',v);const k=clamp(v/14,.250,1),d=dice[0].position,a=Math.atan2(d.z-L.z,d.x-L.x);for(const p of PALMS)if(p.P===L.P)p.gale=Math.max(p.gale,1.700*k);spray({x:L.x+L.r*.920*Math.cos(a),z:L.z+L.r*.920*Math.sin(a)},['#f3dfa6','#e6c988','#fff3cf','#c9a566'],Math.round(8+10*k),.550*k+.250);if(fire&&L.P===HILLP){fire.wild=Math.max(fire.wild,.900*k);tween(900,t=>fire.wild=.900*k*(1-t))}}
let rolling=null,yaw=0;
const paper=fill=>{const a=['....kkkkk....','....kwwwk....','....kwwwk....','....kwwwk....','....kwwwk....','kkkkkwwwkkkkk','kwwwwwwwwwwwk','.kwwwwwwwwwk.','..kwwwwwwwk..','...kwwwwwk...','....kwwwk....','.....kwk.....','......k......'],c=sheet(13,13),g=c.getContext('2d');a.forEach((l,y)=>[...l].forEach((q,x)=>{if(q!=='.'){g.fillStyle=q==='k'?INK:fill;g.fillRect(x,y,1,1)}}));const t=new T3.CanvasTexture(c);t.magFilter=t.minFilter=T3.NearestFilter;t.generateMipmaps=false;return new T3.SpriteMaterial({map:t,alphaTest:.5,depthTest:false})},DOWN=paper(PALE);
/* the arrow over a ship or the die: a fat, round-cornered arrow cut from thick red board, its edges bevelled to catch the light, set in a cream rim with an ink line round it, and a lick of gloss down one side. Over a ship bound to meet the pirates it is black, with a skull */
let nudged=-9;const makeArrow=(()=>{const kept=[];return warn=>{if(!kept[warn]){const o=new T3.Group(),pts=[[0,0],[.640,.640],[.300,.640],[.300,1.300],[-.300,1.300],[-.300,.640],[-.640,.640]],round=(p,k)=>{const s=new T3.Shape(),n=p.length;for(let i=0;i<n;i++){const a=p[(i+n-1)%n],b=p[i],c=p[(i+1)%n],to=(q,m)=>{const d=Math.hypot(q[0]-b[0],q[1]-b[1]),t=Math.min(.45,m/d);return[b[0]+(q[0]-b[0])*t,b[1]+(q[1]-b[1])*t]},u=to(a,k),v=to(c,k);s[i?'lineTo':'moveTo'](...u);s.quadraticCurveTo(...b,...v)}s.closePath();return s},
      cut=(shape,depth,size,thick,seg)=>{const g=new T3.ExtrudeGeometry(shape,{depth,bevelEnabled:true,bevelSize:size,bevelThickness:thick,bevelSegments:seg,curveSegments:5});g.translate(0,0,-depth/2);return g},add=(g,m,z=0)=>{const q=new T3.Mesh(g,m);q.position.z=z;q.renderOrder=9;o.add(q)},body=round(pts,.110),flat0=c=>new T3.MeshBasicMaterial({color:c,transparent:true});
    add(cut(body,.140,.135,.020,1),flat0(NAVY));add(cut(body,.215,.080,.020,1),new T3.MeshLambertMaterial({color:0xfff3d0,emissive:0x5a4a2a,transparent:true}));
    /* the board itself, lighter at the top and richer toward the point */
    {const g=cut(round(pts,.110),.250,.018,.075,3),p=g.attributes.position,a=new T3.Color(warn?0x3b4254:0xff6b45),b=new T3.Color(warn?0x0d1018:0xe01e10),c=new T3.Color(),col=[];for(let i=0;i<p.count;i++){const t=clamp(p.getY(i)/1.150,0,1);c.copy(b).lerp(a,t*t*(3-2*t));if(Math.abs(p.getZ(i))<.120)c.multiplyScalar(.720);col.push(c.r,c.g,c.b)}g.setAttribute('color',new T3.Float32BufferAttribute(col,3));add(g,new T3.MeshLambertMaterial({vertexColors:true,emissive:warn?0x0a0c12:0x4a0a04,transparent:true}))}
    /* gloss, front and back */
    for(const f of [1,-1]){const z=f*.206,shine=(p,c)=>{const g=new T3.ShapeGeometry(round(p,.050),3);add(g,new T3.MeshBasicMaterial({color:c,side:T3.DoubleSide,transparent:true}),z)};if(!warn){shine([[-.205,.800],[-.115,.800],[-.115,1.190],[-.205,1.190]],0xffd9c4);shine([[-.205,.690],[-.115,.690],[-.115,.755],[-.205,.755]],0xffd9c4);shine([[-.450,.560],[-.340,.560],[-.150,.370],[-.205,.315]],0xffa184)}
      else ['.wwww.','wwwwww','w.ww.w','wwwwww','.wwww.','.w..w.'].forEach((l,j)=>[...l].forEach((q,i)=>{if(q!=='w')return;const g=new T3.PlaneGeometry(.098,.098);add(g,new T3.MeshBasicMaterial({color:0xfff6dc,side:T3.DoubleSide,transparent:true}),z+f*.004);o.children[o.children.length-1].position.set((i-2.5)*.096*f,1.030-j*.096,z+f*.004)}))}
    kept[warn]=o}return kept[warn].clone()}})();
/* it hangs before the eye, swaying from side to side so that its thickness shows, and bounces like a ball: long and light at the top, a quick squash at the bottom */
function arrow(k,warn){const a=new T3.Group(),b=new T3.Group();b.add(makeArrow(warn?1:0));a.add(b);a.userData={k,b,at:V(0,0,0),born:0};above.add(a);return a}
const EYEZ=V(0,0,1),EYEY=V(0,1,0);
function bounce(a,strength=1){const {k,b,at,up,born}=a.userData,t=CALM?.5:clock*1.350-at.x*.045-at.z*.045,u=t-Math.floor(t),h=4*u*(1-u),hit=Math.exp(-Math.min(u,1-u)*13),grow=Math.min(1,(clock-born)*4),pop=grow<1?1-(1-grow)**3*(1+Math.sin(grow*PI)*.4):1;
  EYEZ.set(0,0,1).applyQuaternion(cam.quaternion);EYEY.set(0,1,0).applyQuaternion(cam.quaternion);a.position.copy(at).addScaledVector(EYEZ,3).addScaledVector(EYEY,(up?-1:1)*(.080+.560*h*strength+1.100*Math.max(0,1-(clock-nudged)*2.500)*(a===nod?0:1)));a.quaternion.copy(cam.quaternion);
  const swing=CALM?.300:.620*Math.sin(clock*2.120-at.x*.200-at.z*.200);b.rotation.set(-.100,swing,up?PI:0);const q=CALM?0:.250*hit*strength,tall=CALM?0:.070*(1-hit)*Math.abs(1-2*u);b.scale.set(k*pop*(1+q*.550-tall*.400),k*pop*(1-q+tall),k*pop*(1+q*.550))}
const nod=arrow(1.080);nod.visible=false;
let poise=null;const rock=new T3.Quaternion(),tilt=new T3.Euler(),GILT=new T3.Color(0xffc94d);
const RING=paint(24,24,g=>{g.fillStyle='#fff';for(let y=0;y<24;y++)for(let x=0;x<24;x++){const d=Math.hypot(x-11.500,y-11.500);if(d>9&&d<11.600&&(d<10.800||(x+y)&1))g.fillRect(x,y,1,1)}});RING.magFilter=RING.minFilter=T3.NearestFilter;RING.generateMipmaps=false;
const foamRing=(()=>{const q=new T3.Mesh(new T3.PlaneGeometry(1,1),new T3.MeshBasicMaterial({map:RING,transparent:true,depthWrite:false}));q.rotation.x=-PI/2;q.renderOrder=3;q.visible=false;scene.add(q);return q})();
/* a chance step: a little raft of lashed logs with a card on it and a fat question mark standing on the card. It rides the swell, rocks when a ship goes by, and ducks under a ship that stops on it */
const RAFTS=[...MARK].filter(([,k])=>k==='c').map(([i],n)=>{const base=mould('raft',()=>{const o=new T3.Group(),add=(q,x,y,z,rx=0,ry=0,rz=0)=>{q.position.set(x,y,z);q.rotation.set(rx,ry,rz);o.add(q)},WOOD=[0xb07a3c,0x9a6433,0xbd8848,0xa36d38];
      for(let k=0;k<4;k++){const l=[1.300,1.440,1.380,1.260][k],z=(k-1.5)*.270;add(lined(new T3.CylinderGeometry(.135,.135,l,8),lam(WOOD[k]),1.260,1.050,1.260),0,.050,z,0,0,PI/2);for(const x of [-1,1]){add(mesh(new T3.CylinderGeometry(.112,.112,.020,8),lam(0xf0cf8e),false),x*(l/2+.008),.050,z,0,0,PI/2);add(mesh(new T3.CylinderGeometry(.050,.050,.026,6),lam(0xb98448),false),x*(l/2+.010),.050,z,0,0,PI/2)}}
      for(const x of [-.560,.560])for(const d of [-.030,.030])add(mesh(new T3.BoxGeometry(.040,.030,1.110),lam(0xf3e2b4),false),x+d,.190,0);
      add(lined(new T3.BoxGeometry(.900,.050,.960),lam(0xd8412f),1.090,1.500,1.080),0,.205,0);add(mesh(new T3.BoxGeometry(.770,.030,.830),lam(0xfff0cc),false),0,.232,0);for(const x of [-1,1])for(const z of [-1,1])add(mesh(new T3.CylinderGeometry(.040,.040,.030,6),lam(0xffd238),false),x*.385,.240,z*.415);
      add(mesh(new T3.CylinderGeometry(.020,.024,.620,6),lam(0x6b4423)),-.610,.380,-.460);add(mesh(new T3.SphereGeometry(.040,6,5),lam(0xffd238),false),-.610,.700,-.460);return o}),
    sign=mould('what',()=>{const o=new T3.Group(),z=.100;['.www.','ww.ww','...ww','..ww.','..w..','.....','..w..'].forEach((l,j)=>[...l].forEach((q,i)=>{if(q!=='w')return;const x=(i-2)*z,y=(j-3)*z,a=mesh(new T3.BoxGeometry(z,.110,z),lam(j<2?0xff6a4a:0xe8301c)),b=new T3.Mesh(new T3.BoxGeometry(z+.070,.075,z+.070),new T3.MeshBasicMaterial({color:NAVY}));a.position.set(x,.020,y);b.position.set(x,-.010,y);o.add(a,b)}));return o}),
    flag=new T3.Mesh(new T3.PlaneGeometry(.300,.180,6,1),new T3.MeshBasicMaterial({color:0xffc928,side:T3.DoubleSide})),o=new T3.Group(),hull=new T3.Group(),ring=new T3.Mesh(new T3.PlaneGeometry(1,1),new T3.MeshBasicMaterial({map:RING,transparent:true,depthWrite:false}));flag.geometry.translate(.150,0,0);{const p=flag.geometry.attributes.position;for(let k=0;k<p.count;k++)p.setY(k,p.getY(k)*(1-p.getX(k)/.330))}
    flag.position.set(-.590,.600,-.460);hull.add(base,sign,flag);ring.rotation.x=-PI/2;ring.position.y=.050;ring.renderOrder=2;o.add(hull,ring);o.scale.setScalar(1.100);o.position.set(STEP[i].x,0,STEP[i].z);scene.add(o);return{i,o,hull,sign,flag,ring,n,low:0,party:-1,w:[0,0,0,0]}});
/* the crossroads: the roundel itself is the top of a thick wooden disc, afloat */
PLATES.forEach((q,n)=>{const t=new T3.CanvasTexture(q.c),o=new T3.Group(),hull=new T3.Group(),R=17.350/16,H=.230,top=new T3.Mesh(new T3.PlaneGeometry(37/16,37/16),new T3.MeshLambertMaterial({map:t,alphaTest:.5})),disc=(a,b,h,y,m)=>{const d=new T3.Mesh(new T3.CylinderGeometry(a,b,h,40),m);d.position.y=y;hull.add(d);return d},ring=new T3.Mesh(new T3.PlaneGeometry(1,1),new T3.MeshBasicMaterial({map:RING,transparent:true,depthWrite:false}));t.magFilter=t.minFilter=T3.NearestFilter;t.generateMipmaps=false;
  top.rotation.x=-PI/2;top.position.y=H+.012;top.receiveShadow=true;hull.add(top);disc(R-.012,R-.030,H*.480,H*.640,lam(0xa36d38)).castShadow=true;disc(R-.004,R-.040,H*.500,H*.220,lam(0x5b3517));disc(R+.040,R+.040,.050,.018,new T3.MeshBasicMaterial({color:NAVY}));
  ring.rotation.x=-PI/2;ring.position.y=.040;ring.renderOrder=2;o.add(hull,ring);o.position.set(q.x,0,q.z);scene.add(o);Object.assign(q,{o,hull,ring,n,low:0,w:[0,0,0,0]})});
/* what every floating thing does: rides the swell, rocks in a wash, and is pressed down by a ship that is on it */
function afloat1(q,dt,sink){const {o,hull,ring,w}=q,t=clock+q.n*2.300,rough=1+2*dusk.value,s=CALM?0:1;let near=9;for(const m of models)if(m.visible)near=Math.min(near,Math.hypot(m.position.x-o.position.x,m.position.z-o.position.z)+Math.max(0,m.position.y-.500));q.low+=((near<1?1:0)-q.low)*Math.min(1,dt*(near<1?12:3.500));for(let j=0;j<4;j+=2){w[j+1]+=(-46*w[j]-3*w[j+1])*dt;w[j]+=w[j+1]*dt}
  hull.position.y=s*rough*(.032*Math.sin(t*1.400)+.011*Math.sin(t*2.600))-sink*q.low;const calm=1-.850*q.low;hull.rotation.set(calm*(s*rough*(.044*Math.sin(t*1.050)+.014*Math.sin(t*2.200))+w[0]*.600),0,calm*(s*rough*.038*Math.cos(t*1.240)+w[2]*.600));ring.scale.setScalar(2.850+.120*s*Math.sin(t*1.400+2));ring.material.opacity=(.300+.120*s*Math.sin(t*1.400+1))*(1-q.low*.500)}
function floats(dt){for(const q of PLATES)afloat1(q,dt,.150);afloat1(FLOAT,dt,0);{const t=CALM?0:clock;FLOAT.hull.rotation.x+=.090*Math.sin(t*1.300);FLOAT.hull.rotation.z+=.080*Math.cos(t*1.050);FLOAT.ring.scale.setScalar(1.120+.080*Math.sin(t*1.400));/* its lamp: a faint light that slowly comes and goes */const k=CALM?.5:.5-.5*Math.cos(t*1.800);FLOAT.shine.material.opacity=(.060+.340*k)*(1-.550*dusk.value);FLOAT.shine.scale.setScalar(1.300+.500*k)}for(const q of RAFTS){const {o,hull,sign,flag,ring,w}=q,t=clock+q.n*2.300,rough=1+2*dusk.value,s=CALM?0:1;o.rotation.y=yaw;
    /* a ship over it, or about to be, presses it down */
    let near=9;for(const m of models)if(m.visible)near=Math.min(near,Math.hypot(m.position.x-o.position.x,m.position.z-o.position.z)+Math.max(0,m.position.y-.500));q.low+=((near<.900?1:0)-q.low)*Math.min(1,dt*(near<.900?12:3.500));
    for(let j=0;j<4;j+=2){w[j+1]+=(-46*w[j]-3*w[j+1])*dt;w[j]+=w[j+1]*dt}
    hull.position.y=s*rough*(.040*Math.sin(t*1.500)+.014*Math.sin(t*2.700))-.300*q.low;hull.rotation.set(s*rough*(.060*Math.sin(t*1.150)+.020*Math.sin(t*2.300))+w[0],.050*s*Math.sin(t*.600),s*rough*.052*Math.cos(t*1.320)+w[2]);
    ring.scale.setScalar(1.950+.110*s*Math.sin(t*1.500+2));ring.material.opacity=(.300+.120*s*Math.sin(t*1.500+1))*(1-q.low);
    /* the question mark breathes and sways; when the step is played it leaps up, spins, and drops back into place */
    let y=.300+.030*s*Math.sin(t*2.100),r=.130*s*Math.sin(t*1.700),k=1+.035*s*Math.sin(t*2.100+.8);if(q.party>=0){q.party+=dt/1.150;const u=q.party;if(u>=1)q.party=-1;else{const a=Math.sin(Math.min(1,u)*PI);y+=1.700*a;r+=ease(u)*PI*4;k*=1+.900*a}}sign.position.set(0,y+(q.party>=0?.300*q.low:0),0);sign.rotation.set(q.party>=0?.300*Math.sin(q.party*PI):0,r,0);sign.scale.setScalar(k);
    const g=flag.geometry.attributes.position,a=.050+.050*rough;for(let v=0;v<g.count;v++)g.setZ(v,s*a*g.getX(v)*3*Math.sin(t*6.500-g.getX(v)*14));g.needsUpdate=true;flag.rotation.y=-.300+.250*Math.sin(t*.900)}}
/* scenery: a small orange buoy riding the swell in one corner of the chart, with a faint light on top. Nothing in the rules knows it is there */
const FLOAT=(()=>{const [x,z]=CHART.buoy||[-7,10.600],hull=mould('float',()=>{const o=new T3.Group(),can=(a,b,h,y,c,n=10,k=1.180)=>{const q=lined(new T3.CylinderGeometry(a,b,h,n),lam(c),k,1.080,k);q.position.y=y;o.add(q)},O=0xff7a1a;
    can(.360,.300,.260,.060,O);can(.372,.372,.070,.110,0xfff3d2,10,1);can(.130,.250,.420,.400,O,8,1.220);can(.196,.212,.100,.390,0xfff3d2,8,1.060);can(.070,.070,.060,.640,0x5b3517,6,1.400);can(.085,.095,.110,.720,0xffd238,6,1.450);return o}),
  o=new T3.Group(),ring=new T3.Mesh(new T3.PlaneGeometry(1,1),new T3.MeshBasicMaterial({map:RING,transparent:true,depthWrite:false}));ring.rotation.x=-PI/2;ring.position.y=.045;ring.renderOrder=2;o.add(hull,ring);o.scale.setScalar(1.250);o.position.set(x,0,z*LONG);const shine=new T3.Sprite(new T3.SpriteMaterial({map:HAZE,blending:T3.AdditiveBlending,transparent:true,depthWrite:false}));shine.position.y=.740;hull.add(shine);scene.add(o);return{o,hull,ring,shine,n:1.300,low:0,w:[0,0,0,0]}})();
/* seagulls, small and round. They sit on the quays, the roofs, the buoy and the open water, take a turn round the chart now and then, and are off at once when a ship comes by */
const gull0=part=>{const o=new T3.Group(),W=0xfffaf0,S=0xa9bac6,K=0x2a3440,Y=0xffa31a,ball=new T3.SphereGeometry(1,12,9),b=(l,h,w,x,y,z,c,edge=1)=>{const q=edge?lined(ball,lam(c),1+.026/l,1+.026/h,1+.026/w):mesh(ball,lam(c),false);q.scale.set(l,h,w);q.position.set(x,y,z);o.add(q)};
    /* half-sizes, then places: a plump body, a big round head, a button of a beak and two dots for eyes */
    if(part==='body'){b(.175,.145,.155,0,0,0,W);b(.080,.045,.075,-.175,.035,0,W);b(.128,.122,.126,.120,.125,0,W);b(.052,.030,.036,.256,.112,0,Y);for(const z of [-.066,.066])b(.026,.032,.024,.205,.190,z,K,0)}
    else if(part==='shut')for(const z of [-.115,.115]){b(.125,.075,.052,-.040,.045,z,S);b(.050,.032,.036,-.155,.060,z*.800,K)}
    else if(part==='legs')for(const z of [-.050,.050])b(.014,.040,.014,.010,-.150,z,Y,0);
    else if(part==='arm')b(.095,.026,.120,0,0,.080,S);
    else{b(.072,.024,.090,-.012,0,.060,S);b(.045,.022,.040,-.024,0,.130,K)}return o},
  /* one on some charts, two on the others */GULLS=[...Array(1+(MAPS.indexOf(CHART)+1)%2)].map((_,n)=>{const o=new T3.Group(),part=k=>mould('gull'+k,()=>gull0(k)),shut=part('shut'),legs=part('legs'),wings=[1,-1].map(s=>{const side=new T3.Group(),root=new T3.Group(),mid=new T3.Group();mid.position.z=.160;mid.add(part('tip'));root.add(part('arm'),mid);side.add(root);side.position.set(.020,.060,s*.085);if(s<0)side.rotation.y=PI;return{side,root,mid,s}});
    /* the far wing is the near one turned about, so its feathers are turned back to face the same way */
    for(const {root,mid,s} of wings)if(s<0){root.children[0].scale.x=-1;mid.children[0].scale.x=-1}
    o.add(part('body'),shut,legs,...wings.map(w=>w.side));o.scale.setScalar(.880);o.visible=false;scene.add(o);return{o,shut,legs,wings,n,spot:null,trip:null,rest:0,fright:-1,face:0,bank:0}});
/* where a gull can land: [x, y, z] on something solid, a patch of open water, or the buoy */
const PERCHES=(()=>{const list=[{buoy:1}];PORTS.forEach(P=>{const on=(x,y,z)=>{const q=P.spot(x,z);list.push({x:q[0],y,z:q[1]})};if(P.kind==='yard')for(const z of [-.500,.900])on(1.600,1.625,z);else if(P.goods)on(-.150,1.310,-.700)});for(const [P,x,z,h] of posts)if(x===.800){const q=P.spot(x,z);list.push({x:q[0],y:h-.050,z:q[1]})}
    const dry=list.length,line=LANE.flatMap(c=>c.line.filter((_,i)=>i%4===0));for(let x=-7;x<=7.010;x+=.700)for(let z=TOP+.700;z<=END-.300;z+=.700){const off=(a,b)=>Math.hypot(a-x,b-z);if(RESTS.every(q=>off(q.x,q.z)>q.r+.900)&&off(FLOAT.o.position.x,FLOAT.o.position.z)>1.300&&(!SLICK||((x-SLICK.x)/SLICK.rx)**2+((z-SLICK.z)/SLICK.rz)**2>1.500)&&line.every(q=>off(q[0],q[1])>1.150))list.push({x,y:0,z,wet:1})}return{dry:list.slice(0,dry),wet:list.slice(dry)}})();
/* and, now and then, the bow of a ship lying still at sea; in dock the bow is under the quay. A gull there rides along with every nod of the hull */
const BOW={'':[.740,.400],t:[.740,.380],f:[.800,.340]},DECKS=[...Array(12)].map((_,i)=>({boat:i,x:0,y:0,z:0})),
  astir=s=>{const m=models[s.boat],b=G.boats[s.boat];return !m||!b||b.gone||b.port!=null||!m.visible||picked===b||air.has(b.id)||m.position.y>.150||m.scale.x<1},
  bowOf=s=>{const m=models[s.boat],b=G.boats[s.boat];if(m&&b){const [x,y]=BOW[kit(b)];m.body.updateWorldMatrix(true,false);m.body.localToWorld(roost.set(x,y,0));s.x=roost.x;s.y=roost.y;s.z=roost.z}return roost.set(s.x,s.y,s.z)};
/* a gull that settles on the water, or springs off it, leaves two tiny rings that widen and are gone */
const RINGLETS=[...Array(6)].map(()=>{const q=new T3.Mesh(new T3.PlaneGeometry(1,1),new T3.MeshBasicMaterial({map:RING,transparent:true,depthWrite:false}));q.rotation.x=-PI/2;q.position.y=.050;q.renderOrder=2;q.visible=false;q.userData.t=9;scene.add(q);return q}),
  wavelet=(x,z)=>{if(!CALM)for(const late of [0,.200]){const q=RINGLETS.reduce((a,b)=>b.userData.t>a.userData.t?b:a);q.userData.t=-late;q.position.x=x;q.position.z=z}},
  widen=dt=>{for(const q of RINGLETS){const t=q.userData.t=Math.min(9,q.userData.t+dt/.950);q.visible=t>=0&&t<1;if(q.visible){q.scale.setScalar(.300+.750*(1-(1-t)**2));q.material.opacity=.600*(1-t)}}};
const roost=V(0,0,0),perchAt=s=>s.boat>=0?bowOf(s):s.buoy?FLOAT.hull.localToWorld(roost.set(0,.790,0)):roost.set(s.x,s.wet?.020+(CALM?0:.026*Math.sin(clock*1.700+s.x*3+s.z)):s.y,s.z);
/* everything a gull minds: a ship under way, pirates included, a die in the air, and a storm however still it is */
const SCARES=[];function alarms(dt){SCARES.length=0;const add=(p,r)=>SCARES.push([p.x,p.z,r]);for(const m of [...models,...CREW,...COPS,...JAWS?[JAWS.o]:[]]){const p=m.position,w=m.userData.near??={x:p.x,z:p.z},d=Math.hypot(p.x-w.x,p.z-w.z);w.x=p.x;w.z=p.z;if(m.visible&&d>.350*dt)add(p,2.100)}if(rolling)add(dice[0].position,2.300);for(const e of EYE)if(e.visible)add(e.position,2.900)}
const scary=(x,z,more=0)=>SCARES.some(([a,b,r])=>Math.hypot(a-x,b-z)<r+more);
/* somewhere free and quiet to land: as often on the water as on something dry, and about one time in five on a ship at rest */
function haven(g){const free=s=>{if(s===g.spot||GULLS.some(q=>q.spot===s))return false;const p=perchAt(s);return !scary(p.x,p.z,.900)&&!models.some(m=>m.visible&&Math.hypot(m.position.x-p.x,m.position.z-p.z)<1.100)&&!(dice[0].visible&&Math.hypot(dice[0].position.x-p.x,dice[0].position.z-p.z)<1.700)},some1=a=>a.length?a[rnd(a.length)]:null,some=l=>some1(l.filter(free));
  if(!CALM&&Math.random()<.220){const s=some1(DECKS.filter(s=>s!==g.spot&&!astir(s)&&!(models[s.boat].work>.150)&&GULLS.every(q=>q.spot!==s)).filter(s=>{const p=perchAt(s);return !scary(p.x,p.z,.900)&&!(dice[0].visible&&Math.hypot(dice[0].position.x-p.x,dice[0].position.z-p.z)<1.700)}));if(s)return s}
  const [a,b]=Math.random()<.5?[PERCHES.wet,PERCHES.dry]:[PERCHES.dry,PERCHES.wet];return some(a)||some(b)}
/* one flight: up and away from whatever is near, a lazy way round over the sea, and a long glide down to the place chosen */
function takeOff(g){const to=haven(g);if(!to)return false;const p=g.o.position.clone(),near=SCARES.slice().sort((a,b)=>Math.hypot(a[0]-p.x,a[1]-p.z)-Math.hypot(b[0]-p.x,b[1]-p.z))[0],up=!!g.trip,a=up?-g.face:near?Math.atan2(p.z-near[1],p.x-near[0])+(Math.random()-.5)*.800:Math.random()*2*PI,edge=v=>v.set(clamp(v.x,-7.200,7.200),v.y,clamp(v.z,TOP+.400,END-.200)),way=[p,edge(V(p.x+Math.cos(a)*1.500,Math.max(p.y,up?1.300:p.y+1),p.z+Math.sin(a)*1.500))];
  const end=perchAt(to).clone(),n=2+rnd(3),mid=way[1].clone().lerp(end,.5),turn=Math.random()<.5?1:-1,a0=Math.random()*2*PI;for(let i=0;i<n;i++){const t=a0+turn*i*1.500,r=2.600+Math.random()*2.200;way.push(edge(V(mid.x+Math.cos(t)*r,2.300+Math.random()*.900,mid.z+Math.sin(t)*r)))}
  const last=way[way.length-1],d=Math.hypot(end.x-last.x,end.z-last.z)||1,k=Math.min(1.600,d*.5)/d;way.push(V(end.x+(last.x-end.x)*k,end.y+.750,end.z+(last.z-end.z)*k),end);const line=new T3.CatmullRomCurve3(way,false,'centripetal');
  g.trip={line,long:line.getLength(),at:0,v:up?2.600:1.200,flap:Math.random()*6};g.spot=to;g.fright=-1;return true}
const aim=V(0,0,0),ahead=V(0,0,0);
function gulls(dt){alarms(dt);widen(dt);for(const g of GULLS){const {o}=g;
    if(!g.spot){g.spot=haven(g);if(!g.spot)continue;g.rest=clock+4+g.n*5+Math.random()*8;g.face=Math.random()*2*PI;o.visible=true}
    if(!g.trip){const p=perchAt(g.spot),wet=!!g.spot.wet;o.position.copy(p);o.position.y+=wet?.070:.166;/* the water gives under it as it settles, and lifts it again */if(wet&&g.dip!==undefined){g.dip+=dt;if(g.dip<1.500)o.position.y-=.060*Math.sin(g.dip*9)*Math.exp(-g.dip*3.500)}
      /* a start: each a blink after the last, and one of them cries out */
      if(g.fright<0&&(scary(p.x,p.z)||g.spot.boat>=0&&astir(g.spot)))g.fright=clock+Math.random()*.220;if(g.fright>=0&&clock>g.fright||!CALM&&clock>g.rest){const cry=g.fright>=0&&clock>startled+4;if(takeOff(g)){if(cry){startled=clock;play('gull')}if(wet)wavelet(p.x,p.z);if(wet&&!CALM)for(let i=0;i<4;i++)fleck(p.x,.060,p.z,(Math.random()-.5)*.800,.700+Math.random()*.500,(Math.random()-.5)*.800,.400,.045)}else{g.fright=-1;g.rest=clock+2}}
      else{const t=clock*.700+g.n*2.100,look=CALM?0:.350*Math.sin(t)*Math.max(0,Math.sin(t*.370));o.rotation.set(0,g.face+look,wet&&!CALM?.050*Math.sin(clock*1.900+g.n):0)}}
    if(g.trip){const f=g.trip,left=f.long-f.at,to=perchAt(g.spot);
      /* the place is no good any more: go round again */
      if((left<2.200&&left>.300&&scary(to.x,to.z)||g.spot.boat>=0&&astir(g.spot))&&takeOff(g))continue;
      f.v+=(Math.min(2.900,.700+left*1.150)-f.v)*Math.min(1,dt*2.200);f.at=Math.min(f.long,f.at+f.v*dt);const u=f.at/f.long;f.line.getPointAt(u,aim);f.line.getPointAt(Math.min(1,u+.012),ahead);if(left<.700)aim.y+=(to.y+(g.spot.wet?.070:.166)-aim.y)*(1-left/.700);
      const dx=ahead.x-aim.x,dz=ahead.z-aim.z;let turn=0;if(Math.hypot(dx,dz)>.004){turn=-Math.atan2(dz,dx)-g.face;turn=Math.atan2(Math.sin(turn),Math.cos(turn));turn=clamp(turn*Math.min(1,dt*7),-5*dt,5*dt);g.face+=turn}g.bank+=(clamp(turn/Math.max(dt,.001)*.300,-.600,.600)-g.bank)*Math.min(1,dt*5);
      const climb=clamp((ahead.y-aim.y)/(Math.hypot(dx,dz)+.050),-.500,.700),work=left<1.300||climb>.080||f.at<1.500?1:Math.max(0,Math.sin(clock*.900+g.n*2))**.5*.700;f.flap+=dt*(9+9*work);const beatAt=Math.sin(f.flap),big=.120+.650*work;
      o.position.copy(aim);o.rotation.set(-g.bank,g.face,left<1?.250:climb*.500,'YXZ');for(const {root,mid} of g.wings){root.rotation.x=-.140-big*beatAt;mid.rotation.x=.180+big*.800*Math.sin(f.flap+.900)}
      if(f.at>=f.long){if(g.spot.wet){g.dip=CALM?9:0;wavelet(to.x,to.z)}g.trip=null;g.bank=0;g.rest=clock+9+Math.random()*20}}
    const flying=!!g.trip;g.shut.visible=!flying;g.legs.visible=!flying&&!g.spot.wet;for(const w of g.wings)w.side.visible=flying}}
let startled=0;
/* its moment: up goes the question mark in a puff of gold */
const cheer=at=>{const q=RAFTS.find(q=>q.i===at);if(!q)return;q.party=0;const p=V(q.o.position.x,.700,q.o.position.z);for(let i=0;i<(CALM?4:16);i++){const a=i/16*2*PI,v=.900+Math.random()*1.100,f=fleck(p.x,p.y,p.z,Math.cos(a)*v,1.900+Math.random()*1.200,Math.sin(a)*v,.700+Math.random()*.400,.050+Math.random()*.045);f.dry=1;f.c=GOLDS[i%3]}},GOLDS=['#ffd238','#fff3b0','#ffb01f'].map(c=>new T3.Color(c));
/* the die is always afloat: one motion that never switches off. A throw only hides the swell for as long as the die is in the air, and it swells up again from nothing as the die comes to rest */
const LOW=DS*RS-.800,bob={rise:0,eager:0,stir:0,foam:0,hop:0,t:0};buoy.v.value=1;
function beckon(call){const d=dice[0],dt=clamp(clock-bob.t,0,.050);bob.t=clock;buoy.t.value=clock%1000;const toward=(k,to,rate)=>bob[k]+=(to-bob[k])*(1-Math.exp(-dt*rate)),wet=d.visible&&(!rolling||rolling.k>rolling.wet);
  toward('foam',wet?1:0,wet?3.500:14);const s=CALM?0:bob.rise;foamRing.visible=d.visible&&bob.foam>.020;if(wet||bob.foam<.050)foamRing.position.set(d.position.x,.055,d.position.z);foamRing.scale.setScalar(2.500+.250*bob.foam+.260*Math.sin(clock*1.700+2)*s);foamRing.material.opacity=bob.foam*(.420+.180*Math.sin(clock*1.700+.800));
  nod.userData.at.set(d.position.x,d.position.y+.350,d.position.z);if(nod.visible)bounce(nod);else nod.userData.born=clock;
  if(rolling||!d.visible){bob.rise=bob.eager=bob.stir=0;poise=null;return}
  poise??=d.quaternion.clone();bob.rise=Math.min(1,bob.rise+dt*.800);toward('stir',call?1:0,3);toward('eager',bob.stir,4);const f=ease(bob.rise)*(CALM?0:1);
  /* low in the water, rising and dipping with the swell; on your go it rides a little higher and rocks more, never in fits and starts */
  const e=bob.eager*f;bob.hop+=dt*(1.700+1.500*bob.eager);
  tilt.set((.062+.050*e)*f*Math.sin(clock*1.270)+.045*e*Math.sin(clock*3.900),.070*e*Math.sin(clock*2.300),(.052+.050*e)*f*Math.sin(clock*1.030+1.300)+.045*e*Math.sin(clock*3.300+2));d.quaternion.copy(rock.setFromEuler(tilt)).multiply(poise);
  d.position.y=LOW+(.100+.050*e)*f*Math.sin(bob.hop)+.080*e}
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
const seat=()=>dice.forEach((d,i)=>{poise=null;bob.rise=0;const n=G.dice?G.dice[i]:[5,2][i];const [x,z]=lies();d.position.set(x,LOW,z);d.quaternion.copy(square(new T3.Quaternion().setFromUnitVectors(V(...AX[FACE.indexOf(n)]),V(0,1,0))));d.scale.setScalar(RS);d.visible=true});
/* One whole throw, worked out before it is shown: the die leaps out of the water from exactly where and how it floats, skips
   over the sea, bounces off the islands, and as it slows the water takes hold: it sinks in, rights itself, drifts clear of
   the docks and comes to rest floating. There is no floor to land on and no step at which one motion is swapped for another */
const HALF=DS*RS,GRAV=38,GIRTH=1.120,CORNERS=[...Array(8)].map((_,i)=>V(i&1?HALF:-HALF,i&2?HALF:-HALF,i&4?HALF:-HALF)),MASS=2/3*HALF*HALF,UP=V(0,1,0);
const upper=q=>{let best=0,y=-2;const v=V(0,0,0);AX.forEach((a,i)=>{const h=v.set(...a).applyQuaternion(q).y;if(h>y){y=h;best=i}});return[best,y]};
const BUMPERS=LANDS.map(L=>{const R=(L.r*L.r+L.h*L.h)/(2*L.h);return{L,x:L.x,y:L.h-R,z:L.z,r:R+GIRTH}});
function flight(p0,q0){const p=p0.clone(),q=q0.clone(),v=V(0,0,0),w=V(0,0,0),h=1/240,film=[],r=V(0,0,0),u=V(0,0,0),f=V(0,0,0),tq=V(0,0,0),n=V(0,0,0),dq=new T3.Quaternion(),aim=Math.random()*PI*2,push=17+Math.random()*9,jump=V(Math.cos(aim)*push,11.500+Math.random()*2,Math.sin(aim)*push),spin=V(jump.z*.550+(Math.random()-.5)*14,(Math.random()-.5)*14,-jump.x*.550+(Math.random()-.5)*14),lo=yaw?-5.900:-6.500,top=TOP+1.200;
  let out=false,soft=0,rest=null,wet=0,hits=0,last=-1,seen=0,land=null,far=0,face=-1,firm=0;
  const bounce=(e,L)=>{const vn=v.dot(n);if(vn>=0)return;const k=e*(1-.700*soft);v.addScaledVector(n,-(1+k)*vn);/* a glancing blow sets it spinning */u.copy(v).addScaledVector(n,-v.dot(n));w.add(r.copy(n).multiplyScalar(-GIRTH).cross(u.multiplyScalar(-.120)).multiplyScalar(1/MASS));if(-vn>2.500){hits+=L?1:0;seen=-vn;land=L}};
  for(let i=0;i<1500;i++){const t=i*h;
    if(t<.080){v.addScaledVector(jump,h/.080);w.addScaledVector(spin,h/.080)}
    if(!soft&&out&&(t>1.500||t>.750&&Math.hypot(v.x,v.z)<9)&&p.y<HALF*1.500){soft=1e-4;wet=film.length;rest=berthDie(p.x+v.x*.220,p.z+v.z*.220)}
    if(soft)soft=Math.min(1,soft+h/.500);
    /* the sea: a hard, springy skin to something fast, and soft water to something slow */
    const K=900*Math.pow(GRAV/(4*.800)/900,soft),damp=1.500*soft,give=.420+.580*soft;f.set(0,-GRAV,0);tq.set(0,0,0);let low=9;
    for(const c of CORNERS){r.copy(c).applyQuaternion(q);const y=p.y+r.y;low=Math.min(low,y);if(y>=0||!out)continue;u.copy(w).cross(r).add(v);let N=K*-y*(u.y>0?give:1)-damp*u.y;if(N<0)N=0;if(!soft&&u.y<-5&&t-last>.120){last=t;seen=-u.y}const g=-.200*(1-soft)*N/(Math.hypot(u.x,u.z)+.400);u.set(u.x*g,N,u.z*g);f.add(u);tq.add(r.cross(u))}
    if(!out&&low>.020)out=true;
    if(soft){/* it drifts to open water, turns its nearest side up and squares itself to the player */
      f.x+=soft*9*(rest[0]-p.x);f.z+=soft*9*(rest[1]-p.z);const [a,y]=upper(q),axis=V(...AX[a]).applyQuaternion(q);if(a!==face||y<.950){face=a;firm=film.length}tq.multiplyScalar(1-soft);const right=axis.cross(UP),sn=right.length();if(sn>1e-5)right.multiplyScalar(Math.atan2(sn,y)/sn);
      const side=[V(1,0,0),V(0,1,0),V(0,0,1)].map(b=>b.applyQuaternion(q)).sort((a,b)=>Math.abs(a.y)-Math.abs(b.y))[0],hd=Math.atan2(side.z,side.x);right.y+=hd-(Math.round((hd+yaw)/(PI/2))*(PI/2)-yaw);tq.addScaledVector(right,80*soft*MASS)}
    v.addScaledVector(f,h);w.addScaledVector(tq,h/MASS);v.x*=1-h*(.250+4.800*soft);v.z*=1-h*(.250+4.800*soft);w.multiplyScalar(1-h*(.300+10*soft));if(w.length()>26)w.setLength(26);
    p.addScaledVector(v,h);const a=w.length();if(a>1e-6)q.premultiply(dq.setFromAxisAngle(u.copy(w).multiplyScalar(1/a),a*h)).normalize();
    for(const b of BUMPERS){n.set(p.x-b.x,p.y-b.y,p.z-b.z);const d=n.length();if(d>=b.r)continue;/* always off to one side, so that it can never come to lie on top */n.y=Math.min(n.y,.700*Math.hypot(n.x,n.z)+.020);if(Math.hypot(n.x,n.z)<.010)n.x=.050;n.normalize();p.addScaledVector(n,Math.min(b.r-d,9*h));bounce(.720,b.L)}
    for(const [x,z,over] of [[1,0,lo-p.x],[-1,0,p.x-6.500],[0,1,top-p.z],[0,-1,p.z-END]])if(over>0){n.set(x,0,z);p.addScaledVector(n,Math.min(over,9*h));bounce(.600,null)}
    if(i&1){film.push([p.clone(),q.clone(),seen,land]);seen=0;land=null}far=Math.max(far,Math.hypot(p.x-p0.x,p.z-p0.z));
    if(soft===1&&v.length()<.050&&w.length()<.050&&Math.hypot(p.x-rest[0],p.z-rest[1])<.040&&Math.abs(p.y-LOW)<.030&&upper(q)[1]>.9995)break}
  const ok=film.length<745&&!!rest,dead=film.length-1;if(ok){/* the last hair's breadth, spread over the whole of the settling */const e=V(rest[0]-p.x,LOW-p.y,rest[1]-p.z),fix=square(new T3.Quaternion().setFromUnitVectors(V(...AX[face]).applyQuaternion(q),UP).multiply(q)).multiply(q.clone().invert()),none=new T3.Quaternion();for(let k=wet;k<=dead;k++){const m=(k-wet)/(dead-wet),z=m*m*(3-2*m);film[k][0].addScaledVector(e,z);film[k][1].premultiply(none.clone().slerp(fix,z))}}
  return{film,ok,wet,hits,far,face,rest,firm:Math.max(firm,wet+42)}}
function throwDice(n){n=n||1+Math.floor(Math.random()*6);return new Promise(done=>{const d=dice[0];d.visible=true;let best=null,mark=-1;for(let i=0;i<14&&mark<3;i++){const f=flight(d.position,d.quaternion),m=f.ok?1+(f.hits>0&&f.hits<5)+(f.far>4&&f.film.length<560):0;if(m>mark){mark=m;best=f}}
  if(!best.ok){/* it has never happened, but a throw must always end */best.rest=berthDie(d.position.x,d.position.z);best.face=upper(best.film[best.film.length-1][1])[0];best.last=1}
  G.die=best.rest;rolling={...best,k:0,seen:0,n,done,turn:new T3.Quaternion().setFromUnitVectors(V(...AX[FACE.indexOf(n)]),V(...AX[best.face]))}})}
const WHITE=['#ffffff','#e4f6fb','#a9dbe8','#ffffff'],twist=new T3.Quaternion();
function physics(dt){const r=rolling,d=dice[0],end=r.film.length-1;r.k=Math.min(end,r.k+dt*1.300*120);const a=Math.floor(r.k),b=Math.min(end,a+1),m=r.k-a;
  d.position.lerpVectors(r.film[a][0],r.film[b][0],m);d.quaternion.copy(r.film[a][1]).slerp(r.film[b][1],m);
  /* the side that was rolled is turned to the top while it is spinning through the air */
  {const z=clamp(r.k/50,0,1);d.quaternion.multiply(twist.identity().slerp(r.turn,z*z*(3-2*z)))}
  for(;r.seen<=a;r.seen++){const [q,,v,L]=r.film[r.seen];if(r.seen===2||r.seen===r.wet){splash({x:q.x,z:q.z,r:0});play('drop')}if(!v)continue;if(L)bump(L,v);else{play('knock',v);if(q.y<HALF*2.200&&v>5)spray({x:q.x,z:q.z},WHITE,6,.450)}}
  if(r.done&&(r.k>=r.firm||r.k>=end)){const f=r.done;r.done=null;f([r.n])}if(r.k>=end){if(r.last)seat();rolling=null}}

/* ---------- time ---------- */
let tweens=[];const tween=(ms,f)=>new Promise(r=>tweens.push({t:0,ms:ms||1,f,r})),wait=ms=>tween(ms,()=>{}),ease=t=>t<.5?2*t*t:1-(2-2*t)**2/2;
const go=async f=>{const k=token;try{await f()}catch(e){if(k===token)throw e}};

/* ---------- where a boat sits ---------- */
const dockAt=(P,b)=>{const q=P.berths[b.slot],k=b.tank?.050:b.fast?.010:-.060;return{...q,x:q.x+P.ox*k,z:q.z+P.oz*k}};
const bearing=at=>STEP[at].r;
const pose=b=>b.port!=null?dockAt(PORTS[b.port],b):{x:STEP[b.at].x,z:STEP[b.at].z,y:0,r:bearing(b.at,b.prev)};
const put=(b,q)=>{const m=models[b.id];m.position.set(q.x,q.y,q.z);m.rotation.set(0,q.r,0);m.scale.setScalar(BS);m.visible=true};
function lay(){air.clear();foam.length=0;models.forEach(m=>scene.remove(m));models=G.boats.map(b=>{const m=makeBoat(TINT[b.p],0,kit(b));scene.add(m);return m});G.boats.forEach(b=>{if(b.gone)models[b.id].visible=false;else put(b,pose(b));stow(b)});shelves();embers();for(const c of COPS)c.userData.set=c.userData.held=0;if(JAWS)JAWS.set=JAWS.held=JAWS.open=0;tri.position.set(G.tri[0],0,G.tri[1]);G.more.forEach(([x,z],i)=>EYE[i+1].position.set(x,0,z));EYE.forEach((e,i)=>{e.visible=i<STORMS||G.wet>0;e.scale.setScalar(1)});dusk.value=NIGHT||G.wet?1:0}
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

/* ---------- playing ---------- */
const berth=(p,b)=>SLOTS(PORTS[p].n).find(s=>!G.boats.some(o=>o!==b&&o.port===p&&o.slot===s));
/* everywhere a ship can go with n steps: any dock it can use on the way, and the end of every lane it could follow. It never sails further than it rolled.
   A storm or a full dock is a wall, and nobody can stop on top of their own ship: then the ship stops short, on the nearest empty step behind, and queues there */
/* a yard that builds ships can sell this player one more, if there is a berth to put it in */
const roomy2=(p,b)=>BOAT>0&&G.cash[b.p]>=BOAT&&fleet(b.p).length<MOST&&SLOTS(PORTS[p].n).filter(s=>!G.boats.some(o=>o!==b&&o.port===p&&o.slot===s)).length>1;
const useful=(p,b)=>PORTS[p].pays?b.hold.length>0:PORTS[p].kind==='yard'?fits(b)&&G.cash[b.p]>=FEE||roomy2(p,b):b.hold.length<cap(b)&&G.stock[p]>0;
/* every storm out now, and whether one sits on a step: a storm is a wall, and a ship stops at its edge */
const storms=()=>!STORMS?[]:G.wet?[G.tri,...G.more]:[G.tri],shut=x=>storms().some(q=>Math.hypot(STEP[x].x-q[0],STEP[x].z-q[1])<CATCH);
function routes(b,n){const out=new Map(),keep=(k,o)=>{if(!out.has(k)||out.get(k).path.length>o.path.length)out.set(k,o)},on=x=>G.boats.find(o=>o!==b&&!o.gone&&o.port==null&&o.at===x),
  queue=path=>{let k=path.length;while(k&&on(path[k-1]))k--;if(k)keep('s'+path[k-1],{b,path:path.slice(0,k),port:null})};
  const walk=(at,path,used)=>{for(const x of NEXT[at]){const way=[...path,x],p=PORTAT.get(x),spent=used+(MARK.get(x)==='o'?2:1);/* oil on the water takes two */
    if(shut(x)||p!==undefined&&berth(p,b)===undefined){queue(path);continue}
    if(p!==undefined&&useful(p,b)){keep('p'+p,{b,path:way,port:p,slot:berth(p,b)});if(spent>=n)continue}
    if(spent<n)walk(x,way,spent);else if(on(x)?.p===b.p)queue(path);else keep('s'+x,{b,path:way,port:null})}};
  walk(b.at,[],0);return[...out.values()]}
const ends=o=>pose({at:o.path[o.path.length-1],prev:o.path[o.path.length-2]??o.b.at,port:o.port,slot:o.slot,tank:o.b.tank,fast:o.b.fast});
let picked=null;
/* the ships off the water, and how far up each one is */
const air=new Map(),HIGH=1.900,ringP=new T3.MeshBasicMaterial({color:0xfffbe8,transparent:true,opacity:.950,depthWrite:false});
const STUDIO=new T3.Scene(),lensP=new T3.OrthographicCamera(-1,1,1,-1,.1,40),shots=new Map();{const l=new T3.DirectionalLight(0xfff0cf,.80);l.position.set(-3,8,7);STUDIO.add(l,new T3.HemisphereLight(0xdcecff,0xc9b684,.62))}
function shoot(key,make,W,H,span,{turn=-.420,up=.560,y=.300}={}){if(shots.has(key))return shots.get(key);const o=make(),rt=new T3.WebGLRenderTarget(W,H,{minFilter:T3.NearestFilter,magFilter:T3.NearestFilter}),was=gl.getClearColor(new T3.Color()).clone(),al=gl.getClearAlpha(),buf=new Uint8Array(W*H*4);o.rotation.y=turn;o.position.set(0,0,0);o.visible=true;STUDIO.add(o);Object.assign(lensP,{left:-span/2,right:span/2,top:span*H/W/2,bottom:-span*H/W/2});lensP.position.set(0,y+12*Math.sin(up),12*Math.cos(up));lensP.lookAt(0,y,0);lensP.updateProjectionMatrix();
  gl.setClearColor(0,0);gl.setRenderTarget(rt);gl.clear();gl.render(STUDIO,lensP);gl.readRenderTargetPixels(rt,0,0,W,H,buf);gl.setRenderTarget(null);gl.setClearColor(was,al);STUDIO.remove(o);rt.dispose();
  const c=sheet(W,H),g=c.getContext('2d'),im=g.createImageData(W,H),d=im.data,on=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&buf[((H-1-y)*W+x)*4+3]>90,k=rgb(INK);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=(y*W+x)*4,j=((H-1-y)*W+x)*4;if(on(x,y)){for(let q=0;q<3;q++)d[i+q]=clamp(Math.round(buf[j+q]/255*13+(MESH[y&3][x&3]-7.500)/16*.700),0,13)*255/13;d[i+3]=255}else if(on(x-1,y)||on(x+1,y)||on(x,y-1)||on(x,y+1)){d[i]=k[0];d[i+1]=k[1];d[i+2]=k[2];d[i+3]=255}}g.putImageData(im,0,0);shots.set(key,c);return c}
const ABOARD=[['oil','banana'],['banana','coffee'],['coffee','oil'],['oil','coffee']],ship=(tint,hold,k='')=>()=>{const m=makeBoat(tint,0,k);lade(m.cargo,hold);return m};
portrait=(tint,p)=>shoot('b'+tint+p,ship(tint,ABOARD[p%4]),62,39,2.060);
/* the pictures on the cards: the game's own models set out as a small scene and photographed, with the ship that drew the card in its own colours */
const SETS={
  toll(s){quay(s,3.400,1.300,.450,-.500);s.put(shed(),.750,.370,-.550,-1.150,1.250);palm(s,1.850,.300,-.700,1.050);s.put(s.boat(ABOARD[s.p%4]),-1.300,0,.550,.300,1.250);coins(s,1.500,.370,-.020,3);coins(s,1.760,.370,-.120,5);return{at:[-.050,.620,0],from:[.650,2.200,6.600],lens:21}},
  customs(s){quay(s,4.400,1.500,0,.300);for(const [x,z] of [[-1.600,.300],[-1.100,.380],[-1.350,-.080]])s.put(unit('oil',1),x,.370,z,.4*x,1.250);for(const [x,y,z,r] of [[-.250,0,.450,.120],[.480,0,.400,-.100],[.110,.290,.430,.060]])s.put(unit('coffee'),x,.370+y,z,r,1.120);for(const [x,y,z,r] of [[1.230,0,.450,-.200],[1.210,.300,.430,.120],[1.830,0,.300,.300]])s.put(unit('banana'),x,.370+y,z,r,1.150);s.put(s.boat([]),.250,0,-1.150,.080,1.500);return{at:[.050,.640,0],from:[-.700,2.200,6.400],lens:18}},
  repairs(s){const m=s.boat(ABOARD[s.p%4]);m.add(screw());s.put(m,.250,.200,-.100,-.250,1.400).rotation.z=-.300;reef(s);return{at:[.050,.620,.200],from:[-4.300,1.800,4.700],lens:20}},
  rebate(s){quay(s,4.400,1.500,0,.300);for(const [x,z] of [[-1.700,.250],[-1.180,.330],[-1.440,-.150]])s.put(unit('oil',1),x,.370,z,x,1.350);[[-.450,.450,3],[-.030,.300,6],[.390,.500,4],[.810,.280,8],[1.230,.460,5],[1.640,.300,2]].forEach(([x,z,n])=>coins(s,x,.370,z,n,1.600));s.put(s.boat(['oil','oil']),.500,0,-1.150,.080,1.500);return{at:[-.050,.680,0],from:[.500,2.100,6.300],lens:18}},
  boarded(s){s.rover(-.950,-.500,-.650,1.150);s.put(s.boat([s.k,s.k]),1.050,0,.850,.300,1.250);return{at:[.050,1.050,0],from:[.500,1.900,7.600],lens:21}},
  offer(s){s.rover(-1.350,-.400,-.600,1.150);s.put(s.boat([s.k,s.k]),1.550,0,-.100,PI+.250,1.250);const y=raft(s,.250,.950);coins(s,.030,y,.950,4,1.500);coins(s,.460,y,.900,2,1.500);return{at:[.150,.900,.100],from:[0,2.100,7.600],lens:21}},
  robbed(s){s.rover(.250,.250,-.600,1.300);s.put(load2(s.k),-.620,1.080,.680,-.600,1.050);s.put(s.boat([]),2.700,0,-2.700,.300,1.250);return{at:[.450,1.150,0],from:[.300,1.900,7.300],lens:22}},
  spared(s){s.put(s.boat([s.k,s.k]),.550,0,.900,.200,1.450);s.rover(-2.300,-4.600,2.500,1.150);return{at:[-.150,.780,0],from:[.500,1.800,6.900],lens:20}},
  yard(s){quay(s,3.000,1.500,-1.150,-.350);s.put(works(),-.900,.370,-.350,PI/2,1.050);s.put(makeBoat(s.tint,0,'t'),.300,0,1.350,.150,1.150);s.put(makeBoat(s.tint,0,'f'),1.700,0,-.300,.250,1.150);return{at:[0,.780,0],from:[.900,2.500,7.900],lens:20}}};
/* the parts of the sets that the board has no model for */
const planks=(w,d)=>{const t=plank.clone();t.needsUpdate=true;t.repeat.set(w,d);return new T3.MeshLambertMaterial({map:t})};
function quay(s,w,d,x,z){s.put(lined(new T3.BoxGeometry(w,.100,d),planks(w,d),1+.080/w,1.400,1+.080/d),x,.320,z);for(let i=0;i<=4;i++)s.put(lined(new T3.CylinderGeometry(.075,.085,.620,8),beam,1.300,1.050,1.300),x+(i/4-.5)*(w-.160),.180,z+d/2+.020)}
function raft(s,x,z){s.put(lined(new T3.BoxGeometry(1.100,.100,.560),planks(1.100,.560),1.070,1.400,1.120),x,.080,z);return .130}
function coins(s,x,y,z,n,k=1){const g=new T3.CylinderGeometry(.105,.105,.044,12);for(let i=0;i<n;i++){const q=lined(g,lam(i%2?0xffd238:0xf0b52a),1.200,1.250,1.200);s.put(q,x+.014*((i*7)%3-1),y+(.022+i*.050)*k,z+.012*((i*5)%3-1),0,k)}}
function palm(s,x,y,z,k){const o=new T3.Group(),head=new T3.Group(),low=mesh(LEAFK,inkM,false);low.position.y=-.030;head.add(mesh(LEAFA,green[0]),mesh(LEAFB,green[1]),low);head.position.set(.440,.960,0);o.add(mesh(TRUNK,bark),head);s.put(o,x,y,z,2.600,k)}
/* a bronze propeller hung under the stern, one blade of it snapped short */
function screw(){const o=new T3.Group(),gold=lam(0xe0a52e);o.add(lined(new T3.SphereGeometry(.070,8,6),gold,1.300,1.300,1.300));for(let i=0;i<3;i++){const l=i?.300:.110,q=lined(new T3.BoxGeometry(.040,l,.150),gold,1.600,1.120,1.250),a=new T3.Group();q.position.y=l/2+.040;q.rotation.y=.500;a.add(q);a.rotation.x=i*PI*2/3;o.add(a)}o.position.set(-.900,.060,0);o.scale.setScalar(1.150);return o}
function reef(s){const hues=[0xff6f7d,0xff9a3c,0xc15bd0,0xff4f6a,0xffc04a];[[.750,.700],[1.150,.450],[1.600,.300],[.300,.950],[1.900,.750],[-.300,1.100],[1.350,.950],[-1.800,.900],[-2.150,.600]].forEach(([x,z],n)=>{const o=new T3.Group(),m=lam(hues[n%5]);for(let i=0;i<5;i++){const a=i*2.400+n,l=.260+.090*((i*3+n)%4),q=lined(new T3.CylinderGeometry(.045,.062,l,6),m,1.450,1.080,1.450),tip=lined(new T3.SphereGeometry(.068,7,5),m,1.250,1.250,1.250),b=new T3.Group();q.position.y=l/2;tip.position.y=l;b.add(q,tip);b.rotation.set(.550*Math.sin(a),0,.550*Math.cos(a));o.add(b)}s.put(o,x,-.060,z,n,.850+.250*(n%3)/2)})}
const surfM=new T3.MeshBasicMaterial({color:0xfffbe8,transparent:true,opacity:.450,depthWrite:false}),STAGE=new T3.Scene(),SHOTW=208,SHOTH=96,pics=new Map();{const l=lamp(STAGE,1024);l.position.set(-5,9,7);Object.assign(l.shadow.camera,{left:-6,right:6,top:6,bottom:-6});l.shadow.camera.updateProjectionMatrix();const sea=mesh(new T3.PlaneGeometry(120,120),new T3.MeshLambertMaterial({map:water.material.map}),false);sea.rotation.x=-PI/2;STAGE.add(sea)}
function scenic(name,b,k='oil'){const tint=TINT[b.p],key=[name,tint,b.p,k].join();if(pics.has(key))return pics.get(key);const set=new T3.Group(),was=gl.getClearColor(new T3.Color()).clone(),al=gl.getClearAlpha(),W=SHOTW,H=SHOTH;let html='';
  const foam=(x,z,r,l,w)=>{const q=new T3.Mesh(haloG,surfM);q.rotation.set(-PI/2,0,r);q.position.set(x,.020,z);q.scale.set(l,w,1);set.add(q)},s={p:b.p,tint,k,put(o,x,y,z,r=0,n=1){o.position.set(x,y,z);o.rotation.set(0,r,0);o.scale.multiplyScalar(n);set.add(o);return o},boat:hold=>ship(tint,hold)(),rover(x,z,r,n){const c=corsair.clone(true);c.visible=true;/* on the board her masts lean back to be seen from above; here they stand */c.traverse(q=>{if(q.parent===c&&q.rotation.z>.500)q.rotation.z=.100;if(q.parent===c&&q.material?.color?.getHex()===0xd22a1c){q.position.set(-.330,1.900,0);q.rotation.set(0,0,0)}});foam(x,z,r,1.520*n,.900*n);return this.put(c,x,0,z,r,n)}};
  try{const {at,from,lens}=SETS[name](s),eye=new T3.PerspectiveCamera(lens,W/H,3,90),rt=new T3.WebGLRenderTarget(W,H,{minFilter:T3.NearestFilter,magFilter:T3.NearestFilter}),buf=new Uint8Array(W*H*4);eye.position.set(...from);eye.lookAt(...at);STAGE.add(set);
    gl.shadowMap.needsUpdate=true;gl.setClearColor(0,0);gl.setRenderTarget(rt);gl.clear();gl.render(STAGE,eye);gl.readRenderTargetPixels(rt,0,0,W,H,buf);rt.dispose();
    /* a hazy sky behind, then everything put onto few colours with the same dither as the board */
    const c=sheet(W,H),g=c.getContext('2d'),im=g.createImageData(W,H),d=im.data,hi=rgb('#7cc3c4'),lo=rgb('#f6e2a6');for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=(y*W+x)*4,j=((H-1-y)*W+x)*4,sky=buf[j+3]<90,m=(MESH[y&3][x&3]-7.500)/16;for(let q=0;q<3;q++)d[i+q]=clamp(Math.round((sky?hi[q]+(lo[q]-hi[q])*clamp(y/H*2.400,0,1):buf[j+q])/255*15+m*.800),0,15)*17;d[i+3]=255}g.putImageData(im,0,0);html=`<img alt="" width="${W}" height="${H}" src="${c.toDataURL()}">`}catch(e){}
  gl.setRenderTarget(null);gl.setClearColor(was,al);gl.shadowMap.needsUpdate=true;STAGE.remove(set);if(html)pics.set(key,html);return html}
/* on your own go your ships cannot sit still: a small shiver runs through them one after another */
function fidget(dt,mineNow){models.forEach((m,i)=>{const b=G.boats[i];if(!b||b.gone)return;const on=mineNow&&!CALM&&b.p===G.turn&&picked!==b&&!air.has(b.id);m.fuss=clamp(m.fuss+(on?dt*5:-dt*6),0,1);
    const t=clock-b.n*.300,u=(t*.700)%1,k=m.fuss*(.220+.780*(u<.500?Math.sin(u*2*PI):0)),q=clock*1.350+i*1.700,w=m.sway;m.work+=(m.toil-m.work)*Math.min(1,dt*(m.toil>m.work?9:2.500));m.afloat+=((air.has(b.id)?0:b.port==null?1:.550)-m.afloat)*Math.min(1,dt*4);const a=CALM?0:m.afloat*(1+1.350*dusk.value);
    for(let j=0;j<6;j+=2){/* a spring each for heave, roll and pitch */const [f,c]=(j?[60,3.600]:[95,6]).map((v,q)=>v*(q?Math.sqrt(gait(b).spring):gait(b).spring));for(let h=0;h<2;h++){w[j+1]+=(-f*w[j]-c*w[j+1])*dt/2;w[j]+=w[j+1]*dt/2}}
    m.body.rotation.set(.105*k*Math.sin(t*21)+a*(.060*Math.sin(q*.830+1)+.022*Math.sin(q*1.930))+w[2],.085*k*Math.sin(t*17+1),.050*k*Math.sin(t*19+2)+a*(.042*Math.cos(q)+.014*Math.cos(q*2.270+2))+w[4]);m.body.position.y=.080*k*Math.abs(Math.sin(t*10.500))+a*(.048*Math.sin(q)+.014*Math.sin(q*1.700+1))+w[0]+(CALM?0:.011*m.work*Math.sin(clock*41+i))});slap();wakes(dt)}
function hover(dt){if(picked&&!air.has(picked.id))air.set(picked.id,0);for(const [id,was] of air){const b=G.boats[id],m=models[id];if(!m||b.gone){air.delete(id);continue}const held=picked===b,h=clamp(was+dt*(held?2.400:-3.600)/gait(b).pace,0,1),q=pose(b);
    if(!held&&h<=0){grounded(b,q);continue}air.set(id,h);const e=h*h*(3-2*h),k=BS*(1+.160*e),y=e*(HIGH+.150*Math.sin(clock*2.100));m.position.set(q.x,q.y+y,q.z);m.rotation.set(e*.090*Math.sin(clock*1.600),q.r+e*.170*Math.sin(clock*1.050),e*.075*Math.sin(clock*2.200+1));m.scale.setScalar(k);m.halo.position.y=.030-y/k;m.halo.material=ringP}}
/* back on the water */
function grounded(b,q){const m=models[b.id];air.delete(b.id);put(b,q);m.halo.position.y=.030;m.halo.material=haloM;if(b.port==null)splash(q);kick(m,-1.700,0,.500);drops(q.x,q.z,7,.800);play('drop')}
/* setting off: at sea it comes down first, from a berth it swoops straight out onto the lane */
async function descend(b){if(!air.has(b.id))return;const m=models[b.id],q=pose(b),y=m.position.y-q.y,a=m.rotation.clone(),k=m.scale.x,low=(e,all)=>{m.scale.setScalar(k+(BS-k)*e);m.halo.position.y=.030-Math.max(0,m.position.y)/m.scale.x;if(all){m.position.y=q.y+y*(1-e);m.rotation.set(a.x*(1-e),q.r+(a.y-q.r)*(1-e),a.z*(1-e))}};
  if(b.port!=null){air.delete(b.id);tween(420*gait(b).pace,t=>low(ease(t))).then(()=>{m.halo.position.y=.030;m.halo.material=haloM;splash(m.position);play('drop')});return true}
  air.delete(b.id);await tween(280*gait(b).pace,t=>low(t*t,1));grounded(b,q)}
const rival=o=>o.port==null?G.boats.find(x=>x.p!==o.b.p&&x.port==null&&x.at===o.path[o.path.length-1]):null;
const pointer=(q,k=1,warn=false)=>{const a=arrow(.960*k,warn);/* where the score cards would hide it, it points up from below instead */const v=V(q.x-Math.sin(yaw)*(.420+1.500*k),1.600,q.z-Math.cos(yaw)*(.420+1.500*k)),at=seen(v),t=$('#top').getBoundingClientRect(),x=at.x,up=at.y<t.bottom&&x>t.left-16&&x<t.right+16,d=up?-.420:.420;if(up)a.userData.up=1;a.userData.at.set(q.x-Math.sin(yaw)*d*.300,.500,q.z-Math.cos(yaw)*d*.300);a.name='a';a.userData.born=clock;bounce(a);ghosts.push(a)};
/* first pick a ship, then, if there is a choice, where it should go */
function offerShips(){clearGhosts();picked=null;phase='pick';tell(whose(G.turn),'Tap a ship',G.turn);chart(OPTS,G.turn);fleet(G.turn).forEach((b,i)=>{const all=OPTS.filter(o=>o.b===b);if(!all.length)return;pointer(pose(b),1,all.every(risky));$('#sr').insertAdjacentHTML('beforeend',`<button data-s="${b.id}">${KIT[kit(b)]} ${i+1}, carrying ${listed(b)}</button>`)})}
function pickShip(b){const list=OPTS.filter(o=>o.b===b);if(!list.length)return;clearGhosts();picked=b;play('lift');tell(whose(G.turn),'Tap where to go',G.turn);chart(list,b.p);
  list.forEach(o=>{const q=ends(o),foe=rival(o);if(!foe){const g=faded(makeBoat(TINT[b.p],0,kit(b)));g.position.set(q.x,q.y+.05,q.z);g.rotation.y=q.r;g.scale.setScalar(BS);scene.add(g);ghosts.push(g)}if(risky(o))pointer(q,.800,true);$('#sr').insertAdjacentHTML('beforeend',`<button data-o="${OPTS.indexOf(o)}">${o.port!=null?(PORTS[o.port].pays?(PORTS[o.port].x>0?'Far market':'Near market'):PORTS[o.port].kind==='yard'?'Shipyard':'Load '+WORD[PORTS[o.port].kind]):o.path.length+' steps'+({s:', steer the storm',c:', chance card',m:', brings the monsoon'}[MARK.get(o.path[o.path.length-1])]||'')}${foe?', lands on '+who(foe.p):''}${hailed(o)?', next to the police':spotlit(o)?', in a police spotlight':preyed(o)?', next to the shark':risky(o)?', meets the pirates':''}</button>`)});$('#sr').insertAdjacentHTML('beforeend','<button data-back="1">Put the ship back</button>')}
/* the ship itself, model and all, but see-through: where it would come to rest */
const faded=o=>{const fade=m=>{const c=m.clone();c.transparent=true;c.opacity=.600;c.depthWrite=true;return c},mats=[];if(o.halo)o.halo.visible=false;o.traverse(c=>{if(!c.material)return;c.castShadow=false;c.renderOrder=5;c.material=Array.isArray(c.material)?c.material.map(fade):fade(c.material);mats.push(...[].concat(c.material))});o.userData.mats=mats;return o};
const ghosts=[];const clearGhosts=()=>{clearCourse();ghosts.splice(0).forEach(g=>{g.parent.remove(g);if(g.name!=='a')g.userData.mats.forEach(m=>m.dispose())});$('#sr').innerHTML=''};
/* what the wind does: this phone's own guess in a local game, the referee's word in a friends' game */
const drift=async(i=0,far)=>{if(!net)return wander(i,far);const q=await net.next('wind');return[q.x,q.z]},sendOff=o=>net?net.ask({t:'sail',o:OPTS.indexOf(o)}):go(()=>sail(o));
/* no roll of the dice could move a thing: every ship is lost, or hemmed in */
const stuck=()=>!afloat(G.turn).some(b=>[1,2,3,4,5,6].some(n=>routes(b,legs(b,n)).length)),idle0=async()=>{shout(afloat(G.turn).length?'No room to move':'No ships to move');await wait(1100);await pass()};
function begin(){if(G.over!==null)return;sky=false;fleet(G.turn).forEach(b=>delete b.fresh);chips();clearGhosts();save();if(!net&&stuck()){phase='busy';go(idle0);return}if(mine()&&!stuck()){phase='roll';play('yours');tell(whose(G.turn),'Tap the dice',G.turn);$('#sr').innerHTML='<button data-roll="1">Roll the die</button>'}else{phase='busy';tell(whose(G.turn))}if(net)go(async()=>{await net.next('die',1);await roll()});else if(!mine()){go(async()=>{await wait(300);await roll()})}}
/* on to the next player; once everyone has had a go, the cloud takes its turn */
/* the pirates come down on a ship: all its cargo, or a ransom if it has none, or they sink it */
const ball=new T3.SphereGeometry(.150,8,6);
async function plunder(){for(const b of G.boats)if(!b.gone&&b.port==null&&lairs().includes(b.at)){const m=models[b.id],corsair=raider(b.at),you=who(b.p)==='You',from=V(0,0,0),deck=()=>V(corsair.position.x,.700,corsair.position.z);play('raid');shout('Pirates!');await wait(800);m.cargo.getWorldPosition(from);
  if(b.hold.length){const all=b.hold.slice();shout(you?'They take your cargo':`They take ${who(b.p)}’s cargo`);play('robbed');for(const k of all){drop(b,k);stow(b);await hop(k,from,deck())}b.hold=[];stow(b);chips();await wait(700)}
  else if(G.cash[b.p]>=RANSOM){shout(you?`You pay $${RANSOM} ransom`:`${who(b.p)} pays $${RANSOM} ransom`);G.cash[b.p]-=RANSOM;play('robbed');pop(from,'-$'+RANSOM);chips();await wait(1300)}
  else{shout(you?'You can’t pay. Fire!':`${who(b.p)} can’t pay. Fire!`);await wait(500);const p=m.position.clone(),r=m.rotation.y;
    for(let i=0;i<3;i++){const s=new T3.Mesh(ball,new T3.MeshBasicMaterial({color:0x15181f})),a=deck(),c=V(p.x+(i-1)*.350,.250,p.z+(i%2?.200:-.150));launch(s);play('cannon');await tween(300,t=>s.position.set(a.x+(c.x-a.x)*t,a.y+(c.y-a.y)*t+Math.sin(t*PI)*.900,a.z+(c.z-a.z)*t));land1(s);s.material.dispose();splash(c);play('cannon',1);await tween(170,t=>m.rotation.set(.300*Math.sin(t*PI)*(i%2?-1:1),r,.080*i))}
    play('sink');await tween(1400,t=>{const e=t*t;m.position.y=p.y-1.500*e;m.rotation.set(.250*e,r+.500*e,.160+.900*e)});splash(p);b.at=-9;b.gone=SUNK;b.fresh=true;b.sunk=true;b.prev=-1;b.log=[];m.visible=false;m.rotation.set(0,0,0);chips();await wait(500)}
  shout('')}}
/* the volcano goes off: a rock for every step that has been glowing. A ship there loses its cargo and is thrown back to port. Then, more often than not, new steps begin to glow */
const boulder=new T3.IcosahedronGeometry(.300,0);
async function erupt(){if(G.aim.length){fire.wild=1;play('erupt');await tween(700,t=>{scene.position.set(.070*Math.sin(clock*70)*(1-t),0,.070*Math.cos(clock*63)*(1-t))});scene.position.set(0,0,0);
    const hit=G.boats.filter(b=>!b.gone&&b.port==null&&G.aim.includes(b.at)),fly=async(at,k)=>{await wait(k*170);const s=new T3.Mesh(boulder,new T3.MeshBasicMaterial({color:0x2a1716})),glow=new T3.Mesh(boulder,new T3.MeshBasicMaterial({color:0xff7a1c,side:T3.BackSide})),q=STEP[at],a=V(HILL.x,1.900,HILL.z),l=Math.hypot(q.x-a.x,q.z-a.z);glow.scale.setScalar(1.400);s.add(glow);launch(s);play('hurl');await tween(700+l*28,t=>{s.position.set(a.x+(q.x-a.x)*t,a.y*(1-t)+Math.sin(t*PI)*(2.600+l*.120)+.150*t,a.z+(q.z-a.z)*t);s.rotation.set(t*9,t*7,0);s.scale.setScalar(.700+.700*Math.sin(t*PI))});land1(s);s.material.dispose();glow.material.dispose();splash(q);wash(q.x,q.z,.550);play('crash');const m=EMBERS[k];if(m)m.visible=false;
      const b=hit.find(b=>b.at===at);if(b)await tween(260,t=>models[b.id].rotation.z=.500*Math.sin(t*PI*2)*(1-t))};
    await Promise.all(G.aim.map(fly));for(const b of hit){b.hold=[];stow(b);chips();await sendHome(b)}
    tween(1500,t=>fire.wild=1-t)}
  let at;if(net)at=(await net.next('rocks')).at;else if(!G.aim.length&&Math.random()<.250)at=[];else{const set=new Set(),out=G.boats.filter(b=>!b.gone&&b.port==null&&!PORTAT.has(b.at)),sea=STEP.map((_,i)=>i).filter(i=>!PORTAT.has(i));for(let k=0;k<2&&out.length;k++)set.add(out[rnd(out.length)].at);while(set.size<5)set.add(sea[rnd(sea.length)]);at=[...set]}
  G.aim=at;embers();if(at.length){play('rumble');await wait(700)}}
/* a ship thrown clean across the water, back to port */
async function sendHome(b){const m=models[b.id];moor(b);const a=m.position.clone(),q=pose(b),r0=m.rotation.y;play('back');await tween(900,t=>{const e=ease(t),u=Math.sin(t*PI);m.position.set(a.x+(q.x-a.x)*e,a.y+(q.y-a.y)*e+u*2.600,a.z+(q.z-a.z)*e);m.rotation.set(0,r0+(q.r-r0+2*PI)*e,u*.250)});put(b,q);berthed(b);drops(q.x,q.z,12,1);play('bell');await restock(b);await wait(160)}
/* the police: once everyone has had a go each boat sails BEAT steps along the lanes, and its spotlight shows which. It takes either way at a parting, keeps out of the storms, and never makes for a step another of them has picked */
let beams=()=>{const ends=new Set();return G.cops.map(c=>{if(c.gone)return[];const to=[];let at=c.at;while(to.length<BEAT){const ways=NEXT[at].filter(x=>!shut(x));if(!ways.length)break;at=ways.length>1?ways[rnd(ways.length)]:ways[0];to.push(at)}while(to.length&&ends.has(to[to.length-1]))to.pop();ends.add(to.length?to[to.length-1]:c.at);return to})};
/* they sail along their beams, as far as the storm lets them. Every ship at rest in the way is caught */
async function patrol(){const seen=new Set(),live=G.cops.filter(c=>!c.gone&&c.to.length);if(!live.length)return;tell('The police move');play('creep');
  for(let j=0;j<BEAT;j++){let any=false;for(const c of live)if(j<c.to.length&&!c.halt){if(shut(c.to[j]))c.halt=true;else{seen.add(c.at=c.to[j]);any=true}}if(any)await wait(300)}
  for(const c of G.cops){delete c.halt;c.to=[]}
  for(const b of G.boats)if(!b.gone&&b.port==null&&seen.has(b.at))await nick(b);}
/* a caught ship loses its cargo and goes back to port, and its owner pays the fine if they can. What the police seize goes back to the warehouse it came from */
async function nick(b){const you=who(b.p)==='You',m=models[b.id],at=V(0,0,0),had=b.hold.length;m.cargo.getWorldPosition(at);play('siren');shout(you?'The police have you!':`The police catch ${who(b.p)}`);await tween(700,t=>m.rotation.z=.260*Math.sin(t*PI*4)*(1-t));
    for(const k of b.hold)G.stock[PORTS.findIndex(P=>P.kind===k)]++;b.hold=[];stow(b);shelves();if(had)splash(m.position);const pays=G.cash[b.p]>=TICKET;if(pays){G.cash[b.p]-=TICKET;pop(at,'-$'+TICKET)}play(pays?'fee':'drop');chips();shout(you?`Back to port${pays?`, and a $${TICKET} fine`:''}`:`${who(b.p)} goes back to port`);await wait(900);await sendHome(b);chips();shout('')}
/* a police boat the storm has swallowed comes a round nearer to coming back; then every spotlight picks its next steps */
async function watch(){for(const c of G.cops)if(c.gone){if(c.fresh)delete c.fresh;else if(!--c.gone){delete c.gone;c.at=ashore(()=>false);splash(STEP[c.at]);play('spat')}}
  (net?(await net.next('beam')).to:beams()).forEach((to,k)=>G.cops[k].to=to);play('flick');await wait(260)}
/* a sunk ship comes back at the dock it last left */
async function refloat(b){delete b.sunk;moor(b);const q=pose(b),m=models[b.id];put(b,q);stow(b);splash(q);play('back');await tween(700,t=>{const e=ease(t);m.position.y=q.y-1.200*(1-e);m.rotation.z=.400*Math.sin(t*PI*3)*(1-t)});put(b,q);berthed(b);play('bell');await restock(b);chips();await wait(220)}
async function pass(){const free=[0,1,2].filter(i=>!G.hold[i]);G.hold=G.hold.map(n=>Math.max(0,n-1));const s=seated();if(!s.includes(G.first))G.first=s[0];const n=s[(s.indexOf(G.turn)+1)%s.length];await creep();await plunder();await hunt();if(POLICE&&n===G.first)await patrol();if(HILL&&n===G.first)await erupt();
  /* the monsoon lasts until everyone has had two goes, and every storm moves after each of them */
  if(!STORMS){/* fair weather */}else if(STORMS>1){if(n===G.first&&free.length){await wait(200);const list=plan=[];for(const i of free)list.push([i,...await drift(i)]);await fly(list);plan=[]}}
  else if(G.wet){G.wet--;if(!G.wet)await dawn();else if(G.wet<s.length*2&&free.length){await wait(200);const list=plan=[];for(const i of free)list.push([i,...await drift(i)]);await fly(list);plan=[]}}
  else if(n===G.first&&free[0]===0){await wait(260);await fly([[0,...await drift()]])}await surface();if(spent())return finish('The cargo has run out');
  if(G.last==null){if(!G.stock.some(n=>n>0)){G.last=s.length*10;play('bell');shout('Ports empty: ten goes each');await wait(1900)}}else if(--G.last<=0)return finish('Time is up');else if(G.last===s.length){play('bell');shout('Last go each');await wait(1500)}
  if(POLICE&&n===G.first)await watch();if(net)return net.turn();G.turn=n;begin()}
/* nothing left ashore or afloat: whoever has most money wins */
const spent=()=>!G.stock.some(n=>n>0)&&!G.boats.some(b=>b.hold.length);
async function finish(why){shout(why);await wait(1800);const top=Math.max(...seated().map(p=>G.cash[p])),best=seated().filter(p=>G.cash[p]===top);win(best.length>1?-1:best[0])}
/* the end of a game: who won and with how much, over a shower of gold when it was a person, and two plain buttons */
const COIN=['..kkkk..','.kyyggk.','kywyyggk','kyyggygk','kyyggygk','kyyyyggk','.kyyggk.','..kkkk..'],MINT={k:'#5a3208',y:'#ffd238',g:'#e09a1c',w:'#fff7cf'};
const endWin=()=>{$('#win').hidden=true;$('#win').replaceChildren()};
function finale(p,fresh){const box=$('#win'),mineToo=p<0||G.seats[p]!=='cpu',host=!net||net.boss(),card=document.createElement('div'),h=document.createElement('h2'),say=p<0?'A draw!':who(p)==='You'?'You win!':who(p)+' wins!',row=document.createElement('div');h.setAttribute('aria-label',say);h.append(heading(say,34));card.append(h);
  {const money='$'+(p<0?Math.max(...seated().map(q=>G.cash[q])):G.cash[p]),t=type(money,30,INK),pic=p>=0&&portrait(TINT[p],p),pw=pic?pic.width+8:0,c=fine(pw+t.width+4,Math.max(t.height,pic?pic.height:0)+2),g=c.getContext('2d');if(pic)g.drawImage(pic,0,Math.round((c.height-pic.height)/2));g.drawImage(t,pw,Math.round((c.height-t.height)/2));const w=document.createElement('div');w.className='purse';w.append(fit(c));card.append(w)}
  if(fresh==='new'){const q=document.createElement('p');q.textContent='New map unlocked!';card.append(q)}else if(!host){const q=document.createElement('p');q.textContent='Waiting for a retry';card.append(q)}
  row.className='row';for(const [id,t] of [...host?[['retry','Retry']]:[],['menu','Menu']]){const b=document.createElement('button');b.id=id;b.textContent=t;if(id==='retry')b.className='go';row.append(b)}card.append(row);box.replaceChildren(card);box.hidden=false;if(fresh&&mineToo)shower(box,card)}
/* the coins: thrown up from behind the card in three handfuls, turning as they go; some bounce off the top of it */
function shower(box,card){const u=grain(),c=sheet(Math.ceil(innerWidth/u),Math.ceil(innerHeight/u)),g=c.getContext('2d'),W=c.width,H=c.height,r=card.getBoundingClientRect(),L=r.left/u,R=r.right/u,T=r.top/u+5,coins=[];c.className='rain';box.append(fit(c));
  const add=(k,late)=>{for(let i=0;i<k;i++)coins.push({x:L+(R-L)*(.150+.700*Math.random()),y:T+14,vx:(Math.random()-.5)*150,vy:-(120+Math.random()*170),a:Math.random()*6,s:6+Math.random()*7,t:-late-Math.random()*.250,up:true,hits:0})};
  if(CALM){for(let i=0;i<9;i++)coins.push({x:L+(R-L)*(i+.5)/9,y:T-3,a:0});paint();return}
  add(14,0);add(12,.550);add(12,1.150);let was=performance.now();
  function paint(){g.clearRect(0,0,W,H);for(const q of coins){if(q.t<0)continue;const w=Math.abs(Math.cos(q.a)),k=Math.max(1,Math.round(8*w)),x=Math.round(q.x-k/2),y=Math.round(q.y-4);for(let j=0;j<8;j++)for(let i=0;i<k;i++){const m=COIN[j][Math.min(7,Math.floor((i+.5)/k*8))];if(m!=='.'){g.fillStyle=MINT[m];g.fillRect(x+i,y+j,1,1)}}}}
  const step=now=>{if(!c.isConnected||box.hidden)return;const dt=Math.min(.040,(now-was)/1000);was=now;for(const q of coins){q.t+=dt;if(q.t<0)continue;if(!q.rung){q.rung=1;if(Math.random()<.5)play('clink')}q.vy+=330*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.a+=q.s*dt;if(q.up&&q.y<T-6)q.up=false;/* down onto the top edge of the card */if(!q.up&&q.vy>0&&q.y>T-3&&q.y<T+8&&q.x>L&&q.x<R&&q.hits<2){q.y=T-3;q.vy*=-.450;q.vx+=(q.x<(L+R)/2?-1:1)*(20+Math.random()*50);q.hits++;if(Math.random()<.4)play('clink')}}
    for(let i=coins.length;i--;)if(coins[i].y>H+10)coins.splice(i,1);paint();if(coins.length)requestAnimationFrame(step);else c.remove()};requestAnimationFrame(step)}
async function monsoon(){phase='busy';const on=G.wet>0;G.wet=seated().length*2+1;play('monsoon');shout('Monsoon season!');
  if(!on){G.more=[];G.hold[1]=G.hold[2]=0;for(const i of [1,2]){const q=await drift(i,1);G.more.push(q);const e=EYE[i];e.position.set(q[0],0,q[1]);e.scale.setScalar(.01);e.visible=true}}
  await tween(1500,t=>{dusk.value=Math.max(dusk.value,ease(t));if(!on)for(const i of [1,2])EYE[i].scale.setScalar(Math.max(.01,ease(t)))});
  if(!on)await snatch(G.more.map((q,i)=>[i+1,...q]));await wait(300)}
async function dawn(){G.wet=0;tell('The monsoon is over');await tween(1300,t=>{dusk.value=1-ease(t);for(const i of [1,2])EYE[i].scale.setScalar(Math.max(.01,1-ease(t)))});for(const i of [1,2])EYE[i].visible=false;G.more=[]}
/* chance cards: a small bill or a small windfall */
const LUCK=[[-2,'Harbour toll','Your annual harbour licence fee is up!<br>Pay $2.','toll'],[-1,'Customs','You pay $1 to clear your goods.','customs'],[-3,'Repairs','Your propeller broke on some low-lying coral!<br>Pay $3 to replace it.','repairs'],[2,'Fuel rebate','You overpaid your fuel duty. Receive a $2 rebate.','rebate']];
async function fortune(b){phase='busy';const [n,title,text,art]=LUCK[net?(await net.next('luck')).i:rnd(LUCK.length)],me=mine(),name=who(b.p),cash=G.cash[b.p],due=n<0?Math.min(-n,cash):n,at=V(0,0,0);models[b.id].cargo.getWorldPosition(at);play('card');cheer(b.at);await wait(680);
  const bill=n>0?`${name} gains $${n}.`:due?`${name} pays $${due}.`:`${name} has no money to pay.`;await deal(title,me?text+(n<0&&due<-n?due?` You only have $${due}.`:' You have no money, so they let you off.':''):bill,[n>0?`Take $${n}`:due?`Pay $${due}`:'Sail on'],0,scenic(art,b));
  if(n>0)return earn(b,n,at);if(due){G.cash[b.p]-=due;play('fee');pop(at,'-$'+due);chips();await wait(600)}return false}
/* a stop on a swirl: that player sends the storm where they like */
/* where a storm has been told to go, while the others are still being pointed: a small galaxy turning on the water */
const pins=[],unpin=()=>pins.splice(0).forEach(q=>{scene.remove(q);q.material.dispose()});
/* it shows the arrow that was tapped, not where the storm will really end up */
const pin=(i,to)=>{const [a,c]=eyeAt(i),u=to.x-a,v=to.z-c,w=sent||ways.find(w=>w.dir[0]?Math.abs(u)>Math.abs(v)&&u*w.dir[0]>0:Math.abs(v)>=Math.abs(u)&&v*w.dir[1]>0);if(!w)return;const q=new T3.Sprite(w.material.clone());q.material.color.copy(GILT);q.scale.setScalar(1.400);{const [x,z]=beside(a,c,w.dir,2.700);q.position.set(x,.900,z)}q.renderOrder=10;scene.add(q);pins.push(q)};
async function steer(){if(!STORMS)return pass();play('double');const all=G.wet>0,list=plan=[],me=mine();if(!me)await wait(300);
  for(const i of all?[0,1,2]:[0]){let q;if(me){aiming=i;sent=null;guide();shout(all?`Steer storm ${i+1} of 3`:'Steer the storm','',G.turn);$('#turn').classList.add('up');phase='aim'}
    if(net)q=await net.next('aim');else if(me)q=await new Promise(done=>aimers=done);else{const [x,z]=target4cpu(i);q={x,z}}
    phase='busy';$('#sr').innerHTML='';list.push([i,q.x,q.z]);if(all&&me){pin(i,q);play('tap');if(i<2)await wait(160)}}
  for(const [i] of list)G.hold[i]=seated().length;shout('');await fly(list,1);plan=[];return pass()}

/* somewhere new for storm i: along one line from where it is, or, for one just arriving, anywhere clear */
function wander(i=0,far,begin){const pick=a=>a[rnd(a.length)];if(far){let best=[-1,0,6.300*LONG];for(let k=0;k<400;k++){const x=(Math.random()-.5)*14.400,z=TOP+.600+Math.random()*(END-TOP-.600);if(!legal(x,z)||begin&&!offDocks(x,z))continue;const d=Math.min(...[G.tri,...G.more].map(q=>Math.hypot(q[0]-x,q[1]-z)));if(d>=APART+.500)return[x,z];if(d>best[0])best=[d,x,z]}return best.slice(1)}
  const from=i?G.more[i-1]:G.tri,all=tracks(i),short=all.filter(q=>Math.abs(q[0]-from[0])+Math.abs(q[1]-from[1])<11);return pick(short.length?short:all.length?all:[from])}
async function roll(){phase='busy';let ev=null;if(net){ev=await net.next('die');if(!ev.n)return idle0()}if(mine())tell(whose(G.turn),'',G.turn);$('#sr').innerHTML='';$('#pay').classList.add('dim');play('shake');G.dice=await throwDice(ev&&ev.n);const n=G.dice[0];play('rolled',n);if(!mine())tell(who(G.turn)+' rolled '+n);OPTS=ev?ev.opts.map(o=>({...o,b:G.boats[o.b]})):afloat(G.turn).flatMap(b=>routes(b,legs(b,n)));await wait(mine()?220:160);
  $('#pay').classList.remove('dim');
  if(!OPTS.length){shout(afloat(G.turn).length?'No room to move':'No ships to move');await wait(1000);return pass()}
  if(net){if(mine())offerShips();const o=OPTS[(await net.next('sail')).o];clearGhosts();picked=null;return sail(o)}
  if(!mine())return sail(choose());
  offerShips()}
/* money: small green dollar signs that pop out of the store, drift up, sway and turn, and are gone */
const BUCKS=(()=>{const c=sheet(11,13),g=c.getContext('2d'),on=(x,y)=>DOLLAR[y]?.[x]==='k';for(let y=0;y<13;y++)for(let x=0;x<11;x++){const i=x-2,j=y-2;let near=false;for(let v=-1;v<=1;v++)for(let u=-1;u<=1;u++)if(on(i+u,j+v))near=true;if(on(i,j)||near){g.fillStyle=on(i,j)?!on(i-1,j)||!on(i,j-1)?'#c8ff8a':'#5fd04a':'#0e3b1c';g.fillRect(x,y,1,1)}}const t=new T3.CanvasTexture(c);t.magFilter=t.minFilter=T3.NearestFilter;t.generateMipmaps=false;return new T3.SpriteMaterial({map:t,alphaTest:.5,depthTest:false})})();
function bucks(p,n){for(let i=0;i<n;i++){const q=new T3.Sprite(BUCKS),a=(i-(n-1)/2)*.520+(Math.random()-.5)*.300,rise=1.050+Math.random()*.500,late=i*95,ms=1500+Math.random()*350,sway=Math.random()*6,big=.420+Math.random()*.100;q.renderOrder=9;q.visible=false;launch(q);
    tween(late+ms,t=>{const u=(t*(late+ms)-late)/ms;if(u<=0)return;q.visible=true;const up=1-(1-u)**1.900,grow=u<.160?1.250*ease(u/.160):u<.280?1.250-.250*ease((u-.160)/.120):1,fade=u>.680?1-ease((u-.680)/.320):1,turn=.350+.650*Math.abs(Math.cos(u*5.500+sway*.300));q.position.copy(p).addScaledVector(EYEY,.300+rise*up).add(speck.position.set(Math.cos(yaw)*(a*up+.100*Math.sin(u*7+sway)),0,-Math.sin(yaw)*(a*up+.100*Math.sin(u*7+sway))));q.scale.set(big*.850*turn*grow*fade,big*grow*fade,1)}).then(()=>land1(q))}}
/* the market's forklift: a tiny yellow truck with a driver in a hard hat. It faces along x, and its forks ride up and down the mast by themselves */
const truck=()=>{const o=new T3.Group(),ends=mould('truck',()=>{const g=new T3.Group(),add=(q,x,y,z,rx=0,rz=0)=>{q.position.set(x,y,z);q.rotation.set(rx,0,rz);g.add(q)},box=(x,y,z,l,h,w,c,rim)=>add(rim?lined(new T3.BoxGeometry(l,h,w),lam(c),1+.050/l,1+.050/h,1+.050/w):mesh(new T3.BoxGeometry(l,h,w),lam(c)),x,y,z);
    box(-.030,.125,0,.300,.110,.250,0xffb800,1);box(-.165,.170,0,.090,.150,.250,0x2b3a45,1);box(.030,.186,0,.130,.014,.190,0x5b3517);
    for(const x of [-.120,.080])for(const z of [-.130,.130])add(mesh(new T3.CylinderGeometry(.056,.056,.050,10),lam(0x18222c)),x,.056,z,PI/2);
    for(const z of [-.075,.075])box(.150,.230,z,.026,.400,.026,0x18222c);box(.150,.425,0,.030,.026,.176,0x18222c);
    box(-.050,.245,0,.080,.110,.120,0x2253b8);add(lined(new T3.SphereGeometry(.062,8,6),lam(0xfff3d2),1.250,1.250,1.250),-.045,.345,0);return g}),
  forks=mould('forks',()=>{const g=new T3.Group();for(const [x,y,z,l,h,w] of [[.180,.060,0,.024,.120,.210],[.310,.010,-.066,.260,.022,.044],[.310,.010,.066,.260,.022,.044]]){const q=mesh(new T3.BoxGeometry(l,h,w),lam(0xaebcc6));q.position.set(x,y,z);g.add(q)}return g});o.add(ends,forks);o.forks=forks;return o};
/* the market pays: the forklift comes out from under the awnings and along the pier beside the ship, turns to face her, lifts a piece off the deck and takes it in under the awnings, the pieces nearest the quay first. Each one rings the till and shows its price */
const TRUCK=1.150,REACH=.400*TRUCK,HOME=1.100,INDOORS=1.320,/* its top speed, the same on every trip however far it goes, and how long it takes to get there or to stop */PACE=2.100,PICKUP=.200,HOLDS=[[],[0],[1,0],[1,2,0],[3,1,2,0]];
/* drive a truck along a path q, which gives a place for every u from 0 to 1: measured out as it is really driven, bends and all, so that the wheels never turn faster than PACE. f gets u and how much of the way is behind it */
const drive=(q,f)=>{const N=40,run=[0];for(let i=1,a=q(0);i<=N;i++){const c=q(i/N);run.push(run[i-1]+Math.hypot(c[0]-a[0],c[1]-a[1]));a=c}const all=run[N],top=Math.min(PACE,all/PICKUP),T=all/top+PICKUP;
  return tween(T*1000,t=>{const s=t*T,d=clamp(s<PICKUP?top*s*s/(2*PICKUP):s>T-PICKUP?all-top*(T-s)**2/(2*PICKUP):top*(s-PICKUP/2),0,all);let i=1;while(i<N&&run[i]<d)i++;f((i-1+(d-run[i-1])/(run[i]-run[i-1]||1))/N,all?d/all:1)})};
/* from a to c, both between 0 and 1, slow at each end */
const soft=(x,a,c)=>{const t=clamp((x-a)/(c-a),0,1);return t*t*(3-2*t)};
/* the side of a ship in dock, 1 or -1, whose pier a truck should use: where the next berth is empty, if either is. Between equals, whichever is nearer to z */
const pierside=(b,z=99)=>{const P=PORTS[b.port],row=P.rows[b.slot],busy=s=>P.rows.includes(row+s)?G.boats.some(o=>o!==b&&!o.gone&&o.port===b.port&&P.rows[o.slot]===row+s)?1:0:2,off=s=>Math.abs((row+s/2)*GAP-z),d=busy(1)-busy(-1);return d?d<0?1:-1:off(1)<=off(-1)?1:-1};
/* its work done, a truck stands where it is and fades slowly away, while the game goes on. Trucks share their paint, so this one is given its own to fade */
const retire=car=>{const own=[];car.traverse(o=>{if(!o.isMesh)return;o.material=o.material.clone();o.material.transparent=true;own.push(o)});return tween(1800,t=>{const k=1-ease(t);for(const o of own){o.material.opacity=k;o.castShadow=k>.500}}).then(()=>{land1(car);own.forEach(o=>o.material.dispose())})};
async function haggle(b,all,at){const m=models[b.id],P=PORTS[b.port],mid=P.rows[b.slot]*GAP,from=V(0,0,0),crates=m.cargo.children.slice(),order=HOLDS[all.length]||all.map((_,i)=>i).reverse();let sum=0;EYEY.set(0,1,0).applyQuaternion(cam.quaternion);
  /* the pier it uses, and the stall that serves it */
  const s=pierside(b),pier=mid+s*GAP/2,shop=P.stalls.reduce((a,z)=>Math.abs(z-pier-s*.350)<Math.abs(a-pier-s*.350)?z:a);
  /* everything here is in the port's own terms: x out along the pier, z across it, a the way the truck faces */
  const car=launch(truck()),park=(x,z,a)=>{const [X,Z]=P.spot(x,z);car.position.set(X,DECK,Z);car.rotation.y=P.turn+a},lane=x=>shop+(pier-shop)*soft(x,HOME,1.800),veer=x=>-Math.atan2(lane(x+.050)-lane(x-.050),.100),face=s*PI/2,forks=y=>car.forks.position.y=(y-DECK)/TRUCK;car.scale.setScalar(TRUCK);
  const along=(a,c,f)=>drive(u=>[a+(c-a)*u,lane(a+(c-a)*u)],(u,t)=>f(a+(c-a)*u,t));
  for(let j=0;j<order.length;j++){const k=all[order[j]],c=crates[order[j]]||m.cargo;c.getWorldPosition(from);const x=(from.x-P.x)*P.ox+(from.z-P.z)*P.oz,near=mid+s*REACH,low=from.y-.020*TRUCK,high=Math.max(.680,low+.140);
    play('forklift');await along(HOME,x,(u,t)=>{park(u,lane(u),veer(u)*(1-soft(t,.800,1)));forks(DECK+.040)});
    await tween(400,t=>{park(x,pier+(near-pier)*soft(t,.500,1),face*soft(t,0,.600));forks(DECK+.040+(low-DECK-.040)*soft(t,0,.500))});
    /* the forks take the weight: the piece leaves the deck and the ship comes up a little */
    const load=load2(k);load.rotation.y=PI-face+(sacks(k)?PI/2:0);load.position.set(REACH/TRUCK,.020,0);load.scale.setScalar(BS/TRUCK);if(c!==m.cargo)m.cargo.remove(c);car.forks.add(load);kick(m,.800,s*1.200,0);dust(from,k,5,.700);play(k);
    await tween(260,t=>forks(low+(high-low)*ease(t)));
    play('reverse');await tween(400,t=>park(x,near+(pier-near)*soft(t,0,.500),face+(s*PI-face)*soft(t,.350,1)));
    await along(x,INDOORS,(u,t)=>{park(u,lane(u),s*PI+veer(u)*soft(t,0,.200));forks(high+(DECK+.050-high)*soft(t,.250,.650));load.scale.setScalar((BS+(.700-BS)*t)/TRUCK)});
    car.forks.remove(load);sum+=PRICE[k];play('chaching',j);bucks(at,k==='oil'||k==='sugar'?4:k==='coffee'?3:2);price(P,PRICE[k],j);await wait(90)}
  /* the last piece in, it rolls back out on the pier and is done */
  along(HOME,2.050,(u,t)=>{park(u,lane(u),veer(u));forks(DECK+.040)}).then(()=>retire(car));m.laden=0;stow(b);await wait(320);return sum}
/* what one piece fetched, over the market: it springs up, jiggles and fades */
const price=(P,n,j)=>{const [x,z]=P.spot(-.300,0);pop(V(x,1.100,z),'+$'+n,' sold',j?j%2?18:-18:0)};
/* land the goods for money, then load what this port sells */
/* a crate through the air: a crouch, a spring, a lazy turn, and it comes down square with where it is going. y0, y1: which way it faces to begin with and in the end; grow: its size likewise */
async function hop(kind,a,c,{y0=0,y1=y0+2.400,grow=[1,1],ms=430}={}){const m=launch(load2(kind)),q=sacks(kind)?PI/2:0,far=Math.hypot(c.x-a.x,c.z-a.z),high=.850+.160*Math.min(3,far);await tween(ms,t=>{const lift=clamp((t-.140)/.860,0,1),e=lift*lift*(3-2*lift)*.350+lift*.650,down=t<.140?Math.sin(t/.140*PI):0,air=Math.sin(lift*PI),k=grow[0]+(grow[1]-grow[0])*e,s=.110*Math.sin(lift*PI*2.000+.6)*air;
  m.position.set(a.x+(c.x-a.x)*e,a.y+(c.y-a.y)*e+high*4*lift*(1-lift),a.z+(c.z-a.z)*e);m.rotation.set(.300*air*Math.sin(lift*4),y0+q+turnTo2(y0,y1)*ease(lift),.260*Math.sin(lift*PI*2)*air);m.scale.set(k*(1+.160*down-s*.500),k*(1-.260*down+s),k*(1+.160*down-s*.500))});land1(m)}
/* one more aboard: what is already on deck shuffles up, the new one drops into its own place, gives, and sits */
/* where the next piece will stand, and room made for it */
function berthOf(b){const m=models[b.id],n=b.hold.length,c=m.cargo,to=V(n?(n%2)*.600-.300:0,n>1?TALL[b.hold[n-2]]:0,0);c.updateWorldMatrix(true,false);c.localToWorld(to);if(n===1&&c.children[0]){const q=c.children[0];tween(300,t=>q.position.x=-.300*ease(t))}return to}
function settle(b,k,to){const c=models[b.id].cargo,n=b.hold.length;b.hold.push(k);stow(b);play(k);dust(to,k,10);const q=c.children[n];if(q)tween(380,t=>{const w=Math.exp(-t*4.500)*Math.cos(t*15);q.scale.set(1+.190*w,1-.300*w,1+.190*w)}).then(()=>q.scale.setScalar(1))}
async function aboard(b,k,from,y0=0){const to=berthOf(b);dust(from,k,6,.800);await hop(k,from,to,{y0,y1:models[b.id].rotation.y,grow:[1,BS]});settle(b,k,to)}
/* a port that supplies goods has a forklift too. It takes n pieces off the stack, one at a time: along the quay with each, out on the pier beside the ship, round to face her, and down on the deck. AISLE is how far out from the island it runs, between the goods and the bows */
const AISLE=1.420;
async function lading(b,n){const m=models[b.id],P=PORTS[b.port],k=P.kind,mid=P.rows[b.slot]*GAP,from=V(0,0,0),car=launch(truck()),turned=sacks(k)?PI/2:0;let x=AISLE,z=0,a=PI,s=0;
  const park=(X,Z,A)=>{x=X;z=Z;a=A;const [u,v]=P.spot(x,z);car.position.set(u,DECK,v);car.rotation.y=P.turn+a},forks=y=>car.forks.position.y=(y-DECK)/TRUCK,
    /* turn on the spot to face A, sliding to Z across the pier if need be, while f does whatever else */
    swing=(ms,A,Z,f)=>{const a0=a,z0=z,x0=x,d=turnTo2(a0,A);return tween(ms,t=>{park(x0,z0+(Z-z0)*(f?soft(t,.500,1):soft(t,0,.500)),a0+d*(f?soft(t,0,.600):soft(t,.350,1)));f?.(t)})},
    /* from z0 on the quay to x1 on the pier: straight along the lane, then round the corner */
    way=(z0,pier,x1)=>{const l=Math.abs(pier-z0),r=Math.min(.450,l),c=pier-Math.sign(pier-z0)*r,k=(l-r)/(l-r+r+x1-AISLE);return u=>{if(u<k)return[AISLE,z0+(c-z0)*u/k];const t=(u-k)/(1-k);return[AISLE+(x1-AISLE)*t*t,c+(pier-c)*(1-(1-t)**2)]}},
    /* driven either way along it, nose first */
    go=(q,f)=>{const a0=a;return drive(q,(u,t)=>{const [X,Z]=q(u),[x0,z0]=q(Math.max(0,u-.010)),[x1,z1]=q(Math.min(1,u+.010));park(X,Z,a0+turnTo2(a0,Math.atan2(z0-z1,x1-x0))*soft(t,0,.250));f?.(t)})};
  for(let j=0;j<n;j++){const i=--G.stock[b.port],crate=P.goods[Math.min(i,P.goods.length-1)];crate.getWorldPosition(from);const zc=crate.position.z,low=from.y-.020*TRUCK,to=berthOf(b),x1=(to.x-P.x)*P.ox+(to.z-P.z)*P.oz;s||=pierside(b,zc);const pier=mid+s*GAP/2,face=s*PI/2,sill=to.y-.020*TRUCK,high=Math.max(.680,sill+.120);
    /* up to the stack: the first time it springs up in front of it, after that it comes back along the pier for more */
    if(j){await go((q=>u=>q(1-u))(way(zc,pier,x)),t=>forks(high+(low-high)*soft(t,.300,1)));await swing(210,PI,zc)}
    else{park(AISLE,zc,PI);forks(low);play('forklift');await tween(240,t=>car.scale.setScalar(TRUCK*Math.max(.001,t<.700?1.150*ease(t/.700):1.150-.150*ease((t-.700)/.300))))}
    const load=load2(k),up=Math.max(low+.140,high);load.rotation.y=turned-PI;load.position.set(REACH/TRUCK,.020,0);load.scale.setScalar(1/TRUCK);car.forks.add(load);shelves();dust(from,k,6,.800);play(k);
    await tween(260,t=>forks(low+(up-low)*ease(t)));play('forklift');
    /* the piece is worked round on the forks as it goes, so that it comes down square with the ship */
    await go(way(zc,pier,x1),t=>{forks(up+(high-up)*t);load.rotation.y=turned-PI+turnTo2(-PI,PI-face)*soft(t,0,.600);load.scale.setScalar((1+(BS-1)*t)/TRUCK)});
    await swing(400,face,mid+s*REACH,t=>forks(high+(sill-high)*soft(t,.550,1)));
    car.forks.remove(load);settle(b,k,to);kick(m,0,-s*1.200,0);play('reverse');await swing(310,PI,pier)}
  /* and it is done */
  retire(car)}

async function trade(b){const P=PORTS[b.port],quay=V(0,0,0);P.pile.getWorldPosition(quay);
  if(P.pays&&b.hold.length){const all=b.hold;b.hold=[];return earn(b,await haggle(b,all,quay),undefined,1)}
  /* one from the port each time it calls, two for a speedster, or as many as a tanker can hold, while there is room aboard and any left ashore */
  if(P.kind==='yard')return refit(b);
  if(P.goods){const n=Math.min(take(b),cap(b)-b.hold.length,G.stock[b.port]);if(n>0)await lading(b,n)}
  return false}
/* a ship sent back to a port with cargo takes on a fresh load; a market or a shipyard has nothing to give it */
const restock=async b=>{if(PORTS[b.port].goods&&!b.hold.length)await trade(b)};
/* put a ship back in the last dock it left, or the nearest one with a berth */
function moor(b){const home=PORTS[b.last].at,p=DOCKS.filter(k=>berth(k,b)!==undefined).sort((x,y)=>DIST[x][home]-DIST[y][home])[0];b.slot=berth(p,b);b.port=p;b.last=p;b.at=PORTS[p].at;b.prev=-1;b.log=[]}
/* the shipyard: pay, and the ship comes off the slip as a tanker */
async function refit(b){const can=fits(b)&&G.cash[b.p]>=FEE,more=roomy2(b.port,b);if(!can&&!more)return false;const old=models[b.id],at=V(0,0,0);let a;/* 0 a tanker, 1 a speedster, 2 neither, 3 another ship */
  const half=!plain(b);if(mine()){const pay=can&&half?[[more?b.tank?'New engines':'Bigger hold':`Pay $${FEE}`,b.tank?1:0]]:can?[['Tanker',0],['Speedster',1]]:[],list=[...pay,...more?[[can?'New ship':`Pay $${BOAT}`,3]]:[],['Not now',2]],
      tanker=`holds four and can fill up at one port, but sails ${DRAG} fewer steps`,speedster=`sails ${SPURT} more steps${CHART.fill?'':' and loads two at a time'}`,
      text=can&&more&&!half?`A tanker holds four, but sails ${DRAG} fewer steps. A speedster sails ${SPURT} more. A new ship joins your fleet. ${FEE===BOAT?`$${FEE} each.`:`$${FEE} an upgrade, $${BOAT} a ship.`}`:can?(half?b.tank?`$${FEE} for new engines? It will sail as far as you roll again.`:`$${FEE} for a bigger hold? It will carry four and can fill up at one port, but lose its extra steps.`:`$${FEE} each. A tanker ${tanker}. A speedster ${speedster}.`)+(more?` Or $${BOAT} for another ship.`:''):`$${BOAT} for another ship? You can have ${MOST}.`;
    a=await deal('Shipyard',text,list.map(q=>q[0]),2,scenic('yard',b),'yard',i=>list[i][1])}
  else{a=net?(await net.next('yard')).a:wants(b)?b.tank?1:b.fast?0:Math.random()<.300?0:1:grows(b.port,b)?3:2;if(a!==2)await deal('Shipyard',`${who(b.p)} buys ${a===3?'another ship':half?a?'new engines':'a bigger hold':a?'a speedster':'a tanker'} for $${a===3?BOAT:FEE}.`,[],0,scenic('yard',b))}if(a===2)return false;
  if(a===3)return commission(b);
  old.cargo.getWorldPosition(at);G.cash[b.p]-=FEE;play('fee');pop(at,'-$'+FEE);chips();await wait(420);play('hammer');await tween(620,t=>{old.position.y=Math.abs(Math.sin(t*PI*4))*.160;old.rotation.z=Math.sin(t*PI*8)*.090});
  b[a?'fast':'tank']=true;const m=makeBoat(TINT[b.p],0,kit(b));models[b.id]=m;scene.remove(old);scene.add(m);const q=pose(b);put(b,q);stow(b);splash(q);play('launch');await tween(520,t=>{const u=Math.sin(t*PI);m.position.y=q.y+u*.700;m.scale.setScalar(BS*(.700+.300*ease(t)+.160*u))});put(b,q);await wait(420);clearTrail();return false}
/* a new ship, plain and empty, slides into the next berth */
async function commission(b){const at=V(0,0,0),o={id:G.boats.length,p:b.p,n:fleet(b.p).length,at:b.at,prev:-1,port:b.port,slot:0,last:b.port,hold:[],log:[]};models[b.id].cargo.getWorldPosition(at);G.cash[b.p]-=BOAT;play('fee');pop(at,'-$'+BOAT);chips();await wait(420);
  o.slot=berth(b.port,o);const m=makeBoat(TINT[b.p],0,''),q=pose(o);G.boats.push(o);models.push(m);scene.add(m);put(o,q);stow(o);m.scale.setScalar(.01);play('hammer');await wait(560);splash(q);play('launch');await tween(560,t=>{m.position.y=q.y+Math.sin(t*PI)*.800;m.scale.setScalar(Math.max(.01,BS*(ease(t)+.160*Math.sin(t*PI))))});put(o,q);berthed(o);await wait(420);clearTrail();return false}
/* one hull coming down on another: rings of foam, and a crown of spray thrown up all round */
const DROP=new T3.BoxGeometry(1,1,1);
const FLECKS=260,foam=[],froth=(()=>{const m=new T3.InstancedMesh(DROP,new T3.MeshBasicMaterial({color:0xffffff}),FLECKS),tones=['#ffffff','#f2fbfb','#ffffff','#cfeef2','#b4e0ea'].map(c=>new T3.Color(c));for(let i=0;i<FLECKS;i++)m.setColorAt(i,tones[i%5]);m.count=0;m.frustumCulled=false;m.renderOrder=4;scene.add(m);return m})(),speck=new T3.Object3D();
const fleck=(x,y,z,u,v,w,life,k,flat0)=>{if(foam.length>=FLECKS)foam.shift();foam.push({x,y,z,u,v,w,t:0,life,k,flat0,a:Math.random()*3});return foam[foam.length-1]};
const WATER=['#ffffff','#f2fbfb','#ffffff','#cfeef2','#b4e0ea'].map(c=>new T3.Color(c)),DUST={oil:['#4d5963','#8fa0aa','#d8c04a'],coffee:['#8a5a34','#c9a26a','#5a3418'],banana:['#e8c98a','#b98448','#f7e3a8'],sugar:['#ffffff','#e6eef4','#c3d2dc']};for(const k in DUST)DUST[k]=DUST[k].map(c=>new T3.Color(c));
/* specks of whatever the goods are packed in, puffed out and hanging in the air a moment */
function dust(p,kind,n=9,size=1){if(CALM)n=3;for(let i=0;i<n;i++){const a=i/n*2*PI+Math.random()*.6,v=(.500+Math.random()*.800)*size,q=fleck(p.x+Math.cos(a)*.200,p.y+.020,p.z+Math.sin(a)*.200,Math.cos(a)*v,.500+Math.random()*.700,Math.sin(a)*v,.450+Math.random()*.350,.035+Math.random()*.040);q.dry=1;q.c=DUST[kind][i%3]}}
/* n drops thrown up round a hull; with a heading, off to either side of the bow */
function drops(x,z,n,size=1,head){if(CALM)n=Math.ceil(n/3);for(let i=0;i<n;i++){const side=i%2?1:-1,a=head===undefined?Math.random()*2*PI:-head+side*(.500+Math.random()*1.100),o=(head===undefined?.550:.450)+Math.random()*.200,v=(.900+Math.random()*1.500)*size;fleck(x+Math.cos(a)*o,.100,z+Math.sin(a)*o,Math.cos(a)*v,(2.200+Math.random()*2.400)*size,Math.sin(a)*v,1.400,(.055+Math.random()*.065)*(.600+.400*size))}}
const drip=p=>{for(let i=0;i<2;i++)fleck(p.x+(Math.random()-.5)*.600,p.y,p.z+(Math.random()-.5)*.600,(Math.random()-.5)*.500,-.200,(Math.random()-.5)*.500,1.600,.060+Math.random()*.050)};
/* a ship under way drags a wake: two lines of foam that open out behind it, and a churn astern */
function wakes(dt){models.forEach((m,i)=>{const b=G.boats[i],p=m.position,w=m.was??={x:p.x,z:p.z,d:0},dx=p.x-w.x,dz=p.z-w.z,d=Math.hypot(dx,dz);w.x=p.x;w.z=p.z;if(!b||b.gone||!m.visible||p.y>.550||d>1.200||m.scale.x<.600)return;/* the screw churns the water astern before she moves at all */if(m.work>.300&&!CALM&&Math.random()<m.work*dt*30){const a=m.rotation.y,l=b.tank?1.050:.920,j=(Math.random()-.5)*.420;fleck(p.x-Math.cos(a)*l+Math.sin(a)*j,.060,p.z+Math.sin(a)*l+Math.cos(a)*j,-Math.cos(a)*(.200+Math.random()*.500),0,Math.sin(a)*(.200+Math.random()*.500),.450+Math.random()*.400,.075+Math.random()*.060,1)}if(d<.004)return;w.d+=d;const gap=CALM?.500:.190;while(w.d>gap){w.d-=gap;const ux=dx/d,uz=dz/d,long=b.tank?.950:.820;for(const s of [-1,1]){fleck(p.x+ux*.350-uz*s*.340,.060,p.z+uz*.350+ux*s*.340,-uz*s*(.420+Math.random()*.200)+ux*.100,0,ux*s*(.420+Math.random()*.200)+uz*.100,.850+Math.random()*.300,.080+Math.random()*.040,1)}
      fleck(p.x-ux*long+(Math.random()-.5)*.260,.055,p.z-uz*long+(Math.random()-.5)*.260,(Math.random()-.5)*.220,0,(Math.random()-.5)*.220,.550+Math.random()*.400,.090+Math.random()*.050,1);if(Math.random()<.350)fleck(p.x+ux*.950,.120,p.z+uz*.950,ux*.800-uz*(Math.random()-.5)*2.400,1.500+Math.random(),uz*.800+ux*(Math.random()-.5)*2.400,1.100,.060+Math.random()*.050)}});
  let n=0;for(let i=foam.length;i--;){const q=foam[i];q.t+=dt;if(q.dry){q.v-=1.600*dt;q.u*=1-dt*3.500;q.w*=1-dt*3.500;q.v*=1-dt*1.500}else if(!q.flat0)q.v-=9.500*dt;q.x+=q.u*dt;q.y+=q.v*dt;q.z+=q.w*dt;if(q.flat0){q.u*=1-dt*1.200;q.w*=1-dt*1.200}/* a drop that falls back leaves a dot of foam where it lands */else if(!q.dry&&q.y<.050&&q.v<0){q.flat0=1;q.y=.055;q.u*=.150;q.w*=.150;q.v=0;q.life=q.t+.260;q.k*=1.250}if(q.t>=q.life)foam.splice(i,1)}
  for(const q of foam){const e=Math.max(0,1-q.t/q.life),k=q.k*(q.flat0?Math.min(1,e*1.800):Math.min(1,e*3));speck.position.set(q.x,q.y,q.z);speck.rotation.y=q.a;speck.scale.set(k*(q.flat0?1.250:1),q.flat0?.012:k,k);speck.updateMatrix();froth.setColorAt(n,q.c||WATER[q.a*10%5|0]);froth.setMatrixAt(n++,speck.matrix)}froth.count=n;froth.instanceColor.needsUpdate=true;froth.instanceMatrix.needsUpdate=true}
/* now and then a small wave slaps against a ship lying still */
let nextSlap=2;function slap(){if(clock<nextSlap||!board||CALM)return;nextSlap=clock+(1.400+Math.random()*2.600)/(1+3*dusk.value);const idle=G.boats.filter(b=>!b.gone&&!air.has(b.id)&&models[b.id]?.visible&&models[b.id].position.y<.3);if(!idle.length)return;const b=idle[rnd(idle.length)],m=models[b.id],s=Math.random()<.500?-1:1,r=m.rotation.y,o=(Math.random()-.35)*1.100,x=m.position.x+Math.cos(r)*o+Math.sin(r)*s*.360,z=m.position.z-Math.sin(r)*o+Math.cos(r)*s*.360;kick(m,.250,-s*(1.300+dusk.value),(Math.random()-.5)*.900);
  for(let i=0;i<6;i++)fleck(x+(Math.random()-.5)*.350,.080,z+(Math.random()-.5)*.350,(Math.sin(r)*s*.700+(Math.random()-.5)*.600),1.300+Math.random()*1.300,(Math.cos(r)*s*.700+(Math.random()-.5)*.600),1.200,.050+Math.random()*.050);for(let i=0;i<4;i++)fleck(x+(Math.random()-.5)*.500,.055,z+(Math.random()-.5)*.300,Math.sin(r)*s*.250,0,Math.cos(r)*s*.250,.700+Math.random()*.400,.090+Math.random()*.050,1)}
function spray(q,colours,n,size){if(CALM)n=Math.ceil(n/3);const m=launch(new T3.InstancedMesh(DROP,new T3.MeshBasicMaterial({color:0xffffff}),n)),d=new T3.Object3D(),tones=colours.map(c=>new T3.Color(c)),bits=[...Array(n)].map((_,i)=>{m.setColorAt(i,tones[i%tones.length]);const a=i/n*PI*2+Math.random()*.300;return{a,v:(.900+Math.random()*1.100)*size,h:(1.300+Math.random()*1.500)*size,k:(.090+Math.random()*.090)*(.500+.500*size)}});m.frustumCulled=false;m.renderOrder=4;
  tween(760,t=>{bits.forEach((b,i)=>{const o=.450*size+b.v*t;d.position.set(q.x+Math.cos(b.a)*o,.100+b.h*4*t*(1-t)*.620,q.z+Math.sin(b.a)*o);d.scale.setScalar(b.k*(1-t*t*.850));d.updateMatrix();m.setMatrixAt(i,d.matrix)});m.instanceMatrix.needsUpdate=true}).then(()=>{land1(m);m.material.dispose()})}
const burst=q=>{wash(q.x,q.z,.480);spray(q,['#ffffff','#ffffff','#d9f3f7','#a9dbe8'],26,1)};
/* down on top of it: the ship underneath is squashed into the sea and squirts out sideways, the one on top bounces, and the water goes everywhere */
async function crunch(b,foe){const m=models[b.id],f=models[foe.id],q=pose(b),p=f.position.clone(),r0=m.rotation.y,z0=m.rotation.z,rf=f.rotation.y,a=Math.atan2(q.z-STEP[b.prev<0?b.at:b.prev].z,q.x-STEP[b.prev<0?b.at:b.prev].x)+.900,cx=Math.cos(a)*1.150,cz=Math.sin(a)*1.150;
  play('ram');burst(q);wash(q.x,q.z,.620);drops(q.x,q.z,CALM?8:30,1.700);wakeUp(b,q.x,q.z);kick(f,-1,6,2);let bump=0;
  await tween(620,t=>{const u=1-(1-t)**3,k=Math.exp(-t*4.200),w=Math.cos(t*17)*k;/* the one beneath */f.position.set(p.x+cx*u,-.340*k*Math.cos(t*9),p.z+cz*u);f.scale.set(BS*(1+.260*w),BS*(1-.480*w),BS*(1+.260*w));f.rotation.set(.420*Math.sin(t*14)*k,rf+.500*Math.sin(t*PI),0);
    /* the one on top: one good bounce, then a small one */const y=t<.420?.420*(1-t/.420)+1.500*(t/.420)*(1-t/.420):t<.750?.500*((t-.420)/.330)*(1-(t-.420)/.330):0;m.position.set(q.x,y,q.z);m.rotation.set(.120*Math.sin(t*12)*k,r0+turnTo2(r0,q.r)*u,z0*(1-u)+.140*Math.sin(t*16)*k);if(!bump&&t>=.420){bump=1;drops(q.x,q.z,10,.900);splash(q)}
    if(!CALM)scene.position.set(.075*Math.sin(t*75)*k,0,.075*Math.cos(t*62)*k)});
  scene.position.set(0,0,0);f.position.y=0;f.scale.setScalar(BS);f.rotation.set(0,rf,0);put(b,q);kick(m,-1.200,2,0)}
/* against the quay: the bow dips, she rolls and bobs for a while, and a little water slops up between hull and piles */
function berthed(b){const m=models[b.id],p=m.position,r0=m.rotation.y,x=p.x+Math.cos(r0)*.900,z=p.z-Math.sin(r0)*.900;kick(m,-1.250,2.600,-3.600);drops(x,z,7,.600);drops(p.x,p.z,5,.500);wash(x,z,.160)}
/* landing right on another player's ship: take its best cargo, or for a tanker as much as it can hold, and send it back to port. It loses all it had, and loads afresh at the port */
async function ram(b,foe){const grab=haul(foe,Math.min(seize(b),cap(b)-b.hold.length)),from=V(0,0,0),m=models[foe.id];
  for(const k of grab){(m.cargo.children[foe.hold.indexOf(k)]||m.cargo).getWorldPosition(from);drop(foe,k);stow(foe);await aboard(b,k,from,m.rotation.y);await wait(grab.length>2?60:grab.length>1?120:320)}
  if(foe.hold.length){foe.hold=[];stow(foe);splash(m.position);play('drop')}
  moor(foe);const a=m.position.clone(),q=pose(foe),r0=m.rotation.y;let d=(q.r-r0)%(2*PI);if(d<0)d+=2*PI;play('back');drops(a.x,a.z,14,1.100);wash(a.x,a.z,.300);let shed=0;await tween(900,t=>{const e=ease(t),u=Math.sin(t*PI),k=.120*Math.sin(Math.min(1,t*5)*PI);m.position.set(a.x+(q.x-a.x)*e,a.y+(q.y-a.y)*e+u*2.600,a.z+(q.z-a.z)*e);m.rotation.set(0,r0+(d+2*PI)*e,u*.250);m.scale.set(BS*(1-k*.500),BS*(1+k),BS*(1-k*.500));/* it streams water as it goes */if(t-shed>.050&&t<.700){shed=t;drip(m.position)}});put(foe,q);berthed(foe);drops(q.x,q.z,12,1);play('bell');await restock(foe);await wait(220)}
async function earn(b,n,at,rung){G.cash[b.p]+=n;await wait(150);const coins=rung?1:clamp(Math.ceil(n/4),1,4);if(!rung)play('cash',coins);if(at)pop(at,'+$'+n);chips();await wait(240+coins*110);return G.cash[b.p]>=GOAL}
/* chance cards: what happens when the pirates catch a laden ship in their waters */
let answer=null;
function card(title,text,buttons=[],art){$('#card').innerHTML=`<div data-paper="chart">${art||''}<h2 aria-label="${title}"></h2><p>${text}</p>${buttons.length?`<div class="row${buttons.length>3?' quad':buttons.length>2?' tri':''}">${buttons.map((t,i)=>`<button data-a="${i}" data-paper="${i?'plain':'red'}">${t}</button>`).join('')}</div>`:''}</div>`;$('#card h2').append(heading(title,24));$('#card').hidden=false;document.querySelectorAll('#card [data-paper]').forEach(dress);$('#card button')?.focus({preventScroll:true});return new Promise(r=>answer=r)}
const putAway=()=>{$('#card').hidden=true;answer=null};
/* people press a button; a bot's card is shown long enough to read */
const deal=async(title,text,buttons,bot,art,ask,as=a=>a)=>{let i=bot;const c=card(title,text,mine()?buttons:[],art);
  /* with friends: a choice waits for the referee's word, and a card that only tells you something puts itself away */
  if(net){if(ask){if(mine())c.then(a=>net.ask({t:'answer',a:as(a)}));i=(await Promise.all([net.next(ask),wait(mine()?1:1700)]))[0].a}else await(mine()?Promise.race([c,wait(7000)]):wait(2300));putAway();return i}
  if(mine())i=as(await c);else await wait(2300);putAway();return i};
async function raid(b){const corsair=raider(b.at),ev=net&&await net.next('raid'),k=finest(b),goods=WORD[k],me=mine(),name=who(b.p),ship=V(0,0,0);play('raid');shout('Pirates!');await wait(1000);
  models[b.id].cargo.getWorldPosition(ship);const lose=async()=>{drop(b,k);stow(b);play('robbed');await hop(k,ship,V(corsair.position.x,.700,corsair.position.z))},luck=ev?ev.bid==null?0:1:CREWS>1?0:Math.random();let won=false;
  if(luck<.330){await deal('Boarded',me?`The pirates take your ${goods}.`:`The pirates take ${name}’s ${goods}.`,['Hand it over'],0,scenic('boarded',b,k));await lose()}
  else{const bid=ev?ev.bid:LOWBID(k),sell=await deal('An offer',me?`They offer half the market price: $${bid} for your ${goods}. Refuse, and they may just take it.`:`They offer ${name} half price, $${bid}, for its ${goods}.`,[`Sell for $${bid}`,'Refuse'],bid>=PRICE[k]||Math.random()<.300?0:1,scenic('offer',b,k),'offer');
    if(sell===0){const to=V(corsair.position.x,.700,corsair.position.z);drop(b,k);stow(b);await hop(k,ship,to);won=await earn(b,bid,ship)}
    else if(net?(await net.next('mood')).take:Math.random()<.340){await deal('Boarded',me?`They take your ${goods} anyway.`:`They take ${name}’s ${goods} anyway.`,['Hand it over'],0,scenic('robbed',b,k));await lose()}
    else await deal('They let it go',me?`You keep your ${goods}.`:`${name} keeps its ${goods}.`,['Sail on'],0,scenic('spared',b,k))}
  if(me)tell(whose(b.p),'',b.p);return won}
function pop(v,t,kind='',dx=0){const q=seen(v),d=document.createElement('div');d.className='pop'+kind;d.append(fit(rimmed(t,kind?20:25,'#ffc928',INK)));d.style.left=(kind?clamp(q.x+dx,48,innerWidth-48):q.x)+'px';d.style.top=q.y+'px';document.body.append(d);setTimeout(()=>d.remove(),kind?1900:1500)}
async function sail(o){phase='busy';if(mine())tell(whose(G.turn),'',G.turn);clearGhosts();const b=o.b;let hops=0;clearTrail();chart([o],b.p);if(b.tank&&b.port!=null&&PORTS[b.port].kind==='yard')play('foghorn');else noise(b,0,b.p);if(!mine())await wait(260);picked=null;await descend(b);if(b.port==null)noise(b,2,0);
  if(b.port!=null){b.port=null;b.prev=-1;await glide(b,{...pose(b),r:bearing(o.path[0],b.at)},mine()?1350:1100)}
  /* it only stops on the way if the pirates have it */
  const foe=rival(o);let from=0;while(from<o.path.length){let to=from;if(b.hold.length){while(to<o.path.length-1&&!lairs().includes(o.path[to]))to++}else to=o.path.length-1;const leg=o.path.slice(from,to+1),done=to===o.path.length-1;
    await run(b,leg,{ms:(mine()?400:340)*gait(b).pace,pounce:done&&foe?models[foe.id]:null,port:done&&o.port!=null,on:i=>{b.prev=b.at;b.at=leg[i];(b.log??=[]).push(b.at);flat(haloG,lights,STEP[b.at],.036).scale.setScalar(.880);play('pop',hops);if(i<leg.length-1)noise(b,2,hops);const [map,w,h]=digit(++hops);count.material.map=map;count.material.needsUpdate=true;count.w=w;count.h=h;count.visible=true}});
    if(done&&foe)await crunch(b,foe);if(b.hold.length&&lairs().includes(b.at)){count.visible=false;if(await raid(b)){clearTrail();return win(b.p)}}from=to+1}
  if(o.port==null&&!foe)await wait(200);count.visible=false;
  if(o.port!=null){b.port=o.port;b.slot=o.slot;b.last=o.port;b.prev=-1;b.log=[];await glide(b,pose(b),mine()?1450:1200);play('bell');clearTrail();if(await trade(b))return win(b.p)}
  else if(foe)await ram(b,foe);
  if(b.port==null&&watched(b.at))await nick(b);
  clearTrail();
  const mark=b.port==null&&MARK.get(b.at);
  if(mark==='c'){await wait(200);if(await fortune(b))return win(b.p)}else if(mark==='m'){await wait(200);await monsoon()}
  if(mark==='s')return steer();
  await pass()}
/* open water only: slide a point off any dock it would cover */
/* everywhere storm i could stop if it moves along one line only: clear of the docks and of the other storms */
const APART=6,eyeAt=i=>i?G.more[i-1]:G.tri;/* the moves settled so far, while the rest are still being chosen */let plan=[];
const legal=(x,z)=>PORTS.every(P=>Math.hypot(x-P.x-P.ox*1.150,z-P.z-P.oz*1.150)>=(P.n>3?3.900:2.950))&&(!HILL||Math.hypot(x-HILL.x,z-HILL.z)>=HILL.r+1.900),/* the water a storm sweeps over: from where it is to where it has been told to go, if it has. No two of them ever come within six steps of one another */
  sweep=k=>{const [a,c]=eyeAt(k),p=plan.find(q=>q[0]===k)||[k,a,c];return[Math.min(a,p[1]),Math.max(a,p[1]),Math.min(c,p[2]),Math.max(c,p[2])]},clear=([l,r,t,b],a,c,x,z)=>Math.hypot(Math.max(0,l-Math.max(a,x),Math.min(a,x)-r),Math.max(0,t-Math.max(c,z),Math.min(c,z)-b)),
  tracks=(i=0,least=2)=>{const [a,c]=eyeAt(i),rest=storms().map((_,k)=>k).filter(k=>k!==i).map(sweep);let out=[];for(const room of [APART,5,4.200]){const ok=(x,z)=>legal(x,z)&&rest.every(q=>clear(q,a,c,x,z)>=room);
    for(let x=-7.200;x<=7.201;x+=.200)if(Math.abs(x-a)>=least&&ok(x,c))out.push([x,c]);for(let z=TOP+.600;z<=END;z+=.200)if(Math.abs(z-c)>=least&&ok(a,z))out.push([a,z]);if(out.length||!rest.length)break}return out};
/* a player only points: across or up and down. The storm goes vaguely that way, up to FAN (60 degrees) off the line, and as far as it likes. For each of the four ways, all the places it might end up */
const cones=(i=0)=>{const [a,c]=eyeAt(i),near=storms().map((_,k)=>k).filter(k=>k!==i).map(sweep),out=[[],[],[],[]];for(let p=0;p<37;p++)for(let q=0;TOP+.600+q*.400<=END;q++){const x=-7.200+p*.400,z=TOP+.600+q*.400,u=x-a,v=z-c,l=Math.hypot(u,v);if(l<1.600||!legal(x,z))continue;const room=Math.min(99,...near.map(n=>clear(n,a,c,x,z)));HEADINGS.forEach((w,k)=>{if((u*w[0]+v*w[1])/l>Math.cos(FAN))out[k].push([x,z,l,room])})}
  return out.map(all=>{for(const room of [APART,5,4.200]){const ok=all.filter(q=>q[3]>=room),far=ok.filter(q=>q[2]>=3);if(ok.length)return far.length?far:ok}return[]})},
  hurl=(i,k)=>{const all=cones(i)[k]||[];if(!all.length)return[...eyeAt(i)];const d=3.500+Math.random()*6.500,by=q=>Math.abs(q[2]-d),near=all.filter(q=>by(q)<1),q=near.length?near[rnd(near.length)]:all.reduce((m,q)=>by(q)<by(m)?q:m);return[q[0],q[1]]};
const lit=(b,x,z)=>!b.gone&&b.port==null&&Math.hypot(STEP[b.at].x-x,STEP[b.at].z-z)<CATCH;
/* rings that run out over the water */
function wash(x,z,k0=1){for(const k of [0,1]){const m=new T3.MeshBasicMaterial({map:RING,transparent:true,depthWrite:false}),q=flat(UNIT1,m,{x,z,r:0},.055);q.scale.setScalar(.01);tween(1100,t=>{const u=clamp(t*1.350-k*.300,0,1);q.scale.setScalar(.010+k0*(2.600+5.200*(1-(1-u)**2))*(u>0?1:0));m.opacity=.700*(1-Math.round(u*8)/8)}).then(()=>{scene.remove(q);m.dispose()})}}
/* move one storm or several, then see which ships they came down on */
async function fly(list,sent){phase='busy';aimers=null;setTimeout(unpin,600/speed);sky=true;chips();tell(list.length>1?'The storms move':'The storm moves');const many=list.length>1,from=list.map(([i])=>[EYE[i].position.x,EYE[i].position.z]),d=Math.max(...list.map(([,x,z],k)=>Math.hypot(x-from[k][0],z-from[k][1]))),hold=many?1100:sent?1300:1900+Math.random()*400,heat=v=>list.forEach(([i])=>EYE[i].userData.want=v);
  const trips=list.map(([i,x,z],k)=>{const [a,c]=from[k],l=Math.hypot(x-a,z-c)||1;return{i,a,c,x,z,l,u:(x-a)/l,v:(z-c)/l,back:Math.min(1.100,.350+l*.100),bow:(Math.random()<.5?-1:1)*Math.min(.900,l*.090)}}),place=(q,s,o,y=0)=>EYE[q.i].position.set(q.a+q.u*s-q.v*o,y,q.c+q.v*s+q.u*o);
  /* it gathers itself: draws slowly back, tight and spinning, away from where it means to go */
  mood.act='charge';mood.on=list.map(([i])=>i);mood.next=clock+hold/1000*.350;play('dread',hold/1000);await tween(hold,t=>{const e=t*t*(3-2*t);mood.want=.200+3.200*t*t;mood.stare=ease(Math.min(1,t*2));heat(ease(Math.max(0,(t-.120)/.880)));swell.value=1-.220*e;for(const q of trips)place(q,-q.back*e,0)});
  /* then one violent swoosh from there to here, a little past the mark, and back onto it */
  const ms=clamp(620+d*52,760,1350);mood.act='go';mood.want=4.200;mood.next=clock+.250;for(const [i] of list)strike(EYE[i],1.300);play('cloud',ms/1000);if(awake&&sea&&sound&&speed<4)thunder(.020);let wake=0;
  await tween(ms,t=>{const e=t<.420?.420*(t/.420)**2.200:1-.580*((1-t)/.580)**2.400,over=.420*Math.sin(PI*clamp((t-.620)/.380,0,1))**2;swell.value=.780+.500*Math.sin(PI*Math.min(1,t*1.100))**.800+.340*t;mood.stare=1-t;if(!CALM&&t>.220+wake*.220&&wake<3){wake++;for(const q of trips)wash(EYE[q.i].position.x,EYE[q.i].position.z,.450)}for(const q of trips)place(q,-q.back+(q.l+q.back)*e+over*Math.min(1,q.l/4),q.bow*Math.sin(PI*e),.120*Math.sin(t*PI))});
  list.forEach(([i,x,z])=>{EYE[i].position.set(x,0,z);wash(x,z);if(i)G.more[i-1]=[x,z];else G.tri=[x,z]});calmed();mood.next=clock+.500+Math.random()*.700;play('crash');const big=swell.value;
  await tween(many?450:650,t=>swell.value=1+(big-1)*(1-t)**2*Math.cos(t*7));await snatch(list);sky=false}
async function snatch(list){const under=q=>list.find(([,x,z])=>Math.hypot(STEP[q.at].x-x,STEP[q.at].z-z)<CATCH),eye=b=>list.find(([,x,z])=>lit(b,x,z)),got=G.boats.filter(eye),law=G.cops.filter(c=>!c.gone&&under(c)),any=got.length+law.length>0;if(!any)play('miss');await tween(260,t=>swell.value=1+.180*t);
  if(any){play('caught');const take1=(m,q,[,x,z],k)=>({m,q,k,x,z,r:Math.hypot(q.x-x,q.z-z),a:Math.atan2(q.z-z,q.x-x)}),from=[...got.map(b=>take1(models[b.id],pose(b),eye(b),BS)),...law.map(c=>{const m=COPS[G.cops.indexOf(c)];m.userData.held=1;return take1(m,STEP[c.at],under(c),1.300)})];
    await tween(1150,t=>from.forEach(f=>{const e=t*t,r=f.r*(1-e),n=f.a+e*7;f.m.position.set(f.x+r*Math.cos(n),.350*Math.sin(t*PI),f.z+r*Math.sin(n));f.m.rotation.set(.4*e,f.q.r-e*9,0);f.m.scale.setScalar(Math.max(.01,f.k*(1-e)))}))}
  await tween(240,t=>swell.value=1.180-.180*t);
  for(const c of law){c.at=-9;c.gone=AWOL;c.fresh=true;c.to=[];const u=COPS[G.cops.indexOf(c)];u.visible=false;u.userData.held=u.userData.set=0}
  if(got.length){for(const b of got){b.at=-9;b.gone=LOST;b.fresh=true;b.log=[];b.hold=[];stow(b);models[b.id].visible=false}chips()}if(any)await wait(300)}
/* at the end of its owner's go a lost ship is one go nearer; after the last the storm spits it out, empty, onto the nearest clear step to wherever the storm is now */
const ashore=taken=>{const [x,z]=G.tri;return STEP.map((q,i)=>[Math.hypot(q.x-x,q.z-z),i]).filter(([,i])=>!PORTAT.has(i)&&!shut(i)&&!taken(i)).sort((p,q)=>(p[0]<2.900)-(q[0]<2.900)||p[0]-q[0])[0][1]};/* clear of the ragged edge, so the ship can be seen */
async function surface(){for(const b of fleet(G.turn))if(b.gone&&!b.fresh&&!--b.gone){delete b.gone;if(b.sunk){await refloat(b);continue}const [x,z]=G.tri;
    b.at=ashore(i=>G.boats.some(o=>o!==b&&o.port==null&&o.at===i));b.prev=-1;b.log=[b.at];const q=pose(b),m=models[b.id];put(b,q);stow(b);m.scale.setScalar(.01);play('spat');await tween(240,t=>swell.value=1+.200*t);
    await tween(820,t=>{const e=1-(1-t)**2;swell.value=1.200-.200*t;m.position.set(x+(q.x-x)*e,q.y+Math.sin(t*PI)*2.400,z+(q.z-z)*e);m.rotation.set(0,q.r+(1-e)*11,Math.sin(t*PI)*.500);m.scale.setScalar(Math.max(.01,BS*Math.min(1,t*2.200)))});put(b,q);splash(q);kick(m,-2,2.500,0);drops(q.x,q.z,14,1);play('pop',0);await wait(320);clearTrail()}}
async function win(p){if(net){const e=await net.next('over');net.adopt(e.G);p=G.over;net.phase='over'}G.over=p;save();const news=!net&&p>=0&&G.seats[p]==='you'&&!wins().includes(CHART.id);if(news)write('bermuda-won',[...wins(),CHART.id]);phase='over';chips();tell('');play(p<0||G.seats[p]==='you'||!G.seats.includes('you')?'win':'lose');finale(p,news&&!ALL&&MAPS.indexOf(CHART)<MAPS.length-1?'new':'yes')}
/* computer: weigh what a cargo will fetch against how far it is to go, and keep out of the cloud */
const chance=at=>{if(!STORMS)return 0;const d=Math.min(...storms().map(q=>Math.hypot(STEP[at].x-q[0],STEP[at].z-q[1])));return d<2.500?.020:d<9?.070:.030},rush=()=>G.stock.some(n=>n>0)?.700:1.600;
const best=(w,far)=>Math.max(...PORTS.map(P=>P.pays?w*P.pays*3-rush()*far[P.at]:-99));
const hope=(w,room,at,n=1)=>{const d=reach(at),sell=w?best(w,d):-99;return room?Math.max(sell,...PORTS.map((P,i)=>P.pays||!G.stock[i]?-99:best(w+PAY[P.kind]*Math.min(n,room,G.stock[i]),DIST[i])-rush()*d[P.at]-(i||!w||!BAY?0:1.200))):sell};
/* a bot buys a tanker when there is still plenty to fill it with and it is not about to win anyway */
const wants=b=>G.cash[b.p]>=FEE&&G.cash[b.p]<GOAL-4&&fits(b)&&G.stock.reduce((t,n)=>t+n,0)>=5&&(CHART.both||fleet(b.p).every(plain));
/* a second ship is worth having while there is plenty to carry; one to upgrade comes first */
const grows=(p,b)=>roomy2(p,b)&&G.cash[b.p]>=BOAT*2&&G.cash[b.p]<GOAL/2&&!fleet(b.p).every(plain)&&G.stock.reduce((t,n)=>t+n,0)>=5;
/* with money coming in and a fleet to build, a ship leans towards the lanes that pass the yard */
const YARD1=PORTS.findIndex(P=>P.kind==='yard'),errand=b=>{const cash=G.cash[b.p],all=fleet(b.p);return cash+b.hold.reduce((t,k)=>t+PRICE[k],0)>=BOAT*2&&cash<GOAL/2&&(fits(b)&&all.every(plain)||all.length<MOST)};
function choose(){const hot=glare();return OPTS.map(o=>{const b=o.b,w=worth(b),n=take(b),room=cap(b)-b.hold.length,end=o.path[o.path.length-1],P=o.port!=null?PORTS[o.port]:null,foe=rival(o);let v=-hope(w,room,b.at,n)+(b.port==null?chance(b.at)*12:0)+Math.random()*.900;
  if(P)v+=P.pays?w*P.pays*3+/* selling never counts against a ship, however long the next trip */Math.max(0,hope(0,cap(b),end,n)):P.kind==='yard'?hope(w,room+1,end,2)+(wants(b)?5:grows(o.port,b)?3:-9):hope(w+PAY[P.kind]*Math.min(n,room,G.stock[o.port]),room-n,end,n);
  else{const loot=foe?haul(foe,Math.min(seize(b),room)):[],x=loot.reduce((t,k)=>t+PAY[k],0);v+=hope(w+x,room-loot.length,end,n)-chance(end)*12-({s:-.800,m:.250}[MARK.get(end)]||0)+(foe?.200:0)}
  if(meets(o))v-=PAY[finest(b)]*1.100;if(BOAT&&b.port!==YARD1&&o.port!==YARD1&&errand(b))v+=.5*(reach(b.at)[PORTS[YARD1].at]-reach(end)[PORTS[YARD1].at]);if(b.port==null&&hot.includes(b.at))v+=5+w*2;if(SHARK){if(b.port==null&&stalked(b.at))v+=.8+w*.6;if(preyed(o))v-=.8+w*.6}if(hailed(o))v-=8+w*3;else if(!P&&hot.includes(end))v-=5+w*2;if(!P&&nabbed(o))v-=w?w*1.100:5;if(b.port==null&&G.aim.includes(b.at))v+=3+w;if(scorched(o))v-=3+w;if(P&&P.pays&&G.cash[b.p]+b.hold.reduce((t,k)=>t+PRICE[k],0)>=GOAL)v+=50;return[v,o]}).sort((a,b)=>b[0]-a[0])[0][1]}
/* a computer player weighs up what each way is likely to hit, and points like anyone else */
function target4cpu(i=0){let best=-9,way=0;cones(i).forEach((all,k)=>{if(!all.length)return;const s=all.reduce((t,[x,z])=>t+G.boats.reduce((t,b)=>t+(lit(b,x,z)?(b.p===G.turn?-3:1)*(1.500+worth(b)):0),0),0)/all.length+Math.random()*.150;if(s>best){best=s;way=k}});return hurl(i,way)}

/* ---------- framing ---------- */
let px=1,coarse=0,lampK=.030;
function frame(){const w=innerWidth,h=innerHeight,dpr=window.devicePixelRatio||1;if(!w||!h)return;const {t,r,b,l,up,down}=measure(),tall=h+up+down;canvas.style.top=-up+'px';canvas.style.height=tall+'px';px=((dpr>=1.750?2:1)+coarse)/dpr;const lw=Math.max(2,Math.round(w/px)),lh=Math.max(2,Math.round(tall/px));gl.setPixelRatio(1);gl.setSize(lw,lh,false);target.setSize(lw,lh);
  yaw=w>h*1.050?PI/2:0;const top=!$('#cover').hidden?0:(h<560?103:95)+t,bot=Math.max(8,b*.700),use=h-top-bot,clear=.985*(w-l-r)/w;cam.clearViewOffset();cam.aspect=w/h;const tilt=.50,dir=V(Math.sin(yaw)*Math.sin(tilt),Math.cos(tilt),Math.cos(yaw)*Math.sin(tilt)),pts=[];for(const x of [-7.850,7.850])for(const z of [TOP-.650,END+.500])pts.push(V(x,0,z));
  let D=70,sh=0;const back=V(Math.sin(yaw),0,Math.cos(yaw));for(let k=0;k<40;k++){const c=back.clone().multiplyScalar(sh);cam.position.copy(c).addScaledVector(dir,D);cam.lookAt(c);cam.updateProjectionMatrix();cam.updateMatrixWorld();let mx=0,hi=-9,lo=9;for(const p of pts){const q=p.clone().project(cam);mx=Math.max(mx,Math.abs(q.x));hi=Math.max(hi,q.y);lo=Math.min(lo,q.y)}const k2=Math.max(mx/clear,(hi-lo)/2/(use/h));D*=1+(k2-1)*.8;sh-=(hi+lo)/2*D*.13}
  /* the board is framed in the clear part of the screen; the sea runs on past it on every side */
  cam.near=Math.max(1,D-24);cam.far=D+34;cam.setViewOffset(w,h,(r-l)/2,(bot-top)/2-up,w,tall);cam.updateProjectionMatrix();cam.updateMatrixWorld();EYE.forEach(e=>e.rotation.y=yaw);BOARDS.forEach(b=>b.rotation.y=yaw);{const a=V(-5,0,0).project(cam),b=V(5,0,0).project(cam);lampK=Math.hypot((a.x-b.x)*lw/lh,a.y-b.y)/20}chips()}
new ResizeObserver(()=>{frame();if($('#charts').open)chartRoom(hosting);if(!$('#cover').hidden&&models.length)drawCover()}).observe(document.documentElement);frame();for(const k of ['orientationchange','pageshow'])addEventListener(k,()=>{for(const ms of [60,350,900])setTimeout(frame,ms)});window.visualViewport?.addEventListener('resize',()=>frame());
for(const k of ['gesturestart','dblclick'])document.addEventListener(k,e=>e.preventDefault());document.addEventListener('touchmove',e=>{if(!e.target.closest?.('dialog'))e.preventDefault()},{passive:false});

/* in the monsoon: lamps on the quays and aboard the ships, the rain's clock, and now and then a flash */
const CALM=matchMedia('(prefers-reduced-motion:reduce)').matches;let nextBolt=0,damp=false;
afresh=()=>{board=damp=null};
if(window.ART)document.documentElement.style.backgroundImage=`url(${window.ART['sea.jpg']})`;function tone(){const wet=!!damp&&$('#cover').hidden;document.documentElement.classList.toggle('wet',wet);$('meta[name=theme-color]').content=wet?'#1f3f8c':$('#cover').hidden?'#4a9fb4':'#6fbab8'}
function night(dt){const on=dusk.value>.01;if(damp!==on){damp=on;document.body.classList.toggle('wet',on);tone();downpour(on);nextBolt=clock+.700}if(!on)return;hour.value=clock%600;bolt.value*=Math.exp(-dt*3.200);
  if(clock>nextBolt&&(NIGHT||G.wet)){nextBolt=clock+7+Math.random()*9;if(!CALM)bolt.value=.900;if(awake&&sea&&sound&&speed<5)thunder(.180)}
  const w=target.width,h=target.height,put=(i,x,y,z,r)=>{spot3.set(x,y,z).project(cam);LAMPS[i].set((spot3.x+1)/2*w,(spot3.y+1)/2*h,r*lampK*h)};
  const n=QUAYS.length;QUAYS.forEach(([x,z,u,v],i)=>{put(i,x,.500,z,2.900+.080*Math.sin(clock*7+i));put(i+n,u,.300,v,2.300)});for(let i=0;i<12;i++){const m=models[i],j=n*2+i;if(m&&m.visible)put(j,m.position.x,m.position.y+.300,m.position.z,1.750);else LAMPS[j].z=0}
  /* the buoy's lamp comes after the pirates' and before the police boats' */{const p=FLOAT.o.position;put(SHINE-POLICE-1,p.x,.900,p.z,1.050+2.500*FLOAT.shine.material.opacity)}
  const d=dice[0].position,j=n*2+12;if(dice[0].visible)put(j,d.x,d.y,d.z,2.300);else LAMPS[j].z=0;if(nod.visible)put(j+1,nod.position.x,nod.position.y+.500,nod.position.z,1.300);else LAMPS[j+1].z=0;CREW.forEach((c,k)=>put(j+2+k,c.position.x,.500,c.position.z,1.900));
  COPS.forEach((c,k)=>{const i=SHINE-POLICE+k,q=G.cops[k];if(c.visible)put(i,c.position.x,.500,c.position.z,1.900);else LAMPS[i].z=0;const a=SPOTS[k*2],e=SPOTS[k*2+1],u=c.userData,to=q&&!q.gone&&c.visible&&q.to.length?q.to[q.to.length-1]:-1;
    /* a lamp that is pointed somewhere new strikes up again over half a second. After that it wavers, and now and then it dips, unless the player has asked for less movement */
    if(to!==u.to){u.to=to;u.lit=0}if(to<0){BURN[k]=0;return}u.lit=Math.min(1,(u.lit||0)+dt*2);const s=STEP[to],t=clock*17+k*5.300,n=Math.floor(clock*15)+k*31,r=Math.abs(Math.sin(n*12.9898)*43758.545)%1;
    BURN[k]=ease(u.lit)*clamp(Math.hypot(s.x-c.position.x,s.z-c.position.z)/1.100,0,1)*(CALM?1:.930+.045*Math.sin(t)+.035*Math.sin(t*2.330)-(r<.070?.300:r<.220?.120:0));
    const aim=(o,r)=>{spot3.project(cam);o.set((spot3.x+1)/2*w,(spot3.y+1)/2*h,r*lampK*h)};c.localToWorld(spot3.set(.560,.590,0));aim(a,.260);spot3.set(s.x,.050,s.z);aim(e,.980)})}
const spot3=V(0,0,0),QUAYS=PORTS.map(P=>[...P.spot(-.100,-.200),...P.spot(2.200,0)]);

/* ---------- each frame ---------- */
const pace=[],SLOW=.034;let last=0,clock=0,nextGull=0,board=false;let beat=0;function tick(now){requestAnimationFrame(tick);const idle=!tweens.length&&!rolling&&phase!=='busy'&&!air.size;if(now-last<(idle&&(coarse||!$("#cover").hidden)?30:14))return;beat++;const dt=Math.min(.05,(now-last)/1000||0)*speed;last=now;clock+=dt;if(!idle&&$('#cover').hidden&&!document.hidden&&coarse<2){pace.push(dt/speed);if(pace.length>150){const mid=pace.slice().sort((a,b)=>a-b)[75];pace.length=0;if(mid>SLOW){coarse++;frame()}}}
  const list=tweens;tweens=[];const keep=[];for(const t of list){t.t+=dt*1000;const f=Math.min(1,t.t/t.ms);t.f(f);if(f<1)keep.push(t);else t.r()}tweens=keep.concat(tweens);
  if(rolling)physics(dt);if(!G)return;const show=$('#cover').hidden;if(board!==show){board=show;tone();if(sea)lap(show)}if(!show){surf.value+=dt;if(beat%2)return;shape.value=target.width/target.height;gl.setRenderTarget(target);gl.clear();gl.render(waters,lens);gl.setRenderTarget(null);gl.clear();gl.render(post,lens);return}if(stale)drawStrip();
  glow.intensity=.450+.180*Math.sin(clock*1.700)+.120*Math.sin(clock*4.300+1)+.900*mood.stare+1.100*tri.userData.hot.value+3.200*zap.value;glow.color.copy(EMBER).lerp(FLASH,Math.min(1,zap.value*1.600));if(phase==='aim'){swell.value=1.050+.060*Math.sin(clock*2.600);EYE.forEach((e,i)=>e.userData.want=i===aiming?.700:0)}for(const q of pins){q.material.opacity=.850+.100*Math.sin(clock*4)}whirl(dt);prowl(dt);beat1(dt);glide1(dt);if(awake&&sea)weather();if(awake&&clock>nextGull){if(nextGull)play('gull');nextGull=clock+10+Math.random()*16}const call=phase==='roll',me=mine();haloM.opacity=picked?.300:me?.600+.350*Math.sin(clock*4.500):.550;ringP.opacity=.800+.200*Math.sin(clock*5);models.forEach((m,i)=>m.halo.visible=phase!=='over'&&!sky&&G.boats[i].p===G.turn);nod.visible=call;guides.visible=phase==='aim';if(guides.visible)sway();else finger=null;beckon(call);;
  fidget(dt,me&&(phase==='roll'||phase==='pick'));breeze(dt);gust(dt);hover(dt);smoke(dt);ripple(dt);ghosts.forEach(g=>{const s=.5+.5*Math.sin(clock*6);if(g.name==='a')bounce(g);else g.userData.mats.forEach(m=>m.opacity=.560+.120*s)});
  night(dt);{const d=dice[0].position;thru.value+=clamp((phase==='pick'||phase==='aim'?.500:1)-thru.value,-.060,.060);spill.visible=dice[0].visible;spill.position.set(d.x+d.y*.950,.030,d.z+d.y*.860);spill.scale.setScalar(2.500+d.y*.300);spill.material.opacity=clamp(.620-d.y*.130,.120,.500)}gl.shadowMap.needsUpdate=beat%2===0;gl.setRenderTarget(target);gl.clear();gl.render(scene,cam);if(dice[0].visible){gl.shadowMap.needsUpdate=!!rolling||beat%2===1;gl.clearDepth();gl.render(above,cam)}gl.setRenderTarget(null);gl.clear();gl.render(post,lens)}
const YARD=PORTS.some(P=>P.kind==='yard'),GUIDE=(()=>{const box=f=>{const c=fine(38,34),g=c.getContext('2d');f(g);return c},mark=ink=>box(g=>{g.save();g.translate(19,17);ink(g);g.restore()}),/* a drawing with a pale edge cut round it, to stand out from the grass */cut=(rows,u,k)=>g=>{const was=TONE.k;for(const [x,y] of [[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[1,1],[1,-1],[-1,1]]){g.save();g.translate(x,y);TONE.k=PALE;blocks(g,rows,u);g.restore()}TONE.k=k||was;blocks(g,rows,u);TONE.k=was},snap=(...a)=>()=>shoot(...a),
  die=()=>box(g=>g.drawImage(dieShot(DIE),2,0));
  const swirl=()=>mark(g=>eddy(g,0,0,12));
  return[['How to play',[[die,'Tap the dice, tap a ship, tap where it goes.'],[snap('g1',ship(PAINTS[0][1],NIGHT?['sugar','sugar']:['oil','banana']),46,30,2.020),'Load cargo at a port.'],[()=>mark(cut(DOLLAR,2)),PORTS.some(P=>P.kind==='oil')?'Sell it at a $ market. Oil pays best.':'Sell it at a $ market.'],[()=>mark(g=>{const z=GOAL>99?14:19/* three figures have to fit the picture too */,x=-Math.round(type(''+GOAL,z,INK).width/2),y=-Math.round(type(''+GOAL,z,INK).height/2)-1;for(const [i,j] of [[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[1,1],[1,-1],[-1,1]])g.drawImage(type(''+GOAL,z,PALE),x+i,y+j);g.drawImage(type(''+GOAL,z,RUST),x,y)}),`First to $${GOAL} wins.`]]],
   ['Watch out',[...STORMS?[[swirl,STORMS>1?'Storms swallow ships. Land on a swirl to steer them.':'Storms swallow ships. Land on a swirl to steer one.']]:[],...CREWS?[[snap('g5',()=>corsair.clone(true),44,38,2.700,{y:.780,up:.420}),'Pirates take your cargo, or $5.']]:[],...POLICE?[[snap('g6',()=>COPS[0].clone(true),44,34,2.900,{y:.420}),`Stop next to police or in their light and you lose your cargo and $${TICKET}.`]]:[],...SHARK?[[snap('g8',()=>JAWS.o.clone(true),44,34,2.900,{y:.150}),'A ship next to the shark may be sunk. It is back in three goes.']]:[],...HILL?[[()=>mark(g=>g.drawImage(SCAR.image,-12,-12,24,24)),'Rocks land on glowing steps. Move away.']]:[],...SLICK?[[()=>mark(g=>{g.fillStyle='#15121f';g.fillRect(-12,-9,24,18);g.fillRect(-10,-11,20,22);for(const [y,c] of [[-6,'#ff78be'],[-1,'#5adcc8'],[4,'#7878ff']]){g.fillStyle=c;g.fillRect(-9,y,12,2);g.fillRect(-3,y+2,12,1)}}),'Oil on the water slows you down.']]:[],
    [snap('g4',()=>{const o=new T3.Group(),a=ship(PAINTS[5][1],[])(),b=ship(PAINTS[1][1],['banana'])();a.position.set(-.520,0,.560);b.position.set(.480,0,-.560);o.add(a,b);return o},46,34,3.180),'Land on a ship to rob it and send it home.'],...CHART.fleet.some(q=>q[0]==='t')?[[snap('g7',()=>makeBoat(PAINTS[0][1],0,'t'),46,30,2.020),`A tanker loads four, but sails ${DRAG} steps less than you roll.`]]:[],...YARD?[[()=>mark(cut(HAMMER,2.300)),BOAT?`Upgrade a ship here for $${FEE}, or buy one for $${BOAT}.`:`Upgrade a ship here for $${FEE}.`]]:[]]]]})();
/* each thing in the guide stands on an island of its own, like the ports of call on the great map */
const landfall=(c,n)=>{const W=58,H=46,raw=sheet(W,H),k=raw.getContext('2d'),im=k.createImageData(W,H),d=fine(W,H),g=d.getContext('2d');isle(tinter(im.data,W,H,1),29,23,n+1,17);k.putImageData(im,0,0);g.drawImage(raw,0,0);g.drawImage(c,Math.round((W-c.width)/2),Math.round((H-c.height)/2)-1);return fit(d)};
let pageAt=0;turnTo=n=>{pageAt=n;const [t,rows]=GUIDE[n];titled($('#help h2'),t,24);$('#guide').replaceChildren(...rows.map(([pic,text],i)=>{const p=document.createElement('p'),q=document.createElement('span'),[big1,c]=[document.createElement('b'),roomily(()=>landfall(pic(),i+n*4))];q.textContent=text;big1.append(c);p.append(big1,q);return p}));$('#ok').textContent=n<GUIDE.length-1?'Next':'Got it';$('#new').style.visibility=$('#cover').hidden?'':'hidden';$('#help').scrollTop=0};
/* nothing is lettered in any other hand: the words stay hidden until the font is here, and everything already drawn is drawn again */
const lettered=()=>{INKS.clear();DIGITS.clear();frame();if(told[0]&&!$('#turn').hidden)shout(...told);if(!$('#cover').hidden)drawCover();document.body.classList.remove('mute')},fetchHand=(n=0)=>new FontFace('Fell','url(fonts/BermudaFell-Italic.woff2'+(n?'?'+n:'')+')').load().then(f=>{document.fonts.add(f);lettered()}).catch(()=>{if(n<12)setTimeout(()=>fetchHand(n+1),Math.min(4000,400*(n+1)));if(n===5)document.body.classList.remove('mute')});
document.body.classList.add('mute');fetchHand();
requestAnimationFrame(tick);$('#load').remove();

/* ---------- touch ---------- */
const ray=new T3.Raycaster(),ground=new T3.Plane(V(0,1,0),-.2);
const spot=e=>{const r=canvas.getBoundingClientRect();ray.setFromCamera({x:(e.clientX-r.left)/r.width*2-1,y:1-(e.clientY-r.top)/r.height*2},cam);return ray.ray.intersectPlane(ground,V(0,0,0))};
/* tap an arrow, or press and drag: the way it would go lights up, and it goes when the finger lifts */
const point=e=>{if(phase!=='aim'||!mine()||finger&&finger.id!==e.pointerId)return;const p=spot(e);if(!p)return;const was=finger&&finger.go,go=wayTo(p);finger={id:e.pointerId,go};if(go&&go!==was)play('flick')};
canvas.addEventListener('pointerdown',e=>{point(e);if(finger)try{canvas.setPointerCapture(e.pointerId)}catch(x){}});canvas.addEventListener('pointermove',e=>{if(finger||e.buttons)point(e)});canvas.addEventListener('pointercancel',()=>finger=null);
canvas.addEventListener('pointerup',e=>{const f=finger;if(!f||f.id!==e.pointerId)return;finger=null;if(f.go)send(f.go)});
canvas.addEventListener('click',e=>{if(phase!=='pick'&&phase!=='roll')return;const p=spot(e);if(!p)return;if(phase==='roll'){const d=dice[0].position,u=p.x-d.x,v=p.z-d.z;if(yaw?Math.abs(u+.500)<2&&Math.abs(v)<1.900:Math.abs(u)<1.900&&Math.abs(v+.500)<2)toss();return}
  /* a ship: pick it up. With one up: the end of its lit way sends it, another ship swaps, and anywhere else puts it back */
  const far=q=>Math.hypot(q.x-p.x,q.z-p.z),mineToo=afloat(G.turn).filter(b=>b!==picked&&OPTS.some(o=>o.b===b)).map(b=>[far(pose(b))+(picked?.250:0),()=>pickShip(b)]);
  const list=picked?[...mineToo,...OPTS.filter(o=>o.b===picked).map(o=>[Math.min(far(ends(o)),far(STEP[o.path[o.path.length-1]])),()=>sendOff(o)]),(q=>[far({x:q.x-Math.sin(yaw)*1.040,z:q.z-Math.cos(yaw)*1.040}),()=>offerShips()])(pose(picked))]:mineToo,hit=list.sort((a,b)=>a[0]-b[0])[0];
  if(hit&&hit[0]<1.500)return hit[1]();if(!picked)return;
  /* on the way but short of the end: the marker hops to show where to tap */
  if(course.some(m=>Math.hypot(m.position.x-p.x,m.position.z-p.z)<.900)){nudged=clock;play('tap')}else offerShips()});
document.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;const d=t.dataset;
  if(net&&(d.seat!==undefined||['play','new','retry','menu','mates','share'].includes(t.id)))net.press(t.id,d.seat);
  else if(d.seat!==undefined){G.seats[d.seat]=ORDER[(ORDER.indexOf(G.seats[d.seat])+1)%3];seats();$('#who'+d.seat).focus({preventScroll:true});play('seat',ORDER.indexOf(G.seats[d.seat]))}
  else if(d.roll&&phase==='roll')toss();else if(d.a!==undefined&&answer)answer(+d.a);else if(d.s!==undefined&&phase==='pick')pickShip(G.boats[d.s]);else if(d.o!==undefined&&phase==='pick')sendOff(OPTS[d.o]);else if(d.back&&phase==='pick')offerShips();else if(d.w!==undefined)send(ways[d.w]);
  else if(t.id==='play')chartRoom();else if(d.map!==undefined)choose1(+d.map);else if(t.id==='shut')$('#charts').close();else if(t.id==='cont')resume();else if(t.id==='q'||t.id==='how'){dials();turnTo(0);$('#help').showModal();play('tap')}
  else if(d.tin!==undefined)palette(+d.tin);else if(d.pot!==undefined)repaint(+d.pot);else if(t.id==='bones')bones();else if(d.die!==undefined)pickDie(+d.die);else if(t.id==='dry')$('#paints').close();
  else if(t.id==='ok'){if(pageAt<GUIDE.length-1)turnTo(pageAt+1);else $('#help').close();play('tap')}else if(t.id==='snd'){mute(sound);dials();play('banana')}else if(t.id==='mus'){hush(music);dials();play('tap')}
  else if(t.id==='new'){$('#help').close();lobby()}
  else if(t.id==='retry'){if(phase==='over'){play('tap');start()}}else if(t.id==='menu'){play('tap');lobby()}else if(t.id==='mates'){$('#said').textContent='';titled($('#friends h2'),'Play with friends',20);$('#friends').showModal();play('tap')}else if(t.id==='back')$('#friends').close();else if(t.id==='host'){$('#friends').close();chartRoom(1)}});
/* choosing paint: every colour on a real ship. One that another player has is swapped with them, but a friend's own choice is theirs */
/* one of a set to pick from: the chosen one is ringed in red ink */
const choice=(g,w,h,seed,on)=>{lie(g,strip(w,h,'plain',seed),0,0);if(on){g.fillStyle=RUST;for(const q of [3,4,5]){g.fillRect(q,q,w-2*q,1);g.fillRect(q,h-1-q,w-2*q,1);g.fillRect(q,q,1,h-2*q);g.fillRect(w-1-q,q,1,h-2*q)}}};
let brushFor=0;function palette(p){brushFor=p;titled($('#paints h2'),'Pick a colour',22);roomily(()=>$('#pots').replaceChildren(...PAINTS.map(([name,tint],k)=>{const b=document.createElement('button'),c=sheet(61,46),g=c.getContext('2d'),on=HUE[p]===k,at=HUE.indexOf(k),pic=portrait(tint,p);choice(g,59,43,71+k*3,on);g.drawImage(pic,-1,2);b.dataset.pot=k;b.setAttribute('aria-label',name+(on?', chosen':''));b.disabled=!!net&&at>=0&&at!==p&&net.who[at]==='human';b.append(fit(c));return b})));if(!$('#paints').open)$('#paints').showModal();play('tap')}
/* a likeness of each die, taken with the same materials as the real one */
function dieShot(k,W=34,H=W){const key='die'+k+W;if(shots.has(key))return shots.get(key);carve(k);const v=buoy.v.value,f=thru.value;buoy.v.value=0;thru.value=1;const c=shoot(key,()=>{const o=new T3.Group(),b=new T3.Group();b.add(new T3.Mesh(dieG,new T3.MeshBasicMaterial({color:0xa9dde2,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1})),...dice[0].children.slice(2).map(m=>{const q=new T3.Mesh(m.geometry,m.material);q.renderOrder=m.renderOrder;return q}));o.add(b);return o},W,H,3.050,{turn:.620,up:.620,y:0});buoy.v.value=v;thru.value=f;carve(DIE);return c}
diePic=w=>dieShot(DIE,w);
function bones(){titled($('#paints h2'),'Pick your dice',22);roomily(()=>$('#pots').replaceChildren(...DICE.map(([name],k)=>{const b=document.createElement('button'),c=fine(61,50),g=c.getContext('2d'),on=k===DIE;choice(g,59,47,71+k*3,on);g.drawImage(dieShot(k),12,6);b.dataset.die=k;b.setAttribute('aria-label',name+(on?', chosen':''));b.append(fit(c));return b})));if(!$('#paints').open)$('#paints').showModal();play('tap')}
function pickDie(k){DIE=k;cast();write('bermuda-dice',k);$('#paints').close();play('knock',9);seats()}
function repaint(k){const p=brushFor,h=[...HUE],q=h.indexOf(k);$('#paints').close();play('seat',1);if(net)return net.tell({t:'paint',p,c:k});if(q>=0)h[q]=h[p];h[p]=k;dye(h);write('bermuda-paints',h);seats()}
const toss=()=>net?net.ask({t:'roll'}):go(roll);
/* anything thrown through the air: remembered, so that it can be cleared away if the game is left half way through */
const loose=new Set(),launch=o=>{scene.add(o);loose.add(o);return o},land1=o=>{scene.remove(o);loose.delete(o)};
function halt(){endWin();[...loose].forEach(land1);scene.position.set(0,0,0);if(fire)fire.wild=0;dusk.value=0;bolt.value=0;token++;tweens=[];rolling=null;if(net)net.want=null;nod.visible=guides.visible=false;clearGhosts();picked=null;air.clear();calmed();swell.value=1;aimers=null;aiming=0;plan=[];unpin();bound=0;putAway();clearTrail();document.querySelectorAll('.pop,.slip').forEach(d=>d.remove())}
/* behind the start screen there is only open sea: rank upon rank of painted waves, the map kept back until the game begins */
function showcase(){models.forEach(m=>scene.remove(m));models=[];$('#cover').hidden=false;$('#top').hidden=$('#turn').hidden=$('#pay').hidden=true;frame();drawCover()}
function lobby(){halt();const s=G.seats;G=fresh();G.seats=s;phase='cover';showcase()}
/* older saves lack some of what the game now keeps */
function mend(s){G=s;G.first??=G.turn;G.boats.forEach(b=>{b.hold??=b.cargo?[b.cargo.k]:[];delete b.cargo});if(!Array.isArray(G.pirate))G.pirate=[G.pirate||0];G.pirate=G.pirate.map(k=>k%LOOP.length);if(!STORMS){G.wet=0;G.more=[];G.tri=[99,99]}G.aim??=[];G.cops??=[];G.shark??=null;G.stock??=PORTS.map(P=>P.stock);G.wet||=0;G.hold??=[0,0,0];G.more||=[]}
function resume(){const s=going();if(!s)return;const on=s.map||'bermuda';if(on!==CHART.id){try{localStorage.setItem('bermuda-map',on)}catch(e){}return leap2('on')}halt();if(!s.boats.every(b=>b.gone||STEP[b.at]&&(b.port==null||PORTS[b.port]&&b.slot<PORTS[b.port].n))){save();return start()}mend(s);play('open');enter()}
/* ---------- the chart room: nine maps, each opened by winning the one before. With friends every map is open ---------- */
const ALL=true/* every map is open while they are being tried out. Make this false to have each one won before the next opens */,wins=()=>{const w=read('bermuda-won');return Array.isArray(w)?w:[]},opened=i=>ALL||!i||wins().includes(MAPS[i-1].id)||wins().includes(MAPS[i].id);
const PADLOCK=['..kkkk..','.kk..kk.','.k....k.','kkkkkkkk','kkkkkkkk','kkk..kkk','kkk..kkk','kkkkkkkk','kkkkkkkk'],STAR=['....k....','....k....','...kkk...','kkkkkkkkk','.kkkkkkk.','..kkkkk..','..kkkkk..','.kkk.kkk.','.k.....k.'];
/* the emblem on each island of the great map */
const PIC={bermuda:['.........t.........','........ttt........','........ttt........','.......ttttt.......','.......ttttt.......','......ttttttt......','......tttrttt......','.....tttrrrttt.....','.....ttrrwrrtt.....','....ttttrrrtttt....','....tttttrttttt....','...ttttttttttttt...','...ttttttttttttt...','..ttttttttttttttt..'],
  volcano:['.......s...........','......sss..s.......','.......ssss........','........ss.........','.......orro........','......nyooyn.......','......nnyynn.......','.....nnnoonnn......','.....nnnnonnn......','....nnnnoonnnn.....','....nnnnnonnnnn....','...nnnnnoonnnnn....','..gggnnnnonnnggg...','.ggggggnoongggggg..'],
  pirates:['...wwwwwwwww...','..wwwwwwwwwww..','.wwwwwwwwwwwww.','.wwwwwwwwwwwww.','.wwkkkwwwkkkww.','.wwkkkwwwkkkww.','.wwwkkwkwkkwww.','..wwwwkkkwwww..','...wwwwwwwww...','...wkwkwkwkw...','w...wwwwwww...w','ww...........ww','..www.....www..','.....wwwww.....','..www.....www..','ww...........ww','w.............w'],
  night:['...r.b...........','..wwwww..........','..wkkkw......yyyy','..wkkkw...yyyyyyy','..wwwwwwyyyyyyyyy','wwwwwwwwwwwwyyyyy','.wbbbbbbbbww..yyy','.wwwwwwwwww......','..wwwwwwww.......'],
  shark:['............a......','...........aa......','a.........aaa......','aa.......aaaaa.....','.aa...aaaaaaaaaaa..','.aaaaaaaaaaaaakaaa.','..aaaaaaaaaaaaaaaaa','.aaawwwwwwwwwwrrrr.','.a....wwaawwwwwww..','a......aa..........','.......a...........','.bb....bb....bb....','b..bbbb..bbbb..bbbb'],
  mayhem:['.......y.......','.......yww.....','.......ywwww...','.......ywwwww..','...wwwwywwwww..','..wwwwwywwwww..','..wwwwwy.......','.......y.......','.rrrrrrrrrrrrr.','.rrrrrrrrrrrrr.','..rrrrrrrrrrr..','...rrrrrrrrr...']},HUES={a:'#64798a',b:'#2f6fd8',t:'#120d16',r:'#d8321c',w:'#fff3d2',s:'#8d7a68',o:'#f0661c',y:'#ffc62e',n:'#5b382b',g:'#56803a',k:'#24150c'};
function emblem(g,id,x,y){if(id==='banana'||id==='slick')return goods(g,id==='slick'?'oil':'banana',x-7,y-7);if(id==='triple'){for(const [a,b,q] of [[-9,-3,7],[9,-4,6],[0,7,7]])eddy(g,x+a,y+b,q);return}
  const m=PIC[id],w=m[0].length,h=m.length,at=(i,j)=>m[j]&&m[j][i]&&m[j][i]!=='.';for(let j=-1;j<=h;j++)for(let i=-1;i<=w;i++){const q=at(i,j)?HUES[m[j][i]]:at(i-1,j)||at(i+1,j)||at(i,j-1)||at(i,j+1)?INK:0;if(q){g.fillStyle=q;g.fillRect(x-(w>>1)+i,y-(h>>1)+j,1,1)}}}
/* one great old chart fills the screen: nine islands inked in a parchment sea, and a dotted black trail from the first to the last */
const TRAIL=[[[.250,.170],[.735,.235],[.280,.335],[.745,.400],[.255,.500],[.735,.565],[.280,.665],[.725,.730],[.270,.830]],[[.090,.400],[.215,.670],[.305,.350],[.410,.700],[.510,.350],[.605,.700],[.710,.345],[.825,.700],[.920,.380]]];
let hosting=false;let chartKey='';function chartRoom(host){const redraw=$('#charts').open,key=[innerWidth,innerHeight,!!host,wins().join(),INKS.size>0&&document.body.classList.contains('mute')].join('|');hosting=!!host;if(key===chartKey){if(!redraw){$('#charts').showModal();play('card')}return}chartKey=key;const won=wins(),u=grain(),wide=innerWidth>innerHeight,W=Math.floor((innerWidth-8-EDGE.l-EDGE.r)/u),H=Math.floor((innerHeight-8-EDGE.t-EDGE.b)/u),raw=sheet(W+2,H+3),c=fine(W+2,H+3),small=H<300||W<250,spots=TRAIL[wide?1:0].map(([x,y])=>[Math.round(x*W),Math.round(y*H)]),noise=grit,R=small?21:27;
  let g=raw.getContext('2d');g.drawImage(torn(W,H,117),0,0);const im=g.getImageData(0,0,W,H),tint=tinter(im.data,W,H);
  parch(tint,W,H,wide?[W*.333,W*.667]:[W*.5],wide?[H*.5]:[H*.333,H*.667]);spots.forEach(([X,Y],n)=>isle(tint,X,Y,n,R,host||opened(n)));
  g.putImageData(im,0,0);border(g,W,H);g=c.getContext('2d');g.drawImage(raw,0,0);const px=(x,y,k,w=1,h=1)=>{g.fillStyle=k;g.fillRect(Math.round(x),Math.round(y),w,h)},clear=(x,y,m)=>spots.every(([a,b])=>Math.hypot((x-a)*.860,(y-b)*1.080)>R*1.120+m);
  /* every name in one size, on two lines when it is long, tucked under its island */
  const TZ=small?11:!wide&&H<520?13:15,tags=spots.map(([X,Y],n)=>{const N=MAPS[n].name,most=small?(wide?W*.150:W*.420):W*(wide?.200:.400),words=N.split(' '),rows=type(N,TZ,INK).width<=most||words.length<2?[N]:[words.slice(0,Math.ceil(words.length/2)).join(' '),words.slice(Math.ceil(words.length/2)).join(' ')];return rows.map((t,i)=>{const q=type(t,TZ,INK);return[t,clamp(Math.round(X-q.width/2),13,W-13-q.width),Math.round(Y+R*.960-(small?1:2)+i*q.height*.680),q.width,q.height]})}),offTags=(x,y)=>tags.every(l=>l.every(([,a,b,w,h])=>x<a-4||x>a+w+4||y<b+h*.180||y>b+h*.950));
  /* the trail */
  for(let n=1;n<spots.length;n++){const [a,b]=spots[n-1],[x,y]=spots[n],l=Math.hypot(x-a,y-b),s=(n%2?1:-1)*l*.200,mx=(a+x)/2-(y-b)/l*s,my=(b+y)/2+(x-a)/l*s;let run=0,was=[a,b];for(let i=1;i<=200;i++){const t=i/200,v=1-t,p=v*v*a+2*v*t*mx+t*t*x,q=v*v*b+2*v*t*my+t*t*y;run+=Math.hypot(p-was[0],q-was[1]);was=[p,q];if(run>=7&&clear(p,q,3)&&offTags(p,q)){run=0;px(p-1,q-1,'#17100b',3,3)}}}
  /* odds and ends a chart-maker would add: a compass, waves, a serpent, a red cross at the end */
  const free=(x,y,m)=>x>14&&y>14&&x<W-14&&y<H-14&&clear(x,y,m);for(let i=0;i<70;i++){const x=Math.round(noise(i,1)*W),y=Math.round(noise(i,2)*H);if(free(x,y,12)&&free(x+7,y,12)&&offTags(x,y)&&offTags(x+7,y)&&y>H*.130)for(const [a,b] of [[0,1],[1,0],[2,0],[3,1],[4,1],[5,0],[6,0],[7,1]])px(x+a,y+b,'#4f6f70')}
  {const [X,Y]=wide?[W*.050+14,H*.740]:[W*.830,H*.865],q=small?12:17;if(free(X,Y,q-8)&&[[0,0],[-q,0],[q,0],[0,-q],[0,q]].every(([a,b])=>offTags(X+a,Y+b))){for(let a=0;a<64;a++){const t=a/64*PI*2;px(X+q*.740*Math.cos(t),Y+q*.740*Math.sin(t),'#6b4320')}for(let k=0;k<8;k++){const t=k*PI/4,l=k%2?q*.560:q;for(let i=0;i<=l;i++){const w=Math.max(0,Math.round((k%2?1.5:2.6)*(1-i/l)));for(let j=-w;j<=w;j++)px(X+i*Math.cos(t)-j*Math.sin(t),Y+i*Math.sin(t)+j*Math.cos(t),j>0?'#f3dfa6':k===6?'#b3261a':INK)}}}}
  {const [X,Y]=wide?[W*.440,H*.860]:[W*.500,H*.735];if(free(X-10,Y,0)&&free(X+16,Y,0)&&[-14,-5,5,14].every(a=>offTags(X+a,Y-5)&&offTags(X+a,Y+2)))for(const [ox,q] of [[-9,4],[0,5],[10,4]])for(let a=0;a<=12;a++){const t=PI+a/12*PI;px(X+ox+q*Math.cos(t),Y+q*Math.sin(t),'#33524f',2,2)}}
  /* names, emblems, stars and locks */
  const box=document.createElement('div');spots.forEach(([X,Y],n)=>{const M=MAPS[n],on=host||opened(n);g.globalAlpha=on?1:.350;{const k=2;g.save();g.translate(X,Y-1);g.scale(k,k);if(M.id==='triple'){g.scale(small?.400:.5,small?.400:.5);for(const [a,b,q] of [[-13,-6,11],[13,-7,10],[0,11,10]])eddy(g,a,b,q)}else emblem(g,M.id,0,0);g.restore()}g.globalAlpha=1});
  /* the names go on last, over any island they touch on a small screen */
  spots.forEach(([X,Y],n)=>{const M=MAPS[n],on=host||opened(n);for(const [t,x,y] of tags[n]){const halo=type(t,TZ,'#f1dca4');for(const [a,b] of [[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[1,1],[1,-1],[-1,1]])g.drawImage(halo,x+a,y+b);g.globalAlpha=on?1:.550;g.drawImage(type(t,TZ,INK),x,y);g.globalAlpha=1}
    g.save();g.translate(X+R-3,Y-R+5);if(!on)blocks(g,PADLOCK,1);else if(won.includes(M.id)){STAR.forEach((l,y)=>[...l].forEach((q,x)=>{if(q!=='.'){g.fillStyle=INK;g.fillRect(x-5.500,y-5.500,3,3)}}));STAR.forEach((l,y)=>[...l].forEach((q,x)=>{if(q!=='.'){g.fillStyle='#ffc91f';g.fillRect(x-4.500,y-4.500,1,1)}}))}g.restore();
    const b=document.createElement('button');b.dataset.map=n;b.setAttribute('aria-label',M.name+'. '+(on?M.say:'Locked'));Object.assign(b.style,{left:X*u+'px',top:(Y+6)*u+'px',width:(R*2+18)*u+'px',height:(R*2+22)*u+'px'});box.append(b)});
  {const t=type('Choose a map',small?17:23,INK);g.drawImage(t,Math.round((W-t.width)/2),small?6:Math.round(wide?H*.035:H*.040))}
  {const t=type('Back',small?13:15,INK),tw=t.width+22,th=small?25:28,x=(wide?16:W-tw-16)+11,y=H-th-(small?9:14);lie(g,strip(tw,th,'plain',19),x-11,y);g.drawImage(t,x,y+Math.round((th-t.height)/2)-1);const b=document.createElement('button');b.id='shut';b.setAttribute('aria-label','Back');Object.assign(b.style,{left:(x+t.width/2)*u+'px',top:(y+th/2)*u+'px',width:Math.max(56,tw*u)+'px',height:'44px'});box.append(b)}
  box.prepend(fit(c));$('#list').replaceChildren(box);if(!$('#charts').open)$('#charts').showModal();if(!redraw)play('card')}
/* the board is laid for one chart at a time, so another chart means opening the page again, straight into the game */
function choose1(i){const M=MAPS[i];if(!M||!hosting&&!opened(i))return play('miss');play('tap');try{localStorage.setItem('bermuda-map',M.id)}catch(e){}if(hosting)return open8();$('#charts').close();if(M.id===CHART.id)return start();write('bermuda-crew',G.seats);leap2('new')}
const leap2=k=>{try{sessionStorage.setItem('bermuda-go',k)}catch(e){}location.reload()};
/* the name of the chart and what it takes to win, shown for a moment as a game begins */
function banner(){const a=type(CHART.name,21,INK),b=type('First to $'+GOAL,15,'#8a2a14'),w=Math.max(a.width,b.width)+34,c=fine(w+2,59),g=c.getContext('2d'),d=document.createElement('div');lie(g,torn(w,56,83),0,0);g.drawImage(a,Math.round((w-a.width)/2),Math.round(20-a.height/2));g.drawImage(b,Math.round((w-b.width)/2),Math.round(40-b.height/2));d.className='slip';d.id='name';d.style.left='50%';d.style.top='44%';d.append(fit(c));document.body.append(d);setTimeout(()=>d.remove(),2600)}
/* the storm begins somewhere it blocks as little of the course as it can */
const offDocks=(x,z)=>PORTS.every(P=>Math.hypot(STEP[P.at].x-x,STEP[P.at].z-z)>=CATCH+.100);
function openWater(){const list=[];for(let x=-6.600;x<=6.601;x+=.600)for(let z=TOP+.600;z<=END;z+=.600)if(legal(x,z)&&offDocks(x,z))list.push([STEP.filter(q=>Math.hypot(q.x-x,q.z-z)<CATCH).length+Math.random()*.900,x,z]);list.sort((a,b)=>a[0]-b[0]);return list[rnd(Math.min(6,list.length))].slice(1)}
/* every chart has its own fleet, and says which dock each ship starts in; when that dock is full, a ship waits just outside */
function start(){halt();const s=G.seats;write('bermuda-crew',s);G=fresh();G.seats=s;const at=rnd(LOOP.length||1);G.pirate=G.pirate.map((_,k)=>(at+Math.round(k*LOOP.length/CREWS))%LOOP.length);G.tri=STORMS?openWater():[99,99];if(STORMS>1){G.wet=1;for(let i=1;i<STORMS;i++)G.more.push(wander(i,1,1))}
  seated().forEach((p,i)=>CHART.fleet.forEach(([k,home],n)=>{const d=CHART.spread?CHART.spread[i]:home,slot=SLOTS(PORTS[d].n).find(s=>!G.boats.some(b=>b.port===d&&b.slot===s)),b={id:G.boats.length,p,n,at:PORTS[d].at,prev:-1,port:slot===undefined?null:d,slot:slot??0,last:d,hold:PORTS[d].stock?Array(CHART.fill?ROOM:1).fill(PORTS[d].kind):[]};if(k==='t')b.tank=true;if(k==='f')b.fast=true;G.boats.push(b)}));const w=seated();G.first=G.turn=w[rnd(w.length)];if(POLICE){const sea=STEP.map((_,i)=>i).filter(i=>!PORTAT.has(i)),by=rnd(sea.length);G.cops=[...Array(POLICE).keys()].map(k=>{let i=(by+Math.round(k*sea.length/POLICE))%sea.length;while(shut(sea[i]))i=(i+1)%sea.length;return{at:sea[i],to:[]}});beams(1).forEach((to,k)=>G.cops[k].to=to)}if(SHARK){const sea=STEP.map((_,i)=>i).filter(i=>!PORTAT.has(i)&&!shut(i));G.shark=sea[rnd(sea.length)]}play('open');enter();banner()}
function enter(){$('#cover').hidden=true;$('#top').hidden=$('#pay').hidden=false;endWin();$('#pay').classList.remove('dim');frame();lay();seat();if(G.over!==null){phase='over';chips();finale(G.over)}else begin()}

/* ---------- playing with friends ---------- */
/* Every die, price, storm and coin comes from the referee as a list of things that happened. This phone acts them out in order,
   and at the start of each go it takes the referee's position as the truth, whatever it had itself */
/* the files of one release carry one stamp, so a phone never mixes old ones with new */
const STAMP='?v=e7b0a4ec74';const bring=src=>new Promise((yes,no)=>{const e=document.createElement('script');e.src=src;e.onload=yes;e.onerror=no;document.head.append(e)});
const away=code=>{history.replaceState(null,'',location.pathname+location.search+(code?'#'+code:''));location.reload()},flag=(v)=>{try{const was=sessionStorage.getItem('bermuda-in');if(v)sessionStorage.setItem('bermuda-in',v);else sessionStorage.removeItem('bermuda-in');return was}catch(e){return null}};
/* start a game: this phone makes the code and the key to its own seat, and will be the one that keeps the game */
function open8(){const b=new Uint8Array(1);let code='';while(code.length<8){crypto.getRandomValues(b);if(b[0]<248)code+=LETTERS[b[0]%31]}const k=[...crypto.getRandomValues(new Uint8Array(24))].map(v=>v.toString(16).padStart(2,'0')).join('');keep(code,k);write('bermuda-hosting-2',{code,token:k.slice(0,20),r:null});away(code)}
$('#knock').addEventListener('submit',e=>{e.preventDefault();const c=$('#code').value.toUpperCase().replace(/[^A-Z0-9]/g,'');if(!/^[A-HJ-KM-NP-Z2-9]{8}$/.test(c)){$('#said').textContent='A code is eight letters or numbers.';return}flag(c);away(c)});
addEventListener('hashchange',()=>{if(/^#[A-Z0-9]{8}$/.test(location.hash)&&location.hash!=='#'+INVITE)location.reload()});
function friends(){const kept=read('bermuda-hosting-2'),mine=!!kept&&kept.code===INVITE&&!!keys()[INVITE];let room=null,door=null,found=true,ws=null,tries=0,timer=0,heard=0,trouble=0,state='invited',note='';
  const line={phase:'door',you:-1,host:-1,who:[],here:[],queue:[],want:null,count:0,sent:'',
    boss:()=>line.you===line.host,
    label:()=>state==='invited'?'Join':state!=='in'?state==='lost'?'OK':'Wait':line.boss()?'Play':'Waiting',
    ready:()=>state==='invited'||state==='lost'||state==='in'&&line.boss()&&G.seats.filter(k=>k!=='off'&&k!=='open').length>1,
    words:()=>state==='invited'?['You are invited','to a game of Bermuda']:state==='lost'?[note,'']:state!=='in'?found?['Finding the game','']:['Looking for your friend','Is the game open on their phone?']:line.boss()?['Game code',door&&door.open?'Tap a ship to change it':'Opening the game']:['Game code',(NAMES[line.host]||'Your friend')+' starts the game'],
    /* the next thing that happened, in order; peek looks without taking it */
    next(k,peek){return new Promise(done=>{line.want={k,peek,done};line.pump()})},
    pump(){const w=line.want,it=line.queue[0];if(!w||!it)return;if(it.k!==w.k){line.want=null;line.queue=[];trouble++;return line.tell({t:'sync'})}line.want=null;if(!w.peek)line.queue.shift();w.done(it)},
    tell(m){if(ws&&ws.readyState===1)ws.send(JSON.stringify(m))},
    /* a choice of mine: it carries the number of the question it answers, so it can only count once */
    ask(m){if(phase==='busy'&&m.t!=='answer')return;phase='busy';if(m.t==='sail')clearGhosts();if(m.t==='steer')shout('');line.tell({...m,s:line.count})},
    seats:()=>line.who.map((w,p)=>w==='human'?p===line.you?'you':'pal':w==='bot'?'cpu':w),
    adopt(g){const die=G.die,dice=G.dice,was=G.boats;G={...fresh(),...g,die,dice,seats:line.seats()};G.boats.forEach((b,i)=>{b.prev=-1;b.log=was[i]&&was[i].at===b.at?was[i].log:[b.at]})},
    /* the start of the next go: take the referee's position. Far behind, as after a phone has been asleep, skip to the newest */
    async turn(){let it=await line.next('go');const more=line.queue.filter(q=>q.k==='go').length;let skip=false;if(more>5){let k=line.queue.length-1;while(line.queue[k].k!=='go')k--;it=line.queue[k];line.queue=line.queue.slice(k+1);skip=true}speed=more>3&&!skip?1.700:1;const was=line.plain(G);line.adopt(it.G);if(skip||was!==line.plain(G)){line.off=(line.off||0)+(skip?0:1);lay();clearTrail()}trouble=0;begin()},
    /* the parts of a position that matter, for telling whether two are the same */
    plain:g=>JSON.stringify([g.cash,g.stock,g.pirate,g.aim,g.cops,g.shark,g.wet,g.last,[g.tri,...g.more].map(q=>q.map(v=>Math.round(v*100))),g.boats.map(b=>[b.gone||0,b.gone?0:b.at,b.port??-1,b.port==null?0:b.slot,b.hold.join(),kit(b)])]),
    load(m){halt();speed=1;line.queue=trouble>2?[]:m.tape;line.adopt(m.snap);$('#friends').close();line.phase=m.phase;if(m.phase==='over'){G.over=m.snap.over}enter();if(trouble>2&&m.phase!=='over'){phase='busy';halt();go(()=>line.turn())}},
    show(){G.seats=line.phase==='lobby'?line.who.map((w,p)=>w==='human'?p===line.you?'you':line.here[p]?'pal':'away':w==='bot'?'cpu':w):line.seats();if(!$('#cover').hidden)drawCover();else{chips();if(phase==='over'&&G.over!==null&&!$('#win').hidden&&!!$('#retry')!==line.boss())finale(G.over)}},
    hear(m){
      if(m.t==='seat'&&/^[0-9a-f]{48}$/.test(m.key))keep(INVITE,m.key);
      else if(m.t==='state'){if(m.v!==19){let once;try{once=sessionStorage.getItem('bermuda-new');sessionStorage.setItem('bermuda-new','1')}catch(e){once=1}if(!once)return location.reload();return line.lose(APP?'Please update the game':'Please reload the page')}
        const mapped=k=>{if(!MAPS.some(M=>M.id===k)||k===CHART.id)return false;let once;try{once=sessionStorage.getItem('bermuda-laid')===k;sessionStorage.setItem('bermuda-laid',k);localStorage.setItem('bermuda-map',k)}catch(e){once=true}if(once)return false;location.reload();return true};if(mapped(m.map))return;try{sessionStorage.removeItem('bermuda-laid')}catch(e){}
        state='in';tries=0;Object.assign(line,{you:m.you,host:m.host,who:m.who,here:m.on,count:m.i+m.tape.length});dye(m.paint);
        if(m.phase==='lobby'){line.phase='lobby';if($('#cover').hidden){halt();G=fresh();showcase()}return line.show()}line.load(m)}
      else if(m.t==='play'){if(m.i!==line.count)return line.tell({t:'sync'});line.count+=m.items.length;line.queue.push(...m.items);line.pump()}
      else if(m.t==='here'){Object.assign(line,{here:m.on,host:m.host,who:m.who});line.show()}
      else if(m.t==='stood'&&m.p===line.you){$('#card').hidden=true;note=''}},
    lose(why){state='lost';note=why;$('#mates').hidden=true;clearTimeout(timer);if(ws)ws.onclose=null,ws.close();ws=null;halt();G=fresh();line.phase='door';if($('#cover').hidden)showcase();else drawCover()},
    async connect(join){clearTimeout(timer);const key=keys()[INVITE];if(!key&&join!==true){state='invited';return drawCover()}if(state!=='in')state='finding';drawCover();
      try{if(!window.Referee){await bring('referee.js'+STAMP);await bring('peerjs.min.js')}}catch(e){timer=setTimeout(()=>line.connect(join),3000);return}
      const {Room,Door}=window.Referee;let w;
      if(mine){/* this phone keeps the game: one copy of the page at a time */
        if(!room){if(navigator.locks&&!await new Promise(yes=>navigator.locks.request('bermuda-'+INVITE,{ifAvailable:true},l=>{yes(!!l);return l?new Promise(()=>{}):null})))return line.lose('Open on another screen');
          room=new Room(kept.r||await Room.fresh(key),v=>write('bermuda-hosting-2',v?{...kept,r:v}:null));door={open:false};Door.host(INVITE,kept.token,room,ok=>{door.open=ok;if(!$('#cover').hidden)drawCover()}).then(d=>Object.assign(door,d))}
        w=Door.home(room,key)}
      else w=Door.dial(INVITE,JSON.stringify(key?{t:'hi',key}:{t:'join'}));
      ws=w;heard=Date.now();
      w.onmessage=e=>{if(w!==ws)return;heard=Date.now();found=true;if(e.data==='pong')return;let m;/* the words the referee uses are plain ones: anything else is blanked, so that a tampered game can never write on this page */try{m=JSON.parse(e.data,(k,v)=>typeof v==='string'&&!/^\w{0,60}$/.test(v)?'':v)}catch(x){return}line.hear(m)};
      w.onclose=e=>{if(w!==ws)return;ws=null;const why={4404:'That game has finished.',4401:'You are no longer in it',4403:'You are no longer in it',4409:'Open on another screen',4410:'That game has already started.',4411:'That game is full.'}[e.code];
        if(why){if(e.code!==4409)keep(INVITE);return line.lose(why)}
        if(e.code===4040)found=false;if(!$('#cover').hidden)drawCover();else if(state==='in')shout('Finding '+(NAMES[line.host]||'the game')+' again');timer=setTimeout(()=>line.connect(join),Math.min(5000,600*2**tries++))}},
    async press(id,p){play('tap');
      if(p!==undefined){if(line.boss()&&+p!==line.you)line.tell({t:'seat',p:+p})}
      else if(id==='play'){if(state==='lost')return away('');if(state==='in'){if(line.ready())line.tell({t:'start'});return}tries=0;line.connect(true)}
      else if(id==='retry'){if(phase==='over'&&line.boss())line.tell({t:'again'})}
      else if(id==='share'){const url=location.href;try{/* an app has no web address to send, so it sends the code */if(APP){const say='Play Bermuda with me. Code '+INVITE;if(APP.share)APP.share(say);else{await navigator.clipboard.writeText(say);line.sent='Copied'}}else if(navigator.share)await navigator.share({title:'Bermuda',text:'Play Bermuda with me. Code '+INVITE,url});else{await navigator.clipboard.writeText(url);line.sent='Copied'}}catch(e){}drawCover()}
      else{if(state==='in')line.tell({t:'leave'});if(ws){ws.onclose=null}keep(INVITE);if(mine)write('bermuda-hosting-2',null);setTimeout(()=>away(''),500)}}};
  /* a quiet line is checked now and then, and at once when the phone wakes */
  setInterval(()=>{if(!ws||ws.readyState!==1)return;if(!mine&&Date.now()-heard>16000)return ws.close();ws.send('ping')},5000);
  let lamp=null;const lit=async()=>{try{APP?.awake?.();if(!document.hidden&&(!lamp||lamp.released))lamp=await navigator.wakeLock?.request('screen')}catch(e){}};
  const wake=()=>{if(document.hidden||state==='lost'||state==='invited')return;/* keep the screen on while a friends' game is up */lit();door?.wake?.();if(mine)return;if(!ws){tries=0;line.connect()}else if(ws.readyState===1){const was=heard;ws.send('ping');const w=ws;setTimeout(()=>{if(w===ws&&heard===was&&w.readyState===1){w.onclose({code:0});w.close()}},3500)}};
  document.addEventListener('visibilitychange',wake);addEventListener('online',wake);addEventListener('pointerup',()=>{if(!lamp||lamp.released)lit()});return line}
/* the button appears only where phones can be linked */
if(!INVITE&&MET&&(APP||/^https?:$/.test(location.protocol))){$('#mates').hidden=false}

/* ---------- boot: carry on with a saved game if there is one ---------- */
function boot(d){if(INVITE){const held=read('bermuda-hosting-2'),want=held&&held.code===INVITE&&held.r&&(held.r.map||'bermuda');if(want&&want!==CHART.id&&MAPS.some(M=>M.id===want)){try{localStorage.setItem('bermuda-map',want)}catch(e){}if(localStorage.getItem('bermuda-map')===want)return location.reload()}G=fresh();net=friends();$('#mates').hidden=false;$('#new').textContent=(read('bermuda-hosting-2')||{}).code===INVITE?'End game':'Leave game';showcase();return net.connect(flag('')===INVITE)}try{kept=d&&d.game?JSON.stringify(d.game):localStorage.getItem(KEY)}catch(e){}
  const was=read('bermuda-crew')||(going()||{}).seats;G=fresh();if(Array.isArray(was)&&was.length===4&&was.every(k=>ORDER.includes(k)))G.seats=was;phase='cover';showcase();let then=null;try{then=sessionStorage.getItem('bermuda-go');sessionStorage.removeItem('bermuda-go')}catch(e){}if(then==='on'&&going())resume();else if(then==='new')start()}
window.claude?.hot?.snapshot?.(()=>{try{return{game:JSON.parse(localStorage.getItem(KEY))}}catch(e){return{}}});
if(window.claude?.hot?.ready)window.claude.hot.ready(boot);else boot(window.claude?.hot?.data??{});
}
}
