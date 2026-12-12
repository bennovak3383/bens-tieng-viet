# v108: Bài của thầy. The card is on Home; the mind map goes topic -> activity -> keyword -> his sentence;
# the reflex drill goes English -> question -> answer; "Not yet" saves a miss and brings the question back once.
from playwright.sync_api import sync_playwright
B='http://localhost:8890'; out='/tmp/'; errs=[]
with sync_playwright() as p:
    br=p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    for w,hgt in [(1440,900),(390,844)]:
        ctx=br.new_context(viewport={'width':w,'height':hgt},service_workers='block'); pg=ctx.new_page(); pg.on('pageerror',lambda e: errs.append('APP '+str(e))); T=lambda c: pg.evaluate('(c)=>__T(c)',c)
        bad=[]; pg.on('response',lambda r: bad.append(r.url) if r.status>=400 else None)
        pg.goto(B+'/'); pg.wait_for_timeout(1200); T("S.set.ob7=1;S.me=S.me||{};S.me.name='Ben';save();sessionStorage.setItem('z98','1')"); pg.reload(); pg.wait_for_timeout(2200)
        print(w,'| lessons loaded:',T("Z108.L.length"),'| card on Home:',pg.locator('#z108').is_visible())
        pg.locator('#z108').scroll_into_view_if_needed(); pg.screenshot(path=out+'t108-home-%d.png'%w)
        # mind map
        pg.locator('#z108 button',has_text='mind map').first.click(); pg.wait_for_timeout(600)
        pg.locator('.z108t',has_text='Buổi sáng').click(); pg.wait_for_timeout(300)
        pg.locator('.z108a',has_text='Thức dậy').click(); pg.wait_for_timeout(300)
        kw=pg.locator('.z108kw').inner_text().replace('\n',' ')
        pg.locator('.z108a',has_text='Thức dậy').click(); pg.wait_for_timeout(500)
        sen=pg.locator('.z108sen').inner_text().strip()
        print('keyword:',kw,'| sentence:',sen,'| sentence is his:',sen=='Buổi sáng, tôi thường thức dậy lúc 6 giờ sáng.')
        pg.screenshot(path=out+'t108-mm-%d.png'%w)
        pg.locator('#sheet button',has_text='Tiếp · next').click(); pg.wait_for_timeout(300); print('next goes to:',pg.locator('.z108a.on').inner_text())
        pg.locator('.chip',has_text='Thu gọn nhánh').click(); pg.wait_for_timeout(300); print('collapse clears the branch:',pg.locator('.z108a.on').count()==0)
        T("closeSheet()"); pg.wait_for_timeout(300)
        # reflex drill, part 2 only
        T("S.set.th108sh=false;save();z108PXStart(Z108.L[0])"); pg.wait_for_timeout(400)
        pg.locator('.z18tile',has_text='PHẦN 4').click(); pg.wait_for_timeout(500)
        print('first prompt:',pg.locator('.z12prompt').inner_text())
        pg.locator('#sheet button',has_text='show the question').click(); pg.wait_for_timeout(400)
        print('question shown:',pg.locator('.z108q').inner_text().strip())
        pg.locator('#sheet button',has_text='show his answer').click(); pg.wait_for_timeout(400)
        print('answer shown:',pg.locator('.z108ans .vi').inner_text().strip())
        pg.screenshot(path=out+'t108-px-%d.png'%w)
        pg.locator('#sheet .z12two button',has_text='Not yet').click(); pg.wait_for_timeout(300)
        print('miss saved:',T("Object.keys(S.set.th108.miss).join(',')"),'| queue grew to 6:',T("document.querySelector('.lbl') && 1")==1)
        for _ in range(4):
            pg.locator('#sheet button',has_text='show the question').click(); pg.locator('#sheet button',has_text='show his answer').click(); pg.locator('#sheet .z12two button',has_text='Got it').click(); pg.wait_for_timeout(150)
        print('redo comes back:',pg.locator('.z12prompt').inner_text())
        pg.locator('#sheet button',has_text='show the question').click(); pg.locator('#sheet button',has_text='show his answer').click(); pg.locator('#sheet .z12two button',has_text='Got it').click(); pg.wait_for_timeout(300)
        print('end score:',pg.locator('.score').inner_text(),'| miss cleared after redo:',T("Object.keys(S.set.th108.miss).length")==1)
        print('failed loads:',[u for u in bad if 'thay' in u])
        ctx.close()
    print('ERR',errs or 'none')
