'use strict';
const ParkFoliage=(()=>{
 const f='assets/plaza-layered/winter-day/layers/fir.webp',b='assets/district-layered/winter-petal/layers/flowerBush.webp';
 const layouts={
  wide:[['park-fir-mid',f,72.7,26.5,8.9,22.5],['park-flowers-left',b,2,56.5,12,7],['park-flowers-right',b,84,52,14,8],['park-flowers-front',b,80.5,91.5,16,9.3]],
  tall:[['park-fir-mid',f,19.5,31.5,14,14.6],['park-flowers-left',b,0,53,22,6.2],['park-flowers-right',b,79,68,24,6.5],['park-flowers-front',b,43,94.5,25,6.8]]
 };
 function clear(stage){stage?.querySelector('#wParkFoliage')?.remove()}
 function show(stage,opts){
  if(!stage||opts.season!=='winter'){clear(stage);return;}
  const kind=opts.wide?'wide':'tall';let host=stage.querySelector('#wParkFoliage');
  if(host?.dataset.kind===kind){host.dataset.time=opts.time;return;}
  clear(stage);host=document.createElement('div');host.id='wParkFoliage';host.dataset.kind=kind;host.dataset.time=opts.time;host.setAttribute('aria-hidden','true');
  for(const [id,src,x,y,w,h] of layouts[kind]){
   const im=document.createElement('img');im.className='parkPlant';im.alt='';im.src=src;im.dataset.layer=id;im.draggable=false;
   Object.assign(im.style,{left:x+'%',top:y+'%',width:w+'%',height:h+'%'});host.append(im);FoliageMotion.attach(im)
  }
  stage.append(host);
 }
 return {show,clear}
})();
