'use strict';
/* Separate pan-wide scene layers. All artwork is decorative, never a hit target.
   One 200% surface prevents any visible seam when panning between two pages.
   Existing enclosure animals, ride geometry, seats, prop and purchase logic are untouched. */
window.AttractionOutdoor=(()=>{
 const root='assets/attraction-outdoor/';
 const getDateSeason=()=>{const m=new Date().getMonth()+1;return m>=3&&m<=5?'spring':m>=6&&m<=8?'summer':m>=9&&m<=11?'autumn':'winter'};
 function weather(){let w={};try{w=S.world||{};const p=S.admin&&w.seasonPick;return {season:['spring','summer','autumn','winter'].includes(p)?p:getDateSeason(),time:w.outside==='night'?'night':w.outside==='day'?'day':(new Date().getHours()>=6&&new Date().getHours()<19?'day':'night')}}catch(_){return {season:getDateSeason(),time:'day'}}}
 const el=(className,tag='div')=>{const n=document.createElement(tag);n.className=className;return n};
 function img(name,className,x,y,w,h,attrs={}){const n=el('attraction-layer '+className,'img');n.alt='';n.draggable=false;n.src=root+name+'.webp';Object.assign(n.style,{left:x+'%',top:y+'%',width:w+'%',height:h+'%'});for(const [k,v] of Object.entries(attrs)){if(k.startsWith('--'))n.style.setProperty(k,String(v));else n.style[k]=v}return n}
 function mount(track,kind){
  const {season,time}=weather(),zoo=kind==='zoo',count=zoo?3:2,scaleX=2/count;const pan=el('attraction-panorama');pan.style.width=(count*100)+'%';pan.dataset.panPages=String(count);pan.dataset.kind=kind;pan.dataset.season=season;pan.dataset.time=time;pan.setAttribute('aria-hidden','true');
  const sky=el('attraction-sky');pan.append(sky);
  const stars=el('attraction-stars');for(let i=0;i<(zoo?72:48);i++){const p=el('attraction-star','i');p.style.cssText='left:'+((i*37+11)%100)+'%;top:'+((i*19+3)%92)+'%;--delay:-'+((i*17)%51)/10+'s;--sz:'+(i%5===0?3:2)+'px';stars.append(p)}sky.append(stars,el('attraction-moon'));
  const far=el('attraction-far'),clouds=el('attraction-clouds');pan.append(far,clouds);
  far.append(img(zoo?'ridge-3':'ridge','attraction-ridge',-7,9,125,33));
  for(const [i,x,y,w,h] of zoo?[[0,3,5,9,15],[1,17,10,6,10],[2,31,2,9,15],[3,47,7,8,12],[4,63,6,7,11],[5,80,3,8,13],[6,95,11,6,10]]:[[0,3,5,9,15],[1,28,10,6,10],[2,49,2,9,15],[3,73,7,8,12],[4,93,11,6,10]]){
   const n=img('cloud-'+(season==='winter'?'winter':'spring'),'attraction-cloud',x,y,w*scaleX,h,{'--delay':-((x+12)/124*(100+i*17)/scaleX)+'s','--duration':((100+i*17)/scaleX)+'s'});clouds.append(n)
  }
  const terrainSeason=season==='winter'?'winter':'warm';if(kind==='zoo'){pan.append(img('zoo-meadow-'+terrainSeason+'-3','attraction-ground',0,36,100,31),img('zoo-walkway-'+terrainSeason+'-3','attraction-ground',0,66.5,100,33.5))}else pan.append(img('park-ground-'+terrainSeason,'attraction-ground',0,36,100,64));
  const nature=el('attraction-nature');pan.append(nature);
  const veg=(name,x,y,w,h,z,animated=true)=>{const sourceSeason=(name==='fence'||name==='cloud')?(season==='winter'?'winter':'spring'):season;const n=img(name+'-'+sourceSeason,'attraction-decoration '+(animated?'attraction-sway':''),x,y,w*scaleX,h,{zIndex:z,'--delay':-(x%9)+'s','--duration':(5+(x%7))+'s'});n.dataset.decoration=name;nature.append(n);return n};
  // Back fence and distant foliage, followed by independently painted border shrubs and trees.
  // Animal x/y and actual ride placements remain exactly in the surrounding host's original coordinate layer.
  for(let x=0;x<103;x+=7.45*scaleX)veg('fence',x,46,7.52,10,4,false);
  for(const x of zoo?[0,6,14,21,27,34,42,49,55,63,71,77,85,92,99]:[1,11,19,31,45,55,68,81,92,100])veg('fir',x,47,7+(x%3),26+(x%5),2);
  for(const x of zoo?[4,18,30,39,52,65,75,88,98]:[6,25,40,58,75,96])veg('tree',x,49,9+(x%3),33,3);
  if(kind==='zoo'){
   for(const [x,y,w,h] of [[2,63,5,11],[13,53,5,12],[29,58,5,10],[34,63,6,13],[47,55,6,12],[62,58,7,13],[67,65,5,12],[80,53,6,11],[95,58,5,12],[99,68,6,13]])veg('bush',x,y,w,h,5);
   for(const [x,y,w,h] of [[1,82,5,13],[31,83,5,11],[35,80,5,11],[63,82,5,10],[68,80,5,11],[98,84,6,15]])veg('planter',x,y,w,h,6,true)
  }else{
   for(const [x,y,w,h] of [[1,61,5,11],[23,54,5,10],[47,60,5,12],[52,61,5,13],[77,54,5,10],[99,61,5,11]])veg('bush',x,y,w,h,5);
   for(const [x,y,w,h] of [[1,87,7,15],[42,70,6,12],[49,85,6,13],[53,80,5,13],[89,72,6,13],[99,89,7,15]])veg('planter',x,y,w,h,6,true)
  }
  track.prepend(pan);
  // Keep initial fallback fill instead of showing an old baked backdrop.
  return pan;
 }
 function position(track,index,dx=0,drag=false){if(!track)return;const p=track.querySelector('.attraction-panorama');if(!p)return;p.style.setProperty('--parallax',((index-(dx/(track.clientWidth||1)))*16/Number(p.dataset.panPages||2))+'%');p.classList.toggle('attraction-dragging',!!drag)}
 return {mount,position,weather};
})();
