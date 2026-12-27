(function(){
"use strict";
const A="./elemental-art/", W=1672,H=941, C=()=>ElementalCourse, S=()=>ElementalState;
const name="Ліора Вітрейн", el=(tag,cls)=>Object.assign(document.createElement(tag),cls?{className:cls}:{});
function add(p,tag,s,cls){const n=el(tag,cls);if(s!==undefined)n.textContent=s;p.append(n);return n;}
function btn(p,s,fn){const n=add(p,"button",s);n.type="button";n.onclick=fn;return n;}
const image=src=>new Promise((resolve,reject)=>{let im=new Image();im.onload=()=>resolve(im);im.onerror=()=>reject(Error("Не завантажено: "+src));im.src=src;});
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const d=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
let remembered=null;
function mountLiveElements(content){
 const host=add(content,"section",undefined,"elem-room live-library");add(host,"p","Завантаження магічного залу…");
 Promise.all([image(A+"ELEM-A03-approved.png"),image("./hero-idle-v0923.png"),image(A+"professor-eight-directions.png"),fetch(A+"masks.json").then(r=>{if(!r.ok)throw Error("Немає опису ресурсів");return r.json();})]).then(async([bg,hero,prof,masks])=>{
 const sprites=await Promise.all(masks.map(async o=>{const im=await image(A+o.id+".png");const c=el("canvas");c.width=im.width;c.height=im.height;const g=c.getContext("2d",{willReadFrequently:true});g.drawImage(im,0,0);return {...o,im,alpha:g.getImageData(0,0,c.width,c.height).data};}));
 if(host.isConnected)begin(host,bg,hero,prof,sprites);
 }).catch(err=>{if(!host.isConnected)return;host.replaceChildren();add(host,"p",err.message);btn(host,"← Головний корпус",renderMainBuilding);btn(host,"Спробувати ще",()=>renderLocation("elements"));});
}
function begin(host,bg,hero,prof,sprites){
 host.replaceChildren();const cv=add(host,"canvas",undefined,"elem-world");cv.setAttribute("aria-label","Кабінет магії стихій. Торкнися підлоги, щоб рухатися");const ctx=cv.getContext("2d"), tools=add(host,"div",undefined,"elem-tools"), selectPanel=add(host,"div",undefined,"elem-selection");selectPanel.hidden=true;
 const exit=btn(tools,"← Корпус",()=>{remembered=null;renderMainBuilding()});
 const minus=btn(tools,"−",()=>zoom(z/1.2));minus.ariaLabel="Віддалити";
 const plus=btn(tools,"+",()=>zoom(z*1.2));plus.ariaLabel="Наблизити";
 const camera=btn(tools,"Камера • слідом",()=>{follow=!follow;camera.textContent=follow?"Камера • слідом":"Камера • вільна";});
 btn(tools,"Станції",stationMenu);btn(tools,"Уроки",()=>lessonMenu());btn(tools,"Книги",bookMenu);btn(tools,"Героїня",()=>{remember();renderProfile(()=>renderLocation("elements"));});btn(tools,"Сумка",()=>{remember();renderInventory();});
 const wheel=add(host,"div",undefined,"elem-joy");const nub=add(wheel,"div");wheel.setAttribute("aria-label","Джойстик");let joystick=[0,0],joyId=null;
 const owner=player, restore=remembered?.owner===owner?remembered:null;remembered=null;
 let pos=restore?.pos||[829,865],direction=restore?.direction??4,z=restore?.z||1,follow=restore?.follow??true,cycle=0,rest=0,route=[],selected=null,modal=null,stopPractice=null,CW=1,CH=1,offset=[0,0],base=1,dpr=1,last=0,raf=0,disposed=false,approachTarget=null,patrolTime=0,profP=[934,575],profDir=0,profMotion=0;
 const drawWalk=createAcademyWalk(hero);
 const entities=sprites.filter(o=>o.id!=="center-magic"),Magic=sprites.find(o=>o.id==="center-magic");
 const stations=entities.filter(o=>["water","fire","earth","air","center-base","prof-desk","book-table"].includes(o.id));
 const npc={id:"professor",name:"Професорка "+name,approach:[922,615],box:[876,470,100,100]};
 const state=()=>S().normalize(owner.elemental);
 function save(next,reward=null){
   if(player!==owner)return false;
   const before={elemental:owner.elemental,xp:owner.xp,coins:owner.coins,level:owner.level,inventory:owner.inventory,lastSaved:owner.lastSaved};
   owner.elemental=next;
   if(reward){addXP(reward.xp,true);owner.coins=(Number(owner.coins)||0)+reward.coins;
     if(reward.certificate){owner.inventory=structuredClone(owner.inventory||[]);if(!owner.inventory.some(i=>i.id==="elemental_certificate"))owner.inventory.push({id:"elemental_certificate",quantity:1});}}
   if(!saveGame()){Object.assign(owner,before);return false;}updateHeader();return true;
 }
 function remember(){remembered={owner,pos:[...pos],direction,z,follow};}
 function floor(x,y){const edge=Math.max(26,350-(y-520)*.76);return y>=530&&y<=914&&x>=edge&&x<=W-edge;}
 function valid(x,y){if(!floor(x,y))return false;if(y>=849&&y<=929&&((x>=607&&x<=683)||(x>=980&&x<=1052)))return false;return !entities.some(o=>{const [a,b,w,h]=o.foot;return w>0&&x>a-12&&x<a+w+12&&y>b-8&&y<b+h+9;});}
 if(!valid(...pos))pos=[830,870];
 function segment(a,b){const n=Math.max(1,Math.ceil(d(a,b)/7));for(let i=1;i<=n;i++)if(!valid(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n))return false;return true;}
 const cols=63,rows=22,grid=Array.from({length:cols*rows},(_,i)=>{const a=[20+(i%cols)*26,530+Math.floor(i/cols)*18];return {a,ok:valid(...a)};});
 function findPath(a,b){if(valid(...b)&&segment(a,b))return [b];let from=-1,best=Infinity;grid.forEach((g,i)=>{const ds=d(a,g.a);if(g.ok&&ds<best&&segment(a,g.a)){best=ds;from=i;}});if(from<0)return [];
  const prev=new Int32Array(grid.length).fill(-1),q=[from];prev[from]=from;let target=from,near=Infinity;
  for(let k=0;k<q.length;k++){const i=q[k],a=grid[i].a,ds=d(a,b);if(ds<near){target=i;near=ds;}const x=i%cols,y=Math.floor(i/cols);for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){const u=x+dx,v=y+dy;if(u<0||u>=cols||v<0||v>=rows)continue;const j=v*cols+u;if(prev[j]!==-1||!grid[j].ok||!segment(a,grid[j].a))continue;prev[j]=i;q.push(j);}}
  const out=[];for(let i=target;;i=prev[i]){out.push(grid[i].a);if(i===from)break;}out.reverse();if(valid(...b)&&segment(out.at(-1),b))out.push(b);return out;
 }
 function navigate(q){route=findPath(pos,q);}
 function scale(){return base*z;}
 function limit(){const s=scale();offset[0]=clamp(offset[0],Math.min(0,CW-W*s),Math.max(0,(CW-W*s)/2));offset[1]=clamp(offset[1],Math.min(0,CH-H*s),Math.max(0,(CH-H*s)/2));}
 function resize(){const r=host.getBoundingClientRect();CW=Math.max(1,r.width);CH=Math.max(1,r.height);dpr=Math.min(2,window.devicePixelRatio||1);cv.width=Math.round(CW*dpr);cv.height=Math.round(CH*dpr);base=Math.max(CW/W,CH/H);offset=[CW*.5-pos[0]*scale(),CH*.62-pos[1]*scale()];limit();}
 function zoom(next,x=CW/2,y=CH/2){const s=scale();z=clamp(next,1,2.8);const k=scale()/s;offset=[x-(x-offset[0])*k,y-(y-offset[1])*k];limit();}
 function point(e){const r=cv.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top];}
 function world(p){return [(p[0]-offset[0])/scale(),(p[1]-offset[1])/scale()];}
 function pick(p){if(d(p,[profP[0],profP[1]-40])<43)return npc;return [...sprites].sort((a,b)=>b.foot[1]+b.foot[3]-a.foot[1]-a.foot[3]).find(o=>{let [x,y,w,h]=o.box,xx=Math.floor(p[0]-x),yy=Math.floor(p[1]-y);return xx>=0&&xx<w&&yy>=0&&yy<h&&o.alpha[(yy*w+xx)*4+3]>100;});}
 function closeSelection(){selected=null;approachTarget=null;selectPanel.hidden=true;selectPanel.replaceChildren();}
 function select(o){if(o.id==="center-magic")o=entities.find(x=>x.id==="center-base");selected=o;selectPanel.replaceChildren();selectPanel.hidden=false;add(selectPanel,"strong",o.name);const tgt=o===npc?[profP[0],profP[1]+35]:o.approach;
 btn(selectPanel,"Підійти",()=>{approachTarget=o;navigate(tgt);});const open=btn(selectPanel,"Взаємодіяти",()=>interact(o));open.disabled=d(pos,tgt)>45;btn(selectPanel,"✕",closeSelection);}
 function interact(o){if(o===npc||o.id==="prof-desk")profDialog();else if(o.id==="book-table")bookMenu();else if(o.id==="center-base")lessonMenu("mix");else if(["water","fire","earth","air"].includes(o.id))lessonMenu(o.id);else bookMenu();}
 function closeModal(){stopPractice?.();stopPractice=null;modal?.remove();modal=null;}
 function overlay(title){closeSelection();route=[];joystick=[0,0];closeModal();modal=add(host,"section",undefined,"elem-overlay");modal.setAttribute("role","dialog");modal.setAttribute("aria-label",title);const top=add(modal,"header",undefined,"elem-head");add(top,"h2",title);btn(top,"Закрити ✕",closeModal);const body=add(modal,"div",undefined,"elem-body");return body;}
 function stationMenu(){const body=overlay("Станції магії");for(const o of [...stations,npc]){const card=add(body,"div",undefined,"elem-card");if(o.im){const im=add(card,"img");im.src=o.im.src;im.alt=o.name;}add(card,"h3",o.name);btn(card,"Знайти в залі",()=>{closeModal();select(o);approachTarget=o;navigate(o===npc?[profP[0],profP[1]+35]:o.approach);});}}
 function profDialog(){const body=overlay("Професорка "+name);const portrait=add(body,"img",undefined,"elem-portrait");portrait.src=A+"professor-front.png";portrait.alt="Професорка "+name;add(body,"p","Вітаю, ученице. Майстерність стихій — це не сила заради сили, а мистецтво рівноваги. Спочатку вивчімо основи, потім кожну стихію та їхні поєднання.");const m=S().mastery(state());add(body,"p","Вода: "+m.water+"/3 · Вогонь: "+m.fire+"/3 · Земля: "+m.earth+"/3 · Повітря: "+m.air+"/3 · Поєднання: "+m.mix+"/8");btn(body,"До навчальної програми",()=>lessonMenu());btn(body,"Відкрити підручники",bookMenu);btn(body,"Комбінована магія",()=>lessonMenu("mix"));btn(body,"Фінальний іспит",()=>lessonDetail(C().lessons[19]));}
 function lessonMenu(filter){const body=overlay(filter?C().elements[filter].name+" · уроки":"Навчальна програма");const s=state(),complete=C().lessons.filter(l=>(s.scores[l.id]||0)>=l.pass).length;add(body,"p","Завершено "+complete+"/20 · Нагороди нараховуються один раз.");const list=add(body,"div",undefined,"elem-list");if(filter==="mix"&&(s.scores[19]||0)>=70){const triple=add(body,"div",undefined,"elem-card");add(triple,"h3","Вільна практика · три стихії");add(triple,"p","Поєднай три обрані стихії без додаткової винагороди.");const kinds=["water","fire","earth","air"];for(const omit of kinds){const pair=kinds.filter(k=>k!==omit);btn(triple,pair.map(k=>C().elements[k].name).join(" + "),()=>triplePractice(pair));}}for(const l of C().lessons.filter(l=>!filter||l.kind===filter)){const card=add(list,"article",undefined,"elem-lesson");const passed=(s.scores[l.id]||0)>=l.pass,allowed=S().allowed(s,l.id);add(card,"h3",l.id+". "+l.title);add(card,"p",passed?"Оцінка: "+s.scores[l.id]+"%":allowed?"Доступний":"🔒 Спочатку заверши попередні уроки");const b=btn(card,passed?"Повторити":s.run?.id===l.id?"Продовжити":"Розпочати",()=>lessonDetail(l));b.disabled=!allowed;}}
 function triplePractice(channels){const body=overlay("Три стихії · вільна практика");stopPractice=ElementalPractice.mount(body,{mode:"balance",kind:"mix",goal:"Утримай три стихії у рівновазі",channels,hold:8},score=>{const b=overlay("Результат тренування");add(b,"h3",score+"%");add(b,"p",score>=70?"Гармонію трьох стихій досягнуто.":"Спробуй знову.");btn(b,"Повторити",()=>triplePractice(channels));btn(b,"До поєднань",()=>lessonMenu("mix"));});}
 function lessonDetail(l){const body=overlay(l.id+". "+l.title),s=state();add(body,"p",l.theory);add(body,"p","Критерій успіху — не менше "+l.pass+"%. Завдання: "+l.stages.map(x=>x.goal).join("; ")+".");if(!S().allowed(s,l.id)){add(body,"p","Цей урок відкриється після завершення попередніх.");btn(body,"До програми",()=>lessonMenu());return;}add(body,"p","Перша успішна спроба: "+l.xp+" XP · "+l.coins+" аурінів");btn(body,s.run?.id===l.id?"Продовжити практику":"Почати практику",()=>{if(save(S().start(state(),l.id)))practice(l);else add(body,"p","Не вдалося зберегти початок.");});btn(body,"До програми",()=>lessonMenu());}
 function practice(l){const s=state(),run=s.run;if(!run||run.id!==l.id){lessonDetail(l);return;}const body=overlay(l.title+" · "+(run.step+1)+"/"+l.stages.length);add(body,"p",l.stages[run.step].goal);stopPractice=ElementalPractice.mount(body,l.stages[run.step],score=>{const result=S().record(state(),score);if(!save(result.state,result.reward)){add(body,"p","Не вдалося зберегти результат. Повернися до уроку.");btn(body,"До уроку",()=>lessonDetail(l));return;}if(result.done){const b=overlay("Результат уроку");add(b,"h3",result.score+"% · "+(result.score>=90?"Відмінно":result.score>=80?"Добре":"Зараховано"));add(b,"p",result.reward?("Отримано "+result.reward.xp+" XP та "+result.reward.coins+" аурінів"+(result.reward.certificate?". Сертифікат додано до інвентарю.":".")):"Повторно нагорода не нараховується.");btn(b,"Продовжити навчання",()=>lessonMenu());}else if(result.retry){const b=overlay("Практику потрібно повторити");add(b,"p","Результат "+result.score+"%. Професорка радить сповільнитися та стежити за точністю. Попередні етапи збережено.");btn(b,"Спробувати знову",()=>practice(l));btn(b,"До уроків",()=>lessonMenu());}else{const b=overlay("Етап завершено");add(b,"p","Результат "+result.score+"%. Прогрес збережено.");btn(b,"Наступний етап",()=>practice(l));}},l.id);}
 function bookMenu(){const body=overlay("Бібліотека кафедри");C().books.forEach((book,i)=>{const card=add(body,"article",undefined,"elem-book-cover");const pic=add(card,"img");pic.src=A+"book-"+(i+1)+".webp";pic.alt="Обкладинка: "+book.title;add(card,"h3",book.title);add(card,"p",book.chapters.length+" розділів");btn(card,"Читати",()=>openBook(i,state().marks[i]));});}
 function openBook(i,page){const book=C().books[i],body=overlay(book.title);page=clamp(page,0,book.chapters.length-1);const s=state();s.marks[i]=page;save(s);const folio=add(body,"article",undefined,"elem-paper");const ch=book.chapters[page];add(folio,"small","Кафедра магії стихій · Том "+(i+1));add(folio,"h2",ch[0]);const picture=add(folio,"img");picture.src=A+C().elements[ch[2]||book.kind].art+".png";picture.alt="Навчальна ілюстрація";add(folio,"p",ch[1]);add(folio,"small",String(page+1)+" / "+book.chapters.length);const nav=add(body,"div",undefined,"elem-actions");btn(nav,"←",()=>openBook(i,page-1)).disabled=page===0;btn(nav,"Зміст",()=>{const b=overlay(book.title+" · Зміст");book.chapters.forEach((c,j)=>btn(b,(j+1)+". "+c[0],()=>openBook(i,j)));});btn(nav,"→",()=>openBook(i,page+1)).disabled=page===book.chapters.length-1;btn(nav,"До книг",bookMenu);}
 const pointers=new Map();let start=null,pinch=null,pan=false;
 cv.onpointerdown=e=>{if(modal)return;e.preventDefault();cv.setPointerCapture(e.pointerId);const p=point(e);pointers.set(e.pointerId,p);if(pointers.size===1){start={p,offset:[...offset],moved:false};pan=false;}else if(pointers.size===2){const [a,b]=pointers.values();pinch={d:d(a,b),z};route=[];start=null;}};
 cv.onpointermove=e=>{if(!pointers.has(e.pointerId))return;const p=point(e);pointers.set(e.pointerId,p);if(pinch&&pointers.size>=2){const [a,b]=pointers.values();zoom(pinch.z*d(a,b)/Math.max(1,pinch.d),(a[0]+b[0])/2,(a[1]+b[1])/2);return;}if(!start)return;if(d(p,start.p)>8){start.moved=true;if(follow){closeSelection();navigate(world(p));}else {offset=[start.offset[0]+p[0]-start.p[0],start.offset[1]+p[1]-start.p[1]];limit();}}};
 cv.onpointerup=e=>{if(!pointers.has(e.pointerId))return;const p=point(e);pointers.delete(e.pointerId);if(!pinch&&start&&!start.moved){const q=world(p),o=pick(q);if(o)select(o);else {closeSelection();navigate(q);}}if(!pointers.size){pinch=null;start=null;}};
 cv.onpointercancel=e=>{pointers.delete(e.pointerId);if(!pointers.size){pinch=null;start=null;}};
 cv.onwheel=e=>{e.preventDefault();const p=point(e);zoom(z*Math.exp(-e.deltaY*.002),p[0],p[1]);};
 function jmove(e){const r=wheel.getBoundingClientRect(),x=(e.clientX-r.left-r.width/2)/(r.width*.4),y=(e.clientY-r.top-r.height/2)/(r.height*.4),l=Math.max(1,Math.hypot(x,y));joystick=[x/l,y/l];nub.style.transform="translate("+joystick[0]*21+"px,"+joystick[1]*21+"px)";route=[];closeSelection();}
 wheel.onpointerdown=e=>{e.preventDefault();joyId=e.pointerId;wheel.setPointerCapture(joyId);jmove(e);};wheel.onpointermove=e=>{if(e.pointerId===joyId)jmove(e);};wheel.onpointerup=wheel.onpointercancel=()=>{joyId=null;joystick=[0,0];nub.style.transform="";};
 function shadow(x,y,rx,ry){ctx.save();ctx.translate(x,y);ctx.scale(1,ry/Math.max(1,rx));const gr=ctx.createRadialGradient(0,0,0,0,0,rx);gr.addColorStop(0,"#241c1566");gr.addColorStop(.58,"#241c1533");gr.addColorStop(1,"#241c1500");ctx.fillStyle=gr;ctx.fillRect(-rx,-rx,2*rx,2*rx);ctx.restore();}
 function drawSprite(o,t){const [x,y,w,h]=o.box;if(selected===o){ctx.save();ctx.shadowColor="#f3d577";ctx.shadowBlur=14;ctx.drawImage(o.im,x,y,w,h);ctx.restore();}ctx.drawImage(o.im,x,y,w,h);
 if(o.focus){const [x,y]=o.focus,k=o.id,col=C().elements[k]?.color;if(col){ctx.save();ctx.globalAlpha=.35+.16*Math.sin(t*.002);ctx.strokeStyle=col;ctx.lineWidth=1.5;for(let j=0;j<3;j++){const a=t*.001+j*2.1;ctx.beginPath();ctx.arc(x+Math.cos(a)*7,y+Math.sin(a*1.2)*9,3+Math.sin(a)*1.5,0,7);ctx.stroke();}ctx.restore();}}
 if(o.id==="center-base"&&Magic){const [a,b,c,h]=Magic.box;ctx.save();ctx.drawImage(Magic.im,a,b,c,h);ctx.globalCompositeOperation="screen";for(const [j,k] of ["water","fire","earth","air"].entries()){const co=C().elements[k].color;ctx.strokeStyle=co;ctx.globalAlpha=.28;ctx.lineWidth=2.2;ctx.beginPath();for(let i=0;i<20;i++){const f=i/19,x=832+Math.sin(f*7+t*.0015+j*1.6)*(35+f*10),y=655-f*95; i?ctx.lineTo(x,y):ctx.moveTo(x,y);}ctx.stroke();}ctx.restore();}}
 function drawProfessor(t){let [x,y]=profP;const h=105+(y-530)*.115,w=h*1.1,sw=prof.width/4,sh=prof.height/2;let ox=(profDir%4)*sw,oy=Math.floor(profDir/4)*sh;shadow(x,y,17,5);const bob=Math.sin(t*.007)*(.6+profMotion*2);
 ctx.save();ctx.translate(x,y);ctx.drawImage(prof,ox,oy,sw,sh,-w/2,-h+bob,w,h);ctx.restore();if(selected===npc){ctx.strokeStyle="#dabb71";ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(x,y,19,6,0,0,7);ctx.stroke();}}
 function paint(t){if(!host.isConnected||disposed){dispose();return;}raf=requestAnimationFrame(paint);const dt=last?Math.min(.045,(t-last)/1000):0;last=t;if(document.hidden)return;let old=[...pos];if(!modal&&!pinch){let target=route[0];if(target&&d(pos,target)<5){route.shift();target=route[0];}let v=Math.hypot(...joystick)>.09?joystick:target?[target[0]-pos[0],target[1]-pos[1]]:[0,0],n=Math.hypot(...v);if(n){const speed=145*dt,step=Math.min(speed,n===Math.hypot(...joystick)?speed*n:n);const x=pos[0]+v[0]/n*step,y=pos[1]+v[1]/n*step;if(segment(pos,[x,y]))pos=[x,y];else if(target)route=[];}
 const moved=d(pos,old);if(moved>.1){direction=(Math.round(Math.atan2(pos[0]-old[0],pos[1]-old[1])*4/Math.PI)+8)%8;cycle+=moved/55;rest=0;}else rest+=dt/.28;
 if(approachTarget){const a=approachTarget===npc?[profP[0],profP[1]+35]:approachTarget.approach;if(d(pos,a)<28){const o=approachTarget;approachTarget=null;route=[];select(o);interact(o);}else if(!route.length)approachTarget=null;}
 }if(follow&&!pinch){const k=1-Math.exp(-dt*6.8),s=scale();offset[0]+=(CW*.5-pos[0]*s-offset[0])*k;offset[1]+=(CH*.59-pos[1]*s-offset[1])*k;}limit();
 if(!modal&&selected!==npc&&approachTarget!==npc){patrolTime+=dt;const path=[[934,575],[1020,577],[1095,592],[1020,577]];const q=path[Math.floor(patrolTime/7)%path.length];const n=d(profP,q);if(n>3){const step=Math.min(n,37*dt),old=[...profP];profP=[profP[0]+(q[0]-profP[0])/n*step,profP[1]+(q[1]-profP[1])/n*step];profMotion=1;profDir=(Math.round(Math.atan2(profP[0]-old[0],profP[1]-old[1])*4/Math.PI)+8)%8;}else profMotion=0;}
 ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle="#171711";ctx.fillRect(0,0,CW,CH);ctx.save();ctx.translate(...offset);ctx.scale(scale(),scale());ctx.drawImage(bg,0,0,W,H);
 for(const o of entities){const [x,y,w,h]=o.foot;if(w)shadow(x+w/2,y+h*.78,Math.max(8,w*.50),Math.max(3,h*.17));}
 const sorted=entities.map(o=>({depth:o.foot[1]+o.foot[3],fn:()=>drawSprite(o,t)}));
 sorted.push({depth:profP[1],fn:()=>drawProfessor(t)},{depth:pos[1],fn:()=>{const h=84+clamp((pos[1]-530)/400,0,1)*73,w=h*192/304;shadow(pos[0],pos[1],w*.26,5);if(d(pos,old)>.12)drawWalk(ctx,direction,cycle,pos[0],pos[1],h/304);else ctx.drawImage(hero,(Math.floor(rest)%12)*192,direction*304,192,304,pos[0]-w/2,pos[1]-h*267/304,w,h);}});
 sorted.sort((a,b)=>a.depth-b.depth).forEach(o=>o.fn());ctx.restore();}
 function dispose(){if(disposed)return;disposed=true;cancelAnimationFrame(raf);stopPractice?.();observer.disconnect();window.removeEventListener("resize",resize);}
 const observer=new ResizeObserver(resize);observer.observe(host);window.addEventListener("resize",resize);resize();raf=requestAnimationFrame(paint);
}
window.mountLiveElements=mountLiveElements;
})();
