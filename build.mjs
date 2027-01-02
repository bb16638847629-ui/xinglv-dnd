import fs from 'node:fs';
import {sample} from './app/rules.js';
const read=p=>fs.readFileSync(p,'utf8');
const version=read('android/AndroidManifest.xml').match(/android:versionName="([\d.]+)"/)[1]+(process.argv.includes('--preview')?'-preview':'');
const paths={};
for(const f of fs.readdirSync('vendor/package/icons'))paths[f.slice(0,-4)]=read('vendor/package/icons/'+f).split(/<svg[^>]*>/)[1].split('</svg>')[0].trim();
let html=read('app/index.html');
for(const [key,value] of Object.entries({CSS:read('app/style.css')+'\n'+read('app/book.css')+'\n'+read('app/mobile.css')+'\n'+read('app/handheld.css')+'\n'+read('app/night.css')+'\n'+read('app/shelf.css')+'\n'+read('app/portraits.css')+'\n'+read('app/select-ui.css')+'\n'+read('app/files.css'),ICONS:JSON.stringify(paths),RULES:read('app/rules.js').replace("require('./data.json')",()=>read('app/data.json').replaceAll('<','\\u003c')),APP:'const appVersion='+JSON.stringify(version)+';\n'+'const bfPages='+read('app/bfrd.json').replaceAll('<','\\u003c')+';\n'+read('app/engine.js')+'\n'+read('app/field.js').replace("require('./choices.json')",()=>read('app/choices.json').replaceAll('<','\\u003c'))+'\n'+read('app/atlas.js').replace("require('./atlas.json')",()=>read('app/atlas.json').replaceAll('<','\\u003c'))+'\n'+read('app/links.js')+'\n'+read('app/roster.js')+'\n'+read('app/ui.js')+'\n'+read('app/book.js')+'\n'+read('app/reference.js')+'\n'+read('app/update.js')+'\n'+read('app/interface.js')+'\n'+read('app/picker.js')+'\n'+read('app/screens.js')+'\n'+read('app/shelf.js')+'\nconst cardTemplate="'+fs.readFileSync('demo/角色卡模板.xlsx').toString('base64')+'";\n'+['card-map','xlsx-zip','excel','files','portraits','select-ui','forms'].map(f=>read('app/'+f+'.js')).join('\n')}))html=html.replace('/*'+key+'*/',()=>value);
const artFiles=['icons','gear','arcana','sacred','symbols','relics'];
// 手机从 APK 直接读取图集，桌面预览仍是可离线打开的单文件。
html=html.replace('url(land.png)','none');
html+='\n<!-- Lucide 0.468.0\n'+read('vendor/package/LICENSE')+'-->';
html+='\n<!-- Noto Serif SC · SIL OFL 1.1\n'+read('vendor/serif/OFL.txt')+'-->';
if(process.argv.includes('--android')){
 const dir=process.argv[process.argv.indexOf('--android')+1]+'/';
 fs.mkdirSync(dir,{recursive:true});
 fs.writeFileSync(dir+'index.html',html);
 fs.copyFileSync('vendor/serif/handbook.woff2',dir+'handbook.woff2');
 for(const name of artFiles)fs.copyFileSync('art/'+name+'.png',dir+name+'.png');
}
html=html.replace('handbook.woff2',()=> 'data:font/woff2;base64,'+fs.readFileSync('vendor/serif/handbook.woff2').toString('base64'));
for(const name of artFiles)html=html.replace(name+'.png',()=> 'data:image/png;base64,'+fs.readFileSync('art/'+name+'.png').toString('base64'));
fs.mkdirSync('demo',{recursive:true});
fs.writeFileSync('demo/行旅.html',html);
fs.writeFileSync('demo/角色卡模板.json',JSON.stringify({format:'xinglv-1',character:sample()},null,2));
