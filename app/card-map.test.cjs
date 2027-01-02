// 与正式包使用相同的角色校验及规则引擎。测试仅使用虚构角色和单元格。
const fs=require('node:fs'),read=n=>fs.readFileSync(__dirname+'/'+n,'utf8');
new Function('require',['rules','engine','field','atlas','links','card-map'].map(n=>read(n+'.js')).join('\n')+'\n'+
 "const weaponTypes=Object.keys(data[2024].arms).map(Number),types=['物品','装备','消耗品','武器'];"+
 'function valid(d)'+read('forms.js').split('function valid(d)')[1].split('function importCard')[0]+'\n'+
 '('+exercise.toString()+')()')(require);
function exercise(){
 const a=require('node:assert/strict');
 const main={E3:'榛',E6:'法师',I6:'防护师',O6:5,E7:'战士',O7:2,E8:'魔契师',O8:1,T6:'人类',
  I15:'14',K15:1,I16:15,M16:2,O16:1,BU19:'警戒',BT33:'箭术',L22:22,P22:54,N24:4,L23:5,I65:1,
  B47:'🅞',F47:-1,B16:'O',B17:'O',E71:0,E72:2,Y65:'护盾术',Q76:'火焰箭',Q65:'光亮术',
  B32:'长剑',H32:'月影',L32:1,L40:'皮甲',U40:1,AL40:'铁盾',AQ40:3,AS40:'是',L42:'火球魔杖',
  P42:'O',L52:'治疗药水',AP52:2,AI58:55,AP58:1,AI59:2,AI60:3,AI61:4,X20:'是',V24:35,AW79:'城门集合'};
 const source={主要:main,起源:{E6:'卫兵',B31:'炼金工具',E5:'山谷'},法术书:{X3:'法师护甲',AC3:'火球术',AH3:'护盾术'},
  背包:{Y5:'火把',AS5:2,AE5:'干燥',B29:'麻绳',V29:1,Y49:'旧书',AS49:3},行旅:{B18:0},自定义调整栏:{E22:'X',E9:'O'}};
 const formula=['F13','F14','F15','F16','F17','F18','L22','P22','L23','O23','D23','G65','K65','BF7','H71'];
 function read(s,p){
  const {card,warnings}=readCardCells(s,p);
  a.ok(valid(card),'导入后须符合应用的角色卡校验');
  a.ok(valid(modernize(JSON.parse(JSON.stringify(card)))));
  return {card,warnings}
 }
 function exported(d){
  const patch=writeCardCells(d);
  for(const key of formula)a.ok(!Object.hasOwn(patch.主要,key),'不要改写公式 '+key);
  const sheets=JSON.parse(JSON.stringify(patch));
  sheets.$previous=patch;sheets.$formula={主要:[...formula]};
  // 模拟 Excel 重算，原表当前 HP 与骰数默认跟随上限。
  Object.assign(sheets.主要,{L22:d.max,P22:d.max,L23:d.level,O23:d.level,D23:10});
  sheets.主要.B26??='特殊能力';sheets.主要.V23??='中型';sheets.主要.AE26??='力量';sheets.主要.W32??='O';
  sheets.背包.AS27??='无';
  return sheets
 }
 const {card:d,warnings}=read(source);
 a.deepEqual(warnings,[]);
 a.equal(d.name,'榛');a.equal(d.level,8);a.equal(d.race,'人类');a.equal(d.background,'卫兵');
 a.deepEqual(d.careers.map(q=>[q.job,q.level,q.path]),[['法师',5,'防护学派'],['战士',2,''],['邪术师',1,'']]);
 a.deepEqual(d.stats,[10,10,15,18,10,10]);
 a.equal(d.hp,22);a.equal(d.max,54);a.equal(d.temp,4);a.equal(d.hd,5);
 a.deepEqual(d.slots,[0,2,2]);a.equal(d.pactLeft,0);a.equal(d.spellBonus,1);
 a.equal(d.skills[4].rank,3);a.equal(d.skills[4].extra,-1);
 a.deepEqual(d.training.saves,[3,4]);a.equal(d.training.tools,'炼金工具');
 a.deepEqual(d.coins,[1,2,3,4]);a.equal(d.gold,55);a.equal(d.inspired,true);
 a.equal(d.speed,35);a.equal(d.notes,'城门集合');
 a.deepEqual(d.features,['警觉','箭术']);a.ok(d.disabled.includes('frh'));a.ok(!d.disabled.includes('au'));
 a.deepEqual(d.book.known,[19,4,3,0]);a.deepEqual(d.book.prepared,[3]);
 a.ok(d.sources.some(s=>s.kind==='物品'&&s.k===4));a.ok(d.sources.some(s=>s.kind==='其他'&&s.k===35));
 a.equal(d.bag.length,8);a.equal(d.bag.find(x=>x.name==='月影').bonus,1);
 a.equal(d.bag.find(x=>x.name==='火球魔杖').attuned,true);
 a.equal(d.bag.find(x=>x.name==='火把').count,2);a.equal(defense(d).total,15);
 d.logs.push({time:'21:05',text:'已记录'});d.book.groups.push('常用');d.book.tags[3]='常用';
 d.dice={6:4,8:0,10:1};d.conditions=['力竭','中毒'];d.exhaustion=2;
 const wb=exported(d);
 a.equal(wb.主要.E8,'魔契师');a.equal(wb.主要.K15,1);a.equal(wb.主要.I15,14);
 a.equal(wb.起源.E5,'山谷');a.equal(wb.行旅.B18,0);
 a.deepEqual(read(wb,d).card,d,'原表未改动时保留细分生命骰、法术来源、备注与应用专属数据');
 const next=exported(d);
 Object.assign(next.主要,{I16:16,E71:2,AI58:0,B47:'X',F47:2,N24:0,BU19:null,Y65:'火球术',F26:0});
 Object.assign(next.行旅,{B2:0,B3:63,B4:2,B7:'隐形、失明',B8:'新笔记',B10:0,B18:1});
 Object.assign(next.背包,{AS5:0,AE5:'已烧完'});
 next.起源.E3='冬榛';next.自定义调整栏.E22='O';
 const e=read(next,d).card;
 a.equal(e.name,'冬榛');a.equal(e.hp,0);a.equal(e.max,63);a.equal(e.hd,2);
 a.equal(e.spent.arcane,1);a.equal(wb.背包.Y49,'旧书');
 a.equal(e.stats[3],19);a.equal(e.temp,0);a.equal(e.gold,0);
 a.equal(e.skills[4].rank,0);a.equal(e.skills[4].extra,2);
 a.deepEqual(e.slots,[2,0,2]);a.equal(e.pactLeft,1);a.deepEqual(e.conditions,['隐形','失明']);
 a.equal(e.exhaustion,undefined);a.deepEqual(e.features,['箭术']);a.ok(!e.disabled.includes('frh'));
 a.equal(e.notes,'新笔记');a.deepEqual(e.logs,d.logs);a.deepEqual(e.book.tags,d.book.tags);
 a.deepEqual(e.book.prepared,[4]);a.equal(e.bag.find(x=>x.name==='火把').count,0);
 a.equal(e.bag.find(x=>x.name==='火把').note,'已烧完');a.equal(d.hp,22);
 const raw=exported(d);raw.$formula.主要=raw.$formula.主要.filter(k=>!['L22','L23','P22','D23'].includes(k));
 Object.assign(raw.主要,{L22:0,L23:0,P22:59,D23:17});
 const forced=read(raw,d).card;
 a.equal(forced.max,59);a.equal(forced.hp,0);a.equal(forced.hd,0);a.equal(forced.ac,17);
 const written=writeCardCells({...forced,hp:20,hd:0},raw);
 a.equal(written.主要.L22,20);a.equal(written.主要.L23,0);a.equal(written.主要.P22,59);
 const adjusted={...written,$previous:JSON.parse(JSON.stringify(written)),$formula:raw.$formula};
 adjusted.行旅.B2=12;
 a.equal(read(adjusted,{...forced,hp:20}).card.hp,12);
 const stale=read({主要:{E6:'法师',O6:5,F16:10,I16:16,P22:0,L22:0,L23:1,O23:1,D23:10},
  起源:{E3:'浮萤'},$formula:{主要:formula}}).card;
 a.equal(stale.max,22);a.equal(stale.hp,22);a.equal(stale.hd,5);a.equal(stale.stats[3],16);
 a.deepEqual(stale.bag,[]);a.deepEqual(stale.book.known,[]);a.deepEqual(stale.features,[]);
 const story=read({主要:{E6:'游侠',T6:'精灵',T7:'木精灵',BL79:'日记'},起源:{E3:'青叶',S17:'初行',B24:'通用语'}}).card;
 a.equal(story.race,'木精灵');a.equal(story.notes,'日记\n背景故事 · 初行\n语言 · 通用语');
 const storyBook=exported(story);storyBook.主要.E3='';storyBook.起源.E3='秋叶';storyBook.起源.S17='独行';
 storyBook.起源.B24=null;storyBook.主要.BL79='手记';
 const revised=read(storyBook,story).card;
 a.equal(revised.name,'秋叶');a.equal(revised.notes,'手记\n背景故事 · 独行');
 a.equal(storyBook.主要.T6,'精灵');a.equal(storyBook.主要.T7,'木精灵');
 const unknown=read({主要:{E3:'蘑菇',E6:'法师',O6:1,Q76:'自制星光',Y65:'自制水滴',BU19:'匠人奇想'}});
 a.equal(unknown.warnings.length,3);a.equal(unknown.card.book.known.length,2);
 a.equal(spellDef(unknown.card,unknown.card.book.prepared[0]).level,1);
 a.equal(writeCardCells(unknown.card).主要.BU19,'匠人奇想');
 const newLv=exported(stale);newLv.主要.O6=6;
 const levelled=read(newLv,stale).card;
 a.equal(levelled.level,6);a.equal(levelled.hd,6);a.equal(levelled.max,26);
 const oldEdition=exported(stale);oldEdition.行旅.B5=5.1;
 a.equal(read(oldEdition,stale).card.version,'2014');
 for(const version of ['5.1','5.2']){
  // 模拟原生表格，只填「起源」的姓名。主表里没有姓名和行旅导出快照。
  const raw={起源:{E3:'初夏'},主要:{E3:'',E6:'法师',O6:'5',L42:'火球魔杖',P42:'O',Y65:'火球术'},
   法术书:{X3:'火球术'},行旅:{B5:version},$formula:{主要:formula}};
  const base=read(raw).card;
  a.equal(base.name,'初夏');a.equal(base.job,'法师');a.equal(base.level,5);
  const wand=base.bag.find(x=>x.magicKey==='Wand of Fireballs');
  a.ok(wand);a.equal(wand.capacity,7);wand.charges=2;
  a.equal(base.sources.filter(x=>x.kind==='物品'&&x.itemId===wand.uid&&x.k===4).length,1);
  a.deepEqual(base.book.known,[4]);a.deepEqual(base.book.prepared,[4]);
  const upgrade=exported(base);
  upgrade.行旅.B5=version==='5.1'?5.2:5.1;upgrade.主要.O6='6';upgrade.主要.O7=1;upgrade.主要.E7='战士';
  const updated=read(upgrade,base).card;
  a.equal(updated.version,version==='5.1'?'2024':'2014');a.equal(updated.level,7);
  a.deepEqual(updated.careers.map(q=>[q.job,q.level]),[['法师',6],['战士',1]]);
  a.equal(updated.max,32);a.equal(updated.hd,7);a.equal(updated.bag[0].charges,2);
  a.deepEqual(updated.sources,base.sources);a.deepEqual(updated.book.known,[4]);
  const remove=exported(updated);remove.主要.L42='';
  const without=read(remove,updated).card;
  a.equal(without.bag.length,0);a.equal(without.sources.length,0);
  a.deepEqual(without.book.known,[4]);a.deepEqual(without.book.prepared,[4])
 }
 const protectedPatch=writeCardCells(d,{$formula:{主要:['E3'],法术书:['X3']}});
 a.ok(!Object.hasOwn(protectedPatch.主要,'E3'));a.ok(!Object.hasOwn(protectedPatch.法术书,'X3'));
 a.throws(()=>readCardCells({主要:{}}),/角色名/);
 a.throws(()=>readCardCells({主要:{E3:'彗星',E6:'不存在的职业'}}),/主职/);
 a.throws(()=>readCardCells({主要:{E3:'彗星',E6:'战士',O6:20,E7:'法师',O7:1}}),/20/);
 a.throws(()=>readCardCells({主要:{E3:'彗星',E6:'战士',E7:'战士'}}),/重复/);
 for(const job of Object.keys(profiles))for(const version of ['2014','2024']){
  const q=read({主要:{E3:'旅人',E6:jobAlias(job),O6:6},行旅:{B5:version}}).card;
  a.deepEqual(read(exported(q),q).card,q,job+' '+version+' 未编辑往返')
 }
 console.log('Excel 角色映射通过，含 '+Object.keys(profiles).length+' 职业、两个版本、兼职、生命骰、装备、法术、公式与二次编辑。')
}
