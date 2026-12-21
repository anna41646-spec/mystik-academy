function mountLivePotions(content){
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

 const host=document.createElement('section');host.className='live-library';host.style.cssText='position:fixed;inset:0;width:100%;height:100%;height:100dvh;overflow:hidden;background:#080908';host.innerHTML=`<canvas aria-label="Інтерактивна кабінета"></canvas><div class="live-loading">Завантаження кабінети…</div><div class="live-tools"><strong>Зіллєваріння</strong><button data-camera>Камера: слідування</button><button data-minus>−</button><button data-plus>+</button><button data-back>← Авреліон</button></div><div class="live-joystick" aria-label="Джойстик"><div class="live-stick"></div></div><div class="live-actions"><button data-campus>Академія</button><button data-profile>Герой</button><button data-lessons>Уроки</button><button data-inventory>Сумка</button><button data-quests>Завдання</button></div>`;content.append(host);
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
 const obstacles=[...pieces.map(p=>p.foot),[[260,805],[294,791],[345,809],[343,848],[264,852]],[[1370,805],[1414,789],[1459,811],[1459,850],[1370,852]]].map(p=>p.map(([a,b])=>[a/1672,b/941]));
 function valid(a,b){return [[0,0],[-.010,0],[.010,0],[0,-.015],[0,.015]].every(([dx,dy])=>inside(a+dx,b+dy,floor)&&!obstacles.some(p=>inside(a+dx,b+dy,p)));}
 let route=[],lookX=0,lookY=0;
 function navigate(a,b){
 const nx=168,ny=94, nodes=[], index=(i,j)=>j*nx+i;
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)nodes.push({a:(i+.5)/nx,b:(j+.5)/ny,ok:valid((i+.5)/nx,(j+.5)/ny)});
 const nearest=(a,b)=>{let best=-1,d=Infinity;nodes.forEach((p,i)=>{if(p.ok){let q=Math.hypot((p.a-a)*1.777,p.b-b);if(q<d){d=q;best=i}}});return best};
 const start=nearest(x,y),goal=nearest(a,b);if(start<0||goal<0)return;
 const queue=[start],parent=new Int32Array(nodes.length).fill(-1);parent[start]=start;
 for(let k=0;k<queue.length;k++){let i=queue[k];if(i===goal)break;let col=i%nx,row=Math.floor(i/nx);for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){let u=col+dx,v=row+dy;if(u<0||v<0||u>=nx||v>=ny)continue;let j=index(u,v);if(parent[j]>=0||!nodes[j].ok)continue;if(dx&&dy&&(!nodes[index(col+dx,row)].ok||!nodes[index(col,row+dy)].ok))continue;parent[j]=i;queue.push(j)}}
 if(parent[goal]<0)return;route=[];for(let i=goal;i!==start;i=parent[i])route.unshift([nodes[i].a,nodes[i].b]);if(route.length){[tx,ty]=route.shift()}else{tx=x;ty=y}
 }
 function clampPos(a,b){let px=x,py=y;const n=Math.max(1,Math.ceil(Math.hypot(a-x,b-y)/.003)),dx=(a-x)/n,dy=(b-y)/n;for(let i=0;i<n;i++){if(valid(px+dx,py+dy)){px+=dx;py+=dy;}else if(valid(px+dx,py)){px+=dx;}else if(valid(px,py+dy)){py+=dy;}else break;}return [px,py];}

 function inside(u,v,poly){let hit=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const [a,b]=poly[i],[c,d]=poly[j];if((b>v)!==(d>v)&&u<(c-a)*(v-b)/(d-b)+a)hit=!hit;}return hit;}
 let modal=null,pending=null,centered=false;function clearChoice(){}
 function geometry(){let r=c.getBoundingClientRect(),d=Math.min(window.devicePixelRatio||1,3),nw=Math.max(1,Math.round(r.width*d)),nh=Math.max(1,Math.round(r.height*d));if(c.width!==nw||c.height!==nh){c.width=nw;c.height=nh;dirty=true}W=nw;H=nh;s=Math.max(W/(bg.naturalWidth||1672),H/(bg.naturalHeight||941))*z;return [(bg.naturalWidth||1672)*s,(bg.naturalHeight||941)*s]}
 function limit(bw,bh){ox=bw<=W?(W-bw)/2:Math.min(0,Math.max(W-bw,ox));oy=bh<=H?(H-bh)/2:Math.min(0,Math.max(H-bh,oy))}
 function point(e){let r=c.getBoundingClientRect();return [(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height]}
 function zoom(next,px=W/2,py=H/2){let [bw,bh]=geometry(),u=(px-ox)/bw,v=(py-oy)/bh;z=Math.max(1,Math.min(1.65,next));[bw,bh]=geometry();ox=px-u*bw;oy=py-v*bh;limit(bw,bh);dirty=true}
 let disposed=false;
 function dispose(){if(disposed)return;disposed=true;if(closeArtBook)closeArtBook();if(modal){modal.remove();modal=null;}cancelAnimationFrame(raf);observer.disconnect();for(const img of [bg,liveIdle,overlay]){img.onload=null;img.onerror=null;img.removeAttribute('src');}c.width=1;c.height=1;}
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
 function paint(t){if(disposed||!host.isConnected){dispose();return;}raf=requestAnimationFrame(paint);let dt=Math.min(.04,(t-prev)/1000||0);prev=t;if(document.hidden||modal)return;
 if(Math.hypot(x-tx,y-ty)<.002&&route.length){[tx,ty]=route.shift()}
 let manual=Math.hypot(...joy)>.08,a=manual?joy[0]*.5625:tx-x,b=manual?joy[1]:ty-y,n=Math.hypot(a*1.7778,b),moving=false;
 if(n>.001 && dt>0){
   const speed=walkSpeed*dt*(manual?Math.min(n,1):1);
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
 // Bridge a missed step at an obstacle without advancing the walk in place.
 walkHold=moving ? .075:Math.max(0,walkHold-dt);
 if(!moving&&manual&&walkHold>0)moving=true;
 if(!moving){turnTime=0;turnCandidate=-1;}
 let [bw,bh]=geometry();if(!centered&&bg.naturalWidth){ox=W/2-x*bw;oy=H*.56-y*bh;centered=true;}if(follow&&!pinch){const ease=1-Math.exp(-dt/.065);ox+=(W*.5-x*bw-ox)*ease;oy+=(H*.56-y*bh-oy)*ease;dirty=true}limit(bw,bh);
 if(!bg.complete||!bg.naturalWidth||!liveIdle.naturalWidth||!overlay.naturalWidth)return; if(moving!==wasMoving){if(!moving)idle=0;wasMoving=moving;} if(!moving)idle+=dt/0.30; dirty=true; if(!loading.hidden){loading.hidden=true;dirty=true}if(!dirty&&!moving&&host.dataset.moving!=='true')return;dirty=false;host.dataset.moving=String(moving);
 ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality="high";ctx.fillStyle='#080908';ctx.fillRect(0,0,W,H);ctx.drawImage(potionColor(bg),ox,oy,bw,bh);animatedFurniture(t/1000);drawFurniture(false,bw,bh);let px=ox+x*bw,py=oy+y*bh,h=bh*heroScale(y)*304/240,w=h*192/304;ctx.fillStyle='rgba(0,0,0,.48)';ctx.beginPath();ctx.ellipse(px,py,w*.215,h*.022,0,0,Math.PI*2);ctx.fill();
 if(moving){
   drawWalk(ctx,dir,walk,px,py,h/304);
 }else{
   const sx=Math.floor(idle)%12*192,sy=dir*304;
   const anchor=groundAnchor(liveIdle,sx,sy);
   ctx.drawImage(liveIdle,sx,sy,192,304,px-w/2,py-h*anchor/304,w,h);
 }
 drawFurniture(true,bw,bh);
 }
 const groundCache=new Map(),sample=document.createElement('canvas');sample.width=192;sample.height=304;const sg=sample.getContext('2d',{willReadFrequently:true});
 function groundAnchor(im,sx,sy){const key=im.src+':'+sx+':'+sy;if(groundCache.has(key))return groundCache.get(key);let bottom=278;try{sg.clearRect(0,0,192,304);sg.drawImage(im,sx,sy,192,304,0,0,192,304);const a=sg.getImageData(0,0,192,304).data;outer:for(let j=303;j>=200;j--){let count=0;for(let i=40;i<152;i++)if(a[(j*192+i)*4+3]>160&&++count>=4){bottom=j+1;break outer;}}}catch{}groundCache.set(key,bottom);return bottom;}
 function depthAt(p,u){const a=u*1672,pts=p.depth;for(let i=1;i<pts.length;i++){const [x0,y0]=pts[i-1],[x1,y1]=pts[i];if(a>=x0&&a<=x1)return (y0+(y1-y0)*(a-x0)/(x1-x0))/941;}return (a<pts[0][0]?pts[0][1]:pts[pts.length-1][1])/941;}

 // Animate only the existing translucent steam pixels, not the furniture.
 const steamRegions=[[392,338,62,69,0],[420,500,104,135,1.7],[1170,535,92,98,3.2],[790,150,145,176,4.6]];
 let steamBase=null,steamFrame=null,steamCtx=null,steamPatches=[],steamLast=-1,steamFailed=false;
 function animatedFurniture(t){
   if(steamFailed)return potionColor(overlay);
   if(steamFrame&&t-steamLast<1/30)return steamFrame;
   try{
     if(!steamBase){
       steamBase=document.createElement('canvas');steamBase.width=1672;steamBase.height=941;
       const base=steamBase.getContext('2d',{willReadFrequently:true});base.drawImage(potionColor(overlay),0,0,1672,941);
       steamFrame=document.createElement('canvas');steamFrame.width=1672;steamFrame.height=941;steamCtx=steamFrame.getContext('2d');
       steamCtx.drawImage(steamBase,0,0);
       steamPatches=steamRegions.map(([x,y,w,h,phase])=>({x,y,w,h,phase,src:base.getImageData(x,y,w,h),dst:steamCtx.createImageData(w,h),sampleA:new Float32Array(4),sampleB:new Float32Array(4)}));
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
   }catch(e){steamFailed=true;steamFrame=null;console.warn('Steam fallback',e);return potionColor(overlay);}
 }

 function drawFurniture(front,bw,bh){
 // Compare the feet with the local front edge. Clip once per pass.
 ctx.save();
 ctx.beginPath();
 for(const p of pieces){
   if((y<depthAt(p,x))!==front)continue;
   const pts=p.mask;
   ctx.moveTo(ox+pts[0][0]/1672*bw,oy+pts[0][1]/941*bh);
   for(let i=1;i<pts.length;i++)ctx.lineTo(ox+pts[i][0]/1672*bw,oy+pts[i][1]/941*bh);
   ctx.closePath();
 }
 ctx.clip();
 ctx.drawImage(steamFrame||potionColor(overlay),ox,oy,bw,bh);
 ctx.restore();
 }
 const pointers=new Map();function startPinch(){let [a,b]=[...pointers.values()];route=[];tx=x;ty=y;pinch={dist:Math.max(1,Math.hypot(a[0]-b[0],a[1]-b[1])),z};drag=null}
 c.onpointerdown=e=>{e.preventDefault();c.setPointerCapture(e.pointerId);pointers.set(e.pointerId,point(e));if(pointers.size===2)startPinch();else if(pointers.size===1)drag={p:point(e),ox,oy,m:false}};
 c.onpointermove=e=>{if(!pointers.has(e.pointerId))return;let p=point(e);pointers.set(e.pointerId,p);if(pointers.size>=2&&pinch){let [a,b]=[...pointers.values()];zoom(pinch.z*Math.hypot(a[0]-b[0],a[1]-b[1])/pinch.dist,(a[0]+b[0])/2,(a[1]+b[1])/2);return}if(!drag)return;let a=p[0]-drag.p[0],b=p[1]-drag.p[1];if(Math.hypot(a,b)>8)drag.m=true;if(drag.m){let [bw,bh]=geometry();if(!follow){ox=drag.ox+a;oy=drag.oy+b;dirty=true}else if(!drag.last||Math.hypot(p[0]-drag.last[0],p[1]-drag.last[1])>W*.035){drag.last=p;clearChoice();pending=null;navigate((p[0]-ox)/bw,(p[1]-oy)/bh)}}};
 function end(e,click){if(!pointers.has(e.pointerId))return;let wasPinch=!!pinch;pointers.delete(e.pointerId);if(click&&!wasPinch&&drag&&!drag.m){let p=point(e),[bw,bh]=geometry();let u=(p[0]-ox)/bw,v=(p[1]-oy)/bh;const bookOutline=[[310,672],[365,644],[425,660],[432,691],[386,715],[310,694]].map(([a,b])=>[a/1672,b/941]);if(inside(u,v,bookOutline)){route=[];tx=x;ty=y;openIngredientBook();}else if(inside(u,v,[[760,340],[980,340],[1010,520],[970,560],[765,560],[725,480]].map(([a,b])=>[a/1672,b/941]))){openBrewing();}else navigate(u,v)}if(pointers.size<2)pinch=null;drag=null}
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

 function openBrewing(){
 if(modal||disposed)return;
 route=[];tx=x;ty=y;joy=[0,0];joyId=null;stick.style.transform='';
 const panel=document.createElement('section');modal=panel;panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');
 panel.style.cssText='position:fixed;inset:0;z-index:2147483647;overflow:auto;background:#13251fee;color:#f1dfb8;padding:max(16px,env(safe-area-inset-top)) 16px max(16px,env(safe-area-inset-bottom));box-sizing:border-box;font-family:Georgia,serif;text-align:center;touch-action:pan-y';
 panel.innerHTML='<style>.brew button{background:#30483a;color:#f1dfb8;border:1px solid #aa905e;border-radius:8px;padding:12px;margin:5px;font:inherit}.brew button:disabled{opacity:.45}.brewpot{width:160px;height:110px;margin:25px auto;background:linear-gradient(90deg,#29251e,#776044,#29251e);border-radius:15% 15% 45% 45%;position:relative;border:3px solid #a48b60}.brewliquid{position:absolute;top:-12px;left:5%;width:90%;height:64px;border-radius:50%;background:#789e9a;box-shadow:0 0 18px currentColor;transition:background .4s;overflow:hidden}.brewliquid:after{content:"";position:absolute;inset:-35%;background:conic-gradient(from var(--angle,0deg),transparent,#ffffff55,transparent 35%,#ffffff33,transparent 75%);border-radius:50%;pointer-events:none}.brewsteam{position:absolute;bottom:100%;left:30%;font-size:38px;opacity:.65;animation:brewsteam 2s infinite alternate}@keyframes brewsteam{to{transform:translateY(-10px);opacity:.2}}</style><div class="brew"><button data-close>← До кабінету</button><h2>Урок 1 · Зілля відновлення</h2><p>Перетягни компоненти в казан у порядку рецепта. Потім зроби три повні кола за годинниковою стрілкою по поверхні зілля.</p><p>Кришталева роса → місячна квітка → світла есенція</p><div class="brewpot"><div class="brewsteam">〰</div><div class="brewliquid"></div></div><p data-status aria-live="polite"></p><p data-quality></p><p data-stock></p><details data-shop style="border:1px solid #aa905e;border-radius:8px;padding:8px;margin:12px auto"><summary>Крамниця навчальних компонентів</summary><p data-wallet></p><div data-shop-items></div><p data-shop-status aria-live="polite"></p></details><p>Температура: <output data-temp>20</output> °C · ціль 60–80 °C</p><label>Нагрівання <input data-heat type="range" min="0" max="100" value="0" style="width:65%"></label><div data-choices></div><button data-stir>Перемішати</button><button data-reset>Почати спочатку</button><button data-claim>Забрати зілля</button></div>';
 const supply=['training_dew','training_flower','training_essence','training_vial'];const count=id=>player.inventory.filter(e=>e.id===id).reduce((n,e)=>n+e.quantity,0);const take=id=>{const e=player.inventory.find(e=>e.id===id&&e.quantity>0);if(!e)return false;e.quantity--;if(!e.quantity)player.inventory.splice(player.inventory.indexOf(e),1);return true;};if(!player.trainingSuppliesIssued){for(const id of supply)player.inventory.push({id,quantity:3});player.trainingSuppliesIssued=true;saveGame();}const names=['Кришталева роса','Місячна квітка','Світла есенція'],colors=['#789e9a','#b3c9df','#aa87cf','#8ed6a3'];let step=0,stirs=0,claimed=false,turn=0,lastAngle=null,quality=100,wrong=0,angle=0,temp=20,heat=0;
 const q=s=>panel.querySelector(s),status=q('[data-status]'),choices=q('[data-choices]'),stir=q('[data-stir]'),claim=q('[data-claim]');
 const prices=[3,5,7,2],shopNames=[...names,'Порожній флакон'];const shop=q('[data-shop-items]');const buy=indices=>{const cost=indices.reduce((n,i)=>n+prices[i],0);if(!Number.isFinite(player.coins)||player.coins<cost){q('[data-shop-status]').textContent='Недостатньо аурінів.';return;}player.coins-=cost;for(const i of indices){const e=player.inventory.find(e=>e.id===supply[i]);if(e)e.quantity++;else player.inventory.push({id:supply[i],quantity:1});}saveGame();updateHeader();render();q('[data-shop-status]').textContent='Придбано за '+cost+' аурінів.';};shopNames.forEach((name,i)=>{const b=document.createElement('button');b.textContent=name+' · '+prices[i]+' аур.';b.onclick=()=>buy([i]);shop.append(b);});const bundle=document.createElement('button');bundle.textContent='Повний набір · 17 аур.';bundle.onclick=()=>buy([0,1,2,3]);shop.append(bundle);const ready=document.createElement('button');ready.textContent='Готове зілля відновлення · 90% · 60 аур.';ready.onclick=()=>{if(!Number.isFinite(player.coins)||player.coins<60){q('[data-shop-status]').textContent='Недостатньо аурінів для готового зілля.';return;}player.coins-=60;const id='restoration_training_potion';const e=player.inventory.find(e=>e.id===id&&e.quality===90);if(e)e.quantity++;else player.inventory.push({id,quantity:1,quality:90});saveGame();updateHeader();render();q('[data-shop-status]').textContent='Готове зілля додано до сумки. Сплачено 60 аурінів.';};shop.append(ready);
 function render(){q('[data-wallet]').textContent='Ауріни: '+player.coins;q('[data-stock]').textContent='Запаси: '+names.map((n,i)=>n+' ×'+count(supply[i])).join(' · ')+' · Флакони ×'+count(supply[3]);q('[data-quality]').textContent='Якість: '+quality+'%';q('[data-temp]').textContent=Math.round(temp);q('.brewliquid').style.background=stirs===3?'#e4ce81':colors[step];q('.brewsteam').style.color=colors[step];stir.disabled=step!==3||stirs===3||claimed;claim.disabled=stirs!==3||claimed||!count(supply[3]);choices.querySelectorAll('button').forEach(b=>{const i=names.indexOf(b.dataset.ingredient);b.disabled=step===3||claimed;b.textContent=b.dataset.ingredient+(i>=0&&!count(supply[i])?' · Купити за '+prices[i]+' аур.':'');});status.textContent=claimed?'Зілля у сумці.':!count(supply[3])?'Немає порожніх флаконів.':step<3&&supply.slice(step,3).some(id=>!count(id))?'Недостатньо інгредієнтів для рецепта.':step<3?'Компоненти: '+step+'/3':stirs<3?'Перемішування пальцем: '+stirs+'/3 кіл':'Зілля готове!';}
 [names[1],names[2],names[0],'Кристал туману'].forEach(name=>{const b=document.createElement('button');b.textContent=name;b.dataset.ingredient=name;b.style.touchAction='none';b.setAttribute('aria-label','Перетягнути: '+name);const quickBuy=()=>{const i=names.indexOf(name);const missing=i>=0&&!count(supply[i])?i:!count(supply[3])?3:-1;if(missing<0)return false;if(player.coins<prices[missing]){status.textContent='Недостатньо аурінів для покупки.';return true;}if(confirm('Купити '+shopNames[missing]+' за '+prices[missing]+' аур.? Баланс: '+player.coins+' аур.')){buy([missing]);status.textContent='Компонент придбано. Продовжуй рецепт.';}return true;};const add=()=>{if(step>=3||claimed)return;if(quickBuy())return;if(name!==names[step]){status.textContent='Не той компонент. Перевір рецепт і спробуй ще раз.';return;}if(!count(supply[3])||!take(supply[step])){status.textContent='Недостатньо запасів.';return;}step++;saveGame();render();};b.onclick=e=>{if(e.detail===0)add();};b.onpointerdown=e=>{if(b.disabled||!e.isPrimary||e.button!==0)return;e.preventDefault();if(quickBuy())return;b.setPointerCapture(e.pointerId);const ghost=b.cloneNode(true);ghost.style.cssText='position:fixed;z-index:2147483647;pointer-events:none;background:#30483a;color:#f1dfb8;border:1px solid #aa905e;border-radius:8px;padding:10px;transform:translate(-50%,-50%)';panel.append(ghost);const move=ev=>{ghost.style.left=ev.clientX+'px';ghost.style.top=ev.clientY+'px';};move(e);b.onpointermove=move;const finish=ev=>{ghost.remove();b.onpointermove=b.onpointerup=b.onpointercancel=b.onlostpointercapture=null;if(ev.type==='pointerup'){const rect=q('.brewpot').getBoundingClientRect();if(ev.clientX>=rect.left-12&&ev.clientX<=rect.right+12&&ev.clientY>=rect.top-25&&ev.clientY<=rect.bottom+12)add();else status.textContent='Перетягни компонент у казан.';}};b.onpointerup=b.onpointercancel=b.onlostpointercapture=finish;};choices.append(b);});
 stir.textContent='Зроби 3 кола по зіллю';stir.hidden=true;const pot=q('.brewpot');pot.style.touchAction='none';pot.style.cursor='grab';pot.setAttribute('aria-label','Казан для перемішування');pot.onpointerdown=e=>{if(step!==3||stirs>=3||claimed||!e.isPrimary)return;e.preventDefault();pot.setPointerCapture(e.pointerId);lastAngle=null;};pot.onpointermove=e=>{if(!pot.hasPointerCapture(e.pointerId)||step!==3||stirs>=3||claimed)return;const r=pot.getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dy=(e.clientY-r.top-20)*1.6;if(Math.hypot(dx,dy)<12||Math.abs(dx)>r.width*.7||Math.abs(dy)>r.height*1.3){lastAngle=null;return;}const a=Math.atan2(dy,dx);if(lastAngle!==null){let d=a-lastAngle;while(d>Math.PI)d-=2*Math.PI;while(d< -Math.PI)d+=2*Math.PI;if(Math.abs(d)<1.4){angle+=d;q('.brewliquid').style.setProperty('--angle',angle+'rad');if(d>0){turn+=d;wrong=Math.max(0,wrong-d);}else{wrong-=d;turn=Math.max(0,turn+d);if(wrong>=Math.PI/2){quality=Math.max(0,quality-5);wrong=0;render();status.textContent='Неправильний напрямок! Рухайся за годинниковою стрілкою.';}}if(turn>=2*Math.PI){if(temp<60||temp>80)quality=Math.max(0,quality-10);stirs++;turn-=2*Math.PI;render();}}}lastAngle=a;};pot.onpointerup=pot.onpointercancel=pot.onlostpointercapture=()=>{lastAngle=null;};
 q('[data-heat]').oninput=e=>{heat=Number(e.target.value);};const timer=setInterval(()=>{if(!panel.isConnected){clearInterval(timer);return;}if(claimed||stirs===3)return;temp+=(20+heat-temp)*.12;q('[data-temp]').textContent=Math.round(temp);q('.brewsteam').style.opacity=String(Math.max(.1,Math.min(.9,(temp-20)/80)));},300);q('[data-reset]').onclick=()=>{step=0;stirs=0;turn=0;wrong=0;angle=0;quality=100;temp=20;heat=0;q('[data-heat]').value=0;q('.brewliquid').style.setProperty('--angle','0deg');lastAngle=null;claimed=false;render();};
 claim.onclick=()=>{if(claimed||stirs!==3||!take(supply[3]))return;claimed=true;const id='restoration_training_potion';const entry=player.inventory.find(e=>e.id===id&&e.quality===quality);if(entry)entry.quantity++;else player.inventory.push({id,quantity:1,quality});const first=!player.trainingPotionCompleted;player.trainingPotionCompleted=true;const beforeXP=player.xp,beforeLevel=player.level;if(first)addXP(25);saveGame();render();const gained=first&&beforeLevel<GAME_DATA.maxLevel?25:0;status.textContent='Урок завершено! '+potionGrade(quality)[0]+'. Якість: '+quality+'%. Зілля відновлення ×1 · +'+gained+' XP. Досвід: '+beforeXP+' → '+player.xp+' XP. Рівень: '+beforeLevel+' → '+player.level+(first?'':' (нагороду за перший урок уже отримано)');status.style.cssText='padding:16px;border:1px solid #aa905e;border-radius:10px;background:#243b30;line-height:1.6';};
 q('[data-close]').onclick=()=>{panel.remove();modal=null;dirty=true;};document.body.append(panel);render();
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

 const bind=(sel,fn)=>host.querySelector(sel).onclick=fn;bind('[data-camera]',e=>{follow=!follow;lookX=0;lookY=0;e.target.textContent='Камера: '+(follow?'слідування':'вільна');dirty=true});bind('[data-plus]',()=>zoom(z+.25));bind('[data-minus]',()=>zoom(z-.25));bind('[data-back]',renderAurelion);bind('[data-campus]',renderCampus);bind('[data-profile]',()=>renderProfile(()=>renderLocation('potions')));bind('[data-lessons]',renderLessons);bind('[data-inventory]',renderInventory);bind('[data-quests]',renderQuests);

 raf=requestAnimationFrame(paint);
}