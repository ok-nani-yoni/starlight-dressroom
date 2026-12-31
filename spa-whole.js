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
 const stocks=Object.freeze([{"id":"white-l1","patch":[1142,371,41,29],"center":[69.55741626794259,41.0201912858661],"size":[1.9138755980861244,2.1253985122210417],"sprite":"towel-stock-white-l1.webp","row":"left-top","visible":[1144,373,37,25]},{"id":"white-l2","patch":[1175,371,35,29],"center":[71.29186602870813,40.967056323060575],"size":[1.674641148325359,2.2316684378320937],"sprite":"towel-stock-white-l2.webp","row":"left-top","visible":[1177,373,31,25]},{"id":"blue-l1","patch":[1142,404,45,36],"center":[69.61722488038278,44.845908607863976],"size":[2.15311004784689,2.763018065887354],"sprite":"towel-stock-blue-l1.webp","row":"left-bottom","visible":[1144,406,41,32]},{"id":"blue-l2","patch":[1176,405,34,39],"center":[71.32177033492823,45.1115834218916],"size":[1.6148325358851676,3.0818278427205104],"sprite":"towel-stock-blue-l2.webp","row":"left-bottom","visible":[1178,407,30,35]},{"id":"white-r1","patch":[1224,369,72,33],"center":[75.38875598086125,40.967056323060575],"size":[3.7679425837320575,2.4442082890541976],"sprite":"towel-stock-white-r1.webp","row":"right-top","visible":[1226,371,68,29]},{"id":"white-r2","patch":[1287,368,55,35],"center":[78.61842105263158,41.0201912858661],"size":[2.811004784688995,2.763018065887354],"sprite":"towel-stock-white-r2.webp","row":"right-top","visible":[1289,370,51,31]},{"id":"purple-r1","patch":[1221,407,81,47],"center":[75.44856459330144,45.69606801275239],"size":[4.126794258373206,3.825717321997875],"sprite":"towel-stock-purple-r1.webp","row":"right-bottom","visible":[1223,409,77,43]},{"id":"purple-r2","patch":[1279,410,63,47],"center":[78.3791866028708,46.06801275239108],"size":[3.289473684210526,3.9319872476089266],"sprite":"towel-stock-purple-r2.webp","row":"right-bottom","visible":[1281,412,59,43]},{"id":"white-edge","patch":[1626,359,46,45],"center":[98.77392344497608,40.54197662061637],"size":[2.452153110047847,3.7194473963868226],"sprite":"towel-stock-white-r2.webp","row":"edge-top","visible":[1628,361,44,41]},{"id":"purple-edge","patch":[1625,422,47,58],"center":[98.74401913875597,47.92773645058448],"size":[2.511961722488038,5.100956429330499],"sprite":"towel-stock-purple-r2.webp","row":"edge-bottom","visible":[1627,424,45,54]}]);
 const stockRows=Object.freeze([{"id":"left-top","slots":["white-l1","white-l2"],"box":[1132,358,77,45],"asset":"towel-row-left-top.webp"},{"id":"left-bottom","slots":["blue-l1","blue-l2"],"box":[1132,404,77,43],"asset":"towel-row-left-bottom.webp"},{"id":"right-top","slots":["white-r1","white-r2"],"box":[1212,349,129,56],"asset":"towel-row-right-top.webp"},{"id":"right-bottom","slots":["purple-r1","purple-r2"],"box":[1212,404,129,55],"asset":"towel-row-right-bottom.webp"},{"id":"edge-top","slots":["white-edge"],"box":[1611,333,61,73],"asset":"towel-row-edge-top.webp"},{"id":"edge-bottom","slots":["purple-edge"],"box":[1611,409,61,74],"asset":"towel-row-edge-bottom.webp"}]);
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
  const addPatch=(row,key,name,box)=>{
   const e=document.createElement('img');e.src=PATH+name+'?v=213-towels';e.className='spaTowelRowPatch';e.dataset.spaRow=row;e.dataset.spaState=key;e.alt='';e.draggable=false;
   const [x,y,w,h]=box;Object.assign(e.style,{left:x/W*100+'%',top:y/H*100+'%',width:w/W*100+'%',height:h/H*100+'%'});scene.append(e);jobs.push(e.decode().catch(()=>{if(!e.naturalWidth)throw Error('towel stock plate '+row+' '+key)}));
  };
  for(const row of stockRows){
   addPatch(row.id,'empty',row.asset,row.box);
   if(row.slots.length===2){
    addPatch(row.id,'leftGone','towel-row-'+row.id+'-leftGone.webp',row.box);
    addPatch(row.id,'rightGone','towel-row-'+row.id+'-rightGone.webp',row.box);
   }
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
 function setTowelsTaken(host,items){
  if(!host)return;const occupied=new Set(items);
  for(const row of stockRows){
   const status=row.slots.every(id=>occupied.has(id))?'empty':occupied.has(row.slots[0])?'leftGone':occupied.has(row.slots[1])?'rightGone':'full';
   for(const e of host.querySelectorAll('[data-spa-row="'+row.id+'"]'))e.classList.toggle('isTaken',e.dataset.spaState===status);
  }
 }
 return {version,geometry:geo,slots,water,fit,surfaces,url,matches,mount,stocks,stockRows,setTowelsTaken,sprite:slot=>PATH+slot.sprite+'?v=213-towels'};
})();
