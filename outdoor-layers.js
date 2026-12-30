'use strict';
/* Independent outdoor layer system, candidate only. No scene art baked into the sky or ground. */
const OutdoorParkPlayground=(()=>{
 const root='assets/park-playground/';
 let host=null, key='', epoch=0;
 const rect=(el,r)=>Object.assign(el.style,{left:r[0]+'%',top:r[1]+'%',width:r[2]+'%',height:r[3]+'%'});
 function image(n,r,kind,box){let im=new Image();im.alt='';im.draggable=false;im.className='opp-layer '+kind;im.dataset.part=n;rect(im,r);im.src=root+n+'.webp';box.append(im);return im;}
 function clear(st){++epoch;host?.remove();host=null;key='';st?.removeAttribute('data-outdoor-separated')}
 function star(box){for(let i=0;i<22;i++){let x=(17+i*17.17)%95,y=2+(i*5.91)%28,e=document.createElement('i');e.className='opp-star';e.style.left=x+'%';e.style.top=y+'%';e.style.animationDelay=(-i*.2)+'s';box.append(e)}let moon=document.createElement('i');moon.className='opp-moon';box.append(moon);}
 function water(box){const n=document.createElement('div');n.className='opp-fountain-water';rect(n,[29,33,20,33]);n.innerHTML='<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><g fill="none" stroke-linecap="round" stroke="#a9dcf7" stroke-width=".9"><ellipse cx="50" cy="69" rx="38" ry="8" fill="#7ac9e9" opacity=".65"/><path d="M50 21 Q24 12 24 57 M50 21 Q76 12 76 57 M35 38 Q13 36 13 66 M65 38 Q87 36 87 66 M50 21 V6" class="opp-waterline"/><path d="M50 24 Q22 15 22 55 M50 24 Q78 15 78 55" stroke="#eafaff" stroke-width=".6"/><ellipse cx="50" cy="68" rx="24" ry="5" class="opp-ripple"/></g></svg>';box.append(n)}
 async function activate(st,scene,season,time){const k=[scene,season,time].join('/');if(host?.isConnected&&key===k)return true;const id=++epoch;
  let a=document.createElement('div');a.className='opp-art';a.dataset.season=season;a.dataset.time=time;a.dataset.scene=scene;a.setAttribute('aria-hidden','true');
  const sky=document.createElement('div');sky.className='opp-sky';a.append(sky);if(time==='night')star(a);
  const duo=scene==='playground'&&typeof PlaygroundPages!=='undefined'&&PlaygroundPages.active();const clouds=duo?[[-5,5,10,15],[15,10,9,12],[32,2,10,16],[49,7,9,14],[71,4,10,15],[86,1,8,13]]:[[-12,4,20,15],[34,10,16,12],[73,1,21,16]];clouds.forEach((r,i)=>{const im=image('cloud',r,'opp-cloud',a);im.style.setProperty('--delay',(-i*112)+'s');im.style.setProperty('--duration',(280+i*60)+'s')});
  image('distance_'+season,duo?[-6,20,112,25]:[-1,20,102,25],'opp-distance',a);
  image(scene+'_ground_'+season,[0,43,100,57],'opp-ground',a);
  for(let i=0;i<(duo?14:7);i++)image(season==='winter'?'fence':'fence_warm',[i*(duo?7.6:15.2)-(duo?1:2),38,duo?8:16,10],'opp-fence',a);
  const trees=duo?[[-2,5,15,43],[10,25,7,22],[33,20,11,29],[43,10,10.5,37],[54,11,12,41],[66,27,7,22],[83,17,11,30],[93,10,11,37]]:scene==='park'?[[-6,9,32,48],[79,14,28,43],[65,27,13,22]]:[[-5,5,30,43],[21,25,14,22],[67,20,22,29],[86,10,21,37]];
  trees.forEach((r,i)=>{let p=image((i%2?'tree_b_':'tree_a_')+season,r,'opp-tree',a);p.style.animationDelay=(-i*2.6)+'s'});
  const flowers=duo?[[0,43,6,7],[8.5,43,6.5,8],[20.5,43,6,8],[36.5,43,6,8],[45,43,6.5,8],[51,43,6,7],[58,43,6.5,8],[70,43,6,8],[87,43,6,8],[95,43,6.5,8],[-1.5,93,8.5,12],[46,93,8.5,12],[92,93,8.5,12]]:scene==='park'?[[0,48,16,13],[17,47,13,11],[45,43,12,9],[84,48,16,14],[-4,91,18,12],[87,91,17,12]]:[[0,43,12,7],[17,43,13,8],[41,43,12,8],[73,43,12,8],[90,43,13,8],[-3,93,17,12],[87,93,17,12]];
  flowers.forEach((r,i)=>{let p=image('flowers_'+season,r,'opp-flower',a);p.style.animationDelay=(-i*1.4)+'s'});
  if(scene==='park'){image('bench',[10.5,65,17.4,21],'opp-furniture',a);image('bench',[73.5,67,17,20],'opp-furniture',a);image(season==='winter'?'ice':'fountain_warm',[28.6,29,21,40],'opp-furniture',a);if(season!=='winter')water(a);else{let s=document.createElement('i');s.className='opp-ice-glint';rect(s,[37,40,2.5,4]);a.append(s)} }
  if(scene==='playground'){const r=document.createElement('div');r.className='opp-rainbow';rect(r,duo?[19,10,16,27]:[35,10,30,27]);a.append(r)}
  for(let x of scene==='park'?[4,89]:duo?[0,47.5,96.5]:[0,96]){image(season==='winter'?'lamp':'lamp_warm',[x,28,duo?3:6,21],'opp-lamp',a)}
  try{await Promise.all([...a.querySelectorAll('img')].map(i=>i.decode()))}catch(_){return false}
  if(id!==epoch||!st.isConnected)return false;host?.remove();host=a;key=k;st.prepend(a);st.dataset.outdoorSeparated=scene;return true
 }
 return {activate,clear,active:()=>!!host?.isConnected}
})();
