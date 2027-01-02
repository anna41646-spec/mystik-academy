/* Greenhouse Escape — first playable chapter, using approved academy art. */
(function(G){
'use strict';
function mount(host,exit,options={}){
 const root=document.createElement('section');root.className='escape-game';host.append(root);
 root.style.cssText='position:absolute;inset:0;z-index:500;background:#172e28;color:#f5e6bf;overflow:hidden;touch-action:none;font:15px system-ui;user-select:none;-webkit-user-select:none';
 root.innerHTML='<canvas aria-label="Боковий платформер: веди пальцем праворуч для руху, один дотик для стрибка"></canvas><div class="eg-hud"><span></span><strong class="eg-title"></strong><button aria-label="Пауза">Ⅱ</button></div><div class="eg-hint" role="status"></div><div class="eg-touch"><i></i><b></b></div><div class="eg-controls"><div class="eg-actions"><button data-key="up" aria-label="Ліана" title="Ліана"><svg viewBox="0 0 32 32"><path d="M22 4C8 3 6 13 14 17S25 24 16 28M15 5Q7 17 20 24M17 10Q25 6 28 11Q24 17 17 10M12 19Q3 16 4 25Q11 28 12 19"/></svg><small>Ліана</small></button><button data-key="down" aria-label="Присісти / підкат"><svg viewBox="0 0 32 32"><path d="M4 23H28M6 17L14 12L20 16L26 18M14 12L20 8M14 12L8 9"/><circle cx="23" cy="6" r="3"/></svg><small>Присісти</small></button><button data-key="dash" aria-label="Магічний ривок"><svg viewBox="0 0 32 32"><path d="M6 24L13 16L9 12L17 9L22 15L29 14M13 16L22 21L19 28M3 9H8M1 14H6"/><circle cx="20" cy="5" r="3"/></svg><small>Ривок</small></button><button data-key="attack" aria-label="Магія"><svg viewBox="0 0 32 32"><path d="M5 27L23 9M24 3V13M19 8H29M10 4V10M7 7H13M25 19V25M22 22H28"/></svg><small>Магія</small></button></div></div><div class="eg-panel"></div>';
 const css=document.createElement('style');css.textContent='.escape-game canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none}.escape-game button{width:auto;margin:0;min-width:48px;min-height:44px;padding:7px 12px;border:1px solid #c6a76c;border-radius:14px;background:#1f4940e8;color:#fff2cf;font:600 14px system-ui;touch-action:none}.escape-game button[data-held="1"]{background:#e8c67d;color:#20392e}.eg-hud{position:absolute;top:calc(8px + env(safe-area-inset-top));left:calc(9px + env(safe-area-inset-left));right:calc(9px + env(safe-area-inset-right));display:flex;justify-content:space-between;align-items:center;pointer-events:none}.eg-hud span,.eg-hint{background:#17352ee8;border:1px solid #c6a76c;border-radius:16px;padding:7px 12px}.eg-hud button{pointer-events:auto}.eg-hint{position:absolute;top:calc(56px + env(safe-area-inset-top));left:50%;transform:translateX(-50%);max-width:85%;text-align:center;pointer-events:none}.eg-hint:empty{display:none}.eg-controls{position:absolute;bottom:calc(10px + env(safe-area-inset-bottom));left:calc(10px + env(safe-area-inset-left));right:calc(10px + env(safe-area-inset-right));display:flex;justify-content:space-between;align-items:end;gap:8px;pointer-events:none}.eg-controls>div{display:flex;gap:5px;flex-wrap:wrap;justify-content:end;max-width:60%}.eg-controls>div:first-child{max-width:35%;justify-content:start}.eg-controls button{pointer-events:auto}.eg-controls [data-key=jump]{background:#886b35e8;min-height:54px}.eg-panel{position:absolute;inset:0;background:#0b211cc7;display:grid;place-items:center;overflow:auto;padding:16px;touch-action:pan-y}.eg-panel[hidden]{display:none}.eg-card{width:min(490px,94%);padding:20px;border:1px solid #c6a76c;border-radius:20px;background:#193b32;color:#f5e6bf;text-align:center;box-shadow:0 12px 40px #0007}.eg-card h2{font: bold 26px Georgia;margin:5px}.eg-card p{line-height:1.45}.eg-card button{margin:4px}.eg-card label{display:block;margin:10px}';
 css.textContent+=' .eg-title{font:600 clamp(13px,2.1vw,20px) Georgia;max-width:38%;text-align:center;text-shadow:0 2px 6px #000;background:linear-gradient(180deg,#403525e8,#182b22ed);border:1px solid #c8a46a;border-radius:22px;padding:8px 13px}.eg-hud span{font:600 14px Georgia;background:linear-gradient(180deg,#473725ed,#1c3025ed);border:2px solid #a87c44;box-shadow:0 2px 7px #0008,inset 0 0 0 1px #e1bc79}.eg-hud button{border-radius:50%;min-width:42px;width:42px;height:42px;font:700 21px Georgia;background:radial-gradient(circle at 30% 20%,#745534,#252a20);border:2px solid #d5b278}.eg-actions{margin-left:0;margin-right:auto;max-width:none!important;display:grid!important;grid-template-columns:repeat(2,60px);gap:7px!important}.eg-actions button{width:60px;height:60px;border-radius:50%;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:5px;background:radial-gradient(circle at 35% 20%,#62523aee,#262b24ef 70%);border:2px solid #c4a16d;box-shadow:0 3px 8px #0009,inset 0 0 0 2px #402f20,inset 0 0 8px #e5bf743b}.eg-actions svg{width:29px;height:29px;fill:none;stroke:#ffe0a2;stroke-width:2.5;stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 1px 2px #37230b)}.eg-actions small{font:10px Georgia;color:#f4d8a0}.eg-actions button[data-held="1"]{background:radial-gradient(circle,#b48e42,#6d5428);box-shadow:0 0 15px #e5c76d66}.eg-touch{position:absolute;display:none;pointer-events:none;width:92px;height:92px;border:2px solid #d6bc8b77;background:#231f1945;border-radius:50%;transform:translate(-50%,-50%);box-shadow:inset 0 0 12px #100f0a70}.eg-touch i{position:absolute;inset:30px;border-radius:50%;background:#c9b48388;border:1px solid #e8d5b1}.eg-touch b{position:absolute;inset:5px;border:1px solid #dfc79b33;border-radius:50%}.eg-panel .eg-card{max-height:92%;overflow:auto;touch-action:pan-y}.eg-panel input{touch-action:auto}@media(max-height:430px){.eg-actions{grid-template-columns:repeat(2,52px)}.eg-actions button{width:52px;height:52px}.eg-actions svg{width:24px;height:24px}.eg-title{padding:5px 9px}.eg-hint{font-size:12px;padding:5px 9px}}@media(max-width:600px){.eg-title{display:none}.eg-hud span{font-size:12px;max-width:80%}}';

 css.textContent+=`
  .eg-panel,.eg-card,.eg-panel *{box-sizing:border-box}
  .eg-panel:has(.eg-map){grid-template-rows:minmax(0,1fr);padding:max(9px,env(safe-area-inset-top)) max(12px,env(safe-area-inset-right)) max(9px,env(safe-area-inset-bottom)) max(12px,env(safe-area-inset-left));background:linear-gradient(180deg,#0b2728aa,#0f221ae8),url('./art/reserve/map.webp') center top/100% 1000%}
  .eg-panel .eg-map{height:100%;padding:18px 14px 12px;width:min(570px,100%);background:linear-gradient(145deg,#244837fa,#122c26fa);max-height:100%;display:flex;flex-direction:column;overflow:hidden}
  .eg-map h2{color:#ffebbe;font:600 clamp(21px,5.9vw,29px)/1.15 Georgia,serif;margin:3px 0 7px}
  .eg-map>p{margin:0 0 14px;color:#d9ddbf;font:14px/1.35 Georgia,serif}
  .eg-map-list{flex:1 1 auto;grid-auto-rows:max-content;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;overflow:auto;min-height:110px;overscroll-behavior:contain;touch-action:pan-y;padding:1px 2px 8px;align-content:start}
  .eg-map .eg-level{position:relative;text-align:left;overflow:hidden;min-height:110px;aspect-ratio:1.55;display:flex;align-items:end;justify-content:start;padding:9px 10px;width:100%;margin:0;background:#315444;white-space:normal;isolation:isolate;border-color:#c3a777;text-shadow:0 1px 3px #14281e;touch-action:pan-y}
  .eg-map .eg-level:hover,.eg-map .eg-level:focus-visible{border-color:#ffe3a2;box-shadow:inset 0 0 0 1px #ffe3a2}
  .eg-map .eg-level:disabled{opacity:.55}
  .eg-level .eg-scene,.eg-level:after{position:absolute;inset:0;z-index:-1}
  .eg-level:after{content:'';background:linear-gradient(180deg,#0014081f 14%,#0a1c1709 30%,#061e19cc 74%,#0c201af7)}
  .eg-scene{background-image:url('./art/reserve/map.webp');background-repeat:no-repeat;background-size:100% 1000%;background-position:center var(--row,0%)}
  .eg-level b{font:600 clamp(14px,3.8vw,18px)/1.08 Georgia,serif;letter-spacing:0;color:#ffefcf;overflow-wrap:anywhere}
  .eg-level small{position:absolute;left:8px;top:8px;border:1px solid #efd29eaa;background:#173c31e8;border-radius:20px;padding:3px 8px;color:#ffedc8;font:600 12px/1.3 system-ui}
  .eg-map-nav{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:8px}
  .eg-map-nav button{margin:0;padding:5px;font:14px/1.15 Georgia,serif}
  .eg-brief{height:clamp(100px,19vh,175px);border-radius:11px;margin-bottom:14px;border:1px solid #dec799aa}
  .eg-hint{width:max-content;max-width:min(86%,550px);line-height:1.3;font-size:14px;box-sizing:border-box}
  @media(max-width:390px){.eg-panel{padding:8px}.eg-panel .eg-map{padding:12px 9px}.eg-map-list{gap:7px}.eg-map .eg-level{padding:8px}}
  @media(max-height:520px){.eg-panel{padding:6px 12px}.eg-panel .eg-map{padding:8px 10px;width:min(860px,100%)}.eg-map-list{grid-template-columns:repeat(4,minmax(0,1fr))}.eg-map h2{font-size:21px;margin:2px 0 9px}.eg-map>p{display:none}.eg-map-nav{grid-template-columns:repeat(4,1fr);margin-top:5px}.eg-level b{font-size:15px}.eg-hint{font-size:12px;top:calc(59px + env(safe-area-inset-top))}.eg-brief{display:none}}
  @media(max-height:520px) and (max-width:660px){.eg-map-list{grid-template-columns:repeat(3,minmax(0,1fr))}}
 `;
 root.append(css);
 const q=x=>root.querySelector(x),cv=q('canvas'),g=cv.getContext('2d'),panel=q('.eg-panel'),hud=q('.eg-hud span'),hint=q('.eg-hint');
 const life=new AbortController(),on=(el,k,fn)=>el.addEventListener(k,fn,{signal:life.signal}),keys=new Set(),pointers=new Map();
 const heroineTiming=createHeroTiming({frames:16,stride:1.04});let run=null,mode='loading',raf=0,previous=0,acc=0,cam=0,camY=0,W=840,H=510,scale=1,cycle=0,rest=0,art={},walk=null,heroineRig=null,noticeUntil=0,audio=null,easy=false,chapter=0,localRecords={},lastBeat=-1,particles=[],stepSound=0,queued=new Set(),finger=null,gestureJump=false,jumpUntil=0,secondFinger=null,carryDir=0,carryRun=false,carryUntil=0,visual=null,magicDust=[],glowStamp=null,reserve=!!options.reserve;
 const img=async path=>{const im=new Image();im.src=path;await im.decode();return im};
 const painted=G.ReserveScenery?.create(g,img);
 function tone(f=520){try{if(!audio||audio.state!=='running')return;const o=audio.createOscillator(),v=audio.createGain(),t=audio.currentTime;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*1.3,t+.09);v.gain.setValueAtTime(.035,t);v.gain.exponentialRampToValueAtTime(.001,t+.13);o.connect(v);v.connect(audio.destination);o.start();o.stop(t+.14)}catch{}}
 function unlock(){try{const A=G.AudioContext||G.webkitAudioContext;if(A){audio??=new A();audio.resume().catch(()=>{})}}catch{}}
 function clear(){keys.clear();queued.clear();pointers.clear();finger=null;secondFinger=null;gestureJump=false;jumpUntil=0;carryDir=0;carryUntil=0;q('.eg-touch').style.display='none';for(const b of root.querySelectorAll('[data-key]'))b.dataset.held='0'}
 function card(title,desc,buttons){panel.hidden=false;panel.replaceChildren();const box=document.createElement('div');box.className='eg-card';const h=document.createElement('h2');h.textContent=title;box.append(h);const p=document.createElement('p');p.textContent=desc;box.append(p);for(const [label,action] of buttons){const b=document.createElement('button');b.textContent=label;b.onclick=action;box.append(b)}panel.append(box);return box}
 function leave(){saveReserve();dispose();root.remove();exit?.()}
 function recordKey(id){return reserve?'reserve-GH-L'+String(id+1).padStart(2,'0'):id===0?'first':'chapter'+(id+1)}
 function records(){return {...(typeof player!=='undefined'?player?.greenhouseEscape:{}),...localRecords}}
 function unlocked(id){return Number.isInteger(id)&&(reserve?GreenhouseEscapeCore.reserveOrder.includes(id):id>=0&&id<GreenhouseEscapeCore.chapters.length)}
 function showHerbarium(){mode='menu';clear();const found=new Set(Object.values(records()).flatMap(r=>r?.herbarium||[]));const box=card('Гербарій оранжереї','Знайдено '+found.size+' із '+GreenhouseEscapeCore.flora.length+' рослин.',[['Карта рівнів',menu],['До оранжереї',leave]]);for(const a of GreenhouseEscapeCore.flora){const el=document.createElement('p');el.textContent=found.has(a.id)?a.name+' — '+a.text:'Невідкрита рослина';box.append(el)}}
 function menu(){saveReserve();painted?.clear();mode='menu';clear();if(reserve)return reserveMenu();const box=card('Втеча із зачарованої оранжереї','Режим тестування: усі 10 рівнів і бонус доступні одразу. Обирай будь-який рівень; проходження та винагороди зберігаються як раніше.',[['Велика ботанічна пригода',()=>{reserve=true;run=null;menu()}],['Гербарій',showHerbarium],['До оранжереї',leave]]);
 const options=document.createElement('label'),check=document.createElement('input');check.type='checkbox';check.checked=easy;check.onchange=()=>easy=check.checked;options.append(check,document.createTextNode(' Полегшений режим'));box.append(options);
 const grid=document.createElement('div');grid.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:7px;max-height:42vh;overflow:auto;touch-action:pan-y;padding:3px';
 for(const [id,m] of GreenhouseEscapeCore.chapters.entries()){const rec=records()[recordKey(id)],btn=document.createElement('button');btn.disabled=!unlocked(id);btn.style.cssText='position:relative;text-align:left;overflow:hidden;min-height:84px;white-space:normal;background:linear-gradient(90deg,#17392aeb,#17392a99),url("./'+m[1]+'") center/cover;border-color:'+m[3];btn.textContent=(id===10?'Бонус':String(id+1).padStart(2,'0'))+' · '+m[0]+(rec?.completed?' · '+(rec.medal||'✓'):'')+(!unlocked(id)?' 🔒':'');const small=document.createElement('small');small.style.cssText='display:block;font-weight:400;margin-top:5px;color:#eddfbb';small.textContent=rec?.completed?'✦ '+rec.sparks+' · Духи '+rec.spirits+' · '+rec.time.toFixed(1)+' с':m[2];btn.append(small);btn.onclick=()=>start(easy,id);grid.append(btn)}box.append(grid);
 const p=document.createElement('p');p.textContent='Керуй рухом пальцем у правій частині екрана. Один дотик — стрибок; утримання — планерування. Кнопки здібностей — ліворуч. Можна стрибати другим пальцем, не припиняючи рух. Торкнися клітки героїнею, щоб звільнити духа. Повторний дотик у повітрі — подвійний стрибок. Ривок — кнопка ліворуч; підкат у повітрі — удар униз. Ліана також активує висхідний потік.';box.append(p)}
 function saveReserve(){
 if(!reserve||!run?.s.level.reserve||run.s.finished)return;
 const s=run.s,key=recordKey(chapter),prior=records()[key]||{},record={...prior,resume:{checkpoint:{...s.checkpoint},objectives:[...s.objectives],secrets:(s.level.collectibles||[]).filter(a=>a.got).map(a=>a.id),water:(s.level.waterZones||[]).map(w=>({id:w.id,targetY:w.targetY})),time:s.time,season:s.season}};
 localRecords[key]=record;
 try{const hero=typeof player!=='undefined'?player:null;if(hero&&typeof persistHero==='function'){const next={...hero,greenhouseEscape:{...hero.greenhouseEscape,[key]:record},lastSaved:new Date().toISOString()};if(persistHero(next))Object.assign(hero,next)}}catch{}
 }
 function scenePreview(id){
   const image=document.createElement('div');image.className='eg-scene';
   image.setAttribute('aria-hidden','true');image.style.setProperty('--row',(id/9*100)+'%');
   return image;
 }
 function reserveMenu(){
   ReserveBotany.sync();
   const meta=GreenhouseEscapeCore.reserveChapters,order=GreenhouseEscapeCore.reserveOrder;
   const box=card('Велика ботанічна пригода','Обери будь-яку з '+order.length+' доступних локацій. Знайдене насіння можна виростити в розсаднику.',[]);
   box.classList.add('eg-map');
   const path=document.createElement('div');path.className='eg-map-list';
   for(const id of [...order,...meta.map((_,i)=>i).filter(i=>!order.includes(i))]){
     const m=meta[id],rec=records()[recordKey(id)],btn=document.createElement('button');
     btn.className='eg-level';btn.disabled=!unlocked(id);btn.title=m[2];
     if(G.ReserveScenery?.supports(id))btn.append(scenePreview(id));
     else btn.style.background='linear-gradient(#16412c66,#122d27b0),url("./'+m[1]+'") center/cover';
     const number=document.createElement('small'),name=document.createElement('b');
     number.textContent=String(id+1).padStart(2,'0')+(rec?.completed?'  ✓':btn.disabled?' · У розробці':rec?.resume?' · Продовжити':'');
     name.textContent=m[0];btn.append(number,name);btn.onclick=()=>reserveBrief(id);path.append(btn);
   }
   const nav=document.createElement('div');nav.className='eg-map-nav';
   for(const [text,fn] of [['Атлас насіння',reserveAtlas],['Розсадник',()=>ReserveBotany.open()],['Попередня пригода',()=>{reserve=false;run=null;menu()}],['До оранжереї',leave]]){
     const b=document.createElement('button');b.textContent=text;b.onclick=fn;nav.append(b);
   }
   box.append(path,nav);
 }
 function professorNote(box,line){
  const row=document.createElement('div');row.style.cssText='display:flex;align-items:center;gap:12px;margin:12px 0;text-align:left';
  const face=document.createElement('img');face.src='./professor-herbology/portrait.webp';face.alt='Професорка травознавства';face.style.cssText='width:76px;height:120px;object-fit:contain;flex-shrink:0';
  const bubble=document.createElement('p');bubble.style.cssText='flex:1;background:#f6e8cb;color:#354432;border:1px solid #c5aa76;border-radius:16px;padding:12px;margin:0;font:15px/1.45 Georgia,serif';bubble.textContent=line;
  row.append(face,bubble);box.insertBefore(row,box.children[2]||null);
 }
 function reserveAtlas(){mode='menu';clear();ReserveBotany.sync();const box=card('Атлас магічних рослин','Вигадані ботанічні види академії. Записи й насіння відкриваються за завершені секції.',[['Книга академії',()=>AcademyBooks.open({reserveFlora:true})],['Розсадник',()=>ReserveBotany.open()],['Карта заповідника',menu],['До оранжереї',leave]]);
  const found=records();for(const id of GreenhouseEscapeCore.reserveOrder){const a=ReserveBotany.byId(id),p=document.createElement('p');if(found[recordKey(id)]?.completed){p.textContent=a.name+' — '+a.story;const art=ReserveBotany.illustration(a);box.append(art,p)}else{p.textContent='Невідкрита рослина · '+a.chapter;box.append(p)}}
 }
 function reserveBrief(id){painted?.prepare(id);const m=GreenhouseEscapeCore.reserveChapters[id],rec=records()[recordKey(id)],a=ReserveBotany.byId(id);const buttons=[['Почати спочатку',()=>start(easy,id)],['До карти',menu]];if(rec?.resume)buttons.unshift(['Продовжити',()=>start(easy,id,true)]);const box=card(m[0],'Ботанічне дослідження · '+m[3],buttons);professorNote(box,m[2]+' '+(a?'Твоя знахідка — '+a.name+'.':'Знайди рідкісну рослину.'));if(G.ReserveScenery?.supports(id)){const preview=scenePreview(id);preview.classList.add('eg-brief');box.prepend(preview)}}
 function start(accessible,id=chapter,resume=false){if(!unlocked(id))return;unlock();easy=accessible;chapter=id;run=GreenhouseEscapeCore.create(reserve?GreenhouseEscapeCore.makeReserve(id):GreenhouseEscapeCore.makeLevel(id),easy);if(reserve&&resume){const r=records()[recordKey(id)]?.resume;if(r){const s=run.s;s.checkpoint={...r.checkpoint};s.p.x=r.checkpoint.x;s.p.y=r.checkpoint.y-s.p.h;s.objectives=[...(r.objectives||[])];s.season=r.season||s.level.initialSeason||null;for(const z of s.level.objectives)z.done=s.objectives.includes(z.id);for(const k of s.level.locks)k.open=k.needs.every(a=>s.objectives.includes(a));for(const a of s.level.collectibles)a.got=(r.secrets||[]).includes(a.id);for(const w of s.level.waterZones||[]){const saved=r.water?.find(a=>a.id===w.id);if(saved)w.y=w.targetY=saved.targetY;}s.crystals=(r.secrets||[]).length;s.time=r.time||0}}heroineTiming.reset();cam=cycle=rest=stepSound=0;camY=verticalGoal(run.s.p);cam=Math.max(0,Math.min(run.s.level.width-W,run.s.p.x-W*.5));lastBeat=-1;particles=[];magicDust=[];visual=null;acc=previous=0;mode='play';clear();panel.hidden=true;hint.textContent=(reserve?GreenhouseEscapeCore.reserveChapters:GreenhouseEscapeCore.chapters)[id][2];noticeUntil=3;q('.eg-title').textContent=run.s.level.title;const up=q('[data-key=up]');const upLabel=run.s.level.interactives?.some(x=>x.kind==='wind')?'Потік':run.s.level.waterZones?.length?'Плисти':'Ліана';up.querySelector('small').textContent=upLabel;up.setAttribute('aria-label',upLabel);up.title=upLabel;const down=q('[data-key=down]');const downLabel=run.s.level.mode==='reservoir'?'Пірнати / присісти':'Присісти';down.querySelector('small').textContent=run.s.level.mode==='reservoir'?'Пірнати':'Присісти';down.setAttribute('aria-label',downLabel);down.title=downLabel;if(run.s.level.mode==='reservoir'){up.querySelector('small').textContent='Спливати';up.setAttribute('aria-label','Спливати');up.title='Спливати';hint.textContent='У воді: тримай «Спливати» або «Пірнати». Біля важеля тримай «Магія».';noticeUntil=run.s.time+6;}if(run.s.level.mode==='arena')hint.textContent=run.s.level.gates[0].label;if(reserve&&painted&&G.ReserveScenery.supports(id)){
   const active=run;
   painted.prepare(id).then(loaded=>{
     if(run===active&&mode==='play'&&!loaded){hint.textContent='Увімкнено резервне оформлення';noticeUntil=run.s.time+4}
   });
   return;
 }
 painted?.clear();const path=run.s.level.bg;if(!art.backgrounds[path])img('./'+path).then(im=>{art.backgrounds[path]=im}).catch(()=>{})}
 function pause(){if(mode!=='play')return;saveReserve();mode='pause';clear();card('Пауза','Твоя пригода чекає.',[['Продовжити',()=>{mode='play';previous=0;panel.hidden=true}],['Почати спочатку',()=>start(easy)],['Карта рівнів',menu],['До оранжереї',leave]])}
 function finish(){if(reserve)return finishReserve();mode='result';clear();const s=run.s,L=s.level,total=L.spirits.length,secretTotal=L.spirits.filter(a=>a.secret).length;const medal=s.spirits===total&&s.secrets===secretTotal?'Золото':s.spirits>=Math.ceil(total/2)?'Срібло':'Бронза';const record={sparks:s.sparks,spirits:s.spirits,secrets:s.secrets,time:s.time,completed:true,medal,crystals:s.crystals,herbarium:s.herbarium,visited:s.visited,damage:s.damage,exploration:Math.round(100*(s.spirits+(L.collectibles||[]).filter(a=>a.got).length)/(Math.max(1,L.spirits.length+(L.collectibles?.length||0))))};let saved=false;
 const key=recordKey(chapter),old=records()[key],medalRank={Бронза:1,Срібло:2,Золото:3};const best={...record,sparks:Math.max(old?.sparks||0,record.sparks),spirits:Math.max(old?.spirits||0,record.spirits),secrets:Math.max(old?.secrets||0,record.secrets),time:Math.min(old?.time??Infinity,record.time),crystals:Math.max(old?.crystals||0,record.crystals),herbarium:[...new Set([...(old?.herbarium||[]),...record.herbarium])],exploration:Math.max(old?.exploration||0,record.exploration),medal:(medalRank[old?.medal]||0)>medalRank[medal]?old.medal:medal};localRecords[key]=best;
 try{const hero=typeof player!=='undefined'?player:null;if(hero&&typeof persistHero==='function'){const candidate={...hero,greenhouseEscape:{...hero.greenhouseEscape,[key]:best},lastSaved:new Date().toISOString()};if(persistHero(candidate)){Object.assign(hero,candidate);saved=true;if(typeof updateHeader==='function')updateHeader()}}}catch{}
 const buttons=[['Гербарій',showHerbarium],['Повторити',()=>start(easy)],['Карта рівнів',menu],['До оранжереї',leave]];if(chapter<10)buttons.unshift([chapter===9?'Бонусний рівень':'Наступний рівень',()=>start(easy,chapter+1)]);
 card(chapter===9?'Рівновагу відновлено!':'Рівень завершено!','Медаль: '+medal+' · Іскри: '+s.sparks+' · Духи: '+s.spirits+'/'+total+' · Секрети: '+s.secrets+'/'+secretTotal+' · Час: '+s.time.toFixed(1)+' с. '+' Кристали: '+s.crystals+' · Рослини: '+s.herbarium.length+' · Досліджено '+record.exploration+'%. '+(L.rhythm?'Ритм: '+s.rhythmHits+' · ':'')+(saved?'Результат збережено.':'Результат доступний у поточному сеансі.'),buttons)}
 function finishReserve(){mode='result';clear();const s=run.s,m=GreenhouseEscapeCore.reserveChapters[chapter],key=recordKey(chapter),old=records()[key]||{},rec={...old,completed:true,reward:m[3],time:Math.min(old.time??Infinity,s.time),secrets:Math.max(old.secrets||0,s.crystals),secretIds:[...new Set([...(old.secretIds||[]),...s.level.collectibles.filter(a=>a.got).map(a=>a.id)])],resume:null};localRecords[key]=rec;let saved=false,added=0;
 try{const hero=typeof player!=='undefined'?player:null;if(hero&&typeof persistHero==='function'){const result=ReserveBotany.awardCandidate(hero,chapter,rec);if(result&&persistHero(result.hero)){Object.assign(hero,result.hero);saved=true;added=result.added;if(typeof updateHeader==='function')updateHeader()}}}catch(error){console.warn('Reserve reward',error)}
 const order=GreenhouseEscapeCore.reserveOrder,next=order[order.indexOf(chapter)+1],buttons=[['Атлас насіння',reserveAtlas],['Виростити рослину',()=>ReserveBotany.open({id:chapter})],['Карта заповідника',menu],['Повторити',()=>start(easy)],['До оранжереї',leave]];if(next!==undefined)buttons.unshift(['Наступна секція',()=>reserveBrief(next)]);
 const box=card(chapter===19?'Серце оранжереї відновлено!':'Секцію завершено!',m[3]+' · Час: '+s.time.toFixed(1)+' с. '+(saved?(added?'Насіння +'+added+' у сумці. ':'Запис і попередні винагороди збережено. ')+'Секрети: '+rec.secrets+'.':'Не вдалося записати результат; він доступний у поточному сеансі.'),buttons);
 const plant=ReserveBotany.byId(chapter);professorNote(box,plant.story+' '+(chapter===19?'Тепер можемо виростити Серце в нашому розсаднику.':'Зазирни до книги та спробуй виростити цю рослину.'));
 }
 const mapping={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',Space:'jump',KeyX:'attack',KeyC:'dash',ShiftLeft:'run',ShiftRight:'run'};
 on(window,'keydown',e=>{if(e.code==='Escape'){if(mode==='play')pause();return}if(mode==='play'&&mapping[e.code]){e.preventDefault();keys.add(mapping[e.code]);if(!e.repeat)queued.add(mapping[e.code])}});on(window,'keyup',e=>keys.delete(mapping[e.code]));on(window,'blur',pause);on(document,'visibilitychange',()=>{if(document.hidden)pause()});
 for(const b of root.querySelectorAll('[data-key]')){on(b,'pointerdown',e=>{if(mode!=='play')return;e.preventDefault();b.setPointerCapture(e.pointerId);pointers.set(e.pointerId,b.dataset.key);queued.add(b.dataset.key);b.dataset.held='1'});for(const k of ['pointerup','pointercancel','lostpointercapture'])on(b,k,e=>{pointers.delete(e.pointerId);b.dataset.held=[...pointers.values()].includes(b.dataset.key)?'1':'0'})}
 const touch=q('.eg-touch'),knob=touch.querySelector('i');
 function jumpTap(now,hold=false){queued.add('jump');jumpUntil=Math.max(jumpUntil,now+24);if(hold)gestureJump=true}
 function updateFinger(e){if(!finger||finger.id!==e.pointerId)return;const d=e.clientX-finger.x,dy=e.clientY-finger.y;finger.dx=d;finger.moved||=Math.hypot(d,dy)>9;knob.style.transform='translateX('+Math.max(-30,Math.min(30,d*.65))+'px)';if(finger.steer&&dy<-42&&!finger.swiped){finger.swiped=true;finger.jump=true;jumpTap(performance.now(),true)}}
 on(cv,'pointerdown',e=>{if(mode!=='play')return;e.preventDefault();cv.setPointerCapture(e.pointerId);const now=performance.now(),rect=root.getBoundingClientRect();if(finger){if(secondFinger)return;secondFinger={id:e.pointerId,jump:true};jumpTap(now,true);return}const steer=e.clientX>=rect.left+rect.width*.43;finger={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,moved:false,jump:!steer,steer,start:now,swiped:false};if(!steer){jumpTap(now,true);return}touch.style.left=e.clientX-rect.left+'px';touch.style.top=e.clientY-rect.top+'px';touch.style.display='none';knob.style.transform='translateX(0px)'});
 on(cv,'pointermove',updateFinger);
 function release(e,cancel=false){if(secondFinger?.id===e.pointerId){secondFinger=null;gestureJump=!!finger?.jump;return}if(!finger||finger.id!==e.pointerId)return;updateFinger(e);const now=performance.now();if(!cancel&&finger.steer&&!finger.moved&&!finger.jump)jumpTap(now);carryDir=0;carryUntil=0;finger=null;gestureJump=!!secondFinger?.jump;touch.style.display='none'}
 on(cv,'pointerup',e=>release(e));on(cv,'pointercancel',e=>release(e,true));on(cv,'lostpointercapture',e=>release(e,true));
 q('.eg-hud button').onclick=pause;
 function resize(){const d=Math.min(1.5,devicePixelRatio||1),w=root.clientWidth,h=root.clientHeight;if(!w||!h)return;const cw=Math.round(w*d),ch=Math.round(h*d);if(cv.width===cw&&cv.height===ch)return;cv.width=cw;cv.height=ch;scale=Math.min(cv.height/510,cv.width/540);W=cv.width/scale;H=cv.height/scale;if(run){
   camY=verticalGoal(run.s.p);
   if(run.s.level.reserve&&G.ReserveScenery?.supports(run.s.level.id))
     cam=Math.max(0,Math.min(run.s.level.width-W,run.s.p.x+run.s.p.w*.5-W*.5));
 }}
 on(window,'resize',resize);resize();
 function ellipse(x,y,rx,ry,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0,0,7);g.fill()}
 function sprite(im,sx,sy,sw,sh,x,y,w,h){if(im)g.drawImage(im,sx,sy,sw,sh,x,y,w,h)}

 const themes=[
 {kind:'glass',sky:'#d9dcc5',deep:'#667c68',mid:'#849b82',base:'#9ca786',top:'#e0d9b7',shadow:'#596c52',accent:'#c4a471',mote:'#eee8b253'},
 {kind:'mushroom',sky:'#c8b7a0',deep:'#5c6e60',mid:'#8f7562',base:'#80604a',top:'#c69263',shadow:'#513f39',accent:'#d7b08c',mote:'#eed6a34d'},
 {kind:'root',sky:'#6f6658',deep:'#2b3430',mid:'#554b3c',base:'#71543d',top:'#9b794e',shadow:'#382d28',accent:'#ba9262',mote:'#d5b77c3f'},
 {kind:'water',sky:'#b6d2d1',deep:'#46767d',mid:'#7ca8a3',base:'#3d8278',top:'#9cbf90',shadow:'#285b5e',accent:'#a6e0d5',mote:'#d6f5eb40'},
 {kind:'tower',sky:'#c9dfd9',deep:'#63867d',mid:'#94b1a3',base:'#4b7553',top:'#a5bc7b',shadow:'#2d5647',accent:'#d1d2a4',mote:'#f3f8df45'},
 {kind:'mirror',sky:'#aba8c5',deep:'#4e4b75',mid:'#777c9a',base:'#76748f',top:'#c2c6d6',shadow:'#3f405e',accent:'#c1b2e0',mote:'#e1d8fc40'},
 {kind:'macro',sky:'#e2dfb6',deep:'#7d9763',mid:'#a9b48b',base:'#829c54',top:'#c9d28a',shadow:'#4b713f',accent:'#e5c27e',mote:'#fbebae40'},
 {kind:'night',sky:'#46577a',deep:'#202e4a',mid:'#424f6c',base:'#526d70',top:'#9fb5a7',shadow:'#303b50',accent:'#c7a6bf',mote:'#e8d5aa40'},
 {kind:'ruin',sky:'#a48a80',deep:'#493f40',mid:'#75635e',base:'#74614b',top:'#b6a384',shadow:'#443b37',accent:'#c78d67',mote:'#e0b89940'},
 {kind:'heart',sky:'#7b9991',deep:'#203e42',mid:'#4a7065',base:'#3c695b',top:'#b2c69a',shadow:'#234b44',accent:'#d2bc7d',mote:'#e5dfac40'},
 {kind:'night',sky:'#586a86',deep:'#2b3e50',mid:'#526479',base:'#52776b',top:'#9cbbae',shadow:'#344d54',accent:'#c7bad6',mote:'#eee0b940'}
 ];
 // Reserve scenery is painted once into a bounded, reusable backdrop canvas.
 // It is decorative only: no collision geometry or hero animation changes.
 const reserveLooks={
  0:['#d9e3ce','#779988','#456d54','#a8b98a','ivy'],
  1:['#b8aa89','#786951','#51483a','#b8a47a','roots'],
  2:['#e7d8ba','#a49272','#706953','#c6ab78','doors'],
  3:['#e7dfba','#8da77c','#4f7555','#c49193','flowers'],
  4:['#cae2dd','#75a9a7','#477d81','#c7d8b5','water'],
  5:['#e2ccbc','#a18b9a','#62556b','#d5a180','mushrooms'],
  6:['#e7d9b6','#a18b63','#665d46','#c4a26b','workshop'],
  7:['#e4edf0','#a4c2cd','#688b9d','#dce9e6','ice'],
  8:['#bbc9df','#6c8c9b','#465e76','#e5d29a','fireflies'],
  9:['#e8e9d4','#a0beb3','#6d9887','#d8c69b','wind'],
  11:['#eadccc','#bba0ad','#788c72','#dbb8c5','petals'],
  16:['#e1e3c9','#a4b690','#728966','#dec18c','seasons'],
  19:['#d5e5c7','#86ad8b','#4c7864','#e0ca8e','heart']
 };
 const seasonLooks={spring:['#e1e8c8','#a6bb8c','#658c64','#e2c6c1'],summer:['#f0e2b9','#b5bb78','#6b905b','#e2c477'],autumn:['#efdcc0','#bc956b','#8b7959','#d9a36b'],winter:['#e2eaf0','#a0bbc5','#668994','#d9e9e5']};
 let scenery=null,simpleScenery=false,renderFaults=0;
 function reserveBackdrop(s,bg){
  const cfg=reserveLooks[s.level.id];if(!cfg)return false;
  const [sky,mid,deep,accent]=seasonLooks[s.season]||cfg;
  const key=s.level.id+':'+(s.season||'')+':'+(bg?.naturalWidth||bg?.width||0)+':'+s.level.bg;
  if(scenery?.key!==key||scenery.source!==bg){
   if(scenery){scenery.image.width=scenery.image.height=0;scenery=null;}
   const c=document.createElement('canvas');c.width=1170;c.height=570;
   const q=c.getContext('2d');if(!q)return false;q.scale(.75,.75);const T=1560,B=760,kind=cfg[4];
   const grad=(x,y,x2,y2,colors)=>{const a=q.createLinearGradient(x,y,x2,y2);colors.forEach((v,i)=>a.addColorStop(i/(colors.length-1),v));return a};
   const oval=(x,y,rx,ry,col,angle=0)=>{q.fillStyle=col;q.beginPath();q.ellipse(x,y,rx,ry,angle,0,Math.PI*2);q.fill()};
   const line=(col,w,fn)=>{q.strokeStyle=col;q.lineWidth=w;q.lineCap='round';q.lineJoin='round';q.beginPath();fn();q.stroke()};
   const leaf=(x,y,len,angle,col)=>{q.save();q.translate(x,y);q.rotate(angle);q.beginPath();q.moveTo(0,0);q.bezierCurveTo(len*.23,-len*.34,len*.75,-len*.3,len,0);q.bezierCurveTo(len*.62,len*.29,len*.16,len*.33,0,0);q.fillStyle=grad(0,-len*.3,0,len*.25,[accent,col,deep]);q.fill();line(col,1.3,()=>{q.moveTo(0,0);q.quadraticCurveTo(len*.5,-3,len,0);for(let n=1;n<5;n++){let p=n*len/6;q.moveTo(p,0);q.lineTo(p+len*.18,-len*.12);q.moveTo(p,0);q.lineTo(p+len*.18,len*.12)}});q.restore()};
   const bloom=(x,y,r,n,col)=>{q.save();q.translate(x,y);for(let j=0;j<n;j++){q.save();q.rotate(j*Math.PI*2/n);oval(r*.7,0,r*.78,r*.27,col);oval(r*.65,-2,r*.46,r*.095,accent);q.restore()}oval(0,0,r*.31,r*.31,'#b49d68');for(let j=0;j<9;j++)oval(Math.cos(j*.7)*r*.17,Math.sin(j*.7)*r*.17,2,2,'#efe0ad');q.restore()};
   const arch=(x,y,w,h,style='glass')=>{q.save();q.translate(x,y);const metal=style==='wood'?'#9b7955':style==='ice'?'#d1e5eb':deep;
    q.fillStyle=grad(0,0,w,h,[sky,mid,deep]);q.globalAlpha=.22;q.beginPath();q.moveTo(0,h);q.lineTo(0,h*.27);q.quadraticCurveTo(w*.5,-h*.23,w,h*.27);q.lineTo(w,h);q.closePath();q.fill();q.globalAlpha=1;
    line(metal,18,()=>{q.moveTo(0,h);q.lineTo(0,h*.27);q.quadraticCurveTo(w*.5,-h*.23,w,h*.27);q.lineTo(w,h)});
    line(accent,3,()=>{q.moveTo(10,h);q.lineTo(10,h*.27);q.quadraticCurveTo(w*.5,-h*.19,w-10,h*.27);q.lineTo(w-10,h)});
    line(metal,5,()=>{q.moveTo(w*.5,h);q.lineTo(w*.5,h*.02);q.moveTo(3,h*.37);q.lineTo(w-3,h*.37);q.moveTo(3,h*.69);q.lineTo(w-3,h*.69)});
    oval(0,h*.27,17,8,metal);oval(w,h*.27,17,8,metal);q.restore()};
   const gear=(x,y,r)=>{q.save();q.translate(x,y);q.fillStyle=grad(-r,-r,r,r,['#dbc395','#af8d55','#6d634e']);q.beginPath();for(let j=0;j<48;j++){const a=j*Math.PI/24,rr=j%4===0||j%4===3?r:r*.87;const px=Math.cos(a)*rr,py=Math.sin(a)*rr;j?q.lineTo(px,py):q.moveTo(px,py)}q.closePath();q.fill();q.strokeStyle='#78654b';q.lineWidth=3;q.stroke();oval(0,0,r*.64,r*.64,deep);line(accent,9,()=>{for(let j=0;j<6;j++){q.moveTo(0,0);q.lineTo(Math.cos(j*Math.PI/3)*r*.7,Math.sin(j*Math.PI/3)*r*.7)}});oval(0,0,r*.2,r*.2,'#d7b87a');q.restore()};
   q.fillStyle=grad(0,0,0,B,[sky,mid,deep]);q.fillRect(0,0,T,B);
   // Approved landscape textures are retained as a quiet distant layer.
   if(bg){q.save();q.globalAlpha=.23;q.filter='saturate(.55) contrast(.86) blur(1.3px)';const ratio=Math.max(T/bg.width,B/bg.height),w=bg.width*ratio,h=bg.height*ratio;q.drawImage(bg,(T-w)/2,(B-h)/2,w,h);q.restore()}
   for(let j=0;j<4;j++){q.globalAlpha=.11+j*.055;q.fillStyle=j%2?mid:deep;q.beginPath();q.moveTo(0,B);q.lineTo(0,B*.57+j*28);for(let x=0;x<=T;x+=65)q.lineTo(x,B*.58+j*29+Math.sin(x*.009+j*2)*54+Math.cos(x*.023)*17);q.lineTo(T,B);q.closePath();q.fill()}q.globalAlpha=1;
   // Distinct silhouettes: they never obscure the collision surface.
   q.save();q.globalAlpha=.66;
   for(let i=0;i<5;i++){
    const x=i*350-115,fl=(i%2?1:-1);
    if(kind==='roots'){
     line('#64543e',68,()=>{q.moveTo(x-25,-35);q.bezierCurveTo(x+260,160,x-100,435,x+220,B+30)});
     line('#a29170',12,()=>{q.moveTo(x-9,-35);q.bezierCurveTo(x+243,160,x-84,435,x+236,B+30)});
     for(let j=0;j<5;j++){let y=110+j*120;line('#837253',15,()=>{q.moveTo(x+130,y);q.quadraticCurveTo(x+fl*110,y+65,x+fl*165,y+98)})}
     for(let j=0;j<3;j++){q.fillStyle='#b8d5c9';q.beginPath();q.moveTo(x+95+j*22,610);q.lineTo(x+112+j*22,530-j*17);q.lineTo(x+126+j*22,608);q.closePath();q.fill()}
    }else if(kind==='doors'){
     arch(x+35,95,275,560);q.fillStyle=grad(x,0,x+275,0,['#8d7857','#c1ab82','#907b58']);q.fillRect(x+55,345,235,300);line(deep,6,()=>{q.moveTo(x+172,350);q.lineTo(x+172,645)});oval(x+157,510,8,12,accent);oval(x+189,510,8,12,accent);bloom(x+172,420,30,6,accent)
    }else if(kind==='workshop'){
     arch(x+30,70,280,610,'wood');line('#937953',11,()=>{q.moveTo(x+25,165);q.lineTo(x+310,165);q.moveTo(x+48,165);q.lineTo(x+48,570);q.moveTo(x+290,165);q.lineTo(x+290,570)});gear(x+105,232,57);gear(x+214,300,67);q.fillStyle='#967953';q.fillRect(x+23,570,290,20);q.fillStyle=accent;q.fillRect(x+252,450,43,91)
    }else if(kind==='ice'){
     arch(x+35,95,280,590,'ice');for(let j=0;j<8;j++){const xx=x+35+j*35,len=40+(j*37+i*41)%120;q.fillStyle=grad(xx,120,xx,120+len,['#f5fbf8','#a9c8d3','#dde9ed']);q.beginPath();q.moveTo(xx-10,120);q.lineTo(xx+12,120);q.lineTo(xx+2,120+len);q.closePath();q.fill()}for(let j=0;j<3;j++){line('#e8f1ef',2,()=>{const xx=x+70+j*70,y=320+(j%2)*130;for(let k=0;k<6;k++){q.moveTo(xx,y);q.lineTo(xx+Math.cos(k*Math.PI/3)*25,y+Math.sin(k*Math.PI/3)*25)}})}
    }else if(kind==='water'){
     arch(x+25,55,285,600);q.save();q.globalAlpha=.32;q.fillStyle=grad(0,300,0,740,['#d2ece3','#4f9998','#487c89']);q.fillRect(x+38,405,260,355);q.restore();for(let j=0;j<6;j++){const xx=x+45+j*47;line('#729c88',5,()=>{q.moveTo(xx,B);q.quadraticCurveTo(xx-21,620,xx+9,480+j%3*24)});leaf(xx,525+j%3*24,42,-1.25,mid)}oval(x+160,560,120,12,'#b1d0ad');bloom(x+175,520,30,7,'#e0d2b3')
    }else if(kind==='mushrooms'){
     const cx=x+176,cy=280+(i%3)*55,r=130+(i%2)*30;line('#a99b80',46,()=>{q.moveTo(cx,B);q.quadraticCurveTo(cx-35,cy+180,cx,cy)});q.beginPath();q.moveTo(cx-r,cy);q.bezierCurveTo(cx-r*.8,cy-140,cx+r*.75,cy-150,cx+r,cy);q.quadraticCurveTo(cx,cy+48,cx-r,cy);q.fillStyle=grad(0,cy-150,0,cy+48,[accent,'#9b829d',deep]);q.fill();for(let j=0;j<9;j++)oval(cx+(j*61%210)-105,cy-20-(j*19%65),9+j%3*3,5,'#e9d7c5');
    }else if(kind==='wind'){
     arch(x+30,65,278,570);for(let j=0;j<4;j++){const y=180+j*110;line('#edf0d8',5,()=>{q.moveTo(x-10,y);q.bezierCurveTo(x+120,y-52,x+205,y+40,x+340,y-15)});leaf(x+70+j*43,y,40,-.4,mid)}for(let j=0;j<4;j++)oval(x+70+j*60,120+(j%2)*35,28,8,'#e4e6d0');
    }else if(kind==='heart'){
     const cx=x+190;line('#70916c',38,()=>{q.moveTo(cx-35,B);q.bezierCurveTo(cx+60,480,cx-45,330,cx,230)});for(let j=0;j<4;j++)leaf(cx,360+j*83,130,j%2?-.7:-2.5,mid);bloom(cx,218,101,8,accent);oval(cx,218,29,29,'#e7dca3');line('#d4c38b',3,()=>{q.moveTo(cx-130,550);q.quadraticCurveTo(cx,470,cx+130,550)});
    }else{
     if(kind==='ivy'||kind==='seasons')arch(x+25,75,285,630);
     if(kind==='ivy'){line('#6e8d60',13,()=>{q.moveTo(x+40,B);q.bezierCurveTo(x+230,560,x-65,260,x+170,-10)});for(let j=0;j<8;j++)leaf(x+75+Math.sin(j*1.6)*55,690-j*83,65,j%2?-1.3:-2.7,mid)}
     else{const cx=x+160,cy=215+(i%3)*65;line(mid,17,()=>{q.moveTo(cx+20,B);q.bezierCurveTo(cx-80,540,cx+45,400,cx,cy)});for(let j=0;j<4;j++)leaf(cx,410+j*75,105,j%2?-.6:-2.5,mid);bloom(cx,cy,kind==='petals'?110:kind==='flowers'?88:kind==='fireflies'?59:78,kind==='petals'?11:7,accent)}
    }
   }q.restore();
   // Fine texture and foreground silhouettes, kept muted and below the play lane.
   for(let j=0;j<60;j++){let x=(j*173.37)%T,y=575+(j*71%183);q.globalAlpha=.12+(j%4)*.03;leaf(x,y,20+j%5*7,-1.2+(j%3)*.65,deep)}q.globalAlpha=1;
   const glow=q.createRadialGradient(T*.55,45,20,T*.55,45,610);glow.addColorStop(0,'rgba(255,244,206,.30)');glow.addColorStop(1,'rgba(255,244,206,0)');q.fillStyle=glow;q.fillRect(0,0,T,B);
   scenery={key,source:bg,image:c};
  }
  const c=scenery.image,bw=Math.max(W,H*c.width/c.height),off=((cam*.11%bw)+bw)%bw;
  g.fillStyle=deep;g.fillRect(0,0,W,H);g.drawImage(c,-off,0,bw,H);if(off+bw>0&&bw-off<W)g.drawImage(c,bw-off,0,bw,H);
  if(cfg[4]==='fireflies'||cfg[4]==='wind'||cfg[4]==='ice'){const count=cfg[4]==='fireflies'?22:14;for(let i=0;i<count;i++){const x=((i*197+Math.sin(s.time*.6+i)*19-cam*.16)%W+W)%W,y=((i*79+(cfg[4]==='ice'?1:-1)*s.time*13)%H+H)%H;g.globalAlpha=.35+.22*Math.sin(s.time*1.5+i);ellipse(x,y,cfg[4]==='wind'?10:2.1,cfg[4]==='wind'?1.5:2.1,cfg[4]==='fireflies'?'#f7e5a5':'#eaf4e5')}g.globalAlpha=1}
  return true;
 }
 function reserveProp(z,s){
  const ready=!z.needs||z.needs.every(k=>s.objectives.includes(k));
  const active=z.season?z.season===s.season:z.done,kind=z.season?'season':/crank|valve|lever|drain|lift|water-petals|warm-water/.test(z.id)?'mechanism':/lamp|light|warm-sun|heart-/.test(z.id)?'lamp':'seed';
  g.save();g.translate(z.x,z.y);g.globalAlpha=ready?1:.48;
  if(painted?.ready(s.level)&&!simpleScenery&&z.action){
   ellipse(0,0,22,22,active?'#407e4c':'#2e423ee6');
   g.strokeStyle=active?'#cdf1aa':'#ffe6b0';g.lineWidth=1.5;g.stroke();
 }
 if(kind==='mechanism'){
   const metal=g.createLinearGradient(-18,-16,18,22);metal.addColorStop(0,'#e2ce9d');metal.addColorStop(.4,'#a78d59');metal.addColorStop(1,'#65583e');g.fillStyle=metal;g.strokeStyle='#d9bb7a';g.lineWidth=2;g.fillRect(-18,10,36,13);g.strokeRect(-18,10,36,13);ellipse(0,0,16,16,'#7c6846');g.strokeStyle='#ddbd82';g.lineWidth=4;g.beginPath();g.arc(0,0,14,0,Math.PI*2);g.stroke();g.rotate(active?Math.PI*.48:0);for(let i=0;i<4;i++){g.rotate(Math.PI/2);g.beginPath();g.moveTo(0,0);g.lineTo(0,13);g.stroke()}ellipse(0,0,5,5,'#efd49b');
  }else if(kind==='lamp'||kind==='season'){
   const colors={spring:'#b7d69e',summer:'#f1cf8c',autumn:'#d6a177',winter:'#c0e0ec'},col=colors[z.season]||'#e4dbac';g.shadowBlur=active?17:ready?8:0;g.shadowColor=col;g.strokeStyle='#9e8358';g.lineWidth=3;g.beginPath();g.moveTo(0,22);g.lineTo(0,-4);g.stroke();
   for(let j=0;j<6;j++){g.save();g.rotate(j*Math.PI/3);ellipse(0,-12,6,13,col);g.restore()}ellipse(0,0,7,7,active?'#fff5b9':'#af945e');g.shadowBlur=0;ellipse(0,23,14,4,'#bba477')
  }else {g.shadowBlur=active?0:10;g.shadowColor='#eed99d';g.rotate(-.25);const gr=g.createLinearGradient(-10,-10,10,14);gr.addColorStop(0,'#fff0bd');gr.addColorStop(.42,'#d5b275');gr.addColorStop(1,'#997547');g.fillStyle=gr;g.beginPath();g.moveTo(0,-16);g.bezierCurveTo(18,-4,11,15,0,17);g.bezierCurveTo(-15,8,-14,-8,0,-16);g.fill();g.strokeStyle='#f0daa7';g.lineWidth=1.5;g.beginPath();g.moveTo(0,-13);g.quadraticCurveTo(8,0,0,13);g.stroke()}
  g.restore();
 }
 const reserveStory={
  0:['Плющ пам’ятає стару галерею. Шукай опору на стіні.','Ліани гнучкі: хапайся за край, коли листок уже поруч.','Ти майже під куполом. Рідкісне насіння любить світло.','Придивись до бічного балкона. Тут ховаються знахідки.'],
  1:['Корені утворили міст. Спускайся до нижніх печер.','Під низьким склепінням пригнися.','Пробуди всі кореневі замки.','Шукай дорогу до нижніх воріт.'],
  2:['У старій галереї кожен ключ має своє місце.','Повертайся на нижній ярус після відкриття проходів.','Збери знахідки з обох боків галереї.'],
  3:['Квітка попереджає про рух: дочекайся спокійної миті.','Під навислими пелюстками допоможе присідання.','Знайдені трави потрібні для заспокоєння великої квітки.'],
  4:['Поверни вентиль: вода підніме плавучі листки.','Під водою стеж за запасом повітря.','Шлюз відкриється після підводного важеля.','Осуши останній резервуар, щоб відкрити прохід.'],
  5:['Невеликі гриби навчають напрямку відскоку.','Високий відскок — нагода повернутися на сусідню гілку.','Шукай наступну шапинку вгорі.','На високому острові відпочинь перед фінальним прольотом.'],
  6:['Противага тримає підйомник. Активуй механізм мосту.','Бронзова ліана росте поруч зі старою механікою.'],
  7:['На льоду рух продовжується після відпускання пальця.','Теплий струмок допоможе відкрити шлях.'],
  8:['Світлячок веде до другої квітки. Пробуди її світло.','Придивись до верхніх листків: тут схована таємна кімната.'],
  9:['Знайди насіння на першому ярусі. У потоці тримай кнопку «Потік».','На верхній терасі повітря розносить легкі зернятка.'],
  11:['Полив змінює ритм пелюсток. Дочекайся відкритого мосту.','Квітковий ліфт підійме тебе до другого саду.','Збирай насіння годинникової квітки.'],
  16:['Чотири кристали змінюють пори року. Знайди зразок у кожній.'],
  19:['Земля вже ожила. Підніми воду до рівня берега.','Відновлений потік допоможе піднятися на верхній ярус.','Поверни світло останньому мосту.','Пробуди центральну рослину після всіх чотирьох вузлів.']
 };
 function reserveHint(s,event){
  if(!s.level.reserve)return '';
  if(event==='section'){const i=s.visited.at(-1),line=reserveStory[s.level.id]?.[i];return line||''}
  if(event==='objective'){const z=s.level.objectives.find(a=>a.id===s.objectives.at(-1));if(!z)return '';const next=s.level.objectives.find(a=>!a.done&&(!a.needs||a.needs.every(k=>s.objectives.includes(k))));return z.label+' ✓'+(next?' · Далі: '+next.label:' · Шлях до виходу відкрито.')}
  return '';
 }
 function drawBackdrop(t,bg){
   const grad=g.createLinearGradient(0,0,0,H);grad.addColorStop(0,t.sky);grad.addColorStop(1,t.deep);g.fillStyle=grad;g.fillRect(0,0,W,H);
   if(bg){if(!art.softCache)art.softCache=new WeakMap();let soft=art.softCache.get(bg);if(!soft){soft=document.createElement('canvas');soft.width=600;soft.height=Math.max(1,Math.round(600*bg.height/bg.width));const q=soft.getContext('2d');q.filter='blur(2px) saturate(.48) contrast(.77)';q.drawImage(bg,0,0,soft.width,soft.height);art.softCache.set(bg,soft)}g.save();g.globalAlpha=.17;const bw=Math.max(W*.9,H*soft.width/soft.height),off=((cam*.11%bw)+bw)%bw;for(let i=-1;i<=Math.ceil(W/bw);i++)g.drawImage(soft,i*bw-off,0,bw,H);g.restore()}
   const k=t.kind,step=k==='macro'?310:k==='tower'?320:k==='heart'?560:k==='mushroom'?280:360;
   const shift=cam*.2,begin=Math.floor(shift/step)-1,end=Math.ceil((shift+W)/step)+1;
   g.save();g.globalAlpha=.52;g.fillStyle=t.mid;g.strokeStyle=t.mid;g.lineCap='round';g.lineJoin='round';
   for(let i=begin;i<=end;i++){
     const x=i*step-shift,q=.5+.5*Math.sin(i*1.73),y=H*(.49+q*.13);
     if(k==='glass'||k==='ruin'||k==='mirror'){
       g.lineWidth=k==='ruin'?22:12;g.beginPath();g.moveTo(x,H);g.lineTo(x+(k==='ruin'?25:0),H*.34);g.quadraticCurveTo(x+step*.45,-H*.15,x+step*.85,H*.34);if(k!=='ruin'||i%2===0)g.lineTo(x+step*.85,H);g.stroke();
       g.lineWidth=3;g.globalAlpha=.26;for(let j=1;j<4;j++){g.beginPath();const xx=x+step*j*.21;g.moveTo(xx,H*.25);g.lineTo(xx,H);g.stroke()}g.globalAlpha=.52;
       if(k==='mirror'){g.beginPath();g.moveTo(x+40,0);g.lineTo(x+step*.65,H*.23);g.lineTo(x+step*.88,0);g.fill()}
       if(k==='ruin'){g.beginPath();g.moveTo(x+25,H*.34);g.lineTo(x+60,H*.2);g.lineTo(x+90,H*.39);g.closePath();g.fill()}
     }else if(k==='mushroom'){
       g.lineWidth=35+q*28;g.beginPath();g.moveTo(x+step*.5,H);g.quadraticCurveTo(x+step*.5+q*24,y+80,x+step*.5,y);g.stroke();
       g.beginPath();g.moveTo(x+10,y);g.bezierCurveTo(x+35,y-H*.27,x+step-45,y-H*.29,x+step-9,y);g.quadraticCurveTo(x+step*.5,y+32,x+10,y);g.fill();
     }else if(k==='root'||k==='heart'){
       g.lineWidth=k==='heart'?55:35;g.beginPath();g.moveTo(x-50,-15);g.bezierCurveTo(x+step*.7,H*.21,x-step*.22,H*.56,x+step*.75,H);g.stroke();
       g.lineWidth=14;g.beginPath();g.moveTo(x+step*.32,H*.38);g.quadraticCurveTo(x+step*.75,H*.28,x+step,H*.13);g.stroke();
       if(k==='heart'){g.beginPath();g.moveTo(x+step*.65,H*.65);g.lineTo(x+step*.72,H*.4);g.lineTo(x+step*.8,H*.65);g.closePath();g.fill()}
     }else if(k==='water'){
       g.globalAlpha=.24;g.fillRect(x+step*.54,H*.13,step*.14,H*.62);g.globalAlpha=.52;g.beginPath();g.ellipse(x+step*.48,H*.72,step*.43,H*.065,-.1,0,Math.PI*2);g.fill();g.lineWidth=5;for(let j=0;j<3;j++){g.beginPath();g.moveTo(x+20+j*17,H);g.quadraticCurveTo(x+10+j*19,H*.7,x+38+j*24,H*.49);g.stroke()}
     }else if(k==='tower'||k==='macro'){
       const tip=x+step*.65;g.lineWidth=k==='macro'?22:13;g.beginPath();g.moveTo(x,H);g.bezierCurveTo(x+step*.2,H*.65,tip,H*.3,tip,-20);g.stroke();
       g.beginPath();g.moveTo(x+step*.4,y);g.bezierCurveTo(x+step*.85,y-H*.27,x+step,y-H*.12,x+step*.4,y);g.fill();
       if(k==='macro'){g.beginPath();g.ellipse(x+step*.78,H*.24,step*.075,H*.11,.25,0,Math.PI*2);g.fill()}
       else{g.lineWidth=5;g.beginPath();g.moveTo(x-10,H*.35);g.quadraticCurveTo(x+step*.5,H*.59,x+step,H*.35);g.stroke()}
     }else{
       g.lineWidth=8;g.beginPath();g.moveTo(x+step*.5,H);g.quadraticCurveTo(x+step*.38,H*.53,x+step*.5,y);g.stroke();
       for(let j=0;j<5;j++){const a=j*Math.PI*2/5;g.beginPath();g.ellipse(x+step*.5+Math.cos(a)*35,y+Math.sin(a)*31,40,17,a,0,Math.PI*2);g.fill()}
     }
   }g.restore();
   const haze=g.createLinearGradient(0,H*.2,0,H);haze.addColorStop(0,'rgba(255,255,255,.025)');haze.addColorStop(.6,'rgba(211,223,206,.13)');haze.addColorStop(1,'rgba(24,36,32,.16)');g.fillStyle=haze;g.fillRect(0,0,W,H);
 }
 function paintSurface(t,x,y,w,h,solid){
   const k=t.kind;g.save();g.translate(x,y);
   if(k==='mushroom'&&!solid){sprite(art.ledges,0,620,495,270,0,-10,w,Math.min(90,w*.62));g.restore();return}
   if(k==='water'||k==='macro'||k==='tower'){
     if(!solid){sprite(art.ledges,507,118,485,300,0,-10,w,Math.min(85,w*.62));g.restore();return}
   }
   const stone=k==='glass'||k==='ruin'||k==='mirror'||k==='heart',d=solid?h:Math.min(h,45);
   const grad=g.createLinearGradient(0,0,0,d);grad.addColorStop(0,t.top);grad.addColorStop(.22,t.base);grad.addColorStop(1,t.shadow);g.fillStyle=grad;
   g.beginPath();g.moveTo(0,0);g.lineTo(w,0);g.lineTo(w-3,d*.46);g.quadraticCurveTo(w*.8,d*.86,w*.55,d);g.quadraticCurveTo(w*.23,d*.86,3,d*.6);g.closePath();g.fill();
   g.save();g.beginPath();g.moveTo(0,0);g.lineTo(w,0);g.lineTo(w-3,d*.46);g.quadraticCurveTo(w*.8,d*.86,w*.55,d);g.quadraticCurveTo(w*.23,d*.86,3,d*.6);g.closePath();g.clip();g.globalAlpha=.24;
   if(stone){const tile=k==='glass'?54:42;g.strokeStyle=t.shadow;g.lineWidth=2;for(let j=0;j<d;j+=22){g.beginPath();g.moveTo(0,j);g.lineTo(w,j);g.stroke();for(let i=-tile;i<w;i+=tile){const xx=i+(j%44?tile/2:0);g.beginPath();g.moveTo(xx,j);g.lineTo(xx+3,j+22);g.stroke()}}}
   else{g.strokeStyle=t.shadow;g.lineWidth=2.2;for(let i=8;i<w;i+=19){g.beginPath();g.moveTo(i,1);g.quadraticCurveTo(i+18,d*.4,i-6,d);g.stroke()}}
   g.restore();g.strokeStyle=t.top;g.lineWidth=3;g.beginPath();g.moveTo(1,0);g.lineTo(w-1,0);g.stroke();g.globalAlpha=.38;g.fillStyle=t.accent;
   for(let i=12;i<w-8;i+=35){const yy=4+Math.sin((x+i)*.13)*2;g.beginPath();g.ellipse(i,yy,5,2,-.18,0,Math.PI*2);g.fill()}g.restore();
 }
 function paintReserveSurface(o,s){
  if(!(o.ice||o.mechanical||o.petals||o.kind==='light'&&o.revealWith||o.kind==='growth'&&o.revealWith))return false;
  const x=o.x,y=o.y,w=o.w,d=Math.min(o.h||38,65),slope=o.kind==='slope'?o.slope:0;
  g.save();g.translate(x,y);
  if(o.ice){const gr=g.createLinearGradient(0,0,0,Math.max(d,18)+Math.abs(slope));gr.addColorStop(0,'#e1f3f5');gr.addColorStop(.28,'#aacdd8');gr.addColorStop(1,'#577e94');g.fillStyle=gr;g.beginPath();g.moveTo(0,0);g.lineTo(w,slope);g.lineTo(w-4,slope+d*.7);g.lineTo(w*.65,slope*.65+d);g.lineTo(3,d*.7);g.closePath();g.fill();g.strokeStyle='#e7faf3';g.lineWidth=3;g.beginPath();g.moveTo(0,0);g.lineTo(w,slope);g.stroke();g.globalAlpha=.35;g.strokeStyle='#f6ffff';for(let i=20;i<w-10;i+=42){g.beginPath();g.moveTo(i,slope*i/w+6);g.lineTo(i+13,slope*i/w+d*.6);g.stroke()}}
  else if(o.mechanical){const width=w*(o.kind==='growth'?o.growth:1);g.fillStyle='#755b3d';g.strokeStyle='#bb9a5c';g.lineWidth=3;g.fillRect(0,0,width,27);g.strokeRect(0,0,width,27);g.fillStyle='#b19059';for(let i=7;i<width-4;i+=28){g.fillRect(i,2,2,22);ellipse(i+9,13,3,3,'#e4c47d')}if(o.liftControl){g.strokeStyle='#9e8d61';g.lineWidth=4;g.beginPath();g.moveTo(14,-60);g.lineTo(14,0);g.moveTo(w-14,-60);g.lineTo(w-14,0);g.stroke()}}
  else if(o.petals){const width=w*(o.active===false?.16:1);for(let i=0;i<Math.max(1,Math.ceil(width/40));i++){const px=Math.min(width-10,20+i*40);g.fillStyle=o.warning?'#e7b181':'#ca97b8';g.strokeStyle='#916788';g.lineWidth=2;g.beginPath();g.ellipse(px,12,25,14,-.12,0,Math.PI*2);g.fill();g.stroke();g.strokeStyle='#f4dbc8';g.beginPath();g.moveTo(px-13,5);g.quadraticCurveTo(px,0,px+14,6);g.stroke()}g.strokeStyle='#e5c4ba';g.lineWidth=2;g.beginPath();g.moveTo(0,0);g.lineTo(width,0);g.stroke()}
  else if(o.kind==='light'){g.shadowColor='#dbf4aa';g.shadowBlur=15;g.fillStyle='#b8d598';g.fillRect(0,0,w,8);g.shadowBlur=0;g.globalAlpha=.7;for(let i=8;i<w;i+=20)ellipse(i,13,10,6,'#a4caa0')}
  else {const width=w*o.growth;g.strokeStyle='#6a8e4e';g.lineWidth=12;g.beginPath();g.moveTo(0,8);g.quadraticCurveTo(width*.5,18,width,8);g.stroke();for(let i=10;i<width;i+=22){ellipse(i,4,16,6,'#a4c179');ellipse(i,15,12,5,'#567b47')}}
  g.restore();return true;
 }
 function verticalGoal(p){
   const feet=p.y+p.h,dy=feet-410,L=run?.s.level;
   // At the top of the tower, damping the distance from y=410 used to
   // push the heroine behind the HUD. Frame the current floor instead.
   if(L?.reserve&&G.ReserveScenery?.supports(L.id))return feet-H*(L.id===1?.49:L.id===0?.60:.56);
   const top=run?.s.level.bounds?.top??-480,bottom=run?.s.level.bounds?.bottom??650;return Math.max(top-H*.15,Math.min(bottom-H*.35,410-H*.58+(Math.abs(dy)<75?0:(dy-Math.sign(dy)*75)*.93)))}
 function draw(){if(!run)return;const s=run.s,p=s.p,L=s.level;g.setTransform(scale,0,0,scale,0,0);g.fillStyle='#203d31';g.fillRect(0,0,W,H);
 const baseTheme=themes[L.artTheme??chapter]||themes[7],seasonPalettes={spring:{sky:'#d5e0bb',top:'#b2ce8b',base:'#648d59'},summer:{sky:'#e8dfb8',top:'#e3c88a',base:'#839b55'},autumn:{sky:'#dbbc98',top:'#d8a76f',base:'#a4774d'},winter:{sky:'#c8dce2',top:'#e7f2ef',base:'#8eb7c1'}};const theme=s.season?{...baseTheme,...seasonPalettes[s.season]}:baseTheme,bg=art.backgrounds?.[L.bg]||art.bg;
 const illustrated=!simpleScenery&&painted?.ready(L);
 if(illustrated)painted.backdrop(s,cam,camY,W,H);
 else if(!L.reserve||simpleScenery||!reserveBackdrop(s,bg))drawBackdrop(theme,bg);
 for(let i=0;i<12;i++){const x=((i*197+Math.sin(s.time*.35+i)*10-cam*.16)%W+W)%W,y=(i*79+s.time*2)%H;ellipse(x,y,1.1,1.1,theme.mote)}
 g.save();g.translate(-cam,-camY);
 for(const o of L.platforms){if(o.x+o.w<cam-90||o.x>cam+W+90)continue;const y=o.y,w=o.w,x=o.x;if(o.broken||o.seasonOnly&&o.seasonOnly!==s.season||o.lock&&L.locks?.find(k=>k.id===o.lock)?.open)continue;if(o.y>camY+H+180||o.y+o.h+(o.slope||0)<camY-180)continue;if(o.kind==='growth'&&o.growth<.01)continue;if(o.kind==='light'&&!o.active){if(illustrated)continue;g.strokeStyle='#c9e6d257';g.setLineDash([6,7]);g.strokeRect(x,y-2,w,7);g.setLineDash([]);continue;}if(illustrated){painted.surface(o,s);continue}if(L.reserve&&paintReserveSurface(o,s))continue;if(o.kind==='ground'){if(o.water)sprite(art.ledges,507,118,485,300,x,y-10,w,Math.min(85,w*.62));else if(L.reserve&&[0,1,3,5,8,9,11,19].includes(L.id)&&art.ledges){paintSurface(theme,x,y,w,Math.min(o.h,155),true);for(let a=0;a<w;a+=145){const span=Math.min(145,w-a);sprite(art.ledges,507,118,485,300,x+a,y-3,span,Math.min(48,span*.42));}}else paintSurface(theme,x,y,w,Math.min(o.h,155),true)}
 else if(o.kind==='mushroom'){const squash=o.bounceAt&&s.time-o.bounceAt<.2?6*Math.sin((s.time-o.bounceAt)*16):0;sprite(art.ledges,0,620,495,270,x,y-10+squash,w,w*.72-squash)}
 else if(o.kind==='slope'){const top=y+o.slope;g.beginPath();g.moveTo(x,y);g.lineTo(x+w,top);g.quadraticCurveTo(x+w*.6,top+55,x,y+22);g.closePath();const grad=g.createLinearGradient(x,y,x+w,top);grad.addColorStop(0,'#56763e');grad.addColorStop(1,'#a9b775');g.fillStyle=grad;g.fill();g.strokeStyle='#c8c891';g.lineWidth=3;g.beginPath();g.moveTo(x,y);g.lineTo(x+w,top);g.stroke()}
 else if(o.solid){paintSurface(theme,x,y,w,o.h,true)}
 else{g.save();g.translate(x,y);const factor=o.kind==='growth'?o.growth:o.kind==='fold'&&o.active===false?.16:1;g.scale(factor,1);if(o.warning)g.globalAlpha=.66+.25*Math.sin(s.time*20);if(o.water||o.waterFloat||theme.kind==='water')sprite(art.ledges,507,118,485,300,0,-12,w,Math.min(86,w*.7));else paintSurface(theme,0,0,w,Math.min(56,w*.5),false);g.restore()}}

 for(const z of L.climbs||[]){if(z.seasonOnly&&z.seasonOnly!==s.season||z.needs&&!z.needs.every(k=>s.objectives.includes(k)))continue;if(illustrated){painted.climb(z,s);continue}g.save();g.strokeStyle='#547449';g.lineWidth=7;g.beginPath();g.moveTo(z.x+z.w*.5,z.bottom);g.bezierCurveTo(z.x+z.w*.1,z.bottom-90,z.x+z.w*.8,z.top+110,z.x+z.w*.5,z.top);g.stroke();for(let y=z.top;y<z.bottom;y+=28){ellipse(z.x+z.w*.5+(Math.sin(y)*16),y,16,6,'#89a464')}g.restore()}
 for(const z of L.objectives||[]){if(z.x<cam-80||z.x>cam+W+80||z.y<camY-80||z.y>camY+H+80)continue;if(z.done&&!z.season){if(z.action)reserveProp(z,s);continue;}if(!illustrated||!painted.pickup(z,s))reserveProp(z,s);g.save();g.font='12px Georgia';g.textAlign='center';g.fillStyle='#fff3d3';g.strokeStyle='#263c31';g.lineWidth=3;g.lineJoin='round';const title=z.season?(z.season===s.season?'✓ ':'')+z.label.split(' · ')[0]+' · Магія':z.label+(z.action?' · Магія':'');
 if(illustrated){
   if(z.x<cam+4||z.x>cam+W-4||z.y<camY+70||z.y>camY+H){g.restore();continue}
   g.font='600 15px Georgia';const width=g.measureText(title).width+16;
   const x=Math.max(cam+width/2+6,Math.min(cam+W-width/2-6,z.x));
   const nearby=Math.abs(z.x-p.x-p.w/2)<82&&Math.abs(z.y-p.y-p.h/2)<54;
   const y=z.y-(nearby?83:39)-(L.id===8&&z.id==='firefly'?28:0);
   g.fillStyle='#153629e0';g.beginPath();g.roundRect(x-width/2,y-14,width,23,9);g.fill();
   g.fillStyle='#fff4d8';g.fillText(title,x,y+2);
 }else{g.strokeText(title,z.x,z.y-27);g.fillText(title,z.x,z.y-27)}
 g.restore()}
 for(const v of L.vines){const x=v.x+Math.sin(v.angle||0)*v.length,y=v.y+Math.cos(v.angle||0)*v.length;g.strokeStyle='#547b3b';g.lineWidth=7;g.beginPath();g.moveTo(v.x,v.y);g.quadraticCurveTo((v.x+x)/2-12,(v.y+y)/2,x,y);g.stroke();ellipse(x,y,12,10,'#b3c97b')}
 for(const z of L.interactives||[]){if(z.x+z.w<cam-100||z.x>cam+W+100)continue;if(z.kind==='wind'){if(z.needs&&!z.needs.every(k=>s.objectives.includes(k)))continue;if(illustrated){painted.wind(z,s.time);continue}g.save();for(let j=0;j<12;j++){const h=((j*31-s.time*115)%z.h+z.h)%z.h;g.globalAlpha=.22+.14*Math.sin(j);ellipse(z.x+z.w*.5+Math.sin(j*2.7+s.time)*z.w*.33,z.y+h,3,11,'#f2ffe1')}g.restore()}else if(z.kind==='planter'&&!z.done){sprite(art.grove,42,570,390,390,z.x,z.y,z.w,z.h);g.fillStyle='#ffedb9';g.font='12px Georgia';g.textAlign='center';g.fillText(s.inventory.includes(z.seed)?'Магія росту':'Потрібне насіння',z.x+z.w/2,z.y-8)}}
 for(const a of L.collectibles||[]){if(a.got||a.x<cam-70||a.x>cam+W+70)continue;const y=a.y+Math.sin(s.time*3+a.x)*4;g.save();g.shadowBlur=18;g.shadowColor=a.kind==='crystal'?'#9ae6ff':'#e9dfa2';if(a.kind==='plant'){sprite(art.grove,42,570,390,390,a.x-20,y-25,40,44)}else{g.fillStyle=a.kind==='crystal'?'#b9ecf6':'#f5cf7a';g.beginPath();g.moveTo(a.x,y-15);g.lineTo(a.x+10,y-2);g.lineTo(a.x,y+15);g.lineTo(a.x-10,y-2);g.closePath();g.fill()}g.restore()}
 for(const w of L.waterZones||[]){if(w.x+w.w<cam||w.x>cam+W)continue;g.save();const waterGrad=g.createLinearGradient(0,w.y,0,w.bottom);waterGrad.addColorStop(0,'rgba(100,190,181,.25)');waterGrad.addColorStop(1,'rgba(27,98,115,.59)');g.fillStyle=waterGrad;g.fillRect(w.x,w.y,w.w,Math.max(1,w.bottom-w.y));g.strokeStyle='#c8ece3aa';g.lineWidth=2;g.beginPath();for(let x=w.x;x<=w.x+w.w;x+=16){const yy=w.y+Math.sin(x*.035+s.time*2)*2;if(x===w.x)g.moveTo(x,yy);else g.lineTo(x,yy)}g.stroke();if(illustrated)painted.bubbles(w,s.time);g.restore()}
 if(L.waterY!=null){const waterGrad=g.createLinearGradient(0,L.waterY-5,0,L.waterY+200);waterGrad.addColorStop(0,'rgba(87,179,174,.58)');waterGrad.addColorStop(1,'rgba(28,92,102,.92)');g.fillStyle=waterGrad;g.fillRect(cam-100,L.waterY,W+200,Math.max(240,H));g.strokeStyle='#b9e2d2aa';g.lineWidth=2;for(let i=0;i<5;i++){g.beginPath();const y=L.waterY+5+i*11;for(let x=cam-10;x<cam+W+25;x+=15){const yy=y+Math.sin(x*.035+s.time*2+i)*3;if(x===cam-10)g.moveTo(x,yy);else g.lineTo(x,yy)}g.stroke()}}
 for(const a of L.sparks)if(!a.got&&a.x>cam-50&&a.x<cam+W+50){g.save();g.shadowBlur=14;g.shadowColor='#e9cf6c';const y=a.y+Math.sin(s.time*4+a.x)*3;g.fillStyle='#ffe7a0';g.beginPath();g.moveTo(a.x,y-9);g.quadraticCurveTo(a.x+12,y-2,a.x,y+8);g.quadraticCurveTo(a.x-12,y-2,a.x,y-9);g.fill();g.strokeStyle='#fff7d1';g.lineWidth=1;g.beginPath();g.moveTo(a.x,y-7);g.lineTo(a.x,y+6);g.stroke();g.restore()}
 for(const a of L.plants)if(!a.gone&&a.x>cam-150&&a.x<cam+W+150){if(illustrated&&L.id===3&&a.kind==='flower'){painted.flower(a,s);continue}const open=a.kind==='flower'&&(L.reserve?(a.warning||a.active):Math.sin(s.time*2.7+a.x)>.15);const h=a.kind==='flower'?a.h*1.65:a.h*1.1,w=a.w*1.5;g.save();if(a.kind==='light'||a.kind==='growth'){g.shadowColor=a.kind==='light'?'#ffeca0':'#a0e5a0';g.shadowBlur=15}if(L.reserve&&a.warning){g.shadowColor='#f3c878';g.shadowBlur=14}if(open)sprite(art.grove,540,20,440,440,a.x-(w-a.w)/2,a.y+a.h-h,w,h);else sprite(art.grove,42,570,390,390,a.x-(w-a.w)/2,a.y+a.h-h,w,h);g.restore()}

 for(const h of L.hazards||[]){if(!h.active&&!h.warning)continue;g.save();g.globalAlpha=h.active?.75:.3;g.fillStyle=h.kind==='root'?'#ab8257':'#ba9fd9';for(let j=0;j<7;j++)ellipse(h.x+h.w/2+Math.sin(j*2.4+s.time)*h.w*.32,h.y+h.h*.55+Math.cos(j*2.4+s.time)*h.h*.32,12+j%3*3,11,g.fillStyle);g.restore()}
 for(const a of L.gates||[]){g.save();g.globalAlpha=a.done?.4:(L.mode==='arena'&&a.phase!==s.phase?.24:1);g.strokeStyle=a.done?'#9fe29b':L.theme;g.lineWidth=4;g.beginPath();g.ellipse(a.x,a.y,30,40,0,0,7);g.stroke();ellipse(a.x,a.y,15,20,a.done?'#7ed797':'#d7bb79');g.font='bold 15px Georgia';g.fillStyle='#fff0c1';g.textAlign='center';g.fillText(a.done?'✓':String(a.phase+1),a.x,a.y+5);g.restore()}
 for(const a of L.spirits)if(!a.got&&a.x>cam-80&&a.x<cam+W+80)sprite(art.grove,600,520,300,450,a.x-20,a.y-27,40,58);

 for(const cp of L.checkpoints){g.strokeStyle='#d5bb78';g.lineWidth=3;g.beginPath();g.moveTo(cp.x,cp.y);g.lineTo(cp.x,cp.y-60);g.stroke();ellipse(cp.x,cp.y-60,8,11,(L.reserve?(s.checkpoint.order||0)>=(cp.order||0):s.checkpoint.x>=cp.x)?'#d6f2a0':'#b8a37a')}
 if(s.chase!==null){g.strokeStyle='#8c6841';g.lineWidth=22;for(let i=0;i<5;i++){g.beginPath();g.moveTo(s.chase-90,500-i*105);g.quadraticCurveTo(s.chase+Math.sin(s.time*3+i)*52,420-i*80,s.chase+25,350-i*70);g.stroke()}}
 const exitX=L.exit?.x??L.finish+30,exitY=(L.exit?.y??410)-57,locked=(L.reserve&&!L.required.every(k=>s.objectives.includes(k)))||(L.exit?.requires&&!s.inventory.includes(L.exit.requires))||(L.mode==='arena'&&s.phase<L.gates.length);if(illustrated)painted.exit(s,exitX,exitY+57,locked);else{g.strokeStyle=locked?'#aab4a0':'#d3e8a9';g.lineWidth=8;g.beginPath();g.ellipse(exitX,exitY,28,58,0,0,7);g.stroke();}if(locked&&!illustrated){g.fillStyle='#eee4ba';g.font='13px Georgia';g.textAlign='center';g.fillText(L.mode==='arena'?'Віднови всі печатки':'Виконай завдання',exitX,exitY-70)}
 const v=visual||{x:p.x+p.w/2,y:p.y+p.h,face:p.face,tilt:0,walk:0,land:0};const px=v.x,py=p.ground?p.y+p.h:v.y,dir=v.face>0?2:6,ht=89;
 g.save();g.translate(px,py);
 if(illustrated){
   if(p.ground)ellipse(0,0,20,3,'#22261566');
   g.shadowColor='#fff9cf';g.shadowBlur=6;
 }
 if(p.immune&&Math.floor(s.time*12)%2)g.globalAlpha=.5;
 if(!drawApprovedPlatformerHero(g,dir,v,p,s,cycle,0,0,ht)){if(heroineRig)heroineRig(g,dir,v.pose,0,0,ht,v.action||'idle');else if(art.hero){const k=ht/art.hero.height,w=art.hero.width*k;g.drawImage(art.hero,-w*.552,-ht,w,ht)}}
 
 g.shadowBlur=0;
 if(s.swimming){g.strokeStyle='#d9f4e3a8';g.lineWidth=1;for(let i=0;i<4;i++){const t=(s.time*.75+i*.25)%1;g.globalAlpha=(1-t)*.65;g.beginPath();g.arc(-p.face*(16+18*t+i*3),-30-28*t,1.8+i%2,0,Math.PI*2);g.stroke()}g.globalAlpha=1}
 g.restore();
 for(const a of particles){g.globalAlpha=Math.min(1,a.life*3);ellipse(a.x,a.y,a.r,a.r,a.color)}g.globalAlpha=1;
 if(magicDust.length){
   if(!glowStamp){glowStamp=document.createElement('canvas');glowStamp.width=glowStamp.height=64;const q=glowStamp.getContext('2d'),gr=q.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,249,203,1)');gr.addColorStop(.24,'rgba(248,221,130,.75)');gr.addColorStop(.57,'rgba(209,196,105,.26)');gr.addColorStop(1,'rgba(192,225,161,0)');q.fillStyle=gr;q.fillRect(0,0,64,64)}
   g.save();g.globalCompositeOperation='screen';
   for(const a of magicDust){const age=1-a.life/a.max,fade=Math.min(1,age*9+.15)*Math.pow(Math.max(0,1-age),1.25),r=a.r*(.65+age*.9);g.globalAlpha=fade*(a.cloud?.36:.85);g.drawImage(glowStamp,a.x-r,a.y-r,r*2,r*2)}
   g.restore();
 }
 if(illustrated)painted.foreground(s,cam,camY,W,H);
 g.restore();
 const hudLine=L.reserve?('GH-L'+String(chapter+1).padStart(2,'0')+' · Завдання '+s.objectives.length+'/'+L.required.length+' · Листочки '+(p.shield+1)+'/5'+(s.swimming?' · Повітря '+Math.ceil(s.air)+' с':'')+(s.season?' · '+({spring:'Весна',summer:'Літо',autumn:'Осінь',winter:'Зима'}[s.season]||''):'')):(chapter+1)+' · Іскри '+s.sparks+' · Духи '+s.spirits+'/'+L.spirits.length+' · Захист '+p.shield+' · Кристали '+s.crystals+(L.gates?.length?' · Серце '+s.phase+'/5':'')+(L.rhythm?' · Ритм '+s.rhythmHits:'');if(hud.textContent!==hudLine)hud.textContent=hudLine;if(L.rhythm){const x=W*.5;g.strokeStyle='#ecd2ab';g.lineWidth=3;g.beginPath();g.arc(x,64,18+14*s.beat,0,7);g.stroke();}
 }
 function frame(now){try{frameStep(now)}catch(error){console.error('Adventure frame',error);renderFaults++;if(renderFaults===1){simpleScenery=true;if(scenery){scenery.image.width=scenery.image.height=0;scenery=null;}g.setTransform(1,0,0,1,0,0);previous=0;acc=0;raf=requestAnimationFrame(frame);}else{mode='pause';clear();card('Пригоду призупинено','Виникла помилка відображення. Прогрес рівня збережено до останньої контрольної точки.',[['Повторити відображення',()=>{renderFaults=0;mode='play';previous=0;acc=0;panel.hidden=true;raf=requestAnimationFrame(frame)}],['Карта рівнів',()=>{renderFaults=0;menu();raf=requestAnimationFrame(frame)}],['До оранжереї',leave]]);}}}
 function frameStep(now){if(!root.isConnected){dispose();return}if(mode==='play'&&run){const dt=previous?Math.min(.05,(now-previous)/1000):0;acc=Math.min(.05,acc+dt);const input={};for(const k of [...keys,...pointers.values()])input[k]=true;if(finger?.steer&&!finger.moved&&!finger.jump&&now-finger.start>170){finger.jump=true;jumpTap(now,true)}if(finger?.steer&&Math.abs(finger.dx)>6){input[finger.dx>0?'right':'left']=true;const d=Math.abs(finger.dx);input.move=Math.min(1,Math.max(.30,(d-6)/16));if(d>=22)input.run=true}if(gestureJump||now<jumpUntil)input.jump=true;
 let groundedTravel=0;while(acc>=1/120){const beforeX=run.s.p.x,wasGround=!!run.s.p.ground;const sample={...input};for(const k of queued){sample[k]=true;if(k==='jump')sample.jumpPress=true}run.tick(1/120,sample);const displacement=Math.abs(run.s.p.x-beforeX);if(wasGround&&run.s.p.ground&&displacement<20&&Math.abs(run.s.p.vx)>18)groundedTravel+=displacement;queued.clear();acc-=1/120;if(run.s.finished)break}
 const s=run.s,p=s.p;const smooth=(a,b,k)=>a+(b-a)*(1-Math.exp(-dt*k));if(!visual)visual={x:p.x+p.w/2,y:p.y+p.h,face:p.face,tilt:0,walk:0,land:0,vx:0,faceWait:0};
 visual.x=p.x+p.w/2;visual.y=p.y+p.h;visual.vx=smooth(visual.vx,p.vx,10);visual.walk=smooth(visual.walk,p.ground?Math.min(1,Math.abs(visual.vx)/100):0,11);visual.land=smooth(visual.land,p.land,14);
 if(p.face!==visual.face){visual.faceWait+=dt;if(visual.faceWait>.055&&Math.abs(p.vx)>24){visual.face=p.face;visual.faceWait=0}}else visual.faceWait=0;
 const tilt=p.slide?visual.face*.18:p.rope?Math.sin(p.rope.angle)*.14:p.wall?p.wall*.08:!p.ground?visual.face*Math.max(-.08,Math.min(.1,p.vy/3200)):Math.abs(p.vx)>270?visual.face*.045:0;
 visual.tilt=smooth(visual.tilt,tilt,9);visual.running=p.h>=45&&Math.abs(p.vx)>(visual.running?245:275);if(p.h<45&&groundedTravel>0)visual.crouchCycle=((visual.crouchCycle||0)+groundedTravel/(89*.48))%1;cycle=heroineTiming.update({dtMs:dt*1000,travelWorld:groundedTravel,heightWorld:89,direction:p.face>0?2:6,moving:groundedTravel>0,action:visual.running?'run':'walk'}).phase;rest+=dt*6;
 if(walk?.actionPose){const since=s.time-p.launch;let name='idle',t=0,phase=rest*.16;
 if(p.hurtPose>0){name='hurt'}else if(p.pullup>0){name='pullup';t=1-p.pullup/.22}else if(p.climbing){name='climb';phase=s.time*1.65}else if(p.hang){name='hang'}else if(p.rope){name='swing';phase=s.time*.6}else if(s.swimming){name=p.vy>95?'dive':p.vy<-110&&Math.abs(p.vx)<100?'swimUp':Math.abs(p.vx)>22||Math.abs(p.vy)>60?'swim':'float';phase=s.time*(name==='float'?.65:1.35)}else if(p.dash){name='dash'}else if(p.slide){name='slide'}else if(p.ground&&p.h<45){name=Math.abs(p.vx)>12?'crouchWalk':'crouch'}else if(p.pushing){name='push';phase=s.time*1.5}else if(p.pound){name='pound'}else if(p.ground&&p.land>0&&(Math.abs(p.vx)<18||p.land>.105)){name='land';t=1-p.land/.20}else if(!p.ground){if(since<.20&&p.launchType==='double'){name='double'}else if(since<.18&&p.launchType==='wall'){name='wallJump'}else if(since<.10){name='takeoff';t=since/.10}else if(p.gliding){name='glide'}else if(p.vy<-80){name='rise'}else if(p.vy<100){name='apex'}else{name='fall'}}else if(p.attack){name='cast'}else if(Math.abs(p.vx)>18){name=visual.running?'run':'walk';phase=cycle}
 const target=walk.actionPose(name==='crouchWalk'?'crouch':name,t,phase,p.landStrength||1);const prev=visual.pose;const blend=1-Math.exp(-dt*(name==='land'?34:name==='takeoff'?30:18));visual.pose=walk.blendPose(prev,target,blend);visual.action=name;
 }const goal=Math.max(0,Math.min(s.level.width-W,visual.x-W*.5+Math.max(-W*.075,Math.min(W*.075,visual.vx*.18))));cam=smooth(cam,goal,6.5);camY=smooth(camY,verticalGoal(p),4.3);
 if(s.level.reserve&&G.ReserveScenery?.supports(s.level.id)){
   const feet=p.y+p.h;
   camY=Math.min(feet-Math.max(164,H*.24),Math.max(feet-H*.81,camY));
 }
 const burst=(n,color)=>{for(let i=0;i<n&&particles.length<90;i++)particles.push({x:p.x+p.w/2,y:p.y+p.h,vx:Math.cos(i*2.4)*65-p.vx*.18,vy:-30-Math.abs(Math.sin(i*2.4))*90,r:2+i%3,life:.35+i%3*.12,color})};
 if(p.ground&&Math.abs(p.vx)>100){stepSound+=Math.abs(p.vx)*dt;if(stepSound>44){stepSound=0;tone(170);burst(3,'#c7bd86')}}else stepSound=0;
 for(const a of particles){a.life-=dt;a.x+=a.vx*dt;a.y+=a.vy*dt;a.vy+=dt*180}particles=particles.filter(a=>a.life>0);
 for(const a of magicDust){a.life-=dt;a.x+=a.vx*dt;a.y+=a.vy*dt;a.vx*=Math.exp(-dt*2);a.vy*=Math.exp(-dt*1.6);a.vy-=dt*12}magicDust=magicDust.filter(a=>a.life>0);
 if(s.level.rhythm){const beat=Math.floor(s.time*2);if(beat!==lastBeat){lastBeat=beat;tone([392,494,587,494,440,523,659,523][beat%8])}}const labels={season:'Пора року змінилася!',objective:'Завдання виконано!',unlockDoor:'Прохід відкрито!',rootSeal:'Печатка знайдена — верхній шлях відкрито! Повертайся ліворуч.',doubleJump:'Подвійний стрибок',dash:'Магічний ривок',pound:'Удар униз',break:'Платформа розсипалася',rare:'Рідкісна знахідка!',section:s.level.sections?.[s.visited.at(-1)]?.name||'',light:'Світлова квітка відкрила шлях!',phase:s.level.mode==='arena'?(s.level.gates[s.phase]?.label||'Серце відновлено — прямуй до виходу!'):'Серце оранжереї: випробування '+s.phase+'/5',rhythm:'У ритмі!',checkpoint:'Контрольна точка',rescue:'Духа рослин звільнено!',respawn:'Повернення до контрольної точки',plant:'Магія спрацювала!',vine:'Ліана — стрибни, щоб відпустити',bounce:'Пружний гриб!',growth:'Магія росту: міст розкривається!',wallJump:'Стрибок від стіни',chase:'Коріння наближається! Біжи до виходу!'};
 let needsSave=false;for(const e of s.events.splice(0)){if(e==='attack'){const angle=p.attackDir==='up'?-Math.PI/2:p.attackDir==='down'?Math.PI/2:p.face>0?0:Math.PI;for(let i=0;i<50&&magicDust.length<120;i++){const cloud=i<13,theta=angle+(Math.random()-.5)*(cloud?1.1:1.55),speed=60+Math.random()*165,life=.35+Math.random()*.32;magicDust.push({x:p.x+p.w/2+Math.cos(angle)*15+(Math.random()-.5)*8,y:p.y+p.h*.44+Math.sin(angle)*13+(Math.random()-.5)*8,vx:Math.cos(theta)*speed,vy:Math.sin(theta)*speed,r:cloud?12+Math.random()*16:1.4+Math.random()*3.8,cloud,life,max:life})}}if(['spark','rescue','plant','growth','bounce','land','jump','wallJump','doubleJump','dash','pound','break','rare'].includes(e))burst(e==='spark'?5:10,e==='growth'?'#a1df9b':'#f4d894');tone(e==='spark'?740:e==='hurt'?150:e==='bounce'?410:520);if(e==='respawn'){cam=Math.max(0,Math.min(s.level.width-W,p.x-W*.35));camY=verticalGoal(p);visual=null;particles=[];magicDust=[]}if((e==='checkpoint'||e==='unlockDoor'||e==='objective')&&reserve)needsSave=true;if(labels[e]){const story=reserveHint(s,e);hint.textContent=story||labels[e];noticeUntil=s.time+(story?4.8:1.6)}}if(needsSave)saveReserve();if(s.time>noticeUntil){if(s.level.mode==='reservoir'){const next=s.level.objectives.find(z=>!z.done&&(!z.needs||z.needs.every(k=>s.objectives.includes(k))));const line=next?'Далі: '+next.label+' '+(next.x>p.x+p.w/2?'→':'←')+' · утримуй «Магія» поруч':'Усі шлюзи відкрито. Рухайся до виходу →';if(hint.textContent!==line)hint.textContent=line;}else{const line=s.level.mode==='arena'?(s.level.gates[s.phase]?.label||'Серце відновлено — прямуй до виходу!'):'';if(hint.textContent!==line)hint.textContent=line;}}
 if(s.finished)finish();else draw()}previous=now;raf=requestAnimationFrame(frame)}
 function dispose(){painted?.dispose();if(scenery){scenery.image.width=scenery.image.height=0;scenery=null;}life.abort();cancelAnimationFrame(raf);heroineRig?.dispose?.();walk?.dispose?.();try{audio?.close().catch(()=>{})}catch{}}
 card('Оранжерея','Завантаження пригоди…',[['Назад',leave]]);
 Promise.all([img('./forest.webp'),img('./heroine-approved-game.webp'),img('./grove.webp'),img('./ledges.webp')]).then(([bg,hero,grove,ledges])=>{if(!root.isConnected)return;art={bg,hero,grove,ledges,backgrounds:{'forest.webp':bg}};if(typeof createAcademyWalk==='function')walk=createAcademyWalk(hero);if(typeof createApprovedHeroineRig==='function')heroineRig=createApprovedHeroineRig(hero);approvedHeroineFrames.load();menu();raf=requestAnimationFrame(frame)}).catch(()=>{if(root.isConnected)card('Не вдалося завантажити ресурси','Перевір доступність ігрових файлів.',[['Назад',leave]])});
 return {dispose};
}
G.GreenhouseEscape={mount};
})(globalThis);
