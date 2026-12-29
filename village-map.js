/* Discrete adjacent village screens on a shared art coordinate system.
 * A swipe turns one page; it never freely explores or zooms the entire map. */
(function(){
 'use strict';
 const BASE='assets/village-map/',clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const node=(tag,cl,props={})=>Object.assign(Object.assign(document.createElement(tag),{className:cl}),props);
 let manifestPromise;
 const load=()=>manifestPromise||(manifestPromise=fetch(BASE+'manifest.json?v=slide1').then(r=>{if(!r.ok)throw Error('village art HTTP '+r.status);return r.json()}).then(m=>{if(!(m.world?.width>0&&m.world?.height>0&&Array.isArray(m.buildings)&&m.pages?.length))throw Error('village manifest invalid');return m}).catch(e=>{manifestPromise=null;throw e}));
 function mount(view,options={}){
  if(view._villageMap)return view._villageMap;
  const viewport=node('div','villageViewport',{tabIndex:0});viewport.setAttribute('aria-label','별빛마을. 위아래 좌우로 밀면 다음 화면으로 이동합니다.');
  const world=node('div','villageWorld');viewport.append(world);
  const hint=node('div','villageHint',{textContent:'밀어서 다음 화면으로 이동'});viewport.append(hint);
  const controls=node('div','villageZoom'),center=node('button','',{type:'button',textContent:'⌂'});center.setAttribute('aria-label','광장으로 이동');controls.append(center);viewport.append(controls);view.append(viewport);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let m=null,current=null,cx=0,cy=0,scale=1,vw=0,vh=0,p=null,moved=false,activeDistrict=null,showing=false,loaded=false,initPromise=null,slideTimer=0,sliding=false;
  function imageLayer(item){const el=node('img','villageArt',{src:BASE+item.src,alt:'',draggable:false});Object.assign(el.style,{left:item.x+'px',top:item.y+'px',width:item.w+'px',height:item.h+'px',zIndex:item.z||0});el.decoding='async';world.append(el);return el;}
  function building(item){if(item.src)imageLayer(item);const area=item.hit||item;const btn=node('button','villageBuilding',{type:'button'});btn.setAttribute('aria-label',item.name);btn.dataset.villageId=item.id;Object.assign(btn.style,{left:area.x+'px',top:area.y+'px',width:area.w+'px',height:area.h+'px',zIndex:(item.z||0)+1});btn.addEventListener('click',e=>{if(e.detail===0&&!e.pointerType&&!sliding)options.onEnter?.(item.id);else{e.preventDefault();e.stopPropagation();}});world.append(btn)}
  function centerPage(){return m.pages.find(q=>q.id===m.startPage)||m.pages.find(q=>q.row===1&&q.col===1)||m.pages[0]}
  function finishSlide(){clearTimeout(slideTimer);slideTimer=0;sliding=false;world.style.transition='none';viewport.classList.remove('villageSliding');}
  function draw(animate=false){
   if(!m||!vw||!vh||!current)return;
   cx=clamp(current.x,vw/(2*scale),Math.max(vw/(2*scale),m.world.width-vw/(2*scale)));
   cy=clamp(current.y,vh/(2*scale),Math.max(vh/(2*scale),m.world.height-vh/(2*scale)));
   finishSlide();
   if(animate&&!reduced.matches){sliding=true;viewport.classList.add('villageSliding');world.style.transition='transform 360ms cubic-bezier(.22,.85,.28,1)';slideTimer=setTimeout(finishSlide,420);}
   world.style.transform='translate3d('+(vw/2-cx*scale)+'px,'+(vh/2-cy*scale)+'px,0) scale('+scale+')';
   view.dataset.cameraX=String(Math.round(cx));view.dataset.cameraY=String(Math.round(cy));view.dataset.cameraScale=String(scale);view.dataset.villagePage=current.id;
   const rowCount=new Set(m.pages.map(q=>q.row)).size;
   hint.textContent='밀어서 화면 이동 · '+(current.row+1)+'/'+rowCount;
   if(activeDistrict!==current.district){activeDistrict=current.district;options.onDistrict?.(current.district)}
  }
  function resize(){if(!m||!showing)return;vw=viewport.clientWidth;vh=viewport.clientHeight;if(!vw||!vh)return;const w=m.screen?.width||1440,h=m.screen?.height||1040;scale=Math.max(vw/w,vh/h,vw/m.world.width,vh/m.world.height);draw(false)}
  function focus(q,animate=true){if(!q||!m||q===current)return;current=q;draw(animate)}
  function step(dc,dr){if(!current||sliding)return;const q=m.pages.find(p=>p.col===current.col+dc&&p.row===current.row+dr);if(q)focus(q,true)}
  function focusDistrict(id){if(!m)return;const q=m.pages.find(p=>String(p.district)===String(id)&&p.row===centerPage().row)||m.pages.find(p=>String(p.district)===String(id));focus(q,true)}
  viewport.addEventListener('pointerdown',e=>{if(!m||p||sliding||e.button!==0||!e.isPrimary)return;moved=false;if(e.target.closest('.villageZoom'))return;const target=e.target.closest('.villageBuilding');p={id:e.pointerId,x:e.clientX,y:e.clientY,target,rect:target?.getBoundingClientRect()};});
  viewport.addEventListener('pointermove',e=>{if(!p||p.id!==e.pointerId)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;if(!moved&&Math.hypot(dx,dy)<9)return;if(!moved){moved=true;viewport.classList.add('villageDragging');try{viewport.setPointerCapture(e.pointerId)}catch{}}p.dx=dx;p.dy=dy;e.preventDefault();});
  function finish(e){
   if(!p||p.id!==e.pointerId)return;const g=p,was=moved;p=null;viewport.classList.remove('villageDragging');
   if(was){
    try{viewport.releasePointerCapture(e.pointerId)}catch{}
    const dx=e.clientX-g.x,dy=e.clientY-g.y;if(e.type!=='pointerup')return;
    if(Math.abs(dx)>=Math.abs(dy)&&Math.abs(dx)>Math.max(42,vw*.08))step(dx<0?1:-1,0);
    else if(Math.abs(dy)>Math.max(32,vh*.08))step(0,dy<0?1:-1);
   }else if(e.type==='pointerup'&&g.target&&e.isPrimary&&Math.hypot(e.clientX-g.x,e.clientY-g.y)<9&&document.elementFromPoint(e.clientX,e.clientY)?.closest('.villageBuilding')===g.target){
    const r=g.target.getBoundingClientRect();if(['left','top','width','height'].every(k=>Math.abs(r[k]-g.rect[k])<=1)){e.preventDefault();options.onEnter?.(g.target.dataset.villageId)}
   }
  }
  viewport.addEventListener('pointerup',finish);viewport.addEventListener('pointercancel',finish);viewport.addEventListener('lostpointercapture',e=>{if(e.target===viewport)finish(e)});window.addEventListener('pointerup',finish);window.addEventListener('pointercancel',finish);
  viewport.addEventListener('click',e=>{if((moved||sliding)&&e.detail>0){e.stopImmediatePropagation();e.preventDefault()}},true);
  viewport.addEventListener('keydown',e=>{const keys={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};if(!keys[e.key])return;e.preventDefault();step(...keys[e.key])});
  center.onclick=()=>focus(centerPage(),true);
  let wheelTime=0;viewport.addEventListener('wheel',e=>{if(!m||e.ctrlKey)return;e.preventDefault();if(Date.now()-wheelTime<500||Math.max(Math.abs(e.deltaX),Math.abs(e.deltaY))<30)return;wheelTime=Date.now();if(e.shiftKey||Math.abs(e.deltaX)>Math.abs(e.deltaY))step((e.shiftKey?e.deltaY:e.deltaX)>0?1:-1,0);else step(0,e.deltaY>0?1:-1)},{passive:false});
  const observer=new ResizeObserver(resize);observer.observe(viewport);
  const api={
   get loaded(){return loaded},get center(){return {x:cx,y:cy,scale,page:current?.id}},
   async show(district){showing=true;try{
    if(!loaded){initPromise ||= (async()=>{m=await load();world.style.width=m.world.width+'px';world.style.height=m.world.height+'px';world.style.background=m.world.background||'#d9ecf4';for(const a of [...(m.ground||[]),...(m.layers||[])])imageLayer(a);for(const b of [...m.buildings,...(m.portals||[])])building(b);await Promise.all([...world.querySelectorAll('img')].map(i=>i.decode()));current=centerPage();loaded=true;})().catch(e=>{initPromise=null;world.replaceChildren();throw e});await initPromise;}
    if(!showing)return false;viewport.hidden=false;viewport.classList.add('villageReady');view.classList.add('villageActive');resize();if(district!=null)focusDistrict(district);return true;
   }catch(e){console.warn('Village art unavailable',e);viewport.hidden=true;view.classList.remove('villageActive');return false;}},
   hide(){showing=false;viewport.hidden=true;view.classList.remove('villageActive');p=null;moved=false;finishSlide()},
   focusDistrict,focusBuilding(id){const b=m?.buildings.find(a=>a.id===id);if(b){const x=b.x+b.w/2,y=b.y+b.h/2;focus(m.pages.reduce((a,p)=>Math.hypot(p.x-x,p.y-y)<Math.hypot(a.x-x,a.y-y)?p:a),true)}},resize,
   setNight(flag){viewport.classList.toggle('villageNight',!!flag)}
  };
  viewport.hidden=true;view._villageMap=api;return api;
 }
 window.VillageMap={mount,load};
})();
