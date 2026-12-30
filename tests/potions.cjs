// Run from the repository root with node tests/potions.cjs. No player data or network access.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const ctx=vm.createContext({window:{}})
for(const path of ['alchemy-ingredients','lab/course','lab/engine','lab/teaching'])vm.runInContext(fs.readFileSync(path+'.js','utf8'),ctx)
const {A,R,V}=vm.runInContext('({A:Academy,R:Course.recipes,V:VerenClass})',ctx)
let d=A.fresh(),ops=new Set(),awards=[0,0,0]
const wallet=()=>[d.xp,d.coins,d.points]
function simulate(r,practice=false,mode='ok'){
 const run=d.run=A.start(r,practice)
 for(const [i,s] of r.steps.entries()){
  assert.equal(run.index,i)
  if(s.op==='add'&&run.remaining==null)run.remaining=run.brewLimit
  ops.add(s.op)
  if(mode==='spoil')A.penalize(run,'order',1,'Помилка')
  run.index++
 }
 if(mode==='spoil')run.spoiled='Три помилки'
 if(mode==='timeout')run.remaining=0
 if(mode==='penalty')A.penalize(run,'pour',1,'Інший флакон')
 const outcome=A.complete(d,r,run)
 assert.throws(()=>A.complete(d,r,run))
 return outcome
}
function theory(l,wrong=false){
 const t=A.theory(d,l)
 for(const q of t.questions){
   assert.ok(q.choices.includes(q.answer))
   assert.equal(q.choices.length,new Set(q.choices).size)
   assert.ok(!JSON.stringify(q).includes('undefined'))
   t.answers.push(q.choices.find(v=>wrong?v!==q.answer:v===q.answer))
 }
 const a=A.assess(d,l,t)
 assert.throws(()=>A.assess(d,l,t))
 return a
}
for(let l=1;l<=10;l++){
 const set=R.filter(r=>r.level===l),exam=set.at(-1)
 assert.equal(set.length,6);assert.ok(exam.exam)
 assert.throws(()=>A.theory(d,l))
 for(const r of set){
  assert.equal(A.guided(r),R.indexOf(r)<3)
  const plan=V.plan(r)
  assert.ok(plan.choices.includes(plan.ans),r.name+' '+plan.ans)
  assert.equal(r.steps.at(-1).op,'pour')
  const adds=r.steps.filter(s=>s.op==='add')
  assert.equal(adds.length,r.parts.length)
  assert.equal(r.parts[adds.at(-1).j],r.parts.at(-1))
  assert.equal(r.steps.filter(s=>s.op==='heat').at(-1).range[0],r.range[0])
  assert.equal(r.steps.filter(s=>s.op==='heat').at(-1).duration,r.duration)
  assert.equal(r.steps.find(s=>s.op==='stir').dir,r.dir)
  assert.equal(r.steps.find(s=>s.op==='stir').turns,r.turns)
  const old=JSON.stringify(d)
  simulate(r,true)
  assert.equal(JSON.stringify(d),old)
  if(r.exam){
   assert.ok(!A.open(d,r));assert.ok(A.eligible(d,l))
   assert.ok(!theory(l,true).pass);assert.ok(!A.open(d,r))
   assert.ok(theory(l).first);assert.ok(!theory(l).first)
   awards[0]+=5*l;awards[2]+=l
   if(l>=7){assert.equal(A.start(r).brewLimit,300-l*10);assert.ok(!simulate(r,false,'timeout').passed)}
  }
  assert.ok(A.open(d,r))
  const bag=JSON.stringify(d.bag)
  assert.ok(!simulate(r,false,'spoil').passed)
  assert.equal(JSON.stringify(d.bag),bag)
  assert.deepEqual(wallet(),awards)
  const a=simulate(r,false,'penalty')
  assert.ok(a.first&&a.passed&&a.score<100)
  awards=awards.map((v,k)=>v+[r.xp,r.coins,r.points][k])
  const b=simulate(r)
  assert.ok(b.passed&&!b.first&&b.score===100)
  assert.deepEqual(wallet(),awards)
  d=JSON.parse(JSON.stringify(d))
  assert.equal(d.best[r.id],100)
 }
 assert.equal(d.certificates[l].score,100)
}
assert.equal(ops.size,13)
console.log('Simulated course',R.length,'certificates',Object.keys(d.certificates).length,'awards',wallet(),'operations',...ops)
