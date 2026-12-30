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
const bottleNames={Куля:'round',Ромб:'diamond',Крапля:'tear'}
// Inner half-width at each 6 px slice, measured from the three glass sprites.
// Use the integral of the cross-section for equal volume per second.
const bottles={}
for(const [name,radii] of Object.entries({
 round:[19,19,19,19,24,35,43,48,53,57,59,62,63,64,64,64,64,62,60,58,55,50,45,38,28,0],
 diamond:[17,17,17,18,24,30,37,43,48,54,59,60,57,53,48,44,39,35,30,26,21,17,13,9,5,0],
 tear:[11,11,12,13,14,17,20,23,26,30,34,37,40,42,44,45,46,46,46,45,44,41,38,33,26,0]
})){
 const shape=new Path2D(),volume=[0]
 radii.forEach((v,k)=>{
   shape.lineTo(200+v,64+k*6)
   if(k){const a=radii[k-1];volume.push(volume[k-1]+a*a+a*v+v*v)}
 })
 for(let k=radii.length-1;k>=0;k--)shape.lineTo(200-radii[k],64+k*6)
 shape.closePath()
 function surface(ml){
   const air=volume.at(-1)*(1-ml/65)
   let k=1
   while(k<volume.length-1&&volume[k]<air)k++
   const f=(air-volume[k-1])/(volume[k]-volume[k-1])
   return [64+(k-1+f)*6,radii[k-1]*(1-f)+radii[k]*f]
 }
 bottles[name]={surface,shape}
}
const ingredientAtlas=new Image()
ingredientAtlas.src=new URL('art/atlas.webp',specimenRoot).href
const atlasIds=[8,10,11,13,23,25,30,35,45,71,72,73,85,6,7,17,48,49,68,69,70,75,76,77,78]
const atlasColors=['#d3a933','#9569c3','#a53457','#bc2540','#fa6628','#b6dafe','#d6d5bd','#b858bd','#83bae9','#bf6237','#f4e3bf','#ef5827','#7dad45','#90bffa','#3dc6c4','#eea225','#d8dfeb','#208e98','#9b6bd3','#f1b33a','#ed7990','#ef4d17','#2982cf','#80a735','#94cfe6']
function substance(p){
 const a=materials.get(p.id),n=Number(p.id.split('_')[1])||0,index=atlasIds.indexOf(n)
 const stage=p.methods?.filter(x=>!['whole','weigh','measure','drop'].includes(x)).at(-1)
 const kind=({cut:'cut',press:'liquid',grind:'powder',sift:'powder',filter:'liquid',distil:'essence'})[stage]||a.kind
 const tint=atlasColors[index]||grindingArt[p.id]?.[1]||({9:'#85bc51',12:'#abce92',19:'#9bbc74',21:'#88a259',24:'#67c9bd',29:'#8bdccf',training_flower:'#bd85e1',training_essence:'#ffd867'}[n||p.id])||'#94d6ef'
 return {kind,tint,a,n,index,stage}
}
// Cache only finished crops. Each consumer gets its own element, including during cold loads.
const thumbs=new Map()
function miniatureImage(key,title,sources,paint){
 const img=new Image()
 img.draggable=false;img.alt=title
 const render=()=>{
   if(!thumbs.has(key)){
     const c=document.createElement('canvas');c.width=c.height=216
     paint(c.getContext('2d'));thumbs.set(key,c.toDataURL())
   }
   img.src=thumbs.get(key)
 }
 if(sources.every(i=>i.naturalWidth))render()
 else Promise.all(sources.map(i=>i.decode())).then(render).catch(()=>{img.alt=title+' · малюнок недоступний'})
 return img
}
function potionPortrait(r){
 const name=bottleNames[r.flask]||'round',glass=art(name),cork=art('cork'),label=art('label')
 return miniatureImage([name,r.color,r.id].join('/'),r.name,[glass,cork,label],g=>{
   g.translate(-92,-13)
   const w=glass.naturalWidth*.6
   g.drawImage(glass,200-w/2,40,w,180)
   g.save();g.clip(bottles[name].shape)
   const [y,rad]=bottles[name].surface(50)
   const shade=g.createRadialGradient(184,123,2,200,144,82)
   ;['#fffad7',r.color,r.color,'#25161f'].forEach((col,i)=>shade.addColorStop([0,.27,.68,1][i],col))
   g.fillStyle=shade;g.fillRect(130,y,140,164)
   g.fillStyle='#fffbdd99';g.beginPath();g.ellipse(200,y,rad,5,0,0,7);g.fill()
   g.globalAlpha=.27;g.drawImage(glass,200-w/2,40,w,180);g.restore()
   const cw=name==='tear'?21:32
   g.drawImage(cork,200-cw/2,23,cw,31)
   if(r.id){
     g.drawImage(label,158,124,84,48)
     g.fillStyle='#482c17';g.textAlign='center';g.font='bold 20px Georgia'
     g.fillText(String(Course.recipes.findIndex(x=>x.id===r.id)+1).padStart(2,'0'),200,155)
   }
 })
}
function specimen(p){
 const {kind,tint,a,index,stage}=substance(p)
 if(['filter','distil','press'].includes(stage))return potionPortrait({name:a.name,flask:{filter:'Ромб',distil:'Крапля',press:'Куля'}[stage],color:tint})
 if(!stage&&a.asset.endsWith('.webp')){
   const img=new Image();img.draggable=false;img.alt=a.name;img.src=new URL('../'+a.asset,specimenRoot).href;return img
 }
 const cut=cuttingArt[p.id],mat=grindingArt[p.id],fine=kind==='powder'
 const img=index>=0?ingredientAtlas:art(cut&&!fine?'cutting':'grinding')
 return miniatureImage(p.id+'/'+stage,a.name,[img],g=>{
   if(index>=0){
     const x=index%5,y=Math.floor(index/5)
     g.drawImage(img,160*x,160*y,160,160,0,0,216,216)
   }else if(cut&&!fine){
     const box=cut[Number(kind==='cut')]
     g.translate(108,108);g.rotate(-.43)
     if(kind==='cut')for(let j=-1;j<=1;j++)g.drawImage(img,...box,-48+j*44,-48+j*17,96,96)
     else{const h=200*box[3]/box[2];g.drawImage(img,...box,-100,-h/2,200,h)}
   }else{
     drawPile(g,mat,fine,108,113,202,stage==='sift'?82:106)
     if(stage==='sift'){
       g.fillStyle=tint
       for(let j=0;j<68;j++)g.fillRect(107+Math.sin(j*17)*94,146+Math.cos(j*11)*14,2,2)
     }
   }
 })
}
