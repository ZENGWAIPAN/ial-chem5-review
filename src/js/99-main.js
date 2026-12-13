let redrawing=false,restoreY=null,scrollTimer;
function openDrawer(key,title,content){
 clearTimeout(scrollTimer);
 if(!history.state?.drawer){
  const pos={page:path,y:scrollY};
  history.replaceState(pos,'',location.href);
  history.pushState({...pos,drawer:key},'',location.href)
 }
 showDialog(title,content);
 $('#dialog').dataset.drawer=key
}
function restoreDrawer(){
 const state=history.state;
 if(!state?.drawer||state.page!==path||lock)return;
 if(state.drawer==='menu')actions.menu();
 else if(parts[0]==='lesson'&&parts[1]===state.drawer)actions.lessonMenu(state.drawer)
}
// Back closes an open navigation drawer before leaving the lesson. Following
// a link replaces that transient entry, so Back returns straight to the text.
window.addEventListener('popstate',()=>{
 const d=$('#dialog');
 if(d.dataset.drawer&&!history.state?.drawer){delete d.dataset.drawer;d.close()}
 if(history.state?.drawer&&!d.open)restoreDrawer()
});
$('#dialog').addEventListener('close',()=>{
 const d=$('#dialog');
 if(!d.open&&d.dataset.drawer){
  delete d.dataset.drawer;
  if(history.state?.drawer)history.back()
 }
});
function header(){
 const root=parts[0],top=[['home','Learn'],['practise','Practise'],['past','Past papers'],['review','Review']];
 const section=['q','mock','mix','mocks'].includes(root)?'practise':['paper'].includes(root)?'past':['settings','plan'].includes(root)?'review':['lesson','chapter','spec','read','lab','map','cp','sheet'].includes(root)?'home':root;
 const menu=top.map(([k,label])=>link(label,k,section===k?'current':'',section===k?'aria-current="page"':'')).join('');
 return '<div class="topbar">'+link('<svg width="36" height="36" viewBox="0 0 36 36" aria-hidden="true"><path d="M3 13h28l-7-7M33 23H5l7 7" fill="none" stroke="currentColor" stroke-width="2.7"/><circle cx="5" cy="23" r="3.8" fill="#a54925"/></svg><span>Reaction Notes<small>WCH15/01 · Independent study</small></span>','home','brand')+
 '<nav class="desktop" aria-label="Main">'+menu+'</nav><div class="tools row">'+link(icon('book')+'<span>Data Booklet</span>','data','book','aria-label="Data Booklet"')+link(icon('search',22),'search','square','aria-label="Search"')+btn(icon('menu',24),'menu','','square mobile','aria-label="Menu"')+'</div></div>'
}
actions.menu=()=>openDrawer('menu','Navigate','<nav class="navdialog">'+[['home','Learn'],['practise','Practise'],['past','Past papers'],['review','Review'],['data','Data Booklet'],['plan','Study plan'],['settings','Back up progress']].map(([h,s])=>link(s,h)).join('')+'</nav>');
function footer(){
 return '<div class="bottom">'+tag('Reaction Notes · '+D.version)+'<p>Independent study material for Pearson Edexcel IAL Chemistry WCH15/01. Unaffiliated with Pearson.</p>'+
 wrap(link('Sources','sources'),link('Study plan','plan'),link('Progress &amp; backup','settings'),link('Practical work','practicals'),link('Search','search'))+'<p class="caption">'+(saved?'Progress is local to this browser. Keep a backup before changing files or devices.':'Memory only · download a backup before leaving.')+'</p></div>'
}
routes.print=([kind,id,other])=>{
 if(!prints[kind])return '';
 return '<div class="printing"><div class="print-tools">'+btn(icon('print')+' Print or save PDF','print','','primary')+btn('Back','goBack','','quiet')+relatedPrints(kind,id)+'</div>'+prints[kind](id,other)+'</div>'
};
actions.goBack=()=>previous?history.back():route('home');
function markWideTables(){for(const el of $$('.table-wrap'))el.toggleAttribute('data-wide',el.scrollWidth>el.clientWidth+2)}
window.addEventListener('resize',markWideTables);
document.addEventListener('toggle',e=>{if(e.target.tagName==='DETAILS'&&e.target.open)markWideTables()},true);
function render(same=false){
 redrawing=same;
 const page=Object.hasOwn(routes,parts[0])?routes[parts[0]]:null,main=$('#main');activeLab='';
 const html=page?.(parts.slice(1));
 const isPrint=parts[0]==='print';
 document.body.dataset.route=parts[0];document.body.classList.toggle('exam-active',!!lock);
 if(!same||lock||isPrint){$('#header').innerHTML=isPrint||lock?'':header();$('#foot').innerHTML=isPrint||lock?'':footer()}
 storageNotice();
 main.innerHTML=html||'<div class="reading"><h1>We couldn’t find that page</h1><p>Check the address or return to the course.</p>'+link('All chapters','home','btn primary')+'</div>';
 if(!isPrint){
  addFigureViews(main);
  // Explicit zero also keeps disclosures in the tab order with reduced
  // keyboard navigation in WebKit. Never assign a positive tab index.
  for(const el of $$('summary:not([tabindex])',main))el.tabIndex=0
 }
 markWideTables();
 const title=$('h1',main)?.innerText||$('h2',main)?.innerText||'WCH15/01';
 document.title=title.slice(0,90)+' · Reaction Notes';
 if(!same){
  main.focus({preventScroll:true});const y=restoreY;restoreY=null;scrollTo(0,y||0);
  if(parts[0]==='lesson'&&parts[3]&&y==null){
   const target=document.getElementById((parts[2]==='model'?'teach-':'check-')+parts[3]);
   if(target){target.focus({preventScroll:true});target.scrollIntoView({block:'start'})}
  }
  if(parts[0]==='search')$('[data-field="search:q"]')?.focus({preventScroll:true});
 }
 redrawing=false
}
function navigate(){
 const newPath=location.hash.slice(1)||'home';
 if(newPath==='main'){$('#main').focus();return}
 delete $('#dialog').dataset.drawer;
 if($('#dialog').open)$('#dialog').close();
 $('#dialog').replaceChildren();$('#spoken').textContent='';
 clearTimeout(scrollTimer);
 previous=path;path=normalPage(newPath);parts=path.split('/');lock=false;
 if(typeof examGuard==='function')examGuard();
 if(path&&history.state?.page===path&&restoreY==null)restoreY=history.state.y;
 render(false);restoreDrawer();save()
}
document.addEventListener('keydown',e=>{
 if((e.key==='Enter'||e.key===' ')&&e.target.matches('svg [role="button"][data-act]')){
  e.preventDefault();if(!e.repeat)actions[e.target.dataset.act]?.(e.target.dataset.v,e.target,e)
 }
});
document.addEventListener('click',e=>{
 const a=e.target.closest('a');
 if(a&&a.hash==='#main'){e.preventDefault();$('#main').focus();return}
 if(a?.getAttribute('href')?.startsWith('#')){
  if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0)return;
  if($('#dialog').dataset.drawer&&history.state?.drawer){
   e.preventDefault();
   if(a.hash==='#'+path){actions.close();return}
   delete $('#dialog').dataset.drawer;
   $('#dialog').close();
   history.replaceState({page:normalPage(a.hash.slice(1)),y:0},'',a.hash);
   navigate();return
  }
  if($('#dialog').open)$('#dialog').close();
  history.replaceState({page:path,y:scrollY},'',location.href);
  if(a.hash==='#'+path){e.preventDefault();render(false)}
 }
 const b=e.target.closest('button[data-act],svg [role="button"][data-act]');
 if(!b||b.disabled)return;
 const f=actions[b.dataset.act];if(f)f(b.dataset.v,b,e)
});
for(const evt of ['input','change'])document.addEventListener(evt,e=>{
 const el=e.target;if(!el.dataset?.field)return;
 const [k,...rest]=el.dataset.field.split(':');
 if(evt==='change'&&el.type!=='file')return;
 if(evt==='input'&&el.type==='file')return;
 if(el.matches('.picker select'))el.nextElementSibling.dataset.label=el.selectedOptions[0]?.text||'';
 const v=el.type==='checkbox'?el.checked:el.value;
 fields[k]?.(rest.join(':'),v,el,evt);deferSave()
});
window.addEventListener('scroll',()=>{
 clearTimeout(scrollTimer);scrollTimer=setTimeout(()=>{
  if(history.state?.drawer)return;
  if(S.cursor?.path===path){S.cursor.y=scrollY;deferSave()}
  history.replaceState({page:path,y:scrollY},'',location.href)
 },180)
},{passive:true});
window.addEventListener('hashchange',navigate);
window.addEventListener('pagehide',()=>{if(S.cursor?.path===path)S.cursor.y=scrollY;save()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)save()});
history.scrollRestoration='manual';
S=loadState();navigate();
