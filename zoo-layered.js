'use strict';
/* Starlight Zoo v2: connected multi-panel scrollable landscape.
   New sections need only fill PAGES and independent asset paths.
   Zoo snack stock is saved; purchase and feeding are finite transactions. */
window.StarlightZoo=(()=>{
  const base='assets/zoo/';
  const animals=[
    {id:'panda',name:'판다',food:'대나무',foodIcon:'🎋',fact:'판다는 하루의 많은 시간을 대나무를 먹으며 보내요.',hello:'안녕! 대나무가 좋아요.',fed:'아삭아삭! 맛있어요!',x:18.5,y:64,w:18},
    {id:'giraffe',name:'기린',food:'나뭇잎',foodIcon:'🌿',fact:'기린은 긴 목으로 높은 나무의 잎도 먹을 수 있어요.',hello:'안녕! 높은 곳도 잘 보여요.',fed:'냠냠! 나뭇잎이 맛있어요!',x:50,y:64,w:21},
    {id:'elephant',name:'코끼리',food:'과일',foodIcon:'🍎',fact:'코끼리는 긴 코로 물을 마시고 물건도 집을 수 있어요.',hello:'안녕! 코로 인사할게요.',fed:'뿌우! 과일 고마워요!',x:79,y:64,w:21},
    {id:'lion',name:'사자',food:'고기',foodIcon:'🥩',fact:'사자는 가족끼리 무리를 지어 살기도 해요.',hello:'안녕! 나는 힘센 아기사자!',fed:'냠냠! 사육사 선생님 고마워요!',x:29,y:64,w:24},
    {id:'monkey',name:'원숭이',food:'과일',foodIcon:'🍌',fact:'원숭이는 손과 발을 이용해 나무를 잘 오를 수 있어요.',hello:'안녕! 손 흔들어 줄게요.',fed:'냠냠! 과일이 좋아요!',x:73,y:64,w:24}
  ];
  // Backdrop panels are adjoining views of the same zoo. Each animal belongs to
  // a coordinate in exactly one panel; no art changes are needed to add another panel.
  const PAGES=[
    {id:'meadow',name:'첫 번째 산책길',bg:'zoo-bg',sign:true,animals:['panda','giraffe','elephant']},
    {id:'forest',name:'두 번째 산책길',bg:'zoo-bg2',sign:false,animals:['lion','monkey']}
  ];
  let active=null, previousFocus=null, exitFn=null, selected='panda', feedTimer=null, touchTimer=null, feedBusy=false, visited=new Set(), page=0, remembered={}, swipe=null, blockedUntil=0;
  const el=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n};
  const art=(src,cls='')=>{const n=el('img',cls);n.src=base+src+'.webp';n.alt='';n.draggable=false;return n};
  const button=(text,cls,fn)=>{const b=el('button',cls,text);b.type='button';b.addEventListener('click',fn);return b};
  const spec=id=>animals.find(a=>a.id===id);
  const find=q=>active?.querySelector(q);
  function textAt(selector,txt){const n=find(selector);if(n)n.textContent=txt}
  const SNACK_COST=1, SNACK_MAX=999;
  const snackCount=()=>Math.max(0,Math.min(SNACK_MAX,Math.floor(Number(S.world?.zooSnackV1)||0)));
  const coinBalance=()=>Math.max(0,Math.floor(Number(S.admin?(S.coinsReal??S.coins):S.coins)||0));
  function snackTransaction(delta,charge){
    const w=S.world;if(!w)return false;const n=snackCount()+delta,balance=coinBalance(),old=w.zooSnackV1,coins=S.coins,real=S.coinsReal;
    if(n<0||n>SNACK_MAX||balance<charge)return false;
    try{w.zooSnackV1=n;if(charge){if(S.admin)S.coinsReal=balance-charge;else S.coins=balance-charge}store.setItem(KEY,JSON.stringify(S))}
    catch(_){if(old===undefined)delete w.zooSnackV1;else w.zooSnackV1=old;S.coins=coins;if(real===undefined)delete S.coinsReal;else S.coinsReal=real;return false}
    if(typeof renderWallet==='function')renderWallet();return true
  }
  function refreshSnack(){const buy=find('.zoo-buy'),feed=find('.zoo-feed');textAt('.zoo-balance','🪙 '+coinBalance());textAt('.zoo-snackstock','간식 '+snackCount()+'개');if(buy)buy.disabled=coinBalance()<SNACK_COST||snackCount()>=SNACK_MAX;if(feed)feed.disabled=feedBusy||snackCount()<1}
  function buySnack(){if(!active||!snackTransaction(1,SNACK_COST))return;if(typeof sfx!=='undefined')sfx.registerClose?.(1);refreshSnack()}
  function close(){
    if(!active)return;clearTimeout(feedTimer);clearTimeout(touchTimer);feedBusy=false;swipe=null;
    const callback=exitFn;exitFn=null;const node=active;active=null;node.remove();document.removeEventListener('keydown',onKey,true);
    if(previousFocus?.isConnected)previousFocus.focus({preventScroll:true});previousFocus=null;callback?.()
  }
  function onKey(e){
    if(!active)return;if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close();return}
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();e.stopPropagation();go(page+(e.key==='ArrowLeft'?-1:1));return}
    if(e.key==='Tab'){const all=[...active.querySelectorAll('button:not([disabled])')].filter(n=>!n.closest('[inert]'));
      if(!all.length)return;const first=all[0],last=all.at(-1);if(e.shiftKey&&(document.activeElement===first||!active.contains(document.activeElement))){e.preventDefault();last.focus()}else if(!e.shiftKey&&(document.activeElement===last||!active.contains(document.activeElement))){e.preventDefault();first.focus()}}
  }
  function showBubble(id,message,kind='touch'){
    const node=find('[data-zoo-animal="'+id+'"]');if(!node)return;node.classList.remove('zoo-react','zoo-fed');void node.offsetWidth;node.classList.add(kind==='feed'?'zoo-fed':'zoo-react');
    const blur=node.querySelector('.zoo-animal-msg');blur.textContent=message;blur.hidden=false;clearTimeout(touchTimer);touchTimer=setTimeout(()=>{if(!active)return;for(const n of active.querySelectorAll('.zoo-animal-msg'))n.hidden=true;for(const n of active.querySelectorAll('.zoo-animal'))n.classList.remove('zoo-react','zoo-fed')},1800);
  }
  function choose(id,react=true){
    const a=spec(id);if(!a||!active||!PAGES[page].animals.includes(id))return;selected=id;remembered[page]=id;
    for(const b of active.querySelectorAll('[data-zoo-select]'))b.setAttribute('aria-pressed',String(b.dataset.zooSelect===id));
    for(const b of active.querySelectorAll('[data-zoo-animal]')){b.setAttribute('aria-pressed',String(b.dataset.zooAnimal===id));if(b.dataset.zooAnimal!==id)b.querySelector('.zoo-animal-msg').hidden=true}
    textAt('.zoo-name',a.name);textAt('.zoo-fact',a.fact);textAt('.zoo-feed',a.foodIcon+' '+a.food+' 주기');
    const portrait=find('.zoo-portrait');portrait.src=base+a.id+'.webp';portrait.alt=a.name;
    refreshSnack();
    if(react){find('.zoo-detail').hidden=false;textAt('.zoo-status',a.hello);showBubble(id,'안녕!')}
  }
  function feed(){
    if(feedBusy||!active||snackCount()<1||!snackTransaction(-1,0))return;const a=spec(selected);feedBusy=true;refreshSnack();visited.add(a.id);
    textAt('.zoo-status',a.fed);textAt('.zoo-count','간식 준 친구 '+visited.size+' / '+animals.length);
    showBubble(a.id,'♡ 냠냠 ♡','feed');feedTimer=setTimeout(()=>{feedBusy=false;if(active)refreshSnack()},1050);
  }
  function updatePanel(){
    const tabs=find('.zoo-tabs');tabs.replaceChildren();
    for(const id of PAGES[page].animals){const a=spec(id);const b=button(a.name,'zoo-tab',()=>choose(a.id));b.dataset.zooSelect=a.id;b.setAttribute('aria-pressed','false');tabs.append(b)}
    for(const panel of active.querySelectorAll('.zoo-page')){
      const shown=Number(panel.dataset.page)===page;panel.inert=!shown;panel.setAttribute('aria-hidden',String(!shown));
    }
    for(const n of active.querySelectorAll('.zoo-animal-msg'))n.hidden=true;
    for(const dot of active.querySelectorAll('.zoo-dot'))dot.setAttribute('aria-current',String(+dot.dataset.toPage===page));
    find('.zoo-prev').disabled=page===0;find('.zoo-next').disabled=page===PAGES.length-1;
    textAt('.zoo-pathname',PAGES[page].name+' · '+(page+1)+' / '+PAGES.length);
    find('.zoo-detail').hidden=true;textAt('.zoo-status','');
    choose(remembered[page]||PAGES[page].animals[0],false);
  }
  function position(dx=0,drag=false){
    const t=find('.zoo-track');if(!t)return;t.classList.toggle('zoo-dragging',drag);
    t.style.transform='translate3d(calc('+(-page*100)+'% + '+Math.round(dx)+'px),0,0)';
  }
  function go(index){
    if(!active)return;const next=Math.max(0,Math.min(PAGES.length-1,Math.trunc(index)));
    const stage=find('.zoo-stage');if(swipe?.captured&&stage?.hasPointerCapture?.(swipe.id)){try{stage.releasePointerCapture(swipe.id)}catch(_){}}
    swipe=null;const old=page;page=next;position();if(next!==old)updatePanel();
  }
  function attachSwipe(stage){
    stage.addEventListener('pointerdown',e=>{
      if(!e.isPrimary||(e.pointerType==='mouse'&&e.button!==0))return;
      swipe={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,drag:false,captured:false};
    });
    stage.addEventListener('pointermove',e=>{
      if(!swipe||e.pointerId!==swipe.id)return;
      const dx=e.clientX-swipe.x,dy=e.clientY-swipe.y;
      if(!swipe.drag){
        if(Math.abs(dx)<10&&Math.abs(dy)<10)return;
        if(Math.abs(dy)>Math.abs(dx)*1.15){swipe=null;return}
        if(Math.abs(dx)<Math.abs(dy)*1.15)return;
        swipe.drag=true;blockedUntil=performance.now()+400;try{stage.setPointerCapture(e.pointerId);swipe.captured=true}catch(_){}
      }
      e.preventDefault();swipe.dx=dx;
      if((page===0&&dx>0)||(page===PAGES.length-1&&dx<0))position(dx*.22,true);else position(Math.max(-stage.clientWidth,Math.min(stage.clientWidth,dx)),true);
    },{passive:false});
    const end=(e,cancel=false)=>{
      if(!swipe||e.pointerId!==swipe.id)return;const s=swipe;swipe=null;
      if(s.captured&&stage.hasPointerCapture?.(s.id))try{stage.releasePointerCapture(s.id)}catch(_){}
      if(s.drag){blockedUntil=performance.now()+420;e.preventDefault();const threshold=Math.max(38,stage.clientWidth*.15);const passed=!cancel&&Math.abs(s.dx)>=threshold;go(page+(passed?(s.dx<0?1:-1):0))}
    };
    stage.addEventListener('pointerup',end);
    stage.addEventListener('pointercancel',e=>end(e,true));stage.addEventListener('lostpointercapture',e=>{if(e.target===stage)end(e,true)});
    // Browsers synthesize click after release in some touch paths: swallow that
    // one only, but never keyboard activation (detail=0).
    stage.addEventListener('click',e=>{if(e.detail!==0&&performance.now()<blockedUntil){e.preventDefault();e.stopImmediatePropagation()}},true);
    stage.addEventListener('dragstart',e=>e.preventDefault());
  }
  function open({onExit}={}){
    if(active){active.querySelector('.zoo-back')?.focus();return}
    previousFocus=document.activeElement;exitFn=typeof onExit==='function'?onExit:null;page=0;selected=PAGES[0].animals[0];remembered={};visited=new Set();feedBusy=false;swipe=null;blockedUntil=0;
    const overlay=el('section','starlight-zoo');overlay.id='starlight-zoo';overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');overlay.setAttribute('aria-labelledby','zoo-title');active=overlay;
    const header=el('header','zoo-header');header.append(button('‹  맵','zoo-back',close));const title=el('h2','','별빛 동물원');title.id='zoo-title';const wallet=el('div','zoo-wallet'),buy=button('간식 사기 · 1코인','zoo-buy',buySnack);wallet.append(el('span','zoo-balance'),el('span','zoo-snackstock'),buy);header.append(title,wallet);overlay.append(header);
    const content=el('div','zoo-content');const map=el('div','zoo-map-area');const stage=el('div','zoo-stage');stage.setAttribute('aria-label','좌우로 밀어 다음 동물 친구들을 만나 보세요');
    const track=el('div','zoo-track');stage.append(track);
    // The approved source paintings share 113 matching edge pixels of their
    // 1500px originals. Reuse them as a single panoramic layer: independent
    // animal/actor/page positions and all touch/payment logic remain unchanged.
    const panorama=el('div','zoo-panorama');panorama.setAttribute('aria-hidden','true');
    PAGES.forEach((section,i)=>panorama.append(art(section.bg,'zoo-background zoo-panorama-'+i)));track.append(panorama);
    PAGES.forEach((section,i)=>{
      const panel=el('div','zoo-page');panel.dataset.page=String(i);
      if(section.sign){panel.append(art('zoo-sign','zoo-sign'))}
      for(const id of section.animals){const a=spec(id);const b=button('','zoo-animal',()=>choose(a.id));b.dataset.zooAnimal=a.id;b.style.setProperty('--x',a.x+'%');b.style.setProperty('--y',a.y+'%');b.style.setProperty('--w',a.w+'%');b.setAttribute('aria-label',a.name+' 만나기');b.setAttribute('aria-pressed','false');const shadow=el('span','zoo-shadow'),sprite=art(a.id,'zoo-sprite'),label=el('span','zoo-label',a.name),bubble=el('span','zoo-animal-msg');bubble.hidden=true;b.append(shadow,sprite,label,bubble);panel.append(b)}
      track.append(panel);
    });
    attachSwipe(stage);map.append(stage);
    const pager=el('nav','zoo-pager');pager.setAttribute('aria-label','동물원 산책길 이동');const prev=button('‹','zoo-prev',()=>go(page-1));prev.setAttribute('aria-label','이전 산책길');
    const middle=el('div','zoo-pageinfo'),dots=el('div','zoo-dots');PAGES.forEach((p,i)=>{const b=button('','zoo-dot',()=>go(i));b.dataset.toPage=String(i);b.setAttribute('aria-label',p.name);dots.append(b)});middle.append(el('span','zoo-pathname'),dots);middle.setAttribute('aria-live','polite');
    const next=button('›','zoo-next',()=>go(page+1));next.setAttribute('aria-label','다음 산책길');pager.append(prev,middle,next);map.append(pager);content.append(map);
    const detail=el('section','zoo-detail');detail.hidden=true;detail.append(el('div','zoo-tabs'));
    const profile=el('div','zoo-profile');const portrait=art(selected,'zoo-portrait');const copy=el('div','zoo-copy');copy.append(el('h3','zoo-name'),el('p','zoo-fact'),el('p','zoo-status','동물 친구를 눌러 인사해 보세요!'));copy.querySelector('.zoo-status').setAttribute('aria-live','polite');const actions=el('div','zoo-actions');actions.append(button('','zoo-feed',feed),el('span','zoo-count','간식 준 친구 0 / '+animals.length));profile.append(portrait,copy,actions);detail.append(profile);
    content.append(detail);overlay.append(content);document.body.append(overlay);
    position();updatePanel();refreshSnack();document.addEventListener('keydown',onKey,true);overlay.querySelector('.zoo-back').focus({preventScroll:true});
  }
  return {open,close};
})();
