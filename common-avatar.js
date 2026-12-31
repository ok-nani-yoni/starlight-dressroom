'use strict';
/* Shared non-gendered doll. All skins and clothing use the same registered PNG parts.
 * The legacy game IDs remain stable for saves, world placements, coins, quests and items.
 * No new personal data is sent; the four slot records are in the existing local save. */
const SharedAvatar=(()=>{
 const folder='creator-v5/',canvas=document.createElement('canvas');canvas.width=1033;canvas.height=1522;
 const ctx=canvas.getContext('2d'),thumb=document.createElement('canvas');thumb.width=512;thumb.height=768;
 const tc=thumb.getContext('2d'),imgs={},propImgs={},tints={},cache=new Map();let rig=null,available=false,motion=null;
 const skinPalette={"ivory":{"name":"밝은 아이보리","hex":"#ffe2cc","delta":[9,18,18]},"peach":{"name":"복숭아 톤","hex":"#f5bd9d","delta":[0,0,0]},"sand":{"name":"모래 톤","hex":"#dcaa80","delta":[-25,-21,-29]},"golden":{"name":"금빛 톤","hex":"#d39a66","delta":[-31,-34,-47]},"tan":{"name":"햇살 톤","hex":"#ce9971","delta":[-39,-36,-54]},"olive":{"name":"올리브 톤","hex":"#b68560","delta":[-63,-54,-64]},"brown":{"name":"코코아 톤","hex":"#8f594b","delta":[-102,-101,-104]},"deep":{"name":"깊은 갈색","hex":"#5f382e","delta":[-143,-129,-120]}};
 Object.assign(skinPalette,{"porcelain":{"name":"로즈 포슬린","hex":"#ffd5c8","delta":[10,24,43]},"cream":{"name":"크림 베이지","hex":"#f9d4af","delta":[4,23,18]},"pinkbeige":{"name":"로지 베이지","hex":"#e9b0a0","delta":[-12,-13,3]},"wheat":{"name":"밀빛 베이지","hex":"#e4b58d","delta":[-17,-8,-16]},"warmhoney":{"name":"허니 베이지","hex":"#d1a16b","delta":[-36,-28,-50]},"caramel":{"name":"따뜻한 캐러멜","hex":"#b67c46","delta":[-63,-65,-87]},"mutedolive":{"name":"올리브 브론즈","hex":"#b18a68","delta":[-68,-51,-53]},"rosewood":{"name":"웜 마호가니","hex":"#a66e50","delta":[-79,-79,-77]},"bronze":{"name":"딥 브론즈","hex":"#784c33","delta":[-125,-113,-106]},"ebony":{"name":"에보니","hex":"#4e3023","delta":[-167,-141,-122]}});
 const choices={
  skin:Object.entries(skinPalette).map(([id,v])=>[id,v.name]),
  hair:[['on','단발'],['short','짧은 컷'],['classic','클래식 가르마'],['sport','스포츠컷'],['ponytail','포니테일'],['wave','긴 웨이브'],['curls','몽실 단발'],['braids','양갈래 땋은머리'],['bun','올림머리'],['off','머리 없음'],["mushroom","몽글 버섯컷"],["leaf","리프컷"],["wolf_layer","레이어드 울프컷"],["wispy_lob","시스루 미디엄"],["blunt_long","일자 앞머리 롱"],["halfup_long","반묶음 롱"],["high_twintail","하이 트윈테일"],["side_braid","사이드 한갈래 땋기"],["space_buns","트윈 번"],["braid_crown","브레이드 크라운"]],
  hairColor:[['brown','갈색'],['black','검정'],['gold','금빛'],['pink','분홍'],["ashbrown","애쉬 브라운"],["milktea","밀크티 베이지"],["copper","코퍼 오렌지"],["auburn","체리 와인"],["platinum","플래티넘 블론드"],["silver","실버 그레이"],["lavender","소프트 라벤더"],["mint","세이지 민트"],["bluegray","블루 그레이"],["navy","딥 네이비"]],
  eyes:[['open','반짝 눈'],['closed','웃는 눈'],['round','동그란 눈'],['surprised','놀란 눈'],['sleepy2','편안한 눈'],['pout','삐진 눈'],['wink','윙크'],["expr01","별빛 반짝 눈"],["expr02","깔깔 접힌 눈"],["expr03","동공 작아진 눈"],["expr04","눈물 맺힌 눈"],["expr05","날카로운 눈"],["expr06","곁눈질 눈"],["expr07","아래로 향한 눈"],["expr08","꾸벅 감긴 눈"],["expr09","비대칭 장난 눈"],["expr10","위로 굴린 눈"]],
  brows:[['normal','기본 눈썹'],['worried','걱정 눈썹'],['surprised','놀란 눈썹'],['sleepy2','편안한 눈썹'],['pout','삐진 눈썹'],['wink','장난 눈썹'],["expr01","기쁨 아치"],["expr02","폭소 완만"],["expr03","대경실색"],["expr04","슬픔 八자"],["expr05","화남 V자"],["expr06","삐죽 비대칭"],["expr07","수줍은 완만"],["expr08","졸음 처진"],["expr09","개구진 들림"],["expr10","난감한 짝눈썹"]],
  mouth:[['open','활짝'],['smile','미소'],['surprised','놀란 입'],['sleepy2','편안한 입'],['pout','삐진 입'],['wink','장난 입'],["expr01","치아 보이는 미소"],["expr02","큰 폭소"],["expr03","커다란 O자"],["expr04","떨리는 물결"],["expr05","이를 악문 입"],["expr06","한쪽 삐죽 입"],["expr07","작은 수줍 미소"],["expr08","하품 입"],["expr09","혀 내민 입"],["expr10","어색한 물결 입"]],
  blush:[['on','볼터치'],['off','없음'],["expr01","윤기 장밋빛"],["expr02","웃음 빗금"],["expr03","창백 보랏빛"],["expr04","촉촉 분홍"],["expr05","발그레 열기"],["expr06","통통 볼홍조"],["expr07","부끄럼 사선"],["expr08","은은한 장밋빛"],["expr09","주근깨 볼"],["expr10","난감 땀방울"]],
  top:[['white','흰 반팔'],['cream','크림 반팔'],['blue','별빛 긴팔'],['uniform','세일러 블라우스'],['hoodie','하늘색 후드'],['star','별빛 리본 상의'],['school_blazer','별빛 교복 재킷']],
  bottom:[['shorts_white','흰 반바지'],['overalls','꽃 멜빵'],['shorts','카라멜 반바지'],['skirt_uniform','세일러 치마'],['shorts_hoodie','후드 반바지'],['skirt_star','별빛 별무늬 치마'],['school_slacks','별빛 교복 바지']],
  socks:[['off','없음'],['cream','크림 양말'],['blue','파란 줄 양말'],["mint_ankle","민트 발목양말"],["lavender_rib","라벤더 골지양말"],["strawberry_dot","딸기 도트양말"],["rabbit_ankle","토끼 발목양말"],["check_crew","체크 크루양말"],["choco_high","초코 하이삭스"],["green_sport","그린 스포츠 양말"],["moon_navy","달빛 네이비 니삭스"],["rainbow_roll","무지개 롤탑양말"],["charcoal_ankle","차콜 발목양말"]],
  shoes:[['off','없음'],['brown','밤색 구두'],['pink','분홍 운동화'],["mint_canvas","민트 캔버스화"],["white_velcro","화이트 벨크로 운동화"],["black_maryjane","검정 메리제인"],["caramel_tassel","카라멜 태슬 로퍼"],["yellow_rainboot","노랑 레인부츠"],["beige_furboot","베이지 털부츠"],["sky_sandal","하늘색 스트랩 샌들"],["lavender_bowflat","라벤더 리본 플랫"],["cream_furslipper","크림 퍼 슬리퍼"],["navy_hightop","네이비 하이탑"]],hat:[['off','없음'],['beret','에스프레소 베레모'],['cap','네이비 볼캡'],['winter','세이지 비니']]
 };
 choices.top.push(...[["marine_tee","마린 줄무늬 티"],["sage_knit","세이지 꽈배기 니트"],["peach_cardigan","복숭아 가디건"],["denim_crop","크롭 데님 재킷"],["forest_rugby","포레스트 럭비 셔츠"],["mustard_linen","머스터드 린넨 셔츠"],["red_varsity","레드 바시티 재킷"],["lilac_puff","라일락 퍼프 맨투맨"],["navy_plaid","네이비 체크 셔츠"],["yellow_rain","옐로 레인 재킷"]]);
 choices.bottom.push(...[["denim_rollup","롤업 데님 팬츠"],["olive_cargo","올리브 카고 조거"],["navy_pleat","네이비 주름 반바지"],["mustard_long","머스터드 코듀로이 스커트"],["pink_balloon","핑크 벌룬 쇼츠"],["charcoal_wide","차콜 와이드 팬츠"],["cherry_gingham","체리 깅엄 스커트"],["grey_sport","그레이 스포츠 쇼츠"],["lilac_taper","라일락 테이퍼드 팬츠"],["cream_scallop","크림 물결 스커트"]]);
 choices.dress=[["off","원피스 벗기"],["dress_gingham","레드 깅엄 멜빵 드레스"],["dress_mint","민트 티어드 원피스"],["dress_navy","네이비 라운드칼라 원피스"],["dress_peach","피치 리본 원피스"],["dress_denim","데님 점퍼스커트"],["dress_ballet","라일락 발레 드레스"],["dress_flower","옐로 플라워 원피스"],["dress_coat","하늘색 후드 코트 원피스"],["dress_burgundy","버건디 스모크 원피스"],["dress_stripe","블루 스트라이프 셔츠 원피스"]];
 const fittedLongs=["denim_rollup","charcoal_wide","olive_cargo","lilac_taper"];
 const longPart=o=>fittedLongs.includes(o.bottom)?o.bottom:o.bottom==='school_slacks'?'slacks':null;
 const effectiveDress=o=>o?.dress?.startsWith('dress_')?{...o,top:o.dress,bottom:'skirt_'+o.dress}:o;
  const labels={skin:'피부색',hair:'머리 모양',hairColor:'머리 색',eyes:'눈',brows:'눈썹',mouth:'입',blush:'볼',top:'상의',bottom:'하의',dress:'원피스',socks:'양말',shoes:'신발',hat:'모자'};
 const base={name:'',created:false,skin:'peach',hair:'on',hairColor:'brown',eyes:'open',brows:'normal',mouth:'open',blush:'on',top:'cream',bottom:'overalls',dress:'off',socks:'cream',shoes:'brown',hat:'off',accessory:'off',doll:'off',other:'off'};
 const presets=[{}, {hairColor:'gold',top:'blue',shoes:'pink',mouth:'smile'}, {skin:'tan',hairColor:'black',bottom:'shorts',eyes:'round'}, {skin:'brown',hairColor:'pink',top:'blue',bottom:'shorts',socks:'blue',shoes:'pink'}];
 function defaults(i){return {...base,top:'white',bottom:'shorts_white',socks:'off',shoes:'off'}}
 function legacyDefaults(i){return {...base,...presets[i%presets.length]}}
 const validName=n=>/^[\p{L}\p{N} _-]{1,12}$/u.test(n);
 function sanitize(v,i){const out=defaults(i);if(v&&typeof v==='object'){if(validName(String(v.name||'').trim()))out.name=String(v.name).trim();out.created=typeof v.created==='boolean'?v.created:!!out.name;for(const k of Object.keys(choices))if(choices[k].some(q=>q[0]===v[k]))out[k]=v[k];if(!v.other&&choices.other?.some(q=>q[0]===v.accessory)&&v.accessory!=='off')out.other=v.accessory}return out}
 function image(src){return new Promise((ok,no)=>{const im=new Image;im.onload=()=>ok(im);im.onerror=()=>no(Error(src));im.src=src})}

 // PERF_STARTUP_V1 — old/core art and existing saved looks first, new optional art on demand.
 // Keep the full ready API for creator/room, so synchronous render and thumbnails never see partial art.
 const legacyPartKeys=new Set(["hair_front_plain","hair_back","head","hair_front","base_torso","arm_l","arm_r","leg_l","leg_r","eyes_open_l","eyes_closed_l","eyes_round_l","brows_normal_l","brows_worried_l","eyes_open_r","eyes_closed_r","eyes_round_r","brows_normal_r","brows_worried_r","blush_l","blush_r","nose","mouth_open","mouth_smile","shirt_cream","sleeve_cream_l","sleeve_cream_r","overalls","shirt_blue","sleeve_blue_l","sleeve_blue_r","shorts","socks_cream","socks_blue","shoes_brown","shoes_pink","hair_short_back","hair_short_front","hair_wave_back","hair_wave_front","hair_classic_back","hair_classic_front","hair_sport_back","hair_sport_front","hair_ponytail_back","hair_ponytail_front","shirt_white","sleeve_white_l","sleeve_white_r","shorts_white","hair_curls_back","hair_curls_front","hair_braids_back","hair_braids_front","hair_bun_back","hair_bun_front","shirt_uniform","sleeve_uniform_l","sleeve_uniform_r","skirt_uniform","shirt_hoodie","sleeve_hoodie_l","sleeve_hoodie_r","shorts_hoodie","shirt_star","sleeve_star_l","sleeve_star_r","skirt_star","eyes_surprised_l","eyes_surprised_r","brows_surprised_l","brows_surprised_r","mouth_surprised","eyes_sleepy2_l","eyes_sleepy2_r","brows_sleepy2_l","brows_sleepy2_r","mouth_sleepy2","eyes_pout_l","eyes_pout_r","brows_pout_l","brows_pout_r","mouth_pout","eyes_wink_l","eyes_wink_r","brows_wink_l","brows_wink_r","mouth_wink","hat_beret","hat_cap","shirt_school_blazer","sleeve_school_blazer_l","sleeve_school_blazer_r","school_slacks","slacks_l","slacks_r","hat_winter","acc_pin_star","acc_bow_rose","acc_band_lavender","acc_glasses_top"]);
 let corePromise=null,readyPromise=null;
 const propPromises=new Map(),partPromises=new Map();
 function loadPart(n){
  const q=rig?.parts[n];if(!q||imgs[n])return Promise.resolve();
  if(partPromises.has(n))return partPromises.get(n);
  const job=image(folder+'parts/'+q.file).then(im=>{imgs[n]=im}).finally(()=>partPromises.delete(n));partPromises.set(n,job);return job;
 }
 function clothesPartNames(o={}){
  const n=[o.bottom,'shirt_'+o.top,'sleeve_'+o.top+'_l','sleeve_'+o.top+'_r'];
  const limb=longPart(o);if(limb)n.push(limb+'_l',limb+'_r');
  return n;
 }
 function namesForLook(raw={}){
  const o=effectiveDress(raw);
  // Load worn dress AND saved separate clothes underneath: shop trial/wardrobe may take dress off.
  const n=['head','base_torso','arm_l','arm_r','leg_l','leg_r','nose',...clothesPartNames(raw),...clothesPartNames(o),'socks_'+o.socks,'shoes_'+o.shoes,'mouth_'+o.mouth,'hat_'+o.hat,'hat_under_'+o.hat,'acc_'+o.accessory];
  if(o.hair&&o.hair!=='off'){if(o.hair==='on')n.push('hair_back','hair_front','hair_front_plain');else n.push('hair_'+o.hair+'_back','hair_'+o.hair+'_front')}
  for(const side of ['l','r']){
   n.push(...facePairNames('eyes',o.eyes,side),...facePairNames('brows',o.brows,side),...blushNames(o.blush,side));
  }
  n.push('eyes_closed_l','eyes_closed_r','mouth_open');
  return [...new Set(n)].filter(x=>x&&rig?.parts[x]);
 }
 function namesForOption(o,key,value){
  let look={...o,[key]:value};if(key==='hairColor'&&look.hair==='off')look.hair='on';
  const n=namesForLook(look);
  // optionThumbnail(top/bottom) renders the requested independent garment even when a dress is active.
  if(key==='top')n.push('shirt_'+value,'sleeve_'+value+'_l','sleeve_'+value+'_r');
  if(key==='bottom'){n.push(value);const limb=longPart({bottom:value});if(limb)n.push(limb+'_l',limb+'_r')}
  if(key==='dress'&&value==='star')n.push('skirt_star','shirt_star','sleeve_star_l','sleeve_star_r');
  else if(key==='dress'&&value.startsWith('dress_'))n.push('skirt_'+value,'shirt_'+value,'sleeve_'+value+'_l','sleeve_'+value+'_r');
  if(key==='hat')n.push('hat_'+value,'hat_under_'+value);
  return [...new Set(n)].filter(x=>x&&rig?.parts[x]);
 }
 function preloadCore(){
  if(corePromise)return corePromise;
  fetch('assets/common-avatar-motion/front-motion.json?v=dev16').then(r=>r.ok?r.json():null).then(m=>{motion=m?.motion||null}).catch(()=>{});
  corePromise=fetch(folder+'rig_manifest.json?v=2.0.10').then(r=>{if(!r.ok)throw Error('rig');return r.json()}).then(async r=>{rig=r;await Promise.all([...legacyPartKeys].filter(n=>rig.parts[n]).map(loadPart));available=true;return true}).catch(e=>{console.error('공통 캐릭터 파츠 로드 실패',e);corePromise=null;return false});return corePromise;
 }
 async function preloadOption(o,key,value){
  if(!await preloadCore())return false;
  try{await Promise.all(namesForOption(o,key,value).map(loadPart));if(key==='other'||key==='doll')await loadProp(value);return true}catch(e){console.error('선택 파츠 로드 실패',e);return false}
 }
 function loadProp(id){
  const q=(typeof WPROP==='undefined'?{}:WPROP)[id];
  if(!q||q.place||q.kind!=='toy'||propImgs[id])return Promise.resolve();
  if(propPromises.has(id))return propPromises.get(id);
  const pending=image(q.src).then(im=>{propImgs[id]=im;cache.clear()}).catch(()=>{}).finally(()=>propPromises.delete(id));propPromises.set(id,pending);return pending;
 }
 async function preloadForLooks(looks){
  if(!await preloadCore())return false;
  const ids=new Set((looks||[]).flatMap(o=>[o?.doll,o?.other||o?.accessory]).filter(id=>id&&id!=='off'));
  try{await Promise.all([...new Set((looks||[]).flatMap(namesForLook))].map(loadPart));await Promise.all([...ids].map(loadProp));return true}catch(e){console.error('저장 캐릭터 파츠 로드 실패',e);return false}
 }
 function preload(){
  if(readyPromise)return readyPromise;
  readyPromise=preloadCore().then(async ok=>{if(!ok){readyPromise=null;return false}try{await Promise.all(Object.keys(rig.parts).map(loadPart));await Promise.all(Object.values(typeof WPROP==='undefined'?{}:WPROP).filter(q=>!q.place&&q.kind==='toy').map(q=>loadProp(q.id)));return true}catch(e){console.error('전체 캐릭터 파츠 로드 실패',e);readyPromise=null;return false}});return readyPromise;
 }
 const skinSet=new Set(['head','base_torso','arm_l','arm_r','leg_l','leg_r']);
 const clip=v=>Math.max(0,Math.min(255,v));
 function whiteCloth(n){const key='whitecloth|'+n;if(tints[key])return tints[key];const src=imgs[n],c=document.createElement('canvas');c.width=src.width;c.height=src.height;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(src,0,0);const d=g.getImageData(0,0,c.width,c.height),p=d.data;for(let i=0;i<p.length;i+=4){if(!p[i+3])continue;const r=p[i],gg=p[i+1],b=p[i+2],max=Math.max(r,gg,b),lum=.2126*r+.7152*gg+.0722*b,weight=Math.max(0,Math.min(1,(max-92)/76)),target=Math.min(253,(n==="shorts_white"?238:220)+(lum-120)*.25);for(let j=0;j<3;j++)p[i+j]=clip(p[i+j]+(target-[0,3,8][j]-p[i+j])*weight)}g.putImageData(d,0,0);return tints[key]=c;}
 function colored(n,o){
  if(rig.parts[n]?.cloth_tone==='white')return whiteCloth(n);
  const skin=skinSet.has(n),hair=n.startsWith('hair_');
  if((!skin||o.skin==='peach')&&(!hair||o.hairColor==='brown'))return imgs[n];
  const key=n+'|'+(skin?o.skin:o.hairColor);if(tints[key])return tints[key];
  const src=imgs[n],c=document.createElement('canvas');c.width=src.width;c.height=src.height;const g=c.getContext('2d');g.drawImage(src,0,0);const d=g.getImageData(0,0,c.width,c.height),p=d.data;
  for(let i=0;i<p.length;i+=4){if(!p[i+3])continue;
    if(skin){
     if(n==='base_torso'&&Math.floor(i/4/c.width)>69)continue;
     const delta=skinPalette[o.skin]?.delta||[0,0,0];
     const w=Math.max(0,Math.min(1,(p[i]-p[i+1]-26)/16,(p[i]-135)/65));
     for(let j=0;j<3;j++)p[i+j]=clip(p[i+j]+delta[j]*w);
    }else if(hair){const [r,gg,b]=[p[i],p[i+1],p[i+2]];
     // Preserve the star pin and its outline; tint only warm brown interior hair.
     if(r>185&&gg>145&&gg-b>40)continue;
     const w=Math.max(0,Math.min(1,(r-65)/50,(r-gg-6)/25));
     const delta=({"ashbrown":[10,48,48],"milktea":[50,77,64],"copper":[43,22,-10],"auburn":[4,-31,-4],"platinum":[87,126,102],"silver":[36,90,112],"lavender":[34,66,124],"mint":[-13,88,82],"bluegray":[-36,42,79],"navy":[-81,-14,28]})[o.hairColor]|| (o.hairColor==='black'?[-70,-35,+5]:o.hairColor==='gold'?[+58,+52,+22]:[+58,+15,+44]);
     for(let j=0;j<3;j++)p[i+j]=clip(p[i+j]+delta[j]*w);
    }
  }g.putImageData(d,0,0);return tints[key]=c;
 }
 // EXPRESSION_PARTS_208: new options use one registered transparent pair instead
 // of two requests. Legacy per-side artwork and draw order are unchanged.
 function facePairNames(kind,value,side){
  if(/^expr(?:0[1-9]|10)$/.test(value))return side==='l'?[kind+'_'+value]:[];
  return [kind+'_'+value+'_'+side];
 }
 function blushNames(value,side){
  if(value==='on')return ['blush_'+side];
  return /^expr(?:0[1-9]|10)$/.test(value)&&side==='l'?['blush_'+value]:[];
 }
 function draw(n,o,pose='stand'){
  const raw=rig.parts[n];if(!raw)return;let q=['acc_glasses_top','acc_aviator_smoke_top','acc_sunnies_teal_top'].includes(n)&&o.hair==='off'?{...raw,y:raw.y+47}:raw;
  if(pose==='sit'&&q.walk_drape&&(o.bottom.startsWith('skirt_dress_')||['mustard_long','cream_scallop','cherry_gingham'].includes(o.bottom)))q={...q,h:Math.max(q.h*.52,q.h-132)};const dx=n==='arm_l'?6:n==='arm_r'?-6:0;
  const leg=/^(leg_|slacks_|denim_rollup_|charcoal_wide_|olive_cargo_|lilac_taper_|socks_|shoes_)/.test(n);
  let y=q.y+(pose==='sit'&&leg?-170:0);const bend=leg&&typeof pose==='number'?Math.max(0,Math.min(1,pose)):0;if(bend&&!n.startsWith('leg_'))y-=90*bend;
  ctx.save();if(rig.head_group_offset&&/^(hair_|hat_|acc_|head$|nose$|eyes_|brows_|blush_|mouth_)/.test(n))ctx.translate(rig.head_group_offset[0],rig.head_group_offset[1]);if(o.hat&&o.hat!=='off'&&/^(hair_bun_|hair_halfup_long_)/.test(n)){ctx.beginPath();ctx.rect(0,100,1033,1460);ctx.clip()}if(n.startsWith('hair_')&&!['high_twintail','space_buns'].includes(o.hair)&&rig.parts['hat_'+o.hat]?.worn_hair_clip){ctx.beginPath();ctx.rect(0,rig.parts['hat_'+o.hat].worn_hair_clip,1033,1522);ctx.clip()}if(q.clipHeight){ctx.beginPath();ctx.rect(q.x,q.y,q.w,q.clipHeight);ctx.clip()}
  if(/^leg_[lr]$/.test(n)&&fittedLongs.includes(o.bottom)){const cp=rig.parts[o.bottom+'_'+n.at(-1)];ctx.beginPath();ctx.rect(0,cp.y+cp.h-14+(pose==='sit'?-170:0),1033,1522);ctx.clip()}const im=colored(n,o);if(bend&&n.startsWith('leg_')){const cut=Math.round(im.height*.52),upper=q.h*cut/im.height,lower=q.h-upper;ctx.drawImage(im,0,0,im.width,cut,q.x+dx,y,q.w,upper-90*bend);ctx.drawImage(im,0,cut,im.width,im.height-cut,q.x+dx,y+upper-90*bend,q.w,lower);}else ctx.drawImage(im,q.x+dx,y,q.w,q.h);ctx.restore();
 }
const seamCache={};
// Register a shorter shirt hem for separate trousers, preserving the painted collar and lower trim.
// The upper chest remains at the original coordinates; only the plain middle cloth is compressed.
function fittedShirt(g,im,q,shortHem=false){
 if(!shortHem||q.exactHem){g.drawImage(im,q.x,q.y,q.w,q.h);return}
 const top=Math.round(im.height*.52),bottom=Math.round(im.height*.10),middle=im.height-top-bottom;
 const th=q.h*top/im.height,bh=q.h*bottom/im.height,targetH=q.h-66,mh=targetH-th-bh;
 g.drawImage(im,0,0,im.width,top,q.x,q.y,q.w,th);
 g.drawImage(im,0,top,im.width,middle,q.x,q.y+th,q.w,mh);
 g.drawImage(im,0,top+middle,im.width,bottom,q.x,q.y+th+mh,q.w,bh);
}
function makeLayer(n,offsetX=0,offsetY=0,shortHem=false){
 const c=document.createElement('canvas');c.width=canvas.width;c.height=canvas.height;
 const q=rig.parts[n],g=c.getContext('2d');
 if(n.startsWith('shirt_'))fittedShirt(g,colored(n,{}),q,shortHem);else g.drawImage(colored(n,{}),q.x+offsetX,q.y+offsetY,q.w,q.h);return c;
}
function garment(top,shortHem=false){
 const fitKey=top+(shortHem?'_short':'_normal');
 if(seamCache[fitKey])return seamCache[fitKey];
 const w=canvas.width,h=canvas.height,c=makeLayer('shirt_'+top,0,0,shortHem),g=c.getContext('2d',{willReadFrequently:true});
 const torso=g.getImageData(0,0,w,h).data;
 const l=makeLayer('sleeve_'+top+'_l'),r=makeLayer('sleeve_'+top+'_r');
 g.drawImage(l,0,0);g.drawImage(r,0,0);
 const d=g.getImageData(0,0,w,h),src=new Uint8ClampedArray(d.data);
 const sleeveL=l.getContext('2d').getImageData(0,0,w,h).data,sleeveR=r.getContext('2d').getImageData(0,0,w,h).data;
 const alpha=(a,x,y)=>a[(y*w+x)*4+3];
 // Test the actual overlap of independently drawn shoulder/sleeve pieces.
 function near(a,x,y){for(let j=-6;j<=6;j+=6)for(let i=-6;i<=6;i+=6)if(alpha(a,x+i,y+j)>220)return true;return false}
 function inside(x,y){return [[-10,0],[10,0],[0,-10],[0,10],[-7,-7],[7,-7],[-7,7],[7,7]].every(([dx,dy])=>alpha(src,x+dx,y+dy)>240)}
 const yEnd=top==='blue'?979:886;
 for(let y=758;y<yEnd;y++)for(let x=337;x<697;x++){
  if(x>455&&x<578)continue;
  const i=(y*w+x)*4,sl=x<516?sleeveL:sleeveR;
  if(src[i+3]<248||src[i]>150||!inside(x,y)||!near(torso,x,y)||!near(sl,x,y))continue;
  let rr=0,gg=0,bb=0,nn=0;
  for(let dy=-18;dy<=18;dy+=6)for(let dx=-18;dx<=18;dx+=6){
   const j=((y+dy)*w+x+dx)*4;
   if(src[j+3]>248&&src[j]>150&&src[j+1]>135&&src[j+2]>100){rr+=src[j];gg+=src[j+1];bb+=src[j+2];nn++}
  }
  if(!nn)continue;
  const strength=.76*Math.min(1,(y-758)/14,(yEnd-y)/15);
  d.data[i]=src[i]+(rr/nn-src[i])*strength;
  d.data[i+1]=src[i+1]+(gg/nn-src[i+1])*strength;
  d.data[i+2]=src[i+2]+(bb/nn-src[i+2])*strength;
 }
 g.putImageData(d,0,0);return seamCache[fitKey]=c;
}

 // OBJECT_PROP_V1: resolve explicit world-prop override, or selected capsuled collectible.
 function objectPropFor(o,override=null){const doll=o.doll&&o.doll!=='off',id=override?.id||(doll?o.doll:o.other);const im=override?.image||propImgs[id];if(!im)return override||null;const mode=override?.mode||(doll?'hug':(typeof WPROP!=='undefined'&&WPROP[id]?.pose==='hug'?'hug':'hold'));return {...override,id,image:im,mode}}
 function drawCollectible(g,o,dx=0,dy=0){const doll=o.doll&&o.doll!=='off',id=doll?o.doll:o.other;const im=propImgs[id];if(!im)return;
  // The original seated body keeps its own planted pose. Fit the same object
  // to the actual neutral wrist and redraw just the painted hand in front of it.
  if(!doll&&window.AvatarObjectPose?.hasOtherFit?.(id)){
   const grip=AvatarObjectPose.source.r;
   if(AvatarObjectPose.drawProp(g,{finish:'hold',grip,propScale:1,body_dx:dx,body_dy:dy},{id,image:im,mode:'hold'})){
    const q=rig.parts.arm_r,arm=colored('arm_r',o);
    if(q&&arm){g.save();g.beginPath();g.ellipse(grip.x+dx,grip.y+dy,76,78,0,0,Math.PI*2);g.clip();g.drawImage(arm,q.x-6+dx,q.y+dy,q.w,q.h);g.restore()}
    return
   }
  }
  const maxW=doll?268:184,maxH=doll?290:310,s=Math.min(maxW/im.width,maxH/im.height),w=im.width*s,h=im.height*s;g.drawImage(im,(doll?516:729)+dx-w/2,(doll?1060:1080)+dy-h,w,h)}
 function render(o,expr='smile',pose='stand',towel=false,direction='down'){
  if(!available)return '';
  const look=effectiveDress({...o});if(expr==='sleepy')look.eyes='closed';if(expr==='wow')look.mouth='open';if(expr==='happy')look.eyes='closed';if(namesForLook(look).some(n=>!imgs[n]))return '';
  if(o._physicalHeld&&pose==='stand'&&!towel&&objectPropFor(look)?.image)direction='down';
  if(pose==='stand'&&!towel&&(direction==='up'||direction==='back')&&CommonAvatarDirection.can(direction)){const directional=CommonAvatarDirection.render(look,direction);if(directional)return directional;}
  const key=JSON.stringify([Object.keys(choices).map(k=>look[k]),pose,towel]);if(cache.has(key)){const x=cache.get(key);cache.delete(key);cache.set(key,x);return x}
  const selectedObject=objectPropFor(look);if(pose==='stand'&&!towel&&selectedObject?.image&&window.AvatarObjectPose&&direction!=='up'&&direction!=='back'){
   if(drawMotion(canvas,look,selectedObject.mode,0,'down',selectedObject)){tc.clearRect(0,0,512,768);const w=512,h=1522*512/1033;tc.drawImage(canvas,0,(768-h)/2,w,h);const result=thumb.toDataURL('image/png');cache.set(key,result);if(cache.size>48)cache.delete(cache.keys().next().value);return result}
  }
  ctx.clearRect(0,0,canvas.width,canvas.height);
  if(look.hair!=='off')draw(look.hair==='on'?'hair_back':'hair_'+look.hair+'_back',look,pose);
  draw('leg_l',look,pose);draw('leg_r',look,pose);if(!towel&&longPart(look)){draw(longPart(look)+'_l',look,pose);draw(longPart(look)+'_r',look,pose)}
  if(!towel){draw('socks_'+look.socks,look,pose);draw('shoes_'+look.shoes,look,pose)}
  if(!towel){if(look.bottom==='overalls'){ctx.save();ctx.beginPath();ctx.rect(0,1080,1033,442);ctx.clip();draw('overalls',look,pose);ctx.restore()}else draw(look.bottom,look,pose)}
  if(towel===true||towel==='spa'){
   // Draw only the neutral neck/shoulder bridge above the opaque wrapped towel,
   // matching the existing painted arm colour. No exposed torso detail.
   const delta=skinPalette[look.skin]?.delta||[0,0,0],rgba=[251,200,177].map((v,i)=>clip(v+delta[i]));
   ctx.save();ctx.fillStyle='rgb('+rgba.join(',')+')';ctx.strokeStyle='#60432d';ctx.lineWidth=12;ctx.lineJoin='round';
   ctx.beginPath();ctx.moveTo(453,700);ctx.lineTo(579,700);ctx.lineTo(580,733);
   ctx.quadraticCurveTo(623,739,649,764);ctx.quadraticCurveTo(662,779,663,823);
   ctx.lineTo(369,823);ctx.quadraticCurveTo(370,780,383,765);ctx.quadraticCurveTo(412,740,452,733);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
  }
  draw('arm_l',look,pose);draw('arm_r',look,pose);
  if(towel&&towel!==true&&towel!=='spa'){VenueDressing.drawUniform(ctx,towel)}else if(towel){
   // Strapless opaque folded bath towel: straight upper chest edge, full modest
   // coverage to the existing hem and a subtle overlap seam.
   ctx.save();ctx.strokeStyle='#60432d';ctx.lineWidth=13;ctx.lineJoin='round';ctx.lineCap='round';
   const fabric=ctx.createLinearGradient(373,0,664,0);fabric.addColorStop(0,'#c8e5e7');fabric.addColorStop(.24,'#eef8f8');fabric.addColorStop(.62,'#e7f5f5');fabric.addColorStop(1,'#c8e5e7');
   ctx.fillStyle=fabric;ctx.beginPath();ctx.moveTo(377,791);ctx.quadraticCurveTo(516,802,656,791);ctx.quadraticCurveTo(660,902,677,1155);ctx.quadraticCurveTo(519,1191,355,1155);ctx.quadraticCurveTo(370,902,377,791);ctx.closePath();ctx.fill();ctx.stroke();
   ctx.strokeStyle='#a9d1d5';ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(379,828);ctx.quadraticCurveTo(516,839,654,828);ctx.stroke();
   ctx.strokeStyle='#b8dadd';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(596,832);ctx.quadraticCurveTo(600,984,616,1163);ctx.stroke();
   ctx.strokeStyle='#f9ffff';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(388,811);ctx.quadraticCurveTo(516,821,644,811);ctx.stroke();
   ctx.restore();
  }else{
   draw('base_torso',look,pose);
   if(look.top==='white'){fittedShirt(ctx,colored('shirt_white',look),rig.parts.shirt_white,look.bottom!=='overalls');draw('sleeve_white_l',look,pose);draw('sleeve_white_r',look,pose)}
   else if(['uniform','school_blazer'].includes(look.top)){draw('sleeve_'+look.top+'_l',look,pose);draw('sleeve_'+look.top+'_r',look,pose);fittedShirt(ctx,colored('shirt_'+look.top,look),rig.parts['shirt_'+look.top],look.bottom!=='overalls')}
   else if(look.top==='hoodie'){fittedShirt(ctx,colored('shirt_hoodie',look),rig.parts.shirt_hoodie,look.bottom!=='overalls');draw('sleeve_hoodie_l',look,pose);draw('sleeve_hoodie_r',look,pose)}
   else ctx.drawImage(garment(look.top,look.bottom!=='overalls'),0,0);
   if(look.bottom==='overalls'){ctx.save();ctx.beginPath();ctx.rect(0,0,1033,1080);ctx.clip();draw('overalls',look,pose);ctx.restore()}
  }
  const fittedOther=!towel&&(!look.doll||look.doll==='off')&&propImgs[look.other]&&window.AvatarObjectPose?.hasOtherFit?.(look.other);if(fittedOther)drawCollectible(ctx,look);
  draw('head',look,pose);for(const side of ['l','r']){facePairNames('brows',look.brows,side).forEach(n=>draw(n,look,pose));facePairNames('eyes',look.eyes,side).forEach(n=>draw(n,look,pose))}
  for(const side of ['l','r'])blushNames(look.blush,side).forEach(n=>draw(n,look,pose));
  draw('nose',look,pose);draw('mouth_'+look.mouth,look,pose);if(look.hair!=='off')draw(look.hair==='on'?((look.hat&&!['off','beret','cap','winter'].includes(look.hat))||(look.accessory&&!['off','pin_star','bow_rose','band_lavender','glasses_top'].includes(look.accessory))?'hair_front_plain':'hair_front'):'hair_'+look.hair+'_front',look,pose);if(look.accessory&&look.accessory!=='off'&&!['glasses_top','aviator_smoke_top','sunnies_teal_top'].includes(look.accessory)&&(look.hair!=='off'||['band_lavender','round_cocoa','square_sky','aviator_smoke','sunnies_teal_eye'].includes(look.accessory)))draw('acc_'+look.accessory,look,pose);if(look.hat&&look.hat!=='off')draw('hat_'+look.hat,look,pose);if(['glasses_top','aviator_smoke_top','sunnies_teal_top'].includes(look.accessory))draw('acc_'+look.accessory,look,pose);if(!towel&&!fittedOther)drawCollectible(ctx,look);
  tc.clearRect(0,0,512,768);const w=512,h=1522*512/1033;tc.drawImage(canvas,0,(768-h)/2,w,h);
  const result=thumb.toDataURL('image/png');cache.set(key,result);if(cache.size>48)cache.delete(cache.keys().next().value);return result;
 }

 // FRONT_LATERAL_APPROVED_V1
 // Left/right travel still faces the screen. The exact front body, selected face,
 // hair and garment (including asymmetric badges) are never horizontally mirrored.
 const lateralSoles={};
 function neutralPose(){return {body_dx:0,body_dy:0,head_angle:0,arm_l:0,arm_r:0,legs:{l:{angle:0,dx:0,dy:0,swing:0},r:{angle:0,dx:0,dy:0,swing:0}}}}
// GROUNDED_LATERAL_STEP_V2: native-distance-driven lead / transfer / follow.
// Six keys p=0,.22,.44,.50,.75,1. A planted foot keeps its world x and y.
// Original leg and sock rotate around the existing hip. Shoes translate level,
// so the sole never rotates with the lower leg. Head, torso, outfit unchanged.
const lateralStride=CommonAvatarDirection.lateralStride;
function lateralPose(direction,frame,o){
 const step=Math.floor(frame/36),p=((frame%36)+36)%36/36,D=direction==='left'?-1:1,legs={},swing=step%2===0?'r':'l';
 const ease=p*p*(3-2*p);
 for(const side of ['l','r']){
  const moving=side===swing,dx=D*(moving?(-.5+2*ease-p):(.5-p))*lateralStride;
  const lift=moving?20*Math.pow(Math.sin(Math.PI*p),1.5):0;
  const j=rig.joints['hip_'+side],ref=soleReference(o.shoes,side),vx=ref.x-j[0],vy=ref.y-j[1],len=Math.hypot(vx,vy);
  const ang=(Math.asin(Math.max(-.98,Math.min(.98,(vx+dx)/len)))-Math.atan2(vx,vy))*180/Math.PI;
  const theta=-ang*Math.PI/180,rotY=j[1]+Math.sin(theta)*vx+Math.cos(theta)*vy;
  legs[side]={angle:ang,dx:0,dy:1464-lift-rotY,swing:lift/20,shoe_dx:dx,shoe_dy:1464-lift-ref.y};
 }
 const a=2.8*Math.cos(Math.PI*(step+p)),arms={l:a,r:-a};
 return {body_dx:0,body_dy:0,head_angle:0,arm_l:arms.l,arm_r:arms.r,legs};
}
const soleReferenceCache=new Map();
function soleReference(shoes,side){
 const key=shoes+'|'+side;if(soleReferenceCache.has(key))return soleReferenceCache.get(key);
 const pts=solePoints(shoes)[side],y=Math.max(...pts.map(p=>p[1])),bottom=pts.filter(p=>p[1]>=y-3);
 const ref={x:(Math.min(...bottom.map(p=>p[0]))+Math.max(...bottom.map(p=>p[0])))/2,y};soleReferenceCache.set(key,ref);return ref;
}

 function solePoints(shoes){
  if(lateralSoles[shoes])return lateralSoles[shoes];
  if(shoes==='off'){const out={l:[],r:[]};for(const side of ['l','r']){const n='leg_'+side,im=imgs[n],q=rig.parts[n],c=document.createElement('canvas');c.width=im.width;c.height=im.height;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0);const d=g.getImageData(0,0,c.width,c.height).data;for(let y=0;y<c.height;y++){let l=-1,r=-1;for(let x=0;x<c.width;x++)if(d[(y*c.width+x)*4+3]>120){if(l<0)l=x;r=x}if(l>=0)out[side].push([q.x+q.w*l/c.width,q.y+q.h*y/c.height],[q.x+q.w*r/c.width,q.y+q.h*y/c.height])}}return lateralSoles[shoes]=out}
  const n='shoes_'+shoes,im=imgs[n],q=rig.parts[n],c=document.createElement('canvas');
  c.width=im.width;c.height=im.height;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0);const a=g.getImageData(0,0,c.width,c.height).data,cut=Math.floor(c.width/2),out={l:[],r:[]};
  for(const [side,start,end] of [['l',0,cut],['r',cut,c.width]])for(let y=0;y<c.height;y++){
   let l=-1,r=-1;for(let x=start;x<end;x++)if(a[(y*c.width+x)*4+3]>120){if(l<0)l=x;r=x}
   if(l>=0)out[side].push([q.x+q.w*l/c.width,q.y+q.h*y/c.height],[q.x+q.w*r/c.width,q.y+q.h*y/c.height])
  }
  return lateralSoles[shoes]=out;
 }
 function lateralGroundShift(o,p){
  let max=-Infinity;const pts=solePoints(o.shoes);
  for(const side of ['l','r']){const j=rig.joints['hip_'+side],l=p.legs[side],v=-l.angle*Math.PI/180;
   for(const [x,y] of pts[side])max=Math.max(max,j[1]+Math.sin(v)*(x-j[0])+Math.cos(v)*(y-j[1])+l.dy)}
  return Number.isFinite(max)?1464-max:0;
 }

 // Render an approved pose recipe directly from the common independent parts.
 // No atlas-size frame cache is created; only the moving doll receives a canvas.
 const cuffSource={},cuffFitCache=new Map();
 // Each short garment defines its fixed waist and the two independently registered cuff centers.
 // Only the lower pattern moves. The continuous center panel avoids seams while allowing both
 // cuffs to track their own thigh; the geometry is shared by all colors and shoe selections.

 function fittedBottomMotion(g,n,im,q,o,direction,frame){
   const r=q.walk_cuff||q.walk_drape;if(!r){g.drawImage(im,q.x,q.y,q.w,q.h);return}
   // Cuffs track each thigh. A free skirt/coat hem uses its own lagging sway, not the legs.
   let dl=0,dr=0;
   const quant=v=>Math.round(Math.max(-57,Math.min(57,v))*.86/2)*2;
   if(q.walk_cuff){
    const centers=CommonAvatarDirection.lateralHemCenters(o,direction,frame,r.hem);
    if(!centers){g.drawImage(im,q.x,q.y,q.w,q.h);return}
    dl=quant(centers.l-r.left);dr=quant(centers.r-r.right);
   }else{
    const sign=direction==='right'?1:-1,phase=frame*Math.PI/36;
    dl=dr=quant(sign*(r.max_shift||12)*Math.sin(phase-.65));
   }
   const key=[n,dl,dr].join('|');
   let c=cuffFitCache.get(key);if(c){cuffFitCache.delete(key);cuffFitCache.set(key,c)}const W=im.width,H=im.height,pad=Math.ceil(64*W/q.w)+2;
   if(!c){
    if(!cuffSource[n]){const a=document.createElement('canvas');a.width=W;a.height=H;const k=a.getContext('2d',{willReadFrequently:true});k.drawImage(im,0,0);cuffSource[n]=k.getImageData(0,0,W,H).data}
    const src=cuffSource[n];c=document.createElement('canvas');c.width=W+2*pad;c.height=H;const cg=c.getContext('2d'),dest=cg.createImageData(c.width,H),d=dest.data;
    const xl=r.left==null?W*.25:(r.left-q.x)/q.w*W,xr=r.right==null?W*.75:(r.right-q.x)/q.w*W,mid=(xl+xr)/2;
    const srcPts=[0,xl,mid,xr,W],L=dl*W/q.w,R=dr*W/q.w;
    for(let y=0;y<H;y++){
     let t=Math.max(0,Math.min(1,(q.y+q.h*y/H-r.waist)/(r.hem-r.waist)));t=t*t*(3-2*t);
     const pts=[L,xl+L,mid+(L+R)/2,xr+R,W+R].map((x,i)=>srcPts[i]+t*(x-srcPts[i]));
     for(let seg=0;seg<4;seg++){
      const a=pts[seg],b=pts[seg+1];if(b<=a)continue;
      for(let x=Math.max(0,Math.ceil(a+pad));x<Math.min(c.width,Math.ceil(b+pad));x++){
       const v=srcPts[seg]+(x-pad-a)/(b-a)*(srcPts[seg+1]-srcPts[seg]);
       const ix=Math.max(0,Math.min(W-1,Math.floor(v))),jx=Math.min(W-1,ix+1),w=v-ix;
       const i=(y*W+ix)*4,j=(y*W+jx)*4,k=(y*c.width+x)*4,aa=src[i+3]*(1-w),bb=src[j+3]*w,alpha=aa+bb;
       if(alpha>0){for(let z=0;z<3;z++)d[k+z]=(src[i+z]*aa+src[j+z]*bb)/alpha;d[k+3]=alpha}
      }
     }
    }
    cg.putImageData(dest,0,0);cuffFitCache.set(key,c);if(cuffFitCache.size>32)cuffFitCache.delete(cuffFitCache.keys().next().value);
   }
   const unit=q.w/W;g.drawImage(c,q.x-pad*unit,q.y,q.w+2*pad*unit,q.h);
 }
 function drawMotion(out,o,mode,frame,direction='down',objectProp=null){
  if(!available||!o||namesForLook(o).some(n=>!imgs[n]))return false;
  o=effectiveDress(o);objectProp=objectPropFor(o,objectProp);
  const directObjectPose=window.AvatarObjectPose?.recipe(mode,frame,objectProp||{});if(directObjectPose||(o._physicalHeld&&objectProp?.image&&(direction==='up'||direction==='back')))direction='down';
  const heldObjectPose=directObjectPose||(((direction!=='up'&&direction!=='back')&&objectProp?.image&&(['stand','walk','entry-idle','float','flutter','lift'].includes(mode)||(mode==='carousel-mount-body'&&window.AvatarObjectPose?.hasOtherFit?.(objectProp.id))))?window.AvatarObjectPose?.recipe(objectProp.mode||'hold',frame,objectProp):null);
  if(direction==='up'||direction==='back'){if(CommonAvatarDirection.can(direction))return CommonAvatarDirection.draw(out,o,direction,mode,frame);return false;}
  /* ENTRY_IDLE_V1: one gentle pose, creator-only; playfield remains unchanged. */
  const idle=mode==='entry-idle',mountedBody=mode==='carousel-mount-body';
  if(!motion&&mode!=='stand'&&!idle&&!mountedBody&&!directObjectPose)return false;
  const frames=motion?.[mode==='float'?'flutter':mode];if(!frames&&mode!=='stand'&&!idle&&!mountedBody&&!directObjectPose)return false;
  const lateral=(direction==='left'||direction==='right')&&mode==='walk',p=directObjectPose||(mode==='stand'||idle||mountedBody?neutralPose():lateral?lateralPose(direction,frame,o):frames[mode==='float'?12:((Math.floor(frame)%frames.length)+frames.length)%frames.length]),g=out.getContext('2d'),sx=Math.min(out.width/1033,out.height/1522);
  if(mountedBody){p.arm_l=20;p.arm_r=-20;}
  if(idle){const t=(Number(frame)||0)/36*Math.PI*2,sway=Math.sin(t),rise=Math.sin(t*2);p.body_dy=-4+4*rise;p.head_angle=.6*sway;p.arm_l=1.7*sway;p.arm_r=-1.7*sway;}
  g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,out.width,out.height);g.setTransform(sx,0,0,sx,(out.width-1033*sx)/2,(out.height-1522*sx)/2);
  const x=p.body_dx,y=p.body_dy,j=rig.joints;if(heldObjectPose){heldObjectPose.body_dx=x;heldObjectPose.body_dy=y;}
  function grouped(angle,pivot,dx,dy,action){g.save();g.translate(dx,dy);g.translate(pivot[0],pivot[1]);g.rotate(-angle*Math.PI/180);g.translate(-pivot[0],-pivot[1]);action();g.restore()}
  function piece(n,half=null,dx=0){
   const raw=rig.parts[n],q=raw&&['acc_glasses_top','acc_aviator_smoke_top','acc_sunnies_teal_top'].includes(n)&&o.hair==='off'?{...raw,y:raw.y+47}:raw,im=colored(n,o);if(!q||!im)return;
   g.save();if(/^leg_[lr]$/.test(n)&&fittedLongs.includes(o.bottom)){const cp=rig.parts[o.bottom+'_'+n.at(-1)];g.beginPath();g.rect(0,cp.y+cp.h-14,1033,1522);g.clip()}if(o.hat&&o.hat!=='off'&&/^(hair_bun_|hair_halfup_long_)/.test(n)){g.beginPath();g.rect(0,100,1033,1460);g.clip()}if(n.startsWith('hair_')&&!['high_twintail','space_buns'].includes(o.hair)&&rig.parts['hat_'+o.hat]?.worn_hair_clip){g.beginPath();g.rect(0,rig.parts['hat_'+o.hat].worn_hair_clip,1033,1522);g.clip()}if(q.clipHeight){g.beginPath();g.rect(q.x+dx,q.y,q.w,q.clipHeight);g.clip()}
   if(!half){if(n.startsWith('shirt_'))fittedShirt(g,im,q,o.bottom!=='overalls');else if(mode==='carousel-mount-body'&&q.walk_drape&&(o.bottom.startsWith('skirt_dress_')||['mustard_long','cream_scallop','cherry_gingham'].includes(o.bottom)))g.drawImage(im,q.x,q.y,q.w,Math.max(q.h*.52,q.h-132));else if((lateral&&(q.walk_cuff||q.walk_drape))||(mode==='walk'&&q.walk_drape))fittedBottomMotion(g,n,im,q,o,direction,lateral?frame:frame*6);else g.drawImage(im,q.x+dx,q.y,q.w,q.h);}
   else{const iw=im.width,cut=Math.floor(iw/2),start=half==='l'?0:cut,sw=half==='l'?cut:iw-cut;g.drawImage(im,start,0,sw,im.height,q.x+q.w*start/iw,q.y,q.w*sw/iw,q.h)}
   g.restore();
  }
  if(heldObjectPose)window.AvatarObjectPose.drawSportRear?.(g,heldObjectPose,objectProp||{});
  grouped(p.head_angle,j.neck,x+(rig.head_group_offset?.[0]||0),y+(rig.head_group_offset?.[1]||0),()=>{if(o.hair!=='off')piece(o.hair==='on'?'hair_back':'hair_'+o.hair+'_back')});
  if(!mountedBody&&!(lateral&&CommonAvatarDirection.drawLateralLegs(g,o,direction,frame)))for(const side of ['l','r'].sort((a,b)=>p.legs[b].swing-p.legs[a].swing)){const l=p.legs[side];if(lateral){grouped(l.angle,j['hip_'+side],l.dx,l.dy,()=>{piece('leg_'+side);if(longPart(o))piece(longPart(o)+'_'+side);piece('socks_'+o.socks,side)});grouped(0,j['hip_'+side],l.shoe_dx,l.shoe_dy,()=>piece('shoes_'+o.shoes,side));}else grouped(l.angle,j['hip_'+side],l.dx,l.dy,()=>{piece('leg_'+side);if(longPart(o))piece(longPart(o)+'_'+side);piece('socks_'+o.socks,side);piece('shoes_'+o.shoes,side)})}
  grouped(0,j.neck,x,y,()=>{if(o.bottom==='overalls'){g.save();g.beginPath();g.rect(0,1080,1033,442);g.clip();piece('overalls');g.restore()}else piece(o.bottom)});
  for(const side of ['l','r'])if(!heldObjectPose?.front.includes(side))grouped(p['arm_'+side],j['shoulder_'+side],x,y,()=>piece('arm_'+side,null,side==='l'?6:-6));
  grouped(0,j.neck,x,y,()=>{piece('base_torso');if(!['uniform','school_blazer'].includes(o.top))piece('shirt_'+o.top)});
  for(const side of ['l','r'])if(!heldObjectPose?.front.includes(side))grouped(p['arm_'+side],j['shoulder_'+side],x,y,()=>piece('sleeve_'+o.top+'_'+side));
  if(['uniform','school_blazer'].includes(o.top))grouped(0,j.neck,x,y,()=>piece('shirt_'+o.top));
  if(o.bottom==='overalls')grouped(0,j.neck,x,y,()=>{g.save();g.beginPath();g.rect(0,0,1033,1080);g.clip();piece('overalls');g.restore()});
  const fittedFront=heldObjectPose&&heldObjectPose.finish==='hold'&&window.AvatarObjectPose?.hasOtherFit?.(objectProp?.id);
  if(heldObjectPose&&!fittedFront)window.AvatarObjectPose.drawFront(g,heldObjectPose,o,j,piece,objectProp||{});
  grouped(p.head_angle,j.neck,x+(rig.head_group_offset?.[0]||0),y+(rig.head_group_offset?.[1]||0),()=>{piece('head');for(const side of ['l','r']){facePairNames('brows',o.brows,side).forEach(n=>piece(n));facePairNames('eyes',o.eyes,side).forEach(n=>piece(n))}for(const side of ['l','r'])blushNames(o.blush,side).forEach(n=>piece(n));piece('nose');piece('mouth_'+o.mouth);if(o.hair!=='off')piece(o.hair==='on'?((o.hat&&!['off','beret','cap','winter'].includes(o.hat))||(o.accessory&&!['off','pin_star','bow_rose','band_lavender','glasses_top'].includes(o.accessory))?'hair_front_plain':'hair_front'):'hair_'+o.hair+'_front');if(o.accessory&&o.accessory!=='off'&&!['glasses_top','aviator_smoke_top','sunnies_teal_top'].includes(o.accessory)&&(o.hair!=='off'||['band_lavender','round_cocoa','square_sky','aviator_smoke','sunnies_teal_eye'].includes(o.accessory)))piece('acc_'+o.accessory);if(o.hat&&o.hat!=='off')piece('hat_'+o.hat);if(['glasses_top','aviator_smoke_top','sunnies_teal_top'].includes(o.accessory))piece('acc_'+o.accessory)});
  if(fittedFront)window.AvatarObjectPose.drawFront(g,heldObjectPose,o,j,piece,objectProp||{});
  if(!heldObjectPose)drawCollectible(g,o,x,y);g.setTransform(1,0,0,1,0,0);return true;
 }
 // Carousel uses the same painted clothing and skin pieces, but the hip is the
 // registration point; independent bent near/far legs straddle the horse.
 const mountedCache=new Map();
 function renderMounted(o,direction='left'){
  if(!available||!o)return null;
  o=effectiveDress(o);const dir=direction==='right'?'right':'left',key=JSON.stringify([Object.keys(choices).map(k=>o[k]),o.doll,o.accessory,dir]);
  if(mountedCache.has(key))return mountedCache.get(key);
  const body=document.createElement('canvas'),front=document.createElement('canvas'),far=document.createElement('canvas');
  for(const c of [body,front,far]){c.width=512;c.height=768}
  if(!drawMotion(body,o,'carousel-mount-body',0,'down'))return null;
  function bent(c,side,near){
   const src=document.createElement('canvas');src.width=1033;src.height=1522;const sg=src.getContext('2d');
   function raw(n,half=false){const q=rig.parts[n];if(!q)return;const im=colored(n,o);if(!im)return;sg.save();if(/^leg_[lr]$/.test(n)&&fittedLongs.includes(o.bottom)){const cp=rig.parts[o.bottom+'_'+side];sg.beginPath();sg.rect(0,cp.y+cp.h-14,1033,1522);sg.clip()}if(half){const cut=Math.floor(im.width/2),x=side==='l'?0:cut,w=side==='l'?cut:im.width-cut;sg.drawImage(im,x,0,w,im.height,q.x+q.w*x/im.width,q.y,q.w*w/im.width,q.h)}else sg.drawImage(im,q.x,q.y,q.w,q.h);sg.restore()}
   raw('leg_'+side);if(longPart(o))raw(longPart(o)+'_'+side);raw('socks_'+o.socks,true);raw('shoes_'+o.shoes,true);
   const hip=rig.joints['hip_'+side],sgn=dir==='left'?-1:1,dx=near?sgn*106:-sgn*71,dy=near?106:90,dx2=near?-sgn*47:sgn*24,dy2=near?154:145;
   const g=c.getContext('2d'),z=Math.min(c.width/1033,c.height/1522),offx=(c.width-1033*z)/2,offy=(c.height-1522*z)/2;
   const x0=side==='l'?310:515,w=side==='l'?208:207;
   // Warp contiguous horizontal bands along a continuous curved thigh/shin
   // centerline. Every painted skin/sock/shoe pixel follows the same bend.
   const yStart=1083,yEnd=1468,ax=dx*1.57,ay=dy*.56,bx=dx*1.05,by=dy+dy2*.59,ex=dx+dx2,ey=dy+dy2;
   const point=t=>{const u=1-t;return [hip[0]+3*u*u*t*ax+3*u*t*t*bx+t*t*t*ex,hip[1]+3*u*u*t*ay+3*u*t*t*by+t*t*t*ey]};
   for(let y=yEnd;y>yStart;y-=5){
    const y0=Math.max(yStart,y-7),y1=y,p0=point((y0-yStart)/(yEnd-yStart)),p1=point((y1-yStart)/(yEnd-yStart)),vx=p1[0]-p0[0],vy=p1[1]-p0[1];
    const len=Math.hypot(vx,vy),theta=Math.atan2(-vx,vy),scale=len/(y1-y0);
    g.save();g.setTransform(z,0,0,z,offx,offy);g.translate(p0[0],p0[1]);g.rotate(theta);g.scale(.87,scale);g.drawImage(src,x0,y0,w,y1-y0,x0-hip[0],0,w,y1-y0+.8);g.restore();
   }
  }
  const near=dir==='left'?'l':'r',behind=near==='l'?'r':'l';bent(far,behind,false);bent(front,near,true);front.getContext('2d').drawImage(body,0,0);
  const result={front:front.toDataURL('image/png'),far:far.toDataURL('image/png')};mountedCache.set(key,result);if(mountedCache.size>24)mountedCache.delete(mountedCache.keys().next().value);return result;
 }
 const optionThumbCache=new Map();
 // Render miniature thumbnails from the exact same registered game parts; no separate look-alike art.
 function optionThumbnail(o,key,value){
  if(!available)return '';if(['other','doll'].includes(key)){if(value==='off')return 'data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="31" fill="none" stroke="#ad93b4" stroke-width="6"/><path d="M28 72 72 28" stroke="#ad93b4" stroke-width="6" stroke-linecap="round"/></svg>');if(key==='other'){const src=window.AvatarObjectPose?.optionImage?.({id:value,image:propImgs[value]});if(src)return src}return WPROP[value]?.src||''}const look={...o,[key]:value};if(key==='hairColor'&&look.hair==='off')look.hair='on';const isHair=key==='hair'||key==='hairColor',isFace=['eyes','brows','mouth','blush'].includes(key);
  if(namesForOption(o,key,value).some(n=>!imgs[n]))return '';
  const stock=[key,value,look.skin,isHair?look.hair:'',isHair?look.hairColor:'',isFace?[look.eyes,look.brows,look.mouth,look.blush].join(','):''].join('|');
  if(optionThumbCache.has(stock))return optionThumbCache.get(stock);
  const c=document.createElement('canvas');c.width=c.height=112;const g=c.getContext('2d');
  function part(n,head=false){const q=rig.parts[n];if(!q)return;const im=colored(n,look);if(!im)return;g.drawImage(im,q.x+(head?(rig.head_group_offset?.[0]||0):0),q.y+(head?(rig.head_group_offset?.[1]||0):0),q.w,q.h)}
  function view(x,y,w,h){const z=Math.min(100/w,100/h);g.setTransform(z,0,0,z,(112-w*z)/2-x*z,(112-h*z)/2-y*z)}
  if(isHair||isFace){
   if(isHair){const n=look.hair==='on'?'hair_back':'hair_'+look.hair+'_back';const q=rig.parts[n];if(["mushroom", "leaf", "wolf_layer", "wispy_lob", "blunt_long", "halfup_long", "high_twintail", "side_braid", "space_buns", "braid_crown"].includes(look.hair)&&q){const x=Math.min(177,q.x),y=Math.min(75,q.y),right=Math.max(856,q.x+q.w),bottom=Math.max(730,q.y+q.h);view(x-20,y-20,right-x+40,bottom-y+40)}else view(100,30,833,775);}else if(key==='eyes'||key==='brows')view(286,330,460,270);else if(key==='mouth')view(390,530,254,172);else view(275,500,483,162);
   if(isHair&&look.hair!=='off')part(look.hair==='on'?'hair_back':'hair_'+look.hair+'_back',true);
   part('head',true);for(const side of ['l','r']){facePairNames('brows',look.brows,side).forEach(n=>part(n,true));facePairNames('eyes',look.eyes,side).forEach(n=>part(n,true));blushNames(look.blush,side).forEach(n=>part(n,true))}
   part('nose',true);part('mouth_'+look.mouth,true);
   if(isHair&&look.hair!=='off')part(look.hair==='on'?((look.hat&&!['off','beret','cap','winter'].includes(look.hat))||(look.accessory&&!['off','pin_star','bow_rose','band_lavender','glasses_top'].includes(look.accessory))?'hair_front_plain':'hair_front'):'hair_'+look.hair+'_front',true);
  }else if(key==='dress'&&value==='off'){
   g.strokeStyle='#a98ab8';g.lineWidth=6;g.beginPath();g.arc(56,56,34,0,2*Math.PI);g.moveTo(32,80);g.lineTo(80,32);g.stroke();
  }else if(key==='dress'&&value.startsWith('dress_')){
   const names=['skirt_'+value,'shirt_'+value,'sleeve_'+value+'_l','sleeve_'+value+'_r'];const qs=names.map(n=>rig.parts[n]).filter(Boolean);const x=Math.min(...qs.map(q=>q.x)),y=Math.min(...qs.map(q=>q.y)),w=Math.max(...qs.map(q=>q.x+q.w))-x,h=Math.max(...qs.map(q=>q.y+q.h))-y;view(x-8,y-8,w+16,h+16);names.forEach(n=>part(n));
  }else if(key==='dress'&&value==='star'){
   /* ENTRY_DRESS_THUMB_V1: actual registered star top + bottom, not a second cosmetic. */
   const names=['skirt_star','shirt_star','sleeve_star_l','sleeve_star_r'];const qs=names.map(n=>rig.parts[n]);const x=Math.min(...qs.map(q=>q.x)),y=Math.min(...qs.map(q=>q.y)),w=Math.max(...qs.map(q=>q.x+q.w))-x,h=Math.max(...qs.map(q=>q.y+q.h))-y;view(x-8,y-8,w+16,h+16);
   part('skirt_star');fittedShirt(g,colored('shirt_star',look),rig.parts.shirt_star,true);part('sleeve_star_l');part('sleeve_star_r');
  }else if(key==='top'){
   const names=['shirt_'+value,'sleeve_'+value+'_l','sleeve_'+value+'_r'];const qs=names.map(n=>rig.parts[n]);const x=Math.min(...qs.map(q=>q.x)),y=Math.min(...qs.map(q=>q.y)),w=Math.max(...qs.map(q=>q.x+q.w))-x,h=Math.max(...qs.map(q=>q.y+q.h))-y;view(x-8,y-8,w+16,h+16);(['uniform','school_blazer'].includes(value)?[names[1],names[2],names[0]]:names).forEach(n=>part(n));
  }else if(key==='hat'||key==='accessory'){if(value==='off'){g.strokeStyle='#a98ab8';g.lineWidth=6;g.beginPath();g.arc(56,56,34,0,2*Math.PI);g.moveTo(32,80);g.lineTo(80,32);g.stroke()}else{const n=(key==='hat'?'hat_':'acc_')+value,q=rig.parts[n];if(q){view(q.x-8,q.y-8,q.w+16,q.h+16);part(n)}}
  }else if(key==='bottom'||key==='socks'||key==='shoes'){
   if(value==='off'){
    g.strokeStyle='#a98ab8';g.lineWidth=6;g.beginPath();g.arc(56,56,34,0,2*Math.PI);g.moveTo(32,80);g.lineTo(80,32);g.stroke();
   }else if(key==='bottom'&&longPart({bottom:value})){const lid=longPart({bottom:value});view(295,950,445,500);part(lid+'_l');part(lid+'_r');part(value)}else{const n=key==='bottom'?value:key+'_'+value,q=rig.parts[n];if(q){view(q.x-12,q.y-12,q.w+24,q.h+24);part(n)}}
  }
  const out=c.toDataURL('image/png');optionThumbCache.set(stock,out);if(optionThumbCache.size>96)optionThumbCache.delete(optionThumbCache.keys().next().value);return out;
 }
 function html(o,expr='smile',pose='stand',towel=false,direction='down'){
  const src=render(o,expr,pose,towel,direction);
  const motionAllowed=pose==='stand'&&!towel,dir=motionAllowed&&(['left','right'].includes(direction)||CommonAvatarDirection.can(direction))?direction:'down';
  return src?`<div class="wDress commonAvatar" data-common-avatar="1" data-avatar-direction="${dir}" data-avatar-motion="${motionAllowed?'enabled':'disabled'}"><img class="wLayer wCommonBody" src="${src}" alt="" draggable="false"></div>`:'';
 }
 return {lateralStride,choices,labels,skinPalette,defaults,legacyDefaults,sanitize,validName,optionThumbnail,get ready(){return preload()},preload,preloadCore,preloadForLooks,preloadOption,isReady:()=>available,render,renderMounted,html,drawMotion,objectPropFor};
})();
