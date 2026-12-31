/* build40 预览注入：倾听整屏/记忆卡/换装整屏/约会顶栏（不改功能逻辑） */
(function(){
"use strict";
document.body.classList.add("v40-injected");
var $=function(id){return document.getElementById(id)};
var CHARS=[["load","Load"],["zj","左见"],["lc","林创"]];
function whoRow(onPick){
 var d=document.createElement("div");d.className="v40-who";
 CHARS.forEach(function(c){
  var b=document.createElement("button");b.type="button";b.dataset.char=c[0];
  b.innerHTML='<img src="../assets/avatars/'+c[0]+'.webp" alt="">'+c[1];
  b.onclick=function(){onPick(c[0],d)};
  d.appendChild(b);
 });
 return d;
}
function markWho(row,id){if(!row)return;row.querySelectorAll("button").forEach(function(b){b.classList.toggle("on",b.dataset.char===id)})}
function subhead(title,sub,onBack){
 var d=document.createElement("div");d.className="v40-subhead";
 var back=document.createElement("button");back.type="button";back.className="v40-back";back.textContent="‹";back.onclick=onBack;
 var box=document.createElement("div");box.innerHTML="<h2></h2><p></p>";
 box.querySelector("h2").textContent=title;box.querySelector("p").textContent=sub;
 d.appendChild(back);d.appendChild(box);return d;
}
function curChar(){return document.body.dataset.char||"load"}
/* 约会顶栏 */
var gate=$("dateGate");
if(gate&&!gate.querySelector(".v40-subhead")){
 gate.insertBefore(subhead("约会 DATE","选人 · 选地点 · 剧情选项 / 自由输入",function(){
  var t=document.querySelector('#tabbar [data-tab="home"]');if(t)t.click();
 }),gate.firstChild);
 var di=$("dateInput");if(di)di.placeholder="或者自由输入你的行动…";
}
/* 记忆：顶栏+选人+卡片 */
var mem=$("memoryPanel");
if(mem&&!mem.querySelector(".v40-subhead")){
 var memWho=whoRow(function(id){
  if(window.CompanionFeatures&&CompanionFeatures.openChat){CompanionFeatures.openChat(id);setTimeout(function(){$("memoryBtn")&&$("memoryBtn").click()},60)}
 });
 mem.insertBefore(memWho,mem.firstChild);
 mem.insertBefore(subhead("长期记忆","按角色查看 · 保存 · 清空",function(){$("closeMemory")&&$("closeMemory").click()}),mem.firstChild);
 var list=document.createElement("div");list.className="v40-mem-list";
 var ta=$("memoryText");if(ta)ta.parentNode.insertBefore(list,ta);
 var clear=$("clearMemory");if(clear)clear.textContent="清空该角色记忆";
 function renderMem(){
  markWho(memWho,curChar());
  var lines=(ta?ta.value:"").split(/\n+/).map(function(x){return x.trim()}).filter(Boolean);
  list.innerHTML="";
  if(!lines.length){list.innerHTML='<div class="v40-mem-empty">还没有长期记忆，点这里写一条</div>'}
  lines.forEach(function(line){
   var c=document.createElement("div");c.className="v40-mem-card";
   var b=document.createElement("b");b.textContent=line;
   var s=document.createElement("small");s.textContent="长期记忆";
   c.appendChild(b);c.appendChild(s);list.appendChild(c);
  });
  list.querySelectorAll(".v40-mem-card,.v40-mem-empty").forEach(function(c){
   c.onclick=function(){mem.classList.add("v40-editing");if(ta)ta.focus()};
  });
 }
 new MutationObserver(function(){if(!mem.hidden){mem.classList.remove("v40-editing");renderMem()}})
  .observe(mem,{attributes:true,attributeFilter:["hidden"]});
 if(ta)ta.addEventListener("input",renderMem);renderMem();setTimeout(renderMem,400);
}
/* 换装：顶栏+选人+整屏态 */
var look=$("lookPanel");
if(look&&!look.querySelector(".v40-subhead")){
 var lookWho=whoRow(function(id){
  if(window.CompanionFeatures&&CompanionFeatures.openChat){CompanionFeatures.openChat(id);setTimeout(function(){$("lookBtn")&&$("lookBtn").click()},60)}
 });
 look.insertBefore(lookWho,look.firstChild);
 look.insertBefore(subhead("换装 / 场景与服装","选服装 · 换场景，三人各自保存",function(){$("closeLook")&&$("closeLook").click()}),look.firstChild);
 new MutationObserver(function(){
  var open=!look.hidden;
  document.body.classList.toggle("v40-look-open",open);
  if(open){markWho(lookWho,curChar());
   var art=$("artLook");if(art){art.hidden=false;art.textContent="⛶ 全屏看立绘"}
  }
 }).observe(look,{attributes:true,attributeFilter:["hidden"]});if(!look.hidden){document.body.classList.add("v40-look-open");markWho(lookWho,curChar())}
 var art=$("artLook");
 if(art)art.addEventListener("click",function(e){
  if(document.body.classList.contains("v40-look-open")){
   e.stopImmediatePropagation();e.preventDefault();
   look.hidden=true;var sm=$("spriteMode");if(sm)sm.click();
  }
 },true);
}
/* 倾听整屏 */
var page=document.createElement("section");page.id="v40-listen-page";page.hidden=true;
var listenChar="load",timer=null,secs=0,running=false;
var lWho=whoRow(function(id){listenChar=id;syncListen()});
page.appendChild(subhead("倾听","他安静陪着你，不用说话",function(){stopTimer();page.hidden=true}));
page.appendChild(lWho);
var circle=document.createElement("div");circle.className="v36-breathe-circle";
circle.innerHTML='<img alt="">';page.appendChild(circle);
var time=document.createElement("div");time.className="v36-listen-time";time.textContent="00:00";page.appendChild(time);
var sub=document.createElement("div");sub.className="v36-listen-sub";page.appendChild(sub);
var toggle=document.createElement("button");toggle.type="button";toggle.className="v36-listen-toggle";toggle.textContent="开始倾听";page.appendChild(toggle);
document.body.appendChild(page);
function fmt(s){return String(Math.floor(s/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0")}
function syncListen(){
 markWho(lWho,listenChar);
 circle.querySelector("img").src="../assets/avatars/"+listenChar+".webp";
 var name={load:"Load",zj:"左见",lc:"林创"}[listenChar];
 sub.innerHTML="倾听模式 · "+name+" 在旁边陪着你<br>呼吸放慢，什么都不用做";
}
function stopTimer(){if(timer)clearInterval(timer);timer=null;running=false;toggle.textContent=secs?"继续倾听":"开始倾听"}
toggle.onclick=function(){
 if(running){stopTimer();return}
 running=true;toggle.textContent="暂停倾听";
 timer=setInterval(function(){secs++;time.textContent=fmt(secs)},1000);
};
window.V40Listen={open:function(id){listenChar=id||curChar();syncListen();page.hidden=false}};
/* 路由 voice-* 打开倾听屏（抽屉入口）；私聊工具语音输入保留原录音 */
if(location.hash.indexOf("voice")>=0){setTimeout(function(){window.V40Listen.open()},300)}
})();
