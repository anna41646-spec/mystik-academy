// The demonstration only owns transient practice runs. Never commit them to Academy.complete.
const Masterclass=(()=>{
const advice={
 order:['Зазирни в казан. Якого шару ще бракує?','Простеж пальцем шлях від першої дози до останньої.'],
 temp:['Стеж за числом «Зараз». Регулятор лише задає мету.','Зміни жар на одну поділку й дочекайся відгуку.'],
 stir:['Уяви циферблат на поверхні. Куди піде ложка від дванадцяти?','Веди ложку між краєм і центром, без ривків.'],
 time:['Відлік починай у межах потрібного жару.','Тримай жар рівним, поки триває відлік.'],
 dose:['Перевір одиниці. Грам і крапля мають різні звички.','Відклади зайве й звір мірку ще раз.'],
 prep:['Розділи рух на короткі рівні відрізки.','Пильнуй робочу зону інструмента.'],
 pour:['Звір силует посудини з рецептом.','Лиш місце під корок і звір рівень рідини.']
}
const lore=[
 'Колись я почав урок із порожнім казаном. За хвилину пів класу вже «бачило» в ньому зорі. Сьогодні довіряй власним очам.',
 'Мій перший термометр досі висить у вежі. Коли я кваплюся, він дзвенить. Послухай, як тихо.',
 'У скарбниці зберігають гирю завбільшки з макове зернятко. Вона врятувала три іспити й мою репутацію.',
 'Зі сходів обсерваторії видно два вихори. Відгадай, котрий повторює рух твоєї ложки?',
 'На моїй ступці є тонка риска. Так я запам’ятав, де закінчується помел і починається пил.',
 'У західному крилі свічки гаснуть від одного подиху. Зі стихіями так само. Дозуй силу.',
 'Якось я загубив одну краплю есенції. До ранку її запах видавав кожного, хто заходив до бібліотеки.',
 'У старих книгах зміни кольору записували нотами. Спробуй почути, у якому місці змінюється ритм.',
 'Майстри ставлять поруч дві проби. Сьогодні спробуй знайти відмінність, яку вони пропустили.',
 'Я залишив останню сторінку свого підручника чистою. Сподіваюся, ти підкажеш, що там записати.'
]
const pick=a=>a[Math.floor(Math.random()*a.length)]
function coach(run,s,r,guide){
 const last=run.observations?.filter(o=>o.index===run.index).at(-1)
 const key=last?.key||({add:'order',heat:'temp',stir:'stir',pour:'pour'})[s.op]||(Academy.dose.includes(s.op)?'dose':'prep')
 let n=0
 return ()=>[...(advice[key]||advice.prep),describe(r,s,guide)][Math.min(n++,2)]
}
function describe(r,s,guide){
 return (s.j!=null&&!(s.op==='add'&&s.count>1)?r.parts[s.j].name+' · ':'')+guide(r,s)
}
function sequence(r){
 const run=Academy.start(r,true)
 run.tint='#85b0ae'
 return r.steps.map((s,i)=>{
   const p=r.parts[s.j],from=run.temperature,before=run.tint,colors=[]
   if(s.op==='heat')run.temperature=s.range[0]
   if(s.op==='add'){
     for(let k=0;k<(s.count||1);k++){
       if(k===(s.count||1)-1&&!run.spent.includes(p.id))run.spent.push(p.id)
       run.tint=blendDose(run.tint,substance(p).tint,run.spent.length===r.parts.length,r)
       colors.push(run.tint)
     }
   }
   if(s.op==='pour')run.volume=s.target
   run.index++
   return {s,p,from,before,colors,temp:run.temperature,color:run.tint,spent:run.spent.slice(),volume:run.volume}
 })
}
function notes(r,guide){
 return [r.origin,...r.parts.map(p=>Academy.measure(p)+' · '+materials.get(p.id).property),...r.steps.map((s,i)=>(i+1)+'. '+describe(r,s,guide)),r.reaction+' · '+r.texture+' · '+r.effect]
}
function notebook(db,guide,open,closed){
 const d=document.createElement('dialog')
 d.className='folio'
 d.innerHTML='<form method="dialog"><button>Закрити</button></form><h2>Зошит зіллєваріння</h2>'
 const saved=Object.keys(db.verenNotes||{}).reverse()
 for(const id of saved){
   const r=Course.recipes.find(t=>t.id===id)
   if(!r)continue
   const section=document.createElement('details')
   section.open=id===open
   const note=db.verenNotes[id]
   for(const [i,t] of [r.name+(note.mark!=null?' · '+note.mark+'%':''),VerenClass.plan(r).goal,...notes(r,guide),note.review,note.answer].filter(Boolean).entries()){
     const el=document.createElement(i?'p':'summary');el.textContent=t;section.append(el)
   }
   d.append(section)
 }
 if(!saved.length)d.append('На уроці натисни «Занотувати», щоб зберегти записи.')
 document.body.append(d);d.onclose=()=>{d.remove();closed?.()};d.showModal()
}
let cache
function sprites(pack){
 return pack?.teach?Promise.resolve(pack):(cache??=fetch('../professor-pack.json?v=115').then(r=>r.json()).catch(()=>{cache=null;return {}}))
}
function show({r,root,db,btn,guide,save,link,learned,work,practice,short,resume}){
 const plan=VerenClass.plan(r),frames=sequence(r),sound=hearthSound()
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 const b=document.createElement('article')
 b.className='lesson'
 b.innerHTML=`<div class="theatre"><canvas class="stage" width="1152" height="552"></canvas>
 <canvas class="vPot"></canvas><div class="vSpecimen"></div>
 <button class="slate" aria-label="Наблизити дошку"><span></span><i></i></button>
 <div class="legend"></div></div>
 <section class="speech"><small>Альдар Верен</small><p aria-live="polite"></p><div class="responses"></div></section>
 <div class="control"><select aria-label="Етап заняття"></select></div>
 <details class="settings"><summary>Звук і темп</summary><label>Гучність <input type="range" min="0" max="1" step=".05"></label>
 <label><input type="checkbox"> Голос українською</label><select aria-label="Темп показу"><option value="1">Звичайний</option><option value="2">Удвічі швидше</option><option value=".65">Повільний</option></select></details>`
 root.append(b)
 const $=q=>b.querySelector(q),canvas=$('.stage'),g=canvas.getContext('2d'),choices=$('.responses'),nav=$('.control'),select=$('select'),line=$('.speech p'),slate=$('.slate'),sample=$('.vSpecimen'),kettle=$('.vPot')
 const illustrations={},bg=new Image()
 const sheet=new Image();sheet.src='art/veren.webp'
 bg.src='../potions-room.png'
 sprites(link?.instructor).then(pack=>{for(const k of ['teach','hello','start','think','praise','no','nod','idle-S','walk-W','walk-E','idle-E','warn']){
   const i=new Image();i.src=pack[k];illustrations[k]=i
 }})
 const voice=$('[type=checkbox]'),volume=$('input'),synth=window.speechSynthesis
 volume.value=sound.volume
 volume.oninput=()=>{sound.volume=+volume.value;if(!sound.volume)synth?.cancel()}
 function speak(){
   if(!voice.checked||!synth)return
   synth.cancel()
   if(!sound.volume)return
   const u=new SpeechSynthesisUtterance(line.textContent)
   u.lang='uk-UA';u.volume=sound.volume;u.rate=.95
   u.voice=synth.getVoices().find(v=>/^uk/i.test(v.lang))||null
   synth.speak(u)
 }
 function voices(){voice.disabled=!synth?.getVoices().some(v=>/^uk/i.test(v.lang));voice.parentNode.title=voice.disabled?'Потрібен український голос пристрою':''}
 voices();synth?.addEventListener('voiceschanged',voices)
 voice.onchange=()=>voice.checked?speak():synth?.cancel()
 b.addEventListener('pointerdown',sound.unlock)
 const name=link?.studentName,mark=db.best[r.id],memory=db.verenNotes?.[r.id]
 const mistake=memory?.review&&memory.mark<90?memory.review:''
 const address=name?'Вітаю, '+name+'! ':'Вітаю! '
 const pages=[
   {title:'Зустріч',pose:'hello',text:address+(mistake?'З минулої спроби я занотував ось що. '+mistake+' ':mark?'Твій рекорд — '+mark+'%. Спробуєш передбачити кожну зміну до мого руху? ':memory?.review?'Пригадай нашу минулу спробу. '+memory.review+' ':pick(['Постав сумку біля дверей. Сьогодні довірю тобі мій казан. ','Підійди ближче. Звідти ти побачиш найпершу іскру. ']))+'Сьогодні готуємо «'+r.name+'». '+r.effect+'.',lines:[r.name,plan.goal,'✧  '+r.reaction+'  ✧']},
   {title:'Біля дошки',pose:'teach',text:Academy.lesson(r)[1]+' '+plan.retry,lines:[r.name,...r.parts.map(Academy.measure)]},
   ...r.parts.map((p,j)=>({title:'Зразок '+(j+1)+' · '+p.name,p,pose:'start',text:materials.get(p.id).property+'. '+r.steps.filter(s=>s.j===j&&s.op!=='add').map(s=>guide(r,s)).join(' ')+' У казані це доза №'+(r.steps.filter(s=>s.op==='add').findIndex(s=>s.j===j)+1)+'.',lines:[Academy.measure(p),...r.steps.filter(s=>s.j===j).map(s=>Course.tools[s.op])]})),
   ...frames.map((f,i)=>({title:(i+1)+' · '+Course.tools[f.s.op],f,pose:'teach',text:describe(r,f.s,guide)+' '+(f.s.op==='pour'?'Бачиш, як проявляється ознака готовності? '+r.reaction+'.':f.s.op==='stir'?'Рахую лише замкнені кола.':f.s.op==='heat'?'Звір показ термометра, перш ніж рухатися далі.':''),lines:[Course.tools[f.s.op],describe(r,f.s,guide)]})),
   {title:'Перевір себе',pose:'think',text:plan.q,lines:[plan.kind,plan.goal,'?']},
   {title:'Твоя черга',pose:'nod',text:'Спробуймо разом із навчальними запасами. Коли будеш готова, повтори рецепт самостійно. '+(r.exam?'На іспиті я мовчатиму до завершення.':'Для заліку потрібно 60%.'),lines:[r.name,r.texture,r.reaction]}
 ]
 const end=pages.length-1,first=2+r.parts.length
 pages.forEach((p,i)=>select.add(new Option(p.title,i)))
 let index=0,elapsed=0,clock=0,raf,last=0,paused=false,auto=false,fx,visible=0,oldX=210,x=210,pose='',ready=false,impact=0,lastSound=-1
 const state={temp:20,goal:20,color:'#85b0ae',paused:false,done:false}
 function pause(value){
   paused=value;state.paused=value;hold.textContent=value?'Продовжити':'Пауза'
   sound.mute(value)
   if(voice.checked)value?synth?.pause():synth?.resume()
 }
 function remember(){
   db.verenNotes??={}
   db.verenNotes[r.id]??={}
   save()
 }
 function visit(i,play=false){
   if(!pages[i])return
   index=i;select.value=i;elapsed=impact=visible=0;lastSound=-1;auto=play
   pause(false);oldX=x
   const p=pages[i],f=p.f
   pose=p.pose;line.textContent=p.text;choices.replaceChildren()
   b.querySelector('small').textContent='Альдар Верен  ·  '+p.title
   slate.firstChild.textContent=p.lines.join('\n')
   slate.querySelector("i").hidden=false
   if(i===1){
     const heat=r.steps.filter(s=>s.op==='heat').map(s=>s.range[0]+'°')
     const stir=r.steps.filter(s=>s.op==='stir').map(s=>(s.dir===1?'↻':'↺')+s.turns)
     slate.firstChild.textContent+='\n'+heat.join(' → ')+'   '+stir.join('  ')
   }
   slate.firstChild.style.fontSize=i===1?'2.45cqw':''
   slate.classList.toggle('compact',!!(p.p||f))
   slate.style.setProperty('--reveal','0%');slate.firstChild.style.clipPath='inset(0 100% 0 0)'
   sample.replaceChildren();sample.className='vSpecimen';sample.removeAttribute('style')
   kettle.hidden=!f||!['add','stir','heat','pour'].includes(f.s.op)
   $('.legend').textContent=''
   if(f){
     Object.assign(state,{temp:f.from,goal:f.temp,color:f.before,done:false})
     if(!fx&&!kettle.hidden){
       fx=window.mountIgnarionCauldron(kettle,()=>state)
       fx.ready.then(()=>ready=true,()=>$('.legend').textContent='Не вдалося завантажити казан')
     }
     fx?.reset()
     const tool=({cut:'knife',grind:'pestle',press:'press',sift:'sieve',measure:'cup',weigh:'weight',filter:'filter',distil:'still',drop:'dropper',pour:bottleNames[r.flask]})[f.s.op]
     if(tool){
       if(f.s.op==='grind'||f.s.op==='cut')sample.append(art(f.s.op==='cut'?'board':'mortar').cloneNode())
       if(f.p)sample.append(specimen({...f.p,methods:['whole']}))
       sample.append(art(tool).cloneNode());sample.classList.add(f.s.op)
     }else if(f.p)sample.append(specimen(f.p))
   }else if(p.p)sample.append(specimen({...p.p,methods:['whole']}))
   if(i===end-1){
     let tries=0
     for(const a of plan.choices)btn(a,()=>{
       if(a!==plan.ans){pose='no';elapsed=0;line.textContent=++tries===1?plan.retry:describe(r,plan.s,guide);slate.firstChild.textContent=a+'  ✕\n'+plan.goal;speak();return}
       pose='praise';elapsed=0;line.textContent=pick(['Влучно! ','Саме так. ','Ти помітила головне. '])+describe(r,plan.s,guide)
       slate.firstChild.textContent=plan.ans+'  ✓';choices.replaceChildren();remember()
       db.verenNotes[r.id].answer=plan.q+' — '+plan.ans;save();speak()
     },'',choices)
   }
   if(i===end){
     if(!reduced){
       const sponge=document.createElement('em')
       sponge.className='eraser';slate.append(sponge)
       sponge.animate([{top:'0%'},{top:'85%'}],{duration:900}).finished.then(()=>sponge.remove()).catch(()=>sponge.remove())
     }
     learned();remember()
     if(!practice&&db.run?.id!==r.id&&!db.paused?.[r.id])btn('Разом з Альдаром',()=>launch(true),'primary',choices)
     btn(db.run?.id===r.id||db.paused?.[r.id]?'Продовжити роботу':!practice&&Academy.open(db,r)?'Самостійна робота':'Тренування',()=>launch(!Academy.open(db,r)),'',choices)
   }
   next.hidden=i===end;next.textContent=i===first-1?'Показати варіння':i===end-1?'До практики':'Далі ›'
   prev.disabled=i===0
   db.verenPage={id:r.id,index:i,practice};save();speak()
 }
 function launch(practice){delete db.verenPage;learned();save();work(practice)}
 const control=(t,fn,c='')=>btn(t,fn,c,nav)
 const prev=control('‹',()=>visit(index-1)),hold=control('Пауза',()=>pause(!paused)),next=control('Далі ›',()=>visit(index+1,index+1>=first&&index+1<end-1),'primary')
 prev.setAttribute('aria-label','Попередній етап')
 control('Повторити',()=>visit(index,auto))
 control('Запитати',()=>{
   pause(true)
   const d=document.createElement('dialog');d.className='folio'
   const answer=document.createElement('p')
   for(const [q,a] of [['Звідки рецепт?',r.origin],['Як упізнати готовність?',r.reaction+' · '+r.texture],['Де легко помилитися?',plan.retry],['Історія професора',lore[r.level-1]],...r.parts.map(p=>[p.name,materials.get(p.id).property])])btn(q,()=>answer.textContent=a,'',d)
   d.append(answer);btn('Повернутися',()=>d.close(),'primary',d);b.append(d);d.onclose=()=>{d.remove();pause(false)};d.showModal()
 })
 control('Занотувати',()=>{remember();pause(true);notebook(db,guide,r.id,()=>pause(false))})
 control('Перейти до практики',()=>visit(end))
 control('Короткий розбір',short)
 slate.onclick=()=>{
   pause(true);const d=document.createElement('dialog');d.className='folio'
   const text=document.createElement('p');text.style.whiteSpace='pre-line';text.textContent=slate.firstChild.textContent
   d.append(text);btn('До зошита',()=>{remember();d.close();pause(true);notebook(db,guide,r.id,()=>pause(false))},'',d)
   btn('Закрити',()=>{pause(false);d.close()},'',d);b.append(d);d.onclose=()=>{d.remove();closed?.()};d.showModal()
 }
 select.onchange=()=>visit(+select.value)
 function draw(t){
   raf=requestAnimationFrame(draw)
   if(document.hidden||paused){last=t;return}
   if(last&&t-last<32)return
   const dt=Math.min(.09,(t-last)/1000)*Number($('.settings select').value);last=t
   const page=pages[index],f=page.f,s=f?.s
   if(!kettle.hidden&&!ready){state.paused=true;return}
   state.paused=kettle.hidden
   elapsed+=dt;clock+=dt
   const dest=index===1?395:page.p?250:f?390:205
   const walk=reduced?0:Math.abs(oldX-dest)/200
   const moving=elapsed<walk
   x=moving?oldX+(dest-oldX)*elapsed/walk:dest
   const a=Math.max(0,elapsed-walk),dur=Math.max(3,(s?.turns||0)*.86,(s?.count||0)*.55),u=Math.min(1,a/dur)
   if(bg.naturalWidth)g.drawImage(bg,0,0,bg.width,bg.height*.94,0,0,1152,552)
   g.fillStyle='#150e0a40';g.fillRect(0,0,1152,552)
   const reveal=reduced?1:Math.min(1,a/(index===1?4:1.75))
   const step=Math.floor(reveal*40)
   if(step!==visible){
     visible=step;slate.style.setProperty('--reveal',step*2.5+'%')
     const rows=slate.firstChild.textContent.split('\n').length
     const lineNumber=Math.floor(reveal*rows),progress=reveal*rows-lineNumber
     const top=100*lineNumber/rows,bottom=100*(lineNumber+1)/rows
     slate.firstChild.style.clipPath=step===40?'none':`polygon(0 0,100% 0,100% ${top}%,${progress*100}% ${top}%,${progress*100}% ${bottom}%,0 ${bottom}%)`
     slate.querySelector("i").style.left=5+90*progress+'%'
     slate.querySelector("i").style.top=(slate.firstChild.offsetTop+slate.firstChild.offsetHeight*(lineNumber+.64)/rows)+'px'
     slate.querySelector("i").hidden=step===40
     if(index===1&&step%3===0)sound.rush(4100,.12,.038)
   }
   const key=moving?(dest>x?'walk-E':'walk-W'):a<1.6||index===1&&a<4||f&&u<1?pose:'idle-S'
   const img=illustrations[key]
   if(img?.naturalWidth){
     const n=reduced?3:Math.floor((moving?elapsed*8:key==='idle-S'?clock*2:a*5.4))%8
     g.fillStyle='#11090588';g.beginPath();g.ellipse(x,505,89,13,0,0,7);g.fill()
     const row=(index===1&&a<=4||index===end&&a<.9)?0:s?.op==='stir'?1:index===0&&a>1.6?2:-1
     if(!moving&&sheet.naturalWidth&&row>=0){
       const cell=reduced?1:row===0?Math.min(3,Math.floor(a)):Math.floor(a*(row===1?5:2))%4
       g.drawImage(sheet,cell*362,row*362,362,362,x-202,104,404,404)
     }else g.drawImage(img,n%4*256,(n>>2)*256,256,256,x-218,80,436,436)
   }
   const beat=Math.floor(a*3)
   if(moving&&Math.floor(elapsed*3)!==lastSound){lastSound=Math.floor(elapsed*3);sound.rush(170,.17,.18)}
   if(!moving&&beat!==lastSound){
     lastSound=beat
     if(beat===0&&page.p)sound.play(1550,.24,.055,.99)
     if(beat===0&&index===0)sound.rush(1450,.34,.06)
     if(f&&u<1&&kettle.hidden)sound.rush(s.op==='grind'?750:280,.22,.11)
     if(s?.op==='stir'&&u<1)sound.rush(680,.36,.065)
     if(s?.op==='pour'&&beat===5){sound.play(810,.48,.11,1.98);sound.play(1610,.6,.04,1.01)}
   }
   if(page.p){
     const grab=Math.min(1,a/.9),present=Math.min(1,Math.max(0,(a-.9)/1.4))
     sample.style.transform=reduced?'':`translate(${-250+100*grab+150*present}%,${-47*(1-grab)-26*Math.sin(present*Math.PI)}%) scale(${.26+.4*grab+.34*present}) rotate(${(grab-present)*17}deg)`
   }
   if(f){
     const count=f.colors.length
     if(count){
       const portion=Math.min(count-1,Math.floor(u*count)),v=u*count-portion
       sample.style.opacity=v>.72?'0':'1'
       sample.style.transform=`translate(${-155+235*v}%,${-55+130*v*v}%) rotate(${v*94}deg)`
       if(v>=.72&&impact<=portion){
         impact=portion+1;state.color=f.colors[portion]
         fx.drop({x:627,y:504},{life:1320,float:10,w:100,angle:.2,size:220,icon:null,tint:substance(f.p).tint});sound.play(250,.19,.12,2.4)
       }
     }
     if(s.op==='heat')state.temp=f.from+(f.temp-f.from)*Math.min(1,u*1.55)
     if(s.op==='stir'){
       const angle=u*s.turns*2*Math.PI*s.dir
       if(u<1)fx.move({x:627+210*Math.cos(angle),y:504+125*Math.sin(angle)},s.dir*3)
       else fx.end()
     }
     if(kettle.hidden&&sample.lastChild&&!reduced){
       const angle=u*Math.PI*2*Math.min(6,s.target||2)
       sample.lastChild.style.transform=`translate(${s.op==='grind'?20*Math.cos(angle):0}%,${-30+20*Math.sin(angle)}%) rotate(${12*Math.sin(angle)}deg)`
     }
     if(s.op==='pour'){
       if(u>.07&&u<.95){
         g.strokeStyle=r.color;g.lineWidth=7;g.beginPath();g.moveTo(834,320);g.quadraticCurveTo(965,228,989,373);g.stroke()
       }
       sample.style.transform='translateX(70%)'
       sample.style.setProperty('--ink',r.color);sample.style.setProperty('--fill',u*64+'%')
     }
     if(!kettle.hidden){
       state.done=s.op==='pour'||!!s.final&&u===1
       sound.heat(state.temp/120,dt)
       $('.legend').textContent=Math.round(state.temp)+' °C  ·  '+(count?impact+' / '+count:s.op==='stir'?Math.floor(u*s.turns)+' / '+s.turns+' об.':s.op==='pour'?Math.round(u*f.volume)+' мл':s.duration?Math.floor(Math.max(0,(u-.65)/.35)*s.duration+.001)+' с':r.texture)
     }
   }
   if(auto&&a>dur+1.25&&(!voice.checked||!synth?.speaking))visit(index+1,index+1<end-1)
 }
 visit(resume&&db.verenPage?.id===r.id&&pages[db.verenPage.index]?db.verenPage.index:0)
 raf=requestAnimationFrame(draw)
 return ()=>{cancelAnimationFrame(raf);fx?.destroy();sound.close();if(voice.checked){synth.resume();synth.cancel()}synth?.removeEventListener('voiceschanged',voices)}
}
function face(target,kind){
 const portrait=new Image();portrait.className='verenFace';portrait.alt='Альдар Верен'
 sprites(window.frameElement?.academy?.instructor).then(pack=>{if(target.isConnected&&pack['portrait-'+kind])portrait.src=pack['portrait-'+kind]})
 target.prepend(portrait)
}
return {show,sequence,coach,notes,notebook,face}
})()
