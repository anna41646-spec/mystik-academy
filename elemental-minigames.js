(function(root){
"use strict";
const W=600,H=350, E=()=>root.ElementalCourse.elements;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const shuffled=a=>{a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const node=(tag,cls)=>Object.assign(document.createElement(tag),cls?{className:cls}:{});
function button(parent,label,fn){const b=node("button");b.type="button";b.textContent=label;b.onclick=fn;parent.append(b);return b;}
function text(p,s,tag="p"){const el=node(tag);el.textContent=s;p.append(el);return el;}
function mount(host,stage,finish,lessonId=1){
 const box=node("section","elem-practice");host.append(box);
 const status=text(box,stage.goal,"h3"), desc=text(box,"","p");desc.className="elem-feedback";
 let active=true,raf=0,timeout=0,score=100,errors=0;
 const stop=()=>{active=false;cancelAnimationFrame(raf);clearTimeout(timeout);document.removeEventListener("visibilitychange",pause);};
 const complete=(n=score)=>{if(!active)return;stop();finish(clamp(Math.round(n),0,100));};
 const penalty=(n,msg)=>{score=Math.max(0,score-n);errors++;desc.textContent=msg+" · Якість "+score+"%";if(score<70)complete(score);};
 let last=0;
 function pause(){last=0;}
 document.addEventListener("visibilitychange",pause);
 const canvas=node("canvas","elem-game-canvas");canvas.width=W;canvas.height=H;canvas.setAttribute("aria-label",stage.goal);canvas.tabIndex=0;
 const g=canvas.getContext("2d");const color=E()[stage.kind]?.color||"#e1bc73";
 function point(e){const r=canvas.getBoundingClientRect();return {x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height};}
 function background(){g.clearRect(0,0,W,H);const a=g.createLinearGradient(0,0,W,H);a.addColorStop(0,"#293839");a.addColorStop(1,"#172122");g.fillStyle=a;g.fillRect(0,0,W,H);g.strokeStyle="#b89a6266";g.lineWidth=2;g.strokeRect(12,12,W-24,H-24);}
 function orb(x,y,r,c=color,label=""){g.save();g.shadowColor=c;g.shadowBlur=15;let a=g.createRadialGradient(x-r*.32,y-r*.35,2,x,y,r);a.addColorStop(0,"#fff9e2");a.addColorStop(.33,c);a.addColorStop(1,"#26352e");g.fillStyle=a;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();g.shadowBlur=0;g.strokeStyle=c;g.lineWidth=2;g.stroke();if(label){g.fillStyle="#fff";g.font="bold 21px Georgia";g.textAlign="center";g.textBaseline="middle";g.fillText(label,x,y);}g.restore();}
 function ring(x,y,r,c,label=""){g.save();g.strokeStyle=c;g.lineWidth=4;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.stroke();g.fillStyle=c;g.font="bold 17px Georgia";g.textAlign="center";g.textBaseline="middle";g.fillText(label,x,y);g.restore();}
 function loop(fn){function tick(t){if(!active||!box.isConnected){stop();return;}raf=requestAnimationFrame(tick);if(document.hidden){last=0;return;}const dt=last?Math.min(.05,(t-last)/1000):0;last=t;fn(dt,t);}raf=requestAnimationFrame(tick);}
 function capture(e){canvas.setPointerCapture?.(e.pointerId);}
 if(stage.mode==="quiz"){
   const qs=root.ElementalCourse.questions.slice(lessonId===20?2:0,lessonId===20?6:4);let i=0;
   const body=node("div");box.append(body);
   function next(){if(i===qs.length){complete();return;}const [q,answers,correct]=qs[i];body.replaceChildren();text(body,"Питання "+(i+1)+" / "+qs.length,"small");text(body,q,"h3");answers.forEach((s,j)=>button(body,s,()=>{if(j!==correct){penalty(15,"Професорка: подумай про властивості стихій");if(!active)return;}else desc.textContent="Правильно.";i++;next();}));}
   next();return stop;
 }
 box.append(canvas);
 if(stage.mode==="trail"){
   const n=stage.n||4, pts=Array.from({length:n},(_,i)=>({x:84+i*437/(n-1),y:175+Math.sin(i*1.9)*84}));
   const obstacles=stage.obstacles?Array.from({length:n-1},(_,i)=>({x:(pts[i].x+pts[i+1].x)/2,y:pts[i].y>175?52:294,r:23})):[];let at=0,p={...pts[0]},holding=false,touch=false;
   desc.textContent="Утримуй сферу пальцем і веди крізь послідовно підсвічені кільця.";
   const step=q=>{const d=dist(q,p),steps=Math.max(1,Math.ceil(d/7));let start={...p};for(let k=1;k<=steps;k++){p={x:clamp(start.x+(q.x-start.x)*k/steps,18,W-18),y:clamp(start.y+(q.y-start.y)*k/steps,18,H-18)};if(obstacles.some(o=>dist(o,p)<o.r+9)){penalty(10,"Дотик до перешкоди");p={...pts[Math.max(0,at-1)]};holding=false;return;}if(at<n&&dist(p,pts[at])<24){at++;if(at===n){complete();return;}}} };
   canvas.onpointerdown=e=>{let q=point(e);if(dist(q,p)<45){capture(e);holding=true;touch=true;step(q);}};
   canvas.onpointermove=e=>{if(holding&&active)step(point(e));};canvas.onpointerup=canvas.onpointercancel=()=>{holding=false;};
   canvas.onkeydown=e=>{const d={ArrowLeft:[-10,0],ArrowRight:[10,0],ArrowUp:[0,-10],ArrowDown:[0,10]}[e.key];if(d){e.preventDefault();step({x:p.x+d[0],y:p.y+d[1]});}};
   loop(()=>{background();g.strokeStyle="#a5bba544";g.setLineDash([6,8]);g.beginPath();pts.forEach((q,i)=>i?g.lineTo(q.x,q.y):g.moveTo(q.x,q.y));g.stroke();g.setLineDash([]);obstacles.forEach(o=>{g.fillStyle="#8d513a";g.beginPath();g.arc(o.x,o.y,o.r,0,7);g.fill();});pts.forEach((q,i)=>ring(q.x,q.y,29,i<at?"#9acb85":i===at?color:"#8c927d",String(i+1)));orb(p.x,p.y,16,color,stage.kind==="air"?"≈":stage.kind==="earth"?"◆":"");});
 }else if(stage.mode==="flow"){
   const path=[[0,1],[1,1],[1,2],[2,2],[2,1],[3,1]], dirs=[[0,-1],[1,0],[0,1],[-1,0]], tiles=[];
   const dir=(a,b)=>dirs.findIndex(d=>d[0]===b[0]-a[0]&&d[1]===b[1]-a[1]);
   path.forEach((p,i)=>{const a=i?dir(p,path[i-1]):3,b=i<path.length-1?dir(p,path[i+1]):1;tiles.push({x:p[0],y:p[1],need:[a,b],rot:1+Math.floor(Math.random()*3)});});
   const cell=77, ox=146, oy=22;
   const solved=()=>tiles.every(t=>{const d=t.need.map(v=>(v+t.rot)%4);return t.need.every(v=>d.includes(v));});
   function test(){if(solved())complete();else desc.textContent="Потік роз'єднано. Зміни напрямок каналів.";}
   canvas.onpointerdown=e=>{const p=point(e),t=tiles.find(t=>p.x>=ox+t.x*cell&&p.x<ox+(t.x+1)*cell&&p.y>=oy+t.y*cell&&p.y<oy+(t.y+1)*cell);if(t){t.rot=(t.rot+1)%4;test();}};
   button(box,"Перевірити потік",test);
   tiles.forEach((t,i)=>button(box,"↻ "+(i+1),()=>{t.rot=(t.rot+1)%4;test();}));
   desc.textContent="Натискай на труби, щоб повернути їх. З'єднай джерело з правою чашею.";
   loop(()=>{background();orb(92,oy+1.5*cell,25,color,"1");orb(ox+4*cell+43,oy+1.5*cell,25,color,"2");tiles.forEach((t,i)=>{const x=ox+t.x*cell,y=oy+t.y*cell;g.fillStyle="#82704b";g.fillRect(x+3,y+3,cell-6,cell-6);g.strokeStyle="#c6a674";g.strokeRect(x+3,y+3,cell-6,cell-6);g.strokeStyle="#62c5e0";g.lineWidth=13;g.lineCap="round";for(const v of t.need){const d=dirs[(v+t.rot)%4];g.beginPath();g.moveTo(x+cell/2,y+cell/2);g.lineTo(x+cell/2+d[0]*cell/2,y+cell/2+d[1]*cell/2);g.stroke();}g.fillStyle="#fff";g.font="14px Georgia";g.fillText(i+1,x+8,y+18);});});
 }else if(stage.mode==="sort"){
   const n=stage.n||5, cols=n>6?4:Math.ceil(n/2), gap=500/cols;
   const targets=Array.from({length:n},(_,i)=>({x:55+gap/2+(i%cols)*gap,y:190+Math.floor(i/cols)*86,label:String(i+1)}));
   const pieces=shuffled(Array.from({length:n},(_,i)=>({id:i,label:String(i+1),done:false})));pieces.forEach((p,i)=>{p.x=43+i*(514/Math.max(1,n-1));p.y=74;p.home={x:p.x,y:p.y};});
   let held=null,selected=null;
   const place=(p,t)=>{if(!p||!t)return;if(targets[p.id]===t){p.done=true;p.x=t.x;p.y=t.y;desc.textContent="Фрагмент встановлено: "+pieces.filter(x=>x.done).length+"/"+n;if(pieces.every(x=>x.done))complete();}else{p.x=p.home.x;p.y=p.home.y;penalty(10,"Невідповідне гніздо");}};
   canvas.onpointerdown=e=>{const q=point(e),p=pieces.find(p=>!p.done&&dist(p,q)<30);if(p){held=p;selected=p;capture(e);}else if(selected){const t=targets.find(t=>dist(t,q)<34);place(selected,t);selected=null;}};
   canvas.onpointermove=e=>{if(held){Object.assign(held,point(e));}};canvas.onpointerup=e=>{if(held){const t=targets.find(t=>dist(t,point(e))<38);if(t){place(held,t);selected=null;}else {held.x=held.home.x;held.y=held.home.y;}held=null;}};canvas.onpointercancel=()=>{if(held)Object.assign(held,held.home);held=null;};
   const row=node("div","elem-actions");box.append(row);pieces.forEach(p=>button(row,"Зразок "+p.label,()=>{if(!p.done){selected=p;desc.textContent="Обрано зразок "+p.label+". Натисни гніздо.";}}));targets.forEach(t=>button(row,"Гніздо "+t.label,()=>{place(selected,t);selected=null;}));
   desc.textContent="Перетягни нумеровані зразки до відповідних гнізд або обери два натискання.";
   loop(()=>{background();targets.forEach(t=>ring(t.x,t.y,stage.kind==="water"?20+(Number(t.label)-1)*16/Math.max(1,n-1):31,"#ae9b73",t.label));pieces.forEach(p=>{if(stage.kind==="earth"){g.save();g.translate(p.x,p.y);g.fillStyle=color;g.beginPath();g.moveTo(0,-26);g.lineTo(22,-12);g.lineTo(16,19);g.lineTo(-18,20);g.lineTo(-22,-7);g.closePath();g.fill();g.strokeStyle="#def1c5";g.stroke();g.fillStyle="#253126";g.font="bold 19px Georgia";g.textAlign="center";g.fillText(p.label,0,6);g.restore();}else orb(p.x,p.y,stage.kind==="water"?14+p.id*16/Math.max(1,n-1):24,color,p.label);if(p===selected)ring(p.x,p.y,30,"#e8c879","");});});
 }else if(stage.mode==="pulse"){
   const seq=Array.from({length:stage.n||4},()=>Math.floor(Math.random()*4));const pts=[{x:160,y:104},{x:440,y:104},{x:160,y:250},{x:440,y:250}];let i=0,elapsed=0,show=true,lit=-1;
   function repeat(){show=true;elapsed=0;lit=-1;i=0;}
   function activate(j){if(show)return;if(j===seq[i]){i++;desc.textContent="Відтворено "+i+"/"+seq.length;if(i===seq.length)complete();}else{penalty(12,"Неправильний імпульс");if(active)repeat();}}
   pts.forEach((p,j)=>button(box,"Кристал "+(j+1),()=>activate(j)));
   button(box,"Показати ще раз",()=>{if(!show){penalty(5,"Повтор демонстрації");if(active)repeat();}});
   canvas.onpointerdown=e=>{let p=point(e),j=pts.findIndex(q=>dist(q,p)<55);if(j>=0)activate(j);};
   desc.textContent="Запам'ятай порядок світлових сигналів. Далі відтвори його.";
   loop(dt=>{if(show){elapsed+=dt;const j=Math.floor(elapsed/.82);lit=elapsed%0.82<.55?seq[j]:-1;if(j>=seq.length){show=false;lit=-1;desc.textContent="Тепер твоя черга."}}background();pts.forEach((p,j)=>{orb(p.x,p.y,41,lit===j?"#fff1c0":show?"#586456":color,String(j+1));if(lit===j)ring(p.x,p.y,52,color,"");});});
 }else if(stage.mode==="wind"){
   const arrows=["↑","→","↓","←"], seq=Array.from({length:stage.n||4},()=>Math.floor(Math.random()*4));let i=0,start=null,trail=[];
   function move(j){if(j===seq[i]){i++;desc.textContent="Жести "+i+"/"+seq.length;if(i===seq.length)complete();}else penalty(10,"Напрямок не збігається");}
   canvas.onpointerdown=e=>{start=point(e);trail=[start];capture(e)};canvas.onpointermove=e=>{if(start){trail.push(point(e));if(trail.length>90)trail.shift();}};canvas.onpointerup=e=>{if(!start)return;const q=point(e),dx=q.x-start.x,dy=q.y-start.y;start=null;if(Math.hypot(dx,dy)>25)move(Math.abs(dx)>Math.abs(dy)?dx>0?1:3:dy>0?2:0);};canvas.onpointercancel=()=>{start=null;trail=[];};
   arrows.forEach((a,j)=>button(box,a,()=>move(j)));
   desc.textContent="Зроби свайп у напрямку стрілки. Можна також натиснути відповідну стрілку.";
   loop(()=>{background();orb(300,175,72,color,arrows[seq[i]]||"✓");g.strokeStyle="#dbeaf2";g.lineWidth=3;g.beginPath();trail.forEach((p,i)=>i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y));g.stroke();g.fillStyle="#e1ddc2";g.font="17px Georgia";g.textAlign="center";g.fillText("Жест "+Math.min(i+1,seq.length)+" / "+seq.length,300,294);});
 }else if(stage.mode==="balance"){
   const kinds=stage.channels||["fire"], vals=kinds.map((_,i)=>42+i*4), n=vals.length, hold=stage.hold||5;let stable=0,time=0;
   const panel=node("div","elem-balance");box.append(panel);kinds.forEach((k,i)=>{const el=node("div");panel.append(el);text(el,E()[k].name+(kinds.filter(x=>x===k).length>1?" "+(i+1):""),"strong");button(el,"−",()=>{vals[i]=clamp(vals[i]-9,0,100)});button(el,"+",()=>{vals[i]=clamp(vals[i]+9,0,100)});});
   desc.textContent="Тримай усі показники в зеленій зоні 45–75. Підживлюй їх кнопками +, зменшуй кнопками −.";
   loop((dt,t)=>{time+=dt;vals.forEach((v,i)=>{vals[i]=clamp(v-dt*(2.5+i*.35)+dt*Math.sin(t/900+i)*.75,0,100)});if(vals.every(v=>v>=45&&v<=75))stable+=dt;else stable=Math.max(0,stable-dt*.25);if(vals.some(v=>v===0||v===100)&&time>1){time=0;penalty(6,"Втрачено рівновагу");if(!active)return;}
    if(stable>=hold){complete();return;}background();const barw=Math.min(100,480/n-12);vals.forEach((v,i)=>{const x=W/2+(i-(n-1)/2)*(barw+26)-barw/2,y=50,h=230;g.fillStyle="#111e22";g.fillRect(x,y,barw,h);g.fillStyle="#86b57f44";g.fillRect(x,y+h*.25,barw,h*.30);g.fillStyle=E()[kinds[i]].color;g.fillRect(x+9,y+h-v/100*h,barw-18,v/100*h);g.strokeStyle="#c9aa72";g.strokeRect(x,y,barw,h);g.fillStyle="#fff1d4";g.font="bold 16px Georgia";g.textAlign="center";g.fillText(Math.round(v)+"%",x+barw/2,305);});g.fillStyle="#e4d7b4";g.font="18px Georgia";g.textAlign="center";g.fillText("Рівновага "+Math.floor(stable)+"/"+hold+" сек",300,30);});
 }else {stop();throw new Error("Невідомий режим практики");}
 return stop;
}
root.ElementalPractice={mount};
})(globalThis);
