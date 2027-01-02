// Factual reference data is separate from user-owned character records.
// Existing cast, item and career identifiers from the 1.1 series remain valid.
const atlas=require('./atlas.json');
const sourceById=Object.fromEntries(atlas.books.map(b=>[b.id,b]));
const pagePack=i=>atlas.pages[i]?.[0]||'';
const coreYear=id=>({ph14:'2014',dm14:'2014',mm14:'2014',ph24:'2024',dm24:'2024',mm25:'2024'})[id];
const coreBook=d=>String(d.version)==='2014'?'ph14':'ph24';
const activePage=(d,i)=>!!pagePack(i)&&enabled(d,pagePack(i));
const packName=id=>sourceById[id]?.name||modulesBase.find(t=>t[0]===id)?.[1]||'';
const shortPack=id=>{
 const b=sourceById[id];return b?.short||b?.code||(id==='bf'?'BF':packName(id))
};
const namedPack=id=>{
 const b=sourceById[id];return !b?packName(id):b.short||b.code===b.name?b.short||b.name:b.code+' · '+b.name
};
const tableNames={frh:'FRH FRHOF FR 书 费伦书 费伦英雄之书',fra:'FRA FRAIF FR 书 费伦书',au:'AU书 奥秘书 启封',xge:'X书 珊书 珊娜萨 万事指南 XGtE XGE书',tce:'T书 塔书 塔莎 TCoE TCE书',scag:'剑湾 剑湾书 SCAG书',ftd:'龙书 巨龙书 菲兹班 费资本 FToD FTD书',mpmm:'怪物多元宇宙 魔书 MOTM MMoM MPMM书',giants:'巨人书 BGG BPGG',ph14:'PHB 14版 旧版 玩家书 玩家手册 5.1 三宝书',ph24:'PHB 24版 新版 玩家书 玩家手册 5.2 三宝书',dm14:'DMG 城主书 三宝书',dm24:'DMG 城主书 三宝书',mm14:'MM 怪物书 三宝书',mm25:'MM 怪物书 三宝书',forge:'EFA 奇械书 锻炉书',erl:'艾伯伦书 ERLW',scc:'斯翠海文 魔法学院 SACoC',vr:'鸦阁 VRGtR',rav:'GGtR 拉尼卡',tdcsr:'TCSR TDCSR',mtf:'MToF 众敌',vgm:'VGtM 瓦罗',dnd:'D&D',psion:'UA2 灵能2',bf:'BF 黑旗 Black Flag'};
const sourceWords=id=>{
 const b=sourceById[id];return b?[b.code,b.code+'书',b.name,b.alias,b.short,b.group,b.rev,tableNames[id]].filter(Boolean).join(' '):tableNames[id]||packName(id)
};
const searchKey=s=>String(s||'').normalize('NFKC').toLowerCase().replace(/[\s·/._\-’'：:、()【】〔〕]/g,'').replace(/魔契师/g,'邪术师').replace(/惑控/g,'附魔');
const searchMatch=(s,q)=>!q||searchKey(s).includes(searchKey(q));
// Standalone short names select a source. "FR" should not match Frost,
// for example, but a full English title remains a free-text query.
const packCodes=new Map();
for(const t of atlas.books){
 const names=[t.code,t.code+'书',...String(tableNames[t.id]||'').split(' ').filter(s=>s.endsWith('书')||/^[A-Za-z0-9.]{2,7}$/.test(s)),...t.alias.split(' ').filter(s=>/^[A-Za-z]{2,6}$/.test(s)&&s.toUpperCase()===s)];
 if(coreYear(t.id))names.push(t.code.replace(/\d+$/,'')+'书');
 if(t.id==='frh')names.push('FRH','FRHoF','FRH书');if(t.id==='fra')names.push('FRA','FRAiF','FRA书');
 if(t.id==='au')names.push('AU书');
 if(t.id==='psion')names.push('灵能II');
 if(t.id==='ua-psi1')names.push('灵能I');
 for(const raw of names){
  const k=searchKey(raw);if(!k||k==='书'||k==='14'||k==='24'||k==='ii')continue;
  if(!packCodes.has(k))packCodes.set(k,new Set());
  packCodes.get(k).add(t.id)
 }
}
function findTerms(q){
 return q.trim().split(/\s+/).map(searchKey).filter(Boolean).flatMap(word=>{
  if(packCodes.has(word))return [word];
  const parts=word.match(/^([a-z]{2,6}书?)([\u4e00-\u9fff].+)$/);
  return parts&&packCodes.has(parts[1])?[parts[1],parts[2]]:[word]
 })
}
function matchTerms(terms,id,text){
 return terms.every(term=>packCodes.has(term)&&id?packCodes.get(term).has(id):text.includes(term))
}

const startModuleIds=modulesBase.map(t=>t[0]);
const optInPacks=[];
for(const b of atlas.books){
 if(coreYear(b.id))continue;
 if(!startModuleIds.includes(b.id)){
  modulesBase.push([b.id,b.name,b.group]);
  if(!['frh','fra','au'].includes(b.id))optInPacks.push(b.id)
 }
}
const specialProfile={
 邪狱使:[[16,12,14,8,10,16],13],督军:[[10,14,14,12,14,14],2],
 铳士:[[8,17,14,10,12,14],516],怪物猎人:[[10,16,14,16,12,8],13],
 拳斗士:[[17,14,16,8,10,8],12],血族:[[8,16,14,10,10,16],2],魔战士:[[10,16,14,16,12,8],13]
};
const extensionJobs={};
for(const rec of atlas.jobs){
 const {job,die,magic,saves,requirements,page,grid}=rec,[stats,weapon]=specialProfile[job];
 profiles[job]={die,stats,magic,saves,ac:10+Math.floor((stats[1]-10)/2),weapon,spells:[]};
 extensionJobs[job]=rec;prereq[job]=requirements;optionalJobs[job]=pagePack(page);jobOrder.push(job);
 jobBlurb[job]=shortPack(pagePack(page))+' · '+grid[0][job==='督军'?2:0]+'。';
 for(const edition of Object.values(data))if(edition.levels)edition.levels[job]=grid.map(r=>job==='魔战士'?{cantrips:+r[1],prepared:+r[2],slots:r.slice(3).map(Number).filter(n=>n>0)}:{slots:[],cantrips:0,prepared:0})
}
const sourceOn=(d,id)=>!id||id==='core'||(coreYear(id)?coreYear(id)===String(d.version):!(d.disabled||['bf','psion','hunter',...optInPacks]).includes(id));
function migrateAtlas(d){
 if(d.atlasVersion)return;
 // A newly installed setting must not change the rules of an old character.
 const fresh=d._newAtlas===true;
 d.disabled=unique([...d.disabled,...optInPacks.filter(k=>optionalJobs[d.job]!==k),...(!fresh||d.version==='2014'?['frh','fra','au']:[])]);
 delete d._newAtlas;
 d.atlasVersion=1
}
function newPermissions(d){
 d.disabled=d.disabled.filter(k=>!(d.version==='2024'&&['frh','fra','au'].includes(k)));
 const source=optionalJobs[d.job];if(source)d.disabled=d.disabled.filter(k=>k!==source);
 return d
}
const pathTable=new Map(),classTable=new Map(),spellTitleIndex=new Map();
for(const t of atlas.paths){
 if(!pathTable.has(t.job))pathTable.set(t.job,[]);
 pathTable.get(t.job).push(t);
 if(!pathTips[t.key])pathTips[t.key]=t.levels.slice(0,4).map(([n,s])=>n+' 级 '+s).join(' · ')||t.name
}
for(const t of atlas.classes){if(!classTable.has(t.job))classTable.set(t.job,[]);classTable.get(t.job).push(t)}
function pathData(d,j,k){
 const list=pathTable.get(j)||[];
 return list.find(p=>p.key===k&&coreYear(pagePack(p.page))===String(d.version))||list.find(p=>p.key===k&&activePage(d,p.page))||list.find(p=>p.key===k)
}
function activeBranch(d,q){
 if(!q?.path||!jobOn(d,q.job))return false;
 const doc=pathData(d,q.job,q.path);
 return doc?activePage(d,doc.page)||legacyBranch(d,q):subPaths(d,q.job).includes(q.path)
}
function legacyBranch(d,q){
 // 1.1 did not distinguish identically named choices. Preserve the old source
 // when it is still present. New reprints have separate keys in the registry.
 return Object.entries(branches).some(([pack,x])=>pack!=='core'&&enabled(d,pack)&&x[q.job]?.split(' ').includes(q.path))
}
function pathList(d,j,usual){
 const items=(pathTable.get(j)||[]).filter(t=>activePage(d,t.page));
 return unique([...usual.filter(k=>{const p=pathData(d,j,k);return !p||activePage(d,p.page)||legacyBranch(d,{job:j,path:k})}),...items.map(t=>t.key)])
}
function pathChosen(d,j){const q=d.careers.find(q=>q.job===j);if(!q||!activeBranch(d,q)||q.level<pathLevel({...d,job:j}))return null;return q}
const pathIs=(d,i)=>d.careers.some(q=>q.level>=pathLevel({...d,job:q.job})&&q.path&&pathData(d,q.job,q.path)?.page===i&&activePage(d,i)&&jobOn(d,q.job));
const branchLabel=(d,j,key)=>{const row=pathData(d,j,key);return row?row.name+' · '+shortPack(pagePack(row.page)):branchText(key,d.version)};
const spellSourceIds={};
const standardTitle=s=>String(s||'').toLowerCase().replace(/[^a-z0-9\u4e00-\u9fff]/g,'');
function indexTitle(k,t){
 const needle=standardTitle(t);if(!needle)return;
 const list=spellTitleIndex.get(needle)||[];if(!list.includes(k))list.push(k);spellTitleIndex.set(needle,list)
}
function atlasSpell(d,s,preferred='',ring=-1){
 const keys=spellTitleIndex.get(standardTitle(s))||[],matches=keys.filter(k=>!!edition(d).spells[k]&&(ring<0||canon(d,k).level===ring));
 if(!matches.length&&standardTitle(s)==='brandingsmite'&&d.version==='2024')return atlasSpell(d,'Shining Smite');
 return matches.find(k=>preferred&&canon(d,k).extra===preferred)??matches.find(k=>!canon(d,k).extra)??matches.find(k=>enabled(d,canon(d,k).extra))??matches[0]
}
const artForSchool={'防护':67,'塑能':68,'死灵':77,'预言':93,'变化':83,'咒法':78,'附魔':81,'幻术':86};
for(const spell of atlas.spells){
 const {id:k,page,classes,...props}=spell,pack=pagePack(page),year=coreYear(pack);
 (spellSourceIds[k]??=[]).push(pack);
 for(const y of year?[year]:['2014','2024']){
  const prev=data[y].spells[k];
  const reference=prev&&k<700;
  const use=props.use||prev?.use||'辅助';
  const art=props.formula?.includes('火焰')?0:props.formula?.includes('寒冷')?6:props.formula?.includes('光耀')?16:use==='治疗'?15:artForSchool[props.school];
  const v=reference?{...prev,alias:spell.name,printed:spell.title}:{...prev,...props,extra:year?'':pack,pic:prev?.pic??art??64,formula:props.formula||'',atlas:true};
  v.classes=unique([...(prev?.classes||[]),...classes]);v.page=page;v.anchor=spell.anchor;
  if(atlas.covenantSpells.some(t=>standardTitle(t)===standardTitle(spell.title)))v.classes.push('邪狱使');
  data[y].spells[k]=v;
  info[k]??=[v.school,v.use];catalog[k]??=[v.name,v.level,v.use,v.range];
  for(const t of [v.name,v.title,spell.name,spell.title,spell.alias])indexTitle(k,t)
 }
}
for(const y of ['2014','2024'])for(const [k,s]of Object.entries(data[y].spells)){indexTitle(+k,s.name);indexTitle(+k,s.title)}
for(const k of Object.keys(cacheLists))delete cacheLists[k];
const atlasFeatKey=(key,pack)=>allTalents.find(f=>f.key===key&&f.pack===pack);
for(const t of allTalents)if(!t.pack){t.page=t.version==='2014'?5506:({起源:987,通用:988,战斗风格:989,传奇恩惠:990})[t.type]||988}
for(const f of atlas.feats){
 const pack=pagePack(f.page),cur=atlasFeatKey(f.key,pack);
 if(cur){Object.assign(cur,{page:f.page,alias:f.name,en:f.en||cur.en,need:f.need||cur.need});continue}
 const key=Object.hasOwn(feats,f.key)||allTalents.some(t=>t.key===f.key)?f.key+'〔'+shortPack(pack)+'〕':f.key;
 if(allTalents.some(t=>t.key===key&&t.pack===pack))continue;
 feats[key]=f.note;allTalents.push({...f,key,pack,book:namedPack(pack)})
}
for(const f of allTalents)if(f.page)f.book=namedPack(pagePack(f.page));
const featSource=(d,key)=>talentRecord(d,key);
const featIndex=new Map(),featByName=new Map(),backgroundById=new Map();
for(const f of allTalents){
 if(!featIndex.has(f.key))featIndex.set(f.key,[]);
 featIndex.get(f.key).push(f);
 for(const name of unique([f.name,f.alias,f.key].filter(Boolean))){
  if(!featByName.has(name))featByName.set(name,[]);
  featByName.get(name).push(f)
 }
}
for(const bg of atlas.backgrounds){
 const name=bg.feat?.split(/[（(]/)[0];
 const list=featByName.get(name)||[],matches=unique(list.flatMap(x=>featIndex.get(x.key)||[]));
 backgroundById.set(bg.page+'|'+bg.name,{bg,list,matches})
}
const classOptions=atlas.options.map((t,i)=>({...t,pack:pagePack(t.page),id:'opt-'+t.page+'-'+t.name}));
const optionsById=new Map(classOptions.map(s=>[s.id,s]));
const optionActive=(d,t)=>t&&enabled(d,t.pack)&&canOfferOption(d,t)&&jobLevel(d,t.job)>0&&(!t.need.match(/(\d+)\s*级|等级(\d+)/)||jobLevel(d,t.job)>=+(t.need.match(/\d+/)?.[0]||0));
const assignedOptions=d=>(d.classOptions||[]).map(k=>optionsById.get(k)).filter(Boolean);
const featNames=d=>unique([...d.features,...[backgroundFeat(d)?.key].filter(Boolean)]);
function originOf(d){
 if(!d.bgPage||!d.background)return null;
 return backgroundById.get(d.bgPage+'|'+d.background)?.bg||null
}
function backgroundFeat(d){
 const bg=originOf(d);if(!bg?.feat||!activePage(d,bg.page))return;
 const p=pagePack(bg.page),{list:names,matches:candidates}=backgroundById.get(bg.page+'|'+bg.name);
 return candidates.find(f=>f.pack===p)||candidates.find(f=>!f.pack&&f.version===d.version)||names.find(f=>!f.pack&&f.version===sourceById[p]?.rev)||candidates.find(f=>f.pack&&enabled(d,f.pack))
}
function originTrained(d,i){
 const bg=originOf(d),s=skillNames[i];
 if(pathIs(d,4999)&&d.songSkill===s||pathIs(d,3455)&&s==='奥秘')return true;
 if(!bg||!activePage(d,bg.page))return false;
 const row=bg.skills||'';
 return row.split(/[，、,]/).includes(s)&&!/[任自]选|选择|[或挑]/.test(row)||row.startsWith(s+'，')&&/外加|再加/.test(row)
}
function raceChoices(d,existing){
 const result=existing.slice();
 for(const t of atlas.races){
  if(!activePage(d,t.page))continue;
  const src=pagePack(t.page),pack=coreYear(src)?'':src;
  const old=result.find(x=>x.pack===pack&&(x.name===t.name||raceKey({race:x.name})===raceKey({race:t.name})));
  const note=[t.size,t.dark?'黑暗视觉 '+t.dark+' 尺':'',t.resist?.length?t.resist.join('、')+'抗性':'',t.tags?.filter(x=>x!=='黑暗视觉'||!t.dark).join('、')].filter(Boolean).join(' · ');
  if(old){old.page=t.page;if(t.speed)old.speed=t.speed;old.book=namedPack(src);old.alias=t.name;if(note&&old.note.includes('按团内规则'))old.note=note;continue}
  result.push({name:t.name,page:t.page,book:namedPack(src),pack,speed:t.speed||baseSpeed(d.version,t.name,pack),note:note||atlas.pages[t.page][2]||t.name})
 }
 return result
}
function originChange(d,b){
 const was=ownsFeat(d,'健壮');
 d.bgPage=b?.page||0;d.background=b?.name||'';
 const diff=2*d.level*(Number(ownsFeat(d,'健壮'))-Number(was));
 if(diff){d.max=clamp(d.max+diff,1,999);d.hp=clamp(d.hp+Math.max(0,diff),0,d.max)}
}
function validAtlas(d){
 const str=(s,n)=>s==null||typeof s==='string'&&s.length<=n;
 return validCombat(d)&&(d.branchChoice==null||typeof d.branchChoice==='object'&&Object.entries(d.branchChoice).every(([page,n])=>Number.isInteger(n)&&n>=0&&atlas.paths.some(p=>p.page===+page&&p.variant?.[n])))&&
  (d.featureSettings==null||typeof d.featureSettings==='object'&&Object.entries(d.featureSettings).every(([id,s])=>Object.hasOwn(settingNames,id)&&str(s,24)))&&
  (!d.bgPage||Number.isInteger(d.bgPage)&&!!originOf(d))&&str(d.songSkill,12)&&
  (d.classOptions==null||Array.isArray(d.classOptions)&&d.classOptions.every(k=>optionsById.has(k))&&new Set(d.classOptions).size===d.classOptions.length)&&
  ['vestige','scion','featureChoices'].every(k=>d[k]==null||k==='featureChoices'&&typeof d[k]==='object'&&Object.values(d[k]).every(l=>Array.isArray(l)&&l.every(n=>Object.hasOwn(info,n)))||k!=='featureChoices'&&Number.isInteger(d[k])&&d[k]>=0&&d[k]<(k==='vestige'?4:3))&&
  d.sources.every(s=>!s.daily||Number.isInteger(s.daily)&&s.daily>=1&&s.daily<=3&&s.kind==='物品')&&
  d.bag.every(x=>str(x.anchor,256)&&(!x.tier||Number.isInteger(x.tier)&&x.tier>=1&&x.tier<=3&&Object.hasOwn(growth,x.magicKey))&&str(x.dawn,16)&&(!x.atlasPage||Number.isInteger(x.atlasPage)&&!!atlas.pages[x.atlasPage]))
}
