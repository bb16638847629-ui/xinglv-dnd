function initialParty(){
 const w=sample(),p=character('赛菈·晨曦','牧师',4),f=character('布隆·铁砧','战士',3);
 f.version='2014';f.hp-=7;p.hp-=4;
 w.guard=p.guard=f.guard='auto';p.bag.push({name:'鳞甲',type:'装备',pic:22,count:1,equipped:true,note:'中甲',suit:5});f.bag.push({name:'链甲',type:'装备',pic:22,count:1,equipped:true,note:'重甲',suit:9});
 w.bag.push({name:'月光石',type:'物品',count:1,pic:29,note:'在月光下会发出淡紫色的光。'},{name:'古塔钥匙',type:'物品',count:1,pic:31,note:'通往观星塔。'},{name:'麻绳',type:'物品',count:1,pic:26,note:'50 尺。'});
 return [w,p,f];
}
function ensureFields(d){
 delete d.artIndex;
 d.spent??={};d.spellBonus??=0;d.path??=false;initBook(d);return modernize(d);
}
// Empty rosters still need a rule context for browsing the library. Never save it as a card.
function emptyFolioCard(){return ensureFields(character('','法师',1))}
function roster(){
 const one=(d,i)=>'<article class="characterPlate"><div class="plateFrame"></div>'+btn('switch:'+i,
 '<div class="plateTop">'+ico('rank')+'<span>'+d.level+' 级</span><i></i><span class="shorten">'+esc(d.careers.map(q=>jobAlias(q.job)).join(' / '))+'</span></div>'+
 '<b class="plateName">'+esc(d.name)+'</b><div class="plateMeta"><span class="shorten">'+esc(d.race)+'</span><span>·</span>'+(d.version==='2014'?'5.1':'5.2')+'</div>'+
 '<div class="plateCount'+(d.hp>99||hitLimit(d)>99?' wide':'')+'">'+ico('heart')+'<b>'+d.hp+'</b><small>/ '+hitLimit(d)+'</small>'+meter(d)+'</div>','plateText')+
 portraitButton(d,'portrait:'+i,'platePicture')+deleteCardButton(i,true)+'</article>';
 return '<section class="folio"><div class="coverHead"><div class="coverName">'+ico('icosahedron')+'<h1>角色册</h1></div><div class="flex">'+small('import','upload','导入')+ib('folioMenu','ellipsis-vertical','角色册选项')+'</div></div>'+
 '<div class="filigree"><i></i></div><div class="partyList">'+(state.cards.map(one).join('')||empty('还没有角色'))+'</div>'+
 btn('new',ico('plus')+'创建角色','newEntry')+
 '<div class="center misc">'+small('atlas','book-open','规则库')+'<i></i>'+small('template','download','Excel 模板')+'</div>'+updateButton()+'</section>'
}







function resourceList(){
 return card(resources(c).map((r,i)=>row('power:'+i,({arcane:'sparkles',wind:'wind',surge:'zap',divine:'sun'})[r.id]||'sparkles',r.name,r.text,'<b class="count">'+(r.max===Infinity?'不限':r.left+' / '+r.max)+'</b>')).join(''));
}
function abilityPanel(){
 const race=raceRows(c).find(r=>r.name===c.race&&r.pack===(c.racePack||'')),innateNames=innate(c).map(x=>spellDef(c,x.k).name).join('、');
 const entries=careerFeatures({...c,features:[]});
 return pathTools(c)+section('专长',small('pickFeat','search','选择专长'))+card(pickedList(c)||row('pickFeat','circle-plus','添加专长','搜索名称或按规则书选择'))+
 section('起源',small('edit','pencil','编辑'))+card('<div class="pad"><b>'+esc(tagLine(c.race,c.background))+'</b><p class="hint">'+esc(raceOK(c)?race?.note||'自定义种族':'来源已暂停')+'</p>'+(innateNames?'<div class="sub">种族法术 · '+esc(innateNames)+'</div>':'')+pageButton(race?.page)+'</div>'+originPanel(c))+
 (resources(c).length?section('可用能力')+resourceList():'')+section('职业特性')+
 card(entries.map(f=>'<details class="featureLine"><summary>'+esc(f.title)+'</summary><p class="readable">'+esc(f.text)+'</p></details>').join('')||empty('暂无职业特性'))+
 (c.notes?section('其他特性与笔记')+card('<div class="pad readable">'+esc(c.notes)+'</div>'):'')+referenceBlock()
}




function power(i){
 const r=resources(c)[i];
 let body=hint(r.text)+panel(roll('剩余次数',r.max===Infinity?'不限':r.left+' / '+r.max)+roll('恢复时机',r.recharge));
 if(r.id==='songFR'&&(worn(c,'armor')||worn(c,'shield')||songActive(c)))body+=hint(songActive(c)?'剑歌已生效，可在状态中结束。':'卸下护甲与盾牌后可以启动剑歌。');
 else if(r.left&&r.id==='arcane'){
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
 commit(()=> '回气 · 恢复 '+(c.hp-old)+' 点生命',()=>{c.hp=Math.min(c.hp+total,hitLimit(c));spend('wind')});return true;}
 case 'arcane':{
 const amounts=c.slots.map((_,j)=>$('#recover'+j)?integer('recover'+j):0);
 const cost=amounts.reduce((s,v,j)=>s+v*(j+1),0);
 if(!cost||cost>Math.ceil(jobLevel(c,'法师')/2)){$('#recoveryHint').textContent='本次可恢复的总环阶为 1 至 '+Math.ceil(jobLevel(c,'法师')/2)+'。';return true}
 commit('奥术回想 · 恢复共 '+cost+' 环',()=>{c.slots=c.slots.map((v,i)=>v+amounts[i]);spend('arcane');if(pathIs(c,4999))c.spent.songFR=Math.max(0,(c.spent.songFR||0)-1)});return true;}
 }
}
function spend(id){c.spent[id]=(c.spent[id]||0)+1}
const artLabels={8:'治疗药水',9:'书籍',10:'斗篷',11:'背包',20:'戒指',21:'盾牌',22:'头盔',23:'靴子',24:'卷轴',25:'火把',26:'绳索',27:'钱袋',28:'魔药',29:'宝石',30:'口粮',31:'钥匙'};
Object.assign(artLabels,Object.fromEntries('火焰魔杖 闪电魔杖 奥术魔杖 自然魔杖 魔法权杖 自然法杖 火焰法杖 治疗法杖 板甲 皮甲 纹章盾 链甲 项链 腰带 护腕 巫师帽'.split(' ').map((title,i)=>[800+i,title])));
function iconChooser(x){
 const selected=artLabels[x.pic]?x.pic:11;
 return '<div id="artChooser"><div class="caption">物品图标</div><div class="artgrid">'+Object.entries(artLabels).map(([k,t])=>'<label title="'+t+'"><input type="radio" name="pic" value="'+k+'" aria-label="'+t+'" '+(+k===selected?'checked':'')+'>'+tile(+k)+'</label>').join('')+'</div></div>';
}
function newCharacter(){pickJob('',j=>editor(false,j))}
