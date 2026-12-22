function initialParty(){
 const w=sample(),p=character('赛菈·晨曦','牧师',4),f=character('布隆·铁砧','战士',3);
 f.version='2014';f.hp-=7;p.hp-=4;
 w.bag.push({name:'月光石',type:'物品',count:1,pic:29,note:'在月光下会发出淡紫色的光。'},{name:'古塔钥匙',type:'物品',count:1,pic:31,note:'通往观星塔。'},{name:'麻绳',type:'物品',count:1,pic:26,note:'50 尺。'});
 return [w,p,f];
}
function ensureFields(d){
 d.spent??={};d.spellBonus??=0;d.path??=false;initBook(d);return modernize(d);
}
function portrait(d){const n=Object.keys(profiles).indexOf(d.job);return ['mage','priest','fighter'][n]||'role role'+((n-3)%9)}
function roster(){
 const one=(d,i)=>btn('switch:'+i,
 '<div class="portrait '+portrait(d)+'"></div><div class="bio"><div class="between"><strong class="shorten">'+esc(d.name)+'</strong>'+ico('chevron-right')+'</div>'+
 '<div class="meta"><b>Lv. '+d.level+'</b>'+careerLabel(d)+'<i></i>'+esc(d.race)+'</div><div class="health">'+ico('heart')+d.hp+' / '+d.max+'<span class="hair"></span>'+versionLabel(d)+'</div></div>','rosterCard','打开角色 '+d.name);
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









































function specialForm(form){
 switch(form){



 case 'wind':{
 const total=integer('windRoll')+jobLevel(c,'战士'),old=c.hp;
 commit(()=> '回气 · 恢复 '+(c.hp-old)+' 点生命',()=>{c.hp=Math.min(c.hp+total,c.max);spend('wind')});return true;}
 case 'arcane':{
 const amounts=c.slots.map((_,j)=>$('#recover'+j)?integer('recover'+j):0);
 const cost=amounts.reduce((s,v,j)=>s+v*(j+1),0);
 if(!cost||cost>Math.ceil(jobLevel(c,'法师')/2)){$('#recoveryHint').textContent='本次可恢复的总环阶为 1 至 '+Math.ceil(jobLevel(c,'法师')/2)+'。';return true}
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
 show('创建角色',section('选择起始职业')+'<div class="career">'+Object.entries(profiles).map(([job,p],i)=>btn('start:'+i,'<div class="portrait '+portrait({job})+'"></div><div class="bio"><strong>'+job+(job==='机械师'?' · Black Flag':'')+'</strong><div class="meta">生命骰 d'+p.die+'</div></div>','rosterCard starter')).join('')+'</div>');
}