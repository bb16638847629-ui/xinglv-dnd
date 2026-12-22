function initialParty(){
 const w=sample(),p=character('赛菈·晨曦','牧师',4),f=character('布隆·铁砧','战士',3);
 f.version='2014';f.hp-=7;p.hp-=4;
 w.bag.push({name:'月光石',type:'物品',count:1,pic:29,note:'在月光下会发出淡紫色的光。'},{name:'古塔钥匙',type:'物品',count:1,pic:31,note:'通往观星塔。'},{name:'麻绳',type:'物品',count:1,pic:26,note:'50 尺。'});
 return [w,p,f];
}
function ensureFields(d){
 d.spent??={};d.spellBonus??=0;d.path??=false;initBook(d);return d;
}
function portrait(d){const n=Object.keys(profiles).indexOf(d.job);return ['mage','priest','fighter'][n]||'role role'+(n-3)}
function roster(){
 const one=(d,i)=>btn('switch:'+i,
 '<div class="portrait '+portrait(d)+'"></div><div class="bio"><div class="between"><strong class="shorten">'+esc(d.name)+'</strong>'+ico('chevron-right')+'</div>'+
 '<div class="meta"><b>Lv. '+d.level+'</b>'+d.job+'<i></i>'+esc(d.race)+'</div><div class="health">'+ico('heart')+d.hp+' / '+d.max+'<span class="hair"></span>'+d.version+' 版</div></div>','rosterCard','打开角色 '+d.name);
 return '<div class="forest">'+updateButton()+'<div class="brand">'+ico('feather')+' 行旅</div><h1>我的角色</h1></div><div class="wrap roster">'+
 '<div class="createbar">'+block('new',ico('plus')+'创建角色')+block('import',ico('upload')+'导入角色','alt')+'</div>'+
 state.cards.map(one).join('')+'<div class="center">'+small('template','download','下载角色卡模板')+small('refs:0','library','规则库')+'</div></div>';
}
function resourceList(){
 return card(resources(c).map((r,i)=>row('power:'+i,({arcane:'sparkles',wind:'wind',surge:'zap',divine:'sun'})[r.id]||'sparkles',r.name,r.text,'<b class="count">'+(r.max===Infinity?'不限':r.left+' / '+r.max)+'</b>')).join(''));
}
function abilityPanel(){
 return (resources(c).length?section('职业能力')+resourceList():'')+section('特性与专长',small('edit','pencil','编辑'))+
 card(features(c).map(f=>'<div class="pad"><div class="flex"><span class="mini">'+ico(f.icon)+'</span><b>'+esc(f.title)+'</b></div><p class="hint" style="margin-top:6px">'+esc(f.text)+'</p></div>').join('')+
 (c.notes?'<div class="pad" style="white-space:pre-wrap;overflow-wrap:anywhere">'+esc(c.notes)+'</div>':'')||empty('还没有可用特性'));
}
function power(i){
 const r=resources(c)[i];
 let body=hint(r.text)+panel(roll('剩余次数',r.max===Infinity?'不限':r.left+' / '+r.max)+roll('恢复时机',r.recharge));
 if(r.left&&r.id==='arcane'){
 const inputs=caps(c).slice(0,5).map((m,j)=>m>c.slots[j]?num(rings[j+1]+' · 缺 '+(m-c.slots[j]),'recover'+j,0,0,m-c.slots[j]):'').join('');
 body+=inputs?'<form data-form="arcane">'+section('选择要恢复的法术位')+'<div class="grid three">'+inputs+'</div><p id="recoveryHint" class="hint"></p>'+buttons('<button class="btn">短休后使用奥术回想</button>')+'</form>':hint('可恢复的法术位已满。');
 }else if(r.left&&r.id==='wind'){
 body+='<form data-form="wind">'+num('你投出的 d10 点数','windRoll','',1,10)+buttons('<button class="btn">使用回气</button>')+'</form>';
 }else if(r.left&&['hands','ki','sorcery'].includes(r.id))body+=num('消耗点数','cost',1,1,r.left)+buttons(block('usePower:'+i,'确认消耗'));
 else if(r.left)body+=buttons(block('usePower:'+i,'使用一次'));
 else body+=hint('次数已用完。');
 if(r.left<r.max)body+=buttons(block('restorePower:'+i,'手动补回一次','alt'));
 show(r.name,body);
}
function hitDice(){
 const die=profile(c).die;
 show('生命骰',panel(roll('剩余 / 上限',c.hd+' / '+c.level+' 枚')+roll('每枚恢复','1d'+die+' '+signed(mod(c,2))))+
 hint('短休时可逐枚投骰，加上体质调整值，最低恢复 0 点。'+(c.version==='2014'?'长休恢复至多 '+Math.max(1,Math.floor(c.level/2))+' 枚。':'长休恢复全部生命骰。'))+
 '<form data-form="dice">'+num('手动调整剩余数量','remaining',c.hd,0,c.level)+buttons('<button class="btn alt">保存数量</button>',block('short','短休'))+'</form>');
}
function upgrade(){
 if(c.level>=20)return show('已达 20 级',hint('当前模板已达到最高等级。'));
 const n=c.level+1,die=profile(c).die,fixed=die/2+1;
 const choices=[4,8,12,16,...(c.version==='2014'?[19]:[]),...(c.job==='战士'?[6,14]:c.job==='游荡者'?[10]:[])].includes(n);
 const choosePath=n===pathLevel(c);
 const extra=choosePath?select('子职模板','advancePath',[pathsByClass[c.job],'暂不选择'],c.path?pathsByClass[c.job]:'暂不选择'):'';
 show('角色升级','<form data-form="upgrade"><div class="levelbar"><b>'+esc(c.name)+'</b><strong>Lv. '+c.level+'　→　'+n+'</strong></div>'+
 '<div class="grid">'+select('生命值增长','method',['固定值 '+fixed,'投 1d'+die],'固定值 '+fixed)+num('生命骰点数','rolled',fixed,1,die)+'</div>'+extra+
 (choices?select('成长选择','improve',['稍后决定',...abilities.filter((_,i)=>c.stats[i]<20).map(x=>x+' +2'),...Object.keys(feats).slice(0,4).filter(x=>!c.features.includes(x))],'稍后决定')+hint('属性最高提升至 20。分配到两项时，选稍后决定，在编辑角色中分别填写。'):'')+
 '<div id="changes"></div>'+buttons('<button class="btn">确认升至 '+n+' 级</button>')+'</form>');
 const update=()=>{
 $('#rolled').disabled=$('#method').selectedIndex===0;
 if($('#rolled').disabled)$('#rolled').value=fixed;
 if(!$('#rolled').checkValidity())return;
 const next=nextLevel();
 const delta=(x,b,a)=>b!==a?roll(x,b+' → '+a):'';
 const all=d=>[...features(d).map(f=>f.title),...resources(d).map(f=>f.name)];
 const learned=all(next).filter(x=>!all(c).includes(x)).concat(spells(next).filter(x=>!spells(c).includes(x)).map(k=>esc(spellDef(next,k).name)));
 $('#changes').innerHTML=panel(delta('生命上限',c.max,next.max)+delta('生命骰总数',c.level,next.level)+delta('熟练加值',signed(prof(c)),signed(prof(next)))+delta('可准备法术',targets(c).prepared,targets(next).prepared)+delta(byKnown(c)?'已知法术':'法术书应得',targets(c).known,targets(next).known)+delta('职业戏法',targets(c).cantrips,targets(next).cantrips)+
 caps(next).map((v,i)=>delta(rings[i+1]+'法术位上限',caps(c)[i]||0,v)).join('')+resources(next).map(r=>delta(r.name+'次数上限',resources(c).find(v=>v.id===r.id)?.max||0,r.max===Infinity?'不限':r.max)).join(''))+
 (learned.length?'<p class="hint">新获得　'+learned.join('、')+'</p>':'')+
 hint('本次生命增加 '+(next.max-c.max)+' 点，保留已受伤害与消耗的资源。');
 };
 sheet.querySelector('form').oninput=update;update();
}
function nextLevel(){
 const d=advance(c,integer('rolled'));
 if($('#advancePath'))d.path=$('#advancePath').selectedIndex===0;
 if($('#improve')){
 const opt=val('improve'),i=abilities.indexOf(opt.split(' ')[0]);
 if(i>=0){d.stats[i]=Math.min(20,d.stats[i]+2);if(i===2){const bonus=(mod(d,2)-mod(c,2))*d.level;d.max+=bonus;d.hp+=bonus}}
 else if(Object.keys(feats).includes(opt))d.features.push(opt);
 }
 return d;
}
function specialForm(form){
 switch(form){
 case 'upgrade':{
 const d=nextLevel();commit('升至 '+d.level+' 级 · 生命上限 '+d.max,()=>Object.assign(c,d));return true;}
 case 'dice':commit('剩余生命骰 '+integer('remaining')+' 枚',()=>c.hd=integer('remaining'));return true;
 case 'wind':{
 const total=integer('windRoll')+c.level,old=c.hp;
 commit(()=> '回气 · 恢复 '+(c.hp-old)+' 点生命',()=>{c.hp=Math.min(c.hp+total,c.max);spend('wind')});return true;}
 case 'arcane':{
 const amounts=c.slots.map((_,j)=>$('#recover'+j)?integer('recover'+j):0);
 const cost=amounts.reduce((s,v,j)=>s+v*(j+1),0);
 if(!cost||cost>Math.ceil(c.level/2)){$('#recoveryHint').textContent='本次可恢复的总环阶为 1 至 '+Math.ceil(c.level/2)+'。';return true}
 commit('奥术回想 · 恢复共 '+cost+' 环',()=>{c.slots=c.slots.map((v,i)=>v+amounts[i]);spend('arcane')});return true;}
 }
}
function spend(id){c.spent[id]=(c.spent[id]||0)+1}
const artLabels={8:'治疗药水',9:'书籍',10:'斗篷',11:'背包',20:'戒指',21:'盾牌',22:'头盔',23:'靴子',24:'卷轴',25:'火把',26:'绳索',27:'钱袋',28:'魔药',29:'宝石',30:'口粮',31:'钥匙'};
function iconChooser(x){
 const selected=artLabels[x.pic]?x.pic:11;
 return '<div id="artChooser"><div class="caption">物品图标</div><div class="artgrid">'+Object.entries(artLabels).map(([k,t])=>'<label title="'+t+'"><input type="radio" name="pic" value="'+k+'" aria-label="'+t+'" '+(+k===selected?'checked':'')+'>'+tile(+k)+'</label>').join('')+'</div></div>';
}
function newCharacter(){
 show('创建角色',section('选择起始职业')+'<div class="career">'+Object.entries(profiles).map(([job,p],i)=>btn('start:'+i,'<div class="portrait '+portrait({job})+'"></div><div class="bio"><strong>'+job+'</strong><div class="meta">生命骰 d'+p.die+'</div></div>','rosterCard starter')).join('')+'</div>');
}
