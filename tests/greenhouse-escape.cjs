const assert=require('node:assert/strict')
const fs=require('node:fs'),vm=require('node:vm')
const core=vm.runInNewContext(fs.readFileSync('greenhouse-escape-core.js','utf8')+';GreenhouseEscapeCore')
const dt=1/120
function jump(hold){const r=core.create();for(let i=0;i<10;i++)r.tick(dt,{});let top=r.s.p.y;for(let i=0;i<120;i++){r.tick(dt,{jump:i<hold});top=Math.min(top,r.s.p.y)}return 350-top}
assert.ok(jump(90)>jump(5)+30,'variable height')
assert.ok(jump(1)>=40&&jump(1)<65,'single tap is a short controllable jump')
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
assert.ok(wp.vx<-150,'wall lock protects initial launch');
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


const explorer=core.create(core.makeLevel(0)),ep=explorer.s.p;
for(let i=0;i<10;i++)explorer.tick(dt,{});
explorer.tick(dt,{jump:true});
for(let i=0;i<24;i++)explorer.tick(dt,{jump:true});
explorer.tick(dt,{});
explorer.tick(dt,{jump:true,jumpPress:true});
assert.ok(ep.airJump===0&&ep.vy<-400,'double jump adds upward impulse');
explorer.tick(dt,{dash:true,right:true});
assert.ok(ep.dashAir===0&&ep.vx>600,'air dash uses one charge');
assert.ok(ep.dashCooldown>0,'dash cooldown');
const cave=core.create(core.makeLevel(0)),cp=cave.s.p,fragile=cave.s.level.platforms.find(o=>o.kind==='fragile');
Object.assign(cp,{x:fragile.x+30,y:fragile.y-70,vy:200,ground:null,coyote:0});
cave.tick(dt,{down:true});for(let i=0;i<12;i++)cave.tick(dt,{});
assert.ok(fragile.broken,'downward impact breaks fragile floor');
const garden=core.create(core.makeLevel(0)),gpp=garden.s.p,rare=garden.s.level.collectibles.find(a=>a.kind==='plant'),seedItem=garden.s.level.collectibles.find(a=>a.kind==='seed'),planter=garden.s.level.interactives.find(a=>a.kind==='planter');
Object.assign(gpp,{x:rare.x-15,y:rare.y-30,vx:0,vy:0});garden.tick(dt,{});
assert.ok(garden.s.herbarium.includes(rare.id),'collectible unlocks herbarium');
Object.assign(gpp,{x:seedItem.x-15,y:seedItem.y-30,vx:0,vy:0});garden.tick(dt,{});
assert.ok(garden.s.inventory.includes(seedItem.id),'seed pickup');
Object.assign(gpp,{x:planter.x,y:planter.y,vx:0,vy:0,ground:null});garden.tick(dt,{attack:true});
assert.ok(planter.done&&!garden.s.inventory.includes(seedItem.id),'seed is planted once');
const bridge2=garden.s.level.platforms.find(o=>o.baseX===planter.targetX);
assert.ok(bridge2.active,'planting activates upper route');
const wind=core.create(core.makeLevel(0)),zone=wind.s.level.interactives.find(a=>a.kind==='wind');
Object.assign(wind.s.p,{x:zone.x+30,y:zone.y+100,vx:0,vy:0});
for(let i=0;i<24;i++)wind.tick(dt,{up:true});
assert.ok(wind.s.p.vy<0,'wind lifts hero');
console.log('PASS double jump, dash, fragile floor, herbarium, seed planting and wind');

const lab=()=>core.create(core.precisionLab(),true)
for(const air of [false,true]){
 const r=lab();for(let i=0;i<100;i++)r.tick(dt,{right:true,run:true})
 if(air){r.tick(dt,{right:true,run:true,jump:true});for(let i=0;i<8;i++)r.tick(dt,{right:true,run:true,jump:true})}
 const x=r.s.p.x;let n=0;while(Math.abs(r.s.p.vx)>.01&&n<60){r.tick(dt,{});n++}
 assert.ok(r.s.p.x-x<14&&n<=10,'precise '+(air?'air':'ground')+' stop')
}
const narrow=lab(),np=narrow.s.p,n=narrow.s.level.platforms.find(o=>o.w===56);
Object.assign(np,{x:n.x+11,y:n.y-125,vx:0,vy:130,ground:null,coyote:0});
for(let i=0;i<100;i++)narrow.tick(dt,{});
assert.ok(np.ground===n&&Math.abs(np.y+np.h-n.y)<.01,'narrow platform landing')
const rev=lab();for(let i=0;i<75;i++)rev.tick(dt,{right:true,run:true});for(let i=0;i<9;i++)rev.tick(dt,{left:true,run:true});
assert.ok(rev.s.p.vx<0,'quick reversal')
const dashStop=lab();for(let i=0;i<10;i++)dashStop.tick(dt,{});dashStop.tick(dt,{dash:true,right:true});for(let i=0;i<18;i++)dashStop.tick(dt,{});
const dashX=dashStop.s.p.x;for(let i=0;i<20;i++)dashStop.tick(dt,{});
assert.ok(dashStop.s.p.vx===0&&dashStop.s.p.x-dashX<40,'dash stops promptly')
console.log('PASS precision lab ground/air braking, narrow landing, reversal and dash stop')
