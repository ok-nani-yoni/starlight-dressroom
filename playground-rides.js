'use strict';
/* Independent original slide ladder/platform/chute and pivot/beam/seat surfaces.
   Visual motion never writes intermediate logical/save coordinates. */
const PlaygroundRides=(()=>{
 const NS='http://www.w3.org/2000/svg',A='assets/playground-rides/',W=1664,H=936,reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let stage=null,art=null,front=null,beam=null,frontBeam=null,shadow=null,tm='',raf=0,epoch=0,t0=0,phase=0,angle=0,slots=[null,null],slide=null,obs=null;
 let sandOnly=null,slideArt=null,depthHost=null,depthObs=null,seasonArt='winter';
 function svg(tag,attrs,host){const e=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs||{}))e.setAttribute(k,v);host?.append(e);return e}
 function clip(defs,id,d){const c=svg('clipPath',{id,clipPathUnits:'userSpaceOnUse'},defs);svg('path',{d},c);return 'url(#'+id+')'}
 function image(host,defs,id,d){
  const P='assets/park-playground/', k=seasonArt;
  if(id==='pgSlideLadder'){const duo=typeof PlaygroundPages!=='undefined'&&PlaygroundPages.active();return svg('image',{href:duo?'assets/playground-two-pages/slide_real_'+k+'.webp':P+'slide_'+k+'.webp',x:duo?95:918,y:duo?330:294,width:duo?700:311,height:duo?447:367,preserveAspectRatio:'none','data-pg-ride-part':id},host);}
  if(['pgSlidePlatform','pgSlideChute','pgSlideRail','pgSeeLeft','pgSeeRight','pgSeeLipL','pgSeeLipR'].includes(id))return svg('path',{d,fill:'none',stroke:'none','data-pg-ride-part':id},host);
  if(id==='pgSeeBeam'){if(host.querySelector('[data-raster-beam]'))return svg('path',{d,fill:'none',stroke:'none','data-pg-ride-part':id},host);return svg('image',{href:P+'see_beam_'+k+'.webp',x:1290,y:577,width:341,height:63,preserveAspectRatio:'none','data-pg-ride-part':id,'data-raster-beam':'1'},host)}
  if(id==='pgSeePivot')return svg('image',{href:P+'see_pivot_'+k+'.webp',x:1409,y:610,width:101,height:76,preserveAspectRatio:'none','data-pg-ride-part':id},host);

  const colors={pgSlideLadder:['#5b9f9d','#c6e8dc','#4e858b'],pgSlidePlatform:['#e9bc62','#fff0aa','#af804c'],pgSlideChute:['#d7859f','#ffd5da','#b85f83'],pgSlideRail:['#e49bb3','#ffe4e5','#bf7392'],pgSeeBeam:['#b28ed5','#e6c8f5','#8f71ad'],pgSeeLeft:['#70b9b3','#dafff4','#619a97'],pgSeeRight:['#e59aae','#ffe0e3','#b77587'],pgSeePivot:['#e7b771','#fff1b6','#ac7b50'],pgSeeLipL:['#6eb0ae','#cceae4','#63968e'],pgSeeLipR:['#df93a3','#fbcdd6','#b97583']};
  const [dark,light,stroke]=colors[id]||['#ccaddd','#f3e0fa','#a28ab0'],gid='candidate_'+id;
  const gr=svg('linearGradient',{id:gid,x1:'0%',y1:'0%',x2:'100%',y2:'80%'},defs);
  svg('stop',{offset:'0%','stop-color':light},gr);svg('stop',{offset:'56%','stop-color':dark},gr);svg('stop',{offset:'100%','stop-color':light},gr);
  return svg('path',{d,fill:'url(#'+gid+')',stroke,'stroke-width':2.6,'stroke-linejoin':'round','data-pg-ride-part':id},host)
 }
 function load(url){return new Promise((yes,no)=>{const im=new Image;im.onload=yes;im.onerror=no;im.src=url})}
 function clearSlot(s){if(s){s.node.classList.remove('pgSeeLinked');s.node.style.removeProperty('--pg-see-x');s.node.style.removeProperty('--pg-see-y');delete s.node.dataset.pgSeeX;delete s.node.dataset.pgSeeY}}
 /* The visible slide must share the characters' own stacking context.  Their
    saved z values are tap order, not spatial depth, so use a visual-only rank.
    The front contact line comes from the original ladder feet (y=642) and
    the end of the slide (y=659) in the 1664×936 native painting. */
 // The two-page image is one approved transparent asset; retain art as drawn.
 // Ground contact follows the physical feet, support columns and chute toe,
 // rather than a single horizontal plane across the entire slide.
 const slideFootprint=[[5.7,81.5],[10,81.7],[16,82.7],[21,80.1],[25.5,78.1],[30,79.0],[35,81.5],[40,82.7],[47.8,81.3]];
 function slideFootLine(fullX){
  if(typeof PlaygroundPages!=='undefined'&&PlaygroundPages.active()){
   if(fullX<slideFootprint[0][0]||fullX>slideFootprint.at(-1)[0])return -Infinity;
   for(let i=1;i<slideFootprint.length;i++){const a=slideFootprint[i-1],b=slideFootprint[i];if(fullX<=b[0])return a[1]+(b[1]-a[1])*(fullX-a[0])/(b[0]-a[0])-1.2}
   return 81.3;
  }
  const t=Math.max(0,Math.min(1,(fullX-56.1)/(73.8-56.1)));return (642+(659-642)*t)/H*100;
 }
 // 28x18 alpha occupancy, extracted from the original approved warm/winter
 // raster sprites (alpha >=175 area average). No network, canvas readback,
 // or extra image request. If a rear doll's face would be entirely obscured,
 // pull that doll to the foreground so it remains accessible.
 const slideOpaque={
  warm:['0000000000000000000000000000','0000000111111111000000000000','0000001111111111000000000000','0000011111111111000000000000','0000111111111111000000000000','0000111111111111110000000000','0001111111111111110000000000','0011111111111111111000000000','0011111111111111111000000000','0111111111111111111100000000','0111111111111111111100000000','0111111111111111111110000000','0111111111111100111111000000','0111111111111100111111100000','0111111110100100011111111110','0111111000100100001111111111','1100001000100000000111111111','0000001000000000000001100000'],
  winter:['0000000000000001000000000000','0000000111111111000000000000','0000001111111111000000000000','0000011111111111000000000000','0000111111111111000000000000','0000111111111111100000000000','0001111111111111110000000000','0011111111111111111000000000','0011111111111111111000000000','0111111111111111111100000000','0111111111111111111100000000','0111111111111111111110000000','0111111111111100111111000000','0111111111111100111111100000','0111111110100100011111111110','0111111000100000001111111111','1100001000100000000111111111','0000001000000000000001000000']
 };
 function hiddenFace(n,fullX,y){
  if(typeof PlaygroundPages==='undefined'||!PlaygroundPages.active()||!stage?.clientWidth||!stage.clientHeight)return false;
  const a=slideOpaque[seasonArt]||slideOpaque.warm,halfWidth=n.offsetWidth/stage.clientWidth*100*.23,bodyH=n.offsetHeight/stage.clientHeight*100*1.08;
  if(!bodyH||!halfWidth)return false;
  let opaque=0;
  for(const dx of [-halfWidth,0,halfWidth])for(const h of [.13,.23,.33]){
   const px=((fullX+dx)/100*W-95)/700,py=((y-bodyH*(1-h))/100*H-330)/447;
   if(px>=0&&py>=0&&px<1&&py<1&&a[Math.floor(py*18)]?.[Math.floor(px*28)]==='1')opaque++;
  }
  return opaque>=6;
 }
 function syncSlideDepth(){
  if(typeof PlaygroundPages!=='undefined'&&PlaygroundPages.active()&&PlaygroundPages.page()!==1){if(depthHost){if(depthHost.classList.contains('pgSlideDepthLayer'))depthHost.classList.remove('pgSlideDepthLayer');for(const n of depthHost.querySelectorAll(':scope > .wChar')){if(n.dataset.pgSlideDepth)delete n.dataset.pgSlideDepth;if(n.style.getPropertyValue('--pg-slide-z'))n.style.removeProperty('--pg-slide-z')}}return;}
  if(!depthHost||!slideArt||!depthHost.isConnected)return;
  if(!depthHost.classList.contains('pgSlideDepthLayer'))depthHost.classList.add('pgSlideDepthLayer');
  if(!depthHost.contains(slideArt))depthHost.prepend(slideArt);
  const dolls=[...depthHost.querySelectorAll(':scope > .wChar')].sort((a,b)=>(+a.style.zIndex||0)-(+b.style.zIndex||0));
  const wide=stage?.dataset.wideGrid==='1';
  dolls.forEach((n,i)=>{
   const x=parseFloat(n.style.left),y=parseFloat(n.style.top);if(!Number.isFinite(x)||!Number.isFinite(y))return;
   const fullX=wide?31.25+.375*x:x,held=n.classList.contains('dragging')||n.classList.contains('falling')||n.classList.contains('drag-motion'),near=y>=slideFootLine(fullX)||hiddenFace(n,fullX,y),side=n.classList.contains('pgSliding')?'riding':held?'held':near?'front':'back';
   const z=(side==='riding'?90:side==='held'?120:near?30:10)+i;
   if(n.dataset.pgSlideDepth!==side)n.dataset.pgSlideDepth=side;
   if(n.style.getPropertyValue('--pg-slide-z')!==String(z))n.style.setProperty('--pg-slide-z',String(z));
  });
 }
 function clearSlideDepth(){
  depthObs?.disconnect();depthObs=null;slideArt?.remove();slideArt=null;
  if(depthHost){depthHost.classList.remove('pgSlideDepthLayer');for(const n of depthHost.querySelectorAll(':scope > .wChar')){delete n.dataset.pgSlideDepth;n.style.removeProperty('--pg-slide-z')}}
  depthHost=null;
 }
 function endSlide(){if(!slide)return;const q=slide;slide=null;slideArt?.querySelector('[data-pg-ride-part="pgSlideRail"]')?.removeAttribute('visibility');q.sprite?.remove();q.node.classList.remove('pgSliding');q.node.style.left=q.end[0]+'%';q.node.style.top=q.end[1]+'%';syncSlideDepth();q.done?.()}
 function clear(){++epoch;cancelAnimationFrame(raf);raf=0;endSlide();slots.forEach(clearSlot);slots=[null,null];clearSlideDepth();sandOnly?.remove();sandOnly=null;art?.remove();front?.remove();obs?.disconnect();obs=null;art=front=stage=null;tm='';angle=phase=t0=0}
 function setup(){
  art=svg('svg',{class:'pgRidesArt',viewBox:'0 0 1664 936',preserveAspectRatio:'none','aria-hidden':'true','data-time':tm},stage);
  front=svg('svg',{class:'pgRidesFront',viewBox:'0 0 1664 936',preserveAspectRatio:'none','aria-hidden':'true'},stage);
  const d=svg('defs',{},art),fd=svg('defs',{},front),mask=svg('mask',{id:'pgRidesMask',maskUnits:'userSpaceOnUse',x:878,y:276,width:786,height:428},d);
  const f=svg('filter',{id:'pgRidesFeather',x:'-10%',y:'-10%',width:'120%',height:'120%'},d);svg('feGaussianBlur',{stdDeviation:4},f);
  svg('path',{d:'M 889 289 L 1243 289 L 1243 685 L 889 685 Z M 1278 558 L 1645 558 L 1645 696 L 1278 696 Z',fill:'white',filter:'url(#pgRidesFeather)'},mask);
  // Independently rendered rectangular sandbox replaces only the former baked oval + foreground.
  const sm=svg('mask',{id:'pgSandpitMask',maskUnits:'userSpaceOnUse',x:395,y:458,width:490,height:478},d);
  svg('rect',{x:399,y:462,width:482,height:474,fill:'white',filter:'url(#pgRidesFeather)'},sm);
  if(typeof PlaygroundPages!=='undefined'&&PlaygroundPages.active()){sandOnly=svg('svg',{class:'pgSandOnly',viewBox:'0 0 1664 936',preserveAspectRatio:'none','aria-hidden':'true'},stage);svg('image',{href:'assets/playground-two-pages/sandpit_landscape.webp',x:820,y:640,width:760,height:246,'data-pg-ride-part':'sandpit',preserveAspectRatio:'none'},sandOnly)}else svg('image',{href:'assets/park-playground/sandpit.webp',x:395,y:458,width:490,height:478,'data-pg-ride-part':'sandpit'},art);
  
  const duo=typeof PlaygroundPages!=='undefined'&&PlaygroundPages.active();const shades=svg('g',{opacity:tm==='night'?.6:.32,fill:tm==='night'?'#263f86':'#7698bf'},art);
  svg('ellipse',{cx:duo?445:1063,cy:duo?777:645,rx:duo?285:164,ry:21},shades);shadow=svg('ellipse',{cx:duo?1227:1458,cy:duo?585:668,rx:duo?194:169,ry:10},shades);
  const ladder='M 936 367 L 952 367 L 955 624 Q 970 626 968 638 L 961 642 L 930 642 Q 921 635 936 626 Z M 997 366 L 1015 366 L 1016 623 Q 1030 629 1026 642 L 990 642 Q 982 637 996 627 Z M 950 423 Q 978 420 1002 423 L 1005 440 L 951 440 Z M 950 468 L 1003 468 L 1004 485 L 950 485 Z M 951 513 L 1004 513 L 1004 530 L 951 530 Z M 951 557 L 1004 557 L 1004 575 L 951 575 Z M 951 601 L 1004 601 L 1005 618 L 951 618 Z';
  const platform='M 929 320 Q 924 297 952 294 L 1027 294 Q 1050 294 1050 318 L 1045 366 Q 1045 378 1029 379 L 946 379 Q 931 376 931 363 Z';
  const chute='M 1000 362 Q 1003 342 1020 348 L 1045 367 Q 1042 350 1057 345 Q 1075 343 1084 372 Q 1109 428 1126 477 Q 1155 562 1189 584 Q 1217 599 1226 628 L 1228 649 Q 1200 663 1139 659 L 1119 633 Q 1068 581 1041 489 L 1011 402 Z';
  const rail='M 1000 362 Q 1003 342 1020 348 Q 1037 359 1055 407 Q 1080 475 1094 522 Q 1111 582 1150 620 Q 1161 637 1153 659 L 1139 659 L 1119 633 Q 1068 581 1041 489 L 1011 402 Z';
  depthHost=stage.querySelector('#wChars');
  if(depthHost){
   depthHost.classList.add('pgSlideDepthLayer');
   slideArt=svg('svg',{class:'pgSlideDepthArt','data-time':tm,viewBox:'0 0 1664 936',preserveAspectRatio:'none','aria-hidden':'true'},depthHost);
   const sd=svg('defs',{},slideArt);
   image(slideArt,sd,'pgSlideLadder',ladder);image(slideArt,sd,'pgSlidePlatform',platform);image(slideArt,sd,'pgSlideChute',chute);
   image(slideArt,sd,'pgSlideRail',rail);
   syncSlideDepth();
   // Live drag coordinates and rebuilt character nodes must update depth even
   // when no ride animation is running. The observer never changes save data.
   depthObs=new MutationObserver(rs=>{if(rs.some(r=>r.target===depthHost||r.target===stage||r.target.matches?.('.wChar')))syncSlideDepth()});
   depthObs.observe(depthHost,{childList:true,subtree:true,attributes:true,attributeFilter:['style','class']});
   depthObs.observe(stage,{attributes:true,attributeFilter:['data-wide-grid','data-pg-page']});
  }else{image(art,d,'pgSlideLadder',ladder);image(art,d,'pgSlidePlatform',platform);image(art,d,'pgSlideChute',chute)}
  // Beam centre overlapped by the pivot in the original painting: continue the original beam's own texture under the restored axle.
  beam=svg('g',{'data-pg-ride-part':'seesaw-moving'},art);
  const plank='M 1290 608 L 1631 608 L 1631 633 Q 1625 637 1615 637 L 1303 637 Q 1290 633 1290 619 Z';
  
  image(beam,d,'pgSeeBeam','M 1290 609 L 1434 609 L 1434 635 L 1304 635 Q 1290 633 1290 620 Z M 1482 609 L 1630 609 L 1630 627 Q 1627 637 1614 636 L 1482 636 Z');
  const l='M 1291 608 Q 1294 599 1315 602 L 1342 606 L 1344 591 Q 1349 578 1359 582 Q 1370 586 1365 609 Q 1380 620 1357 629 Q 1329 638 1304 631 Q 1287 627 1291 608 Z';
  const r='M 1554 602 Q 1558 596 1560 598 L 1560 586 Q 1564 574 1576 578 Q 1585 582 1582 602 L 1609 598 Q 1629 597 1631 611 Q 1635 630 1610 633 L 1572 630 Q 1549 624 1554 602 Z';
  image(beam,d,'pgSeeLeft',l);image(beam,d,'pgSeeRight',r);
  const pivot='M 1410 669 L 1416 656 L 1427 652 L 1442 624 Q 1455 607 1467 624 L 1488 654 Q 1504 655 1505 670 L 1503 680 L 1411 680 Z';
  image(art,d,'pgSeePivot',pivot);
  frontBeam=svg('g',{'data-pg-ride-part':'seesaw-front'},front);
  image(frontBeam,fd,'pgSeeLipL','M 1290 620 Q 1329 634 1366 620 L 1362 629 Q 1329 639 1300 631 Z');
  image(frontBeam,fd,'pgSeeLipR','M 1554 619 Q 1590 634 1631 618 L 1629 630 Q 1592 638 1566 630 Z');
  if(duo){const v=PlaygroundPages.SEE;const g=svg('g',{transform:'translate('+v.tx+' '+v.ty+') scale('+v.sx+' '+v.sy+')'},art);g.append(beam);const pivot=art.querySelector('[data-pg-ride-part=pgSeePivot]');if(pivot)g.append(pivot);const f=svg('g',{transform:'translate('+v.tx+' '+v.ty+') scale('+v.sx+' '+v.sy+')'},front);f.append(frontBeam);}
 }
 function active(){return !!art}
 function visible(){return (typeof PlaygroundPages==='undefined'||!PlaygroundPages.active()||PlaygroundPages.page()===1)&&stage?.isConnected&&!stage.closest('#wStageView')?.hidden&&document.body.classList.contains('worldOpen')}
 function rot(x,y,a){const s=Math.sin(a),c=Math.cos(a),dx=x-1457,dy=y-632;return [1457+dx*c-dy*s,632+dx*s+dy*c]}
 function applyBeam(){
  const trans='rotate('+(angle*180/Math.PI)+' 1457 632)';beam.setAttribute('transform',trans);frontBeam.setAttribute('transform',trans);
  /* The occupied seat ends are part of the back beam, not an occluder over the rider's feet. */
  for(const [k,lip] of [...frontBeam.children].entries())lip.setAttribute('visibility',slots[k]?'hidden':'visible');
  for(const [k,s] of slots.entries())if(s&&!s.hold){const n=s.node;if(!n.isConnected){clearSlot(s);slots[k]=null;continue}
   const [x,y]=rot(k?1594:1331,k?607:613,angle),sx=stage.clientWidth/W,sy=stage.clientHeight/H;
   const v=typeof PlaygroundPages!=='undefined'&&PlaygroundPages.active()?PlaygroundPages.SEE:null;const xx=v?x*v.sx+v.tx:x,yy=v?y*v.sy+v.ty:y;const dx=(xx-s.fullX/100*W)*sx,dy=yy*sy-(s.y/100*stage.clientHeight-n.offsetHeight*.318);
   n.style.setProperty('--pg-see-x',dx+'px');n.style.setProperty('--pg-see-y',dy+'px');n.dataset.pgSeeX=String(dx/(n.parentElement?.clientWidth||stage.clientWidth)*100);n.dataset.pgSeeY=String(dy/stage.clientHeight*100);
  }
 }
 function tick(ts){raf=0;if(!visible())return;const dt=t0?Math.min(.05,(ts-t0)/1000):0;t0=ts;
  const occupied=slots.map(s=>!!(s&&s.node.isConnected&&!s.hold)),both=occupied.every(Boolean);
  if(both&&!reduced.matches)phase+=dt*2*Math.PI/2.8;else phase=0;
  // Screen y increases downward: negative rotation lowers left seat, positive lowers right.
  const target=both?(reduced.matches?0:.21*Math.sin(phase)):occupied[0]?-.16:occupied[1]?.16:0;
  if(active()&&!slots.some(s=>s?.hold)){angle+=(target-angle)*Math.min(1,dt*8);if(!both&&Math.abs(target-angle)<.001)angle=target;applyBeam()}
  if(slide)slideTick(ts);
  if(slide||slots.some(Boolean)||Math.abs(angle)>.001)raf=requestAnimationFrame(tick);
 }
 function wake(){if(!raf&&visible()){t0=0;raf=requestAnimationFrame(tick)}}
 function riders(items){if(!active())return;for(let k=0;k<2;k++){const val=items.find(x=>x.ride===(k?'seesawR':'seesawL'));if(slots[k]?.node!==val?.node){clearSlot(slots[k]);slots[k]=val||null;if(val){val.node.classList.add('pgSeeLinked');val.node.classList.remove('rideSeeL','rideSeeR')}}else if(val)slots[k]={...slots[k],...val};}applyBeam();wake()}
 function hold(n){const s=slots.find(s=>s?.node===n);if(!s)return null;s.hold=true;return [Number(n.dataset.pgSeeX)||0,Number(n.dataset.pgSeeY)||0]}
 function unhold(n){const s=slots.find(s=>s?.node===n);if(s){s.hold=false;wake()}}
 function slideMatch(fullX,y,portrait=false){if(!portrait&&typeof PlaygroundPages!=='undefined'&&PlaygroundPages.active()){if(PlaygroundPages.page()!==1)return false;const r=PlaygroundPages.geometry().slide.rect;return fullX>=r[0]&&fullX<=r[2]&&y>=r[1]&&y<=r[3]}return portrait?fullX>=55&&fullX<=75&&y>=34&&y<=47:fullX>=55.5&&fullX<=65.2&&y>=30&&y<=44.5}
 function startSlide(n,look,from,end,convert,done,portrait=false){
  if(slide||(!portrait&&!active()))return false;const d=n.querySelector('.wDress');if(!d||!look)return false;
  if(portrait){stage=n.closest('#wStage');if(!stage)return false;}
  const c=document.createElement('canvas');c.width=360;c.height=540;c.className='pgSlideSprite';d.append(c);const ctx=c.getContext('2d');
  const seat=new Image();seat.src=SharedAvatar.render(look,'happy','sit',false,'down');
  // The complete channel (including its side rails) is already painted under the rider.
  // Disable only the redundant top rail pass while the character traverses the channel,
  // so it cannot slice the rider's legs/hair. Restore it when the transit ends.
  slideArt?.querySelector('[data-pg-ride-part="pgSlideRail"]')?.setAttribute('visibility','hidden');
  n.classList.add('pgSliding');n.style.left=from[0]+'%';n.style.top=from[1]+'%';syncSlideDepth();
  slide={node:n,sprite:c,ctx,seat,look,from,end,convert,done,portrait,start:performance.now(),last:-1};
  if(reduced.matches){endSlide();return true}wake();return true
 }
 function slideTick(ts){
  const q=slide;if(!q?.node.isConnected){endSlide();return}
  const t=(ts-q.start)/1000,n=q.node,h=stage.clientHeight,cy=n.offsetHeight/h*100*.318;
  const path=!q.portrait&&typeof PlaygroundPages!=='undefined'&&PlaygroundPages.active()?PlaygroundPages.geometry(1).slide:null;const entry=path?path.entry:q.portrait?[69,42]:[62.8,41.2],mid=path?path.mid:q.portrait?[79,64]:[66.6,54.7],exit=path?path.bottom:q.portrait?[85,88.5]:[71.6,68.5];
  const lerp=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u);
  const point=p=>[q.convert(p[0]),p[1]+cy];
  const set=p=>{n.style.left=p[0]+'%';n.style.top=p[1]+'%'};
  if(t<.25){set(lerp(q.from,point(entry),Math.max(0,t/.25)))}
  else if(t<1.43){
    if(!q.slideSound){q.slideSound=true;if(typeof sfx!=='undefined')sfx.slideSwish?.()}
    const u=Math.min(1,(t-.25)/1.18),v=u*u*(1.35-.35*u),a=lerp(entry,mid,v),b=lerp(mid,exit,v);set(point(lerp(a,b,v)));
  }else if(t<1.72){set(lerp(point(exit),q.end,(t-1.43)/.29))}
  else{endSlide();return}
  if(q.seat.complete&&q.seat.naturalWidth){q.ctx.setTransform(1,0,0,1,0,0);q.ctx.clearRect(0,0,360,540);q.ctx.drawImage(q.seat,0,0,360,540);q.sprite.dataset.ready='1'}
 }
 async function activate(st,url){const m=/\/bg\/native\/(spring|summer|autumn|winter)\/(day|night)\/playground\.jpg(?:\?|$)/.exec(url||'');if(!m){clear();return false}const k=m[1]==='winter'?'winter':'warm',t=m[2];if(stage===st&&tm===t&&seasonArt===k&&active())return true;clear();const tok=++epoch;try{await Promise.all([load(typeof PlaygroundPages!=='undefined'&&PlaygroundPages.active()?'assets/playground-two-pages/sandpit_landscape.webp':'assets/park-playground/sandpit.webp'),...['slide','see_beam','see_pivot'].map(n=>load(n==='slide'&&typeof PlaygroundPages!=='undefined'&&PlaygroundPages.active()?'assets/playground-two-pages/slide_real_'+k+'.webp':'assets/park-playground/'+n+'_'+k+'.webp'))])}catch(_){return false}if(epoch!==tok||!st.isConnected)return false;stage=st;tm=t;seasonArt=k;setup();obs=new MutationObserver(()=>{if(visible())wake();else{endSlide();cancelAnimationFrame(raf);raf=0}});obs.observe(stage.closest('#wStageView'),{attributes:true,attributeFilter:['hidden']});return true}
 function sandPlay(node,done){if(!node||node._pgSand)return;node._pgSand=true;const finish=()=>{node._pgSand=false;done?.()};if(reduced.matches||!node.animate){finish();return}const a=node.animate([{transform:'translate(-50%,-100%) rotate(0deg)'},{transform:'translate(-50%,-100%) rotate(-16deg)'},{transform:'translate(-50%,-100%) rotate(78deg)'},{transform:'translate(-50%,-100%) rotate(0deg)'}],{duration:900,easing:'ease-in-out'});a.onfinish=finish;a.oncancel=()=>{node._pgSand=false}}
 return {activate,clear,active,riders,hold,unhold,slideMatch,startSlide,sandPlay,sliding:()=>!!slide};
})();
