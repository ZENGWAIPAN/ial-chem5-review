figures.edtaMap=()=>{
 // A symmetric connectivity map. The four arms are kept apart for donor counting.
 let s='';
 const site=(x,y,t)=>circ(x,y,21,'#e5f3ed',teal,2)+txt(x,y+7,t,21,teal,'middle',700);
 for(const f of [-1,1]){
  const x=n=>270+f*n;
  s+=site(x(114),173,'N')+line('M'+x(92)+' 173H'+x(71)+'M'+x(22)+' 173H270',ink,2.35)+txt(x(47),180,'CH₂',21);
  for(const g of [-1,1]){
   const y=n=>173+g*n;
   s+=line('M'+x(114)+' '+y(23)+'V'+y(78)+'M'+x(128)+' '+y(97)+'H'+x(174),ink,2.3)+txt(x(103),y(97)+7,f===1?'H₂C':'CH₂',21);
   s+=txt(x(190),y(97)+7,'C',21);
   s+=line('M'+x(201)+' '+y(110)+'l'+(f*19)+' '+(g*22)+'M'+x(206)+' '+y(105)+'l'+(f*19)+' '+(g*22),ink,2.25);
   s+=txt(x(234),y(145)+7,'O',21);
   s+=line('M'+x(202)+' '+y(85)+'L'+x(219)+' '+y(65),ink,2.3)+site(x(234),y(48),'O⁻');
  }
 }
 s+=txt(270,47,'EDTA⁴⁻',24,ink,'middle',650)+txt(270,291,'6 donor atoms',18,teal,'middle',650)+txt(270,316,'1 ligand',17);
 return [svg(540,345,'Two nitrogen donors linked by CH₂CH₂. Each nitrogen also binds two CH₂COO⁻ arms. One oxygen from each arm is highlighted, making six donors altogether.',s),'Fig. M02b   Follow one continuous ligand. The circles mark a possible set of donors. Each carboxylate contributes one O. Its two oxygen atoms share the negative charge by delocalisation. This flat map shows connectivity, not the shape around a metal.']
};
figures.catalystSites=()=>{
 const id='cat'+ ++serial;
 let s=marker(id,copper);
 for(const x0 of [42,353]){
  for(let i=0;i<4;i++)s+=circ(x0+i*51,162,23,'#d9e7e4','#647e7e',1.6)+circ(x0+i*51-6,155,5,'#fffefa');
 }
 for(const [j,k] of ['C','N','C','N'].entries()){
  const x=42+j*51;
  s+=line('M'+x+' 138V113',teal,2.2)+line('M'+x+' 85V63',copper,2.8,'stroke-dasharray="4 5"');
  s+=txt(x,56,'O',23,copper)+txt(x,106,k,23,k==='N'?teal:ink,'middle',650)
 }
 for(const [j,k] of ['CO₂','N₂','CO₂'].entries()){
  const x=359+73*j;
  s+=ar('M'+x+' 121V72',id,copper,2.2)+txt(x,56,k,22,ink,'middle',650)
 }
 s+=ar('M218 102H328',id,copper,2.25)+txt(273,86,'Reaction',16,copper);
 s+=txt(119,219,'Occupied sites',19,ink,'middle',650)+txt(430,219,'Sites free again',19,ink,'middle',650);
 return [svg(547,239,'Four metal sites hold two CO and two NO molecules. Following reaction, two carbon dioxide molecules and one nitrogen molecule leave. The same sites can be used again.',s),'Fig. M10b   Adsorption weakens bonds in the reactants, shown by broken lines. After the atoms rearrange, the products desorb. The sketch counts atoms and sites. It does not show an elementary step or a specific binding geometry.']
};
const checkDrawings={
 '16.4':['she'],'16.5(ii)':['measure'],'16.19':['fuel'],
 '17.8':['colour'],'17.13':['geometry'],'17.15':['geometry'],'17.16':['donor','edtaMap'],'17.17':['chelate'],'17.18':['vanadium'],'17.22':['matrix'],'17.24(iii)':['ligands'],'17.29(i)':['catalystSites'],'17.32':['rate'],
 '18.2':['benzene'],'18.5':['mechbrom','mechnitro','mechalkyl','mechacyl'],'18.6':['phenol'],
 '19.1':['names'],'19.6':['azo'],'19.8(i)':['condensationPair'],'19.8(ii)':['additionPair'],'19.11(ii)':['mirrorAla','polarimeter'],'19.11(iii)':['neutralPair'],
 '20.1':['specEster'],'20.4':['aspirin'],'20.5(i)':['distil'],'20.5(iii)':['separate'],'20.5(vi)':['distil'],'20.5(ix)':['distil']
};
function compareFigures(id){
 const names=checkDrawings[id];
 if(!names)return '';
 return '<div class="check-drawings">'+names.map(k=>drawPic(k)).join('')+'</div>'
}
