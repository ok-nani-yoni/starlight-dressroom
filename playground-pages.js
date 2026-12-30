'use strict';
/* Connected playground pages share one saved scene, not two copies of each child.
   Positions remain the original WORLD native logical coordinates, each page has own full-art % geometry. */
const PlaygroundPages=(()=>{
 const SWING={sx:1.16,sy:1.16,tx:190,ty:-145},SEE={sx:1.15,sy:1.15,tx:-450,ty:-183},W=1664,H=936;
 const sx=x=>(x*SWING.sx+SWING.tx)/W*100,sy=y=>(y/100*H*SWING.sy+SWING.ty)/H*100;
 const ex=x=>(x*SEE.sx+SEE.tx)/W*100,ey=y=>(y/100*H*SEE.sy+SEE.ty)/H*100;
 const layout=[
  {scene:'playground',hotspots:{sand:[49.28,68.38,45.67,26.28]},floor:[[0,100,72]],seats:[{x:sx(155),y:sy(66.3),ride:'swing'},{x:sx(285),y:sy(66.3),ride:'swing'}],props:{u_bucket:[71,76],u_ball:[44,88],u_hoop:[12,91],u_chalk:[86,89]},effects:{sand:[72,79]},spawn:[[22,91],[43,92],[60,90],[84,91]],beds:[],desks:[]},
  {scene:'playground',hotspots:{},floor:[[0,100,73]],seats:[{x:ex(1331),y:ey(67.8),ride:'seesawL'},{x:ex(1594),y:ey(67),ride:'seesawR'}],props:{u_hoop:[82,89],u_ball:[58,91],u_chalk:[30,90]},effects:{},slide:{rect:[19.5,38.5,31.5,56.5],entry:[27.8,50.5],mid:[34.2,68.1],bottom:[43.8,77.4],exit:[44.5,88.8]},spawn:[[20,92],[44,94],[62,92],[85,91]],beds:[],desks:[]}
 ];
 let stage=null,sceneSave=null,current=0,enabled=false,nav=null,drag=null,transition=0,epoch=0,onChange=null,canChange=null,handlers=null,timer=0;
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 const toFull=x=>31.25+.375*Number(x),toNative=x=>(Number(x)-31.25)/.375;
 const index=item=>item?.pgPage===1?1:0;
 function prepare(sc){
  clear();if(!sc||!Array.isArray(sc.chars)||!Array.isArray(sc.props))return false;sceneSave=sc;enabled=true;
  if(sc.pgLayoutV2===3){
   // Minor final seat shift; all other placements remain untouched.
   const prev=[{x:(1331*1.15-450)/W*100,y:67.8*1.15-220/H*100},{x:(1594*1.15-450)/W*100,y:67*1.15-220/H*100}];
   for(const a of sc.chars){if(index(a)!==1||a.pose!=='sit')continue;const i=prev.findIndex(t=>Math.hypot(t.x-toFull(a.x),t.y-a.y)<5);if(i>=0){const t=layout[1].seats[i];a.x=toNative(t.x);a.y=t.y}}sc.pgLayoutV2=4;
  }else if(sc.pgLayoutV2===2){
   // Only occupied seesaw seats from the preceding review need relocation; page 1 remains untouched.
   const prev=[{x:(1331*1.32-748)/W*100,y:67.8*1.32-102/H*100},{x:(1594*1.32-748)/W*100,y:67*1.32-102/H*100}];
   for(const a of sc.chars){if(index(a)!==1||a.pose!=='sit')continue;const i=prev.findIndex(t=>Math.hypot(t.x-toFull(a.x),t.y-a.y)<5);if(i>=0){const t=layout[1].seats[i];a.x=toNative(t.x);a.y=t.y}}sc.pgLayoutV2=4;
  }else if(sc.pgLayoutV2===1){
   // Earlier unpublished two-page candidate: preserve placements, remap occupied seats exactly once.
   const prev=[[{x:(155*1.4+160)/W*100,y:66.3*1.12-60/H*100},{x:(285*1.4+160)/W*100,y:66.3*1.12-60/H*100}],[{x:(1331*1.4-876)/W*100,y:67.8},{x:(1594*1.4-876)/W*100,y:67}]];
   for(const a of sc.chars){if(a.pose!=='sit')continue;const pg=index(a),x=toFull(a.x),y=a.y;const ix=prev[pg].findIndex(t=>Math.hypot(t.x-x,t.y-y)<5);if(ix>=0){const t=layout[pg].seats[ix];a.x=toNative(t.x);a.y=t.y}}sc.pgLayoutV2=4;
  }else if(sc.pgLayoutV2!==4){
   // Preserve each existing actor/prop and its UID. Old ride seats remap to exact relocated seats.
   const old=[{x:9.4,y:66.3,p:0,k:0},{x:17.2,y:66.3,p:0,k:1},{x:80,y:67.8,p:1,k:0},{x:95.3,y:67,p:1,k:1}];
   for(const a of sc.chars){
    const x=Number.isFinite(a.x)?toFull(a.x):45,y=Number.isFinite(a.y)?a.y:90;
    const seat=a.pose==='sit'?old.reduce((best,t)=>Math.hypot(t.x-x,t.y-y)<Math.hypot(best.x-x,best.y-y)?t:best,old[0]):null;
    if(seat&&Math.hypot(seat.x-x,seat.y-y)<6){const s=layout[seat.p].seats[seat.k];a.pgPage=seat.p;a.x=toNative(s.x);a.y=s.y}
    else{a.pgPage=x>=50?1:0;a.x=toNative(clamp((x-(a.pgPage?50:0))*2,9,91));a.y=clamp(y,layout[a.pgPage].floor[0][2],95);if(a.pose==='sit')a.pose='stand'}
   }
   const actors=new Map(sc.chars.map(a=>[a.uid,a]));
   for(const a of sc.props){const owner=actors.get(a.heldBy);if(owner){a.pgPage=owner.pgPage;a.x=owner.x;a.y=owner.y;continue}const x=Number.isFinite(a.x)?toFull(a.x):50;
    a.pgPage=a.id==='u_bucket'?0:x>=50?1:0;a.x=toNative(clamp((x-(a.pgPage?50:0))*2,6,94));if(a.id==='u_bucket'){a.x=toNative(71);a.y=76}}
   sc.pgLayoutV2=4;sc.pgView=0;
  }
  current=sc.pgView===1?1:0;return true;
 }
 function clear(){
  ++epoch;clearTimeout(timer);timer=0;transition=0;drag=null;
  if(stage&&handlers){for(const [type,fn] of Object.entries(handlers))stage.removeEventListener(type,fn);stage.removeAttribute('data-pg-page');stage.removeAttribute('data-pg-transition');stage.classList.remove('pgDragging');stage.style.removeProperty('--pg-pan-drag')}
  nav?.remove();stage=null;nav=null;handlers=null;sceneSave=null;enabled=false;onChange=canChange=null;
 }
 function assign(a){if(enabled&&a&&!Number.isInteger(a.pgPage))a.pgPage=current;return a}
 function show(a,scene){return scene!=='playground'||!enabled||index(a)===current}
 function geometry(p=current){return layout[p===1?1:0]}
 function seatPositions(p=current){return geometry(p).seats.map(s=>({...s,x:toNative(s.x)}))}
 function setNav(){if(!nav)return;nav.querySelector('[data-pg-prev]').disabled=current===0;nav.querySelector('[data-pg-next]').disabled=current===1;[...nav.querySelectorAll('[data-pg-dot]')].forEach((b,i)=>b.setAttribute('aria-current',i===current?'page':'false'))}
 function go(p){
  p=clamp(Number(p)||0,0,1);if(!enabled||!stage||p===current||transition||!canChange?.())return false;
  const tok=++epoch;transition=1;drag=null;stage.classList.remove('pgDragging');stage.dataset.pgTransition='1';stage.style.setProperty('--pg-pan-drag','0px');current=p;stage.dataset.pgPage=String(p);if(sceneSave)sceneSave.pgView=p;setNav();
  timer=setTimeout(()=>{if(tok!==epoch||!stage?.isConnected)return;onChange?.(current);stage.removeAttribute('data-pg-transition');transition=0},340);return true
 }
 function mount(st,cb,can){
  if(!enabled||!st)return false;
  if(stage===st&&nav?.isConnected){onChange=cb;canChange=can;return true}
  stage=st;onChange=cb;canChange=can;stage.dataset.pgPage=String(current);stage.style.setProperty('--pg-pan-drag','0px');
  nav=document.createElement('nav');nav.className='pgPageNav';nav.setAttribute('aria-label','놀이터 화면');
  function button(text,kind,label,fn){const b=document.createElement('button');b.type='button';b.dataset[kind]='1';b.textContent=text;b.setAttribute('aria-label',label);b.addEventListener('pointerdown',e=>e.stopPropagation());b.addEventListener('click',e=>{e.stopPropagation();fn()});return b}
  nav.append(button('\u2039','pgPrev','이전 놀이터 화면',()=>go(current-1)),button('\u203a','pgNext','다음 놀이터 화면',()=>go(current+1)));
  const dots=document.createElement('div');dots.className='pgPageDots';for(let i=0;i<2;i++)dots.append(button('','pgDot',i?'미끄럼틀과 시소':'그네와 모래놀이',()=>go(i)));nav.append(dots);stage.append(nav);setNav();
  const down=e=>{if(!e.isPrimary||e.button!==0||transition||!canChange?.()||e.target.closest('button,.wHot,.wChar,.wProp,.wFurn,.pgPageNav'))return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false}};
  const move=e=>{if(!drag||e.pointerId!==drag.id)return;let dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!drag.moved&&Math.abs(dx)>12&&Math.abs(dx)>Math.abs(dy)*1.25){drag.moved=true;stage.classList.add('pgDragging');try{stage.setPointerCapture(e.pointerId)}catch(_){}}if(!drag.moved)return;e.preventDefault();e.stopPropagation();let edge=current===0&&dx>0||current===1&&dx<0;stage.style.setProperty('--pg-pan-drag',(edge?dx*.18:clamp(dx,-stage.clientWidth,stage.clientWidth))+'px')};
  const end=e=>{if(!drag||e.pointerId!==drag.id)return;const d=drag;drag=null;stage.classList.remove('pgDragging');try{stage.releasePointerCapture(e.pointerId)}catch(_){}if(d.moved){const delta=e.clientX-d.x;const advance=e.type==='pointerup'&&Math.abs(delta)>Math.max(38,stage.clientWidth*.075);if(advance&&go(current+(delta<0?1:-1)))return;stage.style.setProperty('--pg-pan-drag','0px')}};
  handlers={pointerdown:down,pointermove:move,pointerup:end,pointercancel:end};for(const [type,fn] of Object.entries(handlers))stage.addEventListener(type,fn,{passive:false});return true;
 }
 return {prepare,clear,mount,go,assign,show,geometry,seatPositions,index,page:()=>current,active:()=>enabled,busy:()=>!!transition,SWING,SEE};
})();
