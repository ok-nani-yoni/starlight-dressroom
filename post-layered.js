'use strict';
const PostLayered=(()=>{
 const root='assets/post-layered/winter/';let manifest=null,pending=null,token=0,host=null,kind=null,clockTimer=null,giftState="closed";
 function prepare(){
  if(pending)return pending;
  pending=fetch(root+'post_manifest.json?v=clock1').then(r=>{if(!r.ok)throw Error('post manifest');return r.json()}).then(async m=>{
   await Promise.all(Object.values(m.assets).map(a=>new Promise((ok,no)=>{const i=new Image();i.onload=ok;i.onerror=no;i.src=root+a.src})));
   return manifest=m;
  }).catch(e=>{console.warn('Post layer unavailable; legacy post background kept',e);pending=null;return null});
  return pending;
 }
 function stopClock(){if(clockTimer!==null){clearTimeout(clockTimer);clockTimer=null}}
 function tickClock(){stopClock();if(!host?.isConnected||document.hidden)return;const n=new Date(),sec=n.getSeconds(),min=n.getMinutes(),hour=n.getHours();const svg=host.querySelector('.postClockHands');if(!svg)return;
  const turn=(id,value)=>svg.querySelector('[data-hand="'+id+'"]').setAttribute('transform','rotate('+value+' 106.5 105.5)');
  turn('hour',(hour%12)*30+min*.5+sec/120);turn('minute',min*6+sec*.1);turn('second',sec*6);
  svg.dataset.localTime=[hour,min,sec].map(v=>String(v).padStart(2,'0')).join(':');
  clockTimer=setTimeout(tickClock,1000-(Date.now()%1000)+12);
 }
 function clockText(){const d=new Date(),h=d.getHours();return (h<12?'오전':'오후')+' '+(h%12||12)+':'+String(d.getMinutes()).padStart(2,'0')}
 document.addEventListener('visibilitychange',()=>document.hidden?stopClock():tickClock());
 function clear(stage){token++;stopClock();giftState="closed";if(host)host.remove();host=null;kind=null;stage?.removeAttribute('data-post-layered')}
 function theme(h,time){h.dataset.time=time;const view=h.querySelector('[data-id="outside"]');if(view)view.src=root+manifest.assets['outside_'+time].src}
 function build(m,key,time){
  const h=document.createElement('div');h.id='wPostLayers';h.setAttribute('aria-hidden','true');
  for(const p of m.layouts[key].layers){
   let e;
   if(p.id==='gift'){
    // Existing closed gift is already an independent illustration. Split the same illustration
    // into a lid and body for the open state; never overlay a second full-size gift.
    e=document.createElement('div');e.className='postLayer postGift';e.dataset.group=p.group;
    e.innerHTML='<img class="postGiftClosed" alt="" draggable="false"><svg class="postGiftInside" viewBox="0 0 263 221" preserveAspectRatio="none"><path d="M8 92 128 54 255 93 145 139Z" fill="#d19c76" stroke="#805039" stroke-width="3" stroke-linejoin="round"/><path d="M20 93 130 63 243 94 145 128Z" fill="#875f55"/><path d="M20 93 145 128 243 94 145 139Z" fill="#efd2a3"/></svg><img class="postGiftBody" alt="" draggable="false"><img class="postGiftLid" alt="" draggable="false">';
    for(const img of e.querySelectorAll('img'))img.src=root+m.assets[p.asset].src;
    e.dataset.state=giftState;
   }else if(p.id==='clock'){
    e=document.createElement('div');e.className='postLayer postClock';e.dataset.group=p.group;
    const face=document.createElement('img');face.src=root+m.assets[p.asset].src;face.alt='';face.draggable=false;face.dataset.group=p.group;e.append(face);
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('class','postClockHands');svg.setAttribute('viewBox','0 0 213 214');svg.setAttribute('preserveAspectRatio','none');svg.innerHTML='<path data-hand="hour" d="M106.5 106 V62" stroke="#74432f" stroke-width="8.2" stroke-linecap="round"/><path data-hand="minute" d="M106.5 106 V44" stroke="#74432f" stroke-width="6.5" stroke-linecap="round"/><path data-hand="second" d="M106.5 113 V34" stroke="#b85e73" stroke-width="2.3" stroke-linecap="round"/><circle cx="106.5" cy="105.5" r="8.3" fill="#e2bde8" stroke="#74432f" stroke-width="2.6"/>';e.append(svg);
   }else{e=document.createElement(p.kind==='shadow'?'div':'img');e.className='postLayer'+(p.kind==='shadow'?' postShadow':'');if(p.kind!=='shadow'){e.src=root+m.assets[p.asset].src;e.alt='';e.draggable=false;e.dataset.group=p.group;}}
   e.dataset.id=p.id;Object.assign(e.style,{left:p.x+'%',top:p.y+'%',width:p.w+'%',height:p.h+'%',zIndex:String(p.z)});h.append(e);
  }
  theme(h,time);return h;
 }
 function attachFx(stage){
  if(stage._postLayerFx)return;stage._postLayerFx=true;
  stage.addEventListener('click',e=>{
   if(!stage.dataset.postLayered||!host)return;
   const key=e.target.closest?.('[data-hot]')?.dataset.hot;
   const map={giftbox:'gift',mail:'mail',bell:'bell',clock:'clock',shelf:'gift_shelf'},node=host.querySelector('[data-id="'+map[key]+'"]');
   if(!node||key==='giftbox')return;node.classList.remove('postPulse');void node.offsetWidth;node.classList.add('postPulse');setTimeout(()=>node.classList.remove('postPulse'),400);
  });
 }
 async function show(stage,o){
  if(!stage||o.season!=='winter'){clear(stage);return false}
  const key=o.wide?'landscape':'portrait',t=++token,time=o.time==='night'?'night':'day';
  if(host?.parentNode===stage&&kind===key){theme(host,time);tickClock();return true}
  const m=manifest||await prepare();if(!m||token!==t||!stage.isConnected)return false;
  stopClock();if(host)host.remove();host=build(m,key,time);kind=key;stage.insertBefore(host,stage.querySelector('#wWallTint'));stage.dataset.postLayered=kind;attachFx(stage);tickClock();return true;
 }
 function giftVisual(state){
  giftState=state;
  const gift=host?.querySelector('.postGift');
  if(!gift)return false;
  gift.dataset.state=state;return true;
 }
 function hotspot(id){
  const p=host&&manifest?.layouts[kind]?.layers.find(x=>x.id===({giftbox:'gift',mail:'mail',shelf:'gift_shelf'}[id]||id));
  return p?[p.x,p.y,p.w,p.h]:null;
 }
 return {show,clear,clockText,giftVisual,hotspot,get active(){return !!host?.isConnected}};
})();
