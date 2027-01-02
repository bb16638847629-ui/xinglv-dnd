// Subclass spellcasting uses class level. A character's total level only
// determines character-wide limits and scaling (e.g. cantrip damage).
function castingExtra(d,q,on){
 const pathDoc=on?pathData(d,q.job,q.path):null,n=q.level;
 const out={pathDoc,schoolStudy:q.job==='法师'&&[951,952,953,954,3459,3460,3461,3462].includes(pathDoc?.page)};
 if(on&&n>=3){
  const special=(list,ability,cantrips,prepared,slots,knownSlots=false)=>Object.assign(out,{castList:list,specialAbility:ability,specialSlots:{cantrips,prepared,slots:slots.filter(x=>x>0)},knownSlots});
  if(q.path==='秘术武者'){
   const [p,...s]=atlas.monkSlots[n-3];special('术士',4,2+Number(n>=10),p,s)
  }else if(q.path==='筑灭师'){
   const [c,p,...s]=atlas.covenants[n-1];special('邪狱使',5,c,p,s,true)
  }else if(q.path==='渎魂圣约'){
   const [c,p,m,r]=atlas.bloodPact[n-3];
   special('邪术师',3,c,p,[],true);out.specialSlots.slots=Array(r).fill(0);out.specialSlots.slots[r-1]=m;out.bloodMagic=true
  }
 }
 return out
}
function bloodSlot(d){
 const q=pathChosen(d,'血猎手');
 if(q?.path!=='渎魂圣约')return {ring:0,max:0};
 const [,,max,ring]=atlas.bloodPact[q.level-3];return {ring,max}
}
function pathSpells(d){
 const t=d.pathDoc;if(!t)return [];
 const selected=t.variant?.[d.branchChoice?.[t.page]];
 const grant=t.page===3458?atlas.vestige[d.vestige??0][1]:[...(t.grant||[]),...(selected?.[1]||[])];
 return unique(grant.filter(([l])=>d.level>=l).map(([,name])=>atlasSpell(d,name,pagePack(t.page))).filter(Number.isInteger))
}
function expandedSpells(d){
 const t=d.pathDoc;if(!t?.expanded)return [];
 return unique(t.expanded.map(([,s])=>atlasSpell(d,s,pagePack(t.page))).filter(Number.isInteger))
}
function optionalSpells(d){
 const a=[];let top;
 function add(name,title,pack,opts={}){
  const k=typeof title==='number'?title:atlasSpell(d,title,pack);
  if(Number.isInteger(k))a.push({k,name,granted:true,active:enabled(d,pack),ability:d.featAbility??profile(d).magic??3,...opts})
 }
 const bg=backgroundFeat(d);
 for(const key of featNames(d)){
  const f=bg?.key===key?bg:talentRecord(d,key);
  if(!f.spells&&!f.scholar)continue;
  const active=ownsFeat(d,key);
  for(const title of f.spells||[]){
   const opts={active,bonusFire:key==='咒火火花',bonusWard:key==='奥法护佑者'};
   if(key==='寒地施法者'&&d.featureChoices?.cold?.some(k=>checkPack(d,k))&&optionSpellChoices(d).some(t=>t.id==='cold'))continue;
   if(['魔宠密友','尚武魔宠','翠色魔法','夜宴狂欢之恩惠'].includes(f.name))opts.id='feat.'+f.page+'.'+f.name;
   add(f.name,title,f.pack,opts)
  }
  if(f.scholar)top??=Math.max(slotLimit(d).length,pactPool(d).ring,bloodSlot(d).ring);
  for(const title of (f.scholar||[]).slice(0,top))add(f.name,title,f.pack,{active})
 }
 if(pathIs(d,7285))add('猫之宠爱','Speak with Animals',pagePack(7285),{ability:5,atWill:true});
 if(pathIs(d,4997)){
  const [deity,,title]=atlas.scions[d.scion??0];add('三神门徒 · '+deity,title,'frh',{ability:3})
 }
 for(const t of optionSpellChoices(d)){
  for(const k of d.featureChoices?.[t.id]||[])if(choiceSupports(d,t,k))add(t.name,k,t.pack,{ability:t.ability,...t.mode})
 }
 for(const q of assignedOptions(d))if(optionActive(d,q)){
  const opt=invocations[q.name];
  if(opt)add(q.name,opt[0],q.pack,{ability:5,atWill:true})
 }
 return a
}
const invocations={'幽影护甲':['Mage Armor'],'千面之颜':['Disguise Self'],'邪魔活力':['False Life'],'幻象迷踪':['Silent Image'],'超凡跳跃':['Jump'],'万形之主':['Alter Self'],'坟茔殁语':['Speak with Dead'],'穹宇尽视':['Arcane Eye'],'融身入影':['Invisibility'],'魔甲术':['Mage Armor'],'魔眼窥秘':['Detect Magic'],'千面之相':['Disguise Self'],'迷踪幻象':['Silent Image'],'兽语者':['Speak with Animals'],'异界之跃':['Jump'],'阴影帷幕':['Invisibility'],'异象视界':['Arcane Eye'],'万千面相':['Alter Self'],'墓园低语':['Speak with Dead'],'幻象大师':['Silent Image']};
function optionSpellChoices(d){
 const a=[],add=(id,name,job,ability,ring,count,names)=>a.push({id,name,job,ability,ring,count,names});
 if(pathIs(d,3456))add('arrow','魔射学识','法师',3,0,1,['Druidcraft','Prestidigitation']);
 if(pathIs(d,3455)){
  add('arcane','奥秘学者','法师',4,0,2);
  if(jobLevel(d,'牧师')>=17)for(let i=6;i<=9;i++)add('arcana'+i,'奥术精通 · '+rings[i],'法师',4,i,1)
 }
 addChoiceSpells(d,a);
 if(pathIs(d,7497)&&jobLevel(d,'魔战士')>=7)a.push({id:'arcaneStudent',name:'秘术学者',job:'法师',ability:3,ring:null,count:2,min:1,max:caps(project(d,d.careers.findIndex(q=>q.job==='魔战士'))).length});
 if(pathIs(d,4992))add('moon','原初学识','德鲁伊',5,0,1);
 return a
}
function choiceSupports(d,t,k){
 const v=edition(d).spells[k];if(!v||t.ring!=null&&v.level!==t.ring||t.min!=null&&t.min>v.level||t.max!=null&&v.level>t.max||t.time&&v.time!==t.time)return false;
 if(t.school&&![].concat(t.school).includes(v.school))return false;
 return t.names?t.names.some(n=>atlasSpell(d,n)===k):!t.job||[].concat(t.job).some(j=>v.classes.includes(j))
}
function songActive(d){
 return d.conditions.includes('剑歌')&&pathIs(d,4999)&&!worn(d,'armor')&&!worn(d,'shield')
}
function atlasResources(d){
 const a=[],int=Math.max(1,mod(d,3)),wis=Math.max(1,mod(d,4));
 const add=(id,name,max,recharge,text)=>{
  if(max>0)a.push({id,name,max,left:Math.max(0,max-(d.spent[id]||0)),recharge,text})
 };
 function doc(page,level,name,max=1,reset='长休',id='doc'+page){
  if(!pathIs(d,page))return;
  const t=atlas.paths.find(x=>x.page===page);if(jobLevel(d,t.job)<level)return;
  const hint=t.levels.find(x=>x[1]===name)?.[2]||'';
  add(id,name,max,reset,t.name+' · '+hint)
 }
 doc(4999,3,'剑歌',int,'长休','songFR');
 doc(4993,17,'神圣预知');doc(4994,3,'群体恢复',1,'短休');doc(4995,20,'巨灵贵胄');
 doc(4996,7,'凝冻之魂');doc(4996,11,'寒心复仇',wis,'长休','winter');
 doc(4997,3,'嗜血',int);doc(3455,6,'驱法复原',1,'短休');
 doc(3456,3,'奥术射击',int,'短休');doc(3459,3,'王车易位',int);
 doc(3459,14,'裂分召唤',1,'长休','summons');
 doc(7285,10,'九命猫',9,'手动');
 if(ownsFeat(d,'咒火火花'))add('fireSpark','咒火之焰',prof(d),'长休','将圣火术改为附赠动作。按通常动作施展不花费次数。');
 if(ownsFeat(d,'预言专家'))add('foresight','先见干预',1,'长休','用法术位施放预言法术也可恢复。');
 if(ownsFeat(d,'奥法渗透者'))add('infiltrate','诡影迷踪',prof(d),'长休',talentRecord(d,'奥法渗透者').note);
 addFeatResources(d,add);
 const pool=bloodSlot(d);if(pool.max)add('bloodSlot','渎魂契约 · '+rings[pool.ring],pool.max,'短休','独立契约法术位。施法时可选择使用。');
 for(const q of d.careers){
  const {job:j,level:n}=q,t=extensionJobs[j];if(!t||!jobOn(d,j))continue;
  const r=t.grid[n-1],id='job'+t.page;
  if(j==='邪狱使')add(id,'缄印',+r[1],'短休','极恶禁令 · '+r[2]);
  if(j==='督军')add(id,'统御骰',+r[0],'短休','统御骰 '+r[1]+' · 依照所选指令结算。');
  if(j==='铳士')add(id,'风险骰',parseInt(r[1]),'短休','当前可用上限 '+r[1]+'。');
  if(j==='拳斗士')add(id,'锐气',+r[2],'短休','拳斗伤害骰 '+r[1]+'。');
  if(j==='血族')add(id,'鲜血点',+r[1],'手动','血饲 '+r[2]+' · 按吸取与消耗手动调整。')
 }
 return a
}
function restHold(d){
 const current=new Set([...atlasResources(d).filter(t=>t.recharge!=='手动').map(t=>t.id),...optionalSpells(d).filter(s=>s.active&&checkPack(d,s.k)).map(s=>s.id)]);
 const persistent=/^(?:doc\d+|feat\.|job\d+|fireSpark|foresight|infiltrate|songFR|winter|summons|bloodSlot)/;
 return Object.fromEntries(Object.entries(d.spent).filter(([id])=>persistent.test(id)&&!current.has(id)))
}
const heavyArms=[506,507,508,509,510,513,524,521,14];
function atlasTrained(d,a,k){
 if(simpleTraining(d,a,k))return true;
 if(pathIs(d,4999)&&!a.ranged&&!heavyArms.includes(k)&&!a.heavy&&!a.twoHanded)return true;
 return false
}
function simpleTraining(d,a,k){
 return d.careers.some((q,i)=>{
  if(!extensionJobs[q.job]||!jobOn(d,q.job))return false;
  const txt=proficiency(d,i);
  return !!(a.simple&&txt.includes('简易')||txt.includes('军用武器')||a.ranged&&txt.includes('军用远程')||[2,501,502,511,530,531,533].includes(k)&&txt.includes('轻型军用'))
 })
}
function bladeAbility(d,a,trained){
 if(!trained||!songActive(d))return;
 const normal=a.finesse?Math.max(d.stats[0],d.stats[1]):d.stats[a.ranged?1:0];
 if(d.stats[3]>=normal)return 3
}
function expandedAttacks(d){
 const n=jobLevel(d,'法师');
 if(n>=6&&pathIs(d,4999))return 2;
 return d.careers.some(q=>jobOn(d,q.job)&&extensionJobs[q.job]?.grid.slice(0,q.level).some(r=>r.some(c=>String(c).includes('额外攻击'))))?2:1
}
function weaponEffects(d,w,a,trained,two){
 const text=[],n=jobLevel(d,'战士');
 if(ownsFeat(d,'散塔林会暴徒'))text.push('见缝插针 · 借机攻击可掷两组伤害骰，选用其中一组。');
 if(ownsFeat(d,'血海漂橹之恩惠')&&d.hp<=hitLimit(d)/2)text.push('痛心切骨 · 浴血时每回合一次可追加 '+prof(d)+' 同类伤害。');
 if(ownsFeat(d,'妖精诡术'))text.push('惊惶打击 · 命中后可花次数，目标感知豁免 DC '+(8+prof(d)+mod(d,d.featAbility??profile(d).magic??3))+'。');
 if(pathIs(d,4996))text.push('冻原探索者 · 每个目标每回合一次，命中可额外造成 1d'+(jobLevel(d,'游侠')>=11?6:4)+' 寒冷伤害。');
 if(pathIs(d,3456)&&a.ranged){
  text.push('奥术射击 · 使用弹药时每回合一次，射击骰 d'+(n>=18?12:n>=15?10:n>=10?8:6)+'，豁免 DC '+(8+prof(d)+mod(d,3))+'。');
  if(n>=7)text.push('曲线射击 · 未命中可用附赠动作转攻另一目标。')
 }
 if(songActive(d)&&bladeAbility(d,a,trained)===3)text.push('剑歌 · 本次熟练武器的攻击与伤害已使用智力。');
 if(pathIs(d,4999)&&jobLevel(d,'法师')>=6)text.push('剑咏者 · 可用一道动作施展的法师戏法替代一次攻击。');
 if(jobLevel(d,'拳斗士'))text.push('拳斗 · 合适武器或徒手攻击可改用 '+extensionJobs.拳斗士.grid[jobLevel(d,'拳斗士')-1][1]+'。');
 const opts=assignedOptions(d).filter(t=>optionActive(d,t)&&/战技|血咒|射击/.test(t.category));
 for(const t of opts.slice(0,6))text.push(t.name+' · '+optionNote(d,t));
 return text
}
function appliesToSchool(v,key){return searchKey(v.school)===searchKey(key.replace(/专家$/,''))}
function spellEffects(d,v,ring,s){
 const out=[],cleric=jobLevel(d,'牧师'),n=jobLevel(d,'术士'),wizard=jobLevel(d,'法师');
 if(pathIs(d,4998)&&s.job!=null&&d.careers[s.job].job==='术士'){
  out.push('咒火迸发 · 自己回合消耗术法点时，每回合一次。可获得 1d4 '+signed(mod(d,5)+(n>=14?n:0))+' 临时生命，或造成 1d'+(n>=14?8:4)+' 火焰或光耀伤害。');
  if(v.name==='法术反制'&&n>=6)out.push('汲纳法术 · 目标豁免失败，恢复 1d4 术法点。')
 }
 if(pathIs(d,4996)&&v.title==="Hunter's Mark")out.push('冬猎霜寒 · 临时生命 1d10 + '+jobLevel(d,'游侠')+'。');
 if(pathIs(d,4995)&&['至圣斩','神圣斩'].includes(v.name))out.push('元素斩 · 可消耗一次引导神力追加效果。');
 if(pathIs(d,3455))out.push('调整魔法 · 花一次引导神力，使一个目标获得 2d8 + '+cleric+' 临时生命，或使一个可见目标的首次成功豁免减去 1d6。');
 if(pathIs(d,3457)&&jobLevel(d,'武僧')>=6&&!ring&&v.classes?.includes('术士'))out.push('秘法战斗风格 · 以动作施展的术士戏法可替换攻击动作的一次徒手打击。');
 if(pathIs(d,3461)&&ring&&v.school==='死灵')out.push('死灵魔典 · 用法术位时，可让 60 尺内一名亡灵恢复 '+(wizard+ring)+' 生命。');
 if(pathIs(d,4999)&&wizard>=14&&v.time==='动作')out.push('胜利之歌 · 以动作施法后，可用附赠动作攻击。');
 if(ownsFeat(d,'寒地施法者')&&v.mode==='法术攻击'&&/寒冷|冷冻射线/.test(v.formula+' '+v.description+' '+v.name))out.push('霜噬 · 命中并造成寒冷伤害后，目标下一次豁免减 1d4，有效至你下回合结束。每回合一次。');
 out.push(...moreSpellTips(d,v,s,ring));
 for(const key of featNames(d)){
  const t=featSource(d,key);if(t.scholar&&appliesToSchool(v,t.name)&&ownsFeat(d,key)){
   if(ring&&t.name==='防护专家')out.push('防护专家 · 用法术位施展时，自己或 30 尺内一名可见目标获得 '+(2*ring)+' 临时生命。');
   else if(ring&&t.name==='变化专家')out.push('变化专家 · 用法术位施展时，魔法增幅为 '+(5*ring)+' 尺。');
   else if(ring&&!['塑能专家','死灵专家'].includes(t.name))out.push(t.name+' · '+t.note)
  }
 }
 for(const t of assignedOptions(d).filter(t=>optionActive(d,t))){
  if(t.category==='超魔法'&&n)out.push(t.name+' · '+(t.note||'按超魔选项结算。'));
  if(t.name==='苦痛魔爆'&&v.name==='魔能爆'&&!out.some(a=>a.includes('苦痛魔爆')))out.push('苦痛魔爆 · 若选择了这道戏法，每次相应伤害 '+signed(mod(d,5))+'。')
 }
 return out
}
function hdEffects(d,v,g,slot){
 const hits=g.rows.filter(r=>!['目标豁免','攻击检定','施放'].includes(r[0])).flat().join(' ')+' '+v.formula;
 const a=[];
 if(ownsFeat(d,'咒火专家')&&/光耀/.test(hits))a.push(['咒火专家','一次光耀伤害']);
 if(ownsFeat(d,'塑能专家')&&v.school==='塑能'&&(/伤害|火焰|力场|光耀|闪电|寒冷|雷鸣|暗蚀|黯蚀|心灵|强酸|毒素|穿刺|钝击|挥砍/.test(hits)||v.use==='攻击'))a.push(['塑能专家','一次塑能伤害']);
 if(ownsFeat(d,'死灵专家')&&v.school==='死灵'&&slot)a.push(['死灵专家','恢复生命',true]);
 return a
}
function consumeDice(d,choices){
 for(const [size,n] of Object.entries(choices))if(!Number.isInteger(n)||n<0||!Object.hasOwn(d.dice,size)||n>d.dice[size])throw Error('生命骰不足');
 for(const [size,n] of Object.entries(choices)){d.dice[size]-=n;d.hd-=n}
}
function atlasGuide(d,v,g,row,save,attack,ring,add){
 const name=v.name,m=castMod(d),up=Math.max(0,ring-v.level);
 const rank=1+[5,11,17].filter(x=>(d.total||d.level)>=x).length;
 const count=name==='咒火闪焰'?ring:name==='灾厄之刃'?2:1;
 if(count>1)row('攻击次数',count+' 次，分别掷骰');
 if(name==='伊尔明斯特的绚丽光球')row('光球数量',ring+' 颗');
 if(v.mode==='法术攻击')attack();
 else if(abilities.includes(v.mode))save(v.mode);
 const label=v.mode==='法术攻击'?(count>1?'每次命中':'命中伤害'):abilities.includes(v.mode)?'豁免失败':'效果';
 const delta=v.canScale?(rank-1)*(Number(v.canScale)||1):up*(v.step||0);
 const formula=(v.formula||'').replace(/(\d+)d(\d+)/,(_,n,s)=>(+n+delta)+'d'+s).replace(/\+M/g,add(m));
 if(name==='反冲术'){row('抵消伤害',formula);row('豁免失败',(4+up)+'d6 力场')}
 else if(formula)row(label,formula);
 if(v.half)row('豁免成功','伤害减半');
 if(name==='希伦的剧毒灵蛇')row('临时生命',String(ring*5));
 if(name==='咒唤机群')row('改选防护',(up+1)+'d6'+add(m)+' 临时生命');
 if(name==='魔邓肯冥思术')row('恢复法术位','至多 2 枚，每枚最高 '+(ring>=8?4:ring>=6?3:2)+' 环');
 if(name==='闪电之环'){row('后续闪电','敏捷 DC '+(8+atk(d)));row('豁免失败','6d6 闪电')}
 if(name==='灾厄之刃')row('重击','自然 18–20');
 if(v.other)for(const stat of v.other)if(abilities.includes(stat)&&stat!==v.mode)row('另需核对',stat+' DC '+(8+atk(d)));
 if(!formula&&v.dice)row('相关骰',v.dice);
 if(!g.rows.length)row('施放',v.time);
 if(d.job==='法师'&&hasPath(d)&&d.level>=10&&v.school==='塑能'&&v.use==='攻击')g.links.push('强效塑能 · 一次伤害掷骰 '+signed(m)+'。');
 g.tip=v.focus?'施放后需要维持专注。':v.level?'按所选来源消耗资源。':'戏法不消耗法术位。';
 return g
}
const shotNotes={
 放逐弹:'命中追加 1D 心灵。魅力豁免失败则放逐到其下回合结束。',
 欺诈弹:'命中追加 2D 心灵。感知豁免失败则暂时魅惑。',
 爆裂弹:'伤害结算后，目标与周围 10 尺内生物各受 2D 力场伤害。',
 虚弱弹:'命中追加 2D 暗蚀。体质豁免失败则中毒，命中时伤害减去 1D。',
 缠绕弹:'命中追加 1D 挥砍。力量豁免失败则束缚，做运动检定可解开。',
 穿梭弹:'跳过攻击检定。30 尺直线内做敏捷豁免，失败受武器伤害加 2D 穿刺，成功减半。',
 追踪弹:'跳过攻击检定。目标做敏捷豁免，失败受武器伤害加 2D 力场并暴露位置，成功减半。',
 遮影弹:'命中追加 1D 心灵。感知豁免失败则目盲至其下回合结束。'
};
function shotSize(d){const n=jobLevel(d,'战士');return n>=18?12:n>=15?10:n>=10?8:6}
function optionNote(d,t){
 if(t.page===3456&&shotNotes[t.name])return shotNotes[t.name].replaceAll('D','d'+shotSize(d));
 return t.note||t.need||t.category
}
function canOfferOption(d,t){
 if(t.page===3456)return pathIs(d,3456);
 if(t.category==='符文')return /符文/.test(activeCareer(d,'战士')||'');
 if(t.category==='魔能祈唤')return jobLevel(d,'邪术师')>0;
 if(t.category==='超魔法')return jobLevel(d,'术士')>=(d.version==='2014'?3:2);
 return true
}
function ownedIds(d){
 const a=d.careers.flatMap((q,i)=>{const b=classBook(d,i);return [...b.known,...b.prepared,...domain(project(d,i))]});
 return unique([...a,...d.sources.map(t=>t.k),...innate(d).map(t=>t.k),...optionalSpells(d).map(t=>t.k),7,40,184,15,...Object.keys(d.book.edits).map(Number),...Object.keys(d.book.tags).map(Number)])
}
function lastCustomId(d){return Math.max(999,...Object.keys(d.book.edits).map(Number).filter(k=>!info[k]))}
// Retain SRD mechanics where a book has the same magic item. Extra
// powers are specific to the copy in the bag, keyed by its immutable uid.
function itemFromBook(d,t){
 const pack=pagePack(t.page),base=t.base||'',magicKey=t.title||t.name;
 const weapon=t.kind==='武器'&&!/弹药|弹丸|弩矢|箭矢/.test(base);
 const shield=/盾牌/.test(base)||t.kind==='盾牌',armor=shield||t.kind==='护甲';
 const consumable=/弹药|卷轴|药水|弹丸|弩矢|箭矢/.test(t.kind+base);
 const match=Object.entries(edition(d).arms).filter(([,a])=>base.includes(a.name));
 const key=match.length?+match[0][0]:13;
 const fixed=weapon&&match.length===1&&base===arm(d,key).name;
 const armorIdx=suitTable.findIndex(([name])=>base.includes(name));
 const suit=shield?12:armor?armorIdx>=0?armorIdx:/重甲/.test(base)?9:/中甲/.test(base)?5:1:null;
 const bonus=t.bonus??Number((magicKey+' '+t.name).match(/\+([123])\b/)?.[1]||0);
 const powers=(t.powers||[]).map(([title,cost,max,level])=>[atlasSpell(d,title,pack),cost,max??cost,level]).filter(([k])=>Number.isInteger(k));
 const x={name:t.name,kind:t.kind,pack,book:namedPack(pack),magicKey,rarity:t.rarity||'不定',requires:t.need||'',atlasPage:t.page,anchor:t.anchor||'',
 note:t.note||[base,t.dawn?'黎明恢复 '+t.dawn+' 点':'',t.capacity?'至多 '+t.capacity+' 充能':''].filter(Boolean).join(' · ')||'效果与使用条件见规则条目。',
 type:weapon?'武器':consumable?'消耗品':'装备',bonus:weapon?bonus:0,defenseBonus:armor?bonus:0,pic:weapon?key:shield?21:armor?22:itemArtwork(magicKey,t.kind),
 powers,capacity:t.capacity||0,dc:t.dc||0,suit,base,flexibleArmor:armor&&!shield&&armorIdx<0,fixedWeapon:fixed};
 if(t.dawn)x.dawn=t.dawn;
 if(t.evolving)applyTier(x,1);
 return x
}
function magicInventory(d){
 const result=[],seen=new Map();
 const key=(pack,title)=>pack+'|'+standardTitle(title);
 function insert(x,pack,t){
  const id=key(pack,x.magicKey),other=seen.get(id);
  if(other&&t){
   Object.assign(other,{atlasPage:t.page,anchor:t.anchor||'',alias:t.name,en:t.title,book:namedPack(pack)});
   if(!other.powers?.length&&x.powers.length){other.powers=x.powers;other.capacity=x.capacity;other.dc=x.dc}
   if(t.dawn&&other.capacity)other.dawn=t.dawn;
   return
  }
  result.push(x);seen.set(id,x)
 }
 const dm=d.version==='2014'?'dm14':'dm24';
 for(const t of edition(d).refs)if(t.group==='魔法物品')insert({...magicTemplate(d,t),book:namedPack(dm)},dm);
 for(const t of atlas.items)if(activePage(d,t.page))insert(itemFromBook(d,t),pagePack(t.page),t);
 return result
}
const growth={
 'Blossom Rod':['德鲁伊伎俩不限次数。植物滋长每天一次，限繁茂。','增加疫病虫群，每天一次。','花粉影响 30 尺内所选生物，体质 DC 17。'],
 'Idol of Good Fortunes':['卜筮术每天一次。','同调后 AC +1，另可使用金属与宝石能力。','增加法术无效结界，每天一次。'],
 'Keyholes Dagger':['攻击与伤害 +1。可变为手斧或硬头锤。','加值提升为 +2，允许更多简易近战武器。','加值提升为 +3，另有军用武器形态。'],
 'Staff of Skulls':['颤栗之触不限次数，威吓时留意优势。','反应可使 30 尺内可见生物的攻击处于劣势。','类人生物做体质 DC 17，失败受 10d8 暗蚀并倒地，成功减半。'],
 'Wave-Swept Weapon':['攻击与伤害 +1，可使液体变咸。','加值提升为 +2，水下呼吸、游速 30 尺。','加值提升为 +3，飞行速度 30 尺。']
};
const tierLabels=['非普通','珍稀','极珍稀'];
function applyTier(x,n){
 if(!Object.hasOwn(growth,x.magicKey)||!Number.isInteger(n)||n<1||n>3)return;
 x.tier=n;x.rarity=tierLabels[n-1];x.note=growth[x.magicKey].slice(0,n).join(' ');
 if(x.type==='武器')x.bonus=n;
 if(x.magicKey==='Idol of Good Fortunes')x.defenseBonus=n>=2?1:0;
 if(['Idol of Good Fortunes','Blossom Rod'].includes(x.magicKey))x.dawn='全部'
}
function applyDailyPowers(d,x){
 const list=({'Idol of Good Fortunes':[['Augury',1],['Globe of Invulnerability',3]],'Blossom Rod':[['Plant Growth',1],['Insect Plague',2]]})[x.magicKey]||[];
 for(const [en,tier] of list){
  const k=atlasSpell(d,en,x.pack);if(k==null||tier>x.tier||d.sources.some(s=>s.itemId===x.uid&&s.daily&&s.k===k))continue;
  d.sources.push({kind:'物品',name:'',itemId:x.uid,k,ability:d.featAbility??profile(d).magic??3,dc:0,pack:x.pack,pay:'次数',daily:tier,cost:1,max:1,left:1,reset:'黎明'})
 }
}
function dawnRules(x){
 const r=x.dawn;if(r==='全部')return {min:x.capacity,max:x.capacity};
 const m=String(r).match(/^(\d+)d(\d+)(?:\+(\d+))?$/);
 if(!m)return {min:Number(r)||0,max:Number(r)||0};
 return {min:+m[1]+Number(m[3]||0),max:m[1]*m[2]+Number(m[3]||0)}
}
function recoverItem(d,x,n){
 if(!x.dawn||!enabled(d,x.pack)||!x.count)return false;
 const {min,max}=dawnRules(x);if(!Number.isInteger(n)||n<min||n>max)return false;
 x.charges=Math.min(x.capacity,x.charges+n);
 for(const s of d.sources)if(s.itemId===x.uid&&s.daily&&s.daily<=x.tier)s.left=s.max;
 return true
}
// Choices and counters belong to a specific card, even if their book is closed.
const settingNames={apprentice:'魔法学徒法表',school:'学派精通',purple:'待人接物',merc:'万能佣兵',scar:'龙之瘢抗性',portal:'异界抗性',element:'元素魔宠抗性',otherworld:'异界魔宠抗性',expert:'知识祝福',archer:'魔射学识'};
function bookSettings(d){
 const opts=[];
 const add=(id,list,initial)=>opts.push({id,name:settingNames[id],list,value:d.featureSettings?.[id]||initial||''});
 if(ownsFeat(d,'魔法学徒')||ownsFeat(d,'魔法行家')){
  const bg=backgroundFeat(d)?.key==='魔法学徒'?originOf(d):null;
  const fixed=bg?.feat.match(/[（(](.+)[）)]/)?.[1];
  add('apprentice',fixed?[fixed]:d.version==='2014'?['吟游诗人','牧师','德鲁伊','术士','邪术师','法师']:['牧师','德鲁伊','法师'],fixed||'法师');
  if(fixed)opts.at(-1).value=fixed
 }
 if(ownsFeat(d,'学派宗师之恩惠'))add('school',schools,'塑能');
 if(ownsFeat(d,'紫龙新兵'))add('purple',['洞悉','表演','游说']);
 if(ownsFeat(d,'散塔林会战术'))add('merc',skillNames.filter((s,i)=>skillValue(d,i).rank>=2));
 if(ownsFeat(d,'龙之瘢'))add('scar',['强酸','寒冷','火焰','闪电','毒素']);
 if(ownsFeat(d,'穿界者'))add('portal',['暗蚀','心灵','光耀']);
 if(ownsFeat(d,'元素魔宠'))add('element',['强酸','寒冷','火焰','闪电','雷鸣']);
 if(ownsFeat(d,'异界魔宠'))add('otherworld',['暗蚀','毒素','心灵','光耀','雷鸣']);
 return opts
}
function betterTraining(d,i,rank){
 const key=skillNames[i];
 if(key==='威吓'&&ownsFeat(d,'惊魂落魄之恩惠'))return 3;
 if(d.featureSettings?.purple===key&&ownsFeat(d,'紫龙新兵'))rank=Math.max(rank,2);
 if(d.featureSettings?.merc===key&&rank>=2&&ownsFeat(d,'散塔林会战术'))rank=3;
 return rank
}
function skillDie(d,i){
 const key=skillNames[i];
 if(ownsFeat(d,'奥法殡葬师')&&['历史','医药'].includes(key))return '奥法殡葬师';
 if(ownsFeat(d,'奥法雄辩家')&&['欺瞒','游说','威吓'].includes(key))return '奥法雄辩家';
 return ''
}
function saveNotes(d,i){
 const a=[];
 if(i<=1&&hasState(d,'麻痹','石化','震慑','昏迷'))a.push('当前状态使这项豁免自动失败。');
 else if(d.version==='2014'&&exhaustion(d)>=3||i===1&&hasState(d,'束缚'))a.push('当前状态使这项豁免有劣势。');
 if(ownsFeat(d,'万化本质')&&i===2)a.push('万化本质 · 体质豁免失败时可用反应加 1d4。');
 if(ownsFeat(d,'法术抗性'))a.push('法术抗性 · 对抗魔法豁免失败时可花一次加 1d6。');
 if(ownsFeat(d,'奥法预言家'))a.push('奥法预言家 · 失败时可用反应加 1d4。');
 if(ownsFeat(d,'教团韧性')&&i===0)a.push('教团韧性 · 邻近未失能盟友时可获优势。');
 if(ownsFeat(d,'命运眷顾之恩惠'))a.push('命运眷顾 · 豁免失败可重投并保留新结果，下回合开始时恢复。');
 return a
}
function concentrationNote(d,n){
 if(!n||!d.conditions.includes('专注'))return '';
 if(ownsFeat(d,'钢铁意志之恩惠')||d.focusSteady)return ' · 受伤不打断本次专注';
 const extra=[];
 if(ownsFeat(d,'战地施法者'))extra.push('优势');
 if(songActive(d)||activeCareer(d,'法师')==='剑咏者'&&d.conditions.includes('剑歌')&&!worn(d,'shield')&&(!worn(d,'armor')||suitOf(worn(d,'armor'))[1]==='轻甲'))extra.push('剑歌 '+signed(mod(d,3)));
 if(ownsFeat(d,'咒法专家')&&d.focusId!=null&&spellDef(d,d.focusId).school==='咒法')extra.push('咒法专家 '+signed(mod(d,d.featAbility??profile(d).magic??3)));
 return ' · 维持专注需体质豁免 DC '+Math.min(d.version==='2024'?30:999,Math.max(10,Math.floor(n/2)))+(extra.length?'（'+extra.join('、')+'）':'')
}
function addFeatResources(d,add){
 const pb=prof(d),stat=d.featAbility??profile(d).magic??3;
 for(const [key,name,count=1,recharge='长休'] of [
  ['新晋龙巫教徒','饮惧为励',1,'短休'],['紫龙新兵','振军战吼'],['贵族信念','执旗者'],
  ['紫龙指挥官','鼓励盟友',pb],['妖精诡术','惊惶打击',pb],['迷锁触碰','迷锁守护',pb],
  ['熠熠生辉之恩惠','磊落光明'],['变幻无常之恩惠','变形生物'],['汲魂饮魄之恩惠','生命虹吸',1,'短休'],
  ['奥法艺术家','幻术激励'],['奥法预言家','预兆干预',pb],['奥法超负荷','能量如潮'],['奥法护佑者','附赠动作 · 抵抗术',pb],
  ['奥法殡葬师','晓亡之理'],['魔宠密友','得力助手',pb],['穿界者','穿界步',pb],['万化本质','强韧内构',pb],['法术抗性','魔法抵御',pb],
  ['法术诡计','疾走与躲藏',Math.max(1,mod(d,stat))],['咒能爆发之恩惠','法术过载',1,'短休']
 ])if(ownsFeat(d,key)){
  const text=key==='紫龙指挥官'?'30 尺内一名可见盟友获得 2d6 '+signed(mod(d,stat))+' 临时生命。':talentRecord(d,key).note;
  add('feat.usage.'+key,name,count,recharge,key+' · '+text)
 }
}
function addChoiceSpells(d,a){
 const ability=d.featAbility??profile(d).magic??3;
 function add(id,key,job,ring,count,opts={}){
  if(!ownsFeat(d,key))return;
  const mode=opts.free||opts.only?{id:'feat.free.'+id,innate:true,innateOnly:!!opts.only,castLevel:opts.castLevel}:opts.atWill?{atWill:true}:{};
  a.push({name:key+(opts.label?' · '+opts.label:''),ability,id,job,ring,count,mode,...opts})
 }
 if(!featNames(d).length)return;
 const bg=backgroundFeat(d)?.key==='魔法学徒'?originOf(d):null;
 const j=bg?.feat.match(/[（(](.+)[）)]/)?.[1]||d.featureSettings?.apprentice||'法师';
 const school=d.featureSettings?.school||'塑能';
 add('apprentice0','魔法学徒',j,0,2,{label:j+'戏法'});
 add('apprentice1','魔法学徒',j,1,1,{label:j+'一环',free:true,only:d.version==='2014'});
 for(const ring of [1,2])add('hand'+ring,'魔法行家',j,ring,1,{label:j+rings[ring],free:true});
 add('funeral','奥法殡葬师',['法师','牧师'],0,1,{school:'死灵'});
 add('battle','奥法武斗家','法师',0,2);
 add('genie','巨灵魔法','术士',1,1,{only:true,time:'动作',castLevel:d.level>=17?3:d.level>=11?2:1});
 add('fey','妖精触碰',null,1,1,{school:['附魔','预言'],label:'额外一环',free:true});
 add('shadow','影界触碰',null,1,1,{school:['幻术','死灵'],label:'额外一环',free:true});
 add('master1','学派宗师之恩惠',d.careers.map(q=>q.job),1,1,{school,atWill:true,label:'强记施法'});
 add('master7','学派宗师之恩惠',null,null,1,{school,min:1,max:7,free:true,label:'招牌奥术'});
 const ray=atlasSpell(d,'Ray of Frost');
 if(d.careers.some((q,i)=>classBook(d,i).known.includes(ray))||d.sources.some(s=>s.k===ray))add('cold','寒地施法者','法师',0,1,{label:'替换已知戏法'});
}
function moreSpellTips(d,v,s,ring){
 const tips=[],once=(key,text)=>{if(ownsFeat(d,key)&&!d.spent['feat.usage.'+key])tips.push(key+' · '+text)};
 if(s.name==='猫之宠爱')tips.push('仅可与猫交谈。');
 if(s.job!=null&&d.careers[s.job]?.job==='奇械师'&&pathIs(d,7391)&&jobLevel(d,'奇械师')>=5&&v.use==='攻击')tips.push('性能微调 · 持修补工具时，一次伤害投骰 '+signed(mod(d,3))+'。');
 if(v.name==='念力碾压'&&jobLevel(d,'灵能使')>=10&&(pathIs(d,8233)||pathIs(d,8247)))tips.push('强化念力碾压 · 可消耗 1 颗灵能骰，目标速度减半至你下回合开始。'+(pathIs(d,8247)?'另将这颗灵能骰加到一次伤害投骰。':''));
 if(v.school==='幻术')once('奥法艺术家','可让 30 尺内一名能看见你的盟友获得英雄激励。');
 if(v.school==='塑能'&&v.use==='攻击')once('奥法超负荷','可为一枚伤害骰加 '+prof(d)+'。');
 if(v.school==='咒法'&&v.focus&&ownsFeat(d,'咒法专家'))tips.push('咒法专家 · 维持专注的体质豁免 '+signed(mod(d,d.featAbility??profile(d).magic??3))+'。');
 if(v.use==='攻击'&&ring)once('咒能爆发之恩惠','用法术位施展时可让伤害骰 1、2 视为 3，令受到伤害的生物倒地。');
 if(v.time==='动作'&&ring&&ownsFeat(d,'法术诡计'))tips.push('法术诡计 · 用法术位施展后可花次数以附赠动作疾走并躲藏。');
 if(v.title==='Find Familiar'&&ownsFeat(d,'魔宠密友')){
  tips.push('魔宠密友 · 魔宠生命与上限额外 +'+(2*d.level)+'。');
  for(const f of ['异界魔宠','元素魔宠','慰疗魔宠','尚武魔宠'])if(ownsFeat(d,f))tips.push(f+' · '+talentRecord(d,f).note)
 }
 if(s.name==='夜宴狂欢之恩惠')tips.push('豁免失败导致魅惑时，目标无法提供施法言语成分。');
 if(v.use==='治疗'&&ownsFeat(d,'慰疗魔宠'))tips.push('慰疗魔宠 · 在魔宠的范围内，符合条件的盟友掷出的治疗骰 1、2 可视为 3。');
 return tips
}
function isFreeOfFocus(s,opt){return s.name==='翠色魔法'&&opt?.label==='免费施放'}

// Effects on a character's own roll never change the DC a target rolls against.
const exhaustion=d=>d.conditions?.includes('力竭')?clamp(Number(d.exhaustion)||1,1,6):0;
const checkPenalty=d=>d.version==='2024'?2*exhaustion(d):0;
const hitLimit=d=>d.version==='2014'&&exhaustion(d)>=4?Math.max(1,Math.floor(d.max/2)):d.max;
const hasState=(d,...list)=>list.some(x=>d.conditions?.includes(x));
const incapacitated=d=>hasState(d,'昏迷','失能','麻痹','震慑','石化')||d.hp===0;
function stateSpeed(d,speed){
 if(hasState(d,'被擒抱','束缚','昏迷','麻痹','石化')||d.hp===0||d.version==='2014'&&hasState(d,'震慑'))return 0;
 if(hasState(d,'加速术'))speed*=2;
 const n=exhaustion(d);
 return d.version==='2014'?(n>=5?0:n>=2?Math.floor(speed/2):speed):Math.max(0,speed-n*5)
}
function conditionText(d,x,n=exhaustion(d)){
 if(x==='力竭'){
  if(n>=6)return '已达 6 级，按死亡处理。';
  if(d.version==='2024')return '本卡 d20 检定 −'+(n*2)+'，速度 −'+(n*5)+' 尺。';
  return ['属性检定劣势',...(n>=5?['速度为 0']:n>=2?['速度减半']:[]),...(n>=3?['攻击与豁免劣势']:[]),...(n>=4?['生命上限减半']:[])].join('，')+'。'
 }
 return atlas.quick.find(t=>t.name===x&&pagePack(t.page)===coreBook(d))?.note||''
}
function checkEffects(d){
 const a=[];if(checkPenalty(d))a.push('力竭 −'+checkPenalty(d)+' 已计入');
 if(hasState(d,'中毒')||d.version==='2014'&&exhaustion(d))a.push('属性检定劣势');
 if(hasState(d,'恐惧'))a.push('看得见恐惧来源时检定劣势');
 return a.join(' · ')
}
function attackStates(d,g){
 const rolls=g.rows.filter(([name,s])=>name.includes('攻击')&&String(s).includes('1d20'));
 if(!rolls.length)return g;
 if(checkPenalty(d)){
  for(const r of rolls)r[1]=r[1].replace(/^1d20(?:\s*([+−-])\s*(\d+)(?![\dd]))?/,(_,sign,n)=>{
   const mod=(Number(n)||0)*(sign==='−'||sign==='-'?-1:1)-checkPenalty(d);
   return '1d20'+(mod?' '+(mod>0?'+':'−')+' '+Math.abs(mod):'')
  });
  g.links.push('力竭 · 已在攻击检定中扣除 '+checkPenalty(d)+'，不影响伤害与目标豁免 DC。')
 }
 if(d.version==='2014'&&exhaustion(d)>=3)g.links.push('力竭 · 攻击检定有劣势。');
 if(hasState(d,'被擒抱')&&d.version==='2024')g.links.push('被擒抱 · 攻击擒抱者以外的目标时有劣势。');
 if(hasState(d,'恐惧'))g.links.push('恐惧 · 看见恐惧来源时，攻击有劣势。');
 if(hasState(d,'隐形'))g.links.push('隐形 · 对看不见你的目标攻击通常有优势。');
 return g
}
function validCombat(d){
 const z=d.dying;
 return (d.exhaustion==null||Number.isInteger(d.exhaustion)&&d.exhaustion>=1&&d.exhaustion<=6)
  &&(z==null||typeof z==='object'&&[z.good,z.bad].every(n=>Number.isInteger(n)&&n>=0&&n<=3)&&!(z.good===3&&z.bad===3))
}
function markDeath(d,key){
 if(d.hp>0)return;
 const z=d.dying??={good:0,bad:0};
 if(key==='clear'){delete d.dying;return}
 if(key==='wake'){d.hp=1;delete d.dying;return}
 if(key==='stable'){d.dying={good:3,bad:0};return}
 if(z.good>=3||z.bad>=3)return;
 if(key==='good'){z.good++;if(z.good===3)z.bad=0}
 if(key==='bad'||key==='one')z.bad=Math.min(3,z.bad+(key==='one'?2:1))
}
function zeroHealth(d,old,damageBeyondTemp,critical=false){
 if(d.hp>0){delete d.dying;return ''}
 if(hasState(d,'专注'))clearFocus(d);
 d.conditions=d.conditions.filter(t=>t!=='剑歌');
 if(damageBeyondTemp<=0)return '';
 if(damageBeyondTemp-old>=hitLimit(d)){d.dying={good:0,bad:3};return ' · 溢出伤害达到生命上限'}
 if(old>0){delete d.dying;return ' · 生命归零'}
 if(d.dying?.good===3)delete d.dying;
 markDeath(d,critical?'one':'bad');
 return ' · 死亡豁免失败 '+d.dying.bad+' / 3'
}
function afterRest(d){
 if(hasState(d,'力竭')){
  const n=exhaustion(d)-1;
  if(n>0)d.exhaustion=n;else{delete d.exhaustion;d.conditions=d.conditions.filter(x=>x!=='力竭')}
 }
 delete d.dying;d.hp=hitLimit(d)
}
