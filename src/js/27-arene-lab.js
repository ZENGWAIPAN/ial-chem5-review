// Anchors are flow-of-electrons locations. The dashed halos are the controls, never dashed chemical bonds.
const liveSVG=(w,h,name,body,cn='')=>svg(w,h,name,body,cn).replace('role="img"','role="group"');
const hit=(x,y,r,label,action,v,selected=false)=>'<g role="button" tabindex="0" data-act="'+action+'" data-v="'+esc(v)+'" aria-label="'+esc(label)+'" aria-pressed="'+!!selected+'" class="pin"><title>'+esc(label)+'</title><circle cx="'+x+'" cy="'+y+'" r="'+r+'"/></g>';
const workshopMenu=Object.entries(mechSet).map(([k,d])=>[k,d[0]]);
const freshArrow={stage:0,from:'',to:'',back:'',into:'',gap:'',charge:'',group:'',prod:'',cat:'',ion:'',done:false};
const stages=['Electrophile','First arrow','Intermediate','Return arrow','Product and catalyst'];
function arrowLoc(k,second=false){
 const atom=mechSet[k][5];
 if(second)return {
  bond:[125,88,'C–H bond'],h:[96,52,'H atom'],co:[171,88,'New C–'+atom+' bond'],gap:[135,151,'Ring π system'],pos:[148,196,'Positive region']
 };
 const core={pi:[135,151,'Ring π pair'],carbon:[80.45,155,'Ring C atom'],atom:[185,56,atom+' atom of electrophile'],plus:[211,24,'Formal positive charge']};
 if(k==='nitro'){core.o=[115,56,'Left O atom'];core.o2=[255,56,'Right O atom']}
 if(k==='alkyl'){core.h=[237,86,'H on methyl group']}
 if(k==='acyl'){core.o=[115,56,'Carbonyl O'];core.methyl=[249,56,'Methyl carbon']}
 return core
}
function ionSketch(k){
 const a=mechSet[k][5];
 let s=txt(185,63,a,23,teal,'middle',650)+txt(211,31,'+',21,copper,'middle',650);
 if(k==='nitro'||k==='acyl')s+=txt(115,63,'O',23)+line('M130 52H170M130 60H170',ink,2);
 if(k==='nitro')s+=txt(255,63,'O',23)+line('M200 52H240M200 60H240',ink,2);
 if(k==='alkyl')s+=line('M198 63L224 79M172 63L146 79M185 41V28',ink,2)+txt(237,93,'H',22)+txt(133,93,'H',22)+txt(185,21,'H',22);
 if(k==='acyl')s+=line('M200 56H234',ink,2)+txt(241,63,'CH₃',22,ink,'start');
 return s
}
function middleSketch(x){
 const g=mechSet[x.k][2],a=x.gap||'none',q=x.charge;
 let s=ring(148,194,78,'blank');
 if(a==='full')s+=circ(148,194,46,'none',ink,2.6);
 if(['top','bottom'].includes(a))s+='<g transform="rotate('+(a==='top'?0:180)+' 148 194)">'+line('M111 165A47 47 0 1 0 185 165',ink,2.6)+'</g>';
 if(!a||a==='none')s+=txt(148,237,'?',19);
 if(q==='+'||q==='−')s+=txt(148,203,q,24,copper,'middle',650);
 s+=line('M148 116L192 65',ink,2.4)+txt(197,56,g,19,teal,'start',650);
 if(x.group==='both')s+=line('M148 116L104 65',ink,2.4)+txt(96,59,'H',21);
 return s
}
function arrowDraw(x,second){
 const key=second?'back':'from',key2=second?'into':'to',loc=arrowLoc(x.k,second),p=loc[x[key]],q=loc[x[key2]],id='arc'+ ++serial;
 let s=marker(id,copper)+(second?middleSketch(x):ring(148,194,78)+ionSketch(x.k));
 if(p&&q){
  const [x1,y1]=p,[x2,y2]=q,d=Math.hypot(x2-x1,y2-y1);
  let cx=(x1+x2)/2+(y2-y1)*.77,cy=(y1+y2)/2-(x2-x1)*.77;
  if(second){cx=Math.min(x1,x2)-Math.min(d*1.05,81);cy=(y1+y2)/2+6}
  cx=Math.min(290,Math.max(15,cx));cy=Math.max(9,Math.min(242,cy));
  const den=Math.hypot(x2-cx,y2-cy)||1,dist=['atom','carbon','pos','o','o2','plus','methyl','h'].includes(x[key2])?12:0;
  s+=ar(!second&&x.from==='pi'&&x.to==='atom'?(x.k==='alkyl'?'M135 151C83 96 185 132 185 69':'M135 151C68 104 166 113 182 69'):'M'+x1+' '+y1+'Q'+cx+' '+cy+' '+(x2+dist*(cx-x2)/den)+' '+(y2+dist*(cy-y2)/den),id,copper,2.5)
 }
 for(const [i,[a,b,t]] of Object.entries(loc))s+=hit(a,b,18,t,'lab','pin/'+i,i===x[key]||i===x[key2]);
 const explain=(p?p[2]:'Choose the tail')+' → '+(q?q[2]:'Choose the head');
 return '<div class="arrowboard">'+liveSVG(312,292,'Select the tail and then the head. '+explain,s)+'<output>'+esc(explain)+'</output></div>'+wrap(lb('Clear arrow','clear','','quiet small'),lb('Check arrow','check','','primary'))+'<details data-keep="arrowpins"><summary>Use named points instead</summary>'+wrap(Object.entries(loc).map(([a,[, ,t]])=>lb(t,'via',a,'small')) )+'</details>'
}
const mechHelp=[
 'Trace the new group back to its positively charged partner. Count the atoms and check its charge against the counter-ion.',
 'Pick a pair in the delocalised system, then select the atom that will form the new bond. The arrow carries two electrons.',
 'The carbon that just formed a bond cannot still contribute a p orbital. Count all its σ bonds. Has anything left yet?',
 'A proton leaves without either electron. Where do both electrons start? Send them back to recover the aromatic ring.',
 'Keep the group attached through the same atom. The counter-ion accepts the proton. What does that give back?'
];
const mechChoices=Object.entries(mechSet);
const mkChoice=(index,seed)=>shuffle(mechChoices.map(([k,r])=>[k,r[index]]),seed);
const mechCond={brom:'Br₂ and FeBr₃',nitro:'concentrated HNO₃ and concentrated H₂SO₄',alkyl:'CH₃Cl and anhydrous AlCl₃',acyl:'CH₃COCl and anhydrous AlCl₃'};
function mechanismBody(x,trial){
 const [name,e,g,gen,regen,atom,prod]=mechSet[x.k],j=x.stage,guide=x.mode==='guide'&&!trial;
 let s=pickLab(x,'k',workshopMenu)+'<p>Start with benzene and '+mechCond[x.k]+'. Use the formal electrophile model.</p>';
 if(!trial)s+=pickLab(x,'mode',[['guide','With a guide'],['repair','Repair a sketch'],['blank','No clues']]);
 s+='<div class="between">'+tag('Step '+(j+1)+' / 5')+(j>0?lb('Previous step','prev','','small quiet'):'')+'</div><h3>'+stages[j]+'</h3>';
 if(x.correct&&!x.done)s+=lnote(x);
 if(guide)s+='<p>'+mechHelp[j]+'</p>';
 if(j===0)s+=labSelect(x,'ion','Select the electrophile',mkChoice(1,'ion'))+lb('Check electrophile','check','','primary');
 if(j===1||j===3)s+='<p class="caption">Choose two outlined points. Select a third to start again.</p>'+arrowDraw(x,j===3);
 if(j===2)s+=(x.mode==='repair'&&!trial?'<p>Inspect the proposal. Repair anything you would lose a mark for.</p>':'')+'<div class="arrowboard">'+svg(312,292,'Draft intermediate with '+g+'. Gap position, charge and retained H are set by the controls.',middleSketch(x))+'</div><div class="checkgrid">'+
 labSelect(x,'group','At the top carbon',[['only',g+' alone'],['both',g+' and H']])+labSelect(x,'gap','Ring drawing',[['full','Complete circle'],['bottom','Gap opposite '+g],['top','Gap beside '+g]])+labSelect(x,'charge','Overall charge',[['0','Neutral'],['+','Positive'],['−','Negative']])+'</div>'+lb('Check intermediate','check','','primary');
 if(j===4)s+='<div class="checkgrid">'+labSelect(x,'prod','Name the organic product',mkChoice(6,'prod'))+labSelect(x,'cat','Molecule regenerated in the cycle',['FeBr₃','AlCl₃','H₂SO₄','HCl','HBr'])+'</div>'+lb('Check final step','check','','primary');
 if(!x.correct||x.done)s+=lnote(x);
 if(x.done||guide&&x.demo)s+=formula(gen)+mechArt(x.k)+formula(regen)+'<p>'+prod+'. The new bond is to '+atom+'. The leaving proton is taken up by the base. '+(x.k==='acyl'?'In practice the ketone can bind AlCl₃ until work-up.':'The ion drawings track electron pairs without implying an isolable free electrophile.')+'</p>';
 if(guide)s+=lb(x.demo?'Cover the demonstration':'Watch the worked sequence','demo','','small quiet');
 return s+wrap(link(icon('print')+' Blank mechanism sheet','print/mechanism/'+x.k,'textlink'),link('Return to the evidence','lab/W13','textlink'))
}
function resetMech(x,trial){
 Object.assign(x,freshArrow,{demo:false});
 if(x.mode==='repair'&&!trial)Object.assign(x,{stage:2,gap:'full',charge:'0',group:'both',back:'h',into:'gap'})
}
function checkMech(x,k,v,trial){
 const [name,e,g,gen,regen,atom,prod,cat]=mechSet[x.k],j=x.stage,second=j===3,tail=second?'back':'from',head=second?'into':'to';
 const fail=m=>sayLab(x,false,m),pass=m=>{if(j<4)x.stage++;else x.done=true;sayLab(x,true,m)};
 if(k==='prev'){x.done=false;x.stage=Math.max(j-1,0)}
 if(k==='demo')x.demo=!x.demo;
 if(k==='clear')x[tail]=x[head]='';
 if(k==='via'||k==='pin'){
  if(x[head]||!x[tail]){x[tail]=v;x[head]=''}
  else if(x[tail]===v)fail('That is the tail. Choose a different point for the head.');else x[head]=v
 }
 if(k!=='check')return;
 if(j===0){if(x.ion!==x.k)return fail('Follow the incoming group. Which bond will the catalyst help to break? Match the atoms as well as the charge.');return pass(gen)}
 if(j===1||j===3){
  if(!x[head])return fail('Choose a source and a destination on the diagram. Dashed circles mark the available points.');
  if(j===1){
   if(x.from!=='pi')return fail(x.from==='carbon'?'The carbon label locates a nucleus. Place the tail on or within the ring circle to specify the π pair.':'The electrophile accepts electrons. Put the tail where those electrons come from.');
   if(x.to==='plus'&&x.k==='alkyl')return fail('The charge tells you the group is electron-poor. June 2024 Q17(a) asks for contact with the methyl carbon. Aim at C itself.');
   if(!['atom','plus'].includes(x.to)){
    if(x.k==='nitro'&&x.to.startsWith('o'))return fail('January 2024 Q14 allows an arrow to the NO₂ group. On this displayed structure make the N–C bond explicit by aiming at N. This is a precision check, not a lost paper mark.');
    return fail(x.k==='acyl'?'Draw the group as CH₃–C⁺=O. Which of those two carbon atoms will bond directly to the ring?':'Trace the new bond from the attacked ring carbon to the incoming atom.')
   }
   return pass('Your ring pair forms a bond to '+atom+'. '+(x.to==='plus'?'For clarity aim at the atom carrying that charge on paper.':'The ring has accepted no new electrons.'))
  }
  if(x.back!=='bond')return fail(x.back==='h'?'Your arrow starts on H. The electron pair is in the C–H bond. Move the tail onto the line joining H and C.':'Which bond must break if H⁺ is to leave? Keep the new substituent attached.');
  if(!['gap','pos'].includes(x.into))return fail('The H leaves as H⁺. Send the bond pair into the ring to restore delocalisation.');
  return pass('The pair goes back into the ring and H⁺ leaves. The six-carbon π system is continuous again.')
 }
 if(j===2){
  if(x.group!=='both')return fail('You have reached the addition step. The proton is still attached here. Give the top carbon four σ bonds.');
  if(x.gap!=='top')return fail(x.gap==='full'?'That circle would need six overlapping p orbitals. The carbon carrying H and '+g+' has four σ bonds. Open the circle beside it.':'Place the break where the four single bonds prevent p overlap.');
  if(x.charge!=='+')return fail('Neutral benzene gained a positive ion. No ion has left yet. Show the charge inside the interrupted arc.');
  return pass('The charge is positive and the gap faces the carbon bearing H and '+g+'.')
 }
 if(x.prod!==x.k)return fail('Keep the connection established by your first arrow. Only H⁺ has left.');
 if(x.cat!==cat)return fail('Track what the counter-ion becomes when it takes H⁺. Separate the catalyst from any hydrogen halide formed.');
 pass('The ring is restored and the formal cycle closes. '+regen)
}
lab('W14','Curly-arrow workshop','A04',{k:'nitro',mode:'guide',...freshArrow},(x,n)=>[
 ['When benzene meets NO₂⁺, where does the attacking electron pair come from?',['The ring π system','The positive charge','An oxygen nucleus'],'The ring donates a pair to an electrophile.'],
 ['A σ intermediate loses H⁺. Where did the electrons in that C–H bond go?',['Into the ring','Away with the proton','Into the catalyst'],'The loss of a proton restores the six-electron system.']
][n%2],mechanismBody,checkMech,(x,k,v,t)=>{x.done=false;if(k==='mode'||k==='k')resetMech(x,t)});
prints.mechanism=k=>mechSet[k]?tag('W14   /   Independent drawing')+'<h1>'+mechSet[k][0]+' of benzene</h1><p>Use '+mechCond[k]+'. Show how the electrophile is formed, draw the mechanism using curly arrows and account for the catalyst.</p><div class="space drawspace"></div><div class="space fullspace"></div><div class="space drawspace"></div>':'';
figures.bondCompare=()=>[ringTestPicture('diffraction'),'An annotated comparison of the supplied distances. Check equality within one ring and the two distinct types of bond in the other.'];
