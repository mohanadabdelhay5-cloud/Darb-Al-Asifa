// الناس: أجسام MakeHuman بهدوم متفصلة ومتحاكية فيزيائيًا، وحركة متسجلة من بشر حقيقيين (CMU mocap)، هيكل ٢١ مفصل
import {THREE,U,Q,clamp,lerp,damp,patch,LO} from './kit.js';
import src from './assets/people.js';
const dec=(s,T)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new T(u.buffer)};
const NB=21,PAR=src.p,CL=src.a.c,CQ=dec(src.a.q,Int16Array),CH=dec(src.a.h,Int16Array),NR=LO?110:200,BT=new Float32Array(NR*NB*12);
const B={hips:0,spine:1,chest:2,neck:3,head:4,claL:5,upL:6,foL:7,haL:8,claR:9,upR:10,foR:11,haR:12,thL:13,shL:14,ftL:15,toL:16,thR:17,shR:18,ftR:19,toR:20},MIR=[0,1,2,3,4,9,10,11,12,5,6,7,8,17,18,19,20,13,14,15,16];
const tBo={value:null};let row=0,tick=0;
function boneTex(){if(!tBo.value){const t=new THREE.DataTexture(BT,NB*3,NR,THREE.RGBAFormat,THREE.FloatType);t.minFilter=t.magFilter=THREE.NearestFilter;t.generateMipmaps=false;tBo.value=t}}
/* ---- الحركة ---- */
const qa=new Float32Array(84),qb=new Float32Array(84),qc=new Float32Array(84),ha=[0,0,0],hb=[0,0,0],hc=[0,0,0];
function samp(o,h,n,t,once){const c=CL[n],N=c[1];t=once?clamp(t,0,N-1.001):((t%N)+N)%N;let i=Math.floor(t);const f=t-i,j=once?Math.min(i+1,N-1):(i+1)%N,a=(c[0]+i)*84,b=(c[0]+j)*84;
  for(let k=0;k<84;k+=4){let d=0;for(let m=0;m<4;m++)d+=CQ[a+k+m]*CQ[b+k+m];const s=d<0?-f:f;for(let m=0;m<4;m++)o[k+m]=(CQ[a+k+m]*(1-f)+CQ[b+k+m]*s)/32000}
  for(let m=0;m<3;m++)h[m]=(CH[(c[0]+i)*3+m]*(1-f)+CH[(c[0]+j)*3+m]*f)/8000}
const mix=(o,p,w,i0=0,i1=84)=>{for(let k=i0;k<i1;k+=4){const d=o[k]*p[k]+o[k+1]*p[k+1]+o[k+2]*p[k+2]+o[k+3]*p[k+3],s=d<0?-w:w;for(let m=0;m<4;m++)o[k+m]=o[k+m]*(1-w)+p[k+m]*s}};
/* o[k]=r*o[k] */
const pre=(o,b,x,y,z,w)=>{const k=b*4,X=o[k],Y=o[k+1],Z=o[k+2],W=o[k+3];o[k]=w*X+x*W+y*Z-z*Y;o[k+1]=w*Y-x*Z+y*W+z*X;o[k+2]=w*Z+x*Y-y*X+z*W;o[k+3]=w*W-x*X-y*Y-z*Z};
const ax=(o,b,x,y,z,a)=>{const s=Math.sin(a/2);pre(o,b,x*s,y*s,z*s,Math.cos(a/2))};
/* دراع من حركة تانية، منسوب للصدر */
function arm(o,n,t,w,side,mir,once){samp(qc,hc,n,t,once);const c=mir?-1:1,cx=qc[8],cy=qc[9]*c,cz=qc[10]*c,cw=qc[11];const L=side==='R'?[9,10,11,12]:[5,6,7,8];let X=o[8],Y=o[9],Z=o[10],W=o[11],l=Math.hypot(X,Y,Z,W);X/=l;Y/=l;Z/=l;W/=l;
  const ix=-cx,iy=-cy,iz=-cz,rx=W*ix+X*cw+Y*iz-Z*iy,ry=W*iy-X*iz+Y*cw+Z*ix,rz=W*iz+X*iy-Y*ix+Z*cw,rw=W*cw-X*ix-Y*iy-Z*iz;
  for(const b of L){const s=(mir?MIR[b]:b)*4,k=b*4;const q=[qc[s],qc[s+1]*c,qc[s+2]*c,qc[s+3]],p=[rw*q[0]+rx*q[3]+ry*q[2]-rz*q[1],rw*q[1]-rx*q[2]+ry*q[3]+rz*q[0],rw*q[2]+rx*q[1]-ry*q[0]+rz*q[3],rw*q[3]-rx*q[0]-ry*q[1]-rz*q[2]];const d=o[k]*p[0]+o[k+1]*p[1]+o[k+2]*p[2]+o[k+3]*p[3],s_=d<0?-w:w;for(let m=0;m<4;m++)o[k+m]=o[k+m]*(1-w)+p[m]*s_}}
const LOC={walk:1,walk2:1,walkw:1,slow:1,brisk:1,jog:1,run:1};
function pick(b){const m=b.st||'idle',p=b.ph,w=b.k==='woman',v=b.v/b.s;
  if(m==='walk'||m==='run'||m==='lead'){if(v>2.95||m==='run'&&v>2.6)return'run';if(v>2.35)return'jog';if(v>1.75)return'brisk';if(w)return v>1.3?'walk2':'walkw';return p%3<1?'slow':p%3<2?'walk':'walk2'}
  return{idle:'idle',talk:p%5<2?'talk':p%5<3.4?'talk2':p%5<4?'laugh':'talk',cheer:p%3<1?'laugh':'idle',wave:'wave',sit:'floor',squat:'squat',pet:'squat',chair:p%2>1?'sit':'sit2',ride:'sit',jump:'jump',eat:'eat',dance:'dance'}[m]||'idle'}
const J0=src.a.hy;
function solve(b,J,dt,look,nod){const A=b.an||(b.an={c:null,t:0,p:null,pt:0,m:1,T:b.ph}),n=pick(b),k=J[1]/J0;A.T+=dt;
  if(n!==A.c){const L=LOC[n]&&LOC[A.c];A.p=A.c;A.pt=A.t;A.t=L?A.t/CL[A.c][1]*CL[n][1]:n==='jump'?0:b.ph*37%CL[n][1];A.c=n;A.m=A.p?0:1}
  const rate=c=>LOC[c]?30*clamp(b.v/b.s/(CL[c][2]*k),.35,2.1):c==='squat'?9:c==='idle'?22:c==='jump'?34:30,st=b.st;
  A.t+=dt*rate(A.c);samp(qa,ha,A.c,A.t,A.c==='jump');
  if(A.m<1){A.m=Math.min(1,A.m+dt*(st==='jump'?9:4.2));if(A.m<1){A.pt+=dt*rate(A.p);samp(qb,hb,A.p,A.pt,A.p==='jump');const w=1-A.m*A.m*(3-2*A.m);mix(qa,qb,w);for(let i=0;i<3;i++)ha[i]=ha[i]*(1-w)+hb[i]*w}}
  const T=A.T,S=Math.sin;let lift=0;
  /* طبقات فوق الحركة الأساسية */
  A.a=lerp(A.a||0,st==='cheer'?1:0,damp(6,dt));if(A.a>.02&&b.ph%3>=1){arm(qa,'wave',T*34,A.a,'R');if(b.ph%2<1.2)arm(qa,'wave',T*31+9,A.a,'L',1);const j=Math.max(0,S(T*7));lift=j*j*.07*A.a*(b.ph%4<2?1:.15)}
  A.d=lerp(A.d||0,b.tea&&(st==='sit'||st==='chair'||st==='squat')?1:0,damp(3,dt));if(A.d>.02)arm(qa,'drink',T*24,A.d,'R');
  if(st==='ride'){ax(qa,13,0,0,1,.42);ax(qa,14,0,0,1,.18);ax(qa,17,0,0,1,-.42);ax(qa,18,0,0,1,-.18)}
  if(A.c==='sit'||A.c==='sit2'){const w=A.m*(b.ph%2>1.2?.22:.40);for(let i=1;i<13;i++)ax(qa,i,1,0,0,-w);ax(qa,4,1,0,0,w*.7+.1)}
  ax(qa,4,1,0,0,-.20);ax(qa,3,1,0,0,-.09);
  /* النفس والبصة */
  const br=S(T*1.5)*.012;ax(qa,2,1,0,0,-br);A.l=lerp(A.l||0,look,damp(4.5,dt));A.n=lerp(A.n||0,nod,damp(4,dt));if(st!=='dance'&&st!=='run'){ax(qa,4,0,1,0,A.l*.62);ax(qa,3,0,1,0,A.l*.30);ax(qa,2,0,1,0,A.l*.08);ax(qa,4,1,0,0,A.n)}
  /* ميل مع اللفة */
  const yr=dt>0?clamp(Math.atan2(S(b.yaw-(A.y??b.yaw)),Math.cos(b.yaw-(A.y??b.yaw)))/dt,-3,3):0;A.y=b.yaw;A.r=lerp(A.r||0,-yr*b.v*.018,damp(5,dt));
  const M=b.M,P=A.P||(A.P=new Float32Array(63)),cr=Math.cos(A.r),sr=S(A.r);
  for(let i=0;i<NB;i++){const q=i*4;let x=qa[q],y=qa[q+1],z=qa[q+2],w=qa[q+3];const l=1/Math.hypot(x,y,z,w);x*=l;y*=l;z*=l;w*=l;const o=i*12,j=i*3;
    const a=1-2*(y*y+z*z),b_=2*(x*y-z*w),c=2*(x*z+y*w),d=2*(x*y+z*w),e=1-2*(x*x+z*z),f=2*(y*z-x*w),g=2*(x*z-y*w),h=2*(y*z+x*w),r=1-2*(x*x+y*y);
    if(i){const p=PAR[i],u=p*12,X=J[j]-J[p*3],Y=J[j+1]-J[p*3+1],Z=J[j+2]-J[p*3+2];P[j]=P[p*3]+M[u]*X+M[u+1]*Y+M[u+2]*Z;P[j+1]=P[p*3+1]+M[u+4]*X+M[u+5]*Y+M[u+6]*Z;P[j+2]=P[p*3+2]+M[u+8]*X+M[u+9]*Y+M[u+10]*Z}else{P[0]=ha[0]*k;P[1]=ha[1]*k+lift;P[2]=ha[2]*k}
    M[o]=a;M[o+1]=b_;M[o+2]=c;M[o+4]=d;M[o+5]=e;M[o+6]=f;M[o+8]=g;M[o+9]=h;M[o+10]=r}
  for(let i=0;i<NB;i++){const o=i*12,j=i*3;for(let r=0;r<3;r++)M[o+r*4+3]=P[j+r]-(M[o+r*4]*J[j]+M[o+r*4+1]*J[j+1]+M[o+r*4+2]*J[j+2]);
    if(Math.abs(A.r)>.002)for(let c=0;c<4;c++){const X=M[o+c],Y=M[o+4+c];M[o+c]=X*cr-Y*sr;M[o+4+c]=X*sr+Y*cr}}}
/* ---- الرسم ---- */
const VP=`attribute vec4 s_,w_,iP,iQ,c0,c1,c2;attribute vec2 u_,e_;uniform highp sampler2D tBo;uniform vec3 uJh,uJp;varying vec4 vC0,vC1,vC2,vF;varying vec3 vNR;varying vec2 vU;varying float vM,vA2,vS;
vec4 fcd(float q){return vec4(mod(q,16.)/15.,mod(floor(q/16.),16.)/15.,mod(floor(q/256.),16.)/15.,mod(floor(q/4096.),16.)/15.);}
float sq(float x){return x*x;}
vec3 mor(vec3 p){float hw=dot(w_,vec4(equal(ivec4(s_+.5),ivec4(4))))+dot(w_,vec4(equal(ivec4(s_+.5),ivec4(3))))*.35,aw=dot(w_,vec4(greaterThan(s_,vec4(4.5)))*vec4(lessThan(s_,vec4(12.5))));vec4 f=vec4(fract(iQ.z*7.13),fract(iQ.z*3.71),fract(iQ.z*11.9),fract(iQ.z*5.37))*2.-1.;vec3 q=p-uJh;
  float jw=smoothstep(.015,-.05,q.y),fr=smoothstep(.05,.085,q.z);q.x*=1.+hw*(f.x*.045+f.y*jw*.085);q.y*=1.+hw*f.w*.035;q.z+=hw*fr*f.z*.0065*exp(-(q.x*q.x)/.00028-sq((q.y+.004)/.024));q.y+=hw*fr*f.y*.003*exp(-sq((q.y-.05)/.012));q.z+=hw*fr*f.x*.004*jw;
  q*=1.+hw*max(0.,.82-iQ.x)*.9;p=q+uJh;
  float by=p.y-uJp.y,k=exp(-sq((by-.10)/.19))*(1.-aw)*(1.-hw)*c2.w;p.x*=1.+k*.07;p.z+=k*(p.z>0.?.075:.012)*smoothstep(-.02,.09,abs(p.z));return p;}
mat4 skn(){int r=int(iQ.y+.5);vec4 a=vec4(0.),b=vec4(0.),c=vec4(0.);for(int i=0;i<4;i++){float w=w_[i];if(w<.004)continue;int j=int(s_[i]+.5)*3;a+=texelFetch(tBo,ivec2(j,r),0)*w;b+=texelFetch(tBo,ivec2(j+1,r),0)*w;c+=texelFetch(tBo,ivec2(j+2,r),0)*w;}return transpose(mat4(a,b,c,vec4(0.,0.,0.,1.)));}
vec3 yw(vec3 p){float c=cos(iP.w),s=sin(iP.w);return vec3(p.x*c+p.z*s,p.y,-p.x*s+p.z*c);}
`;
const V=(ty)=>`{vec3 r_=mor(position);vec4 q_=skn()*vec4(r_,1.);
#if ${ty>=2?1:0}
float hm=e_.x*255./30.;if(hm>.5&&hm<1.5){float d_=max(0.,uJp.y-.10-position.y);q_.xyz+=normal*d_*(.012+.030*min(iQ.w,3.))*sin(position.x*19.+position.z*13.+position.y*5.+uTime*(3.+iQ.w*3.2)+iP.w);}
#endif
transformed=yw(q_.xyz*iQ.x)+iP.xyz;}
`;
const F=ty=>`{int M=int(vM+.5);vec3 nR=normalize(vNR),t=tri3(vO*5.,nR),t2=tri3(vO*21.,nR);vec3 b=vec3(.5);float dc=length(vViewPosition),nr1=exp(-dc*.35),far_=smoothstep(26.,7.,dc);
  if(M>0&&M<7){vec4 g=texture2D(tG,vU);vec3 n0=normalize(g.xyz*2.-1.),nP=normalize(vWN),v=cross(nR,nP);float c=dot(nR,nP);n0=c>-.9?n0*c+cross(v,n0)+v*dot(v,n0)/(1.+c):nP;
    if(M!=5){vec3 w=(t2-.5)*.17*far_+(t-.5)*.14;n0+=w;}normal=normalize(mat3(viewMatrix)*n0)*faceDirection;}
  float wv=.93+.14*t2.r*far_;
  if(M==1){b=vC0.rgb;float s=floor(vC0.a+.5),L=max(b.r,max(b.g,b.b));vec3 b2=L>.35?b*.42:b*1.9+.07;
#if ${ty}==0
    if(s==1.)b=mix(b,b2,smoothstep(.40,.46,abs(fract(vO.x*26.)-.5)));else if(s==2.){float px=smoothstep(.30,.34,abs(fract(vO.x*11.+.5)-.5)),py=smoothstep(.30,.34,abs(fract(vO.y*11.)-.5));b=mix(b,b2,px*.45+py*.45);b=mix(b,vec3(.75,.72,.66),smoothstep(.47,.48,abs(fract(vO.x*11.)-.5))*.5+smoothstep(.47,.48,abs(fract(vO.y*11.+.5)-.5))*.5);}
    float fr=step(0.,vO.z)*step(vO.y,uJp.x),pk=smoothstep(.0165,.0150,abs(vO.x-.004))*fr,ed=smoothstep(.0022,.0,abs(abs(vO.x-.004)-.0155))*fr;b*=1.-.05*pk;b*=1.-.45*ed;float bt=length(vec2(vO.x-.004,(fract(vO.y*11.)-.5)/11.));b=mix(b,vec3(.80,.78,.72),fr*smoothstep(.0056,.0046,bt));b*=1.-.5*fr*smoothstep(.0022,.0012,bt);
    float pk2=step(0.,vO.z)*step(abs(vO.y-uJp.x+.185),.055),pd=max(abs(vO.x-.088)-.046,abs(vO.y-uJp.x+.185)-.055);b*=1.-.38*step(0.,vO.z)*smoothstep(.0020,.0,abs(pd));
#elif ${ty}==1
    if(s==1.)b=mix(b,b2,step(.5,fract(vO.y*13.)));else if(s==2.)b=mix(b,b2,smoothstep(.0,.004,vO.y-uJp.x+.21)*smoothstep(.0,.004,uJp.x-.10-vO.y));else if(s==3.){vec2 q=vec2(vO.x,vO.y-uJp.x+.20)/.085;float r=length(q),a=atan(q.y,q.x);float m=step(0.,vO.z)*(smoothstep(1.,.97,r)*smoothstep(.86,.89,r)+smoothstep(.62+.16*cos(a*5.),.60+.16*cos(a*5.),r));b=mix(b,b2+.1,min(m,1.)*.9*(.75+.5*t.r));}
#elif ${ty}==2
    if(s==1.)b=mix(b,b*.55,smoothstep(.36,.42,abs(fract(vO.x*30.+floor(vO.z*4.)*.0)-.5))*.8);
    float fr=step(0.,vO.z)*step(uJp.x-.40,vO.y),pk=smoothstep(.024,.022,abs(vO.x))*fr,ed=smoothstep(.0025,.0,abs(abs(vO.x)-.0225))*fr;b*=1.-.06*pk-.40*ed;float bt=length(vec2(vO.x,(fract(vO.y*12.)-.5)/12.));b=mix(b,vec3(.72,.66,.52),fr*smoothstep(.0055,.0045,bt));b*=1.-.3*smoothstep(.0035,.0,abs(length(vO-vec3(0.,uJp.x+.03,.03))-.118));
    b*=mix(vec3(.78,.68,.55),vec3(1.),smoothstep(.0,.45,vO.y+(t.g-.5)*.30));
#else
    if(s==1.){vec2 q=fract(vO.xy*vec2(16.,16.)+vec2(floor(vO.y*16.)*.5,0.))-.5;b=mix(b,b2+vec3(.12,.05,.05),smoothstep(.20,.15,length(q)+.05*sin(atan(q.y,q.x)*5.)));}else if(s==2.)b=mix(b,b2+vec3(.18,.13,.05),smoothstep(.012,.006,abs(abs(vO.y-.13)-.014))+smoothstep(.010,.004,abs(vO.y-.17)));
#endif
    b*=wv*(.88+.24*t.r);roughnessFactor=.90;}
  else if(M==2){b=vC2.rgb;float jn=step(vC2.b*.9,vC2.r)<.5?1.:0.;b*=mix(1.,.86+.40*smoothstep(.30,.80,t.r)*smoothstep(.32,.0,abs(abs(vO.x)-.10))*step(0.,vO.z),jn);b*=.84+.30*t2.g*far_*(.4+.6*jn);float sm=smoothstep(.0022,.0,abs(vO.z-.012+.0*vO.y))*step(.12,abs(vO.x));b*=1.-.35*sm;b*=mix(vec3(.72,.62,.52),vec3(1.),smoothstep(-.02,.22,vO.y+(t.g-.5)*.12));roughnessFactor=.86;}
  else if(M==3){float so=smoothstep(.024,.021,vO.y);b=fract(vC1.a*7.)<.5?vec3(.055,.040,.030):fract(vC1.a*7.)<.8?vec3(.02):vec3(.55,.54,.52);b=mix(b,fract(vC1.a*7.)<.8?vec3(.03):vec3(.62),so);b*=.8+.4*t.r;b=mix(b,vec3(.42,.33,.24),.22*(1.-smoothstep(.0,.05,vO.y)));roughnessFactor=mix(.42,.8,so);}
  else if(M==4){b=vC1.rgb*wv*(.92+.16*t.r);roughnessFactor=.80;}
  else if(M==5){vec3 q=vO-uJh-vec3(0.,.03,-.02);float an=atan(q.x,q.z);float n0=texture2D(tN,vec2(an*3.2,q.y*3.+an*.4)).r,n1=texture2D(tN,vec2(an*9.,q.y*5.)).g;vec3 hc=mix(vec3(.016,.011,.009),vec3(.36,.345,.33),vF.y);vec3 c3=tri3(q*34.,nR),c4=tri3(q*90.,nR);float cu=c3.r*.6+c4.g*.4;if(vA2<.10+.85*(c4.r*.55+c3.b*.45)*far_)discard;b=hc*(.35+1.1*cu+.35*n0);normal=normalize(normal+mat3(viewMatrix)*((c3-.5)*1.0+(c4-.5)*.9)*far_);roughnessFactor=.72;}
  else if(M==6){b=vC1.rgb*wv*(.90+.2*t.r);
#if ${ty}==2
    b*=.94+.06*sin(vO.y*420.)*far_;
#endif
    roughnessFactor=.92;}
  else if(M==7){vec2 d=(vU-.5)*2.;float r0=length(d),ir=smoothstep(.50,.475,r0),pu=smoothstep(.185,.165,r0),an=atan(d.y,d.x);vec3 ic=mix(vec3(.045,.021,.010),vec3(.15,.075,.030),fract(vC1.a*11.))*(.65+.6*texture2D(tN,vec2(an*1.6,r0*.5)).b);ic*=1.-.65*smoothstep(.36,.50,r0);b=mix(vec3(.60,.54,.48),vec3(.50,.28,.22),smoothstep(.55,.95,abs(d.x))*.5);b=mix(b,ic,ir);b=mix(b,vec3(.004),pu*ir);b*=smoothstep(.70,.10,d.y)*.72+.28;roughnessFactor=.06;}
  else{vec2 fu=vec2(vU.x*.5,vU.y);vec3 a=texture2D(tF,fu).rgb,a2=texture2D(tF,fu+vec2(.5,0.)).rgb;
    vec3 sk=vC1.a<.5?mix(vec3(.185,.112,.075),vec3(.345,.225,.160),vC1.a*2.):mix(vec3(.345,.225,.160),vec3(.49,.350,.265),vC1.a*2.-1.);b=sk*(.30+a.r*.90);b*=mix(1.,a2.r*1.9+.05,vF.x*.7);b=mix(b,b*vec3(1.07,.82,.77),a.g*.55);b=mix(b,sk*vec3(.95,.60,.52)*a.r,smoothstep(.75,.95,a.g)*.55);
    vec3 hc=mix(vec3(.022,.016,.013),vec3(.40,.385,.37),vF.y*(.65+.7*t2.r));float hd=step(uJh.y-.05,vO.y);
#if ${ty<=2?1:0}
    b=mix(b,hc*1.15,a2.g*hd*.94);
#endif
    float bd=a.b*vF.z*hd,hr=texture2D(tN,vec2(vU.x*9.,vU.y*4.5)).b;b=mix(b,hc*(.7+.9*hr),clamp(smoothstep(.05,.95,bd)*1.15*(.55+.6*hr),0.,.90));
    roughnessFactor=mix(.52,.38,smoothstep(.75,.95,a.g))+.10*(1.-a.r)+.25*bd;
    vec2 px=vec2(.0009,.0018);float h0=a2.b,hx=texture2D(tF,fu+vec2(.5+px.x,0.)).b-h0,hy=texture2D(tF,fu+vec2(.5,px.y)).b-h0;vec3 tx=normalize(cross(vec3(0.,1.,0.),normalize(vWN)+vec3(1e-4)));normal=normalize(normal-(viewMatrix*vec4(tx*hx+vec3(0.,1.,0.)*hy,0.)).xyz*.75*nr1);}
  if(uWet>.01&&M>0&&M<7)b*=1.-.38*uWet*(.6+.4*smoothstep(.3,.9,vNR.y+.4));
  diffuseColor.rgb=b;}`;
const FL='{if(vW.x>3000.){vec3 id_=reflectedLight.indirectDiffuse;vec3 L_=vec3(.3,.55,.15);reflectedLight.indirectDiffuse=mix(id_,diffuseColor.rgb*dot(id_,L_)/max(.004,dot(diffuseColor.rgb,L_)),.62);}float a=abs(vM-5.)<.5?.85:mix(1.,vA2,uAO);reflectedLight.indirectDiffuse*=a;reflectedLight.indirectSpecular*=a*a;reflectedLight.directDiffuse*=mix(1.,a,.45);}';
const E=`{float nl=dot(normalize(vWN),uSun),vv=abs(dot(normalize(vWN),V_));if(vM<.5){outgoingLight+=diffuseColor.rgb*vec3(1.,.34,.20)*uSunC*.022*smoothstep(-.35,.05,nl)*smoothstep(.45,.0,nl)*gSun*uSSS;outgoingLight+=diffuseColor.rgb*vec3(1.,.70,.55)*uSunC*.016*pow(clamp(1.-vv,0.,1.),3.)*gSun*uSSS;}else if(vM<6.5&&abs(vM-3.)>.5&&abs(vM-5.)>.5){float bk=pow(max(0.,dot(-V_,uSun)),2.);outgoingLight+=diffuseColor.rgb*uSunC*(.085*max(0.,.55-vv)+.05*bk)*gSun*uSSS;}
  if(vW.x>3000.)outgoingLight+=diffuseColor.rgb*vec3(1.,.66,.36)*uNight*.20;}`;
const TY={m1:0,m2:1,g1:2,g2:2,w1:3,w2:3};
export class Person{constructor(scene,name,n,tF,o={}){boneTex();const S=src.k[name],ty=TY[name],J=this.J=S.j,tG={value:new THREE.DataTexture(new Uint8Array([128,128,255,255]),1,1)};tG.value.needsUpdate=true;new THREE.TextureLoader().load('./assets/n_'+name+'.webp',t=>{t.anisotropy=Math.min(4,Q.aniso);tG.value=t});
    this.max=o.max||(LO?120:220);this.near=o.near||(LO?8:20);this.person=1;const u={tBo,tF,tG,uJh:{value:new THREE.Vector3(...J.slice(12,15))},uJp:{value:new THREE.Vector3(J[10]-.012,J[1],0)}};
    const m=patch(new THREE.MeshStandardMaterial({color:0xffffff,roughness:.88,side:THREE.DoubleSide}),{key:'pp'+ty,vp:VP,vn:`{objectNormal=yw(mat3(skn())*normal);vC0=c0;vC1=c1;vC2=c2;vNR=normal;vU=u_;vM=floor(e_.x*255./30.+.5);vA2=e_.y;vF=fcd(floor(c1.w));vC1.a=fract(c1.w);vS=iQ.w;}\n`,v:V(ty),u,fp:'uniform sampler2D tF,tG;uniform vec3 uJh,uJp;uniform float uNight;varying vec4 vC0,vC1,vC2,vF;varying vec3 vNR;varying vec2 vU;varying float vM,vA2,vS;\n',f:F(ty),l:FL,e:E});
    const d=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});d.onBeforeCompile=s=>{Object.assign(s.uniforms,U,u);s.vertexShader='uniform float uTime;\n'+VP+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+V(ty))};d.customProgramCacheKey=()=>'pd'+(ty>=2);
    this.L=S.l.map(s=>{const g=new THREE.InstancedBufferGeometry(),A={},p=dec(s.p,Int16Array),f=new Float32Array(p.length);for(let i=0;i<p.length;i++)f[i]=p[i]/16000;const at=(k,a,z,nm)=>g.setAttribute(k,new THREE.BufferAttribute(a,z,nm));at('position',f,3);at('normal',dec(s.n,Int8Array),3,true);at('u_',dec(s.u,Uint16Array),2,true);at('e_',dec(s.e,Uint8Array),2,true);at('s_',dec(s.s,Uint8Array),4,false);at('w_',dec(s.w,Uint8Array),4,true);g.setIndex(new THREE.BufferAttribute(dec(s.i,Uint16Array),1));
      for(const k of['iP','iQ','c0','c1','c2']){const a=new THREE.InstancedBufferAttribute(new Float32Array(n*4),4);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute(k,a);A[k]=a}g.instanceCount=0;const q=new THREE.Mesh(g,m);q.frustumCulled=false;q.castShadow=q.receiveShadow=true;q.customDepthMaterial=d;q.visible=false;scene.add(q);return{q,g,A,n:0}});this.cap=n}
  begin(){this.L.forEach(l=>l.n=0)}
  put(b,d,dt=.016){const l=this.L[d<this.near?0:1];if(l.n>=this.cap||row>=NR)return;if(!b.M)b.M=new Float32Array(NB*12);b.dA=Math.min(.2,(b.dA||0)+dt);if(d<28||!b.an||(tick+(b.ph*8|0))%(d<70?2:4)===0){solve(b,this.J,b.dA,b.q[2],b.q[3]);b.dA=0}
    BT.set(b.M,row*NB*12);const i=l.n++*4,A=l.A;A.iP.array.set([b.x,b.y,b.z,b.yaw],i);A.iQ.array.set([b.s,row++,b.ph,b.v],i);A.c0.array.set(b.c0,i);A.c1.array.set(b.c1,i);A.c2.array.set(b.c2,i)}
  end(){for(const l of this.L){l.q.visible=l.n>0;l.g.instanceCount=l.n;if(l.n)for(const k in l.A){const a=l.A[k];a.clearUpdateRanges();a.addUpdateRange(0,l.n*4);a.needsUpdate=true}}}}
export const frame0=()=>{row=0;tick++},frame1=()=>{if(row)tBo.value.needsUpdate=true};
/* شكل كل واحد: موديل ولون هدوم وبشرة وسن ودقن وجسم */
const pk=(R,A)=>A[(R()*A.length)|0];
export function outfit(b,R,own){const r=()=>.86+R()*.24,kid=b.s<.82,old=!kid&&R()<(b.k==='man'?.38:.16);
  const RO=[[.78,.77,.72],[.80,.79,.76],[.36,.43,.50],[.44,.46,.47],[.20,.27,.35],[.52,.57,.58],[.30,.24,.19],[.70,.72,.73]],SH=[[.62,.66,.70],[.70,.69,.66],[.12,.20,.34],[.40,.09,.08],[.16,.24,.19],[.34,.44,.56],[.24,.30,.40],[.09,.09,.10],[.45,.42,.38]],TE=[[.09,.09,.10],[.70,.70,.68],[.42,.07,.06],[.08,.17,.30],[.20,.28,.20],[.62,.42,.10],[.38,.38,.40],[.10,.28,.30]],TU=[[.30,.07,.12],[.08,.18,.24],[.42,.30,.22],[.16,.10,.20],[.22,.30,.24],[.50,.40,.36],[.10,.10,.12]],AB=[[.030,.030,.034],[.032,.030,.036],[.10,.07,.06],[.07,.09,.13],[.16,.08,.10]],HI=[[.05,.05,.055],[.60,.60,.62],[.34,.12,.16],[.18,.27,.32],[.52,.34,.44],[.72,.70,.66],[.22,.13,.09],[.12,.16,.26]],PA=[[.075,.115,.20],[.055,.08,.13],[.14,.20,.29],[.035,.035,.04],[.26,.22,.16],[.12,.12,.13]];
  const m=b.kk=b.k==='man'?(old&&R()<.75?'g1':'g2'):b.k==='woman'?(R()<.55?'w1':'w2'):R()<.55?'m1':'m2';let top=pk(R,{m1:SH,m2:TE,g1:RO,g2:RO,w1:TU,w2:AB}[m]),pt=m==='m1'?pk(R,[0,0,1,2]):m==='m2'?pk(R,[0,0,1,2,3]):m[0]==='g'?(R()<.3?1:0):R()<.35?1+(R()*2|0):0,hd=m[0]==='w'?pk(R,HI):m[0]==='g'?pk(R,[[.80,.79,.75],[.78,.76,.70],[.80,.80,.78]]):[.5,.5,.5],pn=pk(R,PA),f=x=>Math.round(clamp(x)*15);
  if(own){top=own.c0;hd=own.c1;pt=own.c0[3]||0;pn=own.c2||pn;b.kk=own.kk||m}
  const v=r(),age=kid?0:old?.6+R()*.4:R()*.3,gr=old?.45+R()*.55:R()<.12?.3:0,bd=kid||b.k==='woman'?0:old?.45+R()*.55:R()<.3?0:.2+R()*.6,sk=own?.55:clamp(.12+R()*.80,0,.98);
  b.c0=[top[0]*v,top[1]*v,top[2]*v,pt];b.c1=[hd[0],hd[1],hd[2],f(age)+16*f(gr)+256*f(bd)+sk*.999];b.c2=[pn[0],pn[1],pn[2],own?0:kid?-.2:clamp(R()*1.5-.5+(old?.35:0),-.3,1.1)]}
