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
const html=s=>{root.insertAdjacentHTML('beforeend',s);if(s.includes('data-recipe='))fillPortraits(root)}
const btn=(label,fn,cls='',parent=root,disabled=false)=>{
 const b=document.createElement('button');b.innerHTML=label;fillPortraits(b);b.className=cls;b.disabled=disabled;b.onclick=fn;parent.append(b);return b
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
function icon(r){return '<span class="elixir" data-recipe="'+r.id+'" data-form="'+r.flask+'"></span>'}
function fillPortraits(node){
 for(const slot of node.querySelectorAll('.elixir:empty')){
   const r=recipe(slot.dataset.recipe)
   slot.append(potionPortrait({...r,flask:slot.dataset.form}))
 }
}
function tile(r,grid){btn(icon(r)+'<span>'+r.name+'<small>'+(r.exam?'Практичний іспит':r.effect)+(db.best[r.id]?' · '+db.best[r.id]+'%':'')+'</small></span>',()=>detail(r),'tile',grid)}
function wallet(){if(link)return link.balance();try{if(parent!==window&&parent.unlimitedAurins?.())return '∞'}catch{}return db.coins}
function home(){
 page('Практикум',null)
 html('<h1>'+(link?.allowFreeBrew?'Обери урок':'Зіллєваріння')+'</h1><div class="meta">Курс алхімії · 10 рівнів<br>'+db.xp+' XP　'+wallet()+' аурінів　'+db.points+' балів факультету</div><nav></nav>')
 const nav=root.lastElementChild
 btn('Зошит',()=>Masterclass.notebook(db,guide),'',nav)
 if(db.verenPage&&recipe(db.verenPage.id))btn('Продовжити показ',()=>seminar(recipe(db.verenPage.id),false,true),'',nav)
 else btn('Урок з Альдаром',()=>professorDesk('next'),'primary',nav)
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
 btn(db.theory?.[current]?'Продовжити теорію · '+db.theory[current].answers.length+' / '+db.theory[current].questions.length:db.passed[current]?'Теорія · складено ✓':A.eligible(db,current)?'Скласти теорію':'Теорія · після п’яти зіль',()=>quiz(current),'',root,!A.eligible(db,current))
 tile(set[5],stack())
 html('<p class="meta">Усі формули вигадані для гри. Перший набір для кожного рецепта, рідкісні складники та тренування оплачує академія. '+(link?'Зілля за залікові спроби потрапляють у сумку героїні.':'Автономне тренування має окреме збереження.')+'</p>')
}
const ownCrops=new Set()
function library(startId){
 page('Книга рецептів',link?.recipeBook?null:home)
 root.classList.add('reading')
 // iOS may expose zero safe-area insets inside a fullscreen iframe.
 const frame=window.frameElement
 const padding=frame?.style.padding
 if(frame)frame.style.padding='env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)'
 const exit=root.querySelector('header button')
 exit.textContent='✕ Закрити книгу'
 const closeBook=()=>exit.click()
 const escape=e=>{if(e.key==='Escape'){e.preventDefault();closeBook()}}
 document.addEventListener('keydown',escape)
 stop=()=>{
   document.removeEventListener('keydown',escape)
   if(frame)frame.style.padding=padding
   root.classList.remove('reading')
 }
 const mount=document.createElement('section')
 root.append(mount)
 btn('Закрити книгу',closeBook,'book-exit')
 let level=current,selected=null
 function jump(id){
   const r=recipe(id)
   if(r){selected=r;level=r.level;render('recipe')}
 }
 const chapter=()=>recipes.filter(r=>r.level===level)
 const mini=(i,atlas=false)=>'<i aria-hidden="true" class="'+(atlas?'herb':'mini')+'" style="background-position:'+((i%(atlas?5:3))*(atlas?25:50))+'% '+(Math.floor(i/(atlas?5:3))*(atlas?25:100))+'%"></i>'
 function render(mode,dir=1){
   mount.innerHTML='<nav></nav><article class="spread"><section></section><section></section></article>'
   const [bar,book]=mount.children,[left,right]=book.children
   const go=(label,fn)=>btn(label,fn,'',bar)
   const head=(side,title)=>side.innerHTML='<h2>'+title+'</h2>'
   let prev,next
   if(mode==='index'){
     go('Обкладинка',cover)
     go('Мій розділ ›',()=>{level=current;render('chapter')})
     head(left,'Зміст');head(right,'Вища майстерність')
     levels.forEach((name,i)=>{
       const n=i+1,done=recipes.filter(r=>r.level===n&&!r.exam&&db.best[r.id]).length
       btn(mini([3,5,0,1,7,9,13,16,19,23][i],true)+'<span>'+n+'. '+name+'</span><em>'+(db.certificates[n]?'✓':done+'/5')+'</em>',()=>{level=n;render('chapter')},'entry',i<5?left:right)
     })
     prev=cover;next=()=>{level=1;render('chapter')}
   }else if(mode==='chapter'){
     go('Зміст',()=>render('index',-1))
     const shift=d=>()=>{level+=d;render('chapter',d)}
     if(level>1)prev=shift(-1)
     if(level<levels.length)next=shift(1)
     head(left,level+'. '+levels[level-1]);head(right,'Записки Елари Вейл')
     chapter().forEach((r,i)=>{
       const status=db.best[r.id]?' · '+db.best[r.id]+'%':A.open(db,r)?'':' · тренування'
       btn(mini(i)+'<span>'+r.name+'<small>'+(r.exam?'Іспит':'Урок '+(recipes.indexOf(r)-level+2))+status+'</small></span>',()=>{selected=r;render('recipe')},'entry formula',i<3?left:right)
     })
   }else{
     const r=selected,i=recipes.indexOf(r)
     go('Зміст',()=>render('index',-1))
     go('Розділ '+level,()=>render('chapter',-1))
     const turn=d=>()=>{selected=recipes[i+d];level=selected.level;render('recipe',d)}
     if(i)prev=turn(-1)
     if(i<recipes.length-1)next=turn(1)
     link?.bookmark?.(r.id)
     if(link?.pinRecipe){
       const mark=go(link.pinRecipe(r.id),()=>{mark.textContent=link.pinRecipe(r.id,true)})
     }
     const zoom=go('Більший текст',()=>{zoom.textContent=book.classList.toggle('enlarged')?'Звичайний текст':'Більший текст'})
     head(left,r.name)
     left.insertAdjacentHTML('beforeend',mini(i%6)+'<p>'+r.effect+'</p>')
     for(const p of r.parts){
       const row=document.createElement(link?.inspect?'button':'div')
       row.className='dose';row.textContent=A.measure(p)
       if(link?.inspect){
         row.textContent+='  ›'
         row.onclick=()=>link.inspect(p.id,jump)
       }
       const pic=specimen({...p,methods:['whole']});pic.alt='';pic.onerror=()=>pic.remove();row.prepend(pic);left.append(row)
     }
     const unlocked=A.open(db,r)
     if(!unlocked)left.insertAdjacentHTML('beforeend','<p>Для заліку '+(r.exam&&!db.passed[level]?'склади теорію цього рівня':'отримай попередній сертифікат')+'.</p>')
     const active=db.run?.id===r.id||db.paused?.[r.id]
     if(!active&&unlocked&&!db.issued?.[r.id])for(const p of r.parts){
       if(!materials.get(p.id).sold||!link?.harvested?.(p.id)||!link.stock(p.id))continue
       const key=r.id+'/'+p.id,label=document.createElement('label'),check=document.createElement('input')
       check.type='checkbox';check.checked=ownCrops.has(key)
       check.onchange=()=>check.checked?ownCrops.add(key):ownCrops.delete(key)
       label.append(check,' Зі свого врожаю · '+p.name+' (−1 при додаванні)')
       left.append(label)
     }
     btn(active?'Продовжити':unlocked?(r.exam?'Скласти іспит':'Почати заняття'):'Тренування без нагород',()=>{
       current=r.level
       if(db.run?.id===r.id)station()
       else if(db.paused?.[r.id])activate(db.paused[r.id])
       else begin(r,!unlocked)
     },'brewNow',left)
     head(right,'Спосіб приготування')
     const list=document.createElement('ol');right.append(list)
     for(const s of r.steps){
       const li=document.createElement('li')
       li.textContent=s.op==='add'?'Додай «'+r.parts[s.j].name+'» · '+A.measure(r.parts[s.j]).split(' · ').at(-1):(s.j!=null?r.parts[s.j].name+' · ':'')+guide(r,s)
       list.append(li)
     }
   }
   if(prev)go('‹',prev).ariaLabel='Попередня сторінка'
   if(next)go('›',next).ariaLabel='Наступна сторінка'
   let start
   book.ontouchstart=e=>{start=e.touches.length===1?e.touches[0]:null}
   book.ontouchend=e=>{
     if(!start||e.touches.length)return
     const t=e.changedTouches[0],x=t.clientX-start.clientX,y=t.clientY-start.clientY
     if(Math.abs(x)>Math.max(58,2*Math.abs(y)))(x<0?next:prev)?.()
   }
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
     const leaf=dir>0?right:left
     leaf.animate([{transform:'perspective(900px) rotateY('+(-dir*75)+'deg)',opacity:.25},{transform:'none',opacity:1}],{duration:320,easing:'ease-out'})
   }
   window.scrollTo(0,0)
 }
 function cover(){
   mount.innerHTML=''
   const last=recipe(link?.bookHistory?.())
   if(last)btn('Продовжити · '+last.name,()=>jump(last.id),'resume-book',mount)
   btn('<small>Академія Ігнаріон</small>'+mini(4)+'<strong>Книга рецептів</strong><em>Записки Елари Вейл</em><span>Відкрити книгу ›</span>',()=>render('index'),'binding',mount)
 }
 if(typeof startId==='string'&&recipe(startId))jump(startId)
 else if(link?.bookPage==='notes'){cover();Masterclass.notebook(db,guide,null,()=>link.close())}
 else if(recipe(link?.bookPage))jump(link.bookPage)
 else cover()
}
function registry(){
 page('Довідник');html('<h1>Компоненти · 43</h1>')
 const search=document.createElement('input')
 search.type='search';search.placeholder='Назва або категорія';search.className='findMaterial'
 root.append(search)
 const empty=document.createElement('p');empty.hidden=true;empty.textContent='Нічого не знайдено';root.append(empty)
 search.oninput=()=>{
   let found=0
   for(const d of root.querySelectorAll('details')){
     d.hidden=!(d.querySelector('summary').textContent+(d.dataset.alias||'')).toLowerCase().includes(search.value.trim().toLowerCase())
     if(!d.hidden)found++
   }
   empty.hidden=!!found
 }
 for(const a of Object.values(ingredients)){html('<details><summary>'+a.name+' · '+a.category+'</summary><p>'+a.property+'. '+a.source+' · '+a.price+' аур. '+(a.sold?'':'(оцінка)')+'</p>'+a.methods.map(m=>tools[m]||'Цілий компонент').join(' · ')+'<p>'+a.uses.map(id=>recipe(id).name).join(', ')+'</p></details>')
 const img=specimen({...a,methods:['whole']});img.style.cssText+=';width:48px;height:44px;object-fit:contain;vertical-align:middle';const d=root.lastElementChild;d.querySelector('summary').prepend(img);if(a.id==='alchemy_010')d.dataset.alias=' лаванда'
 const stages=document.createElement('div');stages.className='samples'
 for(const [method,title] of Object.entries({cut:'Шматочки',grind:'Порошок',sift:'Просіяно',press:'Сік',filter:'Фільтрат',distil:'Дистилят'})){
   if(!a.methods.includes(method))continue
   const el=document.createElement('span');el.append(specimen({...a,methods:[method]}),title);stages.append(el)
 }
 if(stages.childElementCount)d.querySelector('summary').after(stages)
 if(link?.inspect)btn('Енциклопедія та рецепти',()=>link.inspect(a.id,id=>library(id),true),'',d)
 }
}
function journal(){
 page('Журнал');html('<h1>Залікова книжка</h1>')
 const completed=recipes.filter(r=>!r.exam&&db.best[r.id]>=60).length
 html('<p>Практичні заняття · '+completed+' / 50<br>Теорія · '+Object.values(db.passed).filter(Boolean).length+' / 10<br>Сертифікати · '+Object.keys(db.certificates).length+' / 10</p>')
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
function seminar(r,practice=false,resume=false,brief=false){
 if(resume&&db.verenPage?.id===r.id)practice=!!db.verenPage.practice
 current=r.level
 page(r.exam?'Перед іспитом':'Показ професора',()=>detail(r))
 const seen=!!db.demonstrated?.[r.id]
 function learned(){
   if(db.demonstrated?.[r.id]&&db.lastDemonstration===r.id)return
   db.demonstrated??={};db.demonstrated[r.id]=true;db.lastDemonstration=r.id;save()
 }
 function work(forcePractice){
   if(db.run?.id===r.id)return station()
   if(db.paused?.[r.id])return activate(db.paused[r.id])
   begin(r,forcePractice||!A.open(db,r),true)
 }
 if(!brief){
   stop=Masterclass.show({r,root,db,btn,guide,save,link,learned,resume,practice,work:mode=>work(practice||mode),short:()=>seminar(r,practice,false,true)})
   return
 }
 VerenClass.teach({r,root,btn,guide,back:()=>detail(r),start:()=>work(practice),practice:practice||!A.open(db,r)||db.run?.id===r.id||db.paused?.[r.id]?null:()=>work(true),seen,learned,artPack:link?.instructor})
}
function professorDesk(action){
 const level=Math.min(10,Object.keys(db.certificates).length+1)
 const set=recipes.filter(r=>r.level===level),next=set.find(r=>!r.exam&&!db.best[r.id])||set[0]
 if(action==='resume'){
   if(db.verenPage&&recipe(db.verenPage.id))return seminar(recipe(db.verenPage.id),false,true)
   if(db.run)return station()
   const pending=Object.keys(db.theory||{}).map(Number).find(l=>A.eligible(db,l))
   if(pending){current=pending;return quiz(pending)}
   const parked=Object.values(db.paused||{})[0]
   if(parked)return activate(parked)
   home();html('<p>Немає перерваного заняття. Обери нове зілля.</p>');return
 }
 if(action==='next'){
   if(!A.eligible(db,level))return seminar(next)
   if(!db.passed[level])return quiz(level)
   if(!db.certificates[level])return detail(set[5])
   return journal()
 }
 if(action==='repeat')return seminar(recipe(db.lastDemonstration)||recipe(db.run?.id)||next)
 if(action==='practice')return seminar(next,true)
 if(action==='review'){
   page('Розбір з професором',link?null:home)
   const prev=db.lastFeedback,r=recipe(prev?.id)
   if(!r){
     html('<p>Після наступної практичної роботи ми разом розберемо твої дії. У журналі можна перевірити попередні оцінки.</p>')
     btn('Журнал',journal);return
   }
   html('<h2>'+r.name+' · '+prev.score+'%</h2><div class="paper"></div>')
   VerenClass.feedback(root.lastElementChild,prev)
   btn('Повторити показ',()=>seminar(r));btn('До уроків',home);return
 }
 if(action==='exam'){
   if(!A.eligible(db,level)){
     page('Підготовка до іспиту',link?null:home)
     html('<h2>'+levels[level-1]+'</h2><p>Для допуску потрібні п’ять робіт від 60%. Залишилося скласти</p>')
     const grid=stack()
     set.filter(r=>!r.exam&&!(db.best[r.id]>=60)).forEach(r=>tile(r,grid))
     btn('До уроків',home);return
   }
   return db.passed[level]?detail(set[5]):quiz(level)
 }
 home()
}
function detail(r){
 current=r.level;page(r.exam?'Практичний іспит':'Урок '+(recipes.indexOf(r)-current+2),link?.recipeBook?library:home)
 if(r.exam&&A.start(r).brewLimit)html('<p>На іспиті матимеш '+A.start(r).brewLimit+' с від першої прийнятої дози. Підготовка й тренування без обмеження часу.</p>')
 btn('Показ професора',()=>seminar(r))
 html('<div class="row">'+icon(r)+'<h2>'+r.name+'</h2></div><div class="paper">'+A.lesson(r).map(x=>x.replace('Професорка Елара Вейл','З книги Елари Вейл')).map(x=>'<p>'+x+'</p>').join('')+'<hr>'+'<h3>'+(r.steps[0].op==='add'?'Приготування':'Підготовка компонентів')+'</h3><ol>'+r.steps.map((s,i)=>(i>0&&s===r.steps.find(a=>a.op==='add')?'</ol><h3>Приготування</h3><ol start="'+(i+1)+'">':'')+'<li style="margin-bottom:8px">'+(s.op==='add'?'Додай «'+r.parts[s.j].name+'» · '+A.measure(r.parts[s.j]).split(' · ').at(-1):(s.j!=null?r.parts[s.j].name+' · ':'')+guide(r,s))+'</li>').join('')+'</ol>'+'</div><p>'+r.rarity+' · '+r.texture+' · '+r.color+' · прозорість '+Math.round(100-r.opacity*100)+'%</p><p class="meta">Оцінка набору · '+r.cost+' аур. Перше складання · '+r.xp+' XP, '+r.coins+' аур., '+r.points+' б. Прохідний бал · '+(r.exam?70+r.level:60)+'%.</p>')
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
function begin(r,practice,skip=false){
 if(!skip&&!db.demonstrated?.[r.id]&&!db.best[r.id])return seminar(r,practice)
 const run=A.start(r,practice)
 run.independent=!practice&&!A.guided(r)
 if(db.verenPage?.id===r.id)delete db.verenPage
 if(!practice&&link?.stock){
   db.issued??={}
   run.supplies={}
   for(const p of r.parts){
     const key=r.id+'/'+p.id,own=ownCrops.delete(key)&&link.stock(p.id)>0
     if((!db.issued[r.id]&&!own)||!materials.get(p.id).sold)run.supplies[p.id]=true
   }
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
 if(run.independent&&!A.guided(r))info.textContent='Самостійна робота · '+tools[s.op]
 else if(r.exam&&!run.practice&&r.level>=5&&['add','stir','heat','pour'].includes(s.op))info.textContent='Дій за рецептом іспиту.'
 else show()
 html('<p class="meta">Додано · '+(run.spent.map(id=>r.parts.find(p=>p.id===id).name).join(' → ')||'—')+'</p>')
 const extra=document.createElement('details')
 extra.innerHTML='<summary>Меню спроби</summary>';root.append(extra)
 if(!r.exam||run.practice){
   const hint=Masterclass.coach(run,s,r,guide)
   btn('Порада Альдара',()=>{info.textContent=hint()},'',extra)
 }
 btn('Відмовитися від суміші',()=>{if(confirm('Завершити цю спробу?')){db.run=null;save();home()}},'',extra)
 stop=workshop(r,s,run,()=>{delete run.portions;delete run.dosing;delete run.volume;run.index++;save();station()},()=>{run.index=r.steps.length;for(const k in run.loss)run.loss[k]=1;run.mistakes.push('Час вичерпано');result(r,run)},save)
}
function result(r,run){
 if(db.run!==run)return
 const report=VerenClass.report(r,run)
 const {first,passed,score,rows}=A.complete(db,r,run)
 db.verenNotes??={}
 db.verenNotes[r.id]={...db.verenNotes[r.id],review:report.summary,mark:score}
 db.lastFeedback={...report,score,passed,spoiled:!!run.spoiled}
 save();page('Підсумок')
 html('<h3>Альдар Верен</h3><div class="paper"></div>')
 VerenClass.feedback(root.lastElementChild,report)
 Masterclass.face(root.lastElementChild,passed?'happy':'thought')
 const oral=document.createElement('details')
 oral.innerHTML='<summary>Усна перевірка · '+r.name+'</summary>'
 root.append(oral)
 const topic=recipe(r.id),probe=VerenClass.plan(topic)
 const question=document.createElement('p');question.textContent=probe.q;oral.append(question)
 for(const option of probe.choices)btn(option,()=>{
   if(option!==probe.ans){question.textContent=probe.retry+' '+probe.q;return}
   db.verenNotes[r.id].answer=probe.q+' — '+probe.ans;save()
   question.textContent='Так, '+probe.ans+'. '+topic.effect+'.'
   oral.querySelectorAll('button').forEach(button=>button.disabled=true)
 },'',oral)
 btn('Відкрити зошит',()=>Masterclass.notebook(db,guide,r.id))
 if(run.practice&&A.open(db,recipe(r.id)))btn('Самостійна робота',()=>begin(recipe(r.id),false,true),'primary')
 if(!passed)btn('Відпрацювати помилки',()=>begin(recipe(r.id),true,true))
 else if(score>=90)btn('Виклик Альдара',()=>{
   const title=document.createElement('p')
   title.textContent='Закрий рецепт. Відтвори порядок складників з пам’яті.'
   const order=topic.steps.filter(s=>s.op==='add').map(s=>topic.parts[s.j].name)
   const answers=document.createElement('div')
   let pos=0
   for(const name of order.slice().reverse()) {
     const choice=btn(name,()=>{
       if(name!==order[pos]){title.textContent='Ще рано. Який складник іде під номером '+(pos+1)+'?';return}
       choice.disabled=true;pos++
       title.textContent=pos===order.length?'Бездоганно. '+order.join(' → '):order.slice(0,pos).join(' → ')+' → …'
     },'',answers)
   }
   oral.replaceChildren(title,answers);oral.open=true;oral.scrollIntoView({block:'center'})
 })
 if(link&&!link.pourId)try{parent.dispatchEvent(new parent.CustomEvent('ignarion-potion-result',{detail:{...db.lastFeedback,mistakes:(run.mistakes||[]).slice(0,2)}}))}catch{}
 if(run.spoiled||run.remaining===0){
   html('<h1>'+(run.spoiled?'Зілля зіпсовано':'Час вичерпано')+'</h1><div class="paper"><h2>'+r.name+'</h2><p></p><p>Флакон не отримано. Попередні результати збережено.</p></div>')
   root.lastElementChild.querySelector('p').textContent=run.spoiled||'Не вдалося завершити розлив до кінця іспиту.'
   btn('Спробувати ще раз',()=>detail(recipe(r.id)),'primary')
   btn('До практикуму',home)
   return
 }
 html('<div style="text-align:center">'+icon({...r,flask:run.bottle?.flask||r.flask})+'</div><h1>'+r.name+' · '+score+'%</h1><div class="paper">'+rows.map(x=>'<p>'+x.name+' · '+x.earned.toFixed(1)+' / '+x.max.toFixed(1)+'</p>').join('')+'<hr>'+(run.mistakes.join('<br>')||'Усі дії точні.')+'</div><p>'+(run.practice?'Вільне тренування':passed?'Зараховано':'Спробуй ще раз')+'</p>')
 if(link&&!run.practice&&run.remaining!==0)html('<p>У сумці · 1 флакон</p>')
 if(first)html('<p>+'+r.xp+' XP · +'+r.coins+' аур. · +'+r.points+' б. факультету</p>')
 if(first&&r.exam){html('<div class="paper"><h2>'+db.certificates[r.level].title+'</h2>' +([5,10].includes(r.level)?'Рада академії вручає почесний сертифікат під дзвін кришталевих дзвонів.':'Сертифікат додано в журнал.')+'</div>');current=Math.min(10,r.level+1)}
 const next=recipes[recipes.indexOf(recipe(r.id))+1]
 if(passed&&!run.practice&&A.eligible(db,r.level)&&!db.passed[r.level])btn('Скласти теорію',()=>quiz(r.level),'primary')
 if(passed&&next&&A.open(db,next))btn('Наступний урок',()=>detail(next),'primary')
 btn('Повторити рецепт',()=>detail(recipe(r.id)))
 btn('Книга рецептів',library)
 if(link)btn(link.backLabel,()=>link.close())
 btn('До практикуму',home,'primary')
}
function quiz(l){
 const test=A.theory(db,l),questions=test.questions
 let last=performance.now(),saved=last
 function ask(){
   page('Теорія · '+l)
   if(test.answers.length===questions.length||test.remaining===0){
     const {score,pass,first,missed}=A.assess(db,l,test)
     save()
     html('<h1>'+score+'% · '+(pass?'Складено':'Повтори матеріал')+'</h1>')
     if(test.remaining===0)html('<p>Час вичерпано. Пропущено запитань · '+(questions.length-test.answers.length)+'</p>')
     if(first)html('<p>+'+(5*l)+' XP · +'+l+' б. факультету</p>')
     html('<p>Альдар Верен · '+(pass?'Теорію зараховано. Перенеси знання до казана.':'Звір записи нижче з книгою, потім спробуй іще раз.')+'</p>')
     for(const q of missed)root.append(Object.assign(document.createElement('p'),{textContent:q.q+' · '+q.note}))
     if(pass)btn('До практичного іспиту',()=>detail(recipes.find(r=>r.level===l&&r.exam)),'primary')
     btn('До курсу',home);return
   }
   const i=test.answers.length,q=questions[i]
   html('<p>'+(i+1)+' / '+questions.length+' · прохідний бал 70%</p><h2></h2>')
   root.lastElementChild.textContent=q.q
   last=performance.now()
   let active=true,timer
   function tick(){
     if(!active||test.remaining==null)return
     const now=performance.now()
     test.remaining=Math.max(0,test.remaining-(now-last));last=now
     document.getElementById('clock').textContent=Math.ceil(test.remaining/1000)+' с'
   }
   function pause(){tick();clearInterval(timer);timer=null;save()}
   function resume(){
     if(!active||timer||document.hidden||test.remaining==null)return
     last=performance.now();tick()
     timer=setInterval(()=>{
       tick()
       if(!test.remaining)return ask()
       if(last-saved>=1000){saved=last;save()}
     },150)
   }
   const visibility=()=>document.hidden?pause():resume()
   for(const c of q.choices)btn('',()=>{
     if(!active||document.hidden)return
     tick()
     if(test.remaining!==0)test.answers.push(c)
     ask()
   }).textContent=c
   stop=()=>{
     if(timer)tick()
     active=false;clearInterval(timer)
     document.removeEventListener('visibilitychange',visibility)
     window.removeEventListener('pagehide',pause);window.removeEventListener('pageshow',resume)
     save()
   }
   document.addEventListener('visibilitychange',visibility)
   window.addEventListener('pagehide',pause);window.addEventListener('pageshow',resume)
   save();resume()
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
else if(link?.professorAction)professorDesk(link.professorAction)
else if(!link&&location.hash==='#veren'&&db.run&&!db.verenPage)station()
else if(!link&&location.hash==='#veren')seminar(recipe(db.verenPage?.id)||recipes[0],false,true)
else home()
})()
