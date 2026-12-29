'use strict';
/* One stored capacity, stable ten identities, and a single animated creator preview. Never charges coins. */
window.AvatarSlots=(()=>{
 const BASE=4, MAX=10, SIMULTANEOUS=4;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let cardObserver=null,cardHost=null,cardSlots=null,thumbCache=new Map();
 let previewRAF=0,previewLook=null,previewStart=0,lastFrame=-1,previewCanvas=null;
 function capacityIn(s){
  const value=s?.avatarSlotCapacity;
  return typeof value==='number'&&Number.isInteger(value)?Math.max(BASE,Math.min(MAX,value)):BASE;
 }
 function capacity(){return capacityIn(S);}
 function availableIn(s,id){const idx=CHARS.findIndex(c=>c.id===id);return idx>=0&&idx<capacityIn(s);}
 function expandByOne({persist=true}={}){
  const old=capacity();if(old>=MAX)return false;
  // Crucially, persist:false writes only this one field, and calls no rendering, migration, or save.
  S.avatarSlotCapacity=old+1;
  if(persist)save();
  return old+1;
 }
 function plazaChars(){
  const made=CHARS.slice(0,capacity()).filter(c=>sharedCreated(c.id));
  if(made.length<=SIMULTANEOUS)return made;
  const visible=made.slice(0,SIMULTANEOUS);
  const cur=CHARS[S.cur]?.id;
  // A newly created or just edited friend joins the plaza immediately.
  if(cur&&!visible.some(c=>c.id===cur)){
   const selected=made.find(c=>c.id===cur);if(selected)visible[SIMULTANEOUS-1]=selected;
  }
  return visible;
 }
 function thumbKey(o){return JSON.stringify(Object.keys(SharedAvatar.choices).map(k=>o?.[k]??null))}
 function loadThumb(b){
  const o=cardSlots?.[CHARS[+b.dataset.slot]?.id],im=b.querySelector('img[data-slot-thumb]');
  if(!o?.created||!im||im.getAttribute('src'))return;
  const key=thumbKey(o);let src=thumbCache.get(key);
  if(!src){src=SharedAvatar.render(o);if(src){thumbCache.set(key,src);if(thumbCache.size>MAX*2)thumbCache.delete(thumbCache.keys().next().value)}}
  if(src)im.src=src;
 }
 function paintVisible(){
  if(!cardHost)return;
  const r=cardHost.getBoundingClientRect();
  for(const b of cardHost.querySelectorAll('.entrySlot')){
   const q=b.getBoundingClientRect();if(q.right>r.left+1&&q.left<r.right-1)loadThumb(b);
  }
 }
 function arrows(){
  const wrap=cardHost?.closest('.entrySlider');if(!wrap)return;
  const prev=wrap.querySelector('#entrySlotPrev'),next=wrap.querySelector('#entrySlotNext');
  const overflowing=capacity()>BASE;
  wrap.dataset.overflow=overflowing?'1':'0';prev.hidden=next.hidden=!overflowing;
  prev.disabled=cardHost.scrollLeft<2;next.disabled=cardHost.scrollLeft+cardHost.clientWidth>=cardHost.scrollWidth-2;
  const badge=document.getElementById('entryCapacity');
  if(badge){badge.textContent=capacity()+' / '+MAX+' 자리';badge.title=capacity()===MAX?'10자리를 모두 열었어요':'캡슐 뽑기 확장권으로 최대 10자리까지 열 수 있어요';}
 }
 function ensureVisible(idx){
  const b=cardHost?.querySelector('[data-slot="'+idx+'"]');if(!b)return;
  const r=cardHost.getBoundingClientRect(),q=b.getBoundingClientRect();
  if(q.left<r.left+1)cardHost.scrollLeft+=q.left-r.left-2;
  else if(q.right>r.right-1)cardHost.scrollLeft+=q.right-r.right+2;
 }
 function bindCards(host){
  if(host.dataset.slotCarouselBound)return;
  host.dataset.slotCarouselBound='1';
  let drag=null,suppress=false;
  host.addEventListener('scroll',()=>{arrows();paintVisible()},{passive:true});
  host.addEventListener('pointerdown',e=>{
   if(e.pointerType!=='mouse'||e.button!==0||capacity()<=BASE)return;
   drag={id:e.pointerId,x:e.clientX,left:host.scrollLeft,moving:false};suppress=false;
  });
  host.addEventListener('pointermove',e=>{
   if(!drag||drag.id!==e.pointerId)return;
   const dx=e.clientX-drag.x;
   if(!drag.moving&&Math.abs(dx)>7){drag.moving=true;suppress=true;host.classList.add('slotDragging');try{host.setPointerCapture(e.pointerId)}catch(_){}}
   if(drag.moving){e.preventDefault();host.scrollLeft=drag.left-dx}
  });
  function end(e){if(!drag||drag.id!==e.pointerId)return;drag=null;host.classList.remove('slotDragging');try{if(host.hasPointerCapture(e.pointerId))host.releasePointerCapture(e.pointerId)}catch(_){};setTimeout(()=>{suppress=false},300)}
  host.addEventListener('pointerup',end);host.addEventListener('pointercancel',end);host.addEventListener('lostpointercapture',end);
  host.addEventListener('click',e=>{if(suppress){e.preventDefault();e.stopImmediatePropagation();suppress=false}},true);
  const wrap=host.closest('.entrySlider');
  for(const [sel,d] of [['#entrySlotPrev',-1],['#entrySlotNext',1]])wrap?.querySelector(sel)?.addEventListener('click',()=>{
   host.scrollBy({left:d*Math.max(50,host.clientWidth*.8),behavior:reduced.matches?'auto':'smooth'});
  });
  if(window.ResizeObserver)new ResizeObserver(()=>{arrows();paintVisible()}).observe(host);
 }
 function cards(host,slots,selected,prior=0){
  cardObserver?.disconnect();cardObserver=null;cardHost=host;cardSlots=slots;bindCards(host);
  arrows();host.scrollLeft=prior;ensureVisible(selected);arrows();paintVisible();
  // Static thumbnails are rendered only as they enter the visible scroll area.
  if('IntersectionObserver'in window){
   cardObserver=new IntersectionObserver(entries=>{for(const ent of entries)if(ent.isIntersecting){loadThumb(ent.target);cardObserver?.unobserve(ent.target)}},{root:host,threshold:.01});
   host.querySelectorAll('.entrySlot').forEach(b=>cardObserver.observe(b));
  }
 }
 function preview(look){
  previewLook={...look};
  const section=document.getElementById('avatarEntry'),img=document.getElementById('entryPortrait');
  if(!section||!img||section.hidden||reduced.matches||document.hidden){stopPreview();return}
  if(!previewCanvas){
   previewCanvas=document.createElement('canvas');previewCanvas.id='entryIdleCanvas';
   previewCanvas.width=384;previewCanvas.height=566;previewCanvas.hidden=true;previewCanvas.setAttribute('aria-hidden','true');
   img.after(previewCanvas);
  }
  previewStart=previewStart||performance.now();lastFrame=-1;
  function render(t){
   const frame=Math.floor((t-previewStart)/1000*12)%36;
   if(frame===lastFrame)return;
   const o={...previewLook};
   // Two frames (~1/6 sec), once per 3 sec, preserve the saved expression otherwise.
   if(frame===31||frame===32)o.eyes='closed';
   if(SharedAvatar.drawMotion(previewCanvas,o,'entry-idle',frame,'down')){
    previewCanvas.hidden=false;img.classList.add('entryStaticHidden');
    previewCanvas.dataset.frame=String(frame);previewCanvas.dataset.blink=String(frame===31||frame===32);lastFrame=frame;
   }
  }
  render(performance.now());
  if(previewRAF)return;
  const loop=t=>{
   previewRAF=0;
   if(section.hidden||document.hidden||reduced.matches||!previewLook){stopPreview();return}
   render(t);previewRAF=requestAnimationFrame(loop);
  };
  previewRAF=requestAnimationFrame(loop);
 }
 function stopPreview(){
  if(previewRAF)cancelAnimationFrame(previewRAF);previewRAF=0;lastFrame=-1;previewStart=0;previewLook=null;
  if(previewCanvas)previewCanvas.hidden=true;
  document.getElementById('entryPortrait')?.classList.remove('entryStaticHidden');
 }
 function restartPreview(){
  if(reduced.matches||document.hidden)return stopPreview();
  if(document.getElementById('avatarEntry')&&!document.getElementById('avatarEntry').hidden&&typeof entryDraft!=='undefined'&&entryDraft)preview(entryDraft);
 }
 document.addEventListener('visibilitychange',restartPreview);
 reduced.addEventListener?.('change',restartPreview);
 return {capacity,capacityIn,availableIn,expandByOne,plazaChars,cards,preview,stopPreview,MAX,SIMULTANEOUS};
})();
