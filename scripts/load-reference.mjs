export default (d,{rows,assert})=>{
 const base='https://qualifications.pearson.com/content/dam/pdf/International%20Advanced%20Level/Chemistry/2018/';
 d.links={book:base+'Teaching-and-Learning-Materials/IAL_Chemistry%202018_Data_booklet_Issue_1_March%202019.pdf',guide:base+'Teaching-and-Learning-Materials/teacher-practical-guide.pdf',spec:base+'Specification-and-Sample-Assessment/International-A-Level-Chemistry-Spec.pdf',sample:base+'Specification-and-Sample-Assessment/International-A-Level-Chemistry-SAMs.pdf',subject:'https://qualifications.pearson.com/en/qualifications/edexcel-international-advanced-levels/chemistry-2018.html',past:'https://qualifications.pearson.com/en/support/support-topics/exams/past-papers.html'};
 d.reference={E:[],IR:[],NMR:[]};
 for(const [key,a,b] of rows('reference')){assert(d.reference[key]&&a&&b);d.reference[key].push([a,b])}
 const volts=d.reference.E.slice(1).map(x=>Number(x[1].replace('−','-')));
 assert(volts.every((n,i)=>Number.isFinite(n)&&(i===0||volts[i-1]<=n)));
};
