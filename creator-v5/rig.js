'use strict';
const $=s=>document.getElementById(s),canvas=$('doll'),ctx=canvas.getContext('2d'),KEY='starlight-chibi22-independent-v4';
const opts={
 skin:[['peach','복숭아','#fbc8b1'],['tan','햇살','#d4a47b'],['brown','코코아','#956349']],
 top:[['cream','크림 반팔'],['blue','별빛 긴팔']],
 bottom:[['overalls','꽃 멜빵'],['shorts','카라멜 반바지']],
 socks:[['cream','크림 양말'],['blue','파란 줄 양말']],
 shoes:[['brown','밤색 구두'],['pink','분홍 운동화']],
 eyes:[['open','반짝 눈'],['closed','웃는 눈'],['round','동그란 눈']],
 brows:[['normal','기본 눈썹'],['worried','걱정 눈썹']],
 mouth:[['open','활짝'],['smile','미소']],
 blush:[['on','볼터치'],['off','없음']],
 hair:[['on','별핀 단발'],['off','머리 숨기기']]
};
const labels={skin:'피부색',top:'상의',bottom:'하의',socks:'양말',shoes:'신발',eyes:'눈',brows:'눈썹',mouth:'입',blush:'볼',hair:'헤어 (파츠 확인)'};
const desc={head:'기본 두상·귀',hair_back:'뒷머리',hair_front:'앞머리·별핀',base_torso:'기본 속옷 바디',arm_l:'왼 통팔',arm_r:'오른 통팔',leg_l:'왼 통다리',leg_r:'오른 통다리',nose:'코',mouth_open:'활짝 입',mouth_smile:'미소 입',shirt_cream:'크림 상의',sleeve_cream_l:'크림 왼 소매',sleeve_cream_r:'크림 오른 소매',shirt_blue:'별빛 상의',sleeve_blue_l:'별빛 왼 소매',sleeve_blue_r:'별빛 오른 소매',overalls:'꽃 멜빵',shorts:'카라멜 하의',socks_cream:'양말',socks_blue:'줄 양말',shoes_brown:'구두',shoes_pink:'운동화'};
const defaultLook={name:'',skin:'peach',top:'cream',bottom:'overalls',socks:'cream',shoes:'brown',eyes:'open',brows:'normal',mouth:'open',blush:'on',hair:'on'};
let look={...defaultLook},rig,imgs={},tinted={},base=false,highlight='',smoothSeams=true;
try{const d=JSON.parse(localStorage.getItem(KEY)||'null');if(d){look.name=String(d.name||'').slice(0,12);for(const k in opts)if(opts[k].some(v=>v[0]===d[k]))look[k]=d[k]}}catch{}
$('name').value=look.name;
function setTag(){$('tag').textContent=look.name.trim()||'이름 없는 새 친구'}
function makeControls(){for(const [k,values] of Object.entries(opts)){const g=document.createElement('div');g.className='group';const h=document.createElement('h3');h.textContent=labels[k];const choices=document.createElement('div');choices.className='choices';for(const [val,label,color] of values){const b=document.createElement('button');b.type='button';b.dataset.key=k;b.dataset.val=val;b.setAttribute('aria-pressed',String(look[k]===val));if(color){b.className='swatch';const d=document.createElement('span');d.className='dot';d.style.background=color;b.append(d)}b.append(document.createTextNode(label));b.addEventListener('click',()=>{look[k]=val;sync();render();});choices.append(b)}g.append(h,choices);$('controls').append(g)}}
function sync(){document.querySelectorAll('[data-key]').forEach(b=>b.setAttribute('aria-pressed',String(look[b.dataset.key]===b.dataset.val)));$('base').setAttribute('aria-pressed',String(base));setTag()}
$('name').addEventListener('input',e=>{look.name=e.target.value;setTag()});
$('save').onclick=()=>{look.name=look.name.trim();if(!/^[\p{L}\p{N} _-]{1,12}$/u.test(look.name)){$('status').textContent='1~12자의 이름을 먼저 입력해 주세요.';return}try{localStorage.setItem(KEY,JSON.stringify(look));$('status').textContent='이름과 외형 저장 완료 (운영자 시험 전용).'}catch{$('status').textContent='저장할 수 없는 브라우저입니다.'}};
$('reset').onclick=()=>{look={...defaultLook,name:look.name};base=false;highlight='';sync();render();};
$('seams').onclick=()=>{smoothSeams=!smoothSeams;$('seams').setAttribute('aria-pressed',String(smoothSeams));$('seams').textContent='이음새 보정 '+(smoothSeams?'ON':'OFF');render()};
$('base').onclick=()=>{base=!base;highlight='';sync();render()};
function load(name){return new Promise((ok,no)=>{const im=new Image();im.onload=()=>ok(im);im.onerror=()=>no(new Error(name));im.src='parts/'+name})}
const skinParts=new Set(['head','base_torso','arm_l','arm_r','leg_l','leg_r']);
const tintDelta={tan:[-39,-36,-54],brown:[-102,-101,-104]};
const clip=(x)=>Math.max(0,Math.min(255,x));
function skinImage(name){
 const src=imgs[name];if(look.skin==='peach'||!skinParts.has(name))return src;
 const k=look.skin+'-'+name;if(tinted[k])return tinted[k];
 const c=document.createElement('canvas');c.width=src.naturalWidth;c.height=src.naturalHeight;const cx=c.getContext('2d',{willReadFrequently:true});cx.drawImage(src,0,0);
 const data=cx.getImageData(0,0,c.width,c.height),p=data.data,delta=tintDelta[look.skin];
 for(let i=0;i<p.length;i+=4){if(!p[i+3]||(name==="base_torso"&&Math.floor(i/4/c.width)>69))continue;const d=p[i]-p[i+1];const w=Math.max(0,Math.min(1,(d-26)/16,(p[i]-135)/65));if(w>0){for(let j=0;j<3;j++)p[i+j]=clip(p[i+j]+delta[j]*w);}}
 cx.putImageData(data,0,0);return tinted[k]=c
}
function layers(){
 let a=[];if(look.hair==='on')a.push('hair_back');
 a.push('leg_l','leg_r');
 if(!base)a.push('socks_'+look.socks,'shoes_'+look.shoes);
 a.push('arm_l','arm_r','base_torso');
 if(!base)a.push('shirt_'+look.top,'sleeve_'+look.top+'_l','sleeve_'+look.top+'_r',look.bottom);
 a.push('head','brows_'+look.brows+'_l','brows_'+look.brows+'_r','eyes_'+look.eyes+'_l','eyes_'+look.eyes+'_r');
 if(look.blush==='on')a.push('blush_l','blush_r');
 a.push('nose','mouth_'+look.mouth);
 if(look.hair==='on')a.push('hair_front');return a
}
// The three independently drawn shirt pieces remain separate assets. Only the
// shared cloth boundary is softened, inside the silhouette. Cuff and collar
// outlines are kept. The result is cached per garment, not baked into the body.
const seamCache={};
function makeLayer(n,offsetX=0,offsetY=0){
 const c=document.createElement('canvas');c.width=canvas.width;c.height=canvas.height;
 const q=rig.parts[n];c.getContext('2d').drawImage(imgs[n],q.x+offsetX,q.y+offsetY,q.w,q.h);return c;
}
function garment(top){
 if(seamCache[top])return seamCache[top];
 const w=canvas.width,h=canvas.height,c=makeLayer('shirt_'+top),g=c.getContext('2d',{willReadFrequently:true});
 const torso=g.getImageData(0,0,w,h).data;
 const l=makeLayer('sleeve_'+top+'_l'),r=makeLayer('sleeve_'+top+'_r');
 g.drawImage(l,0,0);g.drawImage(r,0,0);
 const d=g.getImageData(0,0,w,h),src=new Uint8ClampedArray(d.data);
 const sleeveL=l.getContext('2d').getImageData(0,0,w,h).data,sleeveR=r.getContext('2d').getImageData(0,0,w,h).data;
 const alpha=(a,x,y)=>a[(y*w+x)*4+3];
 // Test the actual overlap of independently drawn shoulder/sleeve pieces.
 function near(a,x,y){for(let j=-6;j<=6;j+=6)for(let i=-6;i<=6;i+=6)if(alpha(a,x+i,y+j)>220)return true;return false}
 function inside(x,y){return [[-10,0],[10,0],[0,-10],[0,10],[-7,-7],[7,-7],[-7,7],[7,7]].every(([dx,dy])=>alpha(src,x+dx,y+dy)>240)}
 const yEnd=top==='cream'?886:979;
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
 g.putImageData(d,0,0);return seamCache[top]=c;
}
function render(){
 if(!rig)return;ctx.clearRect(0,0,canvas.width,canvas.height);const a=layers();
 const join=smoothSeams&&!base&&!/^(shirt_|sleeve_)/.test(highlight);
 for(const n of a){
  if(join&&n==='shirt_'+look.top){ctx.drawImage(garment(look.top),0,0);continue}
  if(join&&n.startsWith('sleeve_'))continue;
  const q=rig.parts[n],im=skinImage(n);if(!q||!im)continue;ctx.save();
  if(q.clipHeight&&!base){ctx.beginPath();ctx.rect(q.x,q.y,q.w,q.clipHeight);ctx.clip()}
  if(highlight===n){ctx.shadowColor='#6ead58';ctx.shadowBlur=22}
  // Tiny symmetric registration correction: joint sits inside the torso, not on the outline.
  const dx=smoothSeams?(n==='arm_l'?6:n==='arm_r'?-6:0):0;
  ctx.drawImage(im,q.x+dx,q.y,q.w,q.h);ctx.restore()
 }
 $('stageStatus').textContent=base?'기본 바디 · 팔 연결부 확인':a.length+'개 파츠 실시간 조립 · '+Object.keys(rig.parts).length+'종 독립 PNG';
 canvas.dataset.layers=a.join(',');canvas.dataset.skin=look.skin;canvas.dataset.seams=String(smoothSeams)
}
function gallery(){for(const [key,q] of Object.entries(rig.parts)){const b=document.createElement('button');b.type='button';b.className='part';b.dataset.part=key;const im=document.createElement('img');im.src='parts/'+q.file;im.alt='';const txt=document.createElement('span');txt.textContent=desc[key]||key.replace('eyes_open','반짝 눈').replace('eyes_closed','감은 눈').replace('eyes_round','동그란 눈').replace('brows_normal','기본 눈썹').replace('brows_worried','걱정 눈썹').replace('blush','볼터치').replace('_l',' 왼쪽').replace('_r',' 오른쪽');b.append(im,txt);b.onclick=()=>{highlight=highlight===key?'':key;document.querySelectorAll('.part').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.part===highlight)));render();};$('gallery').append(b)}}
async function init(){makeControls();sync();try{const res=await fetch('rig_manifest.json');if(!res.ok)throw Error('manifest');rig=await res.json();await Promise.all(Object.entries(rig.parts).map(async ([n,q])=>imgs[n]=await load(q.file)));gallery();render()}catch(e){$('stageStatus').textContent='파츠 불러오기 실패';console.error(e)}}
init();
