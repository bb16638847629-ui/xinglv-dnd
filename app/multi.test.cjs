const fs=require('node:fs'),read=n=>fs.readFileSync(__dirname+'/'+n,'utf8');
new Function('require',read('rules.js')+'\n'+read('engine.js')+'\n'+read('field.js')+'\n'+read('atlas.js')+'\n'+read('links.js')+'\n'+
 "const weaponTypes=Object.keys(data[2024].arms).map(Number),types=['物品','装备','消耗品','武器'];"+
 read('forms.js').split('function valid(d)')[1].split('function importCard')[0].replace(/^\s*\{/,'function valid(d){')+'\n'+
 '('+exercise.toString()+')()')(require);
function exercise(){
const a=require('node:assert/strict');
function round(d){const x=modernize(clone(d));a.ok(valid(x),x.job+' '+x.level+' '+x.version);return x}
for(const version of ['2014','2024'])for(const job of Object.keys(profiles))for(let n=1;n<=20;n++){
 const d=character('测试',job,n);d.version=version;d.slots=[...caps(d)];delete d.book;initBook(d);modernize(d);
 round(d);a.ok(guide(d,profile(d).weapon).rows.length>0);
 for(const k of spells(d))a.ok(guide(d,k).rows.length>0)
 a.ok(features(d));a.ok(resources(d));finishShort(d);longRest(d);round(d);
}
console.log(Object.keys(profiles).length*40+' class / edition / level combinations passed');
const x=modernize(character());x.stats[4]=15;x.stats[1]=16;
a.deepEqual([0,2,3].map(rank=>{x.skills[3]={rank,extra:0};return skillValue(x,3).total}),[3,6,9]);
for(let i=0;i<3;i++)levelUp(x,'牧师',5,'生命领域');
a.deepEqual(caps(x),[4,3,3,2]);a.equal(caps(project(x,0)).length,3);a.equal(caps(project(x,1)).length,2);
assignSpell(x,1,17,2);a.ok(guide(x,17).rows[0][1].includes('5'));round(x);
let d=character('兼职','法师',3);d.stats[5]=14;d.hd=2;d.slots=[2,1];d.book.always=[4];modernize(d);
a.equal(d.sources[0].name,'待确认');levelUp(d,'邪术师',5,'邪魔宗主');
a.deepEqual(d.dice,{6:2,8:1});a.deepEqual(d.slots,[2,1]);a.equal(d.pactLeft,1);
const p=payments(d,1,sourcesFor(d,1)[0]).find(s=>s.label.includes('契约'));p.run();
a.equal(d.pactLeft,0);d=round(d);finishShort(d);a.equal(d.pactLeft,1);a.deepEqual(d.slots,[2,1]);a.equal(d.hd,3);
const y=modernize(sample());y.race='人类';y.features.push('妖精触碰');assignSpell(y,0,7,2);const t=counts(y,0).ready;
payments(y,7,sourcesFor(y,7).find(s=>s.id))[0].run();y.disabled.push('tce');y.name='改名';
const z=round(y);a.equal(sourcesFor(z,7).filter(s=>s.active).length,1);z.disabled=[];a.equal(spells(z).filter(k=>k===7).length,1);a.equal(counts(z,0).ready,t);a.equal(z.slots[1],2);a.equal(payments(z,7,sourcesFor(z,7).find(s=>s.id))[0].left,0);
for(let i=0;i<2;i++){
 const x={name:'火球魔杖',pic:9,count:1,equipped:true,capacity:7,charges:4,type:'装备',note:''};z.bag.push(x);modernize(z);z.sources.push({kind:'物品',name:'',k:4,itemId:x.uid,cost:1,dc:15,ability:3,left:0,max:0});
}
const s=sourcesFor(z,4);a.equal(s.length,3);a.equal(combinedGuide(z,4,3,false,s[1]).rows[0][1],'敏捷豁免 DC 15');payments(z,4,s[1])[0].run();a.equal(s[1].item.charges,3);a.equal(s[2].item.charges,4);a.equal(z.slots[2],1);s[1].item.name='一号';s[2].item.equipped=false;a.equal(sourcesFor(round(z),4).filter(s=>s.active).length,2);
z.bag.pop();a.ok(!sourcesFor(z,4)[2].active);round(z);
for(const version of ['2014','2024']){
 const x=modernize(character('取整','法师',3));x.version=version;x.stats.fill(16);for(let i=0;i<3;i++)levelUp(x,'圣武士',6);
 a.deepEqual(caps(x),version==='2014'?[4,3]:[4,3,2]);round(x)
}
const pa=round(y);pa.disabled.push('tce');longRest(pa);a.equal(pa.free,true);pa.disabled=[];longRest(pa);a.equal(pa.free,false);
const non=modernize(character('普通战士','战士',4));non.bag=z.bag;non.sources=z.sources;non.serial=z.serial;const wand=sourcesFor(non,4).find(x=>x.active);a.ok(usable(payments(non,4,wand)[0]));a.equal(caps(non).length,0);
a.ok(classList(x).includes(700));assignSpell(x,0,700,2);a.equal(activeSpell(x,700),true);x.disabled.push('tce');a.equal(activeSpell(x,700),false);round(x);
const thirdCaster=modernize(character('战士','战士',3));thirdCaster.careers[0].path='奥法骑士';thirdCaster.slots=[...caps(thirdCaster)];a.deepEqual(caps(thirdCaster),[2]);a.ok(library(thirdCaster).includes(4));round(thirdCaster);
console.log('Migration, slots, multiclass, short rest, hit dice, source suppression, skills, DC, duplicate wands and JSON passed')
}
