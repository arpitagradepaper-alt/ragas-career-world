const fs=require('fs');
const F='src/components/Footer.jsx',C='src/brand.css';
if(!fs.existsSync(F)||!fs.existsSync(C)){console.error('ERROR: frontend folder ke andar chalao.');process.exit(1)}
const t=fs.readFileSync(F,'utf8');
fs.writeFileSync(F,t.replace(/[ \t]*<button onClick=\{\(\) => scrollToSection\("post-a-job"\)\}>\s*Post a Job\s*<\/button>\s*?\r?\n/,''));
let c=fs.readFileSync(C,'utf8').split('/* FOOTER-LIGHT */')[0].trimEnd();
const f='html body footer.site-footer';
c+=`
/* FOOTER-LIGHT */
${f}{background:linear-gradient(180deg,#F7FBFC,#EAF5F6)!important;border-top:4px solid var(--teal)!important}
${f} .footer-logo img{background:transparent!important;padding:0!important;border-radius:0!important;width:250px!important}
${f} h3{color:var(--navy)!important}
${f} .footer-description,${f} .footer-column button,${f} .footer-contact-item span{color:#44546F!important}
${f} .footer-contact-item strong{color:var(--navy)!important}
${f} .footer-column button:hover,${f} .footer-contact-item:hover span,${f} .footer-legal button:hover{color:var(--teal-deep)!important}
${f} .footer-contact-item svg{color:var(--teal-deep)!important}
${f} .footer-social a{background:#fff!important;border-color:#CFE4E6!important;color:var(--navy)!important}
${f} .footer-social a:hover{background:var(--teal-deep)!important;border-color:var(--teal-deep)!important;color:#fff!important}
${f} .footer-whatsapp{background:var(--teal-deep)!important;border-color:var(--teal-deep)!important;color:#fff!important}
${f} .footer-whatsapp:hover{background:var(--navy)!important;border-color:var(--navy)!important}
${f} .footer-bottom{background:var(--navy)!important;border:0!important;padding-right:110px!important}
${f} .footer-bottom span,${f} .footer-legal button{color:#C9D6E8!important}
`;
fs.writeFileSync(C,c);
console.log('DONE. Footer light ho gaya, Post a Job hat gaya.');
