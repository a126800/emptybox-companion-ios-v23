/* build48 听歌：三人叠放头像当前在前 + 预览弹幕三行 */
(function(){
"use strict";
var LINES={load:"这首，适合你睡前听。",zj:"太慢了吧……不过还行。",lc:"像没干透的夜色。"};
var NAMES={load:"Load",zj:"左见",lc:"林创"};
function cur(){return NAMES[document.body.dataset.char]?document.body.dataset.char:"load"}
function sync(){
 var c=cur();
 document.querySelectorAll(".together i").forEach(function(el){
   var on=el.dataset.char===c;
   el.classList.toggle("on",on);
   el.style.zIndex=on?3:(el.dataset.char==="zj"?2:1);
   el.style.order=on?0:(el.dataset.char==="zj"?1:2);
 });
 var pair=document.getElementById("pairName"); if(pair)pair.textContent=NAMES[c];
 /* 弹幕三行固定预览文案：当前角色气泡 + 其余两人 */
 var bn=document.getElementById("bubbleName"),bt=document.getElementById("bubbleText");
 if(bn)bn.textContent=NAMES[c];
 if(bt)bt.textContent=LINES[c];
 document.querySelectorAll(".v41c-dline").forEach(function(el){
   var id=el.dataset.char,span=el.querySelector("span");
   if(span&&LINES[id])span.textContent=LINES[id];
 });
}
new MutationObserver(function(){setTimeout(sync,30)}).observe(document.body,{attributes:true,attributeFilter:["data-char"]});
var box=document.querySelector(".v41c-danmaku");
if(box)new MutationObserver(function(){setTimeout(sync,30)}).observe(box,{childList:true});
sync();setTimeout(sync,300);
})();
