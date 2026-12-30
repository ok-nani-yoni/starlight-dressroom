'use strict';
const DistrictSeasonArt=(()=>{
 const env={"spring":{"sky":{"day":"layers/sky_day.webp","night":"layers/sky_night.webp"},"mountains":{"day":"layers/warm_mountains_day.webp","night":"layers/warm_mountains_night.webp"},"bench":{"day":"layers/warm_bench_day.webp","night":"layers/warm_bench_night.webp"},"fountain":{"day":"layers/warm_fountain_day.webp","night":"layers/warm_fountain_night.webp","water":{"day":"layers/warm_fountain_day_water.webp","night":"layers/warm_fountain_night_water.webp"},"waterSize":[420,381]},"tree":{"day":"layers/spring_tree_day.webp","atlas":{"day":"layers/spring_tree_day_atlas.webp","night":"layers/spring_tree_night_atlas.webp"},"night":"layers/spring_tree_night.webp"},"fir":{"day":"layers/warm_fir_day.webp","atlas":{"day":"layers/warm_fir_day_atlas.webp","night":"layers/warm_fir_night_atlas.webp"},"night":"layers/warm_fir_night.webp"},"lamp":{"day":"layers/warm_lamp_day.webp","night":"layers/warm_lamp_night.webp"},"planter":{"day":"layers/warm_planter_day.webp","atlas":{"day":"layers/warm_planter_day_atlas.webp","night":"layers/warm_planter_night_atlas.webp"},"night":"layers/warm_planter_night.webp"},"cloud_1":{"day":"layers/cloud_1_day.webp","night":"layers/cloud_1_night.webp"},"cloud_2":{"day":"layers/cloud_2_day.webp","night":"layers/cloud_2_night.webp"},"cloud_3":{"day":"layers/cloud_3_day.webp","night":"layers/cloud_3_night.webp"}},"summer":{"sky":{"day":"layers/sky_day.webp","night":"layers/sky_night.webp"},"mountains":{"day":"layers/warm_mountains_day.webp","night":"layers/warm_mountains_night.webp"},"bench":{"day":"layers/warm_bench_day.webp","night":"layers/warm_bench_night.webp"},"fountain":{"day":"layers/warm_fountain_day.webp","night":"layers/warm_fountain_night.webp","water":{"day":"layers/warm_fountain_day_water.webp","night":"layers/warm_fountain_night_water.webp"},"waterSize":[420,381]},"tree":{"day":"layers/summer_tree_day.webp","atlas":{"day":"layers/summer_tree_day_atlas.webp","night":"layers/summer_tree_night_atlas.webp"},"night":"layers/summer_tree_night.webp"},"fir":{"day":"layers/warm_fir_day.webp","atlas":{"day":"layers/warm_fir_day_atlas.webp","night":"layers/warm_fir_night_atlas.webp"},"night":"layers/warm_fir_night.webp"},"lamp":{"day":"layers/warm_lamp_day.webp","night":"layers/warm_lamp_night.webp"},"planter":{"day":"layers/warm_planter_day.webp","atlas":{"day":"layers/warm_planter_day_atlas.webp","night":"layers/warm_planter_night_atlas.webp"},"night":"layers/warm_planter_night.webp"},"cloud_1":{"day":"layers/cloud_1_day.webp","night":"layers/cloud_1_night.webp"},"cloud_2":{"day":"layers/cloud_2_day.webp","night":"layers/cloud_2_night.webp"},"cloud_3":{"day":"layers/cloud_3_day.webp","night":"layers/cloud_3_night.webp"}},"autumn":{"sky":{"day":"layers/sky_day.webp","night":"layers/sky_night.webp"},"mountains":{"day":"layers/warm_mountains_day.webp","night":"layers/warm_mountains_night.webp"},"bench":{"day":"layers/warm_bench_day.webp","night":"layers/warm_bench_night.webp"},"fountain":{"day":"layers/warm_fountain_day.webp","night":"layers/warm_fountain_night.webp","water":{"day":"layers/warm_fountain_day_water.webp","night":"layers/warm_fountain_night_water.webp"},"waterSize":[420,381]},"tree":{"day":"layers/autumn_tree_day.webp","atlas":{"day":"layers/autumn_tree_day_atlas.webp","night":"layers/autumn_tree_night_atlas.webp"},"night":"layers/autumn_tree_night.webp"},"fir":{"day":"layers/warm_fir_day.webp","atlas":{"day":"layers/warm_fir_day_atlas.webp","night":"layers/warm_fir_night_atlas.webp"},"night":"layers/warm_fir_night.webp"},"lamp":{"day":"layers/warm_lamp_day.webp","night":"layers/warm_lamp_night.webp"},"planter":{"day":"layers/warm_planter_day.webp","atlas":{"day":"layers/warm_planter_day_atlas.webp","night":"layers/warm_planter_night_atlas.webp"},"night":"layers/warm_planter_night.webp"},"cloud_1":{"day":"layers/cloud_1_day.webp","night":"layers/cloud_1_night.webp"},"cloud_2":{"day":"layers/cloud_2_day.webp","night":"layers/cloud_2_night.webp"},"cloud_3":{"day":"layers/cloud_3_day.webp","night":"layers/cloud_3_night.webp"}}};
const root='assets/district-season-v208/',plaza='assets/plaza-mid/',cache=new Map();
 const builds={center:['cafe','shop','room','post','bridge','mailbox'],petal:['hospital','school','slide','swing','sandbox'],wind:['station','store','dance','spa','rail'],play:['capsule','arcade','zoo','amusement','ferris','carousel']};
 function resolve(district,season,key,original){
   // Unified base terrain: road, curbs and seasonal grass/snow are painted together.
   // Center terrain remains exactly the previously approved original.
   if(district!=='center'&&['terrain','natural_terrain','landscape','terrain_portrait','natural_terrain_portrait','portrait','spur'].includes(key)){
    const layout=key==='spur'?'spur':key.includes('portrait')?'portrait':'landscape';
    return root+'unified/'+district+'-'+layout+'-'+(season==='winter'?'winter':'warm')+'.webp';
   }
   if(season==='winter')return original;
   if(!env[season])throw Error('Unsupported season '+season);
   let k=key.replace(/^shared_/,'').replace(/^flower_bush$/,'flowerBush').replace(/^cloud([1-3])$/,'cloud_$1');
   if(k==='amusement')k='amusement_gate';
   if(k==='hills')k='mountains';
   if(k==='flower'||k==='flowerBush')return root+'warm/flowerBush.webp';
   if(k==='flowerTree')k='tree';
   if(/^cloud_[4-6]$/.test(k))k='cloud_3';
   if(env[season][k])return plaza+env[season][k].day;
   if(['terrain','natural_terrain','landscape'].includes(k))return root+'warm/'+district+'-landscape.webp';
   if(['terrain_portrait','natural_terrain_portrait','portrait'].includes(k))return root+'warm/'+district+'-portrait.webp';
   if(builds[district].includes(key))return root+'warm/'+k+'.webp';
   return original;
 }
 function preload(urls){return Promise.all([...new Set(urls)].map(url=>{if(!cache.has(url))cache.set(url,new Promise((ok,no)=>{const image=new Image();image.onload=()=>ok(true);image.onerror=()=>no(Error(url));image.src=url}).catch(e=>{cache.delete(url);return false}));return cache.get(url)})).then(r=>r.every(Boolean))}
 function animate(n,season,key){
   if(season==='winter'){if(typeof FoliageMotion!=='undefined')FoliageMotion.attach(n);return}
   const k=key?.replace(/^shared_/,'').replace(/^flowerTree$/,'tree').replace(/^flower_bush$/,'flowerBush');
   if(!['tree','fir','planter','flowerBush','flower'].includes(k)||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
   n.classList.add('season-foliage');
   n.style.animationDelay=(-((Array.from(n.dataset.id||n.dataset.layer||k).reduce((n,c)=>n+c.charCodeAt(0),0)%100)/20))+'s';
   const atlas=env[season]?.[k]?.atlas?.day;
   if(atlas)preload([plaza+atlas]).then(ok=>{
     if(!ok||!n.isConnected)return;
     n.classList.remove('season-foliage');n.classList.add('season-foliage-atlas');
     n.style.backgroundImage='url("'+plaza+atlas+'")';n.style.backgroundSize='500% 100%';
     // Preserve the original layout box and do not display a second duplicate over it.
     n.src='data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
   });
 }
 return {resolve,preload,animate}
})();
