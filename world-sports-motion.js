'use strict';
/* Short local toy activity; same registered avatar parts and original prop artwork.
   No ownership, position or save mutation; one small canvas, 12 frames per cycle. */
window.WorldSportsMotion=(()=>{
 const supported=new Set(['hoop','ball']);
 function cancel(cn){cn?._sportMotion?.cancel()}
 function start(cn,host,look,pr,image,duration,valid){
  if(!supported.has(pr?.use)||!host||!cn?.isConnected||!look||!image?.naturalWidth||!SharedAvatar.isReady())return false;
  cancel(cn);const mode=pr.use==='hoop'?'sport-hoop':'sport-ball';
  const c=document.createElement('canvas');c.width=384;c.height=576;c.className='worldSportsCanvas';
  const prop={id:pr.id,image,mode};const still={...look,eyes:look.eyes||'open',mouth:look.mouth||'smile'};
  if(!SharedAvatar.drawMotion(c,still,mode,0,'down',prop))return false;
  const start=performance.now(),period=pr.use==='hoop'?650:650;
  const finish=()=>{if(cn._sportMotion!==runner)return;cancelAnimationFrame(raf);c.remove();cn._sportMotion=null;host.classList.remove('sportPlaying');delete cn.dataset.sportPlaying};
  const runner={cancel:finish};let raf=0,last=-1;
  cn._sportMotion=runner;cn.dataset.sportPlaying=pr.use;host.append(c);host.classList.add('sportPlaying');
  function tick(now){
   if(!cn.isConnected||!host.isConnected||!valid()||now-start>=duration){finish();return}
   const frame=Math.floor((now-start)/period*12);if(frame!==last){last=frame;SharedAvatar.drawMotion(c,still,mode,frame,'down',prop)}
   raf=requestAnimationFrame(tick);
  }
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){setTimeout(finish,duration)}else raf=requestAnimationFrame(tick);
  return true;
 }
 return {start,cancel};
})();
