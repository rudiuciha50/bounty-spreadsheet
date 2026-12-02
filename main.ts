// make.fun's tiny spreadsheet (SPEC.md): every formula cell of every workbook, evaluated. Node 22, no dependencies.
import{mkdirSync,readdirSync,readFileSync,writeFileSync}from'node:fs';import{join}from'node:path';
const I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output';
const X0=/(\d+(?:\.\d+)?)|"((?:[^"]|"")*)"|(\$?[A-Z]\$?\d{1,3})(?![A-Za-z0-9_.(])|([A-Za-z_]\w*)|(<>|<=|>=|[-+*/^&=<>%(),])/y;
function lex(s){
const T=[];let i=0,m,n;
while(i<s.length){
if(s[i]===' '){i++;continue}
X0.lastIndex=i;m=X0.exec(s);
if(!m)throw 0;
i=X0.lastIndex;
if(m[1])T.push(['n',+m[1]]);
else if(m[2]!==undefined)T.push(['s',m[2].replaceAll('""','"')]);
else if(m[3]){
const a=m[3].replace(/\$/g,''),c=a.charCodeAt(0)-64,r=+a.slice(1);
if(s[i]===':'){X0.lastIndex=i+1;n=X0.exec(s);
if(n&&n[3]){const b=n[3].replace(/\$/g,''),d=b.charCodeAt(0)-64,e=+b.slice(1);T.push(['R',Math.min(c,d),Math.min(r,e),Math.max(c,d),Math.max(r,e)]);i=X0.lastIndex;continue}
}
T.push(['r',c,r])}
else if(m[4])T.push(['w',m[4].toUpperCase()]);
else T.push(m[5])}
return T}
const P0={'^':6,'*':5,'/':5,'+':4,'-':4,'&':3,'=':2,'<>':2,'<':2,'>':2,'<=':2,'>=':2};
let Q0=[];
function parse(s){
const T=lex(s);let p=0;Q0=[];
const at=v=>T[p]===v,need=v=>{if(!at(v))throw 0;p++};
function ex(m){
let a=sg();
while(at('%')){p++;a=[5,a]}
while(P0[T[p]]>=m){const o=T[p++];a=[7,o,a,ex(P0[o]+1)]}
return a}
function sg(){if(at('-')||at('+')){const o=T[p++];return[4,o,sg()]}return at2()}
function at2(){
const t=T[p++];
if(t===undefined)throw 0;
if(t[0]==='n'||t[0]==='s')return[0,t[1]];
if(t[0]==='r'){Q0.push([1,t[1],t[2]]);return[1,t[1],t[2]]}
if(t[0]==='R'){Q0.push(t);return[2,t[1],t[2],t[3],t[4]]}
if(t[0]==='w'){
if(at('(')){p++;const A=[];if(!at(')')){A.push(ex(1));while(at(',')){p++;A.push(ex(1))}
}need(')');return[6,t[1],A]}
return t[1]==='TRUE'?[0,true]:t[1]==='FALSE'?[0,false]:[3]}
if(t==='('){const e=ex(1);need(')');return e}
throw 0}
const t=ex(1);
if(p<T.length)throw 0;
return t}

const D0={e:'#DIV/0!'},V={e:'#VALUE!'},RF={e:'#REF!'},NM={e:'#NAME?'},NA={e:'#N/A'},NU={e:'#NUM!'},CI={e:'#CIRC!'};
const e0=v=>!!v&&!!v.e,F1=r=>isFinite(r)?r:NU,r2=v=>typeof v==='number'?0:typeof v==='string'?1:2;
const T0=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
function cv(v,k){
if(typeof v==='number')return k===1?(v===0?'0':String(+v.toPrecision(15))):k===2?v!==0:v;
if(e0(v))return v;
if(v===null)return k===1?'':k===2?false:0;
if(typeof v==='boolean')return k===1?(v?'TRUE':'FALSE'):k===2?v:v?1:0;
if(k===1)return v;
if(k===2){const u=v.toUpperCase();return u==='TRUE'||u==='FALSE'?u==='TRUE':V}
const m=T0.exec(v);
return m===null?V:m[2]==='%'?+m[1]/100:+m[1]}
const n0=v=>cv(v,0),t0=v=>cv(v,1),b0=v=>cv(v,2);
function c0(a,b){
if(a===null||b===null){
if(a===null&&b===null)return 0;
if(a===null)a=typeof b==='number'?0:typeof b==='string'?'':false;
else b=typeof a==='number'?0:typeof a==='string'?'':false}
const x=r2(a),y=r2(b);
if(x!==y)return x<y?-1:1;
if(x===1){a=a.toLowerCase();b=b.toLowerCase()}
return a<b?-1:a>b?1:0}
const c1=F=>new Set(F.filter(f=>{
const st=[f],seen=new Set();let h=0;
while(st.length&&!h)for(const q of st.shift().q)for(const g of F){
const t=q[0]===1?g.c===q[1]&&g.r===q[2]:g.c>=q[1]&&g.c<=q[3]&&g.r>=q[2]&&g.r<=q[4];
if(!t||g===f&&(h=1))continue;
if(!seen.has(g)){seen.add(g);st.push(g)}
}
return h}));
let S;
const r0=n=>n[0]===2?[n[1],n[2],n[3],n[4]]:n[0]===1?[n[1],n[2],n[1],n[2]]:0;
function q0(n){
const q=r0(n);
if(!q)return 0;
const A=[];
for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++)A.push(S(c,r));
return A}
function N0(A){
const Z=[];
for(const a of A){
const L=q0(a);
if(L){const e=L.find(e0);if(e)return e;Z.push(...L.filter(x=>typeof x==='number'));continue}
const v=n0(E0(a));
if(e0(v))return v;
Z.push(v)}
return Z}
function f0(v,A,t){
let hit=-1;
for(let k=0;k<A.length;k++){
const x=A[k];
if(x===null||e0(x)||r2(x)!==r2(v))continue;
const o=c0(x,v);
if(t===0){if(o===0)return k}
else if(t===1?o<=0:o>=0)hit=k;
else break}
return hit}
const r1=v=>e0(v)?v:Math.trunc(v);
function b1(A){
const v=E0(A[0]);
if(e0(v))return v;
if(v===null)return NA;
const q=r0(A[1]);
return q?[v,q]:V}
const F={
SUM(A){const Z=N0(A);return e0(Z)?Z:F1(Z.reduce((x,y)=>x+y,0))},
AVERAGE(A){const Z=N0(A);return e0(Z)?Z:Z.length?F1(Z.reduce((x,y)=>x+y,0)/Z.length):D0},
MIN(A){const Z=N0(A);return e0(Z)?Z:Z.length?Math.min(...Z):0},
MAX(A){const Z=N0(A);return e0(Z)?Z:Z.length?Math.max(...Z):0},
COUNT(A){
let n=0;
for(const a of A){
const L=q0(a);
if(L){for(const v of L)if(typeof v==='number')n++;continue}
const v=E0(a);
if(typeof v==='number'||typeof v==='boolean')n++;
else if(typeof v==='string'&&!e0(n0(v)))n++}
return n},
IF(A){
const c=b0(E0(A[0]));
if(e0(c))return c;
return c?E0(A[1]):A.length===3?E0(A[2]):false},
VLOOKUP(A){
const b=b1(A);
if(!Array.isArray(b))return b;
const[v,q]=b,k=r1(n0(E0(A[2])));
if(e0(k))return k;
const a=A.length===4?b0(E0(A[3])):true;
if(e0(a))return a;
if(k<1)return V;
if(k>q[2]-q[0]+1)return RF;
const i=f0(v,q0([2,q[0],q[1],q[0],q[3]]),a?1:0);
return i<0?NA:S(q[0]+k-1,q[1]+i)},
INDEX(A){
const q=r0(A[0]);
if(!q)return V;
let r=r1(n0(E0(A[1])));
if(e0(r))return r;
let c=1;
if(A.length===3){c=r1(n0(E0(A[2])));if(e0(c))return c}
else if(q[1]===q[3]&&q[2]>q[0]){c=r;r=1}
if(r<1||c<1)return V;
if(r>q[3]-q[1]+1||c>q[2]-q[0]+1)return RF;
return S(q[0]+c-1,q[1]+r-1)},
MATCH(A){
const b=b1(A);
if(!Array.isArray(b))return b;
const[v,q]=b;
let t=1;
if(A.length===3){const z=r1(n0(E0(A[2])));if(e0(z))return z;t=Math.sign(z)}
if(q[1]!==q[3]&&q[0]!==q[2])return NA;
const i=f0(v,q0(A[1]),t);
return i<0?NA:i+1},
CONCAT(A){
let s='';
for(const a of A){
const L=q0(a);
for(const v of L||[E0(a)]){
const t=t0(v);
if(e0(t))return t;
s+=t}
}
return s},
LEFT(A){return s0(A,1)},
RIGHT(A){return s0(A,0)},
LEN(A){const t=t0(E0(A[0]));return e0(t)?t:t.length},
DATE(A){
const p=A.map(a=>r1(n0(E0(a)))),e=p.find(e0);
if(e)return e;
const[y,m,d]=p;
if(y<1900||y>9999)return NU;
const s=(Date.UTC(y,m-1,d)-E1)/864e5;
return s<L0||s>H0?NU:s},
YEAR(A){return d0(A,0)},
MONTH(A){return d0(A,1)},
DAY(A){return d0(A,2)}
};
function s0(A,l){
const t=t0(E0(A[0]));
if(e0(t))return t;
const n=A.length===2?r1(n0(E0(A[1]))):1;
if(e0(n))return n;
if(n<0)return V;
return l?t.slice(0,n):n===0?'':t.slice(-n)}
const L0=61,H0=2958465,E1=Date.UTC(1899,11,30);
function d0(A,k){
let n=n0(E0(A[0]));
if(e0(n))return n;
n=Math.floor(n);
if(n<L0||n>H0)return NU;
const t=new Date(E1+n*864e5);
return k===0?t.getUTCFullYear():k===1?t.getUTCMonth()+1:t.getUTCDate()}
function E0(n){
switch(n[0]){
case 0:return n[1];
case 1:return S(n[1],n[2]);
case 2:return V;
case 3:return NM;
case 4:{const v=E0(n[2]);if(n[1]==='+')return v;const x=n0(v);return e0(x)?x:x===0?0:-x}
case 5:{const x=n0(E0(n[1]));return e0(x)?x:x/100}
case 6:{const f=Object.hasOwn(F,n[1])?F[n[1]]:0;return f?f(n[2]):NM}
case 7:{
const o=n[1],a=E0(n[2]),b=E0(n[3]);
if(o==='&'){const p=t0(a);if(e0(p))return p;const q=t0(b);return e0(q)?q:p+q}
if(e0(a)||e0(b))return e0(a)?a:b;
if(!'+-*/^'.includes(o)){const c=c0(a,b);return o==='='?c===0:o==='<>'?c!==0:o==='<'?c<0:o==='>'?c>0:o==='<='?c<=0:c>=0}
const x=n0(a),y=n0(b);
if(e0(x))return x;
if(e0(y))return y;
if(o==='+')return F1(x+y);
if(o==='-')return F1(x-y);
if(o==='*')return F1(x*y);
if(o==='/')return y===0?D0:F1(x/y);
if(x===0&&y===0)return NU;
if(x===0&&y<0)return D0;
const z=Math.pow(x,y);
return Number.isNaN(z)?NU:F1(z)}
}
return V}
const C0=/^-?\d+(?:\.\d+)?$/;
const w0=v=>e0(v)?v.e:typeof v==='boolean'?(v?'TRUE':'FALSE'):typeof v==='string'?JSON.stringify(v):v===null?'0':String(v||0);
function k0(text){
const cells=new Map(),order=[];
for(const line of text.split('\n')){
if(!line)continue;
const t=line.indexOf('\t'),ref=line.slice(0,t),c0=line.slice(t+1);
const cell={ref,c:ref.charCodeAt(0)-64,r:+ref.slice(1),f:c0[0]==='=',v:undefined};
if(cell.f){try{cell.t=parse(c0.slice(1));cell.q=Q0}catch{cell.t=[2];cell.q=[]}}
else cell.v=c0[0]==="'"?c0.slice(1):c0==='TRUE'?true:c0==='FALSE'?false:C0.test(c0)?+c0:c0;
cells.set(cell.r*32+cell.c,cell);
order.push(cell)}
const on=c1(order.filter(x=>x.f));
S=(c,r)=>{
const x=cells.get(r*32+c);
if(x===undefined)return null;
if(!x.f)return x.v;
if(on.has(x))return CI;
if(x.v===undefined){let v;try{v=E0(x.t)}catch(e){v=V}x.v=v===null?0:v===undefined?V:v}
return x.v};
return order.filter(x=>x.f)}
for(const id of readdirSync(I).sort()){
let t='';
try{t=readFileSync(join(I,id,'workbook.txt'),'utf8')}catch(e){continue}
const Z=k0(t).map(x=>x.ref+'\t'+w0(S(x.c,x.r)));
mkdirSync(join(O,id),{recursive:true});
writeFileSync(join(O,id,'values.txt'),Z.join('\n')+(Z.length?'\n':''))}
