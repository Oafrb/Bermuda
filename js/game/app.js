/* ---------- saved to a phone's home screen ---------- */
/* opened from there, the game keeps a copy of itself, so that it opens at once and plays without a signal: see sw.js */
const SAVED=!!navigator.standalone||matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches;
if(SAVED&&location.protocol.startsWith('http')&&navigator.serviceWorker&&!window.claude)navigator.serviceWorker.register('sw.js').catch(()=>{});
/* an iPhone shows a white screen while a saved page opens, unless the page had a picture of exactly the screen's size to give it when it was saved. So one is drawn for this phone: the title, over the sea */
function welcome(){const logo=$('#logo'),W=Math.min(screen.width,screen.height),H=Math.max(screen.width,screen.height),D=window.devicePixelRatio||1;if(!logo.width||logo.closest('[hidden]'))return;
  const c=document.createElement('canvas'),g=c.getContext('2d'),e=document.createElement('link'),w=W*D*.860,h=w*logo.height/logo.width;c.width=W*D;c.height=H*D;const sky=g.createLinearGradient(0,0,0,c.height);sky.addColorStop(0,'#5fc4ee');sky.addColorStop(1,'#1f7fc4');g.fillStyle=sky;g.fillRect(0,0,c.width,c.height);g.imageSmoothingEnabled=false;g.drawImage(logo,(c.width-w)/2,(c.height-h)*.420,w,h);
  e.rel='apple-touch-startup-image';e.media=`(device-width:${W}px) and (device-height:${H}px) and (-webkit-device-pixel-ratio:${D}) and (orientation:portrait)`;e.href=c.toDataURL();document.head.append(e);c.width=0}
if(!SAVED&&typeof navigator.standalone==='boolean'&&!INVITE)document.fonts.ready.then(()=>setTimeout(welcome,2000));
