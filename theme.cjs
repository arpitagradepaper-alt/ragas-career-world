const fs=require('fs'),path=require('path'),zlib=require('zlib'),os=require('os');
const die=m=>{console.error('ERROR: '+m);process.exit(1)};
if(!fs.existsSync('src/components/Navbar.jsx'))die('Ye command frontend folder ke andar chalao.');
const H=os.homedir(),N='2-horizontal-transparent.png';
const logo=[process.argv[2],...['Downloads','Desktop','OneDrive/Desktop','OneDrive/Downloads','Pictures'].map(d=>path.join(H,d,N)),N].find(p=>p&&fs.existsSync(p));
if(!logo)die('Logo nahi mila. '+N+' ko Downloads folder me rakho.');
const BK='../frontend-backup-brand';
if(fs.existsSync(BK))die('Backup pehle se hai, yaani script chal chuki hai. Pehle restore karo.');

/* PNG read / write */
const b=fs.readFileSync(logo);
const W=b.readUInt32BE(16),Hh=b.readUInt32BE(20);
if(b[24]!==8||b[25]!==6||b[28]!==0)die('Logo transparent 8-bit PNG hona chahiye.');
const idat=[];for(let o=8;o<b.length;){const n=b.readUInt32BE(o),t=b.toString('ascii',o+4,o+8);if(t==='IDAT')idat.push(b.subarray(o+8,o+8+n));o+=12+n}
const raw=zlib.inflateSync(Buffer.concat(idat)),S=W*4,px=Buffer.alloc(S*Hh);
for(let y=0;y<Hh;y++){const f=raw[y*(S+1)];for(let x=0;x<S;x++){const i=y*S+x,a=x>=4?px[i-4]:0,u=y?px[i-S]:0,c=y&&x>=4?px[i-S-4]:0;let p=0;
if(f===1)p=a;else if(f===2)p=u;else if(f===3)p=(a+u)>>1;else if(f===4){const q=a+u-c,A=Math.abs(q-a),B=Math.abs(q-u),C=Math.abs(q-c);p=A<=B&&A<=C?a:B<=C?u:c}
px[i]=(raw[y*(S+1)+1+x]+p)&255}}
const al=(x,y)=>px[y*S+x*4+3]>20;
function bbox(l,r){let x0=W,y0=Hh,x1=0,y1=0;for(let y=0;y<Hh;y++)for(let x=l;x<r;x++)if(al(x,y)){x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y)}return[x0,y0,x1+1,y1+1]}
const crcT=[...Array(256)].map((_,n)=>{for(let k=0;k<8;k++)n=n&1?0xedb88320^(n>>>1):n>>>1;return n>>>0});
function chunk(t,d){const o=Buffer.alloc(d.length+12);o.writeUInt32BE(d.length,0);o.write(t,4);d.copy(o,8);let c=~0;for(let i=4;i<d.length+8;i++)c=crcT[(c^o[i])&255]^(c>>>8);o.writeUInt32BE((~c)>>>0,d.length+8);return o}
function save(file,[x0,y0,x1,y1],outW){const w=x1-x0,h=y1-y0,ow=Math.min(outW,w),oh=Math.round(h*ow/w),o=Buffer.alloc((ow*4+1)*oh);
for(let y=0;y<oh;y++)for(let x=0;x<ow;x++){let r=0,g=0,bl=0,a=0,n=0;
for(let j=y0+Math.floor(y*h/oh);j<y0+Math.floor((y+1)*h/oh);j++)for(let i=x0+Math.floor(x*w/ow);i<x0+Math.floor((x+1)*w/ow);i++){const k=j*S+i*4,A=px[k+3];r+=px[k]*A;g+=px[k+1]*A;bl+=px[k+2]*A;a+=A;n++}
const k=y*(ow*4+1)+1+x*4;if(a){o[k]=r/a;o[k+1]=g/a;o[k+2]=bl/a;o[k+3]=a/n}}
const hd=Buffer.alloc(13);hd.writeUInt32BE(ow,0);hd.writeUInt32BE(oh,4);hd[8]=8;hd[9]=6;
fs.writeFileSync(file,Buffer.concat([b.subarray(0,8),chunk('IHDR',hd),chunk('IDAT',zlib.deflateSync(o)),chunk('IEND',Buffer.alloc(0))]))}

/* backup */
for(const p of['src','public','index.html'])fs.cpSync(p,path.join(BK,p),{recursive:true});

/* logo + favicon */
const full=bbox(0,W);
save('src/assets/ragas-logo.png',full,900);
fs.copyFileSync('src/assets/ragas-logo.png','src/assets/ragas-logo-new.png');
let end=full[0],gap=0;
for(let x=full[0];x<full[2];x++){let ink=false;for(let y=full[1];y<full[3];y++)if(al(x,y)){ink=true;break}if(ink){end=x+1;gap=0}else if(++gap>W*0.015)break}
const ic=bbox(full[0],end),side=Math.max(ic[2]-ic[0],ic[3]-ic[1]);
const cx=(ic[0]+ic[2])>>1,cy=(ic[1]+ic[3])>>1;
/* square favicon */
{const sq=Buffer.alloc(side*side*4);for(let y=ic[1];y<ic[3];y++){const dy=y-cy+(side>>1),dx=ic[0]-cx+(side>>1);if(dy>=0&&dy<side)px.copy(sq,(dy*side+Math.max(0,dx))*4,y*S+ic[0]*4,y*S+Math.min(ic[2],ic[0]+side-Math.max(0,dx))*4)}
const o=Buffer.alloc((256*4+1)*256);for(let y=0;y<256;y++)for(let x=0;x<256;x++){const s=(Math.floor(y*side/256)*side+Math.floor(x*side/256))*4;sq.copy(o,y*1025+1+x*4,s,s+4)}
const hd=Buffer.alloc(13);hd.writeUInt32BE(256,0);hd.writeUInt32BE(256,4);hd[8]=8;hd[9]=6;
fs.writeFileSync('public/favicon.png',Buffer.concat([b.subarray(0,8),chunk('IHDR',hd),chunk('IDAT',zlib.deflateSync(o)),chunk('IEND',Buffer.alloc(0))]))}

/* colours */
const keep=new Set(['25d366','128c7e','1ebe5d','20bd5a','16a34a','15803d','166534','22c55e','dcfce7','f0fdf4','f59e0b','fbbf24','d97706','b45309','92400e','fef3c7','fffbeb']);
function hsl(r,g,bb){r/=255;g/=255;bb/=255;const M=Math.max(r,g,bb),m=Math.min(r,g,bb),l=(M+m)/2,d=M-m;if(!d)return[0,0,l];const s=d/(1-Math.abs(2*l-1));let h=M===r?((g-bb)/d)%6:M===g?(bb-r)/d+2:(r-g)/d+4;return[(h*60+360)%360,s,l]}
function rgb(h,s,l){const a=s*Math.min(l,1-l);return[0,8,4].map(n=>{const k=(n+h/30)%12;return Math.round(255*(l-a*Math.max(-1,Math.min(k-3,9-k,1))))})}
function map(r,g,bb){const hex=[r,g,bb].map(v=>v.toString(16).padStart(2,'0')).join('');if(keep.has(hex))return null;
const[h,s,l]=hsl(r,g,bb),warm=h>=18&&h<=55,green=h>=80&&h<=178;
if(!(warm||green)||s<0.1||l>0.99)return null;
if(l>=0.75)return rgb(182,Math.min(s,0.55),l);
if(l<0.22||(green&&l<0.32))return rgb(219,0.72,Math.max(0.1,Math.min(l+0.04,0.24)));
if(warm&&l>=0.42)return rgb(181,0.83,0.35);
return rgb(183,0.86,0.26)}
const hx=a=>'#'+a.map(v=>v.toString(16).padStart(2,'0')).join('').toUpperCase();
const recolor=t=>t
.replace(/(?<!&)#([0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3})(?![\w-])/g,(m,c)=>{let f=c.length===3?[...c].map(x=>x+x).join(''):c;const n=map(...[0,2,4].map(i=>parseInt(f.substr(i,2),16)));return n?hx(n)+f.slice(6):m})
.replace(/(rgba?\(\s*)(\d+)(\s*,\s*)(\d+)(\s*,\s*)(\d+)/g,(m,a,r,c,g,d,bb)=>{const n=map(+r,+g,+bb);return n?a+n[0]+c+n[1]+d+n[2]:m});
let count=0;
(function walk(d){for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name);
if(e.isDirectory())walk(p);else if(/\.(css|jsx|js)$/.test(e.name)){const t=fs.readFileSync(p,'utf8'),n=recolor(t);if(n!==t){fs.writeFileSync(p,n);count++}}}})('src');

/* footer logo */
const F='src/components/Footer.jsx';let f=fs.readFileSync(F,'utf8');
const re=/<div className="footer-logo">\s*<span className="footer-logo-mark">R<\/span>\s*<div>[\s\S]*?<\/div>\s*<\/div>/;
if(re.test(f)){f=f.replace(re,'<div className="footer-logo">\n            <img src={footerLogo} alt="RAGAS Career World" />\n          </div>');fs.writeFileSync(F,'import footerLogo from "../assets/ragas-logo.png";\n'+f.replace(/^\uFEFF/,''))}
else console.log('NOTE: footer logo block nahi mila.');

/* new look */
fs.writeFileSync('src/brand.css',`:root{--navy:#0B2350;--teal:#0FA3A6;--teal-deep:#08797F;--mist:#EEF8F8}
html body .navbar{background:#fff!important;border-bottom:1px solid #DCEDEE!important;box-shadow:0 4px 20px rgba(11,35,80,.07)}
html body .navbar .navbar-logo-image{content:normal!important;width:auto!important;height:54px!important;max-width:200px;object-fit:contain}
html body .navbar .navbar-links>a,html body .navbar .navbar-dropdown>button{color:var(--navy)!important}
html body .navbar .navbar-links>a:hover,html body .navbar .navbar-links>a.active,html body .navbar .navbar-dropdown>button:hover,html body .navbar .dropdown-menu a:hover{color:var(--teal-deep)!important;background:var(--mist)!important}
html body .navbar .navbar-cta,html body .navbar .mobile-get-started{background:var(--teal-deep)!important;border-color:var(--teal-deep)!important;color:#fff!important;transition:background .2s}
html body .navbar .navbar-cta:hover,html body .navbar .mobile-get-started:hover{background:var(--navy)!important;border-color:var(--navy)!important}
html body .footer-logo img{display:block;width:230px!important;max-width:100%;height:auto!important;background:#fff;padding:12px 14px;border-radius:10px}
html body footer:has(.footer-main){background:var(--navy)!important}
::selection{background:var(--teal);color:#fff}
:focus-visible{outline:2px solid var(--teal);outline-offset:2px}
@media(max-width:900px){html body .navbar .navbar-logo-image{height:44px!important;max-width:160px}}
`);
const M='src/main.jsx';fs.appendFileSync(M,'\nimport "./brand.css";\n');
console.log('DONE. Colours badle: '+count+' files. Backup: frontend-backup-brand');
