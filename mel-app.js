/*! MelApp — Aircraft Malfunction Status (MEL · CDL · NEF 한 화면 + DEFER status + CMS Warning)
 *  의존: ecam-mel.js, (원본 페이지 표시 시) pdf.min.js + pdf.worker.min.js */
(function(root){
"use strict";
var CSS=".mapp{--bg:#f3f4f6;font:16px/1.4 system-ui,-apple-system,'Noto Sans KR',sans-serif;background:var(--bg);min-height:100vh;overflow-x:hidden}"+
"@media (prefers-color-scheme:dark){:root:not([data-theme=light]) .mapp{--bg:#0f1115}}:root[data-theme=dark] .mapp{--bg:#0f1115}"+
".mapp *{box-sizing:border-box}"+
".mapp .stt{font-size:16px;font-weight:800;margin:0 0 8px}"+
".mapp .sec{padding:4px 16px 0}"+
".mapp .sep{border:0;border-top:1px solid var(--ln);margin:12px 16px}"+
".mapp .dl[hidden]{display:none}"+
".mapp .nefn{display:inline-block;min-width:76px;font-weight:800;font-variant-numeric:tabular-nums;color:var(--gr)}"+
".mapp .nefd{display:block;font-weight:500;font-size:15px;line-height:1.45}"+
".mapp .nefd em{font-style:normal;color:var(--ac);font-weight:700}"+
".mapp .nefc{display:block;font-size:12px;color:var(--sub);margin-top:2px}"+
".mapp .nefr{background:var(--card);border-radius:12px;margin:0 16px 8px;padding:11px 12px;display:flex;gap:10px;align-items:flex-start}"+
".mapp .nefr .nefd{flex:1;min-width:0}"+
".mapp .cdlb{margin:0 0 10px}.mapp .cdlv{background:#fff;border-radius:6px;padding:4px}.mapp .cdlv canvas{display:block;width:100%;height:auto}"+
".mapp .cdlt{white-space:pre;overflow-x:auto;font-size:12px;background:var(--card);border-radius:8px;padding:8px}"+
".mapp .cdlh{font-size:13px;color:var(--sub);margin:4px 2px}"+
// ---- DEFER / CMS (글자 작게, 제목+버튼 한 줄)
".mapp .df{padding:0 16px}.mapp .dh{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:nowrap}"+
".mapp .dh b{font-size:16px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}"+
".mapp .dbtn{flex:none;background:#21a838;color:#fff;border:0;border-radius:16px;padding:6px 13px;font:700 13px system-ui,-apple-system,sans-serif;white-space:nowrap}.mapp .dbtn[disabled]{opacity:.8}"+
".mapp .dstat{color:var(--sub);font-weight:600;font-size:12px;margin:6px 0 8px;overflow-wrap:anywhere}"+
".mapp .chips2{display:flex;gap:6px;overflow-x:auto;padding:2px 0 6px;touch-action:pan-x pan-y}.mapp .chips2 .chip2{flex:1 1 0;min-width:0}"+
".mapp .chip2{border:2px solid #999;color:var(--sub);background:var(--card);border-radius:14px;padding:6px 6px;font:700 13px system-ui,-apple-system,sans-serif;cursor:pointer;white-space:nowrap}"+
".mapp .chip2.has{border-color:var(--gr);color:var(--tx)}.mapp .chip2.open{background:var(--gr);border-color:var(--gr);color:#fff}"+
".mapp .dcard{background:var(--card);border-radius:14px;padding:9px 11px;margin:4px 0 10px}"+
".mapp .dcard h4{display:flex;justify-content:space-between;margin:0 0 6px;padding-bottom:5px;border-bottom:1.5px solid var(--ln);font-size:13px}.mapp .dcard h4 span{color:var(--gr);font-weight:800}"+
".mapp .dit{padding:8px 0;border-bottom:1px solid var(--ln)}.mapp .dit:last-child{border-bottom:0}.mapp .dit .mal{font-weight:800;font-size:14px;margin-bottom:5px;overflow-wrap:anywhere}"+
".mapp .dg{display:grid;grid-template-columns:repeat(3,1fr);gap:5px 8px}.mapp .dg i{display:block;font-style:normal;color:var(--sub);font-size:10px;font-weight:600;text-transform:uppercase}.mapp .dg div{font-weight:700;font-size:12px;overflow-wrap:anywhere}"+
".mapp .mbtn{background:var(--card);border:2px solid var(--gr);color:var(--tx);border-radius:12px;padding:5px 12px;font:700 12px system-ui,-apple-system,sans-serif;margin-top:8px}.mapp .mbtn.on{background:var(--gr);color:#fff}"+
".mapp .mp{margin-top:6px;font-size:13px}"+
".mapp .wgh{display:flex;justify-content:space-between;gap:8px;padding:8px 2px;border-bottom:1px solid var(--ln);font-weight:700;font-size:13px;cursor:pointer}.mapp .wgh small{color:var(--sub);font-weight:500;font-size:11px}"+
".mapp .wr{padding:6px 0 6px 9px;border-left:3px solid var(--gr);margin:6px 0 8px 2px}.mapp .wd{font-weight:800;font-size:12px;color:var(--gr)}.mapp .wm{font-size:12px;font-weight:700;margin:2px 0;overflow-wrap:anywhere}.mapp .wm small{font-weight:500;color:var(--sub)}"+
".mapp .wl{font-size:12px;margin:2px 0;white-space:pre-wrap;overflow-wrap:anywhere}.mapp .wl i{font-style:normal;color:var(--sub);font-size:10px;font-weight:700;text-transform:uppercase;margin-right:5px}"+
".mapp .pri{display:inline-block;border-radius:10px;padding:2px 8px;margin-right:5px;font-weight:800;font-size:11px;color:#fff;background:#888}.mapp .pri.high{background:#d93636}.mapp .pri.medium{background:#e08a00}.mapp .pri.low{background:#6b7280}"+
".mapp .gcard{margin:8px 16px 12px;border:1px solid var(--ln);border-radius:12px;background:var(--card);padding:10px 12px}.mapp .gh{display:flex;align-items:center;gap:10px}.mapp .gh b{flex:1;font-size:14px}.mapp .gs{font-size:12px;color:var(--sub)}"+
".mapp .gh button,.mapp .gbs button{background:var(--gr);color:#fff;border:0;border-radius:10px;padding:7px 12px;font:700 13px system-ui}.mapp .gb{margin-top:8px}.mapp .gx{font-size:12px;color:var(--sub);margin-bottom:6px}"+
".mapp .gi{width:100%;padding:10px;border-radius:10px;border:1px solid var(--ln);background:var(--bg);color:var(--tx);font-size:14px}.mapp .gbs{display:flex;gap:8px;margin-top:8px}.mapp .gm{font-size:12px;margin-top:6px;color:var(--sub);overflow-wrap:anywhere}"+
".mapp .opl,.mapp .cdlt,.mapp .tw,.mapp .chips2{touch-action:pan-x pan-y}"+
".mapp{touch-action:pan-y pinch-zoom}"+
".mapp .fix{position:sticky;top:env(safe-area-inset-top,0px);z-index:30;background:var(--bg)}"+
".mapp .top2{padding:10px 16px 8px}.mapp .top2 h1{font-size:clamp(15px,4.6vw,20px);margin:0 0 8px;white-space:nowrap}"+
".mapp .hrow{display:flex;gap:8px}.mapp .hrow .fld{margin:0;flex:1.6;min-width:0;padding:0 10px}.mapp .hrow .fld.tl{flex:1}.mapp .hrow .fld input{padding:10px 0;font-size:15px}"+
".mapp .tabs4{display:flex;background:#000}.mapp .tabs4 button{flex:1;background:none;border:0;color:#8a8a8a;font:700 14px system-ui,-apple-system,sans-serif;padding:11px 2px;white-space:nowrap;cursor:pointer}"+
".mapp .tabs4 button.on{color:#fff;box-shadow:inset 0 -3px 0 #21a838}.mapp .tabs4 button i{font-style:normal;font-size:12px;background:#333;color:#bbb;border-radius:10px;padding:1px 7px;margin-left:3px}.mapp .tabs4 button i.hot{background:#21a838;color:#fff}"+
".mapp section[hidden]{display:none}"+
".mapp .dcard{scroll-margin-top:132px}"+
".mapp .att{margin:8px 16px;border:1px solid var(--ln);border-radius:12px;background:var(--card);padding:8px 10px}.mapp .att-t{background:none;border:0;color:var(--tx);font:700 13px system-ui,-apple-system,sans-serif;padding:4px 0;width:100%;text-align:left;display:flex;justify-content:space-between;align-items:center}.mapp .att-b[hidden]{display:none}"+
".mapp .arow{display:flex;align-items:center;gap:8px;padding:7px 0;border-top:1px solid var(--ln)}.mapp .ai{flex:1;min-width:0}.mapp .ai b{display:block;font-size:13px}.mapp .as{display:block;font-size:11px;color:var(--sub);overflow-wrap:anywhere}"+
".mapp .ab{flex:none;background:var(--gr);color:#fff;border-radius:10px;padding:6px 12px;font:700 12px system-ui;cursor:pointer}.mapp .ab input{display:none}.mapp .apg{margin-top:6px}.mapp .apg[hidden]{display:none}.mapp .apg span{font-size:12px;color:var(--sub)}"+
".mapp .bar{height:8px;border-radius:4px;background:var(--ln);overflow:hidden}.mapp .bar i{display:block;height:100%;width:0;background:var(--gr);transition:width .2s}"+
".mapp .aer{font-size:12px;margin-top:6px;overflow-wrap:anywhere}.mapp .areset{background:none;border:0;color:var(--sub);font:600 11px system-ui;text-decoration:underline;padding:8px 0 2px}"+
".mapp .wr{padding:8px 0 8px 10px;border-left:3px solid var(--gr);margin:8px 0 10px 2px}.mapp .wtop{display:flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:14px}.mapp .wsp{flex:1}"+
".mapp .wk{font-weight:800;font-size:13px;color:var(--sub)}.mapp .wtop b,.mapp .wl2 b{font-weight:800}.mapp .wed{font-size:11px;color:var(--ac);font-weight:700}"+
".mapp .wbt{background:var(--card);border:1.5px solid var(--gr);color:var(--tx);border-radius:10px;padding:3px 10px;font:700 12px system-ui}"+
".mapp .wl2{font-size:14px;margin:3px 0;white-space:pre-wrap;overflow-wrap:anywhere}.mapp .wn{font-weight:500}"+
".mapp .wedit label,.mapp .wnoteform label{display:block;font-size:12px;font-weight:800;color:var(--sub);margin:6px 0 2px}.mapp .wedit input,.mapp .wedit textarea,.mapp .wnoteform textarea{width:100%;font:14px system-ui,-apple-system,sans-serif;padding:8px;border:1px solid var(--ln);border-radius:8px;background:var(--bg);color:var(--tx)}"+
".mapp .wrow{display:flex;gap:8px}.mapp .wrow label{flex:1;min-width:0}.mapp .wbtns{display:flex;gap:8px;margin-top:8px}.mapp .wbtns button{background:var(--gr);color:#fff;border:0;border-radius:10px;padding:8px 14px;font:700 13px system-ui}.mapp .wbtns button.sec{background:var(--card);color:var(--tx);border:1.5px solid var(--ln)}"+
".mapp .lh{display:inline-block;margin:12px 16px 4px;color:#fff;font-weight:800;font-size:12px;border-radius:8px;padding:2px 10px}.mapp .lh-mel{background:#1f9d3a}.mapp .lh-item{background:#2f6fed}.mapp .lh-cdl{background:#e08a00}.mapp .lh-nef{background:#8a4fd6}"+
".mapp .zc{position:fixed;right:10px;bottom:calc(10px + env(safe-area-inset-bottom,0px));z-index:60;display:flex;align-items:center;background:rgba(0,0,0,.74);color:#fff;border-radius:22px;padding:2px 4px}"+
".mapp .zc button{background:none;border:0;color:#fff;font:800 16px system-ui,-apple-system,sans-serif;padding:8px 12px}.mapp .zc span{font:600 13px system-ui;min-width:46px;text-align:center}"+
"@keyframes mslR{from{transform:translateX(36px);opacity:.2}to{transform:none;opacity:1}}@keyframes mslL{from{transform:translateX(-36px);opacity:.2}to{transform:none;opacity:1}}.mapp section.inR{animation:mslR .22s ease-out}.mapp section.inL{animation:mslL .22s ease-out}"+
".mapp .pft{padding:0 0 8px;font-size:12px}"+
".mapp .dot{display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:6px;background:#999;vertical-align:middle}.mapp .dot.g{background:#21a838}.mapp .dot.o{background:#e08a00}.mapp .dot.y{background:#e0b000}.mapp .dot.r{background:#d33}"+
"@keyframes mblink{50%{opacity:.3}}.mapp .dot.y{animation:mblink 1s infinite}.mapp .dsub{margin-top:2px;font-weight:500;overflow-wrap:anywhere}"+
".mapp .wlab{font-size:10px;color:var(--sub);font-weight:700;text-transform:uppercase;margin-top:3px}.mapp .wm{font-size:13px;font-weight:800;margin:1px 0 3px;overflow-wrap:anywhere}";
function esc(t){return String(t==null?"":t).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function apOK(ap,r){return !r||!ap||!ap.length||ap.indexOf("ALL")>=0||ap.indexOf("HL"+r)>=0}
function getJSON(u){return fetch(u).then(function(r){if(!r.ok)throw new Error(u+" "+r.status);return r.json()})}
var PJ=null;
function loadPdfjs(base){
 if(PJ)return PJ;
 PJ=new Promise(function(res,rej){
  if(root.pdfjsLib){root.pdfjsLib.GlobalWorkerOptions.workerSrc=root.pdfjsLib.GlobalWorkerOptions.workerSrc||base+"pdf.worker.min.js";return res(root.pdfjsLib)}
  var s=document.createElement("script");s.src=base+"pdf.min.js";
  s.onload=function(){root.pdfjsLib.GlobalWorkerOptions.workerSrc=base+"pdf.worker.min.js";res(root.pdfjsLib)};
  s.onerror=function(){PJ=null;rej(new Error("PDF 엔진을 불러오지 못했어요"))};
  document.head.appendChild(s)});
 return PJ;
}
function b64ToBytes(b){var s=atob(b),a=new Uint8Array(s.length);for(var i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return a}

var DBP=null;
function db(){if(!DBP)DBP=new Promise(function(res,rej){var r=indexedDB.open("ecam-mel",1);r.onupgradeneeded=function(){r.result.createObjectStore("kv")};r.onsuccess=function(){res(r.result)};r.onerror=function(){rej(r.error)}});return DBP}
function kvGet(k){return db().then(function(d){return new Promise(function(res){var q=d.transaction("kv").objectStore("kv").get(k);q.onsuccess=function(){res(q.result)};q.onerror=function(){res(undefined)}})}).catch(function(){return undefined})}
function kvSet(k,v){return db().then(function(d){return new Promise(function(res,rej){var t=d.transaction("kv","readwrite");t.objectStore("kv").put(v,k);t.oncomplete=function(){res(true)};t.onerror=function(){rej(t.error)}})})}
function kvDel(k){return db().then(function(d){return new Promise(function(res){var t=d.transaction("kv","readwrite");t.objectStore("kv").delete(k);t.oncomplete=function(){res(true)};t.onerror=function(){res(false)}})}).catch(function(){return false})}
function readBuf(f){return f.arrayBuffer?f.arrayBuffer():new Promise(function(res,rej){var r=new FileReader();r.onload=function(){res(r.result)};r.onerror=rej;r.readAsArrayBuffer(f)})}
function mount(el,opts){
 opts=opts||{};
 var base=opts.pdfjsBase||"./",dataBase=opts.dataBase||"./";
 if(!document.getElementById("mapp-css")){var st=document.createElement("style");st.id="mapp-css";st.textContent=CSS;document.head.appendChild(st)}
 el.innerHTML='<div class="mapp"><div class="emel" data-id="root">'+
  '<div class="fix"><div class="top2"><h1>Aircraft Malfunction Status</h1><div class="hrow"><div class="fld"><span>🔍</span><input data-id="q" type="search" placeholder="Search..."></div><div class="fld tl"><span>✈️</span><input data-id="reg" inputmode="numeric" placeholder="Tail No."></div></div></div><div class="tabs4" data-id="tabs"></div></div>'+
  '<section data-p="mel"><div class="sec"><div class="stt">MEL Dashboard</div><div class="ft pft" data-id="pfoot"></div><div data-id="att"></div><div class="chips2" data-id="btns"></div></div>'+
  '<div class="dl" data-id="l-mel" hidden><div class="lh lh-mel">MEL Entries</div><div data-id="melhost"></div></div><div class="dl" data-id="l-item" hidden><div class="lh lh-item">MEL Item</div><div data-id="itemhost"></div></div><div class="dl" data-id="l-cdl" hidden><div class="lh lh-cdl">CDL</div><div data-id="cdlhost"></div></div><div class="dl" data-id="l-nef" hidden><div class="lh lh-nef">NEF</div><div data-id="nefhost"></div></div><div class="em" data-id="lnone" hidden></div></section>'+
  '<section data-p="defer" hidden><div data-id="defer"></div></section><section data-p="cms" hidden><div data-id="cmsp"></div></section><section data-p="work" hidden><div data-id="wfp"></div></section>'+
  '<div data-id="gcard" hidden></div></div><div class="zc" data-id="zc"><button data-z="-">A−</button><span></span><button data-z="+">A+</button></div></div>';
 function $(i){return el.querySelector('[data-id="'+i+'"]')}
 var PAGES=["mel","defer","cms","work"],PLAB={mel:"MEL",defer:"DEFER",cms:"CMS",work:"Work"},page="mel",KEYS=["mel","item","cdl","nef"],LAB={mel:"MEL Entries",item:"MEL Item",cdl:"CDL",nef:"NEF"},OPEN={mel:false,item:false,cdl:false,nef:false},TAIL="",QRY="",mel=null,items=null,cdl=null,nef=null,docP={};
 try{TAIL=(localStorage.getItem("ecam_reg")||"").replace(/\D/g,"")}catch(e){}
 var qI=$("q"),rI=$("reg");rI.value=TAIL;
 var ZM=110;try{var zs=+localStorage.getItem("ams_zoom");if(zs>=70&&zs<=200)ZM=zs}catch(e){}
 function applyZoom(){$("root").style.zoom=ZM/100;$("zc").querySelector("span").textContent=ZM+"%";try{localStorage.setItem("ams_zoom",ZM)}catch(e){}}
 $("zc").onclick=function(e){var b=e.target.closest("button"),sp=e.target.closest("span");if(b){ZM=Math.max(70,Math.min(200,ZM+(b.getAttribute("data-z")==="+"?10:-10)));applyZoom()}else if(sp){ZM=110;applyZoom()}};
 applyZoom();
 function zoomed(){return !!(root.visualViewport&&root.visualViewport.scale>1.02)}
 // ---------- 원본 PDF ----------
 function pdfDoc(key){
  if(!docP[key])docP[key]=kvGet("pdf:"+key).then(function(r){
   if(r&&r.blob)return loadPdfjs(base).then(function(P){return readBuf(r.blob).then(function(b){return P.getDocument({data:new Uint8Array(b)}).promise})});
   var src=opts.pdf&&opts.pdf[key];if(!src)return null;
   return loadPdfjs(base).then(function(P){
    if(typeof src==="object"&&src.b64)return P.getDocument({data:b64ToBytes(src.b64)}).promise;
    return fetch(src).then(function(r){if(!r.ok)throw new Error(src+" "+r.status);return r.arrayBuffer()}).then(function(b){return P.getDocument({data:new Uint8Array(b)}).promise})});
  }).catch(function(){return null});
  return docP[key];
 }
 function trimBottom(cv){
  try{var ctx=cv.getContext("2d"),w=cv.width,h=cv.height,y=h-1,pad=Math.max(6,Math.round(h*0.01));
   while(y>0){var n=Math.min(6,y+1),d=ctx.getImageData(0,y-n+1,w,n).data,hit=false;
    for(var i=0;i<d.length;i+=4){if(d[i+3]>12&&(d[i]<245||d[i+1]<245||d[i+2]<245)){hit=true;break}}
    if(hit)break;y-=n}
   var nh=Math.min(h,y+1+pad);
   if(nh<h-8&&nh>8){var c2=document.createElement("canvas");c2.width=w;c2.height=nh;c2.getContext("2d").drawImage(cv,0,0);cv.height=nh;cv.getContext("2d").drawImage(c2,0,0)}
  }catch(e){}
 }
 function renderSegs(key,segs,host){
  return pdfDoc(key).then(function(doc){
   if(!doc)return false;
   host.innerHTML="";var dpr=Math.min(2.5,root.devicePixelRatio||1),css=host.clientWidth||320,chain=Promise.resolve();
   segs.forEach(function(g){chain=chain.then(function(){return doc.getPage(g[0]).then(function(page){
    var xMin=g[5]||0,xMax=g[6]||g[3],cw=xMax-xMin,scale=css/cw*dpr,H=g[1]-g[2];
    var cv=document.createElement("canvas");cv.width=Math.round(cw*scale);cv.height=Math.max(1,Math.round(H*scale));host.appendChild(cv);
    return page.render({canvasContext:cv.getContext("2d"),viewport:page.getViewport({scale:scale}),transform:[1,0,0,1,-xMin*scale,-(g[4]-g[1])*scale]}).promise.then(function(){trimBottom(cv)})})})});
   return chain.then(function(){return true});
  }).catch(function(){return false});
 }
 // ================= Gmail 연동 (DEFER 현황 · CMS Warning) =================
 // claude.ai 안에서는 Gmail 커넥터(claude.use("mcp")), 그 밖(GitHub Pages)에서는 Google 로그인 + Gmail API(읽기 전용)
 var GTOKEN=null,GEXP=0,GPR=null;
 function p2(n){return(n<10?"0":"")+n}
 function gId(){try{return localStorage.getItem("rf_gclient")||""}catch(e){return""}}
 function gSaved(){try{var o=JSON.parse(localStorage.getItem("ams_gtok")||sessionStorage.getItem("rf_gtok")||"null");if(o&&o.exp>Date.now()+60000)return o}catch(e){}return null}
 function loadGis(){return new Promise(function(res,rej){if(root.google&&root.google.accounts&&root.google.accounts.oauth2)return res();var s=document.createElement("script");s.src="https://accounts.google.com/gsi/client";s.onload=function(){res()};s.onerror=function(){rej({code:"gis_not_loaded"})};document.head.appendChild(s)})}
 function gToken(){
  if(GTOKEN&&Date.now()<GEXP-60000)return Promise.resolve(GTOKEN);
  var sv=gSaved();if(sv){GTOKEN=sv.t;GEXP=sv.exp;return Promise.resolve(GTOKEN)}
  if(GPR)return GPR;
  GPR=loadGis().then(function(){return new Promise(function(res,rej){
   var id=gId();if(!id)return rej({code:"no_client"});
   var first=false,hint="";try{first=!localStorage.getItem("rf_gok");hint=localStorage.getItem("rf_gemail")||""}catch(e){}
   var cfg={client_id:id,scope:"https://www.googleapis.com/auth/gmail.readonly",
    callback:function(r){if(r.error)return rej({code:r.error,message:r.error_description||r.error});GTOKEN=r.access_token;GEXP=Date.now()+(+r.expires_in||3600)*1000;try{localStorage.setItem("rf_gok","1");sessionStorage.setItem("rf_gtok",JSON.stringify({t:GTOKEN,exp:GEXP}));localStorage.setItem("ams_gtok",JSON.stringify({t:GTOKEN,exp:GEXP}))}catch(e){}res(GTOKEN)},
    error_callback:function(e){rej({code:(e&&e.type)||"oauth_error",message:e&&e.message})}};
   if(hint)cfg.hint=hint;
   root.google.accounts.oauth2.initTokenClient(cfg).requestAccessToken({prompt:first?"consent":""})})});
  GPR.then(function(){GPR=null},function(){GPR=null});
  return GPR;
 }
 function gapi(path,params){
  return gToken().then(function(t){
   var u=new URL("https://gmail.googleapis.com/gmail/v1/users/me/"+path);
   Object.keys(params||{}).forEach(function(k){[].concat(params[k]).forEach(function(v){u.searchParams.append(k,v)})});
   function go(tok){return fetch(u,{headers:{Authorization:"Bearer "+tok}})}
   return go(t).then(function(r){if(r.status!==401)return r;GTOKEN=null;try{sessionStorage.removeItem("rf_gtok");localStorage.removeItem("ams_gtok")}catch(x){}return gToken().then(go)});
  }).then(function(r){if(r.ok)return r.json();var e={code:"http_"+r.status,message:"Gmail API "+r.status};return r.json().then(function(j){if(j.error&&j.error.message)e.message=j.error.message;throw e},function(){throw e})});
 }
 function dec2047(s){return(s||"").replace(/=\?([^?]+)\?([bBqQ])\?([^?]*)\?=/g,function(_,cs,enc,txt){try{var by;if(enc.toLowerCase()==="b")by=Uint8Array.from(atob(txt),function(c){return c.charCodeAt(0)});else{txt=txt.replace(/_/g," ").replace(/=([0-9A-Fa-f]{2})/g,function(_,h){return String.fromCharCode(parseInt(h,16))});by=Uint8Array.from(txt,function(c){return c.charCodeAt(0)})}return new TextDecoder(cs).decode(by)}catch(e){return txt}})}
 function hdr(m,n){var h=(m.payload&&m.payload.headers||[]).filter(function(x){return x.name.toLowerCase()===n.toLowerCase()})[0];return h?h.value:""}
 function b64bytes(s){s=s.replace(/-/g,"+").replace(/_/g,"/");return Uint8Array.from(atob(s),function(c){return c.charCodeAt(0)})}
 function partText(mid,p){
  var d0=p.body&&p.body.data,pr=Promise.resolve(d0);
  if(!d0&&p.body&&p.body.attachmentId)pr=gapi("messages/"+mid+"/attachments/"+p.body.attachmentId,{}).then(function(a){return a.data});
  return pr.then(function(d){if(!d)return"";var ct=(p.headers||[]).filter(function(x){return x.name.toLowerCase()==="content-type"})[0],cs=(/charset="?([^";\s]+)/i.exec(ct&&ct.value)||[])[1]||"utf-8",by=b64bytes(d);try{return new TextDecoder(cs).decode(by)}catch(e){return new TextDecoder("utf-8").decode(by)}});
 }
 function bodies(m){var html="",plain="";
  function walk(p){if(!p)return Promise.resolve();var pr=Promise.resolve();
   if(p.mimeType==="text/html"&&!html)pr=partText(m.id,p).then(function(t){html=t});else if(p.mimeType==="text/plain"&&!plain)pr=partText(m.id,p).then(function(t){plain=t});
   return pr.then(function(){var i=0,ps=p.parts||[];function nx(){if(i>=ps.length)return Promise.resolve();return walk(ps[i++]).then(nx)}return nx()})}
  return walk(m.payload).then(function(){return{html:html,plain:plain}});
 }
 function kvText(html){var doc=new DOMParser().parseFromString(html,"text/html"),out=[];[].forEach.call(doc.querySelectorAll("tr"),function(tr){var th=tr.querySelector("th"),td=tr.querySelector("td");if(th&&td)out.push("| #### "+th.textContent.replace(/\s+/g," ").trim()+" | "+td.textContent.replace(/\s+/g," ").trim()+" |")});return out.join("\n")}
 function gmCall(server,tool,input){
  if(tool==="search_threads")return gapi("messages",{q:input.query,maxResults:input.pageSize||10}).then(function(l){
   return Promise.all((l.messages||[]).map(function(x){return gapi("messages/"+x.id,{format:"metadata",metadataHeaders:"Subject"}).then(function(m){return{id:x.id,subject:dec2047(hdr(m,"Subject"))}})}))}).then(function(ms){return{payload:{threads:ms.map(function(m){return{id:m.id,messages:[m]}})}}});
  if(tool==="get_message")return gapi("messages/"+input.messageId,{format:"full"}).then(function(m){return bodies(m).then(function(b){return{payload:{id:m.id,subject:dec2047(hdr(m,"Subject")),date:new Date(+m.internalDate).toISOString(),htmlBody:b.html,plaintextBody:b.html?kvText(b.html):b.plain,viewUrl:"https://mail.google.com/mail/u/0/#all/"+m.id}}})});
  return Promise.reject({code:"unsupported_tool",message:tool});
 }
 function getMcp(){var c=root.claude;if(c&&typeof c.use==="function")return Promise.resolve(c.use("mcp")).then(function(m){return m||{callTool:gmCall}},function(){return{callTool:gmCall}});return Promise.resolve({callTool:gmCall})}
 function pl(r){var p=r&&r.payload;if(typeof p==="string"){try{p=JSON.parse(p)}catch(e){}}return p}
 function errMsg(e){var c=e&&e.code;
  if(c==="no_client")return"먼저 화면 맨 아래 'Google 연동'에 Client ID를 저장해 주세요.";
  if(c==="gis_not_loaded")return"Google 로그인 스크립트를 불러오지 못했어요. 인터넷 연결을 확인해 주세요.";
  if(c==="popup_closed"||c==="popup_failed_to_open")return"Google 로그인 창이 닫혔거나 차단됐어요. 팝업을 허용하고 다시 눌러 주세요.";
  if(c==="access_denied")return"Gmail 접근이 허용되지 않았어요.";
  if(c==="http_403")return"Gmail API 권한이 없어요. Gmail API 사용 설정과 동의 화면의 범위를 확인해 주세요.";
  if(c==="http_401")return"Google 로그인이 만료됐어요. 다시 눌러 주세요.";
  if(c==="needs_reauth")return"Gmail 연결이 만료됐어요. claude.ai 설정의 커넥터에서 다시 연결해 주세요.";
  if(c==="server_not_connected")return"Gmail 커넥터가 연결되어 있지 않아요. claude.ai 설정의 커넥터에서 추가해 주세요.";
  if(c==="approval_required"||c==="consent_required"||c==="not_in_manifest")return"Gmail 접근 허용이 필요해요. 버튼을 다시 눌러 허용해 주세요.";
  if(c==="server_unavailable")return"Gmail 서버가 응답하지 않아요. 잠시 후 다시 눌러 주세요.";
  return"조회 실패: "+((e&&(e.message||e.code))||"알 수 없는 오류")}
 // ---- 저장된 조회 결과 (RF flt tool과 같은 키 사용)
 var DF=null,CMS={};try{DF=JSON.parse(localStorage.getItem("rfdefer")||"null")}catch(e){}try{CMS=JSON.parse(localStorage.getItem("rfcms")||"{}")}catch(e){}
 function cellText(td){var c=td.cloneNode(true);[].forEach.call(c.querySelectorAll("br"),function(b){b.replaceWith(" ")});return c.textContent.replace(/\s+/g," ").trim()}
 function parseDefer(html){var doc=new DOMParser().parseFromString(html,"text/html"),rows=[],sec=-1,reg="";
  [].forEach.call(doc.querySelectorAll("tr"),function(tr){var td=[].slice.call(tr.children);if(!td.length)return;var t=td.map(cellText);
   if(td.length===1){var m=/^(\d)\./.exec(t[0]);if(m){sec=+m[1]-1;reg=""}return}
   if(sec<0||/^REG/i.test(t[0]))return;
   var c;if(/^HL\s*\d+/i.test(t[0])){reg=t[0].toUpperCase().replace(/\s/g,"");c=t.slice(1)}else c=t;
   if(!c.some(function(x){return x}))return;
   var r=sec===3?{issue:c[0],fml:"",mal:c[1],cat:c[2],no:c[3],m:c[4],due:c[5]}:{issue:c[0],fml:c[1],mal:c[2],cat:c[3],no:c[4],m:c[5],due:c[6]};
   r.sec=sec;r.reg=reg;rows.push(r)});return rows}
 function parseCms(g){var t=g.plaintextBody||"",f={},re=/\|\s*#+\s*([^|]+?)\s*\|\s*([^|]*?)\s*\|/g,m;
  while((m=re.exec(t)))f[m[1].trim()]=m[2].replace(/\[\s*([^\]]*?)\s*\]\([^)]*\)/g,"$1").trim();
  var sm=/^(\w+)\s*-\s*HL\d+\s*-\s*.*?CMS WARNING\s*-\s*(.*)$/i.exec(g.subject||"");
  return{pri:(sm&&sm[1])||f["Priority"]||"",warn:(sm&&sm[2])||f["WARNING"]||"",date:g.date||"",fn:f["FlightNumber"]||"",ft:f["From/To"]||"",ata:f["ATA"]||"",occ:(f["Occurrences"]||"").replace(/^\.+/,""),rt:f["Report type"]||""}}
 function kstDay(iso){var d=new Date(iso);if(isNaN(d))return"";var k=new Date(d.getTime()+9*36e5);return k.getUTCFullYear()+"-"+p2(k.getUTCMonth()+1)+"-"+p2(k.getUTCDate())}
 function kstTxt(iso){var d=new Date(iso);if(isNaN(d))return"-";var k=new Date(d.getTime()+9*36e5);return p2(k.getUTCMonth()+1)+"-"+p2(k.getUTCDate())+" "+p2(k.getUTCHours())+":"+p2(k.getUTCMinutes())}
 function hm(at){try{return new Date(at).toLocaleTimeString("ko-KR",{hour:"2-digit",minute:"2-digit"})}catch(e){return""}}
 var PANELS=[];
 function refreshAll(){PANELS.forEach(function(p){p.render()});updateTabs()}
 var LOADING={defer:false,cms:false,wf:false},MSG={defer:"",cms:"",wf:""};
 // 조회 중에는 화면 전체를 다시 그리지 않고 버튼/상태 글자만 바꿔 깜박임을 없앰
 function busy(kind,on,msg){LOADING[kind]=on;if(msg!=null)MSG[kind]=msg;PANELS.forEach(function(p){if(p.busy)p.busy(kind)})}
 function done(kind){LOADING[kind]=false;if(!MSG[kind]&&root.claude&&typeof root.claude.use==="function"){try{localStorage.setItem("ams_mcp_ok","1")}catch(e){}}refreshAll()}
 function loadDefer(){
  if(LOADING.defer)return;busy("defer",true,"조회 중...");
  var now=new Date(),mcp;
  getMcp().then(function(m){mcp=m;
   var q1='subject:"'+p2(now.getMonth()+1)+'월 '+p2(now.getDate())+'일 DEFER 현황"',q2='subject:"DEFER 현황"';
   // 오늘 메일과 최신 메일을 동시에 검색 (순서대로 기다리지 않음)
   return Promise.all([mcp.callTool("Gmail","search_threads",{query:q1,pageSize:5}).then(pl),mcp.callTool("Gmail","search_threads",{query:q2,pageSize:5}).then(pl).catch(function(){return null})]).then(function(rs){
    var t1=(rs[0]&&rs[0].threads)||[];if(t1.length)return{th:t1,note:""};
    return{th:(rs[1]&&rs[1].threads)||[],note:"선택한 날짜 메일이 없어 최신 메일 표시"}})
  }).then(function(r){
   if(!r.th.length)throw{code:"x",message:"DEFER 현황 메일을 찾지 못했어요"};
   var mm=r.th[0].messages&&r.th[0].messages[0];if(!mm)throw{code:"x",message:"메일을 찾지 못했어요"};
   return mcp.callTool("Gmail","get_message",{messageId:mm.id,messageFormat:"FULL_CONTENT"}).then(pl).then(function(g){
    if(!g||!g.htmlBody)throw{code:"x",message:"메일 내용을 읽지 못했어요"};
    DF={subject:g.subject||mm.subject||"",rows:parseDefer(g.htmlBody),at:Date.now(),note:r.note};try{localStorage.setItem("rfdefer",JSON.stringify(DF))}catch(e){}MSG.defer=""})
  }).catch(function(e){MSG.defer=e&&e.code==="x"?e.message:errMsg(e);if(e&&e.code==="no_client")gOpen()}).then(function(){done("defer")});
 }
 function loadCms(){
  var key=TAIL?"HL"+TAIL:"";if(!key){MSG.cms="Reg를 입력하세요";refreshAll();return}
  if(LOADING.cms)return;busy("cms",true,"조회 중...");
  var mcp;
  getMcp().then(function(m){mcp=m;return mcp.callTool("Gmail","search_threads",{query:'subject:"CMS WARNING" subject:"'+key+'" newer_than:30d',pageSize:10}).then(pl)}).then(function(s){
   var th=(s&&s.threads)||[],ids=th.map(function(x){var m=x.messages&&x.messages[x.messages.length-1];return m&&m.id}).filter(Boolean);
   return Promise.all(ids.map(function(id){return mcp.callTool("Gmail","get_message",{messageId:id,messageFormat:"PLAIN_TEXT"}).then(pl).catch(function(){return null})}))
  }).then(function(res){
   var items=res.filter(Boolean).map(parseCms).sort(function(a,b){return a.date<b.date?1:-1});
   CMS[key]={at:Date.now(),items:items};try{localStorage.setItem("rfcms",JSON.stringify(CMS))}catch(e){}MSG.cms=""
  }).catch(function(e){MSG.cms=errMsg(e);if(e&&e.code==="no_client")gOpen()}).then(function(){done("cms")});
 }
 var WORK=null,WQ="";

 // ---- 마지막 조회 시간 · 갱신 상태
 var FRESH=10*60000;
 function stamp(at){var d=new Date(at);return p2(d.getMonth()+1)+"-"+p2(d.getDate())+" "+p2(d.getHours())+":"+p2(d.getMinutes())}
 function ago(at){var m=Math.round((Date.now()-at)/6e4);return m<1?"방금":m<60?m+"분 전":m<1440?Math.round(m/60)+"시간 전":Math.round(m/1440)+"일 전"}
 function stHTML(kind){
  var at=null,extra="";
  if(kind==="defer"){at=DF&&DF.at;if(DF&&DF.subject)extra=DF.subject+(DF.note?" · "+DF.note:"")}
  if(kind==="cms"){var c=TAIL?CMS["HL"+TAIL]:null;at=c&&c.at;if(c){var n={};c.items.forEach(function(x){var p=(x.pri||"").toUpperCase();n[p]=(n[p]||0)+1});extra="HIGH "+(n.HIGH||0)+" · MEDIUM "+(n.MEDIUM||0)+" · LOW "+(n.LOW||0)}}
  var h;
  if(LOADING[kind])h='<span class="dot y"></span>조회 중...';
  else if(MSG[kind])h='<span class="dot r"></span>'+esc(MSG[kind]);
  else if(!TAIL)h='<span class="dot n"></span>Tail No.를 입력하세요';
  else if(!at)h='<span class="dot n"></span>조회 전 · 조회 버튼을 눌러 주세요';
  else{var fresh=Date.now()-at<FRESH;h='<span class="dot '+(fresh?"g":"o")+'"></span>마지막 조회 '+stamp(at)+" ("+ago(at)+") · <b>"+(fresh?"최신":"갱신 필요")+"</b>"}
  return h+(extra?'<div class="dsub">'+esc(extra)+"</div>":"");
 }
 function jump(el){if(el&&el.scrollIntoView)try{el.scrollIntoView({behavior:"smooth",block:"start"})}catch(e){}}
 function openDetail(p){PANELS.forEach(function(x){if(x.kind===p&&x.openFirst)x.openFirst()})}
 function qm(txt){var ws=QRY.trim().toLowerCase().split(/\s+/).filter(Boolean);if(!ws.length)return true;var h=String(txt).toLowerCase();return ws.every(function(w){return h.indexOf(w)>=0})}
 function counts(){var r={defer:null,cms:null,work:null};
  if(TAIL){if(DF)r.defer=DF.rows.filter(function(x){return x.reg.replace(/\D/g,"")===TAIL}).length;var c=CMS["HL"+TAIL];if(c)r.cms=c.items.length;if(WORK)r.work=(WORK.regs[TAIL]||[]).length}
  return r}
 var SECN=["1. MEL (Flight Maintenance Log)","2. MEL (Cabin Maintenance Log)","3. CDL","4. NEF & MCM"],SECS=["MEL-F","MEL-C","CDL","NEF"];
 function gridHTML(pairs){return'<div class="dg">'+pairs.map(function(q){return"<div><i>"+esc(q[0])+"</i>"+esc(q[1]||"-")+"</div>"}).join("")+"</div>"}
 function attach(it,kind,x){
  var row=document.createElement("div");row.className="mrow";row.innerHTML='<button class="mbtn">MEL 확인</button>';
  var panel=document.createElement("div");panel.className="mp";it.appendChild(row);it.appendChild(panel);var on=false,btn=row.firstChild;
  btn.onclick=function(){on=!on;btn.className="mbtn"+(on?" on":"");panel.innerHTML="";if(!on)return;
   var api=mel;if(!api){panel.innerHTML='<div class="min">MEL 데이터를 불러오는 중이에요</div>';return}
   if(!TAIL)panel.innerHTML='<div class="min" style="color:#d33">Tail No.를 입력하면 해당 기체 항목만 보여줘요</div>';
   var out=document.createElement("div");panel.appendChild(out);
   if(kind==="defer"){var m=/(\d\d-\d\d-\d\d(?:-\d\d)?[A-Z]?)/.exec(x.no||"");if(m)api.renderRef(out,m[1],TAIL,true,true);else out.innerHTML='<div class="min">MEL 번호(NO)가 없어서 표시할 항목이 없어요</div>'}
   else api.renderEntries(out,x.warn,TAIL)};
 }
 function pageHead(title,btn,kind){return'<div class="dh"><b>'+title+(TAIL?" · "+esc(kind==="cms"?"HL"+TAIL:TAIL):"")+"</b>"+(btn?'<button class="dbtn"'+(LOADING[kind]?" disabled":"")+">"+btn+"</button>":"")+'</div><div class="dstat" data-st>'+(kind==="work"?workSt():stHTML(kind))+"</div>"}
 function workSt(){
  if(!WORK)return'<span class="dot y"></span>Work 데이터를 불러오는 중...';
  if(!TAIL)return'<span class="dot n"></span>Tail No.를 입력하세요';
  var recs=WORK.regs[TAIL]||[],last=recs.reduce(function(a,x){return x.d&&x.d>a?x.d:a},"");
  return'<span class="dot g"></span>저장된 데이터 · 기록 '+recs.length+"건"+(last?" · 최근 기록 "+last:"")+'<div class="dsub">'+esc((WORK.meta&&WORK.meta.src||"Work")+" 엑셀 기준 (엑셀을 새로 올릴 때 갱신)")+"</div>";
 }
 function mkDefer(host){
  var open={};
  function render(){
   host.innerHTML=pageHead("DEFER status","DEFER 조회","defer")+"<div data-body></div>";
   host.querySelector(".dbtn").onclick=function(){loadDefer()};
   if(!(DF&&TAIL))return;
   var body=host.querySelector("[data-body]"),chips='<div class="chips2">',cards="";
   var rows=DF.rows.filter(function(r){return r.reg.replace(/\D/g,"")===TAIL});
   [0,1,2,3].forEach(function(si){var rs=rows.filter(function(r){return r.sec===si&&qm([r.mal,r.no,r.fml,r.issue,r.cat,r.m,r.due].join(" "))});
    chips+='<button class="chip2'+(rs.length?" has":"")+(open[si]?" open":"")+'" data-s="'+si+'">'+SECS[si]+" "+rs.length+"</button>";
    if(open[si])cards+='<div class="dcard" data-card="'+si+'"><h4><b>'+SECN[si]+"</b><span>"+rs.length+"</span></h4>"+(rs.length?"":'<div class="min">없음</div>')+"<div data-list></div></div>"});
   body.innerHTML=chips+"</div>"+cards;
   body.querySelectorAll(".chip2").forEach(function(c){c.onclick=function(){var si=+c.getAttribute("data-s");open[si]=!open[si];render();if(open[si])jump(host.querySelector('[data-card="'+si+'"]'))}});
   body.querySelectorAll("[data-card]").forEach(function(card){var si=+card.getAttribute("data-card"),list=card.querySelector("[data-list]");
    rows.filter(function(r){return r.sec===si&&qm([r.mal,r.no,r.fml,r.issue,r.cat,r.m,r.due].join(" "))}).forEach(function(r){
     var it=document.createElement("div");it.className="dit";
     var f=[["ISSUE DATE",r.issue]];if(si!==3)f.push([si===1?"CML NO":"FML NO",r.fml]);f.push(["CAT",r.cat],["NO",r.no],["M",r.m],["DUE DATE",r.due]);
     it.innerHTML='<div class="mal">'+esc(r.mal)+"</div>"+gridHTML(f);list.appendChild(it);if(si<2)attach(it,"defer",r)})});
  }
  PANELS.push({kind:"defer",openFirst:function(){if(!DF||!TAIL)return;var rows=DF.rows.filter(function(r){return r.reg.replace(/\D/g,"")===TAIL});var any=[0,1,2,3].some(function(s){return open[s]});if(!any){for(var s=0;s<4;s++){if(rows.some(function(r){return r.sec===s})){open[s]=true;break}}}render();jump(host.querySelector("[data-card]"))},render:render,busy:function(k){if(k!=="defer")return;var s=host.querySelector("[data-st]"),b=host.querySelector(".dbtn");if(s)s.innerHTML=stHTML("defer");if(b)b.disabled=LOADING.defer}});render();
 }
 function mkCms(host){
  var copen={},cpri="";
  function render(){
   host.innerHTML=pageHead("CMS Warning","CMS 조회","cms")+"<div data-body></div>";
   host.querySelector(".dbtn").onclick=function(){loadCms()};
   var c=TAIL?CMS["HL"+TAIL]:null;if(!c)return;
   var nw=new Date(),tk=nw.getFullYear()+"-"+p2(nw.getMonth()+1)+"-"+p2(nw.getDate());
   var allP=c.items.filter(function(x){return qm([x.warn,x.ata,x.fn,x.ft,x.pri].join(" "))}),pc={HIGH:0,MEDIUM:0,LOW:0};allP.forEach(function(x){var q=(x.pri||"").toUpperCase();if(pc[q]!=null)pc[q]++});var all=cpri?allP.filter(function(x){return(x.pri||"").toUpperCase()===cpri}):allP;
   var sets=[{n:"최근 30일",items:all},{n:"오늘 현재",items:all.filter(function(x){return kstDay(x.date)===tk})}];
   var body=host.querySelector("[data-body]"),h='<div class="chips2 two">'+sets.map(function(st,si){return'<button class="chip2'+(st.items.length?" has":"")+(copen[si]?" open":"")+'" data-c="'+si+'">'+st.n+" "+st.items.length+"건</button>"}).join("")+"</div>";
   h+='<div class="chips2 three">'+["HIGH","MEDIUM","LOW"].map(function(p){return'<button class="chip2'+(pc[p]?" has":"")+(cpri===p?" open":"")+'" data-pr="'+p+'">'+p+" "+pc[p]+"</button>"}).join("")+"</div>";
   sets.forEach(function(st,si){if(!copen[si])return;h+='<div class="dcard" data-ccard="'+si+'">'+(st.items.length?"":'<div class="min">없음</div>')+"<div data-list></div></div>"});
   body.innerHTML=h;
   body.querySelectorAll("[data-c]").forEach(function(x){x.onclick=function(){var si=+x.getAttribute("data-c");copen[si]=!copen[si];render();if(copen[si])jump(host.querySelector('[data-ccard="'+si+'"]'))}});
   body.querySelectorAll("[data-pr]").forEach(function(x){x.onclick=function(){var p=x.getAttribute("data-pr");cpri=cpri===p?"":p;copen[0]=true;render();jump(host.querySelector("[data-ccard]"))}});
   body.querySelectorAll("[data-ccard]").forEach(function(card){var si=+card.getAttribute("data-ccard"),list=card.querySelector("[data-list]");
    sets[si].items.forEach(function(x){var it=document.createElement("div");it.className="dit";
     it.innerHTML='<div class="mal"><span class="pri '+esc((x.pri||"").toLowerCase())+'">'+esc(x.pri||"-")+"</span>"+esc(x.warn)+"</div>"+gridHTML([["DATE (KST)",kstTxt(x.date)],["FLIGHT",x.fn],["FROM/TO",x.ft],["ATA",x.ata],["OCC",x.occ],["TYPE",x.rt]]);
     list.appendChild(it);attach(it,"cms",x)})});
  }
  PANELS.push({kind:"cms",openFirst:function(){if(!(TAIL&&CMS["HL"+TAIL]))return;if(!copen[0]&&!copen[1])copen[0]=true;render();jump(host.querySelector("[data-ccard]"))},render:render,busy:function(k){if(k!=="cms")return;var s=host.querySelector("[data-st]"),b=host.querySelector(".dbtn");if(s)s.innerHTML=stHTML("cms");if(b)b.disabled=LOADING.cms}});render();
 }
 function mkWork(host){
  var wopen={},wgo={},editing={},noting={},drafts={};
  wkAtt=makeAttach([SP_WORK],false);
  function eff(x){var e=WEDIT[x._id];return e?Object.assign({},x,e):x}
  function fld(f,x){return f==="m"?(x.m||x.s||""):(x[f]||"")}
  function captureDrafts(){host.querySelectorAll(".wedit").forEach(function(fm){var id=fm.getAttribute("data-id"),o={};fm.querySelectorAll("[data-f]").forEach(function(i){o[i.getAttribute("data-f")]=i.value});drafts[id]=o});
   host.querySelectorAll(".wnoteform").forEach(function(fm){var id=fm.getAttribute("data-id");drafts[id+"#n"]={note:fm.querySelector("textarea").value}})}
  function recHTML(x){
   var id=x._id,note=WNOTE[id]||"",ed=!!WEDIT[id];
   if(editing[id])return'<div class="wr"><div class="wedit" data-id="'+esc(id)+'"><div class="wrow"><label>ATA<input data-f="a"></label><label>날짜<input data-f="d"></label><label>계통<input data-f="t"></label></div><label>결함<textarea data-f="m" rows="2"></textarea></label><label>조치<textarea data-f="c" rows="3"></textarea></label><label>MEL<textarea data-f="mel" rows="2"></textarea></label><label>노트<textarea data-f="note" rows="2"></textarea></label><div class="wbtns"><button type="button" data-act="save" data-id="'+esc(id)+'">저장</button><button type="button" class="sec" data-act="cancel" data-id="'+esc(id)+'">취소</button>'+(ed?'<button type="button" class="sec" data-act="reset" data-id="'+esc(id)+'">원본으로</button>':"")+"</div></div></div>";
   var m=x.m||x.s;
   return'<div class="wr"><div class="wtop"><span class="wk">ATA</span><b>'+esc(x.a||"-")+'</b><span class="wk">날짜</span><b>'+esc(x.d||"-")+"</b>"+(ed?'<span class="wed">수정됨</span>':"")+'<span class="wsp"></span><button type="button" class="wbt" data-act="note" data-id="'+esc(id)+'">노트</button><button type="button" class="wbt" data-act="edit" data-id="'+esc(id)+'">수정</button></div>'+
    (m?'<div class="wl2"><span class="wk">결함</span> <b>'+esc(m)+"</b></div>":"")+
    (x.c?'<div class="wl2"><span class="wk">조치</span> <b>'+esc(x.c)+"</b></div>":"")+
    (x.mel?'<div class="wl2"><span class="wk">MEL</span> <b>'+esc(x.mel)+"</b></div>":"")+
    (note?'<div class="wl2 wn"><span class="wk">노트</span> '+esc(note)+"</div>":"")+
    (noting[id]?'<div class="wnoteform" data-id="'+esc(id)+'"><textarea rows="2" placeholder="노트 입력"></textarea><div class="wbtns"><button type="button" data-act="nsave" data-id="'+esc(id)+'">저장</button><button type="button" class="sec" data-act="ncancel" data-id="'+esc(id)+'">취소</button></div></div>':"")+"</div>";
  }
  function render(){
   captureDrafts();
   host.innerHTML=pageHead("Work","","work")+'<div data-attslot></div><div data-body></div>';
   host.querySelector("[data-attslot]").appendChild(wkAtt);wkAtt.refresh();
   if(!WORK||!TAIL)return;
   var body=host.querySelector("[data-body]");
   var recs=(WORK.regs[TAIL]||[]).map(eff).filter(function(x){return qm([x.a,x.t,x.s,x.m,x.mel,x.c,WNOTE[x._id]].join(" "))});
   var now=Date.now(),yr=now-365*864e5,mo=now-30*864e5,tm=function(x){var d=Date.parse(x.d);return isNaN(d)?0:d};
   var sets=[{n:"모두",items:recs},{n:"최근 1년",items:recs.filter(function(x){return tm(x)>=yr})},{n:"최근 30일",items:recs.filter(function(x){return tm(x)>=mo})}];
   var ws=QRY.trim()?1:0,effOpen=Object.keys(wopen).filter(function(k){return wopen[k]}).map(Number);
   if(ws&&!effOpen.length&&recs.length)effOpen=[0];
   var h='<div class="chips2">'+sets.map(function(st,si){return'<button class="chip2'+(st.items.length?" has":"")+(effOpen.indexOf(si)>=0?" open":"")+'" data-w="'+si+'">'+st.n+" "+st.items.length+"</button>"}).join("")+"</div>";
   effOpen.forEach(function(si){
    // ATA → 결함 → 날짜 순으로 정렬
    var G={},ord=[];sets[si].items.forEach(function(x){var k=(x.a||"")+"|"+(x.t||"").toUpperCase();if(!G[k]){G[k]={a:x.a||"",t:x.t||"(제목 없음)",l:[]};ord.push(k)}G[k].l.push(x)});
    ord.forEach(function(k){G[k].l.sort(function(a,b){var ma=(a.m||a.s||"").toLowerCase(),mb=(b.m||b.s||"").toLowerCase();return ma<mb?-1:ma>mb?1:((b.d||"")<(a.d||"")?-1:(b.d||"")>(a.d||"")?1:0)})});
    ord.sort(function(a,b){var x=parseInt(G[a].a)||999,y=parseInt(G[b].a)||999;return x-y||(G[a].a<G[b].a?-1:G[a].a>G[b].a?1:0)||(G[a].t<G[b].t?-1:G[a].t>G[b].t?1:0)});
    h+='<div class="dcard" data-wcard="'+si+'"><h4><b>'+esc(sets[si].n)+"</b><span>"+sets[si].items.length+"건 · "+ord.length+"개 결함</span></h4>"+(ord.length?"":'<div class="min">없음</div>');
    ord.forEach(function(k){var g=G[k],gk=si+"|"+k,go=ws||wgo[gk];
     h+='<div class="wgh" data-g="'+esc(gk)+'"><span>'+esc((g.a?g.a+" · ":"")+g.t)+" <small>"+g.l.length+'건</small></span><span class="ar" style="'+(go?"transform:rotate(90deg)":"")+'">›</span></div>';
     if(go)g.l.forEach(function(x){h+=recHTML(x)})});
    h+="</div>"});
   body.innerHTML=h;
   // 입력 중이던 값/원본 값 채우기
   body.querySelectorAll(".wedit").forEach(function(fm){var id=fm.getAttribute("data-id"),o=WIDX[id]?eff(WIDX[id]):{},dr=drafts[id];
    fm.querySelectorAll("[data-f]").forEach(function(i){var f=i.getAttribute("data-f");i.value=dr&&dr[f]!=null?dr[f]:(f==="note"?(WNOTE[id]||""):fld(f,o))})});
   body.querySelectorAll(".wnoteform").forEach(function(fm){var id=fm.getAttribute("data-id"),dr=drafts[id+"#n"];fm.querySelector("textarea").value=dr?dr.note:(WNOTE[id]||"")});
   body.querySelectorAll("[data-w]").forEach(function(x){x.onclick=function(){var si=+x.getAttribute("data-w");wopen[si]=!wopen[si];render();if(wopen[si])jump(host.querySelector('[data-wcard="'+si+'"]'))}});
   body.querySelectorAll("[data-g]").forEach(function(x){x.onclick=function(){var k=x.getAttribute("data-g");wgo[k]=!wgo[k];render()}});
  }
  host.addEventListener("click",function(e){
   var b=e.target.closest("[data-act]");if(!b)return;var act=b.getAttribute("data-act"),id=b.getAttribute("data-id"),orig=WIDX[id];if(!orig)return;
   if(act==="edit"){editing[id]=true;delete drafts[id]}
   else if(act==="note"){noting[id]=!noting[id];delete drafts[id+"#n"]}
   else if(act==="cancel"){delete editing[id];delete drafts[id]}
   else if(act==="ncancel"){delete noting[id];delete drafts[id+"#n"]}
   else if(act==="nsave"){var tx=host.querySelector('.wnoteform[data-id="'+(window.CSS&&CSS.escape?CSS.escape(id):id)+'"] textarea');var v=tx?tx.value.trim():"";if(v)WNOTE[id]=v;else delete WNOTE[id];pjs("ams_wnote",WNOTE);delete noting[id];delete drafts[id+"#n"]}
   else if(act==="reset"){delete WEDIT[id];pjs("ams_wedit",WEDIT);delete editing[id];delete drafts[id]}
   else if(act==="save"){
    var fm=null;host.querySelectorAll(".wedit").forEach(function(f){if(f.getAttribute("data-id")===id)fm=f});if(!fm)return;
    var ed={};["a","d","t","m","c","mel"].forEach(function(f){var iv=fm.querySelector('[data-f="'+f+'"]').value.trim();if(iv!==fld(f,orig).trim())ed[f]=iv});
    if(Object.keys(ed).length)WEDIT[id]=ed;else delete WEDIT[id];
    var nv=fm.querySelector('[data-f="note"]').value.trim();if(nv)WNOTE[id]=nv;else delete WNOTE[id];
    pjs("ams_wedit",WEDIT);pjs("ams_wnote",WNOTE);delete editing[id];delete drafts[id]}
   else return;
   render();
  });
  PANELS.push({kind:"work",openFirst:function(){if(!(WORK&&TAIL))return;var any=Object.keys(wopen).some(function(k){return wopen[k]});if(!any)wopen[0]=true;render();jump(host.querySelector("[data-wcard]"))},render:render,busy:function(){}});render();
 }
 // ---- Google 연동 설정 (Client ID)
 var gcardEl=null;
 function gOpen(){if(gcardEl){gcardEl.querySelector(".gb").hidden=false;try{gcardEl.scrollIntoView({block:"center"})}catch(e){}}}
 function buildGcard(host){
  host.innerHTML='<div class="gcard"><div class="gh"><b>Google 연동</b><span class="gs"></span><button class="gt">설정</button></div><div class="gb" hidden><div class="gx">DEFER 현황·CMS Warning은 Gmail 메일에서 읽어옵니다. RF flt tool에서 쓰던 Google Client ID를 그대로 넣으세요. (같은 주소 계정이면 이미 저장되어 있습니다)</div><input class="gi" placeholder="Google OAuth Client ID"><div class="gbs"><button class="gsave">저장</button><button class="gchk">연결 확인</button></div><div class="gm"></div></div></div>';
  gcardEl=host.firstChild;var gs=gcardEl.querySelector(".gs"),gm=gcardEl.querySelector(".gm"),gb=gcardEl.querySelector(".gb"),gi=gcardEl.querySelector(".gi");
  gi.value=gId();gs.textContent=gId()?"Client ID 저장됨":"Client ID 필요";
  gcardEl.querySelector(".gt").onclick=function(){gb.hidden=!gb.hidden};
  gcardEl.querySelector(".gsave").onclick=function(){var v=gi.value.trim();try{localStorage.setItem("rf_gclient",v);localStorage.removeItem("rf_gok");sessionStorage.removeItem("rf_gtok");localStorage.removeItem("ams_gtok")}catch(e){}GTOKEN=null;gs.textContent=v?"Client ID 저장됨":"Client ID 필요";gm.textContent=v?"저장했어요. '연결 확인'을 눌러 Google 로그인 하세요.":"Client ID를 지웠어요."};
  gcardEl.querySelector(".gchk").onclick=function(){gm.textContent="확인 중...";gapi("profile",{}).then(function(p){gm.textContent="연결됨: "+p.emailAddress;try{localStorage.setItem("rf_gemail",p.emailAddress)}catch(x){}}).catch(function(e){gm.textContent=errMsg(e)+(e&&e.message&&e.code!=="no_client"?" ("+e.message+")":"")})};
 }
 // ---------- 4개 페이지 (검색·Tail No.는 모든 페이지에 고정) ----------
 function updateTabs(){
  var c=counts(),h="";
  PAGES.forEach(function(p){var n=c[p];h+='<button data-p="'+p+'" class="'+(p===page?"on":"")+'">'+PLAB[p]+(p!=="mel"?' <i class="'+(n>0?"hot":"")+'">'+(n==null?"–":n)+"</i>":"")+"</button>"});
  var tb=$("tabs");tb.innerHTML=h;
  tb.querySelectorAll("button").forEach(function(b){b.onclick=function(){var p=b.getAttribute("data-p");showPage(p,PAGES.indexOf(p)>PAGES.indexOf(page)?1:-1);openDetail(p)}});
 }
 function showPage(p,dir){
  if(PAGES.indexOf(p)<0)return;page=p;
  el.querySelectorAll("section[data-p]").forEach(function(s){var on=s.getAttribute("data-p")===p;s.hidden=!on;s.classList.remove("inR","inL");if(on&&dir)s.classList.add(dir>0?"inR":"inL")});
  $("gcard").hidden=!(p==="defer"||p==="cms");
  updateTabs();
  try{localStorage.setItem("ams_page",p)}catch(e){}
  if(p==="defer"||p==="cms")autoRefresh();
  if(root.scrollTo)try{root.scrollTo(0,0)}catch(e){}
 }
 // 손가락으로 좌우로 밀면 페이지 전환 (옆으로 스크롤되는 영역·입력칸에서 시작한 동작은 제외)
 var app=el.querySelector(".mapp"),sx=0,sy=0,st0=0,skip=false;
 function hscroll(n){while(n&&n!==app){if(n.nodeType===1&&n.scrollWidth>n.clientWidth+4){var o=getComputedStyle(n).overflowX;if(o==="auto"||o==="scroll")return true}n=n.parentNode}return false}
 app.addEventListener("touchstart",function(e){if(e.touches.length!==1){skip=true;return}var q=e.touches[0];sx=q.clientX;sy=q.clientY;st0=Date.now();skip=hscroll(e.target)||/^(INPUT|TEXTAREA)$/.test(e.target.tagName)||zoomed()},{passive:true});
 app.addEventListener("touchend",function(e){if(skip||zoomed()||!e.changedTouches.length)return;var q=e.changedTouches[0],dx=q.clientX-sx,dy=q.clientY-sy;
  if(Math.abs(dx)>70&&Math.abs(dx)>Math.abs(dy)*1.8&&Date.now()-st0<900){var k=PAGES.indexOf(page)+(dx<0?1:-1);if(k>=0&&k<PAGES.length)showPage(PAGES[k],dx<0?1:-1)}},{passive:true});
 // Tail No. 를 바꾸면 DEFER · CMS · Work 가 그 기체 기준으로 자동 갱신 (로그인 없이 가능한 경우에만 자동 조회)
 function canAuto(){var mcp=!!(root.claude&&typeof root.claude.use==="function"),ok=false;try{ok=localStorage.getItem("ams_mcp_ok")==="1"}catch(e){}return(mcp&&ok)||!!gSaved()}
 var autoT=null;
 function autoRefresh(){clearTimeout(autoT);autoT=setTimeout(function(){
  if(TAIL.length<4||!canAuto())return;var now=Date.now();
  if(!(DF&&now-DF.at<FRESH)&&!LOADING.defer)loadDefer();
  var c=CMS["HL"+TAIL];if(!(c&&now-c.at<FRESH)&&!LOADING.cms)loadCms()},500)}
 // ---------- MEL Dashboard: MEL Entries / MEL Item / CDL / NEF 버튼 (눌러서 펼치고 접기) ----------
 function hasResult(host){return !!host.querySelector(".chr,.it,.nefr,.pf")}
 function drawBtns(){
  var h="";KEYS.forEach(function(k){h+='<button class="chip2 has'+(OPEN[k]?" open":"")+'" data-k="'+k+'">'+LAB[k]+"</button>"});
  $("btns").innerHTML=h;
  $("btns").querySelectorAll(".chip2").forEach(function(b){b.onclick=function(){var k=b.getAttribute("data-k");OPEN[k]=!OPEN[k];drawBtns();showLists()}});
 }
 function showLists(){
  var q=QRY.trim(),sel=KEYS.filter(function(k){return OPEN[k]});
  KEYS.forEach(function(k){var box=$("l-"+k),host=$(k==="mel"?"melhost":k+"host");
   // 검색 중: 선택한 버튼이 있으면 그 목록 안에서만, 없으면 전체에서 찾은 결과를 구분 라벨과 함께 표시
   var on=q?(hasResult(host)&&(!sel.length||OPEN[k])):OPEN[k];
   box.hidden=!on;
   var b=$("btns").querySelector('[data-k="'+k+'"]');if(b)b.classList.toggle("open",!!OPEN[k])});
  var none=q&&KEYS.every(function(k){return $("l-"+k).hidden}),ln=$("lnone");
  ln.hidden=!none;if(none)ln.textContent=sel.length?"선택한 목록("+sel.map(function(k){return LAB[k]}).join(", ")+")에서 결과가 없어요":"MEL Entries · MEL Item · CDL · NEF 어디에도 결과가 없어요";
 }

 // ---------- 파일 첨부 · 업데이트 (MEL / 운용절차 / CDL / NEF / Work) ----------
 var DAT={mel:null,cdl:null,nef:null},HAVE={ops:"",cdl:""},PANEL_INIT=false,attBox=null,wkAtt=null;
 function openPdf(f){return loadPdfjs(base).then(function(P){return readBuf(f).then(function(b){return P.getDocument({data:new Uint8Array(b)}).promise})})}
 function persist(k,v){return kvSet(k,v).then(function(){return true},function(){return false})}
 function savedNote(ok){return ok?"":" (이 화면에서는 저장이 안 돼서 닫으면 사라져요)"}
 function makeAttach(specs,collapsed){
  var box=document.createElement("div");box.className="att";
  var rows=specs.map(function(s){return'<div class="arow" data-k="'+s.k+'"><div class="ai"><b>'+s.label+'</b><span class="as"></span></div><label class="ab">파일 선택<input type="file" accept="'+s.accept+'"></label></div>'}).join("");
  var body=rows+'<div class="apg" hidden><div class="bar"><i></i></div><span></span></div><div class="aer"></div><button type="button" class="areset">첨부한 파일 지우고 기본값으로 되돌리기</button>';
  box.innerHTML=collapsed?'<button type="button" class="att-t"><span>📎 파일 첨부 · 업데이트</span><span class="ar">›</span></button><div class="att-b" hidden>'+body+"</div>":'<div class="att-b">'+body+"</div>";
  if(collapsed){var tb=box.querySelector(".att-t"),bb=box.querySelector(".att-b");tb.onclick=function(){bb.hidden=!bb.hidden;tb.querySelector(".ar").style.transform=bb.hidden?"":"rotate(90deg)"}}
  var apg=box.querySelector(".apg"),aer=box.querySelector(".aer");
  function prog(msg,p){apg.hidden=false;apg.querySelector("span").textContent=msg;apg.querySelector(".bar i").style.width=Math.round((p||0)*100)+"%"}
  specs.forEach(function(s){var inp=box.querySelector('[data-k="'+s.k+'"] input');
   inp.onchange=function(){var f=inp.files[0];inp.value="";if(!f)return;aer.textContent="";aer.style.color="";prog("파일 읽는 중…",0);
    Promise.resolve().then(function(){return s.run(f,prog)}).then(function(msg){apg.hidden=true;aer.style.color="var(--gr)";aer.textContent=msg||"업데이트했어요";box.refresh()}).catch(function(e){apg.hidden=true;aer.style.color="#d33";aer.textContent="실패: "+(e&&e.message||e)})}});
  var rs=box.querySelector(".areset"),armed=0;
  rs.onclick=function(){if(!armed){armed=1;rs.textContent="한 번 더 누르면 삭제하고 새로 불러옵니다";setTimeout(function(){armed=0;rs.textContent="첨부한 파일 지우고 기본값으로 되돌리기"},4000);return}
   var keys=[];specs.forEach(function(s){(s.keys||[]).forEach(function(k){keys.push(k)})});
   Promise.all(keys.map(kvDel)).then(function(){root.location.reload()})};
  box.refresh=function(){specs.forEach(function(s){box.querySelector('[data-k="'+s.k+'"] .as').textContent=s.status()})};
  box.refresh();return box;
 }
 function saveMel(d){DAT.mel=d;return persist("data:mel",d).then(function(ok){startMel(d);return ok})}
 var SP_MEL={k:"mel",label:"MEL (PDF)",accept:".pdf,.json",keys:["data:mel"],
  status:function(){var d=DAT.mel,m=d&&d.meta||{};return d?(m.src||"MEL")+" · ECAM "+d.entries.length+"건 · Item "+Object.keys(d.items).length+"개":"-"},
  run:function(f,prog){
   if(/\.json$/i.test(f.name))return readBuf(f).then(function(b){var j=JSON.parse(new TextDecoder().decode(b));if(!j.entries||!j.items)throw new Error("MEL 데이터 파일이 아니에요");if(!j.ops)j.ops=DAT.mel.ops;return saveMel(j)}).then(function(ok){return"MEL 데이터를 바꿨어요"+savedNote(ok)});
   return openPdf(f).then(function(doc){return root.MelPdf.parseMel(doc,function(l,i,n){prog(l+" "+i+"/"+n,i/n)}).then(function(r){
    if(r.entries.length<50)throw new Error("MEL 파일이 아닌 것 같아요 (ECAM 경고 "+r.entries.length+"건)");
    var d=DAT.mel;d.entries=r.entries;d.items=r.items;d.meta=d.meta||{};d.meta.src=f.name.replace(/\.pdf$/i,"");d.meta.date=r.rev||d.meta.date;try{doc.destroy()}catch(e){}return saveMel(d)})}).then(function(ok){return f.name+" 기준으로 MEL을 업데이트했어요"+savedNote(ok)})}};
 var SP_OPS={k:"ops",label:"MEL OPERATIONAL PROCEDURES (PDF)",accept:".pdf",keys:["data:mel","pdf:ops"],
  status:function(){var m=DAT.mel&&DAT.mel.meta||{};return(m.ops?m.ops+" 기준 · ":"")+"운용절차 "+(DAT.mel?Object.keys(DAT.mel.ops||{}).length:0)+"개 · 원본 PDF "+(HAVE.ops?"저장됨":"앱 내장")},
  run:function(f,prog){return openPdf(f).then(function(doc){return root.MelPdf.parseOps(doc,function(l,i,n){prog(l+" "+i+"/"+n,i/n)}).then(function(r){
   if(Object.keys(r.ops).length<50)throw new Error("운용절차 파일이 아닌 것 같아요 ("+Object.keys(r.ops).length+"건)");
   var d=DAT.mel;d.ops=r.ops;d.meta=d.meta||{};d.meta.ops=r.rev||d.meta.ops;try{doc.destroy()}catch(e){}
   return persist("pdf:ops",{name:f.name,blob:f,ts:Date.now()}).then(function(ok1){HAVE.ops=ok1?f.name:"";docP.ops=null;return saveMel(d).then(function(ok2){return ok1&&ok2})})})}).then(function(ok){return f.name+" 기준으로 운용절차를 업데이트했어요"+savedNote(ok)})}};
 var SP_CDL={k:"cdl",label:"CDL (PDF)",accept:".pdf",keys:["data:cdl","pdf:cdl"],
  status:function(){var d=DAT.cdl,m=d&&d.meta||{};return d?(m.src||"CDL")+(m.date?" · "+m.date:"")+" · 항목 "+d.chapters.reduce(function(a,c){return a+c.subs.length},0)+"개 · 원본 PDF "+(HAVE.cdl?"저장됨":"앱 내장"):"-"},
  run:function(f,prog){return openPdf(f).then(function(doc){return root.MelPdf.parseCdl(doc,function(l,i,n){prog(l+" "+i+"/"+n,i/n)},f.name).then(function(r){
   var n=r.chapters.reduce(function(a,c){return a+c.subs.length},0);if(n<10)throw new Error("CDL 파일이 아닌 것 같아요 (항목 "+n+"개)");try{doc.destroy()}catch(e){}
   return persist("pdf:cdl",{name:f.name,blob:f,ts:Date.now()}).then(function(ok1){HAVE.cdl=ok1?f.name:"";docP.cdl=null;return persist("data:cdl",r).then(function(ok2){startCdl(r);return ok1&&ok2})})})}).then(function(ok){return f.name+" 기준으로 CDL을 업데이트했어요"+savedNote(ok)})}};
 var SP_NEF={k:"nef",label:"NEF (엑셀 .xlsx)",accept:".xlsx",keys:["data:nef"],
  status:function(){var d=DAT.nef;return d?((d.meta&&d.meta.src)||"NEF")+" · 항목 "+d.cats.reduce(function(a,c){return a+c.items.length},0)+"개":"-"},
  run:function(f,prog){if(/\.xls$/i.test(f.name))throw new Error("엑셀에서 .xlsx 형식으로 저장해서 올려 주세요");
   return readBuf(f).then(function(b){return root.XlsxLite.read(b)}).then(function(rows){var r=root.XlsxLite.parseNef(rows,f.name),n=r.cats.reduce(function(a,c){return a+c.items.length},0);if(n<3)throw new Error("NEF 목록 형식이 아니에요 (항목 "+n+"개)");DAT.nef=r;return persist("data:nef",r).then(function(ok){startNef(r);return ok})}).then(function(ok){return f.name+" 기준으로 NEF를 업데이트했어요"+savedNote(ok)})}};
 var SP_WORK={k:"work",label:"Work (엑셀 .xlsx)",accept:".xlsx",keys:["data:work"],
  status:function(){return WORK?((WORK.meta&&WORK.meta.src)||"Work")+" · 기록 "+(WORK.meta&&WORK.meta.rows||0)+"건 · 기체 "+Object.keys(WORK.regs).length+"대":"-"},
  run:function(f,prog){if(/\.xls$/i.test(f.name))throw new Error("엑셀에서 .xlsx 형식으로 저장해서 올려 주세요");
   return readBuf(f).then(function(b){return root.XlsxLite.read(b)}).then(function(rows){var r=root.XlsxLite.parseWork(rows,f.name);if(!r.meta||r.meta.rows<1)throw new Error("Work 엑셀 형식이 아니에요 (Reg, ATA, Date, Title … 열이 필요해요)");WORK=prepWork(r);return persist("data:work",r).then(function(ok){refreshAll();return ok})}).then(function(ok){return f.name+" 기준으로 Work를 업데이트했어요 ("+WORK.meta.rows+"건)"+savedNote(ok)})}};
 function prepWork(W){var cnt={};Object.keys(W.regs).forEach(function(k){W.regs[k].forEach(function(x){var b=k+"|"+(x.d||"")+"|"+(x.a||"")+"|"+(x.t||"")+"|"+(x.m||x.s||"").slice(0,40);cnt[b]=(cnt[b]||0)+1;x._id=b+"#"+cnt[b];WIDX[x._id]=x})});return W}
 var WIDX={},WEDIT={},WNOTE={};try{WEDIT=JSON.parse(localStorage.getItem("ams_wedit")||"{}");WNOTE=JSON.parse(localStorage.getItem("ams_wnote")||"{}")}catch(e){}
 function pjs(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
 // ---------- MEL ----------
 function startMel(data){
  mel=root.EcamMel.mount($("melhost"),{data:data,embedded:true,tail:TAIL,onTail:function(r){setTail(r,"mel")},renderOps:function(segs,host){return renderSegs("ops",segs,host)}});
  mel.setQuery(QRY);showLists();
  var mt=data.meta||{};$("pfoot").textContent=(mt.src||"MEL")+" 기준 · 참고용 (출발 판단은 공식 MEL 원문으로 확인)";
  DAT.mel=data;startItems(data);
  if(!PANEL_INIT){PANEL_INIT=true;mkCms($("cmsp"));mkDefer($("defer"))}
  if(attBox)attBox.refresh();
 }

 // ---------- MEL Item (챕터별 목록 → 항목을 누르면 A·B·C·D 전부) ----------
 var ITEMCH={"21":"Air Conditioning","22":"Auto Flight","23":"Communications","24":"Electrical Power","25":"Equipment / Furnishings","26":"Fire Protection","27":"Flight Controls","28":"Fuel","29":"Hydraulic Power","30":"Ice & Rain Protection","31":"Indicating / Recording","32":"Landing Gear","33":"Lights","34":"Navigation","35":"Oxygen","36":"Pneumatic","46":"Information Systems","47":"Inert Gas System","49":"APU","52":"Doors","56":"Windows","70":"Engine","73":"Engine Fuel and Control","74":"Ignition","76":"Engine Controls","77":"Engine Indicating","78":"Exhaust","79":"Oil","80":"Starting"};
 function startItems(data){
  var host=$("itemhost"),OC={},OK={},Q="";
  host.innerHTML='<div class="list" data-id="il"></div>';var L=host.querySelector('[data-id="il"]');
  var chs={};Object.keys(data.items).sort().forEach(function(n){var c=n.slice(0,2);(chs[c]=chs[c]||[]).push(n)});
  function ttl(n){return n+"  "+String(data.items[n][0].t||"").replace(/[\ue000-\uf8ff]/g,"").trim()}
  function hay(n){return data.items[n].map(function(b){return b.n+" "+b.t+" "+b.subs.map(function(s){return s.c+" "+s.t}).join(" ")}).join(" ").toLowerCase()}
  function draw(){
   var r=TAIL,k=Q.trim().toLowerCase(),ws=k?k.split(/\s+/):[],h="";
   Object.keys(chs).sort().forEach(function(c){
    var rows=chs[c].filter(function(n){if(!data.items[n].some(function(b){return apOK(b.ap,r)}))return false;if(!ws.length)return true;var hy=hay(n);return ws.every(function(w){return hy.indexOf(w)>=0})});
    if(!rows.length)return;
    var open=k||OC[c];
    h+='<div class="chr" data-c="'+c+'"><div class="ch">'+esc(c+" "+(ITEMCH[c]||""))+' <small>('+rows.length+')</small></div><span class="ar" style="'+(open?"transform:rotate(90deg)":"")+'">›</span></div>';
    if(open)rows.forEach(function(n){h+='<div class="it'+(OK[n]?" open":"")+'" data-n="'+n+'"><div class="hd"><span>'+esc(ttl(n))+'</span><span class="rt"><span class="ar">›</span></span></div><div class="bd">'+(OK[n]?'<div class="ibody" data-n="'+n+'"></div>':"")+"</div></div>"})});
   L.innerHTML=h||'<div class="em">결과 없음</div>';
   L.querySelectorAll(".ibody").forEach(function(b){mel.renderRef(b,b.getAttribute("data-n"),r,false,true)});
   showLists();
  }
  L.addEventListener("click",function(e){
   if(e.target.closest(".ibody"))return;
   var c=e.target.closest(".chr");if(c){var k=c.getAttribute("data-c");OC[k]=!OC[k];draw();return}
   var hd=e.target.closest(".hd");if(hd){var n=hd.parentNode.getAttribute("data-n");OK[n]=!OK[n];draw()}});
  items={setTail:function(){draw()},setQuery:function(v){Q=v;draw()}};
  draw();
 }
 // ---------- CDL ----------
 function startCdl(data){DAT.cdl=data;
  var host=$("cdlhost"),OC={},OS={},Q="";
  host.innerHTML='<div class="list" data-id="cl"></div>';
  var L=host.querySelector('[data-id="cl"]');
  function blockHTML(sk,b,bi){return'<div class="cdlb"><div class="cdlv" data-seg="'+esc(JSON.stringify([b.seg]))+'"></div><div class="cdlt" style="display:none">'+esc(b.x)+"</div></div>"}
  function subs(c,k,r){return c.subs.filter(function(s){var ok=s.pages.some(function(p){return p.blocks.some(function(b){return apOK(b.ap,r)})});if(!ok)return false;if(!k)return true;
   var hay=(s.code+" "+s.t+" "+c.t+" "+s.pages.map(function(p){return p.blocks.map(function(b){return b.x}).join(" ")}).join(" ")).toLowerCase();return k.split(/\s+/).every(function(w){return hay.indexOf(w)>=0})}).sort(function(a,b){if(!k)return 0;var f=function(s){return(s.code+" "+s.t).toLowerCase().indexOf(k)>=0?0:1};return f(a)-f(b)})}
  function draw(){
   var r=TAIL,k=Q.trim().toLowerCase(),h="";
   data.chapters.forEach(function(c){var ss=subs(c,k,r);if(!ss.length)return;
    var open=k||OC[c.c+c.t];
    h+='<div class="chr" data-c="'+esc(c.c+c.t)+'"><div class="ch">'+esc(c.c==="GEN"?"General":c.c+" "+c.t)+'</div><span class="ar" style="'+(open?"transform:rotate(90deg)":"")+'">›</span></div>';
    if(!open)return;
    ss.forEach(function(s){var key=s.code,op=OS[key];
     h+='<div class="pc"><div class="pf" data-s="'+esc(key)+'"><span>'+esc(s.code+"  "+s.t)+'</span><span class="ar" style="'+(op?"transform:rotate(90deg)":"")+'">›</span></div>';
     if(op){h+="<div>";s.pages.forEach(function(p){p.blocks.forEach(function(b,bi){if(!apOK(b.ap,r))return;h+=blockHTML(key,b,p.n+"."+bi)})});h+="</div>"}
     h+="</div>"})});
   L.innerHTML=h||'<div class="em">결과 없음</div>';
   L.querySelectorAll(".cdlv").forEach(function(v){var segs=JSON.parse(v.getAttribute("data-seg")),tx=v.nextElementSibling;
    v.innerHTML='<div class="min" style="color:#555;padding:6px">원본 페이지 불러오는 중…</div>';
    renderSegs("cdl",segs,v).then(function(ok){if(ok)tx.style.display="none";else v.style.display="none",tx.style.display="block"})});
   showLists();
  }
  L.addEventListener("click",function(e){var c=e.target.closest(".chr");if(c){var k=c.getAttribute("data-c");OC[k]=!OC[k];draw();return}var s=e.target.closest(".pf");if(s){var k2=s.getAttribute("data-s");OS[k2]=!OS[k2];draw()}});
  cdl={setTail:function(){draw()},setQuery:function(v){Q=v;draw()}};
  draw();
 }
 // ---------- NEF ----------
 function startNef(data){DAT.nef=data;
  var host=$("nefhost"),OC={},Q="";
  host.innerHTML='<div class="list" data-id="nl"></div>';
  var L=host.querySelector('[data-id="nl"]');
  function desc(d){var m=/(NOTE:.*)$/.exec(d);return m?esc(d.slice(0,m.index))+"<em>"+esc(m[1])+"</em>":esc(d)}
  function draw(){
   var k=Q.trim().toLowerCase(),ws=k?k.split(/\s+/):[],h="";
   data.cats.forEach(function(c){var items=c.items.filter(function(it){var hay=(it.n+" "+it.d).toLowerCase();return ws.every(function(w){return hay.indexOf(w)>=0})});if(!items.length)return;
    var open=k||OC[c.k];
    h+='<div class="chr" data-c="'+esc(c.k)+'"><div class="ch">'+esc(c.k+". "+c.t)+' <small>('+items.length+')</small></div><span class="ar" style="'+(open?"transform:rotate(90deg)":"")+'">›</span></div>';
    if(open)items.forEach(function(it){h+='<div class="nefr"><span class="nefn">'+esc(it.n)+'</span><span class="nefd">'+desc(it.d)+(it.cut?'<span class="nefc">※ 원본 이미지 하단이 잘려 내용 일부만 확인됨</span>':"")+"</span></div>"})});
   L.innerHTML=h||'<div class="em">결과 없음</div>';
   showLists();
  }
  L.addEventListener("click",function(e){var c=e.target.closest(".chr");if(c){var k=c.getAttribute("data-c");OC[k]=!OC[k];draw()}});
  nef={setTail:function(){},setQuery:function(v){Q=v;draw()}};
  draw();
 }
 // ---------- 공용: 검색어 · Tail No (한 곳에서 입력) ----------
 function setTail(v,from){v=String(v||"").replace(/\D/g,"");if(v===TAIL)return;TAIL=v;try{localStorage.setItem("ecam_reg",v)}catch(e){}
  if(rI.value!==v)rI.value=v;if(from!=="mel"&&mel)mel.setTail(v);if(items)items.setTail(v);if(cdl)cdl.setTail(v);refreshAll();autoRefresh()}
 qI.oninput=function(){QRY=qI.value;if(mel)mel.setQuery(QRY);if(items)items.setQuery(QRY);if(cdl)cdl.setQuery(QRY);if(nef)nef.setQuery(QRY);WQ=QRY;refreshAll();showLists()};
 rI.oninput=function(){setTail(rI.value,"top")};
 // ---------- 시작 ----------
 function fail(id,m){$(id).innerHTML='<div style="padding:12px 16px;color:#d33;font-size:13px">'+esc(m)+"</div>"}
 drawBtns();buildGcard($("gcard"));
 attBox=makeAttach([SP_MEL,SP_OPS,SP_CDL,SP_NEF],true);$("att").appendChild(attBox);
 var p0="mel";try{p0=localStorage.getItem("ams_page")||"mel"}catch(e){}showPage(PAGES.indexOf(p0)>=0?p0:"mel",0);
 if(gId()&&!(root.claude&&typeof root.claude.use==="function"))setTimeout(function(){loadGis().catch(function(){})},300);
 var d=opts.data||{};
 function ld(k,url){return kvGet("data:"+k).then(function(s){if(s)return s;return d[k]?d[k]:getJSON(dataBase+url)})}
 var P4=ld("work","work-data.json"),P1=ld("mel","mel-data.json"),P2=ld("cdl","cdl-data.json"),P3=ld("nef","nef-data.json");
 ["ops","cdl"].forEach(function(k){kvGet("pdf:"+k).then(function(r){HAVE[k]=r?(r.name||"저장됨"):"";if(attBox)attBox.refresh()})});
 P1.then(startMel).catch(function(e){fail("melhost","MEL 데이터를 불러오지 못했어요 ("+(e&&e.message||e)+")")});
 P2.then(startCdl).catch(function(e){fail("cdlhost","CDL 데이터를 불러오지 못했어요 ("+(e&&e.message||e)+")")});
 P4.then(function(w){WORK=prepWork(w);mkWork($("wfp"))}).catch(function(e){fail("wfp","Work 데이터를 불러오지 못했어요 ("+(e&&e.message||e)+")")});
 P3.then(startNef).catch(function(e){fail("nefhost","NEF 데이터를 불러오지 못했어요 ("+(e&&e.message||e)+")")});
 autoRefresh();
 setInterval(function(){PANELS.forEach(function(p){if(p.busy){p.busy("defer");p.busy("cms")}})},30000);
 return{open:function(k,on){OPEN[k]=on!==false;drawBtns();showLists()}};
}
root.MelApp={mount:mount};
})(typeof window!=="undefined"?window:this);
