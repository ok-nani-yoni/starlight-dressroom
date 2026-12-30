'use strict';
/* Active zoo enclosures. All art stays independent: front rails, receding
   side rails, tree, seven animals, gait/eating frames. Ground path remains
   walkable and all scenery is pointer-transparent for actual animal feeding. */
const ZooActivity=(()=>{
 const assets='assets/zoo-active/';
 const profiles={
  panda:{left:14,right:36,y:61,depth:1.1,speed:2.6,stride:3.2,start:100,first:2000,behavior:'bamboo'},
  giraffe:{left:62,right:80.5,y:60.8,depth:1.0,speed:2.15,stride:3.25,start:550,first:2400,behavior:'browse'},
  elephant:{left:13,right:37,y:61.2,depth:.9,speed:1.85,stride:2.8,start:650,first:2700,behavior:'trunk'},
  lion:{left:62,right:88,y:60.8,depth:1.1,speed:3.15,stride:3.6,start:320,first:2000,behavior:'nap'},
  monkey:{left:12.5,right:24,y:62.3,depth:1.1,speed:3.0,stride:1.6,start:580,first:1900,behavior:'groom'},
  monkey2:{hanging:true},
  monkey3:{left:37,right:43,y:57.2,depth:.85,speed:2.7,stride:1.6,start:1000,first:3000,behavior:'groom'},
  crocodile:{croc:true}
 };
 const acts={
  bamboo:{seq:[0,1,2,1,2,3],ms:640},
  browse:{seq:[0,1,2,2,3,0],ms:580},
  trunk:{seq:[0,1,2,3,2,0],ms:500},
  nap:{seq:[0,1,2,2,2,3,1],ms:750},
  groom:{seq:[0,1,1,2,1,3],ms:620}
 };
 const pens=[
  [{x:2,w:48,name:'판다'},{x:51,w:48,name:'기린'}],
  [{x:2,w:48,name:'코끼리'},{x:51,w:48,name:'사자'}],
  [{x:2,w:48,name:'원숭이 놀이터'},{x:51,w:48,name:'악어 연못'}]
 ];
 const ground=67, back=44;
 const el=(tag,cl)=>{const n=document.createElement(tag);n.className=cl;return n};
 const img=(name,cl)=>{const n=el('img',cl);n.src=assets+name+'.webp';n.alt='';n.draggable=false;return n};
 const states=new Map();let root=null,raf=0,last=0;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 function mountPens(panel,index,season){
  panel.dataset.zooActivity='1';
  const snowy=season==='winter',suffix=snowy?'winter':'warm';
  // Each pen is defined by its own two perspective side rails and the
  // front sections that sit in front of the animal; all images separate.
  for(const p of pens[index]){
   const sideL=img('side-'+suffix,'zoo-pen-side zoo-pen-left'),sideR=img('side-'+suffix,'zoo-pen-side zoo-pen-right');
   for(const side of [sideL,sideR]){side.style.top=back+'%';side.style.height=(ground-back)+'%';side.style.width='7.2%';side.style.left=(side===sideL?p.x:p.x+p.w-7.2)+'%';panel.append(side)}
   const front=el('div','zoo-pen-front');front.style.cssText='left:'+p.x+'%;width:'+p.w+'%;top:'+(ground-7.8)+'%;height:7.8%;';front.dataset.pen=p.name;
   const sections=p.w>40?3:2;for(let j=0;j<sections;j++)front.append(img('rail-'+suffix,'zoo-pen-rail'));
   const label=el('span','zoo-pen-name');label.textContent=p.name;front.append(label);panel.append(front)
  }
  const fixture=(name,x,y,w,h)=>{const n=img(name,'zoo-habitat-fixture');n.dataset.fixture=name;n.style.cssText='left:'+x+'%;top:'+y+'%;width:'+w+'%;height:'+h+'%;';panel.append(n)};
  if(index===0){fixture('bamboo-cluster',9,57,15,31);fixture('browse-feeder',89.5,59,20,46)}
  if(index===1){fixture('lion-rocks',92,59,10,11)}
  if(index===2){const tree=img('monkey-tree-'+season,'zoo-monkey-tree');tree.dataset.treeSeason=season;tree.style.cssText='left:14%;top:18%;width:32%;height:40%;';panel.append(tree);fixture('monkey-log',39,56,15,12);fixture('croc-water',82.5,65.2,34.5,19.2);fixture('croc-bank',61.7,63.9,24,14);fixture('croc-rim',83,65.8,32,8)}

 }
 function add(b,a){
  const cfg=profiles[a.id];if(!cfg)return;if(cfg.croc){addCroc(b,a);return}
  const stack=b.querySelector('.zoo-art-stack'),prefix=a.sprite||a.id;
  const count=cfg.hanging?2:prefix==='monkey'?2:4;
  const frames=Array.from({length:count},(_,i)=>img(cfg.hanging?'monkey-hang-'+i:prefix+'-walk-'+i,'zoo-active-frame'));
  frames.forEach(n=>stack.append(n));
  const pos=cfg.hanging?{x:35,y:34}:{x:Math.max(cfg.left,Math.min(cfg.right,a.x)),y:cfg.y};
  const state={b,a,cfg,frames,behaviorFrames:[],behaviorLoaded:0,behaviorFailed:false,behaving:false,behaviorIndex:-1,nextBehavior:0,loaded:0,failed:false,x:pos.x,y:pos.y,dir:1,target:cfg.right,startY:pos.y,goalY:pos.y,distance:0,until:0,walking:false,phase:-1,frame:null,initialized:false};
  for(const f of frames){
   f.addEventListener('load',()=>{state.loaded++;if(state.loaded===count){b.dataset.zooGaitReady='1';if(cfg.hanging)hangFrame(state,0)}});
   f.addEventListener('error',()=>{state.failed=true;for(const q of frames)q.remove();if(cfg.hanging){b.classList.remove('zoo-hanging');b.style.setProperty('--x',a.x+'%');b.style.setProperty('--y',a.y+'%')}})
  }
  if(cfg.behavior){
   state.behaviorFrames=Array.from({length:4},(_,i)=>img(prefix+'-behavior-'+i,'zoo-behavior-frame'));
   for(const f of state.behaviorFrames){f.addEventListener('load',()=>{state.behaviorLoaded++;if(state.behaviorLoaded===state.behaviorFrames.length)b.dataset.zooBehaviorReady='1'});f.addEventListener('error',()=>{state.behaviorFailed=true;for(const q of state.behaviorFrames)q.remove()});stack.append(f)}
  }
  b.style.setProperty('--x',pos.x+'%');b.style.setProperty('--y',pos.y+'%');if(cfg.hanging)b.classList.add('zoo-hanging');if(a.id==='monkey3')b.style.setProperty('--w','8.8%');
  states.set(a.id,state)
 }
 function addCroc(b,a){
  const stack=b.querySelector('.zoo-art-stack'),names=[...Array.from({length:4},(_,i)=>'crocodile-walk-'+i),'crocodile-bask-0','crocodile-bask-1','crocodile-swim-0','crocodile-swim-1'];
  const frames=names.map(n=>img(n,'zoo-croc-frame')),s={b,a,cfg:profiles.crocodile,frames,loaded:0,failed:false,mode:'bask',phase:0,elapsed:0,baskDuration:3.6,ready:false,frame:-1};
  for(const f of frames){f.addEventListener('load',()=>{s.loaded++;if(s.loaded===frames.length){s.ready=true;b.dataset.zooGaitReady='1';b.dataset.zooBehaviorReady='1';crocFrame(s,4)}});f.addEventListener('error',()=>{s.failed=true;frames.forEach(x=>x.remove())});stack.append(f)}
  for(let i=0;i<2;i++){const ripple=el('span','zoo-croc-ripple');ripple.style.setProperty('--ripple-delay',(-i*.8)+'s');b.append(ripple)}
  b.classList.add('zoo-croc');b.style.setProperty('--x','63.5%');b.style.setProperty('--y','61.4%');b.style.setProperty('--w','23%');
  states.set(a.id,s)
 }
 function crocFrame(s,i){if(s.frame===i)return;s.frame=i;s.frames.forEach((f,j)=>f.toggleAttribute('data-croc-on',i===j));s.b.dataset.zooFrame=String(i)}
 function tickCroc(s,dt){
  if(!s.ready||s.failed)return;
  if(reduced.matches){crocFrame(s,4);return}
  if(s.b.classList.contains('zoo-fed')||s.b.classList.contains('zoo-react')||s.b.classList.contains('zoo-food-hover')){if(!s.b.classList.contains('zoo-croc-swimming'))crocFrame(s,5);return}
  s.elapsed+=dt;const durations=[s.baskDuration,2.9,4.2,1.8,4.2,2.9];
  if(s.elapsed>=durations[s.phase]){s.elapsed=0;s.phase=(s.phase+1)%durations.length;if(s.phase===0)s.baskDuration=4.5+Math.random()*3}
  const q=Math.min(1,s.elapsed/durations[s.phase]),lerp=(a,b)=>a+(b-a)*q;let x=63.5,y=61.4,frame=4,dir=1,swimming=false,mode='bask';
  if(s.phase===0){frame=s.elapsed>.7&&s.elapsed<2.5?5:4}
  else if(s.phase===1){mode='walk';x=lerp(63.5,73.5);y=lerp(61.4,59.8);frame=Math.floor(s.elapsed*3.5)%4}
  else if(s.phase===2){mode='swim';swimming=true;x=lerp(73.5,88);y=lerp(59.8,57.6);frame=6+Math.floor(s.elapsed*3)%2}
  else if(s.phase===3){mode='float';swimming=true;x=88;y=57.6+Math.sin(s.elapsed*2.5)*.25;frame=6+Math.floor(s.elapsed*1.5)%2}
  else if(s.phase===4){mode='swim';swimming=true;dir=-1;x=lerp(88,73.5);y=lerp(57.6,59.8);frame=6+Math.floor(s.elapsed*3)%2}
  else{mode='walk';dir=-1;x=lerp(73.5,63.5);y=lerp(59.8,61.4);frame=Math.floor(s.elapsed*3.5)%4}
  s.b.classList.add('zoo-croc-ready');s.b.classList.toggle('zoo-croc-swimming',swimming);s.b.classList.toggle('zoo-face-left',dir<0);s.b.dataset.zooCrocMode=mode;
  s.b.dataset.zooBehavior=swimming?mode:mode==='bask'?'bask':'walk';s.b.style.setProperty('--x',x.toFixed(3)+'%');s.b.style.setProperty('--y',y.toFixed(3)+'%');crocFrame(s,frame)
 }
 function setFrame(state,i){if(state.frame===i)return;state.frames.forEach((f,j)=>f.toggleAttribute('data-pose-on',i===j));state.frame=i;state.b.dataset.zooFrame=String(i)}
 function hangFrame(s,t){if(s.failed||s.loaded!==s.frames.length)return;
  const panel=s.b.closest('.zoo-page'),tree=panel?.querySelector('.zoo-monkey-tree');
  if(tree?.complete&&tree.naturalWidth&&panel.clientWidth&&panel.clientHeight){
   const size=panel.clientWidth+'x'+panel.clientHeight;
   if(s.anchorSize!==size){const r=panel.getBoundingClientRect(),q=tree.getBoundingClientRect(),k=Math.min(q.width/tree.naturalWidth,q.height/tree.naturalHeight),iw=tree.naturalWidth*k,ih=tree.naturalHeight*k;
    // Anchor measured on the visible long branch, around the midspan, not the image box.
    const u=.58,v=tree.dataset.treeSeason==='winter'?.53:.52;
    const x=(q.left+(q.width-iw)/2+u*iw-r.left)/r.width*100,y=(q.bottom-ih+v*ih-r.top)/r.height*100;
    s.b.style.setProperty('--x',x.toFixed(3)+'%');s.b.style.setProperty('--y',y.toFixed(3)+'%');s.anchorSize=size;
   }
  }s.b.classList.add('zoo-hanging-ready');const phase=reduced.matches?0:Math.floor(t/560)%2;setFrame(s,phase);s.b.style.setProperty('--hang-angle',(reduced.matches?0:Math.sin(t/900)*5.3)+'deg')}
 function behaviorFrame(s,index){if(s.behaviorIndex===index)return;s.behaviorFrames.forEach((f,i)=>f.toggleAttribute('data-behavior-on',index===i));s.behaviorIndex=index;s.b.dataset.zooBehaviorFrame=String(index)}
 function startBehavior(s,now){s.behaving=true;s.b.classList.add('zoo-activity-behavior');s.b.dataset.zooBehavior=s.cfg.behavior;s.behaviorStart=now;behaviorFrame(s,0);if(s.cfg.behavior==='browse')s.b.classList.remove('zoo-face-left')}
 function endBehavior(s,now){s.behaving=false;s.b.classList.remove('zoo-activity-behavior');delete s.b.dataset.zooBehavior;behaviorFrame(s,-1);s.nextBehavior=now+15000+Math.random()*13000;s.until=now+500+Math.random()*800}
 function idle(s,now){s.walking=false;s.b.classList.remove('zoo-activity-walk');setFrame(s,-1);s.until=now+500+((Math.abs(s.x*100)%1100)|0)}
 function tick(now){
  if(!root?.isConnected){stop();return}
  const dt=last?Math.min(.08,(now-last)/1000):0;last=now;
  for(const s of states.values()){
   const panel=s.b.closest('.zoo-page');if(panel?.inert||document.hidden)continue;
   if(s.cfg.croc){tickCroc(s,dt);continue}
   if(s.cfg.hanging){hangFrame(s,now);continue}
   if(s.failed||s.loaded!==s.frames.length||reduced.matches)continue;
   if(!s.initialized){s.initialized=true;s.until=now+s.cfg.start;s.nextBehavior=now+s.cfg.first+Math.random()*350}
   if(s.b.classList.contains('zoo-fed')||s.b.classList.contains('zoo-react')){if(s.walking)idle(s,now);if(s.behaving)endBehavior(s,now);continue}
   if(s.b.classList.contains('zoo-food-hover'))continue; // hold still while the child feeds
   const c=s.cfg;
   if(s.behaving){const act=acts[c.behavior],index=Math.floor((now-s.behaviorStart)/act.ms);if(index>=act.seq.length)endBehavior(s,now);else behaviorFrame(s,act.seq[index]);continue}
   if(!s.walking){const canAct=!s.behaviorFailed&&s.behaviorLoaded===s.behaviorFrames.length&&s.behaviorLoaded>0&&now>=s.nextBehavior&&(c.behavior!=='browse'||s.x>=c.right-.3);if(canAct){startBehavior(s,now);continue}if(now<s.until)continue;s.dir=s.x>=c.right-.1?-1:s.x<=c.left+.1?1:s.dir;s.target=s.dir>0?c.right:c.left;s.startX=s.x;s.startY=s.y;s.goalY=c.y+(s.dir<0?-c.depth:c.depth*.35);s.distance=0;s.walking=true;s.b.classList.add('zoo-activity-walk');s.b.classList.toggle('zoo-face-left',s.dir<0);setFrame(s,0)}
   const d=Math.min(Math.abs(s.target-s.x),c.speed*dt),next=s.x+s.dir*d;s.distance+=d;
   const progress=Math.min(1,Math.abs(next-s.startX)/Math.max(.01,Math.abs(s.target-s.startX)));s.x=next;s.y=s.startY+(s.goalY-s.startY)*progress;
   setFrame(s,Math.floor(s.distance/c.stride*s.frames.length)%s.frames.length);
   s.b.style.setProperty('--x',s.x.toFixed(3)+'%');s.b.style.setProperty('--y',s.y.toFixed(3)+'%');
   if(Math.abs(s.target-s.x)<.025){s.x=s.target;s.dir*=-1;idle(s,now)}
  }
  raf=requestAnimationFrame(tick)
 }
 function start(host){root=host;last=0;cancelAnimationFrame(raf);raf=requestAnimationFrame(tick)}
 function stop(){cancelAnimationFrame(raf);raf=0;root=null;states.clear();last=0}
 return {mountPens,add,start,stop}
})();

/* Starlight Zoo v2: connected multi-panel scrollable landscape.
   New sections need only fill PAGES and independent asset paths.
   Zoo snack stock is saved; purchase and feeding are finite transactions. */
window.StarlightZoo=(()=>{
  const base='assets/zoo/';
  const animals=[
    {id:'panda',name:'판다',food:'대나무',foodIcon:'🎋',fact:'판다는 하루의 많은 시간을 대나무를 먹으며 보내요.',hello:'안녕! 대나무가 좋아요.',fed:'아삭아삭! 맛있어요!',x:24,y:64,w:18},
    {id:'giraffe',name:'기린',food:'나뭇잎',foodIcon:'🌿',fact:'기린은 긴 목으로 높은 나무의 잎도 먹을 수 있어요.',hello:'안녕! 높은 곳도 잘 보여요.',fed:'냠냠! 나뭇잎이 맛있어요!',x:73.2,y:64,w:21},
    {id:'elephant',name:'코끼리',food:'과일',foodIcon:'🍎',fact:'코끼리는 긴 코로 물을 마시고 물건도 집을 수 있어요.',hello:'안녕! 코로 인사할게요.',fed:'뿌우! 과일 고마워요!',x:24,y:64,w:21},
    {id:'lion',name:'사자',food:'고기',foodIcon:'🥩',fact:'사자는 가족끼리 무리를 지어 살기도 해요.',hello:'안녕! 나는 힘센 아기사자!',fed:'냠냠! 사육사 선생님 고마워요!',x:75.5,y:64,w:24},
    {id:'monkey',sprite:'monkey',name:'원숭이',food:'과일',foodIcon:'🍌',x:20,y:62,w:13.5},
    {id:'monkey2',sprite:'monkey',name:'원숭이',food:'과일',foodIcon:'🍌',x:35,y:54,w:11.5,quietLabel:true},
    {id:'monkey3',sprite:'monkey',name:'원숭이',food:'과일',foodIcon:'🍌',x:40,y:55,w:11.5,quietLabel:true},
    {id:'crocodile',name:'악어',food:'생선',foodIcon:'🐟',fact:'악어는 주로 물에서 꼬리로 헤엄치고 이따금 땅에서 몸을 데워요.',x:63.5,y:61.4,w:23}
  ];
  // Backdrop panels are adjoining views of the same zoo. Each animal belongs to
  // a coordinate in exactly one panel; no art changes are needed to add another panel.
  const PAGES=[
    {id:'meadow',name:'첫 번째 산책길',sign:true,animals:['panda','giraffe']},
    {id:'savanna',name:'두 번째 산책길',sign:false,animals:['elephant','lion']},
    {id:'forest',name:'세 번째 산책길',sign:false,animals:['monkey','monkey2','monkey3','crocodile']}
  ];
  let active=null, previousFocus=null, exitFn=null, selected='panda', reactionTimers=new Map(), visited=new Set(), page=0, remembered={}, swipe=null, blockedUntil=0;
  const el=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n};
  const art=(src,cls='')=>{const n=el('img',cls);n.src=src.startsWith('crocodile')?'assets/zoo-active/'+src+'.webp':base+src+'.webp';n.alt='';n.draggable=false;return n};
  const button=(text,cls,fn)=>{const b=el('button',cls,text);b.type='button';b.addEventListener('click',fn);return b};
  const spec=id=>animals.find(a=>a.id===id);
  const find=q=>active?.querySelector(q);
  function textAt(selector,txt){const n=find(selector);if(n)n.textContent=txt}
  const SNACK_COST=1, SNACK_MAX=999, FLOOR_MAX=12, FLOOR_KEY='zooLooseSnacksV2';
  const loose=()=>Array.isArray(S.world?.[FLOOR_KEY])?S.world[FLOOR_KEY]:[];
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  const snackUID=()=>Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,9);
  /* Two-page layout → three-page zoo layout. Spatial migration only. Keep all
     purchased snacks, ownership, physical props, character IDs and held items.
     Persist one marker so an update/reentry never re-transforms coordinates. */
  const ZOO_LAYOUT_KEY='zooHabitatLayout';
  function habitatSpot(p,x,y){
    x=clamp(Number.isFinite(+x)?+x:50,0,100);y=Number.isFinite(+y)?+y:89;
    const portion=(a,b,c,d)=>clamp(c+(x-a)/(b-a)*(d-c),8,92);
    if(+p===0){if(x<33.3)return {page:0,x:portion(0,33.3,8,49),y};if(x<66.6)return {page:0,x:portion(33.3,66.6,51,92),y};return {page:1,x:portion(66.6,100,8,49),y}}
    if(+p===1){if(x<50)return {page:1,x:portion(0,50,51,92),y};if(x<82)return {page:2,x:portion(50,82,8,49),y};return {page:2,x:portion(82,100,51,92),y}}
    return {page:+p,x,y}
  }
  function migrateZooLayout(){
    const w=S.world;if(!w||w[ZOO_LAYOUT_KEY]===3)return true;
    const oldLoose=w[FLOOR_KEY],venue=w.playVenuesV1?.zoo,oldPages=venue?.pages,oldVersion=w[ZOO_LAYOUT_KEY];
    try{
      const loose=Array.isArray(oldLoose)?oldLoose:[];
      const alreadyThree=loose.some(o=>Number(o.page)===2)||!!oldPages?.['2'];
      const place=(p,x,y)=>alreadyThree?{page:+p,x,y}:habitatSpot(p,x,y);
      if(Array.isArray(oldLoose))w[FLOOR_KEY]=loose.map(item=>{const spot=place(item.page,item.x,item.y);return {...item,page:spot.page,x:spot.x,y:spot.y}});
      if(oldPages&&typeof oldPages==='object'&&!Array.isArray(oldPages)){
        const next={};
        const pageFor=(p)=>next[String(p)]??=( {chars:[],props:[]} );
        const charById=new Map(),propHolders=new Set();
        for(const [key,data] of Object.entries(oldPages)){
          if(!/^[012]$/.test(key)||!data||typeof data!=='object'){next[key]=data;continue}
          // Preserve non-list page metadata without manufacturing or dropping inventory.
          const meta={...data};delete meta.chars;delete meta.props;if(Object.keys(meta).length)Object.assign(pageFor(key),meta);
          for(const ch of Array.isArray(data.chars)?data.chars:[]){
            if(!ch||typeof ch!=='object')continue;
            if(ch.id!=null&&charById.has(ch.id))continue;
            const spot=place(key,ch.x,ch.y),copy={...ch,x:spot.x,y:spot.y};
            pageFor(spot.page).chars.push(copy);if(ch.id!=null)charById.set(ch.id,{...spot,oldPage:key})
          }
        }
        for(const [key,data] of Object.entries(oldPages)){
          if(!/^[012]$/.test(key)||!data||typeof data!=='object')continue;
          for(const prop of Array.isArray(data.props)?data.props:[]){
            if(!prop||typeof prop!=='object')continue;
            let spot=place(key,prop.x,prop.y),copy={...prop};
            if(prop.heldBy!=null){
              const holder=charById.get(prop.heldBy);
              if(holder&&holder.oldPage===key&&!propHolders.has(prop.heldBy)){spot=holder;propHolders.add(prop.heldBy)}
              else{copy.heldBy=null;spot.y=Math.max(83,spot.y||89)}
            }
            pageFor(spot.page).props.push({...copy,x:spot.x,y:spot.y})
          }
        }
        venue.pages=next
      }
      w[ZOO_LAYOUT_KEY]=3;
      if(typeof store!=='undefined'&&typeof KEY!=='undefined')store.setItem(KEY,JSON.stringify(S));
      else if(typeof save==='function')save();
      return true;
    }catch(_){
      if(oldLoose===undefined)delete w[FLOOR_KEY];else w[FLOOR_KEY]=oldLoose;
      if(venue&&oldPages!==undefined)venue.pages=oldPages;
      if(oldVersion===undefined)delete w[ZOO_LAYOUT_KEY];else w[ZOO_LAYOUT_KEY]=oldVersion;
      return false;
    }
  }

  const snackCount=()=>Math.max(0,Math.min(SNACK_MAX,Math.floor(Number(S.world?.zooSnackV1)||0)));
  const coinBalance=()=>Math.max(0,Math.floor(Number(S.admin?(S.coinsReal??S.coins):S.coins)||0));
  function snackTransaction(delta,charge,nextLoose=null){
    const w=S.world;if(!w)return false;const n=snackCount()+delta,balance=coinBalance(),old=w.zooSnackV1,oldLoose=w[FLOOR_KEY],coins=S.coins,real=S.coinsReal;
    if(n<0||n>SNACK_MAX||balance<charge)return false;
    try{w.zooSnackV1=n;if(nextLoose!==null)w[FLOOR_KEY]=nextLoose;if(charge){if(S.admin)S.coinsReal=balance-charge;else S.coins=balance-charge}store.setItem(KEY,JSON.stringify(S))}
    catch(_){if(old===undefined)delete w.zooSnackV1;else w.zooSnackV1=old;if(oldLoose===undefined)delete w[FLOOR_KEY];else w[FLOOR_KEY]=oldLoose;S.coins=coins;if(real===undefined)delete S.coinsReal;else S.coinsReal=real;return false}
    if(typeof renderWallet==='function')renderWallet();return true
  }
  function refreshSnack(){
    const buy=find('.zoo-buy'),take=find('.zoo-take');textAt('.zoo-balance','🪙 '+coinBalance());textAt('.zoo-snackstock','간식 '+snackCount()+'개');
    if(buy)buy.disabled=coinBalance()<SNACK_COST||snackCount()+loose().length>=SNACK_MAX;
    if(take)take.disabled=snackCount()<1||loose().length>=FLOOR_MAX;
  }
  function buySnack(){if(!active||!snackTransaction(1,SNACK_COST))return;if(typeof sfx!=='undefined')sfx.registerClose?.(1);refreshSnack()}
  function snackFloorPos(x,y){return {x:clamp(x,9,91),y:clamp(y,81,96)}}
  function takeSnack(){
    if(!active||loose().length>=FLOOR_MAX||snackCount()<1)return;
    const current=loose().filter(o=>o.page===page);
    // Pick a free point on this page's path, not atop an animal or toolbar.
    const points=[{x:43,y:88},{x:58,y:90},{x:28,y:88},{x:73,y:88},{x:14,y:89},{x:85,y:87},{x:36,y:95},{x:50,y:81},{x:64,y:81}];
    const p=points.find(q=>!current.some(o=>Math.hypot(q.x-o.x,q.y-o.y)<9))||points[current.length%points.length];
    const item={uid:snackUID(),page,...p};
    if(!snackTransaction(-1,0,[...loose(),item]))return;
    renderSnacks();refreshSnack();
  }
  function snackNodePos(node,x,y){node.style.left=x+'%';node.style.top=y+'%'}
  function inRect(ev,r){return r&&r.width>0&&r.height>0&&ev.clientX>=r.left&&ev.clientX<=r.right&&ev.clientY>=r.top&&ev.clientY<=r.bottom}
  function returnTarget(e){return [find('.zoo-take'),find('.pva-prop-button')].find(n=>n&&inRect(e,n.getBoundingClientRect()))||null}
  function highlightReturn(e=null){for(const n of [find('.zoo-take'),find('.pva-prop-button')])if(n)n.classList.toggle('zoo-snack-return',!!e&&returnTarget(e)===n)}
  function animalAt(panel,ev){
    return [...panel.querySelectorAll('.zoo-animal')].find(n=>inRect(ev,n.querySelector('.zoo-art-stack').getBoundingClientRect()))||null;
  }
  function feedAnimal(node,item){
    if(node.classList.contains('zoo-fed'))return false;
    if(!loose().some(o=>o.uid===item.uid)||!snackTransaction(0,0,loose().filter(o=>o.uid!==item.uid)))return false;
    const a=spec(node.dataset.zooAnimal);visited.add(a.id);
    showBubble(a.id,a.id==='crocodile'?'🐟 생선 맛있어요!':'♡ 냠냠 ♡','feed');
    if(typeof sfx!=='undefined')sfx.snackBite?.(false);
    renderSnacks();refreshSnack();return true
  }
  function attachSnackDrag(node,item,panel){
    let drag=null;
    node.addEventListener('pointerdown',e=>{
      if(!e.isPrimary||e.button!==0)return;e.preventDefault();e.stopPropagation();
      const r=node.getBoundingClientRect();drag={id:e.pointerId,x:e.clientX,y:e.clientY,dx:e.clientX-(r.left+r.width/2),dy:e.clientY-r.bottom,moved:false};
      node.classList.add('zoo-snack-dragging');try{node.setPointerCapture(e.pointerId)}catch(_){}
    });
    node.addEventListener('pointermove',e=>{
      if(!drag||drag.id!==e.pointerId)return;e.preventDefault();e.stopPropagation();
      if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>4)drag.moved=true;
      if(!drag.moved)return;
      const r=panel.getBoundingClientRect();snackNodePos(node,clamp((e.clientX-drag.dx-r.left)/r.width*100,2,98),clamp((e.clientY-drag.dy-r.top)/r.height*100,4,100));
      const target=animalAt(panel,e);for(const n of panel.querySelectorAll('.zoo-animal'))n.classList.toggle('zoo-food-hover',n===target&&!n.classList.contains('zoo-fed'));
      highlightReturn(e)
    },{passive:false});
    const end=(e,cancel=false)=>{
      if(!drag||e.pointerId!==drag.id)return;e.preventDefault();e.stopPropagation();const d=drag;drag=null;
      if(node.hasPointerCapture?.(e.pointerId))try{node.releasePointerCapture(e.pointerId)}catch(_){}
      node.classList.remove('zoo-snack-dragging');for(const n of panel.querySelectorAll('.zoo-animal'))n.classList.remove('zoo-food-hover');highlightReturn();
      if(!cancel&&d.moved){
        const target=animalAt(panel,e);
        if(returnTarget(e)&&snackTransaction(1,0,loose().filter(o=>o.uid!==item.uid))){renderSnacks();refreshSnack();return}
        if(target&&feedAnimal(target,item))return;
        // A drop anywhere else falls back to the walkable ground strip.
        const r=panel.getBoundingClientRect(),p=snackFloorPos((e.clientX-d.dx-r.left)/r.width*100,(e.clientY-d.dy-r.top)/r.height*100);
        if(snackTransaction(0,0,loose().map(o=>o.uid===item.uid?{...o,...p}:o))){Object.assign(item,p);snackNodePos(node,p.x,p.y);return}
      }
      snackNodePos(node,item.x,item.y)
    };
    node.addEventListener('pointerup',e=>end(e));
    node.addEventListener('pointercancel',e=>end(e,true));
    node.addEventListener('lostpointercapture',e=>{if(e.target===node)end(e,true)});
    node.addEventListener('click',e=>{e.preventDefault();e.stopPropagation()})
  }
  function renderSnacks(){
    if(!active)return;
    active.querySelectorAll('.zoo-loose-snack').forEach(n=>n.remove());
    for(const item of loose()){
      const panel=find('.zoo-page[data-page="'+item.page+'"]');if(!panel)continue;
      const n=el('button','zoo-loose-snack');n.type='button';n.setAttribute('aria-label','동물 간식');n.dataset.snackUid=item.uid;
      const im=el('img');im.src=base+'snack-pouch.svg';im.alt='';im.draggable=false;n.append(im);snackNodePos(n,item.x,item.y);attachSnackDrag(n,item,panel);panel.append(n)
    }
  }
  function close(){
    if(!active)return;for(const t of reactionTimers.values())clearTimeout(t);reactionTimers.clear();swipe=null;
    const callback=exitFn;exitFn=null;const node=active;active=null;ZooActivity.stop();node.remove();document.removeEventListener('keydown',onKey,true);
    if(previousFocus?.isConnected)previousFocus.focus({preventScroll:true});previousFocus=null;callback?.()
  }
  function onKey(e){
    if(!active)return;if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close();return}
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();e.stopPropagation();go(page+(e.key==='ArrowLeft'?-1:1));return}
    if(e.key==='Tab'){const all=[...active.querySelectorAll('button:not([disabled])')].filter(n=>!n.closest('[inert]'));
      if(!all.length)return;const first=all[0],last=all.at(-1);if(e.shiftKey&&(document.activeElement===first||!active.contains(document.activeElement))){e.preventDefault();last.focus()}else if(!e.shiftKey&&(document.activeElement===last||!active.contains(document.activeElement))){e.preventDefault();first.focus()}}
  }
  function showBubble(id,message,kind='touch'){
    const node=find('[data-zoo-animal="'+id+'"]');if(!node||(kind==='touch'&&node.classList.contains('zoo-fed')))return;
    clearTimeout(reactionTimers.get(id));node.classList.remove('zoo-react','zoo-fed');void node.offsetWidth;node.classList.add(kind==='feed'?'zoo-fed':'zoo-react');
    const bubble=node.querySelector('.zoo-animal-msg');bubble.textContent=message;bubble.hidden=false;
    reactionTimers.set(id,setTimeout(()=>{node.classList.remove('zoo-react','zoo-fed');bubble.hidden=true;reactionTimers.delete(id)},kind==='feed'?1800:1000));
  }
  function choose(id,react=true){
    if(!spec(id)||!active||!PAGES[page].animals.includes(id))return;
    selected=id;remembered[page]=id;
    if(react)showBubble(id,'안녕!')
  }
  function updatePanel(){
    for(const panel of active.querySelectorAll('.zoo-page')){
      const shown=Number(panel.dataset.page)===page;panel.inert=!shown;panel.setAttribute('aria-hidden',String(!shown));
    }
    for(const n of active.querySelectorAll('.zoo-animal-msg'))n.hidden=true;
    for(const dot of active.querySelectorAll('.zoo-dot'))dot.setAttribute('aria-current',String(+dot.dataset.toPage===page));
    find('.zoo-prev').disabled=page===0;find('.zoo-next').disabled=page===PAGES.length-1;
    textAt('.zoo-pathname',PAGES[page].name+' · '+(page+1)+' / '+PAGES.length);
    choose(remembered[page]||PAGES[page].animals[0],false);
  }
  function position(dx=0,drag=false){
    const t=find('.zoo-track');if(!t)return;t.classList.toggle('zoo-dragging',drag);
    t.style.transform='translate3d(calc('+(-page*100)+'% + '+Math.round(dx)+'px),0,0)';AttractionOutdoor.position(t,page,dx,drag);
  }
  function go(index){
    if(!active)return;const next=Math.max(0,Math.min(PAGES.length-1,Math.trunc(index)));
    const stage=find('.zoo-stage');if(swipe?.captured&&stage?.hasPointerCapture?.(swipe.id)){try{stage.releasePointerCapture(swipe.id)}catch(_){}}
    swipe=null;const old=page;page=next;position();if(next!==old)updatePanel();
  }
  function attachSwipe(stage){
    stage.addEventListener('pointerdown',e=>{
      if(!e.isPrimary||(e.pointerType==='mouse'&&e.button!==0))return;
      swipe={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,drag:false,captured:false};
    });
    stage.addEventListener('pointermove',e=>{
      if(!swipe||e.pointerId!==swipe.id)return;
      const dx=e.clientX-swipe.x,dy=e.clientY-swipe.y;
      if(!swipe.drag){
        if(Math.abs(dx)<10&&Math.abs(dy)<10)return;
        if(Math.abs(dy)>Math.abs(dx)*1.15){swipe=null;return}
        if(Math.abs(dx)<Math.abs(dy)*1.15)return;
        swipe.drag=true;blockedUntil=performance.now()+400;try{stage.setPointerCapture(e.pointerId);swipe.captured=true}catch(_){}
      }
      e.preventDefault();swipe.dx=dx;
      if((page===0&&dx>0)||(page===PAGES.length-1&&dx<0))position(dx*.22,true);else position(Math.max(-stage.clientWidth,Math.min(stage.clientWidth,dx)),true);
    },{passive:false});
    const end=(e,cancel=false)=>{
      if(!swipe||e.pointerId!==swipe.id)return;const s=swipe;swipe=null;
      if(s.captured&&stage.hasPointerCapture?.(s.id))try{stage.releasePointerCapture(s.id)}catch(_){}
      if(s.drag){blockedUntil=performance.now()+420;e.preventDefault();const threshold=Math.max(38,stage.clientWidth*.15);const passed=!cancel&&Math.abs(s.dx)>=threshold;go(page+(passed?(s.dx<0?1:-1):0))}
    };
    stage.addEventListener('pointerup',e=>end(e));
    stage.addEventListener('pointercancel',e=>end(e,true));stage.addEventListener('lostpointercapture',e=>{if(e.target===stage)end(e,true)});
    // Browsers synthesize click after release in some touch paths: swallow that
    // one only, but never keyboard activation (detail=0).
    stage.addEventListener('click',e=>{if(e.detail!==0&&performance.now()<blockedUntil){e.preventDefault();e.stopImmediatePropagation()}},true);
    stage.addEventListener('dragstart',e=>e.preventDefault());
  }
  function open({onExit}={}){
    if(active){active.querySelector('.zoo-back')?.focus();return}
    migrateZooLayout();
    previousFocus=document.activeElement;exitFn=typeof onExit==='function'?onExit:null;page=0;selected=PAGES[0].animals[0];remembered={};visited=new Set();swipe=null;blockedUntil=0;
    const overlay=el('section','starlight-zoo');overlay.id='starlight-zoo';overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');overlay.setAttribute('aria-labelledby','zoo-title');active=overlay;
    const header=el('header','zoo-header');header.append(button('‹  맵','zoo-back',close));const title=el('h2','','별빛 동물원');title.id='zoo-title';const wallet=el('div','zoo-wallet'),buy=button('간식 사기 · 1코인','zoo-buy',buySnack);wallet.append(el('span','zoo-balance'),el('span','zoo-snackstock'),buy,button('간식 꺼내기','zoo-take',takeSnack));header.append(title,wallet);overlay.append(header);
    const content=el('div','zoo-content');const map=el('div','zoo-map-area');const stage=el('div','zoo-stage');stage.setAttribute('aria-label','좌우로 밀어 다음 동물 친구들을 만나 보세요');
    const track=el('div','zoo-track');stage.append(track);
    // The approved source paintings share 113 matching edge pixels of their
    // 1500px originals. Reuse them as a single panoramic layer: independent
    // animal/actor/page positions and all touch/payment logic remain unchanged.
    AttractionOutdoor.mount(track,'zoo');
    PAGES.forEach((section,i)=>{
      const panel=el('div','zoo-page');panel.dataset.page=String(i);ZooActivity.mountPens(panel,i,AttractionOutdoor.weather().season);
      if(section.sign){panel.append(art('zoo-sign','zoo-sign'))}
      for(const id of section.animals){const a=spec(id);const b=button('','zoo-animal',()=>choose(a.id));b.dataset.zooAnimal=a.id;if(a.sprite)b.dataset.zooSpecies=a.sprite;b.style.setProperty('--x',a.x+'%');b.style.setProperty('--y',a.y+'%');b.style.setProperty('--w',a.w+'%');b.setAttribute('aria-label',a.name+' 만나기');const shadow=el('span','zoo-shadow'),sprite=art(a.sprite||a.id,'zoo-sprite'),label=el('span','zoo-label',a.name),bubble=el('span','zoo-animal-msg');bubble.hidden=true;if(a.quietLabel)label.classList.add('zoo-quiet-label');const alt=art((a.sprite||a.id)+'-idle','zoo-pose zoo-idle-pose'),eat=art((a.sprite||a.id)+'-eat','zoo-pose zoo-eat-pose');const stack=el('span','zoo-art-stack');alt.addEventListener('load',()=>stack.classList.add('zoo-idle-ready'));eat.addEventListener('load',()=>stack.classList.add('zoo-eat-ready'));alt.addEventListener('error',()=>alt.remove());eat.addEventListener('error',()=>eat.remove());stack.append(sprite,alt,eat);b.append(shadow,stack,label,bubble);panel.append(b);ZooActivity.add(b,a)}
      track.append(panel);
    });
    attachSwipe(stage);map.append(stage);
    const pager=el('nav','zoo-pager');pager.setAttribute('aria-label','동물원 산책길 이동');const prev=button('‹','zoo-prev',()=>go(page-1));prev.setAttribute('aria-label','이전 산책길');
    const middle=el('div','zoo-pageinfo'),dots=el('div','zoo-dots');PAGES.forEach((p,i)=>{const b=button('','zoo-dot',()=>go(i));b.dataset.toPage=String(i);b.setAttribute('aria-label',p.name);dots.append(b)});middle.append(el('span','zoo-pathname'),dots);middle.setAttribute('aria-live','polite');
    const next=button('›','zoo-next',()=>go(page+1));next.setAttribute('aria-label','다음 산책길');pager.append(prev,middle,next);map.append(pager);content.append(map);
    overlay.append(content);document.body.append(overlay);window.StarTransition?.hold(stage,'img[src]:not([src=""]):not(.zoo-pose):not(.zoo-active-frame):not(.zoo-behavior-frame):not(.zoo-croc-frame)');
    renderSnacks();ZooActivity.start(overlay);
    position();updatePanel();refreshSnack();document.addEventListener('keydown',onKey,true);overlay.querySelector('.zoo-back').focus({preventScroll:true});
  }
  return {open,close};
})();
