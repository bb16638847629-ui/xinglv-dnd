// 高频操作都从人物卡进入，规则书独立浏览。
let bagQuery='',profileTab=0;
function armorSheet(){
 const x=defense(c),modes=[['auto','自动 · 取适用的最高基础值'],...x.options.map(o=>[o.key,o.title+' · '+o.n]),['manual','手动基础 AC']];
 const selected=modes.find(m=>m[0]===(c.guard||'manual'))||modes[0];
 show('护甲等级',formBox('armor','<div id="acPreview"></div>'+
 select('基础 AC 算法','guardMode',modes.map(m=>m[1]),selected[1])+'<div class="grid">'+num('手动基础','guardManual',c.ac,1,50)+num('额外调整','guardOffset',c.acOffset||0,-30,30)+'</div>'+
 '<div class="choicesCard">'+row('gearFromAC','shield','护甲与盾牌',tagLine(worn(c,'armor')?.name||'未穿甲',worn(c,'shield')?.name||'未持盾'))+
 row('status','activity','法术与临时效果',c.conditions.filter(z=>['法师护甲','护盾术','虔诚护盾','加速术'].includes(z)).join('、')||'未启用')+'</div>','保存护甲设置'));
 function preview(){
 const mode=modes[$('#guardMode').selectedIndex][0],manual=mode==='manual';$('#guardManual').disabled=!manual;
 const d={...c,guard:mode,ac:integer('guardManual'),acOffset:integer('guardOffset')},x=defense(d);
 $('#acPreview').innerHTML='<div class="acTotal">'+ico('shield-check')+'<strong>'+x.total+'</strong><div class="grow"><b>'+esc(x.base.title)+'</b><div class="sub">'+esc(x.base.terms)+'</div></div></div>'+
 panel(roll('基础 AC',x.base.n)+x.plus.map(v=>roll(esc(v.name),signed(v.n))).join('')+
 (x.stealth?hint('穿戴这件护甲时，隐匿检定有劣势。'):'')+x.warnings.map(hint).join(''))+
 (x.options.length>1?'<div class="hint">'+esc(x.options.map(q=>q.title+' '+q.n).join('　'))+'<br>选择一种基础算法，额外加值另计。</div>':'')
 }
 $('#guardMode').onchange=preview;$('#guardManual').oninput=preview;$('#guardOffset').oninput=preview;preview();
 $('#guardMode').dataset.keys=JSON.stringify(modes.map(m=>m[0]))
}
function fieldSubmit(form,i){
 switch(form){
 case 'armor':{
 const el=$('#guardMode'),key=JSON.parse(el.dataset.keys)[el.selectedIndex];commit(()=>'护甲等级 · AC '+ac(c),()=>{c.guard=key;if(key==='manual')c.ac=integer('guardManual');c.acOffset=integer('guardOffset')});return true
 }
 case 'money':commit('钱币已更新',()=>{c.gold=integer('gold');c.coins=['pp','ep','sp','cp'].map(integer)});return true;
 }
 return false
}
function fieldClick(a,i,j){
 const x=c.bag[i];
 switch(a){
 case 'folioMenu':show('角色册',card(row('atlas','book-open','规则库')+row('template','download','下载 Excel 模板','悲灵 v1.1.3 · 2024')+row('credit','info','资料来源与许可')+(nativeUpdates?row('updates','download','检查更新','行旅 '+appVersion):''))+hint('行旅 · '+appVersion));break;
 case 'inspire':commit(c.inspired?'已使用英雄激励':'获得英雄激励',()=>c.inspired=!c.inspired);break;
 case 'focusEnd':commit('已结束专注',()=>clearFocus(c));break;
 case 'shieldEnd':commit('护盾术结束',()=>c.conditions=c.conditions.filter(x=>x!=='护盾术'));break;
 case 'profileTab':profileTab=i;render();page.scrollTop=0;break;
 case 'pickFeat':talentsPicker(c,r=>commit('获得专长 · '+r.name,()=>toggleTalent(c,r,true)));break;
 case 'dropFeat':{const key=c.features[i];commit('已移除专长 · '+talentRecord(c,key).name,()=>toggleTalent(c,{key},false));break}
 case 'magicStock':pickItems();break;
 case 'normalStock':pickItems(false);break;
 case 'gearFromAC':go(2);pickItems(false);break;
 case 'attune':if(x.attuned||!attuneError(c,x))commit((x.attuned?'解除同调 · ':'完成同调 · ')+x.name,()=>x.attuned=!x.attuned);break;
 case 'editItem':item(i);break;
 case 'itemCast':{const s=c.sources[i];castSheet(s.k,sourcesFor(c,s.k).findIndex(o=>o.record===s));break}
 case 'charge':{
 const n=clamp(x.charges+j,0,x.capacity);if(n!==x.charges){commit(x.name+' · 充能 '+n+'/'+x.capacity,()=>x.charges=n);itemOverview(i)}break
 }
 case 'coins':{
 const [pp,ep,sp,cp]=c.coins||[0,0,0,0];
 show('钱币',formBox('money',num('金币 GP','gold',c.gold,0,9999999)+'<div class="grid">'+num('铂金币 PP','pp',pp,0,9999999)+num('银币 SP','sp',sp,0,9999999)+num('琥珀金币 EP','ep',ep,0,9999999)+num('铜币 CP','cp',cp,0,9999999)+'</div>','保存钱币'));break}
 case 'hideBagFilter':bagQuery='';filter=0;render();break;
 case 'addOptions':show('添加物品',card(row('magicStock','wand-sparkles','魔法物品','法杖、护甲、戒指与其他奇物')+row('normalStock','swords','常规装备','武器、护甲与冒险用品')+row('item:-1','pencil','自定义物品','填写名称、效果与充能')));break;
 case 'quickRules':show('本卡规则',card(row('ruleSet','settings-2','切换版本与扩展',versionLabel(c))+row('atlas','book-open','查阅规则库','按书名、简称或条目查找')));break;
 default:return false
 }
 return true
}
function bagResults(){
 const q=bagQuery.trim().toLowerCase();
 const arr=c.bag.map((x,i)=>({x,i})).filter(({x})=>matchTerms(findTerms(q),x.pack||pagePack(x.atlasPage)||coreBook(c),searchKey([x.name,x.kind,x.type,x.magicKey,x.note,sourceWords(x.pack||pagePack(x.atlasPage))].join(' ')))&&
 [true,x.equipped,!!x.magicKey||x.requires,x.type==='武器',x.type==='消耗品',x.attuned][filter]);
 if(!arr.length)return empty('没有符合条件的物品')+buttons(block('hideBagFilter','查看全部','alt'));
 return card(arr.map(({x,i})=>{
 const paused=!enabled(c,x.pack),details=tagLine(shortPack(x.pack||pagePack(x.atlasPage)),x.kind||x.type,paused?'暂停':x.equipped?'已装备':'',x.attuned?'已同调':x.requires?'需同调':'',x.bonus?'强化 +'+x.bonus:'');
 return btn('item:'+i,itemEmblem(x)+'<div class="grow"><b>'+esc(x.name)+'</b><div class="sub">'+esc(details)+'</div></div>'+
 (x.capacity?'<div class="right"><b>'+x.charges+' / '+x.capacity+'</b><small>充能</small></div>':'<span class="qty">× '+x.count+'</span>')+ico('chevron-right','arrow'),'entry'+(paused||!x.count?' muted':''))
 }).join(''))
}
page.addEventListener('input',e=>{if(e.target.id==='findItems'){bagQuery=e.target.value;$('#bagResults').innerHTML=bagResults()}});
function tabsBar(action,chosen,labels){return '<div class="tabsBar">'+labels.map((s,i)=>btn(action+':'+i,s,chosen===i?'current':'')).join('')+'</div>'}
const shortSources=d=>d.careers.map(q=>jobAlias(q.job)+' '+q.level+' 级').join(' / ');
const passport=d=>portraitButton(d,'portrait:'+state.index,'heroPicture');
const meter=d=>'<div class="slimHealth"><div style="width:'+Math.round(d.hp/hitLimit(d)*100)+'%"></div></div>';
function bagPage(){
 const items=c.bag.reduce((n,x)=>n+x.count,0);
 return header('背包',ib('addOptions','plus','添加物品'))+'<div class="wrap bag">'+
 '<div class="bagInfo"><div><small>物品</small><b>'+items+'</b></div>'+btn('filter:5','<small>同调</small><b>'+attunedCount(c)+' / '+attunedCap(c)+'</b>')+
 btn('coins','<small>金币 '+ico('pencil')+'</small><b>'+c.gold+' GP</b>')+'</div>'+
 '<div class="addGear">'+block('magicStock',ico('wand-sparkles')+' 魔法物品')+block('normalStock',ico('shield')+' 常规装备','alt')+ib('item:-1','pencil','自定义物品')+'</div>'+
 '<label class="lookup">'+ico('search')+'<input id="findItems" type="search" value="'+esc(bagQuery)+'" placeholder="搜索背包"></label>'+
 '<div class="swipe">'+['全部','已装备','魔法','武器','消耗品','已同调'].map((t,i)=>choice('filter:'+i,t,i===filter)).join('')+'</div><div id="bagResults">'+bagResults()+'</div>'+
 buttons(small('item:-1','plus','添加自定义物品'))+'</div>'
}
