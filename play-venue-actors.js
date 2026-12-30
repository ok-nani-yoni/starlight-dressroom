'use strict';
/* PLAY_VENUE_ACTORS_V1. Independent saved toy stage for newer full-screen venues.
   Existing world scenes, slot records, inventory and coins are never replaced. */
window.PlayVenueActors=(()=>{
 const SAVED='playVenuesV1',MAX=4,entries=new WeakMap(),live=new Set();
 const validVenues=new Set(['capsule','arcade','zoo','amusement','train','haunted']);
 const html=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!=null)n.textContent=txt;return n};
 const button=(text,cls,fn)=>{const b=html('button',cls,text);b.type='button';b.onclick=fn;return b};
 const runtime=()=>{try{return typeof S!=='undefined'?S:window.__STARLIGHT__?.getState?.()}catch(_){return null}};
 const slotList=()=>{
  try{if(typeof SharedAvatar==='undefined'||!SharedAvatar.isReady())return [];const slots=typeof sharedSlots==='function'?sharedSlots():runtime()?.commonAvatars||{};return Object.entries(slots).filter(([k,o])=>o?.created&&(typeof sharedCreated!=='function'||sharedCreated(k))).map(([id,o])=>({id,o,name:o.name||'친구',src:SharedAvatar.render(o,'smile','stand')})).filter(o=>o.src)}catch(_){return []}
 };
 const consumable=p=>['food','drink'].includes(p?.kind);
 function stock(){try{return typeof ConvenienceStock!=='undefined'&&typeof ConvenienceStock.count==='function'&&typeof ConvenienceStock.take==='function'&&typeof ConvenienceStock.put==='function'?ConvenienceStock:null}catch(_){return null}}
 function stockCount(id){try{return stock()?.count(id)||0}catch(_){return 0}}
 function owns(p){
  if(!p||p.place)return false;
  if(consumable(p))return stockCount(p.id)>0;
  try{if(typeof CapsuleGacha!=='undefined'&&typeof CapsuleGacha.ownsProp==='function')return !!CapsuleGacha.ownsProp(p)}catch(_){}
  const own=runtime()?.world?.owned;return Array.isArray(own)&&own.includes(p.id)
 }
 function propList(venue){
  try{
   const physical=new Set(allPlaced(venue,'props').map(o=>o.id));
   return typeof WPROPS!=='undefined'?WPROPS.filter(p=>p?.src&&!p.place&&(consumable(p)?(!!stock()&&(stockCount(p.id)>0||physical.has(p.id))):owns(p))).map(p=>({id:p.id,name:p.name,src:p.src,kind:p.kind,finite:consumable(p),count:consumable(p)?stockCount(p.id):null})):[]}
  catch(_){return []}
 }
 function read(venue){return runtime()?.world?.[SAVED]?.[venue]||null}
 function pageSet(venue,pg,write=false){
  const s=runtime();if(!s?.world)return null;
  // Lazily write records only when a player takes out or moves an object.
  let all=s.world[SAVED];if(!all||typeof all!=='object'||Array.isArray(all)){if(!write)return null;all=s.world[SAVED]={}}
  let v=all[venue];if(!v||typeof v!=='object'||Array.isArray(v)){if(!write)return null;v=all[venue]={pages:{}}}
  let pages=v.pages;if(!pages||typeof pages!=='object'||Array.isArray(pages)){if(!write)return null;pages=v.pages={}}
  let p=pages[pg];if(!p||typeof p!=='object'||Array.isArray(p)){if(!write)return null;p=pages[pg]={chars:[],props:[]}}
  if(write){if(!Array.isArray(p.chars))p.chars=[];if(!Array.isArray(p.props))p.props=[]}
  return p
 }
 function persist(){if(typeof save==='function')save()}
 const pageRecords=(venue)=>Object.entries(read(venue)?.pages||{}).filter(([,v])=>v&&typeof v==='object');
 const allPlaced=(venue,type)=>pageRecords(venue).flatMap(([page,v])=>(Array.isArray(v[type])?v[type]:[]).map(o=>({...o,page})));
 const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),pos=n=>Number.isFinite(n)?n:50;
 function stageList(host,v){
  if(v==='capsule'){const s=host.querySelector('.capsuleInterior');return s?[{node:s,key:'main'}]:[]}
  if(v==='arcade')return [{node:host,key:'main'}];
  if(v==='train'){const s=host.querySelector('.trainInteriorStage');return s?[{node:s,key:'main'}]:[]}
  if(v==='haunted'){const s=host.querySelector('.hauntedStage');return s?[{node:s,key:'main'}]:[]}
  const selector=v==='zoo'?'.zoo-page':'.apPage';
  const stage=v==='zoo'?'.zoo-stage':'.apStage';
  const pages=[...host.querySelectorAll(selector)];
  if(pages.length)return pages.map((node,i)=>({node,key:String(node.dataset.page??i)}));
  const s=host.querySelector(stage);return s?[{node:s,key:'main'}]:[];
 }
 const activeStage=e=>stageList(e.host,e.venue).find(s=>!s.node.inert&&s.node.getAttribute('aria-hidden')!=='true')||null;
 function floor(e,stage,kind,x,y,actorWidth=0){
  // Foot anchor is always on the walkable floor strip, not sky/walls.
  const r=stage.getBoundingClientRect(),portrait=matchMedia('(orientation:portrait)').matches,short=!portrait&&innerHeight<480;
  const margin=Math.max(5,(actorWidth||0)*50/Math.max(r.width,1)+1.5);
  let xMin=margin,xMax=100-margin,yMin=72,yMax=97;
  if(e.venue==='capsule'){
   yMin=75;yMax=96;
   if(short){xMin=Math.max(margin,5);xMax=31}
   else {x=clamp(x,xMin,xMax);const left=portrait?21:35,right=portrait?79:65;if(x>left&&x<right)x=x<(left+right)/2?left:right}
  }else if(e.venue==='arcade'){
   yMin=portrait?86:81;yMax=95;yMax=short?88:yMax;
  }else if(e.venue==='zoo'){
   yMin=83;yMax=97;
  }else if(e.venue==='train'){
   yMin=77;yMax=96;
  }else if(e.venue==='haunted'){
   yMin=75;yMax=89;xMin=Math.max(margin,12);xMax=100-xMin;
  }else if(e.venue==='amusement'){
   // The painted foreground flower beds occupy both lower corners; avoid
   // placing feet in them. The central walkway remains freely draggable.
   yMin=76;yMax=96;const near=clamp((pos(y)-76)/20,0,1);
   if(!portrait){xMin=Math.max(margin,17+14*near);xMax=100-xMin}
  }
  return {x:clamp(pos(x),xMin,xMax),y:clamp(pos(y),yMin,yMax)}
 }
 function amusementFootprints(stage){return [...stage.querySelectorAll('.apWheel,.apCarousel,.apParkBench,.apCandyCart,.apHauntedHouse')].map(n=>{const b=n.getBoundingClientRect(),start=n.classList.contains('apHauntedHouse') ? .82 : n.classList.contains('apCarousel') ? .79 : n.classList.contains('apWheel') ? .92 : .77;return {left:b.left+b.width*.07,right:b.right-b.width*.07,top:b.top+b.height*start,bottom:b.bottom+2,width:b.width,height:b.height}}).filter(b=>b.width&&b.height)}
 function newPos(e,stage,type,index){
  const portrait=matchMedia('(orientation:portrait)').matches,short=!portrait&&innerHeight<480;
  let slots=[13,37,63,87];
  if(e.venue==='capsule')slots=short?[9,17,25,30]:portrait?[14,86,17,83]:[16,84,26,74];
  if(e.venue==='haunted')slots=[23,41,59,77];if(e.venue==='amusement')slots=[30,43,57,70];if(e.venue==='arcade')slots=[10,31,69,90];if(e.venue==='train')slots=[25,49,74,50];
  if(type==='props'){slots=e.venue==='capsule'?(short?[22,28,15,30]:portrait?[24,78,10,90]:[29,71,10,90]):[25,51,76,40];}
  const y=(type==='props'?(short&&e.venue==='arcade'?84:89):(e.venue==='train'||e.venue==='haunted'?88:94))-Math.floor(index/slots.length)*4;
  const desired=floor(e,stage,type,slots[index%slots.length],y);
  if(e.venue!=='amusement')return desired;
  const layer=stage.querySelector('.pva-layer'),r=layer?.getBoundingClientRect();
  if(!layer||!r?.width||!r?.height)return desired;
  const vw=Math.min(innerWidth,innerHeight),aw=type==='props'?clamp(vw*.07,33,61):r.width*(matchMedia('(orientation:portrait)').matches?.325:.121875),ah=type==='props'?aw:aw*1.5;
  const placed=[...layer.querySelectorAll('.pva-actor:not(.apRiding)')].filter(n=>!n.hidden&&getComputedStyle(n).visibility==='visible').map(n=>n.getBoundingClientRect()).filter(b=>b.width&&b.height);
  const footprints=amusementFootprints(stage),labels=[...stage.querySelectorAll('.apRideTag')].map(n=>n.getBoundingClientRect()).filter(b=>b.width&&b.height);
  let best=null,score=Infinity;
  for(let cy=76;cy<=96;cy+=4)for(let cx=16;cx<=84;cx+=3){
   const q=floor(e,stage,type,cx,cy,aw),px=r.left+q.x*r.width/100,py=r.top+q.y*r.height/100;
   const overlap=placed.reduce((sum,b)=>sum+Math.max(0,Math.min(px+aw*.5+4,b.right)-Math.max(px-aw*.5-4,b.left))*Math.max(0,Math.min(py+3,b.bottom)-Math.max(py-ah-3,b.top)),0);
   const d=(q.x-desired.x)**2+(q.y-desired.y)**2;
   const blocked=footprints.some(b=>px>b.left&&px<b.right&&py>b.top&&py<b.bottom)||labels.some(b=>px+aw/2>b.left-3&&px-aw/2<b.right+3&&py>b.top-3&&py-ah<b.bottom+3);
   const cost=(blocked?1e6:0)+overlap*4+d;if(cost<score){best=q;score=cost}
  }
  return best||desired;
 }
 function trainSeatAt(stage,ev,page,item){
  const r=stage.getBoundingClientRect();if(!r.width||!r.height)return null;
  const spots=[...stage.querySelectorAll('.trainSeatSnap')];
  for(const n of spots){const q=n.getBoundingClientRect(),id=String(n.dataset.trainSeat);
   if(ev.clientX<q.left||ev.clientX>q.right||ev.clientY<q.top||ev.clientY>q.bottom)continue;
   if((page?.chars||[]).some(c=>c!==item&&c.trainSeat===id))return null;
   return {id,x:(q.left+q.width*.5-r.left)*100/r.width,y:(q.bottom+q.height*.06-r.top)*100/r.height};
  }return null
 }
 function setActorPos(e,layer,node,item,stage,type,x=item.x,y=item.y){
  const actor=node.getBoundingClientRect(),r=layer.getBoundingClientRect();
  let p=floor(e,stage,type,x,y,actor.width);if(e.venue==='train'&&type==='chars'&&item.trainSeat!=null&&!node.classList.contains('pva-dragging')){const target=stage.querySelector('.trainSeatSnap[data-train-seat="'+CSS.escape(String(item.trainSeat))+'"]');if(target){const q=target.getBoundingClientRect(),r=stage.getBoundingClientRect();p={x:(q.left+q.width*.5-r.left)*100/r.width,y:(q.bottom+q.height*.06-r.top)*100/r.height}}else p={x:item.x,y:item.y}}
  // Keep small on-stage ride and object controls usable even after drag.
  // A standing doll may visually overlap scenery, but not action labels.
  const targets=e.venue==='amusement'?[...stage.querySelectorAll('.apRideTag')]:e.venue==='capsule'?[...stage.querySelectorAll('.capsuleKnob,.capsuleCoinSlot:not(:disabled),.capsuleChute:not([hidden])')]:[];
  const boxes=targets.map(b=>b.getBoundingClientRect()).filter(b=>b.width&&b.height);
  const footprints=e.venue==='amusement'?amusementFootprints(stage):[];
  const safe=q=>{const px=r.left+q.x*r.width/100,py=r.top+q.y*r.height/100;return !boxes.some(b=>px+actor.width/2>b.left-3&&px-actor.width/2<b.right+3&&py>b.top-3&&py-actor.height<b.bottom+3)&&!footprints.some(b=>px>b.left&&px<b.right&&py>b.top&&py<b.bottom)};
  if((boxes.length||footprints.length)&&!safe(p)){
   let best=null,score=Infinity;
   for(let dx=-25;dx<=25;dx+=2)for(let dy=-14;dy<=14;dy+=2){const q=floor(e,stage,type,p.x+dx,p.y+dy,actor.width);if(!safe(q))continue;const d=(q.x-p.x)**2+(q.y-p.y)**2;if(d<score){best=q;score=d}}if(best)p=best
  }
  node.style.left=p.x+'%';node.style.top=p.y+'%';node.style.zIndex=String(5+Math.round(p.y));if(type==='chars')syncHeldHits(layer,item.id);return p
 }
 function getSpec(id){try{return WPROP[id]}catch(_){return null}}
 const pvaToyLoads=new Map();
 function pvaToyLook(spec){return spec.pose==='hug'?{doll:spec.id,other:'off'}:{doll:'off',other:spec.id}}
 function pvaToyReady(spec){return !!SharedAvatar.objectPropFor(pvaToyLook(spec),{id:spec.id,mode:spec.pose})?.image}
 function pvaPrepareToy(spec){
  if(!HeldObjectMotion.isToy(spec))return Promise.resolve(false);
  if(pvaToyReady(spec))return Promise.resolve(true);
  if(pvaToyLoads.has(spec.id))return pvaToyLoads.get(spec.id);
  const pending=SharedAvatar.preloadForLooks([pvaToyLook(spec)]).then(()=>pvaToyReady(spec)).catch(()=>false).finally(()=>pvaToyLoads.delete(spec.id));
  pvaToyLoads.set(spec.id,pending);return pending
 }
 function pvaPreparePlacedToys(e,p){
  for(const item of p.props||[]){const spec=getSpec(item.id);if(!HeldObjectMotion.isToy(spec)||pvaToyReady(spec))continue;
   const seen=e._toyPreloads||(e._toyPreloads=new Set());if(seen.has(spec.id))continue;seen.add(spec.id);
   pvaPrepareToy(spec).then(ok=>{seen.delete(spec.id);if(ok&&e.host.isConnected)refresh(e)});
  }
 }
 function actorLook(id){try{return (typeof sharedSlots==='function'?sharedSlots():runtime()?.commonAvatars||{})[id]||null}catch(_){return null}}
 function charTarget(layer,ev){const ground=[...layer.querySelectorAll('.pva-character:not(.apRiding)')].filter(n=>!n.hidden&&getComputedStyle(n).visibility==='visible').sort((a,b)=>(Number(b.style.zIndex)||0)-(Number(a.style.zIndex)||0)).find(n=>{const r=n.getBoundingClientRect();return r.width&&r.height&&ev.clientX>=r.left&&ev.clientX<=r.right&&ev.clientY>=r.top&&ev.clientY<=r.bottom});
  if(ground)return ground;
  if(layer.dataset.venue==='amusement'&&typeof StarlightAmusement!=='undefined'){const id=StarlightAmusement.targetCharacter?.(ev,layer.parentNode);if(id)return holderFor(layer,id)}
  return null
 }
 function holderFor(layer,id){return [...layer.querySelectorAll('.pva-character')].find(n=>n.dataset.actorId===id)||null}
 function heldFor(p,cid){return p?.props?.find(o=>o.heldBy===cid&&HeldObjectMotion.isToy(getSpec(o.id)))||null}
 function updateCharImage(layer,cid){
  const p=pageSet(layer.dataset.venue,layer.dataset.page),node=holderFor(layer,cid),base=actorLook(cid),held=heldFor(p,cid);if(!node||!base)return;
  node._heldTake?.cancel();const im=node.querySelector('.pva-actor-img');if(im)im.src=SharedAvatar.render(HeldObjectMotion.look(base,getSpec(held?.id)),'smile','stand');
 }
 function placeHeldHit(layer,node,item){
  const holder=holderFor(layer,item.heldBy),base=actorLook(item.heldBy),bounds=HeldObjectMotion.bounds(base,getSpec(item.id));if(!holder||!bounds)return false;
  const r=layer.getBoundingClientRect(),b=holder.getBoundingClientRect();if(!r.width||!r.height)return false;
  Object.assign(node.style,{left:(b.left-r.left+b.width*bounds.left/100)/r.width*100+'%',top:(b.top-r.top+b.height*bounds.top/100)/r.height*100+'%',width:b.width*bounds.width/100/r.width*100+'%',height:b.height*bounds.height/100/r.height*100+'%',zIndex:'120'});
  node.classList.add('pva-held-hit');return true
 }
 function syncHeldHits(layer,cid){const p=pageSet(layer.dataset.venue,layer.dataset.page);for(const item of p?.props||[])if(item.heldBy===cid){const n=[...layer.querySelectorAll('.pva-prop')].find(x=>x.dataset.actorId===item.id);if(n)placeHeldHit(layer,n,item)}}
 function releaseHeld(p,cid){const c=p?.chars?.find(o=>o.id===cid);for(const item of p?.props||[])if(item.heldBy===cid){item.heldBy=null;item.x=clamp((c?.x??50)+6,8,92);item.y=clamp(c?.y??90,84,95)}}
 function holdAt(e,layer,node,item,stage,release){
  const spec=getSpec(item.id),target=charTarget(layer,release),p=pageSet(e.venue,layer.dataset.page);if(!HeldObjectMotion.isToy(spec)||!target||!p?.props?.includes(item))return false;
  const cid=target.dataset.actorId,base=actorLook(cid);if(!HeldObjectMotion.resolve(base,spec))return false;
  releaseHeld(p,cid);item.heldBy=cid;persist();refresh(e);
  const fresh=e.layers.get(stage)?.querySelector('.pva-character[data-actor-id="'+CSS.escape(cid)+'"]');
  if(e.venue==='amusement'&&typeof StarlightAmusement!=='undefined'&&StarlightAmusement.mountedReaction?.(cid,spec.pose==='hug'?'꼭 안았어요! ♥':'들었어요! ♥'))return true;
  if(fresh){HeldObjectMotion.animate(fresh,base,spec,{className:'pva-take-motion',hideClass:'pva-takingObject',valid:()=>item.heldBy===cid&&fresh.isConnected});
   const bubble=html('span','pva-fed-bubble',spec.pose==='hug'?'꼭 안아 줘! ♥':'들었어요! ✨');fresh.append(bubble);setTimeout(()=>bubble.remove(),1200)}
  return true
 }
 function consumeAt(e,layer,node,item,stage,release){
  let spec;try{spec=WPROP[item.id]}catch(_){}
  if(!stock()||!consumable(spec))return false;
  const target=charTarget(layer,release);
  if(!target)return false;
  const page=layer.dataset.page,p=pageSet(e.venue,page);
  if(!p||!Array.isArray(p.props)||!p.props.includes(item))return false;
  const cid=target.dataset.actorId;p.props=p.props.filter(o=>o!==item);persist();if(typeof sfx!=='undefined')sfx.snackBite?.(spec.kind==='drink');refresh(e);
  const fresh=e.layers.get(stage)?.querySelector('.pva-character[data-actor-id="'+CSS.escape(cid)+'"]');
  if(e.venue==='amusement'&&typeof StarlightAmusement!=='undefined'&&StarlightAmusement.mountedReaction?.(cid,spec.kind==='drink'?'꿀꺽! ♥':'냠냠! ♥'))return true;
  if(fresh){fresh.classList.add('pva-fed');const bubble=html('span','pva-fed-bubble',spec.kind==='drink'?'꿀꺽! ♥':'냠냠! ♥');fresh.append(bubble);setTimeout(()=>{bubble.remove();fresh.classList.remove('pva-fed')},1000)}
  return true
 }
 function propPouch(e,ev){
  const b=e.toolbar?.querySelector('.pva-prop-button'),r=b?.getBoundingClientRect();
  return r&&r.width>0&&r.height>0&&ev.clientX>=r.left&&ev.clientX<=r.right&&ev.clientY>=r.top&&ev.clientY<=r.bottom?b:null;
 }
 function highlightPouch(e,ev=null){const b=e.toolbar?.querySelector('.pva-prop-button');if(b)b.classList.toggle('pva-return-hover',!!ev&&propPouch(e,ev)===b)}
 function pvaAttractionMotion(e,kind){return kind==='chars'&&['amusement','haunted'].includes(e.venue)&&typeof AvatarDrag!=='undefined'}
 function pvaAttractionLook(e,layer,item){const look=actorLook(item.id),held=heldFor(pageSet(e.venue,layer.dataset.page),item.id);return look&&held?HeldObjectMotion.look(look,getSpec(held.id)):look}
 function dragActor(e,layer,node,item,stage,kind){
  let drag=null;
  node.addEventListener('pointerdown',ev=>{
   if(!ev.isPrimary||ev.button!==0||e.picker||drag)return;if(kind==='props')node._propGravity?.cancel();ev.preventDefault();ev.stopPropagation();if(e.venue==='amusement')e.dragging=(e.dragging||0)+1;node.focus({preventScroll:true});
   const r=layer.getBoundingClientRect(),n=node.getBoundingClientRect();
   drag={id:ev.pointerId,dx:ev.clientX-(n.left+n.width/2),dy:ev.clientY-n.bottom,r,last:{x:item.x,y:item.y},moved:false,sx:ev.clientX,sy:ev.clientY,heldBy:kind==='props'?item.heldBy:null};
   node.classList.add('pva-dragging');if(pvaAttractionMotion(e,kind)){drag.visual={x:item.x,y:item.y};drag.air=false;}try{node.setPointerCapture(ev.pointerId)}catch(_){}
  });
  node.addEventListener('pointermove',ev=>{
   if(!drag||drag.id!==ev.pointerId)return;ev.preventDefault();ev.stopPropagation();
   if(Math.hypot(ev.clientX-drag.sx,ev.clientY-drag.sy)>4&&!drag.moved){drag.moved=true;if(kind==='props'&&item.heldBy){const cid=item.heldBy;item.heldBy=null;node.classList.remove('pva-held-hit');node.style.removeProperty('width');node.style.removeProperty('height');updateCharImage(layer,cid)}}
   if(!drag.moved)return;
   if(kind==='props')highlightPouch(e,ev);
   if(e.venue==='train'&&kind==='chars'&&item.trainSeat!=null&&!drag.trainSeatMoved){drag.trainSeatMoved=true;const held=heldFor(pageSet(e.venue,layer.dataset.page),item.id),look=actorLook(item.id);if(look)node.querySelector('.pva-actor-img').src=SharedAvatar.render(HeldObjectMotion.look(look,getSpec(held?.id)),'smile','stand')}
   const r=layer.getBoundingClientRect(),x=(ev.clientX-drag.dx-r.left)/r.width*100,y=(ev.clientY-drag.dy-r.top)/r.height*100;
   drag.last=setActorPos(e,layer,node,item,stage,kind,x,y);
   if(kind==='props'){
    const vy=clamp(y,Math.max(5,node.offsetHeight/r.height*100),99);
    drag.propVisual={x:drag.last.x,y:vy};node.style.left=drag.propVisual.x+'%';node.style.top=vy+'%';
   }
   if(pvaAttractionMotion(e,kind)){const prev=drag.visual||drag.last;const floorAnchor=floor(e,stage,kind,x,y,node.getBoundingClientRect().width);drag.air=y<floorAnchor.y-.7;const visual={x:drag.last.x,y:drag.air?clamp(y,Math.max(5,node.offsetHeight/r.height*100),99):drag.last.y};drag.direction=AvatarDrag.contact(node,pvaAttractionLook(e,layer,item),drag.air,visual.x-prev.x,visual.y-prev.y);if(drag.air){node.style.left=visual.x+'%';node.style.top=visual.y+'%';AvatarDrag.shadow(layer,drag.last.x,drag.last.y,(drag.last.y-visual.y)*r.height/100);syncHeldHits(layer,item.id)}else AvatarDrag.removeShadow(layer);drag.visual=visual;}
  },{passive:false});
  const end=(ev,cancel=false)=>{
   if(!drag||drag.id!==ev.pointerId)return;ev.preventDefault();ev.stopPropagation();const d=drag;drag=null;if(e.venue==='amusement'){e.dragging=Math.max(0,(e.dragging||1)-1);if(!e.dragging&&e.refreshPending)queueMicrotask(()=>{if(e.refreshPending&&!e.dragging)refresh(e)})}highlightPouch(e);node.classList.remove('pva-dragging');const motion=pvaAttractionMotion(e,kind);if(motion){AvatarDrag.removeShadow(layer);AvatarDrag.finishMotion(node);node.classList.remove('drag-air','drag-ground')}
   if(node.hasPointerCapture?.(ev.pointerId))try{node.releasePointerCapture(ev.pointerId)}catch(_){}
   if(!cancel&&d.moved){
    const pouch=kind==='chars'&&e.toolbar?.querySelector('.pva-char-button')?.getBoundingClientRect();
    if(pouch&&ev.clientX>=pouch.left&&ev.clientX<=pouch.right&&ev.clientY>=pouch.top&&ev.clientY<=pouch.bottom){
     const page=pageSet(e.venue,layer.dataset.page);if(page&&Array.isArray(page.chars)){
      if(e.venue==='amusement'){for(const [,p] of pageRecords(e.venue)){releaseHeld(p,item.id);if(Array.isArray(p.chars))p.chars=p.chars.filter(o=>o.id!==item.id)}}
      else{page.chars=page.chars.filter(o=>o!==item);for(const p of page.props||[])if(p.heldBy===item.uid||p.heldBy===item.id){p.heldBy=null;p.x=clamp(item.x+6,8,92);p.y=clamp(item.y,84,95)}}
      persist();refresh(e);return}
    }
    if(kind==='props'&&propPouch(e,ev)){
     const page=pageSet(e.venue,layer.dataset.page);if(page&&Array.isArray(page.props)&&page.props.includes(item)){
      if(item.stockPaid&&consumable(getSpec(item.id))&&!stock()?.put(item.id)){item.heldBy=d.heldBy||null;refresh(e);return}
      page.props=page.props.filter(o=>o!==item);persist();refresh(e);
      if(typeof sfx!=='undefined')sfx.tap?.();return;
     }
    }
    if(kind==='props'&&consumeAt(e,layer,node,item,stage,ev))return;
    if(kind==='props'&&holdAt(e,layer,node,item,stage,ev))return;
    if(e.venue==='amusement'&&kind==='chars'&&typeof StarlightAmusement!=='undefined'&&StarlightAmusement.dropCharacter?.(item.id,ev,stage)){
      // Retain the legal original ground position for a natural dismount.
      setActorPos(e,layer,node,item,stage,kind,item.x,item.y);return
    }
    if(e.venue==='train'&&kind==='chars'){
      const p=pageSet(e.venue,layer.dataset.page),seat=trainSeatAt(stage,ev,p,item);
      if(seat){item.trainSeat=seat.id;item.x=seat.x;item.y=seat.y;persist();refresh(e);return}
      delete item.trainSeat;
    }
    item.x=d.last.x;item.y=d.last.y;
    if(kind==='props'){
     const visual=d.propVisual;setActorPos(e,layer,node,item,stage,kind);
     if(visual&&visual.y<item.y-.5&&node.animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
      const dy=(visual.y-item.y)*d.r.height/100;
      node._propGravity?.cancel();node._propGravity=node.animate([{transform:'translate(-50%,-100%) translateY('+dy+'px)'},{transform:'translate(-50%,-100%)'}],{duration:Math.min(600,Math.max(160,Math.sqrt(-dy)*29)),easing:'cubic-bezier(.50,0,.85,1)'});
     }
    }
    if(motion&&d.direction)item.direction=d.direction;persist();if(motion&&d.air&&d.visual){setActorPos(e,layer,node,item,stage,kind);AvatarDrag.fall(node,(d.visual.x-d.last.x)*d.r.width/100,(d.visual.y-d.last.y)*d.r.height/100,pvaAttractionLook(e,layer,item),()=>syncHeldHits(layer,item.id))}
   }else if(cancel&&d.trainSeatMoved){refresh(e)}else if(cancel&&d.heldBy){item.heldBy=d.heldBy;refresh(e)}else if(kind==='props'&&item.heldBy){placeHeldHit(layer,node,item)}else setActorPos(e,layer,node,item,stage,kind)
  };
  node.addEventListener('pointerup',ev=>end(ev));
  node.addEventListener('pointercancel',ev=>end(ev,true));
  node.addEventListener('lostpointercapture',ev=>{if(ev.target===node)end(ev,true)});
  node.addEventListener('click',ev=>{ev.preventDefault();ev.stopPropagation()});
  node.__pvaKey=ev=>{
   const dirs={ArrowLeft:[-3,0],ArrowRight:[3,0],ArrowUp:[0,-3],ArrowDown:[0,3]};
   if(!dirs[ev.key])return;ev.preventDefault();ev.stopImmediatePropagation();if(kind==='props'&&item.heldBy){const cid=item.heldBy;item.heldBy=null;node.classList.remove('pva-held-hit');node.style.removeProperty('width');node.style.removeProperty('height');updateCharImage(layer,cid)}if(e.venue==='train'&&kind==='chars'&&item.trainSeat!=null){delete item.trainSeat;const look=actorLook(item.id);if(look)node.querySelector('.pva-actor-img').src=SharedAvatar.render(look,'smile','stand')}const [dx,dy]=dirs[ev.key],p=setActorPos(e,layer,node,item,stage,kind,item.x+dx,item.y+dy);item.x=p.x;item.y=p.y;persist()
  };
 }
 // Older saved layouts may contain the same character on both amusement pages.
 // Select one canonical placement for rendering only; the save is not cleaned or rewritten.
 function amusementPlacement(e,id){if(e.venue!=='amusement')return null;
  for(const s of stageList(e.host,e.venue)){if(pageSet(e.venue,s.key)?.chars?.some(q=>q.id===id))return s.key}
  return null
 }
 function renderPage(e,stageRec){
  const {node:stage,key}=stageRec;let layer=e.layers.get(stage);
  if(e.venue==='amusement'){
   const existing=[...stage.querySelectorAll(':scope > .pva-layer')];
   if(!layer?.isConnected||layer.parentNode!==stage)layer=existing[0]||null;
   for(const old of existing)if(old!==layer)old.remove();
  }
  if(!layer||!layer.isConnected){layer=html('div','pva-layer');layer.dataset.page=key;layer.dataset.venue=e.venue;layer.setAttribute('aria-label','꺼내 놓은 캐릭터와 소품');stage.append(layer)}
  e.layers.set(stage,layer);
  layer.replaceChildren();
  const p=pageSet(e.venue,key);if(!p)return;pvaPreparePlacedToys(e,p);
  const chars=new Map(slotList().map(c=>[c.id,c])),props=new Map(propList(e.venue).map(c=>[c.id,c]));
  for(const kind of ['chars','props']){
   const list=kind==='chars'?chars:props,items=Array.isArray(p[kind])?p[kind]:[];
   const shown=new Set();
   for(const item of items){
    const data=list.get(item.id);if(!data||shown.has(item.id)||(kind==='chars'&&(shown.size>=e.maxChars||(e.venue==='amusement'&&amusementPlacement(e,item.id)!==key))))continue;shown.add(item.id);
    const n=html('button','pva-actor '+(kind==='chars'?'pva-character':'pva-prop'));n.type='button';n.dataset.actorId=item.id;n.dataset.actorKind=kind;
    n.setAttribute('aria-label',data.name+' 움직이기');n.title=data.name;
    const im=html('img','pva-actor-img');
    const held=kind==='chars'?heldFor(p,item.id):null,heldSpec=getSpec(held?.id);
    im.src=e.venue==='train'&&kind==='chars'&&item.trainSeat!=null?SharedAvatar.render(data.o,'smile','sit'):held&&HeldObjectMotion.resolve(data.o,heldSpec)?SharedAvatar.render(HeldObjectMotion.look(data.o,heldSpec),'smile','stand'):data.src;
    im.alt=data.name;im.draggable=false;if(pvaAttractionMotion(e,kind)){const dress=html('span','commonAvatar');im.classList.add('wCommonBody');n.dataset.dragDirection=item.direction||'down';const look=pvaAttractionLook(e,layer,item);if(look&&item.direction)im.src=SharedAvatar.render(look,'smile','stand',false,item.direction)||im.src;dress.append(im);n.append(html('span','pva-shadow'),dress)}else n.append(html('span','pva-shadow'),im);layer.append(n);
    if(kind==='props'&&item.heldBy&&placeHeldHit(layer,n,item)){n.setAttribute('aria-label',data.name+' 손에서 내려놓기');}
    else setActorPos(e,layer,n,item,stage,kind);dragActor(e,layer,n,item,stage,kind)
   }
  }
 }
 function refresh(e){
  if(!e.host.isConnected)return;
  if(e.venue==='amusement'&&e.dragging){e.refreshPending=true;return}
  e.refreshPending=false;
  for(const s of stageList(e.host,e.venue))renderPage(e,s);
  updateToolbar(e)
 }
 function updateToolbar(e){
  if(!e.toolbar?.isConnected)return;const ids=new Set(slotList().map(x=>x.id));const c=allPlaced(e.venue,'chars').filter(o=>ids.has(o.id)).map(o=>o.id);
  e.toolbar.querySelector('.pva-char-button').querySelector('small').textContent=Math.min(e.maxChars,new Set(c).size)+'/'+e.maxChars;
 }
 function showNotice(e,message){if(e.picker){e.picker.querySelector('.pva-pick-status').textContent=message}}
 async function moveOrToggle(e,kind,id){
  const active=activeStage(e);if(!active)return;
  const list=kind==='chars'?slotList():propList(e.venue);const data=list.find(o=>o.id===id);if(!data||e.busy||!e.picker)return;
  const placed=allPlaced(e.venue,kind),canonical=kind==='chars'?amusementPlacement(e,id):null,prev=placed.find(o=>o.id===id&&(!canonical||o.page===canonical));
  const here=prev?.page===active.key;const finite=kind==='props'&&data.finite;
  // Only preload the toy actually selected, never the full catalogue at startup.
  // No inventory or placement changes occur until the existing transaction below.
  const toy=kind==='props'&&!here?getSpec(id):null;
  if(HeldObjectMotion.isToy(toy)&&!pvaToyReady(toy)){
   const picker=e.picker;e.busy=true;showNotice(e,'소품 준비 중…');
   try{await pvaPrepareToy(toy)}finally{e.busy=false}
   if(!e.host.isConnected||e.picker!==picker||activeStage(e)?.key!==active.key)return;
  }
  if(kind==='chars'&&!prev&&new Set(placed.filter(o=>list.some(x=>x.id===o.id)).map(o=>o.id)).size>=e.maxChars){showNotice(e,'한 장소에는 친구 '+e.maxChars+'명까지 놀 수 있어요.');return}
  // A finite consumable charge and its physical scene object stay in one synchronous save.
  const dst=here?null:pageSet(e.venue,active.key,true);if(!here&&!dst)return;
  e.busy=true;
  try{
   if(finite&&!prev){if(!stock()?.take(id)){drawPicker(e);showNotice(e,'남은 재고가 없어요.');return}}
   if(finite&&here&&prev.stockPaid){if(!stock()?.put(id)){showNotice(e,'소품을 보관하지 못했어요. 다시 눌러 주세요.');return}}
   // Carry the currently held physical object when the friend is moved to another page.
   const transfers=[];
   if(kind==='chars'&&prev){const oldPage=pageSet(e.venue,prev.page);if(oldPage){if(here)releaseHeld(oldPage,id);else{for(const q of oldPage.props||[])if(q.heldBy===id)transfers.push(q);oldPage.props=(oldPage.props||[]).filter(q=>!transfers.includes(q))}}
    if(e.venue==='amusement')for(const [key,p] of pageRecords(e.venue))if(key!==prev.page&&p.chars?.some(q=>q.id===id))releaseHeld(p,id);
   }
   // Each physical object exists at most once across this venue's pages.
   for(const [,p] of pageRecords(e.venue)){if(Array.isArray(p[kind]))p[kind]=p[kind].filter(o=>o.id!==id)}
   if(!here){const spot=newPos(e,active.node,kind,dst[kind].length);const next={id,x:spot.x,y:spot.y};if(finite)next.stockPaid=prev?!!prev.stockPaid:true;dst[kind].push(next);if(kind==='chars')for(const q of transfers){q.x=spot.x;q.y=spot.y;dst.props.push(q)}}
   persist();refresh(e);closePicker(e)
  }finally{e.busy=false}
 }
 function closePicker(e){if(!e.picker)return;const mode=e.mode;e.picker.remove();e.picker=null;e.mode=null;e.toolbar?.querySelector(mode==='chars'?'.pva-char-button':'.pva-prop-button')?.focus()}
 function drawPicker(e){
  if(!e.picker)return;
  const p=e.picker.querySelector('.pva-grid'),kind=e.mode,active=activeStage(e);if(!p||!active)return;
  p.replaceChildren();const list=kind==='chars'?slotList():propList(e.venue),placed=allPlaced(e.venue,kind);
  const count=new Set(placed.filter(o=>list.some(x=>x.id===o.id)).map(o=>o.id)).size;
  for(const data of list){
   const canonical=kind==='chars'?amusementPlacement(e,data.id):null,item=placed.find(o=>o.id===data.id&&(!canonical||o.page===canonical)),here=item?.page===active.key,locked=kind==='chars'&&!item&&count>=e.maxChars;
   const b=button('','pva-option',()=>moveOrToggle(e,kind,data.id));b.dataset.pickId=data.id;
   b.setAttribute('aria-label',data.name+' '+(here?'보관':item?'이리로 이동':'꺼내기'));b.setAttribute('aria-pressed',String(here));b.disabled=locked;
   const im=html('img');im.src=data.src;im.alt='';im.draggable=false;
   b.append(im,html('strong','',data.name),html('small','',here?'보관하기':item?'이리로 이동':locked?'자리 없음':data.finite?'꺼내기 · 재고 '+data.count:'꺼내기'));p.append(b)
  }
  if(!list.length)p.append(html('p','pva-empty',kind==='chars'?'캐릭터 꾸미기에서 먼저 친구를 만들어 주세요.':'보유한 소품이 아직 없어요. 캡슐 뽑기에서 모아 보세요.'));
  const label=e.picker.querySelector('.pva-pick-count');label.textContent=kind==='chars'?'친구 '+Math.min(count,e.maxChars)+' / '+e.maxChars+'명':'보유 소품 '+list.length+'개'
 }
 function openPicker(e,kind){
  if(e.picker)closePicker(e);
  e.mode=kind;const p=html('section','pva-picker');p.setAttribute('role','dialog');p.setAttribute('aria-modal','true');
  const card=html('div','pva-card'),header=html('header','pva-picker-head');
  const title=html('h2','',kind==='chars'?'캐릭터 꺼내기':'소품 꺼내기'),close=button('닫기','pva-close',()=>closePicker(e));header.append(title,close);
  card.append(header,html('p','pva-pick-count'),html('div','pva-grid'),html('p','pva-pick-status','원하는 친구나 소품을 눌러 꺼내고, 다시 누르면 보관해요.'));
  p.append(card);const openedAt=performance.now();p.addEventListener('click',ev=>{if(ev.target===p&&(e.venue!=='amusement'||performance.now()-openedAt>350))closePicker(e)});e.picker=p;e.host.append(p);drawPicker(e);close.focus()
 }
 // A native click can be suppressed immediately after touch-drag/consumption
 // on a compact mobile screen. Handle a genuine toolbar tap on pointer up
 // while keeping drag-to-pouch and the keyboard/mouse click path separate.
 function amusementToolTap(e,node,kind){
  let down=null;
  node.addEventListener('pointerdown',ev=>{if(ev.pointerType==='touch'&&ev.isPrimary){down={id:ev.pointerId,x:ev.clientX,y:ev.clientY};ev.stopPropagation()}});
  node.addEventListener('pointercancel',()=>{down=null});
  node.addEventListener('pointerup',ev=>{
   const d=down;down=null;if(!d||d.id!==ev.pointerId||Math.hypot(ev.clientX-d.x,ev.clientY-d.y)>12)return;
   const r=node.getBoundingClientRect();if(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom)return;
   ev.stopPropagation();
   // Native click normally opens the picker. If a preceding drag suppresses
   // that click, a short fallback opens it after pointer dispatch completes.
   setTimeout(()=>{if(node.isConnected&&!e.picker)openPicker(e,kind)},90)
  });
 }
 function makeToolbar(e){
  const t=html('div','pva-toolbar');
  const c=button('','pva-tool pva-char-button',()=>openPicker(e,'chars'));c.setAttribute('aria-label','캐릭터 꺼내기');c.append(html('span','pva-tool-symbol','☺'),html('span','','캐릭터 꺼내기'),html('small','','0/'+e.maxChars));
  const p=button('','pva-tool pva-prop-button',()=>openPicker(e,'props'));p.setAttribute('aria-label','소품 꺼내기');p.append(html('span','pva-tool-symbol','✦'),html('span','','소품 꺼내기'));
  if(e.venue==='amusement'){amusementToolTap(e,c,'chars');amusementToolTap(e,p,'props')}
  t.append(c);if(e.venue==='capsule'){const b=button('','pva-tool pva-capsule-book',()=>CapsuleGacha.openBook());b.setAttribute('aria-label','수집 도감');b.title='수집 도감';b.append(html('span','pva-tool-symbol','📖'));t.append(b)}t.append(p);e.toolbar=t;
  e.host.append(t);updateToolbar(e)
 }
 function reconcile(e){
  if(!e.host.isConnected){detach(e.host);return}
  if(!e.toolbar?.isConnected){e.picker=null;e.mode=null;makeToolbar(e)}
  const stages=stageList(e.host,e.venue),keys=new Set(stages.map(s=>s.node));
  for(const [stage] of e.layers)if(!keys.has(stage))e.layers.delete(stage);
  for(const s of stages){
   const layer=e.layers.get(s.node);
   if(e.venue==='amusement'&&layer?.isConnected)for(const old of s.node.querySelectorAll(':scope > .pva-layer'))if(old!==layer)old.remove();
   if(!layer?.isConnected||layer.parentNode!==s.node)renderPage(e,s)
  }
  const active=activeStage(e)?.key;if(active!==e.activeKey){e.activeKey=active;if(e.picker)closePicker(e);if(e.venue==='amusement'&&active!=null){const current=stages.find(s=>s.key===active);if(current)renderPage(e,current);updateToolbar(e)}}
 }
 function attach(host,venue,options={}){
  if(!host||!validVenues.has(venue))return false;
  let e=entries.get(host);if(e){reconcile(e);return true}
  e={host,venue,maxChars:Math.max(1,Math.min(MAX,Math.floor(Number(options.maxChars)||MAX))),layers:new Map(),toolbar:null,picker:null,mode:null,activeKey:null,observer:null};entries.set(host,e);live.add(e);host.classList.add('pva-venue','pva-'+venue);
  reconcile(e);
  e.observer=new MutationObserver(()=>reconcile(e));e.observer.observe(host,{childList:true,subtree:true,attributes:true,attributeFilter:['inert','aria-hidden','hidden','data-page']});
  return true
 }
 function detach(host){const e=entries.get(host);if(!e)return;e.observer?.disconnect();e.picker?.remove();e.toolbar?.remove();e.layers.forEach(l=>l.remove());live.delete(e);entries.delete(host);host.classList.remove('pva-venue','pva-'+e.venue)}
 // Removed overlays are garbage collected; arcade's persistent hidden overlay stays attached.
 const HOST_IDS={'capsuleRoom':'capsule','starlightArcade':'arcade','starlight-zoo':'zoo','starlightAmusement':'amusement'};
 const scan=()=>{for(const e of live)if(!e.host.isConnected)detach(e.host);for(const [id,v] of Object.entries(HOST_IDS)){const h=document.getElementById(id);if(h&&!entries.has(h))attach(h,v)}};
 const bodyWatch=new MutationObserver(scan);
 const watch=()=>{if(document.body){bodyWatch.observe(document.body,{childList:true});scan()}};
 if(document.body)watch();else document.addEventListener('DOMContentLoaded',watch,{once:true});
 // Register this before venue handlers. Picker interaction must never change the page or close the venue.
 document.addEventListener('keydown',ev=>{
  const actor=ev.target?.closest?.('.pva-actor');if(actor&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(ev.key)){actor.__pvaKey?.(ev);return}
  const e=[...live].find(e=>e.picker?.isConnected&&!e.host.hidden);if(!e)return;
  if(ev.key==='Escape'){ev.preventDefault();ev.stopImmediatePropagation();closePicker(e);return}
  if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(ev.key)){ev.stopImmediatePropagation();return}
  if(ev.key==='Tab'){const all=[...e.picker.querySelectorAll('button:not([disabled])')];if(!all.length)return;
   if(ev.shiftKey&&document.activeElement===all[0]){ev.preventDefault();all.at(-1).focus()}else if(!ev.shiftKey&&document.activeElement===all.at(-1)){ev.preventDefault();all[0].focus()}ev.stopImmediatePropagation();
  }
 },true);
 return {attach,detach,refresh:host=>{const e=entries.get(host);if(e)refresh(e)}}
})();
