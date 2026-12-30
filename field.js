// Botany field practicals. All coordinates refer to the square, irrespective of display scale.
window.Field=(()=>{
'use strict'
const titles=['Розбуди насіння','Заплутане коріння','Полювання на росу','Ідеальний зріз','Врятуй рослину','Таємниця під лупою','Запилення','Срібна павутинка','Сонячна мозаїка','Магічна селекція','Створення гербарію','Квітка однієї ночі','Сад маленьких світлячків','Майстер ароматів','Оранжерея після бурі']
const tips=[
'Торкнися освітленої комірки або веди лійку від зернятка до зернятка.',
'Захопи пінцетом кінець корінця та витягни до вільної мітки під його основою. Починай із золотого кільця.',
'Торкнися краплі піпеткою й перенеси у відкриту колбу внизу, доки роса не випарувалася.',
'Проведи ножицями зліва направо навскіс угору над золотим вузлом. Орієнтуйся на нахил риски.',
'Підбери ліки за симптомом. Перетягни лійку до сухого ґрунту, губку до калюжі, завісу до обпеченого листка.',
'Веди лупу по листку. На тонких срібних жилках шукай золоті залози. Затримай лінзу над кожною.',
'Проведи пензлем від верхньої квітки з пилком до нижньої того ж кольору й форми. Не зачепи сусідню квітку.',
'Підчепи нитку за золоту петлю й плавно веди гачок уздовж неї через усі намистинки по черзі.',
'Поверни дзеркала дотиками, щоб промінь пройшов через усі й освітив квітку. Дивись на відбитий промінь.',
'Схрести дві різні квітки з однаковою кількістю пелюсток. Перенеси їх у чашу внизу й розглянь гібрид.',
'Перенеси зразки на відповідні відбитки. Коли заповниш аркуш, прокоти прес від верху до низу.',
'Дочекайся, поки нічна квітка розкриється й засвітиться. Перетягни золотий пилок у мішечок унизу.',
'Тримай ліхтар біля світлячка та повільно веди його до квітки. Якщо загубився, повернися до нього.',
'Упізнай аромат за описом і перенеси відповідну рослину у флакон унизу. Торкнися зразка, щоб прочитати назву.',
'Випрями пагін, потягнувши квітку до опори. Обведи місце зламу пальцем, щоб зав’язати стрічку.'
]
const title=id=>titles[id-1],tip=id=>tips[id-1],pi=Math.PI,dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),arr=(n,f)=>Array.from({length:n},(_,i)=>f(i)),clamp=(n,a,b)=>Math.min(b,Math.max(a,n))
const pet=['#ffbd50','#d9eeff','#ff8271','#bb93fb','#b3ffd6']
const odors=[['Лимонна м’ята','Прохолода з ноткою цедри. По краю листка дрібні зубчики.'],['Місячна квітка','Пахне нічним озером. Під вербами біліють пелюстки.'],['Медова трава','Теплий слід меду. На стеблі знайдеш золотий вузол.'],['Лавандова квітка','Аромат сухих трав у шафі. На довгій ніжці фіолетовий колосок.'],['Срібна меліса','Лимонна ніжність без холодку. Жилка блищить, наче срібна нитка.']]
function mount(container,{id,level=1,plant=0,save,onSave=()=>{},onFinish=()=>{},easy=false}){
 id=+id;plant=+plant;const L=id===9?clamp(+level,1,12):easy?1:clamp(+level,1,3)
 const total=[20,3+L,2+L,1+L,3,2+L,3,L+1,L+1,L,4,L+1,L+1,L+2,1+L][id-1]
 const el=document.createElement('div')
 el.className='fg-lab';el.innerHTML='<div class="fg-base"><canvas class="fg-game" width="960" height="960"></canvas></div><div class="fg-info"><div class="fg-head"><span></span><span></span></div><div class="fg-tip"></div><div class="fg-msg" role="status"></div></div>'
 container.replaceChildren(el)
 const c=el.querySelector('canvas'),g=c.getContext('2d'),[heading,num]=el.querySelectorAll('span'),msg=el.querySelector('.fg-msg'),desc=el.querySelector('.fg-tip')
 g.setTransform(1.6,0,0,1.6,0,0);desc.textContent=tip(id);heading.textContent=title(id);c.setAttribute('aria-label',title(id)+'. '+tip(id))
 const s=save?.id===id&&save.level===L?structuredClone(save):{id,level:L,n:0,errors:0,done:[],stage:0,angles:[0,1,0,1],pick:-1}
 let t=0,last=0,drag=null,paused=false,off=false,raf,audio,clock=0,fx=null,busy=false,finish,hold=0,fly=[85,490],revealed=false
 const score=()=>Math.max(45,100-s.errors*(easy?2:4+L)),status=()=>{num.textContent=s.n+' / '+total+' · '+score()+' б.'}
 const tell=(text,bad=false)=>{if(msg.textContent!==text)msg.textContent=text;msg.classList.toggle('warn',bad)}
 function sound(bad){
   try{
     if(!audio)return
     const o=audio.createOscillator(),v=audio.createGain(),now=audio.currentTime
     const vol=typeof settings==='object'?(settings?.sound??60)/100:.55
     o.type=bad?'triangle':'sine';o.frequency.setValueAtTime(bad?202:552,now);o.frequency.exponentialRampToValueAtTime(bad?112:885,now+.14)
     v.gain.setValueAtTime(.09*vol,now);v.gain.exponentialRampToValueAtTime(.0001,now+.2);o.connect(v).connect(audio.destination);o.start();o.stop(now+.22)
   }catch{}
 }
 function persist(){status();onSave(structuredClone(s))}
 function wrong(text){
   if(busy)return
   s.errors++;drag=null;hold=0;clock=0;tell(text,true);sound(true);persist();if(!off)render()
 }
 function win(p,text='Влучно! Продовжуй.'){
   if(busy)return
   s.n++;s.stage=0;clock=hold=0;fly=[85,490];drag=null;fx={p,t};sound(false)
   if(s.n>=total){
     busy=true;tell('Роботу виконано! '+score()+' зі 100.');status()
     if(id===10)render()
     if(id===1){const a=grid[s.done.at(-1)];leaf(a[0],a[1],-.78,40);leaf(a[0],a[1],-2.5,46)}
     if(id===11){line([[77,511],[523,511]],'#c38847',42);label(300,501,'Гербарій готовий')}
     if(id===15){oval(300,322,25,16,'#dfa550',gold);oval(276,318,24,17,null,gold,9);oval(324,318,24,17,null,gold,9)}
     if(id===2)line([root(total-1),rootGoal(total-1)],gold,7)
     luminous(p,29)
     const deliver=()=>{if(off)return;if(paused)finish=setTimeout(deliver,200);else onFinish(score())}
     finish=setTimeout(deliver,id===10?1300:720)
   }else{tell(text);persist()}
 }
 function gradient(x,y,a,b,...colors){const gr=g.createLinearGradient(x,y,a,b);colors.forEach((v,i)=>gr.addColorStop(i/(colors.length-1),v));return gr}
 function line(points,color,w=3,dash=[]){
   g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.strokeStyle=color;g.lineWidth=w;g.setLineDash(dash);g.stroke();g.setLineDash([])
 }
 function oval(x,y,r,h,fill,border,w=2,angle=0){
   g.beginPath();g.ellipse(x,y,r,h,angle,0,2*pi);if(fill){g.fillStyle=fill;g.fill()}if(border){g.strokeStyle=border;g.lineWidth=w;g.stroke()}
 }
 const ring=(p,r=40,col='#ffdc7c')=>{g.setLineDash([9,7]);oval(...p,r,r,'#fff9c317',col,3);g.setLineDash([])}
 function label(x,y,str,color='#fff0c1',size=23){
   g.save();g.font='bold '+size+'px Georgia';g.textAlign='center';g.fillStyle=color;g.strokeStyle='#251409';g.lineWidth=5;g.strokeText(str,x,y,555);g.fillText(str,x,y,555);g.restore()
 }
 function place(x,y,a,f){g.save();g.translate(x,y);g.rotate(a);f();g.restore()}
 function leaf(x,y,a=0,len=114,color='#8fb439',ghost=false){
   place(x,y,a,()=>{
     let l=len
     g.beginPath();g.moveTo(0,0);g.bezierCurveTo(.12*l,-.4*l,.73*l,-.23*l,l,0);g.bezierCurveTo(.65*l,.22*l,.28*l,.38*l,0,0)
     g.fillStyle=ghost?'#6c5a3636':gradient(0,-l*.22,0,l*.22,'#456632',color,'#3b6b32','#193d2d');g.fill();g.strokeStyle=ghost?'#8f7748':'#c7ca70';g.lineWidth=1.6;g.stroke()
     line([[0,0],[.96*l,0]],ghost?'#856d3b':'#e0e59e',Math.max(1,l*.01))
     for(let i=1;i<=5;i++)for(let d of [-1,1])line([[l*i*.13,0],[l*(i*.13+.15),d*l*(i>3?.09:.14)]],'#e1e9ab99',l*.006)
   })
 }
 function flower(x,y,k=plant,r=60,count=5+k,ghost=false){
   place(x,y,0,()=>{
     for(let i=0;i<count;i++)place(0,0,i*pi*2/count,()=>oval(0,-r*.47,r*.31,r*.53,ghost?'#91733a37':gradient(0,-r,0,0,'#fff8df',pet[k],'#8c4135'),ghost?'#94733f':'#fcddad',1.4))
     oval(0,0,.24*r,.24*r,ghost?'#91733a55':'#a96721','#ffe596')
     for(let i=0;i<8;i++)oval(Math.sin(i*pi/4)*r*.16,Math.cos(i*pi/4)*r*.16,r*.042,r*.042,'#ffec93')
   })
 }
 function stem(a,b){line([a,b],'#314b22',14);line([a,b],'#a2bf53',7);leaf(...a,-.74,97);leaf(...a,-2.61,101)}
 function luminous(p,r=45,col='#ffe792'){g.save();g.shadowBlur=22;g.shadowColor=col;oval(...p,r,r,col+'60',col,3);g.restore()}
 function drop(x,y,r=22){oval(x,y,r,r,gradient(x-r,y-r,x+r,y+r,'#fff','#7fd5e8','#147b9e','#bff8ff'),'#cefafa');oval(x-r*.33,y-r*.42,r*.25,r*.16,'#fff')}
 function vial(x,y){
   oval(x,y+21,51,43,gradient(x-60,y,x+60,y,'#b3d9b945','#fafffcb5','#6aafaf72','#42786f70'),'#ffedb5',3)
   oval(x,y+32,45,22,'#72d5d9ae');line([[x-22,y],[x-22,y-24],[x+22,y-24],[x+22,y]],'#d9e8ca',5);oval(x,y-25,30,9,'#71461d','#f3be6c',6)
 }
 function tool(x,y,type){
   const angle=x>410?-2.28:-.85
   place(x,y,angle,()=>{
     const metal=gradient(0,-12,0,12,'#69401b','#f4bd6d','#fffdd1','#cc852d','#592c14')
     if(type===4){
       for(const d of [1,-1]){line([[0,15*d],[89,-13*d]],'#e4e6d9',8);oval(109,-18*d,24,14,null,'#efba66',7)}oval(45,0,7,7,'#945520','#ffd484')
     }else if(type===6){
       line([[68,0],[144,0]],metal,22);oval(0,0,73,73,'#cdecff29','#724119',12);oval(0,0,73,73,null,'#eec78a',7);oval(-28,-37,24,9,'#ffffff8f',null,1,-.64)
     }else if(type===2)line([[0,-6],[109,0],[0,6]],'#f7e1aa',6)
     else if(type===1||type===5){
       oval(92,0,49,38,metal,'#ffcd81');oval(141,0,25,24,null,'#eeaa49',7);line([[69,0],[0,0]],metal,14);line([[0,-17],[0,17]],metal,10)
     }else if(type===3){line([[0,0],[100,0]],'#bff7ffad',13);line([[70,0],[125,0]],metal,25);oval(126,0,21,15,'#703624')}
     else{line([[27,0],[130,0]],metal,17);oval(24,0,29,12,drag?'#ffcd56':'#a7572b','#ecaf6a')}
   })
 }
 const grid=arr(20,i=>[94+i%5*103,104+Math.floor(i/5)*117]),trio=(y)=>arr(3,i=>[125+175*i,y])
 const tray=[300,500],ink='#402a19',gold='#ffd581',milk='#fff1ca'
 const order=(i,n=20)=>(i*7+plant*3)%n
 const hint=easy||L===1
 const leafP=[[172,205],[325,240],[190,310],[380,315],[265,357],[400,227]]
 const root=i=>[100+i*400/(total-1),188],rootEnd=i=>[root((i+1)%total)[0],391+42*(i%2)],rootGoal=i=>[root(i)[0],520]
 const herb=[[124,95],[304,90],[482,95]],press=[[160,370],[300,278],[440,370]]
 const samples=[[120,125],[300,125],[480,125],[187,305],[410,305]]
 const target=i=>(i+plant+L)%5
 const cross=i=>i===(s.n+plant)%3||i===3+(s.n%2)?6:[5,7,9,8,4][i]
 const board=id===9?[[[108, 300], [108, 72], [322, 72]], [[108, 72], [108, 300], [322, 300], [322, 528]], [[108, 72], [108, 224], [250, 224], [250, 72], [393, 72]], [[108, 224], [108, 72], [250, 72], [250, 224], [393, 224], [393, 376]], [[108, 376], [108, 528], [250, 528], [250, 376], [393, 376], [393, 528], [535, 528]], [[108, 414], [108, 528], [215, 528], [215, 414], [322, 414], [322, 300], [428, 300], [428, 186]], [[108, 414], [108, 300], [215, 300], [215, 414], [322, 414], [322, 528], [428, 528], [428, 414], [535, 414]], [[108, 528], [108, 414], [215, 414], [215, 528], [322, 528], [322, 414], [428, 414], [428, 528], [535, 528], [535, 414]], [[108, 72], [108, 163], [193, 163], [193, 254], [108, 254], [108, 346], [193, 346], [193, 437], [108, 437], [108, 528], [193, 528]], [[108, 72], [108, 163], [193, 163], [193, 72], [279, 72], [279, 163], [364, 163], [364, 254], [450, 254], [450, 346], [535, 346], [535, 437]], [[108, 437], [108, 346], [193, 346], [193, 437], [279, 437], [279, 528], [364, 528], [364, 437], [450, 437], [450, 346], [535, 346], [535, 254], [450, 254]], [[108, 346], [108, 437], [193, 437], [193, 346], [279, 346], [279, 254], [193, 254], [193, 163], [279, 163], [279, 72], [364, 72], [364, 163], [450, 163], [450, 72]]][L-1]:[]
 const mirrors=board.slice(0,-1),source=[36,board[0]?.[1]],goal=board.at(-1)
 const links=Math.max(0,Math.floor((L-3)/2)),radius=L<3?48:L<6?43:34
 const linked=i=>i%2===0&&i<2*links
 const direction=([x,y],[u,v])=>x<u?0:y<v?1:x>u?2:3
 if(id===9){
   heading.textContent='Мозаїка · '+L+'/12'
   desc.textContent='Повертай дзеркала, щоб провести промінь крізь усі до квітки.'+(links?' Золоте дзеркало повертає й блакитне з тією ж літерою.':'')
   if(!s.solar){
     s.solar=true;s.n=0
     s.angles=mirrors.map((p,i)=>{
       const clicks=j=>1+(j<L-1?1:0)
       return (direction(mirrors[i-1]||source,p)+direction(p,board[i+1])+8-clicks(i)-(linked(i-1)&&i?clicks(i-1):0))%4
     })
   }
 }
 const trace=i=>arr(9,j=>[86+j*54,283+Math.sin(j*.83+i*.9)*89+(i%2)*62])
 const timing=()=>easy?Infinity:(id===1?10:12)-2*L
 const bloom=()=>easy?clock>.9:clock>1.5&&clock<6.4-L
 const bent=()=>[300+175*(s.n%2?1:-1),192]
 const stemX=()=>[300,208,395,267][s.n]
 const flyGoal=()=>[[473,120],[134,130],[460,438],[290,121]][s.n]
 const pair=i=>(i+1+plant%2)%3
 const pick=(points,p,r=64)=>points.reduce((best,a,i)=>dist(a,p)<=r&&(best<0||dist(a,p)<dist(points[best],p))?i:best,-1)
 const tick=(p,r)=>{if(hint)ring(p,r)}
 function sprig(x,y,k){
   line([[x,y+58],[x,y-46]],'#819c54',7)
   leaf(x,y+20,-.35,62,k===4?'#bfd9b2':'#91b241');leaf(x,y,-2.62,65)
   if(k===1)flower(x,y-38,1,39)
   if(k===2)oval(x,y+15,12,10,gold)
   if(k===3)for(let i=0;i<5;i++)flower(x+(i%2?9:-9),y-i*14,3,14)
   if(k===4)line([[x,y+20],[x+56,y]],'#fff',5)
 }
 function render(){
   const p=drag?.p,n=s.n
   g.clearRect(0,0,600,600);g.lineCap='round';g.lineJoin='round'
   if(id===1){
     grid.forEach(([x,y],i)=>{
       g.fillStyle=gradient(x-44,y-48,x+45,y+46,'#512413','#27150d','#472613');g.fillRect(x-48,y-52,96,104);g.strokeStyle='#cb8537';g.lineWidth=4;g.strokeRect(x-48,y-52,96,104)
       for(let j=0;j<20;j++)oval(x+Math.sin(i+j*19)*37,y+Math.cos(j*11)*39,3,2,'#ac6b3677')
       if(s.done.includes(i)){leaf(x,y+12,-.87,49);leaf(x,y+10,-2.53,43);line([[x,y+29],[x,y+9]],'#b4bc50',5)}
       else oval(x,y,12,19,'#cf8d3f','#ffd191',2,.52)
       if(i===order(n)){luminous([x,y],32+3*Math.sin(t*5));ring([x,y],42);}
     })
   }
   if(id===2){
     stem([300,156],[300,69]);flower(300,78,plant,46)
     for(let i=total-1;i>=0;i--){
       const end=i<n?rootGoal(i):i===n&&p?p:rootEnd(i),start=root(i),col=i===n?gold:'#f4d8ac'
       line([[300,145],start],col,10)
       const path=arr(15,j=>[start[0]+(end[0]-start[0])*j/14+12*Math.sin(j*pi/7),start[1]+(end[1]-start[1])*j/14])
       line(path,ink,16);line(path,col,9)
       for(let j=3;j<=11;j+=4)line([path[j],[path[j][0]+24,path[j][1]+28]],col,4)
       if(i===n){ring(end,26);ring(rootGoal(i),33);line([start,rootGoal(i)],'#ffed8a92',2,[5,9])}
       else oval(...rootGoal(i),11,11,i<n?'#c5de69':'#663720',milk)
     }
   }
   if(id===3||id===6||id===8){
     leaf(41,265,.02,529,'#87bd6d')
     if(id===3){
       vial(...tray);ring(tray,69)
       leafP.slice(0,total).forEach((a,i)=>{if(!s.done.includes(i)&&drag?.i!==i)drop(...a,easy?26:Math.max(14,28-14*clock/timing()))});if(p)drop(...p)
     }else if(id===6){
       leafP.slice(0,total).forEach((a,i)=>{
         line([[a[0]-34,270],a],'#d2edc8',5)
         if(s.done.includes(i))flower(...a,0,21)
         else if(hint||p&&dist(p,a)<80)oval(...a,9,9,gold)
       })
       if(p){
         g.save();g.beginPath();g.arc(...p,72,0,pi*2);g.clip()
         g.translate(-p[0]*.6,-p[1]*.6);g.scale(1.6,1.6);leaf(41,265,.02,529,'#87bd6d')
         leafP.slice(0,total).forEach((a,i)=>{if(dist(p,a)<62){line([[a[0]-34,270],a],'#e8f8d3',4);flower(...a,s.done.includes(i)?3:0,16)}});g.restore()
       }
     }else{
       for(let i=total-1;i>=n;i--){
         const path=trace(i).slice(i===n?(drag?.step||0):0)
         line(path,'#2f4244',9);line(path,i===n?'#ffedb9':'#b4d2ec',4)
         if(i===n){path.forEach(a=>oval(...a,9,9,milk,'#7c4a24'));ring(path[0],26)}
       }
       if(p){line([p,trace(n)[drag.step]],gold,3);line([p,[p[0]+28,p[1]-8],[p[0]+77,p[1]-87]],gold,10)}
     }
   }
   if(id===4){
     const x=stemX()
     stem([x,516],[x,110]);flower(x,101,plant,79);leaf(x,260,-.41,128);leaf(x,336,-2.43,146);oval(x,326,18,16,gold,ink)
     line([[x-110,322],[x+110,212]],milk,4,[12,10]);oval(x,267,8,8,'#fff');if(p)line([drag.start,p],gold,4)
   }
   if(id===5){
     const i=(n+plant)%3
     stem([300,290],[300,108]);flower(300,102,plant,63)
     leaf(300,184,i===0?2.45:-2.69,162,i===2?'#b56421':'#9ab74d')
     leaf(300,205,i===0?.73:-.46,143)
     oval(300,335,131,69,gradient(169,300,431,330,'#81391c','#e39a51','#71381c'),gold)
     oval(300,289,132,49,i===0?'#ab7042':i===1?'#52a4bc':'#542e19',gold,6)
     if(i===0)line([[248,269],[283,294],[246,313],[322,302],[358,323]],'#492416',4)
     if(i===1)[258,314,381].forEach(x=>drop(x,294,16))
     if(i===2){luminous([487,102],50);label(300,388,'Сонячні плями')}
     if(p)ring([300,223],177)
     trio(490).forEach((a,j)=>{
       let [x,y]=drag?.i===j?p:a
       if(hint&&j===i)ring([x,y],67)
       if(j===0)tool(x-51,y+38,5)
       if(j===1){oval(x,y,65,41,'#d99b42',gold);for(let z=0;z<12;z++)oval(x+Math.cos(z*8)*42,y+Math.sin(z*12)*25,5,4,'#925222')}
       if(j===2){g.fillStyle='#efe2becc';g.fillRect(x-56,y-47,112,97);for(let z=-49;z<55;z+=19)line([[x+z,y-45],[x+z,y+46]],'#aa925b',4);line([[x-65,y-47],[x+65,y-47]],gold,9)}
       label(a[0],575,['Лійка','Губка','Завіса'][j])
     })
   }
   if(id===7){
     trio(140).forEach(([x,y],i)=>{
       let b=trio(431)[pair(i)];const k=(plant+i)%5
       stem([x,230],[x,y]);stem([b[0],530],b);flower(x,y,k,70);flower(...b,k,70)
       if(s.done.includes(i))luminous(b,28)
       else {luminous([x,y],26);if(drag?.i===i)tick(b,74)}
     });if(p)luminous(p,22)
   }
   if(id===9){
     luminous(source,28);flower(...goal,plant,radius)
     let ray=true,dir=0,hits=0
     line([source,mirrors[0]],'#ffef88',8)
     mirrors.forEach(([x,y],i)=>{
       if(!ray)return
       dir=(s.angles[i]-dir+4)%4
       ray=dir===direction(board[i],board[i+1])
       const [dx,dy]=[[1,0],[0,1],[-1,0],[0,-1]][dir]
       const stop=board.filter(([u,v])=>(u-x)*dy===(v-y)*dx&&(u-x)*dx+(v-y)*dy>0).sort((a,b)=>dist(a,[x,y])-dist(b,[x,y]))[0]
       line([[x,y],ray?board[i+1]:stop||[x+620*dx,y+620*dy]],'#ffec82',8)
       if(ray)hits++
       else if(L<5)ring([x,y],radius+9)
     })
     mirrors.forEach(([x,y],i)=>{
       const paired=i<links*2,col=paired?(linked(i)?'#ffc543':'#77e4ff'):'#d9af72'
       oval(x,y,radius,radius,'#493522',col,paired?6:3)
       place(x,y,s.angles[i]*pi/4,()=>{let r=radius-7;line([[-r,0],[r,0]],'#ab7738',20);line([[-r,-1],[r,-1]],'#c5f3ff',12);line([[-r,-4],[r,-4]],'#fff',3)})
       if(paired){oval(x+24,y-25,14,14,col);g.save();g.fillStyle='#322314';g.font='bold 20px Georgia';g.textAlign='center';g.fillText('ABCD'[i>>1],x+24,y-19);g.restore()}
     })
     s.n=hits;status()
     if(ray&&!busy){s.n=total-1;win(goal,'')}
   }
   if(id===10||id===14){
     samples.forEach((a,i)=>{
       const k=target(i),[x,y]=drag?.i===i?p:a
       if(id===10){
         if(s.pick===i)return
         flower(x,y,k,68,cross(i));if(hint)label(a[0],a[1]+91,String(cross(i)))
       }else{sprig(x,y,k);if(hint||drag?.i===i)label(a[0],a[1]+85,odors[k][0],milk,19)}
     })
     if(id===10){
       oval(...tray,119,51,gradient(200,460,380,510,'#d4b776','#704522','#b6934e'),gold,5)
       if(s.pick>=0)flower(...tray,target(s.pick),47,cross(s.pick))
       if(s.hybrid&&t<revealed){flower(...tray,s.hybrid[0],89,12);flower(...tray,s.hybrid[1],49,6)}
     }else {vial(...tray);label(300,37,odors[(plant+n)%5][1],milk,21)}
   }
   if(id===11){
     g.fillStyle='#f6e1ab';g.fillRect(56,180,488,365);g.strokeStyle='#9e6d35';g.lineWidth=3;g.strokeRect(70,194,460,337)
     function shape(i,[x,y],ghost){if(i===0)leaf(x-45,y+24,-.58,119,'#8ba95e',ghost);else flower(x,y,i===1?3:1,i===1?61:46,i===1?8:5,ghost)}
     press.forEach((a,i)=>{shape(i,a,!s.done.includes(i));if(!s.done.includes(i))shape(i,drag?.i===i?p:herb[i],false)})
     if(n===3){const y=p?clamp(p[1],180,525):180;line([[77,y],[523,y]],gradient(0,y-33,0,y+33,'#724321','#f2ca78','#804515'),63);ring([300,y],33)}
   }
   if(id===12){
     const open=bloom(),r=open?137:50
     g.fillStyle='#071a39b5';g.fillRect(0,0,600,600)
     oval(490,90,54,54,'#fcf3c9');stem([300,390],[300,197]);if(open)luminous([300,197],151);flower(300,197,1,r)
     oval(...tray,80,61,'#83512f',gold);oval(300,470,52,16,'#402313',gold,5)
     if(p)luminous(p,28)
     label(300,424,open?'Пилок дозрів':'Бутон спить')
   }
   if(id===13){
     const a=flyGoal()
     g.fillStyle='#0f2929c4';g.fillRect(0,0,600,600)
     for(let i=0;i<28;i++)oval(300+268*Math.sin(i*21),309+235*Math.cos(i*8),3+Math.sin(t+i),3,'#ecdb88')
     stem([a[0],a[1]+99],a);flower(...a,plant,70)
     if(p){luminous(p,73);oval(...p,20,31,'#fee87b',gold)}
     luminous(fly,29);oval(...fly,10,16,'#f9ff8d');for(let d of [-1,1])oval(fly[0]+d*16,fly[1]-10,8,18,'#fffff8ac',milk,1,d*.79)
   }
   if(id===15){
     const a=s.stage?[300,128]:p||bent()
     line([[321,521],[321,100]],'#d68a3a',23);line([[321,521],[321,100]],gold,6)
     stem([300,520],[300,322]);stem([300,322],a);flower(...a,plant,67)
     if(!s.stage)ring([300,128],52)
     else{ring([300,322],84);if(p)line(drag.path,'#f7d097',15)}
   }
   if([1,2,3,4,6,7].includes(id)){
     const a=p||(id===6?[98,491]:[1,2,4].includes(id)?[64,562]:[46,311])
     tool(...a,id)
     if(hold>0&&p){g.beginPath();g.arc(...p,46,0,Math.min(1,hold/.4)*pi*2);g.strokeStyle=gold;g.lineWidth=7;g.stroke()}
   }
   if([1,3].includes(id)&&!easy){line([[40,29],[560,29]],ink,11);line([[40,29],[40+520*Math.max(0,1-clock/timing()),29]],gold,8)}
   if(fx&&t-fx.t<.55){let u=t-fx.t;if(id===1)drop(fx.p[0],fx.p[1]-44+u*50,16-u*26);oval(...fx.p,18+u*100,18+u*100,null,'rgba(249,231,124,'+(1-u/.55)+')',5)}
 }
 function water(p){
   const d=drag,i=order(s.n),[x,y]=grid[i]
   d.p=p
   if(Math.abs(x-p[0])<=54&&Math.abs(y-p[1])<=59&&!s.done.includes(i)){
     s.done.push(i);win([x,y],'Паросток! Шукай наступне сяйво.')
     if(!busy)drag=d
   }
   if(!busy)render()
 }
 function begin(p,pid){
   if(busy||drag||off||paused)return
   if(!audio)try{const A=window.AudioContext||window.webkitAudioContext;if(A)audio=new A()}catch{}
   if(audio?.state==='suspended')audio.resume().catch(()=>{})
   let i=-1
   const narrow=hint?65:54
   switch(id){
     case 2:if(dist(p,rootEnd(s.n))>narrow)return tell('Починай від кінчика, позначеного кільцем.');break
     case 3:i=pick(leafP.slice(0,total),p,46);if(i<0||s.done.includes(i))return tell('Візьми піпеткою краплю з листка.');break
     case 5:i=pick(trio(490),p,96);if(i<0)return tell('Почни з одного з трьох інструментів унизу.');break
     case 7:i=pick(trio(140),p,78);if(i<0||s.done.includes(i))return tell('На верхніх квітах шукай світлу серединку.');break
     case 8:if(dist(p,trace(s.n)[0])>narrow)return tell('Знайди золоте кільце зліва.');break
     case 9:{
       i=pick(mirrors,p,radius+17)
       if(i<0)return tell('Торкнися самого дзеркала.')
       s.angles[i]=(s.angles[i]+1)%4
       if(linked(i))s.angles[i+1]=(s.angles[i+1]+1)%4
       if(s.turns>=2*L+3&&s.turns%4===0)s.errors++
       s.turns=(s.turns||0)+1
       tell('Куди тепер падає світло?');sound(false);render()
       if(!busy)persist()
       return
     }
     case 10:case 14:
       if(t<revealed)return
       i=pick(samples,p,79);if(i<0||id===10&&i===s.pick)return tell('Почни зі зразка на столі.')
       if(id===14)tell(odors[target(i)][0])
       break
     case 11:
       if(s.n===3){if(Math.abs(p[1]-180)>62)return tell('Візьми валик на верхньому краї аркуша.')}
       else{i=pick(herb,p,83);if(i<0||s.done.includes(i))return tell('Перенеси зразок з верхнього ряду.')}
       break
     case 12:
       if(dist(p,[300,197])>80)return tell('Пилок знаходиться в серединці квітки.')
       if(!bloom())return wrong('Ще зарано. Дай бутону розгорнутися.')
       break
     case 15:
       if(!s.stage&&dist(p,bent())>90)return tell('Починай з квітки на похиленому пагоні.')
       if(s.stage&&Math.abs(dist(p,[300,322])-84)>57)return tell('Починай на кільці й обведи його.')
       break
   }
   drag={start:p,p,i,pid,step:0,path:[p],displacement:0,turn:0}
   if(id===1){water(p);return}
   if(id===8)drag.step=1
   render()
 }
 function motion(p,end=false){
   if(!drag||paused||busy)return
   const d=drag,i=d.i,n=s.n
   if(id===1){water(p);if(end)drag=null;return}
   d.displacement=Math.max(d.displacement,dist(p,d.start))
   if(id===7&&trio(431).some((a,j)=>j!==pair(i)&&dist(p,a)<45))return wrong('Пензель зачепив іншу квітку. Обійди її з краю.')
   if(id===8){
     const path=trace(n)
     while(d.step<path.length&&dist(p,path[d.step])<(hint?50:40))d.step++
     if(d.step>=path.length)return win(p,'Знято цілу нитку! Наступну теж веди зліва.')
     if(Math.min(dist(p,path[d.step]),dist(p,path[d.step-1]))>(hint?116:84))return wrong('Гачок зісковзнув. Рухайся повільно по нитці.')
   }
   if(id===15&&s.stage){
     const a=[300,322],ang=b=>Math.atan2(b[1]-a[1],b[0]-a[0])
     if(Math.abs(dist(p,a)-84)>62)return wrong('Стрічка сповзла. Тримайся біля кільця.')
     d.turn+=Math.atan2(Math.sin(ang(p)-ang(d.p)),Math.cos(ang(p)-ang(d.p)))
     if(dist(p,d.p)>4)d.path.push(p)
     if(Math.abs(d.turn)>(hint?4.8:5.52))return win(a,'Опора тримається. Подбаймо і про сусідній пагін.')
   }
   d.p=p
   if(!end)return
   drag=null;hold=0
   if(d.displacement<18&&id!==1&&id!==6){if(id!==14)tell('Тримай палець і веди до цілі.');return}
   switch(id){
     case 2:
       if(dist(p,rootGoal(n))<(hint?65:46))win(p,'Корінець випрямлено. Стеж за наступним кільцем.')
       else wrong('Поверни кінчик у кільце прямо під його початком.')
       break
     case 3:
       if(dist(p,tray)<84){s.done.push(i);win(tray,'Крапля в колбі! Шукай наступну.')}
       else wrong('Тримай палець на склі аж до горлечка.')
       break
     case 4:{
       const [x,y]=d.start,dx=p[0]-x,dy=p[1]-y
       if(x>stemX()-25||p[0]<stemX()+25)return wrong('Ножиці мають перетнути стебло зліва направо.')
       if(Math.abs(y+dy/dx*(stemX()-x)-267)>51-7*L)return wrong('Зріз має пройти через позначку над вузлом.')
       if(Math.abs(Math.atan2(dy,dx)+.464)>.52-.102*L)return wrong('Нахили леза вздовж світлої риски.')
       win(p,'Вузол цілий. Звідси виросте новий пагін.')
       break
     }
     case 5:
       if(dist(p,[300,223])>210)return tell('Піднеси інструмент прямо до рослини.')
       if(i===(n+plant)%3)win(p,'Рослина врятована. Оглянь наступну.')
       else wrong(['Земля в тріщинах. Поверни їй вологу.','На поверхні стоїть вода. Чим увібрати зайве?','Листя вигоріло. Притіни рослину.'][(n+plant)%3])
       break
     case 7:
       if(dist(p,trio(431)[pair(i)])<84){s.done.push(i);win(p,'Перенесено пилок спорідненої квітки.')}
       else wrong('Звір колір і кількість пелюсток обох квіток.')
       break
     case 8:wrong('Нитку відпущено зарано. Не пропускай намистинки.');break
     case 10:
       if(dist(p,tray)>119)return tell('Залиши квітку в чаші.')
       if(s.pick===-1){s.pick=i;persist();tell('Знайди іншу квітку з такою самою кількістю пелюсток.');sound(false)}
       else if(cross(i)===cross(s.pick)){
         s.hybrid=[target(i),target(s.pick)];s.pick=-1;revealed=t+1.5
         win(tray,'Нова квітка! З обох форм вона успадкувала колір.')
       }else{s.pick=-1;wrong('Різна кількість пелюсток. Обидві квітки повернулися на стіл.')}
       break
     case 11:
       if(n===3){if(p[1]>471)win(p);else wrong('Прокоти валик до нижнього краю.')}
       else if(dist(p,press[i])<(hint?79:55)){s.done.push(i);win(p,n===2?'Тепер прокоти валик униз.':'Цей зразок на місці.')}
       else wrong('Зістав форму й розмір зразка з відбитком.')
       break
     case 12:
       if(!bloom())wrong('Квітка закрилася. Спробуй ще раз після розкриття.')
       else if(dist(p,tray)<87)win(tray,'Пилок збережено. Дочекайся наступної квітки.')
       else wrong('Опусти пилок у мішечок.')
       break
     case 14:
       if(dist(p,tray)>86)return
       if(target(i)===(plant+n)%5)win(tray,odors[target(i)][0]+'! Який аромат далі?')
       else wrong('Цей зразок пахне інакше. '+odors[target(i)][1])
       break
     case 15:
       if(s.stage)wrong('Заверши повне коло навколо місця зламу.')
       else if(dist(p,[300,128])<(hint?79:60)){s.stage=1;persist();tell('Веди пальцем навколо кільця, щоб зробити підв’язку.');sound(false)}
       else wrong('Підведи квітку до верхньої частини опори.')
       break
   }
 }
 function advance(dt){
   const n=s.n,p=drag?.p
   if([1,3].includes(id)&&!easy){
     clock+=dt
     if(clock>timing())return wrong(id===1?'Насіння підсохло. Спробуй знову.':'Зійшло сонце! Роса знову зібралася на листку.')
   }
   if(id===12){
     clock+=dt
     if(!easy&&clock>=6.4-L)return wrong('Ніч минула. Спіймай наступне цвітіння.')
   }
   if(!p)return
   if(id===6){
     const i=pick(leafP.slice(0,total),p,44)
     if(i>=0&&!s.done.includes(i)){
       if(drag.index!==i){drag.index=i;hold=0}
       hold+=dt
       if(hold>.39){
         const d=drag;s.done.push(i)
         win(p,'Залозу знайдено. Шукай на інших жилках.')
         if(!busy)drag=d
       }
     }else hold=0
   }
   if(id===13){
     let r=dist(p,fly)
     if(r>(hint?185:135)){if(drag.together&&!drag.lost){drag.lost=true;s.errors++;sound(true);persist()}tell('Поверни ліхтар до світлячка.',true);return}
     drag.together=true;drag.lost=false
     if(r>10){
       const f=Math.min(1,dt*(hint?254:195)/r)
       fly=fly.map((v,j)=>v+(p[j]-v)*f)
       tell('Веди вогник до квітки.')
     }
     if(dist(fly,flyGoal())<62)win(flyGoal(),'Квітку запилено! Повернися до вогника внизу.')
   }
 }
 function frame(now){
   if(off)return
   raf=requestAnimationFrame(frame)
   if(paused||document.hidden||busy){last=0;return}
   if(last&&now-last<28)return
   const dt=last?Math.min(.08,(now-last)/1000):0;last=now;t+=dt
   advance(dt);if(!busy&&(drag||[1,3,12,13].includes(id)||fx&&t-fx.t<.65||t<revealed+.15))render()
 }
 function xy(e){const r=c.getBoundingClientRect();return [clamp((e.clientX-r.left)*600/r.width,0,600),clamp((e.clientY-r.top)*600/r.height,0,600)]}
 c.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0||paused||busy)return
   e.preventDefault();c.setPointerCapture(e.pointerId);begin(xy(e),e.pointerId)
 }
 c.onpointermove=e=>{if(drag?.pid===e.pointerId)motion(xy(e))}
 c.onpointerup=e=>{if(drag?.pid===e.pointerId){motion(xy(e),true);if(!busy)render()}}
 c.onpointercancel=c.onlostpointercapture=e=>{if(drag?.pid===e.pointerId){drag=null;hold=0;if(!busy)render()}}
 status();tell(easy?'Тренування без обмеження часу.':'Виконуй завдання рухом пальця.')
 if(s.stage===1)tell('Обведи місце зламу пальцем.')
 render();raf=requestAnimationFrame(frame)
 function close(){
   off=true;cancelAnimationFrame(raf);clearTimeout(finish);audio?.close?.().catch(()=>{})
   c.onpointerdown=c.onpointerup=c.onpointermove=c.onpointercancel=c.onlostpointercapture=null
   el.remove()
 }
 close.pause=v=>{paused=!!v;drag=null;hold=0;last=0;if(!paused&&!busy)render()}
 return close
}
return Object.freeze({mount,title,tip})
})()
