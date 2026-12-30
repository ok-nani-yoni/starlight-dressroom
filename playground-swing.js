'use strict';
/* Native winter playground, original watercolor art retained. Independently
 * composed frame, two links per chair, two moveable golden chairs and shadows.
 * The existing logical WSCENE/seat coordinates remain the only saved positions. */
const PlaygroundSwing=(()=>{
 const NS='http://www.w3.org/2000/svg',A='assets/playground-swing/';
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let seasonArt='winter';let stage=null,layer=null,front=null,raf=0,epoch=0,activeKey='',riders=[],seats=[],then=0,launch=0,viewObserver=null;
 const dims={w:1664,h:936};
 function node(tag,attrs={},host){const q=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))q.setAttribute(k,String(v));host?.append(q);return q}
 function srcImg(url){return new Promise((ok,no)=>{const im=new Image();im.onload=ok;im.onerror=no;im.src=url})}
 function clearRider(s){if(s.rider){const n=s.rider.node;n.classList.remove('pgSwingLinked');n.style.removeProperty('--pg-swing-y');delete n.dataset.pgSwingOffset;s.rider=null}s.hold=false}
 function clear(){epoch++;cancelAnimationFrame(raf);raf=0;then=0;for(const s of seats)clearRider(s);seats=[];riders=[];viewObserver?.disconnect();viewObserver=null;layer?.remove();front?.remove();layer=null;front=null;stage=null;activeKey=''}
 function visible(){return (typeof PlaygroundPages==='undefined'||!PlaygroundPages.active()||PlaygroundPages.page()===0)&&stage?.isConnected&&!stage.closest('#wStageView')?.hidden&&document.body.classList.contains('worldOpen')}
 function clipRect(id,path,defs){const c=node('clipPath',{id,clipPathUnits:'userSpaceOnUse'},defs);node('path',{d:path},c);return 'url(#'+id+')'}
 function makeChain(host,x,night){
  const p=node('g',{},host),color=night?'#6a5471':'#8e7b75',shine=night?'#c6b4c8':'#f5e1c6';
  // Subtle twin strokes and linked ellipses produce the original little silver chains.
  const line=node('line',{x1:x,x2:x,y1:374,y2:598,stroke:color,'stroke-width':3.9,'stroke-linecap':'round'},p);
  const glint=node('line',{x1:x-1,x2:x-1,y1:374,y2:598,stroke:shine,'stroke-width':1.3,'stroke-linecap':'round'},p);
  const links=[];for(let i=0;i<29;i++)links.push(node('ellipse',{cx:x,cy:374+i*8,rx:i%2?1.65:2.7,ry:4.1,fill:'none',stroke:color,'stroke-width':1.7},p));
  return {x,line,glint,links};
 }
 function updateChain(c,endX,endY){
  c.line.setAttribute('x2',endX);c.line.setAttribute('y2',endY);
  c.glint.setAttribute('x2',endX-1);c.glint.setAttribute('y2',endY);
  for(let i=0;i<c.links.length;i++){const t=(i+.46)/c.links.length,e=c.links[i];e.setAttribute('cx',c.x+(endX-c.x)*t);e.setAttribute('cy',374+(endY-374)*t);e.setAttribute('ry',Math.min(4.5,(endY-374)/c.links.length*.53))}
 }
 function setup(st,tm){
  layer=node('svg',{class:'pgSwingLayers',viewBox:'0 0 1664 936',preserveAspectRatio:'none','aria-hidden':'true','data-pg-time':tm},st);
  front=node('svg',{class:'pgSwingFront',viewBox:'0 0 1664 936',preserveAspectRatio:'none','aria-hidden':'true'},st);
  const frontDefs=node('defs',{},front);
  const defs=node('defs',{},layer),mask=node('mask',{id:'pgSwingGroundMask',maskUnits:'userSpaceOnUse',x:0,y:300,width:440,height:425},defs);
  const filter=node('filter',{id:'pgSwingBlur',x:'-10%',y:'-10%',width:'120%',height:'120%'},defs);node('feGaussianBlur',{stdDeviation:4},filter);
  node('rect',{x:7,y:316,width:407,height:383,rx:9,fill:'white',filter:'url(#pgSwingBlur)'},mask);
  
  const framePath='M 66 362 Q 61 341 86 337 Q 100 335 120 340 L 328 340 Q 348 332 364 343 Q 373 352 371 370 L 368 387 L 365 400 L 383 649 Q 400 656 398 667 Q 388 679 351 672 Q 341 666 350 653 L 337 398 L 335 375 L 104 375 L 101 396 L 78 631 Q 100 638 96 643 Q 89 648 75 647 L 73 650 Q 94 655 91 667 Q 81 680 46 673 Q 31 668 40 657 L 54 650 L 72 396 L 71 378 Z';
  const frameClip=clipRect('pgSwingFrameClip',framePath,defs);
  const staticFrame=node('g',{'data-pg-part':'frame'},layer);
  node('image',{href:'assets/park-playground/swing_frame_'+seasonArt+'.webp',x:31,y:337,width:370,height:340,preserveAspectRatio:'none'},staticFrame);
  const anchors=[[123,189,155,108,202],[253,318,285,239,332]];
  for(let i=0;i<2;i++){
   const [l,r,c,x1,x2]=anchors[i];
   const shadow=node('ellipse',{cx:c,cy:654,rx:62,ry:10,fill:tm==='night'?'#283e86':'#7396be',opacity:tm==='night'?.48:.33,'data-pg-part':'shadow'},layer);
   const ropes=node('g',{'data-pg-part':'chain'},layer),chains=[makeChain(ropes,l,tm==='night'),makeChain(ropes,r,tm==='night')];
   const chair=node('g',{'data-pg-part':'seat','data-pg-seat':i},layer);
   const p='M '+(x1+11)+' 588 L '+(x2-13)+' 588 Q '+x2+' 588 '+x2+' 600 L '+x2+' 609 Q '+x2+' 622 '+(x2-13)+' 622 L '+(x1+12)+' 622 Q '+x1+' 622 '+x1+' 610 L '+x1+' 600 Q '+x1+' 588 '+(x1+11)+' 588 Z';
   node('image',{href:'assets/park-playground/swing_seat_'+seasonArt+'.webp',x:x1,y:588,width:x2-x1,height:34,preserveAspectRatio:'none'},chair);
   // The seat's golden *front lip* and the lower chain segments are genuine
   // separate foreground layers. This makes the child appear in the swing,
   // rather than pasted in front of it; the chains never cross the face.
   const frontChair=node('g',{'data-pg-front-seat':i,visibility:'hidden'},front);
   const lipMask=node('clipPath',{id:'pgSwingBottom'+i,clipPathUnits:'userSpaceOnUse'},frontDefs);node('rect',{x:x1-1,y:609,width:x2-x1+2,height:15},lipMask);
   const lipGroup=node('g',{'clip-path':'url(#pgSwingBottom'+i+')'},frontChair);
   node('path',{d:p,fill:'#d3a44f',stroke:'#af854b','stroke-width':3},lipGroup);
   const frontRopes=node('g',{visibility:'hidden','data-pg-front-chain':i},front),frontChains=[l,r].map(x=>{const g=node('g',{},frontRopes);return {x,body:node('line',{stroke:tm==='night'?'#67576a':'#927d6c','stroke-width':2.7,'stroke-linecap':'round'},g),glint:node('line',{stroke:tm==='night'?'#c6b4c8':'#f6e0bc','stroke-width':1,'stroke-dasharray':'3 4'},g)}});
   seats.push({index:i,c,l,r,shadow,chains,chair,frontChair,frontRopes,frontChains,rider:null,amp:0,phase:i*.08,hold:false,dy:0,scale:1});
  }
  // Move the original floor shadow beneath static poles and moving chains.
  layer.insertBefore(seats[0].shadow,staticFrame);layer.insertBefore(seats[1].shadow,staticFrame);
  // Relocated equipment art only; original chain, seat and front-layer geometry stays intact.
  if(typeof PlaygroundPages!=='undefined'&&PlaygroundPages.active()){const v=PlaygroundPages.SWING;for(const host of [layer,front]){const g=node('g',{transform:'translate('+v.tx+' '+v.ty+') scale('+v.sx+' '+v.sy+')'},host);for(const ch of [...host.children])if(ch!==g&&ch.tagName.toLowerCase()!=='defs')g.append(ch)}}
 }
 function applySeat(s){
  const t=Math.sin(s.phase),amp=s.amp;const dy=amp*(32*t-5*t*t);s.dy=dy;s.scale=1+amp*.055*t;
  const trans='translate('+s.c+' '+(605+dy)+') scale('+s.scale+' '+(1+amp*.11*t)+') translate('+(-s.c)+' -605)';
  s.chair.setAttribute('transform',trans);s.frontChair.setAttribute('transform',trans);
  /* Chair and lip are behind the seated rider, whose lower legs hang in front. Keep the independent chains in the foreground. */
  s.frontChair.setAttribute('visibility','hidden');s.frontRopes.setAttribute('visibility',s.rider?'visible':'hidden');
  for(let i=0;i<2;i++){const cx=(i?s.r:s.l),end=s.c+(cx-s.c)*s.scale,ey=598+dy;updateChain(s.chains[i],end,ey);
   const f=s.frontChains[i],begin=.77,sx=cx+(end-cx)*begin,sy=374+(ey-374)*begin;
   for(const [j,line] of [f.body,f.glint].entries()){line.setAttribute('x1',sx-j*.65);line.setAttribute('x2',end-j*.65);line.setAttribute('y1',sy);line.setAttribute('y2',ey)}
  }
  s.shadow.setAttribute('cy',654+amp*23*t);s.shadow.setAttribute('rx',62+amp*5*t);s.shadow.setAttribute('ry',10+amp*2*t);
  if(s.rider){
   const n=s.rider.node;if(!n.isConnected){clearRider(s);return;}
   if(s.hold)return;
   const ratio=stage.clientHeight/dims.h;
   // The existing seat coordinate is a foot anchor; align the actual seated
   // pelvis to the painted top of the chair. Always translate, never distort
   // head, outfit, shoes or body. This is visual-only; no save coordinate moves.
   const sy=typeof PlaygroundPages!=='undefined'&&PlaygroundPages.active()?PlaygroundPages.SWING:null;const y=(sy?((589+dy)*sy.sy+sy.ty):(589+dy))*ratio-(s.rider.y/100*stage.clientHeight-n.offsetHeight*.318);
   n.style.setProperty('--pg-swing-y',y+'px');n.dataset.pgSwingOffset=String(y/stage.clientHeight*100);
  }
 }
 function loop(ts){
  raf=0;if(!stage||!layer||!visible())return;
  const dt=then?Math.min(.045,(ts-then)/1000):0;then=ts;
  for(const s of seats){
   if(s.hold)continue;
   const target=s.rider&&!reduced.matches?1:0;
   s.amp+=(target-s.amp)*Math.min(1,dt*(target?3.1:4.0));
   if(s.amp<.009&&target===0){s.amp=0;s.phase=0}
   else s.phase=(s.phase+dt*2*Math.PI/2.55)%(2*Math.PI);
   applySeat(s);
  }
  if(seats.some(s=>s.rider||s.amp>0))raf=requestAnimationFrame(loop);
 }
 function wake(){if(!raf&&stage&&visible()){then=0;raf=requestAnimationFrame(loop)}}
 function setRiders(items){
  riders=items;
  if(!layer)return;
  const available=[null,null];
  for(const i of items){const geo=typeof PlaygroundPages!=='undefined'&&PlaygroundPages.active()?PlaygroundPages.geometry(0).seats:null;const k=i.fullX<(geo?(geo[0].x+geo[1].x)/2:13.3)?0:1;available[k]=i}
  for(let i=0;i<2;i++){const s=seats[i],n=available[i];if(s.rider?.node!==n?.node){clearRider(s);if(n){s.rider=n;s.rider.node.classList.add('pgSwingLinked');s.rider.node.classList.remove('rideSwing');}}
   else if(n){s.rider=n;}
   applySeat(s);
  }
  wake();
 }
 async function activate(st,url){
  const m=/\/bg\/native\/(spring|summer|autumn|winter)\/(day|night)\/playground\.jpg(?:\?|$)/.exec(url||'');
  if(!m){clear();return false}
  const k=m[1]==='winter'?'winter':'warm',t=m[2];if(stage===st&&activeKey===t&&seasonArt===k&&layer){wake();return true}
  clear();const token=++epoch;
  try{await Promise.all(['swing_frame','swing_seat'].map(n=>srcImg('assets/park-playground/'+n+'_'+k+'.webp')))}catch(_){return false}
  if(token!==epoch||!st.isConnected)return false;
  stage=st;activeKey=t;seasonArt=k;setup(st,t);setRiders(riders);
  const view=stage.closest('#wStageView');if(view){viewObserver=new MutationObserver(()=>{if(visible())wake();else{cancelAnimationFrame(raf);raf=0;then=0}});viewObserver.observe(view,{attributes:true,attributeFilter:['hidden']})}
  return true
 }
 function hold(n){const s=seats.find(s=>s.rider?.node===n);if(!s)return null;s.hold=true;return Number(n.dataset.pgSwingOffset)||0}
 function unhold(n){const s=seats.find(s=>s.rider?.node===n);if(s){s.hold=false;wake()}}
 function active(){return !!layer}
 return {activate,clear,active,setRiders,hold,unhold};
})();
