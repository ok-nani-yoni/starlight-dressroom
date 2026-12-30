'use strict';
/* Four separately painted, depth-registered winter wind street buildings.
 * The world map remains responsible for nav, saves and scene entry. */
const WindDistrictLayered=(()=>{
 const dir='assets/wind-district/winter/';
 let manifest=null,loading=null,host=null,kind=null,token=0,pending=null;
 const firPoses=Array.from({length:5},(_,i)=>'assets/district-mid-shared/fir-poses/fir-'+i+'.webp');
 let firReady;
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 function animateFir(im){
   // Each wind-street fir keeps its original painted geometry and anchor. Playback
   // uses separately decoded frame files, never fractional background atlas slices.
   if(reduce.matches)return;
   firReady??=Promise.all(firPoses.map(src=>new Promise(ok=>{const i=new Image();i.onload=()=>ok(true);i.onerror=()=>ok(false);i.src=src}))).then(a=>a.every(Boolean));
   firReady.then(ok=>{
     if(!ok||!im.isConnected||reduce.matches)return;
     const el=document.createElement('span');el.className='windLayer windFirMotion';
     el.style.cssText=im.style.cssText;el.dataset.layer=im.dataset.layer;el.dataset.group=im.dataset.group;
     el.style.setProperty('--wind-fir-phase',(-((Number(im.dataset.layer.match(/\d+/)?.[0])||5)*.73))+'s');
     im.replaceWith(el);
   })
 }
 function trainLayer(spec,w,h){
   const rail=spec.layers.find(q=>q.id==='rail_line');if(!rail)return null;
   const train=document.createElement('div');train.className='windTrainTrack';train.dataset.layer='passing_train';
   train.setAttribute('aria-hidden','true');
   // Track artwork rises slightly to the right. Keep the wheel contact on the
   // lower rail throughout, and rotate the carriage to match its own slope.
   const tw=spec.canvas[0]>spec.canvas[1]?286:230,th=tw*338/850;
   Object.assign(train.style,{left:0,top:0,width:'100%',height:'100%',zIndex:'4'});
   const carriage=document.createElement('div');carriage.className='windTrainCarriage';
   // The scenic service is the same 50-second timetable as the station.
   // Use one clock; opening either view does not restart the train cycle.
   if(typeof StationTrain!=='undefined'){
    carriage.style.setProperty('--wind-train-period',StationTrain.period+'ms');
    carriage.style.setProperty('--wind-train-offset',(-StationTrain.scheduleOffset())+'ms');
   }
   const y0=rail.y+rail.h*.76,y1=rail.y+rail.h*.37;
   carriage.style.setProperty('--train-w',tw/w*100+'%');
   carriage.style.setProperty('--train-h',th/h*100+'%');
   carriage.style.setProperty('--train-start-y',(y0-th)/h*100+'%');
   carriage.style.setProperty('--train-end-y',(y1-th)/h*100+'%');
   carriage.style.setProperty('--train-angle',(-Math.atan2(y0-y1,w)*180/Math.PI)+'deg');
   const shade=document.createElement('span');shade.className='windTrainShadow';carriage.append(shade);
   const im=document.createElement('img');im.src=dir+'mid-layers/train.webp';im.alt='';im.draggable=false;im.dataset.bgReady='layered';carriage.append(im);train.append(carriage);return train
 }
 function spaSteam(spec,w,h){
   const spa=spec.layers.find(q=>q.id==='spa');if(!spa)return null;
   const el=document.createElement('div');el.className='windSpaSteam';el.dataset.layer='spa_steam';el.setAttribute('aria-hidden','true');
   Object.assign(el.style,{left:spa.x/w*100+'%',top:spa.y/h*100+'%',width:spa.w/w*100+'%',height:spa.h/h*100+'%',zIndex:String(spa.z)});
   // The pool occupies the left half of the existing facade image.
   for(const [i,x,y] of [[0,22,72],[1,30,71],[2,39,72],[3,17,73]]){
      const puff=document.createElement('i');puff.style.left=x+'%';puff.style.top=y+'%';puff.style.animationDelay=(-i*1.8)+'s';el.append(puff);
   }return el
 }
 const supports=season=>['spring','summer','autumn','winter'].includes(season);
 function load(){
   if(loading)return loading;
   loading=fetch(dir+'wind_manifest.json?v=middle-style-1').then(r=>{if(!r.ok)throw Error('wind manifest');return r.json()}).then(async data=>{
    const assets=new Set(Object.values(data.layouts).flatMap(l=>l.layers.filter(q=>q.asset).map(q=>q.asset)));
    const decode=src=>new Promise((ok,no)=>{const im=new Image();im.onload=ok;im.onerror=()=>no(Error(src));im.src=src});
    
    manifest=data;return data
   }).catch(e=>{console.warn('Wind street art unavailable; keeping original map',e);loading=null;return null});
   return loading
 }
 function clear(parent){token++;pending=null;host?.remove();host=null;kind=null;parent?.removeAttribute('data-wind-district')}
 function place(parent,wide){
   if(!host||!manifest||host.parentNode!==parent)return;
   const [w,h]=manifest.layouts[kind].canvas;
   if(wide)Object.assign(host.style,{left:'0px',top:'0px',width:'100%',height:'100%'});
   else{
     const scale=Math.max(parent.clientWidth/w,parent.clientHeight/h),dw=w*scale,dh=h*scale;
     Object.assign(host.style,{left:(parent.clientWidth-dw)/2+'px',top:(parent.clientHeight-dh)*.34+'px',width:dw+'px',height:dh+'px'});
   }
 }
 async function show(parent,wide,time,season='winter'){
   if(!parent)return false;
   const layout=wide?'landscape':'portrait';
   if(host&&kind===layout&&host.dataset.season===season&&host.parentNode===parent){host.dataset.time=time;place(parent,wide);return true}
   const t=++token;pending={parent,layout,time};
   const data=manifest||await load();
   if(!data||t!==token||!parent.isConnected)return false;
   const spec=data.layouts[layout];if(!await DistrictSeasonArt.preload(spec.layers.filter(q=>q.asset).map(q=>DistrictSeasonArt.resolve('wind',season,q.asset,dir+data.assets[q.asset].src)))||t!==token)return false;const [w,h]=spec.canvas,next=document.createElement('div');
   next.className='windDistrictArt';next.setAttribute('aria-hidden','true');next.dataset.time=time;next.dataset.season=season;
   // Night sky is a separate light layer: stars never sit over the architecture.
   const stars=document.createElement('div');stars.className='windStars';stars.style.zIndex='1';
   for(let k=0;k<36;k++){
     const star=document.createElement('i'),x=(k*37.17+8)%100,y=(k*13.11+1)%23;
     star.style.left=x+'%';star.style.top=y+'%';star.style.width=star.style.height=(k%7===0?'3px':k%3===0?'2px':'1px');
     star.style.animationDuration=(3.5+k%5*.75)+'s';star.style.animationDelay=(-k*.49)+'s';stars.append(star)
   }
   next.append(stars);
   for(const q of spec.layers){
     let el;
     if(q.kind==='shadow'){
       el=document.createElement('span');el.className='windLayer windShadow';el.style.opacity=q.opacity
     }else{
       el=document.createElement('img');el.className='windLayer';el.src=DistrictSeasonArt.resolve('wind',season,q.asset,dir+data.assets[q.asset].src);el.alt='';el.draggable=false;el.dataset.bgReady='layered'
     }
     el.dataset.layer=q.id;el.dataset.group=q.group||'shadow';
     Object.assign(el.style,{left:q.x/w*100+'%',top:q.y/h*100+'%',width:q.w/w*100+'%',height:q.h/h*100+'%',zIndex:String(q.z)});
     if(q.group==='cloud'){
       el.classList.add('windCloud');el.style.setProperty('--wind-cloud-w',q.w/w*100+'%');el.style.setProperty('--wind-cloud-x',q.x/w*100+'%');
       const dur=q.duration||420,phase=(q.x+q.w)/(w+q.w);
       el.style.animationDuration=dur+'s';el.style.animationDelay=(-Math.max(0,Math.min(1,phase))*dur)+'s'
     }
     next.append(el);if(el.tagName==='IMG'){if(season==='winter'&&(q.asset==='fir'||q.asset==='shared_fir'))animateFir(el);else DistrictSeasonArt.animate(el,season,q.asset)}
   }
   const train=trainLayer(spec,w,h),steam=spaSteam(spec,w,h);if(train)next.append(train);if(steam)next.append(steam);
   try{await Promise.all([...next.querySelectorAll('img[src*="/unified/"]')].map(n=>n.decode()))}catch(_){return false}if(t!==token||!parent.isConnected)return false;
   host?.remove();host=next;kind=layout;pending=null;parent.append(next);parent.dataset.windDistrict=layout;place(parent,wide);return true
 }
 function buttonRect(id,pins){
   if(!host?.isConnected||!manifest||!kind)return null;
   const q=manifest.layouts[kind].buildings.find(b=>b.id===id);
   if(!q)return null;
   const [w,h]=manifest.layouts[kind].canvas,[x,y,bw,bh]=q.rect;
   const art=host.getBoundingClientRect(),r=pins.getBoundingClientRect();
   return {left:art.left-r.left+art.width*x/w,top:art.top-r.top+art.height*y/h,width:art.width*bw/w,height:art.height*bh/h}
 }
 return {supports,show,clear,place,buttonRect,get active(){return !!host?.isConnected}};
})();
