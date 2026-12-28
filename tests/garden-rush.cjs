const assert=require('node:assert/strict')
global.window={}
require('../garden-rush.js')
const {levels,advance,cut,round,tip}=window.GardenRush
function simulate(level,delay,mode='both',seed=11){
 const s=round(level)
 const rng=()=>((seed=seed*16807%2147483647)/2147483647)
 s.status='play'
 let next=delay
 while(s.status==='play'){
   advance(s,.025,rng)
   if(s.time>=next){
     next+=delay
     const root=s.roots.reduce((a,b)=>a.length>b.length?a:b)
     const leaf=s.leaves.reduce((a,b)=>a.age>b.age?a:b)
     if(mode!=='leaves'&&root.length>=.51&&(!leaf.age||mode==='roots'||root.length>.73))cut(s,'roots',s.roots.indexOf(root))
     else if(mode!=='roots'&&leaf.age)cut(s,'leaves',s.leaves.indexOf(leaf))
   }
 }
 return s
}
for(let i=0;i<levels.length;i++){
 const s=round(i);advance(s,600);assert.equal(s.time,0)
 s.status='play';advance(s,2.1,()=>.4);assert.equal(s.leaves.filter(l=>l.age).length,1)
 const j=s.leaves.findIndex(l=>l.age)
 assert.ok(cut(s,'leaves',j));assert.ok(!cut(s,'leaves',j))
 s.status='pause';const before=JSON.stringify(s);advance(s,200);assert.equal(JSON.stringify(s),before)
 assert.equal(simulate(i,.25,'leaves').status,'wall')
 assert.equal(simulate(i,.25,'roots').status,'wilt')
 const times=[1.55,1.05,.86,.63,.49]
 const runs=Array.from({length:50},(_,seed)=>simulate(i,times[i],'both',seed+1))
 const wins=runs.filter(s=>s.status==='won')
 console.log(i+1,times[i],wins.length,'/50',runs[0].cuts)
 assert.equal(wins.length,50)
 assert.ok(wins.every(r=>r.time===r.duration))
 for(let n=0;n<s.roots.length;n++){
   s.roots[n].length=1;const [x,y]=tip(s,n)
   assert.ok(y===469||Math.abs(x-210)===133)
 }
}
