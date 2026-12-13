function chapterList(){
 return '<section id="chapters"><div class="between"><h2>The five chapters</h2>'+link('Specification index '+arrow,'spec','textlink')+'</div><ol class="chapters">'+D.topics.map((t,i)=>{
 const ids=lookup(t.code),r=ids.filter(id=>S.read[id]).length;
 return ids.length?'<li><span class="chapno">0'+(i+1)+'</span><div>'+tag('Topic '+t.num+(t.cp.length?'   /   CP '+t.cp.join(' · '):''))+'<h3>'+link(t.name,'chapter/'+t.code)+'</h3><p><strong class="chapter-ask">'+fmt(t.question)+'</strong> '+fmt(t.goal)+'</p></div><div class="chapstat">'+r+' of '+ids.length+' read<progress aria-label="'+esc(t.name)+' read" max="'+ids.length+'" value="'+r+'"></progress></div>'+link(arrow,'chapter/'+t.code,'square','aria-label="Open '+esc(t.name)+'"')+'</li>':''
 }).join('')+'</ol></section>'
}
function front(){
 let choice=S.ui.preview,hidden=!choice,load=!!S.ui.homeLoad,flip=!!S.ui.homeFlip;
 return '<section class="hero"><div class="lead">'+tag('01   /   Redox equilibria')+
 '<h1>Which way will the electrons move?</h1><p>Two half-cells. One wire. When you connect a load, which metal will supply the electrons?</p>'+
 '<div class="preview-actions">'+[['zn','Zn → Cu'],['cu','Cu → Zn'],['unsure','I’m not sure yet']].map(([v,t])=>btn(t,'preview',v,choice===v?'selected':'','aria-pressed="'+(choice===v)+'"')).join('')+'</div>'+
 (!hidden?message(choice==='zn'?'Yes. Zinc atoms lose electrons. Cu²⁺ ions accept them at the copper surface.':choice==='cu'?'That would make Cu²⁺ ions at the copper strip. Here Cu²⁺ gains electrons. Look for the metal with the lower reduction potential.':'Compare the two numbers. The more positive reduction potential belongs to Cu²⁺/Cu. Zinc supplies the electrons.',choice==='cu'?'bad':'good'):'')+
 '<div class="hero-cta">'+link('Start with the cell '+arrow,goLesson('R01'),'btn primary')+link('Check what I remember','diagnostic','textlink')+'</div></div>'+
 '<figure class="heroart"><div class="between"><span>Fig. 01 &nbsp; / &nbsp; Zn and Cu</span><span class="instrument-state">'+(load?'Under load':'Open circuit')+'</span></div>'+cellArt(cell('Zn','Cu',flip,load),hidden)+
 (hidden?'<figcaption>Standard conditions · Predict a direction to uncover the reading.</figcaption>':wrap(btn('Reverse leads','homeFlip','','small'),btn(load?'Open circuit':'Connect a load','homeLoad','','small'),btn(icon('reset')+' Reset','homeReset','','small quiet'))+'<figcaption>'+(load?'Electrons go from Zn to Cu. The bridge carries ions.':(flip?'Red on Zn. ':'Red on Cu. ')+'Almost no current flows through the meter.')+'</figcaption>')+'</figure></section>'
}
actions.preview=v=>{track('preview',v);refresh('.hero .note');speak($('.hero .note').innerText+' '+homeReading())};
const homeReading=()=>$('.heroart svg.diagram')?.getAttribute('aria-label')||'';
actions.homeFlip=()=>{S.ui.homeLoad=false;S.ui.homeFlip=!S.ui.homeFlip;refresh();speak(homeReading())};
actions.homeLoad=()=>{S.ui.homeLoad=!S.ui.homeLoad;refresh();speak(homeReading())};
actions.homeReset=()=>{for(const k of ['preview','homeLoad','homeFlip'])delete S.ui[k];refresh();$('.preview-actions button')?.focus({preventScroll:true});speak('Cell reset. Make another prediction.')};
function resume(){
 const c=S.cursor,id=c.path.split('/')[1],l=L[id]||L[Q[id]?.lesson]||L[c.path.startsWith('cp/')?D.cp[id]?.lesson:labs[id]?.lesson],n=Object.keys(S.reviews).filter(due).length;
 return '<section class="resume">'+tag('Continue studying'+(l?'   /   '+l.id:''))+'<h1>'+fmt(c.label)+'</h1><p>'+(l?fmt(l.title)+' · about '+l.min+' min for the lesson':'Pick up your last task.')+'</p>'+
 wrap(btn('Continue '+arrow,'resume','','primary'),link(n?n+' due for review':'Review my work','review','btn'),btn('Revisit the opening cell','intro','','quiet'))+'</section>'
}
actions.resume=()=>{restoreY=S.cursor.y;route(S.cursor.path)};
actions.intro=()=>{S.ui.showIntro=!S.ui.showIntro;refresh('.hero')};
routes.home=()=>'<div class="home">'+(S.cursor?resume():'')+(!S.cursor||S.ui.showIntro?front():'')+'<nav class="stepsnav" aria-label="Study routes">'+planModes.map(([k,t])=>link(t,'plan/'+k)).join('')+(S.plans.session?link('Saved session','plan/'+S.plans.session.mode):'')+'</nav>'+chapterList()+
 '<div class="pathways">'+link('All practical models '+arrow,'labs','textlink')+link('How earlier units connect '+arrow,'map','textlink')+link('Plan a study session '+arrow,'plan','textlink')+link('About WCH15/01 '+arrow,'sources','textlink')+'</div></div>';
function learnList(code,current=''){
 return '<ol class="learnlist">'+lookup(code).map(id=>'<li>'+link('<small>'+id+'</small><span>'+fmt(L[id].title)+'</span>'+(S.read[id]?icon('check',16):''),goLesson(id),current===id?'here':'',current===id?'aria-current="page"':'')+'</li>').join('')+'</ol>'
}
routes.chapter=([code])=>{
 const t=topicFor(code),ids=lookup(code);if(!t||!ids.length)return '';
 return '<div class="reading">'+link(back+' All chapters','home','textlink')+'<p>'+tag('Topic '+t.num)+'</p><h1>'+t.name+'</h1><p class="intro">'+t.question+'</p><p>'+t.goal+'</p>'+wrap(link('Begin '+(ids.find(id=>!S.read[id])||ids[0])+arrow,goLesson(ids.find(id=>!S.read[id])||ids[0]),'btn primary'),link('Read continuously','read/'+code,'btn'))+
 '<ol class="topiclist">'+ids.map(id=>'<li>'+link(tag(id)+'<span>'+fmt(L[id].title)+'</span><small>'+L[id].min+' min · '+lessonStatus(id)+'</small>'+arrow,goLesson(id))+'</li>').join('')+'</ol>'+chapterEnd(code)+'</div>'
};
function nextChapter(code,full=false){
 const t=D.topics[D.topics.findIndex(a=>a.code===code)+1],id=t&&lookup(t.code)[0];
 if(!id)return '<div class="onward">'+tag('Across all five chapters')+wrap(link('Choose a mock paper '+arrow,'mocks','btn'),link('Explore past questions','past','textlink'))+'</div>';
 return '<div class="onward">'+tag('Next chapter   /   Topic '+t.num)+(full?'<h3>'+fmt(t.question)+'</h3>':'')+wrap(link(id+' · '+t.name+' '+arrow,goLesson(id),'btn'))+'</div>'
}
function chapterEnd(code){
 const t=topicFor(code);
 return '<section class="end"><h2>What changes the method?</h2>'+table([['When you see…','Change your next step'],...lookup(code).map(id=>L[id].method)])+
 '<h3>From memory</h3>'+(code==='R'?recallChecklist():'')+lookup(code).map(id=>'<details><summary>'+fmt(L[id].ask)+'</summary><p>'+fmt(L[id].reason)+'</p>'+link('Revisit '+id,goLesson(id),'textlink')+'</details>').join('')+
 wrap(link('Mixed test '+arrow,'mix/'+code,'btn primary'),link('One-page review','sheet/'+code,'btn'),link('Cross-chapter routes','map/'+code,'btn'),t.cp.filter(n=>D.cp[n]).map(n=>link('CP'+n,'cp/'+n,'btn')).join(''))+nextChapter(code,true)+'</section>'
}
function blocks(l,anchor=''){
 let rows=[],body='',ix=0;
 const goal=D.checks[anchor]?.places?.find(o=>o.lesson===l.id);
 function heading(text){
  const h='<h2>'+fmt(text)+'</h2>';
  if(++ix!==goal?.ix)return h;
  return '<div class="passage-here" tabindex="-1" id="teach-'+anchor+'">'+link('Spec '+anchor+' · Attempt the check '+arrow,checkLink(anchor,l.id),'smalltext')+h+'</div>'
 }
 function flush(){if(rows.length)body+=table(rows,l.title);rows=[]}
 for(const [k,t] of l.blocks){
  if(k==='%'){rows.push(t.split('|'));continue}
  flush();
  body+=k==='#'?heading(t):k==='='?formula(t):k==='*'?message(fmt(t)):k==='^'?drawPic(t):'<p>'+fmt(t)+'</p>'
 }
 flush();return body
}
function binary(key,question,yes,no,explain,notSure=true){
 const val=S.ui[key],arr=shuffle([['yes',yes],['no',no]],key);
 if(notSure)arr.push(['unsure','I’m not sure yet']);
 return '<div class="decision"><h2 class="stem">'+fmt(question)+'</h2>'+choices(arr,'decide',key+':',val)+(val?message('<b>'+(val==='yes'?'That fits. ':val==='no'?'Check this step. ':'Start here. ')+'</b>'+fmt(explain),val==='no'?'bad':val==='yes'?'good':''):'')+'</div>'
}
actions.decide=v=>{
 const [k,val]=v.split(':');track(k,val);
 if(k.startsWith('fix')){const b=D.bridges[k.slice(3)];return showBridge(b)}
 const here=k.startsWith('bridge')?'.bridge .decision .note':'.lesson-body>.decision .note';
 refresh(here);speak($(here)?.innerText||'Recorded')
};
function showBridge(b){
 const el=$('#dialog'),key='fix'+b.id;
 const html='<p>'+fmt(b.body)+'</p>'+binary(key,b.second,b.right,b.wrong,b.reason,false)+btn('Return to my work '+arrow,'close','','primary');
 if(!el.open)showDialog(b.title,html);else{el.innerHTML='<h2 id="dialogTitle">'+fmt(b.title)+'</h2>'+html;el.querySelector('.note')?.scrollIntoView({block:'nearest'});el.querySelector('[data-act="close"]').focus({preventScroll:true})}
}
actions.bridge=id=>{delete S.ui['fix'+id];showBridge(D.bridges[id])};
function bridge(l){
 const b=D.bridges[l.bridge],k='bridge'+l.id,v=S.ui[k];
 return '<section class="bridge">'+tag('Quick recall')+binary(k,b.q,b.yes,b.no,v==='yes'?b.match:b.nudge)+
 (v!=='yes'&&v?btn('Take a 90-second refresher','bridge',b.id,'small'):'')+'</section>'
}
function worked(l,full=false){
 const k='step'+l.id,n=full?l.steps.length+1:Number(S.ui[k]||0);
 return '<section class="worked" id="worked'+(full?'-'+l.id:'')+'">'+tag('Worked example   /   '+l.id)+'<h2 class="stem">'+fmt(l.example)+'</h2>'+(l.id==='R08'?volumeLesson(full):l.id==='S03'?drawPic('peaks'):l.id==='N01'?drawPic('readAmide'):'')+
 (!full?area('ui:example'+l.id,'What would you write first?',S.ui['example'+l.id],2):'')+
 '<ol class="steps">'+l.steps.slice(0,n).map(x=>'<li>'+fmt(x)+'</li>').join('')+'</ol>'+
 (n>l.steps.length?'<div class="final-line"><h3>What I would write</h3><p>'+fmt(l.exam)+'</p></div>':'')+
 (full?'':'<div id="stepactions">'+wrap(n?btn(back+' Back one line','step',l.id+':-1','quiet'):'',n<=l.steps.length?btn((!n?'See the first decision':n===l.steps.length?'See the exam answer':'Next line')+' '+arrow,'step',l.id+':1','primary'):'',n<=l.steps.length?btn('Show all','step',l.id+':all','quiet'):'')+'</div>')+'</section>'
}
actions.step=v=>{
 const [id,dir]=v.split(':'),k='step'+id,old=Number(S.ui[k]||0),last=L[id].steps.length+1;
 const n=S.ui[k]=dir==='all'?last:Math.min(last,Math.max(0,old+Number(dir)));
 refresh();
 const lines=$$('#worked .steps>li'),final=$('#worked .final-line'),actions=$('#stepactions');
 const current=(dir==='all'?lines[old]:null)||final||lines.at(-1)||actions;
 const r=current.getBoundingClientRect(),bottom=actions.getBoundingClientRect().bottom;
 if(r.top<16||r.bottom>innerHeight-20||dir==='all'||(bottom>innerHeight&&bottom-r.top<innerHeight-48))current.scrollIntoView({block:'start'});
 if(current!==actions&&(dir==='all'||final||bottom-r.top>innerHeight-40)){
  current.tabIndex=-1;current.focus({preventScroll:true})
 }else if(!actions.contains(document.activeElement))$('.primary, button:last-child',actions)?.focus({preventScroll:true});
 setCursor(path,'Worked example · '+L[id].title,scrollY);
 speak(current===actions?'First line hidden':current.innerText)
};

function checkLink(id,lesson){
 return goLesson(lesson||D.checks[id].places?.[0].lesson||D.refs.find(r=>r.id===id).lessons[0],'checks')+'/'+id
}
function explainLinks(c){
 return c.places?.map(o=>link(o.lesson+' · '+fmt(o.title),goLesson(o.lesson,'model')+'/'+c.id,'read-passage')).join('')||''
}
function followCheck(c){
 const k=c.more;if(!k)return '';
 if(c.id.startsWith('20.5('))return wrap(link('Compare the practical records '+arrow,'lab/W19/'+c.id),k!=='W19'?link('Practise · '+k+' '+arrow,goQ(k),'textlink'):'');
 if(labs[k])return link('Try '+k+' · '+fmt(labs[k].name)+' '+arrow,'lab/'+k);
 if(k.startsWith('CP'))return link('Core practical '+k.slice(2)+' '+arrow,'cp/'+k.slice(2));
 return link((Q[k].source==='past'?'Past paper · ':'Practise · ')+k+' '+arrow,goQ(k))
}
function specCheck(id,full=false){
 const c=D.checks[id];if(!c)return '';
 const p=D.refs.find(p=>p.id===id),k='check'+id;
 const head=tag('Spec '+id)+'<h3>'+fmt(p.title)+'</h3>';
 if(full)return '<section class="checkpoint full-check">'+head+'<p><b>Example</b> · '+fmt(c.sample)+'</p><p><b>'+fmt(c.ask)+'</b></p>'+c.evidence.map(t=>'<p>'+fmt(t)+'</p>').join('')+compareFigures(id)+(c.tip?'<p class="caption">'+fmt(c.tip)+'</p>':'')+'</section>';
 const example='<details class="check-example"><summary>See a short example</summary><p>'+fmt(c.sample)+'</p>'+explainLinks(c)+'</details>';
 const answer='<h3 class="check-prompt">'+fmt(c.ask)+'</h3>'+area('ui:'+k,'My reasoning',S.ui[k],2);
 const key='<details class="check-evidence"><summary>Compare reasoning</summary><p class="caption">Tick the points you included. These checks are unmarked.</p>'+c.evidence.map((t,i)=>ticking('ui:'+k+'-'+i,t,S.ui[k+'-'+i])).join('')+compareFigures(id)+(c.tip?'<p class="check-tip">'+fmt(c.tip)+'</p>':'')+followCheck(c)+'</details>';
 return '<section class="checkpoint" tabindex="-1" id="check-'+id+'">'+tag('Spec '+id)+answer+example+key+'</section>'
}
function lessonParts(l){
 return [['start','Predict'],['model','Explain'],...l.labs.filter(k=>labs[k]).map((k,i)=>[k,l.labs.length>1?k:'Lab']),['example','Worked example'],['guide','First step'],['try','Unaided'],['exit','Exit question']]
}
function lessonExit(l,submitted){
 const forward=submitted?'<h3>Carry this forward</h3><p>'+fmt(l.next)+'</p>':'';
 const last=l.id===lookup(l.id).at(-1);
 return '<div class="end">'+forward+ticking('read:'+l.id,'I have read this lesson',S.read[l.id])+'<p class="caption">Reading and solving independently are recorded separately.</p>'+(last?nextChapter(l.id[0]):'')+'</div>'
}
function coreLesson(l,step,anchor){
 const b=D.bridges[l.bridge],k='predict'+l.id;
 if(step==='start')return '<p class="intro">'+fmt(l.ask)+'</p>'+choices([...shuffle([['yes',l.yes],['no',l.no]],l.id),['unsure','I’m not sure yet']],'decide',k+':',S.ui[k])+
 (S.ui[k]?'<div class="decision">'+message(fmt(l.reason),S.ui[k]==='no'?'bad':S.ui[k]==='yes'?'good':'')+'</div>'+bridge(l):'<p class="caption">Make a prediction, or go straight to the explanation. This decision is unmarked.</p>');
 if(step==='model')return drawPic(l.fig)+blocks(l,anchor)+(l.cp&&D.cp[l.cp]?link('Core practical '+l.cp+' '+arrow,'cp/'+l.cp,'btn'):'');
 if(step==='example')return worked(l);
 if(l.labs.includes(step))return labPage(step,true);
 if(step==='checks')return l.refs.map(id=>specCheck(id)).join('');
 const i=['guide','try','exit'].indexOf(step),q=Q[l.practice[i]];
 if(!q)return '';
 if(i===0&&!openDraft(q).submitted){
  const d=openDraft(q);d.helped=true;
  if(!d.hint){d.hint=1;d.hintLog=[now()]}
 }
 return (i===0?'<h3>Make the first decision</h3><p>'+fmt(q.hints[0])+'</p>':'')+question(q,true)+(l.id==='R08'&&i===1&&openDraft(q).submitted?followTitre():'')+(i===2?lessonExit(l,openDraft(q).submitted):'')
}
fields.read=(id,v)=>{S.read[id]=v;refresh()};
actions.focusMode=()=>{S.ui.focus=!S.ui.focus;refresh()};
actions.lessonMenu=id=>openDrawer(id,topicFor(id).name,learnList(id,id));
routes.lesson=([id,step='start',anchor])=>{
 const l=L[id];if(!l)return '';
 const t=topicFor(id),steps=lessonParts(l),i=steps.findIndex(([k])=>k===step),afterId=order[order.indexOf(id)+1];
 const resume=['guide','try','exit'].includes(step)?Q[l.practice[['guide','try','exit'].indexOf(step)]]:null;
 if(!redrawing){
  S.ui['seen'+id]=true;
  if(resume)updateQuestionCursor(resume);else setCursor(path,anchor&&l.refs.includes(anchor)?'Spec '+anchor+' · '+(step==='checks'?D.checks[anchor].ask:l.title):(step==='start'?l.ask:l.title+' · '+(steps[i]?.[1]||'Checks')),0);
 }
 const here=goLesson(id),next=steps[i+1],prev=steps[i-1];
 return '<div class="lesson-layout '+(S.ui.focus?'focus':'')+'"><aside>'+link(back+' '+t.name,'chapter/'+t.code,'textlink')+learnList(id,id)+link('One-page review','sheet/'+t.code,'textlink')+'</aside>'+
 '<article class="lesson"><div class="between">'+tag(id+'   /   '+t.name)+'<div class="row tools">'+btn(icon('menu')+' Lessons','lessonMenu',id,'quiet small showmobile')+btn(S.ui.focus?'Show sidebar':'Focus','focusMode','','small quiet showdesk')+link(icon('print')+' Print lesson','print/lesson/'+id,'btn quiet small')+'</div></div>'+
 '<h1>'+fmt(l.title)+'</h1><div class="meta">'+icon('clock',16)+' '+l.min+' min · '+l.spec.map(s=>link('Spec '+s,'spec/'+s)).join(' · ')+'</div>'+
 '<nav class="stepsnav" aria-label="Lesson steps">'+[...steps,['checks','Spec checks']].map(([k,v])=>link(v,goLesson(id,k),k===step?'here':'',k===step?'aria-current="step"':'')).join('')+'</nav>'+
 '<div class="lesson-body">'+coreLesson(l,step,anchor)+'</div><nav class="stepfoot" aria-label="Continue studying">'+
 (prev?link(back+' '+prev[1],goLesson(id,prev[0]),'textlink'):link(back+' Chapter','chapter/'+id[0],'textlink'))+
 (step==='checks'?link('Return to lesson',here,'btn'):next?link(next[1]+' '+arrow,goLesson(id,next[0]),'btn primary'):afterId&&afterId[0]===id[0]?link('Next · '+afterId+' '+arrow,goLesson(afterId),'btn primary'):link('Review this chapter '+arrow,'chapter/'+id[0],'btn primary'))+
 '</nav></article></div>'
};
function continuous(id){const l=L[id];return '<article class="longlesson">'+tag(id)+'<h1>'+fmt(l.title)+'</h1><p class="intro">'+fmt(l.ask)+'</p>'+drawPic(l.fig)+blocks(l)+worked(l,true)+l.refs.map(i=>specCheck(i,true)).join('')+'<p>'+fmt(l.next)+'</p></article>'}
prints.lesson=id=>continuous(id);
routes.read=([code])=>'<div class="reading">'+link(back+' Chapter','chapter/'+code,'textlink')+lookup(code).map(id=>continuous(id)+link('Practise '+id+' '+arrow,goLesson(id,'guide'),'btn')).join('')+'</div>';
routes.spec=([point])=>'<div class="reading">'+tag('YCH11 · 2018 course')+'<h1>Specification index</h1><p>The official numbers stay separate from the teaching sequence. Use a check to test one precise decision.</p>'+
 (point?link(back+' All points','spec','textlink'):'')+D.points.filter(p=>!point||p.id===point).map(p=>'<section class="spec-point"><h3>'+fmt(p.id+' · '+p.title)+'</h3><p class="caption">Printed p. '+p.page+'</p>'+
 (p.parts.length?p.parts:[p]).map(r=>D.checks[r.id]?'<div class="spec-row">'+(p.parts.length?'<b>'+fmt(r.id+' · '+r.title)+'</b>':'')+explainLinks(D.checks[r.id])+link('Check '+r.id+' '+arrow,checkLink(r.id),'spec-check-link')+'</div>':'').join('')+'</section>').join('')+'</div>';
