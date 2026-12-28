"use strict";
// Deterministic service-worker event simulation. Node >= 18, no user data.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const scope='https://test.invalid/academy/', abs=p=>new URL(p,scope).href;
const root=require('node:path').join(__dirname,'..');
const src=fs.readFileSync(root+'/sw.js','utf8').replace(/self[.]PACK=.*?[\s\S]*?const scope =/,'const scope =');
const pack={'./index.html':'./index.html?v=new','./room.png':'./room.png','./encyclopedia-v2.2.html':'./encyclopedia-v2.2.html','./media/book.webp':'./media/book.webp'};
const previous='mystic-academy-v0.9.126';
async function setup({upgrade=false,limited='',raw=false,corrupt=false,built=false}={}) {
  const handlers={},messages=[],fetches=[],store=new Map();
  const env={limited,skipped:false,online:true};
  const caches={
    keys:async()=>[...store.keys()],
    open:async name=>{
      if(!store.has(name)) store.set(name,new Map());
      const m=store.get(name);
      return {
        keys:async()=>[...m.keys()].map(url=>({url})),
        match:async key=>m.get(key.url||key)?.clone(),
        delete:async key=>m.delete(key.url||key),
        put:async(k,r)=>{
          if(env.limited && k.includes(env.limited))throw Object.assign(Error('quota'),{name:'QuotaExceededError'});
          m.set(k,r);
        }
      };
    },
    delete:async name=>store.delete(name)
  };
  if(upgrade){
    const c=await caches.open(previous);
    await c.put(abs('./room.png'), new Response('reused'));
    await c.put(abs('./index.html?v=old'),new Response('old'));
    await c.put('https://test.invalid/other/index.html',new Response('outside'));
  }
  const self={crypto:require("node:crypto").webcrypto,registration:{scope,active:upgrade?{}:null},
    navigator:{get onLine(){return env.online},storage:{estimate:async()=>({quota:5,usage:4})}},
    clients:{claim:async()=>{},matchAll:async()=>[{url:scope,postMessage:m=>messages.push(m)}]},
    skipWaiting:async()=>{env.skipped=true},
    addEventListener:(type,fn)=>{handlers[type]=fn}};
  if(!raw)Object.assign(self,{PACK:pack,HASHES:{"./index.html":require("node:crypto").createHash("sha256").update(corrupt?"other":"live").digest("hex")},BOOK_ASSETS:['./media/book.webp']});
  const fetch=async req=>{
    assert(env.online,'unexpected network access');
    fetches.push(req.url||req);
    if(built)return new Response(fs.readFileSync(root+'/dist/'+new URL(req.url||req).pathname.slice('/academy/'.length)));
    return new Response('live');
  };
  vm.runInNewContext(built?fs.readFileSync(root+'/dist/sw.js','utf8'):src,{self,caches,fetch,URL,Response,console,setTimeout});
  const send=(type,args={})=>{
    let promise;
    handlers[type]({...args,waitUntil:p=>promise=p,respondWith:p=>promise=p});
    return promise;
  };
  const get=(p,method='GET')=>send('fetch',{request:new Request(abs(p),{method})});
  return {env,messages,fetches,send,get,store};
}
(async()=>{
  if(process.argv.includes('--built')){
    const game=await setup({built:true,raw:true});
    await game.send('install');await game.send('activate');
    assert.equal(game.messages.at(-1).state,'ready');
    game.env.online=false;
    const manifest=JSON.parse(fs.readFileSync(root+'/audit.json')).files;
    for(const [name,data] of Object.entries(manifest)){
      if(name==='sw.js')continue;
      const response=await game.get(name);
      const bytes=Buffer.from(await response.arrayBuffer());
      assert.equal(require('node:crypto').createHash('sha256').update(bytes).digest('hex'),data.sha256,name);
    }
    assert.equal(game.fetches.length,Object.keys(manifest).length-1);
    console.log('PASS actual distribution offline',game.fetches.length);
  }
  if(process.env.BASE_DIR){
    const game=await setup({upgrade:true,built:true,raw:true});
    const baseline=require('../tools/baseline.json');
    const old=game.store.get(previous);
    old.clear();
    for(const [name,item] of Object.entries(baseline)){
      const data=fs.readFileSync(require('node:path').join(process.env.BASE_DIR,name));
      assert.equal(require('node:crypto').createHash('sha256').update(data).digest('hex'),item.hash);
      old.set(abs(item.url),new Response(data));
    }
    await game.send('install');
    assert.equal(old.size,155);
    await game.send('activate');
    assert.equal(game.messages.at(-1).state,'ready');
    const manifest=JSON.parse(fs.readFileSync(root+'/audit.json')).files;
    game.env.online=false;
    for(const [name,item] of Object.entries(manifest)){
      if(name==='sw.js')continue;
      const response=await game.get(name);
      const data=Buffer.from(await response.arrayBuffer());
      assert.equal(require('node:crypto').createHash('sha256').update(data).digest('hex'),item.sha256);
    }
    console.log('PASS 126 → preview real payloads. Reused',old.size,'downloaded',game.fetches.length);
    assert.equal(old.size+game.fetches.length,Object.keys(manifest).length-1);
  }
  const a=await setup({upgrade:true,limited:'index.html?v=new'});
  await assert.rejects(a.send('install'),{name:'QuotaExceededError'});
  assert(!a.env.skipped);
  assert(a.store.get(previous).has(abs('index.html?v=old')));
  assert.equal(a.messages.at(-1).detail,'quota');
  const bad=await setup({upgrade:true,corrupt:true});
  await assert.rejects(bad.send('install'),/SHA-256/);
  assert(!bad.env.skipped);
  assert.equal(bad.messages.at(-1).detail,'index.html');
  assert(bad.store.get(previous).has(abs('index.html?v=old')));
  const b=await setup({upgrade:true});
  await b.send('install');
  assert(b.env.skipped);
  assert.equal(b.fetches.length,3);
  assert(!b.fetches.includes(abs('room.png')));
  assert(b.store.get(previous).has(abs('index.html?v=old')));
  await b.send('activate');
  assert(!b.store.get(previous).has(abs('index.html?v=old')));
  assert(b.store.get(previous).has('https://test.invalid/other/index.html'));
  b.env.online=false;
  assert.equal(await (await b.get('room.png')).text(),'reused');
  assert.equal(await (await b.get('?launch')).text(),'live');
  assert.equal(await (await b.get('room.png','HEAD')).text(),'');
  assert.equal(b.fetches.length,3);
  for (const [limited,state] of [['room.png','failed'],['media/book.webp','partial']]){
    const c=await setup({limited});
    await c.send('install'); await c.send('activate');
    assert.equal(c.messages.at(-1).state,state);
    assert.equal(c.messages.at(-1).detail,'quota');
    assert.equal(await (await c.get(limited)).text(),'live');
    c.env.limited='';
    await c.send('message',{data:'retry-offline'});
    assert.equal(c.messages.at(-1).state,'ready');
    assert.equal(c.fetches.filter(u=>u===abs('index.html?v=new')).length,1);
  }
  const d=await setup({raw:true});
  await d.send('install'); await d.send('activate');
  assert.equal(d.messages.at(-1).state,'ready');
  d.env.online=false;
  for(const url of [...d.fetches]) assert.equal((await d.get(url)).status,200);
  assert.equal(d.fetches.length,d.messages.at(-1).total);
  console.log('PASS SHA-256, upgrade, quota rollback, partial book, retry, URL reuse, scope, offline GET/HEAD, raw manifest:',d.fetches.length);
})().catch(err=>{console.error(err);process.exitCode=1});
