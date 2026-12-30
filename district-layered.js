'use strict';
/* Independent center-town winter day art. Original village navigation remains the authority. */
const DistrictLayered=(()=>{
 const dir='assets/district-layered/winter-center/';
 let m=null,loading=null,host=null,kind=null,token=0;
 function src(q){return q.rootPath?q.src:dir+q.src}
 function load(){
  if(loading)return loading;
  const decode=src=>new Promise((ok,no)=>{const i=new Image();i.onload=ok;i.onerror=()=>no(Error(src));i.src=src});
  loading=fetch(dir+'district_manifest.json?v=midWinter21candidate').then(r=>{if(!r.ok)throw Error('district manifest');return r.json()}).then(async v=>{
   const used=new Set(Object.values(v.layouts).flatMap(l=>l.layers.filter(x=>x.asset).map(x=>x.asset)));
   m=v;return v
  }).catch(e=>{console.warn('Layered district art unavailable, preserve legacy',e);loading=null;return null});
  return loading;
 }
 function clear(parent){++token;host?.remove();host=null;kind=null;parent?.removeAttribute('data-district-layered')}
 function place(parent,wide){
  if(!host||!m||host.parentNode!==parent)return;
  const [w,h]=m.layouts[kind].canvas;
  if(wide)Object.assign(host.style,{left:'0px',top:'0px',width:'100%',height:'100%'});
  else{
   const scale=Math.max(parent.clientWidth/w,parent.clientHeight/h),dw=w*scale,dh=h*scale;
   Object.assign(host.style,{left:(parent.clientWidth-dw)/2+'px',top:(parent.clientHeight-dh)*.34+'px',width:dw+'px',height:dh+'px'});
  }
 }
 async function show(parent,wide,time='day',season='winter'){
  if(!parent)return false;
  const target=wide?'landscape':'portrait',t=++token;
  if(host&&kind===target&&host.dataset.season===season&&host.parentNode===parent){host.dataset.districtTime=time;place(parent,wide);return true}
  const data=m||await load();if(!data||t!==token||!parent.isConnected)return false;
  const spec=data.layouts[target];if(!await DistrictSeasonArt.preload(spec.layers.filter(q=>q.asset).map(q=>DistrictSeasonArt.resolve('center',season,q.asset,src(data.assets[q.asset]))))||t!==token)return false;const [w,h]=spec.canvas,newHost=document.createElement('div');newHost.className='districtLayeredArt';newHost.dataset.districtTime=time;newHost.dataset.season=season;newHost.setAttribute('aria-hidden','true');
  for(const q of spec.layers){
   let el;
   if(q.kind==='shadow'){el=document.createElement('div');el.className='districtLayer districtShadow';el.style.opacity=q.opacity;}
   else{el=document.createElement('img');el.className='districtLayer';el.src=DistrictSeasonArt.resolve('center',season,q.asset,src(data.assets[q.asset]));el.alt='';el.draggable=false;el.dataset.bgReady='layered';}
   el.dataset.id=q.id;el.dataset.group=q.group||'shadow';
   Object.assign(el.style,{left:q.x/w*100+'%',top:q.y/h*100+'%',width:q.w/w*100+'%',height:q.h/h*100+'%',zIndex:String(q.z)});
   if(q.group==='cloud'){
    el.classList.add('districtCloud');el.style.setProperty('--cloud-width',q.w/w*100+'%');el.style.setProperty('--cloud-start-x',q.x/w*100+'%');
    const dur=q.duration||400;const phase=(q.x+q.w)/(w+q.w);el.style.animationDuration=dur+'s';el.style.animationDelay=(-Math.max(0,Math.min(1,phase))*dur)+'s';
   }
   newHost.append(el);if(el.tagName==='IMG'&&typeof FoliageMotion!=='undefined')DistrictSeasonArt.animate(el,season,q.asset);if(q.group==='sky'){const stars=document.createElement('div');stars.className='districtNightStars';for(let i=0;i<30;i++){const n=document.createElement('i');n.style.left=(3+(i*37%94))+'%';n.style.top=(3+(i*17%22))+'%';n.style.animationDelay=-(i%7)*.52+'s';stars.append(n)}newHost.append(stars)}
  }
  host?.remove();host=newHost;kind=target;parent.append(newHost);parent.dataset.districtLayered=kind;place(parent,wide);return true;
 }
 function rectFor(id){if(!host?.isConnected||!m||!kind)return null;const spec=m.layouts[kind],q=spec.buildings.find(b=>b.id===id);return q?{canvas:spec.canvas,rect:q.rect}:null;}
 return {show,clear,place,rectFor,get active(){return !!host?.isConnected}};
})();
