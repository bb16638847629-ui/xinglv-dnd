// Keep large photos and source workbooks out of the small localStorage roster.
// A card holds opaque per-install keys. Never accept these keys from a file.
Object.assign(paths,{
 sheet:'<path d="M14 2H5a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V9zm0 0v7h7M3 11h18M3 16h18M10 11v11"/>',
 'file-json':'<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7zM14 2v6h6M10 11c-2 0 0 3-3 3.5 3 .5 1 3.5 3 3.5m4-7c2 0 0 3 3 3.5-3 .5-1 3.5-3 3.5"/>',
 'refresh-cw':'<path d="M3 11a9 9 0 0 1 15-5l3 3m0-6v6h-6m6 4a9 9 0 0 1-15 5l-3-3m0 6v-6h6"/>'
});
const archiveFiles=(()=>{
 const {encoder,decoder,base64,from64,maxFile,check}=CardZip;
 const fileLimit='文件过大，请先压缩到 32 MB 以内。';
 const storeError='无法保存附件，请检查设备剩余空间。';
 const photos=new Map();
 let database,portraitRequest,job;
 function db(){
  if(!database)database=new Promise((resolve,reject)=>{
   const r=indexedDB.open(key+'.files',1);
   r.onupgradeneeded=()=>r.result.createObjectStore('files');
   r.onerror=()=>reject(Error(storeError));
   r.onsuccess=()=>{r.result.onversionchange=()=>{r.result.close();database=null};resolve(r.result)}
  }).catch(e=>{database=null;throw e});
  return database
 }
 async function transaction(write,fn){
  const d=await db();
  return new Promise((resolve,reject)=>{
   const tx=d.transaction('files',write?'readwrite':'readonly'),store=tx.objectStore('files');
   tx.onabort=tx.onerror=()=>reject(Error(storeError));
   const result=fn(store);
   tx.oncomplete=()=>resolve(result?.result)
  })
 }
 async function store(value,kind){
  const id=kind+'-'+Array.from(crypto.getRandomValues(new Uint32Array(4)),n=>n.toString(16)).join('-');
  await transaction(true,s=>s.add(value,id));
  if(kind==='art')photos.set(id,value);
  return id
 }
 async function boot(){
  const used=new Set(state.cards.flatMap(d=>[d.portraitId,d.workbookId]).filter(Boolean));
  try{
   await transaction(storage,s=>{
    if(storage){
     const cursor=s.openKeyCursor();
     cursor.onsuccess=()=>{
      const cur=cursor.result;
      if(cur){if(!used.has(cur.key))s.delete(cur.key);cur.continue()}
     }
    }
    for(const id of used)if(typeof id==='string'&&id.startsWith('art-')){
     const r=s.get(id);
     r.onsuccess=()=>{if(typeof r.result==='string')photos.set(id,r.result)}
    }
   })
  }catch{}
  render();
  if(!storage)notify('无法本地保存，请及时导出角色卡');
  else if(state.cards.some(d=>d.portraitId&&!photos.has(d.portraitId)))notify('有立绘读取失败，请检查存储空间或重新选图');
  dailyCheck()
 }
 function downloadFile(name,bytes){
  check(bytes.length<=maxFile,fileLimit);
  if(window.Travel){
   const fail='无法保存，请关闭上一个文件窗口后重试。';
   check(Travel.startSave(bytes.length),fail);
   for(let i=0;i<bytes.length;i+=98304)check(Travel.saveChunk(base64(bytes.subarray(i,i+98304))),fail);
   check(Travel.finishSave(name),fail);
   return
  }
  const type=name.endsWith('xlsx')?'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet':'application/json';
  const link=document.createElement('a'),url=URL.createObjectURL(new Blob([bytes],{type}));
  link.href=url;link.download=name;
  document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)
 }
 function safe(d){
  const card={...d};
  for(const k of ['portraitId','workbookId','sourcePictureId','artIndex','portrait','workbook'])delete card[k];
  if(card.portraitPosition)card.portraitPosition=portraitPosition(card.portraitPosition);
  return card
 }
 function verify(d){
  if(d&&typeof d==='object'&&!Array.isArray(d)){
   try{
    const card=ensureFields(safe(d));
    if(valid(card))return card
   }catch{}
  }
  throw Error('角色数据有误，请检查职业等级、属性、生命值和法术位。')
 }
 const title=()=>c.name.replace(/[\\/:*?"<>|\u0000-\u001f]/g,'_').trim()||'角色卡';
 function failure(t,e){
  const text=e?.message||'请检查文件后重试。';
  show(t,hint(esc(text))+buttons(block('close','返回','alt'),block('template','下载 Excel 模板')))
 }
 function progress(title){
  const tag=job={};
  show(title,'<div class="fileProgress" role="progressbar"></div>');
  return tag
 }
 const active=tag=>tag===job&&sheet.open&&!!sheet.querySelector('.fileProgress');
 function backup(kind){
  try{
   const data=typeof kind==='object'?kind:kind==='pack'?packSample:{format:'xinglv-1',character:safe(c),portrait:photos.get(c.portraitId)};
   const name=typeof kind==='object'?'行旅规则包':kind==='pack'?'法术扩展包模板':title();
   check(typeof kind==='object'||!c.portraitId||data.portrait||kind==='pack','没有读到立绘。请重新选图或移除失效的立绘后导出。');
   close();downloadFile(name+'.json',encoder.encode(JSON.stringify(data,null,2)))
  }catch(e){failure('无法导出',e)}
 }
 function template(){
  try{close();downloadFile('DND5.5E人物卡_悲灵v1.1.3_2024.xlsx',from64(cardTemplate))}
  catch(e){failure('无法保存模板',e)}
 }
 async function exportExcel(){
  const tag=progress('正在整理人物卡');
  try{
   const d=c,name=title()+'.xlsx',photo=photos.get(d.portraitId);
   check(!d.portraitId||photo,'没有读到立绘。请重新选图或移除失效的立绘后导出。');
   await new Promise(r=>setTimeout(r,30));
   const bytes=d.workbookId?await transaction(false,s=>s.get(d.workbookId)):from64(cardTemplate);
   check(bytes,'没有找到原 Excel 文件。请先导出 JSON 备份，再导入原表。');
   const doc=await CardExcel.open(bytes);
   if(!active(tag))return;
   const grid=writeCardCells(d,doc.sheets);
   const data=await CardExcel.write(doc,safe(d),grid,d.portraitId&&d.portraitId===d.sourcePictureId?null:photo);
   if(active(tag)){close();downloadFile(name,data)}
  }catch(e){if(active(tag))failure('无法导出 Excel',e)}
 }
 function exportMenu(){
  show('导出「'+c.name+'」',card(
   row('saveExcel','sheet','Excel 人物卡','悲灵 v1.1.3 · 含立绘和跑团状态')+
   row('saveBackup','file-json','行旅 JSON 备份','含立绘和完整角色记录，不含原工作簿'))+
   (c.workbookId?hint('Excel 会保留导入时的其他工作表。分享前请检查其中的个人信息。'):'')+
   (c.version==='2014'?hint('原表按 2024 规则计算。「行旅」页保留本卡的 5.1 版本和当前状态。'):''))
 }
 function review(s){
  const d=s.d,info=[d.race,d.careers.map(q=>jobAlias(q.job)+' '+q.level+' 级').join(' / '),d.version==='2014'?'5.1':'5.2'].filter(Boolean).join(' · ');
  const matches=state.cards.flatMap((a,i)=>a.name===d.name?[i]:[]);
  job=s;
  const choices=matches.length?section('更新同名角色')+card(matches.map(i=>{
   const a=state.cards[i];
   return row('replaceChoice:'+i,'refresh-cw','第 '+(i+1)+' 张 · '+a.name,a.race+' · '+a.level+' 级'+jobAlias(a.job)+' · 生命 '+a.hp+'/'+a.max)
  }).join('')):'';
  show('导入角色卡','<div class="filePreview">'+(s.src?'<img alt="导入的立绘" src="'+esc(s.src)+'">':'')+
   '<div><b>'+esc(d.name)+'</b><p>'+esc(info)+'</p><span>生命 '+d.hp+' / '+d.max+'　物品 '+d.bag.length+' 项</span></div></div>'+
   (s.warnings.length?'<details class="fileWarnings"><summary>有 '+s.warnings.length+' 项需要核对</summary>'+s.warnings.map(t=>hint(esc(t))).join('')+'</details>':'')+
   buttons(block('close','取消','alt'),block('confirmImport',matches.length?'另存为新卡':'加入角色册'))+choices)
 }
 function replace(i){
  const s=job,a=state.cards[i];
  if(!s?.d||a?.name!==s.d.name)return;
  s.target=a;
  show('更新第 '+(i+1)+' 张角色卡？',hint('用文件中的「'+esc(a.name)+'」覆盖本机记录。'+(!s.src&&a.portraitId?'原立绘会保留。':'')+'更新后可撤销。')+
   buttons(block('reviewImport','返回','alt'),block('confirmReplace','确认更新')))
 }
 async function commitFile(replace){
  const s=job;
  if(!s?.d)return;
  const tag=progress('正在保存角色');
  try{
   const d=s.d,old=replace?s.target:null;
   if(s.src)d.portraitId=await store(s.src,'art');
   else if(old?.portraitId){d.portraitId=old.portraitId;d.portraitPosition=old.portraitPosition}
   if(s.bytes){
    d.workbookId=await store(s.bytes,'book');
    if(s.src)d.sourcePictureId=d.portraitId
   }
   else if(old?.workbookId)d.workbookId=old.workbookId;
   if(!active(tag))return;
   const index=old?state.cards.indexOf(old):state.cards.length,was=state.index;
   check(index>=0,'找不到要更新的角色，请重新导入。');
   state.index=index;state.cards[index]=d;save();
   if(!storage){
    if(old)state.cards[index]=old;else state.cards.pop();
    state.index=was;throw Error('设备空间不足，原角色册未修改。请腾出空间后重试。')
   }
   previous=old;c=d;job=null;go(0);
   notify((old?'已更新「':'已导入「')+d.name+'」',!!old)
  }catch(e){if(active(tag))failure('未能导入',e)}
 }
 async function process(input){
  const tag=progress('正在读取角色卡');
  try{
   let d,src,warnings=[],bytes;
   if(input instanceof Uint8Array&&input[0]===80&&input[1]===75){
    bytes=input;
    const doc=await CardExcel.open(bytes);
    let previous=null;
    if(doc.previous)try{previous=verify(doc.previous)}catch{warnings.push('行旅存档无效，仅导入可见表格。');delete doc.sheets.$previous}
    const result=readCardCells(doc.sheets,previous);
    d=verify(result.card);warnings.push(...(result.warnings||[]));
    try{
     const blob=await CardExcel.portrait(doc);
     if(blob)src=await normalizePortrait(blob)
    }catch{warnings.push('未能读取立绘。导入后可以重新上传图片。')}
   }else{
    const raw=typeof input==='string'?input:decoder.decode(input);
    let obj;
    try{obj=JSON.parse(raw.replace(/^\uFEFF/,''),(k,v)=>['__proto__','prototype','constructor'].includes(k)?undefined:v)}
    catch{throw Error('请选择悲灵 2024 模板的 .xlsx，或行旅导出的 .json 文件。')}
    if(obj?.format==='xinglv-rules-1'||obj?.format==='xinglv-pack-1'){
     check(state.cards.length,'请先创建一个角色，再导入扩展包。');
     close();if(obj.format==='xinglv-rules-1')loadRulePack(obj);else importSpells(obj);return
    }
    check(obj?.format==='xinglv-1','这不是行旅的 JSON 角色备份。');
    d=verify(obj.character);
    if(obj.portrait){
     check(typeof obj.portrait==='string'&&/^data:image\/(jpeg|png|webp);base64,/.test(obj.portrait),'备份中的立绘格式不正确。');
     src=await normalizePortrait(new Blob([from64(obj.portrait.split(',')[1])],{type:obj.portrait.slice(5,obj.portrait.indexOf(';'))}))
    }
   }
   if(active(tag))review({d,bytes,src,warnings})
  }catch(e){if(active(tag))failure('无法导入',e)}
 }
 function pickPhoto(){
  return new Promise((resolve,reject)=>{
   portraitRequest?.resolve(null);
   portraitRequest={resolve,reject};
   if(window.Travel)Travel.openPicture();else $('#pictureFile').click()
  })
 }
 function received(type,data,error){
  if(type==='image'){
   const p=portraitRequest;portraitRequest=null;
   if(error)p?.reject(error);else p?.resolve(data);
  }else if(error)failure('无法导入',error);
  else if(data)process(data)
 }
 window.xinglvIncoming=(type,n)=>{
  try{
   check(n!==-2&&n<=maxFile,fileLimit);
   check(n>=0,'无法读取文件，请选择本机中可打开的文件。');
   if(!n){received(type,null);return}
   const value=new Uint8Array(n);
   for(let i=0;i<n;i+=98304){
    const v=from64(Travel.readChunk(i));
    check(v.length===Math.min(98304,n-i),'文件读取中断，请重试。');
    value.set(v,i)
   }
   received(type,type==='image'?new Blob([value]):value)
  }catch(e){received(type,null,e)}
  finally{Travel.clearInput()}
 };
 for(const [id,type] of [['#file','card'],['#pictureFile','image']]){
  const input=$(id);
  input.oncancel=()=>received(type,null);
  input.onchange=async()=>{
   const f=input.files[0];input.value='';
   if(!f){received(type,null);return}
   try{
    check(f.size<=maxFile,fileLimit);
    received(type,type==='image'?f:new Uint8Array(await f.arrayBuffer()))
   }catch(e){received(type,null,e)}
  }
 }
 sheet.addEventListener('close',()=>{if(!sheet.open)job=null});
 function click(a,i){
  switch(a){
  case 'saveExcel':exportExcel();break;
  case 'saveBackup':backup();break;
  case 'confirmImport':commitFile(false);break;
  case 'confirmReplace':commitFile(true);break;
  case 'replaceChoice':replace(i);break;
  case 'reviewImport':if(job?.d)review(job);break;
  default:return false
  }
  return true
 }
 return {boot,click,process,pickPhoto,backup,template,exportMenu,savePhoto:v=>store(v,'art'),photo:id=>photos.get(id)||''}
})();
function requestPortrait(){return archiveFiles.pickPhoto()}
function storePortrait(v){return archiveFiles.savePhoto(v)}
function getPortrait(id){return archiveFiles.photo(id)}
