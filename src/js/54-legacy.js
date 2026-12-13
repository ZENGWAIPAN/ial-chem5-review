// The two original HTML files contain only these objective identifiers.
// Recognise explicit true flags. Do not infer an old scoring scheme.
const oldChecklist=[
 ['R01','I can follow electron transfer and balance half-equations in acid or alkali.'],
 ['R02','I can define a standard electrode potential and describe the hydrogen reference.'],
 ['R03','I can draw a measurement with a metal, a gas or two dissolved ions, including the bridge and meter.'],
 ['R04','I can write a cell diagram and work out E°cell for the stated direction.'],
 ['R05','I can distinguish thermodynamic feasibility from an observable rate.'],
 ['R05','I can relate E°cell to ΔS°total and ln K at fixed temperature and electron count.'],
 ['R06','I can test a disproportionation using two reduction potentials.'],
 ['R10','I can follow manganate(VII) and iodine titrations and estimate measurement uncertainty.'],
 ['R07','I can write both fuel-cell half-equations in either medium and assess the energy source.']
];
function recallChecklist(){
 return '<details data-keep="objectives"><summary>Redox checklist · nine decisions</summary><p>Tick a statement when you could explain it aloud. This records your own judgement separately from your question scores.</p>'+
 oldChecklist.map(([lesson,title],i)=>'<div class="objective">'+ticking('ui:objective'+(i+1),title,S.ui['objective'+(i+1)])+link(lesson,goLesson(lesson,'model'),'textlink')+'</div>').join('')+'</details>'
}
function legacyFlags(){
 const list=new Set();
 try{
  const keys=Object.keys(localStorage).filter(k=>/^ialchem5:(?:(?:m1|module1|redox):)?o[1-9]$/.test(k));
  for(const key of keys)if(['1','true'].includes(localStorage.getItem(key)))list.add(+key.slice(-1))
 }catch{}
 return [...list].sort()
}
function legacyPanel(){
 if(!legacy)return '';
 const ids=legacyFlags();
 return '<section><h2>Earlier checklist</h2><p>Earlier chemistry data was detected in this browser. Only explicit ticks for the nine redox objectives can be recognised. No scores or reading status are inferred. The original entries stay untouched.</p>'+
 (ids.length?'<p>Select the entries you recognise.</p><div id="oldFlags">'+ids.map(n=>'<label class="tick"><input type="checkbox" value="'+n+'"><span>'+esc(oldChecklist[n-1][1])+'</span></label>').join('')+'</div>'+btn('Copy selected ticks','legacyTicks'):'<p>No compatible ticks found.</p>')+'</section>'
}
actions.legacyTicks=()=>{
 let n=0;
 for(const el of $$('#oldFlags input:checked'))if(legacyFlags().includes(+el.value)){S.ui['objective'+el.value]=true;n++}
 settingsNote=n+' checklist entries copied. Your reading and question records are unchanged.';refresh('#settingsMessage')
};
