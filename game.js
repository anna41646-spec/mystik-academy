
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

function saveGame() {
  if (!player) return false;

  player.lastSaved = new Date().toISOString();

  return writeStorage(SAVE_KEY, player);
}

function loadGame() {
  const saved = readStorage(SAVE_KEY);

  if (!saved || typeof saved.name !== "string") {
    return false;
  }

  player = {
    ...JSON.parse(
      JSON.stringify(GAME_DATA.startingPlayer)
    ),
    ...saved
  };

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

  $("coins").textContent = player.coins;
  $("crystals").textContent = player.crystals;
}

function addXP(amount) {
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
  const name = $("hero-name").value.trim();

  if (!name) {
    alert("Введи ім'я персонажа.");
    return;
  }

  player = {
    ...JSON.parse(
      JSON.stringify(GAME_DATA.startingPlayer)
    ),
    name,
    gender: $("hero-gender").value,
    createdAt: new Date().toISOString()
  };

  saveGame();
  updateHeader();
  showScreen("game-screen");
  renderIntroduction();
}

function clearContent(title) {
  $("location-title").textContent = title;

  const content = $("location-content");
  content.replaceChildren();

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

function renderAurelion() {

  const content = clearContent("Авреліон");

  addText(
    content,
    "Обери місце, яке хочеш відвідати."
  );

  GAME_DATA.locations.forEach(location => {

    const locked = player.level < location.level;

    addButton(
      content,
      locked
        ? `${location.name} · рівень ${location.level}`
        : location.name,
      () => renderLocation(location.id),
      locked
    );
  });

  addButton(content, "Карта світу", renderMap);
}

function renderLocation(id) {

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

  addText(
    content,
    descriptions[id] || "Нова територія."
  );

  if (id === "academy") {

    if (!player.faculty) {
      addButton(
        content,
        "Пройти вступ",
        renderIntroduction
      );
    }

    addButton(content, "Уроки", renderLessons);

    addButton(
      content,
      "Особиста кімната",
      () => renderLocation("dormitory")
    );
  }

  if (id === "dormitory") {

    addButton(content, "Відпочити", () => {

      player.health = 100;
      player.magic = 100;
      player.stamina = 100;
      advanceTime(60);

      saveGame();

      alert("Сили відновлено.");
    });

    addButton(content, "Спати до наступного ранку", () => {
      nextMorning();
      player.health = player.magic = player.stamina = 100;
      saveGame();
    });

    addButton(
      content,
      "Облаштування кімнати",
      () => alert("Редактор кімнати ще розробляється.")
    );
  }

  addButton(
    content,
    "Карта Авреліону",
    renderAurelion
  );

  saveGame();
}

function renderLessons() {

  const content = clearContent("Навчання");

  addText(
    content,
    "Навчальні дисципліни Mystic Academy."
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

  GAME_DATA.subjects.forEach((subject, index) => {

    addButton(
      content,
      subject,
      () => renderLesson(subject, index)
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

function renderInventory() {

  const content = clearContent("Інвентар");

  if (!player.inventory.length) {

    addText(content, "Інвентар порожній.");

    return;
  }

  player.inventory.forEach(entry => {

    const item = GAME_DATA.items[entry.id];

    if (!item) return;

    addText(
      content,
      `${item.name} × ${entry.quantity}`,
      "h3"
    );

    addText(
      content,
      item.sellable
        ? "Предмет можна продати в майбутньому."
        : "Особистий предмет"
    );
  });
}

function renderProfile() {

  const content = clearContent("Мій персонаж");

  const faculty = GAME_DATA.faculties.find(
    f => f.id === player.faculty
  );

  addText(content, player.name, "h3");

  addText(content, "Рівень: " + player.level);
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

  $("music-volume").value = settings.music;
  $("sound-volume").value = settings.sound;
  $("graphics-quality").value = settings.graphics;

  showScreen("settings-screen");
}

function saveSettings() {

  settings = {
    music: Number($("music-volume").value),
    sound: Number($("sound-volume").value),
    graphics: $("graphics-quality").value
  };

  writeStorage(SETTINGS_KEY, settings);

  showScreen(previousScreen);
}

function refreshMenu() {

  const saved = readStorage(SAVE_KEY);

  const hasSave = !!saved && typeof saved.name === "string";
  const button = $("continue-game");
  button.disabled = !hasSave;
  button.hidden = !hasSave;
  $("new-game").before(button);
}

function initializeGame() {

  const savedSettings = readStorage(SETTINGS_KEY);

  if (savedSettings) {

    settings = {
      ...GAME_DATA.settings,
      ...savedSettings
    };
  }

  refreshMenu();

  $("new-game").addEventListener("click", () => {

    const existing = readStorage(SAVE_KEY);

    if (existing) {

      const confirmed = confirm(
        "Нова гра замінить попередній прогрес " +
        "на цьому пристрої. Продовжити?"
      );

      if (!confirmed) return;
    }

    $("hero-name").value = "";

    showScreen("character-screen");
  });

  $("continue-game").addEventListener("click", () => {

    if (!loadGame()) {

      alert("Збережену гру не знайдено.");

      return;
    }

    updateHeader();

    showScreen("game-screen");

    if (!player.faculty) {
      renderIntroduction();
    } else {
      renderLocation(player.location);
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

  window.addEventListener("pagehide", saveGame);
}

document.addEventListener(
  "DOMContentLoaded",
  initializeGame
);
