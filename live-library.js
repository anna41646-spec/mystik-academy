/* Full-screen 2.5D library. Coordinates refer to the unchanged background. */
// Scene assets are owned by each mounted scene, not by the global game.
const liveLibraryAssets = ['./live-library-hd.jpg','./hero-idle.png','./hero-walk.png'];
function mountLiveLibrary(content){
 const [bg,liveIdle,liveWalk]=liveLibraryAssets.map(src=>{const img=new Image();img.decoding='async';img.src=src;return img;});
 const host=document.createElement('section');host.className='live-library';host.innerHTML=`<canvas aria-label="Інтерактивна бібліотека"></canvas><div class="live-loading">Завантаження бібліотеки…</div><div class="live-tools"><strong>Бібліотека</strong><button data-camera>Камера: вільна</button><button data-minus>−</button><button data-plus>+</button><button data-back>← Авреліон</button></div><div class="live-joystick" aria-label="Джойстик"><div class="live-stick"></div></div><div class="live-actions"><button data-campus>Академія</button><button data-book>Книга</button><button data-secret>Символ</button><button data-profile>Герой</button><button data-lessons>Уроки</button><button data-inventory>Сумка</button><button data-quests>Завдання</button></div>`;content.append(host);
 const c=host.querySelector('canvas'),ctx=c.getContext('2d'),loading=host.querySelector('.live-loading');
 let x=.50,y=.91,tx=x,ty=y,dir=0,follow=false,z=1,ox=0,oy=0,W=1,H=1,s=1,prev=0,walk=0,idle=0,wasMoving=false,joy=[0,0],joyId=null,drag=null,pinch=null,raf=0,dirty=true;
 // Conservative walkable corridor, traced from the visible floor and inset from obstacles.
 const rows=[[.63,.555,.615],[.68,.49,.625],[.74,.41,.635],[.80,.34,.645],[.87,.29,.65],[.97,.28,.65]];
 function bounds(y){for(let i=1;i<rows.length;i++){if(y<=rows[i][0]){let a=rows[i-1],b=rows[i],t=(y-a[0])/(b[0]-a[0]);return [a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]}}return rows.at(-1).slice(1)}
 function clampPos(a,b){b=Math.max(.63,Math.min(.97,b));let [l,r]=bounds(b);return [Math.max(l,Math.min(r,a)),b]}

 const objects=[
 {id:'library_book',name:'Книга Ефіру',u:.32,v:.55,a:.43,b:.80,xp:10,body:'Ефір — первісна магічна енергія світу. Магія починається з уміння відчути її, а не підкорити.'},
 {id:'library_symbol',name:'Таємний символ',u:.48,v:.79,a:.48,b:.79,xp:20,body:'У візерунку підлоги приховано знак Ефіру. Його промені вказують на зв’язок між магічними стихіями.'},
 {id:'library_sphere',name:'Астролябія',u:.88,v:.52,a:.63,b:.88,xp:10,body:'Бронзові кільця відображають рух небесних тіл. Стародавні маги використовували їх для спостережень.'}
 ];
 const shelves=[
 ['Загальна магія',.12,.33,.32,.94,[[.47,.43,'Гримуар'],[.60,.45,'Кристал'],[.65,.71,'Ключ']]],
 ['Стародавні знання',.25,.34,.43,.80,[[.49,.34,'Стародавня книга'],[.55,.68,'Кристал'],[.26,.75,'Ключ']]],
 ['Алхімія',.32,.37,.49,.73,[[.47,.68,'Книга рецептів'],[.49,.27,'Терези'],[.25,.38,'Колба']]],
 ['Астрономія',.86,.31,.64,.91,[[.50,.46,'Модель планет'],[.23,.46,'Телескоп'],[.77,.25,'Зоряна карта']]],
 ['Магічне природознавство',.71,.35,.63,.79,[[.49,.47,'Магічне дерево'],[.18,.23,'Драконяче яйце'],[.72,.23,'Перо фенікса']]],
 ['Заборонені знання',.40,.38,.56,.67,[[.50,.51,'Замкнений гримуар'],[.14,.28,'Дзеркало'],[.74,.37,'Ключі']]]
 ].map(([name,u,v,a,b,items],i)=>({id:'shelf'+i,name,u,v,a,b,items,src:`./shelf-${i+1}.png`}));
 objects.push(...shelves);
 let pending=null,modal=null;
 function openShelf(o){
 modal=document.createElement('div');modal.style.cssText='position:absolute;inset:0;z-index:100;background:#14110f;display:flex;flex-direction:column;color:#f2e3c4';
 const bar=document.createElement('div');bar.style.cssText='display:flex;align-items:center;gap:8px;padding:8px;flex-shrink:0';
 const title=document.createElement('strong');title.textContent=o.name;title.style.flex='1';bar.append(title);
 const viewport=document.createElement('div');viewport.style.cssText='flex:1;min-height:0;overflow:auto;touch-action:pan-x pan-y;position:relative';
 const stage=document.createElement('div');stage.style.cssText='position:relative;margin:auto';const img=new Image();img.style.cssText='display:block;width:100%;height:auto';img.alt=o.name;stage.append(img);viewport.append(stage);
 const info=document.createElement('div');info.style.cssText='padding:8px;text-align:center;min-height:34px';info.textContent='Торкнися предмета, щоб дослідити його';
 let scale=1,base=1;function resize(){stage.style.width=Math.round(base*scale)+'px'}
 function button(label,fn){const b=document.createElement('button');b.textContent=label;b.onclick=fn;bar.append(b);return b}
 button('−',()=>{scale=Math.max(1,scale-.5);resize()});button('+',()=>{scale=Math.min(4,scale+.5);resize()});button('✕',()=>{img.removeAttribute('src');modal.remove();modal=null;});
 for(const [u,v,name] of o.items){const b=document.createElement('button');b.textContent='✦';b.setAttribute('aria-label',name);b.style.cssText=`position:absolute;left:${u*100}%;top:${v*100}%;transform:translate(-50%,-50%);border:1px solid #e8c77d;border-radius:50%;background:#201a12aa;color:#ffe1a0;min-width:32px;min-height:32px`;b.onclick=()=>{info.textContent=name+(name==='Замкнений гримуар'?' — потрібен ключ.':' — предмет для дослідження.');};stage.append(b)}
 modal.append(bar,viewport,info);host.append(modal);img.onload=()=>{base=Math.min(viewport.clientWidth,viewport.clientHeight*img.naturalWidth/img.naturalHeight);resize()};img.onerror=()=>{info.textContent='Не вдалося завантажити зображення.'};img.src=o.src;
 }

 function inspect(o){pending=null;tx=x;ty=y;if(modal)return;if(o.src){openShelf(o);return;}player.discoveredSecrets=player.discoveredSecrets||[];const fresh=!player.discoveredSecrets.includes(o.id);if(fresh){player.discoveredSecrets.push(o.id);addXP(o.xp);saveGame();}modal=document.createElement('div');modal.style.cssText='position:absolute;inset:0;z-index:100;display:grid;place-items:center;background:#10131bc9;padding:16px';const panel=document.createElement('article');panel.style.cssText='max-width:460px;max-height:85%;overflow:auto;background:#29241e;color:#f2e3c4;border:1px solid #b69a62;border-radius:12px;padding:22px;box-shadow:0 12px 50px #0008';const title=document.createElement('h2');title.textContent=o.name;const body=document.createElement('p');body.textContent=o.body;const reward=document.createElement('p');reward.textContent=fresh?`Відкриття: +${o.xp} XP`:'Вже досліджено';const close=document.createElement('button');close.textContent='Закрити';close.onclick=()=>{modal.remove();modal=null;};panel.append(title,body,reward,close);modal.append(panel);host.append(modal);close.focus();}
 function approach(o){if(modal)return;pending=o;[tx,ty]=clampPos(o.a,o.b);}
 function effects(t,bw,bh){ctx.save();for(const [u,v] of [[.106,.54],[.959,.38],[.735,.32],[.32,.52],[.46,.53],[.73,.54]]){let a=ox+u*bw,b=oy+v*bh,r=bh*.023;let g=ctx.createRadialGradient(a,b,0,a,b,r);g.addColorStop(0,`rgba(255,185,76,${.13+.05*Math.sin(t*.008+u*30)})`);g.addColorStop(1,'rgba(255,185,76,0)');ctx.fillStyle=g;ctx.fillRect(a-r,b-r,r*2,r*2);}for(let i=0;i<14;i++){let u=.28+((i*.137)% .48),v=.22+((i*.073+t*.000009)% .55);ctx.fillStyle=`rgba(255,218,153,${.18+.15*Math.sin(t*.002+i)})`;ctx.beginPath();ctx.arc(ox+u*bw,oy+v*bh,Math.max(1,bh*.0009),0,Math.PI*2);ctx.fill();}for(const o of objects){let a=ox+o.u*bw,b=oy+o.v*bh,r=Math.max(9,bh*.012);ctx.strokeStyle='rgba(244,213,146,.8)';ctx.lineWidth=Math.max(1,bh*.001);ctx.beginPath();ctx.arc(a,b,r*(1+.12*Math.sin(t*.004)),0,Math.PI*2);ctx.stroke();ctx.fillStyle='#ffe2a0';ctx.beginPath();ctx.arc(a,b,r*.17,0,Math.PI*2);ctx.fill();}ctx.restore();}
 function geometry(){let r=c.getBoundingClientRect(),d=Math.min(window.devicePixelRatio||1,3),nw=Math.max(1,Math.round(r.width*d)),nh=Math.max(1,Math.round(r.height*d));if(c.width!==nw||c.height!==nh){c.width=nw;c.height=nh;dirty=true}W=nw;H=nh;s=Math.max(W/(bg.naturalWidth||1672),H/(bg.naturalHeight||941))*z;return [(bg.naturalWidth||1672)*s,(bg.naturalHeight||941)*s]}
 function limit(bw,bh){ox=Math.min(0,Math.max(W-bw,ox));oy=Math.min(0,Math.max(H-bh,oy))}
 function point(e){let r=c.getBoundingClientRect();return [(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height]}
 function zoom(next,px=W/2,py=H/2){let [bw,bh]=geometry(),u=(px-ox)/bw,v=(py-oy)/bh;z=Math.max(1,Math.min(2.5,next));[bw,bh]=geometry();ox=px-u*bw;oy=py-v*bh;limit(bw,bh);dirty=true}
 let disposed=false;
 function dispose(){if(disposed)return;disposed=true;cancelAnimationFrame(raf);observer.disconnect();for(const img of [bg,liveIdle,liveWalk]){img.onload=null;img.onerror=null;img.removeAttribute('src');}c.width=1;c.height=1;}
 const observer=new MutationObserver(()=>{if(!host.isConnected)dispose();});observer.observe(document.body,{childList:true,subtree:true});
 for(const img of [bg,liveIdle,liveWalk])img.onerror=()=>{if(!disposed)loading.textContent='Не вдалося завантажити бібліотеку. Поверніться та спробуйте ще раз.';};
 function paint(t){if(disposed||!host.isConnected){dispose();return;}raf=requestAnimationFrame(paint);let dt=Math.min(.04,(t-prev)/1000||0);prev=t;if(document.hidden||modal)return;
 let manual=Math.hypot(...joy)>.08,a=manual?joy[0]:tx-x,b=manual?joy[1]:ty-y,n=Math.hypot(a,b),moving=false;
 if(n>.001){let speed=.16*dt*(manual?Math.min(n,1):1),step=manual?speed:Math.min(speed,n),oldX=x,oldY=y;[x,y]=clampPos(x+a/n*step,y+b/n*step);moving=Math.hypot(x-oldX,y-oldY)>.00001;if(moving){dir=(Math.round(Math.atan2(x-oldX,y-oldY)*4/Math.PI)+8)%8;walk+=dt/0.11;dirty=true}else if(!manual){tx=x;ty=y}if(manual){tx=x;ty=y}}
 if(pending&&Math.hypot(x-tx,y-ty)<.004)inspect(pending);
 let [bw,bh]=geometry();if(follow&&!pinch){let nx=W/2-x*bw,ny=H*.75-y*bh;ox+=(nx-ox)*Math.min(1,dt*12);oy+=(ny-oy)*Math.min(1,dt*12);dirty=true}limit(bw,bh);
 if(!bg.complete||!bg.naturalWidth||!liveIdle.naturalWidth||!liveWalk.naturalWidth)return; if(moving!==wasMoving){if(moving)walk=0;else idle=0;wasMoving=moving;} if(!moving)idle+=dt/0.28; dirty=true; if(!loading.hidden){loading.hidden=true;dirty=true}if(!dirty&&!moving&&host.dataset.moving!=='true')return;dirty=false;host.dataset.moving=String(moving);
 ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality="high";const sx=-ox/s,sy=-oy/s,sw=Math.min(bg.naturalWidth-sx,W/s),sh=Math.min(bg.naturalHeight-sy,H/s);if(sw>0&&sh>0)ctx.drawImage(bg,sx,sy,sw,sh,0,0,sw*s,sh*s);effects(t,bw,bh);let px=ox+x*bw,py=oy+y*bh,h=bh*(.10+.32*(y-.60)/.37),w=h*.8;ctx.fillStyle='rgba(0,0,0,.32)';ctx.beginPath();ctx.ellipse(px,py,w*.28,h*.035,0,0,Math.PI*2);ctx.fill();let k=Math.floor(moving?walk:idle)%8;ctx.drawImage(moving?liveWalk:liveIdle,k*448,dir*560,448,560,px-w/2,py-h,w,h);
 }
 const pointers=new Map();function startPinch(){let [a,b]=[...pointers.values()];pinch={dist:Math.max(1,Math.hypot(a[0]-b[0],a[1]-b[1])),z};drag=null}
 c.onpointerdown=e=>{e.preventDefault();c.setPointerCapture(e.pointerId);pointers.set(e.pointerId,point(e));if(pointers.size===2)startPinch();else if(pointers.size===1)drag={p:point(e),ox,oy,m:false}};
 c.onpointermove=e=>{if(!pointers.has(e.pointerId))return;let p=point(e);pointers.set(e.pointerId,p);if(pointers.size>=2&&pinch){let [a,b]=[...pointers.values()];zoom(pinch.z*Math.hypot(a[0]-b[0],a[1]-b[1])/pinch.dist,(a[0]+b[0])/2,(a[1]+b[1])/2);return}if(!drag)return;let a=p[0]-drag.p[0],b=p[1]-drag.p[1];if(Math.hypot(a,b)>8)drag.m=true;if(drag.m&&!follow){ox=drag.ox+a;oy=drag.oy+b;dirty=true}};
 function end(e,click){if(!pointers.has(e.pointerId))return;let wasPinch=!!pinch;pointers.delete(e.pointerId);if(click&&!wasPinch&&drag&&!drag.m){let p=point(e),[bw,bh]=geometry();let o=objects.map(o=>[o,Math.hypot(p[0]-ox-o.u*bw,p[1]-oy-o.v*bh)]).sort((a,b)=>a[1]-b[1]).find(a=>a[1]<Math.max(24,bh*.045))?.[0];if(o)approach(o);else{pending=null;[tx,ty]=clampPos((p[0]-ox)/bw,(p[1]-oy)/bh)}}if(pointers.size<2)pinch=null;drag=null}
 c.onpointerup=e=>end(e,true);c.onpointercancel=c.onlostpointercapture=e=>end(e,false);
 const pad=host.querySelector('.live-joystick'),stick=host.querySelector('.live-stick');function moveJoy(e){pending=null;let r=pad.getBoundingClientRect(),a=(e.clientX-r.left-r.width/2)/(r.width*.35),b=(e.clientY-r.top-r.height/2)/(r.height*.35),n=Math.max(1,Math.hypot(a,b));joy=[a/n,b/n];stick.style.transform=`translate(${joy[0]*29}px,${joy[1]*29}px)`;tx=x;ty=y}
 pad.onpointerdown=e=>{if(joyId!==null)return;e.preventDefault();joyId=e.pointerId;pad.setPointerCapture(e.pointerId);moveJoy(e)};pad.onpointermove=e=>{if(e.pointerId===joyId)moveJoy(e)};pad.onpointerup=pad.onpointercancel=pad.onlostpointercapture=e=>{if(e.pointerId!==joyId)return;joyId=null;joy=[0,0];tx=x;ty=y;stick.style.transform=''};
 const bind=(sel,fn)=>host.querySelector(sel).onclick=fn;bind('[data-camera]',e=>{follow=!follow;e.target.textContent='Камера: '+(follow?'слідування':'вільна');dirty=true});bind('[data-plus]',()=>zoom(z+.25));bind('[data-minus]',()=>zoom(z-.25));bind('[data-back]',renderAurelion);bind('[data-campus]',renderCampus);bind('[data-book]',()=>approach(objects[0]));bind('[data-secret]',()=>approach(objects[1]));bind('[data-profile]',renderProfile);bind('[data-lessons]',renderLessons);bind('[data-inventory]',renderInventory);bind('[data-quests]',renderQuests);
 raf=requestAnimationFrame(paint);
}
