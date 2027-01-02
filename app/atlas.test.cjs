const fs=require('node:fs'),read=n=>fs.readFileSync(__dirname+'/'+n,'utf8');
new Function('require', ['rules','engine','field','atlas','links'].map(n=>read(n+'.js')).join('\n')+'\n'+
 "const weaponTypes=Object.keys(data[2024].arms).map(Number),types=['物品','装备','消耗品','武器'];"+
 'function valid(d)'+read('forms.js').split('function valid(d)')[1].split('function importCard')[0]+'\n'+
 '('+exercise.toString()+')()')(require);
function exercise(){
 const a=require('node:assert/strict');
 function make(job='法师',n=6,version='2024',path=''){
  const d=character('安瑟',job,n);
  d.version=version;d.race='人类';d.guard='auto';d.stats=[16,16,18,18,16,16];d.path=false;
  d.slots=[...caps(d)];delete d.book;initBook(d);modernize(d);d.disabled=[];
  d.careers[0].path=path;d.path=!!path;d.slots=[...caps(d)];return d
 }
 function round(d,label){const card=modernize(JSON.parse(JSON.stringify(d)));a.ok(valid(card),label||card.name);return card}
 function switchPack(d,id,enable){const before=clone(d);d.disabled=enable?d.disabled.filter(k=>k!==id):unique([...d.disabled,id]);reconcile(d,before)}
 function add(d,key){const t=allTalents.find(t=>t.key===key);a.ok(t,key);d.features.push(t.key);d.featPacks[t.key]=t.pack||'core'}
 function find(d,name){const k=atlasSpell(d,name);a.ok(Number.isInteger(k),name);return k}
 function packTerm(s){return atlas.books.filter(t=>matchTerms(findTerms(s),t.id,searchKey(sourceWords(t.id)))).map(t=>t.id)}
 a.equal(new Set(atlas.books.map(b=>b.id)).size,atlas.books.length);
 a.ok(atlas.books.length>=128);
 for(const [n,[pack,name,crumb,path]] of Object.entries(atlas.pages)){
  a.ok(sourceById[pack]&&name&&path, 'page '+n);
  a.ok(!/^\/|^https?:|(^|\/)\.\.(\/|$)/.test(path),'relative URL '+n)
 }
 for(const q of ['FR','FR书','fr','被遗忘的国度'])a.deepEqual(packTerm(q),['frh','fra']);
 for(const q of ['FRH','FRHoF'])a.deepEqual(packTerm(q),['frh']);
 a.deepEqual(packTerm('FRA'),['fra']);
 a.deepEqual(packTerm('塔书'),['tce']);a.deepEqual(packTerm('TCoE'),['tce']);
 a.deepEqual(packTerm('AU'),['au']);a.deepEqual(packTerm('AU书'),['au']);a.equal(packTerm('UA').length,11);
 a.deepEqual(packTerm('PHB书'),['ph24','ph14']);a.deepEqual(findTerms('FR剑咏'),['fr','剑咏']);
 a.ok(searchMatch('惑控师','附魔'));a.ok(searchMatch('魔契师','邪术师'));
 for(const t of [...atlas.classes,...atlas.paths]){
  for(const [lvl,name,note] of t.levels){
   a.ok(Number.isInteger(lvl)&&lvl>=1&&lvl<=20&&/[\u4e00-\u9fff]/.test(name)&&!!note,t.page+' '+name)
  }
 }
 for(const [job,key,page] of [['野蛮人','兽道',2380],['圣武士','守望者之誓',2402],['游侠','群集守卫',2405],['游荡者','幽魂',2408]]){
  const d=make(job,7,'2014',key);
  a.equal(pathData(d,job,key).page,page);a.ok(activeBranch(d,d.careers[0]));
  switchPack(d,'tce',false);a.ok(!activeBranch(d,d.careers[0]));
  switchPack(d,'tce',true);a.equal(round(d).careers[0].path,key)
 }
 a.ok(!atlas.races.some(t=>/^(?:语言|[战探扮].*特质|特质详述)$/.test(t.name)));
 for(const version of ['2014','2024']){
  const hero=make('法师',6,version),before=hero.max,dc=guide(hero,4).rows[0][1];
  for(const t of edition(hero).refs.filter(t=>t.group==='状态'))a.ok(conditionText(hero,t.name,1),t.name);
  hero.conditions=['力竭','专注'];hero.exhaustion=4;modernize(hero);
  a.equal(guide(hero,4).rows[0][1],dc);a.equal(raceSpeed(hero),version==='2014'?15:10);
  a.equal(hero.hp,version==='2014'?Math.floor(before/2):before);
  a.equal(guide(hero,0).rows[0][1],version==='2014'?'1d20 + 7':'1d20 − 1');
  const hp=hero.hp;damage(hero,hp);zeroHealth(hero,hp,hp);
  a.ok(!hasState(hero,'专注'));markDeath(hero,'good');markDeath(hero,'one');
  a.deepEqual(round(hero).dying,{good:1,bad:2});markDeath(hero,'stable');zeroHealth(hero,0,1,true);
  a.deepEqual(hero.dying,{good:0,bad:2});markDeath(hero,'wake');a.equal(hero.hp,1);
  a.equal(hero.dying,undefined);longRest(hero);a.equal(hero.hp,before);a.equal(exhaustion(hero),3)
 }
 console.log('Legacy names, class levels, condition notes, death saves and edition-specific exhaustion passed');
 const migration=character('旧卡');migration.disabled=['xge'];modernize(migration);
 for(const key of ['xge','frh','fra','au'])a.equal(enabled(migration,key),false,key);
 const restored=round(migration);a.deepEqual(restored.disabled,migration.disabled);
 newPermissions(restored);a.equal(enabled(restored,'frh'),true);a.equal(enabled(migration,'frh'),false);
 console.log('Book codes, 1.1 migration and per-card switches passed');
 for(const p of atlas.paths){
  const y=coreYear(pagePack(p.page))||'2024',d=make(p.job,20,y,p.key),tag=p.job+' / '+p.key+' / '+p.page;
  const q=project(d,0);
  a.ok(subPaths(d,p.job).includes(p.key),tag);a.equal(q.pathDoc.page,p.page,tag);
  const list=domain(q);
  for(const [n,en] of (p.grant||[])){
   const k=atlasSpell(d,en,pagePack(p.page));
   a.ok(Number.isInteger(k)&&list.includes(k)&&canon(d,k).level<=caps(q).length,tag+' · '+n+' · '+en)
  }
  for(const [j,[name,rows]] of (p.variant||[]).entries()){
   d.branchChoice={[p.page]:j};const variant=domain(project(d,0));
   for(const [n,en] of rows)a.ok(variant.includes(atlasSpell(d,en,pagePack(p.page))),tag+' / '+name+' / '+en)
  }
  a.ok(Number.isFinite(ac(d))&&Number.isFinite(raceSpeed(d)),tag);round(d,tag)
 }
 const druid=make('德鲁伊',5,'2024','大地结社');
 druid.branchChoice={904:0};a.ok(domain(project(druid,0)).includes(4));
 druid.branchChoice[904]=1;a.ok(!domain(project(druid,0)).includes(4));a.equal(domain(project(druid,0)).length,4);
 const oldLand=make('德鲁伊',20,'2014','大地结社');oldLand.branchChoice={5442:0};a.equal(domain(project(oldLand,0)).length,8);
 const mystic=make('武僧',3,'2024','秘术武者');a.deepEqual(caps(mystic),[2]);
 a.equal(profile(project(mystic,0)).magic,4);a.equal(counts(mystic,0).tricks,0);a.equal(counts(mystic,0).prepared,3);
 mystic.slots[0]--;switchPack(mystic,'au',false);a.deepEqual(caps(mystic),[]);switchPack(mystic,'au',true);a.deepEqual(mystic.slots,[1]);round(mystic);
 const genie=make('圣武士',5,'2024','巨灵贵族之誓');a.equal(ac(genie),16);
 switchPack(genie,'frh',false);a.equal(ac(genie),13);
 const patron=make('邪术师',6,'2024','契灵宗主');patron.vestige=0;const s1=domain(project(patron,0));patron.vestige=1;
 a.notDeepEqual(s1,domain(project(patron,0)));a.equal(s1.length,6);round(patron);
 const hunter=make('血猎手',5,'2024','渎魂圣约');a.deepEqual(caps(hunter),[]);a.equal(bloodSlot(hunter).max,1);
 hunter.spent.bloodSlot=1;finishShort(hunter);a.equal(hunter.spent.bloodSlot,0);
 const hunter2=make('游侠',11,'2024','凛冬行者');a.ok(guide(hunter2,profile(hunter2).weapon).links.some(t=>t.includes('1d6 寒冷')));
 const marksman=make('战士',10,'2024','魔射手〔AU〕'),shot=classOptions.find(t=>t.name==='穿梭弹');
 marksman.classOptions=[shot.id];a.ok(optionNote(marksman,shot).includes('2d8'));a.equal(resources(marksman).find(t=>t.id==='doc3456').max,4);
 marksman.spent.doc3456=3;switchPack(marksman,'au',false);longRest(marksman);a.equal(marksman.spent.doc3456,3);
 switchPack(marksman,'au',true);finishShort(marksman);a.equal(marksman.spent.doc3456,0);round(marksman);
 console.log(atlas.paths.length+' subclass records, branch choices and recovery passed');
 const w=make('法师',6,'2024','剑咏者〔FR〕');w.songSkill='体操';w.conditions=['剑歌'];
 const b=atlas.backgrounds.find(t=>t.name==='咒火学徒');originChange(w,b);add(w,'咒火专家');
 a.ok(ownsFeat(w,'咒火火花'));a.equal(ac(w),17);a.equal(raceSpeed(w),40);
 for(const i of [1,4,12])a.equal(skillValue(w,i).rank,2);
 const sacred=find(w,'Sacred Flame');const source=sourcesFor(w,sacred).find(s=>s.bonusFire);
 const spark=payments(w,sacred,source);a.equal(spark[0].left,3);spark[0].run();a.equal(w.spent.fireSpark,1);
 const k=find(w,'Spellfire Flare'),g=guide(w,k,3);a.ok(g.rows[0][1].includes('3 次'));a.equal(g.rows[1][1],'1d20 + 7');a.equal(g.rows[2][1],'2d10 光耀');
 a.equal(hdEffects(w,spellDef(w,k),g,true)[0][0],'咒火专家');
 assignSpell(w,0,k,2);const free=payments(w,k,sourcesFor(w,k)[0]);
 a.equal(free.length,3);free[2].run();consumeDice(w,{6:2});
 a.equal(w.slots[2],2);a.equal(w.dice[6],4);a.throws(()=>consumeDice(w,{6:5}));a.equal(w.hd,4);round(w);
 switchPack(w,'frh',false);a.equal(ac(w),13);a.equal(raceSpeed(w),30);a.equal(skillValue(w,4).rank,0);a.ok(!activeSpell(w,k));a.ok(!ownsFeat(w,'咒火火花'));
 longRest(w);switchPack(w,'frh',true);a.equal(w.spent.fireSpark,1);a.ok(activeSpell(w,k));a.ok(ownsFeat(w,'咒火火花'));round(w);
 const arc=make();add(arc,'塑能专家');const t=counts(arc,0);
 a.ok(sourcesFor(arc,4).some(s=>s.granted&&s.name==='塑能专家'));a.ok(hdEffects(arc,spellDef(arc,4),guide(arc,4),true).length);
 switchPack(arc,'au',false);a.ok(!sourcesFor(arc,4).some(s=>s.active&&s.name==='塑能专家'));a.deepEqual(counts(arc,0),t);
 const skill=make('战士',6);add(skill,'万化本质');a.equal(raceSpeed(skill),35);add(skill,'奥法雄辩家');a.equal(skillDie(skill,15),'奥法雄辩家');
 switchPack(skill,'au',false);a.equal(skillDie(skill,15),'');a.equal(raceSpeed(skill),30);
 const genieSpell=make('战士',17);add(genieSpell,'巨灵魔法');genieSpell.featureChoices={genie:[1]};
 const s=sourcesFor(genieSpell,1).find(s=>s.name==='巨灵魔法');a.ok(s);
 const p=payments(genieSpell,1,s);a.equal(p.length,1);a.equal(p[0].ring,3);p[0].run();a.ok(!payments(genieSpell,1,s)[0].left);
 switchPack(genieSpell,'frh',false);longRest(genieSpell);switchPack(genieSpell,'frh',true);a.ok(!payments(genieSpell,1,s)[0].left);longRest(genieSpell);a.equal(payments(genieSpell,1,s)[0].left,1);
 const skill2=make('战士');originChange(skill2,atlas.backgrounds.find(t=>t.feat==='魔法学徒（法师）'&&pagePack(t.page)==='ph24'));
 skill2.featureChoices={apprentice0:[0,6],apprentice1:[1]};a.ok(ownsFeat(skill2,'魔法学徒'));a.ok(activeSpell(skill2,0));
 const spellCounts=counts(skill2,0);a.equal(spellCounts.tricks,0);a.equal(spellCounts.ready,0);round(skill2);
 const species=new Set();
 for(const year of ['2014','2024']){
  const hero=make('法师',20,year);
  for(const r of raceRows(hero)){a.ok(Number.isFinite(r.speed)&&r.speed>0,r.name);if(r.page)species.add(r.page)}
  for(const bg of atlas.backgrounds.filter(t=>activePage(hero,t.page))){
   originChange(hero,bg);round(hero,bg.name);
   if(['frh','au'].includes(pagePack(bg.page)))a.ok(backgroundFeat(hero),bg.name)
  }
  for(const id of allSpells(hero)){
   const v=spellDef(hero,id),guideRows=guide(hero,id,Math.max(v.level,3));
   a.ok(v.name&&guideRows.rows.length&&!/NaN|undefined/.test(JSON.stringify(guideRows.rows)),v.name);
   a.ok(uses.includes(v.use)&&actions.includes(v.time)&&schools.includes(v.school),v.name)
  }
 }
 a.ok(atlas.races.every(t=>species.has(t.page)));
 for(const feat of atlas.feats){
  const d=make('法师',20);
  const f=allTalents.find(f=>f.pack===pagePack(feat.page)&&[f.key,f.name,f.alias].includes(feat.name));
  a.ok(f,feat.name);d.features.push(f.key);d.featPacks[f.key]=f.pack;
  for(const option of optionSpellChoices(d))a.ok(allSpells(d).some(k=>choiceSupports(d,option,k)),f.name);
  for(const s of optionalSpells(d))a.ok(typeof s.k==='number'&&canon(d,s.k),f.name);
  round(d,f.name)
 }
 a.equal(classOptions.length,optionsById.size);
 console.log(atlas.backgrounds.length+' backgrounds, '+atlas.races.length+' species, '+atlas.feats.length+' feats and '+atlas.spells.length+' spell entries passed');
 let tested=0;
 for(const y of ['2014','2024']){
  const d=make('法师',6,y);
  for(const t of magicInventory(d)){
   const x=clone(d),item=createItem(x,t,true,true);tested++;
   round(x,item.name);
   for(const s of x.sources){
    a.ok(canon(x,s.k)&&s.itemId===item.uid,item.name);
    if(!s.daily)a.ok(s.cost<=item.capacity,item.name)
   }
  }
 }
 const inventory=make(),stock=magicInventory(inventory),orb=stock.find(t=>t.name==='达玛剌宝珠');
 const first=createItem(inventory,orb,true,true),second=createItem(inventory,orb,true,false);
 a.equal(first.capacity,6);a.equal(inventory.sources.filter(s=>s.itemId===first.uid).length,5);
 const dragon=find(inventory,'Summon Dragon');
 const opts=sourcesFor(inventory,dragon).filter(s=>s.item);
 a.ok(opts[0].active&&!opts[1].active);const price=payments(inventory,dragon,opts[0])[0];
 a.equal(price.cost,4);a.equal(price.ring,9);price.run();a.equal(first.charges,2);a.equal(second.charges,6);
 a.ok(!recoverItem(inventory,first,1));a.ok(recoverItem(inventory,first,3));a.equal(first.charges,5);
 switchPack(inventory,'fra',false);a.ok(!activeSpell(inventory,dragon));a.ok(!recoverItem(inventory,first,3));
 switchPack(inventory,'fra',true);a.equal(first.charges,5);
 const idol=createItem(inventory,stock.find(t=>t.name==='吉运神像'),true,true);
 applyTier(idol,3);applyDailyPowers(inventory,idol);a.equal(idol.defenseBonus,1);a.equal(ac(inventory),14);
 const globe=find(inventory,'Globe of Invulnerability'),globeSource=sourcesFor(inventory,globe).find(s=>s.daily);
 payments(inventory,globe,globeSource)[0].run();
 a.equal(globeSource.record.left,0);longRest(inventory);a.equal(globeSource.record.left,0);
 a.ok(recoverItem(inventory,idol,0));a.equal(globeSource.record.left,1);
 applyTier(idol,1);a.ok(!sourcesFor(inventory,globe).some(s=>s.daily));round(inventory);
 a.equal(lastCustomId(inventory),999);inventory.book.edits[10000221]={};a.equal(lastCustomId(inventory),999);
 console.log(tested+' magic item templates across both editions, per-copy charges, dawn and evolving gear passed');
}
