/*! MelApp — MEL · CDL · NEF 앱 셸 (탭, 파일 첨부/개정 교체, 원본 PDF 페이지 표시)
 *  의존: ecam-mel.js, pdf-parse.js, (필요 시) pdf.min.js + pdf.worker.min.js */
(function(root){
"use strict";
var CSS=".mapp{--ln:#aaa;--tx:#111;--sub:#555;--gr:#1f9d3a;--card:#fff;--bg:#f3f4f6;font:16px/1.4 system-ui,-apple-system,'Noto Sans KR',sans-serif;color:var(--tx);background:var(--bg);min-height:100vh}"+
"@media (prefers-color-scheme:dark){:root:not([data-theme=light]) .mapp{--ln:#555;--tx:#f1f1f1;--sub:#a0a4ab;--gr:#4cd16a;--card:#1a1d23;--bg:#0f1115}}"+
":root[data-theme=dark] .mapp{--ln:#555;--tx:#f1f1f1;--sub:#a0a4ab;--gr:#4cd16a;--card:#1a1d23;--bg:#0f1115}"+
".mapp *{box-sizing:border-box}"+
".mapp .mtabs{position:sticky;top:env(safe-area-inset-top,0px);z-index:30;display:flex;background:#000}"+
".mapp .mtabs button{flex:1;background:none;border:0;color:#7a7a7a;font:600 22px system-ui,-apple-system,sans-serif;padding:16px 0;cursor:pointer}"+
".mapp .mtabs button.on{color:#fff;font-weight:800}"+
".mapp section[hidden]{display:none}"+
".mapp .att{margin:8px 16px 40px;border:1px solid var(--ln);border-radius:12px;background:var(--card);padding:12px}"+
".mapp .att h3{margin:0 0 8px;font-size:15px}"+
".mapp .ar2{display:flex;align-items:center;gap:10px;padding:8px 0;border-top:1px solid var(--ln)}"+
".mapp .ar2:first-of-type{border-top:0}"+
".mapp .ar2 .i{flex:1;min-width:0}.mapp .ar2 b{display:block;font-size:15px}"+
".mapp .ar2 .s{display:block;font-size:12px;color:var(--sub);overflow-wrap:anywhere}"+
".mapp .ab{flex:none;background:var(--gr);color:#fff;border-radius:10px;padding:9px 14px;font-weight:700;font-size:14px;cursor:pointer}"+
".mapp .ab input{display:none}"+
".mapp .pg{margin-top:8px}.mapp .pg[hidden]{display:none}"+
".mapp .bar{height:8px;border-radius:4px;background:var(--ln);overflow:hidden}.mapp .bar i{display:block;height:100%;width:0;background:var(--gr);transition:width .2s}"+
".mapp .pg span{font-size:12px;color:var(--sub)}"+
".mapp .er{color:#d33;font-size:13px;margin-top:6px}"+
".mapp .ds{padding:14px 16px 0}.mapp .ds h2{margin:0 0 4px;font-size:22px}.mapp .ds .r{color:var(--sub);font-size:13px;margin-bottom:10px;overflow-wrap:anywhere}"+
".mapp .ds input.q{width:100%;padding:12px;border-radius:10px;border:1px solid var(--ln);background:var(--card);color:var(--tx);font-size:16px}"+
".mapp .ds .hint{color:var(--sub);text-align:center;padding:28px 8px}"+
".mapp .ds .row{background:var(--card);border-radius:10px;padding:10px 12px;margin-top:8px;cursor:pointer}"+
".mapp .ds .row b{font-size:14px}.mapp .ds .row small{display:block;color:var(--sub);margin-top:2px;overflow-wrap:anywhere}"+
".mapp .ds .nav{display:flex;gap:8px;align-items:center;margin:12px 0 6px}.mapp .ds .nav span{flex:1;text-align:center;font-weight:700}"+
".mapp .ds .nav button{background:var(--gr);color:#fff;border:0;border-radius:10px;padding:8px 14px;font:700 15px system-ui}"+
".mapp .ds .cv{background:#fff;border-radius:6px;padding:4px}.mapp .ds .cv canvas{display:block;width:100%;height:auto}";
// ---------- IndexedDB ----------
var DBP=null;
function db(){if(!DBP)DBP=new Promise(function(res,rej){var r=indexedDB.open("ecam-mel",1);r.onupgradeneeded=function(){r.result.createObjectStore("kv")};r.onsuccess=function(){res(r.result)};r.onerror=function(){rej(r.error)}});return DBP}
function kvGet(k){return db().then(function(d){return new Promise(function(res){var q=d.transaction("kv").objectStore("kv").get(k);q.onsuccess=function(){res(q.result)};q.onerror=function(){res(undefined)}})}).catch(function(){return undefined})}
function kvSet(k,v){return db().then(function(d){return new Promise(function(res,rej){var t=d.transaction("kv","readwrite");t.objectStore("kv").put(v,k);t.oncomplete=function(){res(true)};t.onerror=function(){rej(t.error)}})})}
// ---------- pdf.js ----------
var PJ=null;
function loadPdfjs(base){
 if(PJ)return PJ;
 PJ=new Promise(function(res,rej){
  if(root.pdfjsLib){root.pdfjsLib.GlobalWorkerOptions.workerSrc=root.pdfjsLib.GlobalWorkerOptions.workerSrc||base+"pdf.worker.min.js";return res(root.pdfjsLib)}
  var s=document.createElement("script");s.src=base+"pdf.min.js";
  s.onload=function(){root.pdfjsLib.GlobalWorkerOptions.workerSrc=base+"pdf.worker.min.js";res(root.pdfjsLib)};
  s.onerror=function(){PJ=null;rej(new Error("PDF 엔진(pdf.js)을 불러오지 못했어요"))};
  document.head.appendChild(s)});
 return PJ;
}
function esc(t){return String(t==null?"":t).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function readBuf(f){return f.arrayBuffer?f.arrayBuffer():new Promise(function(res,rej){var r=new FileReader();r.onload=function(){res(r.result)};r.onerror=rej;r.readAsArrayBuffer(f)})}

function mount(el,opts){
 opts=opts||{};
 var base=opts.pdfjsBase||"./";
 if(!document.getElementById("mapp-css")){var st=document.createElement("style");st.id="mapp-css";st.textContent=CSS;document.head.appendChild(st)}
 el.innerHTML='<div class="mapp"><div class="mtabs"><button data-t="mel">MEL</button><button data-t="cdl">CDL</button><button data-t="nef">NEF</button></div>'+
  '<section data-s="mel"><div data-id="melhost"></div><div class="att" data-id="melatt"><h3>파일 첨부 · 개정 시 교체</h3>'+
  attRow("mel","MEL","pdf,.json")+attRow("ops","MEL OPERATIONAL PROCEDURES","pdf")+'<div class="pg" data-id="melpg" hidden><div class="bar"><i></i></div><span></span></div><div class="er" data-id="melerr"></div></div></section>'+
  '<section data-s="cdl" hidden></section><section data-s="nef" hidden></section></div>';
 function $(i){return el.querySelector('[data-id="'+i+'"]')}
 function attRow(k,label,acc){return'<div class="ar2" data-k="'+k+'"><div class="i"><b>'+label+'</b><span class="s"></span></div><label class="ab">파일 선택<input type="file" accept=".'+acc+'"></label></div>'}
 var data=null,mel=null,opsDocP=null,docs={};
 // ---------- 탭 ----------
 var tabs=el.querySelectorAll(".mtabs button"),secs=el.querySelectorAll("section");
 function show(t){for(var i=0;i<tabs.length;i++)tabs[i].classList.toggle("on",tabs[i].getAttribute("data-t")===t);for(i=0;i<secs.length;i++)secs[i].hidden=secs[i].getAttribute("data-s")!==t;try{localStorage.setItem("melapp_tab",t)}catch(e){}window.scrollTo&&window.scrollTo(0,0)}
 for(var i=0;i<tabs.length;i++)tabs[i].onclick=function(){show(this.getAttribute("data-t"))};
 var t0="mel";try{t0=localStorage.getItem("melapp_tab")||"mel"}catch(e){}show(/^(mel|cdl|nef)$/.test(t0)?t0:"mel");
 // ---------- 진행 표시 ----------
 function busy(box,label,p){var pg=box.querySelector(".pg");pg.hidden=false;pg.querySelector("span").textContent=label;pg.querySelector(".bar i").style.width=Math.round((p||0)*100)+"%"}
 function idle(box){box.querySelector(".pg").hidden=true}
 // ---------- 운용절차 원본 페이지 ----------
 function opsDoc(){
  if(!opsDocP)opsDocP=kvGet("opsPdf").then(function(r){if(!r||!r.blob)return null;return loadPdfjs(base).then(function(P){return readBuf(r.blob).then(function(b){return P.getDocument({data:new Uint8Array(b)}).promise})})}).catch(function(){return null});
  return opsDocP;
 }
 function renderSegs(doc,segs,host){
  host.innerHTML="";var dpr=Math.min(2.5,root.devicePixelRatio||1),css=host.clientWidth||320,chain=Promise.resolve();
  segs.forEach(function(g){chain=chain.then(function(){return doc.getPage(g[0]).then(function(page){
   var xMin=g[5]||0,xMax=g[6]||g[3],cw=xMax-xMin,scale=css/cw*dpr,H=g[1]-g[2];
   var cv=document.createElement("canvas");cv.width=Math.round(cw*scale);cv.height=Math.max(1,Math.round(H*scale));
   host.appendChild(cv);
   return page.render({canvasContext:cv.getContext("2d"),viewport:page.getViewport({scale:scale}),transform:[1,0,0,1,-xMin*scale,-(g[4]-g[1])*scale]}).promise;
  })})});
  return chain.then(function(){return true});
 }
 function renderOps(segs,host){return opsDoc().then(function(doc){if(!doc)return false;return renderSegs(doc,segs,host)}).catch(function(){return false})}
 // ---------- MEL 화면 ----------
 function melStatus(){
  var m=(data&&data.meta)||{};
  el.querySelector('[data-k="mel"] .s').textContent=(m.src||"-")+(m.date?" · "+m.date:"")+(data?" · ECAM "+data.entries.length+"건":"");
  kvGet("opsPdf").then(function(r){el.querySelector('[data-k="ops"] .s').textContent=(m.ops?m.ops+" 기준 · ":"")+(r&&r.name?"원본 PDF 연결됨 ("+r.name+")":"원본 PDF 없음 — 첨부하면 원본 페이지 그대로 표시")})
 }
 function startMel(){
  mel=root.EcamMel.mount($("melhost"),{data:data,renderOps:renderOps});
  melStatus();
 }
 function loadData(){
  return kvGet("data").then(function(d){
   if(d&&d.entries&&d.items)return d;
   if(opts.data)return opts.data;
   return fetch(opts.dataUrl||"mel-data.json").then(function(r){return r.json()});
  });
 }
 function fail(box,e){idle(box);box.querySelector(".er").textContent="실패: "+(e&&e.message||e)}
 function updateMel(kind,file){
  var box=$("melatt");box.querySelector(".er").textContent="";
  if(/\.json$/i.test(file.name)){
   return readBuf(file).then(function(b){var j=JSON.parse(new TextDecoder().decode(b));if(!j.entries||!j.items)throw new Error("mel-data.json 형식이 아니에요");if(!j.ops)j.ops=(data&&data.ops)||{};data=j;return kvSet("data",data)}).then(function(){startMel()}).catch(function(e){fail(box,e)});
  }
  busy(box,"PDF 엔진 불러오는 중…",0);
  return loadPdfjs(base).then(function(P){return readBuf(file).then(function(b){return P.getDocument({data:new Uint8Array(b)}).promise})}).then(function(doc){
   var cb=function(l,i,n){busy(box,l+" "+i+"/"+n,i/n)};
   if(kind==="mel")return root.MelPdf.parseMel(doc,cb).then(function(r){
    if(r.entries.length<50)throw new Error("MEL 파일이 아닌 것 같아요 (ECAM "+r.entries.length+"건)");
    data.entries=r.entries;data.items=r.items;data.meta=data.meta||{};data.meta.src=file.name.replace(/\.pdf$/i,"");data.meta.date=r.rev||data.meta.date;doc.destroy&&doc.destroy()});
   return root.MelPdf.parseOps(doc,cb).then(function(r){
    if(Object.keys(r.ops).length<50)throw new Error("운용절차 파일이 아닌 것 같아요 ("+Object.keys(r.ops).length+"건)");
    data.ops=r.ops;data.meta=data.meta||{};data.meta.ops=r.rev||data.meta.ops;doc.destroy&&doc.destroy();opsDocP=null;
    return kvSet("opsPdf",{name:file.name,blob:file,ts:Date.now()})});
  }).then(function(){busy(box,"저장 중…",1);return kvSet("data",data)}).then(function(){idle(box);startMel()}).catch(function(e){fail(box,e)});
 }
 el.querySelectorAll('[data-s="mel"] .ar2').forEach(function(row){var inp=row.querySelector("input");inp.onchange=function(){var f=inp.files[0];inp.value="";if(f)updateMel(row.getAttribute("data-k"),f)}});

 // ---------- CDL / NEF : 원본 PDF 페이지 뷰어 ----------
 function docScreen(key,label){
  var sec=el.querySelector('[data-s="'+key+'"]'),idx=null,docP=null,cur=0;
  sec.innerHTML='<div class="ds"><h2>'+label+'</h2><div class="r" data-id="'+key+'r"></div><input class="q" type="search" placeholder="'+label+' 검색 (예: 단어, 번호)"><div data-id="'+key+'l"></div><div data-id="'+key+'v" hidden><div class="nav"><button data-n="-1">‹</button><span></span><button data-n="1">›</button></div><div class="cv"></div></div></div>'+
   '<div class="att"><h3>파일 첨부 · 개정 시 교체</h3>'+attRow(key,label,"pdf")+'<div class="pg" hidden><div class="bar"><i></i></div><span></span></div><div class="er"></div></div>';
  var q=sec.querySelector(".q"),L=$(key+"l"),V=$(key+"v"),box=sec.querySelector(".att");
  function pdf(){if(!docP)docP=kvGet(key+"Pdf").then(function(r){if(!r)return null;return loadPdfjs(base).then(function(P){return readBuf(r.blob).then(function(b){return P.getDocument({data:new Uint8Array(b)}).promise})})}).catch(function(){return null});return docP}
  function status(){
   $(key+"r").textContent=idx?(idx.name+(idx.rev?" · "+idx.rev:"")+" · "+idx.pages.length+"쪽"):"";
   sec.querySelector(".ar2 .s").textContent=idx?(idx.name+(idx.rev?" · "+idx.rev:"")):"첨부된 파일 없음";
   if(!idx){L.innerHTML='<div class="hint">아래에서 '+label+' PDF 파일을 첨부하세요.</div>'}else search();
  }
  function search(){
   if(!idx)return;var k=q.value.trim().toLowerCase();
   if(!k){L.innerHTML='<div class="hint">검색어를 입력하면 해당 쪽을 원본 그대로 보여줍니다.</div>';return}
   var ws=k.split(/\s+/),out=[];
   for(var i=0;i<idx.pages.length&&out.length<80;i++){var tx=idx.pages[i],lo=tx.toLowerCase(),ok=true;for(var j=0;j<ws.length;j++)if(lo.indexOf(ws[j])<0){ok=false;break}
    if(ok){var p=lo.indexOf(ws[0]);out.push('<div class="row" data-p="'+(i+1)+'"><b>'+(i+1)+'쪽</b><small>'+esc(tx.slice(Math.max(0,p-30),p+90).replace(/\s+/g," "))+'</small></div>')}}
   L.innerHTML=out.join("")||'<div class="hint">결과 없음</div>';
  }
  function open(n){
   cur=Math.max(1,Math.min(idx.pages.length,n));V.hidden=false;V.querySelector(".nav span").textContent=cur+" / "+idx.pages.length;
   var host=V.querySelector(".cv");host.innerHTML='<div class="hint">불러오는 중…</div>';
   pdf().then(function(doc){if(!doc){host.innerHTML='<div class="hint">원본 PDF를 열 수 없어요. 다시 첨부해 주세요.</div>';return}
    return doc.getPage(cur).then(function(page){var dpr=Math.min(2.5,root.devicePixelRatio||1),css=host.clientWidth||320,vp0=page.getViewport({scale:1}),scale=css/vp0.width*dpr;
     var cv=document.createElement("canvas");cv.width=Math.round(vp0.width*scale);cv.height=Math.round(vp0.height*scale);host.innerHTML="";host.appendChild(cv);
     return page.render({canvasContext:cv.getContext("2d"),viewport:page.getViewport({scale:scale})}).promise})}).catch(function(e){host.innerHTML='<div class="hint">'+esc(e&&e.message||e)+"</div>"});
   V.scrollIntoView&&V.scrollIntoView({block:"start"});
  }
  q.oninput=function(){V.hidden=true;search()};
  L.onclick=function(ev){var r=ev.target.closest(".row");if(r)open(+r.getAttribute("data-p"))};
  V.querySelectorAll(".nav button").forEach(function(b){b.onclick=function(){open(cur+(+b.getAttribute("data-n")))}});
  var inp=sec.querySelector('.ar2 input');
  inp.onchange=function(){var f=inp.files[0];inp.value="";if(!f)return;
   box.querySelector(".er").textContent="";busy(box,"PDF 엔진 불러오는 중…",0);
   loadPdfjs(base).then(function(P){return readBuf(f).then(function(b){return P.getDocument({data:new Uint8Array(b)}).promise})}).then(function(doc){
    var pages=[],i=1,n=doc.numPages;
    function next(){if(i>n)return Promise.resolve();return root.MelPdf.readPage(doc,i).then(function(P){pages.push(P.lines.map(function(l){return l.t}).join("\n"));if(i%10===0||i===n)busy(box,"쪽 읽는 중 "+i+"/"+n,i/n);i++;return next()})}
    return next().then(function(){
     var m=/\b(\d{1,2}\s?(?:JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)[A-Z]*\s?\d{2,4})\b/i.exec(pages.slice(0,4).join("\n"));
     idx={name:f.name.replace(/\.pdf$/i,""),rev:m?m[1]:"",pages:pages};
     return kvSet(key+"Pdf",{name:f.name,blob:f,ts:Date.now()}).then(function(){return kvSet(key+"Idx",idx)})}).then(function(){docP=null;doc.destroy&&doc.destroy();idle(box);V.hidden=true;status()})
   }).catch(function(e){fail(box,e)});
  };
  kvGet(key+"Idx").then(function(r){idx=r||null;status()});
 }
 docScreen("cdl","CDL");docScreen("nef","NEF");
 // ---------- 시작 ----------
 loadData().then(function(d){data=d;startMel()}).catch(function(e){$("melhost").innerHTML='<div style="padding:24px;color:#d33">MEL 데이터를 불러오지 못했어요 ('+esc(e&&e.message||e)+')</div>'});
 return{show:show,mel:function(){return mel}};
}
root.MelApp={mount:mount};
})(typeof window!=="undefined"?window:this);
