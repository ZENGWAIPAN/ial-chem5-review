// Recipes are deliberately restricted. The model does not claim every formal combination exists.
const ligandMenu={
 water:['Water','H₂O','O',1,0],amm:['Ammonia','NH₃','N',1,0],cl:['Chloride','Cl','Cl',1,-1],oh:['Hydroxide','OH','O',1,-1],en:['1,2-Diaminoethane','en','N',2,0],edta:['EDTA⁴⁻','EDTA','N and O',6,-4]
};
const complexMenu=[
 ['Cu',2,'water',6,'oct','[Cu(H₂O)₆]²⁺','Six O donors in a distorted octahedral complex.'],
 ['Cu',2,'amm',4,'oct','[Cu(NH₃)₄(H₂O)₂]²⁺','Four nitrogen donors and two water oxygens. Keep both waters in the six-coordinate model.','water',2],
 ['Cu',2,'cl',4,'tet','[CuCl₄]²⁻','Approximately tetrahedral. The four chloride charges sum to −4.'],
 ['Co',2,'water',6,'oct','[Co(H₂O)₆]²⁺','The pink aqua ion uses six oxygen donors.'],
 ['Co',2,'cl',4,'tet','[CoCl₄]²⁻','Four chloride donors in the blue tetrahedral species.'],
 ['Ni',2,'en',3,'oct','[Ni(en)₃]²⁺','Each en binds through two N atoms. The arcs pair donors from the same ligand.'],
 ['Ni',2,'amm',6,'oct','[Ni(NH₃)₆]²⁺','Six monodentate ammines occupy six positions.'],
 ['Co',3,'edta',1,'oct','[Co(EDTA)]⁻','Use the specified six-donor model for EDTA⁴⁻. One ligand supplies four O and two N donors. Additional water is excluded in this model.'],
 ['Cr',3,'oh',6,'oct','[Cr(OH)₆]³⁻','Six hydroxido ligands give six O donors.'],
 ['Zn',2,'oh',4,'tet','[Zn(OH)₄]²⁻','Four O donors. A d¹⁰ ion need not be square planar.'],
 ['Pt',2,'cl',2,'sq','[Pt(NH₃)₂Cl₂]','Two chloride ligands and two N donors in a plane. Only the cis isomer is cisplatin.','amm',2],
 ['Pd',2,'cl',2,'sq','[Pd(NH₃)₂Cl₂]','Transfer case. The supplied structural data specify square planar Pd(II). Opposite chlorides identify the trans isomer.','amm',2]
];
const shapes={oct:'Octahedral',tet:'Tetrahedral',sq:'Square planar'};
function complexCounts(c){
 const [,n,l,t,,,desc,b,u=0]=c,li=ligandMenu[l],other=ligandMenu[b];
 return {cn:t*li[3]+(other?.[3]||0)*u,q:n+t*li[4]+(other?.[4]||0)*u}
}
function squareIsomer(slots){
 if(slots.length!==2)return '';
 return Math.abs(slots[1]-slots[0])===2?'trans':'cis'
}
function chelateDrawing(charge){
 const art=complexArt('Ni',Array(6).fill('N'),'oct',charge,0);
 const loops=line('M140 29Q220 23 222 111M50 112Q23 60 62 55M137 203Q192 224 199 187',teal,2.7);
 return art.replace('</svg>',loops+'</svg>')
}
function modelComplex(c,x){
 const {cn,q}=complexCounts(c),[m,z,l,t,g,name,desc,b,u=0]=c;
 const charge=q===0?'':(Math.abs(q)===1?'':Math.abs(q))+(q>0?'+':'−');
 let sites=Array(t).fill(ligandMenu[l][1]).concat(Array(u).fill(ligandMenu[b]?.[1]));
 if(g==='sq')sites=Array.from({length:4},(_,j)=>x.slots.includes(j)?'Cl':'NH₃');
 if(l==='edta')sites=['O','N','O','O','N','O'];
 if(l==='en')return chelateDrawing(charge);
 return complexArt(m,sites,g,charge,+x.rotation)
}
function complexSelection(x){
 const c=complexMenu[+x.card], [m,z,l,t,g,name,desc,b,u=0]=c,r=complexCounts(c),q=ligandMenu[x.ligand],square=g==='sq';
 const filled=x.slots.length===2,supplied=square&&m==='Pd';
 const slotControls=square?'<h3>Place the two chlorides</h3><p>Pick two sites. The other two are occupied by ammonia. Select a site again to clear it. Use the original orientation when naming the sites.</p>'+
 wrap(['North','East','South','West'].map((t,i)=>lb(t+' · '+(x.slots.includes(i)?'Cl':'NH₃'),'slot',String(i),x.slots.includes(i)?'selected':'')))+
 wrap(labSelect(x,'isomer','Isomer of your arrangement',['cis','trans']),lb('Clear sites','erase'))+(filled&&!x.built?'<div class="squarePreview">'+modelComplex(c,x)+'</div>':''):'';
 return ls('card','Target complex',x.card,complexMenu.map((a,i)=>[String(i),a[5]]))+
 '<p>'+fmt('Central ion · '+m+Chem.up(z+'+')+'. '+(supplied?'X-ray data establish a planar arrangement with 90° neighbours. ':'')+(b?'Choose the '+(l==='amm'?'ammonia':'chloride')+' ligands first. '+u+' '+ligandMenu[b][0].toLowerCase()+' ligands are already provided.':'Build the bracket using one ligand type.'))+'</p>'+
 '<div class="checkgrid">'+labSelect(x,'ligand','Ligand',Object.entries(ligandMenu).map(([k,a])=>[k,a[0]]))+labSelect(x,'count','Number of these ligands',['1','2','3','4','5','6'])+labSelect(x,'donor','Donor on your ligand',['N','O','Cl','H','N and O'])+labSelect(x,'shape','Geometry',Object.entries(shapes))+
 li('coord','Coordination number',x.coord)+li('charge','Overall charge, including zero',x.charge)+'</div>'+slotControls+
 (q&&x.count?'<p class="caption">Your selection contains '+x.count+' '+esc(q[0].toLowerCase())+' ligand'+(x.count==='1'?'':'s')+(b?' plus the supplied '+u+' '+ligandMenu[b][0].toLowerCase()+' ligands':'')+'.</p>':'')+
 wrap(lb('Build and check','build','','primary'),lb('Compare with a valid model','sample'))+lnote(x)+
 (!x.built?'':'<div class="model-split"><div>'+modelComplex(c,x)+'</div><div>'+readings([['Complex',name],['Direct donors',r.cn],['Charge',r.q>0?'+'+r.q:r.q],['Geometry',shapes[g]]])+
 (l!=='en'?wrap(lb('Quarter-turn','spin'),lb('Reset view','north')):'')+'</div></div>'+
 formula('Charge = '+z+' + '+t+' × ('+ligandMenu[l][4]+')'+(u?' + '+u+' × ('+ligandMenu[b][4]+')':'')+' = '+r.q)+
 message(fmt(desc+(square?' You have the '+squareIsomer(x.slots)+' arrangement. Turning the drawing keeps the Cl–metal–Cl angle at '+(squareIsomer(x.slots)==='cis'?'90°':'180°')+'.':'')))+
 '<p class="caption">Fixed projection. A wedge comes forwards, a hashed bond recedes. A quarter-turn rotates the paper in its plane. Only the target compositions in this list are modelled.</p>')
}
const complexBlank=()=>({ligand:'',count:'',donor:'',shape:'',charge:'',coord:'',slots:[],isomer:'',rotation:0,built:false});
lab('W10','Build a complex','M03',{card:'1',...complexBlank()},
 ()=>['Three neutral bidentate ligands bind through both donors. How many metal–donor bonds result?',['Six','Three','Nine'],'Count the donor atoms inside the coordination sphere.'],
 x=>complexSelection(x),(x,k,v,trial)=>{
 const c=complexMenu[+x.card],[m,z,l,t,g]=c,r=complexCounts(c);
 if(k==='spin'||k==='north'){x.rotation=k==='spin'?(+x.rotation+1)%4:0;return}
 if(k==='slot'||k==='erase'){
  x.built=false;x.isomer='';x.rotation=0;
  if(k==='erase')x.slots=[];
  else if(x.slots.includes(+v))x.slots=x.slots.filter(j=>j!==+v);
  else if(x.slots.length===2)sayLab(x,false,'Clear one chloride before adding another. This formula has only two.');
  else x.slots.push(+v);
  return
 }
 if(k==='sample'){
  if(trial&&!x.ligand)return sayLab(x,false,'Choose a ligand first, or try the guided model in Explore.');
  if(g==='sq'&&x.slots.length!==2)x.slots=[0,1];x.built=true;return
 }
 const why=x.ligand!==l?'Check the first ligand against the target formula. An unlisted combination needs a separate check.':Number(x.count)!==t?'Read the small number outside the ligand brackets. One ligand can occupy several sites.':x.donor!==ligandMenu[l][2]?'Choose the atom with the available lone pair. A hydrogen attached to N or O is not the donor.':!Chem.compare(x.coord,{n:r.cn}).ok?'Count direct donor atoms, including any supplied ligands.':!Chem.compare(Chem.down(x.charge).trim().replace(/^(\d+)([+-])$/,'$2$1'),{n:r.q}).ok?'Add each ligand charge once to the metal oxidation number. A neutral complex has charge 0.':x.shape!==g?'The number of donors alone cannot distinguish two four-coordinate structures. Check the metal and the stated data.':g==='sq'&&x.slots.length!==2?'Choose two chloride positions.':g==='sq'&&x.isomer!==squareIsomer(x.slots)?'Find the two Cl positions before rotating. Are they opposite or adjacent?':'';
 x.built=!why;sayLab(x,!why,why||'The donors, charge and geometry fit the target.')
 },(x,k)=>{if(k==='card')Object.assign(x,complexBlank());x.built=false;x.rotation=0});
