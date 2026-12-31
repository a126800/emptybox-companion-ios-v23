const { chromium } = require('/home/hatch/workspace/guanmo-studio/node_modules/playwright-core');
const http = require('http'), fs = require('fs'), path = require('path');
const root = '/home/hatch/workspace/emptybox-companion-ios/EmptyBox/Resources/Web';
const mime = {'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.json':'application/json','.mp3':'audio/mpeg','.woff2':'font/woff2'};
const server = http.createServer((req,res)=>{
  let u = decodeURIComponent(req.url.split('?')[0]); if(u.endsWith('/')) u+='index.html';
  const f = path.join(root,u);
  fs.readFile(f,(e,d)=>{ if(e){res.writeHead(404);res.end('nf');} else {res.writeHead(200,{'Content-Type':mime[path.extname(f)]||'application/octet-stream'});res.end(d);} });
});
(async()=>{
  await new Promise(r=>server.listen(0,r));
  const port = server.address().port;
  const browser = await chromium.launch({executablePath: process.env.HOME+'/.cache/ms-playwright/chromium-1260/chrome-linux/chrome', args:['--no-sandbox']}).catch(async e=>{
    const {execSync}=require('child_process');
    const p=execSync("ls ~/.cache/ms-playwright/chromium-*/chrome-linux/chrome ~/.cache/ms-playwright/chromium_headless_shell-*/chrome-linux/headless_shell 2>/dev/null | head -1").toString().trim();
    return chromium.launch({executablePath:p,args:['--no-sandbox']});
  });
  const page = await browser.newPage({viewport:{width:390,height:844}, deviceScaleFactor:2});
  page.on('pageerror',e=>console.log('PAGEERROR',e.message));
  page.on('console',m=>{if(m.type()==='error')console.log('CONSOLE',m.text().slice(0,200));});
  await page.addInitScript(()=>{localStorage.setItem('eb_look_v1',JSON.stringify({load:{outfit:'school'},zj:{outfit:'casual'},lc:{outfit:'shirt'}}));localStorage.setItem('eb_ny_outfit_v1','2');window.IOSBridge={request:async()=>({}),toast:()=>{},flush:()=>true,renderStatus:()=>{}};window.NativeHttp={post:async()=>JSON.stringify({choices:[{message:{content:'test'}}]})};});
  await page.goto(`http://127.0.0.1:${port}/index.html#skiponboard`,{waitUntil:'domcontentloaded'}).catch(()=>{});
  await page.waitForTimeout(1500);
  await page.screenshot({path:'/home/hatch/workspace/emptybox-companion-ios/analysis/build67/home.png'});
  // shura
  const shura = page.locator('#v23-shura');
  if(await shura.count()){ await page.evaluate(()=>document.getElementById('v23-shura')?.click()); }
  await page.waitForTimeout(2000);
  await page.screenshot({path:'/home/hatch/workspace/emptybox-companion-ios/analysis/build67/shura.png'});
  console.log('home sprite',await page.evaluate(()=>document.getElementById('v23-sprite')?.getAttribute('src')));console.log('shura visible', await page.locator('#three-person-scene').isVisible().catch(()=>false));
  await page.evaluate(()=>{document.getElementById('three-person-scene').hidden=true;document.body.classList.remove('three-person-open');document.querySelectorAll('.screen').forEach(e=>e.classList.remove('active'));document.getElementById('screen-settings').classList.add('active');document.getElementById('screen-settings').style.display='flex';});
  await page.waitForTimeout(1200);
  await page.screenshot({path:'/home/hatch/workspace/emptybox-companion-ios/analysis/build67/settings.png'});
  await page.evaluate(()=>{const b=document.getElementById('unified-settings-body');if(b)b.scrollTop=900;window.scrollTo(0,900);});
  await page.waitForTimeout(500);
  await page.screenshot({path:'/home/hatch/workspace/emptybox-companion-ios/analysis/build67/settings2.png'});
  // call screen via Companion
  await page.goto(`http://127.0.0.1:${port}/Companion/index.html#skiponboard`,{waitUntil:'domcontentloaded'}).catch(()=>{});
  await page.waitForTimeout(1500);
  await page.evaluate(()=>{ const o=document.getElementById('callOverlay'); if(o)o.hidden=false; document.body.dataset.char='zj'; });
  await page.waitForTimeout(600);
  await page.screenshot({path:'/home/hatch/workspace/emptybox-companion-ios/analysis/build67/call.png'});
  await browser.close(); server.close();
  console.log('done');
})();
