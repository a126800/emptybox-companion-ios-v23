/* build50: 模型行点开选 + 填Base/Key自动识别模型(不覆盖已选) */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  let timer = 0, autoTriedFor = '';
  function wire() {
    const model = $('set-model'), select = $('available-models'), fetchBtn = $('fetch-models');
    if (!model || !select || !fetchBtn || model.dataset.v50) return !!model;
    model.dataset.v50 = '1';
    const row = model.closest('.v36-row') || model.closest('label');
    if (row) {
      row.classList.add('v50-model-row');
      row.addEventListener('click', e => {
        if (e.target === model) return;
        e.preventDefault();
        openPicker();
      });
    }
    async function openPicker() {
      select.scrollIntoView({ behavior: 'smooth', block: 'center' });
      if (select.disabled || select.options.length <= 1) {
        fetchBtn.click();
        // 等列表回来再聚焦打开
        for (let i = 0; i < 40 && select.disabled; i++) await new Promise(r => setTimeout(r, 250));
      }
      if (!select.disabled) { select.focus(); select.click(); }
    }
    // 填好 Base+Key 后自动识别一次(同一组合不重复),不覆盖当前模型
    const maybeAuto = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        const base = $('set-base')?.value.trim(), key = $('set-key')?.value.trim();
        if (!base || !key || key.length < 8) return;
        const sig = base + '|' + key.length + '|' + key.slice(-4);
        if (sig === autoTriedFor) return;
        autoTriedFor = sig;
        if (select.disabled) fetchBtn.click();
      }, 900);
    };
    for (const id of ['set-base', 'set-key']) $(id)?.addEventListener('input', maybeAuto);
    return true;
  }
  if (!wire()) {
    const mo = new MutationObserver(() => { if (wire()) mo.disconnect(); });
    mo.observe(document.body, { childList: true, subtree: true });
    setTimeout(() => mo.disconnect(), 15000);
  }
})();
/* build50 人设广场封面人物换空间同款立绘 */
(() => {
  const sprites = [['Load','assets/chars/load_home1/neutral.webp'],['左见','assets/chars/zuo_home/neutral.webp'],['林创','assets/chars/lin_home/neutral.webp']];
  function fixCard(card) {
    const text = card.textContent || '';
    const hit = sprites.find(([name]) => text.includes(name));
    if (!hit) return;
    card.querySelectorAll('.v36-persona-cover>img,.ps-cover').forEach(img => {
      if (!img.classList.contains('v50-persona-sprite')) { img.src = hit[1]; img.classList.add('v50-persona-sprite'); }
    });
    const tag = card.querySelector('.v36-pc-tag');
    if (tag && tag.textContent.includes('热门人设')) tag.textContent = '默认人设';
    if (tag && tag.textContent.startsWith('已应用')) tag.textContent = '已自定义';
  }
  const scan = () => document.querySelectorAll('#persona-square .ps-card,#persona-square .ps-detail-hero').forEach(fixCard);
  new MutationObserver(scan).observe(document.body, { childList: true, subtree: true });
  scan();
})();
