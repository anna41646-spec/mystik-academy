const specimenRoot=new URL(".",document.currentScript.src)
const Pictures={}
function art(name){
 if(!Pictures[name]){
 const i=new Image();i.src=new URL('art/'+name+'.png',specimenRoot).href;Pictures[name]=i
 }
 return Pictures[name]
}
// Whole ingredient and matching cut piece in cutting.png, indexed by recipe ID.
const cuttingArt={
 alchemy_009:[[7,85,463,214],[478,123,136,140]],
 alchemy_021:[[628,95,471,186],[1103,110,146,153]],
 alchemy_026:[[7,382,469,209],[482,430,132,134]],
 alchemy_012:[[634,380,465,218],[1101,416,147,155]],
 alchemy_029:[[7,690,464,183],[479,730,135,110]],
 alchemy_019:[[630,679,470,205],[1104,727,145,116]],
 alchemy_020:[[5,974,464,211],[477,1041,133,126]],
 alchemy_024:[[632,964,468,242],[1101,1024,146,154]]
}
// Paired rows of coarse ingredients and fine powders in grinding.png.
const grindingArt={
 training_mist:[0,'#ddaaff'],alchemy_020:[1,'#ffb73f'],alchemy_026:[2,'#d79661'],
 alchemy_046:[3,'#dedcec'],alchemy_052:[4,'#ffb51f'],alchemy_059:[5,'#cdecff'],
 alchemy_074:[6,'#608bff'],alchemy_087:[7,'#ff5463'],alchemy_089:[8,'#f7d8af']
}
function drawPile(g,material,fine,x,y,w,h){
 if(!material||w<=0||h<=0)return
 const atlas=art('grinding')
 if(!atlas.naturalWidth)return
 const i=material[0], row=2*Math.floor(i/3)+Number(fine)
 const top=[23,242,429,647,826,1034][row],height=[210,171,208,169,200,189][row]
 g.drawImage(atlas,i%3*418+2,top,414,height,x-w/2,y-h/2,w,h)
}
const materials = new Map(Object.values(Course.ingredients).map(a=>[a.id,a]))
const brewingOps=['add','heat','stir']
function substance(p) {
 const a=materials.get(p.id), last=p.methods?.at(-1)
 let kind=({cut:'cut',press:'liquid',grind:'powder',sift:'powder',filter:'liquid',distil:'liquid',drop:'essence'})[last]||a.kind
 const n=Number(p.id.split('_')[1])||0
 const tint=({8:'#9aaa52',85:'#82bc82',11:'#b35271',23:'#f48941',25:'#98ccef',13:'#c35067',35:'#b08ad6',10:'#a88ee7',45:'#b2d8e4',73:'#ea7043',71:'#c77156'})[n]||grindingArt[p.id]?.[1]||(/Вог|Руб|троян|ягода/i.test(p.name)?'#db6961':/місяч|лаванд|сутін/i.test(p.name)?'#b391ec':/золот|сон|мед|світл/i.test(p.name)?'#efbf53':/криж|мор|вода|роса/i.test(p.name)?'#70cfec':['#84cfad','#f4be72','#82d6dd','#c483cb','#a1cc66'][n%5])
 return {kind,tint,a,n}
}
const thumbs=new Map()
function specimen(p) {
 const {kind,tint,a,n}=substance(p), key=p.id+kind
 if(thumbs.has(key))return thumbs.get(key).cloneNode()
 const i=new Image();i.alt=p.name;i.draggable=false
 if(a.asset.endsWith('.webp') && !['powder','cut','liquid'].includes(kind))i.src=new URL('../'+a.asset,specimenRoot).href
 else if(kind==='liquid'&&a.id==='training_dew')i.src=new URL('../'+a.asset,specimenRoot).href
 else if(['liquid','essence'].includes(kind)){
   i.src=art(['flask-round','flask-conical','flask-tall'][n%3]).src
   i.style.filter='hue-rotate('+n*47+'deg)'
 }else if(cuttingArt[p.id]||grindingArt[p.id]){
   const cut=cuttingArt[p.id], mat=grindingArt[p.id],fine=kind==='powder'
   const img=art(cut&&!fine?'cutting':'grinding')
   const render=()=>{
     const c=document.createElement('canvas');c.width=c.height=160
     const g=c.getContext('2d')
     if(cut&&!fine){
       const box=cut[Number(kind==='cut')],w=140,h=Math.min(138,140*box[3]/box[2])
       g.translate(80,80);g.rotate(-.43)
       if(kind==='cut'){for(let j=-1;j<=1;j++)g.drawImage(img,...box,-42+j*30,-36+j*12,74,72)}
       else g.drawImage(img,...box,-w/2,-h/2,w,h)
     }else drawPile(g,mat,fine,80,85,155,90)
     i.src=c.toDataURL();thumbs.set(key,i)
   }
   if(img.naturalWidth)render();else img.addEventListener('load',render,{once:true})
   return i
 }else{
   // Individual botanical and mineral miniatures for ingredients without sprites.
   let paths=''
   const shape=(d,rot=0,paint='url(#m)')=>'<path transform="rotate('+rot+' 60 60)" fill="'+paint+'" stroke="#51351b" stroke-width=".8" d="'+d+'"/>'
   if(kind==='flower'){
     const count=5+n%4
     for(let j=0;j<count;j++)paths+=shape('M60 67Q22 13 60 7Q94 11 60 67M60 58L60 23',360*j/count)
     paths+='<circle cx="60" cy="60" r="13" fill="#efb455"/>'
   }else if(n===11||kind==='seed'){
     for(let j=0;j<7;j++)paths+=shape('M43 40a16 18 0 1 1 0 .1',j*51)
   }else if(n===71)paths+=shape('M59 108Q-12 55 38 14L83 14Q128 55 59 108M24 50Q59 99 96 50M29 36Q59 82 91 36')
   else if(n===72){for(let j=0;j<8;j++)paths+=shape('M37 5C120 36 4 70 70 114C16 65 130 40 37 5',j*5,'#ffecbb')}
   else if(n===45||n===73)paths+=shape('M18 109Q15 34 104 8L88 49L70 56L85 55Q71 88 23 98L12 115Z M18 109L86 29')
   else for(let j=-1;j<=1;j++)paths+=shape('M60 104Q6 58 60 11Q109 55 60 104M60 104L60 24',j*49)
   const svg='<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 120 120"><defs><radialGradient id="m" cx=".35" cy=".27" r=".8"><stop stop-color="#fff5ce"/><stop offset=".44" stop-color="'+tint+'"/><stop offset="1" stop-color="#512f35"/></radialGradient></defs>'+paths+'</svg>'
   i.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)
 }
 thumbs.set(key,i)
 return i
}
