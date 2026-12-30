'use strict';
/* STATION_TRAIN_V1: art-only station layer and atomic game-coin ticket.
   Existing station character, seats, floor, navigation and saves remain untouched. */
const StationTrain=(()=>{
 const BASE='assets/station-train/winter/';
 const APPROVED_BASE='assets/station-train/approved-v212/';
 const APPROVED_FILES=['empty-track.webp','railcar.webp','foreground-mask.png','clock-hand-clear.webp',...Array.from({length:3},(_,i)=>['cloud-'+(i+1)+'.webp','sky-clean-'+(i+1)+'.webp']).flat()];
 const APPROVED_W=1672,APPROVED_H=941,APPROVED_CAR={x:814,y:326,w:630,h:241};
 // Keep the entire accepted winter painting at its natural 16:9 placement.
 const approvedURL=(time='day')=>APPROVED_BASE+'district21_station_winter_day.jpg?v=212'+(time==='night'?'&night=1':'');
 const isApproved=src=>typeof src==='string'&&src.includes('/approved-v212/district21_station_winter_day.jpg');
 const ASSET={day:'track-day.webp',night:'track-night.webp',mask:'track-mask.png',train:'train.webp',shell:'passenger-shell.webp',seat:'subway-bench-pair.webp',rack:'luggage-rack.svg',aisle:'aisle-runner.svg',number:'seat-number.svg'};
 // Provisional balance knob. The parent can change price without changing any logic or artwork.
 const CFG=Object.freeze({ticketCoins:2,arrivalMs:4500,stopMs:30000,departureMs:4500,waitingMs:11000,journeyMs:20000});
 const MAX_TICKETS=4;
 const PERIOD=CFG.arrivalMs+CFG.stopMs+CFG.departureMs+CFG.waitingMs; // 50s: 30s dwell + 20s to next arrival
 let timetableAnchor=null;
 function ensureAnchor(now=Date.now()){if(timetableAnchor===null)timetableAnchor=now;return timetableAnchor}
 function scheduleOffset(now=Date.now()){return Math.max(0,now-ensureAnchor(now))%PERIOD}
 function scheduleAt(elapsed){
  const p=((Math.floor(elapsed)%PERIOD)+PERIOD)%PERIOD,stopEnd=CFG.arrivalMs+CFG.stopMs,departEnd=stopEnd+CFG.departureMs;
  const nextArrival=p<CFG.arrivalMs?CFG.arrivalMs-p:PERIOD-p+CFG.arrivalMs;
  if(p<CFG.arrivalMs){const t=p/CFG.arrivalMs,ease=1-Math.pow(1-t,2);return {name:'arriving',remain:CFG.arrivalMs-p,nextArrival,x:START_X+(STOP_X-START_X)*ease}}
  if(p<stopEnd)return {name:'stopped',remain:stopEnd-p,nextArrival,x:STOP_X};
  if(p<departEnd){const t=(p-stopEnd)/CFG.departureMs;return {name:'departing',remain:departEnd-p,nextArrival,x:STOP_X+(EXIT_X-STOP_X)*t*t}}
  return {name:'waiting',remain:nextArrival,nextArrival,x:START_X}
 }
 const START_X=1700, STOP_X=712, EXIT_X=-670, TRAIN_W=612, TRAIN_H=243.36,TRAIN_Y=529-TRAIN_H;
 let station=null,overlay=null,ticketDialog=null,rideTimer=0,raf=0,epoch=0,loadPromise=null,loading=false,phaseCache='',clockSec=-1,uiSec=-1,lastAudioPhase='';
 let approvedLoadPromise=null;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const el=(tag,cl,text)=>{const n=document.createElement(tag);if(cl)n.className=cl;if(text!=null)n.textContent=text;return n};
 const button=(label,cl,fn)=>{const b=el('button',cl,label);b.type='button';b.addEventListener('click',fn);return b};
 const img=(asset,cl)=>{const n=el('img',cl);n.src=BASE+asset;n.alt='';n.draggable=false;return n};
 const pct=(x,units)=>x/units*100+'%';
 const approvedImg=(asset,cl,box)=>{const n=el('img',cl);n.src=APPROVED_BASE+asset;n.alt='';n.draggable=false;if(box){Object.assign(n.style,{left:pct(box[0],APPROVED_W),top:pct(box[1],APPROVED_H),width:pct(box[2],APPROVED_W),height:pct(box[3],APPROVED_H)})}return n;};
 function approvedLoad(){if(!approvedLoadPromise){const urls=[...APPROVED_FILES.map(f=>APPROVED_BASE+f),...['shell','seat','rack','aisle','number'].map(k=>BASE+ASSET[k])];approvedLoadPromise=Promise.all(urls.map(src=>new Promise((res,rej)=>{const i=new Image();i.onload=async()=>{try{await i.decode()}catch(_){if(!i.naturalWidth)return rej(Error(src))}res(true)};i.onerror=()=>rej(Error(src));i.src=src}))).then(()=>true).catch(e=>{console.warn('Approved station layer unavailable',e);approvedLoadPromise=null;return false})}return approvedLoadPromise;}
 function approvedClouds(visual){
   const cloudSet=el('div','stationApprovedCloudSet');
   [[673,0,246,68],[1034,0,234,67],[1320,0,272,70]].forEach((box,i)=>{
     cloudSet.append(approvedImg('sky-clean-'+(i+1)+'.webp','stationApprovedSkyClean',box));
     const cloud=approvedImg('cloud-'+(i+1)+'.webp','stationApprovedCloud',box);cloud.style.setProperty('--cloud-shift',(i===0?13:i===1?18:12)+'%');cloud.style.setProperty('--cloud-duration',(39+i*9)+'s');cloudSet.append(cloud);
   });visual.append(cloudSet);
 }
 const load=()=>loadPromise||(loadPromise=Promise.all(Object.values(ASSET).map(f=>new Promise((res,rej)=>{const i=new Image();i.onload=res;i.onerror=()=>rej(Error(f));i.src=BASE+f}))).then(()=>true).catch(e=>{console.warn('Train artwork unavailable, original station preserved',e);loadPromise=null;return false}));
 function read(){
  const state=station?.deps.state;
  if(!state?.world)return null;
  const raw=state.world.stationRideV1;
  const n=Math.max(0,Math.min(MAX_TICKETS,Math.floor(Number(raw?.tickets)||0))), j=raw?.journey;
  const journey=j&&Number.isFinite(j.departureAt)&&Number.isFinite(j.arrivalAt)&&j.arrivalAt>j.departureAt?{departureAt:j.departureAt,arrivalAt:j.arrivalAt,night:!!j.night,capacity:Math.max(1,Math.min(MAX_TICKETS,Math.floor(Number(j.capacity)||1)))}:null;
  return {tickets:n,journey}
 }
 function balance(){const s=station?.deps.state;return s?Math.max(0,Math.floor(Number(s.admin?(s.coinsReal??s.coins):s.coins)||0)):0}
 // One synchronous persisted transaction. No timer, click handler or animation can charge twice.
 function transaction(next,balanceAfter){
  const d=station?.deps,s=d?.state;if(!s?.world)return false;
  const old=s.world.stationRideV1,oldCoins=s.coins,oldReal=s.coinsReal;
  try{
   s.world.stationRideV1=next;if(balanceAfter!=null){if(s.admin)s.coinsReal=balanceAfter;else s.coins=balanceAfter;}
   if(!d.persist())throw Error('could not save game');
  }catch(err){if(old===undefined)delete s.world.stationRideV1;else s.world.stationRideV1=old;s.coins=oldCoins;if(oldReal===undefined)delete s.coinsReal;else s.coinsReal=oldReal;return false}
  d.refresh?.();return true
 }
 const active=()=>!!station&&station.stage.isConnected&&station.deps.isActive();
 function phase(now=Date.now()){
  if(!station)return {name:'waiting',remain:0,x:START_X};
  return scheduleAt(scheduleOffset(now));
 }
 function notice(text){if(station?.notice)station.notice.textContent=text}
 function closeTicket(){if(!ticketDialog)return;ticketDialog.close();ticketDialog.remove();ticketDialog=null;station?.buy?.focus();}
 function buy(q,windowRef){
  if(!active()||overlay||!ticketDialog||ticketDialog!==windowRef)return;const r=read();
  if(!r||r.journey||!Number.isInteger(q)||q<1||r.tickets+q>MAX_TICKETS)return;
  const coins=balance(),total=q*CFG.ticketCoins;
  if(coins<total){notice('코인이 부족해요.');return;}
  if(transaction({tickets:r.tickets+q,journey:null},coins-total)){
   if(typeof sfx!=='undefined')sfx.registerClose?.(q);
   closeTicket();notice('승차권 '+q+'장을 샀어요! 한 장에 친구 한 명이 탈 수 있어요.');refreshUi(true);
  }else notice('저장하지 못했어요. 코인은 그대로예요.');
 }
 function openTicket(){
  if(!active()||overlay||ticketDialog)return;const r=read();if(!r)return;
  if(r.journey){notice('이미 탑승한 여행이 있어요.');return;}
  const modal=ticketDialog=el('dialog','stationTicketPopup');modal.setAttribute('aria-label','별빛역 매표소');
  const title=el('h2','','별빛역 승차권'),info=el('p','stationPopupInfo','한 장 · '+CFG.ticketCoins+'코인 / 친구 한 명');
  const have=el('p','stationPopupHeld','보유 '+r.tickets+'장 · 최대 '+MAX_TICKETS+'장'),label=el('div','stationPopupLabel');
  const caption=el('span','stationQuantityCaption','구매 수량'),group=el('div','stationQuantityChoices'),total=el('p','stationPopupTotal'),msg=el('p','stationPopupMessage');
  const max=MAX_TICKETS-r.tickets,choices=[];let q=max>0?1:0;
  group.setAttribute('role','radiogroup');group.setAttribute('aria-label','구매 수량');total.setAttribute('aria-live','polite');msg.setAttribute('aria-live','polite');
  function choose(n,focus=false){if(n<1||n>max)return;q=n;update();if(focus)choices[n-1]?.focus()}
  for(let i=1;i<=MAX_TICKETS;i++){const b=button(i+'장','stationQuantityChoice',()=>choose(i));b.setAttribute('role','radio');b.setAttribute('aria-label',i+'장');b.dataset.quantity=String(i);b.disabled=i>max;choices.push(b);group.append(b)}
  label.append(caption,group);const submit=button('구매하기','stationTicketConfirm',()=>buy(q,modal)),cancel=button('닫기','stationTicketCancel',closeTicket);
  function update(){for(let i=0;i<choices.length;i++){const b=choices[i],selected=i+1===q;b.setAttribute('aria-checked',String(selected));b.tabIndex=selected?0:-1}
   total.textContent='합계 '+q*CFG.ticketCoins+'코인';submit.disabled=!q||q*CFG.ticketCoins>balance();msg.textContent=!q?'이미 승차권 '+MAX_TICKETS+'장이 있어요.':submit.disabled?'코인이 부족해요.':'표는 다음 열차까지 보관돼요.'}
  group.addEventListener('keydown',e=>{if(!max)return;const k=e.key;let next=q;if(k==='ArrowRight'||k==='ArrowDown')next=q%max+1;else if(k==='ArrowLeft'||k==='ArrowUp')next=(q+max-2)%max+1;else if(k==='Home')next=1;else if(k==='End')next=max;else return;e.preventDefault();choose(next,true)});
  modal.addEventListener('cancel',e=>{e.preventDefault();closeTicket()});modal.addEventListener('click',e=>{if(e.target===modal)closeTicket()});
  const card=el('div','stationPopupCard'),actions=el('div','stationPopupActions');actions.append(cancel,submit);card.append(title,info,have,label,total,msg,actions);modal.append(card);
  document.body.append(modal);update();modal.showModal();(choices[q-1]||cancel).focus({preventScroll:true});
 }
 function board(){
  if(!active()||overlay)return;const r=read();if(!r)return;
  if(r.journey){openRide(r.journey);return;}
  const p=phase();if(p.name!=='stopped'){notice('열차가 정차할 때만 탑승할 수 있어요. 표는 다음 열차에 써도 돼요.');return}
  if(!r.tickets){notice('승차권을 먼저 사 주세요.');return}
  const departureAt=Date.now()+p.remain,journey={departureAt,arrivalAt:departureAt+CFG.journeyMs,night:station.night,capacity:r.tickets};
  if(transaction({tickets:0,journey},null))openRide(journey);else notice('탑승 기록을 저장하지 못했어요. 승차권은 그대로예요.');
 }
 function ticketClerk(visual){
  const aperture=el('div','stationTicketClerk');aperture.setAttribute('aria-hidden','true');
  const clerk=el('img','stationTicketClerkFace');clerk.alt='';clerk.draggable=false;
  aperture.append(clerk);visual.append(aperture);
  const paint=()=>{if(!aperture.isConnected)return;const look={...SharedAvatar.defaults(0),skin:'sand',hair:'short',hairColor:'black',eyes:'open',mouth:'smile',blush:'on',top:'blue',bottom:'school_slacks',hat:'cap',shoes:'brown'};const uri=SharedAvatar.render(look,'smile','stand',false,'down');if(uri)clerk.src=uri};
  if(typeof SharedAvatar!=='undefined'){if(SharedAvatar.isReady())queueMicrotask(paint);else SharedAvatar.preloadCore().then(paint)}
 }
 function makeClock(approved=false){
  const face=el('div','stationRealClock');face.setAttribute('role','img');face.setAttribute('aria-label','현재 시각');
  if(approved){const plate=approvedImg('clock-hand-clear.webp','stationApprovedClockPlate');face.append(plate)}
  const hour=el('span','stationClockHour'),minute=el('span','stationClockMinute'),second=el('span','stationClockSecond'),hub=el('i','stationClockHub');
  face.append(hour,minute,second,hub);return face
 }
 function updateClock(now=Date.now()){
  if(!station?.clock)return;const d=new Date(now),sec=d.getSeconds();
  if(Math.floor(now/1000)===clockSec)return;clockSec=Math.floor(now/1000);
  const m=d.getMinutes(),h=d.getHours();
  station.clock.style.setProperty('--hour-angle',((h%12)*30+m*.5+sec/120)+'deg');
  station.clock.style.setProperty('--minute-angle',(m*6+sec*.1)+'deg');
  station.clock.style.setProperty('--second-angle',(sec*6)+'deg');
  station.clock.setAttribute('aria-label','현재 시각 '+String(h).padStart(2,'0')+':'+String(m).padStart(2,'0')+':'+String(sec).padStart(2,'0'))
 }
 function refreshUi(force=false){
  if(!station)return;const r=read()||{tickets:0,journey:null},p=phase(),s=Math.ceil((p.name==='departing'?p.nextArrival:p.remain)/1000);
  const k=p.name+'|'+s+'|'+balance()+'|'+r.tickets+'|'+!!r.journey;
  if(!force&&k===phaseCache)return;phaseCache=k;
  let status=p.name==='arriving'?'열차 도착 '+s+'초 전':p.name==='stopped'?'정차 중 · 출발까지 '+s+'초':p.name==='departing'?'열차 출발 중 · 다음 열차 '+s+'초 전':'다음 열차 '+s+'초 전';
  station.status.textContent=status;station.ticketLabel.textContent='승차권 '+r.tickets+'장';
  station.buy.disabled=!!r.journey;
  station.board.hidden=!r.journey;station.board.disabled=!r.journey;
  station.board.textContent='여행 이어가기';
  station.door.hidden=p.name!=='stopped';station.door.disabled=!!r.journey;
  station.door.setAttribute('aria-label',r.tickets?'정차한 기차 문으로 탑승':'승차권을 먼저 사 주세요');
  station.visual.dataset.trainPhase=p.name;
 }
 function positionCar(p){
  if(!station)return;let x=reduced.matches?(p.name==='stopped'?STOP_X:START_X):p.x;
  if(station.approved){
    const from=APPROVED_W+5,stop=APPROVED_CAR.x,exit=-APPROVED_CAR.w-5;
    x=p.name==='stopped'?stop:p.name==='arriving'&&!reduced.matches?from+(stop-from)*(START_X-p.x)/(START_X-STOP_X):p.name==='departing'&&!reduced.matches?stop+(exit-stop)*(STOP_X-p.x)/(STOP_X-EXIT_X):from;
    station.car.style.left=pct(x,APPROVED_W);
  }else station.car.style.left=pct(x,1664);
  station.visual.dataset.trainPhase=p.name;
 }
 function tick(){
  if(!active()){clear();return;}
  const p=phase();if(p.name!==lastAudioPhase){lastAudioPhase=p.name;if(!overlay&&typeof sfx!=='undefined'){if(p.name==='arriving'||p.name==='departing')sfx.trainRolling?.();if(p.name==='stopped')sfx.trainBell?.()}}// Actual car position is derived from one clock, matching the board gate and countdown.
  positionCar(p);updateClock();refreshUi();
  raf=requestAnimationFrame(tick);
 }
 function ridePhase(now,j){return now<j.departureAt?'stationary':now<j.arrivalAt?'moving':'arrived'}
 function createScenery(){
  const frame=el('div','trainTravelScenery'),sky=el('div','trainTravelSky'),mounts=el('div','trainMountains'),ground=el('div','trainSnowGround');
  frame.append(sky,mounts,ground);
  const row=el('div','trainTrees');
  for(let repeat=0;repeat<2;repeat++)for(const [x,y,w,kind] of [[1,15,7,'fir'],[9,8,5,'fir'],[17,5,9,'tree'],[26,17,5.5,'fir'],[34,3,8.3,'fir'],[42,13,6,'tree'],[49,6,8,'fir']]){
   const n=el('img','trainSceneryTree');n.src='assets/plaza-layered/winter-day/layers/'+kind+'.webp';n.alt='';n.draggable=false;
   Object.assign(n.style,{left:(x+repeat*50)+'%',bottom:y+'%',width:w+'%'});row.append(n)
  }
  frame.append(row);return frame;
 }
 function openRide(j){
  if(overlay||!station)return;const o=overlay=el('section','stationTrainRide');o.id='stationTrainInterior';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label','별빛 여행 열차');
  o.dataset.rideTime=j.night?'night':'day';o.dataset.ridePhase=ridePhase(Date.now(),j);
  const frame=el('div','trainInteriorStage'),scenery=createScenery(),shell=img(ASSET.shell,'trainInteriorShell');
  frame.append(scenery,shell);
  const aisle=img(ASSET.aisle,'trainInteriorAisle');frame.append(aisle);
  for(const x of [19.3,50,80.7]){const rack=img(ASSET.rack,'trainInteriorRack');rack.style.left=x+'%';frame.append(rack)}
  for(const x of [26,74]){
   const bench=img(ASSET.seat,'trainInteriorSeat trainBench');bench.style.left=x+'%';frame.append(bench);
  }
  for(const [index,x] of [17,35,65,83].entries()){
   const snap=el('span','trainSeatSnap');snap.dataset.trainSeat=String(index);snap.style.left=x+'%';snap.setAttribute('aria-hidden','true');frame.append(snap);
   const label=el('span','trainSeatNumber trainBenchNumber',String(index+1).padStart(2,'0'));label.style.left=x+'%';frame.append(label)
  }

  o.append(frame);
  const header=el('header','trainRideHeader');
  const title=el('div','trainRideTitle','별빛 여행 열차'),desc=el('div','trainRideStatus'),exit=button('역으로 돌아가기','trainRideExit',()=>closeRide(true));
  header.append(title,desc,exit);o.append(header);
  document.body.append(o);station.deps.setInert?.(true);
  if(typeof PlayVenueActors!=='undefined')PlayVenueActors.attach(o,'train',{maxChars:j.capacity||1});
  let rideAudio='',rideAudioAt=0;function rTick(){
   if(!overlay||overlay!==o)return;
   const now=Date.now(),q=ridePhase(now,j);o.dataset.ridePhase=q;if(typeof sfx!=='undefined'){if(q!==rideAudio){rideAudio=q;if(q==='moving'||q==='arrived')sfx.trainBell?.()}if(q==='moving'&&now-rideAudioAt>2800){rideAudioAt=now;sfx.trainRolling?.()}}
   const t=q==='stationary'?'출발까지 '+Math.max(0,Math.ceil((j.departureAt-now)/1000))+'초':q==='moving'?'눈꽃 마을을 여행하고 있어요 · '+Math.max(0,Math.ceil((j.arrivalAt-now)/1000))+'초':'도착했어요! 편할 때 역으로 돌아가세요.';
   if(desc.textContent!==t)desc.textContent=t;
  }
  rTick();rideTimer=setInterval(rTick,150);exit.focus();
 }
 function closeRide(finish){
  if(!overlay)return;
  if(finish){const r=read();if(!r||!transaction({tickets:r.tickets,journey:null},null)){notice('저장하지 못했어요. 여행 기록을 유지한 채 역으로 돌아가요.');}}
  clearInterval(rideTimer);rideTimer=0;
  if(typeof PlayVenueActors!=='undefined')PlayVenueActors.detach(overlay);
  overlay.remove();overlay=null;station?.deps.setInert?.(false);refreshUi(true);station?.board?.focus();
 }
 function clear(removeRide=true){
  ++epoch;loading=false;cancelAnimationFrame(raf);raf=0;
  if(removeRide&&overlay)closeRide(false);
  if(ticketDialog)closeTicket();
  if(station){station.visual.remove();station.ui.remove();station.door.remove();station.buy.remove();station=null;}
  phaseCache='';clockSec=-1;lastAudioPhase='';
 }
 async function sync(stage,src,deps){
  const m=/district21_station_winter_(day|night)\.jpg(?:\?|$)/.exec(src||'');
  if(!m||!stage||!deps.isActive()){clear();return false;}
  const approved=isApproved(src),night=approved?/[?&]night=1(?:&|$)/.test(src):m[1]==='night';
  if(station?.stage===stage&&station.night===night&&station.approved===approved&&station.visual.isConnected){station.deps=deps;return true;}
  // Clear previous scene immediately; original image remains visible until all art loads.
  clear();const t=++epoch;loading=true;if(!await (approved?approvedLoad():load())||t!==epoch||!deps.isActive()){loading=false;return false}
  loading=false;
  const visual=el('div','stationTrainVisual'+(approved?' stationApprovedVisual':''));visual.dataset.trainTime=night?'night':'day';visual.setAttribute('aria-hidden','true');
  const patch=approved?approvedImg('empty-track.webp','stationTrackPatch stationApprovedTrackPatch',[800,315,655,264]):img(night?ASSET.night:ASSET.day,'stationTrackPatch');visual.append(patch);
  const mask=el('div','stationTrainMask'),car=el('div','stationTrainCar'),body=approved?approvedImg('railcar.webp','stationTrainBody'):img(ASSET.train,'stationTrainBody');
  Object.assign(car.style,approved?{top:pct(APPROVED_CAR.y,APPROVED_H),width:pct(APPROVED_CAR.w,APPROVED_W),height:pct(APPROVED_CAR.h,APPROVED_H),left:pct(APPROVED_W+5,APPROVED_W)}:{top:pct(TRAIN_Y,936),width:pct(TRAIN_W,1664),height:pct(TRAIN_H,936),left:pct(START_X,1664)});
  car.append(body);
  if(!approved){for(const x of [16.0,29.1,70.9,84.1]){const wheel=el('span','stationWheel');wheel.style.left=x+'%';car.append(wheel)}
   for(let i=0;i<3;i++){const puff=el('span','stationPuff');puff.style.left=(17+i*28)+'%';puff.style.animationDelay=(-i*.58)+'s';car.append(puff)}}
  mask.append(car);visual.append(mask);if(approved)approvedClouds(visual);ticketClerk(visual);const clock=makeClock(approved);visual.append(clock);
  stage.append(visual);
  const view=stage.closest('#wStageView'),ui=el('div','stationTicketUi');
  const line=el('div','stationTicketLine'),status=el('b','stationDepartureStatus','열차 도착 준비 중'),ticketLabel=el('span','stationTicketCount','승차권 0장');
  line.append(status,ticketLabel);
  const actions=el('div','stationTicketActions'),buyBtn=button('','stationTicketBooth',openTicket),boardBtn=button('여행 이어가기','stationTrainBoard',board);
  buyBtn.setAttribute('aria-label','왼쪽 매표소 승차권 구입');if(approved)buyBtn.classList.add('stationApprovedBooth');stage.append(buyBtn);
  boardBtn.hidden=true;boardBtn.disabled=true;actions.append(boardBtn);
  const msg=el('small','stationTicketNotice','정차한 기차에 표로 탑승해요. 표는 다음 열차까지 보관돼요.');msg.setAttribute('role','status');
  ui.append(line,actions,msg);view.append(ui);
  const door=button('','stationBoardDoor',board);door.hidden=true;door.style.left=approved?pct(1128,APPROVED_W):pct(STOP_X+TRAIN_W*.5,1664);door.style.top=approved?pct(445,APPROVED_H):pct(TRAIN_Y+TRAIN_H*.52,936);if(approved)door.classList.add('stationApprovedBoardDoor');
  door.setAttribute('aria-label','정차한 기차 문으로 탑승');stage.append(door);
  station={stage,night,approved,deps,anchor:ensureAnchor(),visual,car,clock,ui,door,status,ticketLabel,buy:buyBtn,board:boardBtn,notice:msg};
  positionCar(phase());refreshUi(true);updateClock();raf=requestAnimationFrame(tick);return true;
 }
 function onVisibility(){if(station)updateClock()}
 document.addEventListener('visibilitychange',onVisibility);
 return Object.freeze({sync,clear,approvedURL,isApproved,scheduleOffset,scheduleAt,period:PERIOD,config:CFG});
})();
