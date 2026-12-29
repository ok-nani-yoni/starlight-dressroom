'use strict';
/* Cashier opens a real menu. Nothing is charged until explicit order confirmation. */
const CafeCheckout=(()=>{
 const products=['p_cafe_coffee','p_cafe_cake','p_cafe_round_cake','p_cafe_berry_tart','p_strawberry_roll','p_blueberry_cupcake'];
 let state=null;
 function clear(stage){if(state){clearInterval(state.blink);state.panel?.remove();state.staff?.remove();state=null;}}
 function show(stage,opts){
  const art=stage.querySelector('#wCafeLayers'),parent=art||stage,layout=opts.wide?'wide':'tall';
  if(state?.parent===parent&&state.layout===layout){state.opts=opts;state.staff.dataset.time=opts.time;state.refresh?.();return;}
  clear(stage);
  const staff=document.createElement('button');staff.className='cafeStaff';staff.setAttribute('aria-label','카페 직원 · 주문하기');staff.dataset.layout=layout;staff.dataset.time=opts.time;staff.dataset.fallback=String(!art);staff.innerHTML='<img alt=""><span>주문하기</span>';
  if(art)art.removeAttribute('aria-hidden');parent.append(staff);
  const s=state={parent,layout,opts,staff,panel:null,cart:new Map(),busy:false,refresh:null,blink:null};
  const look={...SharedAvatar.defaults(0),name:'카페 직원',hair:'on',hairColor:'gold',eyes:'open',mouth:'smile',blush:'on',top:'cream',bottom:'shorts',socks:'cream',shoes:'brown'};
  // Separate uniform artwork follows the registered avatar coordinates. Both eye frames use the same part.
  const load=src=>new Promise((resolve,reject)=>{const image=new Image();image.onload=()=>resolve(image);image.onerror=reject;image.src=src;});
  SharedAvatar.ready.then(async ok=>{if(!ok||state!==s)return;const im=staff.querySelector('img'),normalBase=SharedAvatar.render(look,'smile','stand',false,'down'),closedBase=SharedAvatar.render({...look,eyes:'closed'},'happy','stand',false,'down');
   let normal=normalBase,closed=closedBase;
   try{const [apron,baseOpen,baseClosed]=await Promise.all([load('cafe-staff-apron.svg'),load(normalBase),load(closedBase)]);const c=document.createElement('canvas');c.width=512;c.height=768;const g=c.getContext('2d'),h=1522*512/1033;const dress=base=>{g.clearRect(0,0,512,768);g.drawImage(base,0,0);g.drawImage(apron,0,(768-h)/2,512,h);return c.toDataURL('image/png');};normal=dress(baseOpen);closed=dress(baseClosed);staff.dataset.uniform='apron';}catch(e){console.warn('Cafe apron fallback',e);}
   if(state!==s)return;im.src=normal;s.blink=setInterval(()=>{if(state!==s)return;im.src=closed;setTimeout(()=>{if(state===s)im.src=normal},220)},4700);
  });
  staff.onclick=()=>open(s,stage);
 }
 function open(s,stage){
  if(s.panel?.isConnected)return;
  const panel=document.createElement('div');panel.className='cafeOrderBackdrop';
  panel.innerHTML='<section class="cafeOrderSheet" role="dialog" aria-modal="true" aria-label="별빛 카페 메뉴"><header><div><small>STARLIGHT CAFÉ</small><h2>별빛 카페</h2></div><button class="cafeOrderClose" aria-label="주문 메뉴 닫기">×</button></header><p class="cafeOrderHint">원하는 케이크와 커피를 골라 주세요. 하나에 1코인!</p><div class="cafeOrderItems"></div><div class="cafeOrderPaid"></div><footer><span class="cafeOrderBalance"></span><button class="cafeOrderPay">계산하기</button><button class="cafeOrderStow">구매품 넣기</button></footer></section>';
  // The menu is outside the art layer, so counter layering remains untouched.
  stage.closest('#wStageView').append(panel);s.panel=panel;
  const q=x=>panel.querySelector(x),items=q('.cafeOrderItems'),balance=q('.cafeOrderBalance'),pay=q('.cafeOrderPay'),stow=q('.cafeOrderStow'),paid=q('.cafeOrderPaid');
  const close=()=>{if(s.busy)return;panel.remove();s.panel=null;s.cart.clear();s.refresh=null;};
  q('.cafeOrderClose').onclick=close;panel.onclick=e=>{if(e.target===panel)close()};
  const refresh=s.refresh=()=>{
   items.replaceChildren();
   const total=[...s.cart.values()].reduce((n,v)=>n+v,0),bal=s.opts.balance();
   for(const id of products){const p=WPROP[id];if(!p)continue;const count=s.cart.get(id)||0,card=document.createElement('article');card.dataset.product=id;card.className='cafeOrderItem';
    card.innerHTML='<img src="'+p.src+'" alt=""><div><b>'+p.name+'</b><small>1코인</small></div><div class="cafeOrderQty"><button aria-label="'+p.name+' 빼기" class="cafeMinus">−</button><output>'+count+'</output><button aria-label="'+p.name+' 추가" class="cafePlus">+</button></div>';
    const plus=card.querySelector('.cafePlus'),minus=card.querySelector('.cafeMinus');plus.disabled=s.busy||total>=12;minus.disabled=s.busy||!count;
    plus.onclick=()=>{if(!s.busy&&total<12){s.cart.set(id,count+1);refresh()}};minus.onclick=()=>{if(!s.busy&&count){if(count===1)s.cart.delete(id);else s.cart.set(id,count-1);refresh()}};
    items.append(card)
   }
   const done=s.opts.paid();paid.replaceChildren();
   if(done.length){const h=document.createElement('b');h.textContent='구매 완료 ✓';paid.append(h);for(const id of done){const p=WPROP[id];if(!p)continue;const im=document.createElement('img');im.src=p.src;im.alt=p.name;paid.append(im)}}
   paid.hidden=!done.length;pay.textContent='계산하기 · '+total+'코인';pay.disabled=s.busy||!total||bal<total;
   stow.disabled=s.busy||!done.length;balance.textContent='내 코인 '+bal+'개'+(total>bal?' · 부족해요':'');
  };
  pay.onclick=()=>{if(s.busy)return;const ids=[...s.cart].flatMap(([id,n])=>Array(n).fill(id));if(!ids.length||s.opts.balance()<ids.length)return;s.busy=true;if(s.opts.checkout(ids))s.cart.clear();s.busy=false;refresh()};
  stow.onclick=()=>{if(s.busy||!s.opts.paid().length)return;s.busy=true;s.opts.stow();s.busy=false;refresh()};
  refresh();
 }
 return {show,clear};
})();
