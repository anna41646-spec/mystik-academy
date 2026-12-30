const assert=require('node:assert/strict')
const source=require('fs').readFileSync('cup.js','utf8')
const make=require('node:vm').runInNewContext('let seed=42;Math.random=()=>((seed=seed*16807%2147483647)/2147483647);'+source.replace('return {step,paint','return {objects,me,players,step,paint')+';createBroomCup')
function race(level,steer){
 let result
 const cup=make([],null,null,null,null,true,(place,time)=>{result={place,time}},null,level)
 assert.equal(cup.players.length,6)
 const keys=new Set()
 for(let i=0;i<20000&&!result;i++){
   if(steer){
     const goal=cup.objects.find(o=>o.kind==='ring'&&o.s>cup.me.s)
     const delta=x=>Math.min(.006,Math.max(-.006,x/4))
     if(goal)cup.move(delta(goal.x-cup.me.x),delta(goal.y-cup.me.y))
     if(i%140===0)cup.cast()
     if(i%80===0)cup.use()
   }
   cup.step(.01,keys)
 }
 assert(result)
 return result
}
for(let i=0;i<10;i++){
 const idle=race(i,false),active=race(i,true)
 console.log(i,idle,active)
 assert(idle.place>1&&active.place===1&&active.time<idle.time)
}
