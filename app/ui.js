const $=s=>document.querySelector(s), page=$('#page'),sheet=$('#sheet'),toast=$('#toast');
const esc=x=>String(x??'').replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]));
const ico=(key,cls='')=>`<svg class="${cls}" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${paths[key]||paths.star}</svg>`;
Object.assign(paths,{
 icosahedron:'<path d="M12 1 22 6.8 22 17.5 12 23 2 17.5 2 6.8Z M2 6.8 12 4.8 22 6.8 17.9 15 12 23 6.1 15 2 6.8M6.1 15 12 4.8 17.9 15ZM12 1V4.8M2 17.5 6.1 15M22 17.5 17.9 15" style="stroke-width:1.3"/>',
 rank:'<path d="M12 1 20 12 12 23 4 12ZM4 12H20M12 1V23M12 1l3 11-3 11-3-11z" style="stroke-width:1.35"/>',
 'arrow-left':'<path d="M20 12H4m7-7-7 7 7 7"/>','award':'<circle cx="12" cy="8.5" r="6"/><path d="m8 13-1 9 5-3 5 3-1-9"/>',
 'sprout':'<path d="M12 22c0-8 7-9 9-12V3c-5 0-10 3-10 11M12 19C11 13 3 17 3 8c5 0 9 3 9 8"/>',
 'git-branch':'<circle cx="6" cy="18" r="3"/><circle cx="18" cy="6" r="3"/><path d="M6 2v13M9 17q9 0 9-8"/>',
 'users-round':'<circle cx="9" cy="8" r="4"/><path d="M1 21a8 8 0 0 1 16 0M16 4a4 4 0 0 1 0 8m2 2q5 1 5 7"/>'
});
const tile=id=>{
 if(id>=800&&id<=815){const n=id-800;return '<div class="tile relic" style="--x:'+(n%4*100/3)+'%;--y:'+(Math.floor(n/4)*100/3)+'%"></div>'}
 if(id>=500)id=data[2024].arms[id]?.pic||13;
 if(id>=64&&id<=99){const n=id-64;return '<div class="tile symbols" style="--x:'+n%6*20+'%;--y:'+Math.floor(n/6)*20+'%"></div>'}
 const n=id%16;
 return `<div class="tile ${id>=48?'sacred':id>=32?'arcana':id>=16?'gear':''}" style="--x:${n%4*100/3}%;--y:${Math.floor(n/4)*100/3}%"></div>`;
};
const btn=(action,label,cls='',aria='',disabled=false)=>`<button type="button" data-act="${action}" class="${cls}" ${aria?'aria-label="'+esc(aria)+'"':''} ${disabled?'disabled':''}>${label}</button>`;
const ib=(a,i,label,cls='')=>btn(a,ico(i),'icon '+cls,label);
const block=(a,t,cls='',disabled=false)=>btn(a,t,'btn '+cls,'',disabled);
const small=(a,i,t,cls='')=>btn(a,ico(i)+t,'small '+cls);
const section=(t,more='')=>`<div class="sect"><h2>${t}</h2>${more}</div>`;
const card=t=>'<div class="card">'+t+'</div>';
const row=(a,i,t,sub='',trail='',arrow=true)=>btn(a,(typeof i==='number'?tile(i):i?ico(i):'')+'<div class="grow"><b>'+esc(t)+'</b>'+(sub?'<div class="sub">'+esc(sub)+'</div>':'')+'</div>'+trail+(arrow?ico('chevron-right','arrow'):''),'entry');
const header=(t,more='')=>'<header><h1>'+t+'</h1>'+more+'</header>';
const panel=t=>'<div class="panel">'+t+'</div>';
const hint=t=>'<p class="hint">'+t+'</p>';
const roll=(t,v)=>'<div class="roll"><span>'+t+'</span><strong>'+v+'</strong></div>';
const buttons=(...arr)=>'<div class="buttonrow">'+arr.join('')+'</div>';
const choice=(act,t,on,disabled=false)=>btn(act,t,'choice'+(on?' selected':''),'',disabled);
const field=(label,id,val='',type='text',attr='')=>`<label>${label}<input id="${id}" name="${id}" type="${type}" value="${esc(val)}" ${attr}></label>`;
const num=(t,id,v,min=0,max=999)=>field(t,id,v,'number',`required min="${min}" max="${max}" inputmode="numeric"`);
const select=(label,id,items,v)=>`<label>${label}<select id="${id}" name="${id}">${items.map(x=>`<option ${String(x)===String(v)?'selected':''}>${esc(x)}</option>`).join('')}</select></label>`;
const val=id=>$('#'+id).value.trim();
const integer=id=>Number(val(id));
const empty=t=>'<div class="empty">'+t+'</div>';
const key=appVersion.includes('preview')?'xinglv.preview.v11':'xinglv.demo.v1',navs=[['icosahedron','总览'],['book-open','法术'],['backpack','背包'],['user-round','角色'],['scroll-text','记录']];
let state={index:0,cards:initialParty()},storage=true;
let pendingBackup='';
try{const saved=localStorage.getItem(key);if(saved){state=JSON.parse(saved);if(state.cards.some(d=>!d.careers)){pendingBackup=saved;localStorage.setItem(key+'.backup050',saved);pendingBackup=''}}}catch{storage=false}
state.cards.forEach(ensureFields);
if(!state.cards[state.index])state.index=0;
let c=state.cards[state.index]||emptyFolioCard(),tab=-1,filter=0,previous=null,timer,draft,editing=false;
function save(){try{if(pendingBackup){localStorage.setItem(key+".backup050",pendingBackup);pendingBackup=""}localStorage.setItem(key,JSON.stringify(state));storage=true}catch{storage=false}}
function notify(t,undo=false){
 clearTimeout(timer);toast.innerHTML=esc(t)+(undo?btn('undo','撤销'):'');toast.style.display='flex';
 timer=setTimeout(()=>toast.style.display='none',4000);
}
function close(){if(typeof endPick==='function')endPick();sheet.close()}
function show(title,body,pic=null){
 toast.style.display='none';sheet.innerHTML='<div class="heading">'+(pic!==null?tile(pic):'')+'<b class="grow">'+esc(title)+'</b>'+ib('close','x','关闭')+'</div>'+body;
 if(!sheet.open)sheet.showModal();sheet.scrollTop=0;
}
function commit(msg,fn,event=''){
 previous=clone(c);fn();modernize(c);const text=typeof msg==='function'?msg():msg;
 c.logs.unshift({time:new Date().toLocaleString('zh-CN',{month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false}),text,event});
 c.logs=c.logs.slice(0,200);save();close();render();notify(storage?text:'无法本地保存，请导出角色卡',true);
}
function go(n){if(n!==tab){view=newView();bagQuery='';profileTab=0};close();tab=n;filter=0;toast.style.display='none';render();page.scrollTop=0}
function slotCard(){
 if(!caps(c).length)return '';
 return '<div class="card trio" style="--n:'+Math.min(3,caps(c).filter(Boolean).length)+'">'+caps(c).map((max,i)=>!max?'':btn('slot:'+i,
 '<div class="center"><b>'+rings[i+1]+'</b><strong>'+c.slots[i]+'<em> / '+max+'</em></strong></div><div class="gems">'+
 Array.from({length:max},(_,j)=>'<span class="gem '+(j<c.slots[i]?'on':'')+'"></span>').join('')+'</div>')).join('')+'</div>';
}
function actionEntry(k){
 const g=guide(c,k),a=g.rows[0],b=g.rows[1];
 const title=g.base<0?g.kind:rings[g.base]+' · '+(k===7||k===3?g.time:g.kind);
 const sub=b?(k===5?'每道 ':'')+b[1]:a[0];
 return row('action:'+k,g.pic??k,g.name,title,'<div class="right"><div class="formula">'+esc(a[1])+'</div><div class="sub">'+esc(sub)+'</div></div>');
}
function home(){
 const list=c.fav.filter(k=>available(c).includes(k)),slots=caps(c).length||pactPool(c).max;
 const status=c.conditions.map(x=>btn(x==='护盾术'?'shieldEnd':x==='专注'?'focusEnd':'status',esc(x==='专注'&&c.focusName?'专注 · '+c.focusName:x==='力竭'?'力竭 '+exhaustion(c)+' 级':x)+(x==='护盾术'||x==='专注'?ico('x'):''),'stateTag')).join('');
 const stat=(a,i,v,t)=>btn(a,'<div class="center">'+ico(i)+'<b>'+v+'</b></div><small>'+t+'</small>');
 return '<div class="playTop">'+passport(c)+'<div class="plateTint"></div><div class="between homeBar">'+small('go:-1','chevron-left','角色册')+'<div class="flex">'+ib('menu','ellipsis-vertical','角色档案')+'</div></div>'+
 '<div class="identity"><div class="grow">'+btn('edit','<span class="shorten">'+esc(c.name)+'</span>'+ico('pencil'),'heroName')+'<div>'+esc(tagLine(c.race,shortSources(c)))+'</div>'+'<div class="heroLine">'+btn('ruleSet',versionLabel(c)+ico('chevron-down'),'yearSwitch','切换本卡规则')+(c.level<20?small('upgrade','arrow-up-right','升级'):'')+'</div></div></div></div>'+
 '<div class="wrap play"><div class="card vital"><div class="between">'+btn('hp:2',ico('heart','heart')+'<strong>'+c.hp+'</strong><span class="total">/ '+hitLimit(c)+'</span>'+(c.temp?'<span class="temp">+'+c.temp+'</span>':''),'hp','调整生命与临时生命')+
 '<div class="flex">'+ib('hp:0','minus','受到伤害','step neg')+ib('hp:1','plus','恢复生命','step')+'</div></div>'+
 btn('hp:2','<div style="width:'+c.hp/hitLimit(c)*100+'%"></div>','track','编辑生命值')+deathLine(c)+
 '<div class="stats combat">'+stat('stat:0','shield',ac(c),'护甲等级')+stat('stat:1','zap',signed(init(c)),'先攻')+stat('stat:2','footprints',raceSpeed(c),'速度（尺）')+stat('dice','dices',c.hd+'/'+c.level,'生命骰')+'</div>'+
 '<div class="undertone">'+btn('skill:12',ico('eye')+'被动察觉 <b>'+(10+skillValue(c,12).total+(c.version==='2014'&&ownsFeat(c,'观察力')?5:0))+'</b>')+btn('inspire',ico('star')+(c.version==='2014'?'激励':'英雄激励')+(c.inspired?' · 有':' · 无'),c.inspired?'lit':'')+'</div></div>'+
 '<div class="conditionLine">'+small('status','plus','状态')+status+'</div>'+
 section(slots?'法术位':'职业能力',small('rest','moon','休息'))+
 (slotCard()+pactCard()||(resources(c).length?resourceList():card(row('go:3','sparkles','职业特性',features(c)[0]?.title||'查看职业能力'))))+
 section('常用动作',small('fav','pencil','编辑'))+card(list.map(actionEntry).join('')||row('fav','plus','添加常用动作'))+'</div>'
}



















function tabs(arr){return '<div class="tabrow">'+arr.map((t,i)=>choice('filter:'+i,t,i===filter)).join('')+'</div>'}






function sheetPage(){
 const main=section('属性检定','<span class="caption">熟练加值 '+signed(prof(c))+'</span>')+
 '<div class="coreStats">'+abilities.map((x,i)=>btn('check:'+i,'<span>'+x+' '+c.stats[i]+'</span><strong>'+signed(mod(c,i))+'</strong><small>豁免 '+signed(mod(c,i)+((c.training.saves||profile(c).saves).includes(i)?prof(c):0)+equipmentBonus(c,'saveBonus')+auraBonus(c))+'</small>','','检定'+x)).join('')+'</div>'+trainingPanel();
 const file=section('职业与规则')+card(row('ruleSet','book-user',versionLabel(c),rulesHint(c))+
 c.careers.map((q,i)=>row('branch:'+i,'swords',jobAlias(q.job)+' '+q.level+' 级',branchLabel(c,q.job,q.path)||'选择子职')).join('')+
 (c.level<20?row('upgrade','arrow-up-right','升级或添加兼职','总等级 '+c.level+' → '+(c.level+1)):'')+row('atlas','book-open','规则库','按书名或简称搜索'))+section('角色档案')+card(row('portrait:'+state.index,'image',getPortrait(c.portraitId)?'查看或更换立绘':'上传角色立绘')+archiveFileRows()+row('pack','book-open','导入法术扩展包'))+deleteCardButton(state.index);
 return header('角色',ib('edit','pencil','编辑角色'))+tabsBar('profileTab',profileTab,['属性与技能','特性与专长','档案与规则'])+'<div class="wrap">'+[main,abilityPanel(),file][profileTab]+'</div>'
}






function logs(){
 const cut=c.logs.findIndex(l=>l.event==='long'),recent=cut<0?c.logs:c.logs.slice(0,cut);
 const count=type=>recent.filter(l=>l.event===type).length;
 const stats=section(cut<0?'当前记录内':'上次长休后')+'<div class="card stats">'+[['武器攻击',count('weapon')],['施放戏法',count('cantrip')],['有环施法',count('spell')]].map(([t,n])=>'<div><b>'+n+'</b><small>'+t+'</small></div>').join('')+'</div>';
 return header('冒险记录',previous?small('undo','undo-2','撤销上一步'):'')+'<div class="wrap">'+stats+section('最近变化')+card(c.logs.map(l=>'<div class="pad"><div class="caption">'+esc(l.time)+'</div><p style="overflow-wrap:anywhere">'+esc(l.text)+'</p></div>').join('')||empty('使用法术、调整生命或消耗物品后<br>这里会记下变化'))+'</div>';
}
function render(){
 $('nav').hidden=tab===-1;
 if(tab===-1){page.innerHTML=roster();return}
 page.innerHTML=[home,magic,bagPage,sheetPage,logs][tab]();
 if(tab===1){const bar=$('.scrollrings'),active=bar?.querySelector('.selected');if(active)bar.scrollLeft=active.offsetLeft-bar.offsetLeft-bar.clientWidth/2+active.offsetWidth/2}
 $('nav').innerHTML=navs.map(([i,t],n)=>btn('go:'+n,'<span>'+ico(i)+'</span>'+t,n===tab?'active':'')).join('');
}
function archiveFileRows(){
 return row('import','upload','导入角色卡','Excel 或行旅 JSON')+row('export','download','导出当前角色','Excel 或行旅 JSON')+row('template','scroll','下载 Excel 模板','悲灵 v1.1.3 · 2024');
}
function menu(){
 show('角色档案',card(state.cards.map((a,i)=>row('switch:'+i,'book-user',a.name,a.level+' 级'+a.job+' · '+a.version+' 版',a===c?ico('check'):'',false)).join(''))+buttons(block('new','创建角色'),block('edit','编辑当前角色','alt'))+section('数据管理')+
 card(archiveFileRows()+(nativeUpdates?row('updates','download','应用更新','行旅 v'+appVersion):''))+buttons(block('reset','新建一份示例角色','alt'))+deleteCardButton(state.index));
}
function action(k,ring,two=false){
 if(spellDef(c,k).level>=0)return castSheet(k);
 const base=-1,free=null;ring=-1;



 const g=guide(c,k,ring===0&&base>0?base:ring,two),left=ring>0?c.slots[ring-1]:free?free.left:1;
 const opt=base>0?section('使用资源')+'<div class="options stretch levels">'+levels.map(i=>choice('ring:'+k+':'+i,i?rings[i]+' · 余 '+c.slots[i-1]:free.name+(free.ritual?'':' · 余 '+free.left),ring===i)).join('')+'</div>':
 arm(c,k)?.two?'<div class="options stretch">'+choice('hands:'+k+':0','单手',!two)+choice('hands:'+k+':1','双手',two)+'</div>':'';
 const label=base<0?'记录攻击':base===0?'记录施放 · 不耗法术位':!left?'当前资源已用完':ring===0?'施放 · '+free.name:'确认施放 · 消耗 1 个'+rings[ring]+'位';
 show(g.name,hint(esc([base<0?g.kind:rings[base]+' · '+spellDef(c,k).school+'系',g.time,g.range].join('　·　')))+(g.description?'<p class="spelltext">'+esc(g.description)+'</p>':'')+opt+shotTools(k)+'<div id="weaponRolls">'+panel(g.rows.map(([x,y])=>roll(esc(x),esc(y))).join('')+(g.source?'<p class="caption">'+g.source+'</p>':''))+'</div>'+hint(esc(g.tip))+spellSource(k)+
 (canon(c,k)?.focus?'<label class="flex"><input id="maintain" type="checkbox" checked>'+(c.conditions.includes('专注')?'结束原专注，改为专注此法术':'施放后标记专注')+'</label>':'')+ (k===19?'<label class="flex"><input id="selfArmor" type="checkbox" checked>对自己施放，标记法师护甲</label>':'')+
 (g.links.length?'<div class="effects"><b>'+ico('sparkles')+' 生效特性</b>'+g.links.map(t=>'<p>'+esc(t)+'</p>').join('')+'</div>':'')+
 (['中毒','倒地','目盲','束缚'].some(s=>c.conditions.includes(s))&&g.rows[0][0].includes('攻击')?panel('当前状态会使攻击检定具有劣势。若无优势抵消，投两次 d20 取较低值。'):'')+
 buttons(block('cast:'+k+':'+ring,label,'',!left))+buttons(small('pin:'+k,'star',c.fav.includes(k)?'从常用动作移除':'加入常用动作'),base>=0?small('spellEdit:'+k,'pencil','编辑法术'):''),g.pic??k);bindShots();
}
function hp(mode=0,n=1){
 const title=['受到伤害','恢复生命','调整生命值'][mode];
 const fields=mode===2?num('当前生命','hpNow',c.hp,0,hitLimit(c))+num('临时生命','temp',c.temp):'<div class="between">'+ib('amount:-1','minus','减一','step neg')+'<div class="grow">'+num('点数','amount',n,1,999)+'</div>'+ib('amount:1','plus','加一','step')+'</div><div class="options stretch">'+[1,5,10,15].map(x=>choice('quick:'+x,x,false)).join('')+'</div>';
 show(title,hint('当前 '+c.hp+' / '+hitLimit(c)+'　·　临时生命 '+c.temp)+'<form data-form="hp:'+mode+'">'+fields+(mode===0&&ownsFeat(c,'咒火火花')&&!c.conditions.some(n=>['失能','昏迷','麻痹','震慑','石化'].includes(n))?num('魔法吸收 · 非魔法填 0，每回合一次减 1d4','absorb',0,0,4):'')+(mode===0&&!c.hp?'<label class="choice"><input type="checkbox" id="criticalHit">重击 · 两次死亡豁免失败</label>':'')+(mode===0&&c.temp?hint('先扣临时生命。'):'')+buttons('<button class="btn">'+title+'</button>')+'</form>');
}
function status(){
 const arr=['法师护甲','护盾术','加速术','虔诚护盾',...(activeCareer(c,'法师')==='剑咏者'||pathIs(c,4999)?['剑歌']:[]),'祝福术','专注',...edition(c).refs.filter(x=>x.group==='状态').map(x=>x.name)];
 show('角色状态','<form data-form="status"><div class="options">'+[...new Set(arr.concat(c.conditions))].map((x,i)=>'<label class="choice"><input type="checkbox" name="cond" value="'+esc(x)+'" '+(c.conditions.includes(x)?'checked':'')+'>'+esc(x)+'</label>').join('')+'</div>'+field('添加自定义状态','custom','','text','maxlength="12"')+'<div id="exhaustChoice" hidden>'+select('力竭等级','exhaustion',[1,2,3,4,5,6],exhaustion(c)||1)+'</div><div id="stateInfo"></div><div class="stickySubmit">'+submitBtn('保存状态')+'</div></form>');
 sheet.querySelector('form').onchange=statusHints;statusHints();
}
function fav(){
 const arr=[...new Set(c.fav.concat(available(c)))].filter(k=>available(c).includes(k));
 show('常用动作','<form data-form="fav">'+card(arr.map(k=>'<label class="entry" style="margin:0">'+tile(spellDef(c,k).pic)+'<b class="grow">'+esc(guide(c,k).name)+'</b><input type="checkbox" name="fav" value="'+k+'" '+(c.fav.includes(k)?'checked':'')+'></label>').join('')||empty('装备武器后可添加到这里'))+buttons('<button class="btn">保存常用动作</button>')+'</form>');
}
function rest(){
 show('休息',panel(roll('生命值',c.hp+' / '+hitLimit(c))+roll('生命骰',c.hd+' / '+c.level))+card(row('short','coffee','短休','消耗生命骰，按实体骰结果恢复生命')+(jobLevel(c,'法师')?row('power:'+resources(c).findIndex(x=>x.id==='arcane'),'sparkles','奥术回想','短休后选择要恢复的法术位'):'')+row('long','moon-star','长休','恢复全部生命与法术位，恢复'+(c.version==='2014'?'至多 '+Math.max(1,Math.floor(c.level/2))+' 枚':'全部')+'生命骰')));
}




function slot(i){
 const max=caps(c)[i];show(rings[i+1]+'法术位',hint('调整剩余数量')+'<div class="options stretch">'+Array.from({length:max+1},(_,j)=>choice('setslot:'+i+':'+j,j,c.slots[i]===j)).join('')+'</div>');
}
