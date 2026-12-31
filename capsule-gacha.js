'use strict';
/* STARLIGHT_CAPSULE_V1 — earned game coins only; no real money. Every spin is a
  single persisted transaction before animation. Existing outfits/items are never removed. */
const CapsuleGacha=(()=>{
 const COST=5, SHOP_COST=30, KEY='capsuleV1';
 const free={skin:null,hair:['on','short','off'],hairColor:['brown','black'],eyes:['open'],brows:['normal'],mouth:['open','smile'],blush:['on','off'],top:['white'],bottom:['shorts_white'],dress:['off'],socks:['off','cream'],shoes:['off','brown'],hat:['off'],accessory:['off']};
 const propFree=new Set(['p_ayla_blanket','p_dodo','hugbear','p_star_plush','p_star_gift']);
 const isFree=(k,v)=>free[k]===null||!Object.hasOwn(free,k)||free[k].includes(v);
 const trackedProp=p=>p&&!p.place&&p.kind==='toy'&&p.price>0&&!propFree.has(p.id);
 const id=(k,v)=>'part:'+k+':'+(k==='accessory'?({glasses_top:'band_lavender',aviator_smoke_top:'aviator_smoke',sunnies_teal_eye:'sunnies_teal_top'}[v]||v):v);
 function catalog(){
   const venues=typeof VenueDressing!=='undefined'?VenueDressing.catalog():[];
   const parts=Object.entries(SharedAvatar.choices).filter(([k])=>!['other','doll'].includes(k)).flatMap(([k,values])=>values.filter(([v])=>!(k==='accessory'&&['glasses_top','aviator_smoke_top','sunnies_teal_eye'].includes(v))&&!isFree(k,v)&&!(venues.some(q=>q.value==='school_uniform')&&((k==='top'&&v==='uniform')||(k==='bottom'&&v==='skirt_uniform')))&&!(venues.some(q=>q.value==='school_uniform_boy')&&((k==='top'&&v==='school_blazer')||(k==='bottom'&&v==='school_slacks')))).map(([v,name])=>({id:id(k,v),kind:'part',key:k,value:v,name,category:SharedAvatar.labels[k]})));
   const props=WPROPS.filter(trackedProp).map(p=>({id:'prop:'+p.id,kind:'prop',value:p.id,name:p.name,category:p.kind==='toy'?(p.pose==='hug'?'인형':'기타'):p.kind==='food'?'간식':'소품',src:p.src}));
   const slots=typeof AvatarSlots!=='undefined'?Array.from({length:6},(_,i)=>({id:'slot:'+(i+5),kind:'slot',value:i+5,name:'캐릭터 슬롯 확장권',category:'특별 보상'})):[];
   return [...parts,...props,...slots,...venues];
 }
 function state(){
   if(!S[KEY]||typeof S[KEY]!=='object'){S[KEY]={owned:[],history:[],pending:null,migrated:false};}
   const g=S[KEY];if(!Array.isArray(g.owned))g.owned=[];if(!Array.isArray(g.history))g.history=[];
   if(!g.migrated){
    // Only parts actually equipped by existing avatars, and physically moved
    // garments, are grandfathered; auto-seeded full test stock is not an acquisition.
    const own=new Set(g.owned);
    for(const o of Object.values(S.commonAvatars||{}))if(o?.created)for(const k of Object.keys(SharedAvatar.choices)){const v=o[k];if(v&&!isFree(k,v))own.add(id(k,v));}
    for(const i of S.world?.roomObjectsV1?.items||[])if(i.kind==='clothing'&&i.place!=='wardrobe'&&!isFree(i.key,i.value))own.add(id(i.key,i.value));
    for(const p of WPROPS)if(trackedProp(p)&&S.world?.owned?.includes(p.id))own.add('prop:'+p.id);
    // Preserve all old ownership fields, existing scene objects and inventory history.
    for(const sc of Object.values(S.world?.scenes||{}))for(const p of sc.props||[])if(trackedProp(WPROP[p.id]))own.add('prop:'+p.id);
    g.owned=[...own];g.migrated=true;save();
   }
   return g;
 }
 const ownsPart=(k,v)=>['other','doll'].includes(k)?v==='off'||ownsProp(WPROP[v]):isFree(k,v)||state().owned.includes(id(k,v));
 const ownsProp=p=>!!p&&(['food','drink'].includes(p.kind)?(typeof ConvenienceStock!=='undefined'&&ConvenienceStock.count(p.id)>0):!trackedProp(p)||state().owned.includes('prop:'+p.id)||S.world.owned.includes(p.id));
 const ownsVenue=v=>state().owned.includes('venue:'+v)||(v==='school_uniform'&&ownsPart('top','uniform')&&ownsPart('bottom','skirt_uniform'))||(v==='school_uniform_boy'&&ownsPart('top','school_blazer')&&ownsPart('bottom','school_slacks'));
 const rewardOwned=p=>p.kind==='part'?ownsPart(p.key,p.value):p.kind==='slot'?typeof AvatarSlots!=='undefined'&&AvatarSlots.capacity()>=p.value:p.kind==='venue'?ownsVenue(p.value):ownsProp(WPROP[p.value]);
 const remaining=()=>catalog().filter(p=>!rewardOwned(p));
 const realBalance=()=>Math.max(0,Math.floor(Number(S.admin?(S.coinsReal??S.coins):S.coins)||0));
 const setBalance=n=>{if(S.admin)S.coinsReal=n;else S.coins=n};
 const keyBalance=()=>Math.max(0,Math.floor(Number(S.keys)||0));
 function grant(g,reward){if(!g.owned.includes(reward.id))g.owned.push(reward.id);if(reward.kind==='prop'&&!S.world.owned.includes(reward.value))S.world.owned.push(reward.value);if(reward.kind==='venue'&&['school_uniform','school_uniform_boy'].includes(reward.value))for(const k of reward.value==='school_uniform'?['part:top:uniform','part:bottom:skirt_uniform']:['part:top:school_blazer','part:bottom:school_slacks'])if(!g.owned.includes(k))g.owned.push(k);}
 function acquire(phase=null,payment='coin'){
   if(payment!=='coin'&&payment!=='key')return {error:'invalid'};
   const g=state();if(g.pending)return {error:'pending'};const pool=remaining();if(!pool.length)return {error:'complete'};
   const amount=realBalance(),keys=keyBalance(),keyBefore=S.keys;
   if(payment==='key'?keys<1:amount<COST)return {error:'insufficient'};
   const eligible=pool.filter(p=>p.kind!=='slot'||p.value===AvatarSlots.capacity()+1);if(!eligible.length)return {error:'complete'};
   const reward=eligible[Math.floor(Math.random()*eligible.length)],snapshot=JSON.stringify(g),ownedBefore=[...S.world.owned],balanceBefore=amount,capacityBefore=S.avatarSlotCapacity;
   if(reward.kind==='slot'&&!AvatarSlots.expandByOne({persist:false}))return {error:'complete'};
   if(payment==='key')S.keys=keys-1;else setBalance(amount-COST);grant(g,reward);
   g.pending={id:reward.id,at:Date.now(),payment,...(phase==='armed'?{phase}: {})};g.history.push({id:reward.id,at:g.pending.at,source:payment==='key'?'key':'coin',cost:payment==='key'?0:COST,...(payment==='key'?{keyCost:1}:{})});
   // Save ownership, balance and pending reveal in one write, not during animation.
   try{store.setItem(KEY_SAVE(),JSON.stringify(S));}catch(e){S[KEY]=JSON.parse(snapshot);S.world.owned=ownedBefore;S.avatarSlotCapacity=capacityBefore;setBalance(balanceBefore);S.keys=keyBefore;return {error:'storage'}}
   renderWallet();return {reward};
 }
 const KEY_SAVE=()=>window.__STARLIGHT_SAVE_KEY__||'starlight-dressroom-v3';
 const isOwnedReward=rid=>{const p=find(rid);return !!p&&rewardOwned(p)};
 function purchaseWearables(ids,cost=SHOP_COST){
  if(!Array.isArray(ids)||ids.length<1||ids.length>12||new Set(ids).size!==ids.length||cost!==SHOP_COST)return {error:'invalid'};
  const rewards=ids.map(find);if(rewards.some(p=>!p||!(p.kind==='venue'||(p.kind==='part'&&['top','bottom','dress','shoes','socks','hat'].includes(p.key)))||rewardOwned(p)))return {error:'owned-or-invalid'};
  const amount=realBalance(),due=SHOP_COST*rewards.length;if(amount<due)return {error:'insufficient'};
  const g=state(),old=JSON.stringify(g);setBalance(amount-due);for(const reward of rewards){grant(g,reward);g.history.push({id:reward.id,at:Date.now(),source:'shop',cost:SHOP_COST})}
  try{store.setItem(KEY_SAVE(),JSON.stringify(S))}catch(e){S[KEY]=JSON.parse(old);setBalance(amount);return {error:'storage'}}
  renderWallet();sfx.registerClose?.(rewards.length);return {rewards};
 }
 const purchaseWearable=(id,cost=SHOP_COST)=>purchaseWearables([id],cost);
 function markSeen(){const g=state();g.pending=null;save()}
 const find=rid=>catalog().find(p=>p.id===rid);
 function thumbnail(p){if(p.kind==='slot')return 'assets/capsule/slot-ticket.svg';return ['prop','venue'].includes(p.kind)?p.src:SharedAvatar.optionThumbnail(SharedAvatar.defaults(0),p.key,p.value)}
 function assignThumb(im,p){if(p.kind!=='part'){im.src=thumbnail(p);return}
  im.src='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="18" fill="#ddcbe6"/><path d="M50 32v36M32 50h36" stroke="#9274ad" stroke-width="6"/></svg>');
  SharedAvatar.preloadOption(SharedAvatar.defaults(0),p.key,p.value).then(ok=>{if(ok&&im.isConnected){const src=thumbnail(p);if(src)im.src=src}})
 }

 let overlay=null,armed=false,turning=false,leave=null,reveal=false,timer=0,pointer=null,paying=false;
 const html=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!=null)n.textContent=txt;return n};
 function mkButton(label,cls,fn){const b=html('button',cls,label);b.type='button';b.onclick=fn;return b}
 function close(){clearTimeout(timer);turning=false;armed=false;pointer=null;paying=false;overlay?.remove();overlay=null;const cb=leave;leave=null;cb?.()}
 function updateMessage(txt){const n=overlay?.querySelector('.capsuleStatus');if(n)n.textContent=txt}
 function open(opts={}){
   if(overlay)return;leave=opts.onExit||null;armed=state().pending?.phase==='armed';turning=false;reveal=false;paying=false;
   overlay=html('section','capsuleRoom');overlay.id='capsuleRoom';overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');overlay.setAttribute('aria-label','별빛 캡슐 뽑기 가게');
   document.body.append(overlay);draw();
 }
 // Independent painted display furniture, props and decorations. The machine
 // and rewards remain the original interactive game objects, not part of this art.
 function capsuleScenery(){
   const room=html('div','capsuleScenery');room.setAttribute('aria-hidden','true');
   const co='assets/convenience-shelf/winter/',sh='assets/shop-layered/winter/layers/',rm='assets/room-layered/winter/layers/';
   const art=(parent,cls,src)=>{const im=html('img',cls);im.src=src;im.alt='';im.draggable=false;parent.append(im);return im};
   art(room,'capDecor capBunting',sh+'bunting.webp');
   art(room,'capDecor capPlant capPlantLeft',co+'plant_left.webp');
   art(room,'capDecor capPlant capPlantRight',co+'plant_right.webp');
   art(room,'capDecor capRug',sh+'rug_shop.webp');
   const rack=html('div','capDisplayRack');art(rack,'capFixtureBase',co+'rack.webp');
   const goods=[
    ['prop:p_baby_dino',22,28,21,22],['prop:p_panda',51,28,23,23],['prop:p_star_plush',78,28,19,19],
    [sh+'hat_pink.webp',22,49,25,18],[sh+'hat_lavender.webp',51,49,25,17],[sh+'hat_straw.webp',79,49,23,17],
    [sh+'bag_mint.webp',22,70,23,22],['prop:p_star_gift',51,70,23,22],[sh+'bag_peach.webp',78,70,22,22]
   ];
   goods.forEach(([src,x,y,w,h])=>{const item=art(rack,'capDisplayItem',src.startsWith('prop:')?WPROP[src.slice(5)].src:src);Object.assign(item.style,{left:x+'%',top:y+'%',width:w+'%',height:h+'%'})});
   room.append(rack);
   const staff=html('div','capShopStaff');const staffPic=html('img');staffPic.alt='';staffPic.draggable=false;staff.append(staffPic);room.append(staff);
   // Same modular avatar renderer as the other shops; positioned behind the counter.
   const staffLook={...SharedAvatar.defaults(0),name:'캡슐 가게 직원',hair:'bun',hairColor:'brown',eyes:'open',mouth:'smile',top:'cream',bottom:'shorts',socks:'cream',shoes:'brown'};
   SharedAvatar.preloadForLooks([staffLook]).then(ok=>{if(ok&&staff.isConnected)staffPic.src=SharedAvatar.render(staffLook,'smile','stand',false,'down')});
   const desk=html('div','capGiftCounter');art(desk,'capFixtureBase',sh+'counter.webp');
   art(desk,'capDeskItem capRegister',sh+'register.webp');art(desk,'capDeskItem capDeskGift',WPROP.p_star_gift.src);
   art(desk,'capDeskItem capDeskPlant',sh+'succulent.webp');room.append(desk);
   const plaque=html('div','capPrizePlaque');plaque.append(html('span','capPlaqueStar','✦'),html('span','capPlaqueText','별빛 캡슐'),html('span','capPlaqueStar','✦'));room.append(plaque);
   return room
 }
 function draw(){
   if(!overlay)return;overlay.replaceChildren();const g=state(),left=remaining().length,total=catalog().length;armed=g.pending?.phase==='armed';
   const top=html('header','capsuleTop');top.append(mkButton('‹ 지도','capsuleBack',close),html('h2','capsuleTitle','별빛 캡슐 가게'),html('div','capsuleWallet','🪙 '+realBalance()+' · 🔑 '+keyBalance()));overlay.append(top);
   const shop=html('div','capsuleInterior');shop.append(capsuleScenery());
   const body=html('div','capsuleMachine');const im=html('img','capsuleMachineArt');im.src='assets/capsule/machine.webp';im.alt='캡슐 뽑기 기계';body.append(im);
   const bodyHit=mkButton('','capsuleMachineHit',openCoinPopup);bodyHit.setAttribute('aria-label','캡슐 뽑기 기계');bodyHit.disabled=!!g.pending||turning||left===0;body.append(bodyHit);
   const slot=mkButton('','capsuleCoinSlot',openCoinPopup);slot.setAttribute('aria-label','동전 투입구');slot.disabled=bodyHit.disabled;body.append(slot);
   const knob=mkButton('','capsuleKnob',()=>armed?spin():openCoinPopup());knob.setAttribute('aria-label','손잡이 돌리기');knob.innerHTML='<span></span>';knob.disabled=turning||(!armed&&(!!g.pending||left===0));body.classList.toggle('coinArmed',armed);
   knob.addEventListener('pointerdown',e=>{if(knob.disabled||!armed)return;pointer={x:e.clientX,y:e.clientY,id:e.pointerId};try{knob.setPointerCapture(e.pointerId)}catch(_){}});knob.addEventListener('pointerup',e=>{if(!pointer)return;const d=Math.hypot(e.clientX-pointer.x,e.clientY-pointer.y);pointer=null;if(d>8)spin()});knob.addEventListener('pointercancel',()=>{pointer=null});body.append(knob);
   const balls=html('div','capsuleBalls');const palette=['#d598c2','#edd08d','#94bec6','#a8c9a1','#e2a59d','#b9aad8'];for(let i=0;i<Math.min(15,left+(turning||armed?1:0));i++){const b=html('i','capsuleTiny');b.dataset.ball=i;b.style.setProperty('--ballColor',palette[i%palette.length]);balls.append(b)}body.append(balls);
   const chute=mkButton('','capsuleChute',()=>showPrize());chute.setAttribute('aria-label','나온 캡슐 열기');chute.hidden=!g.pending||turning||armed;chute.innerHTML='<span class="capsuleBall"></span>';body.append(chute);shop.append(body);overlay.append(shop);
   layoutBalls(balls,false);
 } 
 function openCoinPopup(){
   if(!overlay||turning||paying||state().pending||!remaining().length||overlay.querySelector('.capsuleCoinPopup,.capsuleResult'))return;
   const panel=html('div','capsuleCoinPopup');panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-label','캡슐 뽑기 결제');
   const card=html('div','capCoinCard');const dismiss=()=>{panel.remove();overlay?.querySelector('.capsuleCoinSlot')?.focus()};
   const closeBtn=mkButton('×','capCoinClose',dismiss);closeBtn.setAttribute('aria-label','닫기');card.append(closeBtn);
   function pay(payment,button){
     if(paying||!panel.isConnected||state().pending)return;paying=true;button.disabled=true;
     const result=acquire('armed',payment);paying=false;
     if(result.error){button.disabled=payment==='key'?keyBalance()<1:realBalance()<COST;if(result.error==='storage')note.textContent='저장하지 못했어요. 다시 시도해 주세요.';return}
     sfx.capsuleInsert?.();draw();const m=overlay?.querySelector('.capsuleMachine');const coinArt=html('i','capsuleSlotCoin'+(payment==='key'?' capsuleSlotKey':''),payment==='key'?'🔑':'★');m?.append(coinArt);coinArt.addEventListener('animationend',()=>coinArt.remove(),{once:true});setTimeout(()=>coinArt.remove(),550);overlay?.querySelector('.capsuleKnob')?.focus();
   }
   const coin=mkButton('🪙 5코인 넣기','capsuleCoin',()=>pay('coin',coin));
   const key=mkButton('🔑 열쇠 1개 사용','capsuleCoin capsuleKey',()=>pay('key',key));
   coin.disabled=realBalance()<COST;key.disabled=keyBalance()<1;
   const note=html('small','capCoinLow','보유 열쇠 '+keyBalance()+'개'+(coin.disabled&&key.disabled?' · 코인 또는 열쇠가 필요해요':''));
   card.append(coin,key,note);
   panel.append(card);panel.addEventListener('click',e=>{if(e.target===panel)dismiss()});panel.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();dismiss()}else if(e.key==='Tab'){const nodes=[...card.querySelectorAll('button:not(:disabled)')];if(nodes.length===1||e.shiftKey&&document.activeElement===nodes[0]||!e.shiftKey&&document.activeElement===nodes.at(-1)){e.preventDefault();nodes[e.shiftKey?nodes.length-1:0]?.focus()}}});overlay.append(panel);(!key.disabled?key:!coin.disabled?coin:closeBtn).focus();

 }
 function layoutBalls(node,animate=false){
   if(!node||!node.children.length)return;
   const rect=node.getBoundingClientRect(),W=Math.max(1,rect.width),H=Math.max(1,rect.height),r=Math.min(W/9.2,H/6.8),cols=5;
   const balls=[...node.children].map((el,i)=>{let row=Math.floor(i/cols),col=i%cols;const x=W*(.12+col*.19), y=H*(.82-row*.27);return {el,x,y,vx:0,vy:0,rot:(i*49)%360}});
   function paint(q){q.el.style.width=(r*2)+'px';q.el.style.height=(r*2)+'px';q.el.style.transform='translate('+(q.x-r)+'px,'+(q.y-r)+'px) rotate('+q.rot+'deg)'}
   balls.forEach(paint);
   if(!animate||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
   for(const [i,q]of balls.entries()){q.vx=Math.sin(i*2.37)*W*.6;q.vy=-H*(.65+(i%4)*.16)}
   const start=performance.now();let last=start;
   const selected=balls[balls.length-1];
   function step(now){
    if(!node.isConnected||!turning)return;const elapsed=now-start,dt=Math.min(.027,Math.max(.003,(now-last)/1000));last=now;
    const agitate=elapsed<680?1:0;const floor=H-r;
    for(let n=0;n<2;n++){
     for(const [i,q] of balls.entries()){
      q.vx+=Math.sin(elapsed*.012+i*1.8)*W*agitate*dt*2.8;q.vy+=H*dt*2.6;
      q.x+=q.vx*dt*.5;q.y+=q.vy*dt*.5;
      const yFraction=q.y/H,margin=r+Math.max(0,.27-yFraction)*W*.48;
      if(q.x<margin){q.x=margin;q.vx=Math.abs(q.vx)*.65}if(q.x>W-margin){q.x=W-margin;q.vx=-Math.abs(q.vx)*.65}
      if(q.y<r){q.y=r;q.vy=Math.abs(q.vy)*.7}if(q.y>floor){q.y=floor;q.vy=-Math.abs(q.vy)*.58;q.vx*=.9}
     }
     for(let i=0;i<balls.length;i++)for(let j=i+1;j<balls.length;j++){
      const a=balls[i],b=balls[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||.01,over=r*1.96-d;
      if(over>0){const nx=dx/d,ny=dy/d,half=over*.5;a.x-=nx*half;a.y-=ny*half;b.x+=nx*half;b.y+=ny*half;const dv=(a.vx-b.vx)*nx+(a.vy-b.vy)*ny;if(dv>0){a.vx-=dv*.84*nx;a.vy-=dv*.84*ny;b.vx+=dv*.84*nx;b.vy+=dv*.84*ny}}
     }
    }
    for(const q of balls){q.rot+=q.vx*dt*.8;q.vx*=.985;paint(q)}
    if(elapsed>800){const t=Math.min(1,(elapsed-800)/280);selected.x+=(W*.51-selected.x)*t*.22;selected.y+=(H+r*1.6-selected.y)*t*.26;selected.el.style.opacity=String(1-t);paint(selected)}
    if(elapsed<1080)requestAnimationFrame(step)
   }
   requestAnimationFrame(step);
 }
 function spin(){
   if(!overlay||turning||!armed)return;
   const g=state();if(g.pending?.phase!=='armed')return;
   // Spend/reward were committed on coin insertion. Switching the persisted
   // pending capsule to revealable is a separate, idempotent animation state.
   const previous=g.pending.phase;delete g.pending.phase;try{store.setItem(KEY_SAVE(),JSON.stringify(S))}catch(e){g.pending.phase=previous;return}
   turning=true;armed=false;draw();overlay.querySelector('.capsuleMachine').classList.add('rolling');layoutBalls(overlay.querySelector('.capsuleBalls'),true);(sfx.capsuleTurn||sfx.open)();
   timer=setTimeout(()=>{if(!overlay)return;turning=false;draw();overlay.querySelector('.capsuleChute')?.classList.add('justOut');(sfx.capsuleDrop||sfx.coin)()},1100);
 }
 function showPrize(){
   if(!overlay||turning||reveal||!state().pending||state().pending.phase==='armed')return;const p=find(state().pending.id);if(!p){markSeen();draw();return}
   reveal=true;const panel=html('div','capsuleResult');const card=html('div','capsulePrizeCard');const fx=html('div','capBurst');for(let i=0;i<24;i++){const sp=html('i','',i%3===0?'★':'✦');const ang=i*Math.PI/12,rad=i%2===0?1:.7;sp.style.setProperty('--k',i);sp.style.setProperty('--dx',(Math.cos(ang)*146*rad)+'px');sp.style.setProperty('--dy',(Math.sin(ang)*130*rad)+'px');sp.style.setProperty('--sparkColor',['#dca64c','#d895be','#83c7b1','#edc075'][i%4]);fx.append(sp)}card.append(fx);card.append(html('span','capsuleNew','새 수집품!'),html('h3','','짜잔!'));const img=html('img','capsulePrizeImage');assignThumb(img,p);img.alt=p.name;card.append(img,html('h3','',p.name));if(p.kind==='slot')card.append(html('p','','캐릭터 '+p.value+'칸'));if(p.kind==='venue')card.append(html('p','','모든 캐릭터 착용 가능'));card.append(mkButton('수집 완료','capsuleRoll',()=>{markSeen();reveal=false;draw()}));panel.append(card);overlay.append(panel);(sfx.capsuleCrack||sfx.fan)();
 }
 function book(){
  if(!overlay||turning||overlay.querySelector('.capsuleResult,.capsuleCoinPopup'))return;const panel=html('div','capsuleResult');const card=html('div','capsulePrizeCard capsuleBookCard');card.append(html('h3','','캡슐 수집 도감'));
  const g=html('div','capsuleBookGrid');const bookObserver=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){const p=find(e.target.dataset.reward);if(p)assignThumb(e.target,p);bookObserver.unobserve(e.target)}}),{root:g,rootMargin:'80px'});for(const p of catalog()){const own=rewardOwned(p)&&!(state().pending?.phase==='armed'&&state().pending?.id===p.id);const t=html('div','capsuleBookItem'+(!own?' locked':''));const im=html('img');im.loading='lazy';im.alt='';if(p.kind==='part'){im.dataset.reward=p.id;bookObserver.observe(im)}else im.src=thumbnail(p);t.append(im,html('span','',p.name),html('small','',own?'획득':'미획득'));g.append(t)}card.append(g,mkButton('닫기','capsuleRoll',()=>{bookObserver.disconnect();panel.remove()}));panel.append(card);overlay.append(panel);
 }
 window.addEventListener('resize',()=>{if(overlay&&!turning)layoutBalls(overlay.querySelector('.capsuleBalls'),false)});
 return {COST,SHOP_COST,open,close,openBook:book,state,catalog,remaining,ownsPart,ownsProp,ownsVenue,isOwnedReward,purchaseWearables,purchaseWearable,trackedProp,realBalance,acquire,markSeen};
})();
