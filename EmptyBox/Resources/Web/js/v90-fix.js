/* build90 体检补全：离线横幅 / 设置脏标记与 AI 状态卡 / 抽屉关闭钮 / Esc 关面板。
   纯增量，不改既有函数签名；回滚移除引用即可。 */
(function () {
  "use strict";
  if (window.__ebV90) return; window.__ebV90 = true;

  /* 离线感知：断网横幅，恢复自动消失 */
  var banner = null;
  function renderOffline() {
    var offline = navigator.onLine === false;
    if (offline && !banner) {
      banner = document.createElement("div");
      banner.className = "v90-offline";
      banner.setAttribute("role", "status");
      banner.textContent = "当前离线：本地对话和已下载内容可用，联网后自动恢复。";
      document.body.appendChild(banner);
    } else if (!offline && banner) {
      banner.remove(); banner = null;
    }
  }
  window.addEventListener("online", renderOffline);
  window.addEventListener("offline", renderOffline);
  document.addEventListener("DOMContentLoaded", renderOffline);

  document.addEventListener("DOMContentLoaded", function () {
    /* 全部功能抽屉补关闭钮（与 BGM 面板口径一致） */
    var drawer = document.getElementById("v23-drawer");
    if (drawer && !drawer.querySelector(".v90-drawer-close")) {
      var close = document.createElement("button");
      close.type = "button"; close.className = "v90-drawer-close";
      close.setAttribute("aria-label", "关闭全部功能");
      close.textContent = "×";
      close.onclick = function () {
        var scrim = document.getElementById("v23-scrim");
        if (scrim) scrim.click();
      };
      drawer.appendChild(close);
    }

    /* Esc 关闭可见面板/抽屉（不拦截输入法组合态） */
    document.addEventListener("keydown", function (e) {
      if (e.key !== "Escape" || e.isComposing) return;
      var panels = ["v23-drawer", "v23-bgm-panel", "lookPanel", "musicPanel", "memoryPanel", "stickerPanel"];
      for (var i = 0; i < panels.length; i++) {
        var el = document.getElementById(panels[i]);
        if (el && !el.hidden && el.classList.contains("open") !== false) {
          if (panels[i] === "v23-drawer" || panels[i] === "v23-bgm-panel") {
            var scrim = document.getElementById("v23-scrim");
            if (scrim && el.classList.contains("open")) { scrim.click(); return; }
          } else if (!el.hidden) { el.hidden = true; return; }
        }
      }
    });

    /* 设置：AI 状态卡（顶部直达）+ 未保存脏标记 + 返回确认 */
    var body = document.getElementById("unified-settings-body");
    if (body) {
      var card = document.createElement("section");
      card.className = "group";
      card.id = "v90-ai-status";
      var btn = document.createElement("button");
      btn.type = "button"; btn.className = "btn v90-ai-card";
      btn.innerHTML = "<span><strong id=\"v90-ai-title\">聊天 AI</strong><small id=\"v90-ai-sub\">点此去填 Base URL 和 Key</small></span><span aria-hidden=\"true\">›</span>";
      btn.onclick = function () {
        var target = document.getElementById("set-base");
        if (target) { target.scrollIntoView({ behavior: "smooth", block: "center" }); setTimeout(function () { target.focus(); }, 350); }
      };
      card.appendChild(btn);
      body.prepend(card);
      var refreshCard = function () {
        var key = document.getElementById("set-key");
        var model = document.getElementById("set-model");
        var title = document.getElementById("v90-ai-title");
        var sub = document.getElementById("v90-ai-sub");
        if (!title || !sub) return;
        if (key && key.value.trim()) {
          title.textContent = "聊天 AI 已配置";
          sub.textContent = model && model.value.trim() ? ("模型：" + model.value.trim().slice(0, 32)) : "还没选模型，点此去选";
        } else {
          title.textContent = "聊天 AI 未配置";
          sub.textContent = "没填 Key 时是本地对话，点此去填";
        }
      };
      refreshCard();
      body.addEventListener("input", refreshCard);
      body.addEventListener("change", refreshCard);

      var dirty = false;
      var saveBtns = function () {
        return Array.prototype.filter.call(body.querySelectorAll("button"), function (b) {
          return /保存设置/.test(b.textContent || "");
        });
      };
      var markDirty = function () {
        if (dirty) return; dirty = true;
        saveBtns().forEach(function (b) {
          if (!b.querySelector(".v90-dirty-dot")) {
            var dot = document.createElement("span");
            dot.className = "v90-dirty-dot"; dot.title = "有未保存修改";
            b.appendChild(dot);
          }
        });
      };
      var clearDirty = function () {
        dirty = false;
        body.querySelectorAll(".v90-dirty-dot").forEach(function (d) { d.remove(); });
      };
      body.addEventListener("input", function (e) {
        if (e.target && e.target.id !== "ui-appearance" && e.target.id !== "ui-text-size") markDirty();
      });
      body.addEventListener("click", function (e) {
        var b = e.target.closest && e.target.closest("button");
        if (b && /保存设置/.test(b.textContent || "")) setTimeout(clearDirty, 50);
      }, true);
      var back = document.getElementById("btn-settings-back");
      if (back) {
        back.addEventListener("click", function (e) {
          if (dirty && !confirm("有未保存的修改，确定离开设置？")) {
            e.preventDefault(); e.stopImmediatePropagation();
          } else {
            clearDirty();
          }
        }, true);
      }
    }
  });
})();
