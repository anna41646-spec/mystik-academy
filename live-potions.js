function mountLivePotions(content,choosePotion=false){
 const potionColorCache=new WeakMap();function potionColor(im){if(potionColorCache.has(im))return potionColorCache.get(im);if(!im.complete||!im.naturalWidth)return im;try{const a=document.createElement('canvas'),ratio=Math.min(1,2048/Math.max(im.naturalWidth,im.naturalHeight));a.width=Math.max(1,Math.round(im.naturalWidth*ratio));a.height=Math.max(1,Math.round(im.naturalHeight*ratio));const g=a.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0,a.width,a.height);const d=g.getImageData(0,0,a.width,a.height),p=d.data;for(let i=0;i<p.length;i+=4){if(!p[i+3])continue;let r=p[i],g=p[i+1],b=p[i+2],y=.213*r+.715*g+.072*b;r=y+.85*(r-y);g=y+.85*(g-y);b=y+.85*(b-y);p[i]=.97572*r+.03076*g+.00756*b;p[i+1]=.01396*r+.98744*g+.00672*b;p[i+2]=.01088*r+.02136*g+.96524*b;}g.putImageData(d,0,0);potionColorCache.set(im,a);return a;}catch(e){potionColorCache.set(im,im);return im;}}
 const [bg,liveIdle,overlay]=['./potions-room.png','./hero-idle-v0923.png','./potions-furniture.png'].map(src=>{const img=new Image();img.decoding='async';img.src=src;return img;});
 const drawWalk=createAcademyWalk(liveIdle);
 // Shared borders run through transparent gaps in the 1672 x 941 artwork.
 // Each pixel belongs to one station, including the wisps above the front pots.
 const leftGap=[[0,492],[338,492],[347,549],[385,553],[414,576],[432,562],[465,522],[493,505],[525,498],[685,490]];
 const rightGap=[[1040,497],[1240,509],[1275,525],[1308,566],[1340,555],[1390,545],[1445,536],[1672,534]];
 const pieces=[
  {mask:[...leftGap,[685,941],[0,941]],
   foot:[[200,648],[318,616],[624,719],[624,824],[514,882],[206,766]],depth:[[200,766],[514,882],[624,824]]},
  {mask:[...rightGap,[1672,941],[1040,941]],
   foot:[[1078,714],[1398,617],[1515,648],[1515,768],[1158,890],[1078,850]],depth:[[1078,850],[1158,890],[1515,768]]},
  {mask:[[0,0],[685,0],...leftGap.slice().reverse()],
   foot:[[350,465],[393,458],[465,438],[545,417],[643,401],[643,446],[555,472],[480,506],[415,564],[350,534]],depth:[[350,534],[415,564],[480,506],[555,472],[643,446]]},
  {mask:[[1040,0],[1672,0],...rightGap.slice().reverse()],
   foot:[[1118,398],[1200,415],[1265,438],[1310,459],[1432,472],[1432,524],[1310,554],[1260,494],[1200,463],[1118,442]],depth:[[1118,442],[1200,463],[1260,494],[1310,554],[1432,524]]},
  {mask:[[685,0],[1040,0],[1040,941],[685,941]],
   foot:[[740,550],[775,511],[962,511],[998,556],[974,594],[873,617],[775,598]],depth:[[740,550],[775,598],[873,617],[974,594],[998,556]]}
 ];

 const host=document.createElement('section');host.className='live-library';host.style.cssText='position:fixed;inset:0;width:100%;height:100%;height:100dvh;overflow:hidden;background:#080908';host.innerHTML=`<canvas aria-label="Інтерактивна кабінета"></canvas><div class="live-loading">Завантаження кабінети…</div><div class="live-tools"><strong>Зіллєваріння</strong><button data-camera>Камера: слідування</button><button data-minus>−</button><button data-plus>+</button><button data-back>← Авреліон</button></div><div class="live-joystick" aria-label="Джойстик"><div class="live-stick"></div></div><div class="live-actions"><button data-campus>Академія</button><button data-books>Книги</button><button data-profile>Герой</button><button data-lessons>Уроки</button><button data-inventory>Сумка</button><button data-quests>Завдання</button></div>`;content.append(host);
 host.style.touchAction="none"; host.style.zIndex="100";
 for(const name of ["gesturestart","gesturechange","gestureend"])host.addEventListener(name,e=>e.preventDefault(),{passive:false});
 host.addEventListener("touchmove",e=>{if(e.touches.length>1)e.preventDefault()},{passive:false});
 const ui=document.createElement("style");ui.textContent=`.live-library .live-tools{position:absolute!important;top:calc(env(safe-area-inset-top,0px) + 8px)!important;left:8px!important;right:8px!important;display:flex!important;flex-wrap:wrap!important;gap:4px!important;z-index:5!important}.live-library .live-tools button{font-size:clamp(11px,3vw,16px)!important;padding:7px!important}.live-library .live-actions{position:absolute!important;right:8px!important;bottom:calc(env(safe-area-inset-bottom,0px) + 12px)!important;max-width:65%!important;display:flex!important;flex-wrap:wrap!important;justify-content:flex-end!important;gap:4px!important;z-index:5!important}.live-library .live-actions button{font-size:clamp(11px,3vw,16px)!important;padding:7px!important}.live-library .live-joystick{position:absolute!important;left:12px!important;bottom:calc(env(safe-area-inset-bottom,0px) + 16px)!important;width:clamp(72px,22vw,110px)!important;height:clamp(72px,22vw,110px)!important;z-index:5!important;touch-action:none!important}`;host.append(ui);
 const c=host.querySelector('canvas');c.style.cssText='position:absolute;inset:0;width:100%;height:100%;touch-action:none';const ctx=c.getContext('2d'),loading=host.querySelector('.live-loading');
 function heroScale(groundY){const t=Math.max(0,Math.min(1,(groundY-.47)/.49));return .154+.080*t;}
 let x=260/1672,y=480/941,tx=x,ty=y,dir=0,follow=true,z=1,ox=0,oy=0,W=1,H=1,s=1,prev=0,walk=.25,idle=0,wasMoving=false,joy=[0,0],joyId=null,drag=null,pinch=null,raf=0,dirty=true;
 // Conservative walkable corridor, traced from the visible floor and inset from obstacles.
 // Footprint polygons in original image pixel coordinates (1648 x 928).
 const norm=p=>p.map(([a,b])=>[a/1648,b/928]);
 const floor=[[0,649],[154,568],[213,485],[253,442],[302,438],[357,430],[446,394],[609,354],[852,328],[1075,342],[1190,363],[1319,393],[1542,462],[1672,548],[1672,941],[0,941]].map(([x,y])=>[x/1672,y/941]);
 const obstacles=[...pieces.map(p=>p.foot),[[260,805],[294,791],[345,809],[343,848],[264,852]]].map(p=>p.map(([a,b])=>[a/1672,b/941]));
 function valid(a,b){return [[0,0],[-.010,0],[.010,0],[0,-.015],[0,.015]].every(([dx,dy])=>inside(a+dx,b+dy,floor)&&!obstacles.some(p=>inside(a+dx,b+dy,p)));}
 const professor=typeof createProfessorNPC==='function'?createProfessorNPC({host,valid,hero:()=>({x,y}),scale:heroScale,onLesson:action=>openCauldronLessons(false,action),onFocus:()=>{route=[];tx=x;ty=y;joy=[0,0];joyId=null;stick.style.transform=''},onGather:(a,b)=>navigate(a,b)}):null;
 let route=[],lookX=0,lookY=0,professorResult=null;
 const receiveResult=e=>{if(e.detail&&Number.isFinite(e.detail.score))professorResult=e.detail};window.addEventListener('ignarion-potion-result',receiveResult);
 function reportToProfessor(){if(professorResult){const result=professorResult;professorResult=null;professor?.feedback(result)}}
 function navigate(a,b){
 const nx=168,ny=94, nodes=[], index=(i,j)=>j*nx+i;
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)nodes.push({a:(i+.5)/nx,b:(j+.5)/ny,ok:valid((i+.5)/nx,(j+.5)/ny)});
 const nearest=(a,b)=>{let best=-1,d=Infinity;nodes.forEach((p,i)=>{if(p.ok){let q=Math.hypot((p.a-a)*1.777,p.b-b);if(q<d){d=q;best=i}}});return best};
 const start=nearest(x,y),goal=nearest(a,b);if(start<0||goal<0)return;
 const queue=[start],parent=new Int32Array(nodes.length).fill(-1);parent[start]=start;
 for(let k=0;k<queue.length;k++){let i=queue[k];if(i===goal)break;let col=i%nx,row=Math.floor(i/nx);for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){let u=col+dx,v=row+dy;if(u<0||v<0||u>=nx||v>=ny)continue;let j=index(u,v);if(parent[j]>=0||!nodes[j].ok)continue;if(dx&&dy&&(!nodes[index(col+dx,row)].ok||!nodes[index(col,row+dy)].ok))continue;parent[j]=i;queue.push(j)}}
 if(parent[goal]<0)return;route=[];for(let i=goal;i!==start;i=parent[i])route.unshift([nodes[i].a,nodes[i].b]);if(route.length){[tx,ty]=route.shift()}else{tx=x;ty=y}
 }
 function clampPos(a,b){const can=(a,b,px,py)=>valid(a,b)&&!professor?.blocks(a,b,px,py);let px=x,py=y;const n=Math.max(1,Math.ceil(Math.hypot(a-x,b-y)/.003)),dx=(a-x)/n,dy=(b-y)/n;for(let i=0;i<n;i++){if(can(px+dx,py+dy,px,py)){px+=dx;py+=dy;}else if(can(px+dx,py,px,py)){px+=dx;}else if(can(px,py+dy,px,py)){py+=dy;}else break;}return [px,py];}

 function inside(u,v,poly){let hit=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const [a,b]=poly[i],[c,d]=poly[j];if((b>v)!==(d>v)&&u<(c-a)*(v-b)/(d-b)+a)hit=!hit;}return hit;}
 let modal=null,pending=null,centered=false;function clearChoice(){}
 function geometry(){let r=c.getBoundingClientRect(),d=Math.min(window.devicePixelRatio||1,3),nw=Math.max(1,Math.round(r.width*d)),nh=Math.max(1,Math.round(r.height*d));if(c.width!==nw||c.height!==nh){c.width=nw;c.height=nh;dirty=true}W=nw;H=nh;s=Math.max(W/(bg.naturalWidth||1672),H/(bg.naturalHeight||941))*z;return [(bg.naturalWidth||1672)*s,(bg.naturalHeight||941)*s]}
 function limit(bw,bh){ox=bw<=W?(W-bw)/2:Math.min(0,Math.max(W-bw,ox));oy=bh<=H?(H-bh)/2:Math.min(0,Math.max(H-bh,oy))}
 function point(e){let r=c.getBoundingClientRect();return [(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height]}
 function zoom(next,px=W/2,py=H/2){let [bw,bh]=geometry(),u=(px-ox)/bw,v=(py-oy)/bh;z=Math.max(1,Math.min(1.65,next));[bw,bh]=geometry();ox=px-u*bw;oy=py-v*bh;limit(bw,bh);dirty=true}
 let disposed=false;
 function dispose(){if(disposed)return;disposed=true;window.removeEventListener('ignarion-potion-result',receiveResult);professor?.dispose();if(closeArtBook)closeArtBook();if(modal){if(modal.cleanup)modal.cleanup();else modal.remove();modal=null;}cancelAnimationFrame(raf);observer.disconnect();
 drawWalk.dispose?.();
 for(const img of [bg,liveIdle,overlay,tables,encyclopedia,bronze,copper,...Object.values(deskSprites).map(s=>s.img)]){
   const layer=potionColorCache.get(img);
   if(layer&&layer!==img)layer.width=layer.height=0;
   potionColorCache.delete(img);
   img.onload=null;img.onerror=null;img.removeAttribute('src');}c.width=1;c.height=1;releaseSteam();}
 const observer=new MutationObserver(()=>{if(!host.isConnected)dispose();});observer.observe(document.body,{childList:true,subtree:true});
 const roomImages=[[bg,'фон кабінету','./potions-room.png'],[liveIdle,'героїня','./hero-idle-v0923.png'],[overlay,'меблі кабінету','./potions-furniture.png']];
 const roomFailures=new Set();
 function roomStatus(){
   if(disposed)return;
   if(!roomFailures.size){loading.textContent='Завантаження кабінету…';return;}
   loading.hidden=false;
   loading.textContent='Не завантажено: '+[...roomFailures].join(', ')+'. ';
   const retry=document.createElement('button');retry.textContent='Повторити';retry.onclick=()=>{for(const [img,name,src] of roomImages){if(!roomFailures.has(name))continue;roomFailures.delete(name);img.src=src+'?retry='+Date.now();}roomStatus();};loading.append(retry);
 }
 for(const [img,name] of roomImages){
   img.onerror=()=>{roomFailures.add(name);roomStatus();};
   img.onload=()=>{roomFailures.delete(name);if(!loading.hidden)roomStatus();};
   if(img.complete&&!img.naturalWidth){roomFailures.add(name);}
 }
 if(roomFailures.size)roomStatus();
 const walkSpeed=.12305*1.07;
 let turnCandidate=-1,turnTime=0,walkHold=0;
 function face(dx,dy,dt){
   const angle=Math.atan2(dx,dy)*4/Math.PI;
   const candidate=(Math.round(angle)+8)%8;
   if(Math.abs((angle-dir+20)%8-4)<.67){turnTime=0;turnCandidate=-1;return;}
   if(candidate!==turnCandidate){turnCandidate=candidate;turnTime=0;}
   turnTime+=dt;
   if(!wasMoving||turnTime>=.052){dir=candidate;turnTime=0;}
 }
 function paint(t){if(disposed||!host.isConnected){dispose();return;}raf=requestAnimationFrame(paint);let dt=Math.min(.04,(t-prev)/1000||0);prev=t;if(document.hidden||(modal&&!trip))return;professor?.tick(dt);
 if(Math.hypot(x-tx,y-ty)<.002&&route.length){[tx,ty]=route.shift()}
 let manual=!professor?.conversing&&Math.hypot(...joy)>.08,a=manual?joy[0]*.5625:tx-x,b=manual?joy[1]:ty-y,n=Math.hypot(a*1.7778,b),moving=false;
 if(n>.001 && dt>0){
   const speed=(trip?walkSpeed*1.65:walkSpeed)*dt*(manual?Math.min(n,1):1);
   const step=manual?speed:Math.min(speed,n);
   const [u,v]=clampPos(x+a/n*step,y+b/n*step);
   const dx=(u-x)*1.7778,dy=v-y,travel=Math.hypot(dx,dy);
   // Ignore tiny sideways slips when pushing straight into a bench.
   if(travel>(manual?step*.14:1e-8)){
     x=u;y=v;
     // A blocked axis must not turn a steady joystick into alternating headings.
     face(manual?a*1.7778:dx,manual?b:dy,dt);
     walk+=travel*240/(heroScale(y)*(120+24*Math.sin(dir*Math.PI/4)**2));
     moving=true;dirty=true;
   }else if(!manual){tx=x;ty=y;route=[]}
   if(manual){tx=x;ty=y}
 }
 if(trip){
   const [a,b]=desks[trip.dest].stand
   if(!route.length&&Math.hypot(x*1672-a,y*941-b)<12){
     trip.wait+=dt
     if(trip.wait>.32){arrive();return}
   }else if(!route.length&&!moving){
     trip.wait+=dt
     if(trip.wait>.5){arrive(true);return}
   }
 }
 // Bridge a missed step at an obstacle without advancing the walk in place.
 walkHold=moving ? .075:Math.max(0,walkHold-dt);
 if(!moving&&manual&&walkHold>0)moving=true;
 if(!moving){turnTime=0;turnCandidate=-1;}
 let [bw,bh]=geometry();if(!centered&&bg.naturalWidth){ox=W/2-x*bw;oy=H*.56-y*bh;centered=true;}if((follow||professor?.conversing)&&!pinch){const talking=professor?.conversing,near=talking&&Math.hypot((professor.pos.x-x)*bw,(professor.pos.y-y)*bh)<W*.75,fx=near?(x+professor.pos.x)/2:x,fy=near?(y+professor.pos.y)/2:y;const ease=1-Math.exp(-dt/(talking ? .19 : .065));ox+=(W*.5-fx*bw-ox)*ease;oy+=(H*(talking ? .38 : .56)-fy*bh-oy)*ease;dirty=true}limit(bw,bh);if(professor?.conversing)professor.positionPanel((oy+y*bh)/H);
 if(!bg.complete||!bg.naturalWidth||!liveIdle.naturalWidth||!overlay.naturalWidth)return; if(moving!==wasMoving){if(!moving)idle=0;wasMoving=moving;} if(!moving)idle+=dt/0.30; dirty=true; if(!loading.hidden){loading.hidden=true;dirty=true}if(!dirty&&!moving&&host.dataset.moving!=='true')return;dirty=false;if(host.dataset.moving!==String(moving))host.dataset.moving=String(moving);
 ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality="high";ctx.fillStyle='#080908';ctx.fillRect(0,0,W,H);ctx.drawImage(potionColor(bg),ox,oy,bw,bh);animatedFurniture(t/1000);const drawHero=()=>{let px=ox+x*bw,py=oy+y*bh,h=bh*heroScale(y)*304/240,w=h*192/304;ctx.fillStyle='rgba(0,0,0,.48)';ctx.beginPath();ctx.ellipse(px,py,w*.215,h*.022,0,0,Math.PI*2);ctx.fill();
 if(moving){
   drawWalk(ctx,dir,walk,px,py,h/304);
 }else{
   const sx=Math.floor(idle)%12*192,sy=dir*304;
   const anchor=groundAnchor(liveIdle,sx,sy);
   ctx.drawImage(liveIdle,sx,sy,192,304,px-w/2,py-h*anchor/304,w,h);
 }
 };
 if(professor?.ready){const np=professor.pos,heroFirst=y<=np.y,far=heroFirst?{x,y}:np,near=heroFirst?np:{x,y};const layer=p=>near.y<depthAt(p,near.x)?2:far.y<depthAt(p,far.x)?1:0;const stage=i=>drawFurniture(false,bw,bh,p=>layer(p)===i);stage(0);if(heroFirst)drawHero();else professor.draw(ctx,ox,oy,bw,bh);stage(1);if(heroFirst)professor.draw(ctx,ox,oy,bw,bh);else drawHero();stage(2);}else{drawFurniture(false,bw,bh);drawHero();drawFurniture(true,bw,bh);}
 }
 const groundCache=new Map(),sample=document.createElement('canvas');sample.width=192;sample.height=304;const sg=sample.getContext('2d',{willReadFrequently:true});
 function groundAnchor(im,sx,sy){const key=im.src+':'+sx+':'+sy;if(groundCache.has(key))return groundCache.get(key);let bottom=278;try{sg.clearRect(0,0,192,304);sg.drawImage(im,sx,sy,192,304,0,0,192,304);const a=sg.getImageData(0,0,192,304).data;outer:for(let j=303;j>=200;j--){let count=0;for(let i=40;i<152;i++)if(a[(j*192+i)*4+3]>160&&++count>=4){bottom=j+1;break outer;}}}catch{}groundCache.set(key,bottom);return bottom;}
 function depthAt(p,u){const a=u*1672,pts=p.depth;for(let i=1;i<pts.length;i++){const [x0,y0]=pts[i-1],[x1,y1]=pts[i];if(a>=x0&&a<=x1)return (y0+(y1-y0)*(a-x0)/(x1-x0))/941;}return (a<pts[0][0]?pts[0][1]:pts[pts.length-1][1])/941;}

 // Animate only the existing translucent steam pixels, not the furniture.
 const steamRegions=[[392,338,62,69,0],[420,500,104,135,1.7],[1170,535,92,98,3.2],[790,150,145,176,4.6]];
 let steamBase=null,steamFrame=null,steamCtx=null,steamPatches=[],steamLast=-1,steamFailed=false;
 function releaseSteam(){
   for(const a of [steamBase,steamFrame])if(a)a.width=a.height=0;
   steamBase=steamFrame=steamCtx=null;steamPatches=[];
 }
 function animatedFurniture(t){
   if(steamFailed)return potionColor(overlay);
   if(steamFrame&&t-steamLast<1/30)return steamFrame;
   try{
     if(!steamFrame){
       steamBase=document.createElement('canvas');steamBase.width=1672;steamBase.height=941;
       const base=steamBase.getContext('2d',{willReadFrequently:true});base.drawImage(potionColor(overlay),0,0,1672,941);
       steamFrame=document.createElement('canvas');steamFrame.width=1672;steamFrame.height=941;steamCtx=steamFrame.getContext('2d');
       steamCtx.drawImage(steamBase,0,0);
       steamPatches=steamRegions.map(([x,y,w,h,phase])=>({x,y,w,h,phase,src:base.getImageData(x,y,w,h),dst:steamCtx.createImageData(w,h),sampleA:new Float32Array(4),sampleB:new Float32Array(4)}));
       // Source rows have been copied to ImageData. Discard the scratch canvas now.
       steamBase.width=steamBase.height=0;steamBase=null;
     }
     steamLast=t;
     const smooth=q=>{q=Math.max(0,Math.min(1,q));return q*q*(3-2*q);};
     const frac=q=>q-Math.floor(q);
     function sample(p,w,h,u,v,out){
       u=Math.max(0,Math.min(w-1,u));v=Math.max(0,Math.min(h-1,v));
       const x=Math.floor(u),y=Math.floor(v),fx=u-x,fy=v-y,x1=Math.min(w-1,x+1),y1=Math.min(h-1,y+1);
       const k0=(y*w+x)*4,k1=(y*w+x1)*4,k2=(y1*w+x)*4,k3=(y1*w+x1)*4;
       const a0=p[k0+3]*(1-fx)*(1-fy),a1=p[k1+3]*fx*(1-fy),a2=p[k2+3]*(1-fx)*fy,a3=p[k3+3]*fx*fy;
       out[3]=a0+a1+a2+a3;
       for(let c=0;c<3;c++)out[c]=p[k0+c]*a0+p[k1+c]*a1+p[k2+c]*a2+p[k3+c]*a3;
     }
     for(const {x,y,w,h,phase,src,dst,sampleA:sa,sampleB:sb} of steamPatches){
       const p=src.data,d=dst.data,cycle=3.8+phase*.14,pa=frac(t/cycle+phase*.17),pb=frac(pa+.5),wa=Math.sin(Math.PI*pa)**2,wb=1-wa;
       for(let j=0;j<h;j++){
         const q=1-j/(h-1),anchor=smooth(q/.25),top=smooth(j/Math.max(8,h*.17)),flow=anchor*top;
         const rise=Math.min(9,h*.09)*flow;
         const ax=flow*(2.5*Math.sin(t*1.35+j*.055+phase)+1.2*Math.sin(t*.8+j*.025+phase));
         const bx=flow*(2.5*Math.sin(t*1.35+j*.055+phase+Math.PI)+1.2*Math.sin(t*.8+j*.025+phase));
         const dissolve=1-.10*anchor*(.5+.5*Math.sin(t*1.6+j*.065+phase));
         for(let i=0;i<w;i++){
           const k=(j*w+i)*4,original=p[k+3],edge=smooth(Math.min(i,w-1-i)/8);
           const mix=anchor*edge*(1-smooth((original-180)/65));
           if(mix<.001){d[k]=p[k];d[k+1]=p[k+1];d[k+2]=p[k+2];d[k+3]=original;continue;}
           sample(p,w,h,i-ax*edge,j+rise*pa,sa);
           sample(p,w,h,i-bx*edge,j+rise*pb,sb);
           const fade=dissolve*(.82+.18*top),a=(sa[3]*wa+sb[3]*wb)*fade;
           const alpha=original*(1-mix)+a*mix;
           for(let c=0;c<3;c++)d[k+c]=alpha?(p[k+c]*original*(1-mix)+(sa[c]*wa+sb[c]*wb)*fade*mix)/alpha:0;
           d[k+3]=alpha;
         }
       }
       steamCtx.putImageData(dst,x,y);
     }
     return steamFrame;
   }catch(e){steamFailed=true;releaseSteam();console.warn('Steam fallback',e);return potionColor(overlay);}
 }

 // Table sprites use the same floor coordinates and depth ordering as the desks.
 const desks=[
  {src:[14,627,590,592],box:[196,486,434,395],stand:[662,708],ops:['cut','press'],title:'Нарізання й пресування'},
  {src:[655,627,587,581],box:[1072,489,449,396],stand:[1040,712],ops:['weigh','measure'],title:'Терези й мірна посудина'},
  {src:[34,83,556,480],box:[344,303,307,264],stand:[519,533],ops:['grind','sift'],title:'Ступка й сито'},
  {src:[665,10,553,554],box:[1110,237,329,319],stand:[1210,525],ops:['distil','filter','drop'],title:'Дистиляція й фільтрування'},
  {stand:[873,659],ops:['add','heat','stir','pour'],title:'Казан'}
 ];
 const tables=new Image();tables.onload=()=>dirty=true;tables.src='./lab/art/tables.png?v=0993'
 const encyclopedia=new Image()
 encyclopedia.onload=()=>dirty=true
 encyclopedia.src='./lab/art/encyclopedia.png'
 const bookShape=[[310,679],[319,671],[356,650],[369,653],[389,650],[428,671],[429,685],[385,713],[365,704],[309,693]]
 // Reuse the classroom artwork in world coordinates, including its animated steam.
 const smallPot=[[423,652],[430,641],[433,629],[450,619],[449,573],[457,546],[492,509],[517,519],[521,593],[495,621],[512,638],[522,643],[510,656],[500,660],[493,694],[484,714],[470,712],[464,699],[443,705],[429,700],[434,691],[423,678]]
 const flasks=[[491,655],[519,652],[535,680],[543,660],[541,643],[562,641],[564,666],[577,690],[570,716],[541,717],[526,728],[500,729],[490,715],[491,695],[503,671],[502,658]]
 const deskSprites={
   roundFlask:{src:'flask-round',rect:[359,579,65,71],decorative:true},
   conicalFlask:{src:'flask-conical',rect:[1454,600,57,62],decorative:true},
   tallFlask:{src:'flask-tall',rect:[1289,313,53,80],decorative:true},
   tubeRack:{src:'tube-rack',rect:[284,633,92,61],decorative:true},
   vials:{src:'vials',rect:[549,640,65,44],decorative:true},
   closed:{src:'closed-book',rect:[461,367,72,55]},
   recipes:{src:'recipes',rect:[1246,646,112,68]},
   stack:{src:'book-stack',rect:[1115,326,58,39]}
 }
 for(const sprite of Object.values(deskSprites)){
   sprite.img=new Image()
   sprite.img.onload=()=>dirty=true
   sprite.img.src='./lab/art/'+sprite.src+'.png'
 }
 const bookRight=[[1274,671],[1284,661],[1332,648],[1348,650],[1366,649],[1395,690],[1352,699],[1340,708],[1300,709]]
 function detail(shape,u,v,k,source=potionColor(overlay)){
   ctx.save();ctx.translate(u,v);ctx.scale(k,k);ctx.beginPath()
   for(const pt of shape)ctx.lineTo(...pt)
   ctx.closePath();ctx.clip();ctx.drawImage(source,0,0,1672,941);ctx.restore()
 }
 // Use the same placements for drawing and hit testing.
 const bluePot=[[1172,654],[1177,638],[1186,637],[1180,630],[1189,622],[1208,616],[1188,561],[1212,539],[1248,545],[1258,585],[1237,616],[1256,624],[1259,636],[1265,640],[1267,651],[1261,664],[1261,699],[1251,701],[1241,696],[1213,704],[1210,714],[1199,714],[1197,702],[1185,697],[1179,678],[1172,663]]
 const redBooks=[[236,635],[237,628],[262,616],[293,626],[294,634],[300,640],[300,650],[264,664],[236,651]]
 const deskDecor=[
   [[bluePot,-612,176,.70,'pot'],[flasks,1,122,.73,'roundFlask'],[flasks,245,245,.61,'vials'],[null,0,0,1,'tubeRack']],
   [[smallPot,768,137,.78,'pot'],[bookRight,21,32,.96,'recipes'],[flasks,1166,237,.59,'conicalFlask']],
   [[redBooks,257,-187,.9,'closed'],[bookShape,148,-51,.74,'book']],
   [[flasks,1041,16,.52,'tallFlask'],[redBooks,937,-144,.78,'stack']]
 ]
 function decorAt(u,v){
   if(!tables.naturalWidth)return
   for(const items of deskDecor){
     for(let i=items.length-1;i>=0;i--){
       const [shape,l,t,k,action]=items[i]
       if(!action)continue
       if(shape===smallPot&&copper.naturalWidth){
         if(inside(u*1672,v*941,copperOutline))return 'pot'
         continue
       }
       if(shape===bluePot&&bronze.naturalWidth){
         if(inside(u*1672,v*941,bronzeOutline))return "pot"
         continue
       }
       const sprite=deskSprites[action]
       if(sprite?.decorative)continue
       if(sprite?.img.naturalWidth){
         const [left,top,w,h]=sprite.rect
         if(u*1672>=left&&u*1672<=left+w&&v*941>=top&&v*941<=top+h)return action==='recipes'?'recipes':'book'
         continue
       }
       const a=(u*1672-l)/k,b=(v*941-t)/k
       if(action==='pot'&&b<615)continue
       if(inside(a,b,shape))return sprite&&action!=='recipes'?'book':action
     }
   }
 }
 const bronzeOutline=[[207,632],[218,630],[226,620],[244,617],[263,620],[270,630],[282,632],[282,647],[275,651],[269,675],[253,675],[250,683],[238,683],[235,675],[219,675],[213,651],[207,647]]
 const bronze=new Image()
 bronze.onload=()=>dirty=true
 bronze.src='./lab/art/bronze-pot.png'
 const copperOutline=[[1091,655],[1101,650],[1103,640],[1116,634],[1130,632],[1144,634],[1157,640],[1159,650],[1169,656],[1169,669],[1162,671],[1156,694],[1141,695],[1136,703],[1124,703],[1120,695],[1104,694],[1098,670],[1091,668]]
 const copper=new Image()
 copper.onload=()=>dirty=true
 copper.src='./lab/art/copper-pot.png'
 function potLayers(t,isCopper){
   ctx.save()
   ctx.shadowColor='#210f08a8';ctx.shadowBlur=4;ctx.shadowOffsetY=3
   if(isCopper)ctx.drawImage(copper,1086,631,88,72.35)
   else ctx.drawImage(bronze,207,615,75,68.54)
   ctx.restore()
   // The surface sits below the lip. Clip to the inner wall of each bowl.
   ctx.save()
   if(isCopper){ctx.translate(1130,647);ctx.scale(1.12,1.06)}
   else ctx.translate(244,633)
   ctx.beginPath();ctx.ellipse(0,0,22.7,11.8,0,0,2*Math.PI);ctx.clip()
   ctx.translate(0,4)
   const light=ctx.createRadialGradient(3*Math.sin(t),0,1,0,1,24)
   if(isCopper){light.addColorStop(0,'#f8ceff');light.addColorStop(.6,'#bd65ea');light.addColorStop(1,'#652a89')}
   else {light.addColorStop(0,'#acf3ff');light.addColorStop(.6,'#39a6dd');light.addColorStop(1,'#135070')}
   ctx.fillStyle=light
   ctx.beginPath();ctx.ellipse(0,0,23,11,0,0,2*Math.PI);ctx.fill()
   ctx.strokeStyle='#e3faff96';ctx.lineWidth=.8
   for(let i=0;i<3;i++){
     const phase=(t*.48+i/3)%1
     ctx.globalAlpha=Math.sin(phase*Math.PI)
     ctx.beginPath();ctx.ellipse((i-1)*6,-1,1+phase*12,.5+phase*5,0,0,2*Math.PI);ctx.stroke()
   }
   ctx.restore()
   // Only the moving vapor from the original furniture layer sits above the new surface.
   if(isCopper)detail([[437,623],[444,575],[455,541],[490,505],[519,516],[523,592],[501,623]],763,165,.78,steamFrame||potionColor(overlay))
   else detail([[1187,619],[1187,560],[1206,537],[1251,541],[1258,589],[1240,619]],-609,202,.70,steamFrame||potionColor(overlay))
 }
 function drawDesks(front,bw,bh,filter=null){
   ctx.save();ctx.translate(ox,oy);ctx.scale(bw/1672,bh/941)
   for(const i of [2,3,0,1]){
     if(filter?!filter(pieces[i]):(y<depthAt(pieces[i],x))!==front)continue
     const {src,box}=desks[i]
     ctx.save()
     ctx.shadowColor=trip?.dest===i?'#ffd27a':'#140e09ac'
     ctx.shadowBlur=trip?.dest===i?28:8
     ctx.shadowOffsetY=4
     ctx.drawImage(potionColor(tables),...src,...box)
     ctx.restore()
     for(const [shape,l,t,k,action] of deskDecor[i]){
       const sprite=deskSprites[action]
       if(sprite?.img.naturalWidth){
         ctx.save()
         ctx.shadowColor='#210f08a8';ctx.shadowBlur=4;ctx.shadowOffsetY=3
         ctx.drawImage(sprite.img,...sprite.rect)
         ctx.restore()
         continue
       }
       if((shape===bluePot&&bronze.naturalWidth)||(shape===smallPot&&copper.naturalWidth)){
         potLayers(performance.now()/1000,shape===smallPot)
         continue
       }
       if(shape)detail(shape,l,t,k,action==='pot'?steamFrame||potionColor(overlay):potionColor(overlay))
     }
     if(i===0){
       // Keep the original open encyclopedia on its own small reading stand.
       const furniture=potionColor(overlay)
       ctx.save();ctx.beginPath()
       for(const [a,b] of [[253,751],[266,735],[300,729],[328,734],[340,747],[335,774],[350,828],[335,840],[314,800],[311,854],[292,854],[287,800],[268,839],[255,832],[261,775]])ctx.lineTo(a,b)
       ctx.closePath();ctx.clip();ctx.drawImage(furniture,0,0,1672,941);ctx.restore()
       if(encyclopedia.naturalWidth){
         ctx.save()
         ctx.shadowColor='#210f08a8';ctx.shadowBlur=4;ctx.shadowOffsetY=3
         ctx.drawImage(encyclopedia,235,713,126,76)
         ctx.restore()
       }else detail(bookShape,-72,67,1,furniture)
     }
   }
   ctx.restore()
 }
 function deskAt(u,v){
   const a=u*1672,b=v*941
   for(const i of [0,1,2,3]){
     const {box:[l,t,w,h],src}=desks[i]
     if(a<l||a>l+w||b<t||b>t+h)continue
     if(!tables.naturalWidth)return i
     if(!desks[i].alpha){
       const sample=document.createElement('canvas');sample.width=w;sample.height=h
       const g=sample.getContext('2d');g.drawImage(tables,...src,0,0,w,h)
       desks[i].alpha=g.getImageData(0,0,w,h).data
     }
     if(desks[i].alpha[4*(Math.floor(b-t)*w+Math.floor(a-l))+3]>28)return i
   }
   return -1
 }
 let trip=null
 const pathPanel=document.createElement('div')
 pathPanel.style.cssText='position:absolute;inset:0;z-index:100;touch-action:none;text-align:center;padding:calc(env(safe-area-inset-top,0px) + 56px) 12px 0'
 pathPanel.hidden=true;host.append(pathPanel)
 const badge=document.createElement('button')
 badge.style.cssText='font:16px Georgia;color:#ffe4a6;background:#142b25f5;border:1px solid #bc9553;border-radius:16px;padding:10px 18px;white-space:normal;max-width:95%'
 badge.setAttribute('aria-label','Перейти до столу одразу')
 pathPanel.append(badge)
 badge.onclick=()=>arrive(true)
 function arrive(skip=false){
   if(!trip||disposed)return
   const {dest,show}=trip
   const [a,b]=desks[dest].stand
   if(skip){x=a/1672;y=b/941}
   route=[];tx=x;ty=y
   dir=[7,1,4,4,4][dest];walkHold=0;trip=null
   pathPanel.hidden=true;dirty=true
   if(modal)modal.hidden=false
   show()
 }
 function travel(dest,label,show){
   const [a,b]=desks[dest].stand
   if(Math.hypot(x*1672-a,y*941-b)<22){show();return}
   route=[];tx=x;ty=y;joy=[0,0];joyId=null;stick.style.transform=''
   pointers.clear();drag=pinch=null
   follow=true;host.querySelector('[data-camera]').textContent='Камера: слідування'
   trip={dest,show,wait:0}
   if(modal)modal.hidden=true
   badge.textContent=label+'  ·  Пропустити шлях'
   pathPanel.hidden=false
   navigate(a/1672,b/941)
 }
 function visit(op,component,show){
   const dest=desks.findIndex(d=>d.ops.includes(op))
   if(dest<0){show();return}
   travel(dest,(dest===4?'До казана':Course.tools[op])+(component?' · '+component:''),show)
 }
 function openTable(i){
   if(modal||trip||disposed)return
   const d=desks[i]
   travel(i,d.title,()=>{
     modal=openAlchemy({backLabel:'До кабінету',desk:{title:d.title,ops:d.ops},onClose:()=>{modal=null;dirty=true}})
   })
 }

 function drawFurniture(front,bw,bh,filter=null){
 // Compare the feet with the local front edge. Clip once per pass.
 ctx.save();
 ctx.beginPath();
 for(const p of (tables.naturalWidth?[pieces[4]]:pieces)){
   if(filter?!filter(p):(y<depthAt(p,x))!==front)continue;
   const pts=p.mask;
   ctx.moveTo(ox+pts[0][0]/1672*bw,oy+pts[0][1]/941*bh);
   for(let i=1;i<pts.length;i++)ctx.lineTo(ox+pts[i][0]/1672*bw,oy+pts[i][1]/941*bh);
   ctx.closePath();
 }
 ctx.clip();
 ctx.drawImage(steamFrame||potionColor(overlay),ox,oy,bw,bh);
 ctx.restore();
 if(tables.naturalWidth)drawDesks(front,bw,bh,filter);
 }
 const pointers=new Map();function startPinch(){let [a,b]=[...pointers.values()];route=[];tx=x;ty=y;pinch={dist:Math.max(1,Math.hypot(a[0]-b[0],a[1]-b[1])),z};drag=null}
 c.onpointerdown=e=>{e.preventDefault();c.setPointerCapture(e.pointerId);pointers.set(e.pointerId,point(e));if(pointers.size===2)startPinch();else if(pointers.size===1)drag={p:point(e),ox,oy,m:false}};
 c.onpointermove=e=>{if(!pointers.has(e.pointerId))return;let p=point(e);pointers.set(e.pointerId,p);if(pointers.size>=2&&pinch){let [a,b]=[...pointers.values()];zoom(pinch.z*Math.hypot(a[0]-b[0],a[1]-b[1])/pinch.dist,(a[0]+b[0])/2,(a[1]+b[1])/2);return}if(!drag)return;let a=p[0]-drag.p[0],b=p[1]-drag.p[1];if(Math.hypot(a,b)>8)drag.m=true;if(drag.m){let [bw,bh]=geometry();if(!follow){ox=drag.ox+a;oy=drag.oy+b;dirty=true}else if(!drag.last||Math.hypot(p[0]-drag.last[0],p[1]-drag.last[1])>W*.035){drag.last=p;clearChoice();pending=null;navigate((p[0]-ox)/bw,(p[1]-oy)/bh)}}};
 function end(e,click){if(!pointers.has(e.pointerId))return;let wasPinch=!!pinch;pointers.delete(e.pointerId);if(click&&!wasPinch&&drag&&!drag.m){let p=point(e),[bw,bh]=geometry();let u=(p[0]-ox)/bw,v=(p[1]-oy)/bh;if(professor?.hit(u,v)&&!modal&&!trip){route=[];tx=x;ty=y;professor.talk();drag=null;if(pointers.size<2)pinch=null;return;}const bookOutline=(tables.naturalWidth?[[227,715],[368,715],[368,793],[227,793]]:[[310,672],[365,644],[425,660],[432,691],[386,715],[310,694]]).map(([a,b])=>[a/1672,b/941]);const desk=deskAt(u,v),action=decorAt(u,v);if(action==='recipes'){
   route=[];tx=x;ty=y
   modal=openAlchemy({backLabel:'До кабінету',recipeBook:true,visit,onClose:()=>{modal=null;dirty=true;reportToProfessor()}})
   if(modal?.academy)modal.academy.instructor=professor?.art
 }else if(inside(u,v,bookOutline)||action==='book'){route=[];tx=x;ty=y;openIngredientBook();}else if(action==='pot'||inside(u,v,[[760,340],[980,340],[1010,520],[970,560],[765,560],[725,480]].map(([a,b])=>[a/1672,b/941]))){openCauldronLessons();}else if(desk>=0)openTable(desk);else navigate(u,v)}if(pointers.size<2)pinch=null;drag=null}
 c.onpointerup=e=>end(e,true);c.onpointercancel=c.onlostpointercapture=e=>end(e,false);
 const pad=host.querySelector('.live-joystick'),stick=host.querySelector('.live-stick');function moveJoy(e){route=[];clearChoice();pending=null;let r=pad.getBoundingClientRect(),a=(e.clientX-r.left-r.width/2)/(r.width*.35),b=(e.clientY-r.top-r.height/2)/(r.height*.35),n=Math.max(1,Math.hypot(a,b));joy=[a/n,b/n];stick.style.transform=`translate(${joy[0]*29}px,${joy[1]*29}px)`;tx=x;ty=y}
 pad.onpointerdown=e=>{if(joyId!==null)return;e.preventDefault();joyId=e.pointerId;pad.setPointerCapture(e.pointerId);moveJoy(e)};pad.onpointermove=e=>{if(e.pointerId===joyId)moveJoy(e)};pad.onpointerup=pad.onpointercancel=pad.onlostpointercapture=e=>{if(e.pointerId!==joyId)return;joyId=null;joy=[0,0];tx=x;ty=y;stick.style.transform=''};

 const ingredientEntries=[["Вербена","Verbena officinalis","Захисна трава","Звичайна","Тонкі стебла з дрібними бузковими квітами.","Захищає від вампіричних чар і зміцнює охоронні печаті.","Обереги та захисні еліксири.","У гербарії академії вербена належить до основних захисних рослин.","verbena"],["Вовкобій","Aconitum napellus","Отруйна магічна рослина","Рідкісний","Сині й фіолетові квітки у формі шоломів, розсічені листки.","Стримує неконтрольоване перетворення перевертнів.","Захисні формули старших курсів.","Надзвичайно отруйний. Зберігається під замком; учням заборонено самостійно працювати з ним.","aconite"],["Безоар","Bezoar","Алхімічний компонент тваринного походження","Рідкісний","Округле щільне утворення з травного тракту деяких тварин.","Нейтралізує певні магічні отрути та нестійкі алхімічні домішки.","Антидоти та очисні еліксири.","Застосування визначає цілитель академії: не всі отрути піддаються його силі.","stone"],["Полин","Artemisia absinthium","Очисна трава","Звичайний","Сріблясто-зелені розсічені листки.","Розсіює небажані магічні впливи та зміцнює охоронні чари.","Очисні та захисні формули.","Зразки зберігають у гербарії кафедри зіллєваріння.","wormwood"],["Лаванда","Lavandula angustifolia","Ароматична трава","Звичайна","Вузькі листки й ароматні фіолетові колоски.","Дарує спокій і рівновагу магічній енергії.","Еліксири спокою та сновидінь.","Улюблена рослина навчального саду.","lavender"],["Шавлія","Salvia officinalis","Трава ясності","Звичайна","Оксамитові сіро-зелені листки.","Допомагає зосередити магічну енергію та очищує ауру.","Еліксири ясності.","Першокурсники вивчають її в гербарії.","sage"],["Часник","Allium sativum","Захисна цибулинна рослина","Звичайний","Світла цибулина з окремими зубчиками.","Оберігає оселі від вампірів.","Побутові обереги.","Стародавні хранителі садів вирощували часник біля брам.","garlic"],["Срібний пил","Argentum","Захисний металевий порошок","Незвичайний","Дрібні сріблясті частинки.","Посилює охоронні чари проти неконтрольованих перетворень.","Захисні печаті та амулети.","Призначений для оздоблення магічних печатей, а не для вживання.","silver"],["Пелюстки сонцелілеї","Solalilia","Світлоносна квітка","Незвичайні","Золоті пелюстки з теплим світінням.","Накопичують магію денного світла.","Еліксири сяйва та бадьорості.","Росте в оранжереї Ignarion.","lily"],["Ягоди місячниці","Lunabacca","Місячна ягідна рослина","Незвичайні","Блакитно-бузкові ягоди з перламутровим нальотом.","Дарують ясність і магічну рівновагу.","Еліксири концентрації.","Дозрівають у затіненому саду академії.","berry"],["Люмініт","Luminite","Світлоносний кристал","Незвичайний","Прозорі медово-золоті грані.","Стабілізує світлову магію.","Світні еліксири та амулети.","Зразки зберігаються в колекції мінералів.","crystal"],["Срібний туман","Nebula argentea","Повітряна есенція","Рідкісний","Сріблястий серпанок у скляній колбі.","Поєднує повітряні магічні компоненти.","Еліксири легкості.","Під час зберігання колба тихо мерехтить.","mist"]];
 const ingredientHarvest={"verbena":["Сонячні клумби та узлісся біля Академії.","Літо, на світанку після висихання роси.","Садівник дозволяє збирати лише квітучі верхівки, залишаючи корені недоторканими."],"aconite":["Закрита колекція отруйних рослин кафедри травознавства.","Літній період цвітіння. Огляд за розкладом кафедри.","Самостійний збір заборонено. Опечатані зразки видає виключно викладач."],"wormwood":["Сухий трав'яний сад біля західної брами.","Середина літа, сухий ранок.","Збирають дозволені пагони під наглядом садівника, не вириваючи рослину."],"lavender":["Сонячні тераси оранжереї.","Початок літа, сухий ранок під час цвітіння.","Обережно відокремлюють квіткові стебла з позначених грядок, зберігаючи кущ."],"sage":["Теплі грядки кафедри травознавства.","Кінець весни та літо, після висихання роси.","Збирають окремі зрілі листки, залишаючи молоді пагони для росту."],"garlic":["Городи біля господарського крила Академії.","Кінець літа, коли листя починає жовтіти.","Садівник викопує дозрілі цибулини з навчальної грядки та видає їх учням."],"lily":["Сонячна зала оранжереї, біля східних вікон.","Літо, перша година після сходу сонця.","Збирають лише пелюстки, які квітка добровільно скинула після світанкового сяйва."],"berry":["Затінений сад Академії під старими деревами.","Кінець літа, у ніч повного місяця.","Стиглі ягоди впізнають за сріблястим переливом; торкаються гілки збиральним заклинанням, не ламаючи її."]};
 function harvestNotes(type){const h=ingredientHarvest[type];return h?'<div style="border-top:1px solid #b69a73;margin-top:12px;padding-top:7px"><h3 style="font-size:1.15em;margin:3px 0 7px;color:#604329">Збирання та місце зростання</h3><p><b>Де:</b> '+h[0]+'</p><p><b>Коли:</b> '+h[1]+'</p><p><b>Як:</b> '+h[2]+'</p></div>':'';}
 Object.assign(ingredientHarvest,{"stone":["Сховище кафедри цілительства.","Після перевірки походження й магічного відгуку.","Видає цілитель з академічної колекції; тваринам не завдають шкоди."],"silver":["Майстерня охоронних печатей.","За розкладом видачі матеріалів.","Видається майстром у запечатаній посудині."],"crystal":["Кришталеві печери; навчальні зразки в мінералогічній колекції.","Під час дозволеної експедиції.","Збирають природно відокремлені кристали з викладачем."],"mist":["Долина Туманів.","Перед світанком у прохолодну безвітряну погоду.","Застосовують академічне закляття збирання туману й зачаровану колбу."]});
 const ingredientDetails={"verbena":["Світло й природа","Початкова","Після теплого літнього дощу на світанку — посилення захисної сили; у полудень — звичайна сила. Фази місяця істотно не впливають. Після заморозків сила слабшає.","Вербена списоподібна має довші щільні суцвіття. Під час занять порівнюйте лише підписані гербарні зразки.","Свіжі зразки — 3 доби; висушені — до 12 місяців у темній баночці. Зникнення сріблястого відблиску свідчить про втрату чарівної сили.","У 1274 році травниця Еліанора Вельмонт описала захист від чар навіювання. Її семирічні дослідження стали основою кафедральної теорії охоронних печатей.","«Не кожна рослина, що тягнеться до сонця, здатна зберігати його світло. Вербена ж несе його крізь найтемнішу ніч».","Магістр Аделіус, «Таємниці світанкових трав», 864 рік.","Зразки біля старого мосту світяться ще до сходу сонця. Чи не пов'язано це з каменем під аркою? Повернутися після дощу."],"aconite":["Місяць і земля","Лише викладач","Під час повного місяця магічна активність зростає; зразки перебувають під посиленим охоронним закляттям. Учням доступні тільки демонстрації.","Не визначати за зовнішністю та не торкатися невідомих рослин. Порівняння з іншими видами проводять за підписаними ілюстраціями кафедри.","У запечатаному сховищі отруйних зразків. Термін придатності визначає викладач за станом захисної печаті.","У 1318 році алхімік Севарен Морель встановив зв'язок між місячним циклом та змінами магічної активності вовкобою. Після цього кафедра запровадила суворі правила доступу.","«Місяць змінює не лише подобу істот, а й невидиму силу рослин. Розумний дослідник знає межі власної майстерності».","Севарен Морель, «Про місячні перетворення», 1318 рік.","На старому каталожному аркуші є позначка про відсутній зразок № XVII. Запитати хранителя колекції."],"stone":["Земля","Лише цілитель","Сезони та фази місяця не змінюють силу безоару; справжність зразка перевіряє кафедра.","Звичайні округлі камені можуть нагадувати безоар. Ідентифікацію проводить цілитель за походженням і магічним відгуком.","Окрема суха опечатана скринька. Термін дії визначається перевіркою магічного відгуку.","У 1186 році цілителька Мірена Даль записала випадок нейтралізації зачарованої домішки за допомогою безоару. Її праця встановила межі його застосування.","«Жоден камінь не є відповіддю на всі отрути; мудрість цілителя починається з розпізнавання їхньої природи».","Мірена Даль, «Записки цілителя», 1186 рік.",""],"wormwood":["Земля й повітря","Початкова під наглядом","У сухі літні ранки охоронний відгук найсильніший. Після тривалих дощів він слабшає; місяць істотно не впливає.","Сріблясті розсічені листки відрізняються від широких листків шавлії. Для визначення використовуйте кафедральні зразки.","У підписаному гербарному пакеті, окремо від ароматичних трав; до одного навчального року за умови збереження магічного відгуку.","У 1209 році алхімік Орвен Таль описав здатність полину розсіювати залишкові охоронні чари в старих майстернях.","«Не сила гіркоти, а чистота наміру визначає дію охоронної трави».","Орвен Таль, «Про трави порогів», 1209 рік.",""],"lavender":["Повітря","Початкова","Сухий теплий ранок посилює чарівний аромат; дощ тимчасово послаблює його. Фази місяця не визначальні.","Від шавлії відрізняється вузькими листками й довгими фіолетовими колосками. Звіряйтеся з гербарієм.","Сухі навчальні зразки — до року у закритій баночці. Коли зникає магічний аромат, зразок оновлюють.","У 1421 році майстриня Ліора Вейл описала рівномірність магічного дихання біля лавандових грядок. Так виникли перші вправи зосередження в саду Академії.","«Там, де думки розлітаються, тиша саду збирає їх докупи».","Ліора Вейл, «Сад спокійного розуму», 1421 рік.","На полях старого щоденника Ліори є план лаванди біля фонтану. Можливо, він досі зберігається у саду."],"sage":["Природа й повітря","Початкова","М'яка сонячна погода підтримує силу ясності; після сильного вітру вона тимчасово слабшає.","Шавлія має широкі оксамитові листки, на відміну від вузького листя лаванди. Оглядати підписані зразки.","У сухій гербарній скриньці до наступного сезону збору. Тьмяний магічний відгук означає, що зразок слід замінити.","У 1392 році магістр Терен Астель уклав перший каталог трав ясності для учнів початкового курсу; шавлія була першою в переліку.","«Ясність приходить до того, хто вчиться слухати, а не лише промовляти закляття».","Терен Астель, «Перші уроки ясності», 1392 рік.",""],"garlic":["Земля й світло","Початкова","Зрілий навчальний зразок зберігає охоронний відгук незалежно від фази місяця. Вологість шкодить його тривалості.","У навчальній колекції часник відрізняють за будовою цибулини та характерними зубчиками. Невідомі дикі цибулини не збирати.","У сухій провітрюваній шафі; до наступного сезону за умови цілісності та магічного відгуку.","У 1108 році хранителька воріт Арделія Рун внесла часник до реєстру традиційних оберегів поселень довкола Академії.","«Найпростіший оберіг часом служить довше за найскладніше закляття».","Арделія Рун, «Хроніка охоронних звичаїв», 1108 рік.",""],"silver":["Метал і місяць","Лише майстер","Місячне світло посилює відгук охоронних печатей; зберігати порошок у закритій посудині.","Від інших металевих порошків відрізняється відгуком на кафедральну печать. Не перевіряти невідомі речовини самостійно.","У герметичній підписаній посудині; не змішувати з харчовими запасами. Стан перевіряє майстер.","У 1361 році майстер Равен Дор встановив, що срібні охоронні печаті зберігають стійкість під час місячних перетворень.","«Срібло пам'ятає світло місяця, проте його силу спрямовує рука майстра».","Равен Дор, «Мистецтво охоронних печатей», 1361 рік.",""],"lily":["Світло й природа","Початкова","На світанку після ясної ночі пелюстки сяють найсильніше; хмарність уповільнює накопичення світла. Повний місяць не посилює сяйво.","Звичайні жовті лілії не випускають золотого відблиску у відповідь на навчальну печать світла.","У світлозахисній скриньці — до 7 діб; у зачарованому гербарії — до 6 місяців. Згасання золотої прожилки означає втрату сили.","У 1512 році дослідниця Аурелія Соль привезла перші зразки сонцелілеї до східної оранжереї Академії.","«Квітка віддає світло лише тоді, коли сама готова розлучитися з ним».","Аурелія Соль, «Рослини першого світла», 1512 рік.","У старому плані оранжереї позначено східне вікно, якого немає на сучасній карті."],"berry":["Місяць і вода","Середня","Повний місяць надає ягодам сріблястого відблиску; після хмарної ночі магічний відгук слабший. Ранкове сонце поступово гасить силу.","Від інших ягід відрізняється срібною прожилкою, видимою тільки під навчальною місячною печаттю.","У зачарованій прохолодній скриньці до 5 діб. Втрата перламутрового блиску свідчить про згасання сили.","У 1498 році мандрівник Неріан Лун знайшов місячницю під кронами старого саду під час спостережень за нічним світінням.","«Не кожен плід дозріває під сонцем. Деякі чекають, доки світ засне».","Неріан Лун, «Нічний гербарій», 1498 рік.","На одній карті Неріана позначено дерево з подвійним стовбуром. Пошукати його в саду."],"crystal":["Світло й земля","Середня","На світанку кристал відгукується теплим внутрішнім світінням; тривала тінь поступово послаблює накопичену енергію.","Звичайний золотавий кварц не відповідає на світлову печать Академії.","У м'якій підкладці мінералогічної скриньки. Термін зберігання необмежений, якщо грані цілі.","У 1463 році експедиція геоманта Едріна Кальса описала перші зразки люмініту в Кришталевих печерах.","«Світло, ув'язнене в камені, не згасає; воно чекає, доки його покличуть».","Едрін Кальс, «Підземні скарби світла», 1463 рік.","У каталозі згадано кристал, що світився зеленим замість золотого. Місце знахідки стерте."],"mist":["Повітря й вода","Висока","Найчистіша есенція утворюється у прохолодному тумані перед світанком; сильний вітер розсіює її.","На відміну від звичайного конденсату срібний туман повільно рухається в замкненій колбі без зовнішнього поштовху.","У зачарованій герметичній колбі до 30 діб. Нерухомий прозорий осад означає втрату чарівної сили.","У 1540 році алхімік Селестін Вір винайшов печать, що дозволила утримувати срібний туман у колекційних колбах.","«Туман не слід наздоганяти: він сам входить у посудину, коли повітря стає тихим».","Селестін Вір, «Есенції ранкових туманів», 1540 рік.",""]};
 function ingredientArt(type){
 const leaf=(x,y,a,col='#7d9061',rx=13,ry=30)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" transform="rotate('+a+' '+x+' '+y+')" fill="'+col+'" stroke="#526245" stroke-width="1"/>';
 let body='';
 if(['verbena','aconite','wormwood','lavender','sage'].includes(type)){
  const col={verbena:'#a797bf',aconite:'#565c9e',wormwood:'#a3aa8e',lavender:'#8270a8',sage:'#8f9c79'}[type];
  for(let n=0;n<3;n++){let x=96+n*34,top=24+(n===1?0:20);body+='<path d="M130 213 Q'+x+' 135 '+x+' '+top+'" fill="none" stroke="#647650" stroke-width="3"/>';
   for(let j=0;j<4;j++){let y=175-j*25,xx=130+(x-130)*(213-y)/190;body+=leaf(xx-12,y,-52,type==='wormwood'?'#aab39c':'#81936e',type==='sage'?15:7,type==='sage'?25:19)+leaf(xx+12,y,52,type==='wormwood'?'#aab39c':'#81936e',type==='sage'?15:7,type==='sage'?25:19);}
   if(type!=='sage'&&type!=='wormwood')for(let j=0;j<7;j++){let y=top+j*8,xx=x+(j%2?7:-7);body+=type==='aconite'?'<path d="M'+(xx-9)+' '+(y+6)+' Q'+(xx-12)+' '+(y-10)+' '+xx+' '+(y-10)+' Q'+(xx+12)+' '+(y-10)+' '+(xx+10)+' '+(y+7)+' L'+xx+' '+(y+3)+'Z" fill="'+col+'" stroke="#49496e"/>':'<ellipse cx="'+xx+'" cy="'+y+'" rx="'+(type==='verbena'?5:4)+'" ry="5" fill="'+col+'" stroke="#776a92" stroke-width=".6"/>';}
  }
 }else if(type==='stone'){body='<ellipse cx="130" cy="158" rx="72" ry="49" fill="#806b50" stroke="#503e2b" stroke-width="2"/><ellipse cx="115" cy="145" rx="48" ry="28" fill="#b5a283" opacity=".7"/>';for(let i=0;i<30;i++){let x=73+(i*37)%109,y=124+(i*19)%62;body+='<path d="M'+x+' '+y+'l9 -3" stroke="#65553e" opacity=".55"/>';}}
 else if(type==='garlic'){for(let i=0;i<5;i++){let x=78+i*25;body+='<path d="M130 58 Q'+(x-30)+' 108 '+(x-14)+' 165 Q'+x+' 197 '+(x+20)+' 168 Q'+(x+34)+' 113 130 58Z" fill="'+(i%2?'#e6d9bb':'#f3e7d0')+'" stroke="#a49a7e" stroke-width="1.5"/>';}body+='<path d="M130 62l-8 -32 18 2 -3 32" fill="#b2a378"/>';}
 else if(type==='silver'){body='<path d="M65 127 Q130 108 195 127 L180 180 Q130 202 80 180Z" fill="#9aa5a6" stroke="#647278" stroke-width="2"/><ellipse cx="130" cy="127" rx="65" ry="19" fill="#d0d5d0" stroke="#758184"/>';for(let i=0;i<52;i++){let x=77+(i*37)%106,y=119+(i*13)%16;body+='<circle cx="'+x+'" cy="'+y+'" r="1.4" fill="'+(i%2?'#fff':'#82918e')+'"/>';}}
 else if(type==='lily'){body='<path d="M130 210Q100 135 130 87" stroke="#687e4c" stroke-width="5" fill="none"/>'+leaf(109,166,-52,'#829c58',12,32)+leaf(148,185,52,'#829c58',12,30);for(let i=0;i<6;i++)body+='<path d="M130 89 Q78 59 130 20 Q182 59 130 89" transform="rotate('+(i*60)+' 130 89)" fill="#dcae4b" stroke="#a97934" stroke-width="1.3"/>';body+='<circle cx="130" cy="89" r="13" fill="#ac7d3b"/>';}
 else if(type==='berry'){body='<path d="M130 38Q104 99 131 186M130 75L85 101M130 86L175 111" fill="none" stroke="#677952" stroke-width="3"/>'+leaf(96,56,-48)+leaf(164,63,48);for(let i=0;i<8;i++){let x=85+(i*41)%92,y=101+(i*29)%82;body+='<circle cx="'+x+'" cy="'+y+'" r="17" fill="#777da9" stroke="#4d557e"/><ellipse cx="'+(x-5)+'" cy="'+(y-6)+'" rx="5" ry="4" fill="#b5c3dd"/>';}}
 else if(type==='crystal'){for(let i=0;i<3;i++){let x=75+i*45,y=33+Math.abs(i-1)*38;body+='<path d="M'+(x-27)+' 184L'+(x-26)+' '+(y+39)+'L'+x+' '+y+'L'+(x+27)+' '+(y+35)+'L'+(x+28)+' 184Z" fill="#d4ae5e" stroke="#94713c" stroke-width="2"/><path d="M'+x+' '+y+'L'+(x+8)+' '+(y+52)+'L'+(x+8)+' 184L'+(x-27)+' 184L'+(x-26)+' '+(y+39)+'Z" fill="#f1d78d" opacity=".85"/>';}}
 else{body='<path d="M111 32H149V80Q190 100 190 156Q190 199 130 199Q70 199 70 156Q70 100 111 80Z" fill="#a5bec0" fill-opacity=".4" stroke="#718e92" stroke-width="3"/><rect x="108" y="21" width="44" height="19" rx="3" fill="#a38458"/>';for(let i=0;i<7;i++)body+='<path d="M92 '+(120+i*9)+'Q130 '+(95+i*12)+' 168 '+(120+i*9)+'" stroke="#f4f4e9" stroke-width="8" opacity=".43" fill="none" stroke-linecap="round"/>';}
 return '<svg viewBox="0 0 260 230" role="img" aria-label="Ілюстрація інгредієнта"><ellipse cx="130" cy="215" rx="77" ry="5" fill="#6c5438" opacity=".13"/>'+body+'</svg>';
 }

 let openingArtBook=false,closeArtBook=null;

 function openCauldronLessons(fromMenu=false,professorAction=null){
  if(modal||disposed||openingArtBook)return;
  route=[];tx=x;ty=y;joy=[0,0];joyId=null;stick.style.transform='';
  modal=openAlchemy({
   backLabel:fromMenu?"До уроків":"До кабінету",allowFreeBrew:true,visit,professorAction,
   onClose:choice=>{
    modal=null;dirty=true;
    if(choice?.freeBrew&&!disposed&&host.isConnected)openBrewing();
    else if(fromMenu&&!disposed)renderLessons();
     else if(!disposed)reportToProfessor();
   }
  });
  if(modal?.academy)modal.academy.instructor=professor?.art
 }
 function openBrewing(){
  if(modal||disposed)return;
  route=[];tx=x;ty=y;joy=[0,0];joyId=null;stick.style.transform='';
  const panel=document.createElement('section');modal=panel;
  panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-label','Зіллєваріння');
  panel.style.cssText='position:fixed;inset:0;z-index:2147483647;background:#112722;overflow:hidden';
  document.body.append(panel);
  window.openIgnarionBrew(panel,()=>{modal=null;dirty=true;reportToProfessor()});
 }
 async function openIngredientBook(){
  if(modal||disposed||openingArtBook)return;
  openingArtBook=true;
  const url=new URL('./encyclopedia-v2.2.html',location.href);
  let available=false;
  try{const res=await fetch(url.href,{method:'HEAD',cache:'no-store'});available=res.ok;}catch{try{available=!!(window.caches&&await caches.match(url.href));}catch{}}
  openingArtBook=false;
  if(disposed||modal||!host.isConnected)return;
  if(!available){openLegacyIngredientBook();return;}
  route=[];tx=x;ty=y;joy=[0,0];joyId=null;stick.style.transform='';
  const panel=document.createElement('section');modal=panel;panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-label','Ілюстрована енциклопедія магічних інгредієнтів');
  panel.style.cssText='position:fixed;inset:0;z-index:2147483647;background:#151e19;display:flex;flex-direction:column';
  const frame=document.createElement('iframe');frame.title='Енциклопедія магічних інгредієнтів — Том I';frame.style.cssText='border:0;width:100%;height:100%;flex:1;min-height:0';frame.allow='autoplay';
  const exit=document.createElement('button');exit.textContent='Закрити ✕';exit.style.cssText='position:absolute;top:max(6px,env(safe-area-inset-top));right:8px;z-index:2;background:#283b30;color:#f1dfb8;border:1px solid #9a8159;border-radius:6px;padding:8px 12px;font:14px Georgia,serif';
  function close(){window.removeEventListener('message',onMessage);frame.onload=null;panel.remove();if(modal===panel)modal=null;closeArtBook=null;dirty=true;}
  function onMessage(e){if(e.origin!==url.origin||e.source!==frame.contentWindow)return;if(e.data?.type==='ignarion-encyclopedia-ready')exit.hidden=true;if(e.data?.type==='ignarion-encyclopedia-close')close();}
  closeArtBook=close;window.addEventListener('message',onMessage);exit.onclick=close;
  frame.onload=()=>{if(modal!==panel)return;try{if(frame.contentDocument.title!=='Ignarion — Енциклопедія, том I'){close();if(!disposed)openLegacyIngredientBook();}}catch{close();if(!disposed)openLegacyIngredientBook();}};
  panel.append(frame,exit);frame.src=url.href;document.body.append(panel);
 }
 function openLegacyIngredientBook(){
  if(modal||disposed)return;route=[];tx=x;ty=y;joy=[0,0];joyId=null;stick.style.transform='';
  const panel=document.createElement('section');modal=panel;panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-label','Енциклопедія магічних інгредієнтів');
  panel.style.cssText='position:fixed;inset:0;z-index:2147483647;display:flex;flex-direction:column;align-items:center;gap:6px;padding:max(8px,env(safe-area-inset-top)) max(8px,env(safe-area-inset-right)) max(8px,env(safe-area-inset-bottom)) max(8px,env(safe-area-inset-left));box-sizing:border-box;background:#102019df;color:#f3dfb9;font-family:Georgia,serif;touch-action:pan-y';
  panel.innerHTML='<style>.igbar{display:flex;flex:none;gap:7px;align-items:center;justify-content:center;flex-wrap:wrap}.igbar button{background:#324435;color:#f5e1b8;border:1px solid #a48a58;border-radius:5px;padding:8px 12px;font:inherit}.igbar button:disabled{opacity:.4}.igbook{width:min(100%,1050px);flex:1;min-height:0;display:grid;grid-template-columns:1fr 1fr;border:5px solid #62462f;border-radius:9px;overflow:hidden;box-shadow:0 12px 30px #0009;background:#d7b884;color:#493221}.igpage{min-width:0;overflow:auto;overscroll-behavior:contain;padding:clamp(12px,2.4vw,25px);background:radial-gradient(ellipse at center,#f7e9c9,#e7d0a1 80%,#c9ac78);border:1px solid #b89a65;font-size:clamp(14px,2.2vw,18px);line-height:1.35}.igpage h2{font-size:clamp(19px,3vw,30px);margin:0 0 5px;color:#604329}.igpage p{margin:7px 0}.igsection{font-family:Snell Roundhand,Bradley Hand,Georgia,serif;font-style:italic;font-size:1.2em;color:#684528;border-bottom:1px solid #bca071;margin:16px 0 6px}.igmarginal{font-family:Bradley Hand,Snell Roundhand,Georgia,serif;font-style:italic;color:#705039;border-left:2px solid #b39a70;padding:7px 10px;margin:9px 0;transform:rotate(-.35deg)}.igpage svg{display:block;width:100%;height:clamp(100px,28vh,210px)}.igpage small{color:#765637}.igpage button{display:block;width:100%;text-align:left;background:none;border:0;border-bottom:1px solid #b69a73;color:#513921;padding:7px 0;font:inherit}.igpage:first-child{box-shadow:inset -12px 0 16px -12px #634522}.igpage:last-child{box-shadow:inset 12px 0 16px -12px #634522}@media(max-width:540px) and (orientation:portrait){.igbook{display:block;overflow:auto}.igpage{overflow:visible}.igpage svg{height:170px}}</style><div class="igbar"><button data-index>Зміст</button><button data-close>Закрити ✕</button></div><div class="igbook"><article class="igpage"></article><article class="igpage"></article></div><div class="igbar"><button data-prev>‹ Назад</button><span data-num></span><button data-next>Далі ›</button></div>';
  const pages=panel.querySelectorAll('.igpage'),prev=panel.querySelector('[data-prev]'),next=panel.querySelector('[data-next]'),num=panel.querySelector('[data-num]');let spread=0;
  function render(){
    const section=(title,body)=>'<h3 class="igsection">'+title+'</h3><p>'+body+'</p>';
    if(!spread){
      pages[0].innerHTML='<p style="text-align:center;letter-spacing:.14em">IGNARION MAGIC ACADEMY</p><h2 style="text-align:center">Енциклопедія магічних інгредієнтів</h2><p style="text-align:center">Том I · 12 зразків</p>'+ingredientArt('lily')+'<p>Видання кафедри зіллєваріння. Зібрання відомостей про магічні рослини, мінерали та есенції для учнів Академії. Укладено за матеріалами академічного гербарію та алхімічної колекції.</p>';
      pages[1].innerHTML='<h2>Зміст</h2>';ingredientEntries.forEach((v,i)=>{const b=document.createElement('button');b.textContent=(i+1)+'. '+v[0];b.onclick=()=>{spread=i+1;render()};pages[1].append(b)});
    }else{
      const v=ingredientEntries[spread-1],d=ingredientDetails[v[8]];
      pages[0].innerHTML='<small>Зразок № '+spread+'</small><h2>'+v[0]+'</h2><i>'+v[1]+'</i>'+ingredientArt(v[8])+'<p><b>'+v[2]+'</b> · '+v[3]+'</p><p><b>Стихія:</b> '+d[0]+'</p><p><b>Складність збирання:</b> '+d[1]+'</p>'+section('Опис',v[4])+section('Магічні властивості',v[5])+section('Застосування в алхімії',v[6])+section('З архівів алхіміків',d[5])+'<h3 class="igsection">Перекази давніх магів</h3><blockquote class="igmarginal">'+d[6]+'<small style="display:block;text-align:right;margin-top:8px">'+d[7]+'</small></blockquote>';
      pages[1].innerHTML=harvestNotes(v[8])+section('Особливі умови',d[2])+section('Не переплутати!',d[3])+section('Зберігання',d[4])+section('Застереження та нотатка кафедри',v[7])+(d[8]?'<h3 class="igsection">Запис на полях</h3><p class="igmarginal">'+d[8]+'</p>':'');
    }
    pages.forEach(p=>p.scrollTop=0);panel.querySelector('.igbook').scrollTop=0;prev.disabled=spread===0;next.disabled=spread===ingredientEntries.length;num.textContent=spread?(spread*2+1)+'–'+(spread*2+2)+' / '+(ingredientEntries.length*2+2):'1–2 / 26';
  }
  prev.onclick=()=>{if(spread>0){spread--;render()}};next.onclick=()=>{if(spread<ingredientEntries.length){spread++;render()}};panel.querySelector('[data-index]').onclick=()=>{spread=0;render()};panel.querySelector('[data-close]').onclick=()=>{panel.remove();modal=null;dirty=true};document.body.append(panel);render();
 }

 const bind=(sel,fn)=>host.querySelector(sel).onclick=fn;bind('[data-camera]',e=>{follow=!follow;lookX=0;lookY=0;e.target.textContent='Камера: '+(follow?'слідування':'вільна');dirty=true});bind('[data-plus]',()=>zoom(z+.25));bind('[data-minus]',()=>zoom(z-.25));bind('[data-back]',renderAurelion);bind('[data-campus]',renderCampus);bind('[data-books]',()=>{if(!modal)AcademyBooks.open()});bind('[data-profile]',()=>renderProfile(()=>renderLocation('potions')));bind('[data-lessons]',renderLessons);bind('[data-inventory]',renderInventory);bind('[data-quests]',renderQuests);

 if(choosePotion)openCauldronLessons(true);
 raf=requestAnimationFrame(paint);
}
