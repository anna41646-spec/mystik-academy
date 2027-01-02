(function greenhouseModule(){
"use strict";
const SW=1448,SH=1086;
// Artwork coordinates are in the native 1448 × 1086 greenhouse.
const T=[
 {
  "key": "table1",
  "x": 91.8,
  "y": 776.3,
  "w": 448.9,
  "h": 299.3,
  "depth": 1037,
  "poly": [
   [
    138.2,
    1034
   ],
   [
    150.2,
    968.2
   ],
   [
    497.8,
    968.2
   ],
   [
    485.8,
    1034
   ]
  ]
 },
 {
  "key": "table2",
  "x": 939.4,
  "y": 789.8,
  "w": 413.1,
  "h": 275.4,
  "depth": 1037,
  "poly": [
   [
    968.6,
    1034
   ],
   [
    956.6,
    966.8
   ],
   [
    1311.5,
    966.8
   ],
   [
    1323.5,
    1034
   ]
  ]
 },
 {
  "key": "table3",
  "x": 208.1,
  "y": 570.6,
  "w": 351,
  "h": 234,
  "depth": 784,
  "poly": [
   [
    242,
    781
   ],
   [
    254,
    728
   ],
   [
    537,
    728
   ],
   [
    525,
    781
   ]
  ]
 },
 {
  "key": "table4",
  "x": 896.1,
  "y": 577,
  "w": 341.6,
  "h": 227.7,
  "depth": 778,
  "poly": [
   [
    925,
    775
   ],
   [
    913,
    721.8
   ],
   [
    1197,
    721.8
   ],
   [
    1209,
    775
   ]
  ]
 },
 {
  "key": "table5",
  "x": 314.4,
  "y": 398.4,
  "w": 276.9,
  "h": 184.6,
  "depth": 570,
  "poly": [
   [
    340.1,
    567
   ],
   [
    352.1,
    525.5
   ],
   [
    576.9,
    525.5
   ],
   [
    564.9,
    567
   ]
  ]
 },
 {
  "key": "table6",
  "x": 852.9,
  "y": 400.3,
  "w": 291.2,
  "h": 194.2,
  "depth": 570,
  "poly": [
   [
    880.7,
    567
   ],
   [
    868.7,
    523.4
   ],
   [
    1104.4,
    523.4
   ],
   [
    1116.4,
    567
   ]
  ]
 },
 {
  "key": "table7",
  "x": 566,
  "y": 263.1,
  "w": 316.1,
  "h": 134.8,
  "depth": 395,
  "poly": [
   [
    590.2,
    392
   ],
   [
    602.2,
    365.6
   ],
   [
    869.8,
    365.6
   ],
   [
    857.8,
    392
   ]
  ]
 }
];
const seats=[
 {
  "id": "GH-T06-1",
  "x": 925.4,
  "y": 520.5,
  "w": 49.3,
  "h": 61.6,
  "u": 2,
  "v": 2,
  "depth": 582.2,
  "poly": [
   [
    929.4,
    579.2
   ],
   [
    929.4,
    571.1
   ],
   [
    970.8,
    571.1
   ],
   [
    970.8,
    579.2
   ]
  ]
 },
 {
  "id": "GH-T06-2",
  "x": 1022.8,
  "y": 520.5,
  "w": 50.3,
  "h": 61.6,
  "u": 152,
  "v": 2,
  "depth": 582.2,
  "poly": [
   [
    1026.8,
    579.2
   ],
   [
    1026.8,
    571.1
   ],
   [
    1069.1,
    571.1
   ],
   [
    1069.1,
    579.2
   ]
  ]
 },
 {
  "id": "GH-T05-1",
  "x": 382.6,
  "y": 522.8,
  "w": 47.4,
  "h": 58.8,
  "u": 302,
  "v": 2,
  "depth": 581.6,
  "poly": [
   [
    386.4,
    578.6
   ],
   [
    386.4,
    571
   ],
   [
    426.2,
    571
   ],
   [
    426.2,
    578.6
   ]
  ]
 },
 {
  "id": "GH-T05-2",
  "x": 475.7,
  "y": 522.8,
  "w": 47.9,
  "h": 58.8,
  "u": 452,
  "v": 2,
  "depth": 581.6,
  "poly": [
   [
    479.5,
    578.6
   ],
   [
    479.5,
    571
   ],
   [
    519.8,
    571
   ],
   [
    519.8,
    578.6
   ]
  ]
 },
 {
  "id": "GH-T04-1",
  "x": 979,
  "y": 719.3,
  "w": 59.3,
  "h": 73.3,
  "u": 2,
  "v": 130,
  "depth": 792.7,
  "poly": [
   [
    983.8,
    789.7
   ],
   [
    983.8,
    779.5
   ],
   [
    1033.5,
    779.5
   ],
   [
    1033.5,
    789.7
   ]
  ]
 },
 {
  "id": "GH-T04-2",
  "x": 1096.5,
  "y": 719.3,
  "w": 60.2,
  "h": 73.3,
  "u": 152,
  "v": 130,
  "depth": 792.7,
  "poly": [
   [
    1101.3,
    789.7
   ],
   [
    1101.3,
    779.5
   ],
   [
    1151.9,
    779.5
   ],
   [
    1151.9,
    789.7
   ]
  ]
 },
 {
  "id": "GH-T03-1",
  "x": 296.2,
  "y": 725.5,
  "w": 58.4,
  "h": 73.1,
  "u": 302,
  "v": 130,
  "depth": 798.6,
  "poly": [
   [
    300.8,
    795.6
   ],
   [
    300.8,
    785.5
   ],
   [
    349.9,
    785.5
   ],
   [
    349.9,
    795.6
   ]
  ]
 },
 {
  "id": "GH-T03-2",
  "x": 413.2,
  "y": 725.5,
  "w": 59.4,
  "h": 73.1,
  "u": 452,
  "v": 130,
  "depth": 798.6,
  "poly": [
   [
    418,
    795.6
   ],
   [
    418,
    785.5
   ],
   [
    467.8,
    785.5
   ],
   [
    467.8,
    795.6
   ]
  ]
 },
 {
  "id": "GH-T02-1",
  "x": 1035.8,
  "y": 962.1,
  "w": 74.6,
  "h": 93.2,
  "u": 2,
  "v": 258,
  "depth": 1055.3,
  "poly": [
   [
    1041.8,
    1052.3
   ],
   [
    1041.8,
    1038.6
   ],
   [
    1104.4,
    1038.6
   ],
   [
    1104.4,
    1052.3
   ]
  ]
 },
 {
  "id": "GH-T02-2",
  "x": 1182.6,
  "y": 962.1,
  "w": 75.8,
  "h": 93.2,
  "u": 152,
  "v": 258,
  "depth": 1055.3,
  "poly": [
   [
    1188.7,
    1052.3
   ],
   [
    1188.7,
    1038.6
   ],
   [
    1252.3,
    1038.6
   ],
   [
    1252.3,
    1052.3
   ]
  ]
 },
 {
  "id": "GH-T01-1",
  "x": 204.1,
  "y": 963.7,
  "w": 73,
  "h": 91.3,
  "u": 302,
  "v": 258,
  "depth": 1055,
  "poly": [
   [
    209.9,
    1052
   ],
   [
    209.9,
    1038.5
   ],
   [
    271.2,
    1038.5
   ],
   [
    271.2,
    1052
   ]
  ]
 },
 {
  "id": "GH-T01-2",
  "x": 347.9,
  "y": 963.7,
  "w": 74.1,
  "h": 91.3,
  "u": 452,
  "v": 258,
  "depth": 1055,
  "poly": [
   [
    353.9,
    1052
   ],
   [
    353.9,
    1038.5
   ],
   [
    416.1,
    1038.5
   ],
   [
    416.1,
    1052
   ]
  ]
 }
];
const STATIONS={table1:'plant',table2:'soil',table3:'care',table4:'harvest',table5:'book',table6:'grow',table7:'order',teacher:'teacher',leftSheet:'seed',rareSheet:'seed',sink1:'care',sink2:'prep',case:'grow',tools:'soil',plants1:'book',plants2:'book'};
const names=['Посів насіння','Ґрунти та пересаджування','Догляд за рослинами','Збирання врожаю','Ботанічне дослідження','Магічне вирощування','Стіл професорки · доручення'];
const approaches=[[548,977],[897,983],[579,748],[864,737],[617,532],[844,505],[716,477]];
const rect=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];

const FLOOR=[[298,425],[485,418],[505,441],[607,456],[843,456],[946,443],[959,415],[1090,423],[1120,467],[1154,469],[1250,599],[1255,636],[1405,815],[1441,838],[1441,1081],[7,1081],[7,837],[43,806],[196,627],[199,586],[295,490]];
const cabinets=[
['leftSheet','Звичайне насіння',[316,465],rect(247,226,98,185)],
['rareSheet','Рідкісне насіння',[1035,437],rect(953,185,149,215)],
['tools','Садовий інвентар',[1090,457],rect(1106,226,96,206)],
['case','Скляна вітрина',[425,432],rect(374,110,115,287)],
['sink1','Мийка · полив',[279,549],[[84,494],[220,384],[282,418],[278,492],[140,595],[82,545]]],
['sink2','Мийка · очищення',[1174,555],[[1166,420],[1200,383],[1366,480],[1363,571],[1311,590],[1165,480]]],
['plants1','Лікарські рослини',[193,700],[[0,598],[130,513],[189,555],[182,620],[32,800],[0,800]]],
['plants2','Магічні рослини',[1269,711],[[1258,537],[1321,514],[1448,628],[1448,807],[1412,801],[1261,633]]]
].map(([detail,name,approach,poly])=>({detail,name,approach,poly}));
const obstacles=[...T,...seats];
let roomGrid,returnView=null;
function imgFromURL(url){return new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(Error('Не вдалося завантажити '+url));i.src=url})}
function section(c){const h=document.createElement("section");c.append(h);return h;}
function el(p,tag,style){const e=document.createElement(tag);if(style)e.style.cssText=style;p.append(e);return e;}
function button(p,name,fn){const b=addButton(p,name,fn);b.style.cssText="margin:0;padding:7px 10px;min-height:44px;min-width:44px;font-size:14px;pointer-events:auto;line-height:1.15;background:linear-gradient(#274a3cee,#142b25ed);color:#f5e5c4";return b;}
function toolbar(h){return el(h,"div","position:absolute;top:calc(env(safe-area-inset-top,0px) + 6px);left:calc(env(safe-area-inset-left,0px) + 6px);right:calc(env(safe-area-inset-right,0px) + 6px);display:flex;flex-wrap:wrap;gap:5px;z-index:5;pointer-events:none");}
function panel(h){const p=el(h,"div","position:absolute;bottom:calc(env(safe-area-inset-bottom,0px) + 8px);right:calc(env(safe-area-inset-right,0px) + 10px);max-width:calc(100% - 143px - env(safe-area-inset-left,0px) - env(safe-area-inset-right,0px));background:#21392fef;border:1px solid #c7a76c;border-radius:10px;padding:8px;color:#f5e5c4;text-align:center;z-index:5");p.hidden=true;return p;}
function inside(x,y,p){let v=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])v=!v;}return v;}
// Static broad phase, retaining the exact polygon test on every candidate.
const bounds=obstacles.map(({poly})=>{
 const xs=poly.map(p=>p[0]),ys=poly.map(p=>p[1]);
 return {poly,left:Math.min(...xs),right:Math.max(...xs),top:Math.min(...ys),bottom:Math.max(...ys)};
});
const footprint=[[0,0],[-16,0],[16,0],[0,-10],[0,10],[-12,-7],[12,-7],[-12,7],[12,7]];
function valid(x,y){
 for(const [dx,dy] of footprint){
  const u=x+dx,v=y+dy;
  if(!inside(u,v,FLOOR))return false;
  for(const b of bounds)if(u>=b.left&&u<=b.right&&v>=b.top&&v<=b.bottom&&inside(u,v,b.poly))return false;
 }
 return true;
}
function approachPoints(poly){
 const cx=poly.reduce((s,p)=>s+p[0],0)/poly.length,cy=poly.reduce((s,p)=>s+p[1],0)/poly.length,out=[];
 for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length];for(const u of [.25,.5,.75]){const x=a[0]+(b[0]-a[0])*u,y=a[1]+(b[1]-a[1])*u,dx=x-cx,dy=y-cy,n=Math.hypot(dx,dy)||1;for(const d of [22,30,40]){const px=x+dx/n*d,py=y+dy/n*d;if(valid(px,py))out.push([px,py]);}}}
 return out;
}
function segment(a,b,c,d){const n=Math.max(1,Math.ceil(Math.hypot(c-a,d-b)/5));for(let i=1;i<=n;i++)if(!valid(a+(c-a)*i/n,b+(d-b)*i/n))return false;return true;}
// Each frame contains the whole figure. Hold durations are in seconds.
function herbalRig(sheet,original,stride=null){
 // Use complete silhouettes. Select the direction independently of the gesture clock.
 const feet=[304,304,305,304,617,617,616,617,929,927,930,927,1244,1243,1243,1245]
 const centres=[158,467,780,1097,160,470,782,1099,157,473,789,1106,160,474,788,1102]
 const gait=[0,1,2,3,4,7,6,5]
 const canvas=document.createElement('canvas');canvas.width=240;canvas.height=360;
 const g=canvas.getContext('2d',{willReadFrequently:true});
 const sequences={
   hello:[[0,.24],[2,.16],[4,.16],[7,.24],[5,.32],[7,.26],[4,.18],[2,.18],[0,.6],[1,.11]],
   teach:[[2,.22],[3,.65],[4,.27],[8,1.05],[4,.23],[3,.52],[2,.3]],
   think:[[2,.18],[8,.38],[9,1.67],[8,.39],[2,.25]],
   praise:[[2,.15],[10,.39],[11,.27],[10,.88],[2,.18]],
   warn:[[2,.16],[8,1.18],[4,.32],[2,.17]],
   help:[[2,.16],[4,.34],[6,.68],[4,.37],[3,.44],[2,.2]]
 };
 const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
 let previous='',start=0,last='',lastCue;
 return function pose(action='idle',t=performance.now()/1000,phase=0,side=1,pace=0,cue=null,heading='side'){
   if(action!==previous||lastCue!==cue||t<start){start=t;previous=action;lastCue=cue}
   let elapsed=t-start,frame=0;
   const walking=!reduced&&pace>.22&&stride&&stride.naturalWidth===1254&&stride.naturalHeight===1254;
   if(!reduced){
     if(walking){
       const n=Math.floor(phase*4/Math.PI)%8;
       frame=heading==='side'?gait[n]:(heading==='back'?8:12)+(n>>1);
       if(heading!=='side')side=1;
     }else if(pace>.22)frame=[12,13,14,15][Math.floor(phase*2/Math.PI)%4];
     else{
       for(const [index,duration] of sequences[action]||[]){
         if(elapsed<duration){frame=index;break}
         elapsed-=duration;
       }
       if(!frame&&elapsed%8.7>0){
         const u=elapsed%8.7;
         if((u>2.45&&u<2.59)||(u>7.18&&u<7.32))frame=1;
       }
     }
   }
   const key=(walking?'walk':'pose')+frame+':'+side;if(key===last)return canvas;last=key;
   g.clearRect(0,0,240,360);g.save();
   if(side<0){g.translate(240,0);g.scale(-1,1)}
   if(walking){
     const x=centres[frame],y=feet[frame];
     g.drawImage(stride,x-100,y-298,200,302,0,2,240,356);
   }else if(sheet){
     // Align belts and boot soles, retaining padding between atlas rows.
     const x=[164,477,790,1104][frame%4],y=[2,315,628,942][frame>>2];
     g.drawImage(sheet,x-99,y,209,312,0,0,240,358);
   }else g.drawImage(original,0,0,240,360);
   g.restore();
   return canvas;
 };
}
// New approved herbalism professor. The room uses full-body frames;
 // the lesson board uses the separate waist-up teaching portraits.
// Static professor body: eyelids are the only idle animation.
function professorBlinkPhase(t){
 if(!Number.isFinite(t)||t<0)return 0;
 const u=((t%4)+4)%4-3.76;
 if(u<0)return 0;
 return u<.035?1:u<.070?2:u<.135?3:u<.170?2:u<.205?1:0;
}
// Eye contours in the approved static atlas (128 x 192 per direction).
// Every overlay is clipped to the individual eye; nothing else is redrawn differently.
const professorEyeContours={
 0:[[56.3,30.5,64.0,36.1,'#da9f7b'],[69.2,30.3,77.0,36.0,'#d99d7a']],
 1:[[63.0,30.4,70.3,36.2,'#dba27f'],[74.0,30.0,80.8,35.6,'#d49c78']],
 2:[[69.0,30.9,76.8,36.2,'#d79e7b']],
 6:[[54.8,30.5,61.0,36.0,'#d9a07c']],
 7:[[50.1,29.9,55.8,35.6,'#d69d79'],[59.6,30.0,67.1,36.0,'#dda583']]
};
function drawProfessorEyelids(g,dir,phase){
 if(!phase||!professorEyeContours[dir])return;
 const amount=[0,.30,.70,1][phase]||0;if(!amount)return;
 g.save();g.translate(0,9);g.scale(240/128,360/192);
 for(const [x0,y0,x1,y1,tone] of professorEyeContours[dir]){
  const w=x1-x0,h=y1-y0,cy=y0+h*.58;
  g.save();
  // Rounded upper/lower boundaries exclude hair, brows, cheeks and most of the glasses.
  g.beginPath();g.moveTo(x0,cy);
  g.bezierCurveTo(x0+w*.17,y0-h*.02,x0+w*.70,y0-h*.06,x1,y0+h*.34);
  g.bezierCurveTo(x0+w*.79,y1+h*.05,x0+w*.20,y1+h*.03,x0,cy);g.closePath();g.clip();
  const edge=y0+h*(.12+.85*amount);
  const grad=g.createLinearGradient(0,y0,0,y1);
  grad.addColorStop(0,tone);grad.addColorStop(1,'#edb08b');
  g.beginPath();g.moveTo(x0,y0-h*.2);g.lineTo(x1,y0-h*.2);g.lineTo(x1,edge-h*.22);
  g.bezierCurveTo(x0+w*.70,edge+h*.12,x0+w*.25,edge+h*.16,x0,edge-h*.13);g.closePath();
  g.fillStyle=grad;g.fill();
  g.beginPath();g.moveTo(x0,edge-h*.13);g.bezierCurveTo(x0+w*.25,edge+h*.16,x0+w*.70,edge+h*.12,x1,edge-h*.22);
  g.strokeStyle='#493027';g.lineWidth=.65;g.lineCap='round';g.stroke();g.restore();
 }
 g.restore();
}
/* Native-detail professor walk. Static approved texture, rigid boot movement.
 * Two feet 180 degrees apart; no resizing of body parts. Only the hidden side boot
 * is reconstructed from the visible boot. Keep legacy painted frames as fallback. */
function createProfessorHDGait(atlas){
 const W=320,H=480,parts=new Map();
 const specs=[
 {p:[[129,390],[160,390],[160,459],[128,459]],q:[[160,390],[191,390],[193,459],[160,459]],a:[145,392],b:[176,392]},
 {p:[[125,389],[157,389],[160,420],[177,438],[178,460],[124,460]],q:[[157,389],[185,389],[190,428],[206,441],[206,458],[177,460],[177,438],[160,420]],a:[143,391],b:[173,391]},
 {p:[[132,389],[162,389],[168,419],[196,438],[197,459],[131,459]],a:[147,391],b:[141,391]},
 {p:[[150,411],[179,411],[186,430],[209,438],[209,459],[150,459]],q:[[126,411],[150,411],[150,459],[126,459]],a:[165,413],b:[138,413]},
 {p:[[129,409],[159,409],[159,459],[127,459]],q:[[159,409],[193,409],[194,459],[159,459]],a:[144,410],b:[176,410]},
 {p:[[157,411],[194,410],[195,459],[157,459]],q:[[137,411],[157,411],[157,459],[115,459],[115,438],[132,426]],a:[176,413],b:[149,413]},
 {p:[[145,390],[176,390],[190,423],[190,459],[122,459],[122,438],[143,425]],a:[167,392],b:[173,392]},
 {p:[[162,389],[191,389],[195,459],[143,459],[143,439],[158,420]],q:[[133,389],[162,389],[158,420],[143,439],[143,459],[112,459],[112,439],[128,427]],a:[177,391],b:[148,391]}
 ];
 function canvas(){const c=document.createElement('canvas');c.width=W;c.height=H;return c}
 function polygon(g,p){g.beginPath();for(let i=0;i<p.length;i++)i?g.lineTo(...p[i]):g.moveTo(...p[i]);g.closePath()}
 function prepare(dir){
  const s=specs[dir],src=canvas(),g=src.getContext('2d');g.drawImage(atlas,0,dir*H,W,H,0,0,W,H);
  function patch(p){const c=canvas(),q=c.getContext('2d');polygon(q,p);q.clip();q.drawImage(src,0,0);return c}
  const near=patch(s.p),far=patch(s.q||s.p),body=canvas(),b=body.getContext('2d');b.drawImage(src,0,0);b.globalCompositeOperation='destination-out';b.fillStyle='#000';for(const p of s.q?[s.p,s.q]:[s.p]){polygon(b,p);b.fill()}
  if(!s.q){const q=far.getContext('2d');q.globalCompositeOperation='source-atop';q.fillStyle='rgba(25,15,8,.15)';q.fillRect(0,0,W,H)}
  src.width=src.height=0;
  return {near,far,body,s};
 }
 function draw(g,dir,frame){
  if(!parts.has(dir))parts.set(dir,prepare(dir));const {near,far,body,s}=parts.get(dir);
  const t=frame/16,side=Math.sin(dir*Math.PI/4),depth=Math.cos(dir*Math.PI/4);
  const foot=(phase)=>{let p=((phase%1)+1)%1;const stance=p<.56,u=stance?p/.56:(p-.56)/.44;return {stride:stance?1-2*u:-Math.cos(Math.PI*u),lift:stance?0:Math.sin(Math.PI*u)}};
  const a=foot(t),b=foot(t+.5),bob=(1-Math.cos(4*Math.PI*t))*.65;
  g.save();g.translate(0,9);g.scale(240/W,360/H);g.translate(0,-bob);
  function put(im,origin,pivot,f,hidden){g.save();g.translate(pivot[0]+side*f.stride*3,pivot[1]+depth*f.stride*3-f.lift*7+(hidden?1:0));g.rotate(-side*f.stride*.19);g.translate(-origin[0],-origin[1]);g.drawImage(im,0,0);g.restore()}
  put(far,s.q?s.b:s.a,s.b,b,!s.q);put(near,s.a,s.a,a,false);g.drawImage(body,0,0);g.restore();
 }
 draw.dispose=()=>{for(const p of parts.values())for(const c of [p.near,p.far,p.body])c.width=c.height=0;parts.clear()};return draw;
}

function approvedHerbalRig(assets,fallback,dialogue=false){
 // Use the native 320 x 480 directional artwork instead of the old 128 x 192 texture.
 // The logical 240 x 360 coordinates and ground anchor remain exactly the same.
 const canvas=document.createElement('canvas');canvas.width=dialogue?640:320;canvas.height=dialogue?960:480;
 const g=canvas.getContext('2d',{willReadFrequently:true});
 const ok=(name,w,h)=>assets[name]?.naturalWidth===w&&assets[name]?.naturalHeight===h;
 const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
 const gestures={invite:0,hello:1,teach:2,point:3,read:4,page:5,praise:6,warn:7,sow:8,water:9,prune:10,transplant:11,inspect:12,think:13,applause:14,farewell:15,help:3};
 let last='',start=null,previousTime=null,hdGait=null;
 function render(action='idle',t=performance.now()/1000,phase=0,side=1,pace=0,cue=null,heading='side',direction=null){
  if(start===null||t<previousTime)start=t;previousTime=t;
  const dir=Number.isInteger(direction)?((direction%8)+8)%8:heading==='back'?4:heading==='front'?0:side<0?6:2;
  let kind=ok('static-hd',320,3840)?'static-hd':'static',frame=0,gesture=gestures[action];
  if(dialogue&&gesture!==undefined&&ok('gestures',640,768)){
   kind='gestures';frame=gesture;
  }else if(dialogue&&ok('portrait',829,1414)){
   kind='portrait';
  }else if(!dialogue&&!reduced&&pace>.22&&ok('static-hd',320,3840)){
   kind='walk-hd';frame=((Math.floor(phase*16/(2*Math.PI))%16)+16)%16;
  }else if(!reduced&&pace>.22&&ok('walk',896,1536)){
   kind='walk';frame=((Math.floor(phase*7/(2*Math.PI))%7)+7)%7;
  }else if(kind==='static'&&!ok('static',128,1536)){
   if(ok('idle',1024,1536))kind='idle';
   else return fallback('idle',0,phase,side,pace,null,heading);
  }
  const blink=!reduced&&((kind==='static'||kind==='static-hd')&&professorEyeContours[dir]||kind==='portrait'&&ok('portrait-eyes',128,224))?professorBlinkPhase(t-start):0;
  const key=kind+':'+dir+':'+frame+':'+blink;if(key===last)return canvas;last=key;
  g.setTransform(canvas.width/240,0,0,canvas.height/360,0,0);
  g.clearRect(0,0,240,360);g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
  if(kind==='walk-hd'){
    if(!hdGait)hdGait=createProfessorHDGait(assets['static-hd']);
    hdGait(g,dir,frame);
  }else if(kind==='gestures'){
    g.drawImage(assets.gestures,(frame%4)*160,Math.floor(frame/4)*192,160,192,0,48,240,288);
  }else if(kind==='portrait'){
    // Exact approved high-resolution portrait, with only registered eye patches changing.
    const k=326/1414,x=(240-829*k)/2,y=354-326;
    g.drawImage(assets.portrait,x,y,829*k,1414*k);
    if(blink){
     const r=blink*56;
     g.drawImage(assets['portrait-eyes'],0,r,74,55,x+365*k,y+146*k,74*k,55*k);
     g.drawImage(assets['portrait-eyes'],80,r,48,50,x+467*k,y+143*k,48*k,50*k);
    }
  }else{
    const hd=kind==='static-hd',w=hd?320:128,h=hd?480:192;
    g.drawImage(assets[kind],(kind==='walk'?frame:0)*w,dir*h,w,h,0,9,240,360);
    if(blink)drawProfessorEyelids(g,dir,blink);
  }
  return canvas;
 }
 render.dispose=()=>{hdGait?.dispose();hdGait=null;canvas.width=canvas.height=0};return render;
}

function mountLiveGreenhouse(c){
 const h=section(c);addText(h,"Завантаження оранжереї…");
 (async()=>{try{
 const keys=['room','seats',...Object.keys(STATIONS)];
 const ims=Object.fromEntries(await Promise.all(keys.map(async k=>[k,await imgFromURL('./gh2/'+k+'.webp')])));
 const [sheet,stride]=await Promise.all(['tutor','tutor-stride'].map(k=>imgFromURL('./gh2/'+k+'.webp').catch(()=>null)));
 const newTutor=Object.fromEntries(await Promise.all(['static','idle','walk','gestures','static-hd','portrait','portrait-eyes'].map(async k=>[k,await imgFromURL('./professor-herbology/'+k+'.webp').catch(()=>null)])));
 const bg=ims.room,idle=await imgFromURL('./heroine-approved-game.webp');if(!h.isConnected)return;
 h.replaceChildren();h.className="live-library";h.style.cssText="position:absolute;inset:0;overflow:hidden;touch-action:none;background:#191610;z-index:100";
 const cv=el(h,"canvas","position:absolute;inset:0;width:100%;height:100%;touch-action:none"),ctx=cv.getContext("2d");cv.setAttribute("aria-label","Інтерактивна оранжерея");if(!ctx)throw Error("Canvas недоступний.");
 function sprite(o,im){
 const x=Math.round(o.x),y=Math.round(o.y),w=Math.round(o.w),ht=Math.round(o.h),mask=document.createElement('canvas');
 mask.width=w;mask.height=ht;
 const g=mask.getContext('2d',{willReadFrequently:true});
 if(o.u!=null)g.drawImage(im,o.u,o.v,100,124,0,0,w,ht);else g.drawImage(im,0,0,w,ht);
 const rgba=g.getImageData(0,0,w,ht).data,alpha=new Uint8Array(w*ht);
 for(let i=0;i<alpha.length;i++)alpha[i]=rgba[4*i+3];
 if(o.u==null)mask.width=mask.height=0;
 return {...o,x,y,w,h:ht,im:o.u!=null?mask:im,detail:o.key,alpha};
 }
 const tables=T.map((o,i)=>({...sprite(o,ims[o.key]),name:names[i],approach:approaches[i]}));
 const pose=approvedHerbalRig(newTutor,herbalRig(sheet,ims.teacher,stride));
 const teacher={name:'Професорка травознавства',detail:'teacher',x:814,y:580,side:-1,
   path:[],step:0,pace:0,heading:'side',direction:6,walkPhase:0,lastX:null,lastY:null,mode:'welcome',wait:.65,stop:0,gesture:'idle'};
 const patrol=[[716,494],[617,532],[602,735],[633,921],[838,894],[852,728],[831,535]];
 function beside(x,y,sx,sy,r=106){
   const options=[];
   for(const radius of [r,r*.75])for(const a of [0,Math.PI,-.42,Math.PI+.42,.42,Math.PI-.42,-.9,Math.PI+.9,.9,Math.PI-.9]){
     const u=x+Math.cos(a)*radius,v=y+Math.sin(a)*radius;
     if(valid(u,v)&&segment(x,y,u,v))options.push([u,v,Math.abs(y-v)*2+Math.hypot(u-sx,v-sy)+r-radius]);
   }
   return options.sort((a,b)=>a[2]-b[2])[0]?.slice(0,2)||[x,y];
 }
 function sendTutor(point,mode){
   const a=teacher;
   const path=findRoute(a.x,a.y,...point);
   // Collapse stair steps in the navigation mesh only where the entire segment is clear.
   a.path=[];
   let x=a.x,y=a.y;
   for(let j=0;j<path.length;){
     let k=path.length-1;
     while(k>j&&!segment(x,y,...path[k]))k--;
     a.path.push(path[k]);[x,y]=path[k];j=k+1;
   }
   a.mode=mode;a.wait=0;
 }
 function summon(){
   compact(false);clear();recenter(false);panelFor(teacher);
   button(pnl,'Скасувати',clear);
   sendTutor(beside(X,Y,teacher.x,teacher.y),'called');
 }
 function tutorTick(dt,moving){
   const a=teacher;
   const distance=()=>Math.hypot(a.x-X,a.y-Y);
   a.wait-=dt;
   if(a.mode==='welcome'&&a.wait<=0&&!moving&&!pending&&!selected){
     sendTutor(beside(X,Y,a.x,a.y),'welcomeWalk');
   }
   if(a.mode==='patrol'&&!a.path.length&&a.wait<=0){
     a.stop=(a.stop+1)%patrol.length;sendTutor(patrol[a.stop],'roam');
   }
   if(a.path.length){
     const [u,v]=a.path[0],dx=u-a.x,dy=v-a.y,n=Math.hypot(dx,dy);
     const speed=a.mode==='guide'?202:a.mode==='roam'?100:148;
     const brake=a.path.length===1?Math.min(1,.32+n/48):1;
     const d=Math.min(n,dt*speed*(.45+.55*a.pace)*brake);
     const x=a.x+dx*d/(n||1),y=a.y+dy*d/(n||1);
     if((Math.hypot(x-X,y-Y)<48&&distance()>Math.hypot(x-X,y-Y))||!valid(x,y))a.path=[];
     else{
       a.x=x;a.y=y;
       if(n>1){
         const ratio=Math.abs(dy)/(Math.abs(dx)+.001);
         if(ratio>1.3)a.heading=dy<0?'back':'front';
         else if(ratio<1.05)a.heading='side';
         if(a.heading==='side'&&Math.abs(dx)>1)a.side=Math.sign(dx);
       }
       a.step+=d*2*Math.PI/(a.heading==='side'?124:96);
       if(n<=d+.001)a.path.shift();
     }
   }
   a.pace+=(Number(a.path.length>0)-a.pace)*Math.min(1,dt*14);
   a.gesture='idle';
   if(a.path.length)return;
   a.pace=0;
   if(Math.abs(X-a.x)>25)a.side=Math.sign(X-a.x);
   if(a.mode==='called'){
     a.mode='talk';a.gesture='hello';
     dir=(Math.round(Math.atan2(a.x-X,a.y-Y)*4/Math.PI)+8)%8;
     launch(a);return;
   }
   if(a.mode==='welcomeWalk'&&distance()<160&&!moving&&!selected&&!pending){
     a.mode='greet';a.wait=4;
     panelFor(a);button(pnl,'Почати урок',()=>launch(a));button(pnl,'Пізніше',clear);
   }
   if(a.mode==='greet'&&a.wait>0){a.gesture='hello';return}
   if(a.mode==='guide'&&pending){a.gesture='teach';return}
   if(a.mode!=='patrol'&&a.mode!=='welcome'){
     if(selected===a)clear();
     a.mode='patrol';a.wait=3;
   }
 }
 function updateTutor(t){
   const a=teacher;
   // Same depth curve as the heroine, measured between crown and feet.
   a.h=.80*(166+112*Math.max(0,Math.min(1,(a.y-490)/555)));a.w=a.h*2/3;
   a.left=a.x-a.w*.5;a.top=a.y-a.h*354/360;
   const dx=a.lastX===null?0:a.x-a.lastX,dy=a.lastY===null?0:a.y-a.lastY,travel=Math.hypot(dx,dy);a.lastX=a.x;a.lastY=a.y;
   const active=travel>.015&&travel<30;
   if(active){
     a.direction=(Math.round(Math.atan2(dx,dy)*4/Math.PI)+8)%8;
     a.walkPhase=(a.walkPhase+travel*2*Math.PI/Math.max(20,a.h*.91*.72))%(2*Math.PI);
   }else if(['greet','talk','called','guide'].includes(a.mode)){
     if(Math.hypot(X-a.x,Y-a.y)>5)a.direction=(Math.round(Math.atan2(X-a.x,Y-a.y)*4/Math.PI)+8)%8;
   }
   a.im=pose(a.gesture,t/1000,a.walkPhase,a.side,active?1:0,null,a.heading,a.direction);
 }
 function drawTutor(){
   const a=teacher;
   ctx.save();ctx.fillStyle="#341c0d61";ctx.beginPath();ctx.ellipse(a.x,a.y,a.h*.116,a.h*.029,0,0,Math.PI*2);ctx.fill();
   if(selected===a){ctx.shadowColor='#ffe7a0';ctx.shadowBlur=14}
   ctx.drawImage(a.im,a.left,a.top,a.w,a.h);ctx.restore();
 }
 function tutorHit(x,y){
   const a=teacher;if(!a.im)return false;
   const w=a.im.width,ht=a.im.height,u=Math.floor((x-a.left)*w/a.w),v=Math.floor((y-a.top)*ht/a.h);
   return u>=0&&u<w&&v>=0&&v<ht&&a.im.getContext('2d').getImageData(u,v,1,1).data[3]>45;
 }

 const stools=seats.map(o=>({...sprite(o,ims.seats),owner:tables[Number(o.id.slice(4,6))-1]}));
 const drawWalk=createAcademyHeroineRoom(idle);
 const owner=typeof player==="undefined"?null:player;
 const restore=returnView?.owner===owner?returnView:null;
 returnView=null;
 const objects=[...tables,...cabinets,teacher];
 const art=Object.freeze({...ims});
 window.gardenArt=art;
 let pending=null,inStation=false,held=false;
 function remember(){
   returnView={owner,X,Y,dir,z,follow,viewX:(W/2-ox)/scale(),viewY:(H/2-oy)/scale(),choice:selected?.detail};
 }

 let X=724,Y=963,dir=4,cycle=0,rest=0,route=[],joy=[0,0],joyId=null,follow=true,z=1,base=1,ox=0,oy=0,W=1,H=1,dpr=1,dragPoint=null,pinching=false,lookX=0,lookY=0,selected=null,prev=0,raf=0,disposed=false,lastNav=0,lastGoal=null;
 if(restore){({X,Y,dir,z,follow}=restore);}if(!valid(X,Y)){X=724;Y=960;}
 const tools=toolbar(h),pnl=panel(h);
 function recenter(reset=true){
   follow=true;held=false;lookX=0;lookY=0;dragPoint=null;lastGoal=null;
   if(reset)z=1;
   ox=W/2-X*scale();oy=H*.55-Y*scale();limit();
   camera.textContent=mode();
 }
 const home=button(tools,"До героїні",()=>recenter());
 home.title="Повернути камеру та звичайний масштаб";

 button(tools,"← Територія",()=>{returnView=null;renderCampus();});
 button(tools,"−",()=>zoom(z/1.2)).ariaLabel="Віддалити";
 button(tools,"+",()=>zoom(z*1.2)).ariaLabel="Наблизити";
 function mode(){return follow?"Камера • слідом":"Камера • вільна";}
 const camera=button(tools,mode(),()=>{
   follow=!follow;dragPoint=null;clear();lookX=0;lookY=0;camera.textContent=mode();held=false;
   if(follow)recenter(false);
 });
 button(tools,"Героїня",()=>{remember();renderProfile(()=>renderLocation("greenhouse"));});
 button(tools,"Книги",()=>{compact(false);AcademyBooks.open()});
 button(tools,"Сумка" ,()=>{remember();renderInventory();});
 button(tools,"Практикум",()=>{compact(false);launch(teacher,"class")});
 function launchAdventure(reserve=false){
   if(inStation||!h.isConnected)return;compact(false);remember();clear();route=[];joy=[0,0];inStation=true;speech.hidden=true;
   if(!globalThis.GreenhouseEscape){inStation=false;return;}
   GreenhouseEscape.mount(h,()=>{inStation=false;prev=0;rendered='';teacher.mode='patrol';teacher.wait=5;cv.focus({preventScroll:true});},{reserve});
 }
 function openRareNursery(){
   if(inStation||!h.isConnected||!window.ReserveBotany)return;clear();route=[];joy=[0,0];inStation=true;h.inert=true;speech.hidden=true;
   const closed=()=>{inStation=false;h.inert=false;rendered='';cv.focus({preventScroll:true})};
   try{if(!ReserveBotany.open({onClose:closed}))closed()}catch(e){closed();console.warn(e)}
 }
 button(tools,"Ботанічна пригода",()=>launchAdventure(true));
 button(tools,"Втеча з оранжереї",()=>launchAdventure(false));
 const tutorButton=button(tools,"Професорка",summon);
 const speech=el(h,'div','position:absolute;z-index:6;pointer-events:none;max-width:min(200px,55vw);padding:9px 13px;border:1px solid #c2a778;border-radius:14px;background:#fcf1d9;color:#354331;box-shadow:0 3px 12px #1a251b44;font:14px Georgia,serif;text-align:center;transform:translate(-50%,-100%);');
 speech.hidden=true;
 const speechText=el(speech,'span','display:block');
 el(speech,'span','position:absolute;left:calc(50% - 5px);bottom:-6px;width:10px;height:10px;background:#fcf1d9;border-right:1px solid #c2a778;border-bottom:1px solid #c2a778;transform:rotate(45deg)');
 function updateTutorSpeech(){
   const a=teacher,k=scale();
   const line=a.mode==='greet'?'Вітаю! Підійди ближче, сьогодні досліджуємо рослини.':a.mode==='guide'?'Ходімо до робочого столу.':a.mode==='talk'?'Почнімо наш урок!':'';
   if(!line||inStation){speech.hidden=true;return}
   const x=a.x*k+ox,y=(a.y-a.h*.83)*k+oy;
   if(x<0||x>W||y<30||y>H){speech.hidden=true;return}
   speech.hidden=false;if(speechText.textContent!==line)speechText.textContent=line;
   speech.style.left=Math.max(95,Math.min(W-95,x))+'px';speech.style.top=Math.max(105,y-8)+'px';
 }
 const stations=button(tools,"Станції",()=>showMap());
 const more=button(tools,"Меню",()=>compact(!expanded));
 let expanded=false;
 function compact(open=false){
   expanded=open;
   const tight=tools.clientWidth<675;
   more.hidden=!tight;
   more.textContent=expanded?"Згорнути":"Меню";
   more.setAttribute("aria-expanded",String(expanded));
   for(const b of tools.children){
     if(b===more)continue;
     const always=b===tutorButton||b===stations||(b===home&&tools.clientWidth>=410);
     b.hidden=tight&&!always&&!expanded;
     b.style.order=tight&&!always?"1":"0";
   }
 }
 let detailView=null;
 function closeDetail(){
   detailView?.remove();detailView=null;cv.focus({preventScroll:true});
 }
 function overlay(name){
   route=[];dragPoint=null;lastGoal=null;pending=null;
   if(detailView)closeDetail();
   const d=detailView=el(h,"div","position:absolute;inset:calc(7px + env(safe-area-inset-top)) calc(8px + env(safe-area-inset-right)) calc(7px + env(safe-area-inset-bottom)) calc(8px + env(safe-area-inset-left));background:#142b25f7;border:1px solid #c7a76c;border-radius:12px;padding:8px;display:flex;flex-direction:column;z-index:10;touch-action:pan-x pan-y;color:#f5e5c4");
   d.setAttribute("role","dialog");d.setAttribute("aria-label",name);
   const row=el(d,"div","display:flex;gap:6px;flex-wrap:wrap;align-items:center;padding:2px 2px 8px");
   const title=addText(row,name,"strong");title.style.cssText="flex:1;min-width:100px;font-size:16px";
   button(row,"Закрити ✕",closeDetail).focus({preventScroll:true});
   const body=el(d,"div","flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;touch-action:pan-x pan-y");
   return {d,row,body};
 }
 function showMap(){
   compact(false);const {body}=overlay("Робочі місця");
   body.style.cssText+=";display:grid;grid-template-columns:repeat(auto-fit,minmax(min(224px,100%),1fr));gap:7px";
   for(const o of [teacher,...cabinets,...tables]){
     const b=button(body,o.name,()=>{closeDetail();select(o);});
     b.style.cssText+=";display:flex;align-items:center;gap:12px;text-align:left";
     const im=el(b,"canvas","position:static;width:70px;height:78px;background:transparent;flex:none;min-height:0");
     im.width=140;im.height=156;
     const a=ims[o.detail],s=Math.min(im.width/a.width,im.height/a.height);
     im.getContext("2d").drawImage(a,(im.width-a.width*s)/2,(im.height-a.height*s)/2,a.width*s,a.height*s);
     b.prepend(im);
   }
 }
 function showDetail(o){
   const im=ims[o.detail],{row,body}=overlay(o.name);
   const canvas=el(body,"canvas","display:block;position:static;width:100%;max-width:none;height:auto;min-height:0;background:transparent;touch-action:pan-x pan-y;cursor:zoom-in");
   canvas.width=im.naturalWidth;canvas.height=im.naturalHeight;
   canvas.getContext("2d").drawImage(im,0,0);
   let level=1;
   function zoomDetail(n,x=body.clientWidth/2,y=body.clientHeight/2){
     const before=level;level=Math.max(1,Math.min(4,n));
     const cx=body.scrollLeft+x,cy=body.scrollTop+y;
     canvas.style.width=level*100+"%";
     body.scrollLeft=cx*level/before-x;body.scrollTop=cy*level/before-y;
     canvas.style.cursor=level===1?"zoom-in":"zoom-out";
   }
   canvas.onclick=e=>{const r=body.getBoundingClientRect();zoomDetail(level===1?2.5:1,e.clientX-r.left,e.clientY-r.top);};
   button(row,"−",()=>zoomDetail(level/1.4)).ariaLabel="Зменшити предмет";
   button(row,"+",()=>zoomDetail(level*1.4)).ariaLabel="Збільшити предмет";
   button(row,STATIONS[o.detail]==="seed"?"До лотка":"До роботи",()=>{closeDetail();launch(o);});
 }
 function launch(o,action=STATIONS[o.detail]){
   if(inStation||!h.isConnected)return;
   if(typeof window.openGardenStation!=="function"){showDetail(o);return;}
   inStation=true;speech.hidden=true;held=true;route=[];pending=null;dragPoint=null;joy=[0,0];
   h.inert=true;
   const closed=(tableKey,station)=>{
     if(!inStation)return;inStation=false;h.inert=false;
     if(h.isConnected){
       cv.focus({preventScroll:true});rendered='';
       const target=tables.find(t=>t.key===tableKey);
       if(target){
         select(target,station);
         if(pending)sendTutor(beside(...target.approach,teacher.x,teacher.y),'guide');
       }else if(o===teacher){clear();teacher.mode='patrol';teacher.wait=5;}
       else offer(o);
     }
   };
   try{window.openGardenStation(action,closed,approvedHerbalRig(newTutor,herbalRig(sheet,ims.teacher),true));}
   catch(error){closed();addText(pnl,"Не вдалося відкрити станцію. Повтори спробу.");console.error(error);}
 }
 const pad=el(h,"div","position:absolute;left:calc(14px + env(safe-area-inset-left,0px));bottom:calc(env(safe-area-inset-bottom,0px) + 14px);width:96px;height:96px;border-radius:50%;background:#172a27a8;border:1px solid #c7a76c;z-index:5;touch-action:none");
 const stick=el(pad,"div","position:absolute;left:29px;top:29px;width:36px;height:36px;border-radius:50%;background:#d3b479c9;border:1px solid #f3d9a8");
 cv.tabIndex=-1;cv.style.outline="none";let firstSize=true;const scale=()=>base*z;function limit(){const s=scale();ox=Math.max(W-SW*s,Math.min(0,ox));oy=Math.max(H-SH*s,Math.min(0,oy));}function resize(){
   const r=h.getBoundingClientRect();
   const px=firstSize?(restore?.viewX??X):(W/2-ox)/scale();
   const py=firstSize?(restore?.viewY??Y):(H/2-oy)/scale();
   rendered="";compact(false);
   const rotated=!firstSize && (W>H)!==(r.width>r.height);
   W=Math.max(1,r.width);H=Math.max(1,r.height);
   dpr=Math.min(3,window.devicePixelRatio||1);cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);
   base=Math.max(W/SW,H/SH);z=Math.max(1,Math.min(z,H*.82/(base*278)));ox=W*.5-(rotated?X:px)*scale();oy=H*.5-(rotated?Y:py)*scale();limit();firstSize=false;
 }
 function keepInFrame(){
   const s=scale(),ht=166+112*Math.max(0,Math.min(1,(Y-490)/555));
   const margin=Math.min(W*.25,ht*s*.29+12);
   const upper=Math.min(H*.72,ht*s*.87+Math.min(65,H*.15));
   const lower=Math.max(upper,H-ht*s*.13-14);
   const ax=X*s+ox,ay=Y*s+oy;
   ox+=Math.max(margin,Math.min(W-margin,ax))-ax;
   oy+=Math.max(upper,Math.min(lower,ay))-ay;
 }
 function zoom(next,x=W/2,y=H/2){
   const old=scale();
   z=Math.max(1,Math.min(3,H*.82/(base*278),next));
   const r=scale()/old;
   ox=x-(x-ox)*r;oy=y-(y-oy)*r;
   if(follow){held=false;keepInFrame();}
   limit();
 }
 function clear(){
 if(['called','greet','guide','welcomeWalk','talk'].includes(teacher.mode)){
   teacher.mode='patrol';teacher.path=[];teacher.wait=3;
 }
 pending=null;route=[];selected=null;pnl.hidden=true;pnl.replaceChildren();}
 function panelFor(o){
   selected=o;pnl.replaceChildren();pnl.hidden=false;
   const title=addText(pnl,o.name,"strong");
   title.style.cssText="display:block;font-size:14px;margin-bottom:5px";
   if(o===teacher){button(pnl,"Ботанічна пригода",()=>launchAdventure(true));button(pnl,"Рідкісні рослини",openRareNursery);}
 }
 function offer(o){
   panelFor(o);
   {
     button(pnl,STATIONS[o.detail]==="seed"?"Насіння":"До роботи",()=>launch(o));
     if(o.detail==="table4")button(pnl,"Підготовка",()=>launch(o,"prep"));
     button(pnl,"Огляд",()=>showDetail(o));
   }
   button(pnl,"✕",clear).ariaLabel="Скасувати";
 }
 function select(o,station){
   if(o===teacher){summon();return;}
   clear();held=false;
   
   const point=o.approach||approachPoints(o.poly)
     .sort((a,b)=>Math.hypot(a[0]-X,a[1]-Y)-Math.hypot(b[0]-X,b[1]-Y))[0];
   if(!point||!valid(...point))return;
   pending={o,point,station};panelFor(o);
   if(Math.hypot(X-point[0],Y-point[1])<42){arrive();return;}
   button(pnl,"Скасувати підхід",clear);
   navigate(...point);
 }
 function arrive(){
   const {o,point,station}=pending;pending=null;route=[];
   if(Math.hypot(X-point[0],Y-point[1])>42){clear();return;}
   const [cx,cy]=o.im?[o.x+o.w/2,o.y+o.h/2]:[o.poly[0][0],o.poly[0][1]];
   dir=(Math.round(Math.atan2(cx-X,cy-Y)*4/Math.PI)+8)%8;
   // A quick menu jump can start out of frame in free camera mode.
   const ax=X*scale()+ox,ay=Y*scale()+oy;
   if(ax<36||ax>W-36||ay<75||ay>H-25){ox=W/2-X*scale();oy=H*.57-Y*scale();limit();}
   held=true;
   if(cabinets.includes(o)){offer(o);showDetail(o);}
   else launch(o,station);
 }
 const NX=80,NY=60,grid=roomGrid??=Array.from({length:NX*NY},(_,i)=>{const x=((i%NX)+.5)*SW/NX,y=(Math.floor(i/NX)+.5)*SH/NY;return {x,y,ok:valid(x,y)};});
 function navigate(x,y){route=findRoute(X,Y,x,y);}
 function findRoute(X,Y,x,y){let route=[];if(valid(x,y)&&segment(X,Y,x,y)){return [[x,y]];}let start=-1,best=Infinity;grid.forEach((g,i)=>{if(!g.ok)return;const d=Math.hypot(g.x-X,g.y-Y);if(d<best&&segment(X,Y,g.x,g.y)){start=i;best=d;}});if(start<0)return [];const prior=new Int32Array(grid.length).fill(-1),q=[start];prior[start]=start;let goal=start,dist=Infinity;
 for(let k=0;k<q.length;k++){const i=q[k],a=grid[i],d=Math.hypot(a.x-x,a.y-y);if(d<dist){dist=d;goal=i;}const col=i%NX,row=Math.floor(i/NX);for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){const u=col+dx,v=row+dy;if(u<0||u>=NX||v<0||v>=NY)continue;const j=v*NX+u,b=grid[j];if(prior[j]>=0||!b.ok||!segment(a.x,a.y,b.x,b.y))continue;prior[j]=i;q.push(j);}}
 const rev=[];for(let i=goal;;i=prior[i]){rev.push([grid[i].x,grid[i].y]);if(i===start)break;}route=rev.reverse();if(Math.hypot(route[0][0]-X,route[0][1]-Y)<3)route.shift();const last=route[route.length-1]||[X,Y];if(valid(x,y)&&segment(last[0],last[1],x,y))route.push([x,y]);return route;}
 // Yield along the nearest free tangent, without blocking a guided route.
 function yieldSpace(x,y){
   const a=teacher,dx=a.x-x,dy=a.y-y,r=Math.hypot(dx,dy);
   if(r>=42||r>=Math.hypot(a.x-X,a.y-Y))return true;
   const shift=42-r;
   for(const angle of [0,.8,-.8,1.3,-1.3]){
     const dir=Math.atan2(dy,dx)+angle,d=Math.min(8,shift/Math.cos(angle)+.1);
     const u=a.x+d*Math.cos(dir),v=a.y+d*Math.sin(dir);
     if(valid(u,v)&&Math.hypot(u-x,v-y)>r){
       a.x=u;a.y=v;a.step+=d*.078;a.pace=.6;
       if(a.mode==='roam')a.path=[];
       return true;
     }
   }
   return false;
 }
 function walk(dx,dy){const n=Math.max(1,Math.ceil(Math.hypot(dx,dy)/4));for(let i=0;i<n;i++){const a=dx/n,b=dy/n;if(valid(X+a,Y+b)&&yieldSpace(X+a,Y+b)){X+=a;Y+=b;}else if(valid(X+a,Y)&&yieldSpace(X+a,Y))X+=a;else if(valid(X,Y+b)&&yieldSpace(X,Y+b))Y+=b;else break;}}
 function pick(x,y){for(const o of [...paintOrder].reverse()){if(o===teacher){if(tutorHit(x,y))return o;continue;}const u=Math.floor(x-o.x),v=Math.floor(y-o.y);if(u>=0&&v>=0&&u<o.w&&v<o.h&&o.alpha[v*o.w+u]>80)return o.owner||o;}return null;}
 function drawTable(o){if(selected===o){ctx.save();ctx.shadowColor="#ffe7a0";ctx.shadowBlur=14;ctx.drawImage(o.im,o.x,o.y,o.w,o.h);ctx.restore();}ctx.drawImage(o.im,o.x,o.y,o.w,o.h);}
 // Use the nearest visible foot of each table/stool at the hero’s horizontal position.
 function inFrontOf(o,x,y){
   if(y>=o.depth)return true;
   let near=-Infinity;
   for(let i=0;i<o.poly.length;i++){
     const [a,b]=o.poly[i],[c,d]=o.poly[(i+1)%o.poly.length];
     if(x>=Math.min(a,c)&&x<=Math.max(a,c)){
       near=Math.max(near,c===a?Math.max(b,d):b+(x-a)*(d-b)/(c-a));
     }
   }
   return near===-Infinity ? y>o.y+o.h*.63 : y>=near;
 }
 const sorted=[...tables,...stools].sort((a,b)=>a.depth-b.depth),paintOrder=[];
 let rendered="";
 const toQuarter=x=>Math.round(x*4);
 function paint(t){if(disposed||!h.isConnected){dispose();return;}raf=requestAnimationFrame(paint);const dt=Math.min(.04,Math.max(0,(t-prev)/1000||0));prev=t;if(document.hidden||detailView||inStation)return;let dx=0,dy=0,manual=!pinching&&Math.hypot(...joy)>.08;
 if(pinching){route=[];}else if(manual){route=[];dx=joy[0];dy=joy[1];}else if(dragPoint&&follow){
  const gx=(dragPoint[0]-ox)/scale(),gy=(dragPoint[1]-oy)/scale();
  if(Math.hypot(gx-X,gy-Y)<Math.max(4,9/scale())){route=[];lastGoal=null;}
  else if(valid(gx,gy)&&segment(X,Y,gx,gy)){route=[[gx,gy]];lastGoal=null;}
  else if(t-lastNav>180&&(!lastGoal||Math.hypot(gx-lastGoal[0],gy-lastGoal[1])>20||!route.length)){lastNav=t;lastGoal=[gx,gy];navigate(gx,gy);}
 }
 if(!pinching&&!manual&&route.length){let p=route[0];if(Math.hypot(p[0]-X,p[1]-Y)<3){route.shift();p=route[0];}if(p){dx=p[0]-X;dy=p[1]-Y;}}
 const n=Math.hypot(dx,dy),oldX=X,oldY=Y;if(n>.001){const step=manual?150*dt*Math.min(1,n):Math.min(150*dt,n);walk(dx/n*step,dy/n*step);}const moved=Math.hypot(X-oldX,Y-oldY),moving=moved>.02;
 if(moving){dir=(Math.round(Math.atan2(X-oldX,Y-oldY)*4/Math.PI)+8)%8;cycle+=moved/55;rest=0;}else{rest+=dt/.30;if(!manual&&n>1&&dt>0&&moved<.001)route=[];}
 if(moving){
   held=false;
   if(!follow){
     const x=X*scale()+ox,y=Y*scale()+oy;
     if(x<0||x>W||y<0||y>H)recenter(false);
   }
 }
 if(follow&&!pinching&&!held){const s=scale(),ease=1-Math.exp(-dt*7),lead=1-Math.exp(-dt*5);lookX+=((moving?(X-oldX)/(moved||1)*W*.065:0)-lookX)*lead;lookY+=((moving?(Y-oldY)/(moved||1)*H*.055:0)-lookY)*lead;ox+=(W*.50-X*s-lookX-ox)*ease;oy+=(H*.55-Y*s-lookY-oy)*ease;}
 if(follow)keepInFrame();
 limit();
 tutorTick(dt,moving);if(inStation)return;
 const frame=[teacher.x,teacher.y,teacher.mode,Math.floor(t/50),toQuarter(ox),toQuarter(oy),z,W,H,dpr,X,Y,dir,Math.floor(rest)%12,selected?.detail].join(",");
 if(!moving&&!pending&&frame===rendered)return;
 rendered=moving?"":frame;
 ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle="#191610";ctx.fillRect(0,0,W,H);ctx.save();ctx.translate(ox,oy);ctx.scale(scale(),scale());ctx.drawImage(bg,0,0,SW,SH);
 if(cabinets.includes(selected)){
  ctx.save();ctx.beginPath();selected.poly.forEach(([x,y])=>ctx.lineTo(x,y));ctx.closePath();
  ctx.fillStyle="rgba(255,215,120,.12)";ctx.shadowColor="#ffe99d";ctx.shadowBlur=10;ctx.fill();ctx.restore();
 }
 updateTutor(t);updateTutorSpeech();paintOrder.length=0;
 const first=teacher.y<=Y?teacher:{x:X,y:Y},second=first===teacher?{x:X,y:Y}:teacher;
 function layer(o){paintOrder.push(o);if(o===teacher)drawTutor();else drawTable(o)}
 function drawCharacter(actor){
 if(actor===teacher){layer(actor);return;}
 
 const ht=166+112*Math.max(0,Math.min(1,(Y-490)/555)),w=ht*192/304;ctx.fillStyle="rgba(30,18,8,.35)";ctx.beginPath();ctx.ellipse(X,Y,ht*175/304*.105,ht*175/304*.035,0,0,Math.PI*2);ctx.fill();drawWalk(ctx,dir,cycle,X,Y,ht/304,moving,[X,Y,ht*175/304]);
 }
 for(const o of sorted)if(inFrontOf(o,first.x,first.y))layer(o);
 drawCharacter(first);
 for(const o of sorted)if(!inFrontOf(o,first.x,first.y)&&inFrontOf(o,second.x,second.y))layer(o);
 drawCharacter(second);
 for(const o of sorted)if(!inFrontOf(o,first.x,first.y)&&!inFrontOf(o,second.x,second.y))layer(o);
 ctx.restore();if(pending&&!route.length&&!pinching&&!manual&&!pointers.size)arrive();}
 const pointers=new Map();let start=null,pinch=null,hadPinch=false;
 const point=e=>{const r=cv.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top];};
 function tap(x,y){
   x=(x-ox)/scale();y=(y-oy)/scale();
   const o=pick(x,y)||cabinets.find(c=>inside(x,y,c.poly));
   if(o)select(o);
   else {clear();navigate(x,y);}
 }
 cv.onpointerdown=e=>{e.preventDefault();if(expanded)compact(false);cv.setPointerCapture(e.pointerId);const p=point(e);pointers.set(e.pointerId,p);
  if(pointers.size===1){hadPinch=false;start={p,ox,oy,m:false};}
  else if(pointers.size===2){const [a,b]=[...pointers.values()];pinch={d:Math.max(1,Math.hypot(a[0]-b[0],a[1]-b[1])),z};hadPinch=true;pinching=true;clear();dragPoint=null;route=[];start=null;lastGoal=null;}
 };
 cv.onpointermove=e=>{if(!pointers.has(e.pointerId))return;const p=point(e);pointers.set(e.pointerId,p);
  if(pinch&&pointers.size>=2){const [a,b]=[...pointers.values()];zoom(pinch.z*Math.hypot(a[0]-b[0],a[1]-b[1])/pinch.d,(a[0]+b[0])/2,(a[1]+b[1])/2);return;}
  if(!start||hadPinch)return;const dx=p[0]-start.p[0],dy=p[1]-start.p[1];
  if(Math.hypot(dx,dy)>7&&!start.m){start.m=true;clear();route=[];lastGoal=null;lastNav=0;}
  if(start.m){if(follow){dragPoint=p;}else{ox=start.ox+dx;oy=start.oy+dy;limit();}}
 };
 function endPointer(e,click){if(!pointers.has(e.pointerId))return;const p=point(e);pointers.delete(e.pointerId);
  if(pinch&&pointers.size<2)pinch=null;
  if(!pointers.size){if(click&&!hadPinch&&start&&!start.m)tap(...p);if(start?.m&&follow)route=[];dragPoint=null;lastGoal=null;start=null;pinching=false;hadPinch=false;}
 }
 cv.onpointerup=e=>endPointer(e,true);cv.onpointercancel=cv.onlostpointercapture=e=>endPointer(e,false);
 cv.onwheel=e=>{e.preventDefault();zoom(z*Math.exp(-e.deltaY*.002),...point(e));};
 function moveJoy(e){if(!follow)recenter(false);const r=pad.getBoundingClientRect(),a=(e.clientX-r.left-r.width/2)/(r.width*.34),b=(e.clientY-r.top-r.height/2)/(r.height*.34),n=Math.max(1,Math.hypot(a,b));joy=[a/n,b/n];stick.style.transform="translate("+joy[0]*29+"px,"+joy[1]*29+"px)";route=[];dragPoint=null;lastGoal=null;clear();}
 pad.onpointerdown=e=>{if(joyId!==null)return;e.preventDefault();joyId=e.pointerId;pad.setPointerCapture(joyId);moveJoy(e);};pad.onpointermove=e=>{if(e.pointerId===joyId)moveJoy(e);};pad.onpointerup=pad.onpointercancel=pad.onlostpointercapture=e=>{if(e.pointerId!==joyId)return;joyId=null;joy=[0,0];stick.style.transform="";};
 const ro=new ResizeObserver(resize);ro.observe(h);resize();
 if(restore){
   held=true;
   const choice=objects.find(o=>o!==teacher&&o.detail===restore.choice);
   if(choice&&(choice.approach?[choice.approach]:approachPoints(choice.poly)).some(a=>Math.hypot(X-a[0],Y-a[1])<42))offer(choice);
 }
const mo=new MutationObserver(()=>{if(!h.isConnected)dispose();});mo.observe(c,{childList:true});function dispose(){if(disposed)return;disposed=true;if(window.gardenArt===art)delete window.gardenArt;cancelAnimationFrame(raf);ro.disconnect();mo.disconnect();
 drawWalk.dispose?.();pose.dispose?.();if(teacher.im)teacher.im.width=teacher.im.height=0;cv.width=cv.height=0;
 for(const o of stools)o.im.width=o.im.height=0;
 for(const o of sorted)o.alpha=null;
 for(const img of [idle,...Object.values(ims)]){
   img.onload=img.onerror=null;img.removeAttribute("src");
 }
}raf=requestAnimationFrame(paint);
 }catch(e){if(!h.isConnected)return;$("game-screen").classList.remove("library-full");h.replaceChildren();addText(h,e.message||"Не вдалося відкрити оранжерею.");addButton(h,"← Територія",renderCampus);addButton(h,"Спробувати ще",()=>renderLocation("greenhouse"));}
 })();
}
Object.assign(globalThis,{mountLiveGreenhouse});
})();
