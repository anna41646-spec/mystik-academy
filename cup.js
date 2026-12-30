const SKY_COURSES=[
 ['Територія академії',0,0,'Тренуй дрифт і обгони'],
 ['Зачарований ліс',5,0,'Чергуй підйоми й пікірування'],
 ['Магічна оранжерея',6,1,'Лови прискорення парами'],
 ['Кришталеві печери',5,2,'Збивай міни на поворотах'],
 ['Небесні острови',0,0,'Використовуй повітряні кільця'],
 ['Вогняні землі',6,2,'Обирай верхню або нижню стежку'],
 ['Крижане королівство',6,0,'Стережися бічного вітру'],
 ['Стародавні руїни',5,3,'Шукай просвіти між мінами'],
 ['Долина драконів',6,2,'Чергування різких спусків і злетів'],
 ['Астральний вимір',6,3,'Вітер і подвійні пастки']
]
function createBroomCup(art,score,bar,wand,notice,reduced,finish,slot,level=0){
 const [,sheet,icons,extra,props]=art,[,img,tile]=SKY_COURSES[level],sky=art[img]
 const lap=3600+level*300,total=lap*2,pi=Math.PI,clamp=x=>Math.max(-1,Math.min(1,x))
 const colors=['#ffdc51','#ff5058','#649aff','#cb85ff','#ff922f','#41f9de']
 const rivals=[1,2,3,4,5].map((id,i)=>({id,x:[-.78,.78,0,-.52,.52][i],y:[.3,.3,-.88,-.36,-.36][i],s:[17,17,68,124,124][i]}))
 const objects=[],bursts=[]
 const profiles=[
 {width:1.32,turn:.68,wind:0,hazard:'Ворота',shortcut:-.82,alt:-.65},
 {width:1.12,turn:1.1,wind:0,hazard:'Гілки',shortcut:.83,alt:-.75},
 {width:1.18,turn:.88,wind:0,hazard:'Ліани',shortcut:-.82,alt:.72},
 {width:.96,turn:1.25,wind:0,hazard:'Кристали',shortcut:.85,alt:-.6},
 {width:1.36,turn:1.05,wind:.18,hazard:'Повітряний вихор',shortcut:-.85,alt:-.84},
 {width:1.14,turn:1.18,wind:0,hazard:'Гейзер',shortcut:.85,alt:.78},
 {width:1.2,turn:1.32,wind:.25,hazard:'Крижаний уламок',shortcut:-.87,alt:-.7},
 {width:.93,turn:1.45,wind:0,hazard:'Маятник',shortcut:.86,alt:.72},
 {width:1.24,turn:1.6,wind:.22,hazard:'Потік полум’я',shortcut:-.86,alt:-.82},
 {width:1.05,turn:1.75,wind:.32,hazard:'Астральний вихор',shortcut:.86,alt:.85}
 ]
 const profile=profiles[level]
 const routeWidth=d=>profile.width*(.91+.16*Math.cos(d/lap*2*Math.PI*(2+level%3)+level))
 const shortcutSpeed=145+level*3

 const gap=level>=7?135:level>=4?155:190
 for(let j=0;j<2;j++){
   for(let i=0,d=200;d<lap-95;i++,d+=gap){
     const dist=j*lap+d
     const lane=(j?-1:1)*[0,-.7,.67,-.62,.72,0,.68,-.65][(i+level)%8]
     const alt=level===0?(i%4===2?-.58:0):.73*Math.sin(i*[0,1.58,.85,1.25,1.6,1,1.1,1.7,2.4,1.83][level]+j)
     objects.push({kind:'ring',s:dist,x:lane,y:alt})
     if((level===2||level===8)&&i%3===0)objects.push({kind:'ring',s:dist+65,x:lane,y:alt})
     if(level===5)objects.push({kind:'ring',s:dist,x:-lane,y:alt>0?-.8:.8})
     if(i%3!==0||level>=3)objects.push({kind:'orb',s:dist,x:lane?0:.73,y:level<2?0:-alt})
     if(level>=7&&i%2)objects.push({kind:'orb',s:dist,x:lane?-lane:-.75,y:alt})
   }
 }
 for(let l=0;l<2;l++)for(const fraction of [.28,.71]){
   const d=(l+fraction)*lap
   for(let j=0;j<4;j++)objects.push({kind:'shortcut',s:d+j*48,x:profile.shortcut,y:profile.alt})
 }
 let y=0,prize=null,impact=null
 let s=0,x=0,tilt=0,t=-3,boost=0,slow=0,spell=0,cool=0,flash=0,message='',done=false
 // Each racer gets a separate chance at a pickup. Keep a held item until activated.
 const names=['Мішечок','Щит','Магічна калюжа','Самонавідна стріла','Вогняна сфера','Магічна бомба','Крижана пастка','Турбозілля','Годинник','Сфера лідера','Сила хранителя','Вихор','Ілюзорний мішечок','Блискавка','Портальний ривок']
 const glyph=['','🛡','◉','➶','☄','✹','❄','⚗','◷','◎','◆','↻','◈','ϟ','◌']
 const ranks=()=>players.slice().sort((a,b)=>(a.finished??Infinity)-(b.finished??Infinity)||b.s-a.s||a.id-b.id)
 let driftHeld=false,charge=0,stage=0,velocity=0,turnIntent=0,braking=false,launch=0,lastDrift=false
 let audio=null,lastSound=-10
 function sound(freq=440,end=660){try{const AC=globalThis.AudioContext||globalThis.webkitAudioContext;if(!AC||!audio||audio.state!=='running'||t-lastSound<.07)return;lastSound=t;const o=audio.createOscillator(),gain=audio.createGain(),now=audio.currentTime;o.type='sine';o.frequency.setValueAtTime(freq,now);o.frequency.exponentialRampToValueAtTime(end,now+.12);gain.gain.setValueAtTime(.055,now);gain.gain.exponentialRampToValueAtTime(.001,now+.17);o.connect(gain);gain.connect(audio.destination);o.start();o.stop(now+.18)}catch{}}
 function unlockSound(){try{const AC=globalThis.AudioContext||globalThis.webkitAudioContext;if(!AC)return;audio??=new AC();if(audio.state==='suspended')audio.resume().catch(()=>{})}catch{}}
 const players=[{id:0,set y(v){y=v},set x(v){x=v},set s(v){s=v},get y(){return y},get x(){return x},get s(){return s}},...rivals]
 for(const p of players)Object.assign(p,{item:0,shield:0,stun:0,slip:0,immune:0,deck:[],useAt:0,crystals:0,turbo:0,speed:0,hitCool:0,finished:null,bestLap:Infinity,lapStart:0,clock:0,freeze:0,vortex:0,dash:0})
 const me=players[0],missiles=[],pools=[]
 for(let distance=300;distance<total-200;distance+=600){
   for(const lane of [-.68,0,.68])objects.push({kind:'bag',y:distance===300?0:Math.sin(distance/400)*.48,x:lane,s:distance})
 }
 for(let d=145;d<total-100;d+=275){
   const lane=[-.7,0,.7][Math.floor(d/275)%3]
   for(let i=0;i<3;i++)objects.push({kind:'crystal',s:d+i*25,x:lane,y:.46*Math.sin(d/230)})
 }
 function display(){
   if(!slot)return
   slot.disabled=!me.item
   slot.dataset.item=me.item;slot.dataset.glyph=glyph[me.item]||''
   slot.setAttribute('aria-label',me.item?'Використати · '+names[me.item]:'Порожньо · знайди мішечок')
   slot.firstElementChild.textContent=me.item?names[me.item]:'Порожньо'
 }
 display()
 function collect(p,bag){
   const rank=ranks().indexOf(p)+1
   const weights=rank<=2?[1,1,1,2,2,3,4,5,6,12,12,7]:rank>=5?[3,4,5,7,7,7,8,9,10,10,13,14,14]:[1,2,3,4,5,6,7,8,11,12,13,14]
   p.item=weights[Math.floor(Math.random()*weights.length)];p.useAt=t+.65+p.id*.19
   if(!p.id){
     prize={age:0,item:p.item,x:bag.x,y:bag.y,z:bag.s-s}
     display();announce('✦ '+names[p.item]+'!')
   }
 }
 function activate(p){
   if(!p.item||t<0||done||p.s>=total)return
   if(!p.id)prize=null
   const item=p.item,power=p.crystals===10?1.35:1
   const ahead=ranks().filter(q=>q!==p&&q.finished===null&&q.s>=p.s)
   const target=item===9?ranks().find(q=>q!==p&&q.finished===null):ahead.sort((a,b)=>a.s-b.s)[0]
   if(item===1||item===10){p.shield=5*power;p.slip=p.stun=0;if(!p.id)slow=0;if(item===10)p.turbo=4*power}
   else if([2,5,6,12].includes(item)){
     pools.push({kind:'slime',item,y:p.y,s:p.s-18,x:p.x,owner:p,life:8*power})
   }else if(item===7||item===14){
     // Portal is a collision-aware high-speed dash, not a skipped checkpoint.
     if(item===14)p.dash=.55*power;else p.turbo=Math.max(p.turbo,4*power)
   }else if(item===8){
     for(const q of players)if(q!==p&&q.finished===null&&!q.shield)q.clock=2.8*power
   }else if([3,4,9,11,13].includes(item)){
     if(item===13&&target&&target.s-p.s<250&&!target.shield){strike(target,false,p);target.stun=.65*power}else missiles.push({kind:'bolt',item,owner:p,target:item===4?null:target,life:item===9?5:2.4,y:p.y,s:p.s+12,x:p.x,power})
   }
   if(!p.id){announce(names[item]+'!');sound(320,800)}
   p.item=0
   if(!p.id)display()
 }
 function strike(p,slime,attacker){
   if(p.immune>0||p.s>=total)return
   if(p.shield>0){p.shield=0;if(!p.id)announce('Щит відбив удар!');return}
   p.crystals=Math.max(0,p.crystals-3);p.turbo=0
   p.immune=3.2
   if(slime)p.slip=1.45
   else p.stun=1.15
   if(!p.id){boost=0;velocity*=.55;announce(slime?'Слиз! Тримай курс':'Влучання комети!')}
   else if(!attacker.id)announce(slime?'Суперник послизнувся!':'Комета влучила!')
 }
 function items(dt){
   for(const p of players){
     for(const k of ['slip','shield','immune','stun','turbo','hitCool','clock','freeze','vortex','dash'])p[k]=Math.max(0,p[k]-dt)
     if(p.vortex)p.x=clamp(p.x+Math.sin(p.vortex*10)*dt*.95)
     if(p.slip){
       const slide=Math.sin(p.slip*6)*dt*1.6
       if(p.id)p.x=clamp(p.x+slide)
       else{x=clamp(x+slide);tilt=slide*36}
     }
     if(p.id&&p.item&&t>p.useAt)activate(p)
     if(p.finished!==null)continue
     for(const o of objects){
       if(o.used||Math.abs(o.s-p.s)>9||Math.abs(o.y-p.y)>.48||Math.abs(o.x-p.x)>.32)continue
       if(o.kind==='bag'&&!p.item){o.used=true;collect(p,o)}
       if(o.kind==='crystal'&&p.crystals<10){o.used=true;p.crystals++;if(!p.id)announce('Кристали '+p.crystals+'/10')}
     }
   }
   for(const a of missiles){
     a.life-=dt
     if(a.target&&a.target.finished===null){
       const k=Math.min(1,dt*2.7);a.x+=(a.target.x-a.x)*k;a.y+=(a.target.y-a.y)*k
       a.s+=Math.sign(a.target.s-a.s)*Math.min(Math.abs(a.target.s-a.s),235*dt)
     }else a.s+=235*dt
     const hit=players.find(q=>q!==a.owner&&q.finished===null&&Math.abs(q.s-a.s)<15&&Math.abs(q.x-a.x)<.29&&Math.abs(q.y-a.y)<.36)
     if(hit){const protectedHit=hit.shield||hit.immune;strike(hit,a.item===11,a.owner);if(!protectedHit&&a.item===11)hit.vortex=1.6*a.power;a.life=0}
   }
   for(const o of pools){
     o.life-=dt
     const hit=players.find(q=>q!==o.owner&&q.finished===null&&Math.abs(q.s-o.s)<12&&Math.abs(q.y-o.y)<.43&&Math.abs(q.x-o.x)<.37)
     if(hit){const protectedHit=hit.shield||hit.immune;strike(hit,o.item!==5&&o.item!==6,o.owner);if(!protectedHit&&o.item===6)hit.freeze=1.4;if(o.item===5)for(const q of players)if(q!==hit&&q!==o.owner&&Math.abs(q.s-o.s)<35&&Math.hypot(q.x-o.x,q.y-o.y)<.65)strike(q,false,o.owner);o.life=0}
   }
   for(const list of [pools,missiles])for(let i=list.length-1;i>=0;i--)if(list[i].life<=0)list.splice(i,1)
 }
 const place=()=>ranks().indexOf(me)+1
 const angle=d=>d*2*pi/lap
 const wave=a=>Math.sin((2+level%4)*a+level)*.18+Math.cos(3*a)*.12
 const curve=d=>profile.turn*(wave(angle(d))*2.35+Math.sin(angle(d)*6)*.22)
 const height=o=>o.y||0
 function laneAt(o){
   return o.kind==='orb'&&(o.s>lap||level>=2)?clamp(o.x+(.10+level*.022)*Math.sin(t*(1.3+level*.12)+o.s)):o.x
 }
 // Resolve the first face crossed. A trailing broom can draft but cannot
 // overtake until there is clearance sideways or above/below the leader.
 const clearance={s:23,x:.36,y:.46}
 function contacts(){
   for(let pass=0;pass<6;pass++){
     let changed=false
     for(let i=0;i<5;i++)for(let j=i+1;j<6;j++){
       const a=players[i],b=players[j]
       if(a.s>=total||b.s>=total||Math.abs(a.s-b.s)>=23||Math.abs(a.x-b.x)>=.36||Math.abs(a.y-b.y)>=.46)continue
       let axis='s',max=-1
       for(const k of ['s','x','y']){
         const d=Math.abs(a[k]-b[k])/clearance[k]
         if(d>max){max=d;axis=k}
       }
       const sign=a[axis]>b[axis]?1:-1
       const gap=clearance[axis]+.00001
       if(axis==='s'){
         const lead=sign>0?a:b,tail=sign>0?b:a
         tail.s=lead.s-gap
         if(tail.id){tail.avoid=lead.x>.55?-1:lead.x<-.55?1:tail.x>lead.x?1:-1;tail.avoidUntil=t+.48}
       }else{
         const mid=clamp((a[axis]+b[axis])/(2-gap))*(1-gap/2)
         a[axis]=mid+sign*gap/2;b[axis]=mid-sign*gap/2
       }
       for(const p of [a,b])if(!p.hitCool){p.hitCool=.45;p.speed*=.85;p.turbo=Math.max(0,p.turbo-.35);if(!p.id){velocity*=.82;boost=Math.max(0,boost-.4)}}
       changed=true
       if(!i&&(!impact||impact.age>.42)){
         impact={age:0,x:(x+b.x)/2,y:(y+b.y)/2}
         tilt=axis==='x'?sign*.9:.48
       }
     }
     if(!changed)break
   }
 }
 function move(dx,dy=0){
   if(t<0||me.stun||me.freeze||(!dx&&!dy))return
   turnIntent=Math.max(turnIntent,Math.abs(dx)*25)
   const steps=Math.ceil(Math.max(Math.abs(dx*3.1),Math.abs(dy*3.3))/.06)
   for(let n=0;n<steps;n++){
     y=clamp(y+dy*3.3/steps);x=clamp(x+dx*3.1/steps);contacts()
   }
   tilt=clamp(tilt+dx*14)
 }
 function cast(){
   unlockSound();
   if(done||t<0||(!driftHeld&&cool>0))return
   if(driftHeld&&charge>=.62&&stage<3){stage++;boost=Math.min(7,boost+[0,1.15,1.65,2.4][stage]);charge=0;announce(stage===3?'Ідеальний дрифт!':'Магічний ривок '+stage+'/3');return}
   if(driftHeld){charge=0;stage=0;announce('Заряд втрачено');return}
   spell=.62;cool=1.1
 }
 function announce(text){message=text;flash=1.15;sound(/Удар|влуч|Уповільнення/i.test(text)?180:440,/Удар|влуч|Уповільнення/i.test(text)?85:740)}
 function step(dt,keys){
   if(done)return
   t+=dt
   if(t<0){if(keys.has('KeyA')&&t>-.65)launch=1;return}
   if(launch===1){boost=1.5;launch=2;announce('Ідеальний старт!')}
   driftHeld=keys.has('ShiftLeft')||keys.has('ShiftRight')||keys.has('KeyD')
   braking=keys.has('KeyB')||keys.has('ControlLeft')
   if(lastDrift&&!driftHeld){charge=0;stage=0}
   lastDrift=driftHeld
   if(driftHeld&&stage<3&&turnIntent>.04){charge+=dt*.95;if(charge>1.18){charge=0;stage=0;announce('Заряд втрачено')}}
   turnIntent*=Math.exp(-dt*2.3)
   if(impact)impact.age+=dt
   if(prize&&(prize.age+=dt)>.84)prize=null
   move(dt*.67*(Number(keys.has('ArrowRight'))-Number(keys.has('ArrowLeft'))),dt*.7*(Number(keys.has('ArrowDown'))-Number(keys.has('ArrowUp'))))
   if(profile.wind)x=clamp(x+dt*profile.wind*Math.sin(s*.015))
   for(let i=bursts.length-1;i>=0;i--)if((bursts[i].age+=dt)>.58)bursts.splice(i,1)
   tilt*=Math.exp(-dt*6)
   boost=Math.max(0,boost-dt);slow=Math.max(0,slow-dt)
   spell=Math.max(0,spell-dt);cool=Math.max(0,cool-dt);flash=Math.max(0,flash-dt)
   items(dt)
   const prev=s
   const targetSpeed=me.freeze?15:me.stun?18:me.slip?48:me.clock?64:slow?58:braking?53:me.dash?225:((boost||me.turbo)?163:107)+(keys.has('KeyA')?12:0)+me.crystals*1.1
   velocity+=(targetSpeed-velocity)*(1-Math.exp(-dt*(targetSpeed<velocity?4.5:2.6)))
   s+=dt*velocity
   for(const r of rivals){
     if(r.finished!==null)continue
     const prior=r.s
     const goal=objects.find(o=>o.kind==='ring'&&o.s>r.s)
     const focus=.44+level*.045-r.id*.035
     const pickup=objects.find(o=>!o.used&&o.s>r.s&&o.s-r.s<140&&((o.kind==='bag'&&!r.item)||(o.kind==='crystal'&&r.crystals<10)||(o.kind==='shortcut'&&r.speed>=shortcutSpeed-12&&r.id%2===0)))
     const obstacle=objects.find(o=>o.kind==='orb'&&o.s>r.s&&o.s-r.s<80&&Math.abs(o.x-r.x)<.42&&Math.abs(o.y-r.y)<.5)
     const chase=goal&&Math.sin(goal.s*13+r.id*47)<focus
     const targetX=obstacle?(obstacle.x>0?-.75:.75):r.avoid?r.avoid*.94:pickup?pickup.x:chase?goal.x:Math.sin(r.s*.009+r.id*3)*.74
     const targetY=pickup?pickup.y:chase?goal.y:Math.sin(r.s*.013+r.id)*.7
     if(t>r.avoidUntil)r.avoid=0
     if(!r.stun&&!r.freeze){
       r.x+=(targetX-r.x)*dt*2.7
       r.y+=(targetY-r.y)*dt*2.7
     }
     r.burst=Math.max(0,(r.burst||0)-dt)
     const pace=108+level*2.55-r.id*1.25+6*Math.sin(t*.83+r.id*2)
     const desired=r.freeze?15:r.stun?18:r.slip?48:r.clock?64:r.dash?225:pace+(r.burst||r.turbo?32:0)+r.crystals
     r.speed+=(desired-r.speed)*(1-Math.exp(-dt*3));r.s+=dt*r.speed
     for(const o of objects)if(o.kind==='orb'&&prior<o.s&&r.s>=o.s&&Math.hypot(r.x-laneAt(o),(r.y-o.y)*.67)<.34)strike(r,false,me)
     if(prior<lap&&r.s>=lap){r.bestLap=t;r.lapStart=t}
     for(const o of objects)if(o.kind==='shortcut'&&prior<o.s&&r.s>=o.s&&r.speed>=shortcutSpeed-12&&Math.abs(r.x-o.x)<.22&&Math.abs(r.y-o.y)<.25)r.turbo=Math.max(r.turbo,1.3)
     if(r.s>=total){r.s=total;r.finished=t;r.bestLap=Math.min(r.bestLap,t-r.lapStart)}
     if(goal&&r.s>=goal.s&&Math.abs(r.x-goal.x)<.34&&Math.abs(r.y-goal.y)<.48)r.burst=1.12
   }
   contacts()
   for(const o of objects){
     if(o.kind==='bag'||o.kind==='crystal'||o.used||o.s<prev||o.s>s+155)continue
     const near=Math.hypot(x-laneAt(o),(y-height(o))*.67)
     if(o.kind==='orb'&&spell&&near<.53){
       o.used=true;boost=Math.max(boost,1.3);slow=0;announce('Закляття розбито!');continue
     }
     if(s<o.s)continue
     o.used=true
     if(near>.34)continue
     if(o.kind==='shortcut'){if(velocity>=shortcutSpeed&&Math.abs(x-o.x)<.20&&Math.abs(y-o.y)<.25){boost=Math.min(7,boost+1.6);announce('Секретний повітряний шлях!')}continue}
     if(o.kind==='orb'&&me.shield)continue
     if(o.kind==='orb'){slow=1.55;boost=0;me.crystals=Math.max(0,me.crystals-2);announce(profile.hazard+'! Уповільнення')}
     else{
       bursts.push({x:o.x,y:o.y,age:0})
       boost=Math.min(7,boost+1.6);slow=0;announce('Прискорення!')
     }
   }
   if(prev<lap&&s>=lap){me.bestLap=t;me.lapStart=t;announce('Друге коло!')}
   if(s>=total&&me.finished===null){s=total;me.finished=t;me.bestLap=Math.min(me.bestLap,t-me.lapStart)}
   if(me.finished!==null){done=true;finish(place(),me.finished,{bestLap:me.bestLap,rankings:ranks().map(p=>({id:p.id,time:p.finished,distance:p.s})),crystals:me.crystals})}
 }
 function paint(g,W,H,mapTop=96,mapLeft=12){
   const u=Math.min(W,H),track=Math.min(W*.67,H*.94),horizon=H*.345
   const cols=img===5||img===6?2:1,sw=sky.width/cols,sh=sky.height/cols
   const bh=Math.max(H,W*sh/sw)*1.12,bw=bh*sw/sh
   const blur=boost&&!reduced?Math.min(1,boost*3):0
   for(let i=0;i<=(blur?5:0);i++){
     const z=1+blur*.014*i
     g.globalAlpha=i?.145:1
     g.drawImage(sky,tile%2*sw+5,Math.floor(tile/2)*sh+5,sw-10,sh-10,(W-bw*z)*(.5+.32*curve(s)),(H-bh*z)*.55,bw*z,bh*z)
   }
   g.globalAlpha=1
   function project(z,lane=0,alt=1.45){
     const k=120/(120+z)
     const bend=Math.min(W*.34,track*.76)*(curve(s+z*.65)-curve(s)*.7)*(1-k)*1.22
     return {x:W*.5+bend+k*(track*routeWidth(s+z)*lane-Math.max(0,track-W*.37)*x),y:horizon+H*(.278+alt*.18)*k+(1-k)*Math.sin((s+z)*pi/440)*H*.04,k}
   }
   function prop(n,size){
     g.drawImage(props,n%2*500+2,Math.floor(n/2)*500+2,496,496,-size/2,-size/2,size,size)
   }
   function line(a,b,color,width){
     g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.strokeStyle=color;g.lineWidth=width;g.stroke()
   }
   function icon(n,width){
     if(n>3){g.font='bold '+width*.85+'px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#ffedab';g.fillText(glyph[n],0,0);return}
     g.drawImage(icons,(n%2)*500+4,Math.floor(n/2)*500+4,492,492,-width/2,-width/2,width,width)
   }
   function racer(id,at,lean){
     const size=u*.185*at.k
     g.save();g.translate(at.x,at.y-size*.1+(reduced?0:Math.sin(t*5+id)*size*.02));g.rotate(lean*.24)
     const p=players[id]
     if(p.shield){
       g.fillStyle='#57eeff35';g.strokeStyle='#93ffff';g.lineWidth=3
       g.beginPath();g.arc(0,0,size*.56,0,2*pi);g.fill();g.stroke()
     }
     if(p.stun&&!reduced)g.rotate(Math.sin(p.stun*22)*.45)
     if(p.slip)g.rotate(Math.sin(p.slip*10)*.36)
     if(id===0&&boost||p.burst||p.turbo){
       const glow=g.createLinearGradient(0,0,0,size*1.25)
       const power=id?Math.max(p.burst||0,p.turbo):Math.max(boost,p.turbo);glow.addColorStop(0,power>5?'#8ceaff':power>3?'#fff59c':power>1.5?'#ffc469':'#fffa8a');glow.addColorStop(1,'#ffb62000')
       g.fillStyle=glow;g.beginPath();g.moveTo(-size*.13,size*.28);g.lineTo(size*.13,size*.28);g.lineTo(0,size*1.4);g.fill()
     }
     g.drawImage(id<4?sheet:extra,id%2*500,Math.floor(id%4/2)*500,500,500,-size*.5,-size*.5,size,size)
     if(id){
       g.fillStyle=colors[id];g.strokeStyle='#152338';g.lineWidth=1.5
       g.beginPath();g.arc(0,-size*.55,Math.max(3,size*.065),0,7);g.fill();g.stroke()
     }
     if(!id&&spell){
       g.strokeStyle='#c2ffff';g.shadowColor='#12e6ff';g.shadowBlur=14;g.lineWidth=4
       g.beginPath();g.arc(0,0,size*(.58+.48*(.62-spell)),pi*1.07,pi*1.93);g.stroke()
     }
     g.restore()
   }
   const limit=430
   for(let z=limit-s%10;z>-60;z-=10){
     const a=project(z,-1.2),b=project(z,1.2),c=project(z-10,1.2),d=project(z-10,-1.2)
     g.globalAlpha=Math.min(1,(limit-z)/225)
     g.beginPath();g.moveTo(a.x,a.y);for(const q of [b,c,d])g.lineTo(q.x,q.y)
     g.closePath();g.fillStyle='rgba(12,65,84,.41)';g.fill()
     for(const [p,q] of [[a,d],[b,c]]){
       line(p,q,'#134b52',10*p.k);line(p,q,'#ffe088',4*p.k)
       if(Math.round((s+z)/10)%10===0){
         const sign=p===a?-1:1,top={x:p.x,y:p.y-u*.17*p.k}
         line(p,top,'#64331d',4*p.k)
         g.fillStyle=sign<0?'#d04439':'#136d57';g.beginPath();g.moveTo(top.x,top.y)
         g.lineTo(top.x+u*.094*p.k*sign,top.y+u*.03*p.k);g.lineTo(top.x,top.y+u*.066*p.k);g.fill()
       }
     }
     if(Math.round((s+z)/10)%3===0)for(const l of [-.32,.32])line(project(z,l),project(z-8,l),'#fffaacb0',3*a.k)
   }
   g.globalAlpha=1
   const scene=[...objects.filter(o=>!o.used&&o.s>=s),...pools,...missiles,...players,{kind:'finish',s:s<lap?lap:total,x:0}]
   for(let i=Math.floor((s-40)/240);i*240<s+limit;i++){
     scene.push({kind:'prop',s:i*240,x:i%2?-1.69:1.75,y:.28+Math.sin(i)*.83,n:[0,1,3,0,3,1][Math.abs(i+level)%6]})
   }
   scene.sort((a,b)=>b.s-a.s)
   for(const o of scene){
     const z=o.s-s
     if(z>limit||z< -40)continue
     const at=project(z,laneAt(o),height(o)),size=u*at.k
     g.save();g.globalAlpha=Math.min(1,(limit-z)/145)
     if(o.id&&z<0)g.globalAlpha*=Math.max(.18,1+z/35)
     if(o.kind==='bag'&&me.item){g.restore();continue}
     if(o.id!==undefined)racer(o.id,at,o.id?Math.sin(o.s*.009)*.4:tilt)
     else{
       g.translate(at.x,at.y-size*.026)
       if(o.kind==='prop')prop(o.n,size*.44)
       else if(o.kind==='bag'){
         g.translate(0,reduced?0:Math.sin(t*4+o.x)*size*.025)
         g.shadowBlur=14;g.shadowColor='#ffbf4b';icon(0,size*.19)
       }else if(o.kind==='slime'){
         g.translate(0,size*.09);if(o.item===12)icon(0,size*.19);else{g.scale(1,.65);icon(o.item||2,size*.31)}
       }else if(o.kind==='bolt'){
         g.shadowBlur=14;g.shadowColor='#ffa63a';icon(o.item||3,size*.2)
       }else if(o.kind==='finish'){
         const width=track*2.4*at.k
         for(let j=0;j<16;j++)for(let row=0;row<2;row++){
           g.fillStyle=(j+row)%2?'#113c37':'#ffedb5'
           g.fillRect(-width/2+j*width/16,-size*.36+row*width/16,width/16+1,width/16+1)
         }
       }else if(o.kind==='shortcut'){
         g.strokeStyle='#7ef5e0';g.shadowColor='#7ef5e0';g.shadowBlur=15;g.lineWidth=size*.013;g.beginPath();g.ellipse(0,0,size*.115,size*.14,0,0,7);g.stroke();g.font='bold '+Math.max(10,size*.045)+'px system-ui';g.fillStyle='#b9ffeb';g.textAlign='center';g.fillText('РИВОК',0,-size*.16)
       }else if(o.kind==='crystal'){
         g.fillStyle='#8fffea';g.strokeStyle='#e2ffff';g.lineWidth=2;g.beginPath();g.moveTo(0,-size*.09);g.lineTo(size*.045,0);g.lineTo(0,size*.09);g.lineTo(-size*.045,0);g.closePath();g.fill();g.stroke()
       }else if(o.kind==='orb'){
         prop(2,size*.235);if(level>=2){g.strokeStyle='rgba(255,191,91,'+(.35+.3*Math.sin(t*4+o.s))+')';g.lineWidth=2;g.beginPath();g.arc(0,0,size*.145,0,7);g.stroke()}
       }else{
         g.strokeStyle=g.shadowColor='#ffc438';g.shadowBlur=13;g.lineWidth=size*.023
         g.beginPath();g.ellipse(0,0,size*.139,size*.17,0,0,7);g.stroke()
         g.lineWidth=size*.006;g.strokeStyle='#fffbcf';g.stroke()
         for(const y of [-.04,.024]){
           g.beginPath();g.moveTo(-size*.05,size*y);g.lineTo(0,size*(y-.032));g.lineTo(size*.05,size*y);g.stroke()
         }
       }
     }
     g.restore()
   }
   if(boost&&!reduced){
     g.save()
     for(let i=0;i<18;i++){
       const q=(t*1.6+i*.743)%1,dir=i%2?1:-1
       const x=W*(.5+dir*(.18+.32*q)),y=H*(.4+q*(i%5*.18-.25))
       line({x,y},{x:x+dir*q*W*.083,y:y+(y-.4*H)*.2},'rgba(255,244,188,'+q*.8+')',2)
     }
     g.restore()
   }
   for(const b of bursts){
     const at=project(0,b.x,b.y),f=b.age/.58
     g.save();g.globalAlpha=1-f
     for(let i=0;i<36;i++){
       const a=i*2*pi/36,r=u*(.14+(reduced?0:f*(.15+.12*Math.sin(i*42))))
       g.fillStyle=['#fffef1','#ffcb39','#74fff5'][i%3]
       const X=at.x+r*Math.cos(a),Y=at.y+r*1.14*Math.sin(a),l=u*.014*(1-f)
       g.fillRect(X-l,Y-l*.25,2*l,l*.5);g.fillRect(X-l*.25,Y-l,l*.5,2*l)
     }
     g.restore()
   }
   function sparks(at,f,color,count){
     if(reduced)return
     for(let i=0;i<count;i++){
       const a=i*2*pi/count,r=u*(.05+f*(.1+.055*Math.sin(i*31)))
       const point=d=>({x:at.x+Math.cos(a)*d,y:at.y+Math.sin(a)*d})
       line(point(r*.65),point(r),i%2?color:'#fffde5',u*.009*(1-f))
     }
   }
   if(impact&&impact.age<.23)sparks(project(0,impact.x,impact.y),impact.age/.23,'#ff9944',10)
   if(prize){
     const f=prize.age,from=project(prize.z,prize.x,prize.y)
     const color=['','#75edff','#aaff56','#ff9952'][prize.item]||'#ffdf8a'
     const lift=reduced?1:Math.min(1,f/.32),fly=reduced?0:Math.max(0,(f-.51)/.33)**2
     const peakX=Math.max(u*.14,Math.min(W-u*.14,from.x))
     const peakY=Math.max(H*.29,from.y-u*.26)
     const box=slot.getBoundingClientRect(),canvas=g.canvas.getBoundingClientRect()
     const destX=(box.left+box.width/2-canvas.left)*W/canvas.width
     const destY=(box.top+box.height/2-canvas.top)*H/canvas.height
     g.save()
     if(f<.36&&!reduced){
       g.save();g.translate(from.x,from.y);g.globalAlpha=1-f/.36
       icon(0,u*(.19+f*.42));g.restore()
       sparks(from,f/.36,'#ffce48',20)
     }
     g.translate(peakX+(destX-peakX)*fly,from.y+(peakY-from.y)*(1-(1-lift)**3)+(destY-peakY)*fly)
     const radius=u*(.105+.022*Math.sin(lift*pi)-fly*.05)
     g.shadowColor=color;g.shadowBlur=18;g.fillStyle='#13243cf0';g.strokeStyle=color;g.lineWidth=3
     g.beginPath();g.arc(0,0,radius,0,2*pi);g.fill();g.stroke()
     icon(prize.item,radius*1.93)
     g.restore()
   }
   // The map and the projected bends share the same periodic course profile.
   const R=Math.min(64,u*.136),radius=R*.78
   g.save();g.translate(R+mapLeft,mapTop+R)
   g.fillStyle='#081928c9';g.strokeStyle='#ffe0a6';g.lineWidth=1
   g.beginPath();g.arc(0,0,R,0,7);g.fill();g.stroke()
   function mapPoint(a){
     const r=radius*(.86+wave(a)*.67)
     return {x:Math.sin(a)*r,y:-Math.cos(a)*r*.91}
   }
   g.beginPath()
   for(let i=0;i<=120;i++){const p=mapPoint(i*pi/60);g.lineTo(p.x,p.y)}
   g.closePath();g.lineWidth=7;g.strokeStyle='#bba781';g.stroke()
   g.lineWidth=4;g.strokeStyle='#344349';g.stroke()
   g.strokeStyle='#8cf9d5';g.lineWidth=2;g.setLineDash([3,3]);for(const f of [.28,.71]){g.beginPath();for(let j=0;j<=12;j++){const a=(f+j*.004)*2*pi,q=mapPoint(a),factor=1+Math.sin(j/12*pi)*.16;g.lineTo(q.x*factor,q.y*factor)}g.stroke()}g.setLineDash([])
   const dots=[]
   for(const p of players){
     const a=angle(Math.min(total,p.s)),q=mapPoint(a)
     let X=q.x,Y=q.y
     for(let j=0;j<60&&dots.some(d=>Math.hypot(X-d.x,Y-d.y)<14);j++){
       X=q.x+Math.cos(j*2.4)*Math.sqrt(j+1)*6;Y=q.y+Math.sin(j*2.4)*Math.sqrt(j+1)*6
     }
     dots.push({x:X,y:Y})
     g.save();g.translate(X,Y);g.rotate(a);g.fillStyle=colors[p.id];g.strokeStyle='#0a1521';g.lineWidth=1.7
     g.beginPath()
     if(p.id)g.arc(0,0,6,0,7)
     else{g.moveTo(12,0);g.lineTo(-8,-9);g.lineTo(-4,0);g.lineTo(-8,9);g.closePath()}
     g.fill();g.stroke();g.restore()
   }
   g.restore()
   score.textContent=place()+'/6 · '+(s<lap?1:2)+'/2 · '+Math.max(0,t).toFixed(1)+'с · ◇'+me.crystals
   g.save();g.fillStyle='#082a27e8';g.fillRect(W*.34,H*.17,W*.32,30);g.fillStyle='#dfc98b';g.font='bold 14px system-ui';g.textAlign='center';g.fillText(driftHeld?'Дрифт '+stage+'/3':'Турбо '+Math.max(boost,me.turbo).toFixed(1)+'с',W*.5,H*.17+13);g.fillStyle='#ffe18a';g.fillRect(W*.35,H*.17+19,W*.3*Math.min(1,driftHeld?charge:Math.max(boost,me.turbo)/7),5);g.restore()
   bar.style.width=s/total*100+'%'
   wand.disabled=(!driftHeld&&cool>0)||t<0
   const incoming=missiles.some(a=>a.target===me)
   notice.hidden=t>=.65&&!flash&&!incoming&&!me.shield
   notice.textContent=t<0?Math.ceil(-t):t<.65?'Рушай!':incoming&&!me.shield?'☄ На тебе летить комета!':flash?message:'Щит · '+Math.ceil(me.shield)+' с'
 }
 return {step,paint,cast,move,use:()=>{unlockSound();activate(me)},unlockSound,dispose:()=>{try{audio?.close().catch(()=>{})}catch{}audio=null},snapshot:()=>({t,place:place(),charge,stage,velocity,players:players.map(p=>({id:p.id,s:p.s,x:p.x,y:p.y,crystals:p.crystals,item:p.item,finished:p.finished})),done})}
}
