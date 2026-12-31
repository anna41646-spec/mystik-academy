/* Ignarion • greenhouse workstations. Uses Course ingredient IDs and GardenStore revisions.
   Each bed retains a single active batch. Timed phases end at a manual task. */
(() => {
'use strict'
const tabs={class:'Практикум',nursery:'Мініігри',seed:'Насіння',plant:'Посів',soil:'Ґрунти',care:'Догляд',grow:'Вирощування',harvest:'Збір',prep:'Підготовка',book:'Гербарій'}
const lessons=[
 // course number, title, pot, ideal moisture, light, sprout/grow seconds, specimen, sign, sorted sample, reject, preparation
 [9,'Волога без калюж','Широкий',50,'Півтінь',20,30,'Листок','темний зубчастий край','Сухий край','Краплі на листку','Промокни зайву росу папером перед відбором.'],
 [2,'Світло для пелюсток','Глибокий',40,'Розсіяне',35,50,'Квітка','розгорнуті пелюстки','Відкрита квітка','Закритий бутон','Відокрем пелюстки, залишаючи серединку.'],
 [8,'Зберегти вузол росту','Глибокий',60,'Сонце',40,60,'Пагін','золотистий вузол','Верхній пагін','Корінь','Обв’яжи стебла над золотистим вузлом.'],
 [10,'Тонкий шар','Широкий',30,'Сонце',50,75,'Суцвіття','фіолетовий колосок','Один шар','Щільний пучок','Розведи суцвіття на сушарці в один шар.'],
 [12,'Срібний відбиток','Широкий',50,'Розсіяне',60,90,'Листок','срібна жилка','Срібна жилка','Зубчастий край м’яти','Поверни листок і звір жилки зі зразком.']
]
// Lessons share the real plot, inventory and garden revision with independent play.
const fieldwork=[
 ['Подивись, як м’ята розповзається в боки. Залишимо кореням простір у широкому горщику. Коли земля блищить від води, у ній замало повітря.',
  'Ми полили м’яту до 70 %. Як повернутися до 50 %?','Двічі відкрити дренаж','Ще двічі полити','Кожне відкриття дренажу забирає 10 %. Скільки зайвого маємо зараз?', 'Правильно! Два кроки по 10 %. Постав м’яту в півтінь і подивись, як розгортається зубчастий край.'],
 ['Місячна квітка тягнеться за м’яким світлом. Посадимо її глибоко й залишимо за напівпрозорою завісою. Для зілля нам потрібні розкриті пелюстки.',
  'Поруч два бутони. Який залишимо рости?','Ще закритий','З розгорнутими пелюстками','Пелюстки мають відкритися самі. Поспіх зашкодить квітці.','Саме так. Закритий бутон зачекає. Відокремлюй лише пелюстки, щоб зберегти серединку.'],
 ['Медову траву легко впізнати за золотистим вузлом. Проведи поглядом уздовж стебла. Саме тут прокинеться наступний пагін.',
  'Де провести зріз, щоб трава відросла?','Над вузлом','Під вузлом','Вузол із новою брунькою має залишитися на рослині.','Чудово! Сонце й вологість 60 % допоможуть пагонам вирости. Збережи вузол на стеблі.'],
 ['Підніми колосок лаванди до світла. Між дрібними квітами легко затримується волога. На сушарці їм потрібне повітря з усіх боків.',
  'Як розкладемо суцвіття?','В один шар','Щільним пучком','Як повітря дістанеться середини щільного пучка?','Так, залиш між колосками простір. А до збору їм потрібні сонце і лише 30 % вологи.'],
 ['Порівняй схожі листочки м’яти й меліси. Поверни мелісу боком до вікна. Бачиш, як уздовж листка проступає срібна лінія?',
  'Що запишемо в гербарій як ознаку меліси?','Срібну жилку','Темний зубчастий край','Зубчастий край ми вже бачили в лимонної м’яти. Поглянь у центр листка.','Добре помічено! Звір жилку зі зразком після збору. Тоді й у сутінках ти їх розрізниш.']
]
const desks={seed:1,plant:1,soil:2,care:3,harvest:4,prep:4,book:5,grow:6}
const stages=['Насіння','Горщик','Ґрунт','Заглиблення','Сівба','Покриття','Бирка','Полив','Проростання','Світло','Пересадка','Ріст','Огляд','Зріз','Кошик','Сортування','Обробка','Врожай','Завершено']
function station(s){return s===0?'seed':s===1||s===2||s===10?'soil':s<=6?'plant':s===7?'care':s<12?'grow':s<=14?'harvest':s<=17?'prep':'book'}
const empty=()=>({stage:0,moisture:0})
const clamp=(n,min,max)=>Math.min(max,Math.max(min,n))
const pots=['Широкий','Глибокий'],lights=['Півтінь','Розсіяне','Сонце']
const sprig=(x,y,r,s,shade='#729854')=>'<g transform="translate('+x+' '+y+') rotate('+r+') scale('+s+')"><path d="M0 0 Q-44 -37 0 -76 Q44 -37 0 0" fill="'+shade+'" stroke="#b3bf71"/><path d="M0 0V-70M0 -13l13 -19M0 -22l-14 -20M0 -35l12 -14M0 -46l-10 -10" fill="none" stroke="#dedda5" stroke-width="1.7"/></g>'
const seed='<ellipse rx="9" ry="15" transform="rotate(42)" fill="#b4803e" stroke="#f8d08e" stroke-width="2"/><path d="M-5 9Q-3 -5 7 -10" stroke="#684327" stroke-width="2" fill="none"/>'
const tag='<g transform="translate(318 145) rotate(13)"><rect x="-3" y="-30" width="6" height="65" fill="#c99554"/><rect x="-34" y="-56" width="68" height="32" fill="#eedcb1" rx="4" stroke="#aa8844"/><path stroke="#825323" stroke-width="2" d="M-26 -45H26M-20 -37H18"/></g>'
function art(s,i,m,wide) {
 const grow=s>=9&&s<=14, tall=s>=12, mature=tall&&s<=13
 const color=m>75?'#282421':m>50?'#38261c':m>25?'#5c3821':'#855639'
 const flower=i===1||i===3
 let plant=''
 if(grow){
   plant='<path d="M235 178Q237 136 218 88" stroke="#527c43" stroke-width="6" fill="none"/>'+sprig(229,135,-54,.85,'#85a65f')+sprig(227,122,46,.65,'#abc575')
   if(tall)plant+='<path d="M232 161Q262 161 300 108" stroke="#739057" stroke-width="6" fill="none"/>'
   if(mature)plant+=sprig(282,132,54,1.12,i===4?'#759584':'#456d32')+(flower?'<g transform="translate(321 99)">'+Array.from({length:7},(_,k)=>'<ellipse rx="12" ry="28" cy="-19" transform="rotate('+k*360/7+')" fill="'+(i===1?'#e1cdf6':'#9e7bc9')+'" stroke="#725493"/>').join('')+'<circle r="10" fill="#edc378"/></g>':'')+(i===2?'<circle cx="284" cy="127" r="7" fill="#d8ae45"/>':'')
   if(s===13)plant+='<path d="M252 102L293 150" stroke-dasharray="6 4" stroke="#ffdda6" stroke-width="4"/>'
 }
 let soil=''
 if(s>=3) {
   soil='<ellipse cx="235" cy="173" rx="99" ry="26" fill="'+color+'"/>'
   for(let j=0;j<54;j++)soil+='<circle fill="'+(j%2?'#ce925d':'#341e11')+'" opacity=".46" cx="'+(235+Math.sin(j*47)*Math.sqrt(j)*12.6)+'" cy="'+(173+Math.cos(j*47)*Math.sqrt(j)*3)+'" r="'+(1+j%3)+'"/>'
   if(s===4||s===5)soil+='<ellipse cx="235" cy="172" rx="21" ry="12" fill="#2d1b11" stroke="#a8754a"/>'+(s===5?'<g transform="translate(235 170) scale(.8)">'+seed+'</g>':'')
   if(m>75)soil+='<ellipse cx="235" cy="171" rx="72" ry="18" fill="#8adce3" opacity=".34"/>'
 }
 const pot='<image href="./gh2/pot.webp" x="126" y="140" width="218" height="145" preserveAspectRatio="none"/>'+soil;
 if(s===9||s===10)plant='<image href="./gh2/shoot.webp" x="77" y="-85" width="316" height="395"/>';
 let center=s===1?'<g transform="translate(-65 34) scale(.79)">'+pot+'</g><g transform="translate(223 -2) scale(.55 .95)">'+pot+'</g>':s>=15?'<rect x="95" y="46" width="280" height="208" rx="17" stroke="#9e753f" fill="#d8b27d"/><rect x="103" y="54" width="264" height="192" rx="13" stroke="#956535" fill="#ead5ad"/>':'<g transform="'+(wide||s>=11?'':'translate(59 0) scale(.75 1)')+'">'+pot+'</g>'+plant+(s>=7?tag:'')
 return '<svg class="gs-botany" viewBox="0 0 470 300" aria-hidden="true"><defs><linearGradient id="clay"><stop stop-color="#71402a"/><stop offset=".3" stop-color="#c87e4c"/><stop offset=".73" stop-color="#8b4526"/><stop offset="1" stop-color="#4f2b1b"/></linearGradient></defs>'+center+'</svg>'
}
const icons={
 scoop:'<path d="M14 5L39 35" stroke="#b5824a" stroke-width="10" stroke-linecap="round"/><path d="M42 25Q65 26 70 70Q33 61 24 43Z" fill="#adada3" stroke="#624e3b" stroke-width="3"/><path d="M33 40L42 31Q59 37 61 60Q40 56 33 40" fill="#694124"/>',
 water:'<path d="M29 20C2 4 -3 56 29 53M52 49L79 17" stroke="#cdb17a" stroke-width="7" fill="none"/><rect x="18" y="17" width="41" height="47" rx="8" fill="#52776e" stroke="#d9b677" stroke-width="3"/><ellipse cx="39" cy="18" rx="19" ry="6" fill="#263e35" stroke="#cead73" stroke-width="3"/><path d="M21 43H56M22 48H57M70 10L84 22" stroke="#d6b874" stroke-width="3"/>',
 seed:'<g transform="translate(42 35) scale(1.7)">'+seed+'</g>',
 label:'<g transform="translate(-279 -75)">'+tag+'</g>',
 leaf:sprig(16,65,41,.93)
}
function tool(icon){if(['water','scoop','leaf','seed'].includes(icon))return '<img alt="" style="pointer-events:none;width:100%;height:100%;object-fit:contain;transform:scale('+(icon==='seed'?1.1:1)+')" src="./gh2/'+icon+'.webp">';return '<svg viewBox="0 0 85 76" aria-hidden="true">'+icons[icon]+'</svg>'}
window.BotanyPages=lessons.map(([n,title,pot,water,light,start,grow,part,sign,good,bad,prep],i)=>({n,title,pot,water,light,start,grow,part,sign,prep,story:fieldwork[i][0]}))
window.openGardenStation=function(requested,onClose,pose,plantId){
 const old=document.querySelector('#garden-stations')
 if(old?.open)return old
 const store=window.GardenStore
 let garden=store.read()||{}
 const plants=lessons.map(([n])=>Course.ingredients[n])
 let which=Math.max(0,plants.findIndex(x=>x.id===(plantId||garden.selected))),tab=requested==='rush'?'class':requested==='teacher'||tabs[requested]||requested==='order'||requested==='quiz'?requested:'seed'
 let message='',magnify=false,pinned=false,disposed=false,drag=false
 let scene='welcome',destination=[],portrait=0,mood='hello',expanded=false
 if(tab==='plant'&&!(garden.plots?.[plants[which].id]?.stage))tab='seed'
 const talk=phase=>{scene=phase;go('teacher')}
 const box=document.createElement('dialog')
 box.id='garden-stations';box.setAttribute('aria-label','Оранжерея • навчальні столи')
 document.body.append(box)
 const $=sel=>box.querySelector(sel)
 const api={}
 function button(text,run,style='',attrs=''){
   const k=Object.keys(api).length;api[k]=run
   return '<button type="button" class="'+style+'" data-gs="'+k+'" '+attrs+'>'+text+'</button>'
 }
 box.onclick=e=>{
   const b=e.target.closest('button[data-gs]')
   if(b&&box.contains(b)&&!drag)api[b.dataset.gs]?.()
 }
 function timedPruning(){
   GardenRush.open({plant:plants[which],i:which,garden,mutate,render})
 }
 const plot=()=>garden.plots?.[plants[which].id]||empty()
 const total=o=>Object.keys(o||{}).length
 let cue={}
 const feedback=(text,reaction='warn')=>{
   mood=reaction;cue={};message=text
   const el=$('.gs-note')
   if(!el)return
   el.dataset.reaction=reaction
   el.textContent=text
   el.scrollIntoView({block:'nearest'})
 }
 function mutate(fn,reward){
   const next=structuredClone(garden),id=plants[which].id
   next.plots??={};next.plots[id]??=empty()
   next.selected=id
   fn(next.plots[id],next)
   try{
     if(!store.save(next,reward))throw Error()
     garden=next;return true
   }catch{
     try{garden=store.read()||{}}catch{}
     message='Не вдалося записати зміну. Перевір місце на пристрої та відкрий стіл знову.'
     render();return false
   }
 }
 function go(to){expanded=false;if(to==='nextClass'){tab='class';select((which+1)%plants.length);return}message='';magnify=false;pinned=false;tab=to;render()}
 function select(i){
   const old=which;which=i;scene='welcome'
   if(mutate(()=>{}))go(tab);else {which=old;render()}
 }
 function next(stage,values={},reward){
   if(stage!==plot().stage+1)return
   if(!mutate((p,g)=>{
     Object.assign(p,values,{stage})
     if(stage===1){p.batch='gh-'+plants[which].id+'-'+((g.serial||0)+1);g.serial=(g.serial||0)+1;p.seed='tray'}
     if(stage===5)p.seed='sown'
     if(stage===8||stage===11){p.lastWall=store.now();p.elapsed=0;p.duration=lessons[which][stage===8?5:6]*1000}
     if(stage===8&&g.sunSeed){p.elapsed=p.duration;delete g.sunSeed}
     if(stage===14)p.cutAt=store.now()
     if(stage===15)p.basket=true
     if(stage===18){
       p.basket=false;p.claimed=true;p.collected=store.now()
       g.harvested??={};g.harvested[plants[which].id]=(g.harvested[plants[which].id]||0)+1
       if(which===1&&g.order==='active')g.order='ready'
     }
   },reward))return
   if(stage===8||stage===11)pinned=false
   go(station(stage))
 }
 function clock(save=false){
   const p=plot();if(p.stage!==8&&p.stage!==11)return
   const now=store.now(),elapsed=Math.min(p.duration,p.elapsed+Math.max(0,now-p.lastWall))
   if(elapsed>=p.duration){
     if(!mutate(d=>{d.stage++;d.elapsed=d.duration;d.lastWall=now}))return
     if(tab==='grow'||tab==='care')go(station(plot().stage))
     else if($('.gs-next'))$('.gs-next').textContent=stages[plot().stage]
     return
   }
   if((save||now<p.lastWall)&&now!==p.lastWall)mutate(d=>{d.elapsed=elapsed;d.lastWall=now})
   const n=$('.gs-time')
   if(n)n.textContent=Math.ceil((p.duration-elapsed)/1000)+' с'
 }
 function close(){if(disposed)return;clock(true);box.close()}
 function suspend(){if(document.hidden)clock(true);else clock()}
 const tick=setInterval(()=>{if(!document.hidden&&!drag)clock()},500)
 document.addEventListener('visibilitychange',suspend)
 box.oncancel=e=>{e.preventDefault();close()}
 box.onclose=()=>{disposed=true;if(portrait)cancelAnimationFrame(portrait);clearInterval(tick);document.removeEventListener('visibilitychange',suspend);box.remove();onClose?.(...destination)}
 function specimenHTML(id){
   const a=plants[id]
   if(typeof specimen!=='function')return ''
   const holder=document.createElement('span')
   holder.className='gs-specimen';holder.dataset.spec=id
   return holder.outerHTML
 }
 function bindGesture(handle,target,done,mode){
   if(!handle)return
   let pointer=null,x,y,moved=false,down=false
   const reset=()=>{
     pointer=null;drag=false;handle.style.transform=''
     if(handle.isConnected)handle.classList.remove('moving')
   }
   handle.onpointerdown=e=>{
     if(!e.isPrimary||e.button!==0||pointer!==null)return
     x=e.clientX;y=e.clientY;pointer=e.pointerId;moved=false;down=false
     handle.setPointerCapture(pointer)
   }
   handle.onpointermove=e=>{
     if(pointer!==e.pointerId)return
     const dx=e.clientX-x,dy=e.clientY-y
     if(Math.hypot(dx,dy)<6&&!moved)return
     drag=true;moved=true;handle.classList.add('moving')
     if(mode==='water'){
       const angle=clamp(Math.round(dx*.6),0,75)
       handle.style.transform='rotate('+angle+'deg)'
       const m=clamp(plot().moisture+Math.round(angle/7)*10,0,100)
       $('.gs-level').textContent=m+'%'
       $('.gs-botany').outerHTML=art(7,which,m,plot().pot===0)
       down=m
     }else if(mode==='stroke')down=Math.abs(dx)>32
     else handle.style.transform='translate('+dx+'px,'+dy+'px)'
   }
   handle.onpointerup=e=>{
     if(pointer!==e.pointerId)return
     const r=target.getBoundingClientRect()
     const hit=e.clientX>r.left-14&&e.clientX<r.right+14&&e.clientY>r.top-14&&e.clientY<r.bottom+14
     reset()
     if(!moved)return
     handle.onclick=e=>{e.stopPropagation();handle.onclick=null}
     if(mode==='water')done(down)
     else if(mode==='stroke'?down:hit)done()
     else feedback('Спробуй ще раз або скористайся кнопкою поруч.')
   }
   handle.onlostpointercapture=handle.onpointercancel=e=>{
     if(pointer===e.pointerId){reset();render()}
   }
 }
 function render(){
   if(disposed)return
   expanded=false
   for(const k in api)delete api[k]
   const p=plot(),s=p.stage,a=plants[which],id=a.id
   const [,title,pot,water,light,start,grow,part,sign,good,bad,prep]=lessons[which]
   const recipes=Course.recipes.filter(r=>r.parts.some(v=>v.id===a.id))
   const step=station(s),now=store.now(),n=store.stock(id)
   let stage='',text='',acts='',heading=stages[s],gesture,activity
   const primary=(label,fn)=>button(label,fn,'primary')
   const lesson='<div class="gs-kicker">Заняття '+(which+1)+' · '+title+'</div>'
   const choose=opts=>opts.map(([t,fn])=>button(t,fn)).join('')
   const goto=()=>primary('До станції «'+tabs[step]+'»',()=>go(step))
   const bed=()=>art(s,which,p.moisture,p.pot===0)
   const bigPic='<div class="gs-sample">'+specimenHTML(which)+'</div>'
   function move(icon,label,fn,target='До горщика',mode='move'){
     const click=()=>{pinned=true;feedback('Тепер торкнися місця призначення.');$('.gs-target').classList.add('lit')}
     const drop=()=>pinned?fn():feedback('Спершу обери інструмент зліва або натисни «'+label+'».')
     stage+=button(tool(icon),click,'gs-handle','aria-label="'+label+' • інструмент"')+button(target,drop,'gs-target')
     acts+=primary(label,fn)
     gesture=[fn,mode]
   }
   function stroke(label,fn){
     stage+=button('↔',fn,'gs-handle stroke','aria-label="'+label+' жестом"')
     acts+=primary(label,fn);gesture=[fn,'stroke']
   }
   function condition(options,goal,done,error){
     return options.map((v,k)=>button(v,()=>v===goal?done(k):feedback(error))).join('')
   }
   const coach=[
     'Поклади одну насінину в лоток. Обери її пальцем і торкнися лотка.',
     pot+' горщик дасть корінню місце для росту.',
     'Насип трохи землі. Залиш біля краю місце для поливу.',
     'Зроби ямку по центру, щоб корінці мали простір.',
     'Поклади в заглиблення одну насінину.',
     'Ледь прикрий її землею, не притискай.',
     'Підпиши горщик, поки немає листочків.',
     'Мета — '+water+' %. '+(p.moisture>water?'Відкрий дренаж.':p.moisture<water?'Додавай воду потроху.':'Усе правильно. Починай пророщування.'),
     'Насінина вбирає воду. Не чіпай її, поки не проклюнеться.',
     'Обери світло за карткою рослини. Підказка — '+light.toLowerCase()+'.',
     'Перенось разом із грудкою землі, щоб не зачепити корінці.',
     'Зачекай, поки зміцніє стебло. Можна попрацювати з іншою рослиною.',
     'Ознака зрілості — '+sign+'. Звір обидва пагони.',
     'Залиш вузол цілим, зроби зріз трохи вище.',
     'Поклади зразок у кошик окремо від землі.',
     'Шукай зразок «'+good+'». '+prep,prep,
     'Перенеси підготовлений зразок у сумку.',
     garden.notes?.[id]?'Зразок уже впізнаєш. Спробуй наступну рослину.':'Останній крок — звір ознаку «'+sign+'» й доповни гербарій.'
   ][s]
   const study=()=>{pinned=!pinned;render()}
   if(tab==='class'||tab==='nursery'){
     activity=GardenClass.view({i:which,lesson:lessons[which],plant:a,garden,go,button,mutate,render,tab,feedback})
     ;({stage,text,acts,heading}=activity)
     if(tab==='class'||!(garden.botany?.[id]?.run?.phase)){
       acts=primary('На швидкість · Врятуй паросток',timedPruning)+acts
       if(window.ReserveBotany&&window.GardenRush?.rareModes){for(const [id,variant] of Object.entries(GardenRush.rareModes)){const a=ReserveBotany.byId(Number(id));if(a&&ReserveBotany.isFound(player,a.id))acts+=primary('Рідкісне тренування · '+a.name,()=>GardenRush.open({plant:{name:a.name,id:a.seed},i:variant.color,garden,mutate,render,rareId:a.id}));}}
     }
   }else if(tab==='teacher'){
     const [story,question,right,other,why,success]=fieldwork[which]
     const completed=Boolean(garden.notes?.[id]&&garden.taught?.[id])
     const practice=()=>{
       const dest=station(plot().stage)
       if(typeof pose!=='function'||typeof onClose!=='function')return go(dest)
       destination=['table'+desks[dest],dest]
       close()
     }
     stage=typeof pose==='function'?'<canvas class="gs-tutor" width="240" height="360" aria-label="Професорка травознавства"></canvas>':tableImage('teacher')
     if(scene==='intro'){
       heading=title
       text=story
       acts=primary('Запитання професорки',()=>talk('ask'))
     }else if(scene==='ask'){
       heading='Твій хід'
       text=question
       acts=condition(which%2?[right,other]:[other,right],right,()=>{
          if(mutate((d,g)=>{g.taught??={};g.taught[id]=true}))talk('explain')
       },why)
       acts+=button('Повторити пояснення',()=>talk('intro'))
     }else if(scene==='explain'){
       heading='Спробуємо разом'
       text=success+' Наступний крок — '+stages[s].toLowerCase()+'.'
       acts=primary(s===18?'До гербарію':'Веди мене до столу',practice)
     }else if(scene==='help'){
       heading=stages[s]
       text=coach
       acts=primary('Повернутися до роботи',()=>go(step))
     }else{
       heading=completed?'Урок завершено':garden.taught?.[id]?'Продовжимо заняття':'Знайомство з рослиною'
       text=completed?'Ти впоралася з усім шляхом від насінини до гербарію. Тепер для «'+recipes[0].name+'» маємо власний зразок.':garden.taught?.[id]?coach:'Вітаю в оранжереї! Обери одну з п’яти рослин унизу. Я покажу, як її виростити й підготувати для зілля «'+recipes[0].name+'».'
       if(completed)acts=primary('Наступне заняття',()=>{select((which+1)%plants.length);talk('intro')})
       else if(garden.taught?.[id])acts=primary('Продовжити практику',practice)
       acts+=button(garden.taught?.[id]?'Повторити урок':'Почати урок',()=>talk('intro'),garden.taught?.[id]?'':'primary')
       acts+=button('Врятуй паросток',timedPruning)+button('Практикум',()=>go('class'))+button('Усний залік',()=>go('quiz'))+button('Доручення',()=>go('order'))
     }
     if(scene!=='welcome')acts+=button('До розмови',()=>talk('welcome'))
   }else if(tab==='seed'){
     heading='Зразок для посіву'
     const toggle=()=>{magnify=!magnify;render()}
     stage=button(bigPic+'<span>'+(magnify?'Зменшити':'Розглянути в лупу')+'</span>',toggle,'gs-macro'+(magnify?' zoom':''))
     text='Ознака зрілості — '+sign+'. '+pot+' горщик. Полив '+water+'%. Світло — '+light.toLowerCase()+'.'
     if(magnify)text+=' '+a.property+'. Рецепт «'+recipes[0].name+'».'
     if(s===0){
       const take=()=>next(1)
       stage+='<img style="position:absolute;width:24%;right:4%;bottom:21%;pointer-events:none" src="./gh2/tray.webp" alt="">';stage+=button(tool('seed'),()=>{pinned=true;$('.gs-target').classList.add('lit');feedback('Торкнися лотка внизу.')},'gs-handle','aria-label="Насінина"')+button('Лоток',()=>pinned?take():feedback('Перенеси насінину зліва в лоток.'),'gs-target')
       gesture=[take,'move']
       acts=primary('Покласти насінину в лоток',take)
     }else if(s===18){
       acts=primary('Нова посадка',()=>{if(mutate((d,g)=>{g.plots[id]=empty()}))go('seed')})+button('Гербарій',()=>go('book'))
     }else{ text+=' На цій грядці вже є робота.';acts=goto() }
   }else if(tab==='book'){
     heading='Польові записи'
     stage=button(bigPic+'<span>'+(magnify?'Закрити лупу':'Розглянути зразок')+'</span>',()=>{magnify=!magnify;render()},'gs-macro'+(magnify?' zoom':''))
     if(magnify)stage+='<div class="gs-sign">'+sign+'</div>'
     const note=garden.notes?.[id]
     text='Оранжерея академії · '+part.toLowerCase()+'. '+a.property+'. Ознака — '+sign+'.'
     text+='<br><strong>У сумці — '+n+'</strong> · Зібрано — '+(garden.harvested?.[id]||0)+'.'
     if(s===18&&!note){
       text+='<br>Яка ознака відповідає зразку?'
       acts=condition([sign,lessons[(which+1)%5][8]].sort(),sign,()=>{
         if(mutate((d,g)=>{g.notes??={};g.notes[id]={property:a.property,source:'greenhouse',sign,recipes:recipes.map(r=>r.id),at:now}}))go('book')
       },'Звір край і жилки в лупі.')
     }else if(s!==18)acts=goto()
     else{ text+='<br>Запис збережено. У професора обери «'+recipes[0].name+'».';acts=button('Наступний посів',()=>go('seed')) }
     acts+=button('Енциклопедія · Том '+(id==='alchemy_010'?'I':'II'),()=>AcademyBooks.open({ingredient:id,station:true,article:true}))
     acts+=button('Довідник · '+a.name,()=>AcademyBooks.open({ingredient:id,station:true}))
     acts+=button('Рецепти · '+recipes.length,study)
     if(pinned)acts+='<p class="gs-list">'+recipes.map(r=>'«'+r.name+'»').join(' · ')+'</p>'
     acts+=button('Перевірка знань',()=>go('quiz'))+button('Доручення професора',()=>go('order'))
   }else if(tab==='quiz'){
     const questions=[
       ['Що допоможе після надмірного поливу?','Відкрити дренаж','Долити роси','Земля має пропускати повітря.'],
       ['Коли можна збирати місячну квітку?','Коли розкрилися пелюстки','Поки бутон закритий','Зрілий бутон повністю розгортається.'],
       ['Яку рослину додають до «Лавандового сну»?','Лавандову квітку','Срібну мелісу','Звір складники у книзі рецептів.']
     ]
     const q=garden.knowledge||0
     heading='Усний залік · '+q+'/3';stage=typeof pose==='function'?'<canvas class="gs-tutor" width="240" height="360" aria-label="Професорка травознавства"></canvas>':tableImage('teacher')
     if(q<3){
       const [question,correct,other,wrong]=questions[q];text=question
       acts=condition(q%2?[correct,other]:[other,correct],correct,()=>{
          if(mutate((d,g)=>{g.knowledge=q+1}))go('quiz')
       },wrong)
     }else {text='Залік складено! Тепер виростимо місячну квітку для професора.';acts=primary('Відкрити доручення',()=>go('order'))}
     acts+=button('Гербарій',()=>go('book'))
   }else if(tab==='order'){
      heading='Замовлення для «Ліхтарика феї»';stage=tableImage(tab==='quiz'?'teacher':'table7')
      text='«Потрібна свіжа місячна квітка. Обери розсіяне світло, збери розгорнуті пелюстки й занотуй ознаку».'
      if(garden.knowledge!==3)acts=primary('Спершу скласти залік',()=>go('quiz'))
      else if(garden.order==='done')text='Професор прийняв звіт. Відзнака «Знавчиня місячної квітки» у гербарії. Квітку залишено тобі для варіння.'
      else if(garden.order==='ready'&&garden.notes?.training_flower){
        text+=' Зразок і запис готові. Викладач перевірить роботу за твоїм звітом.'
        acts=primary('Передати звіт',()=>{if(mutate((d,g)=>{g.order='done'}))go('order')})
      }else{
        const ready=garden.order==='ready'
        acts=primary(ready?'Описати зразок':garden.order?'До місячної квітки':'Прийняти доручення',()=>{
          const prev=which;which=1
          if(!mutate((d,g)=>{g.order??='active'})){which=prev;render();return}
          go(ready?'book':plot().stage===18?'seed':station(plot().stage))
        })
      }
      acts+=button('Гербарій',()=>go('book'))
   }else if(step!==tab){
      heading=tabs[tab]
      const k={plant:'table1',soil:'table2',care:'table3',grow:'table6',harvest:'table4',prep:'table4'}[tab]
      stage=tableImage(k)
      text={plant:'Вибери насіння та підготуй ґрунт. Зроби заглиблення, посій насінину й підпиши посадку.',soil:'Вибери горщик, насип ґрунт. Для пересадки перенеси паросток із грудкою землі.',care:'Перевір вологість ґрунту. Якщо води забагато, відкрий дренаж.',grow:'Обери освітлення й дочекайся наступної стадії росту. Можна вийти з оранжереї.',harvest:'Збирай тільки зрілі зразки. Уникай молодих паростків.',prep:'Відсортуй та підготуй урожай перед варінням.'}[tab]+'<br>Наступна дія — <strong class="gs-next">'+stages[s]+'</strong>.'
      acts=primary('Продовжити',()=>go(station(plot().stage)))
   }else{
     stage=bed()
     switch(s){
       case 1:
         text='Для цієї рослини потрібен '+pot.toLowerCase()+' горщик. Обери відповідну форму.'
         acts=condition(pots,pot,k=>next(2,{pot:k}),'Звір глибину й ширину з карткою рослини.')
         break
       case 2:
         text='Перетягни совок у горщик. Залиш біля вінця місце для води.'
         move('scoop','Насипати ґрунт',()=>next(3));break
       case 3:
         text='Натисни на землю посередині горщика, щоб зробити ямку.'
         stage+=button('＋',()=>next(4),'gs-hole','aria-label="Ямка в центрі"')
         acts=primary('Зробити заглиблення',()=>next(4));break
       case 4:
         text='Опусти насінину з лотка у ямку.'
         move('seed','Посіяти',()=>next(5),'У ямку');break
       case 5:
         text='Проведи по землі з краю до середини, накриваючи насінину.'
         stroke('Присипати',()=>next(6));break
       case 6:
         text='Підпиши посадку, щоб не сплутати з іншими рослинами.'
         move('label','Поставити бирку',()=>next(7),'На край');break
       case 7:{
         const adjust=v=>{if(mutate(d=>{d.moisture=clamp(v,0,100)}))go('care')}
         stage+=button(tool('water'),()=>adjust(p.moisture+10),'gs-handle','aria-label="Лійка"')+'<span class="gs-level">'+p.moisture+'%</span>'
         text='Нахили лійку рухом праворуч або доливай порціями. Мета — '+water+'%.'+(p.moisture>water?' Надлишок води. Відкрий дренаж.':p.moisture===water?' Вологи досить.':'')
         acts=button('Вода +10%',()=>adjust(p.moisture+10))+button('Дренаж −10%',()=>adjust(p.moisture-10))
         if(p.moisture===water)acts+=primary('Почати пророщування',()=>next(8))
         gesture=[adjust,'water'];break
       }
       case 8:case 11:
         text=(s===8?'Насінина прокидається.':'Паросток набирає сили.')+' До огляду <strong class="gs-time">'+Math.ceil(Math.max(0,p.duration-p.elapsed-Math.max(0,now-p.lastWall))/1000)+' с</strong>. Час іде навіть без мережі. Можна повернутися пізніше.'
         acts=button('Інша грядка',()=>go('seed'))+button('До оранжереї',close);break
       case 9:
         text='Паросток розгорнув листя. Обери світло за карткою рослини.'
         acts=condition(lights,light,k=>next(10,{light:k}),'Листя згортається. Потрібне інше світло. Правильна умова — '+light.toLowerCase()+'.')
         acts+=button('Умови росту',()=>go('seed'));break
       case 10:
         text='Перенеси паросток разом із грудкою землі в більший горщик.'
         move('leaf','Пересадити з грудкою',()=>next(11),'У новий горщик');break
       case 12:
         text='Зріла частина має таку ознаку — '+sign+'. Знайди її. Молодий пагін має ще підрости.'
         const wrong=()=>feedback('Цей пагін ще молодий. Перевір більшу гілку праворуч.')
         stage+=button('1',wrong,'gs-left')+button('2',()=>next(13),'gs-right')
         acts=button('Пагін 1',wrong)+button('Пагін 2',()=>next(13));break
       case 13:
         text='Проведи вздовж світлого пунктиру. Залиш точку росту на стеблі.'
         stroke('Зрізати над вузлом',()=>next(14));break
       case 14:
         text='Поклади зрілий зразок у кошик. Перед передачею в сумку його треба відсортувати.'
         stage+='<img src="./gh2/basket.webp" alt="" style="position:absolute;bottom:19%;right:3%;width:21%;pointer-events:none">';move('leaf','Покласти в кошик',()=>next(15),'У кошик');break
       case 15:
         stage+=bigPic
         text='Сортування. Яку частину або спосіб розкладки обереш? '+prep
         acts=condition([good,bad].sort(),good,()=>next(16),'Спробуй інший варіант. '+prep);break
       case 16:
         stage+=bigPic
         text=prep+' Проведи пальцем вздовж зразка.'
         stroke(['Промокнути','Зняти пелюстки','Зв’язати','Розкласти й висушити','Звірити жилки'][which],()=>next(17));break
       case 17:
         stage+=bigPic
         text='Одна порція готова. У майстерні зіллєваріння ти зможеш опрацювати її за рецептом «'+recipes[0].name+'».'
         acts=primary('Покласти в сумку · 1',()=>next(18,{}, {id,claimId:p.batch}));break
     }
   }
   const talking=tab==='teacher'||tab==='quiz'
   const guided=!!garden.taught?.[id]
   if(tab==='quiz')acts+=button('До уроків',()=>talk('welcome'))
   if(!talking&&!activity&&tab!=='order'){
     if(guided&&s===18&&garden.notes?.[id])acts+=button('Показати роботу професорці',()=>talk('welcome'))
     else acts+=button('Підказка професорки',()=>talk('help'))
     stage+=button('На весь екран',()=>{expanded=!expanded;const frame=$('.gs-frame');frame.classList.toggle('gs-focus',expanded);$('.gs-expand').textContent=expanded?'До завдання':'На весь екран'},'gs-expand')
   }
   const chip=(x,i)=>button('<span>'+x.name+'</span>'+((activity?garden.botany?.[x.id]?.pruned&&garden.botany?.[x.id]?.planted:garden.notes?.[x.id])?' ✓':''),()=>select(i),i===which?'chosen':'')
   box.innerHTML='<div class="gs-frame'+(talking?' gs-talk':'')+(guided?' gs-guided':'')+(tab==='seed'?' gs-seed':'')+'"><header>'+button('Уроки',()=>talk('welcome'),'gs-mentor')+'<nav>'+Object.entries(tabs).map(([k,t])=>button(t,()=>go(k),k===tab?'chosen':'')).join('')+'</nav>'+button('×',close,'gs-close','aria-label="Закрити стіл"')+'</header>'+
     '<div class="gs-mid"><div class="gs-board">'+stage+'</div><div class="gs-panel">'+(talking?'<div class="gs-kicker">Професорка травознавства · '+(which+1)+' / 5</div>':lesson)+'<h2>'+a.name+'</h2><h3>'+heading+'</h3><p>'+text+'</p><div class="gs-note" role="status">'+message+'</div><div class="gs-acts">'+acts+'</div></div></div>'+
     '<footer>'+plants.map(chip).join('')+'</footer></div>'
   if(tab==='nursery'&&activity&&typeof pose==='function'){
     const group=document.createElement('div')
     group.className='gc-coach'
     const note=$('.gs-note'),instructions=$('.gs-panel p')
     instructions.before(group)
     group.innerHTML='<canvas class="gc-mentor-motion" width="240" height="360" aria-label="Професорка травознавства"></canvas>'
     group.append(instructions,note)
   }
   if(activity&&typeof pose==='function'){
     const picture=$('.gc-mentor')
     if(picture){
       const tutor=document.createElement('canvas')
       tutor.width=240;tutor.height=360;tutor.className='gc-mentor gc-mentor-motion'
       tutor.style.animation='none';tutor.setAttribute('aria-label',picture.alt);picture.replaceWith(tutor)
     }
   }
   if(portrait){cancelAnimationFrame(portrait);portrait=0}
   if(talking){
     const speech=$('.gs-panel p');if(speech){speech.style.cssText+=';position:relative;background:#fff2d6;color:#354331;border:1px solid #baa47c;border-radius:15px;padding:12px 15px;box-shadow:0 3px 9px #302c1922;';speech.setAttribute('aria-label','Слова професорки');}
   }
   const face=$('.gs-tutor')||$('.gc-mentor-motion')
   if(face&&typeof pose==='function'){
     const ctx=face.getContext('2d')
     mood=activity?(tab==='nursery'?'sow':tab==='care'?'water':tab==='harvest'?'prune':tab==='soil'?'transplant':'inspect'):tab==='quiz'?'think':scene==='help'?({0:'inspect',4:'sow',7:'water',10:'transplant',12:'inspect',13:'prune'}[s]||'point'):scene==='explain'?'praise':scene==='ask'?'think':scene==='welcome'?'hello':'teach'
     cue=face
     let last=-100
     const draw=t=>{
       if(disposed||!face.isConnected)return
       portrait=requestAnimationFrame(draw)
       if(document.hidden||t-last<65)return
       last=t
       const frame=pose(mood,t/1000,0,1,0,cue)
       ctx.clearRect(0,0,240,360);ctx.drawImage(frame,0,0,240,360)
     }
     portrait=requestAnimationFrame(draw)
   }
   for(const el of box.querySelectorAll('.gs-specimen')){
     const x=plants[+el.dataset.spec]
     el.append(specimen({...x,methods:['whole']}))
   }
   box.classList?.toggle('gc-open',!!activity);activity?.bind(box)
   if(gesture)bindGesture($('.gs-handle'),$('.gs-target')||$('.gs-handle'),...gesture)
   const active=$('nav .chosen');if(active)active.parentNode.scrollLeft=Math.max(0,active.offsetLeft-active.parentNode.clientWidth/2+active.offsetWidth/2);const curr=$('footer .chosen'),footer=$('footer')
   footer.scrollLeft=Math.max(0,curr.offsetLeft-footer.clientWidth/2+curr.offsetWidth/2)
 }
 function tableImage(k){
   const src=window.gardenArt?.[k]?.src
   return src?'<img class="gs-table" src="'+src+'" alt="">':'<div class="gs-sample">'+specimenHTML(which)+'</div>'
 }
 render();box.showModal();clock();if(requested==='rush')timedPruning();return box
}
})()
