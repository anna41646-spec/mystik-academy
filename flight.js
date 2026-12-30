// Ignarion • Forest of hungry blossoms. Coordinates are in flight units.
function mountFlight(host){
 const root=document.createElement('section')
 root.id='flight'
 root.innerHTML=`<canvas aria-label="Ліс хижих рослин"></canvas>
 <div class="hud" hidden><span class="score"></span><span class="track"><i></i></span><button aria-label="Пауза">Ⅱ</button></div>
 <button class="shield" hidden aria-label="Магічний щит">🛡</button>
 <div class="veil"><div class="flight-card"><div class="folio"></div><div class="rider"></div></div></div>`
 host.replaceChildren(root)
 const q=s=>root.querySelector(s),cv=q('canvas'),g=cv.getContext('2d'),hud=q('.hud'),shield=q('.shield'),score=q('.score'),bar=q('.track i'),veil=q('.veil'),folio=q('.folio')
 const life=new AbortController(),on=(el,event,fn)=>el.addEventListener(event,fn,{signal:life.signal})
 let state='load',ride=player.flight?.ride===1?1:0,raf=0,prev=0,down=false,pointer=null
 let forest,atlas,riders,run,W,H,scale,top,heroX
 const end=9050,clamp=(n,a,b)=>Math.max(a,Math.min(n,b)),rand=n=>Math.sin(n*713.92)*.5+.5
 const watch=new MutationObserver(()=>{if(!root.isConnected){life.abort();cancelAnimationFrame(raf);watch.disconnect()}})
 watch.observe(document.body,{childList:true,subtree:true})
 function panel(mode,title){
   state=mode;down=false;pointer=null;cancelAnimationFrame(raf)
   hud.hidden=shield.hidden=true;veil.hidden=false;veil.scrollTop=0
   folio.innerHTML='<div class="eyebrow">Поле польотів  ✦  01</div><h2 class="flight-title">'+title+'</h2>'
   q('.rider').style.backgroundPosition=ride?'center bottom':'center top'
 }
 function line(text,cls='tip'){const p=document.createElement('div');p.className=cls;p.textContent=text;folio.append(p);return p}
 function btn(text,fn,where=folio,cls=''){
   const b=document.createElement('button');b.type='button';b.textContent=text;b.onclick=fn;b.className=cls;where.append(b);return b
 }
 function leave(){player.location='academy';saveGame();renderCampus()}
 function exits(){
   const row=line('','row');btn('До академії',leave,row)
   FieldMagic.discoveries(folio,true)
 }
 function menu(){
   panel('menu','Ліс хижих рослин')
   const record=player.flight
   if(record)line('Рекорд  '+record.best+' ✦  ·  '+record.gems.length+' / 5 💎  ·  '+record.owls.length+' / 3 🦉','record')
   const row=line('','row')
   ;['Мітла','Літаючий килим'].forEach((label,i)=>{
     btn(label,()=>{ride=i;menu()},row).setAttribute('aria-pressed',String(i===ride))
   })
   line(ride?'Килим плавно набирає висоту й повільніше опускається.':'Мітла швидко підіймається й стрімко пірнає.','record')
   line('Утримуй палець для підйому, відпусти для спуску. Збирай зорі, торкайся кліток і шукай кристали між скелями. Щит захищає 3 секунди.')
   btn('Почати політ',start,folio,'sun');exits()
 }
 function start(){
   run={x:0,y:270,v:0,t:0,hp:3,safe:0,guard:0,cool:0,stars:0,gems:[],owls:[],items:[],rocks:[],buds:[],dust:[]}
   const item=(x,y,k='star',id=0)=>run.items.push({x,y,k,id})
   for(let j=0;j<9;j++)item(165+j*52,270-105*Math.sin(j*.28))
   for(let j=0;j<10;j++){
     const x=830+840*j,y=270+30*Math.sin(j*2),side=[1,-1,1,1,-1,1,-1,-1,1,-1][j]
     if(j%2){
       run.rocks.push({x,y:y-92,w:230,h:78},{x,y:y+92,w:230,h:78})
       item(x,y,'gem',(j-1)/2)
     }else run.rocks.push({x,y,w:300,h:148})
     for(let i=-3;i<=3;i++){
       for(const s of [-1,1])item(x+i*56,y+s*((j%2?184:148)-i*i*4))
     }
     run.buds.push({x:x+298,side,offset:j*1.7})
     if([1,4,8].includes(j))item(x+350,270-side*118,'owl',j)
   }
   play()
 }
 function play(){
   state='play';veil.hidden=true;hud.hidden=shield.hidden=false;prev=0
   raf=requestAnimationFrame(loop)
 }
 function pause(){
   if(state!=='play')return
   panel('pause','Пауза')
   line('Тримай палець або пробіл, щоб злетіти. Щит — кнопка 🛡 або клавіша S.')
   btn('Продовжити',play,folio,'sun');btn('Вибрати транспорт',menu);exits()
 }
 function finish(win){
   const r=run,old=player.flight||{best:0,owls:[],gems:[],wins:0}
   const merge=key=>[...new Set([...old[key],...r[key]])]
   const next={ride,best:Math.max(old.best,r.stars),owls:merge('owls'),gems:merge('gems'),wins:old.wins+Number(win)}
   const prize=5*(next.gems.length-old.gems.length)+10*(next.owls.length-old.owls.length)+(win?10+Math.floor(r.stars/5):0)
   panel('result',win?'Ліс пройдено!':'Політ завершено')
   line(Math.floor(r.x/end*100)+'%  ·  '+r.stars+' ✦  ·  '+r.gems.length+' / 5 💎  ·  '+r.owls.length+' / 3 🦉','record')
   const status=line('')
   function commit(){
     const candidate={...player,flight:next,coins:player.coins+prize,crystals:player.crystals+next.gems.length-old.gems.length,lastSaved:new Date().toISOString()}
     if(!persistHero(candidate)){status.textContent='Не вдалося зберегти результат. Перевір, чи гра відкрита в іншій вкладці.';return false}
     Object.assign(player,candidate);updateHeader()
     status.textContent='Збережено · Рекорд '+next.best+' ✦  ·  +'+prize+' аурінів'
     return true
   }
   if(!commit()){const b=btn('Повторити збереження',()=>{if(commit())b.remove()})}
   btn('Ще один політ',start,folio,'sun');btn('Вибрати транспорт',menu);exits()
 }
 function guard(){if(state==='play'&&run.cool<=0){run.guard=3;run.cool=11}}
 q('.hud button').onclick=pause;shield.onclick=guard
 on(cv,'pointerdown',e=>{if(state==='play'&&pointer===null){pointer=e.pointerId;cv.setPointerCapture(pointer);down=true}})
 for(const evt of ['pointerup','pointercancel','lostpointercapture'])on(cv,evt,e=>{if(pointer===e.pointerId){pointer=null;down=false}})
 on(window,'keydown',e=>{
   if(e.key==='Escape'&&!e.repeat){if(state==='play')pause();else if(state==='pause')play();return}
   if(state!=='play')return
   if(['Space','ArrowUp'].includes(e.code)){e.preventDefault();down=true}
   if(e.code==='KeyS')guard()
 })
 on(window,'keyup',e=>{if(['Space','ArrowUp'].includes(e.code))down=false})
 on(window,'blur',pause);on(document,'visibilitychange',()=>{if(document.hidden)pause()})
 function fit(){
   const w=root.clientWidth,h=root.clientHeight,d=Math.min(2,devicePixelRatio||1)
   if(!w||!h)return
   cv.width=Math.round(w*d);cv.height=Math.round(h*d)
   scale=Math.min(cv.height/540,cv.width/560);W=cv.width/scale;H=cv.height/scale
   top=(H-540)/2;heroX=Math.min(246,W*.23)
   g.setTransform(scale,0,0,scale,0,0)
 }
 on(window,'resize',fit);fit()
 function bloom(b){
   const a=Math.sin(run.t*2.7+b.offset)
   b.open=a>-.25;b.h=98+Math.max(0,a)*84
   b.y=b.side===1?540-b.h/2:b.h/2
 }
 function burst(x,y,color,n){
   for(let i=0;i<n;i++)run.dust.push({x,y,color,vx:Math.cos(i*2.4)*90,vy:Math.sin(i*2.4)*90,life:.46})
 }
 function step(dt){
   const r=run
   r.t+=dt;r.x=Math.min(end,r.x+dt*(140+62*r.x/end))
   r.v=clamp(r.v+(down?-1:1)*dt*(ride?860:1200),ride?-260:-305,ride?225:273)
   r.y+=dt*r.v
   if(r.y<60||r.y>480){r.y=clamp(r.y,60,480);r.v=0}
   for(const k of ['cool','guard','safe'])r[k]=Math.max(0,r[k]-dt)
   function hit(){
     if(r.guard||r.safe)return
     r.safe=1.8;r.hp--;burst(r.x,r.y,'#ff8366',18)
   }
   for(const o of r.rocks)if(((r.x-o.x)/(o.w*.46+12))**2+((r.y-o.y)/(o.h*.4+15))**2<1)hit()
   for(const b of r.buds){bloom(b);if(Math.abs(b.x-r.x)<51&&Math.abs(r.y-b.y)<b.h*.44+10)hit()}
   if(!r.hp){finish(false);return}
   for(const o of r.items){
     if(o.got||Math.hypot(o.x-r.x,o.y-r.y)>(o.k==='star'?40:53))continue
     o.got=true
     if(o.k==='star')r.stars++
     else r[o.k+'s'].push(o.id)
     burst(o.x,o.y,o.k==='gem'?'#65ffff':'#fff79a',o.k==='star'?6:22)
   }
   for(const p of r.dust){p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt}
   r.dust=r.dust.filter(p=>p.life>0)
   if(r.x>=end)finish(true)
 }
 function draw(){
   const r=run,offset=heroX-r.x,t=r.t
   const bw=Math.max(H*forest.width/forest.height,W),bh=bw*forest.height/forest.width
   const scroll=r.x*.19
   for(let i=Math.floor(scroll/bw);i<=Math.floor((scroll+W)/bw);i++){
     g.save();g.translate(i*bw-scroll,0)
     if(i%2){g.translate(bw,0);g.scale(-1,1)}
     g.drawImage(forest,0,(H-bh)/2,bw+1,bh);g.restore()
   }
   g.fillStyle='#063c4250';g.fillRect(0,0,W,H)
   g.save();g.translate(0,top)
   function sprite(col,row,x,y,w,h){
     g.drawImage(atlas,col*500,row*500,500,500,x-w/2,y-h/2,w,h)
   }
   function foliage(speed,alpha,size){
     g.save();g.globalAlpha=alpha
     for(let i=Math.floor(r.x*speed/size)-1;i<=(r.x*speed+W)/size+1;i++){
       const x=i*size-r.x*speed
       const y=540+size*(.215+rand(i)*.08)
       sprite(0,0,x,y,size*1.35,size)
       g.save();g.translate(x,540-y);g.scale(1,-1);sprite(0,0,0,0,size*1.4,size);g.restore()
     }
     g.restore()
   }
   foliage(.5,.75,330)
   for(let i=0;i<36;i++){
     g.fillStyle='rgba(255,251,168,'+(.55+.35*Math.sin(i+t*2))+')'
     g.beginPath();g.arc((rand(i)*W+W-(r.x*.44)%W)%W,rand(i+103)*540+Math.sin(i+t)*10,2,0,7);g.fill()
   }
   for(const o of r.rocks){
     const x=o.x+offset
     if(x>-200&&x<W+200)sprite(0,0,x,o.y-8,o.w*1.08,o.h*2)
   }
   for(const b of r.buds){
     const x=b.x+offset
     if(x< -100||x>W+100)continue
     g.save();g.translate(x,b.y);g.scale(-1,b.side)
     sprite(b.open?1:0,b.open?0:1,0,0,162,b.h*1.2);g.restore()
   }
   function jewel(x,y,gem){
     g.save();g.translate(x,y);g.beginPath()
     for(let i=0;i<8;i++){
       const a=i*Math.PI/4,d=gem?(i%2?12:19):(i%2?4.7:11)
       g.lineTo(Math.cos(a)*d,Math.sin(a)*d*(gem?1.32:1))
     }
     g.closePath();g.fillStyle=gem?'#18dfff':'#ffd438';g.strokeStyle=gem?'#063e84':'#a65008'
     g.lineWidth=2;g.stroke();g.fill();g.fillStyle='#fffdd4';g.fillRect(-2,-4,4,7);g.restore()
   }
   for(const o of r.items){
     const x=o.x+offset
     if(o.got||x< -60||x>W+60)continue
     const y=o.y+Math.sin(t*3+o.x)*3
     if(o.k==='owl')sprite(1,1,x,y,101,82)
     else jewel(x,y,o.k==='gem')
   }
   if(end+offset<W+120){
     g.save();g.strokeStyle='#ffdc70';g.lineWidth=9;g.shadowBlur=26;g.shadowColor='gold'
     g.beginPath();g.ellipse(end+offset,270,49,235,0,0,7);g.stroke();g.restore()
   }
   for(const p of r.dust){g.fillStyle=p.color;g.fillRect(p.x+offset,p.y,p.life*10,p.life*10)}
   g.save();g.translate(heroX,r.y);g.rotate(r.v*.00083)
   for(let i=0;i<18;i++){
     const a=(i/18+t*1.5)%1
     g.globalAlpha=1-a;g.fillStyle=ride?'#82ffed':'#ffed82'
     g.fillRect(-50-a*95,14+Math.sin(i*42+t*5)*a*16,5,4)
   }
   g.globalAlpha=r.safe?.81+.17*Math.sin(t*24):1
   g.drawImage(riders,0,ride*500,1000,500,-91,-41+Math.sin(t*5)*2,155,77.5)
   if(r.guard||r.safe){
     g.strokeStyle=r.guard?'#aafaff':'#ff9b70';g.fillStyle=r.guard?'#67faff33':'#ff623526';g.lineWidth=3
     g.beginPath();g.arc(-8,0,70,0,7);g.fill();g.stroke()
   }
   g.restore();foliage(1.22,1,206);g.restore()
   if(top>0){
     for(const flip of [false,true]){
       g.save();if(flip){g.translate(0,H);g.scale(1,-1)}
       const shade=g.createLinearGradient(0,0,0,top+36)
       shade.addColorStop(0,'#051c20');shade.addColorStop(.83,'#082c2ebf');shade.addColorStop(1,'#0c362600')
       g.fillStyle=shade;g.fillRect(0,0,W,top+36);g.restore()
     }
   }
   const label='<b>'+'♥'.repeat(r.hp)+'</b>  ✦ '+r.stars+'  💎 '+r.gems.length+'  🦉 '+r.owls.length
   if(score.dataset.label!==label){score.innerHTML=label;score.dataset.label=label}
   bar.style.width=r.x/end*100+'%'
   shield.disabled=r.cool>0
   const icon=r.cool?String(Math.ceil(r.cool)):'🛡'
   if(shield.textContent!==icon)shield.textContent=icon
 }
 function loop(now){
   if(!root.isConnected||state!=='play')return
   let dt=prev?Math.min(.08,(now-prev)/1000):0;prev=now
   do{const d=Math.min(dt,1/90);step(d);dt-=d}while(dt>0&&state==='play')
   if(state==='play'){draw();raf=requestAnimationFrame(loop)}
 }
 async function load(){
   panel('load','Завантаження лісу…')
   btn('До академії',leave)
   try{
     ;[forest,atlas,riders]=await Promise.all(['forest','grove','riders'].map(async name=>{
       const img=new Image();img.src='./'+name+'.webp';await img.decode();return img
     }))
     if(root.isConnected)menu()
   }catch{
     panel('error','Ліс не завантажився')
     btn('Спробувати ще раз',load);exits()
   }
 }
 load()
}
