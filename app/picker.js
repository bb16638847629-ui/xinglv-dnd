// 一层独立选择器。返回时底下的编辑表单、光标和滚动位置都保留。
const pickDialog=document.querySelector('#chooser');
let picking=null;
function endPick(){
 if(pickDialog.open)pickDialog.close();
 pickDialog.innerHTML='';picking=null
}
function pickerBack(){
 if(!picking)return false;
 if(picking.detail!=null){picking.detail=null;pickDialog.querySelector('.pickBrowser').hidden=false;pickDialog.querySelector('.pickDetail').hidden=true;pickDialog.querySelector('.pickHead b').textContent=picking.title}
 else endPick();
 return true
}
pickDialog.oncancel=e=>{e.preventDefault();pickerBack()};
const tagLine=(...a)=>a.filter(Boolean).join(' · ');
const bookOf=(d,pack)=>namedPack(pack)||d.custom?.find(m=>m.id===pack)?.name||namedPack(coreBook(d));
function pickRows(config){
 const {title,rows,filters=[],placeholder,footer=''}=config;
 picking={...config,rows,detail:null,limit:36,filters,hay:new Array(rows.length)};
 const selects=filters.map(([label,key,opts])=>{
 const values=opts||unique(rows.map(r=>r[key]).filter(Boolean));
 return '<select aria-label="'+esc(label)+'" data-by="'+key+'"><option value="">'+esc(label)+'</option>'+values.map(v=>'<option>'+esc(v)+'</option>').join('')+'</select>'
 }).join('');
 const extras=typeof config.footer==='function'?'':footer;
 pickDialog.innerHTML='<div class="pickHead">'+ib('pickBack','arrow-left','返回')+'<b>'+esc(title)+'</b>'+ib('pickExit','x','关闭选择')+'</div>'+
 '<div class="pickBrowser"><div class="pickControls"><label class="lookup">'+ico('search')+'<input type="search" autocomplete="off" id="pickQuery" aria-label="搜索" placeholder="'+esc(placeholder||'搜索名称、规则书')+'"></label>'+
 (selects?'<div class="pickFilters">'+selects+'</div>':'')+'</div><div id="pickCount" role="status"></div><div class="pickBody" tabindex="-1"></div><div class="pickFoot">'+extras+'</div></div><div class="pickDetail" hidden></div>';
 if(!pickDialog.open)pickDialog.showModal();
 pickDialog.querySelector('#pickQuery').oninput=()=>paintPicks();
 for(const el of pickDialog.querySelectorAll('select'))el.onchange=()=>paintPicks();
 paintPicks()
}
function paintPicks(more=false){
 const cfg=picking,body=pickDialog.querySelector('.pickBody');
 if(!more){cfg.limit=36;body.scrollTop=0}
 const q=val('pickQuery'),words=findTerms(q),criteria=[...pickDialog.querySelectorAll('[data-by]')].filter(el=>el.value);
 const matches=[];
 cfg.rows.forEach((r,i)=>{
 const text=words.length?(cfg.hay[i]??=searchKey([r.name,r.en,r.alias,r.search,r.meta,r.book,r.kind,r.type,r.key,r.need,r.rarity,r.sub,r.code,sourceWords(r.pack||pagePack(r.page||r.atlasPage))].join(' '))):'';
 if(criteria.every(s=>s.value===r[s.dataset.by])&&matchTerms(words,r.pack||pagePack(r.page||r.atlasPage)||r.src,text))matches.push(i)
 });
 if(q)matches.sort((a,b)=>Number(cfg.rows[b].name.startsWith(q))-Number(cfg.rows[a].name.startsWith(q)));
 $('#pickCount').textContent=matches.length+' 项'+(cfg.summary?' · '+cfg.summary:'');
 const scroll=body.scrollTop;
 body.innerHTML=matches.slice(0,cfg.limit).map(i=>{
 const r=cfg.rows[i],icon=r.art||((r.pic!=null)?tile(r.pic):r.icon?'<span class="medal">'+ico(r.icon)+'</span>':'');
 return btn('pickRow:'+i,icon+'<div class="grow"><b>'+esc(r.name)+'</b>'+(r.meta?'<div class="sub">'+esc(r.meta)+'</div>':'')+
 (r.sub?'<div class="fine">'+esc(r.sub)+'</div>':'')+'</div>'+(r.badge?'<span class="flag">'+esc(r.badge)+'</span>':'')+ico(r.selected?'check':'chevron-right','arrow'),'pickEntry'+(r.selected?' chosen':''))
 }).join('')+(matches.length>cfg.limit?block('pickMore','显示更多 · 还有 '+(matches.length-cfg.limit)+' 项','alt'):'')||empty(cfg.none||'没有匹配的条目，试试其他名称或筛选条件');
 body.scrollTop=scroll;
 if(typeof cfg.footer==='function')pickDialog.querySelector('.pickFoot').innerHTML=cfg.footer(q)
}
function pickDetail(i){
 const cfg=picking,r=cfg.rows[i];cfg.detail=i;
 pickDialog.querySelector('.pickBrowser').hidden=true;
 const detail=pickDialog.querySelector('.pickDetail');detail.hidden=false;
 pickDialog.querySelector('.pickHead b').textContent=cfg.detailTitle||'查看详情';
 detail.innerHTML='<div class="pickScroll"><div class="detailTitle">'+(r.art||(r.pic!=null?tile(r.pic):''))+'<div class="grow"><h1>'+esc(r.name)+'</h1><div class="sub">'+esc(r.en||'')+'</div></div></div>'+cfg.content(r)+'</div><div class="pickFoot">'+cfg.actions(r)+'</div>';
 detail.querySelector('.pickScroll').scrollTop=0;
 cfg.bind?.(r,detail)
}
pickDialog.addEventListener('click',e=>{
 e.stopPropagation();const button=e.target.closest('[data-act]');if(!button||!picking)return;
 const [a,b]=button.dataset.act.split(':'),i=Number(b),cfg=picking;
 if(a==='legacyCredit'){endPick();return referenceClick('credit')}
 if(a==='openPage')return openPage(i,button.dataset.anchor);
 if(a==='pickRow'&&cfg.toggle){cfg.toggle(cfg.rows[i]);paintPicks(true);return}
 if(a==='pickBack')return pickerBack();
 if(a==='pickExit')return endPick();
 if(a==='pickMore'){cfg.limit+=36;paintPicks(true);return}
 if(a==='pickRow'&&cfg.content)return pickDetail(i);
 if(a==='pickRow'||a==='pickAccept'||a==='pickOther'){
 const r=cfg.rows[a==='pickRow'?i:cfg.detail],arg=a==='pickOther'?val('pickQuery'):b;
 if(cfg.check&&!cfg.check(r,arg))return;
 cfg.current={q:val('pickQuery'),filter:[...pickDialog.querySelectorAll('[data-by]')].map(s=>s.value)};
 const value=cfg.value?.(r,arg);endPick();cfg.choose(r,arg,value,cfg.current)
 }
});
const jobSource=j=>extensionJobs[j]?shortPack(optionalJobs[j]):({机械师:'Black Flag',血猎手:'第三方',灵能使:'UA 试玩',奇械师:'扩展'})[j]||'核心';
function pickJob(selected,done){
 const rows=jobOrder.map(j=>{
 const p=profiles[j],kind=jobSource(j);
 return {name:jobAlias(j),job:j,pack:optionalJobs[j],kind,selected:selected===j,art:'<div class="portrait '+portrait({job:j})+'"></div>',search:j+' '+jobBlurb[j],meta:tagLine('d'+p.die,p.magic!=null?abilities[p.magic]+'施法':null,kind),sub:jobBlurb[j]}
 });
 pickRows({title:'选择职业',rows,placeholder:'搜索职业或特点',filters:[['全部来源','kind']],choose:r=>done(r.job)})
}
function pickRace(d,done){
 const rows=raceRows(d).map(r=>({...r,kind:r.pack?'扩展':'核心',selected:r.name===d.race&&r.pack===(d.racePack||''),meta:tagLine(r.book,r.speed+' 尺'),search:[r.alias,r.note].join(' ')+' '+Object.keys(raceAliases).filter(k=>raceAliases[k]===r.name).join(' '),sub:r.note}));
 pickRows({title:'选择种族',rows,placeholder:'名称、特质或自定义种族',filters:[['全部规则书','book']],footer:q=>q&&q.length<=48?block('pickOther','使用自定义种族「'+esc(q)+'」','alt'):'',choose:(r,q)=>done(r||{name:q,pack:'',speed:d.speed})})
}
function pickPath(d,j,current,done){
 const rows=subPaths(d,j).map(path=>{
 const keys=Object.keys(branches).filter(key=>branches[key][j]?.split(' ').includes(path)&&enabled(d,key));
 let pack=keys.find(k=>k!=='core');
 if(d.version==='2024'&&revisedPaths[j]?.split(' ').includes(path)||keys.includes('core')||path===pathsByClass[j]&&!optionalJobs[j]&&j!=='奇械师')pack='';
 if(j==='奇械师'&&enabled(d,'forge'))pack='forge';
 const doc=pathData(d,j,path);if(doc&&activePage(d,doc.page))pack=pagePack(doc.page);
 const name=doc?.name||branchText(path,d.version),book=bookOf(d,pack);
 return {path,name,book,pack,page:doc?.page,en:doc?.title,search:tagLine(path,...(doc?.levels||[]).map(x=>x[1])),selected:current===path,icon:'git-branch',meta:book,sub:branchBrief(d,j,path)}
 });
 pickRows({title:jobAlias(j)+' · 子职',rows,filters:[['全部规则书','book']],footer:block('pickOther','暂不选择','alt'),choose:r=>done(r?.path||'')})
}
function talentsPicker(d,done,focus){
 const rows=featOptions(d).map(f=>{
 const gaps=needTalent(d,f),selected=d.features.includes(f.key)||backgroundFeat(d)?.key===f.key;
 return {...f,selected,gaps,icon:({'起源':'sprout','通用':'award','传奇恩惠':'crown','战斗风格':'swords','种族':'users-round'})[f.type]||'sparkles',
 meta:tagLine(f.type,f.book),sub:f.need?'前提 · '+f.need:'',badge:selected?'已选':gaps.length?'缺条件':'',state:selected?'已选':gaps.length?'缺条件':'可选',search:f.note.slice(0,60)}
 });
 const config={title:'挑选专长',placeholder:'搜索专长名称或效果',rows,filters:[['全部分类','type'],['全部书目','book'],['全部状态','state']],detailTitle:'专长详情',
 content:r=>'<div class="caption">'+esc(r.type)+' · '+esc(r.book)+'</div>'+section('效果')+'<p class="readable">'+esc(r.note)+'</p>'+
 (r.need?panel(roll('前提',esc(r.need))+(r.gaps.length?hint('还需 '+esc(r.gaps.join('、'))+'。团内有特别约定时可保留选择。'):'')):'')+(r.selected?hint('本卡已拥有这个专长。'):'')+pageButton(r.page),
 actions:r=>block('pickAccept',r.selected?'返回':r.gaps.length?'按团内约定添加':'添加专长',r.selected?'alt':''),
 choose:r=>{if(!r.selected)done(r)}
 };
 pickRows(config);if(focus){const n=rows.findIndex(f=>f.key===focus);if(n!==-1)pickDetail(n)}
}
function toggleTalent(d,r,adding){
 d.featPacks??={};
 if(adding){if(d.features.includes(r.key))return;d.features.push(r.key);d.featPacks[r.key]=r.pack||'core'}
 else{d.features=d.features.filter(k=>k!==r.key);delete d.featPacks[r.key]}
 if(r.key==='健壮'&&backgroundFeat(d)?.key!=='健壮'){
 const amount=(adding?2:-2)*d.level;d.max=clamp(d.max+amount,1,999);d.hp=clamp(d.hp+(adding?amount:0),0,d.max)
 }
}
function pickedList(d,inForm=false){
 return d.features.map((k,i)=>{
 const f=talentRecord(d,k),state=talentEnabled(d,k)?'':' · 暂停';
 return '<div class="picked"><details><summary><b>'+esc(f.name)+'</b><span class="sub">'+esc(tagLine(f.type,f.book)+state)+'</span></summary><p class="readable">'+esc(f.note)+'</p>'+pageButton(f.page)+'</details>'+
 ib((inForm?'draftDrop:':'dropFeat:')+i,'minus','移除'+f.name)+'</div>'
 }).join('')
}
// 背包和规则库共用物品模板，只有确认获得时才分配物品编号。
const attuneLabel=x=>x.requires?(x.requires==='需要'?'需同调':'需同调 · '+x.requires):'免同调';
function expansionItem(d,id,i){
 const [name,capacity,pic,note]=magicItems[id][i],requires=note.match(/^(.+?)调谐/)?.[1]||'';
 return {name,capacity,pic,note,kind:name.includes('魔杖')?'魔杖':'奇物',type:'装备',pack:id,requires,magicKey:id+'-'+i,book:bookOf(d,id),rarity:'扩展'}
}
function standardItem(d,x){
 const suit=suitTable.findIndex(([v],i)=>v===x.name||i===0&&x.name==='厚布甲');
 const pic=x.weapon??({'治疗药水':8,'法术书':9,'口粮':30,'绳索':26,'麻绳':26,'丝绳':26,'火把':25,'盾牌':21,'书籍':9,'材料包':27,'钱袋':27,'背包':11}[x.name]||(suit>=0?22:/potion/i.test(x.title)?28:/ring\b/i.test(x.title)?20:/scroll/i.test(x.title)?24:/boot/i.test(x.title)?23:/cloak/i.test(x.title)?10:11));
 const a=edition(d).arms[x.weapon],type=a?'武器':suit>=0?'装备':/potion|scroll|rations|acid|fire |antitoxin/i.test(x.title)?'消耗品':'物品';
 const note=a?tagLine(a.dice+' '+a.type,a.range,a.two?'双手 '+a.two:''):suit>=0?suitInfo(suit):x.desc.split('\n')[0].slice(0,160);
 return {name:x.name.slice(0,40),pic,type,suit:suit>=0?suit:null,note,description:x.desc,book:'基础装备 '+d.version,kind:a?'武器':suit>=0?suitTable[suit][1]:type,en:x.title}
}
function suitInfo(idx){const [n,type,b,st]=suitTable[idx];return tagLine(type,type==='盾牌'?'AC +2':'AC '+b+(type==='重甲'?'':' + 敏捷'+(type==='中甲'?'（上限 +2）':'')),st?'隐匿劣势':'')}
function magicEntries(d){
 const list=magicInventory(d);
 for(const id of Object.keys(magicItems))if(enabled(d,id))magicItems[id].forEach((row,i)=>{
  if(!list.some(t=>t.pack===id&&t.name===row[0]))list.push(expansionItem(d,id,i))
 });
 return list
}
function relicId(r){
 const name=[r.magicKey,r.name].join(' ');
 if(r.pic>=800&&r.pic<=815)return r.pic;
 if(r.kind==='魔杖'||/Wand |魔杖/.test(name))return /火焰|火球|Fire/.test(name)?800:/闪电|Lightning|Paralysis/.test(name)?801:/Web|Polymorph|绿|变形|蛛网/.test(name)?803:802;
 if(r.kind==='法杖'||/Staff |法杖/.test(name))return /Healing|治愈|治疗|神圣/.test(name)?807:/Fire|火焰/.test(name)?806:/Wood|Python|Spider|Swarm|草木|林地/.test(name)?805:804;
 if(suitOf(r))return r.suit===12?810:r.suit<4?809:[4,5,8,9].includes(r.suit)?811:808;
 if(/Amulet|Medallion|Talisman|Necklace|Periapt|Brooch|护符|项链|圣徽/.test(name))return 812;
 if(/Belt|腰带/.test(name))return 813;
 if(/Bracers|Gloves|Gauntlets|护腕|手套/.test(name))return 814;
 if(/Hat of|帽子|法帽/.test(name))return 815;
 return r.pic
}
const itemEmblem=r=>tile(relicId(r));
function pickItems(magic=true,target){
 const list=magic?magicEntries(c):edition(c).refs.filter(x=>x.group==='装备').map(x=>standardItem(c,x)).concat(atlas.mundane.filter(t=>activePage(c,t.page)).map(t=>({...standardItem(c,{...t,desc:t.note||''}),pack:pagePack(t.page),atlasPage:t.page,book:namedPack(pagePack(t.page)),type:t.kind==='装备'?'装备':'物品',kind:t.kind})));
 const rows=list.map(x=>{
 const powers=(x.powers||[]).filter(([k])=>canon(c,k)).map(([k])=>spellDef(c,k).name);
 const note=tagLine(x.kind,x.rarity,x.requires?'需同调':'');
 return {...x,src:x.pack||pagePack(x.atlasPage)||(magic?(c.version==='2014'?'dm14':'dm24'):coreBook(c)),art:itemEmblem(x),en:x.en||x.magicKey||'',meta:magic?note:x.note,attune:x.requires?'需同调':'免同调',sub:tagLine(shortPack(x.pack||pagePack(x.atlasPage))||x.book,x.capacity?x.capacity+' 充能':'',powers.join('、')),search:powers.join(' ')+' '+(x.alias||''),badge:c.bag.some(y=>y.name===x.name&&y.count)?'已持有':''}
 }).sort((a,b)=>a.name.localeCompare(b.name,'zh-Hans-CN'));
 const armKeys=weaponTypes.filter(k=>edition(c).arms[k]);
 const config={title:magic?'魔法物品':'常规装备',rows,placeholder:magic?'搜索物品、法术或英文名':'搜索武器、护甲或用品',
 filters:magic?[['全部类型','kind'],['稀有度','rarity'],['同调','attune'],['规则书','book']]:[['全部类型','kind'],['规则书','book']],detailTitle:'物品详情',
 content:r=>{
 const powers=(r.powers||[]).filter(([k])=>canon(c,k));
 const variants=variantsFor(c,r.magicKey||'');
 const canPickSuit=r.flexibleArmor||r.suit!=null&&flexibleSuits(r.magicKey||'');
 const error=attuneError(c,{...r,count:1});
 return '<div class="caption">'+esc(tagLine(r.book,r.kind,r.rarity))+'</div><p class="readable">'+esc(r.note)+'</p>'+
 (r.requires||r.capacity?panel((r.requires?roll('同调',esc(attuneLabel(r))):'')+(r.capacity?roll('充能上限',r.capacity):'')+(error?hint(esc(error)):attuneHint(c,r)?hint(esc(attuneHint(c,r))):'')):'')+
 (variants.length?select('选择具体款式','magicVariant',variants.map(v=>magicTemplate(c,v).name)):'')+
 (canPickSuit?select('护甲种类','magicSuit',suitTable.slice(0,12).map(q=>q[0]),suitTable[r.suit][0]):'')+
 (r.magicKey&&r.type==='武器'&&!r.fixedWeapon&&!magicFixedWeapons[r.magicKey]?select('武器种类','magicArm',armKeys.map(k=>arm(c,k).name),arm(c,r.pic).name):'')+
 (powers.length?section('关联法术')+card(powers.map(([k,n,max=n,level])=>'<div class="linkSpell">'+tile(spellDef(c,k).pic)+'<span class="grow">'+esc(spellDef(c,k).name)+'<small>'+tagLine(rings[level??spellDef(c,k).level],r.dc?'DC '+r.dc:'')+'</small></span><b>'+(n?n+' 充能起':'不限')+'</b></div>').join('')):'')+
 (r.defenseBonus||r.saveBonus||r.spellAttack||r.dcBonus||r.checkBonus?hint('自动计入 · '+[r.defenseBonus?'AC '+signed(r.defenseBonus):'',r.saveBonus?'豁免 '+signed(r.saveBonus):'',r.spellAttack||r.dcBonus?'法攻 '+signed((r.spellAttack||0)+(r.dcBonus||0)):'',r.dcBonus?'法术 DC '+signed(r.dcBonus):'',r.checkBonus?'属性检定 '+signed(r.checkBonus):''].filter(Boolean).join('、')):'')+
 pageButton(r.atlasPage,r.anchor)+(r.description?'<details class="reference"><summary>规则原文 · 英文</summary><p>'+esc(r.description)+'</p></details>':'')
 },
 actions:r=>{
 const error=canEquip(c,{...r,count:1}),attune=!!r.requires&&!attuneError(c,{...r,count:1}),eq=['武器','装备'].includes(r.type)&&!error;
 return (error?hint(esc(error)):'')+buttons(block('pickAccept:bag','放入背包',eq?'alt':''),
 eq?block('pickAccept:'+(attune?'attune':'wear'),attune?'装备并同调':'加入并装备'):'')
 },
 value:r=>{const {meta,sub,art,search,en,badge,attune,src,...x}=r;
 if($('#magicVariant'))Object.assign(x,magicTemplate(c,variantsFor(c,r.magicKey)[$('#magicVariant').selectedIndex]));
 if($('#magicSuit')){x.suit=$('#magicSuit').selectedIndex;x.name+=' · '+suitOf(x)[0]}
 if($('#magicArm')){x.pic=armKeys[$('#magicArm').selectedIndex];x.name+=' · '+arm(c,x.pic).name}
 x.name=x.name.slice(0,100);if(x.type!=='武器')x.pic=relicId(x);return x},
 choose:(r,arg,x)=>{filter=0;bagQuery='';commit('获得 '+x.name+(arg==='attune'?' · 已装备并同调':arg==='wear'?' · 已装备':''),()=>createItem(c,x,arg!=='bag',arg==='attune'))}
 };
 pickRows(config);if(target){const i=rows.findIndex(r=>target.atlasPage?r.atlasPage===target.atlasPage&&(r.name===target.name||r.alias===target.name||r.en===target.en):target.magicKey?r.magicKey===target.magicKey:r.name===target.name&&r.en===target.en);if(i>=0)pickDetail(i)}
}
function itemOverview(i){
 const x=c.bag[i],eq=['装备','武器'].includes(x.type),enabledHere=enabled(c,x.pack),active=itemActive(c,x);
 const err=attuneError(c,x),source=edition(c).refs.find(r=>r.group==='魔法物品'&&r.title===x.magicKey);
 const items=c.sources.filter(s=>s.kind==='物品'&&s.itemId===x.uid&&(!s.daily||s.daily<=x.tier));
 const potion=potionRolls[x.magicKey]||[2,2];
 const detail='<div class="caption">'+esc(tagLine(x.kind||x.type,x.rarity,x.pack?bookOf(c,x.pack):'',x.equipped?'已装备':'',x.attuned?'已同调':''))+'</div>'+
 (x.note?'<p class="readable">'+esc(x.note)+'</p>':'')+panel(roll('数量',x.count)+
 (suitOf(x)?roll('防具',esc(suitInfo(x.suit))):'')+(x.requires?roll('同调',esc(attuneLabel(x))):'')+
 (x.capacity?'<div class="chargeStepper"><span>剩余充能</span>'+ib('charge:'+i+':-1','minus','减一充能')+'<strong>'+x.charges+' / '+x.capacity+'</strong>'+ib('charge:'+i+':1','plus','加一充能')+'</div>':'')+
 (x.defenseBonus?roll('护甲加值',signed(x.defenseBonus)):'')+(x.spellAttack?roll('法术攻击',signed(x.spellAttack)):'')+(x.saveBonus?roll('豁免加值',signed(x.saveBonus)):'')+
 (x.requires&&!x.attuned&&(err||attuneHint(c,x))?hint(esc(err||attuneHint(c,x))):'')+(!enabledHere?hint('来源已暂停，启用后恢复效果。'):eq&&!x.equipped&&canEquip(c,x)?hint(esc(canEquip(c,x))):''))+
 (eq?buttons(block('equip:'+i,x.equipped?'卸下':'装备',x.equipped?'alt':'',!x.equipped&&!!canEquip(c,x)),x.requires?block('attune:'+i,x.attuned?'解除同调':'同调',x.attuned?'alt':'',!x.attuned&&!!err):'')+
 (x.type==='武器'&&active?buttons(block('action:'+x.pic,'攻击提示')):''):
 buttons(block('consume:'+i,x.pic===8&&x.type==='消耗品'?'饮用 · 恢复 '+potion[0]+'d4 + '+potion[1]:'使用 1 个','',!x.count||!enabledHere)))+
 extraItemTools(x,i)+(items.length?section('关联法术')+card(items.map(s=>row(active?'itemCast:'+c.sources.indexOf(s):'prep:'+s.k,spellDef(c,s.k).pic,spellDef(c,s.k).name,tagLine(s.daily?'每日剩余 '+s.left:s.cost?s.cost+' 充能起':'不限',active?(s.dc?'DC '+s.dc:'可用'):'尚未生效'))).join('')):'')+
 (source?'<details class="reference"><summary>规则原文 · 英文</summary><p>'+esc(source.desc)+'</p></details>':'')+
 buttons(small('editItem:'+i,'pencil','编辑物品'),small('remove:'+i,'trash-2','移除'));
 show(x.name,detail,relicId(x))
}
