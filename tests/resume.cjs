const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict')
const text=path=>fs.readFileSync(path,'utf8')
const db=new Map(),elements={},events={}
let blocked=false,consent=false
const el=id=>elements[id]??={classList:{add(){},remove(){}},addEventListener(t,fn){this[t]=fn}}
const context=vm.createContext({structuredClone,Image:class {},window:{addEventListener(t,fn){events[t]=fn}},
 document:{getElementById:el,querySelectorAll:()=>[],addEventListener(){},createElement:()=>({style:{}}),body:{append(){}}},
 alert(){},confirm:()=>consent,GAME_DATA:{settings:{},locations:[],items:{},startingPlayer:{inventory:[]}},Course:{ingredients:{},recipes:[]},
 localStorage:{getItem(k){if(blocked)throw Error();return db.get(k)??null},setItem(k,v){if(blocked)throw Error();db.set(k,v)}}})
const run=s=>vm.runInContext(s,context)
run(text('game.js'))
run('initializeGame()')
const key=run('SAVE_KEY'),backup=run('previousKey')
const hero=JSON.stringify({name:'Лея',xp:20,inventory:[{id:'flower',quantity:7}]})
el('continue-game').click()
assert.match(el('save-status').textContent,/немає збереження/)
assert.equal(db.size,0)
blocked=true;events.pageshow();assert.ok(el('new-game').disabled)
blocked=false;db.set(key,hero);events.storage({key})
assert.equal(el('new-game').disabled,false)
assert.ok(run('loadGame()'));assert.equal(run('player.inventory[0].quantity'),7)
run('player.xp++;saveGame()');assert.equal(db.get(backup),hero)
db.set(key,'{broken');events.pageshow()
assert.ok(el('new-game').disabled);assert.equal(run('loadGame()'),false)
assert.equal(db.get(key),'{broken')
consent=true;assert.ok(run('loadGame()'));assert.equal(db.get(key),hero)
assert.equal(db.get(key+'_unreadable'),'{broken')
db.delete(key);assert.ok(run('loadGame()'));assert.equal(db.get(key),hero)
el('new-game').click();db.set(key,hero+' ');el('hero-name').value='Аня'
run('createPlayer()');assert.equal(db.get(key),hero+' ')
const html=text('index.html'),sw=text('sw.js')
assert.doesNotMatch(html.match(/<button id="continue-game"[^>]*>/)[0],/hidden|disabled/)
assert.ok(html.includes('mystic-academy-'+sw.match(/CACHE_PREFIX \+ "([^"]+)"/)[1]))
for(const src of ['game.js','garden-stations.css'])assert.ok(sw.includes(html.match(new RegExp(src+'[?]v=[a-z0-9]+'))[0]))
assert.match(text('garden-stations.css'),/\.gs-frame\{display:grid;grid-template-columns:minmax\(0,1fr\)/)
console.log('PASS menu, blocked/missing store, legacy save, backup, conflict, cache versions, grid rule')
