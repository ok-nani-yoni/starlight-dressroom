'use strict';
/* Shared, scoped physical clothing exchange. No unlock or global wardrobe mutation. */
const VenueDressing=(()=>{
 const PATH='assets/venue-dressing/', FOLD='assets/room-layered/winter/folded/';
 const configs={
  spa:{value:'spa_towel',name:'온천 타월',bounds:[91,29,9,35],floor:84},
  dance:{value:'dance_practice',name:'발레 연습복',bounds:[73.5,30,12,34],floor:84},
  hospital:{value:'hospital_gown',name:'환자복',bounds:[71,41,13,27],floor:84},
  school:{value:'school_uniform',name:'교복',bounds:[83,42,13,26],floor:85}
 };
 const boy={value:'school_uniform_boy',name:'남자 교복'};
 const variants=kind=>kind==='school'?[{...configs.school,name:'여자 교복'},boy]:configs[kind]?[configs[kind]]:[];
 const ownValue=value=>typeof CapsuleGacha!=='undefined'&&typeof CapsuleGacha.ownsVenue==='function'&&CapsuleGacha.ownsVenue(value);
 const keys=['top','bottom','socks','shoes','hat','accessory','doll','dress'];
 const clothes=o=>Object.fromEntries(keys.map(k=>[k,o?.[k]||'off']));
 const sig=o=>JSON.stringify(clothes(o));
 const legacySig=o=>JSON.stringify(Object.fromEntries(keys.filter(k=>k!=='dress').map(k=>[k,o?.[k]||'off'])));
 const wardrobeSrc=value=>value==='dance_practice'?PATH+'sets/dance_practice_set.webp':PATH+value+'.webp';
 const catalog=()=>[...Object.values(configs),boy].map(c=>({id:'venue:'+c.value,kind:'venue',value:c.value,name:c.name,category:'시설 의상',src:wardrobeSrc(c.value)}));
 const owned=kind=>variants(kind).some(c=>ownValue(c.value));
 const state=sc=>{let d=sc.venueDressingV1;if(!d||d.v!==1||!d.worn||!d.restored||!d.outfits)d=sc.venueDressingV1={v:1,worn:{},outfits:{},restored:{}};return d};
 // Track the physical source slot per character, separate from the globally shared unlock.
 const savedTowels=sc=>{
  const d=state(sc);
  if(!d.towelSlots||typeof d.towelSlots!=='object'||Array.isArray(d.towelSlots))d.towelSlots={};
  const valid=new Set(SpaWhole.stocks.map(q=>q.id)),used=new Set();
  const isWorn=id=>d.worn[id]===true||d.worn[id]==='spa_towel';
  for(const [cid,slot] of Object.entries(d.towelSlots)){
   if(!isWorn(cid)||!valid.has(slot)||used.has(slot))delete d.towelSlots[cid];else used.add(slot);
  }
  // Migrate existing worn towels from v2.0.12 without changing looks or original outfit.
  const order=['purple-r1',...SpaWhole.stocks.map(q=>q.id).filter(id=>id!=='purple-r1')];
  for(const cid of Object.keys(d.worn))if(isWorn(cid)&&!d.towelSlots[cid]){
   const slot=order.find(id=>!used.has(id));if(slot){d.towelSlots[cid]=slot;used.add(slot)}
  }
  return d.towelSlots;
 };
 const towelTaken=sc=>Object.values(savedTowels(sc));
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const freshDrops=new WeakSet();
 // Keep the physical outfit visible above the lower-right pouch buttons.
 const safeSpaFloor=(kind,x,y)=>kind==='spa'&&x>=72?Math.min(y,84):y;
 const topFolds=new Set(['white','cream','blue','uniform','hoodie','star','school_blazer']);
 const bottomFolds=new Set(['shorts_white','shorts','skirt_uniform','shorts_hoodie','skirt_star','school_slacks']);
 const newTopFolds=new Set(["marine_tee","sage_knit","peach_cardigan","denim_crop","forest_rugby","mustard_linen","red_varsity","lilac_puff","navy_plaid","yellow_rain"]),newBottomFolds=new Set(["denim_rollup","olive_cargo","navy_pleat","mustard_long","pink_balloon","charcoal_wide","cherry_gingham","grey_sport","lilac_taper","cream_scallop"]),newDressFolds=new Set(["dress_gingham","dress_mint","dress_navy","dress_peach","dress_denim","dress_ballet","dress_flower","dress_coat","dress_burgundy","dress_stripe"]);
 const fit={dance:{art:[1221/16.64,285/9.36,204/16.64,306/9.36],bounds:[74.3,33.8,10.4,6.1],wear:[75.9,37.9],slots:[[78.7,37.8],[81.4,37.8],[84,37.8]],size:[2.65,5.0]},spa:{art:[1517/16.64,270/9.36,147/16.64,334/9.36],bounds:[93,32.9,6,21.5],wear:[96,37.5],slots:[[94.5,44.7],[98,44.7],[96,52.5]],size:[3.5,5.9]}};
 let artHost=null,artKey='',readyArt=Promise.resolve(true);
 const artReady=()=>readyArt;
 const wholeSpa=(kind,o)=>kind==='spa'&&SpaWhole.matches(o?.stage?.querySelector('#wBgA')?.dataset.bg||'');
 const fitFor=(kind,o)=>wholeSpa(kind,o)?SpaWhole.fit:fit[kind];
 function fitArt(kind,o){
  const q=fitFor(kind,o);if(!q){artHost?.remove();artHost=null;artKey='';readyArt=Promise.resolve(true);return}
  const bg=o.stage.querySelector('#wBgA'),src=bg?.dataset.bg||bg?.dataset.bgReady||'',whole=wholeSpa(kind,o),key=[kind,o.season,o.time,src].join('|');if(!whole&&!src.includes('district21_'+kind+'_'+o.season+'_'+o.time+'.jpg')){artHost?.remove();artHost=null;artKey='';readyArt=Promise.resolve(false);return false}if(artHost?.isConnected&&key===artKey)return true;
  artHost?.remove();artHost=document.createElement('div');artHost.className='venueFitArt';artHost.dataset.venue=kind;artHost.dataset.time=o.time;artHost.setAttribute('aria-hidden','true');
  if(whole){artKey=key;o.stage.insertBefore(artHost,o.stage.querySelector('#wWallTint'));readyArt=SpaWhole.mount(artHost,o.time,src);return true}
  readyArt=Promise.resolve(true);
  let cabinet=document.createElement('img');cabinet.className='venueFitCabinet';cabinet.src='assets/venue-storage-fit/'+kind+'_'+o.season+'_'+o.time+'.webp';cabinet.alt='';cabinet.draggable=false;const [x,y,w,h]=q.art;Object.assign(cabinet.style,{left:x+'%',top:y+'%',width:w+'%',height:h+'%'});artHost.append(cabinet);
  if(kind==='spa'){const sky=document.createElement('div');sky.className='spaMovingSky';for(let i=0;i<2;i++){let img=document.createElement('img');img.src='assets/district-mid-shared/cloud_'+(i+2)+'.webp';img.alt='';img.style.setProperty('--i',i);sky.append(img)}artHost.append(sky);
  const steam=document.createElement('div');steam.className='spaSteam';for(const [i,x] of [[0,31],[1,43],[2,57],[3,68]]){let plume=document.createElement('i');plume.style.left=x+'%';plume.style.setProperty('--i',i);steam.append(plume)}artHost.append(steam)}
  artKey=key;o.stage.insertBefore(artHost,o.stage.querySelector('#wWallTint'));return true;
 }

 const bounds=(kind,stage)=>fitFor(kind,{stage})?.bounds||kind==='school'&&SchoolClassroom.wardrobe(stage)||kind==='hospital'&&typeof HospitalLayered!=='undefined'&&HospitalLayered.wardrobe(stage)||configs[kind].bounds;
 const variant=(kind,sc,cid)=>{const w=state(sc).worn[cid];return w===true?configs[kind]?.value:w};
 const active=(kind,sc,cid)=>variants(kind).some(q=>q.value===variant(kind,sc,cid)&&ownValue(q.value));
 const appliedLook=(kind,sc,cid,raw)=>{if(!raw||!configs[kind]||!active(kind,sc,cid))return raw;const next={...raw,dress:'off'};if(kind==='school')Object.assign(next,{top:variant(kind,sc,cid)===boy.value?'school_blazer':'uniform',bottom:variant(kind,sc,cid)===boy.value?'school_slacks':'skirt_uniform'});return next};
 const look=(sc,cid,raw)=>{if(!raw)return raw;const d=state(sc),r=d.restored[cid];return r&&(r.globalSig===sig(raw)||(!raw.dress||raw.dress==='off')&&r.globalSig===legacySig(raw))?{...raw,...r.look}:raw};
 function wear(kind,sc,cid,raw,x=48,y=84,value=configs[kind]?.value,stockSlot=null){
  if(!variants(kind).some(q=>q.value===value&&ownValue(value))||!cid||!raw||!raw.created)return false;
  const d=state(sc);if(d.worn[cid])return false;
  if(kind==='spa'&&stockSlot){const m=savedTowels(sc);if(!SpaWhole.stocks.some(q=>q.id===stockSlot)||Object.values(m).includes(stockSlot))return false;m[cid]=stockSlot;}
  const dx=clamp(x+9,8,83),dy=safeSpaFloor(kind,dx,clamp(y,configs[kind].floor,91));d.worn[cid]=value;d.outfits[cid]={owner:cid,look:clothes(look(sc,cid,raw)),place:'floor',x:dx,y:dy};freshDrops.add(d.outfits[cid]);delete d.restored[cid];if(kind==='spa')savedTowels(sc);return true;
 }
 function restore(kind,sc,cid,raw){
  const d=state(sc),o=d.outfits[cid];if(!d.worn[cid]||!o||!raw)return false;
  d.restored[cid]={look:{dress:'off',...o.look},globalSig:sig(raw)};delete d.worn[cid];delete d.outfits[cid];if(kind==='spa'&&d.towelSlots)delete d.towelSlots[cid];return true;
 }
 let host=null,current=null,drag=null;
 function dropDrag(){if(!drag)return;drag.b.style.opacity='';drag.ghost.remove();if(drag.item.slot&&current)SpaWhole.setTowelsTaken(artHost,towelTaken(current.sc));drag=null;}
 function clear(){dropDrag();host?.remove();host=null;current=null;artHost?.remove();artHost=null;artKey='';readyArt=Promise.resolve(true);}
 function outfitArt(o){
  // One physical folded bundle for a complete previous outfit. Overalls are
  // one visible garment; the underlying top stays in saved look for restore.
  if(newDressFolds.has(o.look.dress)){const art=picture(FOLD+o.look.dress+'.png');art.className='vd-folded-set';return art}
  if(o.look.bottom==='overalls'){const art=picture(FOLD+'overalls.png');art.className='vd-folded-set';return art}
  // New exact-fabric folded assets remain one draggable physical bundle.
  if(newTopFolds.has(o.look.top)||newBottomFolds.has(o.look.bottom)){
   const bundle=document.createElement('span');bundle.className='vd-folded-set';Object.assign(bundle.style,{display:'inline-block',position:'relative',width:'100%',height:'100%',pointerEvents:'none'});
   const top=picture(FOLD+(newTopFolds.has(o.look.top)||topFolds.has(o.look.top)?o.look.top:'white')+'.png');
   const bottom=picture(FOLD+(newBottomFolds.has(o.look.bottom)||bottomFolds.has(o.look.bottom)?o.look.bottom:'shorts_white')+'.png');
   Object.assign(bottom.style,{position:'absolute',left:'10%',top:'35%',width:'80%',height:'62%',objectFit:'contain'});Object.assign(top.style,{position:'absolute',left:'9%',top:'1%',width:'82%',height:'62%',objectFit:'contain'});
   bundle.append(bottom,top);return bundle;
  }
  const top=topFolds.has(o.look.top)?o.look.top:'white',bottom=o.look.bottom;
  const src=bottom==='overalls'?FOLD+'overalls.png':PATH+'sets/'+top+'__'+(bottomFolds.has(bottom)?bottom:'shorts_white')+'.webp';
  const art=picture(src);art.className='vd-folded-set';return art;
 }
 function picture(src){const i=document.createElement('img');i.src=src;i.alt='';i.draggable=false;return i}
 function button(item,el,x,y,cls=''){const b=document.createElement('button');b.type='button';b.className='vd-item '+cls;b.dataset.vdId=item.owner||'wardrobe';if(item.value)b.dataset.vdValue=item.value;b.title=item.owner?current.name(item.owner)+' 원래 옷':variants(current.kind).find(q=>q.value===item.value)?.name||configs[current.kind].name;b.setAttribute('aria-label',b.title);b.style.left=x+'%';b.style.top=y+'%';b.append(el);if(item.owner){b.dataset.bundle='true';if(cls==='vd-floor'&&freshDrops.has(item)){freshDrops.delete(item);b.classList.add('vd-fresh-drop')}const label=document.createElement('span');label.className='vd-name';label.textContent=current.name(item.owner);b.append(label)}b.addEventListener('pointerdown',e=>start(e,item,b));b.addEventListener('click',e=>{e.stopPropagation();if(e.detail===0)apply(item,current.focus())});host.append(b);return b}
 function show(kind,options){
  if(!configs[kind]||!options.stage){clear();return}
  if(drag)return;
  if(!host||current?.kind!==kind||current.stage!==options.stage){clear();host=document.createElement('div');host.className='venue-dressing';options.stage.append(host)}
  current={...options,kind};const fitReady=fitArt(kind,options);if(fit[kind]&&!fitReady){host.replaceChildren();return}const cfg=configs[kind],painted=fit[kind]||kind==='school'&&SchoolClassroom.wardrobe(options.stage)||kind==='hospital'&&typeof HospitalLayered!=='undefined'&&HospitalLayered.wardrobe(options.stage),d=state(options.sc),[left,top,width,height]=bounds(kind,options.stage);
  host.replaceChildren();if(kind==='school'&&!painted)return;if(!painted){const shelf=picture(PATH+'shelf.webp');shelf.className='vd-shelf';Object.assign(shelf.style,{left:left+'%',top:top+'%',width:width+'%',height:height+'%'});host.append(shelf);}
  const available=variants(kind).filter(q=>ownValue(q.value));if(fit[kind]){
  const whole=wholeSpa(kind,options),f=fitFor(kind,options),sz=(b)=>{b.style.width=f.size[0]+'%';b.style.height=f.size[1]+'%';b.querySelector('.vd-name')?.remove()};
  if(whole){
   const used=towelTaken(options.sc);SpaWhole.setTowelsTaken(artHost,used);
   if(available.length)for(const slot of SpaWhole.stocks)if(!used.includes(slot.id)){
    const b=button({value:available[0].value,slot:slot.id},picture(SpaWhole.sprite(slot)),...slot.center,'vd-wardrobe');
    b.dataset.spaPrintedTowel='1';b.dataset.spaSlot=slot.id;b.style.width=slot.size[0]+'%';b.style.height=slot.size[1]+'%';
   }
  }else if(available.length){const b=button({value:available[0].value},picture(wardrobeSrc(available[0].value)),...f.wear,'vd-wardrobe');sz(b)}

  for(const o of Object.values(d.outfits)){const shelf=o.place==='shelf',pos=shelf?f.slots[o.slot||0]:[o.x,safeSpaFloor(kind,o.x,o.y)];const b=button(o,outfitArt(o),...pos,shelf?'vd-stored':'vd-floor');if(shelf)sz(b)}
  return
 }if(available.length){available.forEach((q,i)=>{const b=button({value:q.value},picture(wardrobeSrc(q.value)),left+width*(available.length===1?.5:i===0?.25:.75),top+height*.20,'vd-wardrobe');if(available.length>1)b.classList.add('vd-choice');if(kind==='school'){b.style.width=Math.max(3,width*.41)+'%';b.style.height=Math.max(3,height*.45)+'%'}})}
  else if(painted&&kind!=='school'){const lock=document.createElement('button');lock.className='hospital-wardrobe-locked';lock.type='button';lock.textContent='🔒';lock.title='캡슐에서 환자복 획득 후 사용할 수 있어요.';lock.setAttribute('aria-label',lock.title);lock.style.left=(left+width*.5)+'%';lock.style.top=(top+height*.2)+'%';lock.addEventListener('click',e=>{e.stopPropagation();current?.toast(lock.title)});host.append(lock)}
  else if(kind!=='school'){const label=document.createElement('span');label.className='vd-locked';label.textContent='캡슐 획득 후';label.style.left=(left+width*.5)+'%';label.style.top=(top+height*.15)+'%';host.append(label)}
  if(kind==='school'){for(const o of Object.values(d.outfits)){const shelf=o.place==='shelf',slot=o.slot||0,b=button(o,outfitArt(o),shelf?left+width*(.18+slot*.32):o.x,shelf?top+height*.82:o.y,shelf?'vd-stored':'vd-floor');if(shelf){b.style.width=Math.max(2.7,width*.34)+'%';b.style.height=Math.max(2.7,height*.42)+'%';b.querySelector('.vd-name')?.remove()}}}
  else for(const o of Object.values(d.outfits)){const slot=o.slot||0,shelfY=top+height*(painted?(slot===2?.82:.54):(.40+.18*slot)),shelfX=left+width*(painted&&slot!==2?(slot===0?.31:.69):.5);button(o,outfitArt(o),o.place==='shelf'?shelfX:o.x,o.place==='shelf'?shelfY:o.y,o.place==='shelf'?'vd-stored':'vd-floor')}
 }
 function update(){if(current){const o=current;show(o.kind,o)}}
 function apply(item,ce){
  if(!current||!ce)return false;const o=current,cid=o.cid(ce),raw=o.raw(cid);if(!raw)return false;
  if(item.owner){if(item.owner!==cid){o.toast('원래 입고 있던 친구에게 돌려주세요.');return false}if(!o.canRestore(ce)){o.toast('먼저 물 밖으로 나와 주세요.');return false}
   if(!restore(o.kind,o.sc,cid,raw))return false;o.onRestore(ce);o.toast('원래 옷으로 갈아입었어요.');
  }else{
   if(!o.canWear(ce))return false;
   if(!wear(o.kind,o.sc,cid,raw,o.fullX(ce.x),ce.y,item.value||configs[o.kind].value,item.slot||null)){o.toast('이미 입고 있거나 아직 얻지 못한 옷이에요.');return false}o.toast((variants(o.kind).find(q=>q.value===item.value)?.name||configs[o.kind].name)+'을 입었어요!');
  }
  o.save();o.refresh(ce);update();return true;
 }
 function start(e,item,b){
  if(!current||drag||e.button!==0)return;e.preventDefault();e.stopPropagation();const r=b.getBoundingClientRect(),ghost=b.cloneNode(true);ghost.classList.add('vd-ghost');Object.assign(ghost.style,{position:'fixed',left:r.left+r.width/2+'px',top:r.top+r.height/2+'px',width:r.width+'px',height:r.height+'px'});document.body.append(ghost);b.style.opacity='0';if(item.slot)SpaWhole.setTowelsTaken(artHost,[...towelTaken(current.sc),item.slot]);drag={item,b,ghost,id:e.pointerId,x:e.clientX,y:e.clientY,moved:false};
 }
 function move(e){if(!drag||e.pointerId!==drag.id)return;e.preventDefault();drag.moved||=Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>7;drag.ghost.style.left=e.clientX+'px';drag.ghost.style.top=e.clientY+'px'}
 function end(e,cancel=false){
  if(!drag||e.pointerId!==drag.id)return;const p=drag,o=current;dropDrag();if(cancel||!o)return;
  if(!p.moved)return;
  const target=[...o.stage.querySelectorAll('.wChar')].reverse().find(n=>{const r=n.getBoundingClientRect();return e.clientX>=r.left+r.width*.12&&e.clientX<=r.right-r.width*.12&&e.clientY>=r.top+r.height*.22&&e.clientY<=r.bottom});
  if(target){apply(p.item,o.sc.chars.find(c=>c.uid===target.dataset.uid));return}
  if(!p.item.owner)return;
  const r=o.stage.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*100,y=(e.clientY-r.top)/r.height*100,cfg=configs[o.kind],d=state(o.sc),item=d.outfits[p.item.owner];if(!item)return;
  const [l,t,w,h]=bounds(o.kind,o.stage);
  if(x>=l-2&&x<=l+w+2&&y>=t&&y<=t+h){const used=new Set(Object.values(d.outfits).filter(k=>k.owner!==item.owner&&k.place==='shelf').map(k=>k.slot));const slot=[0,1,2].find(i=>!used.has(i));if(slot!==undefined){item.place='shelf';item.slot=slot}else{o.toast('선반이 다 찼어요. 바닥에 놓아주세요.');return}}
  else{item.place='floor';item.x=clamp(x,8,83);item.y=safeSpaFloor(o.kind,item.x,clamp(y,cfg.floor,91))}
  o.save();update();
 }
 window.addEventListener('pointermove',move,{passive:false});window.addEventListener('pointerup',end);window.addEventListener('pointercancel',e=>end(e,true));
 // Original shared-rig dimensions. Opaque uniforms, never expose the torso.
 function drawUniform(g,kind){
  const pal={dance:['#f4bfd2','#b96e8c','#fff1f4'],hospital:['#c4e5e2','#70a9a7','#f6ffff'],school:['#e9f0f9','#667da9','#fbfcff']}[kind];if(!pal)return;
  const [fill,accent,light]=pal;g.save();g.lineJoin='round';g.lineCap='round';g.strokeStyle='#60432d';g.lineWidth=12;
  const path=(fill,steps)=>{g.fillStyle=fill;g.beginPath();steps.forEach(([op,...args])=>g[op](...args));g.closePath();g.fill();g.stroke()};
  path(fill,[['moveTo',391,744],['quadraticCurveTo',516,781,642,744],['lineTo',668,820],['lineTo',630,914],['lineTo',681,1104],['quadraticCurveTo',516,1160,351,1104],['lineTo',402,914],['lineTo',365,820]]);
  g.strokeStyle=accent;g.lineWidth=11;g.beginPath();g.moveTo(386,776);g.quadraticCurveTo(516,845,648,776);g.stroke();g.beginPath();g.moveTo(403,914);g.quadraticCurveTo(516,946,630,914);g.stroke();
  if(kind==='school'){g.strokeStyle='#6074a2';g.lineWidth=16;g.beginPath();g.moveTo(388,777);g.lineTo(516,863);g.lineTo(644,777);g.stroke();path('#6074a2',[['moveTo',401,931],['lineTo',630,931],['lineTo',682,1105],['quadraticCurveTo',516,1155,351,1105]]);g.strokeStyle='#a5b5d1';g.lineWidth=7;for(let x=418;x<=610;x+=48){g.beginPath();g.moveTo(x,945);g.lineTo(516+(x-516)*1.45,1103);g.stroke()}}
  if(kind==='hospital'){g.strokeStyle=accent;g.lineWidth=6;g.beginPath();g.roundRect(550,857,57,65,8);g.stroke();g.fillStyle=light;for(let y=815;y<1090;y+=60)for(let x=410;x<640;x+=58){g.beginPath();g.arc(x,y,4,0,Math.PI*2);g.fill()}}
  if(kind==='dance'){g.strokeStyle=light;g.lineWidth=12;g.beginPath();g.moveTo(405,940);g.quadraticCurveTo(516,965,627,940);g.stroke();g.beginPath();g.moveTo(371,1088);g.quadraticCurveTo(516,1132,662,1088);g.stroke()}
  if(kind==='dance'){g.strokeStyle='#774b62';g.lineWidth=8;g.fillStyle='#f5d2dd';for(const x of [423,610]){g.beginPath();g.ellipse(x,1376,56,27,0,0,Math.PI*2);g.fill();g.stroke()}}
  g.restore();
 }
 return {configs,catalog,owned,state,active,variant,appliedLook,look,wear,restore,show,clear,update,drawUniform,artReady};
})();
