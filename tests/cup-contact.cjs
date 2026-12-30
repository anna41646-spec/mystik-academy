const assert=require('node:assert/strict')
const code=require('node:fs').readFileSync('cup.js','utf8')
const make=require('node:vm').runInNewContext(code.replace('return {step,paint','return {players,contacts,get prize(){return prize},step,paint')+';createBroomCup')
const race=make([],null,null,null,null,false,()=>{})
const keys=new Set()
for(let i=0;i<301;i++)race.step(.01,keys)
const [me,rival]=race.players
for(const p of race.players)Object.assign(p,{s:1000+p.id*120,x:0,y:0})
rival.s=1020
race.contacts()
assert(me.s<=997)
me.y=-.7
me.s=1019
race.contacts()
assert.equal(me.s,1019)
me.y=0;me.x=-.5
race.move(.48)
assert(me.x<rival.x&&rival.x-me.x>=.36)
assert(rival.x>.4)
me.s=1025;me.x=rival.x
race.contacts()
assert(rival.s<=1002)
me.s=298;me.x=0;me.y=0
race.step(.01,keys)
assert.equal(race.prize.item,me.item)
assert(me.item>0)
for(let i=0;i<90;i++)race.step(.01,keys)
assert(!race.prize&&me.item>0)
console.log('PASS')
