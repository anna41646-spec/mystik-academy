const vm=require('vm'),fs=require('fs'),assert=require('assert').strict
process.chdir(require("path").resolve(__dirname, ".."))
const storage=new Map(), stub={append(){},style:{},remove(){this.isConnected=false},isConnected:true,addEventListener(){},classList:{add(){}}}
const ctx=vm.createContext({Image:class {},window:null,console,structuredClone,document:{createElement(){return {...stub}},getElementById(id){return id==='alchemy-panel'?null:stub},addEventListener(){},body:stub},localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},alert(){},assert})
ctx.window=ctx
for(let f of ['data.js','alchemy-ingredients.js','lab/course.js','lab/engine.js','lab/teaching.js','game.js','garden-store.js'])vm.runInContext(fs.readFileSync(f,'utf8'),ctx,{filename:f})
vm.runInContext(`
const course=Course.recipes, state=Academy.fresh()
assert.equal(course.length,60)
assert.equal(Object.keys(VerenClass.syllabus).length,60)
for(let l=1;l<=10;l++){
 let rs=course.filter(r=>r.level===l)
 assert.equal(rs.length,6)
 assert.equal(rs.filter(r=>r.exam).length,1)
 for(let r of rs){
  const plan=VerenClass.plan(r)
  assert.ok(plan.goal&&plan.s&&plan.q&&plan.retry&&plan.choices.includes(plan.ans))
  assert.ok(plan.choices.length>=2&&!/undefined|NaN/.test(plan.choices.join('')))
  assert.ok(Academy.lesson(r).every(Boolean))
  if(r.exam){
   assert.ok(Academy.eligible(state,l))
   const q=Academy.quiz(l);assert.equal(q.length,l<6?5:10);assert.ok(q.every(x=>x.choices.includes(x.answer)))
   state.passed[l]=true
  }
  assert.ok(Academy.open(state,r))
  const run=state.run=Academy.start(r)
  assert.equal(run.remaining,null)
  if(l>=7&&r.exam)assert.equal(run.brewLimit,300-l*10)
  run.index=r.steps.length;assert.equal(Academy.complete(state,r,run).passed,true)
  assert.throws(()=>Academy.complete(state,r,run))
 }
}
console.log('PASS 50 lessons, 10 quizzes, 10 practicals. Certificates simulated:',Object.keys(state.certificates).length)
const original=JSON.stringify({...GAME_DATA.startingPlayer,name:'QA',inventory:[{id:'alchemy_009',quantity:1}],coins:33,level:2,faculty:'ignarius'})
localStorage.setItem(SAVE_KEY,original)
assert.ok(loadGame())
let g=GardenStore.read()
assert.ok(GardenStore.save(g,{id:'alchemy_009',claimId:'mint-1'}))
assert.ok(!GardenStore.save(g,{id:'alchemy_009',claimId:'mint-1'}))
assert.equal(GardenStore.stock('alchemy_009'),2)
const write=localStorage.setItem
localStorage.setItem=()=>{throw Error('quota')}
assert.equal(GardenStore.save(g,{id:'alchemy_009',claimId:'mint-2'}),false)
assert.equal(GardenStore.stock('alchemy_009'),2)
let api=openAlchemy().academy,db=Academy.fresh();db.revision=0;db.run=Academy.start(course[2]);db.run.consume='alchemy_009'
assert.equal(api.write(db),false);assert.equal(GardenStore.stock('alchemy_009'),2)
localStorage.setItem=write
assert.equal(api.write(db),1);assert.equal(api.write(db),false)
assert.ok(loadGame());assert.equal(GardenStore.stock('alchemy_009'),1)
assert.equal(player.coins,33);assert.equal(player.level,2)
assert.equal(player.alchemy.run.consume,undefined)
const ledger=JSON.parse(localStorage.getItem(SAVE_KEY));ledger.coins=37;write(SAVE_KEY,JSON.stringify(ledger))
assert.equal(GardenStore.save(g,{id:'alchemy_009',claimId:'mint-3'}),false)
assert.equal(JSON.parse(localStorage.getItem(SAVE_KEY)).coins,37)
console.log('PASS simulated older profile, quota rollback, duplicate pickup, stale write, reloaded inventory')
`,ctx)
let cache=fs.readFileSync('sw.js','utf8').split(/self[.]PACK=|const scope/)[0]
let paths=vm.runInNewContext(cache+'; GAME_FILES')
console.log('Cache resources',paths.length)
for(const f of paths)assert.ok(fs.statSync(f.split('?')[0]).size>0,f)
// Exercise the real workstation controls independently of the graphics renderer.
Object.assign(ctx,{performance,cancelAnimationFrame(){},requestAnimationFrame(){},addEventListener(){},removeEventListener(){},
 Path2D:class{lineTo(){} closePath(){}},hearthSound:()=>({close(){},unlock(){}}),art(){return {}},grindingArt:{}})
vm.runInContext(fs.readFileSync('lab/workshop.js','utf8'),ctx)
vm.runInContext(`
const controls={}
document.createElement=()=>({style:{},setAttribute(){}})
document.removeEventListener=()=>{}
const work={getContext:()=>({scale(){},translate(){}}),append(btn){controls[btn.textContent]=btn},after(){},setPointerCapture(){},getBoundingClientRect:()=>({left:0,top:0,width:400,height:320})}
document.getElementById=()=>work
for(const qty of [30,26]){
 const r=course[12],u=Academy.start(r),step=r.steps[0]
 assert.equal(step.op,'measure')
 let times=0
 workshop(r,step,u,()=>times++,()=>assert.fail())
 for(let i=0;i<qty;i++)controls['+1 мл'].onclick()
 controls['Відміряно'].onclick()
 assert.equal(times,1)
 if(qty===30)assert.equal(Academy.grade(u).score,100)
 else assert.ok(VerenClass.report(r,u).summary.includes('26'))
}
const grindR=course.find(r=>r.steps.some(s=>s.op==='grind')),grindRun=Academy.start(grindR)
grindRun.index=grindR.steps.findIndex(s=>s.op==='grind')
const endGrind=workshop(grindR,grindR.steps[grindRun.index],grindRun,()=>{},()=>{})
const pointer=(x,y)=>({clientX:x,clientY:y+42,isPrimary:true,pointerId:1})
work.onpointerdown(pointer(255,116));work.onpointermove(pointer(255,116));work.onpointermove(pointer(245,148));work.onpointermove(pointer(200,116))
assert.ok(VerenClass.report(grindR,grindRun).summary.includes('Помел'));endGrind()
console.log('PASS measure station exact and wrong dose, mortar path feedback')
`,ctx)
