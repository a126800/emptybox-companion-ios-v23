import pathlib
root=pathlib.Path.home()/"workspace/emptybox-companion-ios"
# store.js migration order bug
p=root/"EmptyBox/Resources/Web/js/store.js"; s=p.read_text(encoding="utf-8-sig")
old="""  state.settings = Object.assign(defaults().settings, state.settings || {});
  // build52: chat provider and Zhipu (vision/ASR) are separate groups.
  if (!Object.prototype.hasOwnProperty.call(state.settings,'zhipuKey')) {"""
new="""  // build67: check before defaults fill zhipuKey:'', otherwise migration never runs.
  const hadZhipuKey = Object.prototype.hasOwnProperty.call(state.settings,'zhipuKey');
  state.settings = Object.assign(defaults().settings, state.settings || {});
  // build52: chat provider and Zhipu (vision/ASR) are separate groups.
  if (!hadZhipuKey) {"""
assert old in s; s=s.replace(old,new,1)
old2="""    if (wasZhipu && !state.settings.key) { state.settings.base=''; state.settings.model=''; }
  }"""
new2="""    if (wasZhipu && !state.settings.key) { state.settings.base=''; state.settings.model=''; }
  }
  if (!state.settings.zhipuKey && /bigmodel\\.cn|api\\.z\\.ai/i.test(state.settings.base||'') && state.settings.key) {
    state.settings.zhipuKey = state.settings.key;
  }"""
assert old2 in s; s=s.replace(old2,new2,1)
p.write_text(s,encoding="utf-8")

# version bumps
p=root/"project.yml"; s=p.read_text(); assert "'66'" in s; p.write_text(s.replace("CURRENT_PROJECT_VERSION: '66'","CURRENT_PROJECT_VERSION: '67'",1))
p=root/"EmptyBox/Resources/Web/Companion/sw.js"; s=p.read_text(); assert "emptybox-pwa-v107" in s; p.write_text(s.replace("emptybox-pwa-v107","emptybox-pwa-v108",1))
p=root/"EmptyBox/Resources/Web/Companion/index.html"; s=p.read_text()
s=s.replace('app.js?v=53','app.js?v=67',1)
if 'v67-fix.css' not in s:
    s=s.replace('<link rel="stylesheet" href="../css/v66-fix.css?v=66">','<link rel="stylesheet" href="../css/v66-fix.css?v=66"><link rel="stylesheet" href="../css/v67-fix.css?v=67">',1)
p.write_text(s)
print("misc patched")
