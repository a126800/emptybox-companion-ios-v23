/* build41-A 注入：私聊/群聊日期系统胶囊、群聊时间戳、输入条图/麦/表情、
   电话已接通文案与静音图标、修罗场头行/chips/人物左右服装。
   日期用真实今天/消息真实 ts，无 ts 不编时间；不改功能逻辑。 */
(function(){
"use strict";
var $=function(id){return document.getElementById(id)};
var NAMES={load:"Load",zj:"左见",lc:"林创"};
function loadJSON(key,fb){try{var v=JSON.parse(localStorage.getItem(key));return v==null?fb:v}catch(e){return fb}}
function saveJSON(key,v){try{localStorage.setItem(key,JSON.stringify(v))}catch(e){}}
function validTs(ts){return typeof ts==="number"&&isFinite(ts)&&ts>0}
function sameDay(a,b){var x=new Date(a),y=new Date(b);
  return x.getFullYear()===y.getFullYear()&&x.getMonth()===y.getMonth()&&x.getDate()===y.getDate()}
function dateLabel(ts){
  var d=new Date(validTs(ts)?ts:Date.now()),now=new Date();
  var md=(d.getMonth()+1)+"月"+d.getDate()+"日";
  if(sameDay(d.getTime(),now.getTime()))return "今天 · "+md;
  if(sameDay(d.getTime(),now.getTime()-86400000))return "昨天 · "+md;
  return (d.getFullYear()!==now.getFullYear()?d.getFullYear()+"年":"")+md;
}
function timeLabel(ts){if(!validTs(ts))return "";var d=new Date(ts);
  return String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0")}
function capsuleRow(text,sys){
  var row=document.createElement("div");row.className="v41-capsule-row";
  var c=document.createElement("span");c.className="v41-capsule"+(sys?" v41-sys":"");
  c.textContent=text;row.appendChild(c);return row;
}
var SVG={
  image:'<svg class="v23-icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3"/><circle cx="9" cy="10" r="1.8"/><path d="M3 17l5-4 4 3 3-2 6 4"/></svg>',
  mic:'<svg class="v23-icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>',
  emoji:'<svg class="v23-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M8.5 14.5a4.5 4.5 0 0 0 7 0"/><path d="M9 9.5h.01M15 9.5h.01"/></svg>',
  phone:'<svg class="v23-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h4l1.5 4.5L8 10a12 12 0 0 0 6 6l1.5-2.5L20 15v4a2 2 0 0 1-2.2 2A17 17 0 0 1 3 6.2 2 2 0 0 1 5 4z"/></svg>',
  volOff:'<svg class="v23-icon v41-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10v4h3l5 4V6l-5 4H4z"/><path d="M16 10l5 5M21 10l-5 5"/></svg>',
  vol:'<svg class="v23-icon v41-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10v4h3l5 4V6l-5 4H4z"/><path d="M15.5 9.5a4 4 0 0 1 0 5M18 7a7.5 7.5 0 0 1 0 10"/></svg>'
};

/* ---------- 私聊：顶部日期胶囊 + 输入占位 ---------- */
var input=$("input");if(input)input.placeholder="和他说点";
var gi=$("groupInput");
if(gi){
  var trimPh=function(){var p=gi.placeholder.replace(/[…\.]+$/,"");if(p!==gi.placeholder)gi.placeholder=p};
  new MutationObserver(trimPh).observe(gi,{attributes:true,attributeFilter:["placeholder"]});
  trimPh();
}
var msgBox=$("messages");
if(msgBox){
  var syncPrivate=function(){
    var chats=loadJSON("eb_chats_v1",{}),cur=document.body.dataset.char||"load";
    var hist=Array.isArray(chats[cur])?chats[cur]:[];
    var label=dateLabel(hist.length?hist[0].ts:null);
    var row=msgBox.querySelector(":scope > .v41-capsule-row");
    if(row&&row.textContent===label)return;
    if(row)row.remove();
    msgBox.insertBefore(capsuleRow(label,false),msgBox.firstChild);
    msgBox.scrollTop=msgBox.scrollHeight;
  };
  new MutationObserver(syncPrivate).observe(msgBox,{childList:true});
  syncPrivate();
}

/* ---------- 群聊：日期/系统胶囊 + 时间戳 + 图片消息 ---------- */
var groupBox=$("groupMessages");
function groupMsgs(){var v=loadJSON("eb_group_chat_v1",[]);return Array.isArray(v)?v:[]}
if(groupBox){
  var syncGroup=function(){
    var msgs=groupMsgs();
    var rows=Array.prototype.slice.call(groupBox.querySelectorAll(":scope > .group-msg"));
    var sig=msgs.length+"|"+(msgs.length?msgs[msgs.length-1].ts||"":"")+"|"+rows.length;
    if(groupBox.dataset.v41Sig===sig&&groupBox.querySelector(":scope > .v41-capsule-row"))return;
    groupBox.dataset.v41Sig=sig;
    groupBox.querySelectorAll(":scope > .v41-capsule-row").forEach(function(n){n.remove()});
    rows.forEach(function(row,i){
      var msg=msgs[i];if(!msg)return;
      var prev=msgs[i-1];
      if(i===0||(validTs(msg.ts)&&validTs(prev&&prev.ts)&&!sameDay(msg.ts,prev.ts))){
        groupBox.insertBefore(capsuleRow(dateLabel(msg.ts),false),row);
        if(i===0)groupBox.insertBefore(capsuleRow("三个人都在等你开口 · 气氛有点微妙",true),row);
      }
      var bubble=row.querySelector(".group-bubble");if(!bubble)return;
      bubble.querySelectorAll(".v41-time,.v41-group-img").forEach(function(n){n.remove()});
      var t=timeLabel(msg.ts);
      if(t){
        var who=bubble.querySelector(".group-who");
        if(!who){who=document.createElement("span");who.className="group-who";bubble.insertBefore(who,bubble.firstChild)}
        var ts=document.createElement("span");ts.className="v41-time";ts.textContent=t;who.appendChild(ts);
      }
      if(msg.image){
        /* build87: 有图就不再显示"（发来一张图片）"占位文字 */
        Array.prototype.slice.call(bubble.childNodes).forEach(function(n){
          if(n.nodeType===3&&n.textContent.trim()==="（发来一张图片）")n.remove();
        });
        var img=document.createElement("img");img.className="v41-group-img";
        img.alt="发送的图片";img.onload=function(){groupBox.scrollTop=groupBox.scrollHeight};img.src=msg.image;
        var whoEl=bubble.querySelector(".group-who");
        if(whoEl&&whoEl.nextSibling)bubble.insertBefore(img,whoEl.nextSibling);
        else bubble.appendChild(img);
      }
    });
  };
  new MutationObserver(syncGroup).observe(groupBox,{childList:true});
  syncGroup();
}

/* ---------- 群聊输入条：图 / 麦 / 表情（接真实功能） ---------- */
var groupInput=$("groupInput"),groupSend=$("groupSend"),groupBar=groupInput&&groupInput.parentElement;
if(groupInput&&groupSend&&groupBar&&!$("v41-group-photo")){
  var mkBtn=function(id,svg,label){
    var b=document.createElement("button");b.type="button";b.id=id;b.className="v41-group-attach";
    b.innerHTML=svg;b.title=label;b.setAttribute("aria-label",label);return b;
  };
  var photoBtn=mkBtn("v41-group-photo",SVG.image,"发图片");
  var micBtn=mkBtn("v41-group-mic",SVG.mic,"语音输入");
  var emojiBtn=mkBtn("v41-group-emoji",SVG.emoji,"表情");
  groupBar.insertBefore(photoBtn,groupInput);
  groupBar.insertBefore(micBtn,groupInput);
  groupBar.insertBefore(emojiBtn,groupSend);

  var file=document.createElement("input");file.type="file";file.accept="image/*";file.hidden=true;
  groupBar.appendChild(file);
  var preview=document.createElement("div");preview.className="v41-group-panel v41-group-preview";preview.hidden=true;
  preview.innerHTML='<img alt="待发送图片"><span>图片已选好，点发送发到群里</span><button type="button" aria-label="移除图片">×</button>';
  groupBar.parentElement.insertBefore(preview,groupBar);
  var pendingImage="";
  photoBtn.onclick=function(){file.click()};
  file.onchange=function(){
    var f=file.files&&file.files[0];file.value="";if(!f)return;
    var reader=new FileReader();
    reader.onload=function(){
      var img=new Image();
      img.onload=function(){
        var scale=Math.min(1,768/Math.max(img.width,img.height));
        var canvas=document.createElement("canvas");
        canvas.width=Math.max(1,Math.round(img.width*scale));
        canvas.height=Math.max(1,Math.round(img.height*scale));
        canvas.getContext("2d").drawImage(img,0,0,canvas.width,canvas.height);
        pendingImage=canvas.toDataURL("image/jpeg",0.75);
        preview.querySelector("img").src=pendingImage;preview.hidden=false;
      };
      img.src=String(reader.result||"");
    };
    reader.readAsDataURL(f);
  };
  preview.querySelector("button").onclick=function(){pendingImage="";preview.hidden=true};

  var pushImageMsg=function(){
    var screen=$("screen-group");
    var msg={role:"user",text:"（发来一张图片）",image:pendingImage,
      target:(screen&&screen.dataset.target)||"group",ts:Date.now()};
    var internal=window.CompanionFeatures&&CompanionFeatures.snapshot&&CompanionFeatures.snapshot().groupChat;
    if(Array.isArray(internal)){internal.push(msg);saveJSON("eb_group_chat_v1",internal)}
    else{var arr=groupMsgs();arr.push(msg);saveJSON("eb_group_chat_v1",arr)}
    pendingImage="";preview.hidden=true;
  };
  var interceptSend=function(e){
    if(!pendingImage)return;
    var hasText=!!groupInput.value.trim();
    pushImageMsg();
    if(!hasText){
      e.preventDefault();e.stopPropagation();
      if(window.CompanionFeatures&&CompanionFeatures.openGroup)CompanionFeatures.openGroup();
    }
  };
  groupSend.addEventListener("click",interceptSend,true);
  groupInput.addEventListener("keydown",function(e){if(e.key==="Enter")interceptSend(e)},true);

  var panel=document.createElement("div");panel.className="v41-group-panel";panel.hidden=true;
  var grid=document.createElement("div");grid.className="v41-emoji-grid";
  [["😊","开心"],["🥰","喜欢你"],["😘","亲亲"],["🤗","抱抱"],["🥺","求抱抱"],["😭","委屈"],
   ["😤","哼哼"],["😳","害羞"],["❤️","爱心"],["✨","闪闪"],["🎉","庆祝"],["😴","晚安"]]
  .forEach(function(pair){
    var b=document.createElement("button");b.type="button";
    b.innerHTML=pair[0]+"<small>"+pair[1]+"</small>";
    b.onclick=function(){
      var s=groupInput.selectionStart==null?groupInput.value.length:groupInput.selectionStart;
      var e=groupInput.selectionEnd==null?s:groupInput.selectionEnd;
      groupInput.value=groupInput.value.slice(0,s)+pair[0]+groupInput.value.slice(e);
      groupInput.focus();
      var pos=s+pair[0].length;try{groupInput.setSelectionRange(pos,pos)}catch(err){}
    };
    grid.appendChild(b);
  });
  panel.appendChild(grid);
  groupBar.parentElement.insertBefore(panel,groupBar);
  emojiBtn.onclick=function(){panel.hidden=!panel.hidden};

  var micPoll=null;
  micBtn.onclick=function(){
    var privMic=$("micBtn"),privInput=$("input");
    if(!privMic||!privInput)return;
    var before=privInput.value;
    privMic.click();
    clearInterval(micPoll);
    var ticks=0;
    micPoll=setInterval(function(){
      micBtn.classList.toggle("recording",privMic.classList.contains("recording"));
      if(privInput.value&&privInput.value!==before){
        groupInput.value=(groupInput.value?groupInput.value+" ":"")+privInput.value;
        privInput.value="";clearInterval(micPoll);
        micBtn.classList.remove("recording");groupInput.focus();
      }else if(++ticks>120){clearInterval(micPoll);micBtn.classList.remove("recording")}
    },300);
  };
}

/* ---------- 电话：已接通 / 正在和你通话 / 静音·扬声器图标 ---------- */
var kind=document.querySelector(".v36-call-kind");
if(kind&&!kind.querySelector(".v23-icon"))kind.insertAdjacentHTML("afterbegin",SVG.phone);
var quality=$("callQuality");
if(quality){
  var syncQuality=function(){
    if(quality.textContent==="角色语音对话")quality.textContent="已接通";
    quality.classList.toggle("v41-connected",quality.textContent==="已接通");
  };
  new MutationObserver(syncQuality).observe(quality,{childList:true,characterData:true,subtree:true});
  syncQuality();
}
var callStatus=$("callStatus");
if(callStatus){
  var syncStatus=function(){
    if(callStatus.textContent==="点击说话，结束后点说完了")callStatus.textContent="正在和你通话";
  };
  new MutationObserver(syncStatus).observe(callStatus,{childList:true,characterData:true,subtree:true});
  syncStatus();
}
[["callMute",SVG.volOff,null],["callSpeaker",SVG.vol,{"免提":"扬声器","已关免提":"已关扬声器"}]]
.forEach(function(cfg){
  var btn=$(cfg[0]);if(!btn)return;
  var sync=function(){
    var small=btn.querySelector("small");
    if(cfg[2]&&small&&cfg[2][small.textContent])small.textContent=cfg[2][small.textContent];
    var svg=btn.querySelector("svg");
    if(svg&&!svg.classList.contains("v41-icon"))svg.outerHTML=cfg[1];
  };
  new MutationObserver(sync).observe(btn,{childList:true,subtree:true});
  sync();
});

/* ---------- 修罗场：头行 / chips / 人物左右服装 ---------- */
var intruder=$("intruder");
if(intruder&&!intruder.querySelector(".v41-shura-head")){
  var head=document.createElement("div");head.className="v41-shura-head";
  head.innerHTML='<button type="button" class="v41-shura-back" aria-label="返回">‹</button>'+
    '<div class="v41-shura-head-copy"><h2>⚡ 三人修罗场</h2><p></p></div>'+
    '<span class="v41-shura-live">事件进行中</span>';
  intruder.insertBefore(head,intruder.firstChild);
  head.querySelector(".v41-shura-back").onclick=function(){
    var close=$("closeIntruder");if(close)close.click();else intruder.hidden=true;
  };
  var chips=document.createElement("div");chips.className="v41-shura-chips";
  chips.innerHTML="<span></span><span></span><span></span>";
  var card=intruder.querySelector(".intruder-card");
  intruder.insertBefore(chips,card);
  /* build88: 修罗场三人立绘跟随当前服装（元旦装优先，其次日常换装），不再写死日常图盖掉 app.js 的同步 */
  function outfitSrc(id){
    var ny=0;try{ny=parseInt(localStorage.getItem("eb_ny_outfit_v1"),10);if(!(ny>=1&&ny<=3)){try{ny=parseInt(JSON.parse(localStorage.getItem("eb_ny_outfit_v1")).set,10)}catch(e){ny=0}}}catch(e){}
    if(ny>=1&&ny<=3)return "../assets/ny/"+({load:"load",zj:"zuo",lc:"lin"})[id]+"-ny"+ny+"-normal.webp";
    var look={};try{look=JSON.parse(localStorage.getItem("eb_look_v1")||"{}")||{}}catch(e){}
    try{var r=JSON.parse(localStorage.getItem("emptybox.daily.v3")||"{}");var f=(r.companion&&r.companion.eb_look_v1)||{};for(var k in f)if(f[k])look[k]=f[k];}catch(e){}
    var outfit=(look[id]&&look[id].outfit)||{load:"casual",zj:"school",lc:"home"}[id];
    var hi={load:{casual:"load_home1/neutral",plaid:"load_home2/neutral",school:"load/normal"},zj:{sleep:"zuo_home/neutral",school:"zuo/xf_normal",casual:"zuo_side/neutral"},lc:{home:"lin_home/neutral",school:"lin/normal",shirt:"lin_side2/neutral"}}[id]||{};
    return hi[outfit]?"../assets/chars/"+hi[outfit]+".webp":"outfits/"+id+"/"+outfit+"/normal.webp";
  }
  var CAST=[
    ["intruderLeft","lc","林创"],
    ["intruderSprite","load","Load"],
    ["intruderRight","zj","左见"]
  ];
  var syncShura=function(){
    if(intruder.hidden)return;
    CAST.forEach(function(c){
      var img=$(c[0]);if(!img)return;
      var target=outfitSrc(c[1]);
      if(!img.src.endsWith(target.replace("../","")))img.src=target;
      img.alt=c[2];
    });
    var cur=document.body.dataset.char||"load";
    var intruderId=cur==="load"?"zj":"load";
    head.querySelector("p").textContent=
      "你正和 "+(NAMES[cur]||"Load")+" 聊天，"+NAMES[intruderId]+" 突然闯入…";
    var labels=["林创 · 在侧","Load · 你身边","左见 · 在侧"];
    var ids=["lc","load","zj"];
    ids.forEach(function(id,i){
      if(id===intruderId)labels[i]=NAMES[id]+" · 闯入！";
      else if(id===cur)labels[i]=NAMES[id]+" · 你身边";
      var chip=chips.children[i];
      chip.textContent=labels[i];
      chip.className=id===intruderId?"v41-chip-hot":(id==="load"?"v41-chip-mid":"");
    });
    var strong=card&&card.querySelector("strong");
    if(strong)strong.textContent=NAMES[intruderId];
  };
  new MutationObserver(syncShura).observe(intruder,{attributes:true,attributeFilter:["hidden"]});
  var textEl=$("intruderText");
  if(textEl)new MutationObserver(syncShura).observe(textEl,{childList:true,characterData:true,subtree:true});
  syncShura();
}
})();
