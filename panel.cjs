const fs=require('fs'),C='src/brand.css';
if(!fs.existsSync(C)){console.error('ERROR: frontend folder ke andar chalao.');process.exit(1)}
let c=fs.readFileSync(C,'utf8').split('/* V6 */')[0].trimEnd();
const S='html body #root#root :is(.admin-sidebar,.employee-sidebar,.partner-sidebar)';
const B='html body #root#root :is(.admin-brand,.employee-sidebar-brand,.partner-panel-brand)';
const I=':is(nav a,nav button,[class*="bottom"] a,[class*="bottom"] button,[class*="footer"] a,[class*="footer"] button,[class*="logout"],[class*="website"])';
c+=`
/* V6 */
${S}{background:#F2F9F9!important;background-image:none!important;border-right:1px solid #DCEDEE!important;box-shadow:none!important;color:var(--navy)!important;scrollbar-width:thin;scrollbar-color:#BFDDE0 transparent}
${S} *{scrollbar-width:thin;scrollbar-color:#BFDDE0 transparent}
${S} :is(div,section,nav){background-color:transparent!important;border-color:#DCEDEE!important}
${S} :is(p,span,strong,small,h2,h3,h4,svg){color:var(--navy)!important;-webkit-text-fill-color:var(--navy)!important}
${S} ${I}{color:var(--navy)!important;-webkit-text-fill-color:var(--navy)!important;background:transparent!important;border-color:#DCEDEE!important;box-shadow:none!important}
${S} ${I}:hover{background:#E2F1F2!important}
${S} nav a:is(.active,.partner-nav-active){background:var(--teal-deep)!important}
${S} nav a:is(.active,.partner-nav-active),${S} nav a:is(.active,.partner-nav-active) *{color:#fff!important;-webkit-text-fill-color:#fff!important}
${S} [class*="avatar"]{background:var(--navy)!important}
${S} [class*="avatar"],${S} [class*="avatar"] *{color:#fff!important;-webkit-text-fill-color:#fff!important}
${B}{display:block!important;flex-shrink:0;width:100%!important;flex:0 0 auto;align-self:stretch;height:76px!important;min-height:76px;margin:0!important;padding:0!important;border:0!important;border-radius:0!important;box-shadow:none!important;background:url("./assets/ragas-logo.png") center/min(200px,80%) auto no-repeat!important}
${B}>*{display:none!important}
html body #root#root .partner-sidebar-header .partner-panel-brand{flex:1 1 auto!important;min-width:190px}
`;
fs.writeFileSync(C,c);
console.log('DONE. Teeno panel ke sidebar light ho gaye.');
