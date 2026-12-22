const assert=require('node:assert/strict');
const {character,sample,guide,damage,longRest,init,ac,available,caps}=require('./rules.js');
const w=sample();
assert.equal(ac(w),15);
assert.deepEqual(guide(w,0).rows,[['攻击检定','1d20 + 7'],['命中伤害','2d10 火焰'],['未命中','一半伤害']]);
assert.match(guide(w,5,2).tip,/3 道/);
assert.match(guide(w,5,3).tip,/4 道/);
assert.equal(guide(w,4).rows[0][1],'敏捷豁免 DC 15');
w.temp=6;damage(w,9);assert.equal(w.hp,21);assert.equal(w.temp,0);
w.hd=0;w.version='2014';longRest(w);assert.equal(w.hd,2);assert.equal(w.hp,32);assert.deepEqual(w.slots,[4,3,2]);assert.equal(ac(w),12);
w.version='2024';longRest(w);assert.equal(w.hd,5);
const p=character('林','牧师',5);p.path=false;p.features.push('警觉');
assert.equal(init(p),4);assert.equal(guide(p,15,2).rows[0][1],'4d8 + 4');
p.version='2014';assert.equal(init(p),6);assert.equal(guide(p,15,2).rows[0][1],'2d8 + 4');
const f=character('安','战士',5);f.bag[0].bonus=2;
assert.equal(guide(f,13,-1,true).rows[1][1],'1d10 + 6 挥砍');
for (const job of ['战士','牧师','法师']) for(let l=1;l<=20;l++){
 const c=character('A',job,l);
 assert.deepEqual(c.slots,caps(c));
 for (const k of available(c))assert.ok(guide(c,k).rows.length);
}
console.log('通过：三职业 1–20 级、法术与武器检定、升环、生命与临时生命、长休、版本切换');
const {advance,features,resources,finishShort,prof}=require('./rules.js');
const old=sample(),next=advance(old,5);
assert.deepEqual([next.level,next.max,next.hp,next.hd,next.slots],[6,39,31,4,[3,2,2]]);
assert.equal(guide(old,0).range,'180 尺');
assert.ok(guide(next,4).links.some(x=>x.includes('塑形')));
assert.equal(guide(next,0).rows[2][1],'一半伤害');
old.version='2014';assert.equal(guide(old,0).range,'240 尺');assert.equal(guide(old,0).rows.length,2);
old.conditions.push('祝福术');old.spellBonus=2;
assert.equal(guide(old,0).rows[0][1],'1d20 + 9 + 1d4');
assert.equal(guide(old,4).rows[0][1],'敏捷豁免 DC 15');
assert.equal(guide(character('A','法师',11),0).rows[1][1],'3d10 + 4 火焰');
assert.equal(guide(character('A','法师',20),4,9).rows[1][1],'14d6 + 4 火焰');
assert.equal(guide(character('A','牧师',5),15,2).rows[0][1],'4d8 + 8');
assert.equal(guide(character('A','牧师',17),15,2).rows[0][1],'40 点');
assert.equal(resources(character('A','牧师',1)).length,0);
assert.equal(resources(character('A','牧师',2))[0].max,2);
f.spent={wind:2,surge:1};finishShort(f);assert.deepEqual(f.spent,{wind:1,surge:0});
for(const version of ['2014','2024'])for(const job of ['法师','牧师','战士']){
 let c=character('A',job,1);c.version=version;
 while(c.level<20){
  const d=advance(c);assert.equal(d.hp,character('B',job,d.level).max);
  assert.deepEqual(d.slots,caps(d));assert.equal(d.hd,d.level);
  for(const k of available(d)){
    const g=guide(d,k);
    if(g.base>=0)assert.ok(g.description&&g.tip);
    assert.ok(!JSON.stringify(g).includes('NaN'));
  }
  assert.ok(features(d).length+resources(d).length>0);c=d;
 }
 assert.equal(prof(c),6);assert.throws(()=>advance(c));
}
console.log('升级、施法联动、职业资源及两个版本逐级检查通过');
const {spellDef,spellCount,targets,validBook,domain,library,activeSpell,setStatus}=require('./rules.js');
const mage=sample(),stats=spellCount(mage);
assert.deepEqual([stats.prepared,stats.known,stats.ready,stats.learned,stats.tricks],[9,17,9,17,4]);
assert.equal(targets(advance(mage)).prepared,10);
assert.equal(targets(advance(mage)).known,19);
assert.equal(spellDef(mage,40).school,'幻术');
assert.equal(spellDef(mage,42).school,'变化');
assert.equal(guide(mage,40).time,'动作');
assert.ok(guide(mage,40).description.includes('隐形'));
setStatus(mage,40,1);assert.equal(spellCount(mage).ready,8);assert.equal(activeSpell(mage,40),false);
setStatus(mage,40,2);assert.equal(activeSpell(mage,40),true);
mage.version='2014';mage.stats[3]=14;assert.equal(targets(mage).prepared,7);assert.equal(targets(mage).known,14);
assert.equal(targets(character('C','牧师',20)).prepared,22);assert.equal(targets(character('W','法师',20)).prepared,25);
const cleric=character('C','牧师',4);assert.deepEqual(domain(cleric),[48,15,49,18]);assert.equal(spellCount(cleric).fixed,4);
for(const v of ['2014','2024'])for(const j of ['法师','牧师','战士'])for(let n=1;n<=20;n++){
 const d=character('X',j,n);d.version=v;assert.ok(validBook(d));
 for(const k of library(d)){
 const g=guide(d,k);assert.ok(g.description.length>4&&g.time.length<8&&g.rows.length>0);
 assert.ok(!JSON.stringify(g).includes('NaN'));
 }
}
console.log('法术准备、登记、常备、学派、版本、升级及 1–20 级法术库检查通过');
const api=require('./rules.js');
for(const version of ['2014','2024']){
 const init=(job,level)=>{
  const d=character('测试',job,level);d.version=version;delete d.book;d.slots=[...caps(d)];api.initBook(d);return d;
 };
 const book=api.data[version],ids=api.allSpells(init('法师',1));
 assert.equal(ids.length,version==='2014'?319:339);
 assert.equal(Object.keys(book.arms).length,version==='2014'?36:38);
 for(const job of Object.keys(api.profiles))for(let n=1;n<=20;n++){
  const d=init(job,n),count=spellCount(d);
  assert.equal(count.ready,count.prepared,job+n);
  assert.equal(count.tricks,count.cantrips);
  if(count.known)assert.equal(count.learned,count.known);
  assert.ok(validBook(d));
  assert.ok(api.domain(d).every(k=>book.spells[k]),job+n+version);
  if(n<20)assert.deepEqual(advance(d).slots,caps(init(job,n+1)));
  assert.ok(guide(d,d.bag[0].pic).rows.length>=2);
  assert.ok(!JSON.stringify(features(d)).includes('undefined'));
 }
 const d=init('法师',20);
 for(const k of ids){
  const v=spellDef(d,k);
  assert.ok(v.description.length>4&&v.full&&v.name&&v.time&&v.school&&v.title);
  for(const n of [v.level,v.level?9:0]){
   const g=guide(d,k,n);assert.ok(g.rows.length&&g.time&&g.description);
   assert.doesNotMatch(JSON.stringify(g),/NaN|undefined/);
  }
  const {level,name,school,use,pic,range,time,description,mode}=v;
  d.book.edits[k]={level,name,school,use,pic,range,time,description,mode,formula:'',group:''};
 }
 assert.ok(validBook(d));
 for(const k of Object.keys(book.arms).map(Number)){
  const g=guide(d,k);assert.equal(g.rows.length,2);assert.doesNotMatch(JSON.stringify(g),/undefined|NaN/);
 }
 const warlock=init('邪术师',5);assert.deepEqual(caps(warlock),[0,0,2]);
 assert.ok(guide(warlock,202).rows.some(x=>x[1]==='2 束'));
 warlock.slots[2]--;finishShort(warlock);assert.deepEqual(warlock.slots,[0,0,2]);
 const pact=init('邪术师',2);pact.slots[0]--;assert.deepEqual(advance(pact).slots,[0,1]);
 assert.equal(guide(init('牧师',3),48).rows[0][0],'目标上限');
 assert.equal(guide(d,334).rows[0][0],version==='2014'?'目标豁免':'攻击检定');
 assert.ok(guide(init('游荡者',5),527).links.some(x=>x.includes('3d6')));
 assert.equal(api.freeCast(d,103).ritual,true);
}
console.log('两版 480 种职业等级组合、658 个法术版本、74 个武器版本、仪式和契约法术位通过');

