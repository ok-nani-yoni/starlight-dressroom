'use strict';
/* Haunted-house exterior revision. Legacy rides are deliberately not mounted.
   Keep the two page IDs and existing PVA world slot records for backward compatibility. */
const StarlightAmusement=(()=>{
 const pagespecs=[{id:'wheel-yard',title:'유령의 집'},{id:'carousel-square',title:'별빛 산책길'}];
 let host=null,refs=null,leave=null,activePage=0,swipe=null,suppressUntil=0,focusBefore=null,opening=false;
 const el=(tag,cls,text)=>{const n=document.createElement(tag);n.className=cls||'';if(text)n.textContent=text;return n};
 const button=(name,cls,cb)=>{const n=el('button',cls,name);n.type='button';n.addEventListener('click',cb);return n};
 function setPage(i){
  if(!refs)return;const n=Math.max(0,Math.min(pagespecs.length-1,i));refs.track.classList.remove('apDragging');
  refs.track.style.transform='translateX('+(-n*100)+'%)';AttractionOutdoor.position(refs.track,n);
  activePage=n;host.dataset.page=pagespecs[n].id;refs.pages.forEach((p,k)=>{p.inert=k!==n;p.setAttribute('aria-hidden',String(k!==n))});
  refs.prev.disabled=n===0;refs.next.disabled=n===pagespecs.length-1;refs.dots.forEach((d,k)=>d.setAttribute('aria-current',k===n?'page':'false'))
 }
 function haunted(){
  if(opening||!host||activePage!==0||performance.now()<suppressUntil||typeof StarlightHauntedHouse==='undefined')return;
  // Keep exterior actor state / scroll page alive underneath the interior overlay.
  opening=true;try{StarlightHauntedHouse.open({onExit:()=>{opening=false;refs?.entrance?.focus({preventScroll:true})}})}catch(e){opening=false;throw e}
 }
 function stageDown(e){if(e.button!==0||!e.isPrimary||e.target.closest('button,.apPageNav,.apPageIndicators,.pva-actor')||opening)return;swipe={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false}}
 function stageMove(e){
  if(!swipe||swipe.id!==e.pointerId)return;const dx=e.clientX-swipe.x,dy=e.clientY-swipe.y;
  if(!swipe.moved&&Math.abs(dx)>12&&Math.abs(dx)>Math.abs(dy)*1.2){swipe.moved=true;refs.track.classList.add('apDragging');try{refs.stage.setPointerCapture(e.pointerId)}catch(_){}}
  if(swipe.moved){e.preventDefault();const edge=(activePage===0&&dx>0)||(activePage===pagespecs.length-1&&dx<0),shift=edge?dx*.18:Math.max(-refs.stage.clientWidth,Math.min(refs.stage.clientWidth,dx));refs.track.style.transform='translateX(calc('+(-activePage*100)+'% + '+Math.round(shift)+'px))';AttractionOutdoor.position(refs.track,activePage,shift,true)}
 }
 function stageEnd(e){
  if(!swipe||swipe.id!==e.pointerId)return;const p=swipe;swipe=null;try{refs.stage.releasePointerCapture(e.pointerId)}catch(_){}
  if(!p.moved)return;suppressUntil=performance.now()+300;const dx=e.clientX-p.x,dy=e.clientY-p.y;
  const advance=e.type==='pointerup'&&Math.abs(dx)>Math.max(40,refs.stage.clientWidth*.075)&&Math.abs(dx)>Math.abs(dy)*1.2;
  setPage(activePage+(advance?(dx<0?1:-1):0))
 }
 function onKey(e){if(opening||e.target.closest('.pva-picker,.pva-actor'))return;if(e.key==='Escape'){e.preventDefault();close()}else if(e.key==='ArrowLeft'){e.preventDefault();setPage(activePage-1)}else if(e.key==='ArrowRight'){e.preventDefault();setPage(activePage+1)}}
 function open(opts={}){
  if(host?.isConnected)return;for(const n of document.querySelectorAll('#starlightAmusement'))n.remove();
  leave=typeof opts.onExit==='function'?opts.onExit:null;focusBefore=document.activeElement;activePage=0;swipe=null;opening=false;
  host=el('section','apRoom apHauntedExterior');host.id='starlightAmusement';host.dataset.page=pagespecs[0].id;host.setAttribute('role','dialog');host.setAttribute('aria-modal','true');host.setAttribute('aria-label','별빛 놀이공원');
  const header=el('header','apHeader'),back=button('‹ 맵','apBack',close),title=el('div','apTitle');title.append(el('h2','','별빛 놀이공원'));header.append(back,title);
  const stage=el('div','apStage'),track=el('div','apTrack');stage.append(track);AttractionOutdoor.mount(track,'amusement');
  const pages=pagespecs.map((p,i)=>{const n=el('section','apPage');n.dataset.page=p.id;n.setAttribute('aria-label',p.title);track.append(n);return n});
  const home=el('div','apHauntedHouse'),image=el('img','apHauntedHouseArt');image.src='assets/attraction-outdoor/haunted-house.webp';image.alt='귀여운 유령의 집';image.draggable=false;
  const entrance=button('유령의 집','apRideTag apHauntedEntry',haunted);entrance.setAttribute('aria-label','유령의 집 입장');home.append(image,entrance);home.addEventListener('click',e=>{if(!e.target.closest('button'))haunted()});pages[0].append(home);
  const prev=button('‹','apPrev apPageNav',()=>setPage(activePage-1)),next=button('›','apNext apPageNav',()=>setPage(activePage+1));prev.setAttribute('aria-label','이전 놀이공원 화면');next.setAttribute('aria-label','다음 놀이공원 화면');stage.append(prev,next);
  const indicators=el('div','apPageIndicators'),dots=pagespecs.map((p,i)=>{const d=button('','apPageDot',()=>setPage(i));d.setAttribute('aria-label',p.title);indicators.append(d);return d});stage.append(indicators);host.append(header,stage);document.body.append(host);window.StarTransition?.hold(stage,'img[src]:not([src=""])');
  refs={stage,track,pages,prev,next,dots,entrance};setPage(0);
  stage.addEventListener('pointerdown',stageDown);stage.addEventListener('pointermove',stageMove,{passive:false});stage.addEventListener('pointerup',stageEnd);stage.addEventListener('pointercancel',stageEnd);stage.addEventListener('lostpointercapture',e=>{if(e.target===stage)stageEnd(e)});stage.addEventListener('click',e=>{if(performance.now()<suppressUntil){e.preventDefault();e.stopImmediatePropagation()}},true);
  document.addEventListener('keydown',onKey,true);back.focus();
 }
 function close(){if(!host||opening)return;document.removeEventListener('keydown',onKey,true);host.remove();host=null;refs=null;swipe=null;const cb=leave;leave=null;cb?.();if(focusBefore?.isConnected)focusBefore.focus()}
 return {open,close,dropCharacter:()=>false,targetCharacter:()=>null,mountedReaction:()=>false,isOpen:()=>!!host};
})();
