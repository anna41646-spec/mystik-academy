const assert=require("node:assert/strict");const C=require("../elemental-lessons.js"),S=require("../elemental-store.js");
assert.equal(C.lessons.length,20);assert.equal(C.books.length,3);assert.equal(C.lessons.filter(l=>l.combination&&l.id<20).length,6);
assert.equal(S.allowed(S.normalize(null),2),false);assert.equal(S.allowed(S.normalize(null),1),true);
let s=S.normalize(null),xp=0,coins=0,cert=0,stages=0;
for(const l of C.lessons){assert.equal(S.allowed(s,l.id),true);s=S.start(s,l.id);for(let i=0;i<l.stages.length;i++){assert.equal(s.run.step,i);const r=S.record(s,100);s=r.state;stages++;if(i===l.stages.length-1){assert(r.done);assert(r.reward);xp+=r.reward.xp;coins+=r.reward.coins;cert+=Number(r.reward.certificate);}else assert(!r.done);}
 const roundtrip=S.normalize(JSON.parse(JSON.stringify(s)));assert.deepEqual(roundtrip,s);assert.equal(s.scores[l.id],100);
}
assert.equal(cert,1);assert.equal(Object.keys(s.earned).length,20);assert.equal(S.unlocked(s).length,7);
let q=S.start(s,20);for(let i=0;i<C.lessons[19].stages.length;i++){const r=S.record(q,90);q=r.state;if(r.done)assert.equal(r.reward,null);}
assert.equal(q.scores[20],100);
let fail=S.start(null,1);const retry=S.record(fail,55);assert.equal(retry.retry,true);assert.equal(retry.state.run.step,0);assert.equal(retry.state.run.tries,1);assert.equal(retry.state.scores[1],undefined);
const resumed=S.normalize(JSON.parse(JSON.stringify(retry.state)));assert.deepEqual(resumed,retry.state);
assert.equal(S.normalize({marks:[-1,999,2]}).marks[0],0);
assert.equal(S.normalize({marks:[-1,999,2]}).marks[1],C.books[1].chapters.length-1);
console.log("PASS: 20 уроків / "+stages+" етапів, prerequisites, failed retries, state round-trip, 3 книги, 6 пар + фінал, одноразові "+xp+" XP / "+coins+" аурінів, 1 сертифікат.");
