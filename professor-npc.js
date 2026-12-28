/* Ignarion professor NPC — bundled approved art; lesson state does not modify game saves. */
function createProfessorNPC({host,valid,hero,scale,onLesson,onFocus=()=>{},onGather=()=>{}}){
 const dirs=['S','SE','E','NE','N','NW','W','SW'], labels={hello:'Привітання',start:'Початок уроку',teach:'Пояснення',nod:'Схвальний кивок',no:'Заперечення',think:'Задумливість',praise:'Похвала',warn:'Попередження',clap:'Оплески'};
 const texts={hello:'Вітаю тебе, ученице. Радий бачити тебе в лабораторії.',start:'Сьогодні навчимося керувати реакцією інгредієнтів.',teach:'Температура, пропорції та порядок додавання визначають властивості зілля.',nod:'Так, саме так.',no:'Цього разу спробуй інший підхід.',think:'Цікавий результат. Розгляньмо його уважніше.',praise:'Чудова робота!',warn:'Зверни увагу на послідовність дій.',clap:'Вітаю з успіхом!'};
 const keys=[...dirs.map(d=>'idle-'+d),...dirs.map(d=>'walk-'+d),...Object.keys(labels),'portrait-neutral','portrait-happy','portrait-thought','portrait-stern'];
 const lifetime=new AbortController();
 const images={}, urls={}, pos={x:840/1672,y:785/941}, patrol=[[840,785],[650,675],[670,565],[840,670],[1040,665],[1030,790]];
 let ready=false,dead=false,dir='S',route=[],walk=0,idle=0,pause=1.5,pi=0,action=null,elapsed=0,selected=false,panel=null,opened=false,arrival=null,approaching=false,lessonStep=0,questionStep=0,wrongAnswers=0,feedbackPending=null,loading=false,turnTime=0,turnCandidate=null,speed=0;
 const nx=84,ny=47, nodes=[]; for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){let x=(i+.5)/nx,y=(j+.5)/ny;nodes.push({x,y,ok:valid(x,y)});}
 function dist(a,b){return Math.hypot((a.x-b.x)*1672,(a.y-b.y)*941)}
 function nearest(x,y){let idx=-1,d=Infinity;nodes.forEach((p,i)=>{if(!p.ok)return;const q=dist(p,{x,y});if(q<d){d=q;idx=i}});return idx;}
 function clear(a,b){const n=Math.max(1,Math.ceil(dist(a,b)/7));for(let i=0;i<=n;i++){const f=i/n;if(!valid(a.x+(b.x-a.x)*f,a.y+(b.y-a.y)*f))return false;}return true}
 const initial=nodes[nearest(pos.x,pos.y)];if(initial&&!valid(pos.x,pos.y))Object.assign(pos,{x:initial.x,y:initial.y});
 function go(x,y){route=[];const start=nearest(pos.x,pos.y),goal=nearest(x,y);if(start<0||goal<0)return;const q=[start],parent=new Int32Array(nodes.length).fill(-1);parent[start]=start;for(let k=0;k<q.length;k++){let a=q[k];if(a===goal)break;let col=a%nx,row=Math.floor(a/nx);for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){const u=col+dx,v=row+dy;if(u<0||v<0||u>=nx||v>=ny)continue;const b=v*nx+u;if(parent[b]>=0||!nodes[b].ok)continue;if(dx&&dy&&(!nodes[row*nx+u].ok||!nodes[v*nx+col].ok))continue;parent[b]=a;q.push(b)}}if(parent[goal]<0)return;let r=[];for(let i=goal;i!==start;i=parent[i])r.unshift(nodes[i]);let from=pos;route=[];for(let i=0;i<r.length;){let j=r.length-1;while(j>i&&!clear(from,r[j]))j--;if(!clear(from,r[j]))break;route.push(r[j]);from=r[j];i=j+1;}}
 function load(k,src){return new Promise(resolve=>{const im=new Image();im.onload=()=>{im.onload=im.onerror=null;if(dead)return resolve(false);const good=k.startsWith('portrait-')||im.naturalWidth===1024&&im.naturalHeight===512;if(good){images[k]=im;urls[k]=src}resolve(good)};im.onerror=()=>{im.onload=im.onerror=null;resolve(false)};im.src=src;});}
 function db(){return new Promise((resolve,reject)=>{const r=indexedDB.open('ignarion-professor-preview',1);r.onupgradeneeded=()=>r.result.createObjectStore('assets');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});}
 async function cached(){try{const d=await db();return await new Promise(resolve=>{const t=d.transaction('assets','readonly'),r=t.objectStore('assets').get('pack');r.onsuccess=()=>resolve(r.result);r.onerror=()=>resolve(null);t.oncomplete=t.onabort=()=>d.close()});}catch{return null}}
 async function store(pack){const d=await db();return new Promise((resolve,reject)=>{const t=d.transaction('assets','readwrite');t.objectStore('assets').put(pack,'pack');t.oncomplete=()=>{d.close();resolve()};t.onerror=t.onabort=()=>{d.close();reject(Error('Не вдалося зберегти пакет на пристрої'))}})}
 async function loadPack(a){const pack={};for(const k of keys){if(typeof a[k]!=='string'||!/^data:image\/webp;base64,[A-Za-z0-9+/=]+$/.test(a[k]))throw Error('Відсутній ресурс '+k);pack[k]=a[k]}const results=await Promise.all(keys.map(k=>load(k,pack[k])));if(!results.every(Boolean)||dead)throw Error('Не вдалося перевірити аркуші');ready=true;return pack;}
 async function importPack(file){if(!file||file.size>12e6)throw Error('Непідтримуваний файл');const s=await file.text();const m=s.match(/const ASSETS=(\{[^\r\n]+\});/);const pack=await loadPack(JSON.parse(m?m[1]:s));try{await store(pack)}catch{} }
 const btn=document.createElement('button');btn.textContent='Професор · завантаження…';btn.type='button';btn.disabled=true;host.querySelector('.live-actions').append(btn);
 const input=document.createElement('input');input.type='file';input.accept='.json,.html,application/json,text/html';input.hidden=true;host.append(input);
 function status(){if(dead)return;btn.disabled=loading;btn.textContent=ready?(approaching?'Професор · іде…':'Професор'):loading?'Професор · завантаження…':'Професор · повторити';btn.title=ready?'Поговорити з професором':'Завантажити ресурси професора';}
 async function boot(){if(loading||dead)return;loading=true;status();try{const local=await cached();if(dead)return;if(local)try{await loadPack(local)}catch{}if(!ready&&!dead){const response=await fetch('./professor-pack.json?v=115',{signal:lifetime.signal});if(!response.ok)throw Error('HTTP '+response.status);const data=await response.json();if(dead)return;await loadPack(data);
 // Keep user imports in IndexedDB. The worker owns bundled art while active.
 if(!navigator.serviceWorker?.controller&&!dead)try{await store(data)}catch{}}}catch(e){if(!dead)console.warn('Professor art unavailable',e)}finally{loading=false;status()}}
 input.onchange=async()=>{loading=true;status();try{await importPack(input.files[0]);talk()}catch(e){alert('Не вдалося імпортувати пакет: '+e.message)}finally{loading=false;status();input.value='';}};
 btn.onclick=async()=>{if(ready){if(approaching){route=[];const cb=arrival;arrival=null;cb?.();return}talk();return}await boot();if(!ready&&!dead&&confirm('Не вдалося завантажити професора. Вибрати раніше збережений файл?'))input.click()};
 boot();
 function faceHero(){const h=hero(),dx=(h.x-pos.x)*1672,dy=(h.y-pos.y)*941;if(Math.hypot(dx,dy)>1)dir=dirs[(Math.round(Math.atan2(dx,dy)*4/Math.PI)+8)%8]}
 function animate(k){action=k;elapsed=0;idle=0;}
 function say(k,custom){faceHero();animate(k);if(!panel)return;panel.querySelector('[data-line]').textContent=custom||texts[k];const mood=['hello','nod','praise','clap'].includes(k)?'happy':k==='think'?'thought':['warn','no'].includes(k)?'stern':'neutral';panel.querySelector('img').src=urls['portrait-'+mood];}
 function close(){panel?.remove();panel=null;selected=false;pause=2;opened=false;approaching=false;arrival=null;route=[];action=null;speed=0;status();}
 function nearHero(){const h=hero();if(dist(pos,h)<115)return false;const options=[[0,-82],[70,-48],[-70,-48],[90,0],[-90,0],[0,82]].map(([a,b])=>({x:h.x+a/1672,y:h.y+b/941})).filter(q=>valid(q.x,q.y)).sort((a,b)=>dist(pos,a)-dist(pos,b));for(const q of options){go(q.x,q.y);if(route.length)return true}return false}
 function talk(){if(!ready||dead||approaching||panel)return;onFocus();route=[];action=null;selected=true;if(nearHero()){approaching=true;status();arrival=()=>{approaching=false;status();openPanel()};return}openPanel()}
 function openPanel(){if(dead||!ready||panel)return;onFocus();faceHero();route=[];selected=true;opened=true;panel=document.createElement('section');panel.setAttribute('role','dialog');panel.setAttribute('aria-label','Розмова з професором');panel.style.cssText='position:absolute;z-index:20;left:8px;right:8px;bottom:calc(env(safe-area-inset-bottom,0px) + 10px);max-width:620px;max-height:46%;overflow-y:auto;overscroll-behavior:contain;margin:auto;background:linear-gradient(145deg,#293b30f5,#14241df5);border:1px solid #b5975d;border-radius:14px;padding:14px;color:#f1dfb8;font:clamp(15px,3.8vw,17px)/1.3 Georgia,serif;box-shadow:0 6px 25px #0009;touch-action:pan-y;';panel.innerHTML='<div style="display:flex;gap:12px;align-items:flex-start"><img alt="Альдар Верен" style="width:clamp(62px,15vw,88px);height:clamp(62px,15vw,88px);object-fit:contain;flex:none"><div style="flex:1;min-width:0"><strong style="color:#eac98a">Професор Альдар Верен</strong><p data-line aria-live="polite" style="margin:6px 0"></p></div><button data-close aria-label="Закрити" style="min-width:44px;min-height:44px">✕</button></div><div data-choices style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,190px),1fr));gap:7px;margin-top:8px"></div>';host.append(panel);panel.querySelector('[data-close]').onclick=close;showMenu();if(feedbackPending){const result=feedbackPending;feedbackPending=null;showFeedback(result)}}
 function choices(items){const box=panel?.querySelector('[data-choices]');if(!box)return;box.replaceChildren();for(const [label,fn] of items){const b=document.createElement('button');b.textContent=label;b.style.cssText='padding:9px 10px;min-height:44px;border:1px solid #a68b58;border-radius:8px;background:#354637;color:#f3e1bb;font:inherit;font-size:clamp(15px,3.8vw,18px);white-space:normal;';b.onclick=fn;box.append(b)}panel.scrollTop=0;}
 const lessons=[
 ['Основи зіллєваріння','Зілля реагує на кожну твою дію. Підготуй усі потрібні компоненти до початку варіння, а рецепт перечитай повністю.'],
 ['Температура','Кожен етап має власну температуру. Нагрівай поступово; перегрів може знизити якість, а надто холодна суміш не вступить у потрібну реакцію.'],
 ['Пропорції та порядок','Відмірюй саме ту кількість, яка вказана в рецепті. Додавай компоненти у правильній послідовності: одна й та сама суміш може дати різний результат.'],
 ['Перемішування','Перемішуй плавними повними обертами. Якщо рецепт вимагає руху проти годинникової стрілки, не змінюй напрямок навмання.'],
 ['Витримка й оцінка','Дай суміші настоятися стільки, скільки потрібно. Перевір якість перед розливом і не поспішай: помилки можуть зіпсувати зілля.']
 ];
 const questions=[
 ['Що потрібно зробити перед нагріванням?',['Підготувати компоненти й прочитати рецепт','Нагріти казан до максимуму','Додати все навмання'],0,'Спочатку перевір рецепт і наявність складників.'],
 ['Як діяти, якщо зілля перегрівається?',['Додати зайвий компонент','Зменшити нагрів і дотриматися рецепта','Нагрівати ще сильніше'],1,'Зменш нагрів; перегрів погіршує якість.'],
 ['Що визначає результат реакції?',['Лише колір казана','Лише кількість обертів','Температура, пропорції й порядок'],2,'Усі три умови важливі.'],
 ['Як правильно перемішувати?',['Плавними повними обертами у заданому напрямку','Завжди за годинниковою стрілкою','Якнайшвидше'],0,'Дотримуйся напрямку й темпу рецепта.'],
 ['Коли можна переходити до розливу?',['Відразу після першого складника','Коли виконано потрібні етапи та витримку','Щойно змінився колір'],1,'Заверши всі етапи, включно з витримкою.']
 ];
 function course(action,site='cauldron'){
  walkToCauldron(()=>{close();onLesson(action)},site)
 }
 function showMenu(){
  say('hello','Підійди ближче. Разом простежимо, як одна крапля змінює весь настій.')
  choices([
    ['Почати урок',()=>course('next','board')],
    ['Продовжити',()=>course('resume')],
    ['Повторити показ',()=>course('repeat','desk')],
    ['Тренування',()=>course('practice','desk')],
    ['Розбір роботи',()=>{close();onLesson('review')}],
    ['Іспит',()=>course('exam')],
    ['Усі заняття',()=>{close();onLesson()}],
    ['Основи й опитування',startLesson],
    ['До зустрічі',close]
  ])
 }
 function walkToCauldron(next,site='cauldron'){
  if(!panel)return
  const [a,b,x,y]=({cauldron:[873,667,873,750],board:[1210,525,1184,600],desk:[999,654,1024,742]})[site]
  panel.remove();panel=null;opened=false;action=null;selected=true
  go(a/1672,b/941);onGather(x/1672,y/941)
  approaching=true;status()
  arrival=()=>{approaching=false;status();openPanel();next()}
  if(!route.length){const cb=arrival;arrival=null;cb()}
 }
 function startLesson(){lessonStep=0;questionStep=0;wrongAnswers=0;walkToCauldron(teach)}
 function teach(){const [title,body]=lessons[lessonStep];say(lessonStep===0?'start':'teach','Урок 1 · '+(lessonStep+1)+'/'+lessons.length+' · '+title+'. '+body);choices([[lessonStep<lessons.length-1?'Далі':'Перевірити знання',()=>{if(lessonStep<lessons.length-1){lessonStep++;teach()}else{questionStep=0;wrongAnswers=0;ask()}}],...(lessonStep?[['Попередній розділ',()=>{lessonStep--;teach()}]]:[]),['До меню',showMenu]])}
 function ask(){const q=questions[questionStep];say('think','Запитання '+(questionStep+1)+'/'+questions.length+'. '+q[0]);choices(q[1].map((s,i)=>[s,()=>answer(i===q[2])]))}
 function answer(ok){const q=questions[questionStep];if(!ok){wrongAnswers++;say('warn','Не зовсім. '+q[3]);choices([['Спробувати ще',ask],['Повторити матеріал',()=>{lessonStep=questionStep;teach()}],['До меню',showMenu]]);return}say('nod','Правильно! '+q[3]);choices([[questionStep+1<questions.length?'Наступне запитання':'Завершити теорію',()=>{questionStep++;if(questionStep<questions.length){ask();return}say('praise',wrongAnswers?'Теорію завершено! Ти виправила свої помилки. Тепер застосуємо знання біля казана.':'Відмінно! Усі п’ять відповідей правильні з першої спроби. Переходимо до практики.');choices([['Перейти до казана',()=>{close();onLesson()}],['До меню',showMenu]])}]])}
 function showFeedback(result){
  const score=Math.max(0,Math.min(100,Number(result.score)||0))
  const ok=!result.spoiled&&(result.passed??score>=80)
  const gesture=ok?(score>=95?'clap':'praise'):result.spoiled?'warn':'think'
  say(gesture,'Якість '+score+'%. '+(result.summary||result.mistakes?.join('. ')||'Звірмо запис у книзі.'))
  choices([['Повторити показ',()=>course('repeat','desk')],['Практикум',()=>{close();onLesson()}],['До зустрічі',close]])
 }
 function feedback(result){if(dead)return;feedbackPending=result;if(!ready)return;if(panel){feedbackPending=null;showFeedback(result)}else talk()}
 function tick(dt){if(!ready||dead)return;if(action){elapsed+=dt;if(elapsed>=8/5.5){action=null;idle=0}if(opened)return}if(opened){faceHero();idle+=dt;return;}
 if(route.length){const p=route[0],d=dist(pos,p);speed+= (92-speed)*Math.min(1,dt*7);const step=speed*dt;if(d<.1){route.shift();return}const f=Math.min(1,step/d),nx=pos.x+(p.x-pos.x)*f,ny=pos.y+(p.y-pos.y)*f;const h=hero();if((dist({x:nx,y:ny},h)<44&&dist({x:nx,y:ny},h)<dist(pos,h))||!valid(nx,ny)){route=[];pause=1.5;speed=0;return}const candidate=dirs[(Math.round(Math.atan2((p.x-pos.x)*1672,(p.y-pos.y)*941)*4/Math.PI)+8)%8];if(candidate!==turnCandidate){turnCandidate=candidate;turnTime=0}turnTime+=dt;if(turnTime>.075||walk===0)dir=candidate;Object.assign(pos,{x:nx,y:ny});walk+=Math.min(step,d)/13;if(f===1)route.shift();if(!route.length){pause=2.2;idle=0;speed=0}}
 else{speed=0;if(arrival){const cb=arrival;arrival=null;cb();return}idle+=dt;pause-=dt;if(pause<=0){pi=(pi+1)%patrol.length;const [x,y]=patrol[pi];go(x/1672,y/941);pause=2.4}}}
 function size(bh){return bh*scale(pos.y)*304/240*.96;}
 function draw(ctx,ox,oy,bw,bh){if(!ready||dead)return;const px=ox+pos.x*bw,py=oy+pos.y*bh,h=size(bh),s=h/0.93;ctx.save();ctx.fillStyle='#0006';ctx.beginPath();ctx.ellipse(px,py,h*.16,h*.035,0,0,Math.PI*2);ctx.fill();if(selected){ctx.strokeStyle='#e2c47f';ctx.lineWidth=Math.max(1,bh/700);ctx.beginPath();ctx.ellipse(px,py,h*.20,h*.045,0,0,Math.PI*2);ctx.stroke();}const gesture=action&&dir==='S'&&!route.length,k=gesture?action:((route.length?'walk-':'idle-')+dir),im=images[k]||images['idle-S'],f=gesture?Math.min(7,Math.floor(elapsed*5.5)):route.length?Math.floor(walk)%8:Math.floor(idle*2)%8;if(im)ctx.drawImage(im,(f%4)*256,Math.floor(f/4)*256,256,256,px-s/2,py-s*250/256,s,s);if(selected){ctx.font='bold '+Math.max(11,bh*.015)+'px Georgia';ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='#19241b';ctx.fillStyle='#efd09b';ctx.strokeText('Альдар Верен',px,py-h-5);ctx.fillText('Альдар Верен',px,py-h-5)}ctx.restore();}
 function hit(u,v){return ready&&Math.abs((u-pos.x)*1672)<size(941)*.33&&v<=pos.y+.012&&v>=pos.y-size(941)/941;}
 function blocks(a,b,fromX,fromY){if(!ready)return false;const d=dist({x:a,y:b},pos);return d<44&&d<dist({x:fromX,y:fromY},pos)-.1}
 return {positionPanel(yRatio){
 if(panel){
   const top=yRatio>.56
   panel.style.top=top?'calc(env(safe-area-inset-top,0px) + 10px)':'auto'
   panel.style.bottom=top?'auto':'calc(env(safe-area-inset-bottom,0px) + 10px)'
   panel.style.maxHeight=top?'37%':'46%'
 }
 },get art(){return urls},get ready(){return ready},get conversing(){return opened},get approaching(){return approaching},pos,tick,draw,hit,talk,blocks,close,feedback,dispose(){
 if(dead)return;
 dead=true;ready=false;lifetime.abort();close();
 input.onchange=btn.onclick=null;input.remove();btn.remove();
 for(const key of keys){
   images[key]?.removeAttribute('src');delete images[key];delete urls[key];
 }
 nodes.length=0;
}};
}
