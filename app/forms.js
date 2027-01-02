const weaponTypes=Object.keys(data[2024].arms).map(Number),types=['物品','装备','消耗品','武器'];
function item(i){
 const x=c.bag[i]||{type:'物品',count:1},eq=['装备','武器'].includes(x.type);
 const quick='';
 show(i<0?'添加物品':'编辑物品',quick+'<form data-form="item:'+i+'">'+field('物品名称','itemName',x.name,'text','required maxlength="40" pattern=".*\\S.*"')+
 '<div class="grid">'+select('分类','type',types,x.type)+num('数量','count',x.count)+'</div>'+
 '<div class="grid" id="weapons">'+select('武器类型','weapon',weaponTypes.filter(k=>edition(c).arms[k]||k===x.pic).map(k=>catalog[k][0]),catalog[x.pic]?.[0])+num('攻击与伤害加值','bonus',x.bonus||0,0,10)+'</div>'+
 '<div id="suitLine">'+select('护甲与盾牌','suit',['非防具',...suitTable.map(v=>v[0])],suitOf(x)?.[0]||'非防具')+'</div>'+
  '<div class="grid">'+num('重量（磅）','weight',x.weight||0,0,9999)+num('AC 加值','defenseBonus',x.defenseBonus||0,-10,10)+'</div>'+
 '<label class="flex"><input id="requires" type="checkbox" '+(x.requires?'checked':'')+'>需要同调</label>'+itemRules(x)+ iconChooser(x)+'<label>效果或备注<textarea id="note" maxlength="500" rows="3">'+esc(x.note)+'</textarea></label>'+
 buttons('<button class="btn">'+(i<0?'加入背包':'保存修改')+'</button>')+'</form>'+(i>=0?buttons(block('remove:'+i,'移除物品','danger')):''),i>=0?x.pic:null);
 const update=()=>{$('#suitLine').hidden=val('type')!=='装备';$('#weapons').style.display=val('type')==='武器'?'grid':'none';$('#artChooser').hidden=val('type')==='武器'};$('#type').onchange=update;update();
}
function editor(edit,job='法师'){
 editing=edit;draft=edit?clone(c):newPermissions(modernize(character('',job,1)));const d=draft;
 if(!edit){d.guard='auto';d.careers[0].path='';d.path=false;d.race='人类'}
 const form='<form data-form="editor">'+field('角色名','name',d.name,'text','required maxlength="24" pattern=".*\\S.*" placeholder="为角色起名"')+
 '<div class="grid">'+(edit?'<div class="staticField">规则版本<b>'+versionLabel(d)+'</b></div><input id="version" type="hidden" value="'+d.version+'">':'<label>规则版本<select id="version"><option value="2024">5.2 · 2024</option><option value="2014">5.1 · 2014</option></select></label>')+
 select(edit?'总等级':'起始等级','level',Array.from({length:20},(_,i)=>i+1),d.level)+'</div>'+
 '<input type="hidden" id="job" value="'+esc(d.job)+'"><input type="hidden" id="race" value="'+esc(d.race)+'"><input type="hidden" id="path" value="'+esc(d.careers[0].path)+'">'+
 '<div id="draftPortrait"></div><div id="originChoice" class="choicesCard"></div>'+'<input type="hidden" id="background" value="'+esc(d.background||'')+'">'+
 section('基础数值')+'<div class="grid three">'+num('生命上限','max',d.max,1)+num('速度（尺）','speed',d.speed)+
 '<div class="staticField">护甲等级<b id="acNow"></b></div>'+abilities.map((x,i)=>num(x,'s'+i,d.stats[i],1,30)).join('')+'</div>'+
 section('专长',small('draftTalent','search','选择专长'))+'<div id="featFields" class="choicesCard"></div>'+
 '<details class="reference"><summary>护甲与施法设置</summary><div class="grid">'+select('AC 计算','guard',['自动计算','手动基础','保留当前方式'],d.guard==='auto'?'自动计算':d.guard==='manual'?'手动基础':'保留当前方式')+
 num('手动基础 AC','ac',d.ac,1,50)+select('专长施法属性','featAbility',abilities,abilities[d.featAbility??profile(d).magic??3])+select('种族施法属性','raceStat',abilities.slice(3),abilities[d.raceStat??3])+
 '</div>'+num('额外法术攻击加值','extra',d.spellBonus,-10,10)+'</details>'+
 '<label>其他特性与笔记<textarea id="notes" rows="2" maxlength="2000">'+esc(d.notes)+'</textarea></label><div class="stickySubmit">'+submitBtn(edit?'保存修改':'创建角色')+'</div></form>';
 show(edit?'编辑角色':'创建角色',form);
 $('#level').disabled=edit;
 const fields=['version','level','guard','ac','speed','max',...abilities.map((v,i)=>'s'+i)];
 for(const key of fields)$('#'+key).onchange=()=>refreshDraft(key);
 refreshDraft()
}
function refreshDraft(fieldName){
 const d=draft,j=val('job'),l=integer('level'),path=val('path'),version=val('version');
 if(d.version!==version){
  $('#speed').value=speedForVersion({...d,speed:integer('speed')},version);
  if(!editing&&!d.manualSources)d.disabled=version==='2024'?d.disabled.filter(k=>!quickPacks.includes(k)):unique([...d.disabled,...quickPacks])
 }
 d.version=version;d.race=val('race');d.job=j;d.stats=abilities.map((_,i)=>integer('s'+i));d.level=l;
 d.careers[0].job=j;d.careers[0].path=path;d.path=!!path;
 if(!editing){d.careers[0].level=l;d.order=Array(l).fill(j);if(fieldName==='job'&&optionalJobs[j])d.disabled=d.disabled.filter(k=>k!==optionalJobs[j])}
 if(!editing&&['job','level','s2'].includes(fieldName)){
 const die=profiles[j].die;
 $('#max').value=clamp(die+mod(d,2)*l+(l-1)*(1+die/2)+(ownsFeat(d,'健壮')?2*l:0),l,999)
 }
 d.max=integer('max');d.ac=integer('ac');d.speed=integer('speed');
 if(fieldName==='guard')d.guard=['auto','manual',editing?c.guard:'auto'][$('#guard').selectedIndex];
 $('#acNow').textContent=defense(d).total;
 const req=pathLevel(d),pack=optionalJobs[j];
 $('#draftPortrait').innerHTML=btn('draftPortrait','<div class="portrait '+portrait(d)+'"></div><div class="grow">角色插画<small>'+esc(d.artIndex==null?'跟随职业':jobAlias(Object.keys(profiles)[d.artIndex]))+'</small></div>'+ico('chevron-right','arrow'),'portraitPicker');
 $('#originChoice').innerHTML=(editing?row('draftPacks','book-user','启用的规则',rulesHint(d)):'')+(editing?'<div class="pad"><b>'+esc(careerLabel(d))+'</b><div class="sub">等级与兼职在角色升级中调整</div></div>':row('draftJob','swords',jobAlias(j),'生命骰 d'+profile(d).die+(pack?' · '+bookOf(d,pack)+(jobOn(d,j)?'':' · 暂停'):'')))+
 (!editing?row('draftPacks','book-user','启用的规则',rulesHint(d)):'')+
 row('draftPath','git-branch',path?branchLabel(d,j,path):'选择子职',req+' 级生效'+(path&&!subPaths(d,j).includes(path)?' · 暂停':''))+
 row('draftRace','users-round',d.race,tagLine('种族',d.racePack?bookOf(d,d.racePack):''))+
 row('draftBackground','book-open',d.background||'选择背景',originOf(d)?tagLine(labelOf(d,d.bgPage),originOf(d).feat,originOf(d).skills):'背景 · 可自定义')+
 (d.race==='高等精灵'?row('draftElf',canon(d,elfCantrip(d)).pic,canon(d,elfCantrip(d)).name,tagLine('精灵戏法',!checkPack(d,elfCantrip(d))?'来源已暂停':version==='2024'?'长休后可更换':'法师法表 · 智力')):'');
 const fixedStat=version==='2014'&&['卓尔精灵','提夫林'].includes(raceKey(d))||raceKey(d)==='阿斯莫'?5:version==='2014'&&['高等精灵','森林侏儒'].includes(d.race)?3:null;
 $('#raceStat').disabled=fixedStat!=null;
 if(fixedStat!=null)$('#raceStat').selectedIndex=fixedStat-3;

 $('#featFields').innerHTML=originPanel(d)+(pickedList(d,true)||row('draftTalent','plus','添加专长','按类别或规则书选择'))
}
function editChoice(a,i){
 if(!a.startsWith('draft'))return false;
 refreshDraft();const d=draft;
 if(a==='draftPacks')draftRules(d);
 if(a==='draftBackground')pickBackground(d);
 if(a==='draftPortrait')pickRows({title:'选择角色插画',rows:portraitChooserRows(d.artIndex??Object.keys(profiles).indexOf(d.job)),placeholder:'搜索职业',footer:block('pickOther','跟随职业','alt'),choose:r=>{if(r)d.artIndex=r.artIndex;else delete d.artIndex;refreshDraft()}});
 if(a==='draftJob')pickJob(d.job,j=>{
 if(j===d.job)return;
 $('#job').value=j;$('#path').value='';const p=profiles[j];p.stats.forEach((v,i)=>$('#s'+i).value=v);$('#ac').value=p.ac;$('#featAbility').selectedIndex=p.magic??3;refreshDraft('job')
 });
 if(a==='draftPath')pickPath(d,d.job,val('path'),q=>{$('#path').value=q;refreshDraft()});
 if(a==='draftRace')pickRace(d,r=>{$('#race').value=r.name;d.racePack=r.pack;$('#speed').value=r.speed;refreshDraft()});
 if(a==='draftElf')pickRows({title:'选择精灵戏法',rows:elfCantrips(d).map(k=>{
 const v=canon(d,k);
 return {k,name:v.name,en:v.title,pic:v.pic,meta:tagLine(v.school,v.time,v.range),selected:k===elfCantrip(d),search:v.description}
 }),placeholder:'搜索法师戏法或效果',choose:r=>{d.elfCantrip=r.k;refreshDraft()}});
 if(a==='draftTalent')talentsPicker(d,r=>{toggleTalent(d,r,true);$('#max').value=d.max;refreshDraft()});
 if(a==='draftDrop'){toggleTalent(d,{key:d.features[i]},false);$('#max').value=d.max;refreshDraft()}
 return true
}





















function switchTo(n){state.index=n;c=state.cards[n];previous=null;save();go(0);if(!storage)notify('无法本地保存，请及时导出角色卡')}
function add(d){ensureFields(d);state.cards.push(d);switchTo(state.cards.length-1)}
function getAll(name){return [...sheet.querySelectorAll('input[name="'+name+'"]:checked')].map(el=>el.value)}
function keepActions(){c.fav=c.fav.filter(k=>catalog[k]||c.book.edits[k])}
sheet.addEventListener('submit',e=>{
 e.preventDefault();const [form,arg]=e.target.dataset.form.split(':'),i=Number(arg);
 if(fieldSubmit(form,i)||extraForm(form,i))return;
 if(bookSubmit(form,i)||specialForm(form))return;
 if(form==='hp'){
 let consequence='';const old=c.hp,temp=c.temp,absorb=i===0&&$('#absorb')?integer('absorb'):0,n=i===2?0:Math.max(0,integer('amount')-absorb);
 commit(()=>['受到 '+n+' 点伤害','治疗 '+n+' 点','调整生命'][i]+(absorb?' · 吸收 '+absorb:'')+' · '+old+' → '+c.hp+(temp!==c.temp?'，临时 '+temp+' → '+c.temp:'')+(i===0?concentrationNote(c,n):'')+consequence,()=>{
 if(i===0)damage(c,n);else if(i===1)c.hp=Math.min(hitLimit(c),c.hp+n);else{c.hp=integer('hpNow');c.temp=integer('temp')}
 consequence=zeroHealth(c,old,i===0?Math.max(0,n-temp):0,$('#criticalHit')?.checked)
 });
 }else if(form==='status'){
 const cond=[...new Set([...getAll('cond'),val('custom')].filter(Boolean))];
 if(cond.includes('法师护甲')&&worn(c,'armor')){invalid('custom','请先卸下护甲，再启用法师护甲');return}
 commit(()=> '状态 · '+(c.conditions.map(x=>x==='力竭'?x+' '+exhaustion(c)+' 级':x).join('、')||'无'),()=>{
  c.conditions=cond;if(cond.includes('力竭'))c.exhaustion=integer('exhaustion');else delete c.exhaustion;
  if(!cond.includes('专注')||incapacitated(c))clearFocus(c);
  if(incapacitated(c))c.conditions=c.conditions.filter(t=>t!=='剑歌')
 });
 }else if(form==='fav')commit('常用动作已更新',()=>c.fav=unique([...c.fav.filter(k=>!available(c).includes(k)),...getAll('fav').map(Number)]));




 else if(form==='potion'){
 const heal=integer('heal'),old=c.hp;
 commit(()=> '饮用药水 · 恢复 '+(c.hp-old)+' 点生命',()=>{c.hp=Math.min(hitLimit(c),c.hp+heal);c.bag[i].count--});
 }else if(form==='item'){
 const type=val('type'),original=c.bag[i],count=integer('count'),same=type===original?.type;
 const pic=type==='武器'?weaponTypes.find(k=>catalog[k][0]===val('weapon')):Number(getAll('pic')[0]||11);
 const data={...original,requires:$('#requires').checked?original?.requires||'需要':'',attuned:!!($('#requires').checked&&count&&original?.attuned),weight:integer('weight'),defenseBonus:integer('defenseBonus'),suit:type==='装备'&&$('#suit').selectedIndex?$('#suit').selectedIndex-1:null,pack:packValue('itemPack'),charges:integer('charges'),capacity:integer('capacity'),reset:val('itemReset'),name:val('itemName'),type,count,pic,note:val('note'),equipped:!!(same&&count&&original?.equipped&&pic===original.pic),bonus:type==='武器'?integer('bonus'):0};
 if(data.charges>data.capacity){invalid('charges','剩余充能超过上限');return}
 if(data.equipped&&canEquip(c,data))data.equipped=false;
 commit((i<0?'获得 ':'更新 ')+data.name+' × '+data.count,()=>{if(i<0){c.bag.push(data);filter=0;bagQuery=''}else{c.bag[i]=data;if(data.equipped)equipItem(c,data,true)}keepActions()});
 }else if(form==='editor'){
  refreshDraft();
  const d=editing?draft:character(val('name'),val('job'),integer('level'));
  for(const k of ['version','name','race','background','notes'])d[k]=val(k);
   Object.assign(d,{disabled:draft.disabled,atlasVersion:1,bgPage:draft.bgPage||0,artIndex:draft.artIndex,elfCantrip:draft.elfCantrip,racePack:draft.racePack||'',guard:draft.guard,ac:draft.ac,max:draft.max,speed:draft.speed,stats:draft.stats,features:draft.features,featPacks:draft.featPacks,spellBonus:integer('extra'),featAbility:$('#featAbility').selectedIndex,raceStat:$('#raceStat').selectedIndex+3,path:!!val('path')});
  if(!editing){d.hp=d.max;d.slots=[...caps(d)];delete d.book;initBook(d);d.fav=[...spells(d).slice(0,2),profile(d).weapon];ensureFields(d);const before=clone(d);d.careers[0].path=val('path');reconcile(d,before);add(d);return}
  d.hp=Math.min(d.max,d.hp);d.careers[0].path=val('path');reconcile(d,c);



 commit('角色已更新 · '+d.version+' 版',()=>{Object.assign(c,d);keepActions()});
 }
});
function invalid(id,msg){const el=$('#'+id);el.setCustomValidity(msg);el.reportValidity();el.oninput=()=>el.setCustomValidity('')}
function valid(d){
 const str=(v,m=500)=>typeof v==='string'&&v.length<=m, int=(v,max=999,min=0)=>Number.isInteger(v)&&v>=min&&v<=max;
 const arr=(v,fn)=>Array.isArray(v)&&v.every(fn);
 return d&&validModern(d)&&(d.focusName===undefined||str(d.focusName,100))&&(d.focusId===undefined||(int(d.focusId,440)||!!canon(d,d.focusId)))&&str(d.name,24)&&d.name.trim()&&str(d.race,48)&&d.race.trim()&&['2014','2024'].includes(d.version)&&Object.keys(profiles).includes(d.job)&&int(d.level,20,1)&&int(d.spellBonus,10,-10)&&typeof d.path==='boolean'&&d.spent&&typeof d.spent==='object'&&!Array.isArray(d.spent)&&Object.values(d.spent).every(x=>int(x))&&int(d.max,999,1)&&int(d.hp,d.max)&&int(d.temp)&&int(d.ac,50,1)&&int(d.speed)&&int(d.hd,d.level)&&arr(d.stats,n=>int(n,30,1))&&d.stats.length===6&&
 arr(d.slots,(n,i)=>int(n,caps(d)[i]))&&d.slots.length===caps(d).length&&arr(d.features,x=>Object.keys(feats).includes(x)||[2014,2024].some(y=>data[y].refs.some(r=>r.group==='专长'&&r.name===x)))&&str(d.notes,2000)&&typeof d.free==='boolean'&&arr(d.conditions,x=>str(x,12))&&validBook(d)&&arr(d.fav,x=>Number.isSafeInteger(x)&&(!!catalog[x]||!!d.book.edits[x]))&&
 arr(d.bag,i=>i&&str(i.name,100)&&types.includes(i.type)&&(int(i.pic,31)||int(i.pic,815,800)||weaponTypes.includes(i.pic))&&int(i.count)&&str(i.note)&&(i.equipped===undefined||typeof i.equipped==='boolean')&&(i.bonus===undefined||int(i.bonus,10))&&(i.type!=='武器'||weaponTypes.includes(i.pic)))&&arr(d.logs,l=>l&&str(l.time)&&str(l.text,5000));
}
function importCard(raw){
 try{const obj=JSON.parse(raw.replace(/^\uFEFF/,''));if(obj.format==='xinglv-rules-1'){loadRulePack(obj);return}if(obj.format==='xinglv-pack-1'){importSpells(obj);return}if(obj.format!=='xinglv-1'||!valid(ensureFields(obj.character)))throw Error();add(obj.character);notify('已导入 '+c.name)}
 catch{show('无法导入',hint('请使用行旅导出的 JSON 文件，或下载模板后检查属性、生命值和法术位。')+buttons(block('template','下载模板')))}
}
function download(template){
 const data=JSON.stringify(typeof template==='object'?template:template==="pack"?packSample:{format:'xinglv-1',character:template?sample():c},null,2);
 const name=(typeof template==='object'?'行旅规则包':template==='pack'?'法术扩展包模板':template?'角色卡模板':c.name.replace(/[^a-zA-Z0-9\u4e00-\u9fff]/g,'_'))+'.json';
 close();if(window.Travel){Travel.saveFile(name,data);return}
 const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([data],{type:'application/json'}));link.download=name;link.click();setTimeout(()=>URL.revokeObjectURL(link.href),5000)
}
$('#file').onchange=async e=>{const f=e.target.files[0];if(!f)return;e.target.value='';try{importCard(f.size>2000000?'':await f.text())}catch{importCard('')}};
sheet.addEventListener('click',e=>{if(e.target===sheet&&e.clientY<sheet.getBoundingClientRect().top)close()});
document.addEventListener('click',e=>{
 const el=e.target.closest('button[data-act]');if(!el)return;
 const [a,arg,sub]=el.dataset.act.split(':'),i=Number(arg),j=Number(sub),x=c.bag[i];
 if(shelfClick(a,i,j,el)||editChoice(a,i)||fieldClick(a,i,j)||extraClick(a,i,j))return;
 if(a==='updates'){openUpdates();return}
 if(a==='updateAction'){Travel.update(arg==='bind'?'bind:'+val('updateRepo'):arg);return}
 if(referenceClick(a,i)||bookClick(a,i))return;
 switch(a){
 case 'close':close();break;
 case 'go':go(i);break;
 case 'filter':filter=i;render();break;
 case 'menu':menu();break;
 case 'new':newCharacter();break;
 case 'start':editor(false,Object.keys(profiles)[i]);break;


 case 'power':power(i);break;
 case 'usePower':{const r=resources(c)[i],cost=$('#cost')?integer('cost'):1;if(!Number.isInteger(cost)||cost<1||cost>r.left){$('#cost')?.reportValidity();break}commit('使用'+r.name+' × '+cost,()=>{if(r.max!==Infinity)c.spent[r.id]=(c.spent[r.id]||0)+cost;if(['song','songFR'].includes(r.id)&&!c.conditions.includes('剑歌'))c.conditions.push('剑歌');if(r.id==='cunning'){const m=pactPool(c).max;c.pactLeft=Math.min(m,c.pactLeft+Math.ceil(m/2))}});break}
 case 'restorePower':{const r=resources(c)[i];commit('补回'+r.name,()=>c.spent[r.id]=Math.max(0,c.spent[r.id]-1));break}
 case 'edit':editor(true);break;
 case 'switch':switchTo(i);break;
 case 'reset':add(sample());break;
 case 'export':case 'template':download(a==='template');break;
 case 'import':if(window.Travel)Travel.openCard();else $('#file').click();break;
 case 'undo':if(previous){c=state.cards[state.index]=previous;previous=null;save();render();notify('已撤销上一步')}break;
 case 'status':status();break;
 case 'fav':fav();break;
 case 'hp':hp(i);break;
 case 'amount':$('#amount').value=clamp(integer('amount')+i,1,999);break;
 case 'quick':$('#amount').value=i;break;
 case 'slot':slot(i);break;
 case 'setslot':commit(rings[i+1]+'法术位 · '+c.slots[i]+' → '+j,()=>{c.slots[i]=j;if(c.slotSpent)delete c.slotSpent[i]});break;
 case 'rest':rest();break;

 case 'noDice':commit('短休 · 未使用生命骰',()=>finishShort(c));break;
 case 'long':show('长休',c.hp===0?hint('至少需要 1 点生命值才能开始长休。'):hint('恢复全部生命与法术位，清除临时生命、法师护甲、祝福术和专注。其他状态请按团内情况调整。')+(exhaustion(c)?hint('长休满足休息及饮食条件后，力竭降低 1 级。'):'')+buttons(block('rested','完成长休')));break;
 case 'rested':commit('长休完成 · 生命和法术位已恢复',()=>longRest(c),'long');break;
 case 'stat':if(i===0)armorSheet();else show(i===1?'先攻检定':'移动速度',panel(i===1?roll('投骰','1d20 '+signed(init(c))):roll('移动速度',raceSpeed(c)+' 尺'))+hint(i===1?'包含敏捷调整值及适用的熟练加值。':'特殊地形与状态影响请现场判断。')+buttons(block('edit','编辑角色','alt')));break;

 case 'action':action(i);break;
 case 'ring':action(i,j);break;
 case 'hands':action(i,-1,!!j);break;
 case 'pin':commit(c.fav.includes(i)?'已移出常用动作':'已加入常用动作',()=>c.fav=c.fav.includes(i)?c.fav.filter(k=>k!==i):c.fav.concat(i));break;
 case 'cast':recordAttack(i);break;


 case 'item':if(i>=0)itemOverview(i);else item(i);break;
 case 'consume':if(x.count){if(x.pic===8&&x.type==='消耗品'){const [n,b]=potionRolls[x.magicKey]||[2,2];show('饮用'+x.name,hint('投 '+n+'d4 + '+b+'，将总数填入下方。')+'<form data-form="potion:'+i+'">'+num('治疗量','heal','',n+b,n*4+b)+buttons('<button class="btn">饮用并恢复生命</button>')+'</form>',8)}else commit('使用 '+x.name+' · 剩余 '+(x.count-1),()=>{x.count--;if(!x.count)x.attuned=false})}break;
 case 'equip':commit((x.equipped?'卸下 ':'装备 ')+x.name,()=>{equipItem(c,x,!x.equipped);keepActions()});break;
 case 'remove':commit('移除 '+x.name,()=>{c.sources=c.sources.filter(s=>s.kind!=='物品'||s.itemId!==x.uid);c.bag.splice(i,1);keepActions()});break;
 }
});
function back(){if(pickerBack())return true;if(sheet.open)close();else if(tab>0)go(0);else if(tab===0)go(-1);else return false;return true}
render();
if(!storage)notify('无法本地保存，请及时导出角色卡');
dailyCheck();
