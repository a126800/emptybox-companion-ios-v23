/* v56-c 元旦换装：私聊换装页金色入口 + overlay 选人三套；主页跟随元旦装。
   选套号(1/2/3)存 localStorage eb_ny_outfit_v1；主页 #v23-sprite 永远日常立绘（三人都是）；私聊舞台 #sprite 穿对应款；恢复日常清存档。
   只新增本文件 + css/v56-c.css + assets/ny/ 9 张图，不改既有逻辑：
   unified-ui renderV23Home 每次换人都会把 sprite 写回日常图，
   本模块观察 sprite src 与 home[data-v23-char] 变化后重新套上元旦装。 */
(function(){
"use strict";
if(window.__ebNyV56)return;window.__ebNyV56=true;

var KEY="eb_ny_outfit_v1";
var CHARS={
  load:{name:"Load",file:"load",daily:"assets/chars/load_home1/neutral.webp",
        sets:["黑紫机能长风衣","皮衣机车紫衬衫","暗黑街头西装"]},
  zj:{name:"左见",file:"zuo",daily:"assets/chars/zuo_home/neutral.webp",
        sets:["红亮片舞台装","狗狗耳红卫衣","皮衣红围巾"]},
  lc:{name:"林创",file:"lin",daily:"assets/chars/lin_home/neutral.webp",
        sets:["黑蓝机能长风衣","皮衣机车蓝衬衫","暗黑西装冰蓝衬衫"]}
};
var ORDER=["load","zj","lc"];
var SET_LABEL=["第一套","第二套","第三套"];

function readSet(){
  try{
    var raw=localStorage.getItem(KEY);
    if(!raw)return 0;
    var n=parseInt(raw,10);
    if(!(n>=1&&n<=3)){ /* 容忍 {"set":n} 旧写法 */
      try{n=parseInt(JSON.parse(raw).set,10)}catch(e){n=0}
    }
    return n>=1&&n<=3?n:0;
  }catch(e){return 0}
}
var outfit=readSet();          /* 0=日常，1/2/3=元旦套号 */
var previewChar="load";        /* overlay 里正在预览的人 */
var home=null,sprite=null,entry=null,entrySub=null,overlay=null,closeTimer=0;
var chatSprite=null,lastDailySrc="";
/* build75: 恢复之前服装，三人各记各的（之前只有一个全局 lastDailySrc，
   切人后恢复会串到别人的衣服；重载后为空则恢复没反应）。 */
var prevDaily={load:"",zj:"",lc:""};
var prevHomeDaily={load:"",zj:"",lc:""};
var DEFAULT_OUTFIT={load:"casual",zj:"school",lc:"home"};
function savedOutfit(charId){
  var look={};
  try{look=JSON.parse(localStorage.getItem("eb_look_v1")||"{}")||{};}catch(e){}
  try{var rootData=JSON.parse(localStorage.getItem("emptybox.daily.v3")||"{}");
    var fresh=(rootData.companion&&rootData.companion.eb_look_v1)||{};
    for(var k in fresh)if(fresh[k])look[k]=fresh[k];}catch(e){}
  return (look[charId]&&look[charId].outfit)||DEFAULT_OUTFIT[charId];
}
function derivedDailySrc(charId){
  return (inCompanion?"":"Companion/")+"outfits/"+charId+"/"+savedOutfit(charId)+"/normal.webp";
}
function snapshotPrevDaily(){
  ORDER.forEach(function(id){if(!prevDaily[id])prevDaily[id]=derivedDailySrc(id);});
}
var inCompanion=location.pathname.indexOf("/Companion/")!==-1;

function curChar(){
  var c=home&&home.dataset?home.dataset.v23Char:"";
  if(CHARS[c])return c;
  var src=chatSprite?(chatSprite.getAttribute("src")||""):"";
  if(src.indexOf("zuo-ny")!==-1||/(^|\/)zj[_\/]/.test(src))return "zj";
  if(src.indexOf("lin-ny")!==-1||/(^|\/)lc[_\/]/.test(src))return "lc";
  if(src.indexOf("load-ny")!==-1||/(^|\/)load[_\/]/.test(src))return "load";
  var nm=document.getElementById("chatName");
  if(nm){if(nm.textContent.indexOf("左见")!==-1)return "zj";if(nm.textContent.indexOf("林创")!==-1)return "lc"}
  return "load";
}
function nySrc(charId,set){return (inCompanion?"../":"")+"assets/ny/"+CHARS[charId].file+"-ny"+set+"-normal.webp"}

/* 把主页立绘套成当前人物对应的元旦装 / 日常装（已是目标图则不动，避免观察器自触发循环） */
function apply(){
  /* build85: 元旦装主页跟随三人——穿了元旦装主页就显示对应人物的元旦装，
     换人跟随；脱下恢复日常（unified-ui renderV23Home 写日常图后观察器再套）。 */
  if(sprite){
    var cur0=sprite.getAttribute("src")||"";
    if(cur0&&cur0.indexOf("assets/ny/")===-1)prevHomeDaily[curChar()]=cur0;
    if(outfit>0){
      var homeTarget=nySrc(curChar(),outfit);
      if(cur0!==homeTarget)sprite.src=homeTarget;
    }else if(cur0.indexOf("assets/ny/")!==-1){
      var _o=savedOutfit(curChar()),_hi={load:{casual:'load_home1/neutral',plaid:'load_home2/neutral',school:'load/normal'},zj:{sleep:'zuo_home/neutral',school:'zuo/xf_normal',casual:'zuo_side/neutral'},lc:{home:'lin_home/neutral',school:'lin/normal',shirt:'lin_side2/neutral'}}[curChar()]||{};sprite.src=_hi[_o]?'assets/chars/'+_hi[_o]+'.webp':derivedDailySrc(curChar());
    }
    if(home)home.dataset.nyOutfit=outfit?String(outfit):"";
  }
  /* 私聊舞台穿元旦装 */
  if(chatSprite){
    var c=curChar(),cur=chatSprite.getAttribute("src")||"";
    if(cur&&cur.indexOf("assets/ny/")===-1){lastDailySrc=cur;prevDaily[c]=cur;}
    if(outfit>0){
      snapshotPrevDaily();
      var target=nySrc(c,outfit);
      if(cur!==target)chatSprite.src=target;
    }else if(cur.indexOf("assets/ny/")!==-1){
      /* 恢复之前服装：当前人回到他换元旦装之前那套；另外两人
         eb_look_v1 没被元旦装改过，打开时自然是各自之前那套。 */
      chatSprite.src=prevDaily[c]||derivedDailySrc(c);
    }
  }
  var lookBody=document.getElementById("lookBody");
  if(lookBody)lookBody.classList.toggle("v56c-ny-on",outfit>0);
  if(entry){
    entry.classList.toggle("is-on",outfit>0);
    if(entrySub)entrySub.textContent=outfit
      ?"已换装 · "+SET_LABEL[outfit-1]
      :"三人各三套";
    entry.setAttribute("aria-label",outfit
      ?"元旦换装，当前"+SET_LABEL[outfit-1]+"，点按更换"
      :"元旦换装，点按选服装");
  }
}

function save(){
  try{
    if(outfit>0)localStorage.setItem(KEY,String(outfit));
    else localStorage.removeItem(KEY);
  }catch(e){}
}
function preloadAll(){
  ORDER.forEach(function(id){
    for(var s=1;s<=3;s++){var im=new Image();im.src=nySrc(id,s)}
  });
}

/* ============ overlay ============ */
function el(tag,cls,text){
  var n=document.createElement(tag);
  if(cls)n.className=cls;
  if(text!=null)n.textContent=text;
  return n;
}
function buildOverlay(){
  overlay=el("div","v56c-overlay");overlay.id="v56c-ny-overlay";overlay.hidden=true;
  var scrim=el("div","v56c-scrim");scrim.setAttribute("aria-hidden","true");
  scrim.addEventListener("click",close);
  var sheet=el("section","v56c-sheet");
  sheet.setAttribute("role","dialog");sheet.setAttribute("aria-modal","true");
  sheet.setAttribute("aria-label","元旦换装");
  sheet.appendChild(el("div","v56c-grip"));

  var head=el("div","v56c-head"),copy=el("div","v56c-head-copy");
  copy.appendChild(el("p","v56c-kicker","NEW YEAR · 元旦限定"));
  var h2=el("h2");h2.appendChild(el("span","v56c-gold","元旦"));h2.appendChild(document.createTextNode("换装"));
  copy.appendChild(h2);
  copy.appendChild(el("p","v56c-sub","选一套，三个人都会换上各自对应的款式，主页、私聊、修罗场、约会、电话、听歌全场景跟随。"));
  var closeBtn=el("button","v56c-close");closeBtn.type="button";
  closeBtn.setAttribute("aria-label","关闭元旦换装");
  closeBtn.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  closeBtn.addEventListener("click",close);
  head.append(copy,closeBtn);sheet.appendChild(head);

  var tabs=el("div","v56c-tabs");tabs.setAttribute("role","tablist");
  tabs.setAttribute("aria-label","选择人物");
  ORDER.forEach(function(id){
    var b=el("button",null,CHARS[id].name);b.type="button";
    b.dataset.v56cChar=id;b.setAttribute("role","tab");
    b.addEventListener("click",function(){previewChar=id;renderSheet()});
    tabs.appendChild(b);
  });
  sheet.appendChild(tabs);

  var grid=el("div","v56c-grid");grid.id="v56c-grid";sheet.appendChild(grid);

  var foot=el("div","v56c-foot");
  var status=el("p","v56c-status");status.id="v56c-status";status.setAttribute("role","status");
  var restore=el("button","v56c-restore","恢复日常");restore.type="button";restore.id="v56c-restore";
  restore.addEventListener("click",function(){
    if(!outfit)return;
    outfit=0;save();apply();renderSheet();
    clearTimeout(closeTimer);closeTimer=setTimeout(close,320);
  });
  foot.append(status,restore);sheet.appendChild(foot);

  overlay.append(scrim,sheet);
  document.body.appendChild(overlay);
  document.addEventListener("keydown",function(e){
    if(e.key==="Escape"&&overlay&&!overlay.hidden)close();
  });
}

function renderSheet(){
  if(!overlay)return;
  overlay.querySelectorAll(".v56c-tabs button").forEach(function(b){
    b.setAttribute("aria-selected",String(b.dataset.v56cChar===previewChar));
  });
  var c=CHARS[previewChar],grid=overlay.querySelector("#v56c-grid");
  grid.replaceChildren();
  c.sets.forEach(function(name,i){
    var set=i+1,on=outfit===set;
    var card=el("button","v56c-card"+(on?" is-on":""));card.type="button";
    card.dataset.v56cSet=String(set);
    card.setAttribute("aria-pressed",String(on));
    card.setAttribute("aria-label",c.name+" "+SET_LABEL[i]+" "+name+(on?"，已穿上":""));
    var fig=el("span","v56c-fig"),img=document.createElement("img");
    img.src=nySrc(previewChar,set);img.alt="";img.decoding="async";
    fig.appendChild(img);card.appendChild(fig);
    var check=el("span","v56c-check");
    check.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 12.5l5 5L19.5 7"/></svg>';
    card.appendChild(check);
    card.appendChild(el("span","v56c-set",SET_LABEL[i]));
    card.appendChild(el("span","v56c-name",name));
    card.appendChild(el("span","v56c-worn","已穿上"));
    card.addEventListener("click",function(){
      snapshotPrevDaily();outfit=set;save();apply();renderSheet();
      clearTimeout(closeTimer);closeTimer=setTimeout(close,460);
    });
    grid.appendChild(card);
  });
  var status=overlay.querySelector("#v56c-status");
  if(outfit>0){
    status.replaceChildren(
      document.createTextNode("当前："+CHARS[curChar()].name+" 穿着 "),
      el("b",null,CHARS[curChar()].sets[outfit-1]),
      document.createTextNode("（"+SET_LABEL[outfit-1]+"）"));
  }else{
    status.textContent="当前是日常装，点一套立刻换上。";
  }
  overlay.querySelector("#v56c-restore").disabled=!outfit;
}

function open(){
  if(!overlay)buildOverlay();
  preloadAll();
  previewChar=curChar();
  renderSheet();
  clearTimeout(closeTimer);
  overlay.hidden=false;
  requestAnimationFrame(function(){overlay.classList.add("open")});
  var closeBtn=overlay.querySelector(".v56c-close");
  if(closeBtn)setTimeout(function(){closeBtn.focus({preventScroll:true})},60);
}
function close(){
  if(!overlay||overlay.hidden)return;
  overlay.classList.remove("open");
  clearTimeout(closeTimer);
  closeTimer=setTimeout(function(){overlay.hidden=true},380);
  if(entry)entry.focus({preventScroll:true});
}

/* ============ 私聊换装页入口（主页不显示） ============ */
function mountEntry(){
  if(!entry)return;
  var body=document.getElementById("lookBody");
  if(body&&entry.parentNode!==body)body.insertBefore(entry,body.firstChild);
}
function buildEntry(){
  entry=el("button","v56c-entry");entry.type="button";entry.id="v56c-ny-entry";
  entry.setAttribute("aria-haspopup","dialog");
  var ico=el("span","v56c-entry-ico");
  ico.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l1.7 4.6L18 9.2l-4.3 1.6L12 15.4l-1.7-4.6L6 9.2l4.3-1.6L12 3z"/><path d="M18.5 15.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2z"/></svg>';
  var copy=el("span","v56c-entry-copy");
  copy.appendChild(el("strong",null,"元旦换装"));
  entrySub=el("small",null,"三人各三套");copy.appendChild(entrySub);
  entry.append(ico,copy,el("span","v56c-entry-dot"));
  entry.addEventListener("click",open);
  mountEntry();
}

function init(){
  home=document.getElementById("screen-home");
  sprite=document.getElementById("v23-sprite");
  chatSprite=inCompanion?document.getElementById("sprite"):null;
  if(!home&&!chatSprite)return false;
  if(inCompanion){
    if(!document.getElementById("v56c-ny-entry"))buildEntry();
    else{entry=document.getElementById("v56c-ny-entry");entrySub=entry.querySelector("small");mountEntry()}
    /* lookBody 每次打开换装页都会重渲染，入口被清掉时重新挂回顶部 */
    var body=document.getElementById("lookBody");
    if(body)new MutationObserver(function(){mountEntry();apply()}).observe(body,{childList:true});
    if(chatSprite)new MutationObserver(apply).observe(chatSprite,{attributes:true,attributeFilter:["src"]});
    /* build65: 点日常服装 = 退出元旦装并真换。捕获阶段先清元旦装，
       否则 app.js 换好日常立绘后会被上面的观察器立刻盖回元旦装，看起来没反应。
       三人通用（元旦套号本就是三人共用一套号）。 */
    document.addEventListener("click",function(e){
      var chip=e.target&&e.target.closest?e.target.closest("#lookBody .chip[data-outfit]"):null;
      if(!chip||!outfit)return;
      outfit=0;save();apply();
    },true);
  }else{
    var old=document.getElementById("v56c-ny-entry");
    if(old)old.remove();
    if(sprite)new MutationObserver(apply).observe(sprite,{attributes:true,attributeFilter:["src"]});
    if(home)new MutationObserver(apply).observe(home,{attributes:true,attributeFilter:["data-v23-char"]});
    /* build85: 私聊里换了元旦装，回主页立刻跟随（重读存档再套） */
    var reread=function(){outfit=readSet();apply();};
    window.addEventListener("storage",function(e){if(!e.key||e.key===KEY)reread();});
    window.addEventListener("pageshow",reread);
    window.addEventListener("focus",reread);
    document.addEventListener("visibilitychange",function(){if(!document.hidden)reread();});
  }
  apply();
  return true;
}
if(!init()){
  var tries=0,timer=setInterval(function(){
    if(init()||++tries>40)clearInterval(timer);
  },150);
}

window.EBNyOutfit={
  open:open,close:close,apply:apply,reread:function(){outfit=readSet();apply();},
  get outfit(){return outfit},prevDaily:prevDaily,
  key:KEY
};
})();
