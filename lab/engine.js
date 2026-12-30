const Academy=(()=>{
const {recipes,levels,titles,tools}=Course
const weights={dose:20,prep:15,temp:20,order:15,stir:15,time:10,pour:5}
const labels={dose:'Дозування',prep:'Підготовка',temp:'Температура',order:'Послідовність',stir:'Перемішування',time:'Час',pour:'Розлив'}
const dose=['weigh','measure','drop'],prep=['cut','grind','sift','press','filter','distil']
const fresh=()=>({version:1,history:[],bag:{},certificates:{},passed:{},best:{},xp:0,coins:0,points:0,run:null})
function start(r,practice=false){
 const active=Object.keys(weights).filter(k=>k==='dose'?r.steps.some(s=>dose.includes(s.op)):k==='prep'?r.steps.some(s=>prep.includes(s.op)):k!=='time'||r.duration)
 return {sequence:3,temperature:20,id:r.id,index:0,practice,loss:Object.fromEntries(active.map(k=>[k,0])),mistakes:[],spent:[],observations:[],remaining:null,brewLimit:r.exam&&r.level>=7&&!practice?300-10*r.level:null}
}
function observe(run,key,why,expected,actual){
 const r=recipes.find(t=>t.id===run.id),step=r?.steps[run.index]
 if(!step)return
 const log=run.observations??=[]
 if(log.some(e=>e.index===run.index&&e.key===key&&e.why===why))return
 if(log.length<60)log.push({index:run.index,op:step.op,key,why,expected,actual})
}
function penalize(run,key,fraction,why,expected,actual){
 if(!(key in run.loss)||fraction<=0)return
 observe(run,key,why,expected,actual)
 run.loss[key]=Math.min(1,run.loss[key]+fraction)
 if(!run.mistakes.includes(why))run.mistakes.push(why)
}
function grade(run){
 const entries=Object.entries(run.loss),sum=entries.reduce((s,[k])=>s+weights[k],0)
 const rows=entries.map(([k,v])=>({name:labels[k],max:100*weights[k]/sum,earned:100*weights[k]*(1-v)/sum}))
 return {rows,score:Math.min(100,Math.round(rows.reduce((s,r)=>s+r.earned,0)))}
}
function guided(r){return recipes.slice(0,3).some(t=>t.id===r.id)}
function open(db,r){
 return (r.level===1||!!db.certificates[r.level-1])&&(!r.exam||!!db.passed[r.level])
}
function eligible(db,l){
 const set=recipes.filter(r=>r.level===l&&!r.exam)
 return set.length===5&&set.every(r=>open(db,r)&&db.best[r.id]>=60)
}
function theory(db,l){
 if(!eligible(db,l))throw Error('Спочатку склади п’ять робіт')
 db.theory??={}
 return db.theory[l]??={questions:quiz(l),answers:[],remaining:l>=7?(90-(l-7)*10)*1000:null}
}
function assess(db,l,test){
 if(db.theory?.[l]!==test||!eligible(db,l)||
    (test.answers.length!==test.questions.length&&test.remaining!==0))throw Error('Незавершена теорія')
 const missed=test.questions.filter((q,i)=>test.answers[i]!==q.answer)
 const score=Math.round(100*(test.questions.length-missed.length)/test.questions.length)
 const pass=score>=70,first=pass&&!db.passed[l]
 if(first){db.passed[l]=true;db.points+=l;db.xp+=5*l}
 delete db.theory[l]
 record(db,'Теорія · '+l,score,pass)
 return {score,pass,first,missed}
}
function complete(db,r,run){
 if(db.run!==run||r.id!==run.id||run.index!==r.steps.length)throw Error('Незавершений запис')
 const result=grade(run),passed=!run.spoiled&&result.score>=(r.exam?70+r.level:60)&&run.remaining!==0
 const first=passed&&!db.best[r.id]&&!run.practice&&open(db,r)
 if(!run.practice){
 if(!open(db,r))throw Error('Закритий рівень')
 if(!run.spoiled&&run.remaining!==0){
 const key=r.id+'@'+result.score
 db.bag[key]=(db.bag[key]||0)+1
 }
 if(passed)db.best[r.id]=Math.max(result.score,db.best[r.id]||0)
 if(first){
 for(const k of ['xp','coins','points'])db[k]+=r[k]
 }
 if(passed&&r.exam){
   const cert=db.certificates[r.level]
   if(!cert)db.certificates[r.level]={title:titles[r.level-1],date:Date.now(),score:result.score}
   else cert.score=Math.max(cert.score,result.score)
 }
 record(db,r.name,result.score,passed)
 }
 db.run=null
 return {...result,first,passed}
}
function record(db,name,score,passed){
 db.history.unshift({name,score,passed,date:Date.now()});db.history.length=Math.min(250,db.history.length)
}
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const direction=r=>r.dir===1?'за годинниковою стрілкою':'проти годинникової стрілки'
const measure=p=>p.name+' · '+p.amount+' '+p.unit
const facts=r=>[r.parts[0].name,r.range[0]+' °C',direction(r),r.turns+' об.',r.effect,r.flask,r.duration+' с',measure(r.parts.at(-1))]
const prompts=['Що потрапляє в казан першим?','Яка температура останньої витримки?','У який бік спочатку вести ложку?','Скільки обертів під час першого перемішування?','Яка дія зілля?','Яка форма флакона?','Скільки триває остання витримка?','Який останній компонент і його кількість?']
function quiz(l){
 const pool=recipes.filter(r=>!r.exam&&r.level===l),questions=[]
 for(const r of shuffle(pool)){
 for(const k of shuffle([0,1,2,3,4,5,6,7]).slice(0,l>=6?2:1)){
 const answer=facts(r)[k],other=shuffle([...new Set(recipes.filter(t=>!t.exam).map(t=>facts(t)[k]))].filter(a=>a!==answer))
 if(questions.length%3===1){
 const yes=Math.random()<.5
 questions.push({q:r.name+' · '+prompts[k]+' Варіант «'+(yes?answer:other[0])+'» правильний?',choices:['Так','Ні'],answer:yes?'Так':'Ні',note:answer})
 }else questions.push({q:r.name+' · '+prompts[k],choices:shuffle([answer,...other.slice(0,2)]),answer,note:answer})
 }}
 return questions
}
const advice=[
'Постав компоненти в ряд. Звір перший із записом, перш ніж торкнутися казана.','Повзунок задає ціль. Стеж за показами термометра, бо вода прогрівається поступово.','Спочатку склади масу з гир. Коли обидві чаші завмруть на одній висоті, звір число з рецептом.','Проведи ложкою вздовж краю чаші. Ривок через центр не дає повного кола.','Рівні частинки забарвлюють настій одночасно. Ріж упоперек пагона через однакові проміжки.','Стеж за останньою краплею. Дочекайся її падіння перед наступним натисканням.','Похитуй сито в обидва боки. Залиш грубі частинки на сітці.','Краплі на холодному склі показують, що пара знову стала рідиною. Збери конденсат.','Звір об’єм за нижнім краєм поверхні. Відпусти посудину біля риски й доливай короткими дотиками.','Плануй дії від останньої до першої. Так ти заздалегідь підготуєш посуд і звільниш руки для розливу.']
const observations=[
  "Роса приймає колір квітки першою. Якщо спочатку влити есенцію, пелюстка плаватиме на сяйливій плівці.",
  "На ранковій стежці добре видно сліди лише в косому світлі. Так само нахили флакон і знайди медовий край.",
  "М’ятна стежка тягнеться за ложкою, як зелена нитка. Якщо вона обірвалася, повернися до плавного кола.",
  "Уночі лаванда згортає пелюстки. Щоб не розбудити сад, веди ложку без ударів об вінця.",
  "Краплина роси на полях книги збільшує літери. Кристал туману проявляє слова, сховані між рядками.",
  "Медова трава світлішає від тепла. Починай відлік тільки тоді, коли термометр покаже потрібне число.",
  "Крижана м’ята охолоджує лілію зсередини. Перед перемішуванням перевір, чи температура вже перестала рости.",
  "Бурштин довго утримує жар. Після зміни цілі спостерігай за поточною температурою, щоб не перегріти настій.",
  "Рожевий серпанок над казаном легко сплутати з парою. Довіряй термометру, коли визначаєш час витримки.",
  "У великому казані квітку, росу й кристал додають за трьох різних температур. Стеж за термометром після кожного додавання.",
  "Дві чаші можуть зрівнятися навіть із хибною масою. Додай номінали гир і порівняй суму з рецептом.",
  "Лісова ягода залишає слід на чаші. Уяви, що відміряєш другу порцію, і перевір, чи зняті попередні гирі.",
  "Мох займає більше місця, ніж м’ята тієї самої маси. Не порівнюй висоту гірок на чаші.",
  "Насіння сонцецвіту котиться до краю. Дочекайся, поки коромисло перестане гойдатися.",
  "Дубовий корінь важчий за мох. Відміряй їх окремо і звір обидві маси перед додаванням.",
  "Північний вітер змінює напрямок млина. Простеж рух на верхній точці кола — вправо означає рух за годинниковою стрілкою.",
  "Шовкова трава тягне за собою тонкий слід. Порівняй час двох повних обертів і вирівняй темп.",
  "Перо вітру спливає біля країв. Обходь середину, щоб ложка не перетинала вісь вихору.",
  "Стрілка компаса повертається до початку після повного кола. Дві короткі дуги вперед і назад не замінять оберту.",
  "Водорості рухаються в ритмі хвиль. Промовляй число тільки після повернення ложки до початкової точки.",
  "У м’яти тонкі жилки. Намічай однакові проміжки між зрізами від краю до краю.",
  "У дубового кореня тверда серцевина. Наріж його перед розтиранням, щоб великі шматки не піднімали товкач.",
  "Кришталеві грані мають зникати поступово. Проведи товкач уздовж внутрішнього краю ступки.",
  "Пелюстки троянди віддають нектар під пресом. Повертай важіль нагору між натисканнями.",
  "Орхідея дає сік, а кристал дає порошок. Вибір інструмента визначає форма компонента.",
  "Вогонь полюбляє поспіх. Поглянь на піпетку після кожної краплі й порівняй залишок із лічильником.",
  "Водяний купол починається з морської роси. Прочитай поділку посудини на рівні поверхні.",
  "Коріння закріплює земляну арку. Розітри його до однорідності перед додаванням есенції землі.",
  "Легке листя рухається разом із повітрям. Притисни його до дошки уявною лінією зрізу й веди лезо прямо.",
  "Дві стихії потрапляють у казан по черзі. Обнули подумки відлік крапель між есенціями землі та води.",
  "Місячне світло розсіюється в мутній росі. Затримай осад на фільтрі, перш ніж додати квітку.",
  "Насіння треба розтерти до просіювання. Якщо великі зерна залишились на сітці, вони не мають потрапити до чаші.",
  "У саду фей орхідеї відкриваються від однієї ноти. Так само одна зайва крапля змінює міру нектару.",
  "Порошок кришталю має пройти крізь сито. Веди його поперемінно праворуч і ліворуч.",
  "Річні кільця зберігають історію дуба. Простеж шлях кореня від зрізу через ступку до сита.",
  "Дзеркало туману збирає росу з хмар. Відрізняй осад у фільтрі від конденсату в приймачі.",
  "Пил бурштину залишається в ситі довше за легкі частинки. Стеж за нижньою чашею, поки вона наповнюється.",
  "Вогняна есенція зігріває пелюстки лише наприкінці. Перш ніж дозувати, заверши збирання дистиляту.",
  "Кристал зберігає останній акорд. Відміряй його окремо від лаванди, щоб не заглушити мелодію.",
  "Мох затримує воду, а вітряна трава віддає сік. Порівняй обидва етапи пресування.",
  "Луска відбиває світло, як далека вершина. Додай її цілою та не плутай із кришталем для ступки.",
  "Волосина гриви легка й пружна. Її кладуть цілою, а срібний кристал спершу подрібнюють.",
  "Перо фенікса в цій формулі ціле. Відокрем його від квітки, яку готуватимеш під пресом.",
  "У лісовому відлунні повторюються два звуки. Простеж, які два компоненти проходять через сито.",
  "Прозорість океану починається з чистої роси. Перед додаванням кришталю перевір фільтр і кількість порошку.",
  "Листок великого дерева зберігає цілу мережу жилок. Залиши його цілим, а насіння розітри окремо.",
  "Крила пам’яті поєднують кристал і перо. Порівняй способи підготовки твердого й легкого компонентів.",
  "В органі кожна трубка має власний голос. Відміряй обидва кристали окремо, навіть якщо вони здаються однаковими.",
  "Орхідея лишає відбиток у гербарії. Перед розливом подумки повтори її шлях від чаші терезів до преса.",
  "Два відтінки світла зливаються в одному промені. Звір порядок золотої та місячної есенцій і окремо порахуй краплі кожної."
]
function lesson(r){
 const f=facts(r)
 return [r.origin,r.exam?'Перед початком запам’ятай порядок, міри й режим нагрівання.':observations[recipes.filter(x=>!x.exam).indexOf(r)],'Професорка Елара Вейл · '+advice[r.level-1],
 'Почни з «'+f[0]+'». '+['Занотуй, як змінився колір після першого додавання.','Порівняй відтінок біля країв і в центрі.','Поспостерігай, як згасає хвиля від ложки.','Перед розливом відшукай відблиск на склі.','Закрий запис і назви останню складову з пам’яті.','На іспиті самостійно перевір порядок дій.'][recipes.indexOf(r)%6],
 'Ознака готовності — '+r.reaction+'. '+r.effect+'.']
}
return {guided,theory,assess,fresh,start,observe,penalize,grade,open,eligible,complete,record,quiz,direction,measure,lesson,dose,prep}
})()
