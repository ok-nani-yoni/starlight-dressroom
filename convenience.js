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
 // KST midnight, 06:00, 12:00, 18:00. Device timezone never changes the cycle.
 const cycleNow=()=>Math.floor((Date.now()+9*3600000)/(6*3600000));
 const layout=products.concat(row([cookie],[92.4],44.2,4,4.8),row([cupcake],[92.4],49.5,4,4.8));
 const validId=id=>items.includes(id)&&!!WPROP[id];
 // Rotate real product assortments and quantities, not artificial stock icons.
 const assortments=[
  {drinks:[milk,soda,milk],chilled:[sando,roll,sando,cupcake],dry:[cookie,cupcake,roll,sando]},
  {drinks:[soda,soda,milk],chilled:[cupcake,sando,cupcake],dry:[cookie,cookie,sando,cupcake]},
  {drinks:[milk,milk,soda],chilled:[roll,roll,sando],dry:[roll,sando,cupcake,roll]},
  {drinks:[soda,milk,soda],chilled:[sando,cupcake,roll],dry:[cookie,roll,cookie,sando]}
 ];
 function idAt(cycle,index){const plan=assortments[((cycle%4)+4)%4],pool=index<6?plan.drinks:index<12?plan.chilled:plan.dry;
  return pool[(index+Math.floor(cycle/4))%pool.length];
 }
 function stock(){
  const w=S.world,now=cycleNow();let sh=w.storeShelfV2;
  if(!sh||!Number.isSafeInteger(sh.cycle)||sh.cycle<0){
   sh=w.storeShelfV2={cycle:now,sold:[],cart:[]};save();
  }else{
   if(!Array.isArray(sh.sold))sh.sold=[];
   if(!Array.isArray(sh.cart))sh.cart=[];
   if(now>sh.cycle){sh.cycle=now;sh.sold=[];save()}
  }
  return sh;
 }
 const occupied=(sh,slot)=>sh.sold.includes(slot)||sh.cart.some(x=>x.cycle===sh.cycle&&x.slot===slot);
 const fixtures=[['fridge',1.2,19.5,16.4,45.3],['rack',17.6,19.0,28.4,43.5],['wall_top',85.5,29.7,12.8,2.4],['wall_bottom',85.5,37.2,12.8,2.4],['plant_left',1.9,8.6,9.2,17.6],['wall_decor',85.5,18.3,12.8,2.1,'wall_top'],['plant_right',93.3,8.1,6.1,15.0]];
 const load=src=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>ok(src);i.onerror=no;i.src=src});

 let state=null;
 function clear(stage){if(state){state.abortDrag?.();clearInterval(state.blink);clearInterval(state.stockTimer);state.host.remove();state=null;}document.querySelectorAll('.csGhost').forEach(n=>n.remove());if(stage){delete stage.dataset.convenienceLayered;delete stage.dataset.convenienceShelf;}}
 function show(stage,opts){
  if(state?.stage===stage){state.opts=opts;const readiness=state.setLook();state.pulse?.();state.refresh();return readiness;}
  clear(stage);
  const host=document.createElement('div');host.id='wConvenienceLayers';
  host.innerHTML='<img class="csBackground" alt=""><div class="csFixtures" aria-hidden="true"></div><button class="csStaff" aria-label="편의점 직원"><img alt=""></button><img class="csCounter" src="'+asset+'counter.webp" alt=""><div class="csGreeting" hidden></div><div class="csShelf"></div><div class="csCart" aria-label="계산대"><div class="csCartItems"></div><button class="csCheckout"></button><small class="csBalance"></small><div class="csPaid"></div><button class="csStow">구매품 넣기</button></div>';
  stage.appendChild(host);
  const q=s=>host.querySelector(s), bg=q('.csBackground'), staff=q('.csStaff'), greeting=q('.csGreeting'), cart=q('.csCart'), entries=q('.csCartItems'), pay=q('.csCheckout');
  const s=state={stage,opts,host,bg,busy:false,blink:null,stockTimer:null,drag:null};
  const art=q('.csFixtures'), shelf=q('.csShelf'), counter=q('.csCounter');let revision=0;
  // Retain original scenery until the new empty shell, shelf furniture and actual goods
  // are all decoded. A late load must never overwrite another venue or season.
  s.setLook=async()=>{
   const time=s.opts.time==='night'?'night':'day',key=s.opts.season+'/'+time;
   if(state!==s)return false;if(s.lookKey===key&&stage.dataset.convenienceShelf)return true;
   const token=++revision;s.lookKey=key;
   try{await Promise.all([newArt+time+'.webp',newArt+'counter.webp',...fixtures.map(f=>newArt+(f[5]||f[0])+'.webp'),...items.map(id=>WPROP[id].src)].map(load));}
   catch(e){if(state!==s||token!==revision)return false;delete stage.dataset.convenienceShelf;art.replaceChildren();shelf.replaceChildren();bg.hidden=true;return false}
   if(state!==s||token!==revision)return false;
   const needArt=!stage.dataset.convenienceShelf;bg.hidden=false;bg.src=newArt+time+'.webp';
   stage.dataset.convenienceLayered='1';stage.dataset.convenienceShelf='1';host.dataset.time=time;host.dataset.season=s.opts.season;
   if(needArt){art.replaceChildren(...fixtures.map(([id,x,y,w,h,assetId=id])=>{const el=document.createElement('img');el.src=newArt+assetId+'.webp';el.alt='';el.draggable=false;el.dataset.fixture=id;Object.assign(el.style,{left:x+'%',top:y+'%',width:w+'%',height:h+'%'});return el}));
    const shade=document.createElement('div');shade.className='csSeasonShade';shade.innerHTML='<i></i><i></i><i></i>';art.append(shade);
   }
   counter.src=newArt+'counter.webp';s.abortDrag?.();installProducts();return true;
  };
  const look={...SharedAvatar.defaults(0),name:'편의점 직원',hair:'bun',hairColor:'brown',eyes:'open',mouth:'smile',top:'uniform',bottom:'shorts',socks:'cream',shoes:'brown'};
  SharedAvatar.ready.then(ok=>{if(!ok||state!==s)return;let im=staff.querySelector('img');const normal=SharedAvatar.render(look,'smile','stand',false,'down'), closed=SharedAvatar.render({...look,eyes:'closed'},'happy','stand',false,'down');
    im.src=normal;s.blink=setInterval(()=>{if(state!==s)return;im.src=closed;setTimeout(()=>{if(state===s)im.src=normal},220)},4100);
    staff.onclick=()=>{greeting.textContent='어서 오세요! 무엇을 골라 볼까요?';greeting.hidden=false;im.src=closed;setTimeout(()=>{if(state===s){greeting.hidden=true;im.src=normal}},2100)};
  });
  const refresh=s.refresh=()=>{
    if(s.drag)return;const sh=stock();entries.replaceChildren();
    for(const item of sh.cart){const p=WPROP[item.id];if(!p)continue;const b=document.createElement('button');b.type='button';b.className='csCartItem';b.dataset.product=item.id;b.dataset.slot=item.slot;b.dataset.cycle=item.cycle;b.setAttribute('aria-label',p.name+' · 진열대로 돌려놓기');b.title=p.name;b.innerHTML='<img src="'+p.src+'" alt="" draggable="false"><span>'+p.name+'</span>';entries.append(b);bindDrag(b,'cart',item);}
    const paid=s.opts.paid(), paidBox=q('.csPaid');paidBox.replaceChildren();
    for(const id of paid){const p=WPROP[id];if(!p)continue;const el=document.createElement('span');el.className='csPaidItem';el.innerHTML='<img src="'+p.src+'" alt="'+p.name+'"><b>구매 완료 ✓</b>';paidBox.append(el)}
    const bal=s.opts.balance(),total=sh.cart.length;
    cart.dataset.mode=total?(paid.length?'both':'unpaid'):(paid.length?'paid':'empty');
    entries.hidden=!total;pay.hidden=!total;paidBox.hidden=!paid.length;q('.csStow').hidden=!paid.length;q('.csStow').disabled=!paid.length;q('.csBalance').hidden=!total&&!paid.length;
    pay.textContent='계산하기 · '+total+'코인';pay.disabled=s.busy||!total||bal<total;
    q('.csBalance').textContent=(total?'상품 '+total+'개 · ':'')+'내 코인 '+bal+'개'+(total>bal?' · 코인이 부족해요':'');
  };
  // Store reservations are per slot, and paid status is committed together with balance.
  function add(item){const sh=stock();if(s.busy||item.cycle!==sh.cycle||occupied(sh,item.slot)||sh.cart.length>=12)return;
   sh.cart.push(item);save();installProducts();refresh();
  }
  function giveBack(item){const sh=stock();if(s.busy)return;const i=sh.cart.findIndex(x=>x.cycle===item.cycle&&x.slot===item.slot&&x.id===item.id);
   if(i<0)return;sh.cart.splice(i,1);save();installProducts();refresh();
  }
  function hit(el,x,y){if(!el)return false;const r=el.getBoundingClientRect();return r.width>0&&r.height>0&&x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom}
  function hitShelf(x,y){return [...art.querySelectorAll('[data-fixture="fridge"],[data-fixture="rack"],[data-fixture="wall_top"],[data-fixture="wall_bottom"],[data-fixture="wall_decor"]')].some(f=>hit(f,x,y))||[...shelf.querySelectorAll('.csShelfSlot')].some(f=>hit(f,x,y))}
  function endDrag(e,cancel=false){const d=s.drag;if(!d||e&&e.pointerId!==d.pointer)return;s.drag=null;
   if(d.moving){d.node.classList.remove('csGhost','csDragging');d.node.style.cssText='';d.source.prepend(d.node);}
   cart.classList.remove('target');counter.classList.remove('target');shelf.classList.remove('returnTarget');d.source.classList.remove('dragging');
   if(!cancel&&d.moving&&e){if(d.kind==='shelf'&&(hit(counter,e.clientX,e.clientY)||hit(cart,e.clientX,e.clientY)))add(d.item);else if(d.kind==='cart'&&hitShelf(e.clientX,e.clientY))giveBack(d.item);}
  }
  s.abortDrag=()=>endDrag(null,true);
  function bindDrag(b,kind,item){
   b.onpointerdown=e=>{if(e.button!==0||s.drag||s.busy)return;s.drag={pointer:e.pointerId,x:e.clientX,y:e.clientY,source:b,node:b.querySelector('img'),kind,item,moving:false};b.setPointerCapture(e.pointerId);e.preventDefault();e.stopPropagation()};
   b.onpointermove=e=>{const d=s.drag;if(!d||d.source!==b||d.pointer!==e.pointerId)return;
    if(!d.moving&&Math.hypot(e.clientX-d.x,e.clientY-d.y)>6){d.moving=true;const r=d.node.getBoundingClientRect();d.node.classList.add('csGhost','csDragging');Object.assign(d.node.style,{width:r.width+'px',height:r.height+'px'});document.body.append(d.node);b.classList.add('dragging');if(kind==='shelf'){cart.classList.add('target');counter.classList.add('target')}else shelf.classList.add('returnTarget')}
    if(d.moving){d.node.style.left=e.clientX+'px';d.node.style.top=e.clientY+'px'}
   };
   b.onpointerup=e=>endDrag(e);b.onpointercancel=e=>endDrag(e,true);b.onlostpointercapture=e=>endDrag(e,true);
   // Keyboard access only: direct physical drag is required for touchscreen/mouse.
   b.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();if(kind==='shelf')add(item);else giveBack(item)}};
  }
  function installProducts(){
   if(state!==s||!stage.dataset.convenienceShelf)return;const sh=stock();s.lastCycle=sh.cycle;shelf.replaceChildren();
   for(let slot=0;slot<layout.length;slot++){const [,x,y,w,h]=layout[slot],id=idAt(sh.cycle,slot),p=WPROP[id];if(!p)continue;
    const empty=occupied(sh,slot),b=document.createElement(empty?'div':'button');b.className='csShelfSlot'+(empty?' csEmpty':' csShelfItem');b.dataset.slot=slot;b.dataset.product=id;if(x>85&&y>40)b.dataset.counter='1';Object.assign(b.style,{left:x+'%',top:y+'%',width:w+'%',height:h+'%'});shelf.append(b);
    if(!empty){b.type='button';b.setAttribute('aria-label',p.name+' · 계산대로 끌기');b.innerHTML='<img src="'+p.src+'" alt="" draggable="false">';bindDrag(b,'shelf',{id,slot,cycle:sh.cycle})}
   }
  }
  s.pulse=()=>{if(state!==s||s.drag)return;const sh=stock();if(sh.cycle!==s.lastCycle&&stage.dataset.convenienceShelf){installProducts();refresh()}};
  s.stockTimer=setInterval(s.pulse,1000);
  const readiness=s.setLook();
  pay.onclick=()=>{if(s.busy||s.drag)return;const sh=stock(),cart=sh.cart.slice();if(!cart.length||s.opts.balance()<cart.length)return;s.busy=true;
   const priorSold=sh.sold.slice();sh.sold.push(...cart.filter(item=>item.cycle===sh.cycle).map(item=>item.slot));sh.cart=[];
   if(!s.opts.checkout(cart.map(item=>item.id))){sh.sold=priorSold;sh.cart=cart}
   s.busy=false;installProducts();refresh()
  };
  q('.csStow').onclick=()=>{if(!s.busy&&s.opts.paid().length){s.busy=true;s.opts.stow();s.busy=false;refresh()}};
  refresh();return readiness;
 }
 return {show,clear};
})();
