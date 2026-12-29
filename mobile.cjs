const fs=require('fs'),C='src/brand.css';
if(!fs.existsSync(C)){console.error('ERROR: frontend folder ke andar chalao.');process.exit(1)}
let c=fs.readFileSync(C,'utf8').split('/* V7 */')[0].trimEnd();
c+=`
/* V7 */
@media(max-width:900px){
html body #root#root :is(.admin-main,.partner-content)::before{content:"";display:block;width:100%;height:60px;box-sizing:border-box;background:#fff url("./assets/ragas-logo.png") 14px center/auto 36px no-repeat;border-bottom:3px solid var(--navy)}
}
`;
fs.writeFileSync(C,c);
console.log('DONE. Admin aur partner mobile par logo lag gaya.');
