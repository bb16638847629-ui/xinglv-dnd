// Only user-supplied pictures are shown. These icons are controls, not avatars.
Object.assign(paths,{
 image:'<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="9" cy="9" r="1.8"/><path d="M4 19l5-5 3 3 5-6 4 5"/>',
 'image-plus':'<path d="M21 12v6a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3h6M18 2v7M14.5 5.5h7M4 19l5-5 3 3 5-6 4 5"/><circle cx="8.5" cy="8.5" r="1.7"/>'
});

// Keep the whole picture for viewing, future reframing and workbook export.
async function normalizePortrait(blob){
 if(!blob?.size||/svg/i.test(blob.type))throw new Error('请选择照片或 PNG、JPEG 等图片');
 const url=URL.createObjectURL(blob),img=new Image(),canvas=document.createElement('canvas');
 try{
  await new Promise((resolve,reject)=>{
   img.onload=resolve;
   img.onerror=()=>reject(new Error('图片无法读取，请换一张 PNG 或 JPEG 图片'));
   img.src=url;
  });
  const w=img.naturalWidth,h=img.naturalHeight;
  if(!w||!h)throw new Error('无法识别图片尺寸');
  const scale=Math.min(1,1800/Math.max(w,h));
  canvas.width=Math.max(1,Math.round(w*scale));
  canvas.height=Math.max(1,Math.round(h*scale));
  const ctx=canvas.getContext('2d',{alpha:false});
  if(!ctx)throw new Error('无法处理图片，请尝试尺寸较小的图片');
  ctx.imageSmoothingEnabled=true;
  ctx.imageSmoothingQuality='high';
  ctx.fillStyle='#16171a';
  ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.drawImage(img,0,0,canvas.width,canvas.height);
  const jpeg=canvas.toDataURL('image/jpeg',.91);
  if(!jpeg.startsWith('data:image/jpeg;base64,'))throw new Error('无法转换图片，请尝试尺寸较小的图片');
  return jpeg;
 }finally{
  URL.revokeObjectURL(url);
  canvas.width=canvas.height=0;
 }
}

function portraitPercent(n){return Number.isFinite(n)?Math.max(0,Math.min(100,n)):50}
function portraitPosition(pos){
 return {x:portraitPercent(pos?.x),y:portraitPercent(pos?.y),fit:pos?.fit==='cover'?'cover':'contain'};
}
function portraitImage(src,position){
 const {x,y,fit}=portraitPosition(position);
 return '<img draggable="false" alt="" src="'+esc(src)+'" style="object-fit:'+fit+';object-position:'+(fit==='cover'?x+'% '+y+'%':'center')+'">';
}
function portraitButton(d,action,cls){
 const src=getPortrait(d.portraitId);
 return btn(action,src?portraitImage(src,d.portraitPosition):ico('image-plus')+'<span>上传立绘</span>',
  'userPicture '+cls+(src?'':' noPicture'),(src?'查看立绘 · ':'上传立绘 · ')+d.name);
}
function draftPortraitButton(d){
 const src=getPortrait(d.portraitId);
 const content=src?'<span class="draftPicture">'+portraitImage(src,d.portraitPosition)+'</span><div class="grow">角色立绘<small>查看、调整或更换</small></div>':
  ico('image-plus')+'<div class="grow">上传角色立绘</div>';
 return btn('draftPortrait',content+ico('chevron-right','arrow'),'draftPictureRow');
}
function deleteCardButton(i,compact=false){
 const d=state.cards[i];
 return d?btn('deleteCard:'+i,ico('trash-2')+(compact?'删除':'删除角色'),'deleteCard'+(compact?' compact':''),'删除角色 · '+d.name):'';
}

// A second dialog keeps the underlying character form and its unsaved inputs intact.
let portraitSession=null,deletedCard=null;
function portraitPanel(s,title,body,back=closePortraitPanel){
 if(portraitSession!==s)return;
 let el=$('#portraitPanel');
 if(!el){
  el=document.createElement('dialog');
  el.id='portraitPanel';
  el.setAttribute('aria-labelledby','portraitTitle');
  el.oncancel=e=>{e.preventDefault();portraitBack()};
  el.onclick=e=>{
   if(e.target!==el)return;
   const box=el.getBoundingClientRect();
   if(e.clientY<box.top||e.clientY>box.bottom||e.clientX<box.left||e.clientX>box.right)portraitBack();
  };
  document.body.appendChild(el);
 }
 s.back=back;
 el.innerHTML='<div class="heading"><b class="grow" id="portraitTitle">'+esc(title)+'</b>'+ib('portraitBack','x','关闭')+'</div>'+body;
 if(!el.open)el.showModal();
 el.scrollTop=0;
}
function closePortraitPanel(){
 portraitSession=null;
 const el=$('#portraitPanel');
 if(el){el.close();el.innerHTML=''}
}
function portraitBack(){
 if(!portraitSession)return false;
 portraitSession.back();
 return true;
}
function portraitView(s){
 s.request=s.next=s.refresh=null;
 const src=getPortrait(s.d.portraitId);
 if(!src){closePortraitPanel();return}
 portraitPanel(s,(s.d.name||'角色')+' · 立绘','<div class="pictureFull">'+portraitImage(src)+'</div>'+
  buttons(block('portraitAdjust','调整取景','alt'),block('portraitReplace',ico('upload')+'更换立绘'))+
  btn('portraitRemove',ico('trash-2')+'移除立绘','deleteCard'));
}
function portraitError(s,msg){
 portraitPanel(s,'立绘未保存',hint(esc(msg||'请检查设备剩余空间后重试'))+buttons(block('portraitBack','返回')),()=>portraitView(s));
}
async function choosePortrait(s){
 portraitPanel(s,'上传立绘',hint('正在读取图片…'),()=>portraitView(s));
 const request=s.request={};
 const active=()=>s===portraitSession&&request===s.request;
 try{
  const file=await requestPortrait();
  if(!active())return;
  if(!file){portraitView(s);return}
  const src=await normalizePortrait(file);
  if(active())portraitAdjust(s,src);
 }catch(error){if(active())portraitError(s,error.message)}
}
function portraitAdjust(s,src){
 s.request=null;
 s.next=src;
 const pos=s.position=portraitPosition(src?null:s.d.portraitPosition);
 portraitPanel(s,'调整立绘','<div id="pictureCrop" tabindex="0" aria-label="铺满时可拖动立绘或用方向键调整位置">'+
  portraitImage(src||getPortrait(s.d.portraitId),pos)+'</div>'+
  '<div class="pictureFit">'+btn('pictureContain','完整显示')+btn('pictureCover','铺满画框')+'</div>'+
  '<div id="pictureNote" class="hint center"></div>'+buttons(block('portraitBack','取消','alt'),block('portraitSave','使用立绘')),()=>portraitView(s));
 const frame=$('#pictureCrop'),img=frame.querySelector('img');
 s.refresh=()=>{
  img.style.objectFit=pos.fit;
  img.style.objectPosition=pos.fit==='cover'?pos.x+'% '+pos.y+'%':'center';
  frame.classList.toggle('canDrag',pos.fit==='cover');
  for(const [a,fit] of [['pictureContain','contain'],['pictureCover','cover']]){
   $('#portraitPanel [data-act="'+a+'"]').setAttribute('aria-pressed',String(pos.fit===fit));
  }
  $('#pictureNote').textContent=pos.fit==='cover'?'拖动图片调整取景，原图保留':'保持比例，显示整张图片';
 };
 s.refresh();
 let drag;
 frame.onpointerdown=e=>{
  if(!e.isPrimary||pos.fit!=='cover'||!img.naturalWidth)return;
  const w=frame.clientWidth,h=frame.clientHeight,scale=Math.max(w/img.naturalWidth,h/img.naturalHeight);
  drag={id:e.pointerId,left:e.clientX,top:e.clientY,x:pos.x,y:pos.y,dx:img.naturalWidth*scale-w,dy:img.naturalHeight*scale-h};
  frame.setPointerCapture(e.pointerId);
 };
 frame.onpointermove=e=>{
  if(!drag||drag.id!==e.pointerId)return;
  if(drag.dx>1)pos.x=portraitPercent(drag.x-(e.clientX-drag.left)*100/drag.dx);
  if(drag.dy>1)pos.y=portraitPercent(drag.y-(e.clientY-drag.top)*100/drag.dy);
  img.style.objectPosition=pos.x+'% '+pos.y+'%';
 };
 frame.onlostpointercapture=()=>{drag=null};
 frame.onkeydown=e=>{
  if(pos.fit!=='cover'||!e.key.startsWith('Arrow'))return;
  e.preventDefault();
  const axis=/Up|Down/.test(e.key)?'y':'x';
  pos[axis]=portraitPercent(pos[axis]+(/Down|Right/.test(e.key)?5:-5));
  s.refresh();
 };
}
async function applyPortrait(s,remove=false){
 if(s.busy)return;
 s.busy=true;
 try{
  const d=s.d,old={portraitId:d.portraitId,portraitPosition:d.portraitPosition};
  let id=old.portraitId;
  if(!remove&&s.next){
   portraitPanel(s,'上传立绘',hint('正在保存…'));
   id=await storePortrait(s.next);
   if(!id)throw new Error('无法保存立绘，请检查设备剩余空间');
  }
  if(portraitSession!==s)return;
  if(s.edit?d!==draft||!sheet.open||!$('#draftPortrait'):!state.cards.includes(d)){closePortraitPanel();return}
  d.portraitId=remove?undefined:id;
  d.portraitPosition=remove?undefined:s.position;
  if(s.edit){
   $('#draftPortrait').innerHTML=draftPortraitButton(d);
   closePortraitPanel();
   return;
  }
  save();
  if(!storage){Object.assign(d,old);portraitError(s,'设备空间不足，原立绘已保留');return}
  previous=null;
  closePortraitPanel();
  render();
  notify(remove?'已移除立绘':'已更新立绘');
 }catch(error){if(portraitSession===s)portraitError(s,error.message)}
 finally{s.busy=false}
}
function confirmCardDeletion(s){
 const d=s.d;
 portraitPanel(s,'删除角色？','<div class="deleteSummary"><b>'+esc(d.name)+'</b><span>'+
  esc(tagLine(d.race,shortSources(d),d.version==='2014'?'5.1':'5.2'))+'</span></div>'+
  hint('这张角色卡及其立绘、背包和记录将从本机移除。已导出的文件会保留。')+
  buttons(block('portraitBack','取消','alt'),block('deleteCardConfirmed','确认删除','danger')));
}
function removeCharacter(s){
 const i=state.cards.indexOf(s.d),was=state.index;
 if(i<0){closePortraitPanel();return}
 state.cards.splice(i,1);
 state.index=was>i?was-1:Math.max(0,Math.min(was,state.cards.length-1));
 save();
 if(!storage){
  state.cards.splice(i,0,s.d);state.index=was;
  portraitPanel(s,'删除失败',hint('无法保存角色册，角色已保留。')+buttons(block('portraitBack','返回')));
  return;
 }
 c=state.cards[state.index]||emptyFolioCard();
 previous=null;
 draft=null;
 closePortraitPanel();
 go(-1);
 const undo=deletedCard={d:s.d,index:i,current:was===i};
 notify('已删除「'+s.d.name+'」');
 clearTimeout(timer);
 toast.insertAdjacentHTML('beforeend',btn('restoreCard','撤销'));
 timer=setTimeout(()=>{toast.style.display='none'},8000);
 setTimeout(()=>{if(deletedCard===undo)deletedCard=null},8000);
}
function restoreCharacter(){
 if(!deletedCard)return;
 const {d,index,current}=deletedCard,was=state.index;
 state.cards.splice(index,0,d);
 state.index=current?index:state.cards.indexOf(c);
 save();
 if(!storage){
  state.cards.splice(index,1);state.index=was;
  toast.firstChild.textContent='无法保存，请重试';
  return;
 }
 c=state.cards[state.index];
 deletedCard=null;
 render();
 notify('已恢复「'+d.name+'」');
}
function portraitClick(a,i){
 if(a==='restoreCard'){restoreCharacter();return true}
 if(a==='deleteCard'||a==='portrait'||a==='draftPortrait'){
  const edit=a==='draftPortrait',d=edit?draft:state.cards[i];
  if(!d)return true;
  const s=portraitSession={d,edit};
  if(a==='deleteCard')confirmCardDeletion(s);
  else if(getPortrait(d.portraitId))portraitView(s);
  else choosePortrait(s);
  return true;
 }
 const s=portraitSession;
 if(!s)return false;
 switch(a){
 case 'portraitBack':portraitBack();break;
 case 'portraitReplace':choosePortrait(s);break;
 case 'portraitAdjust':portraitAdjust(s);break;
 case 'pictureContain':case 'pictureCover':s.position.fit=a==='pictureCover'?'cover':'contain';s.refresh();break;
 case 'portraitSave':applyPortrait(s);break;
 case 'portraitRemove':
  portraitPanel(s,'移除立绘？',hint('角色卡会保留，立绘将不再显示。')+
   buttons(block('portraitBack','取消','alt'),block('pictureRemoveConfirmed','确认移除','danger')),()=>portraitView(s));break;
 case 'pictureRemoveConfirmed':applyPortrait(s,true);break;
 case 'deleteCardConfirmed':removeCharacter(s);break;
 default:return false;
 }
 return true;
}
