/* Greenhouse Escape — fixed-step side-scrolling physics. World units are pixels. */
(function(G){
'use strict';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), approach=(v,t,d)=>v<t?Math.min(t,v+d):Math.max(t,v-d);
const cfg=Object.freeze({walk:245,run:380,airWalk:240,airRun:365,groundAccel:3150,airAccel:2700,brake:6500,airBrake:5200,groundTurn:7800,airTurn:6500,gravity:1350,fallGravity:1600,apexGravity:1250,jump:615,coyote:.105,buffer:.11,glide:92,fallCap:650,jumpMin:.065});
const surface=(o,x)=>o.y+(o.slope||0)*clamp((x-o.x)/o.w,0,1);
const overlap=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
function firstLevel(){
 const platforms=[],sparks=[],plants=[],spirits=[],vines=[],checkpoints=[];
 const add=(x,y,w,kind='ground',o={})=>{const p={x,y,w,h:kind==='wall'?180:kind==='ground'?130:24,kind,baseX:x,baseY:y,...o};platforms.push(p);return p};
 const trail=(x,y,n,dx=32,dy=0)=>{for(let i=0;i<n;i++)sparks.push({x:x+i*dx,y:y+i*dy,got:false})};
 const ground=(x,w,y=410)=>add(x,y,w);
 ground(0,640);add(200,340,115,'leaf',{flex:9});add(315,340,105,'slope',{slope:-55});add(420,285,112,'leaf',{flex:8});trail(235,310,3);trail(455,252,3);
 ground(760,540);add(605,393,115,'mushroom',{bounce:830});trail(665,245,5,36,-10);
 add(950,300,130,'moving',{amp:75,period:2.1});add(1155,240,100,'leaf',{flex:10});spirits.push({x:1200,y:205,secret:true,got:false});
 ground(1450,650);add(1290,365,145,'moving',{amp:48,period:1.55});checkpoints.push({x:1510,y:410});
 plants.push({x:1660,y:350,w:55,h:60,kind:'bud'});plants.push({x:1830,y:360,w:52,h:50,kind:'flower'});trail(1580,370,8);
 add(1950,275,138,'leaf',{flex:10});add(2060,300,90,'mushroom',{bounce:850});vines.push({x:2280,y:105,length:200});
 add(2160,405,115,'moving',{amp:30,period:1.9});add(2300,365,120,'leaf');ground(2430,620);trail(2325,264,3);spirits.push({x:2540,y:374,got:false});
 add(2700,340,140,'leaf',{flex:10});add(2850,310,90,'fold',{period:2.2});add(2870,270,120,'leaf',{flex:8});spirits.push({x:2925,y:235,secret:true,got:false});
 add(3050,390,110,'mushroom',{bounce:800});ground(3190,800);add(3310,292,160,'wall',{h:72,solid:true});plants.push({x:3670,y:348,w:65,h:62,kind:'flower'});
 checkpoints.push({x:3240,y:410});trail(3210,376,7);ground(4110,550);add(3980,375,130,'leaf');add(4030,278,145,'growth',{growth:0,active:false});plants.push({x:3900,y:356,w:42,h:54,kind:'growth',targetX:4030});trail(4000,332,6);
 add(4360,335,115,'moving',{amp:38,ampY:24,period:2.3});spirits.push({x:4410,y:302,got:false});
 ground(4780,620);add(4660,385,120,'mushroom',{bounce:780});trail(4785,370,8);checkpoints.push({x:4830,y:410});
 ground(5510,710);add(5385,380,125,'leaf');plants.push({x:5710,y:350,w:55,h:60,kind:'bud'});trail(5550,372,12);
 return {width:6220,finish:6090,platforms,sparks,plants,spirits,vines,checkpoints,chaseStart:4850};
}
const chapters=[
 ["Королівська оранжерея","forest.webp","Досліджуй оранжерею та живі мости","#c7b66b"],
 ["Королівство гігантських грибів","dusk.webp","Стрибай між пружними грибами","#d9a276"],
 ["Лабіринт живого коріння","moss.webp","Знайди печатку внизу і повернися до верхніх воріт","#d88d9b"],
 ["Озеро отруйних лілій","falls.webp","Долай озеро по плавучих лататтях","#98bd7d"],
 ["Вежа нескінченних ліан","forest.webp","Піднімайся ярусами до вершини","#86d0d5"],
 ["Оранжерея догори дриґом","dusk.webp","Відкривай світлові брами дзеркального світу","#c6a579"],
 ["Світ під листком","moss.webp","Точні стрибки між пелюстками","#baa2d9"],
 ["Танець зачарованих квітів","dusk.webp","Рухайся в такт музичним платформам","#9ec9eb"],
 ["Лють королеви оранжереї","forest.webp","Тікай від живого коріння","#e5b675"],
 ["Серце зачарованої оранжереї","forest.webp","П’ять випробувань для відновлення рівноваги","#f6d996"],
 ['Танець зачарованої оранжереї','moss.webp','Бонусне ритмічне випробування','#e7c2ef']
];
const layouts=[
 null,
 [[0,460],[630,410],[1190,460],[1800,390],[2350,470],[2990,410],[3550,490],[4210,520]],
 [[0,670],[790,550],[1470,760],[2360,540],[3020,790],[3950,650]],
 [[0,510],[650,450],[1240,520],[1900,440],[2480,620],[3240,450],[3830,730]],
 [[0,450],[590,390],[1120,440],[1710,380],[2240,490],[2870,420],[3430,500],[4070,630]],
 [[0,780],[920,460],[1510,710],[2360,560],[3060,800],[4000,680]],
 [[0,510],[650,480],[1270,510],[1920,420],[2480,610],[3230,460],[3830,820]],
 [[0,610],[750,470],[1360,570],[2070,450],[2660,610],[3410,530],[4080,650]],
 [[0,500],[640,560],[1340,480],[1960,570],[2670,440],[3250,550],[3940,700]],
 [[0,820],[960,700],[1800,710],[2650,700],[3490,710],[4340,800]],
 [[0,520],[660,500],[1300,520],[1960,510],[2610,520],[3270,520],[3930,620]]
];
// Reusable interactive exploration features. Existing routes remain accessible.
const flora=[
 {id:'sunfern',name:'Сонячна папороть',text:'Росте на високих освітлених гілках. Її пилок підтримує магію росту; листя додають до світлових настоїв.'},
 {id:'moonseed',name:'Місячне насіння',text:'Дозріває в затінених кореневих печерах. У фантазійному світі академії його використовують для живих мостів.'},
 {id:'windbell',name:'Вітряний дзвіночок',text:'Живе у висотних потоках. Пелюстки спрямовують повітря та допомагають у магії планерування.'}
];
function enrichLevel(L){
 const id=L.id||0;L.sections=[];L.collectibles=[];L.interactives=[];L.bounds={top:-360,bottom:820};
 const add=(x,y,w,kind='leaf',o={})=>{const p={x,y,w,h:24,kind,baseX:x,baseY:y,...o};L.platforms.push(p);return p};
 const item=(x,y,kind,extra={})=>L.collectibles.push({x,y,kind,got:false,...extra});
 const zone=(x,y,w,h,kind,extra={})=>L.interactives.push({x,y,w,h,kind,...extra});
 // Three-tier discovery loop: climb at the right, return left on upper branches, unlock the lower shortcut.
 if(id===0){
   L.sections=[{x:0,name:'Перші кроки'},{x:605,name:'Грибний підйом'},{x:1450,name:'Живі квіти'},{x:2430,name:'Верхні гілки'},{x:3190,name:'Таємна печера'},{x:4780,name:'Втеча від коріння'}];
   add(2865,172,140,'leaf',{flex:7});add(3020,75,120,'moving',{amp:9,ampY:16,period:1.6});add(2800,-8,190,'leaf');add(2580,-90,205,'leaf');add(2430,-90,120,'leaf');
   item(2490,-125,'plant',{id:'sunfern'});item(2660,-125,'seed',{id:'bridgeSeed'});
   add(2510,-15,85,'leaf');add(2380,70,100,'leaf');
   // Optional cave below existing gap. A collapsible entrance and a rising flower lead back to the main route.
   add(3996,465,108,'fragile',{breakAfter:.55});add(3910,590,350,'ground',{h:120});add(4180,520,105,'leaf');
   item(3950,552,'plant',{id:'moonseed'});item(4070,552,'crystal',{id:'caveCrystal'});
   zone(4145,405,145,185,'wind',{lift:1700});
   // Clearly marked optional time-saving high bridge.
   add(3820,226,125,'leaf');add(3955,210,190,'growth',{growth:0,active:false,seedBridge:true});
   zone(3790,180,60,55,'planter',{seed:'bridgeSeed',targetX:3955});
   item(4130,175,'crystal',{id:'upperCrystal'});
 }else{
   const spans=L.platforms.filter(o=>o.kind==='ground').sort((a,b)=>a.x-b.x);
   L.sections=spans.map((o,i)=>({x:o.x,name:['Вступ','Випробування','Розгалуження','Верхні яруси','Таємні стежки','Фінальний маршрут'][Math.min(i,5)]}));
   if(spans.length>=4){
     const x=spans[2].x;
     add(x+260,160,130,'leaf');add(x+380,60,125,'moving',{amp:12,ampY:18,period:1.6});add(x+155,-20,205,'leaf');add(x-40,-94,175,'leaf');
     item(x+20,-130,'plant',{id:'windbell'});item(x+210,-55,'crystal',{id:'chapterCrystal'+id});
     zone(x+420,100,95,250,'wind',{lift:1550});
   }
 }
 return L;
}
const courses={"1":{"mode":"bounce","path":[[0,410,330],[390,400,130,"mushroom",790],[570,300,150],[785,210,120,"mushroom",820],[955,110,170],[1190,40,130],[1400,130,135,"mushroom",730],[1585,210,160],[1810,135,125,"mushroom",785],[2010,55,180],[2260,135,165],[2490,230,130,"mushroom",750],[2680,300,195],[2950,410,320]],"sections":["Грибні ворота","Перший відскок","Грибні верхівки","Міст над прірвою","Пружні каскади","Спуск до галявини"],"stops":[0,2,4,7,9,13]},"2":{"mode":"return","path":[[0,410,300],[355,490,180],[595,570,190],[845,645,200],[1110,720,200],[1370,755,250],[1650,700,160],[1450,610,140],[1240,520,150],[1030,430,155],[820,340,155],[610,250,155],[400,160,155],[180,70,165],[0,-20,125]],"sections":["Вхід до коренів","Глибокий тунель","Кам’яне озеро","Печатка коренів","Зворотний підйом","Верхні ворота"],"stops":[0,2,4,5,9,14],"keyAt":5},"3":{"mode":"water","path":[[0,410,275],[350,410,135,"moving",20,18],[560,370,125,"moving",22,18],[760,400,115,"moving",12,24],[950,320,160],[1175,390,125,"moving",20,22],[1370,410,135,"moving",15,18],[1565,350,125,"moving",12,20],[1760,270,190],[2020,350,135,"moving",18,22],[2215,405,140,"moving",18,25],[2420,330,170],[2660,410,280]],"sections":["Берег","Плавучі латаття","Квітковий острів","Хиткі плоти","Водоспад","Протилежний берег"],"stops":[0,1,4,6,8,12]},"4":{"mode":"tower","path":[[0,410,215],[275,320,170],[510,230,170],[735,140,170],[520,50,160],[300,-40,160],[75,-130,165],[300,-220,165],[525,-310,165],[750,-400,165],[525,-490,165],[300,-580,165],[75,-670,175],[320,-760,240]],"sections":["Підніжжя","Перший ярус","Поворот між ліанами","Скляний купол","Високі гілки","Вершина вежі"],"stops":[0,2,4,7,10,13]},"5":{"mode":"mirror","path":[[0,410,300],[365,345,140],[570,265,140],[780,185,165],[1010,255,140],[1220,345,155],[1450,410,210],[1730,330,160],[1955,250,150],[2170,170,170],[2405,255,155],[2630,340,150],[2850,410,260]],"sections":["Дзеркальна брама","Сходи у відображення","Перший розлом","Перехрестя вимірів","Друга призма","Вихід"],"stops":[0,2,4,6,9,12]},"6":{"mode":"macro","path":[[0,410,215],[265,365,80],[400,320,80],[535,275,80],[670,350,90],[820,410,160],[1035,345,75],[1160,275,75],[1285,205,80],[1420,135,95],[1585,215,85],[1730,300,80],[1870,385,90],[2020,410,220]],"sections":["Краплі роси","Тонкі пелюстки","Піщаний берег","Стебло квітки","Листковий спуск","Повернення"],"stops":[0,2,5,8,10,13]},"7":{"mode":"rhythm","path":[[0,410,270],[340,365,110,"moving",12,20],[510,310,110,"moving",12,20],[680,255,115,"moving",12,20],[860,330,145],[1070,410,190],[1325,345,125,"moving",14,20],[1510,285,125,"moving",14,20],[1695,225,130,"moving",14,20],[1890,290,155],[2110,355,160],[2330,410,250]],"sections":["Тиха прелюдія","Ритмічні листки","Квітковий такт","Друга мелодія","Верхні бутони","Фінальний акорд"],"stops":[0,1,4,5,8,11]},"8":{"mode":"chase","path":[[0,410,570],[630,410,120,"fragile",0.85],[790,400,135,"fragile",0.8],[975,390,155],[1190,340,185],[1430,380,145,"fragile",0.8],[1640,410,390],[2090,410,115,"fragile",0.75],[2260,375,135,"fragile",0.8],[2460,305,185],[2700,350,175],[2935,410,560]],"sections":["Пробудження коренів","Міст, що руйнується","Зламаний коридор","Короткий перепочинок","Обвал верхніх арок","Втеча до порталу"],"stops":[0,1,4,6,9,11]}};
function authoredLevel(id){
 const def=courses[id],meta=chapters[id],platforms=[],sparks=[],plants=[],spirits=[],vines=[],checkpoints=[],hazards=[],interactives=[],collectibles=[],sections=[],route=[];
 for(const [i,t] of def.path.entries()){
  const [x,y,w,kind='ground',a=0,b=0]=t,o={x,y,w,h:kind==='ground'?115:24,kind,baseX:x,baseY:y,routeId:i};
  if(kind==='mushroom')o.bounce=a;if(kind==='fragile')o.breakAfter=a||.85;
  if(kind==='moving'){o.amp=a;o.ampY=b;o.period=id===7?Math.PI*2:1.55+i%3*.25;o.water=id===3;}
  if(id===3&&kind==='ground'&&i!==0&&i!==def.path.length-1)o.water=true;
  platforms.push(o);route.push(i);
  const n=Math.min(4,Math.max(1,Math.floor(w/55)));
  for(let j=0;j<n;j++)sparks.push({x:x+w*(j+1)/(n+1),y:y-35,got:false});
  if(def.stops.includes(i)){const idx=def.stops.indexOf(i);sections.push({x:x+w/2,y,name:def.sections[idx],routeId:i});if(i!==0&&kind==='ground')checkpoints.push({x:x+w/2-15,y,routeId:i,order:i});}
  if(i%4===2&&kind!=='mushroom'&&i!==def.keyAt)spirits.push({x:x+w/2,y:y-33,secret:i%8===6,got:false});
 }
 const width=Math.max(...platforms.map(o=>o.x+o.w))+60,last=platforms.at(-1),start=platforms[0],lowest=Math.max(...platforms.map(o=>o.y)),highest=Math.min(...platforms.map(o=>o.y));
 const exit={x:last.x+last.w/2,y:last.y,routeId:last.routeId};
 if(def.keyAt!=null){const k=platforms[def.keyAt];collectibles.push({x:k.x+k.w*.5,y:k.y-34,kind:'seed',id:'rootSeal',got:false});exit.requires='rootSeal';for(const o of platforms)if(o.routeId>=7){o.kind='light';o.active=false;o.rootSeal=true}}
 const rareAt=platforms[Math.floor(platforms.length*.63)];
 collectibles.push({x:rareAt.x+rareAt.w*.55,y:rareAt.y-44,kind:'plant',id:id===4?'windbell':id===2?'moonseed':'sunfern',got:false});
 const crystalAt=platforms[Math.floor(platforms.length*.82)];
 collectibles.push({x:crystalAt.x+crystalAt.w*.45,y:crystalAt.y-65,kind:'crystal',id:'chapterCrystal'+id,got:false});
 if(id===1){const a=platforms[9];spirits.push({x:a.x+a.w*.5,y:a.y-100,secret:true,got:false})}
 if(id===3){for(const i of [4,8]){const a=platforms[i];plants.push({x:a.x+a.w-55,y:a.y-54,w:45,h:54,kind:'flower'})}}
 if(id===4){for(const i of [2,6,10]){const a=platforms[i];vines.push({x:a.x+a.w*.5,y:a.y-245,length:185})}}
 if(id===5){for(const i of [3,9]){const a=platforms[i],before=platforms[i-1];a.kind='light';a.active=false;plants.push({x:before.x+before.w*.6,y:before.y-48,w:42,h:48,kind:'light',targetX:a.baseX})}}
 if(id===6){const a=platforms[5];interactives.push({x:a.x+a.w-20,y:a.y-210,w:90,h:230,kind:'wind',lift:1550})}
 if(id===7){for(const i of [4,9]){const a=platforms[i];hazards.push({x:a.x+a.w-48,y:a.y-48,w:38,h:48,kind:'spores',period:2,phase:0})}}
 return {id,title:meta[0],bg:meta[1],theme:meta[3],mode:def.mode,width,finish:exit.x,exit,start:{x:start.x+65,y:start.y},platforms,sparks,plants,spirits,vines,checkpoints,hazards,gates:[],collectibles,interactives,sections,route,bounds:{top:highest-300,bottom:lowest+240},chaseStart:id===8?340:Infinity,chaseSpeed:id===8?145:170,chaseLead:id===8?620:420,water:id===3,waterY:id===3?535:null,rhythm:id===7};
}


function heartArena(){
 const id=9,meta=chapters[id],platforms=[],sparks=[],spirits=[],hazards=[],gates=[],sections=[],collectibles=[],checkpoints=[];
 const add=(x,y,w,kind='leaf',o={})=>{const p={x,y,w,h:kind==='ground'?130:24,kind,baseX:x,baseY:y,routeId:platforms.length,...o};platforms.push(p);return p};
 const floor=add(0,410,1650,'ground');
 add(280,315,220);add(590,220,235);add(930,315,220);
 add(920,125,220);add(610,45,230);add(295,125,240);
 const objectives=[
   [200,375,0,'magic','Розбуди кореневу печатку магією'],
   [1030,95,4,'touch','Дістанься верхньої східної печатки'],
   [415,95,6,'hold','Утримай західну печатку на платформі'],
   [1430,375,0,'magic','Активуй нижній кристал'],
   [795,375,0,'magic','Повернись до серця і віднови його магією']
 ];
 for(const [phase,v] of objectives.entries()){
  const [x,y,routeId,mode,label]=v;gates.push({x,y,routeId,mode,label,phase,done:false,w:54,h:60,hold:0});
  sections.push({x,y,name:label,gatePhase:phase});
 }
 for(const o of platforms)for(let j=0;j<Math.min(7,Math.floor(o.w/55));j++)sparks.push({x:o.x+40+j*(o.w-80)/Math.max(1,Math.min(7,Math.floor(o.w/55))-1),y:o.y-34,got:false});
 spirits.push({x:720,y:11,secret:true,got:false},{x:1515,y:376,got:false},{x:380,y:281,got:false});
 collectibles.push({x:735,y:5,kind:'plant',id:'windbell',got:false},{x:1110,y:87,kind:'crystal',id:'heartCrystal',got:false});
 hazards.push({x:560,y:355,w:60,h:55,period:3.3,phase:0,kind:'root'},{x:1170,y:355,w:65,h:55,period:3.7,phase:1.6,kind:'spores'});
 return {id,title:meta[0],bg:meta[1],theme:meta[3],mode:'arena',width:1650,finish:1570,exit:{x:1570,y:410,routeId:0},start:{x:65,y:410},platforms,sparks,spirits,plants:[],vines:[],checkpoints,hazards,gates,sections,collectibles,interactives:[],bounds:{top:-250,bottom:680},chaseStart:Infinity};
}

function makeLevel(id=0){
 if(id===9)return heartArena();
 if(courses[id])return authoredLevel(id);
 if(id===0)return enrichLevel(Object.assign(firstLevel(),{id,title:chapters[0][0],theme:chapters[0][3],bg:chapters[0][1]}));
 const meta=chapters[id];if(!meta)throw Error('Unknown chapter');
 const platforms=[],sparks=[],plants=[],spirits=[],vines=[],checkpoints=[],hazards=[],gates=[];
 const add=(x,y,w,kind='leaf',o={})=>{const p={x,y,w,h:kind==='ground'?155:kind==='wall'?120:24,kind,baseX:x,baseY:y,...o};platforms.push(p);return p};
 const trail=(x,y,n,dx=30,dy=0)=>{for(let i=0;i<n;i++)sparks.push({x:x+i*dx,y:y+i*dy,got:false})};
 const flower=(x,kind='flower',y=350,o={})=>plants.push({x,y,w:54,h:410-y,kind,...o});
 const spans=layouts[id];
 for(let i=0;i<spans.length;i++){
   const [x,w]=spans[i],end=x+w;
   add(x,410,w,'ground');
   trail(x+55,375,Math.min(9,Math.floor((w-85)/31)));
   if(i>0&&i%2===0)checkpoints.push({x:x+35,y:410});
   if(i>0&&i%2===1)flower(x+70,'bud');
   const high=x+Math.min(w-100,Math.floor(w*.6));
   add(high-100,340,104,'leaf',{flex:8});
   add(high+8,267,112,id===7?'light':'leaf',{flex:7,active:id!==7});
   if(i%2===1||i===spans.length-1)spirits.push({x:high+55,y:232,secret:true,got:false});
   if(i%2===0)spirits.push({x:x+Math.min(180,w-50),y:374,got:false});
   trail(high-72,305,3);trail(high+24,231,3);
   if(i<spans.length-1){
     const nx=spans[i+1][0],gap=nx-end;
     if(id===1||id===6||id===10){add(end-22,390,110,'mushroom',{bounce:760+(i%3)*55});add(end+gap*.5,315,110,'mushroom',{bounce:740});}
     else if(id===4){add(end-15,395,gap+30,'moving',{amp:13,ampY:18,period:1.9+i*.1,water:true});}
     else if(id===3){vines.push({x:end+gap/2,y:95,length:220});add(end-8,380,gap+16,'moving',{amp:17,period:1.8});}
     else if(id===7){add(end-12,382,gap+24,'light',{active:false,guide:true});flower(end-95,'light',350,{targetX:end-12});}
     else if(id===9){add(end-10,380,gap+20,'leaf',{flex:5});}
     else {add(end-6,380,gap+12,i%2?'moving':'leaf',{amp:16,period:2.1,flex:i%2?0:5});}
   }
   if(id===2&&i>0){flower(x+w*.38,'flower');if(w>600)add(x+w*.62,292,110,'wall',{h:72,solid:true});}
   if(id===3&&i>0){add(x+w*.2,268,22,'wall',{h:90,solid:true});add(x+w*.48+75,215,100,'leaf');vines.push({x:x+w*.7,y:65,length:190});}
   if(id===5&&i>0){add(x+55,292,85,'wall',{h:72,solid:true});add(x+w*.68,315,100,'fold',{period:3.1});}
   if(id===6&&i>0){hazards.push({x:x+w*.58,y:340,w:60,h:65,period:3.5+i*.15,phase:i*.7,kind:'spores'});}
   if(id===7){flower(high-125,'light',350,{targetX:high+8});}
   if(id===8&&i>0){checkpoints.push({x:x+35,y:410});flower(x+w*.7,'flower');add(x+w*.4,292,90,'wall',{h:72,solid:true});}
   if(id===9&&i<5){
     const kind=['root','climb','flower','fold','heart'][i];
     const gx=x+w-100;
     gates.push({x:gx,y:365,phase:i,kind,done:false,w:54,h:60});
     if(i===1){add(gx-100,335,100,'leaf',{flex:6});add(gx-5,264,95,'moving',{amp:22,ampY:12,period:1.9});gates[i].y=294;}
     if(i===2){flower(gx-110,'flower');}
     if(i===3){add(gx-100,331,100,'fold',{period:2.4});gates[i].y=305;}
     if(i===0)hazards.push({x:gx-120,y:355,w:45,h:55,period:2.8,phase:0,kind:'root'});
   }
 }
 const width=spans.at(-1)[0]+spans.at(-1)[1];
 return enrichLevel({id,title:meta[0],bg:meta[1],theme:meta[3],width,finish:width-100,platforms,sparks,plants,spirits:spirits.slice(0,10),vines,checkpoints,hazards,gates,chaseStart:id===8?750:Infinity,chaseSpeed:id===8?195:170,water:id===4,rhythm:id===10});
}
function precisionLab(){
 const platforms=[],add=(x,y,w,kind='ground',o={})=>platforms.push({x,y,w,h:kind==='ground'?130:24,kind,baseX:x,baseY:y,...o});
 add(0,410,950);add(1030,405,65,'leaf');add(1160,340,56,'leaf');add(1290,270,50,'leaf');add(1430,410,220);add(1670,390,110,'mushroom',{bounce:830});add(1870,410,260);add(2170,410,460);
 add(2250,292,110,'wall',{solid:true,h:72});add(2500,320,120,'moving',{amp:40,ampY:25,period:2});add(2680,350,120,'slope',{slope:-60});add(2860,410,550);add(2950,155,30,'wall',{solid:true,h:180});add(3090,130,30,'wall',{solid:true,h:180});add(2980,125,110,'leaf');
 return {id:0,title:'Внутрішня лабораторія фізики',width:3500,finish:3450,bg:'forest.webp',theme:'#c7b66b',platforms,sparks:[],plants:[],spirits:[],vines:[{x:1800,y:100,length:200}],checkpoints:[],chaseStart:Infinity};
}

// Botanical reserve — independently authored maps. The legacy campaign remains unchanged.
const reserveChapters=[
 ['Вежа живого плюща','forest.webp','Піднімися під купол, знайди насіння та відкрий верхню галерею.','Живий плющ',4],
 ['Підземелля коріння','moss.webp','Спустися в печеру та пробуди три кореневі замки.','Кришталевий корінь',2],
 ['Лабіринт семи дверей','forest.webp','Знайди бронзовий, сонячний і срібний ключі.','Ключоцвіт',0],
 ['Долина кусючих квітів','forest.webp','Вивчи ритм квітів та знайди заспокійливі рослини.','Сонна мімоза',6],
 ['Затоплена оранжерея','falls.webp','Керуй шлюзами та рівнем води.','Місячне латаття',3],
 ['Долина стрибучих грибів','dusk.webp','Керуй напрямком відскоків.','Золотий пружногриб',1],
 ['Майстерня ботанічних механізмів','forest.webp','Піднімися ліфтами та запусти механізми.','Бронзова ліана',0],
 ['Крижаний сад','falls.webp','Збережи рівновагу на льоду та поверни тепло.','Срібна морозна троянда',5],
 ['Сад світлячків','dusk.webp','Освіти приховані платформи.','Світлоцвіт',7],
 ['Оранжерея вітрів','forest.webp','Використовуй повітряні потоки.','Вітряна кульбаба',4],
 ['Середина велетенського дерева','moss.webp','Досліди дупла й зовнішні гілки.','Дерево мудрості',2],
 ['Сад мінливих пелюсток','grove.webp','Переходь між пелюстками в потрібний момент.','Годинникова квітка',6],
 ['Королівство золотих бджіл','grove.webp','Допоможи бджолам запилити квіти.','Медова орхідея',6],
 ['Пустельна оранжерея','moss.webp','Проведи воду до насіння та вирости мости.','Пустельна троянда',1],
 ['Дзеркальна оранжерея','forest.webp','Знайди дві половини ключа у різних світах.','Дзеркальна лілія',5],
 ['Подорож на велетенському равлику','grove.webp','Відкривай ворота й відновлюй шлях равлика.','Перлинна конвалія',4],
 ['Сад чотирьох сезонів','forest.webp','Змінюй пори року та відкривай маршрути.','Чотирисезонна квітка',4],
 ['Пробудження велетенського коріння','moss.webp','Утікай від коріння та підіймайся шахтою.','Велетенський швидкоріст',8],
 ['Перевернутий сад','forest.webp','Перемикай гравітацію між підлогою і стелею.','Невагома орхідея',5],
 ['Серце оранжереї','forest.webp','Віднови чотири стихії та пробуди центральний бутон.','Серце оранжереї',9]
];
// Stable chapter IDs keep the previous save keys unchanged.
const reserveOrder=Object.freeze([0,1,2,3,4,5,6,7,8,9,11,16,19]);
const reserveReady=reserveOrder.length;
function makeReserve(id){
 if(!Number.isInteger(id)||!reserveOrder.includes(id))throw Error('Reserve chapter not implemented');
 const meta=reserveChapters[id],L={id,reserve:true,title:meta[0],bg:meta[1],theme:'#d6c18b',artTheme:meta[4],mode:'explore',platforms:[],sparks:[],plants:[],spirits:[],vines:[],checkpoints:[],hazards:[],gates:[],collectibles:[],interactives:[],sections:[],route:[],locks:[],climbs:[],objectives:[],chaseStart:Infinity,allowDouble:false};
 const add=(name,x,y,w,kind='leaf',opts={})=>{const o={id:'GH-L'+String(id+1).padStart(2,'0')+'-'+name,routeId:name,x,y,w,h:kind==='ground'?85:24,kind,baseX:x,baseY:y,...opts};L.platforms.push(o);return o};
 const row=(arr)=>arr.forEach(([n,x,y,w,k,o])=>add(n,x,y,w,k,o));
 const cp=(name,order,label)=>{const o=L.platforms.find(a=>a.routeId===name);L.checkpoints.push({x:o.x+Math.min(50,o.w/2)-15,y:o.y,routeId:name,order});L.sections.push({x:o.x+o.w/2,y:o.y,routeId:name,name:label})};
 const token=(name,label,x,y)=>{L.objectives.push({id:name,label,x,y,done:false});};
 const secret=(name,x,y)=>L.collectibles.push({id:name,kind:'crystal',x,y,got:false});
 if(id===0){
   L.width=1440;L.start={x:65,y:410};L.bounds={top:-2030,bottom:690};L.mode='tower';
   row([
    ['base',0,410,660,'ground'],['step1',530,330,170,'ground'],['step2',680,252,156,'ground'],['step3',785,169,180,'ground'],
    ['branch1',630,72,200,'leaf',{flex:6}],['branch2',465,-12,195,'leaf'],['branch3',300,-100,205,'leaf',{flex:5}],['ivyBase',105,-196,240,'ground'],
    ['ivyLanding',90,-545,250,'ground'],['cross1',310,-625,180,'leaf'],['cross2',475,-714,170,'leaf'],['rest1',610,-800,330,'ground'],
    ['swing1',920,-885,170,'leaf'],['swing2',1080,-970,175,'leaf',{flex:5}],['swing3',955,-1055,160,'leaf'],['rest2',710,-1140,280,'ground'],
    ['leaf1',550,-1225,205,'leaf'],['leaf2',395,-1310,175,'leaf'],['leaf3',245,-1392,180,'leaf'],['balcony',40,-1472,240,'ground'],
    ['leaf4',260,-1555,210,'leaf'],['leaf5',465,-1640,190,'leaf'],['leaf6',640,-1724,175,'leaf'],['crown',810,-1808,390,'ground']
   ]);
   L.climbs.push({id:'ivy',x:142,y:-565,w:135,h:370,top:-545,bottom:-196});
   L.vines.push({x:1000,y:-1120,length:235},{x:1170,y:-1260,length:260},{x:875,y:-1435,length:290});
   cp('ivyBase',1,'Стіна плюща');cp('rest1',2,'Підвісні ліани');cp('rest2',3,'Верхні гілки');cp('balcony',4,'Таємний балкон');
   token('ivy-seed','Насіння живого плюща',970,-1840);secret('ivy-balcony',100,-1505);
   L.exit={x:1150,y:-1808,routeId:'crown'};L.finish=L.exit.x;
 }else if(id===1){
   L.width=1920;L.start={x:895,y:-1750};L.bounds={top:-2050,bottom:720};L.mode='descent';
   row([
    ['entrance',720,-1750,410,'ground'],['bridge',1060,-1545,370,'ground'],['root1',1380,-1400,220,'leaf'],
    ['root2',1190,-1255,230,'leaf'],['root3',960,-1110,250,'leaf'],['root4',700,-970,300,'ground'],
    ['tunnel',370,-865,575,'ground'],['roof',440,-958,180,'wall',{solid:true,h:53}],['leftCave',100,-730,350,'ground'],
    ['center1',450,-630,350,'ground'],['rightCave',850,-515,470,'ground'],['center2',665,-365,300,'ground'],
    ['lowerCave',390,-245,360,'ground'],['lowerBridge',715,-125,350,'ground'],['gateFloor',1000,0,410,'ground'],
    ['ramp',1360,0,320,'slope',{slope:155}],['pool1',1695,155,100,'leaf'],['pool2',1790,195,120,'ground']
   ]);
   L.climbs.push({id:'ladder',x:980,y:-1760,w:110,h:220,top:-1750,bottom:-1545});
   cp('bridge',1,'Кореневий міст');cp('tunnel',2,'Вузький тунель');cp('leftCave',3,'Бічні печери');cp('lowerCave',4,'Третій паросток');cp('gateFloor',5,'Кореневий замок');
   token('root-left','Лівий паросток',180,-762);token('root-right','Правий паросток',1200,-547);token('root-bottom','Нижній паросток',500,-277);
   add('rootDoor',1250,-125,48,'wall',{solid:true,h:125,lock:'roots'});L.locks.push({id:'roots',needs:['root-left','root-right','root-bottom']});
   secret('root-crystal',285,-762);L.exit={x:1855,y:195,routeId:'pool2'};L.finish=L.exit.x;
 }else if(id===2){
   L.width=3300;L.start={x:65,y:410};L.bounds={top:-1000,bottom:700};L.mode='rooms';
   row([
    ['entry',0,410,460,'ground'],['hall',460,410,820,'ground'],['potRoom',1280,410,760,'ground'],
    ['pot',1740,325,100,'ground',{pushable:true,solid:true,h:85,pushMin:1740,pushMax:1850}],['ledge',1960,240,240,'ground'],
    ['stair1',1800,160,200,'ground'],['stair2',1610,78,230,'ground'],['midRight',1380,-5,690,'ground'],
    ['midBridge',1000,-5,380,'ground'],['midLeft',240,-5,760,'ground'],
    ['stair3',290,-90,190,'ground'],['stair4',475,-175,200,'ground'],['stair5',660,-260,190,'ground'],
    ['upperLeft',180,-345,1000,'ground'],['upperBridge',1180,-345,560,'ground'],['upperRight',1740,-345,670,'ground'],
    ['return1',2400,-225,220,'ground'],['return2',2570,-90,200,'ground'],['return3',2420,45,210,'ground'],['return4',2300,180,150,'ground'],['return5',2160,300,180,'ground'],
    ['final',-0,500,3300,'ground']
   ]);
   // Final door is in the main hall, rather than at the far right.
   cp('potRoom',1,'Кімната горщиків');cp('midLeft',2,'Бронзовий ключ');cp('midRight',3,'Сонячний механізм');cp('upperLeft',4,'Загадка рослин');cp('upperRight',5,'Срібний ключ');
   token('bronze','Бронзовий ключ',390,-38);token('sun','Сонячний ключ',1900,-38);token('plant-a','Перший символ рослин',350,-377);token('plant-b','Другий символ рослин',750,-377);token('plant-c','Третій символ рослин',1060,-377);token('silver','Срібний ключ',2200,-377);
   add('upperDoor',1770,-465,48,'wall',{solid:true,h:120,lock:'plants'});L.locks.push({id:'plants',needs:['plant-a','plant-b','plant-c']});
   secret('bookcase-tunnel',240,-377);L.exit={x:740,y:410,routeId:'hall'};L.finish=L.exit.x;
 }else if(id===3){
   L.width=6600;L.start={x:65,y:410};L.bounds={top:-650,bottom:750};L.mode='tropical';
   row([
    ['entry',0,410,850,'ground'],['firstBank',960,410,520,'ground'],['arch',1550,410,620,'ground'],['roof',1750,318,300,'wall',{solid:true,h:50}],
    ['high1',2220,325,145,'leaf'],['high2',2380,238,160,'leaf'],['high3',2580,155,250,'ground'],['lower1',2860,270,240,'ground'],['island1',3160,370,230,'ground'],
    ['island2',3495,330,180,'ground'],['island3',3770,270,250,'ground'],['island4',4100,350,240,'ground'],['island5',4450,410,410,'ground'],
    ['herbBank',4950,410,380,'ground'],['herb1',5110,325,180,'leaf'],['herb2',5340,240,170,'leaf'],['herb3',5520,325,210,'leaf'],['altar',5750,410,850,'ground']
   ]);
   const bite=(name,x,y,w,h,offset)=>L.plants.push({id:name,x,y,w,h,kind:'flower',period:2.6,offset,warning:false,active:false});
   bite('training',670,330,66,80,0);bite('groundBite',1260,322,70,88,.8);bite('ceilingBite',1850,350,90,54,1.3);bite('sideBite',3020,280,76,80,.3);bite('islandBite',4180,270,72,80,1.8);
   token('calm-a','Заспокійлива рослина',5190,290);token('calm-b','Ароматний листок',5420,208);token('calm-c','Сонна мімоза',5620,290);
   token('calm-mechanism','Ароматичний механізм',6020,378);L.objectives.at(-1).needs=['calm-a','calm-b','calm-c'];L.objectives.at(-1).action='attack';
   add('flowerDoor',6200,295,75,'wall',{solid:true,h:115,lock:'calm'});L.locks.push({id:'calm',needs:['calm-mechanism']});
   cp('firstBank',1,'Навчальна квітка');cp('arch',2,'Низький прохід');cp('high3',3,'Верхні гілки');cp('island5',4,'Кам’яні острови');cp('altar',5,'Ароматичний механізм');
   secret('tropical-niche',2910,238);L.exit={x:6510,y:410,routeId:'altar'};L.finish=L.exit.x;
 }else if(id===4){
   L.width=5100;L.start={x:65,y:410};L.bounds={top:-850,bottom:850};L.mode='reservoir';L.waterZones=[];L.airMax=30;
   row([
    ['dock',0,410,540,'ground'],['pad1',625,400,170,'moving',{waterFloat:true,amp:24,ampY:0,period:1.2}],['pad2',885,400,180,'moving',{waterFloat:true,amp:18,ampY:0,period:1.4}],
    ['valveIsland',1110,390,400,'ground'],['upperPad',1580,400,185,'moving',{waterFloat:true,amp:16,ampY:0,period:1.3}],['upperBank',1810,245,310,'ground'],
    ['bottom1',2080,660,640,'ground'],['airPocket',2470,390,165,'leaf'],['bottom2',2720,660,530,'ground'],['waterStep',3060,505,220,'leaf'],['sluiceBank',3200,410,375,'ground'],
    ['raft',3630,400,210,'moving',{waterFloat:true,amp:110,ampY:0,period:.8}],['bank2',3990,410,375,'ground'],['endFloor',4360,560,740,'ground']
   ]);
   L.waterZones.push({id:'first',x:540,w:1270,y:410,baseY:410,targetY:410,bottom:720},{id:'second',x:2080,w:1120,y:330,baseY:330,targetY:330,bottom:690},{id:'third',x:3575,w:1525,y:410,baseY:410,targetY:410,bottom:720});
   token('valve','Вентиль підняття води',1320,357);Object.assign(L.objectives.at(-1),{action:'attack',water:'first',waterTarget:250});
   token('underwater-lever','Підводний важіль',2800,627);Object.assign(L.objectives.at(-1),{action:'attack',needs:['valve'],water:'second',waterTarget:490});
   token('drain','Фінальний шлюз',4180,377);Object.assign(L.objectives.at(-1),{action:'attack',needs:['underwater-lever'],water:'third',waterTarget:620});
   add('sluice',3165,405,50,'wall',{solid:true,h:255,lock:'sluice'});L.locks.push({id:'sluice',needs:['underwater-lever']});
   add('endDoor',4790,445,48,'wall',{solid:true,h:115,lock:'drain'});L.locks.push({id:'drain',needs:['drain']});
   cp('valveIsland',1,'Перший резервуар');cp('upperBank',2,'Підводний прохід');cp('sluiceBank',3,'Шлюз');cp('bank2',4,'Осушення');
   L.objectives.find(z=>z.id==='underwater-lever').checkpoint={x:2785,y:660,routeId:'bottom2',order:2.5};
   secret('waterfall-cave',2320,625);L.exit={x:5025,y:560,routeId:'endFloor'};L.finish=L.exit.x;
 }else if(id===5){
   L.width=5400;L.start={x:65,y:410};L.bounds={top:-1650,bottom:820};L.mode='bounce';
   row([
    ['base',0,410,600,'ground'],['small',570,410,160,'mushroom',{bounce:625,bounceX:90}],['middle',775,335,180,'mushroom',{bounce:720,bounceX:110}],['large',1030,245,200,'mushroom',{bounce:850,bounceX:140}],
    ['island1',1380,0,290,'ground'],['cap1',1740,50,175,'mushroom',{bounce:780,bounceX:170}],['cap2',2070,-135,175,'mushroom',{bounce:820,bounceX:0}],['cap3',1870,-350,180,'mushroom',{bounce:820,bounceX:-120}],
    ['upperLeft',1480,-545,280,'ground'],['cap4',1830,-540,190,'mushroom',{bounce:860,bounceX:230}],['upperMid',2200,-755,390,'ground'],
    ['cap5',2700,-700,180,'mushroom',{bounce:880,bounceX:250}],['cap6',3050,-935,190,'mushroom',{bounce:840,bounceX:0}],['upperRest',3280,-1125,350,'ground'],
    ['finalCap',3710,-1080,240,'mushroom',{bounce:960,bounceX:280}],['midAir',4160,-1330,230,'ground'],['lastCap',4490,-1290,230,'mushroom',{bounce:900,bounceX:220}],['finalIsland',4870,-1490,510,'ground']
   ]);
   // Narrow intermediate ledges give recovery opportunities without negating the bouncing challenge.
   row([['catch1',700,370,100,'leaf'],['catch2',980,290,100,'leaf'],['catch3',1290,140,130,'leaf'],['catch4',1660,-250,130,'leaf'],['catch5',1970,-610,130,'leaf'],['catch6',2580,-835,120,'leaf'],['catch7',3550,-1220,140,'leaf'],['catch8',4400,-1390,90,'leaf']]);
   cp('island1',1,'Навчальні гриби');cp('upperLeft',2,'Зворотний відскок');cp('upperMid',3,'Вертикальний ланцюжок');cp('upperRest',4,'Високий острів');cp('midAir',5,'Фінальна прірва');
   token('golden-spore','Спори золотого пружногриба',5080,-1520);secret('high-mushroom-island',1550,-580);
   L.exit={x:5310,y:-1490,routeId:'finalIsland'};L.finish=L.exit.x;
 }else if(id===6){
   // A mechanical route: ride an actual counterweight lift, then grow a bridge.
   L.width=2050;L.start={x:65,y:410};L.bounds={top:-600,bottom:750};L.mode='workshop';
   row([
    ['workbench',0,410,500,'ground'],
    ['lift',500,410,230,'moving',{amp:0,ampY:0,period:1,liftTo:160,liftControl:'lift-crank',liftSpeed:115,mechanical:true}],
    ['gallery',730,160,370,'ground',{mechanical:true}],
    ['bridge',1100,160,310,'growth',{growth:0,active:false,revealWith:'bridge-crank',mechanical:true}],
    ['landing',1410,160,640,'ground',{mechanical:true}],
    ['hiddenShelf',1510,75,210,'leaf']
   ]);
   token('lift-crank','Механізм підйомника',610,377);L.objectives.at(-1).action='attack';
   token('bridge-crank','Противага мосту',990,127);Object.assign(L.objectives.at(-1),{action:'attack',needs:['lift-crank']});
   token('bronze-seed','Насіння бронзової ліани',1840,127);
   L.climbs.push({id:'repair-ladder',x:420,y:145,w:100,h:265,top:160,bottom:410,needs:['lift-crank']});
   // Recovery staircase avoids stranding the player below a used lift.
   row([['repair1',280,325,170,'leaf'],['repair2',350,245,170,'leaf'],['repair3',430,160,300,'leaf']]);
   cp('gallery',1,'Галерея противаг');cp('landing',2,'Міст механізмів');
   secret('bronze-shelf',1610,43);
   L.exit={x:1980,y:160,routeId:'landing'};L.finish=L.exit.x;
 }else if(id===7){
   // Long icy slopes, momentum, short dry stopping islands and two heat valves.
   L.width=2630;L.start={x:65,y:410};L.bounds={top:-400,bottom:770};L.mode='frost';
   row([
    ['entry',0,410,430,'ground'],['frozenLake',430,410,530,'ground',{ice:true}],
    ['warmIsland',960,410,280,'ground'],
    ['iceSlope',1240,410,440,'slope',{slope:110,ice:true}],
    ['frozenBasin',1680,520,380,'ground',{ice:true}],['warmBank',2060,520,570,'ground'],
    ['frostShelf',1010,330,180,'leaf',{ice:true}],['secretShelf',1090,250,175,'leaf',{ice:true}]
   ]);
   token('warm-sun','Сонячний кристал',1080,377);L.objectives.at(-1).action='attack';
   token('warm-water','Теплий струмок',2180,487);Object.assign(L.objectives.at(-1),{action:'attack',needs:['warm-sun']});
   token('frost-seed','Насіння морозної троянди',2420,487);
   add('frostDoor',2310,394,48,'wall',{solid:true,h:126,lock:'frost'});L.locks.push({id:'frost',needs:['warm-water']});
   cp('warmIsland',1,'Острівець тепла');cp('warmBank',2,'Теплий струмок');
   secret('frost-window',1170,217);
   L.exit={x:2550,y:520,routeId:'warmBank'};L.finish=L.exit.x;
 }else if(id===8){
   // Two genuinely absent bridges become solid only when their lamps are lit.
   L.width=2100;L.start={x:65,y:410};L.bounds={top:-450,bottom:740};L.mode='fireflies';
   row([
    ['duskGate',0,410,450,'ground'],['lightA',450,410,340,'light',{active:false,revealWith:'lamp-one'}],
    ['fireflyIsland',790,410,380,'ground'],['lightB',1170,410,330,'light',{active:false,revealWith:'lamp-two'}],
    ['moonBank',1500,410,600,'ground'],['hiddenLeaf',890,325,170,'leaf'],['hiddenRoom',1020,245,180,'leaf']
   ]);
   token('lamp-one','Пробуди першу світну квітку',365,377);L.objectives.at(-1).action='attack';
   token('firefly','Світлячок-провідник',910,377);
   token('lamp-two','Друга світна квітка',1070,377);Object.assign(L.objectives.at(-1),{action:'attack',needs:['firefly']});
   token('light-seed','Насіння світлоцвіту',1850,377);
   cp('fireflyIsland',1,'Острів світлячків');cp('moonBank',2,'Місячна галерея');
   secret('light-hidden-room',1100,212);
   L.exit={x:2020,y:410,routeId:'moonBank'};L.finish=L.exit.x;
 }else if(id===9){
   // Two updraft shafts; hold the existing contextual vine/up control.
   L.width=1700;L.start={x:65,y:410};L.bounds={top:-650,bottom:760};L.mode='wind';
   row([
    ['windEntry',0,410,560,'ground'],['cloudBank',320,190,420,'leaf'],['breezeWalk',740,190,370,'ground'],
    ['highTerrace',920,-45,510,'leaf'],['skyGarden',1430,-45,270,'ground'],
    ['hiddenNest',1410,-130,180,'leaf']
   ]);
   L.interactives.push({kind:'wind',id:'updraft-a',x:350,y:60,w:160,h:350,lift:2400},{kind:'wind',id:'updraft-b',x:940,y:-175,w:155,h:365,lift:2400});
   token('wind-flower','Збери насіння з першого потоку',600,157);
   token('wind-seed','Вітряна кульбаба',1280,-78);L.objectives.at(-1).needs=['wind-flower'];
   cp('cloudBank',1,'Перший повітряний ярус');cp('highTerrace',2,'Верхня тераса');
   secret('wind-birds-nest',1500,-163);
   L.exit={x:1610,y:-45,routeId:'skyGarden'};L.finish=L.exit.x;
 }else if(id===11){
   L.width=2520;L.start={x:65,y:410};L.bounds={top:-550,bottom:730};L.mode='petals';
   row([
    ['seedBed',0,410,440,'ground'],['petalBridgeA',440,410,320,'fold',{period:2.2,wateredPeriod:6,rhythmWith:'water-petals',petals:true}],
    ['flowerIsland',760,410,350,'ground'],['flowerLift',1110,410,230,'moving',{amp:0,ampY:0,period:1,liftTo:180,liftControl:'lift-flower',liftSpeed:105,petals:true}],
    ['upperBed',1340,180,360,'ground'],['petalBridgeB',1700,180,310,'fold',{period:5.8,petals:true}],
    ['clockGarden',2010,180,510,'ground'],['hiddenBud',2160,95,160,'leaf',{petals:true}]
   ]);
   token('water-petals','Поливна квітка · уповільни ритм',350,377);L.objectives.at(-1).action='attack';
   token('lift-flower','Пробуди квітковий ліфт',1215,377);Object.assign(L.objectives.at(-1),{action:'attack',needs:['water-petals']});
   token('clock-seed','Насіння годинникової квітки',2290,147);
   row([['petalStep1',880,330,170,'leaf',{petals:true}],['petalStep2',990,250,180,'leaf',{petals:true}],['petalStep3',1080,180,260,'leaf',{petals:true}]]);
   cp('flowerIsland',1,'Острів пелюсток');cp('upperBed',2,'Квітковий ліфт');cp('clockGarden',3,'Сад годинникової квітки');secret('petal-hidden-bud',2240,62);
   L.exit={x:2440,y:180,routeId:'clockGarden'};L.finish=L.exit.x;
 }else if(id===16){
   L.width=2850;L.start={x:1260,y:410};L.bounds={top:-430,bottom:760};L.mode='seasons';L.initialSeason='spring';
   row([
    ['hub',900,410,1000,'ground'],['springBridge',450,410,450,'growth',{growth:0,active:false,revealWith:'switch-spring',seasonOnly:'spring'}],['springGlade',0,410,450,'ground'],
    ['summerBridge',1900,410,380,'fold',{period:6.5,seasonOnly:'summer',petals:true}],['summerGlade',2280,410,570,'ground'],
    ['autumnCrown',1100,100,350,'leaf',{seasonOnly:'autumn'}],['autumnSecret',1430,15,175,'leaf',{seasonOnly:'autumn'}],
    ['winterStep1',1420,330,250,'leaf',{ice:true,seasonOnly:'winter'}],['winterStep2',1590,245,245,'leaf',{ice:true,seasonOnly:'winter'}],['winterStep3',1730,160,230,'leaf',{ice:true,seasonOnly:'winter'}]
   ]);
   L.climbs.push({id:'autumn-ladder',x:1180,y:75,w:165,h:335,top:100,bottom:410,seasonOnly:'autumn'});
   for(const [season,label,x] of [['spring','Весна',1020],['summer','Літо',1190],['autumn','Осінь',1360],['winter','Зима',1530]]){token('switch-'+season,label+' · змінити пору року',x,377);Object.assign(L.objectives.at(-1),{action:'attack',season});}
   for(const [season,label,x,y] of [['spring','Весняна ліана',230,377],['summer','Літня пелюстка',2620,377],['autumn','Осінній листок',1275,67],['winter','Зимова квітка',1840,127]]){token('sample-'+season,label,x,y);L.objectives.at(-1).needs=['switch-'+season];}
   token('season-seed','Насіння чотирисезонної квітки',1785,377);L.objectives.at(-1).needs=['sample-spring','sample-summer','sample-autumn','sample-winter'];
   cp('hub',1,'Коло чотирьох сезонів');secret('autumn-secret-room',1515,-18);
   L.exit={x:1860,y:410,routeId:'hub'};L.finish=L.exit.x;
 }else if(id===19){
   L.width=3300;L.start={x:65,y:410};L.bounds={top:-750,bottom:780};L.mode='heart';
   row([
    ['rootsBank',0,410,600,'ground'],['rootsBridge',600,410,300,'growth',{growth:0,active:false,revealWith:'heart-earth'}],
    ['waterBank',900,410,350,'ground'],['waterLeaf',1250,560,510,'moving',{waterFloat:true,amp:0,ampY:0,period:1}],
    ['windBank',1760,410,390,'ground'],['upperHeart',1870,180,500,'leaf'],
    ['heartLight',2370,180,310,'light',{active:false,revealWith:'heart-light'}],['heartGarden',2680,180,620,'ground'],['heartSecret',2840,95,200,'leaf']
   ]);
   L.waterZones=[{id:'heart-pool',x:1250,w:510,y:570,baseY:570,targetY:570,bottom:720}];
   L.interactives.push({kind:'wind',id:'heart-updraft',x:1900,y:45,w:170,h:365,lift:2400,needs:['heart-water']});
   token('heart-earth','Вузол землі',470,377);L.objectives.at(-1).action='attack';
   token('heart-water','Вузол води',1110,377);Object.assign(L.objectives.at(-1),{action:'attack',needs:['heart-earth'],water:'heart-pool',waterTarget:420});
   token('heart-air','Вузол повітря',2160,147);Object.assign(L.objectives.at(-1),{action:'attack',needs:['heart-water']});
   token('heart-light','Вузол світла',2270,147);Object.assign(L.objectives.at(-1),{action:'attack',needs:['heart-air']});
   token('heart-bloom','Пробуди Серце оранжереї',2970,147);Object.assign(L.objectives.at(-1),{action:'attack',needs:['heart-earth','heart-water','heart-air','heart-light']});
   cp('waterBank',1,'Водний вузол');cp('windBank',2,'Повітряний вузол');cp('upperHeart',3,'Світлова галерея');cp('heartGarden',4,'Серце оранжереї');
   secret('heart-secret-seed',2940,62);L.exit={x:3210,y:180,routeId:'heartGarden'};L.finish=L.exit.x;
 }
 L.required=L.objectives.map(o=>o.id);
 return L;
}
function create(level=firstLevel(),easy=false){
 const p={x:level.start?.x??65,y:(level.start?.y??410)-60,w:30,h:60,vx:0,vy:0,face:1,ground:null,coyote:0,buffer:0,glide:0,slide:0,attack:0,shield:level.reserve?4:easy?2:1,immune:0,wall:0,wallGrace:0,wallLock:0,land:0,landStrength:0,launch:-10,launchType:'jump',pullup:0,hurtPose:0,pushing:false,climbing:false,gliding:false,jumpCut:false,jumpAge:0,airJump:1,dash:0,dashCooldown:0,dashAir:1,pound:false,rope:null,ropeLock:0,hang:null};
 const s={level,p,time:0,sparks:0,spirits:0,secrets:0,deaths:0,checkpoint:{x:level.start?.x??65,y:level.start?.y??410,order:0},finished:false,events:[],chase:null,combo:0,lastSpark:-10,previous:{},phase:0,beat:0,rhythmHits:0,inventory:[],herbarium:[],crystals:0,visited:[],damage:0,objectives:[],season:level.initialSeason||null,air:level.airMax||8,swimming:false,easy};
 const emit=(type)=>s.events.push(type);
 function respawn(){if(level.mode==='chase')for(const o of level.platforms)if(o.kind==='fragile'){o.broken=false;o.stress=0;o.warning=false}p.x=s.checkpoint.x;p.y=s.checkpoint.y-60;p.h=60;p.vx=p.vy=0;p.rope=p.hang=p.ground=null;p.wall=p.wallGrace=p.wallLock=p.slide=p.attack=p.buffer=p.coyote=0;p.gliding=false;p.jumpCut=false;p.jumpAge=0;p.climbing=false;p.land=p.landStrength=0;p.launch=-10;p.launchType='jump';p.pullup=p.hurtPose=0;p.pushing=false;s.swimming=false;s.air=level.airMax||8;p.airJump=1;p.dash=p.dashCooldown=0;p.dashAir=1;p.pound=false;p.shield=level.reserve?4:easy?2:1;p.immune=1.1;s.deaths++;s.chase=null;emit('respawn')}
 function hurt(){if(p.immune)return;s.damage++;if(p.shield){p.shield--;p.immune=1.15;p.hurtPose=.24;p.ground=null;p.coyote=0;p.vy=-250;p.vx=-p.face*140;emit('hurt')}else respawn()}
 const available=o=>o.broken||o.seasonOnly&&o.seasonOnly!==s.season||o.lock&&level.locks?.find(k=>k.id===o.lock)?.open?false:o.kind==='fold'?o.active!==false:o.kind==='growth'?o.growth>=.95:o.kind==='light'?o.active!==false:true;
 function tick(dt,input={}){
   if(s.finished)return;s.time+=dt;p.climbing=false;p.pushing=false;s.beat=(s.time%0.5)/0.5;
   const press=k=>(k==='jump'&&input.jumpPress)||input[k]&&!s.previous[k],dir=Number(!!input.right)-Number(!!input.left);
   for(const k of ['buffer','coyote','slide','attack','immune','ropeLock','wallGrace','wallLock','land','dash','dashCooldown','pullup','hurtPose'])p[k]=Math.max(0,p[k]-dt);
   if(press('jump')){p.buffer=cfg.buffer;if(level.rhythm&&Math.min(s.beat,1-s.beat)<.2){s.rhythmHits++;emit('rhythm')}}
   if(press('attack')&&!p.attack){p.attack=.23;p.attackDir=input.up?'up':input.down&&!p.ground?'down':'forward';emit('attack');if(p.attackDir==='down')p.vy=720}
   for(const w of level.waterZones||[])w.y=approach(w.y,w.targetY,dt*100);
   for(const o of level.platforms){
 const ox=o.x,oy=o.y;
 if(o.liftControl){o.y=approach(o.y,s.objectives.includes(o.liftControl)?o.liftTo:o.baseY,dt*(o.liftSpeed||110));}
 else if(o.kind==='moving'){o.x=o.baseX+Math.sin(s.time*o.period)*o.amp;o.y=o.baseY+Math.sin(s.time*o.period*.73)*(o.ampY||0)}
 if(o.revealWith)o.active=s.objectives.includes(o.revealWith);
 if(o.waterFloat){const water=level.waterZones?.find(z=>o.baseX+o.w/2>=z.x&&o.baseX+o.w/2<=z.x+z.w);if(water)o.y=water.y-10;}
 if(o.flex)o.y=approach(o.y,o.baseY+(p.ground===o?o.flex:0),dt*38);
 if(o.kind==='fold'){const period=o.rhythmWith&&s.objectives.includes(o.rhythmWith)?o.wateredPeriod:o.period;const phase=(s.time%period)/period;o.warning=phase>.57&&phase<.75;o.active=phase<.75}
 if(o.kind==='fragile'&&!o.broken){o.stress=(o.stress||0)+(p.ground===o?dt:0);o.warning=o.stress>o.breakAfter*.35;if(o.stress>=o.breakAfter){o.broken=true;emit('break')}}
 if(o.kind==='growth')o.growth=approach(o.growth,o.active?1:0,dt*1.6);
 o.dx=o.x-ox;o.dy=o.y-oy;
 }
 for(const r of level.vines)if(p.rope!==r){r.omega=(r.omega||0)+(-Math.sin(r.angle||0)*3.9-(r.omega||0)*.7+Math.sin(s.time*1.2)*.08)*dt;r.angle=clamp((r.angle||0)+r.omega*dt,-1.15,1.15)}
 if(p.ground&&!available(p.ground))p.ground=null;
   if(p.ground){p.x+=p.ground.dx||0;p.y+=p.ground.dy||0;p.coyote=cfg.coyote}
   if(dir)p.face=dir;
   if(level.reserve){
     for(const z of level.objectives)if((!z.done||z.season&&z.season!==s.season)&&(!z.needs||z.needs.every(k=>s.objectives.includes(k)))&&(!z.action||(level.mode==='reservoir'?!!input[z.action]:press(z.action)))&&Math.hypot(p.x+p.w/2-z.x,p.y+p.h/2-z.y)<(z.action?(level.mode==='reservoir'?112:72):43)){if(!z.done){z.done=true;s.objectives.push(z.id)}if(z.season){s.season=z.season;emit('season');}if(z.water){const w=level.waterZones.find(a=>a.id===z.water);if(w)w.targetY=z.waterTarget;}if(z.checkpoint&&z.checkpoint.order>(s.checkpoint.order||0)){s.checkpoint={...z.checkpoint};s.air=level.airMax||8;emit('checkpoint')}emit('objective')}
     for(const lock of level.locks){const ready=lock.needs.every(k=>s.objectives.includes(k));if(ready&&!lock.open){lock.open=true;emit('unlockDoor')}}
     const ladder=level.climbs.find(z=>overlap(p,z)&&(!z.seasonOnly||z.seasonOnly===s.season)&&(!z.needs||z.needs.every(k=>s.objectives.includes(k))));
     if(ladder&&(input.up||input.down)&&!press('jump')){p.climbing=true;s.swimming=false;
       p.x=approach(p.x,ladder.x+ladder.w/2-p.w/2,dt*240);p.y=clamp(p.y+(input.down?1:-1)*dt*205,ladder.top-p.h,ladder.bottom-p.h);p.vx=p.vy=0;p.ground=null;p.coyote=0;
       if(p.y<=ladder.top-p.h+.1||p.y>=ladder.bottom-p.h-.1){const surfaceY=input.down?ladder.bottom:ladder.top;const top=level.platforms.find(o=>Math.abs(o.y-surfaceY)<1&&p.x+p.w/2>=o.x&&p.x+p.w/2<=o.x+o.w);if(top){p.ground=top;p.coyote=cfg.coyote}}
       s.previous={...input};return;
     }
   }
   if(p.rope){
     const r=p.rope;r.angle=clamp(r.angle,-1.15,1.15);
     r.omega+=(-Math.sin(r.angle)*3.9+dir*3.1-r.omega*.26)*dt;r.angle+=r.omega*dt;
     p.x=r.x+Math.sin(r.angle)*r.length-p.w/2;p.y=r.y+Math.cos(r.angle)*r.length-p.h/2;
     if(press('jump')||press('attack')){p.vx=Math.cos(r.angle)*r.omega*r.length+dir*120;p.vy=-300-Math.sin(r.angle)*r.omega*r.length;p.rope=null;p.ropeLock=.5;p.buffer=0;p.jumpCut=false;p.launch=s.time;p.launchType='vine';emit('jump')}
     s.previous={...input};return;
   }
   if(p.hang){if(input.down){p.hang=null;p.vy=60;p.ropeLock=.4}else if(p.buffer||input.up){const h=p.hang;p.x=h.side>0?h.o.x+3:h.o.x+h.o.w-p.w-3;p.y=h.o.y-p.h;p.hang=null;p.buffer=0;p.vy=0;p.ground=h.o;p.pullup=.22;emit('climb')}s.previous={...input};return}
   if(press('down')&&p.ground&&p.slide<=0&&dir&&Math.abs(p.vx)>265){p.slide=.23;emit('slide')}if(press('down')&&!p.ground&&!p.coyote&&p.vy>0){p.pound=true;p.vy=cfg.fallCap;emit('pound')}
   const newH=p.slide||input.down&&p.ground?32:60;
   if(newH!==p.h){const candidate={...p,y:p.y+p.h-newH,h:newH};if(!level.platforms.some(o=>o.solid&&available(o)&&overlap(candidate,o))){p.y=candidate.y;p.h=newH}}
   const amount=Number.isFinite(input.move)?clamp(Math.abs(input.move),0,1):1;
   const wet=level.waterZones?.find(z=>p.x+p.w/2>z.x&&p.x+p.w/2<z.x+z.w&&p.y+p.h*.6>z.y&&p.y<z.bottom);s.swimming=!!wet;if(wet){s.air=p.y+13>wet.y?Math.max(0,s.air-dt):level.airMax||8;if(s.air===0){respawn();s.air=level.airMax||8;s.swimming=false;s.previous={...input};return}}else s.air=level.airMax||8;
   const crouching=p.ground&&p.h<45;
   const target=dir*(wet?155:crouching?125:p.ground?(input.run?cfg.run:cfg.walk):(input.run?cfg.airRun:cfg.airWalk))*amount;
   if(press('dash')&&!p.dashCooldown&&(p.ground||p.dashAir)){p.dash=.15;p.dashCooldown=.85;if(!p.ground)p.dashAir=0;p.vx=p.face*690;p.vy=0;emit('dash')}
   if(p.dash){p.vx=p.face*690;p.vy=0}else if(!p.slide&&!p.wallLock){const turning=dir&&p.vx*dir<0,rate=!dir?(p.ground?cfg.brake:cfg.airBrake):turning?(p.ground?cfg.groundTurn:cfg.airTurn):(p.ground?cfg.groundAccel:cfg.airAccel);const ice=p.ground?.ice&&!input.down;p.vx=approach(p.vx,target,rate*dt*(ice?(!dir?.19:turning?.27:.45):1));}
   else if(p.slide)p.vx=approach(p.vx,dir?dir*125*amount:0,(dir?1200:cfg.brake)*dt);
   if(p.buffer&&(p.coyote||p.wallGrace)){const wall=p.coyote?0:p.wall;p.vy=-cfg.jump;if(wall){p.vx=-wall*310;p.face=-wall;p.wallLock=.07;emit('wallJump')}p.buffer=p.coyote=p.wallGrace=0;p.ground=null;p.wall=0;p.glide=0;p.jumpCut=true;p.jumpAge=0;p.launch=s.time;p.launchType=wall?'wall':'jump';p.land=0;emit('jump')}
   else if(level.allowDouble!==false&&p.buffer&&p.airJump&&!p.ground&&!p.coyote&&!p.wallGrace&&!p.rope&&!p.hang&&p.jumpAge>.12){p.airJump=0;p.buffer=0;p.vy=-525;p.pound=false;p.glide=0;p.jumpAge=0;p.jumpCut=true;p.launch=s.time;p.launchType='double';p.land=0;emit('doubleJump')}
   if(p.jumpCut){p.jumpAge+=dt;if(!input.jump&&p.jumpAge>=cfg.jumpMin&&p.vy<-195){p.vy=-195;p.jumpCut=false}}
   if(wet){p.dash=0;p.vy=approach(p.vy,input.down?165:input.up||input.jump?-210:-35,dt*700);p.vx=approach(p.vx,target,dt*1000);p.pound=false;}else if(!p.dash){const gravity=p.vy>55?cfg.fallGravity:Math.abs(p.vy)<55?cfg.apexGravity:cfg.gravity;p.vy=Math.min(cfg.fallCap,p.vy+gravity*dt);}
   for(const z of level.interactives||[])if(z.kind==='wind'&&(!z.needs||z.needs.every(k=>s.objectives.includes(k)))&&overlap(p,z)&&input.up){p.vy=Math.max(-410,p.vy-z.lift*dt*1.6);p.pound=false}
   p.gliding=!!(input.jump&&p.vy>0&&!p.ground&&p.glide<1.6);if(p.gliding){p.vy=Math.min(p.vy,cfg.glide);p.glide+=dt}
   if(p.wall&&dir===p.wall&&p.vy>105)p.vy=105;
   const oldWall=p.wall;p.wall=p.wallGrace?oldWall:0;
   const oldX=p.x;p.x=clamp(p.x+p.vx*dt,0,level.width-p.w);
   for(const o of level.platforms)if(o.solid&&available(o)&&overlap(p,o)){
     if(o.pushable&&p.ground&&dir&&Math.abs(p.y+p.h-(o.y+o.h))<12){const nx=clamp(o.x+dir*dt*105,o.pushMin,o.pushMax);o.x=nx;o.baseX=nx;p.pushing=true;}
     const side=oldX+p.w<=o.x+2?1:oldX>=o.x+o.w-2?-1:p.vx>=0?1:-1;p.x=side>0?o.x-p.w:o.x+o.w;p.wall=side;p.wallGrace=.1;p.vx=0;
     if(p.vy>0&&input.up&&Math.abs(p.y-o.y)<30&&!p.ropeLock)p.hang={o,side};
   }
   const oldBottom=p.y+p.h,oldTop=p.y,prevGround=p.ground;p.y+=p.vy*dt;p.ground=null;
 let landing=null,landingY=Infinity,ceiling=-Infinity;
 for(const o of level.platforms){
 if(!available(o)||p.x+p.w<=o.x||p.x>=o.x+o.w)continue;
 const sy=surface(o,p.x+p.w/2),was=surface(o,oldX+p.w/2);
 if(p.vy>=0&&(oldBottom<=was+2||prevGround===o)&&((p.y+p.h>=sy)||(prevGround===o&&Math.abs(sy-oldBottom)<12))&&sy<landingY){landing=o;landingY=sy}
 else if(o.solid&&p.vy<0&&oldTop>=o.y+o.h-2&&p.y<=o.y+o.h)ceiling=Math.max(ceiling,o.y+o.h);
 }
 if(ceiling>-Infinity){p.y=ceiling;p.vy=0}
 if(landing){const o=landing;p.y=landingY-p.h;if(o.kind==='fragile'&&p.pound){o.broken=true;p.ground=null;p.vy=cfg.fallCap;emit('break')}else{p.airJump=1;p.dashAir=1;p.pound=false;
 if(o.kind==='mushroom'){if(o.bounceX)p.vx=o.bounceX;p.vy=-o.bounce;p.jumpCut=false;p.glide=0;p.coyote=0;o.bounceAt=s.time;p.launch=s.time;p.launchType='bounce';p.land=0;emit('bounce')}
 else{if(!prevGround&&p.vy>85){p.land=.20;p.landStrength=clamp(p.vy/560,.25,1);if(p.vy>300)emit('land')}p.vy=0;p.ground=o;p.jumpCut=false;p.glide=0;p.coyote=cfg.coyote;p.wall=p.wallGrace=0}}
 }
   if(!p.ground&&!p.ropeLock&&input.up)for(const r of level.vines){
     const rx=r.x+Math.sin(r.angle||0)*r.length,ry=r.y+Math.cos(r.angle||0)*r.length;
     if(Math.hypot(p.x+p.w/2-rx,p.y+p.h/2-ry)<52){r.angle=r.angle||0;r.omega=clamp(p.vx/r.length,-2,2);p.rope=r;emit('vine');break}
   }
   for(const a of level.sparks)if(!a.got&&Math.hypot(p.x+p.w/2-a.x,p.y+p.h/2-a.y)<34){a.got=true;s.combo=s.time-s.lastSpark<.75?s.combo+1:1;s.lastSpark=s.time;s.sparks++;emit('spark')}
   for(const a of level.spirits)if(!a.got&&Math.hypot(p.x+p.w/2-a.x,p.y+p.h/2-a.y)<48){a.got=true;s.spirits++;if(a.secret)s.secrets++;emit('rescue')}
   for(const a of level.plants){if(a.gone)continue;const reach=p.attackDir==='up'?{x:p.x-18,y:p.y-75,w:p.w+36,h:p.h+75}:p.attackDir==='down'?{x:p.x-18,y:p.y,w:p.w+36,h:p.h+70}:{x:p.face>0?p.x:p.x-65,y:p.y-20,w:p.w+65,h:p.h+40};
     if(p.attack&&overlap(reach,a)){a.gone=true;if(a.kind==='light'){for(const b of level.platforms)if(b.kind==='light'&&b.baseX===a.targetX)b.active=true;emit('light')}if(a.kind==='growth'){const bridge=level.platforms.find(o=>o.kind==='growth'&&o.baseX===a.targetX);if(bridge)bridge.active=true;emit('growth')}if(a.kind==='bud'){s.sparks+=5;p.shield=Math.min(easy?2:1,p.shield+1)}emit('plant')}
     else if(a.kind==='flower'){if(level.reserve){const ph=((s.time+(a.offset||0))%(a.period||2.6))/(a.period||2.6);a.warning=ph>.35&&ph<.6;a.active=ph>=.6&&ph<.76;const bite={x:a.x-8,y:a.y+4,w:a.w+16,h:a.h-12};if(a.active&&overlap(p,bite))hurt()}else if(Math.sin(s.time*2.7+a.x)>.15&&overlap(p,a))hurt()}
   }
   for(const h of level.hazards||[]){const phase=((s.time+h.phase)%h.period)/h.period;h.warning=phase>.42&&phase<.58;h.active=phase>=.58&&phase<.88;if(h.active&&overlap(p,h))hurt()}
   for(const gate of level.gates||[]){if(gate.done||gate.phase!==s.phase)continue;const near=Math.hypot(p.x+p.w/2-gate.x,p.y+p.h/2-gate.y)<(gate.mode==='hold'?55:85);
     if(level.mode==='arena'){const contact=near&&p.ground?.routeId===gate.routeId;gate.hold=gate.mode==='hold'&&contact?gate.hold+dt:0;const ok=gate.mode==='magic'?contact&&p.attack:gate.mode==='hold'?gate.hold>=.55:contact;
       if(ok){gate.done=true;s.phase++;emit('phase');if(!s.visited.includes(gate.phase))s.visited.push(gate.phase)}
     }else if(p.attack&&near){gate.done=true;s.phase++;emit('phase')}else if(p.x>gate.x+55){p.x=gate.x+55;p.vx=0}
   }
   for(const a of level.collectibles||[])if(!a.got&&Math.hypot(p.x+p.w/2-a.x,p.y+p.h/2-a.y)<40){a.got=true;if(a.kind==='plant'){if(!s.herbarium.includes(a.id))s.herbarium.push(a.id)}else if(a.kind==='seed'){s.inventory.push(a.id);if(a.id==='rootSeal'){for(const o of level.platforms)if(o.rootSeal)o.active=true;emit('rootSeal')}}else s.crystals++;emit('rare')}
   for(const z of level.interactives||[])if(z.kind==='planter'&&!z.done&&s.inventory.includes(z.seed)&&p.attack&&Math.hypot(p.x+p.w/2-(z.x+z.w/2),p.y+p.h/2-(z.y+z.h/2))<95){const o=level.platforms.find(o=>o.kind==='growth'&&o.baseX===z.targetX);if(o){o.active=true;z.done=true;s.inventory.splice(s.inventory.indexOf(z.seed),1);emit('growth')}}
   for(const [i,z] of (level.sections||[]).entries())if((z.gatePhase!=null?s.phase>z.gatePhase:z.routeId!=null?p.ground?.routeId===z.routeId:p.x>=z.x)&&!s.visited.includes(i)){s.visited.push(i);emit('section')}
   for(const cp of level.checkpoints)if(cp.routeId!=null?(p.ground?.routeId===cp.routeId&&cp.order>(s.checkpoint.order||0)):(cp.x>s.checkpoint.x&&p.x>=cp.x&&p.ground)){s.checkpoint=cp;emit('checkpoint')}
   if(p.x>=level.chaseStart&&s.chase===null){s.chase=p.x-(level.chaseLead||420);emit('chase')}
   if(s.chase!==null){s.chase+=dt*(level.chaseSpeed||180);if(level.mode==='chase')for(const o of level.platforms)if(o.kind==='fragile'&&!o.broken&&s.chase>o.x){o.broken=true;emit('break')}if(p.x<s.chase+35)respawn()}
   if(level.waterY!=null&&p.y+p.h>level.waterY)respawn();
   if(p.y>(level.bounds?.bottom||650)||p.y<((level.bounds?.top||-350)-300))respawn();
   if((!level.reserve||level.required.every(k=>s.objectives.includes(k)))&&(level.exit?(p.ground?.routeId===level.exit.routeId&&Math.abs(p.x+p.w/2-level.exit.x)<55&&(!level.exit.requires||s.inventory.includes(level.exit.requires))):(p.x>=level.finish&&p.ground))&&s.phase===(level.gates||[]).length){s.finished=true;emit('finish')}
   s.previous={...input};
 }
 return {s,tick,respawn};
}
G.GreenhouseEscapeCore={cfg,firstLevel,makeLevel,chapters,flora,precisionLab,create,reserveChapters,reserveReady,reserveOrder,makeReserve};
})(globalThis);
