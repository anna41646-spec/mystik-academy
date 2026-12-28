(function mainDiningModule(){
"use strict";
const HASH="f28ef183bf23191a03d6e15c9d7f39a6b1b99eb374bca42829313be556109be7";
const SIZES={mainMap:[1536,1024],background:[1670,941],buffet:[1670,941],table1:[222,166],table2:[236,178],table3:[248,185],table4:[277,207],table5:[280,210],table6:[305,215]};
let assets,reading;
function db(){return new Promise((ok,no)=>{const r=indexedDB.open("ignarion-main-dining-assets",1);r.onupgradeneeded=()=>r.result.createObjectStore("packs");r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);r.onblocked=()=>no(Error("Сховище заблоковано."));});}
const AUTO_ART={"mainMap":["./main-dining-art/mainMap-00.bin?v=09118","./main-dining-art/mainMap-01.bin?v=09118","./main-dining-art/mainMap-02.bin?v=09118","./main-dining-art/mainMap-03.bin?v=09118","./main-dining-art/mainMap-04.bin?v=09118","./main-dining-art/mainMap-05.bin?v=09118","./main-dining-art/mainMap-06.bin?v=09118","./main-dining-art/mainMap-07.bin?v=09118","./main-dining-art/mainMap-08.bin?v=09118","./main-dining-art/mainMap-09.bin?v=09118","./main-dining-art/mainMap-10.bin?v=09118","./main-dining-art/mainMap-11.bin?v=09118","./main-dining-art/mainMap-12.bin?v=09118"],"background":["./main-dining-art/background-00.bin?v=09118","./main-dining-art/background-01.bin?v=09118","./main-dining-art/background-02.bin?v=09118","./main-dining-art/background-03.bin?v=09118","./main-dining-art/background-04.bin?v=09118","./main-dining-art/background-05.bin?v=09118","./main-dining-art/background-06.bin?v=09118","./main-dining-art/background-07.bin?v=09118","./main-dining-art/background-08.bin?v=09118","./main-dining-art/background-09.bin?v=09118"],"buffet":["./main-dining-art/buffet.png?v=09118"],"table1":["./main-dining-art/table1.png?v=09118"],"table2":["./main-dining-art/table2.png?v=09118"],"table3":["./main-dining-art/table3.png?v=09118"],"table4":["./main-dining-art/table4.png?v=09118"],"table5":["./main-dining-art/table5.png?v=09118"],"table6":["./main-dining-art/table6.png?v=09118"]};
async function load(){
 if(assets)return assets;
 if(!reading)reading=(async()=>{
  try{const d=await db();try{const local=await new Promise((ok,no)=>{const r=d.transaction("packs").objectStore("packs").get("v1");r.onsuccess=()=>ok(r.result||null);r.onerror=()=>no(r.error);});if(local&&Object.keys(SIZES).every(k=>local[k] instanceof Blob))return local;}finally{d.close();}}catch(e){}
  try{const p={};await Promise.all(Object.entries(SIZES).map(async([k,[w,h]])=>{const parts=await Promise.all(AUTO_ART[k].map(async url=>{const r=await fetch(url);if(!r.ok)throw Error("Ресурс "+k+" недоступний.");return r.arrayBuffer();}));const b=new Blob(parts,{type:"image/png"});const i=await imgFromBlob(b);if(i.naturalWidth!==w||i.naturalHeight!==h)throw Error("Невірні розміри "+k);p[k]=b;}));if(!navigator.serviceWorker?.controller)await store(p).catch(()=>{});return p;}catch(e){return null;}
 })();
 try{const p=await reading;if(!assets)assets=p;return assets;}finally{reading=null;}
}
async function store(p){const d=await db();try{await new Promise((ok,no)=>{const t=d.transaction("packs","readwrite");t.oncomplete=ok;t.onerror=()=>no(t.error);t.onabort=()=>no(t.error||Error("Не вдалося зберегти ресурси."));t.objectStore("packs").put(p,"v1");});}finally{d.close();}assets=p;}
function imgFromBlob(blob){return new Promise((ok,no)=>{const i=new Image(),url=URL.createObjectURL(blob);i.onload=()=>{URL.revokeObjectURL(url);ok(i);};i.onerror=()=>{URL.revokeObjectURL(url);no(Error("Пошкоджене зображення."));};i.src=url;});}
function imgFromURL(url){return new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(Error("Не завантажилася героїня."));i.src=url;});}
async function parse(file){
 if(!file||file.size>16000000)throw Error("Обери оригінальний Ignarion-main-dining.json.");
 const bytes=await file.arrayBuffer();
 if(globalThis.crypto?.subtle){const h=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",bytes)),x=>x.toString(16).padStart(2,"0")).join("");if(h!==HASH)throw Error("Файл не відповідає затвердженому пакету.");}
 const raw=JSON.parse(new TextDecoder().decode(bytes));if(raw.kind!=="ignarion-main-dining-v1"||!raw.images)throw Error("Невірний пакет.");
 const p={};for(const [k,[w,h]] of Object.entries(SIZES)){const s=raw.images[k];if(typeof s!=="string"||s.length>6500000)throw Error("Відсутній ресурс "+k);const b=Uint8Array.from(atob(s),c=>c.charCodeAt(0));if(b[0]!==137||b[1]!==80||b[2]!==78||b[3]!==71)throw Error("Очікувався PNG.");const blob=new Blob([b],{type:"image/png"}),i=await imgFromBlob(blob);if(i.naturalWidth!==w||i.naturalHeight!==h)throw Error("Невірні розміри "+k);p[k]=blob;}return p;
}
function install(host,after){const f=document.createElement("input");f.type="file";f.accept=".json,application/json";f.hidden=true;host.append(f);const b=addButton(host,"Встановити корпус і їдальню",()=>f.click()),s=addText(host,"Одноразовий імпорт Ignarion-main-dining.json. Збереження героїні не змінюються.");f.onchange=async()=>{if(!f.files?.[0])return;b.disabled=true;s.textContent="Перевірка та збереження зображень…";try{await store(await parse(f.files[0]));if(host.isConnected)after();}catch(e){if(host.isConnected){s.textContent=e.message||"Не вдалося встановити пакет.";b.disabled=false;}}finally{f.value="";}};}
const ROOMS=[
["books_tower","Вежа живих книг",80,37,110,86],["rector","Кабінет ректора",326,33,111,76],["ether","Вежа Ефіру",579,34,112,89],
["museum","Музей магії",72,137,143,58],["workshop","Магічна майстерня",217,137,101,58],["runes","Кабінет рун та артефактів",432,137,96,60],["history","Кабінет історії магії",529,137,157,60],
["library","Бібліотека",56,217,173,71],["teaching","Навчальне крило",230,218,101,69],["spellcasting","Кабінет заклинань",408,218,94,69],["elements","Кабінет магії стихій",505,219,101,69],["defense","Кабінет захисної магії",609,219,107,69],
["dining","Їдальня",46,307,179,93],["kitchen","Кухня",230,308,87,91],["vestibule","Вестибюль · вхідний прохід",322,319,29,79],["academy","Великий зал",353,307,99,93],["healer","Цілительське крило",465,308,167,92],["shop","Крамниця академії",636,308,99,92],
["portals","Зала порталів",47,415,149,71],["archive","Архів стародавніх рукописів",198,415,114,71],["vault","Сховище магічних артефактів",434,415,115,71],["dungeon","Підземелля",596,415,113,71]];
const roomIds=new Set(ROOMS.map(r=>r[0]));
function loc(r){return GAME_DATA.locations.find(l=>l.id===r[0]);}
function allowed(r){const l=loc(r);return !l||player.level>=l.level;}
function enter(r){if(loc(r)){renderLocation(r[0]);return;}const c=clearContent(r[1]);addText(c,"Інтер’єр цього приміщення ще розробляється.");addButton(c,"← Головний корпус",renderMainBuilding);}
function list(host){for(const [name,a,b] of [["Вежі",0,3],["Третій поверх",3,7],["Другий поверх",7,12],["Перший поверх",12,18],["Підземний поверх",18,22]]){addText(host,name,"h3");for(const r of ROOMS.slice(a,b))addButton(host,r[1]+(!allowed(r)?" · рівень "+loc(r).level:!loc(r)?" · план":""),()=>enter(r),!allowed(r));}}
function section(c){const h=document.createElement("section");c.append(h);return h;}
function el(p,tag,style){const e=document.createElement(tag);if(style)e.style.cssText=style;p.append(e);return e;}
function button(p,name,fn){const b=addButton(p,name,fn);b.style.cssText="margin:0;padding:7px 10px;min-height:34px;font-size:12px;pointer-events:auto";return b;}
function toolbar(h){return el(h,"div","position:absolute;top:calc(env(safe-area-inset-top,0px) + 6px);left:6px;right:6px;display:flex;flex-wrap:wrap;gap:4px;z-index:5;pointer-events:none");}
function panel(h){const p=el(h,"div","position:absolute;bottom:calc(env(safe-area-inset-bottom,0px) + 8px);right:10px;max-width:70%;background:#21392fef;border:1px solid #c7a76c;border-radius:10px;padding:8px;color:#f5e5c4;text-align:center;z-index:5");p.hidden=true;return p;}
function gestures(view,handlers){
 const pointers=new Map();let drag=null,pinch=null;
 const pos=e=>{const r=view.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top];};
 view.onpointerdown=e=>{e.preventDefault();view.setPointerCapture(e.pointerId);const p=pos(e);pointers.set(e.pointerId,p);if(pointers.size===1){drag={p,m:false};handlers.start();}else if(pointers.size===2){const [a,b]=[...pointers.values()];pinch={d:Math.max(1,Math.hypot(a[0]-b[0],a[1]-b[1]))};drag=null;handlers.pinchStart();}};
 view.onpointermove=e=>{if(!pointers.has(e.pointerId))return;const p=pos(e);pointers.set(e.pointerId,p);if(pinch&&pointers.size>=2){const [a,b]=[...pointers.values()];handlers.pinch(Math.hypot(a[0]-b[0],a[1]-b[1])/pinch.d,(a[0]+b[0])/2,(a[1]+b[1])/2);return;}if(!drag)return;const x=p[0]-drag.p[0],y=p[1]-drag.p[1];if(Math.hypot(x,y)>7)drag.m=true;if(drag.m)handlers.drag(x,y);};
 function end(e,click){if(!pointers.has(e.pointerId))return;const p=pos(e);if(click&&!pinch&&drag&&!drag.m)handlers.tap(...p);pointers.delete(e.pointerId);drag=null;if(pointers.size<2)pinch=null;if(!pointers.size)handlers.end();}
 view.onpointerup=e=>end(e,true);view.onpointercancel=view.onlostpointercapture=e=>end(e,false);view.onwheel=e=>{e.preventDefault();handlers.wheel(Math.exp(-e.deltaY*.002),...pos(e));};
}
function renderMainBuilding(){
 const c=clearContent("Головний корпус"),h=section(c);addText(h,"Завантаження карти…");
 load().then(async p=>{if(!h.isConnected)return;h.replaceChildren();
 if(!p){addButton(h,"← Територія академії",renderCampus);install(h,renderMainBuilding);list(h);return;}
 try{
 const im=await imgFromBlob(p.mainMap);if(!h.isConnected)return;$("game-screen").classList.add("campus-full");
 h.style.cssText="position:absolute;inset:0;overflow:hidden;background:#182922;touch-action:none";
 const view=el(h,"div","position:absolute;inset:0;overflow:hidden;touch-action:none");
 const art=el(view,"div","position:absolute;left:0;top:0;width:768px;height:512px;transform-origin:0 0;user-select:none;pointer-events:none");
 im.style.cssText="width:768px;height:512px;display:block;filter:none";im.draggable=false;art.append(im);
 const glow=el(art,"div","position:absolute;border:2px solid #ffe3a2;box-shadow:0 0 8px #ffe2a0;background:#ffe0a01a;border-radius:5px;pointer-events:none;display:none");
 const tools=toolbar(h),pnl=panel(h);let z=1,fit=1,ox=0,oy=0,dx=0,dy=0,pz=1,lastW=0,lastH=0;
 const scale=()=>fit*z;function paint(){const s=scale(),w=768*s,ht=512*s,VW=view.clientWidth,VH=view.clientHeight;ox=w>VW?Math.max(VW-w,Math.min(0,ox)):(VW-w)/2;oy=ht>VH?Math.max(VH-ht,Math.min(0,oy)):(VH-ht)/2;art.style.transform="translate("+ox+"px,"+oy+"px) scale("+s+")";}
 function resize(){const w=view.clientWidth,ht=view.clientHeight;if(!w||!ht)return;const old=scale();const cx=lastW?(lastW/2-ox)/old:384,cy=lastH?(lastH/2-oy)/old:256;fit=Math.max(.01,w/768,ht/512);lastW=w;lastH=ht;ox=w/2-cx*scale();oy=ht/2-cy*scale();paint();}
 function zoom(next,x=view.clientWidth/2,y=view.clientHeight/2){const old=scale();z=Math.max(1,Math.min(4,next));const r=scale()/old;ox=x-(x-ox)*r;oy=y-(y-oy)*r;paint();}
 function select(r){pnl.replaceChildren();if(!r){pnl.hidden=true;glow.style.display="none";return;}glow.style.display="block";Object.assign(glow.style,{left:r[2]+"px",top:r[3]+"px",width:r[4]+"px",height:r[5]+"px"});pnl.hidden=false;addText(pnl,r[1],"strong");if(!loc(r))addText(pnl,"Заплановане приміщення");addButton(pnl,allowed(r)?"Увійти":"Потрібен рівень "+loc(r).level,()=>enter(r),!allowed(r));addButton(pnl,"✕",()=>select(null));}
 button(tools,"← Територія",renderCampus);button(tools,"−",()=>zoom(z/1.25));button(tools,"+",()=>zoom(z*1.25));button(tools,"Список",()=>{const c=clearContent("Приміщення головного корпусу");addButton(c,"← Карта корпусу",renderMainBuilding);list(c);});
 gestures(view,{start(){dx=ox;dy=oy;},pinchStart(){pz=z;},pinch(r,x,y){zoom(pz*r,x,y);},drag(x,y){ox=dx+x;oy=dy+y;paint();},tap(x,y){x=(x-ox)/scale();y=(y-oy)/scale();select(ROOMS.find(r=>x>=r[2]&&x<=r[2]+r[4]&&y>=r[3]&&y<=r[3]+r[5]));},end(){},wheel(r,x,y){zoom(z*r,x,y);}});
 resize();const ro=new ResizeObserver(resize);ro.observe(view);const mo=new MutationObserver(()=>{if(!h.isConnected){ro.disconnect();mo.disconnect();}});mo.observe(c,{childList:true});
 }catch(e){if(!h.isConnected)return;$("game-screen").classList.remove("campus-full");h.replaceChildren();addText(h,"Карта не завантажилася.");addButton(h,"← Територія",renderCampus);install(h,renderMainBuilding);list(h);}
 });
}
const SW=1672,SH=941;
const FINAL_HASH="374b7af0cfb3f787fb56edc6027d710fb124c3d5f858e4244f18a7a6ca3811d5";
const FINAL_BOXES=[[860,345,230,177],[530,425,245,180],[1212,495,258,192],[223,590,284,212],[1080,670,290,215],[603,690,312,224]];
async function finalDiningImages(){
 try{const d=await db();try{const p=await new Promise((ok,no)=>{const r=d.transaction("packs").objectStore("packs").get("dining-final-v1");r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);});if(!Array.isArray(p)||p.length!==7||!p.every(b=>b instanceof Blob))return null;const ims=await Promise.all(p.map(imgFromBlob));if(ims[0].naturalWidth!==SW||ims[0].naturalHeight!==SH||!FINAL_BOXES.every((t,i)=>ims[i+1].naturalWidth===t[2]&&ims[i+1].naturalHeight===t[3]))return null;return ims;}finally{d.close();}}catch(e){return null;}
}
async function installFinalDining(file){
 if(!file||file.size>10000000)throw Error("Обери підготовлений Ignarion-dining-final.json.");
 const data=await file.arrayBuffer();if(globalThis.crypto?.subtle){const h=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",data)),x=>x.toString(16).padStart(2,"0")).join("");if(h!==FINAL_HASH)throw Error("Файл не відповідає затвердженій їдальні.");}
 const raw=JSON.parse(new TextDecoder().decode(data));if(raw.kind!=="ignarion-dining-final-v1"||!Array.isArray(raw.tables)||raw.tables.length!==6||!raw.tables.every((t,i)=>t.id==="table"+(i+1)))throw Error("Невірний пакет їдальні.");
 const encoded=[raw.background,...raw.tables.map(t=>t.png)],dims=[[SW,SH],...FINAL_BOXES.map(t=>[t[2],t[3]])],blobs=[];
 for(let i=0;i<encoded.length;i++){if(typeof encoded[i]!=="string"||encoded[i].length>7000000)throw Error("Некоректний ресурс.");const a=Uint8Array.from(atob(encoded[i]),c=>c.charCodeAt(0));if(a[0]!==137||a[1]!==80||a[2]!==78||a[3]!==71)throw Error("Очікувався PNG.");const b=new Blob([a],{type:"image/png"}),im=await imgFromBlob(b);if(im.naturalWidth!==dims[i][0]||im.naturalHeight!==dims[i][1])throw Error("Некоректний розмір.");blobs.push(b);}
 const d=await db();try{await new Promise((ok,no)=>{const t=d.transaction("packs","readwrite");t.oncomplete=ok;t.onerror=()=>no(t.error);t.onabort=()=>no(t.error||Error("Не вдалося зберегти їдальню."));t.objectStore("packs").put(blobs,"dining-final-v1");});}finally{d.close();}
}

const HD_HASH="30a1c1f85fbaf6396b6b1eb30b9ee8e9db37188631c7fc500084ef50d22e270e";
const HD_SIZES=[[1190,987],[1198,982],[1195,990],[1198,969],[1193,972],[1196,970]];
async function hdTableImages(){
 try{const d=await db();try{const blobs=await new Promise((ok,no)=>{const r=d.transaction("packs").objectStore("packs").get("tables-six-hd-v1");r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);});if(Array.isArray(blobs)&&blobs.length===6&&blobs.every(b=>b instanceof Blob)){const imgs=await Promise.all(blobs.map(imgFromBlob));if(imgs.every((im,i)=>im.naturalWidth===HD_SIZES[i][0]&&im.naturalHeight===HD_SIZES[i][1]))return imgs;}}finally{d.close();}}catch(e){}
 return null;
}
async function installHD(file){
 if(!file||file.size>16000000)throw Error("Обери підготовлений Ignarion-dining-six-HD.json.");
 const bytes=await file.arrayBuffer();
 if(globalThis.crypto?.subtle){const h=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",bytes)),x=>x.toString(16).padStart(2,"0")).join("");if(h!==HD_HASH)throw Error("Це не затверджений пакет шести столів.");}
 const raw=JSON.parse(new TextDecoder().decode(bytes));if(raw.kind!=="ignarion-dining-six-hd-v1"||!Array.isArray(raw.tables)||raw.tables.length!==6)throw Error("Невірний пакет столів.");
 const blobs=[];for(let i=0;i<6;i++){const t=raw.tables[i];if(t.id!=="table"+(i+1)||typeof t.png!=="string"||t.png.length>3000000)throw Error("Невірний стіл "+(i+1));const bytes=Uint8Array.from(atob(t.png),c=>c.charCodeAt(0));if(bytes[0]!==137||bytes[1]!==80||bytes[2]!==78||bytes[3]!==71)throw Error("Очікувався PNG.");const b=new Blob([bytes],{type:"image/png"}),im=await imgFromBlob(b);if(im.naturalWidth!==HD_SIZES[i][0]||im.naturalHeight!==HD_SIZES[i][1])throw Error("Невірні розміри столу "+(i+1));blobs.push(b);}
 const d=await db();try{await new Promise((ok,no)=>{const t=d.transaction("packs","readwrite");t.oncomplete=ok;t.onerror=()=>no(t.error);t.onabort=()=>no(t.error||Error("Не вдалося зберегти PNG."));t.objectStore("packs").put(blobs,"tables-six-hd-v1");});}finally{d.close();}
}
// Precompute two independent ground-light components per table. No sprite pixels are modified.
// Sunlight travels from the right windows towards the lower-left of the room.
function diningFloorLight(bg){
 const c=document.createElement("canvas");c.width=SW;c.height=SH;const g=c.getContext("2d",{willReadFrequently:true});g.drawImage(bg,0,0,SW,SH);return g.getImageData(0,0,SW,SH).data;
}
function tableShadow(o,hd,light){
 const w=o.w,h=o.h,pad=Math.ceil(w*.65),top=h*.43;
 const canvas=document.createElement("canvas");canvas.width=Math.ceil(w+pad*2);canvas.height=Math.ceil(h-top+pad*2);
 const g=canvas.getContext("2d"),cw=canvas.width,ch=canvas.height,originX=o.x-pad,originY=o.y+top-pad;
 const mask=document.createElement("canvas");mask.width=cw;mask.height=ch;const m=mask.getContext("2d",{willReadFrequently:true});
 const sx=u=>pad+w*u,sy=v=>pad+h*v-top;
 // Height parameter is relative to the chair-back height; the ray slope follows the window lattice.
 const ray=[-.43*w,.205*w];
 function ellipse(c,u,v,rx,ry,z=0){c.beginPath();c.ellipse(sx(u)+ray[0]*z,sy(v)+ray[1]*z,w*rx,w*ry,0,0,Math.PI*2);c.fill();}
 function stroke(u,v,z,width){m.beginPath();m.moveTo(sx(u),sy(v));m.lineTo(sx(u)+ray[0]*z,sy(v)+ray[1]*z);m.lineWidth=w*width;m.lineCap="round";m.stroke();}
 m.fillStyle="#000";m.strokeStyle="#000";
 // Project tabletop, pedestal and four seats/backs onto the ground plane.
 ellipse(m,.50,.77,.34,.125,.73);ellipse(m,.50,.84,.21,.067,.12);
 const chairs=[[.22,.73,.19,.62],[.78,.73,.19,.62],[.15,.88,.17,.72],[.85,.88,.17,.72]];
 for(const [u,v,rx,z] of chairs){ellipse(m,u,v,rx*.74,.067,.34);ellipse(m,u,v,rx*.66,.049,z);stroke(u-rx*.42,v,z,.018);stroke(u+rx*.42,v,z,.018);}
 // Actual front chair contact points, with the other supports hidden under the table.
 const feet=hd?[[.035,.89],[.155,.982],[.335,.91],[.665,.91],[.845,.982],[.965,.89]]:[[.08,.94],[.17,.98],[.34,.92],[.66,.92],[.83,.98],[.92,.94]];
 for(const [u,v] of feet)stroke(u,v,.29,.012);
 const raw=m.getImageData(0,0,cw,ch).data;
 let a=new Float32Array(cw*ch);for(let i=0;i<a.length;i++)a[i]=raw[i*4+3]/255;
 // Two separable box passes approximate a Gaussian penumbra; works without Canvas.filter on iOS.
 function blur(input,r){const tmp=new Float32Array(input.length),out=new Float32Array(input.length),den=2*r+1;
  for(let y=0;y<ch;y++){let sum=0;for(let x=-r;x<=r;x++)if(x>=0&&x<cw)sum+=input[y*cw+x];for(let x=0;x<cw;x++){tmp[y*cw+x]=sum/den;if(x-r>=0)sum-=input[y*cw+x-r];if(x+r+1<cw)sum+=input[y*cw+x+r+1];}}
  for(let x=0;x<cw;x++){let sum=0;for(let y=-r;y<=r;y++)if(y>=0&&y<ch)sum+=tmp[y*cw+x];for(let y=0;y<ch;y++){out[y*cw+x]=sum/den;if(y-r>=0)sum-=tmp[(y-r)*cw+x];if(y+r+1<ch)sum+=tmp[(y+r+1)*cw+x];}}return out;
 }
 const r=Math.max(2,Math.round(w*.012));a=blur(blur(a,r),r);
 const im=g.createImageData(cw,ch);
 for(let y=0;y<ch;y++)for(let x=0;x<cw;x++){const i=y*cw+x,j=i*4,wx=Math.round(originX+x),wy=Math.round(originY+y);if(wx<0||wy<0||wx>=SW||wy>=SH)continue;
  const k=(wy*SW+wx)*4,L=(light[k]*.2126+light[k+1]*.7152+light[k+2]*.0722)/255;
  const sun=Math.max(0,Math.min(1,(L-.43)/.37));
  im.data[j]=48;im.data[j+1]=35;im.data[j+2]=30;im.data[j+3]=Math.round(255*a[i]*(.15+.34*sun));
 }
 g.putImageData(im,0,0);
 // Ambient occlusion stays immediately underneath the table and at the individual feet.
 function contact(u,v,rx,ry,opacity){g.save();g.translate(sx(u),sy(v));g.scale(w*rx,w*ry);const grad=g.createRadialGradient(0,0,0,0,0,1);grad.addColorStop(0,"rgba(35,24,17,"+opacity+")");grad.addColorStop(.45,"rgba(35,24,17,"+(opacity*.70)+")");grad.addColorStop(1,"rgba(35,24,17,0)");g.fillStyle=grad;g.fillRect(-1,-1,2,2);g.restore();}
 contact(.50,.84,.38,.115,.39);contact(.50,.89,.26,.055,.34);
 for(const [u,v] of feet){contact(u,v,.047,.025,.40);contact(u,v,.022,.011,.68);}
 return {canvas,x:originX,y:originY};
}
const T=[
["table1",864,353,222,166,515,[[877,468],[903,434],[1005,431],[1068,466],[1068,503],[1038,518],[898,518],[870,499]]],
["table2",535,428,236,178,602,[[544,557],[567,515],[710,513],[752,547],[754,586],[721,605],[565,605],[541,587]]],
["table3",1217,500,248,185,679,[[1228,632],[1250,590],[1400,588],[1454,624],[1455,664],[1424,682],[1251,682],[1228,663]]],
["table4",228,593,277,207,792,[[239,739],[266,687],[447,685],[494,728],[495,778],[461,795],[257,795],[233,775]]],
["table5",1084,674,280,210,878,[[1093,823],[1115,774],[1294,774],[1348,815],[1351,861],[1311,881],[1111,881],[1090,857]]],
["table6",607,696,305,215,905,[[618,850],[645,798],[839,795],[899,839],[899,888],[864,908],[631,908],[612,886]]]];
const FLOOR=[[110,600],[170,553],[330,548],[420,530],[530,488],[800,452],[975,425],[1110,458],[1150,480],[1380,514],[1580,550],[1610,608],[1560,918],[295,920],[95,755]];
function inside(x,y,p){let v=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])v=!v;}return v;}
function valid(x,y){return [[0,0],[-13,0],[13,0],[0,-9],[0,9]].every(([dx,dy])=>inside(x+dx,y+dy,FLOOR)&&!T.some(t=>inside(x+dx,y+dy,t[6])));}
function approachPoints(poly){
 const cx=poly.reduce((s,p)=>s+p[0],0)/poly.length,cy=poly.reduce((s,p)=>s+p[1],0)/poly.length,out=[];
 for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length];for(const u of [.25,.5,.75]){const x=a[0]+(b[0]-a[0])*u,y=a[1]+(b[1]-a[1])*u,dx=x-cx,dy=y-cy,n=Math.hypot(dx,dy)||1;for(const d of [22,30,40]){const px=x+dx/n*d,py=y+dy/n*d;if(valid(px,py))out.push([px,py]);}}}
 return out;
}
function segment(a,b,c,d){const n=Math.max(1,Math.ceil(Math.hypot(c-a,d-b)/5));for(let i=1;i<=n;i++)if(!valid(a+(c-a)*i/n,b+(d-b)*i/n))return false;return true;}
function mountLiveDining(c){
 const h=section(c);addText(h,"Завантаження їдальні…");
 load().then(async p=>{if(!h.isConnected)return;
 if(!p){$("game-screen").classList.remove("library-full");h.replaceChildren();addButton(h,"← Головний корпус",renderMainBuilding);install(h,()=>renderLocation("dining"));return;}
 try{
 const final=await finalDiningImages();if(!h.isConnected)return;const [oldBg,buffet,idle]=await Promise.all([final?null:imgFromBlob(p.background),final?null:imgFromBlob(p.buffet),imgFromURL("./hero-idle-v0923.png")]);const hd=final?null:await hdTableImages();const bg=final?final[0]:oldBg,sprites=final?final.slice(1):hd||await Promise.all(T.map(t=>imgFromBlob(p[t[0]])));if(!h.isConnected)return;
 h.replaceChildren();h.className="live-library";h.style.cssText="position:absolute;inset:0;overflow:hidden;touch-action:none;background:#191610;z-index:100";
 const cv=el(h,"canvas","position:absolute;inset:0;width:100%;height:100%;touch-action:none"),ctx=cv.getContext("2d");cv.setAttribute("aria-label","Інтерактивна їдальня");if(!ctx)throw Error("Canvas недоступний.");
 const floorLight=final?null:diningFloorLight(bg);
 const tables=T.map((t,i)=>{const im=sprites[i],box=FINAL_BOXES[i],w=final?box[2]:t[3],ht=final?box[3]:hd?Math.round(w*im.naturalHeight/im.naturalWidth):t[4],y=final?box[1]:t[2]+t[4]-ht;const mask=document.createElement("canvas");mask.width=w;mask.height=ht;const g=mask.getContext("2d");g.drawImage(im,0,0,w,ht);const o={x:final?box[0]:t[1],y,w,h:ht,depth:t[5],im,name:"Обідній стіл "+(i+1),poly:t[6],alpha:g.getImageData(0,0,w,ht).data.filter((_,i)=>i%4===3)};o.shadow=final?null:tableShadow(o,!!hd,floorLight);return o;});
 const drawWalk=createAcademyWalk(idle);
 let X=180,Y=610,dir=0,cycle=0,rest=0,route=[],joy=[0,0],joyId=null,follow=true,z=1,base=1,ox=0,oy=0,W=1,H=1,dpr=1,dragPoint=null,pinching=false,lookX=0,lookY=0,selected=null,prev=0,raf=0,disposed=false,lastNav=0,lastGoal=null;
 if(!valid(X,Y)){X=190;Y=655;}
 const tools=toolbar(h),pnl=panel(h);
 button(tools,"← Корпус",renderMainBuilding);button(tools,"−",()=>zoom(z/1.2));button(tools,"+",()=>zoom(z*1.2));const camera=button(tools,"Камера: слідування",()=>{follow=!follow;dragPoint=null;route=[];lookX=0;lookY=0;camera.textContent="Камера: "+(follow?"слідування":"вільна");});button(tools,"Героїня",()=>renderProfile(()=>renderLocation("dining")));button(tools,"Сумка",renderInventory);
 if(!final){const f=el(h,"input");f.type="file";f.accept="application/json,.json";f.hidden=true;const install=button(tools,"Їдальня · фінальна",()=>f.click());f.onchange=async()=>{if(!f.files?.[0])return;install.disabled=true;install.textContent="Встановлення…";try{await installFinalDining(f.files[0]);if(h.isConnected)renderLocation("dining");}catch(e){if(h.isConnected){install.disabled=false;install.textContent="Їдальня · повторити";pnl.hidden=false;pnl.replaceChildren();addText(pnl,e.message);addButton(pnl,"✕",clear);}}finally{f.value="";}};}
 if(!hd&&!final){const f=el(h,"input");f.type="file";f.accept="application/json,.json";f.hidden=true;const install=button(tools,"Столи HD · встановити",()=>f.click());f.onchange=async()=>{if(!f.files?.[0])return;install.disabled=true;install.textContent="Встановлення…";try{await installHD(f.files[0]);if(h.isConnected)renderLocation("dining");}catch(e){if(h.isConnected){install.disabled=false;install.textContent="Столи HD · повторити";pnl.hidden=false;pnl.replaceChildren();addText(pnl,e.message);addButton(pnl,"✕",clear);}}finally{f.value="";}};}
 const pad=el(h,"div","position:absolute;left:14px;bottom:calc(env(safe-area-inset-bottom,0px) + 14px);width:96px;height:96px;border-radius:50%;background:#172a27a8;border:1px solid #c7a76c;z-index:5;touch-action:none");
 const stick=el(pad,"div","position:absolute;left:29px;top:29px;width:36px;height:36px;border-radius:50%;background:#d3b479c9;border:1px solid #f3d9a8");
 const scale=()=>base*z;function limit(){const s=scale();ox=Math.max(W-SW*s,Math.min(0,ox));oy=Math.max(H-SH*s,Math.min(0,oy));}function resize(){const r=h.getBoundingClientRect();W=Math.max(1,r.width);H=Math.max(1,r.height);dpr=Math.min(2,window.devicePixelRatio||1);cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);base=Math.max(W/SW,H/SH);ox=W*.5-X*scale();oy=H*.55-Y*scale();limit();}
 function zoom(next,x=W/2,y=H/2){const old=scale();z=Math.max(1,Math.min(3,next));const r=scale()/old;ox=x-(x-ox)*r;oy=y-(y-oy)*r;limit();}
 function clear(){selected=null;pnl.hidden=true;pnl.replaceChildren();}
 function select(o){selected=o;pnl.replaceChildren();pnl.hidden=false;addText(pnl,o.name,"strong");addButton(pnl,"Підійти",()=>approach(o));addButton(pnl,"✕",clear);}
 const NX=70,NY=40,grid=Array.from({length:NX*NY},(_,i)=>{const x=((i%NX)+.5)*SW/NX,y=(Math.floor(i/NX)+.5)*SH/NY;return {x,y,ok:valid(x,y)};});
 function navigate(x,y){route=[];if(valid(x,y)&&segment(X,Y,x,y)){route=[[x,y]];return;}let start=-1,best=Infinity;grid.forEach((g,i)=>{if(!g.ok)return;const d=Math.hypot(g.x-X,g.y-Y);if(d<best&&segment(X,Y,g.x,g.y)){start=i;best=d;}});if(start<0)return;const prior=new Int32Array(grid.length).fill(-1),q=[start];prior[start]=start;let goal=start,dist=Infinity;
 for(let k=0;k<q.length;k++){const i=q[k],a=grid[i],d=Math.hypot(a.x-x,a.y-y);if(d<dist){dist=d;goal=i;}const col=i%NX,row=Math.floor(i/NX);for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){const u=col+dx,v=row+dy;if(u<0||u>=NX||v<0||v>=NY)continue;const j=v*NX+u,b=grid[j];if(prior[j]>=0||!b.ok||!segment(a.x,a.y,b.x,b.y))continue;prior[j]=i;q.push(j);}}
 const rev=[];for(let i=goal;;i=prior[i]){rev.push([grid[i].x,grid[i].y]);if(i===start)break;}route=rev.reverse();if(Math.hypot(route[0][0]-X,route[0][1]-Y)<3)route.shift();const last=route[route.length-1]||[X,Y];if(valid(x,y)&&segment(last[0],last[1],x,y))route.push([x,y]);}
 function approach(o){
  if(!o.poly){navigate(o.x+o.w/2,o.depth+20);return;}
  const candidates=approachPoints(o.poly).sort((a,b)=>Math.hypot(a[0]-X,a[1]-Y)-Math.hypot(b[0]-X,b[1]-Y));navigate(...(candidates[0]||[o.x+o.w/2,o.depth+20]));
 }
 function walk(dx,dy){const n=Math.max(1,Math.ceil(Math.hypot(dx,dy)/4));for(let i=0;i<n;i++){const a=dx/n,b=dy/n;if(valid(X+a,Y+b)){X+=a;Y+=b;}else if(valid(X+a,Y))X+=a;else if(valid(X,Y+b))Y+=b;else break;}}
 function pick(x,y){for(const o of [...tables].reverse()){const u=Math.floor(x-o.x),v=Math.floor(y-o.y);if(u>=0&&v>=0&&u<o.w&&v<o.h&&o.alpha[v*o.w+u]>80)return o;}return null;}
 function drawTable(o){if(selected===o){ctx.save();ctx.shadowColor="#ffe7a0";ctx.shadowBlur=14;ctx.drawImage(o.im,o.x,o.y,o.w,o.h);ctx.restore();}ctx.drawImage(o.im,o.x,o.y,o.w,o.h);}
 const sorted=[...tables].sort((a,b)=>a.depth-b.depth);
 function paint(t){if(disposed||!h.isConnected){dispose();return;}raf=requestAnimationFrame(paint);const dt=Math.min(.04,Math.max(0,(t-prev)/1000||0));prev=t;if(document.hidden)return;let dx=0,dy=0,manual=!pinching&&Math.hypot(...joy)>.08;
 if(pinching){route=[];}else if(manual){route=[];dx=joy[0];dy=joy[1];}else if(dragPoint&&follow){
  const gx=(dragPoint[0]-ox)/scale(),gy=(dragPoint[1]-oy)/scale();
  if(Math.hypot(gx-X,gy-Y)<Math.max(4,9/scale())){route=[];lastGoal=null;}
  else if(valid(gx,gy)&&segment(X,Y,gx,gy)){route=[[gx,gy]];lastGoal=null;}
  else if(t-lastNav>180&&(!lastGoal||Math.hypot(gx-lastGoal[0],gy-lastGoal[1])>20||!route.length)){lastNav=t;lastGoal=[gx,gy];navigate(gx,gy);}
 }
 if(!pinching&&!manual&&route.length){let p=route[0];if(Math.hypot(p[0]-X,p[1]-Y)<3){route.shift();p=route[0];}if(p){dx=p[0]-X;dy=p[1]-Y;}}
 const n=Math.hypot(dx,dy),oldX=X,oldY=Y;if(n>.001){const step=manual?125*dt*Math.min(1,n):Math.min(125*dt,n);walk(dx/n*step,dy/n*step);}const moved=Math.hypot(X-oldX,Y-oldY),moving=moved>.02;
 if(moving){dir=(Math.round(Math.atan2(X-oldX,Y-oldY)*4/Math.PI)+8)%8;cycle+=moved/55;rest=0;}else{rest+=dt/.30;if(!manual&&n>1&&dt>0&&moved<.001)route=[];}
 if(follow&&!pinching){const s=scale(),ease=1-Math.exp(-dt*7),lead=1-Math.exp(-dt*5);lookX+=((moving?(X-oldX)/(moved||1)*W*.10:0)-lookX)*lead;lookY+=((moving?(Y-oldY)/(moved||1)*H*.08:0)-lookY)*lead;ox+=(W*.50-X*s-lookX-ox)*ease;oy+=(H*.55-Y*s-lookY-oy)*ease;}
 limit();ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle="#191610";ctx.fillRect(0,0,W,H);ctx.save();ctx.translate(ox,oy);ctx.scale(scale(),scale());ctx.drawImage(bg,0,0,SW,SH);if(!final){ctx.drawImage(buffet,0,0,SW,SH);for(const o of sorted)ctx.drawImage(o.shadow.canvas,o.shadow.x,o.shadow.y);}for(const o of sorted)if(o.depth<=Y)drawTable(o);
 const ht=1.15*(140+55*Math.max(0,Math.min(1,(Y-450)/450))),w=ht*192/304;ctx.fillStyle="rgba(30,18,8,.35)";ctx.beginPath();ctx.ellipse(X,Y,w*.23,5.75,0,0,Math.PI*2);ctx.fill();if(moving)drawWalk(ctx,dir,cycle,X,Y,ht/304);else ctx.drawImage(idle,(Math.floor(rest)%12)*192,dir*304,192,304,X-w/2,Y-ht*268/304,w,ht);for(const o of sorted)if(o.depth>Y)drawTable(o);ctx.restore();}
 const pointers=new Map();let start=null,pinch=null,hadPinch=false;
 const point=e=>{const r=cv.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top];};
 function tap(x,y){x=(x-ox)/scale();y=(y-oy)/scale();const o=pick(x,y);if(o)select(o);else if(x>420&&x<970&&y>345&&y<460)select({name:"Буфет",x:450,w:480,depth:505});else{clear();navigate(x,y);}}
 cv.onpointerdown=e=>{e.preventDefault();cv.setPointerCapture(e.pointerId);const p=point(e);pointers.set(e.pointerId,p);
  if(pointers.size===1){hadPinch=false;start={p,ox,oy,m:false};}
  else if(pointers.size===2){const [a,b]=[...pointers.values()];pinch={d:Math.max(1,Math.hypot(a[0]-b[0],a[1]-b[1])),z};hadPinch=true;pinching=true;dragPoint=null;route=[];start=null;lastGoal=null;}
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
 function moveJoy(e){const r=pad.getBoundingClientRect(),a=(e.clientX-r.left-r.width/2)/(r.width*.34),b=(e.clientY-r.top-r.height/2)/(r.height*.34),n=Math.max(1,Math.hypot(a,b));joy=[a/n,b/n];stick.style.transform="translate("+joy[0]*29+"px,"+joy[1]*29+"px)";route=[];dragPoint=null;lastGoal=null;clear();}
 pad.onpointerdown=e=>{if(joyId!==null)return;e.preventDefault();joyId=e.pointerId;pad.setPointerCapture(joyId);moveJoy(e);};pad.onpointermove=e=>{if(e.pointerId===joyId)moveJoy(e);};pad.onpointerup=pad.onpointercancel=pad.onlostpointercapture=e=>{if(e.pointerId!==joyId)return;joyId=null;joy=[0,0];stick.style.transform="";};
 const ro=new ResizeObserver(resize);ro.observe(h);resize();const mo=new MutationObserver(()=>{if(!h.isConnected)dispose();});mo.observe(c,{childList:true});function dispose(){if(disposed)return;disposed=true;cancelAnimationFrame(raf);ro.disconnect();mo.disconnect();}raf=requestAnimationFrame(paint);
 }catch(e){if(!h.isConnected)return;$("game-screen").classList.remove("library-full");h.replaceChildren();addText(h,e.message||"Не вдалося відкрити їдальню.");addButton(h,"← Головний корпус",renderMainBuilding);install(h,()=>renderLocation("dining"));}
 });
}
Object.assign(globalThis,{renderMainBuilding,mountLiveDining,mainBuildingRoomIds:roomIds});
})();
