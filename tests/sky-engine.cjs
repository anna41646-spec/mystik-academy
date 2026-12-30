const assert=require('node:assert/strict')
const read=require('fs').readFileSync
const Race=Function(read('sky-magic.js','utf8')+'\n'+read('sky-engine.js','utf8')+'\nreturn SkyRace')()
const make=(config={},emit)=>new Race({seed:82,...config},emit)
{
 const a=make({mode:4}),b=make({mode:4})
 a.step(3.1,{boost:true})
 assert(a.me.stun)
 b.step(2.84);b.step(.24,{boost:true})
 assert(b.me.boost)
 b.step(2.2,{drift:true,x:.4});assert(b.me.drift>1.9)
 b.step(.08);assert(b.me.boost&&b.me.combo)
 b.step(3.34,{drift:true,x:-.6})
 assert(b.me.overheat)
 b.step(.5,{brake:true})
 assert(b.me.v<60)
}
{
 const a=make()
 const [m,q]=a.players
 a.players.slice(2).forEach((p,i)=>p.s=400+i*100)
 m.x=0;m.y=0;m.s=8;q.s=27;q.x=q.y=0
 a.contacts();assert(q.s-m.s>=22)
 m.s=q.s;m.y=-.83
 a.contacts();assert.equal(m.s,q.s)
 m.y=0;m.x=-.28
 a.contacts();assert(q.x-m.x>=.32)
}
{
 const a=make({mode:4}),p=a.me
 const o=a.objects.find(o=>o.kind==='shortcut')
 Object.assign(p,{x:o.x,y:o.y,s:o.s+.1,previous:o.s-.1})
 a.traverse(p);assert(p.shortcut>3)
 const b=make({mode:7})
 assert.equal(a.map(200).x,-b.map(200).x)
}
function run(level,mode,active=true,difficulty=0){
 const counts={}
 const race=make({level,mode,difficulty},(type,event)=>{
   if(!event.p?.id)counts[type]=(counts[type]||0)+1
 })
 const p=race.me
 for(let i=0;i<5000&&!race.done;i++){
   const input={}
   if(active&&race.t>0){
     let target
     for(const o of race.objects){
       if(!['ring','shortcut'].includes(o.kind)||o.s<=p.s+1||o.s>p.s+310)continue
       if(!target||target.s>o.s)target=o
     }
     if(target){
       input.x=Race.bound((target.x-p.x)*3.2)
       input.y=Race.bound((target.y-p.y)*3.2)
     }
     input.drift=(race.t%2.85)<2.06
     if(i%18===0)race.cast()
     if(i%15===0){race.use(0);race.use(1)}
   }
   race.step(.05,input)
   for(const q of race.players)assert(Number.isFinite(q.s)&&Math.abs(q.x)<=1&&Math.abs(q.y)<=1)
 }
 assert(race.done)
 assert.equal(counts.finish,1)
 assert.equal(race.results.length,race.players.length)
 assert.equal(race.results[race.place()-1].id,0)
 if(![1,2,5,6].includes(mode))assert.equal(p.laps,race.laps)
 const result=[level,mode,difficulty,active?'steer':'idle',race.place(),Math.round(race.t),p.score,counts.ring||0,counts.shortcut||0]
 console.log(result.join(' '))
 return result
}
console.log('Level Mode Difficulty Input Rank Time Gems Rings Cuts')
for(let i=0;i<10;i++)run(i,i)
for(const i of [0,5,9]){
 const idle=run(i,0,false),active=run(i,0,true)
 assert(active[5]<idle[5])
 run(i,0,true,4)
}
{
 const steady=make(),slow=make()
 for(let i=0;i<60*20;i++)steady.step(1/60)
 for(let i=0;i<24*20;i++)slow.step(1/24)
 assert.deepEqual(steady.players,slow.players)
}
