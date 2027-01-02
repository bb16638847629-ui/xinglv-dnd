// Sources are chosen per character. Browsing a disabled book is read-only.
const quickPacks=['frh','fra','au'];
const playerTerms={frh:'FR书 · FRH',fra:'FR书 · FRA',au:'AU书',xge:'珊书 · XGtE',tce:'塔书 · TCoE',ftd:'龙书 · FToD',mpmm:'多元宇宙 · MotM',giants:'巨人书',scag:'剑湾书',ph14:'PHB · 5.1',ph24:'PHB · 5.2',dm14:'DMG · 5.1',dm24:'DMG · 5.2',mm14:'MM · 5.1',mm25:'MM · 5.2'};
const indexTables=[['速查',atlas.quick],['职业',atlas.classes],['子职',atlas.paths],['职业选项',classOptions],['背景',atlas.backgrounds],['种族',atlas.races],['专长',[...allTalents.filter(t=>!t.pack),...atlas.feats]],['法术',atlas.spells],['魔法物品',atlas.items],['装备',atlas.mundane],['生物',atlas.bestiary]];
const packStats={};
function tally(id,k){const a=packStats[id]??={};a[k]=(a[k]||0)+1}
for(const [kind,records] of indexTables)for(const t of records)tally(pagePack(t.page),kind);
for(const [id] of Object.values(atlas.pages))tally(id,'目录');
function bookSummary(id,limit=4){
 const metrics=Object.entries(packStats[id]||{}).filter(([k])=>k!=='目录');
 return (metrics.length?metrics:[['目录',packStats[id]?.目录||0]]).slice(0,limit).map(([k,n])=>k+' '+n).join(' · ')
}
function shelfName(id){return sourceById[id]?namedPack(id):bookOf(c,id)}
function inForce(d){return modulesOf(d).filter(([id])=>enabled(d,id)).length}
function rulesHint(d){
 const using=quickPacks.filter(k=>enabled(d,k));
 return tagLine('启用 '+inForce(d)+' 本',...unique(using.map(id=>sourceById[id].code)))
}
function packRows(d){
 return modulesOf(d).map(([id,name,note],idx)=>{
  const t=sourceById[id],code=t?.code||(id==='bf'?'BF':'本地'),group=quickPacks.includes(id)?'费伦与奥秘':t?.group||(id==='bf'?'合作与第三方':'自定义');
  const full=t?.name||name,selected=enabled(d,id);
  return {idx,id,name:full,book:t?namedPack(id):name,code,group,pack:id,meta:t?tagLine(playerTerms[id]||t.rev,bookSummary(id,3)):note,selected,search:sourceWords(id)+' '+note,state:selected?'已启用':'未启用'}
 }).sort((a,b)=>(quickPacks.indexOf(a.id)+1||100)-(quickPacks.indexOf(b.id)+1||100)||a.idx-b.idx)
}
function draftRules(d){
 const rows=packRows(d);
 pickRows({title:'本卡扩展',rows,placeholder:'书名或简称，如 FR、AU、TCE',filters:[['所有分类','group'],['启用状态','state']],
 toggle:r=>{r.selected=!r.selected;r.state=r.selected?'已启用':'未启用'},
 footer:()=>block('pickAccept','应用 '+rows.filter(r=>r.selected).length+' 本扩展'),
 choose:()=>{
  const tough=ownsFeat(d,'健壮');
  if(!editing)d.manualSources=true;
  d.disabled=rows.filter(r=>!r.selected).map(r=>r.id);
  const add=(Number(ownsFeat(d,'健壮'))-Number(tough))*2*d.level;
  if(add)$('#max').value=clamp(d.max+add,1,999);
  refreshDraft()
 }})
}
function ruleSheet(){
 const rows=packRows(c),sets=unique(rows.map(x=>x.group)),before=spells(c);
 const groupHtml=sets.map((name,n)=>{
  const el=rows.filter(t=>t.group===name);
  return '<details class="sourceGroup"'+(n===0?' open':'')+'><summary>'+esc(name)+'<small></small></summary>'+el.map(t=>{
   const core=t.name.startsWith(t.code)||t.code===t.name;
   return '<div class="module sourceLine" data-record="'+t.idx+'"><label><input type="checkbox" name="modules" value="'+esc(t.id)+'" '+(t.selected?'checked':'')+'><span>'+
    (core?'':'<strong>'+esc(t.code)+'</strong>')+esc(t.name)+'<small>'+esc(t.meta)+'</small></span></label>'+ib('module:'+t.idx,'chevron-right','查看'+t.name)+'</div>'
  }).join('')+'</details>'
 }).join('');
 show('本卡规则','<form data-form="ruleSet" id="sourceForm">'+select('基础版本','year',['5.1 · 2014','5.2 · 2024'],versionLabel(c))+
 section('启用扩展',small('atlas','library','规则库'))+
 '<label class="lookup">'+ico('search')+'<input type="search" id="packQuery" autocomplete="off" placeholder="搜索书名或简称，如 FR书、AU、塔书" aria-label="搜索规则书"></label>'+
 '<div id="sourceGroups">'+groupHtml+'</div><div id="noSources" hidden>'+empty('没有匹配的规则书')+'</div><div id="impact"></div>'+
 '<div class="stickySubmit">'+submitBtn('应用至 '+esc(c.name))+'</div></form>'+
 buttons(block('ruleTemplate','规则包模板','alt'),block('import','导入规则包','alt')));
 const byId=new Map(rows.map(x=>[x.idx,x])),groupEls=[...sheet.querySelectorAll('.sourceGroup')];
 const query=$('#packQuery');let prev='';
 function groupCounts(){
  groupEls.forEach(g=>{g.querySelector('summary small').textContent=g.querySelectorAll('.sourceLine:not([hidden]) input:checked').length+' / '+g.querySelectorAll('.sourceLine:not([hidden]) input').length})
 }
 query.onkeydown=e=>{if(e.key==='Enter')e.preventDefault()};
 query.oninput=()=>{
  const q=val('packQuery');
  for(const g of groupEls){
   if(!prev)g.dataset.expanded=String(g.open);
   for(const line of g.querySelectorAll('.sourceLine')){
    const r=byId.get(+line.dataset.record);line.hidden=!matchSource(q,r)
   }
   g.hidden=!g.querySelector('.sourceLine:not([hidden])');
   if(q)g.open=!g.hidden;else g.open=g.dataset.expanded==='true'
  }
  $('#noSources').hidden=groupEls.some(g=>!g.hidden);prev=q;groupCounts()
 };
 sheet.querySelector('form').onchange=preview;preview();
 function preview(){
  groupCounts();
  const d=nextRules(),after=spells(d),paused=before.filter(k=>!after.includes(k));
  const items=d.bag.filter(x=>!enabled(d,x.pack)).map(x=>x.name);
  const effects=unique([...d.features.filter(x=>!featOn(d,x)),...d.careers.filter(q=>q.path&&!activeBranch(d,q)).map(q=>q.path),...(!raceOK(d)?[d.race]:[]),...(!activePage(d,d.bgPage)&&d.bgPage?[d.background]:[]),...assignedOptions(d).filter(t=>!optionActive(d,t)).map(t=>t.name),...items,...d.careers.filter(q=>!jobOn(d,q.job)).map(q=>q.job),...paused.map(k=>spellDef(c,k).name)]);
  $('#impact').innerHTML=panel(roll('可用法术',before.length+' → '+after.length)+roll('普通法术位',caps(d).join(' / ')||'无')+hint(effects.length?'暂停 '+esc(effects.slice(0,6).join('、'))+(effects.length>6?' 等 '+effects.length+' 项':'')+'，保留记录和已用次数。':'关闭扩展会暂停效果，保留已有记录。'))
 }
}
function nextRules(){
 const d=clone(c),on=new Set(getAll('modules'));
 d.version=$('#year').selectedIndex?'2024':'2014';
 d.disabled=modulesOf(d).map(x=>x[0]).filter(id=>!on.has(id));reconcile(d,c);return d
}
function matchSource(q,r){return matchTerms(findTerms(q),r.id,searchKey([r.name,r.search,r.code,r.group].join(' ')))}
const labelOf=(d,page)=>tagLine(namedPack(pagePack(page)),activePage(d,page)?'':'暂停');
function pickBackground(d){
 const rows=atlas.backgrounds.filter(t=>activePage(d,t.page)).map(t=>({...t,pack:pagePack(t.page),book:namedPack(pagePack(t.page)),en:t.title,selected:t.page===d.bgPage&&t.name===d.background,icon:'users-round',meta:tagLine(shortPack(pagePack(t.page)),t.skills),sub:tagLine(t.feat,t.tools),search:t.attrs}));
 pickRows({title:'选择背景',rows,filters:[['全部规则书','book']],placeholder:'背景、技能、专长或自定义名称',
 content:t=>backgroundInfo(d,t)+pageButton(t.page),actions:t=>block('pickAccept','选择此背景'),
 footer:q=>q?q.length<=40?block('pickOther','使用自定义背景「'+esc(q)+'」','alt'):'':block('pickOther','不设背景','alt'),
 choose:(r,q)=>{originChange(d,r||{name:q||''});$('#background').value=d.background;$('#max').value=d.max;refreshDraft()}})
}
function backgroundInfo(d,t){
 if(!t)return '';
 return '<div class="caption">'+esc(labelOf(d,t.page))+'</div>'+panel([['属性',t.attrs],['技能',t.skills],['工具',t.tools],['语言',t.languages],['专长',t.feat],['特性',t.feature]].filter(([,s])=>s).map(([label,s])=>roll(label,esc(s))).join(''))+(t.note?hint(esc(t.note)):'')
}
function originPanel(d){
 const b=originOf(d);if(!b)return '';
 const feat=backgroundFeat(d);
 return '<details class="featureLine"><summary>'+esc(b.name)+' · '+esc(shortPack(pagePack(b.page)))+(activePage(d,b.page)?'':' · 暂停')+'</summary>'+backgroundInfo(d,b)+(feat?'<b>'+esc(feat.name)+'</b><p class="readable">'+esc(feat.note)+'</p>':'')+pageButton(b.page)+'</details>'
}
function branchBrief(d,j,k){
 if(!k)return '';
 const doc=pathData(d,j,k);
 if(!doc)return pathNote(d,k)||'';
 return doc.levels.slice(0,5).map(([n,s])=>n+' 级 '+s).join(' · ')||pathNote(d,k)||''
}
function levelRows(d,t,n,only=false){
 if(!t)return '';
 const rows=t.levels.filter(([lv])=>!only||lv===n);
 return rows.map(([level,name,hint])=>'<div class="levelNote'+(level>n?' future':'')+'"><b>'+level+' 级　'+esc(name)+'</b>'+(hint?'<p>'+esc(hint)+'</p>':'')+'</div>').join('')
}
function previewBranch(d,j,n,advance){
 const q=d.careers.find(x=>x.job===j),t=pathData(d,j,q.path),base=classDoc(d,j);
 return (t?'<div class="caption">'+esc(labelOf(d,t.page))+'</div>':'')+(advance?levelRows(d,base,n,true):'')+(t?'<details class="reference" open><summary>'+esc(t.name)+' · 等级特性</summary>'+levelRows(d,t,n)+pageButton(t.page)+'</details>':hint(esc(branchBrief(d,j,q.path))))
}

function classDoc(d,j){
 const list=classTable.get(j)||[];
 return list.find(x=>activePage(d,x.page)&&coreYear(pagePack(x.page)))||list.find(x=>activePage(d,x.page))||list[0]
}
function pathTools(d){
 const entries=d.careers.map((q,i)=>{
  const base=classDoc(d,q.job),t=pathData(d,q.job,q.path);
  const name=q.path?branchLabel(d,q.job,q.path):'选择子职';
  const on=activeBranch(d,q),start=pathLevel({...d,job:q.job});
  const label=on?q.level<start?start+' 级生效':'':q.path?'暂停':'';
  return row('branch:'+i,'git-branch',jobAlias(q.job)+' '+q.level+' 级',tagLine(name,label))+
   (base?'<details class="featureLine"><summary>职业特性 · '+esc(shortPack(pagePack(base.page)))+'</summary>'+levelRows(d,base,q.level)+pageButton(base.page)+'</details>':'')+
   (t?'<details class="featureLine"><summary>'+esc(t.name)+' · 子职特性</summary>'+levelRows(d,t,q.level)+pageButton(t.page)+'</details>':'')
 }).join('');
 const picks=[];
 for(const q of jobsOf(d)){
  const p=q.pathDoc;if(!p?.variant)continue;
  const chosen=p.variant[d.branchChoice?.[p.page]];
  picks.push(row('grantChoice:'+p.page,'book-open',p.name+' · '+(p.name==='大地结社'?'地形':'法术分支'),chosen?chosen[0]:'选择后获得对应的常备法术'))
 }
 if(pathIs(d,4999))picks.push(row('songSkill','award','战歌训练',d.songSkill||'选择一项技能熟练'));
 if(pathIs(d,4997)){
  const [name,res,en]=atlas.scions[d.scion??0];picks.push(row('scion','moon','敬怖之忠',tagLine(name,res+'抗性',canon(d,atlasSpell(d,en))?.name)))
 }
 if(pathIs(d,3458))picks.push(row('vestige','sparkles','契灵法术',atlas.vestige[d.vestige??0][0]));
 if(pathIs(d,3457)&&jobLevel(d,'武僧')>=6)picks.push(row('kiTrade','sparkles','秘法武功','法术位与功力转换'));
 bookSettings(d).forEach((s,i)=>{
  if(s.list.length>1)picks.push(row('setting:'+i,'award',s.name,s.value||'选择'))
  else if(s.value)picks.push('<div class="pad">'+esc(tagLine(s.name,s.value))+'</div>')
 });
 optionSpellChoices(d).forEach((t,i)=>{
  const labels=(d.featureChoices?.[t.id]||[]).map(k=>spellDef(d,k).name+(!choiceSupports(d,t,k)?'（需重选）':!checkPack(d,k)?'（暂停）':''));
  picks.push(row('featureSpells:'+i,'book-open',t.name,labels.join('、')||'选择 '+t.count+' 道法术'))
 });
 const picked=assignedOptions(d).map((t,i)=>'<div class="picked"><details><summary><b>'+esc(t.name)+'</b><span class="sub">'+esc(tagLine(t.category,shortPack(t.pack),optionActive(d,t)?'':'暂停'))+'</span></summary><p class="readable">'+esc(optionNote(d,t))+'</p>'+pageButton(t.page)+'</details>'+ib('forgetOption:'+i,'minus','移除'+t.name)+'</div>').join('');
 const avail=classOptions.filter(t=>optionActive(d,t)),titles=unique(avail.map(t=>t.category));
 if(titles.length)picks.push(row('classOption','search','选择职业能力',titles.join('、')));
 return section('职业与子职')+card(entries)+((picks.length||picked)?section('职业选项')+card(picks.join('')+picked):'')
}
function takeOption(d,t){
 if(!t||!optionActive(d,t))return notify('请先核对职业、等级和书目');
 if((d.classOptions||[]).includes(t.id))return;
 commit('获得'+t.category+' · '+t.name,()=>{(d.classOptions??=[]).push(t.id)})
}
function optionPicker(){
 const rows=classOptions.filter(t=>jobLevel(c,t.job)&&enabled(c,t.pack)&&canOfferOption(c,t)).map(t=>({...t,selected:c.classOptions?.includes(t.id),meta:tagLine(jobAlias(t.job),t.category,shortPack(t.pack)),sub:t.need,book:namedPack(t.pack),icon:'sparkles',badge:optionActive(c,t)?'':'缺条件'}));
 const num=2+[7,10,15,18].filter(n=>n<=jobLevel(c,'战士')).length;
 const selected=assignedOptions(c).filter(t=>t.page===3456).length;
 pickRows({title:'选择职业能力',rows,summary:pathIs(c,3456)?'奥术射击 '+selected+' / '+num:'',filters:[['全部类别','category'],['全部书目','book']],placeholder:'名称、职业或规则书简称',
 content:t=>hint(esc(t.meta))+(t.need?hint('前提 · '+esc(t.need)):'')+'<p class="readable">'+esc(optionNote(c,t))+'</p>'+pageButton(t.page),
 actions:t=>block('pickAccept',t.selected?'已拥有':!optionActive(c,t)?'未达到等级':t.page===3456&&selected>=num?'射击技巧已选满':'添加'+esc(t.category),'',t.selected||!optionActive(c,t)||t.page===3456&&selected>=num),
 choose:t=>takeOption(c,t)})
}
function choosePathSetting(key){
 const list=key==='scion'?atlas.scions.map(([name,res,en])=>({name,meta:tagLine(res+'抗性',canon(c,atlasSpell(c,en))?.name,'智力')})):key==='vestige'?atlas.vestige.map(([name,l])=>({name,meta:l.filter(([n])=>jobLevel(c,'邪术师')>=n).map(([,s])=>canon(c,atlasSpell(c,s))?.name||s).join('、')})):['体操','运动','表演','游说'].map(name=>({name,meta:abilities[statFor[skillNames.indexOf(name)]]+'检定 · 获得熟练'}));
 const title=({scion:'敬怖之忠',vestige:'契灵法术',songSkill:'战歌训练'})[key];
 const rows=list.map((r,i)=>({...r,value:key==='songSkill'?r.name:i,selected:key==='songSkill'?r.name===c[key]:i===(c[key]??0)}));
 pickRows({title,rows,choose:r=>commit(title+' · '+r.name,()=>{c[key]=r.value})})
}
function featureSpells(i){
 const t=optionSpellChoices(c)[i],chosen=new Set((c.featureChoices?.[t.id]||[]).filter(k=>choiceSupports(c,t,k)));
 const rows=allSpells(c).filter(k=>choiceSupports(c,t,k)&&(checkPack(c,k)||chosen.has(k))).map(k=>{
  const v=spellDef(c,k);return {k,name:v.name,pic:v.pic,en:v.title,pack:v.extra,meta:tagLine(rings[v.level],v.school,v.time,shortPack(pagePack(v.page))),selected:chosen.has(k)}
 });
 pickRows({title:t.name,rows,toggle:r=>{
  if(chosen.has(r.k))chosen.delete(r.k);
  else if(t.count===1){chosen.clear();rows.forEach(z=>z.selected=false);chosen.add(r.k)}
  else if(chosen.size<t.count)chosen.add(r.k);
  r.selected=chosen.has(r.k)
 },footer:()=>block('pickAccept','保存选择 · '+chosen.size+' / '+t.count),choose:()=>commit(t.name+' · '+([...chosen].map(k=>spellDef(c,k).name).join('、')||'已清空'),()=>{(c.featureChoices??={})[t.id]=[...chosen]})})
}
function pageButton(n,anchor=''){
 const ref=atlas.pages[n];if(!ref)return '';
 return '<button type="button" data-act="openPage:'+Number(n)+'" data-anchor="'+esc(anchor)+'" class="sourceLink">'+ico('book-open')+'<span>'+esc(tagLine(shortPack(ref[0]),ref[1]))+'</span>'+ico('arrow-up-right')+'</button>'
}
function openPage(i,anchor){
 const ref=atlas.pages[i];if(!ref?.[3])return;
 const path=ref[3].split('/').map(encodeURIComponent).join('/');
 const url='https://5echm.kagangtuya.top/topics/'+path+(anchor?'#'+encodeURIComponent(anchor):'');
 if(window.Travel?.openRule){Travel.openRule(url);return}
 window.open(url,'_blank','noopener,noreferrer')
}
function atlasInfo(r){
 const {t,kind,page,pack}=r,b=sourceById[pack];
 let html='<div class="caption">'+esc(tagLine(kind,namedPack(pack),enabled(c,pack)?'':'本卡未启用'))+'</div>';
 const text=s=>s?'<p class="readable">'+esc(s)+'</p>':'';
 if(kind==='规则书'){
  html+=hint(esc(tagLine(playerTerms[pack],b.group,b.rev,b.partial?'来源标记为未完结':'')))+panel(roll('目录条目',packStats[pack]?.目录||0)+hint(esc(bookSummary(pack,16))));
  if(pack==='frh'||pack==='fra')html+=hint('FR书 · 《费伦英雄》可搜 FRH 或 FRHoF，《费伦冒险》可搜 FRA 或 FRAiF。');
  if(pack==='au')html+=hint('AU · 启封奥秘。UA 是独立的试玩系列，需按篇启用。');
  return html
 }
 if(kind==='速查'){
  html+=section(esc(tagLine(t.category,b.rev)))+text(t.note)
 }else if(kind==='法术'){
  const v=canon({...c,version:coreYear(pack)||c.version},t.id);
  html+=hint(esc(tagLine(rings[t.level],t.school,t.time,t.range,t.duration,t.parts)))+text(t.description||v?.description)+hint(esc(t.classes.map(jobAlias).join('、')));
  if(t.formula)html+=panel(roll('基础公式',esc(t.formula.replace('M','施法调整值'))))
 }else if(kind==='子职'||kind==='职业'){
  html+=hint(esc(jobAlias(t.job)))+levelRows(c,t,jobLevel(c,t.job));
  const list=rows=>rows.map(([level,en])=>level+' · '+(canon(c,atlasSpell(c,en,pack))?.name||en)).join('、');
  if(t.grant?.length)html+=section('常备 / 额外法术 · 职业等级')+text(list(t.grant));
  if(t.expanded?.length)html+=section('扩展法表 · 环阶')+text(list(t.expanded));
  for(const [option,spells] of (t.variant||[]))html+=section(esc(option))+text(list(spells))
 }else if(kind==='生物'){
  html+=hint(esc(tagLine(t.size,t.type,t.cr!=null?'CR '+t.cr:'',t.legend?'传奇':'')));
  if(t.hp||t.ac)html+=panel(roll('护甲等级',esc(t.ac??'—'))+roll('生命值',esc(t.hp??'—'))+roll('先攻',esc(t.ini??'—'))+roll('速度',esc(t.speed??'—')));
  if(t.stats)html+='<div class="monsterStats">'+t.stats.map((s,i)=>'<div>'+abilities[i]+'<b>'+esc(s)+'</b>'+signed(Math.floor((Number(s)-10)/2))+'</div>').join('')+'</div>';
  if(t.actions?.length)html+=section('特性与动作')+text(t.actions.join('、'))
 }else if(kind==='背景')html=backgroundInfo(c,t);
 else if(kind==='种族')html+=text(tagLine(t.size,t.speed?t.speed+' 尺':'',t.dark?'黑暗视觉 '+t.dark+' 尺':'',t.resist?.join('、')))+text(t.tags?.join('、'));
 else if(kind==='目录')html+=text(t.section||t.name);
 else if(kind==='职业选项')html+=text(tagLine(t.category,jobAlias(t.job),t.need))+text(optionNote(c,t));
 else if(kind==='魔法物品'||kind==='装备')html+=text(tagLine(t.kind,t.base,t.rarity,t.need&&'同调 · '+t.need))+text(t.note)+text(t.capacity?'充能 '+t.capacity+(t.dawn?' · 黎明恢复 '+t.dawn:''):'');
 else html+=text(tagLine(t.type,t.need))+text(t.note);
 return html+pageButton(page,t.anchor)
}

function openShelf(id='',prior){
 const rows=[],enabledHere=new Set(atlas.books.filter(t=>enabled(c,t.id)).map(t=>t.id));
 const showItems=tab!==-1&&!$('#sourceForm');
 const docs=id?[]:[...atlas.books].sort((a,b)=>(quickPacks.indexOf(a.id)+1||100)-(quickPacks.indexOf(b.id)+1||100));
 const add=(t,kind,page,name,desc,pack=pagePack(page))=>{
  if(id&&pack!==id)return;
  const book=namedPack(pack),on=enabledHere.has(pack);
  rows.push({name,t,page,kind,pack,book,en:t.title||t.en,search:[t.job,t.alias,t.category,t.type,t.key,t.feat,t.skills,t.tags?.join(' '),t.school,t.classes?.join(' '),t.section].filter(Boolean).join(' '),
   meta:tagLine(!id?shortPack(pack):'',kind==='规则书'?t.group:kind,desc),badge:on?'':coreYear(pack)||'未启用',icon:kind==='生物'?'swords':kind==='规则书'?'library':kind==='法术'?'sparkles':'book-open'})
 };
 for(const t of docs)add(t,'规则书',0,t.name,playerTerms[t.id]||t.rev,t.id);
 for(const [kind,records] of indexTables)for(const t of (kind==='速查'&&!id?[...records].sort((u,v)=>Number(activePage(c,v.page))-Number(activePage(c,u.page))):records)){
  if(id&&pagePack(t.page)!==id)continue;
  const desc=kind==='法术'?tagLine(rings[t.level],t.school):kind==='生物'?tagLine(t.type,t.cr==null?'':'CR '+t.cr):kind==='子职'?jobAlias(t.job):t.category||t.kind||t.type||t.feat;
  add(t,kind,t.page,t.name||jobAlias(t.job),desc)
 }
 for(const [n,[pack,name,section]] of Object.entries(atlas.pages))if(!id||pack===id)add({section,name,page:+n},'目录',+n,name,section);
 const actions=r=>{
  if(r.kind==='规则书')return block('pickAccept','查看书内条目');
  
  if(!showItems)return block('pickBack','返回目录','alt');
  if(!enabledHere.has(r.pack))return block('pickAccept','切换本卡规则','alt');
  const action=({'法术':'习得与来源','专长':'选择专长','子职':'前往子职选择','职业选项':'选择职业能力','魔法物品':'查看并加入背包','装备':'查看并加入背包','种族':'编辑角色起源','背景':'编辑角色起源'})[r.kind];
  return action?block('pickAccept',action):block('pickBack','返回目录','alt')
 };
 const title=id?namedPack(id):'规则库';
 const filters=[['所有类别','kind']];if(!id)filters.push(['全部书目','book']);
 const foot=()=>id&&(!$('#sourceForm')||prior)?block('pickOther',prior?'返回搜索结果':'全部规则书','alt'):!id&&!$('#sourceForm')?buttons(block('pickOther','SRD 原文','alt'),block('legacyCredit','资料与许可','alt')):'';
 const config={title,rows,placeholder:id?'在这本书内搜索':'书名、简称、条目或英文名',filters,footer:foot,detailTitle:'规则速查',content:atlasInfo,actions,
 choose:(r,arg,_,current)=>{
  if(!r)return id?openShelf('',prior):openRefs(0);
  if(r.kind==='规则书')return openShelf(r.pack,current);
  if(!enabledHere.has(r.pack))return ruleSheet();
  const t=r.t;
  if(r.kind==='法术')return manage(t.id);
  if(r.kind==='魔法物品'||r.kind==='装备')return pickItems(r.kind==='魔法物品',{atlasPage:r.page,name:t.name,en:t.title});
  if(r.kind==='专长'){
   const f=allTalents.find(x=>x.page===r.page&&[x.key,x.name,x.alias].includes(t.name));
   return talentsPicker(c,k=>commit('获得专长 · '+k.name,()=>toggleTalent(c,k,true)),f?.key||t.key)
  }
  if(r.kind==='子职')return c.careers.some(q=>q.job===t.job)?jobSheet(t.job,false,t.key):advanceSheet();
  if(r.kind==='职业选项')return optionPicker();
  if(['种族','背景'].includes(r.kind)){editor(true);return r.kind==='种族'?editChoice('draftRace'):pickBackground(draft)}
 }};
 pickRows(config);
 if(!id&&prior){$('#pickQuery').value=prior.q;const selects=[...pickDialog.querySelectorAll('select')];selects.forEach((s,i)=>s.value=prior.filter[i]||'');paintPicks()}
}
function sheetSourceButton(act,i,el){
 if(act==='openPage'){openPage(i,el.dataset.anchor);return true}
 if(act==='atlas'){openShelf();return true}
 return false
}
function shelfClick(a,i,j,el){
 if(a==='dying'){deathSheet();return true}
 if(handleDying(a)||sheetSourceButton(a,i,el))return true;
 switch(a){
 case 'songSkill':case 'scion':case 'vestige':choosePathSetting(a);break;
 case 'grantChoice':{
  const p=atlas.paths.find(t=>t.page===i);
  pickRows({title:p.name+' · 法术分支',rows:p.variant.map(([name,spells],n)=>({name,n,selected:n===c.branchChoice?.[i],
   meta:spells.map(([lvl,title])=>lvl+' 级 '+(canon(c,atlasSpell(c,title,pagePack(i)))?.name||title)).join('、')})),choose:r=>commit(p.name+' · '+r.name,()=>{(c.branchChoice??={})[i]=r.n})});break
 }
 case 'featureSpells':featureSpells(i);break;
 case 'classOption':optionPicker();break;
 case 'setting':{
  const s=bookSettings(c)[i];
  pickRows({title:s.name,rows:s.list.map(name=>({name,selected:name===s.value})),choose:r=>commit(s.name+' · '+r.name,()=>{(c.featureSettings??={})[s.id]=r.name})});break
 }
 case 'forgetOption':commit('移除能力 · '+optionsById.get(c.classOptions[i]).name,()=>c.classOptions.splice(i,1));break;
 case 'kiTrade':kiTrade();break;
 case 'convertKi':convertKi(i,j);break;
 case 'dawn':dawnSheet(i);break;
 case 'evolve':evolutionSheet(i);break;
 case 'recoverDawn':recoverDawn(i);break;
 case 'changeTier':changeTier(i,j);break;
 default:return false
 }
 return true
}
function kiTrade(){
 const n=jobLevel(c,'武僧'),r=resources(c).find(r=>r.id==='ki');
 if(!r||!pathIs(c,3457)||n<6)return;
 const a=slotLimit(c),choices=a.slice(0,atlas.monkRestore.length).map((num,i)=>{
  const j=i+1,[cost,min]=atlas.monkRestore[i];
  return section(rings[j]+' · 剩余 '+c.slots[i]+' / '+num)+buttons(block('convertKi:'+i+':1','恢复 '+j+' 功力','alt',!c.slots[i]||r.left===r.max),block('convertKi:'+i+':0','花 '+cost+' 功力恢复一枚','alt',n<min||c.slots[i]===num||r.left<cost))
 }).join('');
 show('秘法武功',panel(roll('功力',r.left+' / '+r.max))+hint('恢复法术位仅限短休或运转周天时，依当次条件使用。')+choices+pageButton(3457))
}
function convertKi(i,toKi){
 const r=resources(c).find(r=>r.id==='ki'),[cost,min]=atlas.monkRestore[i];
 if(!pathIs(c,3457)||!r)return;
 if(toKi&&c.slots[i]>0&&r.left<r.max)commit('秘法武功 · 消耗一枚'+rings[i+1]+'法术位',()=>{c.slots[i]--;c.spent.ki=Math.max(0,c.spent.ki-i-1)});
 if(!toKi&&jobLevel(c,'武僧')>=min&&r.left>=cost&&c.slots[i]<caps(c)[i])commit('秘法武功 · 恢复一枚'+rings[i+1]+'法术位',()=>{c.slots[i]++;c.spent.ki=(c.spent.ki||0)+cost})
}

function dawnSheet(i){
 const x=c.bag[i],{min,max}=dawnRules(x),missing=x.capacity-x.charges;
 const daily=c.sources.filter(s=>s.itemId===x.uid&&s.daily&&s.daily<=x.tier&&s.left<s.max);
 show('黎明恢复',hint(esc(x.name))+(x.capacity?panel(roll('当前充能',x.charges+' / '+x.capacity)+roll('恢复量',esc(x.dawn))):'')+
 (daily.length?hint('恢复 '+esc(daily.map(s=>spellDef(c,s.k).name).join('、'))):'')+
 (min!==max&&missing?num('投 '+x.dawn+' 后的总值','rechargeAmount','',min,max):'')+
 buttons(block('recoverDawn:'+i,'确认恢复','',!enabled(c,x.pack)||!x.count||!missing&&!daily.length)))
}
function recoverDawn(i){
 const x=c.bag[i],{min}=dawnRules(x);
 if($('#rechargeAmount')&&!$('#rechargeAmount').reportValidity())return;
 const n=$('#rechargeAmount')?integer('rechargeAmount'):min;
 commit(x.name+' · 黎明恢复',()=>recoverItem(c,x,n));itemOverview(i)
}
function evolutionSheet(i){
 const x=c.bag[i];
 if(!x.tier||!Object.hasOwn(growth,x.magicKey))return;
 show(x.name,section('物品成长')+card(growth[x.magicKey].map((note,j)=>row('changeTier:'+i+':'+(j+1),x.tier===j+1?'check':'sparkles',tierLabels[j],note)).join(''))+pageButton(x.atlasPage,x.anchor))
}
function changeTier(i,n){
 const x=c.bag[i];if(!x.tier||!enabled(c,x.pack))return;
 commit(x.name+' · '+tierLabels[n-1],()=>{applyTier(x,n);applyDailyPowers(c,x)});itemOverview(i)
}
function extraItemTools(x,i){
 const abled=enabled(c,x.pack);
 return (x.tier?buttons(block('evolve:'+i,'调整成长阶段 · '+esc(x.rarity),'alt',!abled)):'')+
  (x.dawn?buttons(block('dawn:'+i,'黎明恢复 · '+esc(x.dawn),'alt',!abled||!x.count)):'')+pageButton(x.atlasPage,x.anchor)
}
function shotTools(k){
 if(!pathIs(c,3456)||!arm(c,k)?.ranged)return '';
 const opts=assignedOptions(c).filter(t=>optionActive(c,t)&&t.page===3456),use=atlasResources(c).find(t=>t.id==='doc3456');
 if(!opts.length)return buttons(block('classOption','选择奥术射击','alt'));
 if(!use.left)return hint('奥术射击已用完。');
 return select('奥术射击 · 剩余 '+use.left,'shotPick',['普通攻击',...opts.map(t=>t.name)])+'<div id="shotRoll"></div>'
}
function bindShots(){
 const el=$('#shotPick');if(!el)return;
 const info=$('#weaponRolls'),label=sheet.querySelector('[data-act^="cast:"]'),base=label.textContent;
 el.onchange=()=>{
  const name=el.value,override=['穿梭弹','追踪弹'].includes(name);
  const note=optionNote(c,{page:3456,name})||'';
  $('#shotRoll').innerHTML=el.selectedIndex?panel(roll('射击豁免 DC',8+prof(c)+mod(c,3))+hint(esc(note))):'';
  if(info)info.querySelector('.roll').hidden=override;
  label.textContent=el.selectedIndex?'记录'+name+' · 消耗 1 次':base
 }
}
function recordAttack(i){
 const shot=$('#shotPick')?.selectedIndex?val('shotPick'):'';
 if(shot&&!atlasResources(c).some(t=>t.id==='doc3456'&&t.left))return;
 commit(guide(c,i).name+' · '+(shot||'攻击'),()=>{if(shot)spend('doc3456')},'weapon')
}
function castExtras(d,v,g,opt){
 if(!opt)return '';
 const list=hdEffects(d,v,g,opt.slot),hd=list.length&&d.hd?'<details class="castChoice"><summary>'+esc(list.map(t=>t[0]).join(' / '))+' · 可用生命骰</summary>'+
 select('选择效果','augment',['不使用',...list.map(t=>t[0])])+'<div id="diceOption" hidden><div class="grid">'+Object.keys(d.dice).filter(s=>d.dice[s]).map(s=>num('d'+s+' · 剩 '+d.dice[s],'burn'+s,0,0,Math.min(2,d.dice[s]))).join('')+'</div><div id="burnPreview"></div><div id="healingAmount"></div></div></details>':'';
 const circle=enabled(d,'frh')&&opt.slot&&v.level>0&&(v.time==='动作'||/分钟|小时/.test(v.time));
 const alliance=circle?'<details class="castChoice"><summary>结阵魔法 · FR</summary>'+
 select('本次强化','circleKind',['不结阵','共同专注','延长射程','扩大区域','保护区域','延长持续时间','分担材料',...(v.name==='咒火风暴'?['咒火风暴强化']:[])])+
 '<div id="circleBlock" hidden>'+num('协助者人数','helpers',1,1,999)+hint('协助者的资源由各自角色记录。')+'<div id="circleText"></div>'+pageButton(5043)+'</div></details>':'';
 const recharge=v.name==='魔邓肯冥思术'?'<details class="castChoice"><summary>恢复法术位</summary><div class="grid">'+caps(d).slice(0,opt.ring>=8?4:opt.ring>=6?3:2).map((n,i)=>n>d.slots[i]?num(rings[i+1]+' · 缺 '+(n-d.slots[i]),'meditation'+i,0,0,Math.min(2,n-d.slots[i])):'').join('')+'</div>'+hint('合计最多两枚。')+'</details>':'';
 return hd+recharge+alliance
}
function bonusSelection(d,v,g,opt){
 const result={dice:{},num:0,log:'',valid:true};
 if(!$('#augment')?.selectedIndex)return result;
 const t=hdEffects(d,v,g,opt.slot)[$('#augment').selectedIndex-1];
 if(!t)return null;
 const chunks=[];let max=0;
 for(const size of Object.keys(d.dice))if($('#burn'+size)){
  const n=integer('burn'+size);if(!Number.isInteger(n)||n<0||n>d.dice[size])return null;
  if(n){chunks.push(n+'d'+size);result.num+=n;max+=n*size;result.dice[size]=n}
 }
 const dice=chunks.join(' + ');
 result.valid=result.num>=1&&result.num<=2;
 result.heal=!!t[2];result.min=result.num+opt.ring;result.max=max+opt.ring;
 result.log=result.valid?' · '+t[0]+' · '+t[1]+' + '+dice+(t[2]?' + '+opt.ring:''):'';
 return result
}
function circleEffect(d,v,opt,kind,n){
 const seats=n>=7?2:n>=4?1:0,span=['1 小时','8 小时','24 小时'][seats],r=[40,60,100][seats],m=Number(v.range.match(/^\d+/)?.[0]);
 const key=$('#srcIndex')?sourcesFor(d,+$('#srcIndex').dataset.key)[integer('srcIndex')]:null;
 const stat=key?.ability??profile(d).magic??3;
 return ({
  '共同专注':v.focus?'失去专注时由符合条件的协助者接续。':'此法术无需专注。',
  '延长射程':m>=5?('射程 '+Math.min(5280,m+1000*n)+' 尺，至多 1 英里。'):'仅适用于射程至少 5 尺的法术。',
  '扩大区域':'选择一个适用的区域维度，增加 '+n*10+' 尺。',
  '保护区域':'可保护 '+Math.max(1,n+mod(d,stat))+' 个边长 5 尺的立方区域。',
  '延长持续时间':'至少持续 1 分钟才适用。每位协助者消耗一个法术位，持续时间为 '+span+'。',
  '分担材料':n>=v.level?'对施法时消耗的材料，价值可减少 '+n*50+' GP。':'协助者至少 '+v.level+' 人。',
  '咒火风暴强化':'柱形半径 '+r+' 尺，高 '+r+' 尺，持续 '+span+'。'
 })[kind]||''
}
function bindCastExtras(d,v,g,opt){
 const aug=$('#augment'),circle=$('#circleKind');
 if(aug){
  const update=()=>{
   $('#diceOption').hidden=!aug.selectedIndex;
   const x=bonusSelection(d,v,g,opt);
   $('#burnPreview').innerHTML=hint(x?.valid?esc(x.log.slice(3)):'每次选 1 或 2 枚生命骰，确认施放后扣除。');
   $('#healingAmount').innerHTML=x?.valid&&x.heal?num('含环阶的治疗总值','burnHeal','',x.min,x.max):''
  };
  aug.onchange=update;for(const input of sheet.querySelectorAll('input[id^="burn"]'))input.oninput=update
 }
 if(circle){
  const update=()=>{$('#circleBlock').hidden=!circle.selectedIndex;$('#circleText').innerHTML=hint(esc(circleEffect(d,v,opt,circle.value,clamp(integer('helpers'),1,999))))};
  circle.onchange=update;$('#helpers').oninput=update
 }
}
function readCastExtras(d,v,opt){
 const g=combinedGuide(d,Number($('#srcIndex').dataset.key),opt.ring,false,sourcesFor(d,+$('#srcIndex').dataset.key)[integer('srcIndex')]);
 const x=bonusSelection(d,v,g,opt);
 if(!x?.valid){const bad=sheet.querySelector('input[id^="burn"]');if(bad)invalid(bad.id,'一共选择 1 或 2 枚生命骰');return}
 if(x.heal&&!$('#burnHeal')?.reportValidity())return;
 const heal=x.heal?integer('burnHeal'):0;
 const med=caps(d).map((n,i)=>$('#meditation'+i)?integer('meditation'+i):0);
 const count=med.reduce((a,b)=>a+b,0);
 if(count>2||med.some((n,i)=>!Number.isInteger(n)||n<0||n>caps(d)[i]-d.slots[i])){invalid(sheet.querySelector('input[id^="meditation"]').id,'不可超出法术位上限，且最多恢复两枚');return}
 let note='';
 if($('#circleKind')?.selectedIndex){
  if(!$('#helpers').reportValidity())return;
  note=' · '+val('circleKind')+'（'+integer('helpers')+' 人协助）'
 }
 return {log:x.log+note+(heal?' · 恢复 '+heal:'')+(count?' · 恢复法术位 '+count+' 枚':''),run(){
  consumeDice(d,x.dice);if(heal)d.hp=Math.min(d.max,d.hp+heal);med.forEach((n,i)=>d.slots[i]+=n)
 }}
}

function deathLine(d){
 if(d.hp>0)return '';
 const {good,bad}=d.dying||{good:0,bad:0};
 const dots=n=>'●'.repeat(n)+'○'.repeat(3-n);
 return btn('dying','<b>'+(bad===3?'已死亡':good===3?'伤势稳定':'死亡豁免')+'</b><span>成功 '+dots(good)+'</span><span>失败 '+dots(bad)+'</span>'+ico('chevron-right'),'deathLine')
}
function deathSheet(){
 const {good,bad}=c.dying||{good:0,bad:0},end=good>=3||bad>=3;
 const extra=equipmentBonus(c,'saveBonus')-checkPenalty(c);
 const pen=c.version==='2014'&&exhaustion(c)>=3?' · 劣势':'';
 const rollText='1d20'+(extra?' '+signed(extra):'')+(hasState(c,'祝福术')?' + 1d4':'')+pen;
 show('死亡豁免',panel(roll(end?'结果':'回合开始',bad===3?'死亡':good===3?'伤势稳定':rollText)+roll('成功',good+' / 3')+roll('失败',bad+' / 3'))+
 (end?hint(good===3?'暂时不用再投骰。受伤后会解除稳定。':'已记录结果，角色与物品仍保留。'):
 hint('总值至少 10 记一次成功。自然 1 和自然 20 单独处理。')+
 buttons(block('deathGood','成功'),block('deathBad','失败','alt'))+
 buttons(block('deathOne','自然 1 · 失败两次','alt'),block('deathWake','自然 20 · 回到 1 HP','alt')))+
 buttons(...(!end?[block('deathStable','稳定伤势','alt')]:[]),block('deathClear','重新记录','alt'))+pageButton(c.version==='2014'?5533:869))
}
function handleDying(a){
 const which=({deathGood:'good',deathBad:'bad',deathOne:'one',deathWake:'wake',deathStable:'stable',deathClear:'clear'})[a];
 if(!which||c.hp!==0)return false;
 const names={good:'成功一次',bad:'失败一次',one:'自然 1',wake:'自然 20 · 恢复 1 HP',stable:'稳定伤势',clear:'重新记录'};
 commit(()=> '死亡豁免 · '+names[which]+(c.dying?.bad===3?' · 死亡':c.dying?.good===3&&which!=='stable'?' · 稳定':''),()=>markDeath(c,which));return true
}
function statusHints(){
 const cond=getAll('cond');
 $('#exhaustChoice').hidden=!cond.includes('力竭');
 const info={'法师护甲':'未穿甲时，基础 AC 可按 13 + 敏捷调整值计算。','护盾术':'直到下回合开始，AC +5。','加速术':'速度翻倍，AC +2，敏捷豁免有优势。结束后留意迟缓。','虔诚护盾':'专注期间，目标 AC +2。','祝福术':'在攻击检定和豁免中额外加入 1d4。','剑歌':'依照本卡子职及装备条件应用剑歌加值。'};
 const notes=cond.map(x=>[x,Object.hasOwn(info,x)?info[x]:conditionText(c,x,integer('exhaustion'))]).filter(([,s])=>s);
 const lost=cond.includes('专注')&&incapacitated({...c,conditions:cond});
 $('#stateInfo').innerHTML=(lost?hint('失能或生命归零会结束专注。'):'')+notes.map(([x,s])=>'<div class="levelNote"><b>'+esc(x)+'</b><p>'+esc(s)+'</p></div>').join('')
}
