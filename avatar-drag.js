'use strict';
/* Drag pose + gravity. Logical ground positions are never saved in midair. */
const AvatarDrag=(()=>{
 const motions=new WeakMap(),reduced=matchMedia('(prefers-reduced-motion: reduce)');
 function dress(node){return node.querySelector('.commonAvatar')}
 function direction(node){return node.dataset.dragDirection||'down'}
 function cancelMotion(node){
  const m=motions.get(node);if(m){cancelAnimationFrame(m.raf);motions.delete(node)}
  node._avatarCommit={};node.querySelectorAll('.wDragMotion').forEach(c=>c.remove());node.classList.remove('drag-motion');
 }
 function still(node,look,dir=direction(node)){
  const d=dress(node);if(!d||d.dataset.avatarMotion==='disabled'||!look)return false;
  const im=d.querySelector('.wCommonBody'),src=SharedAvatar.render(look,'smile','stand',false,dir);
  if(!im||!src)return false;
  const actual=['left','right'].includes(dir)||(dir!=='down'&&CommonAvatarDirection.can(dir))?dir:'down';d.dataset.avatarDirection=actual;
  if(im.getAttribute('src')===src){node.querySelectorAll('.wDragMotion').forEach(c=>c.remove());node.classList.remove('drag-motion');return true}
  const tok=node._avatarCommit={};
  const c=d.querySelector('.wDragMotion');if(c&&['left','right'].includes(actual))SharedAvatar.drawMotion(c,look,'stand',0,actual);else if(c&&(actual==='up'||actual==='back'))CommonAvatarDirection.draw(c,look,actual,'stand',0);
  im.src=src;
  // Keep the last animation visible until the directional standing image is decoded.
  const complete=()=>{if(node._avatarCommit===tok&&!motions.has(node)){node.querySelectorAll('.wDragMotion').forEach(c=>c.remove());node.classList.remove('drag-motion')}};
  if(im.decode){im.decode().then(complete,complete);setTimeout(complete,600)}else complete();return true;
 }
 function finishMotion(node){
  const m=motions.get(node);if(m){cancelAnimationFrame(m.raf);motions.delete(node)}
  if(m&&still(node,m.look,m.direction))return;
  cancelMotion(node);
 }
 function drawFrame(node,m,t){
  const d=dress(node);if(!d||d.dataset.avatarMotion==='disabled')return false;
  let c=d.querySelector('.wDragMotion');if(!c){c=document.createElement('canvas');c.className='wDragMotion';c.width=360;c.height=540;d.appendChild(c);m.last=-1}
  // Plaza pickup has its own continuous 36-frame rig (front-facing so the cute reaction is visible).
  const elapsed=Math.max(0,t-m.start);
  const frame=m.mode==='lift'&&reduced.matches?9:m.mode==='walk'&&['left','right'].includes(m.direction)?m.gaitDistance/(SharedAvatar.lateralStride||120)*36:m.mode==='float'?12:Math.max(0,Math.floor(elapsed/1000*30))%36;
  const liftExpression=m.mode==='lift'?(elapsed<260?'wow':Math.floor((elapsed-260)/750)%2?'wow':'happy'):'';
  // Never edit the actual saved look, even indirectly via view refresh; use a temporary shallow copy.
  const motionLook=liftExpression?{...m.look,eyes:liftExpression==='happy'?'closed':'surprised',brows:liftExpression==='happy'?'normal':'surprised',mouth:liftExpression==='happy'?'smile':'surprised',blush:'on'}:m.look;
  const frameKey=liftExpression?frame+':'+liftExpression:frame;
  if(frameKey!==m.last&&SharedAvatar.drawMotion(c,motionLook,m.mode,frame,m.direction)){node.classList.add('drag-motion');d.dataset.avatarDirection=m.direction;m.last=frameKey;return true}
  return m.last!==-1;
 }
 function rebind(node){
  const m=motions.get(node);if(!m)return;
  m.last=-1;if(!drawFrame(node,m,performance.now()))node.classList.remove('drag-motion')
 }
 function pose(node,look,mode,dir=direction(node),travel=0,manualTime=null){
  if(!look||dress(node)?.dataset.avatarMotion==='disabled'){cancelMotion(node);return}
  if(mode!=='walk'&&mode!=='float'&&mode!=='flutter'&&mode!=='lift'){finishMotion(node);return}
  node.dataset.dragDirection=dir;
  if(reduced.matches&&mode!=='lift'){cancelMotion(node);still(node,look,dir);return}
  let m=motions.get(node);
  const manual=manualTime!=null,now=manual?manualTime:performance.now();
  if(m&&m.mode===mode&&m.direction===dir&&!!m.manual===manual){m.look=look;m.until=now+190;if(mode==='walk'&&['left','right'].includes(dir))m.gaitDistance+=travel;if(manual)drawFrame(node,m,now);return}
  cancelMotion(node);m={mode,direction:dir,look,gaitDistance:travel,start:now,until:now+190,last:-1,raf:0,manual};motions.set(node,m);
  const tick=t=>{
   if(!node.isConnected||motions.get(node)!==m)return;
   if((mode==='walk'&&t>m.until)||(mode==='flutter'&&t-m.start>1200)){finishMotion(node);return}
   drawFrame(node,m,t);
   m.raf=requestAnimationFrame(tick);
  };drawFrame(node,m,m.start);if(!manual&&!(reduced.matches&&mode==='lift'))m.raf=requestAnimationFrame(tick)
 }
 function chooseDirection(node,dx,dy,threshold=.025){
  // Compare CSS pixels rather than percentage coordinates on a wide/portrait stage.
  const r=node.parentElement?.getBoundingClientRect(),x=dx*(r?.width||100),y=dy*(r?.height||100);
  if(Math.abs(dx)+Math.abs(dy)<=threshold)return direction(node);
  return Math.abs(x)>Math.abs(y)?(dx<0?'left':'right'):(dy<0?'up':'down')
 }
 function nativeTravel(node,dx){const host=node.parentElement?.getBoundingClientRect(),w=node.getBoundingClientRect().width;return host&&w?Math.abs(dx)*host.width/100*1033/w:0}
 function walk(node,look,dx,dy){const dir=chooseDirection(node,dx,dy,.003);if(Math.abs(dx)+Math.abs(dy)>.003)pose(node,look,'walk',dir,nativeTravel(node,dx));else finishMotion(node);return dir}
 // One frame clock for autonomous plaza position and pose. World / user dragging retain original behavior.
 function walkPlaza(node,look,dx,dy,geometry,time){
  const dir=Math.abs(dx*geometry.w)>Math.abs(dy*geometry.h)?(dx<0?'left':'right'):(dy<0?'up':'down');
  if(Math.abs(dx)+Math.abs(dy)>.003)pose(node,look,'walk',dir,Math.abs(dx)*geometry.w/100*1033/geometry.charW,time);else stopPlazaWalk(node);
  return dir;
 }
 function stopPlazaWalk(node){const m=motions.get(node);if(m?.manual&&m.mode==='walk')finishMotion(node)}
 function shadow(container,x,y,altitude){
  let el=container.querySelector(':scope > .airLandingShadow');if(!el){el=document.createElement('span');el.className='airLandingShadow';container.appendChild(el)}
  el.style.left=x+'%';el.style.top=y+'%';el.style.opacity=String(Math.max(.13,.5-altitude*.011));return el
 }
 function removeShadow(container){container?.querySelector(':scope > .airLandingShadow')?.remove()}
 function stopFall(node){if(node._avatarFall){const a=node._avatarFall;node._avatarFall=null;a.onfinish=null;a.cancel()}node.classList.remove('falling','landed');node.style.transform='';finishMotion(node)}
 function fall(node,dx,dy,look,onEnd=()=>{}){
  if(!node||dy>=-1||reduced.matches){finishMotion(node);onEnd();return}
  if(node._avatarFall){node._avatarFall.onfinish=null;node._avatarFall.cancel()}
  node.classList.remove('held','dragging','drag-ground','drag-air','walking');node.classList.add('falling');node.dataset.dragMode='falling';pose(node,look,'float');
  const duration=Math.max(200,Math.min(760,Math.sqrt(2*Math.abs(dy)/1650)*1000));
  node.style.transform='';
  const base=getComputedStyle(node).transform;
  const from=`translate3d(${dx}px,${dy}px,0)`+(base==='none'?'':' '+base),to=base;
  const done=()=>{node._avatarFall=null;node.classList.remove('falling');node.classList.add('landed');node.dataset.dragMode='ground';finishMotion(node);setTimeout(()=>node.classList.remove('landed'),240);onEnd()};
  if(node.animate){const a=node.animate([{transform:from},{transform:to}],{duration,easing:'cubic-bezier(.48,.03,.82,.48)',fill:'none'});node._avatarFall=a;a.onfinish=done}
  else{node.style.transform=from;requestAnimationFrame(()=>{node.style.transition=`transform ${duration}ms ease-in`;node.style.transform=to;setTimeout(()=>{node.style.transform='';node.style.transition='';done()},duration)})}
 }
 function contact(node,look,air,dx,dy){
  node.classList.toggle('drag-air',air);node.classList.toggle('drag-ground',!air);node.dataset.dragMode=air?'air':'ground';
  if(!look||dress(node)?.dataset.avatarMotion==='disabled'){cancelMotion(node);return direction(node)}
  const moved=Math.abs(dx)+Math.abs(dy)>.025;
  const dir=moved?chooseDirection(node,dx,dy):direction(node);
  node.dataset.dragDirection=dir;
  if(air)pose(node,look,'float',dir);else if(moved)pose(node,look,'walk',dir,nativeTravel(node,dx));else finishMotion(node);
  return dir;
 }

 // Only HOME.bindPlazaLift calls this; all normal world dragging / falling paths stay unchanged.
 function liftReaction(node,look){
  node.classList.add('drag-air');node.classList.remove('drag-ground');node.dataset.dragMode='air';
  pose(node,look,'lift','down');
 }
 return {pose,walk,walkPlaza,stopPlazaWalk,contact,direction,rebind,finishMotion,shadow,removeShadow,fall,stopFall,liftReaction};
})();
