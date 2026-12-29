'use strict';
/* Park-only decorative layer, no changes to inventory or world save. */
const ParkCampfire=(()=>{
 const folder='assets/park-campfire/';
 let token=0,host=null,key='';
 const layout={
   seasonal:{patch:[0.29086538461538464, 0.39663461538461536, 0.4110576923076923, 0.3701923076923077],ring:[35.5,58.2,29,12.4],water:[36.5,45.0,27,21],flame:[42,46.5,16,17.5]},
   native:{patch:[0.2698317307692308, 0.25854700854700857, 0.24519230769230768, 0.452991452991453],ring:[29,47.9,20,21.5],water:[31.0,33.7,16.5,23],flame:[33.8,36.0,10.4,24.5]},
   landscape:{patch:[0.4182692307692308, 0.3579059829059829, 0.16466346153846154, 0.4284188034188034],ring:[44.1,55.4,12,15.5],water:[45.5,43.0,9,17],flame:[46.8,45.0,6.4,19.0]}
 };
 function rect(n,r){Object.assign(n.style,{left:r[0]+'%',top:r[1]+'%',width:r[2]+'%',height:r[3]+'%'});}
 function img(src,cls){let n=document.createElement('img');n.alt='';n.draggable=false;n.className='parkFxImg '+cls;n.src=folder+src;n.dataset.bgReady='park';return n;}
 function sculpture(n,r){
 const ice=img('ice_star.webp','parkIce');rect(ice,r);n.append(ice);
 const sparkle=document.createElement('div');sparkle.className='parkIceSparkle';rect(sparkle,r);
 for(const [i,x,y] of [[0,52,16],[1,29,35],[2,74,46],[3,39,68]]){let e=document.createElement('i');e.style.setProperty('--i',i);e.style.left=x+'%';e.style.top=y+'%';sparkle.append(e)}n.append(sparkle);
 }
 function outdoor(){const n=document.createElement('div');n.className='parkOutdoorIce';n.dataset.bgReady='park';sculpture(n,[0,0,100,100]);return n}
 const iceLayout={seasonal:[34,45,32,30],native:[28.5,34,21,36],landscape:[42.5,41,15,34]};
 const skyWindows={seasonal:[40,3,36,24],native:[28,1,50,25],landscape:[44,0,17,22]};
 function cloudLayers(n,kind,time){
 const c=document.createElement('div');c.className='parkSkyClouds';rect(c,skyWindows[kind]);c.dataset.time=time;
 for(let i=0;i<2;i++){const im=document.createElement('img');im.className='parkSkyCloud';im.src='assets/district-mid-shared/cloud_'+(i+2)+'.webp';im.alt='';im.draggable=false;im.style.setProperty('--i',i);c.append(im)}n.append(c);
 }
 function water(){let n=document.createElement('div');n.className='parkWater';n.innerHTML='<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">'+Array.from({length:4},(_,i)=>'<g class="parkWaterFrame" style="--frame:'+i+'">'+Array.from({length:7},(_,j)=>{let x=21+j*9.5,y=23+Math.sin(j*1.3+i*1.6)*4,end=78+(i*5+j*3)%11;return '<path d="M'+x+' '+y+' Q'+(x+Math.sin(j)*3)+' '+(43+i*3)+' '+(x+(j-3)*.5)+' '+end+'" stroke-width="'+(j%3===0?.9:.5)+'" stroke-dasharray="'+(i+6)+' '+(8+j%3)+'" stroke-dashoffset="'+(-i*9+j*2)+'"/><circle cx="'+(x+(j-3)*.5)+'" cy="'+end+'" r="'+(j%3===0?1:.55)+'"/>'}).join('')+'<ellipse cx="50" cy="86" rx="'+(18+i*3)+'" ry="'+(4+i*.6)+'" fill="none" opacity=".65"/></g>').join('')+'</svg>';return n;}
 function clear(){++token;host?.remove();host=null;key=''}
 async function sync(stage,url){
  if(!stage||!url||!/(?:\/)(spring|summer|autumn|winter)\/(day|night)\/park\.jpg/.test(url)){clear();return false}
  const [,season,time]=url.match(/\/(spring|summer|autumn|winter)\/(day|night)\/park\.jpg/),kind=url.includes('/native/')?'native':url.includes('/landscape/')?'landscape':'seasonal';const conf=layout[kind];
  const k=kind+season+time;if(host?.isConnected&&key===k)return true;const t=++token;
  const el=document.createElement('div');el.id='parkCampfire';el.dataset.season=season;el.dataset.time=time;el.setAttribute('aria-hidden','true');cloudLayers(el,kind,time);
  if(season==='winter'){const p=img('patch_'+kind+'_'+time+'.webp','parkPatch');rect(p,conf.patch.map(x=>x*100));el.append(p);sculpture(el,iceLayout[kind]);
   try {await Promise.all([...el.querySelectorAll('img')].map(i=>i.decode()))} catch(e){if(t===token)clear();return false}
  }else{const w=water();rect(w,conf.water);el.append(w)}
  if(t!==token||!stage.isConnected)return false;host?.remove();host=el;key=k;stage.insertBefore(el,stage.querySelector('#wWallTint'));return true;
 }
 return {sync,clear,outdoor,get active(){return host?.dataset.season==='winter'}};
})();
