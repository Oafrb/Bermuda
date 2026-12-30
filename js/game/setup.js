const $=s=>document.querySelector(s),KEY='bermuda-8',PI=Math.PI,rnd=n=>Math.floor(Math.random()*n),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
/* three saves on one phone. Each has its own stars, maps won, things bought, colours and game under way; the first keeps the plain names, from when there was only one. Everything else is shared by all three */
const SAVES=3,OWN=[KEY,'bermuda-stars','bermuda-won','bermuda-bought','bermuda-outfit','bermuda-paints','bermuda-begun'];let slot=1;const nameOf=k=>slot>1&&OWN.includes(k)?k+'-save-'+slot:k;
const read=k=>{try{return JSON.parse(localStorage.getItem(nameOf(k)))}catch(e){return null}},write=(k,v)=>{try{if(v===null)localStorage.removeItem(nameOf(k));else localStorage.setItem(nameOf(k),JSON.stringify(v))}catch(e){}};
{const n=read('bermuda-slot');if(Number.isInteger(n)&&n>0&&n<=SAVES)slot=n}
/* the colours a ship can be: a name, the paint, and its price in stars if it has to be bought. New ones go on the end, because saved games and js/referee.js know them by number */
const PAINTS=[['Red','#d81e0c'],['Yellow','#ffb700'],['White','#ffffff'],['Black','#1a202b'],['Green','#138a2c'],['Purple','#7527c4'],['Orange','#fb6204'],['Pink','#fb4f97'],['Navy','#1c3f94',1],['Turquoise','#19c2b4',1],['Lime','#a4d911',1],['Maroon','#7b1230',1],['Silver','#a7b4bf',1],['Lilac','#b79af2',1]],/* the flag and sticker worn by the ship of each colour: see shipyard.js */WEAR={};
const NAMES=[],TINT=[],HUE=[],hues=h=>Array.isArray(h)&&h.length===4&&h.every(k=>Number.isInteger(k)&&k>=0&&k<PAINTS.length)&&new Set(h).size===4,dye=h=>{(hues(h)?h:[0,1,2,3]).forEach((k,p)=>{HUE[p]=k;NAMES[p]=PAINTS[k][0];TINT[p]=PAINTS[k][1]})};
let portrait=null,diePic=null;dye(read('bermuda-paints'));
const ORDER=['you','cpu','off'],LABEL={you:'You',cpu:'Bot',off:'Off',pal:'Friend',open:'Open',away:'Away'};

/* ---------- playing with friends: an invite is the page's own address with an eight-letter code after a # ---------- */
const LETTERS='ABCDEFGHJKMNPQRSTUVWXYZ23456789',INVITE=(/^#([A-HJ-KM-NP-Z2-9]{8})$/.exec(location.hash)||[])[1]||'',MET=typeof RTCPeerConnection==='function'&&!!(window.crypto&&crypto.subtle)&&!window.claude;
/* the secret that proves a seat is yours stays on this phone */
const keys=()=>read('bermuda-seats')||{},keep=(code,key)=>{const k=keys();delete k[code];if(key)k[code]=key;write('bermuda-seats',Object.fromEntries(Object.entries(k).slice(-6)))};
/* while a friends' game is on, net holds the line to the referee; at any other time it is null */
let net=null;
/* ---------- the map: three ports that supply goods, two markets that buy them, and the lanes between ---------- */
const CATCH=2.050,GOAL=CHART.goal,ROOM=2,SPURT=2,KNOT=1,DRAG=2,FEE=CHART.fee||10,LOWBID=k=>Math.ceil(PRICE[k]/2)/* what pirates pay: half the market price, in whole dollars */,/* how many goes a storm keeps a ship: just the one where each player starts with a single ship; and how many rounds it keeps the police */LOST=CHART.fleet.length>1?5:1,AWOL=5,RANSOM=5,SUNK=3,PRICE={oil:10,banana:2,coffee:3,sugar:20},WORD={banana:'bananas',coffee:'coffee',oil:'oil',sugar:'sugar'},/* a night chart: the police, how far they sail a round and what they fine; what a new ship costs, and how many a player may have */NIGHT=!!CHART.night,POLICE=CHART.police||0,BEAT=CHART.beat||0,TICKET=5,BOAT=CHART.boat||0,MOST=3,/* how many great whites; how far ahead one can smell a ship; and how many steps a hunted ship has to put behind it to be left alone */SHARK=CHART.shark||0,SCENT=7,FLEE=4;
/* how many turns each player has before the game is over */const TURNS=CHART.turns||50,LESSON=!!CHART.lesson;
/* how a computer player thinks at each level: easy, normal, deadly. slip: how often it moves without looking; noise: how roughly it judges; hunt: how hard it goes for the people at the table, with its ship and with the storm, while it leaves the other bots alone; extra: how many steps further than it rolled its ships sail; full: whether they fill up at one call */
const LEVELS=[{slip:.4,noise:5,hunt:0,extra:0,full:0},{slip:0,noise:.9,hunt:0,extra:0,full:0},{slip:0,noise:.1,hunt:1,extra:1,full:1}],GRADE=['Easy','Normal','Deadly'],keen=b=>LEVELS[G.seats[b.p]==='cpu'?G.level:1];
/* how hard a bot with the price of a better ship leans towards a yard, for each step nearer */
const LEAN=1;
const PAY={oil:PRICE.oil/2.500,banana:PRICE.banana/2.500,coffee:PRICE.coffee/2.500,sugar:PRICE.sugar/2.500};/* PAY is what a bot reckons a cargo is worth */
const worth=b=>b.hold.reduce((t,k)=>t+PAY[k],0),finest=b=>[...b.hold].sort((x,y)=>PAY[y]-PAY[x])[0],drop=(b,k)=>b.hold.splice(b.hold.indexOf(k),1),cap=b=>b.tank?ROOM*2:b.war?ROOM+1:ROOM,/* how many it loads at one call, and how many it can seize from another ship */take=b=>b.tank||b.war?cap(b):!plain(b)||CHART.fill||keen(b).full?ROOM:1,seize=b=>b.tank||b.war?cap(b):CHART.fill?ROOM:1,/* a speedster sails further than it rolled, the last two ships in the yard's tree a step further, a heavy tanker less far, but always a step */legs=(b,n)=>Math.max(1,n+keen(b).extra+(b.fast?SPURT:tough(b)?KNOT:0)-(b.tank?DRAG:0)),kit=b=>b.tank?'t':b.fast?'f':b.sub?'s':b.war?'w':'',plain=b=>!kit(b),KIT={t:'Tanker',f:'Speedster',s:'Submarine',w:'Battleship','':'Ship'},/* pirates, sharks and a battleship's guns do nothing to these */tough=b=>!!(b.sub||b.war),haul=(b,n)=>[...b.hold].sort((x,y)=>PAY[y]-PAY[x]).slice(0,Math.max(0,n)),listed=b=>b.hold.map(k=>WORD[k]).join(' and ')||'nothing';
/* the shipyard's tree, in the order its ships are unlocked: what kit() calls each, the stars that open it, its answer on the yard's card, what it is called in a ship, and what it does. Stars are only counted, not spent. The bots know as many as the map says; with friends the people know them all, so that nobody starts ahead */
const TIER=CHART.tier||0,TREE=[{k:'t',stars:2,a:0,is:'tank',brief:'holds 4, 2 fewer steps',say:'Holds four and fills up at one port. Sails 2 fewer steps.'},{k:'f',stars:5,a:1,is:'fast',brief:'2 more steps',say:'Sails 2 more steps and loads two at a time.'},{k:'s',stars:9,a:4,is:'sub',brief:'dives under danger',say:'Dives under storms, pirates, police and sharks. Sails 1 more step.'},{k:'w',stars:14,a:5,is:'war',brief:'fires on ships it passes',say:'Fires on a ship it passes. Safe from robbers and sharks. Holds 3, sails 1 more step.'}],
  known=p=>G.seats[p]==='cpu'?TIER:net?TREE.length:TREE.filter(t=>starSum()>=t.stars).length,
  /* what the yard can still do to a ship: anything known to a plain one, and at some yards the other of the first two jobs as well */jobs=b=>TREE.slice(0,known(b.p)).filter(t=>plain(b)||CHART.both&&t.a<2&&(b.tank||b.fast)&&!b[t.is]).map(t=>t.a),fits=b=>jobs(b).length>0,
  /* which of them a bot picks */craft=b=>{const l=jobs(b);if(l.length<2)return l[0];const r=Math.random();return r<.300?l[0]:l[1+Math.floor((r-.300)/.700*(l.length-1))]};
/* the chart now on the table, from maps.js: its ports, crossroads, headings and lanes */
const PORTS=CHART.ports.map(([x,z,ox,oz,kind,stock=0,n=3])=>({x,z,ox,oz,kind,stock,n,pays:kind==='market'?1:0,turn:-Math.atan2(oz,ox)})),CROSS=Object.fromEntries(Object.entries(CHART.cross).map(([k,v])=>[k,[...v]])),HEAD=CHART.head,LANES=CHART.lanes,FORK=CHART.fork,CREWS=CHART.pirates||0,STORMS=CHART.storms;
/* the pirates' own waters, a volcano, and oil on the sea, on the charts that have them */
const BAY=CHART.bay&&{...CHART.bay},HILL=CHART.volcano&&{...CHART.volcano},SLICK=CHART.slick&&{...CHART.slick};
const DOCKS=PORTS.map((_,i)=>i),SLOTS=n=>[...Array(n).keys()].sort((a,b)=>Math.abs(a-(n-1)/2)-Math.abs(b-(n-1)/2)||b-a);

let G,phase='cover',token=0,speed=1,sound=true,OPTS=[],aimers=null,aiming=0;
/* what the bots are set to, kept from one game to the next */
let grade=1;{const k=read('bermuda-level');if([0,1,2].includes(k))grade=k}
const fresh=()=>({level:LESSON?0:grade,round:1,sold:[[],[],[],[]],lost:[0,0,0,0],swept:[0,0,0,0],boom:[null,null,null,null],anchor:[0,0,0,0],seats:['you','cpu','cpu','off'],boats:[],cash:[0,0,0,0],turn:0,first:0,tri:[0,6.300],wet:0,more:[],hold:[0,0,0],die:null,stock:PORTS.map(P=>P.stock),last:null,dice:null,over:null,pirate:Array(CREWS).fill(0),aim:[],cops:[],sharks:Array.from({length:SHARK},()=>({at:-1,prey:-1})),map:CHART.id});
/* the game under way, kept as it stood when the last go began, for Continue on the map screen */
let kept=null;const save=()=>{if(net)return;kept=JSON.stringify(G);try{localStorage.setItem(nameOf(KEY),kept)}catch(e){}},going=()=>{try{const s=JSON.parse(kept);return s&&s.seats&&s.boats&&s.cash&&s.boats.length&&s.over==null?s:null}catch(e){return null}};
const seated=()=>[0,1,2,3].filter(p=>G.seats[p]!=='off'),mine=()=>G.seats[G.turn]==='you',fleet=p=>G.boats.filter(b=>b.p===p),afloat=p=>fleet(p).filter(b=>!b.gone);
