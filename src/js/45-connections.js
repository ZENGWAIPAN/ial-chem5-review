routes.commands=([word='Explain'])=>{
 const d=D.commands.find(c=>c.word===word);if(!d)return '';
 return '<div class="reading">'+link(back+' Practise','practise','textlink')+'<h1>One cell, eleven questions</h1><p>Read the verb before you decide how much to write. These are practice prompts and teaching checks. A specific mark scheme may ask for different details.</p>'+
 select('verb:word','Change the command',word,D.commands.map(c=>c.word))+'<p>'+fmt(d.guide)+'</p><figure class="plate">'+cellArt(cell('Zn','Cu'),true)+'<figcaption>Standard cell at 298 K. Red lead on copper, black on zinc. The meter reading is covered.</figcaption></figure><h2 class="stem">'+fmt(d.prompt)+'</h2>'+
 area('ui:cmd'+word,d.word==='Draw'?'Draw on paper and note the key labels':'My answer',S.ui['cmd'+word]||'',3)+
 '<details><summary>Compare with a concise answer</summary><p>'+fmt(d.answer)+'</p>'+(d.word==='Draw'?cellArt(cell('Zn','Cu',false,true)):'')+d.evidence.map((v,i)=>ticking('ui:cmd'+word+i,v,S.ui['cmd'+word+i])).join('')+'</details><h3>When the question changes direction</h3><p>In “Which observation does <b>not</b> distinguish these compounds?”, test both compounds against each observation. Keep the shared result. In “All of the following are true <b>except</b>…”, find the false statement. A single unfamiliar word is a reason to slow down.</p>'+
 wrap(btn('Find '+word.toLowerCase()+' questions','verbBank',word),link('Use the cell','lab/W01','btn'),link('Mock papers','mocks','textlink'))+'</div>'
};
fields.verb=(k,v)=>route('commands/'+v);
actions.verbBank=v=>{clearBank();S.ui.bet='all';S.ui.bCmd=v;S.ui.bMode='study';save();route('practise')};
const trails=[
 ['RM','Will reduction go all the way?','Use a separate potential for each handover.',['R04','Test the sign for a written direction.'],['M07','Stop at Cr³⁺ and inspect the next couple.'],['P18','Change the reducing agent in June 2024 Q14(c)(i).']],
 ['AN','Where is the electron pair?','The same overlap that stabilises benzene can tie up an amine lone pair.',['A01','See the six parallel p orbitals.'],['N02','Check what can overlap with the ring.'],['N02X1','Decide which of two nitrogens accepts H⁺.']],
 ['RMS','What did the sample really contain?','Track the unreacted amount before using a mass.',['R10','Distinguish the original excess from the remainder.'],['M11','Compare isolated and theoretical product.'],['S08X1','Test whether an impurity can consume reagent too.']],
 ['MNS','How much does one observation prove?','Two candidates can survive a positive test. Choose a measurement that could rule one out.',['M08','Follow a precipitate into excess reagent.'],['N08','Plan a test on a fresh portion.'],['S03X2','Combine chemical tests with the full proton pattern.']],
 ['SAN','Can you carry a carbon through a route?','Follow the group that remains attached to the carbonyl carbon.',['S04','Find the carbon carrying OH after work-up.'],['A03','Distinguish alkylation and acylation by checking for oxygen.'],['N03W1','Decide which reactions create a bond from carbon to nitrogen.']]
];
const prior=[['Unit 1','Electron arrangements, particles and equations',['config','redox','ions','moles','mass']],['Unit 2','Bond polarity and organic reactions',['pairs','electrophile','groups','enthalpy']],['Unit 3','Planning, measuring and separating',['practical','sign','solvent']],['Unit 4','Equilibria, energy, evidence and stereochemistry',['equilibrium','entropy','stereo','spectra']]];
function crossLinks(filter=''){
 return trails.filter(([tags])=>!filter||tags.includes(filter)).map(([,title,sub,...stops])=>'<section class="trail"><h2>'+esc(title)+'</h2><p>'+esc(sub)+'</p><ol class="pathStops">'+stops.map(([id,t])=>{
  const l=L[id],href=l?goLesson(id,'model'):goQ(id);return '<li>'+link(tag(id)+'<span>'+fmt(t)+'</span>'+arrow,href)+'</li>'
 }).join('')+'</ol></section>').join('')
}
routes.map=([filter])=>'<div class="wide mapPage">'+link(back+' All chapters','home','textlink')+'<h1>Connections</h1><p class="intro">Follow the same decision through different questions. Each stop opens a lesson or a fresh challenge.</p>'+
 wrap(link('All routes','map','btn small '+(!filter?'selected':'')),D.topics.map(t=>link('Topic '+t.num,'map/'+t.code,'btn small '+(filter===t.code?'selected':''))).join(''))+crossLinks(filter)+
 '<section class="reading"><h2>What came before?</h2><p>These short refreshers revisit ideas used across earlier units. The groupings are a study route. Each brings you back to an application in Unit 5.</p>'+
 prior.map(([unit,s,keys])=>'<details><summary>'+esc(unit+' · '+s)+'</summary>'+keys.map(k=>{
  const d=D.diagnostic.find(x=>x.bridge===k)||{lesson:order.find(id=>L[id].bridge===k)};
  return '<h3>'+esc(D.bridges[k].title)+'</h3><p>'+fmt(D.bridges[k].q)+'</p>'+wrap(btn('Revisit this idea','bridge',k,'small'),link(d.lesson+' · '+esc(L[d.lesson].title),goLesson(d.lesson),'textlink'))
 }).join('')+'</details>').join('')+
 '<h3>Practical evidence</h3><p>Bring forward the way you recorded volumes, compared readings and defended an improvement in Unit 3. The same habits support practical analysis in Unit 6.</p>'+wrap(link('Six core practicals','practicals','btn'),link('Check a decision','lab/W19','btn'),link('Starting check','diagnostic','textlink'))+'</section></div>';
