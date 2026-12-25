/*! EcamMel — A320 ECAM Alert · MEL viewer (self-contained, no dependencies)
 *  EcamMel.mount(element, {data | dataUrl, tail, storageKey, onTail}) -> {setTail, setQuery, reload}
 *  Data format: see README.md (mel-data.json) */
(function(root){
"use strict";
var CSS=".emel{--bg:#f3f4f6;--card:#fff;--tx:#111;--sub:#555;--ln:#aaa;--ac:#e08a00;--gr:#1f9d3a;--bd:#111;--hl:#fff4d6;box-sizing:border-box;background:var(--bg);color:var(--tx);font:16px/1.4 system-ui,-apple-system,\"Noto Sans KR\",sans-serif;min-height:100%}.emel *{box-sizing:border-box}\n@media (prefers-color-scheme:dark){:root:not([data-theme=\"light\"]) .emel:not([data-theme=\"light\"]){--bg:#0f1115;--card:#1a1d23;--tx:#f1f1f1;--sub:#a0a4ab;--ln:#555;--ac:#ffb020;--gr:#4cd16a;--bd:#ddd;--hl:#3a3115;}}\n:root[data-theme=\"dark\"] .emel,.emel[data-theme=\"dark\"]{--bg:#0f1115;--card:#1a1d23;--tx:#f1f1f1;--sub:#a0a4ab;--ln:#555;--ac:#ffb020;--gr:#4cd16a;--bd:#ddd;--hl:#3a3115;}\n.emel .top{position:sticky;top:env(safe-area-inset-top,0px);background:var(--bg);padding:12px 16px 8px;z-index:5}\n.emel h1{font-size:20px;margin:0 0 8px}\n.emel .r{display:flex;gap:8px}\n.emel input{flex:1;min-width:0;padding:11px;border-radius:12px;border:1px solid var(--ln);background:var(--card);color:var(--tx);font-size:16px}\n.emel .reg{flex:0 0 38%}\n.emel .chips{display:flex;gap:6px;overflow-x:auto;padding:8px 0 2px}\n.emel .chip{flex:none;border:1.5px solid var(--gr);color:var(--gr);background:none;border-radius:999px;padding:4px 11px;font:inherit;font-size:14px;font-weight:700}\n.emel .chip.on{background:var(--gr);color:#fff}\n.emel .st{color:var(--sub);font-size:13px;padding:4px 16px}\n.emel .list{padding:0 16px 32px}\n.emel .ch{font-weight:800;font-size:19px;margin:20px 0 6px}\n.emel .pf{display:flex;justify-content:space-between;align-items:center;padding:10px 4px;cursor:pointer;font-weight:800;font-size:17px;text-decoration:underline;text-underline-offset:4px}\n.emel .pf small{font-weight:400;color:var(--sub);text-decoration:none;margin-left:6px}\n.emel .sub{margin-left:10px}\n.emel .it{background:var(--card);border-radius:14px;margin-bottom:6px;overflow:hidden}\n.emel .hd{display:flex;justify-content:space-between;gap:8px;padding:12px 14px;cursor:pointer;align-items:center;font-weight:700}\n.emel .ar{color:var(--sub);transition:.2s;flex:none}\n.emel .open .ar{transform:rotate(90deg)}\n.emel .bd{display:none;padding:0 12px 12px}\n.emel .open .bd{display:block}\n.emel .box{border:2px solid var(--bd);border-radius:18px;padding:12px;margin-bottom:8px}\n.emel .box h2{font-size:18px;margin:0 0 4px}\n.emel .box h2 span{color:var(--ac)}\n.emel .ap{color:var(--sub);margin:0 0 8px;font-size:14px;word-break:break-word}\n.emel .tw{overflow-x:auto}\n.emel table{width:100%;border:1px solid var(--ln);border-radius:10px;border-collapse:collapse}\n.emel th,.emel td{padding:8px;text-align:left;vertical-align:top;border-bottom:1px solid var(--ln)}\n.emel th{font-size:13px}\n.emel tr:last-child td{border-bottom:0}\n.emel a.rf{color:var(--gr);text-decoration:underline;font-weight:600;cursor:pointer}\n.emel .mi{margin-top:10px;border-top:1px dashed var(--ln);padding-top:8px}\n.emel .mih{font-weight:800}\n.emel .min{font-size:14px;color:var(--sub);margin:4px 0}\n.emel .ms{background:var(--card);border:1px solid var(--ln);border-radius:10px;padding:8px;margin:6px 0}\n.emel .ms.hl{background:var(--hl)}\n.emel .msh{font-weight:700}\n.emel .g{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;font-size:13px;margin:6px 0}\n.emel .g i{display:block;font-style:normal;color:var(--sub);font-size:11px}\n.emel .msx{font-size:14px;white-space:pre-wrap}\n.emel .ft{color:var(--sub);font-size:12px;margin-top:6px}\n.emel .em{color:var(--sub);text-align:center;padding:24px}\n.emel .top{position:static;padding:14px 16px 4px}\n.emel h1{font-size:22px;margin:4px 0 12px}\n.emel .fld{display:flex;align-items:center;gap:8px;border:1px solid var(--ln);border-radius:10px;background:var(--card);padding:0 12px;margin-bottom:8px;white-space:nowrap}\n.emel .fld input{border:0;background:none;padding:12px 0;outline:0;flex:1;min-width:0}\n.emel .chips{position:sticky;top:env(safe-area-inset-top,0px);background:var(--bg);z-index:5;padding:8px 16px}\n.emel .st{color:var(--sub);font-size:13px;padding:2px 16px 8px}\n.emel .stats{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;padding:0 16px}\n.emel .sc{background:var(--card);border-radius:10px;border:1px solid var(--ln);padding:10px}\n.emel .sc small{color:var(--sub);display:block;font-size:12px}\n.emel .sc b{font-size:24px;color:var(--ac)}\n.emel .chr{display:flex;justify-content:space-between;align-items:center;cursor:pointer;margin:22px 0 8px}\n.emel .chr .ch{margin:0}\n.emel .bg{font-size:12px;background:rgba(31,157,58,.15);color:var(--gr);border-radius:999px;padding:3px 10px;font-weight:700}\n.emel .pc{background:var(--card);border:1px solid var(--ln);border-radius:12px;margin-bottom:8px;padding:0 10px}\n.emel .pf{text-decoration:none;font-weight:600;font-size:16px;padding:13px 2px}\n.emel .pf small{font-size:14px}\n.emel .pc .it{background:var(--bg);border:1px solid var(--ln);border-radius:10px;margin-bottom:8px}\n.emel .pc .hd{font-weight:600;font-size:15px}\n.emel .rt{display:flex;align-items:center;gap:8px}\n.emel .rb{font-style:normal;font-size:11px;font-weight:700;background:var(--hl);color:var(--ac);border-radius:999px;padding:3px 9px;white-space:nowrap}\n.emel .ar{font-size:20px;line-height:1}\n.emel h1{font-size:clamp(15px,4.6vw,22px);white-space:nowrap}\n.emel .dim{opacity:.55}\n.emel .na{font-size:12px;color:var(--ac);font-weight:600}\n.emel .opp .min,.emel .opp .mih{margin-top:6px}\n.emel .opp{border-top:1px dashed var(--ln);margin-top:6px}\n.emel .opp:empty{display:none}\n.emel .ops{font-size:13px;background:var(--bg);border-radius:8px;padding:8px;margin:4px 0}\n.emel .opb{margin:10px 0 14px}\n.emel .oph{display:flex;border:2px solid var(--tx);align-items:stretch}\n.emel .opc{flex:0 0 42%;border-right:2px solid var(--tx);padding:8px;font-weight:700;font-size:15px;line-height:1.5;overflow-wrap:anywhere}\n.emel .opt{flex:1;display:flex;align-items:center;justify-content:center;text-align:center;font-weight:700;font-size:16px;padding:8px}\n.emel .opi{background:rgba(128,128,128,.28);padding:6px 8px;font-size:13px;line-height:1.5;overflow-wrap:anywhere}\n.emel .opi b{display:block}\n.emel .oph2{font-weight:800;text-decoration:underline;margin:16px 0 6px 4px;font-size:15px}\n.emel .opl{white-space:pre-wrap;margin:0 0 0 16px;font-size:14px;line-height:1.5}\n\n.emel .oph{display:block;padding:8px 10px}\n.emel .opc{flex:none;border:0;padding:0;font-size:16px}\n.emel .opt{display:block;text-align:left;padding:0;font-size:16px}\n\n.emel .opti{font-weight:800;font-size:14px;margin:0 0 4px}\n\n.emel .rg{display:grid;grid-template-columns:repeat(4,1fr);border:2px solid var(--tx);margin:8px 0}\n.emel .rg div{border:1px solid var(--tx);text-align:center;padding:4px 2px;font-size:12px;overflow-wrap:anywhere}\n.emel .rg .v{font-weight:800;font-size:15px;padding:5px 2px}\n.emel .msh{font-size:16px}\n.emel .chr.nc{cursor:default}.emel .ch small{font-weight:400;font-size:14px;color:var(--sub)}\n\n.emel .opcv{background:#fff;border-radius:6px;padding:4px;margin:6px 0}.emel .opcv canvas{display:block;width:100%;height:auto}.emel .opcv .min{color:#555}\n.emel .opl{white-space:pre;overflow-x:auto;font-size:12px}\n\n.emel .ms.hl{background:var(--card)}\n";
function mount(el,opts){
opts=opts||{};
if(!document.getElementById("emel-css")){var st=document.createElement("style");st.id="emel-css";st.textContent=CSS;document.head.appendChild(st)}
el.classList.add("emel");
el.innerHTML=opts.embedded?"<input data-id=\"q\" hidden><input data-id=\"reg\" hidden><div data-id=\"slot\" style=\"display:none\"></div><div class=\"st\" data-id=\"st\" style=\"display:none\"></div><div class=\"stats\" data-id=\"stats\" style=\"display:none\"></div><div class=\"list\" data-id=\"list\"></div><div class=\"ft\" data-id=\"foot\" style=\"display:none\"></div>":"<div class=\"top\"><h1>Aircraft Malfunction Status</h1><div class=\"fld\"><span>🔍</span><input data-id=\"q\" type=\"search\" placeholder=\"Search ECAM alerts, MEL, or ATA...\"></div><div class=\"fld\"><span>✈️ Tail No:</span><input data-id=\"reg\" inputmode=\"numeric\" placeholder=\"8204\"></div></div><div data-id=\"slot\"></div><div class=\"st\" data-id=\"st\"></div><div class=\"stats\" data-id=\"stats\"></div><div class=\"list\" data-id=\"list\"></div><div class=\"ft\" data-id=\"foot\" style=\"padding:0 16px 40px\"></div>";
var M=null;
var SK=opts.storageKey||"ecam_reg";


var CH={"21":"Air Conditioning","22":"Auto Flight","23":"Communications","24":"Electrical Power","26":"Fire Protection","27":"Flight Controls","28":"Fuel","29":"Hydraulic Power","30":"Ice & Rain Protection","31":"Indicating / Recording","32":"Landing Gear","34":"Navigation","36":"Pneumatic","46":"Information Systems","47":"Inert Gas System","49":"APU","52":"Doors","70":"Engine"};
var $=function(i){return el.querySelector('[data-id="'+i+'"]')};
function clean(t){return String(t||"").replace(/[\ue000-\uf8ff]/g,"").trim()}
function esc(t){return String(t==null?"":t).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function apOK(ap,r){return !r||!ap||!ap.length||ap.indexOf("ALL")>=0||ap.indexOf("HL"+r)>=0}
var CHAP="",OPENK={},OPENP={},CCL={};
try{var sv=opts.tail!=null?String(opts.tail):localStorage.getItem(SK);if(sv)$("reg").value=sv}catch(e){}
function blocks(ref,r){var b=ref.replace(/[A-Z]$/,""),I=M.items,bl=I[b]||[];
if(!bl.length)Object.keys(I).forEach(function(k){if(k.indexOf(b+"-")==0)bl=bl.concat(I[k])});
return{list:bl.filter(function(x){return apOK(x.ap,r)}),any:bl.length>0}}
function opsHTML(c,r){var L=(M.ops||{})[c];
if(!L||!L.length)return'<div class="min">MEL OPERATIONAL PROCEDURES에서 '+esc(c)+" 항목을 찾지 못했어요 (개정 차이로 번호가 없을 수 있음)</div>";
L=L.map(function(b){return{b:b,a:b.ap.split(/,\s*/)}}).filter(function(o){return apOK(o.a,r)});
if(!L.length)return'<div class="min">'+esc(r)+" 기체에 적용되는 "+esc(c)+" 운용절차가 없어요</div>";
return L.map(function(o){var b=o.b;return'<div class="opb"><div class="opti">OPERATIONAL PROCEDURE</div><div class="oph"><div class="opc">'+esc(c)+'</div><div class="opt">'+esc(b.t||"")+'</div></div><div class="opi"><b>Applicable to: '+esc(b.ap||"-")+'</b></div><div class="opx"><div class="opcv" data-pr="'+esc(JSON.stringify(b.pr||[]))+'"></div><div class="optx">'+opsBody(b.x)+"</div></div></div>"}).join("")}
function opsBody(x){var h="",buf=[];function fl(){if(buf.length){h+='<div class="opl">'+buf.join("\n")+"</div>";buf=[]}}
String(x||"").replace(/[\ue000-\uf8ff]/g,"•").split("\n").forEach(function(l){
if(/^\s{0,1}[A-Z][A-Z0-9 \/,&()\-.:']{5,}$/.test(l)&&l.trim().length>5){fl();h+='<div class="oph2">'+esc(l.trim())+"</div>"}
else if(!l.trim()&&!buf.length){}else buf.push(esc(l))});
fl();return h}
function afterOps(pp){var cvs=pp.querySelectorAll(".opcv");
for(var i=0;i<cvs.length;i++)(function(cv){var segs=[];try{segs=JSON.parse(cv.getAttribute("data-pr")||"[]")}catch(e){}
if(!segs.length||!opts.renderOps){cv.style.display="none";return}
cv.innerHTML='<div class="min">원본 페이지 불러오는 중…</div>';
Promise.resolve(opts.renderOps(segs,cv)).then(function(ok){if(ok&&cv.nextElementSibling)cv.nextElementSibling.style.display="none";else cv.style.display="none"}).catch(function(){cv.style.display="none"})})(cvs[i])}
function opsLink(x){return esc(x).replace(/(OpsProc\s+)(\d\d-\d\d-\d\d(?:-\d\d)?[A-Z]?)/g,function(m,a,c){return a+'<a class="rf op" data-op="'+c+'">'+c+"</a>"})}
function itemHTML(ref,r,only,noTitle){var b0=ref.replace(/[A-Z]$/,""),I=M.items,bl=I[b0]||[];
if(!bl.length)Object.keys(I).forEach(function(k){if(k.indexOf(b0+"-")==0)bl=bl.concat(I[k])});
var h='<div class="mi">';
if(!bl.length)return h+'<div class="min">MEL Items에서 '+esc(ref)+" 항목을 찾지 못했어요</div></div>";
var all=bl.length;bl=bl.filter(function(b){return apOK(b.ap,r)});if(!bl.length)return h+'<div class="min">'+esc(r)+" 기체에 적용되는 "+esc(ref)+" 항목이 없어요</div></div>";
bl.forEach(function(b){
var ss=b.subs.slice().sort(function(x,y){return x.c<y.c?-1:1});if(only&&/[A-Z]$/.test(ref))ss=ss.filter(function(x){return x.c===ref});if(only&&!ss.length)return;
h+='<div>'+((only||noTitle)?"":'<div class="mih">'+esc(b.n+"  "+clean(b.t))+'</div>')+'<div class="ap">Applicable to: '+esc((b.ap||[]).join(", ")||"-")+"</div>";
if(b.note)h+='<div class="min">'+esc(b.note)+"</div>";
ss.forEach(function(s){
h+='<div class="ms'+(s.c===ref?" hl":"")+'"><div class="msh">'+esc(s.c+(s.t?"  "+clean(s.t):""))+'</div><div class="rg"><div>Repair interval</div><div>Nbr installed</div><div>Nbr required</div><div>Placard</div><div class="v">'+esc(s.ri||"-")+'</div><div class="v">'+esc(s.ni||"-")+'</div><div class="v">'+esc(s.nr||"-")+'</div><div class="v">'+esc(s.pl||"-")+"</div></div>"+(s.x?'<div class="msx">'+opsLink(s.x)+"</div>":"")+'<div class="opp"></div></div>'});
h+="</div>"});
if(only&&h.indexOf('class="ms')<0)h+='<div class="min">'+esc(ref)+" 항목은 이 기체"+(r?"(HL"+esc(r)+")":"")+"에 해당하지 않아요</div>";
return h+"</div>"}
function condHTML(t){var re=/(Item\s+\d\d[-–]\d\d[-–]\d\d(?:[-–]\d\d)?[A-Z]?)/;
return t.split(re).map(function(p){var m=/^Item\s+(\d\d[-–]\d\d[-–]\d\d(?:[-–]\d\d)?[A-Z]?)$/.exec(p);
return m?'<a class="rf" data-ref="'+m[1].replace(/–/g,"-")+'">'+esc(p)+"</a>":esc(p)}).join("")}
function entryHTML(e,r){var rows=e.rows.map(function(x){return"<tr><td>"+esc(x[0])+"</td><td>"+condHTML(x[1])+"</td></tr>"}).join("");
return'<div class="box"><h2>ECAM Alert: <span>'+esc(clean(e.t))+'</span></h2><div class="ap">Applicable to: '+esc(e.ap.join(", ")||"-")+'</div><div class="tw"><table><tr><th>AIRCRAFT STATUS</th><th>CONDITION OF DISPATCH</th></tr>'+rows+'</table></div><div class="pane"></div></div>'}
function chapOf(e){return e.id.slice(3,5)}
function titleRx(t){var u=clean(t).toUpperCase().replace(/(\w)((?:\([A-Z0-9]\))+)/g,function(m,a,b){return"\u0001"+a+b.replace(/[()]/g,"")+"\u0002"});
var e=u.replace(/[.*+?^${}()|\\\/\-]/g,"\\$&").replace(/\u0001/g,"[").replace(/\u0002/g,"]").replace(/\\\+/g,"[+\\s]").replace(/\s+/g,"\\s+");
return new RegExp("(^|[^A-Z0-9])"+e+"($|[^A-Z0-9])")}
function findEntries(text,r){if(!M._rx){M.entries.forEach(function(e){try{e._rx=titleRx(e.t)}catch(x){e._rx=null}});M._rx=1}
var T=String(text||"").toUpperCase().replace(/["“”‘’']/g," "),T2=T.replace(/([A-Z])(\d)/g,"$1 $2"),all=M.entries.filter(function(e){return e._rx&&(e._rx.test(T)||e._rx.test(T2))});
return{list:all.filter(function(e){return apOK(e.ap,r)}),any:all.length>0}}
function melFoot(){if(opts.embedded)return"";return'<div class="ft" style="padding:6px 0 0">'+esc((M.meta.src||"MEL")+" · "+(M.meta.date||"")+" 기준 · 참고용 (출발 판단은 공식 MEL 원문으로 확인)")+"</div>"}
function renderRef(host,ref,tail,only,noTitle){bindRefs(host);host.innerHTML=itemHTML(ref,tail||"",only,noTitle)+melFoot()}
function renderEntries(host,text,tail){bindRefs(host);var f=findEntries(text,tail||"");
host.innerHTML=(f.list.length?f.list.map(function(e){return entryHTML(e,tail||"")}).join(""):'<div class="min">'+(f.any?"MEL Entries에는 있지만 이 기체"+(tail?"(HL"+esc(tail)+")":"")+"에는 해당하지 않아요":"MEL 문서에서 일치하는 항목을 찾지 못했어요")+"</div>")+melFoot()}
function prep(){var g={};M.entries.forEach(function(e){e._t=clean(e.t);e._c=e.id.slice(3,5);var w=e._t.split(/\s+/);e._w=w;var k=e._c+"|"+w[0];(g[k]=g[k]||[]).push(e)});
Object.keys(g).forEach(function(k){var L=g[k],two=L.length>1&&L.every(function(e){return e._w.length>2&&e._w[1]===L[0]._w[1]});
L.forEach(function(e){var n=two?2:1;e._p=e._w.slice(0,n).join(" ");e._r=e._w.slice(n).join(" ")})})}
function draw(){
var r=$("reg").value.replace(/\D/g,""),k=$("q").value.trim().toLowerCase();
try{localStorage.setItem(SK,$("reg").value)}catch(e){}if(opts.onTail)try{opts.onTail(r)}catch(e){}
var cs={},tree={},cord=[],OP=OPENP;
M.entries.forEach(function(e){var c=e._c;cs[c]=1;if(CHAP&&c!==CHAP)return;if(!apOK(e.ap,r))return;
if(k&&e._t.toLowerCase().indexOf(k)<0&&(e.refs||[]).join(" ").indexOf(k)<0)return;
var T=tree[c];if(!T){T=tree[c]={p:{},po:[]};cord.push(c)}
if(!T.p[e._p]){T.p[e._p]={t:{},to:[]};T.po.push(e._p)}
var P=T.p[e._p];if(!P.t[e._t]){P.t[e._t]={r:e._r,l:[]};P.to.push(e._t)}P.t[e._t].l.push(e)});
cord.sort();var h="";
cord.forEach(function(c){
h+='<div class="chr" data-c="'+c+'"><div class="ch">'+c+" "+(CH[c]||"")+'</div><span class="ar" style="'+(CCL[c]||k?"transform:rotate(90deg)":"")+'">›</span></div>';
if(!CCL[c]&&!k)return;var T=tree[c];
T.po.forEach(function(p){var P=T.p[p],pk=c+"|"+p,op=k||OP[pk];
h+='<div class="pc"><div class="pf" data-p="'+esc(pk)+'"><span>'+esc(p)+" <small>("+P.to.length+' items)</small></span><span class="ar" style="'+(op?"transform:rotate(90deg)":"")+'">›</span></div>';
if(op){P.to.forEach(function(tt){var key=c+"|"+tt,g=P.t[tt],rf=(g.l[0].refs||[])[0];
h+='<div class="it'+(OPENK[key]?" open":"")+'" data-k="'+esc(key)+'"><div class="hd"><span>'+esc(g.r||tt)+'</span><span class="rt"><span class="ar">›</span></span></div><div class="bd">'+(OPENK[key]?g.l.map(function(e){return entryHTML(e,r)}).join(""):"")+"</div></div>"})}
h+="</div>"})});
var ih="",ni=0;
if(k&&!opts.embedded){var seen={},rows=[];Object.keys(M.items).sort().forEach(function(n){M.items[n].forEach(function(b){if(seen[n]||!apOK(b.ap,r))return;
var hay=(b.n+" "+clean(b.t)+" "+b.subs.map(function(x){return x.c+" "+clean(x.t)}).join(" ")).toLowerCase();
if(hay.indexOf(k)>-1){seen[n]=1;rows.push(b)}})});
ni=rows.length;
rows.slice(0,60).forEach(function(b){var key="MI|"+b.n;
ih+='<div class="it'+(OPENK[key]?" open":"")+'" data-k="'+esc(key)+'"><div class="hd"><span>'+esc(b.n+"  "+clean(b.t))+'</span><span class="rt"><span class="ar">›</span></span></div><div class="bd">'+(OPENK[key]?itemHTML(b.n,r):"")+"</div></div>"});
if(ni>60)ih+='<div class="em">외 '+(ni-60)+"건 — 검색어를 더 구체적으로 입력하세요</div>";
if(ni)ih='<div class="chr nc"><div class="ch">MEL Items <small>('+ni+")</small></div></div>"+ih}
var last="";
$("list").innerHTML=(h+ih)||'<div class="em">결과 없음</div>';
var vis=M.entries.filter(function(e){return apOK(e.ap,r)}),cnt={};vis.forEach(function(e){cnt[e._c]=(cnt[e._c]||0)+1});
var shown=CHAP?cnt[CHAP]||0:vis.length;
$("st").textContent=(r?"Tail "+r:"Unassigned Tail (All)")+" · "+shown+" ECAM Alerts";
$("stats").innerHTML=[["ECAM Alerts",shown],["ATA Chapters",CHAP?1:Object.keys(cnt).length],["MEL Items",Object.keys(M.items).length]].map(function(x){return'<div class="sc"><small>'+x[0]+"</small><b>"+x[1]+"</b></div>"}).join("");
if(!opts.embedded)$("foot").innerHTML=esc(M.meta.src+" · "+M.meta.date+" 기준 · 참고용 (출발 판단은 공식 MEL 원문으로 확인)")+(M.meta.ops?"<br>"+esc("MEL OPERATIONAL PROCEDURES · "+M.meta.ops+" 기준"):"");
}
function handleRef(ev){
var op=ev.target.closest("a.op");
if(op){var ms=op.closest(".ms"),oc=op.getAttribute("data-op"),pp=ms.querySelector(".opp");
if(pp.getAttribute("data-c")===oc){pp.innerHTML="";pp.removeAttribute("data-c")}else{pp.setAttribute("data-c",oc);pp.innerHTML=opsHTML(oc,$("reg").value.replace(/\D/g,""));afterOps(pp)}return true}
var a=ev.target.closest("a.rf");
if(a){var bx=a.closest(".box");if(!bx)return false;var pane=bx.querySelector(".pane"),ref=a.getAttribute("data-ref");
if(pane.getAttribute("data-ref")===ref){pane.innerHTML="";pane.removeAttribute("data-ref")}else{pane.setAttribute("data-ref",ref);pane.innerHTML=itemHTML(ref,$("reg").value.replace(/\D/g,""))}return true}
return false}
function bindRefs(host){if(!host._eb){host._eb=1;host.addEventListener("click",function(ev){handleRef(ev)})}}
$("list").addEventListener("click",function(ev){
if(handleRef(ev))return;
var cr=ev.target.closest(".chr");if(cr){var cc=cr.getAttribute("data-c");CCL[cc]=!CCL[cc];draw();return}
var pf=ev.target.closest(".pf");if(pf){var pk=pf.getAttribute("data-p");OPENP[pk]=!OPENP[pk];draw();return}
var h=ev.target.closest(".hd");if(h){var k=h.parentNode.getAttribute("data-k");OPENK[k]=!OPENK[k];draw()}});
$("q").addEventListener("input",draw);$("reg").addEventListener("input",draw);

function boot(d){M=d;prep();draw()}
if(opts.data)boot(opts.data);
else if(opts.dataUrl){$("list").innerHTML='<div class="em">MEL 데이터 불러오는 중…</div>';fetch(opts.dataUrl).then(function(r){return r.json()}).then(boot).catch(function(e){$("list").innerHTML='<div class="em">MEL 데이터를 불러오지 못했어요 ('+esc(e&&e.message||e)+")</div>"})}
else $("list").innerHTML='<div class="em">data 또는 dataUrl 옵션이 필요해요</div>';
return{
setTail:function(t){$("reg").value=String(t||"");if(M)draw()},
setQuery:function(q){$("q").value=String(q||"");if(M)draw()},
reload:function(d){boot(d)},
slot:function(){return $("slot")},
renderRef:function(h,r,t,o,n){if(M)renderRef(h,r,t,o,n)},
renderEntries:function(h,x,t){if(M)renderEntries(h,x,t)}
};
}
root.EcamMel={mount:mount};
})(typeof window!=="undefined"?window:this);
