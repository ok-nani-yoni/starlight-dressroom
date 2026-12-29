'use strict';
/* Layered shop art, isolated from gameplay and saves. Native and portrait furniture
 * positions correspond to the existing shop hotspot/seat/floor manifest. */
const ShopLayered=(()=>{
 const folder='assets/shop-layered/winter/';let manifest=null,loading=null,host=null,kind=null,token=0,blink=null,hit=null;
 function prepare(){ShopTrial.warm();if(loading)return loading;
  loading=fetch(folder+'shop_manifest.json').then(r=>{if(!r.ok)throw Error('shop manifest');return r.json()}).then(async m=>{
   const used=new Set(['outside_day','outside_night']);for(const l of Object.values(m.layouts))for(const q of l.layers)if(q.asset)used.add(q.asset);
   await Promise.all([...used].map(id=>new Promise((resolve,reject)=>{const im=new Image();im.onload=resolve;im.onerror=()=>reject(Error(id));im.src=folder+m.assets[id].src})));
   manifest=m;return m;
  }).catch(e=>{loading=null;console.warn('Layered shop unavailable; preserving old shop',e);return null});return loading
 }
 function clear(stage){ShopTrial.clear();token++;clearInterval(blink);blink=null;hit?.remove();hit=null;host?.remove();host=null;kind=null;stage?.removeAttribute('data-shop-layered');stage?.removeAttribute('data-shop-time')}
 function theme(time){if(!host)return;host.dataset.time=time;const view=host.querySelector('[data-id=outside]');if(view)view.src=folder+manifest.assets[time==='night'?'outside_night':'outside_day'].src;}
 async function show(stage,o){
  if(!stage||o.season!=='winter'){clear(stage);return false}
  const k=o.wide?'landscape':'portrait',t=++token;
  if(host&&host.parentNode===stage&&kind===k){theme(o.time);stage.dataset.shopTime=o.time;ShopTrial.mount(stage,host,manifest,k);return true}
  const m=manifest||await prepare();if(!m||token!==t||!stage.isConnected)return false;
  const n=document.createElement('div');n.id='wShopLayers';
  for(const p of m.layouts[k].layers){
   const e=document.createElement(p.kind==='shadow'?'div':'img');e.className='shopLayer'+(p.kind==='shadow'?' shopShadow':'');
   if(p.kind!=='shadow'){e.src=folder+m.assets[p.asset].src;e.alt='';e.draggable=false}
   e.dataset.id=p.id;e.dataset.group=p.group;Object.assign(e.style,{left:p.x+'%',top:p.y+'%',width:p.w+'%',height:p.h+'%',zIndex:String(p.z)});n.append(e);
  }
  const clerk=document.createElement('div');clerk.className='shopClerk';clerk.setAttribute('aria-hidden','true');const pic=document.createElement('img');pic.alt='';pic.draggable=false;clerk.append(pic);const sign=document.createElement('span');sign.textContent='의상 구매';clerk.append(sign);n.append(clerk);
  clearInterval(blink);blink=null;hit?.remove();hit=null;host?.remove();host=n;kind=k;stage.insertBefore(host,stage.querySelector('#wWallTint')||null);theme(o.time);
  const look={...SharedAvatar.defaults(0),name:'옷가게 직원',hair:'bun',hairColor:'brown',mouth:'smile',top:'uniform',bottom:'shorts_white'};
  SharedAvatar.preloadCore().then(ok=>{if(!ok||host!==n)return;const normal=SharedAvatar.render(look,'smile','stand',false,'down'),closed=SharedAvatar.render({...look,eyes:'closed'},'happy','stand',false,'down');pic.src=normal;blink=setInterval(()=>{if(host!==n)return;pic.src=closed;setTimeout(()=>{if(host===n)pic.src=normal},220)},4400);});
  hit=document.createElement('button');hit.type='button';hit.className='shopClerkHit';hit.setAttribute('aria-label','옷가게 직원 · 의상 구매');hit.addEventListener('click',e=>{e.stopPropagation();ClothingShop.open()});stage.append(hit);stage.dataset.shopLayered=k;stage.dataset.shopTime=o.time;ShopTrial.mount(stage,host,manifest,k);return true
 }
 return {show,clear,get active(){return !!host?.isConnected}};
})();
