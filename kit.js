// أدوات مشتركة: مفاتيح التقنيات، الضوضاء، الظلال الناعمة، السما، وخامات العربيات
import * as THREE from 'three';
export { THREE };
export const lerp=(a,b,t)=>a+(b-a)*t, clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v, smooth=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)}, damp=(k,dt)=>1-Math.exp(-k*dt);
let seed=20261225;
export const R=()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
export const rnd=(a,b)=>a+R()*(b-a);

/* ---------- الجودة ---------- */
const qs=new URLSearchParams(location.search);
export const mobile=qs.has('m')||matchMedia('(pointer:coarse)').matches;
/* الكروت الضعيفة والمدمجة بتاخد نسخة أخف من نفس المشهد */
export const LO=(()=>{if(qs.has('hi'))return false;if(mobile||qs.has('lo'))return true;let q='auto',t='';try{q=JSON.parse(localStorage.getItem('storm_save2')||'{}').set?.q||'auto';t=localStorage.getItem('storm_tier')||''}catch(e){}if(q==='low'||(t==='lo'&&q!=='high'))return true;if(q==='high')return false;
  try{const g=document.createElement('canvas').getContext('webgl2'),e=g.getExtension('WEBGL_debug_renderer_info'),n=String(g.getParameter(e?e.UNMASKED_RENDERER_WEBGL:g.RENDERER));g.getExtension('WEBGL_lose_context')?.loseContext();return/Intel(?!.*Arc)|UHD|Iris|HD Graphics|Radeon\(TM\) (Graphics|R[2-7])|Vega \d|SwiftShader|llvmpipe|Basic Render/i.test(n)}catch(e){return true}})();
export const Q=LO&&!mobile?{dpr:1,msaa:0,scale:.8,near:16,dig:512,digW:52,cube:64,shadow:1024,fogSteps:6,fogScale:.33,taps:6,block:4,ref:.4,parts:520,aniso:2,shaft:0}:mobile?{dpr:1.5,msaa:0,scale:.72,near:16,dig:512,digW:52,cube:64,shadow:1024,fogSteps:7,fogScale:.4,taps:8,block:5,ref:.45,parts:442,aniso:4,shaft:0}
                     :{dpr:1.6,msaa:0,scale:.9,near:24,dig:1024,digW:92,cube:128,shadow:2048,fogSteps:14,fogScale:.5,taps:14,block:8,ref:.6,parts:884,aniso:8,shaft:1};

/* ---------- مفاتيح معمل الجرافيك ---------- */
export const FX={noise:1,normal:1,rough:1,ao:1,shadow:1,sss:1,mirror:1,caustic:1,rim:1,fog:1};
export const SUN=new THREE.Vector3(.36,.40,-.90).normalize();
const u=v=>({value:v});
export const U={uHeat:u(0),uTime:u(0),uRain:u(0),uWet:u(0),tPrev:u(null),uPVP:u(new THREE.Matrix4()),uSun:u(SUN),uSunC:u(new THREE.Color(1,.72,.42).multiplyScalar(5.2)),uNoise:u(1),uRough:u(1),uAO:u(1),uSSS:u(1),uCau:u(1),uRim:u(1),uBake:u(1),
  tN:u(null),tNN:u(null),tC:u(null),uShC:u(new THREE.Vector3()),uMir:u(0),uFogC:u(new THREE.Color(.86,.56,.34)),uWind:u(1),
  uZ:u(new THREE.Color()),uMd:u(new THREE.Color()),uH0:u(new THREE.Color()),uH1:u(new THREE.Color()),uGl:u(new THREE.Color()),uNight:u(0),uLamp:u(0),uFr:u(0),tDig:u(null),uDig:u(new THREE.Vector3(0,0,1)),tRef:u(null),uRef:u(0),uCl:u(0),tRip:u(null),tGr:u(null),tGrn:u(null),tCk:u(null),tCkn:u(null),tCli:u(null),tClin:u(null)};
/* خامات متصورة، CC0: ambientCG و Poly Haven */
export async function loadPhotos(){const tl=new THREE.TextureLoader(),L=[['tRip','t_ripple',0],['tGr','t_gravel',1],['tGrn','t_gravel_n',0],['tCk','t_crack',1],['tCkn','t_crack_n',0],['tCli','t_cliff',1],['tClin','t_cliff_n',0]];
  await Promise.all(L.map(async([k,f,c])=>{let t;try{t=await tl.loadAsync('./assets/'+f+'.webp')}catch(e){t=new THREE.DataTexture(new Uint8Array(c?[128,128,128,255]:[128,128,128,255]),1,1);t.needsUpdate=true}t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=Q.aniso;if(c)t.colorSpace=THREE.SRGBColorSpace;U[k].value=t}))}
/* ---------- أوقات اليوم ---------- */
const C=(r,g,b)=>[r,g,b];
export const TIMES={
  sunset:{n:'غروب',sun:[.36,.232,-.90],sky:'sky_sunset',sk:[7.65,5*.66],md:C(.36,.58,.74),z:C(.16,.32,.48),h0:C(.66,.62,.56),h1:C(1.75,1.12,.52),gl:C(1.1,.62,.26),light:C(1,.67,.37),li:7.6,env:1.0,fogA:C(.27,.265,.27),fogS:C(.74,.46,.24),fogC:C(.78,.62,.46),night:0,exp:1,cl:.55},
  day:{n:'صبح',sun:[.52,.692,-.42],sky:'sky_day',sk:[46,4*1.12],md:C(.34,.55,.86),z:C(.14,.27,.55),h0:C(.86,.90,.92),h1:C(1.0,.98,.92),gl:C(.8,.75,.65),light:C(1,.945,.86),li:6.4,env:1.0,fogA:C(.40,.44,.49),fogS:C(.34,.30,.24),fogC:C(.80,.80,.78),night:0,exp:.80,cl:.35},
  night:{n:'ليل',sun:[-.42,.62,-.66],md:C(.016,.030,.062),z:C(.004,.010,.028),h0:C(.036,.048,.080),h1:C(.060,.078,.12),gl:C(.08,.10,.15),light:C(.56,.70,1),li:.80,env:1.0,fogA:C(.026,.035,.055),fogS:C(.035,.045,.070),fogC:C(.035,.045,.070),night:1,exp:1.5,cl:0}};

/* ---------- ضوضاء بيرلن ---------- */
const PM=new Uint8Array(512);{const p=[...Array(256).keys()];for(let i=255;i>0;i--){const j=(R()*(i+1))|0;[p[i],p[j]]=[p[j],p[i]]}for(let i=0;i<512;i++)PM[i]=p[i&255]}
const G2=[];for(let i=0;i<256;i++){const a=i*2.399963;G2.push(Math.cos(a),Math.sin(a))}
export function perlin(x,y,per=256){let X=Math.floor(x),Y=Math.floor(y);const fx=x-X,fy=y-Y,w=a=>a*a*a*(a*(a*6-15)+10),m=v=>((v%per)+per)%per&255;
  const g=(i,j,dx,dy)=>{const h=PM[PM[m(X+i)]+m(Y+j)]*2;return G2[h]*dx+G2[h+1]*dy};const uX=w(fx),uY=w(fy);
  return 1.4*lerp(lerp(g(0,0,fx,fy),g(1,0,fx-1,fy),uX),lerp(g(0,1,fx,fy-1),g(1,1,fx-1,fy-1),uX),uY)}
export function fbm(x,y,o=4,per=256){let r=0,a=.5;for(let k=0;k<o;k++){r+=a*perlin(x+k*31,y+k*17,per);x*=2;y*=2;per=Math.min(256,per*2);a*=.5}return r}

function tex(d,w,h,f,o={}){const t=new THREE.DataTexture(d,w,h,f);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=Q.aniso;Object.assign(t,o);t.needsUpdate=true;return t}
export function makeNoise(){
  const n=256,d=new Uint8Array(n*n*4),h=new Float32Array(n*n);
  const cp=[];for(let i=0;i<12*12;i++)cp.push(R(),R());
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=y*n+x,U_=x/n,V_=y/n;
    const a=fbm(U_*6,V_*6,5,6),b=fbm(U_*8+3.3*0,V_*8,4,8),g=fbm(U_*32,V_*32,3,32);
    let d1=9,d2=9;const cx=U_*12,cy=V_*12,X=Math.floor(cx),Y=Math.floor(cy);
    for(let j=-1;j<2;j++)for(let k=-1;k<2;k++){const q=((Y+j+12)%12*12+(X+k+12)%12)*2,dx=X+k+cp[q]-cx,dy=Y+j+cp[q+1]-cy,D=Math.hypot(dx,dy);if(D<d1){d2=d1;d1=D}else if(D<d2)d2=D}
    h[i]=a*.6+g*.4;d[i*4]=clamp(.5+a*.95)*255;d[i*4+1]=clamp(.5-b*.95)*255;d[i*4+2]=clamp(.5+g)*255;d[i*4+3]=clamp((d2-d1)*3.2)*255}
  U.tN.value=tex(d,n,n,THREE.RGBAFormat);
  const m=new Uint8Array(n*n*4);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=y*n+x,gx=h[y*n+(x+1)%n]-h[y*n+(x+n-1)%n],gy=h[((y+1)%n)*n+x]-h[((y+n-1)%n)*n+x],s=4.5,l=1/Math.hypot(gx*s,gy*s,1);m[i*4]=(.5-gx*s*l*.5)*255;m[i*4+1]=(.5-gy*s*l*.5)*255;m[i*4+2]=(.5+.5*l)*255;m[i*4+3]=255}
  U.tNN.value=tex(m,n,n,THREE.RGBAFormat);
  // خيوط نور المية: فوتونات بتنكسر على موج حقيقي وتتجمع في القاع
  const c=256,acc=new Float32Array(c*c),W=[];for(let i=0;i<14;i++){const kx=Math.round(rnd(-6,6)),ky=Math.round(rnd(-6,6))||2;W.push([kx,ky,rnd(0,6.28),1/Math.hypot(kx,ky)])}
  const M=900;for(let y=0;y<M;y++)for(let x=0;x<M;x++){const a=x/M,b=y/M;let gx=0,gy=0;for(const w of W){const q=Math.cos((w[0]*a+w[1]*b)*6.28318+w[2])*w[3];gx+=w[0]*q;gy+=w[1]*q}
    const px=((a+gx*.0135)%1+1)%1*c,py=((b+gy*.0135)%1+1)%1*c,X=px|0,Y=py|0,fx=px-X,fy=py-Y,X1=(X+1)%c,Y1=(Y+1)%c;acc[(Y%c)*c+X%c]+=(1-fx)*(1-fy);acc[(Y%c)*c+X1]+=fx*(1-fy);acc[Y1*c+X%c]+=(1-fx)*fy;acc[Y1*c+X1]+=fx*fy}
  const e=new Uint8Array(c*c*4),avg=M*M/(c*c);for(let i=0;i<c*c;i++){e[i*4]=e[i*4+1]=e[i*4+2]=clamp(acc[i]/avg*.24)*255;e[i*4+3]=255}
  U.tC.value=tex(e,c,c,THREE.RGBAFormat);
}
export function noise3D(){const n=32,d=new Uint8Array(n*n*n),L=[4,8,16].map(p=>{const g=new Float32Array(p*p*p);for(let i=0;i<g.length;i++)g[i]=R();return[p,g]});
  for(let z=0,i=0;z<n;z++)for(let y=0;y<n;y++)for(let x=0;x<n;x++,i++){let v=0,a=.55;for(const[p,g]of L){const s=p/n,X=x*s,Y=y*s,Z=z*s,xi=X|0,yi=Y|0,zi=Z|0,w=t=>t*t*(3-2*t),fx=w(X-xi),fy=w(Y-yi),fz=w(Z-zi),q=(a_,b,c)=>g[((zi+c)%p*p+(yi+b)%p)*p+(xi+a_)%p];
    v+=a*lerp(lerp(lerp(q(0,0,0),q(1,0,0),fx),lerp(q(0,1,0),q(1,1,0),fx),fy),lerp(lerp(q(0,0,1),q(1,0,1),fx),lerp(q(0,1,1),q(1,1,1),fx),fy),fz);a*=.5}d[i]=clamp(v/.96)*255}
  const t=new THREE.Data3DTexture(d,n,n,n);t.format=THREE.RedFormat;t.unpackAlignment=1;t.minFilter=t.magFilter=THREE.LinearFilter;t.wrapS=t.wrapT=t.wrapR=THREE.RepeatWrapping;t.needsUpdate=true;return t}

/* ---------- ظلال ناعمة بتتفتح كل ما بعدت عن الجسم (PCSS) ---------- */
{const C=THREE.ShaderChunk;let s=C.shadowmap_pars_fragment;const a=s.indexOf('float getShadow('),b=s.indexOf('#if NUM_POINT_LIGHT_SHADOWS > 0',a);
  const mine=`
  uniform float uFr;float ign_(vec2 p){p+=uFr*5.588238;return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
  vec2 vog_(int i,float n,float r){float k=sqrt((float(i)+.5)/n),t=float(i)*2.39996+r;return k*vec2(cos(t),sin(t));}
  // مستويين ظل حي: قريب دقيق ومتوسط واسع، والبعيد محسوب على الأرض
  float pcss_( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 sc, float K ) {
    sc.xyz/=sc.w; vec2 e=abs(sc.xy-.5); if(max(e.x,e.y)>.498||sc.z>1.||shadowIntensity<.01) return 1.;
    float z=sc.z+shadowBias,rot=ign_(gl_FragCoord.xy)*6.2831,sum=0.,cnt=0.; vec2 px=1./shadowMapSize;
    for(int i=0;i<${Q.block};i++){float d=unpackRGBAToDepth(textureLod(shadowMap,sc.xy+vog_(i,${Q.block}.,rot)*px*7.*K,0.));if(d<z){sum+=d;cnt+=1.;}}
    if(cnt<.5) return 1.;
    float w=clamp((z-sum/cnt)*shadowRadius,.0,1.); vec2 r=mix(px*mix(1.1,1.5,step(1.5,K)),px*11.*K,w); float s=0.;
    for(int i=0;i<${Q.taps};i++){float d=unpackRGBAToDepth(textureLod(shadowMap,sc.xy+vog_(i,${Q.taps}.,rot)*r,0.));s+=step(z-w*.0012,d);}
    s/=${Q.taps}.; s=mix(s,1.,smoothstep(.42,.498,max(e.x,e.y)));
    return mix(1.,s,shadowIntensity);
  }
  float getShadow( sampler2D m, vec2 z, float i, float b, float r, vec4 c ){return pcss_(m,z,i,b,r,c,1.);}
  #if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
  float sunShadow(){
    DirectionalLightShadow a=directionalLightShadows[0];
    #if NUM_DIR_LIGHT_SHADOWS > 1
      vec3 n=vDirectionalShadowCoord[1].xyz/vDirectionalShadowCoord[1].w;vec2 e=abs(n.xy-.5);float m=max(e.x,e.y),f=smoothstep(.40,.47,m);
      if(m<.47&&n.z<1.){DirectionalLightShadow q=directionalLightShadows[1];float s=pcss_(directionalShadowMap[1],q.shadowMapSize,q.shadowIntensity,q.shadowBias,q.shadowRadius,vDirectionalShadowCoord[1],${((LO?46:62)/Q.near).toFixed(2)});
        if(f<.01)return s;return mix(s,pcss_(directionalShadowMap[0],a.shadowMapSize,a.shadowIntensity,a.shadowBias,a.shadowRadius,vDirectionalShadowCoord[0],1.),f);}
    #endif
    return pcss_(directionalShadowMap[0],a.shadowMapSize,a.shadowIntensity,a.shadowBias,a.shadowRadius,vDirectionalShadowCoord[0],1.);}
  #endif
  `;
  C.shadowmap_pars_fragment=(b>0?s.slice(0,a)+mine+s.slice(b):s.slice(0,a)+mine+'\n#endif\n');
  const lb=C.lights_fragment_begin,p0=lb.indexOf('#pragma unroll_loop_start',lb.indexOf('NUM_DIR_LIGHTS > 0')),p1=lb.indexOf('#pragma unroll_loop_end',p0)+23;
  C.lights_fragment_begin=lb.slice(0,p0)+`directionalLight=directionalLights[0];getDirectionalLightInfo(directionalLight,directLight);
  #ifdef G_SUN
   directLight.color*=gSun*cloudSh(vW);
  #endif
  #if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
   if(directLight.visible&&receiveShadow)directLight.color*=sunShadow();
  #endif
  RE_Direct(directLight,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);`+lb.slice(p1);}

/* ---------- GLSL مشترك ---------- */
export const SKY=`
uniform vec3 uZ,uMd,uH0,uH1,uGl;
vec3 skyCol(vec3 d,vec3 s){float y=max(d.y,0.),m=max(dot(d,s),0.);float az=max(dot(normalize(d.xz+1e-5),normalize(s.xz)),0.);
  vec3 c=mix(uMd,uZ,pow(y,.45));vec3 h=mix(uH0,uH1,az*az);
  c=mix(c,h,exp(-y*(6.5-2.*az)));
  c+=uGl*(pow(m,7.)*.28+pow(m,60.)*.75);return c;}`;
const HEAD=`
uniform float uRain,uWet,uTime,uNoise,uRough,uAO,uSSS,uCau,uRim,uBake,uMir,uWind;uniform vec3 uSun,uSunC,uShC,uFogC;uniform sampler2D tN,tNN,tC;
varying vec3 vW;varying vec3 vWN;varying vec3 vO;
uniform float uCl;float cloudSh(vec3 w){vec2 q=w.xz-w.y*uSun.xz/max(uSun.y,.2);float c=texture2D(tN,q*.00095+uTime*vec2(.00085,.0006)).r*.65+texture2D(tN,q*.0031+uTime*vec2(.0016,.0011)).g*.35;return 1.-uCl*smoothstep(.50,.66,c);}
`;
const CAU=`
float caustic(vec2 p){float a=textureLod(tC,p*.16+uTime*vec2(.021,.013),.6).r,b=textureLod(tC,p*.125-uTime*vec2(.017,-.019)+.37,.6).r;return min(a,b)*.8+a*b*.55;}
void sunken(vec3 w,vec3 n,inout vec3 col,inout vec3 em){ if(w.y<0.02&&abs(w.x-205.)<150.&&abs(w.z+10.)<150.){float d=max(0.,-w.y);
  col*=mix(vec3(.62,.60,.55),vec3(1.),step(.02,w.y));col*=exp(-d*vec3(.42,.10,.085));
  float k=smoothstep(.02,.45,d)*exp(-d*.16)*max(0.,n.y*.7+.3);float c=caustic(w.xz+w.y*uSun.xz/uSun.y);em+=col*uSunC*vec3(.85,1.05,1.)*(pow(c*2.3,2.)*.75+.08)*k*uCau*gSun;}}
`;
/* تفاصيل المنحدر المتصور من ناحيتين */
export const CLIFF=`uniform sampler2D tCli,tClin;
void cliff(vec3 w,vec3 n,float s,vec3 dx,vec3 dy,out vec3 al,out vec3 nr,out float h){float wx=smoothstep(.35,.65,abs(n.x)/(abs(n.x)+abs(n.z)+.001));al=vec3(0.);nr=vec3(0.);h=0.;
  if(wx<.99){float g=n.z<0.?-1.:1.;vec2 a=vec2(w.x*g,w.y)/s,x=dx.xy/s,y=dy.xy/s;vec3 q=textureGrad(tClin,a,x,y).rgb;al+=textureGrad(tCli,a,x,y).rgb*(1.-wx);h+=q.b*(1.-wx);nr+=vec3((q.r*2.-1.)*g,q.g*2.-1.,0.)*(1.-wx);}
  if(wx>.01){float g=n.x>0.?-1.:1.;vec2 a=vec2(w.z*g,w.y)/s,x=dx.zy/s,y=dy.zy/s;vec3 q=textureGrad(tClin,a,x,y).rgb;al+=textureGrad(tCli,a,x,y).rgb*wx;h+=q.b*wx;nr+=vec3(0.,q.g*2.-1.,(q.r*2.-1.)*g)*wx;}}
`;
const cols=c=>`vec3(${c.map(v=>v.toFixed(3)).join()})`;

/** يركّب كود إضافي جوه خامات three */
const BNC='{float up=.5-.5*normalize(vWN).y;reflectedLight.indirectDiffuse+=diffuseColor.rgb*(1.-metalnessFactor)*uSunC*max(uSun.y,.12)*vec3(.62,.44,.27)*up*mix(.30,1.,gSun)*.42*uSSS;}\n';
export function patch(m,o){for(const k in o)if(typeof o[k]==='string'&&k!=='key')o[k]=o[k].replace(/\/\/.*$/gm,'');m.defines=Object.assign({},m.defines,{G_SUN:1});
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U,o.u||{});
    s.vertexShader=HEAD+(o.vp||'')+s.vertexShader.replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\n'+(o.vn||'')).replace('#include <begin_vertex>','#include <begin_vertex>\nvO=position;\n'+(o.v||''))
      .replace('#include <project_vertex>',`#include <project_vertex>
      {vec4 q=vec4(transformed,1.);vec3 n_=objectNormal;
      #ifdef USE_INSTANCING
      q=instanceMatrix*q;n_=mat3(instanceMatrix)*n_;
      #endif
      vW=(modelMatrix*q).xyz;vWN=normalize(mat3(modelMatrix)*n_);}`);
    s.fragmentShader=s.fragmentShader.replace('void main() {',`${HEAD}
float gSun=1.;
vec3 tri3(vec3 p,vec3 n){n=abs(n);n/=n.x+n.y+n.z+.001;return texture2D(tN,p.zy).rgb*n.x+texture2D(tN,p.xz).rgb*n.y+texture2D(tN,p.xy).rgb*n.z;}
${CAU}${o.fp||''}
void main() {`)
      .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nvec3 V_=normalize(cameraPosition-vW);\n'+(o.f||''))
      .replace('#include <aomap_fragment>','#include <aomap_fragment>\n'+(o.key.startsWith('sand')?'':BNC)+(o.l||''))
      .replace('#include <opaque_fragment>',(o.e||'')+'\n#include <opaque_fragment>\nif(uMir>.5){float d_=distance(vW,cameraPosition);gl_FragColor.rgb=mix(gl_FragColor.rgb,uFogC*1.1,(1.-exp(-d_*.0022))*.8);}');
    if(o.post)o.post(s)};
  m.customProgramCacheKey=()=>o.key+Object.keys(o).join();return m}

/* ---------- خامات العربيات ---------- */
const DUST='vec3(.50,.375,.25)';
const carL=`{float a=mix(1.,vAO,uAO);reflectedLight.indirectDiffuse*=a;reflectedLight.indirectSpecular*=mix(1.,smoothstep(.1,.75,vAO),uAO);
 reflectedLight.directDiffuse*=mix(1.,a,.45);reflectedLight.directSpecular*=mix(1.,a,.45);
 #ifdef USE_CLEARCOAT
 clearcoatSpecularIndirect*=mix(1.,smoothstep(.1,.75,vAO),uAO);
 #endif
}`;
const RF=`#include <lights_fragment_maps>
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
{vec3 rn=inverseTransformDirection(geometryNormal,viewMatrix);vec3 rc=min(textureLod(tRef,reflect(-V_,rn),material.roughness*6.5).rgb,vec3(12.));radiance=mix(radiance,rc,uRef*smoothstep(.62,.30,material.roughness));
 #ifdef USE_CLEARCOAT
 vec3 cn=inverseTransformDirection(geometryClearcoatNormal,viewMatrix);clearcoatRadiance=mix(clearcoatRadiance,min(textureLod(tRef,reflect(-V_,cn),.35).rgb,vec3(12.)),uRef);
 #endif
}
#endif`;
const refl=s=>{s.fragmentShader=s.fragmentShader.replace('#include <lights_fragment_maps>',RF)};
const carV={vp:'attribute float ao;varying float vAO;\n',v:'vAO=ao;',fp:'uniform samplerCube tRef;uniform float uRef;varying float vAO;uniform float uDirt,uDmg,uVis;uniform vec3 uHot;\n'};
export function carMaterials(o){ // o:{paint,paint2,cage,dirt}
  const st={uDirt:u(o.dirt??.5),uDmg:u(0),uVis:u(1),uHot:u(new THREE.Color(0,0,0))};
  const P=(m,key,f,e)=>patch(m,{...carV,u:st,key:'car'+key,f:'gSun=uVis;\n'+f,l:carL,e,post:refl});
  const S=(c,r,mt,x)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:mt,...x});
  // تراب بيتجمع تحت، وخدوش بتزيد مع الخبطات
  const dust=`{vec3 t=tri3(vO*.55,vWN);float d=clamp((.95-vO.y)*.85+(t.r-.5)*1.3+max(vWN.y,0.)*.18,0.,1.)*uDirt;d=smoothstep(.12,.95,d);diffuseColor.rgb=mix(diffuseColor.rgb,${DUST},d*.85);roughnessFactor=mix(roughnessFactor,.95,d);metalnessFactor*=1.-d;
   #ifdef USE_CLEARCOAT
   gDust=d;
   #endif
  }`;
  const paintF=`{vec3 t=tri3(vO*.9+7.,vWN),t2=tri3(vO*3.7,vWN);float c=smoothstep(.70-uDmg*.34,.74-uDmg*.34,t.g*.62+t2.b*.45)*step(.02,uDmg);
    diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.20,.075,.03),vec3(.38,.37,.36),step(.52,t2.r)),c);roughnessFactor=mix(roughnessFactor,.8,c);gDust=max(gDust,c);
    float fl=texture2D(tN,vO.zy*9.+vO.xx*5.).b;roughnessFactor+=(fl-.5)*.18;}`;
  const cc='float gDust=0.;\n';
  const coat=s=>{refl(s);s.fragmentShader=s.fragmentShader.replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.clearcoat*=1.-gDust;').replace('float gSun=1.;','float gSun=1.;float gDust=0.;')};
  const paint=(c,k)=>{const m=new THREE.MeshPhysicalMaterial({color:c,roughness:.34,metalness:.5,clearcoat:1,clearcoatRoughness:.045});return patch(m,{...carV,u:st,key:'paint',f:'gSun=uVis;\n'+dust+paintF,l:carL,post:coat})};
  // خريطة الخشونة: نفس المعدن، جزء كروم بيلمع وجزء صدأ مطفي
  const rustF=k=>`{vec3 t=tri3(vO*.62+3.,vWN),t2=tri3(vO*2.9,vWN);float r=smoothstep(${k}-.07,${k}+.05,t.r*.6+t.g*.25+t2.b*.3+(1.-vAO)*.22+uDmg*.12);
    vec3 rc=mix(vec3(.115,.036,.014),vec3(.46,.17,.045),t2.r*t2.r*1.5);
    float R_=mix(.10+.22*t2.g*t2.g,.93,r);roughnessFactor=mix(.5,R_,uRough);metalnessFactor=mix(.6,mix(1.,.0,r),uRough);diffuseColor.rgb=mix(vec3(.40,.33,.28),mix(diffuseColor.rgb,rc,r),uRough);}`;
  const M={};
  M.paint=paint(o.paint);M.paint2=paint(o.paint2);
  M.panel=paint(o.paint);
  M.cage=P(S(o.cage??0x15171a,.42,.5),'cage',dust);
  M.black=P(S(0x101113,.62,.1),'cage',dust);
  M.metal=P(S(0x5d5c5a,.45,.9),'cage',dust);
  M.glass=P(S(0x0a0f10,.05,.0,{envMapIntensity:1.5,transparent:true,opacity:.42,depthWrite:false}),'glass',`{vec3 t=tri3(vO*.8,vWN);float d=smoothstep(.45,.9,t.r+(1.25-vO.y)*.5)*uDirt*.5;diffuseColor.rgb=mix(diffuseColor.rgb,${DUST},d*.7);roughnessFactor=mix(.05,.8,d);diffuseColor.a=mix(.60+.38*pow(1.-abs(dot(vWN,V_)),2.5),.93,d*.8);}`);
  M.chrome=P(S(0xf3efe8,.09,1),'chrome',rustF('.86'));
  M.rust=P(S(o.rustBase??0xcfc7bc,.5,1),'rust',rustF(o.rustK??'.60'));
  M.plate=P(S(0xb9b3aa,.4,1),'plate',rustF('.72'));
  M.rubber=P(S(0x16140f,.92,0),'rub',`{vec3 t=tri3(vO*1.3,vWN);diffuseColor.rgb=mix(diffuseColor.rgb,${DUST}*.8,smoothstep(.35,.8,t.r+uDirt*.25)*.6);}`);
  // Fresnel: حد مضيء بيرسم كل شوكة
  M.spike=P(S(0x2a2624,.38,1),'spike',rustF('.80'),`{float f=pow(1.-clamp(dot(normalize(vWN),V_),0.,1.),2.4);outgoingLight+=uRim*(f*(vec3(2.6,1.15,.45)*(.6+.6*max(0.,dot(-V_,uSun)))+uHot*3.4)+uHot*.10);}`);
  M.lightF=S(0xfff1d0,.2,0,{emissive:0xffd9a0,emissiveIntensity:3.2});
  M.lightR=S(0x400606,.3,0,{emissive:0xff1a08,emissiveIntensity:1.6});
  M._st=st;return M}

/* ---------- قراءة موديلات Blender ---------- */
const cache={};
export function decode(name,src){if(cache[name])return cache[name];const s=atob(src.b),b=new Uint8Array(s.length);for(let i=0;i<b.length;i++)b[i]=s.charCodeAt(i);const out={};
  for(const nd in src.h){out[nd]={};for(const mt in src.h[nd]){const[nv,ni,big,p,n,a,x,qk]=src.h[nd][mt],g=new THREE.BufferGeometry(),q=new Int16Array(b.buffer,p,nv*3),f=new Float32Array(nv*3);for(let i=0;i<f.length;i++)f[i]=q[i]/qk;
    g.setAttribute('position',new THREE.BufferAttribute(f,3));g.setAttribute('normal',new THREE.BufferAttribute(new Int8Array(b.buffer,n,nv*3),3,true));g.setAttribute('ao',new THREE.BufferAttribute(new Uint8Array(b.buffer,a,nv),1,true));
    g.setIndex(new THREE.BufferAttribute(big?new Uint32Array(b.buffer,x,ni):new Uint16Array(b.buffer,x,ni),1));out[nd][mt]=g}}return cache[name]=out}
export function decodeRock(r){const f=(s,T)=>{const a=atob(s),b=new Uint8Array(a.length);for(let i=0;i<b.length;i++)b[i]=a.charCodeAt(i);return new T(b.buffer)};const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.BufferAttribute(f(r.p,Float32Array),3));g.setAttribute('normal',new THREE.BufferAttribute(f(r.n,Int8Array),3,true));g.setAttribute('uv',new THREE.BufferAttribute(f(r.u,Float32Array),2));g.setIndex(new THREE.BufferAttribute(f(r.i,Uint16Array),1));g.lod=['l','m'].map(k=>{if(!r[k])return g;const q=new THREE.BufferGeometry();for(const a in g.attributes)q.setAttribute(a,g.attributes[a]);q.setIndex(new THREE.BufferAttribute(f(r[k],Uint16Array),1));return q});return g}
/* السواق: خوذة وكتاف ودريكسيون */
const dM={};function driver(x,y,z,s){const g=new THREE.Group(),S=(c,r,m=0)=>dM[c]||(dM[c]=new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m})),A=(q,m,a,b,c,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1)=>{const h=new THREE.Mesh(q,m);h.position.set(a,b,c);h.rotation.set(rx,ry,rz);h.scale.set(sx,sy,sz);g.add(h)};
  const suit=S(0x39424a,.85),hel=S(0xd8d2c4,.28),dk=S(0x101214,.5),glv=S(0x8a2a1a,.8);A(new THREE.SphereGeometry(.15,18,14),hel,0,.06,0,0,0,0,.94,1.05,1.12);A(new THREE.SphereGeometry(.135,16,10,0,6.3,.95,.75),S(0x0a0c0e,.08,.3),0,.065,.028,0,0,0,.98,1,1.12);A(new THREE.CapsuleGeometry(.16,.26,4,12),suit,0,-.28,-.03,-.12,0,0,1.25,1,.8);A(new THREE.CapsuleGeometry(.065,.22,3,8),suit,.24,-.24,.11,-1.0,0,.25);A(new THREE.CapsuleGeometry(.065,.22,3,8),suit,-.24,-.24,.11,-1.0,0,-.25);
  A(new THREE.CapsuleGeometry(.05,.2,3,8),suit,.20,-.24,.33,-1.45,0,0);A(new THREE.CapsuleGeometry(.05,.2,3,8),suit,-.20,-.24,.33,-1.45,0,0);A(new THREE.SphereGeometry(.055,8,6),glv,.16,-.2,.47);A(new THREE.SphereGeometry(.055,8,6),glv,-.16,-.2,.47);A(new THREE.TorusGeometry(.18,.017,7,22),dk,0,-.2,.50,-.35);A(new THREE.BoxGeometry(.46,.62,.12),dk,0,-.22,-.24,-.12);g.position.set(x,y,z);g.scale.setScalar(s);g.userData.head=g.children[0];return g}
export function buildCar(name,src,mats,dim){const D=decode(name,src[name]),E=src[name+'L']&&decode(name+'L',src[name+'L']),root=new THREE.Group(),body=new THREE.Group(),wheels=[],hi=[],lo=[];root.add(body);
  const add=(X,nd,par,out,vis)=>{const g=new THREE.Group();for(const mt in X[nd]){const m=new THREE.Mesh(X[nd][mt],mats[mt]);m.castShadow=!mt.startsWith('light');m.receiveShadow=true;m.userData.mt=mt;g.add(m)}g.visible=vis;par.add(g);out.push(g)},both=(nd,p)=>{add(D,nd,p,hi,true);if(E)add(E,nd,p,lo,false)};
  both('body',body);
  for(const[nd,x,y,z]of dim){for(const s of[1,-1]){const piv=new THREE.Group(),sp=new THREE.Group(),fl=new THREE.Group();piv.position.set(x*s,y,z);if(s<0)fl.rotation.y=Math.PI;both(nd,fl);sp.add(fl);piv.add(sp);root.add(piv);wheels.push({piv,sp,x:x*s,y,z,r:y,front:z>0})}}
  {const T=dim[0][1]>.99?(name==='truck'?[.30,1.42,.12,1]:[.30,1.36,-.05,1]):[0,1.16,-.05,.86];body.add(driver(...(({hero:[0,1.17,-.02,.92],rival:[0,1.17,-.02,.92]})[name]||T)))}
  let cur=0;return{root,body,wheels,mats,setLod(l){l=E?l:0;if(l===cur)return;cur=l;hi.forEach(g=>g.visible=!l);lo.forEach(g=>g.visible=!!l)}}}
export const DIM={hero:[['wheelF',.98,.50,1.55],['wheelR',1.0,.54,-1.45]],rival:[['wheelF',.98,.54,1.55],['wheelR',1.0,.56,-1.45]],truck:[['wheelF',1.0,.56,1.62],['wheelR',1.0,.58,-1.62]],jeep:[['wheelF',1.0,.56,1.52],['wheelR',1.0,.56,-1.45]]};

/* ---------- السما وإضاءة البيئة ---------- */
export function makeSky(scene,renderer){
  const mat=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{...U,uG:u(0),tS:u(null),sm:u(new THREE.Vector4())},vertexShader:'varying vec3 d;void main(){d=(modelMatrix*vec4(position,0.)).xyz;gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*d,1.);gl_Position.z=gl_Position.w*.99999;}',
    fragmentShader:`varying vec3 d;uniform vec3 uSun,uSunC;uniform sampler2D tN;uniform float uTime,uG,uNight,uRain;uniform sampler2D tS;uniform vec4 sm;${SKY}
    float h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
    vec3 photo(vec3 v){float e=asin(clamp(v.y,0.,1.))*57.2958,g=asin(uSun.y)*57.2958;e=e<g?e*sm.x/g:sm.x+(e-g)*(90.-sm.x)/(90.-g);float az=atan(v.x,v.z)-atan(uSun.x,uSun.z);vec2 q=vec2(fract(az/6.28318+.5),clamp(e/90.,.002,.998));return pow(textureLod(tS,q,0.).rgb,vec3(2.5))*sm.y;}
    void main(){vec3 v=normalize(d);bool ph=sm.x>.5;vec3 c=ph?photo(v):skyCol(v,uSun);float dn=1.-uNight;float m=dot(v,uSun);if(ph)c+=uGl*(pow(max(m,0.),220.)*1.6+pow(max(m,0.),24.)*.22);
      if(uNight>.5&&v.y>-.02&&uG<.5){float ho=smoothstep(.0,.22,v.y);
        for(int k=0;k<2;k++){float S=k==0?95.:190.;vec3 g=v*S,i=floor(g),f=fract(g)-.5;float r=h3(i+float(k)*7.);vec3 o=vec3(h3(i+3.1),h3(i+5.7),h3(i+9.3))-.5;float q=length(f-o*.55);float st=smoothstep(k==0?.13:.19,0.,q)*step(k==0?.955:.93,r);c+=st*mix(vec3(1.,.75,.55),vec3(.65,.8,1.),h3(i+1.7))*(k==0?2.4:.8)*(.65+.35*sin(uTime*(2.+r*4.)+r*90.))*ho;}
        vec3 ax=normalize(vec3(.62,.34,.52));float b=dot(v,ax);float n1=texture2D(tN,v.xz*.9+v.y*.4).r,n2=texture2D(tN,v.zx*2.6+v.y).g;float mw=exp(-b*b*20.);c+=(vec3(.060,.066,.115)*mw*(.35+1.5*n1*n1)+vec3(.12,.08,.07)*exp(-b*b*85.)*n1*(.3+n2))*ho*1.5;c*=1.-.5*exp(-b*b*150.)*smoothstep(.5,.75,n2)*ho;
        float md=smoothstep(.99935,.99950,m);c=mix(c,vec3(1.9,2.0,2.1)*(.62+.6*texture2D(tN,v.xy*5.5).r),md);}
      if(!ph&&v.y>.0){vec2 p=v.xz/(v.y+.16);float a=texture2D(tN,p*vec2(.035,.11)+uTime*.0006).r,b=texture2D(tN,p*vec2(.10,.29)+a*.12+uTime*.0009).g,e=texture2D(tN,p*vec2(.4,.9)).b;
        float k=smoothstep(.50,.80,a*.62+b*.42+(e-.5)*.12)*smoothstep(.02,.22,v.y);
        c=mix(c,mix(mix(uMd,uH0,.75)*1.15,uH1*1.5+uGl*.2,pow(max(m,0.),3.)),k*(uNight>.5?.28:.62));}
      if(uRain>.01){vec2 p=v.xz/(max(v.y,0.)+.22);float a=texture2D(tN,p*.055+uTime*.0011).r,b=texture2D(tN,p*.17+a*.10+uTime*.0019).g,e=texture2D(tN,p*.55+uTime*.003).b;float k=a*.55+b*.32+e*.13;vec3 g=mix(vec3(.40,.44,.48)*(.55+.45*dot(uH0,vec3(.4))),vec3(.026,.029,.040),uNight);g*=.55+1.05*smoothstep(.32,.70,k);g=mix(g,g*1.25+vec3(.10,.06,.03)*uNight*.35,exp(-max(v.y,0.)*7.));c=mix(c,g,uRain*.97);dn*=1.-uRain;}
      c+=dn*uSunC*(uG>.5?3.1*smoothstep(.9965,.9985,m):11.*smoothstep(.99976,.99986,m)+.65*pow(max(m,0.),1400.));
      if(uG>.5&&uNight>.5)c+=vec3(.5,.7,1.)*2.*smoothstep(.992,.997,m);
      if(uG>.5&&v.y<0.)c=mix(c,vec3(.56,.41,.27)*(uH1*.40+uZ*.4)*(.8+.25*max(0.,-v.y)),smoothstep(0.,-.06,v.y));
      gl_FragColor=vec4(c,1.);}`});
  const dome=new THREE.Mesh(new THREE.SphereGeometry(10,48,32),mat);dome.frustumCulled=false;dome.renderOrder=4;scene.add(dome);
  const s2=new THREE.Scene(),d2=new THREE.Mesh(dome.geometry,mat);s2.add(d2);const pm=new THREE.PMREMGenerator(renderer);let old=null;const imgs={};dome.load=async()=>{const tl=new THREE.TextureLoader();for(const k in TIMES)if(TIMES[k].sky)try{const t=await tl.loadAsync('./assets/'+TIMES[k].sky+'.webp');t.wrapS=THREE.RepeatWrapping;t.minFilter=t.magFilter=THREE.LinearFilter;t.generateMipmaps=false;imgs[k]=t}catch(e){}};
  dome.apply=k=>{const T=TIMES[k];SUN.set(...T.sun).normalize();for(const[a,b]of[['uZ','z'],['uMd','md'],['uH0','h0'],['uH1','h1'],['uGl','gl'],['uFogC','fogC']])U[a].value.setRGB(...T[b]);const rn=U.uRain.value;U.uSunC.value.setRGB(...T.light).lerp(new THREE.Color(.8,.85,.9),rn*.7).multiplyScalar(T.li*(1-.80*rn));U.uNight.value=T.night;U.uHeat.value=T.night?0:k==='day'?1:.35;U.uHeat.value*=1-rn;U.uCl.value=T.cl*(1-rn);mat.uniforms.tS.value=imgs[k]||null;if(imgs[k])mat.uniforms.sm.value.set(T.sk[0],T.sk[1],0,0);else mat.uniforms.sm.value.set(0,0,0,0);U.uLamp.value=T.night?1:k==='sunset'?.35:0;
    mat.uniforms.uG.value=1;const rt=pm.fromScene(s2,0,.1,100);mat.uniforms.uG.value=0;scene.environment=rt.texture;if(old)old.dispose();old=rt;scene.environmentIntensity=T.env;return T};
  return dome}
