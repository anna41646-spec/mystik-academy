/* A round is isolated from plots. Only a completed level writes a record. */
window.GardenRush=(()=>{
'use strict'
const levels=[
 // seconds, root count, seconds to wall, yellow interval, seconds to spread
 [20,2,10,5.4,4.6],[25,3,9,4.5,4],[30,3,7.4,3.8,3.5],
 [35,4,6.6,3.3,3],[40,5,5.9,2.7,2.5]
]
const titles=['Перші паростки','Глибше коріння','Жовта хвиля','Дикий ріст','Буря в оранжереї']
const leaves=[[105,193,-.16],[92,116,.26],[142,58,.68],[278,58,.68],[328,116,.26],[315,193,-.16]]
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b))
const rareModes={1:{name:'Кришталеве коріння',reach:.82,interval:1.12,spread:1.05,color:4},4:{name:'Місячне латаття',reach:1.06,interval:.78,spread:.90,color:1},5:{name:'Пружний гриб',reach:.88,interval:.9,spread:.95,color:2},8:{name:'Світлоцвіт',reach:1.03,interval:.85,spread:.76,color:3}};
function round(level,rareId=null){
 let [duration,count,reach,interval,spread]=levels[level];const variant=rareModes[rareId];if(variant){reach*=variant.reach;interval*=variant.interval;spread*=variant.spread;}
 return {level,duration,reach,interval,spread,time:0,next:2,status:'ready',cuts:0,misses:0,
 roots:Array.from({length:count},(_,i)=>({length:.16+.32*((i*3+1)%count)/count,speed:1+.05*Math.sin(i*4)})),
 leaves:leaves.map(()=>({age:0,rest:0})),particles:[],message:'',until:0}
}
function advance(s,delta,rng=Math.random){
 if(s.status!=='play')return
 while(delta>0&&s.status==='play'){
   const dt=Math.min(.05,delta,s.duration-s.time)
   delta-=dt;s.time+=dt
   const urgency=1+.22*s.time/s.duration
   for(const root of s.roots){
     root.length=Math.min(1,root.length+dt*root.speed*urgency/s.reach)
     if(root.length>=1){s.status='wall';return}
   }
   const infect=[]
   for(const [i,l] of s.leaves.entries()){
     l.rest=Math.max(0,l.rest-dt)
     if(!l.age)continue
     l.age+=dt
     if(l.age>=s.spread){
       l.age=.001
       for(const j of [i-1,i+1])if(s.leaves[j])infect.push(s.leaves[j])
     }
   }
   if(s.time>=s.next){
     const healthy=s.leaves.filter(l=>!l.age&&!l.rest)
     if(healthy.length)infect.push(healthy[Math.floor(rng()*healthy.length)])
     s.next+=s.interval/urgency
   }
   for(const l of infect)if(!l.age&&!l.rest)l.age=.001
   if(s.leaves.every(l=>l.age)){s.status='wilt';return}
   if(s.time>=s.duration){s.status='won';return}
 }
}
function cut(s,type,i){
 if(s.status!=='play')return false
 const part=s[type]?.[i]
 if(!part)return false
 if(type==='roots'){
   if(part.length<.51)return false
   part.length=.10
 }else if(type==='leaves'){
   if(part.rest)return false
   if(!part.age){
     s.misses++;s.message='Цей листок здоровий. Шукай жовті!';s.until=s.time+1
     return false
   }
   part.age=0;part.rest=1.35
 }else return false
 s.cuts++;s.until=0
 return true
}
function tip(s,i){
 const f=(2*i/(s.roots.length-1)-1)*(s.roots.length===2?.55:1)
 const u=s.roots[i].length
 // The inner pot has corners at (90,469), (330,469).
 const side=Math.abs(f)>.9
 const endY=side?403:469,endX=210+f*(side?133:147)
 const startX=210+f*62
 return [startX+(endX-startX)*u,276+(endY-276)*u,startX]
}
function draw(g,s,plant,reduced){
 const t=s.time
 g.clearRect(0,0,420,510)
 const path=(d,fill,stroke,w=1)=>{
   const p=new Path2D(d)
   if(fill){g.fillStyle=fill;g.fill(p)}
   if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke(p)}
 }
 function ellipse(x,y,a,b,color){
   g.beginPath();g.ellipse(x,y,a,b,0,0,Math.PI*2);g.fillStyle=color;g.fill()
 }
 const grad=(x,y,x2,y2,colors)=>{
   const p=g.createLinearGradient(x,y,x2,y2)
   colors.forEach((v,i)=>p.addColorStop(i/(colors.length-1),v));return p
 }
 function ring(x,y,r,urgent){
   g.beginPath();g.arc(x,y,r,0,Math.PI*2)
   g.strokeStyle=urgent?'#ff8b67':'#ffed97';g.lineWidth=urgent?3:2
   g.setLineDash([6,4]);g.stroke();g.setLineDash([])
 }
 const gold='#efc77a',clay=grad(50,0,370,0,['#64301d','#c36839','#ecab66','#9c492c','#542819'])
 const wilt=s.status==='wilt',stem=wilt?'#dca839':'#94b956'
 g.lineCap='round'
 ellipse(210,480,132,17,'#06151288')
 path('M39 255L79 476Q210 504 341 476L381 255Z',clay,gold,2)
 path('M47 265L90 469H330L373 265Z',grad(0,262,0,469,['#452819','#28161b','#150f15']),'#f8b864',2)
 for(let j=0;j<90;j++)ellipse(96+(j*113)%224,282+(j*41)%179,j%3+.5,1.3,'#ecae6730')
 path('M35 241Q210 218 385 241V273Q210 290 35 273Z',clay,gold,2)
 ellipse(210,242,174,17,'#61341d');ellipse(210,241,163,13,'#301e16')
 for(let j=0;j<27;j++)ellipse(66+j*11,238+5*Math.sin(j),4+j%4,3,'#95603a')
 path('M210 242Q191 178 216 100L210 64',null,'#20361e',14)
 path('M210 242Q191 178 216 100L210 64',null,stem,9)
 path('M207 241Q188 178 213 102',null,'#fff6b38a',2)
 for(const [i,[x,y,angle]] of leaves.entries()){
   const l=s.leaves[i],k=i<3?-1:1
   const yellow=!!l.age,progress=l.age/s.spread
   const size=l.rest?Math.max(.06,1-l.rest/1.35):1
   const anchor=i===2||i===3?74:y+17
   path('M210 '+anchor+' Q'+(210+k*39)+' '+(anchor+12)+' '+x+' '+y,null,stem,6)
   g.save();g.translate(x,y)
   g.scale(k,1);g.rotate(-angle+(wilt?.62:0)+(reduced?0:Math.sin(t*2+i)*.026));g.scale(size,size)
   const colors=yellow?['#fff5b4','#ffd13f','#e59620','#b85016']:['#cdea89',['#86c34e','#46c58c','#a0cb53','#7bad73','#91bfad'][plant],'#26724b','#0e4537']
   const blade='M-53 0Q-26 -45 15 -28Q36 -24 58 0Q32 17 21 24Q-20 45 -53 0Z'
   path(blade,grad(0,-32,0,32,colors),yellow?'#fff197':'#adc670',1.8)
   path('M-51 0Q-8 -7 54 0',null,'#ffefaa',2)
   for(let j=0;j<5;j++){
     const a=-36+j*15,h=24-Math.abs(j-2)*5
     path('M'+a+' -2q14 -3 20 -'+h+' M'+a+' -2q14 6 20 '+h,null,'#fff5bf88',1.3)
   }
   g.restore()
   if(yellow){
     ring(x,y,32,progress>.67)
     g.fillStyle='#65320e';g.font='bold 27px Georgia';g.textAlign='center';g.fillText('!',x,y+9)
   }
 }
 for(const [i,r] of s.roots.entries()){
   const [x,y,a]=tip(s,i),v=y-276
   const curve='M'+a+' 276 C'+(a-19)+' '+(276+v*.39)+' '+(x+17)+' '+(276+v*.68)+' '+x+' '+y
   path(curve,null,'#46260d',14)
   path(curve,null,grad(0,276,0,y,['#d89c51','#ffe4a0',r.length>.8?'#fb795b':'#fde3ab']),9)
   if(v>47){
     const mx=(a+x)/2,my=276+v*.51
     path('M'+mx+' '+my+' q-16 0 -21 19 m21 -19 q13 0 19 14',null,'#eaca8c',3)
   }
   if(r.length>=.51){
     ring(x,y,20,r.length>.8)
     ellipse(x,y,10,10,r.length>.8?'#ff7041':'#ffde81')
     g.fillStyle='#512d19';g.textAlign='center';g.font='bold 17px Georgia';g.fillText('✂',x,y+6)
   }else ellipse(x,y,5,6,'#ffe9b6')
 }
 for(const p of s.particles){
   const u=(t-p.time)/.45
   if(u>=1||reduced)continue
   g.save();g.globalAlpha=1-u
   for(let j=0;j<9;j++)ellipse(p.x+Math.sin(j*5)*40*u,p.y+Math.cos(j*5)*40*u+30*u*u,3,3,gold)
   g.restore()
 }
 s.particles=s.particles.filter(p=>t-p.time<.45)
}
function open({plant,i,garden,mutate,render,rareId=null}){
 if(document.getElementById('sprout-rush'))return
 const box=document.createElement('dialog')
 box.id='sprout-rush';box.setAttribute('aria-label','Врятуй паросток')
 box.innerHTML=`<div class="sr-layout">
  <div class="sr-top"><button data-exit aria-label="Вийти">‹ Назад</button><b></b><button data-pause>Пауза</button></div>
  <div class="sr-clock"><i></i></div>
  <div class="sr-stage"><canvas width="840" height="1020" aria-label="Торкнися жовтого листка або позначеного кінчика кореня"></canvas></div>
  <div class="sr-info"><div class="sr-stats"></div><div class="sr-tip"></div></div>
  <div class="sr-card"></div>
 </div>`
 document.body.append(box)
 const $=q=>box.querySelector(q),card=$('.sr-card'),cv=$('canvas'),ctx=cv.getContext('2d')
 ctx.scale(2,2)
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 const variant=rareModes[rareId],record=variant?garden.reserveRush?.[rareId]:garden.rush,makeRound=level=>round(level,variant?rareId:null);
 let records={...record?.records},max=clamp(record?.unlocked||0,0,4)
 let s=makeRound(max),frame=0,revealTimer=0,last=0,dead=false,changed=false
 function close(){
   if(dead)return
   dead=true;clearTimeout(revealTimer);cancelAnimationFrame(frame);document.removeEventListener('visibilitychange',hidden)
   window.removeEventListener('blur',pause);window.removeEventListener('pagehide',pause)
   box.close();box.remove();if(changed)render()
 }
 function hidden(){if(document.hidden)pause()}
 function pause(){
   if(s.status!=='play')return
   s.status='pause';cancelAnimationFrame(frame);panel()
 }
 $('button[data-exit]').onclick=close
 $('[data-pause]').onclick=pause
 box.oncancel=e=>{e.preventDefault();if(s.status==='play')pause();else close()}
 document.addEventListener('visibilitychange',hidden)
 window.addEventListener('blur',pause);window.addEventListener('pagehide',pause)
 function paint(){
   draw(ctx,s,variant?.color??i,reduced)
   $('.sr-clock i').style.width=(1-s.time/s.duration)*100+'%'
   $('.sr-top b').textContent='Рівень '+(s.level+1)+' · '+Math.ceil(s.duration-s.time)+' с'
   const n=s.leaves.filter(l=>l.age).length
   $('.sr-stats').textContent='Зрізи · '+s.cuts+'　 Жовте листя · '+n+'/6'
   $('.sr-tip').textContent=tips(n)
 }
 function tips(n){
   if(s.status==='wilt')return 'Рослина пожовтіла й загинула.'
   if(s.status==='wall')return 'Корінь уперся у горщик.'
   if(s.status==='won')return 'Паросток врятовано!'
   if(s.roots.some(r=>r.length>.8))return 'Швидше! Зріж корінь у червоному колі.'
   if(n>=3)return 'Жовтизна поширюється! Зріж жовті листки.'
   if(s.until>s.time)return s.message
   if(n)return 'Торкнися жовтого листка зі знаком «!»'
   return s.roots.some(r=>r.length>=.51)?'Торкнися кінчика з ножицями.':'Стеж за корінцями та листям.'
 }
 function panel(){
   const status=s.status,ready=status==='ready',won=status==='won'
   $('[data-pause]').disabled=status!=='play'
   card.hidden=status==='play'
   if(card.hidden)return
   card.replaceChildren()
   function item(tag,t,fn){
     const el=document.createElement(tag);el.textContent=t;if(fn)el.onclick=fn;card.append(el);return el
   }
   item('small',(variant?variant.name+' · рідкісна рослина':plant.name)+'  ·  '+(s.level+1)+' / 5')
   item('h2',ready?titles[s.level]:won?(s.level===4?'Майстриня оранжереї!':'Паросток врятовано!'):status==='pause'?'Пауза':status==='wall'?'Корінь торкнувся горщика':'Рослина загинула')
   if(ready){
     item('p','Протримайся '+s.duration+' с. Зрізай кінчики з позначкою ✂ до того, як вони торкнуться горщика. Прибирай жовті листки, доки не пожовтіли всі шість.')
     if(variant)item('p',rareId===1?'Коріння росте швидше, зате листя жовтіє рідше.':rareId===4?'Листя потребує частішого догляду.':rareId===5?'Корені ростуть швидше, листя потребує уваги.':'Жовтизна швидше переходить між листками.');
     const bar=item('div','');bar.className='sr-levels'
     levels.forEach((_,j)=>{
       const b=document.createElement('button');b.textContent=(j+1)+(records[j]?' ✓':'')
       b.disabled=j>max;b.setAttribute('aria-pressed',j===s.level)
       b.onclick=()=>{s=makeRound(j);paint();panel()};bar.append(b)
     })
     item('button','Почати',play).className='sr-main'
   }else if(status==='pause'){
     item('p','Час і ріст зупинені.');item('button','Продовжити',play).className='sr-main'
   }else{
     item('p',won?'Зрізів — '+s.cuts+'. Точність — '+accuracy()+'%. Рекорд — '+records[s.level]+'%.':
      (status==='wall'?'Зрізай підсвічені корінці раніше. Не чекай червоного кільця.':'Жовтизна переходить на сусідні листки. Починай з тих, які вже мають червоне кільце.')+' Час — '+Math.floor(s.time)+' с із '+s.duration+'.')
     if(won&&s.level<4)item('button','Наступний рівень',()=>{s=makeRound(s.level+1);paint();panel()}).className='sr-main'
     item('button','Спробувати ще',()=>{s=makeRound(s.level);play()}).className=won?'':'sr-main'
   }
   if(!ready)item('button','Вибрати рівень',()=>{s=makeRound(s.level);paint();panel()})
   item('button','До практикуму',close)
 }
 function accuracy(){return Math.round(100*s.cuts/Math.max(1,s.cuts+s.misses))}
 function play(){
   s.status='play';last=performance.now();panel();paint();frame=requestAnimationFrame(loop)
 }
 function loop(now){
   if(dead||s.status!=='play')return
   if(!box.isConnected){close();return}
   if(now-last<30){frame=requestAnimationFrame(loop);return}
   if(now-last>750){pause();return}
   advance(s,(now-last)/1000);last=now;paint()
   if(s.status==='play'){frame=requestAnimationFrame(loop);return}
   if(s.status==='won'){
     const next=Math.max(max,Math.min(4,s.level+1)),best=Math.max(records[s.level]||0,accuracy())
     const result={unlocked:next,records:{...records,[s.level]:best}}
     if(mutate((_,g)=>{
       if(variant){g.reserveRush??={};g.reserveRush[rareId]=result}
       else{g.rush=result;g.botany??={};const entry=g.botany[plant.id]??={};entry.pruned=true;entry.trimBest=Math.max(entry.trimBest||0,accuracy())}
     })){records=result.records;max=next;changed=true}
     else{close();return}
   }
   revealTimer=setTimeout(panel,s.status==='won'?480:1200)
 }
 function snip(type,j){
   const point=type==='roots'?tip(s,j):leaves[j]
   if(cut(s,type,j))s.particles.push({x:point[0],y:point[1],time:s.time})
   paint()
 }
 function hit(e){
   if(s.status!=='play')return
   const rect=cv.getBoundingClientRect(),x=(e.clientX-rect.left)*420/rect.width,y=(e.clientY-rect.top)*510/rect.height
   const candidates=y<250?leaves:s.roots.map((_,j)=>tip(s,j))
   let near=-1,best=Infinity
   candidates.forEach(([a,b],j)=>{
     const dist=Math.hypot((a-x)/(y<250?55:33),(b-y)/(y<250?35:36))
     if(dist<=1&&dist<best){near=j;best=dist}
   })
   if(near>=0)snip(y<250?'leaves':'roots',near)
 }
 cv.onpointerdown=e=>{if(e.button===0){e.preventDefault();cv.setPointerCapture(e.pointerId);hit(e)}}
 cv.onpointermove=e=>{if(cv.hasPointerCapture(e.pointerId)&&e.buttons&&(s.status==='play')){
   const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)*420/r.width,y=(e.clientY-r.top)*510/r.height
   if(y>250||leaves.some(([a,b],j)=>s.leaves[j].age&&Math.hypot(x-a,y-b)<30))hit(e)
 }}
 box.onkeydown=e=>{
   if(e.repeat||s.status!=='play')return
   if(e.key==='p'||e.key==='з'){pause();return}
   const j='qwerty'.indexOf(e.key.toLowerCase())
   if(j>=0)snip('leaves',j)
   if(/^[1-5]$/.test(e.key)&&+e.key<=s.roots.length)snip('roots',+e.key-1)
 }
 box.showModal();paint();panel()
}
return {open,levels,round,advance,cut,tip,rareModes}
})()
