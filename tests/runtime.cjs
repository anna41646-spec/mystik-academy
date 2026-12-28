// Run with Node and @napi-rs/canvas. BASE_DIR points to the unmodified game.
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const assert=require('node:assert/strict');
const {loadImage,createCanvas}=require('@napi-rs/canvas');
const root=path.resolve(__dirname,'..'),before=process.env.BASE_DIR||path.resolve(root,'../actual');
const dirs=[before,root],read=(d,f)=>fs.readFileSync(path.join(d,f),'utf8');

async function walk(){
 const atlas=await loadImage(path.join(root,'hero-idle-v0923.png'));
 const sets=dirs.map(dir=>{
   let count=0;
   const g={document:{createElement(){count++;return createCanvas(1,1)}}};
   vm.runInNewContext(read(dir,'academy-walk.js'),g);
   const draw=g.createAcademyWalk(atlas),canvas=createCanvas(400,400),ctx=canvas.getContext('2d');
   return {count:()=>count,draw,frame(d,n){
     ctx.clearRect(0,0,400,400);draw(ctx,d,n/16,200,330,1);
     return Buffer.from(ctx.getImageData(0,0,400,400).data);
   }};
 });
 for(let d=0;d<8;d++)for(let n=0;n<16;n++){
   assert(sets[0].frame(d,n).equals(sets[1].frame(d,n)), 'changed walk '+d+'/'+n);
 }
 assert(sets[1].count()<=sets[0].count());
 console.log('PASS 128 poses; canvases',sets.map(s=>s.count()));
 sets[1].draw.dispose();
 assert(sets[0].frame(3,10).equals(sets[1].frame(3,10)));
}

function collisions(){
 const samples=dirs.map(dir=>{
   const src=read(dir,'greenhouse.js').replace('Object.assign(globalThis,{mountLiveGreenhouse});','globalThis.valid=valid;');
   const g={};vm.runInNewContext(src,g);
   const start=performance.now(),checks=[];
   function sample(x,y){if(x<783||x>845||y<556||y>593)checks.push(g.valid(x,y))} // old static teacher moved
   for(let y=385;y<1086;y+=5)for(let x=0;x<1448;x+=5)sample(x,y);
   for(let j=0;j<4800;j++)sample((j%80+.5)*1448/80,(Math.floor(j/80)+.5)*1086/60);
   console.log('Collision samples / VM ms',checks.length,performance.now()-start);
   return checks;
 });
 assert.deepEqual(...samples);
}

async function steam(){
 const overlay=await loadImage(path.join(root,'potions-furniture.png'));
 const draw=dirs.map(dir=>{
   const src=read(dir,'live-potions.js');
   const g={overlay,potionColor:x=>x,document:{createElement:()=>createCanvas(1,1)},console};
   vm.runInNewContext(src.slice(src.indexOf('const steamRegions='),src.indexOf('// Table sprites use')),g);
   return t=>Buffer.from(g.animatedFurniture(t).getContext('2d').getImageData(0,0,1672,941).data);
 });
 for(const t of [0,.02,.1,1.8,4.62]){
   assert(draw[0](t).equals(draw[1](t)),'changed steam '+t);
 }
 console.log('PASS five steam timestamps');
}

async function professor(){
 // Exercise creation and cancellation with a pending fetch; no access to real IndexedDB.
 let count=0;
 const host={querySelector(){return this},append(){}};
 const g={document:{createElement:()=>({remove(){}})},AbortController,console,
   fetch:(_,opts)=>new Promise((resolve,reject)=>{
     opts.signal.addEventListener('abort',()=>{count++;reject(Error('aborted'))});
   })};
 vm.runInNewContext(read(root,'professor-npc.js'),g);
 for(let i=0;i<30;i++){
   const npc=g.createProfessorNPC({host,valid:()=>true});
   await new Promise(resolve=>setImmediate(resolve));
   npc.dispose();npc.dispose();
 }
 assert.equal(count,30);
 console.log('PASS 30 NPC fetch cancellation and repeat disposal cycles');
}
(async()=>{await walk();collisions();await steam();await professor()})().catch(e=>{console.error(e.message.slice(0,200));process.exitCode=1});
