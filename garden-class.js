/* Ignarion • Nursery lessons. The training plants never consume a crop. */
window.GardenClass=(()=>{
'use strict'
const topics=[
 ['Край листка','У лимонної м’яти зубчики по краю — ознака зрілості. Бачиш, як рівно вони йдуть один за одним? Навіть найгостріші ножиці не зроблять їх кращими.','Що залишаємо на м’яті?','Зелений листок із зубчиками','Ламкий листок із плямами','Зубчики утворюють рівний візерунок. Шукай суху тканину, що втратила колір.'],
 ['Місячний келих','На заході сонця ці квіти схожі на крихітні чаші. Залиш бутон на стеблі. Коли пелюстки розгорнуться, вони зможуть забарвити настій.','Коли квітка готова до збору?','Коли пелюстки розгорнулися','Коли бутон ще закритий','Закритий бутон ще росте. Дай пелюсткам розправитись.'],
 ['Золота брунька','Бачиш золотисту цятку на стеблі? Тут народиться новий пагін. Одного разу я прив’язала до такого вузлика ниточку, а за тиждень вона вже гойдалася на цілу долоню вище.','Що треба зберегти під час зрізу?','Золотистий вузол росту','Сухий кінець корінця','Новий пагін з’явиться з вузла. Зріз робимо вище від нього.'],
 ['Голос лаванди','Моя лаванда вміє шепотіти. Ледь торкнися колосків, і почуєш сухий шелест. Якщо скласти їх щільно, усередині затримається волога.','Як розкласти суцвіття для сушіння?','В один тонкий шар','Щільним пучком','Залиш між колосками простір для повітря.'],
 ['Срібна нитка','Срібло на мелісі легко сплутати з пошкодженням. Поверни листок до світла. Жилка тягнеться від черешка до верхівки, а сухі плями розкидані безладно.','Що підказує, що перед тобою меліса?','Срібна жилка','Фіолетовий колосок','Простеж світлу лінію вздовж листка. Колоски шукай у лаванди.']
]
const damaged=[[0,3,7,10],[1,4,8,11],[2,5,7,9,11],[0,2,5,8,10],[1,3,4,7,9,11]]
const leaves=[[192,265,-26],[408,265,-26],[178,191,1],[422,191,1],[210,120,14],[390,120,14],[300,83,90]]
const roots=[146,222,300,378,454]
const coords=[...leaves,...roots.map((x,i)=>[x,456+(i%2)*37])]
const slots=[155,300,445]
const fresh=()=>({cut:[],phase:0,placed:[],sources:[],packed:[],water:0,errors:0})
const score=d=>Math.max(1,100-5*d.errors)
function move(d,i,kind,n,lesson,source){
 const miss=t=>{d.errors++;return t}
 if(kind==='cut'&&d.phase===0){
   if(d.cut.includes(n))return ''
   if(!damaged[i].includes(n))return miss(n<7?'Цей листок живий. Поглянь на його пружну жилку.':'Світлий, гладенький корінець живить рослину. Збережи його.')
   d.cut.push(n)
   if(d.cut.length===damaged[i].length){d.phase=1;return 'Чистий зріз! Здорові корінці й листя залишилися цілими.'}
   return n<7?'Сухий листок відділено. Перевір коріння.':'Сухий кінчик знято. Світла частина залишилася цілою.'
 }
 if(kind==='pot'&&d.phase===1){
   if(n!==lesson[2])return miss('Звір форму із записом. Потрібен '+lesson[2].toLowerCase()+' горщик.')
   d.phase=2;return 'Тепер опусти корінці в лунки. Залиш листя над землею.'
 }
 if(kind==='place'&&d.phase===2&&Number.isInteger(n)&&n>=0&&n<3){
   if(d.placed.includes(n))return miss('Тут уже росте саджанець. Дай йому місце для коріння.')
   if(!slots[source]||d.sources.includes(source))return ''
   d.sources.push(source);d.placed.push(n)
   if(d.placed.length===3)d.phase=3
   return d.phase===3?'Усі три на місці. Тепер закрий лунки.':'Добре! Корінці сховані, а листочки бачать світло.'
 }
 if(kind==='pack'&&d.phase===3&&d.placed.includes(n)&&!d.packed.includes(n)){
   d.packed.push(n);if(d.packed.length===3)d.phase=4
   return d.phase===4?'Час напоїти рослини.':'М’яко притискай ґрунт навколо стебла.'
 }
 if(kind==='water'&&d.phase===4){
   d.water=Math.max(0,Math.min(100,d.water+n))
   if(d.water>lesson[3]&&n>0)return miss('Забагато вологи. Відкрий дренаж і випусти зайву воду.')
   return d.water===lesson[3]?'Саме стільки, скільки потрібно. Підтвердь полив.':'Перевір поділки вологоміра.'
 }
 if(kind==='check'&&d.phase===4){
   if(d.water!==lesson[3])return miss('Вологість має бути '+lesson[3]+'%. Спробуй ще раз.')
   d.phase=5;return 'Волога в нормі. Знайди місце з правильним освітленням.'
 }
 if(kind==='light'&&d.phase===5){
   if(n!==lesson[4])return miss('Подивись у конспект. Правильне освітлення — '+lesson[4].toLowerCase()+'.')
   d.phase=6;return 'Поглянь, як розправилися листочки! Залишилося одне запитання.'
 }
 if(kind==='answer'&&d.phase===6){
   if(n!==topics[i][3])return miss(topics[i][5])
   d.phase=7;return 'Правильно! '+topics[i][5]
 }
 return ''
}
const palette=['#599625','#5eaa82','#88a436','#589083','#8aa885']
function defs(i){
 const grad=(name,a,b,c)=>'<linearGradient id="gc'+name+'" x2=".28" y2="1"><stop stop-color="'+a+'"/><stop offset=".45" stop-color="'+b+'"/><stop offset="1" stop-color="'+c+'"/></linearGradient>'
 return '<defs>'+grad('live','#dcee87',palette[i],'#124737')+grad('dry','#fec270','#a85224','#572314')+grad('clay','#feb678','#b45736','#572719')+grad('stem','#f8db88','#a3ac4e','#47782e')+'</defs>'
}
function leaf(x,y,angle,dry,i,flip=false){
 const h=i===3?19:35
 const edge=[0,1,2,3,4,5,6,7,8,9,10,11,12].map(j=>[j*9,Math.sin(j*Math.PI/12)*h*(j%2&&[0,4].includes(i)?1.16:1)])
 const outline=edge.concat(edge.slice(1,-1).reverse().map(([a,b])=>[a,-b])).map(pair=>pair.join(',')).join(' ')
 let veins=''
 for(let j=1;j<=6;j++){
   const k=j*13,v=Math.sin((k+10)*Math.PI/108)*h*.83
   veins+='<path d="M'+k+' 0q12 -4 20 -'+v+'M'+k+' 0q10 3 19 '+v+'"/>'
 }
 return `<g transform="translate(${x} ${y}) scale(${flip?-1:1} 1) rotate(${-angle}) translate(-54 0)">
 <polygon points="${outline}" fill="url(#gc${dry?'dry':'live'})" stroke="${dry?'#ffaa60':'#a2bb55'}" stroke-width="1.5"/>
 <path d="M0 0H108Q44 19 0 0" fill="#192410" opacity=".23"/>
 <g fill="none" stroke="${i===4&&!dry?'#f8fffb':'#ffedab'}" opacity=".64" stroke-width="1.35">${veins}<path d="M0 0H108" stroke-width="${i===4?4:2}"/></g>
 ${dry?'<g fill="#4a210f"><circle cx="45" cy="-12" r="6"/><circle cx="70" cy="8" r="8"/><circle cx="32" cy="7" r="4"/></g>':''}</g>`
}
function crown(i){
 if(i===1)return '<g transform="translate(300 95)">'+Array.from({length:7},(_,j)=>'<ellipse rx="15" ry="31" cy="-17" transform="rotate('+j*360/7+')" fill="#fffae1" stroke="#adbfcc"/>').join('')+'<circle r="13" fill="#ecae38"/></g>'
 if(i===3)return Array.from({length:6},(_,j)=>'<ellipse cx="'+(j%2?309:291)+'" cy="'+(55+j*11)+'" rx="13" ry="11" fill="'+(j%2?'#b49cf4':'#8666bc')+'" stroke="#e6c6ff"/>').join('')
 return i===2?'<circle cx="300" cy="210" r="10" fill="#ffd45c" stroke="#fff4b6" stroke-width="3"/>':''
}
function herb(i,d){
 let v='<path d="M300 342 Q292 245 300 94" stroke="url(#gcstem)" stroke-width="13" fill="none"/>'
 leaves.forEach(([x,y,a],j)=>{
   if(d.cut.includes(j))return
   if(j<6)v+=`<path d="M299 ${[278,207,151][j>>1]} Q${(300+x)/2} ${y+15} ${x} ${y}" stroke="#aaad58" stroke-width="6" fill="none"/>`
   v+=leaf(x,y,a,damaged[i].includes(j),i,j%2===0&&j!==6)
 })
 roots.forEach((x,j)=>{
   const y=coords[7+j][1],dry=damaged[i].includes(j+7)
   v+=`<path d="M300 325 C295 363 ${x-8} 348 ${x} ${y-32}" stroke="#f4d293" stroke-width="9" stroke-linecap="round" fill="none"/>`
   if(!d.cut.includes(j+7))v+=`<g stroke="${dry?'#cc682b':'#f9d99d'}" fill="none" stroke-linecap="round"><path d="M${x} ${y-32} q${dry?38:14} 25 0 51 t3 37" stroke-width="${dry?13:7}"/><path d="M${x+6} ${y}q-19 2 -26 30m24 -14q26 -4 28 24" stroke-width="3"/>${dry?'<path d="M'+(x+3)+' '+(y-14)+'l18 11m-20 1l14 11" stroke="#532514" stroke-width="5"/>':''}</g>`
 })
 return v+crown(i)
}
function sprout(i,x,y,rooted){
 return `<g transform="translate(${x} ${y})"><path d="M0 2Q-8 -42 0 -105" fill="none" stroke="#a9bf51" stroke-width="8"/><g transform="scale(.62)">${leaf(-46,-73,-6,false,i,true)+leaf(42,-94,14,false,i)+leaf(-14,-144,66,false,i,true)}</g>${rooted?'<path d="M0 0q-20 24 6 50M1 0q33 15 23 37M0 0q-32 10 -24 42" stroke="#f1ce93" stroke-width="4" fill="none"/>':''}</g>`
}
function nursery(i,d,lesson){
 const deep=lesson[2]==='Глибокий'
 let v=''
 slots.forEach((x,j)=>{
   const y=315,b=deep?515:455
   v+=`<g><path d="M${x-66} ${y}L${x-48} ${b}q48 25 96 0L${x+66} ${y}Z" fill="url(#gcclay)" stroke="#ef9b57" stroke-width="2"/><path d="M${x-57} 365q57 24 114 0" stroke="#ffca70" stroke-width="5" fill="none"/><ellipse cx="${x}" cy="${y}" rx="67" ry="30" fill="#6c412e" stroke="#f9b072" stroke-width="9"/><text x="${x}" y="417" text-anchor="middle" fill="#ffe5ab" font-size="28">✧</text></g>`
   if(!d.packed.includes(j))v+='<ellipse cx="'+x+'" cy="315" rx="34" ry="18" fill="#201413" stroke="#ba8f55" stroke-dasharray="6 5" stroke-width="3"/>'
   if(d.placed.includes(j))v+=sprout(i,x,315,false)
   if(d.phase===2&&!d.sources.includes(j))v+='<g data-seedling="'+j+'">'+sprout(i,x,174,true)+'</g>'
   if(d.packed.includes(j))v+='<ellipse cx="'+x+'" cy="324" rx="39" ry="10" fill="'+(d.water?'#402419':'#94613e')+'"/>'
 })
 if(d.phase>=4)v+='<rect x="134" y="106" width="332" height="22" rx="11" fill="#101d19" stroke="#dfc184"/><rect x="135" y="107" width="'+3.3*d.water+'" height="20" rx="10" fill="#69d3eb"/><path d="M'+(135+3.3*lesson[3])+' 98v38" stroke="#fff0a4" stroke-width="5"/><text x="300" y="89" text-anchor="middle" fill="#ffedb9" font-size="30">'+d.water+' %</text>'
 return v
}
function effects(kind,n){
 const field=document.querySelector('#garden-stations .gc-field')
 if(!field||matchMedia('(prefers-reduced-motion: reduce)').matches||!field.animate)return
 const fx=(x,y,markup,keys,duration)=>{
   const el=document.createElement('span')
   el.className='gc-effect';el.style.left=x/6+'%';el.style.top=y/6+'%'
   el.innerHTML=markup;field.append(el)
   el.animate(keys,{duration,easing:'ease-out',fill:'forwards'}).finished.then(()=>el.remove(),()=>el.remove())
 }
 if(kind==='cut'){
   const [x,y]=coords[n]
   fx(x,y,'<svg viewBox="-50 -50 100 100"><g stroke="#452814" stroke-width="2"><path fill="#f3e8cb" d="M-25 16L38 -38Q38 -13 -14 22Z"/><path fill="#fffae2" d="M-20 -17L41 28Q10 26 -20 -6Z"/><g stroke="#ffc96b" stroke-width="6" fill="none"><circle cx="-24" cy="-19" r="13"/><circle cx="-26" cy="21" r="13"/></g><circle fill="#e2a04e" r="5"/></g></svg>',[{transform:'rotate(-28deg) scale(.6)'},{transform:'rotate(5deg) scale(1.1)',offset:.4},{opacity:0,transform:'rotate(10deg) translateX(25%)'}],470)
 }
 if(kind==='water'&&n>0)slots.forEach(x=>fx(x,195,'<svg viewBox="0 0 100 100"><path fill="#86e4ff" d="M50 0Q12 60 50 61Q88 60 50 0M15 52Q-4 86 15 86Q34 86 15 52M80 37Q58 75 80 75Q102 75 80 37"/></svg>',[{opacity:0},{opacity:1,offset:.35},{transform:'translateY(110%)',opacity:0}],610))
 if(kind==='place'||kind==='pack')fx(slots[n],292,'✧',[{opacity:0},{opacity:1,offset:.24},{transform:'translateY(-85%) scale(1.5)',opacity:0}],630)
}
function view({i,lesson,plant,garden,go,button,mutate,render,tab,feedback}){
 const topic=topics[i],saved=garden.botany?.[plant.id]||{},d=structuredClone(saved.run||fresh())
 const [,title,pot,water,light]=lesson
 const card=pot+' горщик · '+water+'% вологи · '+(light==='Розсіяне'?'розсіяне світло':light.toLowerCase())
 let heading=topic[0],text=topic[1],acts='',stage='',bind=()=>{}
 const play=tab==='nursery'
 const track=(change)=>{
   if(mutate((_,g)=>{
     g.botany??={};const record=g.botany[plant.id]??={}
     change(record)
   }))render()
 }
 const start=phase=>{
   if(saved.run&&(d.phase===phase||phase===1&&d.phase>0&&d.phase<7)){go('nursery');return}
   const run=fresh();run.phase=phase
   // Keep the other activity when switching between the two games.
   if(mutate((_,g)=>{
     g.botany??={};const record=g.botany[plant.id]??={}
     if(record.run&&record.run.phase<7)record[record.run.phase===0?'trim':'bed']=record.run
     const key=phase?'bed':'trim';record.run=record[key]||run;delete record[key]
   }))go('nursery')
 }
 const action=(kind,n,source)=>{
   const before=d.phase,errors=d.errors,msg=move(d,i,kind,n,lesson,source)
   if(!msg)return
   // The final cut resets the error counter for the next exercise.
   const correct=d.errors===errors
   const reaction=!correct?'warn':kind==='water'&&d.water!==lesson[3]?'teach':'praise'
   if(mutate((_,g)=>{
     g.botany??={};const record=g.botany[plant.id]??={}
     if(before===0&&d.phase===1){
       record.pruned=true;record.trimBest=Math.max(record.trimBest||0,score(d))
       d.errors=0
       record.run=record.bed||d;delete record.bed
     }else record.run=d
     if(d.phase===7){record.planted=true;record.best=Math.max(record.best||0,score(d))}
   })){
     render();feedback(msg,reaction)
     if(correct)effects(kind,n)
   }
 }
 const btn=(t,fn,primary=false)=>button(t,fn,primary?'primary':'')
 const svg=art=>'<svg viewBox="0 0 600 600" class="gc-art" aria-hidden="true">'+defs(i)+art+'</svg>'
 const mentor='<img class="gc-mentor" src="./gh2/teacher.webp" alt="Професорка травології">'
 const badge=[saved.pruned?'Обрізання · '+saved.trimBest+'/100':'',saved.planted?'Висадка · '+saved.best+'/100':''].filter(Boolean).join('　')
 if(!play){
   stage='<div class="gc-intro">'+mentor+'<div class="gc-display">'+svg(herb(i,{cut:damaged[i]}))+'</div></div>'
   text+='<br><br><b>'+card+'</b><br>'+plant.property+'. '+lesson[11]
   if(badge)text+='<br><strong>'+badge+'</strong>'
   if(saved.run&&d.phase<7)acts+=btn('Продовжити вправу',()=>go('nursery'),true)
   acts+=btn('Тренування без таймера',()=>start(0))+btn('Посадити саджанці',()=>start(1))
   acts+=btn('Усний залік',()=>go('quiz'))+btn('До вирощування',()=>go('seed'))
   if(saved.pruned&&saved.planted)acts+=btn('Наступний урок',()=>go('nextClass'),true)
   return {heading,text,acts,stage,bind}
 }
 const phase=d.phase
 const targets=[]
 function target(x,y,name,kind,n,extra=''){
   const k=targets.push({kind,n})-1
   return '<button class="gc-spot '+extra+'" type="button" aria-label="'+name+'" style="left:'+x/6+'%;top:'+y/6+'%" data-spot="'+k+'"></button>'
 }
 let spots=''
 if(!phase){
   heading='Обрізання · '+d.cut.length+' / '+damaged[i].length
   text='Торкнися сухих листків із плямами та рудих кінчиків коріння з темними рисками. Можна провести пальцем, як лезом ножиць. Світлі корінці залиши.'
   coords.forEach(([x,y],j)=>{
     if(!d.cut.includes(j))spots+=target(x,y,(j<7?'Листок ':'Корінець ')+(j<7?j+1:j-6)+(damaged[i].includes(j)?', сухий':', здоровий'),'cut',j)
   })
   acts+=btn('Покажи один зріз',()=>{
     const j=targets.findIndex(t=>damaged[i].includes(t.n))
     document.querySelector('#garden-stations [data-spot="'+j+'"]')?.classList.add('gc-hint')
     feedback('Ось суха ділянка. Порівняй її з сусідньою.','help')
   })
 }else if(phase===1){
   heading='Висадка · вибір горщика'
   text='У кожного паростка буде власний дім. Яка форма підходить цій рослині?<br><b>'+card+'</b>'
   for(const p of ['Широкий','Глибокий'])acts+=btn(p,()=>action('pot',p))
 }else if(phase===2){
   heading='Висадка · '+d.placed.length+' з 3'
   text='Перетягни саджанець у вільну лунку. Або торкнися паростка, а потім землі у горщику.'
   slots.forEach((x,j)=>{
     if(!d.sources.includes(j))spots+=target(x,140,'Саджанець '+(j+1),'seed',j,'gc-seed')
     spots+=target(x,315,'Лунка '+(j+1),'place',j,d.placed.includes(j)?'':'gc-ring')
   })
 }else if(phase===3){
   heading='Ущільнення · '+d.packed.length+' з 3'
   text='Притисни землю біля кожного стебла. Не засипай листя.'
   slots.forEach((x,j)=>{if(!d.packed.includes(j))spots+=target(x,315,'Ущільнити ґрунт '+(j+1),'pack',j,'gc-ring')})
 }else if(phase===4){
   heading='Полив · ціль '+water+'%'
   text='Кожна порція додає 10% вологи. Зупинись біля золотої поділки.'
   acts+=btn('Полити +10%',()=>action('water',10),true)+btn('Дренаж −10%',()=>action('water',-10))+btn('Готово',()=>action('check'))
 }else if(phase===5){
   heading='Місце в оранжереї'
   text='Під яким світлом залишиш саджанці?'
   for(const l of ['Півтінь','Розсіяне','Сонце'])acts+=btn(l,()=>action('light',l))
 }else if(phase===6){
   heading='Запитання професорки'
   text=topic[2]
   const answers=topic.slice(3,5);if(i%2===0)answers.reverse()
   for(const a of answers)acts+=btn(a,()=>action('answer',a))
 }else{
   heading='Висадку завершено · '+score(d)+'/100'
   text=(saved.pruned?'Обидві вправи виконано. ':'Саджанці прижилися! ')+card+'.<br>'+badge
   acts+=btn(saved.pruned?'Наступний урок':'Обрізати коріння й листя',()=>saved.pruned?go('nextClass'):start(0),true)+btn('Ще раз посадити',()=>start(1))
 }
 if(phase===1){
   stage='<div class="gc-pots">'+['Широкий','Глибокий'].map((p,j)=>button('<img alt="" src="./gh2/pot.webp"><span>'+p+'</span>',()=>action('pot',p),'gc-pot gc-p'+j)).join('')+'</div>'
 }else stage='<div class="gc-field">'+svg(phase?nursery(i,d,lesson):herb(i,d))+spots+'</div>'
 if(phase>1&&phase<7)acts+=btn('Конспект',()=>feedback(card+'. '+topic[5],'help'))
 acts+=btn('До уроку',()=>go('class'))
 bind=box=>{
   const field=box.querySelector('.gc-field')
   if(!field)return
   let armed=null,drag=null
   function pointToHole(){
     const j=targets.findIndex(t=>t.kind==='place'&&!d.placed.includes(t.n))
     field.querySelector('[data-spot="'+j+'"]')?.classList.add('gc-hint')
   }
   function use(t,b){
     if(t.kind==='seed'){
       armed=t.n
       field.querySelectorAll('.gc-seed').forEach(el=>el.classList.toggle('gc-hint',el===b))
       pointToHole()
       feedback('Я позначила вільну лунку. Торкнися її або вибери іншу вільну.','teach');return
     }
     if(t.kind==='place'&&armed===null){feedback('Спочатку вибери саджанець зверху.');return}
     action(t.kind,t.n,armed)
   }
   field.querySelectorAll('[data-spot]').forEach(b=>{
     const t=targets[+b.dataset.spot]
     b.onclick=()=>use(t,b)
     if(t.kind!=='seed')return
     b.onpointerdown=e=>{
       if(drag||!e.isPrimary)return
       b.setPointerCapture(e.pointerId)
       drag={x:e.clientX,y:e.clientY,node:field.querySelector('[data-seedling="'+t.n+'"]')}
     }
     b.onpointermove=e=>{
       if(!drag||!b.hasPointerCapture(e.pointerId))return
       const scale=600/field.getBoundingClientRect().width
       drag.node.setAttribute('transform','translate('+(e.clientX-drag.x)*scale+' '+(e.clientY-drag.y)*scale+')')
     }
     b.onpointerup=e=>{
       if(!drag||!b.hasPointerCapture(e.pointerId))return
       drag.node.removeAttribute('transform');drag=null
       const rect=field.getBoundingClientRect(),x=(e.clientX-rect.left)*600/rect.width,y=(e.clientY-rect.top)*600/rect.height
       const j=slots.findIndex(a=>Math.abs(a-x)<72&&Math.abs(305-y)<85)
       if(j>=0){armed=t.n;use({kind:'place',n:j},b)}
     }
     b.onlostpointercapture=()=>{drag?.node.removeAttribute('transform');drag=null}
   })
   if(phase===0){
     let start
     field.onpointerdown=e=>{if(e.isPrimary)start=[e.clientX,e.clientY]}
     field.onpointerup=field.onpointercancel=()=>{start=null}
     field.onpointermove=e=>{
       if(!start||!e.isPrimary||Math.hypot(e.clientX-start[0],e.clientY-start[1])<14)return
       const rect=field.getBoundingClientRect()
       const j=targets.findIndex(t=>Math.hypot(rect.left+coords[t.n][0]*rect.width/600-e.clientX,rect.top+coords[t.n][1]*rect.height/600-e.clientY)<rect.width*.056)
       if(j>=0){start=null;action('cut',targets[j].n)}
     }
   }
 }
 return {heading,text,acts,stage,bind}
}
return Object.freeze({view,move,fresh,topics,damaged,score})
})()

