const fs=require('fs'),path=require('path'),http=require('http');
const {chromium}=require('/home/hatch/workspace/opengame/node_modules/playwright');
const web='/home/hatch/workspace/emptybox-companion-ios/EmptyBox/Resources/Web';
const mime={'.js':'application/javascript','.css':'text/css','.html':'text/html;charset=utf-8','.png':'image/png','.webp':'image/webp','.mp3':'audio/mpeg','.mp4':'video/mp4','.jpg':'image/jpeg','.json':'application/json','.webmanifest':'application/manifest+json'};
const server=http.createServer((req,res)=>{const p=path.resolve(web,'.'+decodeURIComponent(new URL(req.url,'http://x').pathname));fs.readFile(p,(e,b)=>{if(e){res.writeHead(404).end();return;}res.writeHead(200,{'content-type':mime[path.extname(p)]||'application/octet-stream'});res.end(b);});});
(async()=>{await new Promise(r=>server.listen(0,r));const base='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch();const ctx=await browser.newContext({viewport:{width:390,height:844},locale:'zh-CN',isMobile:true,hasTouch:true,deviceScaleFactor:2});
const page=await ctx.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
await ctx.addInitScript(()=>{localStorage.setItem('emptybox.daily.v3',JSON.stringify({settings:{profile:{onboarded:true,names:{load:'原称呼',zuo:'原左见',lin:'原林创'},prefs:[]},proactive:true,companionProfile:{voiceEnabled:false,proactive:true,birthday:'03-15'}},chats:{load:[],zuo:[],lin:[]},memories:{load:[],zuo:[],lin:[]},customCG:{load:[],zuo:[],lin:[]}}));window.webkit={messageHandlers:{emptybox:{postMessage(m){setTimeout(()=>window.__iosReply?.({id:m.id,value:m.action==='companion.pending'?[]:true,error:null}),1);}}}};});
await ctx.addInitScript({path:'/home/hatch/workspace/emptybox-companion-ios/EmptyBox/Resources/ios-bridge.js'});
await page.goto(base+'/index.html');await page.waitForTimeout(1000);await page.click('#v23-dock-settings');await page.waitForTimeout(800);
for(const [name,y] of [['top',0],['avatar-ai',1520],['memory-display',6080]]){
 await page.evaluate(v=>{document.getElementById('unified-settings-body').scrollTop=v;},y);
 await page.waitForTimeout(400);
 await page.screenshot({path:'/home/hatch/workspace/emptybox-companion-ios/analysis/build80/'+name+'.png'});
}
// save interaction check
await page.evaluate(()=>{document.getElementById('unified-settings-body').scrollTop=0;});
await page.click('#save-unified-settings');await page.waitForTimeout(300);
console.log('save status:',await page.locator('#settings-save-status').textContent());
console.log('errors',errors);
await browser.close();server.close();})();
