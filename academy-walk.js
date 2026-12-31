// Eight-view articulated walk. All textures come from the approved resting sprite.
function createAcademyWalk(atlas){
 const cache=new Map(), tau=Math.PI*2;
 function part(view,points){
   const canvas=document.createElement('canvas');
   canvas.width=192;canvas.height=304;
   const g=canvas.getContext('2d');
   g.beginPath();
   for(const [x,y] of points)g.lineTo(x,y);
   g.closePath();g.save();g.clip();
   g.drawImage(atlas,0,view*304,192,304,0,0,192,304);
   g.restore();return canvas;
 }
 // These eight immutable layers use fixed views across all directions.
 let shared;
 function prepare(d){
   const upper=[[[25,20],[165,20],[165,165],[25,165]],
     [[20,20],[165,20],[165,165],[136,165],[100,167],[20,166]],
     [[20,20],[160,20],[160,167],[20,167]],
     [[15,20],[160,20],[160,118],[115,118],[114,167],[15,167]],
     [[16,20],[172,20],[172,157],[16,157]]];
   const capes=[
    [[26,125],[53,132],[57,156],[71,168],[72,193],[66,260],[25,260]],
    [[18,135],[64,117],[76,174],[69,256],[16,256]],
    [[22,145],[70,109],[85,106],[85,175],[76,182],[73,256],[22,256]],
    [[22,148],[77,112],[110,103],[111,175],[106,177],[93,187],[75,204],[72,250],[20,260]],
    [[26,132],[166,132],[166,249],[126,249],[118,234],[115,216],[96,222],[77,216],[72,234],[65,249],[26,249]]];
   if(!shared){
   function shade(img){
     const layer=document.createElement('canvas');layer.width=192;layer.height=304;
     const c=layer.getContext('2d');c.drawImage(img,0,0);c.globalCompositeOperation='source-atop';c.fillStyle='rgba(40,18,8,.27)';c.fillRect(0,0,192,304);return layer;
   }
   const cuff=part(0,[[76,110],[78,127],[74,136],[75,146],[69,154],[71,164],[68,168],[61,165],[59,152],[51,147],[53,137],[61,132]]);
   const lining=part(4,[[62,137],[130,137],[130,183],[96,203],[62,183]]);
   const arm=part(2,[[98,110],[101,126],[105,135],[111,141],[111,150],[108,153],[110,167],[99,167],[98,156],[90,153],[86,144],[90,136],[88,132]]);
   const boot=part(2,[[94,192],[112,194],[113,205],[108,215],[105,238],[110,249],[121,257],[121,271],[92,271],[88,253],[91,239],[90,211]]);
   const straight=part(0,[[96,191],[118,191],[115,207],[114,269],[101,269],[99,226],[97,211]]);
   const thigh=part(0,[[74,165],[96,165],[95,188],[91,191],[82,191],[79,188]]);
   shared={farBoot:shade(boot),farThigh:shade(thigh),cuff,lining,arm,boot,straight,thigh};
   }
   const body=part(d,upper[d]),cape=part(d,capes[d]);
   const g=body.getContext('2d');
   // Rebuild a narrow strip of fabric beneath the swinging sleeve.
   if(d===0){
     for(const mirror of [0,1]){
       g.save();if(mirror){g.translate(192,0);g.scale(-1,1)}
       g.beginPath();g.moveTo(77,108);g.lineTo(79,136);g.lineTo(72,171);g.lineTo(58,172);g.lineTo(49,146);g.closePath();g.clip();
       g.drawImage(atlas,80,4*304+159,12,25,48,107,31,66);g.fillStyle="rgba(24,16,6,.45)";g.fillRect(48,108,31,65);g.restore();
     }
   }
   if(d===1||d===2){
     const x=d===1?77:99;
     g.save();g.beginPath();g.moveTo(x,110);g.lineTo(x+7,131);g.lineTo(x+14,144);g.lineTo(x+11,167);g.lineTo(x-12,167);g.lineTo(x-15,142);g.closePath();g.clip();
     g.drawImage(atlas,80,103,30,62,x-16,108,32,60);g.restore();
   }
   if(d===3){
     g.save();g.beginPath();g.moveTo(98,126);g.lineTo(115,119);g.lineTo(132,167);g.lineTo(102,167);g.closePath();g.clip();
     g.drawImage(atlas,78,126,37,39,96,122,39,47);g.restore();
   }
   return {body,cape};

 }
 function draw(ctx,dir,cycle,px,py,scale){
   const d=dir>4?8-dir:dir;
   if(!cache.has(d))cache.set(d,prepare(d));
   const {farBoot,farThigh,cuff,lining,arm,boot,straight,thigh}=shared;
   const {body,cape}=cache.get(d);
   const side=Math.sin(d*Math.PI/4),front=Math.cos(d*Math.PI/4);
   const phase=cycle%1, swing=Math.cos(tau*phase);
   const rise=2.1*Math.cos(2*tau*(phase-.055));
   const sway=1.6*front*Math.sin(tau*phase);
   const hip=[96,97,96,102,96][d]+sway;
   const root=144+rise;
   ctx.save();ctx.translate(px,py);ctx.scale(dir>4?-scale:scale,scale);ctx.translate(-96,-267);
   function layer(img,x,y,a,dx=0,dy=0,sx=1,sy=1){
     ctx.save();ctx.translate(x+dx,y+dy);ctx.rotate(a);ctx.scale(sx,sy);ctx.drawImage(img,-x,-y);ctx.restore();
   }
   function leg(which){
     const t=(phase+which*.5)%1, u=Math.max(0,(t-.5)*2);
     const lift=Math.sin(u*Math.PI)**2;
     // Match foot velocity across toe-off and the next heel strike.
     const stride=t<.5?1-4*t:-1-2*u+12*u*u-8*u*u*u;
     const hx=hip+(which?-1:1)*front*10;
     const foot=hx+side*(36*stride-6*lift)+(which?1:-1)*front*(2+3*lift);
     const sole=267+front*stride*6-(12+6*side)*lift;
     const ankle=sole-12, vx=foot-hx,vy=ankle-root;
     const dist=Math.hypot(vx,vy);
     const bend=side*Math.sqrt(Math.max(0,56*56-dist*dist*.25));
     const kx=hx+vx*.5+bend*vy/dist,ky=root+vy*.5-bend*vx/dist;
     const a=-Math.atan2(kx-hx,ky-root),b=-Math.atan2(foot-kx,ankle-ky);
     ctx.save();ctx.translate(hx,root);ctx.rotate(a);
     ctx.scale(1.04,(Math.hypot(kx-hx,ky-root)+3)/25);ctx.drawImage(which===0&&d%4?farThigh:thigh,-85,-165);ctx.restore();
     const profile=d!==0&&d!==4;
     const bx=profile?100:108;
     ctx.save();ctx.translate(foot,ankle-(profile?Math.max(0,Math.sin(b)*16-1):0));ctx.rotate(b);
     ctx.scale(1,Math.hypot(foot-kx,ankle-ky)/62);
     ctx.drawImage(profile?(which?boot:farBoot):straight,-bx,-(profile?257:255));ctx.restore();
   }
   function sleeve(sign){
     const x=[96,85,96,109,96][d], strength=sign*swing;
     const angle=-(.54*strength+.10)*side;
     layer(arm,97,111,angle,x-97+strength*2*side,rise-3*Math.max(0,strength),1,1-.10*Math.max(0,strength));
   }
   const drift=.15*side+.045*Math.sin(2*tau*phase-.9);
   if(d===2)sleeve(-1);
   if(d<3)layer(cape,81,120,drift,0,rise);
   if(!d){ctx.save();ctx.translate(192,0);ctx.scale(-1,1);layer(cape,81,120,-drift,0,rise);ctx.restore()}
   if(d<2)layer(lining,96,137,d ? .16 : 0,0,rise,d ? .72 : .90,1.34);
   leg(0);leg(1);
   layer(body,96,106,0,sway*.5,rise);
   if(d===3||d===4)layer(cape,90,120,drift,0,rise);
   if(d>0&&d<4)sleeve(1);
   if(!d)for(const m of [0,1]){
     ctx.save();if(m){ctx.translate(192,0);ctx.scale(-1,1)}
     const a=m?-swing:swing;
     layer(cuff,76,111,-.17*a,0,rise,1,1-.28*Math.max(0,a));ctx.restore();
   }
   ctx.restore();
 }

 // Platformer-only articulated animation. No changes to the academy's original walk.
 // Angles are radians; the original approved profile textures are reused.
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 const mix=(a,b,t)=>a+(b-a)*t;
 function actionPose(name,t,phase,impact=1){
   t=clamp(t,0,1);const wave=Math.sin(tau*phase),opp=Math.cos(tau*phase);
   const p={hip:144,lean:0,cape:.12,feet:[[-15,267],[17,267]],arms:[-.1,.1],bend:[1,1],turn:0,bob:0};
   switch(name){
    case 'walk':case 'run':{const fast=name==='run',stride=fast?43:31;const step=i=>{const u=(phase+i*.5)%1,lift=u<.5?0:Math.sin((u-.5)*2*Math.PI)**2;const swing=u<.5?1-4*u:-Math.cos((u-.5)*2*Math.PI);return [stride*swing,267-(fast?26:15)*lift]};p.feet=[step(0),step(1)];p.hip=144+(fast?3:2)*Math.cos(2*tau*phase);p.arms=[wave*(fast?.88:.53),-wave*(fast?.88:.53)];p.lean=fast?.13:.035;p.cape=(fast?.37:.16)+.07*opp;break;}
    case 'idle':p.hip=144+.65*wave;p.arms=[-.08+.018*wave,.08-.018*wave];p.cape=.10+.025*wave;break;
    case 'crouch':p.hip=169;p.feet=[[-18,267],[20,267]];p.arms=[.22,-.35];p.lean=.16;break;
    case 'push':p.hip=147;p.feet=[[-21+wave*18,267-Math.max(0,opp)*12],[24-wave*18,267-Math.max(0,-opp)*12]];p.arms=[-1.42,-1.62];p.lean=.26;p.cape=.18;break;
    case 'pullup':{const k=Math.sin(Math.PI*t);p.hip=144+20*k;p.feet=[[-20,267-33*k],[22,267-24*k]];p.arms=[-2.55*(1-t),-2.15*(1-t)];p.lean=.15*k;break;}
    case 'hurt':p.hip=144;p.feet=[[-26,252],[16,242]];p.arms=[.76,-1.1];p.lean=-.18;p.cape=.30;break;
    case 'double':p.hip=143;p.feet=[[-18,222],[28,217]];p.arms=[-1.25,-1.65];p.lean=.06;p.cape=.42;break;
    case 'wallJump':p.hip=142;p.feet=[[-33,248],[26,229]];p.arms=[-1.42,-.45];p.lean=.20;p.cape=.32;break;
    case 'swimUp':p.hip=144;p.turn=.36+.08*wave;p.feet=[[-14+wave*13,256+opp*12],[14-wave*13,256-opp*12]];p.arms=[-1.80+.8*wave,-1.80-.8*wave];p.cape=.33;break;
    case 'dive':p.hip=144;p.turn=2.02+.08*wave;p.feet=[[-15+wave*12,253+opp*10],[15-wave*12,253-opp*10]];p.arms=[-1.65+.65*wave,-1.65-.65*wave];p.cape=.50;break;
    case 'cast':p.arms=[-.35,-1.55];p.feet=[[-18,267],[21,267]];p.lean=.12;p.cape=.23;break;
    case 'takeoff':{const k=Math.sin(Math.PI*t);p.hip=144+12*k-6*t;p.lean=.10*k;p.feet=[[-20,267],[15,267-18*t]];p.arms=[.6*k-.75*t,.4*k-.5*t];p.cape=.18+.24*t;break;}
    case 'rise':p.hip=142;p.feet=[[-27,249],[33,228]];p.arms=[-.72,-1.15];p.lean=.08;p.cape=.27;break;
    case 'apex':p.hip=143;p.feet=[[-34,233],[30,242]];p.arms=[-.44,-.8];p.lean=.02;p.cape=.33;break;
    case 'fall':p.hip=143;p.feet=[[-17,261],[24,249]];p.arms=[-.90,-.55];p.lean=.09;p.cape=.43;break;
    case 'land':{const k=Math.sin(Math.PI*Math.pow(t,.63))*impact;p.hip=144+25*k;p.feet=[[-18,267],[18,267]];p.lean=.17*k;p.arms=[-.3*k,.52*k];p.cape=.10+.22*k;break;}
    case 'swim':p.hip=144;p.turn=1.24+.09*wave;p.feet=[[-17+wave*19,249+opp*13],[17-wave*19,249-opp*13]];p.arms=[-1.25+1.05*wave,-1.25-1.05*wave];p.cape=.47+.12*wave;p.bob=opp*1.6;break;
    case 'float':p.hip=144;p.turn=.26;p.feet=[[-13+wave*13,256+opp*7],[15-wave*13,256-opp*7]];p.arms=[-.42+wave*.3,-.42-wave*.3];p.cape=.27+.08*wave;p.bob=wave*2;break;
    case 'climb':p.hip=144;p.feet=[[-15,238+wave*19],[19,238-wave*19]];p.arms=[-2.25+.52*wave,-2.25-.52*wave];p.cape=.06;p.lean=.05;break;
    case 'hang':p.hip=144;p.feet=[[-13,249],[19,240]];p.arms=[-2.7,-2.35];p.cape=.02;break;
    case 'swing':p.hip=143;p.feet=[[-28,247],[21,226]];p.arms=[-2.7,-2.4];p.cape=.30+.12*wave;break;
    case 'glide':p.hip=144;p.feet=[[-30,254],[16,242]];p.arms=[-.95,-1.35];p.cape=.57;p.lean=.10;break;
    case 'slide':p.hip=174;p.feet=[[-35,267],[42,267]];p.arms=[.68,-.65];p.lean=.30;p.cape=.34;break;
    case 'dash':p.hip=143;p.feet=[[-35,254],[28,231]];p.arms=[.55,-1.05];p.lean=.32;p.cape=.72;break;
    case 'pound':p.hip=144;p.feet=[[-7,267],[12,264]];p.arms=[-.85,-.95];p.cape=.48;break;
    default:break;
   }return p;
 }
 function blendPose(a,b,t){
   if(!a)return b;const r={};for(const k of ['hip','lean','cape','turn','bob'])r[k]=mix(a[k],b[k],t);
   for(const k of ['arms','bend'])r[k]=a[k].map((x,i)=>mix(x,b[k][i],t));
   r.feet=a.feet.map((v,i)=>v.map((x,j)=>mix(x,b.feet[i][j],t)));return r;
 }
 draw.actionPose=actionPose;
 draw.blendPose=blendPose;
 draw.action=function(ctx,dir,pose,px,py,scale){
   const d=2;if(!cache.has(d))cache.set(d,prepare(d));
   const {farBoot,farThigh,arm,boot,thigh}=shared,{body,cape}=cache.get(d);
   const h=pose.hip,lean=pose.lean;
   ctx.save();ctx.translate(px,py);
   ctx.scale(dir===6?-scale:scale,scale);
   // Rotate swimming about the torso rather than the soles.
   if(pose.turn){ctx.translate(0,-95);ctx.rotate(pose.turn);ctx.translate(0,95)}
   ctx.translate(-96,-267+pose.bob);
   function layer(img,x,y,a,dx=0,dy=0,sx=1,sy=1){ctx.save();ctx.translate(x+dx,y+dy);ctx.rotate(a);ctx.scale(sx,sy);ctx.drawImage(img,-x,-y);ctx.restore()}
   function leg(i){
     const hx=96+(i?3:-3),hy=h,fx=96+pose.feet[i][0],fy=pose.feet[i][1]-12;
     let vx=fx-hx,vy=fy-hy,dist=Math.max(1,Math.hypot(vx,vy));
     const bend=Math.sqrt(Math.max(0,56*56-dist*dist*.25))*(pose.bend[i]||1);
     const kx=hx+vx*.5+bend*vy/dist,ky=hy+vy*.5-bend*vx/dist;
     const a=-Math.atan2(kx-hx,ky-hy),b=-Math.atan2(fx-kx,fy-ky);
     ctx.save();ctx.translate(hx,hy);ctx.rotate(a);ctx.scale(1.03,(Math.hypot(kx-hx,ky-hy)+3)/25);ctx.drawImage(i?thigh:farThigh,-85,-165);ctx.restore();
     ctx.save();ctx.translate(fx,fy-Math.max(0,Math.sin(b)*16-1));ctx.rotate(b);ctx.scale(1,Math.hypot(fx-kx,fy-ky)/62);ctx.drawImage(i?boot:farBoot,-100,-257);ctx.restore();
   }
   function sleeve(i){layer(arm,97,111,pose.arms[i],i?0:-6,h-144,1,1)}
   sleeve(0);layer(cape,81,120,pose.cape,0,h-144);
   leg(0);leg(1);
   layer(body,96,144,lean,0,h-144);sleeve(1);
   ctx.restore();
 };
 draw.dispose=()=>{
   for(const set of [...cache.values(),shared||{}]){
     for(const canvas of Object.values(set))canvas.width=canvas.height=0;
   }
   cache.clear();shared=null;
 };
 return draw;
}


/* New approved heroine: original cutout, articulated 2.5D platformer poses.
   Canonical 500 x 772 coordinates. All visible textures come from the approved portrait. */
function createApprovedHeroineRig(img){
 const W=500,H=772,CX=276,FY=768,all=[];
 const canvas=()=>{const c=document.createElement('canvas');c.width=250;c.height=386;all.push(c);const g=c.getContext('2d');g.scale(.5,.5);return [c,g]};
 const path=(g,p)=>{g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath()};
 const art=(g)=>g.drawImage(img,0,0,W,H);
 const mask=p=>{const [c,g]=canvas();path(g,p);g.clip();art(g);return c};
 const armPolys=[[[232,294],[245,306],[248,350],[244,382],[231,400],[230,420],[235,445],[232,465],[218,469],[201,459],[196,447],[199,412],[196,399],[181,387],[182,370],[197,338],[215,308]],[[337,292],[356,307],[370,332],[386,358],[396,381],[396,394],[387,403],[388,413],[399,430],[396,446],[387,458],[372,461],[370,450],[376,429],[371,410],[367,401],[352,389],[347,371],[340,345]]];
 const thighPolys=[[[240,447],[298,451],[288,488],[280,522],[277,541],[245,546],[231,532],[238,493]],[[299,451],[346,450],[339,482],[326,517],[320,542],[288,543],[283,530],[290,493]]];
 const bootPolys=[[[231,516],[243,525],[276,535],[291,556],[284,590],[271,653],[276,694],[292,722],[294,753],[282,769],[233,765],[207,752],[203,717],[215,662],[215,595],[209,558],[216,530]],[[298,526],[320,523],[338,540],[341,565],[323,608],[315,650],[313,695],[334,718],[341,743],[333,759],[293,759],[278,749],[287,720],[271,693],[281,654],[286,593],[283,563]]];
 const arms=armPolys.map(mask),thighs=thighPolys.map(mask),boots=bootPolys.map(mask);
 const skirt=mask([[230,365],[259,355],[330,357],[350,378],[374,430],[370,448],[335,460],[300,462],[260,455],[232,451]]);
 const [base,b]=canvas();art(b);
 // Replace only the occluded regions behind the moving limbs, sampling the same cape fabric.
 for(const [i,p] of [...armPolys,...thighPolys,...bootPolys].entries()){
  b.save();path(b,p);b.clip();b.clearRect(0,0,W,H);
  if(i<2){b.drawImage(img,img.width*.34,img.height*.60,img.width*.04,img.height*.15,174,290,235,185)}
  else {b.save();b.beginPath();b.rect(192,445,157,191);b.clip();b.drawImage(img,img.width*.34,img.height*.63,img.width*.055,img.height*.15,192,445,157,191);b.restore()}
  b.restore();
 }
 b.clearRect(192,705,169,67);
 b.clearRect(202,642,123,63);
 const hips=[[263,453],[316,453]],knees=[[257,540],[310,540]],soles=[[251,767],[307,758]],shoulders=[[229,301],[346,307]];
 const draw=(g,c)=>g.drawImage(c,0,0,W,H);
 function segment(g,c,srcA,srcB,a,z){const av=Math.atan2(srcB[1]-srcA[1],srcB[0]-srcA[0]),bv=Math.atan2(z[1]-a[1],z[0]-a[0]);const ratio=Math.hypot(z[0]-a[0],z[1]-a[1])/Math.max(1,Math.hypot(srcB[0]-srcA[0],srcB[1]-srcA[1]));g.save();g.translate(...a);g.rotate(bv);g.scale(Math.max(.72,Math.min(1.3,ratio)),1);g.rotate(-av);g.translate(-srcA[0],-srcA[1]);draw(g,c);g.restore()}
 function render(g,dir,p,x,y,height,name='idle'){
  g.save();g.translate(x,y);const k=height/FY;g.scale(dir===6?-k:k,k);
  if(name==='idle'||!p){g.drawImage(img,-CX,-FY,W,H);g.restore();return}
  const shift=Math.max(-28,Math.min(80,(p.hip-144)*2.5)),lean=p.lean*.75;
  if(p.turn){g.translate(0,-FY*.51);g.rotate(p.turn);g.translate(0,FY*.51)}
  g.translate(-CX,-FY);const bodyTransform=()=>{g.translate(CX,453+shift);g.rotate(lean);g.translate(-CX,-453)};
  g.save();bodyTransform();draw(g,base);g.restore();
  for(const i of [1,0]){
   const hip=[hips[i][0]+Math.sin(lean)*3,hips[i][1]+shift],offset=p.feet[i];
   const sole=[soles[i][0]+(offset[0]-(i?17:-15))*2.2,soles[i][1]+(offset[1]-267)*2.35];
   const dx=sole[0]-hip[0],dy=sole[1]-hip[1],d=Math.max(1,Math.hypot(dx,dy)),L1=92,L2=228;
   const a=Math.max(0,Math.min(L1,(L1*L1-L2*L2+d*d)/(2*d))),h=Math.sqrt(Math.max(0,L1*L1-a*a));
   const knee=[hip[0]+dx/d*a+dy/d*h,hip[1]+dy/d*a-dx/d*h];
   segment(g,thighs[i],hips[i],knees[i],hip,knee);segment(g,boots[i],knees[i],soles[i],knee,sole);
  }
  g.save();bodyTransform();draw(g,skirt);
  for(const i of [1,0]){g.save();g.translate(...shoulders[i]);g.rotate(p.arms[i]*.96);g.translate(-shoulders[i][0],-shoulders[i][1]);draw(g,arms[i]);g.restore()}
  g.restore();g.restore();
 }
 render.dispose=()=>{for(const c of all)c.width=c.height=0;all.length=0};return render;
}

// Common renderer for the approved heroine in the academy rooms.
// The current artwork has a single three-quarter view. Movement still supports eight
// directions; until real rear/side assets exist, face left or right using this same art.
// Approved full-body eight-direction frames. No limb stretching.
/* Interim two-foot cycle, made from the approved static artwork.
 * Only rigid transforms; no limb stretching, full-body image regeneration, or mirroring.
 * The true 16 independently drawn poses are still a separate art task. */
function makeTwoFootWalk(staticImage,dir,running=false){
 const specs=[
 {p:[[56,166],[72,166],[72,222],[55,222]],q:[[72,166],[88,166],[88,222],[72,222]],a:[64,168],b:[80,168]},
 {p:[[56,166],[72,166],[73,190],[75,202],[81,209],[81,222],[55,222]],e:[[55,167],[85,167],[85,198],[94,207],[94,223],[54,223]],a:[65,168],b:[77,168]},
 {p:[[55,166],[75,166],[76,192],[80,202],[90,207],[90,222],[55,222]],e:[[55,167],[78,167],[78,191],[92,205],[92,223],[54,223]],a:[66,168],b:[61,166]},
 {p:[[65,183],[82,180],[83,198],[94,207],[95,222],[65,222]],e:[[53,190],[65,185],[82,180],[84,198],[97,208],[97,223],[53,223]],a:[74,184],b:[64,187]},
 {p:[[55,187],[71,187],[71,222],[55,222]],q:[[71,187],[87,187],[87,222],[71,222]],a:[63,188],b:[79,188]},
 {p:[[66,186],[81,188],[82,221],[46,221],[46,209],[58,201]],e:[[49,188],[85,186],[88,223],[45,223],[45,208],[57,199]],a:[72,188],b:[81,188]},
 {p:[[56,167],[84,167],[86,222],[48,222],[48,207],[58,200]],e:[[55,167],[87,167],[88,223],[46,223],[46,207],[56,198]],a:[72,168],b:[79,167]},
 {p:[[67,168],[86,168],[87,222],[57,222],[57,209],[65,199]],e:[[55,168],[88,168],[90,223],[46,223],[46,209],[56,198]],a:[76,169],b:[64,169]}
 ];
 const s=specs[dir],W=144,H=232,F=staticImage.naturalWidth===288?2:1,create=()=>{const c=document.createElement('canvas');c.width=W*F;c.height=H*F;return c};
 const context=(c,opts)=>{const q=c.getContext('2d',opts);q.scale(F,F);q.imageSmoothingEnabled=true;q.imageSmoothingQuality='high';return q};
 const src=create(),g=context(src);g.drawImage(staticImage,0,dir*H*F,W*F,H*F,0,0,W,H);
 const poly=(ctx,pts)=>{ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath()};
 const patch=pts=>{const c=create(),q=context(c);poly(q,pts);q.clip();q.drawImage(src,0,0,W,H);return c};
 const near=patch(s.p),far=s.q?patch(s.q):patch(s.p);
 if(!s.q){const q=far.getContext('2d');q.setTransform(F,0,0,F,0,0);q.globalCompositeOperation='source-atop';q.fillStyle='rgba(20,12,8,.13)';q.fillRect(0,0,W,H)}
 const body=create(),b=context(body);b.drawImage(src,0,0,W,H);b.globalCompositeOperation='destination-out';b.fillStyle='#000';for(const p of s.e?[s.e]:[s.p,s.q]){poly(b,p);b.fill()}
 const side=Math.sin(dir*Math.PI/4),depth=Math.cos(dir*Math.PI/4),front=dir===0||dir===4;
 function foot(phase){let t=((phase%1)+1)%1,stance=t<(running?.48:.57);const support=running?.48:.57,u=stance?t/support:(t-support)/(1-support);return {stride:stance?1-2*u:-Math.cos(Math.PI*u),lift:stance?0:Math.sin(Math.PI*u)}}
 const frames=[];
 for(let i=0;i<16;i++){
   const phase=i/16,legs=[foot(phase),foot(phase+.5)],f=create(),q=context(f,{willReadFrequently:true});
   const bob=(running?1.8:.7)*(1-Math.cos(4*Math.PI*phase));
   const put=(img,origin,pivot,pose,index)=>{
     const shiftX=side*(running?4:1.5)*pose.stride+(front?(index?1:-1)*.7:0),shiftY=depth*(running?6:4)*pose.stride-pose.lift*(running?15:front?7:9);
     const angle=-side*(running?.56:.37)*pose.stride+(front?(index?1:-1)*.025:0);
     q.save();q.translate(pivot[0]+shiftX,pivot[1]+shiftY+bob);q.rotate(angle);q.translate(-origin[0],-origin[1]);q.drawImage(img,0,0,W,H);q.restore();
   };
   put(far,s.q?s.b:s.a,s.b,legs[1],1);put(near,s.a,s.a,legs[0],0);
   q.drawImage(body,0,bob,W,H);
   const rw=W*F,rh=H*F,pix=q.getImageData(0,0,rw,rh).data;let anchor=H-1;
   outer:for(let y=rh-1;y>=0;y--)for(let x=0;x<rw;x++)if(pix[(y*rw+x)*4+3]>128){anchor=(y+1)/F;break outer}
   frames.push({image:f,anchor});
 }
 for(const temporary of [src,near,far,body])temporary.width=temporary.height=0;
 return frames;
}

/* Side locomotion: independent rigid thigh and shin transforms, fixed scale and ground anchor.
 * Preserve the approved HD body. Only the hidden second leg is reconstructed. */
function makeSideRun(staticImage,dir,running=true,variant='ground'){
 const W=144,H=232,F=staticImage.naturalWidth===288?2:1,sign=dir===2?1:-1;
 const spec=dir===2?{
  hip:[75,139],knee:[74,162],ankle:[68,205],sole:[[57,220],[88,220]],ground:221,
  thigh:[[66,139],[83,139],[81,154],[79,165],[67,165],[66,153]],
  boot:[[66,158],[80,158],[83,162],[83,169],[78,174],[77,190],[76,199],[80,204],[88,210],[90,218],[88,222],[57,222],[56,213],[57,202],[60,197],[60,180],[65,175],[65,170],[64,165]]
 }:{
  hip:[69,139],knee:[68,162],ankle:[77,205],sole:[[55,220],[87,220]],ground:222,
  thigh:[[59,139],[77,139],[78,154],[77,165],[65,165],[62,153]],
  boot:[[65,158],[78,158],[79,169],[84,173],[85,190],[85,199],[88,204],[89,218],[87,222],[54,222],[52,218],[53,210],[61,204],[65,197],[65,181],[64,175],[62,171],[62,164]]
 };
 const make=()=>{const c=document.createElement('canvas');c.width=W*F;c.height=H*F;return c};
 const ctx=c=>{const q=c.getContext('2d');q.scale(F,F);q.imageSmoothingEnabled=true;q.imageSmoothingQuality='high';return q};
 const polygon=(q,p)=>{q.beginPath();p.forEach(([x,y],i)=>i?q.lineTo(x,y):q.moveTo(x,y));q.closePath()};
 const src=make(),s=ctx(src);s.drawImage(staticImage,0,dir*H*F,W*F,H*F,0,0,W,H);
 const patch=p=>{const c=make(),q=ctx(c);polygon(q,p);q.clip();q.drawImage(src,0,0,W,H);return c};
 const thigh=patch(spec.thigh),boot=patch(spec.boot),body=make(),b=ctx(body);
 b.drawImage(src,0,0,W,H);b.globalCompositeOperation='destination-out';for(const p of [spec.thigh,spec.boot]){polygon(b,p);b.fill()}
 b.clearRect(51,198,45,34);
 const darken=c=>{const q=c.getContext('2d');q.save();q.setTransform(1,0,0,1,0,0);q.globalCompositeOperation='source-atop';q.fillStyle='rgba(29,20,12,.18)';q.fillRect(0,0,c.width,c.height);q.restore()};
 const farThigh=patch(spec.thigh),farBoot=patch(spec.boot);darken(farThigh);darken(farBoot);
 const hypot=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]),angle=(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0]);
 const L1=hypot(spec.hip,spec.knee),L2=hypot(spec.knee,spec.ankle),A1=angle(spec.hip,spec.knee),A2=angle(spec.knee,spec.ankle);
 const crouching=variant==='crouch',airborne=variant==='air';
 const stance=crouching?.68:running?.49:.60,clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
 function solve(hip,ax,ay){
   let dx=ax-hip[0],dy=ay-hip[1],raw=Math.hypot(dx,dy)||1,d=clamp(raw,Math.abs(L2-L1)+.01,L1+L2-.02);dx/=raw;dy/=raw;
   const ankle=[hip[0]+dx*d,hip[1]+dy*d],along=(L1*L1-L2*L2+d*d)/(2*d),bend=Math.sqrt(Math.max(0,L1*L1-along*along));
   const knee=[hip[0]+dx*along+sign*dy*bend,hip[1]+dy*along-sign*dx*bend];
   return {hip,knee,ankle};
 }
 // Flight poses in degrees, measured from vertical in the direction of travel.
 // The thigh and shin lengths are identical to the already approved ground gait.
 const leapKeys=[
   [9,1,-29,-12,12], [18,-12,-30,-38,11], [38,-28,-18,-56,8],
   [49,-37,-2,-62,5], [60,-41,18,-65,2], [66,-48,32,-66,-1],
   [61,-44,31,-60,-2], [52,-39,23,-53,0], [40,-31,12,-43,3],
   [28,-18,-1,-30,5], [19,-9,-8,-20,7], [12,-3,-9,-9,8]
 ];
 const rad=d=>d*Math.PI/180;
 function leapLeg(frame,far){
   const k=leapKeys[Math.max(0,Math.min(11,frame))],i=far?2:0;
   const hip=[spec.hip[0]+(far?-sign*3:0),spec.hip[1]+(far?-1:0)];
   const a=rad(k[i]),b=rad(k[i+1]);
   const knee=[hip[0]+sign*Math.sin(a)*L1,hip[1]+Math.cos(a)*L1];
   const ankle=[knee[0]+sign*Math.sin(b)*L2,knee[1]+Math.cos(b)*L2];
   return {hip,knee,ankle};
 }
 function bodyDrop(frame){
   if(crouching)return 30;
   // Frames 12..15 are a short, physical knee bend on landing, not a rescale.
   if(airborne&&frame>=12)return [13,9,4,0][frame-12];
   return 0;
 }
 function pose(t,far,frame){
   if(airborne&&frame<12)return leapLeg(frame,far);
   t=((t%1)+1)%1;const support=t<stance,u=support?t/stance:(t-stance)/(1-stance);
   let stride=support?1-2*u:-Math.cos(Math.PI*u),lift=support?0:Math.pow(Math.sin(Math.PI*u),1.25)*(crouching?6:running?19:10);
   let reach=crouching?11:running?24:15;
   if(airborne){
     // Both feet approach the floor during the short landing compression.
     reach=12;stride=far?-.42:.40;lift=0;
   }
   const hip=[spec.hip[0]+(far?-sign*3:0),spec.hip[1]+bodyDrop(frame)+(far?-1:0)];
   const ax=hip[0]+sign*(stride*reach-2),floor=spec.ground-lift-(far?1:0);
   let ay=floor-15,leg;
   for(let j=0;j<5;j++){
     leg=solve(hip,ax,ay);const a=angle(leg.knee,leg.ankle)-A2;
     const bottom=Math.max(...spec.sole.map(([x,y])=>leg.ankle[1]+(x-spec.ankle[0])*Math.sin(a)+(y-spec.ankle[1])*Math.cos(a)));
     ay+=clamp(floor-bottom,-6,6);
   }
   return solve(hip,ax,ay);
 }
 const segment=(q,img,from,to,origin,baseAngle)=>{q.save();q.translate(...from);q.rotate(angle(from,to)-baseAngle);q.translate(-origin[0],-origin[1]);q.drawImage(img,0,0,W,H);q.restore()};
 const frames=[];
 for(let i=0;i<16;i++){
   const f=make(),q=ctx(f),phase=i/16;
   const drawLeg=(leg,t,u)=>{segment(q,t,leg.hip,leg.knee,spec.hip,A1);segment(q,u,leg.knee,leg.ankle,spec.knee,A2)};
   drawLeg(pose(phase+.5,true,i),farThigh,farBoot);drawLeg(pose(phase,false,i),thigh,boot);
   // All actions share the same source, scale and nominal foot anchor.
   // Lower the hips for a crouch/landing, never shrink the body.
   q.save();q.translate(spec.hip[0],spec.hip[1]+bodyDrop(i));q.rotate(sign*(crouching?.12:airborne?rad(i<12?leapKeys[i][4]:[10,7,4,1][i-12]):running?.075:.025));q.translate(-spec.hip[0],-spec.hip[1]);q.drawImage(body,0,0,W,H);q.restore();frames.push({image:f,anchor:spec.ground});
 }
 for(const c of [src,thigh,boot,farThigh,farBoot,body])c.width=c.height=0;
 return frames;
}

const approvedHeroineFrames=(()=>{
 const correctedWalk=new Map();
 const names=['static-hd','static','walk','idle','run','jump','swim','climb'],images={};let started=false;
 const request=name=>{if(!names.includes(name)||images[name])return;const im=new Image();im.decoding='async';images[name]=im;im.src='./heroine-frames/'+name+'.webp';};
 const load=()=>{if(started)return;started=true;request('static-hd');request('static');};
 const ready=name=>{const im=images[name];return !!(im?.complete&&im.naturalWidth===(name==='static-hd'?288:name==='static'?144:1152)&&im.naturalHeight===(name==='static-hd'?3712:1856))};
 const groundRows={
 static:[[221],[222],[221],[221],[221],[221],[222],[221]],
 idle:[[221,221,221,221,221,221,221,221],[221,221,221,221,221,221,221,221],[221,221,221,221,221,221,221,221],[221,221,220,221,221,221,221,221],[221,221,221,221,221,221,221,221],[221,221,221,221,221,221,221,221],[221,221,221,221,221,221,221,221],[221,221,221,221,221,221,221,221]],
 walk:[[221,221,221,221,221,221,221,221],[221,221,220,221,221,221,221,221],[221,221,220,220,220,221,221,221],[221,221,220,221,221,221,220,221],[221,221,221,221,221,221,221,220],[221,221,221,221,221,221,221,221],[221,221,221,221,221,221,221,221],[221,220,221,221,221,221,221,221]]
 };
 const groundX=[72,73,74,73.5,72,70,69,70];
 function draw(ctx,name,dir,frame,x,y,height){
   load();
   if(['walk','run','platform-walk','platform-crouch','platform-air'].includes(name)){
     const running=name==='run',row=((Math.round(dir)%8)+8)%8;
     if(ready('static-hd')||ready('static')){
       try{
         const source=ready('static-hd')?'static-hd':'static',key=source+':'+row+':'+name;
         if(source==='static-hd'){for(const mode of ['walk','run','platform-walk','platform-crouch','platform-air']){const lowKey='static:'+row+':'+mode;for(const f of correctedWalk.get(lowKey)||[])f.image.width=f.image.height=0;correctedWalk.delete(lowKey)}}
         if(!correctedWalk.has(key)){
           // Bound the HD pose cache to four action/direction combinations (~34 MB RGBA).
           while(correctedWalk.size>=4){const first=correctedWalk.keys().next().value;for(const f of correctedWalk.get(first))f.image.width=f.image.height=0;correctedWalk.delete(first)}
           correctedWalk.set(key,name!=='walk'&&(row===2||row===6)?makeSideRun(images[source],row,running,name==='platform-crouch'?'crouch':name==='platform-air'?'air':'ground'):makeTwoFootWalk(images[source],row,running));
         }
         const frames=correctedWalk.get(key);correctedWalk.delete(key);correctedWalk.set(key,frames);
         const pose=frames[((Math.floor(frame)%16)+16)%16],k=height/196;
         ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
         ctx.drawImage(pose.image,x-groundX[row]*k,y-pose.anchor*k,144*k,232*k);
         return true;
       }catch(e){for(const key of ['static-hd:'+row+':'+name,'static:'+row+':'+name]){for(const f of correctedWalk.get(key)||[])f.image.width=f.image.height=0;correctedWalk.delete(key)}}
     }
     if(ready('static-hd'))name='static';
     else {if(name==='platform-walk')name='walk';else if(name==='platform-crouch'||name==='platform-air')name='static';frame=Math.floor(frame/2)}
   }
   if((name==='static'||name==='idle'&&Math.floor(frame)%8===0)&&ready('static-hd')){
     const row=((Math.round(dir)%8)+8)%8,k=height/196;
     ctx.drawImage(images['static-hd'],0,row*464,288,464,x-groundX[row]*k,y-groundRows.static[row][0]*k,144*k,232*k);
     return true;
   }
   request(name);if(!ready(name)){name='static';frame=0;if(ready('static-hd')){const row=((Math.round(dir)%8)+8)%8,k=height/196;ctx.drawImage(images['static-hd'],0,row*464,288,464,x-groundX[row]*k,y-groundRows.static[row][0]*k,144*k,232*k);return true;}if(!ready(name))return false}
   const im=images[name],row=((Math.round(dir)%8)+8)%8,col=name==='static'?0:((Math.floor(frame)%8)+8)%8,k=height/196;
   const grounded=groundRows[name],anchor=grounded?grounded[row][col]:222,ax=grounded?groundX[row]:72;
   ctx.drawImage(im,col*144,row*232,144,232,x-ax*k,y-anchor*k,144*k,232*k);
   return true;
 }
 return {load,ready,draw};
})();
/* Distance-driven animation clock. HERO-006/009.
 * New 16-frame model targets .44H/cycle. Existing 8-frame artwork has not
 * been calibrated against that model; its provisional stride is .88H.
 * Never fake additional frames or claim exact contact locking for legacy art.
 * Independent blink clock is available but no eye overlays are rendered until
 * registered artwork exists. */
function createHeroTiming(opts={}){
 const rng=opts.random||Math.random,frames=opts.frames===16?16:8;
 const stride=opts.stride|| (frames===16?.44:.88),opening=[1,.75,.35,0,0,.35,.75,1],dur=[20,25,25,35,25,35,40,35];
 let phase=0,elapsed=0,next=2500+rng()*3500,blinkStart=-Infinity,double=false;
 function update({dtMs=0,travelWorld=0,heightWorld=1,direction=0,moving=false,action='walk'}={}){
   if(!Number.isFinite(dtMs)||dtMs<0||!Number.isFinite(travelWorld)||travelWorld<0||!Number.isFinite(heightWorld)||heightWorld<=0)throw RangeError('Invalid heroine timing input');
   elapsed+=dtMs;if(moving&&(action==='walk'||action==='run'))phase=(phase+travelWorld/(heightWorld*(action==='run'?stride*1.35:stride)))%1;
   if(elapsed>=next){blinkStart=elapsed;double=!double&&rng()<.10;next=elapsed+240+(double?150:2500+rng()*3500)}
   let blink=-1,t=elapsed-blinkStart;if(t>=0&&t<240){let sum=0;for(let i=0;i<8;i++){sum+=dur[i];if(t<sum){blink=i;break}}}
   if(![0,1,2,6,7].includes(direction))blink=-1;
   return {phase,frame:Math.min(frames-1,Math.floor(phase*frames)),blinkFrame:blink,opening:blink<0?1:opening[blink]};
 }
 return {update,reset(){phase=elapsed=0;next=2500+rng()*3500;blinkStart=-Infinity;double=false}};
}
function createAcademyHeroineRoom(image){
 let disposed=false,lastCycle=null,lastDir=null,lastWorld=null,lastNow=null,candidate=-1,turnAge=0,lastWalkingFrame=0;
 const timing=createHeroTiming({frames:16,stride:.72});
 approvedHeroineFrames.load();
 function render(ctx,dir,cycle,x,y,scale,moving=true,world=null){
   if(disposed)return;
   const now=performance.now()/1000,dt=lastNow===null?0:Math.min(.10,Math.max(0,now-lastNow));lastNow=now;
   const delta=lastCycle===null?0:Math.max(0,cycle-lastCycle);lastCycle=cycle;
   const requested=((Math.round(dir)%8)+8)%8;
   let travel=delta*55,h=scale*175;
   if(world&&world.every(Number.isFinite)&&world[2]>0){h=world[2];travel=lastWorld?Math.hypot(world[0]-lastWorld[0],world[1]-lastWorld[1]):0;lastWorld=world.slice(0,2);if(travel>h*.55)travel=0;}
   const active=moving&&travel>Math.max(.001,h*.00005);
   // Suppress boundary chatter while accepting intentional larger turns immediately.
   if(lastDir===null)lastDir=requested;
   const difference=Math.min((requested-lastDir+8)%8,(lastDir-requested+8)%8);
   if(!active||difference>=2){lastDir=requested;candidate=-1;turnAge=0}
   else if(difference===0){candidate=-1;turnAge=0}
   else {if(candidate!==requested){candidate=requested;turnAge=0}turnAge+=dt;if(turnAge>=.055){lastDir=requested;candidate=-1;turnAge=0}}
   const motion=timing.update({dtMs:dt*1000,travelWorld:travel,heightWorld:Math.max(1,h),direction:lastDir,moving:active});
   if(active)lastWalkingFrame=motion.frame;
   // Existing idle artwork contains closed-eye frames; show them only during
   // the independent blink event, not an endlessly cycling expression.
   // Keep the approved idle silhouette and do not synthesize eye overlays.
   const blink=motion.blinkFrame===3||motion.blinkFrame===4;
   const height=scale*175,name=active?'walk':'idle',frame=active?lastWalkingFrame:blink?3:0;
   ctx.save();ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
   if(!approvedHeroineFrames.draw(ctx,name,lastDir,frame,x,y,height)&&image.naturalWidth){
     const width=height*image.naturalWidth/image.naturalHeight;
     ctx.drawImage(image,x-width*.55,y-height,width,height);
   }
   ctx.restore();
 }
 render.dispose=()=>{disposed=true};return render;
}
// Choose aerial frames according to physics.
function drawApprovedPlatformerHero(ctx,dir,state,p,s,cycle,x,y,height){
 let name,frame=0;const action=state?.action||'idle';
 switch(action){
 case 'idle':name='static';frame=0;break;
 case 'walk':name='platform-walk';frame=Math.floor(cycle*16);break;
 case 'run':name='run';frame=Math.floor(cycle*16);break;
 case 'crouch':case 'crouchWalk':case 'slide':
   name='platform-crouch';frame=action==='crouchWalk'?Math.floor((state.crouchCycle||0)*16):0;break;
 case 'takeoff':
   name='platform-air';frame=Math.min(2,Math.floor(Math.max(0,s.time-p.launch)*30));break;
 case 'rise':case 'double':case 'wallJump':
   name='platform-air';frame=3+Math.min(2,Math.floor(Math.max(0,1-Math.abs(p.vy)/615)*3));break;
 case 'apex':name='platform-air';frame=5+Math.min(2,Math.max(0,Math.round((p.vy+80)/90)));break;
 case 'fall':case 'glide':case 'pound':
   name='platform-air';frame=8+Math.min(3,Math.max(0,Math.floor((p.vy-100)/140)));break;
 case 'land':name='platform-air';frame=Math.max(12,Math.min(15,12+Math.floor((1-p.land/.20)*4)));break;
 case 'swim':case 'float':case 'dive':case 'swimUp':name='swim';frame=Math.floor(s.time*(action==='float'?5:10));break;
 case 'climb':case 'pullup':name='climb';frame=Math.floor(s.time*10);break;
 case 'hang':name='climb';frame=4;break;
 case 'swing':name='climb';frame=3;break;
 default:return false;
 }
 return approvedHeroineFrames.draw(ctx,name,dir,frame,x,y,height);
}
