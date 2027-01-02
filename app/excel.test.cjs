// Exercise the same offline Excel code that runs in Android inside a real copy
// of the supplied workbook. No user workbook is written to disk by this test.
const fs=require('node:fs'),read=n=>fs.readFileSync(__dirname+'/'+n,'utf8');
const test=new Function('require','template',['rules','engine','field','atlas','links','card-map','xlsx-zip','excel'].map(n=>read(n+'.js')).join('\n')+
 '\nconst weaponTypes=Object.keys(data[2024].arms).map(Number),types=["物品","装备","消耗品","武器"];\n'+
 'function valid(d)'+read('forms.js').split('function valid(d)')[1].split('function importCard')[0]+
 '\nreturn ('+exercise.toString()+')(template)');
test(require,new Uint8Array(fs.readFileSync(__dirname+'/../demo/角色卡模板.xlsx'))).catch(e=>{console.error(e);process.exitCode=1});
async function exercise(bytes){
 const a=require('node:assert/strict');
 const original=await CardExcel.open(bytes);
 a.equal(original.previous,null);
 a.equal(await CardExcel.portrait(original),null,'模板配图不可用作角色立绘');
 a.throws(()=>readCardCells(original.sheets),/角色名/);
 a.ok(!original.book.includes('absPath'));
 a.ok(!original.zip.names().some(x=>x.includes('printerSettings')));
 a.ok(!(await original.zip.text('docProps/core.xml')).includes('lastModifiedBy'));
 a.equal((original.book.match(/<sheet /g)||[]).length,19);
 const d=readCardCells({...original.sheets,主要:{...original.sheets.主要,E3:'乘风 & <星> $1',E6:'法师',O6:5,T6:'人类',I13:12,I14:14,I15:14,I16:16,I17:12,I18:10}}).card;
 d.hp=11;d.conditions=['中毒'];d.notes='=2+2\n保留空格 & 转义 _x0041_';
 d.portraitPosition={x:46,y:62,fit:'cover'};
 a.ok(valid(d));
 const grid=writeCardCells(d,original.sheets),pic=await original.zip.read('xl/media/image2.jpeg');
 const photo='data:image/jpeg;base64,'+CardZip.base64(pic);
 const result=await CardExcel.write(original,{...d,workbookId:'local',portraitId:'local',sourcePictureId:'local'},grid,photo);
 const saved=await CardExcel.open(result);
 a.deepEqual(saved.previous,JSON.parse(JSON.stringify(d)));
 a.equal((saved.book.match(/<sheet /g)||[]).length,21);
 a.ok(saved.book.includes('state="veryHidden"'));
 a.equal(saved.sheets.主要.E3,d.name);a.equal(saved.sheets.起源.E3,d.name);
 a.equal(saved.sheets.行旅.B2,d.hp);a.equal(saved.sheets.行旅.B8,d.notes);
 a.equal(saved.sheets.主要.AW79,d.notes);
 a.deepEqual(saved.sheets.$formula.主要,original.sheets.$formula.主要);
 a.ok(!saved.sheets.$formula.行旅.includes('B8'));
 a.ok(/\bfullCalcOnLoad="1"/.test(saved.book));
 a.deepEqual(new Uint8Array(await (await CardExcel.portrait(saved)).arrayBuffer()),pic);
 const round=readCardCells(saved.sheets,saved.previous);
 a.deepEqual(JSON.parse(JSON.stringify(round.card)),saved.previous);
 a.ok(valid(round.card));
 // Simulate a user editing a few cells, leaving the hidden snapshot untouched.
 const name=saved.paths.行旅;
 await saved.zip.put(name,saved.raw.行旅.replace(/(<c r="B2"[^>]*><v>)11(<\/v>)/,(_,p,q)=>p+'0'+q));
 const edited=await CardExcel.open(saved.zip.finish());
 const changed=readCardCells(edited.sheets,edited.previous).card;
 a.equal(changed.hp,0);
 a.deepEqual(changed.careers,d.careers);
 const next=await CardExcel.write(edited,changed,writeCardCells(changed,edited.sheets),null);
 const again=await CardExcel.open(next);
 a.equal((again.book.match(/<sheet /g)||[]).length,21);
 a.equal((await CardExcel.portrait(again)).size,pic.length);
 const erased=await CardExcel.open(await CardExcel.write(again,d,grid,''));
 a.equal(await CardExcel.portrait(erased),null);
 a.ok(!erased.zip.names().some(n=>n.includes('media/xinglv')));
 a.ok(erased.zip.has('xl/media/image1.jpeg')&&erased.zip.has('xl/media/image2.jpeg'));
 const raw=await CardExcel.open(bytes);
 const frame=await raw.zip.text('xl/drawings/drawing1.xml');
 await raw.zip.put('xl/drawings/drawing1.xml',frame.replace('<xdr:col>96<','<xdr:col>26<').replace('<xdr:row>78<','<xdr:row>2<'));
 const fallback=await CardExcel.open(raw.zip.finish());
 a.ok((await CardExcel.portrait(fallback)).size,'主要头像框可作后备');
 const wps=await CardExcel.open(bytes);
 wps.raw.起源=wps.raw.起源.replace(/<c r="AV12"[^>]*\/>/,'<c r="AV12"><f>_xlfn.DISPIMG(&quot;ID_PIC&quot;,1)</f></c>');
 await wps.zip.put('xl/cellimages.xml','<etc:cellImages><etc:cellImage><xdr:pic><xdr:cNvPr name="ID_PIC"/><a:blip r:embed="rId20"/></xdr:pic></etc:cellImage></etc:cellImages>');
 await wps.zip.put('xl/_rels/cellimages.xml.rels','<Relationships><Relationship Id="rId20" Target="media/image2.jpeg"/></Relationships>');
 a.equal((await CardExcel.portrait(wps)).size,pic.length);
 const rich=await CardExcel.open(bytes);
 rich.raw.起源=rich.raw.起源.replace(/<c r="AV12"[^>]*\/>/,'<c r="AV12" t="e" vm="1"><v>#VALUE!</v></c>');
 await rich.zip.put('xl/metadata.xml','<metadata><rvb i="0"/><valueMetadata><bk><rc t="1" v="0"/></bk></valueMetadata></metadata>');
 await rich.zip.put('xl/richData/rdrichvalue.xml','<rvData><rv s="0"><v>0</v></rv></rvData>');
 await rich.zip.put('xl/richData/richValueRel.xml','<richValueRels><rel r:id="rId1"/></richValueRels>');
 await rich.zip.put('xl/richData/_rels/richValueRel.xml.rels','<Relationships><Relationship Id="rId1" Target="../media/image2.jpeg"/></Relationships>');
 a.equal((await CardExcel.portrait(rich)).size,pic.length);
 a.throws(()=>CardZip.open(new Uint8Array(25)));
 await rich.zip.put('xl/vbaProject.bin',pic);
 await a.rejects(CardExcel.open(rich.zip.finish()),/宏/);
 console.log('悲灵 XLSX 往返、二次编辑、公式、立绘与头像选取、图片移除、嵌入式图片、异常文件通过');
}
