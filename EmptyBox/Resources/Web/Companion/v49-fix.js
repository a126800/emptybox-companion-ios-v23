/* build49: 返回键内联锁44正圆（防任何旧CSS/缓存）+ 换装预加载 */
(function(){
"use strict";
var SEL="#ios-return-daily,.ios-return-daily,#backBtn,.group-back,.v40-back,#gateBack,.room-head .back,#tp-close";
function lock(el){
 if(!el||el._v49)return;el._v49=1;
 var s=el.style;
 s.setProperty("width","44px","important");s.setProperty("height","44px","important");
 s.setProperty("min-width","44px","important");s.setProperty("min-height","44px","important");
 s.setProperty("max-width","44px","important");s.setProperty("max-height","44px","important");
 s.setProperty("aspect-ratio","1/1","important");s.setProperty("border-radius","50%","important");
 s.setProperty("padding","0","important");s.setProperty("flex","0 0 44px","important");
 s.setProperty("box-sizing","border-box","important");
 if(el.id==="ios-return-daily"){
  s.setProperty("position","fixed","important");s.setProperty("left","16px","important");
  s.setProperty("top","max(calc(env(safe-area-inset-top) + 10px),54px)","important");
  s.setProperty("z-index","9999","important");
  if(el.textContent.trim().length>1)el.textContent="‹";
 }
}
function scan(){document.querySelectorAll(SEL).forEach(lock)}
scan();
new MutationObserver(scan).observe(document.documentElement,{childList:true,subtree:true});
/* 三人全部服装 normal 预解码，选装不闪 */
[["load","school"],["load","casual"],["load","plaid"],["load","apron"],["load","sleep"],
 ["zj","school"],["zj","casual"],["zj","sleep"],["lc","school"],["lc","home"],["lc","shirt"]]
.forEach(function(p){
 var i=new Image();i.decoding="async";i.src="outfits/"+p[0]+"/"+p[1]+"/normal.webp";
 if(i.decode)i.decode().catch(function(){});
});
})();
