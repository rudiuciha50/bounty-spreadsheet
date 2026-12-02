import{mkdirSync,readdirSync,readFileSync,writeFileSync}from'node:fs';import{join}from'node:path';
const I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output';
const X=/^(\$?)([A-Z])(\$?)(\d{1,3})/,NW=/^[A-Za-z_][A-Za-z0-9_.]*/,ND=/^\d+(?:\.\d+)?/,GU=/[A-Za-z0-9_.(]/;
const rf=(s,i)=>{const m=X.exec(s.slice(i));return m?[m[2].charCodeAt(0)-64,+m[4],i+m[0].length]:0};
function lex(s){
const T=[];let i=0,c,m;
while(i<s.length){
c=s[i];
if(c<'!'||c==='\xa0'){i++;continue}
if(c>='0'&&c<='9'){m=ND.exec(s.slice(i));T.push(['n',+m[0]]);i+=m[0].length;continue}
if(c==='"'){let j=i+1,v='';for(;;){if(s[j]===undefined)throw 0;if(s[j]==='"'){if(s[j+1]==='"'){v+='"';j+=2;continue}j++;break}v+=s[j++]}T.push(['s',v]);i=j;continue}
if(c==='$'||(c>='A'&&c<='Z')){
const a=rf(s,i);
if(a&&s[a[2]]===':'){const b=rf(s,a[2]+1);if(b&&!GU.test(s[b[2]]||'')){T.push(['R',[Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[0],b[0]),Math.max(a[1],b[1])]]);i=b[2];continue}}
if(a&&!GU.test(s[a[2]]||'')){T.push(['r',[a[0],a[1]]]);i=a[2];continue}}
m=NW.exec(s.slice(i));
if(m){T.push(['w',m[0].toUpperCase()]);i+=m[0].length;continue}
const p=s.slice(i,i+2);
if(p==='<>'||p==='<='||p==='>='){T.push(['o',p]);i+=2;continue}
if('-+*/^&=<>%(),'.includes(c)){T.push(['o',c]);i++;continue}
throw 0}
return T}
let QR=[];
const PR={'^':6,'*':5,'/':5,'+':4,'-':4,'&':3,'=':2,'<>':2,'<':2,'>':2,'<=':2,'>=':2};
function parse(s){
const T=lex(s);let p=0;QR=[];
const at=v=>T[p]!==undefined&&T[p][0]==='o'&&T[p][1]===v,need=v=>{if(!at(v))throw 0;p++};
function ex(m){
let a=pc();
while(T[p]!==undefined&&T[p][0]==='o'&&PR[T[p][1]]>=m){const o=T[p++][1];a=[7,o,a,ex(PR[o]+1)]}
return a}
function pc(){let a=sg();while(at('%')){p++;a=[5,a]}return a}
function sg(){if(at('-')||at('+')){const o=T[p++][1];return[4,o,sg()]}return at2()}
function at2(){
const t=T[p++];
if(t===undefined)throw 0;
if(t[0]==='n'||t[0]==='s')return[0,t[1]];
if(t[0]==='r'){QR.push([1,t[1][0],t[1][1]]);return[1,t[1][0],t[1][1]]}
if(t[0]==='R'){QR.push([2,...t[1]]);return[2,...t[1]]}
if(t[0]==='w'){
if(at('(')){p++;const A=[];if(!at(')')){A.push(ex(1));while(at(',')){p++;A.push(ex(1))}}need(')');return[6,t[1],A]}
return t[1]==='TRUE'?[0,true]:t[1]==='FALSE'?[0,false]:[3]}
if(t[1]==='('){const e=ex(1);need(')');return e}
throw 0}
const t=ex(1);
if(p<T.length)throw 0;
return t}
const C=['#DIV/0!','#VALUE!','#REF!','#NAME?','#N/A','#NUM!','#CIRC!'],E={};
for(const c of C)E[c]={e:c};
const[D0,V,RF,NM,NA,NU,CI]=C.map(c=>E[c]);
const isE=v=>!!v&&!!v.e,fi=r=>isFinite(r)?r:NU;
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
function cyc(cells,F){
const on=new Set();
for(const f of F){
const st=[f],seen=new Set();
let hit=0;
while(st.length&&!hit){
for(const q of st.pop().q){
for(const g of F){
const t=q[0]===1?g.c===q[1]&&g.r===q[2]:g.c>=q[1]&&g.c<=q[3]&&g.r>=q[2]&&g.r<=q[4];
if(!t)continue;
if(g===f){hit=1;break}
if(!seen.has(g)){seen.add(g);st.push(g)}}
if(hit)break}}
if(hit)on.add(f)}
return on}
let S;
const rg=n=>n[0]===2?[n[1],n[2],n[3],n[4]]:n[0]===1?[n[1],n[2],n[1],n[2]]:0;
function cl(n){
const q=rg(n);
if(!q)return 0;
const A=[];
for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++)A.push(S(c,r));
return A}
function ns(A){
const Z=[];
for(const a of A){
const L=cl(a);
if(L){for(const v of L){if(isE(v))return v;if(typeof v==='number')Z.push(v)}continue}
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
const tr=v=>isE(v)?v:Math.trunc(v);
const AR={SUM:[0,99],AVERAGE:[0,99],MIN:[0,99],MAX:[0,99],COUNT:[0,99],IF:[2,3],VLOOKUP:[3,4],INDEX:[2,3],MATCH:[2,3],CONCAT:[0,99],LEFT:[1,2],RIGHT:[1,2],LEN:[1,1],DATE:[3,3],YEAR:[1,1],MONTH:[1,1],DAY:[1,1]};
const F={
SUM(A){const Z=ns(A);return isE(Z)?Z:fi(Z.reduce((x,y)=>x+y,0))},
AVERAGE(A){const Z=ns(A);return isE(Z)?Z:Z.length?fi(Z.reduce((x,y)=>x+y,0)/Z.length):D0},
MIN(A){const Z=ns(A);return isE(Z)?Z:Z.length?Math.min(...Z):0},
MAX(A){const Z=ns(A);return isE(Z)?Z:Z.length?Math.max(...Z):0},
COUNT(A){
let n=0;
for(const a of A){
const L=cl(a);
if(L){for(const v of L)if(typeof v==='number')n++;continue}
const v=ev(a);
if(typeof v==='number'||typeof v==='boolean')n++;
else if(typeof v==='string'&&!isE(nm(v)))n++}
return n},
IF(A){
const c=bl(ev(A[0]));
if(isE(c))return c;
return c?ev(A[1]):A.length===3?ev(A[2]):false},
VLOOKUP(A){
const v=ev(A[0]);
if(isE(v))return v;
if(v===null)return NA;
const q=rg(A[1]);
if(!q)return V;
const k=tr(nm(ev(A[2])));
if(isE(k))return k;
const a=A.length===4?bl(ev(A[3])):true;
if(isE(a))return a;
if(k<1)return V;
if(k>q[2]-q[0]+1)return RF;
const i=fnd(v,cl([2,q[0],q[1],q[0],q[3]]),a?1:0);
return i<0?NA:S(q[0]+k-1,q[1]+i)},
INDEX(A){
const q=rg(A[0]);
if(!q)return V;
let r=tr(nm(ev(A[1])));
if(isE(r))return r;
let c=1;
if(A.length===3){c=tr(nm(ev(A[2])));if(isE(c))return c}
else if(q[1]===q[3]&&q[2]>q[0]){c=r;r=1}
if(r<1||c<1)return V;
if(r>q[3]-q[1]+1||c>q[2]-q[0]+1)return RF;
return S(q[0]+c-1,q[1]+r-1)},
MATCH(A){
const v=ev(A[0]);
if(isE(v))return v;
if(v===null)return NA;
const q=rg(A[1]);
if(!q)return V;
let t=1;
if(A.length===3){const z=tr(nm(ev(A[2])));if(isE(z))return z;t=Math.sign(z)}
if(q[1]!==q[3]&&q[0]!==q[2])return NA;
const i=fnd(v,cl(A[1]),t);
return i<0?NA:i+1},
CONCAT(A){
let s='';
for(const a of A){
const L=cl(a);
for(const v of L||[ev(a)]){
const t=tx(v);
if(isE(t))return t;
s+=t}}
return s},
LEFT(A){return sd(A,1)},
RIGHT(A){return sd(A,0)},
LEN(A){const t=tx(ev(A[0]));return isE(t)?t:t.length},
DATE(A){
const p=[];
for(const a of A){const x=tr(nm(ev(a)));if(isE(x))return x;p.push(x)}
const[y,m,d]=p;
if(y<1900||y>9999)return NU;
const s=(Date.UTC(y,m-1,d)-EP)/864e5;
return s<LO||s>HI?NU:s},
YEAR(A){return pt(A,0)},
MONTH(A){return pt(A,1)},
DAY(A){return pt(A,2)}};
function sd(A,l){
const t=tx(ev(A[0]));
if(isE(t))return t;
const n=A.length===2?tr(nm(ev(A[1]))):1;
if(isE(n))return n;
if(n<0)return V;
return l?t.slice(0,n):n===0?'':t.slice(-n)}
const LO=61,HI=2958465,EP=Date.UTC(1899,11,30);
function pt(A,k){
let n=nm(ev(A[0]));
if(isE(n))return n;
n=Math.floor(n);
if(n<LO||n>HI)return NU;
const t=new Date(EP+n*864e5);
return k===0?t.getUTCFullYear():k===1?t.getUTCMonth()+1:t.getUTCDate()}
function ev(n){
switch(n[0]){
case 0:return n[1];
case 1:return S(n[1],n[2]);
case 2:return V;
case 3:return NM;
case 4:{const v=ev(n[2]);if(n[1]==='+')return v;const x=nm(v);return isE(x)?x:x===0?0:-x}
case 5:{const x=nm(ev(n[1]));return isE(x)?x:x/100}
case 6:{const f=Object.hasOwn(F,n[1])?F[n[1]]:0;return f?f(n[2]):NM}
case 7:return op(n[1],ev(n[2]),ev(n[3]))}
return V}
function op(o,a,b){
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
const tp=s=>s[0]==="'"?s.slice(1):s==='TRUE'?true:s==='FALSE'?false:NC.test(s)?+s:s;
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
const cell={ref,c:ref.charCodeAt(0)-64,r:+ref.slice(1),f:c0[0]==='=',v:undefined};
if(cell.f){cell.t=parse(c0.slice(1));cell.q=QR}
else cell.v=tp(c0);
cells.set(cell.r*32+cell.c,cell);
order.push(cell)}
const on=cyc(cells,order.filter(x=>x.f));
S=(c,r)=>{
const x=cells.get(r*32+c);
if(x===undefined)return null;
if(!x.f)return x.v;
if(on.has(x))return CI;
if(x.v===undefined){const v=ev(x.t);x.v=v===null?0:v===undefined?V:v}
return x.v};
return order}
for(const id of readdirSync(I).sort()){
let text;
try{text=readFileSync(join(I,id,'workbook.txt'),'utf8')}catch{continue}
let body='';
try{
const Z=[];
for(const x of bk(text))if(x.f)Z.push(x.ref+'\t'+sh(S(x.c,x.r)));
body=Z.length?Z.join('\n')+'\n':''
}catch{
const Z=[];
for(const line of text.split('\n'))if(/^[A-Z][1-9]\d{0,2}\t=/.test(line))Z.push(line.slice(0,line.indexOf('\t'))+'\t0');
body=Z.length?Z.join('\n')+'\n':''}
mkdirSync(join(O,id),{recursive:true});
writeFileSync(join(O,id,'values.txt'),body)}
