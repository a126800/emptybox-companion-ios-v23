/* v56-a: home bond bar (相识条: 相识天数 + 好感) + date three-act story (约会三幕)
   Companion CSS: css/v56-a.css. Load after unified-ui.js in index.html.
   Storage: localStorage eb_bond_v1 =
     { chars: { load|zj|lc: { first:'YYYY-MM-DD', fav:number, dates:number, lastEnding:string } } }
   `first` is the real first-seen date of that character (recorded the first
   time they are the current home character / a date is opened with them).
   Intercepts #v23-date clicks (capture phase) and opens a fullscreen overlay
   instead of the old date route. Drawer "约会" tile is untouched. */
(function () {
  'use strict';
  if (window.__v56a) return;
  window.__v56a = true;

  var KEY = 'eb_bond_v1';
  var NAMES = { load: 'Load', zj: '左见', lc: '林创' };
  var DELTA = { near: 5, soft: 3, away: -4, hidden: 8 };
  var KIND_TAG = { near: '主动靠近', soft: '温柔回应', away: '拉开距离', hidden: '✦ 隐藏' };
  var KIND_FACE = { near: 'shy', soft: 'smile', away: 'sad', hidden: 'shy' };

  /* ---------------- storage ---------------- */
  function todayStr(d) {
    d = d || new Date();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + m + '-' + day;
  }
  function loadStore() {
    try {
      var raw = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (raw && typeof raw === 'object' && raw.chars && typeof raw.chars === 'object') return raw;
    } catch (e) { /* fall through to fresh store */ }
    return { chars: {} };
  }
  function reloadStore(){ var fresh=loadStore(); if(fresh&&fresh.chars) store=fresh; }
  function saveStore(s) { reloadStore(); var merged=loadStore(); Object.keys(s.chars||{}).forEach(function(k){ var a=merged.chars[k]||{},b=s.chars[k]||{}; merged.chars[k]=Object.assign({},a,b,{fav:Math.max(a.fav||0,b.fav||0),dates:Math.max(a.dates||0,b.dates||0)}); }); s=merged; store=merged;
    try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* storage full/blocked: keep in-memory only */ }
  }
  var store = loadStore();
  function bond(charId) {
    if (!NAMES[charId]) charId = 'load';
    var b = store.chars[charId];
    if (!b || typeof b !== 'object') b = store.chars[charId] = {};
    if (!/^\d{4}-\d{2}-\d{2}$/.test(b.first || '')) { b.first = todayStr(); saveStore(store); }
    if (typeof b.fav !== 'number' || !isFinite(b.fav)) b.fav = 0;
    if (typeof b.dates !== 'number' || !isFinite(b.dates)) b.dates = 0;
    if (typeof b.lastEnding !== 'string') b.lastEnding = '';
    return b;
  }
  function daysTogether(charId) {
    var first = bond(charId).first.split('-').map(Number);
    var now = new Date();
    var a = Date.UTC(first[0], first[1] - 1, first[2]);
    var b = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
    return Math.max(1, Math.round((b - a) / 86400000) + 1);
  }
  function addFav(charId, delta) {
    var b = bond(charId);
    b.fav = Math.max(0, Math.min(9999, b.fav + delta));
    saveStore(store);
    return b.fav;
  }
  function currentChar() {
    var home = document.getElementById('screen-home');
    var id = home && home.getAttribute('data-v23-char');
    return NAMES[id] ? id : 'load';
  }

  /* ---------------- 相识条 (after #v23-line) ---------------- */
  var bondEl = null;
  function ensureBondEl() {
    var line = document.getElementById('v23-line');
    if (!line) return null;
    if (bondEl && bondEl.isConnected && bondEl.previousElementSibling === line) return bondEl;
    if (!bondEl) {
      bondEl = document.createElement('div');
      bondEl.id = 'v56-bond';
      bondEl.setAttribute('aria-label', '相识天数与好感');
      bondEl.innerHTML =
        '<div class="v56-bond-row">' +
          '<span class="v56-chip"><span class="v56-ellipsis">相识第 <b class="v56-days">1</b> 天</span></span>' +
          '<span class="v56-chip v56-chip-fav"><span class="v56-heart" aria-hidden="true">♥</span>' +
            '<span class="v56-ellipsis">好感 <b class="v56-fav">0</b></span></span>' +
        '</div>';
    }
    line.after(bondEl);
    return bondEl;
  }
  function renderBond(pulse) { reloadStore();
    var el = ensureBondEl();
    if (!el) return;
    var id = currentChar();
    el.querySelector('.v56-days').textContent = String(daysTogether(id));
    el.querySelector('.v56-fav').textContent = String(bond(id).fav);
    if (pulse) {
      el.classList.remove('v56-pulse');
      void el.offsetWidth;
      el.classList.add('v56-pulse');
    }
  }

  /* ---------------- 约会三幕 story data ----------------
     Each act: place / bg / scene / line + near|soft|away choices.
     hidden (act 2/3 only): unlock = 'near1' (act1 chose near) or
     'score8' (run score >= 8 before this act). Locked hidden choices are
     not shown; a faint hint is shown instead. */
  var STORIES = {
    load: {
      acts: [
        {
          place: '第一幕 · 天台黄昏', bg: 'Companion/backgrounds/load_roof.webp',
          scene: '放学后的天台只剩下风。他靠在栏杆边，夕阳把影子拉得很长，听见脚步声才慢慢回过头。',
          line: '……你真的来了。我还以为，今天也要一个人看完这场日落。',
          near: { label: '走到他身边，肩膀轻轻挨着他', react: '他愣了一下，没有躲开，反而把重心悄悄往你这边偏了偏。「……这样，风就吹不到你了。」耳尖却先红了。' },
          soft: { label: '把带来的热饮递给他', react: '他双手接过，掌心贴着杯壁，像在确认这份温度是真的。「谢谢。……我会慢慢喝的，喝很久。」' },
          away: { label: '站在几步外，礼貌地打招呼', react: '他点点头，笑意淡了些，目光重新落回远处。「嗯。……站远一点也好，风大。」可他握着栏杆的手，收紧了。' }
        },
        {
          place: '第二幕 · 图书馆角落', bg: 'Companion/backgrounds/load_library.webp',
          scene: '图书馆最里面的座位，台灯只亮了一盏。他把摊开的书往你这边推了推，书页间夹着一张写了一半的纸条。',
          line: '这段我读了很多遍。……每次读到这里，都会想起你。',
          near: { label: '凑过去，和他看同一页', react: '呼吸近得能数清睫毛。他盯着书页一动不动，半天才低声说：「……你这样，我一个字都看不进去了。」却没有翻页。' },
          soft: { label: '轻声问他，那张纸条写了什么', react: '他把纸条抽出来，又飞快塞回去，像藏起什么宝贝。「……以后。以后一定给你看。」语气认真得不像玩笑。' },
          away: { label: '在对面坐下，各看各的书', react: '安静地翻了几页，他忽然把台灯往你那边转了转。「光给你。我这边……够了。」说完低下头，再没抬起来。' },
          hidden: {
            unlock: 'near1', label: '抽走那张纸条，当面读出来',
            react: '纸条上只有一行字：「今天她要是来了，就把这页折起来。」他伸手来抢，抢到一半又停住，红着脸别开视线。「……折了。已经折了。」'
          }
        },
        {
          place: '第三幕 · 门口的晚安', bg: 'Companion/backgrounds/load_home.webp',
          scene: '夜色漫上来，路灯一盏盏亮起。到了该说再见的路口，他却走得很慢，像在拖延这一小段路。',
          line: '今天……过得比我想象的还要快。回去的路上，小心一点。',
          near: { label: '停下来，认真看着他说「明天见」', react: '他被看得怔住，随即轻轻笑起来，眼底全是灯光。「嗯。明天见。……我会比今天，更早一点等你。」' },
          soft: { label: '替他理好被风吹乱的衣领', react: '指尖擦过颈侧，他整个人僵了一瞬，然后乖乖低下头让你理完。「……好了吗？」声音轻得像怕惊散什么。' },
          away: { label: '挥挥手，转身先走', react: '走出几步，身后传来很轻的一声「晚安」。回头时他还站在路灯下，见你回头，才慢慢抬起手挥了挥。' },
          hidden: {
            unlock: 'score8', label: '勾住他的小指，晃了晃',
            react: '他低头看着勾在一起的小指，半天没说话，然后反手轻轻握住，只握了一瞬就松开。「……拉钩了。明天，不许迟到。」'
          }
        }
      ],
      endings: {
        heart: '心跳漏了一拍。他站在路灯下目送你走远，直到转角才转身——而你知道，今晚他一定会把那张纸条，再看很多遍。',
        warm: '是个温暖的夜晚。没有惊天动地，只有热饮的温度、台灯的光，和一句说得很认真的「明天见」。',
        miss: '有些话终究没说出口。他站在原地看着你的背影，轻声说：「……没关系。我会一直在这里，等你回头。」'
      }
    },
    zj: {
      acts: [
        {
          place: '第一幕 · 咖啡馆靠窗位', bg: 'Companion/backgrounds/zj_cafe.webp',
          scene: '他早就到了，面前两杯咖啡，一杯已经凉透。看见你进来，他挑了挑眉，把没动过的那杯推过来。',
          line: '哟，大小姐/大少爷终于舍得来了？……坐吧，你那杯我没让店员加糖，记得你不爱甜的。',
          near: { label: '坐到他旁边，而不是对面', react: '他明显顿了一下，嘴角却压不住。「干嘛，怕我跑了？」说着把椅子往你这边挪了挪，膝盖若有若无地碰着你的。' },
          soft: { label: '笑着说：等很久了吧，请你吃蛋糕', react: '「谁等你了，我刚到。」他别开脸，耳朵却诚实地红了。蛋糕端上来，他先切了最大的一块推给你。' },
          away: { label: '在对面坐下，低头看菜单', react: '他啧了一声，手指在桌上敲了敲。「菜单有什么好看的，看我啊。」话说得拽，声音却低了下去。' }
        },
        {
          place: '第二幕 · 傍晚的街道', bg: 'Companion/backgrounds/zj_street.webp',
          scene: '霓虹次第亮起，街边有人弹着吉他。他双手插兜走在外侧，把你和车流隔开，步子放得比平时慢。',
          line: '这条路我走了八百遍。……今天怎么觉得，短得离谱。',
          near: { label: '挽住他的手臂', react: '他整个人僵住，三秒后才找回声音：「……挽、挽这么紧干嘛。」手臂却稳稳地没抽走，还悄悄弯得更紧了些。' },
          soft: { label: '跟着吉他声，轻轻哼起歌', react: '他侧头看你，哼着哼着也跟上了调子，跑调跑得理直气壮。唱完他清了清嗓子：「……下次，去听我唱。」' },
          away: { label: '走快几步，和他拉开距离', react: '他几步追上来，又在一步外停住，插着兜看天。「走那么快赶着投胎啊。」语气凶巴巴，脚步却始终跟在你身后。' },
          hidden: {
            unlock: 'near1', label: '把手塞进他外套口袋里取暖',
            react: '口袋里，他的指尖先是一缩，然后慢慢覆上你的手，十指扣紧。「……冷就直说。」他目视前方，耳根红得像霓虹灯。'
          }
        },
        {
          place: '第三幕 · 楼下的告别', bg: 'Companion/backgrounds/zj_door.webp',
          scene: '到了楼下，他靠着墙不走，鞋尖在地上碾来碾去，像有话堵在喉咙里，半天挤不出来。',
          line: '……今天还行吧？我是说，跟我出来，没那么无聊吧。',
          near: { label: '凑近他，笑着说「明天还来」', react: '他被凑得后退半步，后背抵上墙，退无可退。「……你、你说了算。」他偏过头，嘴角却咧到了耳根。' },
          soft: { label: '认真告诉他：今天很开心', react: '他愣了愣，随即笑出声，伸手揉乱你的头发。「开心就好。……下次带你去个更厉害的地方。」' },
          away: { label: '点点头，转身进楼道', react: '楼道灯亮起时回头，他还站在原地，见你回头立刻把手插回兜里装酷。「看什么看，快上去。」声音却软得不像话。' },
          hidden: {
            unlock: 'score8', label: '踮起脚，在他耳边说晚安',
            react: '他整个人像被点了穴，半天才哑着嗓子开口：「……你这是犯规。」可他低下头，把耳朵又往你这边凑了凑。'
          }
        }
      ],
      endings: {
        heart: '他站在楼下仰头看着你房间的灯亮起，才插着兜慢慢往回走，步子轻得像踩在云上。手机震动：「明天见。……不许放我鸽子。」',
        warm: '吵吵闹闹的一天，收尾却很软。他嘴上不饶人，可你记得他推过来的咖啡、走在外侧的肩膀，和那句没说出口的舍不得。',
        miss: '他站在楼下抽完了一支烟才走。消息发来又撤回，最后只剩一句：「……早点睡。」有些距离，是他自己先退的半步。'
      }
    },
    lc: {
      acts: [
        {
          place: '第一幕 · 枫树下的画架', bg: 'Companion/backgrounds/lc_maple.webp',
          scene: '枫叶落了一地，他坐在画架前，颜料沾了满手。画布上是这条街道，只是画面中央，多了一个模糊的身影。',
          line: '……你来了。别动，就站那儿。光正好落在你身上，我想……多看一会儿。',
          near: { label: '走到画架边，挨着他坐下', react: '画笔停在半空，一滴颜料落在他手背上。他没擦，低声说：「……你坐这么近，我画的就不是街道了。」' },
          soft: { label: '问他：画里那个人，是谁', react: '他耳尖一下子红透，含糊地把画布转开一点。「……路人。想象的。」可那个身影的轮廓，分明和你一模一样。' },
          away: { label: '站在远处，不打扰他画画', react: '他画几笔就抬头看你一眼，像确认你还在。最后他放下笔，轻声说：「……你站那么远，我画不下去了。」' }
        },
        {
          place: '第二幕 · 画室的午后', bg: 'Companion/backgrounds/lc_art.webp',
          scene: '画室里堆满了未完成的画，每一幅的角落都藏着同一个人。他递给你一支笔，声音有点发紧。',
          line: '这幅画……还差最后一笔。你愿意，陪我一起画完吗？',
          near: { label: '握住他的手，一起落下那一笔', react: '他的手在你掌心里轻轻发抖，落笔却稳得出奇。画完他没有抽手，低声说：「……这是我画过最好的一笔。」' },
          soft: { label: '在画角，添上一朵小小的花', react: '他盯着那朵花看了很久，忽然笑了，像冰面裂开一道光。「……以后我的画里，都要留一个位置给你。」' },
          away: { label: '摇头说自己不会画，退到一旁', react: '他握着笔的手垂下去，勉强笑了笑：「……也是，颜料会弄脏手。」那幅画的最后一笔，终究没有落下。' },
          hidden: {
            unlock: 'near1', label: '翻开他压在最底下的速写本',
            react: '一页又一页，全是你：低头的、笑的、发呆的。他扑过来合上本子，脸红到脖子。「……别看。还没画好。等画好了……全都给你。」'
          }
        },
        {
          place: '第三幕 · 走廊尽头的黄昏', bg: 'Companion/backgrounds/lc_corridor.webp',
          scene: '走廊尽头的窗把黄昏切成一块一块。他抱着画筒站在光里，像一幅还没干透的画。',
          line: '今天……谢谢你陪我。其实我准备了很久，才敢约你出来。',
          near: { label: '伸手，擦掉他脸颊上的颜料', react: '指尖擦过脸颊，他屏住呼吸，眼睛一眨不眨地看着你。「……擦掉了吗？」他小声问，却把脸又往你手边偏了偏。' },
          soft: { label: '告诉他：下次还想看他画画', react: '他眼睛一下子亮起来，抱紧画筒用力点头。「好。那我……把最好看的那幅留着，等你来揭。」' },
          away: { label: '笑着道别，先一步离开', react: '走出走廊回头，他还站在那块黄昏里，朝你挥了挥手。画筒抱在怀里，像抱着一整个没说出口的下午。' },
          hidden: {
            unlock: 'score8', label: '把他的画筒接过来，替他抱着走',
            react: '他愣了愣，空出来的手无处安放，最后轻轻牵住了你的衣角。「……这样走，慢一点也没关系吧。」黄昏把两个人的影子叠在了一起。'
          }
        }
      ],
      endings: {
        heart: '那天之后，他的画里再没出现过模糊的身影——每一幅都画得清清楚楚。速写本的最后一页写着：「她来了，我的画才算完成。」',
        warm: '颜料、花和黄昏，拼成一个温柔的下午。他没说出口的话，都藏在画里了，而你，好像都看懂了。',
        miss: '画室的灯亮到很晚。那幅差最后一笔的画被收进了柜子最里面，他轻声说：「……等她愿意靠近的时候，再画完吧。」'
      }
    }
  };
  var ENDING_META = {
    heart: { title: '心动结局', sub: 'HEARTBEAT ENDING', ico: '♥', face: 'happy' },
    warm: { title: '温馨结局', sub: 'WARM ENDING', ico: '❀', face: 'smile' },
    miss: { title: '错过结局', sub: 'MISSED ENDING', ico: '☾', face: 'sad' }
  };

  /* ---------------- overlay ---------------- */
  var overlay = null, run = null;
  function spriteSrc(charId, face) { return 'Companion/full/' + charId + '_' + face + '.webp'; }
  function buildOverlay() {
    if (overlay) return overlay;
    overlay = document.createElement('div');
    overlay.id = 'v56-date';
    overlay.hidden = true;
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', '约会');
    overlay.innerHTML =
      '<div class="v56-bg"></div><div class="v56-shade"></div>' +
      '<div class="v56-top"><div class="v56-title"><h3></h3><p></p></div>' +
      '<button type="button" class="v56-close" aria-label="结束约会">×</button></div>' +
      '<div class="v56-dots" aria-hidden="true"><i></i><i></i><i></i></div>' +
      '<div class="v56-stage"><img class="v56-sprite" alt=""><div class="v56-delta" aria-live="polite"></div></div>' +
      '<div class="v56-card"></div>';
    document.body.appendChild(overlay);
    overlay.querySelector('.v56-close').addEventListener('click', closeDate);
    overlay.querySelector('.v56-sprite').addEventListener('error', function () {
      if (run && this.getAttribute('src') !== spriteSrc(run.charId, 'normal')) {
        this.src = spriteSrc(run.charId, 'normal');
      }
    });
    return overlay;
  }
  function setFace(face) {
    var img = overlay.querySelector('.v56-sprite');
    var src = spriteSrc(run.charId, face);
    if (img.getAttribute('src') === src) return;
    img.classList.add('v56-swap');
    setTimeout(function () {
      img.src = src;
      img.onload = function () { img.classList.remove('v56-swap'); };
      setTimeout(function () { img.classList.remove('v56-swap'); }, 450);
    }, 160);
  }
  function setBg(bg) {
    var el = overlay.querySelector('.v56-bg');
    el.style.backgroundImage = bg ? 'url("' + bg + '")' : 'none';
  }
  function setDots(actIdx) {
    overlay.querySelectorAll('.v56-dots i').forEach(function (d, i) {
      d.classList.toggle('on', i <= actIdx);
    });
  }
  function showDelta(delta) {
    var el = overlay.querySelector('.v56-delta');
    el.textContent = '♥ 好感 ' + (delta > 0 ? '+' : '') + delta;
    el.className = 'v56-delta ' + (delta >= 0 ? 'up' : 'down');
    void el.offsetWidth;
    el.classList.add('show');
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function hiddenUnlocked(act) {
    if (!act.hidden) return false;
    if (act.hidden.unlock === 'near1') return run.picks[0] === 'near';
    if (act.hidden.unlock === 'score8') return run.score >= 8;
    return false;
  }
  function renderAct() {
    var act = STORIES[run.charId].acts[run.act];
    var name = NAMES[run.charId];
    overlay.querySelector('.v56-title h3').textContent = '约会 · ' + name;
    overlay.querySelector('.v56-title p').textContent =
      '相识第 ' + daysTogether(run.charId) + ' 天 · ♥ 好感 ' + bond(run.charId).fav;
    setDots(run.act);
    setBg(act.bg);
    setFace('normal');
    var kinds = ['near', 'soft', 'away'];
    var html =
      '<p class="v56-place">' + esc(act.place) + '</p>' +
      '<p class="v56-scene">' + esc(act.scene) + '</p>' +
      '<p class="v56-line"><b>' + esc(name) + '</b>' + esc(act.line) + '</p>' +
      '<div class="v56-choices">';
    kinds.forEach(function (kind) {
      html += '<button type="button" class="v56-choice" data-kind="' + kind + '">' +
        '<span class="v56-tag">' + KIND_TAG[kind] + '</span><span>' + esc(act[kind].label) + '</span></button>';
    });
    if (hiddenUnlocked(act)) {
      html += '<button type="button" class="v56-choice v56-hidden" data-kind="hidden">' +
        '<span class="v56-tag">' + KIND_TAG.hidden + '</span><span>' + esc(act.hidden.label) + '</span></button>';
    }
    html += '</div>';
    if (act.hidden && !hiddenUnlocked(act)) {
      html += '<p class="v56-hint">（好像还有别的可能……只是现在，还差一点勇气。）</p>';
    }
    var card = overlay.querySelector('.v56-card');
    card.innerHTML = html;
    card.scrollTop = 0;
    card.querySelectorAll('.v56-choice').forEach(function (btn) {
      btn.addEventListener('click', function () { pick(btn.getAttribute('data-kind')); });
    });
    var first = card.querySelector('.v56-choice');
    if (first) first.focus({ preventScroll: true });
  }
  function pick(kind) {
    var act = STORIES[run.charId].acts[run.act];
    var choice = act[kind];
    if (!choice) return;
    var delta = DELTA[kind];
    run.picks[run.act] = kind;
    run.score += delta;
    addFav(run.charId, delta);
    renderBond(true);
    setFace(KIND_FACE[kind]);
    showDelta(delta);
    var last = run.act >= 2;
    var card = overlay.querySelector('.v56-card');
    card.innerHTML =
      '<p class="v56-place">' + esc(act.place) + '</p>' +
      '<p class="v56-react">' + esc(choice.react) + '</p>' +
      '<button type="button" class="v56-next">' + (last ? '看看今晚的结局' : '继续') + '</button>';
    card.scrollTop = 0;
    card.querySelector('.v56-next').addEventListener('click', function () {
      if (last) renderEnding();
      else { run.act += 1; renderAct(); }
    });
    card.querySelector('.v56-next').focus({ preventScroll: true });
  }
  function renderEnding() {
    var key = run.score >= 11 ? 'heart' : (run.score >= -4 ? 'warm' : 'miss');
    var meta = ENDING_META[key];
    var b = bond(run.charId);
    b.dates += 1;
    b.lastEnding = key;
    saveStore(store);
    renderBond(true);
    setDots(2);
    setFace(meta.face);
    overlay.querySelector('.v56-title p').textContent =
      '相识第 ' + daysTogether(run.charId) + ' 天 · ♥ 好感 ' + b.fav;
    var card = overlay.querySelector('.v56-card');
    card.innerHTML =
      '<div class="v56-end">' +
        '<div class="v56-end-ico" aria-hidden="true">' + meta.ico + '</div>' +
        '<h4>' + meta.title + '</h4>' +
        '<p class="v56-end-sub">' + meta.sub + ' · ' + esc(NAMES[run.charId]) + '</p>' +
        '<p class="v56-end-text">' + esc(STORIES[run.charId].endings[key]) + '</p>' +
        '<div class="v56-end-stats">' +
          '<span>本次好感 <b>' + (run.score > 0 ? '+' : '') + run.score + '</b></span>' +
          '<span>当前好感 <b>' + b.fav + '</b></span>' +
          '<span>相识第 <b>' + daysTogether(run.charId) + '</b> 天</span>' +
        '</div>' +
        '<div class="v56-end-btns">' +
          '<button type="button" class="v56-ghost v56-home">回到主页</button>' +
          '<button type="button" class="v56-next v56-again">再约一次</button>' +
        '</div>' +
      '</div>';
    card.scrollTop = 0;
    card.querySelector('.v56-home').addEventListener('click', closeDate);
    card.querySelector('.v56-again').addEventListener('click', function () { startRun(run.charId); });
    card.querySelector('.v56-again').focus({ preventScroll: true });
  }
  function startRun(charId) {
    run = { charId: charId, act: 0, score: 0, picks: [] };
    bond(charId); /* records real first-seen date if new */
    renderAct();
  }
  function openDate(charId) {
    buildOverlay();
    overlay.hidden = false;
    requestAnimationFrame(function () { overlay.classList.add('open'); });
    document.addEventListener('keydown', onKey, true);
    startRun(NAMES[charId] ? charId : currentChar());
  }
  function closeDate() {
    if (!overlay) return;
    overlay.classList.remove('open');
    document.removeEventListener('keydown', onKey, true);
    setTimeout(function () { if (!overlay.classList.contains('open')) overlay.hidden = true; }, 300);
    renderBond(false);
    var btn = document.getElementById('v23-date');
    if (btn) btn.focus({ preventScroll: true });
  }
  function onKey(e) {
    if (e.key === 'Escape') { e.preventDefault(); closeDate(); }
  }

  /* Intercept #v23-date before unified-ui's onclick route fires. */
  document.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target.closest('#v23-date') : null;
    if (!t) return;
    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();
    openDate(currentChar());
  }, true);

  /* ---------------- init / follow character switches ---------------- */
  function init() {
    var home = document.getElementById('screen-home');
    if (!home || !document.getElementById('v23-line')) return false;
    renderBond(false);
    new MutationObserver(function () { renderBond(false); })
      .observe(home, { attributes: true, attributeFilter: ['data-v23-char'] });
    var copy = document.querySelector('.v23-who-copy');
    if (copy) {
      new MutationObserver(function () {
        if (!bondEl || !bondEl.isConnected) renderBond(false);
      }).observe(copy, { childList: true });
    }
    return true;
  }
  if (!init()) {
    var tries = 0;
    var timer = setInterval(function () {
      if (init() || ++tries > 50) clearInterval(timer);
    }, 100);
  }

  window.EBBond = {
    render: renderBond,
    openDate: openDate,
    closeDate: closeDate,
    get: function (charId) {
      var id = NAMES[charId] ? charId : currentChar();
      var b = bond(id);
      return { charId: id, first: b.first, fav: b.fav, dates: b.dates, lastEnding: b.lastEnding, days: daysTogether(id) };
    }
  };
})();
