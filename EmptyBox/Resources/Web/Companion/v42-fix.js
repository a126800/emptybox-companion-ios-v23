/* build42: 记忆/换装选人不跳私聊（闪屏根因）+ 立绘预加载 */
(function(){
"use strict";
var $=function(id){return document.getElementById(id)};
var NAMES={load:"Load",zj:"左见",lc:"林创"};
/* 预加载三人立绘/头像，切换时已解码不闪 */
["load","zj","lc"].forEach(function(c){
 ["../assets/avatars/"+c+".webp","sprites/"+c+"_normal.webp","full/"+c+"_normal.webp"].forEach(function(src){
  var i=new Image();i.decoding="async";i.src=src;if(i.decode)i.decode().catch(function(){});
 });
});
[["load","load_home1"],["zj","zuo_home"],["lc","lin_home"]].forEach(function(p){
 var i=new Image();i.decoding="async";i.src="../assets/chars/"+p[1]+"/neutral.webp";if(i.decode)i.decode().catch(function(){});
});
[["load","school"],["load","casual"],["load","plaid"],["load","apron"],["load","sleep"],["zj","school"],["zj","casual"],["zj","sleep"],["lc","school"],["lc","home"],["lc","shirt"]].forEach(function(p){
 var i=new Image();i.decoding="async";i.src="outfits/"+p[0]+"/"+p[1]+"/normal.webp";if(i.decode)i.decode().catch(function(){});
});
function mark(row,id){if(row)row.querySelectorAll("button").forEach(function(b){b.classList.toggle("on",b.dataset.char===id)})}
function setCurrent(id){
 var F=window.CompanionFeatures;
 if(F&&F.state)F.state.current=id;
 document.body.dataset.char=id;
}
/* 捕获阶段拦截 v40 whoRow 的 openChat 跳屏 */
document.addEventListener("click",function(e){
 var btn=e.target.closest&&e.target.closest(".v40-who button[data-char]");
 if(!btn)return;
 var id=btn.dataset.char;if(!NAMES[id])return;
 if(btn.closest("#memoryPanel")){
  e.preventDefault();e.stopImmediatePropagation();
  setCurrent(id);mark(btn.parentNode,id);
  var F=window.CompanionFeatures,st=F&&F.state;
  if($("memoryChar"))$("memoryChar").textContent=NAMES[id];
  var ta=$("memoryText");
  if(ta){ta.value=(st&&st.memory[id]&&st.memory[id].text)||"";ta.dispatchEvent(new Event("input",{bubbles:true}));}
 }else if(btn.closest("#lookPanel")){
  e.preventDefault();e.stopImmediatePropagation();
  setCurrent(id);mark(btn.parentNode,id);
  /* build49 原地切换：不藏面板、不跳私聊，直接同步舞台立绘+服装面板 */
  var F2=window.CompanionFeatures;
  if(F2&&F2.applyLook)F2.applyLook(id);
  if(F2&&F2.renderLookPanel)F2.renderLookPanel();
  var sn=$("stageName");if(sn)sn.textContent={load:"今晚，只等你一个人",zj:"副歌，只唱给你听",lc:"最后一笔，只为你留"}[id]||NAMES[id];
  mark($("lookPanel")&&$("lookPanel").querySelector(".v40-who"),id);
 }
},true);
})();
