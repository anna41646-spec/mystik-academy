const assert=require('node:assert/strict'),vm=require('node:vm')
const source=require('fs').readFileSync('greenhouse.js','utf8')
let draw
const ctx={save(){},restore(){},translate(){},scale(){},clearRect(){},drawImage(...args){draw=args}}
const rig=vm.runInNewContext(source.slice(source.indexOf('function herbalRig('),source.indexOf('function mountLiveGreenhouse'))+';herbalRig',{document:{createElement:()=>({getContext:()=>ctx})},window:{}})
const sheet={},stride={naturalWidth:1254,naturalHeight:1254},pose=rig(sheet,{},stride)
function frame(...args){
 pose(...args)
 const [im,x,y,w,h]=draw
 assert(x>=0&&y>=0&&x+w<=1254&&y+h<=1254)
 return [im===stride?'walk':'still',x,y].join('/')
}
const idle=frame('idle',0)
for(const heading of ['side','front','back']){
 const frames=new Set()
 for(let j=0;j<8;j++){
   frames.add(frame('idle',j/10,j*Math.PI/4+.01,1,1,null,heading))
   assert.equal(draw[0],stride)
 }
 assert.equal(frames.size,heading==='side'?8:4)
 assert.equal(frame('idle',1),idle)
}
for(const action of ['hello','teach','warn','praise','help','think']){
 const frames=new Set()
 for(let j=0;j<45;j++)frames.add(frame(action,j/10))
 assert(frames.size>=3)
 assert.equal(frame(action,4.5),idle)
}
rig(sheet,{})('idle',0,0,1,1)
assert.equal(draw[0],sheet)
console.log('PASS directional cycles, gestures, bounds, idle and fallback')
