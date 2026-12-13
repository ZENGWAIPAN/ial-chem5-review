// The two decisions in the second column matter even when the first signs agree.
const chromiumRows=[
 [5,'Zn²⁺ + 2e⁻ ⇌ Zn',-0.76],[6,'Cr³⁺ + 3e⁻ ⇌ Cr',-0.74],
 [7,'Fe²⁺ + 2e⁻ ⇌ Fe',-0.44],[8,'Cr³⁺ + e⁻ ⇌ Cr²⁺',-0.41],
 [21,'Fe³⁺ + e⁻ ⇌ Fe²⁺',0.77],[28,'Cr₂O₇²⁻ + 14H⁺ + 6e⁻ ⇌ 2Cr³⁺ + 7H₂O',1.33]
];
function voltText(v){return (v>1e-8?'+':'')+(Math.abs(v)<1e-8?0:v).toFixed(2).replace('-','−')+' V'}
function crCells(){
 return [-.76,.77].flatMap((e,i)=>[1.33,-.41].map((k,j)=>({v:k-e,ion:i?'Fe²⁺':'Zn',step:j?'III → II':'VI → III'})))
}
function crExplore(d){
 const e=Number(d.donor??-76)/100;
 const z=(val)=>voltText(val)+' · '+(Math.abs(val)<1e-8?'no net drive':val>0?'feasible':'unfavourable');
 return '<h4>Change the donor</h4><p>Substitute a hypothetical reducing agent for zinc. Move its reduction potential to the right to make it a weaker donor. Watch for the threshold at which the second step loses its driving force.</p>'+
 '<label class="field">Donor reduction potential <output id="donorV">'+voltText(e)+'</output><input data-field="cr:donor" type="range" min="-120" max="150" step="1" value="'+esc(d.donor??-76)+'"></label>'+
 '<div class="note" aria-live="polite" id="donorReport">Cr(VI) → Cr(III) · '+z(1.33-e)+'<br>Cr(III) → Cr(II) · '+z(-.41-e)+'</div>'+wrap(btn('Try −0.25 V','changeCr','-25','small'),btn('Back to Zn','changeCr','-76','small'),link('Why subtraction works',goLesson('R04','model'),'textlink'))
}
function chromiumGrid(p,d){
 const ca=(t,v,c='small')=>btn(t,'crCheck',v,c);
 const rowSelect=chromiumRows.map(([i,eq,e])=>ticking('cr:r'+i,i+' · '+eq+'    '+voltText(e),d['r'+i])).join('');
 const body=crCells().map(({ion,step},i)=>'<div class="crcell"><b>'+ion+' · '+step+'</b>'+
  field('cr:v'+i,'E°cell / V',d['v'+i]||'','maxlength="40" aria-label="'+ion+' '+step+' potential in volts"')+
  select('cr:c'+i,'Direction',d['c'+i]||'',[['','Decide…'],['y','Feasible'],['n','Unfavourable']],'aria-label="'+ion+' '+step+' direction"')+'</div>').join('');
 return '<section class="markbox" id="crgrid"><h3>Two donors, two steps</h3><p>Select the four half-equations that you need. The numbers refer to page 10 of the Data Booklet. All six are written as reductions.</p>'+
 (d.rowsOK?'<p class="caption">Rows 5, 8, 21 and 28 selected. Read the two donors from right to left.</p>'+ca('Change selection','again')+'<div class="crtable">'+body+'</div>'+ca('Check the four comparisons','cells','primary'):rowSelect+ca('Check the half-equations','rows','primary'))+
 (d.crNote?'<div id="crNote">'+message(fmt(d.crNote),d.gridOK?'good':'')+'</div>':'')+
 (d.gridOK||d.open||d.revealed?crExplore(d):'')+'</section>'
}
fields.cr=(k,v,el)=>{
 const d=S.drafts.P18;d[k]=v;
 if(k==='donor'){
  const h=document.createElement('div');h.innerHTML=crExplore(d);
  for(const s of ['#donorV','#donorReport'])$(s).innerHTML=$(s,h).innerHTML;
  return
 }
 d.crNote='';$('#crNote')?.remove();if(d.gridOK){d.gridOK=false;refresh()}
};
actions.changeCr=v=>{S.drafts.P18.donor=v;refresh('#donorReport')};
actions.crCheck=k=>{
 const d=S.drafts.P18;
 function report(t){d.crNote=t;refresh('#crNote')}
 if(k==='again'){d.rowsOK=d.gridOK=false;d.crNote='';return refresh('#crgrid')}
 if(k==='rows'){
  if(d.r7)return report('Row 7 would reduce Fe²⁺ to the metal. This time Fe²⁺ must supply electrons. Look for it on the other side of a reduction equation.');
  if(d.r6)return report('Row 6 takes chromium all the way to the metal. What oxidation state does the question ask you to reach?');
  if(![5,8,21,28].every(i=>d['r'+i]))return report('Keep both chromium stages and find a couple for each electron donor. You need four different systems.');
  d.rowsOK=true;d.crNote='';return refresh('.crtable')
 }
 const checks=crCells().map(({v,ion,step},i)=>({...Chem.compare(d['v'+i],{n:v,unit:'V',tol:.0001,implicit:true}),v,who:ion+' · '+step,blank:!d['v'+i]?.trim(),choice:d['c'+i],right:d['c'+i]===(v>0?'y':'n')}));
 if(checks[0].ok&&checks[2].ok&&checks[1].blank&&checks[3].blank)return report('Both reducing agents can get you to chromium(III). Which comparison decides whether the reaction can go any further?');
 for(const c of checks){
  if(!c.ok)return report(c.who+' · '+(c.blank?'Calculate this difference too.':c.error||(!c.unitOK?'Use V or mV.':Math.abs(c.parsed+c.v)<.0001?'The sign has changed. Subtract the reduction potential of the donor from that of the chromium couple.':'Use the chromium reduction for this column and subtract the donor value once.')));
  if(!c.right)return report(c.who+' · '+(c.choice?'The potential is right. What does its sign say for this direction under standard conditions?':'Now interpret the sign.'))
 }
 d.gridOK=true;report('All four comparisons agree. Only zinc can take Cr³⁺ further under this standard comparison. Check what you actually wrote in the paper attempt below.')
};
