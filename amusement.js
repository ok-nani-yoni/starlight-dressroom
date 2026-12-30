'use strict';
/* STARLIGHT_AMUSEMENT_V2 — independent play scene, never spends coins or edits saves. */
const StarlightAmusement=(()=>{
 const asset='assets/amusement/';
 let host=null,leave=null,raf=0,last=0,angleWheel=0,angleCarousel=.58,friend=null,lookImg='',focusBefore=null;
 let moving={wheel:false,carousel:false},refs=null,activeRide=null,rideView=null,seatIds=[null,null,null,null],knownIds=new Set(),rosterSig='',rosterWatch=null;
 let reduced=false,activePage=0,swipe=null,suppressUntil=0,benchSeated=false,benchLookKey='';
 const PAGE_SPECS=[{id:'wheel-yard',title:'관람차 광장',background:'park-bg.webp',ride:'wheel',prop:'bench'},{id:'carousel-square',title:'회전목마 거리',background:'park-bg2.webp',ride:'carousel',prop:'candy'}];
 const $=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e};
 const btn=(label,cls,fn)=>{const b=$('button',cls,label);b.type='button';b.addEventListener('click',fn);return b};
 const art=(src,cls,alt='')=>{const i=$('img',cls);i.src=asset+src;i.alt=alt;i.draggable=false;return i};
 function gameFriends(){
   try { if(typeof S==='undefined'||typeof SharedAvatar==='undefined'||!SharedAvatar.isReady())return [];
    return Object.entries(S.commonAvatars||{}).filter(([,o])=>o?.created).map(([id,o])=>({id,look:o,name:o.name||'친구',src:SharedAvatar.render(o,'smile','sit')})).filter(o=>o.src);
   }catch(_){return []}
 }
 function setStatus(s){if(refs)refs.status.textContent=s}
 // The ride view occupies the existing saved overview page, not a duplicate
 // inventory/page. Only physically pulled actors may board; maximum four.
 const rideName=which=>which==='wheel'?'관람차':'회전목마';
 function physicalActors(){if(!refs)return [];const seen=new Set();return [...refs.pages[activePage].querySelectorAll('.pva-layer .pva-character')].map(n=>({id:n.dataset.actorId,node:n})).filter(q=>{if(!q.id||seen.has(q.id))return false;seen.add(q.id);return true})}
 function visibleMountedIds(){const ids=new Set();if(!refs)return ids;
  if(rideView==='wheel')for(const g of refs.gondolas){const n=g.querySelector('.apCabinPassenger');if(!n.hidden&&n.dataset.rider)ids.add(n.dataset.rider)}
  if(rideView==='carousel')for(const h of refs.horses){const n=h.querySelector('.apHorsePassenger');if(!n.hidden&&n.dataset.rider)ids.add(n.dataset.rider)}
  if(!rideView&&benchSeated&&!refs.benchPassenger.hidden&&refs.benchPassenger.dataset.rider)ids.add(refs.benchPassenger.dataset.rider);
  return ids
 }
 function actorLook(id){
  const base=(typeof sharedSlots==='function'?sharedSlots():S.commonAvatars)?.[id];if(!base?.created)return null;
  const data=S.world?.playVenuesV1?.amusement?.pages?.[PAGE_SPECS[activePage].id],held=data?.props?.find(q=>q.heldBy===id);
  return held&&typeof HeldObjectMotion!=='undefined'?HeldObjectMotion.look(base,WPROP[held.id]):base;
 }
 function applyRidingVisibility(){
  if(!refs)return;const ids=visibleMountedIds();
  for(const node of host.querySelectorAll('.pva-character')){const hidden=ids.has(node.dataset.actorId)&&refs.pages[activePage].contains(node);node.classList.toggle('apRiding',hidden);node.tabIndex=hidden?-1:0;if(hidden)node.setAttribute('aria-hidden','true');else node.removeAttribute('aria-hidden')}
  const data=S.world?.playVenuesV1?.amusement?.pages?.[PAGE_SPECS[activePage].id],held=new Set((data?.props||[]).filter(p=>ids.has(p.heldBy)).map(p=>p.id));
  for(const node of host.querySelectorAll('.pva-prop')){const hidden=held.has(node.dataset.actorId)&&refs.pages[activePage].contains(node);node.classList.toggle('apRiding',hidden);node.tabIndex=hidden?-1:0;if(hidden)node.setAttribute('aria-hidden','true');else node.removeAttribute('aria-hidden')}
 }
 function updateMounted(force=false){
  if(!refs)return;
  refs.horses.forEach((h,i)=>{
   const p=h.querySelector('.apHorsePassenger'),f=h.querySelector('.apHorseFarPassenger'),id=rideView==='carousel'?seatIds[i]:null;
   if(!id){p.hidden=f.hidden=true;delete h.dataset.mountKey;delete p.dataset.rider;delete f.dataset.rider;return}
   const d=h.classList.contains('lookRight')?'right':'left',k=id+'|'+d;
   if(force||h.dataset.mountKey!==k){const look=actorLook(id),images=look&&SharedAvatar.renderMounted(look,d);if(!images){p.hidden=f.hidden=true;delete p.dataset.rider;delete f.dataset.rider;return}h.dataset.mountKey=k;p.src=images.front;f.src=images.far;h.dataset.mountDirection=d}
   p.hidden=f.hidden=false;p.dataset.rider=id;f.dataset.rider=id;f.setAttribute('aria-hidden','true');
  });
 }
 function seats(){
  if(!refs)return;
  const chosen=[0,2,4,6];refs.gondolas.forEach((g,i)=>{
   const p=g.querySelector('.apCabinPassenger'),idx=chosen.indexOf(i),id=rideView==='wheel'&&idx!==-1?seatIds[idx]:null;
   p.hidden=!id;if(id){const look=actorLook(id),src=look&&SharedAvatar.render(look,'smile','sit');if(src){if(p.dataset.rider!==id||p.getAttribute('src')!==src)p.src=src;p.dataset.rider=id}else{p.hidden=true;delete p.dataset.rider}}else delete p.dataset.rider;
  });
  const p=refs.benchPassenger,look=benchSeated&&friend?actorLook(friend):null;benchLookKey=JSON.stringify(look);const src=look&&SharedAvatar.render(look,'smile','sit');p.hidden=!src;if(src){if(p.dataset.rider!==friend||p.getAttribute('src')!==src)p.src=src;p.dataset.rider=friend}else delete p.dataset.rider;
  updateMounted(true);applyRidingVisibility();
 }
 function friendsRow(){const row=$('div','apFriends'),wrap=$('div','apFriendList');row.append(wrap);return row}
 function stopMotion(which){
  if(!refs||!which)return;moving[which]=false;cancelAnimationFrame(raf);raf=0;last=0;
  const ride=refs[which+'Ride'],b=refs[which+'Button'];ride.classList.remove('is-moving');
  b.textContent='출발';b.setAttribute('aria-pressed','false');b.setAttribute('aria-label',rideName(which)+' 출발');
  const tag=ride.querySelector('.apRideTag');tag.textContent='출발';tag.setAttribute('aria-pressed','false');tag.setAttribute('aria-label',rideName(which)+' 출발');
 }
 function toggleRider(id){
  if(!rideView||!physicalActors().some(q=>q.id===id))return false;
  stopMotion(rideView);
  const at=seatIds.indexOf(id),free=seatIds.indexOf(null);
  if(at!==-1)seatIds[at]=null;else if(free!==-1)seatIds[free]=id;else return false;
  syncRoster();return true
 }
 function syncRoster(){
  if(!refs||!rideView)return;
  const ids=physicalActors().map(q=>q.id).slice(0,4),present=new Set(ids),old=seatIds.join(',');
  // Keep original slot indices. Taking a rider off must never teleport others.
  const seen=new Set();seatIds=Array.from({length:4},(_,i)=>{const id=seatIds[i];if(!id||!present.has(id)||seen.has(id))return null;seen.add(id);return id});
  for(const id of ids)if(!knownIds.has(id)&&!seatIds.includes(id)){const free=seatIds.indexOf(null);if(free!==-1)seatIds[free]=id}
  knownIds=present;if(old!==seatIds.join(',')&&moving[rideView])stopMotion(rideView);
  const looks=ids.map(actorLook),sig=JSON.stringify([rideView,ids,seatIds,looks]);
  if(sig!==rosterSig){rosterSig=sig;const wrap=refs.friends.querySelector('.apFriendList');wrap.replaceChildren();
   for(let i=0;i<ids.length;i++){const id=ids[i],look=looks[i];if(!look)continue;const seated=seatIds.includes(id),b=btn('','apFriend',()=>toggleRider(id));
    b.dataset.friend=id;b.setAttribute('aria-pressed',String(seated));b.setAttribute('aria-label',(look.name||'친구')+(seated?' 내리기':' 태우기'));const im=$('img','apFriendPortrait');im.src=SharedAvatar.render(look,'smile','stand');im.alt='';im.draggable=false;const portrait=$('span','apPortraitFrame');portrait.setAttribute('aria-hidden','true');portrait.append(im);b.append(portrait,$('span','',look.name||'친구'));wrap.append(b)}
   seats();
  }else applyRidingVisibility();
 }
 function enterRide(which){
  if(!refs||rideView||performance.now()<suppressUntil||PAGE_SPECS[activePage].ride!==which)return;
  benchSeated=false;friend=null;refs.benchButton.textContent='벤치에 앉기';activeRide=rideView=which;seatIds=[null,null,null,null];knownIds=new Set();rosterSig='';host.dataset.rideView=which;refs.back.textContent='‹ 놀이공원';refs.title.textContent='별빛 '+rideName(which);host.setAttribute('aria-label','별빛 '+rideName(which));
  refs[which+'Button'].textContent='출발';refs[which+'Button'].setAttribute('aria-label',rideName(which)+' 출발');refs[which+'Button'].setAttribute('aria-pressed','false');refs[which+'Ride'].querySelector('.apRideTag').textContent='출발';refs[which+'Ride'].querySelector('.apRideTag').setAttribute('aria-label',rideName(which)+' 출발');syncRoster();place();
 }
 function exitRide(){
  if(!refs||!rideView)return;const which=rideView;stopMotion(which);
  rideView=null;activeRide=null;seatIds=[null,null,null,null];knownIds=new Set();rosterSig='';delete host.dataset.rideView;refs.back.textContent='‹ 맵';refs.title.textContent='별빛 놀이공원';host.setAttribute('aria-label','별빛 놀이공원');
  const tag=refs[which+'Ride'].querySelector('.apRideTag');tag.textContent=rideName(which);tag.setAttribute('aria-label',rideName(which)+' 입장');tag.setAttribute('aria-pressed','false');refs.friends.querySelector('.apFriendList').replaceChildren();seats();place();tag.focus({preventScroll:true});
 }
 function rideClick(which){if(!rideView)enterRide(which)}
 function backAction(){if(rideView)exitRide();else close()}
 function spin(which){
  if(!host||rideView!==which||performance.now()<suppressUntil||PAGE_SPECS[activePage].ride!==which)return;
  if(moving[which]){stopMotion(which);setStatus(rideName(which)+'가 멈췄어요.');return}
  moving[which]=true;if(moving[which]){activeRide=which;benchSeated=false;if(refs.benchButton)refs.benchButton.textContent='벤치에 앉기';}seats();
  const name=which==='wheel'?'관람차':'회전목마';
  const b=refs[which+'Button'];
  b.textContent=moving[which]?'정지':'출발';
  b.setAttribute('aria-pressed',String(moving[which]));b.setAttribute('aria-label',name+' '+b.textContent);
  const tag=refs[which+'Ride'].querySelector('.apRideTag');if(tag){tag.textContent=moving[which]?'정지':'출발';tag.setAttribute('aria-label',name+' '+tag.textContent);tag.setAttribute('aria-pressed',String(moving[which]))}
  refs[which+'Ride'].classList.toggle('is-moving',moving[which]);
  setStatus(moving[which]?name+'가 출발해요! 즐거운 별빛 여행 ✨':name+'가 멈췄어요. 다시 타도 좋아요!');
  if(!raf && (moving.wheel||moving.carousel) && !reduced){last=0;raf=requestAnimationFrame(frame)}
  if(reduced&&moving[which]){if(which==='wheel')angleWheel+=Math.PI/3;else angleCarousel+=Math.PI/2;place()}
 }
 function place(which=null){
  if(!refs)return;
  if(!which||which==='wheel'){refs.rotor.style.transform="rotate("+angleWheel+"rad)";
  for(let i=0;i<refs.gondolas.length;i++){
   const t=angleWheel+2*Math.PI*i/refs.gondolas.length-Math.PI/2;
   const node=refs.gondolas[i];node.style.left=(50+46.5*Math.cos(t))+'%';node.style.top=(43.3+37.9*Math.sin(t))+'%';
  }}
  if(!which||which==='carousel')for(let i=0;i<refs.horses.length;i++){
   const t=angleCarousel+2*Math.PI*i/refs.horses.length,depth=Math.sin(t),x=50+32*Math.cos(t),y=83.8+6.2*depth+.75*Math.sin(t*2+i);
   const n=refs.horses[i],scale=.76+.24*(depth+1)/2;
   n.style.left=x+'%';n.style.top=y+'%';n.style.zIndex=String(depth>=0?6+Math.round(depth*2):2);n.style.setProperty('--horse-scale',scale);n.classList.toggle('lookRight',Math.sin(t)<0);
  }
  if(!which||which==='carousel')updateMounted();
  // One animated ride only moves its elements when it is running.
 }
 function frame(now){
  if(!host){raf=0;return}
  const dt=last?Math.min(.05,(now-last)/1000):0;last=now;
  if(moving.wheel&&PAGE_SPECS[activePage].ride==='wheel')angleWheel+=dt*.31;
  if(moving.carousel&&PAGE_SPECS[activePage].ride==='carousel')angleCarousel+=dt*.76;
  place(PAGE_SPECS[activePage].ride);raf=moving[PAGE_SPECS[activePage].ride]?requestAnimationFrame(frame):0;
 }
 function setPage(index){
  if(!refs||rideView)return;
  const n=Math.max(0,Math.min(PAGE_SPECS.length-1,index));refs.track.classList.remove('apDragging');refs.track.style.transform='translateX('+(-n*100)+'%)';if(n===activePage)return;
  benchSeated=false;friend=null;refs.benchButton.textContent='벤치에 앉기';activeRide=null;seats();activePage=n;host.dataset.page=PAGE_SPECS[n].id;refs.track.style.transform='translateX('+(-n*100)+'%)';
  refs.pages.forEach((p,i)=>{p.inert=i!==n;p.setAttribute('aria-hidden',String(i!==n))});
  refs.wheelButton.hidden=PAGE_SPECS[n].ride!=='wheel';refs.carouselButton.hidden=PAGE_SPECS[n].ride!=='carousel';
  refs.pageName.textContent=PAGE_SPECS[n].title;refs.pageIndex.textContent=(n+1)+' / '+PAGE_SPECS.length;
  refs.prev.disabled=n===0;refs.next.disabled=n===PAGE_SPECS.length-1;
  refs.dots.forEach((d,i)=>d.setAttribute('aria-current',i===n?'page':'false'));
  setStatus(PAGE_SPECS[n].title+'에 도착했어요! 마음껏 놀아요.');
  cancelAnimationFrame(raf);raf=0;last=0;if(moving[PAGE_SPECS[n].ride]&&!reduced)raf=requestAnimationFrame(frame);
 }
 function stageDown(e){if(rideView||e.button!==0||!e.isPrimary||e.target.closest('button,.apPageNav,.apPageIndicators'))return;swipe={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false};}
 function stageMove(e){if(!swipe||swipe.id!==e.pointerId)return;const dx=e.clientX-swipe.x,dy=e.clientY-swipe.y;
  if(!swipe.moved&&Math.abs(dx)>12&&Math.abs(dx)>Math.abs(dy)*1.2){swipe.moved=true;refs.track.classList.add('apDragging');try{refs.stage.setPointerCapture(e.pointerId)}catch(_){}}
  if(swipe.moved){e.preventDefault();const edge=(activePage===0&&dx>0)||(activePage===PAGE_SPECS.length-1&&dx<0),shift=edge?dx*.18:Math.max(-refs.stage.clientWidth,Math.min(refs.stage.clientWidth,dx));refs.track.style.transform='translateX(calc('+(-activePage*100)+'% + '+Math.round(shift)+'px))'}
 }
 function stageEnd(e){if(!swipe||swipe.id!==e.pointerId)return;const p=swipe;swipe=null;try{refs.stage.releasePointerCapture(e.pointerId)}catch(_){}
  if(!p.moved)return;suppressUntil=performance.now()+300;const dx=e.clientX-p.x,dy=e.clientY-p.y;
  const advance=e.type==='pointerup'&&Math.abs(dx)>Math.max(40,refs.stage.clientWidth*.075)&&Math.abs(dx)>Math.abs(dy)*1.2;
  setPage(activePage+(advance?(dx<0?1:-1):0))
 }
 function eventKey(e){if(e.key==='Escape'){e.preventDefault();backAction()}else if(!rideView&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){e.preventDefault();setPage(activePage+(e.key==='ArrowRight'?1:-1))}}
 function rest(){if(rideView||performance.now()<suppressUntil||PAGE_SPECS[activePage].prop!=='bench')return;const ids=physicalActors().map(q=>q.id);if(!benchSeated&&!ids.length){host.querySelector('.pva-char-button')?.click();return}benchSeated=!benchSeated;friend=benchSeated?ids[0]:null;activeRide=benchSeated?'bench':null;seats();refs.benchButton.textContent=benchSeated?'일어나기':'벤치에 앉기'}
 function mountedTarget(id=null){
  if(!refs)return [];
  let nodes=rideView==='wheel'?refs.gondolas.map(n=>n.querySelector('.apCabinPassenger')):rideView==='carousel'?refs.horses.map(n=>n.querySelector('.apHorsePassenger')):benchSeated?[refs.benchPassenger]:[];
  return nodes.filter(n=>!n.hidden&&n.dataset.rider&&(!id||n.dataset.rider===id)).sort((a,b)=>(Number(b.parentNode.style.zIndex)||0)-(Number(a.parentNode.style.zIndex)||0));
 }
 function targetCharacter(ev,stage){
  if(!refs||stage!==refs.pages[activePage]||(rideView&&moving[rideView]))return null;
  return mountedTarget().find(n=>{const r=n.getBoundingClientRect();return r.width&&r.height&&ev.clientX>=r.left&&ev.clientX<=r.right&&ev.clientY>=r.top&&ev.clientY<=r.bottom})?.dataset.rider||null
 }
 function mountedReaction(id,message){
  const n=mountedTarget(id)[0];if(!n||!host?.isConnected)return false;const r=n.getBoundingClientRect(),h=host.getBoundingClientRect(),b=$('span','apMountedReaction',message);
  b.style.left=(r.left+r.width*.5-h.left)+'px';b.style.top=(r.top-h.top)+'px';host.append(b);setTimeout(()=>b.remove(),1300);return true
 }
 function dropCharacter(id,ev,stage){
  if(!refs||stage!==refs.pages[activePage]||!physicalActors().some(q=>q.id===id))return false;
  const hit=(el,margin=0)=>{const r=el?.getBoundingClientRect();return r&&r.width>0&&r.height>0&&ev.clientX>=r.left-margin&&ev.clientX<=r.right+margin&&ev.clientY>=r.top-margin&&ev.clientY<=r.bottom+margin};
  if(!rideView&&PAGE_SPECS[activePage].prop==='bench'&&hit(refs.benchPassenger.parentNode)){
   friend=id;benchSeated=true;activeRide='bench';seats();refs.benchButton.textContent='일어나기';return true
  }
  if(rideView&&!seatIds.includes(id)&&!moving[rideView]&&hit(refs[rideView+'Ride']))return toggleRider(id);
  return false
 }
 function candy(){if(performance.now()<suppressUntil||PAGE_SPECS[activePage].prop!=='candy')return;setStatus('몽실몽실 솜사탕을 구경해요! 🍭');const n=$('span','apCandySpark','♥');n.setAttribute('aria-hidden','true');refs.candyCart.append(n);setTimeout(()=>n.remove(),900)}

 function open(opts={}){
  if(host?.isConnected)return;
  if(host)close();
  // A navigation interrupted during overlay creation must not leave a second park layered over this one.
  for(const old of document.querySelectorAll('#starlightAmusement'))old.remove();
  leave=typeof opts.onExit==='function'?opts.onExit:null;
  reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches||false;
  moving={wheel:false,carousel:false};angleWheel=0;angleCarousel=.58;activeRide=null;friend=null;lookImg='';last=0;
  activePage=0;swipe=null;suppressUntil=0;benchSeated=false;rideView=null;seatIds=[null,null,null,null];knownIds=new Set();rosterSig='';focusBefore=document.activeElement;
  host=$('section','apRoom');host.id='starlightAmusement';host.dataset.page=PAGE_SPECS[0].id;host.setAttribute('role','dialog');host.setAttribute('aria-modal','true');host.setAttribute('aria-label','별빛 놀이공원');
  const header=$('header','apHeader'),back=btn('‹ 맵','apBack',backAction),title=$('div','apTitle');title.append($('span','apKicker','별빛 놀이거리'),$('h2','','별빛 놀이공원'));header.append(back,title,$('span','apFree','무료 탑승'));
  const stage=$('div','apStage'),track=$('div','apTrack');stage.append(track);
  const pages=PAGE_SPECS.map((spec,i)=>{const p=$('section','apPage');p.dataset.page=spec.id;p.setAttribute('aria-label',spec.title);p.setAttribute('aria-hidden',String(i!==0));p.inert=i!==0;p.append(art(spec.background,'apBackdrop'));track.append(p);return p});
  const wheelPage=pages[PAGE_SPECS.findIndex(p=>p.ride==='wheel')],carouselPage=pages[PAGE_SPECS.findIndex(p=>p.ride==='carousel')];
  // Optional scenic redesign preview: independent painted objects reused from
  // the established winter plaza. Distinct depths leave central walking lanes.
  const landscape='assets/plaza-layered/winter-day/layers/';
  const scenery=[
   [['arch.webp',51,45,15,29,2],['planter.webp',44,61,10,13,3],['lamp.png',48,58,4.4,29,3],['planter.webp',89,71,11,15,4],['fir.webp',87,47,10,28,2]],
   [['tree.webp',48,45,15,28,2],['lamp.png',43,58,4.2,29,3],['planter.webp',54,75,13,17,4],['planter.webp',90,59,9,12,3],['lamp.png',89,56,3.7,24,2]]
  ];
  scenery.forEach((items,i)=>items.forEach(([src,x,y,w,h,z],j)=>{
   const n=$('img','apSceneryProp');n.src=landscape+src;n.alt='';n.draggable=false;n.dataset.scenery=src+'-'+j;Object.assign(n.style,{left:x+'%',top:y+'%',width:w+'%',height:h+'%',zIndex:String(z)});pages[i].append(n);
  }));
  const wheel=$('div','apRide apWheel');wheel.setAttribute('aria-label','관람차');const rotor=art('wheel-rotor.webp','apRotor'),support=art('wheel-support.webp','apWheelSupport');wheel.append(rotor,support);
  const gondolas=[],passengers=[];
  for(let i=0;i<8;i++){
   const g=$('div','apGondola'); const pass=$('img','apCabinPassenger');pass.alt='';pass.hidden=true;g.append(art('gondola.webp','apGondolaArt'),pass);wheel.append(g);gondolas.push(g);if(i===0)passengers.push(pass)
  }
  const wheelTag=btn('관람차','apRideTag',()=>rideClick('wheel'));wheelTag.setAttribute('aria-label','관람차 입장');wheel.append(wheelTag);wheel.addEventListener('click',e=>{if(!e.target.closest('button'))rideClick('wheel')});wheelPage.append(wheel);
  const carousel=$('div','apRide apCarousel');carousel.setAttribute('aria-label','회전목마');carousel.append(art('carousel.webp','apCarouselArt'));
  const horses=[];
  for(let i=0;i<4;i++){
   const h=$('div','apHorse');const pass=$('img','apHorsePassenger');pass.alt='';pass.hidden=true;
   const farPassenger=$('img','apHorseFarPassenger');farPassenger.alt='';farPassenger.hidden=true;h.append(farPassenger,art('horse.webp','apHorseArt'),pass);carousel.append(h);horses.push(h);if(i===0)passengers.push(pass);
   h.style.setProperty('--tint',i===1?'hue-rotate(35deg)':i===2?'hue-rotate(290deg)':i===3?'hue-rotate(85deg)':'none');
  }
  carousel.append(art('carousel.webp','apCarouselPole'),art('carousel.webp','apCarouselCanopy'));
  const ct=btn('회전목마','apRideTag',()=>rideClick('carousel'));ct.setAttribute('aria-label','회전목마 입장');carousel.append(ct);carousel.addEventListener('click',e=>{if(!e.target.closest('button'))rideClick('carousel')});carouselPage.append(carousel);
  const bench=$('div','apParkBench'),benchArt=$('img','apBenchArt');benchArt.src='assets/plaza-layered/winter-day/layers/bench.webp';benchArt.alt='눈 덮인 벤치';benchArt.draggable=false;
  const benchPass=$('img','apBenchPassenger');benchPass.hidden=true;benchPass.alt='';passengers.push(benchPass);
  const benchButton=btn('벤치에 앉기','apRideTag',rest);bench.append(benchArt,benchPass,benchButton);bench.addEventListener('click',e=>{if(!e.target.closest('button'))rest()});wheelPage.append(bench);
  const candyCart=$('div','apCandyCart');candyCart.append(art('candy-cart.webp','apCandyArt','솜사탕 가게'),btn('솜사탕 구경','apRideTag',candy));candyCart.addEventListener('click',e=>{if(!e.target.closest('button'))candy()});carouselPage.append(candyCart);
  const prev=btn('‹','apPageNav apPrev',()=>setPage(activePage-1)),next=btn('›','apPageNav apNext',()=>setPage(activePage+1));prev.disabled=true;prev.setAttribute('aria-label','이전 놀이공원 화면');next.setAttribute('aria-label','다음 놀이공원 화면');stage.append(prev,next);
  const indicators=$('div','apPageIndicators'),pageName=$('span','apPageName',PAGE_SPECS[0].title),pageIndex=$('span','apPageIndex','1 / '+PAGE_SPECS.length);
  const dots=PAGE_SPECS.map((spec,i)=>{const d=btn('','apPageDot',()=>setPage(i));d.setAttribute('aria-label',spec.title);d.setAttribute('aria-current',i===0?'page':'false');return d});
  indicators.append(pageName,...dots,pageIndex);stage.append(indicators);
  const footer=$('footer','apFooter'),fr=friendsRow(),status=$('p','apStatus','보고 싶은 놀이기구를 골라 자유롭게 타 보세요.');status.setAttribute('aria-live','polite');
  const controls=$('div','apControls'),wb=btn('관람차 타기','apAction apActionWheel',()=>spin('wheel')),cb=btn('회전목마 타기','apAction apActionCarousel',()=>spin('carousel'));wb.setAttribute('aria-pressed','false');cb.setAttribute('aria-pressed','false');cb.hidden=true;controls.append(wb,cb);
  footer.append(fr,status,controls);host.append(header,stage,footer);document.body.append(host);
  refs={stage,track,pages,rotor,wheelRide:wheel,carouselRide:carousel,gondolas,horses,passengers,benchPassenger:benchPass,back,title:title.querySelector('h2'),friends:fr,status,wheelButton:wb,carouselButton:cb,benchButton,candyCart,prev,next,pageName,pageIndex,dots};
  stage.addEventListener('pointerdown',stageDown);stage.addEventListener('pointermove',stageMove,{passive:false});stage.addEventListener('pointerup',stageEnd);stage.addEventListener('pointercancel',stageEnd);stage.addEventListener('lostpointercapture',e=>{if(e.target===stage)stageEnd(e)});stage.addEventListener('click',e=>{if(performance.now()<suppressUntil){e.preventDefault();e.stopImmediatePropagation()}},true);
  rosterWatch=new MutationObserver(()=>{if(rideView)syncRoster();else if(benchSeated){const ids=physicalActors().map(q=>q.id);if(!ids.includes(friend)){benchSeated=false;friend=null;refs.benchButton.textContent='벤치에 앉기';seats()}else if(benchLookKey!==JSON.stringify(actorLook(friend)))seats();else applyRidingVisibility()}});rosterWatch.observe(host,{childList:true,subtree:true});
  seats();place();document.addEventListener('keydown',eventKey);back.focus();
 }
 function close(){
  if(!host)return;
  rosterWatch?.disconnect();rosterWatch=null;cancelAnimationFrame(raf);raf=0;last=0;moving={wheel:false,carousel:false};rideView=null;seatIds=[null,null,null,null];document.removeEventListener('keydown',eventKey);host.remove();host=null;refs=null;
  swipe=null;suppressUntil=0;const cb=leave;leave=null;
  cb?.();if(focusBefore?.isConnected)focusBefore.focus();focusBefore=null;
 }
 return {open,close,dropCharacter,targetCharacter,mountedReaction,isOpen:()=>!!host}
})();
