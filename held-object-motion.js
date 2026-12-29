'use strict';
/* Common bridge. Existing pose recipe, sprites, and local saves are unchanged. */
window.HeldObjectMotion=(()=>{
 const isToy=p=>p?.kind==='toy'&&['hold','hug'].includes(p.pose);
 function look(base,p){if(!base||!isToy(p))return base;return {...base,_physicalHeld:true,doll:p.pose==='hug'?p.id:'off',other:p.pose==='hold'?p.id:'off'}}
 function resolve(base,p){if(!isToy(p)||!base||!SharedAvatar.isReady())return null;const v=SharedAvatar.objectPropFor(look(base,p),{id:p.id,mode:p.pose});return v?.image?v:null}
 function bounds(base,p){
  const prop=resolve(base,p);if(!prop||!window.AvatarObjectPose)return null;
  const r=AvatarObjectPose.propRect(AvatarObjectPose.recipe(p.pose,0,prop),prop);if(!r)return null;
  const h=1522/1033*512,ym=(768-h)/2;
  return {left:r.x/1033*100,top:(ym+r.y*h/1522)/768*100,width:r.w/1033*100,height:r.h*h/1522/768*100};
 }
 function setHit(el,base,p){const b=bounds(base,p);if(!b)return false;Object.assign(el.style,{left:b.left+'%',top:b.top+'%',width:b.width+'%',height:b.height+'%',bottom:'auto',right:'auto',transform:'none'});return true}
 function animate(target,base,p,{className='wTakeMotion',hideClass='takingObject',valid=()=>true,onComplete=()=>{}}={}){
  const prop=resolve(base,p);if(!prop||!target?.isConnected)return false;
  const prev=target._heldTake;if(prev)prev.cancel();
  const c=document.createElement('canvas');c.width=384;c.height=576;c.className=className;
  const lookNow=look(base,p);if(!SharedAvatar.drawMotion(c,lookNow,'take',0,'down',prop))return false;
  target.append(c);target.classList.add(hideClass);
  let raf=0,done=false,last=0,start=performance.now();
  const finalize=()=>{if(done)return;done=true;cancelAnimationFrame(raf);c.remove();if(target._heldTake===runner){target._heldTake=null;target.classList.remove(hideClass)}onComplete()};
  const runner={cancel:finalize};target._heldTake=runner;
  function step(now){if(!target.isConnected||!c.isConnected||!valid()){finalize();return}const frame=Math.min(11,Math.floor((now-start)/55));if(frame!==last){last=frame;if(!SharedAvatar.drawMotion(c,lookNow,'take',frame,'down',prop)){finalize();return}}if(now-start<715)raf=requestAnimationFrame(step);else finalize()}
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){SharedAvatar.drawMotion(c,lookNow,'take',11,'down',prop);finalize()}else raf=requestAnimationFrame(step);
  return true
 }
 return {isToy,look,resolve,bounds,setHit,animate};
})();
