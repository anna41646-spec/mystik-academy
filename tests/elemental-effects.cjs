const assert=require("node:assert/strict");const E=require("../elemental-effects.js"),C=require("../elemental-lessons.js"),S=require("../elemental-store.js");
assert.deepEqual(E.clean(["fire","water","fire","bad"]),["water","fire"]);
const labels=new Set();
for(let i=0;i<4;i++)for(let j=i+1;j<4;j++){const ks=[E.order[i],E.order[j]];const description=E.describe(ks);assert(description[0]&&description[1]);assert.deepEqual(E.describe(ks.reverse()),description);labels.add(description[0]);assert.equal(E.canPractice(S.normalize(null),ks),false);}
assert.equal(labels.size,6);assert(E.describe(E.order.slice(0,3))[0].includes("Потрійна"));
assert(E.describe(E.order)[0].includes("чотирьох"));
assert(!E.canPractice({scores:{4:100,7:100,10:100,13:100}},["air"]));
assert(!E.canPractice({scores:{4:100,7:69}},["water","fire"]));
assert(E.canPractice({scores:{4:100,7:70}},["water","fire"]));
assert(E.canPractice({scores:{4:70,7:70,10:70,13:70}},E.order));
let balance=0,num=0;
const g=new Proxy({}, {get(o,k){if(k==="save")return ()=>{balance++};if(k==="restore")return ()=>{balance--;assert(balance>=0);};if(k==="createRadialGradient")return ()=>({addColorStop(){}});return (...args)=>{num++;for(const a of args)if(typeof a==="number")assert(Number.isFinite(a));};},set(){return true;}});
for(const k of E.order)for(const t of [0,.5,20,Infinity]){E.draw(g,k,12,22,t,1,1);assert.equal(balance,0);}
for(let i=0;i<=4;i++){E.convergence(g,E.order.slice(0,i),80,80,.3);assert.equal(balance,0);}
assert(num>100);assert(C.books[0].chapters.slice(1).every(ch=>ch[2]));
console.log("PASS: six pair descriptions, 2–4 channel gating, independent four effect painters, atlas chapter kinds, balanced canvas save/restore.");
