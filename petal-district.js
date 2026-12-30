'use strict';
/* Flower Street: separate art layers in the existing map frame.
   The existing map swipe, navigation, scenes and saves are still authoritative. */
const PetalDistrictLayered=(()=>{
 const dir='assets/district-layered/winter-petal/';
 let manifest=null,loading=null,host=null,kind=null,token=0;
 function src(q){return q.rootPath?q.src:dir+q.src}
 function load(){
  if(loading)return loading;
  const decode=url=>new Promise((ok,no)=>{const i=new Image();i.onload=ok;i.onerror=()=>no(Error(url));i.src=url});
  loading=fetch(dir+'petal_manifest.json?v=midWinter21candidate').then(r=>{if(!r.ok)throw Error('petal manifest');return r.json()}).then(async m=>{
   const used=new Set(Object.values(m.layouts).flatMap(l=>l.layers.filter(q=>q.asset).map(q=>q.asset)));
   manifest=m;return m;
  }).catch(e=>{console.warn('Petal district art unavailable; preserve original map',e);loading=null;return null});
  return loading;
 }
 function clear(parent){
  ++token;host?.remove();host=null;kind=null;parent?.removeAttribute('data-petal-layered');
 }
 function place(parent,wide){
  if(!host||!manifest||host.parentNode!==parent)return;
  const [w,h]=manifest.layouts[kind].canvas;
  if(wide)Object.assign(host.style,{left:'0px',top:'0px',width:'100%',height:'100%'});
  else{
   const scale=Math.max(parent.clientWidth/w,parent.clientHeight/h),dw=w*scale,dh=h*scale;
   Object.assign(host.style,{left:(parent.clientWidth-dw)/2+'px',top:(parent.clientHeight-dh)*.34+'px',width:dw+'px',height:dh+'px'});
  }
 }
 function stars(){
  const s=document.createElement('div');s.className='petalLayer petalCelestial';s.dataset.group='celestial';
  let seed=2177;const rr=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296};
  for(let i=0;i<31;i++){let star=document.createElement('i');star.className='petalStar';Object.assign(star.style,{left:(3+rr()*94)+'%',top:(2+rr()*24)+'%',animationDelay:(-rr()*5)+'s',animationDuration:(3+rr()*4)+'s'});s.append(star)}
  let moon=document.createElement('div');moon.className='petalMoon';s.append(moon);return s;
 }
 async function show(parent,wide,time,season='winter'){
  if(!parent)return false;
  const target=wide?'landscape':'portrait',t=++token,timeMode=time==='night'?'night':'day';
  if(host&&kind===target&&host.dataset.season===season&&host.parentNode===parent){host.dataset.petalTime=timeMode;place(parent,wide);return true;}
  const m=manifest||await load();if(!m||t!==token||!parent.isConnected)return false;
  const spec=m.layouts[target];if(!await DistrictSeasonArt.preload(spec.layers.filter(q=>q.asset).map(q=>DistrictSeasonArt.resolve('petal',season,q.asset,src(m.assets[q.asset]))))||t!==token)return false;const [w,h]=spec.canvas,el=document.createElement('div');
  el.className='petalLayeredArt';el.dataset.petalTime=timeMode;el.dataset.season=season;el.setAttribute('aria-hidden','true');
  for(const q of spec.layers){
   let n;
   if(q.kind==='shadow'){n=document.createElement('div');n.className='petalLayer petalShadow';n.style.opacity=q.opacity;}
   /* Winter park: independent ice art, shared with outdoor room. */
   else if(q.id==='park'&&season==='winter'){n=ParkCampfire.outdoor();n.classList.add('petalLayer');}
   else{n=document.createElement('img');n.className='petalLayer';n.src=DistrictSeasonArt.resolve('petal',season,q.asset,src(m.assets[q.asset]));n.alt='';n.draggable=false;n.dataset.bgReady='layered';}
   n.dataset.id=q.id;n.dataset.group=q.group||'shadow';Object.assign(n.style,{left:q.x/w*100+'%',top:q.y/h*100+'%',width:q.w/w*100+'%',height:q.h/h*100+'%',zIndex:String(q.z)});
   if(q.group==='cloud'){n.classList.add('petalCloud');n.style.setProperty('--cloud-width',q.w/w*100+'%');n.style.setProperty('--cloud-start-x',q.x/w*100+'%');const dur=q.duration||400;const phase=(q.x+q.w)/(w+q.w);n.style.animationDuration=dur+'s';n.style.animationDelay=(-Math.max(0,Math.min(1,phase))*dur)+'s';}
   el.append(n);if(n.tagName==='IMG')DistrictSeasonArt.animate(n,season,q.asset);if(q.group==='sky')el.append(stars());
  }
  try{await Promise.all([...el.querySelectorAll('img[src*="/unified/"],img[data-bg-ready="park"]')].map(n=>n.decode()))}catch(_){return false}if(t!==token||!parent.isConnected)return false;
  host?.remove();host=el;kind=target;parent.append(el);parent.dataset.petalLayered=kind;place(parent,wide);return true;
 }
 function rectFor(id,pinHost){
  if(!host?.isConnected||!manifest||!kind||!pinHost)return null;
  const spec=manifest.layouts[kind],q=spec.clicks.find(b=>b.id===id);if(!q)return null;
  const b=host.getBoundingClientRect(),p=pinHost.getBoundingClientRect(),[w,h]=spec.canvas,[x,y,rw,rh]=q.rect;
  return {left:(b.left-p.left+b.width*x/w)+'px',top:(b.top-p.top+b.height*y/h)+'px',width:b.width*rw/w+'px',height:b.height*rh/h+'px'};
 }
 return Object.freeze({show,clear,place,rectFor,get active(){return !!host?.isConnected}});
})();
