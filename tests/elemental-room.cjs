/* Integration smoke of the real room controller using mock Canvas/DOM; not browser rendering. */
const assert=require("node:assert/strict");const masks=require("../elemental-art/masks.json");
require("../elemental-lessons.js");require("../elemental-store.js");require("../elemental-effects.js");
const noop=()=>{};let now=0,id=0,frames=new Map(),routeBack=null,profileBack=null;
const playerGlobal={name:"Учениця",xp:0,coins:0,inventory:[],level:1,location:"elements"};global.player=playerGlobal;
global.addXP=n=>player.xp+=n;global.saveGame=()=>true;global.updateHeader=noop;global.createAcademyWalk=()=>noop;
global.renderMainBuilding=()=>{routeBack="main";};global.renderProfile=fn=>{profileBack=fn};global.renderInventory=()=>{routeBack="inventory";};global.renderLocation=id=>routeBack=id;
global.requestAnimationFrame=fn=>{frames.set(++id,fn);return id};global.cancelAnimationFrame=i=>frames.delete(i);
global.window=global;global.devicePixelRatio=1;global.matchMedia=()=>({matches:false});global.addEventListener=noop;global.removeEventListener=noop;
global.ResizeObserver=class{observe(){}disconnect(){}};
const paint=new Proxy({}, {get:(o,k)=>k==="createLinearGradient"||k==="createRadialGradient"?()=>({addColorStop:noop}):k==="getImageData"?(_x,_y,w,h)=>({data:new Uint8Array(w*h*4).fill(255)}):noop,set:(o,k,v)=>(o[k]=v,true)});
class N{
 constructor(tag){this.tagName=tag;this.children=[];this.isConnected=true;this.textContent="";this.attrs={};this.style={setProperty:noop};this.width=300;this.height=100;}
 append(...nodes){for(const x of nodes){x.parent=this;x.isConnected=this.isConnected;this.children.push(x);}}
 remove(){if(this.parent)this.parent.children=this.parent.children.filter(x=>x!==this);this.detach();}
 detach(){this.isConnected=false;for(const x of this.children)x.detach();}
 replaceChildren(...nodes){for(const x of this.children)x.detach();this.children=[];this.append(...nodes);}
 setAttribute(k,v){this.attrs[k]=v;}getContext(){return paint;}
 getBoundingClientRect(){return {left:0,top:0,width:900,height:600};}setPointerCapture(){}
}
global.document={createElement:t=>new N(t),hidden:false,addEventListener:noop,removeEventListener:noop};
global.Image=class{
 set src(v){this._src=v;const match=masks.find(m=>v.endsWith("/"+m.id+".png"));const dim=match?[match.box[2],match.box[3]]:v.includes("gestures")?[1600,800]:v.includes("professor-walk")?[1200,1200]:v.includes("professor-eight")?[1774,887]:v.includes("hero-idle")?[2304,2432]:[1672,941];[this.width,this.height]=dim;queueMicrotask(()=>this.onload?.());}
 get src(){return this._src;}
};
global.fetch=async()=>({ok:true,json:async()=>masks});require("../elemental-minigames.js");require("../elemental-classroom.js");
const all=(n,t)=>[...(n.tagName===t?[n]:[]),...n.children.flatMap(c=>all(c,t))],txt=(n,s)=>[n,...n.children.flatMap(x=>[x,...all(x,"h3"),...all(x,"p")])].some(x=>x.textContent===s);
const button=(n,s)=>all(n,"button").find(t=>t.textContent===s);
const click=(n,s)=>{const b=button(n,s);assert(b,"missing button "+s);assert(!b.disabled,"disabled "+s);b.onclick();};
function tick(seconds){for(let j=0;j<seconds*20;j++){now+=50;const fs=[...frames];frames.clear();for(const [,f]of fs)f(now);}}
(async()=>{
 const n=new N("main");mountLiveElements(n);await new Promise(r=>setImmediate(r));assert.equal(all(n,"canvas").length,1);tick(.2);
 click(n,"Огляд");tick(.2);click(n,"Камера • вільна");tick(.2);
 click(n,"Станції");assert(button(n,"Знайти в залі"));click(n,"Знайти в залі");tick(12);
 assert(button(n,"До уроків стихії"),"path from spawn to first station must open its dialog");
 click(n,"До гармонізатора");assert(button(n,"Тренувати поєднання").disabled);
 click(n,"Вода");click(n,"Вогонь");assert(button(n,"Тренувати поєднання").disabled);assert(all(n,"h3").some(x=>x.textContent==="Етерний туман"));tick(.2);
 player.elemental={scores:{4:70,7:70,10:70,13:70}};click(n,"Земля");click(n,"Повітря");
 assert(!button(n,"Тренувати поєднання").disabled);assert(all(n,"h3").some(x=>x.textContent==="Гармонія чотирьох стихій"));tick(.2);
 click(n,"Тренувати поєднання");assert.equal(all(n,"button").filter(x=>x.textContent==="+").length>=4,true);
 click(n,"Закрити ✕");click(n,"Книги");click(n,"Читати");click(n,"→");assert.equal(player.elemental.marks[0],1);click(n,"Закрити ✕");
 click(n,"Станції");const list=all(n,"button").filter(x=>x.textContent==="Знайти в залі");list.at(-1).onclick();tick(14);
 assert(button(n,"Демонстрація стихій"),"professor approach must open dialog");click(n,"Демонстрація стихій");tick(.4);
 click(n,"Закрити ✕");click(n,"Героїня");assert.equal(typeof profileBack,"function");profileBack();assert.equal(routeBack,"elements");
 n.detach();tick(.2);assert.equal(frames.size,0,"room animations must stop after removal");
 console.log("PASS: real room mount with mock canvas/DOM, camera, collision path to station/professor, mix selection and gate, 4-channel exercise, book bookmark, profile return, animation teardown.");
})().catch(err=>{console.error(err);process.exitCode=1;});
