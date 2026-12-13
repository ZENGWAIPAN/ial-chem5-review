const ionKeys=Object.keys(ions),reagents=['NaOH','NH₃'],OH='NaOH',NH='NH₃';
function ionEquation(m,r,excess){
 const a=ions[m],triple=m==='Cr'||m==='Fe3',t=triple?3:2,atom=m==='Fe3'?'Fe':m;
 const metal=a[0],solid=atom+'(OH)'+(triple?'₃':'₂')+'(s)';
 const eq1=metal+(r===OH?' + '+t+'OH⁻ → '+solid:' + '+t+'NH₃ + '+t+'H₂O → '+solid+' + '+t+'NH₄⁺');
 if(!excess)return [eq1,r===OH?'Precipitation. This short ionic equation omits the waters still bound to the solid.':'Ammonia accepts protons from water coordinated to the metal. This is a simplified hydroxide equation.'];
 if(!a[r===OH?3:5])return ['No further reaction with excess '+r+' under these test conditions.','The solid remains. Do not invent an extra equation. Changes on standing have a separate cause.'];
 if(r===OH)return m==='Cr'?['Cr(OH)₃(s) + 3OH⁻ ⇌ [Cr(OH)₆]³⁻','An amphoteric hydroxide dissolves in excess hydroxide. In acid the reverse test is Cr(OH)₃ + 3H⁺ → Cr³⁺ + 3H₂O.']:['Zn(OH)₂(s) + 2OH⁻ ⇌ [Zn(OH)₄]²⁻','An amphoteric hydroxide dissolves. In acid Zn(OH)₂ + 2H⁺ → Zn²⁺ + 2H₂O.'];
 if(m==='Cr')return ['[Cr(H₂O)₆]³⁺ + 6NH₃ ⇌ [Cr(NH₃)₆]³⁺ + 6H₂O','Formal complete substitution model only. The Pearson record reports green solution with excess ammonia. Slow or partial dissolution and mixed ligands are possible. Colour alone does not establish that this specific product formed.'];
 if(m==='Cu')return ['Cu(OH)₂(s) + 4NH₃ + 2H₂O ⇌ [Cu(NH₃)₄(H₂O)₂]²⁺ + 2OH⁻','Four N donors and two water donors surround copper(II). The solution is deep blue.'];
 if(m==='Zn')return ['Zn(OH)₂(s) + 4NH₃ ⇌ [Zn(NH₃)₄]²⁺ + 2OH⁻','Zinc hydroxide also dissolves in excess NaOH. Compare the ligands and the sign of the final complex charge.'];
 return [solid+' + 6NH₃ ⇌ ['+atom+'(NH₃)₆]²⁺ + 2OH⁻',m==='Co'?'Initial complex formation. Further oxidation in air can affect the observed brown colour.':'Ammonia acts as a ligand. The soluble nickel ammine has six nitrogen donors.']
}
const allObs=(r,e)=>[...new Set(ionKeys.map(m=>ionObservation(m,r,e)))];
const ionCandidates=observations=>ionKeys.filter(k=>observations.every(([r,e,t])=>ionObservation(k,r,e)===t));
const ionStage=()=>({p:[0,0],r:0,observations:[],selected:[],entry:'',check:false,eliminate:'',age:false,note:'',correct:false});
function ionColour(m,r,s){
 const row=ions[m],off=r===OH?2:4;
 const solid=s===1||s===2&&!row[off+1];
 return [s===0?row[1]:solid?row[off]:row[off+1],solid]
}
function ionDisplay(x){
 const tubes=reagents.map((r,i)=>{
  const s=x.p[i],[h,solid]=ionColour(x.m,r,s),visible=x.kind==='known'||s>0;
  const lab=s===0?'Fresh portion':s===1?'A few drops':'In excess',what=!visible?'Covered':h+(solid?' solid':' solution');
  return {lab,what,pic:tube(121+238*i,37,visible?h:'#bbc6c6',!!solid)+txt(121+238*i,25,r,18,x.r===i?teal:ink,'middle',700)+txt(121+238*i,245,lab,16)+txt(121+238*i,272,what,15)}
 });
 return svg(480,291,reagents.map((r,i)=>r+', '+tubes[i].lab+', '+tubes[i].what).join('. '),tubes.map(a=>a.pic).join(''))
}
function ionView(x,trial){
 const m=x.m,j=x.r,r=reagents[j],s=x.p[j],e=s===2,known=x.kind==='known',quiz=x.kind==='quiz',unknown=x.kind==='blind',c=ionCandidates(x.observations);
 const saved=x.observations.some(a=>a[0]===r&&a[1]===e);
 const eq=ionEquation(m,r,e);
 const start=pickLab(x,'kind',[['known','Named samples'],['blind','Identify an unknown'],['quiz','Random observation']])+
 (known?ls('m','Ion',m,ionKeys.map(k=>[k,ions[k][0]])):unknown?wrap(tag('Unknown '+(x.index+1)),lb('Another unknown','next')):wrap(tag('Card '+(x.index+1)+' / 32'),lb('Another card','next')));
 if(quiz){
  const [rr,ee]=[reagents[j],x.quizEx],v=ionObservation(m,rr,ee);
  return start+'<h3>'+fmt(ions[m][0]+' with '+(ee?'excess ':'a little ')+rr+'(aq)')+'</h3><p>Predict the observation for the reference conditions. Use pale blue for the Cu²⁺ precipitate here.</p>'+
  wrap(labSelect(x,'entry','Appearance',shuffle(allObs(rr,ee),m+rr)),lb('Check observation','card','','primary'))+lnote(x)+
  (x.check?message(fmt(v)+'. '+fmt(ions[m][6]))+(ionEquation(m,rr,ee).map(formula).join('')):'')
 }
 const menu=wrap(...reagents.map((r,i)=>lb('Use '+r+' tube','choose',i,x.r===i?'selected':'')),lb('New portions','fresh'));
 const pos=tag(r+'   /   '+['New portion','A few drops','In excess'][s]);
 let choices='';
 if(unknown&&x.observations.length){
  choices='<h3>Which ions still fit every record?</h3><p>Select all that remain possible. Keep several if the evidence is shared.</p>'+wrap(ionKeys.map(k=>lb(ions[k][0],'possible',k,x.selected.includes(k)?'selected':'')))+lb('Check candidate set','guess')+
  (x.check?message(fmt(c.length===1?'The record selects '+ions[c[0]][0]+' within this set.':'Still possible · '+c.map(k=>ions[k][0]).join(', ')+'. Choose a test that separates them.'),'good'):'');
 }
 const needPrediction=unknown&&c.length>1&&x.observations.length>0&&s<2&&(!s||saved);
 const next=needPrediction?labSelect(x,'eliminate','Before adding, name a candidate this test could distinguish',c.map(k=>[k,ions[k][0]]).concat([['none','No split predicted']])):'';
 const action=s&& !saved?wrap(labSelect(x,'entry','Record the observation first',allObs(r,e)),lb('Save observation','record','','primary')):s===2?'':next+lb(s?'Continue to excess':'Add a few drops','dose','','primary');
 const detail=s&&saved&&(!unknown||x.check&&c.length===1)?formula(eq[0])+'<p>'+fmt(eq[1])+'</p>'+ (ions[m][6]?'<p class="caption">'+fmt(ions[m][6])+'</p>':''):'';
 return start+'<p class="caption">Two fresh portions. Follow a chosen reagent from a few drops to excess. In the unknown mode the starting colour is covered to focus on the test evidence. The guide calls both Co²⁺ and Cu²⁺ precipitates blue. These simulations show the Cu²⁺ solid as pale blue. In a real test, use the excess ammonia result to check that distinction.</p>'+
 ionDisplay(x)+menu+pos+action+lnote(x)+detail+
 (x.observations.length?table([['Tube','Stage','Observed'],...x.observations.map(([r,e,t])=>[r,e?'Excess':'A few drops',t])]):'')+choices+
 (!unknown&&x.observations.length?link('Compare the full table',goLesson('M08','model'),'textlink'):'')
}
function ionReset(x){
 Object.assign(x,ionStage());
 if(x.kind==='blind')x.m=x.order[x.index%8];
 if(x.kind==='quiz'){let n=x.deck[x.index%32];x.m=ionKeys[Math.floor(n/4)];x.r=Math.floor(n/2)%2;x.quizEx=n%2===1}
}
function ionAct(x,k,v){
 const r=reagents[x.r],s=x.p[x.r],c=ionCandidates(x.observations);
 if(k==='next'){x.index=(x.index+1)%(x.kind==='quiz'?32:8);ionReset(x);return}
 if(k==='fresh'){ionReset(x);return}
 if(k==='choose'){x.r=Number(v);x.entry='';x.eliminate='';return}
 if(k==='possible'){const a=x.selected;x.selected=a.includes(v)?a.filter(k=>k!==v):a.concat([v]);x.check=false;return}
 if(k==='guess'){
  const extra=x.selected.find(k=>!c.includes(k)),missing=c.some(k=>!x.selected.includes(k));
  x.check=!extra&&!missing;
  const tr=extra&&x.observations.find(([r,e,t])=>ionObservation(extra,r,e)!==t);
  return sayLab(x,x.check,extra?ions[extra][0]+' would give '+ionObservation(extra,tr[0],tr[1])+' with '+tr[0]+'. Revisit that record.':missing?'Your list excludes at least one ion that gives every observation recorded so far.':'Your set fits every recorded observation.')
 }
 if(k==='dose'){
  if(s>=2)return;
  const split=new Set(c.map(k=>ionObservation(k,r,s===1))).size>1;
  if(x.kind==='blind'&&c.length>1&&x.observations.length){
   if(!x.eliminate)return sayLab(x,false,'Before adding, predict whether one of the remaining candidates might be ruled out.');
   if((x.eliminate!=='none')!==split)return sayLab(x,false,split?'Compare how the candidate hydroxides behave in this reagent. They need not all give the same result.':'All remaining candidates give the same observation at this stage. Select “No split predicted” or change tube.');
   if(x.eliminate!=='none')sayLab(x,true,ions[x.eliminate][0]+' predicts '+ionObservation(x.eliminate,r,s===1)+'. Compare this with the observation before excluding it.')
  }
  x.p[x.r]++;x.entry='';x.eliminate='';x.check=false;return
 }
 if(k==='record'||k==='card'){
  const quiz=k==='card',e=quiz?x.quizEx:s===2;
  const actual=ionObservation(x.m,r,e);
  if(!x.entry)return sayLab(x,false,'Record both colour and physical state before uncovering any equation.');
  if(x.entry!==actual){
   const phase=x.entry.startsWith('Dissolves')!==actual.startsWith('Dissolves');
   return sayLab(x,false,phase?'Check whether a solid remains. A blue precipitate and a blue solution are distinct observations.':'The stage is right but the colour needs another look. '+(quiz?'Use the reference observation and try a new card.':'Read the label below the active tube.'))
  }
  if(!quiz)x.observations.push([r,e,actual]);
  x.check=quiz;x.entry='';x.eliminate='';
  sayLab(x,true,'Recorded · '+actual+'. '+(x.kind==='blind'?'Compare the candidates before revealing any ionic equation.':'Now account for the particle change.'))
 }
}
lab('W11','Unknown ion bench','M08',{kind:'known',m:'Cu',index:0,order:['Ni','Zn','Mn','Fe','Cu','Co','Fe3','Cr'],deck:shuffle(Array.from({length:32},(_,i)=>i),'ion-32'),...ionStage()},
 ()=>['A green precipitate forms with a few drops of NaOH. Which judgement is defensible?',['Keep more than one candidate','It must be Fe²⁺','It must be Cr³⁺'],'Nickel(II), iron(II) and chromium(III) all fit that limited record.'],
 ionView,ionAct,(x,k)=>{if(k==='kind'||k==='m'){x.index=0;if(k==='kind'&&x.kind==='known')x.m='Cu';ionReset(x)}if(k==='entry'&&x.kind==='quiz')x.check=false});
