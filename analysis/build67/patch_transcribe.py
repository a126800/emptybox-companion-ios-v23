import pathlib
p=pathlib.Path.home()/"workspace/emptybox-companion-ios/EmptyBox/Resources/Web/Companion/app.js"
s=p.read_text()
assert "prepareAsrWav" not in s
old_start=s.index("  async function transcribeVoice(blob) {")
old_end=s.index("  function encodeWav(buffer) {")
new=r'''  function cleanAsrKey(v){return String(v||"").trim().replace(/^["']|["']$/g,"").trim().replace(/^Bearer\s+/i,"").trim();}
  function parseWavPcm(bytes){
    if(!bytes||bytes.length<44)return null;
    const dv=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
    const tag=(o)=>String.fromCharCode(bytes[o],bytes[o+1],bytes[o+2],bytes[o+3]);
    if(tag(0)!=="RIFF"||tag(8)!=="WAVE")return null;
    let fmt=null,dataOff=-1,dataLen=0;
    for(let o=12;o+8<=bytes.length;){
      const id=tag(o),size=dv.getUint32(o+4,true);
      if(id==="fmt ")fmt={format:dv.getUint16(o+8,true),channels:dv.getUint16(o+10,true),rate:dv.getUint32(o+12,true),bits:dv.getUint16(o+22,true)};
      if(id==="data"){dataOff=o+8;dataLen=Math.min(size,bytes.length-dataOff);break;}
      o+=8+size+(size%2);
    }
    if(!fmt||dataOff<0||fmt.bits!==16)return null;
    const frames=Math.floor(dataLen/(2*fmt.channels));
    const samples=new Int16Array(frames);
    let peak=0,sum=0;
    for(let i=0;i<frames;i++){
      let v=0;for(let c=0;c<fmt.channels;c++)v+=dv.getInt16(dataOff+(i*fmt.channels+c)*2,true);
      v=Math.round(v/fmt.channels);samples[i]=v;
      const a=Math.abs(v)/32768;if(a>peak)peak=a;sum+=a*a;
    }
    return {rate:fmt.rate,samples,peak,rms:frames?Math.sqrt(sum/frames):0,duration:frames/fmt.rate};
  }
  function wavFromSamples(samples,rate){
    const bytes=44+samples.length*2,ab=new ArrayBuffer(bytes),dv=new DataView(ab);
    const write=(o,t)=>{for(let i=0;i<t.length;i++)dv.setUint8(o+i,t.charCodeAt(i));};
    write(0,"RIFF");dv.setUint32(4,bytes-8,true);write(8,"WAVE");write(12,"fmt ");
    dv.setUint32(16,16,true);dv.setUint16(20,1,true);dv.setUint16(22,1,true);
    dv.setUint32(24,rate,true);dv.setUint32(28,rate*2,true);dv.setUint16(32,2,true);dv.setUint16(34,16,true);
    write(36,"data");dv.setUint32(40,samples.length*2,true);
    for(let i=0;i<samples.length;i++)dv.setInt16(44+i*2,Math.max(-32768,Math.min(32767,samples[i])),true);
    return new Blob([ab],{type:"audio/wav"});
  }
  async function prepareAsrWav(blob){
    const bytes=new Uint8Array(await blob.arrayBuffer());
    const parsed=parseWavPcm(bytes);
    if(!parsed)return {blob,info:null};
    if(parsed.duration<0.35||parsed.peak<0.015||parsed.rms<0.002)return {blob:null,info:parsed};
    let samples=parsed.samples;
    if(parsed.peak<0.55){
      const gain=Math.min(6,0.72/Math.max(parsed.peak,0.001));
      samples=new Int16Array(parsed.samples.length);
      for(let i=0;i<samples.length;i++)samples[i]=Math.max(-32768,Math.min(32767,Math.round(parsed.samples[i]*gain)));
    }
    return {blob:wavFromSamples(samples,parsed.rate),info:parsed};
  }
  async function transcribeVoice(blob) {
    const profile = state.profile;
    const zhipuKey = cleanAsrKey(profile.zhipuKey);
    const chatKey = cleanAsrKey(profile.apiKey);
    const chatBase = String(profile.baseUrl || "").replace(/\/+$/, "");
    // build67: ASR is Zhipu-only. Previously, with no Zhipu key it sent
    // model=whisper-1 to the chat relay, which rejects it with HTTP 400.
    let asrKey = zhipuKey;
    if (!asrKey && /bigmodel\.cn|api\.z\.ai/i.test(chatBase)) asrKey = chatKey;
    if (!asrKey) throw new Error("打电话识别需要智谱 API Key：去设置「智谱」那一组填好（聊天中转站的 Key 不能识别语音）。");
    const endpoint = "https://open.bigmodel.cn/api/paas/v4/audio/transcriptions";
    const model = "glm-asr-2512";
    const prepared = await prepareAsrWav(blob);
    if (!prepared.blob) return "";
    const wav = prepared.blob;
    const readError = async (res) => {
      let detail = "";
      try {
        const err = await res.json();
        const e = (err && err.error) || err || {};
        detail = [e.code, e.message || e.msg || err.message].filter(Boolean).join(" ");
      } catch (e) {}
      return detail;
    };
    const fd = new FormData();
    fd.append("model", model);
    fd.append("file", wav, "voice.wav");
    let res;
    try {
      res = await fetch(endpoint, { method: "POST", headers: { "Authorization": "Bearer " + asrKey }, body: fd });
    } catch (e) {
      throw new Error("语音识别连不上智谱，请检查网络。");
    }
    if (!res.ok && res.status === 400) {
      try {
        const buf = new Uint8Array(await wav.arrayBuffer());
        let bin = ""; const CH = 0x8000;
        for (let i = 0; i < buf.length; i += CH) bin += String.fromCharCode.apply(null, buf.subarray(i, i + CH));
        const res2 = await fetch(endpoint, {
          method: "POST",
          headers: { "Authorization": "Bearer " + asrKey, "Content-Type": "application/json" },
          body: JSON.stringify({ model, file_base64: btoa(bin), stream: false }),
        });
        if (res2.ok) res = res2;
        else throw new Error("语音识别失败（HTTP " + res2.status + "：" + (await readError(res2) || "智谱拒绝了这段录音") + "）");
      } catch (e) {
        if (e && /语音识别失败/.test(e.message)) throw e;
        throw new Error("语音识别失败（HTTP 400：" + (await readError(res) || "智谱拒绝了这段录音") + "）");
      }
    }
    if (!res.ok) {
      throw new Error("语音识别失败（HTTP " + res.status + "：" + (await readError(res) || "请检查智谱 Key 是否开通语音识别") + "）");
    }
    const data = await res.json();
    return String(data.text || data.transcript || (data.choices && data.choices[0] && data.choices[0].text) || "").trim();
  }

'''
s=s[:old_start]+new+s[old_end:]
p.write_text(s)
print("transcribe replaced")
