/* Each visit owns one pointer, one animation loop and one detachable control panel. */
const Pictures={}
function art(name){
 if(!Pictures[name]){
 const i=new Image();i.src='art/'+name+'.png';Pictures[name]=i
 }
 return Pictures[name]
}
const bottleNames={Куля:'round',Ромб:'diamond',Крапля:'tear'}
// Inner half-width at each 6 px slice, measured from the three glass sprites.
// Use the integral of the cross-section for equal volume per second.
const bottles={}
for(const [name,radii] of Object.entries({
 round:[19,19,19,19,24,35,43,48,53,57,59,62,63,64,64,64,64,62,60,58,55,50,45,38,28,0],
 diamond:[17,17,17,18,24,30,37,43,48,54,59,60,57,53,48,44,39,35,30,26,21,17,13,9,5,0],
 tear:[11,11,12,13,14,17,20,23,26,30,34,37,40,42,44,45,46,46,46,45,44,41,38,33,26,0]
})){
 const shape=new Path2D(),volume=[0]
 radii.forEach((v,k)=>{
   shape.lineTo(200+v,64+k*6)
   if(k){const a=radii[k-1];volume.push(volume[k-1]+a*a+a*v+v*v)}
 })
 for(let k=radii.length-1;k>=0;k--)shape.lineTo(200-radii[k],64+k*6)
 shape.closePath()
 function surface(ml){
   const air=volume.at(-1)*(1-ml/65)
   let k=1
   while(k<volume.length-1&&volume[k]<air)k++
   const f=(air-volume[k-1])/(volume[k]-volume[k-1])
   return [64+(k-1+f)*6,radii[k-1]*(1-f)+radii[k]*f]
 }
 bottles[name]={surface,shape}
}
function workshop(r,s,run,finish,expire){
 const $=id=>document.getElementById(id),canvas=$('surface'),g=canvas.getContext('2d')
 canvas.width=1000;canvas.height=588;g.scale(2.5,2.5)
 const {op,target:T}=s, part=r.parts[s.j], controls=$('controls')
 const clamp=(n,m=1)=>Math.max(0,Math.min(m,n)),fine=(...args)=>Academy.penalize(run,...args)
 let value=0,reading='',held=null,raf,alive=true,goal=20,temp=20,hot=0,tilt=0,velocity=0,weights=[],drag=0,ghost,dx=0,angle=0,knife=0,bladeX=305,cuts=[],full=0,drop=0,flash=0,stage=0,flask='',pouring=false,load=0,sealAge=0,labelStart=0,swing=0,wrong=0,spinTime=0
 let last=performance.now(),wash=0
 // Share the full-size renderer and decoded artwork with the room.
 const usePot=['add','heat','stir'].includes(op)&&window.frameElement?.academy&&parent.mountIgnarionCauldron
 let pot,layer,lit=false,readyAt=0
 if(usePot){
   layer=document.createElement('canvas')
   layer.hidden=true
   canvas.after(layer)
   if(op==='stir')temp=run.temperature??Math.round((r.range[0]+r.range[1])/2)
   pot=parent.mountIgnarionCauldron(layer,()=>({
     temp,done:!!readyAt,paused:!alive,
     color:readyAt?r.color:op==='add'&&!run.spent.length?'#89afab':r.id==='restoration_training_potion'?'#77d3ae':r.color
   }))
   pot.ready.then(()=>{lit=alive},()=>{pot.destroy()})
 }
 const stop=()=>{pot?.destroy();layer?.remove();alive=false;cancelAnimationFrame(raf);document.removeEventListener('visibilitychange',pause)}
 const done=()=>{if(!alive)return;stop();finish()}
 const pause=()=>{last=performance.now();held=null;pouring=false;drag=0}
 document.addEventListener('visibilitychange',pause)
 function button(text,fn,primary=false){
 const el=document.createElement('button');el.textContent=text;el.onclick=fn;if(primary)el.className='primary';controls.append(el);return el
 }
 const hint=t=>$('note').textContent=t
 function hold(label){
 const el=button(label,()=>{});el.style.touchAction='none';el.oncontextmenu=e=>e.preventDefault()
 el.onpointerdown=e=>{if(e.isPrimary){el.setPointerCapture(e.pointerId);pouring=true}}
 el.onlostpointercapture=el.onpointercancel=el.onpointerup=()=>pouring=false
 }
 const sum=()=>weights.reduce((a,b)=>a+b,0)
 const point=e=>{const b=canvas.getBoundingClientRect();return {x:(e.clientX-b.left)*400/b.width,y:(e.clientY-b.top)*235/b.height}}
 // Beam pivots at the pin. Move each pan and its load in the same local frame.
 let sway=0,swayRate=0,displayMass=0,settled=0
 function weightPic(n,x,y,w){
   pic('weight',x,y,w,1.48*w)
   g.save();g.fillStyle='#372411';g.textAlign='center'
   g.font='bold '+Math.round(w*.53)+'px Georgia'
   g.fillText(String(n),x,y+.39*w,w*.8);g.restore()
 }
 function drawScales(dt){
   const left=sum(),error=value-left
   const goal=.154*Math.tanh(error/5)
   // Substeps keep the damping similar on 30, 60 and 120 Hz screens.
   for(let remaining=dt;remaining>0;remaining-=1/120){
     const h=Math.min(remaining,1/120)
     const acceleration=80*(goal-tilt)-8.8*velocity
     velocity+=acceleration*h;tilt+=velocity*h
     swayRate+=(.22*acceleration-61*sway-5.8*swayRate)*h
     sway+=swayRate*h
   }
   displayMass+=(value-displayMass)*(1-Math.exp(-dt*11))
   const quiet=Math.abs(velocity)<.025&&Math.abs(tilt)<.004&&Math.abs(sway)<.005
   settled=value>0&&!error&&quiet?settled+dt:0
   pic('base',200,119,150,206)
   g.save();g.translate(200,36);g.rotate(tilt);pic('beam',0,8,303,49);g.restore()
   for(const sign of [-1,1]){
     const x=200+sign*142*Math.cos(tilt)-28*Math.sin(tilt)
     const y=36+sign*142*Math.sin(tilt)+28*Math.cos(tilt)
     g.save();g.translate(x,y);g.rotate(sway)
     pic('pan',0,56,104,121)
     if(sign<0){
       const visible=weights.slice(-6)
       visible.forEach((n,j)=>{
         const count=Math.min(3,visible.length-3*Math.floor(j/3))
         const w=15+Math.log2(n)*1.34
         weightPic(n,(j%3-(count-1)/2)*23,98-Math.floor(j/3)*22-w*.74,w)
       })
     }else{
       if(displayMass>.02){
         const size=Math.min(74,29*Math.cbrt(displayMass))
         pic('powder',0,99-size*.23,size,size*.49)
       }
       if(value-displayMass>.05){
         for(let j=0;j<20;j++){
           const p=(j*.618+displayMass*.53)%1
           oval(12+Math.sin(j*51)*5,24+p*p*61,.8,.9,'#d7dc92')
         }
       }
     }
     // The front lip hides the bottom edge of the load.
     const pan=art('pan')
     if(pan.naturalWidth)g.drawImage(pan,0,259,pan.width,41,-52,99.96,104,16.54)
     g.restore()
     text((sign<0?left:value)+' г',sign<0?58:342,228,15)
   }
   if(drag)weightPic(drag,ghost.x,ghost.y,25)
   reading=!left&&!value?'Додай гирі та компонент':error?'Різниця · '+Math.abs(error)+' г':settled>=.18?'Рівновага':'Чаші вирівнюються…'
   if(settled>=.18)hint('')
 }
 function weigh(){
 for(const name of ['weight','base','pan','beam','powder'])art(name)
 for(const n of [1,2,5,10,20,50]){
 const el=button(n+' г',e=>{if(!e.detail)weights.push(n)})
 el.style.touchAction='none'
 el.onpointerdown=e=>{if(!e.isPrimary)return;el.setPointerCapture(e.pointerId);drag=n;ghost=point(e)}
 el.onpointermove=e=>{if(drag)ghost=point(e)}
 el.onpointerup=e=>{if(drag&&((point(e).x<166&&point(e).y<220&&point(e).y>25)||document.elementFromPoint(e.clientX,e.clientY)===el))weights.push(n);drag=0}
 el.onpointercancel=el.onlostpointercapture=()=>drag=0
 }
 // Touch browsers can suppress the compatibility click immediately after a drag.
 function adjust(label,change){
   const el=button(label,e=>{if(e.detail===0)change()})
   el.style.touchAction='none'
   let active=null
   el.onpointerdown=e=>{
     if(!e.isPrimary||e.button!==0)return
     active=e.pointerId
     el.setPointerCapture(active)
   }
   el.onpointerup=e=>{
     if(e.pointerId!==active)return
     active=null
     if(document.elementFromPoint(e.clientX,e.clientY)===el)change()
   }
   el.onpointercancel=el.onlostpointercapture=()=>active=null
 }
 adjust('Зняти гирю',()=>weights.pop())
 adjust('−1 г',()=>value=Math.max(0,value-1))
 adjust('+1 г',()=>value++)
 adjust('+5 г',()=>value+=5)
 }
 if(op==='weigh')weigh()
 if(op==='drop'){button('Набрати',()=>{if(!drop)full=7});button('Крапля',drip)}
 function drip(){if(full&&!drop){drop=.001;full--}else if(!full)hint('Спочатку набери есенцію.')}
 if(op==='measure'){hold('Утримуй, щоб наливати');button('−1 мл',()=>value=Math.max(0,Math.round(value)-1));button('+1 мл',()=>value=Math.min(75,Math.round(value)+1))}
 if(op==='distil'||op==='filter')hold(op==='filter'?'Утримуй клапан':'Утримуй нагрівач')
 if(op==='heat'){
 const el=document.createElement('input');el.type='range';el.min=20;el.max=120;el.value=20;el.ariaLabel='Температура';el.oninput=()=>goal=+el.value;controls.append(el)
 }
 if(op==='add'){
 for(const p of r.parts.filter(p=>!run.spent.includes(p.id)))button(p.name,()=>{
 if(p!==part){fine('order',r.penalties.order,'Порушено порядок додавання');hint('Звір послідовність у записі.');return}
 if(!flash){flash=.6;run.spent.push(p.id)
 if(lit)pot.drop({x:627,y:504},{life:450,angle:0,float:0,w:95,size:545})
 }
 })
 }
 if(op==='pour'){
 for(const name of [...Object.values(bottleNames),'cork','label'])art(name)
 for(const n of Object.keys(bottleNames))button(n,()=>{
 if(stage)return
 flask=n;stage=1;controls.replaceChildren()
 hold('Утримуй для розливу')
 button('Корок',()=>{
 if(stage!==1||value<1)return
 pouring=false;stage=2
 fine('pour',Math.abs(Math.round(value)-T)/10,'Об’єм відрізняється від 50 мл')
 if(flask!==r.flask)fine('pour',r.penalties.bottle,'Інша форма флакона')
 controls.replaceChildren();button('Наклеїти етикетку',()=>{stage=3;labelStart=Math.max(.55,sealAge);controls.replaceChildren()},true)
 })
 })
 }
 if(Academy.dose.includes(op))button('Відміряно',()=>{
 if(drop||Math.round(value)<1)return hint('Спочатку відміряй компонент.')
 if(op==='weigh'&&(sum()!==value||settled<.18||!!drag))return hint('Зрівняй чаші й дочекайся спокою.')
 fine('dose',Math.abs(Math.round(value)-T)/T,'Відхилення дози · '+part.name+' '+Math.round(value)+' замість '+T)
 done()
 },true)
 canvas.onpointerdown=e=>{
 if(!e.isPrimary||held)return
 canvas.setPointerCapture(e.pointerId)
 const p=point(e);held={...p,id:e.pointerId,start:p,a:null,travel:0}
 if(op==='drop')drip()
 if(op==='weigh'&&p.x>235)value++
 if(op==='weigh'&&p.x<160)weights.pop()
 if(op==='grind'&&Math.hypot(p.x-200,p.y-115)<85)value+=.12
 }
 canvas.onpointermove=e=>{
 if(!held||held.id!==e.pointerId||readyAt)return
 const p=point(e),x=p.x-200,y=(p.y-(lit&&op==='stir'?96:116))*1.45,a=Math.atan2(y,x),radius=Math.hypot(x,y)
 if(op==='cut'&&!held.cut&&p.y-held.start.y>46&&p.y>112&&held.start.y<105&&p.x>65&&p.x<335){
 bladeX=p.x;knife=.28;held.cut=true
 if(cuts.every(q=>Math.abs(p.x-q)>10)){cuts.push(p.x);value++}
 else hint('Посунь ніж трохи далі.')
 }
 if(op==='press'&&!held.cut&&p.y-held.start.y>62){held.cut=true;value++;flash=.55}
 if(op==='sift'){
 dx=Math.max(-48,Math.min(48,p.x-200))
 if((dx>29&&swing<=0)||(dx< -29&&swing>=0)){swing=Math.sign(dx);value++;flash=.35}
 }
 if(op==='stir'||op==='grind'){
 if(radius<25||radius>168){held.a=null;return}
 if(held.a!==null){
 const d=Math.atan2(Math.sin(a-held.a),Math.cos(a-held.a))
 if(Math.abs(d)<1.1){
 if(lit&&op==='stir'){
 const distance=Math.min(285,radius*5)
 pot.move({x:627+distance*Math.cos(a),y:504+.66*distance*Math.sin(a)},d*1000/Math.max(8,e.timeStamp-(held.last??e.timeStamp-16)))
 held.last=e.timeStamp
 }
 angle+=d;held.travel+=Math.abs(d)
 const diff=d*(op==='stir'?s.dir:1)
 if(op==='grind'){held.arc=(held.arc||0)+d;value+= (Math.abs(held.arc)-Math.abs(held.arc-d))/(2*Math.PI)}
 else{
 value=Math.max(0,value+diff/(2*Math.PI));wrong=Math.max(0,wrong-diff)
 if(wrong>1.8){fine('stir',r.penalties.reverse,'Зворотний рух ложки');wrong=0;hint('Зміни напрямок.')}
 }
 }}
 held.a=a
 }
 Object.assign(held,p)
 }
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=()=>{held=null;pot?.end()}
 function pic(name,x,y,w,h,rotation=0){
 const img=art(name);if(!img.naturalWidth)return
 g.save();g.translate(x,y);g.rotate(rotation);h=h||w*img.height/img.width;g.drawImage(img,-w/2,-h/2,w,h);g.restore()
 }
 function oval(x,y,w,h,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,0,0,7);g.fill()}
 function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
 function text(t,x,y,size=14){g.textAlign='center';g.fillStyle='#ffe6b4';g.font=size+'px Georgia';g.fillText(t,x,y)}
 function stream(x,y,h){rect(x-2,y,4,h,r.color);rect(x-1,y,1,h,'#ffffffaa')}
 function drawBottle(dt,t){
 const name=bottleNames[flask],{shape,surface}=bottles[name]
 const flow=pouring&&stage===1&&value<65
 if(flow)value=Math.min(65,value+dt*14)
 load+=(Number(flow)-load)*(1-Math.exp(-dt*12))
 const [level,width]=surface(value)
 oval(200,218,58,6,'#08120fa8')
 pic(name,200,130,art(name).naturalWidth*.6,180)
 if(value){
 g.save();g.clip(shape)
 const body=g.createLinearGradient(0,level,0,218)
 body.addColorStop(0.0,r.color);body.addColorStop(.7,r.color);body.addColorStop(1,'#482b1b')
 g.globalAlpha=.87;rect(118,level,164,220-level,body)
 const light=g.createLinearGradient(200-width,0,200+width,0)
 light.addColorStop(0,'#1b100d99');light.addColorStop(.18,'#fff8df55')
 light.addColorStop(.33,'#ffffff0a');light.addColorStop(.75,'#40200915');light.addColorStop(1,'#1a120d88')
 rect(118,level,164,220-level,light)
 g.globalAlpha=.26;g.globalCompositeOperation='screen'
 // Redraw just the glass reflections through the fill.
 g.save();g.beginPath();g.rect(116,level,168,218-level);g.clip()
 pic(name,200,130,art(name).naturalWidth*.6,180)
 g.restore();g.globalCompositeOperation='source-over';g.globalAlpha=1
 const lift=Math.min(width*.12,5)*Math.sin(t*.012)*load
 g.save();g.translate(200,level);g.rotate(lift/Math.max(1,width))
 oval(0,0,width,width*.106,r.color);oval(0,0,width,width*.106,'#fffadc55')
 g.strokeStyle='#fff9d6c9';g.lineWidth=.85;g.beginPath()
 g.ellipse(0,0,width*.97,width*.106,0,.2,2.7);g.stroke()
 g.restore()
 if(load>.02){
 for(let j=0;j<13;j++){
 const u=(t/730+j*.618)%1
 oval(200+Math.sin(j*21)*width*u,level+u*(214-level)*.67,1.3*(1-u),1.6*(1-u),'#ffffef99')
 }
 }
 g.restore()
 }
 if(load>.035){
 g.save();g.globalAlpha=load
 const beam=g.createLinearGradient(197,0,203,0)
 beam.addColorStop(0,'#fff6cb');beam.addColorStop(.25,r.color);beam.addColorStop(.66,r.color);beam.addColorStop(.8,'#ffffe8');beam.addColorStop(1,r.color)
 g.beginPath();g.moveTo(197,0);g.lineTo(203,0);g.lineTo(202,level);g.lineTo(198,level);g.closePath();g.fillStyle=beam;g.fill()
 oval(200,level,Math.min(width,10),2,'#fffbdaca')
 g.restore()
 }
 if(stage>=2){
 sealAge+=dt
 const f=clamp(sealAge/.55),w=name==='tear'?22:31
 const y=41-59*(1-f)**2+1.6*Math.sin(f*Math.PI*3)*(1-f)
 g.save();g.beginPath();g.rect(164,-42,72,92);g.clip();pic('cork',200,y,w,33);g.restore()
 oval(200,49,w*.52,2,'#fffce455')
 }
 if(stage===3){
 const f=clamp((sealAge-labelStart)/.47)
 if(f>0){
 const w=name==='tear'?70:84,y=name==='diamond'?137:153
 g.save();g.globalAlpha=f;g.translate(200+131*(1-f)**2,y);g.rotate((1-f)*.23)
 pic('label',0,0,w,48)
 g.textAlign='center';g.fillStyle='#452d18';g.font='bold 8px Georgia'
 const lines=r.name.split(' '),split=lines.length>2?2:1
 g.fillText(lines.slice(0,split).join(' '),0,-2,w*.78)
 g.fillText(lines.slice(split).join(' '),0,7,w*.78)
 g.restore()
 }
 if(sealAge-labelStart>1.3)done()
 }
 reading=Math.round(value)+' / '+T+' мл'
 }
 function pool(y,w){
 oval(200,y+5,w+9,w*.52,'#543a28');oval(200,y,w+7,w*.52,'#c49960')
 const grad=g.createRadialGradient(185,y-12,3,200,y,w);grad.addColorStop(0,op==="drop"&&value===0?"#879ea2":r.color);grad.addColorStop(1,'#152c31')
 oval(200,y,w,w*.49,grad)
 for(let j=0;j<12;j++){let a=angle*.38+j*2.4;oval(200+Math.cos(a)*w*.73,y+Math.sin(a)*w*.32,2,1.3,'#fff6')}
 }
 function render(dt,t){
 const u=clamp(value/(T||s.turns||1))
 flash=Math.max(0,flash-dt);knife=Math.max(0,knife-dt)
 g.clearRect(0,0,400,236)
 if(op==='weigh'){
 drawScales(dt)
 }else if(op==='cut'){
 pic('board',200,118,346,220);pic('leaf',200,119,277,100)
 for(const x of cuts){rect(x-2,68,4,104,'#392218');pic('pieces',x,166,43,32)}
 pic('knife',bladeX+101,90+38*Math.sin(knife/.28*Math.PI),264,59,-.06)
 }else if(op==='grind'){
 pic('mortar',200,145,192,158);g.globalAlpha=1-u;pic('pieces',200,93,125,48);g.globalAlpha=u;pic('powder',200,93,125,48);g.globalAlpha=1
 pic('pestle',227+38*Math.cos(angle),57+16*Math.sin(angle)+(held?10:0),42,112,.46)
 }else if(op==='drop'){
 pic('dropper',200,64,39,119);rect(196,103-full*7,8,full*7,r.color)
 pool(184,87)
 if(drop){drop+=dt*2.2;oval(200,122+60*drop*drop,4,6,r.color);if(drop>=1){drop=0;value++;flash=.42;hint('')}}
 if(flash){g.strokeStyle='#ffffff99';g.beginPath();g.ellipse(200,184,(.43-flash)*118,7,0,0,7);g.stroke()}
 }else if(op==='measure'){
 if(pouring)value=clamp(value+dt*13,75)
 pic('cup',200,128,142,180);g.globalAlpha=.72;rect(145,207-value*2,110,value*2,r.color);g.globalAlpha=1
 for(let n=0;n<=75;n+=5){rect(236,206-n*2,22,1,'#ffeaca');if(n%10===0)text(n,280,211-n*2)}
 if(pouring)stream(186,0,207-value*2)
 }else if(op==='press'){
 pic('press',200,103,170,178);pic('leaf',200,132,90,44-35*u);rect(147,93+31*u,106,11,'#aa8450')
 if(flash)stream(208,149,58);oval(208,204,46*u,8,r.color)
 }else if(op==='sift'){
 pic('sieve',200+dx,75,215,95);pic('pieces',200+dx,61,73,28);pic('powder',200,191,125*u,57*u)
 if(flash)for(let j=0;j<22;j++)oval(160+j*4,111+(j*13+t/6)%72,1.5,2,'#ede7bd')
 }else if(op==='distil'||op==='filter'){
 if(pouring)value+=dt
 const dist=op==='distil'
 pic(dist?'still':'filter',155,112,185,188);pic('cup',299,174,79,98);rect(269,213-61*u,60,61*u,r.color)
 if(dist&&pouring){for(let j=0;j<6;j++)oval(143+Math.sin(j+t*.004)*10,132-(j*13+t*.04)%86,8,6,'#fff3');oval(143,205,47,5,'#efaa52')}
 if(!dist)pic('pieces',156,70,53,24)
 if(pouring)oval(298,84+t*.1%68,3,5,r.color)
 }else if(op==='pour'){
 if(!stage){Object.keys(bottleNames).forEach((n,i)=>{pic(bottleNames[n],75+125*i,104,art(bottleNames[n]).naturalWidth*142/300,142);text(n,75+125*i,206)})}
 else drawBottle(dt,t)
 }else{
 if(lit)g.drawImage(layer,80,0,240,240)
 else pool(116,142)
 if(readyAt){
   reading='Зілля готове'
   $('readout').textContent=reading
   if(t-readyAt>=1800)done()
   return
 }
 if(op==='add'){if(!lit&&(run.practice||!r.exam||r.level<=2))text(part.name,200,215);if(flash){if(!lit)pic('leaf',200,116-150*flash,55*flash);if(flash<=dt+.001)done()}else if(run.spent.includes(part.id))done()}
 if(op==='heat'){
 temp+=(goal-temp)*(1-Math.exp(-dt*1.6))
 const current=Math.round(temp),ok=current>=s.range[0]&&current<=s.range[1]
 hot=current>s.range[1]+4?hot+dt:0
 if(hot>2&&r.level>1){fine('temp',r.penalties.hot,'Тривалий перегрів');hot=0;hint('Перегрів. Зменш вогонь.')}
 if(ok){wash+=dt;if(wash>=s.duration){run.temperature=temp;done()}}else if(wash>0){if(wash>1)fine('time',r.penalties.time,'Перервана витримка');wash=0}
 if(!lit)for(let i=0;i<Math.floor((temp-20)/4);i++)oval(200+Math.sin(i*8)*93,122+Math.cos(i*9)*30,(t*.008+i)%6,3,'#fffa')
 reading=current+' °C → '+goal+' °C · '+wash.toFixed(1)+' / '+s.duration+' с'
 }
 if(op==='stir'){
 if(held)spinTime+=dt
 const x=200+90*Math.cos(angle),y=116+48*Math.sin(angle)
 if(!lit){oval(x,y,17,11,'#d7ad69');g.save();g.translate(x,y);g.rotate(.48);rect(-4,-112,8,111,'#c49a59');g.restore()}
 if(value>=s.turns-.02){const rate=value/Math.max(.01,spinTime);if(s.speed&&(rate<s.speed[0]||rate>s.speed[1]))fine('stir',r.penalties.speed,'Темп ложки поза діапазоном');if(lit){pot.end();readyAt=t}else done()}
 reading=value.toFixed(1)+' / '+s.turns+' об. · '+(value/Math.max(.01,spinTime)).toFixed(1)+' об/с'
 }
 }
 if(op==='measure'||op==='drop'||Academy.prep.includes(op))reading=(op==='grind'?value.toFixed(1):Math.floor(value+.001))+' / '+T
 if(Academy.prep.includes(op)&&value>=T){
 if(op==='cut'){
 const ideal=270/(T+1)
 if(cuts.sort((a,b)=>a-b).some((x,i)=>Math.abs(x-65-(i+1)*ideal)>ideal*.45))fine('prep',r.penalties.cut,'Нерівні шматочки')
 }
 done()
 }
 if(alive)$('readout').textContent=reading
 }
 function frame(now){
 const dt=Math.min(.06,(now-last)/1000);last=now
 if(!document.hidden){
 if(run.remaining!==null){run.remaining=Math.max(0,run.remaining-dt);$('clock').textContent=Math.ceil(run.remaining)+' с';if(!run.remaining){stop();expire();return}}
 render(dt,now)
 }
 if(alive)raf=requestAnimationFrame(frame)
 }
 raf=requestAnimationFrame(frame)
 return stop
}
