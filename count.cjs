const fs=require('fs'),D='src/partner/';
if(!fs.existsSync(D+'PartnerJobs.jsx')){console.error('ERROR: frontend folder ke andar chalao.');process.exit(1)}
const miss=[];
function edit(f,re,to,done){let t=fs.readFileSync(D+f,'utf8');if(t.includes(done))return;const n=t.replace(re,to);if(n===t)miss.push(f+' -> '+done);fs.writeFileSync(D+f,n)}
const imp='import useAppCounts from "./useAppCounts";\n';

fs.writeFileSync(D+'useAppCounts.js',`import { useEffect, useState } from "react";

const BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function useAppCounts() {
  const [count, setCount] = useState(() => () => "...");
  useEffect(() => {
    fetch(\`\${BASE}/api/partners/applications\`, { headers: { Authorization: \`Bearer \${localStorage.getItem("ragasPartnerToken") || ""}\` } })
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok || !json.success) throw new Error();
        const map = {};
        (json.data || []).forEach((a) => {
          const key = String(a.jobId?._id || a.jobId);
          map[key] = (map[key] || 0) + 1;
        });
        setCount(() => (jobId) => map[String(jobId)] || 0);
      })
      .catch(() => setCount(() => () => "-"));
  }, []);
  return count;
}
`);

/* 1. Dashboard buttons hatao */
edit('PartnerDashboard.jsx',/[ \t]*<div className="partner-dashboard-list-actions">[\s\S]*?<\/div>[ \t]*\r?\n/g,'{/* row actions removed */}\n','row actions removed');

/* 2. My Jobs count */
edit('PartnerJobs.jsx',/(const \[statusFilter[\s\S]*?;)/,'$1\n  const appCount = useAppCounts();','= useAppCounts()');
edit('PartnerJobs.jsx',/const applications =\s*job\.applicationCount \?\?[\s\S]*?: 0\s*\);/,'const applications = appCount(job._id || job.id);','appCount(job._id');
edit('PartnerJobs.jsx',/^/,imp,'from "./useAppCounts"');

/* 3. Job Details count */
edit('PartnerJobDetails.jsx',/(const \{ id \} = useParams\(\);)/,'$1\n  const appCount = useAppCounts();','= useAppCounts()');
edit('PartnerJobDetails.jsx',/\{job\.applicationCount \?\?\s*job\.applicationsCount \?\?\s*0\}/,'{appCount(id)}','{appCount(id)}');
edit('PartnerJobDetails.jsx',/^/,imp,'from "./useAppCounts"');

console.log(miss.length?'DHYAN DO, ye badlav nahi hue:\n'+miss.join('\n'):'DONE. Buttons hat gaye, application count theek ho gaya.');
