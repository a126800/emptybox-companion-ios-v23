/* build69 一起听歌：聊天记录贴输入栏上方，发送/回复立刻看得见 */
(function(){
"use strict";
var panel=document.querySelector(".listen-chat");
var inputBar=document.querySelector(".listen-chat-input");
var log=document.getElementById("listenChatLog");
if(!panel||!inputBar||!log)return;
panel.classList.add("v69-docked");
inputBar.parentNode.insertBefore(panel,inputBar);
function sync(){
  panel.classList.toggle("has-lines",log.children.length>0);
  log.scrollTop=log.scrollHeight;
}
new MutationObserver(sync).observe(log,{childList:true});
sync();
})();
