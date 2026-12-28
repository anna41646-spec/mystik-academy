"""Only localhost and disposable browser profiles. Run after tools/build.py."""
import sys, threading, json, os
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from functools import partial
from pathlib import Path
from playwright.sync_api import sync_playwright
class Handler(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
class Server(ThreadingHTTPServer): request_queue_size=128
server=Server(('127.0.0.1',0),partial(Handler,directory='dist'))
threading.Thread(target=server.serve_forever,daemon=True).start()
url='http://127.0.0.1:%s/'%server.server_port
with sync_playwright() as pw:
    browser=getattr(pw,sys.argv[1]).launch()
    ctx=browser.new_context(viewport={'width':956,'height':440},has_touch=True)
    p=ctx.new_page()
    errors=[]
    p.on('pageerror',lambda e: errors.append(str(e)))
    p.goto(url)
    assert '0.9.127' in p.locator('.version').inner_text()
    p.get_by_text('Готово до гри офлайн',exact=True).wait_for(timeout=150000)
    p.locator('#new-game').click()
    p.locator('#hero-name').fill('Контроль')
    p.locator('#create-character').click()
    p.evaluate('()=>{player.level=25;player.faculty=GAME_DATA.faculties[0].id;saveGame()}')
    ctx.set_offline(True)
    p.reload(wait_until='domcontentloaded')
    p.locator('#continue-game').click()
    assert p.evaluate("player.name")== 'Контроль'
    p.evaluate('renderCampus()')
    p.evaluate('renderMap()')
    for room in p.evaluate('GAME_DATA.locations.map(x=>x.id)'):
        p.evaluate('id=>renderLocation(id)',room)
        if room in ('potions','library','greenhouse','dining'):
            p.locator('#location-content canvas').first.wait_for()
    for i in range(30):
        room=['library','potions','greenhouse','dining'][i%4]
        p.evaluate('id=>renderLocation(id)',room)
        p.locator('#location-content canvas').first.wait_for()
        p.wait_for_timeout(170)
        if i%5==0:
            print('transition',i+1,p.evaluate('({nodes:document.querySelectorAll("*").length,canvas:document.querySelectorAll("canvas").length,heap:performance.memory?.usedJSHeapSize})'))
        p.evaluate('renderCampus()')
    p.evaluate("renderLocation('greenhouse')")
    p.get_by_text('Станції',exact=True).click()
    assert p.get_by_role('dialog').get_by_role('button').count()>=17
    p.get_by_text('Посів насіння',exact=True).click()
    p.wait_for_timeout(2300)
    p.screenshot(path='greenhouse-'+sys.argv[1]+'.png')
    p.goto(url+'encyclopedia-v2.2.html')
    p.wait_for_function('Array.from(document.images).some(im=>im.naturalWidth>0)')
    p.goto(url+'lab/index.html')
    p.wait_for_function('document.getElementById("lab").children.length>0')
    print('Browser errors',errors)
    assert not errors
    browser.close()