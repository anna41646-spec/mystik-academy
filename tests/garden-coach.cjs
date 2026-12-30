const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const fs=require('node:fs')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM})
 try{
 for(const [width,height] of [[390,844],[844,390],[1280,800]]){
 const p=await browser.newPage({viewport:{width,height},hasTouch:true})
 p.setDefaultTimeout(3000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.setContent('<style>*{box-sizing:border-box}</style>')
 await p.addStyleTag({path:'garden-stations.css'})
 for(const path of ['garden-class.js','garden-stations.js'])await p.addScriptTag({path})
 const src=fs.readFileSync('greenhouse.js','utf8')
 await p.addScriptTag({content:src.slice(src.indexOf('function herbalRig('),src.indexOf('function mountLiveGreenhouse'))})
 await p.evaluate(async data=>{
   const sheet=new Image()
   sheet.src='data:image/webp;base64,'+data
   await sheet.decode()
   window.Course={ingredients:Array.from({length:20},(_,id)=>({id,name:'Місячна квітка',property:'Чарівна'})),recipes:[]}
   window.GardenStore={read:()=>({}),save:()=>true,now:Date.now,stock:()=>0}
   const pose=herbalRig(sheet,null)
   window.openGardenStation('nursery',()=>{},(...args)=>{window.action=args[0];return pose(...args)})
 },fs.readFileSync('gh2/tutor.webp','base64'))
 const tap=label=>p.getByRole('button',{name:label,exact:true}).first().tap()
 async function check(mood){
   await p.waitForFunction(m=>window.action===m,mood)
   assert.equal(await p.locator('.gs-note').getAttribute('data-reaction'),mood)
   assert(await p.locator('.gc-coach canvas').evaluate(c=>c.getContext('2d').getImageData(0,0,240,360).data.some(Boolean)))
   assert(await p.locator('.gs-panel').evaluate(el=>el.scrollWidth<=el.clientWidth+1))
 }
 await tap('Покажи один зріз');await check('help')
 await p.locator('[aria-label$="здоровий"]').first().tap();await check('warn')
 await p.locator('[aria-label$="сухий"]').first().tap();await check('praise')
 while(await p.locator('[aria-label$="сухий"]').count())await p.locator('[aria-label$="сухий"]').first().tap()
 await check('praise')
 await tap('Глибокий');await check('warn')
 await tap('Широкий');await check('praise')
 for(let j=1;j<=3;j++){
   await tap('Саджанець '+j);await check('teach')
   const hole=p.locator('.gc-ring.gc-hint')
   assert.equal(await hole.getAttribute('aria-label'),'Лунка '+j)
   await hole.tap();await check('praise')
 }
 assert.deepEqual(errors,[])
 console.log('PASS',width,height)
 await p.close()
 }
 }finally{await browser.close()}
})()
