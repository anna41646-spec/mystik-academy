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
// Exercise every authored page against isolated DOM and renderer doubles.
vm.runInContext(`
const noop=()=>{}
let stepFrame
class Element{
 constructor(){this.parentNode={};this.style={setProperty:noop};this.children=[];this.items={};this.classList={add:noop,toggle:noop};this.options=[]}
 add(x){this.options.push(x)}
 querySelector(k){return this.items[k]??=new Element()}
 get firstChild(){return this.querySelector('first')}
 get lastChild(){return this.children.at(-1)}
 getContext(){return new Proxy({},{get:()=>noop})}
 addEventListener(){}
 setAttribute(){}
 removeAttribute(){}
 append(...v){this.children.push(...v)}
 replaceChildren(){this.children=[]}
 cloneNode(){return new Element()}
 animate(){return {finished:Promise.resolve()}}
 remove(){}
}
const Option=class {constructor(title){this.title=title}},Image=Element
document.createElement=()=>new Element()
const requestAnimationFrame=f=>{stepFrame=f},cancelAnimationFrame=noop,matchMedia=()=>({matches:false})
const bottleNames={Куля:'round',Ромб:'diamond',Крапля:'tear'}
window.mountIgnarionCauldron=()=>({reset:noop,move:noop,drop:noop,end:noop,destroy:noop,ready:{then:f=>f()}})
const btn=(label,fn,cls,target)=>{const b=new Element();b.onclick=fn;b.textContent=label;target.append(b);return b}
let pageCount=0
for(const r of Course.recipes){
 const root=new Element(),db=Academy.fresh()
 const stop=Masterclass.show({r,root,db,btn,guide,save:noop,learned:noop,work:noop,short:noop,link:{instructor:{teach:'ok'},studentName:'Аня'}})
 const view=root.lastChild,select=view.querySelector('select')
 view.querySelector('.settings select').value=1
 assert.equal(select.options.length,r.parts.length+r.steps.length+4)
 for(let i=0;i<select.options.length;i++){
   select.value=i;select.onchange()
   assert.equal(db.verenPage.index,i)
   assert.doesNotMatch(view.querySelector('.speech p').textContent,/undefined|NaN/)
   for(let j=0;j<68;j++)stepFrame(++pageCount*90)
 }
 assert.equal(db.run,null);assert.equal(db.xp,0);assert.equal(Object.keys(db.bag).length,0)
 stop()
}
console.log(pageCount/68,'pages traversed with simulated DOM')
`,scope)
