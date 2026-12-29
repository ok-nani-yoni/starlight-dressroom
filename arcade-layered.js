/* World arcade: existing games are the only source of quiz/PZ/MJ progress, reward and calendar rules. */
'use strict';
window.StarlightArcade=(()=>{
 const id='starlightArcade';
 const ASSET='assets/arcade-layered/';
 const games=[
  {key:'quiz',title:'별빛 상식 퀴즈',reward:'정답마다 코인 2개',file:'quiz.webp',gameId:'knowledgeQuiz',weekend:false},
  {key:'candy',title:'별사탕 팡팡',reward:'스테이지 클리어 코인 1개',file:'candy.webp',gameId:'pz',weekend:true},
  {key:'mahjong',title:'별빛 마작',reward:'클리어 코인 5~7개',file:'mahjong.webp',gameId:'mj',weekend:true}
 ];
 let root=null, callback=null, originFocus=null, active=false, selected=null, observed=null,
     stateObserver=null, previousWorldInert=null, tick=null, resumeTimer=null;
 function runtime(){return window.__STARLIGHT__||null;}
 function setInert(on){
  const w=document.getElementById('world');
  if(!w)return;
  if(on){if(previousWorldInert===null)previousWorldInert=!!w.inert;w.inert=true;}
  else if(previousWorldInert!==null){w.inert=previousWorldInert;previousWorldInert=null;}
 }
 function disconnect(){stateObserver?.disconnect();stateObserver=null;observed=null;clearTimeout(resumeTimer);resumeTimer=null;}
 function isWeekend(){return runtime()?.starKoreaWeekend?.()===true;}
 function walletValue(){const s=runtime()?.getState?.();return !s?'0':s.admin?'∞':String(s.coins||0);}
 function update(){
  if(!root)return;
  const w=root.querySelector('.sa-wallet b');if(w)w.textContent=walletValue();
  const weekend=isWeekend();
  for(const g of games){
   const b=root.querySelector('[data-arcade-game="'+g.key+'"]');if(!b)continue;
   const locked=g.weekend&&!weekend;
   b.classList.toggle('sa-locked',locked);
   b.setAttribute('aria-disabled',String(locked));
   b.setAttribute('aria-label',g.title+(locked?' · 토·일요일에 열립니다':' · 게임 시작'));
   b.querySelector('.sa-caption small').textContent=locked?'토·일요일에 열려요':g.reward;
  }
  const note=root.querySelector('.sa-note');
  if(note&&!note.dataset.custom)note.textContent=weekend?'오늘은 주말! 세 게임에서 코인을 모아 보세요.':'상식 퀴즈는 매일, 팡팡과 마작은 토·일요일에 만나요.';
 }
 function clearNote(){if(!root)return;delete root.querySelector('.sa-note').dataset.custom;update();}
 function info(message){
  const n=root.querySelector('.sa-note');n.dataset.custom='1';n.textContent=message;
 }
 function build(){
  root=document.createElement('section');root.id=id;root.hidden=true;root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');root.setAttribute('aria-labelledby','saHeading');
  root.innerHTML='<div class="sa-shell" aria-hidden="true"></div><div class="sa-veil" aria-hidden="true"></div>'+
   '<header class="sa-head"><button type="button" class="sa-back" aria-label="놀이거리 지도 돌아가기">‹ 지도</button><div class="sa-name"><small>별빛 놀이거리</small><h1 id="saHeading"><span class="sa-star">✦</span> 별빛 오락실</h1></div><div class="sa-wallet" aria-label="보유 코인"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#ffdc7b" stroke="#c79542" stroke-width="1.7"/><circle cx="12" cy="12" r="7" fill="#ffe9a4" stroke="#e0ac5e" stroke-width="1.1"/><path d="m12 5.9 1.75 3.9 4.3.4-3.2 2.8.9 4.3-3.75-2.2-3.75 2.2.9-4.3-3.2-2.8 4.3-.4z" fill="#d0a24d"/></svg><b>0</b></div></header>'+
   '<div class="sa-lights" aria-hidden="true">'+Array.from({length:15},()=>'<i></i>').join('')+'</div>'+
   '<div class="sa-machines">'+games.map(g=>'<button class="sa-cabinet sa-'+g.key+'" type="button" data-arcade-game="'+g.key+'"><img class="sa-art" alt="" draggable="false" src="'+ASSET+g.file+'"><span class="sa-lock" aria-hidden="true">주말 OPEN</span><span class="sa-caption"><strong>'+g.title+'</strong><small>'+g.reward+'</small></span></button>').join('')+'</div>'+
   '<p class="sa-note" role="status" aria-live="polite"></p>';
  root.querySelector('.sa-back').addEventListener('click',close);
  root.querySelectorAll('[data-arcade-game]').forEach(b=>b.addEventListener('click',()=>launch(b.dataset.arcadeGame)));
  root.addEventListener('keydown',e=>{
   if(e.key==='Escape'){e.preventDefault();close();return;}
   if(e.key==='Tab'){
    const focusable=[...root.querySelectorAll('button')];
    if(!focusable.length)return;
    if(e.shiftKey&&document.activeElement===focusable[0]){e.preventDefault();focusable[focusable.length-1].focus();}
    else if(!e.shiftKey&&document.activeElement===focusable[focusable.length-1]){e.preventDefault();focusable[0].focus();}
   }
  });
  document.body.appendChild(root);
 }
 function open(opts={}){
  if(!root)build();
  disconnect();active=true;selected=null;
  callback=typeof opts==='function'?opts:(typeof opts.onExit==='function'?opts.onExit:null);
  originFocus=document.activeElement;
  root.hidden=false;setInert(true);clearNote();update();
  clearInterval(tick);tick=setInterval(update,2000);
  root.querySelector('.sa-back').focus({preventScroll:true});
  return true;
 }
 function restore(){
  if(!active||!root)return;
  const prev=selected;disconnect();selected=null;
  root.hidden=false;setInert(true);clearNote();update();
  (root.querySelector('[data-arcade-game="'+prev+'"]')||root.querySelector('.sa-back')).focus({preventScroll:true});
 }
 function launch(key){
  if(!active||!root||root.hidden||selected)return;
  const r=runtime(),g=games.find(x=>x.key===key);
  if(!r||!g){info('게임을 불러오지 못했어요. 다시 눌러 주세요.');return;}
  if(g.weekend&&!isWeekend()){info(g.title+'은 토·일요일에 열려요. 오늘은 상식 퀴즈를 즐겨 보세요.');return;}
  clearNote();selected=key;
  root.hidden=true;setInert(false);
  // The world stays open beneath the existing fullscreen mini-game.
  // No new progress, wallet values, reward, or game copies are introduced.
  try{
   const module=key==='quiz'?r.KNOWLEDGE:key==='candy'?r.PZ:r.MJ;
   if(!module||typeof module.open!=='function')throw Error('game unavailable');
   const result=module.open();
   if(result&&typeof result.catch==='function')result.catch(()=>{if(active&&selected===key){restore();info('게임을 열 수 없었어요. 다시 눌러 주세요.');}});
   observed=document.getElementById(g.gameId);
   if(!observed||observed.hidden){restore();info('게임을 열 수 없었어요. 다시 눌러 주세요.');return;}
   stateObserver=new MutationObserver(()=>{
    if(!active||selected!==key||!observed?.hidden)return;
    // Quiz uses an existing synchronous return-to-hub handler. Restore on
    // the next task after that handler, without reimplementing it.
    clearTimeout(resumeTimer);resumeTimer=setTimeout(()=>{if(active&&selected===key)restore();},0);
   });
   stateObserver.observe(observed,{attributes:true,attributeFilter:['hidden']});
  }catch(_){restore();info('게임을 열 수 없었어요. 다시 눌러 주세요.');}
 }
 function close(){
  if(!active)return;
  const onExit=callback;callback=null;active=false;selected=null;disconnect();clearInterval(tick);tick=null;
  if(root)root.hidden=true;
  setInert(false);
  // Refresh the map wallet after earned coins; preserve the original world.
  const coin=walletValue();for(const id of ['wMapCoins','wCoins']){const el=document.getElementById(id);if(el)el.textContent=coin;}
  if(onExit)onExit();else if(originFocus?.isConnected&&!originFocus.closest('[hidden]'))originFocus.focus({preventScroll:true});
 }
 return {open,close,isOpen:()=>active&&!root?.hidden};
})();
