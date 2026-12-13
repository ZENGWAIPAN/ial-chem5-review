// One burette division is 0.10 cm³, one simulated drop is half a division.
// Reaction extents use unrounded amounts in mmol. n(titrant) = c × V in these units.
const systems={
 iron:{name:'Iron(II)',t:'MnO₄⁻',a:'Fe²⁺',c:.002,n:.2158,r:5,eq:'MnO₄⁻ + 8H⁺ + 5Fe²⁺ → Mn²⁺ + 4H₂O + 5Fe³⁺',end:'A faint pink persists after mixing.',setting:'25.0 cm³ Fe²⁺ and excess dilute sulfuric acid',dark:true},
 iodine:{name:'Iodine',t:'S₂O₃²⁻',a:'I₂',c:.100,n:.920,r:.5,eq:'I₂ + 2S₂O₃²⁻ → 2I⁻ + S₄O₆²⁻',end:'Blue-black disappears. No precipitate is present in this sample.',setting:'25.0 cm³ iodine solution in excess iodide'},
 ox:{name:'Ethanedioate delivered',t:'C₂O₄²⁻',a:'MnO₄⁻',c:.05,n:.400,r:.4,eq:'2MnO₄⁻ + 16H⁺ + 5C₂O₄²⁻ → 2Mn²⁺ + 8H₂O + 10CO₂',end:'The last trace of pale pink disappears.',setting:'25.0 cm³ warmed acidified manganate(VII)'},
 back:{name:'Manganate(VII) delivered',t:'MnO₄⁻',a:'C₂O₄²⁻',c:.02,n:1,r:2.5,eq:'2MnO₄⁻ + 16H⁺ + 5C₂O₄²⁻ → 2Mn²⁺ + 8H₂O + 10CO₂',end:'The first trace of pink persists after mixing.',setting:'25.0 cm³ warmed acidified ethanedioate',dark:true}
};
const runStart={drops:0,mixed:0,initial:'',final:'',starch:'',recorded:false,note:'',correct:false};
function benchData(x,custom){
 const q=custom||systems[x.system],io=x.system==='iodine',V=x.drops/20,U=x.mixed/20;
 const rows=x.records.filter(r=>r.s===x.system),start=[.35,1.10,.25,.70,.05][(rows.length-(x.recorded?1:0))%5];
 const tleft=q.c*U-q.n/q.r,left=-q.r*tleft,ratio=Math.max(0,left/q.n),mixed=U===V;
 const hue=io?ratio<1e-9?'colourless':x.starch?'blue-black':ratio<.10?'straw yellow':ratio<.40?'orange':'brown':
 q.dark?tleft<1e-10?'colourless':tleft/q.c<=.050001?'pale pink':tleft/q.c<=.5?'pink':'purple':
 ratio<1e-9?'colourless':ratio<.015?'pale pink':ratio<.2?'pink':'purple';
 const end=Math.ceil(q.n/(q.r*q.c)*20-1e-8)+(q.dark&&Math.abs(q.n/(q.r*q.c)*20-Math.round(q.n/(q.r*q.c)*20))<1e-8?1:0);
 const state=x.drops===end?'end point':x.drops<end?'before the end point':'past the end point';
 return {q,io,V,U,rows,start,tleft,left,ratio,mixed,hue,end,state,read:start+V}
}
function benchPicture(d,x){
 let s=glass('conical',98,34,d.hue)+line('M18 192H178','#657e78',5);
 if(!d.mixed)s+=circ(98,44,6,d.q.dark?hues.purple:'#c2dce4')+line('M89 64q-12 14 9 21t5 47',d.q.dark?copper:'#67969b',3,'stroke-dasharray="4 5"');
 s+=txt(98,216,d.mixed?d.hue:'Mix before reading',15,ink,'middle',650);
 return '<div class="twosvg burettepair">'+scaleSlide(d.read,d.q.dark,true)+svg(204,228,(d.mixed?'Uniform liquid, ':'Unmixed. Previous colour, ')+d.hue+'.',s)+'</div>'
}
function benchView(x,trial){
 const d=benchData(x),{q,io,rows}=d;
 const tableRows=rows.map((r,i)=>[i?r.kind:'Rough',r.start.toFixed(2),r.end.toFixed(2),r.v.toFixed(2),r.result]);
 const selected=rows.filter(r=>r.result==='Usable'),mean=selected.reduce((tot,r)=>tot+r.v,0)/(selected.length||1);
 const labels=trial?'<p>Read the scale at eye level. Record the initial reading before the first addition. Additions are irreversible. Use a fresh portion to start again.</p>':
 '<p>'+fmt(q.end)+' Use this model to connect colour to amount. During slow additions mix after each drop. The liquid is shown after the last mixing step.</p>';
 return ls('system','Experiment',x.system,Object.entries(systems).map(([k,t])=>[k,t.name]))+
 '<div class="benchbox"><b>Burette</b> · '+fmt(q.c.toPrecision(3)+' mol dm⁻³ '+q.t)+'<br><b>Flask</b> · '+fmt(q.setting)+'</div>'+labels+
 '<h3>'+(x.recorded?'Recorded run '+rows.length:rows.length?'Accurate run '+rows.length:'Rough run')+'</h3>'+benchPicture(d,x)+
 '<output class="caption">'+fmt(d.mixed?'Mixed · '+d.hue:'Unmixed addition · swirl before making a decision')+(io?' · Starch '+(x.starch||'not added'):'')+'</output>'+
 wrap(li('initial','Initial reading / cm³',x.initial,x.drops||x.recorded?'readonly':''),li('final','Final reading / cm³',x.final,x.recorded?'readonly':''))+
 (!x.recorded?wrap(lb('+ 5.00 cm³','add','100'),lb('+ 1.00 cm³','add','20'),lb('+ 0.10 cm³','add','2'),lb('One drop','add','1','primary'),lb('Swirl and wait','mix','','primary'),io?lb('Add starch','starch'):''):'')+
 wrap(!x.recorded?lb('Record this run','log'):'',lb('Fresh portion','repeat'),!trial?lb('Inspect the last three drops','last'):'')+
 lnote(x)+
 (trial&&!x.recorded?'':readings([['Delivered',d.V.toFixed(2)+' cm³'],['Mixed',d.U.toFixed(2)+' cm³'],[d.left>1e-10?q.a+' left':q.t+' excess',tidy(Math.max(0,d.left>1e-10?d.left:d.tleft),4)+' mmol']])+
 formula(q.eq)+'<p>'+fmt('The first visible end point here is '+(d.end/20).toFixed(2)+' cm³. '+q.end+' The stoichiometric volume is '+tidy(q.n/(q.r*q.c))+' cm³. They can differ by a fraction of a drop.')+'</p>')+
 (tableRows.length?'<h3>Run record · cm³</h3>'+table([['Run','Initial','Final','Titre','Decision'],...tableRows])+
 (selected.length>=2?message('Mean of '+selected.length+' usable accurate titres = <strong>'+mean.toFixed(2)+' cm³</strong>. Rough and rejected readings are excluded. These identical model portions have no added random error.','good'):'<p>Keep the rough run separate. You need two accurate end points within 0.10 cm³ for this exercise.</p>'):'')+
 '<p class="caption">Simulation · 50.00 cm³ burette. One drop is 0.05 cm³. The scale increases downwards. Use the top of a dark meniscus if its bottom cannot be seen. A swirl includes time for reaction. Colours illustrate relative amounts and the end point, without modelling exact absorbance or rate.</p>'+labRef('W07')
}
function benchAct(x,k,v,trial){
 const d=benchData(x),{q,V,start,read}=d;
 if(k==='repeat'){Object.assign(x,runStart);return}
 if(k==='last'&&!trial){x.mixed=x.drops=d.end-3;x.recorded=false;x.initial=benchData(x).start.toFixed(2);x.final='';x.starch=d.io?'near the end':'';return}
 if(x.recorded)return;
 if(k==='add'){
  if(!x.initial.trim()&&trial)return sayLab(x,false,'Read the initial scale and enter it before adding solution.');
  if(!x.drops&&!x.initial.trim())x.initial=start.toFixed(2);
  if(Chem.validate(x.initial,0,50,true)||Math.abs(+x.initial-start)>.001)return sayLab(x,false,'Check the initial reading against the scale before continuing. Record the reading in cm³.');
  if(!/^\d{1,2}\.\d\d$/.test(x.initial.trim()))return sayLab(x,false,'Record the initial reading to two decimal places before adding solution.');
  if(read+(+v/20)>50.00001)return sayLab(x,false,'That addition would pass 50.00 cm³. Choose a smaller addition or take a fresh portion.');
  x.drops+=+v;x.final='';
  return
 }
 if(k==='mix'){x.mixed=x.drops;const a=benchData(x);sayLab(x,true,'After mixing · '+a.hue+'. '+(trial?'Check the colour and decide whether to add another drop.':a.state+'.'));return}
 if(!d.mixed)return sayLab(x,false,'Mix first. A local colour at the jet is not the colour of the whole flask.');
 if(k==='starch'&&d.io){
  if(x.starch)return sayLab(x,false,'Starch is already present. Follow this portion through or begin a fresh run.');
  x.starch=d.ratio<1e-9?'too late':d.ratio>=.1?'too early':'near the end';
  return sayLab(x,x.starch==='near the end',x.starch==='too early'?'At high iodine concentration the complex can be slow to release iodine. Flag this run and repeat with starch added at pale yellow.':x.starch==='too late'?'No iodine remains to give blue-black. You missed the indicator change.':'Starch reveals the remaining iodine as blue-black. Continue dropwise.')
 }
 if(k==='log'){
  if(!x.drops)return sayLab(x,false,'No delivery has been made. Keep the two readings separate.');
  const err=Chem.validate(x.initial,0,50,true)||Chem.validate(x.final,0,50,true);
  if(err)return sayLab(x,false,err);
  if(Math.abs(Number(x.initial)-start)>.001||Math.abs(Number(x.final)-read)>.001)return sayLab(x,false,'The readings do not match the meniscus. Each small division is 0.10 cm³. Read to the nearest half-division.');
  if(![x.initial,x.final].every(v=>/^\d{1,2}\.\d\d$/.test(v.trim())))return sayLab(x,false,'Keep two decimal places, including a final zero. The end reading is still editable.');
  const good=d.state==='end point'&&(!d.io||x.starch==='near the end');
  const result=!good?d.state!=='end point'?d.state:'Repeat starch timing':d.rows.length?'Usable':'Guide only';
  x.records.push({kind:'Accurate '+d.rows.length,s:x.system,start,end:read,v:V,result});x.recorded=true;
  sayLab(x,good,read.toFixed(2)+' − '+start.toFixed(2)+' = '+V.toFixed(2)+' cm³. '+(good?q.end+' '+(!d.rows.length?'The rough titre guides your next run.':'Accepted as an accurate run.'):d.state==='past the end point'?'You have overshot. '+(q.dark?'A stronger colour signals more excess oxidant. ':'A colourless solution can stay colourless after the last useful drop. ')+'Repeat on a fresh portion.':d.state==='before the end point'?'The change is incomplete. Use a fresh portion and go closer.':'The iodine–starch change was not observed with valid timing. Repeat on a fresh portion.'))
 }
}
lab('W06','Titration bench','R08',{system:'iron',records:[],...runStart},
 (x,n)=>n%2?['Ethanedioate enters the warmed purple solution. Which change matters?',['The last pink disappears','Pink first persists','A blue-black colour appears'],'The coloured reactant was already in the flask.']:['What happens to the last drop when manganate(VII) is delivered into acidified Fe²⁺ just beyond equivalence?',['A pale pink tinge persists','A blue-black precipitate forms','The last trace of pink disappears'],'After the reducing agent is exhausted, the excess manganate(VII) remains.'],
 benchView,benchAct,(x,k)=>{if(k==='system')Object.assign(x,runStart)});
