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
 // OTHER_FIT_V2: individual measurements on the original painted prop art.
 // [height, gripX, gripY, wristX, wristY, tiltDegrees, optional source alpha bounds]
 // On the six padded sport icons the dimensions refer to the artwork, not
 // its transparent 256x256 tile. The same fit drives preview, take, hold and hits.
 const otherFits={
   p_new_instant_camera:[260,0.17,0.54,820,970,0],
   p_new_ukulele:[420,0.55,0.52,830,980,4],
   p_new_tambourine:[275,0.49,0.86,830,972,0],
   p_new_binoculars:[250,0.23,0.65,830,970,0],
   p_new_toy_train:[235,0.26,0.68,830,972,0],
   p_new_toy_airplane:[250,0.42,0.55,830,970,-5],
   p_new_walkie_talkie:[340,0.23,0.59,830,960,0],
   p_new_handheld_console:[235,0.17,0.52,830,975,0],
   p_new_trumpet:[255,0.39,0.79,830,970,0],
   p_new_paint_palette:[270,0.84,0.8,830,970,0],

   starwand:[530, 0.48, 0.86, 825, 975, 0],
   p_moon_staff:[545, 0.27, 0.89, 820, 985, 0],
   p_pinwheel:[490, 0.36, 0.86, 825, 980, 0],
   p_sunflower:[480, 0.35, 0.88, 825, 990, 0],
   p_lollipop:[430, 0.29, 0.86, 835, 990, 0],
   p_microphone:[385, 0.36, 0.86, 835, 985, 0],
   p_umbrella:[580, 0.28, 0.82, 820, 1002, 0],
   p_star_balloon:[540, 0.36, 0.86, 815, 985, 0],
   p_butterfly_net:[540, 0.2, 0.84, 805, 995, 0],
   p_pennant:[530, 0.19, 0.84, 805, 995, 0],
   p_magnifier:[450, 0.23, 0.84, 835, 1000, 0],
   p_lantern:[450, 0.5, 0.085, 835, 947, 0],
   p_picnic_basket:[405, 0.5, 0.09, 834, 949, 0],
   p_heart_bag:[405, 0.5, 0.09, 834, 949, 0],
   p_watering_can:[410, 0.58, 0.08, 835, 951, 0],
   p_lunchbox:[390, 0.5, 0.11, 835, 951, 0],
   p_tennis_racket:[600, 0.32, 0.86, 842, 997, 0],
   p_badminton_racket:[610, 0.5, 0.86, 842, 1000, 0],
   p_table_tennis_paddle:[460, 0.5, 0.86, 840, 975, 0],
   p_lacrosse_stick:[610, 0.5, 0.87, 840, 1000, 0],
   p_foam_baseball_bat:[620, 0.33, 0.86, 830, 985, 0],
   p_floor_hockey_stick:[560, 0.16, 0.1, 830, 936, 0]
 };
 function fitGeometry(prop={}){
   const f=otherFits[prop.id],{w,h}=imageSize(prop.image);
   if(!f||!w||!h)return null;
   const [height,gx,gy,wx,wy,deg,crop]=f;
   const [sx,sy,x2,y2]=crop||[0,0,w,h],sw=x2-sx,sh=y2-sy;
   const ph=Math.min(height,prop.maxHeight??height,(prop.maxWidth??Infinity)*sh/sw),pw=ph*sw/sh,a=deg*Math.PI/180;
   const points=[[-gx*pw,-gy*ph],[(1-gx)*pw,-gy*ph],[-gx*pw,(1-gy)*ph],[(1-gx)*pw,(1-gy)*ph]].map(([x,y])=>[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)]);
   const minX=Math.min(...points.map(p=>p[0])),maxX=Math.max(...points.map(p=>p[0])),minY=Math.min(...points.map(p=>p[1])),maxY=Math.max(...points.map(p=>p[1]));
   return {sx,sy,sw,sh,pw,ph,gx,gy,wx,wy,a,minX,maxX,minY,maxY};
 }
 function fitGrip(g,x,y){return {x:Math.max(12-g.minX,Math.min(1021-g.maxX,x)),y:Math.max(18-g.minY,Math.min(1494-g.maxY,y))}}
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
   const fit=finish==='hold'?fitGeometry(prop):null,contact=fit?fitGrip(fit,reach.x,reach.y):reach;
   const target=fit?{l:source.l,r:fitGrip(fit,fit.wx,fit.wy)}:endpoints[finish];
   let l={...source.l},r={...source.r},grip={...contact},front=['r'];
   let propMix=0,propScale=1;
   if(mode==='take'){
     if(index<=4){const t=ease(index/4);r=point(source.r,contact,t);grip={...contact};if(finish==='hug')l=point(source.l,{x:345,y:1002},t)}
     else {const t=ease((index-4)/7);r=point(contact,target.r,t);grip={...r};if(finish==='hug')l=point({x:345,y:1002},target.l,t);propMix=t}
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
   const fit=p.finish==='hold'?fitGeometry(prop):null;
   if(fit){const scale=p.propScale??1,pw=fit.pw*scale,ph=fit.ph*scale,pivotX=p.grip.x,pivotY=p.grip.y;return {x:pivotX+fit.minX*scale,y:pivotY+fit.minY*scale,w:(fit.maxX-fit.minX)*scale,h:(fit.maxY-fit.minY)*scale,pivotX,pivotY,angle:fit.a,drawX:-pw*fit.gx,drawY:-ph*fit.gy,drawW:pw,drawH:ph,sx:fit.sx,sy:fit.sy,sw:fit.sw,sh:fit.sh}}
   const hug=p.finish==='hug',maxW=prop.maxWidth??(hug?(prop.id?.startsWith('p_new_')?400:315):195),maxH=prop.maxHeight??(hug?(prop.id?.startsWith('p_new_')?370:335):310),z=Math.min(maxW/w,maxH/h)*p.propScale,pw=w*z,ph=h*z;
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
 function drawProp(g,p,prop={}){const im=prop.image,rect=propRect(p,prop);if(!rect||!im)return false;
  if(rect.sw){g.save();g.translate(rect.pivotX+p.body_dx,rect.pivotY+p.body_dy);g.rotate(rect.angle);g.drawImage(im,rect.sx,rect.sy,rect.sw,rect.sh,rect.drawX,rect.drawY,rect.drawW,rect.drawH);g.restore()}
  else g.drawImage(im,rect.x+p.body_dx,rect.y+p.body_dy,rect.w,rect.h);return true}
 function hasOtherFit(id){return !!otherFits[id]}
 const otherThumbs=new Map();
 function optionImage(prop={}){
   const f=fitGeometry(prop);if(!f||!otherFits[prop.id]?.[6])return '';
   if(otherThumbs.has(prop.id))return otherThumbs.get(prop.id);
   const c=document.createElement('canvas');c.width=c.height=112;
   const g=c.getContext('2d'),z=Math.min(104/f.sw,104/f.sh),w=f.sw*z,h=f.sh*z;
   g.drawImage(prop.image,f.sx,f.sy,f.sw,f.sh,(112-w)/2,(112-h)/2,w,h);
   const src=c.toDataURL('image/png');otherThumbs.set(prop.id,src);return src;
 }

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
 return {recipe,propRect,drawFront,drawProp,drawSportRear,hasOtherFit,optionImage,source,frameCount,modes};
})();
