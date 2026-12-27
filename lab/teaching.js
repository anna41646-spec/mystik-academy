/* A short oral exercise before the real station. All measures come from Course. */
const VerenClass=(()=>{
const syllabus={
// Goal | investigation | answer source (operation + occurrence) | question | intervention for an incorrect answer
restoration_training_potion:'Відкрити основу|Показ майстра|add0|Що має опинитися в казані раніше за квітку?|Пелюстка має розкритися в рідині. Спершу знайди прозору основу.',
ima_02:'Вчасно змінити рух|Повтори за мною|stir1|Куди ведемо ложку після першої серії?|Якщо зберегти напрям, світанковий відблиск розійдеться. Подивися на початок другої дуги.',
ima_03:'Зрушити воду до внесення листка|Загублений рядок|stir0|Який рух пропущено між водою і м’ятою?|Слід м’яти лягає на готову течію. Друга серія обертів буде вже після листка.',
ima_04:'Охолодити квітковий настій|Дві проби|heat1|До якої температури охолодимо суміш перед останнім складником?|Перша ціль вища. Дай основі охолонути, щоб зберегти аромат лаванди.',
ima_05:'Зберегти прозорість|Знайди помилку|add2|Я переплутав бирки. Що треба внести останнім?|Меліса готує сторінку, а кристал проявляє літери. Поверни останній складник на своє місце.',
ima_06:'Самостійно запалити ліхтарик|Іспит|time9|Який час останньої витримки?|Пригадай, скільки потрібно, щоб світло стало рівним.',
ima_07:'Відрізнити нагрів від витримки|Біля дошки|time0|Скільки секунд тримаємо першу температуру?|Довіришся самому повзунку — почнеш завчасно. Чекай фактичних градусів.',
ima_08:'Підготувати основу для прохолоди|Невідомий зразок|add1|Який складник остуджує подих перед лілією?|Лілія закріплює прохолоду. Шукай листок, який їй передує.',
ima_09:'Допрацювати після нагріву|Загублений рядок|turns9|Скільки обертів завершує роботу після витримки?|Тут витримка ще не кінець. Знайди рух просто перед розливом.',
ima_10:'Повернутися з гарячого піку|Порятунок проби|heat1|Після пелюсток температура зависока. До якої позначки її знизиш?|Пелюсткам потрібен спокій. Не тримай жар першої сходинки.',
magic_energy_potion:'Звірити окрему формулу практикуму|Самостійна перевірка|add0|Що починає саме цю вправу практикуму?|Тут черга відрізняється від звичної. Звір перший рядок спрощеної вправи.',
ima_12:'Врівноважити жар та прохолоду|Іспит|add2|Що приборкує жар квітки?|Відділи основу від останнього листка.',
ima_13:'Розділити масу й об’єм|Показ майстра|measure0|Яку порцію беремо мірною посудиною?|Гирі залиш для твердих складників. Рідина має свою шкалу.',
ima_14:'Відокремити ягоду від квітки|Дві проби|weigh0|Яка маса першого зважування?|Дві купки займають різне місце. Рахуй гирі в ягідній порції.',
ima_15:'Порівняти мох і м’яту|Знайди помилку|weigh1|Я поставив однакові гирі. Скільки потрібно для другого зразка?|Об’єм моху оманливий. Для м’яти в записі окреме число.',
ima_16:'Відміряти насіння|Біля дошки|weigh0|Якою масою насіння зрівноважимо чаші?|Нектар тут не зважуємо. Перевір, що число стосується саме зерен.',
ima_17:'Зберегти окремі порції|Невідомий зразок|add1|Який зважений компонент кладемо першим після роси?|Мох закриває основу. Знайди те, що дає опору дереву.',
ima_18:'Підготувати ранкову міру|Іспит|weigh1|Яка маса другої твердої порції?|Перед другою порцією прибери попередній набір гир.',
ima_19:'Орієнтуватися за верхом кола|Повтори за мною|stir0|У який бік спрямовано першу дугу?|У верхній точці рух праворуч веде за стрілкою годинника. Відшукай цю точку.',
ima_20:'Зіставити сусідні серії|Дві проби|turns1|Скільки кіл у другій серії?|Не додавай попередній оберт. Кожну серію рахуй заново.',
ima_21:'Обійти центр вихору|Порятунок проби|turns1|Скільки цілих кіл потрібно після трави?|Рух крізь центр скорочує дугу. Повертай ложку до того самого краю.',
ima_22:'Розрізнити два короткі рухи|Знайди помилку|stir1|Чи правильно я повторив перший напрям? Обери другий.|Після першого кола компас змінює курс. Повернись до стрілки в записі.',
ima_23:'Порахувати хвилі за окремими проходами|Самостійна перевірка|stir9|У який бік піде остання хвиля?|Перо вже в чаші. Поверни напрям попередньої серії навпаки.',
ima_24:'Замкнути коло вітрів|Іспит|turns9|Скільки обертів після фінального нагріву?|Тримай точку початку в полі зору до останнього кола.',
ima_25:'Зберегти ритм зрізу|Показ майстра|cut0|Скільки зрізів потрібно для першої рослини?|Веди лезо впоперек пагона рівними кроками. У моху окрема серія.',
ima_26:'Приготувати серцевину|Загублений рядок|grind0|Скільки обертів товкача завершує корінь?|Зрізи тільки ділять корінь. Число біля ступки відповідає за помел.',
ima_27:'Розрізнити дві текстури|Невідомий зразок|add1|Що після помелу піде в росу до меліси?|Листок залиш для дошки. Тверді грані мають стати пудрою.',
ima_28:'Вичавити пелюстки|Повтори за мною|press0|Скільки повних натискань дає порцію соку?|Опусти важіль і поверни нагору перед наступним ходом, щоб сік устиг стекти.',
ima_29:'Розділити нектар і порошок|Дві проби|grind0|Скільки обертів потрібно кристалу?|Орхідею відправ у прес. Для кристала шукай число біля ступки.',
ima_30:'Зібрати чотири частини|Іспит|add3|Чим завершиш внесення?|Залиш сік пелюсток до закінчення роботи з мінералом.',
ima_31:'Зупинити піпетку вчасно|Показ майстра|drop0|Скільки крапель вогню наберемо?|Відміряй кожну краплю окремо. Крапля, що вже відділилася, входить у дозу.',
ima_32:'Вибрати основу купола|Біля дошки|measure0|Скільки морської роси відміряємо?|Об’єм основи визначає міцність купола. Звір нижній край рівня.',
ima_33:'Закріпити порошок есенцією|Загублений рядок|drop0|Яку дозу землі приготувати після кореня?|Корінь зважують, есенцію рахують по краплі. Перевір позначку на піпетці.',
ima_34:'Зрізати легку траву|Порятунок проби|cut0|На якому числі зрізів треба зупинитися?|Не дроби листя до пилу. Зафіксуй число перед першим зрізом.',
ima_35:'Не змішати два рахунки|Дві проби|drop1|Яка доза другої есенції?|Після першої дози почни від нуля, інакше друга стихія буде слабшою.',
ima_36:'Утримати порядок стихій|Іспит|add4|Що завершує послідовність внесення?|Розстав чотири бирки окремо від основи.',
ima_37:'Затримати осад|Показ майстра|filter0|Як довго пропускати росу крізь фільтр?|Чистий край ще не означає, що пройшов увесь об’єм. Дочекайся завершення.',
ima_38:'Просіяти насіння|Повтори за мною|sift0|Скільки рухів виконаємо ситом?|Зміни напрям після кожного проходу. Не переносимо грубі зерна в чашу.',
ima_39:'Зберегти ноту нектару|Порятунок проби|drop0|Яку кількість нектару готуєш для саду?|Додаткова крапля заглушає орхідею. Перевір дозу до перенесення.',
ima_40:'Перевірити кришталеву фракцію|Знайди помилку|sift0|Я зупинив сито завчасно. Скільки рухів у повній серії?|Зістав число біля сита, а не число обертів товкача.',
ima_41:'Завершити обробку кореня|Самостійна перевірка|sift0|Скільки рухів завершать підготовку кореня після помелу?|Зі ступки порошок ще має пройти крізь сітку. Порахуємо рухи ситом.',
ima_42:'Відчути ритм перлини|Іспит|stir9|Який напрям матиме фінальна серія?|Після витримки перевір стрілку останньої серії.',
ima_43:'Зібрати чистий конденсат|Показ майстра|distil0|Яка ціль дистилятора?|Не плутай осад на папері та рідину, зібрану з пари. У станцій різні цілі.',
ima_44:'Порівняти дві фракції|Дві проби|sift1|Скільки рухів ситом потребує другий порошок?|Насіння має власну структуру. Звір другу позначку сита.',
ima_45:'Повернути аромат навесні|Невідомий зразок|add2|Який складник проходить прес і передує есенції?|Сік дають пелюстки. Порошок кореня готуємо окремо.',
ima_46:'Знайти найнижчу сходинку|Біля дошки|heat2|До якої позначки охолодити настій безпосередньо перед есенцією?|Остання витримка тепліша. Поглянь на найнижчу сходинку після лаванди.',
ima_47:'Зіставити два віджими|Знайди помилку|press1|Я підмінив чергу. Скільки ходів преса потребує вітряна трава?|Мох і трава лежать на різних лотках. Знайди другий віджим.',
ima_48:'Провести крізь зміну сезонів|Іспит|heat9|Яка фінальна температура?|Перевір останню сходинку, де збігаються всі частини.',
ima_49:'Зберегти цілою луску|Невідомий зразок|add1|Що опустимо в основу без помелу до кришталю?|Подрібнення знищило б природний візерунок. Кристал відклади для ступки.',
ima_50:'Розділити волокно й кристал|Дві проби|grind0|Яка ціль помелу срібного кристала?|Гриву бережемо цілою. Рахунок товкача стосується тільки мінералу.',
ima_51:'Передати тепло квітки|Загублений рядок|press0|Скільки ходів преса записано для квітки?|Перо вже відкладене цілим. Віднови запис віджиму рослини.',
ima_52:'Вторити першому ситу|Самостійна перевірка|sift1|Яка довжина другої серії просіювання?|Спочатку корінь, потім кристал. Перевір другий зразок.',
ima_53:'Підготувати прозору основу|Порятунок проби|filter0|Скільки часу даємо фільтру перед підготовкою порошку?|Домішки в росі залишаться під кришталем. Спочатку заверши очищення.',
ima_54:'Зберегти три дари|Іспит|add3|Що кладемо після волосини й перед есенцією?|Пригадай три дари в порядку появи, окремо від дистиляту.',
ima_55:'Залишити листок цілим|Біля дошки|add2|Який складник готуємо як порошок після листка в черзі внесення?|Жилки листка слід зберегти. Обери те, що можна розтерти на дрібні зерна.',
ima_56:'Зважити легкий матеріал|Самостійна перевірка|weigh1|Яка друга маса на терезах?|Легке перо також потребує зважування. Не перенось на нього мірку кристала.',
ima_57:'Відтворити два голоси|Дві проби|weigh1|Яка маса другого кристала?|Схожий блиск не означає однакову порцію. Відділи другу купку.',
ima_58:'Закріпити відбиток орхідеї|Загублений рядок|press0|Скільки натискань преса потрібно для соку орхідеї?|Листок відкладаємо цілим. Віджим віднови за рядком орхідеї.',
ima_59:'З’єднати два промені|Порятунок проби|drop1|Яка доза другої есенції збереже рівновагу?|Дві есенції потребують двох окремих рахунків. Звір останню перед змішуванням.',
ima_60:'Захистити формулу майстра|Іспит|time9|Скільки триватиме остання витримка?|Не зараховуй до неї попередні короткі зупинки.'
}

const units={weigh:'г',measure:'мл',cut:'зр.',press:'нат.',grind:'об.',sift:'рух.',drop:'кр.',distil:'с',filter:'с'}
function plan(r){
 const [goal,kind,ref,q,retry]=syllabus[r.id].split('|')
 const key=ref.slice(0,-1),n=+ref.at(-1),op=({turns:'stir',time:'heat'})[key]||key
 const s=r.steps.filter(t=>t.op===op).at(n===9?-1:n)
 const i=r.steps.indexOf(s),amount=(s.turns??(key==='time'?s.duration:s.range?.[0])??s.target)
 const unit=({heat:'°C',time:'с',turns:'об.'})[key]||units[key]
 const show=x=>x+' '+unit
 const ans=op==='add'?r.parts[s.j].name:key==='stir'?Academy.direction(s):show(amount)
 const others=op==='add'?r.parts.filter(p=>p.name!==ans).slice(0,2).map(p=>p.name):
 key==='stir'?[Academy.direction({dir:-s.dir})]:[show(amount+2),show(amount>1?amount-1:amount+1)]
 const choices=others.slice()
 choices.splice((Course.recipes.indexOf(r)+r.level+i)%(others.length+1),0,ans)
 return {goal,kind,s,i,ans,q,retry,choices}
}
function report(r,run){
 const card=plan(Course.recipes.find(t=>t.id===r.id))
 const obs=run.observations||[]
 const mistakes=run.mistakes||[]
 const last=obs.find(e=>e.why===mistakes[0])||obs.at(-1)
 const errors=[...new Set([run.spoiled,...mistakes,...obs.map(o=>o.why)].filter(Boolean))]
 const msg=errors[0]||''
 let hint=''
 if(run.remaining===0)hint='Час вичерпано. Підготуй лоток перед першою краплею. Спочатку потренуйся без таймера.'
 else if(/перегрі|перегрів/i.test(msg))hint='Перегрів послаблює блиск. Відведи жар до того, як стовпчик перейде ціль.'
 else if(/напрям|реверс/i.test(msg))hint='Хвиля змінила напрям. Почни від верхньої точки й звір рух зі стрілкою.'
 else if(/центр|дуг|оберт/i.test(msg))hint='Коло розімкнулося. Заверши дугу вздовж краю до початкової точки.'
 else if(/темп ложки/i.test(msg))hint='Слід ложки нерівний. Веди її з однаковою швидкістю вздовж краю.'
 else if(/розлив|флакон|об’єм/i.test(msg))hint='Звір форму «'+r.flask+'». Коли наблизишся до мітки, доливай короткими дотиками.'
 else if(/помел|розтиран/i.test(msg))hint='Порівняй крупинки зі зразком. Веди товкач уздовж стінки рівним колом.'
 else if(/доз|крап|мір/i.test(msg))hint='Невірна порція змінює концентрацію. Перевір одиниці та відміряй кожен складник окремо.'
 else if(/поряд|послідов/i.test(msg))hint='Реакція почалася з іншої порції. Розклади бирки за чергою внесення.'
 else if(/витрим/i.test(msg))hint='Витримка перервалася. Залиш регулятор на цільовій температурі до завершення відліку.'
 else if(errors.length)hint=card.retry
 else hint='Додаткове завдання. Закрий книгу й поясни, чому саме так. '+card.q
 const good={dose:'Дози відміряні точно.',prep:'Підготовку виконано без штрафів.',stir:'Ложка пройшла потрібні дуги.',temp:'Тепло трималося в межах рецепта.',order:'Компоненти додано в правильній черзі.',pour:'Розлив виконано точно.',time:'Витримку завершено без зривів.'}
 const success=run.spoiled||run.remaining===0?null:Object.keys(good).find(k=>run.loss[k]===0&&!obs.some(o=>o.key===k))
 const cut=obs.find(o=>/центр/.test(o.why)),ratio=cut?.expected?Math.max(0,Math.min(1,Number(cut.actual)/cut.expected)):null
 const actual=last?.actual,expected=last?.expected
 const delta=actual!=null&&expected!=null&&actual!==expected?'Вийшло '+actual+', ціль — '+expected+'.':''
 const direction=r.steps[last?.index]?.op==='stir'?Academy.direction(r.steps[last.index]):''
 return {id:r.id,ratio,summary:[success?good[success]:'Розберімо складний крок.',last&&Number.isInteger(last.index)?'Крок '+(last.index+1)+'.':'',errors[0]||'',delta,direction?'Рух '+direction+'.':'',hint].filter(Boolean).join(' ')}
}
function teach({r,root,btn,guide,back,start,practice,seen,learned,artPack}){
 const {goal,kind,s,i,ans,q,retry,choices}=plan(r)
 const board=document.createElement('section')
 board.className='veren'
 board.innerHTML='<div class="vText"><small></small><h2></h2><p></p><div class="vPanel"><strong></strong><div class="vAnswers"></div><p role="status"></p></div></div><div class="vAside"><div class="vChalk"><div class="vIllustration"></div><div class="vLine"></div><div class="vSaying"></div></div><div class="vActions"></div></div>'
 root.append(board)
 const el=x=>board.querySelector(x)
 el('small').textContent='Альдар Верен · '+kind
 el('h2').textContent=r.name+' · '+goal
 const intro=Academy.lesson(r)[1]
 const limit=r.exam&&Academy.start(r).brewLimit
 el('.vText>p').textContent=r.exam?'Віднови в пам’яті формулу. Розбір роботи проведемо після здачі.'+(limit?' '+limit+' с від першої прийнятої дози. Підготовка без відліку.':''):intro
 el('strong').textContent=q
 const status=el('[role=status]'),figure=el('.vIllustration'),saying=el('.vSaying'),answers=el('.vAnswers'),actions=el('.vActions')
 const subject=s.j==null?null:r.parts[s.j]
 function sketch(step){
   if(!step)return '…'
   if(step.op==='add')return r.parts[step.j].name
   if(step.op==='stir')return (step.dir===1?'↻ ':'↺ ')+step.turns
   if(step.op==='heat')return step.range[0]+' °C'
   return Course.tools[step.op]
 }
 const other=choices.find(t=>t!==ans)
 if(kind==='Загублений рядок')el('strong').textContent=sketch(r.steps[i-1])+' → … → '+sketch(r.steps[i+1])+'. '+q
 if(kind==='Знайди помилку')el('strong').textContent='Мій запис «'+other+'». '+q
 if(kind==='Дві проби')el('strong').textContent='Проба А · '+choices[0]+' / Проба Б · '+choices[1]+'. '+q
 if(kind==='Порятунок проби')el('strong').textContent='Помилкова проба · '+other+'. '+q
 if(kind==='Самостійна перевірка')el('.vText>p').textContent='Спершу дай відповідь із пам’яті. Для порівняння відкрий показ.'

 const instruction=s.op==='add'?Academy.measure(subject):(subject?subject.name+' · ':'')+guide(r,s)
 function gesture(k){
   if(!artPack?.[k])return
   let actor=el('.vActor')
   if(!actor){actor=document.createElement('div');actor.className='vActor';actor.ariaHidden='true';el('.vChalk').prepend(actor)}
   actor.style.backgroundImage='url("'+artPack[k]+'")'
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
     actor.animate(Array.from({length:8},(_,j)=>({backgroundPosition:(j%4)*100/3+'% '+(j<4?0:100)+'%',easing:'steps(1,end)'})),{duration:1380,fill:'forwards'})
 }
 const toolNames={measure:'cup',weigh:'weight',grind:'mortar',press:'press',sift:'sieve',drop:'dropper',filter:'filter',distil:'still',cut:'A-06'}
 function draw(answer){
   figure.replaceChildren()
   figure.dataset.op=s.op
   el('.vLine').textContent='Крок '+(i+1)+' з '+r.steps.length+' · '+Course.tools[s.op]
   saying.textContent=answer?instruction:'Спробуй відповісти або попроси показ.'
   if(s.op==='stir'){
     figure.innerHTML='<div class="vCircle"><span></span></div>'
     figure.firstChild.style.animationDirection=s.dir===1?'normal':'reverse'
   }else if(s.op==='heat'){
     figure.innerHTML='<div class="vDial"><i></i></div>'
     figure.querySelector('i').style.setProperty('--level',Math.max(8,Math.min(100,s.range[0]))+'%')
   }else if(s.op==='add'){
     const item=specimen({...subject,methods:['whole']})
     item.alt=''
     figure.append(item)
   }else{
     const item=new Image();item.src=art(toolNames[s.op]).src;item.alt=''
     figure.append(item)
   }
   if(kind==='Невідомий зразок'&&subject){
     figure.replaceChildren(specimen({...subject,methods:['whole']}))
     figure.firstChild.alt='Зразок для розпізнавання'
     if(!answer)saying.textContent='Упізнай цей зразок за формою.'
   }
   if(kind==='Повтори за мною'&&s.op==='stir'&&!answer)saying.textContent='Стеж за рухом світлої точки.'
   if(kind==='Біля дошки'&&!answer)saying.textContent=sketch(r.steps[i-1])+' → ? → '+sketch(r.steps[i+1])
   if(!answer&&['Загублений рядок','Самостійна перевірка','Іспит'].includes(kind))figure.textContent='?'
   gesture(answer?'teach':'think')
 }
 draw(false)
 let answered=false
 for(const choice of choices)btn(choice,()=>{
   if(answered)return
   if(choice!==ans){status.textContent=retry;gesture('no');return}
   answered=true
   for(const b of answers.children)b.disabled=true
   draw(true);gesture('nod');demo.textContent='Повторити показ'
   status.textContent='Вірно. '+instruction+' Тепер твоя черга.'
   learned()
   enter.textContent='До практики ›';enter.className='primary'
 },'',answers)
 const enter=btn(seen?'До практики ›':'Пропустити пояснення ›',()=>{learned();start()},'primary',actions)
 const demo=btn('Показати',()=>{draw(true);demo.textContent='Повторити показ'},'',actions)
 btn('Рецепт',back,'',actions)
 if(practice)btn('Тренування',()=>{learned();practice()},'',actions)
}
function feedback(target,report){
 target.textContent=report.summary
 if(!Number.isFinite(report.ratio))return
 const fig=document.createElement('div')
 fig.className='vCorrection'
 const circle=document.createElement('i')
 circle.style.setProperty('--arc',Math.round(report.ratio*360)+'deg')
 fig.append(circle,document.createTextNode('До зрізу через центр зараховано '+Math.round(report.ratio*100)+'% потрібних обертів. Золотом показано залишок.'))
 target.append(fig)
}
return {plan,teach,report,feedback,syllabus}
})()
