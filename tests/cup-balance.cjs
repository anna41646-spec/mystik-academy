const assert=require('node:assert/strict')
const make=require('node:vm').runInNewContext(require('fs').readFileSync('cup.js','utf8')+';createBroomCup')
function race(steer){
 let result
 const cup=make([],null,null,null,null,true,(place,time)=>{result={place,time}})
 const keys=new Set()
 for(let i=0;i<9500&&!result;i++){
   if(steer){
     if(i%150===0)cup.cast()
     if(i%250===0)cup.move(i%500?.25:-.25)
   }
   cup.step(.01,keys)
 }
 return result
}
const idle=race(false),active=race(true)
console.log({idle,active})
assert(idle.place>1&&active.place===1&&active.time<idle.time)
