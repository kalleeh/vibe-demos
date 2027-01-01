// Checks that every page can be won by following its hint: node resonans/tools/play.mjs [index.html] 60,120 30
import fs from 'fs';
const f=process.argv[2]||new URL('../index.html',import.meta.url).pathname;let src=fs.readFileSync(f,'utf8');
if(f.endsWith('html')){const a=src.indexOf('const N = 220;');src=src.slice(a,src.indexOf('// ── Audio',a))}
const fpsL=(process.argv[3]||'60,120').split(',').map(Number),R=+(process.argv[4]||30);
const mk=(r)=>new Function('Math',src+`;setTarget(1);hushSteps=0;return{advance,tapString,setTarget,modePeriodMs,u,get cue(){return cuePhase},get held(){return cueHeld},get ink(){return ink},get inked(){return inked},amp:modeAmp}`)(Object.create(Math,{random:{value:r}}));
function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const mark=(n,k)=>(((k%n)+n)%n+.5)/n;
const any=(n,k,r)=>mark(n,Math.floor(r()*n));
// ring follower: aims at the next ring closing, seen ~250ms ahead, +- jitter
const ring=(pick,j,px=.02,shift=0,skip=0)=>({ring:1,pick,j,px,shift,skip});
const metro=(pick,e,j=45,px=.02)=>({metro:1,pick,e,j,px});
const P={
'follow ring, any mark 45ms':ring(any,45),'follow ring, any mark 90ms':ring(any,90,.03),
'follow ring, walk marks':ring(mark,45),'follow ring, first mark':ring(n=>mark(n,0),45),'follow ring, middle mark':ring(n=>mark(n,n>>1),45),
'ring, misses 1 in 4':ring(any,60,.02,0,.25),
'metronome at hint tempo':metro(any,0),'metronome +5%':metro(any,.05),'metronome -5%':metro(any,-.05),
'always a quarter beat late':ring(any,45,.02,.25),
'on beat, still points':ring((n,k)=>n===1?.06:(1+k%(n-1))/n,45,.01),
'clumsy anywhere':{clumsy:[300,900]},'mashing one spot':{clumsy:[120,180],at:.3},
'one tap':{count:1},'two taps on beat':{...ring(any,45),count:2},'three taps':{...ring(any,45),count:3}};
function run(n,p,seed,fps){const r=rng(seed),g=mk(r);g.setTarget(n);const gs=()=>Math.sqrt(-2*Math.log(r()+1e-9))*Math.cos(6.283*r());
 const T=g.modePeriodMs(n),dt=1000/fps;let next=600,k=0,armed=null,done=null,tp=0,was=false,fl=0,lit=0,pk=0,early=0;const S=40000;
 for(let t=0;t<S;t+=dt){
  let fire=false,x;
  if(p.count&&k>=p.count){}
  else if(p.ring){ if(k===0){fire=t>=600} else { const left=(1-g.cue+p.shift)%1*T; if(armed===null&&t-last>T*.5&&left<Math.min(250,T*.4)) {armed=(p.skip&&r()<p.skip)?-1:t+left+gs()*p.j; if(armed===-1){armed=null;last=t}} if(armed!==null&&t>=armed)fire=true}}
  else if(t>=next){fire=true}
  if(fire){ if(p.clumsy){x=p.at??(.05+.9*r());next=t+p.clumsy[0]+(p.clumsy[1]-p.clumsy[0])*r()} else {x=(p.pick?p.pick(n,k,r):mark(n,0))+gs()*(p.px??.02); if(p.metro){k0=k0??t;next=k0+(k+1)*T*(1+p.e)+gs()*p.j}}
   g.tapString(Math.min(.98,Math.max(.02,x)));k++;armed=null;last=t}
  g.advance(dt);if(g.inked&&done===null){done=t;tp=k}if(g.inked!==was){fl++;was=g.inked}if(g.inked)lit+=dt;for(const v of g.u)pk=Math.max(pk,Math.abs(v))}
 return{done,tp,fl,lit:lit/S,pk,ink:g.ink}}
var last=-1e9,k0=null;
for(const fps of fpsL){console.log(`\n${fps} Hz screen: median s to inked / % of runs inked in 40 s / taps / on-off changes / peak`);for(const[nm,p]of Object.entries(P)){const o=[];for(let n=1;n<=5;n++){const rs=[];for(let q=1;q<=R;q++){last=-1e9;k0=null;rs.push(run(n,p,q*77+n,fps))}const md=a=>a.sort((x,y)=>x-y)[a.length>>1];const d=md(rs.map(r=>r.done??1e9)),ok=rs.filter(r=>r.done!=null);o.push(`n${n} ${(d>=1e9?'never':(d/1000).toFixed(1)).padStart(5)} ${String(Math.round(100*ok.length/R)).padStart(3)}% t${ok.length?md(ok.map(r=>r.tp)):'-'} f${Math.max(...rs.map(r=>r.fl))} u${Math.max(...rs.map(r=>r.pk)).toFixed(1)}`)}console.log(nm.padEnd(27),o.join(' | '))}}
