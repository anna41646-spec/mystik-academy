/* Simulate the input state machines with a minimal canvas/DOM stand-in. Not browser rendering. */
const assert=require("node:assert/strict");require("../elemental-lessons.js");
let now=0,id=0,frames=new Map();
global.requestAnimationFrame=fn=>{frames.set(++id,fn);return id;};global.cancelAnimationFrame=i=>frames.delete(i);
const noop=()=>{}, paint=new Proxy({}, {get:(o,k)=>k==="createLinearGradient"||k==="createRadialGradient"?()=>({addColorStop:noop}):noop,set:(o,k,v)=>(o[k]=v,true)});
class N{constructor(tag){this.tagName=tag;this.children=[];this.isConnected=true;this.textContent="";}append(...ns){this.children.push(...ns);}replaceChildren(...ns){this.children=ns;}setAttribute(){}getContext(){return paint;}getBoundingClientRect(){return {left:0,top:0,width:600,height:350};}setPointerCapture(){}}
global.document={createElement:t=>new N(t),hidden:false,addEventListener:noop,removeEventListener:noop};
require("../elemental-minigames.js");
const all=(n,t)=>[...(n.tagName===t?[n]:[]),...n.children.flatMap(c=>all(c,t))], click=(n,s)=>{const b=all(n,"button").find(t=>t.textContent===s);assert(b,"button "+s);b.onclick();};
const run=(stage,play)=>{let result;const n=new N("main"),kill=ElementalPractice.mount(n,stage,x=>result=x);const c=all(n,"canvas")[0];play(n,c,()=>result);assert.equal(result,100,stage.mode);kill();frames.clear();};
function tick(seconds){for(let j=0;j<seconds*20;j++){now+=50;const fs=[...frames];frames.clear();for(const [,f]of fs)f(now);}}
let original=Math.random;Math.random=()=>0;
run({mode:"quiz",kind:"mix",goal:"Quiz"},n=>["Течія","Земля","Рівновага енергії","Левітуюча пір'їна"].forEach(s=>click(n,s)));
run({mode:"trail",kind:"water",goal:"Trail",n:4},(n,c)=>{const pts=Array.from({length:4},(_,i)=>({clientX:84+i*437/3,clientY:175+Math.sin(i*1.9)*84,pointerId:1}));c.onpointerdown(pts[0]);pts.slice(1).forEach(p=>c.onpointermove(p));});
run({mode:"flow",kind:"water",goal:"Flow"},(n,c,result)=>{for(let i=1;i<=6&&!result();i++)for(let j=0;j<3&&!result();j++)click(n,"↻ "+i);});
run({mode:"sort",kind:"earth",goal:"Sort",n:8},n=>{for(let i=1;i<=8;i++){click(n,"Зразок "+i);click(n,"Гніздо "+i);}});
run({mode:"pulse",kind:"fire",goal:"Pulse",n:5},n=>{tick(5);for(let i=0;i<5;i++)click(n,"Кристал 1");});
run({mode:"wind",kind:"air",goal:"Wind",n:7},n=>{for(let i=0;i<7;i++)click(n,"↑");});
run({mode:"balance",kind:"mix",goal:"Balance",channels:["water","fire","earth","air"],hold:10},(n,c,result)=>{const plus=all(n,"button").filter(x=>x.textContent==="+");for(let i=0;i<5&&!result();i++){plus.forEach(b=>b.onclick());tick(2.2);}});
Math.random=original;console.log("PASS: seven practice state machines (quiz, drag trail, pipe rotation, sort, pulse memory, wind gesture buttons, four-channel timed balance).");
