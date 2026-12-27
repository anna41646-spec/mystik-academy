import math,sys,os,time,threading,traceback
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from playwright.sync_api import sync_playwright
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,fmt,*args):
  if '404' in str(args) and 'favicon' not in str(args):print('404',args)
class Server(ThreadingHTTPServer):request_queue_size=100
server=Server(('127.0.0.1',0),partial(Handler,directory=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
threading.Thread(target=server.serve_forever,daemon=True).start()
url='http://127.0.0.1:%s/'%server.server_port
os.makedirs('proof',exist_ok=True)
def snap(n):p.screenshot(path='proof/'+n+'.jpg',quality=89)
def click(s):p.get_by_text(s,exact=True).first.click()
def launch(place):
 p.goto(url,wait_until='domcontentloaded')
 p.locator('.reviewJump').filter(has_text=place).click()
def advance(sec):
 p.evaluate('(s)=>{window.offset=(window.offset||0)+s*1000;Date.now=()=>window.realNow()+window.offset}',sec)
 p.wait_for_timeout(650)
def plot():
 return p.evaluate('GardenStore.read().plots.alchemy_009.stage')
def garden():
 launch('Оранжерея')
 p.get_by_text('Станції',exact=True).wait_for()
 p.wait_for_timeout(1300)
 print(p.locator('body').inner_text()[-270:])
 snap('garden')
 p.evaluate("()=>{openGardenStation('seed',()=>{})}")
 primary=lambda:p.locator('.gs-acts .primary').click()
 primary();click('Широкий');primary();snap('plant')
 assert plot()==3
 p.reload();p.locator('.reviewJump').first.click()
 p.wait_for_timeout(1200)
 p.evaluate("()=>{openGardenStation('plant',()=>{})}")
 assert plot()==3
 for _ in range(4):primary()
 for i in range(6):click('Вода +10%')
 click('Дренаж −10%');snap('water');primary();assert plot()==8
 p.reload();p.locator('.reviewJump').first.click()
 p.wait_for_timeout(900)
 p.evaluate("()=>{openGardenStation('care',()=>{})}")
 advance(22);assert plot()==9
 click('Півтінь');primary();advance(40)
 assert plot()==12
 snap('harvest');click('Пагін 1');click('Пагін 2');primary();primary()
 click('Сухий край');primary();primary()
 assert plot()==18
 assert p.evaluate("GardenStore.stock('alchemy_009')")==1
 assert not p.evaluate("GardenStore.save(GardenStore.read(),{claimId:GardenStore.read().plots.alchemy_009.batch,id:'alchemy_009'})")
 assert p.evaluate("GardenStore.stock('alchemy_009')")==1
 snap('herb')
 print('mint reload soil, drain, harvest, duplicate suppressed PASS')
def drag(a,b):
 p.mouse.move(*a);p.mouse.down();p.mouse.move(*b,steps=6);p.mouse.up()
def skip():
 p.wait_for_timeout(280)
 for t in ['Пропустити шлях','Професор · іде…']:
  k=p.get_by_text(t,exact=False)
  if k.count() and k.first.is_visible():k.first.click()
def brew(n,teacher=False,first=False):
 if teacher:
  launch('Професор')
  p.locator('.live-actions').get_by_text('Професор',exact=True).click()
  skip();click('Почати урок');skip()
 else:
  p.evaluate("()=>{openAlchemy()}")
 f=p.frame_locator('#alchemy-panel')
 if teacher:
  f.get_by_text('Місячна квітка',exact=True).click()
  snap('question')
  f.get_by_text('Кришталева роса',exact=True).click()
  f.get_by_text('До практики ›',exact=True).click();skip()
 else:
  f.locator('.tile').nth(n).click()
  f.locator('button.primary').last.click()
  p.wait_for_timeout(300)
  if f.locator('.vActions .primary').count():f.locator('.vActions .primary').click()
 f.locator('#kettle').wait_for()
 f.locator('#loading').wait_for(state='detached')
 snap('start'+str(n))
 r=p.evaluate('n=>Course.recipes[n]',n)
 for i,s in enumerate(r['steps']):
  print('step',n,i,s['op'])
  p.wait_for_function('i=>player.alchemy.run?.index===i',arg=i,timeout=22000)
  p.wait_for_timeout(190)
  if s['op']=='pour':
   skip()
   canvas=f.locator('#surface');canvas.wait_for()
   z=canvas.bounding_box()
   def pt(x,y):return (z['x']+x*z['width']/400,z['y']+(y+42)*z['height']/320)
   p.mouse.click(*pt(75+125*['Куля','Ромб','Крапля'].index(r['flask']),120));p.mouse.move(*pt(200,150));p.mouse.down()
   f.locator('#readout').filter(has_text='50 / 50').wait_for(timeout=15000)
   p.mouse.up()
   drag(pt(330,50),pt(200,45));p.wait_for_timeout(670);drag(pt(330,165),pt(200,147))
   break
  z=f.locator('#kettle').bounding_box()
  def pot(x=627,y=504):return z['x']+x*z['width']/1254,z['y']+y*z['height']/1254
  if s['op']=='heat':
   f.locator('#rail input').evaluate('(el,t)=>{el.value=t;el.dispatchEvent(new Event("input"))}',s['range'][0])
  if s['op']=='stir':
   p.mouse.move(*pot(870,504));p.mouse.down()
   for j in range(1,21*s['turns']+3):
    a=j*math.pi*2/21*s['dir']
    p.mouse.move(*pot(627+240*math.cos(a),504+150*math.sin(a)))
   p.mouse.up()
  if s['op']=='add':
   sample=f.locator('.sample[data-id="'+r['parts'][s['j']]['id']+'"]')
   def center(el):
    b=el.bounding_box();return b['x']+b['width']/2,b['y']+b['height']/2
   for j in range(s['count']):
    if s['unit']=='кр.':f.locator('.pipette').click(force=True)
    elif s['unit']=='ложки':
     sample.click(force=True);drag(center(f.locator('.scoop')),pot())
    else:drag(center(sample),pot())
    if s['count']>1:p.wait_for_function('j=>player.alchemy.run?.phase?.served>=j',arg=j+1,timeout=4200)
   if n==2 and i==2:
    assert p.evaluate("GardenStore.stock('alchemy_009')")==int(first)
    snap('mint-dose')
 p.wait_for_function('()=>player.alchemy.run===null')
 print('FINISH',p.evaluate('player.alchemy.lastFeedback'))
 assert p.evaluate('id=>player.alchemy.best[id]>=60',r['id'])
 snap('result'+str(n)+('-academy' if first else ''))
 p.evaluate('document.getElementById("alchemy-panel").academy.close()')
def main():
 global p
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=os.getenv('CHROME'),args=['--no-sandbox'])
  p=b.new_page(viewport={'width':932,'height':430},has_touch=True,is_mobile=True)
  errors=[]
  p.on('pageerror',lambda e: (errors.append(str(e)),print('JS ERR',e)))
  p.on('dialog',lambda d:(print(d.message),d.accept()))
  p.set_default_timeout(10000)
  p.add_init_script('window.realNow=Date.now.bind(Date)')
  p.goto(url)
  try:
   p.wait_for_function('()=>document.getElementById("offline-status").textContent.includes("Готово")',timeout=20000)
   snap('menu')
   print('OFFLINE READY',p.evaluate('async()=> (await (await caches.open((await caches.keys())[0])).keys()).length'))
   p.context.set_offline(True)
   if 'garden' in sys.argv:garden()
   if 'first' in sys.argv:brew(0,True)
   if 'mint' in sys.argv:
    if 'garden' not in sys.argv:
     launch('Професор')
     p.evaluate("GardenStore.save({},{id:'alchemy_009',claimId:'qa'})")
    brew(2,first=True)
    p.evaluate("player.inventory.push({id:'alchemy_007',quantity:1},{id:'training_essence',quantity:1});saveGame()")
    print(p.evaluate('Course.recipes[2].parts'))
    brew(2)
   if 'exam' in sys.argv:
    launch('Професор')
    p.evaluate("()=>{const f=openAlchemy();f.remove();player.alchemy={version:1,history:[],issued:{},bag:{},xp:0,coins:0,points:0,certificates:{},passed:{1:true},best:Object.fromEntries(Course.recipes.slice(0,5).map(r=>[r.id,95]))};saveGame()}")
    brew(5)
    assert p.evaluate('!!player.alchemy.certificates[1]')
   assert not errors,errors
  except:
   snap('error'+sys.argv[1])
   for f in p.frames:
    try:print(f.locator('body').inner_text(timeout=500)[-430:])
    except:pass
   traceback.print_exc()
   raise
  finally:b.close()
if __name__=='__main__':main()
