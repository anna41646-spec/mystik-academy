/* Integration of actual existing game.js, elemental room controller and legacy save format.
   Minimal fake browser plumbing only: deterministic Canvas, Image, localStorage and DOM. */
const assert=require("node:assert/strict"),vm=require("node:vm"),fs=require("node:fs"),path=require("node:path");
const root=path.resolve(__dirname,".."),masks=require("../elemental-art/masks.json");
const read=p=>fs.readFileSync(path.join(root,p),"utf8"),load=p=>vm.runInThisContext(read(p),{filename:p});
const noop=()=>{},frames=new Map(),storage=new Map(),alerts=[];let now=0,id=0,blocked=false;
global.window=global;global.devicePixelRatio=1;global.matchMedia=()=>({matches:false});global.addEventListener=noop;global.removeEventListener=noop;global.scrollTo=noop;global.alert=x=>alerts.push(x);
global.localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>{if(blocked)throw Error("quota");storage.set(k,String(v));}};
global.requestAnimationFrame=fn=>{frames.set(++id,fn);return id};global.cancelAnimationFrame=i=>frames.delete(i);global.ResizeObserver=class{observe(){}disconnect(){}};
const paint=new Proxy({}, {get:(o,k)=>k==="createLinearGradient"||k==="createRadialGradient"?()=>({addColorStop:noop}):k==="getImageData"?(_x,_y,w,h)=>({data:new Uint8Array(w*h*4).fill(255)}):noop,set:(o,k,v)=>(o[k]=v,true)});
class N {
 constructor(tag){this.tagName=tag;this.children=[];this.isConnected=true;this.textContent="";this.attrs={};this.style={setProperty:noop};this.width=300;this.height=100;this.classList={add:noop,remove:noop,contains:()=>true};}
 append(...nodes){for(const x of nodes){x.parent=this;x.isConnected=this.isConnected;this.children.push(x);}}appendChild(n){this.append(n);return n;}
 prepend(n){n.parent=this;this.children.unshift(n);}
 remove(){if(this.parent)this.parent.children=this.parent.children.filter(x=>x!==this);this.detach();}
 detach(){this.isConnected=false;for(const x of this.children)x.detach();}
 replaceChildren(...nodes){for(const x of this.children)x.detach();this.children=[];this.append(...nodes);}
 setAttribute(k,v){this.attrs[k]=v;}getContext(){return paint;}
 getBoundingClientRect(){return {left:0,top:0,width:900,height:600};}setPointerCapture(){}addEventListener(k,fn){this["on"+k]=fn;}
}
const ids=new Map();const getId=k=>{if(!ids.has(k))ids.set(k,new N("div"));return ids.get(k)};
global.document={createElement:t=>new N(t),getElementById:getId,body:new N("body"),hidden:false,addEventListener:noop,removeEventListener:noop};
global.Image=class{
 set src(v){this._src=v;const match=masks.find(m=>v.endsWith("/"+m.id+".png"));const dim=match?[match.box[2],match.box[3]]:v.includes("gestures")?[1600,800]:v.includes("professor-walk")?[1200,1200]:v.includes("professor-eight")?[1774,887]:v.includes("hero-idle")?[2304,2432]:[1672,941];[this.width,this.height]=dim;queueMicrotask(()=>this.onload?.());}
 get src(){return this._src;}
};
global.fetch=async()=>({ok:true,json:async()=>masks});
global.createAcademyWalk=()=>noop;global.Course={ingredients:{},recipes:[]};global.materials=new Map();global.mainBuildingRoomIds=new Set(["elements"]);global.renderMainBuilding=noop;
load("data.js");require("../elemental-lessons.js");require("../elemental-store.js");require("../elemental-effects.js");require("../elemental-minigames.js");require("../elemental-classroom.js");load("game.js");
const K="mystic_academy_save_v1",old={...structuredClone(GAME_DATA.startingPlayer),name:"Legacy QA",faculty:"ignarius",level:5,xp:7,coins:444,location:"academy",greenhouse:{plants:[{id:"old-plant",water:40}]},gardenClaims:{leaf:"test"},alchemy:{keep:true},newUnknownField:{list:[1,2,3]}};
storage.set(K,JSON.stringify(old));assert(loadGame());
const content=getId("location-content"),all=(n,t)=>[...(n.tagName===t?[n]:[]),...n.children.flatMap(c=>all(c,t))];
const button=(s)=>all(content,"button").find(t=>t.textContent===s),click=s=>{const b=button(s);assert(b,"missing "+s);assert(!b.disabled,"disabled "+s);b.onclick();};
const getSave=()=>JSON.parse(storage.get(K)),expectLegacy=()=>{const p=getSave();for(const k of ["greenhouse","gardenClaims","alchemy","inventory","newUnknownField","name","faculty","crystals"])assert.deepEqual(p[k],old[k],k);};
const settle=()=>new Promise(r=>setImmediate(r));
const answers=["Течія","Земля","Рівновага енергії","Левітуюча пір'їна"];
async function freshLesson(){click("Уроки");click("Розпочати");click("Почати практику");}
(async()=>{
  renderLessons();click("Магія стихій");await settle();assert(getSave().location==="elements");assert.equal(all(content,"canvas").length,1);expectLegacy();
  await freshLesson();answers.forEach(click);let saved=getSave();assert.equal(saved.elemental.scores[1],100);assert(saved.elemental.earned[1]);assert.equal(saved.xp,old.xp+15);assert.equal(saved.coins,old.coins+5);expectLegacy();
  click("Закрити ✕");click("Уроки");click("Повторити");click("Почати практику");answers.forEach(click);saved=getSave();assert.equal(saved.xp,old.xp+15);assert.equal(saved.coins,old.coins+5);expectLegacy();
  // Failure at write: no duplicate reward/state mutation should escape to the save.
  click("Закрити ✕");click("Уроки");click("Розпочати");click("Почати практику");
  // Select an active second lesson and verify its run is stored before attempting a write.
  const before=storage.get(K),ref=player.elemental;blocked=true;
  const practiceCanvas=all(content,"canvas").at(-1),pts=Array.from({length:4},(_,i)=>({clientX:(84+i*437/3)*1.5,clientY:(175+Math.sin(i*1.9)*84)*600/350,pointerId:1}));
  practiceCanvas.onpointerdown(pts[0]);pts.slice(1).forEach(q=>practiceCanvas.onpointermove(q));
  blocked=false;assert.equal(storage.get(K),before);assert.equal(player.elemental,ref);assert(alerts.some(x=>x.includes("Не вдалося записати прогрес")));
  assert.equal(player.xp,old.xp+15);expectLegacy();
  // Stale concurrent tab conflict must be rejected, not overwrite a newer revision.
  const external={...getSave(),coins:901,externalRevision:true};storage.set(K,JSON.stringify(external));player.coins=12;assert(!saveGame());assert.deepEqual(getSave(),external);
  assert(loadGame());assert.equal(player.coins,901);assert.equal(player.elemental.scores[1],100);
  expectLegacy();console.log("PASS: real game.js legacy save load, lessons route, first/repeat reward, write rollback, stale-tab conflict, unrelated room data unchanged.");
})().catch(err=>{console.error(err);process.exitCode=1;});
