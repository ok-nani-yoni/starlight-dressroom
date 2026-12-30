'use strict';
/* Independent painted furniture layers over an empty architectural shell. */
const HospitalLayered=(()=>{
 const root='assets/hospital-layered/winter/';let manifest=null,promise=null,host=null,layout=null,token=0,nurse=null,gesture=null,poll=null,job=null,armCare=null,walkRAF=0;const treated=new Set();
 function prepare(){if(promise)return promise;
  promise=fetch(root+'manifest.json?v=h1').then(r=>{if(!r.ok)throw Error('hospital manifest');return r.json()}).then(m=>manifest=m).catch(e=>{console.warn('Hospital layer unavailable; legacy kept',e);promise=null;return null});return promise
 }
 const preload=src=>new Promise((resolve,reject)=>{const i=new Image;i.onload=()=>resolve(src);i.onerror=reject;i.src=root+src});
 function stopNurse(){clearTimeout(gesture);clearInterval(poll);cancelAnimationFrame(walkRAF);walkRAF=0;gesture=poll=null;armCare?.remove();armCare=null;job=null;nurse?.remove();nurse=null}
 function clear(stage){token++;stopNurse();treated.clear();host?.remove();host=null;layout=null;stage?.removeAttribute('data-hospital-layered')}
 function build(m,key,time){
  const h=document.createElement('div');h.id='wHospitalLayers';h.dataset.time=time;h.setAttribute('aria-hidden','true');
  for(const p of m.layouts[key].layers){
   const n=document.createElement(p.kind==='shadow'?'span':'img');
   n.className='hospitalLayer'+(p.kind==='shadow'?' hospitalShadow':'');
   n.dataset.hospitalId=p.id;
   if(p.kind!=='shadow'){n.src=root+(p.id==='shell'?m.layouts[key].shell[time]:m.assets[p.asset]);n.alt='';n.draggable=false;}
   Object.assign(n.style,{left:p.x+'%',top:p.y+'%',width:p.w+'%',height:p.h+'%',zIndex:String(p.z||0)});
   h.append(n);
  }
  if(key==='portrait'&&m.assets.stool){const stool=document.createElement('img');stool.className='hospitalLayer';stool.dataset.hospitalId='stool';stool.src=root+m.assets.stool;stool.alt='';stool.draggable=false;Object.assign(stool.style,{left:'40.5%',top:'75%',width:'13%',height:'14%',zIndex:'8'});h.append(stool)}
  return h
 }
 function addNurse(stage,key,o){
   stopNurse();
   const b=document.createElement('button');b.type='button';b.className='hospitalNurse';b.dataset.layout=key;b.setAttribute('aria-label','간호사');
   const look={...SharedAvatar.defaults(0),name:'간호사',created:true,skin:'peach',hair:'bun',hairColor:'brown',eyes:'open',brows:'normal',mouth:'smile',blush:'on',top:'white',bottom:'skirt_uniform',socks:'cream',shoes:'pink',hat:'off',doll:'off',accessory:'off'};
   const avatar=document.createElement('img');avatar.className='hospitalNurseBody';avatar.alt='';avatar.draggable=false;
   const standing=SharedAvatar.render(look,'smile','stand',false,'down'),seated=SharedAvatar.render(look,'smile','sit',false,'down');
   avatar.src=seated;b.classList.add('idle-seated');b.tabIndex=-1;
   const reach=document.createElement('canvas');reach.width=512;reach.height=768;
   const holding=SharedAvatar.drawMotion(reach,look,'hold',0,'down',{id:'u_syringe',mode:'hold'})?reach.toDataURL('image/png'):standing;
   // Use the game's actual alternating painted leg/arm poses, not a sliding image.
   // The canvas is only redrawn when the distance-driven walking frame changes.
   const walking=document.createElement('canvas');walking.className='hospitalNurseWalk';walking.width=256;walking.height=384;walking.hidden=true;walking.setAttribute('aria-hidden','true');
   const cap=document.createElementNS('http://www.w3.org/2000/svg','svg');cap.setAttribute('class','hospitalNurseCap');cap.setAttribute('viewBox','0 0 100 56');cap.innerHTML='<path d="M14 50 Q12 25 22 10 Q50 1 78 10 Q88 25 86 50 Q49 41 14 50Z" fill="#fffaf7" stroke="#ad8179" stroke-width="3"/><path d="M47 16h7v9h9v7h-9v9h-7v-9h-9v-7h9Z" fill="#eb9aa9"/>';
   const apron=document.createElementNS('http://www.w3.org/2000/svg','svg');apron.setAttribute('class','hospitalNurseApron');apron.setAttribute('viewBox','0 0 60 72');apron.innerHTML='<path d="M19 5 Q30 12 41 5 L45 28 55 66 Q30 72 5 66L15 28Z" fill="#b9e2d7" stroke="#906c57" stroke-width="2.5"/><path d="M18 31h24v10H18Z" fill="#e4f4ec"/><path d="M33 48h12v12H33Z" fill="#d8eee5" stroke="#88b6a8" stroke-width="1.5"/><path d="M23 18h4v5h5v4h-5v5h-4v-5h-5v-4h5Z" fill="#f0a2af"/>';
   const talk=document.createElement('span');talk.className='hospitalNurseTalk';talk.hidden=true;talk.setAttribute('role','status');talk.setAttribute('aria-live','polite');
   b.append(avatar,walking,apron,cap,talk);stage.append(b);nurse=b;
   const nodeFor=uid=>[...stage.querySelectorAll('.wChar')].find(n=>n.dataset.uid===String(uid)&&n.dataset.renderPose==='sit'&&!n.classList.contains('dragging'));
   const sitting=()=>o.patients?.()||[];
   const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
   const delay=(fn,ms)=>{clearTimeout(gesture);gesture=setTimeout(()=>{gesture=null;if(nurse===b&&stage.isConnected)fn()},reduced()?Math.min(260,ms):ms)};
   const valid=()=>!!job&&sitting().some(c=>String(c.uid)===job.uid)&&nodeFor(job.uid);
   let position={x:0,y:0},walked=0,poseKey='';
   const box=()=>stage.getBoundingClientRect(),home={x:0,y:0};
   function putPosition(p){
    position={...p};const r=box();
    b.style.transform='translate3d('+p.x*r.width+'px,'+p.y*r.height+'px,0)';
   }
   function phase(name){if(job)job.phase=name;b.dataset.carePhase=name}
   function speak(line){talk.textContent=line||'';talk.hidden=!line;if(line){const r=box(),nr=b.getBoundingClientRect();talk.classList.toggle('talk-left',nr.left+nr.width/2>r.left+r.width*.70)}}
   function removeCare(){armCare?.remove();armCare=null}
   function stopWalk(){cancelAnimationFrame(walkRAF);walkRAF=0;walking.hidden=true;avatar.hidden=false;b.classList.remove('walking');delete b.dataset.walkFrame;poseKey=''}
   function drawStep(distance,dir,r){
    const bodyW=Math.min(b.clientWidth,b.clientHeight*1033/1522),stride=Math.max(5,bodyW*(SharedAvatar.lateralStride||160)/1033);
    // One 36-sample step covers exactly one native stride, so planted feet
    // follow the same world displacement as the nurse.
    const k=Math.floor(distance/stride*36/3)*3,frame=((k%72)+72)%72,id=dir+'|'+frame;
    if(id===poseKey)return;
    const ok=SharedAvatar.drawMotion(walking,look,'walk',frame,dir);
    if(ok){poseKey=id;walking.hidden=false;avatar.hidden=true;b.dataset.walkFrame=id;}
   }
   function walkTo(points,done){
    stopWalk();avatar.src=standing;b.classList.remove('idle-seated','treating','rising','settling');b.classList.add('walking');
    const queue=points.map(q=>({...q}));let last=performance.now();
    function tick(now){
     if(nurse!==b||!stage.isConnected)return;
     const r=box();if(!r.width||!r.height){walkRAF=requestAnimationFrame(tick);return}
     const dt=Math.min(.06,Math.max(0,(now-last)/1000));last=now;
     const goal=queue[0],dx=goal.x-position.x,dy=goal.y-position.y,len=Math.hypot(dx*r.width,dy*r.height);
     // A slow, grounded walking speed (one stride in about .39 s).
     const bodyW=Math.min(b.clientWidth,b.clientHeight*1033/1522),speed=Math.max(15,bodyW*.40),step=speed*dt;
     if(len<=Math.max(step,.15)){
      walked+=len;putPosition(goal);queue.shift();
      if(!queue.length){stopWalk();done();return}
     }else{
      const f=step/len;putPosition({x:position.x+dx*f,y:position.y+dy*f});walked+=step;
      drawStep(walked,Math.abs(dx*r.width)>=Math.abs(dy*r.height)*.40?(dx<0?'left':'right'):'down',r)
     }
     walkRAF=requestAnimationFrame(tick);
    }
    // Accessibility setting explicitly reduces motion without affecting care logic.
    if(reduced()){putPosition(queue[queue.length-1]||home);stopWalk();delay(done,160);return}
    if(!queue.length){done();return}
    drawStep(walked,queue[0].x<position.x?'left':'right',box());
    walkRAF=requestAnimationFrame(tick);
   }
   function finishIdle(){
    stopWalk();putPosition(home);b.style.removeProperty('transform');avatar.src=seated;b.classList.remove('settling','rising','treating');b.classList.add('idle-seated');
    delete b.dataset.patientUid;delete b.dataset.careSide;phase('idle');job=null;check();
   }
   function returnHome(){
    if(!job||job.phase==='returning'||job.phase==='settling')return;
    clearTimeout(gesture);gesture=null;stopWalk();removeCare();speak('');phase('returning');avatar.src=standing;delete b.dataset.careSide;b.classList.remove('treating','rising');
    // Reuse the aisle when crossing the waiting chairs, including interruption
    // halfway along a path: start from the last rendered position, never reset.
    const route=[];
    if(key==='landscape'&&position.x>.18){const aisle=Math.max(position.y,.09);route.push({x:position.x,y:aisle},{x:0,y:aisle})}
    route.push(home);
    walkTo(route,()=>{phase('settling');b.classList.add('settling');delay(finishIdle,240)});
   }
   function armTarget(n,side){
    const im=n.querySelector('.wCommonBody')||n.querySelector('.wCharIn')||n,r=im.getBoundingClientRect();
    return {x:r.left+r.width*(side==='left'?.25:.75),y:r.top+r.height*.647,rect:r}
   }
   function inject(){
    const target=valid();if(!target){returnHome();return}
    phase('care');b.dataset.careSide=job.side;avatar.src=holding;b.classList.add('treating');
    const spot=armTarget(target,job.side),sr=box(),nr=b.getBoundingClientRect(),care=document.createElement('span');care.className='hospitalArmCare';care.dataset.side=job.side;care.dataset.patientUid=job.uid;care.setAttribute('aria-hidden','true');
    const toy=document.createElement('img');toy.src='assets/world/props/place/u_syringe.png';toy.alt='';toy.draggable=false;const heart=document.createElement('i');heart.textContent='♡';
    care.append(toy,heart);Object.assign(care.style,{left:((spot.x-sr.left)/sr.width*100)+'%',top:((spot.y-sr.top)/sr.height*100)+'%'});care.style.setProperty('--toy-size',Math.max(30,Math.min(46,nr.width*.30))+'px');stage.append(care);armCare=care;
    delay(()=>{
      if(!valid()){returnHome();return}
      treated.add(job.uid);removeCare();b.classList.remove('treating');delete b.dataset.careSide;avatar.src=standing;phase('praise');speak('참 잘했어요!');
      delay(returnHome,950)
    },1250);
   }
   function approach(patient,n){
    const sr=box(),nr=b.getBoundingClientRect(),r=(n.querySelector('.wCommonBody')||n.querySelector('.wCharIn')||n).getBoundingClientRect();
    if(!sr.width||!sr.height)return;
    const left=Math.max(sr.left,0),right=Math.min(sr.right,innerWidth),center=r.left+r.width/2;
    let side=center<sr.left+sr.width*.50?'left':'right';
    if(side==='left'&&r.left-left<nr.width*.56)side='right';if(side==='right'&&right-r.right<nr.width*.56)side='left';
    const at=armTarget(n,side),desiredX=Math.max(left+nr.width*.47,Math.min(right-nr.width*.47,at.x+(side==='left'?-1:1)*nr.width*.34)),desiredBottom=Math.min(sr.bottom-6,at.rect.bottom+at.rect.height*.09);
    const goal={x:position.x+(desiredX-(nr.left+nr.width/2))/sr.width,y:position.y+(desiredBottom-nr.bottom)/sr.height};
    job={uid:String(patient.uid),side,phase:'rising'};b.dataset.patientUid=job.uid;phase('rising');avatar.src=standing;b.classList.remove('idle-seated');b.classList.add('rising');speak('');
    delay(()=>{
     if(!valid()){returnHome();return}
     phase('approach');const route=[];
     // The right-hand chair is reached via the open floor in front of the
     // chair row rather than walking through the other seated child.
     if(key==='landscape'&&goal.x>.18){const aisle=Math.max(goal.y,.09);route.push({x:position.x,y:aisle},{x:goal.x,y:aisle})}
     route.push(goal);
     walkTo(route,()=>{
      if(!valid()){returnHome();return}
      phase('warning');speak('잠깐 따끔할 수 있어요~');delay(inject,1000)
     });
    },240);
   }
   function check(){
    if(nurse!==b||!stage.isConnected)return;
    const patients=sitting(),ids=new Set(patients.filter(c=>nodeFor(c.uid)).map(c=>String(c.uid)));
    for(const id of treated)if(!ids.has(id))treated.delete(id);
    if(job){if(job.phase!=='returning'&&job.phase!=='settling'&&!valid())returnHome();return}
    const next=patients.find(c=>!treated.has(String(c.uid))&&nodeFor(c.uid));if(next)approach(next,nodeFor(next.uid));
   }
   b.dataset.carePhase='idle';b.addEventListener('click',e=>{e.stopPropagation();check()});poll=setInterval(check,80);check();
 }
 async function show(stage,o){
  if(!stage||o.season!=='winter'){clear(stage);return false}
  const key=o.wide?'landscape':'portrait',time=o.time==='night'?'night':'day',t=++token;
  const m=manifest||await prepare();if(!m||token!==t||!stage.isConnected)return false;
  try{
   await Promise.all([m.layouts[key].shell[time],...new Set(m.layouts[key].layers.filter(p=>p.asset).map(p=>m.assets[p.asset]))].map(preload));
  }catch(e){if(token===t){clear(stage);console.warn('Hospital painted layer failed; legacy kept',e)}return false}
  if(t!==token||!stage.isConnected)return false;
  const newHost=build(m,key,time);host?.remove();host=newHost;layout=key;
  stage.insertBefore(host,stage.querySelector('#wWallTint'));stage.dataset.hospitalLayered=key;if(!nurse?.isConnected||!stage.contains(nurse)||nurse.dataset.layout!==key)addNurse(stage,key,o);
  return true
 }
 const wardrobe=stage=>stage?.dataset.hospitalLayered&&manifest?.layouts[stage.dataset.hospitalLayered]?.wardrobe||null;
 return {show,clear,wardrobe,get active(){return!!host?.isConnected}};
})();
