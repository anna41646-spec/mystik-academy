const assert=require('node:assert/strict')
const fs=require('node:fs'),vm=require('node:vm')
const core=vm.runInNewContext(fs.readFileSync('greenhouse-escape-core.js','utf8')+';GreenhouseEscapeCore')
const dt=1/120
function jump(hold){const r=core.create();for(let i=0;i<10;i++)r.tick(dt,{});let top=r.s.p.y;for(let i=0;i<120;i++){r.tick(dt,{jump:i<hold});top=Math.min(top,r.s.p.y)}return 350-top}
assert.ok(jump(90)>jump(5)+30,'variable height')
assert.ok(jump(1)>=90,'a single tap produces a useful jump')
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


const lift=core.create(),mover=lift.s.level.platforms.find(o=>o.ampY);
Object.assign(lift.s.p,{x:mover.x+30,y:mover.y-60,ground:mover});
const dx=lift.s.p.x-mover.x;
for(let i=0;i<30;i++)lift.tick(dt,{});
assert.ok(Math.abs(lift.s.p.x-mover.x-dx)<.1,'moving platform carries horizontally');
assert.ok(Math.abs(lift.s.p.y+60-mover.y)<.1,'moving platform carries vertically');
const wall=core.create(),wp=wall.s.p;
Object.assign(wp,{x:3278,y:303,vx:245,vy:40,ground:null,coyote:0});
for(let i=0;i<8;i++)wall.tick(dt,{right:true});
assert.ok(wp.wallGrace>0,'wall contact');
wall.tick(dt,{right:true,jump:true});
assert.ok(wp.vx<-200&&wp.vy<-400,'wall jump pushes away');
for(let i=0;i<8;i++)wall.tick(dt,{right:true,jump:true});
assert.ok(wp.vx<-200,'wall lock protects launch');
const grow=core.create(),gp=grow.s.p,seed=grow.s.level.plants.find(o=>o.kind==='growth'),bridge=grow.s.level.platforms.find(o=>o.kind==='growth');
Object.assign(gp,{x:seed.x-45,y:350,face:1});
grow.tick(dt,{attack:true});
for(let i=0;i<90;i++)grow.tick(dt,{});
assert.ok(bridge.active&&bridge.growth===1,'growth magic opens actual bridge');
const leaf=core.create(),lp=leaf.s.p,flex=leaf.s.level.platforms.find(o=>o.flex);
Object.assign(lp,{x:flex.x+10,y:flex.y-60,ground:flex});
for(let i=0;i<40;i++)leaf.tick(dt,{});
assert.ok(flex.y>flex.baseY+5&&lp.ground===flex,'weight bends leaf while supporting hero');
const glide=core.create(),gl=glide.s.p;
Object.assign(gl,{x:700,y:120,vy:250,ground:null});
glide.tick(dt,{jump:true});
assert.ok(gl.gliding&&gl.vy<=core.cfg.glide,'glide clamps descent');
glide.tick(dt,{});
assert.equal(gl.gliding,false,'release stops glide');
console.log('PASS carry x/y, wall launch, growth bridge, flex leaf and glide release');


for(let id=0;id<core.chapters.length;id++){
 const run=core.create(core.makeLevel(id),true);let until=0,last=0;
 for(let i=0;i<120*90&&!run.s.finished;i++){
   const p=run.s.p,t=run.s.time,g=p.ground,gate=run.s.level.gates?.[run.s.phase];
   const wantGate=gate&&gate.y<340&&p.x>gate.x-170&&p.x<gate.x+55;
   const gap=g&&g.x+g.w-p.x-p.w<45;
   if(g&&(gap||wantGate)&&t>until+.1)until=t+.95;
   const down=id===0?p.x>3220&&p.x<3490:run.s.level.platforms.some(o=>o.solid&&o.y+o.h<378&&o.x-p.x<90&&o.x+o.w>p.x);
   const right=!(gate&&p.x>gate.x-10&&p.x<gate.x+55&&!gate.done&&gate.y<340);
   run.tick(dt,{right,run:true,jump:t<until&&!down,down,attack:i%32===0});
   if(p.x<last-200)until=0;last=p.x;
 }
 assert.equal(run.s.finished,true,'chapter '+(id+1)+' route');
 assert.ok(run.s.deaths<=(id===8?3:0),'chapter '+(id+1)+' accessible route');
 assert.equal(run.s.phase,run.s.level.gates?.length||0,'all finale gates');
 console.log('PASS chapter '+(id+1)+' / '+run.s.time.toFixed(2)+'s');
}

const rescue=core.create(),cage=rescue.s.level.spirits.find(a=>!a.secret);
Object.assign(rescue.s.p,{x:cage.x-15,y:cage.y-30,vx:0,vy:0});
rescue.tick(dt,{});
assert.ok(cage.got&&rescue.s.spirits===1&&!rescue.s.p.attack,'contact rescues without magic');
rescue.tick(dt,{});
assert.equal(rescue.s.spirits,1,'cage counted once');
