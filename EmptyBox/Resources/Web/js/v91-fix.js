/* build91: 换装全场景跟随同步层。
   根因: 各场景取图各写一份,头像条/群聊头像/约会三幕/人设封面等写死日常图。
   本层统一按当前服装(元旦优先,其次日常)改写已知写死图;自定义头像(data/blob)不碰;
   私聊舞台#sprite/电话/来电本体已有表情逻辑,不碰;扭蛋卡面是收藏美术,不碰。 */
(() => {
  'use strict';
  const inCompanion = location.pathname.includes('/Companion/');
  const P = inCompanion ? '../' : '';
  const NY = { load: 'load', zj: 'zuo', lc: 'lin' };
  const HI = {
    load: { casual: 'load_home1/neutral', plaid: 'load_home2/neutral', school: 'load/normal' },
    zj: { sleep: 'zuo_home/neutral', school: 'zuo/xf_normal', casual: 'zuo_side/neutral' },
    lc: { home: 'lin_home/neutral', school: 'lin/normal', shirt: 'lin_side2/neutral' }
  };
  const DAILY = { load: 'load_home1/neutral', zj: 'zuo_home/neutral', lc: 'lin_home/neutral' };
  function parse(v) { try { return JSON.parse(v || 'null'); } catch (e) { return null; } }
  function nySet() {
    let n = parseInt(localStorage.getItem('eb_ny_outfit_v1'), 10);
    if (!(n >= 1 && n <= 3)) { const o = parse(localStorage.getItem('eb_ny_outfit_v1')); n = o ? parseInt(o.set, 10) : 0; }
    if (!(n >= 1 && n <= 3)) {
      const r = parse(localStorage.getItem('emptybox.daily.v3')) || {};
      n = parseInt(r.companion && r.companion.eb_ny_outfit_v1, 10);
    }
    return n >= 1 && n <= 3 ? n : 0;
  }
  function lookOf(id) {
    const raw = parse(localStorage.getItem('eb_look_v1')) || {};
    if (raw[id] && raw[id].outfit) return raw[id].outfit;
    const r = parse(localStorage.getItem('emptybox.daily.v3')) || {};
    const f = (r.companion && r.companion.eb_look_v1) || {};
    return (f[id] && f[id].outfit) || '';
  }
  function spriteFor(id) {
    const ny = nySet();
    if (ny) return P + 'assets/ny/' + NY[id] + '-ny' + ny + '-normal.webp';
    const outfit = lookOf(id);
    if (HI[id] && HI[id][outfit]) return P + 'assets/chars/' + HI[id][outfit] + '.webp';
    if (outfit) return P + 'Companion/outfits/' + id + '/' + outfit + '/normal.webp';
    return P + 'assets/chars/' + DAILY[id] + '.webp';
  }
  function customAvatar(id) {
    const r = parse(localStorage.getItem('emptybox.daily.v3')) || {};
    const pools = [
      r.settings && r.settings.profile && r.settings.profile.charAvatars,
      r.companion && r.companion.eb_profile_v1 && r.companion.eb_profile_v1.charAvatars,
      (parse(localStorage.getItem('eb_profile_v1')) || {}).charAvatars
    ];
    for (const p of pools) if (p && p[id]) return true;
    return false;
  }
  // 写死图 -> 角色。只认已知写死路径,用户图/自定义头像不命中。
  const PATTERNS = [
    [/assets\/avatars\/(load|zj|lc)\.webp$/, 1],
    [/(?:^|\/)sprites\/(load|zj|lc)_\w+\.webp$/, 1],
    [/assets\/chars\/(load_home1|zuo_home|lin_home)\/neutral\.webp$/,
      m => ({ load_home1: 'load', zuo_home: 'zj', lin_home: 'lc' })[m[1]]],
    [/(?:^|\/)full\/(load|zj|lc)_\w+\.webp$/, 1]
  ];
  function charOf(img) {
    if (img.dataset.eb91Char) return img.dataset.eb91Char;
    const src = img.getAttribute('src') || '';
    if (!src || src.startsWith('data:') || src.startsWith('blob:')) return '';
    for (const [re, pick] of PATTERNS) {
      const m = src.match(re);
      if (m) return typeof pick === 'function' ? pick(m) : m[pick];
    }
    return '';
  }
  const SKIP_IDS = new Set(['sprite', 'callAvatar', 'callBg', 'incomingAvatar', 'incomingBg', 'whoAvatar', 'bgImg']);
  function sync() {
    document.querySelectorAll('img').forEach(img => {
      if (SKIP_IDS.has(img.id)) return;
      if (img.closest('.eb56-rc-stage,.eb56-mini-img,.eb56-story-stage')) return; // 扭蛋卡面收藏美术
      const id = charOf(img);
      if (!id) return;
      const avatarish = img.closest('#v23-avatars,.group-msg,.v23-member-ava,[class*="avatar"],[class*="ava"]');
      if (avatarish && customAvatar(id)) return; // 自定义头像优先
      img.dataset.eb91Char = id;
      const want = spriteFor(id);
      if (img.getAttribute('src') !== want) img.src = want;
    });
  }
  let queued = false;
  function queue() {
    if (queued) return; queued = true;
    requestAnimationFrame(() => { queued = false; sync(); });
  }
  new MutationObserver(queue).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['src'] });
  window.addEventListener('eb-outfit-changed', queue);
  window.addEventListener('storage', queue);
  window.addEventListener('pageshow', queue);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) queue(); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', queue);
  queue();
  window.EB91Outfit = { sync, spriteFor };
})();
