// All inventory and plot changes share the hero's one atomic storage write.
window.GardenStore = (() => {
  const crops = new Set(['alchemy_009','training_flower','alchemy_008','alchemy_010','alchemy_012']);
  function read() {
    return structuredClone(player?.garden || {});
  }
  function stock(id) {
    return player?.inventory.find(e=>e.id===id)?.quantity || 0;
  }
  function save(next,reward) {
    if(!player || !next || !Array.isArray(player.inventory)) return false;
    const prev = player.garden || {};
    const rev = prev.revision ?? 0;
    if((next.revision ?? 0)!==rev || !Number.isSafeInteger(rev)) return false;
    const garden = structuredClone(next);
    garden.revision = rev+1;
    const claims = {...player.gardenClaims};
    const inventory = structuredClone(player.inventory);
    if(reward) {
      const {id,claimId} = reward;
      if(!crops.has(id) || typeof claimId!=='string' || !claimId.length ||
         claimId.length>256 || Object.hasOwn(claims,claimId)) return false;
      const item = inventory.find(e=>e.id===id);
      if(item) {
        if(!Number.isSafeInteger(item.quantity+1) || item.quantity<0)return false;
        item.quantity++;
      } else inventory.push({id,quantity:1});
      Object.defineProperty(claims,claimId,{value:id,enumerable:true});
    }
    const candidate={...player,garden,gardenClaims:claims,inventory,lastSaved:new Date().toISOString()};
    if(!persistHero(candidate)) return false;
    Object.assign(player,candidate);
    next.revision=garden.revision;
    return true;
  }
  return Object.freeze({read,stock,save,now:()=>Date.now()});
})();

// Reserve botany: same atomic save and inventory as the academy.
window.ReserveBotany=(()=>{
 const entries={
 0:['Плющ тягнеться до світла й обплітає галереї.','Під куполом вежі живого плюща.','Живі драбини та арки.',60,'diffuse',35,'vine','#77a360'],
 1:['Прозорі корінці накопичують мінеральне сяйво.','Нижні печери під оранжереєю.','Кореневі замки.',40,'shade',40,'root','#99c6c2'],
 2:['Пелюстки відгукуються на ритм природних механізмів.','Галерея семи дверей.','Ботанічні ключі.',50,'diffuse',35,'flower','#d4ad67'],
 3:['Мімоза згортає листочки від дотику.','Сад кусючих квітів.','Спостереження за реакцією рослин.',50,'diffuse',40,'mimosa','#c9a2c2'],
 4:['Листки плавають, а квітка розкривається у прохолодному сяйві.','Затоплений павільйон.','Дослідження водних екосистем.',90,'diffuse',45,'lily','#b9dbe3'],
 5:['Пружна шапинка відштовхує воду та насіння.','Високий острів грибної долини.','Досліди з пружністю.',70,'shade',35,'mushroom','#d6ac68'],
 6:['Міцні пагони допомагають утримувати противаги.','Механічна ботанічна майстерня.','Живі мости й підйомники.',40,'sun',40,'vine','#c39b58'],
 7:['Морозна троянда блищить під тонким інеєм.','Крижаний сад біля струмка.','Спостереження за зимовим спокоєм.',30,'diffuse',45,'rose','#c8e8ed'],
 8:['Світлоцвіт накопичує м’яке золотаве сяйво.','Місячна галерея світлячків.','Головоломки зі світлом.',60,'shade',40,'glow','#dfd87e'],
 9:['Пухнасті зернятка мандрують повітряними потоками.','Тераса оранжереї вітрів.','Поширення насіння.',30,'sun',35,'dandelion','#e8d9af'],
 11:['Годинникова квітка розкриває пелюстки у передбачуваному ритмі.','Сад рухомих пелюсток.','Дослідження біологічних ритмів.',50,'diffuse',45,'clock','#d9a5bd'],
 16:['Квітка змінює барви разом із сезонами.','Коло чотирьох сезонів.','Дослідження сезонних змін.',60,'diffuse',55,'seasons','#c5b07a'],
 19:['Серце об’єднує воду, світло, повітря і землю.','Центральна галерея Серця оранжереї.','Декоративна рослина відновленої оранжереї.',70,'diffuse',60,'heart','#dfc781']
 };
 const key=id=>'reserve-GH-L'+String(id+1).padStart(2,'0'),seedId=id=>'reserve_seed_'+String(id+1).padStart(2,'0'),sampleId=id=>'reserve_plant_'+String(id+1).padStart(2,'0');
 const lights={sun:'Сонце',diffuse:'Розсіяне світло',shade:'Затінок'};
 function byId(id){const r=entries[id],m=globalThis.GreenhouseEscapeCore?.reserveChapters?.[id];if(!r||!m)return null;const [story,place,use,water,light,duration,shape,color]=r;return {id,name:m[3],chapter:m[0],intro:m[2],story,place,use,water,light,lightName:lights[light],duration,shape,color,seed:seedId(id),sample:sampleId(id)}}
 const list=()=>Object.keys(entries).map(Number).map(byId).filter(Boolean);
 const isFound=(h,id)=>!!h?.greenhouseEscape?.[key(id)]?.completed;
 function register(items){for(const a of list()){items[a.seed]??={name:'Насіння · '+a.name,category:'seed',sellable:false,description:'Рідкісне насіння з ботанічної пригоди.'};items[a.sample]??={name:a.name+' · зразок',category:'botanical',sellable:false,description:a.use}}}
 function add(inv,id,n=1){const row=inv.find(e=>e.id===id);if(row){if(!Number.isSafeInteger(row.quantity)||row.quantity<0||!Number.isSafeInteger(row.quantity+n))throw Error('Invalid stock');row.quantity+=n}else inv.push({id,quantity:n})}
 function awardCandidate(hero,id,record){const a=byId(id);if(!a||!record?.completed||!Array.isArray(hero.inventory))return null;const inventory=structuredClone(hero.inventory),claims={...hero.reserveClaims};let added=0;const claim=k=>{if(!Object.hasOwn(claims,k)){add(inventory,a.seed);claims[k]=a.seed;added++}};claim(key(id));const allowed=new Set(GreenhouseEscapeCore.makeReserve(id).collectibles.map(x=>x.id));for(const s of new Set(record.secretIds||[]))if(allowed.has(s))claim(key(id)+':'+s);return {hero:{...hero,inventory,reserveClaims:claims,greenhouseEscape:{...hero.greenhouseEscape,[key(id)]:record},lastSaved:new Date().toISOString()},added}}
 function commit(next){if(!next||typeof player==='undefined'||!player||typeof persistHero!=='function'||!persistHero(next))return false;Object.assign(player,next);return true}
 function sync(){if(typeof player==='undefined'||!player)return false;let h=player,added=0;for(const a of list())if(isFound(h,a.id)){const r=awardCandidate(h,a.id,h.greenhouseEscape[key(a.id)]);if(r?.added){h=r.hero;added+=r.added}}return !added||commit(h)}
 const stock=(h,id)=>h?.inventory?.find(e=>e.id===id)?.quantity||0;
 function plotCandidate(hero,id,action,value,now=Date.now()){const a=byId(id);if(!a||!isFound(hero,id)||!Array.isArray(hero.inventory))return null;const garden=structuredClone(hero.garden||{}),inventory=structuredClone(hero.inventory),rev=garden.revision??0;if(!Number.isSafeInteger(rev))return null;garden.reservePlots??={};let p=garden.reservePlots[id]||{stage:'empty',water:0,light:'diffuse'};
  if(action==='plant'){if(p.stage!=='empty'||stock(hero,a.seed)<1)return null;const i=inventory.findIndex(e=>e.id===a.seed);if(--inventory[i].quantity===0)inventory.splice(i,1);p={stage:'planted',water:0,light:p.light}}
  else if(action==='water'||action==='drain'){if(p.stage!=='planted')return null;p.water=Math.max(0,Math.min(100,p.water+(action==='water'?10:-10)))}
  else if(action==='light'){if(!Object.hasOwn(lights,value)||p.stage==='growing')return null;p.light=value}
  else if(action==='grow'){if(p.stage!=='planted'||p.water!==a.water||p.light!==a.light)return null;p.stage='growing';p.readyAt=now+a.duration*1000}
  else if(action==='harvest'){if(p.stage!=='growing'||!Number.isFinite(p.readyAt)||now<p.readyAt)return null;add(inventory,a.sample);add(inventory,a.seed);garden.reserveHarvested??={};garden.reserveHarvested[id]=(garden.reserveHarvested[id]||0)+1;p={stage:'empty',water:0,light:p.light}}
  else return null;garden.reservePlots[id]=p;garden.revision=rev+1;return {...hero,garden,inventory,lastSaved:new Date().toISOString()}}
 function illustration(a){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 220 170');svg.setAttribute('role','img');svg.setAttribute('aria-label','Ботанічна схема · '+a.name);svg.style.cssText='width:100%;max-width:260px;max-height:180px;display:block;margin:auto';
 const leaves='<path d="M110 145Q105 88 110 43" stroke="#69844a" stroke-width="5" fill="none"/><g fill="#7b9b61" stroke="#506c3d"><path d="M108 107Q62 71 64 112Q86 130 108 107"/><path d="M112 87Q160 48 160 91Q132 110 112 87"/></g>';
 const petals=(n,rx,ry)=>Array.from({length:n},(_,i)=>'<ellipse cy="-23" rx="'+rx+'" ry="'+ry+'" transform="rotate('+(i*360/n)+')" fill="'+(a.shape==='seasons'?['#a3bc83','#f1c985','#b67c53','#b6dce5'][Math.floor(i/2)]:a.color)+'" stroke="#8c7855"/>').join('');
 let shape=leaves+'<g transform="translate(110 48)">'+petals(a.shape==='clock'?12:8,a.shape==='clock'?8:12,25)+'<circle r="12" fill="#dfb96a" stroke="#9e7d47"/></g>';
 if(a.shape==='vine')shape='<path d="M68 145Q42 105 93 86T137 28Q170 12 171 55Q157 75 140 52" stroke="'+a.color+'" stroke-width="6" fill="none"/>'+Array.from({length:6},(_,i)=>'<path d="M0 0Q-25 -29 -43 -6Q-26 14 0 0" fill="#86a466" stroke="#537145" transform="translate('+(75+i*15)+' '+(126-i*17)+') rotate('+(i%2?175:15)+')"/>').join('');
 if(a.shape==='root')shape='<g stroke="#8bc3c4" stroke-width="5" fill="none"><path d="M110 45Q108 84 78 145M110 70Q145 103 151 151M106 87L106 150M92 106L57 125"/></g><g fill="'+a.color+'" stroke="#709f9c"><path d="M102 39L117 8L129 43L112 78Z"/><path d="M69 121L80 96L87 130L77 151Z"/></g>';
 if(a.shape==='mushroom')shape='<path d="M97 146Q91 116 101 79H124Q138 117 126 146Z" fill="#e1c4a0" stroke="#a27e56"/><path d="M35 88Q46 21 110 18Q175 21 185 88Q110 111 35 88" fill="'+a.color+'" stroke="#8b6a44" stroke-width="2"/><g fill="#f3e5b7"><ellipse cx="73" cy="61" rx="12" ry="7"/><ellipse cx="122" cy="39" rx="13" ry="6"/><ellipse cx="151" cy="72" rx="9" ry="5"/></g>';
 if(a.shape==='lily')shape='<ellipse cx="109" cy="131" rx="85" ry="19" fill="#8dbbab"/><path d="M51 127Q70 81 126 112L110 132Q163 111 186 134Q111 163 51 127Z" fill="#76a367" stroke="#527747"/><g transform="translate(111 94)">'+petals(8,10,26)+'<circle r="13" fill="#e8c674"/></g>';
 if(a.shape==='dandelion')shape=leaves+'<g transform="translate(110 45)" stroke="#d4caa2" stroke-width="1.6">'+Array.from({length:16},(_,i)=>'<path d="M0 0L0 -29M-6 -25L0 -29L6 -25" transform="rotate('+(i*22.5)+')"/>').join('')+'<circle r="8" fill="#b9a065"/></g>';
 if(a.shape==='mimosa')shape=leaves+'<g fill="'+a.color+'" stroke="#9e7194"><circle cx="81" cy="55" r="14"/><circle cx="110" cy="45" r="14"/><circle cx="139" cy="55" r="14"/></g>';
 svg.innerHTML='<rect x="3" y="3" width="214" height="164" rx="12" fill="#f3e7c9" stroke="#bca578"/><path d="M20 150H200" stroke="#cdb990" stroke-dasharray="3 5"/>'+shape;return svg}
 function open({id,onClose}={}){
 if(typeof player==='undefined'||!player)return;sync();const old=document.querySelector('#reserve-nursery');if(old?.open)return old;
 const d=document.createElement('dialog');d.id='reserve-nursery';d.style.cssText='width:min(94vw,560px);max-height:88dvh;overflow:auto;box-sizing:border-box;border:1px solid #c9ab73;border-radius:20px;padding:16px;background:#233b30;color:#f5e8c8;font:15px Georgia,serif';document.body.append(d);
 let selected=list().some(a=>a.id===id&&isFound(player,id))?id:list().find(a=>isFound(player,a.id))?.id,tool=null,message='',timer;
 const make=(tag,txt,host=d)=>{const e=document.createElement(tag);if(txt!=null)e.textContent=txt;host.append(e);return e};
 const btn=(txt,fn,host=d)=>{const b=make('button',txt,host);b.type='button';b.style.cssText='min-height:44px;border:1px solid #c6ad7c;border-radius:10px;padding:8px 12px;margin:3px;background:#48604b;color:#fff4d8;font:inherit;touch-action:manipulation';b.onclick=fn;return b};
 function change(action,value){const next=plotCandidate(player,selected,action,value);message=next&&commit(next)?action==='harvest'?'Зібрано зразок і нове насіння!':'Збережено.':'Перевір умови вирощування або збереження.';tool=null;render()}
 function render(){const scroll=d.scrollTop;d.replaceChildren();const top=make('div');top.style.cssText='display:flex;align-items:center;justify-content:space-between;gap:8px';make('h2','Розсадник рідкісних рослин',top);btn('✕',()=>d.close(),top);const unlocked=list().filter(a=>isFound(player,a.id));if(!unlocked.length){make('p','Спершу заверши ботанічну секцію й принеси насіння.');return}
 const picker=make('select');picker.style.cssText='width:100%;min-height:44px;background:#f1e4c4;color:#34452f;border-radius:8px;padding:8px;font:inherit';for(const a of unlocked){const o=make('option',a.name,picker);o.value=String(a.id)}picker.value=String(selected);picker.onchange=()=>{selected=Number(picker.value);tool=null;message='';render()};
 const a=byId(selected),p=player.garden?.reservePlots?.[selected]||{stage:'empty',water:0,light:'diffuse'},ready=p.stage==='growing'&&Date.now()>=p.readyAt;
 make('p',a.story+' Потрібна вологість '+a.water+'%, '+a.lightName.toLowerCase()+'.');make('p','Насіння: '+stock(player,a.seed)+' · Зібрано: '+(player.garden?.reserveHarvested?.[selected]||0));
 const pot=make('button');pot.type='button';pot.dataset.pot='1';pot.style.cssText='display:block;width:100%;border:1px solid #c6ad7c;border-radius:15px;background:#e8d6ac;padding:8px;touch-action:none;color:#40513b;min-height:160px';
 if(ready)pot.append(illustration(a));else{const im=make('img',null,pot);im.src=p.stage==='empty'?'./gh2/seed.webp':'./gh2/shoot.webp';im.alt=p.stage==='empty'?'Посівний горщик':'Паросток';im.style.cssText='height:125px;max-width:100%;object-fit:contain;display:block;margin:auto'}
 make('strong',p.stage==='empty'?'Посівний горщик':ready?'Рослина дозріла':p.stage==='growing'?'Рослина росте':'Насінина в землі',pot);pot.onclick=()=>{if(tool){const t=tool;tool=null;change(t)}};
 const row=make('div');row.style.cssText='display:flex;flex-wrap:wrap;gap:4px;justify-content:center;margin:10px 0';
 function choose(t,label,disabled){const b=btn(label,()=>{tool=t;message='Торкнися горщика або перетягни інструмент.';render()},row);b.disabled=disabled;b.dataset.tool=t;b.setAttribute('aria-pressed',String(tool===t));b.style.touchAction='none';b.style.opacity=disabled?'.45':'1';if(tool===t)b.style.background='#9a7946';b.onpointerdown=()=>{if(!b.disabled)tool=t}}
 choose('plant','Насінина',p.stage!=='empty'||stock(player,a.seed)<1);choose('water','Лійка',p.stage!=='planted');choose('drain','Дренаж',p.stage!=='planted');make('p','Вологість: '+p.water+' / '+a.water+'%');
 const lr=make('div');for(const [v,label] of Object.entries(lights)){const b=btn((p.light===v?'✓ ':'')+label,()=>change('light',v),lr);b.disabled=p.stage==='growing'}
 if(p.stage==='planted'){const b=btn('Пророщувати',()=>change('grow'));b.disabled=p.water!==a.water||p.light!==a.light}
 if(p.stage==='growing'){const clock=make('p',ready?'Готово до збору.':'До дозрівання: '+Math.ceil((p.readyAt-Date.now())/1000)+' с');clock.dataset.growthClock='1';if(ready){clock.dataset.ready='1';btn('Зібрати зразок і насіння',()=>change('harvest'))}}
 if(message)make('p',message);d.scrollTop=scroll}
 d.addEventListener('pointerup',e=>{if(tool&&document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-pot]')){const t=tool;tool=null;change(t)}});
 d.addEventListener('close',()=>{clearInterval(timer);d.remove();onClose?.()},{once:true});render();d.showModal();timer=setInterval(()=>{const p=player.garden?.reservePlots?.[selected],clock=d.querySelector('[data-growth-clock]');if(!clock||p?.stage!=='growing')return;const remaining=Math.ceil((p.readyAt-Date.now())/1000);if(remaining<=0){if(!clock.dataset.ready)render()}else clock.textContent='До дозрівання: '+remaining+' с'},1000);return d}
 return Object.freeze({list,byId,key,seedId,sampleId,isFound,register,awardCandidate,plotCandidate,sync,illustration,open});
})();