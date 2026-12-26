// العالم: تضاريس، طريق، رمل، صخور، بحيرة، أعلام، خيام، نخيل
import {THREE,U,Q,R,rnd,lerp,clamp,smooth,perlin,fbm,patch,decodeRock,SUN,SKY,CLIFF,LO as mobile} from './kit.js';
import rocksSrc from './assets/rocks.js';
import * as PL from './places.js';
export const N=1217,S=2,HALF=1216;
const V3=(x,y,z)=>new THREE.Vector3(x,y,z);
/* ---------- الحلبات ---------- */
function path(pts,step=1.87){const c=new THREE.CatmullRomCurve3(pts.map(p=>V3(p[0],0,p[1])),true,'centripetal');c.arcLengthDivisions=1200;const L=c.getLength(),M=Math.round(L/step),p=c.getSpacedPoints(M),t=[];for(let i=0;i<M;i++)t.push({x:p[i].x,z:p[i].z});
  for(let i=0;i<M;i++){const a=t[(i+M-3)%M],b=t[(i+3)%M],l=Math.hypot(b.x-a.x,b.z-a.z);t[i].tx=(b.x-a.x)/l;t[i].tz=(b.z-a.z)/l}
  for(let i=0;i<M;i++){const a=t[(i+M-6)%M],b=t[(i+6)%M];t[i].k=a.tz*b.tx-a.tx*b.tz}return{trk:t,M,LEN:L,step:L/M}}
const nearI=(T,x,z)=>{let b=1e9,q=0;T.trk.forEach((t,i)=>{const d=Math.hypot(t.x-x,t.z-z);if(d<b){b=d;q=i}});return q};
export const TRACKS=[
 Object.assign(path([[250,345],[240,250],[224,140],[212,40],[190,-60],[160,-160],[95,-265],[5,-350],[-110,-405],[-235,-385],[-335,-300],[-392,-180],[-370,-60],[-410,60],[-385,190],[-320,300],[-215,372],[-100,350],[10,405],[130,440],[222,425]]),{id:'storm',n:'درب العاصفة',d:'المعسكر، سيوة، الوادي، بحر الرمال، الصحرا البيضا',kick:[[.646,2.5],[.703,3],[.758,2.6],[.85,1.8],[.4,1.7]]}),
 Object.assign(path([[430,215],[505,265],[570,325],[650,385],[740,428],[835,462],[925,425],[950,320],[905,190],[850,60],[830,-90],[850,-240],[800,-390],[730,-520],[640,-625],[520,-655],[400,-640],[325,-560],[330,-440],[400,-330],[470,-210],[455,-90],[490,30],[450,125]]),{id:'pharaoh',n:'طريق الفراعنة',d:'قلعة شالي، المعبد المدفون، هضبة الأهرامات',kick:[[.40,2.6],[.47,2.2],[.80,2.8],[.86,2.3]]}),
 Object.assign(path([[-545,300],[-565,400],[-640,500],[-735,572],[-850,585],[-930,490],[-925,350],[-885,215],[-830,90],[-850,-60],[-920,-200],[-930,-360],[-860,-500],[-740,-590],[-610,-570],[-560,-450],[-610,-330],[-590,-200],[-530,-90],[-590,40],[-560,170]]),{id:'black',n:'الأرض السودا',d:'مقبرة الطيارات، جبل الكريستال، البراكين',kick:[[.30,2.3],[.455,2.8],[.70,2.7],[.79,3.1],[.87,2.6]]})];
export const RAIL=path([[0,760],[420,840],[800,745],[1005,540],[1000,290],[850,120],[770,-90],[900,-330],[960,-620],[830,-930],[520,-1010],[100,-960],[-300,-1000],[-640,-1015],[-960,-930],[-1035,-600],[-1030,-150],[-1035,250],[-1020,560],[-800,790],[-400,800]],3);
export const trk=TRACKS[0].trk,M=TRACKS[0].M,LEN=TRACKS[0].LEN;
TRACKS[0].gates=[[4,'خط البداية','نقطة التجمع والانطلاق'],[Math.round(M*.14),'بحيرة سيوة','عدّي من المية الفاتحة'],[Math.round(M*.336),'وادي العاصفة','سوق على الكشافات'],[Math.round(M*.6),'بحر الرمال','الكثبان بتنطّط'],[Math.round(M*.806),'الصحرا البيضا','اكسر الصخر المشقق']];
{const T=TRACKS[1],K=TRACKS[2],q=(t,x,z)=>nearI(t,x,z);T.gates=[[4,'قلعة شالي','طين وملح من مئات السنين'],[q(T,640,378),'المعبد المدفون','عدّي من بين العمدان'],[q(T,868,100),'سكة القطر','ابص يمين وشمال'],[q(T,690,-575),'هضبة الأهرامات','أكبر حاجة على الخريطة'],[q(T,345,-420),'طريق الرجوع','ادّيها كلها']];
 K.gates=[[4,'باب الأرض السودا','رمل دهبي وحجر بازلت'],[q(K,-655,515),'مقبرة الطيارات','ادخل من جوه الطيارة'],[q(K,-915,300),'جبل الكريستال','عدّي من تحت القوس'],[q(K,-930,-300),'البراكين','الحمم لسه سخنة'],[q(K,-575,-400),'الكثبان السودا','نط على قد ما تقدر']]}
export const SPOT={temple:nearI(TRACKS[1],742,428),plane:nearI(TRACKS[2],-792,582),arch:nearI(TRACKS[2],-838,105)};
export const CONES=[[-770,-790,140,96],[-700,-330,78,50],[-545,-745,85,44],[-960,-20,60,30]];
export const PYR=[[615,-815,196,124,52],[395,-868,168,108,46],[232,-815,104,66,30],[505,-742,34,21,12],[545,-742,34,21,12]];
const SH=[388,72];
const g=(x,z,cx,cz,rx,rz)=>Math.exp(-(((x-cx)/rx)**2+((z-cz)/rz)**2));
export const zW={dune:(x,z)=>g(x,z,-400,-20,170,300),white:(x,z)=>g(x,z,-90,400,290,130),canyon:(x,z)=>g(x,z,-60,-370,270,150),camp:(x,z)=>g(x,z,245,290,110,110),black:(x,z)=>Math.min(1,g(x,z,-770,-560,330,330)*1.35),giza:(x,z)=>Math.min(1,g(x,z,470,-800,330,170)*1.3),temple:(x,z)=>Math.min(1,g(x,z,745,430,130,100)*1.2),shali:(x,z)=>Math.min(1,g(x,z,SH[0],SH[1],70,70)*1.3),crystal:(x,z)=>g(x,z,-845,110,150,130)};
export const PLACES=[{n:'المعسكر',x:240,z:300},{n:'بحيرة سيوة',x:212,z:75},{n:'قلعة شالي',x:470,z:60},{n:'المعبد المدفون',x:640,z:375},{n:'هضبة الأهرامات',x:500,z:-640},{n:'وادي العاصفة',x:-60,z:-385},{n:'البراكين',x:-740,z:-590},{n:'بحر الرمال',x:-392,z:-20},{n:'جبل الكريستال',x:-880,z:205},{n:'مقبرة الطيارات',x:-700,z:548},{n:'الصحرا البيضا',x:-120,z:356},{n:'سكة القطر',x:560,z:800}];
export const lakeE=(x,z)=>Math.abs(x-205)>420||Math.abs(z+10)>460?9:Math.hypot((x-205)/98,(z+10)/112)+.24*perlin(x/52+9,z/52);

const H=new Float32Array(N*N),D=new Float32Array(N*N).fill(64),RI=new Int16Array(N*N).fill(-1),RT=new Uint8Array(N*N).fill(9),AOt=new Uint8Array(N*N).fill(255);
const N2=(N+1)/2|0,shT=new Uint8Array(N2*N2).fill(255),shA=new Uint8Array(N2*N2).fill(255);let OH=null;
const ix=(x)=>(x+HALF)/S;
function duneH(x,z){const w=x*.82+z*.57,c=-x*.57+z*.82,t=(w+34*perlin(c/120,w/260)+13*perlin(c/46,w/90))/88,f=t-Math.floor(t),i=Math.floor(t);
  const a=.55+.75*(perlin(c/150+i*3.7,i*5.1)*.5+.5);const p=f<.70?Math.pow(f/.70,1.5):1-smooth(.70,1,f);return p*a*17}
function rawH(x,z,d){
  const wd=zW.dune(x,z),wc=zW.canyon(x,z),wh=zW.white(x,z),cp=zW.camp(x,z),bk=zW.black(x,z),gz=zW.giza(x,z),tp=zW.temple(x,z),sh=zW.shali(x,z),cy=zW.crystal(x,z);
  let h=7+7*fbm(x/210,z/210,3)+2.2*fbm(x/48+5,z/48,3);
  h=lerp(h,3+1.2*fbm(x/60,z/60,2),Math.min(1,cp*1.2));
  const wild=smooth(450,700,Math.hypot(x,z))*.55;
  h+=duneH(x,z)*Math.min(1.1,.20+wd*1.25+wild)*(1-wh*.75)*(1-cp*.9)*(1-wc*.7)*(1-bk*.75)*(1-gz*.97)*(1-tp*.9)*(1-sh)*(1-cy*.6);
  if(gz>.02){h=lerp(h,13+1.5*fbm(x/80,z/80,2),gz);for(const[a,b,w]of PYR){const m=Math.max(Math.abs(x-a),Math.abs(z-b))-w/2;if(m<30)h=lerp(h,13,1-smooth(4,30,m))}}h=lerp(h,7+.8*fbm(x/50,z/50,2),tp);h=lerp(h,6,sh);
  {const e=Math.hypot(x-SH[0],z-SH[1]);if(e<130)h+=15*Math.exp(-((e/42)**2))}
  const wall=smooth(17,46,d+9*perlin(x/26,z/26))*Math.min(1,wc*1.7);let cl=wall*(34+16*fbm(x/70,z/70,2));cl=lerp(cl,Math.round(cl/8)*8+1.5*Math.sin(cl),.55);h+=cl;
  for(const[cx,cz,cr,ch]of CONES){const e=Math.hypot(x-cx,z-cz)/cr*(1+.10*perlin(x/24,z/24));if(e<1.35){const c=Math.pow(Math.max(0,1-e/1.35),1.45)*ch*1.45,cap=ch*(.80+.10*perlin(x/11,z/11));h+=e<.26?Math.min(c,cap)-smooth(.24,.04,e)*ch*.24:Math.min(c,cap);h+=smooth(1.3,.5,e)*1.6*perlin(Math.atan2(z-cz,x-cx)*4.5,e*2)}}
  const e=lakeE(x,z);h=lerp(h,e<1?-5.6*Math.pow(1-e,.72)*(1.05+.4*perlin(x/18,z/18)):3.6*(e-1)+.25*(e-1)*perlin(x/9,z/9),1-smooth(1.05,1.75,e));
  const r=Math.max(Math.abs(x),Math.abs(z));if(r>1064){let a=1,fq=1/210,s=0;for(let o=0;o<4;o++){s+=(1-Math.min(1,Math.abs(perlin(x*fq+o*7.3,z*fq+o*3.1))*1.9))*a;a*=.44;fq*=2.2}const big=.5+.5*fbm(x/330+3,z/330,2),e=smooth(1062,1206,r+26*perlin(x/85,z/85)-(1-big)*20);let m=e*(26+58*big+22*(s-.6));const cl=Math.floor(m/15),ff=m/15-cl;m=lerp(m,(cl+smooth(.30,.88,ff))*15,.62);h+=m}
  return h}
export const city={h:null,sun:null};
export function hAt(x,z){if(x>3000)return city.h?city.h(x,z):0;const a=clamp((x+HALF)/S,0,N-1.001),b=clamp((z+HALF)/S,0,N-1.001),i=a|0,j=b|0,f=a-i,k=b-j,q=j*N+i;return lerp(lerp(H[q],H[q+1],f),lerp(H[q+N],H[q+N+1],f),k)}
const cell=(x,z)=>clamp(Math.round((z+HALF)/S),0,N-1)*N+clamp(Math.round((x+HALF)/S),0,N-1);
export const dAt=(x,z)=>x>3000?0:D[cell(x,z)],roadI=(x,z,t)=>{if(x>3000)return-1;const c=cell(x,z);return RT[c]===t?RI[c]:-1};
const sh2=(A,x,z)=>{const a=clamp((x+HALF)/(S*2),0,N2-1.001),b=clamp((z+HALF)/(S*2),0,N2-1.001),i=a|0,j=b|0,f=a-i,k=b-j,q=j*N2+i;return lerp(lerp(A[q],A[q+1],f),lerp(A[q+N2],A[q+N2+1],f),k)/255};
export const sunAt=(x,z)=>x>3000?(city.sun?city.sun(x,z):1):sh2(shT,x,z);
const nrm=V3();export function nAt(x,z,o=nrm){const e=1.2;return o.set(hAt(x-e,z)-hAt(x+e,z),2*e,hAt(x,z-e)-hAt(x,z+e)).normalize()}
/* منصات القفز: سطح مايل فوق الأرض */
export const ramps=[];const rampG=new Map(),rk=(x,z)=>((x+1300)>>5)*200+((z+1300)>>5);
export function addRamp(o){ramps.push(o);for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const k=rk(o.x+i*32,o.z+j*32);(rampG.get(k)||rampG.set(k,[]).get(k)).push(o)}}
export function gAt(x,z){let h=hAt(x,z);const L=rampG.get(rk(x,z));if(L)for(const o of L){const dx=x-o.x,dz=z-o.z,f=dx*o.s+dz*o.c,l=dx*o.c-dz*o.s;if(Math.abs(l)<o.w/2&&f>-o.l/2&&f<o.l/2)h=Math.max(h,o.y+o.h*Math.pow((f+o.l/2)/o.l,1.25))}return h}

export const rockCols=[]; // للتصادم
export const breakers=[];
const flat=(T,A,I,Y,w0,w1,rise=0)=>{for(let k=0;k<N*N;k++)if(I[k]>=0&&A[k]<40&&(T.tid===undefined||RT[k]===T.tid)){const x=(k%N)*S-HALF,z=((k/N)|0)*S-HALF,q=I[k],t=T.trk[q],f=((x-t.x)*t.tx+(z-t.z)*t.tz)/T.step,y=lerp(Y[q],Y[(q+(f>0?1:-1)+T.M)%T.M],Math.min(1,Math.abs(f)));const w=1-smooth(w0,typeof w1==='function'?w1(x,z):w1,A[k]);H[k]=lerp(H[k],y+rise*smooth(5,8,A[k])*(1-smooth(8,12,A[k])),w)}};
const stamp=(T,A,I,rr,tid)=>{for(let q=0;q<T.M;q++){const t=T.trk[q],ci=Math.round(ix(t.x)),cj=Math.round(ix(t.z));for(let j=Math.max(0,cj-rr);j<=Math.min(N-1,cj+rr);j++)for(let i=Math.max(0,ci-rr);i<=Math.min(N-1,ci+rr);i++){const X=i*S-HALF-t.x,Z=j*S-HALF-t.z,d=X*X+Z*Z,k=j*N+i;if(d<A[k]*A[k]){A[k]=Math.sqrt(d);I[k]=q;if(tid!==undefined)RT[k]=tid}}}};
const avg=(a,n,w)=>{const M=a.length;for(let k=0;k<n;k++){const o=a.slice();for(let i=0;i<M;i++){let s=0;for(let q=-w;q<=w;q++)s+=o[(i+q+M)%M];a[i]=s/(2*w+1)}}return a};
const lts={};export function preRock(){const tl=new THREE.TextureLoader();for(const k of['boulder','cracked','mushroom','mesa'])for(const e of['_n','_ao']){const f=k+e;lts[f]=tl.loadAsync('./assets/'+f+'.webp').then(t=>{t.anisotropy=Q.aniso;return t}).catch(()=>{const t=new THREE.DataTexture(new Uint8Array(e==='_n'?[128,128,255,255]:[255,255,255,255]),1,1);t.needsUpdate=true;return t})}}
export async function buildWorld(scene,prog){
  TRACKS.forEach((T,i)=>{T.tid=i;stamp(T,D,RI,i?22:32,i)});await prog(.15);
  // الأماكن البعيدة بتتحسب على شبكة أوسع علشان التحميل يبقى أسرع
  for(let j=0;j<N;j+=2){for(let i=0;i<N;i+=2){const k=j*N+i;H[k]=rawH(i*S-HALF,j*S-HALF,D[k])}if(j%400===0)await prog(.15+.2*j/N)}
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){if(!(i&1)&&!(j&1))continue;const k=j*N+i;if(D[k]<34)H[k]=rawH(i*S-HALF,j*S-HALF,D[k]);else{const i0=i&~1,j0=j&~1,i1=Math.min(N-1,i0+(i&1)*2),j1=Math.min(N-1,j0+(j&1)*2);H[k]=(H[j0*N+i0]+H[j0*N+i1]+H[j1*N+i0]+H[j1*N+i1])/4}}
  await prog(.42);
  for(const T of TRACKS){let ry=T.trk.map(t=>hAt(t.x,t.z));const inL=T.trk.map(t=>lakeE(t.x,t.z)<1.04);ry=ry.map((y,i)=>inL[i]?-.42:y);avg(ry,3,T.tid?12:9);for(let i=0;i<T.M;i++)if(inL[i])ry[i]=lerp(ry[i],-.42,.9);
    for(const[c,h]of T.kick)for(let a=-14;a<=5;a++){const i=(Math.round(c*T.M)+a+T.M)%T.M;ry[i]+=h*(a<=0?Math.pow((a+14)/14,1.6):1-smooth(0,5,a))}
    T.trk.forEach((t,i)=>t.y=ry[i]);flat(T,D,RI,ry,7,(x,z)=>lerp(24,16,zW.canyon(x,z)),.28)}
  const RD=new Float32Array(N*N).fill(20),RQ=new Int16Array(N*N).fill(-1);stamp(RAIL,RD,RQ,9);const yy=avg(RAIL.trk.map(t=>hAt(t.x,t.z)),4,14);RAIL.trk.forEach((t,i)=>t.y=yy[i]);flat(RAIL,RD,RQ,yy,3.4,15);railD=RD;
  /* رمل متكوّم عند قواعد المعالم من ناحية الريح */
  const mound=(x,z,r,h)=>{const ci=ix(x),cj=ix(z),n=Math.ceil(r*2/S);for(let j=Math.max(0,(cj-n)|0);j<=Math.min(N-1,cj+n);j++)for(let i=Math.max(0,(ci-n)|0);i<=Math.min(N-1,ci+n);i++){const k=j*N+i,dx=i*S-HALF-x,dz=j*S-HALF-z,d=Math.hypot(dx,dz)/r;if(d<2)H[k]+=h*Math.exp(-d*d*1.6)*(.72+.42*(-dx*.82-dz*.57)/Math.max(1,Math.hypot(dx,dz)))*smooth(7.6,10.5,D[k])}};
  for(const[x,z,b]of PYR)for(let k=0;k<N*N;k++){const X=(k%N)*S-HALF-x,Z=((k/N)|0)*S-HALF-z,m=Math.max(Math.abs(X),Math.abs(Z))-b/2;if(m>-9&&m<26)H[k]+=(b*.026)*Math.exp(-Math.abs(m)/6.5)*(.55+.75*Math.max(0,perlin(X/19+x,Z/19)+.35))*(.75+.4*(-X*.82-Z*.57)/(b*.5))}
  {const T=TRACKS[1],p=(i,o)=>{const t=T.trk[((SPOT.temple+i)%T.M+T.M)%T.M];return[t.x+t.tz*o,t.z-t.tx*o]};for(let k=0;k<7;k++)for(const o of[-17,-11.8,11.8,17])mound(...p(7+k*4,o),3.6,.75);for(const o of[-16,16])mound(...p(-50,o),6,1.1);for(const o of[-14.4,14.4])mound(...p(0,o),9,1.3)}
  await prog(.52);
  const rocks=placeRocks();
  OH=H.slice();const raise=(x,z,r,y)=>{const ci=ix(x),cj=ix(z),n=Math.ceil(r/S)+1;for(let j=Math.max(0,(cj-n)|0);j<=Math.min(N-1,cj+n);j++)for(let i=Math.max(0,(ci-n)|0);i<=Math.min(N-1,ci+n);i++){const d=Math.hypot(i-ci,j-cj)*S/r;if(d<1.05)OH[j*N+i]=Math.max(OH[j*N+i],y(d,i*S-HALF-x,j*S-HALF-z))}};
  for(const o of rocks){if(o.s<1.2)continue;const r=o.r,ci=ix(o.x),cj=ix(o.z),n=Math.ceil(r*1.7/S)+1;raise(o.x,o.z,r,d=>o.y+o.h*(1-.25*d*d));for(let j=Math.max(0,(cj-n)|0);j<=Math.min(N-1,cj+n);j++)for(let i=Math.max(0,(ci-n)|0);i<=Math.min(N-1,ci+n);i++){const d=Math.hypot(i-ci,j-cj)*S/r;AOt[j*N+i]=Math.min(AOt[j*N+i],255*lerp(.35,1,smooth(.75,1.7,d)))}}
  for(const[x,z,b,h]of PYR)raise(x,z,b*.72,(d,X,Z)=>{const m=Math.max(Math.abs(X),Math.abs(Z));return m<b/2?hAt(x,z)-1+h*(1-m/(b/2)):-99});raise(SH[0],SH[1],42,d=>6+15*Math.exp(-((d)**2))+9*(1-d));
  await prog(.6);
  const T=buildTerrain(scene);await prog(.7);
  const tl=new THREE.TextureLoader(),lt=f=>lts[f]||tl.loadAsync('./assets/'+f+'.webp').then(t=>{t.anisotropy=Q.aniso;return t}).catch(()=>{const t=new THREE.DataTexture(new Uint8Array(f.endsWith('_n')?[128,128,255,255]:[255,255,255,255]),1,1);t.needsUpdate=true;return t});
  const RM=await buildRocks(scene,rocks,lt);await prog(.8);
  const W=buildWater(scene),C=buildCloth(scene),P=buildProps(scene);buildPalms(scene);await prog(.86);const L=buildPlaces(scene);
  return{T,RM,W,C,P,L}}
export let railD=null;
/* ظل الشمس بيتحسب من جديد مع كل وقت */
export function bake(){const l=Math.hypot(SUN.x,SUN.z),sx=SUN.x/l,sz=SUN.z/l,tn=SUN.y/l;const march=(A,out)=>{for(let j=0;j<N2;j++)for(let i=0;i<N2;i++){const h=H[j*2*N+i*2]+.3;let v=1,s=2;for(let k=0;k<30;k++){const a=Math.round(i*2+sx*s/S),b=Math.round(j*2+sz*s/S);if(a<0||b<0||a>=N||b>=N)break;const c=(h+s*tn-A[b*N+a])/(1.0+s*.05);if(c<v){v=c;if(v<-.5)break}s+=2.2+s*.10}out[j*N2+i]=clamp(v*.7+.35)*255}};march(H,shT);march(OH,shA)}
/* صورة الخريطة من التضاريس نفسها */
export function mapImage(n=512){const c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d'),d=x.createImageData(n,n);for(let j=0;j<n;j++)for(let i=0;i<n;i++){const X=(i+.5)/n*2*HALF-HALF,Z=(j+.5)/n*2*HALF-HALF,h=hAt(X,Z),sl=clamp(.72+(hAt(X-6,Z-6)-hAt(X+6,Z+6))*.045,.35,1.25);let r=226,g=164,b=98;const m=(R,G,B,k)=>{r=lerp(r,R,k);g=lerp(g,G,k);b=lerp(b,B,k)};m(238,222,190,zW.white(X,Z)*1.0);m(176,88,46,Math.min(1,zW.canyon(X,Z)*1.2));m(74,58,54,zW.black(X,Z)*.9);m(226,205,215,Math.min(1,zW.crystal(X,Z)));if(h<0&&lakeE(X,Z)<1.2){r=38;g=132;b=138}const e=dAt(X,Z);if(e<9){r=lerp(r,255,.88);g=lerp(g,246,.88);b=lerp(b,225,.88)}const q=(j*n+i)*4;d.data[q]=r*sl;d.data[q+1]=g*sl;d.data[q+2]=b*sl;d.data[q+3]=255}x.putImageData(d,0,0);
  x.fillStyle='#5a3417';for(const[a,b,w]of PYR){const X=(a+HALF)/2/HALF*n,Z=(b+HALF)/2/HALF*n,s=w/2/HALF*n/2;x.fillStyle='#b98548';x.fillRect(X-s,Z-s,s*2,s*2);x.fillStyle='#8a5a2b';x.beginPath();x.moveTo(X,Z);x.lineTo(X+s,Z-s);x.lineTo(X+s,Z+s);x.lineTo(X-s,Z+s);x.fill()}
  x.strokeStyle='#3a1f10';x.lineWidth=1.6;x.setLineDash([3,2]);x.beginPath();RAIL.trk.forEach(t=>x.lineTo((t.x+HALF)/2/HALF*n,(t.z+HALF)/2/HALF*n));x.closePath();x.stroke();return c}

/* ---------- الرمل ---------- */
function buildTerrain(scene){
  const K=32,V=K+1;
  const mkIdx=st=>{const o=[],n=K/st;for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=j*st*V+i*st,b=a+st,c=a+st*V,d=c+st;o.push(a,c,b,b,c,d)}
    const base=V*V;for(let e=0;e<4;e++)for(let i=0;i<n;i++){const p=q=>e===0?q:e===1?K*V+q:e===2?q*V:q*V+K,a=p(i*st),b=p((i+1)*st),c=base+e*V+i*st,d=base+e*V+(i+1)*st;(e===0||e===3)?o.push(a,b,c,b,d,c):o.push(a,c,b,b,c,d)}return new THREE.BufferAttribute(new Uint16Array(o),1)};
  const IX=[mkIdx(1),mkIdx(2),mkIdx(4)];
  const SO={key:'sand',vp:'attribute vec4 aux;varying vec4 vX;\n',v:'vX=aux;',
    fp:CLIFF+`uniform float uHeat;uniform vec3 uH0;uniform sampler2D tRip,tGr,tGrn,tCk,tCkn;varying vec4 vX;uniform float uNight;uniform sampler2D tDig;uniform vec3 uDig;
#define uNightT uNight
float zg(vec2 p,vec2 c,vec2 r){p=(p-c)/r;return exp(-dot(p,p));}\n`,
    f:`
    vec2 P=vW.xz;vec3 dX=dFdx(vW),dY=dFdy(vW);vec2 pX=dX.xz,pY=dY.xz;
#define TG(t,u,s) textureGrad(t,u,pX/(s),pY/(s))
float dist=distance(vW,cameraPosition),rd=vX.x*16.;vec3 n=normalize(vWN);
    float fr=smoothstep(uShC.z*.72,uShC.z*.96,max(abs(P.x-uShC.x),abs(P.y-uShC.y)));gSun=mix(1.,mix(vX.y,vX.z,fr),uBake);
    float ao=mix(1.,vX.w,uAO);
    vec4 a=texture2D(tN,P/97.),b=texture2D(tN,P/19.+.3),c=texture2D(tN,P/3.7);
    float road=1.-smoothstep(5.6,8.2,rd+(b.r-.5)*3.5);
    float wh=min(1.,zg(P,vec2(-90.,400.),vec2(290.,130.))*1.5),cn=min(1.,zg(P,vec2(-60.,-370.),vec2(270.,150.))*1.4),bk=min(1.,zg(P,vec2(-770.,-560.),vec2(330.,330.))*1.35),cy=zg(P,vec2(-845.,110.),vec2(150.,130.));
    // ألوان رمل حقيقي مقاسة: أفتح وأهدى من البرتقالي
    vec3 sand=mix(vec3(.52,.335,.180),vec3(.69,.475,.275),smoothstep(.2,.8,a.r*.55+b.g*.45));
    sand=mix(sand,mix(vec3(.66,.60,.51),vec3(.83,.785,.70),b.r),wh*smoothstep(.2,.65,a.g+wh*.25));
    sand=mix(sand,mix(vec3(.43,.255,.155),vec3(.57,.37,.235),b.g),cn*.75);
    float bm;{bm=smoothstep(.26,.50,b.r*.45+a.g*.3+bk*.62-.18+smoothstep(10.,30.,vW.y)*.5)*smoothstep(.12,.4,bk);sand=mix(sand,mix(vec3(.045,.041,.042),vec3(.125,.108,.100),c.r),bm);sand=mix(sand,vec3(.80,.755,.75),smoothstep(.5,.75,c.g+cy*.35)*cy*.55);}
    float slope=1.-n.y;float nearF=exp(-dist*.016)*uNoise,mid=exp(-dist*.0048)*uNoise,vn=exp(-dist*.09)*uNoise;
    vec2 wd=normalize(vec2(.82,.57)),wc=vec2(-wd.y,wd.x);float al=dot(P,wd),ac=dot(P,wc);
    float amp=(1.-road*.95)*(1.-smoothstep(.12,.34,slope))*smoothstep(.12,.5,vW.y)*(1.-bm*.6);
    // تموجات متصورة على تلات مقاسات، بمكانين مختلفين علشان التكرار مايبانش
    vec2 U1=vec2(ac+(b.r-.5)*1.3,al+(b.g-.5)*1.1)/2.6,U2=vec2(ac+(a.r-.5)*9.,al+(a.g-.5)*8.)/9.5;float sw=smoothstep(.40,.60,b.b*.5+a.g*.5);
    vec3 R1=vec3(.5);if(nearF>.02&&amp>.02){R1=TG(tRip,U1,2.6).rgb;${mobile?'':'if(sw>.01)R1=mix(R1,TG(tRip,U1*.83+.37,3.1).rgb,sw);'}}vec3 R2=texture2D(tRip,U2).rgb;
    vec2 t1=R1.rg*2.-1.,t2=R2.rg*2.-1.;float am=amp*(.35+.9*smoothstep(.25,.7,b.g*.6+a.r*.4));
    n=normalize(n+(vec3(wc.x,0.,wc.y)*(t1.x*nearF*.8+t2.x*mid*.42)+vec3(wd.x,0.,wd.y)*(t1.y*nearF*.8+t2.y*mid*.42))*am);
    sand*=mix(1.,.84+.24*R1.b,nearF*am)*mix(1.,.92+.13*R2.b,mid*am);
    // حبيبات الرمل من قريب
    vec3 g1=vec3(.5),g2=vec3(.5);if(nearF>.03)g2=TG(tN,P*2.3,1./2.3).rgb;if(vn>.02)g1=TG(tN,P*7.3,1./7.3).rgb;sand*=mix(vec3(1.),vec3(.80+.40*g1.b)*mix(vec3(1.04,1.,.94),vec3(.95,1.,1.08),step(.60,g1.r)),vn);sand*=mix(1.,.90+.2*g2.b,nearF);
    vec2 gn=vec2(0.);if(vn>.02)gn=TG(tNN,P*2.7,1./2.7).rg*2.-1.;vec2 gn2=texture2D(tNN,P/7.7).rg*2.-1.;n=normalize(n-vec3(gn.x,0.,gn.y)*.22*vn-vec3(gn2.x,0.,gn2.y)*.13*mid);
    // زلط متصور: على الطريق وفي بقع الحماد، وبيبان في قاع التموجات الأول
    vec2 G1=P/2.9;mat2 ro=mat2(.8,-.6,.6,.8);vec3 gc=vec3(.12),gh=vec3(.5);
    float ham=smoothstep(.52,.72,a.g*.62+b.r*.42-wh*.25)*(1.-smoothstep(.10,.26,slope));float gw=max(road*(.55+.35*c.r),ham*.85);gw=max(gw,bm*.8);if(gw>.03){gc=TG(tGr,G1,2.9).rgb;gh=TG(tGrn,G1,2.9).rgb;${mobile?'':'if(sw>.01){vec2 G2=ro*G1*.71;gc=mix(gc,TG(tGr,G2,4.1).rgb,sw);gh=mix(gh,TG(tGrn,G2,4.1).rgb,sw);}'}}gw=smoothstep(.0,.35,gw+gh.b*.45-R1.b*.18*(1.-road)-.52)*uNoise;
    vec3 gt=sand/max(.05,dot(sand,vec3(.3,.55,.15)));vec3 gcol=gc*4.3*mix(vec3(1.),gt,.88)*mix(.37,.075,bm)*(1.-.10*road);
    sand=mix(sand,gcol,gw*.92);n=normalize(n+vec3(gh.r*2.-1.,0.,-(gh.g*2.-1.))*gw*.62*nearF);
    // أرض مشققة في الأماكن الواطية
    float ckw=smoothstep(.56,.70,b.g*.5+a.r*.55-bk*.3)*(1.-road)*(1.-gw)*(1.-smoothstep(.02,.08,slope))*(1.-smoothstep(9.,13.,vW.y))*uNoise;if(ckw>.01){vec2 K1=P/3.6;vec3 kc=TG(tCk,K1,3.6).rgb,kh=TG(tCkn,K1,3.6).rgb;sand=mix(sand,kc*4.4*mix(vec3(1.),gt,.9)*.44,ckw*.85);n=normalize(n+vec3(kh.r*2.-1.,0.,-(kh.g*2.-1.))*ckw*.7*nearF);}
    // أثر عجل قديم على الطريق
    float rut=exp(-pow((rd-1.35+(b.b-.5)*.8)/.42,2.))+.6*exp(-pow((rd-3.1+(c.r-.5)*.9)/.35,2.));sand*=1.-.13*rut*road*(.5+c.g);sand*=mix(1.,.93,road);
    // المنحدرات: صخر متصور
    float rk=smoothstep(.22,.38,slope+(b.r-.5)*.16);
    if(rk>.01){vec3 ca,cna;float ch;cliff(vW,n,dist>150.+60.*b.r?41.:11.,dX,dY,ca,cna,ch);vec3 cb=vec3(.16),cnb=vec3(0.);float ch2=.5;if(nearF>${mobile?'.25':'.06'}){vec3 c1,n1;cliff(vW+37.,n,3.1,dX,dY,c1,n1,ch2);float k=smoothstep(${mobile?'.25,.5':'.06,.2'},nearF);cb=mix(cb,c1,k);cnb=n1*k;}float yb=vW.y*.55+(b.g-.5)*2.2;float sb=textureLod(tN,vec2(yb*.045,.37),1.).b;vec3 tint=mix(vec3(.50,.34,.22),vec3(.64,.47,.32),smoothstep(.3,.7,sb));tint=mix(tint,vec3(.45,.27,.17),cn*.6);tint=mix(tint,vec3(.80,.75,.67),wh*.9);tint=mix(tint,vec3(.11,.10,.10),bk);
      vec3 rock=ca*(cb*.9+.10)*4.4*4.3*.52*tint*2.0;rock*=.7+.5*ch;n=normalize(n+(cna*.95*mix(.45,1.,mid)+cnb*.5*nearF)*rk*uNoise);float dep=smoothstep(.62,.80,n.y+(ch-.5)*.3);rock=mix(rock,sand,dep*.8);sand=mix(sand,rock,rk);}
    // قشرة ملح سيوة والرمل المبلول
    float lk=step(abs(P.x-205.),160.)*step(abs(P.y+10.),170.);float y=vW.y+(b.r-.5)*.5;float salt=lk*smoothstep(1.15,.35,y)*smoothstep(-1.3,-.1,vW.y)*(1.-road*.75)*(1.-rk);
    if(salt>.01){float cel=TG(tN,P/14.,14.).a;vec3 kc2=TG(tCk,P/5.2,5.2).rgb,kh2=TG(tCkn,P/5.2,5.2).rgb;sand=mix(sand,mix(vec3(.50,.43,.35),vec3(.84,.83,.80),smoothstep(.04,.30,cel)*(.55+.45*kh2.b))*(.72+1.3*kc2.g),salt*smoothstep(.25,.6,c.g+.35));n=normalize(n+vec3(kh2.r*2.-1.,0.,-(kh2.g*2.-1.))*salt*.6*nearF);}
    float wet=lk*smoothstep(.34,.02,vW.y+(c.r-.5)*.14);sand*=1.-.50*wet;
    // رمل طاير على وش الأرض
    float str=texture2D(tN,vec2(al*.018-uTime*.42,ac*.11)).r*texture2D(tN,vec2(al*.05-uTime*.9,ac*.23)).g;str=smoothstep(.27,.50,str)*(.25+.75*cn)*uWind*(1.-lk)*exp(-dist*.006);
    sand=mix(sand,vec3(.66,.50,.34)*mix(1.,.45,bk),str*.30);
    // أثر العجل محفور: ميل وضل ورمل طالع على الجنبين
    {vec2 q=(P-uDig.xy)/uDig.z+.5;float m=max(abs(q.x-.5),abs(q.y-.5));if(m<.49){float e=1.2/${Q.dig}.,k=smoothstep(.49,.40,m)*mix(1.,.62,road)*(1.-rk)*smoothstep(-.02,.15,vW.y)*uNoise;vec2 h0=textureLod(tDig,q,0.).rg;float hx=textureLod(tDig,q+vec2(e,0.),0.).r-textureLod(tDig,q-vec2(e,0.),0.).r,hy=textureLod(tDig,q+vec2(0.,e),0.).r-textureLod(tDig,q-vec2(0.,e),0.).r;
      n=normalize(n-vec3(hx,0.,hy)*k*1.05);vec2 sd=normalize(uSun.xz);float hs=max(textureLod(tDig,q+sd*.22/uDig.z,0.).r,textureLod(tDig,q+sd*.45/uDig.z,0.).r-.15);gSun*=1.-.78*k*smoothstep(.12,.75,hs-h0.r);
      sand*=1.-k*(.36*h0.g+.22*clamp(-h0.r,0.,1.));sand*=1.+k*.16*clamp(h0.r,0.,1.);}}
    vec3 lava=vec3(0.);{vec2 q=P-vec2(-770.,-790.);float e=length(q)/140.;if(e<1.2){float fl=textureLod(tN,vec2(atan(q.y,q.x)*1.1,e*.9-uTime*.006),1.).r,ck=TG(tN,P/21.+uTime*.004,21.).a;float pool=smoothstep(.20,.13,e),riv=smoothstep(.55,.62,fl)*smoothstep(1.1,.45,e)*smoothstep(.12,.2,e);float hk=pool*mix(1.,.10,smoothstep(.03,.22,ck))+riv*mix(1.,.25,smoothstep(.05,.35,ck));lava=mix(vec3(1.6,.12,.0),vec3(7.,2.3,.35),hk)*hk*(.85+.15*sin(uTime*1.7+b.r*20.));sand*=1.-.7*max(pool,riv);}}
    diffuseColor.rgb=mix(vec3(.70,.33,.09),sand,uNoise);
    if(uNoise<.5)n=normalize(vWN);
    normal=normalize((viewMatrix*vec4(n,0.)).xyz);
    roughnessFactor=mix(mix(.97,.62,uWet),.22,wet*uNoise);diffuseColor.rgb*=1.-uWet*vec3(.34,.38,.42);
    // حبيبات بتلمع
    float gl=smoothstep(.80,.93,texture2D(tN,P*2.1).b*.7+texture2D(tN,P*.83+.5).b*.4)*exp(-dist*.11)*uNoise;`,
    l:`reflectedLight.indirectDiffuse*=ao*mix(1.,.55+.45*vX.y,uBake*.5);reflectedLight.directDiffuse*=mix(1.,ao,.35);reflectedLight.directSpecular*=.5;
      totalEmissiveRadiance+=lava;
      totalEmissiveRadiance+=gl*gSun*(1.-uNightT*.8)*uSunC*.19*vec3(2.2,1.9,1.6)*pow(max(0.,dot(reflect(-uSun,n),V_)*.5+.5),5.);
      totalEmissiveRadiance+=diffuseColor.rgb*uSunC*.19*pow(1.-max(0.,dot(n,V_)),4.)*.30*max(0.,dot(-V_,uSun)*.5+.5)*gSun*uNoise;
      {vec3 dc=vec3(1.),em=vec3(0.);sunken(vW,n,dc,em);reflectedLight.directDiffuse*=dc;reflectedLight.indirectDiffuse*=dc;totalEmissiveRadiance+=em*diffuseColor.rgb*.32;}`,e:`{float L_=distance(vW,cameraPosition),g_=abs(V_.y)+.0045*sin(vW.x*.055+uTime*1.1)*sin(vW.z*.041-uTime*.7);float k_=uHeat*smoothstep(95.,230.,L_)*smoothstep(.030,.012,g_)*smoothstep(.955,.992,normalize(vWN).y);outgoingLight=mix(outgoingLight,uH0*(1.02+.10*sin(vW.x*.11+vW.z*.09+uTime*2.)),k_*.88);}`};
  const SM=()=>new THREE.MeshStandardMaterial({color:0xffffff,roughness:.96,metalness:0,envMapIntensity:.9}),cutN={value:new THREE.Vector3(0,0,-1)},mat=patch(SM(),{...SO,u:{uCutN:cutN},fp:SO.fp+'uniform vec3 uCutN;\n',f:'if(uMir<.5&&max(abs(vW.x-uCutN.x),abs(vW.z-uCutN.y))<uCutN.z-.004)discard;\n'+SO.f}),cut={value:new THREE.Vector3()};heightTex();const near=buildNear(scene,SM,SO,cutN);
  const matF=patch(SM(),{...SO,key:'sandF',u:{uCut:cut},fp:SO.fp+'uniform vec3 uCut;\n',f:'if(max(abs(vW.x-uCut.x),abs(vW.z-uCut.y))<uCut.z)discard;\n'+SO.f});
  const chunks=[];const CN=(N-1)/K;
  const FI=(()=>{const o=[],n=8,W=9;for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=j*W+i,b=a+1,c=a+W,d=c+1;o.push(a,c,b,b,c,d)}for(let e=0;e<4;e++)for(let i=0;i<n;i++){const p=q=>e===0?q:e===1?n*W+q:e===2?q*W:q*W+n,a=p(i),b=p(i+1),c=W*W+e*W+i,d=c+1;(e===0||e===3)?o.push(a,b,c,b,d,c):o.push(a,c,b,b,c,d)}return new THREE.BufferAttribute(new Uint16Array(o),1)})();
  const make=(ci,cj,st)=>{const n=K/st,W=n+1,nv=W*W+4*W,pos=new Float32Array(nv*3),nor=new Int8Array(nv*3),aux=new Uint8Array(nv*4);let mn=1e9,mx=-1e9;
    const put=(k,i,j,dy)=>{const q=j*N+i,h=H[q],X=i*S-HALF,Z=j*S-HALF;mn=Math.min(mn,h);mx=Math.max(mx,h);pos[k*3]=X;pos[k*3+1]=h-dy;pos[k*3+2]=Z;const s1=st>1?2:1;const a=H[j*N+Math.max(0,i-s1)]-H[j*N+Math.min(N-1,i+s1)],b=H[Math.max(0,j-s1)*N+i]-H[Math.min(N-1,j+s1)*N+i],l=1/Math.hypot(a,2*S*s1,b);nor[k*3]=a*l*127;nor[k*3+1]=2*S*s1*l*127;nor[k*3+2]=b*l*127;
      aux[k*4]=Math.min(255,D[q]*16);aux[k*4+1]=sh2(shT,X,Z)*255;aux[k*4+2]=sh2(shA,X,Z)*255;aux[k*4+3]=AOt[q]};
    for(let j=0;j<W;j++)for(let i=0;i<W;i++)put(j*W+i,ci*K+i*st,cj*K+j*st,0);for(let e=0;e<4;e++)for(let q=0;q<W;q++)put(W*W+e*W+q,ci*K+(e<2?q*st:e===2?0:K),cj*K+(e===0?0:e===1?K:q*st),st>1?8:4);
    const at={position:new THREE.BufferAttribute(pos,3),normal:new THREE.BufferAttribute(nor,3,true),aux:new THREE.BufferAttribute(aux,4,true)},bs=new THREE.Sphere(V3((ci+.5)*K*S-HALF,(mn+mx)/2,(cj+.5)*K*S-HALF),Math.hypot(K*S*.72,(mx-mn)/2+8));
    return(st>1?[FI]:[IX[0],IX[1]]).map(x=>{const g=new THREE.BufferGeometry();for(const k in at)g.setAttribute(k,at[k]);g.setIndex(x);g.boundingSphere=bs;return g})};
  for(let cj=0;cj<CN;cj++)for(let ci=0;ci<CN;ci++){const m=new THREE.Mesh(new THREE.BufferGeometry(),mat);m.receiveShadow=true;m.renderOrder=2;m.matrixAutoUpdate=false;scene.add(m);chunks.push({m,ci,cj,cx:(ci+.5)*K*S-HALF,cz:(cj+.5)*K*S-HALF,far:null,nr:null})}
  /* البعيد كله قطعة واحدة خفيفة، والقريب بس هو اللي بيتقسم */
  const far=new THREE.Mesh(new THREE.BufferGeometry(),matF);far.frustumCulled=false;far.renderOrder=3;scene.add(far);
  const mkFar=()=>{const st=mobile?8:6,W=Math.floor((N-1)/st)+1,P=new Float32Array(W*W*3),Nn=new Int8Array(W*W*3),A=new Uint8Array(W*W*4),I=[];for(let j=0;j<W;j++)for(let i=0;i<W;i++){const x=i*st,z=j*st,q=z*N+x,k=j*W+i,X=x*S-HALF,Z=z*S-HALF;P.set([X,H[q],Z],k*3);const e=3,a=H[z*N+Math.max(0,x-e)]-H[z*N+Math.min(N-1,x+e)],b=H[Math.max(0,z-e)*N+x]-H[Math.min(N-1,z+e)*N+x],l=1/Math.hypot(a,2*S*e,b);Nn.set([a*l*127,2*S*e*l*127,b*l*127],k*3);A.set([Math.min(255,D[q]*16),sh2(shT,X,Z)*255,sh2(shA,X,Z)*255,AOt[q]],k*4);if(i<W-1&&j<W-1)I.push(k,k+W,k+1,k+1,k+W,k+W+1)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(Nn,3,true));g.setAttribute('aux',new THREE.BufferAttribute(A,4,true));g.setIndex(I);return g};
  const R0=mobile?72:112,R1=mobile?170:260,VN=mobile?4:6;
  return{mat,near,rebake(){auxTex();far.geometry.dispose();far.geometry=mkFar();for(const c of chunks){if(c.far){c.far.dispose();c.far=null}if(c.nr){c.nr.forEach(g=>g.dispose());c.nr=null}c.m.visible=false}},
    lod(p,all){near.at(p);rockLod(p);palmLod(p);let bud=all?999:3;const ci=clamp(Math.floor((p.x+HALF)/(K*S)),0,CN-1),cj=clamp(Math.floor((p.z+HALF)/(K*S)),0,CN-1);cut.value.set((ci+.5)*K*S-HALF,(cj+.5)*K*S-HALF,(VN+.5)*K*S-.5);for(const c of chunks){const v=Math.abs(c.ci-ci)<=VN&&Math.abs(c.cj-cj)<=VN;c.m.visible=v;if(!v){if(c.nr&&Math.max(Math.abs(c.ci-ci),Math.abs(c.cj-cj))>VN+2){c.nr.forEach(g=>g.dispose());c.nr=null}continue}if(!c.far)c.far=make(c.ci,c.cj,4)[0];const d=Math.max(Math.abs(c.cx-p.x),Math.abs(c.cz-p.z));if(d<R1&&!c.nr&&(d<60||bud-->0))c.nr=make(c.ci,c.cj,1);c.m.geometry=c.nr&&d<R1?c.nr[d<R0?0:1]:c.far}}}}


/* ---------- الأرض القريبة: شبكة كثيفة بتبرز التموجات والحفر والزلط بجد، وحصى وشجيرات ناشفة ---------- */
const HG=`uniform highp sampler2D tH,tAx;
float hC(vec2 p){vec2 q=clamp((p+HALF_)/2.,0.,NN-1.001),i=floor(q),f=q-i;ivec2 c=ivec2(i);float b=texelFetch(tH,c+ivec2(1,0),0).r,d=texelFetch(tH,c+ivec2(0,1),0).r;return f.x+f.y<1.?mix(texelFetch(tH,c,0).r,b,f.x)+(d-texelFetch(tH,c,0).r)*f.y:texelFetch(tH,c+1,0).r+(1.-f.x)*(d-texelFetch(tH,c+1,0).r)+(1.-f.y)*(b-texelFetch(tH,c+1,0).r);}
vec4 aC(vec2 p){vec2 q=clamp((p+HALF_)/2.,0.,NN-1.001),i=floor(q),f=q-i;ivec2 c=ivec2(i);return mix(mix(texelFetch(tAx,c,0),texelFetch(tAx,c+ivec2(1,0),0),f.x),mix(texelFetch(tAx,c+ivec2(0,1),0),texelFetch(tAx,c+1,0),f.x),f.y);}
vec3 nC(vec2 p){return normalize(vec3(hC(p-vec2(2.,0.))-hC(p+vec2(2.,0.)),4.,hC(p-vec2(0.,2.))-hC(p+vec2(0.,2.))));}
vec2 h2(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
`.replaceAll('HALF_',HALF+'.').replaceAll('NN',N+'.');
const hU={tH:{value:null},tAx:{value:null}};
function heightTex(){const t=new THREE.DataTexture(H,N,N,THREE.RedFormat,THREE.FloatType);t.needsUpdate=true;hU.tH.value=t;hU.ax=new Uint8Array(N*N*4);const a=hU.tAx.value=new THREE.DataTexture(hU.ax,N,N,THREE.RGBAFormat);a.needsUpdate=true}
function auxTex(){const A=hU.ax;for(let j=0,q=0;j<N;j++)for(let i=0;i<N;i++,q++){const X=i*S-HALF,Z=j*S-HALF,k=q*4;A[k]=Math.min(255,D[q]*16);A[k+1]=sh2(shT,X,Z)*255;A[k+2]=sh2(shA,X,Z)*255;A[k+3]=AOt[q]}hU.tAx.value.needsUpdate=true}
export const relief={on:1};
function buildNear(scene,SM,SO,cutN){
  const n=mobile?120:210,e=mobile?.25:.2,w=n*e,P=new Float32Array((n+1)*(n+1)*3),I=new Uint32Array(n*n*6);for(let j=0,k=0;j<=n;j++)for(let i=0;i<=n;i++){P[k++]=i*e-w/2;P[k++]=0;P[k++]=j*e-w/2}
  for(let j=0,k=0;j<n;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+1,c=a+n+1;I[k++]=a;I[k++]=c;I[k++]=b;I[k++]=b;I[k++]=c;I[k++]=c+1}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(P.length).map((_,i)=>i%3===1?1:0),3));g.setIndex(new THREE.BufferAttribute(I,1));
  const o={value:new THREE.Vector2()},m=patch(SM(),{...SO,key:'sandN',u:{...hU,uO:o},vp:HG+'varying vec4 vX;uniform vec2 uO;uniform sampler2D tRip,tGrn;uniform highp sampler2D tDig;uniform vec3 uDig;\n',vn:'objectNormal=nC(position.xz+uO);',
    v:`{vec2 P=position.xz+uO;vX=aC(P);float Y=hC(P);vec4 a=textureLod(tN,P/97.,0.),b=textureLod(tN,P/19.+.3,0.),c=textureLod(tN,P/3.7,0.);float rd=vX.x*16.,road=1.-smoothstep(5.6,8.2,rd+(b.r-.5)*3.5),slope=1.-objectNormal.y;
      vec2 wd=normalize(vec2(.82,.57)),wc=vec2(-wd.y,wd.x);float al=dot(P,wd),ac=dot(P,wc);float am=(1.-road*.95)*(1.-smoothstep(.12,.34,slope))*smoothstep(.12,.5,Y)*(.35+.9*smoothstep(.25,.7,b.g*.6+a.r*.4));
      vec2 U1=vec2(ac+(b.r-.5)*1.3,al+(b.g-.5)*1.1)/2.6;float sw=smoothstep(.40,.60,b.b*.5+a.g*.5);float r=mix(textureLod(tRip,U1,1.).b,textureLod(tRip,U1*.83+.37,1.).b,sw);
      vec2 E=abs(position.xz)/${(w/2).toFixed(2)};float ed=1.-smoothstep(.72,.97,max(E.x,E.y));
      float d=(r-.45)*.15*am+(c.b-.5)*.07*(1.-road*.4)+(textureLod(tGrn,P/2.9,1.).b-.5)*.07*max(road*.8,.25);
      vec2 q=(P-uDig.xy)/uDig.z+.5;float mm=max(abs(q.x-.5),abs(q.y-.5));if(mm<.49){vec2 k=textureLod(tDig,q,0.).rg;d=mix(d,d*.3,clamp(k.g,0.,1.))+k.r*mix(.17,.07,road)*smoothstep(.49,.40,mm)*smoothstep(-.02,.15,Y);}
      transformed=vec3(P.x,Y+d*ed*uNoise,P.y);}`});
  const M_=new THREE.Mesh(g,m);M_.frustumCulled=false;M_.renderOrder=1;M_.receiveShadow=true;scene.add(M_);
  /* الحصى والشجيرات: شبكة بتلف حوالين الكاميرا والكارت هو اللي بيوزعها */
  const scat=(geo,cell,cnt,mat_,o_)=>{const G=new THREE.InstancedBufferGeometry();for(const k in geo.attributes)G.setAttribute(k,geo.attributes[k]);if(geo.index)G.setIndex(geo.index);const A=new Float32Array(cnt*cnt*2);for(let i=0;i<cnt*cnt;i++){A[i*2]=i%cnt;A[i*2+1]=(i/cnt)|0}G.setAttribute('gi',new THREE.InstancedBufferAttribute(A,2));G.instanceCount=cnt*cnt;const u={...hU,uO:o},vp=HG+'attribute vec2 gi;uniform vec2 uO;varying vec3 vK;varying vec4 vX;\n',
      pl=`vec2 cO=floor(uO/${cell.toFixed(2)})-${(cnt/2|0)}.,cI=cO+mod(gi-cO,${cnt}.);vec2 hh=h2(cI),h3=h2(cI+57.3);vec2 P=(cI+.15+hh*.7)*${cell.toFixed(2)};float an=h3.x*6.283;mat2 rt=mat2(cos(an),sin(an),-sin(an),cos(an));vec4 ax=aC(P);float Y=hC(P),rd=ax.x*16.;float gx=hC(P+vec2(2.,0.))-Y,gz=hC(P+vec2(0.,2.))-Y;vec3 gn=vec3(0.,1./sqrt(1.+(gx*gx+gz*gz)*.25),0.);float dC=max(abs(P.x-uO.x),abs(P.y-uO.y))/${(cell*cnt/2).toFixed(2)};vec4 nA=textureLod(tN,P/41.,0.);float sc=1.-smoothstep(.78,.97,dC);sc*=step(.2,Y)*step(gn.y>.0?1.-gn.y:1.,.22);`;
    const vb=pl+o_.s+`transformed=position*o3;transformed.xz=rt*transformed.xz;`+(o_.w||'')+`transformed+=vec3(P.x,Y+${o_.y},P.y);vK=vec3(hh.y,h3.y,nA.r);vX=ax;`;
    patch(mat_,{key:o_.k,u,vp,vn:'{'+pl.split('vec4 ax')[0]+'objectNormal.xz=rt*objectNormal.xz;}',v:`{${vb}}`,fp:'varying vec3 vK;varying vec4 vX;\n',f:`{float fr=smoothstep(uShC.z*.72,uShC.z*.96,max(abs(vW.x-uShC.x),abs(vW.z-uShC.y)));gSun=mix(1.,mix(vX.y,vX.z,fr),uBake);}`+o_.f,l:o_.l,e:o_.e});
    const q=new THREE.Mesh(G,mat_);q.frustumCulled=false;q.receiveShadow=true;if(o_.cast){q.castShadow=true;const dm=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,side:THREE.DoubleSide});dm.onBeforeCompile=s=>{Object.assign(s.uniforms,U,u);s.vertexShader='uniform float uTime,uWind;uniform sampler2D tN;\n'+vp+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>\n{${vb}}`)};q.customDepthMaterial=dm;const full=G.instanceCount;q.onBeforeShadow=(r,o,c,sc)=>{G.instanceCount=sc.right<(mobile?20:40)?full:0};q.onAfterShadow=()=>{G.instanceCount=full}}scene.add(q);return q};
  const pb=(()=>{const a=new THREE.IcosahedronGeometry(1,1),p=a.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=.82+.36*Math.sin(x*2.7+y*1.3)*Math.sin(z*3.1+x)+.12*Math.sin(y*5+z*4);p.setXYZ(i,x*k*1.15,y*k*.62,z*k*.9)}{const n=a.attributes.normal;for(let i=0;i<p.count;i++){const l=Math.hypot(p.getX(i)/1.32,p.getY(i)/.38,p.getZ(i)/.81);n.setXYZ(i,p.getX(i)/1.32/l,p.getY(i)/.38/l,p.getZ(i)/.81/l)}}return a})();
  const A1=scat(pb,mobile?.95:.72,mobile?24:48,new THREE.MeshStandardMaterial({color:0xffffff,roughness:.9}),{k:'pebN',s:`float rs=1.-smoothstep(4.6,7.4,rd),cl=smoothstep(.50,.66,nA.g*.6+nA.r*.4);float dn=mix(.16+.62*cl,.30,rs);sc*=step(h3.y,dn);float z=(.022+.13*pow(hh.x,5.)*(1.-rs*.85)+.035*hh.y)*sc;vec3 o3=vec3(z);`,y:'z*.18',
    f:`{vec3 t=texture2D(tN,vW.xz*3.1+vW.y*2.).rgb;vec3 c=mix(vec3(.40,.29,.19),vec3(.20,.155,.125),step(.55,vK.x));c=mix(c,vec3(.62,.54,.43),step(.86,vK.x));c=mix(c,vec3(.33,.16,.095),step(vK.x,.12));c*=1.35;float bk=exp(-dot((vW.xz-vec2(-740.,-570.))/vec2(300.,330.),(vW.xz-vec2(-740.,-570.))/vec2(300.,330.)));c=mix(c,vec3(.07,.065,.065),smoothstep(.15,.5,bk));diffuseColor.rgb=c*(.62+.75*t.g);normal=normalize(normal+(t-.5)*.7);}`});
  /* شجيرة صحراوي: أغصان ناشفة رفيعة وورق صغير */
  const sh=(()=>{const p=[],nn=[],c=[];const tri=(a,b,d,n,q)=>{p.push(...a,...b,...d);for(let i=0;i<3;i++){nn.push(...n);c.push(...q)}};const br=(x,y,z,az,el,L,w,dp)=>{let a=[x,y,z];for(let s=0;s<3;s++){const l=L/3,b=[a[0]+Math.cos(az)*Math.cos(el)*l,a[1]+Math.sin(el)*l,a[2]+Math.sin(az)*Math.cos(el)*l],sx=-Math.sin(az)*w*(1-s*.28),sz=Math.cos(az)*w*(1-s*.28),n=[Math.cos(az)*.4,.8,Math.sin(az)*.4],q=[.30,.225,.15];tri([a[0]-sx,a[1],a[2]-sz],[a[0]+sx,a[1],a[2]+sz],b,n,q);
      const lv=dp?3:1;for(let k=0;k<lv;k++){const u=R(),g=a.map((v,i)=>v+(b[i]-v)*u),t=R()*6.28,r=.028+R()*.035,e=R()*1.2,q2=R()<.55?[.30,.29,.17]:[.42,.35,.20];tri(g,[g[0]+Math.cos(t)*r*2.1,g[1]+Math.sin(e)*r*2,g[2]+Math.sin(t)*r*2.1],[g[0]+Math.cos(t+.7)*r*1.6,g[1]+Math.sin(e)*r*1.1,g[2]+Math.sin(t+.7)*r*1.6],n,q2)}
      if(dp<2&&(s||dp===0))br(b[0],b[1],b[2],az+(R()-.5)*2.2,Math.min(1.45,el+(R()-.35)*.8),L*(.45+R()*.2),w*.62,dp+1);a=b;az+=(R()-.5)*.6;el=Math.max(.15,Math.min(1.5,el+(R()-.45)*.45))}};
    const B=mobile?4:6;for(let i=0;i<B;i++)br((R()-.5)*.08,-.05,(R()-.5)*.08,i/B*6.28+R()*.5,.5+R()*.8,.55+R()*.35,.013,0);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nn,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));return g})();
  const gr=(()=>{const p=[],nn=[],c=[];const B=mobile?20:34;for(let i=0;i<B;i++){const a=R()*6.28,l=.35+R()*.45,o_=R()*.09,le=.12+R()*.42,w=.007+R()*.005,x=Math.cos(a),z=Math.sin(a);let q=[x*o_,-.03,z*o_];const k=.75+R()*.5;for(let s=0;s<3;s++){const u=(s+1)/3,b=[x*(o_+le*u*u),l*(u-.18*u*u),z*(o_+le*u*u)],w0=w*(1-s/3),w1=w*(1-u);const V=[[q[0]-z*w0,q[1],q[2]+x*w0],[q[0]+z*w0,q[1],q[2]-x*w0],[b[0]-z*w1,b[1],b[2]+x*w1],[b[0]+z*w1,b[1],b[2]-x*w1]];for(const t of s<2?[[0,1,2],[1,3,2]]:[[0,1,2]])for(const v of t){p.push(...V[v]);nn.push(x*.35,.9,z*.35);const g=k*(.55+.45*((v>1?s+1:s)/3));c.push(.56*g,.43*g,.24*g)}q=b}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nn,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));return g})();
  const SW='{float k=position.y*position.y;float ph=P.x*.7+P.y*1.1;transformed.x+=(sin(uTime*2.3+ph)*.5+sin(uTime*5.1+ph*2.+position.x*6.)*.25+.35)*k*.16*(1.+uWind);}',bio=`float bi=1.-smoothstep(.15,.45,exp(-dot((P-vec2(-740.,-570.))/vec2(300.),(P-vec2(-740.,-570.))/vec2(300.))));float lk=length((P-vec2(205.,-10.))/vec2(98.,112.));`,tr='{float bk=pow(max(0.,dot(-V_,uSun)),2.);outgoingLight+=diffuseColor.rgb*uSunC*.19*bk*.8*gSun*uSSS;}',F_='if(!gl_FrontFacing)normal=-normal;diffuseColor.rgb*=.75+.5*vK.y;';
  const SG=()=>new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85,side:THREE.DoubleSide});
  const A2=scat(sh,mobile?6.5:5.2,mobile?12:18,SG(),{k:'shr',cast:1,s:bio+`sc*=step(8.6,rd)*step(h3.y,(.07+.55*smoothstep(.52,.68,nA.g))*bi);float z=(.55+1.05*hh.x*hh.x)*sc;vec3 o3=vec3(z,z*(.75+.5*hh.y),z);`,y:'0.',w:SW,f:F_,e:tr}),
    A3=scat(gr,mobile?2.6:1.9,mobile?15:28,SG(),{k:'grs',cast:!mobile,s:bio+`float nl=smoothstep(1.55,1.12,lk)*step(1.,lk);sc*=step(8.2,rd)*step(h3.y,(.03+.5*smoothstep(.56,.70,nA.b)+nl*.75)*bi);float z=(.45+.6*hh.x+nl*.5)*sc;vec3 o3=vec3(z);`,y:'0.',w:SW,f:F_+'float gk=smoothstep(1.6,1.12,length((vW.xz-vec2(205.,-10.))/vec2(98.,112.)));diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.62,.86,.62),gk*.8);',e:tr});
  const all=[M_,A1,A2,A3];
  return{hide:all,at(p){const X=Math.round(p.x/e)*e,Z=Math.round(p.z/e)*e;o.value.set(X,Z);const v=relief.on;all.forEach(m=>m.visible=!!v);cutN.value.set(X,Z,v?w/2:-1)}}}

/* ---------- الصخور ---------- */
function placeRocks(){const L=[];
  const add=(k,x,z,s,o={})=>{const sy=o.sy??s;let h=hAt(x,z);if(s>1.5)for(let q=0;q<10;q++){const a=q*.628,w=s*({mushroom:.5,mesa:1.05}[k]||.8);h=Math.min(h,hAt(x+Math.cos(a)*w,z+Math.sin(a)*w)+(k==='mesa'?0:.25*s))}const e={k,x,z,s,sy,y:h-(o.sink??.12)*sy,ry:rnd(0,6.28),r:s*({boulder:1.02,cracked:1.02,mushroom:.62,mesa:1.12}[k]),h:sy*({boulder:.75,cracked:.75,mushroom:1.9,mesa:1.8}[k]),c:o.c||[1,1,1],b:!!o.b,tilt:o.tilt??.12};L.push(e);return e};
  const free=(x,z,r)=>Math.max(Math.abs(x),Math.abs(z))<1060&&dAt(x,z)>r&&(!railD||railD[cell(x,z)]>Math.min(18,r))&&zW.giza(x,z)<.5&&zW.temple(x,z)<.45&&zW.shali(x,z)<.35&&!L.some(o=>Math.hypot(o.x-x,o.z-z)<o.r+r*.55);
  const chalk=()=>{const v=rnd(.92,1.12);return[1.62*v,1.68*v,1.78*v]},red=()=>{const v=rnd(.82,1.1);return[.92*v,.70*v,.55*v]},tan=()=>{const v=rnd(.85,1.1);return[v,.90*v,.80*v]};
  // وادي العاصفة: جدران
  for(let i=Math.round(M*.336);i<M*.593;i+=9){const t=trk[i];for(const sd of[-1,1]){const w=zW.canyon(t.x,t.z);if(w<.28||R()<.12)continue;const o=rnd(24,40)*sd,x=t.x+t.tz*o+rnd(-6,6),z=t.z-t.tx*o+rnd(-6,6),s=rnd(8,15);if(dAt(x,z)>s*1.15+8)add('mesa',x,z,s,{sy:s*rnd(1.25,2.1),c:red(),sink:.06,tilt:.04})}}
  // الصحرا البيضا: عيش الغراب
  for(let n=0,c=0;n<900&&c<46;n++){const x=rnd(-330,150),z=rnd(300,500);if(zW.white(x,z)<.35)continue;const s=rnd(2.2,6.8);if(free(x,z,s*1.0+8.5)){add(R()<.72?'mushroom':'boulder',x,z,s,{c:chalk(),sy:s*rnd(.8,1.15)});c++}}
  // البحيرة: صخور غرقانة وصخور طالعة
  for(let n=0,c=0;n<800&&c<58;n++){const x=rnd(110,300),z=rnd(-120,100),e=lakeE(x,z);if(e>.97)continue;const s=rnd(.7,2.6);if(free(x,z,s+7.5)){const h=hAt(x,z);add('boulder',x,z,s*(h<-3?1.4:1),{c:tan(),sink:.25});c++}}
  // متناثر
  const blk=()=>{const v=rnd(.8,1.15);return[.20*v,.185*v,.19*v]},ros=()=>{const v=rnd(.9,1.15);return[1.7*v,1.45*v,1.5*v]};
  for(let n=0,c=0;n<900&&c<70;n++){const x=rnd(-1040,-440),z=rnd(-900,-240);if(zW.black(x,z)<.3)continue;const s=Math.pow(R(),2)*6+.8;if(free(x,z,s+9)&&!CONES.some(q=>Math.hypot(q[0]-x,q[1]-z)<q[2]*.8)){add(R()<.7?'boulder':'mesa',x,z,s,{c:blk(),sy:s*rnd(.7,1.4)});c++}}
  for(let n=0,c=0;n<500&&c<26;n++){const x=rnd(-990,-700),z=rnd(0,230);if(zW.crystal(x,z)<.3)continue;const s=rnd(3,10);if(free(x,z,s*1.1+13)){add(R()<.5?'mesa':'boulder',x,z,s,{c:ros(),sy:s*rnd(.7,1.3)});c++}}
  for(let n=0,c=0;n<2600&&c<(mobile?130:210);n++){const x=rnd(-1040,1040),z=rnd(-1040,1040);if(lakeE(x,z)<1.15||zW.camp(x,z)>.4)continue;const s=Math.pow(R(),2.4)*7+.7;if(free(x,z,s+8.5)){const w=zW.white(x,z)>.3,cn=zW.canyon(x,z)>.25;add(R()<.75?'boulder':'mesa',x,z,s,{c:w?chalk():cn?red():zW.black(x,z)>.3?blk():tan(),sy:s*rnd(.7,1.2)});c++}}
  // حصى على جنب الطريق
  for(let n=0;n<420;n++){const TT=TRACKS[n%3],t=TT.trk[(R()*TT.M)|0],o=(R()<.5?-1:1)*rnd(8.2,15),x=t.x+t.tz*o,z=t.z-t.tx*o;const w=zW.white(x,z)>.3,cn=zW.canyon(x,z)>.25;if(dAt(x,z)>7.8)add('boulder',x,z,rnd(.16,.55),{c:w?chalk():cn?red():zW.black(x,z)>.3?blk():zW.crystal(x,z)>.4?ros():tan()})}
  // صخر مشقق بيتكسر
  for(const[k,f,o]of[[0,.789,3.2],[0,.794,-3.4],[0,.821,-1],[0,.846,4],[0,.873,-3.6],[0,.877,.4],[0,.901,3.4],[0,.464,-4],[0,.504,4.1],[0,.629,-4.4],[1,.36,3.6],[1,.365,-3.4],[1,.62,.5],[1,.74,-4],[1,.92,3.6],[2,.05,3],[2,.09,-3.6],[2,.52,3.8],[2,.56,-3.2],[2,.60,.6],[2,.74,4],[2,.93,-2]]){const TT=TRACKS[k],t=TT.trk[Math.round(f*TT.M)%TT.M];breakers.push(add('cracked',t.x+t.tz*o,t.z-t.tx*o,rnd(.95,1.3),{c:zW.white(t.x,t.z)>.25?chalk():zW.black(t.x,t.z)>.4?blk():tan(),b:1,sink:-.35}))}
  return L}
const rockIm=[];function rockLod(p){for(const[im,g,l]of rockIm){const b=im.boundingSphere,d=Math.max(0,b.center.distanceTo(p)-b.radius);im.geometry=d>(mobile?90:190)?l[1]:d>25||mobile?l[0]:g}}
async function buildRocks(scene,L,lt){const mats=[],out={};
  for(const k of['boulder','cracked','mushroom','mesa']){const[nm,ao]=await Promise.all([lt(k+'_n'),lt(k+'_ao')]);const geo=decodeRock(rocksSrc[k]);
    const m=patch(new THREE.MeshStandardMaterial({color:0xc2a283,roughness:.93,normalMap:nm,aoMap:ao,normalScale:new THREE.Vector2(1.25,1.25)}),{key:'rock',fp:CLIFF,
      f:`{float fr=smoothstep(uShC.z*.72,uShC.z*.96,max(abs(vW.x-uShC.x),abs(vW.z-uShC.y)));
       vec3 nw=inverseTransformDirection(normal,viewMatrix);vec3 t=tri3(vW*.11,nw),t2=tri3(vW*.9,nw);diffuseColor.rgb*=.80+.35*t.r;{vec3 dX=dFdx(vW),dY=dFdy(vW),ca,cna,cb=vec3(.16),cnb=vec3(0.);float ch,ch2;cliff(vW,nw,5.2,dX,dY,ca,cna,ch);if(distance(vW,cameraPosition)<${mobile?'26.':'90.'})cliff(vW+11.,nw,1.45,dX,dY,cb,cnb,ch2);float up=smoothstep(.72,.92,nw.y);vec3 gc=texture2D(tCli,vW.xz/3.).rgb;ca=mix(ca,gc,up);float nr=exp(-distance(vW,cameraPosition)*.02);diffuseColor.rgb*=ca*(cb*.9+.10)*9.6*(.75+.4*ch);nw=normalize(nw+(cna*.75+cnb*.6*nr)*(1.-up)*uNoise);normal=normalize((viewMatrix*vec4(nw,0.)).xyz);}
       float st=texture2D(tN,vec2(vW.y*.07+t.g*.35,.4)).b;diffuseColor.rgb*=mix(vec3(.80,.74,.70),vec3(1.12,1.1,1.06),smoothstep(.3,.7,st));
       float sn=smoothstep(.62,.86,nw.y+(t2.r-.5)*.5)*uNoise;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.58,.43,.28)*(.8+.4*t2.g),sn*.62*(1.-step(1.2,vColor.r)*.8)*(1.-step(vColor.r,.3)*.8));
       diffuseColor.rgb*=1.-.4*smoothstep(.45,.0,vW.y)*step(abs(vW.x-205.),150.)*step(abs(vW.z+10.),160.);}`,
      l:`#ifdef USE_AOMAP
       reflectedLight.directDiffuse*=mix(1.,ambientOcclusion*ambientOcclusion,.75);reflectedLight.indirectDiffuse*=mix(1.,ambientOcclusion,.6);
       #endif
       {vec3 nw=inverseTransformDirection(normal,viewMatrix),dc=vec3(1.),em=vec3(0.);sunken(vW,nw,dc,em);reflectedLight.directDiffuse*=dc;reflectedLight.indirectDiffuse*=dc;totalEmissiveRadiance+=em*diffuseColor.rgb*.32;}`});
    mats.push(m);const cells={};L.filter(o=>o.k===k).forEach(o=>{const c=o.b?'b':Math.floor((o.x+1280)/160)+'_'+Math.floor((o.z+1280)/160);(cells[c]=cells[c]||[]).push(o)});
    for(const c in cells){const A=cells[c],im=new THREE.InstancedMesh(geo,m,A.length),o3=new THREE.Object3D(),col=new THREE.Color();A.forEach((o,i)=>{o3.position.set(o.x,o.y,o.z);o3.rotation.set(rnd(-o.tilt,o.tilt),o.ry,rnd(-o.tilt,o.tilt));o3.scale.set(o.s,o.sy,o.s);o3.updateMatrix();im.setMatrixAt(i,o3.matrix);im.setColorAt(i,col.setRGB(...o.c));o.im=im;o.i=i;o.m=o3.matrix.clone();if(o.s>.6)rockCols.push(o)});im.castShadow=im.receiveShadow=true;im.computeBoundingSphere();scene.add(im);if(c!=='b')rockIm.push([im,geo,geo.lod])}
    if(k==='cracked'){const d=new THREE.InstancedMesh(geo,m,64);d.count=64;d.castShadow=d.receiveShadow=true;d.frustumCulled=false;const z=new THREE.Matrix4().makeScale(0,0,0);for(let i=0;i<64;i++){d.setMatrixAt(i,z);d.setColorAt(i,new THREE.Color(1,1,1))}scene.add(d);out.debris=d}}
  out.normal=v=>mats.forEach(m=>m.normalScale.set(v*1.25,v*1.25));out.ao=v=>mats.forEach(m=>m.aoMapIntensity=v);return out}

/* ---------- البحيرة ---------- */
function buildWater(scene){const P=[],D_=[],I=[],n=118,s=2;const x0=205-n,z0=-10-n;
  for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const x=x0+i*s,z=z0+j*s;P.push(x,0,z);D_.push(-hAt(x,z))}
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+1,c=a+n+1,d=c+1;if(Math.max(D_[a],D_[b],D_[c],D_[d])>-.05&&lakeE(x0+i*s,z0+j*s)<1.4)I.push(a,c,b,b,c,d)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('dep',new THREE.Float32BufferAttribute(D_,1));g.setIndex(I);g.computeBoundingSphere();
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{...U,tR:{value:null},mR:{value:new THREE.Matrix4()},uRefl:{value:1},tWk:{value:null},uWk:{value:new THREE.Vector3(1e6,0,56)}},
    vertexShader:'attribute float dep;uniform mat4 mR;varying float vD;varying vec3 vW;varying vec4 vR;void main(){vD=dep;vW=position;vR=mR*vec4(position,1.);gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
    fragmentShader:`uniform float uTime,uRefl,uNight;uniform vec3 uSun,uSunC;uniform sampler2D tR,tNN,tN;varying float vD;varying vec3 vW;varying vec4 vR;${SKY}
    uniform sampler2D tWk;uniform vec3 uWk;
    void main(){if(vD<-.03)discard;vec3 V=cameraPosition-vW;float L=length(V);V/=L;vec2 p=vW.xz;
      float lo=1./(1.+L*.010);vec2 g0=texture2D(tN,p/61.).rg-.5;vec2 a=(texture2D(tNN,p*.031+g0*.10+uTime*vec2(.008,.011)).rg-.5)*1.5+(texture2D(tNN,p*.093-uTime*vec2(.018,-.010)).rg-.5)*1.1+(texture2D(tNN,p*.31+uTime*vec2(-.025,.040)).rg-.5)*.8*lo+(texture2D(tNN,p*1.13+uTime*vec2(.07,.05)).rg-.5)*.22*lo*lo;
      float gust=smoothstep(.35,.62,texture2D(tN,p/43.+uTime*.006).r),calm=smoothstep(0.,1.2,vD)*.7+.3;vec2 b=a*(.05+.11*gust)*calm*mix(.45,1.,lo);float fo=0.;
      vec2 q=(p-uWk.xy)/uWk.z+.5;float m=max(abs(q.x-.5),abs(q.y-.5));if(m<.49){float e=1./256.,k=smoothstep(.49,.42,m);vec4 w=texture2D(tWk,q);b-=clamp(vec2(texture2D(tWk,q+vec2(e,0.)).r-texture2D(tWk,q-vec2(e,0.)).r,texture2D(tWk,q+vec2(0.,e)).r-texture2D(tWk,q-vec2(0.,e)).r)*1.3,-.22,.22)*k;float fn=texture2D(tN,p*.31-uTime*.02).b*.6+texture2D(tN,p*1.3+uTime*.03).b*.5;fo=smoothstep(.42,.95,w.b*1.15*k*(.45+fn));}
      vec3 n=normalize(vec3(b.x,1.,b.y));float nv=max(dot(n,V),.02);float F=.02+.98*pow(1.-nv,5.);
      vec2 uv=vR.xy/vR.w+b*vec2(.45,.75);vec3 rf=texture2D(tR,clamp(uv,.002,.998)).rgb;
      float nt=mix(1.,.05,uNight);vec3 refl=mix(vec3(.16,.30,.30)*nt,rf,uRefl);
      vec3 ab=exp(-vec3(.95,.30,.36)*max(vD,0.)/max(nv,.35)*.62);vec3 body=mix(vec3(.035,.105,.105),vec3(.16,.30,.25),ab.g)*nt;
      float al=clamp(1.-dot(ab,vec3(.45,.35,.2)),0.,.96);
      vec3 H=reflect(-uSun,n);float s0=max(dot(H,V),0.);float sp=pow(s0,900.)*26.*step(.02,uSun.y)+pow(s0,90.)*.30;
      float ed=vD+(texture2D(tN,p*.35+uTime*.02).b-.5)*.16+sin(uTime*.9+p.x*.2+p.y*.13)*.035;float sh=smoothstep(.075,.03,abs(ed-.06))*smoothstep(.35,.62,texture2D(tN,p*.9+uTime*.01).b);fo=clamp(fo+sh*.55,0.,1.);
      vec3 c=mix(body,refl,F);float A=mix(al,1.,F);c+=uSunC*.2*sp*vec3(1.,.88,.7);A=clamp(A+sp,0.,1.);
      c=mix(c,(uSunC*.10+vec3(.22,.25,.27)*nt),fo*.82);A=mix(A,.9,fo*.82);A*=smoothstep(-.03,.04,vD);
      gl_FragColor=vec4(c,A);}`});
  const w=new THREE.Mesh(g,m);w.renderOrder=2;scene.add(w);return w}

/* ---------- القماش: أعلام وخيام بتعدّي النور ---------- */
const reds=[];export const redrawText=()=>reds.forEach(f=>f());
function ctx(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=Q.aniso;const r=()=>{x.clearRect(0,0,w,h);f(x,w,h);t.needsUpdate=true};r();reds.push(r);return t}
function clothMat(map,key,wave){return patch(new THREE.MeshStandardMaterial({map,roughness:.88,side:THREE.DoubleSide,alphaTest:.5}),{key:'cloth'+key,
  vn:wave?`{float ph=instanceMatrix[3].x*.7+instanceMatrix[3].z*.31,k=uv.x;float t=uTime*(3.6+.5*sin(ph));
    float dx=cos(k*7.5-t+ph)*7.5*.105*k+sin(k*7.5-t+ph)*.105+cos(k*15.-t*1.7+uv.y*3.)*15.*.028*k;float dy=cos(k*15.-t*1.7+uv.y*3.)*3.*.028*k;objectNormal=normalize(vec3(-dx,-dy-.05,1.));}`:'',
  v:wave?`{float ph=instanceMatrix[3].x*.7+instanceMatrix[3].z*.31,k=uv.x;float t=uTime*(3.6+.5*sin(ph));transformed.z+=(sin(k*7.5-t+ph)*.105*k+sin(k*15.-t*1.7+uv.y*3.)*.028*k);transformed.y-=k*k*.10;}`:'',
  e:`{vec3 n=normalize(vWN);float bk=max(0.,-dot(n,uSun)*(gl_FrontFacing?1.:1.)*sign(dot(n,V_)));float fw=pow(max(0.,dot(-V_,uSun)),3.);float th=.72+.5*texture2D(tN,vO.xy*3.1).b;
     vec3 tr=pow(diffuseColor.rgb,vec3(1.35))*vec3(1.35,1.0,.72)*uSunC*(bk*.34+fw*bk*.52)*th;outgoingLight+=tr*uSSS;}`})}
const motif=(x,cx,cy,s,c)=>{x.fillStyle=c;for(let a=0;a<8;a++){x.save();x.translate(cx,cy);x.rotate(a*Math.PI/4);x.beginPath();x.moveTo(0,-s);x.lineTo(s*.22,-s*.36);x.lineTo(0,-s*.18);x.lineTo(-s*.22,-s*.36);x.closePath();x.fill();x.restore()}};
export const FONT='"Rakkas","Lalezar",serif';
export const bigFlags=[],lamps=[];
function buildCloth(scene){
  const pal=[['#d8420f','#ffe0a8'],['#b3122b','#ffd07a'],['#e88a0c','#5a1206'],['#0f7c74','#ffe6bd']];const mats=[];
  const poles=[],flags=[[],[],[],[]];
  const flag=(x,z,h,w,ht,k,yaw)=>{const y=hAt(x,z);if(w>3.5)bigFlags.push([x,y+h-ht*.5,z,yaw,w]);poles.push([x,y,z,h,.045]);flags[k].push([x,y+h-ht*.5-.08,z,w,ht,yaw])};
  const wy=-.6; // اتجاه الريح
  // أعلام على طول الطريق
  for(const TT of TRACKS)for(let i=0;i<TT.M;i+=26){const t=TT.trk[i];const o=(i/26%2?1:-1)*rnd(8.6,9.6),x=t.x+t.tz*o,z=t.z-t.tx*o;if(lakeE(x,z)<1.02||zW.temple(x,z)>.75&&TT.tid===1&&Math.abs(i-SPOT.temple)<34||Math.abs(i-SPOT.plane)<22&&TT.tid===2||Math.abs(i-SPOT.arch)<14&&TT.tid===2)continue;const cp=zW.camp(x,z)>.35;flag(x,z,cp?rnd(4.4,5.6):rnd(2.6,3.4),cp?2.6:1.5,cp?1.5:.85,(i/26*7)%4|0,wy+rnd(-.35,.35))}
  // صف الأعلام الكبير في المعسكر، قدام الشمس
  for(let i=0;i<9;i++)for(const s of[-1,1]){const t=trk[(18+i*11)%M],o=s*rnd(10,12.5);flag(t.x+t.tz*o,t.z-t.tx*o,rnd(6.5,8.6),3.7,2.1,(i+(s>0?1:0))%4,wy+rnd(-.25,.25))}
  const pg=new THREE.PlaneGeometry(1,1,18,6);pg.translate(.5,0,0);const o3=new THREE.Object3D();
  pal.forEach((c,k)=>{const t=ctx(384,220,(x,w,h)=>{x.fillStyle=c[0];x.beginPath();x.moveTo(0,0);x.lineTo(w,8);x.lineTo(k%2?w*.86:w,h/2);x.lineTo(w,h-8);x.lineTo(0,h);x.fill();x.fillStyle=c[1];x.fillRect(16,0,9,h);x.fillRect(32,0,3,h);
      motif(x,w*.47,h/2,h*.36,c[1]);x.strokeStyle=c[1];x.lineWidth=5;x.beginPath();x.arc(w*.47,h/2,h*.40,0,7);x.stroke();for(let i=0;i<7;i++){x.beginPath();x.moveTo(w*.70,10+i*30);x.lineTo(w*.745,25+i*30);x.lineTo(w*.70,40+i*30);x.closePath();x.fill()}});
    const m=clothMat(t,'f',1);mats.push(m);const F=flags[k],im=new THREE.InstancedMesh(pg,m,F.length);F.forEach((f,i)=>{o3.position.set(f[0],f[1],f[2]);o3.rotation.set(0,f[5],0);o3.scale.set(f[3],f[4],f[3]*.9);o3.updateMatrix();im.setMatrixAt(i,o3.matrix)});im.castShadow=true;im.receiveShadow=false;cells(scene,im)});
  // بوابات المناطق
  const gates=[];TRACKS.forEach(TT=>TT.gates.forEach(([i,name],gi)=>{const t=TT.trk[i],w=9.2,yaw=Math.atan2(t.tx,t.tz);const c=pal[gi===0?1:gi===1?3:gi===2?0:gi===3?2:1];
    for(const s of[-1,1]){const x=t.x+t.tz*w*s,z=t.z-t.tx*w*s;poles.push([x,hAt(x,z)-.4,z,9.2,.13]);poles.push([x+t.tx*1.6,hAt(x,z)-.4,z+t.tz*1.6,7.4,.09]);flag(x-t.tx*.6,z-t.tz*.6,10.6,2.9,1.6,(gi+(s>0?0:2))%4,wy);rockCols.push({x,z,r:.45,y:hAt(x,z),h:9,s:1,pole:1})}
    const tx=ctx(1024,150,(x,W,h)=>{x.fillStyle=c[0];x.beginPath();x.moveTo(0,0);x.lineTo(W,0);x.lineTo(W,h*.80);for(let q=32;q>=0;q--)x.lineTo(W*q/32,q%2?h:h*.80);x.fill();x.fillStyle=c[1];x.fillRect(0,7,W,5);x.fillRect(0,h*.72,W,4);motif(x,90,h*.40,40,c[1]);motif(x,W-90,h*.40,40,c[1]);for(const q of[170,W-170]){motif(x,q,h*.40,22,c[1])}
      x.direction='rtl';x.textAlign='center';x.textBaseline='middle';x.font=`84px ${FONT}`;x.fillText(name,W/2,h*.41)});
    const m=clothMat(tx,'b',0),bg=new THREE.PlaneGeometry(1,1,24,3),p=bg.attributes.position;for(let q=0;q<p.count;q++){const X=p.getX(q);p.setZ(q,Math.cos(X*6.28)*.18+Math.sin(X*37)*.05);p.setY(q,p.getY(q)-.10*(1-4*X*X))}bg.computeVertexNormals();
    const b=new THREE.Mesh(bg,m);const gy=t.y+7.2;b.position.set(t.x,gy,t.z);b.rotation.y=yaw+Math.PI;b.scale.set(w*2,2.7,1);b.castShadow=true;scene.add(b);
    const r=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,w*2+1,6).rotateZ(Math.PI/2),poleM);r.position.set(t.x,gy+1.32,t.z);r.rotation.y=yaw;r.castShadow=true;scene.add(r);gates.push({i,name})}));
  const pim=new THREE.InstancedMesh(new THREE.CylinderGeometry(.75,1,1,7).translate(0,.5,0),poleM,poles.length);poles.forEach((p,i)=>{o3.position.set(p[0],p[1],p[2]);o3.rotation.set(0,0,0);o3.scale.set(p[4],p[3],p[4]);o3.updateMatrix();pim.setMatrixAt(i,o3.matrix)});pim.castShadow=pim.receiveShadow=true;cells(scene,pim);
  // خيام
  const stripe=ctx(512,512,(x,w,h)=>{const C=['#3a0d10','#8f1722','#f0dcb4','#8f1722','#3a0d10','#c9761a'];for(let i=0;i<24;i++){x.fillStyle=C[i%6];x.fillRect(0,i*h/24,w,h/24+1);if(i%6===2){x.fillStyle='#8f1722';for(let q=0;q<16;q++){x.beginPath();x.moveTo(q*32,i*h/24+3);x.lineTo(q*32+16,i*h/24+h/48);x.lineTo(q*32,(i+1)*h/24-3);x.fill()}}}});
  const tm=clothMat(stripe,'t',0);
  for(const[x,z,ry,s]of[[214,318,.5,1],[285,322,-.7,1.15],[288,262,-1.2,.95],[208,250,1.0,1.1],[202,200,1.3,.9],[290,380,-.4,1.1]]){if(dAt(x,z)<13)continue;const tg=new THREE.PlaneGeometry(11,7.5,28,20),p=tg.attributes.position;for(let q=0;q<p.count;q++){const X=p.getX(q),Y=p.getY(q),ax=Math.abs(X)/5.5,ay=Math.abs(Y)/3.75;let h=0;for(const c of[-3.4,0,3.4])h=Math.max(h,3.5-.62*Math.hypot(X-c,Y*1.05)-.1*Math.abs(c));h=Math.max(h,2.0-.25*ay)-1.5*Math.pow(Math.max(ax*.96,ay),7)*(Y<0||ax>.8?1.25:.12)+.05*Math.sin(X*4+Y*3);p.setXYZ(q,X,Math.max(-.2,h),Y)}tg.computeVertexNormals();
    const t=new THREE.Mesh(tg,tm);t.position.set(x,hAt(x,z)-.05,z);t.rotation.y=ry;t.scale.setScalar(s);t.castShadow=t.receiveShadow=true;scene.add(t);rockCols.push({x,z,r:4.4*s,y:hAt(x,z),h:3,s:3})}
  return{gates}}
const poleM=patch(new THREE.MeshStandardMaterial({color:0x4d3524,roughness:.85}),{key:'pole',f:'diffuseColor.rgb*=.6+.7*texture2D(tN,vec2(vW.x+vW.z,vW.y*.2)).b;'});

/* ---------- براميل وكاوتش ---------- */
function buildProps(scene){const o3=new THREE.Object3D(),pr=[[0,.0],[.29,0],[.30,.03],[.285,.06],[.285,.29],[.30,.31],[.285,.33],[.285,.58],[.30,.60],[.285,.62],[.285,.86],[.30,.89],[.27,.90],[.27,.87],[0,.87]].map(p=>new THREE.Vector2(...p));
  const dm=patch(new THREE.MeshStandardMaterial({color:0xffffff,roughness:.5,metalness:1}),{key:'drum',f:`{vec3 t=tri3(vW*.7,normalize(vWN)),t2=tri3(vW*3.1,normalize(vWN));float r=smoothstep(.55,.66,t.r*.65+t2.b*.42);roughnessFactor=mix(.5,mix(.24,.95,r),uRough);metalnessFactor=mix(.6,mix(.85,0.,r),uRough);diffuseColor.rgb=mix(vec3(.4,.33,.28),mix(diffuseColor.rgb,mix(vec3(.13,.045,.018),vec3(.44,.17,.05),t2.r),r),uRough);}`});
  const dr=[],ty=[];for(let k=0;k<3;k++){const TT=TRACKS[k];let c=0;for(let n=0;n<400&&c<(k?26:34);n++){const t=TT.trk[(R()*TT.M)|0],o=(R()<.5?-1:1)*(R()<.35?rnd(4.4,6.6):rnd(8.6,13)),x=t.x+t.tz*o,z=t.z-t.tx*o;if(lakeE(x,z)<1.1||rockCols.some(q=>Math.hypot(q.x-x,q.z-z)<q.r+1.5))continue;const m=1+(R()*3|0),red=R()<.34;for(let q=0;q<m;q++)dr.push([x+q*.72*t.tx,z+q*.72*t.tz,red]);c+=m}}
  const d=new THREE.InstancedMesh(new THREE.LatheGeometry(pr,18),dm,dr.length),c=new THREE.Color(),pc=[0x1f5f66,0xc8cfd2,0xd9d5cc,0x3e6b3a];const barrels=dr.map((p,i)=>{const y=hAt(p[0],p[1])-.04;o3.position.set(p[0],y,p[1]);o3.rotation.set(0,rnd(0,6),0);o3.scale.setScalar(1.15);o3.updateMatrix();d.setMatrixAt(i,o3.matrix);d.setColorAt(i,c.setHex(p[2]?0xe0280a:pc[(R()*4)|0]));const b={x:p[0],z:p[1],r:.42,y,h:1,s:1,pole:1,barrel:1,red:p[2],i,m:o3.matrix.clone()};rockCols.push(b);return b});d.castShadow=d.receiveShadow=true;d.frustumCulled=false;scene.add(d);
  // حيطان كاوتش في اللفات الحادة
  for(const TT of TRACKS)for(let i=0;i<TT.M;i+=4){const t=TT.trk[i];if(Math.abs(t.k)>.17&&lakeE(t.x,t.z)>1.2){const s=t.k>0?-1:1,x=t.x+t.tz*9.4*s,z=t.z-t.tx*9.4*s;if(dAt(x,z)>8.4)for(let q=0;q<3;q++)ty.push([x+rnd(-.05,.05),hAt(x,z)+.13+q*.27,z+rnd(-.05,.05)])}}
  const rb=patch(new THREE.MeshStandardMaterial({color:0x17140f,roughness:.93}),{key:'tyre',f:'{float s=smoothstep(.45,.8,texture2D(tN,vW.xz*.6+vW.y).r+max(0.,vWN.y)*.25);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.55,.34,.18),s*.7);}'});
  const tI=new THREE.InstancedMesh(new THREE.TorusGeometry(.40,.155,9,20).rotateX(Math.PI/2),rb,Math.max(1,ty.length));ty.forEach((p,i)=>{o3.position.set(...p);o3.rotation.set(0,rnd(0,6),0);o3.scale.set(1.25,1,1.25);o3.updateMatrix();tI.setMatrixAt(i,o3.matrix)});tI.castShadow=tI.receiveShadow=true;cells(scene,tI);return{im:d,barrels}}

/* ---------- نخيل سيوة ---------- */
const palmsM=[];let palmLod=()=>{};
function frondTex(){const w=1024,h=256,c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.lineCap='round';for(let i=0;i<72;i++){const t=i/71,X=40+t*(w-90)+R()*6;for(const s of[-1,1]){const l=(h*.47)*Math.pow(Math.sin(Math.PI*(.12+.82*t)),.5)*(.74+R()*.30),f=.55+t*.55+R()*.28,g=74+R()*50|0;const ex=X+Math.sin(f)*l*.72,ey=h/2+s*Math.min(l*Math.cos(f*.55),h*.485),nx=3.6;x.fillStyle=`rgb(${g*.92|0},${g+6|0},${g*.62|0})`;x.beginPath();x.moveTo(X-nx*.6,h/2);x.quadraticCurveTo(X+(ex-X)*.35-1.2,h/2+(ey-h/2)*.6,ex,ey);x.quadraticCurveTo(X+(ex-X)*.42+2.6,h/2+(ey-h/2)*.5,X+nx*.7,h/2);x.fill()}}
  const g=x.createLinearGradient(0,0,w,0);g.addColorStop(0,'#8a6a34');g.addColorStop(1,'#66722e');x.strokeStyle=g;for(let i=0;i<30;i++){x.lineWidth=11*(1-i/31);x.beginPath();x.moveTo(i*w/30,h/2);x.lineTo((i+1)*w/30,h/2);x.stroke()}
  // نملا الفاضي بلون السعف علشان الحواف ماتبقاش سودا
  const d=x.getImageData(0,0,w,h);for(let i=0;i<d.data.length;i+=4)if(d.data[i+3]<8){d.data[i]=84;d.data[i+1]=92;d.data[i+2]=56}const t=new THREE.DataTexture(d.data,w,h,THREE.RGBAFormat);t.colorSpace=THREE.SRGBColorSpace;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.anisotropy=Q.aniso;t.needsUpdate=true;return t}
/* يقسم المتكرر لمربعات علشان الكاميرا والظل يرسموا اللي قدامهم بس */
function cells(scene,im,z=260){const g={},m=new THREE.Matrix4(),c=new THREE.Color();for(let i=0;i<im.count;i++){im.getMatrixAt(i,m);const k=Math.floor(m.elements[12]/z)+'_'+Math.floor(m.elements[14]/z);(g[k]=g[k]||[]).push(i)}for(const k in g){const A=g[k],q=new THREE.InstancedMesh(im.geometry,im.material,A.length);A.forEach((i,j)=>{im.getMatrixAt(i,m);q.setMatrixAt(j,m);if(im.instanceColor){im.getColorAt(i,c);q.setColorAt(j,c)}});q.castShadow=im.castShadow;q.receiveShadow=im.receiveShadow;q.computeBoundingSphere();q.boundingSphere.radius+=1;scene.add(q)}scene.remove(im)}
function buildPalms(scene){
  /* الجذع: حراشيف مرصوصة */
  const P=[],C=[],I=[],n=mobile?7:9,rows=mobile?18:40,H_=7.4;for(let j=0;j<=rows*2;j++){const e=j%2,y=Math.min(H_,(j>>1)/rows*H_+(e?H_/rows*.86:0)),r=(.235-.010*y+.12*Math.exp(-y*2.6))*(e?1.015:.995)*(1+(R()-.5)*.02),X=.60*(y/7.2)**2;for(let i=0;i<n;i++){const a=(i+((j>>1)%2)*.5)/n*6.283,q=e&&i%2?.93:1;P.push(X+Math.cos(a)*r*q,y+(e&&i%2?-.05:0),Math.sin(a)*r*q);const v=.30*(.85+R()*.3);C.push(v,v*.80,v*.62);if(j<rows*2){const p=j*n+i,k=j*n+(i+1)%n;I.push(p,p+n,k,k,p+n,k+n)}}}
  const tg=new THREE.BufferGeometry();tg.setAttribute('position',new THREE.Float32BufferAttribute(P,3));tg.setAttribute('color',new THREE.Float32BufferAttribute(C,3));tg.setIndex(I);tg.computeVertexNormals();
  /* السعف: شرايط مقوسة بصورة خوص حقيقية، وعراجين بلح */
  const FN=mobile?34:54,FD=Array.from({length:FN},(_,f)=>{const t=f/FN,dry=t>.88;return{t,dry,a:f*2.39996+R()*.2,L:(dry?2.2:3.5)+R()*1.1,wd:(dry?.30:.50)+R()*.12,an:dry?-1.0-R()*.3:1.38-t*1.55+R()*.16,tw:(R()-.5)*.5,k:.72+R()*.5}});
  const G4=(p,n,c,id,uv)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));if(uv)g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setIndex(id);return g};
  const spine=(d,seg)=>{const o=[];let u=.05,v=0,an=d.an;const dr=d.dry?.05:.13+d.t*.06;for(let s=0;s<=seg;s++){const q=s/seg;o.push([u,v,an]);u+=Math.cos(an)*d.L/seg;v+=Math.sin(an)*d.L/seg;an-=dr*(8/seg)*(1+q*.9)}return o};
  const fr=()=>{const p=[],nn=[],uv=[],cl=[],id=[],seg=mobile?5:7;for(const d of FD){const cy=7.35+(1-d.t)*.25,dx=Math.cos(d.a),dz=Math.sin(d.a),b0=p.length/3,k=d.k,t=d.t;spine(d,seg).forEach(([u,v,an],s)=>{const q=s/seg,W=d.wd*(q<.08?.5:1),fold=.42-.2*q;for(const m of[-1,0,1]){const w=m*W;p.push(.62+dx*u-dz*w,cy+v-Math.abs(m)*W*fold+d.tw*q*m*.3,dz*u+dx*w);nn.push(-dx*Math.sin(an)*.6-dz*m*.45,.85,-dz*Math.sin(an)*.6+dx*m*.45);uv.push(q,.5+m*.5);d.dry?cl.push(2.3*k,1.25*k,.75*k):cl.push(k*(1.05-t*.25),k*(1.05-t*.15),k*.9)}if(s<seg){const b=b0+s*3;id.push(b,b+1,b+3,b+1,b+4,b+3,b+1,b+2,b+4,b+2,b+5,b+4)}})}return G4(p,nn,cl,id,uv)};
  /* سعف قريب: كل ورقة مجسمة لوحدها على نفس عود السعفة البعيدة */
  const frN=()=>{const p=[],nn=[],cl=[],id=[],seg=8,LN=mobile?34:50;for(const d of FD){if(d.dry&&d.k<.8)continue;const cy=7.35+(1-d.t)*.25,dx=Math.cos(d.a),dz=Math.sin(d.a),S=spine(d,seg),at=q=>{const x=Math.min(seg-.001,q*seg),i=x|0,f=x-i;return[0,1,2].map(e=>S[i][e]+(S[i+1][e]-S[i][e])*f)};
      {const b0=p.length/3;for(let s=0;s<=seg;s++){const[u,v]=S[s],r=.026*(1-s/seg*.8);for(const[o,h]of[[-r,0],[0,r*.8],[r,0]]){p.push(.62+dx*u-dz*o,cy+v+h,dz*u+dx*o);nn.push(-dz*Math.sign(o)*.7,.7,dx*Math.sign(o)*.7);cl.push(.17,.125,.05)}if(s<seg){const b=b0+s*3;id.push(b,b+1,b+3,b+1,b+4,b+3,b+1,b+2,b+4,b+2,b+5,b+4)}}}
      for(let i=0;i<LN;i++)for(const m of[-1,1]){const q=.10+.89*(i+R()*.5)/LN,[u,v,an]=at(q),l=d.wd*1.12*Math.pow(Math.sin(Math.PI*(.14+.80*q)),.55)*(.80+R()*.32),fa=.62+q*.55+R()*.22,ca=Math.cos(an),sa=Math.sin(an),lift=(R()<.5?.30:-.12)+R()*.2-(.25+.2*q);
        const ux=ca*Math.sin(fa),uy=sa*Math.sin(fa)+lift*Math.cos(fa),sd=m*Math.cos(fa),D=[dx*ux-dz*sd,uy,dz*ux+dx*sd],B=[.62+dx*u,cy+v,dz*u],w=.034+R()*.012,ax=[dx*ca,sa,dz*ca],b=p.length/3,g=d.k*(.82+R()*.4);
        for(const[f,o,dr]of[[0,-.35,0],[0,.35,0],[.42,-1,.05],[.42,1,.05],[1,0,.24]]){p.push(B[0]+D[0]*l*f+ax[0]*w*o,B[1]+D[1]*l*f+ax[1]*w*o-l*dr,B[2]+D[2]*l*f+ax[2]*w*o);nn.push(-dx*sa*.5-dz*m*.35,.85,-dz*sa*.5+dx*m*.35);const y=f>.9?1.25:1;d.dry?cl.push(.33*g,.235*g,.13*g):cl.push(.088*g*y,.128*g,.044*g)}
        id.push(b,b+1,b+2,b+1,b+3,b+2,b+2,b+3,b+4)}}return G4(p,nn,cl,id)};
  const dates=(()=>{const p=[],q=[],id=[];for(let b=0;b<5;b++){const a=b*1.3,X=.62+Math.cos(a)*.62,Z=Math.sin(a)*.62;for(let i=0;i<(mobile?5:12);i++){const g=new THREE.OctahedronGeometry(mobile?.13:.09,0),o=p.length/3,x=X+(R()-.5)*.30,y=6.95-R()*.75,z=Z+(R()-.5)*.30;const A=g.attributes.position.array;for(let k=0;k<A.length;k+=3){p.push(x+A[k],y+A[k+1]*1.5,z+A[k+2]);const v=.5+R()*.6;q.push(.26*v,.105*v,.035*v);id.push(o+k/3)}}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(q,3));g.setIndex(id);g.computeVertexNormals();return g})();
  const sway='if(position.y>5.){float k=length(position.xz-vec2(.62,0.));float ph=instanceMatrix[3].x*.6+instanceMatrix[3].z;transformed.y+=sin(uTime*2.1+position.x*1.6+position.z*1.3+ph)*k*k*.022;transformed.x+=(sin(uTime*1.1+ph)*.5+sin(uTime*3.3+position.z*3.+ph)*.2)*k*.05;}';
  const wood=patch(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.92}),{key:'palmT',f:`{if(vO.y<7.2){float bx=.60*(vO.y/7.2)*(vO.y/7.2),an=atan(vO.z,vO.x-bx)/6.28318,y=vO.y*5.6;vec2 u=vec2(an*7.+y,-an*7.+y)*.5;vec2 f=fract(u)-.5;vec2 id=floor(u);float rn=fract(sin(dot(id,vec2(12.98,78.23)))*4375.5);float up=(f.x+f.y),sd=abs(f.x-f.y);
      float h=smoothstep(.98,.30,abs(up)+sd*.55)*(.55+.45*smoothstep(-.8,.5,up))*(.75+.5*rn);vec3 fi=texture2D(tN,vec2(an*9.,vO.y*.55)).rgb,fi2=texture2D(tN,vec2(an*3.+rn,vO.y*3.1)).rgb;h+=(fi.b-.5)*.35+(fi2.g-.5)*.18;
      vec3 b=mix(vec3(.115,.080,.055),mix(vec3(.36,.275,.195),vec3(.47,.385,.295),rn),smoothstep(.0,.45,h));b*=.72+.55*fi.b;b=mix(b,vec3(.55,.40,.24),smoothstep(.18,.02,abs(up-.38))*step(.35,h)*.5);diffuseColor.rgb=b*mix(.75,1.,smoothstep(.0,.8,vO.y));
      float hx=dFdx(h),hy=dFdy(h);vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1);vec3 g=sign(dt)*(hx*r1+hy*r2);float k=exp(-length(vViewPosition)*.05);normal=normalize(abs(dt)*normal-g*.055*k);}else diffuseColor.rgb*=.9;}`}),leaf=patch(new THREE.MeshStandardMaterial({map:frondTex(),vertexColors:true,roughness:.55,side:THREE.DoubleSide,alphaTest:.34}),{key:'palmL',v:sway,
    f:'if(!gl_FrontFacing)normal=-normal;diffuseColor.rgb*=vec3(1.02,.96,.86);',post:s=>{s.fragmentShader=s.fragmentShader.replace('#include <alphatest_fragment>','{vec2 q=vMapUv*vec2(1024.,256.);float l=.5*log2(max(max(dot(dFdx(q),dFdx(q)),dot(dFdy(q),dFdy(q))),1.));diffuseColor.a*=1.+l*.28;}\n#include <alphatest_fragment>')},e:`{float th=pow(max(0.,dot(-V_,uSun)),3.),bk=max(0.,-dot(normalize(vWN),V_)*sign(dot(normalize(vWN),uSun)));outgoingLight+=diffuseColor.rgb*vec3(1.4,1.25,.45)*uSunC*(.07*bk+.16*th)*uSSS;}`});
  const leafN=patch(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.5,side:THREE.DoubleSide}),{key:'palmN',v:sway,f:'if(!gl_FrontFacing)normal=-normal;',e:`{float th=pow(max(0.,dot(-V_,uSun)),3.),bk=max(0.,-dot(normalize(vWN),V_)*sign(dot(normalize(vWN),uSun)));outgoingLight+=diffuseColor.rgb*vec3(1.4,1.25,.45)*uSunC*(.09*bk+.18*th)*uSSS;}`});
  const L=[];for(let n=0;n<6000&&L.length<(mobile?64:92);n++){const x=rnd(85,330),z=rnd(-150,130),e=lakeE(x,z);if(e<1.05||e>1.42||dAt(x,z)<11)continue;if(perlin(x/22,z/22)<-.05)continue;if(L.some(p=>Math.hypot(p[0]-x,p[1]-z)<2.6))continue;L.push([x,z])}
  const o=new THREE.Object3D(),M_=[],cs=[];L.forEach(p=>{o.position.set(p[0],hAt(...p)-.2,p[1]);o.rotation.set(rnd(-.10,.10),rnd(0,6.28),rnd(-.10,.10));const s=rnd(.72,1.35);o.scale.set(s*rnd(.92,1.08),s,s);o.updateMatrix();M_.push(o.matrix.clone());const v=rnd(.75,1.15);cs.push(new THREE.Color(v*rnd(.9,1.15)*.72,v*.66,v*.60));rockCols.push({x:p[0],z:p[1],r:.4,y:hAt(...p),h:7,s:1,pole:1})});
  const far=[];for(let sx=0;sx<2;sx++)for(let sz=0;sz<2;sz++){const id=L.map((p,i)=>i).filter(i=>(L[i][0]>205)==!!sx&&(L[i][1]>-10)==!!sz);if(!id.length)continue;for(const[g,m]of[[tg,wood],[fr(),leaf],[dates,wood]]){const im=new THREE.InstancedMesh(g,m,id.length);id.forEach((q,i)=>{im.setMatrixAt(i,M_[q]);im.setColorAt(i,cs[q])});im.castShadow=im.receiveShadow=true;im.computeBoundingSphere();scene.add(im);palmsM.push(im);if(m===leaf)far.push({im,id})}}
  const cap=mobile?9:18,nm=new THREE.InstancedMesh(frN(),leafN,cap);nm.setColorAt(0,cs[0]);nm.count=0;nm.frustumCulled=false;nm.castShadow=nm.receiveShadow=true;scene.add(nm);palmsM.push(nm);let was='';
  palmLod=p=>{const r=mobile?26:44,N_=L.map((q,i)=>[Math.hypot(q[0]-p.x,q[1]-p.z),i]).filter(q=>q[0]<r).sort((a,b)=>a[0]-b[0]).slice(0,cap).map(q=>q[1]),k=N_.join();if(k===was)return;was=k;const st=new Set(N_);N_.forEach((q,i)=>{nm.setMatrixAt(i,M_[q]);nm.setColorAt(i,cs[q])});nm.count=N_.length;nm.instanceMatrix.needsUpdate=true;nm.instanceColor.needsUpdate=true;for(const{im,id}of far){let c=0;for(const q of id)if(!st.has(q)){im.setMatrixAt(c,M_[q]);im.setColorAt(c,cs[q]);c++}im.count=c;im.instanceMatrix.needsUpdate=true;im.instanceColor.needsUpdate=true}}}

/* ---------- المعالم ---------- */
function buildPlaces(scene){const T=PL.placeMats();T.pyr=PL.pyrMat();const at=(TT,i,o)=>{const t=TT.trk[((i%TT.M)+TT.M)%TT.M];return[t.x+t.tz*o,t.z-t.tx*o,Math.atan2(t.tx,t.tz)]};
  const col=(x,z,r,h=9)=>rockCols.push({x,z,r,y:hAt(x,z)-1,h:h+1,s:2,pole:1}),box=(x,z,ry,hx,hz,h=9)=>rockCols.push({x,z,r:Math.hypot(hx,hz),box:1,hx,hz,c:Math.cos(ry),sn:Math.sin(ry),y:hAt(x,z)-3,h:h+3,s:3}),lamp=(x,z,k=1)=>lamps.push([x,hAt(x,z),z,k]);
  // الأهرامات
  for(const[x,z,b,h,n]of PYR){PL.pyramid(scene,T,x,12.8,z,b,h,n,b===168);box(x,z,0,b/2-1,b/2-1,h)}
  // المعبد
  const B=TRACKS[1],i0=SPOT.temple;{const[x,z,a]=at(B,i0,0);const y=B.trk[i0].y;PL.single(scene,T,'pylon',x,y,z,a+Math.PI);const c=Math.cos(a),s=Math.sin(a);for(const q of[-14.4,14.4])box(x+c*q,z-s*q,a,6.2,2.6,16);
    const cs=[],br=[];for(let k=0;k<7;k++)for(const o of[-17,-10.8,10.8,17]){const[X,Z,r]=at(B,i0+7+k*4,o);if(k===4&&o===17||k===2&&o===-17||k===5&&o===-10.8){const y=hAt(X,Z)-.5;br.push([X,y,Z,r+k,1]);col(X,Z,1.45,4);continue}cs.push([X,hAt(X,Z)-.5,Z,r,1]);col(X,Z,1.45)}cs.push([at(B,i0+15,-24)[0],hAt(...at(B,i0+15,-24))+.9,at(B,i0+15,-24)[1],.4,1,1.5]);PL.many(scene,T,'column',cs);PL.many(scene,T,'columnB',br);
    const sp=[];for(let k=0;k<6;k++)for(const o of[-11.5,11.5]){const[X,Z,r]=at(B,i0-10-k*6,o);sp.push([X,hAt(X,Z)-.2,Z,r+(o>0?-1:1)*Math.PI/2+Math.PI,1.05]);col(X,Z,2.3,3)}PL.many(scene,T,'sphinx',sp);
    const ob=[];for(const o of[-12.5,12.5]){const[X,Z,r]=at(B,i0-5,o);ob.push([X,hAt(X,Z)-.4,Z,r,1.15]);col(X,Z,1.8,14)}for(const[o,k]of[[0,1]]){const[X,Z]=[388+80,-640+64];ob.push([468,hAt(468,-690)-.4,-690,0,1.5]);col(468,-690,2.4,18)}PL.many(scene,T,'obelisk',ob);
    const co=[];for(const o of[-16,16]){const[X,Z,r]=at(B,i0-50,o);co.push([X,hAt(X,Z)-.4,Z,r+Math.PI,1.05]);col(X,Z,4.2,12)}for(const o of[-23,23]){const[X,Z,r]=at(B,i0+38,o);co.push([X,hAt(X,Z)-.4,Z,r,1.2]);col(X,Z,4.6,12)}PL.many(scene,T,'colossus',co);
    for(let k=-46;k<36;k+=9)for(const o of[-8.8,8.8]){const[X,Z]=at(B,i0+k,o);if(Math.abs(k)>3)lamp(X,Z)}}
  // شالي
  PL.single(scene,T,'shali',SH[0],6,SH[1],.3);col(SH[0],SH[1],41,14);for(let a=0;a<14;a++)lamp(SH[0]+Math.cos(a*.449)*49,SH[1]+Math.sin(a*.449)*49,1.2);
  // جبل الكريستال
  const K=TRACKS[2];{const[x,z,a]=at(K,SPOT.arch,0);PL.single(scene,T,'arch',x,K.trk[SPOT.arch].y-.6,z,a);for(const q of[-15.5,15.5])col(x+Math.cos(a)*q,z-Math.sin(a)*q,5.4,12);
    const cl=[],pal=[[.95,.97,1],[1,.86,.70],[.72,.93,.97],[1,.76,.80]];for(let n=0;n<(mobile?26:44);n++){const i=SPOT.arch-70+n*(mobile?5.4:3.2)|0,o=(n%2?1:-1)*rnd(10.5,30),[X,Z]=at(K,i,o);if(dAt(X,Z)<9.6)continue;const k=3+(R()*4|0),c=pal[(R()*4)|0],big=rnd(.7,2.1);for(let q=0;q<k;q++){const e=q?rnd(.5,1.5)*big:0,b=rnd(0,6.28),l=q?rnd(.25,.6):rnd(0,.15);cl.push([X+Math.cos(b)*e,hAt(X,Z)-.4,Z+Math.sin(b)*e,big*rnd(.7,1.2)*(q?.75:1),l*Math.sin(b),b,-l*Math.cos(b),rnd(1.7,3),c])}rockCols.push({x:X,z:Z,r:big*1.25,y:hAt(X,Z)-1,h:big*3+1,s:big,pole:1})}PL.crystals(scene,cl)}
  // الطيارة
  {const[x,z,a]=at(K,SPOT.plane,0),c=Math.cos(a),s=Math.sin(a),P=(X,Z)=>[x+c*X+s*Z,z-s*X+c*Z];PL.single(scene,T,'plane',x,K.trk[SPOT.plane].y,z,a);for(const X of[-6.1,6.1]){const p=P(X,-1),q=P(X,25);box(p[0],p[1],a,.45,14,4);box(q[0],q[1],a,.45,6,4)}for(const[X,Z,r]of[[13,4,2],[-12.5,5.5,2],[15,-24,3]]){const p=P(X,Z);col(p[0],p[1],r,3)}for(const Z of[-20,-6,8,22,36])for(const X of[-4.4,4.4]){const p=P(X*(Math.abs(Z-1)<14?1.0:2.1),Z);lamp(p[0],p[1],.7)}}
  // المعسكر
  for(let i=0;i<10;i++)for(const o of[-10.4,10.4]){const[X,Z]=at(TRACKS[0],8+i*12,o);lamp(X,Z)}for(let k=0;k<3;k++)for(const o of[-9.6,9.6]){const TT=TRACKS[k];for(const g_ of TT.gates){const[X,Z]=at(TT,g_[0]-3,o);if(lakeE(X,Z)>1.05)lamp(X,Z,1.1)}}
  buildRail(scene);buildLamps(scene);buildRamps(scene);return{T,minor:palmsM}}
function buildRail(scene){const P=[],A=[],I=[],n=RAIL.M;for(let i=0;i<=n;i++){const t=RAIL.trk[i%n];for(const s of[-1,1]){P.push(t.x+t.tz*1.7*s,Math.max(t.y,hAt(t.x+t.tz*1.7*s,t.z-t.tx*1.7*s))+.09,t.z-t.tx*1.7*s);A.push(s,i*RAIL.step)}if(i<n){const a=i*2;I.push(a,a+2,a+1,a+1,a+2,a+3)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(A,2));g.setIndex(I);g.computeVertexNormals();
  const m=patch(new THREE.MeshStandardMaterial({color:0xffffff,roughness:.9,metalness:0,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,transparent:true}),{key:'rail',vp:'varying vec2 rv;\n',v:'rv=uv;',fp:'varying vec2 rv;\n',f:`{float x=abs(rv.x),r=smoothstep(.055,.035,abs(x-.44)),tie=step(abs(fract(rv.y/.9)-.5),.17)*step(x,.74);vec3 t=texture2D(tN,vW.xz*.7).rgb;vec3 c=mix(vec3(.33,.24,.17)*(.6+.8*t.b),vec3(.20,.12,.07)*(.6+.8*t.r),tie);c=mix(c,vec3(.62,.60,.58),r);roughnessFactor=mix(.95,.22,r);metalnessFactor=r;diffuseColor=vec4(c,max(r,max(tie,smoothstep(1.,.70,x+(t.g-.5)*.4))));if(diffuseColor.a<.05)discard;}`});
  const r=new THREE.Mesh(g,m);r.receiveShadow=true;r.frustumCulled=false;scene.add(r);
  const o=new THREE.Object3D(),L=[];for(let i=0;i<n;i+=13){const t=RAIL.trk[i],x=t.x-t.tz*4.2,z=t.z+t.tx*4.2;if(dAt(x,z)<9)continue;L.push([x,hAt(x,z)-.3,z,Math.atan2(t.tx,t.tz)])}
  const q=new THREE.CylinderGeometry(.10,.15,7,6).translate(0,3.5,0),w=new THREE.BoxGeometry(2.2,.13,.13).translate(0,6.4,0),mg=new THREE.BufferGeometry();{const a=q.toNonIndexed(),b=w.toNonIndexed();for(const k of['position','normal'])mg.setAttribute(k,new THREE.Float32BufferAttribute([...a.attributes[k].array,...b.attributes[k].array],3))}
  const pi=new THREE.InstancedMesh(mg,poleM,L.length);L.forEach((p,i)=>{o.position.set(p[0],p[1],p[2]);o.rotation.set(0,p[3],0);o.updateMatrix();pi.setMatrixAt(i,o.matrix);rockCols.push({x:p[0],z:p[2],r:.25,y:p[1],h:7,s:1,pole:1})});pi.castShadow=true;cells(scene,pi)}
/* مشاعل: حوض نار، ووهج، وبقعة نور على الأرض */
function fireGeo(){const P=[],N_=[];const add=g=>{g=g.index?g.toNonIndexed():g;g.computeVertexNormals();P.push(...g.attributes.position.array);N_.push(...g.attributes.normal.array)};for(let i=0;i<9;i++){const a=i/9*6.28,s=.085+R()*.05;add(new THREE.IcosahedronGeometry(s,0).scale(1.2,.8,1).rotateY(R()*6).translate(Math.cos(a)*.42,.05,Math.sin(a)*.42))}for(let i=0;i<6;i++){const a=i/6*6.28+R()*.4;add(new THREE.CylinderGeometry(.028,.04,.62,6).translate(0,.26,0).rotateX(.95).rotateY(a).translate(-Math.sin(a)*.24,.02,-Math.cos(a)*.24))}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N_,3));return g}
export function buildLamps(scene,L=lamps,camp=0){const o=new THREE.Object3D(),pr=[[0,0],[.16,0],[.06,.12],[.05,1.25],[.10,1.32],[.30,1.52],[.34,1.62],[.27,1.6],[0,1.5]].map(p=>new THREE.Vector2(...p));const b=new THREE.InstancedMesh(camp?fireGeo():new THREE.LatheGeometry(pr,10),patch(new THREE.MeshStandardMaterial({color:0x3a2a20,roughness:.6,metalness:.7}),{key:'braz'}),L.length);
  const q=new THREE.InstancedBufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));q.setIndex([0,1,2,0,2,3]);const p=new Float32Array(L.length*4);L.forEach((l,i)=>{o.position.set(l[0],l[1]-.05,l[2]);o.scale.setScalar(l[3]);o.updateMatrix();b.setMatrixAt(i,o.matrix);p.set([l[0],l[1]+(camp?.10:1.62)*l[3],l[2],l[3]*(camp?.62:1)],i*4);rockCols.push({x:l[0],z:l[2],r:.2,y:l[1],h:1.6,s:1,pole:1,soft:1})});b.castShadow=true;cells(scene,b);q.setAttribute('p',new THREE.InstancedBufferAttribute(p,4));
  const add={transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{...U}};
  const f=new THREE.Mesh(q,new THREE.ShaderMaterial({...add,vertexShader:'attribute vec4 p;uniform float uTime,uLamp;varying vec2 q;varying float s,L;void main(){q=position.xy;s=p.x*3.1+p.z;vec4 m=viewMatrix*vec4(p.xyz+vec3(0.,.42*p.w,0.),1.);L=-m.z;m.xy+=position.xy*(vec2(.75,.95)*p.w*(1.+uLamp*2.2));gl_Position=projectionMatrix*m;}',fragmentShader:'varying vec2 q;varying float s,L;uniform float uTime,uLamp;uniform sampler2D tN;void main(){vec2 u=q*(1.+uLamp*2.2);float n=texture2D(tN,vec2(u.x*.22+s,u.y*.20-uTime*.75+s)).b;float w=.42*(1.-clamp((u.y+.55)*.62,0.,1.))+.02;float fl=smoothstep(w+.12,w-.10,abs(u.x+(n-.5)*.55*(u.y+.6)))*smoothstep(-.72,-.45,u.y)*smoothstep(1.05,.1,u.y+(n-.5)*.9);float d=length(q);float hal=pow(max(0.,1.-d),2.6)*uLamp*(.85+.15*sin(uTime*9.+s*7.));vec3 c=fl*mix(vec3(6.,1.3,.15),vec3(8.,4.6,1.4),smoothstep(.4,.9,fl))*(.35+.65*max(uLamp,.4))+hal*vec3(1.15,.50,.14);gl_FragColor=vec4(c,1.);}'}));f.frustumCulled=false;f.renderOrder=4;scene.add(f);
  // بقع النور على الأرض بتمشي مع التضاريس
  const G=9,P=[],UV=[],I=[];L.forEach(l=>{const b0=P.length/3,r=8.5*l[3];for(let j=0;j<G;j++)for(let i=0;i<G;i++){const u=i/(G-1)*2-1,v=j/(G-1)*2-1,x=l[0]+u*r,z=l[2]+v*r;P.push(x,hAt(x,z)+.10,z);UV.push(u,v)}for(let j=0;j<G-1;j++)for(let i=0;i<G-1;i++){const a=b0+j*G+i;I.push(a,a+G,a+1,a+1,a+G,a+G+1)}});const gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.Float32BufferAttribute(P,3));gg.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));gg.setIndex(I);
  const pool=new THREE.Mesh(gg,new THREE.ShaderMaterial({...add,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4,vertexShader:'varying vec2 q;varying vec3 w;void main(){q=uv;w=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 q;varying vec3 w;uniform float uLamp,uTime;uniform sampler2D tN;void main(){float d=length(q);float a=pow(max(0.,1.-d),2.)*uLamp*uLamp*(.88+.12*sin(uTime*9.+w.x));gl_FragColor=vec4(vec3(.62,.27,.075)*a*(.6+.8*texture2D(tN,w.xz*.31).b),1.);}'}));pool.frustumCulled=false;pool.renderOrder=1;scene.add(pool)}
function buildRamps(scene){const L=[];for(const[x,z,a,h]of[[300,190,2.6,3.4],[-10,120,.6,5],[-180,60,2.2,4.4],[60,-120,-2,5],[560,-560,2.8,4],[660,300,-.6,4.2],[850,-560,.4,5.5],[-660,60,1.2,5],[-720,-150,-2.6,5.5],[-420,560,.9,4.6],[120,620,1.7,5],[-120,-640,-1.4,6]]){const l=12,w=7;let y=1e9;for(let q=-1;q<=1;q++)y=Math.min(y,hAt(x+Math.cos(a)*q*3,z-Math.sin(a)*q*3));y=Math.min(y,hAt(x-Math.sin(a)*6,z-Math.cos(a)*6));if(dAt(x,z)<14)continue;const o={x,z,y:y-.05,h,l,w,s:Math.sin(a),c:Math.cos(a),a};addRamp(o);L.push(o)}
  const P=[],I=[];const bx=(a,b)=>{const i=P.length/3;for(const p of[...a,...b])P.push(...p);for(const f of[[0,1,2,3],[7,6,5,4],[0,4,5,1],[1,5,6,2],[2,6,7,3],[3,7,4,0]])I.push(i+f[0],i+f[2],i+f[1],i+f[0],i+f[3],i+f[2])};const yF=f=>Math.pow((f+6)/12,1.25);
  for(let k=0;k<20;k++){const f0=-6+k*.6,f1=f0+.55;bx([[-3.5,yF(f0)-.02,f0],[3.5,yF(f0)-.02,f0],[3.5,yF(f1)-.02,f1],[-3.5,yF(f1)-.02,f1]],[[-3.5,yF(f0)-.05,f0],[3.5,yF(f0)-.05,f0],[3.5,yF(f1)-.05,f1],[-3.5,yF(f1)-.05,f1]])}for(const x of[-3.1,0,3.1])for(let k=1;k<6;k++){const f=-6+k*2.3,y=yF(f);bx([[x-.12,-.4,f-.12],[x+.12,-.4,f-.12],[x+.12,-.4,f+.12],[x-.12,-.4,f+.12]],[[x-.12,y-.04,f-.12],[x+.12,y-.04,f-.12],[x+.12,y-.04,f+.12],[x-.12,y-.04,f+.12]])}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);const n=g.toNonIndexed();n.computeVertexNormals();const m=patch(new THREE.MeshStandardMaterial({color:0x8a5a34,roughness:.86,side:THREE.DoubleSide}),{key:'ramp',f:'{float k=floor(vO.z/.6);diffuseColor.rgb*=.62+.7*texture2D(tN,vec2(vO.x*.12+k*.37,k*.17)).b;float s=step(.86,(vO.z+6.)/12.)*step(.5,fract((vO.x+vO.z)*.7));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.80,.10,.03),s*.9);}'});
  const im=new THREE.InstancedMesh(n,m,L.length),o=new THREE.Object3D();L.forEach((r,i)=>{o.position.set(r.x,r.y,r.z);o.rotation.y=r.a;o.scale.set(1,r.h,1);o.updateMatrix();im.setMatrixAt(i,o.matrix)});im.castShadow=im.receiveShadow=true;im.frustumCulled=false;scene.add(im)}
