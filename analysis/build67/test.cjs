const { chromium } = require('/home/hatch/workspace/guanmo-studio/node_modules/playwright-core');
const http=require('http'),fs=require('fs'),path=require('path');
const root='/home/hatch/workspace/emptybox-companion-ios/EmptyBox/Resources/Web';
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.json':'application/json','.mp3':'audio/mpeg'};
const server=http.createServer((req,res)=>{let u=decodeURIComponent(req.url.split('?')[0]);if(u.endsWith('/'))u+='index.html';const f=path.join(root,u);fs.readFile(f,(e,d)=>{if(e){res.writeHead(404);res.end();}else{res.writeHead(200,{'Content-Type':mime[path.extname(f)]||'application/octet-stream'});res.end(d);}});});
(async()=>{
 await new Promise(r=>server.listen(0,r)); const port=server.address().port;
 const exe=require('child_process').execSync("ls ~/.cache/ms-playwright/chromium-*/chrome-linux/chrome | head -1").toString().trim();
 const browser=await chromium.launch({executablePath:exe,args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
 const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:2});
 page.on('pageerror',e=>console.log('PAGEERROR',e.message));
 await page.addInitScript(()=>{
   localStorage.setItem('eb_profile_v1',JSON.stringify({apiKey:'chat-key',baseUrl:'https://relay.example/v1',model:'m1',zhipuKey:'zhipu-key',name:'me'}));localStorage.setItem('emptybox.daily.v3',JSON.stringify({settings:{base:'https://relay.example/v1',key:'chat-key',model:'m1',zhipuKey:'zhipu-key',zhipuModel:'glm-4.6v-flash',profile:{onboarded:true,names:{load:'me',zuo:'me',lin:'me'}}},chats:{},memories:{}}));
   window.__calls={asr:0,asrJson:0,chat:0,translate:0,record:0};
   function wav(amp){const rate=16000,n=rate*0.9|0,ab=new ArrayBuffer(44+n*2),dv=new DataView(ab);const w=(o,t)=>{for(let i=0;i<t.length;i++)dv.setUint8(o+i,t.charCodeAt(i));};w(0,'RIFF');dv.setUint32(4,36+n*2,true);w(8,'WAVE');w(12,'fmt ');dv.setUint32(16,16,true);dv.setUint16(20,1,true);dv.setUint16(22,1,true);dv.setUint32(24,rate,true);dv.setUint32(28,rate*2,true);dv.setUint16(32,2,true);dv.setUint16(34,16,true);w(36,'data');dv.setUint32(40,n*2,true);for(let i=0;i<n;i++)dv.setInt16(44+i*2,Math.round(Math.sin(i/8)*amp*32767),true);return new Blob([ab],{type:'audio/wav'});}
   const seq=[0,0.25,0.25,0,0,0,0,0,0,0]; let idx=0;
   window.IOSCompanion=new Proxy({request:async()=>({}),openSettings:()=>{},recordStart:async()=>{window.__calls.record++;return true;},recordCancel:async()=>true,recordStop:async()=>wav(seq[Math.min(idx++,seq.length-1)]),clearChat:()=>{}},{get:(t,k)=>k in t?t[k]:async()=>({})});
   window.IOSBridge={request:async()=>({}),toast:()=>{},flush:()=>true,renderStatus:()=>{}};
   const realFetch=window.fetch.bind(window);
   window.fetch=async(url,opts={})=>{
     const u=String(url);
     if(u.includes('audio/transcriptions')){
       window.__calls.asr++;
       const isJson=(opts.headers&&opts.headers['Content-Type']==='application/json');
       if(isJson){window.__calls.asrJson++;return new Response(JSON.stringify({text:'你好左见'}),{status:200,headers:{'Content-Type':'application/json'}});}
       return new Response(JSON.stringify({error:{code:'400',message:'multipart rejected test'}}),{status:400,headers:{'Content-Type':'application/json'}});
     }
     if(u.includes('relay.example')){
       const body=JSON.parse(opts.body||'{}');
       const sys=body.messages?.[0]?.content||'';
       if(sys.includes('日文翻译')){window.__calls.translate++;if(window.__calls.translate<3)return new Response(JSON.stringify({error:{message:'busy'}}),{status:500,headers:{'Content-Type':'application/json'}});return new Response(JSON.stringify({choices:[{message:{content:'こんにちは'}}]}),{status:200,headers:{'Content-Type':'application/json'}});}
       window.__calls.chat++;return new Response(JSON.stringify({choices:[{message:{content:'听见了，你好。'}}]}),{status:200,headers:{'Content-Type':'application/json'}});
     }
     return realFetch(url,opts);
   };
 });
 await page.goto(`http://127.0.0.1:${port}/Companion/index.html#call-zj`,{waitUntil:'domcontentloaded'});
 await page.waitForTimeout(9000);
 const state=await page.evaluate(()=>({calls:window.__calls,status:document.getElementById('callStatus')?.textContent,transcript:document.getElementById('callTranscript')?.innerText,talkVisible:(()=>{const b=document.getElementById('callTalk');return b&&getComputedStyle(b).display!=='none';})()}));
 console.log(JSON.stringify(state,null,2));
 const tr=await page.evaluate(async()=>{try{return await window.CompanionFeatures.translateLines(['你好']);}catch(e){return 'ERR '+e.message;}});
 console.log('translate result',tr,'calls',await page.evaluate(()=>window.__calls));
 await page.screenshot({path:'/home/hatch/workspace/emptybox-companion-ios/analysis/build67/call-auto.png'});
 await browser.close();server.close();
})();
