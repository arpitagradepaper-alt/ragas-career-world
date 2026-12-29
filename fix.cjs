const fs=require('fs'),zlib=require('zlib');
const A='src/assets/',L=A+'ragas-logo.png',O=A+'ragas-logo-full.png',C='src/brand.css';
if(!fs.existsSync(L)||!fs.existsSync(C)){console.error('ERROR: frontend folder ke andar chalao.');process.exit(1)}
if(!fs.existsSync(O))fs.copyFileSync(L,O);
const b=fs.readFileSync(O),W=b.readUInt32BE(16),H=b.readUInt32BE(20),id=[];
for(let o=8;o<b.length;){const n=b.readUInt32BE(o);if(b.toString('ascii',o+4,o+8)==='IDAT')id.push(b.subarray(o+8,o+8+n));o+=12+n}
const raw=zlib.inflateSync(Buffer.concat(id)),S=W*4,px=Buffer.alloc(S*H);
for(let y=0;y<H;y++){if(raw[y*(S+1)]!==0){console.error('ERROR: logo file badli hui hai.');process.exit(1)}raw.copy(px,y*S,y*(S+1)+1,(y+1)*(S+1))}
const ink=(x,y)=>px[y*S+x*4+3]>20,col=x=>{for(let y=0;y<H;y++)if(ink(x,y))return true;return false};
function box(l,r){let a=r,t=H,c=l,d=0;for(let y=0;y<H;y++)for(let x=l;x<r;x++)if(ink(x,y)){a=Math.min(a,x);t=Math.min(t,y);c=Math.max(c,x+1);d=Math.max(d,y+1)}return{x:a,y:t,w:c-a,h:d-t}}
let end=0,gap=0;for(let x=0;x<W;x++){if(col(x)){end=x+1;gap=0}else if(++gap>W*0.015)break}
const R=box(0,end),T=box(end,W);
/* R icon ko 82% */
const rw=Math.round(R.w*.82),rh=Math.round(R.h*.82),g=Math.round((T.x-R.x-R.w)*.9);
const w=rw+g+T.w,h=Math.max(rh,T.h),out=Buffer.alloc((w*4+1)*h);
function put(s,dx,dy,dw,dh){for(let y=0;y<dh;y++)for(let x=0;x<dw;x++){let r=0,gr=0,bl=0,a=0,n=0;
const x0=s.x+Math.floor(x*s.w/dw),x1=s.x+Math.max(Math.floor((x+1)*s.w/dw),Math.floor(x*s.w/dw)+1),y0=s.y+Math.floor(y*s.h/dh),y1=s.y+Math.max(Math.floor((y+1)*s.h/dh),Math.floor(y*s.h/dh)+1);
for(let j=y0;j<y1;j++)for(let i=x0;i<x1;i++){const k=j*S+i*4,al=px[k+3];r+=px[k]*al;gr+=px[k+1]*al;bl+=px[k+2]*al;a+=al;n++}
if(a){const k=(dy+y)*(w*4+1)+1+(dx+x)*4;out[k]=r/a;out[k+1]=gr/a;out[k+2]=bl/a;out[k+3]=a/n}}}
put(R,0,(h-rh)>>1,rw,rh);put(T,rw+g,(h-T.h)>>1,T.w,T.h);
const tb=[...Array(256)].map((_,n)=>{for(let k=0;k<8;k++)n=n&1?0xedb88320^(n>>>1):n>>>1;return n>>>0});
function chunk(t,d){const o=Buffer.alloc(d.length+12);o.writeUInt32BE(d.length,0);o.write(t,4);d.copy(o,8);let c=~0;for(let i=4;i<d.length+8;i++)c=tb[(c^o[i])&255]^(c>>>8);o.writeUInt32BE((~c)>>>0,d.length+8);return o}
const hd=Buffer.alloc(13);hd.writeUInt32BE(w,0);hd.writeUInt32BE(h,4);hd[8]=8;hd[9]=6;
fs.writeFileSync(L,Buffer.concat([b.subarray(0,8),chunk('IHDR',hd),chunk('IDAT',zlib.deflateSync(out)),chunk('IEND',Buffer.alloc(0))]));
fs.copyFileSync(L,A+'ragas-logo-new.png');

let c=fs.readFileSync(C,'utf8').split('/* V3 */')[0].trimEnd();
const n='html body .navbar .navbar-logo-image',f='html body footer.site-footer';
const P='#root :is(.admin-login-left,.user-login-left,.user-register-left,.employee-login-info,.partner-login-header,.registration-header)';
const B='#root :is(.login-brand,.user-login-brand,.user-register-brand,.employee-login-brand)';
c+=`
/* V3 */
${n}{height:44px!important;max-width:200px}
@media(max-width:900px){${n}{height:36px!important;max-width:165px}}
${f}{border-top:1px solid #DCEDEE!important;background:#F2F9F9!important}
${f} .footer-logo img{width:210px!important}
${f} .footer-bottom{background:transparent!important}
${f} .footer-bottom span,${f} .footer-legal button{color:#5B6B84!important}
${P}{background:#F2F9F9!important;background-image:none!important;color:var(--navy)!important;border-right:1px solid #DCEDEE}
${P} :is(h1,h2,strong){color:var(--navy)!important;-webkit-text-fill-color:var(--navy)!important}
${P} h1 span{color:var(--teal-deep)!important;-webkit-text-fill-color:var(--teal-deep)!important}
${P} :is(p,span:not(h1 span),small,li,svg,.login-copyright,.user-login-copyright,.user-register-copyright){color:#44546F!important;-webkit-text-fill-color:#44546F!important}
${P}::before,${P}::after{display:none!important}
${B}{display:block!important;width:220px!important;max-width:100%;height:54px!important;padding:0!important;border:0!important;border-radius:0!important;box-shadow:none!important;background:url("./assets/ragas-logo.png") left center/contain no-repeat!important}
${B}>*{display:none!important}
`;
fs.writeFileSync(C,c);
console.log('DONE. Logo, footer aur login pages update ho gaye.');
