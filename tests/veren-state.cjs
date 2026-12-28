const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict')
const scope=vm.createContext({window:{},document:{currentScript:{src:'https://academy.test/lab/materials.js'}},URL,console,assert})
for(const file of ['alchemy-ingredients','lab/course','lab/engine','lab/materials','lab/hearth','lab/teaching','lab/veren'])
 vm.runInContext(fs.readFileSync(file+'.js','utf8'),scope,{filename:file})
const ui=fs.readFileSync('lab/ui.js','utf8')
vm.runInContext('const A=Academy;'+ui.slice(ui.indexOf('function guide('),ui.indexOf('function seminar(')),scope)
vm.runInContext(`
const db=Academy.fresh()
let total=0
for(const r of Course.recipes){
 const frames=Masterclass.sequence(r),p=VerenClass.plan(r)
 assert.ok(p.choices.includes(p.ans),r.id)
 assert.equal(frames.length,r.steps.length)
 assert.equal(frames.at(-1).color,r.color,r.id)
 assert.equal(frames.at(-1).volume,50)
 assert.equal(frames.at(-1).spent.length,r.parts.length)
 for(const line of Masterclass.notes(r,guide))assert.doesNotMatch(line,/undefined|NaN/,r.id+' '+line)
 total+=frames.length
 const run=Academy.start(r,true);db.run=run;run.index=r.steps.length
 assert.equal(Academy.complete(db,r,run).first,false)
 assert.equal(db.xp,0);assert.deepEqual(Object.keys(db.bag),[])
}
for(let i=0;i<2;i++){
 const r=Course.recipes[0],run=Academy.start(r)
 db.run=run;run.index=r.steps.length
 assert.equal(Academy.complete(db,r,run).first,i===0);assert.equal(db.xp,r.xp)
}
console.log(Course.recipes.length,'recipes,',total,'steps, no training rewards, no duplicate XP')
`,scope)
