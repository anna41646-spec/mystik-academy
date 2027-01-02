/* Painted reserve, GH-L01 … GH-L10. Rendering only. All positions, states
   and animation triggers come from the current GreenhouseEscapeCore run. */
(function(G) {
'use strict';
const base='./art/reserve/';
const clamp=x=>Math.min(1,Math.max(0,x));
const code=id=>'GH-L'+String(id+1).padStart(2,'0');
const supports=id=>Number.isInteger(id)&&id>=0&&id<10;

// One row of PLATFORMS per form. The 512 px landing edge starts at (64,76)
// in a 640 x 272 cell. Transparent bleed is outside the collision interval.
function frame(id,o) {
  const name=o.routeId;
  const alternate=(name.charCodeAt(0)+name.charCodeAt(name.length-1))%2;
  switch(id) {
    case 0:
      if(name==='base'||name==='crown')return 4;
      if(name.startsWith('step'))return name==='step2'?0:5;
      if(o.kind==='leaf')return 2+alternate;
      return name==='ivyLanding'||name==='rest2'?1:0;
    case 1:return o.kind==='leaf'||o.kind==='slope'||name==='bridge'||name==='lowerBridge'?1:0;
    case 2:return /bridge/i.test(name)?1:0;
    case 3:return /arch|high|herb/.test(name)?1:alternate;
    case 4:return o.waterFloat||o.kind==='leaf'?1:0;
    case 5:return o.kind==='mushroom'?Number(o.bounce>=800):2;
    case 6:return o.liftControl?0:1;
    case 7:return o.ice?Number(o.kind==='leaf'):2;
    case 8:return o.kind==='light'||name==='fireflyIsland'||name==='hiddenLeaf'?1:0;
    case 9:return o.kind==='leaf'?1:0;
  }
}
function create(g,decode) {
  let slot=null,common=null;
  const clear=()=>{slot=null};
  function prepare(id) {
    if(!supports(id)){clear();return Promise.resolve(false)}
    if(slot?.id===id)return slot.pending;
    const target=slot={id},dir=base+code(id)+'/';
    common??=decode(base+'objects.webp').catch(e=>{common=null;throw e});
    target.pending=Promise.all([decode(dir+'BG-FAR.webp'),decode(dir+'PLATFORMS.webp'),common])
      .then(([sky,tiles,objects])=>{
        if(target!==slot)return false;
        target.images={sky,tiles,objects};return true;
      }).catch(e=>{
        if(target===slot){clear();console.warn('Reserve art: '+code(id),e)}
        return false;
      });
    return target.pending;
  }
  function ready(L){return !!(L.reserve&&slot?.images&&slot.id===L.id)}
  function dispose(){clear();common=null}
  // The shared object sheet has five columns. Its first two rows are exits.
  function object(n,x,bottom,w,h=w) {
    g.drawImage(slot.images.objects,n%5*256+1,Math.floor(n/5)*256+1,254,254,x-w*.5,bottom-h,w,h);
  }
  function oval(x,y,rx,ry,c,angle=0) {
    g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,angle,0,Math.PI*2);g.fill();
  }
  function halo(x,y,r,center) {
    const light=g.createRadialGradient(x,y,0,x,y,r);
    light.addColorStop(0,center);light.addColorStop(1,'rgba(255,235,152,0)');
    g.fillStyle=light;g.fillRect(x-r,y-r,2*r,2*r);
  }
  const mist=['#ffe9c2','#daeedf','#ffedd3','#fff7e2','#def7e5','#d0e7dc','#fff1d2','#e1efff','#ffefc9','#fff1e0'];
  const focus=[.48,.5,.5,.42,.49,.5,.43,.5,.47,.45];
  function backdrop(s,x,y,W,H) {
    const {id,width,bounds}=s.level,sky=slot.images.sky,t=s.time;
    const travel=clamp(x/Math.max(1,width-W)),altitude=clamp((y+H*.54-bounds.top)/(bounds.bottom-bounds.top));
    const tall=H>W;
    // Follow the route once from edge to edge, without looping the artwork.
    // In the tower the camera traverses the full height of the painted window.
    const scale=Math.max(W/sky.width,H/sky.height)*(id===0?1.08:tall?1.02:1.16);
    const w=sky.width*scale,h=sky.height*scale;
    let u=focus[id]+(travel-.5)*(tall?.68:1);
    let v=altitude;
    if(id===0){v=clamp((altitude-.09)/.80)*(tall?1:.86);u=.5+(travel-.5)*.51}
    if(id===1)u=.14+.36*travel+.35*altitude;
    g.save();
    g.fillStyle=mist[id];g.fillRect(0,0,W,H);
    g.globalAlpha=[.98,.83,.83,.91,.84,.83,.83,.89,.83,.84][id];
    g.drawImage(sky,(W-w)*clamp(u),(H-h)*clamp(v),w,h);
    g.globalAlpha=1;
    const wash=g.createLinearGradient(0,0,0,H);
    wash.addColorStop(0,'#2e403e21');wash.addColorStop(.38,'#fff6d90c');
    wash.addColorStop(.68,'#fef5d515');wash.addColorStop(1,id===7?'#283f7647':'#142f324d');
    g.fillStyle=wash;g.fillRect(0,0,W,H);
    if(id===0){
      // These stems are anchored to the sides of the glass, in a nearer plane.
      for(const [px,py,size,flip] of [[-30,370,230,1],[1420,-60,190,-1],[0,-490,162,1],[1450,-945,193,-1],[48,-1350,160,1],[1400,-1680,200,-1]]){
        const dx=px-x*.86,dy=py-y*.94;
        if(dx<-size||dx>W+size||dy<0||dy>H+size)continue;
        g.save();g.translate(dx,dy);g.scale(flip,1);g.rotate(Math.sin(.85*t+px)*.022);
        g.globalAlpha=.89;object(18,size*.46,0,size);g.restore();
      }
    }
    const fireflies=id===8,petals=id===3||id===9;
    for(let i=0;i<(fireflies?29:19);i++) {
      const px=((i*193.3+Math.sin(.52*t+i)*18-x*.21)%(W+40)+W+40)%(W+40)-20;
      const py=((i*87.7+(petals?11:-5)*t-y*.14+Math.cos(i+.7*t)*9)%(H+36)+H+36)%(H+36)-18;
      g.globalAlpha=.57+.33*Math.sin(t*1.6+i*2.7);
      if(fireflies)halo(px,py,12,'#fff387');
      if(petals)oval(px,py,4,1.9,'#ffb0bd',Math.sin(i+t));
      else oval(px,py,fireflies?2.3:1.6,fireflies?2.3:1.6,fireflies?'#fffbd0':'#fffde4');
    }
    g.restore();
  }
  function padlock(x,y,r) {
    g.save();g.translate(x,y);g.scale(r/10,r/10);
    g.strokeStyle='#483622';g.lineWidth=5;g.beginPath();g.arc(0,-5,6,Math.PI,0);g.stroke();
    g.lineWidth=2;g.strokeStyle='#ffe59a';g.stroke();g.fillStyle='#ffcf70';g.strokeStyle='#5e422c';
    g.beginPath();g.roundRect(-9,-5,18,14,3);g.fill();g.stroke();
    oval(0,1.5,2,3,'#544029');g.restore();
  }
  function gate(o,s) {
    const height=o.h,width=o.w;
    g.save();g.translate(o.x,o.y);
    // A solid gate fills its collision rectangle. An open one is skipped by the engine.
    const color=['','#69452b','#87602e','#9f615f','#815730','','','#477aaa'][s.level.id];
    const gateFill=g.createLinearGradient(0,0,width,0);
    gateFill.addColorStop(0,'#433c32');gateFill.addColorStop(.25,color);gateFill.addColorStop(.75,color);gateFill.addColorStop(1,'#433c32');
    g.fillStyle=gateFill;g.fillRect(0,0,width,height);
    g.strokeStyle='#f0ce84';g.lineWidth=2;g.strokeRect(2,2,width-4,height-4);
    for(let line=8;line<height;line+=25){
      g.fillStyle='#c39858';g.fillRect(0,line,width,3);
      oval(5,line+1,2,2,'#ffdda0');oval(width-5,line+1,2,2,'#ffdda0');
    }
    if(o.lock!=='sluice')object(s.level.id,width*.5,height,width+14,height);
    oval(width/2,height*.52,16,16,'#2c362eee');padlock(width/2,height*.52,10);
    g.restore();
  }
  function surface(o,s) {
    const id=s.level.id,t=s.time;
    if(o.lock){gate(o,s);return}
    if(o.pushable){object(10,o.x+o.w/2,o.y+o.h,o.w,o.h);return}
    const tile=frame(id,o),mushroom=o.kind==='mushroom',light=o.kind==='light';
    const width=o.w*(o.kind==='growth'?o.growth:1),slope=o.slope||0;
    const count=Math.ceil(width/(id===0?680:535)),span=width/count;
    if(!width)return;
    const pulse=mushroom&&o.bounceAt!=null?Math.sin(clamp((t-o.bounceAt)/.20)*Math.PI):0;
    const maxDepth=id===0?108:o.kind==='leaf'?56:light?34:o.kind==='wall'?o.h:96;
    const depth=mushroom?o.w*.41:Math.min(maxDepth,Math.max(35,span*.31));
    const sy=(depth-10*pulse)/170,sx=span/512;
    g.save();g.translate(o.x,o.y);if(slope)g.transform(1,slope/o.w,0,1,0,0);
    if(light){g.shadowColor='#fff3a7';g.shadowBlur=13;g.globalAlpha=.95}
    if(o.kind==='growth'&&o.growth<.95)g.globalAlpha=.64;
    if(o.kind==='wall'){g.beginPath();g.rect(0,-25,width,o.h+25);g.clip()}
    if(o.liftControl){
      g.strokeStyle='#98632e';g.lineWidth=3;
      for(const a of [14,width-14]){
        g.beginPath();g.moveTo(a,o.liftTo-o.y-70);g.lineTo(a,7);g.stroke();
        oval(a,o.liftTo-o.y-70,6,6,'#efbf61');
      }
    }
    for(let i=0;i<count;i++){
      const left=i*span;
      g.drawImage(slot.images.tiles,1,272*tile+1,638,270,left-63*sx,10*pulse-75*sy,638*sx,270*sy);
    }
    if(o.ice||light||mushroom){
      const sheen=g.createLinearGradient(0,0,width,0),u=(t*.42+o.x*.003)%1;
      sheen.addColorStop(0,'#ffffff00');sheen.addColorStop(Math.max(0,u-.16),'#ffffff00');
      sheen.addColorStop(u,'#ffffffea');sheen.addColorStop(Math.min(1,u+.16),'#ffffff00');sheen.addColorStop(1,'#ffffff00');
      g.fillStyle=sheen;g.fillRect(0,10*pulse,width,3);
    }
    g.restore();
  }
  function climb(z,s) {
    const x=z.x+z.w/2,h=z.bottom-z.top;
    g.save();g.translate(x,z.top);
    const stems=z.id==='ivy'?3:2;
    for(let i=0;i<stems;i++){
      const a=(i-(stems-1)/2)*z.w*.25;
      const sway=5*Math.sin(s.time*1.3+i);
      g.beginPath();g.moveTo(a,0);g.bezierCurveTo(a+12+sway,h*.32,a-15+sway,h*.65,a,h);
      g.lineWidth=9;g.strokeStyle=z.id==='ladder'?'#64482a':'#23564b';g.stroke();
      g.lineWidth=2;g.strokeStyle='#c7b86f';g.stroke();
    }
    for(let i=12;i<h;i+=25){
      const a=Math.sin(i/h*6.28)*3+Math.sin(s.time*1.3)*2;
      if(stems===2){g.fillStyle='#b79855';g.fillRect(a-20,i-3,40,6)}
      for(const side of [-1,1]){
        const x=a+side*(stems===2?23:39);
        oval(x,i,14,6,'#32695f',-.63*side);
        oval(x,i-1,12,2,'#a8c883',-.63*side);
      }
    }
    g.restore();
  }
  function pickup(z,s) {
    if(z.action)return false;
    const index=['bronze','sun','silver'].includes(z.id)?11:z.id==='firefly'?14:s.level.id===9?13:12;
    const ready=!z.needs||z.needs.every(k=>s.objectives.includes(k));
    const y=z.y+Math.sin(s.time*2.6+z.x)*3;
    g.save();g.globalAlpha=ready?1:.52;
    halo(z.x,y,33,'#fffac1');object(index,z.x,y+20,42);
    if(!ready)padlock(z.x+14,y+11,7);
    g.restore();return true;
  }
  function flower(a,s){
    const x=a.x+a.w/2,lip=a.y+a.h,t=s.time;
    g.save();g.translate(x,lip);g.rotate(Math.sin(t*2+a.x)*.04);
    if(a.active||a.warning){
      g.shadowColor=a.active?'#c32916':'#f4931d';g.shadowBlur=a.active?16:9+5*Math.sin(t*16);
      oval(0,-2,a.w*.62,6,a.active?'#d14629bc':'#ffb531ab');
    }
    object(a.active?17:a.warning?16:15,0,0,a.w*(a.active?1.25:1.07),a.h*(a.active?1.12:a.warning?1:.87));
    g.restore();
  }
  function wind(z,t) {
    g.save();g.translate(z.x,z.y);g.beginPath();g.rect(0,0,z.w,z.h);g.clip();
    const air=g.createLinearGradient(0,0,z.w,0);
    air.addColorStop(0,'#edfaff22');air.addColorStop(.5,'#61c7db96');air.addColorStop(1,'#ffffff29');
    g.fillStyle=air;g.fillRect(0,0,z.w,z.h);
    for(let i=0;i<26;i++){
      const y=z.h-((i*43+t*(104+i%5*16))%z.h),x=(.1+(i*53%81)/100)*z.w+Math.sin(i+t*2)*8;
      if(i%3)oval(x,y,5,2.4,i%2?'#fff9ec':'#f697a6',t+i);
      else{g.strokeStyle='#ffffffe6';g.lineWidth=2;g.beginPath();g.moveTo(x-6,y+7);g.lineTo(x,y);g.lineTo(x+6,y+7);g.stroke()}
    }
    for(const x of [3,z.w-3]){
      g.strokeStyle='#f6ffffd9';g.lineWidth=2.5;g.setLineDash([22,11]);g.lineDashOffset=t*68;
      g.beginPath();g.moveTo(x,0);g.lineTo(x,z.h);g.stroke();
    }
    g.restore();
  }
  function bubbles(w,t) {
    const depth=w.bottom-w.y;
    if(depth<4)return;
    g.save();g.strokeStyle='#dbfaffbd';g.lineWidth=1.5;
    for(let i=0;i<26;i++){
      const y=w.bottom-((31*i+t*(14+i%4*4))%depth);
      const x=w.x+12+((i*97)%(w.w-24))+6*Math.sin(t+i);
      g.beginPath();g.arc(x,y,1.6+i%4,0,Math.PI*2);g.stroke();
    }
    g.strokeStyle='#e3ffff';g.lineWidth=3;g.beginPath();
    for(let x=0;x<w.w;x+=8)g.lineTo(w.x+x,w.y+Math.sin((w.x+x)*.035+t*2)*2);
    g.stroke();g.restore();
  }
  function exit(s,x,y,locked) {
    g.save();
    if(locked)g.globalAlpha=.79;
    else halo(x,y-48,88+Math.sin(s.time*3)*6,'#fff6a2');
    object(s.level.id,x,y,109,122);
    if(locked){g.globalAlpha=1;oval(x,y-50,17,17,'#203531eb');padlock(x,y-50,10)}
    else {g.fillStyle='#ffffd6';g.fillRect(x-1,y-79,2,77)}
    g.restore();
  }
  function foreground(s,x,y,W,H) {
    // Leaf silhouettes are kept outside the character's reach, including at spawn.
    const id=s.level.id,t=s.time;
    if(id===7&&s.objectives.includes('warm-water')){
      g.save();g.strokeStyle='#a7eceb';g.lineWidth=3;
      for(let j=0;j<3;j++){
        g.beginPath();for(let i=0;i<=300;i+=6)g.lineTo(2060+i,533+4*Math.sin(i*.05+t*2+j)+j*4);g.stroke();
      }
      g.restore();
    }
    if(id===7||id===9)return;
    for(const side of [-1,1]){
      const size=Math.min(248,H*.35,W*.41);
      const sx=x+(side<0?-size*.075:W+size*.075);
      const sy=y+H+size*.32+Math.sin(x*.006+side)*size*.055;
      if(Math.abs(s.p.x-sx)<size*.65&&s.p.y+s.p.h>sy-size)continue;
      g.save();g.translate(sx,sy);g.scale(-side,1);
      g.rotate(.08+.024*Math.sin(t*1.5+side+y*.003));
      g.globalAlpha=id===0?.81:.58;object(19,0,0,size);g.restore();
    }
  }
  return {prepare,ready,clear,dispose,backdrop,surface,climb,pickup,flower,wind,bubbles,exit,foreground};
}
G.ReserveScenery={create,supports,frame};
})(globalThis);
