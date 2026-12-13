// Candidate sheets never render a saved response, a key, a flag or a topic reference.
function emptyLines(n,drawing=false){
 if(drawing)return '<div class="drawBlank" style="min-height:'+(n*8.7)+'mm" aria-label="Drawing space"></div>';
 return '<div class="writeBlank" aria-label="Writing space">'+Array.from({length:n},()=>'<div></div>').join('')+'</div>'
}
function candidateItem(q,p){
 return '<section class="candidateItem" data-part="'+q.number+'"><div class="paperText">'+testPrompt(q,p)+'<b>['+q.marks+']</b></div>'+
 (q.options?'<ol class="answerBubbles" type="A">'+q.options.map(o=>'<li>'+fmt(o.text)+'</li>').join('')+'</ol>':emptyLines(q.lines,q.drawing))+'</section>'
}
function examCover(p,answers=false){
 return '<section class="examCover">'+tag('Reaction Notes · WCH15/01 · '+(answers?'Answers and marking':'Candidate paper'))+'<h1>Chemistry<br>'+esc(p.title)+'</h1><h2>Transition metals and organic nitrogen chemistry</h2><p class="intro">Redox · Transition metals · Arenes · Organic nitrogen compounds · Organic synthesis</p>'+
 (answers?'<p><b>For use after submission.</b> Match the evidence to the candidate’s script. The mark allocations and exemplars are teaching guidance for this original paper.</p>':'<div class="nameLine">Name</div><div class="nameLine">Date</div>')+
 table([['Section','Response','Marks'],['A','Multiple choice',p.score.A],['B','Written answers and calculations',p.score.B],['C','A connected investigation',p.score.C],['Total',p.minutes+' minutes',p.total]],'Paper structure')+
 (answers?'<h3>How to mark</h3><p>Each numbered point is worth one mark. Credit equivalent correct reasoning. Count a method once. A later valid step may earn credit from a stated earlier value if the chemistry remains meaningful. Do not punish the same numerical slip repeatedly.</p><p>For the six-mark response, the final two points require explicit links in the argument. A list alone cannot earn them. A blank script can score zero only after you have checked it. Keep unfinished marks separate. This paper contains '+p.maths+' marks for mathematical demand.</p>':
 '<h3>Instructions</h3><p>Answer every part. Write clearly in black ink and show all working, units and appropriate precision. Use a calculator. In Section A, mark one box for each part. Cross through any option you change.</p><p>Aim to spend at most 20 minutes on Section A. Use the reference data at the back when asked to consult the Data Booklet. These selected tables are sufficient for this paper.</p><p>Use the space provided. If you need extra paper, label each continuation with its question and part. Check any flags before you finish.</p>')+
 '<p class="caption">Independent practice material for Pearson Edexcel International Advanced Level Chemistry. This is an original mock examination. All experimental records are simulated.</p></section>'
}
function pageHeading(p,s){return '<div class="examRule"><b>'+esc(p.title)+'</b><span>'+esc(s)+'</span></div>'}
function candidateGroup(p,g,qs,first){
 const intro=first?groupIntro(g,p,true):'<h2>Question '+g.n+' <small>continued</small></h2>';
 return '<section class="candidateGroup">'+intro+(!first&&g.table&&qs.some(q=>q.part==='d')?table(g.table,'Data repeated for convenience'):'')+qs.map(q=>candidateItem(q,p)).join('')+'</section>'
}
function mockCandidate(p){
 const chunks={1:{11:[2,3],12:[2,2],13:[2,2],14:[3],15:[2],16:[2,2,2]},2:{11:[1,2],12:[2,2],13:[3],14:[3],15:[2],16:[2,2,2]}};
 let pages=examCover(p);
 for(let i=0;i<p.groups.length;i++){
  const g=p.groups[i];
  if(g.section==='A'){
   const next=p.groups[i+1],both=next?.section==='A';
   pages+='<section class="candidatePage aChoices">'+pageHeading(p,'Section A · Choose one option per part')+candidateGroup(p,g,g.parts,true)+(both?candidateGroup(p,next,next.parts,true):'')+'</section>';
   if(both)i++;
  }else{
   let at=0;
   for(const size of chunks[p.id][g.n]){
    const qs=g.parts.slice(at,at+size);
    pages+='<section class="candidatePage">'+pageHeading(p,'Section '+g.section+' · Question '+g.n)+candidateGroup(p,g,qs,at===0)+'</section>';at+=size
   }
  }
 }
 return pages+'<div class="endPaper">End of questions · Check your responses</div>'+printBook()
}
function markingContent(p){
 let last='';
 return p.groups.map(g=>{
 const a=g.section!==last;last=g.section;
 return (a&&p.full?'<div class="schemeHead">'+pageHeading(p,'Section '+last+' · '+p.score[last]+' marks')+'</div>':'')+
 g.parts.map((q,i)=>'<section class="keyItem" data-part="'+q.number+'">'+(i===0&&g.fig?drawPic(g.fig):'')+'<h2>'+esc(p.full?'Question '+g.n+'('+q.part+')':'Question '+g.n)+' <small>['+q.marks+']</small></h2>'+
 (p.full?'':'<p>'+fmt(q.prompt)+'</p>'+drawPic(q.fig)+partText(q))+examKey(q,null,true)+
 '<p class="caption keyRefs">'+fmt('Revisit '+q.lesson+' · '+q.spec.join(', '))+(q.maths?' · '+nm(q.maths)+' for mathematics':'')+'</p></section>').join('')
 }).join('')
}
prints.test=id=>{
 const p=EX[id];if(!p)return '';
 const mix=p.full?'':pageHeading(p,'Practice without answers')+'<h1>'+esc(p.title)+'</h1><p>Allow '+p.minutes+' minutes if timed. Answer all '+p.parts.length+' questions for '+nm(p.total)+'. Choose one option for each multiple-choice question.</p>'+
 p.groups.map(g=>'<div class="mixedItem"><h3>Question '+g.n+'</h3>'+candidateItem(g.parts[0],p)+'</div>').join('');
 return '<article class="printTest">'+(p.full?mockCandidate(p):mix)+'</article>'
};
prints.scheme=id=>{
 const p=EX[id];if(!p)return '';
 if(runFor(id)?.status==='paused')return '<h1>Attempt paused</h1><p>Finish your attempt before opening this marking guide.</p>'+link('Return to the paper',examURL(p),'btn');
 return '<article class="printTest scheme">'+(p.full?examCover(p,true):'<h1>'+esc(p.title)+'</h1><h2>Answers and marking</h2>')+markingContent(p)+'</article>'
};
prints.script=id=>{
 const e=lookupRun(id);if(!e||e.status!=='submitted')return '';const p=EX[e.paper];
 return '<article class="printTest">'+pageHeading(p,day(new Date(e.createdAt))+' · '+clockInfo(e))+'<h1>My script</h1>'+scoreSummary(p,e)+p.groups.map(g=>groupIntro(g,p,true)+g.parts.map(q=>{
  const r=examAt(e,q);
  return '<section class="yourScript"><h3>'+q.number+' · '+partResult(q,r)+'</h3>'+testPrompt(q,p)+entryCopy(q,r)+'</section>'
 }).join('')).join('')+'</article>'
};
