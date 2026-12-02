import{mkdirSync,readdirSync,readFileSync,writeFileSync}from'node:fs';import{join}from'node:path';
const I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output';
const R=/^(\$?)([A-Z])(\$?)(\d{1,3})/,W=/^[A-Za-z_][A-Za-z0-9_.]*/,N=/^\d+(?:\.\d+)?/,GL=/[A-Za-z0-9_.(]/;
const hd=(s,i)=>{const m=R.exec(s.slice(i));return m?[m[2].charCodeAt(0)-64,+m[4],i+m[0].length]:0};
function L(s){
const T=[];let i=0;
while(i<s.length){
const c=s[i],q=s.slice(i,i+2);
if(c<'!'||c==='\u00a0'){i++;continue}
if(c>='0'&&c<='9'){const m=N.exec(s.slice(i));T.push(['n',+m[0]]);i+=m[0].length;continue}
if(c==='"'){let j=i+1,v='';for(;;){if(s[j]===undefined)throw 0;if(s[j]==='"'){if(s[j+1]==='"'){v+='"';j+=2;continue}j++;break}v+=s[j++]}T.push(['s',v]);i=j;continue}
if(c==='$'||(c>='A'&&c<='Z')){
const a=hd(s,i);
if(a&&s[a[2]]===':'){const b=hd(s,a[2]+1);if(b&&!GL.test(s[b[2]]||'')){T.push(['R',[Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[0],b[0]),Math.max(a[1],b[1])]]);i=b[2];continue}}
if(a&&!GL.test(s[a[2]]||'')){T.push(['r',[a[0],a[1]]]);i=a[2];continue}}
const w=W.exec(s.slice(i));
if(w){T.push(['w',w[0].toUpperCase()]);i+=w[0].length;continue}
if(q==='<>'||q==='<='||q==='>='){T.push(['o',q]);i+=2;continue}
if('-+*/^&=<>%(),'.includes(c)){T.push(['o',c]);i++;continue}
throw 0}
return T}
const LV=[[],['^'],['*','/'],['+','-'],['&'],['=','<>','<','>','<=','>=']];
function P(s){
const T=L(s);let p=0;
const at=v=>T[p]!==undefined&&T[p][0]==='o'&&T[p][1]===v,need=v=>{if(!at(v))throw 0;p++};
function lv(k){
if(!k)return pc();
let a=lv(k-1);
while(T[p]!==undefined&&T[p][0]==='o'&&LV[k].includes(T[p][1])){const o=T[p++][1];a=[7,o,a,lv(k-1)]}
return a}
function pc(){let a=sg();while(at('%')){p++;a=[5,a]}return a}
function sg(){if(at('-')||at('+')){const o=T[p++][1];return[4,o,sg()]}return at2()}
function at2(){
const t=T[p++];
if(t===undefined)throw 0;
if(t[0]==='n'||t[0]==='s')return[0,t[1]];
if(t[0]==='r')return[1,t[1][0],t[1][1]];
if(t[0]==='R')return[2,...t[1]];
if(t[0]==='w'){
if(at('(')){p++;const A=[];if(!at(')')){A.push(lv(5));while(at(',')){p++;A.push(lv(5))}}need(')');return[6,t[1],A]}
return t[1]==='TRUE'?[0,true]:t[1]==='FALSE'?[0,false]:[3]}
if(t[1]==='('){const e=lv(5);need(')');return e}
throw 0}
const t=lv(5);
if(p<T.length)throw 0;
return t}
const C=['#DIV/0!','#VALUE!','#REF!','#NAME?','#N/A','#NUM!','#CIRC!'],E={};
for(const c of C)E[c]={e:c};
const bad=c=>E[c],D0=E[C[0]],V=E[C[1]],RF=E[C[2]],NM=E[C[3]],NA=E[C[4]],NU=E[C[5]],CI=E[C[6]];
const isE=v=>v!==null&&typeof v==='object'&&v.e!==undefined;
const NT=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
function nm(v){
if(typeof v==='number')return v;
if(isE(v))return v;
if(v===null)return 0;
if(typeof v==='boolean')return v?1:0;
const m=NT.exec(v);
if(m===null)return V;
const x=+m[1];
return m[2]==='%'?x/100:x}
function tx(v){
if(typeof v==='string')return v;
if(isE(v))return v;
if(v===null)return'';
if(typeof v==='boolean')return v?'TRUE':'FALSE';
return v===0?'0':String(+v.toPrecision(15))}
function bl(v){
if(typeof v==='boolean')return v;
if(isE(v))return v;
if(v===null)return false;
if(typeof v==='number')return v!==0;
const u=v.toUpperCase();
return u==='TRUE'?true:u==='FALSE'?false:V}
const rk=v=>typeof v==='number'?0:typeof v==='string'?1:2;
function cm(a,b){
if(a===null||b===null){
if(a===null&&b===null)return 0;
if(a===null)a=typeof b==='number'?0:typeof b==='string'?'':false;
else b=typeof a==='number'?0:typeof a==='string'?'':false}
const x=rk(a),y=rk(b);
if(x!==y)return x<y?-1:1;
if(x===1){const s=a.toLowerCase(),t=b.toLowerCase();return s<t?-1:s>t?1:0}
if(x===2)return a===b?0:a?1:-1;
return a<b?-1:a>b?1:0}
function walk(n,R,B){
if(n[0]===1)R.push(n);
else if(n[0]===2)B.push(n);
else if(n[0]===7){walk(n[2],R,B);walk(n[3],R,B)}
else if(n[0]===4)walk(n[2],R,B);
else if(n[0]===5)walk(n[1],R,B);
else if(n[0]===6)for(const a of n[2])walk(a,R,B)}
function circ(cells){
const F=[...cells.values()].filter(c=>c.f),dep=new Map();
for(const f of F){
const R=[],B=[];walk(f.t,R,B);
const to=new Set();
for(const s of R){const g=cells.get(s[2]*32+s[1]);if(g!==undefined&&g.f)to.add(g)}
for(const q of B)for(const g of F)if(g.c>=q[1]&&g.c<=q[3]&&g.r>=q[2]&&g.r<=q[4])to.add(g);
dep.set(f,[...to])}
const cyc=new Set();
for(const f of F){
const seen=new Set(),st=[...dep.get(f)];
while(st.length){
const v=st.pop();
if(v===f){cyc.add(f);break}
if(seen.has(v))continue;
seen.add(v);
for(const w of dep.get(v))st.push(w)}}
return cyc}
let S;
const bx=n=>n[0]===2?{c:n[1],r:n[2],w:n[3]-n[1]+1,h:n[4]-n[2]+1}:n[0]===1?{c:n[1],r:n[2],w:1,h:1}:null;
function cs(q){
const A=[];
for(let r=q.r;r<q.r+q.h;r++)for(let c=q.c;c<q.c+q.w;c++)A.push(S.g(c,r));
return A}
function ns(A){
const Z=[];
for(const a of A){
const q=bx(a);
if(q!==null){
for(const v of cs(q)){if(isE(v))return v;if(typeof v==='number')Z.push(v)}
continue}
const v=nm(ev(a));
if(isE(v))return v;
Z.push(v)}
return Z}
function fnd(v,A,t){
let hit=-1;
for(let k=0;k<A.length;k++){
const x=A[k];
if(x===null||isE(x)||rk(x)!==rk(v))continue;
const o=cm(x,v);
if(t===0){if(o===0)return k}
else if(t===1?o<=0:o>=0)hit=k;
else break}
return hit}
const cnt=(A,a,b)=>A.length>=a&&A.length<=b,tr=v=>isE(v)?v:Math.trunc(v),fi=r=>isFinite(r)?r:NU;
const F={};
F.SUM=A=>{const A2=ns(A);return isE(A2)?A2:fi(A2.reduce((x,y)=>x+y,0))};
F.AVERAGE=A=>{const A2=ns(A);if(isE(A2))return A2;return A2.length?fi(A2.reduce((x,y)=>x+y,0)/A2.length):D0};
F.MIN=A=>{const A2=ns(A);return isE(A2)?A2:A2.length?Math.min(...A2):0};
F.MAX=A=>{const A2=ns(A);return isE(A2)?A2:A2.length?Math.max(...A2):0};
F.COUNT=A=>{
let n=0;
for(const a of A){
const q=bx(a);
if(q!==null){for(const v of cs(q))if(typeof v==='number')n++;continue}
const v=ev(a);
if(typeof v==='number'||typeof v==='boolean')n++;
else if(typeof v==='string'&&!isE(nm(v)))n++}
return n};
F.IF=A=>{
if(!cnt(A,2,3))return V;
const c=bl(ev(A[0]));
if(isE(c))return c;
return c?ev(A[1]):A.length===3?ev(A[2]):false};
F.VLOOKUP=A=>{
if(!cnt(A,3,4))return V;
const v=ev(A[0]);
if(isE(v))return v;
if(v===null)return NA;
const q=bx(A[1]);
if(q===null)return V;
const k2=tr(nm(ev(A[2])));
if(isE(k2))return k2;
const ap=A.length===4?bl(ev(A[3])):true;
if(isE(ap))return ap;
if(k2<1)return V;
if(k2>q.w)return RF;
const k=fnd(v,cs({c:q.c,r:q.r,w:1,h:q.h}),ap?1:0);
return k<0?NA:S.g(q.c+k2-1,q.r+k)};
F.INDEX=A=>{
if(!cnt(A,2,3))return V;
const q=bx(A[0]);
if(q===null)return V;
let r=tr(nm(ev(A[1])));
if(isE(r))return r;
let c=1;
if(A.length===3){c=tr(nm(ev(A[2])));if(isE(c))return c}
else if(q.h===1&&q.w>1){c=r;r=1}
if(r<1||c<1)return V;
if(r>q.h||c>q.w)return RF;
return S.g(q.c+c-1,q.r+r-1)};
F.MATCH=A=>{
if(!cnt(A,2,3))return V;
const v=ev(A[0]);
if(isE(v))return v;
if(v===null)return NA;
const q=bx(A[1]);
if(q===null)return V;
let t=1;
if(A.length===3){const z=tr(nm(ev(A[2])));if(isE(z))return z;t=Math.sign(z)}
if(q.h>1&&q.w>1)return NA;
const k=fnd(v,cs(q),t);
return k<0?NA:k+1};
F.CONCAT=A=>{
let s='';
for(const a of A){
const q=bx(a);
for(const v of q!==null?cs(q):[ev(a)]){
const t=tx(v);
if(isE(t))return t;
s+=t}}
return s};
function sd(A,l){
if(!cnt(A,1,2))return V;
const t=tx(ev(A[0]));
if(isE(t))return t;
const n=A.length===2?tr(nm(ev(A[1]))):1;
if(isE(n))return n;
if(n<0)return V;
return l?t.slice(0,n):n===0?'':t.slice(-n)}
F.LEFT=A=>sd(A,1);
F.RIGHT=A=>sd(A,0);
F.LEN=A=>{if(!cnt(A,1,1))return V;const t=tx(ev(A[0]));return isE(t)?t:t.length};
const LO=61,HI=2958465;
function dn(y,m,d){
const k=m<=2?1:0,Y=y+4800-k,M=m+12*k-3;
return d+Math.floor((153*M+2)/5)+365*Y+Math.floor(Y/4)-Math.floor(Y/100)+Math.floor(Y/400)-32045-2440588}
function civ(z){
const a=z+2440588+32044,b=Math.floor((4*a+3)/146097),c=a-Math.floor(146097*b/4),d=Math.floor((4*c+3)/1461),e=c-Math.floor(1461*d/4),m=Math.floor((5*e+2)/153);
return[100*b+d-4800+Math.floor(m/10),m+3-12*Math.floor(m/10),e-Math.floor((153*m+2)/5)+1]}
const Z0=dn(1899,12,30);
F.DATE=A=>{
if(!cnt(A,3,3))return V;
const p2=[];
for(const a of A){const x=tr(nm(ev(a)));if(isE(x))return x;p2.push(x)}
const[y,m,d]=p2;
if(y<1900||y>9999)return NU;
const mo=y*12+m-1,Y=Math.floor(mo/12),s=dn(Y,mo-Y*12+1,1)+d-1-Z0;
return s<LO||s>HI?NU:s};
function pt(A,k){
if(!cnt(A,1,1))return V;
let n=nm(ev(A[0]));
if(isE(n))return n;
n=Math.floor(n);
return n<LO||n>HI?NU:civ(n+Z0)[k]}
F.YEAR=A=>pt(A,0);
F.MONTH=A=>pt(A,1);
F.DAY=A=>pt(A,2);
function ev(n){
switch(n[0]){
case 0:return n[1];
case 1:return S.g(n[1],n[2]);
case 2:return V;
case 3:return NM;
case 4:{const v=ev(n[2]);if(n[1]==='+')return v;const x=nm(v);return isE(x)?x:x===0?0:-x}
case 5:{const x=nm(ev(n[1]));return isE(x)?x:x/100}
case 6:{const f=Object.hasOwn(F,n[1])?F[n[1]]:0;return f?f(n[2]):NM}
case 7:return ap(n[1],ev(n[2]),ev(n[3]))}
return V}
function ap(o,a,b){
if(o==='&'){const s=tx(a);if(isE(s))return s;const t=tx(b);return isE(t)?t:s+t}
if(o!=='+'&&o!=='-'&&o!=='*'&&o!=='/'&&o!=='^'){
if(isE(a))return a;
if(isE(b))return b;
const c=cm(a,b);
return o==='='?c===0:o==='<>'?c!==0:o==='<'?c<0:o==='>'?c>0:o==='<='?c<=0:c>=0}
const x=nm(a);
if(isE(x))return x;
const y=nm(b);
if(isE(y))return y;
if(o==='+')return fi(x+y);
if(o==='-')return fi(x-y);
if(o==='*')return fi(x*y);
if(o==='/')return y===0?D0:fi(x/y);
if(x===0&&y===0)return NU;
if(x===0&&y<0)return D0;
const z=Math.pow(x,y);
return Number.isNaN(z)?NU:fi(z)}
const NC=/^-?\d+(?:\.\d+)?$/;
function tp(s){
if(s[0]==="'")return s.slice(1);
if(s==='TRUE')return true;
if(s==='FALSE')return false;
return NC.test(s)?+s:s}
function sh(v){
if(isE(v))return v.e;
if(typeof v==='boolean')return v?'TRUE':'FALSE';
if(typeof v==='string')return JSON.stringify(v);
if(v===null)return '0';
return String(v===0?0:v)}
function bk(text){
const cells=new Map(),order=[];
for(const line of text.split('\n')){
if(!line)continue;
const t=line.indexOf('\t'),ref=line.slice(0,t),c0=line.slice(t+1);
const cell={ref,c:ref.charCodeAt(0)-64,r:+ref.slice(1),f:c0[0]==='=',t:0,v:undefined};
if(cell.f)cell.t=P(c0.slice(1));
else cell.v=tp(c0);
cells.set(cell.r*32+cell.c,cell);
order.push(cell)}
const cyc=circ(cells);
S={
g(c,r){
const x=cells.get(r*32+c);
if(x===undefined)return null;
if(!x.f)return x.v;
if(cyc.has(x))return CI;
if(x.v===undefined){const v=ev(x.t);x.v=v===null?0:v===undefined?V:v}
return x.v},
order};
return S}
for(const id of readdirSync(I).sort()){
let text;
try{text=readFileSync(join(I,id,'workbook.txt'),'utf8')}catch{continue}
let body='';
try{
const b=bk(text),Z=[];
for(const x of b.order)if(x.f)Z.push(x.ref+'\t'+sh(b.g(x.c,x.r)));
body=Z.length?Z.join('\n')+'\n':''
}catch{
const Z=[];
for(const line of text.split('\n'))if(/^[A-Z][1-9]\d{0,2}\t=/.test(line))Z.push(line.slice(0,line.indexOf('\t'))+'\t0');
body=Z.length?Z.join('\n')+'\n':''}
mkdirSync(join(O,id),{recursive:true});
writeFileSync(join(O,id,'values.txt'),body)}
