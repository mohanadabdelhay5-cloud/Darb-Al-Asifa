// مخطط وسط البلد: شوارع متتبعة من خريطة OpenStreetMap (ODbL) بمقاسها الحقيقي، والصفر عند مسلة التحرير
import {THREE,R,rnd,lerp,clamp,smooth,mobile} from './kit.js';
export const X0=-1420,Z0=-730,C1=1.2,W=2016,H=960,CX=6000;
const P=L=>L.map(([x,y])=>[(x-575)*1.185,(y-639)*1.185]),P6=L=>L.map(([x,y])=>[(x-870)*2.37,(y-555)*2.37]);
export const TAH={x:0,z:0,r:31,R:47},TLT={x:262,z:-359,r:8,R:21},GZR={x:-839,z:107,r:13,R:29};
export const BR={a:[-402,51],b:[-806,102],w:12.5};
/* w: نص عرض الأسفلت، sw: الرصيف، dir: اتجاه واحد 1 أو -1 واتجاهين 2، k: شكل العمارات */
export const STREETS=[
 {n:'كورنيش النيل',w:13,sw:6,dir:2,L:3,p:P([[186,24],[192,90],[212,160],[232,270],[232,420],[240,560],[244,686],[238,790],[230,850],[226,1000]])},
 {n:'كوبري قصر النيل',w:9,sw:3.4,dir:2,L:2,br:1,p:[[-60,-1],...P([[400,650],[240,682]]),[-600,76],[-812,103]]},
 {n:'شارع التحرير',w:9,sw:4,dir:2,L:2,k:'N',p:[[-866,122],...P6([[430,655],[350,705],[290,735]])]},
 {n:'شارع ميريت باشا',w:11,sw:5,dir:2,L:3,p:P([[486,24],[480,98],[478,200],[470,300],[478,400],[495,470],[525,530],[548,590]])},
 {n:'شارع قصر العيني',w:10,sw:4.5,dir:2,L:2,k:'M',p:P([[600,672],[613,722],[600,790],[585,860],[574,1000]])},
 {n:'شارع طلعت حرب',w:6.6,sw:4,dir:-1,L:2,p:P([[602,612],[640,592],[700,520],[770,392],[796,336],[850,250],[905,170],[950,98],[985,24]])},
 {n:'شارع قصر النيل',w:6.6,sw:4,dir:1,L:2,p:P([[490,446],[560,420],[620,395],[740,348],[796,336],[860,310],[1000,250],[1110,210],[1200,170],[1280,140]])},
 {n:'شارع محمود بسيوني',w:6.6,sw:4,dir:-1,L:2,p:P([[482,222],[560,247],[640,275],[770,325],[796,336]])},
 {n:'شارع صبري أبو علم',w:6.6,sw:4,dir:-1,L:2,p:P([[796,336],[900,385],[1030,445],[1150,500],[1248,545],[1330,570],[1400,582]])},
 {n:'شارع شامبليون',w:5.4,sw:3,dir:1,L:1,p:P([[488,452],[525,400],[560,350],[640,240],[690,165],[750,98],[800,24]])},
 {n:'شارع البستان',w:6.6,sw:3.6,dir:-1,L:2,p:P([[500,468],[620,490],[700,520],[820,550],[900,570],[1085,565],[1248,545],[1400,526]])},
 {n:'شارع التحرير',w:6.6,sw:3.6,dir:1,L:2,p:P([[614,640],[730,615],[880,598],[1040,612],[1150,640],[1240,668],[1330,690]])},
 {n:'شارع محمد محمود',w:6.2,sw:3.6,dir:-1,L:2,p:P([[606,706],[740,725],[870,750],[1030,795],[1140,824],[1240,848],[1330,870]])},
 {n:'شارع شريف',w:7,sw:4,dir:-1,L:2,p:P([[1120,24],[1115,98],[1108,210],[1100,380],[1090,560],[1060,700],[1030,850],[1010,1000]])},
 {n:'شارع محمد فريد',w:6.6,sw:4,dir:1,L:2,p:P([[1266,24],[1262,98],[1255,380],[1248,545],[1240,668],[1238,850],[1236,1000]])},
 {n:'شارع رشدي',w:5.4,sw:3.2,dir:1,L:1,p:P([[1100,389],[1250,378],[1400,370]])},
 {n:'شارع الفلكي',w:4.6,sw:2.8,dir:-1,L:1,p:P([[968,424],[920,530],[886,640],[866,740],[850,860],[838,1000]])},
 {n:'شارع يوسف الجندي',w:4.6,sw:2.8,dir:1,L:1,p:P([[800,604],[782,740],[756,860],[740,1000]])},
 {n:'شارع عمر مكرم',w:6,sw:3.6,dir:2,L:1,p:P([[238,818],[355,846],[432,790],[532,688]])},
 {n:'شارع وسيم حسن',w:5.6,sw:3.4,dir:2,L:1,p:P([[232,420],[340,424],[482,427]])},
 {n:'ميدان عبد المنعم رياض',w:9,sw:4,dir:2,L:2,p:P([[222,240],[340,226],[430,236],[474,268]])},
 {n:'شارع الشريفين',w:4.2,sw:3.4,dir:0,L:0,p:P([[1034,232],[1016,330],[1008,436]])},
 {n:'شارع معروف',w:4.4,sw:2.6,dir:1,L:1,p:P([[720,98],[800,140],[880,186],[1000,236]])},
 {n:'كورنيش الجزيرة',w:7,sw:4.5,dir:2,L:2,k:'N',p:[...P6([[506,60],[505,200],[500,340],[512,420],[514,500]]),[-839,90]]},
 {n:'شارع البرج',w:5,sw:3,dir:2,L:1,k:'N',p:P6([[513,486],[450,489],[372,492]])},
 {n:'شارع متحف الجزيرة',w:5,sw:3,dir:2,L:1,k:'N',p:P6([[516,600],[440,590],[375,560],[352,500]])}];
const RING=(o,n)=>({n,w:(o.R-o.r)/2,sw:4,dir:1,L:o.r>20?2:1,ring:o,p:Array.from({length:49},(_,i)=>{const a=-i/48*Math.PI*2;return[o.x+Math.cos(a)*(o.R+o.r)/2,o.z+Math.sin(a)*(o.R+o.r)/2]})});
STREETS.push(RING(TAH,'ميدان التحرير'),RING(TLT,'ميدان طلعت حرب'),RING(GZR,'ميدان سعد زغلول'));
export const PLACES=[{n:'ميدان التحرير',x:52,z:42},{n:'المتحف المصري',x:-150,z:-205},{n:'ميدان طلعت حرب',x:236,z:-330},{n:'كوبري قصر النيل',x:-395,z:50},{n:'برج القاهرة',x:-1062,z:-162},{n:'الأوبرا',x:-985,z:200},{n:'كورنيش النيل',x:-400,z:-330},{n:'باب اللوق',x:360,z:-46},{n:'شارع شريف',x:628,z:-260}];
/* مناطق محجوزة للمعالم: مركز، نص عرض، نص طول، زاوية، ونوع الأرض (1 بلاط، 2 نجيل، 3 جزيرة) */
export const ZONES=[[-219,-384,62,78,0,1],[-60,72,66,40,0,1],[18,112,20,60,0,1],[-120,-385,42,120,0,1],[-70,-190,34,105,.3,2],[-300,-392,22,84,0,2],[-130,28,60,26,0,1],[-219,-288,68,24,0,2],[-52,142,72,46,0,1],[-166,143,34,30,0,1],[-318,-128,48,112,0,2],[-288,-14,40,30,0,1],[-130,-150,46,92,0,2],[-1102,-175,44,44,0,1],[-1126,205,70,52,0,1],[-880,-250,34,190,0,2],[-1010,-60,60,70,0,2],[-1200,-330,110,150,0,2],[-1010,-380,80,150,0,2],[72,172,22,70,.12,1],[-990,-180,240,560,0,2]];
const pw=(T,z)=>{let i=0;while(i<T.length-2&&z>T[i+1][0])i++;const a=T[i],b=T[i+1];return lerp(a[1],b[1],(z-a[0])/(b[0]-a[0]))};
const E_=[[-4000,-520],[-730,-472],[-641,-466],[-430,-437],[-260,-434],[0,-429],[250,-432],[422,-438],[4000,-520]],W_=[[-4000,-800],[-730,-746],[-486,-754],[-178,-758],[12,-768],[107,-792],[296,-877],[438,-983],[900,-1080],[4000,-1100]];
export const shoreE=z=>pw(E_,z),shoreW=z=>pw(W_,z),shoreD=(x,z)=>Math.max(x-shoreE(z),shoreW(z)-x);
export const brT=(x,z)=>{const dx=BR.b[0]-BR.a[0],dz=BR.b[1]-BR.a[1],l=dx*dx+dz*dz,t=((x-BR.a[0])*dx+(z-BR.a[1])*dz)/l;return[t,((x-BR.a[0])*dz-(z-BR.a[1])*dx)/Math.sqrt(l)]};
export const brY=t=>t<=0||t>=1?0:2.6*Math.pow(Math.sin(Math.PI*t),.8);
/* منحنى ناعم ومتقسم */
export function build(){
  for(const S of STREETS){const c=S.p.length>2&&!S.ring?new THREE.CatmullRomCurve3(S.p.map(q=>new THREE.Vector3(q[0],0,q[1])),false,'centripetal').getPoints(S.p.length*14).map(v=>[v.x,v.z]):S.p;const o=[];let L=0,d=0;o.push([...c[0],0]);for(let i=1;i<c.length;i++){const a=c[i-1],b=c[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]);while(d+4<=L+l){d+=4;const t=(d-L)/l;o.push([lerp(a[0],b[0],t),lerp(a[1],b[1],t),d])}L+=l}S.q=o;S.len=(o.length-1)*4;S.at=s=>{const n=S.q.length-1,f=clamp(s/4,0,n-.001),i=f|0,a=S.q[i],b=S.q[i+1],t=f-i,l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return{x:lerp(a[0],b[0],t),z:lerp(a[1],b[1],t),tx:(b[0]-a[0])/l,tz:(b[1]-a[1])/l}}}
  const D=new Float32Array(W*H).fill(20),SH=new Float32Array(W*H),ZN=new Uint8Array(W*H);
  for(const S of STREETS)for(let i=0;i<S.q.length-1;i++){const[ax,az]=S.q[i],[bx,bz]=S.q[i+1],r=S.w+18,dx=bx-ax,dz=bz-az,l=dx*dx+dz*dz||1;const i0=Math.max(0,((Math.min(ax,bx)-r-X0)/C1)|0),i1=Math.min(W-1,((Math.max(ax,bx)+r-X0)/C1)|0),j0=Math.max(0,((Math.min(az,bz)-r-Z0)/C1)|0),j1=Math.min(H-1,((Math.max(az,bz)+r-Z0)/C1)|0);
    for(let j=j0;j<=j1;j++)for(let k=i0;k<=i1;k++){const x=X0+k*C1-ax,z=Z0+j*C1-az,t=clamp((x*dx+z*dz)/l),d=Math.hypot(x-dx*t,z-dz*t)-S.w,q=j*W+k;if(d<D[q])D[q]=d}}
  for(const o of[TAH,TLT,GZR]){const n=Math.ceil(o.R/C1)+2,ci=Math.round((o.x-X0)/C1),cj=Math.round((o.z-Z0)/C1);for(let j=cj-n;j<=cj+n;j++)for(let i=ci-n;i<=ci+n;i++){const l=Math.hypot(X0+i*C1-o.x,Z0+j*C1-o.z);if(l<o.R){const q=j*W+i;D[q]=l<o.r+3?o.r-l:Math.min(D[q],Math.max(o.r-l,l-o.R));if(l<o.r)ZN[q]=o===TAH?3:o===GZR?2:1}}}
  for(const[x,z,a,b,r,k]of ZONES){const c=Math.cos(r),s=Math.sin(r),n=Math.hypot(a,b);for(let j=Math.max(0,((z-n-Z0)/C1)|0);j<Math.min(H,(z+n-Z0)/C1);j++)for(let i=Math.max(0,((x-n-X0)/C1)|0);i<Math.min(W,(x+n-X0)/C1);i++){const X=X0+i*C1-x,Z=Z0+j*C1-z;if(Math.abs(X*c-Z*s)<a&&Math.abs(X*s+Z*c)<b){const q=j*W+i;if(D[q]>0&&!ZN[q])ZN[q]=k}}}
  for(let j=0;j<H;j++){const z=Z0+j*C1,e=shoreE(z),w=shoreW(z);for(let i=0;i<W;i++){const x=X0+i*C1;SH[j*W+i]=Math.max(x-e,w-x)}}
  const bl=(A,x,z)=>{const a=clamp((x-X0)/C1,0,W-1.01),b=clamp((z-Z0)/C1,0,H-1.01),i=a|0,j=b|0,f=a-i,k=b-j,q=j*W+i;return lerp(lerp(A[q],A[q+1],f),lerp(A[q+W],A[q+W+1],f),k)},zn=(x,z)=>ZN[clamp(Math.round((z-Z0)/C1),0,H-1)*W+clamp(Math.round((x-X0)/C1),0,W-1)];
  const road=(x,z)=>bl(D,x,z);
  /* تقاطعات الشوارع */
  const nodes=[];for(let a=0;a<STREETS.length;a++)for(let b=a+1;b<STREETS.length;b++){const A=STREETS[a],B=STREETS[b];let m=1e9,u=0,v=0;for(const p of A.q)for(const q of B.q){const d=(p[0]-q[0])**2+(p[1]-q[1])**2;if(d<m){m=d;u=p[2];v=q[2]}}if(m<196){nodes.push([A,u,B,v]);(A.x=A.x||[]).push([u,B,v]);(B.x=B.x||[]).push([v,A,u])}}
  /* العمارات على حدود الشوارع */
  const OC=new Uint8Array(W*H),B=[];const fits=(x,z,c,s,hx,hz,rd)=>{for(let a=-hx;a<=hx+.01;a+=hx/Math.ceil(hx/1.5))for(let b=-hz;b<=hz+.01;b+=hz/Math.ceil(hz/1.5)){const X=x+a*c+b*s,Z=z-a*s+b*c;if(X<X0+4||X>X0+W*C1-4||Z<Z0+4||Z>Z0+H*C1-4)return false;const q=Math.round((Z-Z0)/C1)*W+Math.round((X-X0)/C1);if(OC[q]||ZN[q]||D[q]<rd||SH[q]<16)return false}return true},
    mark=(x,z,c,s,hx,hz)=>{for(let a=-hx;a<=hx;a+=.8)for(let b=-hz;b<=hz;b+=.8)OC[Math.round((z-a*s+b*c-Z0)/C1)*W+Math.round((x+a*c+b*s-X0)/C1)]=1};
  const add=(x,z,yaw,hx,hz,o)=>{const c=Math.cos(yaw),s=Math.sin(yaw);mark(x,z,c,s,hx+.4,hz+.4);B.push({x,z,yaw,c,s,hx,hz,...o})};
  /* عمارات ميدان طلعت حرب الدايرية */
  for(const a of[.38,1.47,2.55,3.62,4.62,5.72]){const x=TLT.x+Math.cos(a)*36,z=TLT.z+Math.sin(a)*36;if(road(x,z)>7.5)B.push({x,z,yaw:Math.PI/2-a+Math.PI,c:1,s:0,hx:9.5,hz:9.5,r:9.5,fl:6,k:'K',st:1}),mark(x,z,1,0,8,8)}
  for(const S of STREETS){if(S.br||S.ring||S.k==='N')continue;for(const sd of[1,-1]){let s=6;while(s<S.len-8){let ok=0;for(const[w,d]of[[rnd(22,30),rnd(15,20)],[rnd(15,20),rnd(12,15)],[11,11]]){const q=S.at(s+w/2),off=(S.w+S.sw+d/2)*sd,x=q.x+q.tz*off,z=q.z-q.tx*off,yaw=Math.atan2(-q.tz*sd,q.tx*sd),c=Math.cos(yaw),sn=Math.sin(yaw);if(fits(x,z,c,sn,w/2,d/2,Math.min(S.sw,3)-.4)){const east=x>-60&&z<330,K=S.k?S.k:east?(R()<.72?'K':'M'):'M';add(x,z,yaw,w/2,d/2,{k:K,fl:K==='K'?4+((R()*3.6)|0):x<-760?9+((R()*7)|0):5+((R()*8)|0),st:1,S});s+=w+.3;ok=1;break}}if(!ok)s+=3.5}}}
  /* قلب البلوكات */
  for(let z=Z0+14;z<Z0+H*C1-14;z+=9)for(let x=X0+14;x<X0+W*C1-14;x+=9){const q=Math.round((z-Z0)/C1)*W+Math.round((x-X0)/C1);if(OC[q]||ZN[q]||D[q]<9||SH[q]<20)continue;let n=B[0],m=1e9;for(const b of B){const d=(b.x-x)**2+(b.z-z)**2;if(d<m){m=d;n=b}}if(m>9000)continue;const w=rnd(6,10),d=rnd(6,9);if(fits(x,z,Math.cos(n.yaw),Math.sin(n.yaw),w,d,5))add(x,z,n.yaw,w,d,{k:'M',fl:3+((R()*6)|0),st:0})}
  return{D,SH,ZN,OC,B,road,shore:shoreD,zn,nodes,bl}}
/* صورة الخريطة */
export const MAP={x:-1200,z:-640,w:2120,h:1060};
export function mapCanvas(n=1400){const c=document.createElement('canvas');c.width=n;c.height=n*MAP.h/MAP.w;const x=c.getContext('2d'),k=n/MAP.w,X=v=>(v-MAP.x)*k,Y=v=>(v-MAP.z)*k;x.fillStyle='#b99c74';x.fillRect(0,0,c.width,c.height);x.fillStyle='#3f7f86';x.beginPath();for(let z=MAP.z;z<=MAP.z+MAP.h;z+=20)x.lineTo(X(shoreE(z)),Y(z));for(let z=MAP.z+MAP.h;z>=MAP.z;z-=20)x.lineTo(X(shoreW(z)),Y(z));x.fill();for(const[a,b,w,h,r,t]of ZONES){x.save();x.translate(X(a),Y(b));x.rotate(-r);x.fillStyle=t===2?'#6f8f4a':'#d6bf98';x.fillRect(-w*k,-h*k,2*w*k,2*h*k);x.restore()}x.lineCap=x.lineJoin='round';for(const p of[0,1])for(const S of STREETS){x.beginPath();S.p.forEach(q=>x.lineTo(X(q[0]),Y(q[1])));x.lineWidth=(S.w*2+(p?0:5))*k;x.strokeStyle=p?'#fff0d2':'#7a5a38';x.stroke()}x.fillStyle='#c9803f';x.beginPath();x.arc(X(0),Y(0),TAH.r*k,0,7);x.fill();return c}
