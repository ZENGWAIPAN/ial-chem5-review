const vans=[['VO₂⁺','yellow',5],['VO²⁺','blue',4],['V³⁺','green',3],['V²⁺','violet',2]];
const chromeStates={
 orange:['Cr₂O₇²⁻','orange',6,'Acidic'],yellow:['CrO₄²⁻','yellow',6,'Alkaline'],
 green:['Cr³⁺','green',3,'Acidic reduction mixture'],blue:['Cr²⁺','blue',2,'Acidic, protected from air'],
 solid:['Cr(OH)₃','green',3,'Limited OH⁻'],dark:['[Cr(OH)₆]³⁻','dark green',3,'Excess OH⁻']
};
const chromiumMoves={
 orange:{base:['yellow','Cr₂O₇²⁻ + 2OH⁻ ⇌ 2CrO₄²⁻ + H₂O','OH⁻ removes acid. Cr stays at +6.'],zinc:['green','Cr₂O₇²⁻ + 14H⁺ + 3Zn → 2Cr³⁺ + 7H₂O + 3Zn²⁺','+1.33 − (−0.76) = +2.09 V. Six electrons reach two Cr atoms.']},
 yellow:{acid:['orange','2CrO₄²⁻ + 2H⁺ ⇌ Cr₂O₇²⁻ + H₂O','Each chromium stays at +6. The number of chromium atoms per ion changes.']},
 green:{zinc:['blue','2Cr³⁺ + Zn → 2Cr²⁺ + Zn²⁺','−0.41 − (−0.76) = +0.35 V. This is a second reduction.'],base:['solid','Cr³⁺ + 3OH⁻ → Cr(OH)₃(s)','Precipitation after deprotonation. The oxidation number stays +3.']},
 blue:{air:['green','4Cr²⁺ + O₂ + 4H⁺ → 4Cr³⁺ + 2H₂O','+1.23 − (−0.41) = +1.64 V. Oxygen can undo the last reduction.']},
 solid:{base:['dark','Cr(OH)₃(s) + 3OH⁻ ⇌ [Cr(OH)₆]³⁻','The amphoteric hydroxide dissolves in excess base. Cr stays at +3.'],acid:['green','Cr(OH)₃(s) + 3H⁺ → Cr³⁺ + 3H₂O','The solid also dissolves in acid.']},
 dark:{peroxide:['yellow','2[Cr(OH)₆]³⁻ + 3H₂O₂ → 2CrO₄²⁻ + 2OH⁻ + 8H₂O','Peroxide is reduced in alkaline solution. Cr loses three electrons per atom.'],acid:['solid','[Cr(OH)₆]³⁻ + 3H⁺ → Cr(OH)₃(s) + 3H₂O','Limited acid removes excess hydroxide. Continue with acid to dissolve the precipitate.']}
};
const cycleCases={
 contact:{name:'Contact process',first:'2V₂O₅ + 2SO₂ → 2SO₃ + …',second:'2V₂O₄ + O₂ → …',a:'2V₂O₄',b:'2V₂O₅',wrong:['V₂O₄','2V₂O₃'],species:['2V₂O₅','2V₂O₄','O₂','2SO₃'],cancel:[0,1],net:'2SO₂ + O₂ → 2SO₃',role:'cat',why:'The solid oxide catalyst returns to V(V) after oxygen reoxidises V(IV). Both oxides cancel. The gases react at a surface in this model.'},
 iron:{name:'Iron carrier',first:'S₂O₈²⁻ + 2Fe²⁺ → 2SO₄²⁻ + …',second:'2Fe³⁺ + 2I⁻ → I₂ + …',a:'2Fe³⁺',b:'2Fe²⁺',wrong:['Fe³⁺','2Fe'],species:['2Fe³⁺','2SO₄²⁻','2I⁻','2Fe²⁺'],cancel:[0,3],net:'S₂O₈²⁻ + 2I⁻ → 2SO₄²⁻ + I₂',role:'cat',why:'The iron starts as Fe²⁺, passes through Fe³⁺ and is regenerated in solution. The separate encounters involve oppositely charged ions.'},
 manganese:{name:'Ethanedioate',first:'2MnO₄⁻ + 16H⁺ + 8Mn²⁺ → 8H₂O + …',second:'10Mn³⁺ + 5C₂O₄²⁻ → 10CO₂ + …',a:'10Mn³⁺',b:'10Mn²⁺',wrong:['8Mn²⁺','5Mn³⁺'],species:['10Mn³⁺','10Mn²⁺','8Mn²⁺','16H⁺'],cancel:[0,2],net:'2MnO₄⁻ + 16H⁺ + 5C₂O₄²⁻ → 2Mn²⁺ + 8H₂O + 10CO₂',role:'auto',why:'Cancel only eight of the ten Mn²⁺ ions on the right. Two remain as product. Mn²⁺ catalyses its own formation through an intermediate. The equations are a formal cycle, not elementary collisions.'}
};
function cycleView(x){
 const c=cycleCases[x.tab],o=shuffle([c.a,c.b,...c.wrong],x.tab);
 return '<h3>Restore the two equations</h3>'+formula(c.first)+labSelect(x,'first','Missing product, including coefficient',o)+formula(c.second)+labSelect(x,'second','Product that completes the cycle',o)+
 '<p>Select the exact quantities to cancel when adding both lines.</p>'+wrap(c.species.map((t,i)=>lb(t,'cancel',i,x.cancel.includes(i)?'selected':'')))+
 labSelect(x,'role','What happens to the catalyst?',[['cat','Regenerated with no net gain'],['auto','Regenerated with a net gain'],['gone','Used up permanently']])+lb('Add and cancel','sum','','primary')+lnote(x)+
 (x.sum?formula(c.first.replace('…',c.a))+formula(c.second.replace('…',c.b))+formula(c.net)+message(fmt(c.why))+
 (x.tab==='manganese'?pickLab(x,'seed',[['no','No initial Mn²⁺'],['yes','Add initial Mn²⁺']])+rateCurve(x.seed==='yes')+'<p>'+fmt(x.seed==='yes'?'More catalytic Mn²⁺ is already present. The magnitude of the initial slope increases.':'The lag shortens as product Mn²⁺ accumulates. Later, reactants run low and the rate falls.')+'</p>':''):'')
}
function rateCurve(seed){
 return svg(520,258,'Illustrative concentration against time. '+(seed?'Steep initial fall with added catalyst.':'Slow start then faster as product accumulates.'),line('M44 29V217H488')+txt(46,21,'[MnO₄⁻]',16,ink,'start')+txt(458,242,'Time',16)+line('M45 48C165 48 216 76 265 147S382 202 481 202',seed?'#aab4aa':copper,seed?1.7:3.2)+line('M45 48C94 166 161 202 481 202',seed?teal:'#aab4aa',seed?3.2:1.7,'stroke-dasharray="6 5"')+txt(344,56,seed?'Seeded · dashed':'Unseeded · solid',16,ink))
}
function cycleTube([label,hue,ox,setting],solid){
 return svg(440,201,label+', oxidation number +'+ox+'. '+hue+(solid?' solid.': ' solution. ')+(setting||''),tube(76,8,hue,solid)+txt(153,61,label,24,ink,'start',650)+txt(153,100,'Oxidation number +'+ox,17,teal,'start')+txt(153,133,hue+(solid?' solid':' solution'),18,ink,'start')+txt(153,163,setting||'Acidic',16,ink,'start'))
}
const changeTypes=[['red','Reduction of the metal'],['ox','Oxidation of the metal'],['same','Oxidation number unchanged']];
function redoxLabView(x,trial){
 const top=ls('tab','Investigation',x.tab,[['v','Vanadium in acid'],['cr','Chromium and pH'],...Object.entries(cycleCases).map(([k,v])=>[k,v.name+' cycle'])]);
 if(cycleCases[x.tab])return top+cycleView(x);
 const van=x.tab==='v',r=van?vans[x.stage]:chromeStates[x.cr];
 return top+cycleTube(r,!van&&x.cr==='solid')+
 (van?table([['Reduction in acid','E° / V'],['VO₂⁺ to VO²⁺','+1.00'],['VO²⁺ to V³⁺','+0.34'],['V³⁺ to V²⁺','−0.26']])+
 ls('donor','Reagent for the next stage',x.donor,[['z','Zn · −0.76 V'],['f','Fe²⁺ · +0.77 V'],['d','Given donor · +0.20 V'],['o','O₂ in acid · +1.23 V']]):
 ls('reagent','One change at a time',x.reagent,[['acid','Add acid in stages'],['base','Add hydroxide in stages'],['zinc','Zn in acid'],['air','Expose Cr²⁺ to air'],['peroxide','H₂O₂ in excess alkali']]))+
 labSelect(x,'prediction','What will happen to the metal if this step proceeds?',changeTypes)+
 wrap(lb('Test this step','advance','','primary'),lb('Start the sequence again','restart'))+lnote(x)+
 (x.track.length?'<h3>Observation record</h3><ol class="steps">'+x.track.map(a=>'<li>'+fmt(a)+'</li>').join('')+'</ol>':'')+
 '<p class="caption">'+(van?'Steps represent separate comparisons of predominant species. The first mixture of yellow and blue can also look green. Each change assumes sufficient reagent.':'Reference sequence in separate portions after separation of previous reagents where needed. Each operation is an evidence comparison. An unavailable operation means this case is outside the model.')+' The simulations do not give experimental instructions.</p>'
}
const cycleBlank=()=>({stage:0,cr:'orange',prediction:'',track:[],first:'',second:'',cancel:[],role:'',sum:false,seed:'no',note:''});
lab('W12','Oxidation states and catalysis','M10',{tab:'v',donor:'z',reagent:'base',...cycleBlank()},
 ()=>['Orange dichromate turns yellow when hydroxide is added. How many electrons has each chromium gained?',['Zero','Three','One'],'The Cr oxidation number remains +6. Added base shifts an equilibrium.'],
 redoxLabView,(x,k,v,trial)=>{
 const c=cycleCases[x.tab];
 if(k==='restart'){Object.assign(x,cycleBlank());return}
 if(k==='cancel'){x.cancel=x.cancel.includes(+v)?x.cancel.filter(i=>i!==+v):x.cancel.concat(+v);x.sum=false;return}
 if(k==='sum'){
  const why=x.first!==c.a?'The first equation does not yet balance. Check atoms, then charge.':x.second!==c.b?'The first equation works. Check the amount and oxidation state returned in the second.':x.cancel.length!==c.cancel.length||!c.cancel.every(i=>x.cancel.includes(i))?'Cancel exact quantities on opposite sides. A species can be left over if more is produced than consumed.':x.role!==c.role?'Count the catalyst remaining after cancellation. Is there a net gain?':'';
  x.sum=!why;sayLab(x,!why,why||'Both equations balance. The net equation retains exactly the uncancelled particles.');return
 }
 if(k!=='advance')return;
 if(!x.prediction&&trial)return sayLab(x,false,'Predict a change of oxidation number first.');
 let before,after,desc;
 if(x.tab==='v'){
  const rev=x.donor==='o',j=x.stage+(rev?-1:1);
  if(!vans[j])return sayLab(x,false,'That step lies beyond the four vanadium states in this model. Reverse the direction or restart.');
  const rhs=[1,.34,-.26][Math.min(x.stage,j)],v=rev?1.23-rhs:rhs-({z:-.76,f:.77,d:.20})[x.donor];
  if(v<=0)return sayLab(x,false,'E°cell = '+signed(v)+' V. The proposed next change is not favoured. Stay at '+vans[x.stage][0]+' and try another reagent.');
  before=vans[x.stage];after=vans[j];x.stage=j;desc='E°cell = '+signed(v)+' V. '+(rev?'Oxygen accepts electrons.':'The selected reductant supplies electrons.')
 }else{
  const change=chromiumMoves[x.cr][x.reagent];if(!change)return sayLab(x,false,'This step is outside the selected sequence. Zinc is compared in acid, peroxide in excess alkali. Check pH before choosing data.');
  before=chromeStates[x.cr];x.cr=change[0];after=chromeStates[x.cr];desc=change[1]+'. '+change[2]
 }
 const typ=before[2]===after[2]?'same':after[2]<before[2]?'red':'ox',ok=!x.prediction||x.prediction===typ;
 const line=before[0]+' → '+after[0]+' · '+after[1]+'. '+desc;
 x.track.push(line);sayLab(x,ok,(ok?'':'Compare the two metal oxidation numbers. ')+line);x.prediction=''
 },(x,k)=>{if(k==='tab')Object.assign(x,cycleBlank());if(['first','second','role'].includes(k))x.sum=false;if(['donor','reagent'].includes(k))x.prediction=''});
