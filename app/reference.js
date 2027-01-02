const packSample={"format":"xinglv-pack-1","group":"自订扩展","spells":[{"name":"萤火弹","level":0,"school":"塑能","use":"攻击","time":"动作","range":"60 尺","mode":"法术攻击","formula":"1d6 火焰","description":"自订示例。命中后火星散落，目标发出微光直至你的下回合开始。","pic":65},{"name":"月光薄纱","level":1,"school":"幻术","use":"辅助","time":"动作","range":"触及","mode":"效果","formula":"隐匿检定 + 1d4","description":"自订示例。一名自愿生物的下一次隐匿检定获得加值，持续 1 分钟。","pic":98}]};
const attribution="行旅对公开规则做了中文翻译、节选、分类和计算适配，并非官方译本。英文资料来自 5e-bits/5e-database 与 Open5e，部分来源字段已校正。未收录所有商业扩展。\n\nhttps://github.com/5e-bits/5e-database\nhttps://github.com/open5e/open5e-api\n\nThis work includes material taken from the System Reference Document 5.1 (“SRD 5.1”) by Wizards of the Coast LLC and available at https://dnd.wizards.com/resources/systems-reference-document. The SRD 5.1 is licensed under the Creative Commons Attribution 4.0 International License available at https://creativecommons.org/licenses/by/4.0/legalcode.\n\nThis work includes material from the System Reference Document 5.2.1 (“SRD 5.2.1”) by Wizards of the Coast LLC, available at https://www.dndbeyond.com/srd. The SRD 5.2.1 is licensed under the Creative Commons Attribution 4.0 International License, available at https://creativecommons.org/licenses/by/4.0/";
function importSpells(pack){
 if(tab===-1){show('请选择角色',hint('请打开要使用扩展包的角色，再从属性特性中导入。'));return}
 try{
 const d=clone(c),b=d.book,list=pack.spells,group=pack.group;
 if(!Array.isArray(list)||!list.length||list.length>500||typeof group!=='string'||!group.trim()||['全部','未分组','＋ 新建分组'].includes(group))throw Error();
 if(!b.groups.includes(group))b.groups.push(group);
 let id=lastCustomId(d),count=0;
 for(const v of list){
 if(!v||typeof v!=='object'||Array.isArray(v))throw Error();
 if(Object.values(b.edits).some(e=>e.name===v.name&&e.level===v.level))continue;
 b.edits[++id]={pic:99,mode:'效果',formula:'',time:'动作',range:'自身',use:'辅助',...v,group:''};b.tags[id]=group;count++;
 }
 if(!validBook(d)||JSON.stringify(d).length>600000)throw Error();
 if(!count){show('已导入过',hint('这些法术已在当前角色的法术书里。'));return}
 commit('已加入 '+count+' 个法术 · '+group,()=>{c.book=b;tab=1;view={...newView(),scope:2,group};page.scrollTop=0});
 }catch{show('扩展包格式有误',hint('请核对模板中的分组、法术名称、学派和环阶。每包最多 500 个法术，当前法术书未改变。')+buttons(block('packFile','下载模板')))}
}
function spellSource(k){
 const v=canon(c,k);if(!v)return '';if(v.extra||v.atlas)return hint(esc(tagLine(bookOf(c,v.extra||pagePack(v.page)),v.title,v.duration,v.parts)))+hint(esc(v.classes.map(jobAlias).join('、')))+pageButton(v.page,v.anchor);
 const tag=[v.focus?'专注':'',v.ritual?'仪式':'',v.duration,v.parts].filter(Boolean).join(' · ');
 return '<details class="reference"><summary>'+esc(tag)+'<small>'+esc(v.title)+' · '+(edition(c).spells[k]?c.version:'其他版本')+' 原文</small></summary><p>'+esc(v.classes.join('、')+'\n\n'+v.full)+'</p></details>'+pageButton(v.page,v.anchor);
}
const groups=['职业','装备','魔法物品','状态','专长','背景','种族','种族特性'];
function refArticle(v){
 return '<details class="reference"><summary>'+esc((v.job?v.level+' 级 · ':'')+v.name)+'<small>'+esc([v.job,v.sub?'子职':'',v.title===v.name?'':v.title].filter(Boolean).join(' · '))+'</small></summary><p>'+esc(v.desc)+'</p></details>'
}
function referenceBlock(){
 const list=edition(c).refs.filter(x=>jobsOf(c).some(j=>j.job===x.job&&x.level<=j.level&&(!x.sub||hasPath(j)))).sort((a,b)=>a.level-b.level);
 return section('职业规则',small('atlas','library','规则库'))+'<details class="reference"><summary>'+careerLabel(c)+'（'+list.length+'）<small>含可选特性 · 英文原文</small></summary>'+list.map(refArticle).join('')+'</details>';
}
function openRefs(i){
 const selector=tab===-1?select('版本','refYear',['2014','2024'],c.version):'';
 show('规则库'+(tab===-1?'':' · '+c.version),'<div class="grid">'+selector+select('分类','refType',groups,groups[i])+'<div id="jobWrap">'+select('职业','refJob',Object.keys(profiles),c.job)+'</div></div>'+field('搜索条目','refSearch','','search','placeholder="输入中英文名称或关键词"')+'<div id="refList"></div>'+buttons(block('credit','资料来源与许可','alt')));
 const refresh=()=>{
 const year=$('#refYear')?val('refYear'):c.version,group=val('refType'),query=val('refSearch').toLowerCase();
 $('#jobWrap').hidden=group!=='职业';
 const list=data[year].refs.map((x,n)=>({...x,n,name:group==='魔法物品'&&x.group===group?magicTemplate({...c,version:year},x).name:x.name})).filter(x=>x.group===group&&(!x.job||x.job===val('refJob'))&&[x.name,x.title,x.desc].join(' ').toLowerCase().includes(query)).sort((a,b)=>a.level-b.level);
 const items=['装备','魔法物品'].includes(group);
  if(group==='专长'||group==='种族'){const d={...c,version:year};const rows=group==='专长'?featOptions(d):raceRows(d);
 const items=rows.filter(x=>[x.name,x.book,x.type,x.en,x.note,x.need].join(' ').toLowerCase().includes(query));
 $('#refList').innerHTML=hint(items.length+' 条 · '+year+' 版')+items.map(x=>'<details class="reference"><summary>'+esc(x.name)+'<small>'+esc(tagLine(x.type,x.book,x.speed?x.speed+' 尺':''))+'</small></summary>'+(x.need?hint('前提 · '+esc(x.need)):'')+'<p>'+esc(x.note)+'</p></details>').join('');return}
 $('#refList').innerHTML='<div class="between">'+hint(list.length+' 条 · '+year+' 版')+small('credit','info','来源')+'</div>'+list.map(x=>{
 if(!items)return refArticle(x);
 const a=data[year].arms[x.weapon];
 return '<details class="reference"><summary>'+esc(x.name)+'<small>'+esc(a?[a.dice,a.type,a.range].join(' · '):x.desc.split('\n')[0].slice(0,38))+'</small></summary><p>'+esc(x.desc)+'</p>'+(tab!==-1?block('bring:'+x.n,'加入背包','alt'):'')+'</details>'
 }).join('');
 };
 sheet.querySelectorAll('select,input').forEach(el=>el.oninput=refresh);refresh();
}
function referenceClick(a,i){
 switch(a){
 case 'refs':openRefs(i);break;
 case 'credit':show('资料来源与许可','<p class="legal">'+esc('中文名、分类与前提参照 5E 不全书（5echm.kagangtuya.top）。扩展选项含自编速记。\n\nExcel 空白模板采用悲灵制作的《DND5.5E 人物卡》v1.1.3（2024）。\n\n'+attribution+'\n\n'+data.license+'\n\n'+bfPages[0])+'</p>');break;
 case 'bring':{
 const x=edition(c).refs[i];pickItems(x.group==='魔法物品',x.group==='魔法物品'?magicTemplate(c,x):standardItem(c,x));break}

 case 'pack':show('导入法术扩展包',hint('导入到「'+esc(c.name)+'」的法术书，按包名分组。导入后可逐个选择准备状态。')+buttons(block('packFile','下载模板','alt'),block('import','选择 JSON 文件')));break;
 case 'packFile':download('pack');break;
 default:return false;
 }
 return true
}
