const assert=require('node:assert/strict')
const read=require('fs').readFileSync
const [Race,Magic]=Function(read('sky-magic.js','utf8')+'\n'+read('sky-engine.js','utf8')+'\nreturn [SkyRace,SkyMagic]')()
const unlocked=Magic.lessons({elemental:{scores:{4:70,7:70,16:70,17:70,18:70,20:70}}})
assert.deepEqual(unlocked,[16,17,18,19,20,21])
assert.deepEqual(Magic.lessons({elemental:{scores:{4:69,16:100}}}),[20])
assert.deepEqual(Magic.lessons({}),[])
const icons=new Set()
function arena(mode=0,lessons=unlocked){
 const events=[]
 const race=new Race({mode,lessons,seed:103},(type,event)=>events.push({type,...event}))
 race.t=1
 const [p,q,h]=race.players
 for(const a of race.players)Object.assign(a,{s:20+a.id*24,x:0,y:0,aiWait:999})
 const step=time=>{for(let i=0;i<Math.round(time*100);i++){race.t+=.01;race.magic.step(.01)}}
 return {race,p,q,h,magic:race.magic,events,step}
}
for(let id=1;id<=21;id++){
 const {p,q,h,magic,events,step}=arena()
 assert(Magic.names[id]&&Magic.colors[id]&&Magic.describe[id])
 icons.add(Magic.icon(id))
 q.slots[0]=6
 if(id<16){
   p.slots[1]=id
   assert(magic.use(p,1))
 }else{
   const [a,b]=Magic.recipes[id]
   p.slots=[Magic.elements.indexOf(b),Magic.elements.indexOf(a)]
   assert.equal(magic.combo(p),id)
   assert(magic.combine(p))
 }
 assert(p.slots.every(i=>i===0))
 assert(events.some(e=>e.type==='cast'&&e.spell===id))
 if([6,7,17,19].includes(id))q.s=p.s-8
 step(.01)
 if([1,2,3,11,13,14,18,20].includes(id)){
   assert.equal(magic.incoming(q)?.spell,id)
   step(1.37)
 }
 switch(id){
   case 1:assert(q.stun);break
   case 2:assert(q.frog>2.8);break
   case 3:case 17:assert(q.frozen);break
   case 4:assert(q.vx&&q.vy&&h.vx);break
   case 5:assert.equal(p.shield,2);break
   case 6:case 7:case 19:assert(q.slow);break
   case 8:assert(p.invisible&&!magic.targets(q).includes(p));break
   case 9:assert(p.magnet);break
   case 10:assert(p.fire&&p.boost);break
   case 11:assert.equal(p.slots[0],6);assert.equal(q.slots[0],0);break
   case 12:assert(q.vx&&!q.vy);break
   case 13:assert(q.slow&&h.slow);break
   case 14:assert(q.bats);break
   case 15:assert(p.reflect);break
   case 16:assert(q.vx&&q.stun);break
   case 18:
     assert(q.stun);assert.equal(magic.incoming(h).from,q.s);step(.68)
     assert(h.stun);break
   case 20:assert(q.stun);step(.2);assert(h.stun);break
   case 21:p.boost=0;step(2.4);assert(p.boost);break
 }
}
assert.equal(icons.size,21)
{
 const {p,magic}=arena(0,[])
 p.slots=[7,10]
 assert.equal(magic.combo(p,true),21)
 assert(!magic.combine(p))
 assert.deepEqual(p.slots,[7,10])
}
for(const counter of ['shield','reflect','dodge','wand','invisible']){
 const {p,q,magic,step}=arena()
 p.slots=[1,0];magic.use(p)
 step(.92)
 if(counter==='dodge')q.x=1
 else if(counter==='wand')magic.cast(q)
 else q[counter]=2
 step(.5)
 assert(!q.stun)
 if(counter==='shield')assert.equal(q.shield,1)
 if(counter==='reflect'){step(1.02);assert(p.stun)}
}
{
 const {p,q,magic,step,race}=arena(2)
 p.gems=10
 assert(magic.hit(p,q,1))
 assert.equal(p.gems,7)
 assert.equal(p.hp,4)
 assert(!magic.hit(p,q,1))
 assert.equal(p.hp,4)
 const before=q.gems
 q.s=p.s
 step(.01)
 assert(q.gems>before)
 step(7)
 assert(!race.objects.some(o=>o.kind==='crystal'&&o.owner))
}
{
 const {p,q,magic,step,race}=arena()
 const bag=race.objects.find(o=>o.kind==='bag')
 for(const v of [p,q])Object.assign(v,{s:bag.s,x:bag.x,y:bag.y})
 step(.02)
 assert(p.slots[0]&&!q.slots[0]&&bag.used)
 step(3.2)
 assert(q.slots[0]&&!p.slots[1])
 const crystal=race.objects.find(o=>o.kind==='crystal'&&!o.used)
 p.s=crystal.s-55;p.x=crystal.x;p.y=crystal.y
 magic.pickup(p,crystal);assert(!crystal.used)
 p.magnet=1;magic.pickup(p,crystal)
 assert(crystal.used&&p.gems)
}
{
 const {p,q,h,magic,step}=arena()
 p.slots=[1,2];q.shield=2
 magic.combine(p);step(1.2)
 assert.equal(q.shield,1);assert(!magic.incoming(h))
 step(1);assert(!magic.hit(q,p,1));assert.equal(q.shield,0)
 step(1);assert(magic.hit(q,p,1));assert(q.stun)
}
{
 const {p,magic,step}=arena()
 p.slots=[9,9];magic.use(p);assert.equal(p.magnet,6)
 p.gems=10;magic.use(p,1);assert.equal(p.magnet,7.5)
 step(7.6);assert(!p.magnet)
}
{
 const {p,q,magic,race}=arena()
 let leader=0,trailer=0
 const offensive=new Set([1,2,3,4,10,13])
 q.s=900
 for(let i=0;i<2000;i++){
   leader+=Number(offensive.has(magic.reward(q)))
   trailer+=Number(offensive.has(magic.reward(p)))
 }
 assert(trailer>leader*2)
}
console.log('PASS 15 spells, 6 lesson recipes, 21 icons, defense/evade/reflect, drops, shared bags and respawn')
