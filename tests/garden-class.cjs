const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const ctx=vm.createContext({window:{},structuredClone,URL,console})
const read=p=>fs.readFileSync(p,'utf8')
for(const p of ['alchemy-ingredients.js','lab/course.js','garden-store.js','garden-class.js'])vm.runInContext(read(p),ctx)
const text=read('garden-stations.js')
const lessons=vm.runInContext(text.slice(text.indexOf('const lessons='),text.indexOf('const stages='))+';lessons',ctx)
const game=ctx.window.GardenClass,store=ctx.window.GardenStore
ctx.player={inventory:[{id:'training_flower',quantity:7}],garden:{revision:1,plots:{training_flower:{stage:7}}},xp:34}
ctx.persistHero=()=>true
let frames=0
for(const [i,lesson] of lessons.entries()){
 const plant=vm.runInContext('Course.ingredients['+lesson[0]+']',ctx)
 let d=game.fresh()
 const render=()=>{
   const page=game.view({i,plant,lesson,tab:'nursery',garden:{botany:{[plant.id]:{run:d}}},button:t=>t})
   assert.doesNotMatch(page.stage+page.text+page.acts,/undefined|NaN/)
   assert.ok(page.stage&&page.heading);frames++
 }
 const play=(k,n,source)=>{game.move(d,i,k,n,lesson,source);render()}
 render()
 play('cut',6);assert.equal(d.errors,1);assert.equal(d.cut.length,0)
 for(const j of game.damaged[i])play('cut',j)
 assert.equal(d.phase,1)
 play('pot','?');assert.equal(d.phase,1)
 play('pot',lesson[2]);play('place',2,1);play('place',2,0);assert.equal(d.placed.length,1)
 play('place',0,2);play('place',1,0);assert.equal(d.phase,3)
 for(let j=0;j<3;j++)play('pack',j)
 assert.equal(d.phase,4)
 const db=store.read();db.botany??={};db.botany[plant.id]={run:d}
 assert.ok(store.save(db));d=store.read().botany[plant.id].run
 for(let j=0;j<=lesson[3];j+=10)play('water',10)
 play('check');assert.equal(d.phase,4)
 play('water',-10);play('check');play('light',lesson[4])
 play('answer',game.topics[i][4]);assert.equal(d.phase,6)
 play('answer',game.topics[i][3]);assert.equal(d.phase,7)
 assert.ok(game.score(d)<100)
}
assert.equal(ctx.player.xp,34);assert.equal(ctx.player.inventory[0].quantity,7)
assert.equal(ctx.player.garden.plots.training_flower.stage,7)
assert.equal(Object.keys(ctx.player.garden.botany).length,5)
console.log('PASS',frames,'states, five plants, mistakes, reload, unchanged crop, inventory and XP')

