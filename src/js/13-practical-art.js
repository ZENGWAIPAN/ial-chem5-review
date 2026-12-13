function suctionArt(product='Crystals',shade='#2d70be'){
 const id='suc'+ ++serial;
 let s=marker(id,teal);
 s+=line('M137 24V86L189 110V165M253 24V86L201 110V165',ink,2.7)
 +line('M137 77H253',ink,4,'stroke-dasharray="3 3"')+line('M138 70H252','#81948a',3)
 +'<path d="M166 125H188V142H166ZM202 125H224V142H202Z" fill="#81948a"/>'
 +line('M165 124V184L100 293Q95 306 107 306H283Q296 306 290 293L225 184V174L288 153M288 141L225 161V124',ink,2.6)
 +'<path d="M128 255H262L285 295Q287 302 280 302H110Q102 302 105 295Z" fill="#c7e1eb"/>'
 +ar('M293 146L364 123',id)+txt(380,124,'To trap & suction',16,teal,'start')
 +line('M250 51H350M256 70H370L385 85M276 283H350M154 128H98',ink,1.25)
 +txt(360,54,product,16,ink,'start')+txt(390,91,'Filter paper',16,ink,'start')
 +txt(362,288,'Filtrate',16,ink,'start')+txt(91,134,'Seal',16,ink,'end');
 for(let i=0;i<16;i++){let x=146+(i%8)*14,y=65-11*Math.floor(i/8)+Math.sin(i)*2;s+='<path d="M'+x+' '+y+'l-5 -9 9 -2 4 8Z" fill="'+shade+'" stroke="#31506a" stroke-width="0.9"/>'}
 s+=circ(194,198,4,'#6893a4')+circ(194,234,3,'#6893a4');
 return svg(545,330,'Büchner funnel and sealed side-arm flask. '+product+' above the filter paper, filtrate in the flask. Side arm leads to a trap and suction.',s)
}
figures.filtration=()=>[suctionArt('Blue complex'),'Fig. M11   A Büchner funnel on a side-arm flask. The dry mass you need belongs to the crystals above the paper. The mother liquor below can still contain dissolved copper.'];
function boilingFlask(x,y){
 return '<g transform="translate('+x+' '+y+')"><path d="M-55 8A56 56 0 0 0 55 8Z" fill="#cce2e6"/>'+line('M-14 -92V-54A56 56 0 1 0 14 -54V-92',ink,2.7)+line('M-54 8H54','#36717e',1.4)+circ(16,22,5,'none',teal)+circ(-12,36,3,'none',teal)+circ(22,-4,3,'none',teal)+line('M-60 27Q0 135 60 27',copper,6)+line('M-58 85H58',copper,3)+'</g>'
}
function refluxArt(){
 let id='ref'+ ++serial,s=marker(id,teal)+boilingFlask(176,301);
 s+=line('M162 213V18H155M190 213V18H197',ink,2.5);
 s+='<path d="M137 54H162V185H137ZM190 54H215V185H190Z" fill="#b9dfe7" stroke="#3c6b7d" stroke-width="2"/>';
 s+=ar('M94 197L146 168',id)+ar('M204 69L256 38',id)+ar('M169 206V99',id)+ar('M183 82V192',id);
 s+=txt(80,220,'Water in',16)+txt(273,29,'Water out',16)+txt(310,128,'Vertical condenser',17,ink,'start')+line('M219 122H299',ink,1.2)+txt(310,183,'Condensate returns',16,teal,'start')+line('M191 178H300',teal,1.2)+txt(310,310,'Reaction mixture',17,ink,'start')+line('M201 304H299')+txt(310,376,'Controlled heat',17,ink,'start')+line('M219 370H299');
 return svg(508,401,'Reflux with a vertical open condenser. Water enters the lower inlet, leaves above. Vapour rises and condensate returns.',s)
}
function distilArt(){
 const id='dis'+ ++serial;
 let s=marker(id,teal)+boilingFlask(91,249)+line('M77 160V44H105V92L443 237V271M105 110L428 249V271M105 110V160',ink,2.5);
 s+='<g transform="translate(170 130) rotate(23.2)"><path d="M0 -26H214V-9H0ZM0 9H214V26H0Z" fill="#c5e3ea" stroke="#326071" stroke-width="1.7"/>'+ar('M18 -14V-69',id)+ar('M196 79V14',id)+'</g>';
 s+=line('M91 19V102',copper,4)+circ(91,102,5,copper)+line('M79 47H103',ink,8)+line('M414 263H422V294L385 347H485L451 294V263H459',ink,2.3)+'<path d="M407 321H466L481 344H390Z" fill="#d1e2e7"/>';
 s+=txt(110,24,'Thermometer',16,copper,'start')+txt(232,55,'Water out',16,teal)+txt(301,293,'Water in',16,teal)+txt(392,136,'Condenser',16)+line('M352 145L322 177')+txt(436,371,'Receiver',16)+txt(94,367,'Liquid mixture',16);
 return svg(532,390,'Simple distillation. Thermometer bulb at the side arm. A downward-sloping water-cooled condenser drains into an open receiver. Coolant enters the lower end.',s)
}
figures.distil=()=>['<div>'+refluxArt()+distilArt()+'</div>','Fig. S07b   Reflux above, distillation below. Trace where a condensed drop goes in each. The cooling water stays in a separate jacket. Supports and joints are simplified.'];
