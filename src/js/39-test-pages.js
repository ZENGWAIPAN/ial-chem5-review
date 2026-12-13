const nm=(n,s='mark')=>n+' '+s+(n===1?'':'s');
const sitTitle=p=>p.full?'Original mock · '+p.title:'Practice set · '+p.title;
function testActions(p,e=runFor(p.id)){
 if(e&&e.status==='running')return link('Continue '+arrow,examURL(p,'work'),'btn primary');
 if(e&&e.status==='paused')return btn('Resume '+arrow,'resumeTest',p.id,'primary');
 const out=e?link(examStats(p,e).open?'Continue marking':'Review this attempt',runURL(p,e),'btn primary'):'';
 return out+btn(e?'Retake timed':'Start timed '+arrow,'beginTest',p.id+':clock',e?'':'primary')+btn('Untimed practice','beginTest',p.id+':free',e?'quiet':'')
}
function mockCard(p){
 const e=runFor(p.id),s=e&&examStats(p,e);
 return '<article class="paperCard">'+tag(p.full?'Original mock · '+p.minutes+' minutes':nm(p.total)+' · '+p.minutes+' minutes')+'<h2>'+link(esc(p.title),examURL(p))+'</h2><p>'+(p.full?Object.entries(p.score).map(([k,n])=>'Section '+k+' · '+n).join(' &nbsp; / &nbsp; '):p.groups.length+' questions · timed or untimed')+'</p>'+
 (e?'<p class="caption">'+(e.status==='submitted'?s.earned+' / '+s.marked+' marked · '+s.pending+' pending':clockInfo(e)+' · '+e.status)+'</p>':'')+wrap(link(e?'Open attempt '+arrow:'View instructions '+arrow,examURL(p),'btn primary'),link('Paper copy','print/test/'+p.id,'btn quiet'))+'</article>'
}
routes.mocks=()=>'<div class="wide">'+link(back+' Practise','practise','textlink')+'<h1>Mock papers</h1><p class="intro">Two complete papers. Choose a quiet stretch of 105 minutes or work in shorter practice sessions.</p><div class="paperGrid">'+D.mocks.map(p=>mockCard(EX[p.id])).join('')+'</div><p>Each paper is original practice for WCH15/01. You will need a calculator, paper for structures and a pen. The reference tables work offline. All scores are raw marks. No grade or UMS prediction is made.</p></div>';
function examStart(p){
 const e=runFor(p.id),old=otherRuns(p);
 const status=e?.status==='paused'?message('Paused for practice · '+clockInfo(e)+'. Your responses are still here.'):e?scoreSummary(p,e):'';
 const print=wrap(link(icon('print')+' Candidate paper','print/test/'+p.id,'btn'),link('Answers &amp; marking','print/scheme/'+p.id,'btn'),link('Reference tables','data'));
 return '<div class="reading">'+link(back+(p.full?' Mock papers':' Practise'),p.full?'mocks':'practise','textlink')+'<div class="testFront">'+tag(p.full?'WCH15/01 · Independent mock':'Mixed practice')+'<h1>'+esc(p.title)+'</h1><div class="testTotal"><span><b>'+p.total+'</b> marks</span><span><b>'+p.minutes+'</b> minutes</span></div>'+status+wrap(testActions(p,e))+'</div>'+
 (p.full?'<h2>Before you start</h2>'+table([['Section','Task','Marks'],['A','Choose one option for each part',p.score.A],['B','Show working and explain your reasoning',p.score.B],['C','Use the evidence in an unfamiliar setting',p.score.C]],'Section weights')+'<p>Answer every part. Aim to spend at most 20 minutes on Section A. Keep your calculator and drawing paper nearby. The Data Booklet button opens selected reference data.</p>':'<p>These questions come from your practice bank. You may recognise some of them. Work from memory before checking the guide. Record any drawings on paper.</p>')+
 '<p>A timed attempt runs while this tab is closed or in the background. You can pause for practice. Refreshing keeps the same clock. Answers lock at submission or when time expires.</p><p>Only online choices are marked automatically. Mark your written work, paper responses and blanks afterwards using the guide. You can leave marking unfinished.</p><p class="caption">'+(saved?'This device can currently save changes. Use one tab for this attempt.':'This browser cannot save changes. Keep this tab open and download a backup before leaving.')+'</p>'+
 (e?.status==='paused'?'<p>Opening the marking guide during a practice pause would reveal the answers. Submit this attempt before opening its guide.</p>'+wrap(link('Candidate paper','print/test/'+p.id,'btn')):'<h2>Work on paper</h2>'+print)+
 (old.length?'<h2>Earlier attempts</h2>'+old.map(o=>'<p>'+link(day(new Date(o.createdAt))+' · '+clockInfo(o)+' · '+examStats(p,o).pending+' marks pending',runURL(p,o))+'</p>').join(''):'')+'</div>'
}
function groupIntro(g,p,print=false){
 return '<section class="testPassage"><div class="between">'+tag(p.full?'Section '+g.section:'Practice')+'<span class="mark">'+nm(g.marks)+'</span></div><'+(print?'h2':'h1')+'>Question '+g.n+'</'+(print?'h2':'h1')+'>'+
 (g.context?'<p>'+fmt(g.context)+'</p>':'')+(g.table?table(g.table,'Question '+g.n+' data'):'')+drawPic(g.fig)+'</section>'
}
function testPrompt(q,p){
 return '<div class="testStem">'+(p.full?'<b>('+q.part+')</b> ':'')+fmt(q.prompt)+partText(q)+drawPic(q.fig)+'</div>'
}
function groupJump(p,e){
 const groups=p.groups;
 const sectionList=(p.full?['A','B','C']:['Test']).map(k=>'<div class="jumpRow"><b>'+(p.full?esc(k):'')+'</b>'+groups.map((g,i)=>{
  if(g.section!==k)return '';
  const count=g.parts.filter(q=>didAnswer(examAt(e,q))).length,flag=g.parts.some(q=>examAt(e,q).flag);
  return btn('<b>'+g.n+(flag?icon('flag',13):'')+'</b><small data-g-status="'+i+'">'+count+' / '+g.parts.length+'</small>','gotoTest',''+i,'jump '+(i===e.index?'here ':'')+(count===g.parts.length?'complete':''),'aria-label="Question '+g.n+(flag?', flagged':'')+'" '+(i===e.index?'aria-current="step"':''))
 }).join('')+'</div>').join('');
 const st=examStats(p,e);
 return '<aside class="groupJump"><div class="between"><b>Questions</b><small data-sit-count>'+st.answers+' / '+p.parts.length+' answered</small></div>'+sectionList+wrap(btn('Review flags · '+st.flags,'testMap','','small'),btn('Submit','submitAsk','','small'))+'<p class="caption">'+(saved?'Stored locally as you work.':'Memory only. Stay in this tab.')+'</p></aside>'
}
function examPart(q,p,e){
 const r=examAt(e,q);
 const inputs=q.options?choices(q.options.map(o=>[o.id,o.text]),'testChoice',q.id+':',r.answer):area('testText:'+q.id,q.drawing?'Answer or a note of your drawing':'Answer and working',r.answer||'',Math.min(9,q.lines||5),'maxlength="12000" spellcheck="false"');
 return '<section class="examPart" tabindex="-1" id="part-'+q.id+'"><div class="between"><span class="mark">'+nm(q.marks)+'</span>'+
 btn(icon('flag',17)+(r.flag?'Flagged':'Flag'),'testFlag',q.id,'small '+(r.flag?'raised':'quiet'),'aria-pressed="'+!!r.flag+'" aria-label="Flag part '+q.number+'"')+'</div>'+testPrompt(q,p)+inputs+
 '<div class="answerFoot">'+ticking('testPaper:'+q.id,'Answered on paper',!!r.paper)+select('testSure:'+q.id,'Confidence (optional)',r.confidence||'',[['','Choose'],['sure','Confident'],['unsure','Unsure'],['guess','A guess']])+'</div></section>'
}
function examWork(p,e){
 const i=e.index,g=p.groups[i],last=i===p.groups.length-1,st=examStats(p,e);
 if(!redrawing)setCursor(examURL(p,'work'),p.title+' · Question '+g.n,scrollY);
 return '<div class="examBar"><div class="wide between"><div class="timeGroup"><span>'+esc(p.full?p.title:'Test')+'</span><strong id="examClock" role="timer">'+clockText(e.timed?remaining(e):elapsed(e))+'</strong><span>'+(e.timed?'left':'spent')+'</span></div>'+
 '<div class="examTools">'+btn(icon('book',18)+'<span class="bookWord">Data Booklet</span>','booktab',bookTab,'small','aria-label="Data Booklet"')+btn('Map','testMap','','small')+btn('Pause<span class="pauseWord"> for practice</span>','pauseAsk','','small')+btn('Submit','submitAsk','','small selected')+'</div></div></div>'+
 '<div class="wide examShell"><div class="examMain">'+
 '<div class="between sitStrip"><small>Question '+(i+1)+' of '+p.groups.length+'</small><small data-sit-count>'+st.answers+' / '+p.parts.length+' answered</small></div>'+
 groupIntro(g,p)+g.parts.map(q=>examPart(q,p,e)).join('')+
 '<div class="between turnPage">'+(i?btn(back+' Previous','gotoTest',String(i-1)):'<span></span>')+(last?btn('Review answers','testMap')+btn('Submit paper','submitAsk','','primary'):btn('Next question '+arrow,'gotoTest',String(i+1),'primary'))+'</div></div>'+groupJump(p,e)+'</div>'
}
function examRoute([id,stage,archive]){
 const p=EX[id];if(!p)return '';
 const e=archive?S.history.find(e=>e.paper===id&&e.id===archive):runFor(id);
 if(!e||!stage)return examStart(p);
 if(stage==='work'&&e.status==='running')return examWork(p,e);
 if(e.status==='submitted')return stage==='mark'?examMark(p,e):examReport(p,e);
 return examStart(p)
}
routes.mock=routes.mix=examRoute;
