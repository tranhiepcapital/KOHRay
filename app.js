/* KOH RAY STUDIO — application (own implementation) */
(function(){
"use strict";
const D = window.KR;
const $ = (s,el=document)=>el.querySelector(s);
const el=(t,a={},...c)=>{const n=document.createElement(t);for(const k in a){if(k==="class")n.className=a[k];else if(k==="html")n.innerHTML=a[k];else if(k.startsWith("on"))n.addEventListener(k.slice(2),a[k]);else n.setAttribute(k,a[k]);}c.flat().forEach(x=>n.append(x&&x.nodeType?x:document.createTextNode(x??"")));return n;};

/* ---------- storage ---------- */
const LS={key:"koh_ray_api_key",theme:"koh_ray_theme",lang:"koh_ray_lang",hist:"koh_ray_history"};
const store={
  get key(){return (localStorage.getItem(LS.key)||"").trim();},
  set key(v){v?localStorage.setItem(LS.key,v.trim()):localStorage.removeItem(LS.key);},
  get theme(){return localStorage.getItem(LS.theme)||"orange";},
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
function toast(msg,err){clearTimeout(toastT);let t=$(".toast");if(t)t.remove();t=el("div",{class:"toast"+(err?" err":"")},msg);document.body.append(t);toastT=setTimeout(()=>t.remove(),4200);}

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
function isRetryable(e){const s=((e&&e.message)||"").toLowerCase();return s.includes("429")||s.includes("resource_exhausted")||s.includes("quota")||s.includes("rate")||s.includes("overload")||s.includes("unavailable")||s.includes("503")||s.includes("500");}
function isModelGone(e){const s=((e&&e.message)||"").toLowerCase();return s.includes("not_found")||s.includes("404")||s.includes("not found")||s.includes("no longer")||s.includes("deprecat")||s.includes("permission_denied")||s.includes("403")||s.includes("invalid_argument")||s.includes("400");}

async function generateImages({parts,modelId="pro",aspect=null,resolution="2K"}){
  const m=D.models.find(x=>x.id===modelId)||D.models[0];
  const cfg={responseModalities:["IMAGE"]};
  const ar=aspectRatio(aspect);const ic={imageSize:imgSize(resolution)};if(ar)ic.aspectRatio=ar;cfg.imageConfig=ic;
  let lastErr;const delays=[15,30,45];
  for(let attempt=0;attempt<=3;attempt++){
    let retryable=false;
    for(const model of m.chain){
      try{const j=await callModel(model,parts,cfg);const imgs=extractImages(j);
        if(imgs.length)return imgs;
        lastErr=new Error("Mô hình không trả về ảnh. Thử lại hoặc đổi prompt/model.");retryable=true;
      }catch(e){lastErr=e;if(isModelGone(e))continue;if(isRetryable(e)){retryable=true;}else throw e;}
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
  const drop=el("div",{class:"drop"},el("div",{class:"big"},"🖼"),el("div",{},"Kéo thả hoặc nhấp để tải ảnh"),el("div",{class:"muted"},"PNG, JPG, WEBP"));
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
function showLoading(msg){const s=stageEl();s.innerHTML="";s.append(el("div",{class:"loading"},el("div",{class:"spin"}),el("div",{},msg||"Đang tạo ảnh… có thể mất 20–60 giây.")));}
function showResults(urls){
  const s=stageEl();s.innerHTML="";
  const grid=el("div",{class:"results"});
  urls.forEach((u,i)=>{grid.append(el("div",{class:"rcard"},el("img",{src:u,onclick:()=>lightbox(u)}),el("div",{class:"bar"},el("button",{class:"btn sm ghost",onclick:()=>lightbox(u)},"Phóng to"),el("button",{class:"btn sm",onclick:()=>download(u)},"Tải"))));});
  s.append(grid);
  store.pushHist(urls);renderHistory();
}
function showEmpty(msg){const s=stageEl();s.innerHTML="";s.append(el("div",{class:"empty"},msg||"Kết quả sẽ hiển thị ở đây."));}
function showError(e){const s=stageEl();s.innerHTML="";const msg=friendlyError(e);s.append(el("div",{class:"empty err"},msg));toast(msg,true);}
function friendlyError(e){const m=((e&&e.message)||String(e)).toLowerCase();
  if(m==="no_key"||m.includes("no_key"))return "Chưa có khóa API. Bấm nút Khóa API ở góc trên để dán khóa Gemini của mr Hiệp.";
  if(m.includes("api key not valid")||m.includes("api_key_invalid")||m.includes("invalid")&&m.includes("key")||m.includes("unauthenticated")||m.includes("401"))return "Khóa API không hợp lệ hoặc đã hết hạn. Tạo khóa mới tại aistudio.google.com/apikey rồi cập nhật.";
  if(m.includes("429")||m.includes("quota")||m.includes("resource_exhausted"))return "Đã chạm giới hạn theo ngày/phút của Google. Vui lòng đợi hoặc đổi sang model nhẹ hơn.";
  if(m.includes("permission")||m.includes("403"))return "Khóa không có quyền dùng model này. Model Nano Banana Pro cần tài khoản API có bật tính phí.";
  if(m.includes("failed to fetch")||m.includes("networkerror"))return "Không kết nối được tới Google. Kiểm tra mạng.";
  return (e&&e.message)||"Đã xảy ra lỗi. Vui lòng thử lại.";
}
let lbEl;
function lightbox(u){if(lbEl)lbEl.remove();lbEl=el("div",{class:"lightbox",onclick:()=>lbEl.remove()},el("img",{src:u}));document.body.append(lbEl);}

function renderHistory(){const h=$("#hist");if(!h)return;const items=store.hist;h.innerHTML="";if(!items.length){h.append(el("span",{class:"muted"},"Chưa có lịch sử (lưu trên máy này)."));return;}items.forEach(it=>h.append(el("img",{src:it.u,onclick:()=>lightbox(it.u)})));}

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
  const up=uploader(cfg.uploadLabel||"Tải lên ảnh",{multiple:cfg.multiple,onChange:()=>updatePrompt()});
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

  const genBtn=el("button",{class:"btn",style:"width:100%;margin-top:14px;padding:.7rem",onclick:run},cfg.genLabel||"Tạo Ảnh Thực Tế");
  async function run(){
    if(S.busy)return;if(!store.key){openKeyModal();return;}
    const files=up._state.files;
    if(cfg.requireImage!==false&&!files.length){toast("Vui lòng tải lên ít nhất 1 ảnh.",true);return;}
    const prompt=composed();if(!prompt){toast("Prompt đang trống.",true);return;}
    S.busy=true;genBtn.disabled=true;showLoading();
    try{
      const baseParts=[];files.forEach(f=>baseParts.push({inlineData:f.inlineData}));
      if(ref&&ref._state.files[0])baseParts.push({inlineData:ref._state.files[0].inlineData});
      baseParts.push({text:prompt});
      const got=[];showLoading(`Đang tạo ảnh (0/${opts.count})…`);
      for(let i=0;i<opts.count;i++){showLoading(`Đang tạo ảnh (${i}/${opts.count})…`);const imgs=await generateImages({parts:baseParts,modelId:opts.modelId,aspect:opts.aspect,resolution:opts.resolution});if(imgs[0])got.push(imgs[0]);}
      if(!got.length)throw new Error("Không tạo được ảnh nào.");
      showResults(got);
    }catch(e){showError(e);}finally{S.busy=false;genBtn.disabled=false;}
  }

  const detect=cfg.allowDetect?el("button",{class:"btn ghost sm",style:"margin-top:8px",onclick:async()=>{
    if(!store.key){openKeyModal();return;}const f=up._state.files[0];if(!f){toast("Tải ảnh trước khi dò mô tả.",true);return;}
    toast("Đang dò mô tả từ ảnh…");try{const t=await generateText("Bạn là chuyên gia viết prompt render kiến trúc. Viết MỘT đoạn tiếng Việt 60–120 từ mô tả công trình trong ảnh (loại công trình, hình khối, vật liệu, chi tiết). KHÔNG mô tả ánh sáng, KHÔNG mô tả màu sắc. Chỉ trả về đoạn văn.",[{inlineData:f.inlineData}]);extra.value=t;updatePrompt();toast("Đã dò xong, prompt đã được bổ sung.");}catch(e){toast(friendlyError(e),true);}
  }},"Dò mô tả từ ảnh"):null;

  const col=el("div",{});
  col.append(el("div",{class:"card"},el("h2",{},"1. "+(cfg.step1||"Tải Lên Ảnh")),up,detect||""));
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
  const btn=el("button",{class:"btn",style:"width:100%;margin-top:12px",onclick:async()=>{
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
  if(cfg.presets){presetBox.append(seg("Preset",cfg.presets.map(p=>({value:p.f,label:p.k})),null,v=>{txt.value=v;}));}
  const model=cfg.resolution===false?null:selectFld("Model",D.models.map(m=>({value:m.id,label:m.label})),{value:"pro"});
  const res=cfg.resolution===false?null:selectFld("Độ phân giải",D.doPhanGiai,{value:"2K"});
  const btn=el("button",{class:"btn",style:"width:100%;margin-top:12px",onclick:async()=>{
    if(!store.key){openKeyModal();return;}
    const f=up._state.files;if(cfg.requireImage!==false&&!f.length){toast("Tải ảnh trước.",true);return;}
    const instruction=(cfg.prefix?cfg.prefix+" ":"")+txt.value.trim();
    if(!instruction.trim()&&cfg.requirePrompt!==false){toast("Nhập mô tả.",true);return;}
    showLoading();try{const parts=[];f.forEach(x=>parts.push({inlineData:x.inlineData}));if(up2&&up2._state.files[0])parts.push({inlineData:up2._state.files[0].inlineData});parts.push({text:instruction||cfg.defaultPrompt||"Cải thiện ảnh."});
      const imgs=await generateImages({parts,modelId:model?model._select.value:"pro",resolution:res?res._select.value:"2K"});showResults(imgs);}catch(e){showError(e);}
  }},cfg.genLabel||"Thực Hiện");
  col.append(el("div",{class:"card"},el("h2",{},cfg.title||"Công cụ"),cfg.desc?el("div",{class:"muted",style:"margin-bottom:10px"},cfg.desc):"",up,up2||"",presetBox,el("label",{class:"fld"},"Mô tả"),txt,model?el("div",{class:"row",style:"margin-top:10px"},model,res):"",btn,cfg.note?el("div",{class:"note"},cfg.note):""));
  return col;
}

/* ---------- detect prompt tool ---------- */
function detectTool(){
  const col=el("div",{});
  const up=uploader("Tải lên ảnh",{multiple:false,onChange:()=>{}});
  const out=el("textarea",{placeholder:'Kết quả dò prompt sẽ hiện ở đây…',style:"min-height:160px"});
  const btn=el("button",{class:"btn",style:"width:100%;margin-top:12px",onclick:async()=>{
    if(!store.key){openKeyModal();return;}const f=up._state.files[0];if(!f){toast("Tải ảnh trước.",true);return;}
    out.value="Đang phân tích…";try{const t=await generateText("Bạn là chuyên gia viết prompt render kiến trúc. Phân tích ảnh và trả về prompt mô tả công trình bằng tiếng Việt (bắt đầu bằng 'Ảnh chụp thực tế...'), gồm loại công trình, hình khối, vật liệu, chi tiết kiến trúc. Chỉ trả về đoạn văn.",[{inlineData:f.inlineData}]);out.value=t;}catch(e){out.value="";toast(friendlyError(e),true);}
  }},"Dò Prompt");
  col.append(el("div",{class:"card"},el("h2",{},"Dò Prompt"),el("div",{class:"muted",style:"margin-bottom:10px"},"AI phân tích ảnh và trả về prompt mô tả công trình."),up,btn,el("label",{class:"fld"},"Kết quả"),out,el("button",{class:"btn ghost sm",style:"margin-top:8px",onclick:()=>{navigator.clipboard&&navigator.clipboard.writeText(out.value);toast("Đã sao chép.");}},"Sao chép")));
  return col;
}

/* ---------- diagram tool ---------- */
function diagramTool(){
  const col=el("div",{});
  const up=uploader("Ảnh công trình (phối cảnh/sketch)",{multiple:false,onChange:()=>{}});
  const style=selectFld("Phong cách trình bày",D.diagramStyles,{value:D.diagramStyles[0]});
  const boardBox=el("div",{});
  let board=D.diagramBoards[0].id;
  boardBox.append(seg("Loại board",D.diagramBoards.map(b=>({value:b.id,label:b.name})),board,v=>board=v));
  const btn=el("button",{class:"btn",style:"width:100%;margin-top:12px",onclick:async()=>{
    if(!store.key){openKeyModal();return;}const f=up._state.files[0];if(!f){toast("Tải ảnh công trình trước.",true);return;}
    const b=D.diagramBoards.find(x=>x.id===board);
    showLoading("Đang dựng bảng trình bày…");try{const imgs=await generateImages({parts:[{inlineData:f.inlineData},{text:`Tạo một bảng trình bày kiến trúc (${b.name}): ${b.desc} Phong cách ${style._select.value}. Giữ nguyên thiết kế công trình trong ảnh. Bố cục chuyên nghiệp, có phối cảnh chính, chú thích và layout. No watermark.`}],modelId:"pro",aspect:"3:4",resolution:"2K"});showResults(imgs);}catch(e){showError(e);}
  }},"Tạo Board");
  col.append(el("div",{class:"card"},el("h2",{},"Diagram — Bảng Kiến Trúc"),up,boardBox,style,btn,el("div",{class:"note"},"Các board được dựng bằng một lần gọi tạo ảnh. Có thể tạo lại nhiều lần để chọn bản ưng ý.")));
  return col;
}

/* ---------- MODE ROUTER ---------- */
function renderStudioBody(){
  const body=$("#body");body.innerHTML="";
  const sub=$("#subnav");sub.innerHTML="";sub.classList.add("hidden");
  function makeGrid(left,rightExtra){
    const stage=el("div",{class:"stage",id:"stage"});showEmptyInto(stage);
    const right=el("div",{},stage,el("div",{class:"card",style:"margin-top:16px"},el("h2",{},"Lịch Sử (trên máy này)"),el("div",{class:"hist",id:"hist"})));
    body.append(el("div",{class:"grid"},el("div",{},left,rightExtra||""),right));
    renderHistory();
  }
  function showEmptyInto(s){s.append(el("div",{class:"empty"},"Kết quả render sẽ hiển thị ở đây."));}

  if(S.mode==="render"){
    sub.classList.remove("hidden");
    const subs=[["exterior","Render Ngoại Thất"],["interior","Render Nội Thất"],["fnb","Render F&B"],["vr360","Render VR 360"],["floorplan","Floorplan to 3D"],["masterplan","Masterplan to 3D"]];
    subs.forEach(([id,label])=>sub.append(el("button",{class:(S.sub===id?"on":""),onclick:()=>{S.sub=id;renderStudioBody();}},label)));
    let left,angle;
    if(S.sub==="exterior"){left=renderPanel({step1:"Tải Lên Ảnh Ngoại Thất",uploadLabel:"Ảnh phối cảnh/model 3D ngoại thất",allowDetect:true,buildOptions:extOptions});angle=anglePanel(D.gocChupExt);}
    else if(S.sub==="interior"){left=renderPanel({step1:"Tải Lên Ảnh Nội Thất",uploadLabel:"Ảnh phối cảnh/model 3D nội thất",allowDetect:true,buildOptions:intOptions});angle=anglePanel(D.gocChupInt);}
    else if(S.sub==="fnb"){left=renderPanel({step1:"Tải Lên Ảnh Quán F&B",uploadLabel:"Ảnh mặt tiền/phối cảnh quán",allowDetect:true,buildOptions:fnbOptions});angle=anglePanel(D.gocChupExt);}
    else if(S.sub==="masterplan"){left=renderPanel({step1:"Tải Lên Masterplan",uploadLabel:"Ảnh mặt bằng tổng thể / phối cảnh quy hoạch",buildOptions:masterplanOptions});}
    else if(S.sub==="vr360"){left=toolImagePrompt({title:"Render VR 360",desc:"Tạo ảnh panorama 360° tương tác (ảnh phẳng dạng equirectangular).",uploadLabel:"Ảnh render/chụp (tùy chọn)",requireImage:false,prefix:"Tạo ảnh panorama 360 độ (equirectangular, tỷ lệ 2:1) của không gian kiến trúc:",placeholder:"Mô tả không gian 360…",genLabel:"Render VR 360"});}
    else if(S.sub==="floorplan"){left=toolImagePrompt({title:"Floorplan to 3D",desc:"Chuyển bản vẽ mặt bằng 2D thành phối cảnh 3D.",uploadLabel:"Ảnh mặt bằng (floorplan)",prefix:"Chuyển bản vẽ mặt bằng 2D này thành phối cảnh 3D chân thực, giữ đúng bố cục phòng và kích thước.",placeholder:"Phong cách, vật liệu, nội thất mong muốn…",genLabel:"Chuyển sang 3D"});}
    makeGrid(left,angle);
  }
  else if(S.mode==="improve"){makeGrid(toolImagePrompt({title:"Cải Thiện Render",desc:"Nâng cấp một ảnh render cho chân thực, sắc nét hơn, giữ nguyên thiết kế.",uploadLabel:"Ảnh render cần cải thiện",prefix:"Cải thiện ảnh render này thành ảnh chụp thực tế chất lượng cao, giữ nguyên 100% thiết kế, bố cục, vật liệu và góc máy; chỉ nâng chất lượng, độ chân thực và chi tiết.",requirePrompt:false,defaultPrompt:"Cải thiện độ chân thực.",placeholder:"Yêu cầu thêm (tùy chọn)…",genLabel:"Cải Thiện"}));}
  else if(S.mode==="redesign"){makeGrid(toolImagePrompt({title:"Redesign",desc:"Thiết kế lại công trình theo phong cách mới, giữ khối tổng thể.",uploadLabel:"Ảnh công trình hiện trạng",prefix:"Thiết kế lại (redesign) công trình trong ảnh, giữ vị trí và khối tổng thể nhưng đổi phong cách theo mô tả:",placeholder:"Phong cách/vật liệu mới mong muốn…",genLabel:"Redesign"}));}
  else if(S.mode==="detect"){makeGrid(detectTool());}
  else if(S.mode==="upscale"){makeGrid(toolImagePrompt({title:"Upscale",desc:"Tăng độ phân giải và chi tiết của ảnh.",uploadLabel:"Ảnh cần upscale",prefix:"Tăng độ phân giải và chi tiết của ảnh này lên mức cao nhất, giữ nguyên hoàn toàn nội dung, bố cục và màu sắc; làm nét kết cấu và vật liệu.",requirePrompt:false,defaultPrompt:"Upscale.",placeholder:"(không bắt buộc)",genLabel:"Upscale"}));}
  else if(S.mode==="sync"){
    sub.classList.remove("hidden");
    D.syncModes.forEach((m,i)=>sub.append(el("button",{class:(S.sub2===i||(!S.sub2&&i===0)?"on":""),onclick:()=>{S.sub2=i;renderStudioBody();}},m)));
    const i=S.sub2||0;const name=D.syncModes[i];
    makeGrid(toolImagePrompt({title:name,desc:"Tạo bộ ảnh đồng bộ nhiều góc/khung từ một ảnh gốc, giữ nhất quán công trình.",uploadLabel:"Ảnh gốc",prefix:`Dựa trên ảnh gốc, tạo một ảnh theo yêu cầu "${name}", giữ nhất quán công trình, vật liệu và phong cách. Nếu là scene 3x3/4x4 thì gộp thành một lưới ảnh.`,placeholder:"Mô tả bộ ảnh đồng bộ…",genLabel:"Tạo Đồng Bộ"}));
  }
  else if(S.mode==="edit"){
    sub.classList.remove("hidden");
    D.editModes.forEach((m,i)=>sub.append(el("button",{class:((S.sub2||0)===i?"on":""),onclick:()=>{S.sub2=i;renderStudioBody();}},m)));
    const i=S.sub2||0;const name=D.editModes[i];
    const second=/Thay Thế|Thêm Đối Tượng|Đổi Vật Liệu/.test(name);
    makeGrid(toolImagePrompt({title:"Chỉnh sửa — "+name,desc:"Chỉnh sửa ảnh theo yêu cầu, giữ phần còn lại không đổi.",uploadLabel:"Ảnh gốc",second:second,secondLabel:"Ảnh tham chiếu (model/vật liệu/đối tượng)",prefix:`Chỉnh sửa ảnh theo yêu cầu "${name}". Chỉ thay đổi đúng phần được mô tả, giữ nguyên phần còn lại, ánh sáng và góc máy.`,placeholder:"Mô tả thay đổi…",genLabel:"Thực Hiện Thay Đổi"}));
  }
  else if(S.mode==="light"){
    sub.classList.remove("hidden");
    const tabs=[["ext","Ngoại Thất"],["int","Nội Thất"]];let lt=S.sub3||"ext";
    tabs.forEach(([id,l])=>sub.append(el("button",{class:(lt===id?"on":""),onclick:()=>{S.sub3=id;renderStudioBody();}},l)));
    makeGrid(toolImagePrompt({title:"Ánh Sáng — "+(lt==="ext"?"Ngoại Thất":"Nội Thất"),desc:"Đổi/điều chỉnh ánh sáng cho ảnh, giữ nguyên công trình.",uploadLabel:"Ảnh render/chụp",presets:lt==="ext"?D.lightExt:D.lightInt,prefix:"Giữ nguyên hoàn toàn công trình, vật liệu, bố cục và góc máy. Chỉ thay đổi ánh sáng thành:",placeholder:"Mô tả ánh sáng (hoặc chọn preset ở trên)…",genLabel:"Đổi Ánh Sáng"}));
  }
  else if(S.mode==="diagram"){makeGrid(diagramTool());}
  else if(S.mode==="utilities"){
    const grid2=el("div",{});
    const list=el("div",{class:"card"},el("h2",{},"Tiện Ích Khác"));
    D.utilities.forEach(u=>{list.append(el("div",{style:"padding:10px;border-bottom:1px solid var(--b1)"},el("div",{style:"font-weight:600"},u.name),el("div",{class:"muted"},u.desc),el("button",{class:"btn sm",style:"margin-top:6px",onclick:()=>{S.util=u.id;renderStudioBody();}},"Mở")));});
    if(!S.util){body.append(list);return;}
    const u=D.utilities.find(x=>x.id===S.util);
    const cfg={title:u.name,desc:u.desc,uploadLabel:"Ảnh đầu vào"};
    if(u.id==="fnb_logo"){cfg.requireImage=false;cfg.prefix="Thiết kế logo cho thương hiệu F&B theo mô tả (tạo 4 phương án trong 1 ảnh lưới 2x2):";cfg.placeholder="Tên thương hiệu, phong cách, màu, slogan…";}
    else if(u.id==="map3d"){cfg.prefix="Chuyển ảnh chụp Google Map này thành phối cảnh 3D trên không chân thực của khu vực.";}
    else if(u.id==="insert"){cfg.second=true;cfg.secondLabel="Ảnh công trình cần chèn";cfg.prefix="Ghép công trình (ảnh 2) vào ảnh hiện trạng (ảnh 1) một cách chân thực, đúng tỷ lệ, ánh sáng và phối cảnh.";}
    else if(u.id==="furnish"){cfg.second=true;cfg.secondLabel="Ảnh đồ nội thất";cfg.prefix="Ghép đồ nội thất (ảnh 2) vào phòng trống (ảnh 1) chân thực, đúng tỷ lệ và ánh sáng.";}
    else if(u.id==="floorcolor"){cfg.prefix="Tô màu và thêm chất liệu cho bản vẽ mặt bằng đen trắng này theo phong cách mô tả, giữ đúng bố cục.";}
    else if(u.id==="restyle"){cfg.prefix="Giữ nguyên bố cục phòng gốc, chỉ đổi phong cách nội thất thành:";}
    else if(u.id==="mood"){cfg.prefix="Từ ảnh sketch này tạo một phiên bản render có mood ánh sáng theo mô tả (sáng/trưa/chiều/tối).";}
    else if(u.id==="tour"){cfg.prefix="Từ ảnh render 3D này, tạo một khung nhìn mới như đang di chuyển camera trong không gian (pan/zoom/orbit) theo mô tả.";}
    else if(u.id==="fnb_mockup"){cfg.second=true;cfg.secondLabel="Logo thương hiệu";cfg.prefix="In logo/nhận diện thương hiệu (ảnh 2) lên vật phẩm trong ảnh 1 (ly, túi, hộp, menu, đồng phục, biển hiệu) một cách chân thực.";}
    const back=el("button",{class:"btn ghost sm",style:"margin-bottom:10px",onclick:()=>{S.util=null;renderStudioBody();}},"← Danh sách tiện ích");
    grid2.append(back,toolImagePrompt(cfg));
    makeGrid(grid2);
  }
}

/* ---------- key modal ---------- */
function openKeyModal(){
  const input=el("input",{type:"text",placeholder:"Dán khóa Gemini API (AIza…)",value:store.key});
  const box=el("div",{class:"box"},
    el("h3",{},"Khóa API Gemini"),
    el("div",{class:"muted",style:"margin-bottom:10px"},"App này gọi thẳng Google bằng khóa cá nhân của mr Hiệp — không qua máy chủ trung gian nào. Khóa chỉ lưu trên trình duyệt này."),
    el("label",{class:"fld"},"Khóa API"),input,
    el("div",{class:"note"},"Tạo khóa tại aistudio.google.com/apikey. Model Nano Banana Pro cần tài khoản API có bật tính phí (Google không cho dùng quota Flow qua API)."),
    el("div",{class:"row",style:"margin-top:14px"},
      el("button",{class:"btn ghost",onclick:()=>modal.remove()},"Đóng"),
      el("button",{class:"btn",onclick:()=>{store.key=input.value;modal.remove();toast(store.key?"Đã lưu khóa API.":"Đã xoá khóa.");}},"Lưu")
    )
  );
  const modal=el("div",{class:"modal",onclick:e=>{if(e.target===modal)modal.remove();}},box);
  document.body.append(modal);
}

/* ---------- theme / lang ---------- */
const THEMES=[["dark","#111827"],["light","#e2e8f0"],["beach","#06b6d4"],["orange","#ea580c"],["green","#10b981"],["christmas","#dc2626"],["tet","#eab308"]];
function applyTheme(t){document.body.className="theme-"+t;store.theme=t;}

/* ---------- top-level render ---------- */
function renderLanding(){
  const app=$("#app");app.innerHTML="";
  const themes=el("div",{class:"themes"});
  THEMES.forEach(([id,c])=>themes.append(el("button",{class:"swatch"+(store.theme===id?" on":""),style:`background:${c}`,title:id,onclick:()=>{applyTheme(id);renderLanding();}})));
  app.append(el("div",{class:"landing fade"},
    el("h1",{class:"mont"},"KOH",el("span",{class:"ray"}," RAY")),
    el("div",{class:"tag"},"Studio render kiến trúc bằng AI"),
    el("button",{class:"enter",onclick:()=>{S.entered=true;renderStudio();}},"Vào App ",el("span",{style:"font-size:1.4em"},"›")),
    themes
  ));
}
function renderStudio(){
  const app=$("#app");app.innerHTML="";
  const modes=[["render","Render"],["improve","Cải Thiện"],["redesign","Redesign"],["detect","Dò Prompt"],["upscale","Upscale"],["sync","Đồng Bộ"],["edit","Chỉnh sửa"],["light","Ánh Sáng"],["diagram","Diagram"],["utilities","Tiện Ích"]];
  const nav=el("nav",{class:"mode"});
  modes.forEach(([id,l])=>nav.append(el("button",{class:(S.mode===id?"on":""),onclick:()=>{S.mode=id;S.sub2=0;S.util=null;if(id==="render"&&!["exterior","interior","fnb","vr360","floorplan","masterplan"].includes(S.sub))S.sub="exterior";renderStudio();}},l)));
  const header=el("header",{class:"top"},
    el("div",{class:"hl"},
      el("button",{class:"iconbtn",title:"Về trang bìa",onclick:()=>{S.entered=false;renderLanding();}},"‹"),
      el("button",{class:"iconbtn",title:"Đổi ngôn ngữ (hiện tại: VI)",onclick:()=>toast("Bản này ưu tiên tiếng Việt.")},store.lang.toUpperCase())
    ),
    el("div",{class:"brand"},el("h1",{class:"mont"},"KOH",el("span",{class:"ray"}," RAY"),el("span",{}," STUDIO")),el("div",{class:"sub"},"Render kiến trúc bằng AI")),
    el("div",{class:"hr"},
      el("span",{class:"pill"},store.key?"● Đã có khóa":"○ Chưa có khóa"),
      el("button",{class:"btn ghost sm",onclick:openKeyModal},"Khóa API"),
      themeMenuBtn()
    )
  );
  const wrap=el("div",{class:"wrap fade"},header,nav,el("nav",{class:"sub",id:"subnav"}),el("div",{id:"body"}));
  app.append(wrap);
  renderStudioBody();
}
function themeMenuBtn(){
  const btn=el("button",{class:"btn ghost sm",onclick:()=>{const i=THEMES.findIndex(t=>t[0]===store.theme);const next=THEMES[(i+1)%THEMES.length][0];applyTheme(next);toast("Chủ đề: "+next);}},"Chủ đề");
  return btn;
}

/* ---------- boot ---------- */
applyTheme(store.theme);
renderLanding();
if(!store.key){/* first-run hint */ setTimeout(()=>toast("Mẹo: bấm 'Vào App' → 'Khóa API' để dán khóa Gemini trước khi render."),800);}
})();
