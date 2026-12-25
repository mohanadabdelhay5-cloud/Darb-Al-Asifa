// الناس والحيوانات: مفاصل حقيقية بتتحسب على الكارت، وكل واحد له دماغ بسيطة بترد على العربية والعاصفة
import {THREE,U,Q,R,rnd,lerp,clamp,smooth,damp,patch,LO} from './kit.js';
import {hAt,dAt,TRACKS,lakeE,rockCols,zW} from './world.js';
import src from './assets/beings.js';
const dec=(s,T)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new T(u.buffer)};
const geo=o=>{const g=new THREE.InstancedBufferGeometry(),p=dec(o.p,Int16Array),f=new Float32Array(p.length);for(let i=0;i<p.length;i++)f[i]=p[i]/8000;g.setAttribute('position',new THREE.BufferAttribute(f,3));g.setAttribute('normal',new THREE.BufferAttribute(dec(o.n,Int8Array),3,true));g.setAttribute('w',new THREE.BufferAttribute(dec(o.w,Uint8Array),4,true));g.setAttribute('e',new THREE.BufferAttribute(dec(o.e,Uint8Array),4,true));if(o.u){g.setAttribute('u',new THREE.BufferAttribute(dec(o.u,Uint16Array),4,true));g.setAttribute('m1',new THREE.BufferAttribute(dec(o.a,Int8Array),3,true));g.setAttribute('m2',new THREE.BufferAttribute(dec(o.c,Int8Array),3,true))}g.setIndex(new THREE.BufferAttribute(dec(o.i,Uint16Array),1));return g};
/* الوضع كله في 5 أرقام رباعية لكل واحد */
const RX='vec3 rx(vec3 p,vec3 c,float a){float s=sin(a),k=cos(a);p-=c;return vec3(p.x,p.y*k-p.z*s,p.y*s+p.z*k)+c;}vec3 rz(vec3 p,vec3 c,float a){float s=sin(a),k=cos(a);p-=c;return vec3(p.x*k-p.y*s,p.x*s+p.y*k,p.z)+c;}vec3 ry(vec3 p,vec3 c,float a){float s=sin(a),k=cos(a);p-=c;return vec3(p.x*k+p.z*s,p.y,-p.x*s+p.z*k)+c;}\n';
const VP='attribute vec4 w,e,iP,iQ,p0,p1,p2,p3,c0,c1;varying vec4 vC0,vC1;varying float vM,vA2;\n'+RX;
/* p0: ارتفاع، ميل، رقبة جنب، رقبة قدام | p1: كتف شمال وكوعه | p2: كتف يمين وكوعه | p3: فخد وركبة لكل رجل */
const HUM=`vec3 bend(vec3 p){vec3 o=p;float a=w.z+w.w,sx=w.z>w.w?1.:-1.;
  if(a>.01){vec4 A=sx>0.?p1:p2;vec3 S=vec3(.165*sx,1.405,0.),L=vec3(.262*sx,1.135,-.012);float k=smoothstep(1.185,1.085,p.y);vec3 q=rx(p,L,-A.w*k);q=rz(q,S,A.y*sx);q=rx(q,S,-A.x);q=ry(q,S,A.z*sx);p=mix(p,q,a);}
  p=mix(p,ry(rx(p,vec3(0.,1.49,-.01),p0.w),vec3(0.,1.49,-.01),p0.z),e.x);
  float t=smoothstep(.86,1.12,o.y)+a*(1.-smoothstep(.86,1.12,o.y));p=mix(p,ry(rx(p,vec3(0.,.95,0.),p0.y),vec3(0.),iQ.z),clamp(t,0.,1.));
  vec3 l=p,r=p;float kn=smoothstep(.60,.42,o.y),hp=smoothstep(1.02,.84,o.y);
  if(w.x>.01){l=rx(o,vec3(.09,.50,.02),p3.y*kn);l=rz(rx(l,vec3(.09,.92,0.),-p3.x*hp),vec3(.09,.92,0.),iQ.w*hp);}
  if(w.y>.01){r=rx(o,vec3(-.09,.50,.02),p3.w*kn);r=rz(rx(r,vec3(-.09,.92,0.),-p3.z*hp),vec3(-.09,.92,0.),-iQ.w*hp);}
  p=p*(1.-w.x-w.y)+l*w.x+r*w.y;p.y+=p0.x;return p;}
`;
/* ملامح كل واحد متخلطة من تلات وشوش، والدقن طبقات شعر بطول مختلف. iQ.y شايل: ملامح1 + ملامح2 + طول الدقن + الشيب */
const FACE=`attribute vec4 u;attribute vec3 m1,m2;varying vec4 vU,vF;varying vec3 vNR;
vec4 fc(){float q=iQ.y;return vec4(mod(q,16.)/15.,mod(floor(q/16.),16.)/15.,mod(floor(q/256.),16.)/15.,mod(floor(q/4096.),16.)/15.);}
vec3 rest(){vec4 f=fc();vec3 p=position+(m1*f.x+m2*f.y)*.03175;if(u.z>.001){vec3 d=normalize(normalize(normal)+vec3(0.,-.55-f.z*.9,.15));p+=d*u.z*(.0035+f.z*f.z*.055)*smoothstep(1.665,1.60,position.y);}return p;}
`;
/* الحيوان: p1 أفخاد (قدام شمال، يمين، ورا شمال، يمين) | p2 الركب | p0 ارتفاع، ميل، رقبة، راس | p3 لفة الرقبة، الديل، ميل جنب */
const QUA=k=>`vec3 bend(vec3 p){vec3 o=p;vec4 W=w;float s=W.x+W.y+W.z+W.w;
  if(s>.01){bool f=W.x+W.y>W.z+W.w;float H=f?p1.x*W.x+p1.y*W.y:p1.z*W.z+p1.w*W.w,K=f?p2.x*W.x+p2.y*W.y:p2.z*W.z+p2.w*W.w;H/=s;K/=s;vec3 h=f?vec3(0.,${k.hy},${k.fz}):vec3(0.,${k.by},${k.bz}),n=f?vec3(0.,${k.fk},${k.fkz}):vec3(0.,${k.bk},${k.bkz});vec3 q=rx(p,n,K*smoothstep(n.y+${k.s},n.y-${k.s},o.y));q=rx(q,h,-H);p=mix(p,q,s);}
  bool tl=o.z<${k.tz};if(!tl){p=mix(p,rx(p,vec3(0.,${k.hdy},${k.hdz}),p0.w),e.y);p=mix(p,ry(rx(p,vec3(0.,${k.ny},${k.nz}),p0.z),vec3(0.,${k.ny},${k.nz}),p3.x),e.x);}else p.x+=sin(uTime*2.3+iP.x*3.+o.y*3.)*e.y*(${k.ny}-o.y)*p3.y;
  p=rx(p,vec3(0.,${k.hy},0.),p0.y);p.y+=p0.x;return p;}
`;
const BIR=`vec3 bend(vec3 p){float l=w.x+w.y;float L=w.x>w.y?p1.x:p1.y;p=mix(p,rx(p,vec3(0.,.47,-.01),L),l);p=mix(p,rx(p,vec3(0.,.55,.13),p0.z),e.x);p=rx(p,vec3(0.,.5,0.),p0.y);p.y+=p0.x;return p;}\n`;
const PL='{vec3 a_=bend(REST);float c_=cos(iP.w),s_=sin(iP.w);a_=rz(a_,vec3(0.),p_R);a_*=iQ.x;transformed=vec3(a_.x*c_+a_.z*s_,a_.y,-a_.x*s_+a_.z*c_)+iP.xyz;}';
function material(rig,key,frag,e,tex){const hu=rig===HUM,roll=hu?'0.':'p3.z',RS=hu?'rest()':'position',V=PL.replace('p_R',roll).replace('REST',RS),vp=VP+(hu?FACE:'')+rig;
  const m=patch(new THREE.MeshStandardMaterial({color:0xffffff,roughness:.88}),{key:'be'+key,vp,vn:`{vec3 n_=normalize(normal+vec3(0.,1e-3,0.)),r_=${RS},a_=bend(r_),b_=bend(r_+n_*.02)-a_;float c_=cos(iP.w),s_=sin(iP.w);b_=rz(b_,vec3(0.),${roll});b_+=vec3(0.,1e-5,0.);objectNormal=normalize(vec3(b_.x*c_+b_.z*s_,b_.y,-b_.x*s_+b_.z*c_));vC0=c0;vC1=c1;vM=floor(e.z*12.75+.5);vA2=e.w;${hu?'vU=u;vF=fc();vNR=normalize(normal);':''}}`,v:V,u:tex?{tF:tex}:{},
    fp:'varying vec4 vC0,vC1;varying float vM,vA2;uniform float uLamp,uNight;\n'+(hu?'varying vec4 vU,vF;varying vec3 vNR;uniform sampler2D tF;\n':''),f:frag,l:'{float a=mix(1.,vA2,uAO);reflectedLight.indirectDiffuse*=a;reflectedLight.indirectSpecular*=a*a;reflectedLight.directDiffuse*=mix(1.,a,.45);}',e});
  const d=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});d.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader='uniform float uTime,uWind;\n'+vp+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+V)};d.customProgramCacheKey=()=>'bd'+key;return[m,d]}
const COL=`int M=int(vM+.5);vec3 t=tri3(vO*5.,normalize(vWN)),t2=tri3(vO*17.,normalize(vWN));`;
const HF=`{${COL}vec3 b=vec3(.5);float fz=0.;vec2 fu=vec2(vU.x*.5,vU.y);
  if(M==0){b=vC0.rgb;float s=vC0.a;if(s>.5)b=mix(b,b*.45+.04,step(.62,fract(vO.x*22.+vO.z*22.))*.7);
    float pk=smoothstep(.030,.026,abs(vO.x))*step(1.12,vO.y)*step(vO.y,1.47)*step(0.,vO.z)*step(.5,fract(vC1.a*5.3)),ed=smoothstep(.004,.0,abs(abs(vO.x)-.026))*pk;b*=1.-.10*pk-.35*ed;b=mix(b,vec3(.75,.68,.52),pk*smoothstep(.0055,.004,length(vec2(vO.x,(fract(vO.y*13.)-.5)/13.)))); // مرد الجلابية وزرايرها
    float cu=smoothstep(.02,.0,abs(vO.y-.94))*step(.22,abs(vO.x));b*=1.-.2*cu;
    b*=.86+.28*t.r;b*=mix(vec3(.74,.63,.50),vec3(1.),smoothstep(.05,.62,vO.y+(t.g-.5)*.35));fz=1.;}
  else if(M==1){b=vC1.rgb*(.86+.28*t.g);fz=1.;}
  else if(M==2||M==6){vec3 a=texture2D(tF,fu).rgb,a2=texture2D(tF,fu+vec2(.5,0.)).rgb;float ol=vF.x;
    vec3 sk=vC1.a<.5?mix(vec3(.205,.112,.068),vec3(.36,.215,.138),vC1.a*2.):mix(vec3(.36,.215,.138),vec3(.50,.335,.235),vC1.a*2.-1.);
    b=sk*(a.r*1.22);b*=mix(1.,a2.r*1.9+.05,ol*.85);b=mix(b,b*vec3(1.10,.76,.70),a.g*.62);b=mix(b,sk*vec3(.95,.60,.52)*a.r,smoothstep(.75,.95,a.g)*.55);
    vec3 hc=mix(vec3(.022,.016,.013),vec3(.42,.40,.38),vF.w*(.65+.7*t2.r));float st=a.b*smoothstep(.02,.25,vF.z);
    #ifdef HAIR
    b=mix(b,hc*1.3,a2.g*step(1.60,vO.y)*step(.14,vF.z+1.)*.96);
    #endif
    if(M==2){b=mix(b,mix(b*.62,hc*1.6,.55),clamp(st*(.45+vF.z*1.6),0.,.90));roughnessFactor=mix(.50,.36,smoothstep(.75,.95,a.g))+.10*(1.-a.r);
      vec2 px=vec2(.0009,.0018);float h0=a2.b,hx=texture2D(tF,fu+vec2(.5+px.x,0.)).b-h0,hy=texture2D(tF,fu+vec2(.5,px.y)).b-h0;float nr=exp(-length(vViewPosition)*.35);vec3 tx=normalize(cross(vec3(0.,1.,0.),normalize(vWN)+vec3(1e-4)));normal=normalize(normal-(viewMatrix*vec4(tx*hx+vec3(0.,1.,0.)*hy,0.)).xyz*1.6*nr);}
    else{float h=vU.z;vec2 q=vec2(vU.x*250.+sin(vU.y*60.)*1.2,vU.y*95.+vU.x*22.);float n0=texture2D(tN,q*.047).b,n1=fract(sin(dot(floor(q),vec2(12.98,78.23)))*43758.5);float k=a.b*1.35-h*.75-(n0-.35)*.9-n1*.22;if(vF.z<.34||k<.12||a.b<.30)discard;b=hc*(.55+.95*h)*(.75+.6*n1);roughnessFactor=.62;}}
  else if(M==7){vec2 d=(vU.xy-.5)*2.;d.x*=1.;float r0=length(d);float ir=smoothstep(.50,.475,r0),pu=smoothstep(.185,.165,r0),an=atan(d.y,d.x);vec3 ic=mix(vec3(.055,.026,.012),vec3(.17,.085,.035),fract(vC1.a*11.))*(.65+.6*texture2D(tN,vec2(an*1.6,r0*.5)).b);ic*=1.-.65*smoothstep(.36,.50,r0);
    b=mix(vec3(.60,.53,.47),vec3(.52,.27,.20),smoothstep(.55,.95,abs(d.x))*.55);b=mix(b,ic,ir);b=mix(b,vec3(.004),pu*ir);b*=smoothstep(.62,.12,d.y)*.75+.25;roughnessFactor=.07;}
  else if(M==3){b=vec3(.10,.065,.045);roughnessFactor=.55;}
  else if(M==4)b=mix(vec3(.10,.125,.17),vec3(.24,.19,.13),step(.5,fract(vC1.a*7.)))*(.8+.4*t.r);
  else{b=mix(vC1.rgb*.55,vec3(.42,.07,.05),step(.5,fract(vC1.a*13.)));b=mix(b,vec3(.80,.72,.58),step(.80,fract(vO.y*26.))*.6);fz=1.;}
  diffuseColor.rgb=b;normal=normalize(normal+(viewMatrix*vec4((t-.5)*.46*fz+(t2-.5)*.20*fz,0.)).xyz);}`;
const SKN='if(vW.x>3000.)outgoingLight+=diffuseColor.rgb*vec3(1.,.66,.36)*uNight*.22;'+'if(vM>1.5&&vM<2.5){float nl=dot(normalize(vWN),uSun);outgoingLight+=diffuseColor.rgb*vec3(1.,.30,.16)*uSunC*.030*smoothstep(-.35,.05,nl)*smoothstep(.45,.0,nl)*gSun*uSSS;outgoingLight+=diffuseColor.rgb*vec3(1.,.55,.38)*uSunC*.030*pow(1.-abs(dot(normalize(vWN),V_)),3.)*gSun*uSSS;}';
const SSS='{float m_=vM<1.5||vM>4.5?1.:vM<2.5?.5:0.;float bk=pow(max(0.,dot(-V_,uSun)),2.),w_=max(0.,.55-abs(dot(normalize(vWN),V_)));outgoingLight+=diffuseColor.rgb*uSunC*(.10*w_+.05*bk)*m_*gSun*uSSS;outgoingLight+=diffuseColor.rgb*vec3(1.2,.5,.15)*uLamp*uLamp*vC0.w*0.;}';
const AF=c=>`{${COL}vec3 b;${c}diffuseColor.rgb=b;normal=normalize(normal+(viewMatrix*vec4((t2-.5)*.45,0.)).xyz);}`;
const CAMC=AF(`if(M==2){b=mix(vec3(.52,.35,.20),vec3(.70,.53,.35),vC0.x)*(.72+.5*t.r);b*=mix(.62,1.,smoothstep(.0,1.1,vO.y));b=mix(b,b*.55,smoothstep(2.0,2.2,vO.y)*step(vO.z,.6)*.8);}else if(M==0){float s=fract(vO.z*4.+.02*sin(vO.y*40.)),k=fract(vO.y*7.);b=mix(vec3(.36,.045,.035),vec3(.72,.50,.22),step(.72,s));b=mix(b,vec3(.05,.12,.14),step(.55,k)*step(s,.3));b*=.75+.5*t.g;}else if(M==5){b=mix(vec3(.32,.20,.11),vec3(.46,.33,.20),step(.5,fract(vO.y*9.)))*(.7+.6*t.r);}else b=vec3(.02);`);
const GAZC=AF(`b=mix(vec3(.60,.38,.20),vec3(.70,.50,.31),t.r);float bl=smoothstep(.585,.560,vO.y)*smoothstep(.49,.52,vO.y)*step(vO.z,.32);b=mix(b,vec3(.86,.80,.72),max(bl,step(vO.z,-.30)*step(vO.y,.70)));b=mix(b,vec3(.13,.08,.055),smoothstep(.030,.012,abs(vO.y-.592))*step(abs(vO.z),.22)*.8);if(M==3)b=vec3(.055,.045,.04);`);
const FOXC=AF(`b=mix(vec3(.72,.56,.38),vec3(.84,.72,.55),t.r);b=mix(b,vec3(.90,.84,.75),smoothstep(.15,.12,vO.y)*step(-.12,vO.z));b=mix(b,vec3(.10,.07,.05),smoothstep(-.32,-.35,vO.z));if(M==3)b=vec3(.02);`);
const EGC=AF(`b=vec3(.90,.89,.86)*(.86+.2*t.r);if(M==5){b=vec3(.80,.48,.08);}if(M==3)b=vec3(.05,.05,.045);`);
/* مجموعة من نفس النوع: قريب بالتفصيل وبعيد خفيف، واللي مش باين مابيتبعتش للكارت */
class Kind{constructor(scene,name,n,rig,frag,o={}){const[m,d]=material(rig,name,o.hair?frag.replace('#ifdef HAIR','#if 1'):frag.replace('#ifdef HAIR','#if 0'),rig===HUM?SSS+SKN:o.e||SSS,o.tex);this.near=o.near||(LO?16:34);this.max=o.max||(LO?120:220);this.L=src[name].map((s,i)=>{const g=geo(s),A={};for(const k of['iP','iQ','p0','p1','p2','p3','c0','c1']){const a=new THREE.InstancedBufferAttribute(new Float32Array(n*4),4);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute(k,a);A[k]=a}g.instanceCount=0;const q=new THREE.Mesh(g,m);q.frustumCulled=false;q.castShadow=true;q.receiveShadow=true;q.customDepthMaterial=d;q.visible=false;scene.add(q);return{q,g,A,n:0}});this.cap=n}
  begin(){this.L.forEach(l=>l.n=0)}
  put(b,d){const l=this.L[d<this.near?0:1];if(l.n>=this.cap)return;const i=l.n++*4,A=l.A;A.iP.array.set([b.x,b.y,b.z,b.yaw],i);A.iQ.array.set([b.s,b.face||0,b.p[16]||0,b.p[17]||0],i);A.p0.array.set(b.p.subarray(0,4),i);A.p1.array.set(b.p.subarray(4,8),i);A.p2.array.set(b.p.subarray(8,12),i);A.p3.array.set(b.p.subarray(12,16),i);A.c0.array.set(b.c0,i);A.c1.array.set(b.c1,i)}
  end(){for(const l of this.L){l.q.visible=l.n>0;l.g.instanceCount=l.n;if(l.n)for(const k in l.A){const a=l.A[k];a.clearUpdateRanges();a.addUpdateRange(0,l.n*4);a.needsUpdate=true}}}}
const S_=Math.sin,C_=Math.cos,PI=Math.PI,wrap=a=>Math.atan2(S_(a),C_(a));
/* أوضاع الجسم */
const POSE={
  idle(o,t,b){const k=S_(t*.7+b.ph),br=S_(t*1.6+b.ph);o[0]=0;o[1]=.02+br*.008;o[4]=.04+k*.03;o[5]=.06;o[7]=.18+k*.05;o[8]=.02-k*.03;o[9]=.06;o[11]=.22;o[12]=.02;o[13]=.04;o[14]=-.02;o[15]=.03;o[16]=k*.05;o[17]=.03},
  talk(o,t,b){POSE.idle(o,t,b);const g=S_(t*2.3+b.ph*3)*S_(t*.6+b.ph);o[4]=.35+g*.35;o[7]=1.25+g*.4;o[5]=.12;o[6]=-.25;if(b.ph%2>1){o[8]=.3-g*.3;o[11]=1.1}o[3]=.05*S_(t*1.3+b.ph)},
  walk(o,t,b){const f=b.wp,s=S_(f),c=C_(f);o[0]=-.012+.018*Math.abs(c);o[1]=.05;o[4]=-s*.38;o[5]=.05;o[7]=.25+.15*Math.max(0,-s);o[8]=s*.38;o[9]=.05;o[11]=.25+.15*Math.max(0,s);o[12]=s*.46;o[13]=.08+.62*Math.max(0,c)*.9;o[14]=-s*.46;o[15]=.08+.62*Math.max(0,-c)*.9;o[16]=-s*.09;o[17]=.01},
  run(o,t,b){const f=b.wp,s=S_(f),c=C_(f);o[0]=-.03+.05*Math.abs(c);o[1]=.22;o[4]=-s*.95;o[5]=.10;o[7]=1.45;o[8]=s*.95;o[9]=.10;o[11]=1.45;o[12]=.12+s*.85;o[13]=.25+1.25*Math.max(0,c);o[14]=.12-s*.85;o[15]=.25+1.25*Math.max(0,-c);o[16]=-s*.18;o[17]=0},
  cheer(o,t,b){const j=Math.max(0,S_(t*7+b.ph*5)),k=S_(t*9+b.ph*3),u=b.ph%3;POSE.idle(o,t,b);o[0]=j*j*.10*(u<2?1:.2);if(u<1){o[4]=2.75+k*.18;o[8]=2.75-k*.18;o[5]=.25;o[9]=.25;o[7]=.35;o[11]=.35}else if(u<2){o[4]=2.5;o[5]=.2+k*.25;o[7]=.5+k*.2;o[8]=.5;o[11]=1.4}else{const h=.5+.5*S_(t*13+b.ph);o[4]=1.15;o[8]=1.15;o[6]=-.40-h*.22;o[10]=-.40-h*.22;o[7]=.85;o[11]=.85}o[13]=.05+(1-j)*.10;o[15]=o[13]},
  wave(o,t,b){POSE.idle(o,t,b);o[8]=2.65;o[9]=.30+S_(t*6+b.ph)*.10;o[11]=.55+S_(t*6+b.ph)*.40},
  sit(o,t,b){const k=S_(t*.5+b.ph);o[0]=-.80;o[1]=.10+k*.02;o[4]=.55;o[5]=.10;o[7]=.75+k*.06;o[8]=.55;o[9]=.10;o[11]=.75;o[12]=1.52;o[13]=1.95;o[14]=1.52;o[15]=1.95;o[16]=0;o[17]=.62;if(b.tea){const d=smooth(.55,.75,S_(t*.45+b.ph*2));o[8]=.6+d*.75;o[11]=.95+d*1.15;o[10]=-.1-d*.25}},
  squat(o,t,b){const w=S_(t*2.1+b.ph);o[0]=-.60;o[1]=.55;o[4]=1.0+w*.12;o[5]=.05;o[6]=-.15;o[7]=.55+w*.18;o[8]=1.05-w*.10;o[9]=.05;o[10]=-.15;o[11]=.6-w*.15;o[12]=1.80;o[13]=2.30;o[14]=1.62;o[15]=2.25;o[16]=w*.05;o[17]=.22;o[3]=.18},
  chair(o,t,b){POSE.sit(o,t,b);o[0]=-.44;o[12]=1.50;o[13]=1.50;o[14]=1.50;o[15]=1.42;o[17]=.10;if(!b.tea&&b.ph%2>1){const g=S_(t*2.1+b.ph*3)*S_(t*.7+b.ph);o[4]=.6+g*.3;o[7]=1.2+g*.35}},
  ride(o,t,b){POSE.sit(o,t,b);o[0]=-.40;o[1]=.06;o[12]=1.05;o[13]=1.05;o[14]=1.05;o[15]=1.05;o[17]=.52;o[4]=.65;o[8]=.65;o[7]=.8;o[11]=.8},
  jump(o,t,b){POSE.idle(o,t,b);o[1]=.12;o[4]=.9;o[8]=.7;o[5]=.45;o[9]=.45;o[7]=.8;o[11]=.8;o[12]=.75;o[13]=1.15;o[14]=.1;o[15]=.75},
  eat(o,t,b){POSE.idle(o,t,b);const d=.5+.5*S_(t*3.2);o[4]=.75;o[7]=1.45;o[6]=-.3;o[8]=.75+d*.45;o[11]=1.35+d*.75;o[10]=-.25;o[3]=.22-d*.12},
  pet(o,t,b){POSE.squat(o,t,b);o[8]=.95+S_(t*4)*.16;o[11]=.25;o[3]=.3},
  dance(o,t,b){const s=S_(t*5.2),c=C_(t*5.2),h=S_(t*10.4);POSE.idle(o,t,b);o[0]=-.04+.04*Math.abs(c);o[4]=1.7+s*.5;o[8]=1.7-s*.5;o[5]=.55;o[9]=.55;o[7]=1.1+c*.4;o[11]=1.1-c*.4;o[12]=.25+s*.3;o[13]=.5+s*.4;o[14]=.25-s*.3;o[15]=.5-s*.4;o[16]=s*.35;o[2]=-s*.3;o[3]=h*.06},
  lead(o,t,b){POSE.walk(o,t,b);o[8]=-.35;o[9]=.25;o[11]=.35;o[4]=.55;o[7]=1.5}};
const near_=(b,cars)=>{let r=null,m=1e9;for(const c of cars){const d=Math.hypot(c.p.x-b.x,c.p.z-b.z);if(d<m){m=d;r=c}}return[r,m]};
export class Beings{
  constructor(scene,life){this.life=life;const tl=new THREE.TextureLoader(),tx=f=>{const h={value:new THREE.DataTexture(new Uint8Array([204,40,0,255]),1,1)};h.value.needsUpdate=true;tl.load('./assets/'+f+'.webp',t=>{t.anisotropy=Q.aniso;h.value=t});return h},tm=tx('skin_man'),tw=tx('skin_woman');const hu=(n,m)=>new Kind(scene,n,m,HUM,HF,{tex:n==='woman'?tw:tm,hair:n==='mod'});this.K={man:hu('man',LO?34:50),woman:hu('woman',LO?28:44),mod:hu('mod',LO?46:76)};
    this.K.camel=new Kind(scene,'camel',26,QUA({hy:'1.35',fz:'.56',by:'1.40',bz:'-.66',fk:'.70',fkz:'.57',bk:'.78',bkz:'-.60',s:'.10',tz:'-.80',hdy:'2.02',hdz:'1.56',ny:'1.40',nz:'.72'}),CAMC,{max:LO?260:420,near:LO?22:45});
    this.K.gaz=new Kind(scene,'gaz',14,QUA({hy:'.60',fz:'.20',by:'.62',bz:'-.24',fk:'.34',fkz:'.205',bk:'.37',bkz:'-.215',s:'.04',tz:'-.32',hdy:'.965',hdz:'.445',ny:'.66',nz:'.24'}),GAZC,{max:LO?190:300});
    this.K.fox=new Kind(scene,'fox',5,QUA({hy:'.15',fz:'.085',by:'.155',bz:'-.09',fk:'.085',fkz:'.09',bk:'.09',bkz:'-.075',s:'.012',tz:'-.13',hdy:'.215',hdz:'.145',ny:'.18',nz:'.11'}),FOXC,{max:90});
    this.K.egret=new Kind(scene,'egret',LO?26:44,BIR,EGC,{max:260,near:LO?14:30,e:'outgoingLight+=diffuseColor.rgb*uSunC*.05*max(0.,.6-abs(dot(normalize(vWN),V_)))*gSun*uSSS;'});
    this.all=[];this.spots=[];this.crowd=0;this.steps=0;this.people();this.animals(scene);this.t=0;this.off=0}
  free(x,z,r=.5){return!rockCols.some(q=>{const m=q.r+r;return Math.abs(q.x-x)<m&&Math.abs(q.z-z)<m&&Math.hypot(q.x-x,q.z-z)<m})}
  add(k,x,z,yaw,job,o={}){if(!this.free(x,z)&&!o.force)return null;const RO=[[.80,.79,.74],[.33,.40,.46],[.62,.56,.46],[.18,.25,.33],[.55,.60,.62],[.36,.28,.22],[.72,.66,.54],[.25,.32,.27]],WO=[[.045,.045,.05],[.30,.06,.09],[.10,.22,.27],[.42,.20,.07],[.18,.09,.22],[.50,.36,.14]],MO=[[.55,.13,.09],[.10,.26,.36],[.70,.55,.18],[.32,.36,.28],[.68,.68,.66],[.14,.15,.18]],HD=[[.86,.85,.81],[.84,.83,.79],[.75,.67,.50],[.55,.10,.08]];
    const pk=A=>A[(R()*A.length)|0],k0=k==='woman'?pk(WO):k==='mod'?pk(MO):pk(RO),h=k==='woman'?(R()<.4?k0:pk([[.06,.06,.07],[.70,.62,.52],[.36,.12,.16],[.16,.26,.30]])):k==='mod'?pk(MO):pk(HD),v=()=>rnd(.88,1.1);
    const b={k,x,z,y:hAt(x,z),hx:x,hz:z,yaw,hy:yaw,job,ph:rnd(0,20),wp:rnd(0,6),s:o.s||rnd(.93,1.05)*(k==='woman'?.94:1),p:new Float32Array(18),q:new Float32Array(18),c0:[k0[0]*v(),k0[1]*v(),k0[2]*v(),k==='man'&&R()<.3?1:0],c1:[...h,R()],v:0,st:'',hum:k==='man'||k==='woman'||k==='mod',...o};if(b.hum){const old=k==='mod'?(R()<.15?.6:0):R()<.35?rnd(.6,1):rnd(0,.25),kid=b.s<.8,f=x=>Math.round(clamp(x)*15);b.face=f(kid?0:old)+16*f(rnd(0,1)*(1-old))+256*f(kid||k==='woman'?0:R()<.2?.06:k==='mod'?rnd(.08,.30):old>.5?rnd(.45,1):rnd(.15,.5))+4096*f(old>.5?rnd(.5,1):0)}const _={};this.all.push(b);return b}
  people(){const pick=()=>R()<.55?'man':R()<.55?'mod':'woman';
    /* حوالين النار في المعسكر */
    this.fires=[];for(const[x,z]of[[226,284],[272,300]]){let fx=x,fz=z;for(let n=0;n<40&&(dAt(fx,fz)<13||!this.free(fx,fz,3));n++){fx=x+rnd(-16,16);fz=z+rnd(-16,16)}this.fires.push([fx,hAt(fx,fz),fz]);const n=LO?5:7;for(let i=0;i<n;i++){const a=i/n*6.28+rnd(-.15,.15),r=rnd(1.75,2.1);this.add(i%3===2?'mod':'man',fx+C_(a)*r,fz+S_(a)*r,Math.atan2(-C_(a),-S_(a)),i===0?'squat':'sit',{tea:i%2,fire:1})}
      for(let i=0;i<3;i++){const a=rnd(0,6.28);const x0=fx+C_(a)*4.2,z0=fz+S_(a)*4.2;this.add('man',x0,z0,Math.atan2(-C_(a),-S_(a)),'talk')}}
    /* ميكانيكية جنب البراميل، وناس بتلف في المعسكر */
    for(const[x,z]of[[221,304],[262,276]])for(let i=0;i<2;i++)this.add('mod',x+rnd(-1.4,1.4),z+rnd(-1.4,1.4),rnd(0,6),i?'talk':'squat');
    for(let i=0;i<(LO?6:12);i++)this.add(pick(),rnd(205,292),rnd(255,330),0,'roam',{R:26});
    /* الجمهور عند البداية وعند بوابة كل منطقة */
    TRACKS.forEach((T,k)=>{const G=(i0,n,sp)=>{for(let q=0;q<n;q++){const sd=q%2?1:-1,i=(i0+Math.round((q-n/2)*sp)+T.M*2)%T.M,t=T.trk[i],o=sd*rnd(12.7,16.4),x=t.x+t.tz*o,z=t.z-t.tx*o;if(dAt(x,z)<12.2||lakeE(x,z)<1.08)continue;const kid=R()<.16;this.add(pick(),x,z,Math.atan2(-t.tz*sd,t.tx*sd),'fan',{nx:t.tz*sd,nz:-t.tx*sd,...(kid?{s:rnd(.62,.78)}:{})})}};G(5,LO?30:46,.95);T.gates.forEach((g,j)=>j&&G(g[0]+4,LO?7:12,1.8))});
    /* شالي: أهل القلعة رايحين جايين */
    for(let i=0;i<(LO?7:13);i++){const a=rnd(0,6.28),r=rnd(50,60);this.add(i%3?'woman':'man',388+C_(a)*r,72+S_(a)*r,a,'roam',{R:16,...(i%5===4?{s:.68,fast:1}:{})})}
    /* البدو اللي بيجروا القوافل */
    this.life.car.forEach((c,i,L)=>{c.b=this.add('camel',c.x,c.z,0,'string',{force:1,c0:[R(),0,0,0],s:c.s,ref:c});if(!i||L[i-1].x!==c.x||L[i-1].z!==c.z)this.add('man',c.x,c.z,0,'guide',{force:1,ref:c,s:1.02})})}
  animals(scene){
    /* جمال باركة في المعسكر وبتشرب من البحيرة */
    for(const[x,z,y]of[[236,268,.6],[240,264,1.3],[279,312,3.6]])this.add('camel',x,z,y,'kneel',{c0:[R(),0,0,0],s:rnd(.94,1.05)});
    for(let a=2.2;a<2.75;a+=.17){let r=60;const X=C_(a),Z=S_(a);while(r<190&&lakeE(205+X*r,-10+Z*r)<1.0)r+=.5;const x=205+X*(r+2.0),z=-10+Z*(r+2.0);if(dAt(x,z)>11)this.add('camel',x,z,Math.atan2(-X,-Z),'drink',{c0:[R(),0,0,0]})}
    /* غزلان */
    for(const[x,z]of[[-250,210],[90,-250],[-430,300]])for(let i=0;i<(LO?4:5);i++){const u=x+rnd(-14,14),v=z+rnd(-14,14);this.add('gaz',u,v,rnd(0,6),'graze',{s:rnd(.92,1.1),gx:x,gz:z})}
    for(const[x,z]of[[196,345],[-20,60],[330,-120],[-150,250]])this.add('fox',x,z,rnd(0,6),'fox',{s:1.15});
    /* مالك الحزين على شط البحيرة */
    const n=LO?20:36;this.fl=[];for(let g=0;g<4;g++){const a0=[.5,1.75,3.5,5.1][g];for(let i=0;i<n/4;i++){const a=a0+rnd(-.10,.10);let r=60;const X=C_(a),Z=S_(a);while(r<190&&hAt(205+X*r,-10+Z*r)<-.36)r+=.5;r+=rnd(-1.5,1);const b=this.add('egret',205+X*r,-10+Z*r,rnd(0,6),'bird',{force:1,s:rnd(.95,1.15),g,fly:0,ang:a,rad:r});if(b){b.y=Math.max(b.y,-.40);b.gy=b.y;this.fl.push(b)}}}
    /* الجناحات */
    {const g=new THREE.InstancedBufferGeometry(),P=[],I=[],W=[[0,.10,-.11],[.22,.105,-.125],[.48,.09,-.135],[.72,.04,-.13],[.92,-.05,-.10]];for(const s of[1,-1]){const o=P.length/3;W.forEach(([x,a,b])=>P.push(x*s,0,a, x*s,0,b));for(let i=0;i<4;i++){const q=o+i*2;I.push(q,q+1,q+2,q+1,q+3,q+2)}}g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);this.wa=new THREE.InstancedBufferAttribute(new Float32Array(this.fl.length*4),4);this.wb=new THREE.InstancedBufferAttribute(new Float32Array(this.fl.length*4),4);g.setAttribute('a',this.wa);g.setAttribute('b',this.wb);
      const m=new THREE.Mesh(g,new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{...U},vertexShader:'attribute vec4 a,b;varying float x;varying vec3 W,n;void main(){vec3 p=position;float s=sign(p.x),k=abs(p.x);x=k;float f=b.x,in_=min(k,.45),o=max(k-.45,0.);float A=f,B=f*.7+b.w;p=vec3(s*(cos(A)*in_+cos(A+B)*o),sin(A)*in_+sin(A+B)*o,p.z-k*k*.10);p.x*=b.y;p.y*=b.y;p*=b.z;p.y+=.545*b.z;float c=cos(a.w),q=sin(a.w);n=vec3(-s*sin(A),cos(A),0.);n=vec3(n.x*c,n.y,-n.x*q);vec4 w=vec4(p.x*c+p.z*q+a.x,p.y+a.y,-p.x*q+p.z*c+a.z,1.);W=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:'varying float x;varying vec3 W,n;uniform vec3 uSunC,uSun,uH0;uniform float uNight;void main(){float d=abs(dot(normalize(n),uSun));vec3 c=mix(vec3(.90,.89,.86),vec3(.10,.10,.11),smoothstep(.62,.80,x));gl_FragColor=vec4(c*(uSunC*(.10+.22*d)+uH0*.35),1.);}'}));m.frustumCulled=false;scene.add(m);this.wm=m}}
  swap(L,fl){const o=[this.all,this.fl];this.all=L;this.fl=fl;return o}
  get hideM(){return[...Object.values(this.K).flatMap(k=>k.L.map(l=>l.q)),this.wm]}
  /* حركة ناحية هدف من غير ما يدخل في حاجة */
  go(b,tx,tz,sp,dt){const d=Math.hypot(tx-b.x,tz-b.z);if(d<.25){b.v=lerp(b.v,0,damp(6,dt));return true}const a=Math.atan2(tx-b.x,tz-b.z);let av=0;for(const q of this.near(b)){const dx=q.x-b.x,dz=q.z-b.z,l=Math.hypot(dx,dz),r=q.r+.7;if(l<r+1.6&&dx*S_(a)+dz*C_(a)>0)av+=(dx*C_(a)-dz*S_(a)>0?-1:1)*(1-(l-r)/1.6)}b.yaw+=wrap(a+clamp(av,-1.4,1.4)-b.yaw)*damp(sp>3?9:4,dt);b.v=lerp(b.v,sp,damp(5,dt));return false}
  near(b){if(!b.nb||Math.hypot(b.nb.x-b.x,b.nb.z-b.z)>5)b.nb={x:b.x,z:b.z,L:rockCols.filter(q=>Math.abs(q.x-b.x)<q.r+9&&Math.abs(q.z-b.z)<q.r+9)};return b.nb.L}
  move(b,dt){if(b.v>.02){let x=b.x+S_(b.yaw)*b.v*dt,z=b.z+C_(b.yaw)*b.v*dt;if(b.hum)for(const q of this.near(b)){const dx=x-q.x,dz=z-q.z,l=Math.hypot(dx,dz)||1,r=q.r+.35;if(l<r){x=q.x+dx/l*r;z=q.z+dz/l*r}}b.x=x;b.z=z;b.y=hAt(x,z)}}
  update(dt,cam,cars,tracks,state){this.t+=dt;const t=this.t,st=this.life.st,race=state==='race'||state==='count'||state==='end',K=this.K;for(const k in K)K[k].begin();let fan=0;const night=U.uNight.value;const fx=cam.f;
    for(const b of this.all){if(b.job==='string'||b.job==='guide'){const c=b.ref;b.x=c.x+C_(c.a+(b.job==='guide'?3.0/c.r:0))*c.r;b.z=c.z+S_(c.a+(b.job==='guide'?3.0/c.r:0))*c.r;b.yaw=-c.a-(b.job==='guide'?3.0/c.r:0);b.v=1.15}
      const dx=b.x-cam.x,dz=b.z-cam.z,d=Math.hypot(dx,dz),k=K[b.k];if(d>k.max&&b.job!=='bird'||this.off){b.far=1;continue}
      if(b.far){b.far=0;if(!b.fly&&b.job!=='string'&&b.job!=='guide'&&b.scare===undefined){}}
      if(b.k==='fox'&&!night){continue}
      const o=b.q;let fast=6;o.fill(0);
      if(b.hum)this.think(b,o,dt,t,d,cars,st,race,tracks);else if(b.k==='camel')this.camel(b,o,dt,t,cars);else if(b.k==='gaz')this.gazelle(b,o,dt,t,cars,st);else if(b.k==='fox')this.fox(b,o,dt,t,cars);else{this.bird(b,o,dt,t,cars,st);fast=9}
      if(b.job==='string'||b.job==='guide')b.y=hAt(b.x,b.z);
      if(b.st==='cheer'||b.st==='wave'&&b.job==='fan')fan+=smooth(70,12,d);
      const e=damp(fast,dt);for(let i=0;i<18;i++)b.p[i]+=(o[i]-b.p[i])*(b.st==='walk'||b.st==='run'||b.k!=='man'&&!b.hum?Math.min(1,e*2.2):e);
      if(d<k.max&&(d<9||dx*fx[0]+dz*fx[1]>-6))k.put(b,d)}
    for(const k in K)K[k].end();this.crowd=lerp(this.crowd,Math.min(1,fan/7),damp(2,dt));
    if(this.wm){let n=0;this.fl.forEach(b=>{if(b.fly>.03&&Math.hypot(b.x-cam.x,b.z-cam.z)<420){this.wa.array.set([b.x,b.y+b.p[0]*b.s,b.z,b.yaw],n*4);this.wb.array.set([b.wf||0,Math.min(1,b.fly*3),b.s,b.wg||0],n*4);n++}});this.wm.geometry.instanceCount=n;this.wm.visible=n>0;this.wa.needsUpdate=this.wb.needsUpdate=true}}
  /* الناس */
  think(b,o,dt,t,d,cars,st,race,tracks){if(b.job==='me'){POSE[b.mode](o,t,b);b.st=b.mode;if(b.say>0)b.say-=dt;return}const[c,m]=near_(b,cars),pd=c&&c.ped;let mode=b.job==='fan'?'idle':b.job==='roam'||b.job==='guide'?'walk':b.job,look=null;b.fear=Math.max(0,(b.fear||0)-dt);
    if(b.job==='guide'){b.wp+=dt*4.6;POSE.lead(o,t,b);b.st='walk';return this.look(b,o,c,m,40)}
    /* العربية جاية ناحيته: يبعد بالعرض قبل ما توصل */
    if(c&&m<60&&race&&!pd){const vx=c.v.x,vz=c.v.z,v2=vx*vx+vz*vz,rx=b.x-c.p.x,rz=b.z-c.p.z,tc=v2>4?(rx*vx+rz*vz)/v2:0,mx=rx-vx*tc,mz=rz-vz*tc,ms=Math.hypot(mx,mz);if(tc>0&&tc<1.9&&ms<4.6||m<4.2&&v2>.6){const v=Math.sqrt(v2)||1;let nx=mx,nz=mz,l=ms;if(l<.4||m<4.2&&v<3){nx=rx;nz=rz;l=m||1}b.fear=1.1;b.ex=nx/l;b.ez=nz/l}
      if(m<2.5){const l=m||.1,s=(2.5-m);b.x+=rx/l*s;b.z+=rz/l*s;b.y=hAt(b.x,b.z);if(v2>.6){b.fear=1.4;b.ex=rx/l;b.ez=rz/l}}}
    /* العاصفة قربت: يجري يستخبى بعيد عنها */
    if(st.on){const sx=b.x-st.x,sz=b.z-st.z,l=Math.hypot(sx,sz);if(l<st.r+120){b.fear=2;b.ex=sx/l;b.ez=sz/l}}
    if(b.fear>0){this.go(b,b.x+b.ex*6,b.z+b.ez*6,b.fear>.4?6.4:4,dt);mode='run'}
    else if(b.tk>0){b.tk-=dt;b.v=lerp(b.v,0,damp(9,dt));if(b.job!=='chair'&&b.job!=='sit'){mode='talk';look=1}}
    else if(b.job==='way'){const w=b.w;if(!w){b.v=0;mode='idle'}else{const D=Math.hypot(w.x+6000-b.x,w.z-b.z);if(D<1.1)this.city.walkAt(w,b.sp*(w.on?1.5:1)*dt);this.go(b,w.x+6000,w.z,D>2.2?2.4:b.sp*(w.on?1.5:1),dt);mode=b.v>2.6?'run':b.v>.25?'walk':'idle';if(pd&&m<1.1){b.x+=(b.x-c.p.x)/(m||1)*dt*1.6;b.z+=(b.z-c.p.z)/(m||1)*dt*1.6}}}
    else if(b.job==='roam'){if(!b.to||b.wait>0){b.wait=(b.wait||rnd(1,7))-dt;mode=b.ph%3>1.4?'talk':'idle';b.v=lerp(b.v,0,damp(6,dt));if(b.wait<=0||!b.to){for(let n=0;n<8;n++){const x=b.hx+rnd(-b.R,b.R),z=b.hz+rnd(-b.R,b.R);if(dAt(x,z)>12.4&&lakeE(x,z)>1.1&&this.free(x,z,.6)){b.to=[x,z];break}}b.to=b.to||[b.hx,b.hz];b.wait=0}}else{b.tm=(b.tm||0)+dt;if(this.go(b,b.to[0],b.to[1],b.fast?3.6:1.25,dt)||b.tm>30){b.wait=rnd(2,9);b.tm=0}mode=b.fast?'run':'walk'}}
    else{const h=Math.hypot(b.x-b.hx,b.z-b.hz);if(h>.5){this.go(b,b.hx,b.hz,1.5,dt);mode='walk'}else{b.v=0;b.yaw+=wrap(b.hy-b.yaw)*damp(4,dt)}}
    if(mode==='idle'&&b.job==='fan'){if(c&&m<70&&race)mode='cheer',look=1;else if(b.ph%4<1.4)mode='talk'}
    if((mode==='idle'||mode==='talk')&&b.job!=='fan'&&!(b.tk>0)&&c&&m<(pd?5:16)&&b.ph%3<1.5){mode='wave';look=1}
    if(look&&c){const a=Math.atan2(c.p.x-b.x,c.p.z-b.z);b.yaw+=wrap(a-b.yaw)*damp(3,dt)}
    this.move(b,dt);b.wp+=dt*(b.v>3?b.v*1.55:b.v*3.9)/b.s;POSE[mode](o,t,b);b.st=mode;b.crowd=1;this.look(b,o,c,m,mode==='sit'?26:60);
    if(tracks&&d<20&&b.v>.4&&b.x0!==undefined&&Math.hypot(b.x-b.x0,b.z-b.z0)>.36){this.foot(b,tracks,.11,.16)}else if(b.x0===undefined){b.x0=b.x;b.z0=b.z}}
  foot(b,T,w,amp){b.x0=b.x;b.z0=b.z;b.sd=-(b.sd||1);const c=C_(b.yaw),s=S_(b.yaw);T.step&&T.step(b.x+c*w*b.sd,b.z-s*w*b.sd,s,c,amp)}
  look(b,o,c,m,r){if(c&&m<r&&b.fear<=0){const a=clamp(wrap(Math.atan2(c.p.x-b.x,c.p.z-b.z)-b.yaw),-1.15,1.15);o[2]=a-o[16]}else o[2]=S_(this.t*.4+b.ph)*.35;o[3]+=.04*S_(this.t*.9+b.ph)}
  camel(b,o,dt,t,cars){if(b.job==='ride'&&b.v<.25){b.st='idle';o[2]=.05*S_(t*.6);o[12]=.2*S_(t*.4);o[13]=.25;return}if(b.job==='string'||b.job==='ride'){b.wp+=dt*(b.job==='ride'?1.2+b.v*1.05:2.5);const f=b.wp,A=.36;const L=[0,PI,.55,PI+.55];for(let i=0;i<4;i++){const s=S_(f+L[i]),c=C_(f+L[i]);o[4+i]=s*A;o[8+i]=(i<2?1:.8)*Math.max(0,c)*.75}o[0]=.02*S_(f*2);o[1]=.012*S_(f*2+1);o[2]=.05*S_(f*2+.6);o[3]=-.05*S_(f*2);o[13]=.25;b.st='walk';return}
    if(b.job==='kneel'){o[0]=-1.02;o[4]=o[5]=.95;o[8]=o[9]=2.75;o[6]=o[7]=1.25;o[10]=o[11]=2.35;o[2]=-.08+.05*S_(t*.4+b.ph);o[3]=.10*S_(t*2.6)*smooth(.2,.6,S_(t*.3+b.ph));o[12]=.35*S_(t*.23+b.ph);o[13]=.2;return}
    const k=smooth(-.2,.5,S_(t*.16+b.ph));o[2]=k*.95;o[3]=k*.25;o[4]=k*.30;o[5]=-k*.12;o[12]=(1-k)*.4*S_(t*.3+b.ph);o[1]=k*.05;o[13]=.25}
  gazelle(b,o,dt,t,cars,st){const[c,m]=near_(b,cars);b.fear=Math.max(0,(b.fear||0)-dt);if(c&&m<48){b.fear=rnd(2.5,4);const l=m||1;b.ex=(b.x-c.p.x)/l+S_(b.ph)*.35;b.ez=(b.z-c.p.z)/l+C_(b.ph)*.35}if(st.on){const x=b.x-st.x,z=b.z-st.z,l=Math.hypot(x,z);if(l<st.r+200){b.fear=2;b.ex=x/l;b.ez=z/l}}
    if(b.fear>0){let ex=b.ex,ez=b.ez;const R_=Math.hypot(b.x,b.z);if(R_>950){ex-=b.x/R_*1.5;ez-=b.z/R_*1.5}if(lakeE(b.x+ex*12,b.z+ez*12)<1.15){const q=ex;ex=-ez;ez=q}this.go(b,b.x+ex*10,b.z+ez*10,14.5,dt);this.move(b,dt);b.wp+=dt*11.5;const f=b.wp,s=S_(f),hp=Math.max(0,S_(f+.9));o[4]=s*.95+.15;o[5]=S_(f+.35)*.95+.15;o[6]=-S_(f+.5)*.95-.05;o[7]=-S_(f+.75)*.95-.05;o[8]=Math.max(0,C_(f))*1.35;o[9]=Math.max(0,C_(f+.35))*1.35;o[10]=Math.max(0,-C_(f+.5))*1.1;o[11]=Math.max(0,-C_(f+.75))*1.1;o[0]=hp*hp*.42;o[1]=C_(f+.9)*.16;o[2]=.22-C_(f+.9)*.12;b.st='run';return}
    const far=Math.hypot(b.x-b.gx,b.z-b.gz);b.wait=(b.wait||rnd(0,5))-dt;if(b.wait<0){b.mv=R()<.45||far>26;b.wait=rnd(2,7);b.to=[b.gx+rnd(-18,18),b.gz+rnd(-18,18)]}
    if(b.mv&&b.to){if(this.go(b,b.to[0],b.to[1],.9,dt))b.mv=0;this.move(b,dt);b.wp+=dt*5;const L=[0,PI,PI*.5,PI*1.5];for(let i=0;i<4;i++){o[4+i]=S_(b.wp+L[i])*.38;o[8+i]=Math.max(0,C_(b.wp+L[i]))*.6}b.st='walk'}else{b.v=0;const g=smooth(-.3,.2,S_(t*.33+b.ph));o[2]=g*1.45;o[3]=g*.35;o[12]=(1-g)*.6*S_(t*.5+b.ph);if(c&&m<90){o[2]=-.05;o[12]=clamp(wrap(Math.atan2(c.p.x-b.x,c.p.z-b.z)-b.yaw),-1.2,1.2)}b.st='idle'}o[13]=.9}
  fox(b,o,dt,t,cars){const[c,m]=near_(b,cars);b.fear=Math.max(0,(b.fear||0)-dt);if(c&&m<26){b.fear=2.2;b.ex=(b.x-c.p.x)/(m||1);b.ez=(b.z-c.p.z)/(m||1)}b.wait=(b.wait||2)-dt;if(b.wait<0){b.wait=rnd(2,6);b.mv=R()<.6;b.to=[b.hx+rnd(-14,14),b.hz+rnd(-14,14)]}const run=b.fear>0;if(run)this.go(b,b.x+b.ex*6,b.z+b.ez*6,8,dt);else if(b.mv&&b.to){if(this.go(b,b.to[0],b.to[1],1.3,dt))b.mv=0}else b.v=0;this.move(b,dt);
    if(b.v>.2){b.wp+=dt*(run?17:11);const L=run?[0,.4,2.6,3]:[0,PI,PI,0],A=run?.95:.5;for(let i=0;i<4;i++){o[4+i]=S_(b.wp+L[i])*A;o[8+i]=Math.max(0,C_(b.wp+L[i]))*A*1.2}if(run)o[0]=Math.max(0,S_(b.wp+1))*.07}else{o[12]=.9*S_(t*.8+b.ph)*smooth(0,.3,S_(t*.5+b.ph));o[2]=.3*smooth(.3,.6,S_(t*.37+b.ph*2))}o[13]=.6}
  bird(b,o,dt,t,cars,st){const[c,m]=near_(b,cars);if(b.fly<=0){if(c&&m<34&&Math.hypot(c.v.x,c.v.z)>4||b.go_){b.fly=.01;b.ft=0;b.land=rnd(16,24);b.v=0;if(!b.go_)for(const q of this.fl)if(q!==b&&q.g===b.g&&q.fly<=0)q.gd=q.gd||rnd(.05,1.1);b.go_=0}if(b.gd){b.gd-=dt;if(b.gd<=0){b.gd=0;b.go_=1}}
      const f=smooth(.35,.8,S_(t*.31+b.ph));o[2]=f*1.75;b.y=b.gy;b.st='idle';b.yaw=b.hy+.6*S_(t*.05+b.ph);return}
    b.ft+=dt;b.fly=Math.min(1,b.fly+dt*1.3);const back=b.ft>b.land,q=b.fly;let tx,tz,ty;if(!back){const a=b.ang+b.ft*.20+S_(b.ph)*.3,r=60+S_(b.ph*3)*16;tx=205+C_(a)*r;tz=-10+S_(a)*r;ty=9+S_(b.ph*5)*5+S_(t*.5+b.ph)*1.5}else{tx=b.hx;tz=b.hz;const l=Math.hypot(tx-b.x,tz-b.z);ty=b.gy+Math.min(10,l*.28);if(l<.7&&b.y<b.gy+.5){b.fly=0;b.x=b.hx;b.z=b.hz;b.y=b.gy;b.wf=0;return}}
    const l=Math.hypot(tx-b.x,tz-b.z),a=Math.atan2(tx-b.x,tz-b.z);b.yaw+=wrap(a-b.yaw)*damp(back&&l<14?6:1.6,dt);const sp=lerp(3,9.5,q)*(back?clamp(l/12,.22,1):1);b.v=lerp(b.v,sp,damp(3,dt));b.x+=S_(b.yaw)*b.v*dt;b.z+=C_(b.yaw)*b.v*dt;const dy=clamp(ty-b.y,-3,b.ft<2.5?4.2:2);b.y=Math.max(hAt(b.x,b.z)<-.3?b.gy:hAt(b.x,b.z),b.y+dy*damp(2.4,dt)*1.6);
    const gl=dy<.1&&S_(t*.7+b.ph)>.35?.15:1;b.fp=(b.fp||b.ph)+dt*(b.ft<2?13:9);b.wf=.12+S_(b.fp)*.62*gl;b.wg=C_(b.fp)*.35*gl-.1;o[0]=-S_(b.fp)*.04*gl;o[4]=o[5]=1.42*q;o[2]=.55*q;o[1]=.05;b.st='fly'}
}
