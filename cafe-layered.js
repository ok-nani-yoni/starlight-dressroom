'use strict';
const CafeLayered=(()=>{
 const folder='assets/cafe-layered/winter/';
 let manifest=null, loading=null, token=0, active=null, kind=null;
 function prepare(){
  if(loading)return loading;
  loading=fetch(folder+'cafe_manifest.json').then(r=>{if(!r.ok)throw Error('manifest');return r.json()}).then(async m=>{
   const paths=new Set(Object.values(m.layouts).flatMap(s=>s.layers.filter(p=>p.asset).map(p=>m.assets[p.asset].src)));
   paths.add(m.assets.window_night.src);
   await Promise.all([...paths].map(src=>new Promise((resolve,reject)=>{const i=new Image();i.onload=resolve;i.onerror=()=>reject(Error(src));i.src=folder+src})));
   return manifest=m;
  }).catch(e=>{console.warn('Cafe art fallback',e);loading=null;return null});
  return loading;
 }
 function clear(stage){token++;active?.remove();active=null;kind=null;stage?.removeAttribute('data-cafe-layered')}
 function theme(host,time){
  host.dataset.time=time||'day';
  const window=host.querySelector('[data-id="window_scenery"]');
  window.src=folder+manifest.assets[time==='night'?'window_night':'window_day'].src;
 }
 async function show(stage,o){
  if(!stage){clear(stage);return false}
  const next=o.wide?'landscape':'portrait',t=++token;
  if(active?.parentNode===stage&&kind===next){theme(active,o.time);return true}
  const m=manifest||await prepare();if(!m||t!==token||!stage.isConnected)return false;
  const host=document.createElement('div');host.id='wCafeLayers';host.setAttribute('aria-hidden','true');
  const spec=m.layouts[next],[w,h]=spec.canvas;
  for(const p of spec.layers){
   const e=document.createElement(p.asset?'img':'div');e.className='cafeLayer';
   if(p.asset){e.src=folder+m.assets[p.asset].src;e.alt='';e.draggable=false;e.dataset.group=p.group||'';if(p.flip)e.style.transform='scaleX(-1)'}
   else{e.classList.add(p.kind==='glow'?'cafeGlow':'cafeShadow');e.style.opacity=p.opacity??.22}
   e.dataset.id=p.id;
   Object.assign(e.style,{left:p.x/w*100+'%',top:p.y/h*100+'%',width:p.w/w*100+'%',height:p.h/h*100+'%',zIndex:String(p.z)});
   host.append(e)
  }
  theme(host,o.time);active?.remove();active=host;kind=next;
  stage.insertBefore(host,stage.querySelector('#wWallTint'));stage.dataset.cafeLayered=kind;return true;
 }
 return {show,clear,get active(){return !!active?.isConnected}};
})();
