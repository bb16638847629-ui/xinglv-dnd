// Only the native client can download and present a package to Android.
let updateState={state:'idle'};
const nativeUpdates=!(typeof appVersion==='string'&&appVersion.includes('preview'))&&typeof window.Travel?.update==='function';
const wantsChecks=()=>{try{return localStorage.getItem('xinglv.updates.daily')==='1'}catch{return false}};
function updateButton(){
 if(!nativeUpdates)return '';
 return btn('updates','<span>行旅 v'+esc(appVersion)+'</span><span id="updateBadge" aria-live="polite">'+esc(updateLabel())+'</span>','releaseLink');
}
function updateLabel(){
 return ({available:'有新版本',ready:'安装新版',loading:'下载中',verifying:'校验中',checking:'检查中'})[updateState.state]||'检查更新';
}
function onUpdate(result){
 updateState=result;
 const badge=$('#updateBadge');
 if(badge)badge.textContent=updateLabel();
 if(sheet.open&&$('#updatePanel'))paintUpdate();
}
function paintUpdate(){
 const s=updateState,version=s.version?'v'+esc(s.version):'';
 if(s.state==='unbound'){
  $('#updatePanel').innerHTML=panel(roll('当前版本','v'+appVersion)+hint(esc(s.message)))+field('GitHub 仓库','updateRepo','','text','placeholder="用户名/xinglv-dnd" maxlength="140"')+buttons(block('updateAction:bind','保存并检查'));
  return;
 }
 const labels={idle:'检查 GitHub 上的最新版本',checking:'正在检查更新…',current:'已是最新版本',available:'发现新版 '+version,loading:'正在下载 '+s.progress+'%',verifying:'正在校验安装包…',ready:'可以安装 '+version,error:'未完成更新'};
 const action={idle:['check','检查更新'],current:['check','再次检查'],error:['check','重试'],available:['download','下载更新 · '+(s.bytes/1048576).toFixed(1)+' MB'],ready:['install','安装更新']};
 const a=action[s.state];
 $('#updatePanel').innerHTML=panel(roll('当前版本','v'+appVersion)+'<h3>'+labels[s.state]+'</h3>'+
 (s.state==='loading'?'<progress max="100" value="'+Number(s.progress)+'"></progress>':'')+
 (s.message?hint(esc(s.message)):'')+(s.notes?'<p class="updateNotes">'+esc(s.notes)+'</p>':''))+
 (a?buttons(block('updateAction:'+a[0],a[1])):'');
}
function openUpdates(){
 show('应用更新','<div id="updatePanel"></div><label class="flex"><input type="checkbox" id="dailyUpdate" '+(wantsChecks()?'checked':'')+'>每天首次打开时检查更新</label>'+hint('仅访问 GitHub 发布文件，不上传角色卡。下载和安装都由你确认。'));
 $('#dailyUpdate').onchange=e=>{try{localStorage.setItem('xinglv.updates.daily',e.target.checked?'1':'0')}catch{e.target.checked=false;notify('无法保存设置')}};
 paintUpdate();
 if(['idle','current','error'].includes(updateState.state))Travel.update('check');
}
function dailyCheck(){
 if(!nativeUpdates||!wantsChecks())return;
 try{
 const today=new Date().toDateString();
 if(localStorage.getItem('xinglv.updates.day')===today)return;
 localStorage.setItem('xinglv.updates.day',today);Travel.update('check');
 }catch{}
}
