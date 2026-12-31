/* v56-b 扭蛋抽卡:按预览空间 kong-he-zi-ban-lu-xin-uiyu-lan 同款单页
   每天免费1次 / SSR13% SR32% R55% / 新卡好感+5 重复+2(上限100) / 九卡四结局
   存储: eb_gacha_v1 {cards,lastFree,total}; 好感 eb_bond_v1 */
(() => {
  'use strict';
  if (window.__eb56Gacha) return;
  window.__eb56Gacha = true;

  const GACHA_KEY = 'eb_gacha_v1';
  const BOND_KEY = 'eb_bond_v1';
  const NEW_BOND = 5, DUP_BOND = 2;

  const CHARS = {
    load: { name: 'Load', color: '#7b5cff', soft: '#b6a6ff', cap: '#8f6bff', capLow: 'rgba(240,236,255,.92)', avatar: 'assets/avatars/load.webp' },
    zuo:  { name: '左见', color: '#e5484d', soft: '#ff9a9d', cap: '#ff5a63', capLow: 'rgba(255,238,238,.92)', avatar: 'assets/avatars/zj.webp' },
    lin:  { name: '林创', color: '#5aa9e6', soft: '#a8d3f0', cap: '#4aa3e8', capLow: 'rgba(235,246,255,.92)', avatar: 'assets/avatars/lc.webp' }
  };
  const CARDS = [
    { id: 'load_ssr', char: 'load', rarity: 'SSR', face: '害羞', title: '耳尖发烫', img: 'assets/chars/load/shy.webp', line: '……别这样看我。耳朵，好像有点烫。' },
    { id: 'load_sr',  char: 'load', rarity: 'SR',  face: '吃醋', title: '记住这一眼', img: 'assets/chars/load/angry.webp', line: '刚才你看左见的那一眼，我记住了。今晚，你只能看我。' },
    { id: 'load_r',   char: 'load', rarity: 'R',   face: '平静', title: '靠窗的位置', img: 'assets/chars/load/normal.webp', line: '靠窗的位置给你留着。外面起风了，坐近一点。' },
    { id: 'zuo_ssr',  char: 'zuo',  rarity: 'SSR', face: '害羞', title: '唱歌都没这么紧张', img: 'assets/chars/zuo/xf_shy.webp', line: '喂、别盯着我看啊……上台唱歌的时候，都没这么紧张。' },
    { id: 'zuo_sr',   char: 'zuo',  rarity: 'SR',  face: '得意', title: '只唱给你', img: 'assets/chars/zuo/xf_eye_smile.webp', line: '怎么样，刚才那首歌——是唱给你一个人的。' },
    { id: 'zuo_r',    char: 'zuo',  rarity: 'R',   face: '平静', title: '陪我坐会儿', img: 'assets/chars/zuo/xf_normal.webp', line: '排练完了。过来，陪我坐会儿，什么都不用说。' },
    { id: 'lin_ssr',  char: 'lin',  rarity: 'SSR', face: '害羞', title: '画里的人', img: 'assets/chars/lin/shy.webp', line: '……画里的人是你。别、别凑这么近看。' },
    { id: 'lin_sr',   char: 'lin',  rarity: 'SR',  face: '得意', title: '多少钱都不卖', img: 'assets/chars/lin/eye_smile.webp', line: '这幅画，卖多少钱都不卖。它是你的。' },
    { id: 'lin_r',    char: 'lin',  rarity: 'R',   face: '平静', title: '等颜料干', img: 'assets/chars/lin/normal.webp', line: '颜料还没干。坐我旁边，等它干。' }
  ];
  const ENDINGS = [
    { id: 'end_load', char: 'load', title: '窗边，只留给你',
      locked: '集齐 Load 的三张卡，解锁他的专属剧情。', unlocked: '三张集齐了，他在窗边等你。',
      img: 'assets/chars/load/shy.webp', tag: 'Load 专属结局解锁',
      story: [['旁白','三张卡在桌上排开——靠窗的位置、记住的那一眼，还有耳尖发烫的他。'],['load','……都集齐了。那我也不用装了。'],['load','靠窗的位置一直给你留着，不是因为风景好。是因为你坐在那里，我一抬头就能看见。'],['load','左见和林创的卡，你也收着吧。……但今晚，你只能看我。'],['旁白','他把三张卡推回你面前，耳尖又红了，却没有躲开你的目光。'],['load','明天也来。位置，还是你的。']] },
    { id: 'end_zuo', char: 'zuo', title: '副歌，只唱给你',
      locked: '集齐左见的三张卡，解锁他的专属剧情。', unlocked: '三张集齐了，他抱着吉他在等你。',
      img: 'assets/chars/zuo/xf_shy.webp', tag: '左见专属结局解锁',
      story: [['旁白','三张卡凑齐的那晚，排练室的灯还亮着，左见抱着吉他坐在台边。'],['zuo','哟，真把我的三张都集齐了？……喂，别这么看着我，唱歌都没这么紧张。'],['zuo','陪我坐会儿的那张、只唱给你的那张——都是真的，不是台词。'],['zuo','新歌的副歌我改了三遍。最后一句，只唱给你一个人听。'],['旁白','他拨了下弦，声音比平时轻。唱到最后一句时，他看着你，没有移开眼睛。'],['zuo','听见没？以后我的歌，第一个位置永远是你的。']] },
    { id: 'end_lin', char: 'lin', title: '最后一笔，是你',
      locked: '集齐林创的三张卡，解锁他的专属剧情。', unlocked: '三张集齐了，画室的灯还亮着。',
      img: 'assets/chars/lin/shy.webp', tag: '林创专属结局解锁',
      story: [['旁白','画室里颜料还没干，林创把三张卡一张张摆在画架边。'],['lin','……三张都集齐了。那这幅画，也可以给你看了。'],['lin','画里的人是你。从第一张卡开始，我画的就一直是你。'],['lin','多少钱都不卖，不是因为它贵。是因为它本来就是你的。'],['旁白','他把画取下来塞进你怀里，耳尖发红，手指却稳稳扶着画框。'],['lin','以后别只看画。真人，陪我画。']] },
    { id: 'end_all', char: null, title: '三个人都在',
      locked: '九张卡全收集，解锁三人同框大结局。', unlocked: '九张全齐，三个人都在等你。',
      tag: '全收集大结局解锁',
      story: [['zuo','哟，九张全集齐了？那今晚，你谁也别想躲。'],['load','……她先集齐的是谁，我不在乎。……好吧，有一点在乎。'],['lin','我把九张卡画进了一幅画里。你们两个，站在她两边就好。'],['zuo','喂，中间的位置——'],['load','是她的。一直都是。'],['lin','画完了。以后每天，都这样站。'],['旁白','三个人吵吵闹闹，最后还是把最好的位置，留给了你。这一次，谁都没有走。']] }
  ];

  function readJSON(key, fallback) {
    try { const v = JSON.parse(localStorage.getItem(key) || 'null'); return v && typeof v === 'object' ? v : fallback; }
    catch (e) { return fallback; }
  }
  function writeJSON(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {} }
  function loadState() {
    const s = readJSON(GACHA_KEY, {});
    return { cards: (s.cards && typeof s.cards === 'object') ? s.cards : {}, lastFree: s.lastFree || '', total: s.total | 0 };
  }
  const BKEY = { load: 'load', zuo: 'zj', lin: 'lc' };
  function loadBond() {
    const raw = readJSON(BOND_KEY, {});
    const c = (raw.chars && typeof raw.chars === 'object') ? raw.chars : {};
    const fav = k => { const v = c[BKEY[k]]; return v ? +v.fav || 0 : (+raw[k] || 0); };
    return { load: fav('load'), zuo: fav('zuo'), lin: fav('lin') };
  }
  function saveBond(bond) {
    const raw = readJSON(BOND_KEY, {});
    raw.chars = raw.chars || {};
    Object.keys(BKEY).forEach(k => { const key = BKEY[k]; raw.chars[key] = raw.chars[key] || {}; raw.chars[key].fav = Math.min(100, bond[k]); });
    writeJSON(BOND_KEY, raw);
    if (window.EBBond && window.EBBond.render) window.EBBond.render();
  }
  function todayStr() {
    const d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  const ownedCount = s => CARDS.filter(c => (s.cards[c.id] | 0) > 0).length;
  const charOwned = (s, ch) => CARDS.filter(c => c.char === ch && (s.cards[c.id] | 0) > 0).length;
  const freeAvailable = s => s.lastFree !== todayStr();
  function endingProgress(s, e) { return e.char ? { cur: charOwned(s, e.char), max: 3 } : { cur: ownedCount(s), max: 9 }; }
  const endingUnlocked = (s, e) => { const p = endingProgress(s, e); return p.cur >= p.max; };
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const el = (tag, cls, html) => { const n = document.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; return n; };

  let overlay, storyPage, toastEl, entryBtn, entryDot;
  let phase = 'idle'; // idle | shaking | dropped
  let lastReveal = null; // {card, state:'new'|'dup'|'review', gain}
  let hintText = '';
  let timers = [];

  function ensureCSS() {
    if (document.querySelector('link[href*="v56-b.css"]')) return;
    const l = document.createElement('link');
    l.rel = 'stylesheet'; l.href = 'css/v56-b.css?v=82';
    document.head.appendChild(l);
  }
  function toast(msg) {
    if (!toastEl) { toastEl = el('div', 'eb56-toast'); document.body.appendChild(toastEl); }
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => toastEl.classList.remove('show'), 2600);
  }

  const CAPS = [
    ['load', 26, 118], ['zuo', 66, 142], ['lin', 108, 150], ['gold', 150, 138], ['zuo', 182, 112],
    ['lin', 44, 84], ['load', 92, 102], ['zuo', 138, 92], ['load', 168, 66], ['lin', 76, 48]
  ];
  function capStyle(kind) {
    if (kind === 'gold') return 'background:linear-gradient(180deg,#ffc94d 50%,rgba(255,248,226,.95) 50%)';
    const c = CHARS[kind];
    return `background:linear-gradient(180deg,${c.cap} 50%,${c.capLow} 50%)`;
  }

  function revealHTML() {
    if (!lastReveal) return '';
    const { card, state, gain } = lastReveal;
    const c = CHARS[card.char];
    const ssr = card.rarity === 'SSR';
    const badge = state === 'new' ? 'NEW' : state === 'dup' ? '重复卡' : '卡册回看';
    const bondNote = state === 'new' ? `新卡入册 · ${c.name} 好感 +${gain}`
      : state === 'dup' ? `重复卡 · 自动转化 ${c.name} 好感 +${gain}` : '';
    return `<div class="eb56-reveal-card${ssr ? ' ssr' : ''}" style="--cc:${c.color};--cs:${c.soft}">
      <div class="eb56-rc-head">
        <span class="eb56-rarity${ssr ? ' ssr' : ''}">${card.rarity}</span>
        <span class="eb56-rc-name">${esc(c.name)}</span>
        <span class="eb56-rc-face">${esc(card.face)}表情</span>
        <span class="eb56-rc-state${state === 'new' ? '' : ' dim'}">${badge}</span>
      </div>
      <div class="eb56-rc-title">「${esc(card.title)}」</div>
      <div class="eb56-rc-stage"><span class="eb56-rc-glow"></span><img src="${card.img}" alt="${esc(c.name)}立绘"></div>
      <div class="eb56-rc-line">「${esc(card.line)}」</div>
      <div class="eb56-rc-foot">
        <button type="button" class="eb56-listen" data-act="listen">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.4 5.6a9 9 0 0 1 0 12.8"/></svg>
          听他说这句</button>
        <span class="eb56-rc-bond">${esc(bondNote)}</span>
      </div>
    </div>`;
  }

  function buildOverlay() {
    if (overlay) return;
    overlay = el('div', 'eb56-overlay');
    overlay.id = 'eb56-gacha';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-label', '扭蛋抽卡');
    document.body.appendChild(overlay);
    storyPage = el('div', 'eb56-storypage');
    storyPage.id = 'eb56-storypage';
    document.body.appendChild(storyPage);
  }

  function render() {
    if (!overlay) return;
    const s = loadState();
    const free = freeAvailable(s);
    const owned = ownedCount(s);
    const endingsGot = ENDINGS.filter(e => endingUnlocked(s, e)).length;
    const progressText = owned >= 9 ? '九张全齐，四个结局全部解锁。'
      : endingsGot > 0 ? `已解锁 ${endingsGot} 个结局，继续集齐其他人的三张。`
      : '集齐谁的三张，就解锁谁的专属剧情；九张全齐开大结局。';
    const dropped = phase === 'dropped' && lastReveal;
    const dropCap = dropped
      ? `<span class="eb56-dropcap show" style="${lastReveal.card.rarity === 'SSR' ? capStyle('gold') : capStyle(lastReveal.card.char)}"></span>` : '';
    overlay.innerHTML = `
      <div class="eb56-head">
        <button type="button" class="eb56-back" data-act="close" aria-label="返回">‹</button>
        <div class="eb56-head-main">
          <div class="eb56-title">扭蛋抽卡</div>
          <div class="eb56-sub">每天免费一次 · 集齐每人三张解锁结局</div>
        </div>
        <span class="eb56-pill${free ? '' : ' used'}">${free ? '今日免费 1 次' : '今日已抽'}</span>
      </div>
      <div class="eb56-scroll">
        <div class="eb56-machine${phase === 'shaking' ? ' shaking' : ''}">
          <div class="eb56-dome"><span class="eb56-dome-shine"></span>
            ${CAPS.map((p, i) => `<span class="eb56-cap" style="left:${p[1]}px;top:${p[2]}px;${capStyle(p[0])};animation-delay:${(i % 3) * 0.09}s"></span>`).join('')}
          </div>
          <div class="eb56-neck"></div>
          <div class="eb56-base">
            <div class="eb56-plate">三人专属扭蛋</div>
            <div class="eb56-base-row">
              <div class="eb56-outlet">${dropCap}<span class="eb56-outlet-label">出 蛋 口</span></div>
              <button type="button" class="eb56-knob${phase === 'shaking' ? ' spin' : ''}" data-act="draw" aria-label="扭一下">
                <svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="#fff" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z"/></svg>
              </button>
            </div>
          </div>
        </div>
        <p class="eb56-hint">${esc(hintText || '紫色是 Load、红色是左见、蓝色是林创，金色是 SSR。扭一下，看看今天谁来找你。')}</p>
        <button type="button" class="eb56-draw" data-act="draw" ${(!free || phase !== 'idle') ? 'disabled' : ''}>${free ? '免费扭一次' : '今日免费已用 · 明天再来'}</button>
        <div class="eb56-reveal-wrap" id="eb56-reveal-wrap">${revealHTML()}</div>
        <div class="eb56-progress-card">
          <div class="eb56-progress-row">
            <span class="eb56-avatars">${Object.keys(CHARS).map(k => {
              const full = charOwned(s, k) >= 3;
              return `<img class="${full ? 'full' : ''}" style="--cc:${CHARS[k].color}" src="${CHARS[k].avatar}" alt="${esc(CHARS[k].name)}">`;
            }).join('')}</span>
            <p>卡册 <b>${owned} / 9</b> · 结局 <b>${endingsGot} / 4</b><br>${progressText}</p>
          </div>
          <div class="eb56-progressbar"><i style="width:${Math.round(owned / 9 * 100)}%"></i></div>
        </div>
        <div class="eb56-section">卡册 · 每人三张，点已抽到的卡可回看</div>
        <div class="eb56-grid">${CARDS.map(card => {
          const n = s.cards[card.id] | 0;
          const c = CHARS[card.char];
          return `<button type="button" class="eb56-mini${n ? '' : ' locked'}" data-card="${card.id}" style="--cc:${c.color};--cs:${c.soft}" ${n ? '' : 'disabled'} aria-label="${esc(c.name)} ${card.rarity} ${n ? esc(card.title) : '还没抽到'}">
            <span class="eb56-mini-img">${n ? `<img src="${card.img}" alt="">` : '<span class="eb56-mini-q">?</span>'}</span>
            <span class="eb56-mini-name">${esc(c.name)}</span>
            <span class="eb56-mini-sub">${n ? `${esc(card.face)} · ${esc(card.title)}` : '还没抽到'}</span>
            <span class="eb56-mini-rarity${card.rarity === 'SSR' ? ' ssr' : ''}">${card.rarity}</span>
          </button>`;
        }).join('')}</div>
        <div class="eb56-section">隐藏剧情 · 四个结局，集齐谁解锁谁</div>
        <div class="eb56-endings">${ENDINGS.map(e => {
          const p = endingProgress(s, e);
          const un = p.cur >= p.max;
          const c = e.char ? CHARS[e.char] : null;
          const avatar = e.char
            ? `<img class="eb56-ending-avatar${un ? ' full' : ''}" style="--cc:${c.color}" src="${c.avatar}" alt="${esc(c.name)}">`
            : `<span class="eb56-ending-icon${un ? ' full' : ''}">${un
                ? '<svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z"/></svg>'
                : '<svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="5" y="10.5" width="14" height="9.5" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/></svg>'}</span>`;
          const dots = Array.from({ length: p.max }, (_, i) =>
            `<i class="${i < p.cur ? 'on' : ''}" style="--cc:${c ? c.color : '#ffb03a'};--cs:${c ? c.soft : '#ffd166'}"></i>`).join('');
          return `<div class="eb56-ending${un ? ' unlocked' : ''}${e.char ? '' : ' all'}" style="--cc:${c ? c.color : '#ffb03a'};--cs:${c ? c.soft : '#ffd166'}">
            ${avatar}
            <div class="eb56-ending-main">
              <div class="eb56-ending-title">${un ? `${e.char ? `<span class="eb56-ending-who">${esc(c.name)}</span> · ` : ''}${esc(e.title)}` : '？？？'}</div>
              <p>${esc(un ? e.unlocked : e.locked)} 已集 ${p.cur} / ${p.max}</p>
              <div class="eb56-dots">${dots}</div>
            </div>
            <button type="button" class="eb56-ending-btn" data-story="${e.id}" ${un ? '' : 'disabled'}>${un ? '看剧情' : `还差 ${p.max - p.cur} 张`}</button>
          </div>`;
        }).join('')}</div>
      </div>`;
    overlay.querySelector('[data-act="close"]').addEventListener('click', close);
    overlay.querySelectorAll('[data-act="draw"]').forEach(b => b.addEventListener('click', startDraw));
    const listenBtn = overlay.querySelector('[data-act="listen"]');
    if (listenBtn) listenBtn.addEventListener('click', listenLine);
    overlay.querySelectorAll('[data-card]').forEach(b => b.addEventListener('click', () => {
      const card = CARDS.find(x => x.id === b.dataset.card);
      if (!card || !(loadState().cards[card.id] | 0)) return;
      lastReveal = { card, state: 'review', gain: 0 };
      render();
      const wrap = overlay.querySelector('#eb56-reveal-wrap');
      if (wrap) wrap.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }));
    overlay.querySelectorAll('[data-story]').forEach(b => b.addEventListener('click', () => openStory(b.dataset.story)));
    updateEntry();
  }

  function listenLine() {
    if (!lastReveal) return;
    if (!window.speechSynthesis) { toast('当前浏览器不支持朗读'); return; }
    const text = lastReveal.card.line.replace(/…/g, '');
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'zh-CN'; u.rate = 0.92;
    speechSynthesis.cancel();
    const img = overlay.querySelector('.eb56-rc-stage img');
    // build83: lips pre-shape 0.12s before the voice starts
    if (img && window.NaturalLip) NaturalLip.pulse(img, Math.max(900, text.length * 175), { text });
    setTimeout(() => speechSynthesis.speak(u), 120);
  }

  function pickCard() {
    const keys = Object.keys(CHARS);
    const ch = keys[Math.floor(Math.random() * 3)];
    const r = Math.random();
    const rarity = r < 0.13 ? 'SSR' : r < 0.45 ? 'SR' : 'R';
    return CARDS.find(c => c.char === ch && c.rarity === rarity);
  }

  function startDraw() {
    if (phase !== 'idle') return;
    const s = loadState();
    if (!freeAvailable(s)) { toast('今日免费已用 · 明天再来'); return; }
    const bond = loadBond();
    const before = ENDINGS.filter(e => endingUnlocked(s, e)).map(e => e.id);
    const card = pickCard();
    const isNew = !(s.cards[card.id] | 0);
    s.lastFree = todayStr();
    s.cards[card.id] = (s.cards[card.id] | 0) + 1;
    s.total += 1;
    const gain = isNew ? NEW_BOND : DUP_BOND;
    bond[card.char] = Math.min(100, bond[card.char] + gain);
    writeJSON(GACHA_KEY, s);
    saveBond(bond);
    const newEndings = ENDINGS.filter(e => endingUnlocked(s, e) && !before.includes(e.id));
    lastReveal = null;
    phase = 'shaking';
    hintText = '扭蛋机摇起来了……看看今天谁来找你。';
    render();
    if (navigator.vibrate) navigator.vibrate(60);
    timers.forEach(clearTimeout); timers = [];
    timers.push(setTimeout(() => {
      phase = 'dropped';
      lastReveal = { card, state: isNew ? 'new' : 'dup', gain };
      if (navigator.vibrate) navigator.vibrate(card.rarity === 'SSR' ? [60, 60, 120] : [30, 40, 30]);
      render();
    }, 1150));
    timers.push(setTimeout(() => {
      phase = 'idle';
      const all = newEndings.find(e => !e.char);
      const charEnd = newEndings.find(e => e.char);
      if (all) { hintText = '九张全齐！全收集大结局「三个人都在」已解锁，往下看。'; toast('全收集大结局已解锁 · 三个人都在'); }
      else if (charEnd) { hintText = `${CHARS[charEnd.char].name} 的三张集齐了！专属结局「${charEnd.title}」已解锁，往下看。`; toast(`${CHARS[charEnd.char].name} 专属结局已解锁 · ${charEnd.title}`); }
      else if (card.rarity === 'SSR') hintText = `金色胶囊！是 ${CHARS[card.char].name} 的 SSR 卡。`;
      else hintText = `扭出 ${CHARS[card.char].name} 的 ${card.rarity} 卡「${card.title}」。`;
      render();
      const wrap = overlay.querySelector('#eb56-reveal-wrap');
      if (wrap) wrap.scrollIntoView({ behavior: 'smooth', block: 'center' });
      const img = overlay.querySelector('.eb56-rc-stage img');
      if (img && window.NaturalLip) NaturalLip.pulse(img, Math.max(900, card.line.length * 175), { text: card.line });
    }, 1770));
  }

  function openStory(id) {
    const e = ENDINGS.find(x => x.id === id);
    if (!e || !endingUnlocked(loadState(), e)) return;
    const c = e.char ? CHARS[e.char] : null;
    const stage = e.char
      ? `<div class="eb56-story-stage"><span class="eb56-story-glow" style="--cc:${c.color}"></span><img src="${e.img}" alt="${esc(c.name)}立绘"></div>`
      : `<div class="eb56-story-stage trio">
           <img class="side" src="assets/chars/lin/normal.webp" alt="林创立绘">
           <img class="mid" src="assets/chars/load/normal.webp" alt="Load立绘">
           <img class="side" src="assets/chars/zuo/xf_eye_smile.webp" alt="左见立绘">
         </div>`;
    storyPage.innerHTML = `
      <button type="button" class="eb56-story-close" data-act="close-story">关闭</button>
      <span class="eb56-story-tag${e.char ? '' : ' all'}" style="--cc:${c ? c.color : '#ffb03a'};--cs:${c ? c.soft : '#ffd166'}">${esc(e.tag)}</span>
      <h2 class="eb56-story-title">${esc(e.title)}</h2>
      ${stage}
      <div class="eb56-story-card">${e.story.map(([who, text]) => {
        const name = who === '旁白' ? '' : `<b class="who-${who}">${esc(CHARS[who].name)}</b>`;
        return `<p class="${who === '旁白' ? 'narr' : ''}">${name}${esc(text)}</p>`;
      }).join('')}</div>
      <button type="button" class="eb56-story-done" data-act="done-story">收下这段剧情</button>`;
    storyPage.classList.add('open');
    storyPage.scrollTop = 0;
    storyPage.querySelector('[data-act="close-story"]').addEventListener('click', () => storyPage.classList.remove('open'));
    storyPage.querySelector('[data-act="done-story"]').addEventListener('click', () => {
      storyPage.classList.remove('open');
      toast(`剧情已收下 · ${e.title}`);
    });
  }

  function open() {
    ensureCSS(); buildOverlay();
    overlay.classList.add('open');
    render();
  }
  function close() {
    timers.forEach(clearTimeout); timers = [];
    if (phase !== 'idle') phase = 'idle';
    if (overlay) overlay.classList.remove('open');
    if (storyPage) storyPage.classList.remove('open');
    updateEntry();
  }

  function updateEntry() {
    if (!entryDot) return;
    entryDot.hidden = !freeAvailable(loadState());
  }
  function injectEntry() {
    if (document.getElementById('eb56-entry')) return true;
    const capsules = document.querySelector('#screen-home .v23-capsules');
    if (!capsules) return false;
    ensureCSS();
    entryBtn = el('button', 'v23-press eb56-entry');
    entryBtn.type = 'button';
    entryBtn.id = 'eb56-entry';
    entryBtn.setAttribute('aria-label', '扭蛋抽卡，每天免费一次');
    entryBtn.innerHTML = `<svg class="v23-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="10" r="7"/><path d="M5.2 10h13.6M9 21h6M12 17v4"/></svg>扭蛋抽卡<span class="eb56-dot" id="eb56-entry-dot">1</span>`;
    entryBtn.addEventListener('click', open);
    capsules.appendChild(entryBtn);
    entryDot = entryBtn.querySelector('#eb56-entry-dot');
    updateEntry();
    return true;
  }
  if (!injectEntry()) {
    const mo = new MutationObserver(() => { if (injectEntry()) mo.disconnect(); });
    mo.observe(document.documentElement, { childList: true, subtree: true });
    setTimeout(() => mo.disconnect(), 20000);
  }
  document.addEventListener('visibilitychange', updateEntry);

  window.EB56Gacha = { open, close, cards: CARDS, endings: ENDINGS, state: loadState, bond: loadBond };
})();
