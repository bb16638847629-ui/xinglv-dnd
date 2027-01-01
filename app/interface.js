const versionLabel=d=>d.version==='2014'?'5.1 · 2014':'5.2 · 2024';
const careerLabel=d=>d.careers.map(q=>jobAlias(q.job)+' '+q.level).join(' / ');
const submitBtn=t=>buttons('<button class="btn">'+t+'</button>');
const formBox=(key,body,t)=>'<form data-form="'+key+'">'+body+submitBtn(t)+'</form>';
const pickPack=(id,v)=>select('所属规则',id,['基础规则',...modulesOf(c).map(m=>m[1])],modulesOf(c).find(m=>m[0]===v)?.[1]);
const packValue=id=>modulesOf(c)[$('#'+id).selectedIndex-1]?.[0]||'';
const restoreTimes=['手动','短休','长休'];
const paymentsMenu=['次数','法术位','次数或法术位','不限'];
function pactCard(){const p=pactPool(c);return p.max?card(row('pact','moon','契约位 · '+rings[p.ring],'短休恢复','<b>'+c.pactLeft+' / '+p.max+'</b>')):''}
function itemRules(x){return '<details class="reference" '+(x.capacity?'open':'')+'><summary>规则与充能'+(x.capacity?' · '+x.charges+' / '+x.capacity:'')+'</summary>'+pickPack('itemPack',x.pack)+'<div class="grid">'+num('剩余充能','charges',x.charges||0)+num('充能上限','capacity',x.capacity||0)+'</div>'+select('补充至上限','itemReset',restoreTimes,x.reset)+'</details>'}
function manage(k){
 const v=spellDef(c,k),src=sourcesFor(c,k);
 const rows=c.careers.map((q,i)=>{
 const x=project(c,i),b=x.book,known=b.known.includes(k),prep=b.prepared.includes(k),n=caps(x).length;
 if(profile(x).magic==null&&!known&&!prep)return '';
 const fixed=domain(x).includes(k),legal=jobOn(c,q.job)&&v.level<=n&&checkPack(c,k),t=counts(c,i);
 const label=q.job+' '+q.level+' · '+(n?'最高'+rings[n]:'戏法')+(fixed?' · 自动常备':!legal?' · 不可选':v.level&&!relevant(x,k)&&!x.third?' · 跨表':'');
 const s=!v.level?['未学习','已学戏法']:byKnown(x)?['未学习','已知即准备']:q.job==='法师'?['未学习','已知未准备','已准备']:['未准备','已准备'];
 const at=prep?s.length-1:known?1:0;
 return '<div class="careerPrep">'+select(label,'classState'+i,s,s[at])+'<div class="sub">'+(v.level?(byKnown(x)?'已知 '+t.learned+'/'+t.known:'准备 '+t.ready+'/'+t.prepared):'戏法 '+t.tricks+'/'+t.cantrips)+'</div></div>'
 }).join('');
 show(v.name, (rows?formBox('assign:'+k,rows,'保存职业选择'):'')+section('额外来源',small('source:'+k+':-1','plus','添加来源'))+
 card(src.filter(s=>s.record||s.id||s.granted).map(s=>s.record?row('source:'+k+':'+c.sources.indexOf(s.record),'pencil',s.name,s.why||'不占职业名额'):'<div class="pad">'+esc(s.name)+' · '+(s.active?'自动获得':'暂停')+'</div>').join('')||empty('可关联物品、特性或种族'))+buttons(block('spellEdit:'+k,'编辑法术','alt')),v.pic);
 c.careers.forEach((q,i)=>{const el=$('#classState'+i),x=project(c,i);if(el&&(!jobOn(c,q.job)||v.level>caps(x).length||domain(x).includes(k)||!checkPack(c,k)))for(const o of el.options)if(o.index&&o.index!==el.selectedIndex)o.disabled=true})
}
function sourceEditor(k,n){
 const x=c.sources[n]||{},labels=c.bag.map(i=>i.name+' #'+i.uid);
 show('添加或修改来源',formBox('origin:'+k,select('来源类型','originType',extraKinds,x.kind)+
 '<div id="chooseItem">'+select('关联背包物品','assoc',['选择物品',...labels],labels[c.bag.findIndex(i=>i.uid===x.itemId)])+num('每次消耗充能（0 为不限）','costItem',x.cost??1,0)+'<div id="powerHint"></div></div>'+
 '<div id="chooseOther">'+field('来源名称','originName',x.name||'','text','maxlength="40"')+select('如何消耗','pay',paymentsMenu,x.pay)+
 '<div id="limits"><div class="grid">'+num('剩余次数','left',x.left??1)+num('上限','maximum',x.max??1)+'</div>'+select('恢复时机','resetTime',restoreTimes,x.reset||'长休')+'</div></div>'+
 '<div class="grid">'+select('施法属性','casting',abilities,abilities[x.ability??profile(c).magic??3])+num('固定 DC（0 自动）','fixed',x.dc||0,0,50)+'</div>'+pickPack('belongs',x.pack)+'<input id="sourceIndex" type="hidden" value="'+n+'">','保存来源')+(n>=0?buttons(block('delSource:'+n,'移除此来源','danger')):''),spellDef(c,k).pic);
 function update(){
 const item=val('originType')==='物品',y=c.bag[$('#assoc').selectedIndex-1];$('#chooseOther').hidden=item;$('#chooseItem').hidden=!item;$('#limits').hidden=!val('pay').startsWith('次数');
 $('#powerHint').innerHTML=y?hint('充能 '+(y.charges||0)+' / '+(y.capacity||0)+(itemActive(c,y)?'':' · 当前不可用')):hint('先在背包添加物品并设置充能。')
 }
 for(const id of ['originType','pay','assoc'])$('#'+id).onchange=update;update()
}
function castSheet(k,index=-1,pay=-1){
 const v=spellDef(c,k),a=sourcesFor(c,k);
 if(index<0)index=a.findIndex(s=>payments(c,k,s).some(usable));
 if(index<0)index=a.findIndex(s=>s.active);if(index<0)return manage(k);
 const s=a[index],opts=payments(c,k,s);
 if(pay<0)pay=Math.max(0,opts.findIndex(usable));const opt=opts[pay];
 const g=combinedGuide(c,k,opt?.ring??v.level,false,s);
 const picker='<div class="options">'+a.map((o,i)=>choice('selectSource:'+k+':'+i,esc(o.name)+(o.why?' · '+o.why:''),index===i,!o.active)).join('')+'</div>';
 const cost='<div class="options">'+opts.map((o,i)=>choice('selectPay:'+k+':'+i,esc(o.label)+(o.left===Infinity?'':' · 余 '+o.left),pay===i)).join('')+'</div>';
 show(v.name,section('施法来源',small('prep:'+k,'pencil','管理来源'))+picker+section('消耗资源')+cost+
 panel(g.rows.map(([x,y])=>roll(esc(x),esc(y))).join('')+hint(esc(s.dc?'固定 DC '+s.dc:abilities[s.ability]+' '+signed(mod(c,s.ability))+' · 熟练 '+signed(prof(c)))))+
 (g.links.length?'<div class="effects">'+g.links.map(t=>'<p>'+esc(t)+'</p>').join('')+'</div>':'')+
 (c.conditions.some(z=>['中毒','倒地','目盲','束缚'].includes(z))&&g.rows[0][0].includes('攻击')?hint('攻击具有劣势。无优势抵消时投两次取低。'):'')+
 (v.focus?'<label class="flex"><input id="maintain" type="checkbox" checked>施放后专注此法术</label>':'')+(sheetACEffect(c,k)?k===19&&worn(c,'armor')?hint('身穿护甲，法师护甲只能施给其他符合条件的目标。'):'<label class="flex"><input id="selfArmor" type="checkbox" '+([3,19].includes(k)?'checked':'')+'>给自己应用'+sheetACEffect(c,k)+(k===3?' · 下回合开始时结束':'')+'</label>':'')+
 '<input type="hidden" id="srcIndex" value="'+index+'">'+buttons(block('useCast:'+k+':'+pay,usable(opt)?'确认施放 · '+esc(opt.label):'没有可用资源','',!usable(opt)))+
 buttons(small('pin:'+k,'star',c.fav.includes(k)?'移出常用':'加入常用'),small('spellEdit:'+k,'pencil','编辑法术'))+
 hint(esc([rings[v.level],v.school,g.time,g.range].join(' · ')))+'<p class="spelltext">'+esc(v.description)+'</p>'+hint(esc(g.tip))+spellSource(k),v.pic)
}
function useCast(k,j){
 const s=sourcesFor(c,k)[integer('srcIndex')],opt=payments(c,k,s)[j],v=spellDef(c,k);
 if(!usable(opt))return;
 commit(v.name+' · '+s.name+' · '+opt.label+(opt.left!==Infinity?' · 剩余 '+(opt.left-(s.item?opt.cost:1)):''),()=>{
 opt.run();if(v.focus&&$('#maintain')?.checked){clearFocus(c);c.focusId=k;c.focusName=v.name;if(!c.conditions.includes('专注'))c.conditions.unshift('专注')}
 if($('#selfArmor')?.checked&&(!v.focus||$('#maintain')?.checked))checkOnSelf(c,k)
 },v.level?'spell':'cantrip')
}
function trainingPanel(){
 return section('技能检定',small('training','pencil','熟练项'))+card('<div class="talents">'+skillNames.map((name,i)=>{
 const v=skillValue(c,i);return btn('skill:'+i,'<span><b>'+name+'</b><small>'+abilities[v.stat]+' · '+modes[v.rank]+'</small></span><strong>'+signed(v.total)+'</strong>','between')
 }).join('')+'</div>')+section('熟练项')+card(row('training','shield','武器、护甲、工具与豁免',careerLabel(c)))
}
function trainingSheet(){
 const t=c.training;
 show('熟练项',panel(c.careers.map((q,i)=>'<p><b>'+q.job+(i?' · 兼职':' · 起始')+'</b><br>'+(!jobOn(c,q.job)?'暂停':proficiency(c,i))+'</p>').join(''))+
 formBox('training',section('豁免熟练')+'<div class="grid three">'+abilities.map((a,i)=>'<label class="flex"><input type="checkbox" name="save" value="'+i+'" '+((t.saves||profile(c).saves).includes(i)?'checked':'')+'>'+a+'</label>').join('')+'</div>'+
 field('额外武器（用顿号分隔）','weapons',t.weapons,'text','maxlength="200"')+field('护甲与盾牌补充','armor',t.armor,'text','maxlength="200"')+field('工具与乐器','tools',t.tools,'text','maxlength="200"')+hint('习得顺序 · '+c.order.join(' → ')),'保存熟练项'))
}
function skillSheet(i){
 const x=skillValue(c,i);
 show(skillNames[i],formBox('skill:'+i,'<div id="skillRoll"></div>'+select('熟练程度','rank',['随职业',...modes],modes[c.skills[i]?.rank]||'随职业')+num('额外调整','adj',c.skills[i]?.extra||0,-30,30),'保存检定'));
 function preview(){const v=skillValue({...c,skills:{[i]:editSkill()}},i);
 $('#skillRoll').innerHTML=panel(roll('技能检定','1d20 '+signed(v.total))+hint(abilities[x.stat]+' '+signed(v.base)+' · '+modes[v.rank]+' '+signed(v.pb)+' · 调整 '+signed(v.extra)+(i===3&&defense(c).stealth?' · 所穿护甲导致隐匿劣势':'')))}
 $('#rank').onchange=preview;$('#adj').oninput=preview;preview()
}
function editSkill(){return {rank:$('#rank').selectedIndex-1<0?undefined:$('#rank').selectedIndex-1,extra:integer('adj')}}
const auraBonus=d=>jobLevel(d,'圣武士')>=6&&!d.conditions.some(s=>['失能','昏迷'].includes(s))?Math.max(1,mod(d,5)):0;
function statSheet(i){const save=(c.training.saves||profile(c).saves).includes(i),aura=auraBonus(c);
 show(abilities[i],panel(roll('属性检定','1d20 '+signed(mod(c,i)+stoneBonus(c)))+roll('豁免检定','1d20 '+signed(mod(c,i)+(save?prof(c):0)+aura+equipmentBonus(c,"saveBonus"))+(c.conditions.includes('祝福术')?' + 1d4':'')))+hint((save?'豁免熟练 '+signed(prof(c)):'豁免未熟练')+(equipmentBonus(c,'saveBonus')?' · 装备 '+signed(equipmentBonus(c,'saveBonus')):'')+(aura?' · 意识清醒时守护灵光 +'+aura:''))+buttons(block('training','调整熟练项','alt')))}
function advanceSheet(){
 show('角色升级',section('提升现有职业')+card(c.careers.map(q=>row('advanceJob:'+Object.keys(profiles).indexOf(q.job),'arrow-up-right',q.job+' '+q.level+' → '+(q.level+1),q.path||'未选子职')).join(''))+
 section('添加兼职')+card(Object.keys(profiles).map((j,i)=>jobOn(c,j)&&!c.careers.some(q=>q.job===j)?row('advanceJob:'+i,'plus',j,missing(c,j).join('、')||'满足属性前提'):'').join('')))
}
function jobSheet(j,advance){
 const q=c.careers.find(x=>x.job===j),n=(q?.level||0)+Number(advance),die=profiles[j].die;
 if(!jobOn(c,j))return ruleSheet();
 if(!q&&missing(c,j).length)return show('兼职前提',hint('尚需 '+missing(c,j).join('、'))+buttons(block('edit','编辑属性')));
 const l=pathLevel({...c,job:j}),bonus=[4,8,12,16,19,...(j==='战士'?[6,14]:j==='游荡者'?[10]:[])].includes(n);
 show(j+' · '+n+' 级',formBox((advance?'levelJob:':'branchJob:')+Object.keys(profiles).indexOf(j),'<input type="hidden" id="branchPath" value="'+esc(q?.path||'')+'"><div class="choicesCard" id="branchButton"></div>'+'<div id="branchInfo"></div>'+
 (advance?num('生命骰 d'+die+'（默认固定值）','newDie',die/2+1,1,die)+(bonus?select(n===19&&c.version==='2024'?'传奇恩惠或属性提升':'属性提升或专长','improve',['稍后决定',...abilities.filter((a,i)=>c.stats[i]<20).map(a=>a+' +2'),'选择专长…']):''): '')+'<div id="advanceInfo"></div>',advance?'确认升级':'保存子职'));
 function preview(){
 const x=clone(c);applyClass(x,j,advance);const p=project(x,x.careers.findIndex(a=>a.job===j)),b=targets(p);
 $('#branchInfo').innerHTML=hint(esc(pathNote(c,val('branchPath'))||''));
 $('#branchButton').innerHTML=row('choosePath','git-branch',branchText(val('branchPath'),c.version)||'选择子职',l+' 级生效');
 $('#branchButton').querySelector('button').onclick=()=>pickPath(c,j,val('branchPath'),path=>{$('#branchPath').value=path;preview()});
 $('#advanceInfo').innerHTML=panel(roll('总等级',x.level)+roll('生命上限',x.max)+roll('熟练加值',signed(prof(x)))+(profile(p).magic!=null?roll(byKnown(p)?'已知':'准备',b.prepared)+roll('最高可选',rings[caps(p).length]):'')+hint(proficiency(x,x.careers.findIndex(a=>a.job===j))))
 }
 if($('#improve'))$('#improve').onchange=()=>{
 const el=$('#improve');if(el.value!=='选择专长…'){preview();return}
 el.selectedIndex=0;const d=clone(c);applyClass(d,j,true);talentsPicker(d,r=>{
 const opt=new Option(r.name+' · '+r.type,r.key);opt.dataset.pack=r.pack||'core';el.add(opt,el.options[el.length-1]);el.value=r.key;preview()
 })
 };if(advance)$('#newDie').oninput=()=>{if($('#newDie').checkValidity())preview()};preview()
}
function applyClass(d,j,advance){const path=val('branchPath');
 if(advance){
 levelUp(d,j,integer('newDie'),path);
 if($('#improve')?.selectedIndex>0){
 const choice=val('improve'),idx=abilities.indexOf(choice.split(' ')[0]),before=mod(d,2);
 if(idx<0)toggleTalent(d,{key:choice,pack:$('#improve').selectedOptions[0].dataset.pack},true);else d.stats[idx]=Math.min(20,d.stats[idx]+2);
 const delta=d.level*(mod(d,2)-before);d.max+=delta;d.hp+=delta
 }
 }else{const old=clone(d);d.careers.find(x=>x.job===j).path=path;reconcile(d,old)}}
function diceSheet(rest){
 const html=Object.entries(diceMax(c)).reverse().map(([s,m])=>rest?'<div class="grid">'+num('花费 d'+s+' · 剩 '+c.dice[s],'spend'+s,0,0,c.dice[s])+num('恢复量（含体质）','heal'+s,0,0,999)+'</div>':num('d'+s+' · 共 '+m+' 枚','remain'+s,c.dice[s],0,m)).join('');
 show(rest?'短休':'生命骰',formBox(rest?'restDice':'setDice',hint('每枚加体质 '+signed(mod(c,2))+'，最低恢复 0 点。')+html,rest?'完成短休':'保存数量')+buttons(rest?block('noDice','不花费生命骰','alt'):block('short','短休','alt')))
}

const ruleTemplate={format:'xinglv-rules-1',name:'港城冒险',skills:{运动:1,察觉:2},features:[{name:'港口向导',text:'在港区搜寻道路时可向向导求助。'}],spells:[{...packSample.spells[0],name:'灯塔微光'}]};
const magicItems={
 tce:[['全能工具',1,31,'奇械师调谐。使用时可替代工匠工具，法术加值需按稀有度另填。'],['血井瓶',1,28,'术士调谐。使用生命骰时留意术法点恢复，每日使用后手动记录。'],['奥秘魔典',1,9,'法师调谐。奥术回想的额度变化请手动记录。'],['月镰',1,12,'德鲁伊或游侠调谐，按稀有度处理法术加值。'],['守护者圣徽',3,20,'圣武士或牧师调谐，反应保护盟友免受重击。']],
 xge:[['波动斗篷',0,10,'附赠动作让斗篷飘动。'],['不灭之烛',0,25,'水中也能持续燃烧。'],['神秘帽',1,22,'法师调谐。可尝试施放未学习的法师戏法。'],['笑容魔杖',3,31,'指定一名生物，按对应豁免结果结算。']],
 ftd:[['龙息武器',1,13,'记录龙种、武器形态与吐息伤害。'],['龙鳞装饰',1,29,'按宝藏状态手动记录防御增益。']],
 erl:[['永明提灯',0,25,'不会耗油的魔法光源。'],['魔法义肢',0,23,'按相应身体部位记录。']]
};
function addMagic(id,j){
 if(enabled(c,id))pickItems(true,expansionItem(c,id,j));

}
function packInfo(id){
 const sub=Object.entries(branches[id]||{}).map(([j,s])=>j+' · '+s),f=Object.keys(extraFeats[id]||{}),r=extraRaces[id]?.split(' ')||[],sp=ruleSpells[id]||[];
 return [sub.length?sub.reduce((a,b)=>a+b.split(' ').length-2,0)+' 个子职':'',f.length?f.length+' 个专长':'',r.length?r.length+' 个种族':'',sp.length?sp.length+' 道法术':'',magicItems[id]?magicItems[id].length+' 件物品':'',id==='bf'?bfPages.length+' 页':''].filter(Boolean).join(' · ')
}
function ruleSheet(){
 show('本卡规则',formBox('ruleSet',select('基础版本','year',['5.1 · 2014','5.2 · 2024'],versionLabel(c))+section('启用扩展',small('import','upload','导入规则包'))+
 modulesOf(c).map(([id,name,desc],i)=>'<div class="module"><label class="flex"><input type="checkbox" name="modules" value="'+esc(id)+'" '+(enabled(c,id)?'checked':'')+'><span>'+esc(name)+'<small>'+esc(packInfo(id)||desc)+'</small></span></label>'+ib('module:'+i,'chevron-right','查看'+esc(name))+'</div>').join('')+
 '<div id="impact"></div>','应用至 '+esc(c.name))+
 buttons(block('ruleTemplate','下载规则包模板','alt'),block('refs:0','基础规则库','alt')));
 sheet.querySelector('form').onchange=preview;preview();
 function preview(){
 const d=nextRules(),before=spells(c),after=spells(d),paused=before.filter(k=>!after.includes(k));
 const items=d.bag.filter(x=>!enabled(d,x.pack)).map(x=>x.name),jobs=d.careers.filter(q=>!jobOn(d,q.job)).map(q=>q.job);
 const effects=[...d.features.filter(x=>!featOn(d,x)),...d.careers.filter(q=>q.path&&!subPaths(d,q.job).includes(q.path)).map(q=>q.path),...(!raceOK(d)?[d.race]:[]),...items,...jobs,...paused.map(k=>spellDef(c,k).name)];
 const suspended=entireLibrary(d).flatMap(k=>sourcesFor(d,k)).filter(s=>s.why==='暂停'||!s.active&&s.id).length;
 $('#impact').innerHTML=panel(roll('生效法术',before.length+' → '+after.length)+roll('普通位上限',caps(d).join(' / ')||'无')+hint('暂停来源 '+suspended+' 项。'+(effects.length?'暂停 '+esc(effects.join('、'))+'。':'')+'保留记录与已用次数。'))
 }
}
function nextRules(){const d=clone(c);d.version=$('#year').selectedIndex?'2024':'2014';d.disabled=modulesOf(d).map(x=>x[0]).filter(id=>!getAll('modules').includes(id));reconcile(d,c);return d}
function moduleSheet(i){
 const [id,name,desc]=modulesOf(c)[i],p=c.custom.find(x=>x.id===id);
 const parts=Object.entries(branches[id]||{}).map(([j,s])=>'<p><b>'+j+'</b>　'+s+'</p>').join('');
 show(name,hint(esc(desc)+' · '+(enabled(c,id)?'已启用':'当前暂停')+'<br>'+packInfo(id))+
 (p?buttons(block('exportPack:'+i,'导出规则包'))+hint(esc(p.features.map(x=>x.name).join('、')))+'<p>'+esc(p.spells.map(x=>x.name).join('、'))+'</p>':'')+
 (id==='bf'?buttons(block('bf','查阅英文全文','alt',!enabled(c,id)))+hint('职业与强化次数适配行旅。其余规则查阅原文，手动记录。'):'')+
 (ruleSpells[id]?section('添加法术')+card(ruleSpells[id].map(([n,l],j)=>row('learnExtra:'+i+':'+j,'book-open',n,rings[l])).join('')):'')+
 (magicItems[id]?section('加入背包')+card(magicItems[id].map(([n,l,p],j)=>row('magicItem:'+i+':'+j,p,n,l?'充能 '+l:'装备')).join('')):'')+(parts?section('子职')+panel(parts):'')+
 (extraRaces[id]?section('种族')+hint(extraRaces[id]):'')+
 Object.entries(extraFeats[id]||{}).map(([n,t])=>panel('<b>'+n+'</b>'+hint(t))).join('')+
 hint('职业等级、名额、资源与技能加值自动计算。扩展子职和种族主要提供选项，未标注的效果、升环与条件加值请手动记录。完整资料可本地导入。')+buttons(block('ruleSet','返回规则','alt')))
}
function addExpansionSpell(i,j){
 const [id,name]=modulesOf(c)[i];if(!enabled(c,id))return notify('请先启用该扩展并保存');
 manage(700+i*10+j)
}
function bfReader(){
 show('Black Flag · 参考文档',field('英文关键词或页码','bfKey','','search')+'<div id="bfList"></div>');
 function refresh(){const q=val('bfKey').toLowerCase();$('#bfList').innerHTML=bfPages.map((v,i)=>(!q?[1,3,8,27,28,29,30,31,32,63,66,74,93,130,160,165,170,225,247,405].includes(i+1):Number(q)?i+1===Number(q):v.toLowerCase().includes(q))?'<details class="reference"><summary>'+esc((i+1)+' · '+v.replace(/^\d+\s*Black Flag Roleplaying/i,'').trim().slice(0,54))+'</summary><p>'+esc(v)+'</p></details>':'').join('')||empty('未找到匹配页')}
 $('#bfKey').oninput=refresh;refresh()
}
function loadRulePack(p){
 if(tab<0)return show('请先打开角色',hint('从所选角色的规则页导入。'));
 if(!validPack(p)||modulesOf(c).some(m=>m[1]===p.name))return show('规则包不可用',hint('请核对模板，或更换重复的包名。'));
 const d=clone(c),id='local'+(d.custom.length+1);d.custom.push({...p,id});
 let k=Math.max(999,...library(d));
 for(const v of p.spells){if(entireLibrary(d).some(i=>spellDef(d,i).name===v.name&&spellDef(d,i).level===v.level))continue;
 d.book.edits[++k]={mode:'效果',formula:'',time:'动作',range:'自身',use:'辅助',pic:99,...v,group:''};d.book.tags[k]=p.name;d.origins[k]=id}
 if(!d.book.groups.includes(p.name))d.book.groups.push(p.name);
 if(!valid(d)||JSON.stringify(d).length>600000)throw Error();
 commit('已启用 '+p.name,()=>Object.assign(c,d))
}
function extraForm(form,i){
 switch(form){
 case 'assign':commit('已更新职业来源 · '+spellDef(c,i).name,()=>c.careers.forEach((q,n)=>{const e=$('#classState'+n);if(e)assignSpell(c,n,i,e.selectedIndex?e.selectedIndex===e.options.length-1?2:1:0)}));break;
 case 'origin':{
 const kind=val('originType'),item=c.bag[$('#assoc').selectedIndex-1],n=integer('sourceIndex'),x={k:i,kind,name:val('originName'),ability:$('#casting').selectedIndex,dc:integer('fixed'),cost:integer('costItem'),pay:val('pay'),left:integer('left'),max:integer('maximum'),reset:val('resetTime'),pack:packValue('belongs')};
 if(kind==='物品'){if(!item){invalid('assoc','请指定背包物品');break}x.itemId=item.uid;if(!x.cost)x.pay='不限';const old=c.sources[n];if(old?.itemId===x.itemId&&x.cost===old.cost){x.maxCost=old.maxCost;x.castLevel=old.castLevel}}
 if(x.left>x.max&&kind!=='物品'){invalid('left','次数超出上限');break}
 commit('保存来源 · '+spellDef(c,i).name,()=>{c.sources[n===-1?c.sources.length:n]=x});break}
 case 'training':commit('已更新熟练项',()=>c.training={saves:getAll('save').map(Number),weapons:val('weapons'),armor:val('armor'),tools:val('tools')});break;
 case 'skill':commit('更新'+skillNames[i],()=>c.skills[i]=editSkill());break;
 case 'ruleSet':{const d=nextRules();commit('应用规则 · '+versionLabel(d),()=>{Object.assign(c,d);view=newView()});break}
 case 'levelJob':case 'branchJob':{const j=Object.keys(profiles)[i];commit(j+(form==='levelJob'?'升级':'子职调整'),()=>applyClass(c,j,form==='levelJob'));break}
 case 'restDice':case 'setDice':{
 const short=form==='restDice';let healed=0;
 for(const size of Object.keys(c.dice))if(short){const n=integer('spend'+size),h=integer('heal'+size);if(h>n*(Number(size)+mod(c,2))||h<n*Math.max(0,1+mod(c,2))){invalid('heal'+size,'请填写含体质加值的实际恢复量');return true}healed+=h}
 commit(short?'短休 · 恢复 '+Math.min(c.max-c.hp,healed)+' 点生命':'已调整生命骰',()=>{for(const s of Object.keys(c.dice))c.dice[s]=short?c.dice[s]-integer('spend'+s):integer('remain'+s);c.hd=Object.values(c.dice).reduce((n,x)=>n+x,0);if(short){finishShort(c);c.hp=Math.min(c.max,c.hp+healed)}});break}
 default:return false
 }
 return true
}
function extraClick(a,i,j){
 switch(a){




 case 'pact':show('契约法术位',section('剩余数量')+'<div class="options">'+Array.from({length:pactPool(c).max+1},(_,n)=>choice('setPact:'+n,n,n===c.pactLeft)).join('')+'</div>');break;
 case 'setPact':commit('契约位剩余 '+i,()=>c.pactLeft=i);break;
 case 'selectSource':castSheet(i,j);break;
 case 'selectPay':castSheet(i,integer('srcIndex'),j);break;
 case 'useCast':useCast(i,j);break;
 case 'source':sourceEditor(i,j);break;
 case 'delSource':commit('已移除来源',()=>c.sources.splice(i,1));break;
 case 'extraList':show('额外来源',card(unique([...c.sources.map(x=>x.k),...library(c).filter(k=>sourcesFor(c,k).some(x=>x.granted||x.id))]).map(k=>row('prep:'+k,spellDef(c,k).pic,spellDef(c,k).name,sourcesFor(c,k).map(s=>s.name+(s.why?' · '+s.why:'')).join(' / '))).join('')||empty('在法术详情中点「习得与来源」添加。')));break;
 case 'check':statSheet(i);break;
 case 'training':trainingSheet();break;
 case 'skill':skillSheet(i);break;
 case 'upgrade':advanceSheet();break;
 case 'advanceJob':jobSheet(Object.keys(profiles)[i],true);break;
 case 'branch':jobSheet(c.careers[i].job,false);break;
 case 'short':case 'dice':diceSheet(a==='short');break;
 case 'ruleSet':ruleSheet();break;
 case 'module':moduleSheet(i);break;
 case 'magicItem':addMagic(modulesOf(c)[i][0],j);break;
 case 'learnExtra':addExpansionSpell(i,j);break;
 case 'bf':bfReader();break;
 case 'ruleTemplate':download(ruleTemplate);break;
 case 'exportPack':download(c.custom.find(p=>p.id===modulesOf(c)[i][0]));break;
 default:return false
 }
 return true
}
