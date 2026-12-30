'use strict';
/* Haunted house — existing earned game coins and shared actor inventory.
   All visuals are independent WebP layers and are loaded only on entrance. */
const StarlightHauntedHouse=(()=>{
 const DEFAULT_FEE=2,ROOT='assets/haunted-house/',files=['wall','floor','ghost-cream','ghost-lavender','lantern','clock','pumpkin','mirror','chest','bat','bat-flap','monster-walk','zombie-walk','door'];
 let active=null,assetPromise=null;
 const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n};
 const button=(text,cls,fn)=>{const b=el('button',cls,text);b.type='button';b.addEventListener('click',fn);return b};
 const src=id=>ROOT+id+'.webp';
 function image(id){const i=el('img');i.alt='';i.draggable=false;i.src=src(id);return i}
 function preload(){
  if(!assetPromise){assetPromise=Promise.all(files.map(id=>{const im=image(id);return im.decode?im.decode():new Promise((ok,no)=>{im.onload=ok;im.onerror=no})})).catch(e=>{assetPromise=null;throw e})}
  return assetPromise;
 }
 const state=()=>{try{return typeof S!=='undefined'?S:window.__STARLIGHT__?.getState?.()}catch(_){return null}};
 function balance(){const s=state();return Math.max(0,Math.floor(Number(s?.admin?(s.coinsReal??s.coins):s?.coins)||0))}
 function alertWallet(){try{if(typeof renderWallet==='function')renderWallet();for(const id of ['wCoins','wMapCoins']){const e=document.getElementById(id);if(e)e.textContent=typeof coinText==='function'?coinText():balance()}}catch(_){}}
 function transact(fee){
  const s=state();if(!s||balance()<fee||typeof save!=='function')return null;
  const key=s.admin?'coinsReal':'coins',old=s[key],next=balance()-fee;s[key]=next;
  try{
   save();
   // The current save() swallows localStorage failures. Verify when the game's store is visible.
   if(typeof store!=='undefined'&&typeof KEY!=='undefined'){
    const persisted=JSON.parse(store.getItem(KEY)||'null');
    if(!persisted||persisted[key]!==next)throw Error('coin save');
   }
  }catch(_){s[key]=old;try{save()}catch(_){};return null}
  alertWallet();return ()=>{s[key]=old;try{save()}catch(_){};alertWallet()};
 }
 function sound(name){try{if(typeof sfx!=='undefined')sfx[name]?.()}catch(_){}}
 function inertExterior(a,on){
  const parent=a.exterior;
  if(!parent?.isConnected)return;
  if(on){a.wasInert=parent.inert;a.wasHidden=parent.getAttribute('aria-hidden');parent.inert=true;parent.setAttribute('aria-hidden','true');parent.classList.add('hauntedExteriorPaused')}
  else {parent.inert=!!a.wasInert;if(a.wasHidden===null)parent.removeAttribute('aria-hidden');else parent.setAttribute('aria-hidden',a.wasHidden);parent.classList.remove('hauntedExteriorPaused')}
 }
 function close(){
  const a=active;if(!a)return false;active=null;
  if(a.room){try{window.PlayVenueActors?.detach(a.room)}catch(_){};a.room.remove()}
  a.popup?.remove();inertExterior(a,false);
  document.removeEventListener('keydown',handleKey,true);
  try{a.onExit?.()}catch(e){console.error(e)}
  if(a.focus?.isConnected&&!a.focus.closest('[inert]'))a.focus.focus({preventScroll:true});
  return true;
 }
 function handleKey(ev){
  const a=active;if(!a)return;
  const modal=a.popup;if(a.room?.querySelector('.pva-picker'))return; // shared picker owns Esc and arrow navigation.
  if(ev.key==='Escape'){ev.preventDefault();ev.stopImmediatePropagation();close();return}
  if(ev.key==='Tab'){
   const host=modal||a.room;if(!host||!host.isConnected)return;
   const all=[...host.querySelectorAll('button:not([disabled])')].filter(b=>!b.hidden&&b.getClientRects().length);
   if(!all.length)return;
   if(ev.shiftKey&&(document.activeElement===all[0]||!host.contains(document.activeElement))){ev.preventDefault();all.at(-1).focus()}
   else if(!ev.shiftKey&&(document.activeElement===all.at(-1)||!host.contains(document.activeElement))){ev.preventDefault();all[0].focus()}
  }
 }
 function react(stage,n,text,variant=''){
  if(!n.isConnected)return;
  n.classList.remove('hauntedReact');void n.offsetWidth;n.classList.add('hauntedReact');
  const old=stage.querySelector('.hauntedSpeech');old?.remove();
  const b=el('span','hauntedSpeech',text);
  const r=stage.getBoundingClientRect(),q=(n.classList.contains('hauntedWanderingGhost')?n.querySelector('img'):n).getBoundingClientRect();
  b.style.left=Math.max(10,Math.min(90,(q.left+q.width*.5-r.left)/r.width*100))+'%';
  b.style.top=Math.max(9,(q.top-r.top)/r.height*100)+'%';stage.append(b);
  setTimeout(()=>b.remove(),1350);setTimeout(()=>n.classList.remove('hauntedReact'),750);sound(variant==='lantern'?'tap':'open');
 }
 function art(stage,id,cls,label,text){
  const n=button('',cls,()=>react(stage,n,text,id));n.setAttribute('aria-label',label);n.append(image(id));stage.append(n);return n;
 }
 function createRoom(a){
  if(!window.PlayVenueActors?.attach)throw Error('shared venue unavailable');
  const room=el('section','hauntedHouse');room.id='starlightHauntedHouse';room.setAttribute('role','dialog');room.setAttribute('aria-modal','true');room.setAttribute('aria-label','유령의 집');
  const stage=el('div','hauntedStage');stage.dataset.page='main';stage.setAttribute('aria-label','유령의 집 놀이 공간');
  const wall=image('wall');wall.className='hauntedWall';const floor=image('floor');floor.className='hauntedFloor';stage.append(wall,floor);
  // Atmospheric effects and movable objects have their own rendered planes.
  stage.append(el('div','hauntedAtmosphere'),el('div','hauntedStars'));
  const lamp=art(stage,'lantern','hauntedObject hauntedLantern','벽 조명','반짝!');const glow=el('span','hauntedLightGlow');lamp.append(glow);
  lamp.addEventListener('click',()=>lamp.classList.toggle('hauntedLampOff'));
  const door=button('','hauntedObject hauntedDoor',close);door.setAttribute('aria-label','문을 열고 나가기');door.append(image('door'));stage.append(door);
  art(stage,'clock','hauntedObject hauntedClock','마법 시계','똑딱, 똑딱!');
  art(stage,'mirror','hauntedObject hauntedMirror','마법 거울','나랑 눈이 마주쳤어!');
  art(stage,'pumpkin','hauntedObject hauntedPumpkin','웃는 호박','안녕!');
  art(stage,'chest','hauntedObject hauntedChest','신기한 상자','뭐가 들어 있을까?');
  const bat=art(stage,'bat','hauntedCreature hauntedBat','작은 박쥐','팔랑팔랑!');const flap=image('bat-flap');flap.className='hauntedBatAlternate';bat.append(flap);
  const ghostA=art(stage,'ghost-cream','hauntedCreature hauntedWanderingGhost hauntedGhostCream','장막 유령','쉿… 어떤 소리지?');
  const ghostB=art(stage,'ghost-lavender','hauntedCreature hauntedWanderingGhost hauntedGhostLavender','그림자 유령','스르륵…');
  // The player taps only the currently visible drifting art, never a stale invisible hitbox.
  for(const n of [ghostA,ghostB]){n.addEventListener('pointerdown',()=>n.classList.add('hauntedGhostTouch'));for(const event of ['pointerup','pointercancel','pointerleave'])n.addEventListener(event,()=>setTimeout(()=>n.classList.remove('hauntedGhostTouch'),300))}
  // Two original costumed NPCs patrol on the floor; no collision or occlusion of player controls.
  for(const [kind,label] of [['monster','바느질 괴물 친구'],['zombie','좀비 친구']]){
   const n=el('div','hauntedNpc hauntedNpc-'+kind);n.setAttribute('role','img');n.setAttribute('aria-label',label);const sprite=el('span','hauntedNpcSprite');sprite.style.backgroundImage='url("'+src(kind+'-walk')+'")';n.append(sprite);stage.append(n)
  }
  const header=el('header','hauntedHeader'),out=button('‹ 나가기','hauntedExit',close),title=el('h2','','유령의 집'),coins=el('span','hauntedCoins','◉ '+balance());coins.setAttribute('aria-label','남은 코인 '+balance());header.append(out,title,coins);
  room.append(stage,header);return {room,out,coins};
 }
 async function enter(a){
  if(active!==a||a.entering||a.room)return;
  if(balance()<a.fee){a.status.textContent='코인이 부족해요. 오락실에서 코인을 모아 보세요!';a.confirm.disabled=true;return}
  a.entering=true;a.confirm.disabled=true;a.status.textContent='유령의 집을 준비하고 있어요…';
  try{
   await preload();
   if(active!==a)return;
   if(balance()<a.fee){a.status.textContent='코인이 부족해요.';return}
   const {room,out,coins}=createRoom(a); // construct first; no fee for an art/module failure
   document.body.append(room);
   let attached=false;try{attached=window.PlayVenueActors.attach(room,'haunted',{maxChars:4})}catch(_){}
   if(!attached){room.remove();throw Error('shared stage')}
   const undo=transact(a.fee);
   if(!undo){window.PlayVenueActors.detach(room);room.remove();a.status.textContent='입장료를 결제하지 못했어요. 다시 시도해 주세요.';return}
   try{a.room=room;coins.textContent='◉ '+balance();coins.setAttribute('aria-label','남은 코인 '+balance());a.popup.remove();a.popup=null;sound('coin');out.focus()}
   catch(e){undo();window.PlayVenueActors.detach(room);room.remove();a.room=null;throw e}
  }catch(e){if(active===a&&a.status?.isConnected)a.status.textContent='유령의 집을 준비하지 못했어요. 다시 눌러 주세요.';console.error('haunted-house',e)}
  finally{if(active===a){a.entering=false;if(a.confirm?.isConnected)a.confirm.disabled=balance()<a.fee}}
 }
 function open(opts={}){
  if(active)return false;
  const fee=Number.isFinite(opts.fee)?Math.max(1,Math.min(999,Math.floor(opts.fee))):DEFAULT_FEE;
  const a={fee,onExit:typeof opts.onExit==='function'?opts.onExit:null,focus:document.activeElement,exterior:document.getElementById('starlightAmusement'),popup:null,room:null,entering:false};active=a;inertExterior(a,true);
  const popup=el('section','hauntedPayment');popup.id='hauntedPayment';popup.setAttribute('role','dialog');popup.setAttribute('aria-modal','true');popup.setAttribute('aria-label','유령의 집 입장');
  const card=el('div','hauntedPaymentCard'),badge=el('div','hauntedPaymentGhost');badge.append(image('ghost-cream'));
  const title=el('h2','','유령의 집'),desc=el('p','hauntedPrice','입장료 '+fee+'코인'),wallet=el('p','hauntedBalance','보유 '+balance()+'코인'),status=el('p','hauntedStatus',balance()<fee?'코인이 부족해요.':'');
  status.setAttribute('role','status');const actions=el('div','hauntedCardActions'),cancel=button('취소','hauntedCancel',close),confirm=button(fee+'코인 · 입장하기','hauntedConfirm',()=>enter(a));confirm.disabled=balance()<fee;
  actions.append(cancel,confirm);card.append(badge,title,desc,wallet,status,actions);popup.append(card);popup.addEventListener('click',e=>{if(e.target===popup)close()});
  document.body.append(popup);Object.assign(a,{popup,confirm,status});document.addEventListener('keydown',handleKey,true);cancel.focus();
  // Start fetching immediately but never charge until confirmation and assets are ready.
  preload().catch(()=>{});return true;
 }
 return {open,close,isOpen:()=>!!active,fee:DEFAULT_FEE,balance};
})();
