const assert=require('node:assert/strict')
const fs=require('node:fs'),vm=require('node:vm')
const source=fs.readFileSync('cup.js','utf8')
const make=vm.runInNewContext('let seed=42;Math.random=()=>((seed=seed*16807%2147483647)/2147483647);'+source.replace('return {step,paint','return {objects,me,players,contacts,activate,items,missiles,pools,step,paint')+';createBroomCup')
const emptyKeys=new Set()
function fresh(level,finish=()=>{}){
 const slot={dataset:{},setAttribute(){},firstElementChild:{},getBoundingClientRect:()=>({left:300,top:750,width:66,height:66})}
 return make(Array(8).fill({width:1000,height:1000}),{}, {style:{}},{},{},true,finish,slot,level)
}
const context=new Proxy({canvas:{getBoundingClientRect:()=>({left:0,top:0,width:390,height:844})},createLinearGradient:()=>({addColorStop(){}})},{get:(o,k)=>k in o?o[k]:(()=>{}),set:(o,k,v)=>(o[k]=v,true)})
for(let level=0;level<10;level++){
 let result,drifts=0
 const r=fresh(level,(...a)=>result=a)
 for(let j=0;j<90*180&&!result;j++){
   const keys=new Set(['KeyA',j%180<90?'ArrowRight':'ArrowLeft'])
   if(j%900<700)keys.add('KeyD')
   r.step(1/90,keys)
   if(r.snapshot().charge>=.68){r.cast();drifts++}
   if(j%90===0){r.use();r.paint(context,390,844);r.paint(context,844,390)}
 }
 assert.ok(result,'race must finish: '+level)
 assert.equal(result[2].rankings.length,6)
 assert.ok(Number.isFinite(result[2].bestLap)&&drifts>=3)
 assert.ok(r.snapshot().players.every(p=>Number.isFinite(p.s)&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.crystals>=0&&p.crystals<=10))
 console.log('PASS course',level+1,'place',result[0],'seconds',result[1].toFixed(1),'drift boosts',drifts)
}
for(let id=1;id<=14;id++){
 const r=fresh(0);for(let i=0;i<320;i++)r.step(.01,emptyKeys)
 const p=r.me;Object.assign(p,{s:1000,x:0,y:0,item:id,crystals:10})
 for(const q of r.players.slice(1))Object.assign(q,{s:1080+q.id*25,x:0,y:0,shield:0,immune:0})
 r.activate(p);assert.equal(p.item,0,'item is consumed '+id)
 if([1,10].includes(id))assert.ok(p.shield>0)
 if([2,5,6,12].includes(id))assert.equal(r.pools.at(-1).item,id)
 if([3,4,9,11].includes(id))assert.equal(r.missiles.at(-1).item,id)
 if(id===7||id===10)assert.ok(p.turbo>0)
 if(id===8)assert.ok(r.players.slice(1).every(q=>q.clock>0))
 if(id===13)assert.ok(r.players.some(q=>q.stun>0)||r.missiles.length>0)
 if(id===14)assert.ok(p.dash>0)
 console.log('PASS item activation',id)
}
