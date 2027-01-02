// XLSX adapter for the 悲灵 2024 workbook. Keep the original package as the
// basis of each export. Only patch the mapped inputs and the two 行旅 sheets.
const CardExcel=(()=>{
 const {check,from64,base64,encoder,decoder}=CardZip;
 const wb='xl/workbook.xml',ct='[Content_Types].xml',header='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
 const ns='http://schemas.openxmlformats.org/',main=ns+'spreadsheetml/2006/main',rel=ns+'officeDocument/2006/relationships';
 const saveName='行旅存档',signature='xinglv-xlsx-1',tabs=['起源','主要','背包','法术书','自定义调整栏','行旅',saveName];
 const xml=s=>String(s).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\ufffe\uffff]/g,'').replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[k]));
 const unescapeXml=s=>String(s??'').replace(/&(amp|lt|gt|quot|apos|#x[\da-fA-F]+|#\d+);/g,(m,k)=>k[0]==='#'?String.fromCodePoint(k[1]==='x'?parseInt(k.slice(2),16):Number(k.slice(1))):{amp:'&',lt:'<',gt:'>',quot:'"',apos:"'"}[k]);
 const attrs=s=>{
  const a=Object.create(null);
  for(const m of s.matchAll(/([\w:.\-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g))a[m[1]]=unescapeXml(m[2]??m[3]);
  return a
 };
 function rich(s){
  let v='';
  for(const m of s.replace(/<rPh\b[^>]*>[\s\S]*?<\/rPh>/g,'').matchAll(/<(?:\w+:)?t\b[^>]*?(?:\/>|>([\s\S]*?)<\/(?:\w+:)?t>)/g))v+=unescapeXml(m[1]);
  return v.replace(/_x([\da-f]{4})_/ig,(_,n)=>String.fromCharCode(parseInt(n,16)))
 }
 const columns=s=>[...s].reduce((v,l)=>v*26+l.charCodeAt(0)-64,0);
 const dirname=p=>p.slice(0,p.lastIndexOf('/')+1);
 const relFile=p=>dirname(p)+'_rels/'+p.slice(p.lastIndexOf('/')+1)+'.rels';
 function resolve(p,s){
  if(!s||s.includes('\\')||/^[a-z]+:/i.test(s))return '';
  const a=[];
  for(const item of (s[0]==='/'?s:dirname(p)+s).split('/')){
   if(item==='..'){if(!a.length)return '';a.pop()}
   else if(item&&item!=='.')a.push(item)
  }
  return a.join('/')
 }
 function relationships(source,path){
  const result=new Map();
  for(const m of source.matchAll(/<(?:\w+:)?Relationship\b[^>]*>/g)){
   const a=attrs(m[0]);
   if(a.Id&&a.TargetMode!=='External')result.set(a.Id,resolve(path,a.Target))
  }
  return result
 }
 const blankRels=header+'<Relationships xmlns="'+ns+'package/2006/relationships"></Relationships>';
 const readRels=(zip,p)=>zip.has(relFile(p))?zip.text(relFile(p)):blankRels;
 function appendRel(source,type,target){
  let n=1;
  const ids=relationships(source,'');
  while(ids.has('rId'+n)||source.includes('"rId'+n+'"'))n++;
  const id='rId'+n;
  const tag='<Relationship Id="'+id+'" Type="'+rel+'/'+type+'" Target="'+xml(target)+'"/>';
  return {id,source:source.replace(/<Relationships\b([^>]*)\/>/,'<Relationships$1></Relationships>').replace('</Relationships>',()=>tag+'</Relationships>')}
 }
 function override(types,path,content){
  if(types.includes('"/'+path+'"'))return types;
  return types.replace('</Types>',()=>'<Override PartName="/'+xml(path)+'" ContentType="'+content+'"/></Types>')
 }
 function freePath(zip,prefix,suffix){
  let i=1;while(zip.has(prefix+i+suffix))i++;
  return prefix+i+suffix
 }
 const cellPattern=()=>/<(?:\w+:)?c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/(?:\w+:)?c>)/g;
 function cells(raw,strings,formula){
  const result=Object.create(null);
  for(const m of raw.matchAll(cellPattern())){
   const a=attrs(m[1]),pos=a.r,body=m[2]||'';
   if(!/^[A-Z]{1,3}[1-9]\d{0,6}$/.test(pos))continue;
   if(/<(?:\w+:)?f\b/.test(body))formula.push(pos);
   const v=unescapeXml(body.match(/<(?:\w+:)?v\b[^>]*?(?:\/>|>([\s\S]*?)<\/(?:\w+:)?v>)/)?.[1]);
   if(a.t==='inlineStr')result[pos]=rich(body);
   else if(a.t==='e'||v==='')continue;
   else if(a.t==='s')result[pos]=strings[Number(v)]??'';
   else if(a.t==='b')result[pos]=v==='1'||v==='true';
   else if((!a.t||a.t==='n')&&Number.isFinite(Number(v)))result[pos]=Number(v);
   else result[pos]=v
  }
  return result
 }
 function valueCell(address,v,style=''){
  const head='<c r="'+address+'"'+style;
  if(v==null||v==='')return head+'/>';
  if(typeof v==='boolean')return head+' t="b"><v>'+(v?1:0)+'</v></c>';
  if(typeof v==='number'&&Number.isFinite(v))return head+'><v>'+v+'</v></c>';
  check(typeof v==='string'&&v.length<=32767,'单元格文字过长，Excel 每格最多保存 32767 个字符。');
  return head+' t="inlineStr"><is><t xml:space="preserve">'+xml(v.replace(/_x([\da-f]{4})_/ig,'_x005F_x$1_'))+'</t></is></c>'
 }
 // Keep formatting, data validation, merges, drawings, protections and formulas.
 function patchCells(raw,patch){
  const byRow=new Map();
  for(const [address,value] of Object.entries(patch)){
   const m=address.match(/^([A-Z]{1,3})([1-9]\d{0,6})$/);
   if(!m)continue;
   const n=Number(m[2]);
   if(!byRow.has(n))byRow.set(n,new Map());
   byRow.get(n).set(columns(m[1]),{address,value})
  }
  const rows=[...byRow.keys()].sort((a,b)=>a-b);
  function renderRow(n,head,body){
   const changes=byRow.get(n),order=[...changes.keys()].sort((a,b)=>a-b);
   let i=0;
   function through(stop){
    let s='';
    while(i<order.length&&order[i]<stop){
     const {address,value}=changes.get(order[i++]);
     if(value!=null&&value!=='')s+=valueCell(address,value)
    }
    return s
   }
   const updated=body.replace(cellPattern(),(all,a,content)=>{
    const meta=attrs(a),col=columns(meta.r?.match(/^[A-Z]+/)?.[0]||'');
    const add=through(col);
    if(order[i]!==col)return add+all;
    const change=changes.get(order[i++]);
    if(/<(?:\w+:)?f\b/.test(content||''))return add+all;
    const style=meta.s!=null&&/^\d+$/.test(meta.s)?' s="'+meta.s+'"':'';
    return add+valueCell(change.address,change.value,style)
   });
   const tail=through(Infinity),contents=tail&&updated.includes('<extLst')?updated.replace('<extLst',()=>tail+'<extLst'):updated+tail;
   return contents?'<row'+head.replace(/\s+spans="[^"]*"/g,'')+'>'+contents+'</row>':'<row'+head+'/>'
  }
  let j=0;
  function earlier(n){
   let s='';
   while(j<rows.length&&rows[j]<n){const r=rows[j++];s+=renderRow(r,' r="'+r+'"','')}
   return s
  }
  check(raw.includes('<sheetData>'),'请用 Excel 或 WPS 将这张表另存为标准 .xlsx 格式。');
  return raw.replace(/<sheetData>([\s\S]*?)<\/sheetData>/,(_,s)=>'<sheetData>'+
   s.replace(/<row\b([^>]*?)(?:\/>|>([\s\S]*?)<\/row>)/g,(all,h,body)=>{
    const n=Number(attrs(h).r),before=earlier(n);
    if(rows[j]!==n)return before+all;
    j++;return before+renderRow(n,h,body||'')
   })+earlier(Infinity)+'</sheetData>')
 }
 function readSnapshot(sheet){
  if(!sheet||sheet.A1!==signature)return null;
  const n=Number(sheet.B1);
  if(!Number.isInteger(n)||n<1||n>230)return null;
  try{
   let s='';for(let i=0;i<n;i++)s+=sheet['A'+(i+2)];
   const data=JSON.parse(decoder.decode(from64(s)),(k,v)=>['__proto__','constructor','prototype'].includes(k)?undefined:v);
   if(data.format===signature&&data.card&&data.grid&&typeof data.grid==='object')return data
  }catch{}
  return null
 }
 function snapshot(card,grid){
  const b=base64(encoder.encode(JSON.stringify({format:signature,card,grid})));
  const parts=b.match(/.{1,24000}/g);
  check(parts.length<=230,'角色记录太长，请先导出 JSON 备份。');
  return header+'<worksheet xmlns="'+main+'"><sheetData><row r="1">'+valueCell('A1',signature)+valueCell('B1',parts.length)+'</row>'+
   parts.map((v,i)=>'<row r="'+(i+2)+'">'+valueCell('A'+(i+2),v)+'</row>').join('')+'</sheetData></worksheet>'
 }
 async function open(bytes){
  const zip=CardZip.open(bytes);
  check(zip.has(wb)&&zip.has(ct),'请选择用悲灵 v1.1.3 模板保存的 .xlsx 人物卡。');
  const book=await zip.text(wb),rels=await readRels(zip,wb),types=await zip.text(ct);
  check(!/macroEnabled|vbaProject/i.test(types),'请先将带宏文件另存为 .xlsx。');
  const map=relationships(rels,wb),paths={},raw={},sheets={$formula:{}},strings=[];
  let sheetId=0;
  for(const m of book.matchAll(/<(?:\w+:)?sheet\b[^>]*>/g)){
   const a=attrs(m[0]);
   sheetId=Math.max(sheetId,Number(a.sheetId)||0);
   if(tabs.includes(a.name))paths[a.name]=map.get(a['r:id'])
  }
  check(tabs.slice(0,4).every(n=>paths[n]&&zip.has(paths[n])),'这份文件缺少起源、主要、背包或法术书。请使用悲灵 v1.1.3（2024）模板。');
  if(zip.has('xl/sharedStrings.xml')){
   const source=await zip.text('xl/sharedStrings.xml');
   for(const m of source.matchAll(/<(?:\w+:)?si\b[^>]*?(?:\/>|>([\s\S]*?)<\/(?:\w+:)?si>)/g))strings.push(rich(m[1]||''))
  }
  for(const [tab,path] of Object.entries(paths)){
   raw[tab]=await zip.text(path);
   sheets[tab]=cells(raw[tab],strings,sheets.$formula[tab]=[])
  }
  const state=readSnapshot(sheets[saveName]);
  delete sheets[saveName];
  if(state)sheets.$previous=state.grid;
  return {zip,book,rels,types,paths,sheetId,raw,sheets,previous:state?.card||null}
 }

 function runningSheet(withStyles){
  const labels=['跑团状态','当前生命','生命上限','剩余生命骰','规则版本','临时生命','状态','笔记',
   ...'一二三四五六七八九'.split('').map(v=>v+'环剩余'),'契约法术位剩余'];
  const examples=['改完保存，在行旅的角色册中导入','扣除伤害或接受治疗后剩余的生命值','不含临时生命','多个职业合计','5.1 对应 2014，5.2 对应 2024','', '多项用顿号分隔','与主要页的角色笔记同步','普通法术位，不含契约法术位'];
  const style=n=>withStyles?' s="'+n+'"':'';
  return header+'<worksheet xmlns="'+main+'"><sheetPr><tabColor rgb="FF977134"/></sheetPr><dimension ref="A1:C18"/>'+
   '<sheetViews><sheetView showGridLines="0" workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>'+
   '<sheetFormatPr defaultRowHeight="24"/><cols><col min="1" max="1" width="22" customWidth="1"/><col min="2" max="2" width="38" customWidth="1"/><col min="3" max="3" width="46" customWidth="1"/></cols><sheetData>'+
   labels.map((name,i)=>{
    const n=i+1;
    return '<row r="'+n+'" ht="'+(n===8?96:n===7?48:29)+'" customHeight="1">'+
     valueCell('A'+n,name,style(517))+valueCell('B'+n,i?null:'当前值',style(i?(n===8||n===7?547:522):517))+
     valueCell('C'+n,examples[i]||null,i?'':style(517))+'</row>'
   }).join('')+'</sheetData><dataValidations count="1"><dataValidation type="list" allowBlank="0" showErrorMessage="1" sqref="B5"><formula1>"5.1,5.2"</formula1></dataValidation></dataValidations></worksheet>'
 }
 async function addSheet(doc,tab,raw,hidden=false){
  let path=doc.paths[tab];
  if(!path){
   path=freePath(doc.zip,'xl/worksheets/sheet','.xml');
   const r=appendRel(doc.rels,'worksheet',path.slice(3));
   doc.rels=r.source;
   doc.book=doc.book.replace('</sheets>','<sheet name="'+tab+'" sheetId="'+(++doc.sheetId)+'"'+(hidden?' state="veryHidden"':'')+' r:id="'+r.id+'"/></sheets>');
   doc.types=override(doc.types,path,'application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml');
   doc.paths[tab]=path
  }
  await doc.zip.put(path,raw)
 }
 // Only images attached to the two actual picture fields count as a portrait.
 // The embedded illustrations in the original workbook are outside these boxes.
 const boxes=[{tab:'起源',col:47,row:11,cols:20,rows:24},{tab:'主要',col:26,row:2,cols:20,rows:18}];
 const inside=(b,x,y)=>x>=b.col&&x<b.col+b.cols&&y>=b.row&&y<b.row+b.rows;
 const anchors=()=>/<(?:\w+:)?(?:oneCellAnchor|twoCellAnchor)\b[^>]*>[\s\S]*?<\/(?:\w+:)?(?:oneCellAnchor|twoCellAnchor)>/g;
 const embed=s=>attrs(s.match(/<(?:\w+:)?blip\b[^>]*>/)?.[0]||'')['r:embed'];
 function portraitAnchor(s,box){
  if(!/<(?:\w+:)?pic\b/.test(s))return false;
  const x=Number(s.match(/<(?:\w+:)?col>(\d+)</)?.[1]),y=Number(s.match(/<(?:\w+:)?row>(\d+)</)?.[1]);
  if(inside(box,x,y))return true;
  // A picture pasted just over the border can begin one row or column early.
  if(x<box.col-1||y<box.row-1)return false;
  const to=s.split(/<(?:\w+:)?to>/)[1];
  const x1=Number(to?.match(/<(?:\w+:)?col>(\d+)</)?.[1]),y1=Number(to?.match(/<(?:\w+:)?row>(\d+)</)?.[1]);
  return inside(box,(x+x1)/2,(y+y1)/2)
 }
 async function drawing(doc,box){
  const sheet=doc.paths[box.tab],rels=await readRels(doc.zip,sheet);
  const tag=doc.raw[box.tab].match(/<drawing\b[^>]*>/)?.[0];
  const path=tag?relationships(rels,sheet).get(attrs(tag)['r:id']):null;
  if(!path||!doc.zip.has(path))return {sheet,rels};
  const raw=await doc.zip.text(path),refs=await readRels(doc.zip,path),media=relationships(refs,path);
  return {sheet,rels,path,raw,refs,media}
 }
 async function inCellPicture(doc,tab,a,body){
  const {zip}=doc;
  let path,id;
  const key=unescapeXml(body).match(/\bDISPIMG\(\s*"([^"]+)"/i)?.[1];
  if(key&&zip.has('xl/cellimages.xml')){
   path='xl/cellimages.xml';
   for(const m of (await zip.text(path)).matchAll(/<(?:\w+:)?pic\b[^>]*>[\s\S]*?<\/(?:\w+:)?pic>/g)){
    if(attrs(m[0].match(/<(?:\w+:)?cNvPr\b[^>]*>/)?.[0]||'').name===key){id=embed(m[0]);break}
   }
  }else if(a.vm&&zip.has('xl/metadata.xml')&&zip.has('xl/richData/richValueRel.xml')&&zip.has('xl/richData/rdrichvalue.xml')){
   // Microsoft 365 "place in cell": vm -> valueMetadata -> rich value -> image rId.
   const meta=await zip.text('xl/metadata.xml');
   const section=meta.match(/<(?:\w+:)?valueMetadata\b[^>]*>([\s\S]*?)<\/(?:\w+:)?valueMetadata>/)?.[1]||'';
   const rec=section.match(/<(?:\w+:)?rc\b[^>]*>/g)?.[Number(a.vm)-1];
   if(!rec)return;
   const vi=Number(attrs(rec).v);
   const ix=meta.match(/<(?:\w+:)?rvb\b[^>]*>/g)?.[vi];
   const rid=ix?Number(attrs(ix).i):vi;
   const record=(await zip.text('xl/richData/rdrichvalue.xml')).match(/<(?:\w+:)?rv\b[^>]*>[\s\S]*?<\/(?:\w+:)?rv>/g)?.[rid];
   const index=Number(record?.match(/<(?:\w+:)?v\b[^>]*>(\d+)</)?.[1]);
   path='xl/richData/richValueRel.xml';
   const link=(await zip.text(path)).match(/<(?:\w+:)?rel\b[^>]*>/g)?.[index];
   if(link)id=attrs(link)['r:id']
  }
  if(id){
   const target=relationships(await readRels(zip,path),path).get(id);
   if(target)return {target,tab,cell:a.r,vm:a.vm,key}
  }
 }
 async function pictures(doc,box){
  const drawingInfo=await drawing(doc,box),v=[];
  for(const anchor of drawingInfo.raw?.match(anchors())||[]){
   if(!portraitAnchor(anchor,box))continue;
   const id=embed(anchor),target=drawingInfo.media.get(id);
   if(target)v.push({target,id,anchor,tab:box.tab})
  }
  v.reverse();
  for(const m of doc.raw[box.tab].matchAll(cellPattern())){
   if(!m[1].includes('vm=')&&!/DISPIMG/i.test(m[2]||''))continue;
   const a=attrs(m[1]),coord=a.r?.match(/^([A-Z]+)(\d+)$/);
   if(!coord||!inside(box,columns(coord[1])-1,Number(coord[2])-1))continue;
   const pic=await inCellPicture(doc,box.tab,a,m[2]||'');
   if(pic)v.push(pic)
  }
  return {drawingInfo,v}
 }
 async function portrait(doc){
  for(const b of boxes){
   const {v}=await pictures(doc,b);
   for(const x of v){
    if(!doc.zip.has(x.target)||!x.target.startsWith('xl/media/'))continue;
    const data=await doc.zip.read(x.target);
    const mime=data[0]===255&&data[1]===216?'jpeg':data[0]===137&&data[1]===80?'png':
     data[0]===71&&data[1]===73?'gif':data[0]===82&&data[1]===73?'webp':data[0]===66&&data[1]===77?'bmp':'';
    if(mime)return new Blob([data],{type:'image/'+mime})
   }
  }
  return null
 }
 function jpegSize(b){
  check(b[0]===255&&b[1]===216,'立绘没有正确保存，请重新上传。');
  for(let i=2;i+9<b.length;){
   if(b[i++]!==255)break;
   while(b[i]===255)i++;
   const marker=b[i++],len=b[i]*256+b[i+1];
   if(marker===218||len<2)break;
   if([192,193,194,195].includes(marker))return [b[i+5]*256+b[i+6],b[i+3]*256+b[i+4]];
   i+=len
  }
  throw Error('无法读取立绘尺寸，请重新上传。')
 }
 function photoXml(raw,id,rid,pixels){
  const b=boxes[0],widths=Array(b.cols).fill(19),heights=Array(b.rows).fill(22.6);
  for(const m of raw.matchAll(/<col\b[^>]*>/g)){
   const a=attrs(m[0]);
   if(!Number(a.width))continue;
   for(let i=0;i<b.cols;i++)if(b.col+1+i>=Number(a.min)&&b.col+1+i<=Number(a.max))widths[i]=Math.floor((Number(a.width)+.07)*7)
  }
  for(const m of raw.matchAll(/<row\b[^>]*>/g)){
   const a=attrs(m[0]),i=Number(a.r)-b.row-1;
   if(i>=0&&i<b.rows&&Number(a.ht))heights[i]=Number(a.ht)*4/3
  }
  const total=v=>v.reduce((a,b)=>a+b,0),w=total(widths),h=total(heights),[iw,ih]=pixels;
  check(iw>0&&ih>0);
  const scale=Math.min((w-8)/iw,(h-8)/ih);
  const emu=v=>Math.round(9525*v);
  function start(axis,base,sizes,gap){
   let k=0;
   while(k<sizes.length-1&&gap>=sizes[k])gap-=sizes[k++];
   return '<xdr:'+axis+'>'+(base+k)+'</xdr:'+axis+'><xdr:'+axis+'Off>'+emu(gap)+'</xdr:'+axis+'Off>'
  }
  const ext=' cx="'+emu(iw*scale)+'" cy="'+emu(ih*scale)+'"';
  return '<xdr:oneCellAnchor xmlns:xdr="'+main.replace('spreadsheetml/2006/main','drawingml/2006/spreadsheetDrawing')+'" xmlns:a="'+ns+'drawingml/2006/main" xmlns:r="'+rel+'"><xdr:from>'+
   start('col',b.col,widths,(w-iw*scale)/2)+start('row',b.row,heights,(h-ih*scale)/2)+'</xdr:from><xdr:ext'+ext+'/>'+
   '<xdr:pic><xdr:nvPicPr><xdr:cNvPr id="'+id+'" name="行旅立绘" descr="角色立绘"/><xdr:cNvPicPr><a:picLocks noChangeAspect="1"/></xdr:cNvPicPr></xdr:nvPicPr>'+
   '<xdr:blipFill><a:blip r:embed="'+rid+'"/><a:stretch><a:fillRect/></a:stretch></xdr:blipFill><xdr:spPr><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></xdr:spPr></xdr:pic>'+
   '<xdr:clientData fLocksWithSheet="0"/></xdr:oneCellAnchor>'
 }

 async function setPortrait(doc,url){
  const {zip}=doc,discard=new Set(),inline=new Set();
  for(const b of boxes){
   const {drawingInfo:d,v}=await pictures(doc,b);
   const t=b.tab;
   if(!v.length&&(!url||b!==boxes[0]))continue;
   for(const x of v){
    if(x.cell){
     doc.raw[t]=doc.raw[t].replace(cellPattern(),(all,h)=>{
      const a=attrs(h);
      return a.r===x.cell?valueCell(a.r,null,a.s?' s="'+xml(a.s)+'"':''):all
     });
     if(x.target.startsWith('xl/media/'))inline.add(x.target)
    }else d.raw=d.raw.replace(x.anchor,'')
   }
   for(const x of v){
    if(!x.id||d.raw.includes('"'+x.id+'"'))continue;
    d.refs=d.refs.replace(/<Relationship\b[^>]*\/>/g,all=>attrs(all).Id===x.id?'':all);
    if(x.target.startsWith('xl/media/'))discard.add(x.target)
   }
   if(url&&b===boxes[0]){
    if(!d.path){
     d.path=freePath(zip,'xl/drawings/drawing','.xml');
     const r=appendRel(d.rels,'drawing','../'+d.path.slice(3));
     await zip.put(relFile(d.sheet),r.source);
     d.refs=blankRels;
     d.raw=header+'<xdr:wsDr xmlns:xdr="'+ns+'drawingml/2006/spreadsheetDrawing"></xdr:wsDr>';
     doc.types=override(doc.types,d.path,'application/vnd.openxmlformats-officedocument.drawing+xml');
     const raw=doc.raw[t],end=raw.indexOf('</sheetData>');
     const tail=raw.slice(end).replace(/<(?:legacyDrawing\b|legacyDrawingHF\b|picture\b|oleObjects\b|controls\b|webPublishItems\b|tableParts\b|extLst\b|\/worksheet>)/,m=>'<drawing xmlns:r="'+rel+'" r:id="'+r.id+'"/>'+m);
     doc.raw[t]=raw.slice(0,end)+tail
    }
    const photo=from64(url.split(',')[1]),size=jpegSize(photo),name=freePath(zip,'xl/media/xinglv','.jpeg');
    await zip.put(name,photo);
    if(!/<Default\b[^>]*Extension="jpeg"/i.test(doc.types))doc.types=override(doc.types,name,'image/jpeg');
    const r=appendRel(d.refs,'image','../'+name.slice(3));
    d.refs=r.source;
    let id=1;
    for(const m of d.raw.matchAll(/<(?:\w+:)?cNvPr\b[^>]*>/g))id=Math.max(id,(Number(attrs(m[0]).id)||0)+1);
    d.raw=d.raw.replace(/<\/(?:\w+:)?wsDr>/,m=>photoXml(doc.raw[t],id,r.id,size)+m)
   }
   if(d.path){await zip.put(d.path,d.raw);await zip.put(relFile(d.path),d.refs)}
   await zip.put(d.sheet,doc.raw[t])
  }
  // Remove the old image bytes as well as the drawing, unless a different
  // worksheet still references them.
  if(discard.size||inline.size){
   for(const f of zip.names().filter(k=>k.endsWith('.rels'))){
    const src=f.replace('_rels/','').slice(0,-5);
    const targets=relationships(await zip.text(f),src);
    for(const target of targets.values()){
     discard.delete(target);
     if(src!=='xl/cellimages.xml'&&src!=='xl/richData/richValueRel.xml')inline.delete(target)
    }
   }
   for(const name of discard){
    zip.remove(name);
    doc.types=doc.types.replace(/<Override\b[^>]*\/>/g,m=>attrs(m).PartName==='/'+name?'':m)
   }
   // Leave a transparent pixel for retired entries in global, index-based
   // picture dictionaries. Removing a dictionary entry would renumber other cells.
   for(const name of inline){
    await zip.put(name,from64('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAAC0lEQVR42mNgAAIAAAUAAarVyFEAAAAASUVORK5CYII='));
    doc.types=doc.types.replace(/<Override\b[^>]*\/>/g,m=>attrs(m).PartName==='/'+name?'':m);
    doc.types=override(doc.types,name,'image/png')
   }
  }
 }
 async function write(doc,card,grid,url=''){
  const {zip}=doc;
  check(!doc.raw[saveName]||doc.raw[saveName].includes(signature)||doc.previous,'已经有同名的「行旅存档」工作表，请先将它改名。');
  if(!doc.raw['行旅']){
   const useStyles=zip.has('xl/styles.xml')&&Number((await zip.text('xl/styles.xml')).match(/<cellXfs\b[^>]*count="(\d+)"/)?.[1])>547;
   doc.raw['行旅']=runningSheet(useStyles)
  }else check(doc.previous||doc.sheets['行旅']?.A1==='跑团状态','已经有同名的「行旅」工作表，请先将它改名。');
  for(const [tab,patch] of Object.entries(grid)){
   if(!doc.raw[tab]||!tabs.includes(tab)||tab===saveName)continue;
   doc.raw[tab]=patchCells(doc.raw[tab],patch);
   await addSheet(doc,tab,doc.raw[tab])
  }
  const safe={...card};
  for(const key of ['workbookId','portraitId','sourcePictureId','artIndex','portrait','workbook'])delete safe[key];
  await addSheet(doc,saveName,snapshot(safe,grid),true);
  // null keeps the original images exactly (including a separate headshot).
  // An empty string removes previously embedded portraits.
  if(url!==null)await setPortrait(doc,url);
  doc.book=doc.book.replace(/<calcPr\b[^>]*>/,m=>m.replace(/\s+(?:calcMode|fullCalcOnLoad|forceFullCalc)="[^"]*"/g,'').replace(/\/?>$/,end=>' calcMode="auto" fullCalcOnLoad="1" forceFullCalc="1"'+end));
  await zip.put(wb,doc.book);
  await zip.put(relFile(wb),doc.rels);
  await zip.put(ct,doc.types);
  return zip.finish()
 }
 return {open,portrait,write}
})();
