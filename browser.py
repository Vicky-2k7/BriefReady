import os,sys
from playwright.sync_api import sync_playwright
url=sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8192/'
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME','/usr/bin/chromium'),args=['--no-sandbox'])
 for width in [1360,375]:
  p=b.new_page(viewport={'width':width,'height':900},ignore_https_errors=True)
  errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.set_default_timeout(4000)
  if url.startswith('https'):
   import requests
   def get(route):
    r=requests.get(route.request.url,timeout=50)
    route.fulfill(status=r.status_code,body=r.content,content_type=r.headers['content-type'])
   p.route('**/*',get)
  p.goto(url,timeout=120000)
  def click(t):p.get_by_role('button',name=t,exact=True).click()
  src=p.locator('#source');out=p.locator('#out')
  assert p.locator('article').count()>5
  assert p.evaluate('document.documentElement.scrollWidth')<=width
  p.screenshot(path='/tmp/scope'+str(width)+'.png')
  p.locator('.quote').first.click()
  assert src.evaluate('x=>x.selectionEnd-x.selectionStart')>0
  click('Brief');assert '[ ] Contact form' in out.input_value() and '[ ] Blog' not in out.input_value()
  out.fill('Changed');click('Questions');assert 'blog' in out.input_value()
  p.evaluate("Object.defineProperty(navigator,'clipboard',{value:{writeText:async t=>window.copied=t},configurable:true})")
  click('Copy questions');assert p.evaluate('window.copied')==out.input_value()
  click('Brief');assert out.input_value()=='Changed';click('Reset draft')
  p.evaluate("Object.defineProperty(navigator,'clipboard',{value:null})")
  click('Copy brief');assert out.evaluate('x=>x.selectionEnd===x.value.length')
  click('Evidence');p.get_by_role('checkbox').first.uncheck();click('Brief');assert '[ ] three-page' not in out.input_value()
  src.fill('No search. <b>hello</b>');assert out.count()==0
  click('Review request →');assert p.locator('article b').count()==0
  click('Brief');assert '[ ] Search' not in out.input_value()
  click('Clear');click('Review request →');assert 'Paste a request' in p.locator('aside').inner_text()
  click('Conflicting instructions');click('Questions');assert 'search' in out.input_value().lower()
  click('Vague request');click('Brief');assert '[ ] Website' in out.input_value()
  click('Website');click('Review request →')
  assert not errors,errors
  print(width,'passed')
  p.close()
 b.close()
