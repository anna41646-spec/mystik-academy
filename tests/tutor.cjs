process.chdir(require('path').join(__dirname,'..','dist'))
const vm=require('vm'),fs=require('fs'),{loadImage,createCanvas}=require('@napi-rs/canvas')
function el(t){return Object.assign(t==='canvas'?createCanvas(1,1):{},{style:{},children:[],isConnected:true,append(b){this.children.push(b)},replaceChildren(){this.children=[]},setAttribute(){},getBoundingClientRect(){return {width:478,height:220}},focus(){},clientWidth:900,classList:{remove(){}}})}
class O{observe(){}}
let g={loadImage,console,openGardenStation:(k,done,pose)=>{console.log('enter',k);g.done=done;g.k=k},document:{createElement:el},ResizeObserver:O,MutationObserver:O,requestAnimationFrame:f=>g.paint=f,addText:(p,t)=>el(),addButton:(p,t,f)=>{let b=el();p.append(b);return b},$:el}
g.window=g;vm.createContext(g)
for(let f of ['academy-walk','greenhouse'])vm.runInContext(fs.readFileSync(f+'.js','utf8').replace(/function imgFromURL.*\n/,'const imgFromURL=url=>loadImage(url);\n').replace('ro.observe(h);','Object.assign(globalThis,{teacher,cv,pose,summon,pick,tutorHit,tables,valid,select});ro.observe(h);').replace('catch(e){if(!h','catch(e){console.error(e);if(!h'),g)
g.mountLiveGreenhouse(el());setTimeout(()=>{
let i=0;
function advance(n){for(let j=0;j<n;j++){g.paint(++i*40);if(!g.valid(g.teacher.x,g.teacher.y))throw Error('obstacle')}}
advance(120);let a=g.teacher;console.log(a.x,a.y,a.mode,g.pick(a.x,a.y-40)?.detail)
advance(450);console.log(a.x,a.y,a.mode)
g.summon();advance(200);if(g.k!=='teacher')throw Error('not called')
for(const table of g.tables){
 g.done(table.key,'seed'+table.key);advance(200);if(g.k!=='seed'+table.key)throw Error('not guided');g.done();g.summon();advance(200);if(g.k!=='teacher')throw Error('not called')
}
},400)
