/* Run from the repository with node tests/reserve-scenery.cjs (no dependencies). */
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const read=name=>fs.readFileSync(path.resolve(__dirname,'..',name));
const json=name=>JSON.parse(read(name));
require('../greenhouse-escape-core.js');
require('../reserve-scenery.js');
const {makeReserve,create,reserveOrder}=globalThis.GreenhouseEscapeCore;
const {levels}=json('docs/reserve-art/manifest.json');
const sw=read('sw.js').toString();
const table=name=>JSON.parse(sw.split('self.'+name+'=')[1].split(';')[0]);
const pack=table('PACK'),hashes=table('HASHES');
function integrity(name){
  const b=read(name),hash=crypto.createHash('sha256').update(b).digest('hex');
  assert.equal(hashes['./'+name],hash,name);
  assert.ok(pack['./'+name]?.startsWith('./'+name+'?v='),name);
  if(name.endsWith('.webp'))assert.equal(b.toString('ascii',8,12),'WEBP');
}
const shapes=[6,2,2,2,2,3,2,3,2,2];
async function test(){
  assert.deepEqual(levels.map(l=>l.style.number),[3,1,2,4,5,6,7,8,9,10]);
  const imagePaths=new Set(levels.flatMap(l=>l.runtimeAssets));
  for(const name of [...imagePaths,'greenhouse-escape.js','greenhouse.js','reserve-scenery.js','index.html'])integrity(name);
  let count=0;
  for(const l of levels){
    assert.ok(reserveOrder.includes(l.id));
    const level=makeReserve(l.id),map=json(l.assets.platformAtlasMap);
    assert.deepEqual(level.start,l.geometry.start);assert.deepEqual(level.exit,l.geometry.exit);
    assert.equal(level.platforms.length,l.geometry.platforms.length);
    assert.equal(map.style,l.style.number);
    for(const o of level.platforms){
      const old=l.geometry.platforms.find(a=>a.routeId===o.routeId);
      assert.ok(old,o.routeId);
      for(const field of ['x','y','w','h','kind'])assert.ok(o[field]===old[field],o.id+' '+field);
      count++;
      if(o.lock||o.pushable){assert.equal(map.special[o.routeId],o.lock?'gate':'pot');continue}
      const row=ReserveScenery.frame(l.id,o);
      assert.ok(Number.isInteger(row)&&row>=0&&row<shapes[l.id]);
      assert.equal(map.platforms[o.routeId],row);
    }
    // Place a fresh test character at each objective, in dependency order.
    // These are state-transition checks, not a traversal of the level.
    const {s,tick}=create(level);
    for(const z of level.objectives){
      Object.assign(s.p,{x:z.x-s.p.w/2,y:z.y-s.p.h/2,ground:null,vx:0,vy:0,rope:null,hang:null});
      s.previous={};tick(1/120,z.action?{[z.action]:true}:{});
      assert.ok(z.done,l.code+' '+z.id);
    }
    assert.ok(level.locks.every(lock=>lock.open));
    assert.deepEqual(s.objectives,level.required);
    if(level.waterZones) {
      // Allow the final reservoir to drain before checking the dry exit.
      for(let step=0;step<330;step++)tick(1/120,{});
      for(const w of level.waterZones)assert.equal(w.y,w.targetY);
    }
    const exit=level.platforms.find(o=>o.routeId===level.exit.routeId);
    Object.assign(s.p,{x:level.exit.x-s.p.w/2,y:exit.y-s.p.h,ground:exit,vy:0,vx:0,rope:null,hang:null});
    tick(1/120,{});
    assert.ok(s.finished,l.code+' exit');
  }
  // Old requests must not replace the current scene after switching levels.
  let first;
  const loader=ReserveScenery.create(null,async url=>{
    if(url.endsWith('GH-L01/BG-FAR.webp'))await new Promise(r=>{first=r});
    return url;
  });
  const slow=loader.prepare(0);
  assert.ok(await loader.prepare(2));first();assert.equal(await slow,false);
  assert.ok(loader.ready(makeReserve(2)));assert.ok(!loader.ready(makeReserve(0)));
  assert.ok(!loader.ready({id:2,reserve:false}));
  assert.equal(await loader.prepare(11),false);assert.ok(!loader.ready(makeReserve(2)));
  loader.dispose();
  console.log('Verified',levels.length,'styles,',imagePaths.size,'textures,',count,'platforms, objectives, exits and scene changes');
}
test().catch(error=>{console.error(error);process.exitCode=1});
