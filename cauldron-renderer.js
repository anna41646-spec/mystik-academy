/* Approved layered cauldron renderer. Assets are encoded WebP files from the tested prototype. */
(function(){
"use strict";
const jobs=new Map(), images={};
const splashSheet=new Image();splashSheet.src='./SPLASH-009-approved.png?v=31';
function loadGroup(group){
 if(!jobs.has(group)){const job=fetch('./cauldron-art-'+group+'.json?v=0973').then(r=>{if(!r.ok)throw Error('Art '+group);return r.json();}).then(data=>Promise.all(Object.entries(data).map(([name,url])=>new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>{images[name]=img;resolve();};img.onerror=reject;img.src=url;}))));jobs.set(group,job);job.catch(()=>jobs.delete(group));}
 return jobs.get(group);
}
window.mountIgnarionCauldron=function(pot,getState){
 const canvas=document.createElement('canvas'),g=canvas.getContext('2d');const k=720/1254;
 const notice=document.createElement('small');notice.textContent='Завантаження казана…';notice.style.cssText='display:block;color:#c9c0a9;margin:6px auto';
 pot.insertAdjacentElement('afterend',notice);
 canvas.width=canvas.height=720;canvas.setAttribute('aria-hidden','true');canvas.style.cssText='width:100%;height:auto;display:none;pointer-events:none;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none';
 pot.append(canvas);let active=false,pointer=null,impacts=[],level=0,last=0,visualTime=0,flow=0,raf=0,audio=null;
 function point(e){const r=pot.getBoundingClientRect();return {x:(e.clientX-r.left)/r.width*1254,y:(e.clientY-r.top)/r.height*1254};}
 function inside(p){return ((p.x-627)/340)**2+((p.y-504)/220)**2<=1;}
 function hit(e){if(active)return inside(point(e));const r=pot.getBoundingClientRect();return e.clientX>=r.left-12&&e.clientX<=r.right+12&&e.clientY>=r.top-25&&e.clientY<=r.bottom+12;}
 function draw(n,x,y,w,h){const img=images[n];if(img?.naturalWidth)g.drawImage(img,x*k,y*k,w*k,h*k);}
 function sprite(n,f,x,y,w,h){draw(n+'-'+String(f).padStart(2,'0'),x,y,w,h);}
 function sound(){try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;audio??=new AC();audio.resume().catch(()=>{});const t=audio.currentTime,o=audio.createOscillator(),gain=audio.createGain();o.type='sine';o.frequency.setValueAtTime(340,t);o.frequency.exponentialRampToValueAtTime(125,t+.13);gain.gain.setValueAtTime(.035,t);gain.gain.exponentialRampToValueAtTime(.001,t+.16);o.connect(gain);gain.connect(audio.destination);o.start(t);o.stop(t+.18);}catch{}}
 function splash(e){const p=e&&Number.isFinite(e.clientX)?point(e):{x:627,y:504};if(!active||!inside(p))return;impacts.push({x:p.x,y:p.y,t:visualTime});if(impacts.length>4)impacts.shift();sound();}
 function loop(now){if(!pot.isConnected){if(audio)audio.close().catch(()=>{});return;}raf=requestAnimationFrame(loop);const s=getState();const dt=last?Math.min(50,now-last):0;last=now;if(document.hidden)return;if(!s.paused){visualTime+=dt;level+=(s.heat-level)*.07;}else pointer=null;
 g.clearRect(0,0,720,720);const f=Math.floor(visualTime/85)%16;
 g.globalAlpha=Math.min(1,level/100);sprite('008',f,340,865,570,340);g.globalAlpha=1;
 draw('001-cauldron',0,0,1254,1254);
 g.save();g.beginPath();g.ellipse(627*k,504*k,343*k,227*k,0,0,Math.PI*2);g.clip();
 // Render a single continuous liquid texture, with subtle inertial flow.
 const moving=pointer&&!s.paused;
 flow+=(s.angle-flow)*Math.min(1,dt/180);
 g.save();g.translate(627*k,504*k);g.scale(1,.66);g.rotate(Math.sin(flow)*.075);g.scale(1,1/.66);draw('002-liquid',-360,-239,720,478);g.restore();
 g.globalCompositeOperation='multiply';g.globalAlpha=.35;g.fillStyle=s.color;g.fillRect(284*k,277*k,686*k,454*k);g.globalCompositeOperation='source-over';g.globalAlpha=1;
 // Approved splash: one 16-frame cycle, anchored at the impact point.
 impacts=impacts.filter(p=>visualTime-p.t<960);
 const warmth=Math.max(0,Math.min(1,(s.temp-45)/55));
 for(let j=0;j<7;j++){const t=((visualTime/(1800+j*137)+j*.371)%1);const x=627+Math.sin(j*2.39)*230,y=504+Math.cos(j*2.39)*135;const radius=(2+3*t)*k;g.globalAlpha=warmth*Math.sin(Math.PI*t)*.35;g.beginPath();g.ellipse(x*k,y*k,radius,radius*.72,0,0,Math.PI*2);g.strokeStyle='#e7eee2';g.lineWidth=.65;g.stroke();}
 g.globalAlpha=1;
 if(moving){g.save();g.translate(pointer.x*k,pointer.y*k);g.rotate(-.30);g.globalAlpha=.26;draw('004-ladle',-55,-365,110,400);g.restore();}
 g.restore();
 if(splashSheet.complete&&splashSheet.naturalWidth){
 const cw=splashSheet.naturalWidth/4,ch=splashSheet.naturalHeight/4;
 for(const p of impacts){const frame=Math.min(15,Math.floor((visualTime-p.t)/60));const size=330;
 g.save();g.globalAlpha=.96;g.drawImage(splashSheet,(frame%4)*cw,Math.floor(frame/4)*ch,cw,ch,(p.x-size/2)*k,(p.y-size/2)*k,size*k,size*k);g.restore();}
 }
 if(moving){g.save();g.translate(pointer.x*k,pointer.y*k);g.rotate(-.30);g.beginPath();g.rect(-100*k,-420*k,200*k,365*k);g.clip();draw('004-ladle',-55,-365,110,400);g.restore();}
 draw('003-aligned-front',0,0,1254,1254);
 g.globalAlpha=Math.max(0,Math.min(.30,(s.temp-20)/150));sprite('006',f,470,80,330,420);g.globalAlpha=1;
 }
 Promise.all(['001','002','003','004'].map(loadGroup)).then(()=>{if(!pot.isConnected)return;active=true;notice.remove();pot.style.cssText='position:relative;width:min(100%,390px);height:auto;aspect-ratio:1;margin:0 auto;background:none;border:0;border-radius:0;touch-action:none;cursor:grab;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none';pot.querySelectorAll('.brewliquid,.brewsteam').forEach(el=>el.style.display='none');canvas.style.display='block';raf=requestAnimationFrame(loop);for(const n of ['006','008'])loadGroup(n).catch(()=>{});}).catch(()=>{notice.textContent='Графіка недоступна · базовий режим';});
 return {get active(){return active;},point,inside,hit,splash,move(e){if(active){const p=point(e);if(inside(p))pointer=p;}},end(){pointer=null;},reset(){pointer=null;impacts=[];level=0;flow=0;}};
};
})();