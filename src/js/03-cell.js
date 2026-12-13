// The reduction rows each use a single signed table value. Water is the solvent in notation.
const halves={
 Zn:['Zn²⁺ / Zn',-.76,'Zn',['Zn(s)','Zn²⁺(aq)'],{'Zn²⁺':1},{Zn:1},2,'#dae8e5','#91a2a5'],
 Cu:['Cu²⁺ / Cu',.34,'Cu',['Cu(s)','Cu²⁺(aq)'],{'Cu²⁺':1},{Cu:1},2,'#97d5ea','#c1794d'],
 H:['H⁺ / H₂',0,'Pt',['Pt(s)','H₂(g)','H⁺(aq)'],{'H⁺':2},{'H₂':1},2,'#dbece9','#6e7a84','H₂'],
 Fe:['Fe³⁺ / Fe²⁺',.77,'Pt',['Pt(s)','Fe²⁺(aq), Fe³⁺(aq)'],{'Fe³⁺':1},{'Fe²⁺':1},1,'#e3d8a4','#6e7a84'],
 Mn:['MnO₄⁻ / Mn²⁺ in acid',1.51,'Pt',['Pt(s)','Mn²⁺(aq), H⁺(aq), MnO₄⁻(aq)'],{'MnO₄⁻':1,'H⁺':8},{'Mn²⁺':1,'H₂O':4},5,'#ba8fc7','#6e7a84'],
 Ag:['Ag⁺ / Ag',.80,'Ag',['Ag(s)','Ag⁺(aq)'],{'Ag⁺':1},{Ag:1},1,'#e3ecea','#b1bdc0'],
 Cl:['Cl₂ / Cl⁻',1.36,'Pt',['Pt(s)','Cl₂(g)','Cl⁻(aq)'],{'Cl₂':1},{'Cl⁻':2},2,'#d7e4c1','#6e7a84','Cl₂']
};
function cellSide(k,right){
 if(k==='Mn')return right?'[MnO₄⁻(aq) + 8H⁺(aq)], [Mn²⁺(aq) + 4H₂O(l)] | Pt(s)':'Pt(s) | [Mn²⁺(aq) + 4H₂O(l)], [MnO₄⁻(aq) + 8H⁺(aq)]';
 if(k==='Fe')return right?'Fe³⁺(aq), Fe²⁺(aq) | Pt(s)':'Pt(s) | Fe²⁺(aq), Fe³⁺(aq)';
 const v=halves[k][3].slice();
 if(k==='H'||k==='Cl')v[2]='2'+v[2];
 return (right?v.reverse():v).join(' | ')
}
const signed=(n,d=2)=>Math.abs(n)<.5*10**(-d)?(0).toFixed(d):(n<0?'−':'+')+Math.abs(n).toFixed(d);
const chemSum=obj=>Object.entries(obj).filter(([,n])=>n).map(([k,n])=>(n===1?'':n)+k).join(' + ');
function halfLine(k,oxidise=false){
 const h=halves[k],a=chemSum(h[4]),b=chemSum(h[5]),e=(h[6]===1?'':h[6])+'e⁻';
 return oxidise?b+' → '+a+' + '+e:a+' + '+e+' → '+b
}
function combine(ox,red){
 const a=halves[ox],b=halves[red];let n=a[6];while(n%b[6])n+=a[6];
 let r={},p={};
 for(const [dest,sub,mult] of [[r,b[4],n/b[6]],[r,a[5],n/a[6]],[p,b[5],n/b[6]],[p,a[4],n/a[6]]])for(const k in sub)dest[k]=(dest[k]||0)+mult*sub[k];
 for(const k in r)if(p[k]){const c=Math.min(r[k],p[k]);r[k]-=c;p[k]-=c}
 return chemSum(r)?chemSum(r)+' → '+chemSum(p):'No net reaction'
}
function cell(l='Zn',r='Cu',leads=false,load=false){
 const a=halves[l],b=halves[r],E=+(b[1]-a[1]).toFixed(2),ox=E>0?l:r,red=E>0?r:l;
 return{l,r,a,b,E,leads,load,reading:leads?-E:E,flow:load&&E!==0,ox,red,donor:Object.keys(halves[ox][5])[0],acceptor:Object.keys(halves[red][4])[0],eq:combine(l,r),discharge:combine(ox,red),diagram:cellSide(l,false)+' ‖ '+cellSide(r,true)}
}
let serial=0;
const svg=(w,h,label,body,cn='')=>'<svg class="diagram '+cn+'" viewBox="0 0 '+w+' '+h+'" role="img" aria-label="'+esc(label)+'" xmlns="http://www.w3.org/2000/svg">'+body+'</svg>';
const txt=(x,y,t,s=16,fill='currentColor',anchor='middle',weight=500,attr='')=>'<text x="'+x+'" y="'+y+'" fill="'+fill+'" text-anchor="'+anchor+'" font-size="'+s+'" font-weight="'+weight+'" '+attr+'>'+esc(t)+'</text>';
const line=(d,c='currentColor',w=2,more='')=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" '+more+'/>';
const circ=(x,y,r,c='white',stroke='none',w=1)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="'+stroke+'" stroke-width="'+w+'"/>';
function marker(id,c){return '<defs><marker id="'+id+'" markerWidth="7" markerHeight="7" refX="5.8" refY="3" orient="auto" markerUnits="strokeWidth"><path d="M0 0L6 3 0 6 1.5 3Z" fill="'+c+'"/></marker></defs>'}
const ar=(d,id,c='#00665c',w=2)=>line(d,c,w,'marker-end="url(#'+id+')"');
const ink='#1b3439',copper='#97441f',teal='#00675c';
function cellArt(m,hidden=false){
 const id='cell'+(++serial),left=m.leads?'#a44324':ink,right=m.leads?ink:'#a44324',pos=m.E>0;
 let s='<defs><pattern id="'+id+'g" width="18" height="18" patternUnits="userSpaceOnUse"><path d="M18 0H0V18" stroke="#73918a" opacity=".16" fill="none"/></pattern></defs><rect width="560" height="356" fill="url(#'+id+'g)"/>'+marker(id,teal);
 const read=hidden?'?.??':signed(m.reading);
 if(m.load){
  s+=line('M196 52H225l8 -14 14 28 14 -28 14 28 14 -28 14 28 14 -28 9 14H364',ink,3)+txt(280,23,'LOAD',14,ink,'middle',700);
 }else{
  s+='<rect x="190" y="17" width="180" height="80" rx="10" fill="#223d3e" stroke="#102a2d" stroke-width="2"/><rect x="203" y="29" width="154" height="45" rx="4" fill="#edf4da"/>'+txt(280,61,read+' V',28,ink,'middle',600,'class="digits"')+txt(280,90,'HIGH RESISTANCE',13,'#fff','middle',600,'letter-spacing="1"')
 }
 for(const i of [0,1]){
  const x=i?440:120,lead=i?right:left,h=i?m.b:m.a,k=i?m.r:m.l;
  const wire='M'+(i?364:196)+' 52 H'+(i?417:143)+' Q'+x+' 52 '+x+' 77 V110';
  s+=line(wire,'#fff',8)+line(wire,lead,4)+circ(i?364:196,52,6,lead,'#fff',1.6);
  if(!m.load)s+=txt(x+(i?54:-54),59,lead===ink?'black':'red',17,lead,'middle',600);
  s+='<g transform="translate('+x+' 0)">';
  s+='<path d="M-89 197H89V293Q89 305 77 305H-77Q-89 305-89 293Z" fill="'+h[7]+'" opacity=".84"/>'+line('M-90 180V291Q-90 306-74 306H74Q90 306 90 291V180l8-9H-98l8 9','#547277',2.5)+line('M-86 196H86','#638688',1.3);
  for(let j=0;j<5;j++)s+=line('M-82 '+(209+j*17)+'h'+(j%2?8:14),'#5e7b7f',1.4);
  s+='<rect x="-15" y="104" width="30" height="172" rx="2" fill="'+h[8]+'" stroke="#46575a" stroke-width="1.5"/>'+line('M-11 107v165','#ffffff88',2.4)+line('M-4 102V80h8v22l7 13H-11Z',lead,4);
  s+=txt(-25,145,h[2],19,ink,'end',700);
  const ions=k==='Fe'?['Fe³⁺','Fe²⁺']:k==='Mn'?['MnO₄⁻','Mn²⁺','H⁺']:[h[3].at(-1).split('(')[0]];
  for(const [j,a] of [[0,[-45,226]],[1,[48,265]],[2,[-40,280]]]){
   const t=ions[j%ions.length];if(i===1&&j===0)a[0]=51;if(i===1&&j===1)a[0]=-43;if(i===1&&j===2)a[0]=51;
   s+=circ(...a,20,'#ffffffbf','#436066',1)+txt(a[0],a[1]+5,t,t.length>4?12:16,ink,'middle',600)
  }
  if(h[9])s+=line('M25 245V126H74','#4b7371',6)+line('M25 245V126H74','#fff',3)+[0,1,2].map(j=>circ(28+j%2*3,256-j*20,3,'white','#355')).join('')+txt(56,115,h[9],16);
  s+=txt(0,333,signed(h[1])+' V',21,ink,'middle',650)+' </g>';
 }
 const bridge='M181 212V163Q181 142 203 142H357Q379 142 379 163V212';
 s+=line(bridge,'#587371',17)+line(bridge,'#fffcf0',13)+line(bridge,'#ccab72',6,'stroke-dasharray="1 4"')+txt(280,126,'Salt bridge',16,ink,'middle',600);
 if(m.flow){
  s+=ar(pos?'M133 31H196':'M196 31H133',id)+ar(pos?'M367 31H431':'M431 31H367',id)+txt(166,22,'e⁻',17,teal)+txt(396,22,'e⁻',17,teal);
  s+=ar('M267 171H219',id)+ar('M293 171H341',id)+txt(242,193,pos?'NO₃⁻':'K⁺',15,teal)+txt(318,193,pos?'K⁺':'NO₃⁻',15,teal)
 }
 const rows=m.a[0]+' on the left, '+signed(m.a[1])+' V. '+m.b[0]+' on the right, '+signed(m.b[1])+' V. ';
 const circuit=m.load?'External load. '+(m.flow?'Electrons go from '+(pos?'left to right':'right to left')+'. In the bridge, nitrate moves '+(pos?'left':'right')+' and potassium moves '+(pos?'right':'left')+'.':'No net flow.'):
  'High-resistance meter. Red lead on the '+(m.leads?'left':'right')+', black on the '+(m.leads?'right':'left')+'. '+(hidden?'Reading covered.':'Reading '+read+' V.');
 return svg(560,356,rows+circuit,s,'cell-figure')
}
figures.cell=()=>[cellArt(cell('Cu','Zn')),'Fig. R04   Red is on zinc. The meter samples the potential at red relative to black.'];
figures.exchange=()=>{
 let id='metal'+ ++serial,s=marker(id,teal);
 for(let j=0;j<3;j++)for(let i=0;i<5;i++)if(!(j===0&&i===3))s+=circ(58+i*44,137+j*40,21,'#afc4c3','#435e63',1.5);
 s+=circ(212,50,27,'#e0efeb',teal,2)+txt(212,56,'Zn²⁺',18)+ar('M189 120Q175 82 197 75',id)+txt(65,53,'Solution',17)+txt(146,184,'Zn(s)',20,ink,'middle',700)+ar('M252 157C320 157 288 48 360 48',id)+txt(294,87,'2e⁻',18,teal)+txt(420,53,'through wire',16);
 s+=line('M349 113h174','#b0bdbb',1)+txt(436,150,'Cu²⁺ + 2e⁻',21)+txt(436,186,'↓',23,copper)+txt(436,219,'Cu(s)',21,copper);
 return [svg(560,260,'A zinc atom becomes a zinc ion. Two electrons travel along a wire and reduce a copper ion.',s),'Fig. R01   A small part of the surface during discharge. The counter-ions in solution are omitted.']
};
