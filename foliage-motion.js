'use strict';
const FoliageMotion=(()=>{
 const names={
  '/district-mid-shared/fir.webp':'mid-fir',
  '/district-mid-shared/tree.webp':'mid-tree',
  '/district-mid-shared/flowerTree.webp':'mid-flowerTree',
  '/district-mid-shared/flowerBush.webp':'mid-flowerBush',
  '/district-mid-shared/planter.webp':'mid-planter',

  '/plaza-layered/winter-day/layers/tree.webp':'plaza-tree',
  '/plaza-layered/winter-day/layers/fir.webp':'plaza-fir',
  '/plaza-layered/winter-day/layers/planter.webp':'plaza-planter',
  '/district-layered/winter-petal/layers/flowerTree.webp':'petal-tree',
  '/district-layered/winter-petal/layers/flowerBush.webp':'petal-bush',
  '/wind-district/winter/layers/tree.webp':'wind-tree',
  '/wind-district/winter/layers/fir.webp':'plaza-fir',
  '/wind-district/winter/layers/planter.webp':'plaza-planter'
 };
 const ready=new Map();
 const blank='data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 function preload(url){if(!ready.has(url))ready.set(url,new Promise(ok=>{const i=new Image();i.onload=()=>ok(true);i.onerror=()=>ok(false);i.src=url}));return ready.get(url)}
 function attach(im){
  if(!im||reduced.matches||im.dataset.foliageType)return;
  const url=new URL(im.src,location.href),key=Object.keys(names).find(k=>url.pathname.endsWith(k));if(!key)return;
  const type=names[key],atlas=type.startsWith('mid-')?'assets/district-mid-shared/foliage-'+type.slice(4)+'.webp':'assets/foliage/'+type+'.webp';
  // Distinct phases per independently placed part: identical trees never rock in lockstep.
  const layer=im.dataset.layer||im.dataset.id||type;
  let hash=2166136261;for(const c of layer+'|'+type){hash=Math.imul(hash^c.charCodeAt(0),16777619)>>>0}
  const period=5.7+(hash%290)/100,phase=-((hash>>>9)%1000)/1000*period;
  const original=im.src;
  preload(atlas).then(ok=>{
   if(!ok||im.src!==original||reduced.matches)return;
   im.dataset.foliageType=type;im.dataset.originalSrc=original;im.dataset.foliageFrames='5';
   im.style.backgroundImage='url("'+atlas+'")';im.style.setProperty('--foliage-period',period.toFixed(2)+'s');im.style.setProperty('--foliage-phase',phase.toFixed(3)+'s');
   im.classList.add('foliageFrames');im.src=blank;
  })
 }
 return {attach};
})();
