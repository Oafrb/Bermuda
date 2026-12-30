/* ---------- the tutorial: a slip of paper at the foot of the screen that says what to do next ---------- */
let coached='';
/* what to say now, on the tutorial map and on the learner's own go */
const advice=()=>{if(!LESSON||net||!$('#cover').hidden||!$('#card').hidden||phase==='over'||phase==='cover'||!G.boats.length||!mine())return'';const b=fleet(G.turn)[0],sold=G.sold[G.turn].length;
  if(phase==='aim')return'You are on a swirl, so you steer the storm. Tap an arrow to send it at your rival.';
  if(phase==='roll')return b.gone?'The storm has your ship. It comes back next turn.':G.round===1?`Sell cargo to make money. First to $${GOAL} wins. Tap the dice.`:!sold?'Tap the dice again. Keep out of the storm, it swallows ships.':b.hold.length?'Loaded. Sail back to the $ market. Tap the dice.':sold<3?'Sold! Now sail round to the coffee port to load more. Tap the dice.':'Land right on a rival to rob it and send it home. Tap the dice.';
  if(phase==='pick')return!picked?'Now tap your ship to pick it up.':G.round===1?'Tap the see-through ship to sail there.':b.hold.length?'Tap where to go. The $ market buys your coffee.':'Tap where to go. A ? step deals you a card.';return''};
/* looked at every frame, and written only when it changes */
function coach(){const t=advice();if(t===coached)return;coached=t;const d=$('#coach');d.hidden=!t;if(!t)return;d.textContent=t;dress(d)}
