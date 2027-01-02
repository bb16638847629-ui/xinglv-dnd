// Keep the app's select elements as the form controls. Only the visible button
// and choice list live here, including selects inside the full-screen chooser.
;(() => {
 'use strict';
 const controls=new WeakMap();
 let current=null,bookNames;
 const popup=document.createElement('dialog');
 popup.id='selectSheet';
 popup.setAttribute('aria-labelledby','xSelectTitle');
 popup.innerHTML='<div class="xSelectHead"><h2 id="xSelectTitle"></h2><span class="xCount" role="status"></span>'+
  '<button type="button" class="xClose" aria-label="关闭选择面板">'+ico('x')+'</button></div>'+
  '<div class="xSearch">'+ico('search')+'<input type="search" autocomplete="off" enterkeyhint="search" placeholder="搜索选项">'+
  '<button type="button" aria-label="清除搜索" hidden>'+ico('x')+'</button></div>'+
  '<div role="listbox" aria-labelledby="xSelectTitle" id="xSelectList"></div>'+
  '<p class="xEmpty" hidden>没有匹配的选项</p><button type="button" class="btn xApply" hidden></button>';
 document.body.appendChild(popup);
 const title=popup.querySelector('h2'),count=popup.querySelector('.xCount');
 const search=popup.querySelector('.xSearch'),query=search.querySelector('input'),clear=search.querySelector('button');
 const list=popup.querySelector('[role=listbox]'),empty=popup.querySelector('.xEmpty'),apply=popup.querySelector('.xApply');
 const optionText=o=>o.label||o.text||o.value;
 const disabled=o=>o.disabled||o.parentElement?.matches('optgroup:disabled');
 const bookFor=text=>(bookNames??=new Map(atlas.books.map(b=>[namedPack(b.id),b.id]))).get(text);
 const heading=el=>el.getAttribute('aria-label')||[...(el.closest('label')||el.labels?.[0])?.childNodes||[]]
  .filter(n=>n.nodeType===3).map(n=>n.textContent.trim()).join('')||'选择';

 function sync(el){
  const button=controls.get(el);
  if(!button)return;
  const label=heading(el),text=Array.from(el.selectedOptions,optionText).join('、')||'请选择';
  // Save vertical space in the three- and four-filter rows. The full title
  // stays in both the accessible name and the opened list.
  const pack=el.dataset.by==='book'&&el.parentElement?.querySelectorAll('select').length>1&&bookFor(text);
  const display=pack?shortPack(pack):text;
  if(button.firstChild.textContent!==display)button.firstChild.textContent=display;
  button.setAttribute('aria-label',label===text?label:label+'，'+text);
  button.disabled=el.matches(':disabled')||!el.options.length;
  button.hidden=el.hidden;
  button.classList.toggle('xFiltered',!!(el.dataset.by&&el.value));
  if(current?.el===el&&(button.disabled||button.hidden))dismiss()
 }
 function enhance(el){
  let button=controls.get(el);
  if(!button){
   button=document.createElement('button');
   button.type='button';button.className='xSelect';
   button.setAttribute('aria-controls',popup.id);
   button.setAttribute('aria-haspopup','dialog');
   button.setAttribute('aria-expanded','false');
   button.innerHTML='<span></span>'+ico('chevron-down');
   controls.set(el,button);
   button.addEventListener('click',()=>open(el));
   button.addEventListener('keydown',e=>{
    if(['ArrowDown','ArrowUp','F4'].includes(e.key)){
     e.preventDefault();open(el)
    }
   });
   el.classList.add('xNative');
   el.addEventListener('click',e=>{e.preventDefault();open(el)});
   for(const type of ['input','change'])el.addEventListener(type,()=>sync(el));
   // Changing job, lineage or filter state also writes these properties
   // directly. Native setters don't emit an event for programmatic writes.
   for(const key of ['value','selectedIndex']){
    const descriptor=Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,key);
    Object.defineProperty(el,key,{configurable:true,get:descriptor.get,set(v){descriptor.set.call(this,v);sync(this)}})
   }
  }
  if(el.previousElementSibling!==button)el.before(button);
  sync(el)
 }

 function rowsFor(el){
  return Array.from(el.options,o=>{
   const text=optionText(o),group=o.parentElement?.tagName==='OPTGROUP'?o.parentElement.label:'';
   const pack=bookFor(text);
   return {o,text,group,pack,terms:searchKey([text,group,pack&&sourceWords(pack)].join(' '))}
  }).filter(r=>!r.o.hidden&&!r.o.closest('optgroup[hidden]'))
 }
 function refreshList(){
  const {el}=current;
  const rows=rowsFor(el),numbers=rows.length>0&&rows.every(r=>!r.group&&/^\d{1,2}$/.test(r.text));
  const columns=numbers?(rows.length===6?3:rows.length===8?4:Math.min(rows.length,5)):1;
  Object.assign(current,{rows,selected:new Set(el.selectedOptions),numbers,columns});
  title.textContent=heading(el);
  list.classList.toggle('xNumbers',numbers);
  list.style.setProperty('--columns',String(columns));
  list.setAttribute('aria-multiselectable',String(el.multiple));
  search.hidden=numbers||rows.length<9;
  if(search.hidden)query.value='';
  query.placeholder=rows.some(r=>r.pack)?'搜索书名或简称':'搜索选项';
  query.setAttribute('aria-label',query.placeholder);
  apply.hidden=!el.multiple;
  draw()
 }
 function open(el){
  const button=controls.get(el);
  if(current||!el.isConnected||button.disabled||button.hidden)return;
  current={el,button};
  query.value='';
  refreshList();
  button.setAttribute('aria-expanded','true');
  button.focus({preventScroll:true});
  popup.showModal();
  focusRow(list.querySelector('[tabindex="0"]'))
 }
 function draw(){
  if(!current)return;
  const {rows,selected,numbers}=current;
  const words=findTerms(query.value);
  const matches=rows.filter(r=>matchTerms(words,r.pack,r.terms));
  count.textContent=search.hidden?'':matches.length+' 项';
  clear.hidden=!query.value;
  empty.hidden=matches.length>0;
  list.hidden=!matches.length;
  apply.textContent='确认选择 · '+selected.size;
  const fragment=document.createDocumentFragment();
  let preferred,group='';
  for(const r of matches){
   if(group!==r.group){
    group=r.group;
    if(group){
     const caption=document.createElement('div');
     caption.className='xGroup';caption.textContent=group;
     fragment.append(caption)
    }
   }
   const item=document.createElement('button'),checked=selected.has(r.o);
   item.type='button';item.dataset.index=r.o.index;
   item.setAttribute('role','option');item.setAttribute('aria-selected',String(checked));
   item.disabled=disabled(r.o);
   item.tabIndex=-1;
   item.innerHTML='<span>'+esc(r.text)+'</span>'+(item.disabled?'<small>不可选</small>':numbers?'':ico('check'));
   if(!item.disabled&&(!preferred||checked))preferred=item;
   fragment.append(item)
  }
  if(preferred)preferred.tabIndex=0;
  list.replaceChildren(fragment);
  list.scrollTop=0
 }
 function focusRow(item){
  if(!item)return;
  const old=list.querySelector('[tabindex="0"]');
  if(old)old.tabIndex=-1;
  item.tabIndex=0;item.focus({preventScroll:true});
  const box=item.getBoundingClientRect(),view=list.getBoundingClientRect();
  if(box.bottom>view.bottom||box.top<view.top)list.scrollTop+=box.top-view.top-(view.height-box.height)/2
 }
 function dismiss(){
  if(!current)return false;
  const {button}=current;
  current=null;
  button.setAttribute('aria-expanded','false');
  popup.close();
  list.replaceChildren();
  query.value='';
  if(button.isConnected)button.focus({preventScroll:true});
  return true
 }
 function choose(o){
  if(!current)return;
  const {el,selected}=current;
  if(!el.isConnected||el.matches(':disabled'))return dismiss();
  if(!o&&!el.multiple||o&&(!el.contains(o)||disabled(o)||o.hidden))return;
  if(el.multiple&&o){
   if(selected.has(o))selected.delete(o);else selected.add(o);
   list.querySelector('[data-index="'+o.index+'"]').setAttribute('aria-selected',String(selected.has(o)));
   apply.textContent='确认选择 · '+selected.size;
   return
  }
  const changed=el.multiple?Array.from(el.options).some(p=>p.selected!==selected.has(p)):el.selectedIndex!==o.index;
  if(el.multiple){for(const p of el.options)p.selected=selected.has(p)}
  else el.selectedIndex=o.index;
  sync(el);
  // An onChange may immediately open another dialog, e.g. level-up feats.
  dismiss();
  if(changed)for(const type of ['input','change'])el.dispatchEvent(new Event(type,{bubbles:true}))
 }
 window.closeSelectSheet=dismiss;
 popup.addEventListener('cancel',e=>{e.preventDefault();dismiss()});
 popup.addEventListener('click',e=>{
  if(e.target!==popup)return;
  const r=popup.getBoundingClientRect();
  if(e.clientY<r.top||e.clientY>r.bottom||e.clientX<r.left||e.clientX>r.right)dismiss()
 });
 popup.querySelector('.xClose').onclick=dismiss;
 clear.onclick=()=>{query.value='';draw();query.focus({preventScroll:true})};
 query.oninput=draw;
 apply.onclick=()=>choose();
 list.onclick=e=>{
  const item=e.target.closest('[role=option]');
  if(item&&!item.disabled&&current)choose(current.el.options[item.dataset.index])
 };
 popup.onkeydown=e=>{
  if(!current||e.isComposing||e.keyCode===229)return;
  if(e.key==='Escape'){e.preventDefault();dismiss();return}
  const rows=[...list.querySelectorAll('[role=option]:enabled')],pos=rows.indexOf(e.target);
  if(e.target===query){
   if(e.key==='Enter'){e.preventDefault();if(rows.length===1)rows[0].click();else focusRow(rows[0])}
   if(['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();focusRow(e.key==='ArrowDown'?rows[0]:rows.at(-1))}
   return
  }
  if(pos<0)return;
  const step=current.columns;
  const next={ArrowDown:pos+step,ArrowUp:pos-step,ArrowRight:pos+1,ArrowLeft:pos-1,Home:0,End:rows.length-1}[e.key];
  if(next!=null){e.preventDefault();focusRow(rows[Math.max(0,Math.min(next,rows.length-1))])}
  else if(!search.hidden&&e.key.length===1&&e.key!==' '&&!e.ctrlKey&&!e.altKey&&!e.metaKey){
   e.preventDefault();query.focus({preventScroll:true});query.value+=e.key;draw()
  }
 };
 function mount(node){
  if(node.nodeType!==1||node===popup||node.matches('button,option,svg'))return;
  if(node.matches('select'))enhance(node);
  else node.querySelectorAll('select').forEach(enhance)
 }
 const observer=new MutationObserver(records=>{
  const dirty=new Set();
  for(const r of records){
   const target=r.target;
   if(popup.contains(target))continue;
   const el=target.closest('select');
   if(el){dirty.add(el);continue}
   if(r.type==='attributes'){
    if(target.matches('fieldset'))target.querySelectorAll('select').forEach(s=>dirty.add(s));
    continue
   }
   for(const node of r.addedNodes)mount(node);
   for(const node of r.removedNodes)if(controls.has(node)&&!node.isConnected)controls.get(node).remove()
  }
  for(const el of dirty)if(el.isConnected)sync(el);
  if(current){
   const {el,button}=current;
   if(!el.isConnected||el.closest('dialog:not([open]),[hidden]')||!button.getClientRects().length)dismiss();
   else if(dirty.has(el))refreshList()
  }
 });
 observer.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['disabled','hidden','open','selected','label','aria-label','multiple']});
 document.addEventListener('reset',e=>requestAnimationFrame(()=>e.target.querySelectorAll('select').forEach(sync)));
 mount(document.body)
})();
