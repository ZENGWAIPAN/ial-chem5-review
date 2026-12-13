function diagnosticNeeds(){
 const a=S.ui.diag||[];
 return D.diagnostic.filter((d,i)=>a[i]&&a[i]!=='0').sort((x,y)=>Number(a[D.diagnostic.indexOf(x)]==='u')-Number(a[D.diagnostic.indexOf(y)]==='u'))
}
const diagnosticLink=d=>btn('90-second refresher','bridge',d.bridge,'small')+link('Apply in '+d.lesson,goLesson(d.lesson,'model'),'textlink');
function diagnosticReport(){
 const records=S.ui.diag||[],attempted=records.filter(Boolean).length,gaps=diagnosticNeeds();
 const recommended=[...gaps,...D.diagnostic.filter(d=>!gaps.includes(d))].slice(0,Math.min(4,Math.max(2,gaps.length)));
 return '<div class="reading">'+tag('Starting points · '+attempted+' responses')+'<h1>What would help next?</h1><p>'+(gaps.length?'Try one short refresher where a decision felt uncertain. You can come back for the others.':'Here are two optional links to the opening lessons. There is no need to repeat a decision you can already explain.')+'</p>'+
 recommended.map(d=>{
 const i=D.diagnostic.indexOf(d),a=records[i],b=D.bridges[d.bridge];
 return '<section class="testCorrection">'+tag(d.id+' · '+(a==='u'?'Unsure':!a?'Optional':a==='0'?'Recall check':'A decision to revisit'))+'<h3>'+esc(b.title)+'</h3><p>'+fmt(d.why)+'</p>'+wrap(diagnosticLink(d))+'</section>'
 }).join('')+
 wrap(link('Start with redox '+arrow,goLesson('R01'),'btn primary'),link('Plan a session','plan','btn'),btn('Try the check again','diagnoseAgain','','quiet'))+
 '<h2>All your decisions</h2>'+D.diagnostic.map((d,i)=>'<details><summary>'+d.id+' · '+esc(D.bridges[d.bridge].title)+'</summary><p>'+fmt(d.prompt)+'</p><p><b>Your response</b> · '+fmt(records[i]==='u'?'I’m not sure':d.options[+records[i]]||'Skipped')+'</p><p>'+fmt(d.why)+'</p>'+wrap(diagnosticLink(d))+'</details>').join('')+'</div>'
}
routes.diagnostic=()=>{
 const i=S.ui.diagIndex||0,d=D.diagnostic[i];
 if(!d||S.ui.diagDone)return diagnosticReport();
 const response=S.ui.diag?.[i],list=shuffle(d.options.map((label,j)=>[String(j),label]),d.id);list.push(['u','I’m not sure yet']);
 if(!redrawing&&i>0)setCursor(path,'Starting check · decision '+(i+1)+' of '+D.diagnostic.length);
 return '<div class="reading">'+link(back+' Learn','home','textlink')+'<div class="between">'+tag('Optional starting check')+link('Skip to the first lesson '+arrow,goLesson('R01'),'textlink')+'</div><h1>What do you remember?</h1>'+
 (i===0?'<p>Fifteen short decisions. Use “I’m not sure yet” to find a useful starting point. Nothing here locks a lesson or contributes to a score.</p>':'')+
 '<div class="diagLine"><progress aria-label="Questions reached" value="'+(i+1)+'" max="15"></progress><span>'+(i+1)+' / 15</span></div><h2 class="stem">'+fmt(d.prompt)+'</h2>'+
 choices(list,'diagPick',i+':',response)+
 (response?'<div id="diagReply" tabindex="-1">'+message('<strong>'+(response==='0'?'That fits. ':response==='u'?'A starting point. ':'Look again. ')+'</strong>'+fmt(d.why),response!=='0'&&response!=='u'?'bad':'good')+
 wrap(btn(i===14?'See your starting points':'Next decision '+arrow,'diagNext','','primary'),response!=='0'?btn('Take a refresher','bridge',d.bridge,'quiet'):'')+'</div>':'')+
 wrap(i?btn(back+' Previous','diagPrev','','quiet'):'',!response?btn('Skip this one','diagNext','','quiet'):'',i?btn('Finish with these answers','diagFinish','','quiet'):'')+'</div>'
};
actions.diagPick=v=>{
 const [i,key]=v.split(':'),a=S.ui.diag||(S.ui.diag=Array(D.diagnostic.length).fill(''));
 if(a[i]){speak('Your first decision is recorded. Try the check again from the results page.');return}
 a[i]=key;setCursor(path,'Starting check · decision '+(+i+1)+' of 15',scrollY);refresh('#diagReply',true);speak(D.diagnostic[i].why)
};
actions.diagNext=()=>{S.ui.diagIndex=(S.ui.diagIndex||0)+1;if(S.ui.diagIndex>=D.diagnostic.length)return actions.diagFinish();save();render(false)};
actions.diagPrev=()=>{S.ui.diagIndex=Math.max(0,(S.ui.diagIndex||0)-1);save();render(false)};
actions.diagFinish=()=>{S.ui.diagDone=true;setCursor('diagnostic','Starting check · suggested refreshers');save();render(false)};
actions.diagnoseAgain=()=>showDialog('Repeat the starting check?','<p>This replaces the fifteen starting decisions. Your course answers and progress are unchanged.</p>'+wrap(btn('Start again','diagReset','','primary'),btn('Keep these decisions','close')));
actions.diagReset=()=>{actions.close();delete S.ui.diag;delete S.ui.diagDone;delete S.ui.diagIndex;setCursor('diagnostic','Starting check');save();render(false)};
