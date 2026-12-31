/* ---------- the tutorial: a panel at the foot of the screen that says what to do next ---------- */
let coached='';
/* what to say now, on the tutorial map and on the learner's own go */
const advice=()=>{if(!LESSON||net||!$('#cover').hidden||!$('#card').hidden||phase==='over'||phase==='cover'||!G.boats.length||!mine())return'';const b=fleet(G.turn)[0],sold=G.sold[G.turn].length;
  if(phase==='aim')return'You are on a swirl, so you steer the storm. Tap an arrow to send it at your rival.';
  if(phase==='roll')return b.gone?'The storm has your ship. It comes back next turn.':G.round===1?`Sell cargo to make money. First to $${GOAL} wins. Tap the dice.`:!sold?'Tap the dice again. Keep out of the storm, it swallows ships.':b.hold.length?'Loaded. Sail back to the $ market. Tap the dice.':sold<3?'Sold! Now sail round to the coffee port to load more. Tap the dice.':'Land right on a rival to rob it and send it home. Tap the dice.';
  if(phase==='pick')return!picked?'Now tap your ship to pick it up.':G.round===1?'Tap the see-through ship to sail there.':b.hold.length?'Tap where to go. The $ market buys your coffee.':'Tap where to go. A ? step deals you a card.';return''};
/* looked at every frame, and written only when it changes */
function coach(){const t=advice();if(t===coached)return;coached=t;const d=$('#coach');d.hidden=!t;if(!t)return;d.textContent=t;aside(d);dress(d)}
/* the panel moves over, to the other side of a wide screen or up under the score cards of a tall one, if it would lie on what has to be tapped: the dice, or the storm's arrows */
function aside(d){d.classList.remove('over');const [x,z,far]=phase==='aim'?[...eyeAt(aiming),3.600]:phase==='roll'?[dice[0].position.x,dice[0].position.z,1.300]:[];if(!far)return;const p=seen(V(x,0,z)),q=seen(V(x+Math.cos(yaw)*far,0,z-Math.sin(yaw)*far)),m=Math.hypot(q.x-p.x,q.y-p.y),r=d.getBoundingClientRect();d.classList.toggle('over',p.x+m>r.left&&p.x-m<r.right&&p.y+m>r.top&&p.y-m<r.bottom)}
