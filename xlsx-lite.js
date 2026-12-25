/*! XlsxLite — 엑셀(.xlsx)을 브라우저에서 바로 읽는 작은 도구 (외부 라이브러리 없음)
 *  XlsxLite.read(arrayBuffer) -> Promise<string|number 2차원 배열(첫 시트)>
 *  필요: DecompressionStream, DOMParser (최신 브라우저에 모두 있음) */
(function(root){
"use strict";
function u16(b,o){return b[o]|(b[o+1]<<8)}
function u32(b,o){return(b[o]|(b[o+1]<<8)|(b[o+2]<<16)|(b[o+3]<<24))>>>0}
function inflate(raw){
 var Ds=root.DecompressionStream,Rs=root.Response;
 var ds=new Ds("deflate-raw"),w=ds.writable.getWriter();w.write(raw);w.close();
 return new Rs(ds.readable).arrayBuffer().then(function(b){return new Uint8Array(b)});
}
function unzip(buf){
 var b=new Uint8Array(buf),i=b.length-22;
 while(i>=0&&u32(b,i)!==0x06054b50)i--;
 if(i<0)return Promise.reject(new Error("엑셀(xlsx) 파일이 아니에요"));
 var cnt=u16(b,i+10),off=u32(b,i+16),files={},p=off;
 for(var k=0;k<cnt;k++){
  if(u32(b,p)!==0x02014b50)break;
  var method=u16(b,p+10),csz=u32(b,p+20),nl=u16(b,p+28),el=u16(b,p+30),cl=u16(b,p+32),lo=u32(b,p+42);
  var name=new TextDecoder().decode(b.subarray(p+46,p+46+nl));
  files[name]={method:method,csz:csz,lo:lo};p+=46+nl+el+cl;
 }
 function get(name){
  var f=files[name];if(!f)return Promise.resolve(null);
  var nl2=u16(b,f.lo+26),el2=u16(b,f.lo+28),st=f.lo+30+nl2+el2,data=b.subarray(st,st+f.csz);
  return(f.method===0?Promise.resolve(data):inflate(data)).then(function(d){return new TextDecoder("utf-8").decode(d)});
 }
 return Promise.resolve({names:Object.keys(files),get:get});
}
function parseXml(s){return new root.DOMParser().parseFromString(s,"application/xml")}
function colNum(ref){var m=/^([A-Z]+)/.exec(ref),n=0;for(var i=0;i<m[1].length;i++)n=n*26+(m[1].charCodeAt(i)-64);return n-1}
function txt(el){var out="",ts=el.getElementsByTagName("t");for(var i=0;i<ts.length;i++)out+=ts[i].textContent;return out}
function read(buf){
 return unzip(buf).then(function(z){
  var ss=[];
  return z.get("xl/sharedStrings.xml").then(function(x){
   if(x){var d=parseXml(x),si=d.getElementsByTagName("si");for(var i=0;i<si.length;i++)ss.push(txt(si[i]))}
   return z.get("xl/workbook.xml")
  }).then(function(wb){
   // 첫 번째 시트 파일 찾기 (workbook.xml → rels)
   if(!wb)return"xl/worksheets/sheet1.xml";
   var d=parseXml(wb),sh=d.getElementsByTagName("sheet")[0],rid=sh&&(sh.getAttribute("r:id")||sh.getAttributeNS("http://schemas.openxmlformats.org/officeDocument/2006/relationships","id"));
   return z.get("xl/_rels/workbook.xml.rels").then(function(rx){
    if(rx&&rid){var rd=parseXml(rx),rs=rd.getElementsByTagName("Relationship");for(var i=0;i<rs.length;i++)if(rs[i].getAttribute("Id")===rid){var t=rs[i].getAttribute("Target");return t.charAt(0)==="/"?t.slice(1):"xl/"+t}}
    return"xl/worksheets/sheet1.xml"})
  }).then(function(path){return z.get(path)}).then(function(x){
   if(!x)throw new Error("시트를 찾지 못했어요");
   var d=parseXml(x),rows=[],rs=d.getElementsByTagName("row");
   for(var i=0;i<rs.length;i++){
    var cs=rs[i].getElementsByTagName("c"),arr=[],rn=+rs[i].getAttribute("r")-1;
    for(var j=0;j<cs.length;j++){
     var c=cs[j],ci=colNum(c.getAttribute("r")||"A1"),t=c.getAttribute("t"),v=c.getElementsByTagName("v")[0],val="";
     if(t==="inlineStr")val=txt(c);
     else if(v){var raw=v.textContent;val=t==="s"?(ss[+raw]||""):t==="str"||t==="e"?raw:t==="b"?(raw==="1"):(raw===""||isNaN(+raw)?raw:+raw)}
     arr[ci]=val;
    }
    for(var q=0;q<arr.length;q++)if(arr[q]===undefined)arr[q]="";
    rows[rn]=arr;
   }
   for(var r=0;r<rows.length;r++)if(!rows[r])rows[r]=[];
   return rows;
  });
 });
}
// 엑셀 날짜(일련번호) → YYYY-MM-DD
function serialToDate(n){if(typeof n!=="number"||!isFinite(n))return typeof n==="string"?n:"";var d=new Date(Math.round((n-25569)*864e5));return d.getUTCFullYear()+"-"+("0"+(d.getUTCMonth()+1)).slice(-2)+"-"+("0"+d.getUTCDate()).slice(-2)}

/* ---------- NEF 엑셀: "A. 분류" 줄 + Number/Description ---------- */
function parseNef(rows,srcName){
 var cats=[],cur=null,n=0;
 for(var i=1;i<rows.length;i++){
  var a=rows[i][0],b=rows[i][1];if(a===undefined||a===null||a==="")continue;a=String(a).trim();
  var m=/^([A-Z])\.\s+(.+)$/.exec(a);
  if(m&&!b){cur={k:m[1],t:m[2].trim(),items:[]};cats.push(cur);continue}
  if(!cur){cur={k:"-",t:"NEF",items:[]};cats.push(cur)}
  var d=String(b||"").replace(/\s+/g," ").trim(),cut=/\s*\[원본 이미지[^\]]*\]\s*$/.exec(d);
  if(cut)d=d.slice(0,cut.index).trim();
  var it={n:a,d:d};if(cut)it.cut=1;cur.items.push(it);n++;
 }
 return{meta:{src:String(srcName||"NEF").replace(/\.(xlsx|xls)$/i,""),items:n},cats:cats};
}
/* ---------- Work 엑셀 ---------- */
var STN="CJJ|KIX|ICN|GMP|NRT|HND|CTS|FUK|CJU|OKA|PUS|TAE|KMJ|ITM|NGO|KKJ|KUV|UBJ|HIJ|MYJ|KMQ|TOY|AOJ|SDJ|NGS|KOJ|KMI|OIT|SHI";
var DT="(?:\\d{1,2}(?:st|nd|rd|th)?\\s*[ \\-.]?\\s*(?:JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)[A-Z]*\\s*[ \\-.]?\\s*\\d{2,4}|\\d{4}[./\\-]\\d{1,2}[./\\-]\\d{1,2}|\\d{1,2}[./]\\d{1,2}[./]\\d{2,4})";
var RX_PAREN=new RegExp("\\s*\\(\\s*(?:"+STN+")\\s*[,/]?\\s*"+DT+"\\s*\\)","gi");
var RX_INLINE=new RegExp("\\b(?:"+STN+")\\b\\s*[,/]?\\s*"+DT,"gi");
var RX_LINE=new RegExp("^\\s*(?:"+STN+")\\s*$","i");
// 정비소(CJJ, KIX 등) 코드와 그 옆의 날짜는 지움
function cleanStation(s){
 if(!s)return s;
 s=s.replace(RX_PAREN,"").replace(RX_INLINE,"");
 s=s.split("\n").filter(function(l){return !RX_LINE.test(l)&&!/^\s*[•\-]\s*$/.test(l)}).join("\n");
 return s.replace(/[ \t]+\n/g,"\n").replace(/\n{2,}/g,"\n").replace(/[ \t]{2,}/g," ").trim();
}
function parseWork(rows,srcName){
 var H=(rows[0]||[]).map(function(h){return String(h||"").trim()}),ix={};H.forEach(function(h,i){ix[h]=i});
 function g(r,k,clean){var i=ix[k];if(i===undefined)return"";var v=r[i];if(v===undefined||v===null||v==="")return"";
  if(k==="Date")return serialToDate(v);
  v=String(v).replace(/\\n/g,"\n").replace(/[ \t]+/g," ").replace(/\n\s*\n+/g,"\n").trim();return clean?cleanStation(v):v}
 var regs={},n=0;
 for(var i=1;i<rows.length;i++){
  var r=rows[i];if(!r||!r.length)continue;
  var reg=String(g(r,"Reg")).replace(/\D/g,"");if(!reg)continue;
  var rec={a:g(r,"ATA"),d:g(r,"Date"),t:g(r,"Title"),s:g(r,"sub title"),m:g(r,"Malfunction",1),mel:g(r,"Mel/Cat/Due",1),c:g(r,"Corrective Action",1),w:g(r,"Actual Work",1),r:g(r,"Remark",1),p:g(r,"Part Change",1)};
  var o={};Object.keys(rec).forEach(function(k){if(rec[k])o[k]=rec[k]});
  (regs[reg]=regs[reg]||[]).push(o);n++;
 }
 return{meta:{src:String(srcName||"Work").replace(/\.(xlsx|xls)$/i,""),rows:n},regs:regs};
}
root.XlsxLite={read:read,parseNef:parseNef,parseWork:parseWork,cleanStation:cleanStation,serialToDate:serialToDate};
})(typeof window!=="undefined"?window:globalThis);
