/* Full-screen 2.5D library with collision footprints. Coordinates refer to the unchanged background. */
// Scene assets are owned by each mounted scene, not by the global game.
const liveLibraryAssets = ['./library-room-v0924.png','./hero-idle-v0923.png','./library-furniture-v0924.png'];
function mountLiveLibrary(content){

 const colorCache=new WeakMap();function libraryColor(im){if(colorCache.has(im))return colorCache.get(im);if(!im.complete||!im.naturalWidth)return im;try{const a=document.createElement('canvas');const ratio=Math.min(1,2048/Math.max(im.naturalWidth,im.naturalHeight));a.width=Math.max(1,Math.round(im.naturalWidth*ratio));a.height=Math.max(1,Math.round(im.naturalHeight*ratio));const g=a.getContext('2d',{willReadFrequently:true});if(!g)throw Error('canvas unavailable');g.drawImage(im,0,0,a.width,a.height);const d=g.getImageData(0,0,a.width,a.height),p=d.data;const clamp=v=>Math.max(0,Math.min(255,v));for(let i=0;i<p.length;i+=4){if(!p[i+3])continue;let r=clamp(p[i]*1.34),b=clamp(p[i+2]*1.34),g=clamp(p[i+1]*1.34);let y=.213*r+.715*g+.072*b;r=clamp(y+1.46*(r-y));g=clamp(y+1.46*(g-y));b=clamp(y+1.46*(b-y));r=.9*r+12.75;g=.9*g+12.75;b=.9*b+12.75;p[i]=.9393*r+.0769*g+.0189*b;p[i+1]=.0349*r+.9686*g+.0168*b;p[i+2]=.0272*r+.0534*g+.9131*b;}g.putImageData(d,0,0);colorCache.set(im,a);return a;}catch(e){console.warn('Library color fallback',e);colorCache.set(im,im);return im;}}
 const [bg,liveIdle,overlay]=liveLibraryAssets.map(src=>{const img=new Image();img.decoding='async';img.src=src;return img;});
 const drawWalk=createAcademyWalk(liveIdle);
 // Source polygons in a normalized 840 x 469 atlas; positions in the same scene units.
 const pieces=[{"poly": [[33, 397], [114, 397], [114, 601], [33, 601]], "dx": 0, "dy": 0, "foot": [37, 569, 109, 597]}, {"poly": [[232, 368], [435, 368], [435, 509], [232, 509]], "dx": 0, "dy": 0, "foot": [244, 463, 422, 504]}, {"poly": [[136, 524], [414, 524], [414, 712], [136, 712]], "dx": 0, "dy": 0, "foot": [149, 629, 401, 705]}, {"poly": [[505, 232], [745, 232], [745, 571], [505, 571]], "dx": 0, "dy": 0, "foot": [513, 517, 737, 564]}, {"poly": [[836, 526], [1096, 526], [1096, 716], [836, 716]], "dx": 0, "dy": 0, "foot": [848, 633, 1084, 710]}, {"poly": [[1121, 499], [1265, 499], [1265, 629], [1121, 629]], "dx": 0, "dy": 0, "foot": [1127, 588, 1258, 622]}];
 const host=document.createElement('section');host.className='live-library';host.style.cssText='position:fixed;inset:0;width:100%;height:100%;height:100dvh;overflow:hidden;background:#080908';host.innerHTML=`<canvas aria-label="Інтерактивна бібліотека"></canvas><div class="live-loading">Завантаження бібліотеки…</div><div class="live-tools"><strong>Бібліотека</strong><button data-camera>Камера: вільна</button><button data-minus>−</button><button data-plus>+</button><button data-back>← Корпус</button></div><div class="live-joystick" aria-label="Джойстик"><div class="live-stick"></div></div><div class="live-actions"><button data-campus>Академія</button><button data-book>Книга</button><button data-secret>Символ</button><button data-profile>Герой</button><button data-lessons>Уроки</button><button data-inventory>Сумка</button><button data-quests>Завдання</button></div>`;content.append(host);
 host.style.touchAction="none"; host.style.zIndex="100";
 for(const name of ["gesturestart","gesturechange","gestureend"])host.addEventListener(name,e=>e.preventDefault(),{passive:false});
 host.addEventListener("touchmove",e=>{if(e.touches.length>1)e.preventDefault()},{passive:false});
 const ui=document.createElement("style");ui.textContent=`.live-library .live-tools{position:absolute!important;top:calc(env(safe-area-inset-top,0px) + 8px)!important;left:8px!important;right:8px!important;display:flex!important;flex-wrap:wrap!important;gap:4px!important;z-index:5!important}.live-library .live-tools button{font-size:clamp(11px,3vw,16px)!important;padding:7px!important}.live-library .live-actions{position:absolute!important;right:8px!important;bottom:calc(env(safe-area-inset-bottom,0px) + 12px)!important;max-width:65%!important;display:flex!important;flex-wrap:wrap!important;justify-content:flex-end!important;gap:4px!important;z-index:5!important}.live-library .live-actions button{font-size:clamp(11px,3vw,16px)!important;padding:7px!important}.live-library .live-joystick{position:absolute!important;left:12px!important;bottom:calc(env(safe-area-inset-bottom,0px) + 16px)!important;width:clamp(72px,22vw,110px)!important;height:clamp(72px,22vw,110px)!important;z-index:5!important;touch-action:none!important}`;host.append(ui);
 const c=host.querySelector('canvas');c.style.cssText='position:absolute;inset:0;width:100%;height:100%;touch-action:none';const ctx=c.getContext('2d'),loading=host.querySelector('.live-loading');
 function heroScale(groundY){const t=Math.max(0,Math.min(1,(groundY-.47)/.49));return .154+.080*t;}
 let x=.50,y=.87,tx=x,ty=y,dir=0,follow=false,z=1,ox=0,oy=0,W=1,H=1,s=1,prev=0,walk=.25,idle=0,wasMoving=false,joy=[0,0],joyId=null,drag=null,pinch=null,raf=0,dirty=true;
 // Conservative walkable corridor, traced from the visible floor and inset from obstacles.
 // Footprint polygons in original image pixel coordinates (1648 x 928).
 const norm=p=>p.map(([a,b])=>[a/1648,b/928]);
 const floor=[[12,465],[545,350],[800,380],[1010,420],[1090,465],[1350,520],[1350,758],[12,758]].map(([a,b])=>[a/1364,b/768]);
 const obstacles=pieces.map(o=>{let [l,t,r,b]=o.foot;return [[l,t],[r,t],[r,b],[l,b]].map(([u,v])=>[(u+o.dx)/1364,(v+o.dy)/768]);});
 function valid(a,b){return [[0,0],[-.010,0],[.010,0],[0,-.015],[0,.015]].every(([dx,dy])=>inside(a+dx,b+dy,floor)&&!obstacles.some(p=>inside(a+dx,b+dy,p)));}
 let route=[],lookX=0,lookY=0;
 function navigate(a,b){
 const nx=100,ny=56, nodes=[], index=(i,j)=>j*nx+i;
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)nodes.push({a:(i+.5)/nx,b:(j+.5)/ny,ok:valid((i+.5)/nx,(j+.5)/ny)});
 const nearest=(a,b)=>{let best=-1,d=Infinity;nodes.forEach((p,i)=>{if(p.ok){let q=Math.hypot((p.a-a)*1.777,p.b-b);if(q<d){d=q;best=i}}});return best};
 const start=nearest(x,y),goal=nearest(a,b);if(start<0||goal<0)return;
 const queue=[start],parent=new Int32Array(nodes.length).fill(-1);parent[start]=start;
 for(let k=0;k<queue.length;k++){let i=queue[k];if(i===goal)break;let col=i%nx,row=Math.floor(i/nx);for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){let u=col+dx,v=row+dy;if(u<0||v<0||u>=nx||v>=ny)continue;let j=index(u,v);if(parent[j]>=0||!nodes[j].ok)continue;if(dx&&dy&&(!nodes[index(col+dx,row)].ok||!nodes[index(col,row+dy)].ok))continue;parent[j]=i;queue.push(j)}}
 if(parent[goal]<0)return;route=[];for(let i=goal;i!==start;i=parent[i])route.unshift([nodes[i].a,nodes[i].b]);if(route.length){[tx,ty]=route.shift()}else{tx=x;ty=y}
 }
 function clampPos(a,b){let px=x,py=y;const n=Math.max(1,Math.ceil(Math.hypot(a-x,b-y)/.003)),dx=(a-x)/n,dy=(b-y)/n;for(let i=0;i<n;i++){if(valid(px+dx,py+dy)){px+=dx;py+=dy;}else if(valid(px+dx,py)){px+=dx;}else if(valid(px,py+dy)){py+=dy;}else break;}return [px,py];}

 const objects=[
 {id:'library_book',name:'Книга Ефіру',u:.82,v:.49,a:.79,b:.62,xp:10,body:'Ефір — первісна магічна енергія світу. Магія починається з уміння відчути її, а не підкорити.'},
 {id:'library_symbol',name:'Таємний символ',u:.34,v:.70,a:.46,b:.79,xp:20,body:'У візерунку підлоги приховано знак Ефіру. Його промені вказують на зв’язок між магічними стихіями.'},
 {id:'library_sphere',name:'Астролябія',u:.88,v:.49,a:.86,b:.66,xp:10,body:'Бронзові кільця відображають рух небесних тіл. Стародавні маги використовували їх для спостережень.'}
 ];
 const shelves=[
 ['Загальна магія',.13,.30,.32,.94,[[.465,.425,'Основи магії'],[.60,.45,'Кристал'],[.65,.71,'Ключ']]],
 ['Стародавні знання',.24,.25,.43,.80,[[.49,.34,'Стародавня книга'],[.55,.68,'Кристал'],[.26,.75,'Ключ']]],
 ['Алхімія',.34,.36,.49,.73,[[.47,.685,'Книга рецептів'],[.49,.27,'Терези'],[.25,.38,'Колба']]],
 ['Астрономія',.86,.28,.64,.91,[[.50,.46,'Модель планет'],[.23,.46,'Телескоп'],[.77,.25,'Зоряна карта']]],
 ['Магічне природознавство',.72,.38,.63,.79,[[.49,.47,'Магічне дерево'],[.18,.23,'Драконяче яйце'],[.72,.23,'Перо фенікса']]],
 ['Заборонені знання',.47,.40,.56,.67,[[.50,.51,'Замкнений гримуар'],[.14,.28,'Дзеркало'],[.74,.37,'Ключі']]]
 ].map(([name,u,v,a,b,items],i)=>({id:'shelf'+i,name,u,v,a,b,items,src:`./shelf-${i+1}.webp`,region:[[.065,.03,.19,.56],[.19,.02,.28,.57],[.29,.17,.39,.56],[.80,.02,.95,.48],[.68,.17,.79,.54],[.40,.27,.53,.56]][i]}));
 objects.push(...shelves);
 let pending=null,modal=null,selected=null,centered=false;
 const outlines=[[[47,222],[47,73],[51,55],[64,37],[85,26],[105,37],[116,55],[120,73],[120,246],[101,246],[85,218]],[[149,185],[146,62],[152,40],[165,23],[183,13],[202,23],[215,42],[219,64],[219,154],[200,148],[179,163],[166,160]],[[246,160],[244,46],[251,24],[265,12],[279,6],[299,16],[311,34],[316,60],[319,177],[300,179],[290,145],[271,142],[261,158]],[[596,138],[596,75],[601,56],[613,43],[631,34],[650,43],[665,60],[674,87],[674,149]],[[717,211],[717,95],[723,77],[744,61],[762,65],[781,76],[795,98],[798,121],[798,221],[780,212],[765,227],[743,213]],[[0,84],[7,96],[7,248],[0,248]]].map(poly=>poly.map(([x,y])=>[x/836,y/470.5]));
 function inside(u,v,poly){let hit=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const [a,b]=poly[i],[c,d]=poly[j];if((b>v)!==(d>v)&&u<(c-a)*(v-b)/(d-b)+a)hit=!hit;}return hit;}

 const choice=document.createElement('div');choice.style.cssText='position:absolute;z-index:20;left:50%;top:22%;transform:translateX(-50%);background:#192a24ee;border:1px solid #c5a66b;border-radius:12px;padding:8px 12px;text-align:center;color:#f2e3c4;max-width:85%;display:none';
 const choiceTitle=document.createElement('strong'),choiceButton=document.createElement('button');choiceButton.textContent='⌕ Дослідити';choiceButton.style.cssText='display:block;margin:6px auto 0;min-height:44px;padding:8px 18px;background:#23352e;color:#f2e3c4;border:1px solid #c5a66b;border-radius:8px';choice.append(choiceTitle,choiceButton);host.append(choice);
 const hiddenShelf=document.createElement('button');
 hiddenShelf.textContent='Заборонені знання';
 hiddenShelf.onclick=()=>selectShelf(shelves[5]);
 host.querySelector('.live-actions').append(hiddenShelf);
 function selectShelf(o){route=[];selected=o;dirty=true;pending=null;tx=x;ty=y;choiceTitle.textContent=o.name;choice.style.display='block';}
 function clearChoice(){selected=null;choice.style.display='none';}
 choiceButton.onclick=()=>{if(selected){const o=selected;choice.style.display='none';approach(o);}};


 function openBasics(parent){
 const reader=document.createElement('div');reader.setAttribute('role','dialog');reader.setAttribute('aria-label','Основи магії');reader.style.cssText='position:fixed;inset:0;z-index:2147483647;display:flex;flex-direction:column;align-items:center;justify-content:center;background:rgba(15,18,17,.32);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);padding:max(4px,env(safe-area-inset-top)) max(8px,env(safe-area-inset-right)) max(4px,env(safe-area-inset-bottom)) max(8px,env(safe-area-inset-left));box-sizing:border-box;touch-action:none';
 const controls=document.createElement('div');controls.style.cssText='display:flex;align-items:center;justify-content:space-between;width:100%;max-width:950px;gap:8px;flex-shrink:0';
 const btn=(label,fn)=>{const b=document.createElement('button');b.textContent=label;b.style.cssText='min-height:44px;padding:5px 12px;color:#f2e3c4;background:#30271d;border:1px solid #a68b58;border-radius:8px';b.onclick=fn;return b};
 const close=btn('← До шафи',()=>{observer.disconnect();reader.remove();});const count=document.createElement('span');controls.append(close,count,btn('−',()=>setZoom(scale-.25)),btn('+',()=>setZoom(scale+.25)));
 const area=document.createElement('div');area.style.cssText='flex:1;min-height:0;width:100%;position:relative;overflow:hidden;touch-action:none';
 const book=document.createElement('div');book.style.cssText='position:absolute;left:50%;top:50%;aspect-ratio:1672/941;background:url(./book-basics.png) center/100% 100% no-repeat;touch-action:none';area.append(book);
 const pages=[["Основи магії", "IGNARION MAGIC ACADEMY|Перший курс|Пізнавай світ, бережи його красу та примножуй світло."], ["Зміст", "1. Походження магії · 3|2. Джерела енергії · 5|3. Магія стихій · 7|4. Магічні кристали · 9|5. Чарівні палички · 11|6. Стародавні письмена · 13|7. Магія ельфів · 15|8. Магія фей · 17|9. Здібності драконів · 19|10. Світло природи · 21|11. Перші заклинання · 23|12. Практичні завдання · 25"], ["Походження магії", "За легендою Ігнаріону, Перше світло пробудило дерева, кристали й небеса. Ельфи почули мелодію природи, феї відкрили світло, а дракони — стихії."], ["Перше джерело", "Уяви дерево, коріння якого огортає сяючий кристал. Його світло символізує єдність живого світу."], ["Джерела енергії", "Ефір — вигадана енергія нашого світу. Учні розрізняють сонячні, водні та рослинні джерела."], ["Спостереження", "У природі сонячне світло живить фотосинтез. У грі знайди три джерела ефіру та порівняй їх."], ["Магія стихій", "Вода, повітря, земля і тепло утворюють чотири навчальні напрями. Кожен потребує уважності та рівноваги."], ["Коло стихій", "Вода змінює стан під час нагрівання й охолодження. Уяви, як чотири стихії допомагають саду рости."], ["Магічні кристали", "Кристали Ігнаріону зберігають світло ефіру. Блакитні допомагають зосередитися, золоті освітлюють шлях."], ["Кришталевий атлас", "Деякі справжні мінерали флуоресціюють під ультрафіолетом. Намалюй кристал і познач його грані."], ["Чарівні палички", "Паличка складається з дерев’яного корпусу, руків’я та кришталевого осердя. Вона спрямовує уявну енергію."], ["Майстерня", "Вибери деревину, колір осердя та орнамент. Поясни, для якого доброго завдання створено паличку."], ["Стародавні письмена", "Ельфійські знаки нашого світу нагадують листя та хвилі. Ліра означає світло, Аелі — листок, Нері — воду."], ["Абетка Ігнаріону", "Три вигадані знаки на малюнку відповідають словам Ліра, Аелі та Нері. Склади з них коротке послання."], ["Магія ельфів", "Ельфи доглядають ліси, читають сліди сезонів та вирощують чарівні сади. Їхнє слово Аелі означає листок."], ["Лісова майстерність", "Аелі вей — вигадана формула пробудження саду. У грі вона допомагатиме розкривати квіти."], ["Магія фей", "Феї розрізняють відтінки світла й спілкуються рухами крил. Квіткові феї доглядають бутони."], ["Крилате світло", "У природі крила деяких метеликів мають структурне забарвлення. Ліра фей — ігрова формула світляного сяйва."], ["Здібності драконів", "Дракони Ігнаріону охороняють гірські джерела. Вітряні дракони читають хмари, водні — течії."], ["Мова драконів", "Аур вен — вигадане привітання вітряного дракона. Спостерігай за формою крил і намалюй шлях польоту."], ["Світло природи", "Деякі живі організми випромінюють світло завдяки хімічним реакціям. Це біолюмінесценція."], ["Сяючий сад", "У грі світляні рослини освітлюють стежки. У реальності світлячки використовують світлові сигнали для спілкування."], ["Перші заклинання", "Ліра — ігрове світло. Нері вей — рух води. Аелі вей — розкриття квітки. Усі формули вигадані для гри."], ["Вимова", "Лі-ра, Не-рі вей, А-е-лі вей. Вибери формулу для освітлення стежки або догляду за садом."], ["Практичні завдання", "Знайди джерело світла, розпізнай три письмена та обери стихію для поливу саду."], ["Підсумок курсу", "Запиши три відкриття, намалюй власний кристал і придумай добру чарівну здібність. Бережи красу Ігнаріону."]];
 const sheets=[0,1].map(i=>{const el=document.createElement('div');el.style.cssText=`position:absolute;left:${i?55:17}%;top:16%;width:29%;height:57%;overflow:hidden;color:#4a2918;font-family:"Hoefler Text","Palatino Linotype",Palatino,"Times New Roman",serif;text-align:center;line-height:1.2;box-sizing:border-box;touch-action:pan-y`;book.append(el);return el});
 let spread=0;const nav=document.createElement('div');nav.style.cssText='display:flex;gap:16px;flex-shrink:0';const prev=btn('‹',()=>turn(-1)),next=btn('›',()=>turn(1));prev.setAttribute('aria-label','Попередні сторінки');next.setAttribute('aria-label','Наступні сторінки');nav.append(prev,next);
 function render(){sheets.forEach((el,i)=>{const [title,body]=pages[spread*2+i];el.replaceChildren();const h=document.createElement('strong');h.style.cssText='display:block;font-size:1.25em;font-style:italic;letter-spacing:.025em;margin-bottom:.2em;color:#704423';h.textContent=title;el.append(h);body.split('|').forEach(t=>{const p=document.createElement('div');p.style.cssText=spread===0&&i===1?'font-size:.52em;line-height:1.15;text-align:left;margin-bottom:.08em':'font-size:.76em;line-height:1.22;text-align:left;margin-bottom:.22em';p.textContent=t;el.append(p)});const art=document.createElement('img');art.src='./book-art-095.svg#p'+(spread*2+i);art.alt='';art.style.cssText='display:block;width:78%;height:39%;object-fit:contain;margin:.1em auto;pointer-events:none';if(!(spread===0&&i===1))el.append(art);});count.textContent=`${spread*2+1}–${spread*2+2} / ${pages.length}`;prev.disabled=spread===0;next.disabled=spread===pages.length/2-1;}
 function turn(d){const n=spread+d;if(n<0||n>=pages.length/2)return;spread=n;render();sheets.forEach(el=>el.animate?.([{opacity:.2,transform:'scaleX(.92)'},{opacity:1,transform:'scaleX(1)'}],{duration:260}));}
 let scale=1,dx=0,dy=0,w=1;const pts=new Map();let start=null,pinched=false,lastTap=0;
 function paint(){const h=w*941/1672;const mx=Math.max(0,(w*scale-area.clientWidth)/2),my=Math.max(0,(h*scale-area.clientHeight)/2);dx=Math.max(-mx,Math.min(mx,dx));dy=Math.max(-my,Math.min(my,dy));book.style.transform=`translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) scale(${scale})`;}
 function setZoom(n){scale=Math.max(1,Math.min(3,n));paint();}
 area.onpointerdown=e=>{e.preventDefault();area.setPointerCapture(e.pointerId);if(!pts.size){start=[e.clientX,e.clientY];pinched=false;}pts.set(e.pointerId,[e.clientX,e.clientY]);if(pts.size>1)pinched=true;};
 area.onpointermove=e=>{const old=pts.get(e.pointerId);if(!old)return;const p=[e.clientX,e.clientY],other=[...pts.entries()].find(([id])=>id!==e.pointerId)?.[1];pts.set(e.pointerId,p);if(other){setZoom(scale*Math.hypot(p[0]-other[0],p[1]-other[1])/Math.max(1,Math.hypot(old[0]-other[0],old[1]-other[1])));}else if(scale>1){dx+=p[0]-old[0];dy+=p[1]-old[1];paint();}};
 area.onpointerup=e=>{pts.delete(e.pointerId);if(pts.size||pinched||!start)return;const x=e.clientX-start[0],y=e.clientY-start[1];if(Math.hypot(x,y)<12){const now=Date.now();if(now-lastTap<350){setZoom(1);lastTap=0;}else lastTap=now;}else if(scale===1&&Math.abs(x)>40&&Math.abs(x)>Math.abs(y)*1.5)turn(x<0?1:-1);};area.onpointercancel=e=>{pts.delete(e.pointerId);pinched=true;};
 reader.append(controls,area,nav);document.body.append(reader);function fit(){w=Math.min(area.clientWidth,area.clientHeight*1672/941);book.style.width=w+'px';book.style.fontSize=Math.max(6,w*.021)+'px';paint();}const observer=new ResizeObserver(fit);observer.observe(area);fit();render();
 }

 function openShelf(o){
 clearChoice();
 modal=document.createElement('div');const overlay=modal;overlay.style.cssText='position:fixed;inset:0;z-index:2147483647;background:rgba(15,18,17,.36);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);display:flex;flex-direction:column;color:#f2e3c4;padding:max(12px,env(safe-area-inset-top)) max(8px,env(safe-area-inset-right)) max(12px,env(safe-area-inset-bottom)) max(8px,env(safe-area-inset-left));box-sizing:border-box;touch-action:none';
 const bar=document.createElement('div');bar.style.cssText='display:flex;align-items:center;gap:6px;padding:6px;flex-shrink:0';
 const title=document.createElement('strong');title.textContent=o.name;title.style.cssText='flex:1;font-size:15px';bar.append(title);
 const viewport=document.createElement('div');viewport.style.cssText='flex:1;min-height:0;overflow:hidden;position:relative;touch-action:none';
 const stage=document.createElement('div');stage.style.cssText='position:absolute;left:50%;top:50%;transform-origin:center;box-shadow:0 12px 40px #0008';const img=new Image();img.style.cssText='display:block;width:100%;height:100%;pointer-events:none';img.alt=o.name;stage.append(img);viewport.append(stage);
 const info=document.createElement('div');info.style.cssText='padding:8px;text-align:center;min-height:28px;flex-shrink:0';info.textContent='Завантаження…';
 let scale=1,base=1,bh=1,dx=0,dy=0;function resize(){if(!img.naturalWidth)return;base=Math.min(viewport.clientWidth,viewport.clientHeight*img.naturalWidth/img.naturalHeight);bh=base*img.naturalHeight/img.naturalWidth;dx=Math.max(-Math.max(0,(base*scale-viewport.clientWidth)/2),Math.min(Math.max(0,(base*scale-viewport.clientWidth)/2),dx));dy=Math.max(-Math.max(0,(bh*scale-viewport.clientHeight)/2),Math.min(Math.max(0,(bh*scale-viewport.clientHeight)/2),dy));stage.style.width=base+'px';stage.style.height=bh+'px';stage.style.transform=`translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) scale(${scale})`}
 const ro=new ResizeObserver(resize);ro.observe(viewport);
 function close(){ro.disconnect();img.onload=null;img.removeAttribute('src');overlay.remove();modal=null;}
 function button(label,fn){const b=document.createElement('button');b.textContent=label;b.style.cssText='min-height:44px;min-width:44px;padding:6px;color:#f2e3c4;background:#30271d;border:1px solid #a68b58;border-radius:8px';b.onclick=fn;bar.append(b);return b}
 button('−',()=>{scale=Math.max(1,scale-.5);resize()});button('+',()=>{scale=Math.min(4,scale+.5);resize()});button('✕',close); const bottomClose=document.createElement('button');bottomClose.textContent='← До бібліотеки';bottomClose.style.cssText='min-height:48px;flex-shrink:0;margin:4px auto;padding:8px 24px;color:#f2e3c4;background:#30271d;border:1px solid #a68b58;border-radius:8px';bottomClose.onclick=close;
  function readEncyclopedia(){
 if(overlay.querySelector('iframe[data-encyclopedia]'))return;
 const reader=document.createElement('div');reader.style.cssText='position:absolute;inset:0;display:flex;flex-direction:column;background:#151e19;z-index:10;touch-action:auto';
 const frame=document.createElement('iframe');frame.dataset.encyclopedia='1';frame.title='Енциклопедія магічних інгредієнтів';frame.style.cssText='border:0;width:100%;flex:1;min-height:0';frame.src='./encyclopedia-v2.2.html';
 const back=document.createElement('button');back.textContent='← До полиці';back.style.cssText='min-height:44px;background:#263b30;color:#f2e3c4;border:1px solid #a68b58';
 function end(){window.removeEventListener('message',receive);reader.remove();observer.disconnect();}
 function receive(e){if(e.origin===location.origin&&e.source===frame.contentWindow&&e.data?.type==='ignarion-encyclopedia-close')end();}
 const observer=new MutationObserver(()=>{if(!overlay.isConnected)end()});observer.observe(document.body,{childList:true});
 window.addEventListener('message',receive);back.onclick=end;reader.append(back,frame);overlay.append(reader);
 }

 for(const [u,v,name] of o.items){const b=document.createElement('button');b.setAttribute('aria-label',name);b.style.cssText=`position:absolute;left:${u*100}%;top:${v*100}%;transform:translate(-50%,-50%);width:15%;height:19%;min-width:44px;min-height:44px;padding:0;border:0;background:transparent;box-shadow:none;border-radius:8px`;if(o.id==='shelf0'&&name==='Основи магії'){b.style.width='11%';b.style.height='22%';b.style.minWidth='0';b.style.minHeight='0';}if(o.id==='shelf2'&&name==='Книга рецептів'){b.style.width='15%';b.style.height='18%';b.style.minWidth='0';b.style.minHeight='0';b.setAttribute('aria-label','Енциклопедія магічних інгредієнтів');}b.onclick=()=>{if(moved)return;if(o.id==='shelf0'&&name==='Основи магії'){openBasics(overlay);return;}if(o.id==='shelf2'&&name==='Книга рецептів'){readEncyclopedia();return;}info.textContent=name+(name==='Замкнений гримуар'?' — потрібен ключ.':' — предмет для дослідження.');b.style.boxShadow='inset 0 0 12px #e8c77d88';setTimeout(()=>b.style.boxShadow='none',700)};stage.append(b)}
 const pts=new Map();let moved=false;viewport.onpointerdown=e=>{if(!pts.size)moved=false;pts.set(e.pointerId,[e.clientX,e.clientY]);};viewport.onpointermove=e=>{if(!pts.has(e.pointerId))return;const old=pts.get(e.pointerId),other=[...pts.entries()].find(([id])=>id!==e.pointerId)?.[1];const p=[e.clientX,e.clientY];pts.set(e.pointerId,p);if(other){scale=Math.max(1,Math.min(4,scale*Math.hypot(p[0]-other[0],p[1]-other[1])/Math.max(1,Math.hypot(old[0]-other[0],old[1]-other[1]))));moved=true;}else if(Math.hypot(p[0]-old[0],p[1]-old[1])>2||moved){dx+=p[0]-old[0];dy+=p[1]-old[1];moved=true;}resize()};viewport.onpointerup=viewport.onpointercancel=e=>pts.delete(e.pointerId);
 viewport.addEventListener('click',e=>{if(e.target===viewport&&!moved)close()});overlay.append(bar,viewport,info);document.body.append(overlay);if(overlay.animate)overlay.animate([{opacity:0},{opacity:1}],{duration:220});img.onload=()=>{resize();info.textContent='Торкнися предмета, щоб дослідити його'};img.onerror=()=>{info.textContent='Не вдалося завантажити зображення.'};img.src=o.src;
 }

 function inspect(o){pending=null;tx=x;ty=y;if(modal)return;if(o.src){openShelf(o);return;}player.discoveredSecrets=player.discoveredSecrets||[];const fresh=!player.discoveredSecrets.includes(o.id);if(fresh){player.discoveredSecrets.push(o.id);addXP(o.xp);saveGame();}modal=document.createElement('div');modal.style.cssText='position:absolute;inset:0;z-index:100;display:grid;place-items:center;background:#10131bc9;padding:16px';const panel=document.createElement('article');panel.style.cssText='max-width:460px;max-height:85%;overflow:auto;background:#29241e;color:#f2e3c4;border:1px solid #b69a62;border-radius:12px;padding:22px;box-shadow:0 12px 50px #0008';const title=document.createElement('h2');title.textContent=o.name;const body=document.createElement('p');body.textContent=o.body;const reward=document.createElement('p');reward.textContent=fresh?`Відкриття: +${o.xp} XP`:'Вже досліджено';const close=document.createElement('button');close.textContent='Закрити';close.onclick=()=>{modal.remove();modal=null;};panel.append(title,body,reward,close);modal.append(panel);host.append(modal);close.focus();}
 function approach(o){if(modal)return;if(o.src){inspect(o);return;}inspect(o);}
 function effects(t,bw,bh){
 const poly=outlines[shelves.indexOf(selected)];if(!poly)return;
 ctx.save();ctx.beginPath();
 poly.forEach(([u,v],i)=>i?ctx.lineTo(ox+u*bw,oy+v*bh):ctx.moveTo(ox+u*bw,oy+v*bh));
 ctx.closePath();ctx.clip();ctx.globalCompositeOperation='screen';ctx.globalAlpha=.16;
 ctx.drawImage(libraryColor(bg),ox,oy,bw,bh);ctx.restore();
 }
 function geometry(){let r=c.getBoundingClientRect(),d=Math.min(window.devicePixelRatio||1,3),nw=Math.max(1,Math.round(r.width*d)),nh=Math.max(1,Math.round(r.height*d));if(c.width!==nw||c.height!==nh){c.width=nw;c.height=nh;dirty=true}W=nw;H=nh;s=Math.max(W/(bg.naturalWidth||1672),H/(bg.naturalHeight||941))*z;return [(bg.naturalWidth||1672)*s,(bg.naturalHeight||941)*s]}
 function limit(bw,bh){ox=bw<=W?(W-bw)/2:Math.min(0,Math.max(W-bw,ox));oy=bh<=H?(H-bh)/2:Math.min(0,Math.max(H-bh,oy))}
 function point(e){let r=c.getBoundingClientRect();return [(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height]}
 function zoom(next,px=W/2,py=H/2){let [bw,bh]=geometry(),u=(px-ox)/bw,v=(py-oy)/bh;z=Math.max(1,Math.min(1.65,next));[bw,bh]=geometry();ox=px-u*bw;oy=py-v*bh;limit(bw,bh);dirty=true}
 let disposed=false,lastIdle=null;
 const ordered=[...pieces].sort((a,b)=>a.foot[3]+a.dy-b.foot[3]-b.dy);
 c.addEventListener('contextrestored',()=>{lastIdle=null;});
 
 function dispose(){if(disposed)return;disposed=true;if(modal){modal.remove();modal=null;}cancelAnimationFrame(raf);observer.disconnect();
 drawWalk.dispose?.();
 for(const img of [bg,liveIdle,overlay]){
   const layer=colorCache.get(img);
   if(layer&&layer!==img)layer.width=layer.height=0;
   colorCache.delete(img);
   img.onload=null;img.onerror=null;img.removeAttribute('src');}c.width=1;c.height=1;}
 const observer=new MutationObserver(()=>{if(!host.isConnected)dispose();});observer.observe(document.body,{childList:true,subtree:true});
 for(const img of [bg,liveIdle,overlay])img.onerror=()=>{if(!disposed)loading.textContent='Не вдалося завантажити бібліотеку. Поверніться та спробуйте ще раз.';};
 function paint(t){if(disposed||!host.isConnected){dispose();return;}raf=requestAnimationFrame(paint);let dt=Math.min(.04,(t-prev)/1000||0);prev=t;if(document.hidden||modal)return;
 if(Math.hypot(x-tx,y-ty)<.002&&route.length){[tx,ty]=route.shift()}
 let manual=Math.hypot(...joy)>.08,a=manual?joy[0]*.5625:tx-x,b=manual?joy[1]:ty-y,n=Math.hypot(a*1.7778,b),moving=false;
 if(n>.001){let speed=.12305*dt*(manual?Math.min(n,1):1),step=manual?speed:Math.min(speed,n),oldX=x,oldY=y;[x,y]=clampPos(x+a/n*step,y+b/n*step);moving=Math.hypot(x-oldX,y-oldY)>.00001;if(moving){let dx=(x-oldX)*1.7778,dy=y-oldY,angle=Math.atan2(dx,dy)*4/Math.PI;
if(Math.abs((angle-dir+20)%8-4)>.57)dir=(Math.round(angle)+8)%8;
walk+=Math.hypot(dx,dy)*240/(heroScale(y)*(120+24*Math.sin(dir*Math.PI/4)**2));dirty=true}else if(!manual){tx=x;ty=y;route=[]}if(manual){tx=x;ty=y}}
 if(pending&&Math.hypot(x-tx,y-ty)<.004)inspect(pending);
 let [bw,bh]=geometry();if(!centered&&bg.naturalWidth){ox=W/2-x*bw;oy=H*.57-y*bh;centered=true;}if(follow&&!pinch&&!drag){let vx=moving?a*bw:0,vy=moving?b*bh:0,mag=Math.hypot(vx,vy)||1;let ease=1-Math.exp(-dt*5);lookX+=(vx/mag*W*.19-lookX)*ease;lookY+=(vy/mag*H*.15-lookY)*ease;let nx=W*.5-x*bw-lookX,ny=H*.53-y*bh-lookY;let smooth=1-Math.exp(-dt*10);ox+=(nx-ox)*smooth;oy+=(ny-oy)*smooth;dirty=true}limit(bw,bh);
 if(!bg.complete||!bg.naturalWidth||!liveIdle.naturalWidth||!overlay.naturalWidth)return; if(moving!==wasMoving){if(!moving)idle=0;wasMoving=moving;} if(!moving)idle+=dt/0.30; dirty=true; if(!loading.hidden){loading.hidden=true;dirty=true}// Reuse the exact painted frame only while the scene and pose are stationary.
 const still=moving||selected?null:[W,H,bw,bh,ox,oy,x,y,dir,Math.floor(idle)%12].join(',');
 if(still!==null&&lastIdle===still)return;
 lastIdle=still;
 dirty=false;if(host.dataset.moving!==String(moving))host.dataset.moving=String(moving);
 ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality="high";ctx.fillStyle='#080908';ctx.fillRect(0,0,W,H);ctx.drawImage(libraryColor(bg),ox,oy,bw,bh);if(selected)effects(t,bw,bh);drawFurniture(false,bw,bh);let px=ox+x*bw,py=oy+y*bh,h=bh*heroScale(y)*304/240,w=h*192/304;ctx.fillStyle='rgba(0,0,0,.48)';ctx.beginPath();ctx.ellipse(px,py,w*.215,h*.022,0,0,Math.PI*2);ctx.fill();
 if(moving){
   drawWalk(ctx,dir,walk,px,py,h/304);
 }else{
   const sx=Math.floor(idle)%12*192,sy=dir*304;
   const anchor=268;
   ctx.drawImage(liveIdle,sx,sy,192,304,px-w/2,py-h*anchor/304,w,h);
 }
 drawFurniture(true,bw,bh);
 }
 function drawFurniture(front,bw,bh){

  for(const p of ordered){if((y<(p.foot[3]+p.dy)/768)!==front)continue;
   ctx.save();ctx.translate(ox+p.dx/1364*bw,oy+p.dy/768*bh);ctx.beginPath();
   p.poly.forEach(([u,v],i)=>{if(i===0)ctx.moveTo(u/1364*bw,v/768*bh);else ctx.lineTo(u/1364*bw,v/768*bh)});ctx.closePath();ctx.clip();
   ctx.drawImage(libraryColor(overlay),0,0,bw,bh);ctx.restore();
  }
 }
 const feetCache=new Map();function feet(im,k,d){let key=im.src+':'+k+':'+d;if(feetCache.has(key))return feetCache.get(key);let a=document.createElement('canvas');a.width=448;a.height=560;let g=a.getContext('2d',{willReadFrequently:true});g.drawImage(im,k*448,d*560,448,560,0,0,448,560);let data=g.getImageData(0,0,448,560).data, bottom=559;outer:for(;bottom>0;bottom--)for(let i=0;i<448;i++)if(data[(bottom*448+i)*4+3]>100)break outer;let lo=448,hi=0;for(let j=Math.max(0,bottom-12);j<=bottom;j++)for(let i=0;i<448;i++)if(data[(j*448+i)*4+3]>100){lo=Math.min(lo,i);hi=Math.max(hi,i)}let result=[lo<=hi?(lo+hi)/2:224,bottom];feetCache.set(key,result);return result}
 const foreground=[]; // Accurate object alpha masks required before enabling occlusion.

 const pointers=new Map();function startPinch(){let [a,b]=[...pointers.values()];route=[];tx=x;ty=y;pinch={dist:Math.max(1,Math.hypot(a[0]-b[0],a[1]-b[1])),z};drag=null}
 c.onpointerdown=e=>{e.preventDefault();c.setPointerCapture(e.pointerId);pointers.set(e.pointerId,point(e));if(pointers.size===2)startPinch();else if(pointers.size===1)drag={p:point(e),ox,oy,m:false}};
 c.onpointermove=e=>{if(!pointers.has(e.pointerId))return;let p=point(e);pointers.set(e.pointerId,p);if(pointers.size>=2&&pinch){let [a,b]=[...pointers.values()];zoom(pinch.z*Math.hypot(a[0]-b[0],a[1]-b[1])/pinch.dist,(a[0]+b[0])/2,(a[1]+b[1])/2);return}if(!drag)return;let a=p[0]-drag.p[0],b=p[1]-drag.p[1];if(Math.hypot(a,b)>8)drag.m=true;if(drag.m){let [bw,bh]=geometry();if(!follow){ox=drag.ox+a;oy=drag.oy+b;dirty=true}else if(!drag.last||Math.hypot(p[0]-drag.last[0],p[1]-drag.last[1])>W*.035){drag.last=p;clearChoice();pending=null;navigate((p[0]-ox)/bw,(p[1]-oy)/bh)}}};
 function end(e,click){if(!pointers.has(e.pointerId))return;let wasPinch=!!pinch;pointers.delete(e.pointerId);if(click&&!wasPinch&&drag&&!drag.m){let p=point(e),[bw,bh]=geometry();let u=(p[0]-ox)/bw,v=(p[1]-oy)/bh;let o=shelves.find(o=>{return inside(u,v,outlines[shelves.indexOf(o)])})||objects.filter(o=>!o.src).map(o=>[o,Math.hypot(p[0]-ox-o.u*bw,p[1]-oy-o.v*bh)]).sort((a,b)=>a[1]-b[1]).find(a=>a[1]<Math.max(24,bh*.045))?.[0];if(o){if(o.src)selectShelf(o);else{clearChoice();approach(o);}}else{clearChoice();pending=null;navigate((p[0]-ox)/bw,(p[1]-oy)/bh)}}if(pointers.size<2)pinch=null;drag=null}
 c.onpointerup=e=>end(e,true);c.onpointercancel=c.onlostpointercapture=e=>end(e,false);
 const pad=host.querySelector('.live-joystick'),stick=host.querySelector('.live-stick');function moveJoy(e){route=[];clearChoice();pending=null;let r=pad.getBoundingClientRect(),a=(e.clientX-r.left-r.width/2)/(r.width*.35),b=(e.clientY-r.top-r.height/2)/(r.height*.35),n=Math.max(1,Math.hypot(a,b));joy=[a/n,b/n];stick.style.transform=`translate(${joy[0]*29}px,${joy[1]*29}px)`;tx=x;ty=y}
 pad.onpointerdown=e=>{if(joyId!==null)return;e.preventDefault();joyId=e.pointerId;pad.setPointerCapture(e.pointerId);moveJoy(e)};pad.onpointermove=e=>{if(e.pointerId===joyId)moveJoy(e)};pad.onpointerup=pad.onpointercancel=pad.onlostpointercapture=e=>{if(e.pointerId!==joyId)return;joyId=null;joy=[0,0];tx=x;ty=y;stick.style.transform=''};
 const bind=(sel,fn)=>host.querySelector(sel).onclick=fn;bind('[data-camera]',e=>{follow=!follow;lookX=0;lookY=0;e.target.textContent='Камера: '+(follow?'слідування':'вільна');dirty=true});bind('[data-plus]',()=>zoom(z+.25));bind('[data-minus]',()=>zoom(z-.25));bind('[data-back]',renderMainBuilding);bind('[data-campus]',renderCampus);bind('[data-book]',()=>approach(objects[0]));bind('[data-secret]',()=>approach(objects[1]));bind('[data-profile]',()=>renderProfile(()=>renderLocation('library')));bind('[data-lessons]',renderLessons);bind('[data-inventory]',renderInventory);bind('[data-quests]',renderQuests);
 raf=requestAnimationFrame(paint);
}
