const fs=require('fs');
if(!fs.existsSync('src/brand.css')){console.error('ERROR: frontend folder ke andar chalao.');process.exit(1)}
const miss=[];
function edit(file,pairs){let t=fs.readFileSync(file,'utf8');for(const[a,b,done]of pairs){if(t.includes(done))continue;const n=t.replace(a,b);if(n===t)miss.push(file+' -> '+done);t=n}fs.writeFileSync(file,t)}

/* 1. Partner welcome */
edit('src/partner/PartnerLayout.jsx',[[/Welcome,\{" "\}\s*\{partnerEmail\}/,'Welcome, {String(partnerEmail).split("@")[0]}','String(partnerEmail).split']]);

/* 2. Employee -> Agent */
edit('src/employee/EmployeeSidebar.jsx',[
[/employee\?\.name \|\| "Employee"/,'employee?.name || "Agent"','employee?.name || "Agent"'],
[/employee\?\.role \|\| "Employee"/,'"Agent"','employeeRole = "Agent"']]);
for(const f of['EmployeeProfile','EmployeeDashboard','EmployeeJobDetails']){const p='src/employee/'+f+'.jsx';fs.writeFileSync(p,fs.readFileSync(p,'utf8').replace(/"Employee"/g,'"Agent"').replace(/Recruitment Employee/g,'Recruitment Agent'))}

/* 3. Resumes in admin menu */
edit('src/admin/AdminLayout.jsx',[
[/Handshake \} from "lucide-react"/,'Handshake, FileUser } from "lucide-react"','FileUser }'],
[/(\r?\n[ \t]*\{\/\* PARTNERS \*\/\})/,'\n          <NavLink to="/admin/resumes" onClick={closeSidebar}>\n            <span><FileUser size={18} /></span>\n            Resumes\n          </NavLink>\n$1','to="/admin/resumes"']]);
edit('src/admin/AdminApp.jsx',[[/const more = \[/,'const more = [["/admin/resumes", "Resumes"], ','["/admin/resumes", "Resumes"]']]);

let c=fs.readFileSync('src/brand.css','utf8').split('/* V8 */')[0].trimEnd();
c+=`
/* V8 */
@media(max-width:900px){
html body #root#root .partner-topbar h1,html body #root#root .partner-content header h1{font-size:18px!important;line-height:1.3!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:calc(100vw - 36px)}
}
`;
fs.writeFileSync('src/brand.css',c);
console.log(miss.length?'DHYAN DO, ye badlav nahi hue:\n'+miss.join('\n'):'DONE. Teeno kaam ho gaye.');
