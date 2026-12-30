'use strict';
const PlayStreet=(()=>{
 const manifest={"version":2,"district":4,"assets":{"sky":"assets/district-layered/winter-center/layers/sky.jpg","hills":"assets/district-layered/winter-center/layers/mountains.webp","cloud1":"assets/district-layered/winter-center/layers/cloud_1.webp","cloud2":"assets/district-layered/winter-center/layers/cloud_2.webp","cloud3":"assets/district-layered/winter-center/layers/cloud_3.webp","fir":"assets/plaza-layered/winter-day/layers/fir.webp","tree":"assets/plaza-layered/winter-day/layers/tree.webp","flower":"assets/district-layered/winter-petal/layers/flowerBush.webp","lamp":"assets/district-layered/winter-center/layers/lamp.webp","capsule":"assets/capsule/shop.webp","arcade":"assets/arcade-layered/storefront.webp","zoo":"assets/zoo/zoo-gate.webp","amusement":"assets/amusement/gate.webp","landscape":"assets/playstreet-style/terrain-landscape.webp","portrait":"assets/playstreet-style/terrain-portrait.webp","spur":"assets/playstreet-style/access-spur.webp"},"layouts":{"landscape":[{"id":"sky","asset":"sky","x":0,"y":0,"w":100,"h":100,"z":0,"type":"art"},{"id":"cloud-1","asset":"cloud1","x":-4,"y":1,"w":19,"h":13,"z":1,"type":"cloud","delay":-7,"duration":112},{"id":"cloud-2","asset":"cloud2","x":32,"y":0,"w":16,"h":12,"z":1,"type":"cloud","delay":-39,"duration":132},{"id":"cloud-3","asset":"cloud3","x":68,"y":2,"w":20,"h":12,"z":1,"type":"cloud","delay":-72,"duration":150},{"id":"hills","asset":"hills","x":-2,"y":5,"w":104,"h":25,"z":2,"type":"art"},{"id":"terrain","asset":"landscape","x":0,"y":0,"w":100,"h":100,"z":3,"type":"art"},{"id":"access-spur","asset":"spur","x":35.5,"y":82.0,"w":40.5,"h":15.5,"z":4,"type":"art"},{"id":"pine-a","asset":"fir","x":2,"y":16,"w":7,"h":18,"z":5,"type":"art"},{"id":"pine-b","asset":"fir","x":8,"y":17,"w":5,"h":13,"z":5,"type":"art"},{"id":"tree-a","asset":"tree","x":36,"y":10,"w":9,"h":26,"z":5,"type":"art"},{"id":"pine-c","asset":"fir","x":46,"y":19,"w":7,"h":15,"z":5,"type":"art"},{"id":"pine-d","asset":"fir","x":55,"y":16,"w":7,"h":19,"z":5,"type":"art"},{"id":"pine-e","asset":"fir","x":91,"y":13,"w":8,"h":22,"z":5,"type":"art"},{"id":"pine-f","asset":"fir","x":96,"y":20,"w":6,"h":16,"z":5,"type":"art"},{"id":"flower-a","asset":"flower","x":6,"y":33,"w":11,"h":8,"z":6,"type":"art"},{"id":"flower-b","asset":"flower","x":39,"y":29,"w":11,"h":7,"z":6,"type":"art"},{"id":"tree-b","asset":"tree","x":87,"y":22,"w":9,"h":25,"z":7,"type":"art"},{"id":"pine-g","asset":"fir","x":0,"y":34,"w":8,"h":22,"z":7,"type":"art"},{"id":"pine-h","asset":"fir","x":42,"y":35,"w":7,"h":19,"z":7,"type":"art"},{"id":"pine-i","asset":"fir","x":50,"y":40,"w":6,"h":14,"z":7,"type":"art"},{"id":"flower-c","asset":"flower","x":55,"y":34,"w":9,"h":7,"z":7,"type":"art"},{"id":"tree-c","asset":"tree","x":92,"y":47,"w":11,"h":29,"z":8,"type":"art"},{"id":"flower-d","asset":"flower","x":88,"y":38,"w":10,"h":8,"z":8,"type":"art"},{"id":"flower-e","asset":"flower","x":0,"y":51,"w":11,"h":9,"z":9,"type":"art"},{"id":"flower-f","asset":"flower","x":43,"y":51,"w":12,"h":7,"z":9,"type":"art"},{"id":"flower-g","asset":"flower","x":49,"y":63,"w":8,"h":7,"z":9,"type":"art"},{"id":"lamp-a","asset":"lamp","x":42,"y":35,"w":3,"h":15,"z":10,"type":"art"},{"id":"zoo-shadow","asset":null,"x":12.280000000000001,"y":42.019999999999996,"w":22.44,"h":3.63,"z":10,"type":"shadow"},{"id":"flower-h","asset":"flower","x":93,"y":72,"w":10,"h":8,"z":11,"type":"art"},{"id":"zoo","asset":"zoo","x":7,"y":11,"w":33,"h":33,"z":11,"type":"venue","name":"동물원"},{"id":"amusement-shadow","asset":null,"x":64.92,"y":48.48,"w":25.16,"h":4.62,"z":11,"type":"shadow"},{"id":"lamp-b","asset":"lamp","x":51,"y":59,"w":3,"h":17,"z":12,"type":"art"},{"id":"amusement","asset":"amusement","x":59,"y":9,"w":37,"h":42,"z":12,"type":"venue","name":"놀이공원"},{"id":"capsule-shadow","asset":null,"x":8.600000000000001,"y":80.78,"w":23.8,"h":4.07,"z":14,"type":"shadow"},{"id":"capsule","asset":"capsule","x":3,"y":46,"w":35,"h":37,"z":15,"type":"venue","name":"캡슐 뽑기 가게"},{"id":"arcade-shadow","asset":null,"x":65.76,"y":84.78,"w":24.48,"h":4.07,"z":15,"type":"shadow"},{"id":"arcade","asset":"arcade","x":60,"y":50,"w":36,"h":37,"z":16,"type":"venue","name":"오락실"},{"id":"flower-i","asset":"flower","x":7,"y":83,"w":13,"h":10,"z":17,"type":"art"},{"id":"flower-j","asset":"flower","x":25,"y":90,"w":12,"h":8,"z":18,"type":"art"},{"id":"flower-k","asset":"flower","x":82,"y":85,"w":12,"h":10,"z":18,"type":"art"},{"id":"flower-l","asset":"flower","x":95,"y":88,"w":10,"h":9,"z":19,"type":"art"},{"id":"lamp-c","asset":"lamp","x":38,"y":80,"w":3,"h":19,"z":19,"type":"art"},{"id":"front-pine-left","asset":"fir","x":-3,"y":73,"w":12,"h":27,"z":20,"type":"art"},{"id":"front-pine-right","asset":"fir","x":94,"y":74,"w":12,"h":28,"z":20,"type":"art"}],"portrait":[{"id":"sky","asset":"sky","x":0,"y":0,"w":100,"h":100,"z":0,"type":"art"},{"id":"cloud-1","asset":"cloud1","x":-8,"y":0,"w":40,"h":12,"z":1,"type":"cloud","delay":-7,"duration":110},{"id":"cloud-2","asset":"cloud2","x":29,"y":7,"w":28,"h":9,"z":1,"type":"cloud","delay":-39,"duration":130},{"id":"cloud-3","asset":"cloud3","x":69,"y":1,"w":35,"h":10,"z":1,"type":"cloud","delay":-72,"duration":150},{"id":"hills","asset":"hills","x":-6,"y":13,"w":112,"h":15,"z":2,"type":"art"},{"id":"terrain","asset":"portrait","x":0,"y":0,"w":100,"h":100,"z":3,"type":"art"},{"id":"pine-a","asset":"fir","x":-2,"y":19,"w":15,"h":13,"z":5,"type":"art"},{"id":"pine-b","asset":"fir","x":35,"y":20,"w":10,"h":12,"z":5,"type":"art"},{"id":"tree-a","asset":"tree","x":63,"y":15,"w":19,"h":18,"z":5,"type":"art"},{"id":"pine-c","asset":"fir","x":83,"y":22,"w":13,"h":15,"z":5,"type":"art"},{"id":"flower-a","asset":"flower","x":0,"y":34,"w":17,"h":5,"z":6,"type":"art"},{"id":"pine-d","asset":"fir","x":88,"y":33,"w":13,"h":14,"z":7,"type":"art"},{"id":"pine-e","asset":"fir","x":-1,"y":43,"w":16,"h":17,"z":7,"type":"art"},{"id":"flower-b","asset":"flower","x":36,"y":36,"w":16,"h":5,"z":7,"type":"art"},{"id":"pine-f","asset":"fir","x":44,"y":50,"w":11,"h":13,"z":8,"type":"art"},{"id":"flower-c","asset":"flower","x":82,"y":41,"w":18,"h":5,"z":8,"type":"art"},{"id":"tree-b","asset":"tree","x":86,"y":55,"w":16,"h":18,"z":9,"type":"art"},{"id":"pine-g","asset":"fir","x":1,"y":70,"w":17,"h":16,"z":9,"type":"art"},{"id":"flower-d","asset":"flower","x":54,"y":52,"w":15,"h":5,"z":9,"type":"art"},{"id":"flower-e","asset":"flower","x":0,"y":58,"w":16,"h":5,"z":9,"type":"art"},{"id":"flower-f","asset":"flower","x":36,"y":68,"w":13,"h":5,"z":10,"type":"art"},{"id":"lamp-a","asset":"lamp","x":48,"y":38,"w":5,"h":10,"z":10,"type":"art"},{"id":"zoo-shadow","asset":null,"x":9.36,"y":38.8,"w":31.28,"h":2.2,"z":10,"type":"shadow"},{"id":"flower-g","asset":"flower","x":78,"y":72,"w":17,"h":6,"z":11,"type":"art"},{"id":"zoo","asset":"zoo","x":2,"y":20,"w":46,"h":20,"z":11,"type":"venue","name":"동물원"},{"id":"amusement-shadow","asset":null,"x":59.52,"y":54.62,"w":31.96,"h":2.53,"z":11,"type":"shadow"},{"id":"flower-h","asset":"flower","x":1,"y":82,"w":15,"h":5,"z":12,"type":"art"},{"id":"amusement","asset":"amusement","x":52,"y":33,"w":47,"h":23,"z":12,"type":"venue","name":"놀이공원"},{"id":"capsule-shadow","asset":null,"x":7.68,"y":72.68,"w":32.64,"h":2.42,"z":14,"type":"shadow"},{"id":"pine-h","asset":"fir","x":94,"y":77,"w":11,"h":14,"z":15,"type":"art"},{"id":"capsule","asset":"capsule","x":0,"y":52,"w":48,"h":22,"z":15,"type":"venue","name":"캡슐 뽑기 가게"},{"id":"arcade-shadow","asset":null,"x":55.84,"y":89.62,"w":33.32,"h":2.53,"z":15,"type":"shadow"},{"id":"lamp-b","asset":"lamp","x":30,"y":74,"w":5,"h":10,"z":16,"type":"art"},{"id":"arcade","asset":"arcade","x":48,"y":68,"w":49,"h":23,"z":16,"type":"venue","name":"오락실"},{"id":"flower-i","asset":"flower","x":21,"y":91,"w":17,"h":6,"z":18,"type":"art"},{"id":"flower-j","asset":"flower","x":83,"y":93,"w":17,"h":6,"z":18,"type":"art"},{"id":"front-pine-left","asset":"fir","x":-5,"y":86,"w":20,"h":15,"z":20,"type":"art"},{"id":"front-pine-right","asset":"fir","x":93,"y":86,"w":15,"h":15,"z":20,"type":"art"}]}};
 // The winter mid-detail artwork uses the same original venue hit rectangles and layout.
 // Other seasons continue to use the existing legacy map until their own approved
 // season-specific transparent art pack is available.
 const shared='assets/district-mid-shared/', mid='assets/playstreet-mid/winter/';
 const seasonPacks={winter:{...manifest.assets,sky:shared+'sky.webp',hills:shared+'hills.webp',cloud1:shared+'cloud_1.webp',cloud2:shared+'cloud_2.webp',cloud3:shared+'cloud_3.webp',fir:shared+'fir.webp',tree:shared+'tree.webp',flower:shared+'flowerBush.webp',lamp:shared+'lamp.webp',capsule:mid+'capsule.webp',arcade:mid+'arcade.webp',zoo:mid+'zoo.webp',amusement:mid+'amusement_gate.webp',ferris:mid+'ferris.webp',carousel:mid+'carousel.webp',landscape:mid+'terrain-landscape.webp',portrait:mid+'terrain-portrait.webp',spur:mid+'access-spur.webp'}};
 for(const k of ['landscape','portrait','spur'])seasonPacks.winter[k]=DistrictSeasonArt.resolve('play','winter',k,seasonPacks.winter[k]);
 for(const season of ['spring','summer','autumn'])seasonPacks[season]=Object.fromEntries(Object.entries(seasonPacks.winter).map(([key,url])=>[key,DistrictSeasonArt.resolve('play',season,key,url)]));
 let host=null,kind=null,enter=null,mode='legacy',currentSeason='winter',token=0;
 const prepared=new Map();
 function prepare(season){
  const key=seasonPacks[season]?season:'legacy',pack=seasonPacks[season]||manifest.assets;
  if(!prepared.has(key)){
   const srcs=[...new Set(Object.values(pack))];
   if(seasonPacks[season])srcs.push('assets/zoo/giraffe.webp','assets/amusement/candy-cart.webp');
   const promise=Promise.all(srcs.map(src=>new Promise((ok,no)=>{const im=new Image();im.onload=ok;im.onerror=no;im.src=src}))).then(()=>true).catch(()=>{prepared.delete(key);return false});
   prepared.set(key,promise)
  }
  return prepared.get(key)
 }
 const art=()=>mode==='mid'?seasonPacks[currentSeason]:manifest.assets;
 const portrait=()=>matchMedia('(orientation: portrait)').matches;
 const foliageAssets={fir:282/400,tree:416/420,flower:470/154};
 function fitFoliage(){
  for(const slot of host?.querySelectorAll('.playStreetFoliageSlot')||[]){
   const im=slot.firstElementChild,b=slot.getBoundingClientRect(),ratio=Number(slot.dataset.ratio);
   if(!im||!b.width||!b.height||!ratio)continue;
   const h=Math.min(b.height,b.width/ratio);im.style.width=(h*ratio)+'px';im.style.height=h+'px';
  }
 }
 // The entrance openings look into a small layered continuation of the destination,
 // not the distant map behind the gate. Painted doorway assets are unchanged.
 function gateDepth(kind){
   const ns='http://www.w3.org/2000/svg', W=700,H=kind==='zoo'?467:440;
   const svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox',`0 0 ${W} ${H}`);svg.setAttribute('preserveAspectRatio','xMidYMax meet');svg.setAttribute('class','playStreetGateDepth '+(kind==='zoo'?'zooDepth':'amusementDepth'));svg.setAttribute('aria-hidden','true');svg.dataset.gateDepth=kind;
   const make=(tag,attrs,parent=svg)=>{const e=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));parent.appendChild(e);return e};
   const defs=make('defs',{}),clip=make('clipPath',{id:'starlight_gate_view_'+kind},defs);
   // Extend just under the real stone arch; opaque gate and its open doors hide the overlap.
   make('path',{d:kind==='zoo'?'M218 381 L218 281 Q223 244 267 207 Q350 153 433 207 Q478 241 481 280 L481 381 Z':'M222 359 L223 248 Q236 190 284 153 Q348 120 410 156 Q463 195 470 249 L470 359 Z'},clip);
   const g=make('g',{'clip-path':`url(#starlight_gate_view_${kind})`});
   const im=(href,x,y,w,h,fit='xMidYMid meet',id='')=>make('image',{href,x,y,width:w,height:h,preserveAspectRatio:fit,'data-depth-layer':id},g);
   const baseY=kind==='zoo'?177:145, bottom=kind==='zoo'?380:352;
   make('rect',{x:205,y:baseY,width:300,height:bottom-baseY,fill:'#a7c7e7'},g);
   im(art().hills,200,baseY-8,300,95,'xMidYMid slice','distant-hills');
   make('rect',{x:200,y:baseY+61,width:300,height:bottom-baseY-61,fill:'#e2e4f0'},g);
   im(art().landscape,228,baseY+31,285,bottom-baseY-28,'none','destination-path');
   im(art().fir,242,baseY+38,56,91,'xMidYMax meet','tree-left');
   im(art().fir,400,baseY+29,67,107,'xMidYMax meet','tree-right');
   im(art().flower,229,bottom-44,75,26,'xMidYMax meet','flowers-left');
   im(art().flower,403,bottom-49,73,25,'xMidYMax meet','flowers-right');
   if(kind==='zoo'){
     im('assets/zoo/giraffe.webp',312,baseY+47,60,99,'xMidYMax meet','giraffe');
   }else{
     im('assets/amusement/candy-cart.webp',374,baseY+71,62,62,'xMidYMax meet','candy-cart');
     im(art().lamp,275,baseY+75,17,67,'xMidYMax meet','entry-lamp');
   }
   const gradient=make('linearGradient',{id:'starlight_gate_shade_'+kind,x1:0,y1:0,x2:1,y2:1},defs);
   make('stop',{offset:'0%','stop-color':'#594c49','stop-opacity':'.15'},gradient);make('stop',{offset:'80%','stop-color':'#594c49','stop-opacity':'.02'},gradient);
   make('rect',{x:200,y:baseY,width:300,height:bottom-baseY,fill:`url(#starlight_gate_shade_${kind})`},g);
   return svg;
 }
 function makeLayer(p){
  const foliage=mode==='mid'&&p.type==='art'&&Object.hasOwn(foliageAssets,p.asset);
  const n=document.createElement(p.type==='venue'?'button':p.type==='shadow'||foliage?'div':'img');
  n.className='playStreetLayer playStreet-'+p.type;
  n.dataset.layer=p.id;n.dataset.type=p.type;
  Object.assign(n.style,{left:p.x+'%',top:p.y+'%',width:p.w+'%',height:p.h+'%',zIndex:String(p.z)});
  if(p.type==='venue'){
   n.classList.add('playStreetPlot');n.type='button';n.dataset.place=p.id;n.setAttribute('aria-label',p.name);
   const image=(key,cls='')=>{const im=document.createElement('img');im.src=art()[key];im.alt='';im.draggable=false;if(cls){im.className=cls;im.dataset.rideLayer=key}return im};
   const label=document.createElement('span');label.textContent=p.name;
   if(mode==='mid'&&p.id==='amusement'){
     const scene=document.createElement('div');scene.className='playStreetAmusementArt';scene.setAttribute('aria-hidden','true');
     scene.append(image('ferris','playStreetRide rearFerris'),image('carousel','playStreetRide rearCarousel'),gateDepth('amusement'),image('amusement','playStreetRide frontGate'));
     n.append(scene,label);
   }else if(mode==='mid'&&p.id==='zoo'){const scene=document.createElement('div');scene.className='playStreetZooArt';scene.append(gateDepth('zoo'),image(p.asset));n.append(scene,label)}else n.append(image(p.asset),label);
   n.onclick=()=>enter?.(p.id);
  }else if(p.type!=='shadow'){
   if(foliage){
    n.classList.add('playStreetFoliageSlot');n.dataset.ratio=foliageAssets[p.asset];
    const im=document.createElement('img');im.src=art()[p.asset];im.alt='';im.draggable=false;im.dataset.layer=p.id;n.append(im);
    if(typeof FoliageMotion!=='undefined')DistrictSeasonArt.animate(im,currentSeason,p.asset);
   }else{n.src=art()[p.asset];n.alt='';n.draggable=false;}
   if(p.type==='cloud'){n.style.setProperty('--cloud-duration',p.duration+'s');n.style.setProperty('--cloud-delay',p.delay+'s')}
  }
  return n;
 }
 function refresh(){
  if(!host)return;const k=portrait()?'portrait':'landscape',signature=k+'|'+mode+'|'+currentSeason;if(signature===kind)return;
  kind=signature;host.dataset.layout=k;host.dataset.art=mode;host.dataset.season=currentSeason;const layers=manifest.layouts[k].map(makeLayer);
  const stars=document.createElement('div');stars.className='playStreetStars';stars.setAttribute('aria-hidden','true');
  for(let i=0;i<24;i++){const dot=document.createElement('i');dot.style.left=(3+(i*41.73)%94)+'%';dot.style.top=(2+(i*3.63)%(k==='portrait'?15:12))+'%';dot.style.animationDelay=(-(i%7)*.6)+'s';stars.append(dot)}
  layers.splice(1,0,stars);host.replaceChildren(...layers);fitFoliage();
 }
 async function show(parent,{night=false,season='winter',enter:callback,slideDir=0}={}){
  enter=callback;const request=++token,target=seasonPacks[season]?'mid':'legacy',keep=host&&!host.hidden&&currentSeason===season&&mode===target&&host.dataset.art===target;
  if(!host){host=document.createElement('div');host.id='playStreet';host.hidden=true;parent.append(host)}
  else if(host.parentNode!==parent)parent.append(host);
  if(!keep)host.hidden=true;
  const ok=await prepare(season);
  if(!ok||request!==token||!host||!host.isConnected)return false;
  currentSeason=season;mode=target;host.classList.toggle('night',night);refresh();try{await Promise.all([...host.querySelectorAll('img[src*="/unified/"]')].map(n=>n.decode()))}catch(_){return false}if(request!==token||!host?.isConnected)return false;host.hidden=false;fitFoliage();
  if(slideDir&&!matchMedia('(prefers-reduced-motion: reduce)').matches)host.animate([{translate:slideDir*100+'% 0'},{translate:'0 0'}],{duration:280,easing:'cubic-bezier(.22,.85,.28,1)'});
  return true;
 }
 const hide=()=>{token++;if(host)host.hidden=true};
 window.addEventListener('resize',()=>{if(host&&!host.hidden){refresh();fitFoliage()}});
 return {show,hide,manifest};
})();
