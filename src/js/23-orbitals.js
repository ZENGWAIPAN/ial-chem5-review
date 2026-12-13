// Allowed ions illustrate the stable-ion definition. d counts do not set a measured hue.
const firstRow={
 Sc:[21,1,2,3],Ti:[22,2,2,3,4],V:[23,3,2,2,3],Cr:[24,5,1,2,3],Mn:[25,5,2,2],Fe:[26,6,2,2,3],Co:[27,7,2,2,3],Ni:[28,8,2,2],Cu:[29,10,1,1,2],Zn:[30,10,2,2]
};
function electronData(m,q){
 const [Z,d,s]=firstRow[m],n=+q;
 return {Z,d:d-Math.max(n-s,0),s:Math.max(s-n,0),metal:!['Sc','Zn'].includes(m),symbol:m+(n?Chem.up((n===1?'':n)+'+'):'')}
}
const lightBands=[
 ['430','Violet','yellow-green','#7354af','#c3d647'],['470','Blue','orange','#366ac2','#e99338'],['530','Green','magenta','#238451','#ca5098'],['590','Yellow','violet-blue','#daaf19','#6545ae'],['615','Orange','blue','#dc712a','#365aa7'],['675','Red','blue-green','#b73231','#14888b']
];
function lightPanel(x,a,trial){
 const band=lightBands.find(l=>l[0]===x.lambda),allow=a.d>0&&a.d<10;
 const controls=ls('lambda','Assumed absorbed band / nm',x.lambda,lightBands.map(r=>[r[0],r[0]+' · '+r[1]]));
 if(!Number(x.charge))return '<p>This drawing represents a free atom. Choose one of its ions before applying a model ligand field.</p>';
 const question='<h3>Could a d–d transition occur?</h3>'+pickLab(x,'can',[['yes','A possible d–d transition'],['no','No ordinary d–d transition']]);
 const ok=x.can===(allow?'yes':'no');
 let msg=!x.can?'':message(ok?'The d count supports your decision.':'Check for both an electron to excite and space for it to enter.',ok?'good':'bad');
 if(trial&&!x.can)return question;
 if(!allow)return question+msg+gapArt(530,a.d)+message((a.d===0?'d⁰ · There is no d electron to promote.':'d¹⁰ · No unoccupied state is available within this d subshell.')+' A charge-transfer transition would be another matter.');
 const pick=labSelect(x,'pass','Approximate transmitted colour',lightBands.map(r=>[r[2],r[2]]));
 const energy=6.62607015e-34*299792458/(+band[0]*1e-9);
 const key='beam'+ ++serial;
 const picture=svg(540,179,'White incident beam. '+band[1]+' is absorbed and the transmitted mixture appears '+band[2]+'.',marker(key,ink)+
 lightBands.map((r,i)=>line('M24 '+(41+i*16)+'H202',r[3],8)+(r[0]===x.lambda?'':line('M302 '+(41+i*16)+'H430',r[3],8))).join('')+
 '<rect x="202" y="25" width="98" height="113" rx="7" fill="'+band[4]+'" fill-opacity=".24" stroke="#345653" stroke-width="2"/>'+circ(489,81,35,band[4],ink,1)+txt(105,160,'Incident light',15)+txt(251,76,band[0]+' nm',17,ink,'middle',650)+txt(251,99,'absorbed',16)+txt(419,160,'Seen as '+band[2],16));
 return question+msg+controls+pick+(x.pass?message(x.pass===band[2]?'You followed the light that reaches the observer.':'The absorbed region is removed. Think of the complementary colour.',x.pass===band[2]?'good':'bad'):'')+
 (trial&&!x.pass?'':picture+gapArt(+band[0],a.d)+formula('ΔE = hc/λ = '+asSci(energy,3)+' J per photon')+
 '<p class="caption">One-band model in an octahedral field. The lower diagram shows a single possible excitation, not a full orbital occupancy diagram. The band is your input. Actual colour also depends on ligand, geometry, other transitions and concentration. The six strips are a schematic, not a colour calculation.</p>')
}
const orbitalBlank={d:'0',s:'0',tm:'',can:'',pass:'',checked:false};
lab('W09','Orbitals and colour','M01',{metal:'Cu',charge:'2',page:'build',lambda:'615',...orbitalBlank},
 ()=>['A d-block atom has 3d¹⁰ 4s¹ beyond argon. Which ion establishes transition behaviour?',['Its 2+ ion with 3d⁹','Its 1+ ion with 3d¹⁰','The neutral atom itself'],'Check a stable ion with a partially filled d subshell. Remove 4s first.'],
 (x,trial)=>{
 const a=electronData(x.metal,x.charge),r=firstRow[x.metal],n=18+(+x.d)+(+x.s);
 let out=wrap(ls('metal','Element',x.metal,Object.keys(firstRow).map(k=>[k,k+' · Z = '+firstRow[k][0]])),ls('charge','Species',x.charge,[['0',x.metal+' atom'],...r.slice(3).map(q=>[String(q),electronData(x.metal,q).symbol])]))+
 pickLab(x,'page',[['build','Fill the orbitals'],['light','Follow the light']]);
 if(x.page==='light')return out+'<p>'+fmt(a.symbol+' · [Ar] 3d'+Chem.up(a.d)+' 4s'+Chem.up(a.s))+'</p>'+lightPanel(x,a,trial);
 out+=orbitBoxes(+x.d,+x.s,'Your model · '+a.symbol)+readings([['Required electrons',a.Z-Number(x.charge)],['Your total',n]])+
 wrap(slider('d','3d electrons · '+x.d,x.d,0,10),slider('s','4s electrons · '+x.s,x.s,0,2))+
 '<p>Does the element '+esc(x.metal)+' meet the transition-metal definition?</p>'+pickLab(x,'tm',[['yes','Yes'],['no','No']])+wrap(lb('Check the configuration','check','','primary'),!trial?lb('Fill from the atom','fill'):'')+lnote(x);
 return out+(x.checked?message(fmt('Atom · [Ar] 3d'+Chem.up(r[1])+' 4s'+Chem.up(r[2])+'. '+(Number(x.charge)?'Remove occupied 4s electrons first. ':'')+(a.metal?'A qualifying ion is '+electronData(x.metal,r.slice(3).find(q=>{const h=electronData(x.metal,q);return h.d>0&&h.d<10})).symbol+'.':x.metal==='Sc'?'Sc³⁺ is d⁰.':'Zn²⁺ is d¹⁰.'))):'')
 },(x,k)=>{
 const a=electronData(x.metal,x.charge);
 if(k==='fill'){x.d=String(a.d);x.s=String(a.s);x.checked=true;return}
 const why=18+(+x.d)+(+x.s)!==a.Z-x.charge?'The count is out. Include 18 from the argon core and subtract the positive charge.':+x.s!==a.s?(Number(x.charge)?'The count works but the 4s occupancy does not. Remove 4s before 3d.':'Check the two exceptions, Cr and Cu, each with one 4s electron.'):!x.tm?'Now classify the element.':a.metal!==(x.tm==='yes')?'Your subshells work. Look across the element’s stable ions, not only this species.':'';
 x.checked=!why;sayLab(x,!why,why||'Both the distribution and classification agree. See what the d count can and cannot predict in the light model.')
 },(x,k)=>{if(k==='metal'){x.charge='0';Object.assign(x,orbitalBlank)}if(k==='charge'){x.checked=false;x.can=x.pass=x.tm=''}if(k==='lambda')x.pass='';if(['s','d','tm'].includes(k))x.checked=false});
