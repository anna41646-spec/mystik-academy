// Field discoveries belong to the hero, independently of lesson and practice records.
const FieldMagic=(()=>{
const sites=new Map()
const groups={
 garden:[2,10,28,29,36,39,41,54],
 academy:[3,21,22,32,38,51,59,60],
 greenhouse:[4,7,16,25,31,45,48],
 library:[5,14,15,44,58],
 forest:[6,17,26,35,43,47,50,52,55],
 elements:[8,9,18,33,40,46,57],
 crystal_lake:[20,23,42,53],
 dragon_valley:[12,24,49],
 elarion:[13,19],
 flying_field:[34,56],
 astral:[27,37],
 potions:[30]
}
// Number, illustration, collectable ingredient, change visible in the scene.
const events=`2 trail 9 Сліди ведуть до куща лимонної м’яти.
3 trail 8 На каменях проступили зелені стрілки до оранжереї.
4 bloom 10 Квіти склали пелюстки. Між ними можна зібрати лаванду.
5 book 6 На полях видно запис Елари «Росу збирай до першого променя».
6 trail 19 Ліхтарики фей освітили стежку до лісової галявини.
7 wing 13 Метелик злетів і струсив з крил пелюстку.
8 frost 25 Сніжинка збережеться до наступного ранку.
9 gem 46 Кристали відгукнулися трьома чистими тонами.
10 fog 35 Серпанок освітив заховану орхідею.
12 gate 59 Крига розтанула. За брамою видно печеру.
13 chest 52 На замку проступила вага скарбу — 375 г.
14 book 12 Чорнило проявило маршрут до Зачарованого лісу.
15 trail 17 Тепер можна пройти повз сплячу книгу й забрати нектар.
16 seed 89 Насіння отримало тепло сонця.
17 bridge 26 Міст витримує вагу. На дальньому березі відкрився прохід.
18 steps 46 Платформи вирівнялись у безпечну переправу.
19 mill 8 Жорна знову мелють зерно, навіть коли вітер зустрічний.
20 wave 29 Срібна доріжка ковзає до острова з водоростями.
21 steps 45 Хмари склалися у сходи до вежі.
22 compass 6 Червона стрілка вказує на північ, до поля польотів.
23 shell 48 Стулки розійшлися, всередині блищить крапля.
24 mail 45 Лист долетів до іншого краю ущелини. Звідти надійшла відповідь.
25 book 9 На сторінці знову видно природні барви листка.
26 tree 26 На зрізі світяться сім річних кілець.
27 lens 46 Тріщини зникли. У фокусі видно Кришталеве озеро.
28 bloom 2 Місячна квітка розкрилася серед дня.
29 bloom 17 До квітів повернулися запилювачі.
30 vial 3 На склі закріпився напис «Есенція світла».
31 seed 24 Теплий купол захистив молоді пагони від морозу.
32 book 48 Дощ стікає з купола, а сторінки залишаються сухими.
33 steps 52 Кам’яні сходи піднялися до верхнього майданчика.
34 wing 45 Потік повітря м’яко опустив перо на землю.
35 moss 21 Мох увібрав воду й зазеленів.
36 fountain 7 Усі чотири фонтани наповнили чашу.
37 lens 69 Лінза накопичила місячне сяйво.
38 candle 3 Вогники підсвітили схованку в підсвічнику.
39 gate 35 Мініатюрна брама відчинилася в сад фей.
40 prism 74 З білого променя вийшли три кольорові.
41 tree 13 У відображенні саду знову цвітуть весняні дерева.
42 wave 49 Сигнал досяг дна. З глибини повернулася хвиля.
43 fog 19 У тумані проявилася дорога до міста.
44 clock 52 Потік піску зупинився на п’ять секунд.
45 bloom 24 Іній розтанув і бруньки розкрилися.
46 harp 68 Струни зберегли останній акорд.
47 tree 19 Ліс шепоче «Шукай траву там, де вітер торкається коріння».
48 seed 23 У тераріумі настала осінь.
49 peak 73 Хмари розступилися над далекими вершинами.
50 trail 72 Біля коріння засвітилися відбитки копит єдинорога.
51 tower 75 Промінь маяка вказав шлях до міста.
52 tree 77 Гай повторив мелодію листя.
53 wave 29 Хвилі стихли, човен може повернутися до причалу.
54 gate 85 До воріт прилетіли три хранителі саду.
55 tree 85 На сухих гілках розгорнулося листя.
56 trail 45 Золота лінія показує маршрут польоту до долини.
57 harp 87 Кришталеві труби зазвучали в лад.
58 book 2 Квітка зберегла колір і форму на сторінці гербарію.
59 tower 69 Три промені зійшлися над дахом академії.
60 tree 85 Велике дерево прокинулося. Під кроною відкрилася дорога в сад.`
for(const line of events.split('\n')){
 const [num,art,loot,...note]=line.split(' '),n=+num
 const place=Object.keys(groups).find(k=>groups[k].includes(n))
 sites.set('ima_'+num.padStart(2,'0'),{place,n,art,loot:+loot,note:note.join(' ')})
}
const paths={3:'greenhouse',6:'garden',12:'elements',14:'forest',17:'elarion',21:'astral',22:'flying_field',27:'crystal_lake',33:'academy',43:'elarion',51:'elarion',53:'elarion',56:'dragon_valley',60:'garden'}
const locationOf=id=>GAME_DATA.locations.find(l=>l.id===id)
const target=s=>practiceTargets[s.n-1]
const usable=e=>e.quantity>0&&(e.quality??60)>=40
function available(r,e){
 const s=sites.get(r.id)
 return s&&player.location===s.place&&player.level>=locationOf(s.place).level&&e?.id===r.id&&player.inventory.includes(e)&&usable(e)
}
function change(r,e,collect=false){
 const s=sites.get(r.id),prior=player.fieldMagic?.[r.id]
 if(!s||player.location!==s.place||player.level<locationOf(s.place).level)return false
 const next={...player,fieldMagic:{...player.fieldMagic},inventory:player.inventory.map(i=>({...i})),lastSaved:new Date().toISOString()}
 if(collect){
   if(!prior||prior.taken)return false
   const id=Course.ingredients[s.loot].id,item=next.inventory.find(x=>x.id===id)
   if(item)item.quantity++
   else next.inventory.push({id,quantity:1})
   next.fieldMagic[r.id]={...prior,taken:true}
 }else{
   if(!available(r,e)||prior&&s.n!==16)return false
   const idx=player.inventory.indexOf(e)
   if(!--next.inventory[idx].quantity)next.inventory.splice(idx,1)
   const record=next.fieldMagic[r.id]={taken:!!prior?.taken,at:Date.now(),minute:player.gameMinutes}
   if(s.n===16){
     const garden=next.garden=structuredClone(player.garden||{})
     const plot=Object.values(garden.plots||{}).find(p=>p.stage===8&&p.elapsed+Math.max(0,Date.now()-p.lastWall)<p.duration)
     if(plot){plot.elapsed=plot.duration;record.sprout=true}
     else if(garden.sunSeed)return false
     else garden.sunSeed=true
     garden.revision=(garden.revision||0)+1
   }
 }
 if(!persistHero(next))return false
 Object.assign(player,next)
 return true
}
function tones(n){
 const tune=({9:[530,690,850],46:[345,435,518],52:[480,620,550,750],57:[262,393,524,659]})[n]
 if(!tune||Number(settings.sound)===0||settings.soundEnabled===false)return
 try{
   const ctx=new AudioContext()
   tune.forEach((f,i)=>{
     const t=ctx.currentTime+(n===46?0:i*.23),o=ctx.createOscillator(),g=ctx.createGain()
     o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.055*(settings.sound??80)/100,t+.025);g.gain.exponentialRampToValueAtTime(.0001,t+.85)
     o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+.9)
   })
   setTimeout(()=>ctx.close(),2400)
 }catch{}
}
function illustration(s,on,color){
 const n=s.n,a=s.art
 const many=(k,f)=>Array.from({length:k},(_,i)=>f(i)).join('')
 const line=(d,c='#edcf8a',w=3)=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" fill="none" stroke-linecap="round"/>'
 const dot=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>'
 const group=(x,y,b,turn=0)=>'<g transform="translate('+x+' '+y+') rotate('+turn+')">'+b+'</g>'
 const c=on?color:'#75857d',light=on?'#ffeb9c':'#797265'
 const flower=(x,y)=>group(x,y,many(7,i=>'<ellipse rx="7" ry="15" cy="-10" transform="rotate('+i*360/7+')" fill="'+c+'" stroke="#faeac6"/>')+dot(0,0,6,'#ffc554'))
 const wing=(x,y)=>group(x,y,[-1,1].map(j=>'<ellipse rx="11" ry="20" cx="'+j*10+'" transform="rotate('+j*33+')" fill="'+c+'" stroke="#ffdfa1"/>').join('')+line('M0 -9V13'))
 const ring=(x,y,r)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" stroke="'+light+'" stroke-width="2" fill="none"/>'
 const label=t=>'<text x="180" y="115" fill="#ffe5ab" text-anchor="middle" font-size="21">'+t+'</text>'
 const shield=line('M84 152A96 100 0 0 1 276 152','#aae8f8',6)
 let b=''
 switch(a){
 case 'trail':case 'fog':
   b=line('M145 203Q280 155 150 134T182 66','#73604b',35)
   if(on)b+=many(7,i=>group(182+Math.sin(i*1.1)*34,76+i*17,n===3?line('M-8 4L0 -4L8 4',light):n===50?line('M-4 -5Q-7 7 0 7T4 -5',light):'<ellipse rx="4" ry="7" fill="'+light+'"/>',i%2?25:-25))
   if(a==='fog'&&(on===(n===10)))b+=many(6,i=>line('M'+(30+i*18)+' '+(60+i*20)+'q65 -18 180 0',n===10?'#f291ba77':'#a6bdc499',23))
   break
 case 'tree':case 'moss':case 'seed':case 'bloom':
   if(n===26){b=dot(180,108,70,'#815530')+many(7,i=>ring(180,108,i*9+6));break}
   if(a==='tree')b=line('M152 177Q181 165 180 137L181 59M180 144L126 93M180 110L228 63M180 154L248 115','#9c7041',13)+line('M180 165L210 179','#9c7041',9)
   else b='<path d="M96 143H264L244 182H116Z" fill="#9e5533" stroke="#f6c477"/>'+line('M93 145H267','#edac61',8)
   b+=many(a==='tree'?34:5,i=>{
     const x=a==='tree'?180+Math.sin(i*4)*Math.sqrt(i)*15:114+i*33,y=a==='tree'?85+Math.cos(i*4)*Math.sqrt(i)*11:104+14*Math.cos(i*4)
     if(n===16&&!on)return dot(x,139,6,'#e6b874')
     return (a==='tree'?'':line('M'+x+' 144V'+y,'#90a467',4))+
       (a==='bloom'&&(on!==(n===4))?flower(x,y):group(x,y,'<path d="M-19 10Q-20 -17 22 -13Q19 15 -19 10" fill="'+(on?(n===48?'#dc7e32':'#86b560'):'#83795c')+'" stroke="#cfb580"/>'+line('M-16 9L15 -9','#d6bc7e',1),i*36))
   })
   if(on&&n===29)b+=wing(145,48)+wing(230,61)
   if(on&&n===31)b+=shield
   if(!on&&[31,45].includes(n))b+=many(25,i=>dot(100+i*7,60+38*Math.sin(i*35),'3','#eefcff'))
   break
 case 'book':
   b='<path d="M180 67Q124 39 61 54L50 157Q121 141 180 170Q239 141 310 157L299 54Q236 39 180 67" stroke="#b48546" stroke-width="6" fill="#efd5a1"/>'+line('M180 68V166','#664321')
   b+=many(7,i=>line('M82 '+(73+10*i)+'q26 -7 75 4','#94673a',2))
   if(on)b+=n===32?shield:[25,58].includes(n)?flower(240,102):n===14?line('M205 132Q270 113 228 100T274 75','#ad4627',4):many(6,i=>line('M204 '+(84+i*10)+'l66 -7','#6f432b',2))
   break
 case 'gate':case 'tower':
   b=many(n===59?3:1,i=>{
     const x=n===59?100+80*i:180
     return group(x,0,'<path d="M-34 166V83Q0 24 34 83V166" fill="'+(on?'#27362b':'#758d9f')+'" stroke="#bf955f" stroke-width="13"/>'+(!on?line('M-27 90L28 137M-25 130L26 95','#c5ecf2',6):a==='tower'?line('M0 66L'+(n===59?180-x:139)+' 19',light,5):dot(0,109,14,color)))
   })
   if(on&&n===54)b+=many(3,i=>wing(95+i*85,43))
   break
 case 'bridge':case 'steps':
   b=many(7,i=>group(63+i*39,(a==='bridge'?115:163-i*16)+(on?0:30*Math.sin(i*8)),line('M-18 0H18',n===21?'#d7e8f9':'#bb9768',15),on?0:25*Math.cos(i)))
   if(a==='bridge'){
     b+=line('M39 57V150M321 57V150','#5a3620',11)+line('M39 58V146M321 58V146','#b88e56',3)
     b+=line(on?'M39 59Q180 123 320 59':'M39 59Q83 99 133 138M320 59Q244 105 232 147','#dec497',3)
     if(on)b+=many(7,i=>line('M'+(63+i*39)+' '+(91-2.65*(i-3)**2)+'V128','#6d492c',3))
   }
   break
 case 'fountain':case 'wave':case 'shell':
   b=many(4,i=>line('M15 '+(130+i*15)+'q35 '+(n===53&&!on?-65:-14)+' 70 0t70 0t70 0t70 0','#8dcde1',5))
   if(a==='fountain'&&on)b+=many(4,i=>line('M180 144Q'+(35+i*94)+' -43 '+(72+i*72)+' 131','#d9fbff',4))
   if(a==='shell')b+=group(180,124,'<path d="M-54 0Q0 71 54 0Z" fill="#efb595"/>'+group(0,on?-44:0,'<path d="M-54 0Q0 -79 54 0Z" fill="#ffd7b1"/>')+(on?dot(0,-11,16,'#e4faff'):''))
   if(on&&n===42)b+=many(3,i=>ring(180,100,i*25+15))
   if(on&&n===20)b+=line('M52 167L278 85',light,7)
   break
 case 'harp':case 'gem':case 'prism':case 'peak':
   b=many(a==='prism'?1:5,i=>group(a==='prism'?180:80+i*50,159,'<path d="M-34 0L0 -'+(110-17*(i%2))+'L34 0Z" stroke="#f7dcaa" fill="'+c+'"/>'+line('M0 -82L12 -7','#fff8',2)))
   if(on&&a==='prism')b+=line('M0 95H180')+['#ffb286','#90ffa4','#82aaff'].map((h,i)=>line('M180 95L350 '+(42+i*52),h,5)).join('')
   if(!on&&a==='peak')b+=line('M40 95Q160 84 310 95','#bacbdcbb',50)
   break
 case 'wing':case 'mail':
   b=group(on?249:111,on?(n===34?152:52):110,n===24?'<rect x="-32" y="-20" width="64" height="40" fill="#efd5a1"/>'+line('M-31 -20L0 3L31 -20','#8d6030'):wing(0,0))
   break
 case 'mill':case 'compass':case 'lens':case 'frost':
   b=ring(180,100,66)+ring(180,100,71)
   if(a==='lens')b+=dot(180,100,61,on?color:'#476271')+(!on?line('M188 38L164 87L209 105L159 159'):'')
   else if(a==='compass')b+=group(180,100,'<path d="M0 -58L13 0L0 55L-13 0Z" fill="#d05836" stroke="#efcc86"/>',on?0:114)
   else b+=group(180,100,'<g class="'+(on&&n===19?'field-spin':'')+'">'+many(n===19?4:6,i=>group(0,0,line(n===19?'M0 0V-55H14V-22H1':'M0 0V-59M-12 -48L0 -33L12 -48',n===19?'#e7b46b':'#d0f7ff',5),i*(n===19?90:60)))+'</g>')
   break
 case 'vial':b='<path d="M164 39H196V76Q287 171 180 171Q73 171 164 76Z" fill="'+c+'" stroke="#ebdfc9" stroke-width="4"/>'+(on?label('III'):'');break
 case 'clock':b=line('M135 41H225L135 165H225ZM120 41H240M120 165H240',light,6)+line('M180 104V146','#f1af47',4)+line('M149 154H211','#f8c763',11);break
 case 'candle':b=many(3,i=>group(124+56*i,0,line('M0 165V96','#fff0bc',21)+dot(0,76,on?18:6,light)));break
 case 'chest':b='<rect x="95" y="66" width="170" height="87" rx="14" fill="#844622" stroke="#e1ae61" stroke-width="7"/>'+line('M95 88H265M116 66V153M244 66V153')+(on?label('375 г'):dot(180,89,12,light));break
 }
 const inside=['library','potions','elements'].includes(s.place)
 const backdrop=inside?
   '<path d="M20 200V91Q20 4 180 -13Q340 4 340 91V200H320V88Q320 24 180 5Q40 24 40 88V200" fill="#503c2f" stroke="#997048"/>'+
   many(4,i=>line('M0 '+(48+i*35)+'H40M320 '+(48+i*35)+'H360','#b28e56',3))+
   '<path d="M0 164H360V202H0Z" fill="#5c3b28"/>'+many(5,i=>line('M0 '+(165+i*8)+'H360','#764d32',2)):
   dot(290,39,19,'#ffdea4')+
   '<path fill="#557576" d="M0 120L84 41L130 83L181 57L210 88L241 70L360 116V202H0Z"/><path fill="#a5b8a8" d="M55 68L84 41L110 67L90 57L82 64L76 54Z"/><path fill="#214846" d="M0 88Q103 88 209 121L360 62V202H0Z"/>'+
   many(23,i=>group((i*73)%361,138,'<path d="M0 -'+(35+i*31%52)+'L-14 -28L-7 -30L-21 -12L-11 -15L-25 0H25L11 -15L21 -12L7 -30L14 -28Z" fill="'+(i%2?'#0c3535':'#153f3d')+'"/>'))+
   '<path fill="#275359" d="M0 134H360V202H0Z"/>'+many(31,i=>line('M'+(i*101%346)+' '+(140+i*19%62)+'h'+(9+i%9),'#85b9af55',1))+
   '<path d="M0 116Q120 139 16 202H0ZM360 116Q240 139 344 202H360Z" fill="#193429"/>'+
   many(2,i=>group(i*360,0,'<path d="M-19 170Q-8 64 -33 32L-72 7H-32L-12 17L-8 0H8L15 41L71 0H92L15 68Q5 144 32 169Z" fill="#172624"/>'))+
   many(42,i=>dot(i%2?i*53%138:360-i*53%138,i*37%36-10,15+i%13,['#18392d','#284932','#345440'][i%3]))
 return '<svg viewBox="0 0 360 202" aria-hidden="true"><defs><linearGradient id="field-sky" x2="0" y2="1"><stop stop-color="#214249"/><stop offset=".58" stop-color="#cf9b6c"/><stop offset="1" stop-color="#142622"/></linearGradient><radialGradient id="field-lit"><stop stop-color="'+c+'" stop-opacity=".35"/><stop offset="1" stop-color="#092220" stop-opacity=".12"/></radialGradient></defs><rect width="360" height="202" fill="url(#field-sky)"/><g opacity="'+(on?1:.72)+'">'+backdrop+'</g><rect width="360" height="202" fill="url(#field-lit)"/>'+b+(on?many(19,i=>dot(32+(i*137)%298,21+(i*47)%155,i%3+1,'#ffeeaeaa')):'')+'</svg>'
}
function open(r,entry){
 const s=sites.get(r.id),loc=locationOf(s.place)
 if(player.level<loc.level)return
 if(player.location!==loc.id)return
 const box=document.createElement('dialog')
 box.className='field-window'
 box.setAttribute('aria-label',target(s))
 document.body.append(box)
 box.onclose=()=>box.remove()
 function paint(repeat=false){
   box.replaceChildren()
   const record=player.fieldMagic?.[r.id],on=!!record&&!repeat
   const top=document.createElement('div');top.className='field-head';box.append(top)
   addText(top,loc.name,'small')
   addButton(top,'Закрити',()=>box.close())
   addText(box,target(s),'h2')
   const stage=document.createElement('button')
   stage.type='button';stage.className='field-stage';stage.setAttribute('aria-label',target(s))
   if(s.n===44&&!on)stage.classList.add('flow')
   stage.innerHTML=illustration(s,on,r.color);box.append(stage)
   const status=addText(box,'');status.setAttribute('role','status')
   if(on){
     stage.disabled=true
     if(s.n===44)stage.classList.remove('flow')
     status.textContent=s.n===16?(record.sprout?'Паросток готовий. Перевір грядку.':player.garden?.sunSeed?'Наступне насіння проросте одразу після поливу.':'Насіння вже отримало тепло сонця.'):s.note
     if(s.n===44){
       const end=record.at+5000
       const tick=()=>{
         if(!status.isConnected)return
         const left=Math.ceil((end-Date.now())/1000)
         if(left>0){status.textContent='Пісок завмер · '+left+' с';setTimeout(tick,200)}
         else{status.textContent='Пісок знову тече.';stage.classList.add('flow')}
       }
       tick()
     }
     if(s.n===8&&Math.floor((player.gameMinutes-480)/1440)>Math.floor((record.minute-480)/1440)){
       status.textContent='Настав ранок. Сніжинка розтанула.'
       stage.replaceChildren()
     }
     const loot=Course.ingredients[s.loot]
     if(!record.taken){
       const take=addButton(box,'Забрати · '+loot.name,()=>{
         if(!take.isConnected)return
         if(!change(r,null,true)){status.textContent='Не вдалося зберегти знахідку.';return}
         paint()
       })
       take.className='field-loot';take.prepend(specimen({...loot,methods:['whole']}))
     }else addText(box,'Зібрано · '+loot.name,'small')
     const dest=locationOf(paths[s.n])
     if(dest)addButton(box,'Перейти · '+dest.name+(player.level<dest.level?' · рівень '+dest.level:''),()=>{
       if(player.level>=dest.level){box.close();renderLocation(dest.id)}
     },player.level<dest.level)
     if([9,46,52,57].includes(s.n))addButton(box,'Послухати ще раз',()=>tones(s.n))
     entry=player.inventory.find(x=>x.id===r.id&&usable(x))
     if(s.n===16&&available(r,entry)&&!player.garden?.sunSeed)addButton(box,'Для наступного посіву',()=>paint(true))
     addButton(box,'До сумки',()=>{box.close();renderInventory()})
     return
   }
   if(!available(r,entry)){
     stage.disabled=true;status.textContent='Потрібне зілля «'+r.name+'».'
     return
   }
   status.textContent='Перетягни флакон на предмет або торкнися предмета. Витратиться один флакон.'
   const bottle=addButton(box,r.name+' · '+(entry.quality??60)+'%',()=>{status.textContent='Тепер торкнися предмета вгорі. Витратиться один флакон.'})
   bottle.className='field-bottle'
   const img=potionPortrait(r);bottle.prepend(img)
   let busy=false,pointer=null
   function apply(){
     if(busy||!stage.isConnected||!box.open)return
     busy=true
     if(!change(r,entry)){
       status.textContent='Дію не збережено. Флакон залишився в сумці.';busy=false;return
     }
     paint();tones(s.n)
     if(!matchMedia('(prefers-reduced-motion: reduce)').matches)box.querySelector('svg')?.animate([{opacity:.25,transform:'scale(.88)'},{opacity:1,transform:'scale(1)'}],{duration:900})
   }
   stage.onclick=apply
   bottle.onpointerdown=e=>{
     if(!e.isPrimary||e.button!==0)return
     pointer=e.pointerId;bottle.setPointerCapture(pointer)
     img.classList.add('field-drag')
     bottle.onpointermove(e)
   }
   bottle.onpointermove=e=>{
     if(e.pointerId!==pointer)return
     img.style.left=e.clientX+'px';img.style.top=e.clientY+'px'
   }
   const reset=()=>{pointer=null;img.classList.remove('field-drag')}
   bottle.onlostpointercapture=bottle.onpointercancel=reset
   bottle.onpointerup=e=>{
     if(pointer!==e.pointerId)return
     const b=stage.getBoundingClientRect();reset()
     if(e.clientX>=b.left&&e.clientX<=b.right&&e.clientY>=b.top&&e.clientY<=b.bottom)apply()
   }
 }
 paint();box.showModal()
}
function visit(r,e){
 const loc=locationOf(sites.get(r.id).place)
 if(player.level<loc.level)return
 renderLocation(loc.id)
 open(r,e)
}
function inventory(content,r,e){
 const s=sites.get(r.id),loc=locationOf(s.place),locked=player.level<loc.level
 const seen=player.fieldMagic?.[r.id]
 addButton(content,(seen?'Оглянути':'Застосувати')+' · '+loc.name+(locked?' · рівень '+loc.level:''),()=>visit(r,e),locked)
}
function discoveries(content,local=false){
 const list=Course.recipes.filter(r=>{
   const s=sites.get(r.id)
   return s&&(!local||s.place===player.location)&&(player.fieldMagic?.[r.id]||local&&player.inventory.some(e=>e.id===r.id&&usable(e)))
 })
 if(!list.length)return
 const log=document.createElement('details')
 addText(log,local?'Зілля в цій локації':'Відкриття у світі · '+list.length+' / '+sites.size,'summary')
 for(const r of list){
   const s=sites.get(r.id),e=player.inventory.find(x=>x.id===r.id&&usable(x)),record=player.fieldMagic?.[r.id]
   addButton(log,target(s)+(record&&!record.taken?' · Забрати знахідку':''),()=>local?open(r,e):visit(r,e))
 }
 content.append(log)
}
function sources(id){
 return [...sites].filter(([,s])=>Course.ingredients[s.loot].id===id)
   .map(([recipe,s])=>({recipe,place:locationOf(s.place).name,taken:!!player.fieldMagic?.[recipe]?.taken}))
}
return {inventory,discoveries,sources}
})()
