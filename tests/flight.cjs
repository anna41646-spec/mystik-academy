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
  if(file==='flight.js')return r.fulfill({contentType:'application/javascript',body:fs.readFileSync(file,'utf8').replace(' function loop(now){',' window.testFlight={step,draw,get r(){return run},set hold(v){down=v},get mode(){return state}}; function loop(now){')})
  if(!file||!fs.existsSync(file))return r.abort()
  return r.fulfill({path:file})
 })
 await page.goto('https://game.test/index.html')
 await page.evaluate(()=>{player={...structuredClone(GAME_DATA.startingPlayer),name:'Тест'};showScreen('game-screen');renderLocation('flying_field')})
 const tap=t=>page.locator('#flight').getByText(t,{exact:true}).first().tap()
 await page.waitForSelector('.sun')
 await tap('Почати політ');await page.waitForTimeout(600)
 await page.touchscreen.tap(310,220)
 await page.locator('.shield').tap()
 await page.locator('.hud button').tap();await tap('Продовжити')
 await page.waitForTimeout(1200)
 await page.locator('.hud button').tap();await tap('Вибрати транспорт')
 await page.setViewportSize({width:390,height:844})
 await tap('Почати політ')
 for(const ride of ['Мітла','Літаючий килим']){
 await page.locator('.hud button').tap();await tap('Вибрати транспорт');await tap(ride);await tap('Почати політ')
 const result=await page.evaluate(()=>{
  const a=testFlight,r=a.r
  for(let i=0;i<6500&&a.mode==='play';i++){
    const j=Math.max(0,Math.min(9,Math.floor((r.x-375)/840)))
    const b=r.buds[j]
    const target=j%2&&r.x<b.x-200?270+30*Math.sin(j*2):270-b.side*166
    a.hold=r.y+r.v*.16>target
    a.step(.01)
  }
  return [a.mode,r.hp,r.x,r.stars,player.coins,player.flight,JSON.parse(localStorage.getItem(SAVE_KEY)).coins]
 })
 assert.equal(await page.evaluate(()=>player.crystals),5);assert.equal(result[5].owls.length,3)
 assert.equal(result[2],9050);assert.equal(result[4],result[6])
 await tap('Ще один політ')
 }
 await page.evaluate(()=>{for(let i=0;i<5000&&testFlight.mode==='play';i++)testFlight.step(.01)})
 console.log(await page.locator('.flight-title').innerText())
 await tap('До академії');await page.waitForSelector('.campus-scroll')
 console.log('PASS')
 }finally{await browser.close()}
})()
