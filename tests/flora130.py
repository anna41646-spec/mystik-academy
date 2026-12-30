from playwright.sync_api import sync_playwright
import threading,http.server as h,sys
class Handler(h.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
s=h.ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=s.serve_forever,daemon=True).start()
engine=sys.argv[1]
with sync_playwright() as pw:
 b=getattr(pw,engine).launch()
 p=b.new_page(viewport=dict(width=440,height=956),is_mobile=True,has_touch=True,service_workers='block')
 p.set_default_timeout(12000)
 errors=[]
 p.on('pageerror',lambda e: (print('ERROR',e),errors.append(str(e))))
 def snap(n):p.screenshot(path='qa-'+engine+'-'+n+'.png')
 def btn(t):p.get_by_role('button',name=t,exact=True).click()
 def cl(q):p.locator(q).first.click()
 try:
  p.goto('http://127.0.0.1:%s/'%s.server_port)
  cl('#flora-trial')
  btn('Професорка')
  cl('.hs-grid .hs-row')
  for x in range(30):
   if p.locator('article button').filter(has_text='Підсохлу').count():break
   cl('article .hs-primary')
  p.wait_for_timeout(400)
  snap('lesson')
  btn('Книга')
  cl('.fc-figure')
  cl('.fc-glass button')
  p.wait_for_timeout(400)
  snap('book')
  cl('[data-folio="close"]')
  btn(p.evaluate('FloraCourse[0].answers[0]'))
  for x in range(10):
   if p.locator('.flora-demo').count():break
   cl('article .hs-primary')
  p.locator('.flora-demo').wait_for()
  for x in range(15):
   cl('article .hs-primary')
   if not p.locator('.hs-say').count():break
  can=p.locator('.fg-game')
  can.wait_for()
  r=can.bounding_box()
  p.mouse.move(r['x']+94*r['width']/600,r['y']+104*r['height']/600)
  p.mouse.down();p.mouse.up()
  assert p.evaluate("Object.values(player.garden.school.runs)[0].n")>0
  snap('field')
  print('PASS lesson, guide, book, tool',engine)
  cl('.hs-return')
  cl('.hs-return')
  cl('.hs-read')
  snap('cover')
  cl('[data-folio="close"]')
  p.get_by_text('Моя оранжерея',exact=True).click()
  cl('.hs-grid .hs-row')
  snap('bed')
  for i in range(21):
   if p.locator('.cv-next').count():
    cl('.cv-next')
    continue
   target=p.locator('[data-cv][data-to]').first
   a,z=target.evaluate("""e=>[e.dataset.from,e.dataset.to].map(q=>{const p=new DOMPoint(...q.split(',').map(Number)).matrixTransform(e.ownerSVGElement.getScreenCTM());return [p.x,p.y]})""")
   p.mouse.move(*a);p.mouse.down();p.mouse.move(*z,steps=6)
   if target.get_attribute('data-cv')=='water': p.wait_for_timeout(1900)
   p.mouse.up()
   p.wait_for_timeout(100)
  assert p.evaluate('player.garden.school.harvest[0]')>0
  print('PASS five days',engine)
  p.reload()
  cl('#flora-trial')
  btn('Професорка')
  can.wait_for()
  assert p.evaluate("Object.values(player.garden.school.runs)[0].n")>0
  for w,h in [(320,694),(956,440),(390,844)]:
   p.set_viewport_size(dict(width=w,height=h));p.wait_for_timeout(240)
   for sel in ['.hs-page','.fg-game','.hs-x','.fg-info']:
    a=p.locator(sel).bounding_box()
    assert a['x']>=-1 and a['x']+a['width']<=w+1 and a['y']+a['height']<=h+1 and a['width']>0,(sel,a)
  cl('.hs-return')
  cl('.hs-return')
  for i,q in [(0,'.herb-seedbed canvas'),(1,'.soil-stage'),(5,'.clm-box input')]:
   p.locator('.hs-grid').last.locator('button').nth(i).click()
   cl('.hs-primary')
   p.locator(q).first.wait_for()
   p.wait_for_timeout(500)
   snap('extra'+str(i))
   if i==5:
    for j in range(4):
     el=p.locator(q).nth(j)
     el.evaluate('e=>{e.value=[0,50,19,2][Array.from(e.closest(".clm-box").querySelectorAll("input")).indexOf(e)];e.dispatchEvent(new Event("input"));e.dispatchEvent(new Event("change"))}')
    p.locator('.hs-banner').wait_for()
   cl('.hs-return')
   cl('.hs-return')
  print('PASS additional stations',engine)
  assert not errors,errors
  print('PASS reload and fit',engine)
 finally:
  snap('end')
  print(p.locator('body').inner_text()[-320:])
  b.close()
