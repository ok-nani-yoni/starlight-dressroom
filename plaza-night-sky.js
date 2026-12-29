'use strict';
/* STAR_PLAZA_NIGHT_SKY_V1
   Independent decorative night layers; local clock, not astronomical ephemeris.
   They share the existing plaza coordinate system and sit behind clouds/buildings. */
const PlazaNightSky=(()=>{
 const START=19*60*60, END=30*60*60, STEP_MS=15000;
 let timer=0;
 function progress(date=new Date()){
  let t=date.getHours()*3600+date.getMinutes()*60+date.getSeconds()+date.getMilliseconds()/1000;
  if(t<6*3600)t+=24*3600;
  return t>=START&&t<END?(t-START)/(END-START):null;
 }
 function position(kind,p){
  const x=12+76*p;
  // Subtle high arc, crossing midnight without jumping. Horizon is below the sky layer.
  const y=(kind==='portrait'?21:17.5)-(kind==='portrait'?12:10)*Math.sin(Math.PI*p);
  return {x,y};
 }
 function setMoon(layer,date=new Date(),immediate=false){
  const p=progress(date);layer.hidden=p===null;if(p===null)return;
  const q=position(layer.dataset.skyKind,p),moon=layer.querySelector('.plazaMoon');
  if(!moon)return;
  moon.style.setProperty('--moon-x',q.x.toFixed(5)+'%');
  moon.style.setProperty('--moon-y',q.y.toFixed(5)+'%');
  if(immediate){moon.classList.add('moonImmediate');requestAnimationFrame(()=>requestAnimationFrame(()=>moon.classList.remove('moonImmediate')))}
 }
 function update(immediate=false){
  const layers=document.querySelectorAll('.plazaNightSky');
  if(!layers.length){if(timer){clearInterval(timer);timer=0;}return;}
  const date=new Date();for(const layer of layers)setMoon(layer,date,immediate);
 }
 function schedule(){if(!timer)timer=setInterval(()=>update(),STEP_MS)}
 function random(seed){
  let n=seed>>>0;
  return ()=>{n=(Math.imul(1664525,n)+1013904223)>>>0;return n/4294967296;}
 }
 function make(kind){
  const layer=document.createElement('div');layer.className='plazaObject plazaNightSky';layer.dataset.layer='celestial';layer.dataset.group='celestial';layer.dataset.skyKind=kind;layer.setAttribute('aria-hidden','true');
  const field=document.createElement('div');field.className='plazaStarField';
  const r=random(kind==='portrait'?426082:192807);
  // A jittered grid provides an organic, evenly spaced field. The bottom row can be
  // naturally occluded by the original opaque mountain silhouette.
  const cols=kind==='portrait'?7:11, rows=4, count=cols*rows;
  for(let i=0;i<count;i++){
   const star=document.createElement('span');star.className='plazaStar'+(i%7===3?' plazaStarRay':'');
   const col=i%cols,row=Math.floor(i/cols);
   const x=3+(col+.18+r()*.67)*(94/cols);
   const y=2+(row+.16+r()*.69)*((kind==='portrait'?27:25)/rows);
   const size=kind==='portrait'?(0.22+r()*.25):(0.12+r()*.15);
   const ray=i%7===3;
   Object.assign(star.style,{left:x.toFixed(2)+'%',top:y.toFixed(2)+'%',width:(size*(ray?1.9:1)).toFixed(3)+'%',animationDuration:(3.3+r()*4.1).toFixed(2)+'s',animationDelay:(-r()*8).toFixed(2)+'s'});
   star.style.setProperty('--star-min',(0.19+r()*.2).toFixed(2));star.style.setProperty('--star-max',(0.55+r()*.37).toFixed(2));star.style.setProperty('--star-static',(0.49+r()*.20).toFixed(2));
   field.appendChild(star);
  }
  layer.appendChild(field);
  const moon=document.createElement('div');moon.className='plazaMoon';
  const halo=document.createElement('span');halo.className='plazaMoonHalo';moon.appendChild(halo);
  const disc=document.createElement('span');disc.className='plazaMoonDisc';
  // Gentle low-contrast mottling so it belongs to the illustrated scene, not a flat emoji.
  for(const [x,y,s] of [[30,28,17],[54,42,22],[26,62,13],[68,68,10],[70,23,9]]){
   const c=document.createElement('i');c.className='plazaMoonMottle';Object.assign(c.style,{left:x+'%',top:y+'%',width:s+'%'});disc.appendChild(c);
  }
  moon.appendChild(disc);layer.appendChild(moon);
  setMoon(layer,new Date(),true);schedule();return layer;
 }
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)update(true)});
 window.addEventListener('pageshow',()=>update(true));
 return Object.freeze({make});
})();
