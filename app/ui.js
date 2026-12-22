const $=s=>document.querySelector(s), page=$('#page'),sheet=$('#sheet'),toast=$('#toast');
const esc=x=>String(x??'').replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]));
const ico=(key,cls='')=>`<svg class="${cls}" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${paths[key]||paths.star}</svg>`;
const tile=id=>{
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
const key='xinglv.demo.v1',navs=[['layout-grid','总览'],['book-open','法术'],['backpack','背包'],['user-round','属性特性'],['scroll-text','记录']];
let state={index:0,cards:initialParty()},storage=true;
try{const saved=localStorage.getItem(key);if(saved)state=JSON.parse(saved)}catch{storage=false}
state.cards.forEach(ensureFields);
let c=state.cards[state.index],tab=-1,filter=0,previous=null,timer,draft,editing=false;
function save(){try{localStorage.setItem(key,JSON.stringify(state));storage=true}catch{storage=false}}
function notify(t,undo=false){
 clearTimeout(timer);toast.innerHTML=esc(t)+(undo?btn('undo','撤销'):'');toast.style.display='flex';
 timer=setTimeout(()=>toast.style.display='none',4000);
}
function close(){sheet.close()}
function show(title,body,pic=null){
 toast.style.display='none';sheet.innerHTML='<div class="heading">'+(pic!==null?tile(pic):'')+'<b class="grow">'+esc(title)+'</b>'+ib('close','x','关闭')+'</div>'+body;
 if(!sheet.open)sheet.showModal();sheet.scrollTop=0;
}
function commit(msg,fn,event=''){
 previous=clone(c);fn();const text=typeof msg==='function'?msg():msg;
 c.logs.unshift({time:new Date().toLocaleString('zh-CN',{month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false}),text,event});
 c.logs=c.logs.slice(0,200);save();close();render();notify(storage?text:'无法本地保存，请导出角色卡',true);
}
function go(n){if(n!==tab)view=newView();close();tab=n;filter=0;toast.style.display='none';render();page.scrollTop=0}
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
 const list=c.fav.filter(k=>available(c).includes(k));
 const status=c.conditions.slice(0,2).map(x=>btn('status',ico(x==='法师护甲'?'shield-check':'activity')+esc(x==='专注'&&c.focusName?'专注 · '+c.focusName.slice(0,6):x),'badge')).join('');
 const stat=(a,i,v,t)=>btn(a,'<div class="center">'+ico(i)+'<b>'+v+'</b></div><small>'+t+'</small>');
 return `<div class="hero ${portrait(c)}"><div class="between heroHead">${small("go:-1","chevron-left","我的角色")}${c.level<20?small("upgrade","arrow-up-right","升级","promote"):""}</div>
 
 ${btn('menu','<span>'+esc(c.name)+'</span>'+ico('chevron-down'),'name')}
 <div class="meta"><b>Lv. ${c.level}</b>${c.job}<i></i>${esc(c.race)}</div>
 <div class="chips">${status}${btn('status',ico('plus')+(c.conditions.length>2?c.conditions.length-2:'状态'),'badge')}</div>
 </div><div class="wrap"><div class="card vital">
 <div class="between">${btn('hp:2',ico('heart','heart')+'<b>生命值</b><strong>'+c.hp+'</strong><span class="total">/ '+c.max+'</span>'+(c.temp?'<span class="temp">+'+c.temp+'</span>':''),'hp','调整生命与临时生命')}
 ${ib('hp:0','minus','受到伤害','step neg')}${ib('hp:1','plus','恢复生命','step')}</div>
 ${btn('hp:2','<div style="width:'+c.hp/c.max*100+'%"></div>','track','编辑生命值')}
 <div class="stats combat">${stat('stat:0','shield',ac(c),'护甲等级')}${stat('stat:1','zap',signed(init(c)),'先攻')}${stat('stat:2','footprints',c.speed,'速度（尺）')}${stat('dice','dices',c.hd+'/'+c.level,'生命骰 d'+profile(c).die)}</div></div>
 ${section(caps(c).length?'法术位':'职业能力',small('rest','moon','休息','rest'))}
  ${slotCard()||(resources(c).length?resourceList():card(row("go:3","sparkles","职业特性",features(c)[0]?.title||"查看职业能力")))}
 ${section('常用动作',small('fav','pencil','编辑'))}
 ${card(list.map(actionEntry).join('')||row('fav','plus','添加常用动作'))}
 </div>`;
}
function tabs(arr){return '<div class="tabrow">'+arr.map((t,i)=>choice('filter:'+i,t,i===filter)).join('')+'</div>'}
function bagPage(){
 const groups=['全部','已装备','武器','消耗品','其他'];
 return header('背包',ib('item:-1','plus','添加物品'))+'<div class="wrap">'+tabs(groups)+card(c.bag.map((i,k)=>{
 if(filter===1&&!i.equipped||filter===2&&i.type!=='武器'||filter===3&&i.type!=='消耗品'||filter===4&&['武器','消耗品'].includes(i.type))return '';
 return row('item:'+k,i.pic,i.name,i.type+(i.equipped?' · 已装备':'')+(i.bonus?' · 强化 +'+i.bonus:''),'<b>× '+i.count+'</b>');}).join('')||empty('这个分类还没有物品'))+buttons(block('refs:1','装备图鉴','alt'),block('item:-1',ico('plus')+'添加物品','alt'))+'</div>';
}
function sheetPage(){
 return header('角色属性',ib('edit','pencil','编辑角色'))+'<div class="wrap">'+card(row('menu','book-user',c.name,c.race+' · '+c.level+' 级'+c.job+(hasPath(c)?' · '+pathsByClass[c.job]:'')+' · '+c.version+' 版'))+
 (c.level<20?buttons(block('upgrade',ico('arrow-up-right')+'角色升级 · Lv. '+c.level+' → '+(c.level+1),'alt')):'')+section('属性检定','<span class="caption">熟练加值 '+signed(prof(c))+'</span>')+
 '<div class="grid three" style="gap:9px">'+abilities.map((x,i)=>btn('check:'+i,'<div class="caption">'+x+' '+c.stats[i]+'</div><h2>'+signed(mod(c,i))+'</h2>','card pad','检定'+x)).join('')+'</div>'+
 abilityPanel()+referenceBlock()+
 section('角色档案')+card(row('new','file-plus','创建角色')+row('import','upload','导入角色卡')+row('pack','book-open','导入法术扩展包')+row('export','download','导出当前角色')+row('template','scroll','下载模板'))+'</div>';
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
 if(tab===1){const bar=$('.scrollrings'),active=bar.querySelector('.selected');if(active)bar.scrollLeft=active.offsetLeft-bar.offsetLeft-bar.clientWidth/2+active.offsetWidth/2}
 $('nav').innerHTML=navs.map(([i,t],n)=>btn('go:'+n,'<span>'+ico(i)+'</span>'+t,n===tab?'active':'')).join('');
}
function menu(){
 show('角色档案',card(state.cards.map((a,i)=>row('switch:'+i,'book-user',a.name,a.level+' 级'+a.job+' · '+a.version+' 版',a===c?ico('check'):'',false)).join(''))+buttons(block('new','创建角色'),block('edit','编辑当前角色','alt'))+section('数据管理')+
 card(row('import','upload','导入角色卡','以新角色保存')+row('export','download','导出当前角色')+row('template','scroll','下载 JSON 模板')+(nativeUpdates?row('updates','download','应用更新','行旅 v'+appVersion):''))+buttons(block('reset','新建一份示例角色','alt')));
}
function action(k,ring,two=false){
 const base=spellDef(c,k).level,free=freeCast(c,k);
 const levels=caps(c).map((_,i)=>i+1).filter(i=>i>=base&&(base>0)&&caps(c)[i-1]>0);
 if(free)levels.unshift(0);
 if(ring==null)ring=base>0?(levels.find(i=>i?c.slots[i-1]:free.left)??levels[0]):base;
 const g=guide(c,k,ring===0&&base>0?base:ring,two),left=ring>0?c.slots[ring-1]:free?free.left:1;
 const opt=base>0?section('使用资源')+'<div class="options stretch levels">'+levels.map(i=>choice('ring:'+k+':'+i,i?rings[i]+' · 余 '+c.slots[i-1]:free.name+(free.ritual?'':' · 余 '+free.left),ring===i)).join('')+'</div>':
 arm(c,k)?.two?'<div class="options stretch">'+choice('hands:'+k+':0','单手',!two)+choice('hands:'+k+':1','双手',two)+'</div>':'';
 const label=base<0?'记录攻击':base===0?'记录施放 · 不耗法术位':!left?'当前资源已用完':ring===0?'施放 · '+free.name:'确认施放 · 消耗 1 个'+rings[ring]+'位';
 show(g.name,hint(esc([base<0?g.kind:rings[base]+' · '+spellDef(c,k).school+'系',g.time,g.range].join('　·　')))+(g.description?'<p class="spelltext">'+esc(g.description)+'</p>':'')+opt+panel(g.rows.map(([x,y])=>roll(esc(x),esc(y))).join('')+(g.source?'<p class="caption">'+g.source+'</p>':''))+hint(esc(g.tip))+spellSource(k)+
 (canon(c,k)?.focus?'<label class="flex"><input id="maintain" type="checkbox" checked>'+(c.conditions.includes('专注')?'结束原专注，改为专注此法术':'施放后标记专注')+'</label>':'')+ (k===19?'<label class="flex"><input id="selfArmor" type="checkbox" checked>对自己施放，标记法师护甲</label>':'')+
 (g.links.length?'<div class="effects"><b>'+ico('sparkles')+' 生效特性</b>'+g.links.map(t=>'<p>'+esc(t)+'</p>').join('')+'</div>':'')+
 (['中毒','倒地','目盲','束缚'].some(s=>c.conditions.includes(s))&&g.rows[0][0].includes('攻击')?panel('当前状态会使攻击检定具有劣势。若无优势抵消，投两次 d20 取较低值。'):'')+
 buttons(block('cast:'+k+':'+ring,label,'',!left))+buttons(small('pin:'+k,'star',c.fav.includes(k)?'从常用动作移除':'加入常用动作'),base>=0?small('spellEdit:'+k,'pencil','编辑法术'):''),g.pic??k);
}
function hp(mode=0,n=1){
 const title=['受到伤害','恢复生命','调整生命值'][mode];
 const fields=mode===2?num('当前生命','hpNow',c.hp,0,c.max)+num('临时生命','temp',c.temp):'<div class="between">'+ib('amount:-1','minus','减一','step neg')+'<div class="grow">'+num('点数','amount',n,1,999)+'</div>'+ib('amount:1','plus','加一','step')+'</div><div class="options stretch">'+[1,5,10,15].map(x=>choice('quick:'+x,x,false)).join('')+'</div>';
 show(title,hint('当前 '+c.hp+' / '+c.max+'　·　临时生命 '+c.temp)+'<form data-form="hp:'+mode+'">'+fields+(mode===0&&c.temp?hint('先扣临时生命。'):'')+buttons('<button class="btn">'+title+'</button>')+'</form>');
}
function status(){
 const arr=['法师护甲','祝福术','专注',...edition(c).refs.filter(x=>x.group==='状态').map(x=>x.name)];
 show('角色状态','<form data-form="status"><div class="options">'+[...new Set(arr.concat(c.conditions))].map((x,i)=>'<label class="choice"><input type="checkbox" name="cond" value="'+esc(x)+'" '+(c.conditions.includes(x)?'checked':'')+'>'+esc(x)+'</label>').join('')+'</div>'+field('添加自定义状态','custom','','text','maxlength="12"')+hint('法师护甲按 13 + 敏捷调整值计算，仅适用于未穿甲时。祝福术会给攻击与豁免加 1d4。')+buttons('<button class="btn">保存状态</button>')+'</form>');
}
function fav(){
 const arr=[...new Set(c.fav.concat(available(c)))].filter(k=>available(c).includes(k));
 show('常用动作','<form data-form="fav">'+card(arr.map(k=>'<label class="entry" style="margin:0">'+tile(spellDef(c,k).pic)+'<b class="grow">'+esc(guide(c,k).name)+'</b><input type="checkbox" name="fav" value="'+k+'" '+(c.fav.includes(k)?'checked':'')+'></label>').join('')||empty('装备武器后可添加到这里'))+buttons('<button class="btn">保存常用动作</button>')+'</form>');
}
function rest(){
 show('休息',panel(roll('生命值',c.hp+' / '+c.max)+roll('生命骰 d'+profile(c).die,c.hd+' / '+c.level))+card(row('short','coffee','短休','消耗生命骰，按实体骰结果恢复生命')+(c.job==='法师'?row('power:0','sparkles','奥术回想','短休后选择要恢复的法术位'):'')+row('long','moon-star','长休','恢复全部生命与法术位，恢复'+(c.version==='2014'?'至多 '+Math.max(1,Math.floor(c.level/2))+' 枚':'全部')+'生命骰')));
}
function short(){
 const m=mod(c,2);
 show('短休',hint((pact(c)?'恢复全部契约法术位。':'')+'剩余 '+c.hd+' 枚生命骰。每枚投 1d'+profile(c).die+' '+signed(m)+'，每次至少恢复 0 点。')+(c.hd?'<form data-form="short">'+num('使用生命骰数量','used',1,1,c.hd)+num('实际恢复总点数（含调整值）','heal','')+buttons('<button class="btn">完成短休</button>')+'</form>':panel('没有可用生命骰。'))+buttons(block('noDice','不消耗生命骰','alt')));
}
function slot(i){
 const max=caps(c)[i];show(rings[i+1]+'法术位',hint('调整剩余数量')+'<div class="options stretch">'+Array.from({length:max+1},(_,j)=>choice('setslot:'+i+':'+j,j,c.slots[i]===j)).join('')+'</div>');
}
