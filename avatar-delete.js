'use strict';
/* Slot deletion cleans only that identity and its placements. Ownership is account-wide. */
window.AvatarDelete=(()=>{
 const copy=o=>JSON.parse(JSON.stringify(o)), clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
 function cleanScene(sc,id,canon){
  if(!sc||typeof sc!=='object')return;
  const removed=(Array.isArray(sc.chars)?sc.chars:[]).filter(c=>c&&canon(c.id)===id);
  const links=new Map();for(const c of removed){if(c.uid!=null)links.set(c.uid,c);links.set(c.id,c)}
  if(Array.isArray(sc.chars))sc.chars=sc.chars.filter(c=>!c||canon(c.id)!==id);
  if(Array.isArray(sc.props))for(const p of sc.props){
   if(!p||p.heldBy==null)continue;const holder=links.get(p.heldBy)||(canon(p.heldBy)===id?removed[0]:null);
   if(!holder&&canon(p.heldBy)!==id)continue;
   p.heldBy=null;p.x=clamp(Number.isFinite(holder?.x)?holder.x+6:50,8,92);p.y=clamp(Number.isFinite(holder?.y)?holder.y:86,84,95);
  }
  for(const k of ['spaTowels','danceUniforms'])if(sc[k]&&typeof sc[k]==='object')for(const key of Object.keys(sc[k]))if(canon(key)===id)delete sc[k][key];
  if(sc.spaBaths&&typeof sc.spaBaths==='object')for(const key of Object.keys(sc.spaBaths))if(links.has(key)||canon(key)===id)delete sc.spaBaths[key];
  const d=sc.venueDressingV1;if(d&&typeof d==='object')for(const kind of ['worn','outfits','restored']){
   if(!d[kind]||typeof d[kind]!=='object')continue;for(const key of Object.keys(d[kind]))if(canon(key)===id||canon(d[kind][key]?.owner)===id)delete d[kind][key];
  }
 }
 function remove(state,index,{ids,capacity,defaults,canon,persist}){
  const id=ids[index];if(!id||index<0||index>=capacity||!state.commonAvatars?.[id]?.created)return false;
  const before={world:state.world,commonAvatars:state.commonAvatars,cur:state.cur};
  try{
   const world=copy(state.world);for(const sc of Object.values(world.scenes||{}))cleanScene(sc,id,canon);
   for(const v of Object.values(world.playVenuesV1||{}))for(const sc of Object.values(v?.pages||{}))cleanScene(sc,id,canon);
   const slots={...state.commonAvatars,[id]:{...defaults(index),name:'',created:false}};
   state.world=world;state.commonAvatars=slots;
   if(state.cur===index||!slots[ids[state.cur]]?.created){const next=ids.slice(0,capacity).findIndex(k=>slots[k]?.created);state.cur=Math.max(0,next)}
   if(!persist())throw Error('save failed');return true;
  }catch(e){Object.assign(state,before);return false;}
 }
 return {remove}
})();
