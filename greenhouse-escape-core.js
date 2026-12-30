/* Greenhouse Escape — fixed-step side-scrolling physics. World units are pixels. */
(function(G){
'use strict';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), approach=(v,t,d)=>v<t?Math.min(t,v+d):Math.max(t,v-d);
const cfg=Object.freeze({walk:245,run:380,groundAccel:2300,airAccel:1550,brake:2800,gravity:1550,jump:570,coyote:.105,buffer:.13,glide:105});
const overlap=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
function firstLevel(){
 const platforms=[],sparks=[],plants=[],spirits=[],vines=[],checkpoints=[];
 const add=(x,y,w,kind='ground',o={})=>{const p={x,y,w,h:kind==='wall'?180:kind==='ground'?130:24,kind,baseX:x,baseY:y,...o};platforms.push(p);return p};
 const trail=(x,y,n,dx=32,dy=0)=>{for(let i=0;i<n;i++)sparks.push({x:x+i*dx,y:y+i*dy,got:false})};
 const ground=(x,w,y=410)=>add(x,y,w);
 ground(0,640);add(200,340,115,'leaf');add(420,285,112,'leaf');trail(235,310,3);trail(455,252,3);
 ground(760,540);add(605,393,115,'mushroom',{bounce:830});trail(665,245,5,36,-10);
 add(950,300,130,'moving',{amp:75,period:2.1});add(1155,240,100,'leaf');spirits.push({x:1200,y:205,secret:true,got:false});
 ground(1450,650);add(1290,365,145,'moving',{amp:48,period:1.55});checkpoints.push({x:1510,y:410});
 plants.push({x:1660,y:350,w:55,h:60,kind:'bud'});plants.push({x:1830,y:360,w:52,h:50,kind:'flower'});trail(1580,370,8);
 add(1950,275,138,'leaf');add(2060,300,90,'mushroom',{bounce:850});vines.push({x:2280,y:105,length:200});
 add(2160,405,115,'moving',{amp:30,period:1.9});add(2300,365,120,'leaf');ground(2430,620);trail(2325,264,3);spirits.push({x:2540,y:374,got:false});
 add(2700,340,140,'leaf');add(2870,270,120,'leaf');spirits.push({x:2925,y:235,secret:true,got:false});
 add(3050,390,110,'mushroom',{bounce:800});ground(3190,800);add(3310,292,160,'wall',{h:72,solid:true});plants.push({x:3670,y:348,w:65,h:62,kind:'flower'});
 checkpoints.push({x:3240,y:410});trail(3210,376,7);ground(4110,550);add(3980,375,130,'leaf');trail(4000,332,6);
 add(4360,335,115,'moving',{amp:38,period:2.3});spirits.push({x:4410,y:302,got:false});
 ground(4780,620);add(4660,385,120,'mushroom',{bounce:780});trail(4785,370,8);checkpoints.push({x:4830,y:410});
 ground(5510,710);add(5385,380,125,'leaf');plants.push({x:5710,y:350,w:55,h:60,kind:'bud'});trail(5550,372,12);
 return {width:6220,finish:6090,platforms,sparks,plants,spirits,vines,checkpoints,chaseStart:4850};
}
function create(level=firstLevel(),easy=false){
 const p={x:65,y:410-60,w:30,h:60,vx:0,vy:0,face:1,ground:null,coyote:0,buffer:0,glide:0,slide:0,attack:0,shield:easy?2:1,immune:0,wall:0,jumpCut:false,rope:null,ropeLock:0,hang:null};
 const s={level,p,time:0,sparks:0,spirits:0,secrets:0,deaths:0,checkpoint:{x:65,y:410},finished:false,events:[],chase:null,combo:0,lastSpark:-10,previous:{},easy};
 const emit=(type)=>s.events.push(type);
 function respawn(){p.x=s.checkpoint.x;p.y=s.checkpoint.y-60;p.h=60;p.vx=p.vy=0;p.rope=p.hang=p.ground=null;p.wall=p.slide=p.attack=p.buffer=p.coyote=0;p.jumpCut=false;p.shield=easy?2:1;p.immune=1.1;s.deaths++;s.chase=null;emit('respawn')}
 function hurt(){if(p.immune)return;if(p.shield){p.shield--;p.immune=1.15;p.vy=-250;p.vx=-p.face*140;emit('hurt')}else respawn()}
 function tick(dt,input={}){
   if(s.finished)return;s.time+=dt;
   const press=k=>input[k]&&!s.previous[k],dir=Number(!!input.right)-Number(!!input.left);
   for(const k of ['buffer','coyote','slide','attack','immune','ropeLock'])p[k]=Math.max(0,p[k]-dt);
   if(press('jump'))p.buffer=cfg.buffer;
   if(press('attack')){p.attack=.23;emit('attack');if(input.down&&!p.ground)p.vy=720}
   for(const o of level.platforms){o.dx=0;o.dy=0;if(o.kind==='moving'){const old=o.x;o.x=o.baseX+Math.sin(s.time*o.period)*o.amp;o.dx=o.x-old}}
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
   if(!p.slide)p.vx=approach(p.vx,target,(dir?(p.ground?cfg.groundAccel:cfg.airAccel):p.ground?cfg.brake:380)*dt);
   else p.vx=approach(p.vx,p.face*325,450*dt);
   if(p.buffer&&(p.coyote||p.wall)){const wall=p.wall;p.vy=-cfg.jump;p.vx=wall?-wall*310:p.vx;p.buffer=p.coyote=0;p.ground=null;p.wall=0;p.glide=0;p.jumpCut=true;emit('jump')}
   if(p.jumpCut&&!input.jump&&p.vy<-185){p.vy=-185;p.jumpCut=false};
   p.vy+=cfg.gravity*dt;
   if(input.jump&&p.vy>0&&!p.ground&&p.glide<1.6){p.vy=Math.min(p.vy,cfg.glide);p.glide+=dt}
   if(p.wall&&dir===p.wall&&p.vy>105)p.vy=105;
   p.wall=0;
   p.x=clamp(p.x+p.vx*dt,0,level.width-p.w);
   for(const o of level.platforms)if(o.solid&&overlap(p,o)){
     const side=p.vx>0?1:-1;p.x=side>0?o.x-p.w:o.x+o.w;p.wall=side;p.vx=0;
     if(p.vy>0&&input.up&&Math.abs(p.y-o.y)<30&&!p.ropeLock)p.hang={o,side};
   }
   const oldBottom=p.y+p.h,oldTop=p.y;p.y+=p.vy*dt;p.ground=null;
   for(const o of level.platforms){
     if(p.x+p.w<=o.x||p.x>=o.x+o.w)continue;
     if(p.vy>=0&&oldBottom<=o.y+2&&p.y+p.h>=o.y){
       p.y=o.y-p.h;if(o.kind==='mushroom'){p.vy=-o.bounce;p.jumpCut=false;p.glide=0;o.bounceAt=s.time;emit('bounce')}else{if(p.vy>300)emit('land');p.vy=0;p.ground=o;p.jumpCut=false;p.glide=0;p.coyote=cfg.coyote}break;
     }else if(o.solid&&p.vy<0&&oldTop>=o.y+o.h-2&&p.y<=o.y+o.h){p.y=o.y+o.h;p.vy=0}
   }
   if(!p.ground&&!p.ropeLock&&input.up)for(const r of level.vines){
     const rx=r.x+Math.sin(r.angle||0)*r.length,ry=r.y+Math.cos(r.angle||0)*r.length;
     if(Math.hypot(p.x+p.w/2-rx,p.y+p.h/2-ry)<52){r.angle=r.angle||0;r.omega=clamp(p.vx/r.length,-2,2);p.rope=r;emit('vine');break}
   }
   for(const a of level.sparks)if(!a.got&&Math.hypot(p.x+p.w/2-a.x,p.y+p.h/2-a.y)<34){a.got=true;s.combo=s.time-s.lastSpark<.75?s.combo+1:1;s.lastSpark=s.time;s.sparks++;emit('spark')}
   for(const a of level.spirits)if(!a.got&&Math.hypot(p.x+p.w/2-a.x,p.y+p.h/2-a.y)<48&&p.attack){a.got=true;s.spirits++;if(a.secret)s.secrets++;emit('rescue')}
   for(const a of level.plants){if(a.gone)continue;const reach={x:p.face>0?p.x:p.x-65,y:p.y-20,w:p.w+65,h:p.h+40};
     if(p.attack&&overlap(reach,a)){a.gone=true;if(a.kind==='bud'){s.sparks+=5;p.shield=Math.min(easy?2:1,p.shield+1)}emit('plant')}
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
