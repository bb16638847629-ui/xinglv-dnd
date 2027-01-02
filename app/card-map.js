// 悲灵 v1.1.3 (2024) 的值层。这里不解析 XML，不执行工作簿里的公式。
// 主表负责日常录入，行旅页补充原表由公式控制的当前状态。
function readCardCells(sheets, previous=null){return cardCellMapping.read(sheets,previous)}
function writeCardCells(card, sheets={}){return cardCellMapping.write(card,sheets)}

const cardCellMapping=(()=>{
 const MAIN='主要',ORIGIN='起源',BAG='背包',BOOK='法术书',RULES='自定义调整栏',TRIP='行旅';
 const seq=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i);
 const cols=(names,a,b)=>names.flatMap(n=>seq(a,b).map(i=>n+i));
 const skills=[40,42,43,44,47,48,46,49,50,54,53,55,52,56,59,60,61,58];
 const abilitiesAt=seq(13,18),jobsAt=[6,7,8],coinsAt=['AP58','AI59','AI60','AI61'];
 const hitCells=['AX','AZ','BB','BD','BF','BH','BJ','BL','BN','BP'].map(c=>c+'3');
 hitCells.push(...hitCells.map(c=>c.replace('3','5')));
 const featCells=cols(['BU'],19,29),styleCells=cols(['BT'],33,36);
 const known=cols(['X','AC','AH','AM'],3,52);
 const prepared=[...cols(['Y'],65,72),...cols(['AG','AO'],65,80)];
 const cantrips=cols(['Q','Y'],76,80),free=cols(['Q'],65,72);
 const tools=cols(['B','H'],31,35),languages=cols(['B','H'],24,28);
 const resourceRows=[['B','F','I','K'],['N','R','U','W']].flatMap(cs=>seq(26,28).map(r=>cs.map(c=>c+r)));
 const switches={};
 for(const [col,row,names] of [
  ['E',3,'xge tce mpmm ftd giants bmt au'],
  ['E',11,'scag rav erl ai theros vr scc dsdq astral sat egw frh lfl abh forge rhw'],
  ['J',3,'hunter tdcsr gh14 gh24 drak hw tob illrigger gs2 obojima vsp vsp vsp crooked cthulhu holiday pugilist eberron sge vampire floral'],
  ['J',26,'psion']
 ])names.split(' ').forEach((id,i)=>(switches[id]??=[]).push(col+(row+i)));
 // 保留应用暂时没有独立输入框的值，并在再次导出时还原到原位置。
 const extras={
  [ORIGIN]:['E4','E5','E8','K8','E9','K9','S11','S13','S14','S15','S17','B12',...languages],
  [MAIN]:['E4','E9','T7','T8','T9','V22','V23','AE22','AE23','AE24','AE26','AO26','G22','X11',
   'BL79','CA79','CS79',...cols(['W'],13,18),...cols(['AX'],17,76),...cols(['BC'],11,76),
   ...cols(['BT','BZ'],40,45),...cols(['B','F','I','K','N','R','U','W'],26,28),
   ...cols(['E','I'],65,67),...cols(['AH','AL','W'],32,36)],
  [BAG]:['AS27']
 };
 const text=v=>String(v??'').trim();
 const filled=v=>v!==null&&v!==undefined&&text(v)!=='';
 const same=(a,b)=>text(a)===text(b);
 const num=(v,def=0)=>filled(v)&&Number.isFinite(+v)?Math.trunc(+v):def;
 const bounded=(v,low=0,high=999,fallback=0)=>clamp(num(v,fallback),low,high);
 const marked=v=>/^(o|○|1|是|有|true|✓|√|☑|熟练|精通|专精|🅞)$/i.test(text(v));
 const marker=b=>b?'O':'X';
 const expert=v=>/^(🅞|精通|专精|双倍熟练|◎|3)$/.test(text(v));
 const split=v=>text(v).split(/[、，,；;\n]/).map(text).filter(Boolean);
 const total=a=>a.reduce((x,y)=>x+y,0);
 const jobOf=n=>Object.keys(profiles).find(j=>j===text(n)||jobAlias(j)===text(n));
 const defaults={[MAIN]:{V23:'中型',AE26:'力量',B26:'特殊能力',B27:'特殊能力',B28:'特殊能力',
  N26:'特殊能力',N27:'特殊能力',N28:'特殊能力',W32:'O',W33:'O',W34:'O',W35:'O',W36:'O'},[BAG]:{AS27:'无'}};
 const copy=v=>typeof structuredClone==='function'?structuredClone(v):JSON.parse(JSON.stringify(v));
 function careerName(q){
  if(!q?.path)return null;
  return pathTable.get(q.job)?.find(t=>t.key===q.path)?.name||q.path
 }
 function careerKey(job,value){
  const n=text(value);
  return pathTable.get(job)?.find(t=>[t.key,t.name,t.title].includes(n))?.key||n.slice(0,200)
 }
 function cellsFor(d){
  const dice=d.order.map((j,i)=>i?Math.floor(profiles[j].die/2)+1:profiles[j].die);
  const bonus=ownsFeat(d,'健壮')?2:0;
  return {dice,bonus,max:total(dice)+(mod(d,2)+bonus)*d.level}
 }
 function spellNames(d,ids){
  return unique(ids).map(k=>d.book.edits[k]?.name||spellDef(d,k)?.name).filter(Boolean)
 }
 function spellLists(d){
  const jobs=[d.book,...d.careers.slice(1)];
  const learnt=unique(jobs.flatMap(q=>[...q.known,...q.prepared]));
  return [
   [BOOK,known,learnt.filter(k=>spellDef(d,k)?.level!==0)],
   [MAIN,prepared,unique(jobs.flatMap(q=>q.prepared)).filter(k=>spellDef(d,k)?.level!==0)],
   [MAIN,cantrips,learnt.filter(k=>spellDef(d,k)?.level===0)],
   [MAIN,free,unique(d.sources.filter(s=>s.pay==='不限').map(s=>s.k))]
  ]
 }
 function itemGrid(){
  const grid=[];
  function add(tab,type,rows,columns){
   for(const r of rows){
    const keys=Object.fromEntries(Object.entries(columns).map(([k,v])=>[k,v+r]));
    grid.push({tab,type,keys,addresses:Object.values(keys)})
   }
  }
  add(MAIN,'weapon',seq(32,36),{base:'B',name:'H',attuned:'F',bonus:'L',charges:'AP',capacity:'AS'});
  add(MAIN,'armor',[40],{base:'L',name:'Q',attuned:'P',bonus:'U'});
  add(MAIN,'shield',[40],{name:'AL',attuned:'AP',ac:'AQ',on:'AS'});
  add(MAIN,'gear',seq(42,50),{name:'L',attuned:'P',rarity:'R',part:'U',note:'W'});
  add(MAIN,'consumable',seq(52,56),{name:'L',rarity:'R',note:'U',count:'AP',limit:'AS'});
  const right={name:'Y',rarity:'AC',note:'AE',weight:'AP',count:'AS'};
  add(BAG,'bag',[...seq(5,14),...seq(16,25)],right);
  const lower=[...seq(29,38),...seq(40,49)];
  add(BAG,'bag',lower,{name:'B',rarity:'F',note:'H',weight:'S',count:'V'});
  add(BAG,'bag',lower,right);
  return grid
 }
 const grid=itemGrid();
 function layout(d){
  const placed=new Map(),spill=[];
  for(const x of d.bag){
   const type=x.type==='武器'?'weapon':x.suit===12?'shield':suitOf(x)?'armor':x.type==='装备'?'gear':x.type==='消耗品'?'consumable':'bag';
   const active=type==='consumable'||x.equipped&&x.count===1;
   const saved=x.sheetSpot&&grid.find(r=>r.tab+r.keys.name===x.sheetSpot&&!placed.has(r)
    &&(r.type===type&&active||r.type==='bag'&&!x.equipped));
   const row=saved||active&&grid.find(r=>r.type===type&&!placed.has(r));
   if(row)placed.set(row,x);else spill.push(x)
  }
  for(const row of grid.filter(r=>r.type==='bag'&&!placed.has(r)))if(spill.length)placed.set(row,spill.shift());
  return placed
 }
 function talentByName(d,v){
  const n=text(v);
  if(!n)return;
  const list=allTalents.filter(t=>[t.name,t.key,t.en,t.alias].includes(n));
  return list.find(t=>t.version===d.version)||list.find(t=>!t.version&&enabled(d,t.pack))||list[0]
 }
 function writeFeatures(d,m){
  const from=d.sheetCells?.[MAIN]||{};
  const pending=new Set(d.features);
  const areas=[...featCells,...styleCells];
  for(const a of areas){
   const title=from[a],desc='BZ'+a.slice(2);
   const hit=talentByName(d,title),keep=title&&(!hit||pending.delete(hit.key));
   m[a]=keep?title:null;
   m[desc]=keep?from[desc]||hit?.note||null:null
  }
  for(const k of pending){
   const f=talentRecord(d,k);
   const a=(f.type==='战斗风格'?styleCells:[]).find(c=>!m[c])||featCells.find(c=>!m[c]);
   if(!a)continue;
   m[a]=f.name;m['BZ'+a.slice(2)]=f.note||null
  }
  const native=cols(['AX'],17,76);
  for(const x of assignedOptions(d)){
   if(native.some(a=>m[a]===x.name)||cols(['BT'],40,45).some(a=>m[a]===x.name))continue;
   const a=native.find(a=>!m[a]&&!m['BC'+a.slice(2)]);
   if(!a)break;
   m[a]=x.name;m['BC'+a.slice(2)]=x.note||null
  }
  const list=careerResources(d);
  for(const x of list){
   const row=resourceRows.find(([key])=>m[key]===x.name)||resourceRows.find(([key])=>!m[key]);
   if(!row)continue;
   const [key,left,max,reset]=row;
   m[key]=x.name;m[left]=x.left;m[max]=x.max;m[reset]=x.recharge||null
  }
 }
 function write(d,sheets={}){
  const result={[MAIN]:{},[ORIGIN]:{},[BAG]:{},[BOOK]:{},[RULES]:{},[TRIP]:{}};
  const m=result[MAIN],o=result[ORIGIN],t=result[TRIP],r=result[RULES];
  for(const [tab,addresses] of Object.entries(extras))for(const a of addresses){
   const v=d.sheetCells?.[tab]?.[a];
   if(['number','boolean','string'].includes(typeof v))result[tab][a]=v
  }
  const player=m.E4||o.E4||null;
  Object.assign(m,{E3:d.name,E4:player,T6:d.race,X20:d.inspired?'是':'否',V24:d.speed,N24:d.temp,
   AI58:d.gold??0,AW79:d.notes||null,B69:jobAlias(d.job),G23:d.acOffset||null});
  if(m.T7===d.race&&d.sheetCells?.[MAIN]?.T6)m.T6=d.sheetCells[MAIN].T6;
  Object.assign(o,{E3:d.name,E4:player,E6:d.background||'自定义背景'});
  jobsAt.forEach((r,i)=>{
   const q=d.careers[i];
   m['E'+r]=q?jobAlias(q.job):null;
   m['I'+r]=careerName(q);
   m['O'+r]=q?.level??null
  });
  coinsAt.forEach((a,i)=>m[a]=d.coins?.[i]??0);
  abilitiesAt.forEach((r,i)=>{
   m['B'+r]=marker((d.training.saves||profile(d).saves).includes(i));
   let rest=d.stats[i];
   for(const col of ['K','M','O']){
    const v=num(d.sheetCells?.[MAIN]?.[col+r]);
    m[col+r]=v||null;rest-=v
   }
   m['I'+r]=rest
  });
  skills.forEach((r,i)=>{
   const rank=skillValue(d,i).rank;
   m['B'+r]=rank===3?'🅞':marker(rank===2);
   m['F'+r]=((d.skills[i]?.extra||0)-num(m.X11))||null
  });
  if(d.training.weapons)m.BC13=d.training.weapons;
  if(d.training.armor)m.BC15=d.training.armor;
  const toolList=Array.isArray(d.training.tools)?d.training.tools:split(d.training.tools);
  tools.forEach((a,i)=>o[a]=toolList[i]||null);
  const hp=cellsFor(d);
  m.BQ1='否';m.AX7=hp.bonus||null;m.BB7=d.max-hp.max||null;
  hitCells.forEach((a,i)=>m[a]=hp.dice[i]??null);
  for(const [id,addresses] of Object.entries(switches))for(const a of addresses)r[a]=marker(sourceOn(d,id));
  const bonusRow=65+clamp((profile(d).magic??3)-3,0,2);
  m['I'+bonusRow]=d.spellBonus||null;
  for(const i of seq(0,8))m['E'+(71+i)]=t['B'+(9+i)]=d.slots[i]??null;
  const cond=d.conditions.map(v=>v==='力竭'&&d.exhaustion?v+' '+d.exhaustion+'级':v);
  Object.assign(t,{B2:d.hp,B3:d.max,B4:d.hd,B5:d.version==='2014'?'5.1':'5.2',B6:d.temp,
   B7:cond.join('、')||null,B8:d.notes||null,B18:d.pactLeft??0});
  writeFeatures(d,m);
  for(const [tab,cells,ids] of spellLists(d)){
   const names=spellNames(d,ids);
   cells.forEach((a,i)=>result[tab][a]=names[i]??null)
  }
  const items=layout(d);
  for(const row of grid){
   const x=items.get(row),v={};
   if(x)Object.assign(v,{name:x.name,weight:x.weight,count:x.count,attuned:marker(x.attuned),
    bonus:(row.type==='armor'?x.defenseBonus:x.bonus)||null,charges:x.capacity?x.charges:null,capacity:x.capacity||null,
    base:row.type==='weapon'?edition(d).arms[x.pic]?.name:suitOf(x)?.[0],
    ac:2+(x.defenseBonus||0),on:x.equipped?'是':'否',rarity:x.rarity,part:x.sheetPart,
    note:x.note,limit:x.sheetLimit??x.count});
   for(const [key,a] of Object.entries(row.keys)){
    result[row.tab][a]=v[key]??(key==='ac'?2:key==='on'?'否':null)
   }
  }
  // 原表只计算常规护甲。无甲防御、法师护甲等差额填入原生 AC 修正格。
  const suit=suitTable.find(r=>r[0]===m.L40),dex=mod(d,1);
  const adjusted=suit?.[1]==='重甲'?0:suit?.[1]==='中甲'?Math.min(2,dex):dex;
  const base=(suit?.[2]??10)+adjusted+num(m.U40)+(m.AS40==='是'?num(m.AQ40):0);
  m.G23=defense(d).total-base||null;
  // 玩家可能已把某个公式改为手填格。仅当能确认公式不在、且已有手填值时写回该格。
  if(sheets.$formula?.[MAIN]){
   const original=new Set(sheets.$formula[MAIN]);
   const direct={L22:d.hp,P22:d.max,L23:d.hd,O23:d.level,D23:defense(d).total};
   abilitiesAt.forEach((r,i)=>direct['F'+r]=d.stats[i]);
   for(const [a,v] of Object.entries(direct))if(!original.has(a)&&filled(sheets[MAIN]?.[a]))m[a]=v
  }
  if(grid.some(row=>row.tab===BAG&&/^Y[234]/.test(row.keys.name)&&num(row.keys.name.slice(1))>=29&&items.has(row)))result[BAG].AS27='有';
  // 工作簿版本或用户自定义公式不同，仍保留已有公式。
  for(const [tab,addresses] of Object.entries(sheets.$formula||{}))if(result[tab])for(const a of addresses)delete result[tab][a];
  return result
 }
 function create(name,job,level,version){
  const d=character(name,job,level);
  // 原表没有这些内容时，不要补入示例角色自带的法术、装备、子职或立绘。
  Object.assign(d,{race:'人类',guard:'auto',path:false,features:[],bag:[],fav:[],version,notes:'',
   book:{known:[],prepared:[],edits:{},groups:[],tags:{},always:[]},sources:[],conditions:[],serial:0});
  return modernize(d)
 }
 function reader(s,previous){
  const before=previous&&(s.$previous||write(previous));
  const formulas=new Set(s.$formula?.[MAIN]||[]);
  const val=(a,t=MAIN)=>s[t]?.[a];
  const old=(a,t=MAIN)=>before?.[t]?.[a];
  const changed=(a,t=MAIN)=>previous?!same(val(a,t),old(a,t)):filled(val(a,t));
  const touched=(cells,t=MAIN)=>cells.some(a=>changed(a,t));
  const direct=a=>filled(val(a))&&!formulas.has(a)&&(!previous||s.$formula?.[MAIN]!=null&&changed(a));
  const trip=a=>changed(a,TRIP)?val(a,TRIP):undefined;
  const warnings=[];
  const warn=msg=>{if(!warnings.includes(msg))warnings.push(msg)};
  const trim=(value,limit,label)=>{
   const t=text(value);
   if(t.length>limit)warn(label+'超过 '+limit+' 字，已截短');
   return t.slice(0,limit)
  };
  return {s,previous,before,val,old,changed,touched,trip,direct,warnings,warn,trim}
 }
 function read(s,previous){
  if(!s?.[MAIN])throw Error('找不到「主要」页，请使用悲灵 2024 人物卡模板');
  const ctx=reader(s,previous),{val,changed,touched,trip,trim,warn,warnings}=ctx;
  const proposed=[MAIN,ORIGIN].find(tab=>changed('E3',tab)&&filled(val('E3',tab)));
  const name=trim(proposed?val('E3',proposed):text(val('E3'))||val('E3',ORIGIN),24,'角色名');
  if(!name)throw Error('请填写「主要」E3 或「起源」E3 的角色名');
  const job=jobOf(val('E6'));
  if(!job)throw Error(filled(val('E6'))?'无法识别「主要」E6 的主职，请选择支持的职业':'请填写「主要」E6 的主职');
  let version=previous?.version||'2024';
  if(filled(trip('B5'))){
   const v=text(trip('B5')).toLowerCase();
   if(['5.1','5.0','5','5e','5.1e','2014'].includes(v))version='2014';
   else if(['5.2','5.2e','5.5','5.5e','2024'].includes(v))version='2024';
   else throw Error('「行旅」B5 请填写 5.1 或 5.2')
  }
  const d=previous?copy(previous):create(name,job,bounded(val('O6'),1,20,1),version);
  d.name=name;d.version=version;
  const jobEdit=!previous||touched(cols(['E','I','O'],6,8));
  if(jobEdit)readJobs(d,ctx);
  for(const [id,addresses] of Object.entries(switches)){
   if(!touched(addresses,RULES))continue;
   const set=addresses.map(a=>val(a,RULES)).filter(filled);
   const on=!set.length||set.some(marked);
   d.disabled=on?d.disabled.filter(k=>k!==id):unique([...d.disabled,id])
  }
  if(!previous)for(const q of d.careers){
   const id=optionalJobs[q.job];
   if(id&&!switches[id]?.some(a=>filled(val(a,RULES))))d.disabled=d.disabled.filter(k=>k!==id)
  }
  if(changed('T6')||changed('T7')){
   const race=trim(val('T6'),48,'种族')||'人类';
   const sub=text(val('T7')),rows=raceRows(d),row=rows.find(r=>sub&&r.name===sub)||rows.find(r=>r.name===race);
   d.race=row?.name||race;
   if(row)d.racePack=row.pack;
   else{
    const other=atlas.races.find(r=>r.name===race);
    if(other)d.racePack=pagePack(other.page);else delete d.racePack
   }
   if(sub&&row?.name===sub){
    d.sheetCells??={};d.sheetCells[MAIN]??={};d.sheetCells[MAIN].T6=race
   }
   if(!previous||!filled(val('V24')))d.speed=row?.speed||30
  }
  if(changed('E6',ORIGIN)){
   const bg=trim(val('E6',ORIGIN),200,'背景');
   const hit=atlas.backgrounds.find(r=>r.name===bg);
   d.background=bg==='自定义背景'?'':bg;
   if(hit)d.bgPage=hit.page;else delete d.bgPage
  }
  if(changed('V24'))d.speed=bounded(val('V24'),0,999,30);
  if(changed('X20'))d.inspired=marked(val('X20'));
  if(changed('AI58'))d.gold=bounded(val('AI58'),0,9999999);
  if(touched(coinsAt))d.coins=coinsAt.map(a=>bounded(val(a),0,9999999));
  readExtras(d,ctx);
  readProficiencies(d,ctx);
  readTalents(d,ctx);
  readItems(d,ctx);
  readMagic(d,ctx);
  if(previous&&(jobEdit||d.version!==previous.version||touched(Object.values(switches).flat(),RULES)||
   touched([...featCells,...styleCells])||changed('E6',ORIGIN)))reconcile(d,previous);
  readVitals(d,ctx,jobEdit);
  if(!previous||changed('AW79')||changed('B8',TRIP)){
   d.notes=trim(changed('AW79')?val('AW79'):trip('B8'),2000,'备注')
  }
  readNarrative(d,ctx);
  return {card:d,warnings}
 }
 function readNarrative(d,{val,old,changed,trim}){
  let note=d.notes;
  function replace(prior,next){
   if(prior===next)return;
   const oldBlock='\n'+prior+'\n',body='\n'+note+'\n';
   if(prior&&body.includes(oldBlock))note=body.replace(oldBlock,()=>next?'\n'+next+'\n':'\n').trim();
   else if(next&&!body.includes('\n'+next+'\n'))note=[note,next].filter(Boolean).join('\n')
  }
  for(const a of ['BL79','CA79','CS79'])if(changed(a))replace(text(old(a)),text(val(a)));
  for(const [a,k] of [['S11','个性'],['S13','理念'],['S14','羁绊'],['S15','缺陷'],['S17','背景故事']]){
   if(!changed(a,ORIGIN))continue;
   const entry=v=>filled(v)?k+' · '+text(v):'';
   replace(entry(old(a,ORIGIN)),entry(val(a,ORIGIN)))
  }
  if(languages.some(a=>changed(a,ORIGIN))){
   const line=get=>{
    const list=languages.map(a=>text(get(a,ORIGIN))).filter(Boolean);
    return list.length?'语言 · '+list.join('、'):''
   };
   replace(line(old),line(val))
  }
  if(note!==d.notes)d.notes=trim(note,2000,'备注')
 }
 function readJobs(d,{previous,val,changed,warn}){
  const careers=[];
  for(const r of jobsAt){
   if(!filled(val('E'+r)))continue;
   const j=jobOf(val('E'+r)),level=filled(val('O'+r))?Number(val('O'+r)):1;
   if(!j)throw Error('无法识别「主要」E'+r+' 的职业');
   if(!Number.isInteger(level)||level<1||level>20)throw Error('「主要」O'+r+' 的职业等级须为 1 到 20');
   if(careers.some(q=>q.job===j))throw Error('「主要」E'+r+' 与前面的职业重复');
   const prior=d.careers.find(q=>q.job===j);
   const q={...prior,job:j,level,path:careerKey(j,val('I'+r))};
   if(previous&&changed('E'+r)&&!changed('I'+r))q.path=prior?.path||'';
   if(careers.length){q.known??=[];q.prepared??=[]}
   careers.push(q)
  }
  if(previous)careers.push(...d.careers.slice(3).filter(x=>!careers.some(y=>x.job===y.job)));
  const level=total(careers.map(q=>q.level));
  if(level>20)throw Error('所有职业合计等级不能超过 20');
  // 调换主职时，保持书中已有的职业来源。
  if(previous&&careers[0].job!==d.job){
   const oldPrimary=careers.slice(1).find(q=>q.job===d.job);
   if(oldPrimary){
    oldPrimary.known=d.book.known;oldPrimary.prepared=d.book.prepared;
    d.book.known=careers[0].known||[];d.book.prepared=careers[0].prepared||[]
   }else{
    d.book.known=unique([...d.book.known,...(careers[0].known||[])]);
    d.book.prepared=unique([...d.book.prepared,...(careers[0].prepared||[])])
   }
   delete careers[0].known;delete careers[0].prepared
  }
  const order=[careers[0].job];
  function add(j){if(order.filter(x=>x===j).length<careers.find(q=>q.job===j)?.level)order.push(j)}
  previous?.order.slice(1).forEach(add);
  for(const q of careers)for(let i=0;i<q.level;i++)add(q.job);
  Object.assign(d,{careers,level,job:careers[0].job,path:!!careers[0].path,order})
 }
 function readExtras(d,{val,changed,before}){
  for(const [tab,cells] of Object.entries(extras))for(const a of cells){
   if(!changed(a,tab))continue;
   const v=val(a,tab);
   if(!filled(before?.[tab]?.[a])&&same(defaults[tab]?.[a],v))continue;
   if(!filled(v)){
    if(d.sheetCells?.[tab])delete d.sheetCells[tab][a];
    continue
   }
   if(typeof v==='string'&&v.length>32767)continue;
   d.sheetCells??={};d.sheetCells[tab]??={};d.sheetCells[tab][a]=v
  }
 }
 function readProficiencies(d,{s,val,touched,previous,changed,direct,trim}){
  abilitiesAt.forEach((r,i)=>{
   const fields=['I','K','M','O'].map(c=>c+r);
   if(!previous||touched(fields)||direct('F'+r)){
    const initial=num(val('I'+r),10);
    const rest=total(fields.slice(1).map(a=>num(val(a))));
    const sum=filled(val('I'+r))?initial+rest:num(val('F'+r),10+rest);
    d.stats[i]=bounded(direct('F'+r)&&s.$formula?.[MAIN]?val('F'+r):sum,1,30);
    for(const a of fields.slice(1))if(changed(a)){
     d.sheetCells??={};d.sheetCells[MAIN]??={};
     if(filled(val(a)))d.sheetCells[MAIN][a]=num(val(a));else delete d.sheetCells[MAIN][a]
    }
   }
  });
  if(touched(cols(['B'],13,18))){
   const saves=seq(0,5).filter(i=>marked(val('B'+abilitiesAt[i])));
   if(previous||saves.length)d.training.saves=saves
  }
  skills.forEach((r,i)=>{
   if(!touched(['B'+r,'F'+r,'X11']))return;
   const v=val('B'+r),extra=bounded(num(val('F'+r))+num(val('X11')),-30,30);
   const rank=expert(v)?3:marked(v)?2:d.careers.some(q=>q.job==='吟游诗人'&&q.level>=2)?1:0;
   if(!previous&&!rank&&!extra)return;
   const current=d.skills[i]||{};
   d.skills[i]={...current,extra};
   if(changed('B'+r)&&(previous||rank))d.skills[i].rank=rank
  });
  for(const [a,key] of [['BC13','weapons'],['BC15','armor']])if(changed(a))d.training[key]=trim(val(a),200,'熟练项');
  if(touched(tools,ORIGIN)||changed('BC14')){
   const list=tools.map(a=>text(val(a,ORIGIN))).filter(Boolean);
   d.training.tools=trim(list.join('、')||val('BC14'),200,'熟练工具')
  }
  const bonus='I'+(65+clamp((profile(d).magic??3)-3,0,2));
  if(changed(bonus))d.spellBonus=bounded(val(bonus),-10,10)
 }
 function readTalents(d,{val,old,changed,previous,warn}){
  const cells=[...featCells,...styleCells];
  const lookup=v=>talentByName(d,v);
  for(const a of cells){
   const desc='BZ'+a.slice(2);
   if(!changed(a)&&!changed(desc))continue;
   const f=lookup(val(a)),before=lookup(old(a)),n=text(val(a));
   if(before&&!cells.some(other=>lookup(val(other))?.key===before.key)){
    d.features=d.features.filter(k=>k!==before.key);delete d.featPacks[before.key]
   }
   if(f){
    if(!d.features.includes(f.key))d.features.push(f.key);
    d.featPacks[f.key]=f.pack||'core'
   }else if(n)warn('未识别专长「'+n.slice(0,32)+'」，再次导出时保留原文');
   if(n){
    d.sheetCells??={};d.sheetCells[MAIN]??={};
    d.sheetCells[MAIN][a]=n;
    if(filled(val(desc))&&(!previous||changed(desc)||!changed(a)))d.sheetCells[MAIN][desc]=text(val(desc));
    else delete d.sheetCells[MAIN][desc]
   }else if(d.sheetCells?.[MAIN]){
    delete d.sheetCells[MAIN][a];delete d.sheetCells[MAIN][desc]
   }
  }
  const options=[...cols(['AX'],17,76),...cols(['BT'],40,45)];
  for(const a of options)if(changed(a)){
   const option=v=>classOptions.find(o=>[o.name,o.en].includes(text(v))&&d.careers.some(q=>q.job===o.job));
   const prior=option(old(a)),next=option(val(a));
   if(prior)d.classOptions=(d.classOptions||[]).filter(k=>k!==prior.id);
   if(next)d.classOptions=unique([...(d.classOptions||[]),next.id])
  }
  const resources=careerResources(d);
  for(const [key,left] of resourceRows){
   if(!changed(left)||!filled(val(left)))continue;
   const resource=resources.find(r=>r.name===text(val(key)));
   if(resource)d.spent[resource.id]=resource.max-bounded(val(left),0,resource.max)
  }
 }
 function readItems(d,ctx){
  const {val,touched,changed,trim,warn,previous}=ctx;
  const placed=previous?layout(d):new Map();
  let magic;
  function remove(x){
   d.bag=d.bag.filter(y=>y.uid!==x.uid);
   d.sources=d.sources.filter(s=>s.kind!=='物品'||s.itemId!==x.uid)
  }
  for(const row of grid){
   const {tab,type,keys}=row;
   if(!touched(row.addresses,tab))continue;
   const get=k=>keys[k]&&val(keys[k],tab);
   const edit=k=>keys[k]&&changed(keys[k],tab);
   let x=placed.get(row);
   const name=trim(get('name')||get('base')||(type==='shield'&&marked(get('on'))?'盾牌':''),100,'物品名称');
   if(!name){if(x)remove(x);continue}
   const base=text(get('base'));
   const match=Object.entries(edition(d).arms).find(([,a])=>[a.name,a.title].includes(base||name));
   const suit=suitTable.findIndex(a=>a[0]===(base||name));
   if(!x||edit('name')&&name!==x.name){
    magic??=magicInventory(d);
    const found=magic.find(v=>[v.name,v.alias,v.magicKey,v.en].includes(name));
    if(x&&(x.magicKey||found)){remove(x);x=null}
    if(!x){
     if(found)x=createItem(d,found);
     else{
      const cat=type==='weapon'||match?'武器':type==='consumable'||/药水|药剂|卷轴/.test(name)?'消耗品':
        type!=='bag'||suit>=0?'装备':'物品';
      x={uid:++d.serial,name,type:cat,pic:cat==='武器'?Number(match?.[0]||13):cat==='消耗品'?8:cat==='装备'?10:9,
       note:'',count:1};
      d.bag.push(x)
     }
     x.equipped=type!=='bag'&&type!=='consumable';
     if(suit>=0)x.suit=suit
    }
   }
   x.name=name;
   x.sheetSpot=tab+keys.name;
   if(type==='weapon'){
    x.type='武器';
    if(match)x.pic=+match[0];
    else if(!weaponTypes.includes(x.pic))x.pic=13;
    if(base&&!match)warn('「'+base.slice(0,32)+'」缺少武器数据，请核对伤害骰')
   }
   if(type==='armor'){
    x.type='装备';
    if(suit>=0)x.suit=suit;
    else if(base)warn('「'+base.slice(0,32)+'」缺少护甲数据，请核对护甲等级')
   }
   if(type==='shield'){
    x.type='装备';x.suit=12;x.equipped=marked(get('on'));
    x.defenseBonus=bounded(num(get('ac'),2)-2,0,10)
   }
   if(edit('count'))x.count=bounded(get('count'),0,999,1);
   if(edit('limit'))x.sheetLimit=bounded(get('limit'));
   if(edit('bonus'))x[type==='armor'?'defenseBonus':'bonus']=bounded(get('bonus'),0,10);
   if(edit('weight'))x.weight=bounded(get('weight'),0,9999);
   if(edit('rarity'))x.rarity=trim(get('rarity'),200,'稀有度');
   if(edit('part'))x.sheetPart=trim(get('part'),100,'装备部位');
   if(edit('attuned'))x.attuned=marked(get('attuned'));
   if(edit('note'))x.note=trim(get('note'),500,'物品说明');
   if(edit('charges')||edit('capacity')){
    x.capacity=bounded(get('capacity'),0,999,x.capacity||bounded(get('charges')));
    x.charges=bounded(get('charges'),0,x.capacity,x.capacity)
   }
  }
 }
 function readMagic(d,{val,old,touched,changed,warn,trim,previous}){
  const tables=[[BOOK,known],[MAIN,prepared],[MAIN,cantrips],[MAIN,free]];
  if(!tables.some(([tab,cells])=>touched(cells,tab)))return;
  const books=[d.book,...d.careers.slice(1)],prior=previous?spellLists(previous):[];
  const md=d.book.edits,local=new Map(Object.entries(md).map(([k,x])=>[x.name,+k]));
  function identify(v,level){
   const n=text(v);
   if(!n)return;
   if(local.has(n))return local.get(n);
   const key=atlasSpell(d,n);
   if(key!=null)return key;
   let id=Math.max(999,...Object.keys(md).map(Number))+1;
   while(info[id]&&Number.isSafeInteger(id))id++;
   if(!Number.isSafeInteger(id)||id>Number.MAX_SAFE_INTEGER-1)throw Error('自定义法术编号超出范围');
   md[id]={name:trim(n,36,'法术名'),level,school:schools[0],use:'辅助',time:actions[0],range:'',
    group:'',pic:spellIds[0],formula:'',mode:'效果',description:''};
   local.set(n,id);
   warn('「'+n.slice(0,32)+'」已作为自定义法术导入，请核对环阶与说明');
   return id
  }
  const additions=[],removals=[];
  tables.forEach(([tab,cells],i)=>{
   if(!touched(cells,tab)){additions.push([]);removals.push([]);return}
   const before=prior[i]?.[2]||[];
   const now=unique(cells.map((a,k)=>{
    if(!changed(a,tab)&&before[k]!=null)return before[k];
    const ring=i===2?0:i===0?1:bounded(val(({Q:'P',Y:'X',AG:'AF',AO:'AN'})[a.replace(/\d/g,'')]+a.match(/\d+/)[0]),0,9,1);
    return identify(val(a,tab),ring)
   }).filter(Number.isInteger));
   additions.push(now.filter(k=>!before.includes(k)));
   removals.push(before.slice(0,cells.length).filter(k=>!now.includes(k)))
  });
  for(const k of [...removals[0],...removals[2]])for(const b of books){
   if(!b.prepared.includes(k)||removals[1].includes(k))b.known=b.known.filter(id=>id!==k)
  }
  for(const k of removals[1])for(const b of books)b.prepared=b.prepared.filter(id=>id!==k);
  for(const k of removals[3])d.sources=d.sources.filter(s=>s.k!==k||s.kind==='物品');
  for(const k of unique([...additions[0],...additions[1],...additions[2]])){
   const def=spellDef(d,k),idx=books.findIndex(b=>b.known.includes(k));
   const match=d.careers.findIndex(q=>def.classes?.some(c=>[q.job,jobAlias(q.job)].includes(c)));
   const b=books[idx>=0?idx:match>=0?match:0];
   if(!b.known.includes(k))b.known.push(k);
   if(def.level>0&&additions[1].includes(k)&&!b.prepared.includes(k))b.prepared.push(k)
  }
  for(const k of additions[3])if(!d.sources.some(s=>s.k===k)){
   d.sources.push({k,kind:'其他',name:'无消耗法术',ability:profile(d).magic??3,cost:0,max:0,left:0,pay:'不限',dc:0})
  }
 }
 function readVitals(d,ctx,jobsChanged){
  const {s,val,changed,trip,touched,previous,trim,direct,warn}=ctx;
  const formulaInfo=!!s.$formula?.[MAIN];
  const explicit=a=>direct(a)&&(formulaInfo||!previous);
  const hp=cellsFor(d);
  const hpSources=['BQ1','AX7','BB7',...hitCells];
  const manual=val('BQ1')==='否';
  const dice=manual?hitCells.map(a=>num(val(a))):hp.dice;
  const calcHP=total(dice)+(mod(d,2)+num(val('AX7'))+(manual?0:hp.bonus))*d.level+num(val('BB7'));
  if(explicit('P22')&&num(val('P22'))>0)d.max=bounded(val('P22'),1);
  else if(filled(trip('B3')))d.max=bounded(trip('B3'),1);
  else if(!previous){
   const computed=num(val('P22'))||num(val('BF7'));
   const fallback=manual&&total(dice)===0?hp.max+num(val('BB7')):calcHP;
   d.max=bounded(computed>0?computed:fallback,1)
  }else if(touched(hpSources))d.max=bounded(calcHP,1);
  else if(jobsChanged||d.stats[2]!==previous.stats[2]){
   d.max=bounded(previous.max+hp.max-cellsFor(previous).max,1)
  }
  // 带公式的 L22 / L23 在 Excel 重算后总是满值，不能覆盖应用中扣过的量。
  if(explicit('L22')&&(num(val('L22'))>0||num(val('P22'))>0||formulaInfo||!filled(val('P22'))))d.hp=bounded(val('L22'),0,d.max);
  else if(filled(trip('B2')))d.hp=bounded(trip('B2'),0,d.max);
  else if(!previous)d.hp=bounded(num(val('P22'))>0?val('L22'):null,0,d.max,d.max);
  else if(d.max!==previous.max)d.hp=bounded(previous.hp+Math.max(0,d.max-previous.max),0,d.max);
  if(changed('N24')||changed('B6',TRIP))d.temp=bounded(changed('N24')?val('N24'):trip('B6'));
  if(changed('B7',TRIP)){
   const conditions=split(trip('B7'));
   delete d.exhaustion;
   d.conditions=unique(conditions.map(c=>{
    const found=c.match(/^力竭\s*([1-6])\s*级?$/);
    if(found){d.exhaustion=Number(found[1]);return '力竭'}
    return trim(c,12,'状态')
   }));
   if(!d.conditions.includes('专注')&&d.focusName)clearFocus(d)
  }
  if(d.hp>0&&d.dying)delete d.dying;
  if(explicit('D23')&&num(val('D23'))>0){
   d.guard='manual';d.ac=bounded(val('D23'),1,50);d.acOffset=0
  }else if(changed('G23')){
   const offset=previous?num(previous.acOffset)+num(val('G23'))-num(ctx.old('G23')):num(val('G23'));
   d.acOffset=bounded(offset,-30,30)
  }
  if(!previous||jobsChanged||explicit('L23')||filled(trip('B4'))){
   const max=diceMax(d),remaining={...max};
   if(previous)for(const [k,n] of Object.entries(max)){
    const spent=(diceMax(previous)[k]||0)-(previous.dice[k]||0);
    remaining[k]=Math.max(0,n-spent)
   }
   const current=!previous&&num(val('O23'),d.level)===d.level?val('L23'):null;
   const wanted=explicit('L23')?val('L23'):filled(trip('B4'))?trip('B4'):current;
   let diff=filled(wanted)?bounded(wanted,0,d.level)-total(Object.values(remaining)):0;
   for(const k of Object.keys(max)){
    const delta=clamp(diff,-remaining[k],max[k]-remaining[k]);
    remaining[k]+=delta;diff-=delta
   }
   d.dice=remaining;d.hd=total(Object.values(remaining))
  }
  const limits=caps(d);
  if(!previous)d.slots=[...limits];
  for(let i=0;i<limits.length;i++){
   const key='E'+(71+i),t='B'+(9+i);
   if(!changed(key)&&!changed(t,TRIP))continue;
   const v=changed(key)?val(key):trip(t);
   d.slots[i]=bounded(v,0,limits[i],limits[i]);
   if(filled(v)&&+v>limits[i])warn((i+1)+' 环法术位已按当前职业上限调整');
   if(d.slotSpent)d.slotSpent[i]=limits[i]-d.slots[i]
  }
  const pact=pactPool(d);
  if(!previous||changed('B18',TRIP))d.pactLeft=bounded(trip('B18'),0,pact.max,pact.max)
 }
 return {read,write}
})();
