const assert=require('node:assert/strict')
const fs=require('node:fs'),vm=require('node:vm')
const core=vm.runInNewContext(fs.readFileSync('greenhouse-escape-core.js','utf8')+';GreenhouseEscapeCore')
const dt=1/120
function jump(hold){const r=core.create();for(let i=0;i<10;i++)r.tick(dt,{});let top=r.s.p.y;for(let i=0;i<120;i++){r.tick(dt,{jump:i<hold});top=Math.min(top,r.s.p.y)}return 350-top}
assert.ok(jump(90)>jump(5)+45,'variable height')
const r=core.create(undefined,true)
let until=0,last=0;
for(let i=0;i<120*90&&!r.s.finished;i++){
 const p=r.s.p,t=r.s.time,g=p.ground;
 if(g&&g.x+g.w-p.x-p.w<45&&t>until+.1)until=t+.95
 const down=p.x>3220&&p.x<3490;
 r.tick(dt,{right:true,run:true,jump:t<until&&!down,down,attack:i%22===0})
 if(p.x<last-200)until=0;last=p.x
}
assert.equal(r.s.finished,true,'first chapter route')
assert.equal(r.s.deaths,0,'accessible route is traversable')
assert.ok(r.s.checkpoint.x>=4830)
const bounce=core.create(),p=bounce.s.p,m=bounce.s.level.platforms.find(o=>o.kind==='mushroom')
Object.assign(p,{x:m.x+15,y:m.y-65,vy:300,ground:null})
for(let i=0;i<10;i++)bounce.tick(dt,{})
assert.ok(p.vy<-500,'spring bounce without jump hold')
console.log('PASS variable jump, spring bounce, checkpoint and full first chapter')
