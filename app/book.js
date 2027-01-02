const newView=()=>({scope:0,pack:'',ring:-1,school:'',use:'',group:'',by:0,onlyFocus:false,ritual:false,favorite:false,job:'',query:'',edit:false});
let view=newView();
const byOptions=['环阶','学派','用途','自定义'];

function bookNumbers(){
 const jobs=c.careers.map((q,i)=>{
 const x=project(c,i);if(!jobOn(c,q.job)||profile(x).magic==null)return '';
 const t=counts(c,i),n=caps(x).length,quota=(a,b)=>'<b'+(a>b?' class="over"':'')+'>'+a+'/'+b+'</b>';
 const attack=atk(x)+x.spellBonus+equipmentBonus(c,'spellAttack');
 return '<details class="spellQuota"><summary><b>'+jobAlias(q.job)+'</b><span>'+(byKnown(x)?'已知 '+quota(t.learned,t.known):'准备 '+quota(t.ready,t.prepared))+'</span><span>戏法 '+quota(t.tricks,t.cantrips)+'</span>'+ico('chevron-down')+'</summary>'+
 '<div class="spellQuotaDetails">'+roll('职业等级',q.level+' 级 · '+(n?'最高'+rings[n]:'尚未解锁法术位'))+roll('法攻 / 豁免 DC',signed(attack)+' / '+(8+atk(x)))+
 roll('已知法术',q.job==='法师'?t.learned+' / '+t.known+'（不含额外抄录）':byKnown(x)?t.learned+' / '+t.known:fullList(x)?'整个职业法表':'无独立上限')+
 roll('准备法术',byKnown(x)?'已知即准备':t.ready+' / '+t.prepared)+roll('职业常备',t.fixed+' · 不占名额')+'</div></details>'
 }).join('');return jobs?'<div class="quotas">'+jobs+'</div>':''}
page.addEventListener('change',e=>{if(e.target.id==='catalogJob'){view.job=e.target.value;view.scope=view.job?2:4;view.ring=-1;render()}});


















function compactSlots(){
 if(!caps(c).length)return '';
 return '<div class="bookSlots">'+caps(c).map((n,i)=>!n?'':btn('slot:'+i,'<span>'+rings[i+1]+'</span><b>'+c.slots[i]+' / '+n+'</b>')).join('')+'</div>';
}
function getBookIds(){
 const q=view.query.trim().toLowerCase(),terms=findTerms(q);
 const arr=view.scope===4?allSpells(c).concat(Object.keys(c.book.edits).map(Number).filter(k=>!info[k])):view.scope===2&&view.job?classList({...c,job:view.job}):ownedIds(c);
 return unique(arr).filter(k=>{if(!checkPack(c,k)&&!view.edit)return false;
 const v=spellDef(c,k);
 if(view.scope===0&&!activeSpell(c,k)||view.scope===1&&!knownSpell(c,k)&&!c.book.edits[k]||view.scope===3&&!c.fav.includes(k))return false;
 if(view.pack&&view.pack!==bookOf(c,v.extra||c.origins[k]||pagePack(v.page)))return false;
 if(view.favorite&&!c.fav.includes(k)||view.onlyFocus&&!v.focus||view.ritual&&!v.ritual)return false;
 if(view.ring>=0&&v.level!==view.ring||view.school&&(view.school==='幻化'?!['幻术','变化'].includes(v.school):view.school!==v.school)||view.use&&view.use!==v.use||view.group&&view.group!==v.group)return false;
 const text=q&&searchKey([v.name,v.title,v.alias,v.printed,sourceWords(v.extra||c.origins[k]||pagePack(v.page)),...(v.classes||[]),v.focus?"专注":"",v.ritual?"仪式":"",v.school,v.use,v.group,v.description,rings[v.level],...(['幻术','变化'].includes(v.school)?['幻化']:[])].join(' '));
 return !q||matchTerms(terms,v.extra||c.origins[k]||pagePack(v.page)||coreBook(c),text);
 }).sort((a,b)=>spellDef(c,a).level-spellDef(c,b).level);
}
function bookEntry(k){
 const v=spellDef(c,k),src=sourcesFor(c,k),active=src.some(s=>s.active),mine=view.scope===0,book=view.edit;
 const sub=tagLine(shortPack(v.extra||c.origins[k]||pagePack(v.page)),view.by===0?'':rings[v.level],view.by===1?'':v.school,v.focus?'专注':'',v.ritual?'仪式':'',view.by===3?'':v.group,src.length>1?src.length+' 个来源':book?src[0]?.name:!v.focus&&!v.ritual?v.time:'');
 const main=btn((book?'spellEdit:':mine&&active?'action:':'spellView:')+k,tile(v.pic)+'<div class="grow"><b>'+esc(v.name)+'</b>'+(c.fav.includes(k)?ico('star','pinned'):'')+'<div class="sub">'+esc(sub)+'</div></div>','flex grow entryMain');
 let trailing;
 if(!mine){
 const label=book?'来源':src.length?active?'已备':'已学':'添加';
 trailing=btn('prep:'+k,(src.length?(book?ico('settings-2'):ico('check')):ico('plus'))+label,'quickPrep '+(src.length?'set':''),label+' '+v.name,false);
 }else{
 const g=guide(c,k),first=g.rows[0],value=first[0]==='施放'?g.time:String(first[1]).replace('豁免 DC ',' DC ');
 trailing=btn('action:'+k,'<span class="formula">'+esc(value)+'</span>'+ico('chevron-right','arrow'),'flex spellTail','施放'+v.name);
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
 return ordered.map(([name,ids])=>{const n=rings.indexOf(name),amount=n>0&&caps(c)[n-1]&&view.scope===0?btn('slot:'+(n-1),'剩余 '+c.slots[n-1]+' / '+caps(c)[n-1]+' 位','leftSlots'):'';
 return '<div class="spellHead"><b>'+esc(name)+'</b><span>'+ids.length+'</span><i></i>'+amount+'</div>'+card(ids.map(bookEntry).join(''))}).join('');
}
function magic(){
 const filters=[view.pack,view.school,view.use,view.group,view.onlyFocus&&'专注',view.ritual&&'仪式',view.favorite&&'常用'].filter(Boolean);
 const catalog=view.scope===4||view.scope===2,idx=view.edit?2:catalog?1:0,high=catalog?9:Math.max(0,caps(c).length,...ownedIds(c).filter(k=>knownSpell(c,k)||c.book.edits[k]).map(k=>spellDef(c,k).level));
 const scopePicker='<label class="catalogSelect">法表<select id="catalogJob"><option value="">全部职业</option>'+jobOrder.filter(j=>jobOn(c,j)&&classList({...c,job:j}).length).map(j=>'<option value="'+j+'" '+(view.job===j?'selected':'')+'>'+jobAlias(j)+'</option>').join('')+'</select></label>';
 return header('法术书','<div class="flex">'+ib('groupBy','layout-grid','管理分组')+ib('spellEdit:-1','plus','自定义法术')+'</div>')+
 tabsBar('bookMode',idx,['可施放','法术库','管理'])+
 '<div class="wrap book">'+(catalog?scopePicker:bookNumbers())+
 (!idx?compactSlots()+pactCard():idx===2?'<div class="between manageShelf">'+small('extraList','split','额外来源')+small('newGroup','plus','新建分组')+'</div>':'')+
 '<div class="bsearch"><div>'+ico('search')+'<input type="search" id="findSpell" placeholder="法术、学派或书名简称" value="'+esc(view.query)+'"></div>'+btn('spellFilters',ico('sliders-horizontal')+'筛选'+(filters.length?' '+filters.length:''),'flex')+'</div>'+
 '<div class="scrollrings">'+['全部',...rings.slice(0,high+1)].map((r,i)=>choice('bookRing:'+(i-1),r,view.ring===i-1)).join('')+'</div>'+
 (filters.length||view.by?'<div class="between groupline">'+btn('groupBy','按'+byOptions[view.by]+'分组 '+ico('chevron-down'),'small')+
 (filters.length?btn('clearFilters',esc(filters.join(' · '))+ico('x'),'small shorten'):'')+'</div>':'')+
 '<div id="bookResults">'+bookResults()+'</div></div>'











}
function bookFilters(){
 const group=b=>['全部',...b];
 show('筛选法术','<form data-form="filters">'+select('规则来源','spellPackFilter',group(unique(allSpells(c).concat(Object.keys(c.book.edits).map(Number)).filter(k=>checkPack(c,k)||view.edit).map(k=>bookOf(c,canon(c,k)?.extra||c.origins[k]||pagePack(canon(c,k)?.page))))),view.pack)+select('法术学派','schoolFilter',group([...schools,'幻化']),view.school)+select('用途','useFilter',group(uses),view.use)+select('自定义分组','tagFilter',group(c.book.groups),view.group)+
 '<div class="options">'+[['onlyFocus','专注'],['ritual','仪式'],['favorite','常用']].map(([key,title])=>'<label class="choice"><input type="checkbox" id="filter'+key+'" '+(view[key]?'checked':'')+'>'+title+'</label>').join('')+'</div>'+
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
 const isNew=k===-1,custom=isNew||!info[k];
 const v=isNew?{...spellDef(c,32),name:'',school:view.school||'塑能',use:view.use||'辅助',level:Math.max(0,view.ring),description:'',range:'',group:view.group}:spellDef(c,k);



 const choosePic='<details><summary class="flex">'+tile(v.pic)+'更换图标 '+ico('chevron-down')+'</summary><div class="artgrid">'+spellIds.map(id=>'<label><input type="radio" name="spellPic" aria-label="'+(catalog[id]?.[0]||'图标 '+id)+'" value="'+id+'" '+(id===v.pic?'checked':'')+'>'+tile(id)+'</label>').join('')+'</div></details>';
 const spellName=field('名称','spellName',v.name,'text','required maxlength="36" placeholder="法术名称"');
 const selectMode=select('结算方式','spellMode',['效果','法术攻击',...abilities],v.mode);
 show(isNew?'新增法术':'编辑法术','<form data-form="spellEdit:'+k+'">'+spellName+
 '<div class="grid">'+select('环阶','spellLevel',rings,v.level===0?'戏法':rings[v.level])+select('学派','spellSchool',schools,v.school)+
 select('用途','spellUse',uses,v.use)+select('施法时间','spellTime',actions,v.time)+'</div>'+
 '<div class="options"><label class="choice"><input type="checkbox" id="spFocus" '+(v.focus?'checked':'')+'>专注</label><label class="choice"><input type="checkbox" id="spRitual" '+(v.ritual?'checked':'')+'>仪式</label></div>'+
 field('射程','spellRange',v.range,'text','maxlength="30" placeholder="例如 60 尺"')+
 '<div class="grid">'+select('自定义分组','spellGroup',['未分组',...c.book.groups,'＋ 新建分组'],v.group||'未分组')+'</div>'+
 '<div id="inlineGroup" hidden>'+field('新分组名称','inlineName','','text','maxlength="24"')+'</div>'+
 (custom?selectMode+hint('选择属性时，由目标进行该属性豁免。'):'')+
 field(custom||v.atlas?'效果或掷骰公式':'补充公式（保留自动计算）','spellFormula',v.formula,'text','maxlength="90" placeholder="例如 2d6 冷冻"')+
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
 for(const [key,id] of [['pack','spellPackFilter'],['school','schoolFilter'],['use','useFilter'],['group','tagFilter']])view[key]=$('#'+id).selectedIndex?val(id):'';
 for(const key of ['onlyFocus','ritual','favorite'])view[key]=$('#filter'+key).checked;
 close();render();return true;
 }
 if(form==='group'){
 const name=val('groupName'),old=c.book.groups[i],members=getAll('members').map(Number);
 if(!name||['全部','未分组','＋ 新建分组'].includes(name)||name!==old&&c.book.groups.includes(name)){invalid('groupName','请填写一个未使用的名称');return true}
 commit('已保存分组 · '+name,()=>{
 if(old)c.book.groups[i]=name;else c.book.groups.push(name);
 library(c).forEach(k=>{if(members.includes(k))changeGroup(k,name);else if(old&&spellDef(c,k).group===old)changeGroup(k,'')});
 view={...newView(),scope:1,edit:true,by:3};page.scrollTop=0;
 });return true;
 }
 if(form!=='spellEdit')return false;
 const fresh=i===-1,k=fresh?lastCustomId(c)+1:i;
 const gi=$('#spellGroup').selectedIndex,group=gi===0?'':c.book.groups[gi-1]??val('inlineName');
 const name=val('spellName');
 if(!name){invalid('spellName','请填写法术名称');return true}
 if(gi&&(!group||['全部','未分组','＋ 新建分组'].includes(group))){invalid('inlineName','请填写分组名称');return true}

 const v={name,focus:$("#spFocus").checked,ritual:$("#spRitual").checked,level:$('#spellLevel').selectedIndex,pic:Number(getAll('spellPic')[0]??canon(c,k)?.pic??99),description:val('spellDescription'),range:val('spellRange')||'自身',school:val('spellSchool'),use:val('spellUse'),time:val('spellTime'),group:'',mode:$('#spellMode')?val('spellMode'):canon(c,k).mode,formula:val('spellFormula')};
 commit((fresh?'新增法术 · ':'已更新 · ')+v.name,()=>{
 if(group&&!c.book.groups.includes(group))c.book.groups.push(group);
 changeGroup(k,group);c.book.edits[k]=v;




 if(fresh)view={...newView(),scope:4,query:v.name};else if(view.query)view.query=v.name;
 });if(fresh)manage(k);
 return true;
}
function bookClick(a,i){
 switch(a){

 case 'bookMode':view={...newView(),scope:[0,4,1][i],edit:i===2};render();page.scrollTop=0;break;
 case 'scope':view.scope=i;if(view.ring>Math.max(0,...library(c).map(k=>spellDef(c,k).level)))view.ring=-1;render();break;
 case 'bookRing':view.ring=i;render();break;
 case 'spellFilters':bookFilters();break;
 case 'clearFilters':close();view.favorite=view.onlyFocus=view.ritual=false;view.pack=view.school=view.use=view.group='';view.ring=-1;render();break;
 case 'clearBook':view={...newView(),scope:4,edit:false};render();break;
 case 'groupBy':groupBy();break;
 case 'by':view.by=i;close();render();break;
 case 'newGroup':editGroup(i);break;
 case 'removeGroup':commit('分组已解散',()=>dropGroup(i));break;
 case 'prep':manage(i);break;
 case 'spellView':spellView(i);break;
 case 'spellEdit':spellEditor(i);break;
 case 'deleteSpell':commit(!info[i]?'已删除法术':'已恢复原始法术',()=>{
 if(!info[i]){c.book.always=c.book.always.filter(k=>k!==i);c.careers.forEach((_,n)=>assignSpell(c,n,i,0));c.sources=c.sources.filter(s=>s.k!==i);delete c.origins[i];c.fav=c.fav.filter(k=>k!==i);delete c.book.tags[i]}
 delete c.book.edits[i];view.query='';
 });break;
 default:return false;
 }
 return true;
}
page.addEventListener('input',e=>{if(e.target.id==='findSpell'){view.query=e.target.value;$('#bookResults').innerHTML=bookResults()}});
