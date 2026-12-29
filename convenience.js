/* Finite store consumables and separately layered convenience checkout. */
const ConvenienceStock=(()=>{
 const is=p=>['food','drink'].includes(p?.kind);
 const realBalance=s=>Math.max(0,Math.floor(Number(s.admin?(s.coinsReal??s.coins):s.coins)||0));
 function migrate(w=S.world){
  if(!w)return {};
  if(!w.storeConsumablesV1){
   w.storeStock=w.storeStock||{};
   for(const id of new Set(w.owned||[]))if(is(WPROP[id]))w.storeStock[id]=Math.max(0,Number(w.storeStock[id])||0)+1;
   w.storeConsumablesV1=1;save();
  }
  return w.storeStock||(w.storeStock={});
 }
 function count(id,w=S.world){return Math.max(0,Math.floor(Number(migrate(w)[id])||0));}
 function take(id,w=S.world){if(!is(WPROP[id]))return false;const stock=migrate(w);if(!count(id,w))return false;stock[id]=count(id,w)-1;return true;}
 function put(id,w=S.world){if(!is(WPROP[id]))return false;const stock=migrate(w);stock[id]=count(id,w)+1;return true;}
 return {is,realBalance,migrate,count,take,put};
})();
const ConvenienceStaff=(()=>{
 const asset='assets/convenience/';
 const newArt='assets/convenience-shelf/winter/';
 const items=['p_berry_milk','p_peach_soda','p_star_cookie','p_strawberry_roll','p_blueberry_cupcake','p_fruit_sando'];
 const [milk,soda,cookie,roll,cupcake,sando]=items;
 const row=(ids,centers,bottom,w,h)=>ids.map((id,i)=>[id,centers[i],bottom,w,h]);
 // Every on-shelf item is a real clickable product sprite; the same PNG is carried,
 // listed at checkout and withdrawn from the existing finite stock.
 const legacyProducts=items.map((id,i)=>[id,[6.8,13,21.5,29,37,45][i],41,6.6,9.8]);
 const products=[
  ...row([milk,milk,soda],[4.8,9.4,14],33.1,4.6,6.8),
  ...row([soda,milk,soda],[4.8,9.4,14],39.8,4.6,6.9),
  ...row([sando,sando,roll],[4.8,9.4,14],46.5,4.6,6.8),
  ...row([roll,cupcake,sando],[4.8,9.4,14],53.7,4.6,6.7),
  ...row([cookie,cookie,cookie,cupcake,cupcake],[20.3,25.55,30.8,36.05,41.3],29.7,5.1,8.8),
  ...row([roll,roll,roll,sando,sando],[20.3,25.55,30.8,36.05,41.3],40.1,5.1,9.2),
  ...row([cupcake,cookie,cookie,sando,cupcake],[20.3,25.55,30.8,36.05,41.3],50.0,5.1,9.2),
  ...row([cookie,cupcake],[89.25,94.1],29.45,4.6,8.4),
  ...row([sando,roll],[89.25,94.1],36.95,4.6,6.8)
 ];
 const fixtures=[['fridge',1.2,19.5,16.4,45.3],['rack',17.6,19.0,28.4,43.5],['wall_top',85.5,29.7,12.8,2.4],['wall_bottom',85.5,37.2,12.8,2.4],['plant_left',1.9,8.6,9.2,17.6],['wall_decor',85.5,18.3,12.8,2.1,'wall_top'],['plant_right',93.3,8.1,6.1,15.0]];
 const load=src=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>ok(src);i.onerror=no;i.src=src});

 let state=null;
 function clear(stage){document.querySelectorAll('.csGhost').forEach(n=>n.remove());if(state){clearInterval(state.blink);state.host.remove();state=null;}if(stage){delete stage.dataset.convenienceLayered;delete stage.dataset.convenienceShelf;}}
 function show(stage,opts){
  if(state?.stage===stage){state.opts=opts;const readiness=state.setLook();state.refresh();return readiness;}
  clear(stage);
  const host=document.createElement('div');host.id='wConvenienceLayers';
  host.innerHTML='<img class="csBackground" alt=""><div class="csFixtures" aria-hidden="true"></div><button class="csStaff" aria-label="편의점 직원"><img alt=""></button><img class="csCounter" src="'+asset+'counter.webp" alt=""><div class="csGreeting" hidden></div><div class="csShelf"></div><div class="csCart" aria-label="계산대"><div class="csCartItems"></div><button class="csCheckout"></button><small class="csBalance"></small><div class="csPaid"></div><button class="csStow">구매품 넣기</button></div>';
  stage.appendChild(host);
  const q=s=>host.querySelector(s), bg=q('.csBackground'), staff=q('.csStaff'), greeting=q('.csGreeting'), cart=q('.csCart'), entries=q('.csCartItems'), pay=q('.csCheckout');
  const s=state={stage,opts,host,bg,items:[],busy:false,blink:null};
  const art=q('.csFixtures'), shelf=q('.csShelf'), counter=q('.csCounter');let revision=0;
  // Retain original scenery until the new empty shell, shelf furniture and actual goods
  // are all decoded. A late load must never overwrite another venue or season.
  s.setLook=async()=>{
   const winter=s.opts.season==='winter',time=s.opts.time==='night'?'night':'day',key=s.opts.season+'/'+time;
   if(state!==s)return false;if(s.lookKey===key&&(stage.dataset.convenienceShelf||!winter))return true;
   const token=++revision;s.lookKey=key;
   if(!winter){bg.hidden=true;delete stage.dataset.convenienceLayered;delete stage.dataset.convenienceShelf;art.replaceChildren();counter.src=asset+'counter.webp';installProducts(legacyProducts);return true}
   const old=asset+time+'.webp';
   if(!stage.dataset.convenienceShelf){bg.hidden=false;bg.onload=()=>{if(state===s&&token===revision)stage.dataset.convenienceLayered='1'};bg.src=old}
   try{
    await Promise.all([newArt+time+'.webp',newArt+'counter.webp',...fixtures.map(f=>newArt+(f[5]||f[0])+'.webp'),...items.map(id=>WPROP[id].src)].map(load));
   }catch(e){if(state!==s||token!==revision)return false;delete stage.dataset.convenienceShelf;art.replaceChildren();bg.hidden=false;bg.src=old;counter.src=asset+'counter.webp';installProducts(legacyProducts);return false}
   if(state!==s||token!==revision)return false;
   const needArt=!stage.dataset.convenienceShelf;bg.hidden=false;bg.src=newArt+time+'.webp';
   stage.dataset.convenienceLayered='1';stage.dataset.convenienceShelf='1';host.dataset.time=time;
   if(needArt){art.replaceChildren(...fixtures.map(([id,x,y,w,h,assetId=id])=>{const el=document.createElement('img');el.src=newArt+assetId+'.webp';el.alt='';el.draggable=false;el.dataset.fixture=id;Object.assign(el.style,{left:x+'%',top:y+'%',width:w+'%',height:h+'%'});return el}));installProducts(products)}
   // Counter retains its independent existing fixture, replacing only the old baked pastries.
   counter.src=newArt+'counter.webp';installProducts(products.concat(row([cookie],[92.4],44.2,4.0,4.8),row([cupcake],[92.4],49.5,4.0,4.8)));return true;
  };
  const look={...SharedAvatar.defaults(0),name:'편의점 직원',hair:'bun',hairColor:'brown',eyes:'open',mouth:'smile',top:'uniform',bottom:'shorts',socks:'cream',shoes:'brown'};
  SharedAvatar.ready.then(ok=>{if(!ok||state!==s)return;let im=staff.querySelector('img');const normal=SharedAvatar.render(look,'smile','stand',false,'down'), closed=SharedAvatar.render({...look,eyes:'closed'},'happy','stand',false,'down');
    im.src=normal;s.blink=setInterval(()=>{if(state!==s)return;im.src=closed;setTimeout(()=>{if(state===s)im.src=normal},220)},4100);
    staff.onclick=()=>{greeting.textContent='어서 오세요! 무엇을 골라 볼까요?';greeting.hidden=false;im.src=closed;setTimeout(()=>{if(state===s){greeting.hidden=true;im.src=normal}},2100)};
  });
  const refresh=s.refresh=()=>{
    entries.replaceChildren();
    const quantities=new Map();for(const id of s.items)quantities.set(id,(quantities.get(id)||0)+1);
    for(const [id,num] of quantities){const p=WPROP[id],b=document.createElement('button');b.className='csCartItem';b.setAttribute('aria-label',p.name+' '+num+'개 중 1개 빼기');b.title=p.name+' '+num+'개';b.innerHTML='<img src="'+p.src+'" alt=""><span>'+p.name+' · '+num+'개</span><b>×</b>';b.onclick=()=>{if(!s.busy){s.items.splice(s.items.indexOf(id),1);refresh()}};entries.append(b)}
    const paid=s.opts.paid(), paidBox=q('.csPaid');paidBox.replaceChildren();
    for(const id of paid){const p=WPROP[id];if(!p)continue;const el=document.createElement('span');el.className='csPaidItem';el.innerHTML='<img src="'+p.src+'" alt="'+p.name+'"><b>구매 완료 ✓</b>';paidBox.append(el)}
    const bal=s.opts.balance(),total=s.items.length;
    cart.dataset.mode=total?(paid.length?'both':'unpaid'):(paid.length?'paid':'empty');
    entries.hidden=!total;pay.hidden=!total;paidBox.hidden=!paid.length;q('.csStow').hidden=!paid.length;q('.csStow').disabled=!paid.length;q('.csBalance').hidden=!total&&!paid.length;
    pay.textContent='계산하기 · '+total+'코인';pay.disabled=s.busy||!total||bal<total;
    q('.csBalance').textContent=(total?'상품 '+total+'개 · ':'')+'내 코인 '+bal+'개'+(total>bal?' · 코인이 부족해요':'');
  };
  const add=id=>{if(!s.busy&&s.items.length<12){s.items.push(id);refresh()}};
  function installProducts(list){
   shelf.replaceChildren();
   for(const [id,x,y,w,h] of list){const p=WPROP[id];if(!p)continue;const b=document.createElement('button');b.type='button';b.className='csShelfItem';b.dataset.product=id;if(x>85&&y>40)b.dataset.counter='1';b.style.left=x+'%';b.style.top=y+'%';b.style.width=w+'%';b.style.height=h+'%';b.setAttribute('aria-label',p.name);b.innerHTML='<img src="'+p.src+'" alt="" draggable="false">';shelf.append(b);
   let drag=null,lastPointer=-Infinity;
   b.onpointerdown=e=>{if(e.button!==0||drag)return;drag={x:e.clientX,y:e.clientY,id:e.pointerId};b.setPointerCapture(e.pointerId);e.preventDefault();e.stopPropagation();};
   b.onpointermove=e=>{if(!drag||drag.id!==e.pointerId)return;if(!drag.ghost&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>7){drag.ghost=document.createElement('img');drag.ghost.className='csGhost';drag.ghost.src=p.src;document.body.append(drag.ghost);cart.classList.add('target');counter.classList.add('target');}if(drag.ghost){drag.ghost.style.left=e.clientX+'px';drag.ghost.style.top=e.clientY+'px'}};
   const end=e=>{if(!drag||drag.id!==e.pointerId)return;const d=drag;drag=null;lastPointer=performance.now();d.ghost?.remove();cart.classList.remove('target');counter.classList.remove('target');if(e.type==='pointercancel')return;const hit=el=>{const r=el.getBoundingClientRect();return r.width>0&&r.height>0&&e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom};if(!d.ghost||hit(counter)||hit(cart))add(id)};
   b.onpointerup=end;b.onpointercancel=end;b.onclick=e=>{if(e.detail===0&&performance.now()-lastPointer>500)add(id)};
  }
  }
  const readiness=s.setLook();
  pay.onclick=()=>{if(s.busy||!s.items.length||s.opts.balance()<s.items.length)return;s.busy=true;const ids=s.items.slice();if(s.opts.checkout(ids))s.items.length=0;s.busy=false;refresh()};
  q('.csStow').onclick=()=>{if(!s.busy&&s.opts.paid().length){s.busy=true;s.opts.stow();s.busy=false;refresh()}};
  refresh();return readiness;
 }
 return {show,clear};
})();
