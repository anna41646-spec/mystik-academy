(function(root){
"use strict";
const course=()=>root.ElementalCourse;
function normalize(raw){
 const s=raw&&typeof raw==="object"?raw:{};
 const scores={};for(const l of course().lessons){const n=s.scores?.[l.id];if(Number.isFinite(n))scores[l.id]=Math.max(0,Math.min(100,Math.round(n)));}
 const earned={};for(const l of course().lessons)if(s.earned?.[l.id]||scores[l.id]>=l.pass)earned[l.id]=true;
 const marks=[0,1,2].map(i=>Math.max(0,Math.min(course().books[i].chapters.length-1,Number.isInteger(s.marks?.[i])?s.marks[i]:0)));
 let run=null;const l=course().lessons[s.run?.id-1];
 if(l&&Number.isInteger(s.run.step)&&s.run.step>=0&&s.run.step<l.stages.length&&Array.isArray(s.run.results)&&s.run.results.length===s.run.step)run={id:l.id,step:s.run.step,results:s.run.results.map(n=>Math.max(0,Math.min(100,Number(n)||0))),tries:Math.max(0,Math.min(999,Number(s.run.tries)||0))};
 return {version:1,scores,earned,marks,run};
}
function allowed(s,id){return id===1||course().lessons.slice(0,id-1).every(l=>(s.scores[l.id]||0)>=l.pass);}
function start(raw,id){const s=normalize(raw);if(!allowed(s,id)||!course().lessons[id-1])return s;if(s.run?.id!==id)s.run={id,step:0,results:[],tries:0};return s;}
function record(raw,score){const s=normalize(raw),r=s.run;if(!r)return {state:s,done:false,error:"Немає активного уроку"};
 const l=course().lessons[r.id-1],n=Math.max(0,Math.min(100,Math.round(Number(score)||0)));if(n<l.pass){r.tries++;return {state:s,done:false,retry:true,score:n};}
 r.results.push(n);r.step++;
 if(r.step<l.stages.length)return {state:s,done:false,score:n};
 const quality=Math.max(l.pass,Math.round(r.results.reduce((a,b)=>a+b,0)/r.results.length-r.tries*2));
 const fresh=!s.earned[l.id];s.scores[l.id]=Math.max(s.scores[l.id]||0,quality);s.earned[l.id]=true;s.run=null;
 return {state:s,done:true,score:quality,reward:fresh?{xp:l.xp,coins:l.coins,certificate:l.id===20}:null};
}
function mastery(raw){const s=normalize(raw);return Object.fromEntries(Object.keys(course().elements).map(k=>[k,course().lessons.filter(l=>l.kind===k&&(s.scores[l.id]||0)>=l.pass).length]));}
function unlocked(raw){const s=normalize(raw);return course().lessons.filter(l=>l.combination&&(s.scores[l.id]||0)>=l.pass).map(l=>l.title);}
root.ElementalState=Object.freeze({normalize,allowed,start,record,mastery,unlocked});
if(typeof module!=="undefined")module.exports=root.ElementalState;
})(globalThis);
