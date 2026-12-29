'use strict';
/* Independent painted furniture layers over an empty architectural shell. */
const HospitalLayered=(()=>{
 const root='assets/hospital-layered/winter/';let manifest=null,promise=null,host=null,layout=null,token=0,nurse=null,gesture=null,poll=null,job=null,armCare=null;const treated=new Set();
 function prepare(){if(promise)return promise;
  promise=fetch(root+'manifest.json?v=h1').then(r=>{if(!r.ok)throw Error('hospital manifest');return r.json()}).then(m=>manifest=m).catch(e=>{console.warn('Hospital layer unavailable; legacy kept',e);promise=null;return null});return promise
 }
 const preload=src=>new Promise((resolve,reject)=>{const i=new Image;i.onload=()=>resolve(src);i.onerror=reject;i.src=root+src});
 function stopNurse(){clearTimeout(gesture);clearInterval(poll);gesture=poll=null;armCare?.remove();armCare=null;job=null;nurse?.remove();nurse=null}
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
   const b=document.createElement('button');b.type='button';b.className='hospitalNurse';b.dataset.layout=key;b.setAttribute('aria-label','간호사에게 병원 놀이하기');
   const look={...SharedAvatar.defaults(0),name:'간호사',created:true,skin:'peach',hair:'bun',hairColor:'brown',eyes:'open',brows:'normal',mouth:'smile',blush:'on',top:'white',bottom:'skirt_uniform',socks:'cream',shoes:'pink',hat:'off',doll:'off',accessory:'off'};
   const avatar=document.createElement('img');avatar.className='hospitalNurseBody';avatar.alt='';const standing=SharedAvatar.render(look,'smile','stand',false,'down'),seated=SharedAvatar.render(look,'smile','sit',false,'down');avatar.src=seated;avatar.draggable=false;b.classList.add('idle-seated');b.tabIndex=-1;const reach=document.createElement('canvas');reach.width=512;reach.height=768;const holding=SharedAvatar.drawMotion(reach,look,'hold',0,'down',{id:'u_syringe',mode:'hold'})?reach.toDataURL('image/png'):standing;
   const cap=document.createElementNS('http://www.w3.org/2000/svg','svg');cap.setAttribute('class','hospitalNurseCap');cap.setAttribute('viewBox','0 0 100 56');cap.innerHTML='<path d="M14 50 Q12 25 22 10 Q50 1 78 10 Q88 25 86 50 Q49 41 14 50Z" fill="#fffaf7" stroke="#ad8179" stroke-width="3"/><path d="M47 16h7v9h9v7h-9v9h-7v-9h-9v-7h9Z" fill="#eb9aa9"/>';
   const apron=document.createElementNS('http://www.w3.org/2000/svg','svg');apron.setAttribute('class','hospitalNurseApron');apron.setAttribute('viewBox','0 0 60 72');apron.innerHTML='<path d="M19 5 Q30 12 41 5 L45 28 55 66 Q30 72 5 66L15 28Z" fill="#b9e2d7" stroke="#906c57" stroke-width="2.5"/><path d="M18 31h24v10H18Z" fill="#e4f4ec"/><path d="M33 48h12v12H33Z" fill="#d8eee5" stroke="#88b6a8" stroke-width="1.5"/><path d="M23 18h4v5h5v4h-5v5h-4v-5h-5v-4h5Z" fill="#f0a2af"/>';
   const prop=document.createElement('img');prop.src='assets/world/props/place/u_syringe.png';prop.className='hospitalNurseToy';prop.alt='';prop.draggable=false;
   const sparkle=document.createElement('span');sparkle.className='hospitalNurseSparkle';sparkle.textContent='♡ ✧';
   b.append(avatar,apron,cap,prop,sparkle);stage.append(b);nurse=b;
   // The chair snap is authoritative. Wait for the complete painted sitting
   // pose before approaching, and remember a UID only until it leaves the chair.
   const nodeFor=uid=>[...stage.querySelectorAll('.wChar')].find(n=>n.dataset.uid===String(uid)&&n.dataset.renderPose==='sit'&&!n.classList.contains('dragging'));
   const sitting=()=>o.patients?.()||[];
   const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
   const delay=(fn,ms)=>{clearTimeout(gesture);gesture=setTimeout(()=>{gesture=null;if(nurse===b&&stage.isConnected)fn()},reduced()?Math.min(180,ms):ms)};
   function removeCare(){armCare?.remove();armCare=null}
   function returnHome(){
    removeCare();if(!job)return;job.phase='returning';avatar.src=standing;delete b.dataset.careSide;b.dataset.carePhase='returning';b.classList.remove('treating');b.classList.add('approaching');b.style.transform='translate(0px,0px)';
    delay(()=>{b.classList.remove('approaching');b.style.removeProperty('transform');avatar.src=seated;b.classList.add('idle-seated');delete b.dataset.patientUid;b.dataset.carePhase='idle';job=null;check()},660)
   }
   function armTarget(n,side){
    const im=n.querySelector('.wCommonBody')||n.querySelector('.wCharIn')||n,r=im.getBoundingClientRect();
    return {x:r.left+r.width*(side==='left'?.25:.75),y:r.top+r.height*.647,rect:r}
   }
   function approach(patient,n){
    const sr=stage.getBoundingClientRect(),nr=b.getBoundingClientRect(),r=(n.querySelector('.wCommonBody')||n.querySelector('.wCharIn')||n).getBoundingClientRect();
    const left=Math.max(sr.left,0),right=Math.min(sr.right,innerWidth),center=r.left+r.width/2;
    let side=center<sr.left+sr.width*.50?'left':'right';
    if(side==='left'&&r.left-left<nr.width*.56)side='right';if(side==='right'&&right-r.right<nr.width*.56)side='left';
    const at=armTarget(n,side),desiredX=Math.max(left+nr.width*.47,Math.min(right-nr.width*.47,at.x+(side==='left'?-1:1)*nr.width*.34)),
     desiredBottom=Math.min(sr.bottom-6,at.rect.bottom+at.rect.height*.09),dx=desiredX-(nr.left+nr.width/2),dy=desiredBottom-nr.bottom;
    job={uid:String(patient.uid),side,phase:'approach'};avatar.src=standing;b.classList.remove('idle-seated');b.dataset.patientUid=job.uid;b.dataset.carePhase='approach';b.classList.add('approaching');b.style.transform='translate('+dx+'px,'+dy+'px)';
    delay(()=>{
      const target=nodeFor(job?.uid);if(!job||!target||!sitting().some(c=>String(c.uid)===job.uid)){returnHome();return}
      b.classList.remove('approaching');treated.add(job.uid);job.phase='care';b.dataset.carePhase='care';b.dataset.careSide=job.side;avatar.src=holding;b.classList.add('treating');
      const spot=armTarget(target,job.side),box=stage.getBoundingClientRect(),care=document.createElement('span');care.className='hospitalArmCare';care.dataset.side=job.side;care.dataset.patientUid=job.uid;care.setAttribute('aria-hidden','true');
      const toy=document.createElement('img');toy.src='assets/world/props/place/u_syringe.png';toy.alt='';toy.draggable=false;const heart=document.createElement('i');heart.textContent='♡';
      care.append(toy,heart);Object.assign(care.style,{left:((spot.x-box.left)/box.width*100)+'%',top:((spot.y-box.top)/box.height*100)+'%','--toy-size':Math.max(30,Math.min(46,nr.width*.30))+'px'});care.style.setProperty('--toy-size',Math.max(30,Math.min(46,nr.width*.30))+'px');stage.append(care);armCare=care;
      delay(returnHome,920);
    },680)
   }
   function check(){
    if(nurse!==b||!stage.isConnected)return;const patients=sitting(),ids=new Set(patients.map(c=>String(c.uid)));
    for(const id of treated)if(!ids.has(id))treated.delete(id);
    if(job){if(job.phase!=='returning'&&(!ids.has(job.uid)||!nodeFor(job.uid)))returnHome();return}
    const next=patients.find(c=>!treated.has(String(c.uid))&&nodeFor(c.uid));if(next)approach(next,nodeFor(next.uid));
   }
   b.dataset.carePhase='idle';b.setAttribute('aria-label','간호사');b.addEventListener('click',e=>{e.stopPropagation();check()});poll=setInterval(check,100);check();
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
  stage.insertBefore(host,stage.querySelector('#wWallTint'));stage.dataset.hospitalLayered=key;addNurse(stage,key,o);
  return true
 }
 const wardrobe=stage=>stage?.dataset.hospitalLayered&&manifest?.layouts[stage.dataset.hospitalLayered]?.wardrobe||null;
 return {show,clear,wardrobe,get active(){return!!host?.isConnected}};
})();
