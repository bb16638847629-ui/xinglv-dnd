'use strict';
const data=require('./data.json');
const edition=d=>data[d.version];
const progression=d=>d.specialSlots|| (d.third?thirdTable(d):edition(d).levels[d.job][d.level-1]);
const fullList=d=>['奇械师','牧师','德鲁伊','圣武士'].includes(d.job);
const byKnown=d=>d.knownSlots||d.version==='2014'&&(d.third||['游侠','术士','吟游诗人','邪术师'].includes(d.job));
const newJobs=[
 ['野蛮人','狂战士',12,[17,14,16,8,10,10],null,[0,2],15,507],
 ['吟游诗人','逸闻学院',8,[8,16,14,10,12,17],5,[1,5],14,2],
 ['德鲁伊','大地结社',8,[10,14,14,12,17,8],4,[3,4],14,12],
 ['武僧','散打宗',8,[10,17,14,8,16,10],null,[0,1],16,12],
 ['圣武士','奉献之誓',10,[17,10,14,8,12,16],5,[4,5],18,13],
 ['游侠','猎人',10,[12,17,14,10,16,8],4,[0,1],15,14],
 ['游荡者','盗贼',8,[8,17,14,14,12,10],null,[1,3],14,527],
 ['术士','龙族血脉',6,[8,14,16,12,10,17],5,[2,5],12,2],
 ['邪术师','邪魔宗主',8,[8,14,16,12,10,17],5,[4,5],13,2]
];
const pact=d=>d.job==='邪术师';
const arm=(d,k)=>edition(d).arms[k]||data[2024].arms[k];
const canon=(d,k)=>edition(d).spells[k]||data[2024].spells[k]||data[2014].spells[k];
const allSpells=d=>Object.keys(edition(d).spells).map(Number);
const relevant=(d,k)=>edition(d).spells[k]?.classes.includes(d.castList||d.job)||!!d.pathDoc?.expanded&&expandedSpells(d).includes(k);
const cacheLists={};
function classList(d){
 const key=d.job+d.version;
 if(!cacheLists[key]){
 const order=({'法师':[0,6,1,3,19,5,7,4],'牧师':[16,15,17,18,35,60,61,62,63],'邪术师':[202,267],'吟游诗人':[424,63,190,32],'德鲁伊':[344,60,15,207],'游侠':[272,15],'术士':[0,6,387,1,3,5,4],'圣武士':[48,15,193]})[d.job]||[];
 cacheLists[key]=unique([...order,...allSpells(d)]).filter(k=>edition(d).spells[k]?.classes.includes(d.job));
 }
 return d.pathDoc?.expanded?unique([...cacheLists[key],...expandedSpells(d)]):cacheLists[key]
}
function jobResources(d,add){
 const n=d.level,modern=d.version==='2024',cha=Math.max(1,mod(d,5));
 switch(d.job){
 case '野蛮人':add('rage','狂暴',!modern&&n===20?Infinity:2+[3,6,12,17].filter(x=>n>=x).length,modern?'短休 1 次':'长休','附赠动作开启。钝击、穿刺和挥砍伤害减半。力量攻击伤害加 '+(n>=16?4:n>=9?3:2)+'，狂暴中无法施法或专注。');break;
 case '吟游诗人':add('inspire','诗人激励',cha,n>=5?'短休':'长休','附赠动作给予另一名生物 1d'+(6+2*[5,10,15].filter(x=>n>=x).length)+'，可加到一次 d20 检定上。持续 '+(modern?'1 小时。':'10 分钟。'));break;
 case '德鲁伊':if(n>=2)add('shape','荒野形态',modern?2+Number(n>=6)+Number(n>=17):n===20?Infinity:2,modern?'短休 1 次':'短休','变为一只已知野兽，至多 '+Math.floor(n/2)+' 小时。'+(modern?'获得等同德鲁伊等级的临时生命。':'使用野兽形态的生命值。'));break;
 case '武僧':if(n>=2)add('ki',modern?'专注点':'气',n,'短休','连击、疾风步等共用。若需目标豁免，难度 DC '+(8+prof(d)+mod(d,4))+'。');break;
 case '圣武士':add('hands','圣疗池',5*n,'长休','触及目标，从池中使用任意点数恢复等量生命。');if(n>=3&&(modern||hasPath(d)))add('oath','引导神力',modern?2+Number(n>=11):1,modern?'短休 1 次':'短休','各引导神力选项共用次数。');break;
 case '游侠':if(modern)add('mark','宿敌',2+[5,9,13,17].filter(x=>n>=x).length,'长休','免费施放猎人印记，需专注。');break;
 case '术士':if(modern)add('innate','天生术法',2,'长休','附赠动作开启 1 分钟。术士法术攻击具有优势，豁免 DC 加 1。');if(n>=2)add('sorcery','术法点',n,'长休','超魔与弹性施法共用。可将法术位转换为等于环阶的术法点。');break;
 case '邪术师':if(modern&&n>=2)add('cunning','秘法妙计',1,'长休','花费 1 分钟，恢复至多一半契约法术位，向上取整。');for(let i=6;i<=9&&n>=i*2-1;i++)add('arcanum'+i,'玄奥秘法 · '+rings[i],1,'长休','免费施放一次选定的'+rings[i]+'法术。具体选择可记在特性笔记。');break;
 }
}
function jobFeatures(d,add){
 const n=d.level,modern=d.version==='2024';
 if(['野蛮人','武僧','游侠','圣武士'].includes(d.job)&&n>=5)add('额外攻击','使用攻击动作可攻击两次，分别掷骰。','swords');
 if(d.job==='游荡者'){add('偷袭','每回合一次。用灵巧或远程武器命中且满足优势或近身盟友等条件时，额外造成 '+Math.ceil(n/2)+'d6 伤害。');if(n>=2)add('灵巧动作','附赠动作可选择疾走、撤离或躲藏。')}
 if(d.job==='武僧')add('武艺','未穿甲、未持盾且使用徒手或武僧武器时，可用敏捷代替力量，武艺骰为 1d'+((modern?6:4)+2*[5,11,17].filter(x=>n>=x).length)+'。');
 if(d.job==='圣武士'&&modern&&n>=5)add('忠实坐骑','每次长休后可免费施放一次寻获坐骑。在法术书中选择特性施放。');
 if(d.job==='游侠')add('追猎','以敏捷进行远程攻击。猎人印记需专注，命中已标记目标时留意额外伤害。');
 if(pact(d))add('契约魔法','所有契约法术位均为'+rings[caps(d).length]+'，短休或长休后全部恢复。玄奥秘法另计。');
 if(d.job==='圣武士'&&n>=6)add('守护灵光','意识清醒时，自己和 '+(n>=18?30:10)+' 尺内的盟友进行豁免时加 '+Math.max(1,mod(d,5))+'。');
 if(d.job==='术士'&&n>=(modern?2:3))add('超魔','用术法点改变施法方式。已选超魔及消耗可记在特性笔记。');
}
function armsGuide(c,k,two){
 const a=arm(c,k),w=weapon(c,k),bonus=(c.ignoreBonus?0:w?.bonus)||0,monk=(c.monk||c.job==='武僧')&&(a.simple&&!a.ranged||k===530);
 const stat=c.weaponStat??((a.finesse||monk)?Number(c.stats[1]>=c.stats[0]):a.ranged?1:0);
 const trained=c.trained??(['战士','圣武士','游侠','野蛮人'].includes(c.job)||k===2||k===12||monk||
 (a.simple&&(!['法师','术士','德鲁伊'].includes(c.job)||c.version==='2024'))||
 (c.job==='游荡者'&&(a.finesse||[13,511,530].includes(k)&&!(k===13&&c.version==='2024')))||
 (c.version==='2014'&&(['吟游诗人'].includes(c.job)&&[511,13,527,530].includes(k)||['术士','法师'].includes(c.job)&&[504,516,532].includes(k)||c.job==='德鲁伊'&&[502,504,514,520,528,531,532,533].includes(k))));
 const dmg=mod(c,stat)+bonus,plus=x=>x?' '+signed(x).replace(/^(.)/,'$1 '):'';
 const r={name:w?.name||a.name,base:-1,kind:a.ranged?'远程武器':'近战武器',time:'动作',range:a.range,pic:a.pic,links:[],description:'',rows:[['攻击检定','1d20'+plus(dmg+(c.toHit||0)+(trained?prof(c):0))],['命中伤害',(two&&a.two||a.dice)+plus(dmg+(c.toDamage||0))+' '+a.type]],tip:abilities[stat]+' '+signed(mod(c,stat))+(trained?'，熟练 '+signed(prof(c)):'，按未熟练计算')+(bonus?'，武器 '+signed(bonus):'')+'。达到目标 AC 即命中。'};
 if(c.level>=5&&['战士','野蛮人','游侠','圣武士','武僧'].includes(c.job))r.links.push('额外攻击 · 一次攻击动作可攻击 '+(c.job==='战士'?attackCount(c):2)+' 次。');
 if(champion(c))r.links.push('精通重击 · d20 掷出 '+(c.level>=15?'18–20':'19–20')+' 即重击，伤害骰数量翻倍。');
 if(c.job==='游荡者'&&(a.finesse||a.ranged))r.links.push('偷袭 · 满足条件时每回合一次，额外 '+Math.ceil(c.level/2)+'d6。');
 if(c.job==='野蛮人'&&!stat&&(!a.ranged||c.version==='2024'))r.links.push('狂暴期间 · 额外伤害 +'+(c.level>=16?4:c.level>=9?3:2)+'。');
 if(c.job==='游侠'&&caps(c).length&&c.focusId!==272)r.links.push('命中猎人印记目标 · 额外 '+(c.version==='2024'&&c.level===20?'1d10':'1d6')+'。');
 if(c.job==='圣武士'&&!a.ranged&&c.level>=2)r.links.push('至圣斩 · 可消耗一环位附加 2d8 光耀，升环另计。');
 if(c.job==='圣武士'&&!a.ranged&&c.level>=11)r.links.push('命中时额外造成 1d8 光耀伤害。');
 bless(c,r);return r;
}
const clone=o=>JSON.parse(JSON.stringify(o));
const abilities=['力量','敏捷','体质','智力','感知','魅力'];
const rings=['戏法','一环','二环','三环','四环','五环','六环','七环','八环','九环'];
const profiles={
  '法师':{die:6,stats:[8,14,14,18,12,10],magic:3,saves:[3,4],ac:12,spells:[0,6,1,3,19,5,7,4],weapon:2},
  '牧师':{die:8,stats:[14,12,14,10,18,8],magic:4,saves:[4,5],ac:16,spells:[16,15,17,18],weapon:12},
  '战士':{die:10,stats:[18,14,16,10,12,8],magic:null,saves:[0,2],ac:16,spells:[],weapon:13}
};
for(const [job,path,die,stats,magic,saves,ac,weapon] of newJobs)profiles[job]={die,stats,magic,saves,ac,weapon,spells:[]};
const feats={
  '妖精触碰':'塔莎的万事坩埚 · 迷踪步每长休可免费施放一次。另一道自选法术和属性加值请自行记录。',
  '警觉':'玩家手册 · 2014 版先攻加 5，2024 版先攻加熟练加值。',
  '法术狙击手':'法术攻击忽略半身和四分之三掩护。2014 版攻击法术射程翻倍，2024 版可增加 60 尺，邻敌也不会因此产生劣势。属性提升或额外戏法另记。',
  '元素导师（火焰）':'火焰法术无视火焰抗性，伤害骰上的 1 可视为 2。无法无视免疫。',
  '自定义特性':'由你和 DM 约定效果。'
};
const catalog={
  0:['火焰箭',0,'远程法术','120 尺'],1:['魔法飞弹',1,'自动命中','120 尺'],
  2:['匕首',-1,'近战 / 投掷','5 尺或 20/60 尺'],3:['护盾术',1,'反应','自身'],
  4:['火球术',3,'敏捷豁免','150 尺'],5:['灼热射线',2,'远程法术','120 尺'],
  6:['冷冻射线',0,'远程法术','60 尺'],7:['迷踪步',2,'附赠动作','自身'],
  12:['长棍',-1,'近战武器','5 尺'],13:['长剑',-1,'近战武器','5 尺'],14:['长弓',-1,'远程武器','150/600 尺'],
  19:['法师护甲',1,'防护','触及'],15:['治疗伤势',1,'治疗','触及'],16:['圣火术',0,'敏捷豁免','60 尺'],
  17:['曳光弹',1,'远程法术','120 尺'],18:['援助术',2,'生命上限提升','30 尺']
};
for(const [k,a] of Object.entries(data[2024].arms))catalog[k]=[a.name,-1,a.ranged?'远程武器':'近战武器',a.range];
const signed=n=>n<0?'−'+(-n):'+'+n;
const mod=(c,i)=>Math.floor((c.stats[i]-10)/2);
const prof=c=>2+Math.floor(((c.total||c.level)-1)/4);
const profile=c=>c.specialSlots?{...profiles[c.job],magic:c.specialAbility}:c.third?{...profiles[c.job],magic:3}:profiles[c.job];
const caps=c=>c.careers?slotLimit(c):progression(c).slots;
const castMod=c=>mod(c,c.ability??profile(c).magic??3);
const atk=c=>c.fixed?c.fixed-8:castMod(c)+prof(c)+(c.dcBonus||0);
const ac=c=>c.careers?defense(c).total:c.conditions.includes('法师护甲')?13+mod(c,1):c.ac;
const init=c=>mod(c,1)-(c.careers?checkPenalty(c):0)+(c.careers?stoneBonus(c)+(jobLevel(c,'铳士')?prof(c):0)+(activeCareer(c,'游侠')==='幽域追猎者'?mod(c,4):0)+(activeCareer(c,'游荡者')==='剑客'?mod(c,5):0):0)+((c.careers?ownsFeat(c,'警觉'):c.features.includes('警觉'))?(c.version==='2014'?5:prof(c)):c.careers&&raceOK(c)&&c.race==='兔人'?prof(c):0);
const clamp=(x,a,b)=>Math.min(b,Math.max(x,a));
function character(name='艾琳·星落',job='法师',level=5){
 const p=profiles[job],stats=[...p.stats];
 const max=p.die+Math.floor((stats[2]-10)/2)*level+(level-1)*(1+p.die/2);
 const bag=[{name:catalog[p.weapon][0],pic:p.weapon,type:'武器',count:1,equipped:true,note:'',bonus:0},
 {name:'治疗药水',pic:8,count:2,type:'消耗品',note:'饮用后恢复 2d4 + 2 点生命值。'}];
 if(job==='法师')bag.push({name:'法术书',type:'物品',count:1,pic:9,note:'皮革装帧，书页上写满了奥术笔记。'});
 bag.push({name:'旅行斗篷',type:'装备',count:1,pic:10,equipped:true,note:'深绿色的兜帽斗篷。'});
 const c={name,job,level,version:'2024',race:({'法师':'高等精灵','牧师':'人类','战士':'矮人'})[job]||"人类",path:true,spent:{},spellBonus:0,hp:max,max,temp:0,stats,ac:p.ac,speed:30,hd:level,features:[],notes:'',conditions:[],bag,logs:[],free:false};
 c.slots=[...caps(c)];initBook(c);c.fav=job==='法师'?[0,1,p.weapon]:[...spells(c).slice(0,2),p.weapon];return c;
}
function sample(){
 const c=character();Object.assign(c,{features:['法术狙击手'],hp:24,max:32,slots:[3,2,1],hd:3,conditions:['法师护甲'],fav:[0,5,2,4,1,3]});return c;
}
const available=c=>[...new Set([...spells(c),...c.bag.filter(i=>i.type==='武器'&&i.equipped&&i.count).map(i=>i.pic)])];
const weapon=(c,k)=>c.bag.find(i=>i.pic===k&&i.equipped&&i.count&&i.type==='武器');
function baseGuide(c,k,ring=catalog[k][1],two=false){
 const [name,base,kind,range]=catalog[k],power=1+[5,11,17].filter(n=>(c.total||c.level)>=n).length;
 const r={name,kind,range,time:k===7?'附赠动作':k===3?'反应':'动作',base,ring,rows:[],tip:'',links:[],description:descriptions[k]||''};
 const row=(label,value)=>r.rows.push([label,value]);
 const add=n=>n?' '+(n<0?'−':'+')+' '+Math.abs(n):'';
 if(base<0)return armsGuide(c,k,two);
 if([0,5,6,17].includes(k)){
   row(k===5?'每道攻击':'攻击检定','1d20'+add(atk(c)+(c.spellBonus||0)));
   r.source=abilities[profile(c).magic]+' '+signed(castMod(c))+'　熟练 '+signed(prof(c))+(c.spellBonus?'　额外 '+signed(c.spellBonus):'');
   if(c.spellBonus)r.links.push('自定义法术攻击加值 '+signed(c.spellBonus)+'，已计入攻击检定。');
   if(c.features.includes('法术狙击手')){
    r.range=(parseInt(range)*(c.version==='2014'?2:1)+(c.version==='2014'?0:60))+' 尺';
    r.links.push('法术狙击手 · '+range+' → '+r.range+'，忽略半身和四分之三掩护。'+(c.version==='2024'?'邻敌不因此产生劣势。':''));
   }
   bless(c,r);
   row(k===5?'每道命中':'命中伤害',({0:power+'d10 火焰',5:'2d6 火焰',6:power+'d8 冷冻',17:(ring+3)+'d6 光耀'})[k]);
   r.tip=({0:'攻击总值达到目标 AC 即命中。',5:'共 '+(ring+1)+' 道射线，可分配给不同目标。每道单独投攻击骰，命中后分别投伤害骰。',6:'命中后，目标速度降低 10 尺，持续到你下回合开始。',17:'命中后，在你下回合结束前，对该目标的下一次攻击检定具有优势。'})[k];
 }else if(k===4||k===16){
   row('目标掷骰','敏捷豁免 DC '+(8+atk(c)));
   row('豁免失败',k===4?(ring+5)+'d6 火焰':power+'d8 光耀');row('豁免成功',k===4?'伤害减半':'无伤害');
   r.tip=k===4?'你投一次伤害骰。半径 20 尺球形范围内的每个生物分别进行豁免。':'目标无法从掩护中获得此次豁免的加值。';
 }else if(k===1){
   row('自动命中',(ring+2)+' 枚飞弹');row('每枚伤害','1d4 + 1 力场');r.tip='无需投攻击骰。可分配给一个或多个目标，同时命中。';
 }else if(k===3){
   row('临时防护','AC + 5');r.tip='被攻击命中或成为魔法飞弹目标时施放。包括触发攻击在内，持续到你下回合开始，期间免疫魔法飞弹的伤害。';
 }else if(k===7){
   row('传送','至多 30 尺');r.tip='无需掷骰。移动到视野内一个未被占据的位置。';
 }else if(k===19){
   row('护甲等级','13 + 敏捷调整值');r.tip='持续 8 小时。目标穿上护甲则失效。';
 }else if(k===15){
   const extra=life(c)?2+ring:0;
   if(extra)r.links.push('生命门徒 · 额外治疗 '+extra+' 点（2 + 法术环阶），已计入。');
   const dice=ring*(c.version==='2024'?2:1),supreme=life(c)&&c.level>=17;
   if(supreme)r.links.push('至高治疗 · 治疗骰直接取最大值。');
   row('恢复生命',supreme?(dice*8+castMod(c)+extra)+' 点':dice+'d8'+add(castMod(c)+extra));r.tip=(supreme?'直接记录治疗量。':'投出治疗量，交给接受治疗的目标记录。')+(c.version==='2014'?'对构装体及亡灵无效。':'');
 }else if(k===18){
   row('生命与上限','+'+(ring-1)*5);r.tip='至多 3 个目标，持续 8 小时。由各目标记录变化。';
 }
 if(hasPath(c)&&c.job==='法师'){
   if([0,6].includes(k)&&c.level>=3&&c.version==='2024'){
    row('未命中','一半伤害');r.links.push('强效戏法 · 未命中仍造成一半伤害，向下取整，附带效果不生效。');
   }
   if(k===4&&c.level>=(c.version==='2024'?6:2))r.links.push('法术塑形 · 至多选择 '+(ring+1)+' 名可见生物，使其自动通过本次豁免并免伤。');
   if([0,1,4,5,6].includes(k)&&c.level>=10){
    if(k===5||k===1)r.links.push('强化塑能 · 任选一次伤害掷骰加智力调整值 '+signed(mod(c,3))+'，不重复叠加。');
    else{const a=r.rows[1];a[1]=a[1].replace(/^(\d+d\d+)/,'$1'+add(mod(c,3)));r.links.push('强化塑能 · 智力调整值 '+signed(mod(c,3))+' 已计入伤害。')}
   }
 }
 if([0,4,5].includes(k)&&c.features.includes('元素导师（火焰）'))r.links.push('元素导师 · 火焰伤害骰上的 1 可视为 2，无视火焰抗性。');
 if(k===7&&c.features.includes('妖精触碰'))r.links.push('妖精触碰 · 每次长休可免费施放一次。');
 if(k===15&&life(c)&&c.level>=6)r.links.push('神佑医者 · 若治疗他人，自身另恢复 '+(2+ring)+' 点生命。');
 return r;
}
function damage(c,n){const used=Math.min(c.temp,n);c.temp-=used;c.hp=Math.max(0,c.hp-n+used)}
function longRest(c){
 const keepFree=c.careers&&!featOn(c,'妖精触碰')&&c.free;
 const hold=c.careers?Object.fromEntries(Object.entries(c.spent).filter(([k])=>k==='shadow'&&!featOn(c,'影界触碰')||k==='telepathy'&&!featOn(c,'心灵感应')||k==='meta'&&!enabled(c,'tce')||k==='blood'&&!jobOn(c,'血猎手')||k==='psi'&&!jobOn(c,'灵能使')||k.startsWith('innate')&&!raceOK(c)||!enabled(c,'ftd')&&k==='gift'||!enabled(c,'xge')&&k==='curse'||!enabled(c,'bf')&&k==='augment'||!jobOn(c,'奇械师')&&k==='genius'||!subPaths(c,'法师').includes('剑咏者')&&k==='song')):{};
 if(c.careers){Object.assign(hold,restHold(c));recoverExtra(c,true)}
 c.hp=c.max;if(c.careers)afterRest(c);c.temp=0;c.slots=[...caps(c)];c.free=!!keepFree;c.spent=hold;c.focusName="";delete c.focusId;delete c.focusSteady;
 c.hd=Math.min(c.level,c.hd+(c.version==='2014'?Math.max(1,Math.floor(c.level/2)):c.level));
 c.conditions=c.conditions.filter(x=>!['法师护甲','护盾术','虔诚护盾','加速术','剑歌','专注','祝福术'].includes(x));
}
const descriptions={
 0:'向一个生物或物件射出火焰。未被穿戴或携带的易燃物命中后会起火。',
 1:'唤出数枚追踪目标的力场飞弹，分别指向视野内的生物。',
 3:'升起一道瞬间屏障，挡开来袭的攻击或魔法飞弹。',
 4:'指定射程内一点，引爆半径 20 尺的火焰。范围内的友军也可能受伤。',
 5:'同时射出数道灼热的火线。每道射线都可以指定自己的目标。',
 6:'以冰蓝光束击打一个生物。命中后，寒意会减缓它的脚步。',
 7:'银雾包围自身，瞬间移动到视野内的空位。传送不消耗移动速度。',
 15:'触碰一个生物，用魔力为它恢复生命，最多恢复到其生命上限。',
 16:'神圣火焰落向一个可见的生物。由目标做敏捷豁免，你投伤害骰。',
 17:'以光芒标记一个生物。命中时造成光耀伤害，并为后续攻击创造优势。',
 18:'增强至多三个生物的生命力，同时提高当前生命值和生命上限，持续 8 小时。',
 19:'触碰一名自愿且未穿甲的生物，赋予持续 8 小时的魔法护甲。'
};
const pathsByClass={'法师':'塑能学派','牧师':'生命领域','战士':'勇士'};
for(const [job,path] of newJobs)pathsByClass[job]=path;
const pathLevel=d=>d.job==='督军'?1:d.version==='2024'?3:({'法师':2,'牧师':1,'德鲁伊':2,'术士':1,'邪术师':1})[d.job]||3;
const hasPath=d=>d.path&&!d.alternate&&d.level>=pathLevel(d);
const life=d=>d.job==='牧师'&&hasPath(d);
const champion=d=>d.job==='战士'&&hasPath(d);
const attackCount=d=>1+[5,11,20].filter(l=>d.level>=l).length;
function bless(d,r){
 if(d.conditions.includes('专注')){
  if(d.focusId===267)r.links.push('脆弱诅咒 · 每次攻击命中被诅咒目标，额外 1d6 黯蚀。');
  if(d.focusId===272&&(r.base<0||d.version==='2024'))r.links.push('猎人印记 · 命中被标记目标时，额外 '+(d.level===20&&d.job==='游侠'&&d.version==='2024'?'1d10':'1d6')+(d.version==='2024'?' 力场。':' 伤害。'));
 }
 if(d.conditions.includes('祝福术')){r.rows[0][1]+=' + 1d4';r.links.push('祝福术 · 每次攻击检定额外投 1d4，已列入公式。')}
}
function resources(d){
 if(d.careers)return careerResources(d);
 const n=d.level,newer=d.version==='2024';
 const rows=[];
 const add=(id,name,max,recharge,text)=>rows.push({id,name,max,recharge,text,left:Math.max(0,max-(d.spent?.[id]||0))});
 if(d.job==='法师')add('arcane','奥术回想',1,'长休','一次短休结束时，恢复总环阶不超过 '+Math.ceil(n/2)+' 的法术位，单个不得超过五环。');
 if(d.job==='战士'){
  add('wind','回气',newer?2+Number(n>=4)+Number(n>=10):1,newer?'短休 1 次':'短休','附赠动作，恢复 1d10 + '+n+' 点生命，不超过生命上限。');
  if(n>=2)add('surge','动作如潮',n>=17?2:1,'短休','在自己回合内额外执行一次动作。每回合限一次。'+(newer?'不能用于魔法动作。':''));
 }
 if(d.job==='牧师'&&n>=2){
  const max=newer?2+Number(n>=6)+Number(n>=18):1+Number(n>=6)+Number(n>=18);
  add('divine','引导神力',max,newer?'短休 1 次':'短休','各个引导神力选项共用次数。'+(newer?'神圣火花可治疗或造成光耀 / 黯蚀伤害，投 '+(1+[7,13,18].filter(x=>n>=x).length)+'d8 '+signed(mod(d,4))+'；攻击时目标做体质豁免，成功减半。':'可用于驱散亡灵，目标做感知豁免。'));
 }
 jobResources(d,add);return rows;
}
function features(d){
 if(d.careers)return careerFeatures(d);
 const list=[],n=d.level,modern=d.version==='2024';
 const add=(title,text,icon='sparkles')=>list.push({title,text,icon});
 if(profile(d).magic!==null)add('施法','以'+abilities[profile(d).magic]+'施法。攻击检定为 1d20 '+signed(atk(d)+(d.spellBonus||0))+'，目标豁免 DC '+(8+atk(d))+'。熟练加值已计入。','book-open');
 if(d.job==='法师'&&hasPath(d)){
  if(n>=(modern?3:6))add('强效戏法',modern?'戏法攻击未命中，或目标豁免成功时，仍造成一半伤害，不产生附带效果。':'目标对伤害戏法豁免成功时仍受一半伤害，不适用于攻击未命中。');
  if(n>=(modern?6:2))add('法术塑形','施放塑能法术时，可保护至多 1 + 法术环阶名可见生物。被选中者自动通过豁免，成功原本承受半伤时改为免伤。','shield');
  if(n>=10)add('强化塑能','一次法师塑能法术中，选择一次伤害掷骰，加上智力调整值 '+signed(mod(d,3))+'。','flame');
 }
 if(life(d)){
  add('生命门徒','使用法术位治疗时，施法当回合额外恢复 2 + 环阶点生命。治疗伤势已包含这个加值。','heart');
  if(n>=2)add('保留生命','消耗一次引导神力，在 30 尺内分配共 '+5*n+' 点治疗。每个目标最多恢复到生命上限的一半。','heart-pulse');
  if(n>=17)add('至高治疗','法术恢复生命时，每枚治疗骰取最高点数。'+(modern?'同样适用于引导神力。':''),'heart-pulse');
  if(n>=6)add('神佑医者','使用法术位治疗其他生物时，你也恢复 2 + 环阶点生命。','heart');
 }
 if(d.job==='战士'&&n>=5)add('额外攻击','在自己回合里使用攻击动作可攻击 '+attackCount(d)+' 次。分别选择目标并掷骰。','swords');
 if(champion(d))add('精通重击','使用武器攻击时，d20 的自然点数为 '+(n>=15?'18–20':'19–20')+' 即可重击，伤害骰数量翻倍。','sword');
 jobFeatures(d,add);
 for(const x of d.features)add(x,feats[x]||edition(d).refs.find(v=>v.group==='专长'&&v.name===x)?.desc||'见原版本专长说明。','star');
 return list;
}
function advance(d,die=profile(d).die/2+1){
 if(d.level>=20||!Number.isInteger(die)||die<1||die>profile(d).die)throw Error('等级或生命骰超出范围');
 const next=clone(d);next.level++;next.hd++;
 const hp=Math.max(1,die+mod(d,2));
 next.max+=hp;next.hp+=hp;
 const spent=caps(d).reduce((a,b)=>a+b,0)-d.slots.reduce((a,b)=>a+b,0);
 next.slots=caps(next).map((m,i)=>pact(d)?Math.max(0,m-spent):m-(caps(d)[i]||0)+(d.slots[i]||0));
 return next;
}
function finishShort(d){
 if(d.careers)recoverExtra(d,false);
 if(!d.careers&&pact(d))d.slots=[...caps(d)];
 for(const res of resources(d)){
   if(res.recharge==='短休')d.spent[res.id]=0;
   if(res.recharge==='短休 1 次')d.spent[res.id]=Math.max(0,(d.spent[res.id]||0)-1);
 }
}
// Spell lists are per character. Core entries retain their automatic roll rules.
const schools=['塑能','幻术','变化','防护','咒法','附魔','预言','死灵'];
const uses=['攻击','防护','控制','治疗','辅助','探索','移动'];
const actions=['动作','附赠动作','反应','1 分钟','1 小时','10 分钟','8 小时','12 小时','24 小时'];
const unique=a=>[...new Set(a)];
const info={};
for(const [k,v] of Object.entries({...data[2014].spells,...data[2024].spells})){
 info[k]=[v.school,v.use];
 if(!catalog[k])catalog[k]=[v.name,v.level,v.use,v.range];
}
const spellIds=[...Object.keys(info).map(Number).filter(k=>k<64),...Array.from({length:36},(_,i)=>64+i)];
function targets(d){
 const n=d.level,modern=d.version==='2024',wizard=d.job==='法师',p=progression(d);
 const core=wizard?6+(n-1)*2:0;
 const extra=wizard&&modern&&(hasPath(d)||d.schoolStudy)?2+Math.max(0,caps(d).length-2):0;
 const prepared=wizard&&modern?[4,5,6,7,9,10,11,12,14,15,16,16,17,18,19,21,22,23,24,25][n-1]:
 d.third||d.specialSlots||['魔战士','灵能使'].includes(d.job)?p.prepared:d.job==='奇械师'?Math.max(1,Math.floor(n/2)+castMod(d)): modern||byKnown(d)?p.prepared:!caps(d).length?0:Math.max(1,(d.job==='圣武士'?Math.floor(n/2):n)+castMod(d));
 return {prepared,cantrips:p.cantrips,core,extra,known:wizard?core+extra:d.knownSlots||byKnown(d)?prepared:null};
}
function domain(d){return d.pathDoc?unique([...baseDomain(d),...pathSpells(d)]):baseDomain(d)}
function baseDomain(d){
 if(hasPath(d)&&d.version==='2024'&&['术士','邪术师'].includes(d.job)){
 const list=pact(d)?[136,149,5,401,4,397,225,426,242,281]:[104,143,149,198,216,44,113,140,287,402];
 return list.slice(0,2*Math.min(5,caps(d).length));
 }
 if(d.job==='游侠'&&d.version==='2024')return [272];
 if(d.job==='圣武士'){
 const fixed=d.version==='2024'?[...(d.level>=2?[193]:[]),...(d.level>=5?[220]:[])]:[];
 if(!hasPath(d))return fixed;
 const list=d.version==='2014'?[348,365,49,440,189,57,238,58,150,229]:[348,377,18,440,189,57,238,58,150,229];
 return unique([...fixed,...list.slice(0,2*Math.min(5,caps(d).length))]);
 }
 if(!life(d))return [];
 const list=d.version==='2014'?[48,15,49,56,57,51,53,58,55,59]:[48,15,49,18,50,51,52,53,54,55];
 return list.slice(0,2*Math.min(5,caps(d).length));
}
const permanent=d=>unique([...(d.book?.always||[]),...domain(d),...(d.features.includes('妖精触碰')?[7]:[])]);
function spellDef(d,k){
 const [name,level,kind,range]=catalog[k]||['',0,'','自身'],src=canon(d,k);
 const distance=k===62&&d.version==='2024'?[15,30,60,120][[5,11,17].filter(l=>(d.total||d.level)>=l).length]+' 尺':src?.range||range;
 return {name,level,kind,school:'塑能',use:'辅助',time:'动作',formula:'',mode:'效果',description:'',pic:k,...src,range:distance,...d.book?.edits[k],group:d.book?.tags[k]||''};
}
function initBook(d){
 if(d.book)return d.book;
 const high=caps(d).length,planned=targets(d);
 const list=classList(d).filter(k=>canon(d,k).level<=high&&(!canon(d,k).extra||d.disabled&&!d.disabled.includes(canon(d,k).extra)));
 const tricks=list.filter(k=>!canon(d,k).level).slice(0,planned.cantrips);
 let known=list.filter(k=>canon(d,k).level>0&&!permanent(d).includes(k));
 if(d.job==='法师'){
 const order=[1,3,19,5,7,4,40,36,44,34,39,37,38,41,45,42,43,46,47];
  known=unique([...order.filter(k=>known.includes(k)),...known]).slice(0,planned.known);
 }
 const prepared=known.filter(k=>!permanent(d).includes(k)).slice(0,planned.prepared);
 d.book={known:[...tricks,...(d.job==='法师'?known:byKnown(d)?prepared:[])],prepared,edits:{},groups:[],tags:{},always:[]};
 return d.book;
}
function library(d){
 if(d.careers)return entireLibrary(d);
 return unique([...classList(d),...permanent(d),...d.book.prepared,...d.book.known,...Object.keys(d.book.tags).map(Number),...Object.keys(d.book.edits).map(Number)]);
}
function knownSpell(d,k){
 if(d.careers)return sourcesFor(d,k).length>0;
 return d.book.known.includes(k)||d.book.prepared.includes(k)||permanent(d).includes(k)||(fullList(d)&&relevant(d,k)&&spellDef(d,k).level>0);
}
function activeSpell(d,k){
 if(d.careers)return sourcesFor(d,k).some(s=>s.active);
 if(permanent(d).includes(k))return true;
 const n=spellDef(d,k).level;
 return knownSpell(d,k)&&n<=caps(d).length&&(!n||d.book.prepared.includes(k));
}
function spells(d){initBook(d);return (d.careers?ownedIds(d):library(d)).filter(k=>activeSpell(d,k))}
function freeCast(d,k){
 if(k===7&&d.features.includes('妖精触碰'))return {name:'妖精触碰',left:Number(!d.free)};
 if(k===272&&d.job==='游侠'&&d.version==='2024')return {name:'宿敌',id:'mark',left:resources(d).find(x=>x.id==='mark').left};
 if(k===220&&d.job==='圣武士'&&d.version==='2024'&&d.level>=5)return {name:'忠实坐骑',id:'steed',left:Number(!d.spent.steed)};
 if(canon(d,k)?.ritual&&(d.version==='2024'||['法师','吟游诗人','牧师','德鲁伊'].includes(d.job)))return {name:'仪式 +10 分钟',left:1,ritual:true};
}
function spellCount(d){
 initBook(d);const count=targets(d),fixed=permanent(d),all=library(d);
 return {...count,ready:all.filter(k=>activeSpell(d,k)&&!fixed.includes(k)&&spellDef(d,k).level>0).length,
 fixed:fixed.length,tricks:all.filter(k=>knownSpell(d,k)&&!spellDef(d,k).level).length,
 learned:d.book.known.filter(k=>spellDef(d,k).level>0).length};
}
function setStatus(d,k,status){
 const b=d.book,l=spellDef(d,k).level;
 if(permanent(d).includes(k))return;
 b.known=b.known.filter(x=>x!==k);b.prepared=b.prepared.filter(x=>x!==k);
 if(status&&!(l&&fullList(d)&&relevant(d,k)))b.known.push(k);
 if(l&&status===2)b.prepared.push(k);
}
function validBook(d){
 const b=d.book;if(!b||!b.edits||Array.isArray(b.edits)||typeof b.edits!=='object')return false;
 const array=(a,f)=>Array.isArray(a)&&a.length<=1000&&a.every(f)&&unique(a).length===a.length;
 const text=(x,n)=>typeof x==='string'&&x.length<=n;
 if(!array(b.groups,g=>text(g,24)))return false;
 for(const [id,e] of Object.entries(b.edits)){
 const k=Number(id);
 if(String(k)!==id||!Number.isSafeInteger(k)||(!info[k]&&k<1000)||!e||
 !text(e.name,36)||!e.name.trim()||!text(e.description,1500)||!text(e.formula,90)||!text(e.range,30)||!text(e.group,24)||
 !schools.includes(e.school)||!uses.includes(e.use)||!actions.includes(e.time)||!['效果','法术攻击',...abilities].includes(e.mode)||
 !spellIds.includes(e.pic)&&!info[e.pic]||!Number.isInteger(e.level)||!rings[e.level]||info[k]&&![data[2014].spells[k]?.level,data[2024].spells[k]?.level].includes(e.level)||
 ['focus','ritual'].some(key=>e[key]!=null&&typeof e[key]!=='boolean')||Object.keys(e).some(key=>!['name','level','school','use','time','range','group','pic','formula','mode','description','focus','ritual'].includes(key)))return false;
 }
 const ok=x=>Number.isInteger(x)&&(!!info[x]||x>=1000&&!!b.edits[x]);
 return array(b.known,ok)&&array(b.prepared,ok)&&array(b.always,ok)&&!!b.tags&&typeof b.tags==='object'&&Object.entries(b.tags).every(([k,g])=>ok(Number(k))&&text(g,24));
}
function guide(d,k,ring=spellDef(d,k).level,two=false){
 if(d.careers)return combinedGuide(d,k,ring,two);
 const v=spellDef(d,k),old=d.version==='2014',level=v.level;
 if(level<0)return baseGuide(d,k,ring,two);
 const g=k<32?baseGuide(d,k,ring,two):{rows:[],links:[],tip:'',kind:v.use,base:level,ring};
 const dc=8+atk(d),m=castMod(d),add=n=>n?' '+(n>=0?'+':'−')+' '+Math.abs(n):'';
 Object.assign(g,{name:v.name,time:v.time,range:d.book?.edits[k]&&v.range!==catalog[k]?.[3]?v.range:g.range||v.range,description:v.description,pic:v.pic});
 const row=(x,y)=>g.rows.push([x,y]),save=x=>row('目标豁免',x+' DC '+dc);
 const attack=()=>{row('攻击检定','1d20'+add(atk(d)+(d.spellBonus||0)));bless(d,g)};
 const evoker=d.job==='法师'&&hasPath(d);
 if(v.atlas)return atlasGuide(d,v,g,row,save,attack,ring,add);
 if(k>=1000||v.extra){
   if(v.mode==='法术攻击')attack();
   else if(abilities.includes(v.mode))save(v.mode);
   if(v.formula){const scale=v.extra&&!level&&['心灵之楔','剑刃爆发','亡者丧钟'].includes(v.name)?1+[5,11,17].filter(n=>(d.total||d.level)>=n).length:1;row(v.mode==='法术攻击'?'命中伤害':'效果',scale>1?v.formula.replaceAll('1d',scale+'d'):v.formula)}
   if(!g.rows.length)row('施放',v.time);
   g.tip='按本卡记录的效果结算。';
  }else if(k>=100){
   referenceDice(d,k,{...v,mode:canon(d,k).mode},g,row,save,attack,ring);
  }else if(k>=32){
  const boosted=evoker&&d.level>=10&&v.school==='塑能';
  if([39,43,45].includes(k)){
   save(k===39?'体质':'敏捷');row('豁免失败',({39:(ring+1)+'d8',43:ring+'d6',45:(ring+5)+'d6'})[k]+(boosted&&k!==43?add(m):'')+' '+({39:'雷鸣',43:'火焰',45:'闪电'})[k]);row('豁免成功','伤害减半');
   if(boosted)g.links.push('强化塑能 · '+(k===43?'仅一次伤害掷骰可加智力调整值 '+signed(m)+'。':'已计入一次智力调整值。'));
   if(evoker&&v.school==='塑能'&&d.level>=(old?2:6))g.links.push('法术塑形 · 可保护至多 '+(ring+1)+' 个可见生物。');
   if(k===43&&d.features.includes('元素导师（火焰）'))g.links.push('元素导师 · 无视火焰抗性，伤害骰的 1 可视为 2。');
  }else if([50,55,63].includes(k)){
   const dice=k===55?ring-(old?2:0):k===50?ring-(old?2:1):ring*(old?1:2);
   const sides=k===55?8:4,bonus=m+(life(d)?ring+2:0);
   row('每人恢复',life(d)&&d.level>=17?dice*sides+bonus+' 点':dice+'d'+sides+add(bonus));
   if(life(d))g.links.push('生命门徒 · 已计入额外 '+(ring+2)+' 点治疗。');
   if(life(d)&&d.level>=6)g.links.push('神佑医者 · 治疗他人时自己另恢复 '+(ring+2)+' 点生命。');
  }else if(k===56){
   attack();row('命中伤害',(old?Math.floor(ring/2):ring-1)+'d8'+add(m)+' 力场');if(!old)g.tip='需要专注，至多 1 分钟。';
  }else if(k===38&&old)row('受影响生命总数',(5+2*(ring-1))+'d8');
  else if(k===38||k===47)save('感知');
  else if(k===42)save('体质');
  else if(k===58){save('敏捷');row('失败 / 成功','20 / 10 光耀')}
  else if(k===48){row('目标上限',(2+ring)+' 名');row('额外骰','1d4')}
  else if(k===60)row('检定加值','1d4');
  else if(k===40||k===44)row('目标上限',(ring-level+1)+' 名');
  else if(k===37)row('跳跃',old?'距离变为三倍':'花费 10 尺跳 30 尺');
  else if(k===32||k===36)row('识破难度','调查 DC '+dc);
  else row('施放',v.time);
  if(!g.tip)g.tip=({38:old?'从当前生命最低的生物开始依次结算。':'首次豁免失败则失能，下回合结束时再失败则陷入昏迷。需要专注。',60:old?'可用于一次属性检定。':'指定一项技能，用于该技能的属性检定。'})[k]||'';
  if(!g.tip)g.tip=g.rows[0][0]==='施放'?'无需攻击检定。':(level?'确认施放后扣除所选环阶的法术位。':'不消耗法术位。');
 }
 if(!v.extra&&k<1000&&v.formula)row('自定义补充',v.formula);
 return g;
}
function referenceDice(d,k,v,g,row,save,attack,ring){
 const i=k-100,old=d.version==='2014',p=1+[5,11,17].filter(n=>(d.total||d.level)>=n).length,t=Math.max(0,ring-v.level);
 const dices={
 0:[4,4,'强酸'],1:[p,6,'强酸'],14:[old?4:5,8,'力场',2],16:[old?3:4,old?10:12,'力场'],26:[10,12,'心灵',0],28:[3,6,'钝击',0],29:[6,10,'挥砍',0],31:[8,8,'黯蚀'],35:[2,6,'光耀'],36:[3,6,'火焰'],37:[3,10,'闪电'],39:[10,8,'闪电',0],42:[p,old?8:10,'黯蚀'],43:[3,8,'自选元素'],44:[8,old?6:8,'黯蚀',2],47:[5,8,'毒素'],54:[8,8,'冷冻'],56:old?null:[3,10,'挥砍'],61:old?null:[5,8,'力场'],79:[12,6,'火焰'],87:[10,6,'力场 + 40',3],90:[3,6,'心灵'],92:[1,4,'光耀',0],93:[2,8,'光耀'],98:[3,6,'自选元素'],102:[1,10,'力场'],106:[1,6,'穿刺'],114:[4,8,'穿刺',0],118:[4,6,'心灵'],123:[7,8,'黯蚀 + 30',0],125:[2,8,'火焰或冷冻',0],126:[7,10,'火焰',0],128:[3,6,'火焰',old?Math.floor(t/2):t],139:[10,6,'冷冻'],159:[14,6,'黯蚀',0],163:[2,8,'火焰'],164:[2,10,'火焰'],167:[1,6,'黯蚀',0],172:[1,6,old?'额外伤害':'力场',0],174:[1,10,'穿刺',0],179:[10,8,'火焰',0],180:[old?3:2,10,'黯蚀'],181:[4,10,'穿刺'],215:[3,8,'心灵'],222:[2,10,'光耀'],227:[2,8,'心灵'],228:[4,10,'心灵'],234:[p,12,'毒素'],244:[p,8,'火焰'],254:[2,8,'毒素'],268:[1,6,'火焰'],275:[3,8,'雷鸣'],279:[2,6,'光耀'],280:[p,8,'闪电'],287:[p,8,'自选元素'],293:[2,4,'穿刺',0],294:[3,8,'光耀或黯蚀'],296:[p,8,'光耀'],303:[6,8,'光耀',0],304:[12,6,'光耀',0],321:[6,10,'钝击',0],323:[3,6,'黯蚀'],324:[p,old?4:6,'心灵'],325:[10,4,'强酸',2],326:[5,8,'火焰'],328:[10,6,'冷冻',2],330:[7,8,'穿刺或挥砍'],335:[old?4:10,10,'心灵',0],337:[old?3:4,8,'钝击',0]
 };
 if(v.mode==='法术攻击'){
  attack();
  if(d.features.includes('法术狙击手')&&/^\d+ 尺$/.test(v.range)){
   g.range=(old?parseInt(v.range)*2:parseInt(v.range)+60)+' 尺';
   g.links.push('法术狙击手 · 已调整射程，忽略半身及四分之三掩护。')
  }
 }else if(abilities.includes(v.mode))save(v.mode);
 const dice=dices[i];
 if(dice){
  const [base,sides,type,step=1]=dice;
  row(i===102?'每束命中':v.mode==='法术攻击'?'命中伤害':'伤害骰',(base+(i===128?step:t*step))+'d'+sides+' '+type);
  if(type==='火焰'&&d.features.includes('元素导师（火焰）'))g.links.push('元素导师 · 无视火焰抗性，火焰伤害骰的 1 可视为 2。');
  if(d.job==='法师'&&hasPath(d)){
   if(v.school==='塑能'&&d.level>=10)g.links.push('强化塑能 · 选择一次伤害掷骰加智力调整值 '+signed(mod(d,3))+'。');
   if(!v.level&&d.level>=(old?6:3)&&(!old||abilities.includes(v.mode)))g.links.push('强效戏法 · '+(old?'目标豁免成功':'未命中或目标豁免成功')+'仍造成一半伤害。');
   if(v.school==='塑能'&&abilities.includes(v.mode)&&d.level>=(old?2:6))g.links.push('法术塑形 · 可保护至多 '+(1+ring)+' 个可见生物。');
  }
 }
 if([16,128].includes(i)&&!old)row('额外伤害',signed(castMod(d)));
 if(i===48&&old)row('影响生命总数',(6+2*t)+'d10');
 if(i===63&&!old)row('伤害骰','11d8 黯蚀');
 if(i===255)row('立即恢复','4d8 + 15');
 if(i===22)row('攻击与豁免','−1d4');
 if(i===312)row('额外回合','1d4 + 1');
 if(i===14)g.links.push('此处显示握拳攻击。擒抱和其他用法请按原文结算。');
 if(i===0)row('延迟伤害',(2+t)+'d4 强酸');
 if(i===102)row('独立攻击',p+' 束');
 if(i===174){save('敏捷');row('爆炸伤害',(2+t)+'d6 冷冻')}
 if(i===129){row('火焰',(old?4+t:5+t)+'d6');row('光耀',(old?4:5+t)+'d6')}
 if(i===175){row('钝击',(2+t)+(old?'d8':'d10'));row('冷冻','4d6')}
 if(i===213){row('火焰','20d6');row('钝击','20d6')}
 if(i===161)row('恢复生命',String(70+10*t+(life(d)?2+ring:0)));
 if(i===206)row('分配治疗','700 点');
 if(i===115)row('临时生命',old?'1d4 + '+(4+5*t):'2d4 + '+(4+5*t));
 if(i===320&&!old)row('武器命中',p>1?'额外 '+(p-1)+'d6 光耀':'用施法属性');
 if(i===239)row('治疗骰',(2+t)+'d8'+(old?' '+signed(castMod(d)+(life(d)?ring+2:0)):''));
 if(i===254&&old||i===252&&old||i===63&&old)save('体质');
 if(!g.rows.length)row('施放',v.time);
 g.tip=({102:'每束分别投攻击骰和伤害骰，可指定不同目标。',174:'无论攻击命中与否，都要结算爆炸。',320:old?'按本版说明获得优势。':'武器攻防使用施法属性代替力量或敏捷。',0:'命中后，在目标下个回合结束时结算延迟伤害。未命中只造成初始伤害的一半。'})[i]||(/half as much|half damage/i.test(v.full)&&abilities.includes(v.mode)&&dice?'通常豁免成功时伤害减半，附带效果见原文。':v.mode==='法术攻击'?'总值达到目标 AC 即命中。':'触发条件与持续效果见规则原文。');
}
if(typeof module!=='undefined')module.exports={freeCast,data,profiles,allSpells,byKnown,knownSpell,classList,character,sample,guide,damage,longRest,init,ac,spells,available,caps,prof,advance,features,resources,finishShort,initBook,validBook,spellDef,spellCount,targets,setStatus,activeSpell,domain,library,permanent};
