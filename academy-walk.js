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
 draw.dispose=()=>{
   for(const set of [...cache.values(),shared||{}]){
     for(const canvas of Object.values(set))canvas.width=canvas.height=0;
   }
   cache.clear();shared=null;
 };
 return draw;
}
