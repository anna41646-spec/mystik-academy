// Twenty independent nursery plots. Growth advances on the bench, never decays.
window.Seedbed=(()=>{
'use strict'
const species=['Лимонна м’ята','Місячна квітка','Медова трава','Лавандова квітка','Срібна меліса']
const gold='#ffd782',brown='#48270e',milk='#fff2d6'
const clamp=(v,l,h)=>Math.max(l,Math.min(v,h))
function mount(container,{plant=0,save=null,onSave=()=>{},onFinish=()=>{},easy=false}){
 const host=document.createElement('div')
 host.className='fg-lab herb-seedbed'
 host.innerHTML='<div class="fg-base"><canvas class="fg-game" aria-label="Робочий лоток на двадцять комірок" width="960" height="960"></canvas></div><div class="fg-info"><div class="fg-head"><span></span><span></span></div><div class="fg-tip"></div><div class="fg-msg" role="status"></div></div>'
 container.replaceChildren(host)
 const canvas=host.querySelector('canvas'),ctx=canvas.getContext('2d')
 ctx.setTransform(1.6,0,0,1.6,0,0)
 const [title,count]=host.querySelectorAll('span'),tip=host.querySelector('.fg-tip'),msg=host.querySelector('.fg-msg')
 const state=save?.species===plant&&save?.cells?.length===20?structuredClone(save):{species:plant,cells:Array(20).fill(0),grown:Array(20).fill(0),errors:0}
 const {cells,grown}=state
 const imgs={}
 const depth=[1,3,2,1,2][plant],center=[0,.49,.79,1.09][depth],tol=easy?.43:.26
 let dirty=true,dead=false,paused=false,finished=false,frame=0,last=0,gesture=null,held=0,focus=-1,clock=0,fade=0,timeout
 const assets=['tray','basket','shoot','scoop','seed','water']
 for(const name of assets){
   const image=new Image()
   image.onload=()=>{if(!dead){imgs[name]=image;dirty=true}}
   image.src='./gh2/'+name+'.webp'
 }
 const score=()=>Math.max(30,100-state.errors*(easy?1:3))
 const nOf=k=>cells.filter(x=>x===k).length
 const planted=()=>cells.filter(x=>x>=2).length
 title.textContent=species[plant]
 function update(){
   count.textContent='У кошику '+nOf(5)+'/20 · '+score()+' б.'
   if(cells.includes(0))tip.textContent='Візьми совок угорі й повільно проведи по пустих комірках. Кожну наповни землею.'
   else if(cells.includes(1))tip.textContent='Тягни пінцетом по одній насінині. Тримай над землею й відпусти в золотій зоні шкали. Глибина — '+depth+' з 3.'
   else if(cells.includes(2))tip.textContent='Перетягни лійку з верхньої полиці. Тримай над насіниною до появи краплі на землі, тоді веди далі.'
   else if(cells.includes(4))tip.textContent='Візьми паросток із сяйвом і перенеси в кошик унизу. Дай іншим час підрости.'
   else tip.textContent=nOf(5)===20?'Партію розсади зібрано.':'Зачекай трохи. Світлий обідок означає, що паросток готовий до пересадки.'
   dirty=true
 }
 function persist(){update();if(!finished)onSave(structuredClone(state))}
 function tell(s,warn=false){
   msg.textContent=s;msg.classList.toggle('warn',warn)
 }
 function miss(s){
   if(clock>fade){state.errors++;fade=clock+.45}
   tell(s,true);persist()
 }
 function hint(){
   if(cells.includes(0))return 'Можна розподілити землю одним рухом уздовж ряду.'
   if(cells.includes(1))return planted()+' з 20 посіяно. Бери наступну насінину пінцетом.'
   if(cells.includes(2))return 'Волога земля темніша, на ній видно краплю.'
   return 'Паростки не зів’януть. Не поспішай.'
 }
 function oval(x,y,rx,ry,col,edge='',w=2){
   ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2)
   if(col){ctx.fillStyle=col;ctx.fill()}
   if(edge){ctx.strokeStyle=edge;ctx.lineWidth=w;ctx.stroke()}
 }
 function line(x,y,u,v,col,w=4){
   ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.lineWidth=w;ctx.strokeStyle=col;ctx.stroke()
 }
 function text(x,y,value,size=22){
   ctx.textAlign='center';ctx.font='bold '+size+'px Georgia';ctx.strokeStyle='#391909';ctx.lineWidth=5;ctx.strokeText(value,x,y);ctx.fillStyle=milk;ctx.fillText(value,x,y)
 }
 function pic(name,x,y,width,h){
   if(imgs[name])ctx.drawImage(imgs[name],x-width/2,y-h/2,width,h)
 }
 function seed(x,y){
   if(imgs.seed)pic('seed',x,y,193,241)
   else oval(x,y,14,9,'#e3ac60',milk)
 }
 function tweezers(x,y,dir=1){
   line(x+dir*7,y+6,x+dir*75,y-75,'#402015',8)
   line(x-dir*6,y-5,x+dir*75,y-75,'#402015',8)
   line(x+dir*7,y+6,x+dir*75,y-75,'#d7c6a9',5)
   line(x-dir*6,y-5,x+dir*75,y-75,'#fff0c1',5)
   line(x+dir*53,y-54,x+dir*75,y-75,'#b77738',12)
   seed(x,y)
 }
 function sprout(x,y,size){
   if(imgs.shoot)pic('shoot',x,y,size*1.7,size*2.15)
   else{line(x,y+size*.45,x,y-size*.17,'#7fa13b');oval(x-14,y,16,8,'#92c954');oval(x+11,y-13,15,7,'#c4da60')}
 }
 function drop(x,y,r){oval(x,y,r,r,'#57add3','#a7e8f4');oval(x-.3*r,y-.38*r,.3*r,.23*r,'#fff')}
 function meter(x,y,val,target,span,water){
   const left=clamp(x-75,10,440),top=y-73
   ctx.fillStyle='#192e21';ctx.fillRect(left-4,top-5,158,29)
   ctx.fillStyle='#9c9777';ctx.fillRect(left,top,150,18)
   if(!water){
     ctx.fillStyle=gold;ctx.fillRect(left+150*(target-span),top,300*span,18)
     for(let q=1;q<=3;q++)line(left+150*(.19+q*.30)/1.62,top+3,left+150*(.19+q*.30)/1.62,top+15,brown,2)
     line(left+150*val,top-4,left+150*val,top+22,'#fff',6)
   }else{ctx.fillStyle='#7edafe';ctx.fillRect(left,top,150*val,18)}
 }
 function draw(){
   dirty=false
   ctx.clearRect(0,0,600,600);ctx.lineCap='round';ctx.lineJoin='round'
   const active=cells.includes(0)?0:cells.includes(1)?1:cells.includes(2)?2:3
   for(const [x,i,t] of [[83,0,'Совок'],[280,1,'Пінцет'],[475,2,'Лійка']]){
     oval(x,54,78,50,'#3f210f91',i===active?gold:'#a77746',i===active?4:2)
     if(gesture?.kind!==i){
       if(!i)pic('scoop',x,53,105,89)
       if(i===1)tweezers(x-28,84)
       if(i===2)pic('water',x,53,119,90)
     }
     text(x,121,t,21)
   }
   ctx.fillStyle='#a65f21';ctx.fillRect(22,129,556,351)
   pic('tray',300,304,580,358)
   cells.forEach((v,i)=>{
     const x=84+108*(i%5),y=177+84*Math.floor(i/5)
     ctx.fillStyle=v===0?'#28140b':v>=3?'#30190f':'#75432a';ctx.fillRect(x-50,y-38,100,76)
     ctx.strokeStyle=i===focus?gold:'#b97c42';ctx.lineWidth=i===focus?4:2;ctx.strokeRect(x-50,y-38,100,76)
     if(!v)return
     for(let j=0;j<20;j++)oval(x+43*Math.sin(13*j+i),y+33*Math.cos(23*j+i),3,2,'#d592604d')
     if(v===1)oval(x,y,17,11,'#452410','#a06e43')
     if(v===2)seed(x,y)
     if(v===3){drop(x+28,y+20,10);sprout(x,y+16-grown[i]*14,16+grown[i]*48)}
     if(v===4&&gesture?.src!==i){oval(x,y,36,33,'#f7dd6811',gold,3);sprout(x,y,72)}
     if(v===5){line(x-16,y,x-5,y+9,'#9ccf70',6);line(x-5,y+9,x+19,y-14,'#9ccf70',6)}
   })
   oval(300,538,117,49,'#31200e9c',active===3||gesture?.kind===3?gold:'#af793f',3)
   pic('basket',300,539,126,104);text(100,553,nOf(5)+' / 20',28)
   if(gesture){
     const {x,y,kind}=gesture,dir=x>390?-1:1
     if(kind===0){ctx.save();ctx.translate(x,y);ctx.scale(dir,1);pic('scoop',54,-46,119,101);oval(30,-23,18,11,'#67381e');ctx.restore()}
     if(kind===1)tweezers(x,y,dir)
     if(kind===2){
       ctx.save();ctx.translate(x,y);ctx.scale(x<178?-1:1,1);ctx.rotate(.51)
       pic('water',-68,-51,154,121);ctx.restore()
       for(let j=0;j<3;j++)drop(x+7*Math.sin(8*clock+j*2),y-44+((clock*98+14*j)%42),5)
     }
     if(kind===3)sprout(x,y,85)
     if(focus>=0){
       const cx=84+108*(focus%5),cy=177+84*Math.floor(focus/5)
       if(kind===1&&cells[focus]===1)meter(cx,cy,Math.min(1,held/1.62),center/1.62,tol/1.62,false)
       if(kind===2&&cells[focus]===2)meter(cx,cy,Math.min(1,held/.42),0,0,true)
     }
   }
 }
 const index=(x,y)=>x>=30&&x<570&&y>=135&&y<471?Math.floor((x-30)/108)+5*Math.floor((y-135)/84):-1
 function step(dt){
   clock+=dt;let changed=false
   cells.forEach((v,i)=>{
     if(v!==3)return
     grown[i]=Math.min(1,grown[i]+dt/(2.3+(i*7%13)*.32));dirty=true
     if(grown[i]>=1){cells[i]=4;changed=true}
   })
   if(gesture&&focus>=0){
     held+=dt
     if(gesture.kind===0&&cells[focus]===0&&held>=.085){cells[focus]=1;changed=true;tell(hint())}
     if(gesture.kind===2&&cells[focus]===2&&held>=.42){cells[focus]=3;changed=true;tell('Земля волога. Веди лійку до наступного зернятка.')}
     dirty=true
   }
   if(changed)persist()
 }
 function animate(now){
   if(dead)return
   frame=requestAnimationFrame(animate)
   if(paused||document.hidden||finished){last=0;return}
   if(last&&now-last<25)return
   step(last?Math.min(.10,(now-last)/1000):0);last=now
   if(dirty)draw()
 }
 function point(e){
   const r=canvas.getBoundingClientRect()
   return [(e.clientX-r.left)*600/r.width,(e.clientY-r.top)*600/r.height]
 }
 function move(e){
   if(!gesture||gesture.pid!==e.pointerId)return
   const [x,y]=point(e)
   gesture.x=x;gesture.y=y
   const i=index(x,y)
   if(i!==focus){held=0;focus=i}
   dirty=true
 }
 function cancel(){gesture=null;focus=-1;held=0;dirty=true}
 canvas.onpointerdown=e=>{
   if(gesture||finished||!e.isPrimary||e.button!==0||paused)return
   e.preventDefault();const [x,y]=point(e),src=index(x,y)
   const kind=y<127?clamp(Math.round((x-83)/196),0,2):cells[src]===4?3:-1
   if(kind===-1){
     tell(cells[src]===3?'Паросток росте. Дочекайся золотого обідка.':'Почни рух на інструменті або візьми стиглий паросток.',true)
     return
   }
   canvas.setPointerCapture(e.pointerId)
   gesture={kind,x,y,src,pid:e.pointerId}
   tell(['Веди совок по порожніх комірках.','Відпусти насінину в золотій зоні. Глибина — '+depth+' з 3.','Затримай носик над кожним зернятком до появи краплі.','Перенеси в кошик унизу.'][kind])
   move(e)
 }
 canvas.onpointermove=move
 canvas.onpointerup=e=>{
   if(gesture?.pid!==e.pointerId)return
   move(e)
   const {kind,x,y,src}=gesture,i=focus,duration=held
   cancel()
   if(kind===3){
     if(Math.hypot((x-300)/136,(y-538)/72)>1)return tell('Піднеси розсаду до самого кошика.',true)
     cells[src]=5;persist();tell('Зібрано '+nOf(5)+' із 20.')
     if(nOf(5)===20)complete()
   }else if(i>=0&&kind===1){
     if(cells[i]===0)return tell('Спочатку додай землю совком.',true)
     if(cells[i]!==1)return tell('Тут уже є насінина. Шукай вільну заглибину.',true)
     if(Math.abs(duration-center)>tol)return miss(duration<center?'Занадто мілко. Наступного разу потримай довше.':'Надто глибоко. Відпусти пінцет трохи раніше.')
     cells[i]=2;persist();tell(hint())
   }else if(i>=0&&kind===2&&cells[i]<2)tell('Спочатку поклади в землю насінину.',true)
   else tell(hint())
 }
 canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(gesture?.pid===e.pointerId)cancel()}
 function complete(){
   finished=true;draw();tell('Усі двадцять паростків у кошику!')
   const deliver=()=>{if(dead)return;if(paused)timeout=setTimeout(deliver,200);else onFinish(score())}
   timeout=setTimeout(deliver,650)
 }
 function close(){
   dead=true;clearTimeout(timeout);cancelAnimationFrame(frame)
   canvas.onpointerdown=canvas.onpointerup=canvas.onpointermove=canvas.onpointercancel=canvas.onlostpointercapture=null
   host.remove()
 }
 close.pause=v=>{cancel();paused=!!v;last=0}
 update();tell(hint());draw()
 if(nOf(5)===20)complete()
 else frame=requestAnimationFrame(animate)
 return close
}
return Object.freeze({mount})
})()
