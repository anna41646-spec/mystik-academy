
"use strict";

const CACHE_PREFIX = "mystic-academy-";
const CACHE_NAME = CACHE_PREFIX + "v0.9.129";

const GAME_FILES = [
  "./gh2/tutor.webp",
  "./gh2/bench.webp", "./garden-class.js?v=09128",
  "./elemental-art/book-1.webp", "./elemental-art/book-2.webp", "./elemental-art/book-3.webp",
  "./elemental-classroom.css?v=09128",
  "./elemental-lessons.js?v=09128",
  "./elemental-store.js?v=09128",
  "./elemental-effects.js?v=09128",
  "./elemental-art/professor-gestures.webp", "./elemental-art/professor-walk.webp",
  "./elemental-art/detail-water.webp", "./elemental-art/detail-fire.webp",
  "./elemental-art/detail-earth.webp", "./elemental-art/detail-air.webp",
  "./elemental-minigames.js?v=09128",
  "./elemental-classroom.js?v=09128",
  "./elemental-art/ELEM-A03-approved.png",
  "./elemental-art/masks.json",
  "./elemental-art/professor-eight-directions.png",
  "./elemental-art/professor-front.png",
  "./elemental-art/fire.png",
  "./elemental-art/earth.png",
  "./elemental-art/air.png",
  "./elemental-art/water.png",
  "./elemental-art/prof-desk.png",
  "./elemental-art/book-table.png",
  "./elemental-art/desk-l1.png",
  "./elemental-art/chair-l1.png",
  "./elemental-art/desk-l2.png",
  "./elemental-art/chair-l2.png",
  "./elemental-art/desk-r1.png",
  "./elemental-art/chair-r1.png",
  "./elemental-art/desk-r2.png",
  "./elemental-art/chair-r2.png",
  "./elemental-art/center-base.png",
  "./elemental-art/center-magic.png",
  "./garden-stations.css?v=09128", "./garden-store.js?v=09128", "./garden-stations.js?v=09129",
  "./lab/teaching.js?v=09128", "./lab/teaching.css?v=09128",
  "./gh2/basket.webp",
  "./gh2/case.webp",
  "./gh2/leaf.webp",
  "./gh2/leftSheet.webp",
  "./gh2/plants1.webp",
  "./gh2/plants2.webp",
  "./gh2/pot.webp",
  "./gh2/rareSheet.webp",
  "./gh2/room.webp",
  "./gh2/scoop.webp",
  "./gh2/seats.webp",
  "./gh2/seed.webp",
  "./gh2/shoot.webp",
  "./gh2/sink1.webp",
  "./gh2/sink2.webp",
  "./gh2/table1.webp",
  "./gh2/table2.webp",
  "./gh2/table3.webp",
  "./gh2/table4.webp",
  "./gh2/table5.webp",
  "./gh2/table6.webp",
  "./gh2/table7.webp",
  "./gh2/teacher.webp",
  "./gh2/tools.webp",
  "./gh2/tray.webp",
  "./gh2/water.webp",
  "./index.html?v=09129",
  "./lab/index.html?v=09129", "./lab/veren.js?v=1", "./lab/veren.css?v=1", "./lab/art/veren.webp",
  "./lab/course.js?v=0993",
  "./lab/engine.js?v=09128",
  "./lab/workshop.js?v=09128",
  "./lab/materials.js?v=09110",
  "./lab/hearth.js?v=09128",
  "./lab/ui.js?v=09128",
  "./lab/style.css?v=09113",
  "./lab/art/base.png",
  "./lab/art/tables.png?v=0993",
  "./lab/art/encyclopedia.png",
  "./lab/art/recipes.png",
  "./lab/art/codex.webp", "./lab/art/miniatures.webp", "./lab/art/atlas.webp",
  "./lab/art/closed-book.png",
  "./lab/art/book-stack.png",
  "./lab/art/flask-round.png",
  "./lab/art/flask-conical.png",
  "./lab/art/flask-tall.png",
  "./lab/art/tube-rack.png",
  "./lab/art/vials.png",
  "./lab/art/bronze-pot.png",
  "./lab/art/copper-pot.png",
  "./lab/art/beam.png",
  "./lab/art/board.png",
  "./lab/art/cork.png",
  "./lab/art/cup.png",
  "./lab/art/diamond.png",
  "./lab/art/dropper.png",
  "./lab/art/filter.png",
  "./lab/art/A-06.png",
  "./lab/art/cutting.png",
  "./lab/art/grinding.png",
  "./lab/art/label.png",
  "./lab/art/leaf.png",
  "./lab/art/mortar.png",
  "./lab/art/pan.png",
  "./lab/art/pestle.png",
  "./lab/art/pieces.png",
  "./lab/art/powder.png",
  "./lab/art/press.png",
  "./lab/art/round.png",
  "./lab/art/sieve.png",
  "./lab/art/still.png",
  "./lab/art/tear.png",
  "./lab/art/weight.png",
  "./style.css?v=082",
  "./data.js?v=09128",
  "./game.js?v=09128",
  "./greenhouse.js?v=09129",
  "./main-dining.js?v=09128",
  "./main-dining-art/mainMap-00.bin?v=09118",
  "./main-dining-art/mainMap-01.bin?v=09118",
  "./main-dining-art/mainMap-02.bin?v=09118",
  "./main-dining-art/mainMap-03.bin?v=09118",
  "./main-dining-art/mainMap-04.bin?v=09118",
  "./main-dining-art/mainMap-05.bin?v=09118",
  "./main-dining-art/mainMap-06.bin?v=09118",
  "./main-dining-art/mainMap-07.bin?v=09118",
  "./main-dining-art/mainMap-08.bin?v=09118",
  "./main-dining-art/mainMap-09.bin?v=09118",
  "./main-dining-art/mainMap-10.bin?v=09118",
  "./main-dining-art/mainMap-11.bin?v=09118",
  "./main-dining-art/mainMap-12.bin?v=09118",
  "./main-dining-art/background-00.bin?v=09118",
  "./main-dining-art/background-01.bin?v=09118",
  "./main-dining-art/background-02.bin?v=09118",
  "./main-dining-art/background-03.bin?v=09118",
  "./main-dining-art/background-04.bin?v=09118",
  "./main-dining-art/background-05.bin?v=09118",
  "./main-dining-art/background-06.bin?v=09118",
  "./main-dining-art/background-07.bin?v=09118",
  "./main-dining-art/background-08.bin?v=09118",
  "./main-dining-art/background-09.bin?v=09118",
  "./main-dining-art/buffet.png?v=09118",
  "./main-dining-art/table1.png?v=09118",
  "./main-dining-art/table2.png?v=09118",
  "./main-dining-art/table3.png?v=09118",
  "./main-dining-art/table4.png?v=09118",
  "./main-dining-art/table5.png?v=09118",
  "./main-dining-art/table6.png?v=09118",
  "./campus-v05.jpg",
  "./library.svg",
  "./academy-walk.js?v=09128",
  "./live-library.js?v=09128",
  "./manifest.json",
  "./professor-npc.js?v=09128", "./professor-pack.json?v=115",
  "./live-potions.js?v=09128",
  "./alchemy-ingredients.js?v=0972","./cauldron-renderer.js?v=09112","./brewing.js?v=09115","./brewing.css?v=09110",
  "./crystal-dew.webp","./moon-flower.webp","./light-essence.webp","./mist-crystal.webp","./vial.webp","./stopper.webp","./SPLASH-009-approved.png?v=31",
  "./library-room-v0924.png",
  "./hero-idle-v0923.png",
  "./library-furniture-v0924.png",
  "./potions-room.png", "./potions-furniture.png", "./campus.svg",
  "./book-basics.png", "./book-art-095.svg",
  ...Array.from({length:6}, (_, i) => "./shelf-" + (i+1) + ".webp"),
  ...[1,2,3,4,5,6,8].map(i => "./cauldron-art-00" + i + ".json?v=0973"),
  "./encyclopedia-v2.2.html"
];

self.PACK={"./SPLASH-009-approved.png":"./SPLASH-009-approved.png?v=a2fbe2adfc949c4645a936ae","./academy-walk.js":"./academy-walk.js?v=1b73fc3da969eb0724253092","./alchemy-ingredients.js":"./alchemy-ingredients.js?v=0972","./book-art-095.svg":"./book-art-095.svg","./book-basics.png":"./book-basics.png?v=c06d7f3c13a0fb8273b2fc13","./brewing.css":"./brewing.css?v=09110","./brewing.js":"./brewing.js?v=09115","./campus-v05.jpg":"./campus-v05.jpg","./campus.svg":"./campus.svg","./cauldron-art-001.json":"./cauldron-art-001.json?v=6cbab4158657e33131a09464","./cauldron-art-002.json":"./cauldron-art-002.json?v=8b06e98e42467f6f19d77dbd","./cauldron-art-003.json":"./cauldron-art-003.json?v=37005f5263bfcfc4c5a43f3e","./cauldron-art-004.json":"./cauldron-art-004.json?v=c5f74ad06cd9379c4ed55662","./cauldron-art-005.json":"./cauldron-art-005.json?v=7ba51520a54ff739d6d738a3","./cauldron-art-006.json":"./cauldron-art-006.json?v=bf19e68868ce6efca703c477","./cauldron-art-008.json":"./cauldron-art-008.json?v=2ce9998f01ff5881829cb6ad","./cauldron-renderer.js":"./cauldron-renderer.js?v=09112","./crystal-dew.webp":"./crystal-dew.webp","./data.js":"./data.js?v=cbdce0bda07dc67458a598ba","./elemental-art/ELEM-A03-approved.png":"./elemental-art/ELEM-A03-approved.png?v=5c03119eb1ca94077237980a","./elemental-art/air.png":"./elemental-art/air.png?v=e1cd43a489029a9a3ef93015","./elemental-art/book-1.webp":"./elemental-art/book-1.webp?v=cdaf3ebb4731b40c213ef3db","./elemental-art/book-2.webp":"./elemental-art/book-2.webp?v=3c37f801a3e1b65af4f713e7","./elemental-art/book-3.webp":"./elemental-art/book-3.webp?v=4b3d076efcf6a67a138cfdcb","./elemental-art/book-table.png":"./elemental-art/book-table.png?v=bd1a137a33bec1fa4a54d0cb","./elemental-art/center-base.png":"./elemental-art/center-base.png?v=fc52ed40ffadbf6cf5d936dd","./elemental-art/center-magic.png":"./elemental-art/center-magic.png?v=22d6c9cd36c16a02192287af","./elemental-art/chair-l1.png":"./elemental-art/chair-l1.png?v=da0fdc47c521f91005653d82","./elemental-art/chair-l2.png":"./elemental-art/chair-l2.png?v=214d391794a770ddf34417b8","./elemental-art/chair-r1.png":"./elemental-art/chair-r1.png?v=7ad5a6fec510f3088da9c3d3","./elemental-art/chair-r2.png":"./elemental-art/chair-r2.png?v=d2be0603c8a844c5f698fd7c","./elemental-art/desk-l1.png":"./elemental-art/desk-l1.png?v=df9eb4ea65e307219c5a6c97","./elemental-art/desk-l2.png":"./elemental-art/desk-l2.png?v=1bdc641d3c76f30be2048000","./elemental-art/desk-r1.png":"./elemental-art/desk-r1.png?v=9d51ff203442224114bd2057","./elemental-art/desk-r2.png":"./elemental-art/desk-r2.png?v=4ff56488b4ab70f644828218","./elemental-art/detail-air.webp":"./elemental-art/detail-air.webp?v=a569f821c9c59cd654f563b3","./elemental-art/detail-earth.webp":"./elemental-art/detail-earth.webp?v=ee85acd93b55037b775f3ced","./elemental-art/detail-fire.webp":"./elemental-art/detail-fire.webp?v=a02ace424b5fe3edf3d36937","./elemental-art/detail-water.webp":"./elemental-art/detail-water.webp?v=171be708783372df42197fe9","./elemental-art/earth.png":"./elemental-art/earth.png?v=46f94166f9d2242783a585cd","./elemental-art/fire.png":"./elemental-art/fire.png?v=1279b2fe94ee23549e75e8e4","./elemental-art/masks.json":"./elemental-art/masks.json?v=24b01790d78cf40d90bb85ec","./elemental-art/prof-desk.png":"./elemental-art/prof-desk.png?v=a05de807de8f584ed59b169d","./elemental-art/professor-eight-directions.png":"./elemental-art/professor-eight-directions.png?v=3b36bd9d1d94900764e30b5e","./elemental-art/professor-front.png":"./elemental-art/professor-front.png?v=10620d1b52bd98ff6d113fa2","./elemental-art/professor-gestures.webp":"./elemental-art/professor-gestures.webp?v=0abe66df10a8ae53a8da6f12","./elemental-art/professor-walk.webp":"./elemental-art/professor-walk.webp?v=97db08ac50878e833c66a741","./elemental-art/water.png":"./elemental-art/water.png?v=3d4da93be3452cc0da09f6af","./elemental-classroom.css":"./elemental-classroom.css?v=383fd7beb968a1e2980f95f0","./elemental-classroom.js":"./elemental-classroom.js?v=a79d7837040514a9bb5a39ce","./elemental-effects.js":"./elemental-effects.js?v=12642e1ad6ab8a51bea09f8a","./elemental-lessons.js":"./elemental-lessons.js?v=2db45e2fd9b9afabe795c847","./elemental-minigames.js":"./elemental-minigames.js?v=bc1045f4254b9b767ba8e8cb","./elemental-store.js":"./elemental-store.js?v=151e8a76d7498047276c6f2b","./encyclopedia-v2.2.html":"./encyclopedia-v2.2.html?v=0313203be22a0a392b84a563","./game.js":"./game.js?v=b6c1eca8ae456d4d3bc66ef0","./garden-class.js":"./garden-class.js?v=11accce9d6104f3b5d3b083d","./garden-stations.css":"./garden-stations.css?v=f35ceec6e4614f7efd0dfed7","./garden-stations.js":"./garden-stations.js?v=031528a0d1c11622839d1b81","./garden-store.js":"./garden-store.js?v=09126","./gh2/basket.webp":"./gh2/basket.webp","./gh2/bench.webp":"./gh2/bench.webp?v=18cb1197c9a6b65932df1f1a","./gh2/case.webp":"./gh2/case.webp","./gh2/leaf.webp":"./gh2/leaf.webp","./gh2/leftSheet.webp":"./gh2/leftSheet.webp","./gh2/plants1.webp":"./gh2/plants1.webp","./gh2/plants2.webp":"./gh2/plants2.webp","./gh2/pot.webp":"./gh2/pot.webp","./gh2/rareSheet.webp":"./gh2/rareSheet.webp","./gh2/room.webp":"./gh2/room.webp","./gh2/scoop.webp":"./gh2/scoop.webp","./gh2/seats.webp":"./gh2/seats.webp","./gh2/seed.webp":"./gh2/seed.webp","./gh2/shoot.webp":"./gh2/shoot.webp","./gh2/sink1.webp":"./gh2/sink1.webp","./gh2/sink2.webp":"./gh2/sink2.webp","./gh2/table1.webp":"./gh2/table1.webp","./gh2/table2.webp":"./gh2/table2.webp","./gh2/table3.webp":"./gh2/table3.webp","./gh2/table4.webp":"./gh2/table4.webp","./gh2/table5.webp":"./gh2/table5.webp","./gh2/table6.webp":"./gh2/table6.webp","./gh2/table7.webp":"./gh2/table7.webp","./gh2/teacher.webp":"./gh2/teacher.webp","./gh2/tools.webp":"./gh2/tools.webp","./gh2/tray.webp":"./gh2/tray.webp","./gh2/water.webp":"./gh2/water.webp","./greenhouse.js":"./greenhouse.js?v=4f58ae124047cdfadae4ab34","./hero-idle-v0923.png":"./hero-idle-v0923.png?v=3fca810f5097e78cb2f8010b","./index.html":"./index.html?v=c541b1f82d9f192053987aa3","./lab/art/A-06.png":"./lab/art/A-06.png?v=143a5ca3345272e267b0c74f","./lab/art/atlas.webp":"./lab/art/atlas.webp","./lab/art/base.png":"./lab/art/base.png?v=57e8f9b4f6aed6a8fd371a8a","./lab/art/beam.png":"./lab/art/beam.png","./lab/art/board.png":"./lab/art/board.png?v=a546aa24cad2bcaeffdf3487","./lab/art/book-stack.png":"./lab/art/book-stack.png?v=642ae43cf1a2642a6518e5be","./lab/art/bronze-pot.png":"./lab/art/bronze-pot.png?v=836bd4ef2b367d17a661d1a7","./lab/art/closed-book.png":"./lab/art/closed-book.png?v=13ef1e1c135346579eba6033","./lab/art/codex.webp":"./lab/art/codex.webp","./lab/art/copper-pot.png":"./lab/art/copper-pot.png?v=6c25d7458ad85af50ff13e33","./lab/art/cork.png":"./lab/art/cork.png?v=97fc1daeb1b2ee5905a65b17","./lab/art/cup.png":"./lab/art/cup.png?v=9e0023ed75fa0b0860adebbf","./lab/art/cutting.png":"./lab/art/cutting.png?v=83b32810bd58a2cbb2c8829f","./lab/art/diamond.png":"./lab/art/diamond.png?v=2059122fa1761f6c48df0b12","./lab/art/dropper.png":"./lab/art/dropper.png","./lab/art/encyclopedia.png":"./lab/art/encyclopedia.png?v=3876c58c5ec911cf2f8b0110","./lab/art/filter.png":"./lab/art/filter.png?v=1b929590d9f5fa00cb9a3aba","./lab/art/flask-conical.png":"./lab/art/flask-conical.png","./lab/art/flask-round.png":"./lab/art/flask-round.png","./lab/art/flask-tall.png":"./lab/art/flask-tall.png?v=9120c9b2068047c63c303b6a","./lab/art/grinding.png":"./lab/art/grinding.png?v=9bce2d06d44f13e07497a0f6","./lab/art/label.png":"./lab/art/label.png?v=8ac23f0852357af0bda430d9","./lab/art/leaf.png":"./lab/art/leaf.png?v=665bfb82791444d76261caa8","./lab/art/miniatures.webp":"./lab/art/miniatures.webp","./lab/art/mortar.png":"./lab/art/mortar.png?v=8582890bc32a6e6995152341","./lab/art/pan.png":"./lab/art/pan.png?v=615f5f2668383ad909a6f23e","./lab/art/pestle.png":"./lab/art/pestle.png?v=81b853b1379c3abe66c4e354","./lab/art/pieces.png":"./lab/art/pieces.png?v=4fa82ff4762a92b2242ad016","./lab/art/powder.png":"./lab/art/powder.png?v=ea27dd5725b4030abefe17ea","./lab/art/press.png":"./lab/art/press.png?v=c9df8c58abd18f772bb2bd62","./lab/art/recipes.png":"./lab/art/recipes.png?v=d783220490e5916a5899a6f5","./lab/art/round.png":"./lab/art/round.png?v=581a5f1ec19b130f6c48a338","./lab/art/sieve.png":"./lab/art/sieve.png?v=8a2b1df1ecc86ec376cb80b3","./lab/art/still.png":"./lab/art/still.png?v=41f5e638bab8d55a2f60c8d1","./lab/art/tables.png":"./lab/art/tables.png?v=4a7aa4abbb189026db27110e","./lab/art/tear.png":"./lab/art/tear.png?v=93afbbf53a570a428b3f9e06","./lab/art/tube-rack.png":"./lab/art/tube-rack.png?v=550558be2fbc927ad8dc484e","./lab/art/veren.webp":"./lab/art/veren.webp?v=5333e95300f37c871d1a77c4","./lab/art/vials.png":"./lab/art/vials.png?v=828ac14b40ddcff395b1120d","./lab/art/weight.png":"./lab/art/weight.png?v=60da664457a689bcf481c4ea","./lab/course.js":"./lab/course.js?v=0993","./lab/engine.js":"./lab/engine.js?v=09126","./lab/hearth.js":"./lab/hearth.js?v=bb0d7132d4dbb2717a4181f1","./lab/index.html":"./lab/index.html?v=18be66863304a80804f97050","./lab/materials.js":"./lab/materials.js?v=09110","./lab/style.css":"./lab/style.css?v=09113","./lab/teaching.css":"./lab/teaching.css?v=09126","./lab/teaching.js":"./lab/teaching.js?v=09126","./lab/ui.js":"./lab/ui.js?v=1083d2dec64d0b5973325602","./lab/veren.css":"./lab/veren.css?v=1a43aadafd295ecbe11360d7","./lab/veren.js":"./lab/veren.js?v=c9496d08d8136160f4798c2e","./lab/workshop.js":"./lab/workshop.js?v=09126","./library-furniture-v0924.png":"./library-furniture-v0924.png?v=96826c27f3c5b846c2cf5b2d","./library-room-v0924.png":"./library-room-v0924.png?v=23ecb194a13c191d2464ed14","./library.svg":"./library.svg","./light-essence.webp":"./light-essence.webp","./live-library.js":"./live-library.js?v=91e25399ed3500357764bb1b","./live-potions.js":"./live-potions.js?v=cef107f62e7d28f3cb335fee","./main-dining-art/background-00.bin":"./main-dining-art/background-00.bin?v=09118","./main-dining-art/background-01.bin":"./main-dining-art/background-01.bin?v=09118","./main-dining-art/background-02.bin":"./main-dining-art/background-02.bin?v=09118","./main-dining-art/background-03.bin":"./main-dining-art/background-03.bin?v=09118","./main-dining-art/background-04.bin":"./main-dining-art/background-04.bin?v=09118","./main-dining-art/background-05.bin":"./main-dining-art/background-05.bin?v=09118","./main-dining-art/background-06.bin":"./main-dining-art/background-06.bin?v=09118","./main-dining-art/background-07.bin":"./main-dining-art/background-07.bin?v=09118","./main-dining-art/background-08.bin":"./main-dining-art/background-08.bin?v=09118","./main-dining-art/background-09.bin":"./main-dining-art/background-09.bin?v=09118","./main-dining-art/buffet.png":"./main-dining-art/buffet.png?v=90172ec7868acc9809f5a325","./main-dining-art/mainMap-00.bin":"./main-dining-art/mainMap-00.bin?v=09118","./main-dining-art/mainMap-01.bin":"./main-dining-art/mainMap-01.bin?v=09118","./main-dining-art/mainMap-02.bin":"./main-dining-art/mainMap-02.bin?v=09118","./main-dining-art/mainMap-03.bin":"./main-dining-art/mainMap-03.bin?v=09118","./main-dining-art/mainMap-04.bin":"./main-dining-art/mainMap-04.bin?v=09118","./main-dining-art/mainMap-05.bin":"./main-dining-art/mainMap-05.bin?v=09118","./main-dining-art/mainMap-06.bin":"./main-dining-art/mainMap-06.bin?v=09118","./main-dining-art/mainMap-07.bin":"./main-dining-art/mainMap-07.bin?v=09118","./main-dining-art/mainMap-08.bin":"./main-dining-art/mainMap-08.bin?v=09118","./main-dining-art/mainMap-09.bin":"./main-dining-art/mainMap-09.bin?v=09118","./main-dining-art/mainMap-10.bin":"./main-dining-art/mainMap-10.bin?v=09118","./main-dining-art/mainMap-11.bin":"./main-dining-art/mainMap-11.bin?v=09118","./main-dining-art/mainMap-12.bin":"./main-dining-art/mainMap-12.bin?v=09118","./main-dining-art/table1.png":"./main-dining-art/table1.png?v=09118","./main-dining-art/table2.png":"./main-dining-art/table2.png?v=e852c7246ae31107baf84458","./main-dining-art/table3.png":"./main-dining-art/table3.png?v=3f7befc62e2f95cbf4ded9f6","./main-dining-art/table4.png":"./main-dining-art/table4.png?v=31a1e1e1a648368fff0fdd4b","./main-dining-art/table5.png":"./main-dining-art/table5.png?v=ac386a3bab61b1723fc91957","./main-dining-art/table6.png":"./main-dining-art/table6.png?v=b60a6af61ec6981d78174f9e","./main-dining.js":"./main-dining.js?v=1e4905fe2c49b30031d7ef75","./manifest.json":"./manifest.json?v=96637c278384e7a407cb0b13","./media/004f8b94a706bd313495e80eb3c826f6e7b3ad7ea37692ad3b4c26e2dd1a6864.webp":"./media/004f8b94a706bd313495e80eb3c826f6e7b3ad7ea37692ad3b4c26e2dd1a6864.webp?v=004f8b94a706bd313495e80e","./media/057d3e2822248bc432d270ec6b6e1c1a53bb2cf62fa313c5c18de8955d5595d0.webp":"./media/057d3e2822248bc432d270ec6b6e1c1a53bb2cf62fa313c5c18de8955d5595d0.webp?v=057d3e2822248bc432d270ec","./media/09db99e2e16dc5054d3c422cf6dd1e735c5f2ca1f770ebc79b23e3a8a76c46f3.webp":"./media/09db99e2e16dc5054d3c422cf6dd1e735c5f2ca1f770ebc79b23e3a8a76c46f3.webp?v=09db99e2e16dc5054d3c422c","./media/0bbdce652b62cc60dbe99bf0ccea02a68a92796edaba06c4c04c8c366f595907.webp":"./media/0bbdce652b62cc60dbe99bf0ccea02a68a92796edaba06c4c04c8c366f595907.webp?v=0bbdce652b62cc60dbe99bf0","./media/1020684e80b47271d2dac06ff8b67aa19eb076d6b3d2fdac8e47844e093d7f8c.webp":"./media/1020684e80b47271d2dac06ff8b67aa19eb076d6b3d2fdac8e47844e093d7f8c.webp?v=1020684e80b47271d2dac06f","./media/16795b282b8d0e82ef2ce9f359c2cafffb4bd4534691e4093fae2210e2bde80f.webp":"./media/16795b282b8d0e82ef2ce9f359c2cafffb4bd4534691e4093fae2210e2bde80f.webp?v=16795b282b8d0e82ef2ce9f3","./media/18520745edef3b12426c192efc70f8e0fe11e81dbfae3cdb860250cea6207a63.webp":"./media/18520745edef3b12426c192efc70f8e0fe11e81dbfae3cdb860250cea6207a63.webp?v=18520745edef3b12426c192e","./media/2339f778a99fb5c28af367810e117019c3802167aaa78c667c0a6dd53c9e380a.webp":"./media/2339f778a99fb5c28af367810e117019c3802167aaa78c667c0a6dd53c9e380a.webp?v=2339f778a99fb5c28af36781","./media/26f6a454e65ad58aa0946a6b8beec0216735bd95cebe9aba10b9d8d2c6df577e.webp":"./media/26f6a454e65ad58aa0946a6b8beec0216735bd95cebe9aba10b9d8d2c6df577e.webp?v=26f6a454e65ad58aa0946a6b","./media/292a648512dc0c7fc81af775b60a2112009c7c79a5419f982d5528271296b8aa.webp":"./media/292a648512dc0c7fc81af775b60a2112009c7c79a5419f982d5528271296b8aa.webp?v=292a648512dc0c7fc81af775","./media/2dd09ddc66ebd4eb17b86bfe60cc96b9e1c9bd40eabf571f37e9dcbce5175925.webp":"./media/2dd09ddc66ebd4eb17b86bfe60cc96b9e1c9bd40eabf571f37e9dcbce5175925.webp?v=2dd09ddc66ebd4eb17b86bfe","./media/30bdf0ba2c8d90decb45dd0b3963b6a81b49c8805e7907e8136266a74685365e.webp":"./media/30bdf0ba2c8d90decb45dd0b3963b6a81b49c8805e7907e8136266a74685365e.webp?v=30bdf0ba2c8d90decb45dd0b","./media/3a6f63127ad314094f783172d35b9aac46ebc2ac8afb177fa9b944fec43df114.webp":"./media/3a6f63127ad314094f783172d35b9aac46ebc2ac8afb177fa9b944fec43df114.webp?v=3a6f63127ad314094f783172","./media/3f38adc9f3e61842329a3dd406e14ffe9c2d802eda447a6c697e7aa8c325c637.webp":"./media/3f38adc9f3e61842329a3dd406e14ffe9c2d802eda447a6c697e7aa8c325c637.webp?v=3f38adc9f3e61842329a3dd4","./media/45acabebf09be2fa18c88af97e103507c73cd50fbe2c6116dfdf667efbf27d59.webp":"./media/45acabebf09be2fa18c88af97e103507c73cd50fbe2c6116dfdf667efbf27d59.webp?v=45acabebf09be2fa18c88af9","./media/47f8c0ce8bbed99bb8c26b054ff2c1582c0829344d9284b78679318e4b7b70f3.webp":"./media/47f8c0ce8bbed99bb8c26b054ff2c1582c0829344d9284b78679318e4b7b70f3.webp?v=47f8c0ce8bbed99bb8c26b05","./media/4f7fa47ae432d413ecc5a014715a3f931f627bd60e0e930d6e7bfa992eabb0bc.webp":"./media/4f7fa47ae432d413ecc5a014715a3f931f627bd60e0e930d6e7bfa992eabb0bc.webp?v=4f7fa47ae432d413ecc5a014","./media/55afbefe13b40823bb3aba81af13d0d78e3785530686d8e52abcca96aedfbd1c.webp":"./media/55afbefe13b40823bb3aba81af13d0d78e3785530686d8e52abcca96aedfbd1c.webp?v=55afbefe13b40823bb3aba81","./media/56bceefb38fe870bcdbdd6a857463f864060d69964c46a288c8e91aab22335df.webp":"./media/56bceefb38fe870bcdbdd6a857463f864060d69964c46a288c8e91aab22335df.webp?v=56bceefb38fe870bcdbdd6a8","./media/5c1b5cf2bb57ecd75194e17f9113e9c2670583637ccc410be06d0bbbc886d1a1.webp":"./media/5c1b5cf2bb57ecd75194e17f9113e9c2670583637ccc410be06d0bbbc886d1a1.webp?v=5c1b5cf2bb57ecd75194e17f","./media/5d1aba4ab948f1f21e40169b85c65c7d793f6ce828cd928dae2e44c3434e7a28.webp":"./media/5d1aba4ab948f1f21e40169b85c65c7d793f6ce828cd928dae2e44c3434e7a28.webp?v=5d1aba4ab948f1f21e40169b","./media/5dc43278f60f2a588be0327e64894142637ccdb49ff8e44931142cf078691e47.webp":"./media/5dc43278f60f2a588be0327e64894142637ccdb49ff8e44931142cf078691e47.webp?v=5dc43278f60f2a588be0327e","./media/610407d227f1c4b6c1a0fde45823a60022c858fc0fe9c04de4ab3e66ac297fe6.webp":"./media/610407d227f1c4b6c1a0fde45823a60022c858fc0fe9c04de4ab3e66ac297fe6.webp?v=610407d227f1c4b6c1a0fde4","./media/61fa2fcd2c0f48d68ae73c892c0979f6e36000dd57cd1b3e04f66d681aaf346d.webp":"./media/61fa2fcd2c0f48d68ae73c892c0979f6e36000dd57cd1b3e04f66d681aaf346d.webp?v=61fa2fcd2c0f48d68ae73c89","./media/63212ee6c92c774175da8dfbfa943ff43da1b26111552c19bd7b25f7e90ee8d2.webp":"./media/63212ee6c92c774175da8dfbfa943ff43da1b26111552c19bd7b25f7e90ee8d2.webp?v=63212ee6c92c774175da8dfb","./media/694a70043f678743ac394b812b4c1f843581ab1c1ce461607574167f745e427a.webp":"./media/694a70043f678743ac394b812b4c1f843581ab1c1ce461607574167f745e427a.webp?v=694a70043f678743ac394b81","./media/6b0f41a3b64d755b5f8008a94c0384a15707167cd0a108dca39b134ea7aec78d.webp":"./media/6b0f41a3b64d755b5f8008a94c0384a15707167cd0a108dca39b134ea7aec78d.webp?v=6b0f41a3b64d755b5f8008a9","./media/6cb6d56eae509f931972695f1aaf2a67e1c71d98583ef10e8ff31751c98eb745.webp":"./media/6cb6d56eae509f931972695f1aaf2a67e1c71d98583ef10e8ff31751c98eb745.webp?v=6cb6d56eae509f931972695f","./media/75314d5d403c73252314d547701b289ed5088f2c5b930f08bae040034b586e67.webp":"./media/75314d5d403c73252314d547701b289ed5088f2c5b930f08bae040034b586e67.webp?v=75314d5d403c73252314d547","./media/77bf0a3527a90c4db097a9728bf5c802290d0686688e93b66d76fceaa9a04765.webp":"./media/77bf0a3527a90c4db097a9728bf5c802290d0686688e93b66d76fceaa9a04765.webp?v=77bf0a3527a90c4db097a972","./media/78412473aec9566d639596b4f18436526aed20588247fa57149f03d17b4bea94.webp":"./media/78412473aec9566d639596b4f18436526aed20588247fa57149f03d17b4bea94.webp?v=78412473aec9566d639596b4","./media/7e2016a354cdf9437c6a5e9326769ce5975e50d3430d3f211c292c42be867926.webp":"./media/7e2016a354cdf9437c6a5e9326769ce5975e50d3430d3f211c292c42be867926.webp?v=7e2016a354cdf9437c6a5e93","./media/8247eebb17019ac95691609aa19dcad6bf6d80fe55bb9b1ed79fbce76cfb4f19.webp":"./media/8247eebb17019ac95691609aa19dcad6bf6d80fe55bb9b1ed79fbce76cfb4f19.webp?v=8247eebb17019ac95691609a","./media/826e5f4170f061ecfd71ca98fe52c793e2311550c4bc3d0380b5f0bca70b1d95.webp":"./media/826e5f4170f061ecfd71ca98fe52c793e2311550c4bc3d0380b5f0bca70b1d95.webp?v=826e5f4170f061ecfd71ca98","./media/86357030c4b7900d163c5f0b49f25b3c482a0d86f704bac7f3f6d0cbd2773294.webp":"./media/86357030c4b7900d163c5f0b49f25b3c482a0d86f704bac7f3f6d0cbd2773294.webp?v=86357030c4b7900d163c5f0b","./media/8847d9b6d85cbd83525def3ea50dac453e52156f34740dec68fea30298b9a6f4.webp":"./media/8847d9b6d85cbd83525def3ea50dac453e52156f34740dec68fea30298b9a6f4.webp?v=8847d9b6d85cbd83525def3e","./media/898ec77c50a6e479e375af0349239b8a210cd40275aa13822255c5d1a68aa6a5.webp":"./media/898ec77c50a6e479e375af0349239b8a210cd40275aa13822255c5d1a68aa6a5.webp?v=898ec77c50a6e479e375af03","./media/899bc951aa4e05a00901da24d16d0620e0d9c49c7bd19dc736800238435eba64.webp":"./media/899bc951aa4e05a00901da24d16d0620e0d9c49c7bd19dc736800238435eba64.webp?v=899bc951aa4e05a00901da24","./media/8af39e15756f6a1ef9940f415dc570b19f93ce8fd8f99405a911de43d55e2092.webp":"./media/8af39e15756f6a1ef9940f415dc570b19f93ce8fd8f99405a911de43d55e2092.webp?v=8af39e15756f6a1ef9940f41","./media/8d3118cbd175a706fe45bd4cacfa66f73fa343234c3537f84dc016a785f90adf.webp":"./media/8d3118cbd175a706fe45bd4cacfa66f73fa343234c3537f84dc016a785f90adf.webp?v=8d3118cbd175a706fe45bd4c","./media/917b77bd481a40a7c9e6f0fdfe2d2a8bd25175f3e4fcb29ec5ba0c833dff5def.webp":"./media/917b77bd481a40a7c9e6f0fdfe2d2a8bd25175f3e4fcb29ec5ba0c833dff5def.webp?v=917b77bd481a40a7c9e6f0fd","./media/945a7e2c4c2d9d8fd95fc5ad24896155b2205bed1e918f5608c5976cbc0d4d8f.webp":"./media/945a7e2c4c2d9d8fd95fc5ad24896155b2205bed1e918f5608c5976cbc0d4d8f.webp?v=945a7e2c4c2d9d8fd95fc5ad","./media/9573a634df2b4764bfba114a64ca4e10ed703c550bc6e9a32e325acfc281c67a.webp":"./media/9573a634df2b4764bfba114a64ca4e10ed703c550bc6e9a32e325acfc281c67a.webp?v=9573a634df2b4764bfba114a","./media/9684037a753007af40234570c74f8839f286a777c4aedca418b0b89d5b5f7139.webp":"./media/9684037a753007af40234570c74f8839f286a777c4aedca418b0b89d5b5f7139.webp?v=9684037a753007af40234570","./media/98af6766c244365726b0098f2a09dde0a9b7c228d6625e9ac427c8282dcee6a4.webp":"./media/98af6766c244365726b0098f2a09dde0a9b7c228d6625e9ac427c8282dcee6a4.webp?v=98af6766c244365726b0098f","./media/9b6d21a80bdc62204386761730660bd5a273f0c38a73d8789b09d3836a3b4dea.webp":"./media/9b6d21a80bdc62204386761730660bd5a273f0c38a73d8789b09d3836a3b4dea.webp?v=9b6d21a80bdc622043867617","./media/9d7df6fa45ef61b8321e87f9469c4523e8cb333c8e263fe51e2ce4ac9ad6013b.webp":"./media/9d7df6fa45ef61b8321e87f9469c4523e8cb333c8e263fe51e2ce4ac9ad6013b.webp?v=9d7df6fa45ef61b8321e87f9","./media/9dd7a2d63e604e20b3fe6a248f715c082aa5e4a39363cba29d477dcf085ef5f2.webp":"./media/9dd7a2d63e604e20b3fe6a248f715c082aa5e4a39363cba29d477dcf085ef5f2.webp?v=9dd7a2d63e604e20b3fe6a24","./media/a7cd227b75b6b9e0441ff78104afe5df770c68a8678b38506f01ac04c05a837b.webp":"./media/a7cd227b75b6b9e0441ff78104afe5df770c68a8678b38506f01ac04c05a837b.webp?v=a7cd227b75b6b9e0441ff781","./media/ac335b4669f7d6adc7d9e0129aa2e7bba0c9b0dfc07e80eb8cd0f1b82666b163.webp":"./media/ac335b4669f7d6adc7d9e0129aa2e7bba0c9b0dfc07e80eb8cd0f1b82666b163.webp?v=ac335b4669f7d6adc7d9e012","./media/b0e8a2f37f052d2aedb85b86f2252196a626532ab7e394c616219345390bbca7.webp":"./media/b0e8a2f37f052d2aedb85b86f2252196a626532ab7e394c616219345390bbca7.webp?v=b0e8a2f37f052d2aedb85b86","./media/b35bfd1a57da5b3678db8785bd3bfad931f4c22a4510150bd397977a93da8b50.webp":"./media/b35bfd1a57da5b3678db8785bd3bfad931f4c22a4510150bd397977a93da8b50.webp?v=b35bfd1a57da5b3678db8785","./media/b99e28df71d1f14f1306565a188707612234563bffb9efcd2713b8fd8f2234be.webp":"./media/b99e28df71d1f14f1306565a188707612234563bffb9efcd2713b8fd8f2234be.webp?v=b99e28df71d1f14f1306565a","./media/bbf4085309f84a2ab28d218a75e0ce893a9061e599ab1e08be0df74686ef14f2.webp":"./media/bbf4085309f84a2ab28d218a75e0ce893a9061e599ab1e08be0df74686ef14f2.webp?v=bbf4085309f84a2ab28d218a","./media/be108606811fc1b056c537e16b79fe3675ea7fd2f1d54f46ebcc91a88f175821.webp":"./media/be108606811fc1b056c537e16b79fe3675ea7fd2f1d54f46ebcc91a88f175821.webp?v=be108606811fc1b056c537e1","./media/c1c857aaf8a3b389b402626cdb61aa70f1554b77e4c922c327a3c2712d493902.webp":"./media/c1c857aaf8a3b389b402626cdb61aa70f1554b77e4c922c327a3c2712d493902.webp?v=c1c857aaf8a3b389b402626c","./media/cc8baaf28f3b88c883c15a04497f49bed2f8d2d990f1237624226841ed4bffae.webp":"./media/cc8baaf28f3b88c883c15a04497f49bed2f8d2d990f1237624226841ed4bffae.webp?v=cc8baaf28f3b88c883c15a04","./media/cc99a4dbf708911bf9ca49d93b30c0b3401bea6c3e3cbc5229629dfbe94f3df6.webp":"./media/cc99a4dbf708911bf9ca49d93b30c0b3401bea6c3e3cbc5229629dfbe94f3df6.webp?v=cc99a4dbf708911bf9ca49d9","./media/ce9c7f1dcd9d56e47a01b95fdd6822dabaa00ad33a6da8517a2d4dbdb5b609e4.webp":"./media/ce9c7f1dcd9d56e47a01b95fdd6822dabaa00ad33a6da8517a2d4dbdb5b609e4.webp?v=ce9c7f1dcd9d56e47a01b95f","./media/d183d0ad0eba186d84dbd20fbc7e2f7c7260dd58da1b4036542defd5f4f67b6e.webp":"./media/d183d0ad0eba186d84dbd20fbc7e2f7c7260dd58da1b4036542defd5f4f67b6e.webp?v=d183d0ad0eba186d84dbd20f","./media/d4f4589aeb3f996ea7bb809e40260b06dddc8cbb9bc4f19ef7fcc3cf3ed890a5.webp":"./media/d4f4589aeb3f996ea7bb809e40260b06dddc8cbb9bc4f19ef7fcc3cf3ed890a5.webp?v=d4f4589aeb3f996ea7bb809e","./media/da614b88ff4b3b8d9fad3c3352da7569f8c580a99b6f47e58b27b8d1bd0aa816.webp":"./media/da614b88ff4b3b8d9fad3c3352da7569f8c580a99b6f47e58b27b8d1bd0aa816.webp?v=da614b88ff4b3b8d9fad3c33","./media/da8c82aa91a4bd1df394dec4bf011ffce9ba690c6b243723ea5d3e5f26687b45.webp":"./media/da8c82aa91a4bd1df394dec4bf011ffce9ba690c6b243723ea5d3e5f26687b45.webp?v=da8c82aa91a4bd1df394dec4","./media/e7f08695c40982138ec7bcb1b727c98ae96c8aaa67a29bc42f4ff0fff2d0780f.webp":"./media/e7f08695c40982138ec7bcb1b727c98ae96c8aaa67a29bc42f4ff0fff2d0780f.webp?v=e7f08695c40982138ec7bcb1","./media/e8724e032758b58a993f2ac5cd3a24fe30732d468adc782ec7831f98732529bc.webp":"./media/e8724e032758b58a993f2ac5cd3a24fe30732d468adc782ec7831f98732529bc.webp?v=e8724e032758b58a993f2ac5","./media/e8ae470f137d53ef3e1b01e82e0f8b361530e8ded2df0c7b874221791f69edf2.webp":"./media/e8ae470f137d53ef3e1b01e82e0f8b361530e8ded2df0c7b874221791f69edf2.webp?v=e8ae470f137d53ef3e1b01e8","./media/f309e175857c5198d2917b783689c8570efc7204cb553fd3f9d301d724e18300.webp":"./media/f309e175857c5198d2917b783689c8570efc7204cb553fd3f9d301d724e18300.webp?v=f309e175857c5198d2917b78","./media/f9014d960d6a6893fcb009a50f926f195fc4b45bfe095b467cdd36812892848b.webp":"./media/f9014d960d6a6893fcb009a50f926f195fc4b45bfe095b467cdd36812892848b.webp?v=f9014d960d6a6893fcb009a5","./media/fda75e8cff7eeec94b56b3adee5fcaf8c52f69eeccc437c3b0d0d9429f80814e.webp":"./media/fda75e8cff7eeec94b56b3adee5fcaf8c52f69eeccc437c3b0d0d9429f80814e.webp?v=fda75e8cff7eeec94b56b3ad","./mist-crystal.webp":"./mist-crystal.webp","./moon-flower.webp":"./moon-flower.webp","./potions-furniture.png":"./potions-furniture.png?v=5c58963009ca99d1c0371f60","./potions-room.png":"./potions-room.png?v=10ec0067e2e56d6918bfba47","./professor-npc.js":"./professor-npc.js?v=1eefc0325dee636509bfe392","./professor-pack.json":"./professor-pack.json?v=115","./shelf-1.webp":"./shelf-1.webp","./shelf-2.webp":"./shelf-2.webp","./shelf-3.webp":"./shelf-3.webp","./shelf-4.webp":"./shelf-4.webp","./shelf-5.webp":"./shelf-5.webp","./shelf-6.webp":"./shelf-6.webp","./stopper.webp":"./stopper.webp","./style.css":"./style.css?v=082","./vial.webp":"./vial.webp","./gh2/tutor.webp":"./gh2/tutor.webp?v=019daa9771b10b6067d68b0a"};
self.HASHES={"./SPLASH-009-approved.png":"a2fbe2adfc949c4645a936aec88b948bccd2a8f739f25d1a8ed4c2d09ee66a60","./academy-walk.js":"1b73fc3da969eb07242530923693592ade0b34de6ca8605194c624ae60e423a0","./alchemy-ingredients.js":"02c245ae2c5b90d8a7e47a8000fff722526c6b2fc5a04753211687affc45a0b5","./book-art-095.svg":"34a98370b4b1c0cd64233ca8fffbcb7e1c0740e693497d4d609ccd8c5cea341f","./book-basics.png":"c06d7f3c13a0fb8273b2fc130defc8ee716b4a48f23dc50860c58f3a17247ca6","./brewing.css":"664d5e9be13f009630fa64d6aa7f6ada37146dca1d32a9d8c3acb41b9bb8abdf","./brewing.js":"62ee4840dc8ed93eccc3dba15de36c351d42bd058b7ce7ca16c531209a6fb06f","./campus-v05.jpg":"622dec5d5c9dfdb3f55168d25465420b16d9b9a74ba63f24e1da8603ad680664","./campus.svg":"7dba3e4538a550544dc4043701454c7155167c538429c9a668292a9146ed391e","./cauldron-art-001.json":"6cbab4158657e33131a09464f0b0ad60de09a2b3e7de02b897138c089560b5f9","./cauldron-art-002.json":"8b06e98e42467f6f19d77dbdb4d4df5b09bb2229ce134f9ac4d898201e63224a","./cauldron-art-003.json":"37005f5263bfcfc4c5a43f3e01c2eb2b56b43a9e71fea6df03365789e6673bca","./cauldron-art-004.json":"c5f74ad06cd9379c4ed55662c53818ba050833c3ffc832860f35df1e3fd2641a","./cauldron-art-005.json":"7ba51520a54ff739d6d738a36ec5e61ab88c33db5b28fe238e657185434d8eb3","./cauldron-art-006.json":"bf19e68868ce6efca703c477764c1cabaf90ba16e2bf5fefdfdc1fae1167e6e8","./cauldron-art-008.json":"2ce9998f01ff5881829cb6ad460ebf20481f3cd138804adacfc2ed1c18b1fd03","./cauldron-renderer.js":"3c325975fcec92261c06f965d2a1ec2e79e48a20c8b4bb72f0824a6a0fa271b5","./crystal-dew.webp":"c17d68fb79fdafcd338cc3a37dc1c0bb9caa6531d8468e3745568f947b9910a9","./data.js":"cbdce0bda07dc67458a598ba69930fc4293dadf42c2d12cda21f501133b568e9","./elemental-art/ELEM-A03-approved.png":"5c03119eb1ca94077237980aed817a2b4d0d00cd990742078d11aeb8327a5076","./elemental-art/air.png":"e1cd43a489029a9a3ef93015a412f31e41ab3f10dff8ac2b1927d0c0de280082","./elemental-art/book-1.webp":"cdaf3ebb4731b40c213ef3dbabcb626f996ceab1d0faec94ead99f35c0995756","./elemental-art/book-2.webp":"3c37f801a3e1b65af4f713e7486df821ebb138826d2775e19eeef589e56f032e","./elemental-art/book-3.webp":"4b3d076efcf6a67a138cfdcbd5cf8d4fb1d084a8637d69ec15884a7d5017bb85","./elemental-art/book-table.png":"bd1a137a33bec1fa4a54d0cbffb5724bbf730b68d5482f23498e65fd711b7a4b","./elemental-art/center-base.png":"fc52ed40ffadbf6cf5d936ddf81d6f59e74173fc19c06c8a644e095f3134dfb8","./elemental-art/center-magic.png":"22d6c9cd36c16a02192287af09554b654b92a6c7cb8b63118d2c5ac3c64d91ef","./elemental-art/chair-l1.png":"da0fdc47c521f91005653d828b9789d0e385058ded25e10ef2a3df98b422e46b","./elemental-art/chair-l2.png":"214d391794a770ddf34417b85c16ac4cc86fd5ab68aebb5fa5e8f9f73c2b2e86","./elemental-art/chair-r1.png":"7ad5a6fec510f3088da9c3d3eaf0ddba0f7c96dd1f58c02a280aadc99d3b013c","./elemental-art/chair-r2.png":"d2be0603c8a844c5f698fd7c42b35b2de5d01e17b5bc853c917d8d1c86d1c9c8","./elemental-art/desk-l1.png":"df9eb4ea65e307219c5a6c97c0b6e01131621bd19f0aa394395e8036d0b8cf73","./elemental-art/desk-l2.png":"1bdc641d3c76f30be2048000a5ce3483470a29664bef5f5ccfd4100f3e719cf3","./elemental-art/desk-r1.png":"9d51ff203442224114bd20572c2389a41fa9fecd93dc1c38f7ea52d961eb9606","./elemental-art/desk-r2.png":"4ff56488b4ab70f644828218fe9a9b56047c295f6b4504cab63e1525f81d089b","./elemental-art/detail-air.webp":"a569f821c9c59cd654f563b3e0d5ce105eb1054411c5f1b4b62f62949f212736","./elemental-art/detail-earth.webp":"ee85acd93b55037b775f3ceddddc153ac9958d78b24eba454f4f2dfa5c988cee","./elemental-art/detail-fire.webp":"a02ace424b5fe3edf3d36937c7a883e860a27332c74e9df05ba3064240772a49","./elemental-art/detail-water.webp":"171be708783372df42197fe94adc9869c8166063b192e0b948bcb3f1bae1008e","./elemental-art/earth.png":"46f94166f9d2242783a585cdca92bd411187945a630bc8555cb291fce7192ecc","./elemental-art/fire.png":"1279b2fe94ee23549e75e8e44a416d63f1a1a81d1308089efe2cea4f664fad54","./elemental-art/masks.json":"24b01790d78cf40d90bb85ecee9dea8d0f73e6802023035ed25d98ae2030424a","./elemental-art/prof-desk.png":"a05de807de8f584ed59b169d9f1e8ba78a9786762acc8a82b0579050af0a2a88","./elemental-art/professor-eight-directions.png":"3b36bd9d1d94900764e30b5edf2bc9a790bacc7d7ad30f14ba3890fa3cc5e1f8","./elemental-art/professor-front.png":"10620d1b52bd98ff6d113fa2937153df45312514f7f1befdc7f6f1d317320e41","./elemental-art/professor-gestures.webp":"0abe66df10a8ae53a8da6f12c813b307cd4556b6c617bbd84783c252031d6f11","./elemental-art/professor-walk.webp":"97db08ac50878e833c66a741e9426654646fc639f7b2ab232963ea841563e2a6","./elemental-art/water.png":"3d4da93be3452cc0da09f6afa61d7cf67e742eef030d19308c59219cbe7cdae5","./elemental-classroom.css":"383fd7beb968a1e2980f95f0548067b9ca3f50fbb215dac9e24b9558069a36f5","./elemental-classroom.js":"a79d7837040514a9bb5a39ce4c25ce58c6a7361b4c12ff4fcd0336b93132cc2a","./elemental-effects.js":"12642e1ad6ab8a51bea09f8af26ceff8fdab4de5bb5af3f36eacc409ee933762","./elemental-lessons.js":"2db45e2fd9b9afabe795c847450cb0767c6938dafd5958e227a7b45bac73a8c0","./elemental-minigames.js":"bc1045f4254b9b767ba8e8cbecb93d749595d05a979fa168f4758288df94c306","./elemental-store.js":"151e8a76d7498047276c6f2b87acfb9cf1600266400e05a5c293cb4c815a1bf7","./encyclopedia-v2.2.html":"0313203be22a0a392b84a563d94acdfb17e436978c16a8ed24955729f1f0d1c8","./game.js":"b6c1eca8ae456d4d3bc66ef0509659bc031c2dc34e3953a3cdcb8e86b976ec41","./garden-class.js":"11accce9d6104f3b5d3b083d43521a3cdbfc6edbc3c5dbc5f9a4297708e8e755","./garden-stations.css":"f35ceec6e4614f7efd0dfed731b24875ee60a5b41d68e55588974335eaa9f2d2","./garden-stations.js":"031528a0d1c11622839d1b81a1682c599cf328c0c261fc9be47e39e69b7bb3f2","./garden-store.js":"300ce5f48f3c78d89e24d5c257a72e742f5890a8561f214d1cbe276009c50d0a","./gh2/basket.webp":"c86a58a52e73ddc9c34c2f5f0c949793504cf493359a9a34475616484262058a","./gh2/bench.webp":"18cb1197c9a6b65932df1f1a6747f33796088be4208899ae7e9bc2e22c4bfee2","./gh2/case.webp":"cea95a35e413d80ee1a79d2fd1ab485da97e2ff108f4bd3094c54a3aa0fa0267","./gh2/leaf.webp":"7aa6dc791decec82990f30bb4ad9fdc524f0fa7bf63151082b783a1120961898","./gh2/leftSheet.webp":"6bc928126996fa78631bbda0e10e9e5119fd73bdd14781d17972257b9c48eae4","./gh2/plants1.webp":"06120ae5444c4bb62a02d1ea8bd932850c32994b0b8cb3fe3fe327b60b66bf2c","./gh2/plants2.webp":"591cdabde0f38052aefcfb28ff07f4ba21460a0a480ffa32271f4ef53b8ada05","./gh2/pot.webp":"0437a9d43dd874a2dca74726208715c11aef70e65bd3b80adf33b866c16cffef","./gh2/rareSheet.webp":"c5149d65a1c89fd71f66d3cfd71056d0f62036285dd6def52a05740a9f43684b","./gh2/room.webp":"7f6068099db829a3eaea0eee0479f2d57c2f72aa5dbed8da32fc3f32ed0ddafd","./gh2/scoop.webp":"eeedfe62005734f426390e1f2b1dafd4ed30027154355fcb824a120d9bbbfda0","./gh2/seats.webp":"5954f803fd71077acf7b2dd7c042232346644c993367684dd9667fb4640a25e0","./gh2/seed.webp":"72b57e869f810fd62e3b4e3b59f71b1c26d6f30b6b5f20086eb68b94668fa72b","./gh2/shoot.webp":"02658f2a270d49b4e7db7247a5a3bdf27251db07f86aa112cfa0f9b39750dda5","./gh2/sink1.webp":"95c07fe16b9fd1068addd17a1997b5aa94a3fcdf75e905562f6bb72e9a22e804","./gh2/sink2.webp":"0d4f9bc223ce04dce8248f221f029ae3cdf1360a1f5925777faa56b1c8f222da","./gh2/table1.webp":"15c13b0f47cd917ebba5da8184d91990b4c959126616e07f59a2f23c80e5c863","./gh2/table2.webp":"915e94427608de6abbbf2fdb3011ec2590875c6c0ad86fe7801ce19d4dfccf40","./gh2/table3.webp":"0bca3d13d26d901eebd1d24b5cbeb2bd6e2a30c817732b1cab62780d3b1664bf","./gh2/table4.webp":"6b4596d280df42f15b7ddfe3e739e501de204b819787691e0a7cb3739b30ba4c","./gh2/table5.webp":"4f6a25f3ec4e699df32871b7da74a490950cde4b17ce4218e75691548bea4e5e","./gh2/table6.webp":"12d0fb647ac35fc06f5c4d68bc0bc619b1a248192b7fa67d3a8873a40a471b8f","./gh2/table7.webp":"98215675a64c02a4e49570e309a084adbfb866d72f86cd23448959d03ea9834d","./gh2/teacher.webp":"fc370e601678e8d82de9ab6e2e04f5edec34ab5d7089b827cca4fbb4a32e7abf","./gh2/tools.webp":"08be26cfa8507b7ebf2e29ffe22f94c10bddcd8bf68aa2c0c05120a7c6e73756","./gh2/tray.webp":"a92362638bf204f5be5f89d1d24d6e4cab7711596867a9f166a45c334aae5ef5","./gh2/water.webp":"8c82b2a9b12a8fa6b798663f6b4834027ff4e5d671247b495865cdef6206583e","./greenhouse.js":"4f58ae124047cdfadae4ab34b623ccd02784f0cea847c2ae3dd3c5acf8bffeb5","./hero-idle-v0923.png":"3fca810f5097e78cb2f8010bbdd04c3b96812f737ff65476f732aa348c29a937","./index.html":"c541b1f82d9f192053987aa3a4bf0fac29e35fca40bf6c72f5d0f54b500d085c","./lab/art/A-06.png":"143a5ca3345272e267b0c74f1a9ca549035b32c46d9ed4ebdae38d9867d3e510","./lab/art/atlas.webp":"17d8584dd0876a46ae150cbceeee75cd40a40e445081f7eb839c334f9776cbf1","./lab/art/base.png":"57e8f9b4f6aed6a8fd371a8a854826fb327e1546acf74ddfc47cb471a6bac354","./lab/art/beam.png":"de0714ef8ade66d9d3b6e1a94a1d520cf73e77d7f38506f18c480b1ce2515ebf","./lab/art/board.png":"a546aa24cad2bcaeffdf34878a3a7b8a4f481c2c2e3783643a3e460b617afe9e","./lab/art/book-stack.png":"642ae43cf1a2642a6518e5be88207343e5fd56331d741bef0d58aee63ce88ec6","./lab/art/bronze-pot.png":"836bd4ef2b367d17a661d1a71a0262b20864d6dc26a20381e0108dbc5f67e906","./lab/art/closed-book.png":"13ef1e1c135346579eba603348dc81d037e3f9eff89adbd341be2e76ae7db188","./lab/art/codex.webp":"cb7bfb4c2001c4a7328baf2c6f9929db09af157bd860ce8abab32c9ad198617d","./lab/art/copper-pot.png":"6c25d7458ad85af50ff13e334fb509a0a17fc52b1e7c9b7d19862b8a68cdafd5","./lab/art/cork.png":"97fc1daeb1b2ee5905a65b175853e1a01f49740191f3825cdb77651825d1b011","./lab/art/cup.png":"9e0023ed75fa0b0860adebbf9113967712a5a10bb36c70b1c29b36f2cf4ebe47","./lab/art/cutting.png":"83b32810bd58a2cbb2c8829f87c7be99aa209168f43ea566cd6561ecffac5a2f","./lab/art/diamond.png":"2059122fa1761f6c48df0b129e8e0a1c305064ec9555878e8bd79deb48167189","./lab/art/dropper.png":"c4c6cbf66ed65a07a38737f0d49917c0a5ef576febd6532c68feac76740c08b7","./lab/art/encyclopedia.png":"3876c58c5ec911cf2f8b011091ae58a5558c1260da7f3ccab372b15e2d4c1baa","./lab/art/filter.png":"1b929590d9f5fa00cb9a3abacbd4a733ed9a75882e78c7a15fd71d475fb784c0","./lab/art/flask-conical.png":"58822ce1caccf413b0ecb0660dab94b2a54c6d2a0c6ce8175eb3d1b019b76c1e","./lab/art/flask-round.png":"f344332b4f649792f337f82ed75df30eb697ec9663f8e733520a921952b2f2d6","./lab/art/flask-tall.png":"9120c9b2068047c63c303b6a2fcacaa18b49d813745d7f6153f8ed385fe252a3","./lab/art/grinding.png":"9bce2d06d44f13e07497a0f6bf4bd94f427b8f3c2f922aaa5a380ac6d2b85146","./lab/art/label.png":"8ac23f0852357af0bda430d9bfffe3aace1abafa98693b150af12b356d6b3723","./lab/art/leaf.png":"665bfb82791444d76261caa8ab6d02ecf1ccd630fb80c3ff29a93e9f176d6737","./lab/art/miniatures.webp":"6c955eabcc5f5f92c47f101805ed1a90ea73f5f7a80b45fa74e4445ad29938af","./lab/art/mortar.png":"8582890bc32a6e6995152341fa9cd2f37e46fc2c6d7c6ee70733cabade8b2619","./lab/art/pan.png":"615f5f2668383ad909a6f23e1507c94cb5e935f907a6b69bf69fc83673d170e2","./lab/art/pestle.png":"81b853b1379c3abe66c4e354b20d63ff7229962c4ad3dd15f35f32df1ba16fb1","./lab/art/pieces.png":"4fa82ff4762a92b2242ad016766b1114b8a4ef013e8f9a1f2346b2be0fa37b1c","./lab/art/powder.png":"ea27dd5725b4030abefe17ead3ac6d07559a3369c36d8608381f349873fed9a4","./lab/art/press.png":"c9df8c58abd18f772bb2bd622ff00d037e7d4e0bb10b306fd0c0d55598db9da6","./lab/art/recipes.png":"d783220490e5916a5899a6f5f6d527c8fee2b4dcbb936f06eeb130bae48d0b3a","./lab/art/round.png":"581a5f1ec19b130f6c48a33816fc11b3ae105965597cdfd816f516246422ed71","./lab/art/sieve.png":"8a2b1df1ecc86ec376cb80b317e4521d7b744d9aaadd93a5fade39b3df9e1c8f","./lab/art/still.png":"41f5e638bab8d55a2f60c8d143fdef5add4c4f4121c27adc2004e5be60ad8d0e","./lab/art/tables.png":"4a7aa4abbb189026db27110e9d2d25aa8869ef093b96c7df0c59f1dbfc33b8bd","./lab/art/tear.png":"93afbbf53a570a428b3f9e06f1e1a98b6138f897cff99ff7610085d0615a6fa9","./lab/art/tube-rack.png":"550558be2fbc927ad8dc484e5f48369bb6961d0a656edac6bf58033382e6f93e","./lab/art/veren.webp":"5333e95300f37c871d1a77c4dafb61ea323b14db993e983feab464a3257f7f42","./lab/art/vials.png":"828ac14b40ddcff395b1120d226182fc4b37a69e7e9c3203a34885e8d4f8183c","./lab/art/weight.png":"60da664457a689bcf481c4eadb68a1d04ca2d39b945f3745bd63b331ff657079","./lab/course.js":"1000fce384f1cdf71b54c68f06551d344ce94e2d26401378e04c1dffef72be43","./lab/engine.js":"fb056e916e713bdf7d9923a70dd0e4d6cf8b5556b1542ead196f61f39bf59f68","./lab/hearth.js":"bb0d7132d4dbb2717a4181f15620c32a132a3fb3474cc1bfb7957f5f541999bf","./lab/index.html":"18be66863304a80804f9705047a4cf3b45dd8fa62fe09abba8d46112590f897e","./lab/materials.js":"35138efb00aa3490a01a2c33b6c6e779b6af6a108bb6a50699f93fbefc14acb4","./lab/style.css":"d4afe0869af10c9c6ba7ecf764006a4b3008b124e001a82faf4d7594e9730f9e","./lab/teaching.css":"11bbe41b73b578d0dc58a833fed762d7a3dc4be95a6cd94244fce8e347b43c29","./lab/teaching.js":"1604baf25b878b96eed3fecf267a24f3d28248a4bd4000636a6fd8f59665432b","./lab/ui.js":"1083d2dec64d0b5973325602d56bade045a7c82fc5c39a3aea14c6d0bf869220","./lab/veren.css":"1a43aadafd295ecbe11360d775df0d1c410a7b46ab2ccc40fa6cb03b79268157","./lab/veren.js":"c9496d08d8136160f4798c2e0f1eda418afd920bb2ad860e4abdc7c15457cd33","./lab/workshop.js":"5bceaedf511fee510023179c76a09d646b0101606c9a3e671290a7a3f170617d","./library-furniture-v0924.png":"96826c27f3c5b846c2cf5b2d61779d100de2bf81de8d790c1cf365b1db2ef32f","./library-room-v0924.png":"23ecb194a13c191d2464ed14998c8722c83ed0d7cbe0b1d38ac7a9e7590b8008","./library.svg":"4416d6329d475cd63ccfc4043c92b5f0b3e12b6d9577843941fcf2b0f0fc5a3d","./light-essence.webp":"3a7f9dc741bf316baf010125eb6b655886955cd8a02cb782151cf11982b8d6be","./live-library.js":"91e25399ed3500357764bb1b520d224457e818de09167d80d3ed1dcd8ffdf095","./live-potions.js":"cef107f62e7d28f3cb335fee243ca115b3e5c4b9eb9fa8bf4ee7f629cbf02609","./main-dining-art/background-00.bin":"3ad9ace9083e25850ec8143f93e087927cdaa6159a53494b4b72c974cd96ec4c","./main-dining-art/background-01.bin":"2afd12322566f075670aa938fab1920b2f18cbe0d58975af5e176f4ef83ba0ac","./main-dining-art/background-02.bin":"f7997ec2d53116e54e4ea4b802e922b99540ff050d60eedc7fcafb162dd9a364","./main-dining-art/background-03.bin":"422fa3e49e0ab9cc845f180af92b4cbcfc467551704ff3ab0d4ceb41b3341ffb","./main-dining-art/background-04.bin":"daeb1b1266ad3caf6457496fc01e2083c7dffd2bb4c4c319bbe13f81595c128d","./main-dining-art/background-05.bin":"76c5a37cffe534be54e8c25690aa914a583cda0c9b5a34808a3c9d3eb6a72033","./main-dining-art/background-06.bin":"6eef43fb85b227db628c4f0a181a24a31170684bf58d4c3303e90983c45282ae","./main-dining-art/background-07.bin":"9f2130bccfbabc0d82ef96fb0d85826d0048c9d8a9130bf8019d394170b9c042","./main-dining-art/background-08.bin":"9aa1ed91e35843c069d60b899d824ead8c16f612bc9f648df60aeb5df7e53f70","./main-dining-art/background-09.bin":"22825b1db7a61989b47905717dfc8e4e701f3110a7c8852c218aaa7f62ad3ed1","./main-dining-art/buffet.png":"90172ec7868acc9809f5a325508422d0e0e3ddb68a3c7498a07907e05225ce6c","./main-dining-art/mainMap-00.bin":"0645b2efa2b715808ff90e460b95977c56262f0e864ea2369259f98a99895750","./main-dining-art/mainMap-01.bin":"bc61490d88ced1b61abbad3e99aa57894bdd1fa406c55cf7718cf12c2e069bba","./main-dining-art/mainMap-02.bin":"af8659d87448611064d1c31b8380cd86433e372a37836ad53ec148a960bb8092","./main-dining-art/mainMap-03.bin":"c24b18ea5119a1f6ab1245246357c1b60121ab29684dc189cce455b3caae94a1","./main-dining-art/mainMap-04.bin":"2c4b28b3bfd2827f192ce18c68376979efc47da960000c1f62a3e492b1dbc940","./main-dining-art/mainMap-05.bin":"fecb0c3d66ec4659925a7d5c27d332ec4974db6abef483d12a834623426c605a","./main-dining-art/mainMap-06.bin":"c333fe28e20c2457f2628c3cb42da2038f43d39bb42f9b7eeab84a599d7e21e4","./main-dining-art/mainMap-07.bin":"430872db8c4224b779d8c7f50b1699e0027e7c78ceab54997a597ff176eeb593","./main-dining-art/mainMap-08.bin":"9be2b26d2cc0242575542c073703779acc482121ea51bda16a73242b4151c980","./main-dining-art/mainMap-09.bin":"7d60c47224f58d07ec74d1a80755def031d6a117b5934c1b3cbcadb6c532d528","./main-dining-art/mainMap-10.bin":"4676ace8937c96de5bc190ed008bc48439eea744b41c9f1db908c32c914f4982","./main-dining-art/mainMap-11.bin":"fce2be6a0395cae395338a057fcb3ebdeb7b2a9827e59356fe8c83c86f925bac","./main-dining-art/mainMap-12.bin":"64bf1f5f961fb983367dc1b3b94d089fb50b745a3ffaed5cf02f55cd1a18c71d","./main-dining-art/table1.png":"c7a0be21445c23c2f0929a9f1cda24c90d2c8a0054a68d16ce20f343b2e78a32","./main-dining-art/table2.png":"e852c7246ae31107baf84458500ebc42f14a43e67c788892a969c4df35cd48df","./main-dining-art/table3.png":"3f7befc62e2f95cbf4ded9f6219e04d0b07656ca4ba709094514cb310a8cb123","./main-dining-art/table4.png":"31a1e1e1a648368fff0fdd4bd9c10afcad4e3095d74300ee7067c7cdada1bc99","./main-dining-art/table5.png":"ac386a3bab61b1723fc9195793638436f0aba2b469898dd1dd3643d2957b7e0b","./main-dining-art/table6.png":"b60a6af61ec6981d78174f9e3a0eb3b3fc79c71cc9ff70501a3339761df26d85","./main-dining.js":"1e4905fe2c49b30031d7ef757a1b2fce7ce9a2461353b20535f1767721c16e9f","./manifest.json":"96637c278384e7a407cb0b13efa485ebafc33ffa78a3d7eb7a65eab086b62b3f","./media/004f8b94a706bd313495e80eb3c826f6e7b3ad7ea37692ad3b4c26e2dd1a6864.webp":"004f8b94a706bd313495e80eb3c826f6e7b3ad7ea37692ad3b4c26e2dd1a6864","./media/057d3e2822248bc432d270ec6b6e1c1a53bb2cf62fa313c5c18de8955d5595d0.webp":"057d3e2822248bc432d270ec6b6e1c1a53bb2cf62fa313c5c18de8955d5595d0","./media/09db99e2e16dc5054d3c422cf6dd1e735c5f2ca1f770ebc79b23e3a8a76c46f3.webp":"09db99e2e16dc5054d3c422cf6dd1e735c5f2ca1f770ebc79b23e3a8a76c46f3","./media/0bbdce652b62cc60dbe99bf0ccea02a68a92796edaba06c4c04c8c366f595907.webp":"0bbdce652b62cc60dbe99bf0ccea02a68a92796edaba06c4c04c8c366f595907","./media/1020684e80b47271d2dac06ff8b67aa19eb076d6b3d2fdac8e47844e093d7f8c.webp":"1020684e80b47271d2dac06ff8b67aa19eb076d6b3d2fdac8e47844e093d7f8c","./media/16795b282b8d0e82ef2ce9f359c2cafffb4bd4534691e4093fae2210e2bde80f.webp":"16795b282b8d0e82ef2ce9f359c2cafffb4bd4534691e4093fae2210e2bde80f","./media/18520745edef3b12426c192efc70f8e0fe11e81dbfae3cdb860250cea6207a63.webp":"18520745edef3b12426c192efc70f8e0fe11e81dbfae3cdb860250cea6207a63","./media/2339f778a99fb5c28af367810e117019c3802167aaa78c667c0a6dd53c9e380a.webp":"2339f778a99fb5c28af367810e117019c3802167aaa78c667c0a6dd53c9e380a","./media/26f6a454e65ad58aa0946a6b8beec0216735bd95cebe9aba10b9d8d2c6df577e.webp":"26f6a454e65ad58aa0946a6b8beec0216735bd95cebe9aba10b9d8d2c6df577e","./media/292a648512dc0c7fc81af775b60a2112009c7c79a5419f982d5528271296b8aa.webp":"292a648512dc0c7fc81af775b60a2112009c7c79a5419f982d5528271296b8aa","./media/2dd09ddc66ebd4eb17b86bfe60cc96b9e1c9bd40eabf571f37e9dcbce5175925.webp":"2dd09ddc66ebd4eb17b86bfe60cc96b9e1c9bd40eabf571f37e9dcbce5175925","./media/30bdf0ba2c8d90decb45dd0b3963b6a81b49c8805e7907e8136266a74685365e.webp":"30bdf0ba2c8d90decb45dd0b3963b6a81b49c8805e7907e8136266a74685365e","./media/3a6f63127ad314094f783172d35b9aac46ebc2ac8afb177fa9b944fec43df114.webp":"3a6f63127ad314094f783172d35b9aac46ebc2ac8afb177fa9b944fec43df114","./media/3f38adc9f3e61842329a3dd406e14ffe9c2d802eda447a6c697e7aa8c325c637.webp":"3f38adc9f3e61842329a3dd406e14ffe9c2d802eda447a6c697e7aa8c325c637","./media/45acabebf09be2fa18c88af97e103507c73cd50fbe2c6116dfdf667efbf27d59.webp":"45acabebf09be2fa18c88af97e103507c73cd50fbe2c6116dfdf667efbf27d59","./media/47f8c0ce8bbed99bb8c26b054ff2c1582c0829344d9284b78679318e4b7b70f3.webp":"47f8c0ce8bbed99bb8c26b054ff2c1582c0829344d9284b78679318e4b7b70f3","./media/4f7fa47ae432d413ecc5a014715a3f931f627bd60e0e930d6e7bfa992eabb0bc.webp":"4f7fa47ae432d413ecc5a014715a3f931f627bd60e0e930d6e7bfa992eabb0bc","./media/55afbefe13b40823bb3aba81af13d0d78e3785530686d8e52abcca96aedfbd1c.webp":"55afbefe13b40823bb3aba81af13d0d78e3785530686d8e52abcca96aedfbd1c","./media/56bceefb38fe870bcdbdd6a857463f864060d69964c46a288c8e91aab22335df.webp":"56bceefb38fe870bcdbdd6a857463f864060d69964c46a288c8e91aab22335df","./media/5c1b5cf2bb57ecd75194e17f9113e9c2670583637ccc410be06d0bbbc886d1a1.webp":"5c1b5cf2bb57ecd75194e17f9113e9c2670583637ccc410be06d0bbbc886d1a1","./media/5d1aba4ab948f1f21e40169b85c65c7d793f6ce828cd928dae2e44c3434e7a28.webp":"5d1aba4ab948f1f21e40169b85c65c7d793f6ce828cd928dae2e44c3434e7a28","./media/5dc43278f60f2a588be0327e64894142637ccdb49ff8e44931142cf078691e47.webp":"5dc43278f60f2a588be0327e64894142637ccdb49ff8e44931142cf078691e47","./media/610407d227f1c4b6c1a0fde45823a60022c858fc0fe9c04de4ab3e66ac297fe6.webp":"610407d227f1c4b6c1a0fde45823a60022c858fc0fe9c04de4ab3e66ac297fe6","./media/61fa2fcd2c0f48d68ae73c892c0979f6e36000dd57cd1b3e04f66d681aaf346d.webp":"61fa2fcd2c0f48d68ae73c892c0979f6e36000dd57cd1b3e04f66d681aaf346d","./media/63212ee6c92c774175da8dfbfa943ff43da1b26111552c19bd7b25f7e90ee8d2.webp":"63212ee6c92c774175da8dfbfa943ff43da1b26111552c19bd7b25f7e90ee8d2","./media/694a70043f678743ac394b812b4c1f843581ab1c1ce461607574167f745e427a.webp":"694a70043f678743ac394b812b4c1f843581ab1c1ce461607574167f745e427a","./media/6b0f41a3b64d755b5f8008a94c0384a15707167cd0a108dca39b134ea7aec78d.webp":"6b0f41a3b64d755b5f8008a94c0384a15707167cd0a108dca39b134ea7aec78d","./media/6cb6d56eae509f931972695f1aaf2a67e1c71d98583ef10e8ff31751c98eb745.webp":"6cb6d56eae509f931972695f1aaf2a67e1c71d98583ef10e8ff31751c98eb745","./media/75314d5d403c73252314d547701b289ed5088f2c5b930f08bae040034b586e67.webp":"75314d5d403c73252314d547701b289ed5088f2c5b930f08bae040034b586e67","./media/77bf0a3527a90c4db097a9728bf5c802290d0686688e93b66d76fceaa9a04765.webp":"77bf0a3527a90c4db097a9728bf5c802290d0686688e93b66d76fceaa9a04765","./media/78412473aec9566d639596b4f18436526aed20588247fa57149f03d17b4bea94.webp":"78412473aec9566d639596b4f18436526aed20588247fa57149f03d17b4bea94","./media/7e2016a354cdf9437c6a5e9326769ce5975e50d3430d3f211c292c42be867926.webp":"7e2016a354cdf9437c6a5e9326769ce5975e50d3430d3f211c292c42be867926","./media/8247eebb17019ac95691609aa19dcad6bf6d80fe55bb9b1ed79fbce76cfb4f19.webp":"8247eebb17019ac95691609aa19dcad6bf6d80fe55bb9b1ed79fbce76cfb4f19","./media/826e5f4170f061ecfd71ca98fe52c793e2311550c4bc3d0380b5f0bca70b1d95.webp":"826e5f4170f061ecfd71ca98fe52c793e2311550c4bc3d0380b5f0bca70b1d95","./media/86357030c4b7900d163c5f0b49f25b3c482a0d86f704bac7f3f6d0cbd2773294.webp":"86357030c4b7900d163c5f0b49f25b3c482a0d86f704bac7f3f6d0cbd2773294","./media/8847d9b6d85cbd83525def3ea50dac453e52156f34740dec68fea30298b9a6f4.webp":"8847d9b6d85cbd83525def3ea50dac453e52156f34740dec68fea30298b9a6f4","./media/898ec77c50a6e479e375af0349239b8a210cd40275aa13822255c5d1a68aa6a5.webp":"898ec77c50a6e479e375af0349239b8a210cd40275aa13822255c5d1a68aa6a5","./media/899bc951aa4e05a00901da24d16d0620e0d9c49c7bd19dc736800238435eba64.webp":"899bc951aa4e05a00901da24d16d0620e0d9c49c7bd19dc736800238435eba64","./media/8af39e15756f6a1ef9940f415dc570b19f93ce8fd8f99405a911de43d55e2092.webp":"8af39e15756f6a1ef9940f415dc570b19f93ce8fd8f99405a911de43d55e2092","./media/8d3118cbd175a706fe45bd4cacfa66f73fa343234c3537f84dc016a785f90adf.webp":"8d3118cbd175a706fe45bd4cacfa66f73fa343234c3537f84dc016a785f90adf","./media/917b77bd481a40a7c9e6f0fdfe2d2a8bd25175f3e4fcb29ec5ba0c833dff5def.webp":"917b77bd481a40a7c9e6f0fdfe2d2a8bd25175f3e4fcb29ec5ba0c833dff5def","./media/945a7e2c4c2d9d8fd95fc5ad24896155b2205bed1e918f5608c5976cbc0d4d8f.webp":"945a7e2c4c2d9d8fd95fc5ad24896155b2205bed1e918f5608c5976cbc0d4d8f","./media/9573a634df2b4764bfba114a64ca4e10ed703c550bc6e9a32e325acfc281c67a.webp":"9573a634df2b4764bfba114a64ca4e10ed703c550bc6e9a32e325acfc281c67a","./media/9684037a753007af40234570c74f8839f286a777c4aedca418b0b89d5b5f7139.webp":"9684037a753007af40234570c74f8839f286a777c4aedca418b0b89d5b5f7139","./media/98af6766c244365726b0098f2a09dde0a9b7c228d6625e9ac427c8282dcee6a4.webp":"98af6766c244365726b0098f2a09dde0a9b7c228d6625e9ac427c8282dcee6a4","./media/9b6d21a80bdc62204386761730660bd5a273f0c38a73d8789b09d3836a3b4dea.webp":"9b6d21a80bdc62204386761730660bd5a273f0c38a73d8789b09d3836a3b4dea","./media/9d7df6fa45ef61b8321e87f9469c4523e8cb333c8e263fe51e2ce4ac9ad6013b.webp":"9d7df6fa45ef61b8321e87f9469c4523e8cb333c8e263fe51e2ce4ac9ad6013b","./media/9dd7a2d63e604e20b3fe6a248f715c082aa5e4a39363cba29d477dcf085ef5f2.webp":"9dd7a2d63e604e20b3fe6a248f715c082aa5e4a39363cba29d477dcf085ef5f2","./media/a7cd227b75b6b9e0441ff78104afe5df770c68a8678b38506f01ac04c05a837b.webp":"a7cd227b75b6b9e0441ff78104afe5df770c68a8678b38506f01ac04c05a837b","./media/ac335b4669f7d6adc7d9e0129aa2e7bba0c9b0dfc07e80eb8cd0f1b82666b163.webp":"ac335b4669f7d6adc7d9e0129aa2e7bba0c9b0dfc07e80eb8cd0f1b82666b163","./media/b0e8a2f37f052d2aedb85b86f2252196a626532ab7e394c616219345390bbca7.webp":"b0e8a2f37f052d2aedb85b86f2252196a626532ab7e394c616219345390bbca7","./media/b35bfd1a57da5b3678db8785bd3bfad931f4c22a4510150bd397977a93da8b50.webp":"b35bfd1a57da5b3678db8785bd3bfad931f4c22a4510150bd397977a93da8b50","./media/b99e28df71d1f14f1306565a188707612234563bffb9efcd2713b8fd8f2234be.webp":"b99e28df71d1f14f1306565a188707612234563bffb9efcd2713b8fd8f2234be","./media/bbf4085309f84a2ab28d218a75e0ce893a9061e599ab1e08be0df74686ef14f2.webp":"bbf4085309f84a2ab28d218a75e0ce893a9061e599ab1e08be0df74686ef14f2","./media/be108606811fc1b056c537e16b79fe3675ea7fd2f1d54f46ebcc91a88f175821.webp":"be108606811fc1b056c537e16b79fe3675ea7fd2f1d54f46ebcc91a88f175821","./media/c1c857aaf8a3b389b402626cdb61aa70f1554b77e4c922c327a3c2712d493902.webp":"c1c857aaf8a3b389b402626cdb61aa70f1554b77e4c922c327a3c2712d493902","./media/cc8baaf28f3b88c883c15a04497f49bed2f8d2d990f1237624226841ed4bffae.webp":"cc8baaf28f3b88c883c15a04497f49bed2f8d2d990f1237624226841ed4bffae","./media/cc99a4dbf708911bf9ca49d93b30c0b3401bea6c3e3cbc5229629dfbe94f3df6.webp":"cc99a4dbf708911bf9ca49d93b30c0b3401bea6c3e3cbc5229629dfbe94f3df6","./media/ce9c7f1dcd9d56e47a01b95fdd6822dabaa00ad33a6da8517a2d4dbdb5b609e4.webp":"ce9c7f1dcd9d56e47a01b95fdd6822dabaa00ad33a6da8517a2d4dbdb5b609e4","./media/d183d0ad0eba186d84dbd20fbc7e2f7c7260dd58da1b4036542defd5f4f67b6e.webp":"d183d0ad0eba186d84dbd20fbc7e2f7c7260dd58da1b4036542defd5f4f67b6e","./media/d4f4589aeb3f996ea7bb809e40260b06dddc8cbb9bc4f19ef7fcc3cf3ed890a5.webp":"d4f4589aeb3f996ea7bb809e40260b06dddc8cbb9bc4f19ef7fcc3cf3ed890a5","./media/da614b88ff4b3b8d9fad3c3352da7569f8c580a99b6f47e58b27b8d1bd0aa816.webp":"da614b88ff4b3b8d9fad3c3352da7569f8c580a99b6f47e58b27b8d1bd0aa816","./media/da8c82aa91a4bd1df394dec4bf011ffce9ba690c6b243723ea5d3e5f26687b45.webp":"da8c82aa91a4bd1df394dec4bf011ffce9ba690c6b243723ea5d3e5f26687b45","./media/e7f08695c40982138ec7bcb1b727c98ae96c8aaa67a29bc42f4ff0fff2d0780f.webp":"e7f08695c40982138ec7bcb1b727c98ae96c8aaa67a29bc42f4ff0fff2d0780f","./media/e8724e032758b58a993f2ac5cd3a24fe30732d468adc782ec7831f98732529bc.webp":"e8724e032758b58a993f2ac5cd3a24fe30732d468adc782ec7831f98732529bc","./media/e8ae470f137d53ef3e1b01e82e0f8b361530e8ded2df0c7b874221791f69edf2.webp":"e8ae470f137d53ef3e1b01e82e0f8b361530e8ded2df0c7b874221791f69edf2","./media/f309e175857c5198d2917b783689c8570efc7204cb553fd3f9d301d724e18300.webp":"f309e175857c5198d2917b783689c8570efc7204cb553fd3f9d301d724e18300","./media/f9014d960d6a6893fcb009a50f926f195fc4b45bfe095b467cdd36812892848b.webp":"f9014d960d6a6893fcb009a50f926f195fc4b45bfe095b467cdd36812892848b","./media/fda75e8cff7eeec94b56b3adee5fcaf8c52f69eeccc437c3b0d0d9429f80814e.webp":"fda75e8cff7eeec94b56b3adee5fcaf8c52f69eeccc437c3b0d0d9429f80814e","./mist-crystal.webp":"296deea5cb6d04bed95e63bc5f69da359d368ec4410ba7518974d3d3f5f41dc9","./moon-flower.webp":"7b8005c32c4774a0fc354b3dad424ffa6f51481a49f0cd0bdabc1b9ff843010f","./potions-furniture.png":"5c58963009ca99d1c0371f6015c6c2cc9872c7245b556b640f59e0ed49e172eb","./potions-room.png":"10ec0067e2e56d6918bfba47357b946a335d6fc05dcc4fd33df27fffb205689b","./professor-npc.js":"1eefc0325dee636509bfe39221da903b60085f9ebe43e9d792b416ef0ecf036e","./professor-pack.json":"91e937fd81904e1f41ddb085826438cff32c6f07251426de57222677b78ac375","./shelf-1.webp":"78df6f330d9ae9332051254e8784ba50f9a0eb71d4ed4e7c3ccf4d0d210b93d1","./shelf-2.webp":"980005eb7d21f3331d76fa59d775450c944b5816b5f916acc3c843afb1be037c","./shelf-3.webp":"f9c0bc767dad98e1bde845eb52cd27eaa68623fde369c55edff37b1193ac59fb","./shelf-4.webp":"c01aa17a57a15b62d036cc1cad5216a499e284dc87cd84cf68402cc75f31db1c","./shelf-5.webp":"2378b8f40c870f114422e7ccb4fc858d5df912e948aaece6598fae077d162a9a","./shelf-6.webp":"637ba6b93a2a12d055274775eed5a5e7fe5d1159e630d8df7cd2ed62e340b490","./stopper.webp":"090adc177a7bf818d61b0d9931efbd7de9484754e4f348552135bd88c1812836","./style.css":"779f55d6ea81b25a3d9c2d993ff937ad0e720a39f28644d63927dee85bf2dc69","./vial.webp":"3bc513cac740ceaac4843afeed7fe5a86949102d3002d557a70e98449c447f59","./gh2/tutor.webp":"019daa9771b10b6067d68b0adf474910e3622fcb367c6ecf1b1a24f040437fbc"};
self.BOOK_ASSETS=["./media/09db99e2e16dc5054d3c422cf6dd1e735c5f2ca1f770ebc79b23e3a8a76c46f3.webp","./media/26f6a454e65ad58aa0946a6b8beec0216735bd95cebe9aba10b9d8d2c6df577e.webp","./media/30bdf0ba2c8d90decb45dd0b3963b6a81b49c8805e7907e8136266a74685365e.webp","./media/3a6f63127ad314094f783172d35b9aac46ebc2ac8afb177fa9b944fec43df114.webp","./media/45acabebf09be2fa18c88af97e103507c73cd50fbe2c6116dfdf667efbf27d59.webp","./media/47f8c0ce8bbed99bb8c26b054ff2c1582c0829344d9284b78679318e4b7b70f3.webp","./media/61fa2fcd2c0f48d68ae73c892c0979f6e36000dd57cd1b3e04f66d681aaf346d.webp","./media/6cb6d56eae509f931972695f1aaf2a67e1c71d98583ef10e8ff31751c98eb745.webp","./media/7e2016a354cdf9437c6a5e9326769ce5975e50d3430d3f211c292c42be867926.webp","./media/898ec77c50a6e479e375af0349239b8a210cd40275aa13822255c5d1a68aa6a5.webp","./media/917b77bd481a40a7c9e6f0fdfe2d2a8bd25175f3e4fcb29ec5ba0c833dff5def.webp","./media/98af6766c244365726b0098f2a09dde0a9b7c228d6625e9ac427c8282dcee6a4.webp","./media/a7cd227b75b6b9e0441ff78104afe5df770c68a8678b38506f01ac04c05a837b.webp","./media/b0e8a2f37f052d2aedb85b86f2252196a626532ab7e394c616219345390bbca7.webp","./media/be108606811fc1b056c537e16b79fe3675ea7fd2f1d54f46ebcc91a88f175821.webp","./media/e7f08695c40982138ec7bcb1b727c98ae96c8aaa67a29bc42f4ff0fff2d0780f.webp","./media/fda75e8cff7eeec94b56b3adee5fcaf8c52f69eeccc437c3b0d0d9429f80814e.webp"];
const scope = new URL(self.registration.scope);
const files = new Map((self.PACK ? Object.values(self.PACK) : GAME_FILES).map(path => {
  const url = new URL(path, scope);
  return [url.pathname, url.href];
}));

// Treat versioned URLs as immutable. Reuse prior responses in place, never
// duplicating an entire installation or touching localStorage / IndexedDB.
const needed = new Set(files.values());
const bookURL = files.get(new URL("./encyclopedia-v2.2.html", scope).pathname);
const optional = new Set([bookURL, ...(self.BOOK_ASSETS || []).map(p => files.get(new URL(p,scope).pathname))].filter(Boolean));
const owners = new Map(), writes = new Map();
let inventory, pending, failure;
const activeCache = () => caches.open(CACHE_NAME);
const ownVersion = key => key.startsWith(CACHE_PREFIX) &&
  /^v\d+\.\d+\.\d+(?:-(?:veren|elem|bot|resume)\.\d+)?$/.test(key.slice(CACHE_PREFIX.length));

async function populate() {
  const names = [CACHE_NAME, ...(await caches.keys()).reverse()
    .filter(n => n !== CACHE_NAME && ownVersion(n))];
  const found = new Map();
  for (const name of names) {
    const cache = await caches.open(name);
    for (const {url} of await cache.keys()) {
      if (needed.has(url) && !found.has(url)) found.set(url, {cache,name});
    }
  }
  owners.clear();
  for (const [url,cache] of found) owners.set(url,cache);
}
function scan() {
  if (!inventory) inventory = populate().catch(error => { inventory = null; throw error; });
  return inventory;
}
async function report(state, detail) {
  const clients = await self.clients.matchAll({type:"window", includeUncontrolled:true});
  for (const p of clients) if (p.url.startsWith(scope.href)) {
    p.postMessage({type:"offline-pack", version:CACHE_NAME, state, detail,
      count:owners.size, total:needed.size});
  }
}
function quota(error) { return error.name === "QuotaExceededError"; }
async function verify(response,name) {
  const expected = self.HASHES?.["./"+decodeURIComponent(name)];
  if (!expected) return;
  const bytes = await response.clone().arrayBuffer();
  const hash = new Uint8Array(await self.crypto.subtle.digest("SHA-256",bytes));
  const hex = Array.from(hash,b=>b.toString(16).padStart(2,"0")).join("");
  if (hex !== expected) throw Object.assign(Error("Incorrect SHA-256"),{file:name,integrity:true});
}
async function save(url) {
  const name = new URL(url).pathname.slice(scope.pathname.length);
  for (let attempt=0; attempt<3; attempt++) {
    try {
      const response = await fetch(url,{cache:"reload"});
      if (response.status !== 200 || response.redirected ||
          (!name.endsWith(".html") && /text\/html/i.test(response.headers.get("content-type"))))
        throw Error("HTTP " + response.status);
      await verify(response,name);
      const cache = await activeCache();
      await cache.put(url,response);
      owners.set(url,{cache,name:CACHE_NAME});
      return;
    } catch (error) {
      if (quota(error) || error.integrity) throw error;
      if (attempt === 2 || self.navigator.onLine === false)
        throw Object.assign(Error("Cannot save " + name),{file:name});
      await new Promise(resolve => setTimeout(resolve,500*(1+attempt)));
    }
  }
}
function download(url) {
  if (owners.has(url)) return;
  if (!writes.has(url)) writes.set(url,save(url).finally(() => writes.delete(url)));
  return writes.get(url);
}

// Only discard stale entries after a complete installation and only in scope.
// Never prune another worker's staging cache during an update.
async function prune() {
  if (owners.size !== needed.size || self.registration.installing || self.registration.waiting) return;
  for (const name of await caches.keys()) {
    if (!ownVersion(name) || name === CACHE_NAME) continue;
    const cache = await caches.open(name);
    for (const key of await cache.keys()) {
      if (key.url.startsWith(scope.href) && owners.get(key.url)?.name !== name) await cache.delete(key);
    }
    if (!(await cache.keys()).length) await caches.delete(name);
  }
}
async function fill(installing) {
  inventory = null;
  await scan();
  const queue = [...needed].filter(u => !owners.has(u) && !optional.has(u));
  if (queue.length || owners.size !== needed.size) await report("loading");
  // A quota estimate is advisory. Cache.put is the authoritative capacity check.
  let workers = 3;
  try {
    const stats = await self.navigator.storage?.estimate?.();
    if (stats && stats.quota - stats.usage < 32*1024*1024) workers = 1;
  } catch {}
  let error;
  async function next() {
    while (queue.length && !error) {
      try {
        await download(queue.shift());
        await report("loading");
      } catch (e) { error ||= e; }
    }
  }
  await Promise.all(Array.from({length:workers},next));
  if (error) throw error;
  for (const url of optional) if (!owners.has(url)) {
    await download(url);
    await report("loading");
  }
  if (owners.size !== needed.size) throw Error("Incomplete game cache");
  if (!installing) await report("ready");
}
function prepare(installing=false) {
  if (pending) return pending;
  pending = fill(installing).catch(async error => {
    const partial = [...needed].some(u => !owners.has(u)) &&
      [...needed].every(u => owners.has(u) || optional.has(u));
    failure = {state:partial?"partial":"failed", detail:quota(error)?"quota":error.file};
    await report(failure.state,failure.detail);
    // Keep an installed version intact on any failed upgrade. A first
    // installation may still serve online and resume without a full reload.
    if (installing && (self.registration.active || error.integrity)) throw error;
  }).finally(() => { pending = null; });
  return pending;
}

self.addEventListener("install",event => {
  event.waitUntil(prepare(true).then(() => self.skipWaiting()));
});
self.addEventListener("activate",event => {
  event.waitUntil((async () => {
    await self.clients.claim();
    if (failure) return report(failure.state,failure.detail);
    await prepare();
    if (!failure) await prune().catch(console.warn);
  })());
});
self.addEventListener("message",event => {
  if (event.data === "retry-offline") failure = null;
  if (event.data === "retry-offline" || event.data === "check-offline")
    event.waitUntil(failure ? report(failure.state,failure.detail) : prepare());
});

self.addEventListener("fetch",event => {
  const request = event.request;
  if (!["GET","HEAD"].includes(request.method) || request.headers.has("range")) return;
  const url = new URL(request.url);
  if (url.origin !== scope.origin) return;
  const key = files.get(url.pathname === scope.pathname ? scope.pathname+"index.html" : url.pathname);
  if (!key) return;
  event.respondWith((async () => {
    try {
      await scan();
      let response = await owners.get(key)?.cache.match(key,{ignoreVary:true});
      if (!response && !failure) {
        owners.delete(key);
        await download(key);
        response = await owners.get(key)?.cache.match(key,{ignoreVary:true});
      }
      if (response) return request.method === "HEAD"
        ? new Response(null,{headers:response.headers}) : response;
    } catch (error) {
      if (error.integrity) return Response.error();
      console.warn(error);
    }
    return fetch(request);
  })());
});
