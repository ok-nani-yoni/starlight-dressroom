'use strict';
/* CLASSROOM_LAYER_V1 — independent painted furnishings, fixed teacher, rear-facing school seats.
 * Only this venue's visual composition; no character creation, inventory, reward or save mutation. */
const SchoolClassroom=(()=>{
 const base='assets/school-classroom/',post='assets/post-layered/winter/layers/';
 const art=['board','bookcase','sofa','display','desk','teacher_desk','craft_table','window','picture','shelf','stool','beanbag','rug','chair_back','lamp_lavender','lamp_cream','lamp_star','clock','plant'];
 const paths=Object.fromEntries(art.map(k=>[k,base+k+'.webp']));
 for(const season of ['spring','summer','autumn'])for(const t of ['day','night'])paths['view_'+season+'_'+t]=base+'outside_'+season+'_'+t+'.webp';
 Object.assign(paths,{cabinet_cubbies:base+'cabinet-cubbies.svg',wall:post+'wall.webp',floor:post+'floor.webp',view_day:post+'outside_day.webp',view_night:post+'outside_night.webp'});
 // [id, asset, left, top, width, height, z]. Stage is full image aspect (16:9 / 2:3).
 const wide=[
  ['wall','wall',0,0,100,60,0],['floor','floor',0,55.8,100,44.2,1],
  ['rug','rug',6.2,57,20.3,12,2],['window','window',81.7,4.3,17.8,42,4],
  ['bookcase','bookcase',1.4,8.8,17.8,51,5],['sofa','sofa',19.1,39.6,12.4,17.8,5],['picture','picture',21.4,15.9,7.5,12.7,3],
  ['board','board',32.1,11.5,34.2,28.7,4],['clock','clock',66.6,9.2,5.3,10.3,4],
  ['display','display',68.6,25.5,12.8,32.2,5],
  ['plant_left','plant',0.5,43,6.2,19,6],['beanbag','beanbag',8.2,51,10.4,18.4,6],
  ['craft_table','craft_table',74.4,54.5,13.5,14.7,6],['stool_1','stool',74.0,63.3,4.7,9.2,7],['stool_2','stool',80.0,63.3,4.7,9.2,7],
  ['teacher_desk','teacher_desk',44,42.6,13,18.5,7],
  ...[34.8,44.9,55.1,65.2].flatMap((x,i)=>[['desk'+(i+1),'desk',x-4.9,60,9.8,17,7],['chair'+(i+1),'chair_back',x-3.4,71,6.8,17,8]]),
  ['lamp1','lamp_lavender',24.1,0,5.1,10.4,6],['lamp2','lamp_cream',39.5,0,5.1,10.4,6],['lamp3','lamp_star',48.2,0,3.6,10.2,6],
  ['lamp4','lamp_cream',57.0,0,5.1,10.4,6],['lamp5','lamp_lavender',73.2,0,5.1,10.4,6]
 ];
 const tall=[
  ['wall','wall',0,0,100,68,0],['floor','floor',0,64,100,36,1],['rug','rug',20,95,65,12,2],
  ['window','window',84,21,20,30,3],['bookcase','bookcase',4.5,34,14.5,26,5],['picture','picture',2.2,20.1,11.7,10,3],
  ['board','board',18,12,64,28,4],['clock','clock',84,8,11,12,4],
  ['sofa','sofa',17,49.7,21,14.5,5],['beanbag','beanbag',0,87,12,12,6],
  ['display','display',70,39,18,22.4,5],['craft_table','craft_table',82,69,18,12,5],['stool_1','stool',88,77,8,11,6],
  ['plant_left','plant',0,66,10,12,6],
  ['teacher_desk','teacher_desk',38,47.3,24,16.5,7],
  ...[20,40,60,80].flatMap((x,i)=>[['desk'+(i+1),'desk',x-9,63,18,16,7],['chair'+(i+1),'chair_back',x-6.4,77,12.8,16,8]]),
  ['lamp1','lamp_lavender',3,0,12,9,6],['lamp2','lamp_star',44.5,0,11,9.5,6],['lamp3','lamp_cream',57.8,0,12,9,6]
 ];
 let host=null,stage=null,layout=null,token=0,load=null,seatLayer=null,seatSig='',time='day',season='winter',teacherTimer=null,teacherFrames=[],teacherStep=0,lesson=null;
 const seatPositions=wideMode=>wideMode?[34.8,44.9,55.1,65.2].map(x=>({x,y:81})):[20,40,60,80].map(x=>({x,y:87}));
 function windowSrc(s,t){return paths['view_'+s+'_'+t]||paths['view_'+t]}
 function rect(n,r){Object.assign(n.style,{left:r[2]+'%',top:r[3]+'%',width:r[4]+'%',height:r[5]+'%',zIndex:String(r[6])})}
 function img(path,cls='schoolArt'){const n=document.createElement('img');n.className=cls;n.src=path;n.alt='';n.draggable=false;n.dataset.bgReady='school';return n}
 function preload(){
  if(load)return load;
  load=Promise.all(Object.values(paths).map(src=>new Promise((ok,no)=>{const i=new Image();i.onload=ok;i.onerror=no;i.src=src}))).then(()=>true).catch(()=>{load=null;return false});return load;
 }
 function teacher(h,mode){
  // Uses the actual approved modular 2-head common avatar renderer and a distinct, fixed teacher look.
  const look={...SharedAvatar.defaults(0),name:'선생님',created:true,skin:'sand',hair:'bun',hairColor:'black',eyes:'open',brows:'normal',mouth:'smile',blush:'off',top:'blue',bottom:'school_slacks',socks:'cream',shoes:'brown',hat:'off',accessory:'off',doll:'off'};
  const source=SharedAvatar.render(look,'smile','stand',false,'down');if(!source)return false;
  const t=document.createElement('div');t.className='schoolTeacher';t.dataset.schoolId='teacher';t.setAttribute('aria-label','선생님');
  rect(t,mode==='landscape'?['teacher','',44.4,20.2,11.2,33.2,6]:['teacher','',35.5,27.0,29,30.8,6]);
  t.dataset.homeLeft=t.style.left;t.dataset.homeTop=t.style.top;const body=img(source,'schoolTeacherBody');body.dataset.schoolPart='teacher-avatar';t.append(body);const glasses=document.createElementNS('http://www.w3.org/2000/svg','svg');glasses.setAttribute('class','schoolTeacherGlasses');glasses.setAttribute('viewBox','0 0 100 32');glasses.innerHTML='<g fill="none" stroke="#754b32" stroke-width="3.7" stroke-linejoin="round"><rect x="3" y="4" width="40" height="24" rx="10"/><rect x="57" y="4" width="40" height="24" rx="10"/><path d="M43 13 Q50 8 57 13"/></g>';glasses.dataset.schoolPart='teacher-glasses';t.append(glasses);
  // Teacher is scenery, never a player's save slot or wardrobe target.
  const book=img('assets/world/props/place/u_book.png','schoolTeacherBook');book.dataset.schoolPart='teacher-book';t.append(book);
  body.dataset.idle=source;body.dataset.rearIdle=CommonAvatarDirection.render(look,'up','stand');
  const c=document.createElement('canvas');c.width=256;c.height=384;
  teacherFrames=Array.from({length:15},(_,i)=>{
   const angle=65+3*i;if(!CommonAvatarDirection.draw(c,look,'up','school-write',i))return null;
   // Rear right arm manifest's painted fingertip: [789,1069], shoulder pivot [621,778].
   const a=-angle*Math.PI/180,dx=789-621,dy=1069-778;
   return {src:c.toDataURL('image/png'),angle,x:(621+dx*Math.cos(a)-dy*Math.sin(a))/1024,y:(778+dx*Math.sin(a)+dy*Math.cos(a))/1536};
  }).filter(Boolean);
  h.append(t);return true;
 }
 function build(mode,o){
  const h=document.createElement('div');h.id='schoolLayers';h.dataset.schoolTime=o.time;h.dataset.schoolSeason=o.season;
  h.setAttribute('aria-hidden','true');
  const rows=mode==='landscape'?wide:tall;
  for(const r of rows){
   if(r[0]==='window'){
    const v=img(windowSrc(o.season,o.time),'schoolArt schoolOutside');v.dataset.schoolId='outside';rect(v,[r[0],r[1],r[2]+r[4]*.24,r[3]+r[5]*.10,r[4]*.58,r[5]*.85,r[6]-1]);h.append(v);
   }
   if(r[0].startsWith('lamp')){
    const g=document.createElement('div');g.className='schoolLightGlow';g.dataset.schoolGlow=r[0];rect(g,[r[0],r[1],r[2]-r[4]*.45,r[3]+r[5]*.5,r[4]*1.9,r[5]*1.7,r[6]-1]);h.append(g);
   }
   if(['desk','teacher_desk','chair_back','bookcase','sofa','display','craft_table','stool','plant','beanbag'].includes(r[1])){
    const shadow=document.createElement('div');shadow.className='schoolShadow';shadow.dataset.schoolId=r[0]+'_shadow';rect(shadow,[r[0],r[1],r[2]+r[4]*.08,r[3]+r[5]*.91,r[4]*.87,r[5]*.10,r[6]-1]);h.append(shadow);
   }
   const n=img(paths[r[1]]);n.dataset.schoolId=r[0];n.dataset.schoolAsset=r[1];rect(n,r);h.append(n);
   if(r[0]==='display'){const cubbies=img(paths.cabinet_cubbies);cubbies.dataset.schoolId='cabinet_cubbies';cubbies.dataset.schoolAsset='cabinet_cubbies';rect(cubbies,r);h.append(cubbies)}
  }
  const trim=document.createElement('div');trim.className='schoolTrim';trim.dataset.schoolId='baseboard';h.append(trim);
  const flags=document.createElementNS('http://www.w3.org/2000/svg','svg');flags.setAttribute('class','schoolFlags');flags.setAttribute('viewBox','0 0 1000 110');flags.setAttribute('preserveAspectRatio','none');flags.dataset.schoolId='bunting';
  let f='<path d="M0 0 Q250 94 500 0 Q750 94 1000 0" fill="none" stroke="#b18a68" stroke-width="5"/>';
  for(let i=0;i<14;i++){const x=20+i*72,y=(x<500?Math.sin(x/500*Math.PI):Math.sin((x-500)/500*Math.PI))*47;f+='<path d="M'+x+' '+y+' l56 2 -28 42z" fill="'+['#e6c5ef','#f5d79b','#f4c8cf','#c1dfd1'][i%4]+'" stroke="#b18a68" stroke-width="2"/>'}flags.innerHTML=f;h.append(flags);
  if(!teacher(h,mode))return null;
  const chalk=document.createElementNS('http://www.w3.org/2000/svg','svg');chalk.dataset.schoolId='chalk';chalk.setAttribute('class','schoolChalk');chalk.setAttribute('viewBox','0 0 1000 1000');chalk.setAttribute('preserveAspectRatio','none');
  const wideMode=mode==='landscape';
  const glyphs=[ // 가 / 나 / 다; explicit Korean handwriting stroke order
   [[[0,0],[.43,0],[.43,.9]],[[.71,-.03],[.71,1]],[[.71,.45],[1,.45]]],
   [[[0,0],[0,.88],[.43,.88]],[[.71,-.03],[.71,1]],[[.71,.45],[1,.45]]],
   [[[.43,0],[0,0]],[[0,0],[0,.88],[.43,.88]],[[.71,-.03],[.71,1]],[[.71,.45],[1,.45]]]
  ];
  const xs=wideMode?[500,537,574]:[530,580,630],y=wideMode?315:340,gw=wideMode?33:38,gh=wideMode?52:44;
  let svg='<g class="schoolLessonMarks" fill="none" stroke="#f1f1c7" stroke-linecap="round" stroke-linejoin="round">';
  glyphs.forEach((strokes,i)=>strokes.forEach(st=>{const d=st.map(([x,z],j)=>(j?'L':'M')+(xs[i]+gw*x)+' '+(y+gh*z)).join(' ');svg+='<path class="schoolWriting" data-letter="'+i+'" d="'+d+'" vector-effect="non-scaling-stroke"/>'}));
  svg+='</g><g class="schoolChalkDust" fill="#f6f5db" opacity="0"><circle cx="0" cy="4" r="1.5"/><circle cx="3" cy="10" r="1"/><circle cx="-3" cy="7" r="1.2"/></g>';
  chalk.innerHTML=svg;h.append(chalk);
  const pen=document.createElement('div');pen.className='schoolChalkPen';pen.dataset.schoolId='writing-chalk';h.append(pen);
  return h;
 }
 function stopTeacher(){if(teacherTimer!==null){clearInterval(teacherTimer);teacherTimer=null}teacherStep=0;lesson=null;if(host){host.dataset.teaching='false';const t=host.querySelector('.schoolTeacher'),b=t?.querySelector('.schoolTeacherBody');if(b)b.src=b.dataset.idle;if(t){t.style.left=t.dataset.homeLeft;t.style.top=t.dataset.homeTop}host.querySelectorAll('.schoolWriting').forEach(p=>p.style.opacity='0');const pen=host.querySelector('.schoolChalkPen');if(pen)pen.style.opacity='0'}}
 function startTeacher(active){
  if(!active){stopTeacher();return}if(teacherTimer!==null||!teacherFrames.length)return;
  host.dataset.teaching='true';const t=host.querySelector('.schoolTeacher'),b=t.querySelector('.schoolTeacherBody'),paths=[...host.querySelectorAll('.schoolWriting')],marks=host.querySelector('.schoolLessonMarks'),dust=host.querySelector('.schoolChalkDust'),pen=host.querySelector('.schoolChalkPen');
  const lens=paths.map(p=>p.getTotalLength()), point=(i,f)=>paths[i].getPointAtLength(lens[i]*f);
  function reset(){paths.forEach((p,i)=>{p.style.strokeDasharray=lens[i]+' '+lens[i];p.style.strokeDashoffset=lens[i];p.style.opacity='0'});marks.style.opacity='1';lesson={i:0,f:0,phase:'write',wait:0,last:point(0,0),pen:point(0,0)}}
  reset();
  // Register chalk endpoint to the painted hand of the chosen rear pose. Pick the angle requiring
  // least vertical teacher adjustment; horizontal progress moves the teacher along the board.
  function position(q,drawing){
   const sw=host.clientWidth,sh=host.clientHeight,tw=t.offsetWidth,th=t.offsetHeight;if(!sw||!sh||!tw||!th)return;
   const iw=Math.min(tw,th*2/3),ih=iw*1.5,ox=(tw-iw)/2,oy=(th-ih)/2,px=q.x*sw/1000,py=q.y*sh/1000;
   const top0=parseFloat(t.dataset.homeTop)*sh/100;
   const opts=teacherFrames.map(f=>{const hx=ox+f.x*iw,hy=oy+f.y*ih;return {f,hx,hy,top:py-hy-1,dist:Math.abs(py-hy-1-top0)}});
   opts.sort((a,c)=>a.dist-c.dist);const k=opts[0];
   const left=px-k.hx-4,top=k.top;
   t.style.left=left/sw*100+'%';t.style.top=top/sh*100+'%';if(b.src!==k.f.src)b.src=k.f.src;
   pen.style.left=px/sw*100+'%';pen.style.top=py/sh*100+'%';pen.style.opacity='1';pen.dataset.contact=drawing?'write':'lift';
   dust.setAttribute('transform','translate('+q.x+' '+q.y+')');dust.setAttribute('opacity',drawing&&teacherStep%3!==0?'.65':'0');
  }
  const tick=()=>{
   if(!host?.isConnected){stopTeacher();return}teacherStep++;
   const st=lesson;if(st.phase==='write'){
    const p=paths[st.i];st.f=Math.min(1,st.f+Math.max(.055,3.4/lens[st.i]));p.style.opacity='1';p.style.strokeDashoffset=lens[st.i]*(1-st.f);st.pen=point(st.i,st.f);position(st.pen,true);
    if(st.f===1){st.last=st.pen;if(st.i+1===paths.length){st.phase='hold';st.wait=0;st.holdLeft=parseFloat(t.style.left);st.holdTop=parseFloat(t.style.top)}else{st.phase='lift';st.wait=0}}
   }else if(st.phase==='lift'){
    const next=point(st.i+1,0),u=Math.min(1,++st.wait/4);st.pen={x:st.last.x+(next.x-st.last.x)*u,y:st.last.y+(next.y-st.last.y)*u-Math.sin(u*Math.PI)*5};position(st.pen,false);
    if(u===1){st.i++;st.f=0;st.phase='write'}
   }else if(st.phase==='hold'){
    dust.setAttribute('opacity','0');pen.style.opacity='0';
    const u=Math.min(1,(++st.wait)/10),ease=u*u*(3-2*u),left=parseFloat(t.dataset.homeLeft)-(layout==='landscape'?4.5:7.7),top=parseFloat(t.dataset.homeTop)+3;
    t.style.left=(st.holdLeft+(left-st.holdLeft)*ease)+'%';t.style.top=(st.holdTop+(top-st.holdTop)*ease)+'%';if(b.dataset.rearIdle&&b.src!==b.dataset.rearIdle)b.src=b.dataset.rearIdle;
    if(st.wait>=35){st.phase='erase';st.wait=0}
   }else if(st.phase==='erase'){
    marks.style.opacity=String(1-(++st.wait/14));if(st.wait>=14)reset();
   }
  };tick();teacherTimer=setInterval(tick,55);
 }
 function clear(s){stopTeacher();++token;host?.remove();seatLayer?.remove();if(s)s.removeAttribute('data-school-layered');stage?.removeAttribute('data-school-layered');host=stage=seatLayer=null;layout=null;seatSig=''}
 function applyTheme(o){if(!host)return;time=o.time;season=o.season;host.dataset.schoolTime=time;host.dataset.schoolSeason=season;const v=host.querySelector('[data-school-id=outside]');if(v&&v.getAttribute('src')!==windowSrc(season,time))v.src=windowSrc(season,time)}
 async function show(s,o={}){
  if(!s)return false;
  const mode=o.wide?'landscape':'portrait',opts={time:o.time==='night'?'night':'day',season:o.season||'winter'},t=++token;
  if(host?.parentNode===s&&layout===mode){applyTheme(opts);return true}
  const [ok,rig,back]=await Promise.all([preload(),SharedAvatar.ready,CommonAvatarDirection.ready]);if(!ok||!rig||!back||t!==token||!s.isConnected)return false;
  const h=build(mode,opts);if(!h)return false;
  stopTeacher();host?.remove();seatLayer?.remove();host=h;stage=s;layout=mode;seatLayer=null;seatSig='';applyTheme(opts);
  s.insertBefore(h,s.querySelector('#wWallTint'));s.dataset.schoolLayered=mode;return true;
 }
 function seatedHTML(look){
  if(!host||!look||!CommonAvatarDirection.can('up'))return '';
  const src=CommonAvatarDirection.render(look,'up','school-sit');if(!src)return '';
  return '<div class="wDress commonAvatar schoolSitAvatar" data-common-avatar="1" data-avatar-direction="up" data-avatar-motion="disabled"><img class="wLayer wCommonBody" src="'+src+'" alt="" draggable="false"></div>';
 }
 function syncSeats(chars,wCharLayer,fullX){
  if(!host||!wCharLayer)return;
  const wanted=(chars||[]).filter(c=>c.pose==='sit').map(c=>{
   const x=fullX(c.x),seats=seatPositions(layout==='landscape');const idx=seats.map((a,i)=>({i,d:Math.hypot(a.x-x,a.y-c.y)})).sort((a,b)=>a.d-b.d)[0].i;
   const node=[...wCharLayer.querySelectorAll(':scope > .wChar')].find(n=>n.dataset.uid===String(c.uid));
   return {idx,node,c}
  }).filter(q=>q.node&&q.node.dataset.renderPose==='sit'&&q.node.querySelector('.schoolSitAvatar'));
  startTeacher(wanted.length>0);
  const sig=time+'|'+wanted.map(q=>q.idx+':'+q.c.uid+':'+(q.node.style.zIndex||q.c.z||10)).sort().join('|');
  if(sig===seatSig&&seatLayer?.parentNode===wCharLayer)return;
  seatLayer?.remove();seatLayer=document.createElement('div');seatLayer.className='schoolSeatLayer';seatLayer.setAttribute('aria-hidden','true');seatSig=sig;
  const rows=layout==='landscape'?wide:tall;
  for(const q of wanted){
   const row=rows.find(r=>r[0]==='chair'+(q.idx+1)),over=img(paths.chair_back,'schoolChairFront');over.dataset.schoolSeat=q.idx+1;over.dataset.schoolOccupant=String(q.c.uid);
   const left=layout==='landscape'?(row[2]-31.25)/.375:row[2],width=layout==='landscape'?row[4]/.375:row[4];
   rect(over,[row[0],row[1],left,row[3],width,row[5],(Number(q.node.style.zIndex)||q.c.z||10)+1]);
   if(time==='night')over.classList.add('night');seatLayer.append(over);
  }
  wCharLayer.append(seatLayer);
 }
 function wardrobe(s){if(s!==stage||!host?.isConnected)return null;const r=(layout==='landscape'?wide:tall).find(q=>q[0]==='display');return [r[2]+r[4]*.20,r[3]+r[5]*.63,r[4]*.72,r[5]*.32]}
 return {show,clear,seatedHTML,syncSeats,seatPositions,wardrobe,active:()=>!!host?.isConnected};
})();
