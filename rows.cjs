const fs=require('fs'),C='src/brand.css';
if(!fs.existsSync(C)){console.error('ERROR: frontend folder ke andar chalao.');process.exit(1)}
let c=fs.readFileSync(C,'utf8').split('/* V9 */')[0].trimEnd();
const R='html body #root#root .partner-dashboard-list-row';
c+=`
/* V9 */
${R}{display:flex!important;flex-wrap:wrap;align-items:center;gap:12px 16px;padding:16px!important;min-width:0}
${R}>*{min-width:0;margin:0!important}
${R} .partner-dashboard-list-title{flex:1 1 100%;display:flex;align-items:center;gap:12px}
${R} .partner-dashboard-list-title>div{min-width:0;display:flex;flex-direction:column;gap:2px;overflow-wrap:anywhere}
${R} .partner-dashboard-list-icon{flex:0 0 36px;width:36px!important;height:36px!important;display:grid;place-items:center;border-radius:50%;color:#fff!important;-webkit-text-fill-color:#fff!important}
${R} .partner-dashboard-list-meta{display:flex;flex-direction:row;align-items:center;gap:10px}
${R} .partner-dashboard-list-actions{margin-left:auto!important;display:flex;gap:8px;flex-wrap:nowrap}
${R} .partner-dashboard-list-actions button{width:auto!important;height:36px!important;min-height:36px;padding:0 16px!important;white-space:nowrap;line-height:1!important}
html body #root#root .partner-dashboard-list-panel{min-width:0}
`;
fs.writeFileSync(C,c);
console.log('DONE. Partner dashboard rows align ho gaye.');
