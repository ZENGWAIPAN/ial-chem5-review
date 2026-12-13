const bookInfo={
 E:['Electrode potentials',10,'Standard reductions relative to the standard hydrogen electrode. State symbols are omitted here.'],
 IR:['Infrared',7,'Selected stretching absorptions. The two ends of each interval are given in descending order.'],
 NMR:['NMR',8,'Selected regions read approximately from the chart, relative to TMS at δ 0. Solvent and environment can move a signal. These rounded guides are not hard cut-offs.']
};
const bookQuiz={
 E:['Which row takes vanadium from +4 to +3 in acid?',10,'The formula VO²⁺ contains one oxide O and has charge +2, so V is +4. Check the subscript as well as the charge. The row for VO₂⁺ starts from +5.','M06'],
 IR:['A compound known to be a ketone has a carbonyl band at 1715 cm⁻¹. Which ketone row fits?',9,'1715 cm⁻¹ lies within the alkyl ketone interval. The acid range also includes it, so the independent identification as a ketone matters.','S02'],
 NMR:['Find the best row for a carbon signal at δ 205.0.',12,'Use the ¹³C part of the table for this shift. Both an aldehyde and a ketone remain possible. Seek a proton signal near δ 9–10 to test an aldehyde assignment.','S03']
};
function bookTable(k){
 const [title,p,note]=bookInfo[k];
 return '<section class="bookdata"><h3>'+title+' <small>· p. '+p+'</small></h3><p class="caption">'+note+'</p>'+table(D.reference[k],title,'refTable')+'</section>'
}
let bookTab='E',bookPick={};
const bookBadges=(current,act)=>tabs(Object.entries(bookInfo).map(([k,v])=>[k,v[0]]),act,current);
function examData(){
 return bookBadges(bookTab,'booktab')+bookTable(bookTab)+'<p class="caption">Selected data from Pearson IAL Chemistry, Issue 1, March 2019. Use the values in a question where supplied.</p>'+btn('Return to paper','close','','primary')
}
actions.booktab=k=>{
 const d=$('#dialog');bookTab=k;
 if(!d.open)showDialog('Data Booklet',examData());
 else{const first=lastFocus;showDialog('Data Booklet',examData());lastFocus=first;d.scrollTop=0;$('[data-act="booktab"][data-v="'+k+'"]',d)?.focus({preventScroll:true})}
 markWideTables()
};
actions.bookPick=v=>{const [k,s]=v.split(':');bookPick[k]=+s;refresh('#bookVerdict')};
actions.bookClear=k=>{delete bookPick[k];refresh('#bookQuiz')};
actions.bookPage=k=>route('data/'+k);
routes.data=([s])=>{
 const k=Object.hasOwn(bookInfo,s)?s:'E',[task,target,why,lesson]=bookQuiz[k],page=bookInfo[k][1],v=bookPick[k],chosen=v===target;
 const ask='<div class="checkpoint" id="bookQuiz"><h2>Find a row</h2><p>'+task+'</p>'+select('bookquiz:'+k,'Choose an entry',v||'',[['','Select a row'],...D.reference[k].slice(1).map((r,i)=>[i+1,r[0]])])+
  '<div id="bookVerdict">'+(v?message((chosen?'<strong>That’s the row.</strong> ':'<strong>Check the row.</strong> Your entry gives '+fmt(D.reference[k][v][1])+'. ')+why,chosen?'good':'bad')+wrap(btn('Try again','bookClear',k),link('See the lesson',goLesson(lesson))):'')+'</div></div>';
 return '<div class="reading"><div class="between">'+tag('Reference · available offline')+btn(back+' Return','goBack','','quiet')+'</div><h1>Data Booklet</h1><p>A clean booklet is supplied for this exam. Practise finding the right part of a table here. Where the question provides a value, use that value.</p>'+
  bookBadges(k,'bookPage')+bookTable(k)+ask+'<p>Selections checked against the Pearson Edexcel IAL Chemistry Data Booklet, Issue 1, March 2019. The full charts and additional data are in the original.</p>'+wrap(external('Open page '+page+' online',D.links.book+'#page='+page),link('Print selected data','print/data'),link('Source notes','sources'))+'</div>'
};
fields.bookquiz=(k,v)=>{if(v)actions.bookPick(k+':'+v);else actions.bookClear(k)};
function printBook(){return '<div class="bookPrint"><h2>Reference data</h2>'+bookTable('E')+'<p class="caption">Selected values from the Pearson IAL Chemistry Data Booklet, Issue 1, March 2019. Use question values where given.</p></div><div class="bookPrint">'+bookTable('IR')+bookTable('NMR')+'</div>'}
prints.data=printBook;
