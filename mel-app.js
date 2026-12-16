/*! MelApp — MEL · CDL · NEF 앱 셸 (좌우로 밀어 화면 전환, 원본 PDF 페이지 표시)
 *  의존: ecam-mel.js, (원본 페이지 표시 시) pdf.min.js + pdf.worker.min.js */
(function(root){
"use strict";
var CSS=".mapp{--bg:#f3f4f6;font:16px/1.4 system-ui,-apple-system,'Noto Sans KR',sans-serif;background:var(--bg);min-height:100vh;overflow-x:hidden;touch-action:pan-y pinch-zoom}"+
"@media (prefers-color-scheme:dark){:root:not([data-theme=light]) .mapp{--bg:#0f1115}}:root[data-theme=dark] .mapp{--bg:#0f1115}"+
".mapp *{box-sizing:border-box}"+
".mapp .mtabs{position:sticky;top:env(safe-area-inset-top,0px);z-index:30;display:flex;background:#000}"+
".mapp .mtabs button{flex:1;background:none;border:0;color:#7a7a7a;font:600 22px system-ui,-apple-system,sans-serif;padding:16px 0;cursor:pointer}"+
".mapp .mtabs button.on{color:#fff;font-weight:800}"+
".mapp section[hidden]{display:none}"+
"@keyframes mslR{from{transform:translateX(36px);opacity:.2}to{transform:none;opacity:1}}@keyframes mslL{from{transform:translateX(-36px);opacity:.2}to{transform:none;opacity:1}}"+
".mapp section.inR{animation:mslR .22s ease-out}.mapp section.inL{animation:mslL .22s ease-out}"+
".mapp .emel{min-height:calc(100vh - 60px)}"+
".mapp .nefn{display:inline-block;min-width:76px;font-weight:800;font-variant-numeric:tabular-nums;color:var(--gr)}"+
".mapp .nefd{display:block;font-weight:500;font-size:15px;line-height:1.45}"+
".mapp .nefd em{font-style:normal;color:var(--ac);font-weight:700}"+
".mapp .nefc{display:block;font-size:12px;color:var(--sub);margin-top:2px}"+
".mapp .nefr{background:var(--card);border-radius:12px;margin-bottom:8px;padding:11px 12px;display:flex;gap:10px;align-items:flex-start}"+
".mapp .nefr .nefd{flex:1;min-width:0}"+
".mapp .cdlb{margin:0 0 10px}.mapp .cdlv{background:#fff;border-radius:6px;padding:4px}.mapp .cdlv canvas{display:block;width:100%;height:auto}"+
".mapp .cdlt{white-space:pre;overflow-x:auto;font-size:12px;background:var(--card);border-radius:8px;padding:8px}"+
".mapp .cdlh{font-size:13px;color:var(--sub);margin:4px 2px}"+
".mapp .opl,.mapp .cdlt,.mapp .tw{touch-action:pan-x pan-y}";
function esc(t){return String(t==null?"":t).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function apOK(ap,r){return !r||!ap||!ap.length||ap.indexOf("ALL")>=0||ap.indexOf("HL"+r)>=0}
function getJSON(u){return fetch(u).then(function(r){if(!r.ok)throw new Error(u+" "+r.status);return r.json()})}
// ---------- pdf.js (원본 페이지 표시용, 필요할 때만 불러옴) ----------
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

function mount(el,opts){
 opts=opts||{};
 var base=opts.pdfjsBase||"./",dataBase=opts.dataBase||"./";
 if(!document.getElementById("mapp-css")){var st=document.createElement("style");st.id="mapp-css";st.textContent=CSS;document.head.appendChild(st)}
 el.innerHTML='<div class="mapp"><div class="mtabs"><button data-t="mel">MEL</button><button data-t="cdl">CDL</button><button data-t="nef">NEF</button></div>'+
  '<section data-s="mel"><div data-id="melhost"></div></section><section data-s="cdl" hidden></section><section data-s="nef" hidden></section></div>';
 var app=el.querySelector(".mapp");
 function $(i){return el.querySelector('[data-id="'+i+'"]')}
 var ORDER=["mel","cdl","nef"],cur="mel",TAIL="",mel=null,cdl=null,docs={},docP={};
 try{TAIL=(localStorage.getItem("ecam_reg")||"").replace(/\D/g,"")}catch(e){}
 // ---------- 원본 PDF ----------
 function pdfDoc(key){
  if(!docP[key]&&!(opts.pdf&&opts.pdf[key]))docP[key]=Promise.resolve(null);
  if(!docP[key])docP[key]=loadPdfjs(base).then(function(P){
   var src=opts.pdf&&opts.pdf[key];if(!src)throw new Error("no pdf");
   if(typeof src==="object"&&src.b64)return P.getDocument({data:b64ToBytes(src.b64)}).promise;
   return fetch(src).then(function(r){if(!r.ok)throw new Error(src+" "+r.status);return r.arrayBuffer()}).then(function(b){return P.getDocument({data:new Uint8Array(b)}).promise});
  }).catch(function(){return null});
  return docP[key];
 }
 function renderSegs(key,segs,host){
  return pdfDoc(key).then(function(doc){
   if(!doc)return false;
   host.innerHTML="";var dpr=Math.min(2.5,root.devicePixelRatio||1),css=host.clientWidth||320,chain=Promise.resolve();
   segs.forEach(function(g){chain=chain.then(function(){return doc.getPage(g[0]).then(function(page){
    var xMin=g[5]||0,xMax=g[6]||g[3],cw=xMax-xMin,scale=css/cw*dpr,H=g[1]-g[2];
    var cv=document.createElement("canvas");cv.width=Math.round(cw*scale);cv.height=Math.max(1,Math.round(H*scale));host.appendChild(cv);
    return page.render({canvasContext:cv.getContext("2d"),viewport:page.getViewport({scale:scale}),transform:[1,0,0,1,-xMin*scale,-(g[4]-g[1])*scale]}).promise})})});
   return chain.then(function(){return true});
  }).catch(function(){return false});
 }
 // ---------- 탭 / 좌우 밀기 ----------
 var tabs=el.querySelectorAll(".mtabs button");
 function show(t,dir){
  if(ORDER.indexOf(t)<0)return;
  cur=t;
  for(var i=0;i<tabs.length;i++)tabs[i].classList.toggle("on",tabs[i].getAttribute("data-t")===t);
  el.querySelectorAll("section").forEach(function(s){var on=s.getAttribute("data-s")===t;s.hidden=!on;s.classList.remove("inR","inL");if(on&&dir)s.classList.add(dir>0?"inR":"inL")});
  try{localStorage.setItem("melapp_tab",t)}catch(e){}
  if(root.scrollTo)try{root.scrollTo(0,0)}catch(e){}
  if(t==="cdl"&&cdl)cdl.setTail(TAIL);if(t==="mel"&&mel)mel.setTail(TAIL);
 }
 for(var i=0;i<tabs.length;i++)tabs[i].onclick=function(){var t=this.getAttribute("data-t");show(t,ORDER.indexOf(t)>ORDER.indexOf(cur)?1:-1)};
 // 손가락으로 좌우로 밀면 화면 전환 (옆으로 스크롤되는 영역에서 시작한 동작은 제외)
 var sx=0,sy=0,st0=0,skip=false;
 function hscroll(n){while(n&&n!==app){if(n.nodeType===1&&n.scrollWidth>n.clientWidth+4){var o=getComputedStyle(n).overflowX;if(o==="auto"||o==="scroll")return true}n=n.parentNode}return false}
 app.addEventListener("touchstart",function(e){if(e.touches.length!==1){skip=true;return}var t=e.touches[0];sx=t.clientX;sy=t.clientY;st0=Date.now();skip=hscroll(e.target)||/^(INPUT|TEXTAREA)$/.test(e.target.tagName)},{passive:true});
 app.addEventListener("touchend",function(e){if(skip||!e.changedTouches.length)return;var t=e.changedTouches[0],dx=t.clientX-sx,dy=t.clientY-sy;
  if(Math.abs(dx)>70&&Math.abs(dx)>Math.abs(dy)*1.8&&Date.now()-st0<900){var k=ORDER.indexOf(cur)+(dx<0?1:-1);if(k>=0&&k<ORDER.length)show(ORDER[k],dx<0?1:-1)}},{passive:true});
 // ---------- 공용 ----------
 function setTail(v,from){v=String(v||"").replace(/\D/g,"");if(v===TAIL)return;TAIL=v;try{localStorage.setItem("ecam_reg",v)}catch(e){}if(from!=="mel"&&mel)mel.setTail(v);if(from!=="cdl"&&cdl)cdl.setTail(v)}
 var CHEV='<span class="ar">›</span>';
 // ---------- MEL ----------
 function startMel(data){
  mel=root.EcamMel.mount($("melhost"),{data:data,tail:TAIL,onTail:function(r){setTail(r,"mel")},renderOps:function(segs,host){return renderSegs("ops",segs,host)}});
 }
 // ---------- CDL ----------
 function startCdl(data){
  var sec=el.querySelector('[data-s="cdl"]'),OC={},OS={},Q="";
  sec.innerHTML='<div class="emel"><div class="top"><h1>CDL Dashboard</h1><div class="fld"><span>🔍</span><input data-id="cq" type="search" placeholder="Search CDL item, part, or ATA..."></div><div class="fld"><span>✈️ Tail No:</span><input data-id="creg" inputmode="numeric" placeholder="8204"></div></div><div class="st" data-id="cst"></div><div class="list" data-id="cl"></div><div class="ft" data-id="cft" style="padding:0 16px 40px"></div></div>';
  var qI=$("cq"),rI=$("creg"),L=$("cl");rI.value=TAIL;
  function blockHTML(sk,b,bi){var o=OS[sk+"#"+bi];return'<div class="cdlb" data-bk="'+esc(sk+"#"+bi)+'"><div class="cdlh">'+esc(b.h)+(b.cr?" · Criteria: "+esc(b.cr):"")+" · "+esc(b.ap.join(", "))+'</div><div class="cdlv" data-seg="'+esc(JSON.stringify([b.seg]))+'"></div><div class="cdlt" style="display:none">'+esc(b.x)+"</div></div>"}
  function subs(c,k,r){return c.subs.filter(function(s){var ok=s.pages.some(function(p){return p.blocks.some(function(b){return apOK(b.ap,r)})});if(!ok)return false;if(!k)return true;
   var hay=(s.code+" "+s.t+" "+c.t+" "+s.pages.map(function(p){return p.blocks.map(function(b){return b.x}).join(" ")}).join(" ")).toLowerCase();return k.split(/\s+/).every(function(w){return hay.indexOf(w)>=0})}).sort(function(a,b){if(!k)return 0;var f=function(s){return(s.code+" "+s.t).toLowerCase().indexOf(k)>=0?0:1};return f(a)-f(b)})}
  function draw(){
   var r=TAIL,k=Q.trim().toLowerCase(),h="",n=0;
   data.chapters.forEach(function(c){var ss=subs(c,k,r);if(!ss.length)return;n+=ss.length;
    var open=k||OC[c.c+c.t];
    h+='<div class="chr" data-c="'+esc(c.c+c.t)+'"><div class="ch">'+esc(c.c==="GEN"?"General":c.c+" "+c.t)+'</div><span class="ar" style="'+(open?"transform:rotate(90deg)":"")+'">›</span></div>';
    if(!open)return;
    ss.forEach(function(s){var key=s.code,op=OS[key];
     h+='<div class="pc"><div class="pf" data-s="'+esc(key)+'"><span>'+esc(s.code+"  "+s.t)+'</span><span class="ar" style="'+(op?"transform:rotate(90deg)":"")+'">›</span></div>';
     if(op){h+='<div data-sub="'+esc(key)+'">';s.pages.forEach(function(p){p.blocks.forEach(function(b,bi){if(!apOK(b.ap,r))return;h+=blockHTML(key,b,p.n+"."+bi)})});h+="</div>"}
     h+="</div>"})});
   L.innerHTML=h||'<div class="em">결과 없음</div>';
   $("cst").textContent=(r?"Tail "+r:"Unassigned Tail (All)")+" · "+n+" CDL Items";
   $("cft").textContent=(data.meta.src||"CDL")+" · "+(data.meta.date||"")+" 기준 · 참고용 (출발 판단은 공식 CDL 원문으로 확인)";
   L.querySelectorAll(".cdlv").forEach(function(v){var segs=JSON.parse(v.getAttribute("data-seg")),tx=v.nextElementSibling;
    v.innerHTML='<div class="min" style="color:#555;padding:6px">원본 페이지 불러오는 중…</div>';
    renderSegs("cdl",segs,v).then(function(ok){if(ok)tx.style.display="none";else v.style.display="none",tx.style.display="block"})});
  }
  L.addEventListener("click",function(e){var c=e.target.closest(".chr");if(c){var k=c.getAttribute("data-c");OC[k]=!OC[k];draw();return}var s=e.target.closest(".pf");if(s){var k2=s.getAttribute("data-s");OS[k2]=!OS[k2];draw()}});
  qI.oninput=function(){Q=qI.value;draw()};
  rI.oninput=function(){setTail(rI.value,"cdl");draw()};
  cdl={setTail:function(v){if(rI.value!==v)rI.value=v;draw()}};
  draw();
 }
 // ---------- NEF ----------
 function startNef(data){
  var sec=el.querySelector('[data-s="nef"]'),OC={},Q="";
  sec.innerHTML='<div class="emel"><div class="top"><h1>NEF Dashboard</h1><div class="fld"><span>🔍</span><input data-id="nq" type="search" placeholder="결함 내용 또는 NEF 번호 검색..."></div></div><div class="st" data-id="nst"></div><div class="list" data-id="nl"></div><div class="ft" data-id="nft" style="padding:0 16px 40px"></div></div>';
  var qI=$("nq"),L=$("nl");
  function desc(d){var m=/(NOTE:.*)$/.exec(d);return m?esc(d.slice(0,m.index))+"<em>"+esc(m[1])+"</em>":esc(d)}
  function draw(){
   var k=Q.trim().toLowerCase(),ws=k?k.split(/\s+/):[],h="",n=0;
   data.cats.forEach(function(c){var items=c.items.filter(function(it){var hay=(it.n+" "+it.d).toLowerCase();return ws.every(function(w){return hay.indexOf(w)>=0})});if(!items.length)return;n+=items.length;
    var open=k||OC[c.k];
    h+='<div class="chr" data-c="'+esc(c.k)+'"><div class="ch">'+esc(c.k+". "+c.t)+' <small>('+items.length+')</small></div><span class="ar" style="'+(open?"transform:rotate(90deg)":"")+'">›</span></div>';
    if(open)items.forEach(function(it){h+='<div class="nefr"><span class="nefn">'+esc(it.n)+'</span><span class="nefd">'+desc(it.d)+(it.cut?'<span class="nefc">※ 원본 이미지 하단이 잘려 내용 일부만 확인됨</span>':"")+"</span></div>"})});
   L.innerHTML=h||'<div class="em">결과 없음</div>';
   $("nst").textContent=n+" NEF Items";$("nft").textContent=(data.meta.src||"NEF")+" · 참고용 (출발 판단은 공식 NEF 원문으로 확인)";
  }
  L.addEventListener("click",function(e){var c=e.target.closest(".chr");if(c){var k=c.getAttribute("data-c");OC[k]=!OC[k];draw()}});
  qI.oninput=function(){Q=qI.value;draw()};
  draw();
 }
 // ---------- 시작 ----------
 function fail(id,m){var s=el.querySelector('[data-s="'+id+'"]');s.innerHTML='<div style="padding:24px;color:#d33">'+esc(m)+"</div>"}
 var d=opts.data||{};
 var P1=d.mel?Promise.resolve(d.mel):getJSON(dataBase+"mel-data.json"),P2=d.cdl?Promise.resolve(d.cdl):getJSON(dataBase+"cdl-data.json"),P3=d.nef?Promise.resolve(d.nef):getJSON(dataBase+"nef-data.json");
 P1.then(startMel).catch(function(e){fail("mel","MEL 데이터를 불러오지 못했어요 ("+(e&&e.message||e)+")")});
 P2.then(startCdl).catch(function(e){fail("cdl","CDL 데이터를 불러오지 못했어요 ("+(e&&e.message||e)+")")});
 P3.then(startNef).catch(function(e){fail("nef","NEF 데이터를 불러오지 못했어요 ("+(e&&e.message||e)+")")});
 var t0="mel";try{t0=localStorage.getItem("melapp_tab")||"mel"}catch(e){}
 show(ORDER.indexOf(t0)>=0?t0:"mel",0);
 return{show:show};
}
root.MelApp={mount:mount};
})(typeof window!=="undefined"?window:this);
