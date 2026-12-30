/* Shared readers use the same content and save as the classrooms. */
window.AcademyBooks=(()=>{
 const basics=[["Основи магії", "IGNARION MAGIC ACADEMY|Перший курс|Пізнавай світ, бережи його красу та примножуй світло."], ["Зміст", "1. Походження магії · 3|2. Джерела енергії · 5|3. Магія стихій · 7|4. Магічні кристали · 9|5. Чарівні палички · 11|6. Стародавні письмена · 13|7. Магія ельфів · 15|8. Магія фей · 17|9. Здібності драконів · 19|10. Світло природи · 21|11. Перші заклинання · 23|12. Практичні завдання · 25"], ["Походження магії", "За легендою Ігнаріону, Перше світло пробудило дерева, кристали й небеса. Ельфи почули мелодію природи, феї відкрили світло, а дракони — стихії."], ["Перше джерело", "Уяви дерево, коріння якого огортає сяючий кристал. Його світло символізує єдність живого світу."], ["Джерела енергії", "Ефір — вигадана енергія нашого світу. Учні розрізняють сонячні, водні та рослинні джерела."], ["Спостереження", "У природі сонячне світло живить фотосинтез. У грі знайди три джерела ефіру та порівняй їх."], ["Магія стихій", "Вода, повітря, земля і тепло утворюють чотири навчальні напрями. Кожен потребує уважності та рівноваги."], ["Коло стихій", "Вода змінює стан під час нагрівання й охолодження. Уяви, як чотири стихії допомагають саду рости."], ["Магічні кристали", "Кристали Ігнаріону зберігають світло ефіру. Блакитні допомагають зосередитися, золоті освітлюють шлях."], ["Кришталевий атлас", "Деякі справжні мінерали флуоресціюють під ультрафіолетом. Намалюй кристал і познач його грані."], ["Чарівні палички", "Паличка складається з дерев’яного корпусу, руків’я та кришталевого осердя. Вона спрямовує уявну енергію."], ["Майстерня", "Вибери деревину, колір осердя та орнамент. Поясни, для якого доброго завдання створено паличку."], ["Стародавні письмена", "Ельфійські знаки нашого світу нагадують листя та хвилі. Ліра означає світло, Аелі — листок, Нері — воду."], ["Абетка Ігнаріону", "Три вигадані знаки на малюнку відповідають словам Ліра, Аелі та Нері. Склади з них коротке послання."], ["Магія ельфів", "Ельфи доглядають ліси, читають сліди сезонів та вирощують чарівні сади. Їхнє слово Аелі означає листок."], ["Лісова майстерність", "Аелі вей — вигадана формула пробудження саду. У грі вона допомагатиме розкривати квіти."], ["Магія фей", "Феї розрізняють відтінки світла й спілкуються рухами крил. Квіткові феї доглядають бутони."], ["Крилате світло", "У природі крила деяких метеликів мають структурне забарвлення. Ліра фей — ігрова формула світляного сяйва."], ["Здібності драконів", "Дракони Ігнаріону охороняють гірські джерела. Вітряні дракони читають хмари, водні — течії."], ["Мова драконів", "Аур вен — вигадане привітання вітряного дракона. Спостерігай за формою крил і намалюй шлях польоту."], ["Світло природи", "Деякі живі організми випромінюють світло завдяки хімічним реакціям. Це біолюмінесценція."], ["Сяючий сад", "У грі світляні рослини освітлюють стежки. У реальності світлячки використовують світлові сигнали для спілкування."], ["Перші заклинання", "Ліра — ігрове світло. Нері вей — рух води. Аелі вей — розкриття квітки. Усі формули вигадані для гри."], ["Вимова", "Лі-ра, Не-рі вей, А-е-лі вей. Вибери формулу для освітлення стежки або догляду за садом."], ["Практичні завдання", "Знайди джерело світла, розпізнай три письмена та обери стихію для поливу саду."], ["Підсумок курсу", "Запиши три відкриття, намалюй власний кристал і придумай добру чарівну здібність. Бережи красу Ігнаріону."]]
 const topics=["Вербена", "Вовкобій", "Безоар", "Полин", "Лаванда", "Шавлія", "Часник", "Срібний пил", "Пелюстки сонцелілеї", "Ягоди місячниці", "Люмініт", "Срібний туман"]
 function store(books,extra={}){
   const next={...player,...extra,books,lastSaved:new Date().toISOString()}
   if(!persistHero(next))return false
   Object.assign(player,next)
   return true
 }
 function mark(key,page){
   const books=player.books||{}
   if(books.last?.[key]===page&&!key.startsWith('element'))return true
   const extra={}
   if(key.startsWith('element')){
     const elemental=ElementalState.normalize(player.elemental)
     elemental.marks[Number(key.slice(7))]=page
     extra.elemental=elemental
   }
   const read={...books.read}
   read[key+':'+page]=true
   return store({...books,read,last:{...books.last,[key]:page}},extra)
 }
 function pin(key,i,toggle=false){
   const books=player.books||{},pins={...books.pins},id=key+'-'+i
   if(toggle){
     if(pins[id])delete pins[id];else pins[id]=[key,i]
     if(!store({...books,pins}))return 'Повторити'
   }
   return pins[id]?'Зняти закладку':'Додати закладку'
 }
 function recipe(id=null){
   openAlchemy({recipeBook:true,bookPage:id,backLabel:'Закрити книгу'})
 }
 function dialog(title){
   const d=document.createElement('dialog')
   d.className='academy-shelf'
   d.setAttribute('aria-label',title)
   document.body.append(d)
   d.addEventListener('close',()=>d.remove(),{once:true})
   d.showModal()
   return d
 }
 function volume(spread=0){
   const d=dialog('Енциклопедія магічних інгредієнтів')
   d.classList.add('volume')
   const frame=document.createElement('iframe')
   frame.title='Енциклопедія · Том I'
   frame.src='./encyclopedia-v2.2.html?spread='+spread
   const receive=e=>{
     if(e.origin===location.origin&&e.source===frame.contentWindow&&e.data?.type==='ignarion-encyclopedia-close')d.close()
   }
   window.addEventListener('message',receive)
   d.addEventListener('close',()=>window.removeEventListener('message',receive),{once:true})
   addButton(d,'‹ Повернутися',()=>d.close())
   d.append(frame)
 }
 function open({ingredient,jump,leave,station=false}={}){
   const d=dialog('Книги Академії')
   if(!ingredient&&player.location==='library')mark('library',1)
   d.innerHTML='<header><button type="button">‹ Назад</button><strong>Книги Академії</strong><button type="button">Закрити ✕</button></header><section></section>'
   const [back,close]=d.querySelectorAll('button'),body=d.querySelector('section')
   const history=[]
   close.onclick=()=>d.close()
   back.onclick=()=>{const last=history.pop();if(last){last();back.hidden=!history.length}else d.close()}
   const text=(s,tag='p')=>addText(body,s,tag)
   const action=(title,fn)=>addButton(body,title,fn)
   function screen(fn){
     const old=[...body.childNodes],scroll=body.scrollTop
     if(old.length)history.push(()=>{body.replaceChildren(...old);body.scrollTop=scroll})
     body.replaceChildren();body.scrollTop=0;back.hidden=!history.length;fn()
   }
   function search(entries,placeholder){
     const input=document.createElement('input')
     input.type='search';input.placeholder=placeholder;input.setAttribute('aria-label',placeholder);body.append(input)
     const rows=entries.map(([title,fn,more])=>[action(title,fn),[title,more].join(' ').toLowerCase()])
     const empty=text('Нічого не знайдено');empty.hidden=true
     input.oninput=()=>{
       for(const [b,key] of rows)b.hidden=!key.includes(input.value.trim().toLowerCase())
       empty.hidden=rows.some(([b])=>!b.hidden)
     }
   }
   const plants=BotanyPages.map(p=>({...p,a:Course.ingredients[p.n]}))
   const volumes=[{title:'Основи магії',key:'basics',chapters:basics},
     ...ElementalCourse.books.map((b,i)=>({...b,key:'element'+i})),
     {title:'Травознавство · польовий довідник',key:'flora',chapters:plants.map(p=>[p.a.name,[p.story,p.title+' · '+p.pot+' горщик. Освітлення — '+p.light.toLowerCase()+'. Вологість — '+p.water+' %.','Проростання — '+p.start+' с. Ріст — '+p.grow+' с.',p.part+' · '+p.sign+'. '+p.prep].join('|')])}]
   const last=b=>b.key.startsWith('element')?ElementalState.normalize(player.elemental).marks[+b.key.slice(7)]:player.books?.last?.[b.key]||0
   function chapters(b){screen(()=>{
     text(b.title,'h2')
     if(last(b))action('Продовжити · '+b.chapters[last(b)][0],()=>read(b,last(b)))
     search(b.chapters.map(([title,desc],i)=>[(i+1)+' · '+title,()=>read(b,i),desc]),'Пошук у книзі')
   })}
   function read(b,i){
     screen(()=>{
       function paint(){
         body.replaceChildren();body.scrollTop=0
         text(b.title+'  ·  '+(i+1)+' / '+b.chapters.length,'small')
         if(!mark(b.key,i))text('Не вдалося зберегти сторінку.')
         const [title,desc]=b.chapters[i]
         text(title,'h2')
         if(b.key==='flora')body.append(specimen({...plants[i].a,methods:['whole']}))
         for(const line of desc.split('|'))text(line)
         if(b.key==='flora')action('Компонент і рецепти',()=>card(plants[i].a))
         const key=b.key
         const bookmark=action(pin(key,i),()=>{bookmark.textContent=pin(key,i,true)})
         const zoom=action('Більший текст',()=>{
           zoom.textContent=body.classList.toggle('enlarged')?'Звичайний текст':'Більший текст'
         })
         if(body.classList.contains('enlarged'))zoom.textContent='Звичайний текст'
         if(i>0)action('‹ Попередня',()=>{i--;paint()})
         if(i+1<b.chapters.length)action('Наступна ›',()=>{i++;paint()})
       }
       paint()
     })
   }
   function showRecipe(id){
     if(station){
       const r=Course.recipes.find(t=>t.id===id)
       screen(()=>{text(r.name,'h2');text(r.effect);for(const p of r.parts)action(p.name+' · '+p.amount+' '+p.unit,()=>card(materials.get(p.id)))})
       return
     }
     d.close()
     if(jump)jump(id);else recipe(id)
   }
   function card(a){screen(()=>{
     const plant=plants.findIndex(p=>p.a.id===a.id)
     text(a.category,'small');text(a.name,'h2')
     body.append(specimen({...a,methods:['whole']}))
     text(a.property+'. '+a.source+'.')
     const stock=text('')
     const refresh=()=>stock.textContent='У сумці · '+player.inventory.filter(i=>i.id===a.id).reduce((s,i)=>s+i.quantity,0)+'   ·   Ауріни '+aurinBalance()
     refresh()
     if(a.id==='alchemy_010')action('Том I · Лаванда · с. 11–12',()=>volume(6))
     if(plant>=0){
       action('Як вирощувати',()=>read(volumes.at(-1),plant))
       if(!station){
         const loc=GAME_DATA.locations.find(l=>l.id==='greenhouse')
         const locked=player.level<loc.level
         action(locked?'Оранжерея · рівень '+loc.level:'До оранжереї · '+a.name,()=>{
           if(player.level<loc.level)return
           d.close();leave?.()
           renderLocation('greenhouse')
           openGardenStation('seed',null,null,a.id)
         }).disabled=locked
       }
     }
     if(a.sold&&!station){
       const note=text('')
       action('Купити 1 · '+a.price+' аур.',()=>{
         if(!d.open)return
         const inventory=player.inventory.map(i=>({...i})),item=inventory.find(i=>i.id===a.id)
         if(!unlimitedAurins()&&player.coins<a.price){note.textContent='Недостатньо аурінів.';return}
         if(item)item.quantity++;else inventory.push({id:a.id,quantity:1})
         const next={...player,inventory,coins:unlimitedAurins()?player.coins:player.coins-a.price,lastSaved:new Date().toISOString()}
         if(!persistHero(next)){note.textContent='Покупку не збережено.';return}
         Object.assign(player,next);refresh();updateHeader();note.textContent='Додано до сумки.'
       })
     }
     text('Рецепти · '+a.uses.length,'h3')
     for(const r of Course.recipes)if(a.uses.includes(r.id))action(r.name,()=>showRecipe(r.id))
   })}
   function contents(){screen(()=>{
     text('Енциклопедія магічних інгредієнтів','h2')
     action('Том I · відкрити обкладинку',()=>volume())
     let n=0
     try{n=Number(localStorage.getItem('ignarion.encyclopedia.v1.page'))-1}catch{}
     if(n>=1&&n<=13)action('Продовжити · '+(topics[n-2]||'Зміст'),()=>volume(n))
     search(topics.map((v,i)=>[v+' · с. '+(3+2*i)+'–'+(4+2*i),()=>volume(i+2)]),'Пошук у томі I')
   })}
   if(ingredient){card(materials.get(ingredient));return}
   screen(()=>{
     text('Читальна зала','h2')
     if(player.books?.last?.recipe){
       const r=Course.recipes.find(t=>t.id===player.books.last.recipe)
       if(r)action('Продовжити · '+r.name,()=>showRecipe(r.id))
     }
     action('Енциклопедія магічних інгредієнтів · Том I',contents)
     action('Книга рецептів · Елара Вейл',()=>showRecipe(null))
     action('Довідник компонентів · '+materials.size,()=>screen(()=>search([...materials.values()].map(a=>[a.name,()=>card(a),a.category]),'Назва або категорія')))
     action('Знайти рецепт',()=>screen(()=>search(Course.recipes.map(r=>[r.name,()=>showRecipe(r.id),r.parts.map(a=>a.name).join(' ')]),'Назва або складник')))
     for(const b of [volumes[0],volumes.at(-1),...volumes.slice(1,-1)])action(b.title,()=>chapters(b))
     text('Мої записи','h3')
     action('Зошит зіллєваріння',()=>showRecipe('notes'))
     action('Гербарій',()=>screen(()=>{
       text('Польові записи','h2')
       for(const {a} of plants){
         const note=player.garden?.notes?.[a.id]
         action(a.name+(note?' · ✓':''),()=>card(a))
         if(note)text(note.sign+' · '+note.property)
       }
       text('Щоб додати запис, досліди врожай за столом гербарію в оранжереї.')
     }))
     action('Закладки',()=>screen(()=>{
       const pins=Object.values(player.books?.pins||{})
       if(!pins.length)text('Відкрий розділ підручника й натисни «Додати закладку».')
       for(const [key,i] of pins){
         if(key==='recipe'){const r=Course.recipes.find(t=>t.id===i);if(r)action('Рецепт · '+r.name,()=>showRecipe(i));continue}
         if(key==='volume'){action('Том I · '+(topics[i-2]||'Зміст'),()=>volume(i));continue}
         const b=volumes.find(v=>v.key===key)
         if(b?.chapters[i])action(b.title+' · '+b.chapters[i][0],()=>read(b,i))
       }
     }))
   })
 }
 function day(content){
   const hero=player,r=Course.recipes.find(t=>t.id==='ima_04'),id='alchemy_010'
   const progress=hero.books?.read||{},garden=hero.garden||{},field=hero.fieldMagic?.[r.id]
   const bag=hero.inventory.find(e=>e.id===r.id&&e.quantity>0&&(e.quality??60)>=40)
   const steps=[
     [progress['library:1'],'Відкрити «Книги» у бібліотеці',()=>{renderLocation('library');open()}],
     [progress['recipe:ima_04'],'Прочитати рецепт «Лавандовий сон»',()=>recipe(r.id)],
     [progress['volume:6'],'Знайти лаванду в томі I',()=>volume(6)],
     [progress['flora:3'],'Вивчити умови вирощування',()=>open({ingredient:id})],
     [garden.harvested?.[id],'Виростити й зібрати лаванду',()=>open({ingredient:id})],
     [garden.notes?.[id],'Занести рослину в гербарій',()=>{renderLocation('greenhouse');openGardenStation('book',null,null,id)}],
     [hero.alchemy?.best?.[r.id]>=60,'Зварити зілля й отримати оцінку',()=>{renderLocation('potions');recipe(r.id)}],
     [field,'Приспати галасливі квіти',()=>bag?renderInventory():recipe(r.id)],
     [field?.taken,'Забрати знахідку в оранжереї',renderInventory]
   ]
   const panel=document.createElement('details')
   panel.open=true
   addText(panel,'Перший навчальний день · '+steps.filter(x=>x[0]).length+' / '+steps.length,'summary')
   const i=steps.findIndex(x=>!x[0])
   if(i<0)addText(panel,'Лавандовий сон · усі кроки виконано.')
   else{
     const locked=[4,5,7,8].includes(i)&&hero.level<GAME_DATA.locations.find(l=>l.id==='greenhouse').level
     addText(panel,'Наступний крок — '+steps[i][1].toLowerCase()+'.')
     if(i===3)addText(panel,'Натисни «Як вирощувати» у картці лаванди.')
     if(i===6)addText(panel,'У рецепті можна обрати власний урожай замість навчальної порції.')
     if(i===7&&bag)addText(panel,'У сумці обери «Застосувати · Оранжерея».')
     if(i===8)addText(panel,'Відкрий «Відкриття у світі» й обери галасливі квіти.')
     addButton(panel,locked?'Оранжерея з рівня 2 · До уроків':'Продовжити день',locked?renderLessons:steps[i][2])
   }
   const list=document.createElement('details')
   addText(list,'Усі кроки','summary')
   for(const [done,title] of steps)addText(list,(done?'✓ ':'◇ ')+title)
   panel.append(list);content.append(panel)
 }
 window.addEventListener('message',e=>{
   if(!player||e.origin!==location.origin||e.data?.type!=='ignarion-volume-page'||!Number.isInteger(e.data.page)||e.data.page<1||e.data.page>13)return
   if([...document.querySelectorAll('iframe')].some(f=>f.contentWindow===e.source&&f.src.includes('encyclopedia-v2.2.html')))mark('volume',e.data.page)
 })
 return {open,mark,volume,recipe,basics,day,pin}
})()
