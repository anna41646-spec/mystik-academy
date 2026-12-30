/* Greenhouse Escape — fixed-step side-scrolling physics. World units are pixels. */
(function(G){
'use strict';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), approach=(v,t,d)=>v<t?Math.min(t,v+d):Math.max(t,v-d);
const cfg=Object.freeze({walk:245,run:380,groundAccel:2300,airAccel:1550,brake:2800,gravity:1550,jump:570,coyote:.105,buffer:.13,glide:105});
const surface=(o,x)=>o.y+(o.slope||0)*clamp((x-o.x)/o.w,0,1);
const overlap=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
function firstLevel(){
 const platforms=[],sparks=[],plants=[],spirits=[],vines=[],checkpoints=[];
 const add=(x,y,w,kind='ground',o={})=>{const p={x,y,w,h:kind==='wall'?180:kind==='ground'?130:24,kind,baseX:x,baseY:y,...o};platforms.push(p);return p};
 const trail=(x,y,n,dx=32,dy=0)=>{for(let i=0;i<n;i++)sparks.push({x:x+i*dx,y:y+i*dy,got:false})};
 const ground=(x,w,y=410)=>add(x,y,w);
 ground(0,640);add(200,340,115,'leaf',{flex:9});add(315,340,105,'slope',{slope:-55});add(420,285,112,'leaf',{flex:8});trail(235,310,3);trail(455,252,3);
 ground(760,540);add(605,393,115,'mushroom',{bounce:830});trail(665,245,5,36,-10);
 add(950,300,130,'moving',{amp:75,period:2.1});add(1155,240,100,'leaf',{flex:10});spirits.push({x:1200,y:205,secret:true,got:false});
 ground(1450,650);add(1290,365,145,'moving',{amp:48,period:1.55});checkpoints.push({x:1510,y:410});
 plants.push({x:1660,y:350,w:55,h:60,kind:'bud'});plants.push({x:1830,y:360,w:52,h:50,kind:'flower'});trail(1580,370,8);
 add(1950,275,138,'leaf',{flex:10});add(2060,300,90,'mushroom',{bounce:850});vines.push({x:2280,y:105,length:200});
 add(2160,405,115,'moving',{amp:30,period:1.9});add(2300,365,120,'leaf');ground(2430,620);trail(2325,264,3);spirits.push({x:2540,y:374,got:false});
 add(2700,340,140,'leaf',{flex:10});add(2850,310,90,'fold',{period:2.2});add(2870,270,120,'leaf',{flex:8});spirits.push({x:2925,y:235,secret:true,got:false});
 add(3050,390,110,'mushroom',{bounce:800});ground(3190,800);add(3310,292,160,'wall',{h:72,solid:true});plants.push({x:3670,y:348,w:65,h:62,kind:'flower'});
 checkpoints.push({x:3240,y:410});trail(3210,376,7);ground(4110,550);add(3980,375,130,'leaf');add(4030,278,145,'growth',{growth:0,active:false});plants.push({x:3900,y:356,w:42,h:54,kind:'growth',targetX:4030});trail(4000,332,6);
 add(4360,335,115,'moving',{amp:38,ampY:24,period:2.3});spirits.push({x:4410,y:302,got:false});
 ground(4780,620);add(4660,385,120,'mushroom',{bounce:780});trail(4785,370,8);checkpoints.push({x:4830,y:410});
 ground(5510,710);add(5385,380,125,'leaf');plants.push({x:5710,y:350,w:55,h:60,kind:'bud'});trail(5550,372,12);
 return {width:6220,finish:6090,platforms,sparks,plants,spirits,vines,checkpoints,chaseStart:4850};
}
function create(level=firstLevel(),easy=false){
 const p={x:65,y:410-60,w:30,h:60,vx:0,vy:0,face:1,ground:null,coyote:0,buffer:0,glide:0,slide:0,attack:0,shield:easy?2:1,immune:0,wall:0,wallGrace:0,wallLock:0,land:0,gliding:false,jumpCut:false,rope:null,ropeLock:0,hang:null};
 const s={level,p,time:0,sparks:0,spirits:0,secrets:0,deaths:0,checkpoint:{x:65,y:410},finished:false,events:[],chase:null,combo:0,lastSpark:-10,previous:{},easy};
 const emit=(type)=>s.events.push(type);
 function respawn(){p.x=s.checkpoint.x;p.y=s.checkpoint.y-60;p.h=60;p.vx=p.vy=0;p.rope=p.hang=p.ground=null;p.wall=p.wallGrace=p.wallLock=p.slide=p.attack=p.buffer=p.coyote=0;p.gliding=false;p.jumpCut=false;p.shield=easy?2:1;p.immune=1.1;s.deaths++;s.chase=null;emit('respawn')}
 function hurt(){if(p.immune)return;if(p.shield){p.shield--;p.immune=1.15;p.ground=null;p.coyote=0;p.vy=-250;p.vx=-p.face*140;emit('hurt')}else respawn()}
 const available=o=>o.kind==='fold'?o.active!==false:o.kind==='growth'?o.growth>=.95:true;
 function tick(dt,input={}){
   if(s.finished)return;s.time+=dt;
   const press=k=>input[k]&&!s.previous[k],dir=Number(!!input.right)-Number(!!input.left);
   for(const k of ['buffer','coyote','slide','attack','immune','ropeLock','wallGrace','wallLock','land'])p[k]=Math.max(0,p[k]-dt);
   if(press('jump'))p.buffer=cfg.buffer;
   if(press('attack')&&!p.attack){p.attack=.23;p.attackDir=input.up?'up':input.down&&!p.ground?'down':'forward';emit('attack');if(p.attackDir==='down')p.vy=720}
   for(const o of level.platforms){
 const ox=o.x,oy=o.y;
 if(o.kind==='moving'){o.x=o.baseX+Math.sin(s.time*o.period)*o.amp;o.y=o.baseY+Math.sin(s.time*o.period*.73)*(o.ampY||0)}
 if(o.flex)o.y=approach(o.y,o.baseY+(p.ground===o?o.flex:0),dt*38);
 if(o.kind==='fold'){const phase=(s.time%o.period)/o.period;o.warning=phase>.57&&phase<.75;o.active=phase<.75}
 if(o.kind==='growth')o.growth=approach(o.growth,o.active?1:0,dt*1.6);
 o.dx=o.x-ox;o.dy=o.y-oy;
 }
 for(const r of level.vines)if(p.rope!==r){r.omega=(r.omega||0)+(-Math.sin(r.angle||0)*3.9-(r.omega||0)*.7+Math.sin(s.time*1.2)*.08)*dt;r.angle=clamp((r.angle||0)+r.omega*dt,-1.15,1.15)}
 if(p.ground&&!available(p.ground))p.ground=null;
   if(p.ground){p.x+=p.ground.dx||0;p.y+=p.ground.dy||0;p.coyote=cfg.coyote}
   if(dir)p.face=dir;
   if(p.rope){
     const r=p.rope;r.angle=clamp(r.angle,-1.15,1.15);
     r.omega+=(-Math.sin(r.angle)*3.9+dir*3.1-r.omega*.26)*dt;r.angle+=r.omega*dt;
     p.x=r.x+Math.sin(r.angle)*r.length-p.w/2;p.y=r.y+Math.cos(r.angle)*r.length-p.h/2;
     if(press('jump')||press('attack')){p.vx=Math.cos(r.angle)*r.omega*r.length+dir*120;p.vy=-300-Math.sin(r.angle)*r.omega*r.length;p.rope=null;p.ropeLock=.5;p.buffer=0;p.jumpCut=false;emit('jump')}
     s.previous={...input};return;
   }
   if(p.hang){if(input.down){p.hang=null;p.vy=60;p.ropeLock=.4}else if(p.buffer||input.up){const h=p.hang;p.x=h.side>0?h.o.x+3:h.o.x+h.o.w-p.w-3;p.y=h.o.y-p.h;p.hang=null;p.buffer=0;p.vy=0;p.ground=h.o;emit('climb')}s.previous={...input};return}
   if(input.down&&p.ground&&Math.abs(p.vx)>180&&p.slide<=0){p.slide=.48;emit('slide')}
   const newH=p.slide?32:60;
   if(newH!==p.h){const candidate={...p,y:p.y+p.h-newH,h:newH};if(!level.platforms.some(o=>o.solid&&overlap(candidate,o))){p.y=candidate.y;p.h=newH}else p.slide=Math.max(p.slide,.05)}
   const target=dir*(input.run?cfg.run:cfg.walk);
   if(!p.slide&&!p.wallLock)p.vx=approach(p.vx,target,(dir?(p.ground?cfg.groundAccel:cfg.airAccel):p.ground?cfg.brake:380)*dt);
   else if(p.slide)p.vx=approach(p.vx,p.face*325,450*dt);
   if(p.buffer&&(p.coyote||p.wallGrace)){const wall=p.coyote?0:p.wall;p.vy=-cfg.jump;if(wall){p.vx=-wall*310;p.face=-wall;p.wallLock=.14;emit('wallJump')}p.buffer=p.coyote=p.wallGrace=0;p.ground=null;p.wall=0;p.glide=0;p.jumpCut=true;emit('jump')}
   if(p.jumpCut&&!input.jump&&p.vy<-185){p.vy=-185;p.jumpCut=false};
   p.vy+=cfg.gravity*dt;
   p.gliding=!!(input.jump&&p.vy>0&&!p.ground&&p.glide<1.6);if(p.gliding){p.vy=Math.min(p.vy,cfg.glide);p.glide+=dt}
   if(p.wall&&dir===p.wall&&p.vy>105)p.vy=105;
   const oldWall=p.wall;p.wall=p.wallGrace?oldWall:0;
   const oldX=p.x;p.x=clamp(p.x+p.vx*dt,0,level.width-p.w);
   for(const o of level.platforms)if(o.solid&&overlap(p,o)){
     const side=oldX+p.w<=o.x+2?1:oldX>=o.x+o.w-2?-1:p.vx>=0?1:-1;p.x=side>0?o.x-p.w:o.x+o.w;p.wall=side;p.wallGrace=.1;p.vx=0;
     if(p.vy>0&&input.up&&Math.abs(p.y-o.y)<30&&!p.ropeLock)p.hang={o,side};
   }
   const oldBottom=p.y+p.h,oldTop=p.y,prevGround=p.ground;p.y+=p.vy*dt;p.ground=null;
 let landing=null,landingY=Infinity,ceiling=-Infinity;
 for(const o of level.platforms){
 if(!available(o)||p.x+p.w<=o.x||p.x>=o.x+o.w)continue;
 const sy=surface(o,p.x+p.w/2),was=surface(o,oldX+p.w/2);
 if(p.vy>=0&&(oldBottom<=was+2||prevGround===o)&&((p.y+p.h>=sy)||(prevGround===o&&Math.abs(sy-oldBottom)<12))&&sy<landingY){landing=o;landingY=sy}
 else if(o.solid&&p.vy<0&&oldTop>=o.y+o.h-2&&p.y<=o.y+o.h)ceiling=Math.max(ceiling,o.y+o.h);
 }
 if(ceiling>-Infinity){p.y=ceiling;p.vy=0}
 if(landing){const o=landing;p.y=landingY-p.h;
 if(o.kind==='mushroom'){p.vy=-o.bounce;p.jumpCut=false;p.glide=0;p.coyote=0;o.bounceAt=s.time;emit('bounce')}
 else{if(p.vy>300){p.land=.14;emit('land')}p.vy=0;p.ground=o;p.jumpCut=false;p.glide=0;p.coyote=cfg.coyote;p.wall=p.wallGrace=0}
 }
   if(!p.ground&&!p.ropeLock&&input.up)for(const r of level.vines){
     const rx=r.x+Math.sin(r.angle||0)*r.length,ry=r.y+Math.cos(r.angle||0)*r.length;
     if(Math.hypot(p.x+p.w/2-rx,p.y+p.h/2-ry)<52){r.angle=r.angle||0;r.omega=clamp(p.vx/r.length,-2,2);p.rope=r;emit('vine');break}
   }
   for(const a of level.sparks)if(!a.got&&Math.hypot(p.x+p.w/2-a.x,p.y+p.h/2-a.y)<34){a.got=true;s.combo=s.time-s.lastSpark<.75?s.combo+1:1;s.lastSpark=s.time;s.sparks++;emit('spark')}
   for(const a of level.spirits)if(!a.got&&Math.hypot(p.x+p.w/2-a.x,p.y+p.h/2-a.y)<48&&p.attack){a.got=true;s.spirits++;if(a.secret)s.secrets++;emit('rescue')}
   for(const a of level.plants){if(a.gone)continue;const reach=p.attackDir==='up'?{x:p.x-18,y:p.y-75,w:p.w+36,h:p.h+75}:p.attackDir==='down'?{x:p.x-18,y:p.y,w:p.w+36,h:p.h+70}:{x:p.face>0?p.x:p.x-65,y:p.y-20,w:p.w+65,h:p.h+40};
     if(p.attack&&overlap(reach,a)){a.gone=true;if(a.kind==='growth'){const bridge=level.platforms.find(o=>o.kind==='growth'&&o.baseX===a.targetX);if(bridge)bridge.active=true;emit('growth')}if(a.kind==='bud'){s.sparks+=5;p.shield=Math.min(easy?2:1,p.shield+1)}emit('plant')}
     else if(a.kind==='flower'&&Math.sin(s.time*2.7+a.x)>.15&&overlap(p,a))hurt()
   }
   for(const cp of level.checkpoints)if(cp.x>s.checkpoint.x&&p.x>=cp.x&&p.ground){s.checkpoint=cp;emit('checkpoint')}
   if(p.x>=level.chaseStart&&s.chase===null){s.chase=p.x-420;emit('chase')}
   if(s.chase!==null){s.chase+=dt*180;if(p.x<s.chase+35)respawn()}
   if(p.y>650)respawn();
   if(p.x>=level.finish&&p.ground){s.finished=true;emit('finish')}
   s.previous={...input};
 }
 return {s,tick,respawn};
}
G.GreenhouseEscapeCore={cfg,firstLevel,create};
})(globalThis);
