// Run from the repository root with Node and Playwright installed.
const {chromium,webkit}=require('playwright')
const assert=require('node:assert/strict')
const path=require('node:path')
;(async()=>{
 const browser=await (process.env.WEBKIT?webkit:chromium).launch({executablePath:process.env.CHROMIUM})
 try{
 const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true})
 page.setDefaultTimeout(4500)
 const errors=[]
 page.on('pageerror',e=>{errors.push(e.message);console.error(e)})
 await page.route('https://academy.test/**',async route=>{
   const file=path.resolve('.'+new URL(route.request().url()).pathname)
   if(!file.startsWith(process.cwd()+path.sep))return route.abort()
   await route.fulfill({path:file})
 })
 await page.goto('https://academy.test/lab/index.html#veren')
 const button=name=>page.getByRole('button',{name,exact:true})
 const jump=i=>page.locator('.control select').selectOption(String(i))
 await page.waitForSelector('.lesson')
 const data=await page.evaluate(()=>{
   let steps=0
   const db=Academy.fresh()
   for(const r of Course.recipes){
     const f=Masterclass.sequence(r),p=VerenClass.plan(r)
     if(!p.choices.includes(p.ans)||f.length!==r.steps.length||f.at(-1).color!==r.color||f.at(-1).volume!==50||f.at(-1).spent.length!==r.parts.length)throw Error(r.id)
     if(!Masterclass.notes(r,s=>'').length)throw Error('notes')
     steps+=f.length
     const run=Academy.start(r,true);db.run=run;run.index=r.steps.length
     if(Academy.complete(db,r,run).first||db.xp||Object.keys(db.bag).length)throw Error('training')
   }
   for(let i=0;i<2;i++){
     const r=Course.recipes[0],run=Academy.start(r)
     db.run=run;run.index=r.steps.length
     if(Academy.complete(db,r,run).first!==(i===0)||db.xp!==r.xp)throw Error('reward')
   }
   return {count:Course.recipes.length,steps}
 })
 console.log(data)
 assert.equal(data.count,60)
 await jump(1)
 await page.waitForTimeout(1400)
 await button('Пауза').click()
 const reveal=()=>page.locator('.slate').getAttribute('style')
 const before=await reveal()
 await page.waitForTimeout(250);assert.equal(before,await reveal())
 await button('Продовжити').click()
 await button('Занотувати').click()
 await page.locator('dialog[open] details[open]').waitFor()
 await button('Закрити').click()
 await page.reload()
 assert.equal(await page.locator('.control select').inputValue(),'1')
 await jump(5)
 await page.waitForTimeout(2100)
 assert.match(await page.locator('.legend').textContent(),/°C/)
 await jump(8)
 await page.waitForTimeout(900)
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true)
 await page.setViewportSize({width:1280,height:800})
 await jump(12)
 await button('Місячна квітка').click()
 await button('Кришталева роса').click()
 await button('До практики').last().click()
 await button('Разом з Альдаром').click()
 await page.waitForSelector('#kettle')
 const db=await page.evaluate(()=>JSON.parse(localStorage.getItem('ignarion.lab.0986.v1')))
 assert.equal(db.run.practice,true);assert.equal(db.xp,0);assert.equal(db.verenPage,undefined)
 assert.deepEqual(errors,[])
 console.log('Board, pause, notes, resume, cauldron, quiz, practice and reward checks passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
