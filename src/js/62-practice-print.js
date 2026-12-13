// A clean copy and a marking copy use the lesson's existing three tasks.
// Neither print renderer reads a response or writes to the progress record.
function lessonSet(id,answers){
 const tasks=L[id].practice.map(k=>Q[k]);
 return '<article class="lesson-set">'+tag('WCH15/01   /   '+id+'   /   '+nm(tasks.reduce((sum,q)=>sum+q.marks,0)))+
  '<h1>'+(answers?'Answers &amp; marking':'Practice without answers')+'</h1>'+
  (answers?'<p>Use your first answer. Allow equivalent chemistry and give one mark per point. For a multiple-choice item, use the letter on this copy.</p>':'')+
  tasks.map(q=>paperQ(q,answers)).join('')+'</article>'
}
prints.practice=id=>lessonSet(id,false);
prints.marking=id=>lessonSet(id,true);
function relatedPrints(kind,id){
 const options=['lesson','practice','marking'].includes(kind)?
  [['lesson','Print lesson'],['practice','Practice without answers'],['marking','Answers &amp; marking']]:
  ['question','key'].includes(kind)?[['question','Practice without answers'],['key','Answers &amp; marking']]:[];
 return options.filter(([k])=>k!==kind).map(([k,t])=>link(t,'print/'+k+'/'+id,'btn small')).join('')
}
