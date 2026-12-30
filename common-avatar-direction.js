'use strict';
/* Modular direction artwork; no default-outfit sprites.
 * Dressroom direction policy: approved left render is mirrored for right, by explicit request.
 * Independent right artwork is kept as a fallback/candidate. Future asymmetric accessories
 * (e.g. anatomically fixed hairpins) should be separated and composited on the correct side.
 * The front renderer remains the sole renderer for existing front/sit/towel artwork. */
const CommonAvatarDirection=(()=>{
 const skinPalette={"ivory":{"name":"밝은 아이보리","hex":"#ffe2cc","delta":[9,18,18]},"peach":{"name":"복숭아 톤","hex":"#f5bd9d","delta":[0,0,0]},"sand":{"name":"모래 톤","hex":"#dcaa80","delta":[-25,-21,-29]},"golden":{"name":"금빛 톤","hex":"#d39a66","delta":[-31,-34,-47]},"tan":{"name":"햇살 톤","hex":"#ce9971","delta":[-39,-36,-54]},"olive":{"name":"올리브 톤","hex":"#b68560","delta":[-63,-54,-64]},"brown":{"name":"코코아 톤","hex":"#8f594b","delta":[-102,-101,-104]},"deep":{"name":"깊은 갈색","hex":"#5f382e","delta":[-143,-129,-120]}};
 Object.assign(skinPalette,{"porcelain":{"name":"로즈 포슬린","hex":"#ffd5c8","delta":[10,24,43]},"cream":{"name":"크림 베이지","hex":"#f9d4af","delta":[4,23,18]},"pinkbeige":{"name":"로지 베이지","hex":"#e9b0a0","delta":[-12,-13,3]},"wheat":{"name":"밀빛 베이지","hex":"#e4b58d","delta":[-17,-8,-16]},"warmhoney":{"name":"허니 베이지","hex":"#d1a16b","delta":[-36,-28,-50]},"caramel":{"name":"따뜻한 캐러멜","hex":"#b67c46","delta":[-63,-65,-87]},"mutedolive":{"name":"올리브 브론즈","hex":"#b18a68","delta":[-68,-51,-53]},"rosewood":{"name":"웜 마호가니","hex":"#a66e50","delta":[-79,-79,-77]},"bronze":{"name":"딥 브론즈","hex":"#784c33","delta":[-125,-113,-106]},"ebony":{"name":"에보니","hex":"#4e3023","delta":[-167,-141,-122]}});
 const root='assets/common-avatar-directions/',W=1033,H=1522,ground=1464, lateralStride=160;
const fittedLongs=["denim_rollup","charcoal_wide","olive_cargo","lilac_taper"];
 const longPart=o=>fittedLongs.includes(o.bottom)?o.bottom:o.bottom==='school_slacks'?'slacks':null;
 const effectiveDress=o=>o?.dress?.startsWith('dress_')?{...o,top:o.dress,bottom:'skirt_'+o.dress}:o;
  const dirs={left:'left',right:'right',up:'back',back:'back'};
 const data={},cache=new Map(),tints=new Map();
 function image(url){return new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=()=>reject(Error(url));i.src=url})}

 const legacyKeys={"left":["hair_front_plain","hair_back","hair_front","head","base_torso","shirt_cream","shirt_blue","overalls","shorts","arm_l","arm_r","leg_l","leg_r","sleeve_cream_l","sleeve_cream_r","sleeve_blue_l","sleeve_blue_r","socks_cream_l","socks_cream_r","shoes_brown_l","shoes_brown_r","socks_blue_l","shoes_pink_l","socks_blue_r","shoes_pink_r","eyes_open_l","eyes_open_r","nose","blush_l","blush_r","mouth_open","mouth_smile","brows_normal_l","brows_normal_r","eyes_closed_l","eyes_round_l","brows_worried_l","eyes_closed_r","eyes_round_r","brows_worried_r","overalls_bib","hair_short_back","hair_short_front","hair_wave_back","hair_wave_front","hair_classic_back","hair_classic_front","hair_sport_back","hair_sport_front","hair_ponytail_back","hair_ponytail_front","shirt_white","sleeve_white_l","sleeve_white_r","shorts_white","hat_beret","hat_cap","shirt_school_blazer","sleeve_school_blazer_l","sleeve_school_blazer_r","school_slacks","slacks_l","slacks_r","hat_winter","acc_pin_star","acc_bow_rose","acc_band_lavender","acc_glasses_top"],"right":["hair_front_plain","hair_back","hair_front","head","base_torso","shirt_cream","shirt_blue","overalls","shorts","arm_l","arm_r","leg_l","leg_r","sleeve_cream_l","sleeve_cream_r","sleeve_blue_l","sleeve_blue_r","socks_cream_l","socks_cream_r","shoes_brown_l","shoes_brown_r","socks_blue_l","shoes_pink_l","socks_blue_r","shoes_pink_r","eyes_open_l","eyes_open_r","nose","blush_l","blush_r","mouth_open","mouth_smile","brows_normal_l","brows_normal_r","eyes_closed_l","eyes_round_l","brows_worried_l","eyes_closed_r","eyes_round_r","brows_worried_r","overalls_bib","shirt_white","sleeve_white_l","sleeve_white_r","shorts_white","hat_beret","hat_cap","shirt_school_blazer","sleeve_school_blazer_l","sleeve_school_blazer_r","school_slacks","slacks_l","slacks_r","hat_winter","acc_pin_star","acc_bow_rose","acc_band_lavender","acc_glasses_top"],"back":["hair_back","head","base_torso","arm_l","arm_r","leg_l","leg_r","shirt_cream","shirt_blue","sleeve_cream_l","sleeve_cream_r","sleeve_blue_l","sleeve_blue_r","overalls","overalls_bib","shorts","socks_cream_l","socks_cream_r","socks_blue_l","socks_blue_r","shoes_brown_l","shoes_brown_r","shoes_pink_l","shoes_pink_r","hair_short_back","hair_wave_back","hair_classic_back","hair_sport_back","hair_ponytail_back","shirt_white","sleeve_white_l","sleeve_white_r","shorts_white","hair_curls_back","hair_braids_back","hair_bun_back","shirt_uniform","sleeve_uniform_l","sleeve_uniform_r","skirt_uniform","shirt_hoodie","sleeve_hoodie_l","sleeve_hoodie_r","shorts_hoodie","shirt_star","sleeve_star_l","sleeve_star_r","skirt_star","hat_beret","hat_cap","shirt_school_blazer","sleeve_school_blazer_l","sleeve_school_blazer_r","school_slacks","slacks_l","slacks_r","hat_winter","acc_pin_star","acc_bow_rose","acc_band_lavender","acc_glasses_top"]};
 const loads={},partLoads=new Map();
 function namesForLook(raw={}){
  const o=effectiveDress(raw);
  const n=['head','base_torso','arm_l','arm_r','leg_l','leg_r','nose','mouth_'+o.mouth,'shirt_'+o.top,o.bottom,'shirt_'+raw.top,raw.bottom,'hat_'+o.hat,'hat_under_'+o.hat,'acc_'+o.accessory];
  if(o.hair==='on')n.push('hair_back','hair_front','hair_front_plain');
  else if(o.hair&&o.hair!=='off')n.push('hair_'+o.hair+'_back','hair_'+o.hair+'_front');
  if(o.bottom==='overalls'||raw.bottom==='overalls')n.push('overalls_bib');
  for(const s of ['l','r']){
   n.push('sleeve_'+o.top+'_'+s,'sleeve_'+raw.top+'_'+s,'socks_'+o.socks+'_'+s,'shoes_'+o.shoes+'_'+s,'eyes_'+o.eyes+'_'+s,'brows_'+o.brows+'_'+s,'blush_'+s,'eyes_'+o.eyes,'brows_'+o.brows,'blush_'+o.blush);
   for(const c of [raw,o]){const limb=longPart(c);if(limb)n.push(limb+'_'+s)}
  }
  return n.filter(Boolean);
 }
 async function manifest(dir){
  if(loads[dir])return loads[dir];
  const base=root+dir+'/';
  loads[dir]=fetch(base+'rig_manifest.json?v=2.0.10').then(r=>{if(!r.ok)throw Error(base);return r.json()}).then(m=>({m,parts:{},masks:{},edges:{}})).catch(e=>{delete loads[dir];throw e});
  return loads[dir];
 }
 async function part(dir,b,name){
  const q=b.m.parts[name];if(!q||b.parts[name])return;
  const key=dir+'|'+name;if(partLoads.has(key))return partLoads.get(key);
  const base=root+dir+'/';
  const job=(async()=>{const im=await image(base+'parts/'+q.file);
   const mask=(q.skin_tint_mask||q.hair_tint_mask)?await image(base+(q.skin_tint_mask||q.hair_tint_mask)):null;
   if(name.startsWith('shoes_')||name.startsWith('leg_')){
    const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0);const a=g.getImageData(0,0,c.width,c.height).data,pts=[];
    for(let y=0;y<c.height;y+=2){let l=-1,rr=-1;for(let x=0;x<c.width;x++){if(a[(y*c.width+x)*4+3]>120){if(l<0)l=x;rr=x}}if(l>=0){pts.push([q.x+q.w*l/c.width,q.y+q.h*y/c.height],[q.x+q.w*rr/c.width,q.y+q.h*y/c.height]);}}
    b.edges[name]=pts;
   }
   if(mask)b.masks[name]=mask;b.parts[name]=im;
  })().finally(()=>partLoads.delete(key));partLoads.set(key,job);return job;
 }
 async function load(dir,looks=[],full=false){
  const b=await manifest(dir),names=full?Object.keys(b.m.parts):[...new Set([...(legacyKeys[dir]||[]),...looks.flatMap(namesForLook)])];
  await Promise.all(names.filter(n=>b.m.parts[n]).map(n=>part(dir,b,n)));data[dir]=b;return true;
 }
 let readyPromise=null;
 function preloadForLooks(looks=[]){return Promise.all([load('left',looks).catch(()=>load('right',looks)),load('back',looks)]).then(()=>true).catch(e=>{console.error('방향별 공통 파츠 로드 실패',e);return false})}
 function preload(){if(readyPromise)return readyPromise;const left=load('left',[],true).catch(()=>load('right',[],true));readyPromise=Promise.all([left,load('back',[],true)]).then(()=>true).catch(e=>{console.error('방향별 공통 파츠 로드 실패',e);readyPromise=null;return false});return readyPromise;}
 function loadedLook(b,o){return namesForLook(o).filter(n=>b.m.parts[n]).every(n=>!!b.parts[n])}
 function keyDirection(d){return dirs[d]||null}
 function can(d){return d==='right'?!!(data.left||data.right):!!data[keyDirection(d)]}
 function tinted(dir,b,name,o){
  const source=b.parts[name],mask=b.masks[name],q=b.m.parts[name];
  if(q.cloth_tone==='white'){
   const key=[dir,name,'whitecloth'].join('|');if(tints.has(key))return tints.get(key);const c=document.createElement('canvas');c.width=source.width;c.height=source.height;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(source,0,0);const d=g.getImageData(0,0,c.width,c.height),p=d.data;for(let i=0;i<p.length;i+=4){if(!p[i+3])continue;const r=p[i],gg=p[i+1],bb=p[i+2],max=Math.max(r,gg,bb),lum=.2126*r+.7152*gg+.0722*bb,w=Math.max(0,Math.min(1,(max-92)/76)),target=Math.min(253,(name==="shorts_white"?238:220)+(lum-120)*.25);for(let j=0;j<3;j++)p[i+j]=Math.max(0,Math.min(255,p[i+j]+(target-[0,3,8][j]-p[i+j])*w))}g.putImageData(d,0,0);tints.set(key,c);return c;
  }if(!mask)return source;
  const skin=!!q.skin_tint_mask,selection=skin?o.skin:o.hairColor;
  if(!selection||selection===(skin?'peach':'brown'))return source;
  const key=[dir,name,selection].join('|');if(tints.has(key))return tints.get(key);
  const c=document.createElement('canvas');c.width=source.width;c.height=source.height;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(source,0,0);
  const p=g.getImageData(0,0,c.width,c.height);g.clearRect(0,0,c.width,c.height);g.drawImage(mask,0,0,c.width,c.height);const a=g.getImageData(0,0,c.width,c.height).data;
  const delta=skin?(skinPalette[selection]?.delta||[0,0,0]):(({"ashbrown":[10,48,48],"milktea":[50,77,64],"copper":[43,22,-10],"auburn":[4,-31,-4],"platinum":[87,126,102],"silver":[36,90,112],"lavender":[34,66,124],"mint":[-13,88,82],"bluegray":[-36,42,79],"navy":[-81,-14,28]})[selection]||(selection==='black'?[-70,-35,+5]:selection==='gold'?[+58,+52,+22]:[+58,+15,+44]));
  for(let i=0;i<p.data.length;i+=4){if(!p.data[i+3])continue;const w=a[i]/255;for(let j=0;j<3;j++)p.data[i+j]=Math.max(0,Math.min(255,p.data[i+j]+delta[j]*w))}
  g.putImageData(p,0,0);tints.set(key,c);return c;
 }
 function makePose(dir,b,mode,frame){
  const p=(frame%36)/36,walk=mode==='walk',out={l:{angle:0,lift:0,arm:0},r:{angle:0,lift:0,arm:0}};
  if(walk&&dir!=='back'){
   const D=dir==='left'?-1:1;
   for(const [s,offset] of [[b.m.near,0],[b.m.far,.5]]){
    const t=(p+offset)%1;
    if(t<.58)out[s].angle=D*23*(1-2*t/.58);
    else{const u=(t-.58)/.42;out[s].angle=D*23*(-1+2*u*u*(3-2*u));out[s].lift=45*Math.pow(Math.sin(Math.PI*u),1.4)}
    out[s].arm=-D*(dir==='right'&&s===b.m.far?(b.m.motion_refinement?.far_arm_amplitude_deg||14):14)*Math.cos(2*Math.PI*t)
   }
  }else if(walk){
   for(const [s,offset] of [['l',0],['r',.5]]){const t=(p+offset)%1;out[s].lift=t>.60?40*Math.pow(Math.sin(Math.PI*(t-.60)/.40),1.3):0;out[s].arm=9*Math.sin(2*Math.PI*t)}
  }else if(mode==='float'||mode==='flutter'){
   const a=mode==='float'?24:32*Math.abs(Math.sin(p*Math.PI*3));out.l.arm=-a;out.r.arm=a;
  }
  if(dir==='right'&&walk)out.headAngle=(b.m.motion_refinement?.head_angle_amplitude_deg||0)*Math.sin(2*Math.PI*p);
  return out;
 }
 function groundShift(b,o,p){
  let max=-Infinity;
  for(const side of ['l','r']){
   const n=o.shoes==='off'?'leg_'+side:'shoes_'+o.shoes+'_'+side,q=b.m.parts[n],v=p[side],theta=-v.angle*Math.PI/180;
   if(!q)continue;for(const [x,y] of b.edges[n]||[]){const tx=x-q.pivot[0],ty=y-q.pivot[1];max=Math.max(max,q.pivot[1]+Math.sin(theta)*tx+Math.cos(theta)*ty-v.lift)}
  }
  return Number.isFinite(max)?ground-max:0;
 }
// SIDE_CUFF_OPENING_APPROVED_V1
// SIDE_CUFF_METADATA_V2: all side sleeve types use per-part opening registration. Front/back sleeves retain their established flat form.
// Right uses the already-approved pixel reflection of left. All geometry is native-space;
// selected original (including tinted) wrist passes through the true sleeve alpha cutout.
const SideCuffOpening=(()=>{
 const cache=new Map(); // one technical cut/rim per independently registered sleeve asset
 function canvas(w,h){const c=document.createElement('canvas');c.width=Math.round(w);c.height=Math.round(h);return c}
 function local(g,s,dx=0,dy=0){g.translate(dx+s.cx,dy+s.cy);g.rotate(s.angle*Math.PI/180)}
 function unlocal(g,s,dx=0,dy=0){g.rotate(-s.angle*Math.PI/180);g.translate(-dx-s.cx,-dy-s.cy)}
 function corridor(g,s){
  const w=s.rx*(s.wristFraction||.59),t=-s.ry*.32,b=s.ry+(s.extension||23);
  g.beginPath();g.moveTo(-w,b);g.lineTo(-w,0);g.quadraticCurveTo(-w,t,0,t);g.quadraticCurveTo(w,t,w,0);g.lineTo(w,b);g.closePath();
 }
 function components(im,q,side){
  const key=q.file+'|'+JSON.stringify(q.cuff_opening);if(cache.has(key))return cache.get(key);
  const s=q.cuff_opening,w=im.width,h=im.height,sx=w/q.w,sy=h/q.h;
  const base=canvas(w,h),g=base.getContext('2d');g.drawImage(im,0,0);
  // Existing painted dark-blue inside opening is retained. Only the wrist corridor is transparent.
  const aperture=canvas(w,h),ag=aperture.getContext('2d');ag.save();ag.scale(sx,sy);local(ag,s);corridor(ag,s);ag.fillStyle='#fff';ag.fill();ag.restore();
  g.globalCompositeOperation='destination-out';g.drawImage(aperture,0,0);g.globalCompositeOperation='source-over';
  // Reuse original painted rim rather than adding a second artificial outline.
  const rim=canvas(w,h),rg=rim.getContext('2d');rg.save();rg.scale(sx,sy);local(rg,s);rg.beginPath();rg.ellipse(0,0,s.rx+4,s.ry+4,0,Math.PI,Math.PI*2);rg.lineTo(s.rx+4,-s.ry*.40);rg.lineTo(-s.rx-4,-s.ry*.40);rg.closePath();rg.clip();unlocal(rg,s);rg.drawImage(im,0,0,q.w,q.h);rg.restore();
  const result={rear:base,rim,s};cache.set(key,result);return result;
 }
 function draw(g,im,q,arm,a,side){
  const c=components(im,q,side);
  // Original browser sampling outside the cuff. No re-scale or redraw of sleeve/arm/body.
  const cutY=Math.floor(c.s.cy-Math.abs(Math.sin(c.s.angle*Math.PI/180))*c.s.rx-c.s.ry-7);
  g.save();g.beginPath();g.rect(q.x-2,q.y-2,q.w+4,cutY+2);g.clip();g.drawImage(im,q.x,q.y,q.w,q.h);g.restore();
  g.save();g.beginPath();g.rect(q.x-2,q.y+cutY,q.w+4,q.h-cutY+2);g.clip();g.drawImage(c.rear,q.x,q.y,q.w,q.h);g.restore();
  // Hand/wrist overlay follows the exact sleeve transform and same original shoulder pivot.
  g.save();local(g,c.s,q.x,q.y);corridor(g,c.s);g.clip();unlocal(g,c.s,q.x,q.y);
  // Skin is drawn through the sleeve's clipped opening, but at the arm's own rest angle.
  const relative=(a.restAngle||0)-(q.restAngle||0);if(relative){const j=a.pivot;g.translate(j[0],j[1]);g.rotate(-relative*Math.PI/180);g.translate(-j[0],-j[1]);}
  g.drawImage(arm,a.x,a.y,a.w,a.h);g.restore();
  g.drawImage(c.rim,q.x,q.y,q.w,q.h);
 }
 return {draw};
})();

 // Exact static sole measurements; no per-frame allocation or rescan of the PNG contour.
 const lateralFootRefs=new WeakMap();
 function lateralFootRef(b,foot){
  let refs=lateralFootRefs.get(b);if(!refs){refs=new Map();lateralFootRefs.set(b,refs)}
  if(refs.has(foot))return refs.get(foot);
  const pts=b.edges[foot];if(!pts?.length)return null;
  let y=-Infinity,l=Infinity,r=-Infinity;for(const p of pts)y=Math.max(y,p[1]);
  for(const p of pts)if(p[1]>=y-4){l=Math.min(l,p[0]);r=Math.max(r,p[0])}
  const ref={x:(l+r)/2,y};refs.set(foot,ref);return ref;
 }
 // TOCA_REFERENCE_GAIT: ONLY directional lower limb artwork is used here.
 // The upper/front artwork remains drawn by SharedAvatar and is never mirrored.
 function drawLateralLegs(g,o,direction,frame){
  const b=data.left;if(!b||!loadedLook(b,o))return false;
  const step=Math.floor(frame/36),u=((frame%36)+36)%36/36,S=lateralStride;
  const smooth=u*u*(3-2*u),swing=step%2===0?'r':'l';
  g.save();if(direction==='right'){g.translate(W,0);g.scale(-1,1)}
  for(const side of [b.m.far,b.m.near]){
   const moving=side===swing,dx=-(moving?(-.5+2*smooth-u):(.5-u))*S;
   const lift=moving?20*Math.pow(Math.sin(Math.PI*u),1.5):0;
   const foot=o.shoes==='off'?'leg_'+side:'shoes_'+o.shoes+'_'+side,ref=lateralFootRef(b,foot),j=b.m.joints['hip_'+side];
   if(!ref){g.restore();return false}
   const {x,y}=ref;
   const vx=x-j[0],vy=y-j[1],len=Math.hypot(vx,vy);
   const a=Math.asin(Math.max(-.98,Math.min(.98,(vx+dx)/len)))-Math.atan2(vx,vy);
   const ry=j[1]+Math.sin(-a)*vx+Math.cos(-a)*vy;
   const boot=o.shoes!=='off'&&b.m.parts[foot]?.rotate_with_leg;
   const low=boot?Math.max(...(b.edges[foot]||[]).map(([px,py])=>j[1]+Math.sin(-a)*(px-j[0])+Math.cos(-a)*(py-j[1]))):ry;
   const dy=ground-lift-low;
   function part(n){const q=b.m.parts[n];if(!q)return;g.save();if(n.startsWith('leg_')&&fittedLongs.includes(o.bottom)){const cp=b.m.parts[o.bottom+'_'+side];g.beginPath();g.rect(0,cp.y+cp.h-14,W,H);g.clip()}g.drawImage(tinted('left',b,n,o),q.x,q.y,q.w,q.h);g.restore()}
   g.save();g.translate(0,dy);g.translate(j[0],j[1]);g.rotate(-a);g.translate(-j[0],-j[1]);
   part('leg_'+side);if(longPart(o))part(longPart(o)+'_'+side);part('socks_'+o.socks+'_'+side);if(boot)part(foot);g.restore();
   if(o.shoes!=='off'&&!boot){g.save();g.translate(dx,ground-lift-y);part(foot);g.restore();}
  }
  g.restore();return true;
 }
 // Garment cuffs use the same real thigh geometry as the approved directional gait.
 const thighRows={};
 function lateralHemCenters(o,direction,frame,hemY){
  const b=data.left;if(!b)return null;
  const step=Math.floor(frame/36),u=((frame%36)+36)%36/36,S=lateralStride,smooth=u*u*(3-2*u),swing=step%2===0?'r':'l';
  const out={};
  for(const side of ['l','r']){
   const moving=side===swing,dx=-(moving?(-.5+2*smooth-u):(.5-u))*S,lift=moving?20*Math.pow(Math.sin(Math.PI*u),1.5):0;
   const ref=lateralFootRef(b,o.shoes==='off'?'leg_'+side:'shoes_'+o.shoes+'_'+side),j=b.m.joints['hip_'+side];
   if(!ref)return null;
   const {x,y}=ref;
   const vx=x-j[0],vy=y-j[1],len=Math.hypot(vx,vy),a=Math.asin(Math.max(-.98,Math.min(.98,(vx+dx)/len)))-Math.atan2(vx,vy);
   const ca=Math.cos(-a),sa=Math.sin(-a),dy=ground-lift-(j[1]+sa*vx+ca*vy);
   const n='leg_'+side,q=b.m.parts[n],im=b.parts[n];
   if(!thighRows[side]){
    const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0);const d=g.getImageData(0,0,c.width,c.height).data,rows=[];
    for(let iy=0;iy<c.height;iy++){let l=c.width,r=-1;for(let ix=0;ix<c.width;ix++)if(d[(iy*c.width+ix)*4+3]>180){l=Math.min(l,ix);r=Math.max(r,ix)}rows.push(r>=l?q.x+q.w*((l+r)/2)/c.width:j[0]);}
    thighRows[side]=rows;
   }
   let cx=j[0],ly=hemY-dy;
   for(let i=0;i<3;i++){ly=j[1]+(hemY-dy-j[1]-sa*(cx-j[0]))/ca;const row=Math.max(0,Math.min(im.height-1,Math.round((ly-q.y)/q.h*im.height)));cx=thighRows[side][row]}
   const worldX=j[0]+ca*(cx-j[0])-sa*(ly-j[1]);
   out[direction==='right'?(side==='l'?'r':'l'):side]=direction==='right'?W-worldX:worldX;
  }
  return out;
 }
 const reflection=document.createElement('canvas');
 function draw(out,o,d,mode='stand',frame=0){
  o=effectiveDress(o);
  // Reflect the complete approved LEFT modular render at its final pixel size.
  // This preserves exact selected look, timing, arm/leg registration and contact; no separate right pose.
  if(d==='right'&&data.left){
   if(reflection.width!==out.width)reflection.width=out.width;if(reflection.height!==out.height)reflection.height=out.height;
   if(!draw(reflection,o,'left',mode,frame))return false;
   const g=out.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,out.width,out.height);
   g.setTransform(-1,0,0,1,out.width,0);g.drawImage(reflection,0,0);g.setTransform(1,0,0,1,0,0);return true;
  }
  const dir=keyDirection(d),b=data[dir];if(!b||!o||!loadedLook(b,o))return false;if(o.hair!=='off'&&o.hair!=='on'&&!b.parts['hair_'+o.hair+'_back'])return false;
  const {m}=b,parts=m.parts,p=makePose(dir,b,mode,frame),g=out.getContext('2d');
  const schoolSit=dir==='back'&&mode==='school-sit';if(schoolSit){p.l.arm=-7;p.r.arm=7;}if(dir==='back'&&mode==='school-write'){p.r.arm=65+3*frame;p.l.arm=-8;}
  const sx=Math.min(out.width/W,out.height/H);
  g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,out.width,out.height);
  g.setTransform(sx,0,0,sx,(out.width-W*sx)/2,(out.height-H*sx)/2);
  const shift=groundShift(b,o,p);g.translate(0,shift);
  const names=['base_torso','head','shirt_'+o.top,o.bottom];
  if(o.bottom==='overalls')names.push('overalls_bib');if(o.accessory&&o.accessory!=='off'&&(o.hair!=='off'||['band_lavender','glasses_top','round_cocoa','square_sky','aviator_smoke','aviator_smoke_top','sunnies_teal_top','sunnies_teal_eye'].includes(o.accessory)))names.push('acc_'+o.accessory);if(o.hat&&o.hat!=='off')names.push('hat_'+o.hat);
  if(o.hair!=='off')names.push(...(o.hair==='on'?['hair_back',((o.hat&&!['off','beret','cap','winter'].includes(o.hat))||(o.accessory&&!['off','pin_star','bow_rose','band_lavender','glasses_top'].includes(o.accessory)))&&parts.hair_front_plain?'hair_front_plain':'hair_front']:['hair_'+o.hair+'_back','hair_'+o.hair+'_front']));
  for(const s of ['l','r']){
   if(longPart(o))names.push(longPart(o)+'_'+s);names.push('leg_'+s,'socks_'+o.socks+'_'+s,'shoes_'+o.shoes+'_'+s,'arm_'+s,'sleeve_'+o.top+'_'+s);
   if(dir!=='back'){names.push('eyes_'+o.eyes+'_'+s,'brows_'+o.brows+'_'+s);if(o.blush==='on')names.push('blush_'+s)}
  }
  if(dir!=='back')names.push('nose','mouth_'+o.mouth);
  names.filter(n=>parts[n]&&b.parts[n]).sort((a,c)=>parts[a].z-parts[c].z).forEach(n=>{
   const raw=parts[n],q=['acc_glasses_top','acc_aviator_smoke_top','acc_sunnies_teal_top'].includes(n)&&o.hair==='off'?{...raw,y:raw.y+47}:raw,im=tinted(dir,b,n,o),side=n.at(-1);g.save();
   /* SCHOOL_SIT_V1: preserve rear upper art, foreshorten the seated legs independently; shoes stay separate. */
   if(schoolSit&&/^(leg_|slacks_|denim_rollup_|charcoal_wide_|olive_cargo_|lilac_taper_|socks_)/.test(n)){g.translate(0,1088);g.scale(1,.65);g.translate(0,-1088);}
   else if(schoolSit&&n.startsWith('shoes_')){g.translate(0,1088+(q.y-1088)*.65);g.scale(1,.80);g.translate(0,-q.y);}
   // SIDE_HEAD_CENTER_V1: whole head group, not any body/arm or individual face dimensions.
   if(m.head_group_offset&&/^(hair_|hat_|acc_|head$|nose$|eyes_|brows_|blush_|mouth_)/.test(n))g.translate(m.head_group_offset[0],m.head_group_offset[1]);
   if(/^(leg_|slacks_|denim_rollup_|charcoal_wide_|olive_cargo_|lilac_taper_|socks_|shoes_)/.test(n)||/^(arm_|sleeve_)/.test(n)){
    const l=p[side],leg=/^(leg_|slacks_|denim_rollup_|charcoal_wide_|olive_cargo_|lilac_taper_|socks_|shoes_)/.test(n),ang=(leg?l.angle:l.arm)+(q.restAngle||0);
    if(leg)g.translate(0,-l.lift);g.translate(q.pivot[0],q.pivot[1]);g.rotate(-ang*Math.PI/180);g.translate(-q.pivot[0],-q.pivot[1]);
   }
   if(n.startsWith('leg_')&&fittedLongs.includes(o.bottom)){const cp=parts[o.bottom+'_'+side];g.beginPath();g.rect(0,cp.y+cp.h-14,W,H);g.clip()}
   if(dir==='right'&&p.headAngle&&/^(hair_|hat_|acc_|head$|nose$|eyes_|brows_|blush_|mouth_)/.test(n)){const j=m.joints.neck;g.translate(j[0],j[1]);g.rotate(-p.headAngle*Math.PI/180);g.translate(-j[0],-j[1]);}
   if(o.hat&&o.hat!=='off'&&/^(hair_bun_|hair_halfup_long_)/.test(n)){g.beginPath();g.rect(0,100,1033,1460);g.clip()}if(n.startsWith('hair_')&&!['high_twintail','space_buns'].includes(o.hair)&&parts['hat_'+o.hat]?.worn_hair_clip){g.beginPath();g.rect(0,parts['hat_'+o.hat].worn_hair_clip,1033,1522);g.clip()}if(q.clipHeight){g.beginPath();g.rect(q.x,q.y,q.w,q.clipHeight);g.clip()}
   if(o.bottom==='overalls'&&n.startsWith('shirt_')){g.beginPath();g.rect(0,0,W,m.conditional_layers.overalls.shirt_clip_y);g.clip()}
   // Separate shorts should retain their full hem. Keep the painted collar and waistband.
   if(o.bottom!=='overalls'&&n.startsWith('shirt_')&&!q.exactHem){
    const top=Math.round(im.height*.52),bottom=Math.round(im.height*.10),middle=im.height-top-bottom;
    const th=q.h*top/im.height,bh=q.h*bottom/im.height,mh=q.h-54-th-bh;
    g.drawImage(im,0,0,im.width,top,q.x,q.y,q.w,th);g.drawImage(im,0,top,im.width,middle,q.x,q.y+th,q.w,mh);g.drawImage(im,0,top+middle,im.width,bottom,q.x,q.y+th+mh,q.w,bh)
   }else if(dir==='left'&&n.startsWith('sleeve_')&&q.cuff_opening){
    SideCuffOpening.draw(g,im,q,tinted(dir,b,'arm_'+side,o),parts['arm_'+side],side);
   }else if(schoolSit&&q.walk_drape&&(o.bottom.startsWith('skirt_dress_')||['mustard_long','cream_scallop','cherry_gingham'].includes(o.bottom)))g.drawImage(im,q.x,q.y,q.w,Math.max(q.h*.52,q.h-132));else g.drawImage(im,q.x,q.y,q.w,q.h);
   g.restore();
  });g.setTransform(1,0,0,1,0,0);return true;
 }
 const thumb=document.createElement('canvas');thumb.width=512;thumb.height=768;
 function render(o,d,mode='stand'){
  o=effectiveDress(o);
  if(!can(d))return '';
  const k=JSON.stringify([d,mode,o.skin,o.hair,o.hairColor,o.eyes,o.brows,o.mouth,o.blush,o.top,o.bottom,o.socks,o.shoes,o.hat,o.accessory]);
  if(cache.has(k)){const a=cache.get(k);cache.delete(k);cache.set(k,a);return a}
  if(!draw(thumb,o,d,mode,0))return '';const a=thumb.toDataURL('image/png');cache.set(k,a);if(cache.size>48)cache.delete(cache.keys().next().value);return a;
 }
 return {get ready(){return preload()},preload,preloadForLooks,can,render,draw,drawLateralLegs,lateralHemCenters,lateralStride};
})();
