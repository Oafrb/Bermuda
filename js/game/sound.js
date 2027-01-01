/* ---------- sound: every noise is made here from simple waves; only the music is a recording ---------- */
const LOUD=2.300;let ac=null,out,room,hiss,sea,awake=false;try{sound=localStorage.getItem('bermuda-sound')!=='0'}catch(e){}
function rig(c){ac=c;c.onstatechange=()=>{if(c===ac&&c.state!=='running'&&!busy&&!document.hidden)listen()};out=c.createGain();out.gain.value=sound?LOUD:0;const press=c.createDynamicsCompressor();press.threshold.value=-14;press.ratio.value=5;out.connect(press).connect(c.destination);
  hiss=c.createBuffer(1,c.sampleRate*2,c.sampleRate);const h=hiss.getChannelData(0);for(let i=0;i<h.length;i++)h[i]=Math.random()*2-1;
  const tail=c.createBuffer(2,c.sampleRate*.9,c.sampleRate);for(const k of [0,1]){const d=tail.getChannelData(k);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(1-i/d.length)**3.200}
  room=c.createConvolver();room.buffer=tail;const wet=c.createGain();wet.gain.value=.300;room.connect(wet).connect(out)}
/* one note: frequency f gliding to g, starting at t, lasting l */
function note(f,t,l,{g=f,v=.12,type='sine',a=.004,cut=0,wob=0,rate=6,echo=1,to=null}={}){const o=ac.createOscillator(),e=ac.createGain();t+=ac.currentTime+.010;o.type=type;o.frequency.setValueAtTime(f,t);if(g!==f)o.frequency.exponentialRampToValueAtTime(g,t+l);
  if(wob){const w=ac.createOscillator(),d=ac.createGain();w.frequency.value=rate;d.gain.value=f*wob;w.connect(d).connect(o.frequency);w.start(t);w.stop(t+l+.05)}
  e.gain.setValueAtTime(.0001,t);e.gain.exponentialRampToValueAtTime(v,t+a);e.gain.exponentialRampToValueAtTime(.0001,t+l);let n=o;if(cut){const q=ac.createBiquadFilter();q.type='lowpass';q.frequency.value=cut;n=o.connect(q)}n.connect(e);e.connect(to||out);if(echo)e.connect(room);o.start(t);o.stop(t+l+.05)}
/* a gust: noise whose pitch and strength climb to one peak, k of the way through, and fall away again */
function howl(t,l,k,[f0,f1,f2],{q=1,v=.2,type='bandpass',to=null}={}){const b=ac.createBufferSource(),w=ac.createBiquadFilter(),e=ac.createGain(),n=33,F=new Float32Array(n),A=new Float32Array(n);t+=ac.currentTime+.010;for(let i=0;i<n;i++){const x=i/(n-1),u=x<k?x/k:1-(x-k)/(1-k),c=u*u*(3-2*u);F[i]=x<k?f0*(f1/f0)**c:f2*(f1/f2)**c;A[i]=v*c*(x<k?c:1)}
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
  dread(l=1.3){howl(0,l,.940,[150,1150,700],{q:2.200,v:.200});howl(0,l,.960,[70,260,120],{type:'lowpass',q:.700,v:.420});for(const [f,v] of [[55,.150],[58.300,.110],[110,.050]])note(f,0,l*1.020,{g:f*1.500,type:'sawtooth',cut:420,v,a:l*.900,wob:.010,rate:3.100})},
  /* and lets go: one great swoosh that tears past, with a crack as it leaves and a howl inside it */
  cloud(l=1.2){const m=l*1.250;puff(0,.500,{type:'lowpass',f:700,g:55,q:.500,v:.360,a:.008});note(74,0,.550,{g:30,type:'triangle',v:.360,a:.006});
    howl(0,m,.420,[90,620,60],{type:'lowpass',q:.600,v:.520});howl(0,m,.440,[240,1750,170],{q:.900,v:.340});howl(.020,m*.920,.460,[1300,5200,700],{q:.700,v:.200});howl(0,m,.400,[190,760,120],{q:7,v:.300});howl(.060,m*.900,.450,[290,1130,170],{q:9,v:.180})},
  /* a small dry snap of lightning, and the storm letting go of its breath */
  crackle(k=1){for(let i=0;i<4;i++)puff(i*.022+Math.random()*.030,.030+Math.random()*.030,{f:2300+Math.random()*3200,q:.900,v:(.045+Math.random()*.050)*k});puff(.030,.380,{type:'lowpass',f:520,g:90,q:.400,v:.110*k,a:.020})},
/* it lands: a heavy slap on the water, then spray */
  crash(){puff(0,.700,{type:'lowpass',f:520,g:48,q:.600,v:.420,a:.006});note(66,0,.750,{g:29,type:'triangle',v:.300,a:.006});puff(.030,1.300,{f:2300,g:420,q:.600,v:.200,a:.050});puff(.140,1.900,{type:'highpass',f:2600,g:3600,q:.400,v:.050,a:.200})},
  miss(){puff(0,.800,{f:520,g:150,q:2.500,v:.120,a:.120});note(98,0,.700,{g:73,v:.110,type:'triangle',a:.080})},
/* the whirlpool: a roar of water that climbs and tightens as the ship goes round, timbers groaning in it */
  caught(l=3){howl(0,l,.900,[110,900,90],{type:'lowpass',q:1.200,v:.420});howl(0,l,.880,[260,1900,300],{q:2.600,v:.150});note(48,0,l,{g:96,type:'sawtooth',cut:300,v:.170,a:l*.800,wob:.030,rate:4});for(let i=0;i<7;i++){const t=.150+l*.800*Math.sqrt(i/7);howl(t,.420,.400,[380,1500+i*120,300],{q:1.200,v:.060+.014*i})}for(const t of [.350,1.050,1.700])note(150+Math.random()*50,t,.380,{g:92,type:'sawtooth',cut:700,v:.075,a:.080,wob:.050,rate:17})},
  /* and the hull going under: one deep swallow, and bubbles */
  gulp(){note(190,0,.420,{g:36,type:'triangle',v:.400,a:.010});puff(0,.500,{type:'lowpass',f:800,g:70,q:.900,v:.340,a:.010});for(let i=0;i<7;i++){const f=240+Math.random()*320;note(f,.220+i*.070+Math.random()*.040,.080,{g:f*1.900,v:.075})}},
  raid(){for(const [t,f,v] of [[0,98,.300],[.170,98,.200],[.340,87,.340],[.700,98,.300],[.870,98,.200],[1.040,73,.360]])note(f,t,.300,{g:f*.700,v,type:'triangle'});[[0,220,.300],[.340,208,.300],[.700,220,.250],[1.040,165,.650]].forEach(([t,f,l])=>{note(f,t,l,{type:'sawtooth',v:.085,a:.030,cut:1100});note(f*1.189,t,l,{type:'sawtooth',v:.055,a:.030,cut:1100})})},
  /* the police: a blip of the siren, two quick whoops, each swept up and let fall */
  siren(){const o=ac.createOscillator(),k=ac.createBiquadFilter(),e=ac.createGain(),t=ac.currentTime+.010,f=o.frequency,g=e.gain;o.type='sawtooth';k.type='bandpass';k.frequency.value=1250;k.Q.value=.800;g.setValueAtTime(.0001,t);
    for(const [s,l] of [[0,.240],[.260,.280]]){const u=t+s;f.setValueAtTime(620,u);f.exponentialRampToValueAtTime(1500,u+l*.550);f.exponentialRampToValueAtTime(760,u+l);g.setValueAtTime(.0001,u);g.exponentialRampToValueAtTime(.170,u+.018);g.setValueAtTime(.170,u+l*.700);g.exponentialRampToValueAtTime(.0001,u+l)}
    o.connect(k).connect(e);e.connect(out);e.connect(room);o.start(t);o.stop(t+.600)},
  /* the shark: something large stirring far down, and the water closing over it */
  shark(){howl(0,1.700,.850,[45,190,60],{type:'lowpass',q:1.400,v:.480});note(41,0,1.700,{g:87,type:'sawtooth',cut:260,v:.200,a:1.200,wob:.020,rate:5});howl(.250,1.300,.700,[500,1500,420],{q:1.200,v:.090})},
  /* a shark has picked its ship: a heart, beating faster */
  heart(){let t=0;for(const l of [.620,.520,.420,.340]){note(62,t,.180,{g:38,type:'triangle',v:.420,a:.006});note(54,t+.150,.200,{g:33,type:'triangle',v:.300,a:.006});t+=l}},
  /* a fin cutting the surface */
  fin(){howl(0,.900,.350,[500,1700,380],{q:1.300,v:.110});note(70,0,.700,{g:48,type:'triangle',v:.140,a:.120})},
  /* it breaks the surface, and the jaws shut on the hull */
  bite(){puff(0,.900,{type:'lowpass',f:900,g:70,q:.500,v:.480,a:.008});puff(.020,.900,{f:2600,g:500,q:.600,v:.240,a:.030});for(let i=0;i<5;i++){puff(.340+i*.045,.050,{f:1500+Math.random()*1500,q:1.500,v:.300});wood(120+Math.random()*90,.340+i*.050,.200)}note(98,.330,.380,{g:41,type:'triangle',v:.340})},
  cannon(hit){if(hit){puff(0,.300,{type:'lowpass',f:900,g:120,q:.600,v:.300});wood(150,0,.200)}else{puff(0,.380,{type:'lowpass',f:520,g:60,q:.500,v:.480});note(82,0,.260,{g:38,v:.340,type:'triangle'})}},
  /* the pirates' plank: run out over the rail; down on the deck; dragged back */
  plank(k=0){if(k===1){wood(131,0,.400);wood(208,.020,.220);puff(0,.080,{f:1100,g:320,q:.7,v:.420});wood(147,.170,.140)}
    else{puff(0,.260,{f:k?1300:700,g:k?600:1300,q:1.400,v:.170,a:.040});note(k?230:170,0,.260,{g:k?160:240,v:.060,type:'sawtooth',cut:900,wob:.050,rate:24,a:.030,echo:0})}},
  sink(){[0,.180,.330,.520,.690,.900].forEach((t,i)=>note(260-i*28,t,.130,{g:420-i*36,v:.090}));puff(0,1.200,{type:'lowpass',f:700,g:140,q:.500,v:.200})},
  /* the volcano: a low growl as it takes aim, then the blast, and each rock whistling down */
  rumble(k=1){howl(0,2.200,.620,[70,210,60],{type:'lowpass',q:1.100,v:.620*k});note(43,0,2,{g:57,type:'sawtooth',cut:300,v:.200*k,a:.500,wob:.050,rate:11,echo:0});
    for(let i=0;i<9;i++){const t=i*.190+Math.random()*.090;puff(t,.200,{type:'lowpass',f:330+Math.random()*160,g:80,q:.800,v:(.120+.030*i)*k,a:.012});note(74+Math.random()*16,t,.190,{g:42,type:'triangle',v:(.070+.016*i)*k,echo:0})}for(let i=0;i<7;i++)puff(.700+Math.random()*1.200,.035,{f:700+Math.random()*1300,q:3,v:.110*k})},
  /* a crack, a boom that drops away under it, a second one behind, the roar of the vent, and grit raining down after */
  erupt(){puff(0,.110,{type:'highpass',f:2400,g:700,q:.500,v:.420,a:.002});puff(0,.900,{type:'lowpass',f:1900,g:60,q:.600,v:.620,a:.004});note(128,0,1,{g:27,type:'triangle',v:.460,a:.004});note(196,0,.480,{g:48,type:'sawtooth',cut:620,v:.200});
    puff(.360,1.100,{type:'lowpass',f:900,g:55,q:.600,v:.460,a:.010});note(92,.360,.900,{g:25,type:'triangle',v:.360,a:.008});howl(.080,3,.140,[240,780,90],{type:'lowpass',q:1.200,v:.460});
    for(let i=0;i<15;i++)puff(.250+i*.160+Math.random()*.080,.190,{type:'lowpass',f:380+Math.random()*420,g:90,q:.900,v:.240*(1-i/16),a:.012});for(let i=0;i<20;i++)puff(.450+2.200*Math.random()**1.400,.030,{f:1100+Math.random()*2600,q:3,v:.050+Math.random()*.080})},
  /* lava into the sea: a wet plop, a long hiss with spits in it */
  sizzle(k=1){note(190,0,.110,{g:82,v:.150*k,type:'triangle',echo:0});puff(0,.090,{type:'lowpass',f:800,g:240,q:.700,v:.150*k});puff(.030,1.250,{type:'highpass',f:3200,g:5600,q:.500,v:.085*k,a:.040});puff(.040,.600,{f:2300,g:3900,q:.900,v:.080*k,a:.020});for(let i=0;i<7;i++)puff(.100+Math.random()*.900,.020,{f:3400+Math.random()*3000,q:2,v:.070*k})},
  /* a bubble bursting in the crater */
  blub(){const f=70+Math.random()*50;note(f,0,.130,{g:f*2.300,v:.100,type:'triangle',a:.030,echo:0});puff(.110,.090,{type:'lowpass',f:700,g:200,q:.900,v:.070})},
  hurl(){const f=700+Math.random()*300;howl(0,.900,.150,[f,f*1.300,170],{q:5,v:.150})},
  robbed(){[[330,0],[294,.140],[233,.280],[165,.420]].forEach(([f,t])=>note(f,t,.200,{type:'sawtooth',v:.110,a:.010,cut:1300}));puff(.050,.350,{f:1800,g:300,q:1,v:.160})},
  back(){note(260,0,.090,{g:780,v:.180});[784,988,1175].forEach((f,i)=>ding(f,.080+i*.070,.050,.4))},
  monsoon(){puff(0,1.500,{type:'lowpass',f:500,g:80,q:.300,v:.700,a:.060});puff(.250,2.200,{f:300,g:110,q:.600,v:.420,a:.200});[[147,0],[175,.180],[139,.420]].forEach(([f,t])=>{note(f,t,1.300,{type:'sawtooth',v:.090,a:.080,cut:900,wob:.010});note(f*2,t,1.100,{type:'triangle',v:.080,a:.080})})},
  card(){puff(0,.070,{f:3200,g:1700,q:1,v:.300,a:.010});wood(659,.070,.160);wood(988,.150,.140)},
  /* what a chance card brings, said very quietly in two notes: up for good luck, down for bad */
  glad(){note(784,0,.140,{v:.085});note(1047,.100,.300,{v:.085})},
  glum(){note(440,0,.170,{v:.100,type:'triangle'});note(349,.140,.360,{g:330,v:.100,type:'triangle'})},
  fee(){[1976,1480,1175].forEach((f,i)=>ding(f,i*.130,.075,.35));wood(196,.400,.180)},
  spat(){puff(0,.300,{f:240,g:1500,q:1.400,v:.420,a:.120});note(196,.120,.420,{g:784,v:.170,wob:.030,rate:9});puff(.300,.420,{f:2400,g:700,q:.8,v:.260});[784,988,1175].forEach((f,i)=>ding(f,.480+i*.070,.050,.4))},
  hammer(){for(const t of [0,.150,.300,.450]){ding(1420,t,.110,.22);note(2230,t,.060,{v:.090,type:'triangle'});puff(t,.030,{f:3200,q:1.500,v:.260})}},
  launch(){puff(0,.500,{f:1700,g:420,q:.7,v:.320,a:.030});for(const m of [1,1.500,2.010])note(147*m,.120,.900,{type:'sawtooth',v:.150/m,a:.050,cut:1200,wob:.005});[784,988,1319].forEach((f,i)=>ding(f,.350+i*.090,.060,.5))},
  /* a chain running out, and the anchor biting */
  anchor(){for(let i=0;i<9;i++){const t=i*.052;note(1500+240*(i%3),t,.060,{v:.060,type:'triangle'});puff(t,.030,{f:2600,q:2,v:.150})}ding(330,.520,.150,.8);puff(.520,.260,{type:'lowpass',f:500,g:90,q:.6,v:.420});wood(131,.530,.240)},
  double(){[523,659,784,1047].forEach((f,i)=>wood(f,i*.075,.170));ding(1568,.320,.060)},
  win(){const b=.135;[[523,0,1],[659,1,1],[587,2,1],[784,3,2],[698,5,1],[880,6,2],[784,8,1],[988,9,1],[1175,10,1],[1047,11,4]].forEach(([f,t,l])=>{wood(f,t*b,.130);note(f,t*b,l*b+.120,{type:'triangle',v:.055})});[[131,0],[196,3],[175,6],[196,8],[131,11]].forEach(([f,t])=>note(f,t*b,.300,{type:'triangle',v:.140}));for(const t of [12,13.500])for(const f of [262,330,392])note(f,t*b,t===12?.130:.420,{type:'sawtooth',v:.045,a:.020,cut:1200});for(let i=0;i<7;i++)ding(SCALE[3+i%7]*2,(11.500+i*.600)*b,.026,.4)},
  /* one gold coin against another */
  clink(){const f=2600+Math.random()*1500;ding(f,0,.050,.35);ding(f*1.480,.012,.030,.25)},
  lose(){[[392,0,.200],[349,.230,.200],[311,.460,.200],[262,.690,.650]].forEach(([f,t,l],i)=>{note(f,t,l,{type:'sawtooth',v:.150,a:.025,cut:1500,wob:i===3?.030:0,rate:5.500})})},
  gull(){const n=2+Math.floor(Math.random()*2),f=1250+Math.random()*350;for(let i=0;i<n;i++){note(f,i*.260,.090,{g:f*1.350,v:.016,type:'triangle',a:.020});note(f*1.350,i*.260+.080,.170,{g:f*.820,v:.020,type:'triangle',a:.010,wob:.020,rate:14})}}};
/* while there is no sound to be had, nothing is put by to burst out all at once later; only what a touch has just asked for waits for the sound to start */
function play(name,arg){if(!awake||!sound||speed>4||!ac||ac.state!=='running'&&performance.now()-pressed>1500)return;try{SOUNDS[name](arg)}catch(e){}}
/* browsers allow sound only after a touch, so the first tap starts it; the sea then laps quietly underneath */
function thunder(at){const k=.700+Math.random()*.500;[[0,1.100,1],[.550,1.700,.700],[1.500,2.900,.550]].forEach(([t,l,v])=>{puff(at+t*k,l,{type:'lowpass',f:420,g:70,q:.300,v:BOOM*v,a:.120,to:sea});puff(at+t*k,l*.800,{f:260,g:120,q:.600,v:BOOM*.600*v,a:.200,to:sea})})}
const BOOM=.200;let sheets=null;let nextBoom=0;
function weather(){if(!sound||speed>4||ac.state!=='running')return;const t=ac.currentTime;if(t>nextBoom){if(nextBoom)thunder(.100);nextBoom=t+(nextBoom?20+Math.random()*26:7)}}
function airs(){/* waves near and far, wind that rises and falls, and rain */
  for(const [type,f,q,v,rate,sweep] of [['lowpass',380,1,.050,.110,0],['lowpass',900,1,.018,.170,0],['bandpass',430,2.600,.034,.073,190],['bandpass',760,5,.012,.047,260],['highpass',4800,.500,.0036,.090,0]]){const b=ac.createBufferSource(),k=ac.createBiquadFilter(),g=ac.createGain(),w=ac.createOscillator(),d=ac.createGain();b.buffer=hiss;b.loop=true;b.playbackRate.value=.900+Math.random()*.200;k.type=type;k.Q.value=q;k.frequency.value=f;g.gain.value=v;w.frequency.value=rate;d.gain.value=v*.650;w.connect(d).connect(g.gain);if(sweep){const x=ac.createGain();x.gain.value=sweep;w.connect(x).connect(k.frequency)}b.connect(k).connect(g).connect(sea);b.start(0,Math.random());w.start()}}
/* the monsoon's rain: a wide hiss and a lower drumming, faded in and out */
function downpour(on){if(!ac||!sea)return;if(!sheets){sheets=ac.createGain();sheets.gain.value=0;sheets.connect(sea);for(const [type,f,q,v] of [['highpass',2600,.400,.052],['bandpass',900,.700,.060],['lowpass',260,.700,.050]]){const b=ac.createBufferSource(),k=ac.createBiquadFilter(),g=ac.createGain();b.buffer=hiss;b.loop=true;k.type=type;k.frequency.value=f;k.Q.value=q;g.gain.value=v;b.connect(k).connect(g).connect(sheets);b.start(0,Math.random())}}sheets.gain.setTargetAtTime(on?.580:0,ac.currentTime,on?.900:1.200)}
/* the volcano's breath: a low uneven roar, hardly there while it sleeps, that swells with its temper w. It is made again whenever the sound is */
let throat=null,bubble=0;function roil(w){if(!ac||!sea||!board)return;const t=ac.currentTime;if(!throat||throat.ac!==ac){const all=ac.createGain();all.gain.value=0;all.connect(sea);throat={ac,all,w:-1};bubble=0;for(const [f,q,v,rate] of [[150,1.200,.130,.310],[340,.900,.050,.730],[95,1,.120,1.900]]){const b=ac.createBufferSource(),k=ac.createBiquadFilter(),g=ac.createGain(),o=ac.createOscillator(),d=ac.createGain();b.buffer=hiss;b.loop=true;b.playbackRate.value=.800+Math.random()*.200;k.type='lowpass';k.frequency.value=f;k.Q.value=q;g.gain.value=v;o.frequency.value=rate;d.gain.value=v*.500;o.connect(d).connect(g.gain);b.connect(k).connect(g).connect(all);b.start(0,Math.random());o.start()}}
  if(Math.abs(w-throat.w)>.030){throat.w=w;throat.all.gain.setTargetAtTime(.400+1.700*w,t,.120)}if(t>bubble){if(bubble)play('blub');bubble=t+1.200+Math.random()*3.400}}
/* the music: one recording, kept well under everything else. It has its own volume, apart from the other sounds, so either can be off without the other.
   music.mp3 is sixteen bars with the last notes' ringing laid over the first, and half a second of the same loop again at each end, so the turn falls inside the recording and the silence that mp3 adds is never heard */
const HUM=.200,TURN=.500,ROUND=79.175238;let music=sound,tune=null,tape=null,fetching=null,began=0,held=0;try{const m=localStorage.getItem('bermuda-music');if(m)music=m!=='0'}catch(e){}
function band(){if(!ac||!music||tune)return;
  if(!tape){if(fetching===ac)return;const c=fetching=ac;fetch('audio/music.mp3').then(r=>{if(!r.ok)throw r;return r.arrayBuffer()}).then(b=>new Promise((yes,no)=>c.decodeAudioData(b,yes,no))).then(t=>{tape=t;band()}).catch(()=>{}).then(()=>{if(fetching===c)fetching=null});return}
  const b=ac.createBufferSource();tune=ac.createGain();tune.gain.value=0;b.buffer=tape;b.loop=true;b.loopStart=TURN;b.loopEnd=TURN+Math.round(ROUND*tape.sampleRate)/tape.sampleRate;b.connect(tune).connect(ac.destination);b.start(0,TURN+held);began=ac.currentTime-held;tune.gain.setTargetAtTime(HUM,ac.currentTime,.600)}
function hush(on){music=!on;try{localStorage.setItem('bermuda-music',music?'1':'0')}catch(e){}if(tune)tune.gain.setTargetAtTime(music?HUM:0,ac.currentTime,.080);else band()}
function rouse(){try{if(!ac){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;rig(new C())}if(ac.state!=='running')ac.resume().catch(()=>{});awake=true;
  if(!sea){sea=ac.createGain();sea.gain.value=0;sea.connect(out);airs();afresh()}band()}catch(e){}}
/* phones cut a page's sound when it is left, and sometimes never truly give it back: it stays "interrupted", or says it is running while its clock stands still, or runs and is not heard. So it is checked on every return and after every touch, and if it is dead it is thrown away and a new one is made at the next touch.
   Safari is the one that goes quiet with nothing to show for it, so there a new one is made at the first touch after every return. The music goes on from where it was */
let dead=false,left=false,afresh=()=>{},pressed=-1e4,ear=0,busy=false;const SAFARI=typeof GestureEvent==='function',nap=ms=>new Promise(r=>setTimeout(r,ms)),wakeUp=c=>{try{if(c.state!=='running')c.resume().catch(()=>{})}catch(e){}};
async function listen(){if(!ac||!awake||document.hidden)return;const was=ac,k=++ear,gone=()=>k!==ear||ac!==was||document.hidden,still=async()=>{const t=was.currentTime;await nap(250);return was.state!=='running'||was.currentTime===t};busy=true;wakeUp(was);await nap(350);
  let bad=!gone()&&await still();/* off and on again often brings back a clock that stands still */if(bad&&!gone())dead=true;if(dead&&!gone()&&was.state==='running'){try{was.suspend().catch(()=>{})}catch(e){}await nap(100);if(!gone()){try{was.resume().catch(()=>{})}catch(e){}await nap(350);bad=await still()}}
  if(k!==ear)return;busy=false;if(!gone())dead=bad;else if(!document.hidden)listen()}
function touched(){pressed=performance.now();if((dead||left)&&ac){dead=left=false;const old=ac;if(tune)held=Math.max(0,old.currentTime-began)%ROUND;ac=null;sea=null;sheets=null;tune=null;nextBoom=0;old.onstatechange=null;try{old.close().catch(()=>{})}catch(e){}}rouse();setTimeout(()=>busy||listen(),60)}
for(const k of ['pointerup','touchend','click','keydown'])document.addEventListener(k,touched,true);
const leave=()=>{if(!ac||!awake)return;left=SAFARI;try{ac.suspend().catch(()=>{})}catch(e){}};
document.addEventListener('visibilitychange',()=>{if(document.hidden)leave();else listen()});for(const k of ['pageshow','focus'])addEventListener(k,()=>listen());
/* changing map loads the page again, and with it goes the leave to make a sound. Most browsers give it back at once to a page that had it; an iPhone wants another touch, which boot.js asks for before the game begins */
try{if(sessionStorage.getItem('bermuda-go'))rouse()}catch(e){}
const dumb=()=>!!ac&&(sound||music)&&ac.state!=='running';
const lap=on=>{if(sea)sea.gain.setTargetAtTime(on?1:0,ac.currentTime,.800)};
const dials=()=>{$('#snd').textContent=sound?'Sound on':'Sound off';$('#mus').textContent=music?'Music on':'Music off'};
function mute(on){sound=!on;try{localStorage.setItem('bermuda-sound',sound?'1':'0')}catch(e){}if(out)out.gain.setTargetAtTime(sound?LOUD:0,ac.currentTime,.030)}
