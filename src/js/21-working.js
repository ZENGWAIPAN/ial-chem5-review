// Full precision is retained to the final line. Original, fixed teaching datasets.
const calculationCases={
 Fe:['Iron by mass','0.850 g of supplement gives 250.0 cm³ of Fe²⁺ solution. A 25.0 cm³ portion is titrated with 0.00200 mol dm⁻³ MnO₄⁻ in acid. Titres in cm³ are 22.10 (rough), 21.65, 21.55 and 21.60. Use an inclusive 0.10 cm³ spread and Ar(Fe) = 55.8.',
 ['250.0 cm³ Fe²⁺','25.0 cm³ Fe²⁺','MnO₄⁻'],systems.iron.eq,[
 ['Mean accurate titre',21.60,'cm³','(21.65 + 21.55 + 21.60) / 3','Exclude the rough run. Check the range of the three accurate titres.',4],
 ['MnO₄⁻ in this titre',.002*21.6/1000,'mol','0.00200 × 0.02160','Use the concentration in the burette and convert cm³ to dm³.'],
 ['Fe²⁺ in the pipette',.000216,'mol','5 × 4.320 × 10⁻⁵','One manganate(VII) accepts five electrons.'],
 ['Fe²⁺ in the whole sample',.00216,'mol','2.160 × 10⁻⁴ × 250.0 / 25.0','The pipette sampled the iron solution, so scale the iron amount.'],
 ['Iron content by mass',.00216*55.8/.85*100,'%','2.160 × 10⁻³ × 55.8 / 0.850 × 100','Compare the mass of iron with the mass of the supplement.',3]]],
 hypo:['Diluted oxidant','10.0 cm³ of stock is diluted to 250.0 cm³. A 25.0 cm³ portion releases iodine. It requires 18.40 cm³ of 0.100 mol dm⁻³ thiosulfate. Use the supplied school analysis record only.',
 ['250.0 cm³ dilution','25.0 cm³ dilution','S₂O₃²⁻'],'ClO⁻ + 2I⁻ + 2H⁺ → Cl⁻ + I₂ + H₂O   ·   '+systems.iodine.eq,[
 ['Thiosulfate delivered',.00184,'mol','0.100 × 0.01840','Only thiosulfate comes from the burette.'],
 ['I₂ in the flask',.00092,'mol','0.001840 / 2','Two thiosulfates account for one iodine molecule.'],
 ['ClO⁻ in the entire dilution',.0092,'mol','0.000920 × 1 × 250.0 / 25.0','There is one ClO⁻ per iodine. Which solution did the pipette sample?'],
 ['Stock concentration',.92,'mol dm⁻³','0.00920 / 0.0100','Trace those particles back to the 10.0 cm³ original sample.',3]]],
 both:['Two reducing components','1.50 g impure FeC₂O₄·2H₂O gives 250.0 cm³. A warmed acidified 25.0 cm³ portion needs 23.50 cm³ of 0.0200 mol dm⁻³ manganate(VII). M = 179.8 g mol⁻¹. Assume inert impurities.',
 ['250.0 cm³ sample','25.0 cm³ sample','MnO₄⁻'],'Fe²⁺ → Fe³⁺ + e⁻   ·   C₂O₄²⁻ → 2CO₂ + 2e⁻   ·   MnO₄⁻ + 8H⁺ + 5e⁻ → Mn²⁺ + 4H₂O',[
 ['Electrons supplied per formula unit',3,'1','1 + 2','Count one Fe²⁺ and one C₂O₄²⁻. The waters have no redox role.'],
 ['MnO₄⁻ delivered',.00047,'mol','0.0200 × 0.02350','Use the burette volume in dm³.'],
 ['Formula units in the 25.0 cm³ portion',.00047*5/3,'mol','4.700 × 10⁻⁴ × 5 / 3','Three manganates use the electrons from five formula units.'],
 ['Formula units in the full sample',.00047*50/3,'mol','4.700 × 10⁻⁴ × (5 / 3) × 10','Do not round the repeating decimal first.'],
 ['Percentage purity',.00047*50/3*179.8/1.50*100,'%','4.700 × 10⁻⁴ × (5 / 3) × 10 × 179.8 / 1.50 × 100','Use the hydrated molar mass. Purity refers to the original 1.50 g.',3]]],
 reverse:['Two different solutions','1.675 g anhydrous Na₂C₂O₄ (Mᵣ = 134.0) in 250.0 cm³ supplies a 20.00 cm³ titre. It reacts with a warmed acidified sample containing 25.0 cm³ of the unknown manganate(VII).',
 ['250.0 cm³ C₂O₄²⁻','25.0 cm³ MnO₄⁻','20.00 cm³ C₂O₄²⁻'],systems.ox.eq,[
 ['Sodium ethanedioate weighed',.0125,'mol','1.675 / 134.0','Count the formula units in the whole volumetric flask.'],
 ['Ethanedioate concentration',.05,'mol dm⁻³','0.01250 / 0.2500','Use the final volume of the solution made up.'],
 ['Ethanedioate delivered',.001,'mol','0.05000 × 0.02000','Use the titre for the burette solution.'],
 ['MnO₄⁻ in the pipette',.0004,'mol','0.001000 × 2 / 5','Ethanedioate has coefficient five. Its coefficient belongs underneath.'],
 ['Original MnO₄⁻ concentration',.016,'mol dm⁻³','0.0004000 / 0.0250','The pipette and volumetric flask held different solutions. The titre is not the original sample volume.',3]]],
 remainder:['Excess and remainder','A mineral consumes part of 5.000 mmol Fe²⁺. The final mixture is made up to 100.0 cm³. A 20.00 cm³ portion needs 12.00 cm³ of 0.01000 mol dm⁻³ acidified manganate(VII). Find how much Fe²⁺ reacted.',
 ['100.0 cm³ mixture','20.00 cm³ mixture','12.00 cm³ MnO₄⁻'],systems.iron.eq,[
 ['Manganate(VII) delivered',.120,'mmol','0.01000 × 12.00','In this line mol dm⁻³ multiplied by cm³ gives mmol.'],
 ['Fe²⁺ remaining in the pipette',.600,'mmol','5 × 0.1200','The titre counts survivors.'],
 ['Fe²⁺ remaining in the full vessel',3,'mmol','0.6000 × 100.0 / 20.00','Before subtraction, put both amounts on the same volume basis.'],
 ['Fe²⁺ used by the mineral',2,'mmol','5.000 − 3.000','Subtract the total surviving amount from the amount supplied.',4]]]
};
function lineAnswer(a){
 const [,n,u,expr,,sf]=a;
 return expr+' = '+(sf?n.toPrecision(sf):n<.001?asSci(n,5):tidy(n,7))+(u==='1'?'':' '+u)
}
function workingView(x,trial){
 const [title,desc,vs,eq,lines]=calculationCases[x.case],done=x.log.length,a=lines[done];
 const step=a?'<div class="substep"><h3>'+tag('Step '+(done+1)+' / '+lines.length)+' '+fmt(a[0])+'</h3>'+li('value',a[2]==='1'?'Number only':'Quantity with unit such as '+a[2]+(a[5]?' · '+a[5]+' significant figures':' · retain extra figures'),x.value)+wrap(lb('Check this line','line','','primary'),(!trial||x.tried)?lb('Show this calculation','one'):'',!trial?lb('Uncover all steps','all'):'')+'</div>':message('Every line now has a quantity and a unit where needed. '+(x.log.some(z=>z.help)?'At least one calculation was shown. Cover the trail and try again.':'Use the chemical labels to explain the order of operations.'),'good');
 const trail=x.log.map((u,j)=>'<li><b>'+fmt(lines[j][0])+'</b> '+tag(u.help?'Model':'Checked')+'<div>'+fmt(u.input||'')+'</div>'+formula(lineAnswer(lines[j]))+'</li>').join('');
 return ls('case','Calculation',x.case,Object.entries(calculationCases).map(([k,r])=>[k,r[0]]))+'<p>'+fmt(desc)+'</p>'+
 svg(570,227,'From left to right, volumetric flask, pipette and burette. '+vs.join('. '),['flask','pipette','burette'].map((kind,i)=>glass(kind,95+190*i,7,vs[i].includes('MnO')?'purple':'#d9eae9')+txt(95+190*i,184,['Made up','Sampled','Delivered'][i],16)+txt(95+190*i,212,vs[i],16,teal,'middle',600)).join(''))+
 '<details '+(trial?'':'open')+'><summary>Reaction data</summary>'+formula(eq)+'</details>'+
 '<ol class="steps">'+trail+'</ol>'+step+lnote(x)+wrap(done?lb('Back one line','undo'):'',lb('Try again','clear'))+
 (x.attempts.length?'<details><summary>Working history · '+x.attempts.length+'</summary>'+x.attempts.map(t=>'<p>'+fmt(t)+'</p>').join('')+'</details>':'')
}
const newWork=()=>({value:'',log:[],attempts:[],tried:false});
lab('W07','Titration working','R10',{case:'Fe',...newWork()},
 ()=>['A burette is filled from a 250.0 cm³ solution. The pipette transfers 25.0 cm³ of a different solution. What can 250.0 / 25.0 tell you?',['It is not an aliquot factor for either solution','It scales the sample amount to the whole','It is the mole ratio of the reactants'],'Name both solutions before you form a volume ratio.'],
 workingView,(x,k,v,trial)=>{
 const lines=calculationCases[x.case][4],i=x.log.length,a=lines[i];
 if(k==='undo'&&i){const old=x.log.pop();x.value=old.input;x.tried=false;return}
 if(k==='clear'){Object.assign(x,newWork());return}
 if(!a)return;
 if(k==='line'){
  const [,n,unit,expr,why,sf]=a;
  const c=Chem.compare(x.value,{n:sf?+n.toPrecision(sf):n,unit,tol:sf?1e-10:Math.max(1e-12,n*.0005),sf});
  if(c.error)return sayLab(x,false,c.error);
  x.tried=true;x.attempts.push('Line '+(i+1)+' · '+x.value+' · '+c.msg);
  if(!c.ok)return sayLab(x,false,c.msg+(!c.near?' '+why:''));
  x.log.push({input:x.value,help:false});x.value='';x.tried=false;
  return sayLab(x,true,'Line '+(i+1)+' checks out. '+why)
 }
 if(k==='one'&&(!trial||x.tried)||k==='all'&&!trial){
  for(let j=i;j<(k==='all'?lines.length:i+1);j++)x.log.push({input:j===i?x.value:'',help:true});
  x.value='';x.tried=false
 }
},(x,k)=>{if(k==='case')Object.assign(x,newWork())});
