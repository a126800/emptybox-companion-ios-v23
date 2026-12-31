import pathlib
root=pathlib.Path.home()/"workspace/emptybox-companion-ios"

# --- Companion translateLines ---
p=root/"EmptyBox/Resources/Web/Companion/app.js"; s=p.read_text()
start=s.index("  async function translateLines(lines) {")
end=s.index("  async function ttsFetch(character, text) {")
new=r'''  async function translateLines(lines, attempt) {
    const profile = state.profile;
    if (!profile.apiKey) throw new Error("日语翻译需要先填写模型 API Key。");
    const text = lines.join("\n");
    if (!text) return [];
    attempt = attempt || 0;
    const retry = async (err) => {
      if (attempt >= 2) throw err;
      await new Promise((r) => setTimeout(r, attempt === 0 ? 700 : 1800));
      return translateLines(lines, attempt + 1);
    };
    let res;
    try {
      res = await fetch(endpoint(profile.baseUrl), {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": "Bearer " + profile.apiKey },
        body: JSON.stringify({
          model: profile.model,
          messages: [
            { role: "system", content: "你是视觉小说《Empty Box: 空盒子》的日文翻译。把下面的中文台词逐行翻译成自然、口语化的日文，保持原有行数；只输出日文，每行对应一行，不要编号，不要解释，不要合并行，不要加引号。" },
            { role: "user", content: text },
          ],
          temperature: 0.2,
          max_tokens: Math.min(2000, 400 + text.length * 3),
        }),
      });
    } catch (e) {
      return retry(new Error("日文翻译连不上模型接口，已重试仍失败。"));
    }
    if (!res.ok) {
      let detail = "";
      try { const err = await res.json(); detail = (err && err.error && (err.error.message || err.error.code)) || (err && err.message) || ""; } catch (e) {}
      const err = new Error("日文翻译请求失败（HTTP " + res.status + (detail ? "：" + detail : "") + "）");
      if (res.status === 429 || res.status >= 500) return retry(err);
      throw err;
    }
    let data;
    try { data = await res.json(); } catch (e) { return retry(new Error("日文翻译返回了非 JSON 内容，已重试仍失败。")); }
    const msg = data && data.choices && data.choices[0] && data.choices[0].message;
    let content = msg ? msg.content : "";
    if (Array.isArray(content)) content = content.map((part) => (part && (part.text || part.content)) || "").join("");
    content = String(content || "").replace(/```[a-z]*\n?/gi, "").trim();
    if (!content) return retry(new Error("日文翻译没有返回内容，已重试仍失败。"));
    const out = [];
    for (const rawLine of content.split(/\n+/)) {
      const line = rawLine.replace(/^\s*\d+[.、]\s*/, "").replace(/^["「]|["」]$/g, "").trim();
      if (!line) continue;
      if (out.length && out[out.length - 1] === line) continue;
      out.push(line);
    }
    if (out.length !== lines.length) {
      if (lines.length === 1) {
        if (out.length > 1) return [out.join("")];
        return retry(new Error("日文翻译行数不对，配音已跳过。"));
      }
      if (attempt < 1) return retry(new Error("日文翻译行数不对。"));
      const individual = [];
      for (const line of lines) {
        const one = await translateLines([line]);
        individual.push(one[0]);
      }
      return individual;
    }
    return out;
  }

'''
s=s[:start]+new+s[end:]
p.write_text(s)

# --- unified-ui speechServices.translate ---
p=root/"EmptyBox/Resources/Web/js/unified-ui.js"; s=p.read_text()
old_start=s.index("    translate:async (text,options={})=>{")
old_end=s.index("    synthesize:(cid,text,options={})=>{")
new2=r'''    translate:async (text,options={})=>{
      const p=prefs();if(!p.key)throw new Error('日文翻译需要模型 Key，请到设置填写');
      let lastError=null;
      for(let attempt=0;attempt<3;attempt++){
        if(attempt)await new Promise(r=>setTimeout(r,attempt===1?700:1800));
        try{
          const raw=await NativeHttp.post(ModelAPI.url(p.base),JSON.stringify({'Content-Type':'application/json',Authorization:'Bearer '+cleanKey(p.key)}),JSON.stringify({model:p.model,messages:[{role:'system',content:'将台词翻译为自然日语，只输出译文，不解释。'},{role:'user',content:text}],temperature:.2,max_tokens:Math.min(2000,400+String(text).length*3)}),options);
          let json;try{json=JSON.parse(raw);}catch(e){throw new Error('日文翻译返回了非 JSON 内容');}
          if(json.error){
            const detail=json.error.message||json.error.code||'';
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
'''
s=s[:old_start]+new2+s[old_end:]
p.write_text(s)
print("translate retry patched")
