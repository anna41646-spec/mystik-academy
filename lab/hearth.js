// One hearth per visit. All doses commit on impact, not on pointerdown.
function blendDose(color,tint,final,r){return final?r.color:'#'+[1,3,5].map(i=>Math.round(parseInt(color.slice(i,i+2),16)*.49+parseInt(tint.slice(i,i+2),16)*.51).toString(16).padStart(2,'0')).join('')}
function hearthSound(){
 let ctx,volume=.42,bus,buffer,fire,boil,muted=false
 try{volume=Number(localStorage.getItem('ignarion.lab.sound')??.42)}catch{}
 function noise(freq,q,level){
   const src=ctx.createBufferSource(),f=ctx.createBiquadFilter(),v=ctx.createGain()
   src.buffer=buffer;src.loop=true;f.type='bandpass';f.frequency.value=freq;f.Q.value=q
   v.gain.value=level;src.connect(f).connect(v).connect(bus);src.start()
   return {src,v}
 }
 function unlock(){
   if(!volume)return
   try{
     if(!ctx){
       ctx=new (window.AudioContext||window.webkitAudioContext)()
       bus=ctx.createGain();bus.gain.value=muted?0:volume;bus.connect(ctx.destination)
       buffer=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate)
       const samples=buffer.getChannelData(0)
       for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
       fire=noise(300,1,0);boil=noise(940,2,0)
     }
     if(ctx.state==='suspended')ctx.resume().catch(()=>{})
   }catch{}
 }
 function play(hz,seconds=.14,amount=.13,ratio=1.65){
   if(!bus||!volume)return
   const now=ctx.currentTime,osc=ctx.createOscillator(),v=ctx.createGain()
   osc.frequency.setValueAtTime(hz,now);osc.frequency.exponentialRampToValueAtTime(hz*ratio,now+seconds)
   v.gain.setValueAtTime(0,now);v.gain.linearRampToValueAtTime(amount,now+.009)
   v.gain.exponentialRampToValueAtTime(.0001,now+seconds)
   osc.connect(v).connect(bus);osc.start();osc.stop(now+seconds)
 }
 function rush(freq,len,level=.1){
   if(!bus||!volume)return
   const {src,v}=noise(freq,1,level)
   v.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+len);src.stop(ctx.currentTime+len)
 }
 return {unlock,play,rush,get volume(){return volume},set volume(v){
   volume=v;try{localStorage.setItem('ignarion.lab.sound',String(v))}catch{}
   unlock();if(bus)bus.gain.value=muted?0:v
 },heat(h,dt){
   if(!boil)return
   fire.v.gain.value=h*.065;boil.v.gain.value=h*h*.1
   if(Math.random()<dt*h*h*12)play(125+Math.random()*165,.086,.055*h)
   if(Math.random()<dt*h*3)rush(2200,.05,.024)
 },mute(flag){muted=flag;if(bus)bus.gain.value=flag?0:volume},close(){if(ctx)ctx.close().catch(()=>{})}}
}
function hearth(r,run,first,finish,expire,save,guide,leave,abandon,single=false){
 const root=document.getElementById('lab'), link=window.frameElement?.academy
 const $=id=>document.getElementById(id)
 const audio=hearthSound(), events=new AbortController()
 const listen=(el,ev,fn)=>el.addEventListener(ev,fn,{signal:events.signal})
 const clamp=(n,a=0,b=1)=>Math.min(b,Math.max(a,n)),tau=2*Math.PI
 const storeEnabled=link?.stock&&!run.practice&&run.supplies
 const stock=p=>!storeEnabled||!materials.get(p.id).sold||run.supplies[p.id]?1:link.stock(p.id)
 const stage=document.createElement('section')
 stage.className='hearth'
 root.replaceChildren(stage)
 stage.innerHTML='<header><button id="rest" aria-label="Пауза">Ⅱ</button><div><small id="step"></small><h2></h2></div><button id="book">Рецепт</button></header><progress id="steps"></progress>'+
 '<div class="order"><div id="task"></div><small id="coach"></small></div>'+
 '<div id="rack"></div><div class="scene"><div id="pot"><canvas id="kettle"></canvas><canvas id="fall" width="1000" height="1000"></canvas><div id="tool"></div><div id="loading">Готуємо казан…</div></div></div>'+
 '<div class="gauge"><div id="feedback" aria-live="polite"></div><div id="readings"><div>Зараз<b id="current"></b></div><div>Ціль<b id="target"></b></div><div>Регулятор<b id="set"></b></div></div>'+
 '<div id="thermo"><button aria-label="Знизити на один градус">−</button><div id="rail"><i></i><input aria-label="Температура" type="range" min="20" max="120" step="1"><div class="numbers"><span>20</span><span>40</span><span>60</span><span>80</span><span>100</span><span>120</span></div></div><button aria-label="Підвищити на один градус">+</button></div>'+
 '<div id="statusLine"><span id="clock"></span><span id="count"></span><button id="bag">Сумка</button></div><progress id="progress" max="1"></progress></div><dialog></dialog>'
 stage.querySelector('h2').textContent=r.name
 const modal=stage.querySelector('dialog'),slider=stage.querySelector('input'),fx=$('fall').getContext('2d')
 const guided=single||run.practice||(!run.independent&&Course.recipes.slice(0,3).some(x=>x.id===r.id))
 $('target').parentElement.hidden=!guided
 stage.querySelector('#rail i').hidden=!guided
 const mount=link?parent.mountIgnarionCauldron:window.mountIgnarionCauldron
 let s=first,alive=true,ready=false,paused=false,ending=0,anim,hand,frameID,notice=0,last=0,autosave=0,clock=0
 let m,part,drops,spoons,qty,lo,hi,locked=false,tool,level=run.temperature??20
 let color=run.tint||'#85b0ae',goal=run.setpoint??level
 art('flask-conical')
 const pot=mount($('kettle'),()=>({temp:level,goal,color,paused:paused||document.hidden,done:ending>0&&!!s.final}))
 pot.ready.then(()=>{if(alive){ready=true;$('loading').remove();paintTool()}},()=>{if(alive)$('loading').textContent='Казан не завантажився. Перевір з’єднання й відкрий урок знову.'})
 function note(str){$('feedback').textContent=str;notice=clock+2.3}
 function fine(k,v,label,actual){
   const expected=k==='temp'?hi:k==='time'?s.duration:k==='order'?part?.name:k==='stir'?s.turns:undefined
   Academy.penalize(run,k,v,label,expected,actual??(k==='temp'?Math.round(level):k==='time'?m.hold:k==='stir'?Math.round(m.arc/tau*10)/10:undefined));note('Альдар · '+label);audio.play(235,.19,.09,.63)}
 function spoil(reason){
   stop();expire(reason)
 }
 function strike(reason){
   if(single)return
   run.faults=(run.faults||0)+1
   if(run.faults>=3){spoil('Три серйозні помилки. '+reason);return}
   note(reason+' · '+run.faults+' із 3')
   if(!r.exam||run.practice){
     $('coach').textContent=run.faults===1?'Альдар · Зупинись і перевір останній рух.':'Альдар · '+guide(r,s)+(part?' '+part.name:'')
     Masterclass.face($('coach'),'stern')
   }
   checkpoint()
 }
 function checkpoint(){run.temperature=level;run.setpoint=goal;run.tint=color;save();delete run.consume}
 function cancel(){
   if(hand?.ghost)hand.ghost.remove()
   hand=null;pot.end();$('pot')?.classList.remove('over')
   stage.querySelectorAll('.lifting').forEach(e=>e.classList.remove('lifting'))
 }
 function stop(){
   if(!alive)return
   alive=false;cancel();events.abort();pot.destroy();cancelAnimationFrame(frameID);audio.close()
   if(modal.open)modal.close()
 }
 function pause(){
   paused=true;cancel();audio.mute(true);checkpoint()
 }
 function resume(){
   if(document.hidden||modal.open)return
   paused=false;last=performance.now();audio.mute(false)
 }
 listen(window,'blur',pause);listen(window,'focus',resume)
 listen(document,'visibilitychange',()=>document.hidden?pause():resume())
 listen(window,'pagehide',pause);listen(window,'pageshow',resume)
 listen(window,'resize',cancel)
 listen(stage,'pointerdown',audio.unlock)
 function action(text,fn){
   const b=document.createElement('button');b.textContent=text;b.onclick=fn;modal.append(b);return b
 }
 function menu(which){
   pause();modal.innerHTML='<h2>'+r.name+'</h2>'
   if(which==='book'){
     r.steps.forEach((v,i)=>{
       const item=document.createElement('p');item.textContent=(i+1)+'. '+(v.op==='add'?r.parts[v.j].name+' · '+(v.count||1)+' '+(v.unit||'порція'):guide(r,v))
       if(i===run.index)item.style.color='#efc77e'
       modal.append(item)
     })
   }else if(which==='bag'){
     modal.insertAdjacentHTML('beforeend','<p>Запас на одну спробу · '+(link?.balance()??'тренування')+' аур.</p>')
     for(const p of r.parts){
       const a=materials.get(p.id),used=run.spent.includes(p.id)||run.paid===p.id
       const b=action(p.name+' · '+(used?'додано':stock(p)?'є в сумці':'придбати за '+a.price+' аур.'),()=>{
         if(link.purchase(p.id)){audio.play(610);menu('bag');rack()}else b.textContent='Недостатньо аурінів'
       })
       b.prepend(specimen(p));b.disabled=!!(used||stock(p))
     }
   }else{
     modal.insertAdjacentHTML('beforeend','<p>Нагрівання й час зупинено</p><label>Гучність ефектів <input type="range" min="0" max="1" step=".05" value="'+audio.volume+'"></label>')
     modal.querySelector('input').oninput=e=>audio.volume=+e.target.value
     action('Звук увімк. / вимк.',()=>{audio.volume=audio.volume?0:.42;modal.querySelector('input').value=audio.volume})
     action('Зберегти й вийти',()=>{checkpoint();leave()})
     if(abandon)action('Завершити спробу',()=>{modal.innerHTML='<p>Відмовитися від цієї суміші?</p>';action('Так, завершити',abandon);action('Повернутися',()=>modal.close())})
   }
   action('Продовжити',()=>modal.close()).className='primary'
   if(!modal.open)modal.showModal()
 }
 modal.onclose=resume
 for(const id of ['rest','book','bag'])$(id).onclick=()=>menu(id)
 function rack(){
   const row=$('rack');row.replaceChildren()
   row.classList.toggle('many',r.parts.length>4)
   const left=r.parts
   for(const p of left){
     const b=document.createElement('button');b.dataset.id=p.id;b.className='sample'
     if(run.spent.includes(p.id)){b.disabled=true;b.classList.add('used')}else if(p===part&&!locked)b.classList.add('wanted')
     const label=document.createElement('span')
     label.textContent=p.name
     const n=document.createElement('small')
     n.textContent=b.disabled?'✓':!stock(p)&&run.paid!==p.id?'Крамниця':(p===part&&qty>1?(qty-m.served)+' '+s.unit:p.amount+' '+p.unit)
     b.append(specimen(p),label,n);row.append(b)
   }
   
   row.style.setProperty('--cols',Math.min(4,left.length)||1)
 }
 function paintTool(){
   $('tool').replaceChildren();tool=null
   if(drops||spoons){
     tool=document.createElement('div');tool.className=drops?'pipette':'scoop'
     tool.setAttribute('aria-label',drops?'Піпетка':'Мірна ложка')
     const img=drops?art('dropper'):pot.ladle
     if(img)tool.append(img.cloneNode())
     tool.append(document.createElement('i'));$('tool').append(tool)
     if(drops){tool.style.left=m.x/12.54+'%';tool.style.top=m.y/12.54+'%';tool.style.setProperty('--ink',substance(part).tint);tool.style.setProperty('--fill',m.full/7)}
     else{tool.classList.toggle('filled',!!m.loaded);if(m.loaded)tool.append(specimen(part))}
   }else if(s.op==='stir'){
     $('tool').innerHTML='<div class="turn">'+(s.dir>0?'↻':'↺')+'</div>'
   }
 }
 function setup(){
   m=run.phase??={served:run.portions||0,full:7,x:627,y:504,arc:0,spinTime:0,hold:0,hot:0}
   // Credit already traced arcs from 0.9.111 without replaying the old motion.
   if(s.op==='stir'&&m.input!=null){
     m.arc=clamp(m.input,0,tau*s.turns)
     delete m.input;delete m.net;delete m.angle;delete m.radius
   }
   part=s.op==='add'?r.parts[s.j]:null
   qty=s.count||1;drops=s.unit==='кр.';spoons=s.unit==='ложки'
   locked=!!run.independent||r.exam&&!run.practice&&r.level>=5
   ;[lo,hi]=s.range||[Math.round(level),Math.round(level)]
   if(s.op!=='heat')goal=level=Math.round(level)
   slider.disabled=s.op!=='heat';slider.value=goal
   stage.querySelectorAll('#thermo button').forEach(b=>b.disabled=slider.disabled)
   $('rail').style.setProperty('--lo',lo-20+'%');$('rail').style.setProperty('--band',Math.max(1,hi-lo)+'%')
   $('step').textContent=(run.practice?'Тренування':'Крок')+' · '+(run.index+1)+' / '+r.steps.length
   if(run.brewLimit!=null&&run.remaining==null)$('clock').textContent='Після додавання · '+run.brewLimit+' с'
   $('steps').max=r.steps.length;$('steps').value=run.index
   $('progress').style.visibility=!guided&&s.op==='heat'&&!s.duration?'hidden':''
   $('target').textContent=(lo===hi?lo:lo+'–'+hi)+' °C'
   $('task').textContent=locked?'Самостійно · '+Course.tools[s.op]:part?(drops?'Додай '+qty+(qty===5?' крапель · ':' краплі · '):spoons?'Додай '+qty+' ложки · ':'Додай у казан · ')+part.name:guide(r,s)
   $('coach').textContent=drops?'Натискай на грушу піпетки':spoons?'Перенеси ложку до компонента, а тоді над зіллям':part?'Перетягни компонент на поверхню зілля':s.op==='stir'?'Веди ложку плавно · близько 2 с на оберт':'Встанови нагрівання під казаном'
   $('feedback').textContent='';notice=0
   if(!single){
     const mentor=$('coach'),hint=Masterclass.coach(run,s,r,guide)
     if(locked)mentor.textContent=r.exam?'Іспит · без підказок':'Альдар спостерігає · підказка'
     else mentor.textContent='Альдар · '+mentor.textContent
     if(!r.exam||run.practice){
       mentor.setAttribute('role','button');mentor.tabIndex=0
       mentor.onclick=()=>{mentor.textContent='Альдар · '+hint()}
       mentor.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();mentor.click()}}
     }
   }
   if(!single)Masterclass.face($('coach'),run.faults?'thought':run.index?'happy':'neutral')
   rack();paintTool()
   if((part&&m.served>=qty)||(s.op==='stir'&&m.arc>=tau*s.turns-.06))ending=.5
 }
 setup()
 function adjust(n){
   if(paused||ending||slider.disabled||!ready)return
   slider.value=goal=clamp(Math.round(n),20,120);checkpoint()
 }
 slider.oninput=()=>adjust(+slider.value)
 stage.querySelector('#thermo button').onclick=()=>adjust(goal-1)
 stage.querySelector('#thermo button:last-child').onclick=()=>adjust(goal+1)


 function stirRadius(p){return Math.hypot((p.x-627)/341,(p.y-504)/221)}
 function steer(p,now){
   const rad=stirRadius(p),scale=rad>.95?.95/rad:1
   const tip={x:627+(p.x-627)*scale,y:504+(p.y-504)*scale}
   const elapsed=Math.max(0,now-hand.moved)/1000
   hand.moved=now
   // Keep the spoon in contact through the centre and over the rim.
   // Crossing the middle or moving far outside never earns a turn.
   if(rad<.19 && hand.prev!=null && !run.lostArc){
     run.lostArc=true
     Academy.observe(run,'stir','Дуга через центр',s.turns,Math.round(m.arc/tau*10)/10)
     if(!r.exam)note('Ложка перетнула центр. Продовж коло вздовж краю.')
   }
   if(rad>1.38||rad<.19){hand.prev=null;pot.move(tip);return}
   const a=Math.atan2((p.y-504)/221,(p.x-627)/341),prev=hand.prev
   hand.prev=a
   if(prev==null){pot.move(tip);return}
   const d=Math.atan2(Math.sin(a-prev),Math.cos(a-prev))
   if(Math.abs(d)>1.25){pot.move(tip);return}
   pot.move(tip,d/Math.max(.008,elapsed))
   const change=d*s.dir
   m.arc=clamp(m.arc+change,0,tau*s.turns)
   hand.wrong=Math.max(0,hand.wrong-change)
   m.spinTime+=Math.min(.24,elapsed)
   if(hand.wrong>1.3&&!hand.warned){
     fine('stir',r.penalties.reverse,'Зміни напрямок ложки');hand.warned=true
   }
   if(hand.wrong>=tau-.06){
     hand.wrong=0
     strike('Повний оберт у хибний бік')
     if(!alive)return
   }
   if(change>.04&&hand.wrong===0)hand.warned=false
   if(clock>hand.sound){if(rad>.93)audio.play(1450,.1,.036,.83);audio.rush(630,.15,.13);hand.sound=clock+.14}
   if(m.arc>=tau*s.turns-.06){
     const speed=s.turns/Math.max(.01,m.spinTime)
     if(s.speed&&(speed<s.speed[0]||speed>s.speed[1]))fine('stir',r.penalties.speed,'Темп ложки поза діапазоном')
     m.arc=tau*s.turns;complete()
   }
 }
 function place(e){
   const p=pot.point(e)
   if(hand.type==='stir'){steer(p,e.timeStamp);return}
   if(hand.type==='pipette'){
     if(Math.hypot(hand.cx-e.clientX,hand.cy-e.clientY)>7)hand.shift=true
     if(hand.shift){
       const x=hand.x+p.x-hand.start.x,y=Math.max(402,hand.y+p.y-hand.start.y)
       if(pot.inside({x,y})){m.x=x;m.y=y;tool.style.left=x/12.54+'%';tool.style.top=y/12.54+'%'}
     }
     return
   }
   hand.ghost.style.left=e.clientX+'px';hand.ghost.style.top=e.clientY+'px'
   $('pot').classList.toggle('over',pot.inside(p))
 }
 stage.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0||paused||!ready||ending||anim||hand||modal.open)return
   const item=e.target.closest('.sample:not(:disabled)'),picked=e.target.closest('.pipette,.scoop')
   const p=pot.point(e)
   let type
   if(s.op==='stir'&&stirRadius(p)<=1.18)type='stir'
   else if(part){
     if(picked)type=drops?'pipette':'scoop'
     else if(item){
       if(!stock(r.parts.find(a=>a.id===item.dataset.id))&&run.paid!==item.dataset.id){menu('bag');return}
       if(drops||spoons){
         if(item.dataset.id!==part.id){note('Звір компонент із рецептом');return}
         if(drops){m.full=7;paintTool();checkpoint();audio.rush(1400,.19);return}
         if(!m.loaded){m.loaded=true;paintTool();note('Тепер перенеси ложку над зіллям');checkpoint();return}
         type='scoop'
       }else type='sample'
     }
   }
   if(!type)return
   e.preventDefault();stage.setPointerCapture(e.pointerId)
   hand={id:e.pointerId,type,item,start:p,cx:e.clientX,cy:e.clientY,x:m.x,y:m.y,moved:e.timeStamp,wrong:0,sound:0}
   if(type==='sample'||type==='scoop'){
     const ghost=hand.ghost=(type==='sample'?item.firstChild:tool).cloneNode(true)
     ghost.classList.add('carried');document.body.append(ghost)
     ;(item||tool).classList.add('lifting')
   }
   place(e)
 }
 stage.onpointermove=e=>{if(hand?.id===e.pointerId)place(e)}
 stage.onpointercancel=stage.onlostpointercapture=e=>{if(hand?.id===e.pointerId){const stirring=hand.type==='stir';cancel();if(stirring)checkpoint()}}
 stage.onpointerup=e=>{
   if(hand?.id!==e.pointerId)return
   const {type,item,shift,ghost}=hand,p=pot.point(e)
   if(type==='stir'){steer(p,e.timeStamp);if(hand){cancel();checkpoint()}return}
   if(type==='pipette'){
     cancel()
     if(shift){checkpoint();return}
     if(!m.full){note('Торкнися флакона, щоб набрати есенцію');return}
     p.x=m.x;p.y=m.y
   }else{
     if(type==='scoop'&&!m.loaded){
       const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('.sample')
       if(target?.dataset.id===part.id){m.loaded=true;paintTool();checkpoint();audio.rush(2100,.32)}
       else note('Спочатку набери компонент із полиці')
       cancel();return
     }
     if(!pot.inside(p)){
       const dest=(item||tool).getBoundingClientRect()
       const copy=ghost.cloneNode(true);document.body.append(copy)
       copy.animate([{left:copy.style.left,top:copy.style.top},{left:(dest.left+dest.width/2)+'px',top:(dest.top+dest.height/2)+'px',opacity:0}],{duration:260}).finished.then(()=>copy.remove(),()=>copy.remove())
       cancel();return
     }
     cancel()
     if(item&&item.dataset.id!==part.id){fine('order',r.penalties.order,'Перевір послідовність компонентів',materials.get(item.dataset.id)?.name);strike('Порушено порядок компонентів');return}
   }
   if(!stock(part)&&run.paid!==part.id){menu('bag');return}
   const {kind,tint}=substance(part)
   anim={p,age:0,vessel:art('flask-conical'),kind:drops?'drop':spoons?'powder':kind,tint,img:specimen(part),duration:drops?.69:spoons?.67:.51}
   if(drops){tool.style.setProperty('--fill',(m.full-1)/7);tool.classList.add('press');audio.rush(1450,.1,.047)}
   if(spoons)tool.style.visibility='hidden'
 }
 function complete(){
   cancel()
   ending=s.final?2.45:s.op==='add'?.88:.52
   checkpoint()
   if(s.final){audio.play(435,.55,.13,1.5);audio.play(653,.85,.1,1.34);note('Зілля готове до розливу')}
 }
 function impact(a){
   const {p,kind,img,tint}=a
   const heavy=['gem','root','mineral'].includes(kind),light=['flower','herb','nature','rare'].includes(kind)
   const liquid=['liquid','essence'].includes(kind)
   if(!m.served&&storeEnabled&&!run.supplies[part.id]&&materials.get(part.id).sold){
     if(!link.stock(part.id)){menu('bag');return}
     run.consume=part.id
     const lot=link.gardenLot?.(part.id)
     if(lot)(run.floraLots??=[]).push({...lot,id:part.id})
   }
   if(run.brewLimit!=null&&run.remaining==null)run.remaining=run.brewLimit
   run.paid=part.id
   m.served++;run.portions=m.served
   if(drops)m.full--
   if(spoons)m.loaded=false
   const lastDose=m.served===qty
   if(lastDose&&!run.spent.includes(part.id))run.spent.push(part.id)
   const final=run.spent.length===r.parts.length
   color=blendDose(color,tint,final,r)
   checkpoint()
   pot.drop(p,{life:light?2350:heavy?520:1100,float:light?52:9,w:light?145:90,angle:.24,size:drops?205:heavy?581:light?307:380,icon:liquid||drops||kind==='powder'?null:img,tint})
   audio.play(drops?540:heavy?104:light?320:207,drops?.12:.21,light?.055:.13)
   audio.rush(kind==='powder'?3200:800,liquid?.65:.28,drops?.032:.14)
   paintTool();rack()
   if(lastDose)complete()
 }
 function animate(dt){
   fx.clearRect(0,0,1000,1000)
   if(!anim)return
   const a=anim,{kind,p,img,tint}=a
   a.age+=dt
   const u=clamp(a.age/a.duration),liquid=['liquid','essence'].includes(kind)
   fx.save();fx.scale(1000/1254,1000/1254);fx.translate(p.x,p.y)
   const dot=(x,y,w,h,c)=>{fx.fillStyle=c;fx.beginPath();fx.ellipse(x,y,w,h,0,0,tau);fx.fill()}
   if(drops){
     const y=-135*(1-clamp((u-.35)/.65)**2),v=clamp(u/.32)
     dot(0,y,14*v,(18+7*Math.sin(u*Math.PI))*v,tint);dot(-4,y-6,4*v,6*v,'#fffada')
   }else if(liquid||kind==='powder'){
     const flow=clamp((u-.27)*2.3)
     if(liquid&&flow>0){
       fx.fillStyle=tint;fx.fillRect(-6,-146,12,146*flow);fx.fillStyle='#fff9';fx.fillRect(-4,-146,3,146*flow)
     }else for(let i=0;i<32;i++){
       const z=clamp((u-i*.014)*1.8)
       if(z>0&&z<1)dot(Math.sin(i*17)*z*71,-136*(1-z*z),5,7,tint)
     }
     fx.translate(0,-146);fx.rotate(-Math.min(1,u*2.7)*2.15)
     if(spoons&&pot.ladle)fx.drawImage(pot.ladle,-38,-288,76,310)
     else if(liquid&&a.vessel.naturalWidth){
       fx.drawImage(a.vessel,-56,-9,112,164)
       fx.globalAlpha=.72*(1-u);dot(0,104,34,32,tint)
     }else if(img.naturalWidth)fx.drawImage(img,-67,0,134,173)
   }else if(img.naturalWidth){
     fx.translate(Math.sin(u*Math.PI)*18,-165*(1-u*u));fx.rotate(u*.63)
     const w=194-60*u;fx.drawImage(img,-w/2,-w/2,w,w)
   }
   fx.restore()
   if(!a.hit&&u>=(liquid?.71:kind==='powder'?.56:1)){a.hit=true;impact(a)}
   if(u===1){anim=null;fx.clearRect(0,0,1000,1000)}
 }
 function tick(now){
   if(!alive)return
   if(!stage.isConnected){stop();return}
   frameID=requestAnimationFrame(tick)
   const elapsed=last?Math.max(0,(now-last)/1000):0,dt=Math.min(elapsed,.12);last=now
   if(!ready||paused||document.hidden)return
   clock+=dt;autosave+=dt
   if(notice&&clock>notice){notice=0;$('feedback').textContent=''}
   if(run.remaining!=null){
     run.remaining=Math.max(0,run.remaining-elapsed);$('clock').textContent=Math.ceil(run.remaining)+' с'
     if(!run.remaining){Academy.observe(run,'time','Час вичерпано',run.brewLimit,0);stop();expire();return}
   }
   if(anim)animate(dt)
   if(ending){
     ending-=dt
     if(ending<=0){
       ending=0;delete run.phase;delete run.portions;delete run.paid
       const next=r.steps[run.index+1]
       if(!single&&next&&brewingOps.includes(next.op)){
         run.index++;s=next;checkpoint();setup()
       }else{stop();finish();return}
     }
   }else if(s.op==='heat'){
     level+=(goal-level)*(1-Math.exp(-dt*1.52))
     const t=Math.round(level),ok=t>=lo&&t<=hi&&(!s.exact||goal===lo)
     // A cooling step may start above the next target. Give the player time to adjust.
     m.elapsed=(m.elapsed||0)+dt
     const cooling=s.from>hi&&m.elapsed<6&&t<=s.from+2
     if(!single&&!cooling&&t>hi+5&&goal>hi+5){
       m.burn=(m.burn||0)+dt/(t>=hi+15?3:7)
       if(m.burn>=1){spoil('Зілля перегрілося. За рецептом потрібно '+hi+' °C. Знизь нагрівання одразу після попередження.');return}
     }else m.burn=0
     if(!cooling&&t>hi+2){
       m.hot+=dt
       if(!m.warned&&m.hot>(t>=hi+18?.46:1.9)){
         fine('temp',Math.max(.1,r.penalties.hot)+(t-hi>15?.22:0),'Перегрів · зменш нагрівання');m.warned=true;checkpoint()
       }
     }else{m.hot=0;m.warned=false}
     if(m.burn>.16)note('Перегрів! Зменш нагрівання · '+Math.ceil((1-m.burn)*(t>=hi+15?3:7))+' с')
     else if($('feedback').textContent.startsWith('Перегрів!'))$('feedback').textContent=''
     if(ok){
       m.hold+=dt
       if(m.hold>=(s.duration||0)){goal=level=s.exact?lo:t;complete()}
     }else if(m.hold>0){
       if(m.hold>1)fine('time',r.penalties.time,'Витримку перервано')
       m.hold=0
     }
   }
   const t=Math.round(level),warm=s.op==='heat',turn=s.op==='stir'
   const progress=warm?(s.duration?m.hold/s.duration:1-Math.abs(t-lo)/Math.max(1,Math.abs((s.from??20)-lo))):turn?m.arc/tau/s.turns:m.served/qty
   $('progress').value=clamp(progress)
   $('current').textContent=t+' °C';$('set').textContent=Math.round(goal)+' °C'
   $('rail').style.setProperty('--mark',clamp(t-20,0,100)/100)
   $('current').style.color=t>hi+2?'#ff9576':guided&&t>=lo&&t<=hi?'#a1ebbf':''
   $('count').textContent=warm?(s.duration?m.hold.toFixed(1)+' / '+s.duration+' с':!guided&&!ending?(t<goal?'Нагрівання':t>goal?'Охолодження':'Температура стабільна'):t<lo?'Нагрівання':t>hi?'Охолодження':'Температури досягнуто'):turn?(Math.floor(m.arc/tau*10)/10).toFixed(1)+' із '+s.turns+' об.':qty===1?(m.served?'Компонент додано':'Очікую на компонент'):m.served+' із '+qty+' '+(drops?'крапель':'ложок')
   audio.heat(clamp((level-28)/87)*(ending&&s.final?ending/2.45:1),dt)
   if(autosave>=1&&(run.remaining!=null||warm||hand)){checkpoint();autosave=0}
 }
 frameID=requestAnimationFrame(tick)
 return stop
}
