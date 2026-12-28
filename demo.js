/* Hand-drawn teaching diagrams, timed to the gesture that the pupil will repeat. */
window.Demo=(()=>{
'use strict'
const petals=['#ffbd50','#d9eeff','#ff8271','#bb93fb','#b3ffd6']
const ring=(x,y,r=14)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" stroke="#f9d775" stroke-dasharray="3 4" stroke-width="1.5" fill="#dfb44e18"/>'
const group=(tf,s)=>'<g transform="'+tf+'">'+s+'</g>'
const at=(x,y,s,k=1)=>group('translate('+x+' '+y+') scale('+k+')',s)
const path=(d,c='#6ea04a',w=4,f='none')=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" fill="'+f+'"/>'
const circ=(r,c,x=0,y=0)=>'<circle r="'+r+'" cx="'+x+'" cy="'+y+'" fill="'+c+'"/>'
const rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const leaf=path('M0 0Q-28 -21 0 -49Q25 -20 0 0','#b1c879',1,'#577e48')+path('M0 0V-45M0 -11l9 -12M0 -16l-10 -12M0 -25l7 -8','#dddda0',1.2)
const flower=(i,n=6)=>rep(n,j=>group('rotate('+360*j/n+')','<ellipse cy="-13" rx="8" ry="15" fill="'+petals[i]+'" stroke="#fff4b7"/>'+path('M0 -8V-22','#68463665',1.3)))+circ(9,'#89512c')+circ(6,'#ffd963')+circ(2,'#ffffbe',-2,-2)
const vial=path('M-7 -26V-8Q-28 15 -13 21H13Q28 15 7 -8V-26Z','#f3e8c2',2,'#a8def742')+path('M-14 3Q-23 20 -10 19H10Q21 20 14 3Z','#92d1e8',1,'#4499ba')+path('M-11 -26H11','#fdd790',5)
const drop=path('M0 -9Q-14 8 0 8Q14 8 0 -9','#bee6fb',1,'#4eafce')+circ(2,'white',-2,1)
const sprout=path('M0 0V-20','#a8cc67',3)+group('translate(0 -11)rotate(-52)scale(.44)',leaf)+group('translate(0 -16)rotate(47)scale(.49)',leaf)
const glow=circ(23,'#fff29124')+circ(15,'#ffec7447')+circ(6,'#ffec74')
const hand=circ(10,'#fff6d924')+'<circle r="10" stroke="#fff5c3" fill="none" stroke-width="1.7"/>'+circ(3,'#fff5b4')
function mount(el,id,plant=0){
 id=+id;const i=petals[plant]?+plant:0
 const still=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
 function anim(content,type,frames){
   const f=frames.map(x=>x[1]).join(';'),t=frames.map(x=>x[0]).join(';')
   const attr=type==='opacity'?'opacity':'transform',tag=type==='opacity'?'animate':'animateTransform'
   const first=frames[still?Math.floor(frames.length/2):0][1]
   return '<g '+attr+'="'+(type==='opacity'?first:type+'('+first+')')+'">'+content+(still?'':'<'+tag+' attributeName="'+attr+'" '+(type==='opacity'?'':'type="'+type+'" ')+'values="'+f+'" keyTimes="'+t+'" dur="4.6s" repeatCount="indefinite"/>')+'</g>'
 }
 const slide=(s,a,b,start=.16,end=.63)=>anim(s,'translate',[[0,a],[start,a],[end,b],[.94,b],[1,a]])
 const show=(s,t=.68)=>anim(s,'opacity',[[0,0],[t,0],[t+.04,1],[.94,1],[1,0]])
 const hide=(s,t=.53)=>anim(s,'opacity',[[0,1],[t,1],[t+.04,0],[.94,0],[1,1]])
 const point=(x,y)=>at(x,y,hand)
 const can=path('M-35 2Q-84 -1 -55 25H-27V5L-3 -4L-21 25H-52V-1Z','#f7d290',2,'#b67a2d')+path('M-53 1H-30M-48 12l6 7 6 -7','#f4e299',2)
 const stem=path('M0 34V104','#89b963',5)+group('translate(0 76)rotate(59)scale(.67)',leaf)+group('translate(0 66)rotate(-54)scale(.55)',leaf)
 let art=''
 switch(id){
 case 1:
  art=rep(4,j=>at(63+60*j,88,'<rect x="-28" y="-19" width="56" height="37" rx="5" fill="#4a2d1f" stroke="#aa6a38" stroke-width="4"/>'+circ(6,j===2?'#ffcd5b':'#9e6733')))+ring(183,88)+slide(can,'92 25','183 25',.08,.38)+anim(at(0,0,drop,.68),'translate',[[0,'183 -20'],[.38,'183 -20'],[.4,'183 26'],[.59,'183 83'],[.60,'183 -20'],[1,'183 -20']])+show(at(183,86,sprout),.61)
  break
 case 2:
  art=at(138,37,sprout,.9)+path('M138 36Q175 50 177 97M138 36Q94 41 93 98','#ecc691',3)+ring(137,97)+at(138,36,anim(path('M0 0V61','#ffe4a8',4)+at(0,61,ring(0,0,8)+path('M0 0L37 -52L42 -49L4 2','#f2d394',3)),'rotate',[[0,'-65'],[.2,'-65'],[.7,'0'],[.94,'0'],[1,'-65']]))
  break
 case 3:
  art=group('translate(53 94)rotate(37)scale(1.7)',leaf)+at(206,86,vial)+slide(drop+path('M5 -6L31 -34','#d2eef5',6)+path('M27 -30L42 -46','#c68e4a',10),'88 58','206 57')+show(at(206,80,drop,.65))
  break
 case 4:
  art=at(154,0,stem)+at(154,31,flower(i),.84)+at(154,72,circ(7,'#ffc347'))+ring(154,72,10)+'<path d="M92 84L212 24" stroke="#fff3ba" stroke-width="2" stroke-dasharray="5 6"/>'+slide(group('rotate(-27)',path('M-24 -10L13 5M-24 10L13 -5','#d8e6e5',4)+'<circle cx="-31" cy="-11" r="8" stroke="#ffc65b" stroke-width="4" fill="none"/><circle cx="-31" cy="11" r="8" stroke="#ffc65b" stroke-width="4" fill="none"/>'+circ(3,'#84552e')),'93 84','210 25')
  break
 case 5:
  art=at(188,-6,stem)+at(188,24,flower(i),.65)+path('M148 70H228L219 106H157Z','#f6af65',2,'#ad613b')+'<ellipse cx="188" cy="70" rx="40" ry="10" fill="#65412c"/>'
  if(i%3===0)art+=hide(path('M171 65L179 70L171 75L197 67L204 72','#ba8153',3),.66)+slide(can,'84 40','169 40',.09,.46)+show(anim(drop,'translate',[[0,'169 49'],[.46,'169 49'],[.68,'169 70'],[.94,'169 70'],[1,'169 49']]),.46)
  else if(i%3===1)art+=hide('<ellipse cx="188" cy="70" rx="36" ry="8" fill="#66b7c8"/>',.64)+slide('<ellipse rx="23" ry="12" fill="#efb74c" stroke="#ffe096"/>'+rep(6,j=>circ(2,'#9b6827',j*5-15,j%2?4:-3)),'74 61','188 69')
  else art+=at(246,30,glow)+hide(at(210,54,circ(7,'#cb7738')), .65)+slide('<rect x="-26" y="-25" width="52" height="56" fill="#f3e5bba8" stroke="#f8eaca"/>'+rep(5,j=>path('M'+(-20+j*10)+' -24v54','#c5b88a',3)),'64 49','208 43')

  break
 case 6:
  art=group('translate(54 89)rotate(70)scale(3.9)',leaf)+at(171,43,circ(4,'#fcd563'))+slide(path('M16 16L48 48','#a97938',10)+'<circle r="24" fill="#d2fffb41" stroke="#eac478" stroke-width="4"/>'+path('M-16 -5Q-10 -17 -2 -17','white',2),'94 64','171 43')+show(at(171,43,glow,.7))
  break
 case 7:
  art=at(81,31,flower(i))+at(192,87,flower(i))+at(80,90,flower((i+2)%5,4),.65)+slide(path('M0 0Q0 -18 13 -15L18 -8Z','#ebb95d',1,'#ffc567')+path('M13 -13L53 -56','#d29a56',7)+circ(4,'#fff8a0'),'81 31','192 87')+show(at(192,87,glow))
  break
 case 8:{
  const points=['44 80','90 45','142 80','194 45','246 80']
  art=path('M'+points.join('L'),'#d2dee0',2)+points.map((p,j)=>group('translate('+p+')',circ(7,j?'#fbf2cc':'#eec03b'))).join('')+ring(44,80)+anim(path('M-6 -4Q0 9 6 -4V-36','#f6d29a',4)+path('M6 -27V-43','#ae7134',8),'translate',[[0,points[0]],...points.map((p,j)=>[.12+.17*j,p]),[.95,points[4]],[1,points[0]]])
  break}
 case 9:
  art=at(50,27,glow)+at(237,90,flower(i),.82)+path('M54 27H150','#ffe377',4)+show(path('M150 27V90H222','#ffe377',4),.49)+path('M133 73L167 107','#b2e8e2',6)+at(150,27,anim(path('M-18 0H18','#b2e8e2',6),'rotate',[[0,'-45'],[.25,'-45'],[.47,'45'],[.92,'45'],[1,'-45']]))+hide(point(150,27),.42)+show(at(237,90,glow))
  break
 case 10:
  art=path('M111 77Q150 139 189 77Z','#dda759',3,'#9b6737')+at(150,27,flower((i+1)%5,4),.6)+hide(slide(flower(i),'65 33','150 76',.08,.33)+slide(flower((i+3)%5),'235 33','150 76',.38,.66),.68)+show(at(150,66,flower(i)+at(0,0,flower((i+3)%5),.55),1.2),.7)
  break
 case 11:
  art='<rect x="139" y="12" width="102" height="96" fill="#ead49c" stroke="#ad874b" stroke-width="3"/>'+group('translate(163 87)rotate(47)scale(1.45)','<g opacity=".32">'+leaf+'</g>')+slide(group('rotate(47)scale(1.45)',leaf),'60 82','163 87',.07,.37)+slide(path('M-67 0H67','#bd823d',6)+path('M-47 0H47','#724620',20)+path('M-47 -4H47','#dc9a52',7),'190 12','190 100',.45,.84)
  break
 case 12:
  art=at(82,52,anim(flower(1),'scale',[[0,.28],[.23,.28],[.37,1.42],[.93,1.42],[1,.28]]))+at(219,78,path('M-13 -21Q-51 29 0 29Q51 29 13 -21Z','#f0bd71',2,'#8e5a36')+'<ellipse cy="-21" rx="14" ry="5" fill="#492719" stroke="#ffc384"/>')+show(slide(glow,'82 52','219 58',.46,.8),.34)
  break
 case 13:
  art=at(233,63,flower(i),1.13)+slide(at(0,0,'<ellipse cy="-7" rx="12" ry="5" fill="#eeffeeaa"/>'+at(0,0,glow,.5),1.3),'55 80','230 64',.22,.84)+slide(path('M-10 -16H10V14H-10ZM-11 -16L0 -29L11 -16','#c39749',3,'#a57931')+glow,'72 49','237 29',.09,.74)
  break
 case 14:
  art=at(152,91,vial)+at(151,29,flower((i+1)%5),.75)+at(241,29,flower((i+2)%5),.75)+slide(at(0,0,flower(i),.75),'62 29','151 67',.3,.73)+hide(ring(62,29,26)+path('M55 56q-10 8 0 16t0 19M66 56q10 8 0 16t0 19','#d3debc',1.5),.29)
  break
 case 15:
  art=path('M170 11V110','#c79344',7)+path('M153 64V110','#6ea04a',5)+at(153,64,anim(path('M0 0V-39','#6ea04a',5)+at(0,-39,flower(i),.79)+point(0,-39),'rotate',[[0,-61],[.12,-61],[.42,0],[.94,0],[1,-61]]))+show(at(161,64,anim(point(0,-22),'rotate',[[0,0],[.48,0],[.82,360],[1,360]])),.44)+show(path('M147 60H174L191 50L191 74L174 63H148','#f7ca70',3,'#bd7945'),.79)
  break
 }
 const desc=window.Field?.tip?.(id)||'Приклад роботи з інструментом'
 el.innerHTML='<div class="flora-demo"><svg role="img" viewBox="0 0 300 120" stroke-linecap="round" stroke-linejoin="round" xmlns="http://www.w3.org/2000/svg">'+art+'</svg></div>'
 el.firstElementChild.firstElementChild.setAttribute('aria-label',desc)
}
return Object.freeze({mount})
})()
