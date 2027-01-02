const fs=require('node:fs'),read=n=>fs.readFileSync(__dirname+'/'+n,'utf8');
new Function('require',read('rules.js')+'\n'+read('engine.js')+'\n'+read('field.js')+'\n'+read('atlas.js')+'\n'+read('links.js')+'\n'+
 "const weaponTypes=Object.keys(data[2024].arms).map(Number),types=['物品','装备','消耗品','武器'];"+
 read('forms.js').split('function valid(d)')[1].split('function importCard')[0].replace(/^\s*\{/,'function valid(d){')+'\n'+
 '('+exercise.toString()+')()')(require);
function exercise(){
const a=require('node:assert/strict');
function make(j='法师',l=5,v='2024'){
 const d=character('安瑟',j,l);d.version=v;d.race='人类';d.stats=[16,16,18,16,16,16];d.guard='auto';d.slots=[...caps(d)];delete d.book;initBook(d);return modernize(d)
}
function roll(d,label){a.ok(valid(modernize(clone(d))),label||d.job)}
function get(d,title){const r=edition(d).refs.find(r=>r.group==='魔法物品'&&r.title===title);a.ok(r,title);return magicTemplate(d,r)}
function armor(d,suit){return createItem(d,{name:suitTable[suit][0],type:'装备',pic:22,suit},true)}
const wizard=make();checkOnSelf(wizard,19);a.equal(ac(wizard),16);
const leather=armor(wizard,1);a.equal(ac(wizard),14);a.ok(!wizard.conditions.includes('法师护甲'));a.ok(!checkOnSelf(wizard,19));
const half=armor(wizard,7);a.equal(ac(wizard),17);a.ok(!leather.equipped);a.ok(defense(wizard).stealth);
const shield=armor(wizard,12);a.equal(ac(wizard),17);wizard.training.armor='盾牌';a.equal(ac(wizard),19);
wizard.features=['中甲大师','防御'];a.equal(ac(wizard),21);checkOnSelf(wizard,3);a.equal(ac(wizard),26);longRest(wizard);a.equal(ac(wizard),21);
equipItem(wizard,half,false);a.equal(ac(wizard),15);
wizard.guard='manual';wizard.ac=17;wizard.acOffset=-1;a.equal(ac(wizard),18);roll(wizard);
const monk=make('武僧');a.equal(ac(monk),16);
const buckler=armor(monk,12);a.equal(ac(monk),13);equipItem(monk,buckler,false);
levelUp(monk,'野蛮人',7);a.equal(ac(monk),17);monk.guard='monk';a.equal(ac(monk),16);
monk.guard='auto';monk.version='2014';a.equal(ac(monk),16);monk.version='2024';
const bracers=createItem(monk,get(monk,'Bracers of Defense'),true,true);a.equal(ac(monk),19);
equipItem(monk,buckler,true);a.equal(ac(monk),17+2);a.ok(bracers.equipped);
const barb=make('野蛮人');armor(barb,12);a.equal(ac(barb),19);
const sorc=make('术士');sorc.stats[5]=20;a.equal(ac(sorc),18);sorc.version='2014';a.equal(ac(sorc),16);
const turtle=make();turtle.race='象龟人';turtle.racePack='mpmm';a.equal(ac(turtle),17);
a.ok(!armor(turtle,6).equipped);turtle.disabled.push('mpmm');a.equal(ac(turtle),13);roll(turtle);
const race=make();race.race='高等精灵';race.features=['妖精触碰'];race.featPacks={'妖精触碰':'tce'};assignSpell(race,0,7,2);
const n=counts(race,0).ready;a.equal(sourcesFor(race,7).filter(o=>o.active).length,3);
const innateUse=()=>payments(race,7,sourcesFor(race,7).find(o=>o.innate))[0];
a.equal(innateUse().left,1);innateUse().run();a.equal(innateUse().left,0);
race.disabled.push('tce');a.equal(sourcesFor(race,7).filter(o=>o.active).length,2);a.equal(counts(race,0).ready,n);longRest(race);a.equal(innateUse().left,1);
race.featPacks['妖精触碰']='core';a.ok(featOn(race,'妖精触碰'));roll(race);
for(const [name,ids] of [['深渊提夫林',[61,334,354,270]],['冥界提夫林',[61,142,215,352]],['炼狱提夫林',[61,0,264,175]]]){
 for(const lvl of [1,3,5]){
 const d=make('法师',lvl),before=counts(d,0);d.race=name;d.raceStat=4;
 const spells=innate(d);a.deepEqual(spells.map(q=>q.k),ids.slice(0,2+(lvl>=3)+(lvl>=5)));
 a.ok(spells.every(q=>q.active&&q.ability===4));a.deepEqual(counts(d,0),before);
 if(lvl>=3){
 const pay=()=>payments(d,ids[2],sourcesFor(d,ids[2]).find(q=>q.innate));
 const slots=clone(d.slots);a.ok(pay().length>1);pay()[0].run();a.equal(pay()[0].left,0);
 a.deepEqual(d.slots,slots);a.deepEqual(counts(d,0),before);longRest(d);a.equal(pay()[0].left,1)
 }
 roll(d)
 }
}
const tie=make('法师',5,'2014');tie.race='提夫林';
const rebuke=sourcesFor(tie,264).find(q=>q.innate);a.equal(rebuke.ability,5);
a.deepEqual(payments(tie,264,rebuke).map(q=>q.ring),[2]);
const gnome=make('战士',5);gnome.race='森林侏儒';
const speak=()=>payments(gnome,389,sourcesFor(gnome,389).find(q=>q.innate))[0];
a.equal(speak().left,3);speak().run();speak().run();a.equal(speak().left,1);longRest(gnome);a.equal(speak().left,3);
gnome.race='岩侏儒';a.deepEqual(innate(gnome).map(q=>q.k),[311,340]);
for(const version of ['2014','2024']){
 const high=make('战士',5,version);high.race='高等精灵';high.elfCantrip=0;
 a.ok(elfCantrips(high).includes(0));a.equal(innate(high)[0].k,0);a.ok(!innate(high).some(q=>q.k===340));
 a.equal(innate(high).length,version==='2014'?1:3);roll(high)
}
const giant=make();giant.race='歌利亚';a.equal(raceRows(giant).find(r=>r.name==='歌利亚'&&!r.pack).speed,35);
a.equal(raceRows(giant).find(r=>r.name==='歌利亚'&&r.pack==='mpmm').speed,30);
giant.race='矮人';a.equal(speedForVersion(giant,'2014'),25);giant.speed=40;a.equal(speedForVersion(giant,'2014'),40);
const actor=featOptions(race).find(t=>t.en==='Actor');a.equal(needTalent(race,actor).length,0);race.stats[5]=8;a.ok(needTalent(race,actor).length>0);
const cloak=make();
for(const title of ['Cloak of Protection','Ring of Protection','Wand of Fireballs'])createItem(cloak,get(cloak,title),true,true);
a.equal(attunedCount(cloak),3);a.equal(ac(cloak),15);a.equal(equipmentBonus(cloak,'saveBonus'),2);
const fourth=createItem(cloak,get(cloak,'Staff of Power'),true,true);a.ok(!fourth.attuned);a.ok(attuneError(cloak,fourth));a.equal(ac(cloak),15);roll(cloak);
const archer=make('战士');archer.conditions.push('祝福术');archer.features.push('箭术');
createItem(archer,get(archer,'Bracers of Archery'),true,true);
const arrow=combinedGuide(archer,14,-1,false);
a.equal(arrow.rows[0][1],'1d20 + 8 + 1d4');a.equal(arrow.rows[1][1],'1d8 + 5 穿刺');
const robe=make();createItem(robe,get(robe,'Robe of the Archmagi'),true,true);a.equal(ac(robe),18);
const dandy=make('吟游诗人');dandy.careers[0].path='舞蹈学院';a.equal(ac(dandy),16);armor(dandy,12);a.equal(ac(dandy),13);
const singer=make('法师');singer.careers[0].path='剑咏者';singer.conditions=['剑歌'];a.equal(ac(singer),16);armor(singer,5);a.equal(ac(singer),16);a.ok(defense(singer).warnings.length);
const staff=make();const wand=get(staff,'Armor');a.equal(wand.defenseBonus,0);a.equal(variantsFor(staff,wand.magicKey).length,3);
for(const v of ['2024','2014']){const temp=make('法师',5,v);temp.disabled=[];for(const j of jobOrder)for(const path of subPaths(temp,j))a.ok(pathNote(temp,path),j+' '+path)}
let numItems=0;
for(const version of ['2014','2024']){
 const d=make('法师',5,version);
 const wand=createItem(d,get(d,'Wand of Fireballs'),true,false);
 const source=()=>sourcesFor(d,4).find(o=>o.item===wand);
 a.ok(!source().active);wand.attuned=true;a.ok(source().active);
 const pay=payments(d,4,source()),slots=clone(d.slots),before=counts(d,0);
 a.equal(pay.length,version==='2014'?7:3);a.equal(pay[2].ring,5);pay[2].run();a.equal(wand.charges,4);a.deepEqual(d.slots,slots);a.deepEqual(counts(d,0),before);
 a.match(combinedGuide(d,4,5,false,source()).rows[0][1],/15/);
 wand.pack='mpmm';d.disabled.push('mpmm');a.ok(!source().active);a.equal(wand.charges,4);d.disabled=[];a.ok(source().active);roll(d);
 const ref=edition(d).refs.filter(r=>r.group==='魔法物品');
 for(const r of ref){
 const t=magicTemplate(d,r),test=make('法师',8,version);
 a.ok(!t.note.startsWith('使用时依照')&&fieldData.items[r.title],r.title);a.ok(t.name.length<=40,r.title);
 const item=createItem(test,t,true,true);roll(test,r.title);
 for(const s of test.sources){
 a.ok(edition(test).spells[s.k],r.title);
 const src=sourcesFor(test,s.k).find(o=>o.item===item);
 a.ok(src.active,r.title);const p=payments(test,s.k,src)[0];a.ok(usable(p),r.title);a.ok(combinedGuide(test,s.k,p.ring,false,src).rows.length);
 }
 numItems++;
 }
 for(const j of jobOrder){
 const c=make(j,5,version);a.ok(jobOn(c,j),j);a.ok(subPaths(c,j).length,j);
 for(const path of subPaths(c,j)){c.careers[0].path=path;a.ok(Number.isFinite(defense(c).total),j+path)}
 }
 for(const r of raceRows(d)){d.race=r.name;d.racePack=r.pack;a.ok(Number.isFinite(defense(d).total),r.name);for(const o of innate(d))a.ok(canon(d,o.k),r.name)}
 for(const f of featOptions(d)){a.ok(f.note&&f.name);a.ok(Array.isArray(needTalent(d,f)))}
}
console.log('Field tests passed:',numItems,'magic item records, AC alternatives, race spells, prerequisites, attunement and payment');
}
