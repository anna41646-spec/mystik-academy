/* Ignarion • Таємниці чарівної флори. Read-only view of the current student's discoveries. */
window.Folio=(()=>{
'use strict'
const flora=[
 ['Лимонна м’ята','Джерела Лимонного гаю','Мірошниця посадила м’яту біля стежки, якою поверталися додому її діти. Вночі трава вбирала світло з вікон. Уранці те світло вирушало за дітьми у краплинах роси.','Пахуча олія запам’ятовує дорогу до тієї, хто торкнулася листка.','М’ятна стежка','показує шлях до оранжереї','Широкий','Півтінь',50,'Пухка суміш із листяною землею. Залиш вільне місце обабіч пагона.','Стеж за темними зубчиками на краях листків. Зірви один пружний листок і промокни його.','Якщо земля блищить, відкрий дренаж. Кожна поділка на нашому приладі відповідає 10 % вологи.','Бачиш ряд однакових зубчиків? Не підрізай їх. Це підпис м’яти!','Крихітні горішки','Повзучий корінь','Зубчастий край','Бузкове кільце'],
 ['Місячна квітка','Срібне озеро, під вербами','Перший паросток з озера ледь не загинув на сонячному вікні. На світанку його пелюстки стали прозорі. Учениця затулила вікно мереживом, і до вечора в чашечку повернувся місяць.','Перламутрові цятки на листі ловлять промені, які просіялися крізь вербові віти.','Зілля відновлення','повертає 10 сил','Глибокий','Розсіяне світло',40,'Легка листяна земля над дренажем. Затули пряме світло тонкою завісою.','Чекай, доки всі пелюстки розгорнуться. Зніми зовнішні по одній, зберігаючи серединку.','Під яскравим сонцем квітка блідне. Зміни освітлення, перш ніж братися за лійку.','Ніколи не розгортай бутон силоміць. Світло накопичується, доки він закритий.','Світле зернятко','Довгий корінь','Перламутрові цятки','Біла чаша'],
 ['Медова трава','Золоті луки над пасікою','Після зливи маленький пасічник помітив, що всі надламані стебла з золотим кільцем знову пустили пагони. Він зав’язав над кожним кільцем нитку, щоб косарі бачили, де провести серпом.','На золотому вузлі зберігається крихта літнього тепла.','Тепло медової трави','зігріває крила метелика','Глибокий','Сонце',60,'Родюча суміш із дрібкою піску. Встанови опору, поки пагін низенький.','Знайди блискучий вузол із брунькою. Зріж верхівку трохи вище й обв’яжи зібрані пагони ниткою.','Надто низький зріз забирає бруньку. Спершу відшукай вузол лупою.','Найкращий збір залишає майбутній урожай на стеблі.','Бурштинове зерно','Сильний стрижень','Золотий вузол','Медове суцвіття'],
 ['Лавандова квітка','Тераси Вітряного пагорба','Дзвонарка розкладала суцвіття під куполом дзвіниці. Одного разу вона склала їх у кошик, і дзвони мовчали до ранку. Вітер розсипав колоски по дошках, висушив їх і повернув дзвонам голос.','У сухих чашечках затихає відлуння найгучніших садових дзвоників.','Лавандовий сон','присипляє галасливі квіти','Широкий','Сонце',30,'Піщана суміш із добрим відтоком води. Горщик постав на світлі.','Щойно колосок стане фіолетовим, відріж його разом із коротким стеблом. Суши тонким шаром.','У тісному пучку затримується волога. Розсунь сусідні колоски на сітці.','Поклади один колосок на долоню. Сухі квіточки шарудять, наче лист у конверті.','Темна насінина','Бічні корінці','Вузька пластинка','Фіолетовий колосок'],
 ['Срібна меліса','Тінистий двір бібліотеки','Колись бібліотекарка забула закладку в зачиненому томі. Коли розгорнула його через рік, зі срібної жилки на папір збігла тонка лінія. Вона підкреслила кожну примітку на полях.','Срібні жилки вловлюють сліди давнього чорнила.','Роса читача','показує приховані примітки','Широкий','Розсіяне світло',50,'Пухка суміш із листяною землею. Час від часу повертай горщик боком до світла.','Нахили зрілий листок, поки жилка не спалахне сріблом. Відділи листок і звір відбиток із малюнком.','Листочки м’яти теж мають зубчики. Перевір центральну жилку під косим світлом.','Зміни кут, і срібна нитка проступить сама. Цю пораду я отримала від бібліотекарки.','Овальне зерно','Пучок корінців','Срібна жилка','Світлі дзвіночки']
]
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const svg=(vb,body)=>'<svg aria-hidden="true" viewBox="'+vb+'" xmlns="http://www.w3.org/2000/svg">'+body+'</svg>'
const group=(tf,body)=>'<g transform="'+tf+'">'+body+'</g>'
// Engraved botanical plates. Coordinate system anchored at the collar of the roots.
function plate(i,part='all',dry=false){
 const green=dry?'#937439':['#59853b','#447960','#78842f','#517464','#6f9171'][i]
 const vein=i===4?'#f2f4ef':'#e0d59a'
 const bulb=['#9871ad','#faf8ea','#ebb544','#765397','#eee2cc'][i]
 const petal=dry?'#b4936a':bulb
 const leaf=i===3?'M0 0Q-12 -14 0 -68Q12 -14 0 0':i===2?'M0 0Q-32 -19 0 -70Q32 -19 0 0':i===1?'M0 0Q-44 -24 0 -64Q44 -24 0 0':'M0 0Q-19 1 -21 -16L-25 -14L-23 -25L-27 -25L-21 -36L-25 -36L-15 -46L-18 -47L0 -62L18 -47L15 -46L25 -36L21 -36L27 -25L23 -25L25 -14L21 -16Q19 1 0 0'
 const foliage='<path d="'+leaf+'" stroke="#514d2a" fill="'+green+'"/><path d="M0 -1Q-22 -24 0 -58" fill="#121900" opacity=".19"/><path d="M0 0V-56" fill="none" stroke="'+vein+'" stroke-width="'+(i===4?2.8:1.2)+'"/>'+ (i===3?'':repeat(5,k=>'<path d="M0 -'+(5+k*8)+'q'+(15-k*2)+' -6 '+(i===2?10-k:17-k*2)+' -15M0 -'+(9+k*8)+'l-'+(i===2?10-k:16-k*2)+' -14" fill="none" stroke="'+vein+'" stroke-width=".75"/>'))+(i===1?repeat(8,k=>'<circle cx="'+((k%2?1:-1)*(6+k%3*3))+'" cy="-'+(14+4*k)+'" r="1.7" fill="#fff9dc"/>'):'')
 const blossom=repeat(i===1?9:6,k=>group('rotate('+(i===1?40:60)*k+')','<path d="M0 0C-22 -19 -8 -33 0 -42C9 -32 23 -19 0 0" fill="'+petal+'" stroke="#855632" stroke-width=".95"/><path d="M0 0V-34L5 -13Z" fill="#754630" opacity=".18"/>'))+'<circle r="8" fill="#ae6722"/>'+repeat(8,k=>group('rotate('+45*k+')','<circle r="2" cy="-6" fill="#ffe991"/>'))
 const flower=i===1?blossom:repeat(i===3?8:i===4?4:6,k=>group('translate('+((k%2?1:-1)*(12-k%3*2))+' '+(31-8*k)+')scale('+(i===3?.24:i===4?.36:.32)+')',blossom))+group('translate(0 '+(i===3?-30:-15)+')scale(.34)',blossom)
 const root=repeat(9,k=>group('rotate('+((k-4)*(i===0?18:11))+')scale(1 '+(1-Math.abs(k-4)*.109)+')','<path d="M0 0Q-8 12 0 23T3 60Q9 38 1 20T0 0" stroke="#755027" stroke-width=".8" fill="#b5884f"/><path d="M3 32q15 6 11 22M-3 15q-8 7 -7 17" stroke="#896337" stroke-width=".9" fill="none"/>'))
 const seed=repeat(3,k=>group('translate('+(k*22-22)+' '+(k%2?8:-5)+')rotate('+(k*44-20)+')','<ellipse rx="9" ry="'+[10,16,19,15,12][i]+'" stroke="#62421f" fill="'+['#955929','#e6ce93','#be812e','#653c2d','#967650'][i]+'"/><path d="M0 -8Q-6 -4 -4 5" fill="none" stroke="#f4d18c" stroke-width="2.3"/>'))
 const branch=repeat(3,k=>group('translate('+(k*3-3)+' '+(-28-k*49)+')',repeat(2,z=>group('rotate('+(z?1:-1)*(66-5*k)+')scale('+(1.11-.16*k)+')',foliage))+(i===2?'<path d="M-6 0H6" stroke="#e2a123" stroke-width="8" stroke-linecap="round"/>':'')))
 const stalk='<path d="M0 2Q-8 -90 5 -192" fill="none" stroke="'+green+'" stroke-width="5"/>'+branch+group('translate(5 -191)',flower)
 if(part==='all')return svg('-112 -238 224 304',root+stalk)
 if(part==='pressed')return svg('-95 -240 190 255',group('rotate(-8)',stalk))
 return svg('-50 -50 100 100',[seed,group('translate(0 -25)scale(.96)',root),group('translate(-15 32)rotate(26)scale(1.2)',foliage),flower][part])
}
const btn=(to,label,cl='',aria='')=>'<button type="button" class="'+cl+'" data-folio="'+to+'"'+(aria?' aria-label="'+aria+'"':'')+'>'+label+'</button>'
const txt=s=>'<p>'+s+'</p>'
const note=s=>'<aside>'+s+'</aside>'
const h=(s,k='Записи професорки')=>'<small>'+k+'</small><h2>'+s+'</h2>'
const list=rows=>rows.map(([t,d])=>'<p><b>'+t+'.</b> '+d+'</p>').join('')
const cover='<span class="fc-case">'+repeat(4,()=>'<i></i>')+'<em>Академія Ignarion</em><strong>Таємниці<br>чарівної флори</strong>'+plate(1)+'<em>Травознавство · Том І</em><span>Відкрити книгу</span></span>'
function open({plant=null,discovered=[],samples=[],onClose,page=null}={}){
 const previous=document.activeElement
 const dialog=document.createElement('dialog')
 dialog.id='flora-folio'
 dialog.setAttribute('aria-label','Таємниці чарівної флори')
 document.body.append(dialog)
 const spread=matchMedia('(min-width:720px) and (orientation:landscape)')
 const archive=new Set(samples),known=new Set([...discovered,...samples])
 let index=page??(Number.isInteger(plant)?7+plant*2:0)
 const pages=()=>{
 const link=(to,s,i)=>btn(to,(i!=null?plate(i,2):'')+'<span>'+s+'</span><b>'+to+'</b>','fc-link')
 const entries=flora.flatMap((f,i)=>{
 const [name,origin,legend,magic,potion,effect,pot,light,water,earth,harvest,fault,tip]=f
 const a=h(name,'Гербарна таблиця · 0'+(i+1))+btn('zoom'+i,plate(i)+'<span>Розглянути ближче</span>','fc-figure')+
 '<div class="fc-parts">'+repeat(4,k=>btn('part'+i+k,plate(i,k)+f[13+k]))+'</div>'+txt('<b>'+origin+'.</b> '+legend)
 const b=h('Від насіння до зілля',name)+'<div class="fc-chip">'+[pot+' горщик',water+' % вологи',light].map(t=>'<span>'+t+'</span>').join('')+'</div>'+
 txt('<b>Сівба.</b> '+earth)+txt('<b>Ріст.</b> Насінина → корінець → парні листочки → '+['зрілий листок','бутон → квітка','пагін з вузлом','колосок','листок із жилкою'][i]+'.')+
 txt('<b>Збір.</b> '+harvest)+txt('<b>Під час догляду.</b> '+fault)+note(tip)+
 (known.has(i)?txt('<b>Дар рослини.</b> '+magic+' У казані «'+potion+'» '+effect+'.'):note('Після знайомства на уроці тут відкриється запис про магічну силу рослини.'))+
 (archive.has(i)?btn(20,'Зразок у гербарії','fc-ink'):txt('Підготуй зразок для особистого гербарію.'))
 return [a,b]
 })
 return [
 btn(1,cover,'fc-cover','Відкрити книгу'),
 h('Любій учениці','Передмова')+'<div class="fc-spec">'+plate(2,'pressed',true)+'</div>'+txt('Перший запис у моєму гербарії був одним словом. «Зів’яла». Я носила до тієї рослинки воду сім разів на день. А коли врешті підняла горщик, то знайшла під ним ціле озеро.')+txt('Відтоді я починаю заняття з хвилини тиші. Поглянь, куди повернуте листя. Торкнися землі. Зазирни під горщик. Що розповіла тобі рослина?')+note('Записуй навіть крихітні зміни. Найбільші відкриття часто починаються з однієї цятки на листку.')+txt('Твоя професорка травознавства'),
 h('Зміст','Том І · навчальні сади')+[[1,'Передмова'],[3,'Інструменти'],[4,'Види ґрунтів'],[5,'Правила вирощування'],[6,'Енциклопедія рослин'],[17,'Хвороби рослин'],[18,'Збирання врожаю'],[19,'Сушіння й зберігання'],[20,'Мій гербарій']].map(([to,t],i)=>link(to,t,i%5)).join(''),
 h('Інструменти')+[['scoop','Совок','Набери землю, перенеси її до горщика й висип біля стінки.'],['water','Лійка','Веди носик низько над ґрунтом, щоб струмінь не зрушив насіння.'],['seed','Пінцет','Захопи лише одну насінину. Перед тим як її відпустити, звірся з краями лунки.'],['leaf','Лупа','Роздивися жилки й край листка. Шукати відмінності легше від черешка до верхівки.'],['shoot','Ножиці','Розташуй леза вище бруньки, залишаючи її на материнському стеблі.']].map(([src,t,d])=>'<div class="fc-tool"><img alt="" src="./gh2/'+src+'.webp">'+txt('<b>'+t+'.</b> '+d)+'</div>').join('')+note('Витирай леза між зразками. На них може залишитися пилок іншої рослини.'),
 h('Види ґрунтів')+'<div class="fc-tool"><img alt="" src="./gh2/pot.webp">'+txt('На нижній полиці стоять три мішечки. Відкрий і розітри дрібку між пальцями.')+'</div>'+list([['Листяна земля','М’яка, із запахом осіннього гаю. Її люблять м’ята й меліса.'],['Піщана суміш','Розсипається ще до того, як ти розтиснеш долоню. Лаванда швидше позбудеться зайвої вологи.'],['Родюча земля','Темна, з грудочками. Змішай із піском для медової трави.']])+note('На дні горщика має бути отвір. Після поливу перевір, чи вільно витікає вода.'),
 h('Вирощування')+list([['Сівба','Наповни горщик, залишивши вільний край. Зроби лунку й поклади насінину. Легко прикрий її землею.'],['Перший паросток','Підпиши бирку. Порівняй вологомір із позначкою на картці рослини. Дай паростку час.'],['Пересадка','Підтримай грудку землі знизу. Тонкі корінці розведи вільно.'],['Світло','Звірся з картою виду. Завіса дає розсіяне світло, сусідня крона створює півтінь.'],['Спостереження','Перед збором знайди на рослині ознаку зрілості.']])+note('Відсотки у книзі позначають поділки приладів Академії.'),
 h('Енциклопедія','П’ять рослин оранжереї')+flora.map((f,i)=>btn(7+2*i,plate(i,3)+'<span>'+f[0]+'<small>'+(archive.has(i)?'Є зразок':known.has(i)?'Дар відкрито':'Для дослідження')+'</small></span><b>'+(7+2*i)+'</b>','fc-link fc-entry')).join('')+note('Торкнися ілюстрації на сторінці рослини, щоб роздивитися її під лупою.'),
 ...entries,
 h('Хвороби рослин')+list([['Пухнастий наліт','Відсунь горщик від сусідів і покажи листок професорці. Перевір, чи не стоїть вода в піддоні.'],['Потемніле коріння','Оглянь дренаж. У навчальній вправі видали лише мертві кінчики, залиш світлі й пружні.'],['Бляклі пелюстки','Оглянь освітлення. Місячній квітці поверни напівпрозору завісу.'],['Зів’ялі листки','Перш ніж поливати, зчитай покази вологоміра. Зайва вода теж може спричинити в’янення.']])+note('Срібна лінія вздовж листочка меліси належить самій рослині. Наліт лежить на поверхні.'),
 h('Збирання врожаю')+txt('Підготуй чистий кошик і розділи його пергаментом. Для кожної рослини маємо власне правило.')+flora.map(f=>txt('<b>'+f[0]+'.</b> '+f[10])).join('')+note('Наостанок переконайся, що на грядці залишилося місце для нового росту.'),
 h('Сушіння й зберігання')+'<div class="fc-spec">'+plate(3,'pressed',true)+'</div>'+list([['Сітка','Розклади врожай у затінку так, щоб між листками проходило повітря.'],['Прес','Для гербарію вирівняй листок між сухими аркушами. Заміни папір, коли він відволожиться.'],['Сховище','Цілком сухі зразки розклади окремо. Познач назву, місце та день збору.']])+note('Залиши на гілочці один обернений листочок, щоб бачити обидві його сторони.'),
 h('Мій гербарій','Зібрано · '+flora.filter((f,i)=>archive.has(i)).length+' / 5')+
 '<div class="fc-album">'+flora.map((f,i)=>btn(7+i*2,(archive.has(i)?plate(i,'pressed',true):'<em>№ 0'+(i+1)+'</em>')+'<span>'+f[0]+'</span>')).join('')+'</div>'+note('Вільні місця чекають на зразки. Торкнися підпису, щоб переглянути правила збору.')
 ]
 }
 let start=0,end=0,from=null
 const content=pages()
 dialog.innerHTML='<div class="fc-shell"><div class="fc-top">'+btn(2,'Зміст','fc-ribbon')+btn(6,'Рослини','fc-ribbon')+btn(20,'Гербарій','fc-ribbon')+btn('close','×','fc-x','Закрити книгу')+'</div><div class="fc-leaves"></div><div class="fc-nav">'+btn('prev','‹','','Попередня сторінка')+'<span aria-live="polite"></span>'+btn('next','›','','Наступна сторінка')+'</div><div class="fc-glass" hidden></div></div>'
 const q=s=>dialog.querySelector(s),leaves=q('.fc-leaves'),glass=q('.fc-glass')
 function go(n,anim=true){
   const old=index
   index=Math.max(0,Math.min(20,Number(n)||0))
   start=spread.matches&&index?index-1+(index%2):index
   end=spread.matches&&index?start+1:start
   leaves.className='fc-leaves'+(index===0?' fc-shut':end!==start?' fc-pair':'')
   leaves.innerHTML=index?repeat(end-start+1,j=>'<article tabindex="0" aria-label="Сторінка '+(start+j)+'">'+content[start+j]+'<div class="fc-number">'+(start+j)+'</div></article>'):content[0]
   q('.fc-nav span').textContent=index?(end===start?start:start+' – '+end)+' / 20':'Обкладинка'
   q('[data-folio=prev]').disabled=!index
   q('[data-folio=next]').disabled=end===20
   for(const ribbon of dialog.querySelectorAll('.fc-ribbon')){
     const p=+ribbon.dataset.folio
     ribbon.classList.toggle('fc-current',p>=start&&p<=end)
   }
   if(anim&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&leaves.animate){
     const forward=index>old
     const move=forward?leaves.lastElementChild:leaves.firstElementChild
     move.style.transformOrigin=forward?'left center':'right center'
     move.animate([{transform:'rotateY('+(forward?-79:79)+'deg)',filter:'brightness(.67)'},{transform:'rotateY(0deg)',filter:'brightness(1)'}],{duration:320,easing:'cubic-bezier(.14,.66,.28,1)'})
   }
 }
 function closeGlass(){
   glass.hidden=true
   glass.replaceChildren()
   leaves.inert=false
   if(from?.isConnected)from.focus({preventScroll:true})
   from=null
 }
 function act(key,source){
   if(!glass.hidden){closeGlass();return}
   if(key==='close'){dialog.close();return}
   if(key.startsWith('zoom')||key.startsWith('part')){
     const i=+key[4],part=key.length>5?+key[5]:'all'
     from=source
     glass.innerHTML=btn('back',plate(i,part)+'<b>'+(part==='all'?flora[i][0]:flora[i][13+part])+'</b><span>Повернутися на сторінку</span>')
     glass.hidden=false;leaves.inert=true
     glass.firstElementChild.focus()
     return
   }
   if((key==='prev'&&start===0)||(key==='next'&&end===20))return
   if(key==='prev'||key==='next')go(key==='prev'?start-1:end+1)
   else go(+key)
   if(!source?.isConnected)leaves.firstElementChild.focus({preventScroll:true})
 }
 dialog.onclick=e=>{
   const button=e.target.closest('button[data-folio]')
   if(button)act(button.dataset.folio,button)
 }
 dialog.onkeydown=e=>{
   e.stopPropagation()
   if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();act(e.key==='ArrowRight'?'next':'prev')}
 }
 let down
 leaves.onpointerdown=e=>{down=e.isPrimary?[e.clientX,e.clientY]:null}
 leaves.onpointercancel=()=>{down=null}
 let suppress=0
 leaves.onpointerup=e=>{
   if(!down)return
   const x=e.clientX-down[0],y=e.clientY-down[1]
   down=null
   if(Math.abs(x)>62&&Math.abs(x)>2*Math.abs(y)){suppress=performance.now()+240;act(x<0?'next':'prev')}
 }
 leaves.addEventListener('click',e=>{if(performance.now()<suppress){e.preventDefault();e.stopPropagation()}},true)
 const reflow=()=>{if(!glass.hidden)closeGlass();go(index,false)}
 spread.addEventListener('change',reflow)
 dialog.oncancel=e=>{if(!glass.hidden){e.preventDefault();closeGlass()}}
 dialog.onclose=()=>{
   spread.removeEventListener('change',reflow)
   dialog.remove()
   if(previous?.isConnected)previous.focus({preventScroll:true})
   onClose?.()
 }
 go(index,false)
 dialog.showModal()
 return dialog
}
return Object.freeze({open})
})()
