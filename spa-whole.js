'use strict';
/* SPA_WHOLE_212 — approved complete illustration is the immutable composition.
   Only the original cloud/steam pixels are separated into moving delta mattes.
   Never stretch a piece independently from the stage or repaint the architecture. */
const SpaWhole=(()=>{
 const PATH='assets/spa-whole/', W=1672,H=941, version='spa-whole-winter-v1';
 const winter='district21_spa_winter_day.webp';
 const geo={scene:'spa',floor:[[0,5,65.5],[5,24,79.2],[24,67,65.8],[67,75,66.2],[75,95,79.2],[95,100,66.0]],seats:[{x:10.6,y:72.2},{x:18.6,y:72.2},{x:80.6,y:72.2},{x:89.2,y:72.2}],spawn:[[28,90],[45,94],[62,90],[73,93]],hotspots:{},beds:[],desks:[],props:{},effects:{}};
 const slots=Object.freeze([[25.5,55.1],[36,55.4],[46.4,55.4],[56.2,55.1]]);
 const water=Object.freeze([[18.4,53.7],[22,51.7],[27,51.3],[34,50.8],[44,50.1],[51,50.6],[56,51.7],[59.8,54.5],[61.4,57],[59.9,59.5],[55,60.0],[51,60.0],[48,61.5],[44,61.6],[39.4,61.1],[35.8,62.2],[30.5,61.7],[27.3,59.6],[24,59.7],[20.2,59],[17.5,56.2]]);
 const fit=Object.freeze({bounds:[67.8,40.5,12.2,14.0],wear:[76.7,45.7],slots:[[68.7,50.5],[71.1,50.7],[77.0,49.5]],size:[2.6,4.65],printedSize:[6.6,6.7]});
 const surfaces=Object.freeze([[6.4,22.1,67.5,100],[77.0,92.8,67.5,100],[67.7,72.2,51.0,8.0]]);
 const layers=[
  ['cloud-1','cloud',490,113,364,97,47],['cloud-2','cloud',790,15,414,119,64],['cloud-3','cloud',1155,0,252,72,38],
  ['steam-1','steam',397,426,82,98,6.4],['steam-2','steam',511,421,77,95,7.3],['steam-3','steam',645,405,70,77,6.8],['steam-4','steam',736,434,74,92,5.9]
 ];
 const url=(season,time)=>PATH+winter+'?v=212&time='+time;
 const matches=src=>typeof src==='string'&&src.includes('/spa-whole/'+winter);
 function mount(host,time,baseSrc){
  host.classList.add('spaWholeArt');host.dataset.time=time;host.dataset.approvedArt='1';
  if(time==='night')host.classList.add('spaWholeNight');
  const scene=document.createElement('div');scene.className='spaWholeMoving';host.append(scene);
  const jobs=[];
  for(const [id,kind,x,y,w,h,duration] of layers){
   const el=document.createElement('img');el.src=PATH+id+'.webp?v=212';el.className='spaWholePart spaWhole-'+kind;el.dataset.spaPart=id;el.draggable=false;el.alt='';
   Object.assign(el.style,{left:x/W*100+'%',top:y/H*100+'%',width:w/W*100+'%',height:h/H*100+'%'});
   el.style.setProperty('--spa-period',duration+'s');scene.append(el);jobs.push(el.decode().catch(()=>{if(!el.naturalWidth)throw Error('spa part '+id)}));
  }
  const water=document.createElement('div');water.className='spaWholeWater';water.style.clipPath='polygon('+SpaWhole.water.map(([x,y])=>x+'% '+y+'%').join(',')+')';const glint=document.createElement('div');glint.className='spaWholeWaterGlint';water.append(glint);scene.append(water);
  // The glow is entirely inside the waterfall's painted stream.
  const stream=document.createElement('div');stream.className='spaWholeStream';scene.append(stream);
  if(time==='night'){
   const overlay=document.createElement('div');overlay.className='spaWholeNightTint';host.append(overlay);
   // Each original luminous lantern is restored on precisely its painted coordinates.
   for(const [id,x,y,w,h] of [['lamp-1',130,289,107,83],['lamp-2',1072,298,47,61],['lamp-3',1504,215,73,97]]){
    const lamp=document.createElement('img');lamp.className='spaWholeLampArt';lamp.src=PATH+id+'.webp?v=212';lamp.alt='';lamp.draggable=false;
    Object.assign(lamp.style,{left:x/W*100+'%',top:y/H*100+'%',width:w/W*100+'%',height:h/H*100+'%'});host.append(lamp);jobs.push(lamp.decode().catch(()=>{if(!lamp.naturalWidth)throw Error('spa lamp '+id)}));
   }
   for(const [x,y,w,h] of [[10.7,35,13,24],[65.5,35.2,7.2,13],[92.1,27.9,10,23]]){const lamp=document.createElement('i');lamp.className='spaWholeLamp';Object.assign(lamp.style,{left:x+'%',top:y+'%',width:w+'%',height:h+'%'});host.append(lamp)}
   const stars=[[42.7,4.1],[46.4,8.2],[50.8,3.2],[67.2,4.8],[70.5,12.4],[60.1,15.5],[55.8,18.1],[47.4,21.1],[75.4,9.5]];
   stars.forEach(([x,y],i)=>{const a=document.createElement('i');a.className='spaWholeStar';a.style.left=x+'%';a.style.top=y+'%';a.style.setProperty('--spa-star-delay',(i*.47)+'s');host.append(a)});
  }
  return Promise.all(jobs).then(()=>true).catch(()=>false);
 }
 return {version,geometry:geo,slots,water,fit,surfaces,url,matches,mount,towel:PATH+'folded-towel.webp?v=212'};
})();
