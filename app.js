/* KOH RAY STUDIO — application (own implementation) */
(function(){
"use strict";
const D = window.KR;
const $ = (s,el=document)=>el.querySelector(s);
const el=(t,a={},...c)=>{const n=document.createElement(t);for(const k in a){if(k==="class")n.className=a[k];else if(k==="html")n.innerHTML=a[k];else if(k.startsWith("on"))n.addEventListener(k.slice(2),a[k]);else n.setAttribute(k,a[k]);}c.flat().forEach(x=>n.append(x&&x.nodeType?x:document.createTextNode(x??"")));return n;};


/* ---------- biểu tượng (nét mảnh, tự vẽ) ---------- */
const IC={
 render:'<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/>',
 improve:'<path d="M12 3l1.8 4.6L18 9.4l-4.2 1.8L12 16l-1.8-4.8L6 9.4l4.2-1.8z"/><path d="M19 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/>',
 redesign:'<path d="M20 11a8 8 0 0 0-14.6-4.5L3 9"/><path d="M3 4v5h5"/><path d="M4 13a8 8 0 0 0 14.6 4.5L21 15"/><path d="M21 20v-5h-5"/>',
 detect:'<circle cx="11" cy="11" r="6.5"/><path d="M20.5 20.5l-4.8-4.8"/><path d="M8.5 11h5M11 8.5v5"/>',
 upscale:'<path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/>',
 sync:'<rect x="3" y="3" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="2"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2"/>',
 edit:'<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
 light:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2.5M12 19.5V22M4.2 4.2l1.8 1.8M18 18l1.8 1.8M2 12h2.5M19.5 12H22M4.2 19.8L6 18M18 6l1.8-1.8"/>',
 diagram:'<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M3 9h18M9 9v12"/>',
 apps:'<circle cx="6.5" cy="6.5" r="3"/><circle cx="17.5" cy="6.5" r="3"/><circle cx="6.5" cy="17.5" r="3"/><circle cx="17.5" cy="17.5" r="3"/>',
 key:'<circle cx="8" cy="15" r="4.5"/><path d="M11.2 11.8L20 3M16.5 6.5l2.5 2.5M14 9l2 2"/>',
 moon:'<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a6.8 6.8 0 0 0 10.5 10.5z"/>',
 sun:'<circle cx="12" cy="12" r="4.5"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6L19 19M5 19l1.4-1.4M17.6 6.4L19 5"/>',
 upload:'<path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/>',
 download:'<path d="M12 4v12M7 11l5 5 5-5"/><path d="M4 19h16"/>',
 zoom:'<circle cx="11" cy="11" r="6.5"/><path d="M20.5 20.5l-4.8-4.8M8.5 11h5"/>',
 back:'<path d="M15 5l-7 7 7 7"/>',
 ext:'<path d="M3 21h18M5 21V10l7-6 7 6v11"/><path d="M10 21v-6h4v6"/>',
 int:'<path d="M3 18v-6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v6M3 18h18M5 18v2M19 18v2"/><path d="M7 10V7a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v3"/>',
 fnb:'<path d="M5 3v8a3 3 0 0 0 6 0V3M8 3v18M17 3c-2 2-2.5 5-2.5 8h3.5v10"/>',
 vr:'<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
 plan:'<path d="M3 3h18v18H3z"/><path d="M3 12h8v9M11 3v5M15 12h6M15 12v4"/>',
 plan3d:'<path d="M12 3l9 5v8l-9 5-9-5V8z"/><path d="M3 8l9 5 9-5M12 13v8"/>',
 master:'<path d="M3 20l5-10 4 6 3-4 6 8z"/><circle cx="17" cy="6" r="2"/>',
 camera:'<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
 grid:'<path d="M3 3h18v18H3zM9 3v18M15 3v18M3 9h18M3 15h18"/>',
 person:'<circle cx="12" cy="7" r="4"/><path d="M4 21c1-4.5 4.5-7 8-7s7 2.5 8 7"/>',
 photo:'<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
 note:'<path d="M5 3h10l4 4v14H5z"/><path d="M14 3v5h5M8 12h8M8 16h6"/>',
 swap:'<path d="M7 4L3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',
 layers:'<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
 bulb:'<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9V16h7v-2.1A6 6 0 0 0 12 3z"/>',
 mix:'<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
 board:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 15l5-4 4 3 4-5 5 4"/>',
 image:'<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/>'
};
function icon(name){const sp=document.createElement("span");sp.className="ms";sp.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+(IC[name]||IC.image)+'</svg>';return sp;}
function chips(label,options,{multi=false,onPick,value=null}={}){
  const box=el("div",{class:"chips"});const picked=new Set(value!=null?[value]:[]);
  options.forEach(o=>{const v=typeof o==="object"?o.value:o;const t=typeof o==="object"?o.label:o;
    const b=el("button",{class:"chip"+(picked.has(v)?" on":""),onclick:()=>{
      if(multi){picked.has(v)?picked.delete(v):picked.add(v);b.classList.toggle("on");}
      else{picked.clear();picked.add(v);box.querySelectorAll(".chip").forEach(x=>x.classList.remove("on"));b.classList.add("on");}
      onPick&&onPick(multi?[...picked]:v);}},t);box.append(b);});
  return el("div",{},label?el("label",{class:"fld"},label):"",box);
}

/* ---------- storage ---------- */
const LS={key:"koh_ray_api_key",theme:"koh_ray_theme",lang:"koh_ray_lang",hist:"koh_ray_history"};
const store={
  get key(){return (localStorage.getItem(LS.key)||"").trim();},
  set key(v){v?localStorage.setItem(LS.key,v.trim()):localStorage.removeItem(LS.key);},
  get theme(){return localStorage.getItem(LS.theme)||"light";},
  set theme(v){localStorage.setItem(LS.theme,v);},
  get lang(){return localStorage.getItem(LS.lang)||"vi";},
  set lang(v){localStorage.setItem(LS.lang,v);},
  get hist(){try{return JSON.parse(localStorage.getItem(LS.hist)||"[]");}catch(e){return [];}},
  pushHist(items){const h=store.hist;items.forEach(u=>h.unshift({u,t:Date.now()}));localStorage.setItem(LS.hist,JSON.stringify(h.slice(0,60)));}
};

/* ---------- global state ---------- */
const S={entered:false,mode:"render",sub:"exterior",busy:false};

/* ---------- toast ---------- */
let toastT;
function toast(msg,err){let t=$("#toast");if(!t){t=el("div",{id:"toast"});document.body.append(t);}t.textContent=msg;t.className="on"+(err?" bad":"");clearTimeout(toastT);toastT=setTimeout(()=>t.className="",4200);}

/* ---------- Gemini engine (direct, user's own API key) ---------- */
const GEN_URL=(m,k)=>`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent?key=${encodeURIComponent(k)}`;
function aspectRatio(v){const m=/([0-9]+):([0-9]+)/.exec(v||"");return m?`${m[1]}:${m[2]}`:null;}
function imgSize(res){return res==="4K"?"4K":res==="2K"?"2K":"1K";}

async function callModel(model,parts,cfg){
  const k=store.key;if(!k)throw new Error("NO_KEY");
  const body={contents:[{parts}],generationConfig:cfg};
  const ctrl=new AbortController();const to=setTimeout(()=>ctrl.abort(),300000);
  let r;
  try{r=await fetch(GEN_URL(model,k),{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body),signal:ctrl.signal});}
  finally{clearTimeout(to);}
  const txt=await r.text();let j={};try{j=txt?JSON.parse(txt):{};}catch(e){}
  if(!r.ok){const e=new Error((j.error&&j.error.message)||("HTTP "+r.status));e.status=r.status;e.body=j;throw e;}
  return j;
}
function extractImages(j){
  const out=[];const cs=(j&&j.candidates)||[];
  cs.forEach(c=>((c.content&&c.content.parts)||[]).forEach(p=>{const d=p.inlineData||p.inline_data;if(d&&d.data)out.push(`data:${d.mimeType||d.mime_type||"image/png"};base64,${d.data}`);}));
  return out;
}
function extractText(j){
  const cs=(j&&j.candidates)||[];let t="";
  cs.forEach(c=>((c.content&&c.content.parts)||[]).forEach(p=>{if(typeof p.text==="string")t+=p.text;}));
  return t.trim();
}
function isNoQuota(e){const s=((e&&e.message)||"").toLowerCase();return s.includes("limit: 0")||s.includes("freetier")&&s.includes("quota");}
function isRetryable(e){if(isNoQuota(e))return false;const s=((e&&e.message)||"").toLowerCase();return s.includes("429")||s.includes("resource_exhausted")||s.includes("quota")||s.includes("rate")||s.includes("overload")||s.includes("unavailable")||s.includes("503")||s.includes("500");}
function isModelGone(e){const s=((e&&e.message)||"").toLowerCase();return s.includes("not_found")||s.includes("404")||s.includes("not found")||s.includes("no longer")||s.includes("deprecat")||s.includes("permission_denied")||s.includes("403")||s.includes("invalid_argument")||s.includes("400");}

async function generateImages({parts,modelId="pro",aspect=null,resolution="2K"}){
  const m=D.models.find(x=>x.id===modelId)||D.models[0];
  const cfg={responseModalities:["IMAGE"]};
  const ar=aspectRatio(aspect);const ic={imageSize:modelId==="lite"?"1K":imgSize(resolution)};if(ar)ic.aspectRatio=ar;cfg.imageConfig=ic;
  let lastErr;const delays=[15,30,45];
  for(let attempt=0;attempt<=3;attempt++){
    let retryable=false;
    for(const model of m.chain){
      try{const j=await callModel(model,parts,cfg);const imgs=extractImages(j);
        if(imgs.length)return imgs;
        lastErr=new Error("Mô hình không trả về ảnh. Thử lại hoặc đổi prompt/model.");retryable=true;
      }catch(e){lastErr=e;if(isModelGone(e)||isNoQuota(e))continue;if(isRetryable(e)){retryable=true;}else throw e;}
    }
    if(!retryable||attempt>=3)break;
    await new Promise(r=>setTimeout(r,delays[Math.min(attempt,2)]*1000));
  }
  throw lastErr||new Error("Tạo ảnh thất bại.");
}
async function generateText(prompt,imageParts=[]){
  const parts=[...imageParts,{text:prompt}];let lastErr;
  for(const model of D.textModels){try{const j=await callModel(model,parts,{});const t=extractText(j);if(t)return t;}catch(e){lastErr=e;if(isModelGone(e))continue;if(!isRetryable(e))throw e;}}
  throw lastErr||new Error("Không lấy được văn bản.");
}

/* multiple outputs: Gemini image models return 1 image/call; loop for count */
async function generateN(count,opts,onEach){
  const results=[];
  for(let i=0;i<count;i++){const imgs=await generateImages(opts);if(imgs[0]){results.push(imgs[0]);onEach&&onEach(imgs[0],results.length);}}
  if(!results.length)throw new Error("Không tạo được ảnh nào.");
  return results;
}

/* ---------- image file helpers ---------- */
function fileToPart(file){return new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>{const s=String(r.result);const m=/^data:([^;]+);base64,(.+)$/.exec(s);res({inlineData:{mimeType:m?m[1]:file.type||"image/png",data:m?m[2]:""},_url:s});};r.onerror=rej;r.readAsDataURL(file);});}
function dataUrlToPart(u){const m=/^data:([^;]+);base64,(.+)$/.exec(u);return m?{inlineData:{mimeType:m[1],data:m[2]},_url:u}:null;}
function download(u,name){const a=el("a",{href:u,download:name||("koh-ray-"+Date.now()+".png")});document.body.append(a);a.click();a.remove();}

/* ---------- small UI helpers ---------- */
function selectFld(label,options,opts={}){
  const s=el("select",{});
  if(opts.placeholder)s.append(el("option",{value:""},opts.placeholder));
  options.forEach(o=>{const v=typeof o==="object"?o.value:o;const t=typeof o==="object"?o.label:o;s.append(el("option",{value:v},t));});
  if(opts.value!=null)s.value=opts.value;
  if(opts.onchange)s.addEventListener("change",e=>opts.onchange(e.target.value));
  const wrap=el("div",{},el("label",{class:"fld"},label),s);wrap._select=s;return wrap;
}
function seg(label,options,value,onPick){
  const box=el("div",{class:"seg"});options.forEach(o=>{const v=typeof o==="object"?o.value:o;const t=typeof o==="object"?o.label:o;const b=el("button",{class:(v==value?"on":""),onclick:()=>{box.querySelectorAll("button").forEach(x=>x.classList.remove("on"));b.classList.add("on");onPick(v);}},t);box.append(b);});
  return el("div",{},label?el("label",{class:"fld"},label):"",box);
}
function uploader(label,{multiple=false,onChange}){
  const state={files:[]};
  const thumbs=el("div",{class:"thumbs"});
  const drop=el("div",{class:"drop"},el("div",{class:"big"},icon("upload")),el("div",{},"Kéo thả hoặc nhấp để tải ảnh"),el("div",{class:"muted"},"PNG, JPG, WEBP"));
  const input=el("input",{type:"file",accept:"image/*",style:"display:none",multiple:multiple?"true":null});
  async function add(fileList){const arr=[...fileList];for(const f of arr){if(!f.type.startsWith("image/"))continue;const p=await fileToPart(f);if(!multiple)state.files=[];state.files.push(p);}render();onChange&&onChange(state.files);}
  function render(){thumbs.innerHTML="";state.files.forEach((p,i)=>{const t=el("div",{class:"thumb"},el("img",{src:p._url}),el("button",{onclick:()=>{state.files.splice(i,1);render();onChange&&onChange(state.files);}},"×"));thumbs.append(t);});}
  drop.addEventListener("click",()=>input.click());
  drop.addEventListener("dragover",e=>{e.preventDefault();drop.classList.add("over");});
  drop.addEventListener("dragleave",()=>drop.classList.remove("over"));
  drop.addEventListener("drop",e=>{e.preventDefault();drop.classList.remove("over");add(e.dataTransfer.files);});
  input.addEventListener("change",e=>add(e.target.files));
  const wrap=el("div",{},label?el("label",{class:"fld"},label):"",drop,input,thumbs);
  wrap._state=state;return wrap;
}

/* ---------- result stage ---------- */
function stageEl(){let s=$("#stage");return s;}
function showLoading(msg){const s=stageEl();if(window.innerWidth<=860&&!s.querySelector(".loading"))s.scrollIntoView({behavior:"smooth",block:"start"});s.innerHTML="";s.append(el("div",{class:"loading"},el("div",{class:"spin"}),el("div",{},msg||"Đang tạo ảnh… có thể mất 20–60 giây.")));}
function showResults(urls,caps){
  const s=stageEl();s.innerHTML="";
  const grid=el("div",{class:"results"});
  urls.forEach((u,i)=>{grid.append(el("div",{class:"rcard"},el("img",{src:u,onclick:()=>lightbox(u)}),caps&&caps[i]?el("div",{class:"cap"},caps[i]):"",el("div",{class:"acts"},el("button",{class:"btn sm",onclick:()=>lightbox(u)},icon("zoom"),"Phóng to"),el("button",{class:"btn sm primary",onclick:()=>download(u)},icon("download"),"Tải về"))));});
  s.append(grid);
  store.pushHist(urls);renderHistory();
}
function showEmpty(msg){const s=stageEl();if(!s)return;s.innerHTML="";s.append(el("div",{class:"empty"},icon("image"),el("div",{},msg||"Kết quả render sẽ hiển thị ở đây.")));}
function showError(e){const s=stageEl();s.innerHTML="";const msg=friendlyError(e);s.append(el("div",{class:"empty err"},msg));toast(msg,true);}
function friendlyError(e){const m=((e&&e.message)||String(e)).toLowerCase();
  if(m==="no_key"||m.includes("no_key"))return "Chưa có khóa API. Bấm nút Khóa API ở góc trên để dán khóa Gemini của mr Hiệp.";
  if(m.includes("api key not valid")||m.includes("api_key_invalid")||m.includes("invalid")&&m.includes("key")||m.includes("unauthenticated")||m.includes("401"))return "Khóa API không hợp lệ hoặc đã hết hạn. Tạo khóa mới tại aistudio.google.com/apikey rồi cập nhật.";
  if(m.includes("limit: 0"))return "Khóa API đang ở hạng miễn phí: Google không cấp lượt tạo ảnh nào cho hạng này (hạn mức 0). Vào aistudio.google.com/api-keys → Set up billing cho dự án của khóa, rồi thử lại. Dò prompt vẫn dùng miễn phí được.";
  if(m.includes("429")||m.includes("quota")||m.includes("resource_exhausted"))return "Đã chạm giới hạn theo ngày/phút của Google. Vui lòng đợi hoặc đổi sang model nhẹ hơn.";
  if(m.includes("permission")||m.includes("403"))return "Khóa không có quyền dùng model này. Model Nano Banana Pro cần tài khoản API có bật tính phí.";
  if(m.includes("failed to fetch")||m.includes("networkerror"))return "Không kết nối được tới Google. Kiểm tra mạng.";
  return (e&&e.message)||"Đã xảy ra lỗi. Vui lòng thử lại.";
}
let lbEl;
function lightbox(u){if(lbEl)lbEl.remove();lbEl=el("div",{class:"lightbox",onclick:()=>lbEl.remove()},el("img",{src:u}));document.body.append(lbEl);}

function renderHistory(){const h=$("#hist");if(!h)return;const items=store.hist;h.innerHTML="";if(!items.length){h.append(el("span",{class:"muted"},"Chưa có ảnh nào — ảnh đã tạo sẽ lưu ở đây (trên máy này)."));return;}items.forEach(it=>h.append(el("img",{src:it.u,onclick:()=>lightbox(it.u)})));}

/* ---------- prompt builders (own wording, mirrors source behaviour) ---------- */
function buildExteriorPrompt(o){
  let p=(o.styleShot||D.styleShot.exterior[0])+", các bề mặt ngoại thất mới. giữ chính xác góc chụp 100% như ảnh đưa vào.";
  if(o.phongCach&&o.phongCach.indexOf("Khác")<0)p+=` Phong cách ${o.phongCach}.`;
  if(o.phongCachCustom)p+=` Phong cách ${o.phongCachCustom}.`;
  if(o.boiCanh&&o.boiCanh.indexOf("Khác")<0)p+=` Bối cảnh: ${o.boiCanh}.`;
  if(o.boiCanhCustom)p+=` Bối cảnh: ${o.boiCanhCustom}.`;
  if(o.anhSang&&o.anhSang.indexOf("Khác")<0)p+=` Ánh sáng: ${o.anhSang}.`;
  if(o.anhSangCustom)p+=` Ánh sáng: ${o.anhSangCustom}.`;
  if(o.tone&&o.tone.indexOf("Khác")<0)p+=` Tone màu: ${o.tone}.`;
  if(o.them&&o.them.indexOf("Khác")<0)p+=` Thêm: ${o.them}.`;
  return p;
}
function buildInteriorPrompt(o){
  let p=(o.styleShot||D.styleShot.interior[0])+", nội thất hoàn thiện mới. giữ chính xác góc chụp 100% như ảnh đưa vào.";
  if(o.phong)p+=` Chức năng phòng: ${o.phong}.`;
  if(o.phongCach&&o.phongCach.indexOf("Khác")<0)p+=` Phong cách ${o.phongCach}.`;
  if(o.anhSang&&o.anhSang.indexOf("Khác")<0)p+=` Ánh sáng: ${o.anhSang}.`;
  return p;
}

/* ---------- generic render panel ---------- */
function renderPanel(cfg){
  // cfg: {uploadLabel, multiple, buildOptions(container)->getPrompt, modeKey}
  const opts={modelId:"pro",count:1,aspect:"Tự động",resolution:"2K"};
  let batch=false;
  const up=uploader(cfg.uploadLabel||"Tải lên ảnh",{multiple:true,onChange:()=>updatePrompt()});
  const modeSeg=cfg.allowBatch===false?null:seg("",[{value:"one",label:"1 ảnh"},{value:"many",label:"Nhiều ảnh"}],"one",v=>{batch=v==="many";hintBatch.classList.toggle("hidden",!batch);});
  const hintBatch=el("div",{class:"note hidden"},"Nhiều ảnh: mỗi ảnh tải lên được render riêng với cùng một bộ tùy chọn (render hàng loạt).");
  let ref=null;if(cfg.allowRef!==false){ref=uploader("Ảnh tham khảo (Style/Structure) — tùy chọn",{multiple:false,onChange:()=>{}});}
  const optBox=el("div",{});
  const getUserPrompt=cfg.buildOptions?cfg.buildOptions(optBox,updatePrompt):()=>"";
  const finalBox=el("div",{class:"prompt-final"});
  const extra=el("textarea",{placeholder:"Mô tả thêm (tùy chọn)…",oninput:updatePrompt});
  function composed(){let base=getUserPrompt()||"";const ex=extra.value.trim();if(ex)base+=(base?" ":"")+ex;return base;}
  function updatePrompt(){finalBox.textContent=composed()||"(prompt trống)";}
  updatePrompt();

  const modelSel=selectFld("Model",D.models.map(m=>({value:m.id,label:m.label})),{value:"pro",onchange:v=>opts.modelId=v});
  const countSeg=seg("Số lượng ảnh",D.soLuong,1,v=>opts.count=+v);
  const aspectSel=selectFld("Tỷ lệ khung hình",D.tyLe,{value:"Tự động",onchange:v=>opts.aspect=v});
  const resSel=selectFld("Độ phân giải",D.doPhanGiai,{value:"2K",onchange:v=>opts.resolution=v});

  const genBtn=el("button",{class:"btn primary wide",onclick:run},cfg.genLabel||"Tạo Ảnh Thực Tế");
  async function run(){
    if(S.busy)return;if(!store.key){openKeyModal();return;}
    const files=up._state.files;
    if(cfg.requireImage!==false&&!files.length){toast("Vui lòng tải lên ít nhất 1 ảnh.",true);return;}
    const prompt=composed();if(!prompt){toast("Prompt đang trống.",true);return;}
    S.busy=true;genBtn.disabled=true;showLoading();
    try{
      const groups=(batch&&files.length>1)?files.map(f=>[f]):[files];
      const refPart=(ref&&ref._state.files[0])?{inlineData:ref._state.files[0].inlineData}:null;
      const got=[],caps=[];const total=groups.length*opts.count;let done=0;
      for(let g=0;g<groups.length;g++){
        const parts=[];groups[g].forEach(f=>parts.push({inlineData:f.inlineData}));if(refPart)parts.push(refPart);parts.push({text:prompt});
        for(let i=0;i<opts.count;i++){showLoading(`Đang tạo ảnh ${done+1}/${total}… (mỗi ảnh khoảng 20–60 giây)`);
          const imgs=await generateImages({parts,modelId:opts.modelId,aspect:opts.aspect,resolution:opts.resolution});if(imgs[0]){got.push(imgs[0]);caps.push(groups.length>1?`Ảnh gốc ${g+1} · bản ${i+1}`:`Bản ${i+1}`);}done++;}
      }
      if(!got.length)throw new Error("Không tạo được ảnh nào.");
      showResults(got,caps);
    }catch(e){showError(e);}finally{S.busy=false;genBtn.disabled=false;}
  }

  const detect=cfg.allowDetect?el("button",{class:"btn sm",style:"margin-top:10px",onclick:async()=>{
    if(!store.key){openKeyModal();return;}const f=up._state.files[0];if(!f){toast("Tải ảnh trước khi dò mô tả.",true);return;}
    toast("Đang dò mô tả từ ảnh…");try{const t=await generateText("Bạn là chuyên gia viết prompt render kiến trúc. Viết MỘT đoạn tiếng Việt 60–120 từ mô tả công trình trong ảnh (loại công trình, hình khối, vật liệu, chi tiết). KHÔNG mô tả ánh sáng, KHÔNG mô tả màu sắc. Chỉ trả về đoạn văn.",[{inlineData:f.inlineData}]);extra.value=t;updatePrompt();toast("Đã dò xong, prompt đã được bổ sung.");}catch(e){toast(friendlyError(e),true);}
  }},"Dò mô tả từ ảnh"):null;

  const col=el("div",{});
  col.append(el("div",{class:"card"},el("h2",{},"1. "+(cfg.step1||"Tải Lên Ảnh")),modeSeg||"",hintBatch,up,detect||""));
  col.append(el("div",{class:"card"},el("h2",{},"2. Mô Tả & Tùy Chọn"),ref||"",optBox,el("label",{class:"fld"},"Prompt cuối cùng"),finalBox,el("label",{class:"fld"},"Mô tả thêm"),extra,el("div",{class:"row",style:"margin-top:12px"},modelSel,countSeg),el("div",{class:"row",style:"margin-top:10px"},aspectSel,resSel),genBtn));
  return col;
}

/* option builders per sub-mode */
function extOptions(box,up){
  const o={styleShot:D.styleShot.exterior[0]};
  box.append(selectFld("Style ảnh",D.styleShot.exterior,{value:o.styleShot,onchange:v=>{o.styleShot=v;up();}}));
  box.append(selectFld("Phong cách",D.phongCach,{placeholder:"Chọn phong cách...",onchange:v=>{o.phongCach=v;up();}}));
  box.append(selectFld("Bối cảnh",D.boiCanh,{placeholder:"Chọn bối cảnh...",onchange:v=>{o.boiCanh=v;up();}}));
  box.append(selectFld("Ánh sáng",D.anhSang,{placeholder:"Chọn ánh sáng...",onchange:v=>{o.anhSang=v;up();}}));
  box.append(selectFld("Tone màu",D.toneMau,{placeholder:"Chọn tone...",onchange:v=>{o.tone=v;up();}}));
  box.append(selectFld("Thêm đối tượng",D.themDoiTuong,{placeholder:"Không thêm...",onchange:v=>{o.them=v;up();}}));
  return ()=>buildExteriorPrompt(o);
}
function intOptions(box,up){
  const o={styleShot:D.styleShot.interior[0]};
  box.append(selectFld("Style ảnh",D.styleShot.interior,{value:o.styleShot,onchange:v=>{o.styleShot=v;up();}}));
  box.append(selectFld("Chức năng phòng",D.phongChucNang,{placeholder:"Chọn phòng...",onchange:v=>{o.phong=v;up();}}));
  box.append(selectFld("Phong cách",D.phongCachNoiThat,{placeholder:"Chọn phong cách...",onchange:v=>{o.phongCach=v;up();}}));
  box.append(selectFld("Ánh sáng",D.anhSangNoiThat,{placeholder:"Chọn ánh sáng...",onchange:v=>{o.anhSang=v;up();}}));
  return ()=>buildInteriorPrompt(o);
}
function fnbOptions(box,up){
  const o={styleShot:D.styleShot.building[0]};
  box.append(selectFld("Style ảnh",D.styleShot.building,{value:o.styleShot,onchange:v=>{o.styleShot=v;up();}}));
  box.append(selectFld("Loại hình F&B",D.loaiFnb,{placeholder:"Chọn loại...",onchange:v=>{o.loai=v;up();}}));
  box.append(selectFld("Phong cách",D.phongCach,{placeholder:"Chọn phong cách...",onchange:v=>{o.phongCach=v;up();}}));
  box.append(selectFld("Bối cảnh",D.boiCanh,{placeholder:"Chọn bối cảnh...",onchange:v=>{o.boiCanh=v;up();}}));
  box.append(selectFld("Ánh sáng",D.anhSang,{placeholder:"Chọn ánh sáng...",onchange:v=>{o.anhSang=v;up();}}));
  const brand=el("input",{type:"text",placeholder:"Tên thương hiệu / biển hiệu (tùy chọn)",oninput:e=>{o.brand=e.target.value;up();}});
  box.append(el("label",{class:"fld"},"Thương hiệu"),brand);
  return ()=>{let p=(o.styleShot||"")+" render mặt tiền/ngoại thất quán F&B theo thương hiệu — biển hiệu, logo, màu thương hiệu. giữ chính xác góc chụp 100% như ảnh đưa vào.";if(o.loai&&o.loai.indexOf("Khác")<0)p+=` Loại hình: ${o.loai}.`;if(o.phongCach&&o.phongCach.indexOf("Khác")<0)p+=` Phong cách ${o.phongCach}.`;if(o.boiCanh&&o.boiCanh.indexOf("Khác")<0)p+=` Bối cảnh: ${o.boiCanh}.`;if(o.anhSang&&o.anhSang.indexOf("Khác")<0)p+=` Ánh sáng: ${o.anhSang}.`;if(o.brand)p+=` Thương hiệu: ${o.brand}.`;return p;};
}
function masterplanOptions(box,up){
  const o={styleShot:D.styleShot.building[0]};
  box.append(selectFld("Style ảnh",D.styleShot.building,{value:o.styleShot,onchange:v=>{o.styleShot=v;up();}}));
  box.append(selectFld("Bối cảnh",D.boiCanh,{placeholder:"Chọn bối cảnh...",onchange:v=>{o.boiCanh=v;up();}}));
  box.append(selectFld("Ánh sáng",D.anhSang,{placeholder:"Chọn ánh sáng...",onchange:v=>{o.anhSang=v;up();}}));
  return ()=>{let p=(o.styleShot||"")+" render phối cảnh tổng thể (masterplan) trên không, toàn khu, chân thực. giữ bố cục quy hoạch như ảnh đưa vào.";if(o.boiCanh&&o.boiCanh.indexOf("Khác")<0)p+=` Bối cảnh: ${o.boiCanh}.`;if(o.anhSang&&o.anhSang.indexOf("Khác")<0)p+=` Ánh sáng: ${o.anhSang}.`;return p;};
}

/* ---------- camera angle sub-section (exterior/interior) ---------- */
function anglePanel(angles){
  const wrap=el("div",{class:"card"});
  wrap.append(el("h2",{},"3. Đổi Góc Chụp"),el("div",{class:"muted"},"Tải 1 ảnh kết quả rồi chọn góc để tạo góc chụp mới."));
  const up=uploader("Ảnh nguồn",{multiple:false,onChange:()=>{}});
  const sel=selectFld("Góc chụp có sẵn",angles,{placeholder:"Chọn góc chụp..."});
  const custom=el("input",{type:"text",placeholder:"Hoặc nhập góc chụp của riêng bạn…"});
  const btn=el("button",{class:"btn primary wide",onclick:async()=>{
    if(!store.key){openKeyModal();return;}const f=up._state.files[0];if(!f){toast("Tải ảnh nguồn trước.",true);return;}
    const ang=custom.value.trim()||sel._select.value;if(!ang){toast("Chọn hoặc nhập góc chụp.",true);return;}
    showLoading("Đang tạo góc chụp mới…");try{const imgs=await generateImages({parts:[{inlineData:f.inlineData},{text:`Giữ nguyên công trình, vật liệu, bối cảnh và ánh sáng của ảnh. Chỉ đổi góc máy: ${ang}. Ảnh chân thực.`}],modelId:"pro",resolution:"2K"});showResults(imgs);}catch(e){showError(e);}
  }},"Tạo Góc Chụp Mới");
  wrap.append(up,sel,custom,btn);
  return wrap;
}

/* ---------- simple tool panels ---------- */
function toolImagePrompt(cfg){
  // generic: upload (1 or 2 images) + instruction text -> image
  const col=el("div",{});
  const up=uploader(cfg.uploadLabel||"Tải lên ảnh",{multiple:cfg.multiple,onChange:()=>{}});
  const up2=cfg.second?uploader(cfg.secondLabel||"Ảnh thứ hai",{multiple:false,onChange:()=>{}}):null;
  const txt=el("textarea",{placeholder:cfg.placeholder||"Mô tả thay đổi…"});
  const presetBox=el("div",{});
  if(cfg.presets){presetBox.append(chips(cfg.multiPreset?"Chọn nhiều nguồn sáng để trộn (Lightmix)":"Chọn nhanh ánh sáng",cfg.presets.map(p=>({value:p.f,label:p.k})),{multi:!!cfg.multiPreset,onPick:v=>{txt.value=Array.isArray(v)?(v.length?"Trộn các nguồn sáng sau thành một bầu không khí thống nhất, cân bằng: "+v.join("; ")+".":""):v;}}));}
  if(cfg.presetsList){presetBox.append(chips("Gợi ý nhanh",cfg.presetsList.filter(x=>!/Khác/.test(x)),{onPick:v=>{txt.value=v;}}));}
  const model=cfg.resolution===false?null:selectFld("Model",D.models.map(m=>({value:m.id,label:m.label})),{value:"pro"});
  const res=cfg.resolution===false?null:selectFld("Độ phân giải",D.doPhanGiai,{value:cfg.defaultRes||"2K"});
  const btn=el("button",{class:"btn primary wide",onclick:async()=>{
    if(!store.key){openKeyModal();return;}
    const f=up._state.files;if(cfg.requireImage!==false&&!f.length){toast("Tải ảnh trước.",true);return;}
    const instruction=(cfg.prefix?cfg.prefix+" ":"")+txt.value.trim();
    if(!instruction.trim()&&cfg.requirePrompt!==false){toast("Nhập mô tả.",true);return;}
    showLoading("Đang tạo ảnh… khoảng 20–60 giây.");try{const parts=[];f.forEach(x=>parts.push({inlineData:x.inlineData}));if(up2&&up2._state.files[0])parts.push({inlineData:up2._state.files[0].inlineData});parts.push({text:instruction||cfg.defaultPrompt||"Cải thiện ảnh."});
      const imgs=await generateImages({parts,modelId:model?model._select.value:"pro",aspect:cfg.aspect||null,resolution:res?res._select.value:"2K"});showResults(imgs);}catch(e){showError(e);}
  }},cfg.genLabel||"Thực Hiện");
  col.append(el("div",{class:"card"},el("h2",{},cfg.title||"Công cụ"),cfg.desc?el("div",{class:"muted",style:"margin-bottom:10px"},cfg.desc):"",up,up2||"",presetBox,el("label",{class:"fld"},"Mô tả"),txt,model?el("div",{class:"row",style:"margin-top:10px"},model,res):"",btn,cfg.note?el("div",{class:"note"},cfg.note):""));
  return col;
}

/* ---------- detect prompt tool ---------- */
function detectTool(){
  const col=el("div",{});
  const up=uploader("Tải lên ảnh",{multiple:false,onChange:()=>{}});
  const out=el("textarea",{placeholder:'Kết quả dò prompt sẽ hiện ở đây…',style:"min-height:160px"});
  const btn=el("button",{class:"btn primary wide",onclick:async()=>{
    if(!store.key){openKeyModal();return;}const f=up._state.files[0];if(!f){toast("Tải ảnh trước.",true);return;}
    out.value="Đang phân tích…";try{const t=await generateText("Bạn là chuyên gia viết prompt render kiến trúc. Phân tích ảnh và trả về prompt mô tả công trình bằng tiếng Việt (bắt đầu bằng 'Ảnh chụp thực tế...'), gồm loại công trình, hình khối, vật liệu, chi tiết kiến trúc. Chỉ trả về đoạn văn.",[{inlineData:f.inlineData}]);out.value=t;}catch(e){out.value="";toast(friendlyError(e),true);}
  }},"Dò Prompt");
  col.append(el("div",{class:"card"},el("h2",{},"Dò Prompt"),el("div",{class:"muted",style:"margin-bottom:10px"},"AI phân tích ảnh và trả về prompt mô tả công trình."),up,btn,el("label",{class:"fld"},"Kết quả"),out,el("button",{class:"btn sm",style:"margin-top:10px",onclick:()=>{navigator.clipboard&&navigator.clipboard.writeText(out.value);toast("Đã sao chép.");}},"Sao chép")));
  return col;
}

/* ---------- diagram tool ---------- */
function diagramTool(){
  const col=el("div",{});
  const up=uploader("Ảnh công trình (phối cảnh/sketch)",{multiple:false,onChange:()=>{}});
  const style=selectFld("Phong cách trình bày",D.diagramStyles,{value:D.diagramStyles[0]});
  const boardBox=el("div",{});
  let board=D.diagramBoards[0].id;
  boardBox.append(chips("Loại board",D.diagramBoards.map(b=>({value:b.id,label:b.name})),{value:board,onPick:v=>{board=v;bdesc.textContent=D.diagramBoards.find(x=>x.id===v).desc;}}));const bdesc=el("div",{class:"note"},D.diagramBoards[0].desc);boardBox.append(bdesc);
  const btn=el("button",{class:"btn primary wide",onclick:async()=>{
    if(!store.key){openKeyModal();return;}const f=up._state.files[0];if(!f){toast("Tải ảnh công trình trước.",true);return;}
    const b=D.diagramBoards.find(x=>x.id===board);
    showLoading("Đang dựng bảng trình bày…");try{const imgs=await generateImages({parts:[{inlineData:f.inlineData},{text:`Tạo một bảng trình bày kiến trúc (${b.name}): ${b.desc} Phong cách ${style._select.value}. Giữ nguyên thiết kế công trình trong ảnh. Bố cục chuyên nghiệp, có phối cảnh chính, chú thích và layout. No watermark.`}],modelId:"pro",aspect:"3:4",resolution:"2K"});showResults(imgs);}catch(e){showError(e);}
  }},"Tạo Board");
  col.append(el("div",{class:"card"},el("h2",{},"Diagram — Bảng Kiến Trúc"),up,boardBox,style,btn,el("div",{class:"note"},"Các board được dựng bằng một lần gọi tạo ảnh. Có thể tạo lại nhiều lần để chọn bản ưng ý.")));
  return col;
}

/* ---------- danh mục chế độ ---------- */
const MODES=[
 {id:"render",label:"Render",icon:"render",title:"Render phối cảnh",desc:"Biến model 3D, sketch, mặt bằng thành ảnh chân thực."},
 {id:"improve",label:"Cải thiện",icon:"improve",title:"Cải thiện render",desc:"Nâng ảnh render lên như ảnh chụp thật, giữ nguyên thiết kế."},
 {id:"redesign",label:"Redesign",icon:"redesign",title:"Thiết kế lại",desc:"Đổi phong cách công trình, giữ khối và vị trí."},
 {id:"detect",label:"Dò prompt",icon:"detect",title:"Dò prompt từ ảnh",desc:"AI đọc ảnh và viết lại mô tả công trình."},
 {id:"upscale",label:"Upscale",icon:"upscale",title:"Tăng độ phân giải",desc:"Lên 2K/4K, làm nét vật liệu và chi tiết."},
 {id:"sync",label:"Đồng bộ",icon:"sync",title:"Đồng bộ bộ ảnh",desc:"Nhiều góc, nhiều khung từ một ảnh gốc, nhất quán."},
 {id:"edit",label:"Chỉnh sửa",icon:"edit",title:"Chỉnh sửa ảnh",desc:"Sửa đúng phần cần sửa, giữ nguyên phần còn lại."},
 {id:"light",label:"Ánh sáng",icon:"light",title:"Ánh sáng",desc:"Đổi giờ, thời tiết, đèn; trộn nhiều nguồn sáng."},
 {id:"diagram",label:"Diagram",icon:"diagram",title:"Bảng trình bày kiến trúc",desc:"Dàn trang board A1, moodboard, layout dự thi."},
 {id:"utilities",label:"Tiện ích",icon:"apps",title:"Tiện ích khác",desc:"Logo, mockup F&B, ghép công trình, đổ màu mặt bằng…"}
];
const RENDER_SUBS=[["exterior","Ngoại thất","ext"],["interior","Nội thất","int"],["fnb","F&B","fnb"],["vr360","VR 360","vr"],["floorplan","Floorplan → 3D","plan"],["floorplan3d","3D Floorplan","plan3d"],["masterplan","Masterplan","master"]];
const SYNC_ICONS=["layers","fnb","photo","camera","person","grid","grid"];
const EDIT_ICONS=["edit","swap","plus","layers","note","bulb"];

function subTabs(list,current,onPick){
  const t=$("#subtabs");t.innerHTML="";t.classList.toggle("hidden",!list.length);
  list.forEach(([id,label,ic])=>t.append(el("button",{class:(id===current?"on":""),onclick:()=>onPick(id)},icon(ic),el("span",{},label))));
}

/* ---------- MODE ROUTER ---------- */
function renderStudioBody(){
  const body=$("#body");body.innerHTML="";body.scrollTop=0;
  const m=MODES.find(x=>x.id===S.mode);
  $("#ptitle").textContent=m.title;$("#pdesc").textContent=m.desc;
  document.querySelectorAll(".tools button").forEach(b=>b.classList.toggle("on",b.dataset.m===S.mode));
  subTabs([],null,null);
  const add=(...n)=>n.forEach(x=>x&&body.append(x));

  if(S.mode==="render"){
    subTabs(RENDER_SUBS,S.sub,id=>{S.sub=id;renderStudioBody();});
    if(S.sub==="exterior")add(renderPanel({step1:"Ảnh ngoại thất",uploadLabel:"Ảnh model 3D / sketch / ảnh hiện trạng",allowDetect:true,buildOptions:extOptions}),anglePanel(D.gocChupExt));
    else if(S.sub==="interior")add(renderPanel({step1:"Ảnh nội thất",uploadLabel:"Ảnh model 3D / sketch nội thất",allowDetect:true,buildOptions:intOptions}),anglePanel(D.gocChupInt));
    else if(S.sub==="fnb")add(renderPanel({step1:"Ảnh quán F&B",uploadLabel:"Ảnh mặt tiền / phối cảnh quán",allowDetect:true,buildOptions:fnbOptions}),anglePanel(D.gocChupExt));
    else if(S.sub==="masterplan")add(renderPanel({step1:"Ảnh masterplan",uploadLabel:"Mặt bằng tổng thể / phối cảnh quy hoạch",buildOptions:masterplanOptions}));
    else if(S.sub==="vr360")add(toolImagePrompt({title:"Render VR 360",desc:"Tạo ảnh toàn cảnh 360° (tỷ lệ 2:1, dạng equirectangular) để xem trong kính VR hoặc trình xem 360.",uploadLabel:"Ảnh render/chụp làm gốc (tùy chọn)",requireImage:false,aspect:"21:9",prefix:"Tạo ảnh toàn cảnh 360 độ dạng equirectangular, tỷ lệ 2:1, hai mép trái phải nối liền mạch, chân thực, của không gian sau:",placeholder:"Ví dụ: phòng khách căn hộ cao cấp, sàn gỗ, cửa kính nhìn ra sông…",genLabel:"Render VR 360"}));
    else if(S.sub==="floorplan")add(toolImagePrompt({title:"Floorplan → phối cảnh 3D",desc:"Chuyển bản vẽ mặt bằng 2D thành ảnh phối cảnh nội thất 3D, đúng bố cục phòng.",uploadLabel:"Ảnh mặt bằng (floorplan)",prefix:"Chuyển bản vẽ mặt bằng 2D này thành ảnh phối cảnh nội thất 3D chân thực ở góc nhìn ngang tầm mắt, giữ đúng bố cục, vị trí phòng, cửa và tỷ lệ.",requirePrompt:false,defaultPrompt:"",placeholder:"Phong cách, vật liệu, nội thất mong muốn (tùy chọn)…",genLabel:"Chuyển sang 3D"}));
    else if(S.sub==="floorplan3d")add(toolImagePrompt({title:"Mặt bằng 3D (3D Floorplan)",desc:"Dựng mặt bằng 2D thành mặt bằng 3D nhìn từ trên cao, cắt mái, thấy rõ nội thất từng phòng.",uploadLabel:"Ảnh mặt bằng (floorplan)",prefix:"Dựng bản vẽ mặt bằng 2D này thành mặt bằng 3D (3D floorplan cutaway) nhìn từ trên cao góc 3/4, bỏ mái, tường cao 2/3, đầy đủ nội thất và vật liệu sàn từng phòng, giữ đúng bố cục và tỷ lệ.",requirePrompt:false,defaultPrompt:"",placeholder:"Phong cách nội thất, tông màu (tùy chọn)…",genLabel:"Dựng 3D Floorplan"}));
  }
  else if(S.mode==="improve")add(toolImagePrompt({title:"Cải thiện render",desc:"Nâng một ảnh render thành ảnh chụp thực tế chất lượng cao.",uploadLabel:"Ảnh render cần cải thiện",prefix:"Cải thiện ảnh render này thành ảnh chụp thực tế chất lượng cao, giữ nguyên 100% thiết kế, bố cục, vật liệu và góc máy; chỉ nâng độ chân thực, ánh sáng tự nhiên và chi tiết.",requirePrompt:false,defaultPrompt:"",placeholder:"Yêu cầu thêm (tùy chọn)…",genLabel:"Cải thiện"}));
  else if(S.mode==="redesign")add(toolImagePrompt({title:"Redesign",desc:"Giữ vị trí và khối tổng thể, đổi phong cách theo mô tả.",uploadLabel:"Ảnh công trình hiện trạng",prefix:"Thiết kế lại công trình trong ảnh, giữ vị trí, góc máy và khối tổng thể, đổi phong cách kiến trúc theo mô tả:",placeholder:"Ví dụ: phong cách Indochine, mái ngói, lam gỗ, cửa vòm…",genLabel:"Redesign",presetsList:D.phongCach}));
  else if(S.mode==="detect")add(detectTool());
  else if(S.mode==="upscale")add(toolImagePrompt({title:"Upscale",desc:"Tăng độ phân giải, làm nét kết cấu và vật liệu.",uploadLabel:"Ảnh cần upscale",prefix:"Tăng độ phân giải và chi tiết của ảnh này lên mức cao nhất, giữ nguyên hoàn toàn nội dung, bố cục và màu sắc; làm nét kết cấu và vật liệu.",requirePrompt:false,defaultPrompt:"",defaultRes:"4K",placeholder:"(không bắt buộc)",genLabel:"Upscale"}));
  else if(S.mode==="sync"){
    const i=S.sub2||0;
    subTabs(D.syncModes.map((n,k)=>[String(k),n.replace("Đồng Bộ ",""),SYNC_ICONS[k]]),String(i),id=>{S.sub2=+id;renderStudioBody();});
    const name=D.syncModes[i];const grid=/3x3|4x4/.exec(name);
    add(toolImagePrompt({title:name,desc:grid?`Gộp ${grid[0]} khung hình trong một ảnh lưới, cùng công trình, khác góc/khoảnh khắc.`:"Tạo ảnh mới đồng bộ với ảnh gốc: cùng công trình, vật liệu, ánh sáng, phong cách.",uploadLabel:"Ảnh gốc",aspect:grid?"1:1":null,prefix:grid?`Dựa trên ảnh gốc, tạo MỘT ảnh lưới ${grid[0]} gồm ${grid[0]==="3x3"?9:16} khung hình đồng bộ của cùng công trình (góc máy, khoảnh khắc khác nhau), viền mảnh giữa các khung, chân thực.`:`Dựa trên ảnh gốc, tạo một ảnh "${name}" mới: giữ nhất quán công trình, vật liệu, ánh sáng và phong cách; thay đổi theo mô tả:`,requirePrompt:false,defaultPrompt:"",placeholder:"Mô tả góc/khung muốn tạo (tùy chọn)…",genLabel:"Tạo đồng bộ"}));
  }
  else if(S.mode==="edit"){
    const i=S.sub2||0;
    subTabs(D.editModes.map((n,k)=>[String(k),n,EDIT_ICONS[k]]),String(i),id=>{S.sub2=+id;renderStudioBody();});
    const name=D.editModes[i];const second=/Thay Thế|Thêm Đối Tượng|Đổi Vật Liệu/.test(name);
    add(toolImagePrompt({title:"Chỉnh sửa — "+name,desc:"Chỉ thay đổi đúng phần được mô tả; ánh sáng, góc máy và phần còn lại giữ nguyên.",uploadLabel:"Ảnh gốc",second:second,secondLabel:"Ảnh tham chiếu (model / vật liệu / đối tượng)",prefix:`Chỉnh sửa ảnh theo yêu cầu "${name}". Chỉ thay đổi đúng phần được mô tả, giữ nguyên phần còn lại, ánh sáng và góc máy.`,placeholder:"Ví dụ: đổi sàn thành đá marble trắng; thêm cây bàng ở góc trái…",genLabel:"Thực hiện thay đổi"}));
  }
  else if(S.mode==="light"){
    const lt=S.sub3||"ext";
    subTabs([["ext","Ngoại thất","ext"],["int","Nội thất","int"],["mix","Lightmix","mix"]],lt,id=>{S.sub3=id;renderStudioBody();});
    const presets=lt==="int"?D.lightInt:lt==="mix"?D.lightExt.concat(D.lightInt):D.lightExt;
    add(toolImagePrompt({title:lt==="mix"?"Lightmix — trộn nguồn sáng":"Ánh sáng "+(lt==="ext"?"ngoại thất":"nội thất"),desc:lt==="mix"?"Chọn nhiều nguồn sáng, AI trộn thành một bầu không khí thống nhất.":"Giữ nguyên công trình, chỉ đổi ánh sáng.",uploadLabel:"Ảnh render / ảnh chụp",presets,multiPreset:lt==="mix",prefix:"Giữ nguyên hoàn toàn công trình, vật liệu, bố cục và góc máy. Chỉ thay đổi ánh sáng thành:",placeholder:"Chọn ánh sáng ở trên hoặc tự mô tả…",genLabel:"Đổi ánh sáng"}));
  }
  else if(S.mode==="diagram")add(diagramTool());
  else if(S.mode==="utilities"){
    if(!S.util){D.utilities.forEach(u=>body.append(el("button",{class:"item",onclick:()=>{S.util=u.id;renderStudioBody();}},icon("apps"),el("div",{class:"nm"},u.name,el("small",{},u.desc)))));return;}
    const u=D.utilities.find(x=>x.id===S.util);
    const cfg={title:u.name,desc:u.desc,uploadLabel:"Ảnh đầu vào"};
    if(u.id==="fnb_logo"){cfg.requireImage=false;cfg.uploadLabel="Logo mẫu (tùy chọn)";cfg.aspect="1:1";cfg.prefix="Thiết kế logo cho thương hiệu F&B theo mô tả: 4 phương án khác nhau trên một ảnh lưới 2x2 nền trắng, vector sạch, chữ đúng chính tả.";cfg.placeholder="Tên thương hiệu, phong cách, màu, font, slogan…";}
    else if(u.id==="map3d"){cfg.uploadLabel="Ảnh chụp màn hình Google Map";cfg.prefix="Chuyển ảnh chụp bản đồ vệ tinh này thành phối cảnh 3D nhìn từ trên không chân thực của đúng khu vực: giữ đường, lô đất, sông và vị trí công trình.";cfg.requirePrompt=false;cfg.defaultPrompt="";}
    else if(u.id==="insert"){cfg.uploadLabel="Ảnh hiện trạng (khu đất)";cfg.second=true;cfg.secondLabel="Ảnh công trình cần chèn";cfg.prefix="Ghép công trình ở ảnh 2 vào khu đất ở ảnh 1 một cách chân thực, đúng tỷ lệ, phối cảnh, bóng đổ và ánh sáng của ảnh 1.";cfg.requirePrompt=false;cfg.defaultPrompt="";}
    else if(u.id==="furnish"){cfg.uploadLabel="Ảnh phòng trống";cfg.second=true;cfg.secondLabel="Ảnh đồ nội thất";cfg.prefix="Đặt đồ nội thất ở ảnh 2 vào căn phòng ở ảnh 1 chân thực, đúng tỷ lệ, phối cảnh và ánh sáng.";cfg.requirePrompt=false;cfg.defaultPrompt="";}
    else if(u.id==="floorcolor"){cfg.uploadLabel="Mặt bằng đen trắng";cfg.prefix="Tô màu và thêm chất liệu (sàn gỗ, gạch, cỏ, nội thất nhìn từ trên) cho bản vẽ mặt bằng này theo phong cách mô tả, giữ đúng nét vẽ và bố cục.";cfg.placeholder="Phong cách / tông màu (tùy chọn)…";cfg.requirePrompt=false;cfg.defaultPrompt="";}
    else if(u.id==="restyle"){cfg.uploadLabel="Ảnh phòng hiện tại";cfg.presetsList=D.phongCachNoiThat;cfg.prefix="Giữ nguyên bố cục, kiến trúc phòng và góc máy, chỉ đổi phong cách nội thất thành:";}
    else if(u.id==="mood"){cfg.uploadLabel="Ảnh sketch / render";cfg.aspect="1:1";cfg.prefix="Từ ảnh này tạo MỘT ảnh lưới 2x2 gồm 4 phiên bản render chân thực với 4 mood ánh sáng: sáng sớm, trưa nắng, chiều vàng, tối lên đèn; giữ nguyên công trình.";cfg.requirePrompt=false;cfg.defaultPrompt="";}
    else if(u.id==="tour"){cfg.uploadLabel="Ảnh render 3D";cfg.presetsList=["Lùi camera ra xa, thấy toàn cảnh","Tiến lại gần lối vào chính","Xoay quanh sang góc 3/4 bên phải","Nhìn từ trên cao xuống (drone)","Hạ thấp camera, nhìn ngước lên"];cfg.prefix="Từ ảnh render này, tạo khung nhìn mới như đang di chuyển camera trong cùng không gian, giữ nguyên công trình và ánh sáng:";}
    else if(u.id==="fnb_mockup"){cfg.uploadLabel="Logo / bộ nhận diện";cfg.presetsList=["Ly cà phê mang đi","Túi giấy","Hộp bánh","Menu để bàn","Đồng phục nhân viên","Biển hiệu mặt tiền"];cfg.prefix="In đúng logo, font và màu thương hiệu trong ảnh lên vật phẩm sau, ảnh chụp sản phẩm chân thực:";}
    body.append(el("button",{class:"backlink",onclick:()=>{S.util=null;renderStudioBody();}},icon("back"),"Danh sách tiện ích"));
    add(toolImagePrompt(cfg));
  }
}

/* ---------- khóa API ---------- */
function openKeyModal(){
  const input=el("input",{type:"text",placeholder:"Dán khóa Gemini API (AIza…)",value:store.key,autocomplete:"off"});
  const modal=el("div",{class:"modal",onclick:e=>{if(e.target===modal)modal.remove();}},
    el("div",{class:"dlg"},
      el("h3",{},"Khóa API Gemini"),
      el("div",{class:"muted"},"App gọi thẳng Google bằng khóa của anh — không qua máy chủ trung gian. Khóa chỉ lưu trên trình duyệt này."),
      el("label",{class:"fld"},"Khóa API"),input,
      el("div",{class:"note"},"Tạo khóa tại aistudio.google.com/apikey. Model Nano Banana Pro cần tài khoản API có bật tính phí."),
      el("div",{class:"acts"},
        el("button",{class:"btn",onclick:()=>modal.remove()},"Đóng"),
        el("button",{class:"btn primary",onclick:()=>{store.key=input.value;modal.remove();refreshKey();toast(store.key?"Đã lưu khóa API.":"Đã xoá khóa.");}},"Lưu")
      )));
  document.body.append(modal);setTimeout(()=>input.focus(),50);
}
function refreshKey(){const k=$("#keystate");if(!k)return;k.classList.toggle("ok",!!store.key);k.querySelector("span").textContent=store.key?"Đã có khóa":"Chưa có khóa";}

/* ---------- giao diện sáng / tối ---------- */
function applyTheme(t){if(t!=="dark")t="light";document.documentElement.dataset.theme=t;store.theme=t;const b=$("#themebtn");if(b){b.innerHTML="";b.append(icon(t==="dark"?"sun":"moon"));}}

/* ---------- khung chính ---------- */
const LOGO='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#19d6ac"/><stop offset="1" stop-color="#0a8f72"/></linearGradient></defs><rect width="64" height="64" rx="15" fill="url(#g)"/><path d="M14 48L30 22l8 12 4-6 8 20z" fill="#fff"/><circle cx="45" cy="17" r="5" fill="#fff"/><g stroke="#fff" stroke-opacity=".55" stroke-width="2.4" stroke-linecap="round"><path d="M45 6v3M45 25v3M34 17h3M53 17h3M37.2 9.2l2 2M50.8 22.8l2 2M37.2 24.8l2-2M50.8 11.2l2-2"/></g></svg>');
function renderStudio(){
  const app=$("#app");app.innerHTML="";
  const tools=el("nav",{class:"tools"});
  MODES.forEach(m=>{const b=el("button",{"data-m":m.id,onclick:()=>{S.mode=m.id;S.sub2=0;S.util=null;S.sub3=null;showEmpty();renderStudioBody();}},icon(m.icon),el("b",{},m.label));tools.append(b);});
  const top=el("header",{class:"top"},
    el("div",{class:"brand"},el("img",{class:"logo",src:LOGO,alt:""}),el("div",{},el("h1",{},"KOH RAY"),el("p",{},"Studio render kiến trúc bằng AI"))),
    el("div",{class:"top-actions"},
      el("button",{class:"keystate",id:"keystate",title:"Khóa API Gemini",onclick:openKeyModal},el("i",{}),el("span",{},"")),
      el("button",{class:"iconbtn keybtn",title:"Khóa API",onclick:openKeyModal},icon("key")),
      el("button",{class:"iconbtn",id:"themebtn",title:"Sáng / tối",onclick:()=>applyTheme(store.theme==="dark"?"light":"dark")}),
      el("button",{class:"btn primary",id:"gobtn",title:"Tạo ảnh với tùy chọn đang chọn",onclick:()=>{const b=$("#body .btn.primary.wide");if(!b){toast("Chọn một tiện ích trong danh sách trước.");return;}b.scrollIntoView({block:"center",behavior:"smooth"});b.click();}},icon("improve"),el("span",{},"Tạo ảnh"))
    ));
  const stage=el("section",{class:"stage",id:"stage"});
  const work=el("main",{class:"work"},
    tools,
    el("div",{class:"stage-col"},stage,el("div",{class:"histbar"},el("div",{class:"sec"},"Lịch sử"),el("div",{class:"hist",id:"hist"}))),
    el("aside",{class:"panel"},el("div",{class:"phead"},el("h2",{id:"ptitle"}),el("p",{id:"pdesc"})),el("div",{class:"tabs",id:"subtabs"}),el("div",{class:"tabbody",id:"body"}))
  );
  app.append(top,work);
  applyTheme(store.theme);refreshKey();showEmpty();renderHistory();renderStudioBody();
}

/* ---------- khởi động ---------- */
renderStudio();
if(!store.key)setTimeout(()=>toast("Bấm “Chưa có khóa” ở góc trên để dán khóa Gemini trước khi render."),900);
})();
