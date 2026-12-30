// The glasshouse school shares the atomic garden save with the original stations.
window.School=(()=>{
const ids=['alchemy_009','training_flower','alchemy_008','alchemy_010','alchemy_012']
const names=['Лимонна м’ята','Місячна квітка','Медова трава','Лавандова квітка','Срібна меліса']
const courses=['Основи травознавства','Мистецтво догляду','Польові дослідження','Магічне вирощування','Рідкісні сорти']
const desks=['Посів насіння','Ґрунти й пересаджування','Догляд за рослинами','Збирання врожаю','Ботанічна лабораторія','Магічне вирощування','Кафедра професорки']
const routes=['plant','soil','care','harvest','book','grow','order']
const stations=[[1],[2,15],[5,8,7],[3,4,12],[6,11,14],[9,10,13],[]]
const grades=['Потрібна додаткова практика','Задовільно','Добре','Дуже добре','Відмінно','Бездоганно']
const grade=n=>grades[[40,55,70,85,95].filter(v=>n>=v).length]
const day=()=>Math.floor(player.gameMinutes/1440)
function open(action,closed,pose){
 if(document.getElementById('herb-school'))return
 let base=GardenStore.read()
 let s=base.school??={results:{},scores:{},samples:[],plants:[],sequence:0,tests:{},runs:{},beds:{},observations:[],home:{},course:0,plant:0,level:1}
 const d=document.createElement('dialog');d.id='herb-school';d.setAttribute('aria-label','Школа травознавства')
 document.body.append(d);d.showModal()
 let cleanup,raf,back,tasks=[],paused=false,dead=false,navAfter=null,playing=false
 const $=sel=>d.querySelector(sel)
 const lessons=window.FloraCourse
 function keep(reward){
   if(GardenStore.save(base,reward))return true
   base=GardenStore.read();s=base.school
   alert('Не вдалося записати зміни. Перевір місце на пристрої та закрий інші вкладки гри. Попередні дані збережено.')
   exit();return false
 }
 function dispose(){cancelAnimationFrame(raf);cleanup?.();cleanup=null;playing=false}
 function exit(){if(dead)return;dead=true;dispose();d.close();d.remove();navAfter?navAfter():closed()}
 d.oncancel=e=>{e.preventDefault();back?back():exit()}
 d.onclose=exit
 const button=(label,fn,cls='')=>'<button type="button" class="'+cls+'" data-act="'+(tasks.push(fn)-1)+'">'+label+'</button>'
 d.addEventListener('click',e=>{let b=e.target.closest('[data-act]');if(b&&d.contains(b)&&!paused)tasks[b.dataset.act]?.()})
 function book(plant=null,page){
   if(paused)return
   paused=true;cleanup?.pause?.(true)
   const samples=names.map((_,i)=>i).filter(i=>s.samples.includes(i)||base.notes?.[ids[i]])
   Folio.open({plant,page,discovered:[...new Set([...s.plants,...samples])],samples,onClose(){paused=false;cleanup?.pause?.(false)}})
 }
 function view(title,parent,body,cls='',p=null){
   dispose();tasks=[];back=parent
   d.innerHTML='<div class="hs-top">'+button(parent?'‹':'×',parent||exit,'hs-return')+'<strong>'+title+'</strong>'+button('Книга',()=>book(p),'hs-read')+(parent?button('×',exit,'hs-x'):'')+'</div><div class="hs-page '+cls+'">'+body()+'</div>'
   $('.hs-return').ariaLabel=parent?'Назад':'Закрити'
   if($('.hs-x'))$('.hs-x').ariaLabel='Закрити'
   $('.hs-page').scrollTop=0
 }
 const cap=t=>'<small class="hs-cap">'+t+'</small>'
 const title=t=>'<h2>'+t+'</h2>'
 const grid=a=>'<div class="hs-grid">'+a.join('')+'</div>'
 const hero=(n,t,b)=>'<div class="hs-banner"><img alt="" src="./gh2/table'+n+'.webp"><div>'+cap(t)+title(b)+'</div></div>'
 const line=(t,sub,go,k='')=>button('<b>'+t+'</b><span>'+sub+'</span>',go,'hs-row '+k)
 const primary=(t,go)=>button(t,go,'hs-primary')
 const learned=i=>s.results[i]>=40
 function home(){
   view('Оранжерея',null,()=>hero(7,'Академія Ignarion','Травознавство')+
     (s.lesson?primary('Продовжити · '+lessons[s.lesson.i].title,()=>lesson()):primary('До професорки · '+Object.keys(s.results).filter(learned).length+' / 30',curriculum))+
     grid([line('Таємниці чарівної флори','Відкрити підручник',()=>book()),line('Розклад','П’ять курсів',curriculum),line('Практикум','15 мініігор',()=>arcade()),line('Моя оранжерея','П’ять днів росту',garden),line('Журнал','Оцінки й завдання',journal),line('Доручення','Від рослини до зілля',quest)])+
     cap('Робочі місця')+grid(desks.map((v,i)=>line(v,'Стіл '+(i+1),()=>desk(i))))+options())
 }
 function options(){return button((s.easy?'✓ ':'')+'Режим доступності',()=>{s.easy=!s.easy;if(keep())home()})+
  (s.easy?button('Класичні столи з кнопками',()=>legacy('teacher')):'')+
  (base.plots&&Object.values(base.plots).some(x=>x.stage>0&&x.stage<18)?button('Мої попередні посадки',()=>legacy('seed')):'')}
 function legacy(route){navAfter=()=>openGardenStation(route,closed,pose);exit()}
 const extraNames={0:'Лоток на 20 рослин',1:'Майстерня ґрунтів',5:'Під скляним куполом'}
 function plantsFor(ret){return '<div class="hs-varieties">'+names.map((t,i)=>button(t,()=>{s.plant=i;if(keep())ret()},s.plant===i?'hs-on':'')).join('')+'</div>'}
 function extra(i){
   const p=s.plant,key='work-'+i+'-'+p,mod=({0:Seedbed,1:Soil,5:Climate})[i]
   const ret=()=>desk(i)
   view(extraNames[i],ret,()=>'<div class="hs-work"></div>','hs-play',p)
   playing=true;let done=false
   cleanup=mod.mount($('.hs-work'),{plant:p,save:structuredClone(s.runs[key]||null),easy:!!s.easy,
     onSave:data=>{if(playing&&!done&&!dead){s.runs[key]=structuredClone(data);keep()}},
     onFinish:score=>{
       if(done||dead||!playing)return
       done=true;delete s.runs[key]
       s.scores[key]=Math.max(s.scores[key]||0,score)
       if(!s.plants.includes(p))s.plants.push(p)
       s.observations.unshift('День '+(day()+1)+' · '+names[p]+' · '+extraNames[i]+' · '+score+'/100')
       s.observations.length=Math.min(60,s.observations.length)
       if(keep())result(score,ret,()=>extra(i),'Я записала результат у щоденник спостережень.')
     }})
 }
 function desk(i){
   if(i===6)return home()
   view('Стіл '+(i+1),home,()=>hero(i+1,'Практична робота',desks[i])+plantsFor(()=>desk(i))+
     (extraNames[i]?primary(extraNames[i],()=>extra(i)):'')+button('Моя розсада · '+names[s.plant],()=>grow(s.plant))+difficulty()+
     grid(stations[i].map(g=>mini(g,()=>desk(i))))+
     button('Усі мініігри',()=>arcade())+button('Гербарій',()=>book(null,20))+
     (s.easy?button('Доступний стіл',()=>legacy(routes[i])):''))
 }
 function difficulty(){return '<div class="hs-pick">'+['Навчання','Практика','Майстерність'].map((t,i)=>button(t,()=>{s.level=i+1;if(keep()){$('.hs-pick').querySelectorAll('button').forEach((b,j)=>b.classList.toggle('hs-on',i===j))}},s.level===i+1?'hs-on':'')).join('')+'</div>'}
 function mini(g,ret){return line(Field.title(g),Object.keys(s.runs).some(k=>k.startsWith('free-'+g+'-'))?'Робота триває':s.scores[g]!=null?'Рекорд · '+s.scores[g]+'/100':'Стіл '+(1+stations.findIndex(z=>z.includes(g))),()=>g===9?solar(ret):play(g,ret))}
 function solar(ret){
   const top=s.sunLevel||1
   view('Сонячна мозаїка',ret,()=>title('Шлях світла')+primary('Рівень '+top+' з 12',()=>play(9,()=>solar(ret),'free',s.plant,top))+
    grid(Array.from({length:top},(_,j)=>line('Рівень '+(j+1),(j+2)+' дзеркал · '+(s.sunBest?.[j+1]??'—')+'/100',()=>play(9,()=>solar(ret),'free',s.plant,j+1)))))
 }
 function arcade(){view('Практикум',home,()=>plantsFor(arcade)+difficulty()+grid(Array.from({length:15},(_,j)=>mini(j+1,arcade))))}
 function curriculum(){
   const c=s.course
   view('Навчальна програма',home,()=>'<div class="hs-pick">'+courses.map((t,i)=>button('Курс '+(i+1),()=>{s.course=i;if(keep())curriculum()},c===i?'hs-on':'')).join('')+'</div>'+title(courses[c])+
     (s.lesson?primary('Продовжити · '+lessons[s.lesson.i].title,()=>lesson()):'')+
     grid(lessons.slice(6*c,6*c+6).map((l,j)=>{let i=c*6+j;return line((i+1)+'. '+l.title,names[l.plant]+(s.results[i]!=null?' · '+s.results[i]+'/100':''),()=>start(i))}))+
     ['Контрольна робота','Практичний іспит'].map((v,i)=>line(v,s.tests[c+'-'+i]!=null?s.tests[c+'-'+i]+'/100':i?'Після контрольної на 60 балів':'Після шести уроків',()=>assess(c,i))).join('')+button('Журнал',journal))
 }
 function start(i){
   if(s.lesson?.i===i)return lesson()
   if(s.lesson&&!confirm('Почати інший урок? Завершені оцінки збережуться, поточне питання почнеться заново.'))return
   let p=lessons[i].plant;s.plant=p
   s.lesson={i,step:0,errors:0,order:Math.floor(Math.random()*3)};if(!s.plants.includes(p))s.plants.push(p)
   if(keep())lesson()
 }
 function animate(mood){
   const face=$('canvas.hs-face');if(!face)return
   const ctx=face.getContext('2d');let last=-200
   function tick(t){if(dead||!face.isConnected)return
     if(!paused&&t-last>66&&face.offsetWidth){ctx.clearRect(0,0,240,360);ctx.drawImage(pose(mood,t/1000,0,1,0,face),0,0);last=t}
     raf=requestAnimationFrame(tick)}
   raf=requestAnimationFrame(tick)
 }
 function lesson(){
   let a=s.lesson;if(!a)return curriculum()
   const {i,step:k}=a,l=lessons[i],p=l.plant
   const next=()=>{a.step++;a.page=0;delete a.hint;if(keep())lesson()}
   const answers=()=>l.answers.map((_,j)=>{let n=(j+a.order)%3;return button(l.answers[n],()=>{if(n===0)next();else{a.errors++;a.page=0;a.hint=l.why;if(keep())lesson()}})}).join('')
   if(k===6)return play(l.game,curriculum,'lesson',i)
   const route=stations.findIndex(z=>z.includes(l.game))
   function guide(){a.step=6;a.page=0;if(!keep())return;navAfter=()=>closed('table'+(route+1),'schoolLesson');exit()}
   view('Заняття '+(i+1)+' · '+names[p],curriculum,()=>{
     let text=k===0?'Вітаю! Сьогодні розгадаємо одну таємницю. Поглянь на рослину й послухай, що сталося.':k<=3?l.story[k-1]:k===4?l.question:k===5?l.why:k===7?grade(a.mark)+' · '+a.mark+'/100. '+(a.mark<95?l.why:'Занесу твоє спостереження в журнал.'):l.home
     if(a.hint)text=a.hint+' Спробуй ще раз. '+text
     if(k===5)text+=' '+l.demo
     const pages=[]
     for(const sentence of text.match(/[^.!?…]+[.!?…]*/g)||[text]){
       let rest=sentence.trim()
       while(rest.length>94){
         let cut=rest.lastIndexOf(' ',94)
         if(cut<1)cut=94
         pages.push(rest.slice(0,cut));rest=rest.slice(cut).trim()
       }
       if(pages.length&&pages.at(-1).length+rest.length<94)pages[pages.length-1]+=' '+rest
       else if(rest)pages.push(rest)
     }
     let j=Math.min(a.page||0,pages.length-1),more=j+1<pages.length
     const turn=n=>{a.page=n;if(keep())lesson()}
     const bubble='<div class="hs-say" role="status">'+pages[j]+'</div>'
     return '<section class="hs-scene"><canvas class="hs-face" width="240" height="360" aria-label="Професорка"></canvas><div class="hs-spec"></div><svg class="hs-tail" aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M101 42 Q55 54 1 1 Q50 94 101 97" fill="#fff5d9" stroke="#92582b" stroke-width="2"/></svg>'+bubble+'</section><article>'+cap(k===8?'Домашнє завдання':k===7?'Результат':k===5?'Демонстрація · стіл '+(route+1):'Професорка травознавства')+title(k===5?Field.title(l.game):l.title)+cap('Репліка '+(j+1)+' з '+pages.length)+
      (more?primary('Далі',()=>turn(j+1)):
      (k===5?'<div class="hs-demo"></div><div class="hs-show"><span>'+Field.tip(l.game)+'</span></div>':'')+

      (k===4?answers():k===8?primary('Завершити й відкрити журнал',()=>{delete s.lesson;if(keep())journal()}):primary(k===5?'До столу · '+(route+1):k===7?'Домашнє завдання':k===3?'Запитання професорки':'Далі',k===5?guide:next)))+
      (j?button('‹ Попередня репліка',()=>turn(j-1)):'')+
      button('Роздивитися рослину',()=>book(p))+(k>0&&k<=5?button('Повторити розповідь',()=>{a.step=1;a.page=0;delete a.hint;if(keep())lesson()}):'')+'</article>'
   },'hs-teach',p)
   $('.hs-spec').append(specimen({...Course.ingredients[[9,2,8,10,12][p]],methods:['whole']}))
   $('.hs-spec').onclick=()=>book(p)
   if($('.hs-demo'))Demo.mount($('.hs-demo'),l.game,p)
   animate(a.hint?'warn':k===0?'hello':k===4?'think':k===7&&a.mark>=40?'praise':k===5?'help':'teach')
 }


 function work(p,sub){
   return '<div class="hs-support"><canvas class="hs-face" width="240" height="360" aria-label="Професорка"></canvas><div>'+cap('Порада професорки')+'<b>'+names[p]+'</b><p>'+sub+'</p></div></div><div class="hs-work"></div>'
 }
 function play(g,ret,type='free',i=s.plant,sun=1){
   const p=type==='free'?i:lessons[i].plant
   const level=g===9?(type==='free'?sun:type==='exam'?8:2+Math.floor(i/6)):type==='exam'?3:type==='free'?s.level:Math.min(3,1+Math.floor(i/12))
   const key=[g===9?'sun'+type:type,g,i,level].join('-')
   view(Field.title(g),ret,()=>work(p,type==='lesson'?lessons[i].demo:'Роздивись зразок у книзі. Поки читаєш, час вправи зупиняється.'),'hs-play hs-help',p)
   animate('teach')
   playing=true
   let finished=false
   cleanup=Field.mount($('.hs-work'),{id:g,plant:p,level,easy:!!s.easy,save:structuredClone(s.runs[key]||null),
     onSave:data=>{if(!playing||finished||dead)return;s.runs[key]=structuredClone(data);keep()},
     onFinish:score=>{
       if(finished||!playing||dead)return
       finished=true;delete s.runs[key]
       score=Math.max(0,Math.min(100,Math.round(score)))
       s.scores[g]=Math.max(s.scores[g]||0,score)
       if(score>=40&&!s.plants.includes(p))s.plants.push(p)
       if(score>=40&&g===11&&!s.samples.includes(p))s.samples.push(p)
       if(g===10&&score>=60)s.rare=true
       if(type==='lesson'){
         let a=s.lesson;a.mark=Math.max(0,score-Math.min(30,a.errors*8))
         s.results[i]=Math.max(s.results[i]||0,a.mark);a.step=7
         if(keep())lesson()
         return
       }
       if(g===9&&type==='free'){
         s.sunLevel=Math.max(s.sunLevel||1,Math.min(12,level+1))
         s.sunBest??={};s.sunBest[level]=Math.max(s.sunBest[level]||0,score)
         if(keep())view('Сонячна мозаїка',ret,()=>hero(7,score+' / 100','Рівень '+level+' пройдено')+
          (level<12?primary('Наступний рівень',()=>play(9,ret,type,i,level+1)):title('Усі дванадцять квіток розквітли!'))+
          button('Повторити',()=>play(9,ret,type,i,level))+button('Усі рівні',ret))
         return
       }
       if(type==='exam'){let k=Math.floor(i/6)+'-1';s.tests[k]=Math.max(s.tests[k]||0,score)}
       if(type==='home')s.home[i]=Math.max(s.home[i]||0,score)
       if(keep())result(score,ret,()=>play(g,ret,type,i),type==='exam'?(score>=70?'Іспит складено. Диплом у журналі.':'Для диплома треба 70 балів.'):g===10&&s.rare?'Відкрито рідкісний сорт «Місячна перлина».':Field.tip(g))
     }})
 }
 function result(score,ret,repeat,tip){
   view('Перевірка роботи',ret,()=>hero(7,score+' / 100',grade(score))+'<p>'+tip+'</p>'+primary('Повернутися',ret)+button('Повторити',repeat)+button('Мій журнал',journal))
 }
 function assess(c,exam){
   const key=c+'-'+exam
   if(!Array.from({length:6},(_,i)=>learned(6*c+i)).every(Boolean))return alert('Заверши кожне з шести занять цього курсу щонайменше на 40 балів.')
   if(exam){
     if(!(s.tests[c+'-0']>=60))return alert('Спочатку отримай 60 балів за контрольну.')
     const i=c*6+5
     return play(lessons[i].game,curriculum,'exam',i)
   }
   const a=s.paper??={}
   const r=a[c]??={j:0,n:0,seed:Math.floor(Math.random()*3)}
   const l=lessons[c*6+r.j]
   view('Контрольна робота',curriculum,()=>cap(courses[c])+title((r.j+1)+' / 6')+'<p>'+l.question+'</p>'+
      l.answers.map((_,j)=>{let n=(j+r.seed+r.j)%3;return line(l.answers[n],'',()=>{
        if(n===0)r.n++;r.j++
        if(r.j===6){
          const score=Math.round(100*r.n/6);s.tests[key]=Math.max(s.tests[key]||0,score);delete a[c]
          if(keep())result(score,curriculum,()=>assess(c,0),score>=60?'Тепер можна складати практичний іспит.':'Перечитай підручник і повтори спробу.')
        }else if(keep())assess(c,0)
      })}).join(''))
 }
 function journal(){
   view('Шкільний журнал',home,()=>title('Мої відкриття')+button('Гербарій',()=>book(null,20))+button('Спостереження',garden)+
   courses.map((c,k)=>cap(c)+grid(lessons.slice(6*k,6*k+6).map((l,j)=>{
       let i=k*6+j
       return line(l.title,(s.results[i]??'—')+' / 100'+(learned(i)?' · Домашня робота '+(s.home[i]??'—'):''),()=>{
         if(!learned(i))return start(i)
         view('Домашня робота',journal,()=>title(l.title)+'<p>'+l.home+'</p><p>'+Field.tip(l.game)+'</p>'+primary('Відпрацювати навичку',()=>play(l.game,journal,'home',i))+button('Повторити урок',()=>start(i)), '',l.plant)
       })
   }))+line('Контрольна · '+(s.tests[k+'-0']??'—')+' / Іспит · '+(s.tests[k+'-1']??'—'),s.tests[k+'-1']>=70?'Диплом · '+c:'Перейти до курсу',()=>{s.course=k;curriculum()})).join(''))
 }
 function garden(){
   view('Моя оранжерея',home,()=>hero(2,'День '+(day()+1),'Від насіння до врожаю')+
     '<p>Рослина чекатиме на тебе між заняттями. На наступний день можна перейти тут або повернутися після інших уроків.</p>'+
     grid(names.map((name,p)=>line(name,s.beds[p]?'Продовжити догляд':s.harvest?.[p]!=null?'Зібрано · '+s.harvest[p]+'/100':'Посадити',()=>grow(p))))+
     (s.rare?line('Місячна перлина','Рідкісний сорт · '+(s.beds[5]?'Продовжити':'Виростити'),()=>grow(5)):'')+
     cap('Щоденник спостережень')+s.observations.slice(0,18).map(t=>'<p>'+t+'</p>').join(''))
 }
 function grow(slot){
   const p=slot===5?1:slot,name=slot===5?'Місячна перлина':names[p]
   s.plant=p;if(!s.plants.includes(p))s.plants.push(p)
   view(name,garden,()=>work(p,['Широкий горщик · 50 % вологи · півтінь','Глибокий горщик · 40 % вологи · розсіяне світло','Глибокий горщик · 60 % вологи · сонце','Широкий горщик · 30 % вологи · сонце','Широкий горщик · 50 % вологи · розсіяне світло'][p]),'hs-play hs-help',p)
   animate('help')
   playing=true;let done=false
   function log(t){s.observations.unshift('День '+(day()+1)+' · '+name+' · '+t);s.observations.length=Math.min(60,s.observations.length)}
   cleanup=Cultivate.mount($('.hs-work'),{plant:p,save:structuredClone(s.beds[slot]||null),day:day(),easy:!!s.easy,
     onSave:data=>{if(!playing||done||dead)return
       if(!s.beds[slot])log('Початок роботи')
       s.beds[slot]=structuredClone(data);keep()},
     onMorning:()=>{if(!playing||done||dead)return;log('Огляд перед відпочинком');if(keep()){nextMorning();grow(slot)}},
     onFinish:score=>{
       if(!playing||done||dead)return;done=true
       score=Math.min(100,Math.round(score)+(slot===5?5:0))
       delete s.beds[slot]
       const id=ids[p],claimId='flora-'+id+'-'+(++s.sequence)
       ;(s.harvest??={})[slot]=score
       ;((s.lots??={})[id]??=[]).push({score,claimId,rare:slot===5})
       if(!s.samples.includes(p))s.samples.push(p)
       log('Збір · '+score+'/100')
       if(keep({id,claimId}))result(score,garden,()=>grow(slot),name+' тепер у сумці. Запис додано до гербарію. Зразок можна використати в кабінеті зіллєваріння.')
     }})
 }
 function quest(){
   const made=player.alchemy?.floraPass
   view('Доручення двох викладачів',home,()=>hero(7,'Професорка й Алдар Верен','Від пелюстки до зілля')+
     '<p>Вирости Місячну квітку, збери й висуши пелюстки. Візьми власний зразок у кабінет зіллєваріння. Приготуй із нього зілля за відкритим рецептом і повернися до мене.</p>'+
     line('Місячна квітка','У сумці з оранжереї · '+(s.lots?.training_flower?.length||0),()=>grow(1))+
     '<p>'+Course.recipes.filter(r=>r.parts.some(a=>a.id==='training_flower')).slice(0,4).map(r=>r.name).join(' · ')+'</p>'+
     (made?'<p>Підтвердження професора · '+made.score+' / 100</p>'+(s.distinction?'Відзнака «Золота пелюстка»':primary('Показати результат професорці',()=>{s.distinction=true;if(keep())quest()})):'')+
     button('До зіллєваріння',()=>{exit();renderLocation('potions')}))
 }
 if(action==='schoolLesson')lesson()
 else if(action==="teacher")s.lesson?lesson():curriculum()
 else if(action==='class')arcade()
 else if(action==='folio'){home();book()}
 else if(action==='seed'||action==='prep')garden()
 else desk(routes.includes(action)?routes.indexOf(action):6)
}
return {open}
})()

