const fs=require('fs'),C='src/brand.css';
if(!fs.existsSync(C)){console.error('ERROR: frontend folder ke andar chalao.');process.exit(1)}
let c=fs.readFileSync(C,'utf8').split('/* V5 */')[0].trimEnd();
const F='html body #root#root .user-register-card form';
c+=`
/* V5 */
@media(min-width:901px){
${F}>:nth-child(1){grid-column:1/-1}
${F}>:nth-child(3){grid-column:auto}
${F} .user-register-field{display:flex;flex-direction:column;gap:6px}
${F} .user-register-field label{margin:0!important}
${F} .user-register-password{position:relative;width:100%;margin:0!important}
${F} .user-register-field input{box-sizing:border-box;width:100%!important;height:46px!important;margin:0!important;padding:0 14px!important;font-size:14px!important}
${F} .user-register-password input{padding:0 46px 0 11px!important;text-overflow:ellipsis}
${F} input::placeholder{font-size:12px}
html body #root#root .user-register-right{padding-left:38px!important;padding-right:38px!important}
${F} .user-register-password button{position:absolute;right:10px;top:50%;transform:translateY(-50%);margin:0!important;padding:0!important}
}
`;
fs.writeFileSync(C,c);
const J='src/pages/UserRegistration.jsx';
fs.writeFileSync(J,fs.readFileSync(J,'utf8').replace('"Create a password"','"Password"').replace('"Confirm your password"','"Re-enter"'));
console.log('DONE. Registration form align ho gaya.');
