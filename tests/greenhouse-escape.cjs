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


for(const id of [0,10]){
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

function authoredPilot(id){
 const r=core.create(core.makeLevel(id),true),L=r.s.level;let k=0,lastBounce=-1,hold=false,wait=0,lastProgress=0;
 for(let i=0;i<120*180&&!r.s.finished;i++){
   const p=r.s.p,o=L.platforms[L.route[k]],cx=p.x+p.w/2,tx=o.x+o.w/2;
   if((p.ground===o&&Math.abs(cx-tx)<18)||(o.kind==='mushroom'&&o.bounceAt>lastBounce&&Math.abs(cx-tx)<o.w/2+20)){
     if(o.kind==='mushroom')lastBounce=o.bounceAt;
     if(k<L.route.length-1){k++;hold=false;wait=2;lastProgress=i;}
   }
   const target=L.platforms[L.route[k]],dx=target.x+target.w/2-cx,same=p.ground===target,move=Math.min(1,Math.max(.22,Math.abs(dx)/40)),right=dx>8,left=dx<-8;
   if(wait>0){wait--;hold=false}else if(!same&&p.ground)hold=true;
   if(same)hold=false;
   const jumpPress=!same&&!p.ground&&p.airJump&&p.vy>-30&&p.y+p.h>target.y+20&&p.jumpAge>.15;
   r.tick(dt,{left,right,move,run:Math.abs(dx)>75,jump:hold||jumpPress,jumpPress,attack:i%25===0});
   if(i-lastProgress>120*18)break;
 }
 return r;
}
for(let id=1;id<=8;id++){
 const r=authoredPilot(id);
 assert.equal(r.s.finished,true,'authored level '+(id+1));
 assert.equal(r.s.deaths,0,'authored level '+(id+1)+' without respawn');
 if(id===2)assert.ok(r.s.inventory.includes('rootSeal'),'mandatory reverse-route seal collected');
 if(id===4)assert.ok(r.s.p.y<-750,'tower reaches actual upper summit');
 if(id===8)assert.ok(r.s.level.platforms.some(o=>o.broken),'chasing roots destroy bridge');
 console.log('PASS distinct chapter '+(id+1)+' / '+r.s.time.toFixed(2)+'s');
}
const arena=core.create(core.makeLevel(9),true);
const route=[{id:0,x:200,phase:1},{id:0,x:1040},{id:3,x:1040},{id:4,x:1030,phase:2},{id:5,x:720},{id:6,x:415,phase:3},{id:5,x:720},{id:4,x:1030},{id:0,x:1430,phase:4},{id:0,x:795,phase:5},{id:0,x:1570}];let ak=0,ahold=false,awaitFrames=0,aprogress=0;
for(let i=0;i<120*180&&!arena.s.finished;i++){
 const p=arena.s.p,t=route[ak],o=arena.s.level.platforms[t.id],cx=p.x+p.w/2;
 if(p.ground===o&&Math.abs(cx-t.x)<20&&(!t.phase||arena.s.phase>=t.phase)&&ak<route.length-1){ak++;ahold=false;awaitFrames=2;aprogress=i;}
 const target=route[ak],dest=arena.s.level.platforms[target.id],dx=target.x-cx,same=p.ground===dest,move=Math.min(1,Math.max(.22,Math.abs(dx)/40)),right=dx>8,left=dx<-8;
 if(awaitFrames>0){awaitFrames--;ahold=false}else if(!same&&p.ground&&p.y+p.h>=dest.y-8)ahold=true;if(same||target.id===0)ahold=false;
 const jumpPress=!same&&!p.ground&&p.airJump&&p.vy>-30&&p.y+p.h>dest.y+20&&p.jumpAge>.15;
 arena.tick(dt,{left,right,move,run:Math.abs(dx)>75,jump:ahold||jumpPress,jumpPress,attack:i%25===0});
 if(i-aprogress>120*18)break;
}
assert.ok(arena.s.finished&&arena.s.phase===5&&arena.s.deaths===0,'five-stage arena navigation, magic and hold');
console.log('PASS heart arena / '+arena.s.time.toFixed(2)+'s')

function reserveGo(r,goal,max=15){
 let state=0;const p=r.s.p,dest=typeof goal==="string"?r.s.level.platforms.find(o=>o.routeId===goal):goal;
 for(let i=0;i<max*120&&!r.s.finished;i++){
 const target=dest.tx??dest.x+dest.w*.5,gy=dest.y,dx=target-(p.x+p.w/2);
 if((p.ground===dest&&Math.abs(dx)<22)||(dest.tx!=null&&Math.abs(dx)<12&&Math.abs(p.y+p.h-gy)<20)){if(dest.attack){r.tick(dt,{attack:true});r.tick(dt,{})}return true}
 const gap=r.s.level.id===3&&p.ground&&((dx>0&&p.ground.x+p.ground.w-p.x-p.w<45&&target>p.ground.x+p.ground.w+20)||(dx<0&&p.x-p.ground.x<45&&target<p.ground.x-20));
 let jump=false;
 if(p.ground&&p.ground!==dest&&(gy<p.y+p.h-20&&Math.abs(dx)<300||gap)&&state===0&&(r.s.level.id!==3||!dest.down))state=1;
 if(state===1){jump=p.vy<0||!!p.ground;if(!jump&&r.s.level.id===3&&Math.abs(dx)>60)jump=true;else if(!jump)state=2}if(state===2&&p.ground)state=0;
 r.tick(dt,{left:dx<-4,right:dx>4,run:Math.abs(dx)>95,move:Math.min(1,Math.max(.15,Math.abs(dx)/45)),jump,down:dest.down===true});
 }
 return r.s.finished;
}
function reserveRun(id,route){const r=core.create(core.makeReserve(id),true);for(let i=0;i<12;i++)r.tick(dt,{});for(const n of route){if(n==='CLIMB'){for(let i=0;i<220;i++)r.tick(dt,{up:true});continue}assert.ok(reserveGo(r,n),'reserve '+(id+1)+' route '+JSON.stringify(n))}assert.ok(r.s.finished,'reserve exit '+(id+1));assert.equal(r.s.deaths,0,'reserve no falls '+(id+1));console.log('PASS reserve '+(id+1)+' / '+r.s.time.toFixed(2)+'s')}
reserveRun(0,["step1","step2","step3","branch1","branch2","branch3","ivyBase","CLIMB","cross1","cross2","rest1","swing1","swing2","swing3","rest2","leaf1","leaf2","leaf3","balcony","leaf4","leaf5","leaf6","crown",{tx:970,y:-1808},{tx:1150,y:-1808}]);
reserveRun(1,["bridge","root1","root2","root3","root4",{tx:660,y:-865},{tx:390,y:-865,down:true},"leftCave",{tx:180,y:-730},"center1","rightCave",{tx:1200,y:-515},"center2","lowerCave",{tx:500,y:-245},"lowerBridge","gateFloor","ramp","pool1","pool2",{tx:1855,y:195}]);
reserveRun(2,["hall",{tx:1650,y:410},"pot","ledge","stair1","stair2","midRight",{tx:1900,y:-5},"midBridge","midLeft",{tx:390,y:-5},"stair3","stair4","stair5","upperLeft",{tx:350,y:-345},{tx:750,y:-345},{tx:1060,y:-345},"upperBridge","upperRight",{tx:2200,y:-345},"return1","return2","return3","return4","return5",{tx:1980,y:410},"pot","hall",{tx:740,y:410}]);
reserveRun(3,["entry","firstBank",{tx:1650,y:410},{tx:2100,y:410,down:true},"high1","high2","high3","lower1","island1","island2","island3","island4","island5","herb1","herb2","herb3","altar",{tx:6020,y:410,attack:true},{tx:6510,y:410}]);
{
const r=core.create(core.makeReserve(4),true);for(let i=0;i<12;i++)r.tick(dt,{});
function go(tx,gy,mode){let state=0;const p=r.s.p;for(let i=0;i<2400&&!r.s.finished;i++){const dx=tx-(p.x+p.w/2),dy=gy-(p.y+p.h);if(Math.abs(dx)<15&&Math.abs(dy)<25){if(mode==="attack"){r.tick(dt,{attack:true});r.tick(dt,{})}return true}let jump=false,up=false,down=false;
if(r.s.swimming){up=dy<-10;down=dy>15;jump=up}
else {if(p.ground&&(dy<-20||Math.abs(dx)>50&&((dx>0&&p.ground.x+p.ground.w-p.x-p.w<45)||(dx<0&&p.x-p.ground.x<45)))&&state===0)state=1;if(state===1){jump=p.vy<0||!!p.ground;if(!jump&&Math.abs(dx)>60)jump=true;else if(!jump)state=2}if(state===2&&p.ground)state=0;}
r.tick(dt,{left:dx<-4,right:dx>4,run:Math.abs(dx)>95,move:Math.min(1,Math.max(.15,Math.abs(dx)/45)),jump,up,down});}return r.s.finished}
for(const [x,y,m] of [[700,400],[970,400],[1320,390,"attack"],[1660,240],[1950,245],[2500,390],[2800,660,"attack"],[3100,660],[3150,505],[3330,410],[3735,400],[4180,410,"attack"],[4500,560],[5025,560]])assert.ok(go(x,y,m),'reserve reservoir '+x);
assert.ok(r.s.finished&&r.s.deaths===0,'reserve reservoir complete');console.log('PASS reserve 5 / '+r.s.time.toFixed(2)+'s');
}
{
const r=core.create(core.makeReserve(5),true);for(let i=0;i<12;i++)r.tick(dt,{});
function go(name){const o=r.s.level.platforms.find(o=>o.routeId===name),p=r.s.p;let jump=false,seenBounce=o.bounceAt||0,prevGround=null;for(let i=0;i<1800&&!r.s.finished;i++){const dx=o.x+o.w/2-(p.x+p.w/2),dy=o.y-(p.y+p.h);if(p.ground===o&&Math.abs(dx)<22||o.kind==="mushroom"&&o.bounceAt>seenBounce&&Math.abs(dx)<o.w/2+20)return true;if(p.ground){if(p.ground!==prevGround){jump=false;prevGround=p.ground}if(p.ground!==o&&(dy<-20||Math.abs(dx)>50&&((dx>0&&p.ground.x+p.ground.w-p.x-p.w<45)||(dx<0&&p.x-p.ground.x<45))))jump=true;}else if(p.vy>0&&Math.abs(dx)<45)jump=false;r.tick(dt,{left:dx<-5,right:dx>5,run:Math.abs(dx)>80,move:Math.max(.18,Math.min(1,Math.abs(dx)/40)),jump});}return false}
for(const n of ["small","middle","large","island1","cap1","cap2","cap3","upperLeft","cap4","upperMid","cap5","cap6","upperRest","finalCap","midAir","lastCap","finalIsland"])assert.ok(go(n),'reserve mushroom '+n);
for(let i=0;i<360&&!r.s.finished;i++)r.tick(dt,{right:true,run:true});assert.ok(r.s.finished&&r.s.deaths===0,'reserve mushroom complete');console.log('PASS reserve 6 / '+r.s.time.toFixed(2)+'s');
}

// Crouch uses a true low movement state, not a repeatedly triggered slide.
{
 const r=core.create(core.firstLevel(),true);for(let i=0;i<30;i++)r.tick(dt,{});
 const p=r.s.p,x=p.x,feet=p.y+p.h;
 for(let i=0;i<60;i++)r.tick(dt,{right:true,down:true,run:true});
 assert.ok(p.h===32&&p.slide===0&&Math.abs(p.vx-125)<1&&p.x-x>30,'crouch walk with speed cap');
 assert.ok(Math.abs(p.y+p.h-feet)<1,'crouch keeps feet planted');
 for(let i=0;i<50;i++)r.tick(dt,{left:true,down:true});assert.ok(p.vx<-120&&p.h===32,'crouch reverse');
 for(let i=0;i<30;i++)r.tick(dt,{});assert.ok(p.h===60&&Math.abs(p.vx)<1,'release crouch');
 console.log('PASS crouch walk, reversal and standing');
}

 // Seven authored reserve sections: full movement and real interactions.
 {
 const dt=1/120,boot=id=>{const r=core.create(core.makeReserve(id),true);for(let i=0;i<20;i++)r.tick(dt,{});return r};
 const wait=(r,n)=>{for(let i=0;i<n*120;i++)r.tick(dt,{})};
 function drive(r,x,y,options={}){
   const p=r.s.p;let jumpState=0;
   for(let i=0;i<2400&&!r.s.finished;i++){
     const dx=x-(p.x+p.w/2),dy=y-(p.y+p.h);
     if(Math.abs(dx)<15&&Math.abs(dy)<20&&p.ground&&(!options.route||p.ground.routeId===options.route)){if(options.attack){r.tick(dt,{attack:true});r.tick(dt,{})}return}
     const ice=!!p.ground?.ice,needJump=options.jump&&dy<-20;
     if(p.ground&&needJump&&jumpState===0)jumpState=1;
     const jump=jumpState===1&&(p.vy<0||!!p.ground);
     if(jumpState===1&&!jump)jumpState=2;if(jumpState===2&&p.ground)jumpState=0;
     const v=Math.max(-260,Math.min(260,dx*(ice?3:6))),err=v-p.vx;
     const dir=ice?(Math.abs(dx)<7&&Math.abs(p.vx)<20?0:Math.sign(Math.abs(err)>12?err:dx)):Math.abs(dx)>3?Math.sign(dx):0;
     r.tick(dt,{left:dir<0,right:dir>0,move:Math.max(.16,Math.min(1,Math.abs(dx)/(ice?100:45))),run:Math.abs(dx)>95,jump});
   }
   assert.ok(r.s.finished,'reserve '+r.s.level.id+' drive '+x+' '+y+' from '+p.x+' '+(p.y+p.h));
 }
 function fly(r,x,feet){drive(r,x,r.s.p.y+r.s.p.h);for(let i=0;i<300&&r.s.p.y+r.s.p.h>feet-20;i++)r.tick(dt,{up:true});assert.ok(r.s.p.y+r.s.p.h<=feet-20,'wind lift');for(let i=0;i<220&&!r.s.p.ground;i++)r.tick(dt,{});assert.ok(Math.abs(r.s.p.y+r.s.p.h-feet)<1,'wind landing')}
 function fold(r,x,y,period){if((r.s.time%period)/period>.14)wait(r,period-r.s.time%period+.02);drive(r,x,y)}
 function end(r,id){assert.ok(r.s.finished&&r.s.deaths===0,'new reserve '+(id+1)+' finished without falls');console.log('PASS new reserve '+(id+1))}
 let r=boot(6);drive(r,610,410,{route:'lift',attack:true});wait(r,2.5);assert.ok(r.s.p.ground?.routeId==='lift'&&Math.abs(r.s.p.y+r.s.p.h-160)<1,'counterweight ride');drive(r,990,160,{attack:true});wait(r,.9);drive(r,1840,160);drive(r,1980,160);end(r,6);
 r=boot(7);drive(r,1080,410,{attack:true});drive(r,2180,520,{attack:true});drive(r,2420,520);drive(r,2550,520);end(r,7);
 r=boot(8);drive(r,365,410,{attack:true});drive(r,910,410);drive(r,1070,410,{attack:true});drive(r,1850,410);drive(r,2020,410);end(r,8);
 r=boot(9);fly(r,430,190);drive(r,600,190);fly(r,1020,-45);drive(r,1280,-45);drive(r,1610,-45);end(r,9);
 r=boot(11);drive(r,350,410,{attack:true});fold(r,880,410,6);drive(r,1215,410,{route:'flowerLift',attack:true});wait(r,2.6);assert.ok(r.s.p.ground?.routeId==='flowerLift','flower lift');drive(r,1640,180);fold(r,2090,180,5.8);drive(r,2290,180);drive(r,2440,180);end(r,11);
 r=boot(16);drive(r,1020,410,{attack:true});wait(r,.9);drive(r,230,410);drive(r,1190,410,{attack:true});drive(r,1850,410);fold(r,2350,410,6.5);drive(r,2620,410);drive(r,2350,410);fold(r,1830,410,6.5);drive(r,1360,410,{attack:true});drive(r,1260,410);for(let i=0;i<225;i++)r.tick(dt,{up:true});assert.ok(Math.abs(r.s.p.y+r.s.p.h-100)<2,'autumn climb');drive(r,1275,100);for(let i=0;i<225;i++)r.tick(dt,{down:true});wait(r,.2);drive(r,1530,410,{attack:true});drive(r,1500,330,{jump:true});drive(r,1700,245,{jump:true});drive(r,1840,160,{jump:true});drive(r,1370,410);drive(r,1785,410);drive(r,1860,410);end(r,16);
 r=boot(19);drive(r,470,410,{attack:true});wait(r,1);drive(r,1110,410,{attack:true});wait(r,2);drive(r,1810,410);fly(r,1980,180);drive(r,2160,180,{attack:true});drive(r,2270,180,{attack:true});drive(r,2970,180,{attack:true});drive(r,3210,180);end(r,19);
 assert.equal(core.reserveOrder.length,13);
 }

 // Reservoir: held magic, extended air, and safe checkpoint at the underwater lever.
 {
 const r=core.create(core.makeReserve(4),false),p=r.s.p;
 p.x=1160;p.y=330;for(let i=0;i<180&&!r.s.objectives.includes('valve');i++)r.tick(dt,{right:true,attack:true});
 assert.ok(r.s.objectives.includes('valve'),'hold magic activates valve on approach');
 p.x=2765;p.y=560;p.vx=p.vy=0;p.ground=null;
 for(let i=0;i<100&&!r.s.objectives.includes('underwater-lever');i++)r.tick(dt,{attack:true,down:true});
 assert.ok(r.s.objectives.includes('underwater-lever'),'hold magic underwater');
 assert.equal(r.s.checkpoint.routeId,'bottom2');assert.ok(r.s.air>20,'longer air supply');
 console.log('PASS mobile reservoir controls and checkpoint');
 }
