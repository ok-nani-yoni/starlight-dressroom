'use strict';
/* Independent winter room art candidate. Original game saved geometry/state remains untouched.
 * Manifest coords are actual full stage art pixels, normalized to stage at render. */
const RoomLayered=(()=>{
 const folder='assets/room-layered/winter/';
 let manifest=null,loading=null,token=0,activeHost=null,activeKind=null,pending=null;
 function prepare(){
  if(loading)return loading;
  const preload=url=>new Promise((resolve,reject)=>{const im=new Image();im.onload=resolve;im.onerror=()=>reject(Error(url));im.src=url});
  loading=fetch(folder+'room_manifest.json?v=wardrobe1').then(r=>{if(!r.ok)throw Error('room manifest');return r.json()}).then(async m=>{
   const paths=new Set(Object.values(m.assets).map(a=>a.src));
   for(const layout of Object.values(m.layouts)) paths.add(layout.quiltOverlay);
   await Promise.all([...paths].map(url=>preload(folder+url)));
   manifest=m;return m;
  }).catch(e=>{console.warn('Layered room art unavailable, retaining legacy room',e);loading=null;return null;});
  return loading;
 }
 function clear(stage){
  token++;pending=null;
  if(activeHost)activeHost.remove();activeHost=null;activeKind=null;
  stage?.removeAttribute('data-room-layered');stage?.removeAttribute('data-room-time');
 }
 function applyTheme(host,o){
  host.dataset.wall=o.wall||'pink';host.dataset.floor=o.floor||'wood';host.dataset.time=o.time||'day';host.dataset.light=o.light?'on':'off';
  const view=host.querySelector('[data-id="outside"]');
  if(view)view.src=folder+manifest.assets[o.time==='night'?'outside_night':'outside_day'].src;
 }
 function build(m,kind,o){
  const host=document.createElement('div');host.id='wRoomLayers';host.setAttribute('aria-hidden','true');
  const spec=m.layouts[kind],[w,h]=spec.canvas;
  const rect=(e,p)=>Object.assign(e.style,{left:p.x/w*100+'%',top:p.y/h*100+'%',width:p.w/w*100+'%',height:p.h/h*100+'%',zIndex:String(p.z)});
  for(const p of spec.layers){
   let e;
   if(p.kind==='shadow'){
    e=document.createElement('div');e.className='roomLayer roomContactShadow';e.style.opacity=p.opacity??.2;
   }else{
    e=document.createElement('img');e.className='roomLayer';e.alt='';e.draggable=false;e.src=folder+m.assets[p.asset].src;
    e.dataset.group=p.group;
    if(['wall','floor'].includes(p.group)){const tint=document.createElement('div');tint.className='roomLayer roomThemeTint';tint.dataset.tint=p.group;rect(tint,p);tint.style.zIndex=String(p.z+1);host.append(tint)}
   }
   e.dataset.id=p.id;rect(e,p);host.append(e);
  }
  applyTheme(host,o);return host;
 }
 async function show(stage,o){
  if(!stage||o.season!=='winter'){clear(stage);return false}
  const kind=o.wide?'landscape':'portrait',t=++token;
  pending={stage,o,t};
  if(activeHost&&activeHost.parentNode===stage&&activeKind===kind){applyTheme(activeHost,o);stage.dataset.roomTime=o.time||'day';return true}
  const m=manifest||await prepare();
  if(!m||token!==t||!stage.isConnected)return false;
  const newHost=build(m,kind,o);
  if(activeHost)activeHost.remove();activeHost=newHost;activeKind=kind;
  // Keep the original image for failover; layering never intercepts taps.
  const before=stage.querySelector('#wWallTint');stage.insertBefore(newHost,before||null);
  stage.dataset.roomLayered=kind;stage.dataset.roomTime=o.time||'day';pending=null;return true;
 }
 function quiltSrc(wide){return activeKind=== (wide?'landscape':'portrait')&&manifest?folder+manifest.layouts[activeKind].quiltOverlay:null}
 return {show,clear,quiltSrc,get active(){return !!activeHost?.isConnected}};
})();
