const newView=()=>({scope:0,ring:-1,school:'',use:'',group:'',by:0,query:'',edit:false});
let view=newView();
const byOptions=['环阶','学派','用途','自定义'];

function bookNumbers(){return '<div class="counts">'+c.careers.map((q,i)=>{
 const x=project(c,i);if(!jobOn(c,q.job)||profile(x).magic==null)return '';
 const t=counts(c,i),n=caps(x).length,quota=(a,b)=>'<b'+(a>b?' class="over"':'')+'>'+a+'/'+b+'</b>';
 return '<details><summary>'+q.job+' '+q.level+'　'+(byKnown(x)?'已知 '+quota(t.learned,t.known):'准备 '+quota(t.ready,t.prepared))+'　戏法 '+quota(t.tricks,t.cantrips)+'</summary><div class="sub">'+[abilities[profile(x).magic]+' · 攻击 '+signed(atk(x)+x.spellBonus)+' · DC '+(8+atk(x)),n?'最高'+rings[n]:'尚未解锁环阶',q.job==='法师'?'法术书 '+t.learned+' / 升级获得 '+t.known+'，可抄录':byKnown(x)?'已知即准备':fullList(x)?'已知范围为可选职业法表':'无独立已知上限','额外常备 '+t.fixed].join('<br>')+'</div></details>'
 }).join('')+btn('extraList','额外来源 '+c.sources.filter(s=>s.kind!=='物品').length+'　物品 '+c.sources.filter(s=>s.kind==='物品').length+ico('chevron-right'),'small')+'</div>'}
page.addEventListener('change',e=>{if(e.target.id==='catalogJob'){view.job=e.target.selectedIndex?e.target.value:'';view.ring=-1;render()}});


















function compactSlots(){
 if(!caps(c).length)return '';
 return '<div class="bookSlots">'+caps(c).map((n,i)=>!n?'':btn('slot:'+i,'<span>'+rings[i+1]+'</span><b>'+c.slots[i]+' / '+n+'</b>')).join('')+'</div>';
}
function getBookIds(){
 const q=view.query.trim().toLowerCase();
 const arr=view.scope===4?allSpells(c).concat(library(c).filter(k=>k>=1000)):view.scope===2&&view.job?classList({...c,job:view.job}):library(c);
 return arr.filter(k=>{if(!checkPack(c,k)&&!view.edit)return false;
 const v=spellDef(c,k);
 if(view.scope===0&&!activeSpell(c,k)||view.scope===1&&!knownSpell(c,k)||view.scope===3&&!c.fav.includes(k))return false;
 if(view.ring>=0&&v.level!==view.ring||view.school&&view.school!==v.school||view.use&&view.use!==v.use||view.group&&view.group!==v.group)return false;
 return !q||[v.name,v.title,...(v.classes||[]),v.focus?"专注":"",v.ritual?"仪式":"",v.school,v.use,v.group,v.description,rings[v.level],...(['幻术','变化'].includes(v.school)?['幻化']:[])].join(' ').toLowerCase().includes(q);
 }).sort((a,b)=>spellDef(c,a).level-spellDef(c,b).level);
}
function bookEntry(k){
 const v=spellDef(c,k),active=activeSpell(c,k),src=sourcesFor(c,k),status=src.length?src[0].why||'已学':'添加';
 const sub=[...(src.length?[src.length>1?src.length+' 个来源':src[0].name]:[]),view.by===0?'':rings[v.level],view.by===1?'':v.school+'系',view.by===2?'':v.use,view.by===3?'':v.group,v.focus?'专注':'',v.ritual?'仪式':''].filter(Boolean).map(esc).join(' · ');
 const main=btn((view.edit?'spellEdit:':active?'action:':'spellView:')+k,tile(v.pic)+'<div class="grow"><b>'+esc(v.name)+'</b>'+(c.fav.includes(k)?ico('star','pinned'):'')+'<div class="sub">'+sub+'</div></div>','flex grow entryMain');
 let trailing;
 if(view.edit){
 const label='来源';
 trailing=btn('prep:'+k,(active?ico('check'):'')+label,'quickPrep '+(active?'set':''),label+' '+v.name,false);
 }else{
 const g=guide(c,k),value=active?(g.rows[0][0]==='施放'?g.time:g.rows[0][1]):status;
 trailing=btn((active?'action:':'spellView:')+k,'<span class="'+(active?'formula':'caption')+'">'+esc(value)+'</span>'+ico('chevron-right','arrow'),'flex spellTail','查看'+v.name);
 }
 return '<div class="spellrow">'+main+trailing+'</div>';
}
function bookResults(){
 const sets=new Map();
 for(const k of getBookIds()){
 const v=spellDef(c,k),title=[rings[v.level],v.school+'系',v.use,v.group||'未分组'][view.by];
 if(!sets.has(title))sets.set(title,[]);sets.get(title).push(k);
 }
 if(!sets.size)return empty(profile(c).magic===null&&!library(c).length?'当前模板没有职业法术。':'没有符合条件的法术')+buttons(block('clearBook','查看法术库','alt'),block('spellEdit:-1','新增法术'));
 const ordered=[...sets];if(view.by===3)ordered.sort(([a],[b])=>Number(a==='未分组')-Number(b==='未分组'));
 return ordered.map(([name,ids])=>'<div class="spellHead"><b>'+esc(name)+'</b><span>'+ids.length+'</span><i></i></div>'+card(ids.map(bookEntry).join(''))).join('');
}
function magic(){
 const filters=[view.school&&view.school+'系',view.use,view.group].filter(Boolean);
 const scopes=['可施放','已知','职业法表','常用','全法术'];
 const high=view.scope===4||view.scope===2?9:Math.max(0,caps(c).length,...library(c).map(k=>spellDef(c,k).level));
 return header('法术书','<div class="flex">'+small('manageSpells',view.edit?'check':'pencil',view.edit?'完成':'编辑','rest')+ib('spellEdit:-1','plus','新增法术')+'</div>')+
 '<div class="wrap book">'+bookNumbers()+
  compactSlots()+pactCard()+
 '<div class="scope">'+scopes.map((s,i)=>btn('scope:'+i,s,i===view.scope?'chosen':'')).join('')+'</div>'+
  (view.scope===2?select('查找职业法表','catalogJob',['本卡全部',...Object.keys(profiles).filter(j=>jobOn(c,j))],view.job||'本卡全部'):'')+ '<div class="bsearch"><div>'+ico('search')+'<input type="search" id="findSpell" placeholder="搜索法术、效果或职业" value="'+esc(view.query)+'"></div>'+btn('spellFilters',ico('sliders-horizontal')+'筛选'+(filters.length?' '+filters.length:''),'flex')+'</div>'+
 '<div class="scrollrings">'+['全部',...rings.slice(0,high+1)].map((r,i)=>choice('bookRing:'+(i-1),r,view.ring===i-1)).join('')+'</div>'+
 '<div class="between groupline">'+btn('groupBy',ico('layout-grid')+' 按'+byOptions[view.by]+'分组 '+ico('chevron-down'),'small')+
 (filters.length?btn('clearFilters',esc(filters.join(' · '))+ico('x'),'small shorten'):small('newGroup','plus','新建分组'))+'</div>'+
 (view.edit?hint('点名称编辑，点右侧管理来源。'):'')+'<div id="bookResults">'+bookResults()+'</div></div>';
}
function bookFilters(){
 const group=b=>['全部',...b];
 show('筛选法术','<form data-form="filters">'+select('法术学派','schoolFilter',group(schools),view.school)+select('用途','useFilter',group(uses),view.use)+select('自定义分组','tagFilter',group(c.book.groups),view.group)+
 buttons(block('clearFilters','重置','alt'),'<button class="btn">应用筛选</button>')+'</form>');
}
function groupBy(){
 show('法术分组',card(byOptions.map((x,i)=>row('by:'+i,'layout-grid','按'+x+'分组','',view.by===i?ico('check'):'',false)).join(''))+buttons(block('newGroup','新建自定义分组','alt'))+
 (c.book.groups.length?section('管理分组')+card(c.book.groups.map((g,i)=>row('newGroup:'+i,'pencil',g,library(c).filter(k=>spellDef(c,k).group===g).length+' 个法术')).join('')):''));
}
function editGroup(index){
 const group=c.book.groups[index];
 const list=library(c).sort((a,b)=>Number(knownSpell(c,b))-Number(knownSpell(c,a)));
 show(group?'编辑分组':'新建分组','<form data-form="group:'+index+'">'+field('名称','groupName',group||'','text','required maxlength="24" placeholder="例如 探索、保命、开场"')+
 section('加入分组')+hint('每个法术可放进一个自定义分组。')+card(list.map(k=>{
 const v=spellDef(c,k);
 return '<label class="entry" style="margin:0">'+tile(v.pic)+'<div class="grow">'+esc(v.name)+'<div class="sub">'+rings[v.level]+' · '+esc(v.group||'未分组')+'</div></div><input type="checkbox" name="members" value="'+k+'" '+(group&&v.group===group?'checked':'')+'></label>';
 }).join('')||empty('可在法术编辑页选择分组'))+
 '<div class="saveFooter">'+buttons('<button class="btn">保存分组</button>')+'</div></form>'+(group?buttons(block('removeGroup:'+index,'解散分组，保留法术','danger')):''));
}
function spellView(k){
 const v=spellDef(c,k),g=guide(c,k);
 show(v.name,hint(esc([rings[v.level],v.school+'系',v.time,g.range].join(' · ')))+'<p class="spelltext">'+esc(v.description)+'</p>'+panel(g.rows.map(([x,y])=>roll(esc(x),esc(y))).join(''))+hint(esc(g.tip))+spellSource(k)+

 buttons(block('spellEdit:'+k,'编辑法术','alt'),block('prep:'+k,'习得与来源')),v.pic);
}





function spellEditor(k){
 const isNew=k===-1,custom=isNew||k>=1000;
 const v=isNew?{...spellDef(c,32),name:'',school:view.school||'塑能',use:view.use||'辅助',level:Math.max(0,view.ring),description:'',range:'',group:view.group}:spellDef(c,k);



 const choosePic='<details><summary class="flex">'+tile(v.pic)+'更换图标 '+ico('chevron-down')+'</summary><div class="artgrid">'+spellIds.map(id=>'<label><input type="radio" name="spellPic" aria-label="'+(catalog[id]?.[0]||'图标 '+id)+'" value="'+id+'" '+(id===v.pic?'checked':'')+'>'+tile(id)+'</label>').join('')+'</div></details>';
 const spellName=field('名称','spellName',v.name,'text','required maxlength="36" placeholder="法术名称"');
 const selectMode=select('结算方式','spellMode',['效果','法术攻击',...abilities],v.mode);
 show(isNew?'新增法术':'编辑法术','<form data-form="spellEdit:'+k+'">'+spellName+
 '<div class="grid">'+select('环阶','spellLevel',rings,v.level===0?'戏法':rings[v.level])+select('学派','spellSchool',schools,v.school)+
 select('用途','spellUse',uses,v.use)+select('施法时间','spellTime',actions,v.time)+'</div>'+
 field('射程','spellRange',v.range,'text','maxlength="30" placeholder="例如 60 尺"')+
 '<div class="grid">'+select('自定义分组','spellGroup',['未分组',...c.book.groups,'＋ 新建分组'],v.group||'未分组')+'</div>'+
 '<div id="inlineGroup" hidden>'+field('新分组名称','inlineName','','text','maxlength="24"')+'</div>'+
 (custom?selectMode+hint('选择属性时，由目标进行该属性豁免。'):'')+
 field(custom?'效果或掷骰公式':'补充公式（保留自动计算）','spellFormula',v.formula,'text','maxlength="90" placeholder="例如 2d6 冷冻"')+
 '<label>法术说明<textarea id="spellDescription" maxlength="1500" rows="3">'+esc(v.description)+'</textarea></label>'+choosePic+
 '<div class="saveFooter">'+buttons('<button class="btn">保存法术</button>')+'</div></form>'+
 (isNew?'':buttons(block('prep:'+k,'管理来源','alt'),block('deleteSpell:'+k,custom?'删除自定义法术':'恢复原始说明与图标','danger'))));
 $('#spellLevel').disabled=!custom;

 const onChange=()=>{







 $('#inlineGroup').hidden=$('#spellGroup').selectedIndex!==c.book.groups.length+1;
 };
 sheet.querySelectorAll('input[name=spellPic]').forEach(el=>el.onchange=()=>{sheet.querySelector('details summary .tile').outerHTML=tile(+el.value);sheet.querySelector('details').open=false});
 onChange();$('#spellLevel').onchange=onChange;$('#spellGroup').onchange=onChange;
}
function changeGroup(k,group){
 c.book.tags[k]=group;
}
function dropGroup(i){
 const name=c.book.groups[i];c.book.groups.splice(i,1);
 library(c).forEach(k=>{if(spellDef(c,k).group===name)changeGroup(k,'')});
 view.group='';
}
function bookSubmit(form,i){
 if(form==='filters'){
 for(const [key,id] of [['school','schoolFilter'],['use','useFilter'],['group','tagFilter']])view[key]=$('#'+id).selectedIndex?val(id):'';
 close();render();return true;
 }
 if(form==='group'){
 const name=val('groupName'),old=c.book.groups[i],members=getAll('members').map(Number);
 if(!name||['全部','未分组','＋ 新建分组'].includes(name)||name!==old&&c.book.groups.includes(name)){invalid('groupName','请填写一个未使用的名称');return true}
 commit('已保存分组 · '+name,()=>{
 if(old)c.book.groups[i]=name;else c.book.groups.push(name);
 library(c).forEach(k=>{if(members.includes(k))changeGroup(k,name);else if(old&&spellDef(c,k).group===old)changeGroup(k,'')});
 view={...newView(),scope:2,by:3};page.scrollTop=0;
 });return true;
 }
 if(form!=='spellEdit')return false;
 const fresh=i===-1,k=fresh?Math.max(999,...library(c))+1:i;
 const gi=$('#spellGroup').selectedIndex,group=gi===0?'':c.book.groups[gi-1]??val('inlineName');
 const name=val('spellName');
 if(!name){invalid('spellName','请填写法术名称');return true}
 if(gi&&(!group||['全部','未分组','＋ 新建分组'].includes(group))){invalid('inlineName','请填写分组名称');return true}

 const v={name,level:$('#spellLevel').selectedIndex,pic:Number(getAll('spellPic')[0]??canon(c,k)?.pic??99),description:val('spellDescription'),range:val('spellRange')||'自身',school:val('spellSchool'),use:val('spellUse'),time:val('spellTime'),group:'',mode:$('#spellMode')?val('spellMode'):canon(c,k).mode,formula:val('spellFormula')};
 commit((fresh?'新增法术 · ':'已更新 · ')+v.name,()=>{
 if(group&&!c.book.groups.includes(group))c.book.groups.push(group);
 changeGroup(k,group);c.book.edits[k]=v;




 if(fresh)view={...newView(),scope:4,query:v.name};else if(view.query)view.query=v.name;
 });if(fresh)manage(k);
 return true;
}
function bookClick(a,i){
 switch(a){

 case 'manageSpells':view.edit=!view.edit;view.scope=view.edit?2:0;render();break;
 case 'scope':view.scope=i;if(view.ring>Math.max(0,...library(c).map(k=>spellDef(c,k).level)))view.ring=-1;render();break;
 case 'bookRing':view.ring=i;render();break;
 case 'spellFilters':bookFilters();break;
 case 'clearFilters':close();view.school=view.use=view.group='';view.ring=-1;render();break;
 case 'clearBook':view={...newView(),scope:4,edit:view.edit};render();break;
 case 'groupBy':groupBy();break;
 case 'by':view.by=i;close();render();break;
 case 'newGroup':editGroup(i);break;
 case 'removeGroup':commit('分组已解散',()=>dropGroup(i));break;
 case 'prep':manage(i);break;
 case 'spellView':spellView(i);break;
 case 'spellEdit':spellEditor(i);break;
 case 'deleteSpell':commit(i>=1000?'已删除法术':'已恢复原始法术',()=>{
 if(i>=1000){c.book.always=c.book.always.filter(k=>k!==i);c.careers.forEach((_,n)=>assignSpell(c,n,i,0));c.sources=c.sources.filter(s=>s.k!==i);delete c.origins[i];c.fav=c.fav.filter(k=>k!==i);delete c.book.tags[i]}
 delete c.book.edits[i];view.query='';
 });break;
 default:return false;
 }
 return true;
}
page.addEventListener('input',e=>{if(e.target.id==='findSpell'){view.query=e.target.value;$('#bookResults').innerHTML=bookResults()}});