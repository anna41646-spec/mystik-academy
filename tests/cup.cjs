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
  if(file==='flight.js')return r.fulfill({contentType:'application/javascript',body:fs.readFileSync(file,'utf8').replace(' function loop(now){',' window.testFlight={step,draw,get r(){return run},get race(){return race},steer,cast,guard,get goal(){return end},get mode(){return state}}; function loop(now){')})
  if(!file||!fs.existsSync(file))return r.abort()
  return r.fulfill({path:file})
 })
 await page.goto('https://game.test/index.html')
 await page.evaluate(()=>{player={...structuredClone(GAME_DATA.startingPlayer),name:'Тест'};showScreen('game-screen');renderLocation('flying_field')})
 const tap=t=>page.locator('#flight').getByText(t,{exact:true}).first().tap()
 for(const [width,height] of [[844,390],[390,844]]){
   await page.setViewportSize({width,height})
   await page.locator('.race-tab').tap()
   if(process.env.PHOTOS)await page.screenshot({path:'menu'+width+'.png'})
   assert.equal(await page.locator('.circuits button').count(),10)
   await page.locator('.circuits button').first().tap()
   await tap('Старт перегонів')
   await page.waitForTimeout(300)
   if(process.env.PHOTOS)await page.screenshot({path:'cup'+width+'.png'})
   await page.locator('.hud button').tap();await tap('Продовжити')
   await page.evaluate(()=>{for(let i=0;i<320;i++)testFlight.step(.01)})
   await page.touchscreen.tap(200,190);await page.touchscreen.tap(200,190)
   await page.waitForFunction(()=>document.querySelector('.wand').disabled)
   await page.evaluate(()=>{for(let i=0;i<230;i++)testFlight.step(.01);testFlight.draw()})
   await page.waitForFunction(()=>!document.querySelector('.loot').disabled)
   if(process.env.PHOTOS)await page.screenshot({path:'loot'+width+'.png'})
   await page.locator('.loot').tap()
   assert(await page.locator('.loot').isDisabled())
   const result=await page.evaluate(()=>{
     const a=testFlight
     for(let i=0;i<21000&&a.mode==='play';i++){
       if(i%150===0)a.race.cast();if(i%130===0)a.race.use()
       if(i%250===0)a.race.move(i%500?.25:-.25,0)
       a.step(.01)
       if(i%80===0&&a.mode==='play')a.draw()
     }
     return [a.mode,player.broomCup,JSON.parse(localStorage.getItem(SAVE_KEY)).broomCup]
   })
   console.log(width,result)
   assert.equal(result[0],'raceResult')
   assert.deepEqual(result[1],result[2])
   await tap('До вибору рівня')
 }
 await page.locator('.race-tab').tap()
 for(let n=1;n<10;n++){
   await page.locator('.circuits button').nth(n).tap()
   await tap('Старт перегонів')
   const saved=await page.evaluate(()=>{
     const a=testFlight
     for(let i=0;i<20000&&a.mode==='play';i++){
       if(i%100===0){a.steer(30,i%200?80:-80);a.draw()}
       a.step(.01)
     }
     return player.broomCup.last
   })
   assert.equal(saved,n)
   await tap('Усі траси')
 }
 await tap('До вибору рівня')
 await tap('Почати політ');await page.locator('.shield').waitFor()
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()
