'use strict';
/* Developer plaza: original independent textures, fixed building placement, drifting clouds,
 * depth-sorted furnishings and individual tree lights. No baked scene image. */
const LayeredPlaza=(()=>{
 const dir='assets/plaza-layered/winter-day/';
 let manifest=null,cloudManifest=null,treeManifest=null,benchManifest=null,loading=null,epoch=0,lastWant='',lastKey='',enabled=true;
 try{enabled=localStorage.getItem('starlight-dev-plaza-layered')!=='off'}catch{}
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const read=src=>fetch(src).then(r=>{if(!r.ok)throw Error(src);return r.json()});
 const preload=src=>new Promise((resolve,reject)=>{const im=new Image();im.onload=resolve;im.onerror=reject;im.src=src});
 function prepare(){
  if(loading)return loading;
  loading=new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))).then(()=>Promise.all([read(dir+'manifest.json?v=dev16'),read(dir+'clouds/cloud_manifest.json?v=dev16').catch(()=>null),read(dir+'christmas/christmas_manifest.json?v=dev16').catch(()=>null),read(dir+'bench_depth/bench_manifest.json?v=dev16').catch(()=>null)])).then(async ([m,c,t,b])=>{
   // Each active art group loads concurrently, and replaced original assets are only used if the new group fails.
   const main=Promise.all(Object.entries(m.assets).filter(([k])=>!((k==='sky'&&c)||(k==='bench'&&b))).map(([,q])=>preload(dir+q.file)));
   const clouds=c?Promise.all(Object.values(c.assets).map(q=>preload(dir+'clouds/'+q.file))).then(()=>{cloudManifest=c}).catch(()=>preload(dir+m.assets.sky.file)):Promise.resolve();
   const tree=t?Promise.all(Object.values(t.assets).map(q=>preload(dir+'christmas/'+q.file))).then(()=>{treeManifest=t}).catch(()=>preload(dir+m.assets.fountain.file)):Promise.resolve();
   const bench=b?preload(dir+'bench_depth/'+b.asset.file).then(()=>{benchManifest=b}).catch(()=>preload(dir+m.assets.bench.file)):Promise.resolve();
   await Promise.all([main,clouds,tree,bench]);manifest=m;return m;
  }).catch(e=>{console.warn('입체광장 로딩 실패; 기존 배경 유지',e);return null});
  return loading;
 }
 function clear(){
  document.querySelectorAll('#homeChars .plazaObject').forEach(x=>x.remove());
  const title=document.getElementById('startPlaza');if(title){title.replaceChildren();title.hidden=true}
  document.getElementById('home')?.removeAttribute('data-plaza-layered');lastKey='';
 }
 function percent(x,n){return (x/n*100).toFixed(5)+'%'}
 function toggleButton(available){
  const el=document.getElementById('plazaMode');if(!el)return;
  el.hidden=!available;el.textContent=enabled?'입체 광장 ON':'입체 광장 OFF';el.setAttribute('aria-pressed',String(enabled))
 }
 function makeLayers(kind,time,christmas){
  const spec=manifest.layouts[kind], [w,h]=spec.canvas,frag=document.createDocumentFragment();
  for(let i=0;i<spec.layers.length;i++){
   const orig=spec.layers[i];let p=orig,a=manifest.assets[p.asset],prefix=dir;
   if(p.id==='fountain'&&treeManifest&&christmas){
    const t=treeManifest.layouts[kind],box=document.createElement('div');box.className='plazaObject plazaTree';box.dataset.layer='christmas_tree';box.dataset.group='back';
    Object.assign(box.style,{left:percent(t.x,w),top:percent(t.y,h),width:percent(t.w,w),height:percent(t.h,h),zIndex:String(1+i)});
    const tree=document.createElement('img');tree.className='plazaTreeBase';tree.src=dir+'christmas/'+treeManifest.assets.christmas_tree.file;tree.alt='';box.append(tree);
    for(const l of treeManifest.lights){const light=document.createElement('img');light.className='plazaLight';light.alt='';light.src=dir+'christmas/'+treeManifest.assets[l.asset].file;
     Object.assign(light.style,{left:l.xPercent+'%',top:l.yPercent+'%',width:l.widthPercent+'%',animationDuration:l.durationSeconds+'s',animationDelay:l.delaySeconds+'s'});light.style.setProperty('--light-min',String(l.minOpacity));light.style.setProperty('--light-max',String(l.maxOpacity));box.append(light)}
    frag.append(box);continue;
   }
   if(p.id==='bench_near_left'&&benchManifest){p={...p,...benchManifest.layouts[kind]};a=benchManifest.asset;prefix=dir+'bench_depth/';}
   const im=document.createElement('img');im.className='plazaObject';im.dataset.layer=p.id;im.dataset.group=p.group;
   im.alt='';im.draggable=false;im.src=p.id==='sky'&&cloudManifest?dir+'clouds/'+cloudManifest.assets.sky_clear.file:prefix+a.file;
   Object.assign(im.style,{left:percent(p.x,w),top:percent(p.y,h),width:percent(p.w,w),height:percent(p.h,h),objectFit:p.fit==='cover'?'cover':p.fit==='contain'?'contain':'fill',zIndex:p.group==='foreground'?String(10+Math.round(p.depthY*10)):String(1+i)});
   frag.appendChild(im);FoliageMotion.attach(im);
   if(p.id==='sky'&&time==='night')frag.appendChild(PlazaNightSky.make(kind));
   if(p.id==='sky'&&cloudManifest){
    for(const c of cloudManifest.layouts[kind]){
     const cl=document.createElement('img');cl.className='plazaObject plazaCloud';cl.dataset.layer=c.asset;cl.dataset.group='cloud';cl.alt='';cl.draggable=false;cl.src=dir+'clouds/'+cloudManifest.assets[c.asset].file;
     cl.style.setProperty('--cloud-initial-x',c.xPercent+'%');
     Object.assign(cl.style,{width:c.widthPercent+'%',height:'auto',left:'0',top:c.topPercent+'%',zIndex:'1',animationDuration:c.durationSeconds+'s',animationDelay:c.delaySeconds+'s'});
     frag.appendChild(cl);
    }
   }
  }
  return frag;
 }
 async function sync(want=lastWant){
  if(want)lastWant=want;
  const token=++epoch,match=/winter\/(day|night)\/home\.jpg(?:\?|$)/.exec(lastWant),valid=!!match,host=document.getElementById('homeChars'),home=document.getElementById('home');if(!host||!home)return;
  toggleButton(valid);if(!valid||!enabled){clear();return}
  const m=manifest||await prepare();if(!m||token!==epoch||!enabled)return;
  const kind=matchMedia('(orientation: landscape)').matches?'landscape':'portrait',christmas=STAR_XMAS_2026.activeAt(),key=kind+'|'+match[1]+'|'+christmas,title=document.getElementById('startPlaza');
  host.style.setProperty('--plaza-travel',host.clientWidth+'px');if(title)title.style.setProperty('--plaza-travel',title.clientWidth+'px');
  if(lastKey===key&&host.querySelector('.plazaObject')&&(!title||title.querySelector('.plazaObject')))return;
  clear();host.prepend(makeLayers(kind,match[1],christmas));home.dataset.plazaLayered=kind;home.dataset.plazaTime=match[1];
  if(title){title.hidden=false;title.dataset.plazaTime=match[1];title.replaceChildren(makeLayers(kind,match[1],christmas));title.style.setProperty('--plaza-travel',title.clientWidth+'px')}
  lastKey=key;toggleButton(true);
 }
 function flip(){enabled=!enabled;try{localStorage.setItem('starlight-dev-plaza-layered',enabled?'on':'off')}catch{}sync()}
 function idle(){for(const el of document.querySelectorAll('#homeChars .plazaObject:not(.plazaCloud)'))el.style.transform=''}
 document.addEventListener('DOMContentLoaded',()=>{
  document.getElementById('plazaMode')?.addEventListener('click',flip);
  const h=document.getElementById('home');h?.addEventListener('pointerdown',idle,{passive:true});h?.addEventListener('pointercancel',idle,{passive:true});h?.addEventListener('pointerleave',idle,{passive:true});
  window.addEventListener('resize',()=>{if(lastWant)sync()},{passive:true});
 });
 return {sync};
})();
