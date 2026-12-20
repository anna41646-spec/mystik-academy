/* Ignarion v0.9.29 — independent potions room prototype. Source artwork is not recreated. */
"use strict";
function mountLivePotions(content){
  const ROOT=1672, HEIGHT=941;
  const assets=["./potions-room-v0929.png","./potions-furniture-v0929.png","./hero-idle-v0923.png","./hero-walk-v0923.png"];
  const images=assets.map(src=>{let img=new Image();img.decoding="async";img.src=src;return img;});
  const host=document.createElement("section");host.className="live-potions";
  host.style.cssText="position:fixed;inset:0;width:100%;height:100dvh;background:#17140f;overflow:hidden;touch-action:none;z-index:100";
  host.innerHTML='<canvas aria-label="Кабінет зіллєваріння" style="width:100%;height:100%;display:block;touch-action:none"></canvas><div class="potions-tools" style="position:absolute;top:max(12px,env(safe-area-inset-top));left:12px;right:12px;display:flex;align-items:center;gap:7px;flex-wrap:wrap;z-index:2"><strong style="color:#f4dfbb;background:#1a1718de;border-radius:8px;padding:8px">Зіллєваріння · тест</strong><button data-back>← Академія</button><button data-follow>Камера: слідування</button><button data-minus>−</button><button data-plus>+</button></div><div class="potions-joy" style="position:absolute;left:25px;bottom:max(28px,env(safe-area-inset-bottom));width:120px;height:120px;border:2px solid #d5c6a188;background:#38322c77;border-radius:50%;touch-action:none;z-index:3"><div class="potions-stick" style="position:absolute;left:34px;top:34px;width:52px;height:52px;background:#d3bc83ad;border:2px solid #fff6;border-radius:50%;pointer-events:none"></div></div><div class="potions-loading" style="position:absolute;top:50%;left:10%;width:80%;text-align:center;color:#fff4d6;background:#17140fe8;border-radius:10px;padding:18px">Завантаження кабінету…</div>';
  content.appendChild(host);
  const c=host.querySelector("canvas"),ctx=c.getContext("2d"),loading=host.querySelector(".potions-loading");
  const walkable=[[0,649],[154,568],[199,436],[199,337],[229,333],[282,395],[357,404],[446,363],[609,327],[852,320],[1075,324],[1319,369],[1542,462],[1672,548],[1672,941],[0,941]];
  const colliders=[
    [[213,740],[331,694],[613,787],[611,815],[521,876],[213,767]],
    [[1086,809],[1408,694],[1506,728],[1506,763],[1153,880],[1086,848]],
    [[359,505],[424,466],[513,414],[629,408],[629,442],[511,487],[424,556],[359,533]],
    [[1122,408],[1215,420],[1305,485],[1424,491],[1424,521],[1311,550],[1217,485],[1122,442]],
    [[741,550],[775,511],[962,511],[998,556],[974,594],[873,617],[775,598]],
    [[260,805],[294,791],[345,809],[343,848],[264,852]],
    [[1370,805],[1414,789],[1459,811],[1459,850],[1370,852]]
  ];
  const pieces=[
    {rect:[183,497,556,389],foot:821},
    {rect:[1014,493,576,396],foot:851},
    {rect:[330,347,426,243],foot:526},
    {rect:[1082,337,455,225],foot:525},
    {rect:[720,263,301,371],foot:616}
  ];
  function inside(p,x,y){let v=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])v=!v;}return v;}
  function legal(x,y){const r=18;for(let a=0;a<8;a++){let t=a*Math.PI/4,u=x+r*Math.cos(t),v=y+r*Math.sin(t);if(!inside(walkable,u,v))return false;if(colliders.some(p=>inside(p,u,v)))return false;}return true;}
  let x=243,y=422,target=[x,y],dir=0,walk=0,idle=0,moving=false,follow=true,zoom=1,camX=0,camY=0,last=0,raf=0,disposed=false,ready=false,joy=[0,0],joyId=null,drag=null,pointers=new Map(),W=1,H=1;
  function geometry(){let s=Math.max(W/ROOT,H/HEIGHT)*zoom;return [ROOT*s,HEIGHT*s];}
  function limit(){const [bw,bh]=geometry();camX=bw<=W?(W-bw)/2:Math.min(0,Math.max(W-bw,camX));camY=bh<=H?(H-bh)/2:Math.min(0,Math.max(H-bh,camY));}
  function resize(){const d=Math.min(devicePixelRatio||1,2),r=host.getBoundingClientRect();W=Math.max(1,r.width);H=Math.max(1,r.height);c.width=Math.round(W*d);c.height=Math.round(H*d);ctx.setTransform(d,0,0,d,0,0);if(!ready){const [bw,bh]=geometry();camX=W*.5-x/ROOT*bw;camY=H*.56-y/HEIGHT*bh;ready=true;}limit();}
  const ro=new ResizeObserver(()=>{if(host.isConnected)resize();});ro.observe(host);resize();
  function screenToWorld(sx,sy){const [bw,bh]=geometry();return [(sx-camX)*ROOT/bw,(sy-camY)*HEIGHT/bh];}
  function centerZoom(next,sx=W/2,sy=H/2){const [u,v]=screenToWorld(sx,sy);zoom=Math.max(1,Math.min(1.7,next));const [bw,bh]=geometry();camX=sx-u/ROOT*bw;camY=sy-v/HEIGHT*bh;limit();}
  function drawPiece(p,bw,bh){const [a,b,w,h]=p.rect;ctx.save();ctx.beginPath();ctx.rect(camX+a/ROOT*bw,camY+b/HEIGHT*bh,w/ROOT*bw,h/HEIGHT*bh);ctx.clip();ctx.drawImage(images[1],camX,camY,bw,bh);ctx.restore();}
  function drawHero(bw,bh){const im=moving?images[3]:images[2],frameCount=moving?24:12,cols=moving?16:12,k=(moving?Math.floor(walk):Math.floor(idle))%frameCount,ind=dir*frameCount+k;
    const px=camX+x/ROOT*bw,py=camY+y/HEIGHT*bh,depth=Math.max(0,Math.min(1,(y/HEIGHT-.43)/.5)),hh=bh*(.14+.07*depth),ww=hh*192/304;
    ctx.fillStyle="#0006";ctx.beginPath();ctx.ellipse(px,py,ww*.23,Math.max(2,hh*.019),0,0,Math.PI*2);ctx.fill();
    ctx.drawImage(im,(ind%cols)*192,Math.floor(ind/cols)*304,192,304,px-ww/2,py-hh*268/304,ww,hh);
  }
  function draw(t){if(disposed||!host.isConnected){dispose();return;}raf=requestAnimationFrame(draw);const dt=Math.min(.05,(t-last)/1000||0);last=t;
    if(!images.every(im=>im.complete&&im.naturalWidth)){const bad=images.find(im=>im.complete&&!im.naturalWidth);if(bad)loading.innerHTML="Не знайдено зображення кабінету в тестовій гілці.<div style='font-size:13px;margin-top:8px'>Механіку додано, оригінальні PNG ще потрібно опублікувати.</div>";return;}loading.hidden=true;
    const oldX=x,oldY=y,manual=Math.hypot(...joy)>.09,dx=manual?joy[0]*1.7778:target[0]-x,dy=manual?joy[1]:target[1]-y,d=Math.hypot(dx,dy);
    if(d>.5){const step=Math.min(d,dt*300*(manual?Math.min(1,d):1)),nx=x+dx/d*step,ny=y+dy/d*step;
      if(legal(nx,ny)){x=nx;y=ny;}else if(legal(nx,y)){x=nx;}else if(legal(x,ny)){y=ny;}else if(!manual){target=[x,y];}
      if(manual)target=[x,y];}
    moving=Math.hypot(x-oldX,y-oldY)>.15;
    if(moving){const ang=Math.atan2(x-oldX,y-oldY)*4/Math.PI;dir=(Math.round(ang)+8)%8;walk+=Math.hypot(x-oldX,y-oldY)/12;}else idle+=dt/.28;
    const [bw,bh]=geometry();
    if(follow&&!drag){const wantX=W*.5-x/ROOT*bw,wantY=H*.54-y/HEIGHT*bh,rate=1-Math.exp(-dt*7);camX+=(wantX-camX)*rate;camY+=(wantY-camY)*rate;}limit();
    ctx.clearRect(0,0,W,H);ctx.drawImage(images[0],camX,camY,bw,bh);
    for(const p of pieces.filter(p=>y<p.foot).sort((a,b)=>a.foot-b.foot))drawPiece(p,bw,bh);
    drawHero(bw,bh);
    for(const p of pieces.filter(p=>y>=p.foot).sort((a,b)=>a.foot-b.foot))drawPiece(p,bw,bh);
  }
  function dispose(){if(disposed)return;disposed=true;cancelAnimationFrame(raf);ro.disconnect();mo.disconnect();images.forEach(im=>{im.onload=null;im.onerror=null;});}
  const mo=new MutationObserver(()=>{if(!host.isConnected)dispose();});mo.observe(document.body,{subtree:true,childList:true});
  host.querySelector("[data-back]").onclick=()=>{dispose();renderCampus();};
  host.querySelector("[data-follow]").onclick=e=>{follow=!follow;drag=null;e.target.textContent="Камера: "+(follow?"слідування":"вільна");};
  host.querySelector("[data-plus]").onclick=()=>centerZoom(zoom+.15);
  host.querySelector("[data-minus]").onclick=()=>centerZoom(zoom-.15);
  const pad=host.querySelector(".potions-joy"),stick=pad.querySelector(".potions-stick");
  pad.onpointerdown=e=>{e.preventDefault();joyId=e.pointerId;pad.setPointerCapture(joyId);pad.onpointermove(e);};
  pad.onpointermove=e=>{if(joyId!==e.pointerId)return;const r=pad.getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2,den=Math.max(38,Math.hypot(dx,dy));joy=[dx/den,dy/den];stick.style.transform="translate("+(joy[0]*38)+"px,"+(joy[1]*38)+"px)";};
  pad.onpointerup=pad.onpointercancel=pad.onlostpointercapture=e=>{if(joyId!==e.pointerId)return;joyId=null;joy=[0,0];stick.style.transform="";};
  c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY]);drag={start:[e.clientX,e.clientY],x:camX,y:camY,dist:0};};
  c.onpointermove=e=>{if(!pointers.has(e.pointerId))return;const p=pointers.get(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY]);if(pointers.size===2){const [a,b]=[...pointers.values()];const d=Math.hypot(a[0]-b[0],a[1]-b[1]),prev=drag.pinch||d;centerZoom(zoom*d/prev,(a[0]+b[0])/2-c.getBoundingClientRect().left,(a[1]+b[1])/2-c.getBoundingClientRect().top);drag.pinch=d;drag.dist=100;follow=false;}else if(drag){const d=Math.hypot(e.clientX-drag.start[0],e.clientY-drag.start[1]);drag.dist=Math.max(drag.dist,d);if(d>9&&!follow){camX=drag.x+e.clientX-drag.start[0];camY=drag.y+e.clientY-drag.start[1];limit();}}};
  c.onpointerup=e=>{const tapped=drag&&drag.dist<9&&pointers.size===1;const r=c.getBoundingClientRect();pointers.delete(e.pointerId);if(tapped){const [a,b]=screenToWorld(e.clientX-r.left,e.clientY-r.top);if(legal(a,b))target=[a,b];}if(!pointers.size)drag=null;else if(drag)drag.pinch=null;};
  c.onpointercancel=e=>{pointers.delete(e.pointerId);if(!pointers.size)drag=null;};
  c.addEventListener("wheel",e=>{e.preventDefault();const r=c.getBoundingClientRect();centerZoom(zoom*Math.exp(-e.deltaY*.002),e.clientX-r.left,e.clientY-r.top);},{passive:false});
  raf=requestAnimationFrame(draw);
}
