'use strict';
/* Seat anchor is evaluated against the actual independent bench sprite, not fixed
 * viewport positions. One character per bench. Existing doll art remains unchanged. */
const PlazaBenchSit=(()=>{
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const bench=host=>host?.querySelector('.plazaObject[data-layer="bench_near_left"]');
 function point(host,node){
  const b=bench(host),h=host?.getBoundingClientRect(),r=b?.getBoundingClientRect();
  if(!r||!h||!r.width||!r.height||!h.width||!h.height)return null;
  const w=node.offsetWidth,hh=node.offsetHeight;
  // The diagonal side-view bench has its open seat at the middle of the cushion.
  // The pelvis, not the feet or the center of the doll canvas, aligns to that seat.
  const bx=r.left-h.left+r.width*.56;
  const x=Math.max(w*.30+2,bx),y=r.top-h.top+r.height*.52+hh*.29;
  return {x:x/h.width*100,y:y/h.height*100,z:Number(b.style.zIndex)||1000,b};
 }
 function target(host,node,cx,cy,available){
  const p=point(host,node),r=p?.b.getBoundingClientRect();
  if(!available||!r)return null;
  return cx>=r.left-8&&cx<=r.right+13&&cy>=r.top+r.height*.22&&cy<=r.top+r.height*.88?p:null;
 }
 function occlude(host,node,active){
  let cover=host?.querySelector('.plazaSeatForeground');
  if(!active){cover?.remove();return;}
  const b=bench(host);if(!b)return;
  if(!cover){cover=document.createElement('img');cover.className='plazaSeatForeground';cover.alt='';cover.draggable=false;host.append(cover);}
  cover.src=b.src;for(const k of ['left','top','width','height','objectFit'])cover.style[k]=b.style[k];cover.style.zIndex=String((Number(b.style.zIndex)||1000)+3);
 }
 function indicate(host,active){bench(host)?.classList.toggle('plazaSeatTarget',!!active)}
 function stopFrame(node){
  if(node._seatAnimation){node._seatAnimation.cancel();node._seatAnimation=null}
  if(node._seatPainter){clearInterval(node._seatPainter);node._seatPainter=null}
  node.querySelectorAll('.plazaSeatFrame').forEach(n=>n.remove());
  node.classList.remove('seat-transition');
 }
 // Independent part renders at four intermediate positions, using unchanged torso,
 // hairstyle, selected outfit and feet layers. No scaling or squash of the doll.
 function animate(node,look,from,to,dx,dy,duration,onDone){
  stopFrame(node);
  if(reduced.matches||!look){onDone();return;}
  const inner=node.querySelector('.wCharIn');
  if(!inner){onDone();return;}
  const frame=document.createElement('img');frame.className='plazaSeatFrame';frame.alt='';frame.draggable=false;
  const values=[0,.25,.5,.75,1].map(t=>from+(to-from)*t);
  const frames=values.map(v=>SharedAvatar.render(look,'smile',v===0?'stand':v,false,'down'));
  if(frames.some(v=>!v)){onDone();return;}
  frame.src=frames[0];inner.appendChild(frame);node.classList.add('seat-transition');
  const start=performance.now();
  const paint=()=>{if(!node.isConnected)return;const k=Math.min(frames.length-1,Math.floor((performance.now()-start)/duration*frames.length));if(frame.src!==frames[k])frame.src=frames[k]};
  node._seatPainter=setInterval(paint,36);
  const base=getComputedStyle(node).transform,offset=(x,y)=>'translate3d('+x+'px,'+y+'px,0) '+(base==='none'?'':base);
  const finish=()=>{node._seatAnimation=null;clearInterval(node._seatPainter);node._seatPainter=null;frame.src=frames.at(-1);onDone();setTimeout(()=>{if(frame.isConnected){frame.remove();node.classList.remove('seat-transition')}},100)};
  if(node.animate){const a=node.animate([{transform:offset(dx,dy)},{transform:base}],{duration,easing:'cubic-bezier(.22,.75,.35,1)'});node._seatAnimation=a;a.onfinish=finish}
  else setTimeout(finish,duration);
 }
 return {point,target,indicate,occlude,animate,stopFrame};
})();
