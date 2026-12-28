/* Real-browser smoke test for the branch. Run from repository root with:
   npm install --no-save playwright && npx playwright install chromium webkit
   node tests/elemental-browser.cjs
   Optional: ELEM_BROWSER=webkit ELEM_ARTIFACTS=./test-results node tests/elemental-browser.cjs
   Uses a fresh test profile only; never touches real player data. */
const assert=require("node:assert/strict"),path=require("node:path"),http=require("node:http"),fs=require("node:fs"),{chromium,webkit,devices}=require("playwright");
const root=path.resolve(__dirname,".."),art=process.env.ELEM_ARTIFACTS;
const mime={".html":"text/html; charset=utf-8",".js":"application/javascript; charset=utf-8",".css":"text/css; charset=utf-8",".json":"application/json",".png":"image/png",".jpg":"image/jpeg",".webp":"image/webp",".svg":"image/svg+xml"};
const server=http.createServer((req,res)=>{const u=new URL(req.url,"http://localhost");const f=path.resolve(root,"."+decodeURIComponent(u.pathname==="/"?"/index.html":u.pathname));if(!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile()){res.writeHead(404);res.end();return;}res.writeHead(200,{"Content-Type":mime[path.extname(f)]||"application/octet-stream","Cache-Control":"no-cache"});fs.createReadStream(f).pipe(res);});
(async()=>{
 await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));const url="http://127.0.0.1:"+server.address().port;
 const engine=process.env.ELEM_BROWSER==="webkit"?webkit:chromium,browser=await engine.launch({headless:true});
 try {
  for(const mobile of [false,true]){
   const context=await browser.newContext({...(mobile?devices["iPhone 13"]:{viewport:{width:1280,height:800}}),serviceWorkers:"block"});
   const p=await context.newPage(),errors=[];p.on("pageerror",e=>errors.push(String(e)));
   await p.goto(url);await p.waitForFunction(()=>typeof renderLocation==="function"&&document.querySelector("#app").classList.contains("ready"));
   await p.evaluate(()=>{localStorage.setItem("mystic_academy_save_v1",JSON.stringify({...GAME_DATA.startingPlayer,name:"ELEM QA",gender:"female",faculty:"student",location:"elements"}));loadGame();showScreen("game-screen");updateHeader();renderLocation("elements");});
   const room=p.locator(".elem-room");await room.locator("canvas.elem-world").waitFor({state:"visible"});const button=(s)=>room.getByRole("button",{name:s,exact:true});
   const overlay=room.getByRole("dialog");await button("Огляд").click();
   if(art){fs.mkdirSync(art,{recursive:true});await p.screenshot({path:path.join(art,(mobile?"mobile":"desktop")+"-room.png")});}
   await button("Уроки").click();await overlay.locator(".elem-lesson").first().getByRole("button").click();await button("Почати практику").click();
   for(const a of ["Течія","Земля","Рівновага енергії","Левітуюча пір'їна"])await button(a).click();
   await overlay.getByText("100% · Відмінно",{exact:true}).waitFor();await button("Закрити ✕").click();
   let data=await p.evaluate(()=>JSON.parse(localStorage.getItem("mystic_academy_save_v1")));assert.equal(data.elemental.scores[1],100);assert.equal(data.coins,105);
   await button("Книги").click();await overlay.getByRole("button",{name:"Читати",exact:true}).first().click();await button("→").click();
   if(art)await p.screenshot({path:path.join(art,(mobile?"mobile":"desktop")+"-book.png")});
   data=await p.evaluate(()=>JSON.parse(localStorage.getItem("mystic_academy_save_v1")));assert.equal(data.elemental.marks[0],1);await button("Закрити ✕").click();
   await button("Станції").click();await overlay.locator(".elem-card").filter({hasText:"Гармонія стихій"}).getByRole("button").click();
   await room.getByRole("dialog",{name:"Гармонізатор стихій"}).waitFor({timeout:20000});
   await button("Вода").click();await button("Вогонь").click();
   await overlay.getByText("Етерний туман",{exact:true}).waitFor();assert(await button("Тренувати поєднання").isDisabled());
   if(art)await p.screenshot({path:path.join(art,(mobile?"mobile":"desktop")+"-mix.png")});
   await button("Закрити ✕").click();
   await p.reload();await p.waitForFunction(()=>typeof renderLocation==="function"&&document.querySelector("#app").classList.contains("ready"));await p.evaluate(()=>{loadGame();showScreen("game-screen");updateHeader();renderLocation("elements");});
   await room.locator("canvas.elem-world").waitFor({state:"visible"});await button("Уроки").click();await overlay.getByText("Оцінка: 100%",{exact:true}).waitFor();
   assert.deepEqual(errors,[],"uncaught browser errors in "+(mobile?"mobile":"desktop"));
   await context.close();console.log("PASS real browser: "+engine.name()+" "+(mobile?"iPhone viewport":"desktop")+", room, quiz, reward, book, reload.");
  }
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;}).finally(()=>server.close());
