/* Draft curriculum. Numbers reference the original ingredient registry, never array offsets. */
const Course=(()=>{
const levels='Перші кроки алхіміка|Мистецтво нагрівання|Алхімічна точність|Мистецтво перемішування|Підготовка компонентів|Алхімія стихій|Тонке мистецтво есенцій|Складні перетворення|Вища алхімія|Магістр зіллєваріння'.split('|')
const titles='Учень реторти|Знавець жару|Хранитель мір|Майстер вихору|Алхімік академії|Знавець стихій|Майстер есенцій|Майстер перетворень|Старший алхімік|Магістр зіллєваріння'.split('|')
const entries=`Зілля відновлення|Повертає 10 сил|ffd574 1 2 3
Дотик світанку|Підсвічує сліди в саду|e7aa65 6 8 2
М’ятна стежка|Вказує шлях до оранжереї|70c7a6 7 9 3
Лавандовий сон|Присипляє галасливі квіти|ab87ce 1 10 6
Роса читача|Показує приховані примітки|77b7cf 7 12 4
Ліхтарик феї|Освітлює одну стежку|ebc374 6 2 17
Тепло медової трави|Зігріває крила метелика|daa256 7 8 17
Сніжний подих|Зберігає сніжинку до ранку|9ed2de 6 24 25
Бурштиновий дзвін|Пробуджує музичні кристали|cc8542 1 52 8
Пелюстковий туман|Викликає рожевий серпанок|d5849b 7 13 4
Зілля магічної енергії|Відновлює 15 одиниць магії|739afa 2 1 4
Серце жарини|Розтоплює крижану браму|d56d46 7 23 24
Срібна міра|Показує вагу скарбу|9cb6cf 7 12 46
Чорничне чорнило|Проявляє текст карти|7562a4 6 11 10
Тиха хода|Приглушує кроки в читальні|76988b 1 21 9
Сонячні зерна|Прискорює проростання|ddae4a 7 89 17
Лісова опора|Зміцнює дерев’яний міст|a47e50 6 26 21
Рівновага ранку|Вирівнює хиткі платформи|74bea7 1 20 89
Північний вихор|Крутить млин проти вітру|6caabe 7 19 24
Шовкова течія|Дає змогу ковзати по воді|9cbbce 6 30 29
Хмарна спіраль|Будує сходи з хмар|9cb3dd 48 19 45
Поворот компаса|Відшукує північ|4ea7a7 1 46 12
Пісня морської роси|Відкриває мушлі|468eb3 49 29 45
Коло вітрів|Переносить лист через ущелину|81c6d1 48 30 19
Вереснева м’ята|Повертає колір гербарію|63ad89 7 9 21
Золотий зріз|Підсвічує річні кільця дерева|c79746 6 26 17
Кришталева пудра|Склеює уламки лінзи|abbadc 1 59 12
Нектар садівника|Розкриває нічні бутони|cf7996 6 13 89
Пилок орхідеї|Приваблює запилювачів|b882bc 7 35 46
Печатка алхіміка|Закріплює напис на склі|c89058 1 26 59 13
Вогняна завіса|Захищає саджанці від холоду|dc6546 7 23 75
Водяний купол|Затримує дощ над книгою|448fc6 49 29 76
Земляна арка|Піднімає кам’яні сходи|907550 6 26 77
Крила західного вітру|Пом’якшує приземлення|84bdba 48 19 78
Дощ над каменем|Напуває сухий мох|598e82 7 21 76 77
Згода стихій|Пробуджує чотири фонтани|8795bf 1 75 76 77 78
Місячний відблиск|Заряджає нічну лінзу|9d98ce 48 2 68
Золота крапля|Підсилює світло свічок|dcb05b 6 89 69
Сад фей|Відкриває мініатюрний сад|cf82ae 7 35 70
Лазурна грань|Заломлює промінь у призмі|487fb7 49 59 76
Спогад дуба|Показує сад минулої весни|99964c 1 26 68
Пульс перлини|Передає сигнал під водою|77babc 49 29 70 76
Дзеркало туману|Відбиває шлях у серпанку|839bb7 48 4 46 78
Бурштиновий час|Зупиняє пісок на 5 секунд|c48841 1 52 89 69
Весняне пробудження|Знімає іній з бруньок|87b264 6 20 13 75
Кришталь пам’яті|Відтворює останній акорд|9a79c6 7 74 10 68
Шепіт папороті|Перекладає мову лісу|42866a 6 21 19 77
Зміна сезонів|Змінює пору року в тераріумі|c98460 1 24 23 89 70
Зір дракона|Відкриває далекі вершини|d18442 48 71 59 75
Срібна грива|Показує слід єдинорога|93bebe 1 72 46 68
Вогняне перо|Запалює маяк на вежі|cd6045 7 73 23 75
Лісове відлуння|Повторює мелодію гаю|57916d 6 26 74 77
Скляний океан|Заспокоює хвилі біля порту|418b99 49 59 29 76
Союз хранителів|Скликає хранителів саду|be9963 48 71 72 73 69
Світанок великого дерева|Оживляє сухе листя|78a65f 6 85 89 77
Крила пам’яті|Відтворює маршрут польоту|8d81bd 48 74 45 78
Пісня кришталю|Налаштовує кришталевий орган|728bcc 1 87 59 76
Вічний гербарій|Зберігає цвітіння в книзі|b87799 7 85 35 70
Промінь гармонії|Поєднує світло трьох веж|cdae66 6 46 72 69 68
Серце Ігнаріону|Пробуджує дерево академії|3aab91 1 87 85 71 72 73 70`
const kinds={liquid:'Рідини',herb:'Рослини',flower:'Квіти',root:'Коріння',seed:'Насіння',gem:'Кристали',mineral:'Мінерали',essence:'Есенції',nature:'Природні компоненти',rare:'Рідкісні магічні компоненти'}
const groups={liquid:[1,6,7,48,49],herb:[8,9,12,19,21,24,29,30],flower:[2,10,13,23,25,35],root:[20,26],seed:[89],gem:[4,46,59,74,87],mineral:[52],essence:[3,17,68,69,70,75,76,77,78],nature:[11,45],rare:[71,72,73,85]}
const notes=['Зберігає відбиток світла','Надає свіжого аромату','Забарвлює настій','Закріплює дію','Пробуджує ріст','Заломлює світло','Утримує тепло','Посилює реакцію','Передає ритм природи','Зберігає пам’ять джерела']
const ingredients={}
for(const [kind,ids] of Object.entries(groups))for(const n of ids){
 const id=n<5?'training_'+['','dew','flower','essence','mist'][n]:'alchemy_'+String(n).padStart(3,'0')
 const raw=n===89?{name:'Насіння сонцецвіту',price:6,source:'garden',rarity:'common'}:window.IGNARION_INGREDIENTS[id]
 ingredients[n]={...raw,id,kind,category:kinds[kind],description:raw.name+" · "+kinds[kind],property:notes[Object.keys(kinds).indexOf(kind)],price:raw.price??(10+n),sold:raw.price!=null,
 source:raw.source==='shop'?'Крамниця':({rare:'Заповідник',gem:'Гірська печера',mineral:'Гірська печера',liquid:'Джерела',essence:'Майстерня'}[kind]||'Оранжерея'),
 asset:n<5?['','crystal-dew','moon-flower','light-essence','mist-crystal'][n]+'.webp':id+'.png',uses:[],methods:[],units:[]}
}
const tools={weigh:'Терези',cut:'Ніж',grind:'Ступка',drop:'Піпетка',measure:'Мірна посудина',press:'Прес',sift:'Сито',filter:'Фільтр',distil:'Дистилятор',add:'Казан',heat:'Нагрівання',stir:'Ложка',pour:'Розлив'}
const origins=['Учні вперше записали цей рецепт у полях садового щоденника','Склярі зберегли рецепт на глиняній плитці біля печі','Міняйли порту передали формулу майстрам терезів','Мельники помітили цей вихор під час зміни вітру','Садівниця розшифрувала позначки на старій дошці','Вартові фонтанів передавали формулу через мелодію','Майстри пахощів відновили запис за слідами на склі','У вежі перетворень формулу прочитали у відбитті','Доглядачі заповідника подарували запис академії','Рада магістрів знайшла рецепт у річних кільцях дуба']
const recipes=entries.split('\n').map((line,i)=>{
 const [name,effect,raw]=line.split('|'),[hex,...ids]=raw.split(' '),level=1+Math.floor(i/6),slot=i%6,exam=slot===5
 const id=['restoration_training_potion'][i]||(i===10?'magic_energy_potion':'ima_'+String(i+1).padStart(2,'0'))
 const parts=ids.map((n,j)=>{
 const a=ingredients[n],k=a.kind,methods=[]
 let unit='шт',amount=1
 if(level>=3&&k==='liquid'){methods.push('measure');unit='мл';amount=30+5*slot}
 if(level>=3&&['herb','flower','root','seed','gem','mineral','nature'].includes(k)){
 methods.push('weigh');unit='г';amount=3+(i*3+j*5)%18
 if(level>=5){
 if(['herb','root'].includes(k))methods.push('cut')
 if(['gem','seed','mineral','root'].includes(k)){methods.push('grind');if(level>=7)methods.push('sift')}
 if(k==='flower'||k==='herb'&&level>6)methods.push('press')
 }}
 if(k==='essence'&&level>=6){if(level>=8)methods.push('distil');methods.push('drop');unit='кр.';amount=2+(slot+j)%5}
 if(level>=7&&k==='liquid')methods.push('filter')
 if(!methods.length)methods.push('whole')
 a.uses.push(id);a.methods=[...new Set(a.methods.concat(methods))];a.units=[...new Set(a.units.concat(unit))]
 return {id:a.id,name:a.name,unit,amount,methods}
 })
 const temp=i===0?70:i===10?90:48+(i*7)%45,band=i===0||i===10?10:Math.max(3,12-level)
 const range=[temp-band,temp+band],duration=level===1?0:2+level,dir=i===10?-1:level<4||i%2===0?1:-1,turns=i===10?4:3+Math.floor(level/3)+slot%2
 const speed=level<4?null:[.25,Number((1.85-level*.06).toFixed(2))]
 const steps=[]
 for(const [j,p] of parts.entries()) {
 for(const op of p.methods)if(op!=='whole')steps.push({op,j,target:({cut:8+slot%3,grind:5+slot%3,sift:16,filter:7,distil:8,press:6})[op]||p.amount})
 steps.push({op:'add',j})
 }
 steps.push({op:'heat',range,duration},{op:'stir',dir,turns,speed},{op:'pour',target:50})
 return {id,name,effect,description:effect+". Ознака готовності — "+["перламутрові кільця","дрібні бульбашки","світла спіраль"][i%3]+".",penalties:{order:0.3,hot:level>1?0.25:0,time:0.2,reverse:0.25,speed:0.3,cut:0.4,bottle:0.5},level,exam,parts,steps,range,duration,dir,turns,speed,color:'#'+hex,opacity:0.6+slot*.06,
 origin:origins[level-1]+'. На полях запису — '+['відбиток листка','ескіз квітки','малюнок мушлі','план саду','профіль дракона','печатка ради'][slot]+'.',
 rarity:['звичайне','незвичайне','рідкісне','епічне','легендарне'][Math.floor((level-1)/2)],texture:['водяниста','шовкова','сиропна'][i%3],
 reaction:['перламутрові кільця','дрібні бульбашки','світла спіраль'][i%3],flask:['Куля','Ромб','Крапля'][i%3],cost:parts.reduce((s,p,j)=>s+ingredients[ids[j]].price,0),xp:10*level*(exam?3:1),coins:level*5+(exam?25:0),points:exam?level*5:1}
})
// Preserve the original action list for lessons already underway on older saves.
for(const [i,r] of recipes.entries()){
 const {level,parts}=r,slot=i%6
 r.legacy={...r,parts:parts.map(p=>({...p}))}
 const steps=[]
 let temperature=20
 function add(j,count=1,unit=''){
   steps.push(...r.legacy.steps.filter(s=>s.j===j&&s.op!=='add'))
   if(unit){parts[j].unit=unit;parts[j].amount=count}
   steps.push({op:'add',j,count,unit})
 }
 function warm(to,seconds=0){
   steps.push({op:'heat',range:[to,to],from:temperature,delta:to-temperature,duration:seconds,exact:true})
   temperature=to
 }
 function stir(turns,dir=1){
   steps.push({op:'stir',turns,dir,speed:r.speed})
 }
 const peak=Math.round((r.range[0]+r.range[1])/2)
 const mid=peak-4-(i%8),time=r.duration||[3,10,5,4,6,8][slot]
 // Early lessons teach each gesture before combining them in the exams.
 if(level===1){
   switch(slot){
    case 0:add(0);warm(60);add(1);stir(2);add(2,2,'кр.');warm(70,time);break
    case 1:add(0,3,'кр.');warm(25);add(1,2,'ложки');stir(1);stir(2,-1);warm(32);add(2);warm(32,10);break
    case 2:add(0);stir(1,-1);add(1,3,'ложки');warm(55);stir(2);add(2,4,'кр.');warm(58,time);break
    case 3:add(0,4,'кр.');warm(65);add(1);stir(2,-1);warm(60);add(2,2,'кр.');stir(1);warm(60,time);break
    case 4:add(0);warm(52);add(1,2,'ложки');stir(3);warm(59);stir(1,-1);add(2);warm(59,time);break
    case 5:add(0,5,'кр.');warm(61);stir(1);add(1);warm(68);stir(2,-1);add(2,3,'кр.');stir(1);warm(68,time)
   }
 }else{
   const first=r.dir,turns=r.turns
   add(0)
   if(slot===2||slot===4)stir(1,-first)
   warm(slot===3?peak+5:mid,slot===0?2:0)
   if(slot===1||slot===5)stir(1,first)
   add(1)
   if(slot===3||slot===4)warm(peak)
   stir(slot===1?2:1+(i%3),first)
   if(slot%2===1)stir(1+(level%2),-first)
   if(slot===0||slot===2)warm(peak)
   for(let j=2;j<parts.length;j++){
     add(j)
     if(j<parts.length-1){
       if((j+slot)%2)warm(peak-2-(i+j)%6,2)
       else stir(1+(j%2),j%3===0?first:-first)
     }
   }
   if(slot!==2)stir(Math.max(1,turns-2),-first)
   warm(peak,time)
   if(slot===2||slot===5)stir(2,first)
 }
 steps.at(-1).final=true
 steps.push({op:'pour',target:50})
 const initial=steps.find(s=>s.op==='stir')
 // Complete all prep before the first ingredient reaches the cauldron.
 r.previousSteps=steps.slice()
 const prep=steps.filter(s=>!['add','heat','stir','pour'].includes(s.op))
 for(const cut of prep.filter(s=>s.op==='cut')){
   const pos=prep.findIndex(s=>s.j===cut.j&&s.op==='weigh')
   if(pos>=0){prep.splice(prep.indexOf(cut),1);prep.splice(pos,0,cut)}
 }
 const ordered=[...prep,...steps.filter(s=>!prep.includes(s))]
 Object.assign(r,{steps:ordered,range:[temperature,temperature],duration:time,turns:initial.turns,dir:initial.dir})
}
return {levels,titles,recipes,ingredients,tools}
})()
