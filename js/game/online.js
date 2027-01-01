/* ---------- playing with friends ---------- */
/* Every die, price, storm and coin comes from the referee as a list of things that happened. This phone acts them out in order,
   and at the start of each go it takes the referee's position as the truth, whatever it had itself */
/* the files of one release carry one stamp, so a phone never mixes old ones with new */
const STAMP='?v=f920d48577';const bring=src=>new Promise((yes,no)=>{const e=document.createElement('script');e.src=src;e.onload=yes;e.onerror=no;document.head.append(e)});
const away=code=>{history.replaceState(null,'',location.pathname+location.search+(code?'#'+code:''));location.reload()},flag=(v)=>{try{const was=sessionStorage.getItem('bermuda-in');if(v)sessionStorage.setItem('bermuda-in',v);else sessionStorage.removeItem('bermuda-in');return was}catch(e){return null}};
/* start a game: this phone makes the code and the key to its own seat, and will be the one that keeps the game */
function open8(){const b=new Uint8Array(1);let code='';while(code.length<8){crypto.getRandomValues(b);if(b[0]<248)code+=LETTERS[b[0]%31]}const k=[...crypto.getRandomValues(new Uint8Array(24))].map(v=>v.toString(16).padStart(2,'0')).join('');keep(code,k);write('bermuda-hosting-2',{code,token:k.slice(0,20),r:null});away(code)}
$('#knock').addEventListener('submit',e=>{e.preventDefault();const c=$('#code').value.toUpperCase().replace(/[^A-Z0-9]/g,'');if(c==='STARS999')return tryOut();if(!/^[A-HJ-KM-NP-Z2-9]{8}$/.test(c)){$('#said').textContent='A code is eight letters or numbers.';return}flag(c);away(c)});
addEventListener('hashchange',()=>{if(/^#[A-Z0-9]{8}$/.test(location.hash)&&location.hash!=='#'+INVITE)location.reload()});
function friends(){const kept=read('bermuda-hosting-2'),mine=!!kept&&kept.code===INVITE&&!!keys()[INVITE];let room=null,door=null,found=true,ws=null,tries=0,timer=0,heard=0,trouble=0,state='invited',note='';
  const line={phase:'door',level:grade,you:-1,host:-1,who:[],here:[],queue:[],want:null,count:0,sent:'',
    boss:()=>line.you===line.host,/* whether another person has this colour */taken:c=>HUE.some((k,p)=>k===c&&p!==line.you&&line.who[p]==='human'),
    /* tell the others how this phone's ship is dressed, once the tapping stops: a phone that sends too much is cut off. wish is a colour picked in the shipyard and not yet answered */
    wish:null,dress(){clearTimeout(line.dresser);line.dresser=setTimeout(()=>{if(state!=='in'||line.phase!=='lobby')return;const n=outfit(),c=line.wish;if(line.wear[line.you]!==n)line.tell({t:'wear',n});if(c!==null){if(HUE[line.you]===c||line.taken(c)){line.wish=null;line.fitting(true)}else{line.tell({t:'paint',p:line.you,c});line.asked=true}}},220)},
    /* bring an open shipyard up to date, if anything it shows has changed */
    fitting(sure){const now=JSON.stringify([HUE,line.who]);if(yard&&(sure||now!==line.seen)){const d=document.activeElement?.dataset||{},k=['ware','shelf'].find(k=>d[k]!==undefined);if(k)yard.focus=`[data-${k}="${d[k]}"]`;yard.dirty=true;drawYard()}line.seen=now},
    /* the shipyard and the paints are only for the waiting room */
    shut(){for(const q of ['#charts','#paints'])if($(q).open)$(q).close();line.wish=null},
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
    plain:g=>JSON.stringify([g.cash,g.stock,g.pirate,g.aim,g.cops,g.sharks,g.wet,g.last,g.round,g.boom,g.anchor,g.lost,[g.tri,...g.more].map(q=>q.map(v=>Math.round(v*100))),g.boats.map(b=>[b.gone||0,b.gone?0:b.at,b.port??-1,b.port==null?0:b.slot,b.hold.join(),kit(b),!!b.deep])]),
    load(m){halt();speed=1;line.queue=trouble>2?[]:m.tape;line.adopt(m.snap);$('#friends').close();line.shut();line.phase=m.phase;if(m.phase==='over'){G.over=m.snap.over}enter();if(trouble>2&&m.phase!=='over'){phase='busy';halt();go(()=>line.turn())}},
    show(){G.seats=line.phase==='lobby'?line.who.map((w,p)=>w==='human'?p===line.you?'you':line.here[p]?'pal':'away':w==='bot'?'cpu':w):line.seats();if(!$('#cover').hidden)drawCover();else{chips();if(phase==='over'&&G.over!==null&&!$('#win').hidden&&!!$('#retry')!==line.boss())finale(G.over)}},
    hear(m){
      if(m.t==='seat'&&/^[0-9a-f]{48}$/.test(m.key))keep(INVITE,m.key);
      else if(m.t==='state'){if(m.v!==26){let once;try{once=sessionStorage.getItem('bermuda-new');sessionStorage.setItem('bermuda-new','1')}catch(e){once=1}if(!once)return location.reload();return line.lose('Please reload the page')}
        const mapped=k=>{if(!MAPS.some(M=>M.id===k)||k===CHART.id)return false;let once;try{once=sessionStorage.getItem('bermuda-laid')===k;sessionStorage.setItem('bermuda-laid',k);localStorage.setItem('bermuda-map',k)}catch(e){once=true}if(once)return false;location.reload();return true};if(mapped(m.map))return;try{sessionStorage.removeItem('bermuda-laid')}catch(e){}
        state='in';tries=0;Object.assign(line,{you:m.you,host:m.host,who:m.who,level:m.level,here:m.on,count:m.i+m.tape.length});dye(m.paint);line.wear=m.wear;flags();
        if(m.phase==='lobby'){line.phase='lobby';if($('#cover').hidden){halt();G=fresh();showcase()}/* ask for the colour this phone's ship had last time, if it still has the one it was given */if(line.asked)line.wish=null;line.asked=false;{const mine=crewLook().paints[0];if(!line.coated&&m.paint[m.you]===m.you&&mine!==m.you&&!line.taken(mine))line.wish=mine;line.coated=true}if(line.wish!==null||m.wear[m.you]!==outfit())line.dress();line.show();if(line.eager){line.eager=false;return yardRoom()}return line.fitting()}line.load(m)}
      else if(m.t==='play'){if(m.i!==line.count)return line.tell({t:'sync'});line.count+=m.items.length;line.queue.push(...m.items);line.pump()}
      else if(m.t==='here'){Object.assign(line,{here:m.on,host:m.host,who:m.who});line.show()}
      else if(m.t==='stood'&&m.p===line.you){$('#card').hidden=true;note=''}},
    lose(why){line.shut();state='lost';note=why;$('#mates').hidden=true;clearTimeout(timer);if(ws)ws.onclose=null,ws.close();ws=null;halt();G=fresh();line.phase='door';if($('#cover').hidden)showcase();else drawCover()},
    async connect(join){clearTimeout(timer);const key=keys()[INVITE];if(!key&&join!==true){state='invited';return drawCover()}if(state!=='in')state='finding';drawCover();
      try{if(!window.Referee){await bring('js/referee.js'+STAMP);await bring('js/lib/peerjs.min.js')}}catch(e){timer=setTimeout(()=>line.connect(join),3000);return}
      const {Room,Door}=window.Referee;let w;
      if(mine){/* this phone keeps the game: one copy of the page at a time */
        if(!room){if(navigator.locks&&!await new Promise(yes=>navigator.locks.request('bermuda-'+INVITE,{ifAvailable:true},l=>{yes(!!l);return l?new Promise(()=>{}):null})))return line.lose('Open on another screen');
          room=new Room(kept.r||{...await Room.fresh(key),level:grade},v=>write('bermuda-hosting-2',v?{...kept,r:v}:null));door={open:false};Door.host(INVITE,kept.token,room,ok=>{door.open=ok;if(!$('#cover').hidden)drawCover()}).then(d=>Object.assign(door,d))}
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
      /* back to the waiting room with everyone, and on into the shipyard */else if(id==='regroup'){if(phase==='over'&&line.boss()){line.eager=true;line.tell({t:'regroup'})}}
      else if(id==='share'){const url=location.href;try{if(navigator.share)await navigator.share({title:'Bermuda',text:'Play Bermuda with me. Code '+INVITE,url});else{await navigator.clipboard.writeText(url);line.sent='Copied'}}catch(e){}drawCover()}
      else{if(state==='in')line.tell({t:'leave'});if(ws){ws.onclose=null}keep(INVITE);if(mine)write('bermuda-hosting-2',null);setTimeout(()=>away(''),500)}}};
  /* a quiet line is checked now and then, and at once when the phone wakes */
  setInterval(()=>{if(!ws||ws.readyState!==1)return;if(!mine&&Date.now()-heard>16000)return ws.close();ws.send('ping')},5000);
  let lamp=null;const lit=async()=>{try{if(!document.hidden&&(!lamp||lamp.released))lamp=await navigator.wakeLock?.request('screen')}catch(e){}};
  const wake=()=>{if(document.hidden||state==='lost'||state==='invited')return;/* keep the screen on while a friends' game is up */lit();door?.wake?.();if(mine)return;if(!ws){tries=0;line.connect()}else if(ws.readyState===1){const was=heard;ws.send('ping');const w=ws;setTimeout(()=>{if(w===ws&&heard===was&&w.readyState===1){w.onclose({code:0});w.close()}},3500)}};
  document.addEventListener('visibilitychange',wake);addEventListener('online',wake);addEventListener('pointerup',()=>{if(!lamp||lamp.released)lit()});return line}
/* the button appears only where phones can be linked */
if(!INVITE&&MET&&/^https?:$/.test(location.protocol)){$('#mates').hidden=false}
