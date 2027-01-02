// Field rules for the handheld sheet. Names are stable internal IDs across editions.
const fieldData=require('./choices.json');
Object.assign(pathTips,fieldData.paths);
modulesBase.push(['astral','星界冒险者指南','六种星界种族'],['rav','拉尼卡公会长指南','公会种族'],['theros','塞洛斯之神话奥德赛','神话种族'],['giants','毕格比巨献：巨人之荣耀','巨人道途与专长'],['forge','艾伯伦：奇械锻炉','制图师等五个奇械师子职'],['psion','UA · 灵能二期','试玩职业与法表'],['hunter','血猎手','第三方职业与四个圣约']);
Object.assign(extraRaces,{astral:'星界精灵 自动侏儒 诘弗人 鼯猴人 流浆体 螳螂人',rav:'象人 维多肯人 析米克混合体',theros:'狮族人',forge:'匠偶'});
Object.assign(branches,{
 giants:{野蛮人:'巨人道途'},forge:{奇械师:'炼金师 装甲师 炮术师 战斗铁匠 制图师'},
 psion:{灵能使:'蜕变使 念动使 传心使'},hunter:{血猎手:'弑灵圣约 化狼圣约 突变圣约 渎魂圣约'}
});
const revisedPaths={野蛮人:'兽心道途 世界树道途 狂战信徒',吟游诗人:'舞蹈学院 惑心学院 勇气学院',牧师:'光明领域 诡术领域 战争领域',德鲁伊:'海洋结社 月亮结社 群星结社',战士:'战斗大师 奥法骑士 灵能武士',武僧:'慈悲宗 暗影宗 四象宗',圣武士:'荣耀之誓 古贤之誓 复仇之誓',游侠:'驯兽师 妖精徘徊者 幽域追猎者',游荡者:'诡术师 刺客 灵魂利刃',术士:'畸变心智 时钟魂 狂野魔法',邪术师:'妖精宗主 天界宗主 远古者宗主',法师:'防护学派 预言学派 幻术学派'};
const pathNote=(d,path)=>path==='幽域追猎者'&&d.version==='2024'?'先攻加上感知调整值，首轮强化移动。命中时可以消耗能力附加心灵伤害。':path==='龙族血脉'?(d.version==='2024'?'未穿甲时基础 AC 可取 10 + 敏捷调整值 + 魅力调整值。':'未穿甲时基础 AC 可取 13 + 敏捷调整值。'):pathTips[path]||'';
const branchNames={'狂战士':'狂战士道途','狂战信徒':'狂热者道途','惑心学院':'魅心学院','群星结社':'星辰结社','慈悲宗':'命流武者','暗影宗':'暗影武者','四象宗':'四象武者','散打宗':'散打武者','妖精徘徊者':'妖精漫游者','幽域追猎者':'幽域追踪者','灵魂利刃':'魂刃','畸变心智':'畸变术法','时钟魂':'时械术法','龙族血脉':'龙族术法','狂野魔法':'狂野术法','妖精宗主':'至高妖精宗主','远古者宗主':'旧日支配者宗主','防护学派':'防护师','预言学派':'预言师','塑能学派':'塑能师','幻术学派':'幻术师','战斗铁匠':'战地匠师','炮术师':'魔炮师'};
const branchText=(q,v)=>v==='2024'&&Object.hasOwn(branchNames,q)?branchNames[q]:q;
const jobAlias=j=>j==='邪术师'?'魔契师':j;
Object.assign(profiles,{灵能使:{die:6,stats:[8,14,16,17,12,8],magic:3,saves:[3,4],ac:12,weapon:2,spells:[]},血猎手:{die:10,stats:[10,16,14,16,10,8],magic:null,saves:[1,3],ac:15,weapon:13,spells:[]}});
Object.assign(pathsByClass,{灵能使:'念动使',血猎手:'弑灵圣约'});
const optionalJobs={机械师:'bf',灵能使:'psion',血猎手:'hunter'};
for(const e of [data[2014],data[2024]]){
 e.levels.血猎手=e.levels.战士;
 e.levels.灵能使=e.levels.法师.map((p,i)=>({...p,cantrips:2+Number(i>=3)+Number(i>=9),prepared:[4,5,6,7,9,10,11,12,14,15,16,16,17,17,17,18,19,20,21,22][i]}));
 for(const [k,v] of Object.entries(e.spells))if(fieldData.psion.includes(v.title?.toLowerCase())||k==='700')v.classes.push('灵能使')
}
prereq.血猎手=[[0,1],[3]];
const jobBlurb={法师:'记录法术、按日准备，短休可奥术回想。',战士:'武器专精、回气与动作如潮。',牧师:'以信仰施法，消耗引导神力。',野蛮人:'狂暴、鲁莽攻击与无甲防御。',吟游诗人:'诗人激励、万事通和专精。',德鲁伊:'自然法术与荒野形态。',武僧:'武艺、无甲防御和专注点。',圣武士:'圣疗、至圣斩与守护灵光。',游侠:'追猎、武器和自然法术。',游荡者:'技能专精、偷袭与灵巧动作。',术士:'天生魔法、术法点与超魔。',邪术师:'契约位短休恢复，另有魔能祈唤。',奇械师:'工具施法、魔法工艺与注法。',机械师:'Black Flag 开放职业，强化装备。',灵能使:'UA 试玩，智力施法与灵能骰。',血猎手:'第三方职业，血咒与猩红仪式。'};
const jobOrder=['战士','法师','牧师','游荡者','野蛮人','吟游诗人','德鲁伊','武僧','圣武士','游侠','术士','邪术师','奇械师','机械师','血猎手','灵能使'];
const featIds={'警戒':'警觉','熟习':'多才多艺','强健身心':'强健身心','元素掌控':'元素导师（火焰）','元素导师':'元素导师（火焰）','法术射手':'法术狙击手','大厨':'厨师','念动力':'心灵遥控','劈砍者':'挥砍者','英勇战斗之恩惠':'战斗英勇恩惠','次元旅行之恩惠':'次元旅行恩惠','扭曲命运之恩惠':'命运恩惠','无敌攻势之恩惠':'无阻攻势恩惠','法术溯回之恩惠':'法术回想恩惠','暗夜精魂之恩惠':'夜灵恩惠','真实视觉之恩惠':'真知恩惠'};
const talentNotes={
 巧匠:'选择工匠工具，记录采购折扣与休息时制作的物品。',医疗师:'可使用医疗包帮助目标消耗生命骰。治疗骰出现 1 时留意重掷。',幸运:'消耗幸运点改变一次检定或针对你的攻击。',魔法学徒:'选择一个法表、两个戏法及一个一环法术。在法术书中按特性登记。',音乐家:'休息后为同伴提供英雄激励。',凶蛮打手:'每回合一次，可重投武器伤害骰并择优。',多才多艺:'选择三项技能或工具熟练。',酒馆斗殴者:'强化徒手和临时武器攻击，命中时可尝试推离。',健壮:'每个角色等级提高 2 点生命上限。',属性值提升:'一项属性提高 2，或两项各提高 1。在属性编辑中分配。',演员:'擅长模仿声音和表演他人身份。',运动精英:'强化攀爬、起身和助跑。',运动员:'缩短助跑和起身所需的移动距离。',冲锋手:'移动后首次近战攻击可选择增伤或推开目标。',强弩专家:'改善弩的装填与近距离攻击。',防御式决斗:'持灵巧武器时可用反应抵挡近战命中。',双持客:'强化双武器配合和拔收武器。',耐性:'增强生命骰恢复能力。',擒抱者:'擅长徒手擒抱与近身牵制。',巨武器大师:'重型武器命中和击倒对手时获得额外收益。',重甲运用:'获得重甲受训。',重甲大师:'穿重甲时减免部分武器伤害。',领袖之证:'激励同伴并提供临时生命。',敏锐心灵:'强化记忆、推理与研究。',轻甲运用:'获得轻甲受训。',巫师杀手:'擅长打断敌人专注。',军用武器训练:'获得军用武器熟练。',中甲大师:'穿中甲时敏捷加值上限提高至 +3。',中甲运用:'获得中甲受训。',骑乘战斗:'强化骑乘攻击并保护坐骑。',观察力:'提升观察和搜索能力。',长柄武器大师:'持适用武器时可进行额外攻击或迎击。',强健身心:'选择一项属性并在熟练项中为其勾选豁免。',仪式施法者:'选择符合条件的仪式法术。',哨兵:'借机攻击命中可限制对手移动。',神射手:'远程攻击可忽略部分掩护与距离限制。',盾牌大师:'使用盾牌推击，抵挡部分区域伤害。',隐伏者:'更容易隐匿并保持藏身状态。',飙速跑者:'提高速度，疾走时更容易通过困难地形。',战地施法者:'维持专注的体质豁免可获得优势，并可在特定反应时施法。',武器大师:'选择武器并记录精通或熟练。',箭术:'远程武器攻击检定 +2。',盲斗:'获得近身盲视。',防御:'穿甲时 AC +1。',对决:'单手持一件近战武器时，留意伤害加值。',巨武器战斗:'双手挥舞适用武器时处理较低的伤害骰点数。',拦截:'用反应减少邻近同伴受到的伤害。',守护:'持盾时可用反应保护附近同伴。',投掷武器战斗:'增强投掷武器的伤害。',双武器战斗:'副手伤害可加入相应属性调整值。',徒手战斗:'提高徒手攻击伤害。',地城探索者:'擅长识别机关和应对陷阱。',语言学家:'学习更多语言并掌握密码书写。',战技专家:'选择战技并记录卓越骰。',灵活移动:'加速移动，近战后更容易脱离。',斗殴高手:'强化徒手攻击、临时武器和擒抱。',能量抗性之恩惠:'选择两种能量抗性，按条件使用反应。',超凡强韧之恩惠:'增强生命上限和恢复能力。',强力恢复之恩惠:'濒危时获得一次恢复机会。',博学多才之恩惠:'广泛获得技能熟练与额外专精。',神行无拘之恩惠:'提高速度并强化脱离。'
};
const allTalents=[];
const talentCopy=(v,k,n)=>({
 '演员':v==='2024'?'魅力可提高 1（最高 20）。假扮他人时，维持伪装所需的欺瞒或表演检定具有优势。可以模仿说话或声音，辨识者进行感知（洞悉）检定。':'魅力可提高 1（最高 20）。假扮他人时欺瞒或表演检定有优势。听过至少一分钟的声音后可模仿，对方以洞悉对抗你的欺瞒。',
 '健壮':'生命上限增加 2 × 角色总等级，以后每次升级再加 2。已计入本卡。',
 '重甲大师':v==='2024'?'身穿重甲受到攻击时，钝击、穿刺和挥砍伤害各减少你的熟练加值。':'身穿重甲时，非魔法武器造成的钝击、穿刺和挥砍伤害减少 3。',
 '轻甲运用':v==='2024'?'获得轻甲和盾牌受训。可将力量或敏捷提高 1（最高 20）。':'获得轻甲熟练，可将力量或敏捷提高 1（最高 20）。',
 '中甲运用':v==='2014'?'获得中甲和盾牌熟练。可将力量或敏捷提高 1（最高 20）。':'获得中甲受训，可将力量或敏捷提高 1（最高 20）。',
 '防御式决斗':v==='2024'?'持灵巧武器遭近战命中时，可用反应令 AC 对近战攻击提高熟练加值，持续到自己下回合开始。':'持灵巧武器遭近战命中时，可用反应令本次 AC 提高熟练加值。',
 '观察力':v==='2014'?'被动察觉和被动调查 +5，并能在看清口型时读唇。':'从洞悉、调查、察觉选择一项熟练，已有则改为专精。可用附赠动作搜索。',
 '飙速跑者':'速度提高 10 尺。疾走期间忽略困难地形的额外移动消耗，针对你的借机攻击具有劣势。',
 '敏锐心灵':v==='2024'?'在奥秘、历史、调查、自然、宗教中选择一项熟练，已有则改为专精。可以用附赠动作研究。':'能辨别北方、估算日升日落时间并记住近期见闻。',
 '元素导师（火焰）':'本卡默认选择火焰。火焰法术忽略火焰抗性，伤害骰的 1 可视为 2，免疫仍有效。',
 '法术狙击手':v==='2024'?'法术攻击忽略半身和四分之三掩护，近敌不再导致法术攻击劣势。可将符合条件的攻击法术射程延长 60 尺。':'带攻击检定的法术射程翻倍，忽略半身和四分之三掩护。另选一个需要攻击检定的戏法。',
 '巨武器大师':v==='2014'?'使用熟练的重型近战武器时，可以攻击 −5 换取命中伤害 +10。近战重击或击倒敌人可触发附赠攻击。':'在自己回合用攻击动作以重型武器命中时，伤害可加熟练加值。近战重击或击倒敌人时留意附赠攻击。',
 '幸运':v==='2014'?'每长休有 3 点幸运。可在得知结果前加投 d20，针对你的攻击也可花费幸运点。':'每长休有等于熟练加值的幸运点。花费一点使自己的 d20 检定获得优势，或使针对你的攻击具有劣势。',
 '战地施法者':'维持专注的体质豁免有优势。双手持武器或盾时可完成姿势成分，并可用符合条件的单体法术替代借机攻击。'
})[k]||n;
for(const [version,rows] of [['2024',fieldData.feats],['2014',fieldData.old]]){
 for(const [name,en,type,need] of rows){
 const key=featIds[name]||name,core=data[version].refs.find(r=>r.group==='专长'&&r.name===key);
 const note=talentNotes[key]||feats[key]||core?.desc||'在角色笔记中填写适用效果。';
 allTalents.push({name,key,en,type,need,version,book:'玩家手册 '+version,pack:'',note:talentCopy(version,key,note)});feats[key]??=note
 }
}
for(const r of allTalents.slice())if(r.type==='战斗风格'&&['箭术','防御','对决','巨武器战斗','守护','双武器战斗'].includes(r.key))allTalents.push({...r,version:'2014',book:'玩家手册 2014 · 职业能力'});
Object.assign(extraFeats.giants={}, {巨人打击:'选择一种巨人血脉，命中时可附加对应效果。',符文塑造师:'长休后选择符文法术，将其登记为特性来源。'});
for(const [pack,group] of Object.entries(extraFeats))for(const [key,note] of Object.entries(group)){
 feats[key]=note;allTalents.push({key,name:key,pack,note,book:modulesBase.find(m=>m[0]===pack)[1],type:pack==='xge'?'种族':'扩展',need:({精灵之准:'精灵或半精灵',矮人坚韧:'矮人',炼狱体质:'提夫林',龙翼恐惧:'龙裔'})[key]||''})
}
const featOptions=d=>allTalents.filter(f=>(!f.version||f.version===d.version)&&enabled(d,f.pack));
const ownsFeat=(d,key)=>d.features.includes(key)&&talentEnabled(d,key)||backgroundFeat(d)?.key===key;
function talentEnabled(d,k){
 if(!d.features.includes(k)&&backgroundFeat(d)?.key===k)return true;
 const pack=d.featPacks?.[k];if(pack==='core')return !!featIndex.get(k)?.some(f=>f.version===d.version);if(pack)return enabled(d,pack);
 const source=Object.keys(extraFeats).find(id=>Object.hasOwn(extraFeats[id],k))||talentRecord(d,k).pack;
 return !source||enabled(d,source)
}
function talentRecord(d,k){
 const list=featIndex.get(k)||[];
 return list.find(f=>(d.featPacks?.[k]&&d.featPacks[k]!=='core'?f.pack===d.featPacks[k]:f.version===d.version))||list[0]||{name:k,note:feats[k]||'请查阅本卡记录。'}
}
const activeCareer=(d,j)=>pathChosen(d,j)?.path;
function trainedIn(d,armor){
 const base=d.careers.some((q,i)=>jobOn(d,q.job)&&proficiency(d,i).includes(armor));
 if(base||d.training.armor?.includes(armor))return true;
 if(armor==='盾牌')return activeCareer(d,'吟游诗人')==='勇气学院'||ownsFeat(d,d.version==='2024'?'轻甲运用':'中甲运用');
 if(armor==='重甲'&&(activeCareer(d,'奇械师')==='装甲师'||d.version==='2014'&&['生命领域','战争领域','暮光领域','锻造领域'].includes(activeCareer(d,'牧师'))))return true;
 if(armor==='中甲'&&activeCareer(d,'吟游诗人')==='勇气学院')return true;
 return ownsFeat(d,armor+'运用')
}
function needTalent(d,t){
 const s=t.need||'',bad=[],level=Number(s.match(/等级\s*(\d+)/)?.[1]||s.match(/(\d+)\s*级/)?.[1]);
 if(d.level<level)bad.push(level+' 级');
 const stat=abilities.filter(a=>s.includes(a));if(stat.length&&s.includes('13')&&stat.every(a=>d.stats[abilities.indexOf(a)]<13))bad.push(stat.join('或')+' 13');
 const pre=allTalents.filter(x=>x.key!==t.key&&x.name&&s.includes(x.name+'专长'));
 const met=pre.some(x=>ownsFeat(d,x.key));
 if(pre.length&&!met&&!s.includes('或'))bad.push(pre[0].name+'专长');
 if(!met&&/施法|施展/.test(s)&&!jobsOf(d).some(x=>profile(x).magic!=null&&caps(x).length)&&!(d.version==='2014'&&(innate(d).length||d.sources.length)))bad.push('施法能力');
 if(s.includes('战斗风格')&&!(jobLevel(d,'战士')||jobLevel(d,'血猎手')||jobLevel(d,'游侠')>=2||jobLevel(d,'圣武士')>=2))bad.push('战斗风格特性');
 for(const type of ['轻甲','中甲','重甲','盾牌'])if(s.includes(type)&&!trainedIn(d,type))bad.push(type+'受训');
 if(t.type==='种族'&&s&&!s.split('或').some(r=>d.race.includes(r)))bad.push(s);
 return bad
}
// Species traits and source-specific powers. No previously spent charges are reset on toggles.
const originDetails={
 人类:'灵活多才，可选择额外技能。',矮人:'黑暗视觉、毒素抗性与坚韧。',精灵:'黑暗视觉、妖精血统与出神。',高等精灵:'黑暗视觉、妖精血统与精灵魔法。',木精灵:'黑暗视觉、妖精血统与林地步法。',卓尔精灵:'长距离黑暗视觉与卓尔魔法。',侏儒:'黑暗视觉与侏儒狡黠。',半身人:'幸运、勇敢与灵巧移动。',龙裔:'选择龙族血统以决定吐息和抗性。',提夫林:'黑暗视觉与异界血统。',兽人:'黑暗视觉、肾上腺素与顽强。',阿斯莫:'黑暗视觉、光耀及黯蚀抗性、治愈之手。',歌利亚:'强健体格与巨人血统。',半精灵:'黑暗视觉、妖精血统与多才多艺。',半兽人:'黑暗视觉、凶蛮攻击和顽强。',地精:'灵巧逃脱与小个子怒火。',大地精:'妖精馈赠与幸运天赋。',熊地精:'长肢、潜行与突袭。',狗头人:'龙族传承与战吼。',鸟人:'飞行与利爪，穿甲时留意限制。',半人马:'冲锋与马蹄攻击。',象龟人:'天然护甲 17，可持盾，不能穿甲。',猫人:'猫之敏捷、攀爬与利爪。',费尔博格:'隐蔽步伐与自然魔法。',鸦人:'拟声和技能回忆。',蜥蜴人:'天然护甲 13 + 敏捷，水陆两栖。',海精灵:'游泳、水下呼吸与寒冷抗性。',莎达凯:'黯蚀抗性与瞬移。',艾拉德林:'季节变化与妖精步。',吉斯洋基人:'星界知识与灵能。',吉斯泽莱人:'心灵防御与护盾魔法。',深侏儒:'黑暗视觉与石间隐匿。',灰矮人:'黑暗视觉与矮人魔法。',牛头人:'角击、冲锋和推撞。',奥克:'黑暗视觉与顽强。',蛇人:'毒素抗性和魔法抗性。',半羊人:'魔法抗性与跳跃。',仙灵:'飞行与仙灵魔法。',兔人:'先攻加熟练加值，可跳离敌人。',风元素裔:'闪电抗性与风系魔法。',土元素裔:'在地面移动时忽略部分困难地形。',火元素裔:'火焰抗性、黑暗视觉与火焰魔法。',水元素裔:'两栖、游泳与强酸抗性。',特里同:'水下呼吸、游泳和寒冷抗性。',战铸:'整合防护使 AC +1，免疫疾病。',变形怪:'改变外貌和声音。',移形者:'短时间移形并获得临时生命。',卡拉什塔:'心灵交流与心灵抗性。',半吸血鬼:'攀爬、黑暗视觉与噬咬。',诅咒之裔:'妖精魔法与诅咒。',复生者:'死而复生的韧性和前世记忆。',星界精灵:'星光步、出神与一个光系戏法。',自动侏儒:'机械造物，未穿甲时 AC 为 13 + 敏捷。',诘弗人:'火器专长和星界火花。',鼯猴人:'滑翔与灵巧双足。',流浆体:'无定形躯体、屏息和酸毒抗性。',螳螂人:'甲壳 13 + 敏捷，次级手臂和心灵交流。',象人:'坚韧体格、象鼻，天然护甲 12 + 体质。',维多肯人:'精密工作与精神韧性。',析米克混合体:'按等级选择动物强化。',狮族人:'利爪、黑暗视觉和威慑咆哮。',匠偶:'选择构装起源并记录附加特质。'
};
const raceAliases={'鸟羽人':'鸟人','人马':'半人马','费尔伯格人':'费尔博格','天狗':'鸦人','雅灵':'艾拉德林','地底侏儒':'深侏儒','梭螺鱼人':'特里同','色彩龙裔':'五色龙裔','半血裔':'半吸血鬼','巫咒之子':'诅咒之裔','象族':'象人','维多肯':'维多肯人','析米克混生体':'析米克混合体','狮族':'狮族人','龟人':'象龟人','斑猫人':'猫人','战铸体':'战铸','影灵':'莎达凯','卓尔':'卓尔精灵','阿斯玛':'阿斯莫','山地矮人':'矮人','丘陵矮人':'矮人','森林侏儒':'侏儒','岩侏儒':'侏儒','轻足半身人':'半身人','强心半身人':'半身人','高等精灵':'高等精灵','炼狱提夫林':'提夫林','冥界提夫林':'提夫林','深渊提夫林':'提夫林'};
const raceKey=d=>Object.hasOwn(raceAliases,d.race)?raceAliases[d.race]:d.race;
const raceOK=d=>enabled(d,d.racePack);
const lineageNotes={
 '五色龙裔':'直线吐息，5 级起可暂时免疫血统对应的伤害。',
 '金属龙裔':'锥形吐息，5 级起可用金属吐息推开或削弱目标。',
 '宝石龙裔':'心灵感应与锥形吐息，5 级起可短暂飞行。',
 '深渊提夫林':'毒素抗性。毒气喷溅，3 级获得致病射线，5 级获得人类定身术。',
 '冥界提夫林':'黯蚀抗性。冻寒之触，3 级获得虚假生命，5 级获得衰弱射线。',
 '炼狱提夫林':'火焰抗性。火焰箭，3 级获得炼狱叱喝，5 级获得黑暗术。',
 '岩侏儒':'侏儒狡黠，掌握修复术与魔法伎俩，能制造小型发条装置。',
 '森林侏儒':'侏儒狡黠与次级幻影。每长休可免费施放动物交谈，次数等于熟练加值。'
};
function baseSpeed(version,name,pack){
 const k=raceKey({race:name});
 if(!pack&&version==='2024'&&k==='歌利亚')return 35;
 if(!pack&&version==='2014'&&/矮人|侏儒|半身人/.test(k))return 25;
 return ({木精灵:35,半吸血鬼:35,半人马:40,半羊人:35,狮族人:35,风元素裔:35})[k]||30
}
function speedForVersion(d,version){
 return d.speed===baseSpeed(d.version,d.race,d.racePack)?baseSpeed(version,d.race,d.racePack):d.speed
}
function raceRows(d){
 const core=unique([...edition(d).refs.filter(x=>x.group==='种族').map(x=>x.name),'高等精灵','木精灵','卓尔精灵','森林侏儒','岩侏儒',...(d.version==='2014'?['山地矮人','丘陵矮人','轻足半身人','强心半身人']:['阿斯莫','炼狱提夫林','冥界提夫林','深渊提夫林'])]);
 return raceChoices(d,[['',core],...Object.entries(extraRaces).filter(([id])=>enabled(d,id)).map(([id,v])=>[id,v.split(' ')])].flatMap(([pack,list])=>list.map(name=>{
 const k=raceKey({race:name}),speed=baseSpeed(d.version,name,pack);
 const note=(pack||d.version==='2024'?lineageNotes[name]:null)||originDetails[k]||'按团内规则记录种族特质。';
 return {name,pack,speed,note,book:modulesBase.find(m=>m[0]===pack)?.[1]||'玩家手册 '+d.version}
 })))
}
const elfCantrips=d=>classList({version:d.version,job:'法师'}).filter(k=>!canon(d,k).level&&checkPack(d,k));
function elfCantrip(d){
 const k=d.elfCantrip??340;
 return [data[2024],data[2014]].some(e=>e.spells[k]?.level===0&&e.spells[k].classes.includes('法师'))?k:340
}
function innate(d){
 const r=raceKey(d),a=[],n=d.level,old=d.version==='2014';
 const stat=[3,4,5].includes(d.raceStat)?d.raceStat:3;
 function give(k,at=1,ability=stat,options={}){if(n>=at&&canon(d,k))a.push({k,name:d.race,ability,id:'innate'+k,innate:true,active:raceOK(d)&&checkPack(d,k),...options})}
 if(r==='阿斯莫')give(35,1,5);
 if(r==='吉斯洋基人'){give(33);give(37,3);give(7,5)}
 if(r==='吉斯泽莱人'){give(33);give(3,3);give(184,5)}
 if(r==='仙灵'){give(200);give(213,3);give(42,5)}
 if(r==='卓尔精灵'){give(174,1,old?5:stat);give(213,3,old?5:stat,{innateOnly:old});give(175,5,old?5:stat,{innateOnly:old})}
 if(r==='高等精灵'){give(elfCantrip(d),1,old?3:stat);if(!old){give(182,3);give(7,5)}}
 if(!old&&r==='木精灵'){give(200);give(295,3);give(325,5)}
 if(d.race==='森林侏儒'){give(32,1,old?3:stat);if(!old)give(389,1,stat,{uses:prof(d)})}
 if(!old&&d.race==='岩侏儒'){give(311);give(340)}
 if(r==='提夫林'){
 give(61,1,old?5:stat);
 if(old){give(264,3,5,{castLevel:2,innateOnly:true});give(175,5,5,{innateOnly:true})}
 else if(d.race==='炼狱提夫林'){give(0);give(264,3);give(175,5)}
 else if(d.race==='冥界提夫林'){give(142);give(215,3);give(352,5)}
 else if(d.race==='深渊提夫林'){give(334);give(354,3);give(270,5)}
 }
 return a
}
function raceSpeed(d){
 const monk=jobLevel(d,'武僧');
 return stateSpeed(d,d.speed+(jobLevel(d,'野蛮人')>=5&&(!worn(d,'armor')||suitOf(worn(d,'armor'))[1]!=='重甲')?10:0)+(ownsFeat(d,'万化本质')?5:0)+(songActive(d)?10:0)+(ownsFeat(d,'飙速跑者')||ownsFeat(d,'灵活移动')?10:0)+(monk>=2&&!worn(d,'armor')&&!worn(d,'shield')?10+5*[6,10,14,18].filter(n=>n<=monk).length:0)+(d.conditions.includes('剑歌')&&activeCareer(d,'法师')==='剑咏者'&&!worn(d,'shield')&&(!worn(d,'armor')||suitOf(worn(d,'armor'))[1]==='轻甲')?10:0))
}

const suitTable=[
 ['布甲','轻甲',11,true],['皮甲','轻甲',11],['镶钉皮甲','轻甲',12],
 ['兽皮甲','中甲',12],['链甲衫','中甲',13],['鳞甲','中甲',14,true],['胸甲','中甲',14],['半身板甲','中甲',15,true],
 ['环甲','重甲',14,true],['链甲','重甲',16,true],['板条甲','重甲',17,true],['板甲','重甲',18,true],['盾牌','盾牌',2]
];
const suitOf=x=>Number.isInteger(x?.suit)?suitTable[x.suit]:null;
const slotKind=x=>suitOf(x)?.[1]==='盾牌'?'shield':suitOf(x)?'armor':'';
const baseWorn=(d,x)=>x?.count&&x.equipped&&enabled(d,x.pack);
const worn=(d,type)=>d.bag.find(x=>baseWorn(d,x)&&slotKind(x)===type);
function canEquip(d,x){
 if(!x.count)return '物品已用完';
 if(!enabled(d,x.pack))return '请先启用来源规则';
 if(slotKind(x)==='armor'&&raceKey(d)==='象龟人'&&raceOK(d))return '象龟人不能穿甲';
 return ''
}
function equipItem(d,x,on){
 if(on){
 if(canEquip(d,x))return false;
 const slot=slotKind(x);
 for(const y of d.bag)if(y!==x&&(slot&&slotKind(y)===slot||x.type==='武器'&&y.type===x.type&&x.pic===y.pic))y.equipped=false;
 if(slot==='armor'){d.conditions=d.conditions.filter(z=>z!=='法师护甲');d.guard='auto'}
 if(x.type==='武器'&&!d.fav.includes(x.pic))d.fav.push(x.pic)
 }
 x.equipped=on;return true
}
const attunedCap=d=>3+[10,14,18].filter(n=>jobLevel(d,'奇械师')>=n).length;
const attunedCount=d=>d.bag.filter(x=>x.attuned&&x.count&&enabled(d,x.pack)).length;
function attuneHint(d,x){
 const req=x.requires;
 if(!req||req==='需要')return '';
 const ok=req==='施法者'?jobsOf(d).some(v=>profile(v).magic!==null&&(caps(v).length||v.book.known.length))||innate(d).some(o=>o.active)||d.sources.some(s=>s.kind!=='物品'&&enabled(d,s.pack)):
 req==='矮人'?raceOK(d)&&raceKey(d).includes('矮人'):d.careers.some(q=>jobOn(d,q.job)&&req.split(' / ').includes(jobAlias(q.job)));
 return ok?'':'本卡未识别到「'+req+'」条件，请按团内规则确认。'
}
function attuneError(d,x){
 if(!x.requires)return '';
 if(!enabled(d,x.pack)||!x.count)return '请检查规则来源和物品数量';
 if(attunedCount(d)>=attunedCap(d))return '同调已满，请先解除一件';
 if(x.magicKey&&d.bag.some(y=>y!==x&&y.attuned&&y.magicKey===x.magicKey&&enabled(d,y.pack)&&y.count))return '已同调同种物品';
 return ''
}
function effects(d){
 const seen=new Set();return d.bag.filter(x=>{
 if(!itemActive(d,x)||!x.equipped)return false;
 if(!x.magicKey)return true;
 if(seen.has(x.magicKey))return false;
 seen.add(x.magicKey);return true
 })
}
const equipmentBonus=(d,k)=>effects(d).reduce((s,x)=>s+(x[k]||0),0);
const dieFormula=(die,total)=>die+(total?' '+signed(total).replace(/^(.)/,'$1 '):'');
function defense(d){
 const suit=worn(d,'armor'),shield=worn(d,'shield'),dex=mod(d,1),old=d.version==='2014',r=raceOK(d)?raceKey(d):'',options=[],plus=[],warnings=[];
 const add=(key,title,n,terms)=>options.push({key,title,n,terms});
 const boost=(name,n)=>{if(n)plus.push({name,n})};
 const stealth=!!suitOf(suit)?.[3]&&!suit?.silent&&!(old&&suitOf(suit)?.[1]==='中甲'&&ownsFeat(d,'中甲大师'));
 if(suit){
 const [name,kind,n]=suitOf(suit),cap=ownsFeat(d,'中甲大师')&&(old||d.stats[1]>=16)?3:2;
 const adj=kind==='重甲'?0:kind==='中甲'?Math.min(cap,dex):dex;
 add('armor',suit.name,n+adj,kind+' '+n+(kind==='重甲'?' · 不计敏捷':' · 敏捷 '+signed(adj)+(kind==='中甲'?'（上限 +'+cap+'）':'')));
 if(suit.magicKey!=='Elven Chain'&&!trainedIn(d,kind))warnings.push('未受训的'+kind+'会影响施法和检定。');
 if(ownsFeat(d,'防御'))boost('防御战斗风格',1);
 }else{
 add('unarmored','未着甲',10+dex,'10 + 敏捷 '+signed(dex));
 const first=d.careers.find(q=>['武僧','野蛮人'].includes(q.job))?.job;
 if(jobLevel(d,'武僧')&&!shield&&(!old||first==='武僧'))add('monk','武僧 · 无甲防御',10+dex+mod(d,4),'10 + 敏捷 '+signed(dex)+' + 感知 '+signed(mod(d,4)));
 if(!old&&activeCareer(d,'吟游诗人')==='舞蹈学院'&&!shield)add('dance','舞蹈学院 · 无甲防御',10+dex+mod(d,5),'10 + 敏捷 '+signed(dex)+' + 魅力 '+signed(mod(d,5)));
 if(jobLevel(d,'野蛮人')&&(!old||first==='野蛮人'))add('barb','野蛮人 · 无甲防御',10+dex+mod(d,2),'10 + 敏捷 '+signed(dex)+' + 体质 '+signed(mod(d,2)));
 if(activeCareer(d,'术士')==='龙族血脉')add('dragon','龙族血脉',old?13+dex:10+dex+mod(d,5),old?'13 + 敏捷 '+signed(dex):'10 + 敏捷 '+signed(dex)+' + 魅力 '+signed(mod(d,5)));
 if(d.conditions.includes('法师护甲'))add('mage','法师护甲',13+dex,'13 + 敏捷 '+signed(dex));
 if(effects(d).some(x=>x.magicKey==='Robe of the Archmagi'))add('robe','大法师法袍',15+dex,'15 + 敏捷 '+signed(dex));
 if(r==='象龟人'){options.splice(0,1);add('shell','龟壳',17,'天然护甲 17')}
 if(['蜥蜴人','自动侏儒','螳螂人'].includes(r))add('scales','天然护甲',13+dex,'13 + 敏捷 '+signed(dex));
 if(r==='象人')add('natural','天然护甲',12+mod(d,2),'12 + 体质 '+signed(mod(d,2)));
 }
 if(!suit&&pathIs(d,4995))add('genie','巨灵流光 · FR',10+dex+mod(d,5),'10 + 敏捷 '+signed(dex)+' + 魅力 '+signed(mod(d,5)));
 if(jobLevel(d,'拳斗士')&&!shield&&(!suit||suitOf(suit)[1]==='轻甲'))add('boxer','钢颚铁护',12+mod(d,2),'12 + 体质 '+signed(mod(d,2)));
 const shieldOK=shield&&(old||trainedIn(d,'盾牌'));
 if(shieldOK)boost(shield.name,2);
 if(shield&&!shieldOK)warnings.push('2024 版需要盾牌受训才能获得盾牌加值。');
 if(shield&&jobLevel(d,'武僧'))warnings.push('持盾期间武僧无甲防御暂停。');
 if(r==='战铸')boost('整合防护',1);
 if(d.conditions.includes('剑歌')){
 if(songActive(d)||activeCareer(d,'法师')==='剑咏者'&&(!suit||suitOf(suit)[1]==='轻甲')&&!shield)boost('剑歌',Math.max(1,mod(d,3)));
 else if(pathIs(d,4999))warnings.push('费伦版剑歌需要卸下护甲和盾牌。');
 else warnings.push('剑歌需要剑咏者子职，且不能持盾或穿中甲、重甲。')
 }
 for(const x of effects(d)){
 if(x===shield&&!shieldOK||slotKind(x)==='armor'&&x!==suit||slotKind(x)==='shield'&&x!==shield)continue;
 if(x.magicKey==='Bracers of Defense'&&(suit||shield))continue;
 boost(x.name+(slotKind(x)?' · 强化':''),x.defenseBonus||0)
 }
 if(d.conditions.includes('护盾术'))boost('护盾术 · 至下回合开始',5);
 if(d.conditions.includes('虔诚护盾'))boost('虔诚护盾',2);
 if(d.conditions.includes('加速术'))boost('加速术',2);
 boost('额外调整',d.acOffset||0);
 const best=options.reduce((a,b)=>b.n>a.n?b:a);
 const chosen=options.find(o=>o.key===d.guard)||best;
 const manual=!d.guard||d.guard==='manual';
 const base=manual&&(!d.conditions.includes('法师护甲')||suit||d.guard==='manual')?{key:'manual',title:'手动基础 AC',n:d.ac,terms:'沿用角色卡数值'}:manual?options.find(o=>o.key==='mage')||chosen:chosen;
 return {options,best,base,plus,total:base.n+plus.reduce((s,m)=>s+m.n,0),warnings,stealth}
}
const magicPowers={
 'Wand of Fireballs':[7,15,[[4,1,3]],'每增加 1 充能升一环。黎明恢复 1d6 + 1。'],
 'Wand of Lightning Bolts':[7,15,[[45,1,3]],'直线闪电。每增加 1 充能升一环。黎明恢复 1d6 + 1。'],
 'Wand of Magic Missiles':[7,0,[[1,1,3]],'每增加 1 充能多一枚飞弹。黎明恢复 1d6 + 1。'],
 'Wand of Web':[7,15,[[434,1]],'施放蛛网术。黎明恢复 1d6 + 1。'],
 'Wand of Magic Detection':[3,0,[[182,1]],'施放侦测魔法。黎明恢复 1d3。'],
 'Wand of Polymorph':[7,15,[[335,1]],'施放变形术。黎明恢复 1d6 + 1。'],
 'Wand of Binding':[7,17,[[270,2],[269,5]],'两种定身术共享充能。黎明恢复 1d6 + 1。'],
 'Staff of Healing':[10,0,[[15,1,4],[49,2],[55,5]],'以持有者施法属性治疗。黎明恢复 1d6 + 4。'],
 'Staff of Fire':[10,0,[[136,1],[4,3],[426,4]],'持握时获得火焰抗性。黎明恢复 1d6 + 4。'],
 'Staff of Frost':[10,0,[[154,5],[234,1],[275,4]],'持握时获得寒冷抗性。黎明恢复 1d6 + 4。'],
 'Staff of Power':[20,0,[[4,5,5,5],[45,5,5,5],[1,1],[154,5],[289,2],[427,5],[270,5,5,5],[246,6]],'持握时 AC、豁免和法术攻击 +2。多道法术共享充能。'],
 'Ring of the Ram':[3,0,[],'可用充能作远程法术攻击或冲撞物品。'],
 'Wand of Secrets':[3,0,[],'感应附近密门或陷阱。'],
 'Wand of Paralysis':[7,15,[],'目标进行体质豁免，失败时陷入麻痹。'],
 'Wand of Fear':[7,15,[[149,1]],'还可消耗充能产生恐惧锥。'],
 'Wand of Enemy Detection':[7,0,[],'消耗充能感知附近敌人。']
};
const magicNotes={
 'Ring of Protection':'佩戴并同调后，AC 和所有豁免 +1。','Cloak of Protection':'穿戴并同调后，AC 和所有豁免 +1。','Bracers of Defense':'同调后未穿甲且未持盾时，AC +2。','Bag of Holding':'可容纳大量物品的异次元空间。','Adamantine Armor':'穿戴时针对你的重击变为普通命中。','Mithral Armor':'穿戴时免除该护甲的力量需求和隐匿劣势。','Boots of Elvenkind':'依靠安静移动的隐匿检定获得优势。','Amulet of Health':'同调后体质至少为 19。数值需手动调整。','Cloak of Elvenkind':'披上兜帽时可以更好地隐匿。','Ring of Spell Storing':'可存储总计五环的法术，由施法来源记录具体法术。','Ring of Invisibility':'激活隐形，注意攻击和施法等终止条件。','Winged Boots':'消耗可用时间获得飞行速度。','Goggles of Night':'获得或延长黑暗视觉。','Immovable Rod':'按下按钮使权杖固定。'
};
function portraitChooserRows(current){return Object.keys(profiles).slice(0,16).map((job,artIndex)=>({name:jobAlias(job),meta:jobBlurb[job],artIndex,art:'<div class="portrait '+portrait({job})+'"></div>',selected:artIndex===current}))}
const rarityCN={'Common':'普通','Uncommon':'非普通','Rare':'珍稀','Very Rare':'极珍稀','Very rare':'极珍稀','Legendary':'传说','Artifact':'神器','Varies':'不定'};
const potionRolls={'Potion of Healing':[2,2],'Potion of Greater Healing':[4,4],'Potion of Superior Healing':[8,8],'Potion of Supreme Healing':[10,20]};
const specialSuits={'Glamoured Studded Leather':2,'Dwarven Plate':11,'Plate Armor of Etherealness':11,'Dragon Scale Mail':5,'Demon Armor':11,'Glamoured Studded Leather Armor':2,'Armor of Invulnerability':11,'Elven Chain':4};
const flexibleSuits=k=>/^(Armor(?:,? |$)|Adamantine |Mithral )/.test(k)&&specialSuits[k]==null;
const itemArtwork=(k,kind)=>/Boots|Slippers/.test(k)?23:/Cloak|Cape|Robe|Mantle/.test(k)?10:/Bag|Sack|Haversack/.test(k)?11:/Manual|Tome|Book/.test(k)?9:/Helm|Hat|Crown/.test(k)?22:/Potion|Oil |Elixir/.test(k)?28:/Ring /.test(k)?20:/Rope/.test(k)?26:/Lamp|Candle|Torch/.test(k)?25:/Staff|Wand|Rod/.test(k)?12:({药水:28,戒指:20,卷轴:24,法杖:12,魔杖:12,武器:13})[kind]||29;
const variantsFor=(d,key)=>{
 const keys=key==='Potions of Healing'?Object.keys(potionRolls):/^(Ammunition|Armor|Shield|Weapon|Wand of the War Mage)(, \+1, \+2, or \+3)?$/.test(key)?
 [1,2,3].map(n=>key.split(',')[0]+(d.version==='2014'?', ':' ')+'+'+n):[];
 return keys.map(title=>edition(d).refs.find(r=>r.group==='魔法物品'&&r.title===title)).filter(Boolean)
}
const stoneBonus=d=>equipmentBonus(d,'checkBonus');
const magicFixedWeapons={'Staff of Power':[12,2],'Staff of Striking':[12,3],'Staff of the Magi':[12,2],'Staff of the Woodlands':[12,2],'Staff of Thunder and Lightning':[12,2],'Dagger of Venom':[2,1],'Dwarven Thrower':[535,3],'Javelin of Lightning':[514,0],'Scimitar of Speed':[528,2],'Oathbow':[14,0],'Trident of Fish Command':[534,0],'Hammer of Thunderbolts':[521,1],'Mace of Disruption':[522,0],'Mace of Smiting':[522,1],'Mace of Terror':[522,0],'Berserker Axe':[500,1],'Sun Blade':[13,2]};
const chooseWeapon=k=>/^(Weapon(,? \+[1-3])?|Weapon of Warning|Dancing Sword|Defender|Dragon Slayer|Flame Tongue|Frost Brand|Giant Slayer|Holy Avenger|Luck Blade|Nine Lives Stealer|Sword of Life Stealing|Sword of Sharpness|Sword of Wounding|Vicious Weapon|Vorpal Sword)$/.test(k);
const damageLinks={'Flame Tongue':'点燃后额外 2d6 火焰。','Frost Brand':'命中额外 1d6 冷冻。','Dragon Slayer':'命中龙类额外 3d6。','Holy Avenger':'命中邪魔或亡灵额外 2d10 光耀。','Staff of Striking':'可消耗 1–3 点充能，每点附加 1d6 力场伤害。','Mace of Disruption':'命中邪魔或亡灵额外 2d6 光耀。','Oathbow':'射击指定宿敌时额外 3d6 穿刺。'};
const magicKit={'Helm of Teleportation':[3,0,[[408,1]]],'Medallion of Thoughts':[3,13,[[184,1]]],'Hat of Disguise':[0,0,[[36,0]]],'Ring of Jumping':[0,0,[[37,0]]],'Helm of Comprehending Languages':[0,0,[[152,0]]]};

function magicTemplate(d,r){
 const k=r.title,[rawName,kind,need]=fieldData.items[k]||[k,'奇物',''],name=!k.includes(", or ")&&/\+\d$/.test(k)&&!/\+\d$/.test(rawName)?rawName+' '+k.slice(-2):rawName;
 const first=r.desc.split('\n')[0].trim(),rarity=rarityCN[first]||'不定',old=d.version==='2014';
 const requires=old?(/requires attunement/i.test(r.desc.slice(0,215))?need||'需要':''):need;
 const bonus=k.includes(', or ')?0:Number(k.match(/\+(\d)$/)?.[1]||0);
 const powers=magicPowers[k]||magicKit[k],roll=potionRolls[k],armor=Object.hasOwn(specialSuits,k)||kind==='护甲'||kind==='防具'||/^Armor[, ]/.test(k);
 const shield=/盾/.test(name)&&!['护盾胸针','护盾法球','心灵护盾戒指','防护圣甲虫'].includes(name)&&/shield/i.test(k);
 const fixedWeapon=magicFixedWeapons[k],weapon=!!fixedWeapon||chooseWeapon(k)||k.startsWith('Weapon, +1,');
 const consumption=/^(Potion|Oil |Spell Scroll|Scroll|Ammunition|Arrow |Dust |Elixir )/.test(k);
 const spec=fixedWeapon?.[0]??(roll?8:shield?21:armor?22:itemArtwork(k,kind));
 const protection=['Ring of Protection','Cloak of Protection'].includes(k)?1:k==='Staff of Power'?2:0;
 const luck=k==='Stone of Good Luck (Luckstone)'?1:0;
 const defenseBonus=protection||({'Dwarven Plate':2,'Dragon Scale Mail':1,'Elven Chain':1})[k]||(['Bracers of Defense'].includes(k)?2:k==='Ioun Stone of Protection'||k.startsWith('Glamoured Studded Leather')||k.endsWith('Dragon Scale Mail')?1:(shield||armor)?bonus:0);
 const spellAttack=k.startsWith('Wand of the War Mage')?bonus:k==='Staff of Power'?2:0;
 const hint=roll?'饮用并恢复 '+roll[0]+'d4 + '+roll[1]+' 点生命。':powers?.[3]||magicNotes[k]||fieldData.items[k]?.[3]||(bonus&&armor?'提高 '+bonus+' 点护甲等级。':bonus&&weapon?'攻击和伤害 +'+bonus+'。':spellAttack?'法术攻击 +'+spellAttack+'。':'使用时依照本卡的物品规则记录效果。');
 return {name,kind,magicKey:k,book:old?'SRD 5.1':'SRD 5.2',rarity,requires,description:r.desc,note:hint,pic:spec,capacity:powers?.[0]||0,powers:powers?.[2]||[],dc:powers?.[1]||0,suit:shield?12:armor?(specialSuits[k]??(k.endsWith('Dragon Scale Mail')?5:4)):null,silent:k==='Mithral Armor',type:weapon?'武器':consumption?'消耗品':'装备',bonus:weapon?fixedWeapon?.[1]??({'Defender':3,'Dragon Slayer':1,'Giant Slayer':1,'Holy Avenger':3,'Luck Blade':1,'Nine Lives Stealer':2,'Vorpal Sword':3})[k]??bonus:0,defenseBonus,spellAttack,saveBonus:protection+luck,checkBonus:luck,dcBonus:k==='Robe of the Archmagi'?2:0}
}
function createItem(d,t,wear=false,attune=false){
 const {powers=[],dc=0,description,book,...fields}=t;
 const x={count:1,equipped:false,capacity:0,reset:'手动',bonus:0,note:'',...fields,uid:++d.serial,charges:t.capacity||0};
 d.bag.push(x);
 if(x.tier)applyDailyPowers(d,x);
 if(wear)equipItem(d,x,true);
 if(attune&&x.requires&&!attuneError(d,x))x.attuned=true;
 for(const [k,cost,limit=cost,castLevel] of powers){
 if(!canon(d,k))continue;
 d.sources.push({k,kind:'物品',name:'',ability:profile(d).magic??jobsOf(d).map(q=>profile(q).magic).find(n=>n!=null)??3,dc,pack:x.pack||'',cost,pay:cost?undefined:"不限",itemId:x.uid,max:0,left:0,maxCost:d.version==='2014'&&/^Wand of (Fireballs|Lightning Bolts|Magic Missiles)$/.test(x.magicKey)?Math.min(7,10-spellDef(d,k).level):limit,castLevel:castLevel??spellDef(d,k).level})
 }
 return x
}
function sheetACEffect(d,k){return ({3:'护盾术',19:'法师护甲',46:'加速术',377:'虔诚护盾'})[k]||''}
function clearFocus(d){if(d.focusId===46||d.focusId===377)d.conditions=d.conditions.filter(t=>t!==sheetACEffect(d,d.focusId));d.focusName='';delete d.focusId;delete d.focusSteady;d.conditions=d.conditions.filter(t=>t!=='专注')}
function checkOnSelf(d,k){const name=sheetACEffect(d,k);if(!name||k===19&&worn(d,'armor'))return false;if(!d.conditions.includes(name))d.conditions.push(name);return true}
function itemPayments(d,k,s){
 const a=[],n=spellDef(d,k).level,base=Math.max(n,s.castLevel||0);
 if(s.daily)return [{label:'每日次数',left:s.record.left,ring:base,cost:1,run(){if(s.record.left)s.record.left--}}];
 if(s.cost===0&&s.pay==='不限')return [{label:'不消耗充能',left:Infinity,ring:base,cost:0,run(){}}];
 const scaled=s.maxCost>1&&/^Wand of (Fireballs|Lightning Bolts|Magic Missiles)$/.test(s.item.magicKey);
 const max=scaled?(d.version==='2014'?Math.min(7,10-base):3):Math.max(s.cost,s.maxCost||0);
 for(let cost=s.cost;cost<=max&&cost<=999;cost++){
 const ring=base+cost-s.cost;if(ring>9)break;
 const left=s.item.charges||0;
 a.push({label:rings[ring]+' · '+cost+' 充能',ring,left,cost,blocked:left<cost,run(){if(s.item.charges>=cost)s.item.charges-=cost}})
 }
 return a
}
function validField(d){
 const numeric=(n,l,h)=>n==null||Number.isInteger(n)&&n>=l&&n<=h,word=x=>x==null||typeof x==='string'&&x.length<=200;
 return [d.guard,d.racePack,d.background,d.training.armor].every(word)&&(numeric(d.elfCantrip,0,999)||Number.isInteger(d.elfCantrip)&&!!info[d.elfCantrip])&&numeric(d.artIndex,0,15)&&numeric(d.acOffset,-30,30)&&numeric(d.raceStat,0,5)&&(d.coins==null||Array.isArray(d.coins)&&d.coins.length===4&&d.coins.every(n=>numeric(n,0,9999999)))&&numeric(d.gold,0,9999999)&&
 (d.inspired==null||typeof d.inspired==='boolean')&&(!d.featPacks||typeof d.featPacks==='object'&&Object.values(d.featPacks).every(word))&&
 d.bag.every(x=>(x.attuned==null||typeof x.attuned==='boolean')&&[x.pack,x.kind,x.magicKey,x.requires,x.rarity].every(word)&&numeric(x.suit,0,12)&&numeric(x.checkBonus,-10,10)&&numeric(x.dcBonus,-10,10)&&numeric(x.defenseBonus,-10,10)&&numeric(x.saveBonus,-10,10)&&numeric(x.spellAttack,-10,10)&&numeric(x.weight,0,9999))&&
 d.sources.every(s=>numeric(s.castLevel,0,9)&&numeric(s.maxCost,0,999)&&word(s.pack))
}
