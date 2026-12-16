// RF_CDL PDF -> cdl-data.json   (node + pdfjs-dist@3.11.174)
const fs=require('fs'),path=require('path');
const pdfjs=require('pdfjs-dist/legacy/build/pdf.js');
global.window=undefined;require('./pdf-parse.js');   // MelPdf.readPage 재사용
const src=process.argv[2],out=process.argv[3]||'cdl-data.json';
const SMALL=/^(and|of|to|the|in|on|for)$/i;
function title(s){return s.toLowerCase().split(' ').map((w,i)=>/^(apu|ata)$/i.test(w)?w.toUpperCase():(i&&SMALL.test(w)?w:w.charAt(0).toUpperCase()+w.slice(1))).join(' ')}
(async()=>{
 const doc=await pdfjs.getDocument({data:new Uint8Array(fs.readFileSync(src)),useSystemFonts:true,verbosity:0}).promise;
 const subs={},order=[];let date='';
 for(let n=1;n<=3&&!date;n++){const P=await MelPdf.readPage(doc,n);const m=P.lines.map(l=>/ISSUE DATE:\s*(\d\d [A-Z]{3} \d\d)/.exec(l.t)).filter(Boolean)[0];if(m)date=m[1]}
 for(let n=1;n<=doc.numPages;n++){
  const P=await MelPdf.readPage(doc,n),L=P.lines;
  const foot=L.filter(l=>l.y<70);const head=L.filter(l=>l.y>742);
  const fm=foot.map(l=>/(\b(?:GEN-[A-Z]+|\d\d-\d\d))\s+P\s+(\d+)\/(\d+)$/.exec(l.t)).filter(Boolean)[0];
  if(!fm)continue;
  const dm=foot.map(l=>/(\d\d [A-Z]{3} \d\d)$/.exec(l.t)).filter(Boolean)[0];
  const code=fm[1];
  const body=L.filter(l=>l.y<=742&&l.y>=70);
  let s=subs[code];if(!s){s=subs[code]={code:code,t:'',ch:'',chn:'',rev:dm?dm[1]:'',pages:[]};order.push(code)}
  if(!s.ch&&head[0])s.ch=head[0].t;
  if(!s.sub&&head[1])s.sub=head[1].t;
  // 블록(제목 + Criteria + Applicable to) 나누기
  const isIll=head[1]&&/^ILLUSTRATION/.test(body[0]?body[0].t:'');
  const aps=[];body.forEach((l,i)=>{if(/^Applicable to:/.test(l.t))aps.push(i)});
  const blocks=[];
  const minX=body.length?Math.min.apply(null,body.map(l=>l.x0)):0;
  const maxX=body.length?Math.max.apply(null,body.map(l=>{const q=l.items[l.items.length-1];return q.x+q.w})):P.w;
  const footTop=foot.length?Math.max.apply(null,foot.map(l=>l.y))+18:68;
  const starts=aps.map(i=>{let h=i-1;if(h>=0&&/^Criteria:/.test(body[h].t))h--;
   // 제목이 여러 줄이면 위쪽 줄(간격 20pt 이하, 코드/대문자 제목 시작)까지 거슬러 올라감
   while(h>0&&body[h-1].y-body[h].y<0&&false)h--;
   while(h>0&&(body[h-1].y-body[h].y)<=18&&!/^(Refer to|Applicable|Criteria)/.test(body[h-1].t)&&!/(Quantity installed|may be missing|May be missing)/i.test(body[h-1].t)&&!/^\(m\)|^Note|^‐|^•/.test(body[h-1].t)&&body[h-1].x0<=body[h].x0+60&&(body[h-1].y-body[h].y)>0)h--;
   return Math.max(0,h)});
  if(!starts.length)starts.push(0);
  starts.forEach((st,k)=>{
   const e=k+1<starts.length?starts[k+1]:body.length,ls=body.slice(st,e);if(!ls.length)return;
   const apl=ls.filter(l=>/^Applicable to:/.test(l.t))[0],crl=ls.filter(l=>/^Criteria:/.test(l.t))[0];
   const apT=apl?apl.t.replace(/^Applicable to:\s*/,'').trim():'ALL';
   let more=[];for(let q=aps[k]+1;apl&&q<e&&/^HL\d/.test(body[q].t);q++)more.push(body[q].t); // 줄바꿈된 기번
   const top=ls[0].y+16,bot=k+1<starts.length?body[starts[k+1]].y+16:footTop;
   const ill=/^ILLUSTRATION/.test(ls[0].t);
   const ia=ls.findIndex(l=>/^Applicable to:/.test(l.t)),ic=ls.findIndex(l=>/^Criteria:/.test(l.t)),hn=[ia,ic].filter(v=>v>0).reduce((a,v)=>Math.min(a,v),ls.length),hh=ls.slice(0,Math.max(1,Math.min(hn,3))).map(l=>l.t).join(' ');
   if(/^Intentionally left blank$/.test(hh))return;
   blocks.push({h:hh,ap:(apT+(more.length?' '+more.join(' '):'')).split(',').map(a=>a.trim()).filter(Boolean),cr:crl?crl.t.replace(/^Criteria:\s*/,''):'',
    ill:ill?1:0,seg:[n,Math.round(top*10)/10,Math.round(bot*10)/10,P.w,P.h,ill?0:Math.round((minX-10)*10)/10,ill?P.w:Math.round(Math.min(P.w,Math.max(maxX+10,minX+500))*10)/10],
    x:ls.map(l=>l.t).join('\n')});
  });
  s.pages.push({n:n,i:+fm[2],of:+fm[3],blocks:blocks});
  
 }
 // 소분류 제목: 첫 본문 블록의 "코드 제목" 줄 → 없으면 머리글 2번째 줄
 order.forEach(c=>{const s=subs[c];let t='';
  for(const p of s.pages)for(const b of p.blocks){const m=new RegExp('^'+c+'\\s+(.+)$').exec(b.h);if(m&&!/^Quantity installed/i.test(m[1])){t=m[1];break}}
  s.t=t||title(s.sub||c);delete s.sub;s.chn=title(s.ch||'');delete s.ch});
 const chs=[],byCh={};
 order.forEach(c=>{const s=subs[c];const num=/^GEN/.test(c)?'GEN':c.slice(0,2);const key=num+'|'+s.chn;
  if(!byCh[key]){byCh[key]={c:num,t:s.chn,subs:[]};chs.push(byCh[key])}byCh[key].subs.push(s)});
 const data={meta:{src:path.basename(src).replace(/\.pdf$/i,''),date:date},chapters:chs};
 fs.writeFileSync(out,JSON.stringify(data));
 const nb=order.reduce((a,c)=>a+subs[c].pages.reduce((x,p)=>x+p.blocks.length,0),0);
 console.log('chapters',chs.length,chs.map(c=>c.c+':'+c.subs.length).join(' '),'| subsections',order.length,'blocks',nb,'date',date,fs.statSync(out).size);
})();
