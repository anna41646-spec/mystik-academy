// Sky Cup: all six riders use the same inventory, pickups and defensive windows.
class SkyMagic {
 static names=['Порожньо','Блискавка','Перетворення','Крижане прокляття','Торнадо','Магічний щит','Павутиння','Вогняний слід','Невидимість','Магніт','Подих дракона','Викрадення','Магічна хвиля','Уповільнення часу','Кажани','Віддзеркалення','Вогняний смерч','Крижана стіна','Ланцюговий електричний удар','Вулканічна пастка','Грозова хмара','Подвійне прискорення']
 static colors=['#d0b882','#ffe868','#a8f270','#7dfaff','#c0cfff','#48beff','#c3a9e3','#ff754a','#ac97ff','#f77a90','#ffae3c','#e789ff','#56edee','#f9d189','#ac75ff','#7ff7df','#ff7e20','#c9fcff','#fffec3','#ff3d57','#798dfd','#ffe580']
 static elements=['','Блискавка','Вода','Холод','Повітря','Земля','Земля','Вогонь','Повітря','Земля','Вогонь','Блискавка','Вода','Холод','Повітря','Вода']
 static recipes={16:['Вогонь','Повітря',18],17:['Вода','Холод',4],18:['Блискавка','Вода',20],19:['Земля','Вогонь',17],20:['Повітря','Вода',16],21:['Вогонь','Вогонь',7]}
 static describe=['Підбери мішечок','Оглушує найближчого суперника попереду.','На 3 секунди обертає суперника на жабу.','Заморожує мітлу та блокує керування.','Відкидає сусідів і змінює висоту їхнього польоту.','Поглинає два удари.','Залишає позаду липку пастку.','Лишає ланцюжок вогняних пасток.','Приховує від прицілу й скидає переслідування.','Притягує мішечки й кристали.','Дає потужний вогняний розгін.','Забирає заклинання в суперника. Залиши комірку вільною.','Виштовхує сусідів убік.','Сповільнює всіх видимих суперників.','Насилає зграю, що заважає огляду й прицілу.','Повертає атаку тому, хто її надіслав.','Обпікає і відкидає суперників навколо.','Залишає широку пастку, яку можна перелетіти.','Перестрибує між трьома цілями.','Лишає за спиною лаву зі спалахами вивержень.','Хмара б’є суперників попереду блискавками.','Два послідовні імпульси розгону.']
 static lessons(player){
   return Object.keys(this.recipes).map(Number).filter(id=>{
     const lesson=this.recipes[id][2]
     return (player?.elemental?.scores?.[lesson]||0)>=70
   })
 }
 static timers=['stun','frog','frozen','bats','invisible','slow','magnet','reflect','immune','wand','cool','hitTime','casting','fire','flame','aiWait','lootWait','secondBoost']
 static clamp(n){return Math.max(-1,Math.min(1,n))}
 constructor(race){
   this.r=race
   this.buckets=[];this.transient=[];this.refresh=[]
   this.lessons=new Set(race.config.lessons||[])
   for(const p of race.players){
     for(const k of SkyMagic.timers)p[k]=0
     Object.assign(p,{slots:[0,0],gems:0,score:0,shield:0,lastSpell:0,lastHit:0,aiWait:.3+p.id*.19})
   }
   const mirror=race.mode===7?-1:1,interval=race.mode===9?280:520
   const reserved=race.objects.filter(o=>['ring','shortcut','hazard'].includes(o.kind))
   const add=(kind,s,x,y)=>{
     if(reserved.some(o=>Math.abs(o.s-s)<35&&Math.abs(o.x-x*mirror)<.39&&Math.abs(o.y-y)<.54))return
     const obj={kind,s,x:x*mirror,y,used:false}
     race.objects.push(obj)
     ;(this.buckets[Math.floor(s/200)]??=[]).push(obj)
   }
   for(let i=0,s=285;s<race.total-100;s+=interval,i++){
     const y=i===0?0:Math.sin(i*1.73+race.level)*.53
     for(const lane of [-.69,0,.69])add('bag',s,lane,lane===0?y:-y)
   }
   const spacing=race.mode===5?105:186
   for(let s=115,i=0;s<race.total-50;s+=spacing,i++){
     if(Math.abs(s-285-interval*Math.round((s-285)/interval))<47)continue
     const x=.74*Math.sin(i*1.4+race.level),y=.58*Math.sin(i*.94)
     const count=race.mode===5?4:2
     for(let j=0;j<count;j++)add('crystal',s+j*13,x+.035*j,y+.052*j)
   }
 }
 live(p){return p&&!p.out&&!p.finished&&p.hp!==0}
 ready(p){return this.live(p)&&!this.r.done&&this.r.t>=0}
 combo(p,ignoreLessons=false){
   const [a,b]=p.slots.map(id=>SkyMagic.elements[id])
   if(!a||!b)return 0
   for(let id=16;id<=21;id++){
     const [first,second]=SkyMagic.recipes[id]
     if(((a===first&&b===second)||(a===second&&b===first))&&(ignoreLessons||this.lessons.has(id)))return id
   }
   return 0
 }
 combine(p){
   const spell=this.combo(p)
   if(!spell||!this.ready(p))return false
   p.slots.fill(0);this.release(p,spell);return true
 }
 use(p,index=0){
   if(!this.ready(p)||!p.slots[index])return false
   const spell=p.slots[index]
   if(spell===1&&!this.targets(p).some(q=>q.s>=p.s)){
     if(!p.id)this.r.message?.('Попереду немає цілі')
     return false
   }
   if(spell===11&&!this.targets(p).some(q=>q.slots.some(Boolean))){
     if(!p.id)this.r.message?.('Немає заклинань для викрадення')
     return false
   }
   p.slots[index]=0;this.release(p,spell);return true
 }
 targets(p){
   return this.r.players.filter(q=>q!==p&&this.live(q)&&!q.invisible)
     .sort((a,b)=>Math.abs(a.s-p.s)-Math.abs(b.s-p.s))
 }
 cast(p){
   if(!this.ready(p)||p.cool||p.stun||p.frozen)return false
   p.wand=.5;p.cool=1.25
   this.r.emit('wand',{p})
   const bucket=Math.floor(p.s/200)
   for(let i=bucket;i<=bucket+1;i++)for(const o of this.r.buckets[i]||[]){
     if(o.used||o.kind!=='hazard'||o.s<p.s||o.s>p.s+155)continue
     if(['platform','pendulum','hedge','tree','tentacle','vortex','lightning','wall','dragon'].includes(o.type))continue
     if(Math.abs(o.x-p.x)<.47&&Math.abs(o.y-p.y)<.58){
       o.used=true;p.boost=Math.max(p.boost,.75);this.r.emit('deflect',{p,spell:0});return true
     }
   }
   return true
 }
 incoming(p){
   let best
   for(const o of this.transient)if(o.kind==='bolt'&&o.target===p&&(!best||o.life<best.life))best=o
   return best
 }
 spawn(o){this.r.objects.push(o);this.transient.push(o)}
 shot(owner,target,spell,power,reflected=false,time=1.26,origin=owner,chain=null){
   if(!target)return
   this.spawn({kind:'bolt',spell,owner,target,power,reflected,chain,s:origin.s,x:origin.x,y:origin.y,life:time,time,from:origin.s,sx:origin.x,sy:origin.y,tx:target.x,ty:target.y})
   this.r.emit('attack',{p:target,spell,source:owner})
 }
 trap(p,spell,power){
   this.spawn({kind:'trap',spell,owner:p,x:p.x,y:p.y,s:p.s-8,life:(spell===7?3:8)*power,power})
 }
 release(p,spell){
   const power=p.gems===10?1.25:1
   const targets=this.targets(p),ahead=targets.filter(q=>q.s>=p.s)
   p.lastSpell=spell;p.casting=.64
   this.r.emit('cast',{p,spell})
   switch(spell){
     case 5:p.shield=2;if(power>1)p.immune=1;break
     case 6:case 17:case 19:this.trap(p,spell,power);break
     case 7:p.flame=2.3*power;p.nextFire=0;break
     case 8:p.invisible=4*power;break
     case 9:p.magnet=6*power;break
     case 10:case 21:
       p.fire=(spell===21?4.8:3)*power;p.boost=Math.max(p.boost,spell===21?2.45*power:p.fire)
       if(spell===21){p.secondBoost=2.2*power;p.nextBoost=2.6*power}
       break
     case 15:p.reflect=5*power;break
     case 4:case 12:case 16:
       for(const q of targets)if(Math.abs(q.s-p.s)<(spell===16?150:85)*power)this.hit(q,p,spell,power)
       break
     case 11:this.shot(p,targets.find(q=>q.slots.some(Boolean)),spell,power);break
     case 13:for(const q of targets)this.shot(p,q,spell,power);break
     case 18:
       // Each successful hit seeks the nearest new rider. A shield breaks the arc.
       this.shot(p,ahead[0]||targets[0],spell,power,false,1.1,p,[p])
       break
     case 20:{
       const group=(ahead.length?ahead:targets).slice(0,4)
       for(let i=0;i<group.length;i++)this.shot(p,group[i],spell,power,false,1.1+i*.36)
       break
     }
     default:this.shot(p,ahead[0]||targets[0],spell,power)
   }
 }
 drop(p){
   const count=Math.min(3,p.gems)
   if(!count)return
   p.gems-=count
   for(let n=0;n<count;n++){
     const a=2*Math.PI*n/count+this.r.random()*.55
     this.spawn({kind:'crystal',owner:p,x:p.x,y:p.y,s:p.s,life:6,vx:Math.cos(a)*2.7,vy:Math.sin(a)*2.7})
   }
   this.r.emit('drop',{p,count})
 }
 hit(p,source=null,spell=0,power=1,reflected=false){
   if(!this.live(p)||p.immune)return false
   if(spell&&source&&p.reflect&&!reflected){
     p.reflect=0;this.shot(p,source,spell,power,true,1.02)
     this.r.emit('deflect',{p,spell});return false
   }
   if(p.shield){
     p.shield--;p.immune=.72;this.r.emit('deflect',{p,spell});return false
   }
   p.lastHit=spell;p.hitTime=.52
   const strong=![11,13,14].includes(spell)
   p.immune=strong?2.8:.65
   if(strong){
     if(this.r.mode===2)p.hp=Math.max(0,p.hp-1)
     this.drop(p);p.boost=0;p.fire=0;p.secondBoost=0
   }
   switch(spell){
     case 1:case 18:case 20:p.stun=(spell===1?1.1:.84)*power;break
     case 2:p.frog=3;p.immune=3.45;if(power>1)p.slow=3.6;break
     case 3:case 17:p.frozen=(spell===3?1.08:1.55)*power;break
     case 4:case 12:case 16:{
       const sign=p.x===source.x?(p.id%2?1:-1):Math.sign(p.x-source.x)
       p.vx+=sign*(spell===12?6:4.3)*power
       if(spell!==12)p.vy+=(p.y>source.y?1:-1)*4*power
       if(spell===16)p.stun=.95*power
       break
     }
     case 6:case 7:case 19:p.slow=(spell===6?2.2:1.6)*power;if(spell===19)p.stun=.8*power;break
     case 11:{
       const from=p.slots.findIndex(Boolean),to=source.slots.indexOf(0)
       if(from>=0&&to>=0&&source!==p){
         source.slots[to]=p.slots[from];p.slots[from]=0
         this.r.emit('stolen',{p:source,source:p,slot:to,spell:source.slots[to]})
         if(!source.id)this.r.message?.('Викрадено · '+SkyMagic.names[source.slots[to]])
         if(!p.id)this.r.message?.('Зникло заклинання · '+SkyMagic.names[source.slots[to]])
       }
       if(power>1)p.slow=.75
       break
     }
     case 13:p.slow=2.6*power;break
     case 14:p.bats=3.1*power;break
   }
   this.r.emit('damage',{p,spell,source})
   return true
 }
 reward(p){
   const rank=this.r.place(p),r=this.r
   // All spells stay available in every position. Leaders favour defensive gear.
   const pool=rank<=2?[5,5,6,6,7,8,15]:rank>=5?[1,2,3,4,10,10,13]:[4,9,10,11,12,14]
   if(r.mode===4)return [9,10,7,10,9][Math.floor(r.random()*5)]
   if(r.random()<.54)return pool[Math.floor(r.random()*pool.length)]
   return 1+Math.floor(r.random()*15)
 }
 pickup(p,o){
   if(o.used||o.owner===p)return
   const bag=o.kind==='bag'
   if(bag&&(p.lootWait||p.lastBag===o.s||!p.slots.includes(0)))return
   if(!bag&&p.gems>=10&&this.r.mode!==5)return
   const radius=p.magnet?1.32:bag?.32:.25
   if(o.s<p.s-6||o.s>p.s+(bag&&p.wand?155:p.magnet?90:8)||Math.abs(o.x-p.x)>radius||Math.abs(o.y-p.y)>radius*1.35)return
   o.used=true
   if(bag){
     const slot=p.slots.indexOf(0),spell=this.reward(p)
     p.slots[slot]=spell;p.lootWait=.45;p.lastBag=o.s
     o.ready=this.r.t+3.1;this.refresh.push(o)
     this.r.emit('loot',{p,spell,slot,x:o.x,y:o.y,s:o.s})
   }else{
     p.gems=Math.min(10,p.gems+1);p.score++
     this.r.emit('crystal',{p,x:o.x,y:o.y,s:o.s})
   }
 }
 think(p){
   const r=this.r,skill=p.skill??.5
   p.aiWait=.28+(1-skill)*.66+r.random()*.3
   if(r.random()>.43+skill*.55-(p.bats?.28:0))return
   const shot=this.incoming(p),defense=p.slots.findIndex(id=>[5,8,15].includes(id))
   if(shot){
     if(defense>=0&&!p.shield&&!p.reflect)this.use(p,defense)
     else if(shot.life<.72)this.cast(p)
     return
   }
   if(!p.cool&&r.random()<.2+skill*.4)this.cast(p)
   const both=p.slots.every(Boolean)
   if(this.combo(p)&&r.random()<skill+.2){this.combine(p);return}
   for(let i=0;i<2;i++){
     const id=p.slots[i]
     if(!id)continue
     if([5,8,15].includes(id)&&(p.shield||p.reflect||p.invisible))continue
     if([4,12].includes(id)&&!both&&!this.targets(p).some(q=>Math.abs(p.s-q.s)<80))continue
     if(p.id===3&&[6,7].includes(id)&&!both&&(p.s-285)%(r.mode===9?280:520)>85)continue
     if(!both&&p.id!==5&&r.random()>.42+skill*.27)continue
     if(this.use(p,i))return
   }
 }
 step(dt){
   const r=this.r
   if(r.t<0||r.done)return
   while(this.refresh.length&&this.refresh[0].ready<=r.t)this.refresh.shift().used=false
   for(const p of r.players){
     if(!this.live(p))continue
     const second=p.secondBoost
     for(const k of SkyMagic.timers)if(p[k])p[k]=Math.max(0,p[k]-dt)
     if(second&&!p.secondBoost)p.boost=Math.max(p.boost,p.nextBoost)
     if(p.flame&&(p.nextFire-=dt)<=0){p.nextFire=.26;this.trap(p,7,p.gems===10?1.25:1)}
     if(p.id&&!p.aiWait)this.think(p)
     for(let i=Math.floor((p.s-6)/200);i<=Math.floor((p.s+155)/200);i++){
       const bucket=this.buckets[i]
       if(bucket)for(const o of bucket)this.pickup(p,o)
     }
   }
   for(let i=this.transient.length-1;i>=0;i--){
     const o=this.transient[i]
     o.life-=dt
     if(o.kind==='bolt'){
       const q=o.target,f=1-Math.max(0,o.life)/o.time
       if(!this.live(q)||q.invisible)o.used=true
       else if(q.wand&&o.life<.52){o.used=true;r.emit('deflect',{p:q,spell:o.spell})}
       else{
         if(o.life>.48){o.tx=q.x;o.ty=q.y}
         o.s=o.from+(q.s-o.from)*f
         o.x=o.sx+(o.tx-o.sx)*f;o.y=o.sy+(o.ty-o.sy)*f-.23*Math.sin(Math.PI*f)
         if(o.life<=0&&Math.abs(q.x-o.tx)<.43*o.power&&Math.abs(q.y-o.ty)<.58*o.power){
           const landed=this.hit(q,o.owner,o.spell,o.power,o.reflected)
           if(landed&&o.chain&&o.chain.length<3){
             const next=this.targets(q).find(n=>!o.chain.includes(n))
             if(next)this.shot(o.owner,next,o.spell,o.power,false,.83,q,[...o.chain,q])
           }
         }
       }
     }else if(o.kind==='trap'){
       const wide=o.spell===17?.84:o.spell===19?.52+.1*Math.sin(r.t*10):.32
       for(const p of r.players)if(this.live(p)&&p!==o.owner&&Math.abs(o.s-p.s)<9&&Math.abs(o.x-p.x)<wide&&Math.abs(o.y-p.y)<.52){
         if(p.wand)r.emit('deflect',{p,spell:o.spell})
         else this.hit(p,o.owner,o.spell,o.power)
         o.used=true;break
       }
     }else{
       o.x=SkyMagic.clamp(o.x+dt*o.vx);o.y=SkyMagic.clamp(o.y+dt*o.vy)
       o.vx*=Math.exp(-5*dt);o.vy*=Math.exp(-5*dt)
       for(const p of r.players)if(this.live(p))this.pickup(p,o)
     }
     if(o.life<=0||o.used){
       this.transient.splice(i,1)
       const index=r.objects.indexOf(o)
       if(index>=0)r.objects.splice(index,1)
     }
   }
 }
}

// Hand-drawn enamel miniatures. The HUD and the renderer share each cached image.
;(()=>{
 const bolt='M53 9 23 54 45 50 30 88 77 34 54 39 70 9Z'
 const flame='M43 87Q16 74 25 48L32 56Q31 34 54 10Q51 35 66 40L68 29Q94 77 55 87Q68 69 48 50Q54 62 44 66Q36 73 43 87Z'
 const swirl='M14 30Q55 3 82 24Q96 44 29 49Q41 55 75 47Q73 59 42 65Q59 67 69 61Q65 72 44 75L59 77L39 89L30 65Q18 61 39 54Q3 50 18 39Q27 35 53 34Q79 31 63 26Q25 23 14 30Z'
 const ice='M50 11V89M16 30 84 70M16 70 84 30M37 18 50 30 63 18M37 82 50 70 63 82M18 45 33 40 31 24M82 55 67 60 69 76M18 55 33 60 31 76M82 45 67 40 69 24'
 const forms=[
  ['M50 16 77 50 50 84 23 50Z','M50 32 64 50 50 68 36 50Z'],
  [bolt,'M53 16 31 50 45 46M63 47 42 71'],
  ['M14 70Q9 59 22 52Q10 19 34 17Q44 17 48 30H52Q58 13 74 18Q91 22 78 52Q97 73 77 76Q50 91 14 70ZM27 35a6 7 0 1 0 12 0a6 7 0 1 0-12 0M61 35a6 7 0 1 0 12 0a6 7 0 1 0-12 0','M23 58Q50 80 77 58M44 48h1M55 48h1'],
  ['M50 32 66 41V59L50 68 34 59V41Z',ice],
  [swirl,'M20 31Q43 17 64 23M37 46 69 40'],
  ['M50 10Q65 23 83 21Q84 65 50 89Q16 65 17 21Q35 24 50 10ZM50 23 26 31Q30 60 50 76Z','M50 29 56 41 69 45 56 50 50 64 46 50 33 45 46 41Z'],
  ['M50 37 63 50 50 65 37 50Z','M50 10V90M10 50H90M21 21 79 79M21 79 79 21M50 17Q56 28 73 27Q72 44 83 50Q72 56 73 73Q56 72 50 83Q44 72 27 73Q28 56 17 50Q28 44 27 27Q44 28 50 17ZM50 30Q55 37 65 35Q63 45 70 50Q63 55 65 65Q55 63 50 70Q45 63 35 65Q37 55 30 50Q37 45 35 35Q45 37 50 30Z'],
  [flame,'M36 58Q31 46 46 31M67 52Q74 66 65 71'],
  ['M9 49Q48 3 91 49Q49 95 9 49ZM22 49Q50 78 78 49Q52 19 22 49ZM41 49A9 9 0 1 1 59 49A9 9 0 1 1 41 49Z','M20 80 80 20'],
  ['M16 23H36V56A14 14 0 0 0 64 56V23H84V56A34 34 0 0 1 16 56Z','M16 39H36M64 39H84M53 10 43 26 56 25 46 42'],
  ['M21 79Q18 53 46 39L23 38 38 29 30 14 56 25 71 13 68 36 88 54 80 64 56 53 67 70 49 64 44 87Z','M48 38 61 42 56 44ZM24 67 41 54M68 47 77 54'],
  ['M30 89 13 66Q5 58 16 54L31 63 19 38Q17 28 27 33L42 52 38 30Q40 22 47 29L54 49 58 34Q64 29 67 38L64 57 77 46Q87 44 82 56L66 74 58 89Z','M67 8 81 20 67 32 54 20ZM30 63 44 73 58 66'],
  ['M10 67Q27 24 58 22Q83 18 88 48Q71 33 59 47Q49 63 70 61Q86 59 92 69Q68 90 40 72Q23 62 10 67Z','M20 58Q39 28 67 29M26 58Q42 55 56 67Q67 73 80 68'],
  ['M23 15H77L71 28Q69 42 56 50Q70 58 71 74L77 85H23L29 74Q30 60 44 50Q30 40 29 28ZM36 28Q50 59 64 28ZM36 73 50 59 64 73Z','M21 15H79M21 85H79M50 47V60'],
  ['M8 53Q10 19 34 18L31 31 43 41 42 23 50 31 58 23 57 41 69 31 66 18Q90 19 92 53Q77 46 75 66Q57 58 50 83Q43 58 25 66Q23 46 8 53Z','M44 45 47 48M56 45 53 48M21 35 36 53M79 35 64 53'],
  ['M21 38A29 30 0 1 1 56 68L57 85Q50 94 43 85L44 68Q22 61 21 38ZM32 38A18 21 0 1 0 68 38A18 21 0 1 0 32 38Z','M38 40 52 25M42 49 61 30M36 71H64'],
  [swirl,'M26 31 33 19 39 31 53 9 54 27 65 18 67 27M30 47 73 39M42 62 58 57'],
  ['M13 78 11 41 24 25 35 45 50 10 63 45 76 25 89 41 87 78 50 86Z','M25 35 30 70 19 58M50 22V78L34 55M50 78 62 51M75 35 69 70 82 58'],
  ['M46 10 13 57 38 52 25 90 59 42 36 47 57 10ZM73 21 48 63 64 59 56 82 87 46 71 48 84 21Z','M16 38 34 29M55 70 37 78'],
  ['M9 80 28 59 37 37 63 37 73 58 91 80Z','M50 31 45 10M59 27 72 14M37 27 25 15M27 67 45 42 38 61 53 53 66 69 61 48'],
  ['M23 57Q1 43 26 31Q33 10 55 18Q72 16 75 33Q99 41 79 57H57L68 43 44 47 38 57ZM50 50 33 71 48 68 39 89 65 60 50 63Z','M25 64 19 74M73 64 67 74M31 38Q33 20 57 25'],
  ['M12 80 28 51 18 54 42 17 54 51 42 48 29 80ZM47 80 64 51 54 54 78 17 90 51 78 48 65 80Z','M19 76 35 43M55 76 71 43']
 ]
 const urls=forms.map(([outline,detail],id)=>{
   const c=SkyMagic.colors[id]
   const svg='<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 100 100"><defs><linearGradient id="l" x2="0.35" y2="1"><stop stop-color="#fff"/><stop offset=".45" stop-color="'+c+'"/><stop offset="1" stop-color="'+c+'" stop-opacity=".6"/></linearGradient><radialGradient id="b"><stop stop-color="'+c+'" stop-opacity=".45"/><stop offset="1" stop-color="#18263e" stop-opacity="0"/></radialGradient></defs><circle cx="50" cy="50" r="48" fill="url(#b)"/><g stroke-linejoin="round" stroke-linecap="round"><path transform="translate(0 3)" d="'+outline+'" fill="#161632" stroke="#1b1630" stroke-width="6"/><path d="'+outline+'" fill-rule="evenodd" fill="url(#l)" stroke="'+c+'" stroke-width="2"/><path d="'+detail+'" fill="none" stroke="#15213d" stroke-width="6" opacity=".52"/><path d="'+detail+'" fill="none" stroke="#fff9dc" stroke-width="3.3"/><path fill="#fffce1" d="M81 11l2 6 6 2-6 2-2 6-2-6-6-2 6-2zM15 66l1 4 4 1-4 1-1 4-1-4-4-1 4-1z"/></g></svg>'
   return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)
 })
 const icons=[]
 SkyMagic.icon=id=>urls[id]||urls[0]
 SkyMagic.draw=(g,id,x,y,size)=>{
   let im=icons[id]
   if(!im){if(typeof Image==='undefined')return;im=icons[id]=new Image();im.src=SkyMagic.icon(id)}
   if(im.complete&&im.naturalWidth)g.drawImage(im,x-size*.5,y-size*.5,size,size)
 }
 if(typeof Image!=='undefined')urls.forEach((url,i)=>{const img=icons[i]=new Image();img.src=url})
})()
