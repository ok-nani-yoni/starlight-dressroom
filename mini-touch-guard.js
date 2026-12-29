/* STAR_MINI_TOUCH_GUARD_V1. Physical pointer lifecycle only; no gameplay/reward logic. */
(()=>{'use strict';
const scope='#gameHub,#knowledgeQuiz,#mj,#pz';
let press=null,release=null,settling=false;
const target=e=>{const n=e?.closest?.('button,[role=button]');return n&&n.closest(scope)?n:null;};
const hit=(x,y)=>target(document.elementFromPoint(x,y));
const rect=n=>n.getBoundingClientRect();
const same=(a,b)=>['left','top','width','height'].every(k=>Math.abs(a[k]-b[k])<=1);
const reject=()=>{press=null;release=null;};
const active=n=>n?.isConnected&&!n.disabled&&!n.closest('[hidden]')&&getComputedStyle(n).visibility!=='hidden';
document.addEventListener('pointerdown',e=>{
 if(e.isPrimary===false){reject();return;}
 const n=target(e.target);if(!n){reject();return;}
 reject();if(settling||e.button!==0||!active(n)||hit(e.clientX,e.clientY)!==n)return;
 press={n,id:e.pointerId,x:e.clientX,y:e.clientY,r:rect(n)};
},true);
document.addEventListener('pointermove',e=>{
 if(press&&press.id===e.pointerId&&(Math.hypot(e.clientX-press.x,e.clientY-press.y)>12||!same(press.r,rect(press.n))))reject();
},true);
document.addEventListener('pointerup',e=>{
 if(!press||press.id!==e.pointerId)return;
 const p=press;press=null;
 if(!settling&&active(p.n)&&same(p.r,rect(p.n))&&Math.hypot(e.clientX-p.x,e.clientY-p.y)<=12&&hit(e.clientX,e.clientY)===p.n)release={n:p.n,id:p.id,time:performance.now(),x:e.clientX,y:e.clientY};
 else release=null;
},true);
document.addEventListener('pointercancel',reject,true);
window.addEventListener('blur',reject);
window.addEventListener('resize',reject,true);
window.addEventListener('starframegeometrychange',()=>{settling=false;reject();});
window.addEventListener('starframegeometrypending',()=>{settling=true;reject();});
window.addEventListener('starframegeometrysettled',()=>{settling=false;reject();});
window.visualViewport?.addEventListener('resize',reject,{passive:true});
window.visualViewport?.addEventListener('scroll',reject,{passive:true});
document.addEventListener('scroll',e=>{if(e.target?.closest?.(scope)||e.target===document)reject();},true);
document.addEventListener('visibilitychange',reject);
document.addEventListener('click',e=>{
 const n=target(e.target);if(!n)return;
 // Keyboard/assistive and explicit programmatic activation retain their original semantics.
 if(!e.isTrusted||e.detail===0&&!e.pointerType)return;
 const p=release;release=null;
 if(!settling&&p&&p.n===n&&active(n)&&performance.now()-p.time<900&&hit(e.clientX,e.clientY)===n&&Math.hypot(e.clientX-p.x,e.clientY-p.y)<=12)return;
 e.preventDefault();e.stopImmediatePropagation();
},true);
})();
