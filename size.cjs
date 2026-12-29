const fs=require('fs'),C='src/brand.css';
if(!fs.existsSync(C)){console.error('ERROR: frontend folder ke andar chalao.');process.exit(1)}
let c=fs.readFileSync(C,'utf8').split('/* V4 */')[0].trimEnd();
const P='#root :is(.user-login-page,.user-register-page)';
const L='#root :is(.user-login-left,.user-register-left)';
const R='#root :is(.user-login-right,.user-register-right)';
c+=`
/* V4 */
@media(min-width:901px){
${P}{min-height:620px!important;margin:max(20px,calc((100vh - 620px)/2)) auto!important}
html body #root#root :is(.user-login-left,.user-register-left) h1{font-size:40px!important;line-height:1.15!important}
${L} :is(.user-login-left-content,.user-register-left-content){margin:auto 0!important}
${L}{display:flex!important;flex-direction:column}
${R}{display:flex!important;flex-direction:column;justify-content:center;padding:32px 55px!important}
#root :is(.user-login-card,.user-register-card){margin:0!important;width:100%}
#root :is(.user-login-card,.user-register-card) h2{font-size:29px!important;margin:4px 0!important}
#root :is(.user-login-icon,.user-register-icon){width:40px!important;height:40px!important;margin:0 0 10px!important}
#root .user-register-icon{display:none!important}
#root .user-register-card form{display:grid!important;grid-template-columns:1fr 1fr;gap:14px 12px;margin:16px 0 0!important}
#root .user-register-card form>*{margin:0!important;min-width:0}
#root .user-register-card form>:nth-child(3),#root .user-register-card form>.user-register-terms,#root .user-register-card form>.user-register-btn{grid-column:1/-1}
#root .user-register-field input{width:100%;font-size:13px!important}
#root .user-register-login{margin-top:14px!important}
}
`;
fs.writeFileSync(C,c);
console.log('DONE. Job seeker login aur registration ka size set ho gaya.');
