// The potting bench uses the selected species' in-world blend and remembers partial work.
window.Soil=(()=>{
'use strict'
const mixes=[[0,1,0],[1,0,1],[0,0,1],[2,0,2],[0,1,2]]
const media=['Земля','Мох','Пісок']
const fill=['#684123','#657135','#e0b374','#85766d','#482718']
const ink=['#cda36a','#b8c662','#ffe6a9','#dfcdc2','#cda36a']
const img=(id,x,y,w,h=w)=>'<image href="./gh2/'+id+'.webp" x="'+(x-w/2)+'" y="'+(y-h/2)+'" width="'+w+'" height="'+h+'" preserveAspectRatio="none"/>'
const label=(x,y,t)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" fill="#ffefc7" stroke="#1b2419" stroke-width="4" paint-order="stroke" font-size="21">'+t+'</text>'
const ring=(x,y,r)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="#fff2a212" stroke="#ffd484" stroke-width="4" stroke-dasharray="9 6"/>'
function grains(m,x,y,w,h,n=52){
 let art='<ellipse cx="'+x+'" cy="'+y+'" rx="'+w+'" ry="'+h+'" fill="'+fill[m]+'"/>'
 for(let i=1;i<=n;i++){
  const a=i*2.399963,r=.88*Math.sqrt(i/n),cx=x+w*r*Math.cos(a),cy=y+h*r*Math.sin(a),k=m===3?6:m===2?1.4:m===1?4:2.7
  art+='<ellipse cx="'+cx.toFixed(1)+'" cy="'+cy.toFixed(1)+'" rx="'+k+'" ry="'+(m===1?1.5:k*.78)+'" fill="'+(i%4?ink[m]:'#2f2218')+'" opacity="'+(i%3?.55:.88)+'"/>'
 }
 return art
}
function bowl(m,r=49){
 return '<circle r="'+r+'" fill="url(#soil-rim)" stroke="#623c22" stroke-width="4"/><circle r="'+(r-8)+'" fill="#382012" stroke="#fff1ba" stroke-width="2"/>'+grains(m,0,0,r-11,r-11)
}
const wrap=(x,y,inside)=>'<g transform="translate('+x+' '+y+')">'+inside+'</g>'
const gradient='<defs><radialGradient id="soil-rim"><stop stop-color="#574128"/><stop offset=".83" stop-color="#855128"/><stop offset=".91" stop-color="#fce2a0"/><stop offset="1" stop-color="#a2652e"/></radialGradient><pattern id="soil-mesh" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M0 10V0H10" fill="none" stroke="#eddab2" stroke-width="2"/></pattern></defs>'
const css='<style>.soil-bed{container-type:size;height:100%;width:100%;color:#fff3dc;background:radial-gradient(ellipse,#395540,#132b23);font:17px/1.26 Georgia,serif}.soil-inner{height:100%;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:7px;padding:5px}.soil-info{max-width:510px;padding:0 6px;text-align:center}.soil-cap{color:#e8c280;font:600 13px system-ui;letter-spacing:1px;margin-bottom:5px}.soil-stage{touch-action:none;width:min(100%,100cqh);min-height:0;max-height:100%;height:auto;aspect-ratio:1;user-select:none;-webkit-user-select:none}.soil-stage text{font:21px Georgia;pointer-events:none}.soil-stage [data-soil],.soil-stage [data-press]{cursor:grab}.soil-note{font-size:.92em;color:#e5cc98;margin-top:3px}@container (min-aspect-ratio:6/5){.soil-inner{flex-direction:row}.soil-info{max-width:34%;font-size:clamp(14px,4.7cqh,19px)}.soil-stage{width:min(63%,100cqh);height:100%}}</style>'
function mount(root,o){
 const p=o.plant,recipe=mixes[p],deep=p===1||p===2
 const s=structuredClone(o.save||{step:0,doses:0,turn:0,swings:0,direction:1,packed:[],errors:0})
 const count=o.easy?2:6,goal=Math.PI*(o.easy?1.8:3.85)
 const positions=[[163,282],[250,309],[337,282]]
 let active=null,ended=false,armed=null
 const save=()=>o.onSave(structuredClone(s))
 const progress=()=>s.step===1?'Перемішано · '+Math.floor(100*s.turn/goal)+' %':'Просіяно · '+s.swings+' / '+count
 function render(note=''){
  if(ended)return
  armed=null
  const n=s.step
  let art=gradient+img('bench',250,250,500),instr=''
  const tool=(name,x,y,u,v,draw,valid=true,r=53)=>{
   art+='<g data-soil="'+name+'" data-from="'+[x,y]+'" '+(valid?'data-to="'+[u,v]+'"':'')+' transform="translate('+x+' '+y+')"><circle r="'+r+'" fill="#fff4cc0f" stroke="#ecc784" stroke-width="2"/>'+draw+'</g>'
  }
  if(n===0){
   instr='Змішай три порції за рецептом. Наступна порція — '+media[recipe[s.doses]].toLowerCase()+'. Веди мисочку до великої чаші.'
   art+=wrap(250,320,bowl(4,108))+ring(250,320,85)
   for(let j=0;j<s.doses;j++)art+=grains(recipe[j],209+j*41,310+24*(j%2),41,52)
   for(let j=0;j<3;j++){
    const x=108+j*142
    art+=label(x,180,media[j])+label(x,455,(j<s.doses?'✓ ':'')+media[recipe[j]])
    tool('dose'+j,x,110,250,320,bowl(j),j===recipe[s.doses])
   }
  }else if(n===1){
   instr='Розмішай совком суміш у чаші. Веди його по золотому колу в одному напрямку.'
   art+=wrap(250,250,bowl(4,158))+ring(250,250,88)
   for(let j=0;j<3;j++)art+=grains(recipe[j],191+j*59,237+36*(j%2),51,46)
   art+='<g class="soil-stir" transform="translate(338 250)"><circle r="60" fill="#fff1b322"/>'+img('scoop',0,0,117,99)+'</g>'
  }else if(n===2){
   instr='Візьми сито за середину. Веди його до правої риски й назад до лівої, щоб грудочки відділилися.'
   art+=wrap(250,364,bowl(4,90))+label(159,92,'←')+label(341,92,'→')+'<g class="soil-fall"></g><g class="soil-sieve" transform="translate(250 205)"><rect x="-164" y="-14" width="328" height="28" rx="14" fill="#965125" stroke="#d1a26d" stroke-width="4"/>'+bowl(4,102)+'<circle r="91" fill="url(#soil-mesh)"/>'+grains(0,0,0,61,44,19)+'</g>'
  }else{
   const pw=deep?205:288
   art+=img('pot',250,337,pw,deep?209:172)
   if(n>=4)art+=grains(3,250,deep?264:282,pw*.42,28,64)
   if(n>=5)art+=grains(4,250,deep?260:278,pw*.44,34,72)
   if(n===3){
    instr='Виклади дно горщика гладенькими камінцями. Між ними залишаться канали для води.'
    art+=ring(250,285,58)+label(250,185,'Камінці')
    tool('drain',250,112,250,285,bowl(3))
   }
   if(n===4){
    instr='Перенеси просіяну суміш у горщик поверх камінців. Залиш місце для молодого коріння.'
    art+=ring(250,275,56)+label(250,185,'Суміш')
    tool('mix',250,112,250,275,bowl(4))
   }
   if(n===5){
    instr='Тримай саджанець за грудочку землі. Опусти корені в ямку, щоб листочки залишилися над поверхнею.'
    art+='<ellipse cx="250" cy="271" rx="37" ry="22" fill="#1e130a"/>'+ring(250,271,43)
    tool('sprout',127,192,250,271,img('shoot',0,-66,208,240)+grains(0,0,0,30,18,14)+'<path d="M-19 6q18 5 10 34M0 10q8 11 2 38M17 7q-6 22 7 28" stroke="#ecc895" stroke-width="4" fill="none"/>',true,43)
   }
   if(n===6){
    instr='Легенько притисни ґрунт пальцем у трьох місцях навколо стебла. Тримайся за межами кореневої шийки.'
    art+=img('shoot',250,201,240,278)
    positions.forEach(([x,y],j)=>{
     art+=s.packed.includes(j)?grains(4,x,y,27,15,12):'<g data-press="'+j+'">'+ring(x,y,31)+'<circle cx="'+x+'" cy="'+y+'" r="41" fill="transparent"/></g>'
    })
   }
  }
  const msg=note||((n===1||n===2)?progress():o.easy&&n<6?'Можеш обрати предмет дотиком і торкнутися цілі.':'')
  root.innerHTML=css+'<div class="soil-bed"><div class="soil-inner"><svg class="soil-stage" viewBox="0 0 500 500">'+art+'</svg><div class="soil-info"><div class="soil-cap">ПЕРЕСАДЖУВАННЯ · '+(n+1)+' / 7</div>'+instr+'<div class="soil-note" role="status">'+msg+'</div></div></div></div>'
  bind(root.querySelector('.soil-stage'))
 }
 function next(){
  active=null;s.step++
  if(s.step===7){ended=true;o.onFinish(Math.max(30,100-s.errors*5));return}
  save();render()
 }
 function bind(svg){
  const n=s.step,text=t=>{root.querySelector('.soil-note').textContent=t}
  function point(e){
   const q=svg.createSVGPoint();q.x=e.clientX;q.y=e.clientY
   return q.matrixTransform(svg.getScreenCTM().inverse())
  }
  svg.onpointerdown=e=>{
   if(ended||active||!e.isPrimary)return
   e.preventDefault()
   const q=point(e)
   if(n===6){
    const spot=e.target.closest('[data-press]')
    if(!spot)return
    const j=Number(spot.dataset.press)
    if(!s.packed.includes(j))s.packed.push(j)
    if(s.packed.length===3)next()
    else{save();render('Готово · '+s.packed.length+' / 3')}
    return
   }
   const a={id:e.pointerId}
   if(n===1){
    a.prev=Math.atan2(q.y-250,q.x-250)
    a.el=svg.querySelector('.soil-stir')
   }else if(n===2){
    a.el=svg.querySelector('.soil-sieve')
    a.x=q.x
   }else{
    a.el=e.target.closest('[data-soil]')||armed
    if(!a.el)return
    const [x,y]=a.el.dataset.from.split(',').map(Number)
    a.dx=armed===a.el?0:x-q.x;a.dy=armed===a.el?0:y-q.y
    svg.appendChild(a.el)
   }
   active=a;svg.setPointerCapture(e.pointerId)
  }
  function move(e){
   const a=active
   if(!a||e.pointerId!==a.id||ended)return
   const q=point(e)
   if(n===1){
    const r=Math.hypot(q.x-250,q.y-250)
    if(r<27||r>194){a.prev=null;return}
    const angle=Math.atan2(q.y-250,q.x-250)
    if(a.prev!==null){
     const delta=Math.atan2(Math.sin(angle-a.prev),Math.cos(angle-a.prev))
     if(Math.abs(delta)<1.5){
      if(!a.sign&&Math.abs(delta)>.01)a.sign=Math.sign(delta)
      if(a.sign)s.turn=Math.max(0,s.turn+delta*a.sign)
     }
    }
    a.prev=angle
    a.el.setAttribute('transform','translate('+(250+88*Math.cos(angle))+' '+(250+88*Math.sin(angle))+')')
    text(progress())
    if(s.turn>=goal)next()
   }else if(n===2){
    const x=Math.max(-74,Math.min(74,q.x-a.x))
    a.el.setAttribute('transform','translate('+(250+x)+' 205)')
    if(x*s.direction>43){
     s.swings++;s.direction*=-1
     if(s.swings>=count){next();return}
     text(progress());save()
    }
    svg.querySelector('.soil-fall').innerHTML=Array.from({length:11},(_,i)=>'<circle cx="'+(212+8*i+x*.4)+'" cy="'+(279+((i*16+120+x)%71))+'" r="3" fill="#ce9451"/>').join('')
   }else{
    a.x=q.x+a.dx;a.y=q.y+a.dy
    a.el.setAttribute('transform','translate('+a.x+' '+a.y+')')
   }
  }
  svg.onpointermove=move
  svg.onpointerup=e=>{
   if(!active||active.id!==e.pointerId)return
   move(e)
   if(!active)return
   const a=active;active=null
   if(n===1||n===2){save();return}
   const [u,v]=(a.el.dataset.to||svg.querySelector('[data-to]').dataset.to).split(',').map(Number)
   if(Math.hypot(a.x-u,a.y-v)>(o.easy?95:69)){
    render(o.easy?'Торкнися золотого кола.':'Перенеси предмет до золотого кола.')
    if(o.easy)armed=root.querySelector('[data-soil="'+a.el.dataset.soil+'"]')
    return
   }
   if(!a.el.dataset.to){
    s.errors++;save();render('Звір порядок інгредієнтів із рецептом унизу.');return
   }
   if(n===0&&++s.doses<3){save();render('Додано · '+s.doses+' / 3');return}
   next()
  }
  svg.onpointercancel=svg.onlostpointercapture=e=>{
   if(active&&e.pointerId===active.id){active=null;save();render()}
  }
 }
 render()
 const dispose=()=>{ended=true;active=null;root.replaceChildren()}
 dispose.pause=flag=>{if(flag&&active){active=null;save();render()}}
 return dispose
}
return {mount}
})()
