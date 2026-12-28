// A plot only ages after the learner completes the current day's work.
window.Cultivate=(()=>{
'use strict'
const water=[50,40,60,30,50],light=['Півтінь','Розсіяне','Сонце','Сонце','Розсіяне']
const colors=['#ffdf64','#fff9de','#ff9442','#ba96ff','#b3f4db']
const img=(id,x,y,w,h=w)=>'<image href="./gh2/'+id+'.webp" x="'+(x-w/2)+'" y="'+(y-h/2)+'" width="'+w+'" height="'+h+'" preserveAspectRatio="none"/>'
const txt=(x,y,s)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle">'+s+'</text>'
const ring=(x,y,r=30)=>'<circle class="cv-goal" cx="'+x+'" cy="'+y+'" r="'+r+'" fill="#ffdf7820" stroke="#ffe096" stroke-width="3" stroke-dasharray="7 5"/>'
const line=(d,color,width)=>'<path d="'+d+'" stroke="'+color+'" stroke-width="'+width+'" stroke-linecap="round" fill="none"/>'
function bloom(x,y,k,c){
 return '<g transform="translate('+x+' '+y+') scale('+k+')">'+Array.from({length:8},(_,i)=>'<ellipse cy="-19" ry="22" rx="11" transform="rotate('+45*i+')" fill="'+c+'" stroke="#8c6138" stroke-opacity=".4"/>').join('')+'<circle r="13" fill="#db8531" stroke="#ffdf65" stroke-width="5"/></g>'
}
const scissors='<g transform="rotate(-30)">'+line('M-42 -14L53 11M-42 14L53 -11','#dce7df',9)+'<g fill="none" stroke="#dba248" stroke-width="8"><circle cx="-38" cy="-19" r="13"/><circle cx="-38" cy="19" r="13"/></g><circle r="6" fill="#a16d36"/></g>'
const brush=line('M-37 34L22 -18','#be6d28',12)+line('M12 -11L24 -21','#ffde89',13)+'<path d="M17 -26Q21 -43 47 -43L31 -14Z" fill="#ffe19c"/>'
const pipette=line('M-35 33L29 -30','#c2ecff',10)+line('M18 -17L38 -37','#cb793b',20)
function mount(root,o){
 const p=o.plant,deep=p===1||p===2,need=water[p],color=colors[p]
 const s=structuredClone(o.save||{step:0,start:o.day,wait:null,errors:0,water:0,count:0})
 const until=[4,6,8,10,13]
 let active=null,ended=false,timer,frame,dead=false,armed=null
 const tasks=[
  'Перенеси '+(deep?'глибокий':'широкий')+' горщик на підставку.',
  'Набери совком землю з купки ліворуч. Пересип її в горщик.',
  'Підхопи насінину пінцетом і опусти в заглиблення.',
  'Проведи совком зліва направо над землею, щоб укрити насінину.',
  'Тримай лійку над горщиком до '+need+' % і відпусти. Якщо переллєш, скористайся губкою.',
  'Установи освітлення «'+light[p]+'». Перетягни відповідну заслінку над рослиною.',
  'Торкнися пензликом квітки зліва й набери пилок.',
  'Перенеси пензликом пилок на квітку над горщиком.',
  'Перенеси піпетку до краплини роси, поки квітка розкривається.',
  'Перенеси росу в маленьку колбу праворуч.',
  ['Зріж зрілий листок м’яти.','Відділи розкриту пелюстку.','Зріж верхівку над золотим вузлом.','Зріж лавандовий колосок.','Зріж листок зі срібною жилкою.'][p],
  'Перенеси зразок на вільне місце сушарки. Розклади три зразки в один шар.',
  'Перенеси сухі зразки в кошик по одному.'
 ]
 const stage=()=>until.findIndex(x=>s.step<x)
 const save=()=>o.onSave({...s})
 const say=t=>{const el=root.querySelector('.cv-msg');if(el)el.textContent=t}
 function draw(message=''){
  if(dead)return
  armed=null
  if(s.wait!==null&&o.day>s.wait){s.wait=null;save()}
  const n=s.step,rest=s.wait!==null,d=rest?until.indexOf(n):stage()
  let board=img('bench',250,250,500),tools=''
  const tool=(name,x,y,u,v,art,ok=true,size=54)=>{
   tools+='<g data-cv="'+name+'" data-from="'+[x,y]+'" '+(ok?'data-to="'+[u,v]+'"':'')+' transform="translate('+x+' '+y+')"><circle r="'+size+'" fill="#ffe0820c" stroke="#f4da9e" stroke-opacity=".65" stroke-width="2"/>'+art+'</g>'
  }
  const pot=(x,y,isDeep,k=1)=>img('pot',x,y,(isDeep?114:171)*k,(isDeep?148:109)*k)
  const rim=deep?271:291
  const leaf=(x,y,k=1)=>img('leaf',x,y,84*k,55*k)+(p===4?line('M'+(x-28)+' '+(y+14)+' l55 -32','#f3ffff',3):'')
  const crop=(x,y)=>p===0||p===4?leaf(x,y,.76):p===3?line('M'+x+' '+(y+24)+'v-42','#a2c669',5)+[0,1,2].map(j=>bloom(x,y+5-14*j,.26,color)).join(''):p===2?leaf(x,y+10,.68)+bloom(x,y-10,.45,color):bloom(x,y,.64,color)
  const hint=rest?['Насінина ночує під землею. Вранці перевіримо паросток.','Паросток прижився. Завтра відкриється перший бутон.','Пилок на місці. Квітці потрібна тиха ніч.','Роса зібрана. Завтра перевіримо зрілість.'][d]:tasks[n]
  if(n<11){
   board+='<ellipse cx="250" cy="409" rx="112" ry="24" fill="#24180888" stroke="#d9b677" stroke-width="3"/>'
   if(n>0)board+=pot(250,338,deep)
   if(n>=2)board+='<ellipse cx="250" cy="'+(rim+14)+'" rx="'+(deep?50:75)+'" ry="12" fill="#462616" stroke="#91542e" stroke-width="4"/>'
   if(n===3)board+=img('seed',250,rim+12,106,132)
   if(n>=4&&!(rest&&n===4)){
    board+='<path d="M250 '+(rim+18)+'Q239 218 250 '+(n>5?132:224)+'" fill="none" stroke="#96bd45" stroke-width="8"/>'
    board+=leaf(280,235)+'<g transform="translate(500 0) scale(-1 1)">'+leaf(280,258,.8)+'</g>'
    if(n>=6)board+=bloom(250,140,n<8?.81:1.28,color)
    if(p===2)board+='<circle cx="247" cy="226" r="9" fill="#ffd34c"/>'
    if(p===3&&n>7)board+=crop(250,96)
   }
  }else{
   board+='<rect x="95" y="87" width="310" height="126" rx="9" fill="#683f21" stroke="#e0b370" stroke-width="8"/>'
   for(let j=0;j<7;j++)board+=line('M108 '+(100+16*j)+'h284','#e4bc82',4)
   for(let j=0;j<3;j++)if((n===11&&j<s.count)||(n===12&&j>s.count))board+=crop(150+j*100,150)
  }
  if(!rest)switch(n){
   case 0:
    board+=ring(250,331,67)+txt(145,227,'Широкий')+txt(355,227,'Глибокий')
    tool('wide',145,137,250,331,pot(0,0,false,.83),!deep,73)
    tool('deep',355,137,250,331,pot(0,0,true,.83),deep,73);break
   case 1:
    board+=ring(250,rim+14,43)+'<ellipse cx="99" cy="172" rx="62" ry="41" fill="#613720" stroke="#ac8055" stroke-width="5"/>'
    tool('scoop',99,165,250,rim+14,img('scoop',0,0,105,90));break
   case 2:
    board+=ring(250,rim+14)
    tool('seed',113,147,250,rim+14,line('M-13 12L37 -39L3 25','#e0c599',7)+img('seed',-9,15,145,180));break
   case 3:
    board+=ring(333,rim+14)+txt(250,172,'Зліва направо →')
    tool('cover',160,rim+14,333,rim+14,img('scoop',0,0,90,80));break
   case 4:
    board+=ring(250,rim+10,47)+txt(250,65,'Волога · ціль '+need+' %')+'<rect x="100" y="79" width="300" height="21" rx="10" fill="#142318"/><rect class="cv-bar" x="100" y="79" width="'+3*s.water+'" height="21" rx="10" fill="#8bd3ed"/>'+line('M'+(100+3*need)+' 73v34','#ffe692',4)+'<text class="cv-level" x="250" y="133" text-anchor="middle">'+s.water+' %</text>'
    tool('water',98,206,250,rim+10,img('water',0,0,110,86),s.water<need)
    tool('sponge',397,199,250,rim+10,'<rect x="-32" y="-19" width="64" height="38" rx="11" fill="#eabe55" stroke="#ffda91" stroke-width="5"/><path d="M-21 -10h7M0 5h10M15 -8h7" stroke="#a27929" stroke-width="6"/>',s.water>need);break
   case 5:
    board+=ring(250,195,46)
    ;['Сонце','Півтінь','Розсіяне'].forEach((l,i)=>{
     board+=txt(105+i*145,142,l)
     tool('light'+i,105+i*145,83,250,195,'<rect x="-34" y="-27" width="68" height="54" rx="6" fill="'+['#fbe779','#485a37','#b5deeb'][i]+'" stroke="#e5c692" stroke-width="5"/>'+line('M0 -27v54M-34 0h68','#bd8752',4),light[p]===l,46)
    });break
   case 6:case 7:
    board+=bloom(99,165,1,color)+ring(n===6?99:250,n===6?165:140,47)
    tool('brush',n===6?382:99,n===6?275:165,n===6?99:250,n===6?165:140,brush+(n===7?'<circle cx="41" cy="-40" r="10" fill="#ffdc40"/>':''));break
   case 8:case 9:
    board+='<path d="M384 244v30q-43 50 14 52t13 -52v-30Z" fill="#90dade77" stroke="#caeef5" stroke-width="5"/>'
    if(n===8)board+='<path d="M293 185q-35 46 0 46t0 -46" fill="#9de9ff" stroke="white" stroke-width="3"/>'
    board+=ring(n===8?293:398,n===8?213:276)
    tool('dew',n===8?102:293,n===8?208:213,n===8?293:398,n===8?213:276,pipette+(n===9?'<circle cx="-36" cy="32" r="10" fill="#87ecff"/>':''));break
   case 10:{
    const [x,y]=[[271,235],[287,141],[246,204],[250,179],[272,235]][p]
    board+=ring(x,y,33)
    tool('shears',92,182,x,y,scissors);break
   }
   case 11:
    board+=ring(150+s.count*100,150,40)
    tool('dry',250,323,150+s.count*100,150,crop(0,0));break
   case 12:
    board+=img('basket',250,336,180,146)+ring(250,331,58)
    tool('bag',150+100*s.count,150,250,331,crop(0,0),true,45);break
  }
  root.innerHTML='<div class="cv-bed"><div class="cv-layout"><svg class="cv-scene" viewBox="0 0 500 500">'+board+tools+'</svg><div class="cv-info"><div class="cv-status">День '+(d+1)+' з 5 · '+['Посів','Догляд','Запилення','Цвітіння','Урожай'][d]+'</div>'+hint+'<div class="cv-msg" role="status">'+(message||(rest?'':o.easy?'Можеш торкнутися інструмента, а тоді цілі.':'Перетягни до золотого кола.'))+'</div>'+(rest?'<button class="cv-next" type="button">До ранку</button>':'')+'</div></div></div>'
  if(rest)root.querySelector('.cv-next').onclick=()=>o.onMorning()
  else bind(root.querySelector('.cv-scene'))
 }
 function result(ok,msg){
  if(!ok){s.errors++;save();draw(msg);return}
  if(s.step>=11&&++s.count<3){save();draw('Готово · '+s.count+' / 3');return}
  s.count=0;s.step++
  if(s.step===13){ended=true;o.onFinish(Math.max(25,100-4*s.errors));return}
  if(until.includes(s.step))s.wait=o.day
  save();draw(msg||'Чудово! Продовжуй.')
 }
 function bind(svg){
  const point=e=>{
   const a=svg.createSVGPoint();a.x=e.clientX;a.y=e.clientY
   return a.matrixTransform(svg.getScreenCTM().inverse())
  }
  const stop=()=>{clearInterval(timer);timer=null}
  const move=e=>{
   const a=active
   if(!a||e.pointerId!==a.id)return
   const q=point(e),x=q.x+a.dx,y=q.y+a.dy
   a.near=Math.hypot(x-a.u,y-a.v)<(o.easy?89:62)
   const tilt=a.near&&a.key==='water'
   a.el.setAttribute('transform','translate('+(tilt?x-65:x)+' '+(tilt?y-78:y)+') rotate('+(tilt?54:0)+')')
   if(s.step!==4)return
   if(!a.near||!a.valid){stop();svg.querySelector('.cv-drops')?.remove();return}
   if(timer)return
   if(tilt)svg.insertAdjacentHTML('beforeend','<path class="cv-drops" d="M'+(x-4)+' '+(y-55)+'q18 5 5 63" stroke="#90dfff" stroke-dasharray="14 12" stroke-width="8" fill="none"/>')
   const drop=()=>{
    s.water=Math.max(0,Math.min(100,s.water+(tilt?10:-10)))
    svg.querySelector('.cv-level').textContent=s.water+' %'
    svg.querySelector('.cv-bar').setAttribute('width',3*s.water)
    say(s.water===need?'Саме так! Відпусти.':s.water>need?'Промокни зайве губкою.':'Потрібно ще трохи води.')
    if(s.water===need){stop();a.lock=true}
   }
   if(!a.lock){timer=setInterval(drop,o.easy?530:325);drop()}
  }
  svg.onpointerdown=e=>{
   if(active||ended||dead||!e.isPrimary)return
   const q=point(e),el=e.target.closest('[data-cv]')||armed
   if(!el)return
   e.preventDefault();svg.setPointerCapture(e.pointerId)
   const [x,y]=el.dataset.from.split(',').map(Number)
   const [u,v]=(el.dataset.to||svg.querySelector('[data-to]').dataset.to).split(',').map(Number)
   const go=el===armed
   active={el,id:e.pointerId,u,v,dx:go?0:x-q.x,dy:go?0:y-q.y,key:el.dataset.cv,valid:!!el.dataset.to}
   svg.appendChild(el)
   if(go)move(e)
  }
  svg.onpointermove=move
  svg.onpointerup=e=>{
   if(!active||active.id!==e.pointerId)return
   move(e)
   const a=active;active=null;stop()
   if(!a.near){
    if(o.easy){draw();armed=root.querySelector('[data-cv="'+a.key+'"]');say('Тепер торкнися золотого кола.')}
    else {save();draw('Доведи інструмент до золотого кола.')}
    return
   }
   if(!a.valid){result(false,s.step===5?'Перевір напис на заслінці.':s.step===4?'Звір показник із ціллю.':'Звір форму й глибину горщика.');return}
   if(s.step===4&&s.water!==need){
    if(o.easy){s.water=need}
    else {save();draw('Потримай над землею, доки волога сягне '+need+' %.');return}
   }
   result(true)
  }
  svg.onpointercancel=svg.onlostpointercapture=e=>{
   if(active&&e.pointerId===active.id){active=null;stop();save();draw()}
  }
 }
 draw()
 return ()=>{dead=true;clearInterval(timer);active=null;root.replaceChildren()}
}
return {mount}
})()
