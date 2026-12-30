'use strict';
/* Visual candidate only: same existing LayeredPlaza API, native movement and seat anchors. */
const LayeredPlaza=(()=>{
 const root='assets/plaza-mid/',reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let manifestP=null,epoch=0,lastWant='',lastKey='',enabled=true;
 const loaded=new Map();
 // Public view always uses approved layered plaza.
 function manifest(){return manifestP||(manifestP=fetch(root+'manifest.json?v=mid1').then(r=>{if(!r.ok)throw Error('plaza manifest');return r.json()}).catch(e=>{manifestP=null;throw e}))}
 const src=q=>root+q;
 function preload(q){if(!loaded.has(q))loaded.set(q,new Promise((ok,no)=>{const im=new Image();im.onload=()=>{if(im.decode)im.decode().then(ok,no);else ok()};im.onerror=no;im.src=src(q)}).catch(e=>{loaded.delete(q);throw e}));return loaded.get(q)}
 function clear(){document.querySelectorAll('#homeChars .plazaObject').forEach(n=>n.remove());const title=document.getElementById('startPlaza');if(title){title.replaceChildren();title.hidden=true;title.removeAttribute('data-mid-plaza')}const home=document.getElementById('home');home?.removeAttribute('data-plaza-layered');home?.removeAttribute('data-mid-plaza');home?.removeAttribute('data-mid-plaza-pending');home?.style.removeProperty('--plaza-boot');lastKey=''}
 const percent=(x,n)=>(x/n*100).toFixed(5)+'%';
 function toggleButton(valid){const el=document.getElementById('plazaMode');if(!el)return;el.hidden=!valid;el.textContent=enabled?'입체 광장 ON':'입체 광장 OFF';el.setAttribute('aria-pressed',String(enabled))}
 function variant(asset,time){return typeof asset==='string'?asset:asset[time]||asset.day}
 function assetsFor(m,season,kind,time,christmas){
   const a=m.seasons[season],spec=m.layouts[kind],out=new Set();
   for(const p of spec.layers){
     if(p.id==='fountain'&&christmas){out.add(variant(m.christmas.tree,time));for(const v of m.christmas.lights)out.add(m.christmas.lightFiles[v.asset]);continue}
     const key=p.id==='paving'?'paving_'+kind:p.asset;
     const v=a.assets[key];if(!v)throw Error('missing plaza '+key);
     out.add(variant(v,time));
   }
   for(const c of m.clouds.layouts[kind])out.add(variant(a.assets[c.asset],time));
   return [...out]
 }
 function makeLayers(m,season,time,kind,christmas){
  const spec=m.layouts[kind],a=m.seasons[season], [w,h]=spec.canvas,frag=document.createDocumentFragment();
  for(let i=0;i<spec.layers.length;i++){
   const p=spec.layers[i],z=p.group==='foreground'?10+Math.round(p.depthY*10):1+i;
   if(p.id==='fountain'&&christmas){
    const t=m.christmas.layouts[kind],box=document.createElement('div');box.className='plazaObject plazaTree plazaMidAsset';box.dataset.layer='christmas_tree';box.dataset.group='back';
    Object.assign(box.style,{left:percent(t.x,w),top:percent(t.y,h),width:percent(t.w,w),height:percent(t.h,h),zIndex:String(z)});
    const tree=document.createElement('img');tree.className='plazaTreeBase';tree.alt='';tree.src=src(variant(m.christmas.tree,time));box.append(tree);
    for(const l of m.christmas.lights){const light=document.createElement('img');light.className='plazaLight';light.alt='';light.src=src(m.christmas.lightFiles[l.asset]);Object.assign(light.style,{left:l.xPercent+'%',top:l.yPercent+'%',width:l.widthPercent+'%',animationDuration:l.durationSeconds+'s',animationDelay:l.delaySeconds+'s'});light.style.setProperty('--light-min',String(l.minOpacity));light.style.setProperty('--light-max',String(l.maxOpacity));box.append(light)}
    frag.append(box);continue
   }
   const key=p.id==='paving'?'paving_'+kind:p.asset;
   const q=a.assets[key];const im=document.createElement('img');im.className='plazaObject plazaMidAsset';im.dataset.layer=p.id;im.dataset.group=p.group;im.alt='';im.draggable=false;im.src=src(variant(q,time));
   Object.assign(im.style,{left:percent(p.x,w),top:percent(p.y,h),width:percent(p.w,w),height:percent(p.h,h),objectFit:p.fit==='cover'?'cover':p.fit==='contain'?'contain':'fill',zIndex:String(z)});
   if(['bakery','boutique','cottage','fountain','planter','bench','lamp'].includes(p.asset)){
    // Keep shadows as independent layers; existing depth order and collision geometry remain unchanged.
    const shade=document.createElement('div');shade.className='plazaObject plazaMidShadow';shade.dataset.layer='shadow_'+p.id;shade.dataset.group=p.group;
    Object.assign(shade.style,{left:percent(p.x+p.w*.08,w),top:percent(p.y+p.h*.93,h),width:percent(p.w*.84,w),height:percent(Math.max(5,p.h*.11),h),zIndex:String(Math.max(1,z-1))});frag.append(shade)
   }
   frag.append(im);
   if(p.id==='fountain'&&q?.water&&q.waterSize){
     const [sw,sh]=q.waterSize,fit=Math.min(p.w/sw,p.h/sh),dw=sw*fit,dh=sh*fit;
     const water=document.createElement('div');water.className='plazaObject plazaMidWater';water.dataset.layer='fountain_water';water.dataset.group='back';
     Object.assign(water.style,{left:percent(p.x+(p.w-dw)/2,w),top:percent(p.y+(p.h-dh)/2,h),width:percent(dw,w),height:percent(dh,h),zIndex:String(z)});
     frag.append(water);preload(q.water[time]).then(()=>{const activate=()=>{if(water.isConnected)water.style.backgroundImage='url("'+src(q.water[time])+'")'};if(water.isConnected)activate();else water.addEventListener('star-plaza-mounted',activate,{once:true})}).catch(()=>{});
   }
   // Use staged art sprite-sheet only when this pack actually includes it, never old-style foliage.
   if(q?.atlas&&!reduced.matches){
    const atlas=q.atlas[time]||q.atlas.day;
    if(atlas){const hash=[...p.id].reduce((v,c)=>(v*33+c.charCodeAt(0))>>>0,5381),period=5.7+(hash%290)/100,phase=-((hash>>>9)%1000)/1000*period;
      preload(atlas).then(()=>{const activate=()=>{if(!im.isConnected||reduced.matches)return;im.dataset.foliageFrames='5';im.style.backgroundImage='url("'+src(atlas)+'")';im.style.setProperty('--foliage-period',period.toFixed(2)+'s');im.style.setProperty('--foliage-phase',phase.toFixed(3)+'s');im.classList.add('foliageFrames');im.src='data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=='};if(im.isConnected)activate();else im.addEventListener('star-plaza-mounted',activate,{once:true})})
    }
   }
   if(p.id==='sky'&&time==='night')frag.append(PlazaNightSky.make(kind));
   if(p.id==='sky')for(const c of m.clouds.layouts[kind]){
      const cl=document.createElement('img');cl.className='plazaObject plazaMidAsset plazaCloud';cl.dataset.layer=c.asset;cl.dataset.group='cloud';cl.alt='';cl.draggable=false;cl.src=src(variant(a.assets[c.asset],time));
      cl.style.setProperty('--cloud-initial-x',c.xPercent+'%');Object.assign(cl.style,{width:c.widthPercent+'%',height:'auto',left:'0',top:c.topPercent+'%',zIndex:'1',animationDuration:c.durationSeconds+'s',animationDelay:c.delaySeconds+'s'});frag.append(cl)
   }
  }
  return frag
 }
 async function sync(want=lastWant){
  if(want)lastWant=want;
  const token=++epoch,match=/(spring|summer|autumn|winter)\/(day|night)\/home\.jpg(?:\?|$)/.exec(lastWant),host=document.getElementById('homeChars'),home=document.getElementById('home');if(!host||!home)return;
  toggleButton(!!match);if(!match||!enabled){clear();return}
  const season=match[1],time=match[2],kind=matchMedia('(orientation: landscape)').matches?'landscape':'portrait',christmas=season==='winter'&&STAR_XMAS_2026.activeAt(),key=[season,time,kind,christmas].join('|'),title=document.getElementById('startPlaza');
  host.style.setProperty('--plaza-travel',host.clientWidth+'px');if(title)title.style.setProperty('--plaza-travel',title.clientWidth+'px');
  if(lastKey===key&&host.querySelector('.plazaObject')&&(!title||title.querySelector('.plazaObject'))){delete home.dataset.midPlazaPending;return;}
  const boot=root+'boot_'+season+'_'+time+(christmas?'_xmas':'')+'.webp';
  home.dataset.midPlazaPending='1';home.style.setProperty('--plaza-boot','url("'+boot+'")');
  if(title)title.hidden=true;
  const start=document.getElementById('startBg');if(start&&start.getAttribute('src')!==boot){start.src=boot;start.dataset.bgReady=boot;}
  try{
    const m=await manifest();if(!m.seasons[season]){if(token===epoch)clear();return}await Promise.all(assetsFor(m,season,kind,time,christmas).map(preload));
    if(token!==epoch||!enabled)return;
    const next=makeLayers(m,season,time,kind,christmas),nextTitle=title?makeLayers(m,season,time,kind,christmas):null;
    const ready=async frag=>Promise.all([...frag.querySelectorAll('img[src]')].map(im=>im.decode?im.decode():Promise.resolve()));
    await Promise.all([ready(next),nextTitle?ready(nextTitle):Promise.resolve()]);if(token!==epoch||!enabled||!host.isConnected)return;
    clear();host.prepend(next);home.dataset.plazaLayered=kind;home.dataset.plazaTime=time;home.dataset.midPlaza=season;
    if(title){title.dataset.plazaTime=time;title.dataset.midPlaza=season;title.replaceChildren(nextTitle);title.hidden=false;title.style.setProperty('--plaza-travel',title.clientWidth+'px')}
    for(const n of [...host.querySelectorAll('.plazaObject'),...(title?.querySelectorAll('.plazaObject')||[])])n.dispatchEvent(new Event('star-plaza-mounted'));lastKey=key;toggleButton(true);
  }catch(e){if(token===epoch){console.warn('입체 광장: 새 풍경 재시도 전 새 미리보기 유지',e);}}
 }
 const wants=want=>enabled&&/(spring|summer|autumn|winter)\/(day|night)\/home\.jpg(?:\?|$)/.test(want||'');
 function flip(){enabled=!enabled;try{localStorage.setItem('starlight-dev-plaza-layered',enabled?'on':'off')}catch{}sync();document.dispatchEvent(new Event('plaza-mode-change'))}
 function idle(){for(const el of document.querySelectorAll('#homeChars .plazaObject:not(.plazaCloud)'))el.style.transform=''}
 document.addEventListener('DOMContentLoaded',()=>{document.getElementById('plazaMode')?.addEventListener('click',flip);const h=document.getElementById('home');h?.addEventListener('pointerdown',idle,{passive:true});h?.addEventListener('pointercancel',idle,{passive:true});h?.addEventListener('pointerleave',idle,{passive:true});window.addEventListener('resize',()=>{if(lastWant)sync()},{passive:true})});
 return {sync,wants}
})();
