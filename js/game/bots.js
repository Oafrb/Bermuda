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
  if(meets(o))v-=PAY[finest(b)]*1.100;if(BOAT&&b.port!==YARD1&&o.port!==YARD1&&errand(b))v+=.5*(reach(b.at)[PORTS[YARD1].at]-reach(end)[PORTS[YARD1].at]);if(b.port==null&&hot.includes(b.at))v+=5+w*2;if(SHARK){if(b.port==null&&doomed(b,b.at))v+=doomed(b,end)&&!P?0:3+w*1.5;if(!P&&!hunted(b)&&G.sharks.some(s=>s.at>=0&&FAR[s.at][end]<=SCENT))v-=.4}if(hailed(o))v-=8+w*3;else if(!P&&hot.includes(end))v-=5+w*2;if(!P&&nabbed(o))v-=w?w*1.100:5;if(b.port==null&&G.aim.includes(b.at))v+=3+w;if(scorched(o))v-=3+w;if(P&&P.pays&&G.cash[b.p]+b.hold.reduce((t,k)=>t+PRICE[k],0)>=GOAL)v+=50;return[v,o]}).sort((a,b)=>b[0]-a[0])[0][1]}
/* a computer player weighs up what each way is likely to hit, and points like anyone else */
function target4cpu(i=0){let best=-9,way=0;cones(i).forEach((all,k)=>{if(!all.length)return;const s=all.reduce((t,[x,z])=>t+G.boats.reduce((t,b)=>t+(lit(b,x,z)?(b.p===G.turn?-3:1)*(1.500+worth(b)):0),0),0)/all.length+Math.random()*.150;if(s>best){best=s;way=k}});return hurl(i,way)}
