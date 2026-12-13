const officialMaterial=[
 ['subject','Qualification and updates','Pearson Edexcel International Advanced Level Chemistry, YCH11. First teaching September 2018.'],
 ['spec','Specification · Unit 5','Issue 1, September 2017. Printed pp. 58–69 cover the unit. See the appendices on mathematics, commands and use of a clean Data Booklet, pp. 92–99.',60],
 ['book','Data Booklet','Issue 1, March 2019. The lookup exercises use IR on p. 7, NMR on p. 8 and standard electrode potentials on p. 10.',7],
 ['guide','Teacher practical guide','July 2018. PDF pp. 23–25 and 28–31 support the practical examples and qualitative observations.',23],
 ['sample','Sample assessment materials','Use these to explore the format. They are excluded from the past-paper collection.',167],
 ['past','Pearson past papers','If a document moves, select International Advanced Level Chemistry, then WCH15/01 and the named series.']
];
function registerItem(id){
 const e=D.editions[id],data=D.papers.filter(p=>p.key===id);
 return '<details><summary>'+esc(e.name)+' · '+data.length+' guides</summary><p>WCH15/01 · section marks '+(['J22','W23','O23'].includes(id)?'20, 51 and 19':'20, 50 and 20')+'</p>'+
 wrap(external('Paper',e.qp.url),external('Mark scheme',e.ms.url),external('Examiner report',e.er.url))+
 data.map(p=>'<div class="sourceLine">'+link(esc(p.id+' · Q'+p.number+' · '+nm(p.marks)),goQ(p.id),'textlink')+'<small>Part and scheme checked · '+esc(p.checked)+'</small>'+paperLinks(p)+'</div>').join('')+'</details>'
}
routes.sources=()=>'<div class="reading">'+link(back+' Learn','home','textlink')+'<h1>About this course</h1>'+tag('YCH11   /   WCH15/01   /   Unit 5')+
 '<h2>Transition Metals and Organic Nitrogen Chemistry</h2><p>Reaction Notes is independent study material. The specification sets the scope. For a past-paper question, follow the conditions in that paper and the matching mark scheme. An examiner report describes a particular sitting. It cannot promise the same question or mark allocation next time.</p>'+
 '<section class="finishBox"><h3>What to expect in the exam</h3><p>Answer every question in 105 minutes for 90 raw marks. At least 18 marks involve mathematics at Level 2 or above. A clean Data Booklet is provided. Practise finding the right row, then check the sign and unit.</p><p>Section A contains multiple-choice parts. Aim to spend at most 20 minutes here. Section B combines written responses and calculations. Section C applies chemistry in a contemporary context.</p></section>'+
 '<p>Both original mock papers use 20, 50 and 20 marks, as in June 2023, January 2024 and June 2024. Other papers in the register have a different split. The 20 marks in Section A can be grouped into larger questions.</p>'+
 wrap(link('Specification index','spec','btn'),link('Data Booklet practice','data','btn'),link('Mock papers','mocks','btn'))+
 '<h2>Official documents</h2><p>Links marked with '+icon('ext',16)+' open online in a new tab. Your work stays in this browser. Where the reader ignores the page number, count the cover as PDF page 1.</p>'+
 officialMaterial.map(([id,title,desc,page])=>'<section class="sourceLine"><h3>'+external(title,D.links[id]+(page?'#page='+page:''))+'</h3><p>'+esc(desc)+'</p></section>').join('')+
 '<h2>Past-paper register</h2><p>'+D.papers.length+' verified guides across '+Object.keys(D.editions).length+' series, including '+D.papers.filter(p=>p.depth==='deep').length+' extended analyses. Each has a separate original transfer problem with full data for offline use. The original Pearson documents belong to their publisher and are linked only.</p>'+
 ['J22','W23','J23','O23','W24','J24','O25'].map(registerItem).join('')+
 '<h2>How to use the evidence</h2><p>Our teaching diagrams, worked answers, simulated readings, topic labels and suggested ways into a question are independent interpretations. A marking concession on one part is local to that item. Where a printed line is ambiguous we explain the calculation in its guide. An absent report entry means we make no specific attribution for that part.</p>'+
 '<p>Consult the question before substituting a value from a reference table. Conditions, states and rounding instructions can change. For example, a table value for solid iodine is distinct from the colour you observe during a titration.</p>'+
 '<p>The practical simulations support supervised study. Your teacher’s risk assessment and local laboratory instructions govern any practical work.</p>'+
 wrap(link('Find a paper','past','btn'),link('Practical evidence','practicals','btn'),link('How earlier units connect','map','textlink'))+'</div>';
