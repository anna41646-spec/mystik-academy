/* Each visit owns one pointer, one animation loop and one detachable control panel. */
function drawCutting(g,img,atlas,id,count,total,age,knife){
 const [whole,piece]=cuttingArt[id]
 const crop=(x,y,w,h,X,Y,W=w,H=h)=>g.drawImage(img,x*1.92,y*1.92,w*1.92,h*1.92,X,Y,W,H)
 g.save();g.translate(0,-15);g.scale(.5,.5)
 g.beginPath();g.rect(0,0,800,533);g.clip()
 crop(0,0,800,533,0,0)
 // Reuse clear wood below the original flower, preserving the rim and fittings.
 g.save()
 g.beginPath();g.roundRect(51,72,695,370,34);g.clip()
 for(let row=0;row<3;row++){
   g.save();g.translate(0,72+124*(row+(row%2)));g.scale(1,row%2?-1:1)
   crop(86,355,338,85,50,0,698,125);g.restore()
 }
 g.restore()
 const ease=x=>1-Math.pow(1-Math.max(0,Math.min(1,x)),3)
 const hit=age>=.11
 const n=count&&!hit?count-1:count
 const step=338/total,advance=count&&hit?ease((age-.11)/.34):0
 const width=338-step*n,height=338*whole[3]/whole[2]
 const left=451+step-338+step*Math.max(0,n-1+advance)
 g.save();g.shadowColor='#210d09ac';g.shadowBlur=9;g.shadowOffsetY=7
 if(n<total)g.drawImage(atlas,whole[0],whole[1],whole[2]*width/338,whole[3],left,242-height/2,width,height)
 const w=62,h=w*piece[3]/piece[2]
 for(let i=0;i<n;i++){
   const f=i===count-1?ease((age-.11)/.42):1
   const x=695-72*(i%3)+4*Math.sin(i*3),y=158+68*Math.floor(i/3)+9*(i%3)
   g.save();g.translate(470+(x-470)*f,242+(y-242)*f-17*Math.sin(f*Math.PI))
   g.rotate((i%5-2)*.34*f);g.scale(.53+.47*f,.53+.47*f)
   g.drawImage(atlas,...piece,-w/2,-h/2,w,h);g.restore()
 }
 g.restore()
 // Original edge-on blade above the ingredient; the handle follows each stroke.
 const stroke=knife?Math.sin((1-knife/.38)*Math.PI):0
 g.save();g.translate(0,stroke*16)
 g.shadowColor='#160b07bb';g.shadowBlur=9;g.shadowOffsetX=6;g.shadowOffsetY=5
 crop(448.8,209,5.6,13,448.8,143,5.6,14)
 crop(448.8,265,5.6,181,448.8,157,5.6,324)
 crop(432,479,43,54,432,479);g.restore()
 g.restore()
}
function workshop(r,s,run,finish,expire,checkpoint=()=>{}){
 const $=id=>document.getElementById(id),canvas=$('surface'),g=canvas.getContext('2d')
 canvas.width=1000;canvas.height=800;g.scale(2.5,2.5);g.translate(0,42)
 const {op,target:T}=s, part=r.parts[s.j], controls=$('controls')
 const prior=r.steps.slice(0,run.index).filter(x=>x.j===s.j).map(x=>x.op)
 const sample=part?specimen({...part,methods:prior}):null
 const ink=part?substance(part).tint:r.color
 function showSample(x,y,w,h){
   if(!sample?.naturalWidth||w<=0||h<=0)return
   const scale=Math.min(w/sample.naturalWidth,h/sample.naturalHeight)
   const W=sample.naturalWidth*scale,H=sample.naturalHeight*scale
   g.drawImage(sample,x-W/2,y-H/2,W,H)
 }
 const clamp=(n,m=1)=>Math.max(0,Math.min(m,n)),fine=(k,n,label)=>Academy.penalize(run,k,n,label,label==='Інша форма флакона'?r.flask:T,label==='Інша форма флакона'?flask:Math.round(value))
 let value=0,reading='',held=null,raf,alive=true,goal=20,temp=20,hot=0,tilt=0,velocity=0,weights=[],drag=0,ghost,dx=0,angle=0,knife=0,cutAge=0,full=0,drop=0,flash=0,stage=0,flask='',pouring=false,load=0,sealAge=0,labelStart=0,swing=0,wrong=0,spinTime=0
 const preparing=Academy.prep.includes(op)
 let prepared=false
 let last=performance.now(),suspended=false
 const sound=hearthSound()
 const resumeAt=run.workbench
 if(resumeAt?.index===run.index&&resumeAt.op===op){
   value=resumeAt.value;weights=resumeAt.weights.slice();swing=resumeAt.swing
 }
 let sinceSave=0,dirty=false
 const remember=()=>{
   if(preparing||op==='weigh')run.workbench={index:run.index,op,value,weights:weights.slice(),swing}
   if(op==='pour')run.bottle={stage,flask,value}
   if(op==='drop')run.dosing={value,full:full+Number(!!drop)}
   if(op==='measure')run.volume=value
 }
 if(op==='pour'&&run.bottle)({stage,flask,value}=run.bottle)
 if(op==='drop'&&run.dosing)({value,full}=run.dosing)
 if(op==='measure')value=run.volume||0
 const storeProgress=()=>{remember();checkpoint();dirty=false;sinceSave=0}
 const stop=()=>{if(alive&&dirty)storeProgress();window.removeEventListener('pagehide',pause);window.removeEventListener('pageshow',resume);sound.close();window.removeEventListener('blur',pause);window.removeEventListener('focus',resume);alive=false;cancelAnimationFrame(raf);document.removeEventListener('visibilitychange',visibility)}
 const done=()=>{if(!alive)return;dirty=false;stop();delete run.workbench;finish()}
 const meter=document.createElement('progress')
 meter.max=1;meter.setAttribute('aria-label','Виконання дії')
 $('readout').after(meter)
 const pause=()=>{suspended=true;sound.mute(true);held=null;pouring=false;drag=0;remember();checkpoint()}
 const resume=()=>{suspended=false;sound.mute(false);last=performance.now()}
 const visibility=()=>document.hidden?pause():resume()
 window.addEventListener('pagehide',pause);window.addEventListener('pageshow',resume)
 window.addEventListener('blur',pause)
 window.addEventListener('focus',resume)
 document.addEventListener('visibilitychange',visibility)
 function button(text,fn,primary=false){
 const el=document.createElement('button');el.textContent=text;el.onclick=fn;if(primary)el.className='primary';controls.append(el);return el
 }
 const hint=t=>$('note').textContent=t
 function hold(label){
 const el=button(label,()=>{},true)
 el.onkeydown=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();pouring=true}}
 el.onblur=el.onkeyup=()=>pouring=false
 el.style.touchAction='none';el.oncontextmenu=e=>e.preventDefault()
 el.onpointerdown=e=>{if(e.isPrimary){e.preventDefault();el.setPointerCapture(e.pointerId);pouring=true}}
 el.onlostpointercapture=el.onpointercancel=el.onpointerup=()=>pouring=false
 }
 const sum=()=>weights.reduce((a,b)=>a+b,0)
 const point=e=>{const b=canvas.getBoundingClientRect();return {x:(e.clientX-b.left)*400/b.width,y:(e.clientY-b.top)*320/b.height-42}}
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
         showSample(0,96-size*.32,size,size*.78)
       }
       if(value-displayMass>.05){
         for(let j=0;j<20;j++){
           const p=(j*.618+displayMass*.53)%1
           oval(12+Math.sin(j*51)*5,24+p*p*61,.8,.9,ink)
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
 const material=['grind','sift'].includes(op)&&grindingArt[part.id]
 if(material){
   art('grinding')
   canvas.setAttribute('aria-label',Course.tools[op]+' · '+part.name)
 }
 const cutArt=op==='cut'?[art('A-06'),art('cutting')]:null
 if(cutArt)canvas.setAttribute('aria-label','Нарізання · '+part.name)
 const cutReady=()=>cutArt.every(i=>i.naturalWidth)&&cuttingArt[part.id]
 if(op==='weigh')weigh()
 if(op==='drop'){art('dropper');art('flask-tall')}
 function drip(){if(full&&!drop){drop=.001;full--;sound.rush(1000,.1)}else if(!full)hint('Спочатку торкнися флакона.')}
 if(op==='measure'){hold('Утримуй, щоб наливати');button('−1 мл',()=>value=Math.max(0,Math.round(value)-1));button('+1 мл',()=>value=Math.min(75,Math.round(value)+1))}
 if(op==='distil'||op==='filter')hold(op==='filter'?'Утримуй клапан':'Утримуй нагрівач')
 if(op==='pour'){
   for(const name of [...Object.values(bottleNames),'cork','label'])art(name)
   canvas.ariaLabel='Обери флакон, утримуй його для розливу та перенеси корок і етикетку'
 }
 if(Academy.dose.includes(op))button('Відміряно',()=>{
 if(drop||Math.round(value)<1)return hint('Спочатку відміряй компонент.')
 if(op==='weigh'&&(sum()!==value||settled<.18||!!drag))return hint('Зрівняй чаші й дочекайся спокою.')
 fine('dose',Math.abs(Math.round(value)-T)/T,'Відхилення дози · '+part.name+' '+Math.round(value)+' замість '+T)
 done()
 },true)
 canvas.onpointerdown=e=>{
 if(!e.isPrimary||held||(preparing&&value>=T))return
 canvas.setPointerCapture(e.pointerId)
 const p=point(e);held={...p,id:e.pointerId,start:p,a:null,travel:0}
 sound.unlock()
 if(op==='drop'){
   if(!drop&&Math.abs(p.x-78)<43&&Math.abs(p.y-77)<66){full=7;hint('');sound.rush(520,.26);remember();checkpoint()}
   else if(Math.abs(p.x-200)<33&&p.y>-34&&p.y<118)drip()
 }
 if(op==='pour'){
   if(!stage&&p.y>8&&p.y<203){
     const idx=Math.round((p.x-75)/125)
     if(idx>=0&&idx<3&&Math.abs(75+idx*125-p.x)<58){flask=Object.keys(bottleNames)[idx];stage=1;sound.play(684,.18);remember();checkpoint()}
   }else if(stage===1&&Math.abs(p.x-200)<62&&p.y>=40&&p.y<=225){pouring=true;sound.rush(680,.54)}
   else if(stage===1&&p.x>282&&p.y<121&&value>=1)held.prop='cork'
   else if(stage===2&&p.x>279&&p.y>88)held.prop='label'
 }
 if(op==='weigh'&&p.x>235)value++
 if(op==='weigh'&&p.x<160)weights.pop()

 if(op==='grind'&&Math.hypot(p.x-200,p.y-115)<110){held.inMortar=true;flash=.24;angle=Math.atan2((p.y-104)*1.8,p.x-200)}
 }
 canvas.onpointermove=e=>{
 if(!held||held.id!==e.pointerId||(preparing&&value>=T))return
 const p=point(e),x=p.x-200,y=(p.y-116)*1.45,a=Math.atan2(y,x),radius=Math.hypot(x,y)
 if(op==='cut'&&cutReady()&&!held.cut&&value<T&&p.y-held.start.y>50&&held.start.y<170&&p.y>66){
   held.cut=true;knife=.38;cutAge=0;value++
 }
 if(op==='press'&&!held.cut&&p.y-held.start.y>62){held.cut=true;value++;flash=.55}
 if(op==='sift'){
 dx=Math.max(-48,Math.min(48,p.x-200))
 if((dx>29&&swing<=0)||(dx< -29&&swing>=0)){swing=Math.sign(dx);value++;flash=.35}
 }
 if(op==='grind'&&held.inMortar){
   if(radius<25||radius>168){
     if(held.a!==null && held.travel>.4 && !run.grindSlip){
       run.grindSlip=true
       Academy.observe(run,'prep','Помел перервано за межами робочого кола',T,Math.round(value*10)/10)
       if(!r.exam)hint('Поверни товкач до стінки ступки. Пройдена частина збереглася.')
     }
     held.a=null;return
   }
   if(held.a!==null){
     const d=Math.atan2(Math.sin(a-held.a),Math.cos(a-held.a))
     if(Math.abs(d)<1.1){angle=a;held.travel+=Math.abs(d);value=Math.min(T,value+Math.abs(d)/(2*Math.PI));if(T-value<.001)value=T}
   }
   held.a=a
 }
 Object.assign(held,p)
 }
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{
   if(held?.id!==e.pointerId)return
   if(e.type==='pointerup'){
     if(op==='grind'&&held.inMortar&&held.travel<.1&&value<T)value=Math.min(T,value+.12)
     if(op==='pour'){
       const p=point(e)
       if(held.prop==='cork'&&Math.abs(p.x-200)<49&&Math.abs(p.y-45)<48){
         stage=2;sealAge=0;sound.play(230,.18,.17,.4)
         fine('pour',Math.abs(Math.round(value)-T)/10,'Об’єм відрізняється від 50 мл')
         if(flask!==r.flask)fine('pour',r.penalties.bottle,'Інша форма флакона')
       }else if(held.prop==='label'&&Math.abs(p.x-200)<68&&Math.abs(p.y-147)<70){
         stage=3;labelStart=Math.max(.55,sealAge);sound.rush(1900,.24)
       }
     }
   }
   held=null
   if(op==='pour'||op==='measure'){pouring=false;remember();checkpoint()}
 }
 function pic(name,x,y,w,h,rotation=0){
 const img=art(name);if(!img.naturalWidth)return
 g.save();g.translate(x,y);g.rotate(rotation);h=h||w*img.height/img.width;g.drawImage(img,-w/2,-h/2,w,h);g.restore()
 }
 function oval(x,y,w,h,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,0,0,7);g.fill()}
 function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
 function text(t,x,y,size=14){g.textAlign='center';g.fillStyle='#ffe6b4';g.font=size+'px Georgia';g.fillText(t,x,y)}
 function stream(x,y,h){rect(x-2,y,4,h,ink);rect(x-1,y,1,h,'#ffffffaa')}
 function drawBottle(dt,t){
 const name=bottleNames[flask],{shape,surface}=bottles[name]
 const flow=pouring&&stage===1&&value<65
 if(flow){
   const prev=value;value=Math.min(65,value+dt*(value>46&&value<52?3:14))
   if(prev<50&&value>=50){value=50;pouring=false;sound.play(560)}
   remember()
 }
 load+=(Number(flow)-load)*(1-Math.exp(-dt*12))
 const [level,width]=surface(value)
 oval(200,218,58,6,'#08120fa8')
 pic(name,200,130,art(name).naturalWidth*.6,180)
 if(value){
 g.save();g.clip(shape)
 const body=g.createLinearGradient(0,level,0,218)
 body.addColorStop(0.0,ink);body.addColorStop(.7,ink);body.addColorStop(1,'#482b1b')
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
 oval(0,0,width,width*.106,ink);oval(0,0,width,width*.106,'#fffadc55')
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
 beam.addColorStop(0,'#fff6cb');beam.addColorStop(.25,ink);beam.addColorStop(.66,ink);beam.addColorStop(.8,'#ffffe8');beam.addColorStop(1,ink)
 g.beginPath();g.moveTo(197,0);g.lineTo(203,0);g.lineTo(202,level);g.lineTo(198,level);g.closePath();g.fillStyle=beam;g.fill()
 oval(200,level,Math.min(width,10),2,'#fffbdaca')
 g.restore()
 }
 if(stage===1){
   pic('cork',held?.prop==='cork'?held.x:333,held?.prop==='cork'?held.y:53,39,45)
   text('Корок',333,106)
 }else if(stage===2){
   pic('label',held?.prop==='label'?held.x:331,held?.prop==='label'?held.y:142,90,54)
   text('Етикетка',331,191)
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
 reading=Math.round(value)+' / '+T+' мл · '+(stage===1?(value<50?'Утримуй флакон':'Перетягни корок на горлечко'):stage===2?'Перенеси етикетку на флакон':'Готово')
 }
 function pool(y,w){
 oval(200,y+5,w+9,w*.52,'#543a28');oval(200,y,w+7,w*.52,'#c49960')
 const grad=g.createRadialGradient(185,y-12,3,200,y,w);grad.addColorStop(0,op==="drop"&&value===0?"#879ea2":ink);grad.addColorStop(1,'#152c31')
 oval(200,y,w,w*.49,grad)
 for(let j=0;j<12;j++){let a=angle*.38+j*2.4;oval(200+Math.cos(a)*w*.73,y+Math.sin(a)*w*.32,2,1.3,'#fff6')}
 }
 // The liquid is bounded by the inside wall and rounded bottom of the glass.
 function glass(x,b,w,h,f){
   pic('cup',x,b-h/2,w,h)
   if(!f)return
   const a=w*.39,y=b-h*(.095+.76*f),bottom=b-h*.095
   g.save()
   const shade=g.createLinearGradient(x-a,0,x+a,0)
   shade.addColorStop(0,'#273b46');shade.addColorStop(.24,ink);shade.addColorStop(.77,ink);shade.addColorStop(1,'#24343e')
   g.globalAlpha=.78;oval(x,bottom,a,h*.056,shade);rect(x-a,y,a*2,bottom-y,shade)
   oval(x,y,a,h*.05,ink);oval(x,y,a,h*.05,'#fff4')
   rect(x-a*.74,y,a*.1,bottom-y,'#ffffff82')
   g.globalAlpha=.22;pic('cup',x,b-h/2,w,h);g.restore()
 }
 function render(dt,t,elapsed){
 const u=clamp(value/(T||s.turns||1))
 flash=Math.max(0,flash-dt);knife=Math.max(0,knife-dt)
 g.clearRect(0,-42,400,320)
 if(op==='weigh'){
 drawScales(dt)
 }else if(op==='cut'){
 if(cutReady()){
   cutAge+=dt
   drawCutting(g,...cutArt,part.id,value,T,cutAge,knife)
 }else{
   text(cutArt.some(i=>i.complete&&!i.naturalWidth)?'Не вдалося завантажити малюнок':'Готуємо дошку…',200,112,17)
 }
 }else if(op==='grind'){
 oval(201,238,106,11,'#08181380');pic('mortar',200,137,264,224)
 // Clip the moving stone and herbs behind the near rim.
 g.save();g.beginPath();g.moveTo(90,-42);g.lineTo(310,-42);g.lineTo(310,75)
 g.ellipse(200,75,110,43,0,0,Math.PI);g.closePath();g.clip()
 if(u)drawPile(g,material,true,200,97,176*Math.sqrt(u),65*Math.sqrt(u))
 g.globalAlpha=1-u;showSample(200,83,151-40*u,95-32*u);g.globalAlpha=1
 const px=200+56*Math.cos(angle),py=99+17*Math.sin(angle)+12*Math.sin(flash/.24*Math.PI)
 g.translate(px,py);g.rotate(.34+.22*Math.cos(angle));pic('pestle',0,-43,49,139);g.restore()
 }else if(op==='drop'){
 showSample(78,77,110,123);pic('dropper',200,44,47,drop&&drop<.4?138:146);rect(195,95-full*8,10,full*8,ink);rect(196,95-full*8,2,full*8,'#fff9')
 pool(184,87)
 if(drop){drop+=dt*1.52;oval(200,117+67*drop*drop,4,6,ink);if(drop>=1){drop=0;value++;flash=.42;hint('');remember();checkpoint();sound.play(540)}}
 if(flash){g.strokeStyle='#ffffff99';g.beginPath();g.ellipse(200,184,(.43-flash)*118,7,0,0,7);g.stroke()}
 }else if(op==='measure'){
 if(pouring)value=clamp(value+dt*13,75)
 showSample(62,95,84,108);glass(200,251,198,254,value/75)
 for(let n=0;n<=75;n+=5){rect(246,227-n*2.574,29,1,'#fff4d7');if(n%10===0)text(n,302,232-n*2.574,16)}
 if(pouring&&value<75)stream(186,-42,269-value*2.574)
 }else if(op==='press'){
 const push=flash?Math.sin(flash/.55*Math.PI):held?clamp((held.y-held.start.y)/80):0
 g.save();g.beginPath();g.rect(0,58,400,225);g.clip();pic('press',200,102,211,255);g.restore()
 g.save();g.beginPath();g.rect(0,-42,400,100+push*10);g.clip();pic('press',200,102+push*10,211,255);g.restore()
 oval(200,98,46,9,'#432319');showSample(200,92+push*4,89,44*(1-.65*u)-push*6)
 if(flash)stream(200,202,41);oval(200,244,56*u,9,ink);oval(191,241,26*u,2,'#fff7')
 }else if(op==='sift'){
 g.save();g.translate(200+dx,58);g.rotate(dx*.002)
 pic('sieve',0,0,283,162);drawPile(g,material,true,0,-13,145*Math.sqrt(1-u),52*(1-u));g.restore()
 if(u)drawPile(g,material,true,200,207,180*Math.sqrt(u),78*Math.sqrt(u))
 if(flash)for(let j=0;j<40;j++){const v=(j*13+t/6)%95;oval(139+j*3+dx*(1-v/95),112+v,1.4,1.7,material[1])}
 }else if(op==='distil'||op==='filter'){
 if(pouring)value=Math.min(T,value+dt)
 showSample(40,61,69,87)
 if(op==='distil'){
   pic('still',200,115,264,296)
   g.save();g.beginPath();g.ellipse(277,196,37,29,0,0,7);g.clip()
   g.globalAlpha=.67;rect(238,225-53*u,80,54*u,ink);oval(277,225-53*u,36,5,'#fff6');g.restore()
   if(pouring){
     for(let j=0;j<6;j++)oval(148+Math.sin(j+t*.004)*18,144-(j*13+t*.04)%72,7,5,'#fff3')
     oval(148,214,44,6,'#efaa52');oval(277,161+(t%560/560)**2*(63-53*u),3,5,ink)
   }
 }else{
   pic('filter',200,100,202,276);oval(200,13,51*(1-u),10*(1-u),ink)
   glass(200,259,92,98,u)
   if(pouring){
     const y=159+(t%370/370)**2*(90-74*u)
     oval(200,y,3.8,5.6,ink);oval(199,y-2,1.2,2,'#fffa')
   }
 }
 }else if(op==='pour'){
 if(!stage){reading='Обери форму флакона';Object.keys(bottleNames).forEach((n,i)=>{pic(bottleNames[n],75+125*i,104,art(bottleNames[n]).naturalWidth*166/300,166);text(n,75+125*i,206)})}
 else drawBottle(dt,t)
 }
 if(op==='measure'||op==='drop'||preparing)reading=(op==='grind'?value.toFixed(1):Math.floor(value+.001))+' / '+T
 if(op==='filter'||op==='distil')reading=Math.min(value,T).toFixed(1)+' / '+T+' с'
 if(op==='measure')reading=Math.round(value)+' / '+T+' мл'
 if(op==='drop')reading+=' · У піпетці '+full
 meter.value=u
 if(alive)$('readout').textContent=reading
 // Let the last slice settle or the last grains fall before offering the next step.
 if(preparing&&value>=T&&!prepared){
   if((op==='cut'&&cutAge<.68)||flash>0)return
   prepared=true;storeProgress()
   pouring=false
   meter.value=1
   controls.replaceChildren()
   hint(({cut:'Нарізано',sift:'Просіяно',press:'Сік відтиснуто',grind:'Розтерто',filter:'Відфільтровано',distil:'Дистилят зібрано'})[op])
   button('Далі',done,true)
 }
 }
 function frame(now){
 const elapsed=Math.max(0,(now-last)/1000),dt=Math.min(.06,elapsed);last=now
 if(!document.hidden&&!suspended){
 if(!prepared&&run.remaining!=null&&(op==="pour"||!run.brewLimit&&run.sequence!==3)){run.remaining=Math.max(0,run.remaining-elapsed);$('clock').textContent=Math.ceil(run.remaining)+' с';if(!run.remaining){dirty=false;Academy.observe(run,'time','Час вичерпано',run.brewLimit,0);stop();expire();return}}
 render(dt,now,elapsed)
 if(alive&&!prepared){
   sinceSave+=elapsed
   const old=run.workbench
   dirty=run.remaining!=null||((preparing||op==='weigh')&&(value!==(old?.value??0)||weights.length!==(old?.weights.length??0)||weights.some((w,i)=>w!==old?.weights[i])))||
     (op==='measure'&&value!==(run.volume??0))||(op==='pour'&&value!==(run.bottle?.value??0))
   if(dirty&&sinceSave>=1)storeProgress()
 }
 }
 if(alive&&!prepared)raf=requestAnimationFrame(frame)
 }
 raf=requestAnimationFrame(frame)
 return stop
}
