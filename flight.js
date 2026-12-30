// Ignarion • Forest of hungry blossoms. Coordinates are in flight units.
function mountFlight(host){
 const root=document.createElement('section')
 root.id='flight'
 root.innerHTML=`<canvas aria-label="Ліс хижих рослин"></canvas>
 <div class="hud" hidden><span class="score"></span><span class="track"><i></i></span><button aria-label="Пауза">Ⅱ</button></div>
 <div class="notice" role="status" hidden></div>
 <button class="wand" hidden aria-label="Відбити паличкою"></button>
 <button class="loot" hidden><span></span></button>
 <button class="shield" hidden aria-label="Магічний щит">🛡</button>
 <div class="cup-controls" hidden aria-label="Керування перегонами">
 <div class="cup-steer"><button data-key="ArrowUp" aria-label="Вище">↑</button><button data-key="ArrowLeft" aria-label="Ліворуч">←</button><button data-key="ArrowRight" aria-label="Праворуч">→</button><button data-key="ArrowDown" aria-label="Нижче">↓</button></div>
 <div class="cup-actions"><button data-key="KeyD">Дрифт</button><button data-key="KeyA">Газ</button><button data-key="KeyB">Гальмо</button></div>
 </div>
 <div class="veil"><div class="flight-card"><div class="folio"></div><div class="rider"></div></div></div>`
 host.replaceChildren(root)
 const q=s=>root.querySelector(s),cv=q('canvas'),g=cv.getContext('2d'),hud=q('.hud'),shield=q('.shield'),score=q('.score'),bar=q('.track i'),veil=q('.veil'),folio=q('.folio')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 const life=new AbortController(),on=(el,event,fn)=>el.addEventListener(event,fn,{signal:life.signal})
 let state='load',ride=player.flight?.ride===1?1:0,raf=0,prev=0,pointer=null
 let lastTap=null,race=null,mapTop,mapLeft
 let forest,atlas,riders,run,W,H,scale,top,heroX
 const loot=q('.loot'),wand=q('.wand'),notice=q('.notice'),controls=q('.cup-controls'),keys=new Set(),heldPointers=new Map(),keyboardKeys=new Set()
 const syncKeys=()=>{keys.clear();for(const k of keyboardKeys)keys.add(k);for(const k of heldPointers.values())keys.add(k)}
 for(const b of controls.querySelectorAll('[data-key]')){
   const k=b.dataset.key
   on(b,'pointerdown',e=>{if(state!=='play'||!race)return;e.preventDefault();b.setPointerCapture(e.pointerId);heldPointers.set(e.pointerId,k);syncKeys();b.dataset.held='true'})
   for(const event of ['pointerup','pointercancel','lostpointercapture'])on(b,event,e=>{heldPointers.delete(e.pointerId);syncKeys();b.dataset.held=String([...heldPointers.values()].includes(k))})
 }
 const maps=[
   ['Ліс хижих рослин','moss',12,895,136,4,'Облітай квіти й торкайся кліток із котиками.'],
   ['Долина водоспадів','falls',20,852,164,3,'Між рухомими уступами чатують кажани. Відбивай вогняні кулі!'],
   ['Грибна печера','dusk',30,815,195,3,'Стережися шипів, високих квітів і подвійних атак.']
 ]
 let level=player.flight?.level||0,worlds,ledges,magic,checkpoint,end,count,gap,speed,hearts
 const recordFor=()=>player.flight?.routes?.[level]
 const clamp=(n,a,b)=>Math.max(a,Math.min(n,b)),rand=n=>Math.sin(n*713.92)*.5+.5
 const watch=new MutationObserver(()=>{if(!root.isConnected){race?.dispose?.();life.abort();cancelAnimationFrame(raf);watch.disconnect()}})
 watch.observe(document.body,{childList:true,subtree:true})
 function panel(mode,title){
   state=mode;lastTap=null;keys.clear();keyboardKeys.clear();heldPointers.clear();for(const b of controls.querySelectorAll('[data-key]'))b.dataset.held='false';controls.hidden=true;pointer=null;cancelAnimationFrame(raf)
   loot.hidden=hud.hidden=shield.hidden=wand.hidden=notice.hidden=true;veil.hidden=false;veil.scrollTop=0
   folio.innerHTML='<div class="eyebrow">Поле польотів  ✦  0'+(level+1)+'</div><h2 class="flight-title">'+title+'</h2>'
   q('.rider').style.backgroundPosition=ride?'center bottom':'center top'
 }
 function line(text,cls='tip'){const p=document.createElement('div');p.className=cls;p.textContent=text;folio.append(p);return p}
 function btn(text,fn,where=folio,cls=''){
   const b=document.createElement('button');b.type='button';b.textContent=text;b.onclick=fn;b.className=cls;where.append(b);return b
 }
 function leave(){race?.dispose?.();player.location='academy';saveGame();renderCampus()}
 function exits(){
   const row=line('','row');btn('До академії',leave,row)
   FieldMagic.discoveries(folio,true)
 }
 const raceTip='Керуй стрілками або веди пальцем по трасі. Утримуй «Дрифт» і повертай, а коли шкала заряду заповнена приблизно на 2/3 — торкнись палички. Повтори тричі. Газ прискорює, гальмо сповільнює. Праворуч — бонус. На клавіатурі: стрілки, D, A, B, пробіл і S.'
 const files=['skyway','racers','cup-items','students','sky-props','realms-b','realms-a','dusk']
 let art=null,course=player.broomCup?.last??0,cupMode='campaign'
 const unlocked=()=>{let n=0;while(n<9&&(player.broomCup?.tracks?.[n]?.campaignBest??player.broomCup?.tracks?.[n]?.best??6)<=3)n++;return n}
 async function raceMenu(){
   race?.dispose?.();race=null;cv.hidden=true
   if(cupMode==='campaign')course=Math.min(course,unlocked())
   panel('raceMenu','Кубок небесних веж')
   root.classList.add('racing')
   const modes=line('','row');for(const [id,title] of [['campaign','Кампанія'],['single','Одиночні перегони']])btn(title,()=>{cupMode=id;raceMenu()},modes).setAttribute('aria-pressed',String(cupMode===id));
   if(cupMode==='campaign')line('Потрап до трійки лідерів, щоб відкрити наступну трасу.','record');
   const grid=line('','circuits')
   SKY_COURSES.forEach(([title,n,tile],i)=>{
     const locked=cupMode==='campaign'&&i>unlocked();const b=btn((locked?'🔒 ':'')+(i+1)+' · '+title,()=>{course=i;raceMenu()},grid);b.disabled=locked
     b.setAttribute('aria-pressed',String(i===course))
     b.style.backgroundImage='linear-gradient(transparent,#05131be8),url(./'+files[n]+'.webp)'
     b.style.backgroundSize='100% 100%,'+(n===5||n===6?'200% 200%':'cover')
     b.style.backgroundPosition='center,'+(tile%2?'right':'left')+' '+(tile>1?'bottom':'top')
   })
   const rec=player.broomCup?.tracks?.[course]
   line('2 кола  ·  6 учасників  ·  '+(7200+600*course)+' м'+(rec?'  ·  Рекорд '+rec.time.toFixed(1)+' с':''),'record')
   line(SKY_COURSES[course][3]+'. '+raceTip)
   const row=line('','row')
   const startButton=btn('Завантаження…',beginRace,row,'sun');startButton.disabled=true
   btn('До вибору рівня',menu,row)
   try{
     art??=await Promise.all(files.map(async name=>{const img=new Image();img.src='./'+name+'.webp';await img.decode();return img}))
     startButton.disabled=false;startButton.textContent='Старт перегонів'
   }catch{startButton.textContent='Спробувати ще раз';startButton.onclick=raceMenu;startButton.disabled=false}
 }
 function beginRace(){
   race?.dispose?.();run=null;fit()
   race=createBroomCup(art,score,bar,wand,notice,reduced,(place,time,details)=>{
     panel('raceResult',place===1?'Перемога!':place+' місце')
     const old=player.broomCup
     const previous=old?.tracks?.[course]
     const record={time:Math.min(previous?.time??Infinity,time),best:Math.min(previous?.best??6,place),wins:(previous?.wins||0)+Number(place===1),bestLap:Math.min(previous?.bestLap??Infinity,details?.bestLap??time),medal:Math.min(previous?.medal??6,place),campaignBest:cupMode==='campaign'?Math.min(previous?.campaignBest??previous?.best??6,place):previous?.campaignBest??previous?.best??6}
     const cup={...old,last:course,tracks:{...old?.tracks,[course]:record},time:Math.min(old?.time??Infinity,time),best:Math.min(old?.best??6,place),wins:(old?.wins||0)+Number(place===1)}
     const reward=[0,30,18,10,6,4,2][place]
     const candidate={...player,broomCup:cup,coins:player.coins+reward,lastSaved:new Date().toISOString()}
     line(SKY_COURSES[course][0]+' · Час '+time.toFixed(1)+' с  ·  '+place+' / 6')
     if(details){
       line('Найкраще коло: '+details.bestLap.toFixed(1)+' с · '+(['','Золота медаль','Срібна медаль','Бронзова медаль'][place]||'Без медалі'),'record')
       const resultList=line('','cup-results')
       for(const [index,r] of details.rankings.entries()){
         const row=document.createElement('div')
         row.textContent=(index+1)+'. '+['Ти','Ліора','Ейден','Міра','Рен','Селін'][r.id]+' — '+(r.time===null?'ще на трасі':r.time.toFixed(1)+' с')
         resultList.append(row)
       }
     }
     if(persistHero(candidate)){Object.assign(player,candidate);updateHeader();line('Рекорд '+record.time.toFixed(1)+' с  ·  +'+reward+' аурінів','record')}
     else line('Не вдалося зберегти результат')
     if(course<9&&(cupMode==='single'||unlocked()>course))btn('Наступна траса',()=>{course++;raceMenu()},folio,'sun')
     btn('Усі траси',raceMenu);btn('Ще одні перегони',beginRace);btn('До вибору рівня',menu);exits()
   },loot,course)
   race.unlockSound?.();play()
 }
 function menu(){
   race?.dispose?.();race=null;root.classList.remove('racing');shield.hidden=true

   const [title,art,n,spacing,pace,hp,tip]=maps[level]
   forest=worlds[level];count=n;gap=spacing;speed=pace;hearts=hp;end=count*gap+450
   root.style.backgroundImage='url(./'+art+'.webp)'
   cv.hidden=true;checkpoint=null
   panel('menu',title)
   const nav=line('','row routes')
   maps.forEach((m,i)=>btn((i+1)+' · '+['Ліс','Водоспади','Печера'][i]+(player.flight?.routes?.[i]?.wins?' ✓':''),()=>{level=i;menu()},nav).setAttribute('aria-pressed',String(level===i)))
   btn('Перегони на мітлах',raceMenu,nav,'race-tab')
   const rec=recordFor()
   line(['Легко','Складніше','Експерт'][level]+' · '+n+' ділянок · '+hp+' ♥'+(rec?' · Рекорд '+rec.best+' ✦':''),'record')
   const row=line('','row')
   ;['Мітла','Літаючий килим'].forEach((label,i)=>btn(label,()=>{ride=i;menu()},row).setAttribute('aria-pressed',String(i===ride)))
   line(tip+' Веди пальцем у будь-який бік. Відпусти — висота збережеться. Двічі торкнися екрана, щоб відбити кулю паличкою.')
   btn('Почати політ',start,folio,'sun');exits()
 }
 function start(){
   checkpoint=null
   fit()
   end=count*gap+450
   run={x:0,y:270,dx:0,v:0,t:0,hp:hearts,safe:0,guard:0,cool:0,magnet:0,spell:0,reload:0,stars:0,gems:[],cats:[],items:[],rocks:[],buds:[],dust:[],spikes:[],bats:[],shots:[],marks:[],rescues:[],trials:[],bonus:0,msg:0,hurt:0,blocked:0,lag:0,edgeTime:0}
   const r=run
   const item=(x,y,k='star',id=0)=>r.items.push({x,y,k,id})
   for(let j=0;j<9;j++)item(165+j*52,270-105*Math.sin(j*.28))
   let extra=0
   for(let j=0;j<count;j++){
     if(j===3||j===Math.floor(count*.66)||(level===2&&j===12)){
       const start=820+gap*j+extra-135
       const n=[9,6,5][level],pitch=[138,230,285][level]
       const trial={start,hits:0,targets:[],finish:start+n*pitch}
       const flip=r.trials.length%2?-1:1
       for(let k=0;k<n;k++){
         trial.targets.push({x:start+k*pitch,y:270+flip*[132,119,97][level]*Math.sin(k*[.76,1.58,2.1][level]),k})
       }
       extra+=n*pitch+200;r.trials.push(trial)
     }
     const x=820+gap*j+extra,side=Math.sin(j*4.3+level+1)>0?1:-1
     const y=270+Math.sin(j*2.7)*36,pattern=(j+level)%5
     const rock=(xx,yy,w,h,amp=0)=>r.rocks.push({x:xx,y:yy,base:yy,w,h,amp,phase:j*1.72})
     const gate=j%2===1
     if(gate){
       const mid=level===1?270+68*Math.sin(j):y
       const span=level===2?94:113
       rock(x,mid-span,224,79,level===1?26:0)
       rock(x,mid+span,224,79,level===1?26:0)
       item(x,mid,'gem',Math.floor(j/2))
       for(let i=-3;i<=3;i++)if(i)item(x+i*53,mid)
     }else{
       if(level&&pattern===2){
         rock(x-108,146,193,96,28);rock(x+105,394,193,96,28)
         for(let i=-4;i<=4;i++)item(x+50*i,270-i*12)
       }else{
         rock(x,y,level===2?310:264,130,level?42:0)
         for(let i=-3;i<=3;i++)for(const d of [-1,1])item(x+i*56,y+d*(146-i*i*3))
       }
     }
     if(!level||pattern===0||pattern===3||level===2&&pattern===4)
       r.buds.push({x:x+315,side,offset:j*1.73})
     else r.spikes.push({x:x+312,side,h:100+pattern*22})
     if(level&&j%3===2)r.spikes.push({x:x-285,side:-side,h:108+level*15})
     if(j%4===1)item(x+350,270-side*128,'cat',Math.floor(j/4))
     if(j%5===4)item(x+424,270,'heart')
     if(j>0&&j%6===0)r.marks.push(x-378)
     if((!level&&j>=3&&j%4===3)||(level===1&&j%2===0)||level===2){
       r.bats.push({x:x+190,base:270+side*94,phase:j*2,shots:level===2&&j%3===2?2:1,fire:0})
     }
   }
   end+=extra;play()
 }
 function note(text){notice.hidden=false;notice.textContent=text;run.msg=1.6}
 function resumeMark(){
   run=structuredClone(checkpoint);run.hp=hearts;run.safe=2;run.hurt=0;run.shots=[];run.dx=run.lag=run.blocked=run.edgeTime=0;run.y=270;play()
 }
 function play(){
   state='play';veil.hidden=true;cv.hidden=hud.hidden=wand.hidden=false;shield.hidden=!!race;loot.hidden=!race;controls.hidden=!race;prev=0
   raf=requestAnimationFrame(loop)
 }
 function pause(){
   if(state!=='play')return
   if(race){panel('pause','Пауза');line(raceTip);btn('Продовжити',play,folio,'sun');btn('До вибору рівня',menu);exits();return}
   panel('pause','Пауза')
   line('Два швидкі дотики або пробіл — паличка. Рухайся пальцем чи стрілками. Щит — кнопка або S.')
   btn('Продовжити',play,folio,'sun');btn('До вибору рівня',menu);exits()
 }
 function finish(win){
   const r=run,old=recordFor()||{best:0,cats:[],gems:[],wins:0}
   const merge=key=>[...new Set([...old[key],...r[key]])]
   const next={best:Math.max(old.best,r.stars),cats:merge('cats'),gems:merge('gems'),wins:old.wins+Number(win)}
   const fresh=next.gems.length-old.gems.length
   const prize=5*fresh+10*(next.cats.length-old.cats.length)+(win?10+level*10+Math.floor(r.stars/5):0)
   panel('result',win?'Рівень пройдено!':'Політ завершено')
   line(Math.floor(clamp(r.x/end,0,1)*100)+'%  ·  '+r.stars+' ✦  ·  '+r.gems.length+' / '+(count/2)+' 💎  ·  '+r.cats.length+' / '+r.items.filter(o=>o.k==='cat').length+' 🐈‍⬛','record')
   line('Бездоганні випробування · '+r.bonus+' / '+r.trials.length,'record')
   const status=line('')
   function commit(){
     const flight={...player.flight,ride,level,routes:{...player.flight?.routes,[level]:next}}
     const candidate={...player,flight,coins:player.coins+prize,crystals:player.crystals+fresh,lastSaved:new Date().toISOString()}
     if(!persistHero(candidate)){status.textContent='Не вдалося зберегти результат. Перевір, чи гра відкрита в іншій вкладці.';return false}
     Object.assign(player,candidate);updateHeader()
     status.textContent='Збережено · Рекорд '+next.best+' ✦  ·  +'+prize+' аурінів'
     return true
   }
   if(!commit()){const b=btn('Повторити збереження',()=>{if(commit())b.remove()})}
   if(!win&&checkpoint)btn('З контрольної точки',resumeMark,folio,'sun')
   if(win&&level<2)btn('Наступний рівень',()=>{level++;menu()},folio,'sun')
   btn('Ще один політ',start);btn('До вибору рівня',menu);exits()
 }
 function guard(){if(!race&&state==='play'&&run.cool<=0){run.guard=3;run.cool=11}}
 loot.onclick=()=>{if(state==='play')race?.use()}
 q('.hud button').onclick=pause;shield.onclick=guard
 function cast(){
   if(race){if(state==='play')race.cast();return}
   if(state!=='play'||run.reload>0||run.spell>0)return
   run.spell=.57;run.reload=.88
 }
 wand.onclick=cast
 // The playable body of each branch is narrower than its decorative curls.
 // Sweep one axis at a time so even a fast swipe slides along solid ground.
 function halfWidth(o){return o.w*.455+20}
 function halfHeight(o){return o.h*(level?.29:.24)+19}
 function horizontal(x,y,delta){
   for(const o of run.rocks){
     if(Math.abs(y-o.y)>=halfHeight(o)-.001)continue
     const edge=o.x-Math.sign(delta)*halfWidth(o)
     if(delta>0&&x<=edge+.001)delta=Math.min(delta,Math.max(0,edge-x))
     else if(delta<0&&x>=edge-.001)delta=Math.max(delta,Math.min(0,edge-x))
   }
   return delta
 }
 function vertical(x,y,delta){
   for(const o of run.rocks){
     if(Math.abs(x-o.x)>=halfWidth(o)-.001)continue
     const edge=o.y-Math.sign(delta)*halfHeight(o)
     if(delta>0&&y<=edge+.001)delta=Math.min(delta,Math.max(0,edge-y))
     else if(delta<0&&y>=edge-.001)delta=Math.max(delta,Math.min(0,edge-y))
   }
   return delta
 }
 // Relative drag keeps the rider visible above the player's thumb.
 function steer(x,y){
   if(race){race.move(x/W,y/H);return}
   const r=run,old=r.y
   const sx=clamp(r.dx+x,Math.min(r.dx,78-heroX),W*.8-heroX)-r.dx
   const sy=clamp(r.y+y,68,472)-r.y
   const n=Math.max(1,Math.ceil(Math.max(Math.abs(sx),Math.abs(sy))/6))
   for(let i=0;i<n;i++){
     r.dx+=horizontal(r.x+r.dx,r.y,sx/n)
     r.y+=vertical(r.x+r.dx,r.y,sy/n)
   }
   // A deliberate horizontal swipe overrides automatic recentring.
   if(x)r.lag=0
   r.v=clamp((r.y-old)*28,-300,300)
 }
 on(cv,'pointerdown',e=>{
   if(state!=='play'||pointer!==null)return
   pointer={id:e.pointerId,x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY,time:e.timeStamp,moved:false};cv.setPointerCapture(e.pointerId)
 })
 function drag(e){
   if(pointer?.id!==e.pointerId||state!=='play')return
   if(!pointer.moved){
     if(Math.hypot(e.clientX-pointer.startX,e.clientY-pointer.startY)<6)return
     pointer.moved=true;lastTap=null
   }
   const rect=cv.getBoundingClientRect()
   steer((e.clientX-pointer.x)*W/rect.width,(e.clientY-pointer.y)*H/rect.height)
   pointer.x=e.clientX;pointer.y=e.clientY
 }
 on(cv,'pointermove',drag)
 for(const evt of ['pointerup','pointercancel','lostpointercapture'])on(cv,evt,e=>{
   if(pointer?.id!==e.pointerId)return
   if(evt==='pointerup')drag(e)
   if(evt==='pointerup'&&!pointer.moved&&e.timeStamp-pointer.time<260){
     if(lastTap&&e.timeStamp-lastTap.time<=360&&Math.hypot(e.clientX-lastTap.x,e.clientY-lastTap.y)<48){
       lastTap=null;cast()
     }else lastTap={x:e.clientX,y:e.clientY,time:e.timeStamp}
   }else lastTap=null
   pointer=null
 })
 on(window,'keydown',e=>{
   if(e.key==='Escape'&&!e.repeat){if(state==='play')pause();else if(state==='pause')play();return}
   if(state!=='play')return
   if(e.code.startsWith('Arrow')||(race&&['KeyA','KeyB','KeyD','ShiftLeft','ShiftRight','ControlLeft'].includes(e.code))){e.preventDefault();keyboardKeys.add(e.code);syncKeys()}
   if(e.code==='Space'){e.preventDefault();cast()}
   if(e.code==='KeyS'&&!e.repeat){if(race)race.use();else guard()}
 })
 on(window,'keyup',e=>{keyboardKeys.delete(e.code);syncKeys()})
 on(window,'blur',pause);on(document,'visibilitychange',()=>{if(document.hidden)pause()})
 function fit(){
   const w=root.clientWidth,h=root.clientHeight,d=Math.min(2,devicePixelRatio||1)
   if(!w||!h)return
   cv.width=Math.round(w*d);cv.height=Math.round(h*d)
   scale=Math.min(cv.height/540,cv.width/560);W=cv.width/scale;H=cv.height/scale
   top=(H-540)/2;heroX=Math.min(246,W*.23)
   mapTop=(parseFloat(getComputedStyle(hud).top)+62)*H/h;mapLeft=(parseFloat(getComputedStyle(hud).left)+4)*W/w
   if(run&&!race){
     const x=run.x+run.dx
     run.dx=clamp(run.dx,78-heroX,W*.8-heroX)
     run.lag=Math.min(run.lag,W*.8-heroX-run.dx)
     run.x=x-run.dx
   }
   g.setTransform(scale,0,0,scale,0,0)
 }
 on(window,'resize',fit);fit()
 function bloom(b){
   const a=Math.sin(run.t*2.7+b.offset)
   b.open=a>-.25;b.h=104+Math.max(0,a)*(128+level*41)
   b.y=b.side===1?540-b.h/2:b.h/2
 }
 function burst(x,y,color,n){
   for(let i=0;i<n;i++)run.dust.push({x,y,color,vx:Math.cos(i*2.4)*90,vy:Math.sin(i*2.4)*90,life:.46})
 }
 function step(dt){
   if(race){race.step(dt,keys);return}
   const r=run
   r.t+=dt
   for(const o of r.rocks){
     const prior=o.y
     o.y=o.base+o.amp*Math.sin(r.t*1.8+o.phase)
     if(Math.abs(r.x+r.dx-o.x)<halfWidth(o)-.001&&Math.abs(r.y-o.y)<halfHeight(o)){
       // A moving ledge can lift the rider without dealing damage.
       const above=r.y<prior
       // Keep clearance at the screen edge instead of pushing through the rider.
       o.y=above?Math.max(o.y,68+halfHeight(o)):Math.min(o.y,472-halfHeight(o))
       r.y=o.y+(above?-1:1)*halfHeight(o)
     }
   }
   const advance=dt*(speed+42*r.x/end)*(ride?.94:1)
   const travel=horizontal(r.x+r.dx,r.y,advance)
   // World position is camera x + screen displacement. At a wall only
   // the camera advances. Ease its pace near the edge to keep the rider visible.
   const stuck=travel<advance-1e-6
   if(stuck){
     const left=heroX+r.dx
     const drift=Math.min(advance-travel,Math.max(0,left-47)*(1-Math.exp(-dt*1.35)))
     r.x+=travel+drift
     r.dx-=drift
     r.lag+=drift
     r.blocked+=dt
   }else{
     const recover=Math.min(r.lag,travel*.68)
     r.x+=travel-recover
     r.dx+=recover
     r.lag-=recover
     r.blocked=0
   }
   r.edgeTime=stuck&&heroX+r.dx<=68?r.edgeTime+dt:0
   if(r.blocked>.2&&r.blocked-dt<=.2)note('Веди вгору або вниз, щоб облетіти уступ')
   if(r.edgeTime>0&&r.edgeTime<=dt)note('Край екрана! Облети уступ')
   if(!stuck&&/^(Веди вгору|Край екрана)/.test(notice.textContent))r.msg=0
   if(keys.size){
     const key=d=>Number(keys.has('Arrow'+d))
     steer((key('Right')-key('Left'))*330*dt,(key('Down')-key('Up'))*330*dt)
   }
   r.v*=Math.exp(-dt*12)
   const px=r.x+r.dx
   for(const k of ['hurt','cool','guard','safe','reload','magnet','spell','msg'])r[k]=Math.max(0,r[k]-dt)
   if(!r.msg)notice.hidden=true
   for(const section of r.trials){
     if(section.done||px<section.start-290)continue
     if(!section.open){
       section.open=true
       note(['Збери рій світлячків','Пролети крізь водяні кільця','Двічі торкнися, щоб розбити печатки'][level])
     }
     for(const a of section.targets){
       if(a.got)continue
       const d=Math.hypot(px-a.x,r.y-trialY(a))
       if(level===2?(!r.spell||d>152):d>(level?57:47))continue
       a.got=true;section.hits++
       r.stars+=2;burst(a.x,trialY(a),['#ffeb58','#55edff','#ffa2fc'][level],15)
       if(level===1)r.magnet=4
     }
     if(px>section.finish-40){
       section.done=true
       const perfect=section.hits===section.targets.length
       if(perfect){r.hp=Math.min(hearts,r.hp+1);r.stars+=10;r.bonus++}
       note(perfect?'Ідеально! +10 ✦ і відновлення життя':'Зібрано '+section.hits+' / '+section.targets.length)
     }
   }
   if(r.marks.length&&px>=r.marks[0]){
     r.marks.shift();checkpoint=structuredClone(r);checkpoint.x=px
     note('✦ Контрольна точка')
   }
   function hit(){
     if(r.guard||r.safe)return
     r.safe=1.8;r.hurt=1.15;r.hp--;burst(px,r.y,'#ff8366',18)
   }
   if(r.edgeTime>=.45)hit()
   for(const b of r.buds){bloom(b);if(Math.abs(b.x-px)<51&&Math.abs(r.y-b.y)<b.h*.44+10)hit()}
   for(const o of r.spikes)if(Math.abs(o.x-px)<68&&(o.side>0?540-r.y:r.y)<o.h-4)hit()
   for(const b of r.bats){
     if(b.gone)continue
     b.y=b.base+Math.sin(r.t*2+b.phase)*78
     const d=b.x-px
     if(b.x-r.x<Math.min(670,W-56)-heroX&&b.shots&&!b.fire&&d>0)b.fire=r.t+.85
     if(b.fire&&r.t>=b.fire&&b.shots&&d>0){
       r.shots.push({x:b.x,y:b.y,vy:clamp((r.y-b.y)*(speed+164)/d,-235,235),source:b})
       b.shots--;b.fire=r.t+.92
     }
     if(Math.hypot(d,r.y-b.y)<(r.spell?118:41)){
       if(r.spell||r.guard){b.gone=true;burst(b.x,b.y,'#bbfaff',15)}else hit()
     }
   }
   for(const a of r.shots){
     if(a.back){
       const dx=a.source.x-a.x,dy=a.source.y-a.y,n=Math.hypot(dx,dy)
       if(n<15||a.source.gone){a.dead=true;a.source.gone=true;burst(a.x,a.y,'#80ffff',22)}
       else{a.x+=dt*615*dx/n;a.y+=dt*615*dy/n}
     }else{
       a.x-=dt*(145+level*34);a.y+=dt*a.vy
       const d=Math.hypot(px-a.x,r.y-a.y)
       if(r.spell&&d<148){a.back=true;burst(a.x,a.y,'#9bffff',14)}
       else if(d<34){hit();a.dead=true}
     }
   }
   r.shots=r.shots.filter(a=>!a.dead&&a.x>r.x-350)
   if(!r.hp){finish(false);return}
   for(const o of r.items){
     if(o.got||Math.hypot(o.x-px,o.y-r.y)>(o.k==='star'?(r.magnet?175:40):53))continue
     o.got=true
     if(o.k==='star')r.stars++
     else if(o.k==='heart'){r.hp=Math.min(hearts,r.hp+1)}
     else{
       r[o.k+'s'].push(o.id)
       if(o.k==='gem'){
         const power=o.id%4
         if(power===0){r.guard=Math.max(3,r.guard);note('Блакитний кристал · Щит')}
         if(power===1){r.hp=Math.min(hearts,r.hp+1);note('Рожевий кристал · Життя')}
         if(power===2){r.magnet=5;note('Зелений кристал · Магніт')}
         if(power===3){r.reload=0;r.spell=3;note('Фіолетовий кристал · Відбиття')}
       }
       if(o.k==='cat'){r.rescues.push({x:o.x,y:o.y,t:r.t});note('Котика врятовано!')}
     }
     burst(o.x,o.y,o.k==='gem'?'#65ffff':'#fff79a',o.k==='star'?6:22)
   }
   for(const p of r.dust){p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt}
   r.dust=r.dust.filter(p=>p.life>0)
   if(px>=end){r.x=end;finish(true)}
 }
 function trialY(a){return a.y+(level===0?22*Math.sin(run.t*3+a.k):level===1?32*Math.sin(run.t*2+a.k):0)}
 function draw(){
   if(race){race.paint(g,W,H,mapTop,mapLeft);return}
   const r=run,offset=heroX-r.x,t=r.t
   const bw=Math.max(H*forest.width/forest.height,W),bh=bw*forest.height/forest.width
   const scroll=r.x*.19
   for(let i=Math.floor(scroll/bw);i<=Math.floor((scroll+W)/bw);i++){
     g.save();g.translate(i*bw-scroll,0)
     if(i%2){g.translate(bw,0);g.scale(-1,1)}
     g.drawImage(forest,0,(H-bh)/2,bw+1,bh);g.restore()
   }
   g.fillStyle='#063c4238';g.fillRect(0,0,W,H)
   g.save();g.translate(0,top)
   function sprite(col,row,x,y,w,h){
     g.drawImage(atlas,col*500,row*500,500,500,x-w/2,y-h/2,w,h)
   }
   function tile(img,n,x,y,w,h){
     g.drawImage(img,n%2*500+5,Math.floor(n/2)*500+4,490,491,x-w/2,y-h/2,w,h)
   }
   function border(speed,color,amp){
     g.fillStyle=color
     for(const sign of [1,-1]){
       g.save()
       if(sign<0){g.translate(0,540);g.scale(1,-1)}
       for(let i=Math.floor(r.x*speed/160)-1;i<=(r.x*speed+W)/160+1;i++){
         const x=i*160-r.x*speed,y=amp*(.3+rand(i+sign))
         g.beginPath();g.ellipse(x,-6,133,y,0,0,7);g.fill()
         g.save();g.translate(x,y*.34)
         g.scale(.55+rand(i+8)*.55,.55+rand(i+8)*.55)
         g.rotate(.65*rand(i*3))
         if(i%3===0){
           g.beginPath();g.moveTo(-7,0)
           g.bezierCurveTo(-55,67,44,110,40,52)
           g.bezierCurveTo(39,26,4,36,13,56)
           g.bezierCurveTo(20,41,33,44,31,56)
           g.bezierCurveTo(27,84,-20,59,9,0);g.fill()
         }
         for(let j=0;j<4;j++){
           g.rotate(.36);g.beginPath();g.moveTo(0,0)
           g.bezierCurveTo(23,-17,47,-18,68,2);g.bezierCurveTo(50,0,29,30,0,0);g.fill()
         }
         g.restore()
       }
       g.restore()
     }
   }
   border(.48,['#355a1d80','#0a5a5480','#411f6b88'][level],34)
   if(level===1){
     for(let i=0;i<4;i++){
       const x=(i*441+1800-r.x*.61%1764)%1764-90
       for(let j=0;j<9;j++){
         g.fillStyle='#beffff38';g.fillRect(x+j*8,0,7,540)
         g.fillStyle='#d5ffff80';g.fillRect(x+j*8,(t*320+rand(j)*650)%640-90,2,80)
       }
     }
   }
   for(let i=0;i<36;i++){
     g.fillStyle='rgba(255,251,168,'+(.55+.35*Math.sin(i+t*2))+')'
     g.beginPath();g.arc((rand(i)*W+W-(r.x*.44)%W)%W,rand(i+103)*540+Math.sin(i+t)*10,2,0,7);g.fill()
   }
   for(const o of r.rocks){
     const x=o.x+offset
     if(x>-200&&x<W+200)tile(ledges,level,x,o.y-3,o.w*1.04,o.h*(level?1.86:2.16))
   }
   for(const b of r.buds){
     const x=b.x+offset
     if(x< -100||x>W+100)continue
     g.save();g.translate(x,b.y);g.scale(-1,b.side)
     g.fillStyle='#245c20';g.fillRect(-12,-b.h/2+68,24,b.h-50)
     g.fillStyle='#86c832';g.fillRect(-9,-b.h/2+68,6,b.h-50)
     for(let a=105;a<b.h;a+=34){
       g.beginPath();g.ellipse(20*(a%4===1?1:-1),a-b.h/2,36,13,a%4===1?-.7:.7,0,7);g.fill()
     }
     sprite(b.open?1:0,b.open?0:1,0,-b.h/2+65,154,151);g.restore()
   }
   for(const a of r.spikes){
     g.save();g.translate(a.x+offset,a.side>0?540:0);g.scale(1,a.side)
     tile(magic,2,0,-a.h*.48,168,a.h*1.48);g.restore()
   }
   for(const b of r.bats){
     const x=b.x+offset
     if(b.gone||x< -100||x>W+90)continue
     tile(ledges,3,x,b.y,112,96+Math.sin(t*16)*15)
     if(b.fire&&b.shots&&x>heroX+r.dx){
       g.fillStyle='#ff4026';g.beginPath();g.arc(x,b.y-44,16+2*Math.sin(t*20),0,7);g.fill()
       g.fillStyle='white';g.font='bold 24px sans-serif';g.fillText('!',x-4,b.y-36)
     }
   }
   for(const a of r.shots){
     const x=a.x+offset
     g.save();g.translate(x,a.y);g.fillStyle=g.shadowColor=a.back?'#5effff':'#ff421c';g.shadowBlur=14
     g.beginPath();g.arc(0,0,15,0,7);g.fill();g.fillStyle='#fffcc3';g.beginPath();g.arc(0,0,8,0,7);g.fill();g.restore()
   }
   for(const a of r.rescues){
     const u=t-a.t
     if(u<1){g.globalAlpha=1-u*u;tile(magic,1,a.x+offset+u*180,a.y-118*u,87,87);g.globalAlpha=1}
   }
   for(const pos of r.marks){
     const x=pos+offset
     if(x<0||x>W)continue
     g.fillStyle='#ffec87';g.fillRect(x,50,2,440);g.font='32px Georgia';g.fillText('⚑',x-5,83)
   }
   for(const section of r.trials){
     if(section.done||section.start+offset>W+120)continue
     for(const a of section.targets){
       const x=a.x+offset,y=trialY(a)
       if(x<-100||x>W+100||a.got)continue
       g.save();g.translate(x,y)
       g.shadowBlur=15;g.shadowColor=g.fillStyle=['#ffd735','#4efaff','#d392ff'][level]
       if(!level){
         g.fillStyle='#fffee6';g.beginPath();g.ellipse(0,0,13,16,0,0,7);g.fill()
         for(const s of [-1,1]){g.beginPath();g.ellipse(s*18,-12,9,20,s*(.7+.35*Math.sin(t*17)),0,7);g.fill()}
         g.fillStyle='#693820';g.fillRect(-6,-4,3,6);g.fillRect(4,-4,3,6)
       }else{
         g.strokeStyle=g.fillStyle;g.lineWidth=8
         g.beginPath();g.ellipse(0,0,level===1?33:43,level===1?70:43,0,0,7);g.stroke()
         g.strokeStyle='#fff';g.lineWidth=2;g.stroke()
         if(level===2){g.fillStyle='#321650';g.fill();tile(magic,3,0,0,67,67)}
         else for(let j=0;j<7;j++){const v=t*2+j*.9;g.fillRect(Math.cos(v)*40,Math.sin(v)*78,6,6)}
       }
       g.restore()
     }
   }
   function jewel(x,y,gem,id){
     g.save();g.translate(x,y);g.beginPath()
     for(let i=0;i<8;i++){
       const a=i*Math.PI/4,d=gem?(i%2?12:19):(i%2?4.7:11)
       g.lineTo(Math.cos(a)*d,Math.sin(a)*d*(gem?1.32:1))
     }
     g.closePath();g.fillStyle=gem?['#18dfff','#ff48b1','#51ed8a','#c782ff'][id%4]:'#ffd438';g.strokeStyle=gem?'#063e84':'#a65008'
     g.lineWidth=2;g.stroke();g.fill();g.fillStyle='#fffdd4';g.fillRect(-2,-4,4,7);g.restore()
   }
   for(const o of r.items){
     const x=o.x+offset
     if(o.got||x< -60||x>W+60)continue
     const y=o.y+Math.sin(t*3+o.x)*3
     if(o.k==='cat')tile(magic,0,x,y,82,82)
     else if(o.k==='heart'){g.font='bold 54px Georgia';g.fillStyle='#ff214b';g.strokeStyle='white';g.strokeText('♥',x-19,y+16);g.fillText('♥',x-19,y+16)}
     else jewel(x,y,o.k==='gem',o.id)
   }
   if(end+offset<W+120){
     g.save();g.strokeStyle='#ffdc70';g.lineWidth=9;g.shadowBlur=26;g.shadowColor='gold'
     g.beginPath();g.ellipse(end+offset,270,49,235,0,0,7);g.stroke();g.restore()
   }
   for(const p of r.dust){g.fillStyle=p.color;g.fillRect(p.x+offset,p.y,p.life*10,p.life*10)}
   g.save();g.translate(heroX+r.dx,r.y);g.rotate(r.v*.00083)
   for(let i=0;i<18;i++){
     const a=(i/18+t*1.5)%1
     g.globalAlpha=1-a;g.fillStyle=ride?'#82ffed':'#ffed82'
     g.fillRect(-50-a*95,14+Math.sin(i*42+t*5)*a*16,5,4)
   }
   // The trail fades independently. Blink exactly three times per lost heart.
   const elapsed=1.15-r.hurt
   g.globalAlpha=!reduced&&elapsed<.90&&Math.floor(elapsed/.15)%2===0?.28:1
   g.drawImage(riders,0,ride*500,1000,500,-91,-41+Math.sin(t*5)*2,155,77.5)
   g.globalAlpha=1
   if(r.spell){
     tile(magic,3,44,-26,74,74)
     g.strokeStyle='#a6ffff';g.lineWidth=5;g.beginPath();g.arc(0,0,145-70*Math.min(.57,r.spell),-1.7,1.7);g.stroke()
   }
   if(r.guard){
     g.strokeStyle='#aafaff';g.fillStyle='#67faff33';g.lineWidth=3
     g.beginPath();g.arc(-8,0,70,0,7);g.fill();g.stroke()
   }
   g.restore();border(1.2,['#11260f','#092c32','#170f36'][level],24);g.restore()
   if(top>0){
     for(const flip of [false,true]){
       g.save();if(flip){g.translate(0,H);g.scale(1,-1)}
       const shade=g.createLinearGradient(0,0,0,top+36)
       shade.addColorStop(0,'#051c20');shade.addColorStop(.83,'#082c2ebf');shade.addColorStop(1,'#0c362600')
       g.fillStyle=shade;g.fillRect(0,0,W,top+36);g.restore()
     }
   }
   if(r.hurt){
     g.save()
     const x=Math.max(50,heroX+r.dx),y=top+r.y+(r.y<155?84:-66)-(reduced?0:18*(1-r.hurt/1.15))
     g.fillStyle='#8c1025';g.beginPath();g.ellipse(x,y-2,44,23,0,0,Math.PI*2);g.fill()
     g.font='bold 27px system-ui';g.textAlign='center';g.fillStyle='white';g.fillText('−1 ♥',x,y+8)
     g.restore()
   }
   const label='<b>'+'♥'.repeat(r.hp)+'</b>  ✦ '+r.stars+'  💎 '+r.gems.length+'  🐈‍⬛ '+r.cats.length
   if(score.dataset.label!==label){score.innerHTML=label;score.dataset.label=label}
   bar.style.width=clamp(r.x+r.dx,0,end)/end*100+'%'
   wand.disabled=r.reload>0||r.spell>0;shield.disabled=r.cool>0
   const icon=r.cool?String(Math.ceil(r.cool)):'🛡'
   if(shield.textContent!==icon)shield.textContent=icon
 }
 function loop(now){
   if(!root.isConnected||state!=='play')return
   let dt=prev?Math.min(.08,(now-prev)/1000):0;prev=now
   do{const d=Math.min(dt,1/90);step(d);dt-=d}while(dt>0&&state==='play')
   if(state==='play'){
     try{draw()}catch(error){
       console.error(error)
       fit();pause();line('Не вдалося показати кадр. Продовж політ або обери іншу трасу.')
       return
     }
     raf=requestAnimationFrame(loop)
   }
 }
 async function load(){
   panel('load','Завантаження лісу…')
   btn('До академії',leave)
   try{
     ;[atlas,riders,ledges,magic,...worlds]=await Promise.all(['grove','riders','ledges','charms',...maps.map(m=>m[1])].map(async name=>{
       const img=new Image();img.src='./'+name+'.webp';await img.decode();return img
     }))
     if(root.isConnected)menu()
   }catch{
     panel('error','Ліс не завантажився')
     btn('Спробувати ще раз',load);exits()
   }
 }
 load()
}
