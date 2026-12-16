// MEL PDF + MEL OPERATIONAL PROCEDURES PDF -> mel-data.json   (node + pdfjs-dist@3.11.174)
//   node build-mel.js MEL.pdf MEL_Operational_Procedures.pdf mel-data.json
const fs=require('fs'),path=require('path');
const pdfjs=require('pdfjs-dist/legacy/build/pdf.js');
global.window=undefined;require('./pdf-parse.js');
const open=p=>pdfjs.getDocument({data:new Uint8Array(fs.readFileSync(p)),useSystemFonts:true,verbosity:0}).promise;
(async()=>{
 const [mel,ops,out]=process.argv.slice(2);
 const m=await MelPdf.parseMel(await open(mel)),o=await MelPdf.parseOps(await open(ops));
 const data={meta:{src:path.basename(mel).replace(/\.pdf$/i,''),date:m.rev,ops:o.rev},entries:m.entries,items:m.items,ops:o.ops};
 fs.writeFileSync(out||'mel-data.json',JSON.stringify(data));
 console.log('entries',data.entries.length,'items',Object.keys(data.items).length,'ops',Object.keys(data.ops).length);
})();
