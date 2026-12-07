const BASE="https://api.groq.com/openai/v1", CHAT="qwen/qwen3.8-27b", STT="whisper-large-v3";
const GUIDE={
medical:"医疗问诊：症状持续时间、病史、药物、检查和复查；不要诊断，区分事实与推测。",
daily:"日常电话及客服：诉求、编号、费用、条款、承诺、处理时限和后续操作。",
meeting:"会议：议题、决定、负责人、任务、截止日期、风险及未决问题。",
interview:"求职面试：岗位、问题、回答、薪资福利、招聘流程及跟进。",
travel:"旅游预约：日期、地点、预订编号、价格、要求及取消政策。",
study:"英语学习：地道句型、语法、词汇、IPA发音和复用表达。",
sales:"市场销售：客户需求、应用场景、预算、采购时间、决策人、产品规格数量、报价折扣、异议、竞争对手、销售阶段、承诺及跟进。不要推测成交概率。",
technical:"技术服务：设备品牌型号序列号、故障现象代码、测量数据单位、排查步骤及结果、已证实原因与推测原因、解决方案、零件、安全注意事项。不可编造参数或安全步骤。"
};
function out(x,s,h){return new Response(JSON.stringify(x),{status:s||200,headers:Object.assign({"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store","X-Content-Type-Options":"nosniff","X-Frame-Options":"DENY","Referrer-Policy":"same-origin"},h||{})})}
function cookie(r){const a=(r.headers.get("Cookie")||"").split(";").map(x=>x.trim()).find(x=>x.indexOf("tb_session=")===0);return a?a.slice(11):""}
function eq(a,b){if(typeof a!=="string"||typeof b!=="string"||a.length!==b.length)return false;let d=0;for(let i=0;i<a.length;i++)d|=a.charCodeAt(i)^b.charCodeAt(i);return d===0}
async function sign(secret,v){const k=await crypto.subtle.importKey("raw",new TextEncoder().encode(secret),{name:"HMAC",hash:"SHA-256"},false,["sign"]),s=await crypto.subtle.sign("HMAC",k,new TextEncoder().encode(v));return Array.from(new Uint8Array(s)).map(x=>x.toString(16).padStart(2,"0")).join("")}
async function ok(r,e){if(!e.APP_PASSWORD)return false;const p=cookie(r).split(".");return p.length===2&&Number(p[0])>Date.now()&&eq(p[1],await sign(e.APP_PASSWORD,p[0]))}
async function model(e,sys,user,max){const r=await fetch(BASE+"/chat/completions",{method:"POST",headers:{"Authorization":"Bearer "+e.GROQ_API_KEY,"Content-Type":"application/json"},body:JSON.stringify({model:CHAT,messages:[{role:"system",content:sys},{role:"user",content:user}],temperature:.2,max_tokens:max||1300})}),d=await r.json().catch(()=>({}));if(!r.ok)throw Error(d.error&&d.error.message?d.error.message:"Groq 请求失败 "+r.status);return d.choices&&d.choices[0]?d.choices[0].message.content:""}
function parse(s){s=String(s).trim().replace(/^\x60\x60\x60(?:json)?\s*/i,"").replace(/\s*\x60\x60\x60$/,"");const a=s.indexOf("{"),b=s.lastIndexOf("}");if(a<0||b<=a)throw Error("模型返回格式不完整");return JSON.parse(s.slice(a,b+1))}
export async function onRequest({request,env,params}){
const p=Array.isArray(params.route)?params.route.join("/"):String(params.route||"");
if(request.method==="GET"&&p==="health")return out({configured:!!env.GROQ_API_KEY&&!!env.APP_PASSWORD,models:{transcription:STT,chat:CHAT}});
if(p==="auth"&&request.method==="GET")return out({authenticated:await ok(request,env)});
if(p==="auth"&&request.method==="POST"){if(!env.APP_PASSWORD)return out({error:"Cloudflare 未配置 APP_PASSWORD"},503);const b=await request.json().catch(()=>({}));if(!eq(String(b.password||""),env.APP_PASSWORD))return out({error:"访问密码错误"},401);const exp=String(Date.now()+14*86400000),sig=await sign(env.APP_PASSWORD,exp);return out({authenticated:true},200,{"Set-Cookie":"tb_session="+exp+"."+sig+"; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=1209600"})}
if(["transcribe","translate","phrase","summary"].indexOf(p)<0||request.method!=="POST")return out({error:"Not found"},404);
if(!await ok(request,env))return out({error:"需要登录"},401);if(!env.GROQ_API_KEY)return out({error:"未配置 GROQ_API_KEY"},503);
try{
if(p==="transcribe"){const f=await request.formData(),a=f.get("audio"),sc=String(f.get("scene")||"daily");if(!a||!a.arrayBuffer)return out({error:"没有音频"},400);if(a.size>18*1024*1024)return out({error:"音频过大"},413);const fd=new FormData();fd.append("file",a,a.name||"talkbridge.webm");fd.append("model",STT);fd.append("language","en");fd.append("response_format","json");fd.append("temperature","0");const r=await fetch(BASE+"/audio/transcriptions",{method:"POST",headers:{"Authorization":"Bearer "+env.GROQ_API_KEY},body:fd}),d=await r.json().catch(()=>({}));if(!r.ok)return out({error:d.error&&d.error.message?d.error.message:"Whisper 识别失败 "+r.status},r.status===429?429:502);const en=String(d.text||"").trim();if(!en)return out({english:"",chinese:""});const zh=await model(env,"准确翻译为简体中文，保留姓名、品牌、数字、日期、单位、型号和不确定语气，不添加信息。场景："+(GUIDE[sc]||GUIDE.daily),en,700);return out({english:en,chinese:zh.trim()})}
const b=await request.json().catch(()=>({})),sc=String(b.scene||"daily"),g=GUIDE[sc]||GUIDE.daily;
if(p==="translate"){const t=String(b.text||"").trim();if(!t)return out({error:"没有可翻译文本"},400);if(t.length>4000)return out({error:"文本过长"},413);const res=await fetch(BASE+"/chat/completions",{method:"POST",headers:{"Authorization":"Bearer "+env.GROQ_API_KEY,"Content-Type":"application/json"},body:JSON.stringify({model:CHAT,messages:[{role:"system",content:"将英语口语准确翻译成简体中文，保留姓名、品牌、数字、日期、单位和专业术语，不添加原文没有的信息。场景："+(GUIDE[sc]||GUIDE.daily)+" 只输出中文译文。"}, {role:"user",content:t}],temperature:0.1,max_tokens:450,stream:true})});if(!res.ok){const d=await res.json().catch(()=>({}));return out({error:d.error&&d.error.message?d.error.message:"翻译模型请求失败 "+res.status},res.status===429?429:502)}return new Response(res.body,{status:200,headers:{"Content-Type":"text/event-stream; charset=utf-8","Cache-Control":"no-cache, no-transform","X-Content-Type-Options":"nosniff","X-Accel-Buffering":"no"}})}
if(p==="phrase"){const t=String(b.text||"").trim();if(!t)return out({error:"请输入中文"},400);if(t.length>2500)return out({error:"内容过长"},413);const s=await model(env,"你是北美英语电话沟通教练。把中文写成自然、礼貌、简洁、可直接说出的英语，另给替代说法与3至7个重点词。每个词给准确 General American IPA 斜线音标和中文意思。不要中文谐音。场景："+g+" 只返回合法JSON：{\"english\":\"\",\"alternative\":\"\",\"chinese_note\":\"\",\"vocabulary\":[{\"word\":\"\",\"ipa\":\"/.../\",\"meaning\":\"\"}]}",t,1000);return out(parse(s))}
if(p==="summary"){const t=String(b.transcript||"").trim();if(!t)return out({error:"没有转录可总结"},400);if(t.length>24000)return out({error:"内容过长，请先导出或分段总结"},413);const s=await model(env,"用简体中文生成精确通话纪要。只能记录原文支持的事实，不推测、不编造；区分事实、建议、推测和未知。保留数字、日期、价格、型号、单位。专项要求："+g+" 仅返回JSON：{\"headline\":\"\",\"key_points\":[],\"decisions\":[],\"important_facts\":[{\"label\":\"\",\"value\":\"\"}],\"scene_details\":[{\"label\":\"\",\"value\":\"\"}],\"actions\":[{\"task\":\"\",\"owner\":\"\",\"due\":\"\"}],\"uncertain_or_to_confirm\":[]}. 无内容用空数组。",t,1800);return out(parse(s))}
}catch(e){return out({error:e.message||"服务器处理失败"},502)}
}