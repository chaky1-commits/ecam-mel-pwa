/*! MelPdf — MEL / MEL OPERATIONAL PROCEDURES PDF -> mel-data (pdf.js 3.x 필요) */
(function(root){
"use strict";
var PRIV=/[\ue000-\uf8ff]/g;
function clean(x){return String(x||"").replace(PRIV,"").replace(/\s+/g," ").trim()}
var HEAD=[/^MEL ITEMS$/,/^MEL ENTRIES$/,/^MEL OPERATIONAL PROCEDURES$/,/^\d\d - [A-Z &\/,\-\(\)\.]+$/,/^\d\d-\d\d - .+$/,/^\d\d-\d\d-\d\d - .+$/,/^A318\/A319\/A320\/A321$/,/^MINIMUM EQUIPMENT LIST$/,/^MINIMUM EQUIPMENT LIST\s+\d\d-\d\d.*$/,/^EOK A318/,/^MEL\s+.*\d\d [A-Z]{3} \d\d$/,/^Intentionally left blank$/,/^Continued (on|from) the (following|previous) page$/];
function isHead(t){for(var i=0;i<HEAD.length;i++)if(HEAD[i].test(t))return true;return false}

function readPage(doc,n){
 return doc.getPage(n).then(function(page){
  var vp=page.getViewport({scale:1});
  return page.getTextContent().then(function(tc){
   var its=[];tc.items.forEach(function(i){if(i.str&&i.str.trim()!=="")its.push({s:i.str,x:i.transform[4],y:i.transform[5],w:i.width,h:i.height||Math.abs(i.transform[3])})});
   its.sort(function(a,b){return b.y-a.y||a.x-b.x});
   var L=[];
   its.forEach(function(it){var l=null;for(var k=0;k<L.length;k++){if(Math.abs(L[k].y-it.y)<=2.6){l=L[k];break}}if(l)l.items.push(it);else L.push({y:it.y,items:[it]})});
   L.sort(function(a,b){return b.y-a.y});
   L.forEach(function(l){l.items.sort(function(a,b){return a.x-b.x});var t="",px=null;
    l.items.forEach(function(i){if(px!==null){var gap=i.x-px;if(gap>0.8&&!/\s$/.test(t)&&!/^\s/.test(i.s))t+=" "}t+=i.s;px=i.x+i.w});
    l.t=t.replace(/\s+/g," ").trim();l.x0=l.items[0].x;l.h=Math.max.apply(null,l.items.map(function(i){return i.h}))});
   return{lines:L,w:vp.width,h:vp.height,n:n};
  });
 });
}
// 머리글/꼬리글을 제거하고 본문 영역(top/bottom)을 계산
function strip(P){
 var body=[],hy=[],fy=[],mid=P.h/2;
 P.lines.forEach(function(l){if(/^Intentionally left blank$/.test(l.t))return;if(isHead(l.t)){(l.y>mid?hy:fy).push(l)}else body.push(l)});
 P.body=body;var mx=body.length?Math.min.apply(null,body.map(function(l){return l.x0})):0;body.forEach(function(l){l.pm=mx});P.minX=mx;P.maxX=body.length?Math.max.apply(null,body.map(function(l){var q=l.items[l.items.length-1];return q.x+q.w})):P.w;
 P.top=hy.length?Math.min.apply(null,hy.map(function(l){return l.y}))-4:P.h-20;
 P.bottom=fy.length?Math.max.apply(null,fy.map(function(l){return l.y}))+9:20;
 var rev="";fy.forEach(function(l){var m=/(\d\d [A-Z]{3} \d\d)$/.exec(l.t);if(m&&/^MEL\s/.test(l.t))rev=m[1]});P.rev=rev;
 return P;
}
function pageKind(P){
 var top=P.lines.filter(function(l){return l.y>P.h-70}).map(function(l){return l.t}).join(" | ");
 if(/MEL ENTRIES/.test(top))return"ME";if(/MEL ITEMS/.test(top))return"MI";if(/MEL OPERATIONAL PROCEDURES/.test(top))return"OP";return"";
}
function find(doc,from,to,kindWanted,probe){ // 첫 번째로 해당 종류가 나오는 페이지 (10쪽 간격 탐색 후 정밀 탐색)
 var step=10;
 function scan(i){ if(i>to) return Promise.resolve(-1);
  return readPage(doc,i).then(function(P){ if(pageKind(P)===kindWanted){ return back(i,Math.max(from,i-step+1)) } return scan(i+step)}) }
 function back(hit,low){ var j=hit; function go(){ if(j-1<low) return Promise.resolve(j); return readPage(doc,j-1).then(function(P){ if(pageKind(P)===kindWanted){j--;return go()} return j}) } return go() }
 return scan(from);
}
var MARK=/^(\([a-z]\)|\d+\)|[a-z]\)|[-‐–•·]|Refer to|Reference\(s\)|Note|NOTE|Repair|Placard|Applicable)/;
function joinable(prev,a){if(MARK.test(a))return false;if(prev==="Reference(s)")return false;if(/[.:;]$/.test(prev))return false;return true}

/* ---------- MEL ENTRIES ---------- */
function parseME(pages){
 var entries=[],cur=null;
 pages.forEach(function(P){
  var L=P.body,bnd=null,inRows=false,rowL=[],rowR=[],rows=cur?cur.rows:null;
  function flush(){ if(cur&&rows!==null){var a=clean(rowL.join(" ")),b=clean(rowR.join(" "));if(a||b)rows.push([a,b]);rowL=[];rowR=[]}}
  for(var i=0;i<L.length;i++){
   var l=L[i],t=l.t;
   if(/^ECAM Alert:/.test(t)){
    flush();inRows=false;
    var title=[t.replace(/^ECAM Alert:\s*/,"")],j=i+1;
    while(j<L.length&&!/^Ident\.:/.test(L[j].t)&&!/^Applicable to:/.test(L[j].t)){title.push(L[j].t);j++}
    var idm=null,ap=[];
    if(j<L.length&&/^Ident\.:/.test(L[j].t)){idm=/Ident\.:\s*(\S+)\s*\/\s*(.*)/.exec(L[j].t);j++}
    if(j<L.length&&/^Applicable to:/.test(L[j].t)){ap.push(L[j].t.replace(/^Applicable to:\s*/,""));j++;
     while(j<L.length&&!/AIRCRAFT STATUS/.test(L[j].t)&&!/^ECAM Alert:/.test(L[j].t)){if(/HL\d/.test(L[j].t))ap.push(L[j].t);j++}}
    cur={t:clean(title.join(" ")),id:idm?idm[1]:"",rev:idm?clean(idm[2]):"",ap:clean(ap.join(" ")).split(",").map(function(a){return a.trim()}).filter(Boolean),rows:[],refs:[],pg:P.n};
    entries.push(cur);rows=cur.rows;i=j-1;continue;
   }
   if(/AIRCRAFT STATUS/.test(t)){
    flush();var it=l.items.filter(function(x){return /AIRCRAFT/.test(x.s)})[0]||l.items[0];
    bnd=it.x+138.7;inRows=true;continue;
   }
   if(!inRows||!cur)continue;
   var sep=false,nd=0;
   l.items.forEach(function(x){if(/^[\s.]+$/.test(x.s))nd+=x.s.replace(/\s/g,"").length});
   if(nd>=6)sep=true;
   l.items.forEach(function(x){var q=x.s;
    if(/^[\s.]+$/.test(q))return;
    var m=/(?:\s*\.){6,}\s*$/.exec(q);if(m){q=q.slice(0,m.index);sep=true}
    if(!q.trim())return;
    if(x.x<bnd)rowL.push(q);else rowR.push(q)});
   if(sep)flush();
   // 같은 줄 안의 좌/우 텍스트는 각각 해당 열에 누적
  }
  flush();
 });
 entries.forEach(function(e){var seen=[];e.rows.forEach(function(r){var re=/Item\s+(\d\d[-–]\d\d[-–]\d\d(?:[-–]\d\d)?[A-Z]?)/g,m;while((m=re.exec(r[1]))){var x=m[1].replace(/–/g,"-");if(seen.indexOf(x)<0)seen.push(x)}});e.refs=seen});
 return entries;
}

/* ---------- 공통: Ident 기준 블록 분리 ---------- */
function splitBlocks(pages,findStart){
 var blocks=[],cur=null;
 pages.forEach(function(P){
  var L=P.body,ids=[];L.forEach(function(l,k){if(/^Ident\.:/.test(l.t))ids.push(k)});
  if(!ids.length){if(cur)cur.segs.push({P:P,lines:L.slice(),from:null});return}
  var starts=ids.map(function(k){return findStart(L,k)});
  if(cur&&starts[0]>0)cur.segs.push({P:P,lines:L.slice(0,starts[0]),from:null,to:L[starts[0]]});
  starts.forEach(function(s,si){
   var e=si+1<starts.length?starts[si+1]:L.length;
   cur={hdr:L.slice(s,ids[si]),segs:[{P:P,lines:L.slice(ids[si],e),from:L[ids[si]],to:e<L.length?L[e]:null}],pg:P.n};
   blocks.push(cur);
  });
 });
 return blocks;
}

/* ---------- MEL ITEMS ---------- */
var CODE_MI=/^(\d\d-\d\d-\d\d(?:-\d\d)?)\s+(.+)$/;
function startMI(L,k){var j=k-1;while(j>=0&&!CODE_MI.test(L[j].t)&&k-j<=4)j--;return j>=0&&CODE_MI.test(L[j].t)?j:Math.max(0,k-1)}
var SUBH=/^(\d\d-\d\d-\d\d(?:-\d\d)?[A-Z])(?:\s+(.*))?$/;
function parseMI(pages){
 var blocks=splitBlocks(pages,startMI),items={};
 blocks.forEach(function(b){
  var m=CODE_MI.exec(b.hdr[0].t);if(!m)return;
  var n=m[1],title=[m[2]].concat(b.hdr.slice(1).map(function(h){return h.t}));
  var ln=[];b.segs.forEach(function(s){ln=ln.concat(s.lines)});
  var idl=ln[0].t.replace(/^Ident\.:\s*/,"").trim(),rid=idl,rev="";if(idl.indexOf("/")>=0){var pp=idl.split("/");rid=pp[0].trim();rev=pp.slice(1).join("/").trim()}
  var k=1;while(k<ln.length&&!/^Applicable to:/.test(ln[k].t))k++;
  var ap=ln[k].t.replace(/^Applicable to:\s*/,"");k++;
  while(k<ln.length&&!SUBH.test(ln[k].t)&&/^HL\d+/.test(ln[k].t)){ap+=" "+ln[k].t;k++}
  var margin=ln[0].x0,subs=[],note=[],cs=null;
  for(;k<ln.length;k++){
   var l=ln[k],t=l.t,sm=SUBH.exec(t);
   if(sm&&l.x0<l.pm+14){cs={c:sm[1],t:[(sm[2]||"").trim()],ri:"",ni:"",nr:"",pl:"",x:[],st:"title"};subs.push(cs);continue}
   if(!cs){note.push(t);continue}
   if(cs.st==="title"){if(/Repair interval/.test(t))cs.st="num";else cs.t.push(t);continue}
   if(cs.st==="num"){var v=l.items.map(function(x){return x.s.trim()}).filter(Boolean);cs.ri=v[0]||"";cs.ni=v[1]||"";cs.nr=v[2]||"";cs.pl=v[3]||"";cs.st="body";continue}
   cs.x.push(t);
  }
  var out=subs.map(function(s){var xx=[];s.x.forEach(function(a){a=a.replace(/\s+/g," ").trim();if(!a)return;if(xx.length&&joinable(xx[xx.length-1],a))xx[xx.length-1]+=" "+a;else xx.push(a)});
   return{c:s.c,t:clean(s.t.join(" ")),ri:s.ri,ni:s.ni,nr:s.nr,pl:s.pl,x:xx.join("\n")}});
  (items[n]=items[n]||[]).push({n:n,t:clean(title.join(" ")),id:rid,rev:rev,ap:ap.split(",").map(function(a){return a.trim()}),note:note.join(" ").replace(/\s{2,}/g," "),subs:out,pg:b.pg});
 });
 return items;
}

/* ---------- OPERATIONAL PROCEDURES ---------- */
var CODE_ONLY=/^\d\d-\d\d-\d\d(?:-\d\d)?[A-Z]?$/,CODE_ANY=/^\d\d-\d\d-\d\d(?:-\d\d)?[A-Z]?(?:\s|$)/;
function startOP(L,k){
 var j=k-1,lo=k;
 while(j>=0&&k-j<=16){var l=L[j],g=l.y-L[j+1].y,rx=l.x0-l.pm,first=(j===k-1);
  if(CODE_ANY.test(l.t)&&rx<60&&g<=20){lo=j;j--;continue}
  if(rx>=80&&(first?g<=20:g<=12)){lo=j;j--;continue}
  break}
 return lo;
}
function parseOPS(pages){
 var blocks=splitBlocks(pages,startOP),out={};
 blocks.forEach(function(b){
  var codes=[],title=[];
  b.hdr.forEach(function(h){if(CODE_ONLY.test(h.t))codes.push(h.t);else{ // 같은 줄에 코드+제목이 붙은 경우
    var m=/^(\d\d-\d\d-\d\d(?:-\d\d)?[A-Z]?)\s+(.*)$/.exec(h.t);if(m){codes.push(m[1]);title.push(m[2])}else if(h.t)title.push(h.t)}});
  var first=b.segs[0].lines;
  var ident=first[0].t.replace(/^Ident\.:\s*/,"").trim(),ap="",k=1;
  while(k<first.length&&!/^Applicable to:/.test(first[k].t))k++;
  ap=first[k]?first[k].t.replace(/^Applicable to:\s*/,""):"";k++;
  while(k<first.length&&/^HL\d+/.test(first[k].t)){ap+=" "+first[k].t;k++}
  var bodyTop=first[Math.min(k-1,first.length-1)];
  var lines=[],segs=[],base=first[0].x0;
  b.segs.forEach(function(s,si){
   var ls=s.lines.slice(si===0?k:0);
   ls.forEach(function(l){lines.push({t:l.t,x:l.x0})});
   var P=s.P,yTop=si===0?(first[k-1]?first[k-1].y-4:P.top):P.top,yBot=s.to?(s.to.y+10):P.bottom;
   // 다음 블록 머리글 위쪽 경계: 머리글 첫 줄 위로 여백
   if(s.to&&si===b.segs.length-1){yBot=s.to.y+11}
   if(ls.length&&yTop>yBot+2)segs.push([P.n,Math.round(yTop*10)/10,Math.round(yBot*10)/10,P.w,P.h,Math.round((P.minX-6)*10)/10,Math.round((P.maxX+6)*10)/10]);
  });
  var txt=lines.map(function(l){var ind=Math.max(0,Math.round((l.x-base)/3.4));return new Array(ind+1).join(" ")+l.t.replace(/(?:\s*\.){4,}\s*/g," ··· ")}).join("\n").replace(/^\n+|\n+$/g,"");
  var ti=clean(title.join(" "));
  codes.forEach(function(c){(out[c]=out[c]||[]).push({t:ti,i:ident,ap:clean(ap),c:codes.slice(),x:txt,pr:segs})});
 });
 return out;
}

/* ---------- 실행 ---------- */
function range(a,b){var r=[];for(var i=a;i<=b;i++)r.push(i);return r}
function loadPages(doc,list,cb,label){
 var out=[],i=0;
 function next(){ if(i>=list.length)return Promise.resolve(out);
  return readPage(doc,list[i]).then(function(P){out.push(strip(P));i++;if(cb&&i%10===0)cb(label,i,list.length);return next()}) }
 return next();
}
function sectionPages(doc,kind,from){
 // kind 구간 시작/끝 페이지 찾기
 return find(doc,from||1,doc.numPages,kind).then(function(s){
  if(s<0)return null;
  var e=s,miss=0;
  function go(i){ if(i>doc.numPages)return Promise.resolve(e);
   return readPage(doc,i).then(function(P){ if(pageKind(P)===kind){e=i;miss=0}else{miss++} if(miss>=6)return e; return go(i+1)}) }
  return go(s).then(function(end){return[s,end]});
 });
}
function parseMel(doc,cb){
 var res={};
 return sectionPages(doc,"ME").then(function(me){
  if(!me)throw new Error("MEL ENTRIES 구간을 찾지 못했어요");
  return loadPages(doc,range(me[0],me[1]),cb,"ECAM 경고").then(function(P){res.entries=parseME(P);res.rev=P.length?P[P.length-1].rev:"";return sectionPages(doc,"MI",me[1])});
 }).then(function(mi){
  if(!mi)throw new Error("MEL ITEMS 구간을 찾지 못했어요");
  return loadPages(doc,range(mi[0],mi[1]),cb,"MEL Items").then(function(P){res.items=parseMI(P);return res});
 });
}
function parseOps(doc,cb){
 return sectionPages(doc,"OP").then(function(op){
  if(!op)throw new Error("MEL OPERATIONAL PROCEDURES 구간을 찾지 못했어요");
  return loadPages(doc,range(op[0],op[1]),cb,"운용절차").then(function(P){return{ops:parseOPS(P),rev:P.length?P[P.length-1].rev:""}});
 });
}
root.MelPdf={readPage:readPage,parseMel:parseMel,parseOps:parseOps,_parseME:parseME,_parseMI:parseMI,_parseOPS:parseOPS,_strip:strip,_kind:pageKind};
})(typeof window!=="undefined"?window:globalThis);
