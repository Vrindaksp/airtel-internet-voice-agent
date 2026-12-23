// deck.html -> deck.pptx: one full-bleed image per slide, with links kept clickable.
import {readFileSync,writeFileSync,unlinkSync,mkdtempSync,rmSync} from "node:fs";
import {execFileSync} from "node:child_process";
import {tmpdir} from "node:os"; import path from "node:path"; import {pathToFileURL} from "node:url"; import {crc32} from "node:zlib";
const edge="C:/Program Files/Google/Chrome/Application/chrome.exe";
const html=readFileSync("deck.html","utf8"), n=(html.match(/<section/g)||[]).length;
const tmp=mkdtempSync(path.join(tmpdir(),"pptx-")), EMU=9525;
const slides=[];
for(let i=1;i<=n;i++){
  const page=path.resolve(`_slide.html`), png=path.join(tmp,`s${i}.png`);
  writeFileSync(page,html.replace("</style>",`section:not(:nth-of-type(${i})){display:none}html,body{width:1280px;height:720px;overflow:hidden}</style>`).replace("</body>",
   `<script>onload=()=>document.body.setAttribute("data-links",encodeURIComponent(JSON.stringify([...document.querySelectorAll("section:nth-of-type(${i}) a")].map(a=>{const r=(a.querySelector("img")||a).getBoundingClientRect();return[a.href,r.x,r.y,r.width,r.height]}))))</script></body>`));
  const args=["--headless","--disable-gpu","--hide-scrollbars","--force-device-scale-factor=2","--window-size=1280,720",`--user-data-dir=${path.join(tmp,"p"+i)}`];
  execFileSync(edge,[...args,`--screenshot=${png}`,pathToFileURL(page).href],{stdio:"ignore",timeout:30000});
  const dom=execFileSync(edge,[...args,"--dump-dom",pathToFileURL(page).href],{encoding:"utf8",timeout:30000,stdio:["ignore","pipe","ignore"]});
  const m=dom.match(/data-links="([^"]*)"/);
  slides.push({png:readFileSync(png),links:m?JSON.parse(decodeURIComponent(m[1])):[]});
  unlinkSync(page);
}
const X='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const NS='xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"';
const R="http://schemas.openxmlformats.org/officeDocument/2006/relationships/", T="application/vnd.openxmlformats-officedocument.";
const rels=a=>X+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+a.map(([id,type,target,ext])=>`<Relationship Id="${id}" Type="${R}${type}" Target="${target}"${ext?' TargetMode="External"':''}/>`).join("")+'</Relationships>';
const esc=s=>s.replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;");
const tree=body=>`<p:cSld><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr/>${body}</p:spTree></p:cSld>`;
const xfrm=(x,y,w,h)=>`<a:xfrm><a:off x="${Math.round(x*EMU)}" y="${Math.round(y*EMU)}"/><a:ext cx="${Math.round(w*EMU)}" cy="${Math.round(h*EMU)}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom>`;
const files={};
files["_rels/.rels"]=rels([["rId1","officeDocument","ppt/presentation.xml"]]);
files["ppt/presentation.xml"]=X+`<p:presentation ${NS}><p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="rId1"/></p:sldMasterIdLst><p:sldIdLst>${slides.map((_,i)=>`<p:sldId id="${256+i}" r:id="rId${i+3}"/>`).join("")}</p:sldIdLst><p:sldSz cx="12192000" cy="6858000"/><p:notesSz cx="6858000" cy="9144000"/></p:presentation>`;
files["ppt/_rels/presentation.xml.rels"]=rels([["rId1","slideMaster","slideMasters/slideMaster1.xml"],["rId2","theme","theme/theme1.xml"],...slides.map((_,i)=>[`rId${i+3}`,"slide",`slides/slide${i+1}.xml`])]);
files["ppt/slideMasters/slideMaster1.xml"]=X+`<p:sldMaster ${NS}>${tree("")}<p:clrMap bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"/><p:sldLayoutIdLst><p:sldLayoutId id="2147483649" r:id="rId1"/></p:sldLayoutIdLst></p:sldMaster>`;
files["ppt/slideMasters/_rels/slideMaster1.xml.rels"]=rels([["rId1","slideLayout","../slideLayouts/slideLayout1.xml"],["rId2","theme","../theme/theme1.xml"]]);
files["ppt/slideLayouts/slideLayout1.xml"]=X+`<p:sldLayout ${NS} type="blank">${tree("")}<p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sldLayout>`;
files["ppt/slideLayouts/_rels/slideLayout1.xml.rels"]=rels([["rId1","slideMaster","../slideMasters/slideMaster1.xml"]]);
const clr=[["dk1","000000"],["lt1","FFFFFF"],["dk2","17202A"],["lt2","F6F5F0"],["accent1","0F766E"],["accent2","B4232F"],["accent3","8FD0C6"],["accent4","6B7280"],["accent5","D8D6CF"],["accent6","EBE9E3"],["hlink","0563C1"],["folHlink","954F72"]].map(([k,v])=>`<a:${k}><a:srgbClr val="${v}"/></a:${k}>`).join("");
const font='<a:latin typeface="Segoe UI"/><a:ea typeface=""/><a:cs typeface=""/>', fill='<a:solidFill><a:schemeClr val="phClr"/></a:solidFill>';
files["ppt/theme/theme1.xml"]=X+`<a:theme xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" name="Deck"><a:themeElements><a:clrScheme name="Deck">${clr}</a:clrScheme><a:fontScheme name="Deck"><a:majorFont>${font}</a:majorFont><a:minorFont>${font}</a:minorFont></a:fontScheme><a:fmtScheme name="Deck"><a:fillStyleLst>${fill.repeat(3)}</a:fillStyleLst><a:lnStyleLst>${`<a:ln w="9525">${fill}</a:ln>`.repeat(3)}</a:lnStyleLst><a:effectStyleLst>${'<a:effectStyle><a:effectLst/></a:effectStyle>'.repeat(3)}</a:effectStyleLst><a:bgFillStyleLst>${fill.repeat(3)}</a:bgFillStyleLst></a:fmtScheme></a:themeElements></a:theme>`;
slides.forEach((s,k)=>{const i=k+1;
  const pic=`<p:pic><p:nvPicPr><p:cNvPr id="2" name="Slide ${i}" descr="${esc(html.split("<section")[i].replace(/^[^>]*>/,"").replace(/<[^>]+>/g," ").replace(/<\/body.*$/s,"").replace(/\s+/g," ").trim())}"/><p:cNvPicPr/><p:nvPr/></p:nvPicPr><p:blipFill><a:blip r:embed="rId2"/><a:stretch><a:fillRect/></a:stretch></p:blipFill><p:spPr>${xfrm(0,0,1280,720)}</p:spPr></p:pic>`;
  const hot=s.links.map(([u,x,y,w,h],j)=>`<p:sp><p:nvSpPr><p:cNvPr id="${3+j}" name="Link ${j+1}" descr="${esc(u)}"><a:hlinkClick r:id="rId${3+j}"/></p:cNvPr><p:cNvSpPr/><p:nvPr/></p:nvSpPr><p:spPr>${xfrm(x,y,w,h)}<a:solidFill><a:srgbClr val="FFFFFF"><a:alpha val="0"/></a:srgbClr></a:solidFill></p:spPr></p:sp>`).join("");
  files[`ppt/slides/slide${i}.xml`]=X+`<p:sld ${NS}>${tree(pic+hot)}<p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sld>`;
  files[`ppt/slides/_rels/slide${i}.xml.rels`]=rels([["rId1","slideLayout","../slideLayouts/slideLayout1.xml"],["rId2","image",`../media/slide${i}.png`],...s.links.map(([u],j)=>[`rId${3+j}`,"hyperlink",esc(u),true])]);
  files[`ppt/media/slide${i}.png`]=s.png;});
files["[Content_Types].xml"]=X+`<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Override PartName="/ppt/presentation.xml" ContentType="${T}presentationml.presentation.main+xml"/><Override PartName="/ppt/slideMasters/slideMaster1.xml" ContentType="${T}presentationml.slideMaster+xml"/><Override PartName="/ppt/slideLayouts/slideLayout1.xml" ContentType="${T}presentationml.slideLayout+xml"/><Override PartName="/ppt/theme/theme1.xml" ContentType="${T}theme+xml"/>${slides.map((_,i)=>`<Override PartName="/ppt/slides/slide${i+1}.xml" ContentType="${T}presentationml.slide+xml"/>`).join("")}</Types>`;
// minimal zip, stored (PNGs are already compressed)
const local=[],central=[];let off=0;
for(const [name,data] of Object.entries(files)){const d=Buffer.from(data),nm=Buffer.from(name),c=crc32(d);
  const h=Buffer.alloc(30);h.writeUInt32LE(0x04034b50,0);h.writeUInt16LE(20,4);h.writeUInt16LE(0x21,12);h.writeUInt32LE(c,14);h.writeUInt32LE(d.length,18);h.writeUInt32LE(d.length,22);h.writeUInt16LE(nm.length,26);
  const e=Buffer.alloc(46);e.writeUInt32LE(0x02014b50,0);e.writeUInt16LE(20,4);e.writeUInt16LE(20,6);e.writeUInt16LE(0x21,14);e.writeUInt32LE(c,16);e.writeUInt32LE(d.length,20);e.writeUInt32LE(d.length,24);e.writeUInt16LE(nm.length,28);e.writeUInt32LE(off,42);
  local.push(h,nm,d);central.push(e,nm);off+=30+nm.length+d.length;}
const cd=Buffer.concat(central),end=Buffer.alloc(22),count=Object.keys(files).length;
end.writeUInt32LE(0x06054b50,0);end.writeUInt16LE(count,8);end.writeUInt16LE(count,10);end.writeUInt32LE(cd.length,12);end.writeUInt32LE(off,16);
writeFileSync("deck.pptx",Buffer.concat([...local,cd,end]));rmSync(tmp,{recursive:true,force:true,maxRetries:5,retryDelay:300});
console.log("slides",n,"links",slides.flatMap((s,i)=>s.links.map(l=>(i+1)+": "+l[0])));
