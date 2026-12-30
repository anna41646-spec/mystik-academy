const fs=require('fs'),assert=require('node:assert/strict')
;(async()=>{
 const b=process.env.CHROMIUM
 const browser=await require('playwright').chromium.launch({executablePath:b})
 try{
 const page=await browser.newPage({viewport:{width:844,height:390},hasTouch:true,serviceWorkers:'block'})
 page.setDefaultTimeout(8000)
 const errors=[];page.on('pageerror',e=>errors.push(e.message))
 await page.route('**/*',async r=>{
  const file=new URL(r.request().url()).pathname.slice(1)
  if(file==='flight.js')return r.fulfill({contentType:'application/javascript',body:fs.readFileSync(file,'utf8').replace(' function loop(now){',' window.testFlight={step,draw,get r(){return run},steer,cast,guard,get goal(){return end},get mode(){return state}}; function loop(now){')})
  if(!file||!fs.existsSync(file))return r.abort()
  return r.fulfill({path:file})
 })
 await page.goto('https://game.test/index.html')
 await page.evaluate(()=>{player={...structuredClone(GAME_DATA.startingPlayer),name:'Тест'};showScreen('game-screen');renderLocation('flying_field')})
 const tap=t=>page.locator('#flight').getByText(t,{exact:true}).first().tap()
 await page.waitForSelector('.sun')
 const photos=async name=>{if(process.env.PHOTOS)await page.screenshot({path:name+'.png'})}
 await photos('launch')
 await tap('Почати політ')
 const cdp=await page.context().newCDPSession(page)
 const touch=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:x?[{x,y}]:[]})
 await touch('touchStart',320,260);await touch('touchMove',390,195);await touch('touchEnd')
 const loc=()=>page.evaluate(()=>[testFlight.r.y,testFlight.r.dx])
 const a=await loc();assert(a[0]<230&&a[1]>40)
 await page.waitForTimeout(500);assert.deepEqual(await loc(),a)
 const tapScreen=async()=>{await touch('touchStart',355,185);await touch('touchEnd')}
 await tapScreen()
 assert.equal(await page.evaluate(()=>testFlight.r.spell),0)
 await tapScreen()
 assert(await page.evaluate(()=>testFlight.r.spell>0))
 assert.deepEqual(await loc(),a)
 await page.waitForTimeout(1000)
 await page.locator('.wand').tap()
 await page.locator('.hud button').tap();await tap('Продовжити')
 await page.locator('.shield').tap()
 // A long spell used to stop rendering and corrupt the next level's transform.
 await page.evaluate(()=>{
   const a=testFlight,r=a.r,o=r.items.find(k=>k.k==='gem'&&k.id===3)
   r.dx=0;r.x=o.x;r.y=o.y;a.step(.01);a.draw()
 })
 const before=await page.evaluate(()=>testFlight.r.x)
 await page.waitForTimeout(300)
 assert(await page.evaluate(x=>testFlight.r.x>x&&testFlight.r.spell>0&&testFlight.mode==='play',before))
 for(let i=0;i<3;i++){
   await page.locator('.hud button').tap();await tap('До вибору рівня')
   if(i===1)await page.setViewportSize({width:390,height:844})
   if(i===2)await page.setViewportSize({width:932,height:430})
   await page.locator('.routes button').nth(i).tap()
   await tap(i===1?'Літаючий килим':'Мітла')
   await tap('Почати політ')
   assert(await page.evaluate(()=>{
     const a=testFlight;a.draw()
     const c=document.querySelector('#flight canvas'),ctx=c.getContext('2d'),m=ctx.getTransform()
     return m.e===0&&m.f===0&&ctx.getImageData(c.width/2,c.height/2,1,1).data[3]===255
   }))
   await photos('level'+i)
   const result=await page.evaluate(i=>{
     const a=testFlight,r=a.r
     let reflected=false,prevY=270
     for(let j=0;j<18000&&a.mode==='play';j++){
       const o=r.items.find(k=>!k.got&&k.x>=r.x-20&&k.k!=='star'&&k.k!=='heart')
       const plant=[...r.buds,...r.spikes].find(b=>Math.abs(b.x-r.x)<157)
       const rock=r.rocks.find(b=>Math.abs(b.x-r.x)<198&&b.h>100)
       const gem=r.items.find(k=>k.k==='gem'&&Math.abs(k.x-r.x)<172)
       let target=270
       if(gem)target=gem.y;else if(o&&o.x-r.x<150)target=o.y
       else if(plant)target=270-plant.side*120
       else if(rock)target=rock.base>=270?94:446
       else if(o&&o.x-r.x<235)target=o.y
       a.steer(0,Math.max(-6,Math.min(6,target-r.y)))
       if(r.shots.some(s=>!s.back&&s.x-r.x<135)||r.bats.some(b=>!b.gone&&Math.abs(b.x-r.x)<90))a.cast()
       if(r.hp<3&&r.rocks.some(b=>Math.abs(b.x-r.x)<145&&Math.abs(b.y-r.y)<85))a.guard()
       const old=r.spell
       a.step(.01)
       if(r.trials.some(b=>b.open&&!b.done)&&j%120===0)a.draw()
       if(r.spell>old&&r.spell>1)a.draw()
       if(r.shots.some(s=>s.back))reflected=true
     }
     return [a.mode,r.hp,r.x,a.goal,r.gems.length,r.cats.length,reflected,player.flight.routes[i].wins]
   },i)
   console.log(i,result)
   assert.equal(result[0],'result')
   assert.equal(result[2],result[3]);assert.equal(result[4],[6,10,15][i]);assert.equal(result[5],[3,5,8][i]);assert.equal(result[6],true);assert.equal(result[7],1)
   await tap('Ще один політ')
 }
 await page.locator('.hud button').tap();await tap('До вибору рівня')
 await page.locator('.routes button').first().tap();await tap('Почати політ')
 const ground=await page.evaluate(()=>{
   const a=testFlight,r=a.r,b=r.rocks[0]
   r.x=b.x-175;r.y=b.y
   for(let j=0;j<90;j++)a.step(.01)
   const stopped=r.x+r.dx,camera=r.x
   a.steer(500,0);a.step(.01)
   const blocked=Math.abs(stopped-r.x-r.dx)<.001&&r.x>camera&&r.dx<0&&r.hp===4&&r.hurt===0
   a.steer(0,-190)
   for(let j=0;j<100;j++)a.step(.01)
   a.steer(0,400)
   const onTop=r.y<b.y&&r.x+r.dx>stopped+100&&r.hp===4
   r.x=r.buds[0].x-r.dx;r.y=467;a.step(.01);a.draw()
   const damage=r.hp===3&&r.hurt>0&&!r.guard
   a.step(.01)
   return [blocked,onTop,damage,r.hp]
 })
 assert.deepEqual(ground,[true,true,true,3])
 await photos('damage')
 await page.evaluate(()=>{const a=testFlight,r=a.r;r.x=r.marks[0]+1;a.step(.01);r.hp=1;r.safe=0;r.guard=0;r.x=r.buds[7].x;r.y=r.buds[7].side>0?465:75;a.step(.01)})
 await tap('З контрольної точки')
 assert(await page.evaluate(()=>testFlight.r.x>=5300&&testFlight.r.hp===4))
 await page.locator('.hud button').tap();await tap('До вибору рівня')
 await page.setViewportSize({width:390,height:844})
 await tap('Почати політ')
 const edge=await page.evaluate(()=>{
   const a=testFlight,r=a.r,b=r.rocks[0]
   const ctx=document.querySelector('#flight canvas').getContext('2d')
   const original=ctx.drawImage
   let alpha
   ctx.drawImage=function(img,...args){
     if(img.src?.endsWith('/riders.webp'))alpha=this.globalAlpha
     return original.call(this,img,...args)
   }
   r.x=b.x-175;r.y=b.y
   let normal=true,blinks=0,dim=false,first=0
   for(let i=0;i<240;i++){
     a.step(.01)
     if(i%5!==0)continue
     a.draw()
     if(r.hp===4)normal&&=alpha===1
     if(r.hp===3&&!first)first=r.edgeTime
     if(!dim&&alpha<.5)blinks++
     dim=alpha<.5
   }
   ctx.drawImage=original
   const hearts=r.hp
   a.steer(0,-180)
   for(let j=0;j<110;j++)a.step(.01)
   return [normal,blinks,first>=.45,hearts,r.hp,r.edgeTime,r.dx]
 })
 console.log('Edge recovery',edge)
 assert.deepEqual(edge,[true,3,true,3,3,0,0])
 await page.evaluate(()=>{
   const a=testFlight,r=a.r,b=r.rocks[0]
   r.x=b.x-175;r.y=b.y
   for(let i=0;i<950&&a.mode==='play';i++)a.step(.01)
 })
 assert.equal(await page.evaluate(()=>testFlight.mode),'result')
 await tap('До академії')
 await page.waitForSelector('.campus-scroll')
 assert.deepEqual(errors,[]);console.log('PASS')
 }finally{await browser.close()}
})()
