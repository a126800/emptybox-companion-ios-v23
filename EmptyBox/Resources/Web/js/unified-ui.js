/* Single home/settings owner, reusing existing daily Store and companion services. */
(() => {
  'use strict';
  const $=id=>document.getElementById(id),request=(action,args={})=>window.IOSBridge?IOSBridge.request(action,args):Promise.reject(new Error('iOS 原生服务尚未就绪'));
  // build71: 桥不存在时 toast 本身不能再抛 ReferenceError；退回页面内可见提示。
  function safeToast(message){const text=String(message||'操作未完成');try{if(window.IOSBridge&&typeof IOSBridge.toast==='function'){IOSBridge.toast(text);return;}}catch(_){}
    let el=document.getElementById('v71-toast');if(!el){el=document.createElement('div');el.id='v71-toast';el.setAttribute('role','status');el.style.cssText='position:fixed;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top) + 116px);z-index:200;max-width:calc(100vw - 48px);padding:10px 16px;border-radius:999px;background:rgba(24,18,48,.94);border:1px solid rgba(255,255,255,.28);color:#fff;font-size:13.5px;line-height:1.5;text-align:center;pointer-events:none;box-shadow:0 16px 36px rgba(0,0,0,.45)';document.body.appendChild(el);}el.textContent=text;el.hidden=false;clearTimeout(safeToast._t);safeToast._t=setTimeout(()=>{el.hidden=true;},3200);}
  const characterIDs={load:'load',zuo:'zj',lin:'lc'},voices={load:'Japanese_IntellectualSenior',zj:'Japanese_SportyStudent',lc:'Japanese_InnocentBoy'};
  const favorites=[['book','书'],['food','食物'],['fruit','水果'],['animal','动物'],['sport','运动'],['weather','天气'],['hobby','无聊时喜欢做'],['wish','愿望']];
  const profile=()=>Store.settings().companionProfile||{};
  let generation=0,lastTest=0;
  function save(){if(window.IOSBridge&&IOSBridge.flush()===false)throw new Error('存档尚未成功，请使用提示中的重试，不要退出当前页面');}
  function openRoute(route){save();return request('companion.open',{route}).catch(e=>safeToast(e.message));}
  function openChat(cid){return openRoute('chat-'+(characterIDs[cid]||'load'));}
  function cleanKey(value){return ModelAPI.cleanKey(value);}
  const prefs=()=>Store.settings();
  function applyAppearance(){
    const p=prefs(),systemDark=window.matchMedia('(prefers-color-scheme:dark)').matches;
    const dark=(p.appearance||'dark')==='system'?systemDark:p.appearance!=='light';
    document.documentElement.dataset.theme=dark?'dark':'light';
    request('appearance',{dark}).catch(()=>{});
    const native=Number(window.__iosTextScale)||1,manual=Number(p.textScale)||1;
    document.documentElement.style.setProperty('--text-scale',String(Math.max(.9,Math.min(1.8,native*manual))));
  }
  function refreshSettings(){
    const p=profile();
    $('set-base').value=prefs().base||'';
    $('set-key').value=prefs().key||'';
    $('set-model').value=prefs().model||'';
    $('set-minimax').value=prefs().minimaxKey||'';
    $('set-voice-region').value=prefs().minimaxRegion||'cn';
    $('set-voice').checked=prefs().voiceEnabled===true;
    if($('btn-proactive')){$('btn-proactive').textContent='主动消息：'+(prefs().proactive===false?'关':'开');$('btn-proactive').setAttribute('aria-pressed',String(prefs().proactive!==false));}
    for(const id of ['load','zuo','lin'])$('profile-name-'+id).value=Store.profile().names?.[id]||'';
    $('profile-birthday').value=p.birthday||'';
    for(const key of ['proactiveCalls','sleepReminder','jealousy','spriteFull','background'])$('profile-'+key).checked=key==='proactiveCalls'||key==='sleepReminder'?p[key]!==false:!!p[key];
    for(const [key]of favorites)$('profile-favorite-'+key).value=p.loadFavorites?.[key]||'';
    if($('ui-home-videos'))$('ui-home-videos').checked=prefs().homeVideos!==false;
    if($('home-video-setting-status'))$('home-video-setting-status').textContent=window.HomeCardVideos?.snapshot().error||'';
    $('ui-appearance').value=prefs().appearance||'dark';$('ui-text-size').value=String(prefs().textScale||1);
    $('profile-avatar-preview').src=p.avatar||'icons/icon-192.png';
    for(const cid of Object.keys(voices))$('profile-avatar-'+cid+'-preview').src=p.charAvatars?.[cid]||'Companion/sprites/'+cid+'_normal.webp';
    $('voice-status').textContent='';$('settings-save-status').textContent='';
    if($('ios-voice-mode'))$('ios-voice-mode').value=storyMode();
    if(typeof renderBgm==='function')renderBgm();
    if(typeof updatePersonaEntry==='function')updatePersonaEntry();
    if(typeof renderV23Home==='function'&&$('v23-sprite'))renderV23Home();
  }
  function savePreferences(){
    const names={...Store.profile().names};for(const id of ['load','zuo','lin'])names[id]=$('profile-name-'+id).value.trim()||names[id]||'你';
    const birthday=$('profile-birthday').value.trim();
    if(birthday&&!/^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(birthday))throw new Error('生日请填写为 MM-DD，例如 03-15');
    if(birthday){const [m,d]=birthday.split('-').map(Number);if(new Date(2000,m-1,d).getMonth()!==m-1)throw new Error('生日日期不存在，请检查月份和日期');}
    const cp={...profile(),name:names.load,birthday,loadFavorites:Object.fromEntries(favorites.map(([k])=>[k,$('profile-favorite-'+k).value.trim()]))};
    for(const key of ['proactiveCalls','sleepReminder','jealousy','spriteFull','background'])cp[key]=$('profile-'+key).checked;
    cp.lockEnabled=false;cp.lockApps=[];cp.proactive=prefs().proactive!==false;
    Store.saveSettings({base:$('set-base').value.trim(),key:cleanKey($('set-key').value),model:$('set-model').value.trim(),zhipuKey:'',zhipuModel:'',minimaxKey:cleanKey($('set-minimax').value),minimaxRegion:$('set-voice-region').value,voiceEnabled:$('set-voice').checked,profile:{...Store.profile(),names},companionProfile:cp});
    if(window.PLAYER)PLAYER.names=names;for(const id of Object.keys(names))if(window.CHARACTERS?.[id])CHARACTERS[id].callUser=names[id];
    $('set-key').value=prefs().key;$('set-minimax').value=prefs().minimaxKey;save();
    $('settings-save-status').textContent='已保存，聊天和剧情共用这些设置。';return true;
  }
  function buildSettings(){
    const modelField=$('set-model'),models=document.createElement('div');
    models.innerHTML='<button type="button" class="btn" id="fetch-models">获取可用模型</button><label>选择接口返回的模型<select id="available-models" disabled><option value="">先获取模型列表，或继续手动填写</option></select></label><p id="models-status" class="status" role="status" aria-live="polite"></p>';
    modelField.closest('label').after(models);
    const status=$('models-status'),select=$('available-models'),button=$('fetch-models');let revision=0;
    for(const id of ['set-base','set-key'])$(id).addEventListener('input',()=>{revision++;select.replaceChildren(new Option('接口或 Key 已改变，请重新获取',''));select.disabled=true;status.textContent='';});
    button.onclick=async()=>{
      const current=++revision;button.disabled=true;status.textContent='正在获取该接口允许使用的模型…';
      try{const result=await ModelAPI.discover($('set-base').value,$('set-key').value);if(current!==revision)return;
        select.replaceChildren(new Option('请选择模型，不会覆盖当前模型',''),...result.ids.map(id=>new Option(id,id)));select.disabled=false;
        if(result.ids.includes(modelField.value.trim()))select.value=modelField.value.trim();
        status.textContent='已读取 '+result.ids.length+' 个模型。选择后应用；也可以手动填写。';
      }catch(error){if(current===revision)status.textContent=error.message;}finally{button.disabled=false;}
    };
    select.onchange=()=>{if(!select.value)return;modelField.value=select.value;Store.saveSettings({model:select.value});save();status.textContent='已选择：'+select.value;};
    $('btn-test').addEventListener('click',event=>{try{Store.saveSettings({base:$('set-base').value.trim(),key:cleanKey($('set-key').value),model:modelField.value.trim()});}catch(error){event.stopImmediatePropagation();status.textContent=error.message;}},true);
    const body=$('unified-settings-body'),personal=document.createElement('section');personal.className='group';personal.id='personal-settings';
    const storage=document.createElement('section');storage.className='group';storage.id='local-save-settings';storage.innerHTML='<h3>本机存档</h3><p class="hint">聊天和记忆保存在手机内，不会因模型上下文限制自动删除旧记录。原生存档保留校验与恢复副本，仍需足够的手机可用空间。</p><p id="local-save-status" role="status" aria-live="polite"></p><div class="row"><button type="button" class="btn" id="retry-local-save">立即保存</button><button type="button" class="btn" id="export-local-save">导出存档备份</button></div><p class="hint">备份包含聊天、记忆及模型设置，请保存到自己的文件中。</p>';body.prepend(storage);
    const storageStatus=$('local-save-status');
    function refreshSaveStatus(){const state=window.EmptyBoxPersistence?.snapshot();storageStatus.textContent=state?.error?'尚未保存：'+state.error:state?.pending?'正在保存到本机…':state?.native?'存档位置：本机应用文件 · 已启用恢复副本':'存档位置：网页本地存储';}
    $('retry-local-save').onclick=async()=>{try{Store.flush();await window.EmptyBoxPersistence?.whenSaved();refreshSaveStatus();}catch(error){storageStatus.textContent='保存未完成：'+error.message;}};
    $('export-local-save').onclick=async()=>{const b=$('export-local-save');b.disabled=true;try{Store.flush();await window.EmptyBoxPersistence?.whenSaved();const result=await request('state.export');storageStatus.textContent=result?.shared?'已通过系统分享面板导出存档':'已取消导出，存档未修改';}catch(error){storageStatus.textContent='导出未完成：'+error.message;}finally{b.disabled=false;}};refreshSaveStatus();
    personal.innerHTML='<h3>个人资料与称呼</h3><p class="hint">一份资料用于聊天、群聊和陪伴，原聊天与记忆保留。</p>'+['load','zuo','lin'].map((id,i)=>'<label>'+['Load','左见','林创'][i]+' 对你的称呼<input id="profile-name-'+id+'" maxlength="40" autocomplete="nickname"></label>').join('')+'<label>生日（可选）<input id="profile-birthday" placeholder="MM-DD" maxlength="5" inputmode="numeric"></label><div class="avatar-editor"><img id="profile-avatar-preview" alt="我的头像"><label class="btn">选择头像<input id="profile-avatar" type="file" accept="image/*" hidden></label><button class="btn ghost" id="profile-remove-avatar">移除头像</button></div><details open><summary>角色头像与 Load 的喜好</summary>'+Object.keys(voices).map((cid,i)=>'<div class="avatar-editor"><img id="profile-avatar-'+cid+'-preview" alt="'+['Load','左见','林创'][i]+'头像"><label class="btn">更换'+['Load','左见','林创'][i]+'头像<input id="profile-avatar-'+cid+'" type="file" accept="image/*" hidden></label><button class="btn ghost" data-remove-avatar="'+cid+'">移除</button></div>').join('')+favorites.map(([key,label])=>'<label>'+label+'<input id="profile-favorite-'+key+'" maxlength="80"></label>').join('')+'</details>';
    body.insertBefore(personal,body.firstChild);
    const behavior=document.createElement('section');behavior.className='group';behavior.id='behavior-settings';
    behavior.innerHTML='<h3>聊天与陪伴</h3>'+[['proactiveCalls','角色主动来电'],['sleepReminder','23 点后睡眠提醒'],['jealousy','Load 吃醋互动'],['spriteFull','聊天立绘全屏'],['background','后台消息（由 iOS 调度）']].map(([key,label])=>'<label class="toggle-row"><span>'+label+'</span><input id="profile-'+key+'" type="checkbox"></label>').join('')+'<p class="hint">后台唤醒由 iOS 决定，不保证固定间隔。</p>';
    body.insertBefore(behavior,$('voice-settings-group').nextSibling);
    const appearance=document.createElement('section');appearance.className='group';appearance.innerHTML='<h3>显示与阅读</h3><label>外观<select id="ui-appearance"><option value="dark">深色 · 原版氛围</option><option value="light">浅色</option><option value="system">跟随系统</option></select></label><label>文字大小<select id="ui-text-size"><option value="1">标准</option><option value="1.15">较大</option><option value="1.3">更大</option></select></label><p class="hint">同时跟随 iPhone 的文字大小设置，长内容可以滚动查看。</p>';
    body.insertBefore(appearance,behavior.nextSibling);
    const homeVideo=document.createElement('div');homeVideo.innerHTML='<label class="toggle-row"><span>首页人物视频</span><input id="ui-home-videos" type="checkbox" aria-describedby="home-video-setting-hint"></label><p class="hint" id="home-video-setting-hint">v2.3 沉浸首页以立绘为主，卡片视频不自动播放；此开关保留原偏好，关闭后清除卡片视频素材。</p><p class="hint" id="home-video-setting-status" role="status" aria-live="polite"></p>';
    appearance.append(homeVideo);
    $('ui-home-videos').checked=prefs().homeVideos!==false;
    const videoStatus=()=>{const snapshot=window.HomeCardVideos?.snapshot();$('home-video-setting-status').textContent=snapshot?.error||'';};
    $('ui-home-videos').onchange=()=>{Store.saveSettings({homeVideos:$('ui-home-videos').checked});save();document.dispatchEvent(new Event('home-video-setting'));videoStatus();};
    document.addEventListener('home-video-state',videoStatus);

    $('ui-appearance').onchange=()=>{Store.saveSettings({appearance:$('ui-appearance').value});applyAppearance();save();};
    $('ui-text-size').onchange=()=>{Store.saveSettings({textScale:Number($('ui-text-size').value)});applyAppearance();save();};
    const foot=document.createElement('div');foot.className='settings-save';foot.innerHTML='<p id="settings-save-status" role="status" aria-live="polite"></p><button class="btn primary" id="save-unified-settings">保存设置</button>';
    body.append(foot);$('save-unified-settings').onclick=()=>{try{savePreferences();}catch(e){$('settings-save-status').textContent=e.message;}};
    for(const cid of ['self',...Object.keys(voices)]){
      const input=$('profile-avatar'+(cid==='self'?'':'-'+cid));input.onchange=async()=>{try{if(!input.files?.[0])return;const url=await compressImage(input.files[0]);const cp={...profile()};if(cid==='self')cp.avatar=url;else cp.charAvatars={...cp.charAvatars,[cid]:url};Store.saveSettings({companionProfile:cp});save();$('profile-avatar'+(cid==='self'?'':'-'+cid)+'-preview').src=url;}catch(e){safeToast(e.message);}finally{input.value='';}};
    }
    $('profile-remove-avatar').onclick=()=>{Store.saveSettings({companionProfile:{...profile(),avatar:''}});save();$('profile-avatar-preview').src='icons/icon-192.png';};
    personal.querySelectorAll('[data-remove-avatar]').forEach(button=>button.onclick=()=>{const cid=button.dataset.removeAvatar;Store.saveSettings({companionProfile:{...profile(),charAvatars:{...profile().charAvatars,[cid]:''}}});save();$('profile-avatar-'+cid+'-preview').src='Companion/sprites/'+cid+'_normal.webp';});
    const bg=document.createElement('div');bg.className='row';bg.innerHTML='<label class="btn">更换聊天背景<input id="unified-chat-bg" type="file" accept="image/*" hidden></label><button class="btn ghost" id="unified-clear-bg">恢复默认聊天背景</button>';behavior.append(bg);
    $('unified-chat-bg').onchange=async e=>{try{if(!e.target.files?.[0])return;const url=await compressImage(e.target.files[0]);Store.saveSettings({companionProfile:{...profile(),chatBg:url}});save();safeToast('聊天背景已保存');}catch(error){safeToast(error.message);}finally{e.target.value='';}};
    $('unified-clear-bg').onclick=()=>{Store.saveSettings({companionProfile:{...profile(),chatBg:''}});save();safeToast('已恢复默认聊天背景');};
    $('btn-stop-voice').onclick=()=>{stopSpeech();$('voice-status').textContent='已停止';};
    // Hidden usage controls describe a platform gap, not a usable permission request.
    const usage=$('btn-perm-usage')?.closest('.mem-item');if(usage){usage.classList.add('platform-note');$('btn-perm-usage').disabled=true;$('btn-perm-usage').textContent='iOS 暂不支持';}
    for(const b of document.querySelectorAll('button.icon-btn'))if(!b.hasAttribute('aria-label'))b.setAttribute('aria-label',b.title||b.textContent.trim()||'操作');
    refreshSettings();
  }
  function compressImage(file){return new Promise((resolve,reject)=>{if(file.size>20_000_000){reject(new Error('图片超过20MB，请选择较小的图片'));return;}const reader=new FileReader();reader.onerror=()=>reject(new Error('图片读取失败，请重新选择'));reader.onload=()=>{const img=new Image();img.onerror=()=>reject(new Error('不是可读取的图片'));img.onload=()=>{const canvas=document.createElement('canvas'),scale=Math.min(1,400/Math.max(img.width,img.height));canvas.width=Math.max(1,Math.round(img.width*scale));canvas.height=Math.max(1,Math.round(img.height*scale));canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);resolve(canvas.toDataURL('image/jpeg',.85));};img.src=reader.result;};reader.readAsDataURL(file);});}
  async function testVoice(){
    const token=++lastTest,b=$('btn-test-voice');b.disabled=true;
    try{savePreferences();const result=await request('minimax.tts',{key:cleanKey($('set-minimax').value),region:$('set-voice-region').value,text:'来てくれたんだ。ずっと待っていた。',voice:voices[$('set-voice-character').value],model:'speech-02-hd',speed:.95});
      if(token!==lastTest)return;await request('voice.play',{data:result.data});
    }finally{b.disabled=false;}
  }
  function stopSpeech(){generation++;lastTest++;storyPipeline.stop();request('voice.stop').catch(()=>{});}
  function storyMode(){return prefs().storyVoiceMode||(prefs().voiceEnabled?'japanese':prefs().voiceMode||'off');}
  async function playStoryLine(line){
    if(!line?.text?.trim())return;
    const mode=storyMode();if(mode==='off')return;
    if(mode==='japanese'){
      if(!prefs().voiceEnabled)return;
      if(!cleanKey(prefs().minimaxKey))throw new Error('剧情日语配音需要在设置填写 MiniMax Key');
      return speak(line.cid,line.text,line.prepared);
    }
    const character=window.CHARACTERS?.[line.cid];if(character)Voice.speak(character,line.text);
  }
  const speechServices={
    translate:async (text,options={})=>{
      const p=prefs();if(!p.key)throw new Error('日文翻译需要模型 Key，请到设置填写');
      let lastError=null;
      for(let attempt=0;attempt<3;attempt++){
        if(attempt)await new Promise(r=>setTimeout(r,attempt===1?700:1800));
        try{
          const raw=await NativeHttp.post(ModelAPI.url(p.base),JSON.stringify({'Content-Type':'application/json',Authorization:'Bearer '+cleanKey(p.key)}),JSON.stringify({model:p.model,messages:[{role:'system',content:'将台词翻译为自然日语，只输出译文，不解释。'},{role:'user',content:text}],temperature:.2,max_tokens:Math.min(2000,400+String(text).length*3)}),options);
          let json;try{json=JSON.parse(raw);}catch(e){throw new Error('日文翻译返回了非 JSON 内容');}
          if(json.error){
            const detail=[json.error.code!=null?'code='+json.error.code:'',json.error.type||'',json.error.message||'',json.request_id?'request_id='+json.request_id:''].filter(Boolean).join(' ')||JSON.stringify(json.error);
            const err=new Error('日文翻译失败'+(detail?'：'+detail:'，请检查模型接口设置'));
            if(/429|rate|limit|timeout|overload|busy/i.test(detail))throw Object.assign(err,{retryable:true});
            throw err;
          }
          let content=json.choices?.[0]?.message?.content;
          if(Array.isArray(content))content=content.map(part=>part?.text||part?.content||'').join('');
          const translated=String(content||'').replace(/```[a-z]*\n?/gi,'').trim();
          if(!translated)throw Object.assign(new Error('翻译没有返回内容'),{retryable:true});
          return translated;
        }catch(error){
          lastError=error;
          const retryable=error.retryable||/连不上|network|timeout|timed out|429|HTTP 5\d\d|非 JSON|没有返回/i.test(String(error.message||error));
          if(!retryable)throw error;
        }
      }
      throw new Error((lastError&&lastError.message||'日文翻译失败')+'（已自动重试 3 次）');
    },
    synthesize:(cid,text,options={})=>{
      const p=prefs(),id=characterIDs[cid]||cid;
      if(!Object.prototype.hasOwnProperty.call(voices,id))throw new Error('配音角色映射无效');
      const cp=p.companionProfile||{},voice=options.perCharacter?(cp.voices?.[id]||voices[id]):voices[id];
      return request('minimax.tts',{key:cleanKey(p.minimaxKey),region:p.minimaxRegion||'cn',text,voice,model:'speech-02-hd',speed:options.perCharacter?(id==='zj'?.88:id==='lc'?.90:.95):.95,...(options.scope?{scope:options.scope}:{})});
    }
  };
  const storyPipeline=SpeechPipeline.create({...speechServices,play:audio=>request('voice.play',{data:audio.data}),limit:24});
  function prepareStoryLine(line){
    const p=prefs();if(!line?.text?.trim()||storyMode()!=='japanese'||!p.voiceEnabled||!cleanKey(p.minimaxKey))return null;
    const sentences=String(line.text).split(/\n+/).flatMap(part=>part.match(/[^。！？!?…]+[。！？!?…]+["”’」』）)]*|[^。！？!?…]+$/g)||[]).map(x=>x.trim()).filter(Boolean);
    return storyPipeline.prepare(line.cid,sentences.length?sentences:[line.text],JSON.stringify([p.base,p.model,p.key,p.minimaxKey,p.minimaxRegion]));
  }
  async function speak(cid,text,prepared=null){
    if(!prefs().voiceEnabled||!cleanKey(prefs().minimaxKey))return;
    const run=++generation,job=prepared||prepareStoryLine({cid,text});
    if(job&&run===generation)await job.play();
  }

  window.UnifiedUI={speechServices,openRoute,openChat,refreshSettings,savePreferences,testVoice,speak,stopSpeech,storyMode,playStoryLine,prepareStoryLine,applyAppearance,compressImage};
  $('activity-grid').addEventListener('click',e=>{const b=e.target.closest('[data-route]');if(b)openRoute(b.dataset.route);});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stopSpeech();});
  window.matchMedia('(prefers-color-scheme:dark)').addEventListener('change',applyAppearance);
  window.__iosAppearance=snapshot=>{window.__iosTextScale=snapshot.textScale||1;applyAppearance();};
  
  /* ---- v2.3 immersive home, feature drawer and shared BGM panel ---- */
  const V23_CHARS=[
    {daily:'load',id:'load',name:'Load',meta:'今晚，只等你一个人',line:'……你终于来了。我一直在这里。'},
    {daily:'zuo',id:'zj',name:'左见',meta:'副歌，只唱给你听',line:'哟，你来了。别装没看见我。'},
    {daily:'lin',id:'lc',name:'林创',meta:'最后一笔，只为你留',line:'……你来了。画还没收起来。'}];
  const BGM_TRACKS=[["01_infer","推理"],["02_question","疑问"],["03_romantic","浪漫"],["04_schoolday","校园日常"],["05_sad","悲伤"],["06_warm","温暖"],["07_elf","妖精"],["08_loadsad","Load 的悲伤"],["09_fantasy","幻想"],["10_club","Club"],["11_beautiful","Beautiful"],["12_bjy06","背景乐 06"],["13_daily","日常"],["14_emptybox","空盒子"],["15_forever","永远"],["16_handsome","Handsome"],["17_islove","是爱"],["18_kb","KB"],["19_lclove","林创的爱"],["20_lclove1","林创的爱 2"],["21_load","Load"],["22_memory","记忆"],["23_nogood","不安"],["24_nogood1","不安 2"],["25_sj","SJ"],["26_theend","终幕"],["27_uneasy","不安 3"],["28_zjlove","左见的爱"],["29_zjm","左见 M"],["30_zjm2","左见 M2"]];
  let v23Char='load',bgmPlaying=false;
  window.__iosBgmState=state=>{if(state&&typeof state.paused==='boolean'){const playing=!state.paused;if(playing!==bgmPlaying){bgmPlaying=playing;renderBgm();}}};
  const v23Icon=path=>'<svg class="v23-icon" viewBox="0 0 24 24" aria-hidden="true">'+path+'</svg>';
  const V23_ICONS={
    chat:'<path d="M21 12a8 8 0 0 1-8 8H4l2.3-2.9A8 8 0 1 1 21 12z"/><path d="M8.5 11h.01M12 11h.01M15.5 11h.01"/>',
    group:'<circle cx="8" cy="9" r="3"/><circle cx="16.5" cy="9" r="3"/><path d="M3.5 19c.8-2.6 2.5-4 4.5-4s3.7 1.4 4.5 4M13 15.4c2.4-.9 5.6.5 6.7 3.6"/>',
    shura:'<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z"/><path d="M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16z"/>',
    date:'<path d="M12 20s-7-4.6-9.3-9C1.2 7.9 3.2 4.5 6.6 4.5c2 0 3.9 1.1 5.4 3 1.5-1.9 3.4-3 5.4-3 3.4 0 5.4 3.4 3.9 6.5C19 15.4 12 20 12 20z"/>',
    listen:'<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="14" width="4" height="7" rx="2"/><rect x="17" y="14" width="4" height="7" rx="2"/>',
    call:'<path d="M5 4h4l1.5 4.5L8 10a12 12 0 0 0 6 6l1.5-2.5L20 15v4a2 2 0 0 1-2.2 2A17 17 0 0 1 3 6.2 2 2 0 0 1 5 4z"/>',
    memory:'<path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1z"/>',
    look:'<path d="M8 4L3 8l3 3 2-1v10h8V10l2 1 3-3-5-4a4 4 0 0 1-8 0z"/>',
    voice:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
    sleep:'<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z"/>',
    gacha:'<circle cx="12" cy="10" r="7"/><path d="M5.2 10h13.6M9 21h6M12 17v4"/>',
    persona:'<circle cx="12" cy="8" r="3.6"/><path d="M5 20c1.2-3.4 3.8-5 7-5s5.8 1.6 7 5"/>',
    settings:'<path d="M4 7h10M18 7h2M4 12h4M12 12h8M4 17h12M20 17h0"/><circle cx="16" cy="7" r="2.2"/><circle cx="10" cy="12" r="2.2"/><circle cx="18" cy="17" r="2.2"/>',
    music:'<path d="M9 18V6l10-2v11"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="15" r="2.5"/>',
    play:'<path d="M8 5v14l11-7z"/>',pause:'<path d="M8 5v14M16 5v14"/>'};
  function v23Current(){return V23_CHARS.find(c=>c.id===v23Char)||V23_CHARS[0];}
  function v23Greeting(){
    const name=Store.profile().names?.[v23Current().daily]||profile().name||'';
    const h=new Date().getHours();
    const when=h<5?'夜深了':h<11?'早上好':h<14?'中午好':h<18?'下午好':h<23?'晚上好':'夜深了';
    return when;
  }
  function renderV23Home(){
    const home=$('screen-home');if(!home||!$('v23-sprite'))return;
    const c=v23Current();home.dataset.v23Char=c.id;
    // build67: home follows the wardrobe outfit (eb_look_v1), per character.
    // New-Year outfit never shows on home: ignore eb_ny_outfit_v1 here and
    // show the underlying daily outfit instead.
    // build75: 换装页存的是 canonical companion.eb_look_v1（adapter 映射），
    // 主页旧读法先读 raw eb_look_v1，旧缓存会盖住新服装。canonical 优先、逐人合并。
    let look={};
    try{look=JSON.parse(localStorage.getItem('eb_look_v1')||'{}')||{};}catch(e){}
    try{const rootData=JSON.parse(localStorage.getItem('emptybox.daily.v3')||'{}');
      const fresh=(rootData.companion&&rootData.companion.eb_look_v1)||{};
      for(const k of Object.keys(fresh))if(fresh[k])look[k]=fresh[k];}catch(e){}
    const outfit=(look[c.id]&&look[c.id].outfit)||'';
    const hi={load:{casual:'load_home1/neutral',plaid:'load_home2/neutral',school:'load/normal'},
      zj:{sleep:'zuo_home/neutral',school:'zuo/xf_normal',casual:'zuo_side/neutral'},
      lc:{home:'lin_home/neutral',school:'lin/normal',shirt:'lin_side2/neutral'}}[c.id]||{};
    const daily='assets/chars/'+({load:'load_home1',zj:'zuo_home',lc:'lin_home'}[c.id])+'/neutral.webp';
    const src=hi[outfit]?'assets/chars/'+hi[outfit]+'.webp':(outfit?'Companion/outfits/'+c.id+'/'+outfit+'/normal.webp':daily);
    const sprite=$('v23-sprite');
    sprite.onerror=()=>{sprite.onerror=null;if(sprite.getAttribute('src')!==daily)sprite.src=daily;};
    if(sprite.getAttribute('src')!==src){sprite.src=src;sprite.classList.remove('v23-swap');void sprite.offsetWidth;sprite.classList.add('v23-swap');}
    sprite.alt=''; // decorative home stage (aria-hidden); a named alt duplicates the scene/chat sprite labels
    $('v23-name').textContent=c.name;$('v23-line').textContent=c.line;if(window.NaturalLip&&home.classList.contains('active'))NaturalLip.pulse(sprite,Math.max(900,c.line.length*175),{text:c.line});const mt=$('v23-meta-text');if(mt)mt.textContent=c.meta||c.name;const wm=$('v23-watermark');if(wm)wm.textContent=c.name.toUpperCase();
    $('v23-greeting').textContent=v23Greeting();
    const who=$('v23-drawer-who');if(who)who.textContent=c.name;
    let unread={};try{unread=JSON.parse(localStorage.getItem('eb_unread_v1')||'{}')||{};if(!Object.keys(unread).length){const rd=JSON.parse(localStorage.getItem('emptybox.daily.v3')||'{}');unread=(rd.companion&&rd.companion.eb_unread_v1)||unread;}}catch(e){}
    const pill=$('v39-unread');if(pill){const n=Number(unread[c.id])||0;pill.hidden=!n;pill.textContent=n?n+' 条未读':'';}
    const wrap=$('v23-avatars');wrap.replaceChildren();
    for(const item of V23_CHARS){
      const b=document.createElement('button');b.type='button';b.className='v23-avatar v23-press';
      b.setAttribute('aria-label','切换到'+item.name);b.setAttribute('aria-pressed',String(item.id===v23Char));
      const img=document.createElement('img');img.alt='';img.loading='lazy';img.decoding='async';
      img.src=profile().charAvatars?.[item.id]||'assets/avatars/'+item.id+'.webp';
      img.onerror=()=>{img.onerror=null;img.src='Companion/sprites/'+item.id+'_normal.webp';};
      b.appendChild(img);const un=Number(unread[item.id])||0;if(un){const bd=document.createElement('span');bd.className='v39-badge';bd.textContent=String(un);b.appendChild(bd);}
      const lab=document.createElement('span');lab.className='v23-avatar-name';lab.textContent=item.name;b.appendChild(lab);b.onclick=()=>{v23Char=item.id;renderV23Home();};
      wrap.appendChild(b);
    }
    const hint=document.createElement('span');hint.className='v39-swipe-hint';
    hint.innerHTML=v23Icon(V23_ICONS.group)+'<span>左右滑换人</span>';wrap.appendChild(hint);
    renderBgm();
  }
  // Generation counters cancel stale close timers/rAFs when a panel is
  // reopened within the 380ms close window; otherwise the old timer can set
  // hidden=true after reopening, leaving an open-but-invisible drawer.
  let drawerGen=0,bgmGen=0,drawerHideTimer=null,bgmHideTimer=null;
  function openDrawer(open){
    const drawer=$('v23-drawer'),scrim=$('v23-scrim');if(!drawer)return;
    const gen=++drawerGen;clearTimeout(drawerHideTimer);
    if(open){drawer.hidden=false;requestAnimationFrame(()=>{if(gen!==drawerGen)return;drawer.hidden=false;drawer.classList.add('open');scrim.classList.add('open');});}
    else{drawer.classList.remove('open');scrim.classList.remove('open');drawerHideTimer=setTimeout(()=>{if(gen===drawerGen&&!drawer.classList.contains('open'))drawer.hidden=true;},380);}
  }
  function openBgm(open){
    const panel=$('v23-bgm-panel'),scrim=$('v23-scrim');if(!panel)return;
    const gen=++bgmGen;clearTimeout(bgmHideTimer);
    if(open){renderBgm();panel.hidden=false;requestAnimationFrame(()=>{if(gen!==bgmGen)return;panel.hidden=false;panel.classList.add('open');scrim.classList.add('open');});}
    else{panel.classList.remove('open');if(!$('v23-drawer')?.classList.contains('open'))scrim.classList.remove('open');
      bgmHideTimer=setTimeout(()=>{if(gen===bgmGen&&!panel.classList.contains('open'))panel.hidden=true;},380);}
  }
  function bgmProfile(){return profile();}
  function saveBgm(patch){Store.saveSettings({companionProfile:{...profile(),...patch}});save();}
  const bgmEq=()=>'<span class="v36-bgm-eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span>';
  function renderBgm(){
    const p=bgmProfile(),track=BGM_TRACKS.find(t=>t[0]===p.bgm);
    const label=track?(bgmPlaying?'正在播放：':'已暂停：')+track[1]:'未选择';
    if($('v23-bgm-title'))$('v23-bgm-title').textContent=track?track[1]:'背景音乐';
    if($('v23-bgm-state'))$('v23-bgm-state').textContent=track?(bgmPlaying?'播放中':'已暂停'):'未选择';
    $('v23-bgm-quick')?.classList.toggle('playing',!!track&&bgmPlaying);
    $('v23-bgm-panel')?.classList.toggle('playing',!!track&&bgmPlaying);
    if($('v23-bgm-now'))$('v23-bgm-now').textContent=track?track[1]:'未选择';
    if($('v36-bgm-head-sub'))$('v36-bgm-head-sub').textContent=track?(bgmPlaying?'正在播放':'已暂停')+' · 共 30 首原版':'共 30 首原版 · 点一首开始播放';
    if($('bgm-settings-now'))$('bgm-settings-now').textContent=label+' · 首页、私聊与设置共用同一选择';
    const volume=Number(p.bgmVolume??0.35),pct=Math.round(volume*100)+'%';
    if($('v23-bgm-volume'))$('v23-bgm-volume').value=String(volume);
    if($('v36-bgm-vol-val'))$('v36-bgm-vol-val').textContent=pct;
    if($('v36-bgm-volume'))$('v36-bgm-volume').value=String(volume);
    if($('v36-bgm-set-vol-val'))$('v36-bgm-set-vol-val').textContent=pct;
    if($('v36-bgm-play'))$('v36-bgm-play').textContent=track?(bgmPlaying?'暂停':'播放'):'选曲';
    if($('v23-bgm-toggle'))$('v23-bgm-toggle').innerHTML=v23Icon(bgmPlaying?V23_ICONS.pause:V23_ICONS.play);
    const list=$('v23-bgm-list');if(!list)return;list.replaceChildren();
    BGM_TRACKS.forEach(([id,name],i)=>{
      const b=document.createElement('button');b.type='button';
      const current=p.bgm===id;
      b.className='v23-bgm-item v23-press'+(current?' active':'')+(current&&bgmPlaying?' playing':'');
      b.innerHTML='<span class="v36-bgm-num">'+String(i+1).padStart(2,'0')+'</span><span class="v36-bgm-tname"></span>'+bgmEq()+'<span class="v36-bgm-tag">当前</span><span class="v36-bgm-tplay">'+v23Icon(V23_ICONS.play)+'</span>';
      b.querySelector('.v36-bgm-tname').textContent=name;
      b.setAttribute('aria-pressed',String(current));
      b.setAttribute('aria-label',(i+1)+'. '+name+(current?(bgmPlaying?'，正在播放':'，当前已暂停'):''));
      b.onclick=()=>playBgm(id);list.appendChild(b);
    });
  }
  async function playBgm(id){
    const volume=Number(bgmProfile().bgmVolume??0.35);
    saveBgm({bgm:id});
    try{await request('bgm.play',{file:id+'.mp3',volume,loop:true});bgmPlaying=true;}
    catch(e){bgmPlaying=false;safeToast(e.message||'背景音乐播放失败');}
    renderBgm();
  }
  async function toggleBgm(){
    const p=bgmProfile();
    if(!p.bgm){await playBgm(BGM_TRACKS[0][0]);return;}
    try{
      if(bgmPlaying){await request('bgm.command',{command:'pause'});bgmPlaying=false;}
      else{await request('bgm.play',{file:p.bgm+'.mp3',volume:Number(p.bgmVolume??0.35),loop:true});bgmPlaying=true;}
    }catch(e){safeToast(e.message||'背景音乐播放失败');}
    renderBgm();
  }
  function buildV23(){
    if(!$('v23-grid'))return;
    (function(){ /* build36: BGM橙色sheet结构(黑胶头+now卡,控件原地搬移保id) */
      const panel=$('v23-bgm-panel');if(!panel||panel.querySelector('.v36-bgm-disc'))return;
      const head=panel.querySelector('.v23-bgm-head'),heading=$('v23-bgm-heading');
      const disc=document.createElement('span');disc.className='v36-bgm-disc';disc.setAttribute('aria-hidden','true');
      disc.innerHTML=v23Icon(V23_ICONS.music);head.prepend(disc);
      const headCopy=document.createElement('div');headCopy.className='v36-bgm-head-t';
      heading.after(headCopy);headCopy.appendChild(heading);
      const headSub=document.createElement('small');headSub.id='v36-bgm-head-sub';
      headSub.textContent='共 30 首原版 · 点一首开始播放';headCopy.appendChild(headSub);
      const nowCard=document.createElement('div');nowCard.className='v36-bgm-now-card';
      nowCard.innerHTML=bgmEq()+'<span class="v36-bgm-now-copy"></span>';
      const nowCopy=nowCard.querySelector('.v36-bgm-now-copy');
      nowCopy.appendChild($('v23-bgm-now'));
      const nowSub=document.createElement('small');nowSub.className='v36-bgm-now-sub';
      nowSub.textContent='首页、私聊与设置共用同一选择';nowCopy.appendChild(nowSub);
      nowCard.appendChild($('v23-bgm-toggle'));
      $('v23-bgm-list').before(nowCard);
      const volLabel=$('v23-bgm-volume')?.closest('label');
      if(volLabel&&!$('v36-bgm-vol-val')){const val=document.createElement('b');
        val.className='v36-bgm-vol-val';val.id='v36-bgm-vol-val';volLabel.appendChild(val);}
    })();
    const actions=[
      ['chat','私聊',()=>openRoute('chat-'+v23Char)],
      ['group','群聊',()=>openRoute('group')],
      ['shura','修罗场',()=>document.getElementById('three-person-portrait-entry')?.click()],
      ['date','约会地点',()=>openRoute('date-'+v23Char)],
      ['listen','听歌',()=>openRoute('listen')],
      ['call','电话',()=>openRoute('call-'+v23Char)],
      ['memory','记忆',()=>openRoute('memory-'+v23Char)],
      ['look','换装',()=>openRoute('look-'+v23Char)],
      ['voice','倾听',()=>openRoute('voice-'+v23Char)],
      ['sleep','睡眠',()=>openRoute('sleep')],
      ['gacha','扭蛋抽卡',()=>{if(window.EB56Gacha)window.EB56Gacha.open();else document.getElementById('eb56-entry')?.click();}],
      ['persona','人设广场',()=>window.PersonaSquare?.open()],
      ['settings','设置',()=>$('btn-settings')?.click()]];
    const grid=$('v23-grid');
    for(const [icon,label,run] of actions){
      const b=document.createElement('button');b.type='button';b.className='v23-press';b.dataset.route=icon;
      b.innerHTML='<span class="v23-tile">'+v23Icon(V23_ICONS[icon])+'</span><span></span>';
      b.lastChild.textContent=label;
      b.onclick=()=>{openDrawer(false);run();};grid.appendChild(b);
    }
    $('v23-chat').onclick=()=>openRoute('chat-'+v23Char);
    $('v23-call').onclick=()=>openRoute('call-'+v23Char);
    $('v23-date').onclick=()=>openRoute('date-'+v23Char);
    $('v23-shura').onclick=()=>document.getElementById('three-person-portrait-entry')?.click();
    document.querySelectorAll('[data-v23-route]').forEach(b=>b.onclick=()=>openRoute(b.dataset.v23Route));
    const goSettings=()=>$('btn-settings')?.click();
    $('v23-home-settings').onclick=goSettings;$('v23-dock-settings').onclick=goSettings;
    $('v23-dock-home').onclick=()=>{openDrawer(false);openBgm(false);window.scrollTo(0,0);};
    $('v23-dock-all').onclick=()=>openDrawer(true);
    $('v23-scrim').onclick=()=>{openDrawer(false);openBgm(false);};
    $('v23-bgm-quick').onclick=()=>openBgm(true);
    $('v23-bgm-close').onclick=()=>openBgm(false);
    $('v23-bgm-toggle').onclick=toggleBgm;
    $('v23-bgm-clear').onclick=async()=>{saveBgm({bgm:''});bgmPlaying=false;
      try{await request('bgm.command',{command:'pause'});}catch(e){}renderBgm();};
    $('v23-bgm-volume').addEventListener('input',e=>{
      const volume=Math.max(0,Math.min(1,Number(e.target.value)||0));saveBgm({bgmVolume:volume});
      request('bgm.command',{command:'volume',volume}).catch(()=>{});});
    const openSettingsBgm=()=>openBgm(true);
    if($('btn-bgm-open'))$('btn-bgm-open').onclick=openSettingsBgm;
    if($('btn-perm-mic'))$('btn-perm-mic').onclick=async()=>{
      const st=$('perm-mic-status');
      try{await request('record.start');await request('record.cancel');if(st)st.textContent='麦克风可用';}
      catch(e){if(st)st.textContent=e.message||'麦克风不可用，请在系统设置中允许';}};
    if($('btn-perm-photo'))$('btn-perm-photo').onclick=()=>{
      const st=$('btn-perm-photo');st.textContent='已说明';
      safeToast('发图片、换头像时系统会弹出照片选择器，无需预先授权');};
    request('notifications.status').then(allowed=>{
      const st=$('perm-notif-status');if(st)st.textContent=allowed?'通知已开启':'通知未开启，主动消息与来电提醒可能收不到';
      const b=$('btn-perm-notif');if(b&&allowed){b.textContent='已开启';b.disabled=true;}
    }).catch(()=>{});
    let touchX=null,touchY=null;
    const home=$('screen-home');
    home.addEventListener('touchstart',e=>{touchX=e.touches[0].clientX;touchY=e.touches[0].clientY;},{passive:true});
    home.addEventListener('touchend',e=>{
      if(touchX==null)return;const dx=e.changedTouches[0].clientX-touchX,dy=e.changedTouches[0].clientY-touchY;
      touchX=touchY=null;
      if(Math.abs(dx)>56&&Math.abs(dx)>Math.abs(dy)*1.4){
        const i=V23_CHARS.findIndex(c=>c.id===v23Char);
        v23Char=V23_CHARS[(i+(dx<0?1:V23_CHARS.length-1))%V23_CHARS.length].id;renderV23Home();
      }else if(dy<-72&&Math.abs(dy)>Math.abs(dx)*1.4&&!$('v23-drawer').classList.contains('open'))openDrawer(true);
    },{passive:true});
    document.addEventListener('keydown',e=>{if(e.key==='Escape'){openDrawer(false);openBgm(false);}});
    new MutationObserver(()=>{if(home.classList.contains('active'))renderV23Home();})
      .observe(home,{attributes:true,attributeFilter:['class']});
    // build75: 从换装/私聊子页回来主页不重载，回来时重读服装跟随（三人）；
    // 元旦装仍不上主页，renderV23Home 只读日常 eb_look_v1。
    const refreshHomeOutfit=()=>{if(home.classList.contains('active'))renderV23Home();};
    window.addEventListener('pageshow',refreshHomeOutfit);
    window.addEventListener('focus',refreshHomeOutfit);
    window.addEventListener('storage',refreshHomeOutfit);
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshHomeOutfit();});
    window.HomeCardVideos?.setCovered(true);
    renderV23Home();
  }


  /* ===== build36 A组: 设置46行同构(预览#page-settings) =====
     真实控件原地变行:不重建节点,id/事件/值全部保留;无真实功能的预览行
     (锁机/锁定时长/后台高频/电池/悬浮窗/无障碍/使用情况访问等)不造假。 */
  const V36_ICONS={
    user:'<circle cx="12" cy="8" r="3.6"/><path d="M5 20c1.2-3.4 3.8-5 7-5s5.8 1.6 7 5"/>',
    edit:'<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/>',
    cake:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    img:'<rect x="3" y="5" width="18" height="14" rx="3"/><circle cx="9" cy="10" r="1.8"/><path d="M3 17l5-4 4 3 3-2 6 4"/>',
    back:'<path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>',
    book:'<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V4a1 1 0 0 0-1-1H6.5A2.5 2.5 0 0 0 4 5.5v14z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/>',
    food:'<path d="M7 3v7M4.5 3v4a2.5 2.5 0 0 0 5 0V3M7 10v11M17 3c-1.8 1.6-2.5 4.4-2.5 7 0 2 1 3 2.5 3v8"/>',
    fruit:'<path d="M12 8c1-2.4 3-3.8 5.5-4-.2 2.6-1.8 4.4-4.4 4.8"/><path d="M12 8c-1.4-1-3.6-1.2-5.2.2C4.6 10.2 5 14.6 7 17.8c1.2 1.9 2.7 3.2 5 3.2s3.8-1.3 5-3.2c2-3.2 2.4-7.6.2-9.6C15.6 6.8 13.4 7 12 8z"/>',
    paw:'<circle cx="6" cy="10" r="1.8"/><circle cx="10.5" cy="6.5" r="1.9"/><circle cx="15.5" cy="6.5" r="1.9"/><circle cx="19.5" cy="10.5" r="1.7"/><path d="M12.5 12.5c3 0 5.5 2.3 5.5 4.8 0 1.9-1.5 3.2-3.4 3.2-1.2 0-1.7-.4-2.6-.4s-1.4.4-2.6.4c-1.9 0-3.4-1.3-3.4-3.2 0-2.5 2.5-4.8 5.5-4.8z"/>',
    run:'<circle cx="14.5" cy="4.5" r="1.9"/><path d="M12.5 8 9 11l2.5 3L10 20M9 11l-3.5 1.5M12.5 8l3 2.5L19 12M11.5 14l3.5 2 1 4.5"/>',
    sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M5 5l1.8 1.8M17.2 17.2 19 19M19 5l-1.8 1.8M6.8 17.2 5 19"/>',
    cloud:'<path d="M7 18a4.5 4.5 0 1 1 .6-8.95A5.5 5.5 0 0 1 18.3 11 3.8 3.8 0 0 1 17.5 18H7z"/>',
    star:'<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.5 9.7l5.9-.9L12 3.5z"/>',
    key:'<circle cx="8" cy="15" r="4.5"/><path d="M11.5 11.5 20 3M16 7l3 3"/>',
    globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    chip:'<rect x="7" y="7" width="10" height="10" rx="2"/><path d="M10 7V4M14 7V4M10 20v-3M14 20v-3M7 10H4M7 14H4M20 10h-3M20 14h-3"/>',
    signal:'<path d="M4 20v-6M9 20V10M14 20V6M19 20V3"/>',
    mail:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m3.5 7 8.5 6 8.5-6"/>',
    heart:'<path d="M12 20s-7-4.6-9.3-9C1.2 7.9 3.2 4.5 6.6 4.5c2 0 3.9 1.1 5.4 3 1.5-1.9 3.4-3 5.4-3 3.4 0 5.4 3.4 3.9 6.5C19 15.4 12 20 12 20z"/>',
    expand:'<path d="M8 3H3v5M16 3h5v5M8 21H3v-5M16 21h5v-5"/>',
    phone:'<path d="M5 4h4l1.5 4.5L8 10a12 12 0 0 0 6 6l1.5-2.5L20 15v4a2 2 0 0 1-2.2 2A17 17 0 0 1 3 6.2 2 2 0 0 1 5 4z"/>',
    moon:'<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z"/>',
    music:'<path d="M9 18V6l10-2v11"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="15" r="2.5"/>',
    vol:'<path d="M4 10v4h3l5 4V6l-5 4H4z"/><path d="M15.5 9.5a4 4 0 0 1 0 5M18 7a7.5 7.5 0 0 1 0 10"/>',
    mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
    bell:'<path d="M18 9a6 6 0 1 0-12 0c0 6-2 7-2 7h16s-2-1-2-7"/><path d="M10 20a2.2 2.2 0 0 0 4 0"/>',
    clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
    trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/>',
    data:'<ellipse cx="12" cy="5.5" rx="8" ry="3"/><path d="M4 5.5v13c0 1.7 3.6 3 8 3s8-1.3 8-3v-13M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
    eye:'<path d="M2.5 12S6 5 12 5s9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7z"/><circle cx="12" cy="12" r="3"/>',
    text:'<path d="M5 6V4h14v2M12 4v16M9 20h6"/>'};
  /* [标题,副标题,渐变,图标] 按真实控件 id 对齐预览行 */
  const V36_META={
    'profile-name-load':['Load 对你的称呼','他这样称呼你','#7b5cff,#a04dff','user'],
    'profile-name-zuo':['左见 对你的称呼','他这样称呼你','#e5484d,#ff7a59','user'],
    'profile-name-lin':['林创 对你的称呼','他这样称呼你','#5aa9e6,#2f6fd0','user'],
    'profile-birthday':['生日','他会记得这一天 · MM-DD','#e5484d,#ff7a59','cake'],
    'profile-avatar-preview':['换头像','你的头像 · 点按更换','#9d4edd,#7b5cff','img'],
    'profile-favorite-book':['喜欢的书','他会聊你看的书','#9d4edd,#7b5cff','book'],
    'profile-favorite-food':['喜欢的食物','约会点餐避开不吃的','#9d4edd,#7b5cff','food'],
    'profile-favorite-fruit':['喜欢的水果','他会记得买给你','#9d4edd,#7b5cff','fruit'],
    'profile-favorite-animal':['喜欢的动物','聊天话题之一','#9d4edd,#7b5cff','paw'],
    'profile-favorite-sport':['喜欢的运动','他陪你动起来','#9d4edd,#7b5cff','run'],
    'profile-favorite-weather':['喜欢的天气','出门前他会提醒','#9d4edd,#7b5cff','sun'],
    'profile-favorite-hobby':['无聊时做什么','他主动找你的由头','#9d4edd,#7b5cff','cloud'],
    'profile-favorite-wish':['愿望','他悄悄记在心里','#9d4edd,#7b5cff','star'],
    'profile-avatar-load-preview':['Load 头像','点按更换角色头像','#7b5cff,#a04dff','img'],
    'profile-avatar-zj-preview':['左见 头像','点按更换角色头像','#e5484d,#ff7a59','img'],
    'profile-avatar-lc-preview':['林创 头像','点按更换角色头像','#5aa9e6,#2f6fd0','img'],
    'unified-chat-bg':['聊天背景','选一张图当聊天背景 / 恢复默认','#5aa9e6,#2f6fd0','img'],
    'set-key':['聊天 API Key','聊天专用 · 只存本机','#5aa9e6,#2f6fd0','key'],
    'set-base':['聊天 Base URL','中转站地址 · 只存本机','#2fbf71,#1e9e57','globe'],
    'set-model':['聊天模型','自动识别后选择，或手动填写','#7b5cff,#a04dff','chip'],
    'fetch-models':['获取可用模型','从接口读取模型列表后选择','#7b5cff,#38b6d8','chip'],
    'btn-test':['测试连接','点按验证 Key 与模型可用','#f5a623,#e5484d','signal'],
    'btn-proactive':['允许主动发消息','他会先来找你 · 约每 3 小时一次','#9d4edd,#7b5cff','mail'],
    'profile-jealousy':['Load 会吃醋','聊太久他会闯入修罗场','#e5484d,#ff7a59','heart'],
    'profile-spriteFull':['立绘全屏','私聊里立绘全屏显示','#7b5cff,#a04dff','expand'],
    'profile-background':['后台主动消息','App 在后台也能收到 · 由 iOS 调度','#5aa9e6,#2f6fd0','mail'],
    'profile-proactiveCalls':['主动打电话','他会主动打来电话','#2fbf71,#1e9e57','phone'],
    'profile-sleepReminder':['23 点提醒睡觉','到点轻声提醒你休息','#3a3752,#5b5680','moon'],
    'btn-bgm-open':['原版背景音乐','共 30 首可选 · 点这里选一首','#f5a623,#e5484d','music'],
    'v36-bgm-volume':['背景音乐音量','首页、私聊与设置共用','#f5a623,#9d4edd','vol'],
    'v36-bgm-play':['播放状态','','#f5a623,#ff7a59','music'],
    'set-voice':['日语配音','他的语音用日语说','#e5484d,#ff7a59','globe'],
    'set-minimax':['MiniMax Key','每位角色一个音色 · 只存本机','#e5484d,#ff7a59','mic'],
    'btn-test-voice':['试听日语配音','点按试听当前音色','#9d4edd,#7b5cff','vol'],
    'set-voice-region':['MiniMax 服务区域','中国大陆 / 国际接口','#5aa9e6,#2f6fd0','globe'],
    'set-voice-character':['试听角色','选择要试听的音色','#ff5c8a,#c86bff','user'],
    'btn-perm-notif':['通知','','#e5484d,#ff7a59','bell'],
    'btn-perm-mic':['麦克风','','#9d4edd,#7b5cff','mic'],
    'btn-perm-photo':['照片','','#5aa9e6,#2f6fd0','img'],
    'btn-perm-usage':['使用时长','','#3a3752,#5b5680','clock'],
    'btn-cg-gallery':['打开 CG 图鉴','看看 App 里打包了哪些 CG','#38b6d8,#7b5cff','img'],
    'cg-char':['自定义 CG','选角色后添加图片 · 只存在本机','#38b6d8,#9d4edd','img'],
    'btn-mem-toggle':['记忆开关','自动记忆 / Load 可见聊天','#7b5cff,#a04dff','chip'],
    'btn-loadsees':['Load 可见聊天','Load 能否看见其他聊天','#7b5cff,#38b6d8','eye'],
    'retry-local-save':['本机存档','立即保存 / 导出存档备份','#2fbf71,#22b8a8','data'],
    'btn-clear':['数据操作','清空全部对话 / 诊断 / 重置全部数据','#e5484d,#7b5cff','trash'],
    'ui-appearance':['外观','深色 / 浅色 / 跟随系统','#a04dff,#ff5c8a','sun'],
    'ui-text-size':['文字大小','同时跟随 iPhone 的文字大小设置','#7b5cff,#38b6d8','text'],
    'ui-home-videos':['首页人物视频','保留原偏好 · 卡片视频不自动播放','#38b6d8,#7b5cff','img']};
  function v36Sic(grad,icon){
    const ic=document.createElement('span');ic.className='v36-sic';
    ic.style.background='linear-gradient(135deg,'+grad+')';ic.setAttribute('aria-hidden','true');
    ic.innerHTML='<svg class="v23-icon" viewBox="0 0 24 24" aria-hidden="true">'+(V36_ICONS[icon]||V36_ICONS.user)+'</svg>';
    return ic;
  }
  function v36Copy(title,sub){
    const copy=document.createElement('span');copy.className='v36-copy';
    const b=document.createElement('b');b.textContent=title;copy.appendChild(b);
    if(sub){const small=document.createElement('small');small.textContent=sub;copy.appendChild(small);}
    return copy;
  }
  function updatePersonaEntry(){
    const lib=window.PersonaLibrary;if(!lib)return;
    const n=['load','zuo','lin'].filter(cid=>lib.current(cid)).length;
    if($('v36-persona-sub'))$('v36-persona-sub').textContent='已自定义 '+n+'/3 · 点开逛广场 / 编辑人设';
    if($('v36-persona-val'))$('v36-persona-val').textContent=n+'/3';
    if($('v36-persona-sub-2'))$('v36-persona-sub-2').textContent='已自定义 '+n+'/3 · 独立于长期记忆，分别管理三个角色的人设';
    if($('v36-persona-val-2'))$('v36-persona-val-2').textContent=n+'/3';
  }
  function decorateSettings(){
    const body=$('unified-settings-body');if(!body||body.dataset.v36)return;body.dataset.v36='1';
    const groupOf=id=>$(id)?.closest('.group');
    /* --- 分组拆分/合并(节点搬移,控件与事件不变) --- */
    const personal=$('personal-settings');
    const favoritesGroup=document.createElement('section');favoritesGroup.className='group';favoritesGroup.id='favorites-settings';
    favoritesGroup.innerHTML='<h3>你的喜好 · 逐项填写</h3>';
    const avatarsGroup=document.createElement('section');avatarsGroup.className='group';avatarsGroup.id='avatars-settings';
    avatarsGroup.innerHTML='<h3>角色头像 · 聊天背景</h3>';
    if(personal){
      const details=personal.querySelector('details');
      if(details){
        details.querySelectorAll('.avatar-editor').forEach(el=>avatarsGroup.appendChild(el));
        details.querySelectorAll('label').forEach(el=>favoritesGroup.appendChild(el));
        details.remove();
      }
      const bgRow=$('unified-chat-bg')?.closest('.row');if(bgRow)avatarsGroup.appendChild(bgRow);
    }
    const behavior=$('behavior-settings'),proactiveBtn=$('btn-proactive');
    if(behavior&&proactiveBtn){
      const oldGroup=proactiveBtn.closest('.group');
      behavior.querySelector('h3')?.after(proactiveBtn);
      const hint=oldGroup?.querySelector('.hint');if(hint)proactiveBtn.after(hint);
      if(oldGroup&&oldGroup!==behavior)oldGroup.remove();
    }
    const cgGroup=groupOf('cg-char'),galleryBtn=$('btn-cg-gallery');
    if(cgGroup&&galleryBtn){
      const oldGroup=galleryBtn.closest('.group');
      cgGroup.querySelector('h3')?.after(galleryBtn);
      const hint=oldGroup?.querySelector('.hint');if(hint)galleryBtn.after(hint);
      if(oldGroup&&oldGroup!==cgGroup)oldGroup.remove();
    }
    /* --- BGM设置卡补齐预览三行:选曲(原按钮)/音量/状态(新控件接原有BGM状态) --- */
    const bgmGroup=$('bgm-settings-group');
    if(bgmGroup&&!$('v36-bgm-volume')){
      const volRow=document.createElement('div');volRow.className='v36-row';
      volRow.append(v36Sic('#f5a623,#9d4edd','vol'),v36Copy('背景音乐音量','首页、私聊与设置共用'));
      const vol=document.createElement('input');vol.type='range';vol.id='v36-bgm-volume';
      vol.min='0';vol.max='1';vol.step='0.01';vol.setAttribute('aria-label','背景音乐音量');
      vol.value=String(profile().bgmVolume??0.35);
      const volVal=document.createElement('b');volVal.className='v36-bgm-vol-val';volVal.id='v36-bgm-set-vol-val';
      volRow.append(vol,volVal);bgmGroup.appendChild(volRow);
      vol.addEventListener('input',()=>{
        const volume=Math.max(0,Math.min(1,Number(vol.value)||0));saveBgm({bgmVolume:volume});
        request('bgm.command',{command:'volume',volume}).catch(()=>{});renderBgm();
      });
      const stateRow=document.createElement('div');stateRow.className='v36-row';
      const stateCopy=v36Copy('播放状态','');
      const now=$('bgm-settings-now');if(now)stateCopy.appendChild(now);
      const playBtn=document.createElement('button');playBtn.type='button';playBtn.className='btn';
      playBtn.id='v36-bgm-play';playBtn.textContent='选曲';
      playBtn.onclick=()=>{if(profile().bgm)toggleBgm();else openBgm(true);};
      stateRow.append(v36Sic('#f5a623,#ff7a59','music'),stateCopy,playBtn);
      bgmGroup.appendChild(stateRow);
    }
    /* --- 组顺序对齐预览 + 组标移到卡外 --- */
    const voiceGroup=$('voice-settings-group');
    const appearanceGroup=groupOf('ui-appearance');
    const ordered=[$('persona-settings-entry'),personal,favoritesGroup,avatarsGroup,
      groupOf('set-base'),behavior,bgmGroup,voiceGroup,$('permissions-group'),
      cgGroup,groupOf('btn-mem-toggle'),$('local-save-settings'),appearanceGroup,
      groupOf('btn-clear'),body.querySelector('.group.about')].filter(Boolean);
    const labels=new Map([[personal,'你的资料'],[behavior,'主动联系 · 陪伴开关'],
      [bgmGroup,'背景音乐 · 30 首可选'],[voiceGroup,'配音'],[cgGroup,'CG 图鉴 · 自定义 CG'],
      [groupOf('set-base'),'聊天 AI 模型'],[$('permissions-group'),'系统权限 · 后台']]);
    const saveBar=body.querySelector('.settings-save');
    for(const group of ordered)body.appendChild(group);
    body.querySelectorAll(':scope>.group').forEach(group=>{
      if(group.parentElement?.classList.contains('v36-set-group'))return;
      const wrap=document.createElement('div');wrap.className='v36-set-group';
      const glabel=document.createElement('div');glabel.className='v36-glabel';
      const h3=group.querySelector(':scope>h3');
      glabel.textContent=labels.get(group)||h3?.textContent.trim()||'';
      if(h3)h3.remove();
      group.classList.add('v36-set-card');
      group.before(wrap);wrap.append(glabel,group);
    });
    if(saveBar){saveBar.classList.add('v36-save-bar');body.appendChild(saveBar);}
    /* --- 每行同构:36px图标+标题副标题+右控件 --- */
    const candidates=[...body.querySelectorAll(
      '.group label:not(.btn),.group .avatar-editor,.group .v23-perm-row,.group .row,.group>button')];
    const modelsDiv=$('fetch-models')?.parentElement;
    if(modelsDiv)candidates.push(modelsDiv);
    const chosen=candidates.filter(el=>
      !el.classList.contains('v36-row')&&!el.closest('.mem-list,#cg-list,.about-card')&&
      !candidates.some(other=>other!==el&&other.contains(el)));
    for(const el of chosen){
      const control=[el,...el.querySelectorAll('[id]')].find(node=>V36_META[node.id]);
      const meta=control?V36_META[control.id]:null;
      const fallback=[...el.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent.trim()).join('')
        ||el.querySelector(':scope>span')?.textContent.trim()||'设置';
      const [title,sub,grad,icon]=meta||[fallback,'','#7b5cff,#a04dff','user'];
      el.classList.add('v36-row');
      if(el.classList.contains('v23-perm-row')){
        const svg=el.querySelector(':scope>svg');
        if(svg){const sic=v36Sic(grad,icon);svg.replaceWith(sic);}
        continue;
      }
      if(el.classList.contains('avatar-editor')){
        const img=el.querySelector('img');if(img){img.classList.add('v36-row-avatar');img.after(v36Copy(title,sub));}
        else el.prepend(v36Sic(grad,icon),v36Copy(title,sub));
        continue;
      }
      [...el.childNodes].filter(n=>n.nodeType===3).forEach(n=>n.remove());
      if(el.classList.contains('toggle-row'))el.querySelector(':scope>span')?.remove();
      const innerLabel=el.querySelector(':scope>label');
      if(innerLabel&&el===modelsDiv){[...innerLabel.childNodes].filter(n=>n.nodeType===3).forEach(n=>n.remove());}
      el.prepend(v36Sic(grad,icon),v36Copy(title,sub));
      if(el.querySelector(':scope>select')||['btn-bgm-open','btn-cg-gallery'].includes(control?.id)){
        const chev=document.createElement('span');chev.className='v36-chev';chev.textContent='›';
        chev.setAttribute('aria-hidden','true');el.appendChild(chev);
      }
    }
    /* --- 关于卡:56px图标+信息行+红色notice(原文保留) --- */
    const aboutCard=body.querySelector('.about-card');
    if(aboutCard&&!aboutCard.querySelector('.v36-about-head')){
      const titleEl=aboutCard.querySelector('.about-title');
      const badge=aboutCard.querySelector('.about-badge');
      const author=$('about-author');
      const origin=[...aboutCard.querySelectorAll('p.hint')].find(p=>p!==author);
      const head=document.createElement('div');head.className='v36-about-head';
      const iconWrap=document.createElement('span');iconWrap.className='v36-about-icon';
      const iconImg=document.createElement('img');iconImg.src='icons/icon-192.png';iconImg.alt='空盒子.伴侣 图标';
      iconImg.loading='lazy';iconImg.decoding='async';iconWrap.appendChild(iconImg);
      const titleCopy=document.createElement('span');titleCopy.className='v36-about-title';
      const name=document.createElement('b');name.textContent='空盒子.伴侣';
      const sub=document.createElement('small');sub.textContent='同人向日常对话应用';
      titleCopy.append(name,sub);head.append(iconWrap,titleCopy);
      if(badge)head.appendChild(badge);
      aboutCard.prepend(head);if(titleEl)titleEl.remove();
      if(author){
        const text=author.textContent;
        const douyin=(text.match(/抖音号[:：]?\s*(\d+)/)||[])[1]||'';
        const rows=document.createElement('div');rows.className='v36-about-rows';
        const mkRow=(label,value,mono)=>{
          const row=document.createElement('div');row.className='v36-about-row';
          const l=document.createElement('span');l.textContent=label;
          const v=document.createElement('b');v.textContent=value;if(mono)v.className='mono';
          row.append(l,v);return row;
        };
        rows.append(mkRow('作者：','川野'));
        if(douyin)rows.append(mkRow('抖音号：',douyin,true));
        const notice=document.createElement('div');notice.className='v36-about-notice';
        notice.textContent='本软件为同人二创，无偿分享，禁止倒卖！！';
        rows.id='about-author';
        author.replaceWith(rows,notice);
      }
      if(origin)origin.className='v36-about-origin';
    }
    updatePersonaEntry();renderBgm();
  }
  buildSettings();applyAppearance();buildV23();
  (function(){const body=$('unified-settings-body');if(!body||$('persona-settings-entry'))return;
    const g=document.createElement('section');g.className='group';g.id='persona-settings-entry';
    g.innerHTML='<h3>角色人设</h3><button type="button" class="v36-row" id="btn-persona-settings"><span class="v36-sic" style="background:linear-gradient(135deg,#7b5cff,#e5484d)"><svg class="v23-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg></span><span class="v36-copy"><b>打开人设广场</b><small id="v36-persona-sub">点开逛广场 / 编辑人设</small></span><span class="v36-val" id="v36-persona-val"></span><span class="v36-chev" aria-hidden="true">›</span></button>';
    body.prepend(g);
    g.querySelector('#btn-persona-settings').onclick=()=>window.PersonaSquare?.open();
  })();
  decorateSettings();
  document.addEventListener('persona-library-changed',updatePersonaEntry);
})();
