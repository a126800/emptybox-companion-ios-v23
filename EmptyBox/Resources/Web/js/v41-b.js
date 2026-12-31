/* build41 子任务B 注入：约会单屏/五地点 · 记忆来源行 · 换装服装名 · 人设卡双按钮
   只做 DOM 注入与文案对齐，不改功能逻辑；约会仍走 CompanionFeatures.dateStart，
   记忆来源只读真实字段（eb_memory_v1 的 source/from/origin/updatedAt），无来源不编造。 */
(function () {
"use strict";
document.body.classList.add("v41b");
var $ = function (id) { return document.getElementById(id); };
var NAMES = { load: "Load", zj: "左见", lc: "林创", zuo: "左见", lin: "林创" };
function curChar() { return document.body.dataset.char || "load"; }

/* ================= 约会：五地点 chips + 单屏合并 ================= */
var ICONS = {
  library: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h13a1 1 0 0 1 1 1v15H6a1 1 0 0 1-1-1z"/><path d="M5 19a1 1 0 0 1 1-1h13"/></svg>',
  sea: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 9c2.5-2.4 5-2.4 7.5 0s5 2.4 7.5 0 5-2.4 5 0"/><path d="M2 15c2.5-2.4 5-2.4 7.5 0s5 2.4 7.5 0 5-2.4 5 0"/></svg>',
  art: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 1 0 0 18c1.4 0 2-1 2-2s-.6-1.6-.6-2.4c0-1 .8-1.6 2-1.6H18a3.5 3.5 0 0 0 3.5-3.5C21.5 7.4 17.2 3 12 3z"/><circle cx="7.5" cy="10.5" r="1.1"/><circle cx="12" cy="7.5" r="1.1"/><circle cx="16.5" cy="10.5" r="1.1"/></svg>',
  night: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 3h6M12 3v3"/><path d="M7 6h10l1.5 5a6.5 6.5 0 0 1-13 0z"/><path d="M12 17.5V21M9 21h6"/></svg>',
  roof: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 21V8l6-4v17M10 21V11l7-3v13M3 21h18"/><path d="M7 10h.01M7 14h.01M14 12h.01M14 16h.01"/></svg>'
};
/* pool = 复用 app.js 已有选项池的 place.id；bg 只用仓库真实存在的背景图，
   海边无真实背景素材，留空走场景卡渐变，不拿别的图冒充。 */
var PLACES = [
  { key: "library", pool: "library", name: "图书馆", when: "傍晚", desc: "一起看书，安静陪伴", bg: "backgrounds/load_library.webp",
    open: {
      load: "他把靠窗的位置留给了你，书页停在你上次看的那一页。「坐。外面起风了。」",
      zj: "他难得安静，帽檐压得很低，面前摊着一本乐谱。「……别吵，我在记旋律。坐这儿。」",
      lc: "他坐在窗边，速写本上是图书馆的穹顶。「你来了。……坐，我画完这一笔。」"
    },
    fallback: ["……坐这里。", "这本，你可能会喜欢。", "不用说话，陪着就好。"] },
  { key: "sea", pool: "park", name: "海边", when: "傍晚", desc: "海边散步、看晚霞、听潮声", bg: "",
    open: "潮声一阵一阵。晚霞落在水面上，他走在你外侧，离海更近的那一边。",
    fallback: ["风有点大，站我这边。", "……海的声音，听久了会安静下来。", "别走太靠边，鞋会湿。"] },
  { key: "art", pool: "art", name: "画室", when: "下午", desc: "陪他画画，看他速写", bg: "backgrounds/lc_art.webp",
    open: "画室里有颜料和纸张的味道。他抬头看见你，笔尖停了一下。",
    fallback: ["……你来了。", "别动，就这样。", "我想画你现在的样子。"] },
  { key: "night", pool: "street", name: "夜市", when: "晚上", desc: "逛夜市、吃小吃、抓娃娃", bg: "backgrounds/zj_street.webp",
    open: "夜市的灯一串串亮着，烤串的香气飘过来。他很自然地走到你外侧，替你挡开人群。",
    fallback: ["跟紧，人多。", "想吃什么？先说好，我请。", "那个摊子排队的人好多……去看看？"] },
  { key: "roof", pool: "park", name: "天台", when: "夜里", desc: "天台吹风、看城市的灯", bg: "backgrounds/load_roof.webp",
    open: "天台的风把衣角吹起来。楼下的灯一盏盏亮着，他靠在栏杆边等你。",
    fallback: ["……上面风大，但安静。", "城市的灯，一盏一盏亮起来了。", "坐一会儿吧，不急着下去。"] }
];
var selectedPlace = null;

function placeByKey(key) {
  for (var i = 0; i < PLACES.length; i++) if (PLACES[i].key === key) return PLACES[i];
  return null;
}
function markChips() {
  var box = $("datePlaces"); if (!box) return;
  box.querySelectorAll(".v41-place").forEach(function (b) {
    var on = selectedPlace && b.dataset.key === selectedPlace.key;
    b.classList.toggle("on", !!on);
    b.setAttribute("aria-pressed", on ? "true" : "false");
  });
}
function buildChips() {
  var box = $("datePlaces"); if (!box) return;
  if (box.querySelector(".v41-place")) { markChips(); return; }
  box.innerHTML = "";
  PLACES.forEach(function (p) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "date-place v41-place";
    b.dataset.key = p.key;
    b.innerHTML = ICONS[p.key] + "<b></b>";
    b.querySelector("b").textContent = p.name;
    b.onclick = function () { startPlace(p); };
    box.appendChild(b);
  });
  markChips();
}
function startPlace(p) {
  selectedPlace = p;
  markChips();
  var open = (p.open && typeof p.open === "object")
    ? (p.open[curChar()] || p.open.load) : p.open;
  if (window.CompanionFeatures && CompanionFeatures.dateStart) {
    CompanionFeatures.dateStart({
      id: p.pool, name: p.name, desc: p.desc, bg: p.bg,
      choices: [], open: open, fallback: p.fallback.slice()
    });
  }
  syncDate();
}
function syncDate() {
  var gate = $("dateGate"), room = $("dateRoom"), ph = $("v41-scene-ph");
  if (!gate || !room) return;
  var active = !room.hidden;
  if (active && gate.hidden) gate.hidden = false; /* 单屏：选人/地点不消失 */
  if (ph) ph.hidden = active;
  if (!active) { selectedPlace = null; markChips(); syncPlaceholder(); }
  var badge = $("v41-place-badge");
  if (badge && active) {
    var where = ($("dateWhere") || {}).textContent || "";
    var name = selectedPlace ? selectedPlace.name
      : where.replace(/^[\s·]+/, "").trim();
    var when = selectedPlace ? selectedPlace.when : "";
    badge.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-5.6-7-11a7 7 0 0 1 14 0c0 5.4-7 11-7 11z"/><circle cx="12" cy="10" r="2.6"/></svg>'; badge.appendChild(document.createTextNode(name + (when ? " · " + when : "")));
    badge.hidden = !name;
  }
  mirrorCaption();
}
function mirrorCaption() {
  var lines = $("dateLines"), where = $("dateWhere");
  if (!lines || !where) return;
  /* 场景卡文案：他回复后跟最新一句；回复前停在地点开场白（随机事件不抢占） */
  var him = lines.querySelectorAll(".date-line:not(.user):not(.action):not(.narrate)");
  var narrate = lines.querySelector(".date-line.narrate");
  var item = him.length ? him[him.length - 1] : narrate;
  if (!item) return;
  var text = item.textContent.trim();
  if (text && where.textContent !== text) {
    where.textContent = text.length > 96 ? text.slice(0, 96) + "…" : text;
  }
}
function syncPlaceholder() {
  var ph = $("v41-scene-ph"); if (!ph) return;
  var img = ph.querySelector("img"), name = ph.querySelector("strong");
  var id = curChar();
  if (img) { /* build88: 约会占位立绘跟随当前服装（元旦装优先） */
    var ny=0;try{ny=parseInt(localStorage.getItem("eb_ny_outfit_v1"),10);if(!(ny>=1&&ny<=3)){try{ny=parseInt(JSON.parse(localStorage.getItem("eb_ny_outfit_v1")).set,10)}catch(e){ny=0}}}catch(e){}
    if (ny>=1&&ny<=3) img.src="../assets/ny/"+({load:"load",zj:"zuo",lc:"lin"})[id]+"-ny"+ny+"-normal.webp";
    else { var look={};try{look=JSON.parse(localStorage.getItem("eb_look_v1")||"{}")||{}}catch(e){}
      try{var r=JSON.parse(localStorage.getItem("emptybox.daily.v3")||"{}");var f=(r.companion&&r.companion.eb_look_v1)||{};for(var k in f)if(f[k])look[k]=f[k];}catch(e){}
      var outfit=(look[id]&&look[id].outfit)||{load:"casual",zj:"school",lc:"home"}[id];
      var hi={load:{casual:"load_home1/neutral",plaid:"load_home2/neutral",school:"load/normal"},zj:{sleep:"zuo_home/neutral",school:"zuo/xf_normal",casual:"zuo_side/neutral"},lc:{home:"lin_home/neutral",school:"lin/normal",shirt:"lin_side2/neutral"}}[id]||{};
      img.src=hi[outfit]?"../assets/chars/"+hi[outfit]+".webp":("outfits/"+id+"/"+outfit+"/normal.webp"); }
  }
  if (name) name.textContent = NAMES[id] || id;
}
function initDate() {
  var gate = $("dateGate"), room = $("dateRoom"), wrap = $("datePlaceWrap");
  if (!gate || !room || gate.dataset.v41) return;
  gate.dataset.v41 = "1";
  /* 场景占位卡（未选地点时与预览同构：徽标+立绘+名字+一句引导，不编剧情） */
  var ph = document.createElement("section");
  ph.id = "v41-scene-ph";
  ph.innerHTML = '<span class="v41-badge">还没选地点</span><img alt="">' +
    '<div class="v41-ph-caption"><strong></strong><span>选一个地点，他就在那里等你。</span></div>';
  if (wrap && wrap.parentNode === gate) wrap.after(ph); else gate.appendChild(ph);
  /* 单屏合并：房间移入 gate，排在地点 chips 之后 */
  ph.after(room);
  /* 场景卡地点徽标 */
  var stage = $("dateStage");
  if (stage && !$("v41-place-badge")) {
    var badge = document.createElement("span");
    badge.id = "v41-place-badge";
    badge.className = "v41-badge";
    badge.hidden = true;
    stage.appendChild(badge);
  }
  var back = $("dateBack");
  if (back) { back.textContent = "结束约会"; back.setAttribute("aria-label", "结束约会"); }
  var input = $("dateInput");
  if (input) input.placeholder = "或者自由输入你的行动…";
  buildChips();
  syncPlaceholder();
  /* app.js 换人时会重渲染地点按钮，观察后换回五地点 chips */
  var places = $("datePlaces");
  if (places) new MutationObserver(buildChips).observe(places, { childList: true });
  /* 换人：约会进行中则同地点重开场景，文案随人；未开始只换占位立绘 */
  var chars = $("dateChars");
  if (chars) chars.addEventListener("click", function () {
    setTimeout(function () {
      buildChips();
      if (room && !room.hidden && selectedPlace) startPlace(selectedPlace);
      else syncPlaceholder();
    }, 0);
  });
  new MutationObserver(syncDate).observe(room, { attributes: true, attributeFilter: ["hidden"] });
  new MutationObserver(syncDate).observe(gate, { attributes: true, attributeFilter: ["hidden"] });
  var lines = $("dateLines");
  if (lines) new MutationObserver(mirrorCaption).observe(lines, { childList: true });
  var screen = $("screen-date");
  if (screen) new MutationObserver(function () {
    if (!screen.hidden) { buildChips(); syncDate(); }
  }).observe(screen, { attributes: true, attributeFilter: ["hidden"] });
  syncDate();
}

/* ================= 记忆：来源行只按真实字段 =================
   真实落盘：canonical emptybox.daily.v3 的 memories[load|zuo|lin]=[{t,ts,auto}]
   （auto=true 为对话自动整理，auto=false 为手动保存）；eb_memory_v1 只有 text。
   有 auto 才写「来自对话」，没有来源字段一律「长期记忆」，不编造。 */
function memoryItems() {
  try {
    var root = JSON.parse(localStorage.getItem("emptybox.daily.v3") || "{}");
    var key = { load: "load", zj: "zuo", lc: "lin" }[curChar()] || curChar();
    var items = root && root.memories && root.memories[key];
    return Array.isArray(items) ? items : [];
  } catch (e) { return []; }
}
function memorySourceText(text, items) {
  var item = null;
  for (var i = 0; i < items.length; i++) {
    if (String(items[i].t || "").replace(/^[-•·]\s*/, "") === text) { item = items[i]; break; }
  }
  if (item) {
    var src = item.source || item.from || item.origin;
    if (typeof src === "string" && src.trim()) {
      var s = src.trim();
      return s.indexOf("来自") === 0 ? s : "来自" + s;
    }
    var label = item.auto === true ? "来自对话" : "长期记忆";
    var d = item.ts ? new Date(item.ts) : null;
    if (d && !isNaN(d.getTime())) {
      label += " · " + (d.getMonth() + 1) + "月" + d.getDate() + "日";
    }
    return label;
  }
  try {
    var all = JSON.parse(localStorage.getItem("eb_memory_v1") || "{}");
    var entry = all && all[curChar()];
    var esrc = entry && (entry.source || entry.from || entry.origin);
    if (typeof esrc === "string" && esrc.trim()) {
      var es = esrc.trim();
      return es.indexOf("来自") === 0 ? es : "来自" + es;
    }
  } catch (e) {}
  return "长期记忆";
}
function patchMemoryCards() {
  var list = document.querySelector(".v40-mem-list");
  if (!list) return;
  var items = memoryItems();
  list.querySelectorAll(".v40-mem-card").forEach(function (card) {
    var b = card.querySelector("b"), small = card.querySelector("small");
    if (b) {
      var clean = b.textContent.replace(/^[-•·]\s*/, "");
      if (clean !== b.textContent) b.textContent = clean;
    }
    if (small && b) {
      var source = memorySourceText(b.textContent, items);
      if (small.textContent !== source) small.textContent = source;
    }
  });
}
function initMemory() {
  var mem = $("memoryPanel");
  if (!mem || mem.dataset.v41) return;
  mem.dataset.v41 = "1";
  var save = $("saveMemory"), clear = $("clearMemory");
  if (save) save.textContent = "保存记忆";
  if (clear) clear.textContent = "清空该角色记忆";
  var list = document.querySelector(".v40-mem-list");
  if (list) new MutationObserver(patchMemoryCards).observe(list, { childList: true, subtree: true });
  new MutationObserver(function () {
    if (!mem.hidden) setTimeout(patchMemoryCards, 30);
  }).observe(mem, { attributes: true, attributeFilter: ["hidden"] });
  patchMemoryCards();
}

/* ================= 换装：服装名按角色真实素材 ================= */
/* 与 app.js LOOKS 及 outfits/ 目录一一对应：Load 5 套、左见 3 套、林创无换装素材不造假 */
var OUTFIT_NAMES = {
  load: { school: "校服", casual: "黑T日常", plaid: "休闲衬衫", apron: "厨房围裙", sleep: "宽松衬衫睡衣" },
  zj: { school: "校服", casual: "日常", sleep: "睡衣 · 狗狗连体衣" }
};
function patchLook() {
  var body = $("lookBody");
  if (body) {
    var names = OUTFIT_NAMES[curChar()] || {};
    body.querySelectorAll(".chip[data-outfit]").forEach(function (chip) {
      var name = names[chip.dataset.outfit];
      if (name && chip.textContent !== name) chip.textContent = name;
    });
    body.querySelectorAll(".look-sec").forEach(function (sec) {
      if (sec.textContent.indexOf("不换装") >= 0) sec.classList.add("v41-look-note");
    });
  }
  var art = $("artLook");
  if (art && art.textContent.indexOf("全屏看立绘") >= 0 && art.textContent !== "全屏看立绘") {
    art.textContent = "全屏看立绘";
  }
}
function initLook() {
  var look = $("lookPanel"), body = $("lookBody");
  if (!look || look.dataset.v41) return;
  look.dataset.v41 = "1";
  if (body) new MutationObserver(patchLook).observe(body, { childList: true, subtree: true });
  new MutationObserver(function () {
    if (!look.hidden) setTimeout(patchLook, 30);
  }).observe(look, { attributes: true, attributeFilter: ["hidden"] });
  patchLook();
}

/* ================= 人设广场：卡片详情/编辑双按钮 + 标签文案 ================= */
function personaMatch(cardEl) {
  if (!window.PersonaLibrary) return null;
  var title = (cardEl.querySelector(".v36-pc-title") || {}).textContent || "";
  var excerpt = (cardEl.querySelector(".ps-excerpt") || {}).textContent || "";
  var all = PersonaLibrary.all();
  for (var i = 0; i < all.length; i++) {
    if (all[i].title === title && (all[i].description || all[i].content) === excerpt) return all[i];
  }
  for (var j = 0; j < all.length; j++) if (all[j].title === title) return all[j];
  return null;
}
function openPersonaEditor(cardEl) {
  cardEl.click(); /* 先进详情，再点详情里真实的「编辑 / 复制后编辑」 */
  var tries = 0;
  (function poll() {
    var btns = document.querySelectorAll("#ps-body .ps-actions button");
    for (var i = 0; i < btns.length; i++) {
      var t = btns[i].textContent.trim();
      if (t === "编辑" || t === "复制后编辑") { btns[i].click(); return; }
    }
    if (++tries < 24) setTimeout(poll, 50);
  })();
}
function enhancePersonaCard(cardEl) {
  if (cardEl.dataset.v41) return;
  cardEl.dataset.v41 = "1";
  var data = personaMatch(cardEl);
  var tag = cardEl.querySelector(".v36-pc-tag");
  var applied = !!(tag && tag.classList.contains("custom"));
  if (tag && applied) tag.textContent = "已自定义";
  var meta = cardEl.querySelector(".v36-persona-meta");
  if (meta && data) {
    meta.innerHTML = "";
    var who = data.characters.map(function (id) { return NAMES[id] || id; }).join("、");
    var tags = [who + " 的人设", "全文约 " + data.content.length.toLocaleString("zh-CN") + " 字"];
    if (data.author) tags.push("作者 " + data.author);
    tags.forEach(function (t) {
      var s = document.createElement("span");
      s.textContent = t;
      meta.appendChild(s);
    });
  }
  var foot = cardEl.querySelector(".v36-persona-foot");
  if (foot) {
    foot.innerHTML = "";
    foot.classList.add("v41-ps-foot");
    [["详情", false], ["编辑人设", true]].forEach(function (pair) {
      var btn = document.createElement("span");
      btn.className = "v41-ps-btn" + (pair[1] ? " primary" : "");
      btn.setAttribute("role", "button");
      btn.tabIndex = 0;
      btn.textContent = pair[0];
      var run = function (e) {
        e.stopPropagation();
        e.preventDefault();
        if (pair[1]) openPersonaEditor(cardEl); else cardEl.click();
      };
      btn.addEventListener("click", run);
      btn.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") run(e);
      });
      foot.appendChild(btn);
    });
  }
}
function syncPersonaHeader() {
  var title = $("ps-title"), create = $("ps-new");
  /* 「+」由 .ps-nav-create::before 提供，文本只留「创建」避免双加号 */
  if (create && create.textContent !== "创建") create.textContent = "创建";
  if (!title || !window.PersonaLibrary) return;
  var sub = $("v41-ps-sub");
  if (!sub) {
    sub = document.createElement("p");
    sub.id = "v41-ps-sub";
    title.after(sub);
  }
  var custom = ["load", "zuo", "lin"].filter(function (id) {
    return !!PersonaLibrary.current(id);
  }).length;
  var text = "角色人设 · 已自定义 " + custom + "/3";
  if (sub.textContent !== text) sub.textContent = text;
  sub.hidden = title.textContent !== "人设广场";
}
function initPersona() {
  var dialog = $("persona-square"), body = $("ps-body");
  if (!dialog || !body || dialog.dataset.v41) return;
  dialog.dataset.v41 = "1";
  var scan = function () {
    body.querySelectorAll(".ps-card").forEach(enhancePersonaCard);
    syncPersonaHeader();
  };
  new MutationObserver(scan).observe(body, { childList: true, subtree: true });
  scan();
}

initDate();
initMemory();
initLook();
initPersona();
})();
