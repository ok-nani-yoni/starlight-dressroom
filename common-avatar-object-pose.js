'use strict';
/* Object interaction poses reuse the exact registered skin/arm/sleeve art.
   Distinct front reach/lift, hold, hug key poses with wrist anchoring.
   No avatar body, face, hair, garment sprite, or save data is altered. */
window.AvatarObjectPose=(()=>{
 const modes=new Set(['take','hold','hug','sport-hoop','sport-ball']),source={l:{x:273,y:1021},r:{x:760,y:1021}};
 const endpoints={hold:{l:source.l,r:{x:795,y:927}},hug:{l:{x:425,y:1002},r:{x:608,y:1002}}};
 const reach={x:863,y:1036};
 const hugCenter={x:516,y:937};
 const grips={starwand:[.27,.77],p_star_wand:[.27,.77],p_heart_bag:[.5,.20],p_lantern:[.5,.25],p_butterfly_net:[.28,.78],p_pinwheel:[.35,.78],p_moon_staff:[.47,.78],p_tulip_bouquet:[.48,.79],p_sunflower:[.5,.76],p_tennis_racket:[.5,.79],p_badminton_racket:[.5,.79],p_floor_hockey_stick:[.45,.75],p_foam_baseball_bat:[.5,.78],p_lacrosse_stick:[.5,.78],p_table_tennis_paddle:[.5,.76]};
 const mix=(a,b,t)=>a+(b-a)*t;
 const ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
 const point=(a,b,t)=>({x:mix(a.x,b.x,t),y:mix(a.y,b.y,t)});
 // Twelve independently sampled key poses: contact at key 4, lift to key 11.
 const frameCount=12;
 function recipe(mode,frame=0,prop={}){
   if(!modes.has(mode))return null;
   if(mode==='sport-hoop'||mode==='sport-ball')return sportRecipe(mode,frame);
   const finish=mode==='take'?(prop.mode==='hug'?'hug':'hold'):mode;
   const index=mode==='take'?Math.max(0,Math.min(frameCount-1,Math.floor(frame))):((Math.floor(frame)%frameCount)+frameCount)%frameCount;
   const target=endpoints[finish];
   let l={...source.l},r={...source.r},grip={...reach},front=['r'];
   let propMix=0,propScale=1;
   if(mode==='take'){
     if(index<=4){const t=ease(index/4);r=point(source.r,reach,t);grip={...reach};if(finish==='hug')l=point(source.l,{x:345,y:1002},t)}
     else {const t=ease((index-4)/7);r=point(reach,target.r,t);grip={...r};if(finish==='hug')l=point({x:345,y:1002},target.l,t);propMix=t}
     if(finish==='hug')front=['l','r'];
   }else{
     const pulse=Math.sin(index/12*Math.PI*2)*2.2;
     r={x:target.r.x,y:target.r.y+pulse};l=finish==='hug'?{x:target.l.x,y:target.l.y+pulse}:{...source.l};grip={...r};propMix=1;
     if(finish==='hug')front=['l','r'];
   }
   // Hug item is picked from right and guided to the torso center. The prop
   // travels continuously during lift; the arms converge around its lower half.
   const center=finish==='hug'?point({x:grip.x-15,y:grip.y-52},{x:hugCenter.x,y:hugCenter.y+(r.y-target.r.y)*.35},propMix):grip;
   return {mode,finish,index,front,arms:{l,r},grip,center,propMix,propScale,body_dx:0,body_dy:0,head_angle:0,arm_l:0,arm_r:0,legs:{l:{angle:0,dx:0,dy:0,swing:0},r:{angle:0,dx:0,dy:0,swing:0}}};
 }
 function sportRecipe(mode,frame){
   const index=((Math.floor(frame)%12)+12)%12,t=index/12,d=t*Math.PI*2;
   const hoop=mode==='sport-hoop',body_dx=hoop?15*Math.sin(d):3*Math.sin(d),body_dy=0;
   const armL=hoop?{x:202,y:883+14*Math.cos(d)}:{x:275,y:1016};
   const armR=hoop?{x:831,y:883-14*Math.cos(d)}:{x:796,y:948+27*Math.sin(d)};
   const ballR=76,ground=1464,handTop=armR.y+8,half=t<.5?2*t:2-2*t;
   const ballY=956+ballR+(ground-956-2*ballR)*half*half;
   return {mode,finish:'sport',index,front:['l','r'],arms:{l:armL,r:armR},grip:armR,center:hoop?{x:516+34*Math.cos(d),y:1040+16*Math.sin(d)}:{x:armR.x+body_dx,y:ballY},propMix:1,propScale:1,body_dx,body_dy,head_angle:hoop?1.2*Math.sin(d):.9*Math.sin(d),ringAngle:5*Math.sin(d),ringDepth:.28+.035*Math.cos(d),ballR,ground,legs:{l:{angle:0,dx:0,dy:0,swing:0},r:{angle:0,dx:0,dy:0,swing:0}}};
 }
 function drawHoopHalf(g,p,prop,behind){
   const im=prop.image;if(!im)return false;const w=810,h=w*p.ringDepth;
   g.save();g.translate(p.center.x+p.body_dx,p.center.y);g.rotate(p.ringAngle*Math.PI/180);
   g.beginPath();g.rect(-w/2-1,behind?-h/2-1:0,w+2,h/2+1);g.clip();
   g.drawImage(im,-w/2,-h/2,w,h);g.restore();return true
 }
 function drawSportRear(g,p,prop){
  if(p?.mode==='sport-hoop')return drawHoopHalf(g,p,prop,true);
  if(p?.mode==='sport-ball'){g.save();g.fillStyle='rgba(85,53,47,.19)';g.beginPath();g.ellipse(p.center.x,p.ground+2,42,8,0,0,Math.PI*2);g.fill();g.restore();return true}
  return false
 }
 function imageSize(im){return {w:im?.naturalWidth||im?.videoWidth||im?.width||0,h:im?.naturalHeight||im?.videoHeight||im?.height||0}}
 function propRect(p,prop={}){
   const im=prop.image,{w,h}=imageSize(im);if(!w||!h)return null;
   const hug=p.finish==='hug',maxW=prop.maxWidth??(hug?315:195),maxH=prop.maxHeight??(hug?335:310),z=Math.min(maxW/w,maxH/h)*p.propScale,pw=w*z,ph=h*z;
   if(hug)return {x:p.center.x-pw*.5,y:p.center.y-ph*.5,w:pw,h:ph};
   const anchor=grips[prop.id]||[.50,h/w>1.4?.72:.58],gx=prop.gripX??anchor[0],gy=prop.gripY??anchor[1];
   return {x:p.grip.x-pw*gx,y:p.grip.y-ph*gy,w:pw,h:ph};
 }
 function transformArm(g,side,shoulder,target,action){
   const src=source[side],ox=src.x-shoulder[0],oy=src.y-shoulder[1],nx=target.x-shoulder[0],ny=target.y-shoulder[1];
   const a=Math.atan2(oy,ox),b=Math.atan2(ny,nx),ratio=Math.hypot(nx,ny)/Math.hypot(ox,oy);
   g.translate(shoulder[0]+action.body_dx,shoulder[1]+action.body_dy);
   // Foreshortening in the shoulder-to-wrist axis only. Keep original arm
   // width/outline/sleeve art intact, no generic regenerated pose image.
   g.rotate(b);g.scale(Math.max(.54,Math.min(1.2,ratio)),1);g.rotate(-a);g.translate(-shoulder[0],-shoulder[1]);
 }
 function drawProp(g,p,prop={}){const im=prop.image,rect=propRect(p,prop);if(!rect||!im)return false;g.drawImage(im,rect.x+p.body_dx,rect.y+p.body_dy,rect.w,rect.h);return true}
 function clipHand(g,side,shoulder,ratio){
   const src=source[side],vx=src.x-shoulder[0],vy=src.y-shoulder[1],len=Math.hypot(vx,vy),ux=vx/len,uy=vy/len;
   const sx=shoulder[0]+vx*ratio,sy=shoulder[1]+vy*ratio,W=240,L=300;
   g.beginPath();g.moveTo(sx-uy*W,sy+ux*W);g.lineTo(sx+uy*W,sy-ux*W);g.lineTo(sx+uy*W+ux*L,sy-ux*W+uy*L);g.lineTo(sx-uy*W+ux*L,sy+ux*W+uy*L);g.closePath();g.clip();
 }
 function drawFront(g,p,o,j,piece,prop={}){
   const drawArm=(side,handOnly)=>{
     const joint=j['shoulder_'+side];g.save();transformArm(g,side,joint,p.arms[side],p);
     if(handOnly)clipHand(g,side,joint,p.finish==='hug'?.76:.72);
     piece('arm_'+side,null,side==='l'?6:-6);piece('sleeve_'+o.top+'_'+side);g.restore();
   };
   if(p.mode==='sport-hoop'){
     drawHoopHalf(g,p,prop,false);for(const side of p.front)drawArm(side,false);return;
   }
   if(p.mode==='sport-ball'){
     for(const side of p.front)drawArm(side,false);
     const im=prop.image;if(im){const sz=192;g.drawImage(im,p.center.x-sz/2,p.center.y-sz/2,sz,sz)}
     return;
   }
   // Upper sleeves wrap behind the object. Only original painted wrist/hand
   // and cuff region overlaps in front; the doll's face always stays visible.
   for(const side of p.front)drawArm(side,false);
   if(drawProp(g,p,prop))for(const side of p.front)drawArm(side,true);
 }
 return {recipe,propRect,drawFront,drawSportRear,source,frameCount,modes};
})();
