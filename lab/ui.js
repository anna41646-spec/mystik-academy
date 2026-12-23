(()=>{
const {recipes,levels,ingredients,tools}=Course,A=Academy,root=document.getElementById('lab'),key='ignarion.lab.0986.v1'
const link=window.frameElement?.academy
let db=A.fresh(),safe=true,stop=()=>{},current=1
try{const data=link?link.read():JSON.parse(localStorage.getItem(key));if(data){if(data.version!==1||!data.bag||!data.history)throw Error();db=data}}catch{safe=false}
if(link){
 db.revision??=0
 current=recipes.find(r=>r.id===db.run?.id)?.level||Math.min(10,Object.keys(db.certificates).length+1)
}
function save(){
 if(link?.pourId)return
 if(link&&safe){
   const rev=link.write(db)
   if(rev){db.revision=rev;return}
   safe=false
 }
 if(safe)try{localStorage.setItem(key,JSON.stringify(db))}catch{safe=false}
 if(!safe&&!document.getElementById('unsafe'))root.insertAdjacentHTML('afterbegin','<div id="unsafe">Запис недоступний. Прогрес лише в цьому вікні.</div>')
}
window.addEventListener('pagehide',save)
document.addEventListener('visibilitychange',()=>{if(document.hidden)save()})
const recipe=id=>recipes.find(r=>r.id===id)
const html=s=>root.insertAdjacentHTML('beforeend',s)
const btn=(label,fn,cls='',parent=root,disabled=false)=>{
 const b=document.createElement('button');b.innerHTML=label;b.className=cls;b.disabled=disabled;b.onclick=fn;parent.append(b);return b
}
function page(label,back=home){
 stop();stop=()=>{}
 root.innerHTML='<header><small>Ігнаріон · '+label+'</small><span id="clock"></span></header>'
 if(back)btn('‹ Назад',back,'',root.querySelector('header'))
 else if(link)btn(link.backLabel,()=>{save();link.close()},'',root.querySelector('header'))
 else if(parent!==window)btn('До казана',()=>parent.postMessage('lab-close',location.origin),'',root.querySelector('header'))
 window.scrollTo(0,0)
 if(!safe)save()
}
function stack(){html('<div class="grid"></div>');return root.lastElementChild}
function icon(r){return '<span class="vial" style="--liquid:'+r.color+'"><img alt="" src="'+art(bottleNames[r.flask]).src+'"></span>'}
function tile(r,grid){btn(icon(r)+'<span>'+r.name+'<small>'+(r.exam?'Практичний іспит':r.effect)+(db.best[r.id]?' · '+db.best[r.id]+'%':'')+'</small></span>',()=>detail(r),'tile',grid)}
function wallet(){if(link)return link.balance();try{if(parent!==window&&parent.unlimitedAurins?.())return '∞'}catch{}return db.coins}
function home(){
 page('Практикум',null)
 html('<h1>'+(link?.allowFreeBrew?'Обери урок':'Зіллєваріння')+'</h1><div class="meta">Курс алхімії · 10 рівнів<br>'+db.xp+' XP　'+wallet()+' аурінів　'+db.points+' балів факультету</div><nav></nav>')
 const nav=root.lastElementChild
 for(const [name,fn] of Object.entries({'Журнал':journal,'Бібліотека':library,'Компоненти':registry,'Майстерня':studio}))btn(name,fn,'',nav)
 if(link?.allowFreeBrew)btn('Вільне варіння',()=>{save();link.close({freeBrew:true})},'',nav)
 if(db.run&&!db.run.sequence)html('<p>Поточну спробу можна завершити за попереднім рецептом.</p>')
 if(db.run)btn('Продовжити · '+recipe(db.run.id).name,station,'primary')
 for(const id of Object.keys(db.paused||{})){
   btn('Продовжити · '+recipe(id).name,()=>activate(db.paused[id]))
 }
 html('<p class="eyebrow">Рівень майстерності</p><select aria-label="Рівень" style="width:100%">'+levels.map((n,i)=>'<option value="'+(i+1)+'" '+(current===i+1?'selected':'')+'>'+(i+1)+' · '+n+'</option>').join('')+'</select>')
 root.lastElementChild.onchange=e=>{current=+e.target.value;home()}
 const set=recipes.filter(r=>r.level===current)
 if(!A.open(db,set[0]))html('<p class="meta">Для заліку потрібен попередній сертифікат. Вільне тренування доступне завжди.</p>')
 html('<p>Практичні заняття · '+set.filter(r=>!r.exam&&db.best[r.id]).length+' / 5</p>')
 const grid=stack();set.slice(0,5).forEach(r=>tile(r,grid))
 html('<h2>'+([5,10].includes(current)?'Урочистий іспит ради':'Іспити')+'</h2>')
 btn(db.passed[current]?'Теорія · складено ✓':'Теорія · після п’яти зіль',()=>quiz(current),'',root,!A.eligible(db,current))
 tile(set[5],stack())
 html('<p class="meta">Усі формули вигадані для гри. Перший набір для кожного рецепта, рідкісні складники та тренування оплачує академія. '+(link?'Зілля за залікові спроби потрапляють у сумку героїні.':'Автономне тренування має окреме збереження.')+'</p>')
}
function library(){page(link?.recipeBook?'Книга рецептів':'Бібліотека',link?.recipeBook?null:home);html('<h1>Записки Елари Вейл</h1>');for(const [i,title] of levels.entries()){html('<h3>'+title+'</h3>');const grid=stack();recipes.filter(r=>r.level===i+1&&!r.exam).forEach(r=>tile(r,grid))}}
function registry(){
 page('Довідник');html('<h1>Компоненти · 43</h1>')
 for(const a of Object.values(ingredients)){html('<details><summary>'+a.name+' · '+a.category+'</summary><p>'+a.property+'. '+a.source+' · '+a.price+' аур. '+(a.sold?'':'(оцінка)')+'</p>'+a.methods.map(m=>tools[m]||'Цілий компонент').join(' · ')+'<p>'+a.uses.map(id=>recipe(id).name).join(', ')+'</p></details>')
 const img=specimen({...a,methods:['whole']});img.style.cssText+=';width:48px;height:44px;object-fit:contain;vertical-align:middle';root.lastElementChild.querySelector('summary').prepend(img)}
}
function journal(){
 page('Журнал');html('<h1>Залікова книжка</h1>')
 for(const [l,c] of Object.entries(db.certificates))html('<div class="paper"><small style="color:#77522a">СЕРТИФІКАТ · '+l+'</small><h2>'+c.title+'</h2>'+new Date(c.date).toLocaleDateString('uk-UA')+' · '+c.score+'%</div>')
 html('<h2>Усього розлито на заняттях</h2>')
 for(const [k,n] of Object.entries(db.bag)){const [id,q]=k.split('@');html('<div class="row">'+icon(recipe(id))+recipe(id).name+' · '+q+'% × '+n+'</div>')}
 html('<h2>Спроби</h2>'+(!db.history.length?'Тут з’являться результати занять.':''))
 for(const item of db.history)html('<p>'+item.name+' · '+item.score+'% · '+(item.passed?'Зараховано':'Повторити')+'</p>')
}
function guide(r,s){
 const n=s.target
 if(s.op==='heat'&&s.exact){
   const target=s.range[0]+' °C'
   if(!s.delta)return 'Вари при '+target+(s.duration?' ще '+s.duration+' с':'')+'.'
   return (s.delta>0?'Підвищ':'Знизь')+' температуру до '+target+(s.duration?' і підтримуй її '+s.duration+' с':'')+'.'
 }
 if(s.op==='add'&&s.count>1)return 'Додай «'+r.parts[s.j].name+'» · '+s.count+' '+(s.unit==='кр.'?(s.count===5?'крапель':'краплі'):s.unit)+'.'
 
 return {weigh:'Перенеси гирі ліворуч. Додай праворуч '+n+' г.',cut:'Проведи пальцем униз по дошці. Кількість зрізів — '+n+'.',grind:'Розітри круговими рухами або натискай. Ціль — '+n+' об.',measure:'Відміряй '+n+' мл.',drop:'Торкнися флакона, потім піпетки. Додай '+n+' кр.',press:'Проведи пальцем униз '+n+' разів.',sift:'Веди сито з боку в бік. Усього '+n+' рухів.',filter:'Пропускай рідину через фільтр '+n+' с.',distil:'Збирай конденсат '+n+' с.',add:'Додай компонент у казан.',heat:s.range?.join('–')+' °C'+(s.duration?' · утримуй '+s.duration+' с':''),stir:(s.dir===1?'↻ ':'↺ ')+s.turns+' об. '+A.direction(s)+(s.speed?' · '+s.speed.join('–')+' об/с':''),pour:'Флакон «'+r.flask+'» · 50 мл, потім корок і етикетка.'}[s.op]
}
function detail(r){
 current=r.level;page(r.exam?'Практичний іспит':'Урок '+(recipes.indexOf(r)-current+2),link?.recipeBook?library:home)
 html('<div class="row">'+icon(r)+'<h2>'+r.name+'</h2></div><div class="paper">'+A.lesson(r).map(x=>'<p>'+x+'</p>').join('')+'<hr>'+'<h3>'+(r.steps[0].op==='add'?'Приготування':'Підготовка компонентів')+'</h3><ol>'+r.steps.map((s,i)=>(i>0&&s===r.steps.find(a=>a.op==='add')?'</ol><h3>Приготування</h3><ol start="'+(i+1)+'">':'')+'<li style="margin-bottom:8px">'+(s.op==='add'?'Додай «'+r.parts[s.j].name+'» · '+A.measure(r.parts[s.j]).split(' · ').at(-1):(s.j!=null?r.parts[s.j].name+' · ':'')+guide(r,s))+'</li>').join('')+'</ol>'+'</div><p>'+r.rarity+' · '+r.texture+' · '+r.color+' · прозорість '+Math.round(100-r.opacity*100)+'%</p><p class="meta">Оцінка набору · '+r.cost+' аур. Перше складання · '+r.xp+' XP, '+r.coins+' аур., '+r.points+' б. Прохідний бал · '+(r.exam?70+r.level:60)+'%.</p>')
 html('<p class="meta">Три серйозні помилки або тривалий перегрів зіпсують зілля. Якщо з’явиться попередження, одразу зменш нагрівання.</p>')
 if(r.id==='magic_energy_potion')html('<p>У практикумі діє спрощена вправа. Оригінальні три етапи доступні в основному казані.</p>')
 if(db.run?.id===r.id){btn('Продовжити заняття',station,'primary');return}
 if(db.paused?.[r.id]){btn('Продовжити заняття',()=>activate(db.paused[r.id]),'primary');return}
 if(db.run)html('<p class="meta">«'+recipe(db.run.id).name+'» можна буде продовжити пізніше.</p>')
 if(A.open(db,r))btn(r.exam?'Скласти іспит':'Почати заняття',()=>begin(r,false),'primary')
 btn('Тренування без нагород',()=>begin(r,true))
}
function activate(next){
 if(db.run&&db.run.id!==next.id){
   db.paused??={}
   db.paused[db.run.id]=db.run
 }
 if(db.paused)delete db.paused[next.id]
 db.run=next
 current=recipe(next.id).level
 save();station()
}
function begin(r,practice){
 const run=A.start(r,practice)
 if(!practice&&link?.stock){
   db.issued??={}
   run.supplies={}
   for(const p of r.parts)if(!db.issued[r.id]||!materials.get(p.id).sold)run.supplies[p.id]=true
   db.issued[r.id]=true
 }
 activate(run)
}
function station(){
 const run=db.run,base=recipe(run.id)
 const r=run.sequence===3?base:run.sequence===2?{...base,steps:base.previousSteps}:base.legacy
 const s=r.steps[run.index]
 if(!s)return result(r,run)
 if(link?.visit){
   stop();stop=()=>{}
   link.visit(s.op,s.j!=null&&s.op!=='add'?r.parts[s.j].name:'',()=>showStation(r,run,s))
 }else showStation(r,run,s)
}
function showStation(r,run,s){
 if(brewingOps.includes(s.op)){
   stop();window.scrollTo(0,0)
   stop=hearth(r,run,s,()=>{run.index++;save();station()},reason=>{
     run.index=r.steps.length;for(const k in run.loss)run.loss[k]=1
     if(reason)run.spoiled=reason
     else run.mistakes.push('Час вичерпано')
     result(r,run)
   },save,guide,home,()=>{db.run=null;save();home()})
   return
 }
 page(run.practice?'Тренування':'Крок '+(run.index+1)+' / '+r.steps.length,home)
 html('<progress max="'+r.steps.length+'" value="'+run.index+'"></progress><h2>'+tools[s.op]+' · '+(s.j!=null&&s.op!=='add'?r.parts[s.j].name:r.name)+'</h2><div class="bench"><canvas id="surface"></canvas><div><div id="readout"></div><div id="instructions"></div><div id="controls"></div><div id="note"></div></div></div>')
 const info=document.getElementById('instructions')
 const show=()=>{info.textContent=guide(r,s)+(s.op==='add'&&!(s.count>1)&&(!r.exam||run.practice||r.level<=2)?' '+r.parts[s.j].name:'')}
 if(r.exam&&!run.practice&&r.level>=5&&['add','stir','heat','pour'].includes(s.op))info.textContent='Дій за рецептом іспиту.'
 else show()
 html('<p class="meta">Додано · '+(run.spent.map(id=>r.parts.find(p=>p.id===id).name).join(' → ')||'—')+'</p>')
 const extra=document.createElement('details')
 extra.innerHTML='<summary>Меню спроби</summary>';root.append(extra)
 btn('Відмовитися від суміші',()=>{if(confirm('Завершити цю спробу?')){db.run=null;save();home()}},'',extra)
 stop=workshop(r,s,run,()=>{delete run.portions;delete run.dosing;delete run.volume;run.index++;save();station()},()=>{run.index=r.steps.length;for(const k in run.loss)run.loss[k]=1;run.mistakes.push('Час вичерпано');result(r,run)},save)
}
function result(r,run){
 const {first,passed,score,rows}=A.complete(db,r,run);save();page('Підсумок')
 if(run.spoiled){
   html('<h1>Зілля зіпсовано</h1><div class="paper"><h2>'+r.name+'</h2><p></p><p>Флакон не отримано. Попередні результати збережено.</p></div>')
   root.querySelector('.paper p').textContent=run.spoiled
   btn('Спробувати ще раз',()=>detail(recipe(r.id)),'primary')
   btn('До практикуму',home)
   return
 }
 html('<div style="text-align:center">'+icon({...r,flask:run.bottle?.flask||r.flask})+'</div><h1>'+r.name+' · '+score+'%</h1><div class="paper">'+rows.map(x=>'<p>'+x.name+' · '+x.earned.toFixed(1)+' / '+x.max.toFixed(1)+'</p>').join('')+'<hr>'+(run.mistakes.join('<br>')||'Усі дії точні.')+'</div><p>'+(run.practice?'Вільне тренування':passed?'Зараховано':'Спробуй ще раз')+'</p>')
 if(link&&!run.practice&&run.remaining!==0)html('<p>У сумці · 1 флакон</p>')
 if(first)html('<p>+'+r.xp+' XP · +'+r.coins+' аур. · +'+r.points+' б. факультету</p>')
 if(first&&r.exam){html('<div class="paper"><h2>'+db.certificates[r.level].title+'</h2>' +([5,10].includes(r.level)?'Рада академії вручає почесний сертифікат під дзвін кришталевих дзвонів.':'Сертифікат додано в журнал.')+'</div>');current=Math.min(10,r.level+1)}
 const next=recipes[recipes.indexOf(recipe(r.id))+1]
 if(passed&&next&&A.open(db,next))btn('Наступний урок',()=>detail(next),'primary')
 btn('Повторити рецепт',()=>detail(recipe(r.id)))
 btn('Книга рецептів',library)
 if(link)btn(link.backLabel,()=>link.close())
 btn('До практикуму',home,'primary')
}
function quiz(l){
 const questions=A.quiz(l);let i=0,correct=0,notes=[],remaining=l>=7?90-(l-7)*10:null
 function ask(){
 page('Теорія · '+l)
 if(i===questions.length||remaining===0){
 const score=Math.round(100*correct/questions.length),pass=score>=70
 if(pass&&!db.passed[l]){db.passed[l]=true;db.points+=l;db.xp+=5*l}
 A.record(db,'Теорія · '+l,score,pass);save()
 html('<h1>'+score+'% · '+(pass?'Складено':'Повтори матеріал')+'</h1>'+notes.join(''));btn('До курсу',home);return
 }
 const q=questions[i];html('<p>'+(i+1)+' / '+questions.length+'</p><h2>'+q.q+'</h2>')
 for(const c of q.choices)btn(c,()=>{if(c===q.answer)correct++;else notes.push('<p>'+q.q+' · '+q.note+'</p>');i++;ask()})
 if(remaining!==null){const timer=setInterval(()=>{document.getElementById('clock').textContent=--remaining+' с';if(!remaining)ask()},1000);stop=()=>clearInterval(timer)}
 }
 ask()
}
function studio(){
 const desk=link?.desk
 page(desk?desk.title:'Майстерня',desk?null:home)
 html('<h1>Випробування інструментів</h1><p>Кожна вправа триває один крок. Результати не потраплять у журнал.</p>')
 const grid=stack();grid.classList.add('instruments')
 for(const [op,title] of Object.entries(tools)){
 if(desk&&!desk.ops.includes(op))continue
 const r=recipes.find(r=>r.legacy.steps.some(s=>s.op===op)).legacy,s=r.steps.find(s=>s.op===op)
 const names={weigh:'pan',cut:'A-06',grind:'mortar',drop:'dropper',measure:'cup',press:'press',sift:'sieve',filter:'filter',distil:'still',add:'leaf',heat:'round',stir:'pieces',pour:'tear'}
 let selected=r.parts[s.j]?.id
 const tryTool=()=>{
 page(title,studio)
 if(brewingOps.includes(op)){
   const run=A.start(r,true);run.index=r.steps.indexOf(s);run.temperature=op==='stir'?65:20
   stop=hearth(r,run,s,()=>{page(title,studio);html('<h2>Вправу виконано</h2>');btn('Повторити',tryTool,'primary');btn('До майстерні',studio)},()=>{},()=>{},guide,studio,null,true)
   return
 }
 html('<h2>'+title+'</h2><div class="bench"><canvas id="surface"></canvas><div><div id="readout"></div>'+guide(r,s)+'<div id="controls"></div><div id="note"></div></div></div>')
 let practiceRecipe=r
 if(['cut','grind','sift'].includes(op)){
   const choices=Object.values(ingredients).filter(p=>p.methods.includes(op))
   const ingredient=choices.find(p=>p.id===selected)
   practiceRecipe={...r,parts:r.parts.map((p,j)=>j===s.j?{...p,id:selected,name:ingredient.name}:p)}
   const picker=document.createElement('select')
   picker.setAttribute('aria-label','Інгредієнт для '+({cut:'нарізання',grind:'розтирання',sift:'просіювання'})[op])
   picker.style.cssText='max-width:100%;margin-bottom:10px;font-size:16px'
   for(const p of choices)picker.add(new Option(p.name,p.id,false,p.id===selected))
   picker.onchange=()=>{selected=picker.value;tryTool()}
   root.querySelector('.bench').before(picker)
 }
 const tip={
 weigh:'Торкнися гирі або перетягни її на ліву чашу. Коли додаси компонент, дай терезам зупинитися.',
 cut:'Починай рух над інгредієнтом. Шматочки збиратимуться праворуч. Вибір іншого інгредієнта починає вправу спочатку.',
 grind:'Веди пальцем навколо середини ступки. З кожним обертом інгредієнт перетворюється на порошок.',
 drop:'Одного набору вистачає на сім крапель. Дочекайся, поки крапля торкнеться рідини.',
 measure:'Відпусти кнопку трохи раніше й доведи об’єм до позначки кнопками «+1 мл» та «−1 мл».',
 press:'Починай із верхньої частини преса. Після кожного натискання піднімай палець.',
 sift:'Веди сито від одного краю до іншого, не відриваючи пальця.',
 filter:'Затисни кнопку під склянкою. Можна зробити паузу й продовжити з того самого місця.',
 distil:'Поки тримаєш кнопку, конденсат збирається у правій колбі.',
 add:'Перетягни компонент у казан. Для цієї вправи обери кришталеву росу.',
 heat:'Пересунь повзунок до середини потрібного діапазону. Рідина нагрівається поступово.',
 stir:'Почни біля краю рідини й веди пальцем по колу. Напрямок має значення.',
 pour:'Торкнися колби й утримуй до 50 мл. Перетягни корок та етикетку.'
 }[op]
 html('<aside class="advice"><small class="eyebrow">Порада майстра</small><p>'+tip+'</p></aside>')
 const run=A.start(r,true);delete run.temperature;stop=workshop(practiceRecipe,s,run,()=>{page(title,studio);html('<h2>Вправу виконано</h2><p>'+(run.mistakes.join(', ')||'Точно за завданням.')+'</p>');btn('Повторити',tryTool,'primary');btn(desk?'До столу':'До майстерні',studio)},()=>{})
 }
 btn('<img alt="" width="52" height="58" style="object-fit:contain" src="'+art(names[op]).src+'">'+title,tryTool,'tile',grid)
 }
}
function pourOnly(id){
 const r=recipe(id),run=A.start(r,true),step=r.steps.at(-1)
 page('Розлив',null)
 html('<h2>'+r.name+'</h2><div class="bench"><canvas id="surface"></canvas><div><div id="readout"></div>'+guide(r,step)+'<div id="controls"></div><div id="note"></div></div></div>')
 stop=workshop(r,step,run,()=>link.close({loss:run.loss.pour}),()=>{})
}
if(link?.pourId)pourOnly(link.pourId)
else if(link?.desk)studio()
else if(link?.recipeBook)library()
else home()
})()
