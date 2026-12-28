// Exercise generated buttons in a disposable, headless station, with a controlled clock.
const vm=require('vm'),fs=require('fs'),assert=require('assert/strict')
process.chdir(require('path').join(__dirname,'..','dist'))
const completed=process.argv.includes('--completed')
let now=0,data=completed?{knowledge:3,selected:'training_flower',order:'active'}:{},claims=new Set()
function box(){return {setAttribute(){},showModal(){},querySelector(s){return s.startsWith('footer')?{}:null},querySelectorAll(){return []},contains(){return true}}}
const g={window:null,console,structuredClone,document:{createElement:box,querySelector(){},body:{append(){}},addEventListener(){}},GardenStore:{now:()=>now,stock:()=>0,read:()=>structuredClone(data),save(d,reward){if(reward){assert(!claims.has(reward.claimId));claims.add(reward.claimId)}data=d;return true}},setInterval(){},clearInterval(){}}
g.window=g
vm.createContext(g)
for(const f of ['alchemy-ingredients.js','lab/course.js','garden-stations.js']){
 let src=fs.readFileSync(f,'utf8').replace('box.showModal();clock();return box','box.showModal();clock();Object.assign(box,{fieldwork,lessons,plot,clock,select,go});return box')
 vm.runInContext(src,g)
}
const d=g.openGardenStation(completed?'teacher':'seed')
if(completed){
  assert(d.innerHTML.includes('Почати урок'))
  assert(d.innerHTML.includes('Місячна квітка'))
  hit('Усний залік')
  assert(d.innerHTML.includes('Залік складено'))
  hit('До уроків')
  assert(d.innerHTML.includes('Почати урок'))
}
function hit(name){
 const buttons=Array.from(d.innerHTML.matchAll(/<button [^>]+>/g),m=>[m[0],d.innerHTML.slice(m.index+m[0].length).split('</button>')[0]])
 const b=buttons.find(([t,label])=>name?label===name:t.includes('class="primary"'))
 assert(b,'No '+name+' for '+d.plot().stage)
 const target={dataset:{gs:b[0].match(/data-gs="(\d+)"/)[1]}}
 d.onclick({target:{closest:()=>target}})
}
for(let i=0;i<5;i++){
 d.select(i);d.go('teacher')
 hit('Почати урок');hit('Запитання професорки')
 hit(d.fieldwork[i][3]);assert(d.innerHTML.includes('Твій хід'))
 hit(d.fieldwork[i][2]);hit('Веди мене до столу')
 assert(d.innerHTML.includes('Зразок для посіву'))
 const row=d.lessons[i]
 for(let s=0;s<18;s++){
   assert.equal(d.plot().stage,s)
   if(s===8||s===11){now+=d.plot().duration-1;d.clock();assert.equal(d.plot().stage,s);now++;d.clock();continue}
   if(s===7)for(let k=0;k<row[3];k+=10)hit('Вода +10%')
   hit(({1:row[2],9:row[4],12:'Пагін 2',15:row[9]})[s])
 }
 assert.equal(d.plot().stage,18)
}
assert.equal(claims.size,5)
console.log('PASS five plants, 90 transitions, ten timed growth boundaries, five harvests')
if(completed){
  assert.equal(data.knowledge,3)
  assert.equal(data.order,'ready')
  assert.equal(Object.keys(data.taught).length,5)
  console.log('PASS existing 3 of 3, active order, five lessons, flower harvest ready')
}
