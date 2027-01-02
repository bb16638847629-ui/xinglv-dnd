// ZIP support for offline XLSX files. Read only bounded parts and reuse compressed
// entries that are not changed. Excel expressions and links are never evaluated.
const CardZip=(()=>{
 const encoder=new TextEncoder(),decoder=new TextDecoder(),maxFile=32*1024*1024;
 const from64=str=>{
  const binary=atob(str),v=new Uint8Array(binary.length);
  for(let i=0;i<v.length;i++)v[i]=binary.charCodeAt(i);
  return v
 };
 function base64(v){
  let s='';
  for(let i=0;i<v.length;i+=24576)s+=btoa(String.fromCharCode(...v.subarray(i,i+24576)));
  return s
 }
 const table=Uint32Array.from({length:256},(_,n)=>{
  for(let i=0;i<8;i++)n=(n>>>1)^((n&1)?0xedb88320:0);
  return n
 });
 function crc32(b){
  let c=-1;
  for(let i=0;i<b.length;i++)c=(c>>>8)^table[(c^b[i])&255];
  return (c^-1)>>>0
 }
 function check(ok,msg='Excel 结构不完整，请用原模板另存为 .xlsx 后重试'){
  if(!ok)throw Error(msg)
 }
 const tooLarge='这份表过大，请压缩图片并把文件控制在 32 MB 以内。';
 async function transform(bytes,size){
  const inflate=size!=null;
  let stream;
  try{
   stream=inflate?new DecompressionStream('deflate-raw'):new CompressionStream('deflate-raw')
  }catch{
   if(!inflate)return null; // A stored ZIP entry is also valid.
   // Node 20 used by the test suite predates native deflate-raw streams.
   if(typeof require==='function'&&typeof process!=='undefined'&&process.versions?.node){
    const raw=require('node:zlib').inflateRawSync(bytes,{maxOutputLength:Math.max(1,size)});
    check(raw.length===size);return new Uint8Array(raw)
   }
   const t=globalThis.Travel;
   check(t?.startInflate,'当前浏览器无法解压工作簿，请更新 Chrome 或系统 WebView。');
   check(t.startInflate(bytes.length,size));
   try{
    for(let i=0;i<bytes.length;i+=98304)check(t.inflateChunk(base64(bytes.subarray(i,i+98304))));
    check(t.finishInflate());
    const out=new Uint8Array(size);
    for(let i=0;i<size;i+=98304)out.set(from64(t.getInflated(i)),i);
    return out
   }finally{t.clearInflate()}
  }
  const rd=new Blob([bytes]).stream().pipeThrough(stream).getReader();
  const out=new Uint8Array(inflate?size:bytes.length);
  let n=0;
  for(;;){
   const {value,done}=await rd.read();
   if(done)break;
   if(value.length+n>out.length){
    await rd.cancel();check(!inflate);return null
   }
   out.set(value,n);n+=value.length
  }
  check(!inflate||n===size);
  return out.subarray(0,n)
 }
 const view=a=>new DataView(a.buffer,a.byteOffset,a.length);
 function open(bytes){
  check(bytes instanceof Uint8Array&&bytes.length>=22);
  check(bytes.length<=maxFile,tooLarge);
  const dv=view(bytes),u16=i=>dv.getUint16(i,true),u32=i=>dv.getUint32(i,true),parts=new Map();
  let end=bytes.length-22;
  while(end>=Math.max(0,bytes.length-65557)&&(u32(end)!==0x06054b50||end+22+u16(end+20)!==bytes.length))end--;
  check(end>=Math.max(0,bytes.length-65557)&&!u16(end+4)&&!u16(end+6)&&u16(end+8)===u16(end+10));
  let pos=u32(end+16),total=0;
  check(u16(end+10)<=2800,tooLarge);
  for(let i=0;i<u16(end+10);i++){
   check(pos+46<=end&&u32(pos)===0x02014b50);
   const method=u16(pos+10),crc=u32(pos+16),len=u32(pos+20),size=u32(pos+24),nl=u16(pos+28),start=u32(pos+42);
   const name=decoder.decode(bytes.subarray(pos+46,pos+46+nl));
   check(!(u16(pos+8)&1)&&[0,8].includes(method),'请使用未加密的 .xlsx 工作簿。');
   check(name&&!parts.has(name)&&!name.startsWith('/')&&!name.split('/').includes('..')&&!/[\\\0]/.test(name)&&nl<=1024);
   check(!/^xl\/(vbaProject|macrosheets|activeX|externalLinks|embeddings|connections\.xml)/i.test(name),'请另存为不包含宏、外部数据与嵌入对象的 .xlsx 表格。');
   total+=size;
   check(total<=112*1024*1024&&size<=maxFile,tooLarge);
   check(start+30<=pos&&u32(start)===0x04034b50&&u16(start+8)===method);
   const off=start+30+u16(start+26)+u16(start+28);
   check(off+len<=pos&&(method||len===size));
   parts.set(name,{name,crc,method,size,data:bytes.subarray(off,off+len)});
   pos+=46+nl+u16(pos+30)+u16(pos+32)
  }
  async function read(name){
   const e=parts.get(name);
   check(e);
   const raw=e.method?await transform(e.data,e.size):e.data;
   check(crc32(raw)===e.crc,'Excel 文件有损坏，请重新保存后导入。');
   return raw
  }
  async function put(name,value){
   const raw=typeof value==='string'?encoder.encode(value):value;
   check(raw.length<=maxFile,tooLarge);
   const packed=raw.length>120&&await transform(raw);
   parts.set(name,{name,method:packed?8:0,crc:crc32(raw),size:raw.length,data:packed||raw})
  }
  function finish(){
   const blocks=[],central=[];let offset=0,cd=0;
   for(const e of parts.values()){
    const name=encoder.encode(e.name),head=new Uint8Array(30+name.length),h=view(head),dir=new Uint8Array(46+name.length),d=view(dir);
    h.setUint32(0,0x04034b50,true);
    for(const [i,n] of [[4,20],[6,0x0800],[8,e.method],[12,0x5821],[26,name.length]])h.setUint16(i,n,true);
    h.setUint32(14,e.crc,true);h.setUint32(18,e.data.length,true);h.setUint32(22,e.size,true);head.set(name,30);
    d.setUint32(0,0x02014b50,true);d.setUint16(4,20,true);dir.set(head.subarray(4,30),6);
    d.setUint32(42,offset,true);dir.set(name,46);
    blocks.push(head,e.data);central.push(dir);offset+=head.length+e.data.length;cd+=dir.length
   }
   check(offset+cd+22<=maxFile,tooLarge);
   const out=new Uint8Array(offset+cd+22),v=view(out);
   let k=0;
   for(const x of blocks.concat(central)){out.set(x,k);k+=x.length}
   v.setUint32(k,0x06054b50,true);v.setUint16(k+8,parts.size,true);v.setUint16(k+10,parts.size,true);
   v.setUint32(k+12,cd,true);v.setUint32(k+16,offset,true);
   return out
  }
  return {has:n=>parts.has(n),remove:n=>parts.delete(n),names:()=>Array.from(parts.keys()),read,put,finish,
   async text(name){const s=decoder.decode(await read(name));check(!/<!DOCTYPE/i.test(s));return s}}
 }
 return {open,from64,base64,encoder,decoder,check,maxFile}
})();
