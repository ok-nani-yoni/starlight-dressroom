'use strict';
/* Direct physical try-on, volatile stock/trial state. Only confirm uses durable purchase API. */
const ShopTrial=(()=>{
 const folder='assets/room-layered/winter/folded/';
 const groups=['cream','blue','uniform','hoodie','star'];
 const item=(key,value,group)=>({parts:{[key]:value},reward:'part:'+key+':'+value,group,fold:value});
 const uniform={parts:{top:'uniform',bottom:'skirt_uniform'},rewards:{top:'venue:school_uniform',bottom:'venue:school_uniform'},group:'uniform',fold:'uniform'};
 const pair=(top,bottom,group)=>({parts:{top,bottom},rewards:{top:'part:top:'+top,bottom:'part:bottom:'+bottom},group,fold:top});
 const whitePair=pair('white','shorts_white','white'),creamPair=pair('cream','overalls','cream'),bluePair=pair('blue','shorts','blue'),hoodiePair=pair('hoodie','shorts_hoodie','hoodie'),starPair=pair('star','skirt_star','star');
 const items={
 garment_white:whitePair,garment_shorts_white:whitePair,
 garment_cream:creamPair,garment_overalls:creamPair,
 garment_blue:bluePair,garment_shorts:bluePair,
 garment_uniform:uniform,garment_skirt_uniform:uniform,
 garment_hoodie:hoodiePair,garment_shorts_hoodie:hoodiePair,
 garment_star:starPair,garment_skirt_star:starPair,
 leftfold0:item('top','white','white'),leftfold1:item('top','cream','cream'),leftfold2:item('top','blue','blue'),
 lowerfold0:{parts:{top:'uniform'},reward:'venue:school_uniform',group:'uniform',fold:'uniform'},lowerfold1:item('top','hoodie','hoodie'),lowerfold2:item('top','star','star')
 };
 let stage=null,art=null,layer=null,manifest=null,kind=null,drag=null,receipt=null,seq=0,cart=new Map(),trials=new Map(),floorItems=[],taken=new Set(),day=-1,rotationTimer=null;
 const canon=id=>WCHALIAS[id]||id;
 const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n};
 const unit=id=>id.startsWith('garment_')&&items[id]?'rack_'+items[id].group:id;
 const sku=it=>Object.entries(it.parts).map(([k,v])=>k+':'+v).sort().join('|');
 const partReward=(it,key)=>it.rewards?.[key]||it.reward||null;
 const itemRewards=it=>[...new Set(Object.keys(it.parts).map(k=>partReward(it,k)).filter(Boolean))];
 const foldSrc=it=>{const v=it.fold||Object.values(it.parts)[0];return v==='school_blazer'||v==='school_slacks'?'assets/shop-trial/'+v+'.svg':folder+v+'.png'};
 const isReady=()=>!!layer?.isConnected;
 const warmImages=new Map();
 function warm(){for(const value of [...new Set([...Object.values(items).flatMap(i=>Object.values(i.parts)),'school_blazer','school_slacks'])]){const src=foldSrc({parts:{top:value}});if(!warmImages.has(src)){const im=new Image();im.src=src;warmImages.set(src,im)}}}
 function stockDay(){return Math.floor((Date.now()+9*3600000)/86400000)}
 function omitted(date=Date.now()){return groups[Math.floor((Number(date)+9*3600000)/86400000)%groups.length]}
 function row(cid){return trials.get(canon(cid))||{}}
 function look(cid,base){if(!base)return base;const t=row(cid);return {...base,...(t.top||t.bottom?{dress:'off'}:{}),...Object.fromEntries(Object.entries(t).map(([key,slot])=>[key,slot.value]))}}
 function validReward(id){return id&&CapsuleGacha.catalog().find(p=>p.id===id)}
 function pending(){const ids=new Set(cart.keys());for(const t of trials.values())for(const v of Object.values(t))if(v.reward)ids.add(v.reward);return [...ids].filter(id=>validReward(id)&&!CapsuleGacha.isOwnedReward(id))}
 function mount(s,h,m,k){
   if(!s||!h)return;warm();
   if(stage===s&&art===h&&kind===k&&isReady()){if(!drag&&day!==stockDay()){day=stockDay();draw()}return}
   cancel();layer?.remove();stage=s;art=h;manifest=m;kind=k;day=stockDay();
   layer=el('div','shopTrialLayer');layer.id='shopTrialLayer';stage.append(layer);draw();if(!rotationTimer)rotationTimer=setInterval(()=>{if(isReady()&&!drag&&stockDay()!==day){day=stockDay();draw()}},30000);
 }
 function appendFoldArt(parent,it){
   const bundled=Object.keys(it.parts).length>1&&it.bundle===true;
   const target=bundled?el('div','shopTrialFoldStack'):parent;
   if(bundled)parent.append(target);
   const entries=Object.entries(it.parts);if(bundled)entries.reverse(); // trousers beneath folded top
   for(const [key,value] of entries){
     const im=el('img');im.src=foldSrc({parts:{[key]:value}});im.alt='';im.draggable=false;im.dataset.foldKey=key;
     im.onerror=()=>{im.onerror=null;im.src=folder+'white.png'};target.append(im);
   }
 }
 function draw(){
   if(!isReady()||drag)return;
   layer.replaceChildren();
   for(const p of manifest.layouts[kind].layers){
     const it=items[p.id];if(!it)continue;
     const visible=it.group!==omitted()&&!taken.has(unit(p.id));const im=art.querySelector('[data-id="'+p.id+'"]');if(im)im.hidden=!visible;
     if(!visible)continue;
     const n=el('button','shopTrialHit');n.type='button';n.dataset.stock=p.id;n.dataset.sku=sku(it);n.setAttribute('aria-label',(Object.keys(it.parts).map(k=>SharedAvatar.choices[k].find(q=>q[0]===it.parts[k])?.[1]||it.parts[k]).join(' + '))+' 입어보기');
     Object.assign(n.style,{left:p.x+'%',top:p.y+'%',width:p.w+'%',height:p.h+'%',zIndex:String(p.z)});layer.append(n);
     n.addEventListener('pointerdown',e=>start(e,{...it,stock:true,unit:unit(p.id)},n,im));
     // Preserve native hotspot behavior for true rack taps; drag is the try-on action.
   }
   for(const f of floorItems){
     const bundled=f.bundle===true&&Object.keys(f.parts).length>1;
     const n=el('button','shopTrialFloor'+(bundled?' shopTrialFloorSet':''));n.type='button';n.dataset.floor=f.id;if(bundled)n.dataset.bundle='true';n.setAttribute('aria-label',(bundled?'접힌 옷 한 세트 ':'접힌 옷 ')+Object.values(f.parts).join(' + '));n.style.left=f.x+'%';n.style.top=f.y+'%';if(f.fresh){n.classList.add('drop');n.style.setProperty('--fall',-(f.fallPx||40)+'px');f.fresh=false}appendFoldArt(n,f);layer.append(n);n.addEventListener('pointerdown',e=>start(e,f,n,null));
   }
 }
 function point(e){const r=stage.getBoundingClientRect();return {x:100*(e.clientX-r.left)/r.width,y:100*(e.clientY-r.top)/r.height}}
 function start(e,it,n,source){
   if(drag||!isReady()||!e.isPrimary||(e.pointerType==='mouse'&&e.button!==0))return;
   e.preventDefault();e.stopPropagation();const p=point(e),ghost=el('div','shopTrialGhost'+(Object.keys(it.parts).length>1?' shopTrialGhostSet':'')+(it.bundle?' shopTrialGhostBundle':''));
   appendFoldArt(ghost,it);
   stage.append(ghost);n.style.opacity='0';
   // Hide all artwork belonging to the physical hanger set at pointerdown,
   // not only the piece under the pointer. The hidden attribute removes the
   // actual independent artwork; preserve previous state for cancellation.
   const sources=it.stock?[...art.querySelectorAll('.shopLayer[data-id]')].filter(im=>items[im.dataset.id]&&unit(im.dataset.id)===it.unit).map(im=>({im,hidden:im.hidden,visibility:im.style.visibility})):[];
   for(const q of sources){q.im.hidden=true;q.im.style.visibility='hidden';q.im.dataset.trialInHand='true'}
   drag={it,n,sources,ghost,id:e.pointerId,p};moveGhost(p);try{n.setPointerCapture(e.pointerId)}catch(_){}
   window.addEventListener('pointermove',move,{passive:false});window.addEventListener('pointerup',drop);window.addEventListener('pointercancel',cancel);window.addEventListener('blur',cancel);
 }
 function moveGhost(p){if(drag){drag.ghost.style.left=p.x+'%';drag.ghost.style.top=p.y+'%'}}
 function move(e){if(!drag||e.pointerId!==drag.id)return;e.preventDefault();moveGhost(point(e))}
 function cancel(){if(!drag)return;const d=drag;drag=null;d.n.style.opacity='';for(const q of d.sources||[]){q.im.hidden=q.hidden;q.im.style.visibility=q.visibility;delete q.im.dataset.trialInHand}d.ghost.remove();try{d.n.releasePointerCapture(d.id)}catch(_){}window.removeEventListener('pointermove',move);window.removeEventListener('pointerup',drop);window.removeEventListener('pointercancel',cancel);window.removeEventListener('blur',cancel)}
 function charAt(e){for(const n of [...stage.querySelectorAll('#wChars .wChar')].reverse()){
   const r=n.getBoundingClientRect();if(!r.width||!r.height)continue;const x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
   const cid=canon(n.dataset.wc),base=sharedLook(cid);if(base?.created&&x>.18&&x<.82&&y>.40&&y<.92)return {n,cid,base}
 }return null}
 function cashierAt(e){const r=stage.querySelector('.shopClerkHit')?.getBoundingClientRect();const c=art.querySelector('[data-id=counter]')?.getBoundingClientRect();return [r,c].some(q=>q&&e.clientX>=q.left&&e.clientX<=q.right&&e.clientY>=q.top&&e.clientY<=q.bottom)}
 function take(it){if(it.stock)taken.add(it.unit);else floorItems=floorItems.filter(f=>f.id!==it.id)}
 function addFloor(it,p){
   if(!Object.keys(it.parts).length)return;
   floorItems.push({...it,id:'fold'+(++seq),stock:false,fresh:true,fallPx:p.fallPx,x:Math.max(6,Math.min(94,p.x)),y:Math.max(kind==='portrait'?85:73,Math.min(95,p.y))});}
 function fit(it,target){
   const {cid,base,n}=target,old=row(cid),next={...old},p=stage.getBoundingClientRect(),r=n.getBoundingClientRect();
   const bound={x:100*(r.left+r.width/2-p.left)/p.width,y:100*(r.bottom-p.top)/p.height};
   // Drop next to the full character hit rectangle, not under the invisible body hitbox.
   const isSet=Object.keys(it.parts).length>1;const fw=kind==='portrait'?(isSet?14:12):(isSet?6.5:5),off=r.width/p.width*50+fw/2+1.1;
   const safeMin=Math.max(fw/2+1,100*(0-p.left)/p.width+fw/2+1),safeMax=Math.min(100-fw/2-1,100*(innerWidth-p.left)/p.width-fw/2-1);
   const floorPoint=i=>{let x=bound.x+(i%2?off:-off);if(x<safeMin||x>safeMax)x=bound.x+(i%2?-off:off);return {x:Math.max(safeMin,Math.min(safeMax,x)),y:Math.min(95,bound.y+(i>1?2:0)),fallPx:r.height*.38}};
   const entries=Object.entries(it.parts);
   if(!entries.some(([key,value])=>(old[key]?.value||base[key])!==value))return false;
   // A hanger outfit is one physical set. Capture both effective previous
   // components (even if one matches) and preserve their own purchase IDs.
   // A shelf's single-piece item retains the original one-piece behavior.
   const removedParts={},removedRewards={};
   for(const [key,value] of entries){
     const prior=old[key]||{value:base[key],reward:null};
     if(prior.value&&prior.value!=='off'){removedParts[key]=prior.value;removedRewards[key]=prior.reward||null}
     const reward=partReward(it,key);if(value===base[key]&&!reward){delete next[key]}else next[key]={value,reward,group:it.group};
   }
   if(Object.keys(removedParts).length) addFloor({parts:removedParts,rewards:removedRewards,fold:Object.values(removedParts)[0],bundle:isSet&&Object.keys(removedParts).length>1},floorPoint(0));
   take(it);trials.set(cid,next);WORLD.refreshSeasonLooks();sfx.equip?.();return true
 }
 function drop(e){
   if(!drag||e.pointerId!==drag.id)return;
   const d=drag,p=point(e),target=charAt(e),atCounter=cashierAt(e);cancel();
   if(target){fit(d.it,target);draw();return}
   if(atCounter){const ids=itemRewards(d.it).filter(id=>validReward(id)&&!CapsuleGacha.isOwnedReward(id));if(ids.length){take(d.it);for(const id of ids)cart.set(id,d.it);draw();sfx.tap();return}}
   // Return invalid stock drags, but allow garments on the floor to be moved physically.
   if(!d.it.stock&&p.y>(kind==='portrait'?81:70)&&p.x>=0&&p.x<=100){const it=floorItems.find(f=>f.id===d.it.id);if(it){it.x=Math.max(6,Math.min(94,p.x));it.y=Math.min(95,p.y);draw()}}
 }
 function closeReceipt(){receipt?.remove();receipt=null}
 function openReceipt(){
   if(!isReady())return false;closeReceipt();
   const ids=pending(),back=el('div','shopTrialReceiptBackdrop'),box=el('section','shopTrialReceipt');box.setAttribute('role','dialog');box.setAttribute('aria-label','의상 계산');box.append(el('h2','','의상 계산'));
   if(ids.length){const list=el('div','shopTrialReceiptList');for(const id of ids){const p=validReward(id);const l=el('div','shopTrialReceiptRow');l.append(el('span','',p.name),el('b','','30코인'));list.append(l)}box.append(list,el('strong','shopTrialTotal','합계 '+ids.length*30+'코인'));}
   else box.append(el('p','','계산할 의상이 없어요.'));
   const buttons=el('div','shopTrialReceiptActions'),close=el('button','','닫기'),pay=el('button','','구매 확정');close.type=pay.type='button';close.onclick=closeReceipt;pay.disabled=!ids.length||CapsuleGacha.realBalance()<ids.length*30;
   pay.onclick=()=>{if(pay.disabled)return;pay.disabled=true;const result=CapsuleGacha.purchaseWearables(ids,30);if(result.rewards){cart.clear();closeReceipt();toast('구매 완료!');draw()}else{pay.disabled=false;toast(result.error==='insufficient'?'코인이 부족해요.':'구매하지 못했어요. 다시 시도해 주세요.')}};
   buttons.append(close,pay);box.append(buttons);back.append(box);back.addEventListener('pointerdown',e=>{if(e.target===back)closeReceipt()});document.body.append(back);receipt=back;return true
 }
 function clear(){
   cancel();closeReceipt();clearInterval(rotationTimer);rotationTimer=null;if(art)for(const id of Object.keys(items)){const n=art.querySelector('[data-id="'+id+'"]');if(n){n.hidden=false;n.style.visibility=''}}
   layer?.remove();layer=null;art=null;stage=null;manifest=null;kind=null;trials.clear();floorItems=[];taken.clear();cart.clear();day=-1;
 }
 return {mount,clear,look,openReceipt,omitted,pending,warm,get active(){return isReady()}};
})();
