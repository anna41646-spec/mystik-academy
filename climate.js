/* Ignarion • the greenhouse's sunshade, irrigation, heating and elixir regulators. */
window.Climate=(()=>{
'use strict'
const species=[
 ['Лимонна м’ята','#fac35c',0,50,19,2],
 ['Місячна квітка','#f9f8ff',1,40,17,4],
 ['Медова трава','#ff945f',2,60,24,3],
 ['Лавандова квітка','#c5a5fa',2,30,22,1],
 ['Срібна меліса','#c6ffef',1,50,20,5]
]
const device=['Світло','Вологість','Тепло','Живлення']
const limits=[[0,2,1],[0,100,10],[12,30,1],[0,6,1]]
const fmt=(j,v)=>[['Півтінь','Розсіяне','Сонце'][v],v+' %',v+' °C',v+' кр.'][j]
const decor=['#fbe58a','#7fcbdd','#ffa777','#d2acf6']
const style=`
.clm-box{display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,1fr) auto;gap:6px;max-width:1070px;margin:auto;height:100%;padding:5px;color:#ffefcf;font:16px/1.26 Georgia,serif;box-sizing:border-box}
.clm-box *{min-width:0;box-sizing:border-box}
.clm-box .clm-bay{display:grid;grid-template-rows:auto minmax(0,1fr) auto;overflow:hidden;text-align:center;background:linear-gradient(180deg,#0e2920aa,#0f251fbf),url(gh2/room.webp) center/cover;border:3px double #c49a5d;border-radius:12px;min-height:0}
.clm-bay>strong{font-size:clamp(17px,2.4vw,25px);padding-top:7px;color:#fff4d8}
.clm-box .clm-status{color:#fae3b2;background:#112720dd;font-size:15px;line-height:1.26;padding:7px 10px;display:grid;min-height:55px;place-items:center}
.clm-box .clm-rack{border:3px double #b68b53;min-height:0;max-height:100%;overflow:auto;overscroll-behavior:contain;border-radius:12px;background:linear-gradient(110deg,#3b2119ce,#311c13f7),url(gh2/bench.webp) center/cover;display:flex;flex-direction:column;justify-content:flex-start;padding:clamp(4px,1vw,12px) clamp(9px,2vw,24px)}
.clm-box .clm-unit{display:grid;gap:0;flex:1 0 auto;align-content:center;border-top:1px solid #e8ca9173;padding-top:6px}
.clm-box .clm-unit:first-child{border:0}
.clm-box .clm-label{display:flex;justify-content:space-between;font-size:clamp(14px,2.1vw,18px);align-items:baseline;gap:4px;line-height:1.15;flex-wrap:wrap}
.clm-box .clm-value{font:bold 14px/1.2 system-ui;color:var(--tone)}
.clm-box .clm-unit small{color:#f6dcb3;font-size:14px}
.clm-box .clm-ready small,.clm-box .clm-ready .clm-value{color:#caffb7}
.clm-box .clm-unit input[type=range]{margin:0;padding:0 1px;display:block;position:relative;width:100%;height:44px;background:transparent;appearance:none;-webkit-appearance:none;touch-action:none;border:0;border-radius:6px;box-shadow:none;cursor:grab}
.clm-box .clm-unit input:focus-visible{outline:2px solid #e5bf76}
.clm-box .clm-bar{position:relative;display:block}
.clm-box .clm-bar:before{content:'';position:absolute;top:17px;left:14px;right:14px;height:10px;pointer-events:none;border:1px solid #ceab6c;border-radius:7px;background:linear-gradient(90deg,var(--tone) var(--fill),#141b16 var(--fill));box-shadow:inset 0 2px 3px #000a}
.clm-box .clm-bar:after{content:'';pointer-events:none;position:absolute;bottom:2px;left:calc(16px + (100% - 32px)*var(--mark));transform:translateX(-50%);border:6px solid transparent;border-top:0;border-bottom:7px solid #ffe792}
.clm-box .clm-bar input::-webkit-slider-thumb{-webkit-appearance:none;appearance:none;width:30px;height:34px;background:radial-gradient(ellipse at 38% 30%,#fff5b4,#bd7c31 40%,#663713 60%,#dfb363);border:3px double #ffdb86;border-radius:38%;box-shadow:0 3px 4px #120f0bbf}
.clm-box .clm-bar input::-moz-range-thumb{width:26px;height:30px;border-radius:38%;background:#c6954f;border:3px double #fddda5}
.clm-box svg{display:block;width:100%;height:100%;min-height:0;align-self:center;filter:drop-shadow(0 3px 5px #1c100caa)}
@media(orientation:landscape) and (min-width:560px){.clm-box{grid-template-columns:minmax(0,.95fr) minmax(320px,1.05fr);grid-template-rows:minmax(0,1fr)}}
@media(max-height:390px){.clm-box .clm-unit{padding-top:2px}.clm-box .clm-label,.clm-box .clm-unit small,.clm-box .clm-value{font-size:13px}.clm-box .clm-status{font-size:14px;padding:4px}}
@media(prefers-reduced-motion:no-preference){.clm-box .clm-swivel{transition:transform .32s ease-out}.clm-box .clm-live{transition:fill .35s ease,opacity .28s}}
`
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
function scene(petal,i){
 const blade=i===3?'M0 0Q-16 -46 0 -89Q16 -46 0 0':'M0 0C-34 -21 -25 -60 0 -84C25 -60 34 -21 0 0'
 return '<svg viewBox="0 0 320 274" aria-hidden="true"><rect class="clm-live clm-air" width="320" height="274" rx="135" fill="#dbba6d" opacity=".16"/>'+
 '<g class="clm-live clm-rays">'+repeat(6,k=>'<path d="M'+(20+k*40)+' 0l-43 169 82 -169Z" fill="#fff5c3" opacity=".125"/>')+'</g>'+
 '<ellipse cx="160" cy="252" rx="98" ry="15" fill="#100b08" opacity=".5"/>'+
 '<path d="M102 199h116l-13 51q-45 16 -90 0Z" fill="#ae6335" stroke="#e9b475" stroke-width="2"/><path d="M102 200h35l8 57 -30 -7Z" fill="#652e1c" opacity=".49"/><path d="M112 233q48 17 96 0" fill="none" stroke="#fac379" stroke-width="4"/><ellipse cx="160" cy="198" rx="60" ry="14" class="clm-live clm-soil" stroke="#e6a668" stroke-width="8"/>'+
 '<path d="M160 199Q149 130 160 65" stroke="#8eaf53" fill="none" stroke-width="7"/>'+
 repeat(6,k=>'<g transform="translate('+(k<2?157:156)+' '+(159-32*Math.floor(k/2))+')"><g class="clm-swivel clm-tilt"><g transform="scale('+(1-.095*Math.floor(k/2))+')"><path class="clm-live clm-leaf" fill="#47814b" d="'+blade+'" stroke="#b7cd87" stroke-width="1.5"/><path d="M0 -1V-76M0 -13l12 -17M0 -27l-13 -21M0 -40l13 -14M0 -53l-8 -10" fill="none" stroke="'+(i===4?'#faf7eb':'#d7e8a4')+'" stroke-width="1.8"/></g></g></g>')+
 '<g transform="translate(160 61)"><g class="clm-swivel clm-flower">'+repeat(9,k=>'<g transform="rotate('+40*k+')"><path d="M0 0Q-28 -31 0 -50Q28 -31 0 0" fill="'+petal+'" stroke="#fff1cd"/><path d="M0 -7L2 -37L7 -18" fill="#8d513522"/></g>')+'<circle r="13" fill="#eda730" stroke="#ffed96" stroke-width="3"/><circle cx="-4" cy="-4" r="4" fill="#fffdd5"/></g></g>'+
 repeat(6,k=>'<circle class="clm-live clm-bud" fill="#f3c4ff" stroke="#835397" cx="'+(125+k*14)+'" cy="223" r="5"/>')+'</svg>'
}
function mount(root,{plant=0,save,onSave,onFinish,easy}){
 const [name,petal,...target]=species[plant],s=save?structuredClone(save):{v:[1,20,15,0],miss:0}
 let timer,dead=false
 root.innerHTML='<style>'+style+'</style><div class="clm-box"><div class="clm-bay"><strong>'+name+'</strong>'+scene(petal,plant)+'<div class="clm-status" role="status"></div></div><div class="clm-rack">'+repeat(4,j=>{
  const [a,b,step]=limits[j]
  return '<label class="clm-unit" style="--tone:'+decor[j]+';--mark:'+((target[j]-a)/(b-a))+'"><span class="clm-label">'+device[j]+'<span class="clm-value"></span></span><span class="clm-bar"><input type="range" min="'+a+'" max="'+b+'" step="'+step+'" value="'+s.v[j]+'" aria-label="'+device[j]+'"></span><small>Потрібно '+fmt(j,target[j])+'</small></label>'
 })+'</div></div>'
 const all=q=>[...root.querySelectorAll(q)]
 function draw(){
  clearTimeout(timer)
  const n=s.v.filter((v,j)=>v===target[j]).length
  all('.clm-unit').forEach((el,j)=>{el.querySelector('.clm-value').textContent=fmt(j,s.v[j]);el.classList.toggle('clm-ready',s.v[j]===target[j])})
  all('.clm-rays')[0].style.opacity=(s.v[0]+1)/3
  all('.clm-air')[0].style.fill=s.v[2]>target[2]?'#ff8b38':'#a2dbff'
  all('.clm-bud').forEach((b,j)=>b.style.opacity=j<s.v[3]?1:.1)
  all('.clm-tilt').forEach((el,j)=>el.setAttribute('transform','rotate('+((j%2?1:-1)*(40+Math.abs(s.v[1]-target[1])*.6))+')'))
  all('.clm-soil')[0].setAttribute('fill',s.v[1]>target[1]?'#543524':'#814d29')
  all('.clm-leaf').forEach((el,j)=>el.setAttribute('fill',s.v[2]>target[2]+3?'#ae882f':j%2?'#467f42':'#579847'))
  all('.clm-flower')[0].setAttribute('transform','scale('+(0.35+n*.16)+')')
  all('.clm-status')[0].textContent=n===4?'Квітка розкрилася!':n+' / 4 · Пересувай регулятори до золотих позначок. Спостерігай за листям.'
  if(n===4)timer=setTimeout(()=>{if(!dead)onFinish(Math.max(40,100-s.miss*3))},950)
 }
 all('input').forEach((el,j)=>{
  el.oninput=()=>{s.v[j]=+el.value;draw()}
  el.onchange=()=>{if(s.v[j]!==target[j]&&!easy)s.miss++;onSave(s)}
 })
 draw()
 return ()=>{dead=true;clearTimeout(timer);root.replaceChildren()}
}
return {mount}
})()
