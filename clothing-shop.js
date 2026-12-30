'use strict';
/* Direct wardrobe purchase UI. Ownership and coins committed exclusively by CapsuleGacha. */
const ClothingShop=(()=>{
 const DEFAULT_COST=30;
 const cats=[['all','모두'],['top','상의'],['bottom','하의'],['dress','원피스'],['shoes','신발'],['socks','양말'],['hat','모자'],['venue','시설복']];
 const keys=new Set(cats.slice(1).map(x=>x[0]));
 let overlay=null, basket=[], category='all',busy=false,thumbObserver=null, focusBack=null;
 const el=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!=null)n.textContent=txt;return n};
 const button=(label,cls,fn)=>{const n=el('button',cls,label);n.type='button';n.onclick=fn;return n};
 const api=()=>typeof CapsuleGacha!=='undefined'&&typeof CapsuleGacha.purchaseWearables==='function'&&typeof CapsuleGacha.isOwnedReward==='function';
 const catalog=()=>api()?CapsuleGacha.catalog().filter(p=>p.kind==='venue'||(p.kind==='part'&&keys.has(p.key))):[];
 const available=()=>catalog().filter(p=>!CapsuleGacha.isOwnedReward(p.id));
 const balance=()=>typeof CapsuleGacha!=='undefined'?CapsuleGacha.realBalance():0;
 function thumb(p){try{if(p.kind==='venue')return p.src;return SharedAvatar.optionThumbnail(SharedAvatar.defaults(0),p.key,p.value)}catch(e){return ''}}
 function assignThumb(im,p){if(p.kind==='venue'){im.src=p.src;return}
  const src=thumb(p);if(src){im.src=src;return}
  im.src='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="18" fill="#ddcbe6"/><path d="M50 32v36M32 50h36" stroke="#9274ad" stroke-width="6"/></svg>');
  SharedAvatar.preloadOption(SharedAvatar.defaults(0),p.key,p.value).then(ok=>{if(ok&&im.isConnected){const loaded=thumb(p);if(loaded)im.src=loaded}})
 }

 function money(){return balance()+'코인'}
 function close(){thumbObserver?.disconnect();overlay?.remove();overlay=null;basket=[];busy=false;focusBack?.focus({preventScroll:true});focusBack=null;}
 function open(){if(typeof ShopTrial!=='undefined'&&ShopTrial.active){ShopTrial.openReceipt();return}if(overlay)return;category='all';basket=[];busy=false;focusBack=document.activeElement;overlay=el('section','clothingShopModal');overlay.id='clothingShopModal';overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');overlay.setAttribute('aria-label','별빛 옷가게 직접 구매');document.body.append(overlay);draw();overlay.querySelector('.clothingShopClose')?.focus({preventScroll:true});}
 function draw(message=''){
  if(!overlay)return;thumbObserver?.disconnect();overlay.replaceChildren();
  const panel=el('article','clothingShopPanel'), header=el('header','clothingShopHeader'), heading=el('div');
  heading.append(el('small','clothingShopKicker','STARLIGHT BOUTIQUE'),el('h2','','별빛 옷가게'));
  header.append(heading,el('b','clothingShopWallet','✦ '+money()),button('닫기','clothingShopClose',close));panel.append(header);
  panel.append(el('p','clothingShopIntro','마음에 드는 의상을 골라 직접 구매해요. 구매한 파츠는 모든 캐릭터에서 사용할 수 있어요.'));
  const tabs=el('nav','clothingShopTabs');
  for(const [key,name] of cats){const b=button(name,'clothingShopTab',()=>{category=key;draw()});b.setAttribute('aria-pressed',String(category===key));b.dataset.category=key;tabs.append(b)}
  panel.append(tabs);
  const body=el('div','clothingShopBody'), grid=el('div','clothingShopGrid'), receipt=el('aside','clothingShopReceipt');
  grid.setAttribute('aria-label','미보유 의상 진열대');
  const offerings=available().filter(p=>category==='all'||p.key===category||(category==='venue'&&p.kind==='venue'));
  if(!offerings.length)grid.append(el('p','clothingShopEmpty',api()?'이 코너의 의상을 모두 모았어요!':'옷가게 구매 기능을 준비하고 있어요.'));
  thumbObserver=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;const p=offerings.find(p=>p.id===e.target.dataset.reward);if(p){const img=e.target;if(img.isConnected)assignThumb(img,p);}thumbObserver?.unobserve(e.target)}),{root:grid,rootMargin:'120px'});
  function add(id){if(busy||basket.length>=12||basket.includes(id)||!available().some(x=>x.id===id))return;basket.push(id);refreshReceipt(receipt);grid.querySelectorAll('.clothingShopTile').forEach(n=>n.setAttribute('aria-pressed',String(basket.includes(n.dataset.reward))))}
  for(const p of offerings){
   const tile=button('','clothingShopTile',()=>add(p.id));tile.dataset.reward=p.id;tile.setAttribute('aria-pressed',String(basket.includes(p.id)));tile.setAttribute('aria-label',p.name+' '+DEFAULT_COST+'코인');
   const img=el('img','clothingShopThumb');img.alt='';img.dataset.reward=p.id;img.draggable=false;const handle=el('span','clothingShopDragHandle','⠿');handle.title='계산대로 끌기';handle.setAttribute('aria-hidden','true');tile.append(img,el('strong','',p.name),el('small','','✦ '+DEFAULT_COST+'코인'),handle);grid.append(tile);thumbObserver.observe(img);
   let drag=null,last=-Infinity;
   tile.onpointerdown=e=>{if(e.button!==0||drag)return;last=-Infinity;drag={id:e.pointerId,x:e.clientX,y:e.clientY,handled:e.target===handle};if(drag.handled)tile.setPointerCapture(e.pointerId);};
   tile.onpointermove=e=>{if(!drag||e.pointerId!==drag.id)return;if(!drag.ghost&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>12&&(drag.handled||Math.abs(e.clientX-drag.x)>Math.abs(e.clientY-drag.y))){tile.setPointerCapture(e.pointerId);drag.ghost=el('img','clothingShopGhost');overlay.append(drag.ghost);assignThumb(drag.ghost,p);receipt.classList.add('dropReady')}if(drag.ghost){drag.ghost.style.left=e.clientX+'px';drag.ghost.style.top=e.clientY+'px'}};
   const end=e=>{if(!drag||drag.id!==e.pointerId)return;const d=drag;drag=null;if(!d.ghost)return;last=performance.now();d.ghost.remove();receipt.classList.remove('dropReady');const r=receipt.getBoundingClientRect();if(e.type==='pointerup'&&e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom)add(p.id)};
   tile.onpointerup=end;tile.onpointercancel=end;tile.onclick=e=>{if(performance.now()-last>500)add(p.id)};
  }
  body.append(grid,receipt);panel.append(body);overlay.append(panel);refreshReceipt(receipt,message);
 }
 function refreshReceipt(receipt,message=''){
  receipt.replaceChildren();basket=basket.filter(id=>available().some(x=>x.id===id));const items=basket.map(id=>available().find(x=>x.id===id));const total=items.length*DEFAULT_COST;
  const staff=el('div','clothingShopStaff'),avatar=el('img');avatar.alt='옷가게 직원';staff.append(avatar,el('span','','어서 오세요!'));receipt.append(staff);
  const getAvatar=()=>{if(avatar.isConnected)avatar.src=SharedAvatar.render({...SharedAvatar.defaults(0),hair:'bun',hairColor:'brown',mouth:'smile',top:'uniform',bottom:'shorts_white'},'smile','stand',false,'down')};if(SharedAvatar.isReady())getAvatar();else SharedAvatar.ready.then(getAvatar);
  const counter=el('div','clothingShopCounter');counter.append(el('h3','','계산대'));
  const display=el('div','clothingShopBasket');
  if(!items.length)display.append(el('p','','옷을 골라 계산대에 놓아요.'));
  for(const p of items){const b=button('','clothingShopBasketItem',()=>{basket=basket.filter(id=>id!==p.id);refreshReceipt(receipt);overlay.querySelectorAll('.clothingShopTile').forEach(n=>n.setAttribute('aria-pressed',String(basket.includes(n.dataset.reward))))});b.setAttribute('aria-label',p.name+' 빼기');const im=el('img');im.alt='';assignThumb(im,p);b.append(im,el('small','',p.name),el('b','','×'));display.append(b)}counter.append(display);
  counter.append(el('strong','clothingShopPrice',items.length+'개 · '+total+'코인'));
  const status=el('p','clothingShopStatus',message||(!items.length?'':balance()<total?'코인이 부족해요.':'선택한 의상을 한 번에 계산해요.'));status.setAttribute('role','status');counter.append(status);
  const pay=button('계산하기','clothingShopPay',()=>confirmPurchase(items));pay.disabled=!items.length||busy||balance()<total;counter.append(pay);receipt.append(counter);
 }
 function confirmPurchase(items){
  if(!items.length||busy||balance()<items.length*DEFAULT_COST)return;
  const ids=items.map(p=>p.id),total=items.length*DEFAULT_COST;
  const cover=el('div','clothingShopConfirm'),card=el('article','clothingShopConfirmCard');card.setAttribute('role','alertdialog');card.setAttribute('aria-label','구매 확인');const previews=el('div','clothingShopConfirmImages');for(const p of items){const img=el('img');assignThumb(img,p);img.alt=p.name;previews.append(img)}card.append(el('h3','','선택한 의상을 구매할까요?'),previews,el('strong','',items.length+'개 상품'),el('p','','가격 '+total+'코인 · 남을 코인 '+(balance()-total)+'개'));
  const actions=el('div','clothingShopActions');const cancel=button('취소','clothingShopCancel',()=>cover.remove());const yes=button('구매 확정','clothingShopPay',()=>{
   if(busy||yes.disabled)return;busy=true;yes.disabled=true;
   let result;try{result=CapsuleGacha.purchaseWearables(ids,DEFAULT_COST)}catch(e){result={error:'storage'}}
   busy=false;cover.remove();
   const errors={owned:'이미 보유한 의상이에요.','owned-or-invalid':'이미 보유했거나 구매할 수 없는 의상이에요.',insufficient:'코인이 부족해요.',storage:'저장하지 못했어요. 다시 시도해 주세요.',pending:'캡슐 보상을 먼저 확인해 주세요.',invalid:'구매할 수 없는 상품이에요.'};
   if(result?.rewards){basket=[];draw('구매 완료 ✓ '+result.rewards.length+'개 의상을 꾸미기에서 사용할 수 있어요.')}else draw(errors[result?.error]||'구매할 수 없어요.');
  });actions.append(cancel,yes);card.append(actions);cover.append(card);overlay.append(cover);cancel.focus();
 }
 function mount(){
  const title=document.querySelector('#wSceneTitle'),fab=document.querySelector('#wFabs');if(!title||!fab)return;
  const inShop=title.textContent.includes('옷가게')&&!document.querySelector('#wStageView')?.hidden;
  let buy=document.querySelector('#clothingShopOpen');
  if(!inShop){if(buy)buy.hidden=true;return}
  if(!buy){buy=button('👗 의상 구매','wFab wPull clothingShopOpen',open);buy.id='clothingShopOpen';buy.setAttribute('aria-label','의상 구매');fab.append(buy)}
  if(buy.hidden)buy.hidden=false;
 }
 let queued=false;const watch=new MutationObserver(()=>{if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;mount()})});watch.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden'],characterData:true});
 mount();
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&overlay){const confirm=overlay.querySelector('.clothingShopConfirm');if(confirm)confirm.remove();else close();e.stopPropagation();}});
 return {DEFAULT_COST,open,close,mount};
})();
