// Per-card rule sources. Empty pack means the core rules.
const modulesBase=[
 ['tce','塔莎的万事坩埚','奇械师、子职与专长'],['xge','珊娜萨的万事指南','职业选项与法术'],['mpmm','魔邓肯的多元宇宙怪物','可选种族'],['ftd','费资本的巨龙宝库','龙族选项'],['erl','艾伯伦','奇械师与种族'],['vr','鸦阁魔域','血裔与子职'],['scag','剑湾冒险者指南','子职与戏法'],['bf','Black Flag 1.0','第三方 · 机械师与英文参考全文']
];
const extraRaces={mpmm:'阿斯莫 地精 大地精 熊地精 狗头人 鸟人 半人马 象龟人 猫人 歌利亚 费尔博格 鸦人 蜥蜴人 海精灵 莎达凯 艾拉德林 吉斯洋基人 吉斯泽莱人 深侏儒 灰矮人 牛头人 奥克 蛇人 半羊人 仙灵 兔人 风元素裔 土元素裔 火元素裔 水元素裔 特里同',ftd:'五色龙裔 金属龙裔 宝石龙裔',erl:'战铸 变形怪 移形者 卡拉什塔',vr:'半吸血鬼 诅咒之裔 复生者'};
const extraFeats={tce:{'妖精触碰':feats['妖精触碰'],'影界触碰':'隐形术每长休免费一次。另选一环幻术或死灵法术。','心灵遥控':'强化法师之手。用附赠动作尝试推开或拉近目标。','心灵感应':'心灵传话并获得侦测思想。','粉碎者':'每回合一次，钝击命中可移动合适体型的目标。','穿刺者':'每回合可重掷一枚穿刺伤害骰。重击时增加一枚。','挥砍者':'挥砍命中可降低目标速度。','战斗入门':'选择一种战士战斗风格。','超魔学徒':'另记两种超魔与两点术法点。','邪术祈唤学徒':'选择一个满足前提的祈唤。','技艺专家':'新增技能熟练与一项专精，请在技能中指派。','厨师':'休息期间可制作回复用食物。','毒师':'可制作并快速涂抹毒药。'},xge:{'精灵之准':'用敏捷、智力、感知或魅力优势攻击时可重掷其中一枚 d20。','矮人坚韧':'执行回避时可花费生命骰回复。','炼狱体质':'额外抗性与对抗中毒的豁免优势。','龙翼恐惧':'可将一次吐息替换为威吓。'},ftd:{'宝石龙之礼':'受到伤害时可反应释放念力。','金属龙之礼':'获得治疗伤势和防御反应。','五色龙之礼':'可为武器附加元素伤害。'}};
const branches={
 tce:{奇械师:'炼金师 装甲师 炮术师 战斗铁匠',法师:'书士会 剑咏者',牧师:'秩序领域 和平领域 暮光领域',战士:'灵能武士 符文骑士',吟游诗人:'创造学院 雄辩学院',野蛮人:'兽道 狂野魔法道途',武僧:'慈悲宗 星我宗',德鲁伊:'群星结社 野火结社 孢子结社',圣武士:'荣耀之誓 守望者之誓',游侠:'妖精徘徊者 群集守卫',游荡者:'幽魂 灵魂利刃',术士:'畸变心智 时钟魂',邪术师:'无底深渊宗主 神怪宗主'},
 xge:{野蛮人:'先祖守卫 风暴先驱 狂战信徒',吟游诗人:'惑心学院 剑舞学院 低语学院',牧师:'锻造领域 坟墓领域',德鲁伊:'梦境结社 牧者结社',战士:'奥术射手 骑兵 武士',武僧:'醉拳宗 剑圣宗 日魂宗',圣武士:'征服之誓 救赎之誓',游侠:'幽域追猎者 远行者 怪物杀手',游荡者:'审讯者 策士 斥候 剑客',术士:'神圣之魂 暗影魔法 风暴术法',邪术师:'天界宗主 咒剑',法师:'战争法术'},
 ftd:{武僧:'升龙宗',游侠:'龙兽守卫'},erl:{奇械师:'炼金师 炮术师 战斗铁匠'},vr:{邪术师:'不死宗主',吟游诗人:'精魂学院'},scag:{战士:'紫龙骑士',圣武士:'王冠之誓',牧师:'奥秘领域',武僧:'长殁宗',法师:'剑咏者'},bf:{机械师:'冶金师'},
 core:{战士:'奥法骑士 战斗大师',游荡者:'诡术师 刺客',牧师:'光明领域 诡术领域 战争领域',德鲁伊:'月亮结社',法师:'防护学派 预言学派 幻术学派 附魔学派 死灵学派 咒法学派 变化学派',吟游诗人:'勇气学院',野蛮人:'图腾武者',武僧:'暗影宗 四象宗',圣武士:'复仇之誓 古贤之誓',游侠:'驯兽师',术士:'狂野魔法',邪术师:'远古者宗主 妖精宗主'}
};
Object.assign(profiles,{'奇械师':{die:8,stats:[8,14,16,17,12,8],magic:3,saves:[2,3],ac:16,weapon:2,spells:[]},'机械师':{die:10,stats:[14,12,16,17,8,8],magic:null,saves:[2,3],ac:16,weapon:13,spells:[]}});
Object.assign(pathsByClass,{'奇械师':'炼金师','机械师':'冶金师'});
for(const f of Object.values(extraFeats))Object.assign(feats,f);
for(const year of [2014,2024]){
 const e=data[year];e.levels.奇械师=e.levels.圣武士.map((p,i)=>({...p,slots:i?p.slots:[2],cantrips:2+Number(i>=9)+Number(i>=13)}));
 e.levels.机械师=e.levels.战士;
 for(const k of [0,6,33,35,60,62,101,174,311,312,334,340,359,380,15,34,36,37,103,182,210,213,215,249,276,295,350,365,18,40,42,49,104,115,134,165,176,204,243,263,289,301,302,349,363,370,392,434,44,46,189,247,347,432,113,212,214,343,358,369,398,399,109,114,172,429])if(e.spells[k])e.spells[k].classes.push('奇械师');
}
const modulesOf=d=>modulesBase.concat((d.custom||[]).map(p=>[p.id,p.name,'本地规则包']));
const enabled=(d,id)=>sourceOn(d,id);
const jobOn=(d,j)=>j==='灵能使'?enabled(d,'psion')||enabled(d,'ua-psi1'):j==='奇械师'?enabled(d,'erl')||enabled(d,'tce')||enabled(d,'forge'):!optionalJobs[j]||enabled(d,optionalJobs[j]);
const featOn=(d,f)=>talentEnabled(d,f);
function subPaths(d,j){
 if(!jobOn(d,j))return [];
 const picks=Object.entries(branches).flatMap(([id,x])=>enabled(d,id)&&x[j]?(id==='core'&&d.version==='2024'&&revisedPaths[j]||x[j]).split(' '):[]);
 return pathList(d,j,unique([pathsByClass[j],...picks,...(d.version==='2024'&&revisedPaths[j]?revisedPaths[j].split(' '):[])].filter(Boolean)))
}
function modernize(d){
 const old=!d.careers;
 d.careers??=[{job:d.job,level:d.level,path:d.path?pathsByClass[d.job]||'':''}];
 d.order??=Array(d.level).fill(d.job);d.disabled??=Object.entries(optionalJobs).filter(([j])=>j!==d.job).map(([,id])=>id);d.custom??=[];d.origins??={};d.skills??={};d.training??={};
 if(!d.fieldVersion){d.fieldVersion=1;for(const [j,id] of Object.entries(optionalJobs))if(id!=='bf'&&!d.careers.some(q=>q.job===j)&&!d.disabled.includes(id))d.disabled.push(id)}
 migrateAtlas(d);
 if(d.hp>0&&d.dying)delete d.dying;
 if(Number.isInteger(d.hp)&&d.hp<=d.max&&hasState(d,'力竭'))d.hp=Math.min(d.hp,hitLimit(d));
 d.featPacks??={};d.gold??=0;d.acOffset??=0;
 d.sources??=d.book.always.map(k=>({k,kind:'其他',name:'待确认',ability:profile(d).magic??3,cost:0,max:0,left:0,pay:'法术位',dc:0}));
 if(old)d.book.always=[];
 d.serial??=Math.max(0,...d.bag.map(x=>x.uid||0));for(const x of d.bag)x.uid??=++d.serial;
 d.dice??={[profile(d).die]:d.hd};
 d.pactLeft??=pact(d)?d.slots.at(-1)||0:0;if(old&&pact(d))d.slots=[];
 return d
}
const jobLevel=(d,j)=>d.careers.find(q=>q.job===j&&jobOn(d,j))?.level||0;
const third=q=>['奥法骑士','诡术师','秘术武者','筑灭师','渎魂圣约'].includes(q.path);
const classBook=(d,i)=>i?d.careers[i]:d.book;
function project(d,i){
 const q=d.careers[i],b=classBook(d,i),alt=q.path!==pathsByClass[q.job],on=activeBranch(d,q)&&q.level>=pathLevel({...d,job:q.job});
 return {...d,...castingExtra(d,q,on),dcBonus:equipmentBonus(d,'dcBonus'),careers:null,job:q.job,level:q.level,total:d.level,path:!!q.path&&on&&!alt,alternate:alt&&on?q.path:'',third:on&&third(q),features:featNames(d).filter(f=>featOn(d,f)),book:{...d.book,known:b.known,prepared:b.prepared,always:[]}}
}
const jobsOf=d=>d.careers.map((q,i)=>project(d,i)).filter(x=>jobOn(d,x.job));
function thirdTable(d){
 const n=d.level;return {slots:data[d.version].levels.法师[Math.ceil(n/3)-1].slots,cantrips:(d.job==='战士'?2:3)+Number(n>=10),prepared:[3,4,4,4,5,6,6,7,8,8,9,10,10,11,11,11,12,13][n-3]}
}
function slotLimit(d){
 const a=jobsOf(d).filter(x=>!pact(x)&&!x.bloodMagic&&caps(x).length);
 if(a.length<2)return a.length?caps(a[0]):[];
 const n=a.reduce((t,x)=>t+(x.alternate==='筑灭师'?Math.floor(x.level/2):x.third?Math.floor(x.level/3):['魔战士','奇械师'].includes(x.job)?Math.ceil(x.level/2):['圣武士','游侠'].includes(x.job)?(x.version==='2014'?Math.floor:Math.ceil)(x.level/2):x.level),0);
 return data[d.version].levels.法师[n-1]?.slots||[];
}
function pactPool(d){const n=jobLevel(d,'邪术师'),v=n?data[d.version].levels.邪术师[n-1].slots:[];return {ring:v.length,max:v.at(-1)||0}}
function reconcile(d,old){
 if(d.version!==old.version&&d.race===old.race&&d.speed===old.speed)d.speed=speedForVersion(old,d.version);
 const before=caps(old);d.slotSpent={...old.slotSpent};
 before.forEach((m,i)=>d.slotSpent[i]=m-old.slots[i]+Math.max(0,(old.slotSpent?.[i]||0)-m));
 d.slots=caps(d).map((m,i)=>Math.max(0,m-(d.slotSpent[i]||0)));
 const p=pactPool(d);d.pactLeft=clamp(p.max-pactPool(old).max+old.pactLeft,0,p.max);
 if(ownsFeat(d,'健壮')!==ownsFeat(old,'健壮')&&d.level===old.level&&d.max===old.max){const diff=(ownsFeat(d,'健壮')?2:-2)*d.level;d.max=clamp(d.max+diff,1,999);d.hp=clamp(d.hp+Math.max(0,diff),0,d.max)}
 d.path=!!d.careers[0].path;
}
const prereq={'战士':[[0,1]],'游侠':[[1],[4]],'武僧':[[1],[4]],'圣武士':[[0],[5]],'野蛮人':[[0]],'游荡者':[[1]],'机械师':[[3]]};
function missing(d,j){
 if(d.job===j&&d.careers.length===1)return [];
 return unique([...d.careers.map(x=>x.job),j]).flatMap(job=>job==='督军'?([3,4,5].filter(i=>d.stats[i]>=13).length<2?['督军 · 智力、感知、魅力中两项 13']:[]):(prereq[job]||[[profiles[job].magic]]).filter(g=>g.every(i=>d.stats[i]<13)).map(g=>job+' · '+g.map(i=>abilities[i]).join('或')+' 13'));
}
const diceMax=d=>d.careers.reduce((a,q)=>{const n=profiles[q.job].die;a[n]=(a[n]||0)+q.level;return a},{});
function levelUp(d,j,die,path){
 const old=clone(d),size=profiles[j].die;let q=d.careers.find(x=>x.job===j);
 if(d.level>=20||!jobOn(d,j)||!q&&missing(d,j).length||!Number.isInteger(die)||die<1||die>size)throw Error('无法升级');
 if(!q){q={job:j,level:0,path:'',prepared:[],known:[]};d.careers.push(q)}
 q.level++;q.path=path??q.path;d.level++;d.order.push(j);d.hd++;d.dice[size]=(d.dice[size]||0)+1;
 const hp=Math.max(1,die+mod(d,2))+(ownsFeat(d,'健壮')?2:0);d.max+=hp;d.hp+=hp;reconcile(d,old);
}
function careerResources(d){
 const list=jobsOf(d).flatMap(resources),n=jobLevel(d,'奇械师'),m=jobLevel(d,'机械师');
 function add(id,name,max,text){list.push({id,name,max,left:Math.max(0,max-(d.spent[id]||0)),recharge:'长休',text})}
 if(n>=7)add('genius','灵光一闪',Math.max(1,mod(d,3)),'反应令一次属性检定或豁免加上智力调整值 '+signed(mod(d,3))+'。');
 if(m>=2)add('augment','机械强化',3+[5,9,13,17].filter(i=>m>=i).length,'记录可用强化分配，具体装置请在背包中记录。');
 if(d.features.includes('超魔学徒')&&featOn(d,'超魔学徒'))add('meta','超魔学徒',2,'用于超魔。');
 const h=jobLevel(d,'血猎手'),p=jobLevel(d,'灵能使');
 if(h){const max=1+[6,13,17].filter(a=>h>=a).length;list.push({id:'blood',name:'血咒',max,left:Math.max(0,max-(d.spent.blood||0)),recharge:'短休',text:'血猎手 · 可消耗生命增幅血咒。'})}
 if(p){const max=2*prof({level:p});list.push({id:'psi',name:'灵能骰',max,left:Math.max(0,max-(d.spent.psi||0)),recharge:'短休 1 次',text:'灵能使 · d'+(p>=17?12:p>=11?10:p>=5?8:6)+'，短休恢复一枚。'})}
 if(ownsFeat(d,'幸运'))add('luck','幸运点',d.version==='2024'?prof(d):3,'消耗一点改变检定或来袭的攻击。');
 for(const q of d.careers)if(activeBranch(d,q)&&q.level>=pathLevel({...d,job:q.job})){
 if(q.path==='战争法术')continue;
 if(q.path==='战斗大师'){const max=4+Number(q.level>=7)+Number(q.level>=15);list.push({id:'super',name:'卓越骰',max,left:Math.max(0,max-(d.spent.super||0)),recharge:'短休',text:'战技 · d'+(q.level>=18?12:q.level>=10?10:8)})}
 if(q.path==='剑咏者')add('song','剑歌',prof(d),'启动后按条件将智力调整值加至护甲和维持专注的豁免。');
 if(q.path==='咒剑')list.push({id:'curse',name:'咒剑诅咒',max:1,left:Number(!d.spent.curse),recharge:'短休',text:'对目标伤害加 '+prof(d)+'，19–20 重击。'});
 }
 return list.concat(atlasResources(d))
}
function careerFeatures(d){
 const a=jobsOf(d).flatMap(x=>features({...x,features:[],spellBonus:x.spellBonus+equipmentBonus(d,"spellAttack")}).map(f=>({...f,title:x.job+' · '+f.title})));
 function add(title,text){a.push({title,text,icon:'sparkles'})}
 for(const q of d.careers){
 const on=jobOn(d,q.job),n=q.level;
 if(!on){add(q.job,'规则已暂停');continue}
 if(q.job==='奇械师')add('奇械师 · 魔法工艺','用工具施法。'+(n>=2?'可维持 '+(2+[6,10,14,18].filter(l=>n>=l).length)+' 件注法物品。':'')+(n>=11?'可为一件物品储存低环法术。':''));
 if(q.job==='机械师')add('机械师 · Black Flag','见规则包第 27–32 页。'+(n>=5?'攻击动作可攻击两次。':''));
 if(q.job==='灵能使')add('灵能使 · 灵能','使用智力施法。灵能骰独立于法术位，按能力消耗。试玩规则。');
 if(q.job==='血猎手')add('血猎手 · 猩红仪式',n<2?'2 级可为武器开启仪式。':'为武器附上元素伤害，血术骰为 1d'+(n>=17?10:n>=11?8:n>=5?6:4)+'。');
 if(q.path&&n>=pathLevel({...d,job:q.job}))add(jobAlias(q.job)+' · '+branchText(q.path,d.version),!subPaths(d,q.job).includes(q.path)?'规则已暂停':pathNote(d,q.path)||'已选择子职。按规则库或团内资料记录选择与条件效果。')
 }
 for(const x of d.features)add(x,featOn(d,x)?feats[x]||edition(d).refs.find(v=>v.name===x)?.desc||'见原版本规则':'来源已暂停');
 for(const p of d.custom)if(enabled(d,p.id))for(const x of p.features)add(p.name+' · '+x.name,x.text);
 return a
}
const pathTips={'奥法骑士':'以智力施法，按战士等级独立选择法术。','诡术师':'以智力施法，可使用法师之手配合巧手。','战斗铁匠':'使用魔法武器时可以智力替代力量或敏捷。5 级获得额外攻击。','炮术师':'用附赠动作操作魔炮。治疗、防护与攻击分别记录。','炼金师':'长休后制作实验药剂。5 级起留意炼金工具对治疗及特定伤害的加值。','装甲师':'选择守护者或潜入者并记录对应武器。5 级获得额外攻击。','暮光领域':'引导神力建立暮光庇护区域，在回合结束时给予临时生命或解除魅惑、恐慌。','和平领域':'建立联结后，每回合一次对适用的攻击、检定或豁免加 1d4。','战争法术':'可用反应提高 AC 或豁免，注意下回合施法限制。','幽域追猎者':'首轮留意额外攻击以及先攻的感知加值。','咒剑':'可诅咒单个敌人，留意魅力武器攻击。','剑咏者':'剑歌中提高移动速度与防御。6 级起可用戏法替代一次攻击。','生命领域':'使用法术位治疗时留意额外回复。','塑能学派':'施法提示根据职业等级关联塑形与强化塑能。'};

const skillNames='运动 体操 巧手 隐匿 奥秘 历史 调查 自然 宗教 驯兽 洞悉 医药 察觉 生存 欺瞒 威吓 表演 游说'.split(' ');
const statFor=[0,1,1,1,3,3,3,3,3,4,4,4,4,4,5,5,5,5];
const modes=['未熟练','半熟练','熟练','专精'];
function skillValue(d,i){
 const v=d.skills[i]||{},auto=jobLevel(d,'吟游诗人')>=2;
 const rank=betterTraining(d,i,v.rank??(originTrained(d,i)?2:auto?1:0)), stat=statFor[i],base=mod(d,stat),pb=Math.floor(prof(d)*[0,.5,1,2][rank]);
 const extra=stoneBonus(d)-checkPenalty(d)+(v.extra||0)+d.custom.filter(p=>enabled(d,p.id)).reduce((n,p)=>n+(p.skills[skillNames[i]]||0),0);
 return {rank,stat,base,pb,extra,total:base+pb+extra}
}
function proficiency(d,i){
 const j=d.careers[i].job,old=d.version==='2014',all='简易与军用武器',medium='轻甲、中甲、盾牌',heavy='轻甲、中甲、重甲、盾牌';
 if(extensionJobs[j])return extensionJobs[j][i?'multi':'training'];
 let arms='简易武器',armor='无甲',tools='',skills='';
 if(['战士','圣武士','游侠','野蛮人','机械师','血猎手'].includes(j))arms=all;
 if(['战士','圣武士'].includes(j))armor=i?medium:heavy;
 if(['牧师','游侠','机械师','奇械师','血猎手'].includes(j))armor=medium;
 if(j==='野蛮人')armor=i?'盾牌':medium;
 if(['吟游诗人','邪术师','游荡者'].includes(j))armor='轻甲';
 if(j==='德鲁伊'){armor=old?medium:'轻甲、盾牌';if(!i)tools='草药工具';if(old)arms='德鲁伊武器'}
 if(old&&['法师','术士'].includes(j))arms='匕首、飞镖、投石索、长棍、轻弩';
 if(j==='游荡者'){tools='盗贼工具';arms=old?'简易武器、手弩、长剑、刺剑、短剑':'简易及灵巧或轻型军用武器'}
 if(j==='吟游诗人'){tools=i?'一种乐器':'三种乐器';if(old)arms='简易武器、手弩、长剑、刺剑、短剑'}
 if(j==='武僧')arms=old?'简易武器、短剑':'简易及轻型军用武器';
 if(j==='奇械师'||j==='机械师')tools=j==='奇械师'?'盗贼工具、修补工具'+(i?'':'、一种工匠工具'):'修补工具';
 if(j==='血猎手'&&!i)tools='炼金工具';
 if(i&&!['战士','圣武士','游侠','野蛮人','机械师','血猎手'].includes(j))arms=j==='武僧'&&old?'简易武器、短剑':old&&['奇械师','邪术师'].includes(j)?'简易武器':'';
 if(!i)skills=(j==='游荡者'?4:['吟游诗人','游侠'].includes(j)?3:2)+' 项技能';
 else if(['吟游诗人','游侠','游荡者'].includes(j))skills='1 项技能';
 return [arms,armor,tools,skills].filter(Boolean).join(' · ')
}
const checkPack=(d,k)=>enabled(d,canon(d,k)?.extra||d.origins?.[k])&&(!info[k]&&k>=1000||!!edition(d).spells[k]);
const itemActive=(d,x)=>x&&x.count&&(!x.requires||x.attuned)&&enabled(d,x.pack)&&(!['装备','武器'].includes(x.type)||x.equipped);
const extraKinds=['特性','种族','物品','其他'];
function sourcesFor(d,k){
 const v=spellDef(d,k),a=[],allow=checkPack(d,k);
 for(const [i,q] of d.careers.entries()){
 const x=project(d,i),b=x.book,ok=jobOn(d,q.job)&&allow,level=v.level<=caps(x).length;
 const learned=b.known.includes(k)||b.prepared.includes(k),ready=v.level?b.prepared.includes(k):learned;
 const ritual=q.job==='法师'&&v.ritual&&learned;
 if(learned)a.push({name:q.job,job:i,ability:profile(x).magic??3,active:ok&&level&&(ready||ritual),ritualOnly:!ready,why:!ok?'暂停':!level?'超出可选环阶':!ready&&!ritual?'未准备':''});
 if(domain(x).includes(k))a.push({name:q.job+' · 常备',job:i,ability:profile(x).magic,active:ok,granted:true});
 }
 for(const [name,key,id] of [['妖精触碰',7,'fey'],['影界触碰',40,'shadow'],['心灵感应',184,'telepathy'],['金属龙之礼',15,'gift']])if(k===key&&d.features.includes(name))a.push({name,ability:d.featAbility??profile(d).magic??3,active:allow&&featOn(d,name),id});
 for(const v of optionalSpells(d))if(v.k===k)a.push({...v,active:v.active&&allow,why:allow&&v.active?'':'暂停'});
 for(const s of innate(d))if(s.k===k)a.push({...s,granted:true,name:'种族 · '+s.name,why:s.active?'':'暂停'});
 for(const x of d.sources)if(x.k===k){
 const item=x.kind==='物品'?d.bag.find(y=>y.uid===x.itemId):null;
 if(x.daily&&(!item||x.daily>item.tier))continue;
 const why=!allow||!enabled(d,x.pack)||item&&!enabled(d,item.pack)?'暂停':x.kind==='物品'&&!item?'已移除':item?.requires&&!item.attuned?'尚未同调':item&&!itemActive(d,item)?'未装备或无库存':'';
 a.push({...x,record:x,item,active:!why,why,name:x.kind+' · '+(item?item.name+' #'+item.uid:x.name||x.kind)});
 }
 return a
}
function entireLibrary(d){
 return unique([...jobsOf(d).flatMap(x=>[...classList(x.third?{...x,job:x.castList||'法师'}:x),...domain(x)]),...d.careers.flatMap((q,i)=>{const b=classBook(d,i);return [...b.known,...b.prepared]}),...innate(d).map(s=>s.k),...optionalSpells(d).map(s=>s.k),...d.sources.map(s=>s.k),...Object.keys(d.book.edits).map(Number),...Object.keys(d.book.tags).map(Number),...[7,40,184,15].filter(k=>sourcesFor(d,k).length)])
}
function assignSpell(d,i,k,status){
 const b=classBook(d,i);b.known=b.known.filter(x=>x!==k);b.prepared=b.prepared.filter(x=>x!==k);
 if(status)b.known.push(k);if(status===2&&spellDef(d,k).level)b.prepared.push(k)
}
function counts(d,i){
 const x=project(d,i),b=x.book,n=targets(x),valid=k=>checkPack(d,k)&&spellDef(d,k).level<=caps(x).length;
 return {...n,learned:b.known.filter(k=>valid(k)&&spellDef(d,k).level).length,ready:b.prepared.filter(k=>valid(k)&&spellDef(d,k).level).length,tricks:b.known.filter(k=>valid(k)&&!spellDef(d,k).level).length,fixed:domain(x).length}
}
function payments(d,k,s){
 if(!s?.active)return [];
 const v=spellDef(d,k),a=[],n=v.level;
 function add(label,left,run,ring=n){a.push({label,left,run,ring})}
 if(s.item)return itemPayments(d,k,s);
 if(s.record&&s.pay!=='法术位'){
 if(s.pay==='不限')add('不消耗',Infinity,()=>{});
 else add('来源次数',s.record.left,()=>s.record.left--);
 if(s.pay!=='次数或法术位')return a
 }
 if(s.bonusWard){const key='feat.usage.奥法护佑者';add('附赠动作 · 抵抗术',Math.max(0,prof(d)-(d.spent[key]||0)),()=>d.spent[key]=(d.spent[key]||0)+1);add('标准动作',Infinity,()=>{});return a}
 if(s.bonusFire){add('附赠动作 · 咒火之焰',Math.max(0,prof(d)-(d.spent.fireSpark||0)),()=>d.spent.fireSpark=(d.spent.fireSpark||0)+1);add('标准动作',Infinity,()=>{});return a}
 if(!n){if(!a.length)add('戏法',Infinity,()=>{});return a}
 if(s.granted&&s.job==null&&!s.innate&&v.ritual&&d.version==='2024')add(s.name==='翠绿闲庭新羽'?'仪式 · 持续 8 小时':'仪式 +10 分钟',Infinity,()=>{});
 if(s.atWill){add('不限次数',Infinity,()=>{});return a}
 if(s.innate){
 const remaining=Math.max(0,(s.uses??1)-(d.spent[s.id]||0));
 add('免费施放'+(s.castLevel?' · '+rings[s.castLevel]:''),remaining,()=>{d.spent[s.id]=(d.spent[s.id]||0)+1},s.castLevel??n);
 if(s.innateOnly)return a
 }else if(s.id)add('免费施放',Number(s.id==='fey'?!d.free:!d.spent[s.id]),()=>{if(s.id==='fey')d.free=true;else d.spent[s.id]=1});
 if(s.job!=null){
 if(s.granted&&pathIs(d,4993)&&v.school==='预言'&&d.careers[s.job].job==='牧师'){const t=resources(d).find(x=>x.id==='divine');if(t)add('思维魔法 · 引导神力',t.left,()=>d.spent.divine=(d.spent.divine||0)+1)}
 const x=project(d,s.job),f=freeCast({...x,features:[]},k);
 if(f?.id&&s.granted)add(f.name,f.left,()=>d.spent[f.id]=(d.spent[f.id]||0)+1);
 if(f?.ritual)add('仪式 +10 分钟',Infinity,()=>{});
 if(s.ritualOnly)return a
 }
 const firstPool=a.length,max=caps(d);d.slots.forEach((left,i)=>{if(i>=n-1&&max[i])add(rings[i+1],left,()=>d.slots[i]--,i+1)});
 const bp=bloodSlot(d);if(bp.ring>=n)add('渎魂契约 · '+rings[bp.ring],Math.max(0,bp.max-(d.spent.bloodSlot||0)),()=>d.spent.bloodSlot=(d.spent.bloodSlot||0)+1,bp.ring);
 const p=pactPool(d);if(p.ring>=n)add('契约 · '+rings[p.ring],d.pactLeft,()=>d.pactLeft--,p.ring);
 for(const o of a.slice(firstPool)){o.slot=true;if(v.school==='预言'&&ownsFeat(d,'预言专家')){const run=o.run;o.run=()=>{run();d.spent.foresight=0}}}
 return a
}
const usable=x=>!!x?.left&&!x.blocked;
function recoverExtra(d,long){
 d.pactLeft=pactPool(d).max;
 if(bloodSlot(d).max)d.spent.bloodSlot=0;
 if(pathIs(d,4997)&&jobLevel(d,'游荡者')>=17)d.spent.doc4997=Math.max(0,(d.spent.doc4997||0)-1);
 for(const x of [...d.bag,...d.sources]){
 if(!enabled(d,x.pack)||x.daily||!['短休','长休'].includes(x.reset)||!long&&x.reset==='长休')continue;
 if(x.uid)x.charges=x.capacity;else if(checkPack(d,x.k))x.left=x.max;
 }
 if(!long)return;
 d.slotSpent={};let recover=d.version==='2014'?Math.max(1,Math.floor(d.level/2)):d.level;
 for(const [size,max] of Object.entries(diceMax(d)).reverse()){const used=Math.min(recover,max-d.dice[size]);d.dice[size]+=used;recover-=used}
}
function combinedGuide(d,k,ring,two,s){
 const v=spellDef(d,k);
 if(v.level<0){
 const w=weapon(d,k),js=jobsOf(d),a=arm(d,k);
 const guides=js.map(x=>armsGuide({...x,ignoreBonus:!itemActive(d,w)},k,two));
 const trained=atlasTrained(d,a,k)||ownsFeat(d,'军用武器训练')||[14,529].includes(k)&&effects(d).some(x=>x.magicKey==='Bracers of Archery')||guides.some((g,i)=>(!d.careers.findIndex(q=>q.job===js[i].job)||proficiency(d,d.careers.findIndex(q=>q.job===js[i].job)).includes('武器'))&&!g.tip.includes('未熟练'))||jobLevel(d,'血猎手')||['奇械师','机械师'].some(j=>jobLevel(d,j)&&(j==='机械师'||a.simple))||d.training.weapons?.split(/[、,，]/).includes(a.name);
 const archery=a.ranged&&ownsFeat(d,'箭术'),bracers=[14,529].includes(k)&&effects(d).some(x=>x.magicKey==='Bracers of Archery');
 const g=armsGuide({...d,job:'战士',weaponStat:bladeAbility(d,a,trained,two),path:false,trained:!!trained,monk:!!jobLevel(d,'武僧')&&!worn(d,'armor')&&!worn(d,'shield'),ignoreBonus:!itemActive(d,w),toHit:archery?2:0,toDamage:bracers?2:0},k,two);
 let links=guides.flatMap(r=>r.links).filter(t=>!t.startsWith('额外攻击'));
 if(archery)links.push('箭术 · 远程武器攻击已计入 +2。');
 if(jobLevel(d,'血猎手')>=2)links.push('猩红仪式 · 已开启时额外 1d'+(jobLevel(d,'血猎手')>=17?10:jobLevel(d,'血猎手')>=11?8:jobLevel(d,'血猎手')>=5?6:4)+'。');
 if(w&&itemActive(d,w)&&damageLinks[w.magicKey])links.push(w.name+' · '+damageLinks[w.magicKey]);
 if(bracers)links.push('射手护腕 · 弓类伤害已计入 +2。');
 const times=Math.max(expandedAttacks(d),1,...js.map(x=>x.job==='战士'?attackCount(x):x.level>=5&&(['野蛮人','游侠','圣武士','武僧','机械师','血猎手'].includes(x.job)||['战斗铁匠','装甲师','剑舞学院','勇气学院','剑咏者'].includes(x.alternate)&&x.level>=((x.job==='奇械师')?5:6))?2:1));
 if(times>1)links.unshift('额外攻击 · 每次攻击动作最多攻击 '+times+' 次。');
 for(const [feat,re] of [['穿刺者',/穿刺/],['粉碎者',/钝击/],['挥砍者',/挥砍/]])if(d.features.includes(feat)&&featOn(d,feat)&&re.test(a.type))links.push(feat+' · '+feats[feat]);
 if(ownsFeat(d,'巨武器大师')&&[506,507,509,510,513,524,521,14].includes(k))links.push(d.version==='2014'?'巨武器大师 · 适用近战攻击可选 −5 换伤害 +10。':'巨武器大师 · 自己回合的攻击动作以重型武器命中，可追加 '+prof(d)+' 伤害。');
 if(ownsFeat(d,'神射手')&&a.ranged)links.push(d.version==='2014'?'神射手 · 可以攻击 −5 换伤害 +10。':'神射手 · 忽略部分掩护，远射程和近敌不造成劣势。');
 if(ownsFeat(d,'对决')&&!two&&!a.ranged)links.push('对决 · 单手持握这一武器且没有其他武器时，伤害 +2。');
 g.links=unique([...links,...weaponEffects(d,w,a,trained,two)]);return attackStates(d,g)
 }
 s??=sourcesFor(d,k).find(x=>x.active)||{job:0};
 const x=project(d,s.job??0);
 if(s.job==null)Object.assign(x,{pathDoc:null,specialSlots:null,job:'法师',path:false,alternate:'',third:false,ability:s.ability,fixed:s.dc,spellBonus:s.item?0:d.spellBonus});
 if(!s.item&&!s.dc)x.spellBonus=(x.spellBonus||0)+equipmentBonus(d,'spellAttack');
 const g=guide(x,k,ring,two);
 g.links.push(...spellEffects(d,v,ring,s));
 const rolls=g.rows.map(r=>r[1]).join(' ');
 if(/光耀/.test(rolls)&&ownsFeat(d,'咒火专家'))g.links.push('焦灼咒火 · 本次光耀伤害无视光耀抗性。');
 if(/光耀/.test(rolls)&&ownsFeat(d,'熠熠生辉之恩惠')&&!d.spent['feat.usage.熠熠生辉之恩惠'])g.links.push('磊落光明 · 可花一次，将一次光耀伤害按最大值计算。');
 if(/毒素/.test(rolls)&&ownsFeat(d,'毒手殁心之恩惠'))g.links.push('完美毒师 · 每回合一次可取毒素伤害骰的最大值。');
 if(/闪电|雷鸣/.test(rolls)&&ownsFeat(d,'暴风骤岚之恩惠'))g.links.push('风暴之力 · 目标的豁免具有劣势。');
 if(d.features.includes('精灵之准')&&featOn(d,'精灵之准')&&v.mode==='法术攻击'&&[1,3,4,5].includes(s.ability))g.links.push('精灵之准 · 优势攻击可重投一枚 d20。');
 if(s.item||s.record||s.id)g.tip=g.tip.replace(/确认施放后扣除所选环阶的法术位。/g,'');
 return attackStates(d,g)
}

function validPack(p){
 return p&&p.format==='xinglv-rules-1'&&typeof p.name==='string'&&p.name.trim()&&p.name.length<=24&&Array.isArray(p.spells)&&p.spells.length<=500&&Array.isArray(p.features)&&p.features.every(x=>typeof x.name==='string'&&typeof x.text==='string')&&p.skills&&Object.entries(p.skills).every(([k,v])=>skillNames.includes(k)&&Number.isInteger(v)&&Math.abs(v)<=30)
}
function validModern(d){
 const int=(x,m=999)=>Number.isInteger(x)&&x>=0&&x<=m;
 const id=k=>int(k,Number.MAX_SAFE_INTEGER)&&(!!info[k]||k>=1000&&!!d.book.edits[k]);
 const list=a=>Array.isArray(a)&&a.every(id)&&unique(a).length===a.length;
 const text=s=>typeof s==='string'&&s.length<=200;
 return Array.isArray(d.careers)&&d.careers[0].job===d.job&&unique(d.careers.map(x=>x.job)).length===d.careers.length&&d.order.length===d.level&&d.careers.every((q,i)=>Object.hasOwn(profiles,q.job)&&text(q.path)&&int(q.level,20)&&q.level>0&&d.order.filter(j=>j===q.job).length===q.level&&(!i||list(q.known)&&list(q.prepared)))&&d.careers.reduce((n,x)=>n+x.level,0)===d.level&&
 Array.isArray(d.custom)&&d.custom.every((p,i)=>validPack(p)&&p.id==='local'+(i+1))&&Array.isArray(d.disabled)&&d.disabled.every(text)&&Object.keys(d.dice).every(k=>Object.hasOwn(diceMax(d),k))&&int(d.pactLeft,pactPool(d).max)&&Object.values(d.dice).reduce((s,v)=>s+v,0)===d.hd&&Object.entries(diceMax(d)).every(([s,n])=>int(d.dice[s],n))&&
 Object.values(d.skills).every(v=>(v.rank==null||int(v.rank,3))&&Number.isInteger(v.extra)&&Math.abs(v.extra)<=30)&&(!d.training.saves||Array.isArray(d.training.saves)&&d.training.saves.every(v=>int(v,5)))&&(!d.training.weapons||text(d.training.weapons))&&
 Array.isArray(d.sources)&&d.sources.every(s=>id(s.k)&&extraKinds.includes(s.kind)&&int(s.dc,50)&&text(s.name)&&int(s.ability,5)&&int(s.max)&&int(s.left,s.max)&&int(s.cost)&&(s.kind!=='物品'||(s.cost>0||s.pay==='不限')&&int(s.itemId,1e9)))&&
 validAtlas(d)&&validField(d)&&int(d.serial,1e9)&&unique(d.bag.map(x=>x.uid)).length===d.bag.length&&d.bag.every(x=>int(x.uid,d.serial)&&int(x.charges??0,x.capacity||0)&&int(x.capacity??0))
}

const ruleSpells={
 tce:[['心灵之楔',0,'附魔','智力','1d6 心灵','失败时下次豁免减 1d4。','法师 术士 邪术师'],['塔莎的酸蚀喷涌',1,'塑能','敏捷','2d4 强酸','线形喷射。失败后持续受伤，可花动作清理。','法师 术士 奇械师'],['塔莎的心灵鞭笞',2,'附魔','智力','3d6 心灵','豁免成功伤害减半，失败者行动受限。','法师 术士'],['剑刃爆发',0,'咒法','敏捷','1d6 力场','对身边近距离生物造成伤害。','法师 术士 邪术师 吟游诗人 奇械师']],
 xge:[['吸收元素',1,'防护','效果','1d6 对应元素','反应获得对应元素抗性，下一回合首次近战命中附伤。','法师 术士 德鲁伊 游侠 奇械师'],['阴影之刃',2,'幻术','效果','2d8 心灵','专注。召唤一柄可投掷的灵巧武器。','法师 术士 邪术师'],['亡者丧钟',0,'死灵','感知','1d8 或 1d12 黯蚀','目标损失生命时改用 d12。','牧师 邪术师 法师'],['混乱箭',1,'塑能','法术攻击','2d8 + 1d6','根据 d8 确定伤害种类，同点可跳向新目标。','术士'],['雷霆步',3,'咒法','体质','3d10 雷鸣','传送并在原地爆发雷鸣，豁免成功减半。','法师 术士 邪术师'],['光耀病态',4,'塑能','体质','4d10 光耀','维持区域，失败者可能累积力竭。','法师 术士 邪术师']],
 ftd:[['劳洛希姆的灵能长枪',4,'附魔','智力','7d6 心灵','失败者短暂失能，成功伤害减半。','法师 术士 邪术师 吟游诗人'],['菲兹班的白金盾',6,'防护','效果','半身掩护','专注。保护目标免受元素伤害。','法师 术士'],['莱姆的冰缚',2,'塑能','体质','3d6 冷冻','失败者速度短暂降为零。','法师 术士']],
 scag:[['轰雷剑',0,'塑能','效果','武器命中，移动触发 1d8 雷鸣','先按武器掷攻击，命中后留意目标自愿移动。','法师 术士 邪术师 奇械师'],['翠炎剑',0,'塑能','效果','近战武器攻击','命中后火焰可跳至另一名近邻。','法师 术士 邪术师 奇械师']]
};

for(const [id,list] of Object.entries(ruleSpells)){
 const offset=700+modulesBase.findIndex(x=>x[0]===id)*10;
 list.forEach(([name,level,school,mode,formula,description,jobs],i)=>{
 const k=offset+i,use=school==='防护'?'防护':'攻击';
 info[k]=[school,use];catalog[k]=[name,level,use,'按原规则'];
 for(const e of [data[2014],data[2024]])e.spells[k]={name,level,school,mode,formula,description,use,range:'按原规则',pic:64+(k-700)%36,time:name==='吸收元素'?'反应':['阴影之刃','菲兹班的白金盾'].includes(name)?'附赠动作':'动作',classes:jobs.split(' '),extra:id,focus:['阴影之刃','塔莎的酸蚀喷涌','光耀病态','菲兹班的白金盾'].includes(name)}
 })
}
