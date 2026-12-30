const fs=require('fs'),assert=require('node:assert/strict')
;(async()=>{
 const b=process.env.CHROMIUM
 const browser=await require('playwright').chromium.launch({executablePath:b})
 try{
 const page=await browser.newPage({viewport:{width:844,height:390},hasTouch:true,serviceWorkers:'block'})
 page.setDefaultTimeout(8000)
 page.on('pageerror',e=>console.log(e.message,e.stack.slice(0,200)))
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
 await page.locator('.wand').tap()
 await page.locator('.hud button').tap();await tap('Продовжити')
 await page.locator('.shield').tap()
 for(let i=0;i<3;i++){
   await page.locator('.hud button').tap();await tap('До вибору рівня')
   if(i===1)await page.setViewportSize({width:390,height:844})
   if(i===2)await page.setViewportSize({width:932,height:430})
   await page.locator('.routes button').nth(i).tap()
   await tap(i===1?'Літаючий килим':'Мітла')
   await tap('Почати політ')
   await page.evaluate(i=>{testFlight.draw()},i)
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
       a.step(.01)
       if(r.shots.some(s=>s.back))reflected=true
     }
     return [a.mode,r.hp,r.x,a.goal,r.gems.length,r.cats.length,reflected,player.flight.routes[i].wins]
   },i)
   console.log(i,result)
   assert.equal(result[0],'result')
   assert.equal(result[2],result[3]);assert.equal(result[4],[6,10,15][i]);assert.equal(result[5],[3,5,8][i]);assert.equal(result[6],true);assert.equal(result[7],1)
   await tap('Ще один політ')
 }
 await page.evaluate(()=>{const a=testFlight;a.r.x=5500;a.step(.01);a.r.hp=1;a.r.safe=0;a.r.guard=0;a.r.x=a.r.rocks[0].x;a.r.y=a.r.rocks[0].y;a.step(.01)})
 await tap('З контрольної точки')
 assert(await page.evaluate(()=>testFlight.r.x>=5300&&testFlight.r.hp===3))
 await page.locator('.hud button').tap();await tap('До академії')
 await page.waitForSelector('.campus-scroll')
 console.log('PASS')
 }finally{await browser.close()}
})()
