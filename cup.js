const SKY_COURSES=[
 ['Небесні вежі',0,0,'Тримайся золотих кілець'],
 ['Праліс',5,0,'Чергуй підйоми й пікірування'],
 ['Бухта піратів',5,1,'Лови прискорення парами'],
 ['Грибна ніч',7,0,'Збивай міни на поворотах'],
 ['Крижані піки',6,0,'Стеж за рухомими мінами'],
 ['Сади заходу',6,1,'Обирай верхню або нижню стежку'],
 ['Вежі часу',5,3,'Стережися бічного вітру'],
 ['Аметистові копальні',5,2,'Шукай просвіти між мінами'],
 ['Вулкан',6,2,'Чергування різких спусків і злетів'],
 ['Місячний фінал',6,3,'Вітер і подвійні пастки']
]
function createBroomCup(art,score,bar,wand,notice,reduced,finish,slot,level=0){
 const [,sheet,icons,extra,props]=art,[,img,tile]=SKY_COURSES[level],sky=art[img]
 const lap=3600+level*300,total=lap*2,pi=Math.PI,clamp=x=>Math.max(-1,Math.min(1,x))
 const colors=['#ffdc51','#ff5058','#649aff','#cb85ff','#ff922f','#41f9de']
 const rivals=[1,2,3,4,5].map((id,i)=>({id,x:[-.78,.78,0,-.52,.52][i],y:[.3,.3,-.88,-.36,-.36][i],s:[17,17,68,124,124][i]}))
 const objects=[],bursts=[]
 const gap=level>=7?135:level>=4?155:190
 for(let j=0;j<2;j++){
   for(let i=0,d=200;d<lap-95;i++,d+=gap){
     const dist=j*lap+d
     const lane=(j?-1:1)*[0,-.7,.67,-.62,.72,0,.68,-.65][(i+level)%8]
     const alt=level===0?(i%4===2?-.58:0):.73*Math.sin(i*[0,1.58,.85,1.25,1.6,1,1.1,1.7,2.4,1.83][level]+j)
     objects.push({kind:'ring',s:dist,x:lane,y:alt})
     if((level===2||level===8)&&i%3===0)objects.push({kind:'ring',s:dist+65,x:lane,y:alt})
     if(level===5)objects.push({kind:'ring',s:dist,x:-lane,y:alt>0?-.8:.8})
     if(i%3!==0||level>=3)objects.push({kind:'orb',s:dist,x:lane?0:.73,y:level<2?0:-alt})
     if(level>=7&&i%2)objects.push({kind:'orb',s:dist,x:lane?-lane:-.75,y:alt})
   }
 }
 let y=0,prize=null,impact=null
 let s=0,x=0,tilt=0,t=-3,boost=0,slow=0,spell=0,cool=0,flash=0,message='',done=false
 // Each racer gets a separate chance at a pickup. Keep a held item until activated.
 const names=['Мішечок','Щит','Слиз','Комета']
 const players=[{id:0,set y(v){y=v},set x(v){x=v},set s(v){s=v},get y(){return y},get x(){return x},get s(){return s}},...rivals]
 for(const p of players)Object.assign(p,{item:0,shield:0,stun:0,slip:0,immune:0,deck:[],useAt:0})
 const me=players[0],missiles=[],pools=[]
 for(let distance=300;distance<total-200;distance+=600){
   for(const lane of [-.68,0,.68])objects.push({kind:'bag',y:distance===300?0:Math.sin(distance/400)*.48,x:lane,s:distance})
 }
 function display(){
   if(!slot)return
   slot.disabled=!me.item
   slot.dataset.item=me.item
   slot.setAttribute('aria-label',me.item?'Використати · '+names[me.item]:'Порожньо · знайди мішечок')
   slot.firstElementChild.textContent=me.item?names[me.item]:'Порожньо'
 }
 display()
 function collect(p,bag){
   if(!p.deck.length){
     p.deck=[1,2,3]
     for(let i=2;i>0;i--){
       const j=Math.floor(Math.random()*(i+1))
       ;[p.deck[i],p.deck[j]]=[p.deck[j],p.deck[i]]
     }
   }
   p.item=p.deck.pop();p.useAt=t+1.4+p.id*.45
   if(!p.id){
     prize={age:0,item:p.item,x:bag.x,y:bag.y,z:bag.s-s}
     display();announce('✦ '+names[p.item]+'!')
   }
 }
 function activate(p){
   if(!p.item||t<0||done||p.s>=total)return
   if(!p.id)prize=null
   if(p.item===1){
     p.shield=5;p.slip=p.stun=0
     if(!p.id){slow=0;announce('Щит на 5 секунд')}
   }else if(p.item===2){
     pools.push({kind:'slime',y:p.y,s:p.s-8,x:p.x,owner:p,life:8})
     if(!p.id)announce('Слиз позаду!')
   }else{
     const others=players.filter(q=>q!==p&&q.s<total)
     const ahead=others.filter(q=>q.s>=p.s)
     const target=(ahead.length?ahead:others).sort((a,b)=>Math.abs(p.s-a.s)-Math.abs(p.s-b.s))[0]
     if(!target){if(!p.id){boost=2;announce('Комета прискорює фініш!');p.item=0;display()}return}
     missiles.push({kind:'bolt',owner:p,target,life:1.55,height:p.y,y:p.y,origin:p.s,lane:p.x,s:p.s,x:p.x})
     if(!p.id)announce('Комета летить!')
   }
   p.item=0
   if(!p.id)display()
 }
 function strike(p,slime,attacker){
   if(p.immune>0||p.s>=total)return
   if(p.shield>0){if(!p.id)announce('Щит відбив удар!');return}
   p.immune=3.2
   if(slime)p.slip=1.45
   else p.stun=1.15
   if(!p.id){boost=0;announce(slime?'Слиз! Тримай курс':'Влучання комети!')}
   else if(!attacker.id)announce(slime?'Суперник послизнувся!':'Комета влучила!')
 }
 function items(dt){
   for(const p of players){
     for(const k of ['slip','shield','immune','stun'])p[k]=Math.max(0,p[k]-dt)
     if(p.slip){
       const slide=Math.sin(p.slip*6)*dt*1.6
       if(p.id)p.x=clamp(p.x+slide)
       else{x=clamp(x+slide);tilt=slide*36}
     }
     if(p.id&&p.item&&t>p.useAt)activate(p)
     if(!p.item&&p.s<total){
       const bag=objects.find(o=>o.kind==='bag'&&o.s!==p.lastBag&&(!p.id||Math.floor(o.s/600)%5===p.id-1)&&o.s>=p.s-5&&o.s<=p.s+(!p.id&&spell?155:6)&&Math.abs(o.y-p.y)<.52&&Math.abs(o.x-p.x)<.35)
       if(bag){
         p.lastBag=bag.s;collect(p,bag)
         if(!p.id)for(const o of objects)if(o.kind==='bag'&&o.s===bag.s)o.used=true
       }
     }
   }
   for(const a of missiles){
     a.life-=dt
     const f=1-Math.max(0,a.life)/1.55
     a.y=a.height+(a.target.y-a.height)*f;a.s=a.origin+(a.target.s-a.origin)*f;a.x=a.lane+(a.target.x-a.lane)*f
     if(a.life<=0)strike(a.target,false,a.owner)
   }
   for(const o of pools){
     o.life-=dt
     const p=players.find(q=>q!==o.owner&&Math.abs(q.s-o.s)<9&&Math.abs(q.y-o.y)<.53&&Math.abs(q.x-o.x)<.41)
     if(p){strike(p,true,o.owner);o.life=0}
   }
   for(const list of [pools,missiles])for(let i=list.length-1;i>=0;i--)if(list[i].life<=0)list.splice(i,1)
 }
 const place=()=>1+rivals.filter(r=>r.s>s).length
 const angle=d=>d*2*pi/lap
 const wave=a=>Math.sin((2+level%4)*a+level)*.18+Math.cos(3*a)*.12
 const curve=d=>wave(angle(d))*2.35+Math.sin(angle(d)*6)*.22
 const height=o=>o.y||0
 function laneAt(o){
   return o.kind==='orb'&&(o.s>lap||level>=4)?o.x+.22*Math.sin(t*2.7+o.s):o.x
 }
 // Resolve the first face crossed. A trailing broom can draft but cannot
 // overtake until there is clearance sideways or above/below the leader.
 const clearance={s:23,x:.36,y:.46}
 function contacts(){
   for(let pass=0;pass<6;pass++){
     let changed=false
     for(let i=0;i<5;i++)for(let j=i+1;j<6;j++){
       const a=players[i],b=players[j]
       if(a.s>=total||b.s>=total||Math.abs(a.s-b.s)>=23||Math.abs(a.x-b.x)>=.36||Math.abs(a.y-b.y)>=.46)continue
       let axis='s',max=-1
       for(const k of ['s','x','y']){
         const d=Math.abs(a[k]-b[k])/clearance[k]
         if(d>max){max=d;axis=k}
       }
       const sign=a[axis]>b[axis]?1:-1
       const gap=clearance[axis]+.00001
       if(axis==='s'){
         const lead=sign>0?a:b,tail=sign>0?b:a
         tail.s=lead.s-gap
         if(tail.id){tail.avoid=lead.x>.55?-1:lead.x<-.55?1:tail.x>lead.x?1:-1;tail.avoidUntil=t+.48}
       }else{
         const mid=clamp((a[axis]+b[axis])/(2-gap))*(1-gap/2)
         a[axis]=mid+sign*gap/2;b[axis]=mid-sign*gap/2
       }
       changed=true
       if(!i&&(!impact||impact.age>.42)){
         impact={age:0,x:(x+b.x)/2,y:(y+b.y)/2}
         tilt=axis==='x'?sign*.9:.48
       }
     }
     if(!changed)break
   }
 }
 function move(dx,dy=0){
   if(t<0||me.stun||(!dx&&!dy))return
   const steps=Math.ceil(Math.max(Math.abs(dx*3.1),Math.abs(dy*3.3))/.06)
   for(let n=0;n<steps;n++){
     y=clamp(y+dy*3.3/steps);x=clamp(x+dx*3.1/steps);contacts()
   }
   tilt=clamp(tilt+dx*14)
 }
 function cast(){
   if(done||t<0||cool>0)return
   spell=.62;cool=1.1
 }
 function announce(text){message=text;flash=1.15}
 function step(dt,keys){
   if(done)return
   t+=dt
   if(t<0)return
   if(impact)impact.age+=dt
   if(prize&&(prize.age+=dt)>.84)prize=null
   move(dt*.67*(Number(keys.has('ArrowRight'))-Number(keys.has('ArrowLeft'))),dt*.7*(Number(keys.has('ArrowDown'))-Number(keys.has('ArrowUp'))))
   if(level===6||level===9)x=clamp(x+dt*.32*Math.sin(s*.015))
   for(let i=bursts.length-1;i>=0;i--)if((bursts[i].age+=dt)>.58)bursts.splice(i,1)
   tilt*=Math.exp(-dt*6)
   boost=Math.max(0,boost-dt);slow=Math.max(0,slow-dt)
   spell=Math.max(0,spell-dt);cool=Math.max(0,cool-dt);flash=Math.max(0,flash-dt)
   items(dt)
   const prev=s
   s+=dt*(me.stun?18:me.slip?48:slow?58:boost?163:107)
   for(const r of rivals){
     const goal=objects.find(o=>o.kind==='ring'&&o.s>r.s)
     const focus=.44+level*.045-r.id*.035
     const chase=goal&&Math.sin(goal.s*13+r.id*47)<focus
     const targetX=r.avoid?r.avoid*.94:chase?goal.x:Math.sin(r.s*.009+r.id*3)*.74
     const targetY=chase?goal.y:Math.sin(r.s*.013+r.id)*.7
     if(t>r.avoidUntil)r.avoid=0
     if(!r.stun){
       r.x+=(targetX-r.x)*dt*2.7
       r.y+=(targetY-r.y)*dt*2.7
     }
     r.burst=Math.max(0,(r.burst||0)-dt)
     const pace=108+level*2.55-r.id*1.25+6*Math.sin(t*.83+r.id*2)
     r.s+=dt*(r.stun?18:r.slip?48:pace+(r.burst?32:0))
     if(goal&&r.s>=goal.s&&Math.abs(r.x-goal.x)<.34&&Math.abs(r.y-goal.y)<.48)r.burst=1.12
   }
   contacts()
   for(const o of objects){
     if(o.kind==='bag'||o.used||o.s<prev||o.s>s+155)continue
     const near=Math.hypot(x-laneAt(o),(y-height(o))*.67)
     if(o.kind==='orb'&&spell&&near<.53){
       o.used=true;boost=Math.max(boost,1.3);slow=0;announce('Закляття розбито!');continue
     }
     if(s<o.s)continue
     o.used=true
     if(near>.34)continue
     if(o.kind==='orb'&&me.shield)continue
     if(o.kind==='orb'){slow=1.55;boost=0;announce('Удар! Уповільнення')}
     else{
       bursts.push({x:o.x,y:o.y,age:0})
       boost=Math.min(3,boost+1.6);slow=0;announce('Прискорення!')
     }
   }
   if(prev<lap&&s>=lap)announce('Друге коло!')
   if(s>=total){done=true;finish(place(),t)}
 }
 function paint(g,W,H,mapTop=96,mapLeft=12){
   const u=Math.min(W,H),track=Math.min(W*.55,H*.81),horizon=H*.345
   const cols=img===5||img===6?2:1,sw=sky.width/cols,sh=sky.height/cols
   const bh=Math.max(H,W*sh/sw)*1.12,bw=bh*sw/sh
   const blur=boost&&!reduced?Math.min(1,boost*3):0
   for(let i=0;i<=(blur?5:0);i++){
     const z=1+blur*.014*i
     g.globalAlpha=i?.145:1
     g.drawImage(sky,tile%2*sw+5,Math.floor(tile/2)*sh+5,sw-10,sh-10,(W-bw*z)*(.5+.32*curve(s)),(H-bh*z)*.55,bw*z,bh*z)
   }
   g.globalAlpha=1
   function project(z,lane=0,alt=1.45){
     const k=120/(120+z)
     const bend=Math.min(W*.34,track*.76)*(curve(s+z*.65)-curve(s)*.7)*(1-k)*1.22
     return {x:W*.5+bend+k*(track*lane-Math.max(0,track-W*.37)*x),y:horizon+H*(.278+alt*.18)*k+(1-k)*Math.sin((s+z)*pi/440)*H*.04,k}
   }
   function prop(n,size){
     g.drawImage(props,n%2*500+2,Math.floor(n/2)*500+2,496,496,-size/2,-size/2,size,size)
   }
   function line(a,b,color,width){
     g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.strokeStyle=color;g.lineWidth=width;g.stroke()
   }
   function icon(n,width){
     g.drawImage(icons,(n%2)*500+4,Math.floor(n/2)*500+4,492,492,-width/2,-width/2,width,width)
   }
   function racer(id,at,lean){
     const size=u*.215*at.k
     g.save();g.translate(at.x,at.y-size*.1+(reduced?0:Math.sin(t*5+id)*size*.02));g.rotate(lean*.24)
     const p=players[id]
     if(p.shield){
       g.fillStyle='#57eeff35';g.strokeStyle='#93ffff';g.lineWidth=3
       g.beginPath();g.arc(0,0,size*.56,0,2*pi);g.fill();g.stroke()
     }
     if(p.stun&&!reduced)g.rotate(Math.sin(p.stun*22)*.45)
     if(p.slip)g.rotate(Math.sin(p.slip*10)*.36)
     if(id===0&&boost||p.burst){
       const glow=g.createLinearGradient(0,0,0,size*1.25)
       glow.addColorStop(0,'#fffa8a');glow.addColorStop(1,'#ffb62000')
       g.fillStyle=glow;g.beginPath();g.moveTo(-size*.13,size*.28);g.lineTo(size*.13,size*.28);g.lineTo(0,size*1.4);g.fill()
     }
     g.drawImage(id<4?sheet:extra,id%2*500,Math.floor(id%4/2)*500,500,500,-size*.5,-size*.5,size,size)
     if(id){
       g.fillStyle=colors[id];g.strokeStyle='#152338';g.lineWidth=1.5
       g.beginPath();g.arc(0,-size*.55,Math.max(3,size*.065),0,7);g.fill();g.stroke()
     }
     if(!id&&spell){
       g.strokeStyle='#c2ffff';g.shadowColor='#12e6ff';g.shadowBlur=14;g.lineWidth=4
       g.beginPath();g.arc(0,0,size*(.58+.48*(.62-spell)),pi*1.07,pi*1.93);g.stroke()
     }
     g.restore()
   }
   const limit=430
   for(let z=limit-s%10;z>-60;z-=10){
     const a=project(z,-1.2),b=project(z,1.2),c=project(z-10,1.2),d=project(z-10,-1.2)
     g.globalAlpha=Math.min(1,(limit-z)/225)
     g.beginPath();g.moveTo(a.x,a.y);for(const q of [b,c,d])g.lineTo(q.x,q.y)
     g.closePath();g.fillStyle='rgba(12,65,84,.41)';g.fill()
     for(const [p,q] of [[a,d],[b,c]]){
       line(p,q,'#134b52',10*p.k);line(p,q,'#ffe088',4*p.k)
       if(Math.round((s+z)/10)%10===0){
         const sign=p===a?-1:1,top={x:p.x,y:p.y-u*.17*p.k}
         line(p,top,'#64331d',4*p.k)
         g.fillStyle=sign<0?'#d04439':'#136d57';g.beginPath();g.moveTo(top.x,top.y)
         g.lineTo(top.x+u*.094*p.k*sign,top.y+u*.03*p.k);g.lineTo(top.x,top.y+u*.066*p.k);g.fill()
       }
     }
     if(Math.round((s+z)/10)%3===0)for(const l of [-.32,.32])line(project(z,l),project(z-8,l),'#fffaacb0',3*a.k)
   }
   g.globalAlpha=1
   const scene=[...objects.filter(o=>!o.used&&o.s>=s),...pools,...missiles,...players,{kind:'finish',s:s<lap?lap:total,x:0}]
   for(let i=Math.floor((s-40)/240);i*240<s+limit;i++){
     scene.push({kind:'prop',s:i*240,x:i%2?-1.69:1.75,y:.28+Math.sin(i)*.83,n:[0,1,3,0,3,1][Math.abs(i+level)%6]})
   }
   scene.sort((a,b)=>b.s-a.s)
   for(const o of scene){
     const z=o.s-s
     if(z>limit||z< -40)continue
     const at=project(z,laneAt(o),height(o)),size=u*at.k
     g.save();g.globalAlpha=Math.min(1,(limit-z)/145)
     if(o.id&&z<0)g.globalAlpha*=Math.max(.18,1+z/35)
     if(o.kind==='bag'&&me.item){g.restore();continue}
     if(o.id!==undefined)racer(o.id,at,o.id?Math.sin(o.s*.009)*.4:tilt)
     else{
       g.translate(at.x,at.y-size*.026)
       if(o.kind==='prop')prop(o.n,size*.44)
       else if(o.kind==='bag'){
         g.translate(0,reduced?0:Math.sin(t*4+o.x)*size*.025)
         g.shadowBlur=14;g.shadowColor='#ffbf4b';icon(0,size*.19)
       }else if(o.kind==='slime'){
         g.translate(0,size*.09);g.scale(1,.55);icon(2,size*.31)
       }else if(o.kind==='bolt'){
         g.shadowBlur=14;g.shadowColor='#ffa63a';icon(3,size*.2)
       }else if(o.kind==='finish'){
         const width=track*2.4*at.k
         for(let j=0;j<16;j++)for(let row=0;row<2;row++){
           g.fillStyle=(j+row)%2?'#113c37':'#ffedb5'
           g.fillRect(-width/2+j*width/16,-size*.36+row*width/16,width/16+1,width/16+1)
         }
       }else if(o.kind==='orb'){
         prop(2,size*.235)
       }else{
         g.strokeStyle=g.shadowColor='#ffc438';g.shadowBlur=13;g.lineWidth=size*.023
         g.beginPath();g.ellipse(0,0,size*.139,size*.17,0,0,7);g.stroke()
         g.lineWidth=size*.006;g.strokeStyle='#fffbcf';g.stroke()
         for(const y of [-.04,.024]){
           g.beginPath();g.moveTo(-size*.05,size*y);g.lineTo(0,size*(y-.032));g.lineTo(size*.05,size*y);g.stroke()
         }
       }
     }
     g.restore()
   }
   if(boost&&!reduced){
     g.save()
     for(let i=0;i<18;i++){
       const q=(t*1.6+i*.743)%1,dir=i%2?1:-1
       const x=W*(.5+dir*(.18+.32*q)),y=H*(.4+q*(i%5*.18-.25))
       line({x,y},{x:x+dir*q*W*.083,y:y+(y-.4*H)*.2},'rgba(255,244,188,'+q*.8+')',2)
     }
     g.restore()
   }
   for(const b of bursts){
     const at=project(0,b.x,b.y),f=b.age/.58
     g.save();g.globalAlpha=1-f
     for(let i=0;i<36;i++){
       const a=i*2*pi/36,r=u*(.14+(reduced?0:f*(.15+.12*Math.sin(i*42))))
       g.fillStyle=['#fffef1','#ffcb39','#74fff5'][i%3]
       const X=at.x+r*Math.cos(a),Y=at.y+r*1.14*Math.sin(a),l=u*.014*(1-f)
       g.fillRect(X-l,Y-l*.25,2*l,l*.5);g.fillRect(X-l*.25,Y-l,l*.5,2*l)
     }
     g.restore()
   }
   function sparks(at,f,color,count){
     if(reduced)return
     for(let i=0;i<count;i++){
       const a=i*2*pi/count,r=u*(.05+f*(.1+.055*Math.sin(i*31)))
       const point=d=>({x:at.x+Math.cos(a)*d,y:at.y+Math.sin(a)*d})
       line(point(r*.65),point(r),i%2?color:'#fffde5',u*.009*(1-f))
     }
   }
   if(impact&&impact.age<.23)sparks(project(0,impact.x,impact.y),impact.age/.23,'#ff9944',10)
   if(prize){
     const f=prize.age,from=project(prize.z,prize.x,prize.y)
     const color=['','#75edff','#aaff56','#ff9952'][prize.item]
     const lift=reduced?1:Math.min(1,f/.32),fly=reduced?0:Math.max(0,(f-.51)/.33)**2
     const peakX=Math.max(u*.14,Math.min(W-u*.14,from.x))
     const peakY=Math.max(H*.29,from.y-u*.26)
     const box=slot.getBoundingClientRect(),canvas=g.canvas.getBoundingClientRect()
     const destX=(box.left+box.width/2-canvas.left)*W/canvas.width
     const destY=(box.top+box.height/2-canvas.top)*H/canvas.height
     g.save()
     if(f<.36&&!reduced){
       g.save();g.translate(from.x,from.y);g.globalAlpha=1-f/.36
       icon(0,u*(.19+f*.42));g.restore()
       sparks(from,f/.36,'#ffce48',20)
     }
     g.translate(peakX+(destX-peakX)*fly,from.y+(peakY-from.y)*(1-(1-lift)**3)+(destY-peakY)*fly)
     const radius=u*(.105+.022*Math.sin(lift*pi)-fly*.05)
     g.shadowColor=color;g.shadowBlur=18;g.fillStyle='#13243cf0';g.strokeStyle=color;g.lineWidth=3
     g.beginPath();g.arc(0,0,radius,0,2*pi);g.fill();g.stroke()
     icon(prize.item,radius*1.93)
     g.restore()
   }
   // The map and the projected bends share the same periodic course profile.
   const R=Math.min(64,u*.136),radius=R*.78
   g.save();g.translate(R+mapLeft,mapTop+R)
   g.fillStyle='#081928c9';g.strokeStyle='#ffe0a6';g.lineWidth=1
   g.beginPath();g.arc(0,0,R,0,7);g.fill();g.stroke()
   function mapPoint(a){
     const r=radius*(.86+wave(a)*.67)
     return {x:Math.sin(a)*r,y:-Math.cos(a)*r*.91}
   }
   g.beginPath()
   for(let i=0;i<=120;i++){const p=mapPoint(i*pi/60);g.lineTo(p.x,p.y)}
   g.closePath();g.lineWidth=7;g.strokeStyle='#bba781';g.stroke()
   g.lineWidth=4;g.strokeStyle='#344349';g.stroke()
   const dots=[]
   for(const p of players){
     const a=angle(Math.min(total,p.s)),q=mapPoint(a)
     let X=q.x,Y=q.y
     for(let j=0;j<60&&dots.some(d=>Math.hypot(X-d.x,Y-d.y)<14);j++){
       X=q.x+Math.cos(j*2.4)*Math.sqrt(j+1)*6;Y=q.y+Math.sin(j*2.4)*Math.sqrt(j+1)*6
     }
     dots.push({x:X,y:Y})
     g.save();g.translate(X,Y);g.rotate(a);g.fillStyle=colors[p.id];g.strokeStyle='#0a1521';g.lineWidth=1.7
     g.beginPath()
     if(p.id)g.arc(0,0,6,0,7)
     else{g.moveTo(12,0);g.lineTo(-8,-9);g.lineTo(-4,0);g.lineTo(-8,9);g.closePath()}
     g.fill();g.stroke();g.restore()
   }
   g.restore()
   score.textContent=place()+'/6  ·  Коло '+(s<lap?1:2)+'/2  ·  '+Math.max(0,t).toFixed(1)+' с'
   bar.style.width=s/total*100+'%'
   wand.disabled=cool>0||t<0
   const incoming=missiles.some(a=>a.target===me)
   notice.hidden=t>=.65&&!flash&&!incoming&&!me.shield
   notice.textContent=t<0?Math.ceil(-t):t<.65?'Рушай!':incoming&&!me.shield?'☄ На тебе летить комета!':flash?message:'Щит · '+Math.ceil(me.shield)+' с'
 }
 return {step,paint,cast,move,use:()=>activate(me)}
}
