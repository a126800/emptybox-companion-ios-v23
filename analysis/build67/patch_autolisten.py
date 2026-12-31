import pathlib
p=pathlib.Path.home()/"workspace/emptybox-companion-ios/EmptyBox/Resources/Web/Companion/app.js"
s=p.read_text()
start=s.index("  async function callStopRecorder() {")
end=s.index("  async function startCall(options) {")
new=r'''  // build67 auto-listen: no talk button. Record in ~0.9s chunks, judge
  // speech/silence locally from PCM level, and when the user stops talking
  // (~1.8s of silence) send the utterance automatically, then resume.
  const callSleep=(ms)=>new Promise((r)=>setTimeout(r,ms));
  function hasAsrKey(){
    const profile=state.profile||{};
    if(cleanAsrKey(profile.zhipuKey))return true;
    return /bigmodel\.cn|api\.z\.ai/i.test(String(profile.baseUrl||""))&&Boolean(cleanAsrKey(profile.apiKey));
  }
  async function callStopRecorder(){
    callState.recorder=null;clearTimeout(callState.recordLimit);
    try{await IOSCompanion.recordCancel();}catch(e){}
  }
  function callStartRecorder(){ callAutoListen(callState.run); }
  async function callAutoListen(run){
    if(callState.listening)return;
    if(!callState.active||run!==callState.run||callState.muted||callState.processing)return;
    if(!hasAsrKey()){
      callSetStatus("还没填智谱 Key");
      callAddLine("打电话识别需要智谱 API Key，去设置「智谱」那一组填好再打。","assistant");
      return;
    }
    callState.listening=true;
    const overlay=$("callOverlay");if(overlay)overlay.classList.add("auto-listening");
    callSetStatus("我在听，直接说话就行");
    let noise=0.004;
    try{
      while(callState.active&&run===callState.run&&!callState.muted){
        if(callState.processing){await callSleep(250);continue;}
        let chunks=[],preRoll=null,speech=false,silentStreak=0,total=0,rate=16000;
        while(callState.active&&run===callState.run&&!callState.muted&&!callState.processing){
          let parsed=null;
          try{
            await IOSCompanion.recordStart();callState.recorder={state:"recording"};
            await callSleep(900);
            if(!callState.active||run!==callState.run||callState.muted){await IOSCompanion.recordCancel().catch(()=>{});break;}
            const wav=await IOSCompanion.recordStop();callState.recorder=null;
            parsed=parseWavPcm(new Uint8Array(await wav.arrayBuffer()));
          }catch(e){callState.recorder=null;await callSleep(350);continue;}
          if(!parsed)continue;
          rate=parsed.rate;
          const isSpeech=parsed.rms>Math.max(0.012,noise*3.5)||parsed.peak>0.09;
          if(!speech){
            if(isSpeech){
              speech=true;silentStreak=0;
              if(preRoll){chunks.push(preRoll);total+=preRoll.duration;}
              chunks.push(parsed);total+=parsed.duration;
              if(overlay)overlay.classList.add("user-speaking");
              callSetStatus("你在说，我听着……");
            }else{
              preRoll=parsed;
              noise=Math.min(0.02,noise*0.8+parsed.rms*0.2);
            }
            continue;
          }
          total+=parsed.duration;
          if(isSpeech){silentStreak=0;chunks.push(parsed);}
          else{
            silentStreak+=1;
            if(silentStreak>=2)break;
            chunks.push(parsed);
          }
          if(total>=25)break;
        }
        if(overlay)overlay.classList.remove("user-speaking");
        if(!speech||!callState.active||run!==callState.run||callState.muted)continue;
        const len=chunks.reduce((n,c)=>n+c.samples.length,0);
        const all=new Int16Array(len);let off=0;
        for(const c of chunks){all.set(c.samples,off);off+=c.samples.length;}
        const ok=await callProcessVoice(wavFromSamples(all,rate));
        if(!ok){
          callState.autoErrors=(callState.autoErrors||0)+1;
          if(callState.autoErrors>=3){
            callSetStatus("识别连续失败，先检查设置里的智谱 Key");
            break;
          }
          await callSleep(2500);
        }else callState.autoErrors=0;
        if(callState.active&&run===callState.run&&!callState.muted)callSetStatus("我在听，直接说话就行");
      }
    }finally{
      callState.listening=false;callState.recorder=null;
      if(overlay)overlay.classList.remove("auto-listening","user-speaking");
    }
  }
  async function callProcessVoice(blob) {
    if (!callState.active || callState.processing) return true;
    const run = callState.run;
    callState.processing = true;
    callSetStatus("正在听清……");
    try {
      const text = await transcribeVoice(blob);
      if (!callState.active || run !== callState.run) return true;
      if (!text) { callSetStatus("我在听，直接说话就行"); return true; }
      callAddLine(text, "user");
      callSetStatus("他在想怎么回你……");
      const character = callState.character;
      const history = state.chats[character] || (state.chats[character] = []);
      history.push({ role: "user", text, ts: Date.now() });
      saveChats();
      if (state.current === character) renderMessages();
      const ai = await askAI(character);
      if (!callState.active || run !== callState.run) return true;
      history.push({ role: "assistant", text: ai, ts: Date.now() });
      saveChats();
      if (state.current === character) renderMessages();
      const shown = segmentsOf(ai, character).filter((s) => !s.narrate)
        .map((s) => s.text).join("\n").trim() || "……";
      callAddLine(shown, "assistant");
      callSetStatus("他正在说……");
      await callSpeak(character, ai);
      if (!callState.active || run !== callState.run) return true;
      callSetStatus("我在听，直接说话就行");
      maybeUpdateMemory(character);
      return true;
    } catch (e) {
      if (callState.active && run === callState.run) {
        const msg=e && e.message ? e.message : "通话出了点问题";
        callSetStatus("识别没成功");
        callAddLine(msg,"assistant");
      }
      return false;
    } finally {
      callState.processing = false;
      callState.silenceAt = 0;
      callState.speaking = false;
      callState.recordStartedAt = 0;
    }
  }

'''
s=s[:start]+new+s[end:]

# startCall: reset auto state + start listening after opening
s=s.replace('''    callState.silenceAt = 0;
    callState.startedAt = Date.now();''','''    callState.silenceAt = 0;
    callState.autoErrors = 0;
    callState.listening = false;
    callState.startedAt = Date.now();''',1)
s=s.replace('''      if(opts.opening){callAddLine(opts.opening,'assistant');await callSpeak(character,opts.opening);}
      else callAddLine({load:"……我在听。慢慢说，不急。",zj:"喂，我在呢。想我了就说。",lc:"……我在。慢慢说，我听着。"}[character]||"我在听。",'assistant');''','''      if(opts.opening){callAddLine(opts.opening,'assistant');await callSpeak(character,opts.opening);}
      else callAddLine({load:"……我在听。慢慢说，不急。",zj:"喂，我在呢。想我了就说。",lc:"……我在。慢慢说，我听着。"}[character]||"我在听。",'assistant');
      if(callState.active)callAutoListen(callState.run);''',1)

# hangup: cancel only, never process a half recording
s=s.replace('''    clearInterval(callState.monitor);
    callStopRecorder();''','''    clearInterval(callState.monitor);
    callState.listening = false;
    IOSCompanion.recordCancel().catch(()=>{});''',1)

# mute toggle: pause/resume auto-listen
old_mute='''    if (callState.muted) {
      callState.speaking = false;
      callStopRecorder();
    }
    $("callMute").classList.toggle("off", callState.muted);
    setIcon("callMute", callState.muted ? V23_SVG.volOff : V23_SVG.mic, callState.muted ? "已静音" : "静音");
    callSetStatus(callState.muted ? "已静音" : "我在听");'''
new_mute='''    if (callState.muted) {
      callState.speaking = false;
      IOSCompanion.recordCancel().catch(()=>{});
    }
    $("callMute").classList.toggle("off", callState.muted);
    setIcon("callMute", callState.muted ? V23_SVG.volOff : V23_SVG.mic, callState.muted ? "已静音" : "静音");
    callSetStatus(callState.muted ? "已静音" : "我在听，直接说话就行");
    if (!callState.muted) setTimeout(()=>callAutoListen(callState.run),350);'''
assert old_mute in s
s=s.replace(old_mute,new_mute,1)

# talk button handler becomes a no-op hint (button hidden by v67 css)
hstart=s.index('    $("callTalk").addEventListener("click", () => {')
hend=s.index('    $("callMute").addEventListener("click", toggleCallMute);')
s=s[:hstart]+'''    $("callTalk").addEventListener("click", () => {
      if (callState.active) callSetStatus("不用按，直接说话就行，我会自动听");
    });
'''+s[hend:]
p.write_text(s)
print("autolisten patched")
