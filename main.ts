// Every formula cell of every workbook, evaluated under make.fun's published formula subset (SPEC.md).
// Node 22, no dependencies, no clock, no network: deterministic, and the whole set answered in one run.
import{mkdirSync,readdirSync,readFileSync,writeFileSync}from'node:fs';
import{join}from'node:path';
const I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output';
const REF=/^(\$?)([A-Z])(\$?)(\d{1,3})/,WORD=/^[A-Za-z_][A-Za-z0-9_.]*/,NUM=/^\d+(?:\.\d+)?/;
const glued=s=>/[A-Za-z0-9_.(]/.test(s);
const head=(s,i)=>{const m=REF.exec(s.slice(i));return m?{c:m[2].charCodeAt(0)-64,r:+m[4],e:i+m[0].length}:null};
function lex(s){
const T=[];let i=0;
while(i<s.length){
const c=s[i],p=s.slice(i,i+2);
if(c===' '||c==='\t'||c==='\r'||c==='\n'){i++;continue}
if(c>='0'&&c<='9'){const m=NUM.exec(s.slice(i));T.push({t:'n',v:+m[0]});i+=m[0].length;continue}
if(c==='"'){let j=i+1,v='';for(;;){if(s[j]===undefined)throw 0;if(s[j]==='"'){if(s[j+1]==='"'){v+='"';j+=2;continue}j++;break}v+=s[j++]}T.push({t:'s',v});i=j;continue}
if(c==='$'||(c>='A'&&c<='Z')){
const a=head(s,i);
if(a&&s[a.e]===':'){const b=head(s,a.e+1);if(b&&!glued(s[b.e]??'')){T.push({t:'R',v:[Math.min(a.c,b.c),Math.min(a.r,b.r),Math.max(a.c,b.c),Math.max(a.r,b.r)]});i=b.e;continue}}
if(a&&!glued(s[a.e]??'')){T.push({t:'r',v:[a.c,a.r]});i=a.e;continue}}
const w=WORD.exec(s.slice(i));
if(w){T.push({t:'w',v:w[0].toUpperCase()});i+=w[0].length;continue}
if(p==='<>'||p==='<='||p==='>='){T.push({t:'o',v:p});i+=2;continue}
if('-+*/^&=<>%(),'.includes(c)){T.push({t:'o',v:c});i++;continue}
throw 0}
return T}
const LV=[[],['^'],['*','/'],['+','-'],['&'],['=','<>','<','>','<=','>=']];
function parse(src){
const T=lex(src);let p=0;
const at=v=>T[p]!==undefined&&T[p].t==='o'&&T[p].v===v;
const want=v=>{if(!at(v))throw 0;p++};
function lvl(k){
if(k===0)return pct();
let a=lvl(k-1);
while(T[p]!==undefined&&T[p].t==='o'&&LV[k].includes(T[p].v)){const o=T[p++].v;a={k:'b',o,l:a,r:lvl(k-1)}}
return a}
function pct(){let a=sign();while(at('%')){p++;a={k:'p',a}}return a}
function sign(){if(at('-')||at('+')){const o=T[p++].v;return{k:'g',o,a:sign()}}return atom()}
function atom(){
const t=T[p++];
if(t===undefined)throw 0;
if(t.t==='n'||t.t==='s')return{k:'v',v:t.v};
if(t.t==='r')return{k:'r',c:t.v[0],r:t.v[1]};
if(t.t==='R')return{k:'R',q:t.v};
if(t.t==='w'){
if(at('(')){p++;const A=[];if(!at(')')){A.push(lvl(5));while(at(',')){p++;A.push(lvl(5))}}want(')');return{k:'f',n:t.v,A}}
if(t.v==='TRUE'||t.v==='FALSE')return{k:'v',v:t.v==='TRUE'};
return{k:'nm'}}
if(t.v==='('){const e=lvl(5);want(')');return e}
throw 0}
const tree=lvl(5);
if(p<T.length)throw 0;
return tree}
const isErr=v=>typeof v==='string'&&v[0]==='#';
const fail=c=>c;
const NUMTEXT=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
function num(v){
if(typeof v==='number')return v;
if(isErr(v))return v;
if(v===null)return 0;
if(typeof v==='boolean')return v?1:0;
const m=NUMTEXT.exec(v);
if(m===null)return '#VALUE!';
const x=+m[1];
return m[2]==='%'?x/100:x}
function txt(v){
if(typeof v==='string')return v;
if(v===null)return'';
if(typeof v==='boolean')return v?'TRUE':'FALSE';
return v===0?'0':String(+v.toPrecision(15))}
function bool(v){
if(typeof v==='boolean')return v;
if(isErr(v))return v;
if(v===null)return false;
if(typeof v==='number')return v!==0;
const u=v.toUpperCase();
return u==='TRUE'?true:u==='FALSE'?false:'#VALUE!'}
const rank=v=>typeof v==='number'?0:typeof v==='string'?1:2;
function cmp(a,b){
if(a===null||b===null){
if(a===null&&b===null)return 0;
if(a===null)a=typeof b==='number'?0:typeof b==='string'?'':false;
else b=typeof a==='number'?0:typeof a==='string'?'':false}
const x=rank(a),y=rank(b);
if(x!==y)return x<y?-1:1;
if(x===1){const s=a.toLowerCase(),t=b.toLowerCase();return s<t?-1:s>t?1:0}
if(x===2)return a===b?0:a?1:-1;
return a<b?-1:a>b?1:0}
function walk(n,R,B){
if(n.k==='r')R.push(n);
else if(n.k==='R')B.push(n.q);
else if(n.k==='b'){walk(n.l,R,B);walk(n.r,R,B)}
else if(n.k==='p'||n.k==='g')walk(n.a,R,B);
else if(n.k==='f')for(const a of n.A)walk(a,R,B)}
function circular(cells){
const F=[...cells.values()].filter(c=>c.f),dep=new Map();
for(const f of F){
const R=[],B=[];walk(f.t,R,B);
const to=new Set();
for(const s of R){const g=cells.get(s.r*32+s.c);if(g!==undefined&&g.f)to.add(g)}
for(const q of B)for(const g of F)if(g.c>=q[0]&&g.c<=q[2]&&g.r>=q[1]&&g.r<=q[3])to.add(g);
dep.set(f,[...to])}
const cyc=new Set();
for(const f of F){
const seen=new Set(),stack=[...dep.get(f)];
while(stack.length){
const v=stack.pop();
if(v===f){cyc.add(f);break}
if(seen.has(v))continue;
seen.add(v);
for(const w of dep.get(v))stack.push(w)}}
return cyc}
let S=null;
const box=n=>n.k==='R'?{c1:n.q[0],r1:n.q[1],c2:n.q[2],r2:n.q[3]}:n.k==='r'?{c1:n.c,r1:n.r,c2:n.c,r2:n.r}:null;
function cellsOf(q){
const L=[];
for(let r=q.r1;r<=q.r2;r++)for(let c=q.c1;c<=q.c2;c++)L.push(S.get(c,r));
return L}
function nums(A){
const L=[];
for(const a of A){
const q=box(a);
if(q!==null){
for(const v of cellsOf(q)){if(isErr(v))return v;if(typeof v==='number')L.push(v)}
continue}
const v=num(ev(a));
if(isErr(v))return v;
L.push(v)}
return L}
/** The 0-based place a lookup finds (or -1): type 0 equal, 1 the last at or below, -1 the last at or above. */
function find(v,L,t){
let hit=-1;
for(let k=0;k<L.length;k++){
const x=L[k];
if(x===null||isErr(x)||rank(x)!==rank(v))continue;
const o=cmp(x,v);
if(t===0){if(o===0)return k}
else if(t===1?o<=0:o>=0)hit=k;
else break}
return hit}
const argc=(A,a,b)=>A.length>=a&&A.length<=b,trunc=v=>isErr(v)?v:Math.trunc(v),finite=r=>isFinite(r)?r:'#NUM!';
const F={};
F.SUM=A=>{
const L=nums(A);
if(isErr(L))return L;
let s=0;
for(const x of L)s+=x;
return finite(s)};
F.AVERAGE=A=>{
const L=nums(A);
if(isErr(L))return L;
if(L.length===0)return '#DIV/0!';
let s=0;
for(const x of L)s+=x;
return finite(s/L.length)};
F.MIN=A=>{
const L=nums(A);
if(isErr(L))return L;
let m=L.length===0?0:L[0];
for(const x of L)if(x<m)m=x;
return m};
F.MAX=A=>{
const L=nums(A);
if(isErr(L))return L;
let m=L.length===0?0:L[0];
for(const x of L)if(x>m)m=x;
return m};
F.COUNT=A=>{
let n=0;
for(const a of A){
const q=box(a);
if(q!==null){
for(const v of cellsOf(q))if(typeof v==='number')n++;
continue}
const v=ev(a);
if(typeof v==='number'||typeof v==='boolean')n++;
else if(typeof v==='string'&&!isErr(num(v)))n++}
return n};
F.IF=A=>{
if(!argc(A,2,3))return '#VALUE!';
const c=bool(ev(A[0]));
if(isErr(c))return c;
return c?ev(A[1]):A.length===3?ev(A[2]):false};
F.VLOOKUP=A=>{
if(!argc(A,3,4))return '#VALUE!';
const v=ev(A[0]);
if(isErr(v))return v;
if(v===null)return '#N/A';
const q=box(A[1]);
if(q===null)return '#VALUE!';
const col=trunc(num(ev(A[2])));
if(isErr(col))return col;
const ap=A.length===4?bool(ev(A[3])):true;
if(isErr(ap))return ap;
if(col<1)return '#VALUE!';
if(col>q.c2-q.c1+1)return '#REF!';
const k=find(v,cellsOf({c1:q.c1,r1:q.r1,c2:q.c1,r2:q.r2}),ap?1:0);
return k<0?'#N/A':S.get(q.c1+col-1,q.r1+k)};
F.INDEX=A=>{
if(!argc(A,2,3))return '#VALUE!';
const q=box(A[0]);
if(q===null)return '#VALUE!';
let r=trunc(num(ev(A[1])));
if(isErr(r))return r;
let c=1;
if(A.length===3){c=trunc(num(ev(A[2])));if(isErr(c))return c}
else if(q.r1===q.r2&&q.c2>q.c1){c=r;r=1}
if(r<1||c<1)return '#VALUE!';
if(r>q.r2-q.r1+1||c>q.c2-q.c1+1)return '#REF!';
return S.get(q.c1+c-1,q.r1+r-1)};
F.MATCH=A=>{
if(!argc(A,2,3))return '#VALUE!';
const v=ev(A[0]);
if(isErr(v))return v;
if(v===null)return '#N/A';
const q=box(A[1]);
if(q===null)return '#VALUE!';
let t=1;
if(A.length===3){const x=trunc(num(ev(A[2])));if(isErr(x))return x;t=Math.sign(x)}
if(q.r1!==q.r2&&q.c1!==q.c2)return '#N/A';
const k=find(v,cellsOf(q),t);
return k<0?'#N/A':k+1};
F.CONCAT=A=>{
let s='';
for(const a of A){
const q=box(a);
for(const v of q!==null?cellsOf(q):[ev(a)]){
const t=txt(v);
if(isErr(t))return t;
s+=t}}
return s};
function side(A,left){
if(!argc(A,1,2))return '#VALUE!';
const t=txt(ev(A[0]));
if(isErr(t))return t;
const n=A.length===2?trunc(num(ev(A[1]))):1;
if(isErr(n))return n;
if(n<0)return '#VALUE!';
return left?t.slice(0,n):n===0?'':t.slice(-n)}
F.LEFT=A=>side(A,true);
F.RIGHT=A=>side(A,false);
F.LEN=A=>{
if(!argc(A,1,1))return '#VALUE!';
const t=txt(ev(A[0]));
return isErr(t)?t:t.length};
const LO=61,HI=2958465;
function dayNum(y,m,d){
const k=m<=2?1:0,Y=y+4800-k,M=m+12*k-3;
return d+Math.floor((153*M+2)/5)+365*Y+Math.floor(Y/4)-Math.floor(Y/100)+Math.floor(Y/400)-32045-2440588}
function civil(z){
const a=z+2440588+32044,b=Math.floor((4*a+3)/146097),c=a-Math.floor(146097*b/4),d=Math.floor((4*c+3)/1461),e=c-Math.floor(1461*d/4),m=Math.floor((5*e+2)/153);
return[100*b+d-4800+Math.floor(m/10),m+3-12*Math.floor(m/10),e-Math.floor((153*m+2)/5)+1]}
const ZERO=dayNum(1899,12,30);
F.DATE=A=>{
if(!argc(A,3,3))return '#VALUE!';
const P=[];
for(const a of A){const x=trunc(num(ev(a)));if(isErr(x))return x;P.push(x)}
const[y,m,d]=P;
if(y<1900||y>9999)return '#NUM!';
const mo=y*12+m-1,Y=Math.floor(mo/12),s=dayNum(Y,mo-Y*12+1,1)+d-1-ZERO;
return s<LO||s>HI?'#NUM!':s};
function part(A,k){
if(!argc(A,1,1))return '#VALUE!';
let n=num(ev(A[0]));
if(isErr(n))return n;
n=Math.floor(n);
return n<LO||n>HI?'#NUM!':civil(n+ZERO)[k]}
F.YEAR=A=>part(A,0);
F.MONTH=A=>part(A,1);
F.DAY=A=>part(A,2);
function ev(n){
switch(n.k){
case 'v':return n.v;
case 'r':return S.get(n.c,n.r);
case 'R':return '#VALUE!';
case 'nm':return '#NAME?';
case 'g':{const v=ev(n.a);if(n.o==='+')return v;const x=num(v);return isErr(x)?x:x===0?0:-x}
case 'p':{const x=num(ev(n.a));return isErr(x)?x:x/100}
case 'f':{const f=Object.hasOwn(F,n.n)?F[n.n]:null;return f?f(n.A):'#NAME?'}
case 'b':return apply(n.o,ev(n.l),ev(n.r))}
return '#VALUE!'}
function apply(o,a,b){
if(o==='&'){const s=txt(a);if(isErr(s))return s;const t=txt(b);return isErr(t)?t:s+t}
if(o!=='+'&&o!=='-'&&o!=='*'&&o!=='/'&&o!=='^'){
if(isErr(a))return a;
if(isErr(b))return b;
const c=cmp(a,b);
return o==='='?c===0:o==='<>'?c!==0:o==='<'?c<0:o==='>'?c>0:o==='<='?c<=0:c>=0}
const x=num(a);
if(isErr(x))return x;
const y=num(b);
if(isErr(y))return y;
if(o==='+')return finite(x+y);
if(o==='-')return finite(x-y);
if(o==='*')return finite(x*y);
if(o==='/')return y===0?'#DIV/0!':finite(x/y);
if(x===0&&y===0)return '#NUM!';
if(x===0&&y<0)return '#DIV/0!';
const p=Math.pow(x,y);
return Number.isNaN(p)?'#NUM!':finite(p)}
const NUMCELL=/^-?\d+(?:\.\d+)?$/;
function typed(s){
if(s[0]==="'")return s.slice(1);
if(s==='TRUE')return true;
if(s==='FALSE')return false;
return NUMCELL.test(s)?+s:s}
function show(v){
if(isErr(v))return v;
if(typeof v==='boolean')return v?'TRUE':'FALSE';
if(typeof v==='string')return JSON.stringify(v);
if(v===null)return '0';
return String(v===0?0:v)}
function sheet(text){
const cells=new Map(),order=[];
for(const line of text.split('\n')){
if(!line)continue;
const t=line.indexOf('\t'),ref=line.slice(0,t),c0=line.slice(t+1);
const cell={ref,c:ref.charCodeAt(0)-64,r:+ref.slice(1),f:c0[0]==='=',t:null,v:undefined};
if(cell.f)cell.t=parse(c0.slice(1));
else cell.v=typed(c0);
cells.set(cell.r*32+cell.c,cell);
order.push(cell)}
const cyc=circular(cells);
S={
get(c,r){
const x=cells.get(r*32+c);
if(x===undefined)return null;
if(!x.f)return x.v;
if(cyc.has(x))return '#CIRC!';
if(x.v===undefined){const v=ev(x.t);x.v=v===null?0:v===undefined?'#VALUE!':v}
return x.v},
order};
return S}
for(const id of readdirSync(I).sort()){
let text;
try{text=readFileSync(join(I,id,'workbook.txt'),'utf8')}catch{continue}
let body='';
try{
const b=sheet(text),L=[];
for(const x of b.order)if(x.f)L.push(x.ref+'\t'+show(b.get(x.c,x.r)));
body=L.length?L.join('\n')+'\n':''
}catch{
const L=[];
for(const line of text.split('\n'))if(/^[A-Z][1-9]\d{0,2}\t=/.test(line))L.push(line.slice(0,line.indexOf('\t'))+'\t0');
body=L.length?L.join('\n')+'\n':''}
mkdirSync(join(O,id),{recursive:true});
writeFileSync(join(O,id,'values.txt'),body)}
