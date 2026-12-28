/* Ignarion: independently drawn elemental material effects. No external dependencies. */
(function(root){
"use strict";
const TAU=Math.PI*2, frac=x=>x-Math.floor(x), clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const order=["water","fire","earth","air"];
const pairs={
 "water+fire":["Етерний туман","Тепле світло в прохолодному тумані."],
 "water+earth":["Живий мінерал","Водяний потік пробуджує візерунок кристала."],
 "water+air":["Хмарний потік","Повітря підтримує краплі у спіральній течії."],
 "fire+earth":["Етерний кристал","Вогняна енергія освітлює мінеральні грані."],
 "fire+air":["Світловий вихор","Полум'я обертається в легкому повітряному потоці."],
 "earth+air":["Мінеральний вихор","Повітря утримує легкі кристалічні частинки."]
};
const clean=ks=>order.filter(k=>ks.includes(k));
function describe(ks){const selected=clean(ks);if(selected.length===2)return pairs[selected.join("+")];if(selected.length===3)return ["Потрійна гармонія","Три стихії рухаються в спільному потоці. Кожне джерело потребує окремого контролю."];if(selected.length===4)return ["Гармонія чотирьох стихій","Чотири стихії створюють єдиний гармонійний потік."];return ["Обери від двох до чотирьох стихій","Поки недостатньо джерел для поєднання."];}
function canPractice(state,ks){const selected=clean(ks), ids={water:4,fire:7,earth:10,air:13};return selected.length>1&&selected.every(k=>(state?.scores?.[ids[k]]||0)>=70);}
function dot(g,x,y,r,color){g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,TAU);g.fill();}
function draw(g,kind,x,y,time,scale=1,power=1){
 const t=Number.isFinite(time)?time:0;power=clamp(power,0,1.5);if(!order.includes(kind)||!power)return;
 g.save();g.translate(x,y);g.scale(scale,scale);g.globalAlpha=Math.min(.9,.65*power);g.globalCompositeOperation="screen";
 const cols={fire:"#ffb54d",water:"#68d3ff",earth:"#b6d778",air:"#d8ecf1"};
 const c=cols[kind];g.shadowColor=c;g.shadowBlur=6;
 if(kind==="fire"){
  for(let i=0;i<5;i++){const f=(i-2)/2,u=Math.sin(t*5+i*1.3);g.beginPath();g.moveTo(f*8,9);g.bezierCurveTo(f*19,0,-f*12+u*5,-17,f*8+u*11,-38-i*2);g.bezierCurveTo(f*7+u*7,-18,f*16,-9,f*6,7);g.strokeStyle=i%2?"#fff0a1":"#ff8b38";g.lineWidth=1.5+i*.38;g.stroke();}
  for(let i=0;i<12;i++){const a=frac(t*.52+i*.137);dot(g,(i%3-1)*8+Math.sin(a*5+i)*9,6-a*49,1.1+(1-a)*.75,a<.52?"#fff0ba":"#ff9b35");}
 }else if(kind==="water"){
  for(let j=0;j<3;j++){g.beginPath();for(let i=0;i<=24;i++){const a=i/24,xx=Math.sin(a*TAU+t*3+j*.9)*(9+j*2)+j*2-2,yy=-42+a*49;i?g.lineTo(xx,yy):g.moveTo(xx,yy);}g.strokeStyle=j?"#73daff":"#e6faff";g.lineWidth=1.5+j*.7;g.stroke();}
  for(let i=0;i<10;i++){const p=frac(t*.65+i*.171);dot(g,Math.sin(p*8+i)*12,-33+p*39,1+Math.sin(p*Math.PI)*1.4,"#bbedff");}
  g.beginPath();g.ellipse(0,8,22+3*Math.sin(t*4),5,0,0,TAU);g.strokeStyle="#8cdfff";g.lineWidth=1.2;g.stroke();
 }else if(kind==="earth"){
  for(let j=0;j<8;j++){const a=t*.78+j*TAU/8,xx=Math.cos(a)*25,yy=Math.sin(a)*9-7-j%3*7;g.save();g.translate(xx,yy);g.rotate(a*.8);g.fillStyle=j%2?"#b4d86c":"#f2e7a5";g.beginPath();g.moveTo(0,-5);g.lineTo(3,-1);g.lineTo(1,5);g.lineTo(-3,1);g.closePath();g.fill();g.restore();}
  g.strokeStyle="#d6ee8c";g.lineWidth=1.1;g.beginPath();g.moveTo(-9,6);g.lineTo(-13,-12);g.lineTo(-3,-31);g.lineTo(4,-11);g.lineTo(0,6);g.stroke();
 }else{
  for(let j=0;j<4;j++){g.beginPath();const f=t*1.65+j*1.7;for(let i=0;i<=42;i++){const a=i/42,xx=Math.cos(a*TAU*1.2+f)*(14+a*9),yy=8-a*47+Math.sin(a*TAU*1.2+f)*4;i?g.lineTo(xx,yy):g.moveTo(xx,yy);}g.strokeStyle=j%2?"#b4d8e6":"#f4fcff";g.lineWidth=1.2;g.stroke();}
  g.save();g.translate(Math.cos(t*1.8)*13,-20+Math.sin(t*1.4)*7);g.rotate(-.8+Math.sin(t)*.5);g.strokeStyle="#fff";g.lineWidth=1.4;g.beginPath();g.moveTo(-5,7);g.quadraticCurveTo(8,-5,2,-14);g.stroke();for(let i=0;i<5;i++){g.beginPath();g.moveTo(-3+i*.7,6-i*3);g.lineTo(-9+i*.6,-i*3);g.moveTo(-3+i*.7,6-i*3);g.lineTo(7+i*.6,-3-i*3);g.stroke();}g.restore();
 }
 g.restore();
}
function convergence(g,ks,x,y,t,scale=1,power=1){
 const keys=clean(ks);if(!keys.length)return;g.save();g.translate(x,y);g.scale(scale,scale);
 for(let i=0;i<keys.length;i++){let a=t*.8+i*TAU/keys.length,dx=Math.sin(a)*32,dy=Math.cos(a)*11;draw(g,keys[i],dx,dy,t+i*.65,1,power);}
 if(keys.length>1){g.globalAlpha=.72*power;g.globalCompositeOperation="screen";const grd=g.createRadialGradient(0,-13,1,0,-13,25);grd.addColorStop(0,"#fff8d5");grd.addColorStop(.45,"#dcc48570");grd.addColorStop(1,"#e7d2a000");g.fillStyle=grd;g.fillRect(-25,-38,50,50);}
 g.restore();
}
root.ElementalEffects=Object.freeze({order,clean,describe,canPractice,draw,convergence});
if(typeof module!=="undefined")module.exports=root.ElementalEffects;
})(globalThis);
