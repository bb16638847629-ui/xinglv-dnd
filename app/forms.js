const weaponTypes=Object.keys(data[2024].arms).map(Number),types=['物品','装备','消耗品','武器'];
function item(i){
 const x=c.bag[i]||{type:'物品',count:1},eq=['装备','武器'].includes(x.type);
 const quick=i<0?'':(eq?buttons(block('equip:'+i,x.equipped?'卸下':'装备','alt',!x.count),x.type==='武器'&&x.equipped?block('action:'+x.pic,'攻击提示'):''):buttons(block('consume:'+i,x.pic===8&&x.type==='消耗品'?'饮用 · 恢复 2d4 + 2':'使用 1 个','alt',!x.count)));
 show(i<0?'添加物品':'物品详情',quick+'<form data-form="item:'+i+'">'+field('物品名称','itemName',x.name,'text','required maxlength="40" pattern=".*\\S.*"')+
 '<div class="grid">'+select('分类','type',types,x.type)+num('数量','count',x.count)+'</div>'+
 '<div class="grid" id="weapons">'+select('武器类型','weapon',weaponTypes.filter(k=>edition(c).arms[k]||k===x.pic).map(k=>catalog[k][0]),catalog[x.pic]?.[0])+num('攻击与伤害加值','bonus',x.bonus||0,0,10)+'</div>'+
 iconChooser(x)+'<label>效果或备注<textarea id="note" maxlength="500" rows="3">'+esc(x.note)+'</textarea></label>'+
 buttons('<button class="btn">'+(i<0?'加入背包':'保存修改')+'</button>')+'</form>'+(i>=0?buttons(block('remove:'+i,'移除物品','danger')):''),i>=0?x.pic:null);
 const update=()=>{$('#weapons').style.display=val('type')==='武器'?'grid':'none';$('#artChooser').hidden=val('type')==='武器'};$('#type').onchange=update;update();
}
function editor(edit,job='法师'){
 editing=edit;draft=edit?clone(c):character('',job,1);const d=draft;
 const form='<form data-form="editor">'+field('角色名','name',d.name,'text','required maxlength="24" pattern=".*\\S.*" placeholder="为角色起名"')+
 '<div class="grid">'+select('规则版本','version',['2014','2024'],d.version)+field('种族','race',d.race,'text','list="races" required maxlength="16" pattern=".*\\S.*"')+'<datalist id="races"></datalist>'+
 select('职业模板','job',Object.keys(profiles),d.job)+select('等级','level',Array.from({length:20},(_,i)=>i+1),d.level)+'</div><p class="caption" id="edition"></p>'+
 '<div id="pathPicker"></div>'+section('基础数值')+'<div class="grid three">'+num('生命上限','max',d.max,1)+num('基础护甲','ac',d.ac,1,50)+num('速度（尺）','speed',d.speed)+
 abilities.map((x,i)=>num(x,'s'+i,d.stats[i],1,30)).join('')+'</div>'+
 field('额外法术攻击加值（装备或自定义特性）','extra',d.spellBonus,'number','required min="-10" max="10"')+section('可选特性')+Object.entries(feats).slice(0,4).map(([x,t])=>'<label class="flex"><input name="feat" type="checkbox" value="'+x+'" '+(d.features.includes(x)?'checked':'')+'><div class="grow"><b>'+x+'</b><div class="sub">'+t+'</div></div></label>').join('')+'<details class="reference"><summary>更多公开专长</summary><div id="moreFeats"></div></details>'+
 '<label>其他特性与笔记<textarea id="notes" rows="2" maxlength="2000">'+esc(d.notes)+'</textarea></label>'+buttons('<button class="btn">'+(edit?'保存修改':'创建角色')+'</button>')+'</form>';
 show(edit?'编辑角色':'创建角色',form);
 function edition(){$('#races').innerHTML=data[val('version')].refs.filter(x=>x.group==='种族').map(x=>'<option value="'+esc(x.name)+'">').join('');const selected=$('#moreFeats').innerHTML?getAll('feat'):d.features;
 const extras=unique([...data[val('version')].refs.filter(x=>x.group==='专长').map(x=>x.name),...selected]).filter(x=>!feats[x]);
 $('#moreFeats').innerHTML=extras.map(x=>'<label class="flex"><input type="checkbox" name="feat" value="'+esc(x)+'" '+(selected.includes(x)?'checked':'')+'>'+esc(x)+'</label>').join('')+hint('这些专长会显示在角色卡上，数值效果需手动调整。');$('#edition').textContent=val('version')==='2024'?'5R · 长休恢复全部生命骰，治疗伤势每环 2d8。':'5E · 长休恢复一半生命骰（至少 1 枚），治疗伤势每环 1d8。'}
 function recalc(){
 const die=profiles[val('job')].die,l=integer('level');
 $('#max').value=Math.max(l,die+Math.floor((integer('s2')-10)/2)*l+(l-1)*(1+die/2));
 }
 function pathPicker(){const j=val('job'),l=pathLevel({job:j,version:val('version')});$('#pathPicker').innerHTML=select('子职 · '+l+' 级生效','path',[pathsByClass[j],'暂不选择'],d.path?pathsByClass[j]:'暂不选择')}
 pathPicker();$('#level').disabled=edit;$('#job').disabled=edit;$('#job').onchange=()=>{pathPicker();$('#race').value=character('',val('job'),1).race;const p=profiles[val('job')];p.stats.forEach((v,i)=>$('#s'+i).value=v);$('#ac').value=p.ac;recalc()};
 $('#version').onchange=()=>{d.path=$('#path').selectedIndex===0;pathPicker();edition()};edition();$('#level').onchange=recalc;$('#s2').onchange=recalc;
}
function switchTo(n){state.index=n;c=state.cards[n];previous=null;save();go(0);if(!storage)notify('无法本地保存，请及时导出角色卡')}
function add(d){initBook(d);state.cards.push(d);switchTo(state.cards.length-1)}
function getAll(name){return [...sheet.querySelectorAll('input[name="'+name+'"]:checked')].map(el=>el.value)}
function keepActions(){c.fav=c.fav.filter(k=>available(c).includes(k))}
sheet.addEventListener('submit',e=>{
 e.preventDefault();const [form,arg]=e.target.dataset.form.split(':'),i=Number(arg);
 if(bookSubmit(form,i)||specialForm(form))return;
 if(form==='hp'){
 const old=c.hp,temp=c.temp,n=i===2?0:integer('amount');
 commit(()=>['受到 '+n+' 点伤害','治疗 '+n+' 点','调整生命'][i]+' · '+old+' → '+c.hp+(temp!==c.temp?'，临时 '+temp+' → '+c.temp:'')+(i===0&&c.conditions.includes('专注')?' · 体质豁免 DC '+Math.min(c.version==='2024'?30:999,Math.max(10,Math.floor(n/2)))+' 维持专注':''),()=>{
 if(i===0)damage(c,n);else if(i===1)c.hp=Math.min(c.max,c.hp+n);else{c.hp=integer('hpNow');c.temp=integer('temp')}
 });
 }else if(form==='status'){
 const cond=[...new Set([...getAll('cond'),val('custom')].filter(Boolean))];
 commit('状态 · '+(cond.join('、')||'无'),()=>{c.conditions=cond;if(!cond.includes('专注')){c.focusName='';delete c.focusId}});
 }else if(form==='fav')commit('常用动作已更新',()=>c.fav=getAll('fav').map(Number));
 else if(form==='short'){
 const used=integer('used'),heal=integer('heal'),before=c.hp;
 if(heal>used*Math.max(0,profile(c).die+mod(c,2))||heal<used*Math.max(0,1+mod(c,2)))return invalid('heal','请填入每枚投骰加体质调整值后的合计，单枚最低为 0。');
 commit(()=> '短休 · 消耗 '+used+' 枚生命骰，恢复 '+(c.hp-before)+' 点生命',()=>{finishShort(c);c.hd-=used;c.hp=Math.min(c.max,c.hp+heal)});
 }else if(form==='potion'){
 const heal=integer('heal'),old=c.hp;
 commit(()=> '饮用药水 · 恢复 '+(c.hp-old)+' 点生命',()=>{c.hp=Math.min(c.max,c.hp+heal);c.bag[i].count--});
 }else if(form==='item'){
 const type=val('type'),original=c.bag[i],count=integer('count'),same=type===original?.type;
 const pic=type==='武器'?weaponTypes.find(k=>catalog[k][0]===val('weapon')):Number(getAll('pic')[0]||11);
 const data={name:val('itemName'),type,count,pic,note:val('note'),equipped:!!(same&&count&&original?.equipped&&pic===original.pic),bonus:type==='武器'?integer('bonus'):0};
 commit((i<0?'获得 ':'更新 ')+data.name+' × '+data.count,()=>{if(i<0){c.bag.push(data);filter=0}else c.bag[i]=data;keepActions()});
 }else if(form==='editor'){
 const d=editing?draft:character(val('name'),val('job'),integer('level')),old=d.level;
 Object.assign(d,{name:val('name'),job:val('job'),level:integer('level'),version:val('version'),race:val('race'),ac:integer('ac'),max:integer('max'),speed:integer('speed'),stats:abilities.map((_,i)=>integer('s'+i)),features:getAll('feat'),spellBonus:integer('extra'),path:$('#path').selectedIndex===0,notes:val('notes')});
 if(!editing){d.hp=d.max;d.slots=[...caps(d)];delete d.book;initBook(d);d.fav=[...spells(d).slice(0,2),profile(d).weapon];add(d);return}
 d.hp=Math.min(d.max,d.hp);d.hd=clamp(d.hd+d.level-old,0,d.level);d.slots=caps(d).map((x,i)=>clamp((d.slots[i]||0)+x-(caps(c)[i]||0),0,x));
 commit('角色已更新 · '+d.version+' 版',()=>{Object.assign(c,d);keepActions()});
 }
});
function invalid(id,msg){const el=$('#'+id);el.setCustomValidity(msg);el.reportValidity();el.oninput=()=>el.setCustomValidity('')}
function valid(d){
 const str=(v,m=500)=>typeof v==='string'&&v.length<=m, int=(v,max=999,min=0)=>Number.isInteger(v)&&v>=min&&v<=max;
 const arr=(v,fn)=>Array.isArray(v)&&v.every(fn);
 return d&&(d.focusName===undefined||str(d.focusName,36))&&(d.focusId===undefined||int(d.focusId,440))&&str(d.name,24)&&d.name.trim()&&str(d.race,16)&&d.race.trim()&&['2014','2024'].includes(d.version)&&Object.keys(profiles).includes(d.job)&&int(d.level,20,1)&&int(d.spellBonus,10,-10)&&typeof d.path==='boolean'&&d.spent&&typeof d.spent==='object'&&!Array.isArray(d.spent)&&Object.values(d.spent).every(x=>int(x))&&int(d.max,999,1)&&int(d.hp,d.max)&&int(d.temp)&&int(d.ac,50,1)&&int(d.speed)&&int(d.hd,d.level)&&arr(d.stats,n=>int(n,30,1))&&d.stats.length===6&&
 arr(d.slots,(n,i)=>int(n,caps(d)[i]))&&d.slots.length===caps(d).length&&arr(d.features,x=>Object.keys(feats).includes(x)||[2014,2024].some(y=>data[y].refs.some(r=>r.group==='专长'&&r.name===x)))&&str(d.notes,2000)&&typeof d.free==='boolean'&&arr(d.conditions,x=>str(x,12))&&validBook(d)&&arr(d.fav,x=>Number.isSafeInteger(x)&&(!!catalog[x]||!!d.book.edits[x]))&&
 arr(d.bag,i=>i&&str(i.name,40)&&types.includes(i.type)&&(int(i.pic,31)||weaponTypes.includes(i.pic))&&int(i.count)&&str(i.note)&&(i.equipped===undefined||typeof i.equipped==='boolean')&&(i.bonus===undefined||int(i.bonus,10))&&(i.type!=='武器'||weaponTypes.includes(i.pic)))&&arr(d.logs,l=>l&&str(l.time)&&str(l.text,5000));
}
function importCard(raw){
 try{const obj=JSON.parse(raw.replace(/^\uFEFF/,''));if(obj.format==='xinglv-pack-1'){importSpells(obj);return}if(obj.format!=='xinglv-1'||!valid(ensureFields(obj.character)))throw Error();add(obj.character);notify('已导入 '+c.name)}
 catch{show('无法导入',hint('请使用行旅导出的 JSON 文件，或下载模板后检查属性、生命值和法术位。')+buttons(block('template','下载模板')))}
}
function download(template){
 const data=JSON.stringify(template==="pack"?packSample:{format:'xinglv-1',character:template?sample():c},null,2);
 const name=(template==='pack'?'法术扩展包模板':template?'角色卡模板':c.name.replace(/[^a-zA-Z0-9\u4e00-\u9fff]/g,'_'))+'.json';
 close();if(window.Travel){Travel.saveFile(name,data);return}
 const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([data],{type:'application/json'}));link.download=name;link.click();setTimeout(()=>URL.revokeObjectURL(link.href),5000)
}
$('#file').onchange=async e=>{const f=e.target.files[0];if(!f)return;e.target.value='';try{importCard(f.size>2000000?'':await f.text())}catch{importCard('')}};
sheet.addEventListener('click',e=>{if(e.target===sheet&&e.clientY<sheet.getBoundingClientRect().top)close()});
document.addEventListener('click',e=>{
 const el=e.target.closest('button[data-act]');if(!el)return;
 const [a,arg,sub]=el.dataset.act.split(':'),i=Number(arg),j=Number(sub),x=c.bag[i];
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
 case 'upgrade':upgrade();break;
 case 'dice':hitDice();break;
 case 'power':power(i);break;
 case 'usePower':{const r=resources(c)[i],cost=$('#cost')?integer('cost'):1;if(!Number.isInteger(cost)||cost<1||cost>r.left){$('#cost')?.reportValidity();break}commit('使用'+r.name+' × '+cost,()=>{if(r.max!==Infinity)c.spent[r.id]=(c.spent[r.id]||0)+cost;if(r.id==='cunning'){const j=c.slots.length-1;c.slots[j]=Math.min(caps(c)[j],c.slots[j]+Math.ceil(caps(c)[j]/2))}});break}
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
 case 'setslot':commit(rings[i+1]+'法术位 · '+c.slots[i]+' → '+j,()=>c.slots[i]=j);break;
 case 'rest':rest();break;
 case 'short':short();break;
 case 'noDice':commit('短休 · 未使用生命骰',()=>finishShort(c));break;
 case 'long':show('长休',c.hp===0?hint('至少需要 1 点生命值才能开始长休。'):hint('恢复全部生命与法术位，清除临时生命、法师护甲、祝福术和专注。其他状态请按团内情况调整。')+buttons(block('rested','完成长休')));break;
 case 'rested':commit('长休完成 · 生命和法术位已恢复',()=>longRest(c),'long');break;
 case 'stat':show(['护甲等级','先攻检定','移动速度'][i],panel([roll('当前 AC',ac(c)),roll('投骰','1d20 '+signed(init(c))),roll('基础速度',c.speed+' 尺')][i])+hint(['基础护甲 '+c.ac+(c.conditions.includes('法师护甲')?'，法师护甲生效中。':''),'包含敏捷调整值及已选的警觉加值。','特殊地形与状态影响请现场判断。'][i])+buttons(block('edit','编辑角色','alt')));break;
 case 'check':show(abilities[i],panel(roll('属性检定','1d20 '+signed(mod(c,i)))+roll('豁免检定','1d20 '+signed(mod(c,i)+(profile(c).saves.includes(i)?prof(c):0)+(c.job==='圣武士'&&c.level>=6&&!c.conditions.includes('失能')&&!c.conditions.includes('昏迷')?Math.max(1,mod(c,5)):0))+(c.conditions.includes('祝福术')?' + 1d4':'')))+hint('技能熟练另加 '+prof(c)+'。豁免已计入职业熟练。'+(c.job==='圣武士'&&c.level>=6?'清醒且未失能时另计守护灵光。':'')));break;
 case 'action':action(i);break;
 case 'ring':action(i,j);break;
 case 'hands':action(i,-1,!!j);break;
 case 'pin':commit(c.fav.includes(i)?'已移出常用动作':'已加入常用动作',()=>c.fav=c.fav.includes(i)?c.fav.filter(k=>k!==i):c.fav.concat(i));break;
 case 'cast':{
 const free=freeCast(c,i),g=guide(c,i,j===0&&free?spellDef(c,i).level:j);if(j>0&&!c.slots[j-1]||g.base>0&&j===0&&!free?.left)return;
 commit(()=>g.name+(j>0?' · '+rings[j]+'剩余 '+c.slots[j-1]+'/'+caps(c)[j-1]:j<0?' · 攻击':free?' · '+free.name:' · 戏法'),()=>{if(canon(c,i)?.focus&&$('#maintain')?.checked){c.focusId=i;c.focusName=g.name;if(!c.conditions.includes('专注'))c.conditions.unshift('专注')}if(i===19&&$('#selfArmor').checked&&!c.conditions.includes('法师护甲'))c.conditions.push('法师护甲');if(j>0)c.slots[j-1]--;else if(i===7)c.free=true;else if(free?.id)spend(free.id)},g.base<0?'weapon':g.base===0?'cantrip':'spell');break;}
 case 'item':item(i);break;
 case 'consume':if(x.count){if(x.pic===8&&x.type==='消耗品')show('饮用治疗药水',hint('投 2d4 + 2，将总数填入下方。')+'<form data-form="potion:'+i+'">'+num('治疗量','heal','',4,10)+buttons('<button class="btn">饮用并恢复生命</button>')+'</form>',8);else commit('使用 '+x.name+' · 剩余 '+(x.count-1),()=>x.count--)}break;
 case 'equip':commit((x.equipped?'卸下 ':'装备 ')+x.name,()=>{x.equipped=!x.equipped;if(x.type==='武器'&&x.equipped){c.bag.forEach(y=>{if(x!==y&&y.pic===x.pic)y.equipped=false});if(!c.fav.includes(x.pic))c.fav.push(x.pic)}keepActions()});break;
 case 'remove':commit('移除 '+x.name,()=>{c.bag.splice(i,1);keepActions()});break;
 }
});
function back(){if(sheet.open)close();else if(tab>0)go(0);else if(tab===0)go(-1);else return false;return true}
render();
if(!storage)notify('无法本地保存，请及时导出角色卡');
dailyCheck();
