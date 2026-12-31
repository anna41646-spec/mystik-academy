
"use strict";

const SAVE_KEY = "mystic_academy_save_v1";
const SETTINGS_KEY = "mystic_academy_settings_v1";

let player = null;
let settings = { ...GAME_DATA.settings };
let previousScreen = "main-menu";

const $ = id => document.getElementById(id);

function readStorage(key) {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    alert("Не вдалося зберегти дані.");
    return false;
  }
}

function showScreen(id) {
  document.querySelectorAll(".screen")
    .forEach(screen => {
      screen.classList.remove("active");
    });

  $(id).classList.add("active");
}

// Reject stale saves from an older tab. Legacy profiles start at revision zero.
let lastSnapshot=null;
let newGameSnapshot;
const previousKey=SAVE_KEY+'_previous';
function inspectSave(key=SAVE_KEY){
  let raw;
  try { raw=localStorage.getItem(key); }
  catch { return {error:'Браузер заблокував доступ до збережень. Відкрий гру у звичайній вкладці браузера, де ти грала раніше.'}; }
  if(raw===null)return {raw};
  try {
    const data=JSON.parse(raw);
    if(data&&typeof data.name==='string')return {raw,data};
  }catch{}
  return {raw,error:'Не вдалося прочитати збереження. Його не перезаписано. Не очищай дані браузера.'};
}
function menuNotice(text){
  const el=$('save-status');
  el.textContent=text;
  el.hidden=!text;
}
function persistHero(candidate){
  try{
    if(localStorage.getItem(SAVE_KEY)!==lastSnapshot) {
      const el=$('save-conflict')||document.createElement('div')
      el.id='save-conflict'
      el.style.cssText='position:fixed;top:8%;left:10%;width:80%;background:#54280f;padding:12px;color:#fff;z-index:2147483647'
      el.textContent='Інше вікно змінило збереження. Відкрий гру знову, щоб продовжити.'
      document.body.append(el)
      return false
    }
    const serialized=JSON.stringify(candidate)
    localStorage.setItem(SAVE_KEY,serialized)
    // A backup failure must never prevent the primary save.
    if(lastSnapshot!==null&&lastSnapshot!==serialized){
      try{localStorage.setItem(previousKey,lastSnapshot)}catch{}
    }
    lastSnapshot=serialized
    return true
  }catch{alert('Не вдалося записати прогрес. Перевір вільне місце й повтори дію.');return false}
}

function saveGame() {
  if (!player) return false;

  player.lastSaved = new Date().toISOString();

  return persistHero(player);
}

function loadGame() {
  const state=inspectSave();
  let saved=state.data;
  if(!saved){
    const backup=inspectSave(previousKey);
    if(state.raw!==undefined&&backup.data){
      if(!confirm('Відновити попереднє збереження «'+backup.data.name+'»?'))return false;
      try{
        if(localStorage.getItem(SAVE_KEY)!==state.raw)throw Error();
        if(state.raw!==null)localStorage.setItem(SAVE_KEY+'_unreadable',state.raw);
        localStorage.setItem(SAVE_KEY,backup.raw);
      }catch{menuNotice('Не вдалося безпечно відновити гру. Перевір вільне місце й повтори спробу.');return false}
      saved=backup.data;state.raw=backup.raw;
    }else{
      menuNotice(state.error||backup.error||'У цьому браузері немає збереження. Відкрий гру там, де грала раніше — у тому самому браузері або через іконку на початковому екрані.');
      return false;
    }
  }
  lastSnapshot=state.raw;
  player={...structuredClone(GAME_DATA.startingPlayer),...saved};
  return true;
}

const MONTHS = ["березня", "квітня", "травня", "червня", "липня", "серпня", "вересня", "жовтня", "листопада", "грудня", "січня", "лютого"];
const SEASONS = ["Весна", "Літо", "Осінь", "Зима"];
function calendarText() {
  const day = Math.floor(player.gameMinutes / 1440);
  const month = Math.floor((day % 84) / 7);
  const minute = player.gameMinutes % 1440;
  return `${SEASONS[Math.floor(month / 3)]} · ${day % 7 + 1} ${MONTHS[month]} · Рік ${Math.floor(day / 84) + 1} · ${String(Math.floor(minute / 60)).padStart(2,"0")}:${String(minute % 60).padStart(2,"0")}`;
}
function advanceTime(minutes) {
  if (!player || !Number.isSafeInteger(minutes) || minutes <= 0) return;
  const before = Math.floor(player.gameMinutes / 1440);
  player.gameMinutes += minutes;
  const days = Math.floor(player.gameMinutes / 1440) - before;
  if (!player.agingPaused || player.age < 18) {
    player.ageDays += days;
    player.age += Math.floor(player.ageDays / 84);
    player.ageDays %= 84;
  }
  updateHeader();
  saveGame();
}
function nextMorning() {
  advanceTime(1440 - player.gameMinutes % 1440 + 480);
}

// Keep the earned balance numeric in every save, even during unlimited testing.
function unlimitedAurins() {
  return settings.unlimitedAurins !== false;
}

function aurinBalance(cost = 0) {
  return unlimitedAurins() ? "∞" : player.coins - cost;
}

function canAffordAurins(cost) {
  return Number.isFinite(cost) && cost >= 0 &&
    (unlimitedAurins() || (Number.isFinite(player.coins) && player.coins >= cost));
}

function spendAurins(cost) {
  if (!canAffordAurins(cost)) return false;
  if (!unlimitedAurins()) player.coins -= cost;
  return true;
}

function updateHeader() {
  if (!player) return;

  $("player-name").textContent = player.name + " · " + player.age + " р.";
  $("game-calendar").textContent = calendarText();

  $("player-level").textContent =
    "Рівень " + player.level;

  const required = getRequiredXP(player.level);

  $("xp-progress").max = required || 1;

  $("xp-progress").value =
    required ? player.xp : 1;

  $("xp-text").textContent = required
    ? `${player.xp} / ${required} XP`
    : "Максимальний рівень";

  $("coins").textContent = aurinBalance();
  $("crystals").textContent = player.crystals;
}

function addXP(amount, deferSave=false) {
  if (!player || !Number.isFinite(amount)) return;

  if (amount <= 0) return;

  if (player.level >= GAME_DATA.maxLevel) return;

  player.xp += Math.floor(amount);

  let leveledUp = false;

  while (player.level < GAME_DATA.maxLevel) {

    const required = getRequiredXP(player.level);

    if (required <= 0 || player.xp < required) {
      break;
    }

    player.xp -= required;
    player.level++;
    leveledUp = true;
  }

  if (player.level >= GAME_DATA.maxLevel) {
    player.xp = 0;
  }

  if(deferSave)return leveledUp;
  updateHeader();
  saveGame();

  if (leveledUp) {
    alert(
      "Вітаємо! Новий рівень: " + player.level
    );
  }
}

function addCoins(amount) {
  if (!player || !Number.isFinite(amount)) return;

  player.coins = Math.max(
    0,
    player.coins + Math.floor(amount)
  );

  updateHeader();
  saveGame();
}

function createPlayer() {
  const state=inspectSave();
  if(state.error||newGameSnapshot===undefined||state.raw!==newGameSnapshot){
    alert(state.error||'Збереження змінилося. Повернися в меню та натисни «Продовжити».');
    return;
  }
  const name = $("hero-name").value.trim();

  if (!name) {
    alert("Введи ім'я персонажа.");
    return;
  }

  const candidate = {
    ...JSON.parse(
      JSON.stringify(GAME_DATA.startingPlayer)
    ),
    name,
    gender: $("hero-gender").value,
    createdAt: new Date().toISOString()
  };

  candidate.lastSaved=candidate.createdAt;
  const previous=lastSnapshot;
  lastSnapshot=newGameSnapshot;
  if(!persistHero(candidate)){lastSnapshot=previous;return}
  newGameSnapshot=undefined;
  player=candidate;
  updateHeader();
  showScreen("game-screen");
  renderIntroduction();
}

function clearContent(title) {
  $("game-screen").classList.remove("campus-full", "library-full");
  $("location-title").textContent = title;

  const content = $("location-content");
  content.replaceChildren();
  window.scrollTo(0,0);

  return content;
}

function addText(parent, text, tag = "p") {
  const element = document.createElement(tag);
  element.textContent = text;
  parent.appendChild(element);
  return element;
}

function addButton(parent, text, action, disabled = false) {
  const button = document.createElement("button");

  button.textContent = text;
  button.disabled = disabled;
  button.style.margin = "5px";

  button.addEventListener("click", action);

  parent.appendChild(button);

  return button;
}

function completeQuest(id) {

  if (player.completedQuests.includes(id)) {
    return false;
  }

  const quest = GAME_DATA.quests.find(
    q => q.id === id
  );

  if (!quest) return false;

  player.completedQuests.push(id);

  addCoins(quest.coinReward);
  addXP(quest.xpReward);

  saveGame();

  return true;
}

function renderIntroduction() {

  const content = clearContent("Поклик Ефіру");

  addText(
    content,
    "Твоя історія починається з загадкового " +
    "кришталевого компаса."
  );

  addText(
    content,
    "Його стрілка вказує на стародавню академію, " +
    "де навчають мистецтва магії."
  );

  addButton(content, "Дослідити компас", () => {

    completeQuest("first_compass");

    renderGuardian();
  });
}

function renderGuardian() {

  const content = clearContent(
    "Астральний хранитель"
  );

  addText(
    content,
    `Вітаю тебе, ${player.name}.`
  );

  addText(
    content,
    "Ефір привів тебе до нашої академії. " +
    "Попереду навчання, пригоди та великі відкриття."
  );

  addButton(content, "Увійти до академії", () => {

    completeQuest("academy_arrival");

    renderFaculties();
  });
}

function renderFaculties() {

  const content = clearContent("П'ять факультетів");

  addText(
    content,
    "Обери факультет, який найбільше тобі подобається."
  );

  GAME_DATA.faculties.forEach(faculty => {

    const card = document.createElement("div");

    card.style.background = faculty.color;
    card.style.border = "1px solid #C7A76C";
    card.style.borderRadius = "10px";
    card.style.padding = "15px";
    card.style.margin = "12px 0";

    addText(card, faculty.name, "h3");

    addText(card, faculty.symbol);

    addText(card, faculty.motto);

    addText(
      card,
      "Наставник: " + faculty.mentor
    );

    addButton(
      card,
      "Обрати " + faculty.name,
      () => {

        const confirmed = confirm(
          "Обрати факультет " + faculty.name + "?"
        );

        if (!confirmed) return;

        player.faculty = faculty.id;

        completeQuest("faculty_selection");

        saveGame();

        renderLocation("academy");
      }
    );

    content.appendChild(card);
  });
}

function renderMap() {

  const content = clearContent("Карта світу");

  GAME_DATA.continents.forEach(continent => {

    const unlocked =
      player.unlockedContinents.includes(
        continent.id
      );

    addButton(
      content,
      unlocked
        ? continent.name
        : `${continent.name} · рівень ${continent.level}`,
      () => {

        if (continent.id === "aurelion") {
          renderAurelion();
        } else {
          alert("Цей материк ще розробляється.");
        }

      },
      !unlocked
    );
  });
}

// Campus navigation and contextual objects (v0.3).
const CAMPUS = [
 ['books_tower','Вежа живих книг',1,1,1,'📚'], ['teaching','Навчальне крило',1,2,1,'📖'], ['museum','Музей магії',2,3,1,'🏺'], ['astral','Астральна вежа',7,4,1,'✦'],
 ['healer','Цілительське крило',1,1,2,'✚'], ['library','Бібліотека',1,2,2,'📚'], ['academy','Головний зал',1,3,2,'🏰'], ['dormitory','Гуртожиток',1,4,2,'🛏'],
 ['ether','Вежа Ефіру',1,1,3,'◆'], ['dining','Їдальня',1,2,3,'🍽'], ['shop','Крамниця академії',1,3,3,'🛍'], ['rector','Вежа ректора',1,4,3,'♜'],
 ['greenhouse','Оранжерея',2,1,4,'🌿'], ['arena','Магічна арена',3,2,4,'⚔'], ['workshop','Магічна майстерня',3,3,4,'⚒'], ['creatures','Центр магічних істот',5,4,4,'🐉'],
 ['garden','Сад стихій',6,1,5,'🌳'], ['alchemy','Алхімічна лабораторія',4,2,5,'⚗'], ['dungeon','Підземелля',10,3,5,'🗝'], ['portals','Зала порталів',15,4,5,'◉']
];
CAMPUS.push(['flying_field','Поле польотів',1]);
CAMPUS.push(['elements','Кабінет магії стихій',1]);
if(!GAME_DATA.locations.some(l=>l.id==='potions')) GAME_DATA.locations.push({id:'potions',name:'Кабінет зіллєваріння',level:1});
for (const [id,name,level] of CAMPUS) {
 if (!GAME_DATA.locations.some(l=>l.id===id)) GAME_DATA.locations.push({id,name,level});
}

/* Aurelion approved campus map, stored separately from player progress. */
let aurelionArt;
let aurelionArtPromise;
function openAurelionArtDB(){
  return new Promise((resolve,reject)=>{
    const req=indexedDB.open('ignarion-campus-art',1);
    req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains('art'))req.result.createObjectStore('art');};
    req.onsuccess=()=>resolve(req.result);
    req.onerror=()=>reject(req.error);
    req.onblocked=()=>reject(new Error('Campus storage is blocked'));
  });
}
async function readAurelionArt(){
  const db=await openAurelionArtDB();
  try{return await new Promise((resolve,reject)=>{
    const req=db.transaction('art','readonly').objectStore('art').get('aurelion');
    req.onsuccess=()=>resolve(req.result instanceof Blob?req.result:null);
    req.onerror=()=>reject(req.error);
  });}finally{db.close();}
}
async function storeAurelionArt(blob){
  const db=await openAurelionArtDB();
  try{await new Promise((resolve,reject)=>{
    const tx=db.transaction('art','readwrite');
    tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||new Error('Campus storage aborted'));
    tx.objectStore('art').put(blob,'aurelion');
  });}finally{db.close();}
}
async function validateAurelionArt(file){
  if(!file||file.size>10*1024*1024)throw Error('Обери затверджений файл campus-aurelion.png.');
  if(globalThis.crypto?.subtle){
    const bytes=await crypto.subtle.digest('SHA-256',await file.arrayBuffer());
    const hash=Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');
    if(hash!=='ddc41e5f34876d70f3149c7522ff61d5b041198c0625b160de4548624c7b826d')throw Error('Обери оригінальний файл campus-aurelion.png без змін.');
  }
  const url=URL.createObjectURL(file);
  try{await new Promise((resolve,reject)=>{
    const probe=new Image();probe.onload=()=>probe.naturalWidth===1671&&probe.naturalHeight===941?resolve():reject(Error('Невірний розмір карти.'));
    probe.onerror=()=>reject(Error('Не вдалося відкрити PNG.'));probe.src=url;
  });}finally{URL.revokeObjectURL(url);}
}
const AURELION_ZONES=[
 ['Головний корпус',[[44,33],[44,23],[45,22],[45.4,17],[46.3,25],[48,25],[49.2,21],[50,15],[50.7,12],[51.6,20],[52.7,18],[53.5,12],[54.8,.7],[55.7,13],[57.5,13],[59.8,13],[61.3,6],[62.5,3],[63.2,10],[64.1,14],[64.7,20],[66.5,21],[67.2,17],[68.2,19],[69.5,25],[70,14],[71.5,21],[73.5,18],[73.5,32],[68.5,34],[59,34.5],[52,34.5],[47,34]],['academy','teaching','potions','library','books_tower','museum','healer','ether','dining','shop','rector','workshop','dungeon','portals']],
 ['Обсерваторія',[[81,20],[81.3,14],[82,11],[83.5,9.5],[84.3,8.5],[85,9.5],[86.6,10.6],[87.4,13],[88,20],[85.6,20.7],[82,20.5]],['astral']],
 ['Оранжерея',[[22,45],[22.1,35.8],[23.4,33.9],[25,32.6],[28,31.5],[29.1,29],[30.3,27.7],[31,26.2],[32.1,28.6],[33.5,30.6],[35.6,31.9],[37.6,33.6],[38.8,36.5],[38.8,44.5],[36.2,46],[26,47],[23,46]],['greenhouse']],
 ['Арена',[[85,43.5],[85.4,39.4],[87,38.2],[89,37.6],[92,37.7],[95,38.4],[97.5,39.9],[98,43],[97.5,45.6],[95,47.1],[90,47.8],[87,46.6]],['arena']],
 ['Поле польотів',[[59,47],[62,43],[69,40],[78,40],[83,41],[84,46],[92,49],[92.5,51],[85,55.7],[77,56],[68,53],[60,50]],['flying_field']],
 ['Корпус алхімії та зілля',[[6.2,58],[6.2,52.4],[7,49.5],[9.8,47],[12.3,46],[12.6,42],[13.2,40],[13.8,42],[13.9,46],[15.2,45.5],[15.3,44],[16.1,44],[16.2,48],[18.4,48],[19.9,51],[19.8,57],[16.7,59],[10.5,60]],['alchemy','potions']],
 ['Гуртожиток',[[5,83.8],[5.3,78.5],[8.2,75],[8.8,71],[9.6,70.6],[10,74],[12,73],[13.3,70],[15.7,70.2],[16.9,69.2],[18.4,69.2],[19,73],[20.2,71.8],[22,73],[23,72],[24.4,72],[25,71],[27,71],[28,69],[29,68.3],[29.5,71],[31.4,73.2],[31.5,80.8],[29,83],[22,85.5],[13.2,88],[8,87.6]],['dormitory']],
 ['Магічні істоти',[[69.5,71.5],[70,66.5],[73,64.2],[76.1,62.2],[80.3,61.6],[82.4,61.7],[85.5,64.2],[88.3,65],[91.7,65.6],[94.8,68.6],[95.4,71],[94.5,74.9],[89,75.2],[82,74.8],[74,73.8]],['creatures']],
 ['Магічний ліс',[[85.5,89],[86.8,83],[89,79.8],[92,78.8],[95,81],[96.7,85],[97,92],[94.5,94],[89,93]],['forest']],
 ['Центральна площа',[[36.8,54.2],[39.8,52],[43.5,50.7],[44,46.5],[46.5,44],[48.5,46],[48.8,50.4],[52.3,52],[55.3,55],[54.3,58],[50,59.6],[43,59.8],[38.2,57.6]],['garden']]
];

function renderCampus() {
 const content=clearContent('Територія Ignarion Magic Academy');
 $('game-screen').classList.add('campus-full');
 const scroll=document.createElement('div');scroll.className='campus-scroll';
 const map=document.createElement('div');map.className='illustrated-campus';
 const usingNewArt=aurelionArt instanceof Blob;
 const img=document.createElement('img');
 const artURL=usingNewArt?URL.createObjectURL(aurelionArt):null;
 img.src=artURL||'./campus-v05.jpg';img.alt='Карта академії';map.appendChild(img);
 if(usingNewArt){img.style.filter='none';img.addEventListener('load',()=>URL.revokeObjectURL(artURL),{once:true});img.addEventListener('error',()=>{URL.revokeObjectURL(artURL);aurelionArt=null;if(scroll.isConnected)renderCampus();},{once:true});}
 const panel=document.createElement('div');panel.className='campus-selection';panel.setAttribute('aria-live','polite');
 const shapes=usingNewArt?AURELION_ZONES:[
 ['Головний корпус',[[41.0,31.08],[41.6,17.05],[43.1,7.64],[44.5,17.76],[45.9,19.89],[47.2,15.45],[48.3,8.35],[49.5,17.94],[50.7,13.32],[51.9,8.7],[53.5,0.53],[54.9,10.3],[56.2,14.39],[57.8,12.26],[59.0,7.28],[60.8,1.24],[62.6,12.26],[64.1,17.41],[65.5,19.89],[67.4,19.54],[68.9,9.95],[70.6,16.87],[71.6,19.89],[71.6,32.33],[67.9,34.99],[57.2,35.52],[48.2,33.75]],['academy','teaching','potions','library','books_tower','museum','healer','ether','dining','shop','rector','workshop','dungeon','portals']],
 ['Обсерваторія',[[79.8,20.0],[80.0,13.7],[81.0,10.5],[83.2,8.9],[83.7,7.6],[85.0,7.6],[85.8,9.0],[86.6,10.8],[88.3,9.2],[88.9,10.0],[88.1,12.0],[86.7,13.8],[87.6,15.2],[87.7,20.0],[85.0,20.7],[81.0,20.4]],['astral']],
 ['Оранжерея',[[19.0,41.74],[19.1,35.17],[20.4,31.62],[23.1,29.13],[26.3,27.71],[26.5,24.69],[28.1,22.38],[29.8,24.69],[30.5,27.71],[33.5,29.66],[35.5,32.68],[36.5,36.06],[36.2,42.63],[33.0,44.58],[24.5,43.69]],['greenhouse']],
 ['Арена',[[79.4,36.5],[80.4,34.8],[82.4,33.5],[85.2,32.5],[89.0,32.2],[92.5,32.8],[95.4,34.2],[97.1,36.4],[97.3,39.2],[97.1,43.8],[95.5,46.1],[92.4,47.5],[88.4,48.1],[84.5,47.4],[81.4,45.9],[79.6,43.5]],['arena']],
 ['Поле польотів',[[55,46],[67,42],[78,45],[91,51],[84,56],[68,55]],['flying_field']],
 ['Алхімія',[[1.2,55.06],[1.7,48.31],[4.3,45.12],[4.9,39.43],[6.3,39.08],[6.8,44.05],[7.9,42.81],[8.2,37.48],[9.6,37.3],[10.0,42.98],[12.5,41.92],[14.8,44.76],[16.8,43.87],[19.2,47.25],[19.7,54.17],[17.6,57.55],[10.0,58.97],[4.0,57.37]],['alchemy']],
 ['Гуртожиток',[[0.5,78.15],[2.4,72.65],[4.2,71.23],[4.6,67.14],[6.0,66.79],[6.6,70.52],[8.5,69.27],[9.1,64.3],[10.5,64.12],[11.2,68.56],[12.3,67.32],[12.4,62.88],[13.8,62.7],[14.5,67.67],[16.3,69.98],[17.9,68.92],[18.1,64.83],[19.6,64.83],[20.2,68.92],[22.0,69.8],[22.7,66.43],[24.0,66.43],[24.6,69.8],[26.4,68.92],[28.2,73.53],[28.2,83.66],[24.0,85.97],[14.9,89.88],[6.2,90.05],[0.9,85.26]],['dormitory']],
 ['Магічні істоти',[[68.1,71.76],[68.4,64.83],[71.2,61.99],[74.6,61.81],[77.9,59.33],[80.9,59.86],[83.4,62.52],[86.9,63.23],[89.6,62.17],[92.5,63.94],[95.9,67.67],[95.9,72.47],[91.8,74.25],[81.1,74.6],[72.6,73.53]],['creatures']],
 ['Магічний ліс',[[80,88],[83,79],[88,75],[94,78],[98,85],[98,96],[84,96]],['forest']],
 ['Центральна площа',[[35,54],[40,50],[42,43],[49,43],[51,51],[55,54],[51,59],[39,59]],['garden']]
 ];
 const ns='http://www.w3.org/2000/svg';const overlay=document.createElementNS(ns,'svg');overlay.setAttribute('viewBox','0 0 100 100');overlay.setAttribute('preserveAspectRatio','none');overlay.classList.add('campus-zones');map.appendChild(overlay);
 let selected=null;
 const glow=document.createElementNS(ns,'g');glow.setAttribute('pointer-events','none');overlay.appendChild(glow);
 function sunGlow(coords){
   glow.replaceChildren();
   const pts=coords.map(p=>p.join(',')).join(' ');
   const defs=document.createElementNS(ns,'defs');
   defs.innerHTML=`<filter id="sun-soft" x="-100%" y="-100%" width="300%" height="300%" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="0.85 1.4"/></filter><filter id="sun-core" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="0.24 0.42"/></filter><mask id="sun-outside" maskUnits="userSpaceOnUse" x="-20" y="-20" width="140" height="140"><rect x="-20" y="-20" width="140" height="140" fill="white"/><polygon points="${pts}" fill="black"/></mask>`;
   glow.appendChild(defs);
   const halo=document.createElementNS(ns,'g');halo.setAttribute('mask','url(#sun-outside)');halo.setAttribute('opacity','.93');
   for(const [color,width,filter] of [['#ffd37b',3.2,'sun-soft'],['#fff5cf',1.25,'sun-core']]){const p=document.createElementNS(ns,'polygon');p.setAttribute('points',pts);p.setAttribute('fill','none');p.setAttribute('stroke',color);p.setAttribute('stroke-width',width);p.setAttribute('stroke-linejoin','round');p.setAttribute('filter',`url(#${filter})`);halo.appendChild(p);}
   const rays=document.createElementNS(ns,'g');rays.setAttribute('filter','url(#sun-core)');
   const cx=coords.reduce((a,p)=>a+p[0],0)/coords.length,cy=coords.reduce((a,p)=>a+p[1],0)/coords.length;
   for(let i=0;i<coords.length;i++){const a=coords[i],b=coords[(i+1)%coords.length];const n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])*2));for(let j=0;j<n;j++){const t=j/n,x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t,d=Math.hypot(x-cx,y-cy)||1,l=.6+1.1*(.5+.5*Math.sin(i*17+j*9));const r=document.createElementNS(ns,'path');r.setAttribute('d',`M${x} ${y} L${x+(x-cx)/d*l} ${y+(y-cy)/d*l}`);r.setAttribute('stroke','#fff2bc');r.setAttribute('stroke-width','.22');r.setAttribute('opacity','.7');rays.appendChild(r);}}
   halo.appendChild(rays);glow.appendChild(halo);
 }

 function choose(ids,title,zone,anchor){if(selected)selected.classList.remove('selected');selected=zone;zone.classList.add('selected');sunGlow(zone.getAttribute('points').split(' ').map(p=>p.split(',').map(Number)));panel.replaceChildren();panel.style.left=anchor[0]+'%';panel.style.top=anchor[1]+'%';addText(panel,title,'strong');if(title==='Головний корпус'){addButton(panel,'Увійти',renderMainBuilding);return;}for(const id of ids){const c=CAMPUS.find(x=>x[0]===id);const loc=GAME_DATA.locations.find(x=>x.id===id);const name=c?c[1]:loc.name;const level=c?c[2]:loc.level;addButton(panel,(ids.length===1?'Увійти':name)+(player.level<level?' · 🔒 '+level:''),()=>renderLocation(id),player.level<level);}}
 for(const [name,coords,ids] of shapes){const zone=document.createElementNS(ns,'polygon');zone.setAttribute('points',coords.map(p=>p.join(',')).join(' '));zone.setAttribute('tabindex','0');zone.setAttribute('role','button');zone.setAttribute('aria-label',name);zone.classList.add('campus-zone');const anchor=[(Math.min(...coords.map(p=>p[0]))+Math.max(...coords.map(p=>p[0])))/2,Math.max(...coords.map(p=>p[1]))];const activate=()=>choose(ids,name,zone,anchor);zone.onclick=()=>{if(!moved)activate()};zone.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();activate()}};overlay.appendChild(zone);}
 map.appendChild(panel);scroll.appendChild(map);content.append(scroll);
 if(!usingNewArt){
   const picker=document.createElement('input');picker.type='file';picker.accept='image/png,.png';picker.hidden=true;content.appendChild(picker);
   const install=addButton(content,'Встановити нову карту',()=>picker.click());
   install.style.cssText='position:absolute;left:8px;top:8px;z-index:5;width:auto;max-width:65%;font-size:12px;padding:6px 9px;min-height:32px;margin:0';
   picker.onchange=async()=>{
     const file=picker.files?.[0];if(!file)return;
     install.disabled=true;install.textContent='Збереження карти…';
     try{await validateAurelionArt(file);await storeAurelionArt(file);aurelionArt=file;if(scroll.isConnected)renderCampus();}
     catch(e){if(scroll.isConnected){install.disabled=false;install.textContent='Встановити нову карту';alert(e.message||'Не вдалося зберегти карту.');}}
     finally{picker.value='';}
   };
   if(aurelionArt===undefined){
     aurelionArtPromise??=readAurelionArt().catch(()=>null);
     aurelionArtPromise.then(blob=>{if(aurelionArt!==undefined)return;aurelionArt=blob;if(blob&&scroll.isConnected)renderCampus();});
   }
 }
 const back=addButton(content,'← Авреліон',renderAurelion);back.classList.add('campus-back');
 const close=()=>{panel.replaceChildren();if(selected)selected.classList.remove("selected");selected=null;glow.replaceChildren();};
 let scale=1,x=0,y=0,moved=false,points=new Map(),last=null;
 function paint(){const w=map.offsetWidth*scale,h=map.offsetHeight*scale; x=Math.max(Math.min(0,scroll.clientWidth-w),Math.min(0,x));y=Math.max(Math.min(0,scroll.clientHeight-h),Math.min(0,y));map.style.transform=`translate(${x}px,${y}px) scale(${scale})`;}
 function reset(){if(!scroll.isConnected||!img.naturalWidth)return;const w=Math.max(scroll.clientWidth,scroll.clientHeight*img.naturalWidth/img.naturalHeight);map.style.width=w+'px';scale=1;x=(scroll.clientWidth-w)/2;y=0;paint();}
 img.onload=reset;if(img.complete)requestAnimationFrame(reset);
 const observer=new ResizeObserver(()=>{if(!scroll.isConnected){observer.disconnect();return;}reset();});observer.observe(scroll);
 function measure(){const a=[...points.values()];return a.length>1?{x:(a[0].x+a[1].x)/2,y:(a[0].y+a[1].y)/2,d:Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)}:{...a[0],d:0};}
 scroll.addEventListener('pointerdown',e=>{if(e.target.closest('.campus-selection')){moved=false;return;}if(!points.size)moved=false;points.set(e.pointerId,{x:e.clientX,y:e.clientY});last=measure();if(points.size>1)moved=true;});
 scroll.addEventListener('pointermove',e=>{if(!points.has(e.pointerId))return;points.set(e.pointerId,{x:e.clientX,y:e.clientY});const n=measure();if(!last)return;const dx=n.x-last.x,dy=n.y-last.y;if(Math.abs(dx)+Math.abs(dy)>2||points.size>1)moved=true;if(moved){try{scroll.setPointerCapture(e.pointerId)}catch{};if(n.d&&last.d){const r=scroll.getBoundingClientRect(),ns=Math.max(1,Math.min(3,scale*n.d/last.d));x=n.x-r.left-(last.x-r.left-x)*ns/scale;y=n.y-r.top-(last.y-r.top-y)*ns/scale;scale=ns;}else{x+=dx;y+=dy;}paint();}last=n;});
 function end(e){points.delete(e.pointerId);last=points.size?measure():null;}
 scroll.addEventListener('pointerup',end);scroll.addEventListener('pointercancel',end);scroll.addEventListener('click',e=>{if(moved){e.stopPropagation();return;}if(!e.target.closest('button,.campus-zone,.campus-selection'))close();},true);
 scroll.addEventListener('wheel',e=>{e.preventDefault();const r=scroll.getBoundingClientRect(),ns=Math.max(1,Math.min(3,scale*Math.exp(-e.deltaY*.002)));x=e.clientX-r.left-(e.clientX-r.left-x)*ns/scale;y=e.clientY-r.top-(e.clientY-r.top-y)*ns/scale;scale=ns;paint();},{passive:false});

}
function renderScene(content,id) {
 if(id==='library'){ mountLiveLibrary(content); return; }
 const scene=document.createElement('div'); scene.className='object-scene'; if(id==='library')scene.classList.add('library-art');
 const menu=document.createElement('div'); menu.className='object-menu'; menu.hidden=true;
 const items=id==='dormitory'?[['🛏','Ліжко',[['Відпочити',()=>{player.health=player.magic=player.stamina=100;advanceTime(60);alert('Сили відновлено.');}],['Спати до наступного ранку',()=>{nextMorning();player.health=player.magic=player.stamina=100;saveGame();}]]],['🪟','Вікно',[['Подивитися',()=>alert(calendarText())]]]]:id==='library'||id==='books_tower'?[['📖','Книга',[['Читати книгу',()=>alert('Ефір — первісна магічна енергія світу.')]]]]:id==='academy'||id==='teaching'?[['📚','Навчальна книга',[['Уроки',renderLessons]]]]:[['✦','Магічний предмет',[['Оглянути',()=>alert('Цей предмет ще потребує дослідження.')]]]];
 function object(symbol,name,actions,secret=false){
  const b=document.createElement('button');b.type='button';b.className='scene-object'+(secret?' secret-object':'');b.textContent=id==='library'?(secret?'':'◇'):symbol+(secret?'':' ◇');b.setAttribute('aria-label',name);
  b.onclick=e=>{e.stopPropagation();menu.replaceChildren();addText(menu,name,'strong');for(const [label,action] of actions)addButton(menu,label,()=>{menu.hidden=true;action();});menu.hidden=false;};scene.appendChild(b);
 }
 for(const [symbol,name,actions] of items)object(symbol,name,actions);
 if(id==='library')object('🖼','Стара картина',[['Оглянути',()=>{player.discoveredSecrets=player.discoveredSecrets||[];if(!player.discoveredSecrets.includes('library_picture'))player.discoveredSecrets.push('library_picture');saveGame();alert('За рамою помітний стародавній символ Ефіру.');}]],true);
 scene.onclick=()=>{menu.hidden=true;};menu.onclick=e=>e.stopPropagation();scene.appendChild(menu);content.appendChild(scene);
}

const campusPreload = new Image();
campusPreload.src = "./campus-v05.jpg";
function renderAurelion() {

  const content = clearContent("Авреліон");

  addText(
    content,
    "Обери місце, яке хочеш відвідати."
  );

  GAME_DATA.locations.filter(location => location.id === "academy" || !CAMPUS.some(c=>c[0]===location.id)).forEach(location => {

    const locked = player.level < location.level;

    addButton(
      content,
      locked
        ? `${location.name} · рівень ${location.level}`
        : location.name,
      () => location.id === "academy" ? renderCampus() : renderLocation(location.id),
      locked
    );
  });

  addButton(content, "Карта світу", renderMap);
}

function renderLocation(id,choosePotion=false) {

  const location = GAME_DATA.locations.find(
    item => item.id === id
  );

  if (!location) return;

  if (player.level < location.level) {
    alert("Потрібен вищий рівень.");
    return;
  }

  player.location = id;

  const content = clearContent(location.name);

  if(id === "flying_field") {
    $("game-screen").classList.add("library-full");
    mountFlight(content);
    saveGame();
    return;
  }

  if(id === "elements") {
    $("game-screen").classList.add("library-full");
    mountLiveElements(content);
    saveGame();
    return;
  }

  if(id === "greenhouse") {
    $("game-screen").classList.add("library-full");
    mountLiveGreenhouse(content);
    saveGame();
    return;
  }

  if(id === "dining") {
    $("game-screen").classList.add("library-full");
    mountLiveDining(content);
    saveGame();
    return;
  }

  if(id === "library") {
    $("game-screen").classList.add("library-full");
    mountLiveLibrary(content);
    saveGame();
    return;
  }

  if(id === "potions") {
    $("game-screen").classList.add("library-full");
    mountLivePotions(content,choosePotion);
    saveGame();
    return;
  }
  const descriptions = {
    academy:
      "Велична академія магії. Тут починається навчання.",
    dormitory:
      "Твоя затишна особиста кімната.",
    elarion:
      "Місто ремісників, торговців і магічних крамниць.",
    forest:
      "Стародавній ліс, сповнений магічних таємниць.",
    crystal_lake:
      "Озеро з кришталево чистою водою.",
    dragon_valley:
      "Таємнича долина магічних драконів."
  };

  FieldMagic.discoveries(content,true)
  if(id === "teaching") addButton(content,"Кабінет зіллєваріння",()=>renderLocation("potions"));
  addText(
    content,
    descriptions[id] || "Нова територія."
  );

  if (CAMPUS.some(c=>c[0]===id)) {
    renderScene(content,id);
    if(id==='academy' && !player.faculty) addButton(content,'Пройти вступ',renderIntroduction);
    if(mainBuildingRoomIds.has(id))addButton(content,'← Головний корпус',renderMainBuilding);
    addButton(content,'Карта академії',renderCampus);
  }
  addButton(content,'Карта Авреліону',renderAurelion);

  saveGame();
}

// The academy ledger is stored in the same save as the hero. Award only the
// difference from the previous checkpoint, never the full journal on reload.
function openAlchemy({backLabel="До уроків",onClose=()=>{},signal,pourId=null,allowFreeBrew=false,visit=null,desk=null,recipeBook=false,professorAction=null,bookPage=null}={}){
  if (!player || document.getElementById("alchemy-panel")) return;
  const hero=player, frame=document.createElement("iframe");
  frame.id="alchemy-panel";
  frame.title="Зіллєваріння";
  frame.style.cssText="position:fixed;inset:0;width:100%;height:100%;border:0;z-index:2147483647;background:#102822";
  const active=()=>frame.isConnected && hero===player;
  function close(result){
    if (!active()) return;
    frame.remove();
    signal?.removeEventListener("abort",cancel);
    onClose(result);
  }
  const cancel=()=>frame.remove();
  signal?.addEventListener("abort",cancel,{once:true});
  frame.academy={studentName:hero.name,
    backLabel,pourId,close,allowFreeBrew,visit,desk,recipeBook,professorAction,bookPage,
    harvested:id=>!!hero.garden?.harvested?.[id],
    pinRecipe:(id,toggle)=>AcademyBooks.pin('recipe',id,toggle),
    bookHistory:()=>hero.books?.last?.recipe,
    bookmark:id=>AcademyBooks.mark('recipe',id),
    inspect:(id,jump,article=false)=>AcademyBooks.open({ingredient:id,jump,article,leave:()=>close()}),
    balance:()=>aurinBalance(),
    stock:id=>hero.inventory.find(e=>e.id===id)?.quantity||0,
    purchase(id){
      const a=Object.values(Course.ingredients).find(a=>a.id===id)
      if(!active()||!a?.sold||!spendAurins(a.price))return false
      let item=hero.inventory.find(e=>e.id===id)
      if(item)item.quantity++
      else hero.inventory.push({id,quantity:1})
      if(!saveGame()){
        if(item)item.quantity--;else hero.inventory.pop()
        if(!unlimitedAurins())hero.coins+=a.price
        return false
      }
      updateHeader();return true
    },
    read:()=>hero.alchemy?structuredClone(hero.alchemy):null,
    write(next){
      if(!active() || pourId)return false;
      const prev=hero.alchemy, copy=structuredClone(next);
      if(copy.version!==1 || copy.revision!==(prev?.revision??0))return false;
      const xp=copy.xp-(prev?.xp??0), coins=copy.coins-(prev?.coins??0);
      if(![xp,coins].every(n=>Number.isSafeInteger(n)&&n>=0))return false;
      const before={inventory:hero.inventory,alchemy:hero.alchemy,level:hero.level,xp:hero.xp,coins:hero.coins,lastSaved:hero.lastSaved};
      const items=structuredClone(hero.inventory)
      if(copy.run?.consume){
        const id=copy.run.consume
        const idx=items.findIndex(e=>e.id===id&&e.quantity>0)
        if(idx<0)return false
        if(!--items[idx].quantity)items.splice(idx,1)
        delete copy.run.consume
      }
      for(const [key,n] of Object.entries(copy.bag)){
        const delta=n-(prev?.bag?.[key]??0);
        if(delta<=0)continue;
        const [id,q]=key.split('@'),quality=Number(q);
        const item=items.find(e=>e.id===id&&e.quality===quality);
        if(item)item.quantity+=delta;
        else items.push({id,quantity:delta,quality});
      }
      hero.inventory=items;
      copy.revision++;
      hero.alchemy=copy;
      hero.coins+=coins;
      const advanced=xp>0 && hero.level<GAME_DATA.maxLevel && addXP(xp,true);
      if(!saveGame()){Object.assign(hero,before);return false}
      updateHeader();
      if(advanced)alert('Вітаємо! Новий рівень: '+hero.level);
      return copy.revision;
    }
  };
  frame.src="./lab/index.html?v=09143";
  document.body.append(frame);
  return frame;
}
for(const a of Object.values(Course.ingredients))GAME_DATA.items[a.id]??={name:a.name,category:"ingredient"}
ReserveBotany.register(GAME_DATA.items);
for(const recipe of Course.recipes){
  GAME_DATA.items[recipe.id]??={name:recipe.name,category:"potion",sellable:false,description:recipe.effect};
}

function renderLessons() {

  const content = clearContent("Навчання");

  addText(
    content,
    "Навчальні дисципліни Ignarion Magic Academy."
  );

  if (!player.faculty) {

    addText(
      content,
      "Спочатку заверши вступ до академії."
    );

    addButton(
      content,
      "Пройти вступ",
      renderIntroduction
    );

    return;
  }

  addButton(content, "Зіллєваріння · 10 рівнів", () => renderLocation("potions",true));
  GAME_DATA.subjects.forEach((subject, index) => {

    addButton(
      content,
      subject,
      () => subject==="Магія стихій" ? renderLocation("elements") : renderLesson(subject, index)
    );
  });
}

function renderLesson(subject, index) {

  const content = clearContent(subject);

  if (index !== 0) {

    addText(
      content,
      "Цей навчальний предмет ще розробляється."
    );

    addButton(content, "До уроків", renderLessons);

    return;
  }

  addText(
    content,
    "Ефір — магічна енергія, яка колись " +
    "об'єднувала сім материків."
  );

  addText(
    content,
    "Майбутній маг повинен навчитися " +
    "розуміти та контролювати цю енергію."
  );

  addText(
    content,
    "Що об'єднувало сім материків?"
  );

  const answers = [
    "Золото",
    "Ефір",
    "Вогонь",
    "Кристали"
  ];

  answers.forEach(answer => {

    addButton(content, answer, () => {

      if (answer !== "Ефір") {
        alert("Спробуй ще раз.");
        return;
      }

      if (!player.completedLessons.includes("magic_1")) {

        player.completedLessons.push("magic_1");

        addXP(25);
        addCoins(15);

        saveGame();

        alert(
          "Урок завершено! +25 XP та 15 аурінів."
        );

      } else {

        alert(
          "Правильно! Тренувальне проходження."
        );
      }

      advanceTime(45);
      renderLessons();
    });
  });
}

function renderQuests() {

  const content = clearContent("Завдання");

  AcademyBooks.day(content)

  GAME_DATA.quests.forEach(quest => {

    const completed =
      player.completedQuests.includes(quest.id);

    addText(
      content,
      (completed ? "✓ " : "◇ ") + quest.title,
      "h3"
    );

    addText(content, quest.description);

    addText(
      content,
      completed
        ? "Завершено"
        : `Нагорода: ${quest.xpReward} XP, ` +
          `${quest.coinReward} аурінів`
    );
  });

  if (!player.faculty) {
    addButton(
      content,
      "Продовжити вступ",
      renderIntroduction
    );
  }
}

function potionGrade(q){return q>=95?['Бездоганне',30]:q>=80?['Відмінне',25]:q>=60?['Хороше',20]:q>=40?['Слабке',10]:['Зіпсоване',0];}
// Practice targets correspond to stable ima_NN identifiers. The lab bag is a lifetime tally.
const practiceTargets='|Садова доріжка|Стежка до оранжереї|Галасливі квіти|Поля підручника|Темна стежка|Змерзлий метелик|Сніжинка|Музичні кристали|Сад у сутінках||Крижана брама|Скриня зі скарбом|Вицвіла карта|Підлога читальні|Щойно посіяне насіння|Дерев’яний міст|Хиткі платформи|Крила млина|Поверхня озера|Край хмари|Стрілка компаса|Закриті мушлі|Лист біля ущелини|Збляклий гербарій|Зріз стовбура|Уламки лінзи|Нічні бутони|Клумба без бджіл|Свіжий напис на склі|Саджанці в мороз|Книга під дощем|Затонулі сходи|Місце приземлення|Пересохлий мох|Чотири фонтани|Нічна лінза|Свічки|Мініатюрний сад|Призма|Старий садовий щоденник|Підводний дзвін|Дзеркало в тумані|Пісочний годинник|Бруньки в інеї|Струни арфи|Шепіт дерев|Тераріум|Гірська підзорна труба|Відбиток копита|Маяк на вежі|Луна в гаю|Порт під час бурі|Поклик саду|Сухе листя|Польотна карта|Кришталевий орган|Квітка між сторінками|Три вежі|Дерево академії'.split('|')
function potionPractice(content,r,entry){
  const target=practiceTargets[Number(r.id.slice(4))-1]
  const panel=document.createElement('section')
  panel.style.cssText='padding:14px;border:1px solid #ab8852;border-radius:14px;background:#162c29;color:#f6e3bc;text-align:center'
  const open=addButton(content,'Практика застосування',()=>{
    if(panel.isConnected){panel.remove();return}
    open.after(panel)
    panel.replaceChildren()
    const img=potionPortrait(r);img.style.cssText='width:120px;height:120px;display:block;margin:auto'
    panel.append(img)
    addText(panel,r.name+' · '+r.flask,'h3')
    addText(panel,'На що подіє це зілля?')
    const note=addText(panel,'Спроба без витрати зілля.')
    const options=practiceTargets.filter(t=>t&&t!==target)
    const random=()=>options.splice(Math.floor(Math.random()*options.length),1)[0]
    const choices=[random(),random()]
    choices.splice(Math.floor(Math.random()*3),0,target)
    const apply=addButton(panel,'Застосувати · 1 флакон',()=>{
      if(apply.disabled||!panel.isConnected||!player.inventory.includes(entry)||entry.quantity<1)return
      apply.disabled=true
      const old=player.potionUses,inventory=player.inventory,saved=player.lastSaved
      player.potionUses={...old,[r.id]:(old?.[r.id]||0)+1}
      player.inventory=inventory.flatMap(x=>x!==entry?[x]:x.quantity>1?[{...x,quantity:x.quantity-1}]:[])
      if(!saveGame()){
        player.potionUses=old;player.inventory=inventory;player.lastSaved=saved
        note.textContent='Не вдалося зберегти. Флакон залишився в сумці.';apply.disabled=false;return
      }
      renderInventory()
      alert('Практику зараховано! '+target+' · '+r.effect+'.')
    },true)
    for(const choice of choices){
      const b=addButton(panel,choice,()=>{
        b.disabled=true
        if(choice!==target){note.textContent='Спробуй ще раз. '+r.effect+'.';return}
        note.textContent='Правильно! '+r.effect+'.'
        apply.disabled=false
        for(const other of panel.querySelectorAll('button'))if(other!==apply)other.disabled=true
      })
    }
    panel.append(apply)
  })
}
function renderInventory() {

  const content = clearContent("Інвентар");
  if(player.location==='dining')addButton(content,'← Їдальня',()=>renderLocation('dining'));
  if(player.location==='elements')addButton(content,'← Кабінет магії стихій',()=>renderLocation('elements'));
  if(player.location==='greenhouse')addButton(content,'← Оранжерея',()=>renderLocation('greenhouse'));

  addButton(content,'Мої книги',()=>AcademyBooks.open())
  FieldMagic.discoveries(content)
  ReserveBotany.sync();
  addButton(content,'Атлас рідкісних рослин',()=>AcademyBooks.open({reserveFlora:true}));
  if(player.potionUses){
    const log=document.createElement('details')
    addText(log,'Журнал практики зіллєваріння','summary')
    for(const recipe of Course.recipes)if(player.potionUses[recipe.id])addText(log,recipe.name+' × '+player.potionUses[recipe.id]+' · '+recipe.effect)
    content.append(log)
  }
  if (!player.inventory.length) {

    addText(content, "Інвентар порожній.");

    return;
  }

  player.inventory.forEach(entry => {

    const item = GAME_DATA.items[entry.id];

    if (!item) return;

    const inventoryLabel=addText(
      content,
      `${item.name} × ${entry.quantity}${Number.isFinite(entry.quality) ? " · Якість: "+entry.quality+"%" : ""}`,
      "h3"
    );

    if(/^reserve_(seed|plant)_/.test(entry.id)){const a=ReserveBotany.byId(Number(entry.id.split('_').at(-1))-1);if(a){const figure=ReserveBotany.illustration(a);figure.style.maxWidth='130px';content.append(figure);addText(content,item.description||a.story);addButton(content,'Вирощування · '+a.name,()=>ReserveBotany.open({id:a.id}));}}
    if(materials.has(entry.id)){
      const img=specimen({...materials.get(entry.id),methods:["whole"]})
      img.style.cssText+=";width:59px;height:53px;object-fit:contain;vertical-align:middle;margin-right:10px"
      inventoryLabel.prepend(img)
      addButton(content,'Енциклопедія · '+item.name,()=>AcademyBooks.open({ingredient:entry.id,article:true}))
      if(Object.values(player.gardenClaims||{}).includes(entry.id)){
        const matches=Course.recipes.filter(r=>!r.exam&&r.parts.some(p=>p.id===entry.id))
        addText(content,'Оранжерея · підходить для '+matches.map(r=>'«'+r.name+'»').join(', '))
        addButton(content,'До професора зіллєваріння',()=>renderLocation('potions'))
      }
    }
    const brewed=Course.recipes.find(r=>r.id===entry.id)
    if(brewed){
      const bottle=potionPortrait(brewed)
      bottle.style.cssText='width:84px;height:84px;vertical-align:middle'
      inventoryLabel.prepend(bottle)
      if(brewed.id.startsWith('ima_')&&(entry.quality??60)>=40){
        FieldMagic.inventory(content,brewed,entry)
        potionPractice(content,brewed,entry)
      }
    }
    if(item.category==="potion"  && item.description) addText(content,item.description);
    if(entry.id==='restoration_training_potion'||entry.id==='magic_energy_potion'){
      const stat=entry.id==='magic_energy_potion'?'magic':'health',statName=stat==='magic'?'магії':'здоров’я';
      const [grade,power]=potionGrade(Number.isFinite(entry.quality)?entry.quality:60);
      addText(content,grade+' · Відновлює до '+power+'% '+statName);
      if(!Number.isFinite(entry.quality))addText(content,'Старе навчальне зілля: базова дія.');
      const b=addButton(content,power?'Випити зілля':'Викинути зіпсоване зілля',()=>{
        if(power&&player[stat]>=100)return;
        if(!player.inventory.includes(entry)||entry.quantity<=0)return;
        const before=player[stat];
        if(power)player[stat]=Math.min(100,player[stat]+power);
        const inventory=player.inventory,last=player.lastSaved;
        player.inventory=inventory.flatMap(x=>x!==entry?[x]:x.quantity>1?[{...x,quantity:x.quantity-1}]:[]);
        if(!saveGame()){player.inventory=inventory;player[stat]=before;player.lastSaved=last;return}
        updateHeader();renderInventory();
        if(power)alert('Відновлено '+statName+': '+(player[stat]-before)+'%');
      });
      if(power&&player[stat]>=100){b.disabled=true;addText(content,'Запас '+statName+' вже повний.');}
    }
    addText(
      content,
      item.sellable
        ? "Предмет можна продати в майбутньому."
        : "Особистий предмет"
    );
  });
}

function renderProfile(returnTo) {

  const content = clearContent("Мій персонаж");
  const back = addButton(content, "← Назад до приміщення", typeof returnTo === "function" ? returnTo : () => player.location && GAME_DATA.locations.some(l=>l.id===player.location) ? renderLocation(player.location) : renderAurelion());
  back.style.cssText="display:block!important;visibility:visible!important;opacity:1!important;position:relative!important;margin:12px auto 20px!important;padding:14px 22px!important;background:#30483a!important;color:#f1dfb8!important;border:1px solid #aa905e!important;border-radius:8px!important;z-index:10!important;";

  const faculty = GAME_DATA.faculties.find(
    f => f.id === player.faculty
  );

  const portrait=document.createElement("img");
  portrait.src="./heroine-approved-game.webp";portrait.alt="Головна героїня академії";
  portrait.style.cssText="display:block;width:min(56%,230px);height:auto;max-height:340px;object-fit:contain;margin:4px auto 16px;filter:drop-shadow(0 6px 12px #0005)";
  content.append(portrait);
  addText(content, player.name, "h3");

  addText(content, "Рівень: " + player.level);
  if(player.elemental){const m=ElementalState.mastery(player.elemental);addText(content,"Магія стихій · Вода "+m.water+"/3 · Вогонь "+m.fire+"/3 · Земля "+m.earth+"/3 · Повітря "+m.air+"/3 · Комбінована "+m.mix+"/8");}
  addText(content,"Зіллєваріння: рівень "+(1+Math.floor((player.brewingXP||0)/100))+" · "+((player.brewingXP||0)%100)+"/100 XP");
  if(player.alchemy){
    const count=Object.keys(player.alchemy.certificates).length;
    addText(content,"Практикум · "+count+"/10 сертифікатів · "+player.alchemy.points+" б. факультету");
    if(count)addText(content,Course.titles[count-1],"h3");
  }
  addText(content, "Вік: " + player.age + " років");
  if (player.age >= 18) {
    addButton(content, player.agingPaused ? "Увімкнути старіння" : "Призупинити старіння", () => {
      player.agingPaused = !player.agingPaused; saveGame(); renderProfile();
    });
  }

  addText(
    content,
    "Факультет: " +
    (faculty ? faculty.name : "Не обрано")
  );

  addText(
    content,
    "Професія: " +
    (player.profession || "Не обрано")
  );

  const stats = [
    ["Здоров'я", player.health],
    ["Магія", player.magic],
    ["Витривалість", player.stamina],
    ["Ситість", player.hunger],
    ["Настрій", player.mood],
    ["Гігієна", player.hygiene]
  ];

  stats.forEach(([label, value]) => {

    addText(content, `${label}: ${value}%`);

    const bar = document.createElement("progress");

    bar.max = 100;
    bar.value = value;
    bar.style.width = "80%";
    bar.style.accentColor = "#C7A76C";

    content.appendChild(bar);
  });

  addButton(content, "Зберегти гру", () => {

    if (saveGame()) {
      alert("Прогрес збережено.");
    }
  });

  addButton(
    content,
    "Налаштування",
    () => openSettings("game-screen")
  );

  addButton(content, "Головне меню", () => {

    saveGame();

    refreshMenu();

    showScreen("main-menu");
  });
}

function openSettings(from = "main-menu") {

  previousScreen = from;

  $("aurin-mode").value = unlimitedAurins() ? "test" : "normal";
  $("music-volume").value = settings.music;
  $("sound-volume").value = settings.sound;
  $("graphics-quality").value = settings.graphics;

  showScreen("settings-screen");
}

function saveSettings() {

  settings = {
    ...settings,
    unlimitedAurins: $("aurin-mode").value === "test",
    music: Number($("music-volume").value),
    sound: Number($("sound-volume").value),
    graphics: $("graphics-quality").value
  };

  writeStorage(SETTINGS_KEY, settings);
  updateHeader();

  showScreen(previousScreen);
}

function refreshMenu() {
  const state=inspectSave();
  const backup=state.data?null:inspectSave(previousKey);
  const hasBackup=state.raw!==undefined&&!!backup?.data;
  menuNotice(state.data?'':hasBackup?'Натисни «Продовжити», щоб відновити попередню копію.':state.error||backup?.error||'');
  $('new-game').disabled=!!state.error||!!backup?.error;
}

let initialized = false;
function initializeGame() {
  if (initialized) return;
  initialized = true;

  const savedSettings = readStorage(SETTINGS_KEY);

  if (savedSettings) {

    settings = {
      ...GAME_DATA.settings,
      ...savedSettings
    };
  }

  refreshMenu();

  $("new-game").addEventListener("click", () => {

    const existing=inspectSave();
    const backup=existing.data?null:inspectSave(previousKey);
    if(existing.error||backup?.error){refreshMenu();return}
    if (existing.data||backup?.data) {

      const confirmed = confirm(
        "Нова гра замінить попередній прогрес " +
        "на цьому пристрої. Продовжити?"
      );

      if (!confirmed) return;
    }

    newGameSnapshot=existing.raw;
    $("hero-name").value = "";

    showScreen("character-screen");
  });

  $("continue-game").addEventListener("click", () => {

    if (!loadGame()) return;

    updateHeader();

    showScreen("game-screen");

    if (!player.faculty) {
      renderIntroduction();
    } else {
      renderAurelion();
    }
  });

  $("settings-button").addEventListener(
    "click",
    () => openSettings()
  );

  $("create-character").addEventListener(
    "click",
    createPlayer
  );

  $("back-to-menu").addEventListener(
    "click",
    () => showScreen("main-menu")
  );

  $("save-settings").addEventListener(
    "click",
    saveSettings
  );

  const panels = {
    map: renderMap,
    lessons: renderLessons,
    quests: renderQuests,
    inventory: renderInventory,
    profile: renderProfile
  };

  document.querySelectorAll("[data-panel]")
    .forEach(button => {

      button.addEventListener("click", () => {

        if (!player) return;

        const action = panels[button.dataset.panel];

        if (action) action();
      });
    });

  document.addEventListener(
    "visibilitychange",
    () => {

      if (document.visibilityState === "hidden") {
        saveGame();
      }
    }
  );

  window.addEventListener('pageshow',refreshMenu);
  window.addEventListener('storage',e=>{
    if(e.key===null||e.key===SAVE_KEY||e.key===previousKey)refreshMenu();
  });
  window.addEventListener("pagehide", saveGame);
  $("app").classList.add("ready");
}

document.addEventListener(
  "DOMContentLoaded",
  initializeGame
);

