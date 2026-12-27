(function greenhouseModule(){
"use strict";
const SW=1671,SH=941,HASH="c25a791b4ba7f999eb25cdfc04d06d3daa9a49b3dd56343b5405cdac15b6dd88";
const SIZES={base:[1671,941],left:[1671,941],right:[1671,941],shadows:[1671,941],stool:[807,1173],table1:[1103,1203],table2:[1161,1254],table3:[1197,1191],table4:[1172,1196],rareSheet:[1448,1086],leftSheet:[1602,981]};
const PNG_KEYS=new Set(["base","left","right","shadows"]);
const T=[
["table1",380,495,270,294,789,[[386,785],[461,572],[605,574],[646,614],[654,667],[636,698],[628,760],[553,790],[388,790]],"Посадка та пересаджування"],
["table2",1019,497,270,292,789,[[1286,785],[1201,572],[1061,574],[1028,614],[1015,672],[1028,699],[1034,759],[1117,790],[1286,790]],"Дослідження рослин"],
["table3",480,301,199,198,499,[[480,494],[543,354],[652,354],[679,379],[681,423],[667,487],[607,499],[480,499]],"Збирання та підготовка рослин"],
["table4",985,296,199,203,499,[[1184,494],[1118,354],[1008,354],[986,379],[983,423],[997,487],[1055,499],[1184,499]],"Магічне вирощування"]];
const FLOOR=[[533,265],[690,265],[690,320],[970,320],[970,265],[1109,265],[1109,315],[1310,410],[1310,550],[1428,550],[1428,774],[1602,774],[1640,926],[30,926],[30,775],[225,775],[225,550],[365,550],[365,408],[530,315]];
let assets=null,reading=null,returnView=null;
// Original PNG/WebP bytes in SIZES order. Individual chunks are served by the PWA cache.
const LENGTHS=[3496705,53157,46058,71446,993164,1363464,1420500,1628958,1429846,1952690,2234690];
const PACKAGE_HASH="8f4a313481ba21a74a0e75cabb53d344a599825cc8a17eeb5917add1cd133cb5";
async function bundledPack(){
 const chunks=new Array(23);
 let next=0;
 async function readParts(){
   while(next<chunks.length){
     const n=next++, response=await fetch("./gh/garden-"+n+".bin");
     if(!response.ok)throw Error("Не завантажилася частина оранжереї "+n);
     chunks[n]=await response.blob();
   }
 }
 await Promise.all(Array.from({length:4},readParts));
 const bundle=new Blob(chunks);
 if(bundle.size!==LENGTHS.reduce((a,b)=>a+b,0))throw Error("Неповний пакет оранжереї");
 if(globalThis.crypto?.subtle){
   const sum=await crypto.subtle.digest("SHA-256",await bundle.arrayBuffer());
   if(Array.from(new Uint8Array(sum),v=>v.toString(16).padStart(2,"0")).join("")!==PACKAGE_HASH)
     throw Error("Пошкоджено пакет оранжереї");
 }
 let offset=0;
 return Object.fromEntries(Object.keys(SIZES).map((key,i)=>{
   const start=offset;offset+=LENGTHS[i];
   return [key,bundle.slice(start,offset,PNG_KEYS.has(key)?"image/png":"image/webp")];
 }));
}
const STATIONS={table1:"plant",table2:"book",table3:"harvest",table4:"care",leftSheet:"seed",rareSheet:"seed"};
// Cabinet contours follow the actual outer edges rather than the entire side wall.
const cabinets=[
 {name:"Шафа звичайного насіння",detail:"leftSheet",approach:[505,389],poly:[[326,178],[348,139],[471,79],[539,75],[539,294],[351,408],[324,392]]},
 {name:"Шафа рідкісного насіння",detail:"rareSheet",approach:[1201,411],poly:[[1127,90],[1196,85],[1300,140],[1338,187],[1338,399],[1301,410],[1127,293]]}
];
const door={name:"Вхід до оранжереї",exit:true};

function db(){return new Promise((ok,no)=>{const r=indexedDB.open("ignarion-greenhouse-assets",1);r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains("packs"))r.result.createObjectStore("packs");};r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);r.onblocked=()=>no(Error("Сховище оранжереї заблоковано."));});}
function imgFromBlob(blob,retained){return new Promise((ok,no)=>{const i=new Image(),url=URL.createObjectURL(blob);if(retained)retained.push(url);i.onload=()=>{if(!retained)URL.revokeObjectURL(url);ok(i);};i.onerror=()=>{URL.revokeObjectURL(url);no(Error("Пошкоджене зображення."));};i.src=url;});}
function imgFromURL(url){return new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(Error("Не завантажилася героїня."));i.src=url;});}
async function load(){if(assets)return assets;if(!reading)reading=(async()=>{try{const d=await db();try{const p=await new Promise((ok,no)=>{const r=d.transaction("packs").objectStore("packs").get("v1");r.onsuccess=()=>ok(r.result||null);r.onerror=()=>no(r.error);});return p&&Object.keys(SIZES).every(k=>p[k] instanceof Blob)?p:null;}finally{d.close();}}catch(e){return null;}})().then(p=>p||bundledPack()).catch(()=>null);try{const p=await reading;return assets=assets||p;}finally{reading=null;}}
async function store(p){const d=await db();try{await new Promise((ok,no)=>{const t=d.transaction("packs","readwrite");t.oncomplete=ok;t.onerror=()=>no(t.error);t.onabort=()=>no(t.error||Error("Не вдалося зберегти ресурси."));t.objectStore("packs").put(p,"v1");});}finally{d.close();}assets=p;}
async function parse(file){if(!file||file.size>24000000)throw Error("Обери оригінальний Ignarion-greenhouse.json.");const data=await file.arrayBuffer();if(globalThis.crypto?.subtle){const h=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",data)),x=>x.toString(16).padStart(2,"0")).join("");if(h!==HASH)throw Error("Файл не відповідає затвердженому пакету оранжереї.");}const raw=JSON.parse(new TextDecoder().decode(data));if(raw.kind!=="ignarion-greenhouse-v1"||!raw.images||!raw.formats)throw Error("Невірний пакет.");const p={};for(const [k,[w,h]] of Object.entries(SIZES)){const s=raw.images[k],mime=PNG_KEYS.has(k)?"image/png":"image/webp";if(typeof s!=="string"||s.length>6500000||raw.formats[k]!==mime)throw Error("Відсутній або некоректний ресурс "+k);const str=atob(s),a=new Uint8Array(str.length);for(let n=0;n<str.length;n++)a[n]=str.charCodeAt(n);if(mime==="image/png"?(a[0]!==137||a[1]!==80||a[2]!==78||a[3]!==71):(String.fromCharCode(...a.slice(0,4))!=="RIFF"||String.fromCharCode(...a.slice(8,12))!=="WEBP"))throw Error("Невірний формат "+k);const b=new Blob([a],{type:mime}),im=await imgFromBlob(b);if(im.naturalWidth!==w||im.naturalHeight!==h)throw Error("Невірний розмір "+k);p[k]=b;}return p;}
function install(host,after){const f=document.createElement("input");f.type="file";f.accept=".json,application/json";f.hidden=true;host.append(f);const b=addButton(host,"Оранжерея · встановити",()=>f.click()),s=addText(host,"Одноразовий імпорт Ignarion-greenhouse.json. Збереження героїні не змінюються.");f.onchange=async()=>{if(!f.files?.[0])return;b.disabled=true;s.textContent="Перевірка та збереження затверджених зображень…";try{await store(await parse(f.files[0]));if(host.isConnected)after();}catch(e){if(host.isConnected){s.textContent=e.message||"Не вдалося встановити пакет.";b.disabled=false;}}finally{f.value="";}};}
function section(c){const h=document.createElement("section");c.append(h);return h;}
function el(p,tag,style){const e=document.createElement(tag);if(style)e.style.cssText=style;p.append(e);return e;}
function button(p,name,fn){const b=addButton(p,name,fn);b.style.cssText="margin:0;padding:7px 10px;min-height:44px;min-width:44px;font-size:14px;pointer-events:auto;line-height:1.15;background:linear-gradient(#274a3cee,#142b25ed);color:#f5e5c4";return b;}
function toolbar(h){return el(h,"div","position:absolute;top:calc(env(safe-area-inset-top,0px) + 6px);left:calc(env(safe-area-inset-left,0px) + 6px);right:calc(env(safe-area-inset-right,0px) + 6px);display:flex;flex-wrap:wrap;gap:5px;z-index:5;pointer-events:none");}
function panel(h){const p=el(h,"div","position:absolute;bottom:calc(env(safe-area-inset-bottom,0px) + 8px);right:calc(env(safe-area-inset-right,0px) + 10px);max-width:calc(100% - 143px - env(safe-area-inset-left,0px) - env(safe-area-inset-right,0px));background:#21392fef;border:1px solid #c7a76c;border-radius:10px;padding:8px;color:#f5e5c4;text-align:center;z-index:5");p.hidden=true;return p;}
function inside(x,y,p){let v=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])v=!v;}return v;}
function valid(x,y){return [[0,0],[-16,0],[16,0],[0,-10],[0,10],[-12,-7],[12,-7],[-12,7],[12,7]].every(([dx,dy])=>inside(x+dx,y+dy,FLOOR)&&!T.some(t=>inside(x+dx,y+dy,t[6])));}
function approachPoints(poly){
 const cx=poly.reduce((s,p)=>s+p[0],0)/poly.length,cy=poly.reduce((s,p)=>s+p[1],0)/poly.length,out=[];
 for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length];for(const u of [.25,.5,.75]){const x=a[0]+(b[0]-a[0])*u,y=a[1]+(b[1]-a[1])*u,dx=x-cx,dy=y-cy,n=Math.hypot(dx,dy)||1;for(const d of [22,30,40]){const px=x+dx/n*d,py=y+dy/n*d;if(valid(px,py))out.push([px,py]);}}}
 return out;
}
function segment(a,b,c,d){const n=Math.max(1,Math.ceil(Math.hypot(c-a,d-b)/5));for(let i=1;i<=n;i++)if(!valid(a+(c-a)*i/n,b+(d-b)*i/n))return false;return true;}
function mountLiveGreenhouse(c){
 const h=section(c);addText(h,"Завантаження оранжереї…");
 load().then(async p=>{if(!h.isConnected)return;
 if(!p){$("game-screen").classList.remove("library-full");h.replaceChildren();addButton(h,"← Територія академії",renderCampus);install(h,()=>renderLocation("greenhouse"));return;}
 const retained=[];
 const release=()=>retained.splice(0).forEach(url=>URL.revokeObjectURL(url));
 try{
 const ims={};await Promise.all(Object.keys(SIZES).map(async k=>{ims[k]=await imgFromBlob(p[k],STATIONS[k]?retained:null);if(ims[k].naturalWidth!==SIZES[k][0]||ims[k].naturalHeight!==SIZES[k][1])throw Error("Невірний розмір "+k);}));
 const [bg,left,right,shadows,idle]=[ims.base,ims.left,ims.right,ims.shadows,await imgFromURL("./hero-idle-v0923.png")];if(!h.isConnected){release();return;}
 h.replaceChildren();h.className="live-library";h.style.cssText="position:absolute;inset:0;overflow:hidden;touch-action:none;background:#191610;z-index:100";
 const cv=el(h,"canvas","position:absolute;inset:0;width:100%;height:100%;touch-action:none"),ctx=cv.getContext("2d");cv.setAttribute("aria-label","Інтерактивна оранжерея");if(!ctx)throw Error("Canvas недоступний.");
 const tables=T.map(t=>{const [key,x,y,w,ht,depth,poly,name]=t,im=ims[key],mask=document.createElement("canvas");mask.width=w;mask.height=ht;const g=mask.getContext("2d",{willReadFrequently:true});g.drawImage(im,0,0,w,ht);return {x,y,w,h:ht,depth,im,name,detail:key,poly,alpha:g.getImageData(0,0,w,ht).data};});
 const drawWalk=createAcademyWalk(idle);
 const owner=typeof player==="undefined"?null:player;
 const restore=returnView?.owner===owner?returnView:null;
 returnView=null;
 const objects=[...tables,...cabinets];
 const art=Object.freeze({...ims});
 window.gardenArt=art;
 let pending=null,inStation=false,held=false;
 function remember(){
   returnView={owner,X,Y,dir,z,follow,viewX:(W/2-ox)/scale(),viewY:(H/2-oy)/scale(),choice:selected?.detail};
 }

 let X=835,Y=345,dir=0,cycle=0,rest=0,route=[],joy=[0,0],joyId=null,follow=true,z=1,base=1,ox=0,oy=0,W=1,H=1,dpr=1,dragPoint=null,pinching=false,lookX=0,lookY=0,selected=null,prev=0,raf=0,disposed=false,lastNav=0,lastGoal=null;
 if(restore){({X,Y,dir,z,follow}=restore);}if(!valid(X,Y)){X=835;Y=375;}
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
 button(tools,"Сумка",()=>{remember();renderInventory();});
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
     const always=b===home||b===stations;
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
   for(const o of [...cabinets,...tables]){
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
   button(row,cabinets.includes(o)?"До лотка":"До роботи",()=>{closeDetail();launch(o);});
 }
 function launch(o,action=STATIONS[o.detail]){
   if(inStation||!h.isConnected)return;
   if(typeof window.openGardenStation!=="function"){showDetail(o);return;}
   inStation=true;held=true;route=[];pending=null;dragPoint=null;joy=[0,0];
   h.inert=true;
   const closed=()=>{
     if(!inStation)return;inStation=false;h.inert=false;
     if(h.isConnected){offer(o);cv.focus({preventScroll:true});}
   };
   try{window.openGardenStation(action,closed);}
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
   dpr=Math.min(2,window.devicePixelRatio||1);cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);
   base=Math.max(W/SW,H/SH);z=Math.max(1,Math.min(z,H*.82/(base*188)));ox=W*.5-(rotated?X:px)*scale();oy=H*.5-(rotated?Y:py)*scale();limit();firstSize=false;
 }
 function keepInFrame(){
   const s=scale(),ht=118+70*Math.max(0,Math.min(1,(Y-320)/610));
   const margin=Math.min(W*.25,ht*s*.29+12);
   const upper=Math.min(H*.72,ht*s*.87+Math.min(65,H*.15));
   const lower=Math.max(upper,H-ht*s*.13-14);
   const ax=X*s+ox,ay=Y*s+oy;
   ox+=Math.max(margin,Math.min(W-margin,ax))-ax;
   oy+=Math.max(upper,Math.min(lower,ay))-ay;
 }
 function zoom(next,x=W/2,y=H/2){
   const old=scale();
   z=Math.max(1,Math.min(3,H*.82/(base*188),next));
   const r=scale()/old;
   ox=x-(x-ox)*r;oy=y-(y-oy)*r;
   if(follow){held=false;keepInFrame();}
   limit();
 }
 function clear(){pending=null;route=[];selected=null;pnl.hidden=true;pnl.replaceChildren();}
 function panelFor(o){
   selected=o;pnl.replaceChildren();pnl.hidden=false;
   const title=addText(pnl,o.name,"strong");
   title.style.cssText="display:block;font-size:14px;margin-bottom:5px";
 }
 function offer(o){
   panelFor(o);
   if(o.exit)button(pnl,"Вийти на територію",renderCampus);
   else {
     button(pnl,cabinets.includes(o)?"Насіння":"До роботи",()=>launch(o));
     if(o.detail==="table3")button(pnl,"Підготовка",()=>launch(o,"prep"));
     button(pnl,"Огляд",()=>showDetail(o));
   }
   button(pnl,"✕",clear).ariaLabel="Скасувати";
 }
 function select(o){
   clear();held=false;
   if(o.exit){offer(o);return;}
   const point=o.approach||approachPoints(o.poly)
     .sort((a,b)=>Math.hypot(a[0]-X,a[1]-Y)-Math.hypot(b[0]-X,b[1]-Y))[0];
   if(!point||!valid(...point))return;
   pending={o,point};panelFor(o);
   if(Math.hypot(X-point[0],Y-point[1])<42){arrive();return;}
   button(pnl,"Скасувати підхід",clear);
   navigate(...point);
 }
 function arrive(){
   const {o,point}=pending;pending=null;route=[];
   if(Math.hypot(X-point[0],Y-point[1])>42){clear();return;}
   const [cx,cy]=o.approach?[point[0]+(o===cabinets[0]?-65:65),point[1]-80]:[o.x+o.w/2,o.y+o.h/2];
   dir=(Math.round(Math.atan2(cx-X,cy-Y)*4/Math.PI)+8)%8;
   // A quick menu jump can start out of frame in free camera mode.
   const ax=X*scale()+ox,ay=Y*scale()+oy;
   if(ax<36||ax>W-36||ay<75||ay>H-25){ox=W/2-X*scale();oy=H*.57-Y*scale();limit();}
   held=true;
   if(cabinets.includes(o)){offer(o);showDetail(o);}
   else launch(o);
 }
 const NX=70,NY=40,grid=Array.from({length:NX*NY},(_,i)=>{const x=((i%NX)+.5)*SW/NX,y=(Math.floor(i/NX)+.5)*SH/NY;return {x,y,ok:valid(x,y)};});
 function navigate(x,y){route=[];if(valid(x,y)&&segment(X,Y,x,y)){route=[[x,y]];return;}let start=-1,best=Infinity;grid.forEach((g,i)=>{if(!g.ok)return;const d=Math.hypot(g.x-X,g.y-Y);if(d<best&&segment(X,Y,g.x,g.y)){start=i;best=d;}});if(start<0)return;const prior=new Int32Array(grid.length).fill(-1),q=[start];prior[start]=start;let goal=start,dist=Infinity;
 for(let k=0;k<q.length;k++){const i=q[k],a=grid[i],d=Math.hypot(a.x-x,a.y-y);if(d<dist){dist=d;goal=i;}const col=i%NX,row=Math.floor(i/NX);for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){const u=col+dx,v=row+dy;if(u<0||u>=NX||v<0||v>=NY)continue;const j=v*NX+u,b=grid[j];if(prior[j]>=0||!b.ok||!segment(a.x,a.y,b.x,b.y))continue;prior[j]=i;q.push(j);}}
 const rev=[];for(let i=goal;;i=prior[i]){rev.push([grid[i].x,grid[i].y]);if(i===start)break;}route=rev.reverse();if(Math.hypot(route[0][0]-X,route[0][1]-Y)<3)route.shift();const last=route[route.length-1]||[X,Y];if(valid(x,y)&&segment(last[0],last[1],x,y))route.push([x,y]);}
 function walk(dx,dy){const n=Math.max(1,Math.ceil(Math.hypot(dx,dy)/4));for(let i=0;i<n;i++){const a=dx/n,b=dy/n;if(valid(X+a,Y+b)){X+=a;Y+=b;}else if(valid(X+a,Y))X+=a;else if(valid(X,Y+b))Y+=b;else break;}}
 function pick(x,y){for(const o of [...tables].reverse()){const u=Math.floor(x-o.x),v=Math.floor(y-o.y);if(u>=0&&v>=0&&u<o.w&&v<o.h&&o.alpha[(v*o.w+u)*4+3]>80)return o;}return null;}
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
 const sorted=[...tables].sort((a,b)=>a.depth-b.depth);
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
 const n=Math.hypot(dx,dy),oldX=X,oldY=Y;if(n>.001){const step=manual?125*dt*Math.min(1,n):Math.min(125*dt,n);walk(dx/n*step,dy/n*step);}const moved=Math.hypot(X-oldX,Y-oldY),moving=moved>.02;
 if(moving){dir=(Math.round(Math.atan2(X-oldX,Y-oldY)*4/Math.PI)+8)%8;cycle+=moved/55;rest=0;}else{rest+=dt/.30;if(!manual&&n>1&&dt>0&&moved<.001)route=[];}
 if(moving){
   held=false;
   if(!follow){
     const x=X*scale()+ox,y=Y*scale()+oy;
     if(x<0||x>W||y<0||y>H)recenter(false);
   }
 }
 if(follow&&!pinching&&!held){const s=scale(),ease=1-Math.exp(-dt*7),lead=1-Math.exp(-dt*5);lookX+=((moving?(X-oldX)/(moved||1)*W*.10:0)-lookX)*lead;lookY+=((moving?(Y-oldY)/(moved||1)*H*.08:0)-lookY)*lead;ox+=(W*.50-X*s-lookX-ox)*ease;oy+=(H*.55-Y*s-lookY-oy)*ease;}
 if(follow)keepInFrame();
 limit();
 const frame=[toQuarter(ox),toQuarter(oy),z,W,H,dpr,X,Y,dir,Math.floor(rest)%12,selected?.detail].join(",");
 if(!moving&&!pending&&frame===rendered)return;
 rendered=moving?"":frame;
 ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle="#191610";ctx.fillRect(0,0,W,H);ctx.save();ctx.translate(ox,oy);ctx.scale(scale(),scale());ctx.drawImage(bg,0,0,SW,SH);ctx.drawImage(left,0,0,SW,SH);ctx.drawImage(right,0,0,SW,SH);
 if(cabinets.includes(selected)){
   ctx.save();ctx.shadowBlur=12;ctx.shadowColor="#ffe99d";ctx.drawImage(selected===cabinets[0]?left:right,0,0);ctx.restore();
 }
ctx.drawImage(shadows,0,0,SW,SH);for(const o of sorted)if(inFrontOf(o,X,Y))drawTable(o);
 const ht=118+70*Math.max(0,Math.min(1,(Y-320)/610)),w=ht*192/304;ctx.fillStyle="rgba(30,18,8,.35)";ctx.beginPath();ctx.ellipse(X,Y,w*.23,5.75,0,0,Math.PI*2);ctx.fill();if(moving)drawWalk(ctx,dir,cycle,X,Y,ht/304);else ctx.drawImage(idle,(Math.floor(rest)%12)*192,dir*304,192,304,X-w/2,Y-ht*268/304,w,ht);for(const o of sorted)if(!inFrontOf(o,X,Y))drawTable(o);ctx.restore();if(pending&&!route.length&&!pinching&&!manual&&!pointers.size)arrive();}
 const pointers=new Map();let start=null,pinch=null,hadPinch=false;
 const point=e=>{const r=cv.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top];};
 function tap(x,y){
   x=(x-ox)/scale();y=(y-oy)/scale();
   const o=pick(x,y)||cabinets.find(c=>inside(x,y,c.poly));
   if(o)select(o);
   else if(x>=705&&x<=966&&y>=40&&y<=310)select(door);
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
   const choice=objects.find(o=>o.detail===restore.choice);
   if(choice&&(choice.approach?[choice.approach]:approachPoints(choice.poly)).some(a=>Math.hypot(X-a[0],Y-a[1])<42))offer(choice);
 }
const mo=new MutationObserver(()=>{if(!h.isConnected)dispose();});mo.observe(c,{childList:true});function dispose(){if(disposed)return;disposed=true;if(window.gardenArt===art)delete window.gardenArt;release();cancelAnimationFrame(raf);ro.disconnect();mo.disconnect();}raf=requestAnimationFrame(paint);
 }catch(e){release();if(!h.isConnected)return;$("game-screen").classList.remove("library-full");h.replaceChildren();addText(h,e.message||"Не вдалося відкрити оранжерею.");addButton(h,"← Територія",renderCampus);install(h,()=>renderLocation("greenhouse"));}
 });
}
Object.assign(globalThis,{mountLiveGreenhouse});
})();
