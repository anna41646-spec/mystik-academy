
"use strict";

const GAME_DATA = {

  title: "Ignarion Magic Academy",
  version: "0.2.0",
  language: "uk",
  maxLevel: 200,

  currencies: {
    coins: "Ауріни",
    crystals: "Ефірні кристали"
  },

  startingPlayer: {
    age: 11,
    gameMinutes: 480,
    agingPaused: false,
    ageDays: 0,
    level: 1,
    xp: 0,
    coins: 100,
    crystals: 0,
    health: 100,
    magic: 100,
    stamina: 100,
    hunger: 100,
    mood: 100,
    hygiene: 100,
    faculty: null,
    profession: null,
    continent: "aurelion",
    location: "academy",
    unlockedContinents: ["aurelion"],
    completedQuests: [],
    completedLessons: [],
    achievements: [],
    inventory: [
      { id: "compass", quantity: 1 },
      { id: "magic_book", quantity: 1 },
      { id: "student_bag", quantity: 1 }
    ]
  },

  progression: {
    maxLevel: 200,
    targetMinutesToLevel10: 570,

    xpRequirements: [
      100, 150, 200,
      300, 450, 600,
      900, 1200, 1800
    ]
  },

  continents: [

    {
      id: "aurelion",
      name: "Авреліон",
      level: 1,
      description: "Материк знань та магії."
    },

    {
      id: "sylvaria",
      name: "Сільварія",
      level: 10,
      description: "Світ стародавніх лісів."
    },

    {
      id: "aquarion",
      name: "Акваріон",
      level: 20,
      description: "Материк океанів і морських таємниць."
    },

    {
      id: "nivoria",
      name: "Ніворія",
      level: 30,
      description: "Королівство вічного льоду."
    },

    {
      id: "ignar",
      name: "Ігнар",
      level: 40,
      description: "Земля вулканів та драконів."
    },

    {
      id: "caeloria",
      name: "Каелорія",
      level: 50,
      description: "Світ небесних островів."
    },

    {
      id: "noctaris",
      name: "Ноктаріс",
      level: 60,
      description: "Материк ночі та древніх руїн."
    }

  ],

  faculties: [

    {
      id: "ignarius",
      name: "Ігнаріус",
      symbol: "Полум'я",
      color: "#783F39",
      secondaryColor: "#C7A76C",
      founder: "Аурен Ігнаріс",
      mentor: "Даріан Вейлор",
      motto: "Справжня сила народжується з контролю"
    },

    {
      id: "celestar",
      name: "Селестар",
      symbol: "Восьмипроменева зірка",
      color: "#203449",
      secondaryColor: "#C8CED8",
      founder: "Естелія Целар",
      mentor: "Елісія Астрен",
      motto: "За кожною зіркою прихована істина"
    },

    {
      id: "arcanor",
      name: "Арканор",
      symbol: "Магічний кристал",
      color: "#554A70",
      secondaryColor: "#B9B7C2",
      founder: "Каеліус Аркан",
      mentor: "Люціан Веріан",
      motto: "Неможливе — лише нерозгадана таємниця"
    },

    {
      id: "valoris",
      name: "Валоріс",
      symbol: "Крилатий єдиноріг",
      color: "#B58A43",
      secondaryColor: "#F1E5CF",
      founder: "Аерелія Вален",
      mentor: "Адрен Солвейн",
      motto: "Свобода починається там, де зникає страх"
    },

    {
      id: "elvaris",
      name: "Ельваріс",
      symbol: "Дерево життя",
      color: "#294D40",
      secondaryColor: "#C7A76C",
      founder: "Сільвея Ельварен",
      mentor: "Меліора Вердейн",
      motto: "У кожному житті прихована магія"
    }

  ],

  subjects: [
    "Основи магії",
    "Алхімія",
    "Магічна ботаніка",
    "Мистецтво польоту",
    "Магічна зоологія",
    "Магія стихій",
    "Артефакторика",
    "Астральна магія",
    "Захисна магія",
    "Стародавні руни",
    "Історія магії",
    "Магічні ілюзії",
    "Метаморфіка"
  ],

  professions: [
    "Алхімік",
    "Артефактор",
    "Кристалознавець",
    "Астроном",
    "Викладач магії",
    "Магічний захисник",
    "Флорист",
    "Ботанік",
    "Драконолог",
    "Магічний зоолог",
    "Ветеринар",
    "Фермер",
    "Бджоляр",
    "Рибалка",
    "Кондитер",
    "Пекар",
    "Кухар",
    "Дизайнер одягу",
    "Ювелір",
    "Парфумер",
    "Косметолог",
    "Перукар",
    "Архітектор",
    "Коваль",
    "Столяр",
    "Гончар",
    "Реставратор",
    "Дослідник",
    "Картограф",
    "Археолог",
    "Лікар-цілитель",
    "Художник",
    "Музикант",
    "Організатор свят",
    "Торговець"
  ],

  locations: [

    {
      id: "academy",
      name: "Ignarion Magic Academy",
      level: 1
    },

    {
      id: "dormitory",
      name: "Гуртожиток",
      level: 1
    },

    {
      id: "elarion",
      name: "Еларіон",
      level: 1
    },

    {
      id: "forest",
      name: "Зачарований ліс",
      level: 1
    },

    {
      id: "crystal_lake",
      name: "Кришталеве озеро",
      level: 5
    },

    {
      id: "dragon_valley",
      name: "Долина драконів",
      level: 10
    }

  ],

  characters: [

    {
      id: "rector",
      name: "Елеонора Вейл",
      role: "Ректорка академії"
    },

    {
      id: "guardian",
      name: "Астральний хранитель",
      role: "Хранитель вступних випробувань"
    },

    {
      id: "casian",
      name: "Касіан Морель",
      role: "Викладач алхімії"
    },

    {
      id: "liora",
      name: "Ліора Верден",
      role: "Викладачка ботаніки"
    },

    {
      id: "flora",
      name: "Флора Белль",
      role: "Флористка"
    }

  ],

  items: {
    training_mist:{name:'Кристал туману',category:'ingredient',sellable:false},
    magic_energy_potion:{name:'Зілля магічної енергії',category:'potion',sellable:false},
    training_dew: {name:'Кришталева роса (навчальна)',category:'ingredient',sellable:false},
    training_flower: {name:'Місячна квітка (навчальна)',category:'ingredient',sellable:false},
    training_essence: {name:'Світла есенція (навчальна)',category:'ingredient',sellable:false},
    training_vial: {name:'Порожній навчальний флакон',category:'equipment',sellable:false},
    restoration_training_potion: {name: 'Навчальне зілля відновлення', category: 'potion', rarity: 'common', sellable: false},

    compass: {
      name: "Кришталевий компас",
      category: "artifact",
      rarity: "legendary",
      sellable: false
    },

    magic_book: {
      name: "Книга магії",
      category: "book",
      rarity: "common",
      sellable: false
    },

    student_bag: {
      name: "Сумка студента",
      category: "equipment",
      rarity: "common",
      sellable: false
    },

    moon_flower: {
      name: "Місячна квітка",
      category: "ingredient",
      rarity: "uncommon",
      price: 20,
      sellable: true
    },

    stardust: {
      name: "Зоряний пил",
      category: "ingredient",
      rarity: "rare",
      price: 30,
      sellable: true
    },

    crystal_dew: {
      name: "Кришталева роса",
      category: "ingredient",
      rarity: "uncommon",
      price: 15,
      sellable: true
    },

    moonlight_elixir: {
      name: "Еліксир місячного світла",
      category: "potion",
      rarity: "rare",
      price: 100,
      sellable: true
    }

  },

  recipes: [

    {
      id: "moonlight_elixir",
      name: "Еліксир місячного світла",
      ingredients: [
        "moon_flower",
        "stardust",
        "crystal_dew"
      ],
      xpReward: 50,
      coinReward: 15
    }

  ],

  quests: [

    {
      id: "first_compass",
      title: "Поклик Ефіру",
      description:
        "Дізнайся таємницю кришталевого компаса.",
      xpReward: 20,
      coinReward: 10
    },

    {
      id: "academy_arrival",
      title: "Вступ до академії",
      description:
        "Познайомся з Астральним хранителем.",
      xpReward: 30,
      coinReward: 15
    },

    {
      id: "faculty_selection",
      title: "Твій факультет",
      description:
        "Обери один із п'яти факультетів.",
      xpReward: 25,
      coinReward: 10
    }

  ],

  settings: {
    music: 70,
    sound: 80,
    graphics: "high"
  }

};

function getRequiredXP(level) {

  if (level >= GAME_DATA.maxLevel) {
    return 0;
  }

  if (level >= 1 && level <= 9) {
    return GAME_DATA.progression
      .xpRequirements[level - 1];
  }

  return Math.round(
    1800 * Math.pow(1.035, level - 9)
  );

}

// Register alchemy items without overwriting existing item metadata.
for(const [id,ingredient] of Object.entries(window.IGNARION_INGREDIENTS||{})){GAME_DATA.items[id]={...ingredient,...(GAME_DATA.items[id]||{})};}


// Elemental discipline certificate, registered without changing legacy items.
if(!GAME_DATA.items.elemental_certificate) GAME_DATA.items.elemental_certificate={name:"Сертифікат Гармонії чотирьох стихій",category:"certificate",sellable:false,description:"Підтверджує опанування кафедри магії стихій."};
