'use strict';
/* Isolated winter room objects. Existing reward, avatar look, scene props and save stay authoritative.
 * Clothing stock is finite: a swap removes the dragged item and drops the prior garment.
 * All new selectable tops/bottoms are added to stock once via SharedAvatar.choices. */
const RoomInteraction=(()=>{
 const assets='assets/room-layered/winter/',pfx='assets/world/props/';
 const toys=[['star','p_star_plush.png','별 쿠션'],['book','book.png','책'],['dodo','p_dodo.png','토끼 인형'],['gift','p_star_gift.png','선물 상자']];
 const stateKey='roomObjectsV1';let session=null,drag=null,opened=false,host=null,token=0,stockPage=0;
 const cfg={
  landscape:{shelf:{x:50.4,y:43,w:13.6,h:25},surfaces:[{x1:52,x2:61.5,y:44.5},{x1:52,x2:61.5,y:55.7},{x1:52,x2:61.5,y:63.8}],wardrobe:{x:3.5,y:24.6,w:18,h:51},storage:{x:7.5,y:34,w:9.6,h:23.5},floor:92,sz:4.8},
  portrait:{shelf:{x:58,y:38.8,w:26,h:14.2},surfaces:[{x1:61,x2:79.5,y:39.8},{x1:61,x2:79.5,y:46.1},{x1:61,x2:79.5,y:51.2}],wardrobe:{x:8.5,y:35.3,w:27,h:39.8},storage:{x:14.7,y:42.6,w:14.4,h:18.2},floor:94,sz:10.5}
 };
 function id(){return Date.now().toString(36)+Math.random().toString(36).slice(2,8)}
 function ensureOwnedStock(st){for(const key of ['top','bottom','dress'])for(const [value] of SharedAvatar.choices[key]||[]){if(value==='off')continue;if(typeof CapsuleGacha!=='undefined'&&!CapsuleGacha.ownsPart(key,value))continue;const k=key+':'+value;if(!st.known.includes(k))st.known.push(k);if(!st.items.some(i=>i.kind==='clothing'&&i.key===key&&i.value===value&&i.place==='wardrobe'))st.items.push({id:id(),kind:'clothing',key,value,place:'wardrobe'});}}
 function safeState(w){
  if(!w[stateKey]||typeof w[stateKey]!=='object')w[stateKey]={known:[],items:[],initialized:false};const st=w[stateKey];
  st.known=Array.isArray(st.known)?st.known:[];st.items=Array.isArray(st.items)?st.items:[];
  ensureOwnedStock(st);
  if(!st.defaultShelfToysStowedV1){
   const seedValues=new Set(toys.map(t=>t[0]));const old=st.items.filter(i=>i.kind==='toy'&&seedValues.has(i.value));
   st.defaultShelfToysStowedV1=old.map(i=>({...i}));st.items=st.items.filter(i=>!old.includes(i));
  }
  st.initialized=true;
  return st;
 }
 // FOLDED_WARDROBE_V2: one independent painted cloth sprite per garment.
 const foldedAssets=new Set(['white','cream','blue','uniform','hoodie','star','shorts_white','overalls','shorts','skirt_uniform','shorts_hoodie','skirt_star']);
 for(const key of ["denim_rollup","olive_cargo","navy_pleat","mustard_long","pink_balloon","charcoal_wide","cherry_gingham","grey_sport","lilac_taper","cream_scallop","dress_gingham","dress_mint","dress_navy","dress_peach","dress_denim","dress_ballet","dress_flower","dress_coat","dress_burgundy","dress_stripe","marine_tee","sage_knit","peach_cardigan","denim_crop","forest_rugby","mustard_linen","red_varsity","lilac_puff","navy_plaid","yellow_rain"])foldedAssets.add(key);
 const palettes={white:['#f7f3e8','#c3b9b0'],cream:['#eaddb9','#b99e7c'],blue:['#91aad0','#587295'],shorts_white:['#f8f4e7','#c1b8ab'],overalls:['#97a477','#637054'],shorts:['#ceab82','#916e50']};
 function svgFold(value){const [c,s]=palettes[value]||['#c6a5ce','#8a719b'];const motif=value==='blue'?'<path d="M49 34l3-7 3 7 7 1-5 4 2 7-7-4-6 4 1-7-5-4z" fill="#ffe5a4"/>':value==='overalls'?'<g fill="#fff3ce"><circle cx="52" cy="34" r="3"/><circle cx="57" cy="39" r="3"/><circle cx="52" cy="43" r="3"/><circle cx="47" cy="39" r="3"/><circle cx="52" cy="39" r="2" fill="#e7ba67"/></g>':'';
 return 'data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 64"><ellipse cx="50" cy="56" rx="43" ry="5" fill="#725646" opacity=".16"/><path d="M11 38l9-17q2-5 12-6h48l12 10-4 26q-1 5-8 5H19Q7 53 8 46z" fill="'+s+'" stroke="#795f59" stroke-width="2"/><path d="M17 31l6-13 51-5 17 10-5 24q-3 5-9 5H21Q9 49 11 43z" fill="'+c+'" stroke="#795f59" stroke-width="2"/><path d="M24 18l-2 22q0 5 9 5h48M17 41q9 8 23 8M74 14l-4 7 13 6" fill="none" stroke="'+s+'" stroke-width="2" stroke-linecap="round"/>'+motif+'</svg>');
 }
 function label(item){return item.kind==='toy'?(toys.find(t=>t[0]===item.value)?.[2]||'소품'):(SharedAvatar.choices[item.key]?.find(v=>v[0]===item.value)?.[1]||'옷')}
 function src(item,folded){if(item.kind==='toy')return pfx+(toys.find(t=>t[0]===item.value)?.[1]||'teddy.png');return folded?(foldedAssets.has(item.value)?assets+'folded/'+item.value+'.png':svgFold(item.value)):SharedAvatar.optionThumbnail(SharedAvatar.defaults(0),item.key,item.value)}
 function stagePoint(e){const r=session.stage.getBoundingClientRect();return {x:(e.clientX-r.left)*100/r.width,y:(e.clientY-r.top)*100/r.height}}
 function rectStyle(n,r){Object.assign(n.style,{left:r.x+'%',top:r.y+'%',width:r.w+'%',height:r.h+'%'})}
 function addImg(parent,cls,url,rect){const n=document.createElement('img');n.alt='';n.draggable=false;n.className=cls;n.src=url;rectStyle(n,rect);parent.append(n);return n}
 function element(item,folder){const n=document.createElement('button');n.type='button';n.className='riObject';n.dataset.item=item.id;n.dataset.place=item.place;n.setAttribute('aria-label',label(item));n.title=label(item);const im=document.createElement('img');im.draggable=false;im.alt='';im.src=src(item,item.kind==='clothing');n.append(im);n.addEventListener('pointerdown',e=>start(e,item,n));folder.append(n);return n}
 function shelfCoords(item,l){const s=l.surfaces[Math.max(0,Math.min(l.surfaces.length-1,item.surface||0))];return {x:s.x1+(s.x2-s.x1)*(item.slot??.5),y:s.y}}
 // The open illustration includes two doors outside the cabinet. Match the
 // painted cabinet top/body to the closed artwork rather than their canvas widths.
 function alignWardrobe(stage,l){
  const closed=stage.querySelector('#wRoomLayers [data-id="wardrobe"]');
  if(!closed)return;
  const r={x:parseFloat(closed.style.left),y:parseFloat(closed.style.top),w:parseFloat(closed.style.width),h:parseFloat(closed.style.height)};
  // Body top extents measured from artwork: closed x=3..356 of 360,
  // open x=94..635 of 705. Same foot line; allow the doors to swing out.
  const w=r.w*(353/360)/(541/705),h=r.h*(647/653);
  l.wardrobe={x:r.x+r.w*3/360-w*94/705,y:r.y+r.h*3/653,w,h};
  const a=l.wardrobe;
  l.storage={x:a.x+a.w*.215,y:a.y+a.h*.19,w:a.w*.54,h:a.h*.46};
  // Keep the native hotspot (and daily reward logic) at the actual cabinet.
  const hot=stage.querySelector('[data-hot="wardrobe"]');
  if(hot){
   if(session.hot!==hot){session.hot=hot;session.hotStyle=hot.getAttribute('style')}
   const b=closed.getBoundingClientRect(),p=hot.parentElement.getBoundingClientRect();
   if(p.width&&p.height)Object.assign(hot.style,{left:((b.left+b.width/2-p.left)/p.width*100)+'%',top:((b.top+b.height/2-p.top)/p.height*100)+'%',width:(b.width/p.width*100)+'%',height:(b.height/p.height*100)+'%'});
  }
 }
 function render(){
  if(!session||!host)return;const {l,stage,state}=session;alignWardrobe(stage,l);host.replaceChildren();
  // Furniture art is composited with the room's original background layers, beneath foreground furniture.
  const art=stage.querySelector('#wRoomLayers');art?.querySelectorAll('.riSceneArt').forEach(n=>n.remove());
  const shelf=addImg(art||host,'riShelf riSceneArt',assets+'layers/display_shelf'+(session.kind==='portrait'?'_wall':'')+'.webp',l.shelf);shelf.style.zIndex='7';
  if(opened){
   const closet=addImg(art||host,'riOpenWardrobe riSceneArt',assets+'layers/wardrobe_open.webp',l.wardrobe);const closed=art?.querySelector('[data-id=wardrobe]');if(closed){closet.style.zIndex=closed.style.zIndex;closed.after(closet)}else closet.style.zIndex='10';
   const close=document.createElement('button');close.className='riClose';close.textContent='×';close.setAttribute('aria-label','옷장 닫기');close.style.left=(l.wardrobe.x+l.wardrobe.w-2)+'%';close.style.top=(l.wardrobe.y+2)+'%';close.onclick=()=>toggle();host.append(close);
   const grid=document.createElement('div');grid.className='riWardrobeStock';rectStyle(grid,l.storage);host.append(grid);
   const stock=state.items.filter(i=>i.place==='wardrobe'&&(i.kind!=='clothing'||typeof CapsuleGacha==='undefined'||CapsuleGacha.ownsPart(i.key,i.value))),pages=Math.max(1,Math.ceil(stock.length/6));stockPage=Math.min(stockPage,pages-1);
   for(const it of stock.slice(stockPage*6,stockPage*6+6))element(it,grid);
   if(pages>1){for(const [d,symbol] of [[-1,'‹'],[1,'›']]){const nav=document.createElement('button');nav.type='button';nav.className='riStockNav';nav.textContent=symbol;nav.setAttribute('aria-label',d<0?'이전 옷':'다음 옷');nav.disabled=stockPage+d<0||stockPage+d>=pages;nav.style.left=(l.storage.x+l.storage.w*(d<0?.12:.88))+'%';nav.style.top=(l.storage.y+l.storage.h+1)+'%';nav.onclick=()=>{stockPage+=d;render()};host.append(nav)}}

  }
  for(const it of state.items.filter(i=>i.place!=='wardrobe')){
   const n=element(it,host),p=it.place==='shelf'?shelfCoords(it,l):{x:it.x,y:it.y};
   Object.assign(n.style,{left:p.x+'%',top:p.y+'%',width:l.sz+'%',transform:'translate(-50%,-100%)'});
  }
 }
 function toggle(){if(!session)return;opened=!opened;stockPage=0;cancel();session.stage.dataset.riOpen=String(opened);render()}
 function start(e,item,n){
  if(!session||drag||!e.isPrimary||(e.pointerType==='mouse'&&e.button!==0))return;
  e.preventDefault();e.stopPropagation();const p=stagePoint(e),ghost=document.createElement('img');ghost.className='riGhost';ghost.dataset.item=item.id;ghost.src=src(item,false);ghost.draggable=false;ghost.alt='';if(item.kind==='toy'){const size=n.querySelector('img').getBoundingClientRect(),stage=session.stage.getBoundingClientRect();ghost.style.width=size.width/stage.width*100+'%';ghost.style.height=size.height/stage.height*100+'%';ghost.style.objectFit='contain';ghost.dataset.fixedSize='true'}else ghost.style.width=session.l.sz*1.6+'%';session.stage.append(ghost);n.style.opacity='.25';
  drag={item,n,ghost,pointer:e.pointerId,session,origin:p,point:p,moved:false};placeGhost(p);
  try{n.setPointerCapture(e.pointerId)}catch(_){}
  window.addEventListener('pointermove',move,{passive:false});window.addEventListener('pointerup',end);window.addEventListener('pointercancel',abort);window.addEventListener('blur',abort);
 }
 function placeGhost(p){if(!drag)return;drag.ghost.style.left=p.x+'%';drag.ghost.style.top=p.y+'%'}
 function move(e){if(!drag||e.pointerId!==drag.pointer)return;e.preventDefault();const p=stagePoint(e);drag.point=p;drag.moved=drag.moved||Math.hypot(p.x-drag.origin.x,p.y-drag.origin.y)>1.1;placeGhost(p)}
 function cancel(){if(!drag)return;const d=drag;drag=null;d.n.style.opacity='';d.ghost.remove();try{d.n.releasePointerCapture(d.pointer)}catch(_){}window.removeEventListener('pointermove',move);window.removeEventListener('pointerup',end);window.removeEventListener('pointercancel',abort);window.removeEventListener('blur',abort)}
 function abort(){cancel()}
 function targetChar(e,item){
  const nodes=[...session.stage.querySelectorAll('.wChar')].reverse();
  for(const n of nodes){const r=n.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
   // Deliberately require clothing contact with actual torso/hip; heads and empty edges do not equip.
   if(x>.21&&x<.79&&y>.43&&y<.88){const look=session.look(n.dataset.uid);if(look?.created)return {node:n,uid:n.dataset.uid,look}}
  }return null;
 }
 function toolbarHit(x,y,l){
  const r=session.stage.getBoundingClientRect(),el=document.querySelector('#wStageView #wFabs');
  if(!el||el.hidden||!r.width||!r.height)return false;
  const q=el.getBoundingClientRect(),size=r.width*l.sz/100,px=r.left+x*r.width/100,py=r.top+y*r.height/100;
  return px+size/2>q.left-3&&px-size/2<q.right+3&&py>q.top-3&&py-size<q.bottom+3;
 }
 function landing(p,item){
  const {l}=session,x=Math.max(2.5,Math.min(97.5,p.x));for(let i=0;i<l.surfaces.length;i++){const s=l.surfaces[i];if(x>=s.x1&&x<=s.x2&&p.y<=s.y+1.2){
   // Keep neighboring small objects separate on a shelf, otherwise let gravity take the item to next tier.
   const occupied=session.state.items.some(o=>o.id!==item.id&&o.place==='shelf'&&o.surface===i&&Math.abs(shelfCoords(o,l).x-x)<l.sz*.60);
   if(!occupied)return {place:'shelf',surface:i,slot:(x-s.x1)/(s.x2-s.x1),x,y:s.y};
  }}
  // Keep independent dropped objects accessible rather than hiding one under another.
  const bound=session.stage.getBoundingClientRect(),lo=Math.max(l.sz*.55,(-bound.left)/bound.width*100+l.sz*.55),hi=Math.min(100-l.sz*.55,(innerWidth-bound.left)/bound.width*100-l.sz*.55);
  const validX=v=>Math.max(lo,Math.min(hi,v)),floorAt=v=>Math.max(78,Math.min(94,Math.max(p.y,session.floor(v)||l.floor,l.floor)));
  let px=validX(x),py=floorAt(px);const blocked=(vx,vy)=>toolbarHit(vx,vy,l)||session.state.items.some(o=>o.id!==item.id&&o.place==='floor'&&Math.abs(o.x-vx)<l.sz*.98&&Math.abs(o.y-vy)<3);
  if(blocked(px,py)){for(let j=1;j<=12;j++){let found=false;for(const d of [1,-1]){const vx=validX(x+d*j*l.sz*1.04),vy=floorAt(vx);if(!blocked(vx,vy)){px=vx;py=vy;found=true;break}}if(found)break}}
  return {place:'floor',x:px,y:py};
 }
 function animateFall(item,p){const t=++token;const n=host.querySelector('[data-item="'+item.id+'"]');if(!n)return;const end=item.place==='shelf'?shelfCoords(item,session.l):{x:item.x,y:item.y};const dy=Math.max(0,end.y-p.y)*session.stage.clientHeight/100;
  if(dy>1)n.animate([{transform:'translate(-50%,-100%) translateY('+(-dy)+'px)'},{transform:'translate(-50%,-100%) translateY(0)'}],{duration:Math.min(470,Math.max(150,Math.sqrt(dy)*28)),easing:'cubic-bezier(.5,0,.85,1)'});
 }
 function end(e){
  if(!drag||e.pointerId!==drag.pointer)return;const d=drag,p=stagePoint(e),it=d.item,ss=session;cancel();if(!ss||d.session!==ss||!d.moved)return;
  if(p.x<0||p.x>100||p.y<0||p.y>100){render();return}
  // Any visible interior of the open wardrobe is a valid destination, including empty slots.
  const w=ss.l.wardrobe,inside=opened&&p.x>=w.x+w.w*.19&&p.x<=w.x+w.w*.81&&p.y>=w.y+w.h*.16&&p.y<=w.y+w.h*.68;
  if(it.kind==='clothing'&&inside){
   it.place='wardrobe';ss.state.items=ss.state.items.filter(o=>o.id!==it.id);if(!ss.state.items.some(o=>o.kind==='clothing'&&o.place==='wardrobe'&&o.key===it.key&&o.value===it.value))ss.state.items.push(it);ensureOwnedStock(ss.state);
   stockPage=Math.max(0,Math.ceil(ss.state.items.filter(o=>o.place==='wardrobe').length/6)-1);ss.save();render();return;
  }
  const target=it.kind==='clothing'?targetChar(e,it):null;
  if(target&&(target.look[it.key]!==it.value||((it.key==='top'||it.key==='bottom')&&target.look.dress&&target.look.dress!=='off'))){
   const previousParts=target.look.dress&&target.look.dress!=='off'?[['dress',target.look.dress]]:it.key==='dress'?[['top',target.look.top],['bottom',target.look.bottom]]:[[it.key,target.look[it.key]]];if(ss.equip(target.uid,it.key,it.value)){const box=target.node.getBoundingClientRect(),sr=ss.stage.getBoundingClientRect(),x=(box.left+box.width/2-sr.left)*100/sr.width,y=(box.bottom-sr.top)*100/sr.height;
    ss.state.items=ss.state.items.filter(x=>x.id!==it.id);const previous=previousParts.filter(([key,value])=>value&&value!=='off').map(([key,value],i)=>{const item={id:id(),kind:'clothing',key,value};Object.assign(item,landing({x:Math.min(95,Math.max(5,x+(i? -1:1)*ss.l.sz)),y},item));ss.state.items.push(item);return item});ensureOwnedStock(ss.state);ss.save();render();for(const item of previous)animateFall(item,{x,y:p.y});return;}
  }else if(target){render();return}
  Object.assign(it,landing(p,it));ss.save();render();animateFall(it,p);
 }
 function repairFloorAccessibility(){if(!session)return;const {state,l}=session;let changed=false;for(const it of state.items){if(it.place==='floor'&&toolbarHit(it.x,it.y,l)){const to=landing({x:it.x,y:it.y},it);if(to.place==='floor'&&(to.x!==it.x||to.y!==it.y)){Object.assign(it,to);changed=true}}}if(changed)session.save()}
 function show(stage,options){if(!stage.dataset.roomLayered)return false;const kind=stage.dataset.roomLayered,l=cfg[kind];if(!l)return false;
  if(session?.stage===stage&&session.kind===kind){session.state=safeState(options.world);Object.assign(session,options);if(!drag){repairFloorAccessibility();render()}return true}
  clear();session={...options,stage,kind,l:{...l},state:safeState(options.world)};host=document.createElement('div');host.id='roomInteractiveObjects';stage.append(host);stage.dataset.riOpen='false';repairFloorAccessibility();session.save();render();return true;
 }
 function clear(){cancel();if(session?.hot){if(session.hotStyle===null)session.hot.removeAttribute('style');else session.hot.setAttribute('style',session.hotStyle)}host?.remove();session?.stage.querySelectorAll('.riSceneArt').forEach(n=>n.remove());session?.stage.removeAttribute('data-ri-open');host=null;session=null;opened=false;stockPage=0;token++}
 return {show,clear,toggle,get active(){return !!session},get open(){return opened}};
})();
