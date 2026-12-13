// Ring positions run clockwise, 1 (array index 0) at the top.
function aryl(x,y,r,groups,marks=[],extension=.52,size=18){
 let s=ring(x,y,r);
 const pts=ringPts(x,y,r);
 for(const [j,t] of Object.entries(groups)){
  const [a,b]=pts[+j],dx=a-x,dy=b-y;
  const anchor=dx< -1?'end':dx>1?'start':'middle';
  s+=line('M'+a+' '+b+'l'+dx*extension+' '+dy*extension,ink,2.25)+txt(a+(extension+.09)*dx,b+(extension+.09)*dy+(Math.abs(dx)<1?(dy<0?-4:15):6),t,size,teal,anchor,650)
 }
 for(const j of marks){const [a,b]=pts[j];s+=circ(a,b,10,'#f7e5d6',copper,1.25)+txt(a,b+4.5,j+1,13,copper,'middle',650)}
 return s
}
figures.polarise=()=>{
 const id='pol'+ ++serial;
 let s=marker(id,copper)+ring(401,165,54)+txt(140,168,'H₂C',22,ink,'end')+txt(200,168,'CH₂',22,ink,'start')+line('M147 155H193M147 165H193',ink,3)+txt(170,244,'Localised π bond',17)+txt(401,244,'Delocalised π system',17);
 for(const [x,n] of [[170,63],[401,25]]){
  s+=txt(x,38,'Br',21)+txt(x,99,'Br',21)+line('M'+x+' 45v32',ink,2.3)+txt(x+23,99,'δ⁺',20,copper,'start',650)+txt(x+23,38,'δ⁻',20,copper,'start',650);
  s+=ar('M'+(x-34)+' '+(62+n/2)+'v-'+n,id,copper,2.3)+txt(x-49,57,n===63?'Larger':'Smaller',15,copper,'end')+txt(x-49,76,'shift',15,copper,'end')
 }
 return [svg(548,263,'The localised alkene bond induces a larger dipole in bromine than benzene does. The nearer bromine is partially positive.',s),'Fig. A02   The straight arrows compare the shift of electron density along Br₂. A longer arrow represents stronger polarisation. This is a qualitative comparison.']
};
figures.areneMap=()=>[svg(520,246,'Both chains add two carbons. Ethylbenzene has CH₂ next to the ring, whereas the ketone has a carbonyl carbon there.',aryl(132,141,52,{0:'CH₂CH₃'})+aryl(388,141,52,{0:'COCH₃'})+txt(132,225,'Alkylation',18)+txt(388,225,'Acylation',18)),'Fig. A03   Read the first new carbon from the ring outwards. Does it carry a double bond to oxygen?'];
figures.phenol=()=>[svg(510,265,'Positions 2, 4 and 6 of phenol are labelled. The product has one bromine at each and retains OH.',aryl(120,138,61,{0:'OH'},[1,3,5],.42)+aryl(382,138,61,{0:'OH',1:'Br',3:'Br',5:'Br'},[],.42)+txt(250,145,'→',28)+txt(250,112,'3Br₂',17)),'Fig. A05   Phenol and 2,4,6-tribromophenol. Each Br replaces one ring H. Three HBr molecules are also formed.'];
const mechSet={
 brom:['Bromination','Br⁺','Br','Br₂ + FeBr₃ → Br⁺ + FeBr₄⁻','FeBr₄⁻ + H⁺ → FeBr₃ + HBr','Br','Bromobenzene','FeBr₃'],
 nitro:['Nitration','NO₂⁺','NO₂','HNO₃ + H₂SO₄ → NO₂⁺ + HSO₄⁻ + H₂O','HSO₄⁻ + H⁺ → H₂SO₄','N','Nitrobenzene','H₂SO₄'],
 alkyl:['Alkylation','CH₃⁺','CH₃','CH₃Cl + AlCl₃ → CH₃⁺ + AlCl₄⁻','AlCl₄⁻ + H⁺ → AlCl₃ + HCl','C','Methylbenzene','AlCl₃'],
 acyl:['Acylation','C⁺(=O)CH₃','COCH₃','CH₃COCl + AlCl₃ → CH₃CO⁺ + AlCl₄⁻','AlCl₄⁻ + H⁺ → AlCl₃ + HCl','C','1-Phenylethanone','AlCl₃']
};
function interrupted(x,y,r,g,mode='ok',charge='+',leaving='H'){
 const ext=31;
 let s=ring(x,y,r,'blank');
 if(mode==='full')s+=circ(x,y,r*.6,'none',ink,2.6);
 else s+='<g transform="translate('+x+' '+y+') rotate('+(mode==='bottom'?180:0)+')">'+line('M'+(-.47*r)+' '+(-.37*r)+'A'+(.6*r)+' '+(.6*r)+' 0 1 0 '+(.47*r)+' '+(-.37*r),ink,2.6)+'</g>';
 s+=line('M'+x+' '+(y-r)+'l-26 -31M'+x+' '+(y-r)+'l26 -31',ink,2.25)+txt(x-35,y-r-ext-4,leaving,19)+txt(x+28,y-r-ext-4,g,18,teal,'start',650);
 if(charge)s+=txt(x,y+6,charge,23,copper,'middle',650);
 return s
}
function mechArt(k='nitro',error=false){
 const id='mech'+ ++serial,[name,e,g,gen,regen,atom,prod]=mechSet[k];
 let s=marker(id,copper)+ring(83,143,49)+txt(91,47,e,19,teal,'start',650)+ar('M71 117Q34 59 89 43',id,copper,2.7)+txt(170,149,'→',23)+interrupted(260,143,49,g)+ar(error?'M226 53Q158 99 249 115':'M247 78Q174 75 244 117',id,copper,2.7)+txt(359,149,'→',23)+aryl(450,143,49,{0:g},[],.68);
 s+=txt(83,228,'1   Attack',16)+txt(260,228,'2   Loss of H⁺',16)+txt(450,228,'3   Product',16);
 return svg(540,253,name+'. Ring pair goes to '+atom+'. The intermediate has H and '+g+' on one carbon. The second arrow starts at '+(error?'the H label.':'the C–H bond and returns into the ring.')+' Product, '+prod+'.',s)
}
figures.mechanism=({k='nitro'}={})=>[mechArt(k),'Fig. A04   '+mechSet[k][0]+'. The first arrow uses a ring pair. The second returns the C–H pair to the ring. The acid–base step is abbreviated.'];
for(const k of Object.keys(mechSet))figures['mech'+k]=()=>[mechArt(k),mechSet[k][3]+'.  '+mechSet[k][4]+'. Formal electrophile and catalyst bookkeeping.'];
figures.wrongAcyl=()=>[mechArt('acyl',true),'A student’s proposal. Inspect both arrows before you commit.'];
