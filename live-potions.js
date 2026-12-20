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
 function dispose(){if(disposed)return;disposed=true;if(modal){modal.remove();modal=null;}cancelAnimationFrame(raf);observer.disconnect();for(const img of [bg,liveIdle,overlay]){img.onload=null;img.onerror=null;img.removeAttribute('src');}c.width=1;c.height=1;}
 const observer=new MutationObserver(()=>{if(!host.isConnected)dispose();});observer.observe(document.body,{childList:true,subtree:true});
 for(const img of [bg,liveIdle,overlay])img.onerror=()=>{if(!disposed)loading.textContent='Не вдалося завантажити кабінет. Поверніться та спробуйте ще раз.';};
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
 function end(e,click){if(!pointers.has(e.pointerId))return;let wasPinch=!!pinch;pointers.delete(e.pointerId);if(click&&!wasPinch&&drag&&!drag.m){let p=point(e),[bw,bh]=geometry();let u=(p[0]-ox)/bw,v=(p[1]-oy)/bh;navigate(u,v)}if(pointers.size<2)pinch=null;drag=null}
 c.onpointerup=e=>end(e,true);c.onpointercancel=c.onlostpointercapture=e=>end(e,false);
 const pad=host.querySelector('.live-joystick'),stick=host.querySelector('.live-stick');function moveJoy(e){route=[];clearChoice();pending=null;let r=pad.getBoundingClientRect(),a=(e.clientX-r.left-r.width/2)/(r.width*.35),b=(e.clientY-r.top-r.height/2)/(r.height*.35),n=Math.max(1,Math.hypot(a,b));joy=[a/n,b/n];stick.style.transform=`translate(${joy[0]*29}px,${joy[1]*29}px)`;tx=x;ty=y}
 pad.onpointerdown=e=>{if(joyId!==null)return;e.preventDefault();joyId=e.pointerId;pad.setPointerCapture(e.pointerId);moveJoy(e)};pad.onpointermove=e=>{if(e.pointerId===joyId)moveJoy(e)};pad.onpointerup=pad.onpointercancel=pad.onlostpointercapture=e=>{if(e.pointerId!==joyId)return;joyId=null;joy=[0,0];tx=x;ty=y;stick.style.transform=''};
 const bind=(sel,fn)=>host.querySelector(sel).onclick=fn;bind('[data-camera]',e=>{follow=!follow;lookX=0;lookY=0;e.target.textContent='Камера: '+(follow?'слідування':'вільна');dirty=true});bind('[data-plus]',()=>zoom(z+.25));bind('[data-minus]',()=>zoom(z-.25));bind('[data-back]',renderAurelion);bind('[data-campus]',renderCampus);bind('[data-profile]',renderProfile);bind('[data-lessons]',renderLessons);bind('[data-inventory]',renderInventory);bind('[data-quests]',renderQuests);

 raf=requestAnimationFrame(paint);
}