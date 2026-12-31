/* build41 子任务C 注入：设置底部Dock + 你的资料展示行 / 听歌他人弹幕与舞台下方顺序。
   主页立绘贴合在 css/v41-c.css。真实控件只搬移不重建，id/事件/值全部保留。 */
(function(){
"use strict";
var $=function(id){return document.getElementById(id)};

/* ================= 设置页（主 index） ================= */
function settingsDock(){
  var screen=$("screen-settings");
  if(!screen||screen.querySelector(".v41c-dock"))return;
  var icons={
    home:'<path d="M4 11l8-7 8 7v9a1 1 0 0 1-1 1h-5v-6h-4v6H5a1 1 0 0 1-1-1v-9z"/>',
    all:'<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>',
    gear:'<circle cx="12" cy="12" r="3.2"/><path d="M19 12a7 7 0 0 0-.1-1.2l2-1.6-2-3.4-2.4 1a7 7 0 0 0-2-1.2L14 3h-4l-.5 2.6a7 7 0 0 0-2 1.2l-2.4-1-2 3.4 2 1.6A7 7 0 0 0 5 12c0 .4 0 .8.1 1.2l-2 1.6 2 3.4 2.4-1a7 7 0 0 0 2 1.2L10 21h4l.5-2.6a7 7 0 0 0 2-1.2l2.4 1 2-3.4-2-1.6c.1-.4.1-.8.1-1.2z"/>'};
  var nav=document.createElement("nav");
  nav.className="v41c-dock";nav.setAttribute("aria-label","主导航");
  [["home","首页"],["all","全部功能"],["gear","设置"]].forEach(function(it){
    var b=document.createElement("button");b.type="button";b.dataset.v41cDock=it[0];
    if(it[0]==="gear"){b.className="active";b.setAttribute("aria-current","page")}
    b.innerHTML='<svg class="v23-icon" viewBox="0 0 24 24" aria-hidden="true">'+icons[it[0]]+"</svg>"+it[1];
    b.onclick=function(){
      if(it[0]==="home"){$("btn-settings-back")&&$("btn-settings-back").click()}
      else if(it[0]==="all"){
        $("btn-settings-back")&&$("btn-settings-back").click();
        setTimeout(function(){$("v23-dock-all")&&$("v23-dock-all").click()},70);
      }else{
        var body=$("unified-settings-body");
        if(body)body.scrollTo({top:0,behavior:"smooth"});
      }
    };
    nav.appendChild(b);
  });
  screen.appendChild(nav);
}

/* 你的资料：名字/生日/换头像三行展示形态，点开展开原编辑行 */
function profileRows(){
  var personal=$("personal-settings");
  if(!personal||personal.dataset.v41c)return false;
  var nameInputs=["load","zuo","lin"].map(function(id){return $("profile-name-"+id)});
  var birthday=$("profile-birthday"),avatarPreview=$("profile-avatar-preview");
  if(nameInputs.some(function(i){return !i})||!birthday||!avatarPreview)return false;
  var nameRows=nameInputs.map(function(i){return i.closest(".v36-row")});
  var birthdayRow=birthday.closest(".v36-row");
  var avatarRow=avatarPreview.closest(".v36-row");
  if(nameRows.some(function(r){return !r})||!birthdayRow||!avatarRow)return false;
  personal.dataset.v41c="1";

  function sicOf(row){
    var sic=row.querySelector(".v36-sic");
    if(sic)return sic.cloneNode(true);
    /* 头像行原图标是头像图本身，展示行按预览用紫色图片图标 */
    var s=document.createElement("span");s.className="v36-sic";s.setAttribute("aria-hidden","true");
    s.style.background="linear-gradient(135deg,#9d4edd,#7b5cff)";
    s.innerHTML='<svg class="v23-icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3"/><circle cx="9" cy="10" r="1.8"/><path d="M3 17l5-4 4 3 3-2 6 4"/></svg>';
    return s;
  }
  var groups=[];
  function makeGroup(key,title,sub,iconRow,editRows){
    var btn=document.createElement("button");
    btn.type="button";btn.className="v36-row v41c-prow";btn.dataset.v41cProfile=key;
    btn.setAttribute("aria-expanded","false");
    var copy=document.createElement("span");copy.className="v36-copy";
    var b=document.createElement("b");b.textContent=title;
    var small=document.createElement("small");small.textContent=sub;
    copy.append(b,small);
    var val=document.createElement("span");val.className="v41c-val";
    var chev=document.createElement("span");chev.className="v41c-chev";
    chev.textContent="›";chev.setAttribute("aria-hidden","true");
    btn.append(sicOf(iconRow),copy,val,chev);
    var panel=document.createElement("div");
    panel.className="v41c-pedit";panel.hidden=true;
    editRows.forEach(function(r){panel.appendChild(r)});
    btn.onclick=function(){
      var open=panel.hidden;
      groups.forEach(function(g){
        g.panel.hidden=true;g.btn.setAttribute("aria-expanded","false");
      });
      panel.hidden=!open;
      btn.setAttribute("aria-expanded",String(open));
      if(open){
        var input=panel.querySelector("input:not([type=file])");
        if(input)setTimeout(function(){input.focus({preventScroll:true})},60);
      }
    };
    var g={key:key,btn:btn,panel:panel,val:val};
    groups.push(g);return g;
  }
  var hint=personal.querySelector(":scope>.hint");
  var nameGroup=makeGroup("name","你的名字","他这样称呼你",nameRows[0],
    (hint?[hint]:[]).concat(nameRows));
  var birthdayGroup=makeGroup("birthday","生日","他会记得这一天",birthdayRow,[birthdayRow]);
  var avatarGroup=makeGroup("avatar","换头像","你的头像 · 点按更换",avatarRow,[avatarRow]);
  [nameGroup,birthdayGroup,avatarGroup].forEach(function(g){
    personal.append(g.btn,g.panel);
  });
  function sync(){
    var names=nameInputs.map(function(i){return i.value.trim()}).filter(Boolean);
    nameGroup.val.textContent=names[0]||"未填写";
    birthdayGroup.val.textContent=birthday.value.trim()||"未填写";
    avatarGroup.val.textContent="";
  }
  nameInputs.concat([birthday]).forEach(function(i){
    i.addEventListener("input",sync);i.addEventListener("change",sync);
  });
  /* 进入设置时 refreshSettings 可能回填值，激活时再同步一次 */
  var screen=$("screen-settings");
  if(screen)new MutationObserver(sync).observe(screen,{attributes:true,attributeFilter:["class"]});
  sync();
  return true;
}
if($("screen-settings")){
  settingsDock();
  if(!profileRows()){
    var tries=0,timer=setInterval(function(){
      if(profileRows()||++tries>40)clearInterval(timer);
    },150);
  }
}

/* ================= 一起听歌（Companion/listen.html） ================= */
var stage=document.querySelector(".vinyl-stage");
if(stage&&document.body.classList.contains("v23-listen")){
  /* 舞台下方功能流对齐预览：歌单 → 进度（含歌名）→ 控制（含音量）→ 聊天。
     只搬移节点，播放/聊天事件与状态不变。 */
  var scroll=document.querySelector(".music-scroll");
  if(scroll&&!scroll.dataset.v41c){
    scroll.dataset.v41c="1";
    [".playlist-label",".playlist",".song-meta",".progress",".controls",
     ".v23-volume",".listen-chat",".status",".back-to-who"].forEach(function(sel){
      var el=scroll.querySelector(":scope>"+sel);
      if(el)scroll.appendChild(el);
    });
  }
  /* 他人弹幕：台词池与 listen.html 内 CHARACTERS.lines 一致，不另编 */
  var NAMES={load:"Load",zj:"左见",lc:"林创"};
  var LINES={
    load:["……你选吧，我听着。","这首，我也想听。","你喜欢的歌，我会记住。","别切太快，让我听完。"],
    zj:["行啊，一起听。","你选的？那我听听。","这首有点意思。","别只顾着切歌，看看我。"],
    lc:["……嗯，我在听。","这首歌，像你。","可以再放一遍吗？","我记住了这个旋律。"]};
  var box=document.createElement("div");
  box.className="v41c-danmaku";box.setAttribute("aria-hidden","true");
  stage.appendChild(box);
  var idx={load:0,zj:0,lc:0};
  function curChar(){return NAMES[document.body.dataset.char]?document.body.dataset.char:"load"}
  function renderDanmaku(){
    /* build69：只显示当前人物字幕，不再加另外两人弹幕 */
    box.innerHTML="";
    var cur=curChar();
    var input=$("listenChatInput");
    if(input)input.placeholder="和 "+NAMES[cur]+" 一起听，说点什么...";
  }
  renderDanmaku();
  new MutationObserver(renderDanmaku)
    .observe(document.body,{attributes:true,attributeFilter:["data-char"]});

}
})();
