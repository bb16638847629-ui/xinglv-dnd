const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const calls=[],storage=new Map(),panel={},box={},badge={};
const Travel={update:key=>calls.push(key)};
const context={
 window:{Travel},Travel,appVersion:'1.1.0',btn:(a,b)=>a+b,
 localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},
 $:key=>({'#updatePanel':panel,'#dailyUpdate':box,'#updateBadge':badge})[key],
 sheet:{open:true},show(){},panel:x=>x,roll:(x,y)=>x+y,buttons:x=>x,block:(a,b)=>a+b,field:()=>'',hint:x=>x,esc:x=>String(x).replaceAll('<','&lt;')
};
const code=fs.readFileSync(__dirname+'/update.js','utf8');
vm.runInNewContext(code,context);
assert.match(context.updateButton(),/updates.*1\.1\.0.*检查更新/);
for(const [host,version] of [[{},'1.1.0'],[{Travel},'1.1.0-preview']]){
 const other={window:host,appVersion:version};
 vm.runInNewContext(code,other);
 assert.equal(other.updateButton(),'');other.dailyCheck();
}
context.dailyCheck();assert.deepEqual(calls,[]);
context.openUpdates();assert.deepEqual(calls,['check']);
for(const [state,label] of Object.entries({current:'已是最新版本',available:'下载更新',loading:'正在下载 50%',ready:'安装更新',error:'重试',unbound:'保存并检查'})){
 context.onUpdate({state,progress:50,version:'0.6.0',bytes:1048576,notes:'<b>test</b>'});
 assert.ok(panel.innerHTML.includes(label),state);
 if(state==='available')assert.equal(badge.textContent,'有新版本');
 if(state==='ready')assert.equal(badge.textContent,'安装新版');
 assert.ok(!panel.innerHTML.includes('<b>'));
}
box.onchange({target:{checked:true}});
context.dailyCheck();context.dailyCheck();assert.deepEqual(calls,['check','check']);
new Function(fs.readFileSync(__dirname+'/../demo/行旅.html','utf8').split('<script>')[1].split('</script>')[0]);
console.log('更新入口、状态切换、按日检查与离线页面语法通过');
