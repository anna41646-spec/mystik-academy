// The academy sky circuit. Distances are measured along its centre line.
function createBroomCup([sky,sheet],score,bar,wand,notice,reduced,finish){
 const lap=3600,total=lap*2,pi=Math.PI,clamp=x=>Math.max(-1,Math.min(1,x))
 const rivals=[1,2,3].map((id,i)=>({id,x:[-.68,.65,.1][i],s:[19,13,35][i]}))
 const objects=[]
 const route=['ring','gate','ring','orb','ring','gate','portal','orb','ring','gate','ring','orb','ring','portal','ring','gate','ring']
 for(let j=0;j<2;j++)route.forEach((kind,i)=>{
   const x=[0,-.64,.62,0,-.65,.62,-.72,.6,0,-.66,.57,-.62,0,.72,-.65,0,.45][i]
   objects.push({kind,x:j?-x:x,s:lap*j+200+i*200})
   if(kind==='gate')objects.push({kind:'orb',x:j?x:-x,s:lap*j+200+i*200})
 })
 let s=0,x=0,tilt=0,t=-3,boost=0,slow=0,spell=0,cool=0,flash=0,message='',done=false
 const place=()=>1+rivals.filter(r=>r.s>s).length
 const curve=d=>Math.sin(d*pi/600)*.72+Math.sin(d*pi/300)*.3
 function laneAt(o){
   return o.kind==='orb'&&o.s>lap?o.x+.25*Math.sin(t*2.7+o.s):o.x
 }
 function move(dx){if(t>=0){x=clamp(x+dx*3.1);tilt=clamp(tilt+dx*14)}}
 function cast(){
   if(done||t<0||cool>0)return
   spell=.62;cool=1.1
 }
 function announce(text){message=text;flash=1.15}
 function step(dt,keys){
   if(done)return
   t+=dt
   if(t<0)return
   move(dt*.67*(Number(keys.has('ArrowRight'))-Number(keys.has('ArrowLeft'))))
   tilt*=Math.exp(-dt*6)
   boost=Math.max(0,boost-dt);slow=Math.max(0,slow-dt)
   spell=Math.max(0,spell-dt);cool=Math.max(0,cool-dt);flash=Math.max(0,flash-dt)
   const prev=s
   s+=dt*(slow?58:boost?167:107)
   for(const r of rivals){
     r.s+=dt*([0,131,123,116][r.id]+9*Math.sin(t*.83+r.id*2)+5*Math.sin(t*.44+r.id))
     r.x+=(Math.sin(r.s*.009+r.id*3)*.74-r.x)*dt*1.6
   }
   for(const o of objects){
     if(o.used||o.s<prev||o.s>s+155)continue
     const near=Math.abs(x-laneAt(o))
     if(o.kind==='orb'&&spell&&near<.53){
       o.used=true;boost=Math.max(boost,1.3);slow=0;announce('Закляття розбито!');continue
     }
     if(s<o.s)continue
     o.used=true
     if(near>.34)continue
     if(o.kind==='orb'){slow=1.55;boost=0;announce('Удар! Уповільнення')}
     else if(o.kind==='portal'){s+=140;announce('Короткий шлях · 140 м')}
     else{boost=2;slow=0;announce('Попутний вітер!')}
   }
   if(prev<lap&&s>=lap)announce('Друге коло!')
   if(s>=total){done=true;finish(place(),t)}
 }
 function paint(g,W,H){
   const u=Math.min(W,H),track=Math.min(W*.375,H*.58),horizon=H*.345
   const bh=Math.max(H,W*sky.height/sky.width)*1.13,bw=bh*sky.width/sky.height
   g.drawImage(sky,(W-bw)*(.5+.32*curve(s)),(H-bh)*.55,bw,bh)
   // Perspective projection: the track converges towards the next bend.
   function project(z,lane=0){
     const k=120/(120+z)
     const bend=track*(curve(s+z*.65)-curve(s)*.7)*(1-k)*1.22
     return {x:W*.5+bend+track*k*lane,y:horizon+H*.392*k+(1-k)*Math.sin((s+z)*pi/440)*H*.04,k}
   }
   function line(a,b,color,width){
     g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.strokeStyle=color;g.lineWidth=width;g.stroke()
   }
   function racer(id,at,lean){
     const size=u*.26*at.k
     g.save();g.translate(at.x,at.y-size*.1+(reduced?0:Math.sin(t*5+id)*size*.02));g.rotate(lean*.24)
     if(id===0&&boost){
       const glow=g.createLinearGradient(0,0,0,size*1.25)
       glow.addColorStop(0,'#fffa8a');glow.addColorStop(1,'#ffb62000')
       g.fillStyle=glow;g.beginPath();g.moveTo(-size*.13,size*.28);g.lineTo(size*.13,size*.28);g.lineTo(0,size*1.4);g.fill()
     }
     g.drawImage(sheet,id%2*500,Math.floor(id/2)*500,500,500,-size*.5,-size*.5,size,size)
     if(!id&&spell){
       g.strokeStyle='#c2ffff';g.shadowColor='#12e6ff';g.shadowBlur=14;g.lineWidth=4
       g.beginPath();g.arc(0,0,size*(.58+.48*(.62-spell)),pi*1.07,pi*1.93);g.stroke()
     }
     g.restore()
   }
   const limit=620
   for(let z=limit-s%10;z>-60;z-=10){
     const a=project(z,-1.2),b=project(z,1.2),c=project(z-10,1.2),d=project(z-10,-1.2)
     g.globalAlpha=Math.min(1,(limit-z)/225)
     g.beginPath();g.moveTo(a.x,a.y);for(const q of [b,c,d])g.lineTo(q.x,q.y)
     g.closePath();g.fillStyle='rgba(12,65,84,.41)';g.fill()
     for(const [p,q] of [[a,d],[b,c]]){
       line(p,q,'#134b52',10*p.k);line(p,q,'#ffe088',4*p.k)
       if(Math.round((s+z)/10)%5===0){
         const sign=p===a?-1:1,top={x:p.x,y:p.y-u*.17*p.k}
         line(p,top,'#64331d',4*p.k)
         g.fillStyle=sign<0?'#d04439':'#136d57';g.beginPath();g.moveTo(top.x,top.y)
         g.lineTo(top.x+u*.094*p.k*sign,top.y+u*.03*p.k);g.lineTo(top.x,top.y+u*.066*p.k);g.fill()
       }
     }
     if(Math.round((s+z)/10)%3===0)for(const l of [-.32,.32])line(project(z,l),project(z-8,l),'#fffaacb0',3*a.k)
   }
   g.globalAlpha=1
   const scene=[...objects.filter(o=>!o.used&&o.s>=s),...rivals,{id:0,s,x},{kind:'finish',s:s<lap?lap:total,x:0}]
   scene.sort((a,b)=>b.s-a.s)
   for(const o of scene){
     const z=o.s-s
     if(z>limit||z< -40)continue
     const at=project(z,laneAt(o)),size=u*at.k
     g.save();g.globalAlpha=Math.min(1,(limit-z)/120)
     if(o.id!==undefined)racer(o.id,at,o.id?Math.sin(o.s*.009)*.4:tilt)
     else{
       g.translate(at.x,at.y-size*.1)
       if(o.kind==='finish'){
         const width=track*2.4*at.k
         for(let j=0;j<16;j++)for(let row=0;row<2;row++){
           g.fillStyle=(j+row)%2?'#113c37':'#ffedb5'
           g.fillRect(-width/2+j*width/16,-size*.36+row*width/16,width/16+1,width/16+1)
         }
       }else if(o.kind==='orb'){
         g.fillStyle='#821439';g.strokeStyle='#ffa09a';g.lineWidth=size*.012
         g.beginPath()
         for(let i=0;i<20;i++){const a=i*pi/10+t,r=size*(i%2?.089:.14);g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}
         g.closePath();g.fill();g.stroke()
         g.fillStyle='#ffdea2';g.beginPath();g.arc(0,0,size*.037,0,7);g.fill()
       }else{
         const portal=o.kind==='portal'
         g.strokeStyle=g.shadowColor=portal?'#37faff':'#ffc438';g.shadowBlur=13;g.lineWidth=size*.023
         g.beginPath();g.ellipse(0,0,size*.139,size*.17,0,0,7);g.stroke()
         g.lineWidth=size*.006;g.strokeStyle='#fffbcf';g.stroke()
         if(portal){
           g.rotate(t*2);g.beginPath()
           for(let j=0;j<75;j++)g.lineTo(size*j*.0016*Math.cos(j*.17),size*j*.0016*Math.sin(j*.17))
           g.stroke()
         }else for(const y of [-.04,.024]){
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
   score.textContent=place()+'/4  ·  Коло '+(s<lap?1:2)+'/2  ·  '+Math.max(0,t).toFixed(1)+' с'
   bar.style.width=s/total*100+'%'
   wand.disabled=cool>0||t<0
   notice.hidden=t>=.65&&!flash
   notice.textContent=t<0?Math.ceil(-t):t<.65?'Рушай!':message
 }
 return {step,paint,cast,move}
}
