(()=>{var Cs=Object.defineProperty;var tn=(e,n,t)=>()=>{if(t)throw t[0];try{return e&&(n=e(e=0)),n}catch(a){throw t=[a],a}};var _s=(e,n)=>()=>{try{return n||e((n={exports:{}}).exports,n),n.exports}catch(t){throw n=0,t}},Ds=(e,n)=>{for(var t in n)Cs(e,t,{get:n[t],enumerable:!0})};var Wi={};Ds(Wi,{default:()=>Is});var Is,Vi=tn(()=>{Is=`"use strict";(()=>{var Oe=self,Ee={width:0,height:0,left:0,top:0,hidden:!1,reducedMotion:!1,darkScheme:!1};for(let e of["HTMLElement","HTMLImageElement","HTMLVideoElement","HTMLCanvasElement","Element"])typeof Oe[e]!="function"&&(Oe[e]=class{});var $n=e=>({addEventListener(t,n){e.has(t)||e.set(t,new Set),e.get(t).add(n)},removeEventListener(t,n){e.get(t)?.delete(n)}}),zr=(e,t,n)=>{for(let a of[...e.get(t)??[]])a(n)},Eo=new Map,Kn={...$n(Eo),load:()=>Promise.resolve([]),check:()=>!0,ready:Promise.resolve(),announce(e){zr(Eo,"loadingdone",Object.assign(new Event("loadingdone"),{fontfaces:[{family:e}]}))}},Yn=new Map;Oe.document={...$n(Yn),get hidden(){return Ee.hidden},fonts:Kn,documentElement:null,body:null,createElement(e){if(e==="canvas")return new OffscreenCanvas(1,1);throw new Error(\`A glyph field in a worker cannot create a <\${e}>.\`)}};var Qn=e=>{Ee.hidden=e,zr(Yn,"visibilitychange",new Event("visibilitychange"))};Oe.window=self;typeof Oe.devicePixelRatio!="number"&&(Oe.devicePixelRatio=1);var jn=new Map,Mo=e=>/reduced-motion/.test(e)?Ee.reducedMotion:/color-scheme:\\s*dark/.test(e)?Ee.darkScheme:!1;Oe.matchMedia=e=>{let t=jn.get(e);t||jn.set(e,t={matches:Mo(e),events:new Map});let n=t;return{media:e,get matches(){return n.matches},...$n(n.events)}};var Zn=(e,t)=>{Ee.reducedMotion=e,Ee.darkScheme=t;for(let[n,a]of jn){let i=Mo(n);i!==a.matches&&(a.matches=i,zr(a.events,"change",Object.assign(new Event("change"),{matches:i,media:n})))}},Hr=new Set;Oe.ResizeObserver=class{constructor(e){this.callback=e}observe(){Hr.add(this.callback)}unobserve(){Hr.delete(this.callback)}disconnect(){Hr.delete(this.callback)}};var Xr=new Set,Jn=null,To=!0;Oe.IntersectionObserver=class{constructor(e){this.callback=e}observe(e){Jn=e,Xr.add(this.callback),queueMicrotask(()=>this.callback([{target:e,isIntersecting:To}]))}unobserve(){Xr.delete(this.callback)}disconnect(){Xr.delete(this.callback)}};var ea=(e,t,n,a)=>{let i=e!==Ee.width||t!==Ee.height;if(Object.assign(Ee,{width:e,height:t,left:n,top:a}),i)for(let l of[...Hr])l([{target:Jn}])},ta=e=>{To=e;for(let t of[...Xr])t([{target:Jn,isIntersecting:e}])},wo=(e,t)=>{if(e==="pointerleave"){zr(Yn,"pointerleave",new Event("pointerleave"));return}let n=Object.assign(new Event(e),t,{composedPath:()=>[]});Oe.dispatchEvent(n)};typeof Oe.requestAnimationFrame!="function"&&(Oe.requestAnimationFrame=e=>setTimeout(()=>e(performance.now()),16),Oe.cancelAnimationFrame=e=>clearTimeout(e));function Fo(e){let t=e;return Object.defineProperties(t,{clientWidth:{get:()=>Ee.width,configurable:!0},clientHeight:{get:()=>Ee.height,configurable:!0},ownerDocument:{value:void 0,configurable:!0}}),t.getBoundingClientRect=()=>({left:Ee.left,top:Ee.top,x:Ee.left,y:Ee.top,width:Ee.width,height:Ee.height,right:Ee.left+Ee.width,bottom:Ee.top+Ee.height}),t.setAttribute=()=>{},t.removeAttribute=()=>{},t.dataset={},t.style={},e}var ra=e=>Object.keys(e.params);function ko(e){if(!e.length)return null;let t=e.map((l,c)=>{let o=ra(l);return\`struct Fx\${c}Params{\${o.length?o.map(u=>\`float \${u};\`).join(""):"float unused;"}};\`}).join(\`
\`),n=(l,c)=>{let o=ra(l),u=o.length?o.map((d,m)=>\`uFx[\${c*2+(m>>2)}].\${"xyzw"[m&3]}\`).join(","):"0.";return\`Fx\${c}Params params=Fx\${c}Params(\${u});\`},a={displace:["vec2 at=sampleAt;","sampleAt=at;"],shade:["vec3 color=rgb;vec3 ink=fxInk;float inkAmount=fxInkAmount;float glyph=fxGlyph;","fxInk=ink;fxInkAmount=inkAmount;fxGlyph=glyph;"]},i=l=>e.map((c,o)=>c[l]?\`{// effect "\${c.name}"
\${n(c,o)}\${a[l][0]}
\${c[l]}
\${a[l][1]}}\`:"").filter(Boolean).join(\`
\`);return{declarations:\`uniform vec4 uFx[8];
uniform vec4 uFxPointer;
uniform float uFxTime;
\${t}\`,displace:i("displace"),shade:i("shade")}}function Ao(e,t=new Float32Array(32)){return t.fill(0),e.slice(0,4).forEach((n,a)=>{ra(n).forEach((i,l)=>{t[a*8+l]=n.params[i]})}),t}var nl={none:3,flow:1,orb:2,drift:4,swell:5,caustics:6,contour:7,aurora:8,ripple:9,halo:10,interference:11,mesh:12,cascade:13,constellation:14},So=e=>nl[e]??3,Lo=\`#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0.,1.);}\`,Co=e=>e?\`
const float VSCALE=6.;
vec4 decodeFluid(vec4 t){return vec4((t.xy*2.-1.)*VSCALE,t.z,t.w);}
vec4 encodeFluid(vec4 v){return vec4(clamp(v.xy/VSCALE*.5+.5,0.,1.),clamp(v.z,0.,1.),1.);}\`:\`
vec4 decodeFluid(vec4 t){return t;}
vec4 encodeFluid(vec4 v){return vec4(v.xyz,1.);}\`,Po=e=>\`#version 300 es
precision highp float;
precision highp sampler2D;
uniform sampler2D uPrevious;
uniform vec2 uSize;
uniform float uAspect, uDt, uDecay, uEnergyDecay, uRadius, uSplat;
uniform vec2 uFrom, uTo, uForce;
out vec4 outColor;
\${Co(e)}
float segment(vec2 p,vec2 a,vec2 b){vec2 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/max(dot(ba,ba),1e-8),0.,1.);return length(pa-ba*h);}
void main(){
  vec2 uv=gl_FragCoord.xy/uSize;
  vec4 here=decodeFluid(texture(uPrevious,uv));
  vec4 state=decodeFluid(texture(uPrevious,uv-uDt*here.xy*vec2(1./uAspect,1.)));
  state.xy*=exp(-uDt*uDecay);
  state.z*=exp(-uDt*uEnergyDecay);
  if(uSplat>.5){
    vec2 scale=vec2(uAspect,1.);
    float d=segment(uv*scale,uFrom*scale,uTo*scale);
    float g=exp(-d*d/(uRadius*uRadius));
    state.xy+=uForce*g;
    state.z=min(1.,state.z+g*min(1.,length(uForce)*.5+.08));
  }
  float speed=length(state.xy);
  if(speed>5.)state.xy*=5./speed;
  outColor=encodeFluid(state);
}\`,al=e=>\`#version 300 es
precision highp float;
precision highp sampler2D;
uniform sampler2D uSource, uFluid;
uniform vec2 uResolution, uCell;
uniform float uCount, uBlend;
const float BAYER[16]=float[16](0.,8.,2.,10.,12.,4.,14.,6.,3.,11.,1.,9.,15.,7.,13.,5.);
uniform vec3 uRamp[6];
uniform float uRampCount;
// The gradient map: the tone run through the ramp's stops, evenly spaced, faintest first.
vec3 rampAt(float t){
  float x=clamp(t,0.,1.)*(uRampCount-1.);
  int i=int(min(floor(x),uRampCount-2.));
  vec3 a=uRamp[0],b=uRamp[1];
  for(int k=1;k<5;k++)if(k==i){a=uRamp[k];b=uRamp[k+1];}
  return mix(a,b,clamp(x-float(i),0.,1.));
}
uniform vec4 uSourceMap;
uniform int uScene;
uniform vec3 uInk, uHighlight;
uniform vec4 uBackground;
uniform float uBrightness, uContrast, uGamma, uInvert, uVignette, uSourceColor;
uniform float uRefraction, uGlow, uTime, uDrift, uFluidOn, uLod, uSaturation, uBackdrop, uShade, uHighlightAuto, uFluidMode;
uniform vec2 uFluidTexel;
uniform int uHoverMode;
uniform vec3 uLight;
uniform vec3 uTrail[12];
uniform float uLightRadius, uLightGain, uClock, uFlicker, uTrailAmount;
uniform sampler2D uTrailMap, uScope;
uniform float uScopeMode;
uniform vec2 uLevels;
// A moving source's levels, measured on the GPU (field-measure.ts), when uLevelsFromMap is set.
uniform sampler2D uLevelMap;
uniform float uLevelsFromMap;
// Shape sampling: each cell read in 3 by 5 parts and matched to the glyphs' own ink in those parts (see GlyphFieldOptions.sample).
uniform float uShapeOn, uShapeLod, uShapeTone, uShapeWindow, uShapeGate;
uniform sampler2D uShapes;
uniform int uMark;
uniform float uScale, uClearFeather, uClearShape, uOrder, uClearPointer;
// Text order by rows: each word's first glyph index and length, and how many words there are (0 reads the charset as one stream).
uniform vec2 uWords[8];
uniform float uWordCount;
uniform vec4 uClear;
uniform vec4 uPulse[4];
uniform sampler2D uTapMap;
uniform float uTapOn;
uniform sampler2D uClearMap;
uniform float uClearMapOn, uClearBend;
uniform vec2 uClearTexel;
layout(location=0) out vec4 outInk;
layout(location=1) out vec4 outUnder;
// The cell's light for bloom: its ink weighted by its tone, empty where the cell is blank. Only kept when bloom is on.
layout(location=2) out vec4 outGlow;
\${Co(e)}
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x),u.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*noise(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v;}
vec3 generated(vec2 uv,float aspect){
  vec2 p=(uv-.5)*vec2(aspect,1.)*uScale;
  if(uScene==1){
    float t=uTime*.08;
    vec2 q=vec2(fbm(p*1.6+t),fbm(p*1.6-t+3.1));
    return vec3(smoothstep(.28,.86,fbm(p*1.8+q*1.6+vec2(t*.6,-t*.4))));
  }
  if(uScene==2){
    float r=.36,d=length(p),a=uTime*.25;
    vec3 l=normalize(vec3(cos(a)*.8,.55,sin(a)*.6+.6));
    if(d<r){
      vec3 n=normalize(vec3(p.x,-p.y,sqrt(r*r-d*d)));
      float diffuse=max(dot(n,l),0.),rim=pow(1.-n.z,2.5);
      float lon=atan(n.x,n.z)+uTime*.35,lat=asin(clamp(n.y,-1.,1.));
      float bands=.5+.25*sin(lat*14.)+.25*sin(lon*6.);
      return vec3(clamp(diffuse*.85+rim*.5+bands*.12,0.,1.));
    }
    return vec3(exp(-pow((d-r)*9.,2.))*.35);
  }
  if(uScene==4){
    // Drift: a few broad lobes that wander slowly. Built for halftone, where large soft shapes read best.
    float t=uTime*.045;
    vec2 q=p*1.15;
    vec2 w=vec2(fbm(q*.7+vec2(t,-t*.7)),fbm(q*.7+vec2(4.3-t*.8,t+1.7)));
    float n=fbm(q+w*1.3+vec2(t*.4,t*.25));
    return vec3(smoothstep(.36,.74,n));
  }
  if(uScene==5){
    // Swell: three crossing swells, the second bent by the first, so crests roll diagonally instead of pooling.
    float t=uTime;
    float s=sin((dot(p,vec2(.94,.33))/.95-t/9.)*6.2831853);
    float c=sin((dot(p,vec2(.6,-.8))/.58-t/13.)*6.2831853+s*.9);
    float k=sin((dot(p,vec2(-.29,.96))/.36+t/17.)*6.2831853);
    return vec3(smoothstep(.3,.9,.5+.5*(s*.5+c*.35+k*.15)));
  }
  // The kit's background scenes. Each starts a little way in, so a reduced-motion still is already composed.
  float t=uTime+40.,px=uCell.y/uResolution.y*uScale;
  if(uScene==6){
    // Caustics: light focused by a moving water surface. Two layers of warped sine waves drift against each other; each draws
    // smooth filaments along its zero line, about a character wide. Where they cross the light lifts a little, never to a blot.
    float tt=t*.12,a=0.,b=0.;
    for(int l=0;l<2;l++){
      float f=float(l),sc=5.4+f*2.4;
      vec2 q=(l==0?p:mat2(.8,-.6,.6,.8)*p)*sc;
      q+=vec2(sin(q.y*.45+tt*(1.+f*.3)),cos(q.x*.4-tt*(.8+f*.4)))*1.3;
      float v=sin(q.x+1.4*sin(q.y*.7+tt))+sin(q.y*1.1+1.2*sin(q.x*.8-tt*1.3))*.9;
      float wv=max(fwidth(v),1e-4);
      float line=(1.-smoothstep(.2,1.5,abs(v)/wv))*(l==0?.78:.62)+exp(-abs(v)/(wv*5.))*.16;
      if(l==0)a=line;else b=line;
    }
    float pulse=.85+.15*sin(tt*3.+p.x*1.7-p.y*1.1);
    float light=max(a,b)+.3*min(a,b);
    return vec3(clamp(light*light*pulse,0.,.78));
  }
  if(uScene==7){
    // Contour: a slow terrain read as survey lines about a character wide at any size; every fifth is an index line.
    float tt=t*.02;
    vec2 q=p*1.15+vec2(tt,-tt*.6);
    float h=noise(q)*.62+noise(q*2.07+3.1)*.27+noise(q*4.3-tt+7.)*.11;
    h+=.08*sin(tt*2.+p.x*.8);
    float k=h*13.,w=max(fwidth(k),1e-4),d=abs(fract(k+.5)-.5)/w;
    float major=mod(floor(k+.5),5.)<.5?1.:0.;
    return vec3((1.-smoothstep(.35,1.25-major*.25,d))*mix(.55,1.,major));
  }
  if(uScene==8){
    // Aurora: three curtains at different distances hang from the top. Far ones sit higher and dimmer; the nearest is tallest
    // and brightest. Each folds slowly and is brightest along its lower hem, fading upward. The rays are set per character
    // column, so the curtains read as vertical strokes at any stage size, from a small card to a phone.
    float tt=t*.05,a=0.,cw=uCell.x/uResolution.x;
    float col=floor(uv.x/cw+.5);
    for(int n=0;n<3;n++){
      float f=float(n),near=f/2.;
      float x=p.x*(1.3-near*.4)+f*3.7;
      float hem=-.28+near*.3+.16*sin(x*1.3+tt*(.9+f*.25)+f*2.)+.045*sin(x*3.4-tt*1.5+f);
      float d=hem-p.y;
      float body=d>0.?exp(-d/(.14+near*.26))*(.45+.55*exp(-d/.03)):exp(-d*d/.0002);
      float fold=.5+.5*sin(x*2.1+tt*.9+f*1.7+.7*sin(x*.8-tt*.6));
      float ray=mix(hash(vec2(col,f*7.1)),noise(vec2(col*.18+f*9.,tt*.7+f)),.55);
      float layer=clamp(body*(.1+.9*fold*fold)*(.2+.8*ray)*(.4+near*.6)*4.2,0.,1.);
      a=1.-(1.-a)*(1.-layer);
    }
    return vec3(smoothstep(.12,.9,a));
  }
  if(uScene==9){
    // Ripple: still water. Drops land here and there, each a few rings that widen and fade; the pointer drops its own.
    float tone=0.,g=.72;
    vec2 q=p/g,id=floor(q);
    for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
      vec2 c=id+vec2(i,j),h=vec2(hash(c),hash(c+7.3));
      float period=5.+h.x*5.,age=fract(t*.3/period*4.+h.y);
      vec2 at=(c+.2+.6*h)*g;
      float d=length(p-at),r=age*.62;
      float rings=max(0.,cos((d-r)*34.))*exp(-pow((d-r)/.11,2.));
      tone+=rings*pow(1.-age,1.8)*smoothstep(0.,.06,age)*(.7+.3*h.x);
    }
    return vec3(clamp(tone*1.25,0.,1.));
  }
  if(uScene==10){
    // Halo: a slow breathing corona that frames the content, its rays turning. The ring fits the stage: wide on a desktop
    // hero, tall on a phone, so the whole halo stays on screen; the middle stays empty for a headline.
    vec2 r=vec2(min(.46,aspect*.4),min(.34,.36/max(aspect,.01)*.5+.2));
    vec2 e=p/r;
    float d=length(e),a=atan(e.y,e.x),tt=t*.07,k=min(r.x,r.y);
    float breathe=1.+.04*sin(tt*3.1);
    float rays=.5+.5*noise(vec2(a*3.2+tt,tt*.5))*(.6+.4*noise(vec2(a*7.-tt*1.2,3.+tt*.4)));
    float s=(d-breathe)*k;
    float rim=exp(-pow(s/.03,2.));
    float corona=exp(-max(0.,s)/(.1+.08*rays))*smoothstep(-.04,.015,s)*rays*smoothstep(.36,.12,s);
    return vec3(clamp(rim*(.55+.45*rays)+corona*.85,0.,1.));
  }
  if(uScene==11){
    // Interference: two ring grids from slowly orbiting centres. Where they cross, broad moire bands open and close.
    float tt=t*.05;
    vec2 a=vec2(-.3+.12*sin(tt),.07*cos(tt*1.3)),b=vec2(.3+.1*cos(tt*.8),-.06*sin(tt*1.1));
    float f=6.2831853/max(px*4.6,.004);
    float m=cos(length(p-a)*f)+cos(length(p-b)*f);
    return vec3(smoothstep(.7,2.,m));
  }
  if(uScene==12){
    // Mesh: four soft lights on slow Lissajous paths, a gradient mesh written in characters.
    float tt=t*.07,m=0.;
    for(int n=0;n<4;n++){
      float f=float(n)*1.7;
      vec2 c=vec2(.66*sin(tt*(.7+f*.13)+f),.34*cos(tt*(.9-f*.07)+f*1.3));
      float s=.3+.07*sin(tt+f);
      m+=exp(-dot(p-c,p-c)/(s*s))*(.8-float(n)*.1);
    }
    return vec3(smoothstep(.06,1.1,m));
  }
  if(uScene==13){
    // Cascade: streaks fall in three depths. Far ones are frequent, faint, short and slow; near ones rare, long, bright and
    // quick. Each has a bright head and a tail that fades behind it, and a column can carry two streaks at once.
    float tone=0.,cw=uCell.x/uResolution.x,ch=uCell.y/uResolution.y;
    float col=floor(uv.x/cw+.5);
    for(int n=0;n<3;n++){
      float f=float(n);
      for(int k=0;k<2;k++){
        float seed=f*13.1+float(k)*41.7,h=hash(vec2(col,seed));
        if(h<1.-(.5-f*.15))continue;
        float speed=(.045+f*.07)*(.75+.5*hash(vec2(col,seed+2.)));
        float tail=.12+f*.16,y=fract(t*speed+hash(vec2(col,seed+5.)))*(1.+tail*2.)-tail;
        float d=y-uv.y;
        if(d<0.||d>tail)continue;
        float head=d<ch*1.2?1.:0.;
        tone=max(tone,max(head*(.55+f*.22),pow(1.-d/tail,1.7)*(.28+f*.3)));
      }
    }
    return vec3(clamp(tone,0.,1.));
  }
  if(uScene==14){
    // Constellation: points wander in their own cells; neighbours close enough are linked by fine lines. Each point is a
    // bright core in a soft halo, so it reads at card size as well as full width.
    float g=.23,tt=t*.18;
    vec2 q=p/g,id=floor(q);
    vec2 pts[9];
    for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
      vec2 c=id+vec2(i,j);
      float h=hash(c),k=hash(c+3.7);
      pts[(j+1)*3+i+1]=c+.5+.36*vec2(sin(tt*(.6+h)+h*6.28),cos(tt*(.5+k)+k*6.28));
    }
    float line=0.,star=0.,lw=max(px/g,.02);
    for(int n=0;n<9;n++){
      vec2 e=q-pts[n];
      float d2=dot(e,e),tw=.8+.2*sin(tt*3.+float(n)*1.7);
      star=max(star,max(exp(-d2/(lw*lw*1.6)),.38*exp(-d2/(lw*lw*7.)))*tw);
      for(int m=n+1;m<9;m++){
        vec2 a=pts[n],ba=pts[m]-a;
        float len=length(ba);
        if(len>1.35)continue;
        float hh=clamp(dot(q-a,ba)/dot(ba,ba),0.,1.);
        float d=length(q-a-ba*hh);
        line=max(line,(1.-smoothstep(lw*.3,lw*.75,d))*smoothstep(1.35,.6,len)*.72);
      }
    }
    return vec3(clamp(max(line,star),0.,1.));
  }
  return vec3(0.);
}
// The source's brightness to the field's tone: levels, contrast and brightness, gamma, invert.
float transfer(float tone){
  vec2 levels=uLevelsFromMap>.5?texelFetch(uLevelMap,ivec2(0),0).rg:uLevels;
  tone=clamp((tone-levels.x)/max(levels.y-levels.x,.01),0.,1.);
  tone=clamp((tone-.5)*uContrast+.5+uBrightness,0.,1.);
  tone=pow(tone,1./uGamma);
  return uInvert>.5?1.-tone:tone;
}
// Hover scope: 1 where the pointer response may act. The map holds the source's soft subject coverage in alpha.
float hoverScope(vec2 uv){
  if(uScopeMode<.5||uScene!=0)return 1.;
  vec2 s=uv*uSourceMap.xy+uSourceMap.zw;
  vec4 scope=texture(uScope,clamp(s,0.,1.));
  // Red set: a source with no subject to key (measured on the GPU), where every scope acts everywhere.
  if(scope.r>.5)return 1.;
  float c=(s.x<0.||s.y<0.||s.x>1.||s.y>1.)?0.:scope.a;
  return uScopeMode<1.5?c:1.-c;
}
void main(){
  vec2 cell=floor(gl_FragCoord.xy);
  vec2 uv=(cell+.5)*uCell/uResolution;
  float aspect=uResolution.x/uResolution.y;
  float hs=hoverScope(uv);
  vec4 fluid=vec4(0.);
  // lift: signed tone change. The solver's flow brightens one side of each eddy and opens the other into gaps.
  float lift=0.,wake=0.,bend=1.,swirl=0.,speed=0.;
  if(uFluidOn>.5){
    vec4 raw=texture(uFluid,vec2(uv.x,1.-uv.y));
    if(uFluidMode>.5){
      vec2 v=raw.xy*uFluidTexel*vec2(aspect,1.)*hs;
      fluid=vec4(v,0.,1.);
      swirl=clamp(dot(v,vec2(.4,.65))*uGlow*.32,-.65,.65);
      speed=clamp(length(v)*uGlow*.055,0.,.38);
      bend=.4;
    } else {
      fluid=decodeFluid(raw);
      fluid.xyz*=hs;
      wake=clamp(fluid.z*uGlow,0.,1.);
      lift=wake*.55;
    }
  }
  vec2 drift=uDrift*.006*vec2(sin(uv.y*5.3+uTime*.6),cos(uv.x*4.1-uTime*.5));
  vec2 sampleAt=uv-vec2(fluid.x/aspect,-fluid.y)*uRefraction*bend+drift;
  float keep=0.;
  if(uClearMapOn>0.){
    // Text-shaped clear map: quiet right behind the content, and the field leans away from its edges so it flows round them.
    keep=texture(uClearMap,uv).r;
    vec2 t=uClearTexel*1.5;
    vec2 g=vec2(texture(uClearMap,uv+vec2(t.x,0.)).r-texture(uClearMap,uv-vec2(t.x,0.)).r,texture(uClearMap,uv+vec2(0.,t.y)).r-texture(uClearMap,uv-vec2(0.,t.y)).r);
    sampleAt+=g*vec2(1./aspect,1.)*uClearBend;
  }
  float spot=0.;
  if(uHoverMode==4||uHoverMode==5){
    vec2 d=(uv-uLight.xy)*vec2(aspect,1.);
    float q2=dot(d,d)/(uLightRadius*uLightRadius*2.2);
    // Loupe: flat-topped zoom with a soft rim. Reveal: a soft spot in the source's colours.
    if(uHoverMode==4) sampleAt-=(uv-uLight.xy)*exp(-q2*q2)*.45*uLight.z*min(1.,uLightGain*1.6)*hs;
    else spot=exp(-q2*1.6)*uLight.z*min(1.,uLightGain*1.6)*hs;
  }
  vec3 rgb,glow=vec3(0.);
  float sub[15];float subMean=-1.,subLo=0.,subHi=0.;
  if(uScene==0){
    vec2 s=sampleAt*uSourceMap.xy+uSourceMap.zw;
    bool inside=!(s.x<0.||s.y<0.||s.x>1.||s.y>1.);
    rgb=inside?textureLod(uSource,s,uLod).rgb:vec3(0.);
    if(uShapeOn>.5){
      vec2 cu=uCell/uResolution;
      subMean=0.;subLo=1.;subHi=0.;
      for(int j=0;j<5;j++)for(int i=0;i<3;i++){
        vec2 o=(vec2((float(i)+.5)/3.,(float(j)+.5)/5.)-.5)*cu,ss=(sampleAt+o)*uSourceMap.xy+uSourceMap.zw;
        float v=(ss.x<0.||ss.y<0.||ss.x>1.||ss.y>1.)?transfer(0.):transfer(dot(textureLod(uSource,ss,uShapeLod).rgb,vec3(.2126,.7152,.0722)));
        sub[j*3+i]=v;subMean+=v;subLo=min(subLo,v);subHi=max(subHi,v);
      }
      subMean/=15.;
    }
    if(uBackdrop>0.){
      vec2 b=(uv-vec2(fluid.x/aspect,-fluid.y)*uRefraction*bend*.5)*uSourceMap.xy+uSourceMap.zw;
      glow=(b.x<0.||b.y<0.||b.x>1.||b.y>1.)?vec3(0.):textureLod(uSource,b,uLod+3.).rgb*uBackdrop;
    }
  } else rgb=generated(sampleAt,aspect);
  float tone=transfer(dot(rgb,vec3(.2126,.7152,.0722)));
  // Shape sampling takes its tone from its parts, so the character's ink matches the cell's.
  if(subMean>=0.)tone=subMean;
  float flick=0.,trailFold=0.;
  // Reveal: under the spot the characters take the source's own colour and a little more ink.
  if(spot>0.)lift=spot*.22;
  if(uHoverMode==2){
    // Lantern: a soft light and its fading tail lift the characters they pass. Nothing moves the image.
    vec2 ap=vec2(aspect,1.),d=(uv-uLight.xy)*ap;
    float r2=uLightRadius*uLightRadius,glowL=uLight.z*exp(-dot(d,d)/r2);
    for(int i=0;i<12;i++){vec2 e=(uv-uTrail[i].xy)*ap;glowL+=uTrail[i].z*exp(-dot(e,e)/(r2*.55));}
    glowL=min(glowL,1.)*hs;
    float grain=fract(sin(dot(cell,vec2(12.9898,78.233)))*43758.5453);
    lift=glowL*uLightGain*(.7+.6*grain);
    wake=glowL*.4;
    // A few letters at the light's rim step up the ramp and back, as if being retyped.
    flick=uFlicker*step(.9,fract(grain*13.7+floor(uClock*7.+grain*5.)*.37))*glowL*(1.-glowL)*4.;
  }
  if(uHoverMode==3){
    // Trail: the studio's ink field, as a 16-bit density. Sparse marks fill in, dense marks open up.
    vec4 ink=texture(uTrailMap,uv);
    float density=(ink.r*65280.+ink.g*255.)/65535.*uTrailAmount;
    float t=clamp(density/.38,0.,1.);
    trailFold=t*t*(3.-2.*t)*hs;
  }
  if(uFluidMode>.5&&uHoverMode==1){
    // Dark ground: any motion lights the characters. Lit ground: the flow lights one side of each eddy and opens the other.
    // A little cell-to-cell grain keeps the lit area a shimmer of letters rather than a solid block.
    float grain=fract(sin(dot(cell,vec2(12.9898,78.233)))*43758.5453);
    lift=mix(abs(swirl)*.5+speed,swirl+speed*.35,smoothstep(.12,.55,tone))*(.65+.7*grain);
    wake=clamp(lift*1.6,0.,1.);
  }
  // The resting tone, before the pointer's response: a clear zone may quiet the one and keep part of the other.
  float calm=tone;
  tone=clamp(tone+lift,0.,1.);
  tone+=(1.-2.*tone)*trailFold;
  // Pulses: rings sent by the interface (field.pulse()), e.g. on a save or a notification.
  for(int i=0;i<4;i++){
    if(uPulse[i].w<=0.)continue;
    float dist=length((uv-uPulse[i].xy)*vec2(aspect,1.)),front=uPulse[i].z*.95;
    float ring=exp(-pow((dist-front)/.1,2.))*uPulse[i].w*exp(-uPulse[i].z*.85);
    tone=clamp(tone+ring*.85,0.,1.);
  }
  if(uTapOn>0.){
    // A surface tap: a signed lift (16 bits) and a glint, worked out on the CPU over the photo's own medium.
    vec4 tap=texture(uTapMap,uv);
    float lift=(tap.r*65280.+tap.g*255.)/65535.*2.-1.;
    tone=clamp(tone+(lift*1.25+tap.b)*uTapOn,0.,1.);
  }
  tone*=1.-uVignette*smoothstep(.35,1.05,length((uv-.5)*vec2(min(aspect,1.8),1.)*2.));
  if(uClearMapOn>0.)tone*=1.-uClearMapOn*smoothstep(0.,1.,keep);
  if(uClear.z>0.){
    // Clear zone: the field fades out around content so text above it stays readable.
    vec2 half_=uClear.zw*.5*vec2(aspect,1.),q=(uv-uClear.xy-uClear.zw*.5)*vec2(aspect,1.);
    float dz;
    if(uClearShape>.5){vec2 e=abs(q)-half_;dz=length(max(e,0.))+min(max(e.x,e.y),0.);}
    else dz=(length(q/max(half_,vec2(1e-4)))-1.)*min(half_.x,half_.y);
    float keepZone=smoothstep(0.,uClearFeather,dz);
    tone=calm*keepZone+(tone-calm)*mix(keepZone,1.,uClearPointer);
  }
  // Blend: a shade between two characters takes the upper one in the share of cells a 4x4 Bayer pattern gives it.
  float level=tone*(uCount-1.),upper=fract(level)>=.5?1.:0.;
  if(uBlend>.5&&tone>.02&&tone<.98){
    ivec2 q=ivec2(mod(gl_FragCoord.xy,4.));
    upper=fract(level)>(BAYER[q.y*4+q.x]+.5)/16.?1.:0.;
  }
  if(subMean>=0.&&uOrder<.5&&tone>.008){
    // Shape: among the characters near the cell's tone, the one whose ink in each part best matches the cell's parts after the
    // hovers' lift. Each glyph's ink is scaled to its place on the ramp, so shape decides among glyphs and the ramp keeps the tone.
    float n=uCount-1.,d=tone-subMean,best=1e9,c0=floor(tone*n+.5);
    upper=0.;
    level=c0;
    // A cell without an edge in it keeps the character its tone gives: shape only decides where there is shape to follow.
    if(subHi-subLo>=uShapeGate)for(int k=-6;k<=6;k++){
      float g=c0+float(k);
      if(abs(float(k))>uShapeWindow||g<1.||g>n)continue;
      float r=g/n,scale=r/max(texelFetch(uShapes,ivec2(15,int(g)),0).r,.004),e=0.;
      for(int i=0;i<15;i++){float q=clamp(sub[i]+d,0.,1.)-texelFetch(uShapes,ivec2(i,int(g)),0).r*scale;e+=q*q;}
      e=e/15.+uShapeTone*(tone-r)*(tone-r);
      if(e<best){best=e;level=g;}
    }
  }
  float index=min(uCount-1.,floor(level)+upper+(flick>.5&&tone>.02?1.:0.));
  if(uOrder>1.5){
    // Scatter order: each cell keeps one character picked from the charset by a hash of its place, and the tone sets how
    // strongly it shows rather than which character it is, so a field of letters brightens and fades like a lit screen.
    index=tone>.008?1.+min(uCount-2.,floor(hash(cell*.731+vec2(19.17,3.71))*(uCount-1.))):0.;
  } else if(uOrder>.5){
    // Text order: the charset after its blank is read in sequence along each row, each row a few letters on, so words stay
    // legible. Every letter is there; the tone sets how strongly it shows, so the words fade out toward the field's quiet edges.
    float n=max(1.,uCount-1.);
    index=tone>.015?1.+mod(cell.x+cell.y*(floor(n*.38)+1.),n):0.;
    if(uWordCount>.5&&tone>.015){
      // One word a row, repeated with a space between, rows taking the words in turn and each a few letters along.
      int k=int(mod(cell.y,uWordCount));
      vec2 word=uWords[0];
      for(int i=1;i<8;i++)if(i==k)word=uWords[i];
      float at=mod(cell.x+cell.y*3.,word.y+1.);
      index=at<word.y?word.x+at:0.;
    }
  }
  vec3 hue=rgb/max(max(rgb.r,rgb.g),max(rgb.b,.03));
  hue=mix(vec3(dot(hue,vec3(.2126,.7152,.0722))),hue,uSaturation);
  vec3 base=uRampCount>1.5?rampAt(tone):uInk;
  vec3 ink=mix(base*mix(1.,.3+.7*tone,uRampCount>1.5?0.:uShade),clamp(hue*(.38+.62*tone),0.,1.),uSourceColor);
  // Scatter, text and inlay carry the tone in the ink's strength, which the pixel pass reads back as opacity or tile shade.
  if(uOrder>1.5||(uOrder>.5&&uMark==0)||uMark==17)ink=mix(uInk,hue,uSourceColor)*tone;
  vec3 lifted=uHighlightAuto>.5?ink/max(max(ink.r,ink.g),max(ink.b,.06)):uHighlight;
  ink=mix(ink,lifted,wake*.7);
  if(spot>0.)ink=mix(ink,clamp(rgb/max(max(rgb.r,rgb.g),max(rgb.b,.08))*(.45+.55*tone),0.,1.),spot);
  float underAlpha=max(uBackground.a,min(1.,max(glow.r,max(glow.g,glow.b))));
  vec3 under=min(uBackground.rgb*uBackground.a+glow,vec3(underAlpha));
  // Glyphs keep their atlas index, exact in 8 bits; the other marks keep the tone, and empty where the charset is blank.
  outInk=vec4(ink,uMark==0||uMark==17?index/255.:uMark==1?(tone>.003?tone:0.):index>0.?max(tone,1./255.):0.);
  outUnder=vec4(under,underAlpha);
  // Highlights carry most of the light, as a lens blooms: the tone squared, so mid tones glow a little and shadows not at all.
  float lit=outInk.a>0.?tone*tone:0.;
  outGlow=vec4(ink*lit,lit);
}\`,qr=(e,t=[])=>{let n=al(e),a=ko(t);if(!a)return n;let i=(c,o,u,d=!1)=>{let m=c.indexOf(o);if(m<0||c.indexOf(o,m+1)>=0)throw new Error(\`The cell pass lost its effect anchor: \${o}\`);return d?c.slice(0,m)+u+c.slice(m):c.slice(0,m+o.length)+u+c.slice(m+o.length)},l=i(n,"void main(){",\`\${a.declarations}
\`,!0);return l=i(l,"float aspect=uResolution.x/uResolution.y;",\`
  vec2 pointer=uFxPointer.xy;float pointerOn=uFxPointer.z,motion=uFxPointer.w,time=uFxTime;
  vec3 fxInk=vec3(0.);float fxInkAmount=0.,fxGlyph=0.;\`),l=i(l,\`+drift;
\`,\`\${a.displace}
\`),l=i(l,"  tone*=1.-uVignette*",\`\${a.shade}
  tone=clamp(tone,0.,1.);
\`,!0),l=i(l,"+(flick>.5&&tone>.02?1.:0.));",\`
  if(tone>.008)index=clamp(index+floor(fxGlyph+.5),tone>.008?1.:0.,uCount-1.);\`),l=i(l,"ink=mix(ink,lifted,wake*.7);",\`
  ink=mix(ink,clamp(fxInk,0.,1.),clamp(fxInkAmount,0.,1.));\`),l},ol=\`#version 300 es
precision highp float;
precision highp sampler2D;
uniform sampler2D uAtlas, uCells, uUnder;
uniform vec2 uResolution, uCell, uPitch;
uniform float uColumns, uDotScale, uSourceColor;
uniform vec2 uDir;
uniform int uMark;
// Inlay accents: share of tiles, letter shuffle span, a seed that steps a few times a second, charset length.
uniform vec4 uInlay;
// Line marks: pitch in cell heights, weight, the share of cells that sparkle.
uniform vec4 uLine;
uniform vec4 uFade;
// Finishing passes: bloom amount and radius in cells, scanlines, grain; chromatic split, curvature, time, rows per scanline pair.
uniform vec4 uPost, uPost2;
// Vignette, glitch, dust, tint amount; the tint's colour and blend (0 colour, 1 multiply, 2 screen, 3 overlay).
uniform vec4 uPost3, uTint;
uniform sampler2D uGlow;
out vec4 outColor;
const float BAYER[16]=float[16](0.,8.,2.,10.,12.,4.,14.,6.,3.,11.,1.,9.,15.,7.,13.,5.);
uniform vec3 uRamp[6];
uniform float uRampCount;
// The gradient map: the tone run through the ramp's stops, evenly spaced, faintest first.
vec3 rampAt(float t){
  float x=clamp(t,0.,1.)*(uRampCount-1.);
  int i=int(min(floor(x),uRampCount-2.));
  vec3 a=uRamp[0],b=uRamp[1];
  for(int k=1;k<5;k++)if(k==i){a=uRamp[k];b=uRamp[k+1];}
  return mix(a,b,clamp(x-float(i),0.,1.));
}
// The Studio's print defaults: roughness .35, seed 7, registration .2 and its coral second ink. The screen angle is uDir (-35deg).
const float ROUGH=.35,SEED=7.;
const vec3 SECOND=vec3(.925,.404,.322);
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
// Coverage of a signed distance given in device pixels.
float cover(float d){return clamp(.5-d,0.,1.);}
float box(vec2 p,vec2 lo,vec2 hi){vec2 a=clamp(p-lo,0.,1.)*clamp(hi-p,0.,1.);return a.x*a.y;}
float disc(vec2 p,vec2 c,float r){return r>.05?cover(length(p-c)-r):0.;}
float ellipse(vec2 p,vec2 c,vec2 r,float a){vec2 d=p-c;d=vec2(cos(a)*d.x+sin(a)*d.y,-sin(a)*d.x+cos(a)*d.y);float k=length(d/r);return cover((k-1.)*min(r.x,r.y));}
// World-anchored parallel cuts across direction d: period and width in cell heights, so lines run on from cell to cell.
float cuts(vec2 w,vec2 d,float period,float width,float px){
  if(width<=0.)return 0.;
  float proj=dot(vec2(-d.y,d.x),w);
  return cover((abs(fract(proj/period+.5)-.5)*period-width*.5)*px);
}
// Lays an ink over what is already down, multiplying where they overlap, as transparent inks do on paper.
void lay(inout vec3 rgb,inout float a,vec3 c,float k){
  float next=a+k*(1.-a);
  rgb=next>0.?(rgb*a*(1.-k)+mix(c,rgb*c,a)*k)/next:c;
  a=next;
}
vec4 drawAt(vec2 frag){
  vec2 DIR=uDir;
  // The pitch is the atlas cell, or a fractional one under cellFit 'fill', where each glyph sits centred in its stretched cell.
  vec2 cell=floor(frag/uPitch);
  vec4 ink=texelFetch(uCells,ivec2(cell),0),under=texelFetch(uUnder,ivec2(cell),0);
  vec2 local=frag-cell*uPitch;
  float coverage;
  vec3 rgb=ink.rgb;
  // Scatter and inlay: the cell's strength, read back from its ink, and the ink itself at full strength.
  float strength=1.;
  if(uFade.w>.5){
    float top=max(rgb.r,max(rgb.g,rgb.b));
    strength=uSourceColor>.5?top:clamp(top/max(max(uFade.r,max(uFade.g,uFade.b)),.004),0.,1.);
    rgb=uSourceColor>.5?rgb/max(top,.004):uFade.rgb;
  }
  if(uMark==0||uMark==17){
    float index=floor(ink.a*255.+.5);
    // Inlay shuffle: every tiled cell takes a letter from the upper charset, traded for a neighbour a few times a second, so a
    // tiled body flickers through its letters rather than banding by tone; the tile's shade still carries the tone.
    float hs=hash(cell*.917+uInlay.z*1.37);
    if(uMark==17&&uInlay.y>0.&&index>0.&&(index>=uInlay.w*.62||strength>=.2))index=clamp(max(index,ceil(uInlay.w*.62)+1.)+floor((hs-.5)*(2.*uInlay.y+1.)),ceil(uInlay.w*.62),uInlay.w-1.);
    ivec2 tile=ivec2(int(mod(index,uColumns)),int(floor(index/uColumns)));
    vec2 texel=floor(local-floor((uPitch-uCell)*.5));
    coverage=all(greaterThanEqual(texel,vec2(0.)))&&all(lessThan(texel,uCell))?texelFetch(uAtlas,tile*ivec2(uCell)+ivec2(texel),0).a:0.;
    if(uMark==17){
      // Inlay: a gapped tile in the ink, lighter the denser the cell, with its character set into it in a darker shade. Faint
      // cells keep only the character, so a shape's edge frays into specks; empty cells show a hairline grid.
      vec2 p=local+.5;
      float gap=max(1.,floor(min(uPitch.x,uPitch.y)*.08+.5));
      float plate=index>0.?smoothstep(.2,.32,strength)*box(p,vec2(0.),uPitch-gap):0.;
      // Tile and letter are the ink at two strengths over whatever ground lies below, so the inlay reads on light and dark pages:
      // the tile strengthens with the tone and the letter is cut back toward the ground.
      float face=(.18+.8*smoothstep(.05,.8,strength))*plate;
      // With shuffle on, tiles also vary a little in shade, as worn inlay does.
      if(uInlay.y>0.)face*=.8+.34*hs;
      float speck=coverage*min(1.,strength*6.)*(1.-plate);
      float grid=index>0.?0.:(1.-box(p,vec2(0.),uPitch-1.))*.035;
      float a=mix(face,face*.22,coverage*plate)+speck;
      // Accents: a few lit tiles carry a coloured letter, a tinted tile or a white glint, picked afresh with the seed.
      float ha=hash(cell*1.31+uInlay.z*.71+vec2(7.3,1.9));
      if(plate>0.&&ha<uInlay.x){
        float pick=hash(cell+uInlay.z*2.11+vec2(3.1,8.7));
        vec3 hue=pick<.16?vec3(.86,.27,.27):pick<.3?vec3(.92,.55,.2):pick<.42?vec3(.9,.78,.25):pick<.58?vec3(.35,.72,.38):pick<.72?vec3(.3,.72,.8):pick<.84?vec3(.32,.42,.92):vec3(.66,.42,.86);
        float kind=ha/uInlay.x;
        if(kind<.55){float k=coverage*plate;rgb=mix(rgb,hue,k);a=mix(a,1.,k);}
        else if(kind<.88){rgb=mix(rgb,hue,.55);}
        else{float k=coverage*plate;rgb=mix(rgb,vec3(1.),1.-k);a=mix(max(a,.96),face*.3,k);}
      }
      coverage=a>0.?a:grid;
    } else coverage*=strength;
  } else if(uMark==1){
    // Halftone: dot area follows tone, so midtones read true; edges are antialiased to one device pixel.
    float r=sqrt(ink.a)*min(uPitch.x,uPitch.y)*.5*uDotScale;
    coverage=ink.a>.003?clamp(r-length(local-uPitch*.5)+.5,0.,1.):0.;
  } else if(ink.a<=0.){
    coverage=0.;
  } else {
    float tone=ink.a,side=min(uPitch.x,uPitch.y);
    vec2 q=local/uPitch,c=uPitch*.5,p=local+.5;
    // Tiles fade with the tone in one ink, as the Studio's do; in source colour the colour already carries it.
    float fade=uSourceColor>.5?1.:tone,gap=max(.5,uPitch.x*.06),grain=hash(cell+SEED);
    vec2 w=(cell+q)*uPitch/uPitch.y;
    if(uMark==2)coverage=fade;
    else if(uMark==3)coverage=box(p,vec2(0.),uPitch-gap)*fade;
    else if(uMark==4){
      // Lego: a gapped brick, lit from above, with a raised stud ringed by its shadow.
      coverage=box(p,vec2(0.),uPitch-gap)*fade;
      rgb*=1.06-.14*q.y;
      float r=side*.28,d=length(local-c)-r,lit=clamp(dot(c-local,vec2(.6,.8))/r,-1.,1.);
      rgb=mix(rgb,mix(rgb,vec3(1.),.2+.12*lit),cover(d));
      rgb=mix(rgb,rgb*.72,cover(abs(d)-max(.5,side*.04)));
    } else if(uMark==5){
      // Voxel: an isometric cube; top, left and right faces at full, .72 and .42 strength.
      float h=.5*abs(q.x-.5);
      coverage=cover(-min(q.y-h,1.-h-q.y)*uPitch.y)*cover(-min(q.x,1.-q.x)*uPitch.x);
      coverage*=mix(q.x<.5?.72:.42,1.,cover((q.y-(.5-h))*uPitch.y))*fade;
    } else if(uMark==6){
      // Disco: a gapped mirror tile, its upper facet catching light and its lower in shade.
      coverage=box(p,vec2(0.),uPitch-gap)*fade;
      rgb=q.y<.35?mix(rgb,vec3(1.),.1+grain*.25):q.y>.65?rgb*.75:rgb;
    } else if(uMark==18){
      // Tick: a printed glow. A smooth wash carries the light; over it every cell holds one short upright tick whose strength
      // steps through four levels by a 4x4 ordered threshold, so the mid tones read as a crisp dither of ticks that brightens
      // toward the light and melts into the wash at its core. With a ramp the wash runs through it and the ticks sit a step up.
      ivec2 b=ivec2(mod(cell,4.));
      float th=(BAYER[b.y*4+b.x]+.5)/16.;
      float tw=max(1.,floor(uPitch.x*.28+.5)),tl=max(2.,floor(uPitch.y*.46+.5));
      vec2 lo=floor(c-vec2(tw,tl)*.5);
      float bar=box(p,lo,lo+vec2(tw,tl));
      float lvl=clamp(floor(tone*4.+th)/4.,0.,1.);
      float melt=1.-smoothstep(.7,.96,tone);
      float at=bar*melt*(.42+.58*lvl);
      bool ramped=uRampCount>1.5&&uSourceColor<.5;
      float aw=ramped?pow(smoothstep(.08,.88,tone),1.4):tone*tone*.92;
      vec3 W=ramped?rampAt(tone):rgb,T=ramped?rampAt(min(1.,lvl+.38)):rgb;
      float a=at+aw*(1.-at);
      rgb=a>0.?(T*at+W*aw*(1.-at))/a:W;
      coverage=a;
    } else if(uMark==19){
      // Bayer: one gapped square a cell, on or off by a 4x4 ordered threshold at two strengths, so a picture steps through
      // empty, half and full squares in the brand's tones, as pixel-dithered art does.
      ivec2 b=ivec2(mod(cell,4.));
      float th=(BAYER[b.y*4+b.x]+.5)/16.,g=max(1.,floor(min(uPitch.x,uPitch.y)*(1.-uDotScale)+.5));
      float lvl=tone>.5+th*.5?1.:tone>th*.5?.5:0.;
      // An empty cell keeps a small faint square, so the ground reads as a dot grid that the picture fills.
      vec2 d=floor(c-max(1.,floor(min(uPitch.x,uPitch.y)*.3))*.5);
      coverage=lvl>0.?box(p,vec2(0.),uPitch-g)*lvl:box(p,d,d+max(1.,floor(min(uPitch.x,uPitch.y)*.3)))*.35;
    } else if(uMark==7){
      // Dither: an ordered 4x4 Bayer screen at about five dots a cell, lit where the cell's tone passes the threshold.
      ivec2 b=ivec2(mod(floor(frag/max(1.,floor(side/5.))),4.));
      coverage=tone>(BAYER[b.y*4+b.x]+.5)/16.?1.:0.;
    } else if(uMark==8){
      // Hex: a flat-topped hexagon filling the cell.
      vec2 h=abs((local-c)/(uPitch*.49));
      coverage=cover(max(h.y-.866,h.x*.866+h.y*.5-.866)*side*.49)*fade;
    } else if(uMark==9){
      // LED: a round lamp with a soft halo and a specular glint, separated by an unlit matrix.
      float r=side*.39,d=length(local-c);
      coverage=max(cover(d-r),.3*exp(-pow(max(0.,d-r)/(side*.12),2.)))*fade;
      rgb=mix(rgb,vec3(1.),.35*disc(local,uPitch*vec2(.43,.4),side*.11));
    } else if(uMark==10){
      // CMYK: the cell's hue separated into offset cyan, magenta and yellow dots, each sized by its share of the tone. The
      // key screen carries the neutral share in the ink's own lightness, since a light ink on a dark page has no black.
      float top=max(rgb.r,max(rgb.g,rgb.b)),low=min(rgb.r,min(rgb.g,rgb.b));
      vec3 cmy=(top-rgb)/max(top,.001);
      float a=0.;vec3 col=vec3(1.);
      lay(col,a,vec3(top),disc(local,c,side*.48*sqrt(tone*low/max(top,.001))));
      lay(col,a,vec3(0.,1.,1.),disc(local,uPitch*vec2(.36,.36),side*.48*sqrt(tone*cmy.x)));
      lay(col,a,vec3(1.,0.,1.),disc(local,uPitch*vec2(.64,.36),side*.48*sqrt(tone*cmy.y)));
      lay(col,a,vec3(1.,1.,0.),disc(local,uPitch*vec2(.5,.66),side*.48*sqrt(tone*cmy.z)));
      rgb=col;coverage=a;
    } else if(uMark==11||uMark==16){
      // Stipple and pointillism: four jittered marks a cell, their size following the tone.
      coverage=0.;vec3 col=rgb;
      for(int m=0;m<4;m++){
        vec2 o=vec2(float(m%2),float(m/2));
        float j=hash(cell*2.+o+SEED),jy=hash(cell+o*11.+SEED+1.);
        vec2 at=((o+.5)/2.+(vec2(j,jy)-.5)*ROUGH*.28)*uPitch;
        float r=min(min(min(at.x,uPitch.x-at.x),min(at.y,uPitch.y-at.y)),side*min(.245,.21*sqrt(tone)*(1.-ROUGH*j*.35)));
        float k=uMark==11?disc(local,at,r):ellipse(local,at,vec2(r,r*.64),j*3.14159);
        if(uMark==16&&k>coverage)col=uSourceColor>.5?clamp(rgb+(j-.5)*ROUGH*.25*vec3(1.,-.4,-1.),0.,1.):rgb*(1.+(j-.5)*ROUGH*.5);
        coverage=max(coverage,k);
      }
      rgb=col;
    } else if(uMark==12||uMark==13){
      // Engraving and crosshatch: parallel cuts whose weight follows the tone; crossings join only in the darker tones.
      float cv=tone*(1.-ROUGH*grain*.3),px=uPitch.y,P=uLine.x,W=uLine.y*.72*P;
      coverage=cuts(w,DIR,P,min(.94*P,W*cv),px);
      if(uMark==13){
        coverage=max(coverage,cuts(w,vec2(-DIR.y,DIR.x),P,min(.94*P,W*max(0.,cv*1.5-.3)),px)*step(.2,cv));
        coverage=max(coverage,cuts(w,normalize(DIR+vec2(-DIR.y,DIR.x)),P,min(.94*P,W*max(0.,cv*2.-1.2)),px)*step(.6,cv));
      }
      // Sparkle: now and then a lit cell catches a small bright square, picked afresh a few times a second.
      if(uLine.z>0.&&tone>.2&&hash(cell*1.7+uInlay.z*.53)<uLine.z){float sq=max(1.,floor(side*.3+.5));vec2 lo=floor(c-sq*.5);float k=box(p,lo,lo+sq);coverage=max(coverage,k);rgb=mix(rgb,vec3(1.),k*.6);}
    } else if(uMark==14){
      // Woodblock: broad carved bands in five stepped weights, their edges wavering along the grain.
      float cv=ceil(tone*(1.-ROUGH*grain*.3)*5.)/5.,width=min(.94,.72*cv);
      float proj=dot(vec2(-DIR.y,DIR.x),w),line=floor(proj+.5),along=dot(DIR,w);
      float cut=sin(along*5.3+line*1.9+SEED)*.5+sin(along*13.1+line)*.25;
      coverage=cover((abs(proj-line)-width*.5*(1.+ROUGH*cut*.5))*uPitch.y);
    } else if(uMark==15){
      // Risograph: two offset screens, the main ink and the coral second ink, misregistered along the screen angle.
      float split=uSourceColor>.5?clamp(.5+(rgb.r-rgb.b)*.5,0.,1.):.5,r=side*min(.48,.44*sqrt(tone));
      float a=0.;vec3 col=rgb;
      lay(col,a,rgb,disc(local,c,r*sqrt(.35+(1.-split)*.65)));
      lay(col,a,SECOND,disc(local,c+DIR*.2*.38*side,r*sqrt(.3+split*.7)*(1.-ROUGH*hash(cell+SEED+13.)*.3)));
      rgb=col;coverage=a;
    } else coverage=0.;
  }
  return vec4(rgb*coverage+under.rgb*(1.-coverage),coverage+under.a*(1.-coverage));
}
void main(){
  vec2 frag=vec2(gl_FragCoord.x,uResolution.y-gl_FragCoord.y);
  if(uPost2.y>0.){
    // Curvature: the picture bows outward as on a tube, normalised so its corners stay near the frame; outside it is empty.
    vec2 q=frag/uResolution-.5;
    float k=uPost2.y*.5;
    q=q*(1.+k*dot(q,q)*vec2(1.,1.))/(1.+k*.5);
    frag=(q+.5)*uResolution;
    if(frag.x<0.||frag.y<0.||frag.x>=uResolution.x||frag.y>=uResolution.y){outColor=vec4(0.);return;}
  }
  // Glitch: a few bands of rows slip sideways, new ones a few times a second, each with its colour split apart.
  float slip=0.;
  if(uPost3.y>0.){
    float band=floor(frag.y/(uPitch.y*1.5)),step=floor(uPost2.z*6.);
    if(hash(vec2(band,step))>1.-uPost3.y*.3)slip=(hash(vec2(band,step+3.))-.5)*uResolution.x*.1*uPost3.y;
    frag.x=clamp(frag.x+slip,0.,uResolution.x-1.);
  }
  vec4 c=drawAt(frag);
  if(slip!=0.){
    vec2 o=vec2(max(2.,abs(slip)*.15),0.);
    vec4 r=drawAt(clamp(frag+o,vec2(0.),uResolution-1.)),b=drawAt(clamp(frag-o,vec2(0.),uResolution-1.));
    c=vec4(r.r,c.g,b.b,max(c.a,max(r.a,b.a)));
  }
  if(uPost2.x>0.){
    // Chromatic split: red and blue drawn a little apart, more toward the edges.
    vec2 q=frag/uResolution-.5,d=q*dot(q,q)*uPost2.x*uResolution.y*.08+normalize(q+1e-5)*uPost2.x*1.5;
    vec4 r=drawAt(clamp(frag+d,vec2(0.),uResolution-1.)),b=drawAt(clamp(frag-d,vec2(0.),uResolution-1.));
    c=vec4(r.r,c.g,b.b,max(c.a,max(r.a,b.a)));
  }
  if(uPost.x>0.){
    // Bloom: the cells' light, blurred through its mip chain at two radii, laid over in screen-like fashion.
    vec2 uv=frag/uPitch/vec2(textureSize(uGlow,0));
    float l=log2(max(uPost.y,.5));
    vec3 g=textureLod(uGlow,uv,l).rgb*.55+textureLod(uGlow,uv,l+1.5).rgb*.45;
    vec3 add=g*uPost.x;
    c.rgb=c.rgb+add*(1.-c.rgb*.5);
    c.a=max(c.a,min(1.,max(add.r,max(add.g,add.b))));
  }
  if(uPost.z>0.){
    // Scanlines: two thin dark bands a text row, as on a tube.
    float s=.5-.5*cos(frag.y*6.2831853*uPost2.w/uPitch.y);
    c.rgb*=1.-uPost.z*.45*s;
  }
  if(uPost.w>0.){
    // Film grain, new each frame, in the drawn light only so a transparent ground stays clear.
    float n=hash(floor(frag)+fract(uPost2.z*7.13)*vec2(91.7,37.3))-.5;
    c.rgb=clamp(c.rgb+n*uPost.w*.22*c.a,0.,1.);
  }
  if(uPost3.w>0.&&c.a>0.){
    // Tint, on the colour before its alpha: 'color' keeps each character's lightness and takes the tint's hue.
    vec3 rgb=c.rgb/c.a,t=uTint.rgb,m;
    float lum=dot(rgb,vec3(.299,.587,.114));
    if(uTint.w<.5)m=clamp(t+(lum-dot(t,vec3(.299,.587,.114))),0.,1.);
    else if(uTint.w<1.5)m=rgb*t;
    else if(uTint.w<2.5)m=1.-(1.-rgb)*(1.-t);
    else m=mix(2.*rgb*t,1.-2.*(1.-rgb)*(1.-t),step(.5,rgb));
    c.rgb=mix(rgb,m,uPost3.w)*c.a;
  }
  if(uPost3.z>0.){
    // Film dust: sparse specks and short hairs of the ink, drifting to new places twice a second.
    vec2 g=floor(frag/max(2.,uPitch.y*.2));float tt=floor(uPost2.z*2.);
    float speck=step(1.-uPost3.z*.004,hash(g+tt*vec2(17.,29.)));
    vec2 h=floor(frag/vec2(max(2.,uPitch.y*.15),uPitch.y*3.));
    float hair=step(1.-uPost3.z*.0015,hash(h+tt*vec2(5.,11.)+3.))*step(abs(fract(frag.x/max(2.,uPitch.y*.15))-.5),.18);
    float k=max(speck,hair)*.7;
    c=vec4(c.rgb+uFade.rgb*k*(1.-c.a),c.a+k*(1.-c.a));
  }
  if(uPost3.x>0.){
    // Vignette: the drawn layer fades toward the edges, so it works over a light page and a dark one alike.
    vec2 q=frag/uResolution-.5;
    c*=1.-uPost3.x*smoothstep(.18,.72,length(q*vec2(uResolution.x/uResolution.y,1.)*.75));
  }
  outColor=c;
}\`,Ro=new Map;function dr(e,t=!1){let n=\`\${e}\${t?"p":""}\`,a=Ro.get(n);return a||(a=ol.replace("uniform int uMark;",\`const int uMark=\${e};\`),t||(a=a.replace("uniform vec4 uPost, uPost2;","const vec4 uPost=vec4(0.), uPost2=vec4(0.,0.,0.,2.);").replace("uniform vec4 uPost3, uTint;","const vec4 uPost3=vec4(0.), uTint=vec4(0.);")),Ro.set(n,a)),a}var wt=\`#version 300 es
precision highp float;
precision highp sampler2D;
uniform vec2 uTexel;
out vec4 outColor;
vec2 here(){return gl_FragCoord.xy*uTexel;}
\`,il=wt+\`
uniform sampler2D uVelocity;
uniform vec2 uFrom, uTo, uForce;
uniform float uAspect, uRadius;
float segment(vec2 p,vec2 a,vec2 b){vec2 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/max(dot(ba,ba),1e-8),0.,1.);return length(pa-ba*h);}
void main(){
  vec2 uv=here(),scale=vec2(uAspect,1.);
  float d=segment(uv*scale,uFrom*scale,uTo*scale);
  outColor=vec4(texture(uVelocity,uv).xy+uForce*exp(-d*d/(uRadius*uRadius)),0.,1.);
}\`,ll=wt+\`
uniform sampler2D uVelocity;
void main(){
  vec2 uv=here();
  float l=texture(uVelocity,uv-vec2(uTexel.x,0.)).y,r=texture(uVelocity,uv+vec2(uTexel.x,0.)).y;
  float t=texture(uVelocity,uv+vec2(0.,uTexel.y)).x,b=texture(uVelocity,uv-vec2(0.,uTexel.y)).x;
  outColor=vec4(.5*(r-l-t+b),0.,0.,1.);
}\`,sl=wt+\`
uniform sampler2D uVelocity, uCurl;
uniform float uStrength, uDt;
void main(){
  vec2 uv=here();
  float l=texture(uCurl,uv-vec2(uTexel.x,0.)).x,r=texture(uCurl,uv+vec2(uTexel.x,0.)).x;
  float t=texture(uCurl,uv+vec2(0.,uTexel.y)).x,b=texture(uCurl,uv-vec2(0.,uTexel.y)).x,c=texture(uCurl,uv).x;
  vec2 force=.5*vec2(abs(t)-abs(b),abs(r)-abs(l));
  force=force/(length(force)+1e-4)*uStrength*c;
  force.y=-force.y;
  outColor=vec4(clamp(texture(uVelocity,uv).xy+force*uDt,-1000.,1000.),0.,1.);
}\`,cl=wt+\`
uniform sampler2D uVelocity;
void main(){
  vec2 uv=here(),c=texture(uVelocity,uv).xy;
  float l=texture(uVelocity,uv-vec2(uTexel.x,0.)).x,r=texture(uVelocity,uv+vec2(uTexel.x,0.)).x;
  float t=texture(uVelocity,uv+vec2(0.,uTexel.y)).y,b=texture(uVelocity,uv-vec2(0.,uTexel.y)).y;
  if(uv.x-uTexel.x<0.)l=-c.x;
  if(uv.x+uTexel.x>1.)r=-c.x;
  if(uv.y+uTexel.y>1.)t=-c.y;
  if(uv.y-uTexel.y<0.)b=-c.y;
  outColor=vec4(.5*(r-l+t-b),0.,0.,1.);
}\`,ul=wt+\`
uniform sampler2D uSource;
uniform float uAmount;
void main(){outColor=vec4(texture(uSource,here()).x*uAmount,0.,0.,1.);}\`,fl=wt+\`
uniform sampler2D uPressure, uDivergence;
void main(){
  vec2 uv=here();
  float l=texture(uPressure,uv-vec2(uTexel.x,0.)).x,r=texture(uPressure,uv+vec2(uTexel.x,0.)).x;
  float t=texture(uPressure,uv+vec2(0.,uTexel.y)).x,b=texture(uPressure,uv-vec2(0.,uTexel.y)).x;
  outColor=vec4((l+r+b+t-texture(uDivergence,uv).x)*.25,0.,0.,1.);
}\`,hl=wt+\`
uniform sampler2D uPressure, uVelocity;
void main(){
  vec2 uv=here();
  float l=texture(uPressure,uv-vec2(uTexel.x,0.)).x,r=texture(uPressure,uv+vec2(uTexel.x,0.)).x;
  float t=texture(uPressure,uv+vec2(0.,uTexel.y)).x,b=texture(uPressure,uv-vec2(0.,uTexel.y)).x;
  outColor=vec4(texture(uVelocity,uv).xy-vec2(r-l,t-b),0.,1.);
}\`,dl=wt+\`
uniform sampler2D uVelocity;
uniform float uDt, uDissipation;
void main(){
  vec2 uv=here();
  vec2 back=uv-uDt*texture(uVelocity,uv).xy*uTexel;
  outColor=vec4(texture(uVelocity,back).xy/(1.+uDissipation*uDt),0.,1.);
}\`,ml=20;function _o(e,t,n){let a={splat:t(il),curl:t(ll),vorticity:t(sl),divergence:t(cl),fade:t(ul),pressure:t(fl),gradient:t(hl),advect:t(dl)},i=Object.values(a),l=0,c=0,o=[],u=[],d=null,m=null,b=A=>{let r=e.createTexture();e.bindTexture(e.TEXTURE_2D,r),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,A),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,A),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texImage2D(e.TEXTURE_2D,0,e.RGBA16F,l,c,0,e.RGBA,e.HALF_FLOAT,null);let E=e.createFramebuffer();return e.bindFramebuffer(e.FRAMEBUFFER,E),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,r,0),e.checkFramebufferStatus(e.FRAMEBUFFER)!==e.FRAMEBUFFER_COMPLETE?(e.deleteFramebuffer(E),e.deleteTexture(r),null):(e.viewport(0,0,l,c),e.clearColor(0,0,0,1),e.clear(e.COLOR_BUFFER_BIT),{texture:r,buffer:E})},k=A=>{A&&(e.deleteTexture(A.texture),e.deleteFramebuffer(A.buffer))},T=()=>{[...o,...u,d,m].forEach(k),o=[],u=[],d=m=null},M=(A,r)=>{let E=A.locations;return e.useProgram(A.program),e.bindFramebuffer(e.FRAMEBUFFER,r.buffer),e.uniform2f(E.uTexel,1/l,1/c),E},x=(A,r,E,L)=>{e.activeTexture(e.TEXTURE0+E),e.bindTexture(e.TEXTURE_2D,L),e.uniform1i(A[r],E)},F=()=>e.drawArrays(e.TRIANGLES,0,3),y=A=>{let r=A[0];A[0]=A[1],A[1]=r};return{resize(A,r){T(),l=A,c=r;let E=[b(e.LINEAR),b(e.LINEAR),b(e.NEAREST),b(e.NEAREST),b(e.NEAREST),b(e.NEAREST)];return e.bindFramebuffer(e.FRAMEBUFFER,null),E.some(L=>!L)?(E.forEach(k),!1):(o=[E[0],E[1]],u=[E[2],E[3]],d=E[4],m=E[5],!0)},ready(){return i.every(n)},step(A,r){if(!o.length||!d||!m)return;e.viewport(0,0,l,c);let E;A&&(E=M(a.splat,o[1]),x(E,"uVelocity",0,o[0].texture),e.uniform2f(E.uFrom,A.from[0],A.from[1]),e.uniform2f(E.uTo,A.to[0],A.to[1]),e.uniform2f(E.uForce,A.force[0],A.force[1]),e.uniform1f(E.uAspect,r.aspect),e.uniform1f(E.uRadius,r.radius),F(),y(o)),r.curl>0&&(E=M(a.curl,m),x(E,"uVelocity",0,o[0].texture),F(),E=M(a.vorticity,o[1]),x(E,"uVelocity",0,o[0].texture),x(E,"uCurl",1,m.texture),e.uniform1f(E.uStrength,r.curl),e.uniform1f(E.uDt,r.dt),F(),y(o)),E=M(a.divergence,d),x(E,"uVelocity",0,o[0].texture),F(),E=M(a.fade,u[1]),x(E,"uSource",0,u[0].texture),e.uniform1f(E.uAmount,.8),F(),y(u);for(let L=0;L<ml;L++)E=M(a.pressure,u[1]),x(E,"uPressure",0,u[0].texture),x(E,"uDivergence",1,d.texture),F(),y(u);E=M(a.gradient,o[1]),x(E,"uPressure",0,u[0].texture),x(E,"uVelocity",1,o[0].texture),F(),y(o),E=M(a.advect,o[1]),x(E,"uVelocity",0,o[0].texture),e.uniform1f(E.uDt,r.dt),e.uniform1f(E.uDissipation,r.dissipation),F(),y(o),e.bindFramebuffer(e.FRAMEBUFFER,null)},get velocity(){return o[0]?.texture??null},get size(){return[l,c]},release:T,dispose(){T(),i.forEach(({program:A})=>e.deleteProgram(A))}}}function Vr(e,t,n){let a=0;for(;Math.max(e>>a,t>>a)>n&&e>>a+1>=1&&t>>a+1>=1;)a++;return{level:a,width:Math.max(1,e>>a),height:Math.max(1,t>>a)}}function Do(e){let t=null,n=null,a=null,i=0,l=0,c=0,o=!1,u=null,d=-1;return{get pending(){return!!a},request(m,b,k,T){if(a||o||!b||!k)return!1;let M=Vr(b,k,T);try{t??(t=e.createFramebuffer()),n??(n=e.createBuffer());let x=e.getParameter(e.FRAMEBUFFER_BINDING);if(e.bindFramebuffer(e.FRAMEBUFFER,t),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,m,M.level),u!==m||d!==M.level){if(e.checkFramebufferStatus(e.FRAMEBUFFER)!==e.FRAMEBUFFER_COMPLETE)return e.bindFramebuffer(e.FRAMEBUFFER,x),o=!0,!1;u=m,d=M.level}let F=M.width*M.height*4;return e.bindBuffer(e.PIXEL_PACK_BUFFER,n),F!==i&&(e.bufferData(e.PIXEL_PACK_BUFFER,F,e.STREAM_READ),i=F),e.pixelStorei(e.PACK_ALIGNMENT,4),e.readPixels(0,0,M.width,M.height,e.RGBA,e.UNSIGNED_BYTE,0),e.bindBuffer(e.PIXEL_PACK_BUFFER,null),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,null,0),e.bindFramebuffer(e.FRAMEBUFFER,x),a=e.fenceSync(e.SYNC_GPU_COMMANDS_COMPLETE,0),e.flush(),l=M.width,c=M.height,!!a}catch{return o=!0,!1}},poll(){if(!a)return null;let m=e.clientWaitSync(a,0,0);if(m!==e.ALREADY_SIGNALED&&m!==e.CONDITION_SATISFIED)return m===e.WAIT_FAILED&&(e.deleteSync(a),a=null,o=!0),null;e.deleteSync(a),a=null;let b=new Uint8Array(l*c*4);return e.bindBuffer(e.PIXEL_PACK_BUFFER,n),e.getBufferSubData(e.PIXEL_PACK_BUFFER,0,b),e.bindBuffer(e.PIXEL_PACK_BUFFER,null),{data:b,width:l,height:c}},dispose(){a&&e.deleteSync(a),t&&e.deleteFramebuffer(t),n&&e.deleteBuffer(n),a=t=n=null}}}var pl=\`#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0.,1.);}\`,Go=\`#version 300 es
precision highp float;
precision highp int;
uniform sampler2D uSource;
uniform int uLevel;
float lum(vec3 c){ return dot(c,vec3(.2126,.7152,.0722)); }
\`,gl=\`#version 300 es
precision highp float;
precision highp int;
uniform sampler2D uSource;
uniform int uLevel, uWidth;
void main(){
  vec4 c=texelFetch(uSource,ivec2(gl_VertexID%uWidth,gl_VertexID/uWidth),uLevel);
  float bin=floor(dot(c.rgb,vec3(.2126,.7152,.0722))*255.+.5);
  gl_Position=c.a*255.<8.?vec4(2.,2.,0.,1.):vec4((bin+.5)/128.-1.,0.,0.,1.);
  gl_PointSize=1.;
}\`,bl=\`#version 300 es
precision highp float;
out vec4 o;
void main(){ o=vec4(1.); }\`,vl=\`#version 300 es
precision highp float;
uniform sampler2D uHistogram;
out vec4 o;
void main(){
  float count=0.;
  for(int v=0;v<256;v++)count+=texelFetch(uHistogram,ivec2(v,0),0).r;
  if(count<.5){o=vec4(0.,1.,0.,1.);return;}
  float low=1.,high=1.,seen=0.;bool lowFound=false;
  for(int v=0;v<256;v++){
    seen+=texelFetch(uHistogram,ivec2(v,0),0).r;
    if(!lowFound&&seen>=count*.02){low=float(v)/255.;lowFound=true;}
    if(seen>=count*.98){high=float(v)/255.;break;}
  }
  o=high-low<.08?vec4(0.,1.,0.,1.):vec4(low,high,0.,1.);
}\`,xl=\`\${Go}
uniform ivec2 uSize;
out vec4 o;
void main(){
  int ring=max(1,int(floor(float(min(uSize.x,uSize.y))*.03+.5)));
  float clear=0.,sum=0.,square=0.,count=0.;
  for(int y=0;y<128;y++){
    if(y>=uSize.y)break;
    for(int x=0;x<128;x++){
      if(x>=uSize.x)break;
      vec4 c=texelFetch(uSource,ivec2(x,y),uLevel);
      if(c.a*255.<249.5)clear+=1.;
      if(x>=ring&&y>=ring&&x<uSize.x-ring&&y<uSize.y-ring)continue;
      float l=lum(c.rgb);sum+=l;square+=l*l;count+=1.;
    }
  }
  float ground=sum/max(1.,count);
  o=vec4(clear/float(uSize.x*uSize.y),ground,sqrt(max(0.,square/max(1.,count)-ground*ground)),1.);
}\`,yl=\`\${Go}
uniform sampler2D uStats;
out vec4 o;
void main(){
  vec4 stats=texelFetch(uStats,ivec2(0),0);
  vec4 c=texelFetch(uSource,ivec2(gl_FragCoord.xy),uLevel);
  if(stats.x>.01){o=vec4(0.,0.,0.,c.a);return;}
  if(stats.z>=.07){o=vec4(1.,0.,0.,1.);return;}
  float t=clamp((abs(lum(c.rgb)-stats.y)-.035)/.12,0.,1.);
  o=vec4(0.,0.,0.,t*t*(3.-2.*t));
}\`,El=\`#version 300 es
precision highp float;
precision highp int;
uniform sampler2D uImage;
uniform ivec2 uStep;
uniform int uRadius;
out vec4 o;
void main(){
  ivec2 at=ivec2(gl_FragCoord.xy),last=textureSize(uImage,0)-1;
  float sum=0.,total=0.;
  for(int k=-16;k<=16;k++){
    if(k<-2*uRadius||k>2*uRadius)continue;
    float w=float(2*uRadius+1-abs(k));
    sum+=texelFetch(uImage,clamp(at+uStep*k,ivec2(0),last),0).a*w;total+=w;
  }
  o=vec4(texelFetch(uImage,at,0).r,0.,0.,sum/total);
}\`,na=new WeakMap,Io=e=>{na.delete(e)};function Uo(e){if(!e.getExtension("EXT_color_buffer_float")||!e.getExtension("EXT_float_blend"))return null;let t=(y,A=pl)=>{let r=(re,J)=>{let ne=e.createShader(re);return e.shaderSource(ne,J),e.compileShader(ne),ne},E=e.createProgram(),L=r(e.VERTEX_SHADER,A),Y=r(e.FRAGMENT_SHADER,y);if(e.attachShader(E,L),e.attachShader(E,Y),e.linkProgram(E),e.deleteShader(L),e.deleteShader(Y),!e.getProgramParameter(E,e.LINK_STATUS))return e.deleteProgram(E),null;let Q=new Map;return{program:E,at:re=>(Q.has(re)||Q.set(re,e.getUniformLocation(E,re)),Q.get(re))}},n=na.get(e);n||na.set(e,n=new Map);let a=n,i=(y,A)=>{let r=a.get(y);if(r)return r;let E=A();if(!E)throw new Error("The glyph field could not build its GPU measure.");return a.set(y,E),E},l=[],c=(y,A,r,E)=>{let L=e.createTexture(),Y=e.createFramebuffer();e.bindTexture(e.TEXTURE_2D,L);for(let[re,J]of[[e.TEXTURE_MIN_FILTER,E],[e.TEXTURE_MAG_FILTER,E],[e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE],[e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE]])e.texParameteri(e.TEXTURE_2D,re,J);let Q={texture:L,buffer:Y,width:0,height:0,format:y,type:A,base:r};return l.push(Q),Q},o=(y,A,r)=>{let E=y;y.width===A&&y.height===r||(y.width=A,y.height=r,e.bindTexture(e.TEXTURE_2D,y.texture),e.texImage2D(e.TEXTURE_2D,0,E.format,A,r,0,E.base,E.type,null),e.bindFramebuffer(e.FRAMEBUFFER,y.buffer),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,y.texture,0))},u=null,d=null,m=null,b=null,k=null,T=null,M=e.createVertexArray(),x=(y,A)=>{e.bindFramebuffer(e.FRAMEBUFFER,A.buffer),e.viewport(0,0,A.width,A.height),e.useProgram(y.program)},F=(y,A,r)=>{e.activeTexture(e.TEXTURE11),e.bindTexture(e.TEXTURE_2D,y),e.uniform1i(A.at(r),11)};return{get levels(){return d?.texture??null},get scope(){return T?.texture??null},measureLevels(y,A,r){let E=Vr(A,r,128),L=i("histogram",()=>t(bl,gl)),Y=i("levels",()=>t(vl));u??(u=c(e.R32F,e.FLOAT,e.RED,e.NEAREST)),d??(d=c(e.RGBA32F,e.FLOAT,e.RGBA,e.NEAREST)),o(u,256,1),o(d,1,1),x(L,u),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT),F(y,L,"uSource"),e.uniform1i(L.at("uLevel"),E.level),e.uniform1i(L.at("uWidth"),E.width),e.enable(e.BLEND),e.blendFunc(e.ONE,e.ONE),e.bindVertexArray(M),e.drawArrays(e.POINTS,0,E.width*E.height),e.disable(e.BLEND),x(Y,d),F(u.texture,Y,"uHistogram"),e.drawArrays(e.TRIANGLES,0,3)},measureScope(y,A,r){let E=Vr(A,r,128),L=Math.min(128,E.width),Y=Math.min(128,E.height),Q=i("stats",()=>t(xl)),re=i("subject",()=>t(yl)),J=i("blur",()=>t(El));m??(m=c(e.RGBA32F,e.FLOAT,e.RGBA,e.NEAREST)),b??(b=c(e.RGBA8,e.UNSIGNED_BYTE,e.RGBA,e.NEAREST)),k??(k=c(e.RGBA8,e.UNSIGNED_BYTE,e.RGBA,e.NEAREST)),T??(T=c(e.RGBA8,e.UNSIGNED_BYTE,e.RGBA,e.LINEAR)),o(m,1,1),o(b,L,Y),o(k,L,Y),o(T,L,Y),e.bindVertexArray(M),x(Q,m),F(y,Q,"uSource"),e.uniform1i(Q.at("uLevel"),E.level),e.uniform2i(Q.at("uSize"),L,Y),e.drawArrays(e.TRIANGLES,0,3),x(re,b),F(y,re,"uSource"),e.uniform1i(re.at("uLevel"),E.level),e.activeTexture(e.TEXTURE12),e.bindTexture(e.TEXTURE_2D,m.texture),e.uniform1i(re.at("uStats"),12),e.drawArrays(e.TRIANGLES,0,3);let ne=Math.min(8,Math.max(1,Math.round(Math.min(L,Y)*.02)));x(J,k),F(b.texture,J,"uImage"),e.uniform2i(J.at("uStep"),1,0),e.uniform1i(J.at("uRadius"),ne),e.drawArrays(e.TRIANGLES,0,3),x(J,T),F(k.texture,J,"uImage"),e.uniform2i(J.at("uStep"),0,1),e.drawArrays(e.TRIANGLES,0,3)},dispose(){for(let y of l)e.deleteTexture(y.texture),e.deleteFramebuffer(y.buffer);M&&e.deleteVertexArray(M),l.length=0,u=d=m=b=k=T=null}}}var Ml=\`#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0.,1.);}\`,Qt=new Set,Bo=new Set,Ft=0,ca=0,Oo=null,Qr=120,Zo=new Float64Array(Qr),Zt=0,Jo=(e=Zt)=>{let t=Math.min(e,Zt),n=new Array(t);for(let a=0;a<t;a++)n[a]=Zo[(vr-t+a)%Qr];return n},Kt=0,vr=0,gr=1,jr=0,Wo=0;function Tl(e){Ft=0,Kt&&e>Kt&&(Zo[vr%Qr]=e-Kt,vr++,Zt<Qr&&Zt++),Kt=e,ca=performance.now();let t=Qt;Qt=Bo,Bo=t;for(let a of t)try{a(e)}catch(i){typeof console<"u"&&console.error(i)}t.clear(),kt?.endFrame(e);let n=performance.now()-ca;if(jr=jr*.9+n*.1,e-Wo>500){Wo=e;let a=ti(),i=!!kt?.overloaded;(jr>a*.5||i)&&gr<3?gr++:jr<a*.2&&!i&&gr>1&&gr--}Qt.size||(Kt=0)}var ei=()=>gr;function ha(e){Qt.add(e),Ft&&Oo!==requestAnimationFrame&&(Ft=0),Ft||(Oo=requestAnimationFrame,Ft=requestAnimationFrame(Tl))}function da(e){Qt.delete(e),!Qt.size&&Ft&&(cancelAnimationFrame(Ft),Ft=0,Kt=0)}var No=1e3/60,Ho=-1/0;function ti(){if(Zt<20)return 1e3/60;if(vr-Ho<15)return No;Ho=vr;let e=Jo().sort((t,n)=>t-n);return No=Math.min(1e3/60,Math.max(1e3/360,e[Math.floor(e.length*.2)]))}var xr=new Set,ma=new Set,pa=new Set,ri=new Set,ga=new Set,Yr=new Map,aa=!1,Xo=null,oa=null,ia=null,$r=null,zo=e=>{let t=null;for(let n of xr){if(n.target===window){(!n.near||n.near()||n.inside)&&n.move(e);continue}t??(t=e.composedPath()),t.includes(n.target)?(n.inside=!0,n.move(e)):n.inside&&(n.inside=!1,n.leave())}},wl=()=>{for(let e of xr)e.inside=!1,e.leave()},Fl=()=>{for(let e of[...ma])e()},kl=()=>{for(let e of[...pa])e()},qo=()=>{for(let e of[...ri])e()},Al=e=>{for(let t of[...ga])t(e)},Vo=e=>{ua=-1,queueMicrotask?.(si);let t=e.currentTarget??(typeof document>"u"?null:document);for(let n of[...(t&&Yr.get(t))??[]])n()},Rl=()=>typeof document>"u"?void 0:document.fonts;function jo(){let e=xr.size+ma.size+pa.size+ri.size+ga.size>0;if(typeof document>"u"||(Xo!==document&&(aa=!1,Xo=document,oa=ia=null,$r=null),e===aa))return;aa=e;let t=e?"addEventListener":"removeEventListener";if(typeof window<"u"&&(window[t]?.("pointermove",zo,{capture:!0,passive:!0}),window[t]?.("pointerdown",zo,{capture:!0,passive:!0})),document[t]?.("pointerleave",wl),document[t]?.("visibilitychange",Fl),Rl()?.[t]?.("loadingdone",Al),oa??(oa=typeof matchMedia=="function"?matchMedia("(prefers-reduced-motion: reduce)"):null),ia??(ia=typeof matchMedia=="function"?matchMedia("(prefers-color-scheme: dark)"):null),oa?.[t]?.("change",kl),ia?.[t]?.("change",qo),e){$r??($r=typeof MutationObserver=="function"?new MutationObserver(qo):null);for(let n of[document.documentElement,document.body])n&&$r?.observe(n,{attributes:!0,attributeFilter:["class","data-theme","data-mode","style"]})}else $r?.disconnect()}var yr=(e,t)=>(e.add(t),jo(),()=>{e.delete(t)&&jo()});function ni(e){let t=e.target;if(typeof window>"u"||t===window||typeof document>"u")return yr(xr,e);let n=t,a=n.getRootNode?.();if(n.ownerDocument===document&&(!a||a===document))return yr(xr,e);let i=e.move,l=()=>e.leave();return n.addEventListener("pointermove",i,{passive:!0}),n.addEventListener("pointerdown",i,{passive:!0}),n.addEventListener("pointerleave",l),()=>{n.removeEventListener("pointermove",i),n.removeEventListener("pointerdown",i),n.removeEventListener("pointerleave",l)}}var ai=e=>yr(ma,e),oi=e=>yr(pa,e);var ii=e=>yr(ga,e);function li(e){if(typeof document>"u")return()=>{};let t=document,n=Yr.get(t);return n||(Yr.set(t,n=new Set),t.addEventListener?.("close",Vo,!0)),n.add(e),()=>{!n.delete(e)||n.size||(Yr.delete(t),t.removeEventListener?.("close",Vo,!0))}}var ua=-1,la=null;function Sl(){if(typeof document>"u")return null;let e=typeof performance<"u"?Math.floor(performance.now()/8):0;if(e!==ua){ua=e;try{let t=document.querySelectorAll("dialog:modal");la=t.length?t[t.length-1]:null}catch{la=null}}return la}function Mr(e){let t=Sl();if(!t)return!1;for(let m=e;m;){if(t.contains(m))return!1;let b=m.getRootNode?.();m=b&&b!==m&&"host"in b?b.host:null}let n=t.getBoundingClientRect(),a=e.getBoundingClientRect(),i=typeof innerWidth=="number"?innerWidth:a.right,l=typeof innerHeight=="number"?innerHeight:a.bottom,c=Math.max(a.left,0),o=Math.max(a.top,0),u=Math.min(a.right,i),d=Math.min(a.bottom,l);return u<=c||d<=o?!0:n.left<=c+1&&n.top<=o+1&&n.right>=u-1&&n.bottom>=d-1}var Yt=new Map,br=0;function si(){for(let[e,t]of[...Yt]){if(e.isConnected===!1){Yt.delete(e);continue}if(!Mr(e)){Yt.delete(e);for(let n of t)n()}}!Yt.size&&br&&(clearInterval(br),br=0)}function ba(e,t){let n=Yt.get(e);n||Yt.set(e,n=new Set),n.add(t),!br&&typeof setInterval=="function"&&(br=setInterval(si,250))}var mr=new Map,pr=null,sa=new Map,ci=e=>t=>{for(let n of t)for(let a of[...e.get(n.target)??[]])a(n)},ui=(e,t,n)=>{let a=e.get(t);return a?(a.add(n),!1):(e.set(t,new Set([n])),!0)},fi=(e,t,n)=>{let a=e.get(t);return!a?.delete(n)||a.size?!1:(e.delete(t),!0)};function Zr(e,t){return typeof ResizeObserver!="function"?()=>{}:(pr??(pr=new ResizeObserver(ci(mr))),ui(mr,e,t)?pr.observe(e):queueMicrotask(()=>{mr.get(e)?.has(t)&&t({target:e})}),()=>{fi(mr,e,t)&&pr?.unobserve(e),mr.size||(pr?.disconnect(),pr=null)})}function hi(e,t,n){if(typeof IntersectionObserver!="function")return()=>{};let a=sa.get(t);if(!a){let c=new Map;a={observer:new IntersectionObserver(ci(c),{rootMargin:t}),watch:c},sa.set(t,a)}let{observer:i,watch:l}=a;return ui(l,e,n)||i.unobserve(e),i.observe(e),()=>{fi(l,e,n)&&i.unobserve(e),l.size||(i.disconnect(),sa.delete(t))}}var $o=new WeakMap;function va(e){let t=$o.get(e);if(t)return t;let n={activeTexture:e.activeTexture.bind(e),bindTexture:e.bindTexture.bind(e),deleteTexture:e.deleteTexture.bind(e),useProgram:e.useProgram.bind(e),deleteProgram:e.deleteProgram.bind(e),bindFramebuffer:e.bindFramebuffer.bind(e),deleteFramebuffer:e.deleteFramebuffer.bind(e),viewport:e.viewport.bind(e),pixelStorei:e.pixelStorei.bind(e)},a=e.TEXTURE0,i=e.TEXTURE_2D,l=e.FRAMEBUFFER,c=[],o=-1,u,d,m="",b=new Map,k=()=>{c.length=0,o=-1,u=void 0,d=void 0,m="",b.clear()},T=e;return T.activeTexture=M=>{let x=M-a;x!==o&&(o=x,n.activeTexture(M))},T.bindTexture=(M,x)=>{if(M===i&&o>=0){if(c[o]===x)return;c[o]=x}else M===i&&(c.length=0);n.bindTexture(M,x)},T.deleteTexture=M=>{for(let x=0;x<c.length;x++)c[x]===M&&(c[x]=void 0);n.deleteTexture(M)},T.useProgram=M=>{M!==u&&(u=M,n.useProgram(M))},T.deleteProgram=M=>{M===u&&(u=void 0),n.deleteProgram(M)},T.bindFramebuffer=(M,x)=>{if(M===l){if(x===d)return;d=x}else d=void 0;n.bindFramebuffer(M,x)},T.deleteFramebuffer=M=>{M===d&&(d=void 0),n.deleteFramebuffer(M)},T.pixelStorei=(M,x)=>{b.get(M)!==x&&(b.set(M,x),n.pixelStorei(M,x))},T.viewport=(M,x,F,y)=>{let A=\`\${M},\${x},\${F},\${y}\`;A!==m&&(m=A,n.viewport(M,x,F,y))},$o.set(e,k),k}var Ll=3e3,Ko=256*1024*1024,Cl=32,Kr=[1,.85,.7,.58,.5],Er=class{constructor(t,n){this.gl=t;this.onChange=n;this.level=0;this.overloaded=!1;this.queries=[];this.open=null;this.drew=!1;this.gpuMs=[];this.cpuMs=[];this.changedAt=0;this.checkedAt=-1/0;this.frameNo=0;this.timer=t.getExtension("EXT_disjoint_timer_query_webgl2")}begin(){if(!this.drew&&(this.drew=!0,this.timer&&!this.open&&this.queries.length<4&&(this.frameNo++&7)===0)){let t=this.gl.createQuery();t&&(this.gl.beginQuery(this.timer.TIME_ELAPSED_EXT,t),this.open=t)}}end(t,n){let a=this.gl,i=this.timer;if(this.drew&&(this.cpuMs.push(n),this.cpuMs.length>60&&this.cpuMs.shift(),i&&this.open&&(a.endQuery(i.TIME_ELAPSED_EXT),this.queries.push({query:this.open,frame:t}),this.open=null)),this.drew=!1,i&&this.queries.length&&a.getQueryParameter(this.queries[0].query,a.QUERY_RESULT_AVAILABLE)){let l=a.getParameter(i.GPU_DISJOINT_EXT);for(;this.queries.length&&a.getQueryParameter(this.queries[0].query,a.QUERY_RESULT_AVAILABLE);){let{query:c}=this.queries.shift();l||(this.gpuMs.push(a.getQueryParameter(c,a.QUERY_RESULT)/1e6),this.gpuMs.length>60&&this.gpuMs.shift()),a.deleteQuery(c)}}this.adapt(t)}skip(){this.drew=!1}reset(){this.queries=[],this.open=null,this.gpuMs=[],this.cpuMs=[]}adapt(t){if(t-this.checkedAt<250)return;this.checkedAt=t;let n=ti(),a=this.gpuMs.length>=5&&Math.min(...this.gpuMs.slice(-5))>n*1.5,i=this.gpuMs.length>=10||a?this.gpuMs:null,l;if(i)l=i.slice().sort((o,u)=>o-u)[Math.floor(i.length*.75)]/n;else{if(Zt<30||this.cpuMs.length<10)return;let o=Jo(30).sort((d,m)=>d-m),u=this.cpuMs.slice().sort((d,m)=>d-m)[this.cpuMs.length>>1];l=o[Math.floor(o.length*.75)]/n>1.6&&u<n*.5?1:.5}if(this.overloaded=l>.8&&this.atMinimum,t-this.changedAt<(l>.8?800:4e3))return;let c=this.level;l>2?c=Kr.length-1:l>.8&&c<Kr.length-1?c++:l<.3&&c>0&&c--,c!==this.level&&(this.level=c,this.changedAt=t,this.gpuMs=[],this.cpuMs=[],this.onChange())}get scale(){return Kr[this.level]}get atMinimum(){return this.level===Kr.length-1}},fa=class{constructor(){this.lost=!1;this.programs=new Map;this.atlases=new Map;this.vertex=null;this.vao=null;this.clients=new Set;this.parallel=null;this.lostTimer=0;this.renderer="";this.forgetState=()=>{};this.onLost=t=>{t.preventDefault(),this.lost=!0,this.forgetState(),this.reset();for(let n of[...this.clients])n.lost();clearTimeout(this.lostTimer),this.lostTimer=setTimeout(()=>{if(this.lost){this.canvas.removeEventListener?.("webglcontextlost",this.onLost),this.canvas.removeEventListener?.("webglcontextrestored",this.onRestored);try{this.create()}catch{return}this.restored()}},1e3)};this.onRestored=()=>{clearTimeout(this.lostTimer),this.lost=!1,this.forgetState(),this.restored()};this.idleTimer=0;this.create()}create(){let t=null,n=null,a={alpha:!0,antialias:!1,depth:!1,stencil:!1,premultipliedAlpha:!0,preserveDrawingBuffer:!0,powerPreference:"high-performance"};if(typeof document<"u"&&(t=document.createElement("canvas"),n=t.getContext("webgl2",a)),!n&&typeof OffscreenCanvas=="function")try{t=new OffscreenCanvas(1,1),n=t.getContext("webgl2",a)}catch{n=null}if(!n||!t)throw new Error("WebGL2 is not available for the glyph field.");this.canvas=t,this.gl=n,this.forgetState=va(n),this.lost=!1,t.width=t.height=1,this.parallel=n.getExtension("KHR_parallel_shader_compile");let i=this.frames?.level??0;this.frames=new Er(n,()=>{for(let o of[...this.clients])o.rescale()}),this.frames.level=i;let l=n.getExtension("WEBGL_debug_renderer_info");this.renderer=String(n.getParameter(l?l.UNMASKED_RENDERER_WEBGL:n.RENDERER)??""),t.addEventListener?.("webglcontextlost",this.onLost),t.addEventListener?.("webglcontextrestored",this.onRestored);let c=!n.getExtension("EXT_color_buffer_float")&&!n.getExtension("EXT_color_buffer_half_float");this.program(qr(c)),this.program(dr(0))}restored(){for(let t of[...this.clients])t.restored()}reset(){this.programs.clear(),this.atlases.clear(),this.vertex=null,this.vao=null,this.frames.reset()}join(t){this.clients.add(t),clearTimeout(this.idleTimer)}leave(t){if(this.clients.delete(t),this.clients.size){this.fit();return}this.lost||(this.canvas.width=this.canvas.height=1,this.frames.level=0),clearTimeout(this.idleTimer),this.idleTimer=setTimeout(()=>{this.clients.size||this.dispose()},Ll)}dispose(){if(clearTimeout(this.lostTimer),this.canvas.removeEventListener?.("webglcontextlost",this.onLost),this.canvas.removeEventListener?.("webglcontextrestored",this.onRestored),!this.lost)try{this.gl.getExtension("WEBGL_lose_context")?.loseContext()}catch{}this.reset(),kt===this&&(kt=null)}program(t){let n=this.programs.get(t);if(n)return n;let a=this.gl,i=(u,d)=>{let m=a.createShader(u);return a.shaderSource(m,d),a.compileShader(m),m};this.vertex??(this.vertex=i(a.VERTEX_SHADER,Ml));let l=a.createProgram(),c=i(a.FRAGMENT_SHADER,t);a.attachShader(l,this.vertex),a.attachShader(l,c),a.linkProgram(l);let o={program:l,locations:null,fragment:c};return this.programs.set(t,o),o}linked(t,n=!1){if(t.locations)return!0;let a=this.gl;if(!n&&this.parallel&&!a.getProgramParameter(t.program,this.parallel.COMPLETION_STATUS_KHR))return!1;if(!a.getProgramParameter(t.program,a.LINK_STATUS)){if(a.isContextLost())return!1;throw new Error(t.fragment&&a.getShaderInfoLog(t.fragment)||a.getProgramInfoLog(t.program)||"Glyph field program failed to link.")}let i={};for(let l=a.getProgramParameter(t.program,a.ACTIVE_UNIFORMS)-1;l>=0;l--){let c=a.getActiveUniform(t.program,l).name.replace(/\\[0\\]$/,"");i[c]=a.getUniformLocation(t.program,c)}return t.locations=i,!0}get canCompileInParallel(){return!!this.parallel}vertexArray(){return this.vao??(this.vao=this.gl.createVertexArray())}atlas(t,n,a){let i=this.atlases.get(t);if(i)i.refs||(this.atlases.delete(t),this.atlases.set(t,i));else{let l=this.gl,c=l.createTexture();l.bindTexture(l.TEXTURE_2D,c);for(let[o,u]of[[l.TEXTURE_MIN_FILTER,l.NEAREST],[l.TEXTURE_MAG_FILTER,l.NEAREST],[l.TEXTURE_WRAP_S,l.CLAMP_TO_EDGE],[l.TEXTURE_WRAP_T,l.CLAMP_TO_EDGE]])l.texParameteri(l.TEXTURE_2D,o,u);i={key:t,texture:c,refs:0,final:!1,users:new Set,bytes:0},this.atlases.set(t,i),this.paintAtlas(i,n)}return i.refs++,i.users.add(a),i}hasAtlas(t){return this.atlases.has(t)}paintAtlas(t,n){let a=this.gl,{image:i,final:l}=n();a.bindTexture(a.TEXTURE_2D,t.texture),a.pixelStorei(a.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),a.pixelStorei(a.UNPACK_FLIP_Y_WEBGL,!1),a.texImage2D(a.TEXTURE_2D,0,a.RGBA8,a.RGBA,a.UNSIGNED_BYTE,i),t.bytes=i.width*i.height*4,t.final=l;for(let c of[...t.users])c()}releaseAtlas(t,n){!t||!t.users.delete(n)||--t.refs>0||this.evictAtlases()}evictAtlases(){let t=[...this.atlases.values()].filter(a=>!a.refs),n=t.length-Cl;for(let a of t){if(n<=0&&!this.overBudget)break;n--,this.atlases.delete(a.key),this.lost||this.gl.deleteTexture(a.texture)}}fit(){if(this.lost)return;let t=1,n=1;for(let l of this.clients){let[c,o]=l.size();t=Math.max(t,c),n=Math.max(n,o)}let a=this.canvas,i=l=>Math.ceil(l/256)*256;a.width*a.height>i(t)*i(n)*2&&(a.width=i(t),a.height=i(n))}get bytes(){let t=this.canvas.width*this.canvas.height*4*2;for(let n of this.clients)t+=n.bytes();for(let n of this.atlases.values())t+=n.bytes;return t}get overBudget(){return this.bytes>Ko}get roomy(){return this.bytes<Ko*.85}begin(t,n){let a=this.canvas;if(a.width<t||a.height<n){let i=l=>Math.ceil(l/256)*256;a.width=Math.max(a.width,i(t)),a.height=Math.max(a.height,i(n))}this.frames.begin()}present(t,n,a){t.globalCompositeOperation="copy",t.imageSmoothingEnabled=!1,t.drawImage(this.canvas,0,this.canvas.height-a,n,a,0,0,n,a)}endFrame(t){if(this.lost){this.frames.skip();return}this.frames.end(t,performance.now()-ca)}get level(){return this.frames.level}get overloaded(){return this.frames.overloaded}get scale(){return this.frames.scale}get atMinimum(){return this.frames.atMinimum}},kt=null,Yo=!1;function di(){if(kt||Yo)return kt;try{kt=new fa}catch{Yo=!0}return kt}var Qo=new WeakSet,mi=(e,t)=>{t?Qo.add(e):Qo.delete(e)};var Pl=/^[\\u1100-\\u115f\\u2e80-\\ua4cf\\uac00-\\ud7a3\\uf900-\\ufaff\\ufe30-\\ufe4f\\uff00-\\uff60\\uffe0-\\uffe6]|^[\\u{20000}-\\u{3fffd}]/u,Jr=e=>Pl.test(e),pi='"Hiragino Sans", "Hiragino Kaku Gothic ProN", "Yu Gothic", YuGothic, "Noto Sans JP", "Noto Sans CJK JP", Meiryo, sans-serif';var en=class{constructor(t,n,a){this.previous=null;this.peak=0;this.width=t,this.height=n,this.span=a??Math.min(t,n);let i=t*n;this.pixels=new Uint8Array(i*4),this.signal=new Float32Array(i),this.offsetX=new Float32Array(i),this.offsetY=new Float32Array(i),this.driftX=new Float32Array(i),this.driftY=new Float32Array(i),this.u=new Float32Array(i),this.v=new Float32Array(i),this.ink=new Float32Array(i),this.a=new Float32Array(i),this.b=new Float32Array(i),this.c=new Float32Array(i),this.pressure=new Float32Array(i),this.pressureNext=new Float32Array(i),this.divergence=new Float32Array(i),this.curl=new Float32Array(i)}get active(){return this.peak>2e-4}clear(){for(let t of[this.u,this.v,this.ink,this.a,this.b,this.c,this.pressure,this.pressureNext,this.divergence,this.curl,this.signal,this.pixels,this.offsetX,this.offsetY,this.driftX,this.driftY])t.fill(0);this.previous=null,this.peak=0}leave(){this.previous=null}move(t,n,a,i=performance.now()){if(!Number.isFinite(t+n+a+i))return;t=Math.max(0,Math.min(1,t)),n=Math.max(0,Math.min(1,n)),a=Math.max(.1,Math.min(1,a));let l=this.previous;if(this.previous={x:t,y:n,time:i},!l)return;let c=(t-l.x)*(this.width-1),o=(n-l.y)*(this.height-1),u=Math.hypot(c,o);if(u<.001)return;let d=this.span,m=i>l.time?Math.max(1/240,(i-l.time)/1e3):1/60,b=Math.min(12,u/d/m),k=1-Math.exp(-b/2.2),T=d*(.022+a*.075)*(.65+k*.95),M=Math.min(128,Math.max(1,Math.ceil(u/(T*.4)))),x=u/T*(.32+k*.22)/M,F=c/u,y=o/u,A=-y,r=F,E=u*(2+k*18)/M;for(let L=0;L<M;L++){let Y=(L+.5)/M,Q=(l.x+(t-l.x)*Y)*(this.width-1),re=(l.y+(n-l.y)*Y)*(this.height-1),J=Math.max(1,Math.floor(Q-T*3)),ne=Math.min(this.width-2,Math.ceil(Q+T*3)),_=Math.max(1,Math.floor(re-T*3)),ee=Math.min(this.height-2,Math.ceil(re+T*3));for(let K=_;K<=ee;K++)for(let S=J;S<=ne;S++){let D=((S-Q)*F+(K-re)*y)/T,Z=((S-Q)*A+(K-re)*r)/T,V=Math.exp(-D*D*.65-Z*Z*1.7),C=K*this.width+S;this.ink[C]=1-(1-this.ink[C])*Math.exp(-V*x);let U=1-Z*Z*.55,z=D*Z*.7;this.u[C]=Math.max(-80,Math.min(80,this.u[C]+(F*U+A*z)*V*E)),this.v[C]=Math.max(-80,Math.min(80,this.v[C]+(y*U+r*z)*V*E))}}this.peak=1}read(t,n,a){n=Math.max(.5,Math.min(this.width-1.5,n)),a=Math.max(.5,Math.min(this.height-1.5,a));let i=n|0,l=a|0,c=n-i,o=a-l,u=l*this.width+i;return(t[u]*(1-c)+t[u+1]*c)*(1-o)+(t[u+this.width]*(1-c)+t[u+this.width+1]*c)*o}sample(t,n){return this.read(this.signal,t*(this.width-1),n*(this.height-1))}displacement(t,n,a){a[0]=this.read(this.offsetX,t*(this.width-1),n*(this.height-1)),a[1]=this.read(this.offsetY,t*(this.width-1),n*(this.height-1))}step(t){if(!this.active||!Number.isFinite(t))return;let n=Math.max(0,Math.min(.05,t)),a=this.width,i=this.height;for(;n>1e-7;){let l=Math.min(.016666666666666666,n);n-=l;let c=Math.exp(-1.9*l),o=Math.exp(-3.2*l);for(let d=1;d<i-1;d++)for(let m=1;m<a-1;m++){let b=d*a+m,k=Math.max(.5,Math.min(a-1.5,m-this.u[b]*l)),T=Math.max(.5,Math.min(i-1.5,d-this.v[b]*l)),M=k|0,x=T|0,F=k-M,y=T-x,A=x*a+M,r=(1-F)*(1-y),E=F*(1-y),L=(1-F)*y,Y=F*y;this.a[b]=(this.u[A]*r+this.u[A+1]*E+this.u[A+a]*L+this.u[A+a+1]*Y)*c,this.b[b]=(this.v[A]*r+this.v[A+1]*E+this.v[A+a]*L+this.v[A+a+1]*Y)*c,this.c[b]=(this.ink[A]*r+this.ink[A+1]*E+this.ink[A+a]*L+this.ink[A+a+1]*Y)*o}[this.u,this.a]=[this.a,this.u],[this.v,this.b]=[this.b,this.v],[this.ink,this.c]=[this.c,this.ink];for(let d=1;d<i-1;d++)for(let m=1;m<a-1;m++){let b=d*a+m;this.curl[b]=(this.v[b+1]-this.v[b-1]-this.u[b+a]+this.u[b-a])*.5}for(let d=1;d<i-1;d++)for(let m=1;m<a-1;m++){let b=d*a+m,k=Math.abs(this.curl[b+1])-Math.abs(this.curl[b-1]),T=Math.abs(this.curl[b+a])-Math.abs(this.curl[b-a]),M=Math.hypot(k,T)+1e-4,x=this.curl[b]*l*10,F=Math.hypot(this.u[b],this.v[b]);this.u[b]+=T/M*x,this.v[b]-=k/M*x;let y=Math.min(1,F/(Math.hypot(this.u[b],this.v[b])+1e-6));this.u[b]*=y,this.v[b]*=y,this.divergence[b]=-.5*(this.u[b+1]-this.u[b-1]+this.v[b+a]-this.v[b-a])}this.pressure.fill(0);for(let d=0;d<4;d++){for(let m=1;m<i-1;m++)for(let b=1;b<a-1;b++){let k=m*a+b;this.pressureNext[k]=(this.divergence[k]+this.pressure[k-1]+this.pressure[k+1]+this.pressure[k-a]+this.pressure[k+a])*.25}[this.pressure,this.pressureNext]=[this.pressureNext,this.pressure]}let u=0;for(let d=1;d<i-1;d++)for(let m=1;m<a-1;m++){let b=d*a+m;this.u[b]=Math.max(-80,Math.min(80,this.u[b]-(this.pressure[b+1]-this.pressure[b-1])*.5)),this.v[b]=Math.max(-80,Math.min(80,this.v[b]-(this.pressure[b+a]-this.pressure[b-a])*.5)),this.driftX[b]+=(this.u[b]*3.6-58*this.offsetX[b]-12*this.driftX[b])*l,this.driftY[b]+=(this.v[b]*3.6-58*this.offsetY[b]-12*this.driftY[b])*l,this.offsetX[b]=Math.max(-2,Math.min(2,this.offsetX[b]+this.driftX[b]*l)),this.offsetY[b]=Math.max(-2,Math.min(2,this.offsetY[b]+this.driftY[b]*l)),this.signal[b]=1-Math.exp(-Math.hypot(this.u[b],this.v[b])*.06-this.ink[b]*.16),u=Math.max(u,this.signal[b])}this.peak=u}if(!this.active){this.clear();return}for(let l=0;l<this.ink.length;l++){let c=Math.round(Math.min(1,this.signal[l])*65535);this.pixels[l*4]=c>>>8,this.pixels[l*4+1]=c&255,this.pixels[l*4+2]=Math.round(128+this.offsetX[l]*63.5),this.pixels[l*4+3]=Math.round(128+this.offsetY[l]*63.5)}}};var gi=e=>e==="subject"||e==="outside"?e:"all";function ye(e,t,n,a,i){if(!(i<1))for(let l=0;l<2;l++){for(let c=0;c<a;c++){let o=0,u=c*n;for(let d=-i;d<=i;d++)o+=e[u+Math.max(0,Math.min(n-1,d))];for(let d=0;d<n;d++)t[u+d]=o/(i*2+1),o+=e[u+Math.min(n-1,d+i+1)]-e[u+Math.max(0,d-i)]}for(let c=0;c<n;c++){let o=0;for(let u=-i;u<=i;u++)o+=t[Math.max(0,Math.min(a-1,u))*n+c];for(let u=0;u<a;u++)e[u*n+c]=o/(i*2+1),o+=t[Math.min(a-1,u+i+1)*n+c]-t[Math.max(0,u-i)*n+c]}}}var xa=new Float32Array(0);function tn(e,t,n,a,i){let l=t*n,c=i&&i.width===t&&i.height===n?i:{width:t,height:n,subject:new Float32Array(l),depth:new Float32Array(l),key:"none"},{subject:o,depth:u}=c,d=0;for(let M=0;M<l;M++)e[M*4+3]<250&&d++;let m=M=>(e[M*4]*.2126+e[M*4+1]*.7152+e[M*4+2]*.0722)/255,b="none",k=0;if(d>l*.01)b="alpha";else if(a)b="mask";else{let M=0,x=0,F=0,y=Math.max(1,Math.round(Math.min(t,n)*.03));for(let r=0;r<n;r++)for(let E=0;E<t;E++){if(E>=y&&r>=y&&E<t-y&&r<n-y)continue;let L=m(r*t+E);M+=L,x+=L*L,F++}k=M/Math.max(1,F),Math.sqrt(Math.max(0,x/Math.max(1,F)-k*k))<.07&&(b="ground")}for(let M=0;M<l;M++){let x=e[M*4+3]/255,F=m(M),y=1;if(b==="alpha")y=x;else if(b==="ground"){let A=Math.max(0,Math.min(1,(Math.abs(F-k)-.035)/.12));y=A*A*(3-2*A)}o[M]=y*(a?Math.max(0,Math.min(1,a[M])):1),u[M]=F*x}c.key=b,xa.length<l&&(xa=new Float32Array(l));let T=xa;return ye(o,T,t,n,Math.max(1,Math.round(Math.min(t,n)*.02))),ye(u,T,t,n,Math.max(1,Math.round(Math.min(t,n)*.035))),c}var It=11,We=e=>Math.max(0,Math.min(1,e)),G=(e,t,n)=>{let a=We((n-e)/(t-e));return a*a*(3-2*a)};function $e(e,t,n=256){let a=0;for(let o=0;o<e.length;o++)e[o]>a&&(a=e[o]);if(a<=0)return 0;let i=new Uint32Array(n);for(let o=0;o<e.length;o++)i[Math.min(n-1,Math.floor(Math.max(0,e[o])/a*n))]++;let l=0,c=e.length*t;for(let o=0;o<n;o++)if(l+=i[o],l>=c)return(o+1)/n*a;return a}var _l=12e3,Ma=class{constructor(t){this.n=t;this.arrays=[];this.next=0}take(t){this.next===this.arrays.length&&this.arrays.push(new Float32Array(this.n));let n=this.arrays[this.next++];return t?n.set(t):n.fill(0),n}reset(){this.next=0}},rn=null;function Dl(e,t,n,a,i,l,c,o,u){let d=i*l,m=u.take(),b=S=>(Gt(S,m,i,l,c),S),k=(S,D)=>{let Z=u.take();for(let V=0;V<d;V++)Z[V]=S[V]*D[V];return b(Z)},T=b(u.take(t)),M=b(u.take(n)),x=b(u.take(a)),F=b(u.take(e)),y=k(t,t),A=k(t,n),r=k(t,a),E=k(n,n),L=k(n,a),Y=k(a,a),Q=k(t,e),re=k(n,e),J=k(a,e),ne=u.take(),_=u.take(),ee=u.take(),K=u.take();for(let S=0;S<d;S++){let D=Q[S]-T[S]*F[S],Z=re[S]-M[S]*F[S],V=J[S]-x[S]*F[S],C=y[S]-T[S]*T[S]+o,U=A[S]-T[S]*M[S],z=r[S]-T[S]*x[S],te=E[S]-M[S]*M[S]+o,se=L[S]-M[S]*x[S],pe=Y[S]-x[S]*x[S]+o,De=te*pe-se*se,j=z*se-U*pe,ae=U*se-z*te,Re=C*pe-z*z,Me=U*z-C*se,ve=C*te-U*U,Le=C*De+U*j+z*ae,Te=Math.abs(Le)>1e-12?1/Le:0;ne[S]=(De*D+j*Z+ae*V)*Te,_[S]=(j*D+Re*Z+Me*V)*Te,ee[S]=(ae*D+Me*Z+ve*V)*Te,K[S]=F[S]-ne[S]*T[S]-_[S]*M[S]-ee[S]*x[S]}b(ne),b(_),b(ee),b(K);for(let S=0;S<d;S++)e[S]=ne[S]*t[S]+_[S]*n[S]+ee[S]*a[S]+K[S]}function Gt(e,t,n,a,i){let l=i*2+1;for(let c=0;c<a;c++){let o=c*n,u=0;for(let d=-i;d<=i;d++)u+=e[o+Math.max(0,Math.min(n-1,d))];for(let d=0;d<n;d++)t[o+d]=u/l,u+=e[o+Math.min(n-1,d+i+1)]-e[o+Math.max(0,d-i)]}for(let c=0;c<n;c++){let o=0;for(let u=-i;u<=i;u++)o+=t[Math.max(0,Math.min(a-1,u))*n+c];for(let u=0;u<a;u++)e[u*n+c]=o/l,o+=t[Math.min(a-1,u+i+1)*n+c]-t[Math.max(0,u-i)*n+c]}}function ya(e,t,n,a,i,l,c){let o=n*a,u=c.take(),d=c.take(t),m=c.take(e),b=c.take(),k=c.take();for(let T=0;T<o;T++)b[T]=t[T]*t[T],k[T]=t[T]*e[T];Gt(d,u,n,a,i),Gt(m,u,n,a,i),Gt(b,u,n,a,i),Gt(k,u,n,a,i);for(let T=0;T<o;T++){let M=(k[T]-d[T]*m[T])/(b[T]-d[T]*d[T]+l);b[T]=M,k[T]=m[T]-M*d[T]}Gt(b,u,n,a,i),Gt(k,u,n,a,i);for(let T=0;T<o;T++)e[T]=b[T]*t[T]+k[T]}function Ea(e,t,n,a,i,l=2){for(let c=0;c<l;c++){for(let o=0;o<a;o++)for(let u=0;u<n;u++){let d=o*n+u,m=e[d];u>0&&(m=Math.max(m,Math.min(t[d],e[d-1]*i))),o>0&&(m=Math.max(m,Math.min(t[d],e[d-n]*i),u>0?Math.min(t[d],e[d-n-1]*i):0,u<n-1?Math.min(t[d],e[d-n+1]*i):0)),e[d]=m}for(let o=a-1;o>=0;o--)for(let u=n-1;u>=0;u--){let d=o*n+u,m=e[d];u<n-1&&(m=Math.max(m,Math.min(t[d],e[d+1]*i))),o<a-1&&(m=Math.max(m,Math.min(t[d],e[d+n]*i),u>0?Math.min(t[d],e[d+n-1]*i):0,u<n-1?Math.min(t[d],e[d+n+1]*i):0)),e[d]=m}}}function nn(e,t,n,a,i){for(let l=0;l<a;l++)for(let c=0;c<n;c++){let o=1;for(let u=Math.max(0,c-i);u<=Math.min(n-1,c+i);u++)o=Math.min(o,e[l*n+u]);t[l*n+c]=o}for(let l=0;l<a;l++)for(let c=0;c<n;c++){let o=1;for(let u=Math.max(0,l-i);u<=Math.min(a-1,l+i);u++)o=Math.min(o,t[u*n+c]);e[l*n+c]=o}}function Gl(e,t,n,a,i){let l=n*a,c=Math.min(n,a),o=i.take(),u=i.take(),d=i.take(),m=i.take(),b=i.take();for(let h=0;h<l;h++){let P=e[h*4+3]/255;b[h]=P,o[h]=t[h*4]/255*P,u[h]=t[h*4+1]/255*P,d[h]=t[h*4+2]/255*P,m[h]=(e[h*4]*.299+e[h*4+1]*.587+e[h*4+2]*.114)/255*P}let k=i.take(),T=(h,P)=>{let R=i.take(h);return ye(R,k,n,a,P),R},M=Math.max(2,Math.round(c*.04)),x=Math.max(M+2,Math.round(c*.12)),F=Math.max(2,Math.round(c*.05)),y=T(m,1),A=T(m,M),r=T(m,x),E=i.take(),L=i.take(),Y=i.take(),Q=i.take(),re=i.take();for(let h=0;h<a;h++)for(let P=0;P<n;P++){let R=h*n+P;E[R]=Math.abs(m[R]-y[R]),L[R]=Math.abs(y[R]-A[R]),Y[R]=Math.abs(A[R]-r[R]),Q[R]=Math.abs(m[h*n+Math.min(n-1,P+1)]-m[h*n+Math.max(0,P-1)]),re[R]=Math.abs(m[Math.min(a-1,h+1)*n+P]-m[Math.max(0,h-1)*n+P])}ye(E,k,n,a,F),ye(L,k,n,a,F),ye(Y,k,n,a,F),ye(Q,k,n,a,2),ye(re,k,n,a,2);let J=Math.max(.01,$e(E,.9)+$e(L,.9)),ne=T(o,1),_=T(u,1),ee=T(d,1),K=i.take(),S=i.take(),D=i.take(),Z=0;for(let h=0;h<l;h++){let P=ne[h],R=_[h],ge=ee[h],ce=Math.max(P,R,ge),$=Math.min(P,R,ge),ue=ce-$;D[h]=ce,S[h]=ce>.001?ue/ce:0,Z+=ue;let me=0;ue>1e-4&&(me=ce===P?((R-ge)/ue+6)%6:ce===R?(ge-P)/ue+2:(P-R)/ue+4),K[h]=me*60}let V=G(.02,.07,Z/l),C=Math.max(2,Math.round(a*.06)),U=new Float32Array(a);for(let h=0;h<a;h++){let P=0;for(let R=0;R<n;R++)P+=E[h*n+R]+L[h*n+R];U[h]=P/n}let z=.5,te=0;for(let h=Math.max(C,Math.round(a*.12));h<=Math.min(a-C,Math.round(a*.88));h++){let P=0,R=0,ge=0,ce=0;for(let q=0;q<n;q++){let le=0,fe=0,Ce=0,Se=0,Ge=0,Ie=0;for(let Pe=1;Pe<=C;Pe++){let ct=(h-Pe)*n+q,Je=(h+Pe-1)*n+q;le+=ne[ct],fe+=_[ct],Ce+=ee[ct],Se+=ne[Je],Ge+=_[Je],Ie+=ee[Je]}let Ve=(Math.abs(le-Se)+Math.abs(fe-Ge)+Math.abs(Ce-Ie))/C;P+=Ve,R+=Ve>.12?1:0}let $=Math.max(2,Math.round(a*.15)),ue=Math.max(0,h-$),me=Math.min(a,h+$);for(let q=ue;q<h;q++)ge+=U[q];for(let q=h;q<me;q++)ce+=U[q];ge/=h-ue,ce/=me-h;let I=G(-.05,.3,(ce-ge)/(ce+ge+1e-4)),W=G(.08,.35,P/n)*(R/n)*I;W>te&&(te=W,z=h/a)}let se=G(.15,.45,te),pe=i.take(),De=i.take(),j=i.take();for(let h=0;h<l;h++)pe[h]=Math.min(o[h],u[h],d[h]);nn(pe,k,n,a,1),ye(pe,k,n,a,M);for(let h=0;h<l;h++)De[h]=L[h]+Y[h];let ae=0,Re=0,Me=0;for(let h=0;h<l;h++)ae+=ne[h],Re+=_[h],Me+=ee[h];ae/=l,Re/=l,Me/=l;let ve=T(ne,M),Le=T(_,M),Te=T(ee,M),Ke=T(ne,x),nt=T(_,x),B=T(ee,x);for(let h=0;h<l;h++){let P=Math.hypot(ve[h]-ae,Le[h]-Re,Te[h]-Me),R=Math.hypot(ve[h]-Ke[h],Le[h]-nt[h],Te[h]-B[h]);j[h]=(P+R*1.5)*(.4+.6*S[h]*V+.4*(1-V))}let xe=i.take(),Xe=i.take(),Ye=i.take(),de=i.take(),Qe=i.take(),ze=i.take(),we=i.take(),at=i.take(),pt=i.take(),ot=i.take();for(let h=0;h<a;h++)for(let P=0;P<n;P++)ot[h*n+P]=Math.abs(m[Math.min(a-1,h+1)*n+P]-m[Math.max(0,h-1)*n+P]);ye(ot,k,n,a,1);for(let h=0;h<a;h++)for(let P=0;P<n;P++){let R=h*n+P,ge=(h+.5)/a,ce=K[R],$=S[R]*V,ue=D[R],me=E[R]+L[R],I=G(175,200,ce)*(1-G(250,275,ce))*G(.08,.25,$),W=(1-G(45,65,ce)+G(290,330,ce))*G(.2,.45,$)*G(.3,.55,ue),q=(1-G(.15,.35,$))*G(.45,.7,ue)*se,le=(1-G(.08,.2,ue))*se,fe=se>.3?1-G(z,z+.1,ge):1-G(.4,.8,ge),Ce=1-G(.02,.06,me),Se=1-G(.03,.09,me);Xe[R]=Math.max(I*Ce,le*.7*(1-G(.008,.025,me)),W*Se*.9)*fe,Ye[R]=Math.max(Xe[R],q*Ce*fe),xe[R]=h===0?Xe[R]:0,de[R]=G(150,172,ce)*(1-G(232,250,ce))*G(.25,.45,$),we[R]=G(1.3,2.2,(Q[R]+.004)/(re[R]+.004))*G(.35,.55,y[R])*(1-G(.1,.18,S[R]*V))*G(.025,.07,me)*G(.025,.045,ot[R]);let Ge=1-G(.18,.4,$),Ie=G(.55,.8,ue)*G(.05,.12,me);Qe[R]=Math.max(de[R],Ge*.85,Ie*.8)}Ea(xe,Xe,n,a,.995,1),Ea(xe,Ye,n,a,.8,1);let gt=0;for(let h=0;h<l;h++)gt+=xe[h];let it=gt>l*.04&&se>.3;if(it)for(let h=0;h<a;h++)for(let P=0;P<n;P++)de[h*n+P]*=G(z,z+.05,(h+.5)/a);if(it){let h=i.take(),P=i.take(),R=i.take();for(let I=0;I<l;I++)h[I]=ve[I]*.299+Le[I]*.587+Te[I]*.114;for(let I=0;I<a;I++)for(let W=0;W<n;W++)P[I*n+W]=y[Math.min(a-1,I+1)*n+W]-y[Math.max(0,I-1)*n+W];let ge=new Uint8Array(l);for(let I=1;I<a-1;I++)for(let W=0;W<n;W++){let q=Math.abs(P[I*n+W]),le=q>.03;for(let fe=-3;fe<=3&&le;fe++)fe&&I+fe>=0&&I+fe<a&&Math.abs(P[(I+fe)*n+W])>q&&(le=!1);ge[I*n+W]=le?1:0}let ce=(I,W,q,le=!0)=>{let fe=ve[W]+Le[W]+Te[W]+.05,Ce=ve[q]+Le[q]+Te[q]+.05,Se=Math.abs(ve[W]/fe-ve[q]/Ce)+Math.abs(Le[W]/fe-Le[q]/Ce)+Math.abs(Te[W]/fe-Te[q]/Ce),Ge=Math.min(Math.abs(K[W]-K[q]),360-Math.abs(K[W]-K[q])),Ie=Math.max(1-G(.1,.25,Se),(1-G(15,35,Ge))*G(.15,.3,Math.min(S[W],S[q]))),Ve=Math.max(G(2,3,(re[W]+.004)/(Q[W]+.004))*G(.015,.04,E[W]+L[W])*G(.4,.55,E[W]/(E[W]+L[W]+1e-4)),1-G(.12,.25,h[W]));return Ie*(le?Ve:1)*(1-G(h[q]*.82+.02,h[q]*1.02+.05,h[W]))},$=0,ue=0;for(let I=Math.max(3,Math.round(a*Math.max(.25,z)));I<Math.round(a*.88);I++){let W=0;for(let le=0;le<n;le++)(ge[(I-1)*n+le]||ge[I*n+le]||ge[(I+1)*n+le])&&W++;if(W<n*.5)continue;let q=0;for(let le=I+1;le<Math.min(a,2*I);le++)for(let fe=0;fe<n;fe++)q+=ce(I,le*n+fe,(2*I-le)*n+fe);q>ue&&(ue=q,$=I)}let me=G(.05,.1,ue/l);if(me>0)for(let I=$+1;I<Math.min(a,2*$);I++)for(let W=0;W<n;W++){let q=I*n+W;at[q]=ce($,q,(2*$-I)*n+W)*me,pt[q]=ce($,q,(2*$-I)*n+W,!1)*me,R[q]=at[q]}ye(R,k,n,a,1);for(let I=0;I<l;I++)at[I]=Math.max(at[I],R[I]),de[I]=Math.max(de[I],at[I])}let lt=T(de,x);for(let h=0;h<l;h++)de[h]*=G(.15,.35,lt[h]);let kr=T(de,M);for(let h=0;h<l;h++){de[h]*=1-Xe[h]*.8;let P=Math.min(Math.abs(K[h]-200),360-Math.abs(K[h]-200));ze[h]=G(.28,.45,S[h]*V)*G(55,80,P)*(1-G(.3,.6,pt[h]))}let Ar=T(ze,M);for(let h=0;h<l;h++)ze[h]=Math.max(ze[h]*(1-(1-G(.15,.3,Ar[h]))*G(.55,.7,D[h])*G(.5,.65,S[h])),1-b[h]),Qe[h]=Math.min(Math.max(Qe[h],pt[h]*.9),Math.max(de[h],G(.25,.6,kr[h])))*(1-xe[h])*(1-ze[h]);Ea(de,Qe,n,a,.97);let Wt=i.take(we),st=Math.max(2,Math.round(a*.12));for(let h=0;h<n;h++){let P=0;for(let R=-st;R<=st;R++)P+=we[Math.max(0,Math.min(a-1,R))*n+h];for(let R=0;R<a;R++)Wt[R*n+h]=P/(st*2+1),P+=we[Math.min(a-1,R+st+1)*n+h]-we[Math.max(0,R-st)*n+h]}ye(Wt,k,n,a,1);for(let h=0;h<l;h++)we[h]=G(.2,.45,Wt[h])*G(.2,.5,we[h]+Wt[h]*.5)*(1-xe[h]);ya(xe,m,n,a,Math.max(2,Math.round(c*.04)),.002,i),ya(de,m,n,a,Math.max(2,Math.round(c*.04)),.002,i),ya(we,m,n,a,Math.max(2,Math.round(c*.03)),.002,i),ye(ze,k,n,a,1);for(let h=0;h<l;h++)xe[h]=G(.3,.7,xe[h])*b[h],we[h]=G(.3,.7,we[h])*b[h]*(1-xe[h]),de[h]=G(.3,.7,de[h])*(1-xe[h])*(1-we[h])*(1-G(.15,.4,ze[h]));nn(xe,k,n,a,2),nn(de,k,n,a,2),nn(we,k,n,a,1),ye(xe,k,n,a,1),ye(de,k,n,a,1),ye(we,k,n,a,1);let Ze=1/Math.max(.02,$e(j,.97)),nr=1/Math.max(.01,$e(De,.9)),bt=$e(pe,.97),oe=$e(pe,.1),qe=G(.06,.25,bt-oe),ke=i.take();for(let h=0;h<a;h++)for(let P=0;P<n;P++){let R=h*n+P,ge=(P+.5)/n,ce=(h+.5)/a,$=Math.max(xe[R],de[R]),ue=E[R]+L[R]+Y[R],me=We(((E[R]+L[R]*.6)/(ue+.004)-.25)/.55)*.6+We((E[R]+L[R])/J)*.4,I=G(.04,.35,ue/J)*(1-$),W=We((pe[R]-oe)/Math.max(.05,bt-oe))*.55+(1-We(De[R]*nr))*.25+We((ee[R]-ne[R])*2+.3)*.2*V,q=qe*G(.12,.35,A[R])*(.4+.6*se),le=ce<z?.45:.45+.55*G(0,1,(ce-z)/Math.max(.15,1-z)),fe=se*le+(1-se)*(.5+(ce-.5)*.4),Ce=E[R]/(E[R]+L[R]+1e-4),Se=G(.2,.7,(E[R]+L[R])/J)*(.35+.65*se)*(1-$),Ge=1-We(Math.hypot((ge-.5)*1.2,ce-.52)*1.5),Ie=We(j[R]*Ze)*(.55+.45*Ge),Ve=.3*I,Pe=.25*q,ct=.12+.45*se,Je=.12*Se,ut=.35*(1-.4*se)*(1-$);ke[R]=(Ve*me+Pe*(1-W)+ct*fe+Je*We(1.6-Ce*1.6)+ut*Ie+.08*.5)/(Ve+Pe+ct+Je+ut+.08)*(1-.85*xe[R])*(1-.45*de[R]*(1-se))}let Lt=tn(e,n,a);if(Lt.key!=="none")for(let h=0;h<l;h++)ke[h]=Lt.subject[h]*.7+ke[h]*.3;return ye(ke,k,n,a,Math.max(1,Math.round(c*.03))),Dl(ke,ne,_,ee,n,a,Math.max(2,Math.round(c*.07)),.004,i),{depth:ke,water:de,sky:xe,falls:we}}function an(e,t,n,a,i,l,c){if(t===l&&n===c)return e[i*l+a];let o=Math.max(0,Math.min(t-1,(a+.5)*t/l-.5)),u=Math.max(0,Math.min(n-1,(i+.5)*n/c-.5)),d=Math.min(t-2,Math.floor(o)),m=Math.min(n-2,Math.floor(u)),b=o-d,k=u-m;if(d<0||m<0)return e[Math.round(u)*t+Math.round(o)];let T=m*t+d,M=T+t;return(e[T]*(1-b)+e[T+1]*b)*(1-k)+(e[M]*(1-b)+e[M+1]*b)*k}function bi(e,t,n,a,i=e){let l=t*n,c=a?.length===l*It?a:new Float32Array(l*It);if(!l)return c;let o=Math.min(t,n),u=new Float32Array(l),d=new Float32Array(l),m=new Float32Array(l),b=new Float32Array(l),k=new Float32Array(l),T=new Float32Array(l);for(let C=0;C<l;C++){let U=e[C*4+3]/255;u[C]=(e[C*4]*.299+e[C*4+1]*.587+e[C*4+2]*.114)/255*U}d.set(u),ye(d,T,t,n,Math.max(1,Math.round(o*.012))),m.set(u),ye(m,T,t,n,Math.max(1,Math.round(o*.03)));for(let C=0;C<l;C++){b[C]=Math.abs(u[C]-d[C]);let U=Math.max(0,u[C]-.55)/.45;k[C]=U*U}ye(b,T,t,n,Math.max(1,Math.round(o*.02)));let M=1/Math.max(.02,$e(b,.95));ye(k,T,t,n,Math.max(1,Math.round(o*.05)));let x=1/Math.max(.03,$e(k,.98)),F=Math.max(1,Math.ceil(Math.sqrt(l/_l))),y=Math.max(1,Math.floor(t/F)),A=Math.max(1,Math.floor(n/F)),r=y*A,E=e,L=i;if(F>1){let C=new Uint8ClampedArray(r*4),U=i===e?C:new Uint8ClampedArray(r*4);for(let z=0;z<A;z++)for(let te=0;te<y;te++){let se=[0,0,0,0,0,0,0];for(let j=z*F;j<(z+1)*F;j++)for(let ae=te*F;ae<(te+1)*F;ae++){let Re=(j*t+ae)*4;for(let Me=0;Me<4;Me++)se[Me]+=e[Re+Me];if(U!==C)for(let Me=0;Me<3;Me++)se[4+Me]+=i[Re+Me]}let pe=(z*y+te)*4,De=F*F;for(let j=0;j<4;j++)C[pe+j]=se[j]/De;if(U!==C){for(let j=0;j<3;j++)U[pe+j]=se[4+j]/De;U[pe+3]=C[pe+3]}}E=C,L=U}rn?.n!==r&&(rn=new Ma(r)),rn.reset();let{depth:Y,water:Q,sky:re,falls:J}=Gl(E,L,y,A,rn),ne=$e(Y,.03),_=$e(Y,.97),ee=Math.max(.05,_-ne),K=0,S=0,D=0,Z=new Float32Array(l);for(let C=0;C<n;C++)for(let U=0;U<t;U++){let z=C*t+U,te=z*It,se=We((an(Y,y,A,U,C,t,n)-ne)/ee);c[te+1]=se,c[te+8]=We(an(Q,y,A,U,C,t,n)),c[te+9]=We(an(re,y,A,U,C,t,n)),c[te+10]=We(an(J,y,A,U,C,t,n));let pe=se*se*se*(.25+u[z]);K+=(U+.5)/t*pe,S+=(C+.5)/n*pe,D+=pe,Z[z]=Math.hypot(m[C*t+Math.min(t-1,U+1)]-m[C*t+Math.max(0,U-1)],m[Math.min(n-1,C+1)*t+U]-m[Math.max(0,C-1)*t+U])}K=D>0?Math.max(.3,Math.min(.7,K/D)):.5,S=D>0?Math.max(.3,Math.min(.7,S/D)):.5;let V=1/Math.max(.004,$e(Z,.97));for(let C=0;C<n;C++)for(let U=0;U<t;U++){let z=C*t+U,te=z*It,se=(m[C*t+Math.min(t-1,U+1)]-m[C*t+Math.max(0,U-1)])*V,pe=(m[Math.min(n-1,C+1)*t+U]-m[Math.max(0,C-1)*t+U])*V;c[te]=m[z],c[te+2]=Math.min(1,k[z]*x),c[te+3]=Math.min(1,b[z]*M),c[te+4]=Math.max(-1,Math.min(1,-se)),c[te+5]=Math.max(-1,Math.min(1,-pe)),c[te+6]=K,c[te+7]=S}return c}var Jt=(e,t,n)=>{let a=Math.max(0,Math.min(1,(n-e)/(t-e)));return a*a*(3-2*a)},on=class{constructor(t,n){this.base=40;this.mass=0;this.calm=0;this.drift=[0,0];this.fade=3;this.age=0;this.peak=0;this.front=0;this.live=!1;this.bins=new Uint32Array(64);this.spare=new Float32Array(0);this.cols=Math.max(3,t|0),this.rows=Math.max(3,n|0);let a=this.cols*this.rows;this.h=new Float32Array(a),this.p=new Float32Array(a),this.speed=new Float32Array(a).fill(1),this.damp=new Float32Array(a).fill(1),this.wall=new Float32Array(a),this.trace=new Float32Array(a)}clear(){this.h.fill(0),this.p.fill(0),this.trace.fill(0),this.live=!1,this.peak=0}drop(t,n,a=1,i=3){let{cols:l,rows:c,h:o,p:u}=this,d=Math.max(1,i),m=Math.ceil(d*3);for(let b=Math.max(1,Math.floor(n-m));b<Math.min(c-1,Math.ceil(n+m));b++)for(let k=Math.max(1,Math.floor(t-m));k<Math.min(l-1,Math.ceil(t+m));k++){let T=k-t,M=b-n,x=(T*T+M*M)/(d*d),F=a*(1-x)*Math.exp(-x),y=b*l+k;o[y]+=F,u[y]+=F}this.age=0,this.live=!0,this.peak=Math.max(this.peak,a),this.front=Math.max(this.front,a)}step(t,n=1){if(!this.live||!(t>0))return this.live;t=Math.min(.05,t),this.age+=t;let{cols:a,rows:i,speed:l,damp:c,wall:o,trace:u}=this,d=Math.max(0,this.base*n),m=0;for(let _=0;_<l.length;_++)l[_]>m&&(m=l[_]);let b=Math.max(1,Math.min(8,Math.ceil(d*t*Math.sqrt(m)/.6))),k=this.calm,T=t/b,M=d*T*(d*T),x=this.mass*T*T,F=this.h,y=this.p;for(let _=0;_<b;_++){for(let K=1;K<i-1;K++)for(let S=1,D=K*a+1;S<a-1;S++,D++){let Z=F[D],V=F[D-1]+F[D+1]+F[D-a]+F[D+a]-4*Z,C=u[D],U=C>.02?Math.max(0,1-Math.abs(Z)/C):0,z=k*U*U*T,te=1-Math.min(.5,c[D]*T+z);y[D]=(Z+(Z-y[D])*te+M*l[D]*V-x*Z)*(1-o[D])*(1-Math.min(.5,z*.5))}let ee=F;F=y,y=ee}this.h=F,this.p=y;let A=this.drift[0]*t,r=this.drift[1]*t;(A||r)&&(this.carry(F,A,r),this.carry(y,A,r));for(let _=0;_<a;_++)F[_]=F[a+_]*.5,F[(i-1)*a+_]=F[(i-2)*a+_]*.5;for(let _=0;_<i;_++)F[_*a]=F[_*a+1]*.5,F[_*a+a-1]=F[_*a+a-2]*.5;let E=Math.exp(-t*this.fade),L=0;for(let _=0;_<F.length;_++){let ee=Math.abs(F[_]);ee>L&&(L=ee);let K=u[_]*E;u[_]=ee>=K?ee:K<1e-4?0:K}this.peak=L;let Y=this.bins.fill(0),Q=L*.05,re=0;for(let _=0;_<F.length;_++)F[_]>Q&&(Y[Math.min(63,F[_]/L*64|0)]++,re++);let J=0,ne=63;for(;ne>0&&(J+=Y[ne],!(J>=re*.08));ne--);return this.front=Math.max(L*.15,(ne+1)/64*L),L<.004?(this.clear(),!1):!0}carry(t,n,a){let{cols:i,rows:l}=this;this.spare.length!==t.length&&(this.spare=new Float32Array(t.length));let c=this.spare;for(let o=0,u=0;o<l;o++){let d=Math.min(l-1.001,Math.max(0,o-a)),m=d|0,b=d-m;for(let k=0;k<i;k++,u++){let T=Math.min(i-1.001,Math.max(0,k-n)),M=T|0,x=T-M,F=m*i+M;c[u]=(t[F]*(1-x)+t[F+1]*x)*(1-b)+(t[F+i]*(1-x)+t[F+i+1]*x)*b}}t.set(c)}slope(t,n){let{h:a,cols:i}=this,l=a.length;return n[0]=(a[Math.min(l-1,t+1)]-a[Math.max(0,t-1)])*.5,n[1]=(a[Math.min(l-1,t+i)]-a[Math.max(0,t-i)])*.5,n}};function xi(e,t,n=[-.5,-.8],a=e.cols,i=e.rows){let{cols:l,rows:c,speed:o,damp:u,wall:d}=e,m=It;if(t.length!==a*i*m)return n;let b=0,k=0,T=0;for(let M=0,x=0;M<c;M++){let F=Math.min(i-1,M*i/c|0);for(let y=0;y<l;y++,x++){let A=Math.min(a-1,y*a/l|0),r=(F*a+A)*m,E=t[r+3],L=t[r+8],Y=t[r+9],Q=t[r+2],re=t[r+1],J=A<a-1?m:0,ne=A>0?-m:0,_=F<i-1?a*m:0,ee=F>0?-a*m:0,K=Math.hypot(t[r+1+J]-t[r+1+ne],t[r+1+_]-t[r+1+ee]),S=Math.hypot(t[r+4],t[r+5]),D=Math.max(L,Y*.9),Z=1-Jt(.2,.8,E),V=Math.max(.12,Math.max(D,.2+.65*Z)*(1-.45*Jt(.55,.95,re)*(1-L)));o[x]=V*V;let C=Math.max(0,1-D);u[x]=.9*L+1.6*Y*(1-L)+C*(1.4+6.5*Jt(.25,.9,E)),d[x]=Math.min(.4,.35*Jt(.12,.35,K)*(1-L*.6)+.1*Jt(.6,1,S)*(1-D)),b+=(y/(l-1)-.5)*Q,k+=(M/(c-1)-.5)*Q,T+=Q}}if(vi(o,l,c,2),vi(u,l,c,1),T>.5){let M=Math.hypot(b,k);M/T>.02&&(n[0]=b/M,n[1]=k/M)}return n}function vi(e,t,n,a){let i=new Float32Array(e.length);for(let l=0;l<2;l++){let c=l?i:e,o=l?e:i;for(let u=0;u<n;u++)for(let d=0;d<t;d++){let m=0,b=0;for(let k=-a;k<=a;k++){let T=l?d:d+k,M=l?u+k:u;T<0||M<0||T>=t||M>=n||(m+=c[M*t+T],b++)}o[u*t+d]=m/b}}}function yi(e,t,n,a,i=1,l=e.cols,c=e.rows){let{cols:o,rows:u,h:d,trace:m}=e,b=It,k=i/Math.max(.01,e.front),T=n[0],M=n[1],x=t.length===l*c*b;for(let F=0,y=0;F<u;F++){let A=Math.min(c-1,F*c/u|0);for(let r=0;r<o;r++,y++){let E=d[y]*k,L=(A*l+Math.min(l-1,r*l/o|0))*b,Y=x?t[L+9]:0,Q=x?Math.max(t[L+8],.75*(1-Jt(.1,.45,t[L+3]))*(1-Y)):0,re=Math.max(0,1-Math.max(Q,Y)),J=(d[r<o-1?y+1:y]-d[r>0?y-1:y])*.5*k,ne=(d[F<u-1?y+o:y]-d[F>0?y-o:y])*.5*k,_=-J*6+(x?t[L+4]*.35:0),ee=-ne*6+(x?t[L+5]*.35:0),K=_*T+ee*M,S=Math.max(-1,Math.min(1,K)),D=E>0?E:E*.45,Z=Q*(D*.8+S*.4*Math.min(1,Math.abs(E)*4))+Y*(Math.min(1,m[y]*k)*.3+D*.15)+re*(D*.55+S*.25*Math.min(1,Math.abs(E)*4)),V=Q*Math.max(0,S)**3*Math.min(1,Math.max(0,E)*3)*.9+re*Math.max(0,S)**4*Math.min(1,Math.max(0,E)*3)*.25;Z=Math.max(-1,Math.min(1,Z));let C=Math.round(Z*32767+32768);a[y*4]=C>>>8,a[y*4+1]=C&255,a[y*4+2]=Math.round(Math.min(1,V)*255),a[y*4+3]=255}}return a}var Il=["none","flow","orb","drift","swell","caustics","contour","aurora","ripple","halo","interference","mesh","cascade","constellation"],Ut=["glyph","dot","pixel","mosaic","lego","voxel","disco","dither","hex","led","cmyk","stipple","engraving","crosshatch","woodblock","risograph","pointillism","inlay","tick","bayer"],Ul=[{value:"fluid",label:"Fluid",description:"An ink-in-water wake that bends the image and swirls the characters."},{value:"lantern",label:"Lantern",description:"A soft light follows the pointer and lifts the characters it passes, without distortion."},{value:"trail",label:"Trail",description:"The Asciify Trail: in the wake, sparse characters fill in and dense ones open up, then settle. No distortion."},{value:"loupe",label:"Loupe",description:"A glass loupe glides after the pointer and magnifies the characters it covers."},{value:"reveal",label:"Reveal",description:"Under a soft spotlight the characters take the source image's own colours. Best over a photo or video in one ink."},{value:"none",label:"Off",description:"The field stays still under the pointer."}],Bl={radius:.13,strength:.5,trail:.45,follow:12},Ol={bloom:0,bloomRadius:2,scanlines:0,grain:0,chroma:0,curvature:0,vignette:0,glitch:0,dust:0,tint:"",tintAmount:0,tintBlend:"color"},Wl={strength:.55,radius:.45},mt={radius:.075,force:1,dissipation:1.6,refraction:.03,glow:.55,resolution:128,curl:24},Nl={charset:" .,:-=+*#%@",cellSize:12,cellAspect:1,cellFit:"pixel",font:'ui-monospace, "SF Mono", Menlo, Consolas, monospace',fontWeight:500,glyphScale:.8,mark:"glyph",dotScale:.9,markAngle:-35,accents:0,shuffle:0,sample:"area",linePitch:.5,lineWeight:1,sparkle:0,textRepeat:"flow",glyphOrder:"tone",color:"ink",ink:"#f3ba32",highlight:"auto",background:"transparent",brightness:0,contrast:1,gamma:1,invert:!1,levels:"auto",blend:"auto",saturation:1.1,ramp:[],shade:.5,backdrop:0,fit:"cover",focus:{x:.5,y:.5},vignette:0,drift:0,scene:"flow",scale:1,clear:!1,speed:1,hover:"fluid",fluid:mt,lantern:Bl,trail:Wl,post:Ol,scope:"all",tap:"surface",maxPixelRatio:2,respectReducedMotion:!0},O=(e,t,n,a)=>typeof e=="number"&&Number.isFinite(e)?Math.min(n,Math.max(t,e)):a,sn=(e,t)=>typeof e=="string"&&/^#([\\da-f]{3}|[\\da-f]{6})$/i.test(e.trim())?e.trim().toLowerCase():t,Ei=/^[\\u0020-\\u007e\\u00a0-\\u02ff\\u0370-\\u0482\\u048a-\\u052f\\u2010-\\u20cf\\u2100-\\u2bff]*$/,ln;function At(e){return cn(e).slice()}var Tr=new Map;function cn(e){let t=Tr.get(e);if(t)return t;let n=Hl(e);return Tr.size>=32&&Tr.delete(Tr.keys().next().value),Tr.set(e,n),n}function Hl(e){if(!Ei.test(e)&&ln===void 0){let n=Intl.Segmenter;ln=n?new n(void 0,{granularity:"grapheme"}):null}return(ln&&!Ei.test(e)?Array.from(ln.segment(e),n=>n.segment):Array.from(e)).filter(n=>n!==\`
\`&&n!=="\\r"&&n!=="	").slice(0,256)}function Xl(e){let t=At(e).filter(n=>n.trim());return t.length>0&&t.filter(Jr).length*2>t.length}var zl=(e,t,n)=>{let a=Ut.includes(e)?e:t;return(a==="glyph"||a==="inlay")&&Xl(n)},ql=(e,t)=>{if(!Array.isArray(e))return t;let n=e.map(a=>sn(a,"")).filter(Boolean).slice(0,6);return n.length>=2?n:[]};function Ta(e={},t=Nl){let n=typeof e.charset=="string"&&At(e.charset).length>=2?e.charset:t.charset,a=t.fluid||mt,i=e.fluid===void 0?t.fluid:e.fluid,l=i===!1?!1:(()=>{let m=i===!0||!i?a:{...a,...i};return{radius:O(m.radius,.005,.5,mt.radius),force:O(m.force,0,8,mt.force),dissipation:O(m.dissipation,.05,20,mt.dissipation),refraction:O(m.refraction,0,.5,mt.refraction),glow:O(m.glow,0,2,mt.glow),resolution:Math.round(O(m.resolution,16,512,mt.resolution)),curl:O(m.curl,0,80,mt.curl)}})(),c=Il.includes(e.scene)?e.scene:t.scene,o=!!e.clear&&typeof e.clear=="object"&&("element"in e.clear||"nodeType"in e.clear||"rects"in e.clear),u=e.clear===void 0||o?t.clear:e.clear,d=u?{x:O(u.x,-.5,1.5,.25),y:O(u.y,-.5,1.5,.3),width:O(u.width,0,2,.5),height:O(u.height,0,2,.4),feather:O(u.feather,.005,1,.12),shape:u.shape==="rect"?"rect":"ellipse",pointer:O(u.pointer,0,1,0)}:!1;return{charset:n,cellSize:O(e.cellSize,1,96,t.cellSize),cellAspect:zl(e.mark,t.mark,n)?Math.max(1,O(e.cellAspect,.3,2,t.cellAspect)):O(e.cellAspect,.3,2,t.cellAspect),cellFit:e.cellFit==="fill"||e.cellFit==="pixel"?e.cellFit:t.cellFit,font:typeof e.font=="string"&&e.font.trim()?e.font:t.font,fontWeight:Math.round(O(e.fontWeight,100,900,t.fontWeight)),glyphScale:O(e.glyphScale,.3,1.6,t.glyphScale),mark:Ut.includes(e.mark)?e.mark:t.mark,dotScale:O(e.dotScale,.1,1.4,t.dotScale),markAngle:O(e.markAngle,-360,360,t.markAngle),accents:O(e.accents,0,.3,t.accents),shuffle:O(e.shuffle,0,4,t.shuffle),sample:e.sample==="point"||e.sample==="area"||e.sample==="shape"?e.sample:t.sample,linePitch:O(e.linePitch,.2,4,t.linePitch),lineWeight:O(e.lineWeight,.2,3,t.lineWeight),sparkle:O(e.sparkle,0,.05,t.sparkle),textRepeat:e.textRepeat==="row"||e.textRepeat==="flow"?e.textRepeat:t.textRepeat,glyphOrder:e.glyphOrder==="text"||e.glyphOrder==="tone"||e.glyphOrder==="scatter"?e.glyphOrder:t.glyphOrder,color:e.color==="source"||e.color==="ink"?e.color:t.color,ink:sn(e.ink,t.ink),highlight:e.highlight==="auto"?"auto":sn(e.highlight,t.highlight),ramp:ql(e.ramp,t.ramp),background:e.background==="transparent"?"transparent":sn(e.background,t.background),brightness:O(e.brightness,-1,1,t.brightness),contrast:O(e.contrast,0,4,t.contrast),gamma:O(e.gamma,.2,5,t.gamma),invert:typeof e.invert=="boolean"?e.invert:t.invert,levels:e.levels==="none"||e.levels==="auto"?e.levels:t.levels,blend:e.blend==="auto"||e.blend==="coarse"||e.blend==="on"||e.blend==="off"?e.blend:t.blend,saturation:O(e.saturation,0,3,t.saturation),shade:O(e.shade,0,1,t.shade),backdrop:O(e.backdrop,0,1,t.backdrop),fit:e.fit==="contain"||e.fit==="cover"?e.fit:t.fit,focus:{x:O(e.focus?.x,0,1,t.focus.x),y:O(e.focus?.y,0,1,t.focus.y)},vignette:O(e.vignette,0,1,t.vignette),drift:O(e.drift,0,2,t.drift),scene:c,scale:O(e.scale,.2,6,t.scale),clear:d,speed:O(e.speed,0,5,t.speed),hover:Ul.some(m=>m.value===e.hover)?e.hover:t.hover,fluid:l,lantern:{radius:O(e.lantern?.radius,.02,.6,t.lantern.radius),strength:O(e.lantern?.strength,0,1.5,t.lantern.strength),trail:O(e.lantern?.trail,0,3,t.lantern.trail),follow:O(e.lantern?.follow,1,60,t.lantern.follow)},trail:{strength:O(e.trail?.strength,0,1,t.trail.strength),radius:O(e.trail?.radius,.1,1,t.trail.radius)},post:{bloom:O(e.post?.bloom,0,2,t.post.bloom),bloomRadius:O(e.post?.bloomRadius,.5,8,t.post.bloomRadius),scanlines:O(e.post?.scanlines,0,1,t.post.scanlines),grain:O(e.post?.grain,0,1,t.post.grain),chroma:O(e.post?.chroma,0,1,t.post.chroma),curvature:O(e.post?.curvature,0,1,t.post.curvature),vignette:O(e.post?.vignette,0,1,t.post.vignette),glitch:O(e.post?.glitch,0,1,t.post.glitch),dust:O(e.post?.dust,0,1,t.post.dust),tint:typeof e.post?.tint=="string"?e.post.tint.trim():t.post.tint,tintAmount:O(e.post?.tintAmount,0,1,t.post.tintAmount),tintBlend:e.post?.tintBlend==="multiply"||e.post?.tintBlend==="screen"||e.post?.tintBlend==="overlay"||e.post?.tintBlend==="color"?e.post.tintBlend:t.post.tintBlend},scope:e.scope===void 0?t.scope:gi(e.scope),tap:e.tap==="ring"||e.tap==="none"||e.tap==="surface"?e.tap:t.tap,maxPixelRatio:O(e.maxPixelRatio,.5,4,t.maxPixelRatio),respectReducedMotion:typeof e.respectReducedMotion=="boolean"?e.respectReducedMotion:t.respectReducedMotion}}function wa(e,t,n,a,i,l={x:.5,y:.5}){if(!(e>0&&t>0&&n>0&&a>0))return{scale:[1,1],offset:[0,0]};let c=e/t,o=n/a,u=o>c,d=i==="cover"?u?[c/o,1]:[1,o/c]:u?[1,o/c]:[c/o,1],m=i==="cover"?[(1-d[0])*l.x,(1-d[1])*l.y]:[(1-d[0])*.5,(1-d[1])*.5];return{scale:d,offset:m}}function Mi(e,t,n,a,i,l,c=8){if(!(n>=16&&a>=16&&e>0&&t>0&&i>0))return 1;let o=l==="cover"?Math.min(e/n,t/a):Math.max(e/n,t/a),u=c/i/o;return u>.5?1:2**-Math.floor(Math.log2(1/u))}function Ti(e,t,n,a,i,l,c){if(e!=="fill"||!(i>0&&l>0))return[c.width,c.height];let o=t*a,u=o*n;return[i/Math.max(1,Math.floor(i/u+1e-6)),l/Math.max(1,Math.floor(l/o+1e-6))]}function un(e,t,n,a){let i=Math.max(2,Math.round(e*n)),l=Math.max(2,Math.round(i*t)),c=Math.min(16,Math.max(1,a)),o=Math.ceil(a/c);return{width:l,height:i,columns:c,rows:o,atlasWidth:c*l,atlasHeight:o*i}}function er(e){let t=e.replace("#",""),n=t.length===3?t.split("").map(i=>i+i).join(""):t,a=Number.parseInt(n,16);return Number.isFinite(a)&&n.length===6?[(a>>16&255)/255,(a>>8&255)/255,(a&255)/255]:[0,0,0]}function Fa(e){let t=new Uint32Array(256),n=0;for(let c=0;c+3<e.length;c+=4)e[c+3]<8||(t[Math.round(.2126*e[c]+.7152*e[c+1]+.0722*e[c+2])]++,n++);if(!n)return[0,1];let a=c=>{let o=0;for(let u=0;u<256;u++)if(o+=t[u],o>=n*c)return u/255;return 1},i=a(.02),l=a(.98);return l-i<.08?[0,1]:[i,l]}var tr=e=>e.hover==="fluid"&&!e.fluid?"none":e.hover;function wi(e,t,n=24,a=.12,i="ellipse"){return e.width>0&&e.height>0?{x:(t.left-n-e.left)/e.width,y:(t.top-n-e.top)/e.height,width:(t.width+n*2)/e.width,height:(t.height+n*2)/e.height,feather:a,shape:i}:!1}function Fi(e){let t=At(e),n=[];for(let a=0;a<t.length&&n.length<16;){if(!t[a].trim()){a++;continue}let i=a;for(;a<t.length&&t[a].trim();)a++;n.push(i,a-i)}return n}function ki(e,t,n=256){let a=Math.min(.16666666666666666,n/Math.max(1,e,t));return[Math.max(2,Math.round(e*a)),Math.max(2,Math.round(t*a))]}function Ai(e,t,n,a,i=8,l=28,c=new Uint8Array(n*a)){let o=n*a;if(c.length!==o&&(c=new Uint8Array(o)),c.fill(0),!(t.width>0&&t.height>0)||!e.length)return c;let u=n/t.width,d=a/t.height,m=Math.max(0,Math.round(l/2.56*u)),b=i+l*.5;for(let x of e){if(!(x.width>0&&x.height>0))continue;let F=Math.max(0,Math.round((x.left-b-t.left)*u)),y=Math.min(n,Math.round((x.left+x.width+b-t.left)*u)),A=Math.max(0,Math.round((x.top-b-t.top)*d)),r=Math.min(a,Math.round((x.top+x.height+b-t.top)*d));for(let E=A;E<r;E++)c.fill(255,(a-1-E)*n+F,(a-1-E)*n+Math.max(F,y))}if(!m)return c;let k=new Float32Array(Math.max(n,a)),T=new Float32Array(Math.max(n,a)+1),M=(x,F,y)=>{for(let A=0;A<3;A++){for(let r=0;r<x;r++)k[r]=c[y+r*F];T[0]=0;for(let r=0;r<x;r++)T[r+1]=T[r]+k[r];for(let r=0;r<x;r++){let E=Math.max(0,r-m),L=Math.min(x,r+m+1);c[y+r*F]=Math.round((T[L]-T[E])/(L-E))}}};for(let x=0;x<a;x++)M(n,1,x*n);for(let x=0;x<n;x++)M(a,n,x);return c}var Ri=!1,Vl=20,jl=3,$l=.15,Kl=/\\.(mp4|webm|mov|m4v|ogv)(\\?|#|$)/i;var Yl=()=>{let e=typeof navigator>"u"?void 0:navigator;return 1e3/(!!e&&(e.hardwareConcurrency>0&&e.hardwareConcurrency<=2||!!e.deviceMemory&&e.deviceMemory<=2||!!e.connection?.saveData)?30:60)-2},Ql=3840*2160;var Si=new WeakMap;function Rt(e,t){let n=Si.get(e);(!n||n.length!==t.length)&&Si.set(e,n=new Float64Array(t.length).fill(NaN));let a=!1;for(let i=0;i<t.length;i++)n[i]!==t[i]&&(a=!0,n[i]=t[i]);return a}var Zl=[new Float64Array(1),new Float64Array(2),new Float64Array(3),new Float64Array(4)],Fr=(e,t,n,a)=>{let i=a!==void 0?4:n!==void 0?3:t!==void 0?2:1,l=Zl[i-1];return l[0]=e,i>1&&(l[1]=t),i>2&&(l[2]=n),i>3&&(l[3]=a),l},X=(e,t,n)=>{t&&Rt(t,Fr(n))&&e.uniform1f(t,n)},Ae=(e,t,n)=>{t&&Rt(t,Fr(n))&&e.uniform1i(t,n)},Ne=(e,t,n,a)=>{t&&Rt(t,Fr(n,a))&&e.uniform2f(t,n,a)},Jl=(e,t,n,a,i)=>{t&&Rt(t,Fr(n,a,i))&&e.uniform3f(t,n,a,i)},rt=(e,t,n,a,i,l)=>{t&&Rt(t,Fr(n,a,i,l))&&e.uniform4f(t,n,a,i,l)},es=(e,t,n)=>{t&&Rt(t,n)&&e.uniform2fv(t,n)},wr=(e,t,n)=>{t&&Rt(t,n)&&e.uniform3fv(t,n)},Aa=(e,t,n)=>{t&&Rt(t,n)&&e.uniform4fv(t,n)},Ra=0,ts=2,rs=1280*720,fn={alpha:!0,antialias:!1,depth:!1,stencil:!1,premultipliedAlpha:!0,powerPreference:"high-performance"},Sa=(e,t)=>\`\${e.fontWeight} \${Math.max(1,t.height*e.glyphScale)}px \${e.font}\`,Li=(e,t)=>\`\${cn(e.charset).join("")}\\0\${Sa(e,t)}\\0\${t.width}x\${t.height}x\${t.columns}\`;function ns(e,t,n,a){let i=Math.min(globalThis.devicePixelRatio||1,e.maxPixelRatio,Math.sqrt(Ql/Math.max(1,t*n)));return a<1&&i>1?Math.max(1,i*a):i}var Bt={atlas:(e,t,n)=>Pi(e,t,n),shapes:e=>as(e)},Ci=(e,t)=>Li(e,t);function Pi(e,t,n){let a=At(e.charset),i=document.createElement("canvas");i.width=t.atlasWidth,i.height=t.atlasHeight;let l=i.getContext("2d");l.fillStyle="#fff",l.textAlign="center",l.textBaseline="alphabetic";let c=Sa(e,t),o=Math.max(1,t.height*e.glyphScale),u=\`\${e.fontWeight} \${o}px \${pi}, \${e.font}\`;l.font=c;let d=l.measureText("M"),m=d.actualBoundingBoxAscent||t.height*e.glyphScale*.7,b=d.actualBoundingBoxDescent||0,k=(t.height+m-b)/2;a.forEach((x,F)=>{let y=F%t.columns*t.width+t.width/2,A=Math.floor(F/t.columns)*t.height+k,r=Jr(x);if(l.save(),l.beginPath(),l.rect(y-t.width/2,A-k,t.width,t.height),l.clip(),r){l.font=u;let E=l.measureText(x),L=Math.max(E.width,(E.actualBoundingBoxLeft||0)+(E.actualBoundingBoxRight||0)),Y=(E.actualBoundingBoxAscent||o*.88)+(E.actualBoundingBoxDescent||o*.12),Q=Math.min(1,t.width*.94/Math.max(1,L),t.height*.94/Math.max(1,Y));l.translate(y,Math.floor(F/t.columns)*t.height+t.height/2),l.scale(Q,Q),l.translate(((E.actualBoundingBoxLeft||0)-(E.actualBoundingBoxRight||0))/2,((E.actualBoundingBoxAscent||o*.88)-(E.actualBoundingBoxDescent||o*.12))/2),l.fillText(x,0,0),l.font=c}else{let E=l.measureText(x).width;l.translate(y,A),E>t.width*.96&&l.scale(t.width*.96/E,1),l.fillText(x,0,0)}l.restore()});let T=!0,M=document.fonts;try{T=M?.check?M.check(c,a.join("")):!0}catch{}return n&&queueMicrotask(()=>{i.width=i.height=1}),{image:i,final:T}}function as(e){let t=At(e.charset),n=new Uint8Array(t.length*16),a=un(60,e.cellAspect,1,t.length);try{let{image:i}=Pi(e,a,!1),l=i,c=l.width,o=l.getContext("2d",{willReadFrequently:!0}).getImageData(0,0,l.width,l.height).data;l.width=l.height=1,t.forEach((u,d)=>{let m=d%a.columns*a.width,b=Math.floor(d/a.columns)*a.height,k=new Float64Array(15),T=new Float64Array(15),M=0;for(let x=0;x<a.height;x++)for(let F=0;F<a.width;F++){let y=o[((b+x)*c+m+F)*4+3]/255,A=Math.min(4,Math.floor(x*5/a.height))*3+Math.min(2,Math.floor(F*3/a.width));k[A]+=y,T[A]++,M+=y}for(let x=0;x<15;x++)n[d*16+x]=Math.round(255*k[x]/Math.max(1,T[x]));n[d*16+15]=Math.round(255*M/(a.width*a.height))})}catch{}return n}var os=(e,t)=>e.length===t.length&&e.every((n,a)=>n===t[a]);function _i(e,t={}){let n=s=>typeof HTMLElement<"u"&&s instanceof HTMLElement,a=s=>{let f=s.clear;return i(f)?{element:null,rest:{...s,clear:!1}}:n(f)?{element:{element:f},rest:{...s,clear:void 0}}:f&&typeof f=="object"&&n(f.element)?{element:f,rest:{...s,clear:void 0}}:{element:null,rest:s}},i=s=>!!s&&typeof s=="object"&&"rects"in s,l=a(t).element,c=i(t.clear)?t.clear:null,o=Ta(a(t).rest),u=t.onError,d=e.ownerDocument,m=!d||typeof document>"u"||d===document,b=t.context??"auto",k=()=>{let s=e.clientWidth||0,f=e.clientHeight||0,p=Math.min(globalThis.devicePixelRatio||1,o.maxPixelRatio);return s*f*p*p},M=!m||b==="own"||b==="auto"&&Ra<ts&&k()>=rs?e.getContext("webgl2",fn):null,x=!M&&m?di():null,F=x?e.getContext("2d",{alpha:!0}):null,y=!!(x&&F),A=y?x.gl:M??e.getContext("webgl2",fn);if(!A)throw new Error("WebGL2 is not available for the glyph field.");let r=A;y||Ra++;let E=va(r),L=y?null:r.getContextAttributes(),Y=!!L&&Object.keys(fn).every(s=>L[s]===fn[s]),Q=y?null:new Er(r,()=>{Pt()&&he()}),re=()=>y?x.frames:Q;y&&mi(e,!0),e.setAttribute("role","img"),e.setAttribute("aria-label",t.label??"ASCII artwork"),e.dataset.renderer="glyph-field";let J=!1,ne=y?null:r.getExtension("KHR_parallel_shader_compile"),_=null,ee=null,K=null,S,D,Z=null,V=null,C=[],U=[],z=null,te=!1,se=null,pe=null,De=[],j=0,ae=0,Re=1,Me=0,ve=un(o.cellSize,o.cellAspect,1,2),Le=2,Te=0,Ke=0,nt=0,B=null,xe=!1,Xe=null,Ye=0,de=0,Qe=0,ze=null,we=0,at=0,pt=0,ot=!0,gt=0,it=[0,1],lt=-1/0,kr=-1/0,Ar=!1,Wt=Yl(),st=new Float32Array(16),Ze=!1,nr=0,bt=0,oe=!0,qe=!1,ke=!1,Lt=!1,h=!1,P=!0,R=(t.effects??[]).slice(0,4),ge=!!t.live,ce=[],$={target:null,at:[-1,-1],presence:0,data:new Float32Array(32)},ue=null,me=null,I=1/60,W=0,q=0,le=[],fe=new Float32Array(16),Ce=()=>{if(!l)return;let{element:s,padding:f=32,feather:p=.16,shape:v="rect",pointer:g=0}=l,w=wi(e.getBoundingClientRect(),s.getBoundingClientRect(),f,p,v),N=w&&g>0?{...w,pointer:Math.min(1,Math.max(0,g))}:w,H=o.clear;JSON.stringify(H)!==JSON.stringify(N)&&(o={...o,clear:N},oe=!0)},Se=null,Ge=new Uint8Array(0),Ie=0,Ve=0,Pe=!1,ct=null,Je=new Float64Array(0),ut=!0,Ui=()=>{if(!c){Pe&&(Pe=!1,oe=!0);return}let s=c.rects,f=typeof s=="function"?s():s;if(f===ct&&!ut)return;ct=f;let p=e.getBoundingClientRect(),[v,g]=ki(p.width,p.height),w=new Float64Array(f.length*4+6);w[0]=p.left,w[1]=p.top,w[2]=p.width,w[3]=p.height,w[4]=c.padding??8,w[5]=c.softness??28,f.forEach((H,ie)=>{w[6+ie*4]=H.left,w[7+ie*4]=H.top,w[8+ie*4]=H.width,w[9+ie*4]=H.height});let N=!ut&&w.length===Je.length&&w.every((H,ie)=>H===Je[ie]);ut=!1,!(N&&Pe)&&(Je=w,Ge=Ai(f,p,v,g,w[4],w[5],Ge),!ke&&(Se??(Se=et(r.LINEAR)),r.bindTexture(r.TEXTURE_2D,Se),r.pixelStorei(r.UNPACK_ALIGNMENT,1),r.pixelStorei(r.UNPACK_FLIP_Y_WEBGL,!1),r.pixelStorei(r.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),v!==Ie||g!==Ve?r.texImage2D(r.TEXTURE_2D,0,r.R8,v,g,0,r.RED,r.UNSIGNED_BYTE,Ge):r.texSubImage2D(r.TEXTURE_2D,0,0,0,v,g,r.RED,r.UNSIGNED_BYTE,Ge),r.pixelStorei(r.UNPACK_ALIGNMENT,4),Ie=v,Ve=g,Pe=!0,oe=!0))},Pa=()=>{oe=!0,he()},_a=!1,mn=()=>{let s=!!c&&typeof c.rects=="function"&&typeof window<"u"&&typeof window.addEventListener=="function";s!==_a&&(_a=s,s?window.addEventListener("scroll",Pa,{passive:!0,capture:!0}):window.removeEventListener("scroll",Pa,{capture:!0}))},pn=s=>s==="lantern"||s==="loupe"||s==="reveal",Fe={target:null,at:null,strength:0,trail:[]},ar=new Float32Array(36),Ue=null,vt=null,Rr=!1,Da=()=>{if(!j||!ae)return null;let s=j/ae,f=Math.round(s>=1?128:128*s),p=Math.round(s>=1?128/s:128);return(!Ue||Ue.width!==f||Ue.height!==p)&&(Ue=new en(f,p),vt||(vt=et(r.LINEAR)),r.bindTexture(r.TEXTURE_2D,vt),r.texImage2D(r.TEXTURE_2D,0,r.RGBA8,f,p,0,r.RGBA,r.UNSIGNED_BYTE,Ue.pixels),Rr=!0),Ue},Bi=s=>{let f=Da();return!f||!f.active?!1:(f.step(s),r.bindTexture(r.TEXTURE_2D,vt),r.texSubImage2D(r.TEXTURE_2D,0,0,0,f.width,f.height,r.RGBA,r.UNSIGNED_BYTE,f.pixels),Rr=!0,!0)},be=null,Nt=null,gn=new Uint8Array(0),xt=!1,or=null,Ht=null,bn=-1,Ga=[-.5,-.8],Sr=[0,0],Ia=()=>{if(!(!be||!B))try{if(Ht??(Ht=document.createElement("canvas").getContext("2d",{willReadFrequently:!0})),!Ht)return;let s=B instanceof HTMLVideoElement,f=s?be.cols>>1:be.cols,p=s?be.rows>>1:be.rows,v=Ht.canvas;v.width!==f||v.height!==p?(v.width=f,v.height=p):Ht.clearRect(0,0,f,p);let g=Ye||1,w=de||1;Ht.drawImage(B,tt.offset[0]*g,tt.offset[1]*w,tt.scale[0]*g,tt.scale[1]*w,0,0,f,p),or=bi(Ht.getImageData(0,0,f,p).data,f,p,or),Sr[0]=f,Sr[1]=p,xi(be,or,Ga,f,p)}catch{}},Ua=(s,f,p)=>{if(!j||!ae)return;let v=j/ae,g=Math.round(v>=1?128:128*v),w=Math.round(v>=1?128/v:128);(!be||be.cols!==g||be.rows!==w)&&(be=new on(g,w),or=null,gn=new Uint8Array(g*w*4),Nt??(Nt=et(r.LINEAR)),r.bindTexture(r.TEXTURE_2D,Nt),r.texImage2D(r.TEXTURE_2D,0,r.RGBA8,g,w,0,r.RGBA,r.UNSIGNED_BYTE,null)),be.base=Math.min(g,w)*1.1,be.mass=0,be.calm=7,be.fade=1.6,Ia(),bn=pt,be.drop(s*(g-1),f*(w-1),p,2.2),he()},Oi=s=>{if(!be?.live||!Nt)return xt?(xt=!1,!0):!1;B instanceof HTMLVideoElement&&bn!==pt&&(Ia(),bn=pt),be.step(s,.45+.55*Math.exp(-be.age/.7));let f=Math.min(1,Math.exp(-(be.age-.9)/.5));return f<.02?(be.clear(),xt=!1,!0):(yi(be,or??new Float32Array(0),Ga,gn,f,Sr[0],Sr[1]),r.bindTexture(r.TEXTURE_2D,Nt),r.pixelStorei(r.UNPACK_FLIP_Y_WEBGL,!1),r.pixelStorei(r.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),r.texSubImage2D(r.TEXTURE_2D,0,0,0,be.cols,be.rows,r.RGBA,r.UNSIGNED_BYTE,gn),xt=!0,!0)},Wi=(s,f)=>{let p=o.lantern,v=Fe.target;if(v){let w=Fe.at;if(!w)Fe.at=[v[0],v[1]];else if(yt())w[0]=v[0],w[1]=v[1];else{let ie=1-Math.exp(-p.follow*s);w[0]+=(v[0]-w[0])*ie,w[1]+=(v[1]-w[1])*ie}let N=Fe.at,H=Fe.trail[Fe.trail.length-1];p.trail>0&&(!H||f-H.born>28&&Math.hypot(N[0]-H.x,N[1]-H.y)>.004)&&(Fe.trail.push({x:N[0],y:N[1],born:f}),Fe.trail.length>12&&Fe.trail.shift())}Fe.strength+=((v?1:0)-Fe.strength)*(1-Math.exp(-s*(v?9:5)));let g=Fe.trail;for(let w=g.length-1;w>=0;w--)p.trail>0&&f-g[w].born<p.trail*4e3||g.splice(w,1);ar.fill(0);for(let w=0;w<g.length;w++){let N=g[w];ar[w*3]=N.x,ar[w*3+1]=N.y,ar[w*3+2]=.55*Math.exp(-(f-N.born)/1e3/Math.max(.01,p.trail))}return Fe.strength>.003||g.length>0},vn=0,Ba=typeof matchMedia=="function"?matchMedia("(prefers-reduced-motion: reduce)"):null,Oa=!!Ba?.matches,yt=()=>o.respectReducedMotion&&Oa,xn,Ni=new Promise(s=>{xn=s}),ft=!0,Xt=s=>u?.(s instanceof Error?s:new Error(String(s))),Wa=(s,f)=>{let p=r.createShader(s);return De.push(p),r.shaderSource(p,f),r.compileShader(p),p},ir=s=>{if(y)return x.program(s);pe??(pe=Wa(r.VERTEX_SHADER,Lo));let f=r.createProgram(),p=Wa(r.FRAGMENT_SHADER,s);return r.attachShader(f,pe),r.attachShader(f,p),r.linkProgram(f),{program:f,locations:null,fragment:p}},Lr=(s,f=!1)=>{if(s.locations)return!0;if(y)return x.linked(s,f);let{program:p,fragment:v}=s;if(!f&&ne&&!r.getProgramParameter(p,ne.COMPLETION_STATUS_KHR))return!1;if(!r.getProgramParameter(p,r.LINK_STATUS)){if(r.isContextLost())return!1;throw new Error(r.getShaderInfoLog(v)||r.getProgramInfoLog(p)||"Glyph field program failed to link.")}let g={};for(let w=r.getProgramParameter(p,r.ACTIVE_UNIFORMS)-1;w>=0;w--){let N=r.getActiveUniform(p,w).name.replace(/\\[0\\]$/,"");g[N]=r.getUniformLocation(p,N)}return s.locations=g,!0},yn=(s=!1)=>{if(!_||!ee)return!1;try{if(!Lr(_,s))return!1}catch(f){if(!R.length)throw f;let p=R.map(v=>v.name).join(", ");return Gn([]),Pr(),Xt(new Error(\`Field effects (\${p}) did not compile, so the field draws without them. \${f instanceof Error?f.message:String(f)}\`)),!1}return Lr(ee,s)},et=s=>{let f=r.createTexture();return r.bindTexture(r.TEXTURE_2D,f),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MIN_FILTER,s),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MAG_FILTER,s===r.LINEAR_MIPMAP_LINEAR?r.LINEAR:s),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_WRAP_S,r.CLAMP_TO_EDGE),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_WRAP_T,r.CLAMP_TO_EDGE),f},En=()=>{V&&(r.deleteTexture(V.ink),r.deleteTexture(V.under),r.deleteFramebuffer(V.buffer),V.glow&&r.deleteTexture(V.glow),V=null)},Na=()=>Ti(o.cellFit,o.cellSize,o.cellAspect,Re,j,ae,ve),Hi=()=>{let[s,f]=Na(),p=Math.ceil(j/s-1e-4),v=Math.ceil(ae/f-1e-4),g=o.post.bloom>0;if(V&&V.columns===p&&V.rows===v&&!!V.glow===g)return V;En();let w=()=>{let dt=et(r.NEAREST);return r.texStorage2D(r.TEXTURE_2D,1,J?r.RGBA8:r.RGBA16F,p,v),dt},N=w(),H=w(),ie=r.createFramebuffer();r.bindFramebuffer(r.FRAMEBUFFER,ie),r.framebufferTexture2D(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0,r.TEXTURE_2D,N,0),r.framebufferTexture2D(r.FRAMEBUFFER,r.COLOR_ATTACHMENT1,r.TEXTURE_2D,H,0);let je=null;return g&&(je=et(r.LINEAR_MIPMAP_LINEAR),r.texStorage2D(r.TEXTURE_2D,Math.floor(Math.log2(Math.max(p,v)))+1,r.RGBA8,p,v),r.bindFramebuffer(r.FRAMEBUFFER,ie),r.framebufferTexture2D(r.FRAMEBUFFER,r.COLOR_ATTACHMENT2,r.TEXTURE_2D,je,0)),r.drawBuffers(je?[r.COLOR_ATTACHMENT0,r.COLOR_ATTACHMENT1,r.COLOR_ATTACHMENT2]:[r.COLOR_ATTACHMENT0,r.COLOR_ATTACHMENT1]),V={ink:N,under:H,glow:je,buffer:ie,columns:p,rows:v}},Mn=()=>!!o.fluid&&tr(o)==="fluid",Tn=()=>{z?.release(),te=!1,C.forEach(s=>r.deleteTexture(s)),U.forEach(s=>r.deleteFramebuffer(s)),C=[],U=[]};function Ha(){K&&!y&&r.deleteProgram(K.program),K=ir(Po(J)),y?z?.release():z?.dispose(),z=J?null:_o(r,ir,s=>Lr(s))}let Xa=()=>{Tn();let s=o.fluid;if(!s||!Mn()||!j||!ae)return;K||Ha();let f=s.resolution,p=j/ae;if(Te=p>=1?f:Math.max(8,Math.round(f*p)),Ke=p>=1?Math.max(8,Math.round(f/p)):f,te=!!z&&z.resize(Te,Ke),te){nt=0;return}let v=()=>{Tn();for(let g=0;g<2;g++){let w=et(r.LINEAR);r.texImage2D(r.TEXTURE_2D,0,J?r.RGBA8:r.RGBA16F,Te,Ke,0,r.RGBA,J?r.UNSIGNED_BYTE:r.HALF_FLOAT,null);let N=r.createFramebuffer();r.bindFramebuffer(r.FRAMEBUFFER,N),r.framebufferTexture2D(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0,r.TEXTURE_2D,w,0),C.push(w),U.push(N)}return r.checkFramebufferStatus(r.FRAMEBUFFER)===r.FRAMEBUFFER_COMPLETE};if(!v()){if(J)throw new Error("The glyph field could not allocate its fluid buffers.");J=!0,Pr(),Ha(),v()}for(let g of U)r.bindFramebuffer(r.FRAMEBUFFER,g),r.viewport(0,0,Te,Ke),r.clearColor(J?.5:0,J?.5:0,0,1),r.clear(r.COLOR_BUFFER_BIT);r.bindFramebuffer(r.FRAMEBUFFER,null),nt=0},Cr=-1,lr=!1,wn=s=>s.post.bloom>0||s.post.scanlines>0||s.post.grain>0||s.post.chroma>0||s.post.curvature>0||s.post.vignette>0||s.post.glitch>0||s.post.dust>0||s.post.tintAmount>0&&!!s.post.tint;function Pr(){_&&!y&&r.deleteProgram(_.program),ee&&!y&&r.deleteProgram(ee.program),En(),_=ir(qr(J,R)),Cr=Ut.indexOf(o.mark),lr=wn(o),ee=ir(dr(Cr,lr)),(y?!x.canCompileInParallel:!ne)&&yn(!0)}let za=()=>Sa(o,ve),Fn=()=>{oe=!0,he()},kn=()=>Li(o,ve),An=()=>{if(Le=At(o.charset).length,ve=un(o.cellSize,o.cellAspect,Re,Le),Me=Re,y){let p=kn();if(Z?.key!==p){let v=Z;Z=x.atlas(p,Rn,Fn),x.releaseAtlas(v,Fn),S=Z.texture}oe=!0;return}let{image:f}=Rn();r.bindTexture(r.TEXTURE_2D,S),r.pixelStorei(r.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),r.texImage2D(r.TEXTURE_2D,0,r.RGBA8,r.RGBA,r.UNSIGNED_BYTE,f),typeof f.getContext=="function"&&(f.width=f.height=1),oe=!0};function Rn(){return Bt.atlas(o,ve,y)}let qa=typeof document>"u"?void 0:document.fonts,Sn=()=>{if(!qa?.load)return;let s=za();qa.load(s,At(o.charset).join("")).then(()=>{if(!(qe||ke||za()!==s)){if(Gr++,!y){An(),he();return}Z&&!Z.final&&Z.key===kn()&&x.paintAtlas(Z,Rn)}},()=>{})},Va=s=>s.trim().replace(/^["']|["']$/g,"").toLowerCase(),Xi=s=>{let f=s.fontfaces??[],p=o.font.split(",").map(Va);f.some(v=>p.includes(Va(v.family)))&&Sn()},Ln=()=>{if(it=[0,1],Ur=!1,!(!B||o.levels==="none"))try{let s=document.createElement("canvas");s.width=s.height=64;let f=s.getContext("2d",{willReadFrequently:!0});B===ze&&(f.imageSmoothingQuality="medium"),f.drawImage(B,0,0,64,64),it=Fa(f.getImageData(0,0,64,64).data)}catch{it=[0,1]}},zt=null,_r=null,qt=!1,Et=-1/0,Dr=new Uint8Array(0),Vt=null,Cn=()=>{if(qt=!1,cr=!1,!B||o.scope==="all")return;let s=Ye||1,f=de||1,p=Math.max(8,Math.round(s>=f?96:96*s/f)),v=Math.max(8,Math.round(f>=s?96:96*f/s));try{if(Vt??(Vt=document.createElement("canvas").getContext("2d",{willReadFrequently:!0})),!Vt)return;let g=Vt.canvas;g.width!==p||g.height!==v?(g.width=p,g.height=v):Vt.clearRect(0,0,p,v),Vt.drawImage(B,0,0,p,v),ja(Vt.getImageData(0,0,p,v).data,p,v)}catch{return}},ja=(s,f,p)=>{if(qt=!1,cr=!1,!(!B||o.scope==="all")&&(_r=tn(s,f,p,null,_r),_r.key!=="none")){Dr.length!==f*p*4&&(Dr=new Uint8Array(f*p*4));for(let v=0;v<f*p;v++)Dr[v*4+3]=Math.round(_r.subject[v]*255);zt??(zt=et(r.LINEAR)),r.bindTexture(r.TEXTURE_2D,zt),r.pixelStorei(r.UNPACK_FLIP_Y_WEBGL,!1),r.pixelStorei(r.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),r.texImage2D(r.TEXTURE_2D,0,r.RGBA8,f,p,0,r.RGBA,r.UNSIGNED_BYTE,Dr),qt=!0}},Ct=null,Pn="",Gr=0,$a="",Ka=null,Ya=null,Qa=-1,Mt=!1,jt=null,sr={levels:!1,scope:!1},Ir=0,_n=-1/0,ht,Ur=!1,cr=!1,zi=()=>{let s=jt?.poll();s&&(sr.levels&&o.levels!=="none"&&(it=Fa(s.data)),sr.scope&&ja(s.data,s.width,s.height),(sr.levels||sr.scope)&&(oe=!0))},Za=null,Ja=0,eo=0,ur=()=>{if(!B)return;let s=performance.now(),f=B instanceof HTMLVideoElement||ge;f&&ht===void 0&&(ht=Uo(r));let p=f&&!!ht;f&&!p&&zi(),Ir++;let v=Ir-_n>=8,g=!f||lt===-1/0?"now":s-lt>1500&&v&&o.levels!=="none"?"later":null,w=!f||Et===-1/0?"now":s-Et>160&&v&&o.scope!=="all"&&o.hover!=="none"?"later":null;!p&&g==="now"&&(Ln(),lt=s),!p&&w==="now"&&(Cn(),Et=s),r.bindTexture(r.TEXTURE_2D,D),r.pixelStorei(r.UNPACK_FLIP_Y_WEBGL,!1),r.pixelStorei(r.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1);try{let N=B,H=N.videoWidth||N.naturalWidth||N.width,ie=N.videoHeight||N.naturalHeight||N.height;if(Za===D&&Ja===H&&eo===ie&&H&&ie?r.texSubImage2D(r.TEXTURE_2D,0,0,0,r.RGBA,r.UNSIGNED_BYTE,B):(r.texImage2D(r.TEXTURE_2D,0,r.RGBA8,r.RGBA,r.UNSIGNED_BYTE,B),Za=D,Ja=H,eo=ie),f?Mt=!0:(r.generateMipmap(r.TEXTURE_2D),Mt=!1),at=H*ie*4*4/3,p){let $t=!!g&&o.levels!=="none",hr=!!w&&o.scope!=="all"&&o.hover!=="none";($t||hr)&&(Mt&&(r.generateMipmap(r.TEXTURE_2D),Mt=!1),$t&&(ht.measureLevels(D,H,ie),Ur=!0),hr&&(ht.measureScope(D,H,ie),cr=!0,qt=!0),_n=Ir,oe=!0),g&&(lt=s),w&&(Et=s);return}let je=g==="later",dt=w==="later";(je||dt)&&!jt?.pending&&(jt??(jt=Do(r)),Mt&&(r.generateMipmap(r.TEXTURE_2D),Mt=!1),jt.request(D,H,ie,128)?(sr={levels:je,scope:dt},_n=Ir,je&&(lt=s),dt&&(Et=s)):(je&&(Ln(),lt=s),dt&&(Cn(),Et=s)))}catch(N){Xt(N)}},to=()=>{jt=null,Ct=null,Pn="",J=!r.getExtension("EXT_color_buffer_float")&&!r.getExtension("EXT_color_buffer_half_float"),Pr(),se=y?x.vertexArray():r.createVertexArray(),y||(S=et(r.NEAREST)),D=et(r.LINEAR_MIPMAP_LINEAR),r.bindTexture(r.TEXTURE_2D,D),r.texImage2D(r.TEXTURE_2D,0,r.RGBA8,1,1,0,r.RGBA,r.UNSIGNED_BYTE,new Uint8Array([0,0,0,255])),r.generateMipmap(r.TEXTURE_2D),j=ae=0,Me=0,Pt(),Sn(),B&&ur()};function Pt(){let s=e.clientWidth||e.clientHeight?{width:e.clientWidth,height:e.clientHeight}:e.getBoundingClientRect();Ar=!s.width||!s.height;let f=ns(o,s.width,s.height,re().scale),p=Math.max(1,Math.round(s.width*f)),v=Math.max(1,Math.round(s.height*f));if(p===j&&v===ae&&f===Re)return!1;let g=!j||Math.abs(p/v-j/ae)>.01;return Re=f,j=p,ae=v,e.width=j,e.height=ae,Me!==Re&&An(),(g||Mn()&&!C.length&&!te)&&Xa(),oe=!0,!0}let qi=()=>h||q>=2&&!(B instanceof HTMLVideoElement)?!1:B instanceof HTMLVideoElement&&!B.paused&&!B.ended?!0:yt()?!1:!B&&o.scene!=="none"||o.drift>0||o.post.grain>0||o.post.glitch>0||o.post.dust>0||R.some(f=>f.animate),Vi=(s,f)=>{let p=o.fluid;if(!p||!U.length&&!te||(te?!z?.ready():!K||!Lr(K)))return;let v=j/ae,g=me;if(me=null,te&&z){let ie=5200*p.force*(yt()?.35:1);g&&(vn=f+Math.min(9,6/Math.max(.3,p.dissipation))*1e3),z.step(g?{from:g.from,to:g.to,force:[(g.to[0]-g.from[0])*ie,(g.to[1]-g.from[1])*ie]}:null,{dt:Math.min(s,1/60),radius:p.radius*1.1,curl:p.curl,dissipation:p.dissipation,aspect:v});return}let w=0,N=0;if(g){let ie=(yt()?1:3)*p.force;w=(g.to[0]-g.from[0])*v*ie*4,N=(g.to[1]-g.from[1])*ie*4,vn=f+7/Math.min(p.dissipation,p.dissipation*1.1)*1e3}let H=K.locations;r.bindFramebuffer(r.FRAMEBUFFER,U[1-nt]),r.viewport(0,0,Te,Ke),r.useProgram(K.program),r.activeTexture(r.TEXTURE0),r.bindTexture(r.TEXTURE_2D,C[nt]),Ae(r,H.uPrevious,0),Ne(r,H.uSize,Te,Ke),X(r,H.uAspect,v),X(r,H.uDt,s),X(r,H.uDecay,p.dissipation),X(r,H.uEnergyDecay,p.dissipation*1.1),X(r,H.uRadius,p.radius),X(r,H.uSplat,g?1:0),Ne(r,H.uFrom,g?.from[0]??0,g?.from[1]??0),Ne(r,H.uTo,g?.to[0]??0,g?.to[1]??0),Ne(r,H.uForce,w,N),r.drawArrays(r.TRIANGLES,0,3),nt=1-nt},ro=null,Br=new Float32Array(18),fr=[0,0,0],no=[1,1,1],ao=[0,0,0,0],tt=wa(1,1,1,1,"cover"),oo=null,io=0,lo=0,so=0,co=0,ji=()=>{ro!==o&&(ro=o,fr=er(o.ink),no=er(o.highlight==="auto"?"#ffffff":o.highlight),ao=o.background==="transparent"?[0,0,0,0]:[...er(o.background),1],Br.fill(0),o.ramp.forEach((s,f)=>Br.set(er(s),f*3))),(oo!==o||io!==j||lo!==ae||so!==Ye||co!==de)&&(oo=o,io=j,lo=ae,so=Ye,co=de,tt=wa(j,ae,Ye||1,de||1,o.fit,o.focus))},uo=()=>{ji(),y?x.begin(j,ae):Q.begin();let s=o.fluid,f=B&&we?ve.height/ae*we*tt.scale[1]:1,p=o.sample==="point"?0:Math.max(0,Math.log2(Math.max(1,f))-.5);Mt&&B&&(p>0||o.backdrop>0)&&(r.activeTexture(r.TEXTURE0),r.bindTexture(r.TEXTURE_2D,D),r.generateMipmap(r.TEXTURE_2D),Mt=!1);let v=Hi(),g=_.locations,w=ee.locations,N=tr(o),H=!yt();r.bindFramebuffer(r.FRAMEBUFFER,v.buffer),r.viewport(0,0,v.columns,v.rows),r.useProgram(_.program),r.activeTexture(r.TEXTURE0),r.bindTexture(r.TEXTURE_2D,D),Ae(r,g.uSource,0),r.activeTexture(r.TEXTURE2),r.bindTexture(r.TEXTURE_2D,(te?z?.velocity:C[nt])??D),Ae(r,g.uFluid,2),r.activeTexture(r.TEXTURE3),r.bindTexture(r.TEXTURE_2D,vt??D),Ae(r,g.uTrailMap,3),r.activeTexture(r.TEXTURE6),r.bindTexture(r.TEXTURE_2D,(cr?ht?.scope:zt)??D),Ae(r,g.uScope,6);let ie=Ur&&B&&o.levels==="auto"?ht?.levels??null:null;r.activeTexture(r.TEXTURE11),r.bindTexture(r.TEXTURE_2D,ie??D),Ae(r,g.uLevelMap,11),X(r,g.uLevelsFromMap,ie?1:0),r.activeTexture(r.TEXTURE7),r.bindTexture(r.TEXTURE_2D,Nt??D),Ae(r,g.uTapMap,7),X(r,g.uTapOn,xt&&B&&xe?1:0),X(r,g.uScopeMode,qt&&o.scope!=="all"?o.scope==="subject"?1:2:0),X(r,g.uFluidMode,te?1:0),Ae(r,g.uHoverMode,N==="fluid"?1:N==="lantern"?2:N==="trail"&&Rr?3:N==="loupe"?4:N==="reveal"?5:0),X(r,g.uTrailAmount,o.trail.strength),Jl(r,g.uLight,Fe.at?.[0]??-1,Fe.at?.[1]??-1,pn(N)?Fe.strength:0),wr(r,g.uTrail,ar),X(r,g.uLightRadius,o.lantern.radius),X(r,g.uLightGain,o.lantern.strength),X(r,g.uClock,performance.now()/1e3),X(r,g.uFlicker,H?1:0),Ne(r,g.uFluidTexel,1/Math.max(1,Te),1/Math.max(1,Ke)),Ne(r,g.uResolution,j,ae);let[je,dt]=Na();Ne(r,g.uCell,je,dt),X(r,g.uCount,Le),X(r,g.uBlend,o.blend==="on"||Le<=9&&(o.blend==="coarse"||o.blend==="auto"&&xe)?1:0),rt(r,g.uSourceMap,tt.scale[0],tt.scale[1],tt.offset[0],tt.offset[1]),Ae(r,g.uScene,B?0:So(o.scene)),Ae(r,g.uMark,Ut.indexOf(o.mark)),X(r,g.uOrder,o.glyphOrder==="text"?1:o.glyphOrder==="scatter"&&o.mark==="glyph"?2:0);let $t=o.sample==="shape"&&!!B&&o.mark==="glyph"&&o.glyphOrder!=="text"&&o.glyphOrder!=="scatter"&&ve.height>=8;if($t){(Ka!==o||Ya!==ve||Qa!==Gr)&&(Ka=o,Ya=ve,Qa=Gr,$a=\`\${kn()}|\${Gr}\`);let _t=$a;if(Pn!==_t||!Ct){Pn=_t;let Dt=Bt.shapes(o);r.activeTexture(r.TEXTURE9),Ct??(Ct=et(r.NEAREST)),r.bindTexture(r.TEXTURE_2D,Ct),r.pixelStorei(r.UNPACK_ALIGNMENT,1),r.texImage2D(r.TEXTURE_2D,0,r.R8,16,Math.max(1,Dt.length/16),0,r.RED,r.UNSIGNED_BYTE,Dt),r.pixelStorei(r.UNPACK_ALIGNMENT,4)}}r.activeTexture(r.TEXTURE9),r.bindTexture(r.TEXTURE_2D,$t&&Ct||D),Ae(r,g.uShapes,9),X(r,g.uShapeOn,$t?1:0),X(r,g.uShapeLod,Math.max(0,Math.log2(Math.max(1,f/5))-.5)),X(r,g.uShapeTone,Vl),X(r,g.uShapeWindow,jl),X(r,g.uShapeGate,$l);let hr=o.glyphOrder==="text"&&o.textRepeat==="row"?Fi(o.charset):[];st.fill(0),st.set(hr),es(r,g.uWords,st),X(r,g.uWordCount,hr.length/2),X(r,g.uScale,o.scale);let _e=o.clear;rt(r,g.uClear,_e?_e.x:0,_e?_e.y:0,_e?_e.width:0,_e?_e.height:0),X(r,g.uClearFeather,_e?_e.feather:.1),X(r,g.uClearShape,_e&&_e.shape==="rect"?1:0),X(r,g.uClearPointer,_e?_e.pointer??0:0),r.activeTexture(r.TEXTURE8),r.bindTexture(r.TEXTURE_2D,Se??D),Ae(r,g.uClearMap,8);let yo=Pe&&!!c&&!!Se;X(r,g.uClearMapOn,yo?Math.min(1,Math.max(0,c.strength??.85)):0),X(r,g.uClearBend,yo?Math.min(1,Math.max(0,c.bend??.5))*.035:0),Ne(r,g.uClearTexel,1/Math.max(1,Ie),1/Math.max(1,Ve));let rl=performance.now();fe.fill(0);for(let _t=0;_t<le.length;_t++){let Dt=le[_t],Nr=_t*4;fe[Nr]=Dt.x,fe[Nr+1]=Dt.y,fe[Nr+2]=(rl-Dt.born)/1e3,fe[Nr+3]=Dt.strength}Aa(r,g.uPulse,fe),wr(r,g.uInk,fr),wr(r,g.uRamp,Br),X(r,g.uRampCount,o.color==="source"?0:o.ramp.length),wr(r,g.uHighlight,no),X(r,g.uHighlightAuto,o.highlight==="auto"?1:0),Aa(r,g.uBackground,ao),X(r,g.uBrightness,o.brightness),X(r,g.uContrast,o.contrast),X(r,g.uGamma,o.gamma),X(r,g.uInvert,o.invert?1:0),X(r,g.uVignette,o.vignette),X(r,g.uSourceColor,o.color==="source"?1:0),X(r,g.uRefraction,s?s.refraction*(H?1:.25):0),X(r,g.uGlow,s?s.glow:0),X(r,g.uTime,bt),X(r,g.uDrift,H?o.drift:0),X(r,g.uFluidOn,s&&N==="fluid"&&(C.length||te)?1:0),X(r,g.uLod,p),X(r,g.uSaturation,o.saturation),X(r,g.uShade,o.shade),X(r,g.uBackdrop,B?o.backdrop:0),Ne(r,g.uLevels,B&&o.levels==="auto"?it[0]:0,B&&o.levels==="auto"?it[1]:1),R.length&&Ki(_.locations),r.bindVertexArray(se),r.drawArrays(r.TRIANGLES,0,3),v.glow&&(r.activeTexture(r.TEXTURE10),r.bindTexture(r.TEXTURE_2D,v.glow),r.generateMipmap(r.TEXTURE_2D)),r.bindFramebuffer(r.FRAMEBUFFER,null),r.viewport(0,0,j,ae),r.useProgram(ee.program),r.activeTexture(r.TEXTURE1),r.bindTexture(r.TEXTURE_2D,S),Ae(r,w.uAtlas,1),r.activeTexture(r.TEXTURE4),r.bindTexture(r.TEXTURE_2D,v.ink),Ae(r,w.uCells,4),r.activeTexture(r.TEXTURE5),r.bindTexture(r.TEXTURE_2D,v.under),Ae(r,w.uUnder,5),Ne(r,w.uResolution,j,ae),Ne(r,w.uCell,ve.width,ve.height),Ne(r,w.uPitch,je,dt),X(r,w.uColumns,ve.columns),X(r,w.uDotScale,o.dotScale),Ne(r,w.uDir,Math.cos(o.markAngle*Math.PI/180),Math.sin(o.markAngle*Math.PI/180)),Ae(r,w.uMark,Ut.indexOf(o.mark)),rt(r,w.uLine,o.linePitch,o.lineWeight,o.sparkle,0),rt(r,w.uInlay,o.accents,o.shuffle,Math.floor(bt*7),cn(o.charset).length),X(r,w.uSourceColor,o.color==="source"?1:0),wr(r,w.uRamp,Br),X(r,w.uRampCount,o.color==="source"?0:o.ramp.length),rt(r,w.uFade,fr[0],fr[1],fr[2],o.mark==="inlay"||o.glyphOrder!=="tone"&&o.mark==="glyph"?1:0);let Be=o.post;r.activeTexture(r.TEXTURE10),r.bindTexture(r.TEXTURE_2D,v.glow??D),Ae(r,w.uGlow,10),rt(r,w.uPost,v.glow?Be.bloom:0,Be.bloomRadius,Be.scanlines,Be.grain),rt(r,w.uPost2,Be.chroma,Be.curvature,bt,2);let Wr=Be.tint?er(Be.tint):null;rt(r,w.uPost3,Be.vignette,Be.glitch,Be.dust,Wr?Be.tintAmount:0),rt(r,w.uTint,Wr?.[0]??0,Wr?.[1]??0,Wr?.[2]??0,["color","multiply","screen","overlay"].indexOf(Be.tintBlend)),r.drawArrays(r.TRIANGLES,0,3),y&&x.present(F,j,ae)},Dn=typeof document<"u"&&document.hidden,fo=()=>!qe&&!ke&&!Lt&&!Ar&&(P&&!Mr(e)||ft)&&!Dn;function Gn(s){ce.forEach(p=>p()),R=s.slice(0,4);let f=()=>{oe=!0,he()};ce=R.map(p=>p.subscribe(f)),R.length||($.target=null,$.presence=0)}function $i(s){let f=$.target&&!h?1:0,p=!1;if($.target){$.presence===0&&($.at=[...$.target]);let v=1-Math.exp(-s/.035),g=$.target[0]-$.at[0],w=$.target[1]-$.at[1];Math.abs(g)+Math.abs(w)>1e-4&&($.at=[$.at[0]+g*v,$.at[1]+w*v],p=!0)}if($.presence!==f){let v=s/.15;$.presence=f>$.presence?Math.min(f,$.presence+v):Math.max(f,$.presence-v),p=!0}return p}function Ki(s){Aa(r,s.uFx,Ao(R,$.data)),rt(r,s.uFxPointer,$.at[0],$.at[1],$.presence,yt()?0:1),X(r,s.uFxTime,bt)}Gn(R);let ho=()=>{oe=!0,he()},Or=s=>{if(Ze=!1,!fo()){P&&!ft&&!qe&&Mr(e)&&ba(e,ho);return}let f=performance.now(),p=(s-nr)/1e3,v=Math.min(1/30,Math.max(1/480,p));nr=s,I=I*.9+Math.min(p,.25)*.1,W=I>1/24?W+1:0;try{re().overloaded&&q<2&&W>10&&(q=2),W>45&&q<2&&re().atMinimum&&(W=0,q++,q===1&&Re>1?(o={...o,maxPixelRatio:1},Pt()):q=2);let g=yn(),w=qi();w&&(bt+=v*o.speed),ge&&B&&!(B instanceof HTMLVideoElement)&&!h&&(ur(),oe=!0),B instanceof HTMLVideoElement&&B.readyState>=2&&ot&&("requestVideoFrameCallback"in B?ot=!1:ot=!0,ur(),pt++,oe=!0);let N=tr(o),H=N==="fluid"&&(me!==null||s<vn);if(H?Vi(v,s):me=null,pn(N)&&(H=Wi(v,s)||H),N==="trail"){let ie=!!Ue?.active;H=Bi(v)||H,ie&&!Ue?.active&&(oe=!0)}if((be?.live||xt)&&(H=Oi(v)||H,xt||(oe=!0)),R.length&&$i(v)&&(H=!0),le.length){for(let ie=le.length-1;ie>=0;ie--)s-le[ie].born>=2400&&le.splice(ie,1);H=!0,le.length||(oe=!0)}c&&Ui(),g&&(H||oe||w&&s-kr>=Wt*ei())&&(uo(),kr=s,oe=!1,ft&&(!Qe||B)&&(ft=!1,xn())),(w||H||me||!g||ge&&B&&!h)&&(Ze=!0,ha(Or)),Q&&!ke&&Q.end(s,performance.now()-f)}catch(g){Lt=!0,Xt(g)}};function he(){Ze||!fo()||(nr=performance.now(),Ze=!0,ha(Or))}let In=(s,f)=>{let p=e.getBoundingClientRect();if(!p.width||!p.height)return null;let v=(s-p.left)/p.width,g=(f-p.top)/p.height;return v<-.05||v>1.05||g<-.05||g>1.05?null:[v,1-g]},Un=s=>{R.length&&!h&&($.target=s?[s[0],1-s[1]]:null,he());let f=tr(o);if(f==="none"||h){ue=null,Fe.target=null;return}if(pn(f)){Fe.target=s?[s[0],1-s[1]]:null,ue=null,he();return}if(f==="trail"){let p=Da();if(!p)return;s?p.move(s[0],1-s[1],o.trail.radius,performance.now()):p.leave(),ue=null,he();return}if(!s){ue=null;return}ue&&(me=me?{from:me.from,to:s}:{from:ue,to:s}),ue=s,he()},Yi=s=>{s.type==="pointerdown"&&Zi(s);let f=In(s.clientX,s.clientY);mo===window&&(po.inside=!!f),Un(f)},Qi=()=>{ue=null,Ue?.leave(),$.target&&($.target=null,he()),Fe.target&&(Fe.target=null,he())},mo=t.interactionTarget??window,po={target:mo,move:Yi,leave:Qi,near:()=>P},Tt=[ni(po)];function Zi(s){if(o.tap==="none"||!B||!xe||h||qe||yt()||s.button!==0||typeof Element<"u"&&s.target instanceof Element&&s.target.closest("button, a, input, select, summary, textarea, label"))return;let f=In(s.clientX,s.clientY);!f||f[0]<0||f[0]>1||f[1]<0||f[1]>1||(o.tap==="surface"?Ua(f[0],1-f[1],1):(le=[...le,{x:f[0],y:1-f[1],born:performance.now(),strength:1}].slice(-4),he()))}let Bn=()=>{let s=Pt();Ce(),c&&(ut=!0,oe=!0),(s||oe)&&he()},On=l?Zr(l.element,Bn):()=>{};Tt.push(Zr(e,Bn),()=>On()),Tt.push(hi(e,"25% 0px",s=>{P=s.isIntersecting,P&&(oe=!0,he())})),Tt.push(ai(()=>{Dn=document.hidden,Dn||(oe=!0,he())})),Tt.push(oi(()=>{Oa=!!Ba?.matches,oe=!0,he()})),Tt.push(ii(Xi)),Tt.push(li(()=>{P&&(oe=!0,he())})),mn(),Tt.push(()=>{c=null,mn()});let Wn=s=>{s?.preventDefault(),ke=!0,y||E(),Ze&&da(Or),Ze=!1},Nn=()=>{ke=!1,y?r=x.gl:E(),Q?.reset(),De.length=0,pe=null,Z=null,_=ee=K=null,V=null,C=[],U=[],z=null,te=!1,vt=null,Ue=null,Rr=!1,zt=null,qt=!1,Nt=null,be=null,xt=!1,Io(r),ht=void 0,Ur=cr=!1,Se=null,Pe=!1,Ie=Ve=0,ut=!0;try{to(),oe=!0,he()}catch(s){Xt(s)}},go={lost:()=>Wn(),restored:Nn,rescale:()=>{Pt()&&he()},size:()=>[j,ae],bytes:()=>{let s=J?4:8;return j*ae*4+at+(V?V.columns*V.rows*(s*2+(V.glow?16/3:0)):0)+Te*Ke*s*(te?6:C.length)+(Ue?Ue.width*Ue.height*4:0)}};y?x.join(go):(e.addEventListener("webglcontextlost",Wn),e.addEventListener("webglcontextrestored",Nn));let Hn=()=>{Xe&&(Xe.pause(),Xe.removeAttribute("src"),Xe.load(),Xe=null),gt&&B instanceof HTMLVideoElement&&"cancelVideoFrameCallback"in B&&B.cancelVideoFrameCallback(gt),gt=0},Xn=()=>{ze?.close(),ze=null},Ji=s=>{let f=s;if(!f.requestVideoFrameCallback)return;let p=()=>{qe||B!==s||(ot=!0,he(),gt=f.requestVideoFrameCallback(p))};gt=f.requestVideoFrameCallback(p)},zn=async(s,f=!1)=>{let p=await createImageBitmap(s,{premultiplyAlpha:"none"}),v=[p.width,p.height];if(f)return{element:p,owned:!0,natural:v};let g=Mi(p.width,p.height,j,ae,ve.height,o.fit);if(g===1)return{element:p,owned:!0,natural:v};try{return{element:await createImageBitmap(p,{resizeWidth:Math.max(1,Math.round(p.width*g)),resizeHeight:Math.max(1,Math.round(p.height*g)),resizeQuality:"medium",premultiplyAlpha:"none"}),owned:!0,natural:v}}finally{p.close()}},qn=s=>new Promise((f,p)=>{let v=new Image;v.crossOrigin="anonymous",v.decoding="async",v.onload=()=>f({element:v,owned:!1}),v.onerror=()=>p(new Error("The glyph field could not load this image.")),v.src=s}),el=async s=>{if(typeof s!="string"){if(s instanceof HTMLImageElement){s.complete||await s.decode();let v=s.currentSrc||s.src,g=(()=>{try{return typeof location<"u"&&new URL(v,location.href).origin===location.origin}catch{return!1}})();if(v&&g&&!Ri&&typeof fetch=="function"&&typeof createImageBitmap=="function"&&!/\\.svgz?(\\?|#|$)/i.test(v)){let w=null;try{let N=await fetch(v);N.ok&&(w=await N.blob())}catch{Ri=!0}if(w?.size&&!/svg/i.test(w.type))try{return await zn(w,!0)}catch{}}if(await s.decode().catch(()=>{}),typeof createImageBitmap=="function"&&s.naturalWidth)try{return await zn(s,!0)}catch{}return{element:s,owned:!1}}return s instanceof HTMLVideoElement&&s.readyState<2?new Promise((v,g)=>{s.addEventListener("loadeddata",()=>v({element:s,owned:!1}),{once:!0}),s.addEventListener("error",()=>g(new Error("The glyph field could not load this video.")),{once:!0})}):{element:s,owned:!1}}if(Kl.test(s))return new Promise((v,g)=>{let w=document.createElement("video");w.crossOrigin="anonymous",w.muted=!0,w.loop=!0,w.playsInline=!0,w.preload="auto",w.addEventListener("loadeddata",()=>{w.play().catch(()=>{}),v({element:w,owned:!0})},{once:!0}),w.addEventListener("error",()=>g(new Error("The glyph field could not load this video.")),{once:!0}),w.src=s});if(typeof createImageBitmap!="function"||typeof fetch!="function")return qn(s);let f;try{f=await(await fetch(s).then(v=>{if(!v.ok)throw new Error("The glyph field could not load this image.");return v})).blob()}catch(v){if(v instanceof Error&&v.message.startsWith("The glyph field"))throw v;return qn(s)}if(!/svg/i.test(f.type))try{return await zn(f)}catch{}let p=URL.createObjectURL(f);try{return await qn(p)}finally{URL.revokeObjectURL(p)}},bo=(s,f,p)=>{let{element:v,owned:g}=s;if(qe||p!==Qe){g&&v instanceof HTMLVideoElement?(v.pause(),v.removeAttribute("src"),v.load()):g&&v.close();return}v!==B&&(Hn(),Xn()),Xe=g&&v instanceof HTMLVideoElement?v:null,g&&!(v instanceof HTMLVideoElement)&&(ze=v);let w=v!==B;B=v,xe=typeof f=="string"||f instanceof HTMLImageElement||f instanceof HTMLVideoElement,we=v instanceof HTMLVideoElement?v.videoHeight:v instanceof HTMLImageElement?v.naturalHeight:v.height,Ye=s.natural?.[0]??(v instanceof HTMLVideoElement?v.videoWidth:v instanceof HTMLImageElement?v.naturalWidth:v.width),de=s.natural?.[1]??we,ot=!0,w&&(lt=Et=-1/0),v instanceof HTMLVideoElement&&w&&Ji(v),ke||ur(),oe=!0,he()},vo=(s,f)=>{ft&&s===Qe&&(ft=!1,xn()),Xt(f)},tl=s=>typeof s!="string"&&!(typeof HTMLImageElement<"u"&&s instanceof HTMLImageElement)&&!(s instanceof HTMLVideoElement&&s.readyState<2),Vn=s=>{let f=++Qe;if(!s)return Hn(),Xn(),B=null,Ye=de=we=at=0,xe=!1,oe=!0,he(),Promise.resolve();if(tl(s)){try{bo({element:s,owned:!1},s,f)}catch(p){vo(f,p)}return Promise.resolve()}return el(s).then(p=>bo(p,s,f),p=>vo(f,p))};to(),Ce();let xo=t.source??null;return xo?(Qe=1,Vn(xo)):he(),{canvas:e,ready:Ni,get settings(){return o},update(s){let f=o,{element:p,rest:v}=a(s);if("clear"in s&&l?.element!==p?.element?(On(),l=p,On=p?Zr(p.element,Bn):()=>{}):"clear"in s&&(l=p),"clear"in s){let N=i(s.clear)?s.clear:null;N!==c&&(c=N,ut=!0,oe=!0,mn(),he())}o=Ta(p?{...v,clear:o.clear}:v,o),Ce(),s.label&&e.setAttribute("aria-label",s.label),o.maxPixelRatio!==f.maxPixelRatio&&Pt(),(o.charset!==f.charset||o.cellSize!==f.cellSize||o.cellAspect!==f.cellAspect||o.font!==f.font||o.fontWeight!==f.fontWeight||o.glyphScale!==f.glyphScale)&&(An(),Sn()),o.levels!==f.levels&&Ln(),o.scope!==f.scope&&!ke&&(Cn(),Et=performance.now()),((!!f.fluid&&tr(f)==="fluid")!==Mn()||o.fluid&&f.fluid&&o.fluid.resolution!==f.fluid.resolution)&&Xa(),"source"in s&&Vn(s.source??null),"live"in s&&(ge=!!s.live),"effects"in s&&!os(s.effects??[],R)?(Gn(s.effects??[]),ke||Pr()):(o.mark!==f.mark||wn(o)!==lr)&&!ke&&(ee&&!y&&r.deleteProgram(ee.program),Cr=Ut.indexOf(o.mark),lr=wn(o),ee=ir(dr(Cr,lr))),oe=!0,he()},setSource:Vn,pointer(s,f=0){if(s===null){Un(null);return}let p=e.getBoundingClientRect();Un(In(p.left+s,p.top+f))},redraw(){if(!(qe||ke||Lt||!j)){if(!ft&&Mr(e)){oe=!0,ba(e,ho);return}try{yn(!(ft&&(y?x.canCompileInParallel:ne)))&&(ge&&B&&!(B instanceof HTMLVideoElement)&&ur(),uo(),ft||(oe=!1))}catch(s){Lt=!0,Xt(s)}}},pulse(s={}){if(qe||yt())return;let f=e.getBoundingClientRect();if(!f.width||!f.height)return;let p=s.x??f.width/2,v=s.y??f.height/2;if(s.element){let w=s.element.getBoundingClientRect();p=w.left+w.width/2-f.left,v=w.top+w.height/2-f.top}let g=Math.max(0,Math.min(2,s.strength??1));if(o.tap==="surface"&&B&&xe){Ua(p/f.width,v/f.height,g);return}le=[...le,{x:p/f.width,y:v/f.height,born:performance.now(),strength:g}].slice(-4),he()},play(){h=!1,B instanceof HTMLVideoElement&&B.play().catch(()=>{}),oe=!0,he()},pause(){h=!0,B instanceof HTMLVideoElement&&B.pause()},resize(){Pt()&&he()},destroy(){if(!qe){if(qe=!0,y||Ra--,Ze&&da(Or),Ze=!1,Tt.forEach(s=>s()),ce.forEach(s=>s()),y?x.leave(go):(e.removeEventListener("webglcontextlost",Wn),e.removeEventListener("webglcontextrestored",Nn)),Hn(),Xn(),B=null,!ke)if(Tn(),En(),r.deleteTexture(D),vt&&r.deleteTexture(vt),zt&&r.deleteTexture(zt),jt?.dispose(),ht?.dispose(),Ct&&r.deleteTexture(Ct),Se&&r.deleteTexture(Se),y)x.releaseAtlas(Z,Fn),z?.release();else{r.deleteTexture(S);for(let s of[_,ee,K])s&&r.deleteProgram(s.program);z?.dispose(),De.forEach(s=>r.deleteShader(s)),se&&r.deleteVertexArray(se),Y&&r.getExtension("WEBGL_lose_context")?.loseContext()}Z=null}}}}var St=(e,t=[])=>self.postMessage(e,t),He=null,Ot=null,Di=null,rr=!1,hn=new Map,Ii=new Map,dn=new Set,is=e=>\`\${e.charset}\\0\${e.fontWeight} \${e.font}\\0\${e.glyphScale}\`,ls=Bt.atlas,ss=Bt.shapes;Bt.atlas=(e,t,n)=>{let a=Ci(e,t),i=hn.get(a);return i?{image:i,final:!0}:(dn.has(a)||(dn.add(a),St({type:"atlas",key:a,settings:e,layout:t})),{...ls(e,t,n),final:!1})};Bt.shapes=e=>{let t=is(e),n=Ii.get(t);return n||(dn.has(\`shapes:\${t}\`)||(dn.add(\`shapes:\${t}\`),St({type:"shapes",key:t,settings:e})),ss(e))};var Gi=()=>{let e=He?.settings.font.split(",")[0]?.trim().replace(/^["']|["']$/g,"");e&&Kn.announce(e)},cs=e=>{let t="displayWidth"in e?e.displayWidth:e.width,n="displayHeight"in e?e.displayHeight:e.height;Ot??(Ot=new OffscreenCanvas(t,n)),(Ot.width!==t||Ot.height!==n)&&(Ot.width=t,Ot.height=n),Di??(Di=Ot.getContext("2d")),Di?.drawImage(e,0,0),e.close()};self.onmessage=({data:e})=>{try{switch(e.type){case"init":{self.devicePixelRatio=e.ratio,ea(...e.box),Qn(e.hidden),Zn(e.reducedMotion,e.darkScheme),ta(e.visible),rr=e.streaming;let t=Fo(e.canvas);He=_i(t,{...e.options,context:"own",live:rr,source:e.url??null,onError:n=>St({type:"error",message:n.message})}),He.ready.then(()=>St({type:"ready"}),n=>St({type:"error",message:String(n?.message??n)}));break}case"box":ea(...e.box);break;case"visible":ta(e.value);break;case"hidden":Qn(e.value);break;case"media":Zn(e.reducedMotion,e.darkScheme);break;case"ratio":self.devicePixelRatio=e.value,He?.resize();break;case"pointer":wo(e.event,{clientX:e.clientX,clientY:e.clientY,pointerType:e.pointerType,buttons:e.buttons});break;case"frame":{if(cs(e.frame),Ca||(Ca=!0,requestAnimationFrame(()=>requestAnimationFrame(()=>{Ca=!1,St({type:"took"})}))),!He)break;e.streaming!==rr&&(rr=e.streaming,He.update({live:rr})),(!rr||!La)&&(He.setSource(Ot),La=!0);break}case"url":La=!1,He?.setSource(e.url);break;case"update":He?.update(e.options);break;case"call":{He?.[e.method]?.apply(He,e.args);break}case"atlas":hn.set(e.key,e.image),Gi();break;case"shapes":Ii.set(e.key,e.data),Gi();break;case"destroy":He?.destroy(),He=null;for(let t of hn.values())t.close();hn.clear(),self.close();break}}catch(t){St({type:"error",message:String(t?.message??t)})}};var La=!1,Ca=!1;St({type:"loaded"});})();
`});function Ma(e){let n=String(e.name??"").trim();if(!/^[\w-]+$/.test(n))throw new Error(`A field effect needs a name of letters, digits and dashes (got "${e.name}").`);let t={...e.params??{}},a=Object.keys(t);if(a.length>8)throw new Error(`Field effect "${n}" has ${a.length} params; the limit is 8.`);for(let i of a){if(!Us.test(i)||Bs.has(i))throw new Error(`Field effect "${n}": "${i}" cannot be a param name; use a plain identifier.`);if(typeof t[i]!="number"||!Number.isFinite(t[i]))throw new Error(`Field effect "${n}": param "${i}" must be a finite number.`)}let o=e.displace?.trim()??"",l=e.shade?.trim()??"";if(!o&&!l)throw new Error(`Field effect "${n}" needs a displace or a shade snippet.`);for(let i of[o,l]){let u=0;for(let f of i)if(f==="{")u++;else if(f==="}"&&--u<0)break;if(u!==0)throw new Error(`Field effect "${n}" has unbalanced braces.`);if(/#\s*version|\bvoid\s+main\b/.test(i))throw new Error(`Field effect "${n}": a snippet is statements, not a whole shader.`)}let c=new Set;return{name:n,params:new Proxy(t,{set(i,u,f){if(typeof u!="string"||!a.includes(u))return Reflect.set(i,u,f);let h=Number(f);return!Number.isFinite(h)||(i[u]!==h&&(i[u]=h,c.forEach(x=>x())),!0)},deleteProperty:()=>!1}),displace:o,shade:l,animate:!!e.animate,subscribe:i=>(c.add(i),()=>{c.delete(i)})}}function Ns(e){if(!e.length)return null;let n=e.map((o,l)=>{let c=Eo(o);return`struct Fx${l}Params{${c.length?c.map(i=>`float ${i};`).join(""):"float unused;"}};`}).join(`
`),t={displace:["vec2 at=sampleAt;","sampleAt=at;"],shade:["vec3 color=rgb;vec3 ink=fxInk;float inkAmount=fxInkAmount;float glyph=fxGlyph;","fxInk=ink;fxInkAmount=inkAmount;fxGlyph=glyph;"]},a=o=>e.map((l,c)=>l[o]?`{// effect "${l.name}"
${((i,u)=>{let f=Eo(i),h=f.length?f.map((x,b)=>`uFx[${2*u+(b>>2)}].${"xyzw"[3&b]}`).join(","):"0.";return`Fx${u}Params params=Fx${u}Params(${h});`})(l,c)}${t[o][0]}
${l[o]}
${t[o][1]}}`:"").filter(Boolean).join(`
`);return{declarations:`uniform vec4 uFx[8];
uniform vec4 uFxPointer;
uniform float uFxTime;
${n}`,displace:a("displace"),shade:a("shade")}}function To(e,n=!1){let t=`${e}${n?"p":""}`,a=ji.get(t);return a||(a=Gs.replace("uniform int uMark;",`const int uMark=${e};`),n||(a=a.replace("uniform vec4 uPost, uPost2;","const vec4 uPost=vec4(0.), uPost2=vec4(0.,0.,0.,2.);").replace("uniform vec4 uPost3, uTint;","const vec4 uPost3=vec4(0.), uTint=vec4(0.);")),ji.set(t,a)),a}function fo(e,n,t){let a=0;for(;Math.max(e>>a,n>>a)>t&&e>>a+1>=1&&n>>a+1>=1;)a++;return{level:a,width:Math.max(1,e>>a),height:Math.max(1,n>>a)}}function Qs(e){Rn=0,Qn&&e>Qn&&(yl[Cr%va]=e-Qn,Cr++,nr<va&&nr++),Qn=e,ko=performance.now();let n=er;er=$i,$i=n;for(let a of n)try{a(e)}catch(o){typeof console<"u"&&console.error(o)}n.clear(),gn?.endFrame(e);let t=performance.now()-ko;if(aa=.9*aa+.1*t,e-Ki>500){Ki=e;let a=bl(),o=!!gn?.overloaded;(aa>.5*a||o)&&Lr<3?Lr++:aa<.2*a&&!o&&Lr>1&&Lr--}er.size||(Qn=0)}function Bn(e){er.add(e),Rn&&Yi!==requestAnimationFrame&&(Rn=0),Rn||(Yi=requestAnimationFrame,Rn=requestAnimationFrame(Qs))}function Nn(e){er.delete(e),!er.size&&Rn&&(cancelAnimationFrame(Rn),Rn=0,Qn=0)}function bl(){if(nr<20)return 1e3/60;if(Cr-Ji<15)return Qi;Ji=Cr;let e=Ml().sort((n,t)=>n-t);return Qi=Math.min(1e3/60,Math.max(1e3/360,e[Math.floor(.2*e.length)]))}function rl(){let e=_r.size+Fo.size+So.size+Lo.size+Po.size>0;if(typeof document>"u"||(Zi!==document&&(po=!1,Zi=document,oa=ia=null,wr=null),e===po))return;po=e;let n=e?"addEventListener":"removeEventListener";if(typeof window<"u"&&(window[n]?.("pointermove",el,{capture:!0,passive:!0}),window[n]?.("pointerdown",el,{capture:!0,passive:!0})),document[n]?.("pointerleave",Js),document[n]?.("visibilitychange",Zs),(typeof document>"u"?void 0:document.fonts)?.[n]?.("loadingdone",tc),oa??(oa=typeof matchMedia=="function"?matchMedia("(prefers-reduced-motion: reduce)"):null),ia??(ia=typeof matchMedia=="function"?matchMedia("(prefers-color-scheme: dark)"):null),oa?.[n]?.("change",ec),ia?.[n]?.("change",tl),e){wr??(wr=typeof MutationObserver=="function"?new MutationObserver(tl):null);for(let t of[document.documentElement,document.body])t&&wr?.observe(t,{attributes:!0,attributeFilter:["class","data-theme","data-mode","style"]})}else wr?.disconnect()}function Co(e){let n=e.target;if(typeof window>"u"||n===window||typeof document>"u")return rr(_r,e);let t=n,a=t.getRootNode?.();if(t.ownerDocument===document&&(!a||a===document))return rr(_r,e);let o=e.move,l=()=>e.leave();return t.addEventListener("pointermove",o,{passive:!0}),t.addEventListener("pointerdown",o,{passive:!0}),t.addEventListener("pointerleave",l),()=>{t.removeEventListener("pointermove",o),t.removeEventListener("pointerdown",o),t.removeEventListener("pointerleave",l)}}function Do(e){if(typeof document>"u")return()=>{};let n=document,t=ma.get(n);return t||(ma.set(n,t=new Set),n.addEventListener?.("close",nl,!0)),t.add(e),()=>{t.delete(e)&&!t.size&&(ma.delete(n),n.removeEventListener?.("close",nl,!0))}}function tr(e){let n=(function(){if(typeof document>"u")return null;let h=typeof performance<"u"?Math.floor(performance.now()/8):0;if(h!==Ro){Ro=h;try{let x=document.querySelectorAll("dialog:modal");go=x.length?x[x.length-1]:null}catch{go=null}}return go})();if(!n)return!1;for(let h=e;h;){if(n.contains(h))return!1;let x=h.getRootNode?.();h=x&&x!==h&&"host"in x?x.host:null}let t=n.getBoundingClientRect(),a=e.getBoundingClientRect(),o=typeof innerWidth=="number"?innerWidth:a.right,l=typeof innerHeight=="number"?innerHeight:a.bottom,c=Math.max(a.left,0),i=Math.max(a.top,0),u=Math.min(a.right,o),f=Math.min(a.bottom,l);return u<=c||f<=i||t.left<=c+1&&t.top<=i+1&&t.right>=u-1&&t.bottom>=f-1}function wl(){for(let[e,n]of[...Jn])if(e.isConnected!==!1){if(!tr(e)){Jn.delete(e);for(let t of n)t()}}else Jn.delete(e);!Jn.size&&Pr&&(clearInterval(Pr),Pr=0)}function xa(e,n){let t=Jn.get(e);t||Jn.set(e,t=new Set),t.add(n),Pr||typeof setInterval!="function"||(Pr=setInterval(wl,250))}function pa(e,n){return typeof ResizeObserver!="function"?()=>{}:(Yn??(Yn=new ResizeObserver(El(Er))),Tl(Er,e,n)?Yn.observe(e):queueMicrotask(()=>{Er.get(e)?.has(n)&&n({target:e})}),()=>{kl(Er,e,n)&&Yn?.unobserve(e),Er.size||(Yn?.disconnect(),Yn=null)})}function Rl(e,n,t){if(typeof IntersectionObserver!="function")return()=>{};let a=vo.get(n);if(!a){let c=new Map;a={observer:new IntersectionObserver(El(c),{rootMargin:n}),watch:c},vo.set(n,a)}let{observer:o,watch:l}=a;return Tl(l,e,t)||o.unobserve(e),o.observe(e),()=>{kl(l,e,t)&&o.unobserve(e),l.size||(o.disconnect(),vo.delete(n))}}function Al(e){let n=al.get(e);if(n)return n;let t={activeTexture:e.activeTexture.bind(e),bindTexture:e.bindTexture.bind(e),deleteTexture:e.deleteTexture.bind(e),useProgram:e.useProgram.bind(e),deleteProgram:e.deleteProgram.bind(e),bindFramebuffer:e.bindFramebuffer.bind(e),deleteFramebuffer:e.deleteFramebuffer.bind(e),viewport:e.viewport.bind(e),pixelStorei:e.pixelStorei.bind(e)},a=e.TEXTURE0,o=e.TEXTURE_2D,l=e.FRAMEBUFFER,c=[],i,u,f=-1,h="",x=new Map,b=()=>{c.length=0,f=-1,i=void 0,u=void 0,h="",x.clear()},v=e;return v.activeTexture=d=>{let m=d-a;m!==f&&(f=m,t.activeTexture(d))},v.bindTexture=(d,m)=>{if(d===o&&f>=0){if(c[f]===m)return;c[f]=m}else d===o&&(c.length=0);t.bindTexture(d,m)},v.deleteTexture=d=>{for(let m=0;m<c.length;m++)c[m]===d&&(c[m]=void 0);t.deleteTexture(d)},v.useProgram=d=>{d!==i&&(i=d,t.useProgram(d))},v.deleteProgram=d=>{d===i&&(i=void 0),t.deleteProgram(d)},v.bindFramebuffer=(d,m)=>{if(d===l){if(m===u)return;u=m}else u=void 0;t.bindFramebuffer(d,m)},v.deleteFramebuffer=d=>{d===u&&(u=void 0),t.deleteFramebuffer(d)},v.pixelStorei=(d,m)=>{x.get(d)!==m&&(x.set(d,m),t.pixelStorei(d,m))},v.viewport=(d,m,P,r)=>{let G=`${d},${m},${P},${r}`;G!==h&&(h=G,t.viewport(d,m,P,r))},al.set(e,b),b}function Io(){if(gn||ol)return gn;try{gn=new rc}catch{ol=!0}return gn}function Et(e,n,t,a,o){if(!(o<1))for(let l=0;l<2;l++){for(let c=0;c<a;c++){let i=0,u=c*t;for(let f=-o;f<=o;f++)i+=e[u+Math.max(0,Math.min(t-1,f))];for(let f=0;f<t;f++)n[u+f]=i/(2*o+1),i+=e[u+Math.min(t-1,f+o+1)]-e[u+Math.max(0,f-o)]}for(let c=0;c<t;c++){let i=0;for(let u=-o;u<=o;u++)i+=n[Math.max(0,Math.min(a-1,u))*t+c];for(let u=0;u<a;u++)e[u*t+c]=i/(2*o+1),i+=n[Math.min(a-1,u+o+1)*t+c]-n[Math.max(0,u-o)*t+c]}}}function _l(e,n,t,a,o){let l=n*t,c=o&&o.width===n&&o.height===t?o:{width:n,height:t,subject:new Float32Array(l),depth:new Float32Array(l),key:"none"},{subject:i,depth:u}=c,f=0;for(let d=0;d<l;d++)e[4*d+3]<250&&f++;let h=d=>(.2126*e[4*d]+.7152*e[4*d+1]+.0722*e[4*d+2])/255,x="none",b=0;if(f>.01*l)x="alpha";else if(a)x="mask";else{let d=0,m=0,P=0,r=Math.max(1,Math.round(.03*Math.min(n,t)));for(let G=0;G<t;G++)for(let ee=0;ee<n;ee++){if(ee>=r&&G>=r&&ee<n-r&&G<t-r)continue;let w=h(G*n+ee);d+=w,m+=w*w,P++}b=d/Math.max(1,P),Math.sqrt(Math.max(0,m/Math.max(1,P)-b*b))<.07&&(x="ground")}for(let d=0;d<l;d++){let m=e[4*d+3]/255,P=h(d),r=1;if(x==="alpha")r=m;else if(x==="ground"){let G=Math.max(0,Math.min(1,(Math.abs(P-b)-.035)/.12));r=G*G*(3-2*G)}i[d]=r*(a?Math.max(0,Math.min(1,a[d])):1),u[d]=P*m}c.key=x,xo.length<l&&(xo=new Float32Array(l));let v=xo;return Et(i,v,n,t,Math.max(1,Math.round(.02*Math.min(n,t)))),Et(u,v,n,t,Math.max(1,Math.round(.035*Math.min(n,t)))),c}function nn(e,n,t=256){let a=0;for(let i=0;i<e.length;i++)e[i]>a&&(a=e[i]);if(a<=0)return 0;let o=new Uint32Array(t);for(let i=0;i<e.length;i++)o[Math.min(t-1,Math.floor(Math.max(0,e[i])/a*t))]++;let l=0,c=e.length*n;for(let i=0;i<t;i++)if(l+=o[i],l>=c)return(i+1)/t*a;return a}function Un(e,n,t,a,o){let l=2*o+1;for(let c=0;c<a;c++){let i=c*t,u=0;for(let f=-o;f<=o;f++)u+=e[i+Math.max(0,Math.min(t-1,f))];for(let f=0;f<t;f++)n[i+f]=u/l,u+=e[i+Math.min(t-1,f+o+1)]-e[i+Math.max(0,f-o)]}for(let c=0;c<t;c++){let i=0;for(let u=-o;u<=o;u++)i+=n[Math.max(0,Math.min(a-1,u))*t+c];for(let u=0;u<a;u++)e[u*t+c]=i/l,i+=n[Math.min(a-1,u+o+1)*t+c]-n[Math.max(0,u-o)*t+c]}}function yo(e,n,t,a,o,l,c){let i=t*a,u=c.take(),f=c.take(n),h=c.take(e),x=c.take(),b=c.take();for(let v=0;v<i;v++)x[v]=n[v]*n[v],b[v]=n[v]*e[v];Un(f,u,t,a,o),Un(h,u,t,a,o),Un(x,u,t,a,o),Un(b,u,t,a,o);for(let v=0;v<i;v++){let d=(b[v]-f[v]*h[v])/(x[v]-f[v]*f[v]+l);x[v]=d,b[v]=h[v]-d*f[v]}Un(x,u,t,a,o),Un(b,u,t,a,o);for(let v=0;v<i;v++)e[v]=x[v]*n[v]+b[v]}function Mo(e,n,t,a,o,l=2){for(let c=0;c<l;c++){for(let i=0;i<a;i++)for(let u=0;u<t;u++){let f=i*t+u,h=e[f];u>0&&(h=Math.max(h,Math.min(n[f],e[f-1]*o))),i>0&&(h=Math.max(h,Math.min(n[f],e[f-t]*o),u>0?Math.min(n[f],e[f-t-1]*o):0,u<t-1?Math.min(n[f],e[f-t+1]*o):0)),e[f]=h}for(let i=a-1;i>=0;i--)for(let u=t-1;u>=0;u--){let f=i*t+u,h=e[f];u<t-1&&(h=Math.max(h,Math.min(n[f],e[f+1]*o))),i<a-1&&(h=Math.max(h,Math.min(n[f],e[f+t]*o),u>0?Math.min(n[f],e[f+t-1]*o):0,u<t-1?Math.min(n[f],e[f+t+1]*o):0)),e[f]=h}}}function ca(e,n,t,a,o){for(let l=0;l<a;l++)for(let c=0;c<t;c++){let i=1;for(let u=Math.max(0,c-o);u<=Math.min(t-1,c+o);u++)i=Math.min(i,e[l*t+u]);n[l*t+c]=i}for(let l=0;l<a;l++)for(let c=0;c<t;c++){let i=1;for(let u=Math.max(0,l-o);u<=Math.min(a-1,l+o);u++)i=Math.min(i,n[u*t+c]);e[l*t+c]=i}}function lc(e,n,t,a,o){let l=t*a,c=Math.min(t,a),i=o.take(),u=o.take(),f=o.take(),h=o.take(),x=o.take();for(let p=0;p<l;p++){let $=e[4*p+3]/255;x[p]=$,i[p]=n[4*p]/255*$,u[p]=n[4*p+1]/255*$,f[p]=n[4*p+2]/255*$,h[p]=(.299*e[4*p]+.587*e[4*p+1]+.114*e[4*p+2])/255*$}let b=o.take(),v=(p,$)=>{let _=o.take(p);return Et(_,b,t,a,$),_},d=Math.max(2,Math.round(.04*c)),m=Math.max(d+2,Math.round(.12*c)),P=Math.max(2,Math.round(.05*c)),r=v(h,1),G=v(h,d),ee=v(h,m),w=o.take(),B=o.take(),ce=o.take(),Fe=o.take(),qe=o.take();for(let p=0;p<a;p++)for(let $=0;$<t;$++){let _=p*t+$;w[_]=Math.abs(h[_]-r[_]),B[_]=Math.abs(r[_]-G[_]),ce[_]=Math.abs(G[_]-ee[_]),Fe[_]=Math.abs(h[p*t+Math.min(t-1,$+1)]-h[p*t+Math.max(0,$-1)]),qe[_]=Math.abs(h[Math.min(a-1,p+1)*t+$]-h[Math.max(0,p-1)*t+$])}Et(w,b,t,a,P),Et(B,b,t,a,P),Et(ce,b,t,a,P),Et(Fe,b,t,a,2),Et(qe,b,t,a,2);let Te=Math.max(.01,nn(w,.9)+nn(B,.9)),T=v(i,1),H=v(u,1),W=v(f,1),N=o.take(),C=o.take(),ae=o.take(),Je=0;for(let p=0;p<l;p++){let $=T[p],_=H[p],D=W[p],se=Math.max($,_,D),me=se-Math.min($,_,D);ae[p]=se,C[p]=se>.001?me/se:0,Je+=me;let le=0;me>1e-4&&(le=se===$?((_-D)/me+6)%6:se===_?(D-$)/me+2:($-_)/me+4),N[p]=60*le}let be=Ee(.02,.07,Je/l),Ce=Math.max(2,Math.round(.06*a)),Ne=new Float32Array(a);for(let p=0;p<a;p++){let $=0;for(let _=0;_<t;_++)$+=w[p*t+_]+B[p*t+_];Ne[p]=$/t}let pe=.5,rt=0;for(let p=Math.max(Ce,Math.round(.12*a));p<=Math.min(a-Ce,Math.round(.88*a));p++){let $=0,_=0,D=0,se=0;for(let he=0;he<t;he++){let ke=0,ve=0,Ie=0,O=0,V=0,z=0;for(let we=1;we<=Ce;we++){let fe=(p-we)*t+he,Le=(p+we-1)*t+he;ke+=T[fe],ve+=H[fe],Ie+=W[fe],O+=T[Le],V+=H[Le],z+=W[Le]}let J=(Math.abs(ke-O)+Math.abs(ve-V)+Math.abs(Ie-z))/Ce;$+=J,_+=J>.12?1:0}let me=Math.max(2,Math.round(.15*a)),le=Math.max(0,p-me),ne=Math.min(a,p+me);for(let he=le;he<p;he++)D+=Ne[he];for(let he=p;he<ne;he++)se+=Ne[he];D/=p-le,se/=ne-p;let L=Ee(-.05,.3,(se-D)/(se+D+1e-4)),X=Ee(.08,.35,$/t)*(_/t)*L;X>rt&&(rt=X,pe=p/a)}let Oe=Ee(.15,.45,rt),oe=o.take(),A=o.take(),te=o.take();for(let p=0;p<l;p++)oe[p]=Math.min(i[p],u[p],f[p]);ca(oe,b,t,a,1),Et(oe,b,t,a,d);for(let p=0;p<l;p++)A[p]=B[p]+ce[p];let Be=0,xe=0,He=0;for(let p=0;p<l;p++)Be+=T[p],xe+=H[p],He+=W[p];Be/=l,xe/=l,He/=l;let et=v(T,d),at=v(H,d),ft=v(W,d),ge=v(T,m),Kt=v(H,m),Xt=v(W,m);for(let p=0;p<l;p++){let $=Math.hypot(et[p]-Be,at[p]-xe,ft[p]-He),_=Math.hypot(et[p]-ge[p],at[p]-Kt[p],ft[p]-Xt[p]);te[p]=($+1.5*_)*(.4+.6*C[p]*be+.4*(1-be))}let ct=o.take(),Lt=o.take(),Qt=o.take(),ut=o.take(),qt=o.take(),Nt=o.take(),yt=o.take(),nt=o.take(),pt=o.take(),ot=o.take();for(let p=0;p<a;p++)for(let $=0;$<t;$++)ot[p*t+$]=Math.abs(h[Math.min(a-1,p+1)*t+$]-h[Math.max(0,p-1)*t+$]);Et(ot,b,t,a,1);for(let p=0;p<a;p++)for(let $=0;$<t;$++){let _=p*t+$,D=(p+.5)/a,se=N[_],me=C[_]*be,le=ae[_],ne=w[_]+B[_],L=Ee(175,200,se)*(1-Ee(250,275,se))*Ee(.08,.25,me),X=(1-Ee(45,65,se)+Ee(290,330,se))*Ee(.2,.45,me)*Ee(.3,.55,le),he=(1-Ee(.15,.35,me))*Ee(.45,.7,le)*Oe,ke=(1-Ee(.08,.2,le))*Oe,ve=Oe>.3?1-Ee(pe,pe+.1,D):1-Ee(.4,.8,D),Ie=1-Ee(.02,.06,ne),O=1-Ee(.03,.09,ne);Lt[_]=Math.max(L*Ie,.7*ke*(1-Ee(.008,.025,ne)),X*O*.9)*ve,Qt[_]=Math.max(Lt[_],he*Ie*ve),ct[_]=p===0?Lt[_]:0,ut[_]=Ee(150,172,se)*(1-Ee(232,250,se))*Ee(.25,.45,me),yt[_]=Ee(1.3,2.2,(Fe[_]+.004)/(qe[_]+.004))*Ee(.35,.55,r[_])*(1-Ee(.1,.18,C[_]*be))*Ee(.025,.07,ne)*Ee(.025,.045,ot[_]);let V=1-Ee(.18,.4,me),z=Ee(.55,.8,le)*Ee(.05,.12,ne);qt[_]=Math.max(ut[_],.85*V,.8*z)}Mo(ct,Lt,t,a,.995,1),Mo(ct,Qt,t,a,.8,1);let Pt=0;for(let p=0;p<l;p++)Pt+=ct[p];let Tt=Pt>.04*l&&Oe>.3;if(Tt)for(let p=0;p<a;p++)for(let $=0;$<t;$++)ut[p*t+$]*=Ee(pe,pe+.05,(p+.5)/a);if(Tt){let p=o.take(),$=o.take(),_=o.take();for(let L=0;L<l;L++)p[L]=.299*et[L]+.587*at[L]+.114*ft[L];for(let L=0;L<a;L++)for(let X=0;X<t;X++)$[L*t+X]=r[Math.min(a-1,L+1)*t+X]-r[Math.max(0,L-1)*t+X];let D=new Uint8Array(l);for(let L=1;L<a-1;L++)for(let X=0;X<t;X++){let he=Math.abs($[L*t+X]),ke=he>.03;for(let ve=-3;ve<=3&&ke;ve++)ve&&L+ve>=0&&L+ve<a&&Math.abs($[(L+ve)*t+X])>he&&(ke=!1);D[L*t+X]=ke?1:0}let se=(L,X,he,ke=!0)=>{let ve=et[X]+at[X]+ft[X]+.05,Ie=et[he]+at[he]+ft[he]+.05,O=Math.abs(et[X]/ve-et[he]/Ie)+Math.abs(at[X]/ve-at[he]/Ie)+Math.abs(ft[X]/ve-ft[he]/Ie),V=Math.min(Math.abs(N[X]-N[he]),360-Math.abs(N[X]-N[he])),z=Math.max(1-Ee(.1,.25,O),(1-Ee(15,35,V))*Ee(.15,.3,Math.min(C[X],C[he]))),J=Math.max(Ee(2,3,(qe[X]+.004)/(Fe[X]+.004))*Ee(.015,.04,w[X]+B[X])*Ee(.4,.55,w[X]/(w[X]+B[X]+1e-4)),1-Ee(.12,.25,p[X]));return z*(ke?J:1)*(1-Ee(.82*p[he]+.02,1.02*p[he]+.05,p[X]))},me=0,le=0;for(let L=Math.max(3,Math.round(a*Math.max(.25,pe)));L<Math.round(.88*a);L++){let X=0;for(let ke=0;ke<t;ke++)(D[(L-1)*t+ke]||D[L*t+ke]||D[(L+1)*t+ke])&&X++;if(X<.5*t)continue;let he=0;for(let ke=L+1;ke<Math.min(a,2*L);ke++)for(let ve=0;ve<t;ve++)he+=se(L,ke*t+ve,(2*L-ke)*t+ve);he>le&&(le=he,me=L)}let ne=Ee(.05,.1,le/l);if(ne>0)for(let L=me+1;L<Math.min(a,2*me);L++)for(let X=0;X<t;X++){let he=L*t+X;nt[he]=se(me,he,(2*me-L)*t+X)*ne,pt[he]=se(me,he,(2*me-L)*t+X,!1)*ne,_[he]=nt[he]}Et(_,b,t,a,1);for(let L=0;L<l;L++)nt[L]=Math.max(nt[L],_[L]),ut[L]=Math.max(ut[L],nt[L])}let Ct=v(ut,m);for(let p=0;p<l;p++)ut[p]*=Ee(.15,.35,Ct[p]);let Jt=v(ut,d);for(let p=0;p<l;p++){ut[p]*=1-.8*Lt[p];let $=Math.min(Math.abs(N[p]-200),360-Math.abs(N[p]-200));Nt[p]=Ee(.28,.45,C[p]*be)*Ee(55,80,$)*(1-Ee(.3,.6,pt[p]))}let Ut=v(Nt,d);for(let p=0;p<l;p++)Nt[p]=Math.max(Nt[p]*(1-(1-Ee(.15,.3,Ut[p]))*Ee(.55,.7,ae[p])*Ee(.5,.65,C[p])),1-x[p]),qt[p]=Math.min(Math.max(qt[p],.9*pt[p]),Math.max(ut[p],Ee(.25,.6,Jt[p])))*(1-ct[p])*(1-Nt[p]);Mo(ut,qt,t,a,.97);let gt=o.take(yt),At=Math.max(2,Math.round(.12*a));for(let p=0;p<t;p++){let $=0;for(let _=-At;_<=At;_++)$+=yt[Math.max(0,Math.min(a-1,_))*t+p];for(let _=0;_<a;_++)gt[_*t+p]=$/(2*At+1),$+=yt[Math.min(a-1,_+At+1)*t+p]-yt[Math.max(0,_-At)*t+p]}Et(gt,b,t,a,1);for(let p=0;p<l;p++)yt[p]=Ee(.2,.45,gt[p])*Ee(.2,.5,yt[p]+.5*gt[p])*(1-ct[p]);yo(ct,h,t,a,Math.max(2,Math.round(.04*c)),.002,o),yo(ut,h,t,a,Math.max(2,Math.round(.04*c)),.002,o),yo(yt,h,t,a,Math.max(2,Math.round(.03*c)),.002,o),Et(Nt,b,t,a,1);for(let p=0;p<l;p++)ct[p]=Ee(.3,.7,ct[p])*x[p],yt[p]=Ee(.3,.7,yt[p])*x[p]*(1-ct[p]),ut[p]=Ee(.3,.7,ut[p])*(1-ct[p])*(1-yt[p])*(1-Ee(.15,.4,Nt[p]));ca(ct,b,t,a,2),ca(ut,b,t,a,2),ca(yt,b,t,a,1),Et(ct,b,t,a,1),Et(ut,b,t,a,1),Et(yt,b,t,a,1);let _t=1/Math.max(.02,nn(te,.97)),Ye=1/Math.max(.01,nn(A,.9)),bt=nn(oe,.97),vt=nn(oe,.1),Ht=Ee(.06,.25,bt-vt),dt=o.take();for(let p=0;p<a;p++)for(let $=0;$<t;$++){let _=p*t+$,D=($+.5)/t,se=(p+.5)/a,me=Math.max(ct[_],ut[_]),le=w[_]+B[_]+ce[_],ne=.6*jt(((w[_]+.6*B[_])/(le+.004)-.25)/.55)+.4*jt((w[_]+B[_])/Te),L=Ee(.04,.35,le/Te)*(1-me),X=.55*jt((oe[_]-vt)/Math.max(.05,bt-vt))+.25*(1-jt(A[_]*Ye))+.2*jt(2*(W[_]-T[_])+.3)*be,he=Ht*Ee(.12,.35,G[_])*(.4+.6*Oe),ke=Oe*(se<pe?.45:.45+.55*Ee(0,1,(se-pe)/Math.max(.15,1-pe)))+(1-Oe)*(.5+.4*(se-.5)),ve=w[_]/(w[_]+B[_]+1e-4),Ie=Ee(.2,.7,(w[_]+B[_])/Te)*(.35+.65*Oe)*(1-me),O=1-jt(1.5*Math.hypot(1.2*(D-.5),se-.52)),V=jt(te[_]*_t)*(.55+.45*O),z=.3*L,J=.25*he,we=.12+.45*Oe,fe=.12*Ie,Le=.35*(1-.4*Oe)*(1-me);dt[_]=(z*ne+J*(1-X)+we*ke+fe*jt(1.6-1.6*ve)+Le*V+.04)/(z+J+we+fe+Le+.08)*(1-.85*ct[_])*(1-.45*ut[_]*(1-Oe))}let zt=_l(e,t,a);if(zt.key!=="none")for(let p=0;p<l;p++)dt[p]=.7*zt.subject[p]+.3*dt[p];return Et(dt,b,t,a,Math.max(1,Math.round(.03*c))),(function(p,$,_,D,se,me,le,ne,L){let X=se*me,he=L.take(),ke=Q=>(Un(Q,he,se,me,le),Q),ve=(Q,tt)=>{let kt=L.take();for(let wt=0;wt<X;wt++)kt[wt]=Q[wt]*tt[wt];return ke(kt)},Ie=ke(L.take($)),O=ke(L.take(_)),V=ke(L.take(D)),z=ke(L.take(p)),J=ve($,$),we=ve($,_),fe=ve($,D),Le=ve(_,_),Se=ve(_,D),Ge=ve(D,D),ze=ve($,p),je=ve(_,p),Me=ve(D,p),$e=L.take(),Ve=L.take(),Ke=L.take(),mt=L.take();for(let Q=0;Q<X;Q++){let tt=ze[Q]-Ie[Q]*z[Q],kt=je[Q]-O[Q]*z[Q],wt=Me[Q]-V[Q]*z[Q],Mt=J[Q]-Ie[Q]*Ie[Q]+ne,Ft=we[Q]-Ie[Q]*O[Q],Dt=fe[Q]-Ie[Q]*V[Q],rn=Le[Q]-O[Q]*O[Q]+ne,an=Se[Q]-O[Q]*V[Q],bn=Ge[Q]-V[Q]*V[Q]+ne,hr=rn*bn-an*an,Hn=Dt*an-Ft*bn,fr=Ft*an-Dt*rn,dr=Mt*bn-Dt*Dt,mr=Ft*Dt-Mt*an,Vr=Mt*rn-Ft*Ft,Zt=Mt*hr+Ft*Hn+Dt*fr,Ln=Math.abs(Zt)>1e-12?1/Zt:0;$e[Q]=(hr*tt+Hn*kt+fr*wt)*Ln,Ve[Q]=(Hn*tt+dr*kt+mr*wt)*Ln,Ke[Q]=(fr*tt+mr*kt+Vr*wt)*Ln,mt[Q]=z[Q]-$e[Q]*Ie[Q]-Ve[Q]*O[Q]-Ke[Q]*V[Q]}ke($e),ke(Ve),ke(Ke),ke(mt);for(let Q=0;Q<X;Q++)p[Q]=$e[Q]*$[Q]+Ve[Q]*_[Q]+Ke[Q]*D[Q]+mt[Q]})(dt,T,H,W,t,a,Math.max(2,Math.round(.07*c)),.004,o),{depth:dt,water:ut,sky:ct,falls:yt}}function ua(e,n,t,a,o,l,c){if(n===l&&t===c)return e[o*l+a];let i=Math.max(0,Math.min(n-1,(a+.5)*n/l-.5)),u=Math.max(0,Math.min(t-1,(o+.5)*t/c-.5)),f=Math.min(n-2,Math.floor(i)),h=Math.min(t-2,Math.floor(u)),x=i-f,b=u-h;if(f<0||h<0)return e[Math.round(u)*n+Math.round(i)];let v=h*n+f,d=v+n;return(e[v]*(1-x)+e[v+1]*x)*(1-b)+(e[d]*(1-x)+e[d+1]*x)*b}function il(e,n,t,a){let o=new Float32Array(e.length);for(let l=0;l<2;l++){let c=l?o:e,i=l?e:o;for(let u=0;u<t;u++)for(let f=0;f<n;f++){let h=0,x=0;for(let b=-a;b<=a;b++){let v=l?f:f+b,d=l?u+b:u;v<0||d<0||v>=n||d>=t||(h+=c[d*n+v],x++)}i[u*n+f]=h/x}}}function An(e){return Uo(e).slice()}function Uo(e){let n=kr.get(e);if(n)return n;let t=(function(a){if(!ll.test(a)&&ha===void 0){let l=Intl.Segmenter;ha=l?new l(void 0,{granularity:"grapheme"}):null}return(ha&&!ll.test(a)?Array.from(ha.segment(a),l=>l.segment):Array.from(a)).filter(l=>l!==`
`&&l!=="\r"&&l!=="	").slice(0,256)})(e);return kr.size>=32&&kr.delete(kr.keys().next().value),kr.set(e,t),t}function pc(e){let n=An(e).filter(t=>t.trim());return n.length>0&&2*n.filter(Cl).length>n.length}function Dr(e={},n=mc){let t=typeof e.charset=="string"&&An(e.charset).length>=2?e.charset:n.charset,a=n.fluid||pn,o=e.fluid===void 0?n.fluid:e.fluid,l=o!==!1&&(()=>{let x=o!==!0&&o?{...a,...o}:a;return{radius:Pe(x.radius,.005,.5,pn.radius),force:Pe(x.force,0,8,pn.force),dissipation:Pe(x.dissipation,.05,20,pn.dissipation),refraction:Pe(x.refraction,0,.5,pn.refraction),glow:Pe(x.glow,0,2,pn.glow),resolution:Math.round(Pe(x.resolution,16,512,pn.resolution)),curl:Pe(x.curl,0,80,pn.curl)}})(),c=cc.includes(e.scene)?e.scene:n.scene,i=!!e.clear&&typeof e.clear=="object"&&("element"in e.clear||"nodeType"in e.clear||"rects"in e.clear),u=e.clear===void 0||i?n.clear:e.clear,f=!!u&&{x:Pe(u.x,-.5,1.5,.25),y:Pe(u.y,-.5,1.5,.3),width:Pe(u.width,0,2,.5),height:Pe(u.height,0,2,.4),feather:Pe(u.feather,.005,1,.12),shape:u.shape==="rect"?"rect":"ellipse",pointer:Pe(u.pointer,0,1,0)};return{charset:t,cellSize:Pe(e.cellSize,1,96,n.cellSize),cellAspect:gc(e.mark,n.mark,t)?Math.max(1,Pe(e.cellAspect,.3,2,n.cellAspect)):Pe(e.cellAspect,.3,2,n.cellAspect),cellFit:e.cellFit==="fill"||e.cellFit==="pixel"?e.cellFit:n.cellFit,font:typeof e.font=="string"&&e.font.trim()?e.font:n.font,fontWeight:Math.round(Pe(e.fontWeight,100,900,n.fontWeight)),glyphScale:Pe(e.glyphScale,.3,1.6,n.glyphScale),mark:Zn.includes(e.mark)?e.mark:n.mark,dotScale:Pe(e.dotScale,.1,1.4,n.dotScale),markAngle:Pe(e.markAngle,-360,360,n.markAngle),accents:Pe(e.accents,0,.3,n.accents),shuffle:Pe(e.shuffle,0,4,n.shuffle),sample:e.sample==="point"||e.sample==="area"||e.sample==="shape"?e.sample:n.sample,linePitch:Pe(e.linePitch,.2,4,n.linePitch),lineWeight:Pe(e.lineWeight,.2,3,n.lineWeight),sparkle:Pe(e.sparkle,0,.05,n.sparkle),textRepeat:e.textRepeat==="row"||e.textRepeat==="flow"?e.textRepeat:n.textRepeat,glyphOrder:e.glyphOrder==="text"||e.glyphOrder==="tone"||e.glyphOrder==="scatter"?e.glyphOrder:n.glyphOrder,color:e.color==="source"||e.color==="ink"?e.color:n.color,ink:ga(e.ink,n.ink),highlight:e.highlight==="auto"?"auto":ga(e.highlight,n.highlight),ramp:vc(e.ramp,n.ramp),background:e.background==="transparent"?"transparent":ga(e.background,n.background),brightness:Pe(e.brightness,-1,1,n.brightness),contrast:Pe(e.contrast,0,4,n.contrast),gamma:Pe(e.gamma,.2,5,n.gamma),invert:typeof e.invert=="boolean"?e.invert:n.invert,levels:e.levels==="none"||e.levels==="auto"?e.levels:n.levels,blend:e.blend==="auto"||e.blend==="coarse"||e.blend==="on"||e.blend==="off"?e.blend:n.blend,saturation:Pe(e.saturation,0,3,n.saturation),shade:Pe(e.shade,0,1,n.shade),backdrop:Pe(e.backdrop,0,1,n.backdrop),fit:e.fit==="contain"||e.fit==="cover"?e.fit:n.fit,focus:{x:Pe(e.focus?.x,0,1,n.focus.x),y:Pe(e.focus?.y,0,1,n.focus.y)},vignette:Pe(e.vignette,0,1,n.vignette),drift:Pe(e.drift,0,2,n.drift),scene:c,scale:Pe(e.scale,.2,6,n.scale),clear:f,speed:Pe(e.speed,0,5,n.speed),hover:uc.some(x=>x.value===e.hover)?e.hover:n.hover,fluid:l,lantern:{radius:Pe(e.lantern?.radius,.02,.6,n.lantern.radius),strength:Pe(e.lantern?.strength,0,1.5,n.lantern.strength),trail:Pe(e.lantern?.trail,0,3,n.lantern.trail),follow:Pe(e.lantern?.follow,1,60,n.lantern.follow)},trail:{strength:Pe(e.trail?.strength,0,1,n.trail.strength),radius:Pe(e.trail?.radius,.1,1,n.trail.radius)},post:{bloom:Pe(e.post?.bloom,0,2,n.post.bloom),bloomRadius:Pe(e.post?.bloomRadius,.5,8,n.post.bloomRadius),scanlines:Pe(e.post?.scanlines,0,1,n.post.scanlines),grain:Pe(e.post?.grain,0,1,n.post.grain),chroma:Pe(e.post?.chroma,0,1,n.post.chroma),curvature:Pe(e.post?.curvature,0,1,n.post.curvature),vignette:Pe(e.post?.vignette,0,1,n.post.vignette),glitch:Pe(e.post?.glitch,0,1,n.post.glitch),dust:Pe(e.post?.dust,0,1,n.post.dust),tint:typeof e.post?.tint=="string"?e.post.tint.trim():n.post.tint,tintAmount:Pe(e.post?.tintAmount,0,1,n.post.tintAmount),tintBlend:e.post?.tintBlend==="multiply"||e.post?.tintBlend==="screen"||e.post?.tintBlend==="overlay"||e.post?.tintBlend==="color"?e.post.tintBlend:n.post.tintBlend},scope:e.scope===void 0?n.scope:(h=e.scope,h==="subject"||h==="outside"?h:"all"),tap:e.tap==="ring"||e.tap==="none"||e.tap==="surface"?e.tap:n.tap,maxPixelRatio:Pe(e.maxPixelRatio,.5,4,n.maxPixelRatio),respectReducedMotion:typeof e.respectReducedMotion=="boolean"?e.respectReducedMotion:n.respectReducedMotion};var h}function sl(e,n,t,a,o,l={x:.5,y:.5}){if(!(e>0&&n>0&&t>0&&a>0))return{scale:[1,1],offset:[0,0]};let c=e/n,i=t/a,u=i>c,f=o==="cover"?u?[c/i,1]:[1,i/c]:u?[1,i/c]:[c/i,1];return{scale:f,offset:o==="cover"?[(1-f[0])*l.x,(1-f[1])*l.y]:[.5*(1-f[0]),.5*(1-f[1])]}}function ya(e,n,t,a){let o=Math.max(2,Math.round(e*t)),l=Math.max(2,Math.round(o*n)),c=Math.min(16,Math.max(1,a)),i=Math.ceil(a/c);return{width:l,height:o,columns:c,rows:i,atlasWidth:c*l,atlasHeight:i*o}}function Rr(e){let n=e.replace("#",""),t=n.length===3?n.split("").map(o=>o+o).join(""):n,a=Number.parseInt(t,16);return Number.isFinite(a)&&t.length===6?[(a>>16&255)/255,(a>>8&255)/255,(255&a)/255]:[0,0,0]}function cl(e){let n=new Uint32Array(256),t=0;for(let c=0;c+3<e.length;c+=4)e[c+3]<8||(n[Math.round(.2126*e[c]+.7152*e[c+1]+.0722*e[c+2])]++,t++);if(!t)return[0,1];let a=c=>{let i=0;for(let u=0;u<256;u++)if(i+=n[u],i>=t*c)return u/255;return 1},o=a(.02),l=a(.98);return l-o<.08?[0,1]:[o,l]}function xc(e,n,t=24,a=.12,o="ellipse"){return e.width>0&&e.height>0&&{x:(n.left-t-e.left)/e.width,y:(n.top-t-e.top)/e.height,width:(n.width+2*t)/e.width,height:(n.height+2*t)/e.height,feather:a,shape:o}}function Mc(){if(In)return In;if(typeof document>"u"||globalThis.WebGL2RenderingContext===void 0)return In="none";try{let e=Io();if(e)return In=hl.test(e.renderer)?"software":"gpu";let n=document.createElement("canvas").getContext("webgl2");if(!n)return In="none";let t=n.getExtension("WEBGL_debug_renderer_info"),a=String(n.getParameter(t?t.UNMASKED_RENDERER_WEBGL:n.RENDERER)??"");return n.getExtension("WEBGL_lose_context")?.loseContext(),In=hl.test(a)?"software":"gpu"}catch{return In="none"}}function Fn(e,n){let t=fl.get(e);t&&t.length===n.length||fl.set(e,t=new Float64Array(n.length).fill(NaN));let a=!1;for(let o=0;o<n.length;o++)t[o]!==n[o]&&(a=!0,t[o]=n[o]);return a}function Il(e,n,t,a){let o=Math.min(globalThis.devicePixelRatio||1,e.maxPixelRatio,Math.sqrt(8294400/Math.max(1,n*t)));return a<1&&o>1?Math.max(1,o*a):o}function Ea(e,n,t){let a=An(e.charset),o=document.createElement("canvas");o.width=n.atlasWidth,o.height=n.atlasHeight;let l=o.getContext("2d");l.fillStyle="#fff",l.textAlign="center",l.textBaseline="alphabetic";let c=Bo(e,n),i=Math.max(1,n.height*e.glyphScale),u=`${e.fontWeight} ${i}px "Hiragino Sans", "Hiragino Kaku Gothic ProN", "Yu Gothic", YuGothic, "Noto Sans JP", "Noto Sans CJK JP", Meiryo, sans-serif, ${e.font}`;l.font=c;let f=l.measureText("M"),h=f.actualBoundingBoxAscent||n.height*e.glyphScale*.7,x=f.actualBoundingBoxDescent||0,b=(n.height+h-x)/2;a.forEach((m,P)=>{let r=P%n.columns*n.width+n.width/2,G=Math.floor(P/n.columns)*n.height+b,ee=Cl(m);if(l.save(),l.beginPath(),l.rect(r-n.width/2,G-b,n.width,n.height),l.clip(),ee){l.font=u;let w=l.measureText(m),B=Math.max(w.width,(w.actualBoundingBoxLeft||0)+(w.actualBoundingBoxRight||0)),ce=(w.actualBoundingBoxAscent||.88*i)+(w.actualBoundingBoxDescent||.12*i),Fe=Math.min(1,.94*n.width/Math.max(1,B),.94*n.height/Math.max(1,ce));l.translate(r,Math.floor(P/n.columns)*n.height+n.height/2),l.scale(Fe,Fe),l.translate(((w.actualBoundingBoxLeft||0)-(w.actualBoundingBoxRight||0))/2,((w.actualBoundingBoxAscent||.88*i)-(w.actualBoundingBoxDescent||.12*i))/2),l.fillText(m,0,0),l.font=c}else{let w=l.measureText(m).width;l.translate(r,G),w>.96*n.width&&l.scale(.96*n.width/w,1),l.fillText(m,0,0)}l.restore()});let v=!0,d=document.fonts;try{v=!d?.check||d.check(c,a.join(""))}catch{}return t&&queueMicrotask(()=>{o.width=o.height=1}),{image:o,final:v}}function Ul(e){let n=An(e.charset),t=new Uint8Array(16*n.length),a=ya(60,e.cellAspect,1,n.length);try{let{image:o}=Ea(e,a,!1),l=o,c=l.width,i=l.getContext("2d",{willReadFrequently:!0}).getImageData(0,0,l.width,l.height).data;l.width=l.height=1,n.forEach((u,f)=>{let h=f%a.columns*a.width,x=Math.floor(f/a.columns)*a.height,b=new Float64Array(15),v=new Float64Array(15),d=0;for(let m=0;m<a.height;m++)for(let P=0;P<a.width;P++){let r=i[4*((x+m)*c+h+P)+3]/255,G=3*Math.min(4,Math.floor(5*m/a.height))+Math.min(2,Math.floor(3*P/a.width));b[G]+=r,v[G]++,d+=r}for(let m=0;m<15;m++)t[16*f+m]=Math.round(255*b[m]/Math.max(1,v[m]));t[16*f+15]=Math.round(255*d/(a.width*a.height))})}catch{}return t}function Bl(e,n={}){if(typeof document>"u"||e.ownerDocument!==document)return!1;let t=e.clientWidth,a=e.clientHeight;if(!t||!a)return!1;let o=Io();if(!o||o.lost)return!1;let{clear:l,source:c,interactionTarget:i,onError:u,label:f,...h}=n,x=Dr(h),b=ya(x.cellSize,x.cellAspect,Il(x,t,a,o.scale),An(x.charset).length),v=Dl(x,b);if(o.hasAtlas(v))return!1;try{o.releaseAtlas(o.atlas(v,()=>Ea(x,b,!0),dl),dl)}catch{return!1}return!0}function No(e={}){let n=Mc();return n==="gpu"||n==="software"&&!!e.allowSoftware}function Nl(e,n={}){let t=s=>typeof HTMLElement<"u"&&s instanceof HTMLElement,a=s=>{let M=s.clear;return o(M)?{element:null,rest:{...s,clear:!1}}:t(M)?{element:{element:M},rest:{...s,clear:void 0}}:M&&typeof M=="object"&&t(M.element)?{element:M,rest:{...s,clear:void 0}}:{element:null,rest:s}},o=s=>!!s&&typeof s=="object"&&"rects"in s,l=a(n).element,c=o(n.clear)?n.clear:null,i=Dr(a(n).rest),u=n.onError,f=e.ownerDocument,h=!f||typeof document>"u"||f===document,x=n.context??"auto",b=!h||x==="own"||x==="auto"&&wo<2&&(()=>{let s=e.clientWidth||0,M=e.clientHeight||0,y=Math.min(globalThis.devicePixelRatio||1,i.maxPixelRatio);return s*M*y*y})()>=921600?e.getContext("webgl2",fa):null,v=!b&&h?Io():null,d=v?e.getContext("2d",{alpha:!0}):null,m=!(!v||!d),P=m?v.gl:b??e.getContext("webgl2",fa);if(!P)throw new Error("WebGL2 is not available for the glyph field.");let r=P;m||wo++;let G=Al(r),ee=m?null:r.getContextAttributes(),w=!!ee&&Object.keys(fa).every(s=>ee[s]===fa[s]),B=m?null:new Fl(r,()=>{Dn()&&lt()}),ce=()=>m?v.frames:B;m&&(s=>{Ll.add(s)})(e),e.setAttribute("role","img"),e.setAttribute("aria-label",n.label??"ASCII artwork"),e.dataset.renderer="glyph-field";let Fe=!1,qe=m?null:r.getExtension("KHR_parallel_shader_compile"),Te,T,H=null,W=null,N=null,C=null,ae=null,Je=[],be=[],Ce=null,Ne=!1,pe=null,rt=null,Oe=[],oe=0,A=0,te=1,Be=0,xe=ya(i.cellSize,i.cellAspect,1,2),He=2,et=0,at=0,ft=0,ge=null,Kt=!1,Xt=null,ct=0,Lt=0,Qt=0,ut=null,qt=0,Nt=0,yt=0,nt=!0,pt=0,ot=[0,1],Pt=-1/0,Tt=-1/0,Ct=!1,Jt=(()=>{let s=typeof navigator>"u"?void 0:navigator;return 1e3/(s&&(s.hardwareConcurrency>0&&s.hardwareConcurrency<=2||s.deviceMemory&&s.deviceMemory<=2||s.connection?.saveData)?30:60)-2})(),Ut=new Float32Array(16),gt=!1,At=0,_t=0,Ye=!0,bt=!1,vt=!1,Ht=!1,dt=!1,zt=!0,p=(n.effects??[]).slice(0,4),$=!!n.live,_=[],D={target:null,at:[-1,-1],presence:0,data:new Float32Array(32)},se=null,me=null,le=1/60,ne=0,L=0,X=[],he=new Float32Array(16),ke=()=>{if(!l)return;let{element:s,padding:M=32,feather:y=.16,shape:E="rect",pointer:k=0}=l,S=xc(e.getBoundingClientRect(),s.getBoundingClientRect(),M,y,E),g=S&&k>0?{...S,pointer:Math.min(1,Math.max(0,k))}:S,R=i.clear;JSON.stringify(R)!==JSON.stringify(g)&&(i={...i,clear:g},Ye=!0)},ve=null,Ie=new Uint8Array(0),O=0,V=0,z=!1,J=null,we=new Float64Array(0),fe=!0,Le=()=>{if(!c)return void(z&&(z=!1,Ye=!0));let s=c.rects,M=typeof s=="function"?s():s;if(M===J&&!fe)return;J=M;let y=e.getBoundingClientRect(),[E,k]=(function(R,I,ue=256){let Y=Math.min(.16666666666666666,ue/Math.max(1,R,I));return[Math.max(2,Math.round(R*Y)),Math.max(2,Math.round(I*Y))]})(y.width,y.height),S=new Float64Array(4*M.length+6);S[0]=y.left,S[1]=y.top,S[2]=y.width,S[3]=y.height,S[4]=c.padding??8,S[5]=c.softness??28,M.forEach((R,I)=>{S[6+4*I]=R.left,S[7+4*I]=R.top,S[8+4*I]=R.width,S[9+4*I]=R.height});let g=!fe&&S.length===we.length&&S.every((R,I)=>R===we[I]);fe=!1,g&&z||(we=S,Ie=(function(R,I,ue,Y,F=8,j=28,ie=new Uint8Array(ue*Y)){let re=ue*Y;if(ie.length!==re&&(ie=new Uint8Array(re)),ie.fill(0),!(I.width>0&&I.height>0&&R.length))return ie;let _e=ue/I.width,Re=Y/I.height,Ze=Math.max(0,Math.round(j/2.56*_e)),q=F+.5*j;for(let K of R){if(!(K.width>0&&K.height>0))continue;let Z=Math.max(0,Math.round((K.left-q-I.left)*_e)),De=Math.min(ue,Math.round((K.left+K.width+q-I.left)*_e)),Ae=Math.max(0,Math.round((K.top-q-I.top)*Re)),ye=Math.min(Y,Math.round((K.top+K.height+q-I.top)*Re));for(let Qe=Ae;Qe<ye;Qe++)ie.fill(255,(Y-1-Qe)*ue+Z,(Y-1-Qe)*ue+Math.max(Z,De))}if(!Ze)return ie;let Xe=new Float32Array(Math.max(ue,Y)),U=new Float32Array(Math.max(ue,Y)+1),de=(K,Z,De)=>{for(let Ae=0;Ae<3;Ae++){for(let ye=0;ye<K;ye++)Xe[ye]=ie[De+ye*Z];U[0]=0;for(let ye=0;ye<K;ye++)U[ye+1]=U[ye]+Xe[ye];for(let ye=0;ye<K;ye++){let Qe=Math.max(0,ye-Ze),st=Math.min(K,ye+Ze+1);ie[De+ye*Z]=Math.round((U[st]-U[Qe])/(st-Qe))}}};for(let K=0;K<Y;K++)de(ue,1,K*ue);for(let K=0;K<ue;K++)de(Y,ue,K);return ie})(M,y,E,k,S[4],S[5],Ie),vt||(ve??(ve=on(r.LINEAR)),r.bindTexture(r.TEXTURE_2D,ve),r.pixelStorei(r.UNPACK_ALIGNMENT,1),r.pixelStorei(r.UNPACK_FLIP_Y_WEBGL,!1),r.pixelStorei(r.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),E!==O||k!==V?r.texImage2D(r.TEXTURE_2D,0,r.R8,E,k,0,r.RED,r.UNSIGNED_BYTE,Ie):r.texSubImage2D(r.TEXTURE_2D,0,0,0,E,k,r.RED,r.UNSIGNED_BYTE,Ie),r.pixelStorei(r.UNPACK_ALIGNMENT,4),O=E,V=k,z=!0,Ye=!0))},Se=()=>{Ye=!0,lt()},Ge=!1,ze=()=>{let s=!!c&&typeof c.rects=="function"&&typeof window<"u"&&typeof window.addEventListener=="function";s!==Ge&&(Ge=s,s?window.addEventListener("scroll",Se,{passive:!0,capture:!0}):window.removeEventListener("scroll",Se,{capture:!0}))},je=s=>s==="lantern"||s==="loupe"||s==="reveal",Me={target:null,at:null,strength:0,trail:[]},$e=new Float32Array(36),Ve=null,Ke=null,mt=!1,Q=()=>{if(!oe||!A)return null;let s=oe/A,M=Math.round(s>=1?128:128*s),y=Math.round(s>=1?128/s:128);return Ve&&Ve.width===M&&Ve.height===y||(Ve=new oc(M,y),Ke||(Ke=on(r.LINEAR)),r.bindTexture(r.TEXTURE_2D,Ke),r.texImage2D(r.TEXTURE_2D,0,r.RGBA8,M,y,0,r.RGBA,r.UNSIGNED_BYTE,Ve.pixels),mt=!0),Ve},tt=null,kt=null,wt=new Uint8Array(0),Mt=!1,Ft=null,Dt=null,rn=-1,an=[-.5,-.8],bn=[0,0],hr=()=>{if(tt&&ge)try{if(Dt??(Dt=document.createElement("canvas").getContext("2d",{willReadFrequently:!0})),!Dt)return;let s=ge instanceof HTMLVideoElement,M=s?tt.cols>>1:tt.cols,y=s?tt.rows>>1:tt.rows,E=Dt.canvas;E.width!==M||E.height!==y?(E.width=M,E.height=y):Dt.clearRect(0,0,M,y);let k=ct||1,S=Lt||1;Dt.drawImage(ge,ln.offset[0]*k,ln.offset[1]*S,ln.scale[0]*k,ln.scale[1]*S,0,0,M,y),Ft=(function(g,R,I,ue,Y=g){let F=R*I,j=ue?.length===F*Tr?ue:new Float32Array(F*Tr);if(!F)return j;let ie=Math.min(R,I),re=new Float32Array(F),_e=new Float32Array(F),Re=new Float32Array(F),Ze=new Float32Array(F),q=new Float32Array(F),Xe=new Float32Array(F);for(let We=0;We<F;We++){let it=g[4*We+3]/255;re[We]=(.299*g[4*We]+.587*g[4*We+1]+.114*g[4*We+2])/255*it}_e.set(re),Et(_e,Xe,R,I,Math.max(1,Math.round(.012*ie))),Re.set(re),Et(Re,Xe,R,I,Math.max(1,Math.round(.03*ie)));for(let We=0;We<F;We++){Ze[We]=Math.abs(re[We]-_e[We]);let it=Math.max(0,re[We]-.55)/.45;q[We]=it*it}Et(Ze,Xe,R,I,Math.max(1,Math.round(.02*ie)));let U=1/Math.max(.02,nn(Ze,.95));Et(q,Xe,R,I,Math.max(1,Math.round(.05*ie)));let de=1/Math.max(.03,nn(q,.98)),K=Math.max(1,Math.ceil(Math.sqrt(F/12e3))),Z=Math.max(1,Math.floor(R/K)),De=Math.max(1,Math.floor(I/K)),Ae=Z*De,ye=g,Qe=Y;if(K>1){let We=new Uint8ClampedArray(4*Ae),it=Y===g?We:new Uint8ClampedArray(4*Ae);for(let Ot=0;Ot<De;Ot++)for(let St=0;St<Z;St++){let en=[0,0,0,0,0,0,0];for(let Wt=Ot*K;Wt<(Ot+1)*K;Wt++)for(let ho=St*K;ho<(St+1)*K;ho++){let zi=4*(Wt*R+ho);for(let mn=0;mn<4;mn++)en[mn]+=g[zi+mn];if(it!==We)for(let mn=0;mn<3;mn++)en[4+mn]+=Y[zi+mn]}let sn=4*(Ot*Z+St),Hi=K*K;for(let Wt=0;Wt<4;Wt++)We[sn+Wt]=en[Wt]/Hi;if(it!==We){for(let Wt=0;Wt<3;Wt++)it[sn+Wt]=en[4+Wt]/Hi;it[sn+3]=We[sn+3]}}ye=We,Qe=it}sa?.n!==Ae&&(sa=new ic(Ae)),sa.reset();let{depth:st,water:ht,sky:xt,falls:Rt}=lc(ye,Qe,Z,De,sa),$t=nn(st,.03),Vn=nn(st,.97),uo=Math.max(.05,Vn-$t),jn=0,$n=0,dn=0,ra=new Float32Array(F);for(let We=0;We<I;We++)for(let it=0;it<R;it++){let Ot=We*R+it,St=Ot*Tr,en=jt((ua(st,Z,De,it,We,R,I)-$t)/uo);j[St+1]=en,j[St+8]=jt(ua(ht,Z,De,it,We,R,I)),j[St+9]=jt(ua(xt,Z,De,it,We,R,I)),j[St+10]=jt(ua(Rt,Z,De,it,We,R,I));let sn=en*en*en*(.25+re[Ot]);jn+=(it+.5)/R*sn,$n+=(We+.5)/I*sn,dn+=sn,ra[Ot]=Math.hypot(Re[We*R+Math.min(R-1,it+1)]-Re[We*R+Math.max(0,it-1)],Re[Math.min(I-1,We+1)*R+it]-Re[Math.max(0,We-1)*R+it])}jn=dn>0?Math.max(.3,Math.min(.7,jn/dn)):.5,$n=dn>0?Math.max(.3,Math.min(.7,$n/dn)):.5;let br=1/Math.max(.004,nn(ra,.97));for(let We=0;We<I;We++)for(let it=0;it<R;it++){let Ot=We*R+it,St=Ot*Tr,en=(Re[We*R+Math.min(R-1,it+1)]-Re[We*R+Math.max(0,it-1)])*br,sn=(Re[Math.min(I-1,We+1)*R+it]-Re[Math.max(0,We-1)*R+it])*br;j[St]=Re[Ot],j[St+2]=Math.min(1,q[Ot]*de),j[St+3]=Math.min(1,Ze[Ot]*U),j[St+4]=Math.max(-1,Math.min(1,-en)),j[St+5]=Math.max(-1,Math.min(1,-sn)),j[St+6]=jn,j[St+7]=$n}return j})(Dt.getImageData(0,0,M,y).data,M,y,Ft),bn[0]=M,bn[1]=y,(function(g,R,I=[-.5,-.8],ue=g.cols,Y=g.rows){let{cols:F,rows:j,speed:ie,damp:re,wall:_e}=g,Re=Tr;if(R.length!==ue*Y*Re)return I;let Ze=0,q=0,Xe=0;for(let U=0,de=0;U<j;U++){let K=Math.min(Y-1,U*Y/j|0);for(let Z=0;Z<F;Z++,de++){let De=Math.min(ue-1,Z*ue/F|0),Ae=(K*ue+De)*Re,ye=R[Ae+3],Qe=R[Ae+8],st=R[Ae+9],ht=R[Ae+2],xt=R[Ae+1],Rt=De<ue-1?Re:0,$t=De>0?-Re:0,Vn=K<Y-1?ue*Re:0,uo=K>0?-ue*Re:0,jn=Math.hypot(R[Ae+1+Rt]-R[Ae+1+$t],R[Ae+1+Vn]-R[Ae+1+uo]),$n=Math.hypot(R[Ae+4],R[Ae+5]),dn=Math.max(Qe,.9*st),ra=1-Kn(.2,.8,ye),br=Math.max(.12,Math.max(dn,.2+.65*ra)*(1-.45*Kn(.55,.95,xt)*(1-Qe)));ie[de]=br*br;let We=Math.max(0,1-dn);re[de]=.9*Qe+1.6*st*(1-Qe)+We*(1.4+6.5*Kn(.25,.9,ye)),_e[de]=Math.min(.4,.35*Kn(.12,.35,jn)*(1-.6*Qe)+.1*Kn(.6,1,$n)*(1-dn)),Ze+=(Z/(F-1)-.5)*ht,q+=(U/(j-1)-.5)*ht,Xe+=ht}}if(il(ie,F,j,2),il(re,F,j,1),Xe>.5){let U=Math.hypot(Ze,q);U/Xe>.02&&(I[0]=Ze/U,I[1]=q/U)}})(tt,Ft,an,M,y)}catch{}},Hn=(s,M,y)=>{if(!oe||!A)return;let E=oe/A,k=Math.round(E>=1?128:128*E),S=Math.round(E>=1?128/E:128);tt&&tt.cols===k&&tt.rows===S||(tt=new sc(k,S),Ft=null,wt=new Uint8Array(k*S*4),kt??(kt=on(r.LINEAR)),r.bindTexture(r.TEXTURE_2D,kt),r.texImage2D(r.TEXTURE_2D,0,r.RGBA8,k,S,0,r.RGBA,r.UNSIGNED_BYTE,null)),tt.base=1.1*Math.min(k,S),tt.mass=0,tt.calm=7,tt.fade=1.6,hr(),rn=yt,tt.drop(s*(k-1),M*(S-1),y,2.2),lt()},fr=s=>{if(!tt?.live||!kt)return!!Mt&&(Mt=!1,!0);ge instanceof HTMLVideoElement&&rn!==yt&&(hr(),rn=yt),tt.step(s,.45+.55*Math.exp(-tt.age/.7));let M=Math.min(1,Math.exp(-(tt.age-.9)/.5));return M<.02?(tt.clear(),Mt=!1,!0):((function(y,E,k,S,g=1,R=y.cols,I=y.rows){let{cols:ue,rows:Y,h:F,trace:j}=y,ie=g/Math.max(.01,y.front),re=k[0],_e=k[1],Re=E.length===R*I*11;for(let Ze=0,q=0;Ze<Y;Ze++){let Xe=Math.min(I-1,Ze*I/Y|0);for(let U=0;U<ue;U++,q++){let de=F[q]*ie,K=11*(Xe*R+Math.min(R-1,U*R/ue|0)),Z=Re?E[K+9]:0,De=Re?Math.max(E[K+8],.75*(1-Kn(.1,.45,E[K+3]))*(1-Z)):0,Ae=Math.max(0,1-Math.max(De,Z)),ye=.5*(F[U<ue-1?q+1:q]-F[U>0?q-1:q])*ie,Qe=.5*(F[Ze<Y-1?q+ue:q]-F[Ze>0?q-ue:q])*ie,st=(6*-ye+(Re?.35*E[K+4]:0))*re+(6*-Qe+(Re?.35*E[K+5]:0))*_e,ht=Math.max(-1,Math.min(1,st)),xt=de>0?de:.45*de,Rt=De*(.8*xt+.4*ht*Math.min(1,4*Math.abs(de)))+Z*(.3*Math.min(1,j[q]*ie)+.15*xt)+Ae*(.55*xt+.25*ht*Math.min(1,4*Math.abs(de))),$t=De*Math.max(0,ht)**3*Math.min(1,3*Math.max(0,de))*.9+Ae*Math.max(0,ht)**4*Math.min(1,3*Math.max(0,de))*.25;Rt=Math.max(-1,Math.min(1,Rt));let Vn=Math.round(32767*Rt+32768);S[4*q]=Vn>>>8,S[4*q+1]=255&Vn,S[4*q+2]=Math.round(255*Math.min(1,$t)),S[4*q+3]=255}}})(tt,Ft??new Float32Array(0),an,wt,M,bn[0],bn[1]),r.bindTexture(r.TEXTURE_2D,kt),r.pixelStorei(r.UNPACK_FLIP_Y_WEBGL,!1),r.pixelStorei(r.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),r.texSubImage2D(r.TEXTURE_2D,0,0,0,tt.cols,tt.rows,r.RGBA,r.UNSIGNED_BYTE,wt),Mt=!0,!0)},dr=0,mr=typeof matchMedia=="function"?matchMedia("(prefers-reduced-motion: reduce)"):null,Vr=!!mr?.matches,Zt=()=>i.respectReducedMotion&&Vr,Ln,Ps=new Promise(s=>{Ln=s}),hn=!0,zn=s=>u?.(s instanceof Error?s:new Error(String(s))),hi=(s,M)=>{let y=r.createShader(s);return Oe.push(y),r.shaderSource(y,M),r.compileShader(y),y},pr=s=>{if(m)return v.program(s);rt??(rt=hi(r.VERTEX_SHADER,`#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0.,1.);}`));let M=r.createProgram(),y=hi(r.FRAGMENT_SHADER,s);return r.attachShader(M,rt),r.attachShader(M,y),r.linkProgram(M),{program:M,locations:null,fragment:y}},jr=(s,M=!1)=>{if(s.locations)return!0;if(m)return v.linked(s,M);let{program:y,fragment:E}=s;if(!M&&qe&&!r.getProgramParameter(y,qe.COMPLETION_STATUS_KHR))return!1;if(!r.getProgramParameter(y,r.LINK_STATUS)){if(r.isContextLost())return!1;throw new Error(r.getShaderInfoLog(E)||r.getProgramInfoLog(y)||"Glyph field program failed to link.")}let k={};for(let S=r.getProgramParameter(y,r.ACTIVE_UNIFORMS)-1;S>=0;S--){let g=r.getActiveUniform(y,S).name.replace(/\[0\]$/,"");k[g]=r.getUniformLocation(y,g)}return s.locations=k,!0},Ua=(s=!1)=>{if(!H||!W)return!1;try{if(!jr(H,s))return!1}catch(M){if(!p.length)throw M;let y=p.map(E=>E.name).join(", ");return Ja([]),Yr(),zn(new Error(`Field effects (${y}) did not compile, so the field draws without them. ${M instanceof Error?M.message:String(M)}`)),!1}return jr(W,s)},on=s=>{let M=r.createTexture();return r.bindTexture(r.TEXTURE_2D,M),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MIN_FILTER,s),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MAG_FILTER,s===r.LINEAR_MIPMAP_LINEAR?r.LINEAR:s),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_WRAP_S,r.CLAMP_TO_EDGE),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_WRAP_T,r.CLAMP_TO_EDGE),M},Ba=()=>{ae&&(r.deleteTexture(ae.ink),r.deleteTexture(ae.under),r.deleteFramebuffer(ae.buffer),ae.glow&&r.deleteTexture(ae.glow),ae=null)},fi=()=>(function(s,M,y,E,k,S,g){if(s!=="fill"||!(k>0&&S>0))return[g.width,g.height];let R=M*E,I=R*y;return[k/Math.max(1,Math.floor(k/I+1e-6)),S/Math.max(1,Math.floor(S/R+1e-6))]})(i.cellFit,i.cellSize,i.cellAspect,te,oe,A,xe),Na=()=>!!i.fluid&&Ar(i)==="fluid",Oa=()=>{Ce?.release(),Ne=!1,Je.forEach(s=>r.deleteTexture(s)),be.forEach(s=>r.deleteFramebuffer(s)),Je=[],be=[]};function di(){N&&!m&&r.deleteProgram(N.program),N=pr((s=>`#version 300 es
precision highp float;
precision highp sampler2D;
uniform sampler2D uPrevious;
uniform vec2 uSize;
uniform float uAspect, uDt, uDecay, uEnergyDecay, uRadius, uSplat;
uniform vec2 uFrom, uTo, uForce;
out vec4 outColor;
${gl(s)}
float segment(vec2 p,vec2 a,vec2 b){vec2 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/max(dot(ba,ba),1e-8),0.,1.);return length(pa-ba*h);}
void main(){
  vec2 uv=gl_FragCoord.xy/uSize;
  vec4 here=decodeFluid(texture(uPrevious,uv));
  vec4 state=decodeFluid(texture(uPrevious,uv-uDt*here.xy*vec2(1./uAspect,1.)));
  state.xy*=exp(-uDt*uDecay);
  state.z*=exp(-uDt*uEnergyDecay);
  if(uSplat>.5){
    vec2 scale=vec2(uAspect,1.);
    float d=segment(uv*scale,uFrom*scale,uTo*scale);
    float g=exp(-d*d/(uRadius*uRadius));
    state.xy+=uForce*g;
    state.z=min(1.,state.z+g*min(1.,length(uForce)*.5+.08));
  }
  float speed=length(state.xy);
  if(speed>5.)state.xy*=5./speed;
  outColor=encodeFluid(state);
}`)(Fe)),m?Ce?.release():Ce?.dispose(),Ce=Fe?null:(function(s,M,y){let E={splat:M(Xs),curl:M(qs),vorticity:M(Hs),divergence:M(zs),fade:M(Ws),pressure:M(Vs),gradient:M(js),advect:M($s)},k=Object.values(E),S=0,g=0,R=[],I=[],ue=null,Y=null,F=q=>{let Xe=s.createTexture();s.bindTexture(s.TEXTURE_2D,Xe),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MIN_FILTER,q),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MAG_FILTER,q),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_S,s.CLAMP_TO_EDGE),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_T,s.CLAMP_TO_EDGE),s.texImage2D(s.TEXTURE_2D,0,s.RGBA16F,S,g,0,s.RGBA,s.HALF_FLOAT,null);let U=s.createFramebuffer();return s.bindFramebuffer(s.FRAMEBUFFER,U),s.framebufferTexture2D(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,Xe,0),s.checkFramebufferStatus(s.FRAMEBUFFER)!==s.FRAMEBUFFER_COMPLETE?(s.deleteFramebuffer(U),s.deleteTexture(Xe),null):(s.viewport(0,0,S,g),s.clearColor(0,0,0,1),s.clear(s.COLOR_BUFFER_BIT),{texture:Xe,buffer:U})},j=q=>{q&&(s.deleteTexture(q.texture),s.deleteFramebuffer(q.buffer))},ie=()=>{[...R,...I,ue,Y].forEach(j),R=[],I=[],ue=Y=null},re=(q,Xe)=>{let U=q.locations;return s.useProgram(q.program),s.bindFramebuffer(s.FRAMEBUFFER,Xe.buffer),s.uniform2f(U.uTexel,1/S,1/g),U},_e=(q,Xe,U,de)=>{s.activeTexture(s.TEXTURE0+U),s.bindTexture(s.TEXTURE_2D,de),s.uniform1i(q[Xe],U)},Re=()=>s.drawArrays(s.TRIANGLES,0,3),Ze=q=>{let Xe=q[0];q[0]=q[1],q[1]=Xe};return{resize(q,Xe){ie(),S=q,g=Xe;let U=[F(s.LINEAR),F(s.LINEAR),F(s.NEAREST),F(s.NEAREST),F(s.NEAREST),F(s.NEAREST)];return s.bindFramebuffer(s.FRAMEBUFFER,null),U.some(de=>!de)?(U.forEach(j),!1):(R=[U[0],U[1]],I=[U[2],U[3]],ue=U[4],Y=U[5],!0)},ready:()=>k.every(y),step(q,Xe){if(!R.length||!ue||!Y)return;let U;s.viewport(0,0,S,g),q&&(U=re(E.splat,R[1]),_e(U,"uVelocity",0,R[0].texture),s.uniform2f(U.uFrom,q.from[0],q.from[1]),s.uniform2f(U.uTo,q.to[0],q.to[1]),s.uniform2f(U.uForce,q.force[0],q.force[1]),s.uniform1f(U.uAspect,Xe.aspect),s.uniform1f(U.uRadius,Xe.radius),Re(),Ze(R)),Xe.curl>0&&(U=re(E.curl,Y),_e(U,"uVelocity",0,R[0].texture),Re(),U=re(E.vorticity,R[1]),_e(U,"uVelocity",0,R[0].texture),_e(U,"uCurl",1,Y.texture),s.uniform1f(U.uStrength,Xe.curl),s.uniform1f(U.uDt,Xe.dt),Re(),Ze(R)),U=re(E.divergence,ue),_e(U,"uVelocity",0,R[0].texture),Re(),U=re(E.fade,I[1]),_e(U,"uSource",0,I[0].texture),s.uniform1f(U.uAmount,.8),Re(),Ze(I);for(let de=0;de<20;de++)U=re(E.pressure,I[1]),_e(U,"uPressure",0,I[0].texture),_e(U,"uDivergence",1,ue.texture),Re(),Ze(I);U=re(E.gradient,R[1]),_e(U,"uPressure",0,I[0].texture),_e(U,"uVelocity",1,R[0].texture),Re(),Ze(R),U=re(E.advect,R[1]),_e(U,"uVelocity",0,R[0].texture),s.uniform1f(U.uDt,Xe.dt),s.uniform1f(U.uDissipation,Xe.dissipation),Re(),Ze(R),s.bindFramebuffer(s.FRAMEBUFFER,null)},get velocity(){return R[0]?.texture??null},get size(){return[S,g]},release:ie,dispose(){ie(),k.forEach(({program:q})=>s.deleteProgram(q))}}})(r,pr,s=>jr(s))}let mi=()=>{Oa();let s=i.fluid;if(!(s&&Na()&&oe&&A))return;N||di();let M=s.resolution,y=oe/A;if(et=y>=1?M:Math.max(8,Math.round(M*y)),at=y>=1?Math.max(8,Math.round(M/y)):M,Ne=!!Ce&&Ce.resize(et,at),Ne)return void(ft=0);let E=()=>{Oa();for(let k=0;k<2;k++){let S=on(r.LINEAR);r.texImage2D(r.TEXTURE_2D,0,Fe?r.RGBA8:r.RGBA16F,et,at,0,r.RGBA,Fe?r.UNSIGNED_BYTE:r.HALF_FLOAT,null);let g=r.createFramebuffer();r.bindFramebuffer(r.FRAMEBUFFER,g),r.framebufferTexture2D(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0,r.TEXTURE_2D,S,0),Je.push(S),be.push(g)}return r.checkFramebufferStatus(r.FRAMEBUFFER)===r.FRAMEBUFFER_COMPLETE};if(!E()){if(Fe)throw new Error("The glyph field could not allocate its fluid buffers.");Fe=!0,Yr(),di(),E()}for(let k of be)r.bindFramebuffer(r.FRAMEBUFFER,k),r.viewport(0,0,et,at),r.clearColor(Fe?.5:0,Fe?.5:0,0,1),r.clear(r.COLOR_BUFFER_BIT);r.bindFramebuffer(r.FRAMEBUFFER,null),ft=0},$r=-1,gr=!1,Ga=s=>s.post.bloom>0||s.post.scanlines>0||s.post.grain>0||s.post.chroma>0||s.post.curvature>0||s.post.vignette>0||s.post.glitch>0||s.post.dust>0||s.post.tintAmount>0&&!!s.post.tint;function Yr(){H&&!m&&r.deleteProgram(H.program),W&&!m&&r.deleteProgram(W.program),Ba(),H=pr(vl(Fe,p)),$r=Zn.indexOf(i.mark),gr=Ga(i),W=pr(To($r,gr)),(m?v.canCompileInParallel:qe)||Ua(!0)}let pi=()=>Bo(i,xe),Xa=()=>{Ye=!0,lt()},qa=()=>Dl(i,xe),Ha=()=>{if(He=An(i.charset).length,xe=ya(i.cellSize,i.cellAspect,te,He),Be=te,m){let y=qa();if(C?.key!==y){let E=C;C=v.atlas(y,za,Xa),v.releaseAtlas(E,Xa),Te=C.texture}return void(Ye=!0)}let{image:M}=za();r.bindTexture(r.TEXTURE_2D,Te),r.pixelStorei(r.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),r.texImage2D(r.TEXTURE_2D,0,r.RGBA8,r.RGBA,r.UNSIGNED_BYTE,M),typeof M.getContext=="function"&&(M.width=M.height=1),Ye=!0};function za(){return wc(i,xe,m)}let gi=typeof document>"u"?void 0:document.fonts,Wa=()=>{if(!gi?.load)return;let s=pi();gi.load(s,An(i.charset).join("")).then(()=>{if(!bt&&!vt&&pi()===s){if(Jr++,!m)return Ha(),void lt();C&&!C.final&&C.key===qa()&&v.paintAtlas(C,za)}},()=>{})},vi=s=>s.trim().replace(/^["']|["']$/g,"").toLowerCase(),Va=()=>{if(ot=[0,1],ea=!1,ge&&i.levels!=="none")try{let s=document.createElement("canvas");s.width=s.height=64;let M=s.getContext("2d",{willReadFrequently:!0});ge===ut&&(M.imageSmoothingQuality="medium"),M.drawImage(ge,0,0,64,64),ot=cl(M.getImageData(0,0,64,64).data)}catch{ot=[0,1]}},Pn=null,Kr=null,Wn=!1,wn=-1/0,Qr=new Uint8Array(0),Cn=null,ja=()=>{if(Wn=!1,xr=!1,!ge||i.scope==="all")return;let s=ct||1,M=Lt||1,y=Math.max(8,Math.round(s>=M?96:96*s/M)),E=Math.max(8,Math.round(M>=s?96:96*M/s));try{if(Cn??(Cn=document.createElement("canvas").getContext("2d",{willReadFrequently:!0})),!Cn)return;let k=Cn.canvas;k.width!==y||k.height!==E?(k.width=y,k.height=E):Cn.clearRect(0,0,y,E),Cn.drawImage(ge,0,0,y,E),xi(Cn.getImageData(0,0,y,E).data,y,E)}catch{return}},xi=(s,M,y)=>{if(Wn=!1,xr=!1,ge&&i.scope!=="all"&&(Kr=_l(s,M,y,null,Kr),Kr.key!=="none")){Qr.length!==M*y*4&&(Qr=new Uint8Array(M*y*4));for(let E=0;E<M*y;E++)Qr[4*E+3]=Math.round(255*Kr.subject[E]);Pn??(Pn=on(r.LINEAR)),r.bindTexture(r.TEXTURE_2D,Pn),r.pixelStorei(r.UNPACK_FLIP_Y_WEBGL,!1),r.pixelStorei(r.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),r.texImage2D(r.TEXTURE_2D,0,r.RGBA8,M,y,0,r.RGBA,r.UNSIGNED_BYTE,Qr),Wn=!0}},fn,En=null,$a="",Jr=0,Ya="",yi=null,Mi=null,bi=-1,Tn=!1,_n=null,vr={levels:!1,scope:!1},Zr=0,Ka=-1/0,ea=!1,xr=!1,wi=null,Ei=0,Ti=0,yr=()=>{if(!ge)return;let s=performance.now(),M=ge instanceof HTMLVideoElement||$;M&&fn===void 0&&(fn=(function(g){if(!g.getExtension("EXT_color_buffer_float")||!g.getExtension("EXT_float_blend"))return null;let R=(Z,De=`#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0.,1.);}`)=>{let Ae=(xt,Rt)=>{let $t=g.createShader(xt);return g.shaderSource($t,Rt),g.compileShader($t),$t},ye=g.createProgram(),Qe=Ae(g.VERTEX_SHADER,De),st=Ae(g.FRAGMENT_SHADER,Z);if(g.attachShader(ye,Qe),g.attachShader(ye,st),g.linkProgram(ye),g.deleteShader(Qe),g.deleteShader(st),!g.getProgramParameter(ye,g.LINK_STATUS))return g.deleteProgram(ye),null;let ht=new Map;return{program:ye,at:xt=>(ht.has(xt)||ht.set(xt,g.getUniformLocation(ye,xt)),ht.get(xt))}},I=mo.get(g);I||mo.set(g,I=new Map);let ue=I,Y=(Z,De)=>{let Ae=ue.get(Z);if(Ae)return Ae;let ye=De();if(!ye)throw new Error("The glyph field could not build its GPU measure.");return ue.set(Z,ye),ye},F=[],j=(Z,De,Ae,ye)=>{let Qe=g.createTexture(),st=g.createFramebuffer();g.bindTexture(g.TEXTURE_2D,Qe);for(let[xt,Rt]of[[g.TEXTURE_MIN_FILTER,ye],[g.TEXTURE_MAG_FILTER,ye],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,xt,Rt);let ht={texture:Qe,buffer:st,width:0,height:0,format:Z,type:De,base:Ae};return F.push(ht),ht},ie=(Z,De,Ae)=>{let ye=Z;Z.width===De&&Z.height===Ae||(Z.width=De,Z.height=Ae,g.bindTexture(g.TEXTURE_2D,Z.texture),g.texImage2D(g.TEXTURE_2D,0,ye.format,De,Ae,0,ye.base,ye.type,null),g.bindFramebuffer(g.FRAMEBUFFER,Z.buffer),g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,Z.texture,0))},re=null,_e=null,Re=null,Ze=null,q=null,Xe=null,U=g.createVertexArray(),de=(Z,De)=>{g.bindFramebuffer(g.FRAMEBUFFER,De.buffer),g.viewport(0,0,De.width,De.height),g.useProgram(Z.program)},K=(Z,De,Ae)=>{g.activeTexture(g.TEXTURE11),g.bindTexture(g.TEXTURE_2D,Z),g.uniform1i(De.at(Ae),11)};return{get levels(){return _e?.texture??null},get scope(){return Xe?.texture??null},measureLevels(Z,De,Ae){let ye=fo(De,Ae,128),Qe=Y("histogram",()=>R(`#version 300 es
precision highp float;
out vec4 o;
void main(){ o=vec4(1.); }`,`#version 300 es
precision highp float;
precision highp int;
uniform sampler2D uSource;
uniform int uLevel, uWidth;
void main(){
  vec4 c=texelFetch(uSource,ivec2(gl_VertexID%uWidth,gl_VertexID/uWidth),uLevel);
  float bin=floor(dot(c.rgb,vec3(.2126,.7152,.0722))*255.+.5);
  gl_Position=c.a*255.<8.?vec4(2.,2.,0.,1.):vec4((bin+.5)/128.-1.,0.,0.,1.);
  gl_PointSize=1.;
}`)),st=Y("levels",()=>R(`#version 300 es
precision highp float;
uniform sampler2D uHistogram;
out vec4 o;
void main(){
  float count=0.;
  for(int v=0;v<256;v++)count+=texelFetch(uHistogram,ivec2(v,0),0).r;
  if(count<.5){o=vec4(0.,1.,0.,1.);return;}
  float low=1.,high=1.,seen=0.;bool lowFound=false;
  for(int v=0;v<256;v++){
    seen+=texelFetch(uHistogram,ivec2(v,0),0).r;
    if(!lowFound&&seen>=count*.02){low=float(v)/255.;lowFound=true;}
    if(seen>=count*.98){high=float(v)/255.;break;}
  }
  o=high-low<.08?vec4(0.,1.,0.,1.):vec4(low,high,0.,1.);
}`));re??(re=j(g.R32F,g.FLOAT,g.RED,g.NEAREST)),_e??(_e=j(g.RGBA32F,g.FLOAT,g.RGBA,g.NEAREST)),ie(re,256,1),ie(_e,1,1),de(Qe,re),g.clearColor(0,0,0,0),g.clear(g.COLOR_BUFFER_BIT),K(Z,Qe,"uSource"),g.uniform1i(Qe.at("uLevel"),ye.level),g.uniform1i(Qe.at("uWidth"),ye.width),g.enable(g.BLEND),g.blendFunc(g.ONE,g.ONE),g.bindVertexArray(U),g.drawArrays(g.POINTS,0,ye.width*ye.height),g.disable(g.BLEND),de(st,_e),K(re.texture,st,"uHistogram"),g.drawArrays(g.TRIANGLES,0,3)},measureScope(Z,De,Ae){let ye=fo(De,Ae,128),Qe=Math.min(128,ye.width),st=Math.min(128,ye.height),ht=Y("stats",()=>R(Ys)),xt=Y("subject",()=>R(Ks)),Rt=Y("blur",()=>R(`#version 300 es
precision highp float;
precision highp int;
uniform sampler2D uImage;
uniform ivec2 uStep;
uniform int uRadius;
out vec4 o;
void main(){
  ivec2 at=ivec2(gl_FragCoord.xy),last=textureSize(uImage,0)-1;
  float sum=0.,total=0.;
  for(int k=-16;k<=16;k++){
    if(k<-2*uRadius||k>2*uRadius)continue;
    float w=float(2*uRadius+1-abs(k));
    sum+=texelFetch(uImage,clamp(at+uStep*k,ivec2(0),last),0).a*w;total+=w;
  }
  o=vec4(texelFetch(uImage,at,0).r,0.,0.,sum/total);
}`));Re??(Re=j(g.RGBA32F,g.FLOAT,g.RGBA,g.NEAREST)),Ze??(Ze=j(g.RGBA8,g.UNSIGNED_BYTE,g.RGBA,g.NEAREST)),q??(q=j(g.RGBA8,g.UNSIGNED_BYTE,g.RGBA,g.NEAREST)),Xe??(Xe=j(g.RGBA8,g.UNSIGNED_BYTE,g.RGBA,g.LINEAR)),ie(Re,1,1),ie(Ze,Qe,st),ie(q,Qe,st),ie(Xe,Qe,st),g.bindVertexArray(U),de(ht,Re),K(Z,ht,"uSource"),g.uniform1i(ht.at("uLevel"),ye.level),g.uniform2i(ht.at("uSize"),Qe,st),g.drawArrays(g.TRIANGLES,0,3),de(xt,Ze),K(Z,xt,"uSource"),g.uniform1i(xt.at("uLevel"),ye.level),g.activeTexture(g.TEXTURE12),g.bindTexture(g.TEXTURE_2D,Re.texture),g.uniform1i(xt.at("uStats"),12),g.drawArrays(g.TRIANGLES,0,3);let $t=Math.min(8,Math.max(1,Math.round(.02*Math.min(Qe,st))));de(Rt,q),K(Ze.texture,Rt,"uImage"),g.uniform2i(Rt.at("uStep"),1,0),g.uniform1i(Rt.at("uRadius"),$t),g.drawArrays(g.TRIANGLES,0,3),de(Rt,Xe),K(q.texture,Rt,"uImage"),g.uniform2i(Rt.at("uStep"),0,1),g.drawArrays(g.TRIANGLES,0,3)},dispose(){for(let Z of F)g.deleteTexture(Z.texture),g.deleteFramebuffer(Z.buffer);U&&g.deleteVertexArray(U),F.length=0,re=_e=Re=Ze=q=Xe=null}}})(r));let y=M&&!!fn;M&&!y&&(()=>{let g=_n?.poll();g&&(vr.levels&&i.levels!=="none"&&(ot=cl(g.data)),vr.scope&&xi(g.data,g.width,g.height),(vr.levels||vr.scope)&&(Ye=!0))})(),Zr++;let E=Zr-Ka>=8,k=M&&Pt!==-1/0?s-Pt>1500&&E&&i.levels!=="none"?"later":null:"now",S=M&&wn!==-1/0?s-wn>160&&E&&i.scope!=="all"&&i.hover!=="none"?"later":null:"now";y||k!=="now"||(Va(),Pt=s),y||S!=="now"||(ja(),wn=s),r.bindTexture(r.TEXTURE_2D,T),r.pixelStorei(r.UNPACK_FLIP_Y_WEBGL,!1),r.pixelStorei(r.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1);try{let g=ge,R=g.videoWidth||g.naturalWidth||g.width,I=g.videoHeight||g.naturalHeight||g.height;if(wi===T&&Ei===R&&Ti===I&&R&&I?r.texSubImage2D(r.TEXTURE_2D,0,0,0,r.RGBA,r.UNSIGNED_BYTE,ge):(r.texImage2D(r.TEXTURE_2D,0,r.RGBA8,r.RGBA,r.UNSIGNED_BYTE,ge),wi=T,Ei=R,Ti=I),M?Tn=!0:(r.generateMipmap(r.TEXTURE_2D),Tn=!1),Nt=R*I*4*4/3,y){let F=!!k&&i.levels!=="none",j=!!S&&i.scope!=="all"&&i.hover!=="none";return(F||j)&&(Tn&&(r.generateMipmap(r.TEXTURE_2D),Tn=!1),F&&(fn.measureLevels(T,R,I),ea=!0),j&&(fn.measureScope(T,R,I),xr=!0,Wn=!0),Ka=Zr,Ye=!0),k&&(Pt=s),void(S&&(wn=s))}let ue=k==="later",Y=S==="later";!ue&&!Y||_n?.pending||(_n??(_n=(function(F){let j=null,ie=null,re=null,_e=0,Re=0,Ze=0,q=!1,Xe=null,U=-1;return{get pending(){return!!re},request(de,K,Z,De){if(re||q||!K||!Z)return!1;let Ae=fo(K,Z,De);try{j??(j=F.createFramebuffer()),ie??(ie=F.createBuffer());let ye=F.getParameter(F.FRAMEBUFFER_BINDING);if(F.bindFramebuffer(F.FRAMEBUFFER,j),F.framebufferTexture2D(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,de,Ae.level),Xe!==de||U!==Ae.level){if(F.checkFramebufferStatus(F.FRAMEBUFFER)!==F.FRAMEBUFFER_COMPLETE)return F.bindFramebuffer(F.FRAMEBUFFER,ye),q=!0,!1;Xe=de,U=Ae.level}let Qe=Ae.width*Ae.height*4;return F.bindBuffer(F.PIXEL_PACK_BUFFER,ie),Qe!==_e&&(F.bufferData(F.PIXEL_PACK_BUFFER,Qe,F.STREAM_READ),_e=Qe),F.pixelStorei(F.PACK_ALIGNMENT,4),F.readPixels(0,0,Ae.width,Ae.height,F.RGBA,F.UNSIGNED_BYTE,0),F.bindBuffer(F.PIXEL_PACK_BUFFER,null),F.framebufferTexture2D(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,null,0),F.bindFramebuffer(F.FRAMEBUFFER,ye),re=F.fenceSync(F.SYNC_GPU_COMMANDS_COMPLETE,0),F.flush(),Re=Ae.width,Ze=Ae.height,!!re}catch{return q=!0,!1}},poll(){if(!re)return null;let de=F.clientWaitSync(re,0,0);if(de!==F.ALREADY_SIGNALED&&de!==F.CONDITION_SATISFIED)return de===F.WAIT_FAILED&&(F.deleteSync(re),re=null,q=!0),null;F.deleteSync(re),re=null;let K=new Uint8Array(Re*Ze*4);return F.bindBuffer(F.PIXEL_PACK_BUFFER,ie),F.getBufferSubData(F.PIXEL_PACK_BUFFER,0,K),F.bindBuffer(F.PIXEL_PACK_BUFFER,null),{data:K,width:Re,height:Ze}},dispose(){re&&F.deleteSync(re),j&&F.deleteFramebuffer(j),ie&&F.deleteBuffer(ie),re=j=ie=null}}})(r)),Tn&&(r.generateMipmap(r.TEXTURE_2D),Tn=!1),_n.request(T,R,I,128)?(vr={levels:ue,scope:Y},Ka=Zr,ue&&(Pt=s),Y&&(wn=s)):(ue&&(Va(),Pt=s),Y&&(ja(),wn=s)))}catch(g){zn(g)}},ki=()=>{_n=null,En=null,$a="",Fe=!r.getExtension("EXT_color_buffer_float")&&!r.getExtension("EXT_color_buffer_half_float"),Yr(),pe=m?v.vertexArray():r.createVertexArray(),m||(Te=on(r.NEAREST)),T=on(r.LINEAR_MIPMAP_LINEAR),r.bindTexture(r.TEXTURE_2D,T),r.texImage2D(r.TEXTURE_2D,0,r.RGBA8,1,1,0,r.RGBA,r.UNSIGNED_BYTE,new Uint8Array([0,0,0,255])),r.generateMipmap(r.TEXTURE_2D),oe=A=0,Be=0,Dn(),Wa(),ge&&yr()};function Dn(){let s=e.clientWidth||e.clientHeight?{width:e.clientWidth,height:e.clientHeight}:e.getBoundingClientRect();Ct=!s.width||!s.height;let M=Il(i,s.width,s.height,ce().scale),y=Math.max(1,Math.round(s.width*M)),E=Math.max(1,Math.round(s.height*M));if(y===oe&&E===A&&M===te)return!1;let k=!oe||Math.abs(y/E-oe/A)>.01;return te=M,oe=y,A=E,e.width=oe,e.height=A,Be!==te&&Ha(),(k||Na()&&!Je.length&&!Ne)&&mi(),Ye=!0,!0}let Ri=null,ta=new Float32Array(18),Mr=[0,0,0],Ai=[1,1,1],Fi=[0,0,0,0],ln=sl(1,1,1,1,"cover"),Si=null,Li=0,Pi=0,Ci=0,_i=0,Di=()=>{Ri!==i&&(Ri=i,Mr=Rr(i.ink),Ai=Rr(i.highlight==="auto"?"#ffffff":i.highlight),Fi=i.background==="transparent"?[0,0,0,0]:[...Rr(i.background),1],ta.fill(0),i.ramp.forEach((U,de)=>ta.set(Rr(U),3*de))),Si===i&&Li===oe&&Pi===A&&Ci===ct&&_i===Lt||(Si=i,Li=oe,Pi=A,Ci=ct,_i=Lt,ln=sl(oe,A,ct||1,Lt||1,i.fit,i.focus)),m?v.begin(oe,A):B.begin();let s=i.fluid,M=ge&&qt?xe.height/A*qt*ln.scale[1]:1,y=i.sample==="point"?0:Math.max(0,Math.log2(Math.max(1,M))-.5);Tn&&ge&&(y>0||i.backdrop>0)&&(r.activeTexture(r.TEXTURE0),r.bindTexture(r.TEXTURE_2D,T),r.generateMipmap(r.TEXTURE_2D),Tn=!1);let E=(()=>{let[U,de]=fi(),K=Math.ceil(oe/U-1e-4),Z=Math.ceil(A/de-1e-4),De=i.post.bloom>0;if(ae&&ae.columns===K&&ae.rows===Z&&!!ae.glow===De)return ae;Ba();let Ae=()=>{let xt=on(r.NEAREST);return r.texStorage2D(r.TEXTURE_2D,1,Fe?r.RGBA8:r.RGBA16F,K,Z),xt},ye=Ae(),Qe=Ae(),st=r.createFramebuffer();r.bindFramebuffer(r.FRAMEBUFFER,st),r.framebufferTexture2D(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0,r.TEXTURE_2D,ye,0),r.framebufferTexture2D(r.FRAMEBUFFER,r.COLOR_ATTACHMENT1,r.TEXTURE_2D,Qe,0);let ht=null;return De&&(ht=on(r.LINEAR_MIPMAP_LINEAR),r.texStorage2D(r.TEXTURE_2D,Math.floor(Math.log2(Math.max(K,Z)))+1,r.RGBA8,K,Z),r.bindFramebuffer(r.FRAMEBUFFER,st),r.framebufferTexture2D(r.FRAMEBUFFER,r.COLOR_ATTACHMENT2,r.TEXTURE_2D,ht,0)),r.drawBuffers(ht?[r.COLOR_ATTACHMENT0,r.COLOR_ATTACHMENT1,r.COLOR_ATTACHMENT2]:[r.COLOR_ATTACHMENT0,r.COLOR_ATTACHMENT1]),ae={ink:ye,under:Qe,glow:ht,buffer:st,columns:K,rows:Z}})(),k=H.locations,S=W.locations,g=Ar(i),R=!Zt();r.bindFramebuffer(r.FRAMEBUFFER,E.buffer),r.viewport(0,0,E.columns,E.rows),r.useProgram(H.program),r.activeTexture(r.TEXTURE0),r.bindTexture(r.TEXTURE_2D,T),It(r,k.uSource,0),r.activeTexture(r.TEXTURE2),r.bindTexture(r.TEXTURE_2D,(Ne?Ce?.velocity:Je[ft])??T),It(r,k.uFluid,2),r.activeTexture(r.TEXTURE3),r.bindTexture(r.TEXTURE_2D,Ke??T),It(r,k.uTrailMap,3),r.activeTexture(r.TEXTURE6),r.bindTexture(r.TEXTURE_2D,(xr?fn?.scope:Pn)??T),It(r,k.uScope,6);let I=ea&&ge&&i.levels==="auto"?fn?.levels??null:null;r.activeTexture(r.TEXTURE11),r.bindTexture(r.TEXTURE_2D,I??T),It(r,k.uLevelMap,11),Ue(r,k.uLevelsFromMap,I?1:0),r.activeTexture(r.TEXTURE7),r.bindTexture(r.TEXTURE_2D,kt??T),It(r,k.uTapMap,7),Ue(r,k.uTapOn,Mt&&ge&&Kt?1:0),Ue(r,k.uScopeMode,Wn&&i.scope!=="all"?i.scope==="subject"?1:2:0),Ue(r,k.uFluidMode,Ne?1:0),It(r,k.uHoverMode,g==="fluid"?1:g==="lantern"?2:g==="trail"&&mt?3:g==="loupe"?4:g==="reveal"?5:0),Ue(r,k.uTrailAmount,i.trail.strength),((U,de,K,Z,De)=>{de&&Fn(de,Ir(K,Z,De))&&U.uniform3f(de,K,Z,De)})(r,k.uLight,Me.at?.[0]??-1,Me.at?.[1]??-1,je(g)?Me.strength:0),Fr(r,k.uTrail,$e),Ue(r,k.uLightRadius,i.lantern.radius),Ue(r,k.uLightGain,i.lantern.strength),Ue(r,k.uClock,performance.now()/1e3),Ue(r,k.uFlicker,R?1:0),Vt(r,k.uFluidTexel,1/Math.max(1,et),1/Math.max(1,at)),Vt(r,k.uResolution,oe,A);let[ue,Y]=fi();var F;Vt(r,k.uCell,ue,Y),Ue(r,k.uCount,He),Ue(r,k.uBlend,i.blend==="on"||He<=9&&(i.blend==="coarse"||i.blend==="auto"&&Kt)?1:0),cn(r,k.uSourceMap,ln.scale[0],ln.scale[1],ln.offset[0],ln.offset[1]),It(r,k.uScene,ge?0:(F=i.scene,Os[F]??3)),It(r,k.uMark,Zn.indexOf(i.mark)),Ue(r,k.uOrder,i.glyphOrder==="text"?1:i.glyphOrder==="scatter"&&i.mark==="glyph"?2:0);let j=i.sample==="shape"&&!!ge&&i.mark==="glyph"&&i.glyphOrder!=="text"&&i.glyphOrder!=="scatter"&&xe.height>=8;if(j&&(yi===i&&Mi===xe&&bi===Jr||(yi=i,Mi=xe,bi=Jr,Ya=`${qa()}|${Jr}`),$a!==Ya||!En)){$a=Ya;let U=Ec(i);r.activeTexture(r.TEXTURE9),En??(En=on(r.NEAREST)),r.bindTexture(r.TEXTURE_2D,En),r.pixelStorei(r.UNPACK_ALIGNMENT,1),r.texImage2D(r.TEXTURE_2D,0,r.R8,16,Math.max(1,U.length/16),0,r.RED,r.UNSIGNED_BYTE,U),r.pixelStorei(r.UNPACK_ALIGNMENT,4)}r.activeTexture(r.TEXTURE9),r.bindTexture(r.TEXTURE_2D,j&&En||T),It(r,k.uShapes,9),Ue(r,k.uShapeOn,j?1:0),Ue(r,k.uShapeLod,Math.max(0,Math.log2(Math.max(1,M/5))-.5)),Ue(r,k.uShapeTone,20),Ue(r,k.uShapeWindow,3),Ue(r,k.uShapeGate,.15);let ie=i.glyphOrder==="text"&&i.textRepeat==="row"?(function(U){let de=An(U),K=[];for(let Z=0;Z<de.length&&K.length<16;){if(!de[Z].trim()){Z++;continue}let De=Z;for(;Z<de.length&&de[Z].trim();)Z++;K.push(De,Z-De)}return K})(i.charset):[];Ut.fill(0),Ut.set(ie),((U,de,K)=>{de&&Fn(de,K)&&U.uniform2fv(de,K)})(r,k.uWords,Ut),Ue(r,k.uWordCount,ie.length/2),Ue(r,k.uScale,i.scale);let re=i.clear;cn(r,k.uClear,re?re.x:0,re?re.y:0,re?re.width:0,re?re.height:0),Ue(r,k.uClearFeather,re?re.feather:.1),Ue(r,k.uClearShape,re&&re.shape==="rect"?1:0),Ue(r,k.uClearPointer,re?re.pointer??0:0),r.activeTexture(r.TEXTURE8),r.bindTexture(r.TEXTURE_2D,ve??T),It(r,k.uClearMap,8);let _e=z&&!!c&&!!ve;Ue(r,k.uClearMapOn,_e?Math.min(1,Math.max(0,c.strength??.85)):0),Ue(r,k.uClearBend,_e?.035*Math.min(1,Math.max(0,c.bend??.5)):0),Vt(r,k.uClearTexel,1/Math.max(1,O),1/Math.max(1,V));let Re=performance.now();he.fill(0);for(let U=0;U<X.length;U++){let de=X[U],K=4*U;he[K]=de.x,he[K+1]=de.y,he[K+2]=(Re-de.born)/1e3,he[K+3]=de.strength}var Ze;bo(r,k.uPulse,he),Fr(r,k.uInk,Mr),Fr(r,k.uRamp,ta),Ue(r,k.uRampCount,i.color==="source"?0:i.ramp.length),Fr(r,k.uHighlight,Ai),Ue(r,k.uHighlightAuto,i.highlight==="auto"?1:0),bo(r,k.uBackground,Fi),Ue(r,k.uBrightness,i.brightness),Ue(r,k.uContrast,i.contrast),Ue(r,k.uGamma,i.gamma),Ue(r,k.uInvert,i.invert?1:0),Ue(r,k.uVignette,i.vignette),Ue(r,k.uSourceColor,i.color==="source"?1:0),Ue(r,k.uRefraction,s?s.refraction*(R?1:.25):0),Ue(r,k.uGlow,s?s.glow:0),Ue(r,k.uTime,_t),Ue(r,k.uDrift,R?i.drift:0),Ue(r,k.uFluidOn,s&&g==="fluid"&&(Je.length||Ne)?1:0),Ue(r,k.uLod,y),Ue(r,k.uSaturation,i.saturation),Ue(r,k.uShade,i.shade),Ue(r,k.uBackdrop,ge?i.backdrop:0),Vt(r,k.uLevels,ge&&i.levels==="auto"?ot[0]:0,ge&&i.levels==="auto"?ot[1]:1),p.length&&(Ze=H.locations,bo(r,Ze.uFx,(function(U,de=new Float32Array(32)){return de.fill(0),U.slice(0,4).forEach((K,Z)=>{Eo(K).forEach((De,Ae)=>{de[8*Z+Ae]=K.params[De]})}),de})(p,D.data)),cn(r,Ze.uFxPointer,D.at[0],D.at[1],D.presence,Zt()?0:1),Ue(r,Ze.uFxTime,_t)),r.bindVertexArray(pe),r.drawArrays(r.TRIANGLES,0,3),E.glow&&(r.activeTexture(r.TEXTURE10),r.bindTexture(r.TEXTURE_2D,E.glow),r.generateMipmap(r.TEXTURE_2D)),r.bindFramebuffer(r.FRAMEBUFFER,null),r.viewport(0,0,oe,A),r.useProgram(W.program),r.activeTexture(r.TEXTURE1),r.bindTexture(r.TEXTURE_2D,Te),It(r,S.uAtlas,1),r.activeTexture(r.TEXTURE4),r.bindTexture(r.TEXTURE_2D,E.ink),It(r,S.uCells,4),r.activeTexture(r.TEXTURE5),r.bindTexture(r.TEXTURE_2D,E.under),It(r,S.uUnder,5),Vt(r,S.uResolution,oe,A),Vt(r,S.uCell,xe.width,xe.height),Vt(r,S.uPitch,ue,Y),Ue(r,S.uColumns,xe.columns),Ue(r,S.uDotScale,i.dotScale),Vt(r,S.uDir,Math.cos(i.markAngle*Math.PI/180),Math.sin(i.markAngle*Math.PI/180)),It(r,S.uMark,Zn.indexOf(i.mark)),cn(r,S.uLine,i.linePitch,i.lineWeight,i.sparkle,0),cn(r,S.uInlay,i.accents,i.shuffle,Math.floor(7*_t),Uo(i.charset).length),Ue(r,S.uSourceColor,i.color==="source"?1:0),Fr(r,S.uRamp,ta),Ue(r,S.uRampCount,i.color==="source"?0:i.ramp.length),cn(r,S.uFade,Mr[0],Mr[1],Mr[2],i.mark==="inlay"||i.glyphOrder!=="tone"&&i.mark==="glyph"?1:0);let q=i.post;r.activeTexture(r.TEXTURE10),r.bindTexture(r.TEXTURE_2D,E.glow??T),It(r,S.uGlow,10),cn(r,S.uPost,E.glow?q.bloom:0,q.bloomRadius,q.scanlines,q.grain),cn(r,S.uPost2,q.chroma,q.curvature,_t,2);let Xe=q.tint?Rr(q.tint):null;cn(r,S.uPost3,q.vignette,q.glitch,q.dust,Xe?q.tintAmount:0),cn(r,S.uTint,Xe?.[0]??0,Xe?.[1]??0,Xe?.[2]??0,["color","multiply","screen","overlay"].indexOf(q.tintBlend)),r.drawArrays(r.TRIANGLES,0,3),m&&v.present(d,oe,A)},Qa=typeof document<"u"&&document.hidden,Ii=()=>!bt&&!vt&&!Ht&&!Ct&&(zt&&!tr(e)||hn)&&!Qa;function Ja(s){_.forEach(y=>y()),p=s.slice(0,4);let M=()=>{Ye=!0,lt()};_=p.map(y=>y.subscribe(M)),p.length||(D.target=null,D.presence=0)}Ja(p);let Ui=()=>{Ye=!0,lt()},na=s=>{if(gt=!1,!Ii())return void(zt&&!hn&&!bt&&tr(e)&&xa(e,Ui));let M=performance.now(),y=(s-At)/1e3,E=Math.min(1/30,Math.max(1/480,y));At=s,le=.9*le+.1*Math.min(y,.25),ne=le>1/24?ne+1:0;try{ce().overloaded&&L<2&&ne>10&&(L=2),ne>45&&L<2&&ce().atMinimum&&(ne=0,L++,L===1&&te>1?(i={...i,maxPixelRatio:1},Dn()):L=2);let k=Ua(),S=!dt&&(!(L>=2)||ge instanceof HTMLVideoElement)&&(!(!(ge instanceof HTMLVideoElement)||ge.paused||ge.ended)||!Zt()&&(!ge&&i.scene!=="none"||i.drift>0||i.post.grain>0||i.post.glitch>0||i.post.dust>0||p.some(I=>I.animate)));S&&(_t+=E*i.speed),!$||!ge||ge instanceof HTMLVideoElement||dt||(yr(),Ye=!0),ge instanceof HTMLVideoElement&&ge.readyState>=2&&nt&&(nt=!("requestVideoFrameCallback"in ge),yr(),yt++,Ye=!0);let g=Ar(i),R=g==="fluid"&&(me!==null||s<dr);if(R?((I,ue)=>{let Y=i.fluid;if(!Y||!be.length&&!Ne||(Ne?!Ce?.ready():!N||!jr(N)))return;let F=oe/A,j=me;if(me=null,Ne&&Ce){let Re=5200*Y.force*(Zt()?.35:1);return j&&(dr=ue+1e3*Math.min(9,6/Math.max(.3,Y.dissipation))),void Ce.step(j?{from:j.from,to:j.to,force:[(j.to[0]-j.from[0])*Re,(j.to[1]-j.from[1])*Re]}:null,{dt:Math.min(I,1/60),radius:1.1*Y.radius,curl:Y.curl,dissipation:Y.dissipation,aspect:F})}let ie=0,re=0;if(j){let Re=(Zt()?1:3)*Y.force;ie=(j.to[0]-j.from[0])*F*Re*4,re=(j.to[1]-j.from[1])*Re*4,dr=ue+7/Math.min(Y.dissipation,1.1*Y.dissipation)*1e3}let _e=N.locations;r.bindFramebuffer(r.FRAMEBUFFER,be[1-ft]),r.viewport(0,0,et,at),r.useProgram(N.program),r.activeTexture(r.TEXTURE0),r.bindTexture(r.TEXTURE_2D,Je[ft]),It(r,_e.uPrevious,0),Vt(r,_e.uSize,et,at),Ue(r,_e.uAspect,F),Ue(r,_e.uDt,I),Ue(r,_e.uDecay,Y.dissipation),Ue(r,_e.uEnergyDecay,1.1*Y.dissipation),Ue(r,_e.uRadius,Y.radius),Ue(r,_e.uSplat,j?1:0),Vt(r,_e.uFrom,j?.from[0]??0,j?.from[1]??0),Vt(r,_e.uTo,j?.to[0]??0,j?.to[1]??0),Vt(r,_e.uForce,ie,re),r.drawArrays(r.TRIANGLES,0,3),ft=1-ft})(E,s):me=null,je(g)&&(R=((I,ue)=>{let Y=i.lantern,F=Me.target;if(F){let ie=Me.at;if(ie)if(Zt())ie[0]=F[0],ie[1]=F[1];else{let Re=1-Math.exp(-Y.follow*I);ie[0]+=(F[0]-ie[0])*Re,ie[1]+=(F[1]-ie[1])*Re}else Me.at=[F[0],F[1]];let re=Me.at,_e=Me.trail[Me.trail.length-1];Y.trail>0&&(!_e||ue-_e.born>28&&Math.hypot(re[0]-_e.x,re[1]-_e.y)>.004)&&(Me.trail.push({x:re[0],y:re[1],born:ue}),Me.trail.length>12&&Me.trail.shift())}Me.strength+=((F?1:0)-Me.strength)*(1-Math.exp(-I*(F?9:5)));let j=Me.trail;for(let ie=j.length-1;ie>=0;ie--)Y.trail>0&&ue-j[ie].born<4e3*Y.trail||j.splice(ie,1);$e.fill(0);for(let ie=0;ie<j.length;ie++){let re=j[ie];$e[3*ie]=re.x,$e[3*ie+1]=re.y,$e[3*ie+2]=.55*Math.exp(-(ue-re.born)/1e3/Math.max(.01,Y.trail))}return Me.strength>.003||j.length>0})(E,s)||R),g==="trail"){let I=!!Ve?.active;R=(ue=>{let Y=Q();return!(!Y||!Y.active||(Y.step(ue),r.bindTexture(r.TEXTURE_2D,Ke),r.texSubImage2D(r.TEXTURE_2D,0,0,0,Y.width,Y.height,r.RGBA,r.UNSIGNED_BYTE,Y.pixels),mt=!0,0))})(E)||R,I&&!Ve?.active&&(Ye=!0)}if((tt?.live||Mt)&&(R=fr(E)||R,Mt||(Ye=!0)),p.length&&(function(I){let ue=D.target&&!dt?1:0,Y=!1;if(D.target){D.presence===0&&(D.at=[...D.target]);let F=1-Math.exp(-I/.035),j=D.target[0]-D.at[0],ie=D.target[1]-D.at[1];Math.abs(j)+Math.abs(ie)>1e-4&&(D.at=[D.at[0]+j*F,D.at[1]+ie*F],Y=!0)}if(D.presence!==ue){let F=I/.15;D.presence=ue>D.presence?Math.min(ue,D.presence+F):Math.max(ue,D.presence-F),Y=!0}return Y})(E)&&(R=!0),X.length){for(let I=X.length-1;I>=0;I--)s-X[I].born>=2400&&X.splice(I,1);R=!0,X.length||(Ye=!0)}c&&Le(),k&&(R||Ye||S&&s-Tt>=Jt*Ao())&&(Di(),Tt=s,Ye=!1,!hn||Qt&&!ge||(hn=!1,Ln())),(S||R||me||!k||$&&ge&&!dt)&&(gt=!0,Bn(na)),B&&!vt&&B.end(s,performance.now()-M)}catch(k){Ht=!0,zn(k)}};function lt(){!gt&&Ii()&&(At=performance.now(),gt=!0,Bn(na))}let Za=(s,M)=>{let y=e.getBoundingClientRect();if(!y.width||!y.height)return null;let E=(s-y.left)/y.width,k=(M-y.top)/y.height;return E<-.05||E>1.05||k<-.05||k>1.05?null:[E,1-k]},eo=s=>{p.length&&!dt&&(D.target=s?[s[0],1-s[1]]:null,lt());let M=Ar(i);if(M==="none"||dt)return se=null,void(Me.target=null);if(je(M))return Me.target=s?[s[0],1-s[1]]:null,se=null,void lt();if(M==="trail"){let y=Q();return y?(s?y.move(s[0],1-s[1],i.trail.radius,performance.now()):y.leave(),se=null,void lt()):void 0}s?(se&&(me=me?{from:me.from,to:s}:{from:se,to:s}),se=s,lt()):se=null},Bi=n.interactionTarget??window,Ni={target:Bi,move:s=>{s.type==="pointerdown"&&(function(y){if(i.tap==="none"||!ge||!Kt||dt||bt||Zt()||y.button!==0||typeof Element<"u"&&y.target instanceof Element&&y.target.closest("button, a, input, select, summary, textarea, label"))return;let E=Za(y.clientX,y.clientY);!E||E[0]<0||E[0]>1||E[1]<0||E[1]>1||(i.tap==="surface"?Hn(E[0],1-E[1],1):(X=[...X,{x:E[0],y:1-E[1],born:performance.now(),strength:1}].slice(-4),lt()))})(s);let M=Za(s.clientX,s.clientY);Bi===window&&(Ni.inside=!!M),eo(M)},leave:()=>{se=null,Ve?.leave(),D.target&&(D.target=null,lt()),Me.target&&(Me.target=null,lt())},near:()=>zt},kn=[Co(Ni)],to=()=>{let s=Dn();ke(),c&&(fe=!0,Ye=!0),(s||Ye)&&lt()},no=l?pa(l.element,to):()=>{};kn.push(pa(e,to),()=>no()),kn.push(Rl(e,"25% 0px",s=>{zt=s.isIntersecting,zt&&(Ye=!0,lt())})),kn.push(ba(()=>{Qa=document.hidden,Qa||(Ye=!0,lt())})),kn.push(wa(()=>{Vr=!!mr?.matches,Ye=!0,lt()})),kn.push(rr(Po,s=>{let M=s.fontfaces??[],y=i.font.split(",").map(vi);M.some(E=>y.includes(vi(E.family)))&&Wa()})),kn.push(Do(()=>{zt&&(Ye=!0,lt())})),ze(),kn.push(()=>{c=null,ze()});let ro=s=>{s?.preventDefault(),vt=!0,m||G(),gt&&Nn(na),gt=!1},ao=()=>{vt=!1,m?r=v.gl:G(),B?.reset(),Oe.length=0,rt=null,C=null,H=W=N=null,ae=null,Je=[],be=[],Ce=null,Ne=!1,Ke=null,Ve=null,mt=!1,Pn=null,Wn=!1,kt=null,tt=null,Mt=!1,(s=>{mo.delete(s)})(r),fn=void 0,ea=xr=!1,ve=null,z=!1,O=V=0,fe=!0;try{ki(),Ye=!0,lt()}catch(s){zn(s)}},Oi={lost:()=>ro(),restored:ao,rescale:()=>{Dn()&&lt()},size:()=>[oe,A],bytes:()=>{let s=Fe?4:8;return oe*A*4+Nt+(ae?ae.columns*ae.rows*(2*s+(ae.glow?16/3:0)):0)+et*at*s*(Ne?6:Je.length)+(Ve?Ve.width*Ve.height*4:0)}};m?v.join(Oi):(e.addEventListener("webglcontextlost",ro),e.addEventListener("webglcontextrestored",ao));let oo=()=>{Xt&&(Xt.pause(),Xt.removeAttribute("src"),Xt.load(),Xt=null),pt&&ge instanceof HTMLVideoElement&&"cancelVideoFrameCallback"in ge&&ge.cancelVideoFrameCallback(pt),pt=0},io=()=>{ut?.close(),ut=null},lo=async(s,M=!1)=>{let y=await createImageBitmap(s,{premultiplyAlpha:"none"}),E=[y.width,y.height];if(M)return{element:y,owned:!0,natural:E};let k=(function(S,g,R,I,ue,Y,F=8){if(!(R>=16&&I>=16&&S>0&&g>0&&ue>0))return 1;let j=F/ue/(Y==="cover"?Math.min(S/R,g/I):Math.max(S/R,g/I));return j>.5?1:2**-Math.floor(Math.log2(1/j))})(y.width,y.height,oe,A,xe.height,i.fit);if(k===1)return{element:y,owned:!0,natural:E};try{return{element:await createImageBitmap(y,{resizeWidth:Math.max(1,Math.round(y.width*k)),resizeHeight:Math.max(1,Math.round(y.height*k)),resizeQuality:"medium",premultiplyAlpha:"none"}),owned:!0,natural:E}}finally{y.close()}},so=s=>new Promise((M,y)=>{let E=new Image;E.crossOrigin="anonymous",E.decoding="async",E.onload=()=>M({element:E,owned:!1}),E.onerror=()=>y(new Error("The glyph field could not load this image.")),E.src=s}),Gi=(s,M,y)=>{let{element:E,owned:k}=s;if(bt||y!==Qt)return void(k&&E instanceof HTMLVideoElement?(E.pause(),E.removeAttribute("src"),E.load()):k&&E.close());E!==ge&&(oo(),io()),Xt=k&&E instanceof HTMLVideoElement?E:null,!k||E instanceof HTMLVideoElement||(ut=E);let S=E!==ge;ge=E,Kt=typeof M=="string"||M instanceof HTMLImageElement||M instanceof HTMLVideoElement,qt=E instanceof HTMLVideoElement?E.videoHeight:E instanceof HTMLImageElement?E.naturalHeight:E.height,ct=s.natural?.[0]??(E instanceof HTMLVideoElement?E.videoWidth:E instanceof HTMLImageElement?E.naturalWidth:E.width),Lt=s.natural?.[1]??qt,nt=!0,S&&(Pt=wn=-1/0),E instanceof HTMLVideoElement&&S&&(g=>{let R=g;if(!R.requestVideoFrameCallback)return;let I=()=>{bt||ge!==g||(nt=!0,lt(),pt=R.requestVideoFrameCallback(I))};pt=R.requestVideoFrameCallback(I)})(E),vt||yr(),Ye=!0,lt()},Xi=(s,M)=>{hn&&s===Qt&&(hn=!1,Ln()),zn(M)},co=s=>{let M=++Qt;if(!s)return oo(),io(),ge=null,ct=Lt=qt=Nt=0,Kt=!1,Ye=!0,lt(),Promise.resolve();if((y=>!(typeof y=="string"||typeof HTMLImageElement<"u"&&y instanceof HTMLImageElement||y instanceof HTMLVideoElement&&y.readyState<2))(s)){try{Gi({element:s,owned:!1},s,M)}catch(y){Xi(M,y)}return Promise.resolve()}return(async y=>{if(typeof y!="string"){if(y instanceof HTMLImageElement){y.complete||await y.decode();let S=y.currentSrc||y.src,g=(()=>{try{return typeof location<"u"&&new URL(S,location.href).origin===location.origin}catch{return!1}})();if(S&&g&&!ul&&typeof fetch=="function"&&typeof createImageBitmap=="function"&&!/\.svgz?(\?|#|$)/i.test(S)){let R=null;try{let I=await fetch(S);I.ok&&(R=await I.blob())}catch{ul=!0}if(R?.size&&!/svg/i.test(R.type))try{return await lo(R,!0)}catch{}}if(await y.decode().catch(()=>{}),typeof createImageBitmap=="function"&&y.naturalWidth)try{return await lo(y,!0)}catch{}return{element:y,owned:!1}}return y instanceof HTMLVideoElement&&y.readyState<2?new Promise((S,g)=>{y.addEventListener("loadeddata",()=>S({element:y,owned:!1}),{once:!0}),y.addEventListener("error",()=>g(new Error("The glyph field could not load this video.")),{once:!0})}):{element:y,owned:!1}}if(yc.test(y))return new Promise((S,g)=>{let R=document.createElement("video");R.crossOrigin="anonymous",R.muted=!0,R.loop=!0,R.playsInline=!0,R.preload="auto",R.addEventListener("loadeddata",()=>{R.play().catch(()=>{}),S({element:R,owned:!0})},{once:!0}),R.addEventListener("error",()=>g(new Error("The glyph field could not load this video.")),{once:!0}),R.src=y});if(typeof createImageBitmap!="function"||typeof fetch!="function")return so(y);let E;try{E=await(await fetch(y).then(S=>{if(!S.ok)throw new Error("The glyph field could not load this image.");return S})).blob()}catch(S){if(S instanceof Error&&S.message.startsWith("The glyph field"))throw S;return so(y)}if(!/svg/i.test(E.type))try{return await lo(E)}catch{}let k=URL.createObjectURL(E);try{return await so(k)}finally{URL.revokeObjectURL(k)}})(s).then(y=>Gi(y,s,M),y=>Xi(M,y))};ki(),ke();let qi=n.source??null;return qi?(Qt=1,co(qi)):lt(),{canvas:e,ready:Ps,get settings(){return i},update(s){let M=i,{element:y,rest:E}=a(s);if("clear"in s&&l?.element!==y?.element?(no(),l=y,no=y?pa(y.element,to):()=>{}):"clear"in s&&(l=y),"clear"in s){let g=o(s.clear)?s.clear:null;g!==c&&(c=g,fe=!0,Ye=!0,ze(),lt())}i=Dr(y?{...E,clear:i.clear}:E,i),ke(),s.label&&e.setAttribute("aria-label",s.label),i.maxPixelRatio!==M.maxPixelRatio&&Dn(),i.charset===M.charset&&i.cellSize===M.cellSize&&i.cellAspect===M.cellAspect&&i.font===M.font&&i.fontWeight===M.fontWeight&&i.glyphScale===M.glyphScale||(Ha(),Wa()),i.levels!==M.levels&&Va(),i.scope===M.scope||vt||(ja(),wn=performance.now());var k,S;((!!M.fluid&&Ar(M)==="fluid")!==Na()||i.fluid&&M.fluid&&i.fluid.resolution!==M.fluid.resolution)&&mi(),"source"in s&&co(s.source??null),"live"in s&&($=!!s.live),"effects"in s&&(k=s.effects??[],S=p,k.length!==S.length||!k.every((g,R)=>g===S[R]))?(Ja(s.effects??[]),vt||Yr()):i.mark===M.mark&&Ga(i)===gr||vt||(W&&!m&&r.deleteProgram(W.program),$r=Zn.indexOf(i.mark),gr=Ga(i),W=pr(To($r,gr))),Ye=!0,lt()},setSource:co,pointer(s,M=0){if(s===null)return void eo(null);let y=e.getBoundingClientRect();eo(Za(y.left+s,y.top+M))},redraw(){if(!(bt||vt||Ht)&&oe){if(!hn&&tr(e))return Ye=!0,void xa(e,Ui);try{Ua(!(hn&&(m?v.canCompileInParallel:qe)))&&(!$||!ge||ge instanceof HTMLVideoElement||yr(),Di(),hn||(Ye=!1))}catch(s){Ht=!0,zn(s)}}},pulse(s={}){if(bt||Zt())return;let M=e.getBoundingClientRect();if(!M.width||!M.height)return;let y=s.x??M.width/2,E=s.y??M.height/2;if(s.element){let S=s.element.getBoundingClientRect();y=S.left+S.width/2-M.left,E=S.top+S.height/2-M.top}let k=Math.max(0,Math.min(2,s.strength??1));i.tap==="surface"&&ge&&Kt?Hn(y/M.width,E/M.height,k):(X=[...X,{x:y/M.width,y:E/M.height,born:performance.now(),strength:k}].slice(-4),lt())},play(){dt=!1,ge instanceof HTMLVideoElement&&ge.play().catch(()=>{}),Ye=!0,lt()},pause(){dt=!0,ge instanceof HTMLVideoElement&&ge.pause()},resize(){Dn()&&lt()},destroy(){if(!bt){if(bt=!0,m||wo--,gt&&Nn(na),gt=!1,kn.forEach(s=>s()),_.forEach(s=>s()),m?v.leave(Oi):(e.removeEventListener("webglcontextlost",ro),e.removeEventListener("webglcontextrestored",ao)),oo(),io(),ge=null,!vt)if(Oa(),Ba(),r.deleteTexture(T),Ke&&r.deleteTexture(Ke),Pn&&r.deleteTexture(Pn),_n?.dispose(),fn?.dispose(),En&&r.deleteTexture(En),ve&&r.deleteTexture(ve),m)v.releaseAtlas(C,Xa),Ce?.release();else{r.deleteTexture(Te);for(let s of[H,W,N])s&&r.deleteProgram(s.program);Ce?.dispose(),Oe.forEach(s=>r.deleteShader(s)),pe&&r.deleteVertexArray(pe),w&&r.getExtension("WEBGL_lose_context")?.loseContext()}C=null}}}}function kc(){if(Sr!==void 0)return Sr;try{let e=typeof OffscreenCanvas=="function"?new OffscreenCanvas(1,1).getContext("webgl2"):null;Sr=typeof Worker=="function"&&typeof HTMLCanvasElement=="function"&&"transferControlToOffscreen"in HTMLCanvasElement.prototype&&typeof createImageBitmap=="function"&&typeof URL.createObjectURL=="function"&&!!e,e?.getExtension("WEBGL_lose_context")?.loseContext()}catch{Sr=!1}return Sr}function pl(e){let n=e.clear,t=typeof HTMLElement=="function"&&(n instanceof HTMLElement||!!n&&typeof n=="object"&&n.element instanceof HTMLElement),a=!!n&&typeof n=="object"&&typeof n.rects=="function",o=e.interactionTarget;return!(e.effects?.length||t||a||o!=null&&o!==window)}function Rc(e,n){if(!kc()||!pl(n))return null;let t={...n},a=Dr(da(t)),o=null,l="",c=!1,i=!1,u=null,f=[],h=(A,te=[])=>{if(u||c)for(let Be of te)Be.close?.();else o&&i?o.postMessage(A,te):f.push({message:A,transfer:te})},x,b,v=new Promise((A,te)=>{x=A,b=te});v.catch(()=>{});let d=A=>{t.onError?t.onError(A):typeof console<"u"&&console.error(A)};e.setAttribute("role","img"),e.setAttribute("aria-label",t.label??"ASCII artwork"),e.dataset.renderer="glyph-field";let m=()=>{let A=e.getBoundingClientRect();return[e.clientWidth||A.width,e.clientHeight||A.height,A.left,A.top]},P=!0,r=()=>({reducedMotion:typeof matchMedia=="function"&&matchMedia("(prefers-reduced-motion: reduce)").matches,darkScheme:typeof matchMedia=="function"&&matchMedia("(prefers-color-scheme: dark)").matches}),G=!1,ee=()=>{G||(G=!0,requestAnimationFrame(()=>{G=!1,h({type:"box",box:m()})}))},w=[pa(e,ee),Rl(e,"25% 0px",A=>{P=A.isIntersecting,h({type:"visible",value:P})}),ba(()=>h({type:"hidden",value:document.hidden})),wa(()=>h({type:"media",...r()})),_o(()=>h({type:"media",...r()}))],B=()=>ee(),ce=A=>h({type:"pointer",event:A.type,clientX:A.clientX,clientY:A.clientY,pointerType:A.pointerType,buttons:A.buttons}),Fe=()=>h({type:"pointer",event:"pointerleave",clientX:0,clientY:0});addEventListener("scroll",B,{passive:!0,capture:!0}),addEventListener("resize",B,{passive:!0}),addEventListener("pointermove",ce,{passive:!0,capture:!0}),addEventListener("pointerdown",ce,{passive:!0,capture:!0}),document.addEventListener("pointerleave",Fe),w.push(()=>{removeEventListener("scroll",B,{capture:!0}),removeEventListener("resize",B),removeEventListener("pointermove",ce,{capture:!0}),removeEventListener("pointerdown",ce,{capture:!0}),document.removeEventListener("pointerleave",Fe)});let qe,Te=null,T=0,H=!1,W=!1,N=0,C=async(A,te,Be)=>{let xe=await A;Be!==T||c?xe.close():(te&&i&&!u&&(W=!0,N=performance.now()),h({type:"frame",frame:xe,streaming:te},[xe]))},ae=(A,te)=>{if(H||te!==T||W&&performance.now()-N<500||A instanceof HTMLVideoElement&&A.readyState<2)return;let Be;H=!0;try{Be=A instanceof HTMLVideoElement&&typeof VideoFrame=="function"?new VideoFrame(A):createImageBitmap(A)}catch{return void(H=!1)}C(Be,!0,te).finally(()=>{H=!1})},Je=()=>{Te?.(),Te=null},be=(A,te)=>{let Be=0,xe=!1,He=()=>{xe||(ae(A,te),et())},et=()=>{Be="requestVideoFrameCallback"in A?A.requestVideoFrameCallback(He):requestAnimationFrame(He)};et(),Te=()=>{xe=!0,"cancelVideoFrameCallback"in A?A.cancelVideoFrameCallback(Be):cancelAnimationFrame(Be)}},Ce=null,Ne=()=>{Ce&&(Ce.pause(),Ce.removeAttribute("src"),Ce.load(),Ce=null)},pe=null,rt=async A=>{if(u)return u.setSource(A);let te=++T;if(Je(),Ne(),pe=null,!A)return qe=void 0,void h({type:"url",url:null});if(typeof A=="string"&&!Tc.test(A))return qe=new URL(A,document.baseURI).href,void h({type:"url",url:qe});if(qe=void 0,typeof A=="string"){let Be=document.createElement("video");return Object.assign(Be,{crossOrigin:"anonymous",muted:!0,loop:!0,playsInline:!0,preload:"auto"}),await new Promise((xe,He)=>{Be.addEventListener("loadeddata",()=>xe(),{once:!0}),Be.addEventListener("error",()=>He(new Error("The glyph field could not load this video.")),{once:!0}),Be.src=A}).catch(xe=>{d(xe)}),te!==T?(Be.removeAttribute("src"),void Be.load()):(Ce=Be,Be.play().catch(()=>{}),void be(Be,te))}if(A instanceof HTMLVideoElement)be(A,te);else if(A instanceof HTMLCanvasElement)t.live?(pe=A,((Be,xe)=>{let He=0,et=()=>{He=requestAnimationFrame(et),P&&!document.hidden&&ae(Be,xe)};He=requestAnimationFrame(et),Te=()=>cancelAnimationFrame(He)})(A,te)):await C(createImageBitmap(A),!1,te);else if(A instanceof HTMLImageElement){try{await A.decode()}catch{}await C(createImageBitmap(A),!1,te)}else await C(createImageBitmap(A),!1,te)},Oe=()=>{if(!c&&!u){for(let{transfer:A}of f)for(let te of A)te.close?.();f.length=0;try{u=Nl(e,{...t,worker:!1}),u.ready.then(x,b)}catch(A){b(A),d(A)}}};(ml??(ml=Promise.resolve().then(()=>(Vi(),Wi)).then(({default:A})=>A||null,()=>null))).then(A=>{if(c)return;if(!A)return void Oe();try{l=URL.createObjectURL(new Blob([A],{type:"text/javascript"})),o=new Worker(l)}catch{return void Oe()}let te=o,Be=setTimeout(()=>{i||(te.terminate(),o=null,Oe())},1e4);te.onerror=xe=>{xe.preventDefault(),i?d(new Error("The glyph field worker stopped.")):(clearTimeout(Be),te.terminate(),o=null,Oe())},te.onmessage=({data:xe})=>{if(xe.type==="loaded"){if(clearTimeout(Be),c)return;let He;try{He=e.transferControlToOffscreen()}catch{return te.terminate(),o=null,void Oe()}i=!0,te.postMessage({type:"init",canvas:He,options:da(t),ratio:globalThis.devicePixelRatio||1,box:m(),hidden:document.hidden,visible:P,...r(),streaming:!!pe||!!Te,url:qe},[He]);for(let{message:et,transfer:at}of f.splice(0))te.postMessage(et,at)}else xe.type==="took"?W=!1:xe.type==="ready"?x():xe.type==="error"?d(new Error(String(xe.message))):xe.type!=="atlas"&&xe.type!=="shapes"||(async He=>{let et=document.fonts,at=He.settings;try{await et?.load(`${at.fontWeight} 16px ${at.font}`,at.charset)}catch{}if(!c&&!u)if(He.type==="atlas"&&He.layout){let{image:ft}=Ea(at,He.layout,!1),ge=await createImageBitmap(ft);ft.width=ft.height=1,h({type:"atlas",key:He.key,image:ge},[ge])}else{let ft=Ul(at);h({type:"shapes",key:He.key,data:ft},[ft.buffer])}})(xe)}}),t.source!=null&&rt(t.source);let oe=(A,...te)=>{u?u[A](...te):h({type:"call",method:A,args:te})};return{canvas:e,ready:v,get settings(){return u?u.settings:a},update(A){if(u)return void u.update(A);pl({...t,...A})||d(new Error("This change needs the page (effects, an element clear zone or another interaction target); the field in a worker leaves it out.")),t={...t,...A},a=Dr(da(t));let te=da(A);h({type:"update",options:te}),"source"in A?rt(A.source??null):"live"in A&&pe===null&&t.live&&rt(t.source??null)},setSource:A=>(t={...t,source:A},rt(A)),pointer(A,te){oe("pointer",A,te)},redraw(){pe&&(H=!1,W=!1,ae(pe,T)),oe("redraw")},pulse(A={}){let{element:te,...Be}=A;if(te){let xe=te.getBoundingClientRect(),He=e.getBoundingClientRect();oe("pulse",{...Be,x:xe.left+xe.width/2-He.left,y:xe.top+xe.height/2-He.top})}else oe("pulse",Be)},play(){oe("play")},pause(){oe("pause")},resize(){u?u.resize():h({type:"box",box:m()})},destroy(){if(c)return;u&&u.destroy(),h({type:"destroy"}),c=!0,T++,Je(),Ne(),w.forEach(te=>te());let A=o;A&&setTimeout(()=>A.terminate(),1e3),l&&URL.revokeObjectURL(l)}}}function Ol(e,n={}){if(n.worker){let t=Rc(e,n);if(t)return t}return Nl(e,n)}function Ac(e={}){return Ma({name:"hover-gravity",params:{radius:e.radius??.16,strength:e.strength??1},displace:`
      vec2 away = (uv - pointer) * vec2(aspect, 1.);
      float r = length(away) + 1e-4, R = params.radius;
      // Light passing the well is pulled in, so each cell shows what lies nearer the pointer.
      at -= (away / r) / vec2(aspect, 1.) * R * .55 * params.strength * pointerOn * (R * R) / (r * r + R * R * .3);
    `,shade:`
      float r = length((uv - pointer) * vec2(aspect, 1.)), R = params.radius;
      float core = (1. - smoothstep(R * .3, R * .42, r)) * pointerOn;
      float rim = exp(-pow((r - R * .47) / (R * .085), 2.)) * pointerOn * params.strength;
      tone = max(tone * (1. - core), rim * .9);
    `})}function Fc(e={}){return Ma({name:"hover-ripple",params:{radius:e.radius??.28,strength:e.strength??.7,speed:e.speed??5},animate:!0,displace:`
      vec2 away = (uv - pointer) * vec2(aspect, 1.);
      float r = length(away) + 1e-4;
      float wave = sin(r * 52. - time * params.speed) * exp(-r / params.radius * 2.2) * pointerOn * motion;
      at += (away / r) / vec2(aspect, 1.) * wave * .012 * params.strength;
    `,shade:`
      float r = length((uv - pointer) * vec2(aspect, 1.));
      float wave = sin(r * 52. - time * params.speed) * exp(-r / params.radius * 2.2) * pointerOn;
      tone = clamp(tone + wave * .45 * params.strength, 0., 1.);
    `})}function Sc(e={}){return Ma({name:"hover-scatter",params:{radius:e.radius??.2,strength:e.strength??1,steps:e.steps??5},animate:!0,shade:`
      float r = length((uv - pointer) * vec2(aspect, 1.));
      float k = smoothstep(params.radius, 0., r) * pointerOn * params.strength;
      float roll = hash(cell + floor(time * 14.) * motion);
      glyph += floor((roll - .5) * 2. * params.steps * k + .5);
      tone = clamp(tone + k * (.18 + .3 * roll), 0., 1.);
    `})}var Us,Bs,Eo,Os,gl,vl,Gs,ji,Sn,Xs,qs,Hs,zs,Ws,Vs,js,$s,xl,Ys,Ks,mo,er,$i,Rn,ko,Yi,va,yl,nr,Ml,Qn,Cr,Lr,aa,Ki,Ao,Qi,Ji,_r,Fo,So,Lo,Po,ma,po,Zi,oa,ia,wr,el,Js,Zs,ec,tl,tc,nl,rr,ba,wa,_o,Ro,go,Jn,Pr,Er,Yn,vo,El,Tl,kl,al,nc,la,Fl,rc,gn,ol,Sl,Ll,Pl,ac,Cl,oc,xo,Tr,jt,Ee,ic,sa,Kn,sc,ha,cc,Zn,uc,hc,fc,dc,pn,mc,Pe,ga,ll,kr,gc,vc,Ar,In,ul,yc,hl,fl,bc,Ir,Ue,It,Vt,cn,Fr,bo,wo,fa,Bo,Dl,wc,Ec,dl,Sr,Tc,ml,da,Gl,Oo=tn(()=>{Us=/^[A-Za-z_][A-Za-z0-9_]*$/,Bs=new Set(["in","out","inout","uniform","float","int","bool","vec2","vec3","vec4","if","else","for","while","return","struct","const","discard","break","continue","true","false","void","main","mat2","mat3","mat4","highp","mediump","lowp","precision","sampler2D","layout","switch","case","default","do"]);Eo=e=>Object.keys(e.params);Os={none:3,flow:1,orb:2,drift:4,swell:5,caustics:6,contour:7,aurora:8,ripple:9,halo:10,interference:11,mesh:12,cascade:13,constellation:14},gl=e=>e?`
const float VSCALE=6.;
vec4 decodeFluid(vec4 t){return vec4((t.xy*2.-1.)*VSCALE,t.z,t.w);}
vec4 encodeFluid(vec4 v){return vec4(clamp(v.xy/VSCALE*.5+.5,0.,1.),clamp(v.z,0.,1.),1.);}`:`
vec4 decodeFluid(vec4 t){return t;}
vec4 encodeFluid(vec4 v){return vec4(v.xyz,1.);}`,vl=(e,n=[])=>{let t=(c=>`#version 300 es
precision highp float;
precision highp sampler2D;
uniform sampler2D uSource, uFluid;
uniform vec2 uResolution, uCell;
uniform float uCount, uBlend;
const float BAYER[16]=float[16](0.,8.,2.,10.,12.,4.,14.,6.,3.,11.,1.,9.,15.,7.,13.,5.);
uniform vec3 uRamp[6];
uniform float uRampCount;
// The gradient map: the tone run through the ramp's stops, evenly spaced, faintest first.
vec3 rampAt(float t){
  float x=clamp(t,0.,1.)*(uRampCount-1.);
  int i=int(min(floor(x),uRampCount-2.));
  vec3 a=uRamp[0],b=uRamp[1];
  for(int k=1;k<5;k++)if(k==i){a=uRamp[k];b=uRamp[k+1];}
  return mix(a,b,clamp(x-float(i),0.,1.));
}
uniform vec4 uSourceMap;
uniform int uScene;
uniform vec3 uInk, uHighlight;
uniform vec4 uBackground;
uniform float uBrightness, uContrast, uGamma, uInvert, uVignette, uSourceColor;
uniform float uRefraction, uGlow, uTime, uDrift, uFluidOn, uLod, uSaturation, uBackdrop, uShade, uHighlightAuto, uFluidMode;
uniform vec2 uFluidTexel;
uniform int uHoverMode;
uniform vec3 uLight;
uniform vec3 uTrail[12];
uniform float uLightRadius, uLightGain, uClock, uFlicker, uTrailAmount;
uniform sampler2D uTrailMap, uScope;
uniform float uScopeMode;
uniform vec2 uLevels;
// A moving source's levels, measured on the GPU (field-measure.ts), when uLevelsFromMap is set.
uniform sampler2D uLevelMap;
uniform float uLevelsFromMap;
// Shape sampling: each cell read in 3 by 5 parts and matched to the glyphs' own ink in those parts (see GlyphFieldOptions.sample).
uniform float uShapeOn, uShapeLod, uShapeTone, uShapeWindow, uShapeGate;
uniform sampler2D uShapes;
uniform int uMark;
uniform float uScale, uClearFeather, uClearShape, uOrder, uClearPointer;
// Text order by rows: each word's first glyph index and length, and how many words there are (0 reads the charset as one stream).
uniform vec2 uWords[8];
uniform float uWordCount;
uniform vec4 uClear;
uniform vec4 uPulse[4];
uniform sampler2D uTapMap;
uniform float uTapOn;
uniform sampler2D uClearMap;
uniform float uClearMapOn, uClearBend;
uniform vec2 uClearTexel;
layout(location=0) out vec4 outInk;
layout(location=1) out vec4 outUnder;
// The cell's light for bloom: its ink weighted by its tone, empty where the cell is blank. Only kept when bloom is on.
layout(location=2) out vec4 outGlow;
${gl(c)}
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x),u.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*noise(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v;}
vec3 generated(vec2 uv,float aspect){
  vec2 p=(uv-.5)*vec2(aspect,1.)*uScale;
  if(uScene==1){
    float t=uTime*.08;
    vec2 q=vec2(fbm(p*1.6+t),fbm(p*1.6-t+3.1));
    return vec3(smoothstep(.28,.86,fbm(p*1.8+q*1.6+vec2(t*.6,-t*.4))));
  }
  if(uScene==2){
    float r=.36,d=length(p),a=uTime*.25;
    vec3 l=normalize(vec3(cos(a)*.8,.55,sin(a)*.6+.6));
    if(d<r){
      vec3 n=normalize(vec3(p.x,-p.y,sqrt(r*r-d*d)));
      float diffuse=max(dot(n,l),0.),rim=pow(1.-n.z,2.5);
      float lon=atan(n.x,n.z)+uTime*.35,lat=asin(clamp(n.y,-1.,1.));
      float bands=.5+.25*sin(lat*14.)+.25*sin(lon*6.);
      return vec3(clamp(diffuse*.85+rim*.5+bands*.12,0.,1.));
    }
    return vec3(exp(-pow((d-r)*9.,2.))*.35);
  }
  if(uScene==4){
    // Drift: a few broad lobes that wander slowly. Built for halftone, where large soft shapes read best.
    float t=uTime*.045;
    vec2 q=p*1.15;
    vec2 w=vec2(fbm(q*.7+vec2(t,-t*.7)),fbm(q*.7+vec2(4.3-t*.8,t+1.7)));
    float n=fbm(q+w*1.3+vec2(t*.4,t*.25));
    return vec3(smoothstep(.36,.74,n));
  }
  if(uScene==5){
    // Swell: three crossing swells, the second bent by the first, so crests roll diagonally instead of pooling.
    float t=uTime;
    float s=sin((dot(p,vec2(.94,.33))/.95-t/9.)*6.2831853);
    float c=sin((dot(p,vec2(.6,-.8))/.58-t/13.)*6.2831853+s*.9);
    float k=sin((dot(p,vec2(-.29,.96))/.36+t/17.)*6.2831853);
    return vec3(smoothstep(.3,.9,.5+.5*(s*.5+c*.35+k*.15)));
  }
  // The kit's background scenes. Each starts a little way in, so a reduced-motion still is already composed.
  float t=uTime+40.,px=uCell.y/uResolution.y*uScale;
  if(uScene==6){
    // Caustics: light focused by a moving water surface. Two layers of warped sine waves drift against each other; each draws
    // smooth filaments along its zero line, about a character wide. Where they cross the light lifts a little, never to a blot.
    float tt=t*.12,a=0.,b=0.;
    for(int l=0;l<2;l++){
      float f=float(l),sc=5.4+f*2.4;
      vec2 q=(l==0?p:mat2(.8,-.6,.6,.8)*p)*sc;
      q+=vec2(sin(q.y*.45+tt*(1.+f*.3)),cos(q.x*.4-tt*(.8+f*.4)))*1.3;
      float v=sin(q.x+1.4*sin(q.y*.7+tt))+sin(q.y*1.1+1.2*sin(q.x*.8-tt*1.3))*.9;
      float wv=max(fwidth(v),1e-4);
      float line=(1.-smoothstep(.2,1.5,abs(v)/wv))*(l==0?.78:.62)+exp(-abs(v)/(wv*5.))*.16;
      if(l==0)a=line;else b=line;
    }
    float pulse=.85+.15*sin(tt*3.+p.x*1.7-p.y*1.1);
    float light=max(a,b)+.3*min(a,b);
    return vec3(clamp(light*light*pulse,0.,.78));
  }
  if(uScene==7){
    // Contour: a slow terrain read as survey lines about a character wide at any size; every fifth is an index line.
    float tt=t*.02;
    vec2 q=p*1.15+vec2(tt,-tt*.6);
    float h=noise(q)*.62+noise(q*2.07+3.1)*.27+noise(q*4.3-tt+7.)*.11;
    h+=.08*sin(tt*2.+p.x*.8);
    float k=h*13.,w=max(fwidth(k),1e-4),d=abs(fract(k+.5)-.5)/w;
    float major=mod(floor(k+.5),5.)<.5?1.:0.;
    return vec3((1.-smoothstep(.35,1.25-major*.25,d))*mix(.55,1.,major));
  }
  if(uScene==8){
    // Aurora: three curtains at different distances hang from the top. Far ones sit higher and dimmer; the nearest is tallest
    // and brightest. Each folds slowly and is brightest along its lower hem, fading upward. The rays are set per character
    // column, so the curtains read as vertical strokes at any stage size, from a small card to a phone.
    float tt=t*.05,a=0.,cw=uCell.x/uResolution.x;
    float col=floor(uv.x/cw+.5);
    for(int n=0;n<3;n++){
      float f=float(n),near=f/2.;
      float x=p.x*(1.3-near*.4)+f*3.7;
      float hem=-.28+near*.3+.16*sin(x*1.3+tt*(.9+f*.25)+f*2.)+.045*sin(x*3.4-tt*1.5+f);
      float d=hem-p.y;
      float body=d>0.?exp(-d/(.14+near*.26))*(.45+.55*exp(-d/.03)):exp(-d*d/.0002);
      float fold=.5+.5*sin(x*2.1+tt*.9+f*1.7+.7*sin(x*.8-tt*.6));
      float ray=mix(hash(vec2(col,f*7.1)),noise(vec2(col*.18+f*9.,tt*.7+f)),.55);
      float layer=clamp(body*(.1+.9*fold*fold)*(.2+.8*ray)*(.4+near*.6)*4.2,0.,1.);
      a=1.-(1.-a)*(1.-layer);
    }
    return vec3(smoothstep(.12,.9,a));
  }
  if(uScene==9){
    // Ripple: still water. Drops land here and there, each a few rings that widen and fade; the pointer drops its own.
    float tone=0.,g=.72;
    vec2 q=p/g,id=floor(q);
    for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
      vec2 c=id+vec2(i,j),h=vec2(hash(c),hash(c+7.3));
      float period=5.+h.x*5.,age=fract(t*.3/period*4.+h.y);
      vec2 at=(c+.2+.6*h)*g;
      float d=length(p-at),r=age*.62;
      float rings=max(0.,cos((d-r)*34.))*exp(-pow((d-r)/.11,2.));
      tone+=rings*pow(1.-age,1.8)*smoothstep(0.,.06,age)*(.7+.3*h.x);
    }
    return vec3(clamp(tone*1.25,0.,1.));
  }
  if(uScene==10){
    // Halo: a slow breathing corona that frames the content, its rays turning. The ring fits the stage: wide on a desktop
    // hero, tall on a phone, so the whole halo stays on screen; the middle stays empty for a headline.
    vec2 r=vec2(min(.46,aspect*.4),min(.34,.36/max(aspect,.01)*.5+.2));
    vec2 e=p/r;
    float d=length(e),a=atan(e.y,e.x),tt=t*.07,k=min(r.x,r.y);
    float breathe=1.+.04*sin(tt*3.1);
    float rays=.5+.5*noise(vec2(a*3.2+tt,tt*.5))*(.6+.4*noise(vec2(a*7.-tt*1.2,3.+tt*.4)));
    float s=(d-breathe)*k;
    float rim=exp(-pow(s/.03,2.));
    float corona=exp(-max(0.,s)/(.1+.08*rays))*smoothstep(-.04,.015,s)*rays*smoothstep(.36,.12,s);
    return vec3(clamp(rim*(.55+.45*rays)+corona*.85,0.,1.));
  }
  if(uScene==11){
    // Interference: two ring grids from slowly orbiting centres. Where they cross, broad moire bands open and close.
    float tt=t*.05;
    vec2 a=vec2(-.3+.12*sin(tt),.07*cos(tt*1.3)),b=vec2(.3+.1*cos(tt*.8),-.06*sin(tt*1.1));
    float f=6.2831853/max(px*4.6,.004);
    float m=cos(length(p-a)*f)+cos(length(p-b)*f);
    return vec3(smoothstep(.7,2.,m));
  }
  if(uScene==12){
    // Mesh: four soft lights on slow Lissajous paths, a gradient mesh written in characters.
    float tt=t*.07,m=0.;
    for(int n=0;n<4;n++){
      float f=float(n)*1.7;
      vec2 c=vec2(.66*sin(tt*(.7+f*.13)+f),.34*cos(tt*(.9-f*.07)+f*1.3));
      float s=.3+.07*sin(tt+f);
      m+=exp(-dot(p-c,p-c)/(s*s))*(.8-float(n)*.1);
    }
    return vec3(smoothstep(.06,1.1,m));
  }
  if(uScene==13){
    // Cascade: streaks fall in three depths. Far ones are frequent, faint, short and slow; near ones rare, long, bright and
    // quick. Each has a bright head and a tail that fades behind it, and a column can carry two streaks at once.
    float tone=0.,cw=uCell.x/uResolution.x,ch=uCell.y/uResolution.y;
    float col=floor(uv.x/cw+.5);
    for(int n=0;n<3;n++){
      float f=float(n);
      for(int k=0;k<2;k++){
        float seed=f*13.1+float(k)*41.7,h=hash(vec2(col,seed));
        if(h<1.-(.5-f*.15))continue;
        float speed=(.045+f*.07)*(.75+.5*hash(vec2(col,seed+2.)));
        float tail=.12+f*.16,y=fract(t*speed+hash(vec2(col,seed+5.)))*(1.+tail*2.)-tail;
        float d=y-uv.y;
        if(d<0.||d>tail)continue;
        float head=d<ch*1.2?1.:0.;
        tone=max(tone,max(head*(.55+f*.22),pow(1.-d/tail,1.7)*(.28+f*.3)));
      }
    }
    return vec3(clamp(tone,0.,1.));
  }
  if(uScene==14){
    // Constellation: points wander in their own cells; neighbours close enough are linked by fine lines. Each point is a
    // bright core in a soft halo, so it reads at card size as well as full width.
    float g=.23,tt=t*.18;
    vec2 q=p/g,id=floor(q);
    vec2 pts[9];
    for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
      vec2 c=id+vec2(i,j);
      float h=hash(c),k=hash(c+3.7);
      pts[(j+1)*3+i+1]=c+.5+.36*vec2(sin(tt*(.6+h)+h*6.28),cos(tt*(.5+k)+k*6.28));
    }
    float line=0.,star=0.,lw=max(px/g,.02);
    for(int n=0;n<9;n++){
      vec2 e=q-pts[n];
      float d2=dot(e,e),tw=.8+.2*sin(tt*3.+float(n)*1.7);
      star=max(star,max(exp(-d2/(lw*lw*1.6)),.38*exp(-d2/(lw*lw*7.)))*tw);
      for(int m=n+1;m<9;m++){
        vec2 a=pts[n],ba=pts[m]-a;
        float len=length(ba);
        if(len>1.35)continue;
        float hh=clamp(dot(q-a,ba)/dot(ba,ba),0.,1.);
        float d=length(q-a-ba*hh);
        line=max(line,(1.-smoothstep(lw*.3,lw*.75,d))*smoothstep(1.35,.6,len)*.72);
      }
    }
    return vec3(clamp(max(line,star),0.,1.));
  }
  return vec3(0.);
}
// The source's brightness to the field's tone: levels, contrast and brightness, gamma, invert.
float transfer(float tone){
  vec2 levels=uLevelsFromMap>.5?texelFetch(uLevelMap,ivec2(0),0).rg:uLevels;
  tone=clamp((tone-levels.x)/max(levels.y-levels.x,.01),0.,1.);
  tone=clamp((tone-.5)*uContrast+.5+uBrightness,0.,1.);
  tone=pow(tone,1./uGamma);
  return uInvert>.5?1.-tone:tone;
}
// Hover scope: 1 where the pointer response may act. The map holds the source's soft subject coverage in alpha.
float hoverScope(vec2 uv){
  if(uScopeMode<.5||uScene!=0)return 1.;
  vec2 s=uv*uSourceMap.xy+uSourceMap.zw;
  vec4 scope=texture(uScope,clamp(s,0.,1.));
  // Red set: a source with no subject to key (measured on the GPU), where every scope acts everywhere.
  if(scope.r>.5)return 1.;
  float c=(s.x<0.||s.y<0.||s.x>1.||s.y>1.)?0.:scope.a;
  return uScopeMode<1.5?c:1.-c;
}
void main(){
  vec2 cell=floor(gl_FragCoord.xy);
  vec2 uv=(cell+.5)*uCell/uResolution;
  float aspect=uResolution.x/uResolution.y;
  float hs=hoverScope(uv);
  vec4 fluid=vec4(0.);
  // lift: signed tone change. The solver's flow brightens one side of each eddy and opens the other into gaps.
  float lift=0.,wake=0.,bend=1.,swirl=0.,speed=0.;
  if(uFluidOn>.5){
    vec4 raw=texture(uFluid,vec2(uv.x,1.-uv.y));
    if(uFluidMode>.5){
      vec2 v=raw.xy*uFluidTexel*vec2(aspect,1.)*hs;
      fluid=vec4(v,0.,1.);
      swirl=clamp(dot(v,vec2(.4,.65))*uGlow*.32,-.65,.65);
      speed=clamp(length(v)*uGlow*.055,0.,.38);
      bend=.4;
    } else {
      fluid=decodeFluid(raw);
      fluid.xyz*=hs;
      wake=clamp(fluid.z*uGlow,0.,1.);
      lift=wake*.55;
    }
  }
  vec2 drift=uDrift*.006*vec2(sin(uv.y*5.3+uTime*.6),cos(uv.x*4.1-uTime*.5));
  vec2 sampleAt=uv-vec2(fluid.x/aspect,-fluid.y)*uRefraction*bend+drift;
  float keep=0.;
  if(uClearMapOn>0.){
    // Text-shaped clear map: quiet right behind the content, and the field leans away from its edges so it flows round them.
    keep=texture(uClearMap,uv).r;
    vec2 t=uClearTexel*1.5;
    vec2 g=vec2(texture(uClearMap,uv+vec2(t.x,0.)).r-texture(uClearMap,uv-vec2(t.x,0.)).r,texture(uClearMap,uv+vec2(0.,t.y)).r-texture(uClearMap,uv-vec2(0.,t.y)).r);
    sampleAt+=g*vec2(1./aspect,1.)*uClearBend;
  }
  float spot=0.;
  if(uHoverMode==4||uHoverMode==5){
    vec2 d=(uv-uLight.xy)*vec2(aspect,1.);
    float q2=dot(d,d)/(uLightRadius*uLightRadius*2.2);
    // Loupe: flat-topped zoom with a soft rim. Reveal: a soft spot in the source's colours.
    if(uHoverMode==4) sampleAt-=(uv-uLight.xy)*exp(-q2*q2)*.45*uLight.z*min(1.,uLightGain*1.6)*hs;
    else spot=exp(-q2*1.6)*uLight.z*min(1.,uLightGain*1.6)*hs;
  }
  vec3 rgb,glow=vec3(0.);
  float sub[15];float subMean=-1.,subLo=0.,subHi=0.;
  if(uScene==0){
    vec2 s=sampleAt*uSourceMap.xy+uSourceMap.zw;
    bool inside=!(s.x<0.||s.y<0.||s.x>1.||s.y>1.);
    rgb=inside?textureLod(uSource,s,uLod).rgb:vec3(0.);
    if(uShapeOn>.5){
      vec2 cu=uCell/uResolution;
      subMean=0.;subLo=1.;subHi=0.;
      for(int j=0;j<5;j++)for(int i=0;i<3;i++){
        vec2 o=(vec2((float(i)+.5)/3.,(float(j)+.5)/5.)-.5)*cu,ss=(sampleAt+o)*uSourceMap.xy+uSourceMap.zw;
        float v=(ss.x<0.||ss.y<0.||ss.x>1.||ss.y>1.)?transfer(0.):transfer(dot(textureLod(uSource,ss,uShapeLod).rgb,vec3(.2126,.7152,.0722)));
        sub[j*3+i]=v;subMean+=v;subLo=min(subLo,v);subHi=max(subHi,v);
      }
      subMean/=15.;
    }
    if(uBackdrop>0.){
      vec2 b=(uv-vec2(fluid.x/aspect,-fluid.y)*uRefraction*bend*.5)*uSourceMap.xy+uSourceMap.zw;
      glow=(b.x<0.||b.y<0.||b.x>1.||b.y>1.)?vec3(0.):textureLod(uSource,b,uLod+3.).rgb*uBackdrop;
    }
  } else rgb=generated(sampleAt,aspect);
  float tone=transfer(dot(rgb,vec3(.2126,.7152,.0722)));
  // Shape sampling takes its tone from its parts, so the character's ink matches the cell's.
  if(subMean>=0.)tone=subMean;
  float flick=0.,trailFold=0.;
  // Reveal: under the spot the characters take the source's own colour and a little more ink.
  if(spot>0.)lift=spot*.22;
  if(uHoverMode==2){
    // Lantern: a soft light and its fading tail lift the characters they pass. Nothing moves the image.
    vec2 ap=vec2(aspect,1.),d=(uv-uLight.xy)*ap;
    float r2=uLightRadius*uLightRadius,glowL=uLight.z*exp(-dot(d,d)/r2);
    for(int i=0;i<12;i++){vec2 e=(uv-uTrail[i].xy)*ap;glowL+=uTrail[i].z*exp(-dot(e,e)/(r2*.55));}
    glowL=min(glowL,1.)*hs;
    float grain=fract(sin(dot(cell,vec2(12.9898,78.233)))*43758.5453);
    lift=glowL*uLightGain*(.7+.6*grain);
    wake=glowL*.4;
    // A few letters at the light's rim step up the ramp and back, as if being retyped.
    flick=uFlicker*step(.9,fract(grain*13.7+floor(uClock*7.+grain*5.)*.37))*glowL*(1.-glowL)*4.;
  }
  if(uHoverMode==3){
    // Trail: the studio's ink field, as a 16-bit density. Sparse marks fill in, dense marks open up.
    vec4 ink=texture(uTrailMap,uv);
    float density=(ink.r*65280.+ink.g*255.)/65535.*uTrailAmount;
    float t=clamp(density/.38,0.,1.);
    trailFold=t*t*(3.-2.*t)*hs;
  }
  if(uFluidMode>.5&&uHoverMode==1){
    // Dark ground: any motion lights the characters. Lit ground: the flow lights one side of each eddy and opens the other.
    // A little cell-to-cell grain keeps the lit area a shimmer of letters rather than a solid block.
    float grain=fract(sin(dot(cell,vec2(12.9898,78.233)))*43758.5453);
    lift=mix(abs(swirl)*.5+speed,swirl+speed*.35,smoothstep(.12,.55,tone))*(.65+.7*grain);
    wake=clamp(lift*1.6,0.,1.);
  }
  // The resting tone, before the pointer's response: a clear zone may quiet the one and keep part of the other.
  float calm=tone;
  tone=clamp(tone+lift,0.,1.);
  tone+=(1.-2.*tone)*trailFold;
  // Pulses: rings sent by the interface (field.pulse()), e.g. on a save or a notification.
  for(int i=0;i<4;i++){
    if(uPulse[i].w<=0.)continue;
    float dist=length((uv-uPulse[i].xy)*vec2(aspect,1.)),front=uPulse[i].z*.95;
    float ring=exp(-pow((dist-front)/.1,2.))*uPulse[i].w*exp(-uPulse[i].z*.85);
    tone=clamp(tone+ring*.85,0.,1.);
  }
  if(uTapOn>0.){
    // A surface tap: a signed lift (16 bits) and a glint, worked out on the CPU over the photo's own medium.
    vec4 tap=texture(uTapMap,uv);
    float lift=(tap.r*65280.+tap.g*255.)/65535.*2.-1.;
    tone=clamp(tone+(lift*1.25+tap.b)*uTapOn,0.,1.);
  }
  tone*=1.-uVignette*smoothstep(.35,1.05,length((uv-.5)*vec2(min(aspect,1.8),1.)*2.));
  if(uClearMapOn>0.)tone*=1.-uClearMapOn*smoothstep(0.,1.,keep);
  if(uClear.z>0.){
    // Clear zone: the field fades out around content so text above it stays readable.
    vec2 half_=uClear.zw*.5*vec2(aspect,1.),q=(uv-uClear.xy-uClear.zw*.5)*vec2(aspect,1.);
    float dz;
    if(uClearShape>.5){vec2 e=abs(q)-half_;dz=length(max(e,0.))+min(max(e.x,e.y),0.);}
    else dz=(length(q/max(half_,vec2(1e-4)))-1.)*min(half_.x,half_.y);
    float keepZone=smoothstep(0.,uClearFeather,dz);
    tone=calm*keepZone+(tone-calm)*mix(keepZone,1.,uClearPointer);
  }
  // Blend: a shade between two characters takes the upper one in the share of cells a 4x4 Bayer pattern gives it.
  float level=tone*(uCount-1.),upper=fract(level)>=.5?1.:0.;
  if(uBlend>.5&&tone>.02&&tone<.98){
    ivec2 q=ivec2(mod(gl_FragCoord.xy,4.));
    upper=fract(level)>(BAYER[q.y*4+q.x]+.5)/16.?1.:0.;
  }
  if(subMean>=0.&&uOrder<.5&&tone>.008){
    // Shape: among the characters near the cell's tone, the one whose ink in each part best matches the cell's parts after the
    // hovers' lift. Each glyph's ink is scaled to its place on the ramp, so shape decides among glyphs and the ramp keeps the tone.
    float n=uCount-1.,d=tone-subMean,best=1e9,c0=floor(tone*n+.5);
    upper=0.;
    level=c0;
    // A cell without an edge in it keeps the character its tone gives: shape only decides where there is shape to follow.
    if(subHi-subLo>=uShapeGate)for(int k=-6;k<=6;k++){
      float g=c0+float(k);
      if(abs(float(k))>uShapeWindow||g<1.||g>n)continue;
      float r=g/n,scale=r/max(texelFetch(uShapes,ivec2(15,int(g)),0).r,.004),e=0.;
      for(int i=0;i<15;i++){float q=clamp(sub[i]+d,0.,1.)-texelFetch(uShapes,ivec2(i,int(g)),0).r*scale;e+=q*q;}
      e=e/15.+uShapeTone*(tone-r)*(tone-r);
      if(e<best){best=e;level=g;}
    }
  }
  float index=min(uCount-1.,floor(level)+upper+(flick>.5&&tone>.02?1.:0.));
  if(uOrder>1.5){
    // Scatter order: each cell keeps one character picked from the charset by a hash of its place, and the tone sets how
    // strongly it shows rather than which character it is, so a field of letters brightens and fades like a lit screen.
    index=tone>.008?1.+min(uCount-2.,floor(hash(cell*.731+vec2(19.17,3.71))*(uCount-1.))):0.;
  } else if(uOrder>.5){
    // Text order: the charset after its blank is read in sequence along each row, each row a few letters on, so words stay
    // legible. Every letter is there; the tone sets how strongly it shows, so the words fade out toward the field's quiet edges.
    float n=max(1.,uCount-1.);
    index=tone>.015?1.+mod(cell.x+cell.y*(floor(n*.38)+1.),n):0.;
    if(uWordCount>.5&&tone>.015){
      // One word a row, repeated with a space between, rows taking the words in turn and each a few letters along.
      int k=int(mod(cell.y,uWordCount));
      vec2 word=uWords[0];
      for(int i=1;i<8;i++)if(i==k)word=uWords[i];
      float at=mod(cell.x+cell.y*3.,word.y+1.);
      index=at<word.y?word.x+at:0.;
    }
  }
  vec3 hue=rgb/max(max(rgb.r,rgb.g),max(rgb.b,.03));
  hue=mix(vec3(dot(hue,vec3(.2126,.7152,.0722))),hue,uSaturation);
  vec3 base=uRampCount>1.5?rampAt(tone):uInk;
  vec3 ink=mix(base*mix(1.,.3+.7*tone,uRampCount>1.5?0.:uShade),clamp(hue*(.38+.62*tone),0.,1.),uSourceColor);
  // Scatter, text and inlay carry the tone in the ink's strength, which the pixel pass reads back as opacity or tile shade.
  if(uOrder>1.5||(uOrder>.5&&uMark==0)||uMark==17)ink=mix(uInk,hue,uSourceColor)*tone;
  vec3 lifted=uHighlightAuto>.5?ink/max(max(ink.r,ink.g),max(ink.b,.06)):uHighlight;
  ink=mix(ink,lifted,wake*.7);
  if(spot>0.)ink=mix(ink,clamp(rgb/max(max(rgb.r,rgb.g),max(rgb.b,.08))*(.45+.55*tone),0.,1.),spot);
  float underAlpha=max(uBackground.a,min(1.,max(glow.r,max(glow.g,glow.b))));
  vec3 under=min(uBackground.rgb*uBackground.a+glow,vec3(underAlpha));
  // Glyphs keep their atlas index, exact in 8 bits; the other marks keep the tone, and empty where the charset is blank.
  outInk=vec4(ink,uMark==0||uMark==17?index/255.:uMark==1?(tone>.003?tone:0.):index>0.?max(tone,1./255.):0.);
  outUnder=vec4(under,underAlpha);
  // Highlights carry most of the light, as a lens blooms: the tone squared, so mid tones glow a little and shadows not at all.
  float lit=outInk.a>0.?tone*tone:0.;
  outGlow=vec4(ink*lit,lit);
}`)(e),a=Ns(n);if(!a)return t;let o=(c,i,u,f=!1)=>{let h=c.indexOf(i);if(h<0||c.indexOf(i,h+1)>=0)throw new Error(`The cell pass lost its effect anchor: ${i}`);return f?c.slice(0,h)+u+c.slice(h):c.slice(0,h+i.length)+u+c.slice(h+i.length)},l=o(t,"void main(){",`${a.declarations}
`,!0);return l=o(l,"float aspect=uResolution.x/uResolution.y;",`
  vec2 pointer=uFxPointer.xy;float pointerOn=uFxPointer.z,motion=uFxPointer.w,time=uFxTime;
  vec3 fxInk=vec3(0.);float fxInkAmount=0.,fxGlyph=0.;`),l=o(l,`+drift;
`,`${a.displace}
`),l=o(l,"  tone*=1.-uVignette*",`${a.shade}
  tone=clamp(tone,0.,1.);
`,!0),l=o(l,"+(flick>.5&&tone>.02?1.:0.));",`
  if(tone>.008)index=clamp(index+floor(fxGlyph+.5),tone>.008?1.:0.,uCount-1.);`),l=o(l,"ink=mix(ink,lifted,wake*.7);",`
  ink=mix(ink,clamp(fxInk,0.,1.),clamp(fxInkAmount,0.,1.));`),l},Gs=`#version 300 es
precision highp float;
precision highp sampler2D;
uniform sampler2D uAtlas, uCells, uUnder;
uniform vec2 uResolution, uCell, uPitch;
uniform float uColumns, uDotScale, uSourceColor;
uniform vec2 uDir;
uniform int uMark;
// Inlay accents: share of tiles, letter shuffle span, a seed that steps a few times a second, charset length.
uniform vec4 uInlay;
// Line marks: pitch in cell heights, weight, the share of cells that sparkle.
uniform vec4 uLine;
uniform vec4 uFade;
// Finishing passes: bloom amount and radius in cells, scanlines, grain; chromatic split, curvature, time, rows per scanline pair.
uniform vec4 uPost, uPost2;
// Vignette, glitch, dust, tint amount; the tint's colour and blend (0 colour, 1 multiply, 2 screen, 3 overlay).
uniform vec4 uPost3, uTint;
uniform sampler2D uGlow;
out vec4 outColor;
const float BAYER[16]=float[16](0.,8.,2.,10.,12.,4.,14.,6.,3.,11.,1.,9.,15.,7.,13.,5.);
uniform vec3 uRamp[6];
uniform float uRampCount;
// The gradient map: the tone run through the ramp's stops, evenly spaced, faintest first.
vec3 rampAt(float t){
  float x=clamp(t,0.,1.)*(uRampCount-1.);
  int i=int(min(floor(x),uRampCount-2.));
  vec3 a=uRamp[0],b=uRamp[1];
  for(int k=1;k<5;k++)if(k==i){a=uRamp[k];b=uRamp[k+1];}
  return mix(a,b,clamp(x-float(i),0.,1.));
}
// The Studio's print defaults: roughness .35, seed 7, registration .2 and its coral second ink. The screen angle is uDir (-35deg).
const float ROUGH=.35,SEED=7.;
const vec3 SECOND=vec3(.925,.404,.322);
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
// Coverage of a signed distance given in device pixels.
float cover(float d){return clamp(.5-d,0.,1.);}
float box(vec2 p,vec2 lo,vec2 hi){vec2 a=clamp(p-lo,0.,1.)*clamp(hi-p,0.,1.);return a.x*a.y;}
float disc(vec2 p,vec2 c,float r){return r>.05?cover(length(p-c)-r):0.;}
float ellipse(vec2 p,vec2 c,vec2 r,float a){vec2 d=p-c;d=vec2(cos(a)*d.x+sin(a)*d.y,-sin(a)*d.x+cos(a)*d.y);float k=length(d/r);return cover((k-1.)*min(r.x,r.y));}
// World-anchored parallel cuts across direction d: period and width in cell heights, so lines run on from cell to cell.
float cuts(vec2 w,vec2 d,float period,float width,float px){
  if(width<=0.)return 0.;
  float proj=dot(vec2(-d.y,d.x),w);
  return cover((abs(fract(proj/period+.5)-.5)*period-width*.5)*px);
}
// Lays an ink over what is already down, multiplying where they overlap, as transparent inks do on paper.
void lay(inout vec3 rgb,inout float a,vec3 c,float k){
  float next=a+k*(1.-a);
  rgb=next>0.?(rgb*a*(1.-k)+mix(c,rgb*c,a)*k)/next:c;
  a=next;
}
vec4 drawAt(vec2 frag){
  vec2 DIR=uDir;
  // The pitch is the atlas cell, or a fractional one under cellFit 'fill', where each glyph sits centred in its stretched cell.
  vec2 cell=floor(frag/uPitch);
  vec4 ink=texelFetch(uCells,ivec2(cell),0),under=texelFetch(uUnder,ivec2(cell),0);
  vec2 local=frag-cell*uPitch;
  float coverage;
  vec3 rgb=ink.rgb;
  // Scatter and inlay: the cell's strength, read back from its ink, and the ink itself at full strength.
  float strength=1.;
  if(uFade.w>.5){
    float top=max(rgb.r,max(rgb.g,rgb.b));
    strength=uSourceColor>.5?top:clamp(top/max(max(uFade.r,max(uFade.g,uFade.b)),.004),0.,1.);
    rgb=uSourceColor>.5?rgb/max(top,.004):uFade.rgb;
  }
  if(uMark==0||uMark==17){
    float index=floor(ink.a*255.+.5);
    // Inlay shuffle: every tiled cell takes a letter from the upper charset, traded for a neighbour a few times a second, so a
    // tiled body flickers through its letters rather than banding by tone; the tile's shade still carries the tone.
    float hs=hash(cell*.917+uInlay.z*1.37);
    if(uMark==17&&uInlay.y>0.&&index>0.&&(index>=uInlay.w*.62||strength>=.2))index=clamp(max(index,ceil(uInlay.w*.62)+1.)+floor((hs-.5)*(2.*uInlay.y+1.)),ceil(uInlay.w*.62),uInlay.w-1.);
    ivec2 tile=ivec2(int(mod(index,uColumns)),int(floor(index/uColumns)));
    vec2 texel=floor(local-floor((uPitch-uCell)*.5));
    coverage=all(greaterThanEqual(texel,vec2(0.)))&&all(lessThan(texel,uCell))?texelFetch(uAtlas,tile*ivec2(uCell)+ivec2(texel),0).a:0.;
    if(uMark==17){
      // Inlay: a gapped tile in the ink, lighter the denser the cell, with its character set into it in a darker shade. Faint
      // cells keep only the character, so a shape's edge frays into specks; empty cells show a hairline grid.
      vec2 p=local+.5;
      float gap=max(1.,floor(min(uPitch.x,uPitch.y)*.08+.5));
      float plate=index>0.?smoothstep(.2,.32,strength)*box(p,vec2(0.),uPitch-gap):0.;
      // Tile and letter are the ink at two strengths over whatever ground lies below, so the inlay reads on light and dark pages:
      // the tile strengthens with the tone and the letter is cut back toward the ground.
      float face=(.18+.8*smoothstep(.05,.8,strength))*plate;
      // With shuffle on, tiles also vary a little in shade, as worn inlay does.
      if(uInlay.y>0.)face*=.8+.34*hs;
      float speck=coverage*min(1.,strength*6.)*(1.-plate);
      float grid=index>0.?0.:(1.-box(p,vec2(0.),uPitch-1.))*.035;
      float a=mix(face,face*.22,coverage*plate)+speck;
      // Accents: a few lit tiles carry a coloured letter, a tinted tile or a white glint, picked afresh with the seed.
      float ha=hash(cell*1.31+uInlay.z*.71+vec2(7.3,1.9));
      if(plate>0.&&ha<uInlay.x){
        float pick=hash(cell+uInlay.z*2.11+vec2(3.1,8.7));
        vec3 hue=pick<.16?vec3(.86,.27,.27):pick<.3?vec3(.92,.55,.2):pick<.42?vec3(.9,.78,.25):pick<.58?vec3(.35,.72,.38):pick<.72?vec3(.3,.72,.8):pick<.84?vec3(.32,.42,.92):vec3(.66,.42,.86);
        float kind=ha/uInlay.x;
        if(kind<.55){float k=coverage*plate;rgb=mix(rgb,hue,k);a=mix(a,1.,k);}
        else if(kind<.88){rgb=mix(rgb,hue,.55);}
        else{float k=coverage*plate;rgb=mix(rgb,vec3(1.),1.-k);a=mix(max(a,.96),face*.3,k);}
      }
      coverage=a>0.?a:grid;
    } else coverage*=strength;
  } else if(uMark==1){
    // Halftone: dot area follows tone, so midtones read true; edges are antialiased to one device pixel.
    float r=sqrt(ink.a)*min(uPitch.x,uPitch.y)*.5*uDotScale;
    coverage=ink.a>.003?clamp(r-length(local-uPitch*.5)+.5,0.,1.):0.;
  } else if(ink.a<=0.){
    coverage=0.;
  } else {
    float tone=ink.a,side=min(uPitch.x,uPitch.y);
    vec2 q=local/uPitch,c=uPitch*.5,p=local+.5;
    // Tiles fade with the tone in one ink, as the Studio's do; in source colour the colour already carries it.
    float fade=uSourceColor>.5?1.:tone,gap=max(.5,uPitch.x*.06),grain=hash(cell+SEED);
    vec2 w=(cell+q)*uPitch/uPitch.y;
    if(uMark==2)coverage=fade;
    else if(uMark==3)coverage=box(p,vec2(0.),uPitch-gap)*fade;
    else if(uMark==4){
      // Lego: a gapped brick, lit from above, with a raised stud ringed by its shadow.
      coverage=box(p,vec2(0.),uPitch-gap)*fade;
      rgb*=1.06-.14*q.y;
      float r=side*.28,d=length(local-c)-r,lit=clamp(dot(c-local,vec2(.6,.8))/r,-1.,1.);
      rgb=mix(rgb,mix(rgb,vec3(1.),.2+.12*lit),cover(d));
      rgb=mix(rgb,rgb*.72,cover(abs(d)-max(.5,side*.04)));
    } else if(uMark==5){
      // Voxel: an isometric cube; top, left and right faces at full, .72 and .42 strength.
      float h=.5*abs(q.x-.5);
      coverage=cover(-min(q.y-h,1.-h-q.y)*uPitch.y)*cover(-min(q.x,1.-q.x)*uPitch.x);
      coverage*=mix(q.x<.5?.72:.42,1.,cover((q.y-(.5-h))*uPitch.y))*fade;
    } else if(uMark==6){
      // Disco: a gapped mirror tile, its upper facet catching light and its lower in shade.
      coverage=box(p,vec2(0.),uPitch-gap)*fade;
      rgb=q.y<.35?mix(rgb,vec3(1.),.1+grain*.25):q.y>.65?rgb*.75:rgb;
    } else if(uMark==18){
      // Tick: a printed glow. A smooth wash carries the light; over it every cell holds one short upright tick whose strength
      // steps through four levels by a 4x4 ordered threshold, so the mid tones read as a crisp dither of ticks that brightens
      // toward the light and melts into the wash at its core. With a ramp the wash runs through it and the ticks sit a step up.
      ivec2 b=ivec2(mod(cell,4.));
      float th=(BAYER[b.y*4+b.x]+.5)/16.;
      float tw=max(1.,floor(uPitch.x*.28+.5)),tl=max(2.,floor(uPitch.y*.46+.5));
      vec2 lo=floor(c-vec2(tw,tl)*.5);
      float bar=box(p,lo,lo+vec2(tw,tl));
      float lvl=clamp(floor(tone*4.+th)/4.,0.,1.);
      float melt=1.-smoothstep(.7,.96,tone);
      float at=bar*melt*(.42+.58*lvl);
      bool ramped=uRampCount>1.5&&uSourceColor<.5;
      float aw=ramped?pow(smoothstep(.08,.88,tone),1.4):tone*tone*.92;
      vec3 W=ramped?rampAt(tone):rgb,T=ramped?rampAt(min(1.,lvl+.38)):rgb;
      float a=at+aw*(1.-at);
      rgb=a>0.?(T*at+W*aw*(1.-at))/a:W;
      coverage=a;
    } else if(uMark==19){
      // Bayer: one gapped square a cell, on or off by a 4x4 ordered threshold at two strengths, so a picture steps through
      // empty, half and full squares in the brand's tones, as pixel-dithered art does.
      ivec2 b=ivec2(mod(cell,4.));
      float th=(BAYER[b.y*4+b.x]+.5)/16.,g=max(1.,floor(min(uPitch.x,uPitch.y)*(1.-uDotScale)+.5));
      float lvl=tone>.5+th*.5?1.:tone>th*.5?.5:0.;
      // An empty cell keeps a small faint square, so the ground reads as a dot grid that the picture fills.
      vec2 d=floor(c-max(1.,floor(min(uPitch.x,uPitch.y)*.3))*.5);
      coverage=lvl>0.?box(p,vec2(0.),uPitch-g)*lvl:box(p,d,d+max(1.,floor(min(uPitch.x,uPitch.y)*.3)))*.35;
    } else if(uMark==7){
      // Dither: an ordered 4x4 Bayer screen at about five dots a cell, lit where the cell's tone passes the threshold.
      ivec2 b=ivec2(mod(floor(frag/max(1.,floor(side/5.))),4.));
      coverage=tone>(BAYER[b.y*4+b.x]+.5)/16.?1.:0.;
    } else if(uMark==8){
      // Hex: a flat-topped hexagon filling the cell.
      vec2 h=abs((local-c)/(uPitch*.49));
      coverage=cover(max(h.y-.866,h.x*.866+h.y*.5-.866)*side*.49)*fade;
    } else if(uMark==9){
      // LED: a round lamp with a soft halo and a specular glint, separated by an unlit matrix.
      float r=side*.39,d=length(local-c);
      coverage=max(cover(d-r),.3*exp(-pow(max(0.,d-r)/(side*.12),2.)))*fade;
      rgb=mix(rgb,vec3(1.),.35*disc(local,uPitch*vec2(.43,.4),side*.11));
    } else if(uMark==10){
      // CMYK: the cell's hue separated into offset cyan, magenta and yellow dots, each sized by its share of the tone. The
      // key screen carries the neutral share in the ink's own lightness, since a light ink on a dark page has no black.
      float top=max(rgb.r,max(rgb.g,rgb.b)),low=min(rgb.r,min(rgb.g,rgb.b));
      vec3 cmy=(top-rgb)/max(top,.001);
      float a=0.;vec3 col=vec3(1.);
      lay(col,a,vec3(top),disc(local,c,side*.48*sqrt(tone*low/max(top,.001))));
      lay(col,a,vec3(0.,1.,1.),disc(local,uPitch*vec2(.36,.36),side*.48*sqrt(tone*cmy.x)));
      lay(col,a,vec3(1.,0.,1.),disc(local,uPitch*vec2(.64,.36),side*.48*sqrt(tone*cmy.y)));
      lay(col,a,vec3(1.,1.,0.),disc(local,uPitch*vec2(.5,.66),side*.48*sqrt(tone*cmy.z)));
      rgb=col;coverage=a;
    } else if(uMark==11||uMark==16){
      // Stipple and pointillism: four jittered marks a cell, their size following the tone.
      coverage=0.;vec3 col=rgb;
      for(int m=0;m<4;m++){
        vec2 o=vec2(float(m%2),float(m/2));
        float j=hash(cell*2.+o+SEED),jy=hash(cell+o*11.+SEED+1.);
        vec2 at=((o+.5)/2.+(vec2(j,jy)-.5)*ROUGH*.28)*uPitch;
        float r=min(min(min(at.x,uPitch.x-at.x),min(at.y,uPitch.y-at.y)),side*min(.245,.21*sqrt(tone)*(1.-ROUGH*j*.35)));
        float k=uMark==11?disc(local,at,r):ellipse(local,at,vec2(r,r*.64),j*3.14159);
        if(uMark==16&&k>coverage)col=uSourceColor>.5?clamp(rgb+(j-.5)*ROUGH*.25*vec3(1.,-.4,-1.),0.,1.):rgb*(1.+(j-.5)*ROUGH*.5);
        coverage=max(coverage,k);
      }
      rgb=col;
    } else if(uMark==12||uMark==13){
      // Engraving and crosshatch: parallel cuts whose weight follows the tone; crossings join only in the darker tones.
      float cv=tone*(1.-ROUGH*grain*.3),px=uPitch.y,P=uLine.x,W=uLine.y*.72*P;
      coverage=cuts(w,DIR,P,min(.94*P,W*cv),px);
      if(uMark==13){
        coverage=max(coverage,cuts(w,vec2(-DIR.y,DIR.x),P,min(.94*P,W*max(0.,cv*1.5-.3)),px)*step(.2,cv));
        coverage=max(coverage,cuts(w,normalize(DIR+vec2(-DIR.y,DIR.x)),P,min(.94*P,W*max(0.,cv*2.-1.2)),px)*step(.6,cv));
      }
      // Sparkle: now and then a lit cell catches a small bright square, picked afresh a few times a second.
      if(uLine.z>0.&&tone>.2&&hash(cell*1.7+uInlay.z*.53)<uLine.z){float sq=max(1.,floor(side*.3+.5));vec2 lo=floor(c-sq*.5);float k=box(p,lo,lo+sq);coverage=max(coverage,k);rgb=mix(rgb,vec3(1.),k*.6);}
    } else if(uMark==14){
      // Woodblock: broad carved bands in five stepped weights, their edges wavering along the grain.
      float cv=ceil(tone*(1.-ROUGH*grain*.3)*5.)/5.,width=min(.94,.72*cv);
      float proj=dot(vec2(-DIR.y,DIR.x),w),line=floor(proj+.5),along=dot(DIR,w);
      float cut=sin(along*5.3+line*1.9+SEED)*.5+sin(along*13.1+line)*.25;
      coverage=cover((abs(proj-line)-width*.5*(1.+ROUGH*cut*.5))*uPitch.y);
    } else if(uMark==15){
      // Risograph: two offset screens, the main ink and the coral second ink, misregistered along the screen angle.
      float split=uSourceColor>.5?clamp(.5+(rgb.r-rgb.b)*.5,0.,1.):.5,r=side*min(.48,.44*sqrt(tone));
      float a=0.;vec3 col=rgb;
      lay(col,a,rgb,disc(local,c,r*sqrt(.35+(1.-split)*.65)));
      lay(col,a,SECOND,disc(local,c+DIR*.2*.38*side,r*sqrt(.3+split*.7)*(1.-ROUGH*hash(cell+SEED+13.)*.3)));
      rgb=col;coverage=a;
    } else coverage=0.;
  }
  return vec4(rgb*coverage+under.rgb*(1.-coverage),coverage+under.a*(1.-coverage));
}
void main(){
  vec2 frag=vec2(gl_FragCoord.x,uResolution.y-gl_FragCoord.y);
  if(uPost2.y>0.){
    // Curvature: the picture bows outward as on a tube, normalised so its corners stay near the frame; outside it is empty.
    vec2 q=frag/uResolution-.5;
    float k=uPost2.y*.5;
    q=q*(1.+k*dot(q,q)*vec2(1.,1.))/(1.+k*.5);
    frag=(q+.5)*uResolution;
    if(frag.x<0.||frag.y<0.||frag.x>=uResolution.x||frag.y>=uResolution.y){outColor=vec4(0.);return;}
  }
  // Glitch: a few bands of rows slip sideways, new ones a few times a second, each with its colour split apart.
  float slip=0.;
  if(uPost3.y>0.){
    float band=floor(frag.y/(uPitch.y*1.5)),step=floor(uPost2.z*6.);
    if(hash(vec2(band,step))>1.-uPost3.y*.3)slip=(hash(vec2(band,step+3.))-.5)*uResolution.x*.1*uPost3.y;
    frag.x=clamp(frag.x+slip,0.,uResolution.x-1.);
  }
  vec4 c=drawAt(frag);
  if(slip!=0.){
    vec2 o=vec2(max(2.,abs(slip)*.15),0.);
    vec4 r=drawAt(clamp(frag+o,vec2(0.),uResolution-1.)),b=drawAt(clamp(frag-o,vec2(0.),uResolution-1.));
    c=vec4(r.r,c.g,b.b,max(c.a,max(r.a,b.a)));
  }
  if(uPost2.x>0.){
    // Chromatic split: red and blue drawn a little apart, more toward the edges.
    vec2 q=frag/uResolution-.5,d=q*dot(q,q)*uPost2.x*uResolution.y*.08+normalize(q+1e-5)*uPost2.x*1.5;
    vec4 r=drawAt(clamp(frag+d,vec2(0.),uResolution-1.)),b=drawAt(clamp(frag-d,vec2(0.),uResolution-1.));
    c=vec4(r.r,c.g,b.b,max(c.a,max(r.a,b.a)));
  }
  if(uPost.x>0.){
    // Bloom: the cells' light, blurred through its mip chain at two radii, laid over in screen-like fashion.
    vec2 uv=frag/uPitch/vec2(textureSize(uGlow,0));
    float l=log2(max(uPost.y,.5));
    vec3 g=textureLod(uGlow,uv,l).rgb*.55+textureLod(uGlow,uv,l+1.5).rgb*.45;
    vec3 add=g*uPost.x;
    c.rgb=c.rgb+add*(1.-c.rgb*.5);
    c.a=max(c.a,min(1.,max(add.r,max(add.g,add.b))));
  }
  if(uPost.z>0.){
    // Scanlines: two thin dark bands a text row, as on a tube.
    float s=.5-.5*cos(frag.y*6.2831853*uPost2.w/uPitch.y);
    c.rgb*=1.-uPost.z*.45*s;
  }
  if(uPost.w>0.){
    // Film grain, new each frame, in the drawn light only so a transparent ground stays clear.
    float n=hash(floor(frag)+fract(uPost2.z*7.13)*vec2(91.7,37.3))-.5;
    c.rgb=clamp(c.rgb+n*uPost.w*.22*c.a,0.,1.);
  }
  if(uPost3.w>0.&&c.a>0.){
    // Tint, on the colour before its alpha: 'color' keeps each character's lightness and takes the tint's hue.
    vec3 rgb=c.rgb/c.a,t=uTint.rgb,m;
    float lum=dot(rgb,vec3(.299,.587,.114));
    if(uTint.w<.5)m=clamp(t+(lum-dot(t,vec3(.299,.587,.114))),0.,1.);
    else if(uTint.w<1.5)m=rgb*t;
    else if(uTint.w<2.5)m=1.-(1.-rgb)*(1.-t);
    else m=mix(2.*rgb*t,1.-2.*(1.-rgb)*(1.-t),step(.5,rgb));
    c.rgb=mix(rgb,m,uPost3.w)*c.a;
  }
  if(uPost3.z>0.){
    // Film dust: sparse specks and short hairs of the ink, drifting to new places twice a second.
    vec2 g=floor(frag/max(2.,uPitch.y*.2));float tt=floor(uPost2.z*2.);
    float speck=step(1.-uPost3.z*.004,hash(g+tt*vec2(17.,29.)));
    vec2 h=floor(frag/vec2(max(2.,uPitch.y*.15),uPitch.y*3.));
    float hair=step(1.-uPost3.z*.0015,hash(h+tt*vec2(5.,11.)+3.))*step(abs(fract(frag.x/max(2.,uPitch.y*.15))-.5),.18);
    float k=max(speck,hair)*.7;
    c=vec4(c.rgb+uFade.rgb*k*(1.-c.a),c.a+k*(1.-c.a));
  }
  if(uPost3.x>0.){
    // Vignette: the drawn layer fades toward the edges, so it works over a light page and a dark one alike.
    vec2 q=frag/uResolution-.5;
    c*=1.-uPost3.x*smoothstep(.18,.72,length(q*vec2(uResolution.x/uResolution.y,1.)*.75));
  }
  outColor=c;
}`,ji=new Map;Sn=`#version 300 es
precision highp float;
precision highp sampler2D;
uniform vec2 uTexel;
out vec4 outColor;
vec2 here(){return gl_FragCoord.xy*uTexel;}
`,Xs=Sn+`
uniform sampler2D uVelocity;
uniform vec2 uFrom, uTo, uForce;
uniform float uAspect, uRadius;
float segment(vec2 p,vec2 a,vec2 b){vec2 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/max(dot(ba,ba),1e-8),0.,1.);return length(pa-ba*h);}
void main(){
  vec2 uv=here(),scale=vec2(uAspect,1.);
  float d=segment(uv*scale,uFrom*scale,uTo*scale);
  outColor=vec4(texture(uVelocity,uv).xy+uForce*exp(-d*d/(uRadius*uRadius)),0.,1.);
}`,qs=Sn+`
uniform sampler2D uVelocity;
void main(){
  vec2 uv=here();
  float l=texture(uVelocity,uv-vec2(uTexel.x,0.)).y,r=texture(uVelocity,uv+vec2(uTexel.x,0.)).y;
  float t=texture(uVelocity,uv+vec2(0.,uTexel.y)).x,b=texture(uVelocity,uv-vec2(0.,uTexel.y)).x;
  outColor=vec4(.5*(r-l-t+b),0.,0.,1.);
}`,Hs=Sn+`
uniform sampler2D uVelocity, uCurl;
uniform float uStrength, uDt;
void main(){
  vec2 uv=here();
  float l=texture(uCurl,uv-vec2(uTexel.x,0.)).x,r=texture(uCurl,uv+vec2(uTexel.x,0.)).x;
  float t=texture(uCurl,uv+vec2(0.,uTexel.y)).x,b=texture(uCurl,uv-vec2(0.,uTexel.y)).x,c=texture(uCurl,uv).x;
  vec2 force=.5*vec2(abs(t)-abs(b),abs(r)-abs(l));
  force=force/(length(force)+1e-4)*uStrength*c;
  force.y=-force.y;
  outColor=vec4(clamp(texture(uVelocity,uv).xy+force*uDt,-1000.,1000.),0.,1.);
}`,zs=Sn+`
uniform sampler2D uVelocity;
void main(){
  vec2 uv=here(),c=texture(uVelocity,uv).xy;
  float l=texture(uVelocity,uv-vec2(uTexel.x,0.)).x,r=texture(uVelocity,uv+vec2(uTexel.x,0.)).x;
  float t=texture(uVelocity,uv+vec2(0.,uTexel.y)).y,b=texture(uVelocity,uv-vec2(0.,uTexel.y)).y;
  if(uv.x-uTexel.x<0.)l=-c.x;
  if(uv.x+uTexel.x>1.)r=-c.x;
  if(uv.y+uTexel.y>1.)t=-c.y;
  if(uv.y-uTexel.y<0.)b=-c.y;
  outColor=vec4(.5*(r-l+t-b),0.,0.,1.);
}`,Ws=Sn+`
uniform sampler2D uSource;
uniform float uAmount;
void main(){outColor=vec4(texture(uSource,here()).x*uAmount,0.,0.,1.);}`,Vs=Sn+`
uniform sampler2D uPressure, uDivergence;
void main(){
  vec2 uv=here();
  float l=texture(uPressure,uv-vec2(uTexel.x,0.)).x,r=texture(uPressure,uv+vec2(uTexel.x,0.)).x;
  float t=texture(uPressure,uv+vec2(0.,uTexel.y)).x,b=texture(uPressure,uv-vec2(0.,uTexel.y)).x;
  outColor=vec4((l+r+b+t-texture(uDivergence,uv).x)*.25,0.,0.,1.);
}`,js=Sn+`
uniform sampler2D uPressure, uVelocity;
void main(){
  vec2 uv=here();
  float l=texture(uPressure,uv-vec2(uTexel.x,0.)).x,r=texture(uPressure,uv+vec2(uTexel.x,0.)).x;
  float t=texture(uPressure,uv+vec2(0.,uTexel.y)).x,b=texture(uPressure,uv-vec2(0.,uTexel.y)).x;
  outColor=vec4(texture(uVelocity,uv).xy-vec2(r-l,t-b),0.,1.);
}`,$s=Sn+`
uniform sampler2D uVelocity;
uniform float uDt, uDissipation;
void main(){
  vec2 uv=here();
  vec2 back=uv-uDt*texture(uVelocity,uv).xy*uTexel;
  outColor=vec4(texture(uVelocity,back).xy/(1.+uDissipation*uDt),0.,1.);
}`;xl=`#version 300 es
precision highp float;
precision highp int;
uniform sampler2D uSource;
uniform int uLevel;
float lum(vec3 c){ return dot(c,vec3(.2126,.7152,.0722)); }
`,Ys=`${xl}
uniform ivec2 uSize;
out vec4 o;
void main(){
  int ring=max(1,int(floor(float(min(uSize.x,uSize.y))*.03+.5)));
  float clear=0.,sum=0.,square=0.,count=0.;
  for(int y=0;y<128;y++){
    if(y>=uSize.y)break;
    for(int x=0;x<128;x++){
      if(x>=uSize.x)break;
      vec4 c=texelFetch(uSource,ivec2(x,y),uLevel);
      if(c.a*255.<249.5)clear+=1.;
      if(x>=ring&&y>=ring&&x<uSize.x-ring&&y<uSize.y-ring)continue;
      float l=lum(c.rgb);sum+=l;square+=l*l;count+=1.;
    }
  }
  float ground=sum/max(1.,count);
  o=vec4(clear/float(uSize.x*uSize.y),ground,sqrt(max(0.,square/max(1.,count)-ground*ground)),1.);
}`,Ks=`${xl}
uniform sampler2D uStats;
out vec4 o;
void main(){
  vec4 stats=texelFetch(uStats,ivec2(0),0);
  vec4 c=texelFetch(uSource,ivec2(gl_FragCoord.xy),uLevel);
  if(stats.x>.01){o=vec4(0.,0.,0.,c.a);return;}
  if(stats.z>=.07){o=vec4(1.,0.,0.,1.);return;}
  float t=clamp((abs(lum(c.rgb)-stats.y)-.035)/.12,0.,1.);
  o=vec4(0.,0.,0.,t*t*(3.-2.*t));
}`,mo=new WeakMap,er=new Set,$i=new Set,Rn=0,ko=0,Yi=null,va=120,yl=new Float64Array(va),nr=0,Ml=(e=nr)=>{let n=Math.min(e,nr),t=new Array(n);for(let a=0;a<n;a++)t[a]=yl[(Cr-n+a)%va];return t},Qn=0,Cr=0,Lr=1,aa=0,Ki=0;Ao=()=>Lr;Qi=1e3/60,Ji=-1/0;_r=new Set,Fo=new Set,So=new Set,Lo=new Set,Po=new Set,ma=new Map,po=!1,Zi=null,oa=null,ia=null,wr=null,el=e=>{let n=null;for(let t of _r){if(t.target===window){(!t.near||t.near()||t.inside)&&t.move(e);continue}n??(n=e.composedPath()),n.includes(t.target)?(t.inside=!0,t.move(e)):t.inside&&(t.inside=!1,t.leave())}},Js=()=>{for(let e of _r)e.inside=!1,e.leave()},Zs=()=>{for(let e of[...Fo])e()},ec=()=>{for(let e of[...So])e()},tl=()=>{for(let e of[...Lo])e()},tc=e=>{for(let n of[...Po])n(e)},nl=e=>{Ro=-1,queueMicrotask?.(wl);let n=e.currentTarget??(typeof document>"u"?null:document);for(let t of[...(n&&ma.get(n))??[]])t()};rr=(e,n)=>(e.add(n),rl(),()=>{e.delete(n)&&rl()});ba=e=>rr(Fo,e),wa=e=>rr(So,e),_o=e=>rr(Lo,e);Ro=-1,go=null;Jn=new Map,Pr=0;Er=new Map,Yn=null,vo=new Map,El=e=>n=>{for(let t of n)for(let a of[...e.get(t.target)??[]])a(t)},Tl=(e,n,t)=>{let a=e.get(n);return a?(a.add(t),!1):(e.set(n,new Set([t])),!0)},kl=(e,n,t)=>{let a=e.get(n);return!(!a?.delete(t)||a.size)&&(e.delete(n),!0)};al=new WeakMap;nc=268435456,la=[1,.85,.7,.58,.5],Fl=class{constructor(e,n){this.gl=e,this.onChange=n,this.level=0,this.overloaded=!1,this.queries=[],this.open=null,this.drew=!1,this.gpuMs=[],this.cpuMs=[],this.changedAt=0,this.checkedAt=-1/0,this.frameNo=0,this.timer=e.getExtension("EXT_disjoint_timer_query_webgl2")}begin(){if(!this.drew&&(this.drew=!0,this.timer&&!this.open&&this.queries.length<4&&!(7&this.frameNo++))){let e=this.gl.createQuery();e&&(this.gl.beginQuery(this.timer.TIME_ELAPSED_EXT,e),this.open=e)}}end(e,n){let t=this.gl,a=this.timer;if(this.drew&&(this.cpuMs.push(n),this.cpuMs.length>60&&this.cpuMs.shift(),a&&this.open&&(t.endQuery(a.TIME_ELAPSED_EXT),this.queries.push({query:this.open,frame:e}),this.open=null)),this.drew=!1,a&&this.queries.length&&t.getQueryParameter(this.queries[0].query,t.QUERY_RESULT_AVAILABLE)){let o=t.getParameter(a.GPU_DISJOINT_EXT);for(;this.queries.length&&t.getQueryParameter(this.queries[0].query,t.QUERY_RESULT_AVAILABLE);){let{query:l}=this.queries.shift();o||(this.gpuMs.push(t.getQueryParameter(l,t.QUERY_RESULT)/1e6),this.gpuMs.length>60&&this.gpuMs.shift()),t.deleteQuery(l)}}this.adapt(e)}skip(){this.drew=!1}reset(){this.queries=[],this.open=null,this.gpuMs=[],this.cpuMs=[]}adapt(e){if(e-this.checkedAt<250)return;this.checkedAt=e;let n=bl(),t=this.gpuMs.length>=5&&Math.min(...this.gpuMs.slice(-5))>1.5*n,a=this.gpuMs.length>=10||t?this.gpuMs:null,o;if(a)o=a.slice().sort((c,i)=>c-i)[Math.floor(.75*a.length)]/n;else{if(nr<30||this.cpuMs.length<10)return;let c=Ml(30).sort((u,f)=>u-f),i=this.cpuMs.slice().sort((u,f)=>u-f)[this.cpuMs.length>>1];o=c[Math.floor(.75*c.length)]/n>1.6&&i<.5*n?1:.5}if(this.overloaded=o>.8&&this.atMinimum,e-this.changedAt<(o>.8?800:4e3))return;let l=this.level;o>2?l=la.length-1:o>.8&&l<la.length-1?l++:o<.3&&l>0&&l--,l!==this.level&&(this.level=l,this.changedAt=e,this.gpuMs=[],this.cpuMs=[],this.onChange())}get scale(){return la[this.level]}get atMinimum(){return this.level===la.length-1}},rc=class{constructor(){this.lost=!1,this.programs=new Map,this.atlases=new Map,this.vertex=null,this.vao=null,this.clients=new Set,this.parallel=null,this.lostTimer=0,this.renderer="",this.forgetState=()=>{},this.onLost=e=>{e.preventDefault(),this.lost=!0,this.forgetState(),this.reset();for(let n of[...this.clients])n.lost();clearTimeout(this.lostTimer),this.lostTimer=setTimeout(()=>{if(this.lost){this.canvas.removeEventListener?.("webglcontextlost",this.onLost),this.canvas.removeEventListener?.("webglcontextrestored",this.onRestored);try{this.create()}catch{return}this.restored()}},1e3)},this.onRestored=()=>{clearTimeout(this.lostTimer),this.lost=!1,this.forgetState(),this.restored()},this.idleTimer=0,this.create()}create(){let e=null,n=null,t={alpha:!0,antialias:!1,depth:!1,stencil:!1,premultipliedAlpha:!0,preserveDrawingBuffer:!0,powerPreference:"high-performance"};if(typeof document<"u"&&(e=document.createElement("canvas"),n=e.getContext("webgl2",t)),!n&&typeof OffscreenCanvas=="function")try{e=new OffscreenCanvas(1,1),n=e.getContext("webgl2",t)}catch{n=null}if(!n||!e)throw new Error("WebGL2 is not available for the glyph field.");this.canvas=e,this.gl=n,this.forgetState=Al(n),this.lost=!1,e.width=e.height=1,this.parallel=n.getExtension("KHR_parallel_shader_compile");let a=this.frames?.level??0;this.frames=new Fl(n,()=>{for(let c of[...this.clients])c.rescale()}),this.frames.level=a;let o=n.getExtension("WEBGL_debug_renderer_info");this.renderer=String(n.getParameter(o?o.UNMASKED_RENDERER_WEBGL:n.RENDERER)??""),e.addEventListener?.("webglcontextlost",this.onLost),e.addEventListener?.("webglcontextrestored",this.onRestored);let l=!n.getExtension("EXT_color_buffer_float")&&!n.getExtension("EXT_color_buffer_half_float");this.program(vl(l)),this.program(To(0))}restored(){for(let e of[...this.clients])e.restored()}reset(){this.programs.clear(),this.atlases.clear(),this.vertex=null,this.vao=null,this.frames.reset()}join(e){this.clients.add(e),clearTimeout(this.idleTimer)}leave(e){this.clients.delete(e),this.clients.size?this.fit():(this.lost||(this.canvas.width=this.canvas.height=1,this.frames.level=0),clearTimeout(this.idleTimer),this.idleTimer=setTimeout(()=>{this.clients.size||this.dispose()},3e3))}dispose(){if(clearTimeout(this.lostTimer),this.canvas.removeEventListener?.("webglcontextlost",this.onLost),this.canvas.removeEventListener?.("webglcontextrestored",this.onRestored),!this.lost)try{this.gl.getExtension("WEBGL_lose_context")?.loseContext()}catch{}this.reset(),gn===this&&(gn=null)}program(e){let n=this.programs.get(e);if(n)return n;let t=this.gl,a=(i,u)=>{let f=t.createShader(i);return t.shaderSource(f,u),t.compileShader(f),f};this.vertex??(this.vertex=a(t.VERTEX_SHADER,`#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0.,1.);}`));let o=t.createProgram(),l=a(t.FRAGMENT_SHADER,e);t.attachShader(o,this.vertex),t.attachShader(o,l),t.linkProgram(o);let c={program:o,locations:null,fragment:l};return this.programs.set(e,c),c}linked(e,n=!1){if(e.locations)return!0;let t=this.gl;if(!n&&this.parallel&&!t.getProgramParameter(e.program,this.parallel.COMPLETION_STATUS_KHR))return!1;if(!t.getProgramParameter(e.program,t.LINK_STATUS)){if(t.isContextLost())return!1;throw new Error(e.fragment&&t.getShaderInfoLog(e.fragment)||t.getProgramInfoLog(e.program)||"Glyph field program failed to link.")}let a={};for(let o=t.getProgramParameter(e.program,t.ACTIVE_UNIFORMS)-1;o>=0;o--){let l=t.getActiveUniform(e.program,o).name.replace(/\[0\]$/,"");a[l]=t.getUniformLocation(e.program,l)}return e.locations=a,!0}get canCompileInParallel(){return!!this.parallel}vertexArray(){return this.vao??(this.vao=this.gl.createVertexArray())}atlas(e,n,t){let a=this.atlases.get(e);if(a)a.refs||(this.atlases.delete(e),this.atlases.set(e,a));else{let o=this.gl,l=o.createTexture();o.bindTexture(o.TEXTURE_2D,l);for(let[c,i]of[[o.TEXTURE_MIN_FILTER,o.NEAREST],[o.TEXTURE_MAG_FILTER,o.NEAREST],[o.TEXTURE_WRAP_S,o.CLAMP_TO_EDGE],[o.TEXTURE_WRAP_T,o.CLAMP_TO_EDGE]])o.texParameteri(o.TEXTURE_2D,c,i);a={key:e,texture:l,refs:0,final:!1,users:new Set,bytes:0},this.atlases.set(e,a),this.paintAtlas(a,n)}return a.refs++,a.users.add(t),a}hasAtlas(e){return this.atlases.has(e)}paintAtlas(e,n){let t=this.gl,{image:a,final:o}=n();t.bindTexture(t.TEXTURE_2D,e.texture),t.pixelStorei(t.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),t.pixelStorei(t.UNPACK_FLIP_Y_WEBGL,!1),t.texImage2D(t.TEXTURE_2D,0,t.RGBA8,t.RGBA,t.UNSIGNED_BYTE,a),e.bytes=a.width*a.height*4,e.final=o;for(let l of[...e.users])l()}releaseAtlas(e,n){e&&e.users.delete(n)&&(--e.refs>0||this.evictAtlases())}evictAtlases(){let e=[...this.atlases.values()].filter(t=>!t.refs),n=e.length-32;for(let t of e){if(n<=0&&!this.overBudget)break;n--,this.atlases.delete(t.key),this.lost||this.gl.deleteTexture(t.texture)}}fit(){if(this.lost)return;let e=1,n=1;for(let o of this.clients){let[l,c]=o.size();e=Math.max(e,l),n=Math.max(n,c)}let t=this.canvas,a=o=>256*Math.ceil(o/256);t.width*t.height>a(e)*a(n)*2&&(t.width=a(e),t.height=a(n))}get bytes(){let e=this.canvas.width*this.canvas.height*4*2;for(let n of this.clients)e+=n.bytes();for(let n of this.atlases.values())e+=n.bytes;return e}get overBudget(){return this.bytes>nc}get roomy(){return this.bytes<2281701376e-1}begin(e,n){let t=this.canvas;if(t.width<e||t.height<n){let a=o=>256*Math.ceil(o/256);t.width=Math.max(t.width,a(e)),t.height=Math.max(t.height,a(n))}this.frames.begin()}present(e,n,t){e.globalCompositeOperation="copy",e.imageSmoothingEnabled=!1,e.drawImage(this.canvas,0,this.canvas.height-t,n,t,0,0,n,t)}endFrame(e){this.lost?this.frames.skip():this.frames.end(e,performance.now()-ko)}get level(){return this.frames.level}get overloaded(){return this.frames.overloaded}get scale(){return this.frames.scale}get atMinimum(){return this.frames.atMinimum}},gn=null,ol=!1;Sl=()=>gn,Ll=new WeakSet,Pl=e=>Ll.has(e),ac=/^[\u1100-\u115f\u2e80-\ua4cf\uac00-\ud7a3\uf900-\ufaff\ufe30-\ufe4f\uff00-\uff60\uffe0-\uffe6]|^[\u{20000}-\u{3fffd}]/u,Cl=e=>ac.test(e),oc=class{constructor(e,n,t){this.previous=null,this.peak=0,this.width=e,this.height=n,this.span=t??Math.min(e,n);let a=e*n;this.pixels=new Uint8Array(4*a),this.signal=new Float32Array(a),this.offsetX=new Float32Array(a),this.offsetY=new Float32Array(a),this.driftX=new Float32Array(a),this.driftY=new Float32Array(a),this.u=new Float32Array(a),this.v=new Float32Array(a),this.ink=new Float32Array(a),this.a=new Float32Array(a),this.b=new Float32Array(a),this.c=new Float32Array(a),this.pressure=new Float32Array(a),this.pressureNext=new Float32Array(a),this.divergence=new Float32Array(a),this.curl=new Float32Array(a)}get active(){return this.peak>2e-4}clear(){for(let e of[this.u,this.v,this.ink,this.a,this.b,this.c,this.pressure,this.pressureNext,this.divergence,this.curl,this.signal,this.pixels,this.offsetX,this.offsetY,this.driftX,this.driftY])e.fill(0);this.previous=null,this.peak=0}leave(){this.previous=null}move(e,n,t,a=performance.now()){if(!Number.isFinite(e+n+t+a))return;e=Math.max(0,Math.min(1,e)),n=Math.max(0,Math.min(1,n)),t=Math.max(.1,Math.min(1,t));let o=this.previous;if(this.previous={x:e,y:n,time:a},!o)return;let l=(e-o.x)*(this.width-1),c=(n-o.y)*(this.height-1),i=Math.hypot(l,c);if(i<.001)return;let u=this.span,f=a>o.time?Math.max(1/240,(a-o.time)/1e3):1/60,h=Math.min(12,i/u/f),x=1-Math.exp(-h/2.2),b=u*(.022+.075*t)*(.65+.95*x),v=Math.min(128,Math.max(1,Math.ceil(i/(.4*b)))),d=i/b*(.32+.22*x)/v,m=l/i,P=c/i,r=-P,G=m,ee=i*(2+18*x)/v;for(let w=0;w<v;w++){let B=(w+.5)/v,ce=(o.x+(e-o.x)*B)*(this.width-1),Fe=(o.y+(n-o.y)*B)*(this.height-1),qe=Math.max(1,Math.floor(ce-3*b)),Te=Math.min(this.width-2,Math.ceil(ce+3*b)),T=Math.max(1,Math.floor(Fe-3*b)),H=Math.min(this.height-2,Math.ceil(Fe+3*b));for(let W=T;W<=H;W++)for(let N=qe;N<=Te;N++){let C=((N-ce)*m+(W-Fe)*P)/b,ae=((N-ce)*r+(W-Fe)*G)/b,Je=Math.exp(-C*C*.65-ae*ae*1.7),be=W*this.width+N;this.ink[be]=1-(1-this.ink[be])*Math.exp(-Je*d);let Ce=1-ae*ae*.55,Ne=C*ae*.7;this.u[be]=Math.max(-80,Math.min(80,this.u[be]+(m*Ce+r*Ne)*Je*ee)),this.v[be]=Math.max(-80,Math.min(80,this.v[be]+(P*Ce+G*Ne)*Je*ee))}}this.peak=1}read(e,n,t){let a=0|(n=Math.max(.5,Math.min(this.width-1.5,n))),o=0|(t=Math.max(.5,Math.min(this.height-1.5,t))),l=n-a,c=t-o,i=o*this.width+a;return(e[i]*(1-l)+e[i+1]*l)*(1-c)+(e[i+this.width]*(1-l)+e[i+this.width+1]*l)*c}sample(e,n){return this.read(this.signal,e*(this.width-1),n*(this.height-1))}displacement(e,n,t){t[0]=this.read(this.offsetX,e*(this.width-1),n*(this.height-1)),t[1]=this.read(this.offsetY,e*(this.width-1),n*(this.height-1))}step(e){if(!this.active||!Number.isFinite(e))return;let n=Math.max(0,Math.min(.05,e)),t=this.width,a=this.height;for(;n>1e-7;){let o=Math.min(.016666666666666666,n);n-=o;let l=Math.exp(-1.9*o),c=Math.exp(-3.2*o);for(let u=1;u<a-1;u++)for(let f=1;f<t-1;f++){let h=u*t+f,x=Math.max(.5,Math.min(t-1.5,f-this.u[h]*o)),b=Math.max(.5,Math.min(a-1.5,u-this.v[h]*o)),v=0|x,d=0|b,m=x-v,P=b-d,r=d*t+v,G=(1-m)*(1-P),ee=m*(1-P),w=(1-m)*P,B=m*P;this.a[h]=(this.u[r]*G+this.u[r+1]*ee+this.u[r+t]*w+this.u[r+t+1]*B)*l,this.b[h]=(this.v[r]*G+this.v[r+1]*ee+this.v[r+t]*w+this.v[r+t+1]*B)*l,this.c[h]=(this.ink[r]*G+this.ink[r+1]*ee+this.ink[r+t]*w+this.ink[r+t+1]*B)*c}[this.u,this.a]=[this.a,this.u],[this.v,this.b]=[this.b,this.v],[this.ink,this.c]=[this.c,this.ink];for(let u=1;u<a-1;u++)for(let f=1;f<t-1;f++){let h=u*t+f;this.curl[h]=.5*(this.v[h+1]-this.v[h-1]-this.u[h+t]+this.u[h-t])}for(let u=1;u<a-1;u++)for(let f=1;f<t-1;f++){let h=u*t+f,x=Math.abs(this.curl[h+1])-Math.abs(this.curl[h-1]),b=Math.abs(this.curl[h+t])-Math.abs(this.curl[h-t]),v=Math.hypot(x,b)+1e-4,d=this.curl[h]*o*10,m=Math.hypot(this.u[h],this.v[h]);this.u[h]+=b/v*d,this.v[h]-=x/v*d;let P=Math.min(1,m/(Math.hypot(this.u[h],this.v[h])+1e-6));this.u[h]*=P,this.v[h]*=P,this.divergence[h]=-.5*(this.u[h+1]-this.u[h-1]+this.v[h+t]-this.v[h-t])}this.pressure.fill(0);for(let u=0;u<4;u++){for(let f=1;f<a-1;f++)for(let h=1;h<t-1;h++){let x=f*t+h;this.pressureNext[x]=.25*(this.divergence[x]+this.pressure[x-1]+this.pressure[x+1]+this.pressure[x-t]+this.pressure[x+t])}[this.pressure,this.pressureNext]=[this.pressureNext,this.pressure]}let i=0;for(let u=1;u<a-1;u++)for(let f=1;f<t-1;f++){let h=u*t+f;this.u[h]=Math.max(-80,Math.min(80,this.u[h]-.5*(this.pressure[h+1]-this.pressure[h-1]))),this.v[h]=Math.max(-80,Math.min(80,this.v[h]-.5*(this.pressure[h+t]-this.pressure[h-t]))),this.driftX[h]+=(3.6*this.u[h]-58*this.offsetX[h]-12*this.driftX[h])*o,this.driftY[h]+=(3.6*this.v[h]-58*this.offsetY[h]-12*this.driftY[h])*o,this.offsetX[h]=Math.max(-2,Math.min(2,this.offsetX[h]+this.driftX[h]*o)),this.offsetY[h]=Math.max(-2,Math.min(2,this.offsetY[h]+this.driftY[h]*o)),this.signal[h]=1-Math.exp(.06*-Math.hypot(this.u[h],this.v[h])-.16*this.ink[h]),i=Math.max(i,this.signal[h])}this.peak=i}if(this.active)for(let o=0;o<this.ink.length;o++){let l=Math.round(65535*Math.min(1,this.signal[o]));this.pixels[4*o]=l>>>8,this.pixels[4*o+1]=255&l,this.pixels[4*o+2]=Math.round(128+63.5*this.offsetX[o]),this.pixels[4*o+3]=Math.round(128+63.5*this.offsetY[o])}else this.clear()}};xo=new Float32Array(0);Tr=11,jt=e=>Math.max(0,Math.min(1,e)),Ee=(e,n,t)=>{let a=jt((t-e)/(n-e));return a*a*(3-2*a)};ic=class{constructor(e){this.n=e,this.arrays=[],this.next=0}take(e){this.next===this.arrays.length&&this.arrays.push(new Float32Array(this.n));let n=this.arrays[this.next++];return e?n.set(e):n.fill(0),n}reset(){this.next=0}},sa=null;Kn=(e,n,t)=>{let a=Math.max(0,Math.min(1,(t-e)/(n-e)));return a*a*(3-2*a)},sc=class{constructor(e,n){this.base=40,this.mass=0,this.calm=0,this.drift=[0,0],this.fade=3,this.age=0,this.peak=0,this.front=0,this.live=!1,this.bins=new Uint32Array(64),this.spare=new Float32Array(0),this.cols=Math.max(3,0|e),this.rows=Math.max(3,0|n);let t=this.cols*this.rows;this.h=new Float32Array(t),this.p=new Float32Array(t),this.speed=new Float32Array(t).fill(1),this.damp=new Float32Array(t).fill(1),this.wall=new Float32Array(t),this.trace=new Float32Array(t)}clear(){this.h.fill(0),this.p.fill(0),this.trace.fill(0),this.live=!1,this.peak=0}drop(e,n,t=1,a=3){let{cols:o,rows:l,h:c,p:i}=this,u=Math.max(1,a),f=Math.ceil(3*u);for(let h=Math.max(1,Math.floor(n-f));h<Math.min(l-1,Math.ceil(n+f));h++)for(let x=Math.max(1,Math.floor(e-f));x<Math.min(o-1,Math.ceil(e+f));x++){let b=x-e,v=h-n,d=(b*b+v*v)/(u*u),m=t*(1-d)*Math.exp(-d),P=h*o+x;c[P]+=m,i[P]+=m}this.age=0,this.live=!0,this.peak=Math.max(this.peak,t),this.front=Math.max(this.front,t)}step(e,n=1){if(!(this.live&&e>0))return this.live;e=Math.min(.05,e),this.age+=e;let{cols:t,rows:a,speed:o,damp:l,wall:c,trace:i}=this,u=Math.max(0,this.base*n),f=0;for(let T=0;T<o.length;T++)o[T]>f&&(f=o[T]);let h=Math.max(1,Math.min(8,Math.ceil(u*e*Math.sqrt(f)/.6))),x=this.calm,b=e/h,v=u*b*(u*b),d=this.mass*b*b,m=this.h,P=this.p;for(let T=0;T<h;T++){for(let W=1;W<a-1;W++)for(let N=1,C=W*t+1;N<t-1;N++,C++){let ae=m[C],Je=m[C-1]+m[C+1]+m[C-t]+m[C+t]-4*ae,be=i[C],Ce=be>.02?Math.max(0,1-Math.abs(ae)/be):0,Ne=x*Ce*Ce*b,pe=1-Math.min(.5,l[C]*b+Ne);P[C]=(ae+(ae-P[C])*pe+v*o[C]*Je-d*ae)*(1-c[C])*(1-Math.min(.5,.5*Ne))}let H=m;m=P,P=H}this.h=m,this.p=P;let r=this.drift[0]*e,G=this.drift[1]*e;(r||G)&&(this.carry(m,r,G),this.carry(P,r,G));for(let T=0;T<t;T++)m[T]=.5*m[t+T],m[(a-1)*t+T]=.5*m[(a-2)*t+T];for(let T=0;T<a;T++)m[T*t]=.5*m[T*t+1],m[T*t+t-1]=.5*m[T*t+t-2];let ee=Math.exp(-e*this.fade),w=0;for(let T=0;T<m.length;T++){let H=Math.abs(m[T]);H>w&&(w=H);let W=i[T]*ee;i[T]=H>=W?H:W<1e-4?0:W}this.peak=w;let B=this.bins.fill(0),ce=.05*w,Fe=0;for(let T=0;T<m.length;T++)m[T]>ce&&(B[Math.min(63,m[T]/w*64|0)]++,Fe++);let qe=0,Te=63;for(;Te>0&&(qe+=B[Te],!(qe>=.08*Fe));Te--);return this.front=Math.max(.15*w,(Te+1)/64*w),!(w<.004)||(this.clear(),!1)}carry(e,n,t){let{cols:a,rows:o}=this;this.spare.length!==e.length&&(this.spare=new Float32Array(e.length));let l=this.spare;for(let c=0,i=0;c<o;c++){let u=Math.min(o-1.001,Math.max(0,c-t)),f=0|u,h=u-f;for(let x=0;x<a;x++,i++){let b=Math.min(a-1.001,Math.max(0,x-n)),v=0|b,d=b-v,m=f*a+v;l[i]=(e[m]*(1-d)+e[m+1]*d)*(1-h)+(e[m+a]*(1-d)+e[m+a+1]*d)*h}}e.set(l)}slope(e,n){let{h:t,cols:a}=this,o=t.length;return n[0]=.5*(t[Math.min(o-1,e+1)]-t[Math.max(0,e-1)]),n[1]=.5*(t[Math.min(o-1,e+a)]-t[Math.max(0,e-a)]),n}};cc=["none","flow","orb","drift","swell","caustics","contour","aurora","ripple","halo","interference","mesh","cascade","constellation"],Zn=["glyph","dot","pixel","mosaic","lego","voxel","disco","dither","hex","led","cmyk","stipple","engraving","crosshatch","woodblock","risograph","pointillism","inlay","tick","bayer"],uc=[{value:"fluid",label:"Fluid",description:"An ink-in-water wake that bends the image and swirls the characters."},{value:"lantern",label:"Lantern",description:"A soft light follows the pointer and lifts the characters it passes, without distortion."},{value:"trail",label:"Trail",description:"The Asciify Trail: in the wake, sparse characters fill in and dense ones open up, then settle. No distortion."},{value:"loupe",label:"Loupe",description:"A glass loupe glides after the pointer and magnifies the characters it covers."},{value:"reveal",label:"Reveal",description:"Under a soft spotlight the characters take the source image's own colours. Best over a photo or video in one ink."},{value:"none",label:"Off",description:"The field stays still under the pointer."}],hc={radius:.13,strength:.5,trail:.45,follow:12},fc={bloom:0,bloomRadius:2,scanlines:0,grain:0,chroma:0,curvature:0,vignette:0,glitch:0,dust:0,tint:"",tintAmount:0,tintBlend:"color"},dc={strength:.55,radius:.45},pn={radius:.075,force:1,dissipation:1.6,refraction:.03,glow:.55,resolution:128,curl:24},mc={charset:" .,:-=+*#%@",cellSize:12,cellAspect:1,cellFit:"pixel",font:'ui-monospace, "SF Mono", Menlo, Consolas, monospace',fontWeight:500,glyphScale:.8,mark:"glyph",dotScale:.9,markAngle:-35,accents:0,shuffle:0,sample:"area",linePitch:.5,lineWeight:1,sparkle:0,textRepeat:"flow",glyphOrder:"tone",color:"ink",ink:"#f3ba32",highlight:"auto",background:"transparent",brightness:0,contrast:1,gamma:1,invert:!1,levels:"auto",blend:"auto",saturation:1.1,ramp:[],shade:.5,backdrop:0,fit:"cover",focus:{x:.5,y:.5},vignette:0,drift:0,scene:"flow",scale:1,clear:!1,speed:1,hover:"fluid",fluid:pn,lantern:hc,trail:dc,post:fc,scope:"all",tap:"surface",maxPixelRatio:2,respectReducedMotion:!0},Pe=(e,n,t,a)=>typeof e=="number"&&Number.isFinite(e)?Math.min(t,Math.max(n,e)):a,ga=(e,n)=>typeof e=="string"&&/^#([\da-f]{3}|[\da-f]{6})$/i.test(e.trim())?e.trim().toLowerCase():n,ll=/^[\u0020-\u007e\u00a0-\u02ff\u0370-\u0482\u048a-\u052f\u2010-\u20cf\u2100-\u2bff]*$/;kr=new Map;gc=(e,n,t)=>{let a=Zn.includes(e)?e:n;return(a==="glyph"||a==="inlay")&&pc(t)},vc=(e,n)=>{if(!Array.isArray(e))return n;let t=e.map(a=>ga(a,"")).filter(Boolean).slice(0,6);return t.length>=2?t:[]};Ar=e=>e.hover!=="fluid"||e.fluid?e.hover:"none";ul=!1,yc=/\.(mp4|webm|mov|m4v|ogv)(\?|#|$)/i,hl=/swiftshader|llvmpipe|softpipe|software|basic render/i;fl=new WeakMap;bc=[new Float64Array(1),new Float64Array(2),new Float64Array(3),new Float64Array(4)],Ir=(e,n,t,a)=>{let o=a!==void 0?4:t!==void 0?3:n!==void 0?2:1,l=bc[o-1];return l[0]=e,o>1&&(l[1]=n),o>2&&(l[2]=t),o>3&&(l[3]=a),l},Ue=(e,n,t)=>{n&&Fn(n,Ir(t))&&e.uniform1f(n,t)},It=(e,n,t)=>{n&&Fn(n,Ir(t))&&e.uniform1i(n,t)},Vt=(e,n,t,a)=>{n&&Fn(n,Ir(t,a))&&e.uniform2f(n,t,a)},cn=(e,n,t,a,o,l)=>{n&&Fn(n,Ir(t,a,o,l))&&e.uniform4f(n,t,a,o,l)},Fr=(e,n,t)=>{n&&Fn(n,t)&&e.uniform3fv(n,t)},bo=(e,n,t)=>{n&&Fn(n,t)&&e.uniform4fv(n,t)},wo=0,fa={alpha:!0,antialias:!1,depth:!1,stencil:!1,premultipliedAlpha:!0,powerPreference:"high-performance"},Bo=(e,n)=>`${e.fontWeight} ${Math.max(1,n.height*e.glyphScale)}px ${e.font}`,Dl=(e,n)=>`${Uo(e.charset).join("")}\0${Bo(e,n)}\0${n.width}x${n.height}x${n.columns}`;wc=(e,n,t)=>Ea(e,n,t),Ec=e=>Ul(e);dl=()=>{};Tc=/\.(mp4|webm|mov|m4v|ogv)(\?|#|$)/i,ml=null;da=e=>{let{source:n,onError:t,effects:a,interactionTarget:o,worker:l,label:c,...i}=e;return i};Gl={gravity:Ac,ripple:Fc,scatter:Sc}});function Vo(e){if(e)return Object.prototype.hasOwnProperty.call(Ho,e)?Ho[e].chars:e.startsWith(" ")?e:" "+e}function Gr(e,n){let t=Vo(n);if(!t)return e;if(Ur(e.mark))return{...e,charset:t,...Wo(t,e)};let a={...e,...Dc(e)};return{...a,mark:"glyph",charset:t,...Wo(t,a)}}function La(e,n=e.getBoundingClientRect()){if(e.isConnected===!1||typeof e.getClientRects=="function"&&e.getClientRects().length===0)return 1/0;let t=n.bottom<0?-n.bottom:n.top-jo();return t>0?t:0}function Uc(){try{let e=Nr?.querySelectorAll?.("dialog:modal");return e?.length?e[e.length-1]:null}catch{return null}}function Yl(e,n){if(e.eager)return void(e.wanted=!0);let t=jo(),a=La(e.host,n);!t||a<=2*t?e.wanted=!0:a>3*t&&(e.wanted=!1)}function Nc(e){let n=!1;for(let t of e)if(t?.target)for(let a of Bt)a.host===t.target&&(Yl(a,t.boundingClientRect??void 0),n=!0);n&&ir()}function Oc(e,n){return!n||!Pa||e.getBoundingClientRect().top>0==Pa>0?n:2*n}function $o(){ar||typeof requestIdleCallback!="function"||(ar=requestIdleCallback(Gc,{timeout:2e3}))}function Gc(e){ar=0;let n=[...Bt].filter(t=>!t.live&&t.prewarm&&!zo.has(t)).sort((t,a)=>La(t.host)-La(a.host));for(let t of n){if(e.timeRemaining()<2&&!e.didTimeout)return void $o();zo.add(t);try{t.prewarm()}catch{}}}function Xc(e){Nr!==e.doc&&(Nr=e.doc,Bt.clear(),Ra=Aa=Fa=Pa=0,Br=-1e9,Sa=typeof scrollY=="number"?scrollY:0),Kl(Nr),Bt.add(e);let n=(function(){let t=typeof IntersectionObserver=="function"?IntersectionObserver:null;if(!t)return null;if(vn?.ctor!==t){vn?.list.forEach(a=>a.disconnect()),vn={ctor:t,list:["200% 0px","300% 0px","0px"].map(a=>new t(Nc,{rootMargin:a}))};for(let a of Bt)vn.list.forEach(o=>o.observe(a.host))}return vn.list})();n?.forEach(t=>t.observe(e.host)),n?Yl(e):e.wanted=!0,ir(),e.live||$o()}function ir(e=!1){if(Go)Xo=!0;else{Go=!0;try{do{Xo=!1;let n=qo(),t=Ic();(e||(t===null?n-Br>16||n<Br:t!==Br))&&(Br=t??n,Aa=Fa=0);for(let d of Bt)d.host.isConnected===!1&&(d.wanted=!1);for(let d of Bt)d.live&&!d.wanted&&d.release();let a=[...Bt].filter(d=>d.live&&!d.shared),o=Uc(),l=d=>!!o&&!o.contains(d.host),c=d=>La(d.host)+(l(d)?Bc:0),i=d=>d.eager&&!l(d),u=()=>a.filter(d=>d.live&&!d.shared).map(d=>[d,c(d)+(i(d)?0:1e9)]).sort((d,m)=>m[1]-d[1]);for(let d=a.length-ql,m=d>0?u():[];d>0;d--)m.shift()?.[0].release();let f=Sl(),h=1*jo(),x=()=>[...Bt].filter(d=>d.live&&d.shared&&c(d)>h).sort((d,m)=>c(m)-c(d));if(f?.overBudget)for(let d of x()){if(!f.overBudget)break;d.release()}let b=[...Bt].filter(d=>d.wanted&&!d.live).map(d=>[d,d.eager?-1:c(d)]).map(([d,m])=>[d,m,m>0?Oc(d.host,m):m]).sort((d,m)=>d[2]-m[2]),v=0;for(let[d,m]of b){if(!Bt.has(d)||d.live)continue;if(f&&!f.roomy){let r=x()[0];if(!r||c(r)<=c(d)||(r.release(),!f.roomy))break}if(!d.eager&&(Aa>=4||Fa>=2)&&(!e||v)){Ra||(Ra=requestAnimationFrame(()=>{Ra=0,ir(!0)}));break}if(a.filter(r=>r.live&&!r.shared).length>=ql){let r=u()[0]?.[0];if(!r||(i(r)?!d.eager||c(r)<=c(d):!d.eager&&c(r)<=m))break;r.release()}let P=qo();d.mount(),Aa+=qo()-P,v++,d.eager||Fa++,d.live&&!d.shared&&a.push(d)}}while(Xo)}finally{Go=!1}}}function Hc(e,n=Ql){let t=`${n}\0${e}`,a=Wl.get(t);if(a)return a;let o={max:1,mean:1};try{let l=typeof document>"u"?null:Object.assign(document.createElement("canvas"),{width:48,height:48}).getContext("2d",{willReadFrequently:!0});if(l&&typeof l.getImageData=="function"){l.font=`500 36px ${n}`,l.textAlign="center",l.textBaseline="middle";let c=b=>{l.clearRect(0,0,48,48),l.fillStyle="#000",l.fillText(b,24,25);let v=l.getImageData(0,0,48,48).data,d=0;for(let m=3;m<v.length;m+=4)d+=v[m];return d/255},i=b=>[...b].filter(v=>v.trim()).map(c),u=b=>b.reduce((v,d)=>v+d,0)/Math.max(1,b.length),f=i(e),h=i(qc),x=c("@");f.length&&x>0&&u(h)>0&&(o={max:Math.max(...f)/x,mean:u(f)/u(h)})}}catch{}return Wl.set(t,o),o}function Wo(e,n){let{max:t,mean:a}=Hc(e,n.font??Ql),o=n.glyphScale??.8,l=n.gamma??1,c=n.fontWeight??500;return t>1.15?{glyphScale:Math.max(.3,o*Math.max(.62,t**-.36)),gamma:l,fontWeight:c}:a>1.5?{glyphScale:Math.max(.3,o*a**-.25),gamma:l,fontWeight:c}:t<.85?{glyphScale:Math.min(1.6,o*Math.min(1.3,t**-.3)),gamma:l,fontWeight:t<.6?Math.max(c,700):c}:{glyphScale:o,gamma:l,fontWeight:c}}function Yo(e,n){for(let t of or.get(e)?.keys()??[])t.getAttribute("src")!==n&&(t.src=n)}function Ko(e){let n=or.get(e);or.delete(e),n?.forEach(t=>t())}function Qo(e,n,t,a,o){let l=document.createElement("img");l.alt="",l.decoding="async",l.setAttribute("aria-hidden","true"),l.style.cssText=`${t};object-fit:cover`,l.style.opacity="1",l.dataset.asciiPoster="",l.src=n;let c=e.style.getPropertyValue("position"),i=typeof getComputedStyle=="function"&&getComputedStyle(e).position==="static";i&&e.style.setProperty("position","relative");let u=e.style.getPropertyValue("isolation"),f=/z-index:\s*-1/.test(t)&&typeof getComputedStyle=="function"&&getComputedStyle(e).isolation==="auto";f&&e.style.setProperty("isolation","isolate"),o?.parentElement===e?e.insertBefore(l,o):e.appendChild(l);let h=!1,x=()=>{h||(h=!0,l.remove(),or.get(a)?.delete(l),i&&(c?e.style.setProperty("position",c):e.style.removeProperty("position")),f&&(u?e.style.setProperty("isolation",u):e.style.removeProperty("isolation")))},b=or.get(a)??new Map;return b.set(l,x),or.set(a,b),{show(v){l.style.opacity=v?"1":"0"},remove:x}}function Vl(e){let n=document.createElement("canvas");for(let t of e.getAttributeNames?.()??[])t!=="width"&&t!=="height"&&n.setAttribute(t,e.getAttribute(t));return n.style.cssText=e.style.cssText,Object.assign(n.dataset,e.dataset),e.replaceWith?e.replaceWith(n):e.parentElement&&(e.parentElement.insertBefore(n,e),e.remove()),n}function Jl(e){let{host:n,kit:t}=e,a,o=e.canvas,l=null,c=!1,i=!1,u=!1,f=!1,h={},x={},b=e.source,v=!1,d={},m=null,P=null,r=!1,G=null,ee=()=>{},w=!e.ownPoster&&t?.current.poster?Qo(n,t.current.poster,e.place,t,o):null,B=()=>{if(!Ta||t?.current.globalLook===!1||t?.current.charset||!Ur(x.mark)&&!e.glyphs||x.glyphOrder!=="scatter"&&!Cc.has(x.charset??"")&&Pc.test(x.charset??""))return;let N=Ta.style?Lc[Ta.style]:void 0,C=N?.mark??(Ur(x.mark)?x.mark??"glyph":"glyph"),ae=Ur(C)?Ta.charset||(N&&"charset"in N?N.charset:void 0):void 0;return N||ae?{mark:C,charset:ae}:void 0},ce=()=>({...e.glyphs?Object.fromEntries(Object.keys(e.glyphs()).map(N=>[N,x[N]]).filter(([,N])=>N!==void 0)):{},mark:x.mark??"glyph",charset:x.charset??" .,:-=+*#%@",glyphScale:x.glyphScale??.8,gamma:x.gamma??1,fontWeight:x.fontWeight??500}),Fe=N=>{if(!N.charset)return{...ce(),mark:N.mark};let C=e.glyphs&&!Ur(x.mark)?e.glyphs():{};return{...C,mark:N.mark,charset:N.charset,...Wo(N.charset,{...x,...C})}},qe=()=>{let N=B(),C=N&&`${N.mark}\0${N.charset??""}`;return C===a?null:(a=C,N?Fe(N):ce())},Te={host:n,doc:document,eager:t?.current.lazy===!1,wanted:!1,live:!1,poster:!!w||!!e.ownPoster,mount(){if(i||l)return;c&&(o=e.canvas=Vl(o)),c=!0,x={...e.options(),...h},a=void 0;let N=qe(),C;try{C=Ol(o,{...x,...N,...b===void 0?{}:{source:b},onError:()=>{l===C&&T()}})}catch{return void T()}l=C,Te.live=!0,Te.shared=Pl(o);let ae=o;if(Te.shared)ee=()=>{};else{let Je=0,be=()=>{l===C&&(w?.show(!0),clearTimeout(Je),Je=setTimeout(()=>{l===C&&o===ae&&(Te.release(),ir())},1e3))},Ce=()=>{clearTimeout(Je),requestAnimationFrame(()=>requestAnimationFrame(()=>{l===C&&w?.show(!1)}))};ae.addEventListener?.("webglcontextlost",be),ae.addEventListener?.("webglcontextrestored",Ce),ee=()=>{clearTimeout(Je),ae.removeEventListener?.("webglcontextlost",be),ae.removeEventListener?.("webglcontextrestored",Ce)}}v&&C.pause(),C.ready.then(()=>{l===C&&(r=!0,w?.show(!1),m?.(),m=P=null)},()=>{}),e.onMount?.(C,o)},release(){if(!l)return;let N=l;l=null,Te.live=!1,r=!1,ee(),G?.clear(),G=null,d=N.settings,N.destroy(),Te.shared?i||(o.width=o.width,c=!1):((C=>{try{let ae=C.getContext("webgl2");ae&&!ae.isContextLost?.()&&ae.getExtension("WEBGL_lose_context")?.loseContext()}catch{}})(o),i||(o=e.canvas=Vl(o),c=!1)),w?.show(!0),e.onRelease?.()},prewarm(){if(i||l)return;x={...e.options(),...h};let N=B();Bl(o,{...x,...N?Fe(N):{}})}};function T(){u||(u=!0,H(),f||e.onFail())}function H(){i||(i=!0,Te.release(),(function(N){Bt.delete(N)&&([...Bt].some(C=>C.host===N.host)||vn?.list.forEach(C=>C.unobserve(N.host)),!Bt.size&&vn&&(vn.list.forEach(C=>C.disconnect()),vn=null),Bt.size||(Kl(null),ar&&typeof cancelIdleCallback=="function"&&cancelIdleCallback(ar),ar=0),ir())})(Te),Xl.delete(W),o.remove(),u?w?.show(!0):w?.remove())}let W={relook(){l||(be=>{zo.delete(be),Bt.has(be)&&$o()})(Te);let N=qe();if(!N||!l)return;let C=l,ae=r&&!(t?.current.reducedMotion??(typeof matchMedia=="function"&&matchMedia("(prefers-reduced-motion: reduce)").matches));G?.clear(),G=null,ae&&(C.redraw(),G=(function(be,Ce){if(!be.width||!be.height||typeof document>"u")return null;let Ne=document.createElement("canvas");Ne.width=be.width,Ne.height=be.height;let pe=Ne.getContext("2d");if(!pe||typeof Ne.animate!="function")return null;try{pe.drawImage(be,0,0)}catch{return null}Ne.setAttribute("aria-hidden","true"),Ne.dataset.asciiSweep="",Ne.style.cssText=Ce;let rt=document.createElement("span"),Oe,oe;rt.setAttribute("aria-hidden","true"),rt.dataset.asciiSweep="",rt.style.cssText=`${Ce};right:auto;width:2px;margin-left:-1px;opacity:0;background:var(--ascii-sweep, #f3ba32);box-shadow:0 0 10px 1px color-mix(in srgb, var(--ascii-sweep, #f3ba32) 40%, transparent)`,be.after(Ne,rt);let A=()=>{Oe?.cancel(),oe?.cancel(),Ne.remove(),rt.remove()};return{clear:A,reveal(){if(!Ne.isConnected)return;let te={duration:200,delay:40,easing:"cubic-bezier(.23,1,.32,1)",fill:"both"};Oe=Ne.animate([{clipPath:"inset(0% 0% 0% 0%)"},{clipPath:"inset(0% 0% 0% 100%)"}],te);let Be=be.clientWidth||be.getBoundingClientRect().width;oe=rt.animate([{transform:"translateX(0px)",opacity:.35},{opacity:.35,offset:.7},{transform:`translateX(${Be}px)`,opacity:0}],te),Oe.onfinish=A}}})(o,e.place)),C.update(N);let Je=G;Je&&requestAnimationFrame(()=>requestAnimationFrame(()=>{G===Je&&l===C?Je.reveal():Je.clear()}))}};return{field:{get canvas(){return o},get ready(){return l?l.ready:P??(P=new Promise(N=>{m=N}))},get settings(){return l?.settings??d},update(N){if(h={...h,...N},x={...x,...N},!l)return;let C=qe(),ae=B();l.update(ae?{...N,...Fe(ae)}:C?{...N,...C}:N)},setSource:N=>(b=N,l?l.setSource(N):Promise.resolve()),pointer(N,C){l?.pointer(N,C)},redraw(){l?.redraw()},pulse(N){l?.pulse(N)},play(){v=!1,l?.play()},pause(){v=!0,l?.pause()},resize(){l?.resize()},destroy(){H()}},get canvas(){return o},get live(){return!!l},get failed(){return u},start(){Xl.add(W),f=!0;try{Xc(Te)}finally{f=!1}},destroy:H}}var Ho,Lc,Pc,Cc,_c,Ur,Dc,jl,$l,Or,Ta,Xl,ql,Bt,vn,Nr,Ra,Br,Aa,Fa,Go,Xo,Ic,qo,jo,Bc,Hl,Pa,Sa,zl,ka,Kl,zo,ar,Ql,Wl,qc,or,Ca=tn(()=>{Oo();Ho={standard:{label:"Classic ASCII",chars:" .:-=+*#%@"},asciify:{label:"Asciify",chars:" .:-=+YCIFSA#@"},minimal:{label:"Minimal",chars:" .:+"},detailed:{label:"Detailed",chars:" .,:;-~=+*xX#%@"},letters:{label:"Letters",chars:" .liLTYCFSAWM"},technical:{label:"Technical",chars:" ._:;+/>=][{}*$#@"},blocks:{label:"Tonal blocks",chars:" \u2591\u2592\u2593\u2588"},braille:{label:"Braille",chars:" \u2801\u2803\u2807\u2847\u28C7\u28E7\u28F7\u28FF"},fish:{label:"Fish",chars:" .'-,:;txoSX%#8@"},kanji:{label:"Kanji (Japanese)",chars:" \u4E00\u4E8C\u4EBA\u5C0F\u5927\u4E2D\u65E5\u672C\u76EE\u7530\u9577\u9593\u8A9E\u66F8\u66DC\u9A5A\u9727"},bars:{label:"Bars",chars:" \u2581\u2582\u2583\u2584\u2585\u2586\u2587\u2588"},quadrants:{label:"Quadrants",chars:" \u2597\u259A\u2599\u2588"},katakana:{label:"Katakana (half-width)",chars:" \uFF65\uFF70\uFF86\uFF89\uFF9D\uFF72\uFF7C\uFF98\uFF71\uFF9C\uFF82\uFF8A\uFF7B\uFF88\uFF99\uFF8E"},matrix:{label:"Matrix",chars:" \uFF65\uFF70:1\uFF86\uFF897\uFF72\uFF7C\uFF982\uFF71\uFF825\uFF8A\uFF7B9\uFF880\uFF8E"},dots:{label:"Dots",chars:" \xB7\u2219\u2022\u25CB\u25CE\u25C9\u25CF"},geometric:{label:"Geometric",chars:" \xB7\u25E6\u25AB\u25B3\u25C7\u25CB\u25A1\u25CE\u25AA\u25B2\u25C6\u25C9\u25CF\u25A0"},math:{label:"Math",chars:" \xB7\u2236\u2234\xF7\xD7\u2248\u221E\u222B\xB1\u2260\u2261\u2211\u2208\u2295\u2200\u2207\u220F"},stars:{label:"Stars",chars:" \xB7\u22C6\u2727\u2606\u2726\u2736\u2605\u2737\u2738\u2739\u273A"},circuit:{label:"Circuit",chars:" \u2576\u2508\u254C\u2500\u2502\u2550\u253C\u256A\u256B\u254B\u256C"},numbers:{label:"Numbers",chars:" 7132456980"},binary:{label:"Binary",chars:" 01"},bourke:{label:"70 levels (Paul Bourke)",chars:" .'`^\",:;Il!i><~+_-?][}{1)(|\\/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$"},terminal:{label:"Terminal",chars:" .-=o#@"}};Lc={ascii:{mark:"glyph",charset:" .:-=+*#%@"},blocks:{mark:"glyph",charset:" \u2591\u2592\u2593\u2588"},braille:{mark:"glyph",charset:" \u2801\u2803\u2807\u2847\u28C7\u28E7\u28F7\u28FF"},dots:{mark:"dot"},lines:{mark:"glyph",charset:" -\u2550\u256A\u256C"},cross:{mark:"glyph",charset:" \xB7+xX#"},diagonal:{mark:"glyph",charset:" /\u2571\u2573"},diamond:{mark:"glyph",charset:" \xB7\u25C7\u25C8\u25C6"},mixed:{mark:"glyph",charset:" .:+/\u25C7#@"},pixel:{mark:"pixel"},mosaic:{mark:"mosaic"},lego:{mark:"lego"},voxel:{mark:"voxel"},disco:{mark:"disco"},dither:{mark:"dither"},hex:{mark:"hex"},led:{mark:"led"},cmyk:{mark:"cmyk"},stipple:{mark:"stipple"},engraving:{mark:"engraving"},crosshatch:{mark:"crosshatch"},woodblock:{mark:"woodblock"},risograph:{mark:"risograph"},pointillism:{mark:"pointillism"}},Pc=/\p{L}/u,Cc=new Set(Object.values(Ho).map(e=>e.chars)),_c=new Set(["glyph","inlay"]),Ur=e=>_c.has(e??"glyph"),Dc=e=>({cellSize:Math.max(7,e.cellSize??8),cellAspect:.62,glyphScale:.9}),jl=new WeakSet,$l=e=>{jl.add(e)},Or=e=>e&&!jl.has(e)?e.current.charset:void 0;Ta=null,Xl=new Set,ql=12,Bt=new Set,vn=null,Nr=null,Ra=0,Br=-1e9,Aa=0,Fa=0,Go=!1,Xo=!1,Ic=()=>{let e=Nr?.timeline?.currentTime;return typeof e=="number"?e:null},qo=()=>typeof performance<"u"?performance.now():Date.now(),jo=()=>typeof innerHeight=="number"?innerHeight:0;Bc=1e8;Hl=()=>ir(),Pa=0,Sa=0,zl=()=>{let e=typeof scrollY=="number"?scrollY:0;e!==Sa&&(Pa=e>Sa?1:-1),Sa=e};ka=null,Kl=e=>{ka!==e&&(ka?.removeEventListener?.("close",Hl,!0),ka?.removeEventListener?.("scroll",zl,!0),e?.addEventListener?.("close",Hl,!0),e?.addEventListener?.("scroll",zl,{capture:!0,passive:!0}),ka=e)},zo=new WeakSet,ar=0;Ql='ui-monospace, "SF Mono", Menlo, Consolas, monospace',Wl=new Map,qc=".:-=+*#%@";or=new WeakMap});function lr(e,n,t,a){let o=(l,c,i)=>3*c*l*(1-l)**2+3*i*l*l*(1-l)+l**3;return l=>{if(l<=0)return 0;if(l>=1)return 1;let c=0,i=1,u=l;for(let f=0;f<22;f++)u=(c+i)/2,o(u,e,t)<l?c=u:i=u;return o(u,n,a)}}function Vc(e){if(typeof e=="function")return o=>{let l=e(o);return Number.isFinite(l)?l:o};if(typeof e!="string")return null;let n=Wc[e.trim()];if(n)return n;let t=/^cubic-bezier\(\s*([-\d.]+)\s*,\s*([-\d.]+)\s*,\s*([-\d.]+)\s*,\s*([-\d.]+)\s*\)$/.exec(e.trim());if(t){let[o,l,c,i]=t.slice(1).map(Number);if([o,l,c,i].every(Number.isFinite))return lr(Xr(o),l,Xr(c),i)}let a=/^steps\(\s*(\d+)\s*\)$/.exec(e.trim());if(a){let o=Math.max(1,Number(a[1]));return l=>Math.min(1,Math.ceil(Xr(l)*o)/o)}return null}function ts(e){let n=typeof performance>"u"?Date.now():performance.now();if(!e)return n;let t=e.current.timing?.speed,a=typeof t=="number"&&Number.isFinite(t)?Math.min(8,Math.max(0,t)):1,o=es.get(e);return o||(o={real:n,virtual:n},es.set(e,o)),o.virtual+=(n-o.real)*a,o.real=n,o.virtual}function ns(e,n,t){let a=Jo;Jo=Vc(e?.current.timing?.ease);try{let o=e?.current.draw;return typeof o!="function"?t(n):!!o(n,l=>t(l??n))}finally{Jo=a}}function Gn(e,n,t){let a=(e??"").trim(),o=/^var\(\s*(--[\w-]+)\s*(?:,\s*(.+))?\)$/.exec(a);if(o?a=as(n,o[1])||(o[2]??"").trim():a.startsWith("--")&&(a=as(n,a)),!a)return t?Gn(t,n):null;if(/^#[\da-f]{6}$/i.test(a))return a.toLowerCase();if(/^#[\da-f]{3}$/i.test(a))return`#${[...a.slice(1)].map(f=>f+f).join("")}`.toLowerCase();let l=/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/i.exec(a);if(l)return os([+l[1],+l[2],+l[3]]);if(xn===void 0)try{xn=typeof document>"u"?null:Object.assign(document.createElement("canvas"),{width:1,height:1}).getContext("2d",{willReadFrequently:!0})}catch{xn=null}if(!xn)return t?Gn(t,n):null;xn.clearRect(0,0,1,1),xn.fillStyle="#000",xn.fillStyle=a,xn.fillRect(0,0,1,1);let[c,i,u]=xn.getImageData(0,0,1,1).data;return os([c,i,u])}function On(e){let n=typeof getComputedStyle=="function"?getComputedStyle(e):null,t=/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?/i.exec(n?.backgroundColor??"");if(t&&(t[4]===void 0?1:t[4].endsWith("%")?parseFloat(t[4])/100:parseFloat(t[4]))>=.5)return .2126*+t[1]+.7152*+t[2]+.0722*+t[3]<128;let a=Gn(n?.color??"",e);if(!a)return typeof matchMedia=="function"&&matchMedia("(prefers-color-scheme: dark)").matches;let[o,l,c]=jc(a);return .2126*o+.7152*l+.0722*c>140}function Zo(){let e=[];return{set(n,t,a){e.some(([o,l])=>o===n&&l===t)||e.push([n,t,n.style.getPropertyValue(t)]),n.style.setProperty(t,a)},restore(){for(let[n,t,a]of e.reverse())a?n.style.setProperty(t,a):n.style.removeProperty(t);e.length=0}}}function Hr(e,n){let t=e.getBoundingClientRect(),a=n.getBoundingClientRect(),o=t.width/(e.offsetWidth||t.width||1)||1;return{x:(a.left-t.left)/o,y:(a.top-t.top)/o,w:a.width/o,h:a.height/o}}function us(e,n){let t={...e,...n},a=e.look,o=n.look;return o&&(t.look=Object.fromEntries(Object.entries({...a,...o}).filter(([,l])=>l!==void 0))),t}function hs(e){let{host:n,layer:t="over",outset:a=0,kit:o}=e;if(typeof document>"u")return null;let l=`position:absolute;left:${-a}px;top:${-a}px;width:calc(100% + ${2*a}px);height:calc(100% + ${2*a}px);pointer-events:none;z-index:${t==="under"?-1:"auto"}`;if(!No())return o?.current.poster&&Qo(n,o.current.poster,l,o),null;let c=Zo(),i=document.createElement("canvas"),u=document.createElement("canvas"),f=u.getContext("2d");if(!f)return null;getComputedStyle(n).position==="static"&&c.set(n,"position","relative"),t==="under"&&c.set(n,"isolation","isolate"),i.setAttribute("aria-hidden","true"),i.dataset.asciiKit="";let h=i.style;h.position="absolute",h.left=h.top=-a+"px",h.width=h.height=`calc(100% + ${2*a}px)`,h.pointerEvents="none",h.zIndex=t==="under"?"-1":"",n.appendChild(i);let x=()=>{let Oe=getComputedStyle(n);B.canvas.style.borderRadius=[Oe.borderTopLeftRadius,Oe.borderTopRightRadius,Oe.borderBottomRightRadius,Oe.borderBottomLeftRadius].map(oe=>a&&/^[\d.]+px$/.test(oe)?`${parseFloat(oe)+a}px`:oe).join(" ")},b=On(n),v=()=>Gn(e.ink(b),n)??Gn(getComputedStyle(n).color,n)??(b?"#d8d6cf":"#1d1d1b"),d=!1,m=!1,P=!0,r=!1,G=-1/0,ee=-1/0,w=Co({target:n,move:Oe=>{ee=Oe.timeStamp},leave(){}}),B=Jl({host:n,canvas:i,kit:o,place:l,options:()=>({...Gr({...rs,...e.look()},Or(o)),ink:v(),interactionTarget:n,label:""}),onMount:(Oe,oe)=>{is.set(oe,T),oe.removeAttribute("role"),oe.removeAttribute("aria-label"),Oe.ready.then(W,()=>{}),W()},onRelease:()=>{d&&Nn(H),d=!1},onFail:()=>{rt(),e.onFail?.()}}),ce=B.field;x();let Fe=()=>!!(e.reducedMotion()??qr()),qe=Oe=>Hr(B.canvas,Oe),Te=Oe=>{let oe=B.canvas,A=Math.max(1,oe.clientWidth||n.clientWidth+2*a),te=Math.max(1,oe.clientHeight||n.clientHeight+2*a),Be=e.resolution??1,[xe,He]=typeof Be=="function"?Be(A,te):[Math.max(1,Math.round(A*Be)),Math.max(1,Math.round(te*Be))];u.width===xe&&u.height===He||(u.width=xe,u.height=He),f.setTransform(1,0,0,1,0,0),f.globalAlpha=1,f.globalCompositeOperation="source-over",f.filter="none",f.fillStyle="#000",f.fillRect(0,0,xe,He);let et=!1;try{et=ns(o,{pen:f,width:xe,height:He,w:A,h:te,scale:xe/A,now:o?ts(o):Oe,still:Fe(),dark:b,box:qe},e.paint)}catch(at){typeof console<"u"&&console.error(at)}return ce.setSource(u),r||ce.redraw(),et};function T(){let Oe=B.canvas,oe=Math.max(1,Oe.clientWidth||n.clientWidth+2*a),A=Math.max(1,Oe.clientHeight||n.clientHeight+2*a),te=e.resolution??1,[Be,xe]=typeof te=="function"?te(oe,A):[Math.max(1,Math.round(oe*te)),Math.max(1,Math.round(A*te))],He=document.createElement("canvas");He.width=Be,He.height=xe;let et=He.getContext("2d");if(!et)return null;et.fillStyle="#000",et.fillRect(0,0,Be,xe);try{ns(o,{pen:et,width:Be,height:xe,w:oe,h:A,scale:Be/oe,now:ts(o),still:!0,dark:b,box:qe},e.paint)}catch{return null}return He}function H(Oe){if(d=!1,!(r||m||!B.live)){if(Oe-G<(Zl??(Zl=(()=>{let oe=typeof navigator>"u"?void 0:navigator;return 1e3/(oe&&(oe.hardwareConcurrency>0&&oe.hardwareConcurrency<=2||oe.deviceMemory&&oe.deviceMemory<=2||oe.connection?.saveData)?30:60)-2})()))*Ao()&&Oe-ee>1e3)return d=!0,void Bn(H);if(tr(n))return void xa(n,W);G=Oe,!Te(Oe)||Fe()||!P||typeof document<"u"&&document.hidden||(d=!0,Bn(H))}}function W(){d||r||m||!B.live||(d=!0,Bn(H))}is.set(i,T);let N=typeof ResizeObserver=="function"?new ResizeObserver(()=>{x(),ce.resize(),!B.live||r||m||Te(performance.now()),W()}):null;N?.observe(n);let C=typeof IntersectionObserver=="function"?new IntersectionObserver(([Oe])=>{P=Oe.isIntersecting,P&&W()},{rootMargin:"64px"}):null;C?.observe(n);let ae=ba(()=>{document.hidden||W()}),Je=Do(W),be=!1,Ce=()=>{be=!1,r||(b=On(n),ce.update({ink:v()}),e.onTheme?.(),W())},Ne=_o(()=>{be||r||(be=!0,Bn(Ce))}),pe=wa(W);function rt(){r||(r=!0,d&&Nn(H),be&&Nn(Ce),d=be=!1,N?.disconnect(),C?.disconnect(),ae(),Je(),w(),Ne(),pe(),B.destroy(),c.restore(),u.width=u.height=1)}return B.start(),B.failed?(rt(),null):{field:ce,get canvas(){return B.canvas},get live(){return B.live},kick:W,refresh(){r||(b=On(n),ce.update({...Gr({...rs,...e.look()},Or(o)),ink:v()}),W())},still:Fe,dark:()=>b,box:qe,play(){m&&(m=!1,ce.play(),W())},pause(){m=!0,d&&Nn(H),d=!1,ce.pause()},destroy:rt}}var ls,ss,cs,Xr,sr,zc,Wc,Zl,Jo,es,xn,qr,rs,as,os,jc,is,zr=tn(()=>{Ca();Oo();ls=()=>No(),ss=e=>Gl[e](),cs=e=>e==="gravity"||e==="ripple"||e==="scatter",Xr=(e,n=0,t=1)=>Math.min(t,Math.max(n,e)),sr=(e,n,t)=>{let a=Xr((t-e)/(n-e));return a*a*(3-2*a)};zc=lr(.16,1,.3,1),Wc={linear:e=>e,house:zc,ease:lr(.25,.1,.25,1),"ease-in":lr(.42,0,1,1),"ease-out":lr(0,0,.58,1),"ease-in-out":lr(.42,0,.58,1)};Jo=null,es=new WeakMap;qr=()=>typeof matchMedia=="function"&&matchMedia("(prefers-reduced-motion: reduce)").matches,rs={scene:"none",background:"transparent",color:"ink",levels:"none",fit:"cover",focus:{x:.5,y:.5},vignette:0,drift:0,hover:"none",shade:0,contrast:1,brightness:0,gamma:1,maxPixelRatio:2,clear:!1};as=(e,n)=>typeof getComputedStyle=="function"?getComputedStyle(e).getPropertyValue(n).trim():"",os=e=>`#${e.map(n=>Math.round(Xr(n,0,255)).toString(16).padStart(2,"0")).join("")}`,jc=e=>{let n=parseInt(e.slice(1,7),16);return[n>>16&255,n>>8&255,255&n]};is=new WeakMap});function fs(e){return e*e*e*(e*(6*e-15)+10)}function ei(e,n,t){return e+(n-e)*t}function _a(e,n){let t=127*e+311*n;return t^=t>>13,(t*(t*t*15731+789221)+1376312589&2147483647)/2147483647}function yn(e,n){let t=Math.floor(e),a=Math.floor(n),o=n-a,l=fs(e-t),c=fs(o),i=_a(t,a),u=_a(t+1,a),f=_a(t,a+1),h=_a(t+1,a+1);return ei(ei(i,u,l),ei(f,h,l),c)}var ds=tn(()=>{});function ms(e){return e==="dots"?" \xB7\u2219\u2022\u25CF":Vo(e)}function ti(e,n){if(!n||!n.preset||typeof n.preset.mount!="function")throw new TypeError("background() needs a preset, such as `aurora` imported from asciify-engine/kit.");let t=n.preset,a=n.poster,o=w=>({...w,poster:w.preset===t?a:void 0}),l={current:o({...n})};$l(l);let c=null,i=!1,u=!1,f=new Set,h=()=>{let w=l.current,B=w.preset;return{speed:Xn(w.speed,B.speed,0,5),cellSize:Xn(w.cellSize,B.cellSize,3,96),charset:ms(w.charset),cursor:w.look?.hover!=="none"&&(w.cursor??B.cursor),tap:w.tap===!1||w.tap==="ring"||w.tap==="surface"?w.tap:void 0,mark:w.mark==="glyph"||w.mark==="dot"?w.mark:void 0,texture:w.texture==="ramp"||w.texture==="letters"?w.texture:void 0,clear:w.clear??!1,clearMap:{padding:Xn(w.clearPadding,8,0,400),softness:Xn(w.clearSoftness,28,0,600),strength:Xn(w.clearStrength,.85,0,1)},dither:Xn(w.dither,0,0,1),accent:w.accent,text:w.text?.trim()||"ASCIIFY",look:w.look,cpuFallback:w.cpuFallback!==!1}},x=w=>{let B=l.current,ce=B.palette;return(typeof ce=="string"?ce:ce?.[w?"dark":"light"])??B.color??B.ink},b=()=>String(Xn(l.current.opacity,l.current.preset.opacity??1,0,1)),v=()=>!!(l.current.reducedMotion??qr()),d=w=>{let B=null;if(B=l.current.preset.mount({host:e,kit:l,settings:h,ink:x,reducedMotion:()=>l.current.reducedMotion,onFail:()=>{c===B&&(c=null)}}),!B)return null;let ce=B.canvas.style;return w&&(ce.opacity="0",ce.transition="opacity 320ms cubic-bezier(.16, 1, .3, 1)",B.canvas.offsetWidth),ce.opacity=b(),i&&B.pause(),B},m={position:e.style.getPropertyValue("position"),isolation:e.style.getPropertyValue("isolation")},P=(w,B)=>{B?e.style.setProperty(w,B):e.style.removeProperty(w)},r=!1,G=w=>{r=!0,w.destroy(),c&&!u&&(typeof getComputedStyle=="function"&&getComputedStyle(e).position==="static"&&e.style.setProperty("position","relative"),e.style.setProperty("isolation","isolate"))},ee=w=>{if(u||!w||typeof w.mount!="function"||w===l.current.preset)return;l.current=o({...l.current,preset:w});let B=c;c=d(!!B&&!v()),B&&(ce=>{if(v())return void G(ce);ce.canvas.style.transition="opacity 320ms cubic-bezier(.16, 1, .3, 1)",ce.canvas.style.opacity="0";let Fe={run:ce,timer:setTimeout(()=>{f.delete(Fe),G(ce)},340)};f.add(Fe)})(B)};return c=d(!1),{get supported(){return!!c&&!u},get field(){return u?null:c?.field??null},get preset(){return l.current.preset},update(w){if(u||!w)return;let{preset:B,...ce}=w;"poster"in ce&&(a=ce.poster),l.current=o(us(l.current,ce)),ce.poster&&l.current.poster&&Yo(l,ce.poster),B&&B!==l.current.preset?ee(B):c&&(c.canvas.style.opacity=b(),c.refresh())},play(){!u&&i&&(i=!1,c?.play())},pause(){u||(i=!0,c?.pause())},setPreset:ee,destroy(){if(!u){u=!0;for(let w of f)clearTimeout(w.timer),w.run.destroy(),r=!0;f.clear(),c?.destroy(),c=null,r&&(P("position",m.position),P("isolation",m.isolation)),Ko(l)}}}}function ps(e,n,t=!1){let a=e.clear;return typeof a=="function"||Array.isArray(a)?{rects:a,...e.clearMap}:a?{element:a,...n}:t}var Xn,ni=tn(()=>{zr();Ca();Xn=(e,n,t,a)=>typeof e=="number"&&Number.isFinite(e)?Math.min(a,Math.max(t,e)):n});function Yt(e,n){let t=ur(123.34*e),a=ur(456.21*n),o=t*(t+45.32)+a*(a+45.32);return t+=o,a+=o,ur(t*a)}function qn(e,n){let t=Math.floor(e),a=Math.floor(n),o=e-t,l=n-a,c=o*o*(3-2*o),i=l*l*(3-2*l);return Wr(Wr(Yt(t,a),Yt(t+1,a),c),Wr(Yt(t,a+1),Yt(t+1,a+1),c),i)}function cr(e,n){let t=0,a=.5;for(let o=0;o<5;o++)t+=a*qn(e,n),e=2.03*e+1.7,n=2.03*n+9.2,a*=.5;return t}function ai(e,n,t,a,o,l){let c=t+1<o?e[n+1]-e[n]:e[n]-e[n-1],i=a+1<l?e[n+o]-e[n]:e[n]-e[n-o];return Math.max(Math.abs(c||0)+Math.abs(i||0),1e-4)}function xs(e){return typeof document<"u"&&!ls()&&e.settings().cpuFallback&&!e.kit.current.poster}function ys(e){if(typeof document>"u")return null;let{context:n,source:t}=e,{host:a}=n,o=document.createElement("canvas"),l=null;try{l=o.getContext("2d")}catch{l=null}if(!l)return null;let c=l,i=Zo();getComputedStyle(a).position==="static"&&i.set(a,"position","relative"),i.set(a,"isolation","isolate"),o.dataset.asciiKit="",o.dataset.asciiCpu="",o.setAttribute("aria-hidden","true"),o.style.cssText="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;border-radius:inherit;z-index:-1",a.appendChild(o);let u=t?document.createElement("canvas"):null,f=u?.getContext("2d",{willReadFrequently:!0})??null;if(t&&!f)return o.remove(),i.restore(),null;let h=On(a),x="#888888",b=()=>{let nt=typeof e.graphite=="function"?e.graphite():e.graphite;x=Gn(n.ink(h),a,h?nt.dark:nt.light)??"#888888"};b();let v=1,d=1,m=1,P=1,r=1,G=8,ee=12,w=new Float32Array(1),B=new Float32Array(1),ce=new Float32Array(1),Fe=null,qe=0,Te=0,T=!0,H=!1,W=!1,N=0,C=0,ae=0,Je=!0,be=()=>!!(n.reducedMotion()??qr()),Ce=()=>Gr({...e.look(h)},Or(n.kit)),Ne=nt=>{let pt=performance.now(),ot=Ce(),Pt=be();(D=>{ee=Mn(typeof D.cellSize=="number"&&Number.isFinite(D.cellSize)?D.cellSize:11,3,96),G=ee*Mn(typeof D.cellAspect=="number"?D.cellAspect:1,.3,2);let se=Math.ceil(v/G)*Math.ceil(d/ee);if(se>9e3){let me=Math.sqrt(se/9e3);G*=me,ee*=me}P=Math.max(1,Math.ceil(v/G)),r=Math.max(1,Math.ceil(d/ee)),w.length!==P*r&&(w=new Float32Array(P*r),B=new Float32Array(P*r),ce=new Float32Array(P*r))})(ot);let Tt=(D=>{let se=Array.from(typeof D.charset=="string"&&D.charset.length>1?D.charset:" .:-=+*#"),me=D.mark==="dot"||D.mark!==void 0&&D.mark!=="glyph"&&typeof D.charset!="string",le=me?"dot":D.glyphOrder==="scatter"?"scatter":D.glyphOrder==="text"?"text":"tone",ne=Math.max(1,Math.round(G*m)),L=Math.max(1,Math.round(ee*m)),X=`${D.fontWeight??500} ${L*Mn(D.glyphScale??.8,.2,1.4)}px ${D.font??'ui-monospace, "SF Mono", Menlo, Consolas, monospace'}`,he=[x,X,ne,L,le,me?D.dotScale??.68:se.join("")].join("|");if(Fe?.key===he)return Fe;let ke=me?9:se.length,ve=le==="scatter"||le==="text"?12:1,Ie=Fe?.canvas??document.createElement("canvas");Ie.width=ne*ke,Ie.height=L*ve;let O=Ie.getContext("2d");O.clearRect(0,0,Ie.width,Ie.height),O.fillStyle=x,O.font=X,O.textAlign="center",O.textBaseline="middle";for(let V=0;V<ve;V++){O.globalAlpha=ve===1?1:(V+1)/ve;for(let z=1;z<ke;z++){let J=z*ne+ne/2,we=V*L+L/2;me?(O.beginPath(),O.arc(J,we,Math.sqrt(z/8)*Math.min(ne,L)*.5*(D.dotScale??.68),0,2*Math.PI),O.fill()):O.fillText(se[z],J,we)}}return Fe={key:he,canvas:Ie,order:le,glyphs:ke,cw:ne,ch:L}})(ot),Ct=typeof ot.speed=="number"?Mn(ot.speed,0,5):1,Jt=C?Math.min(.25,(nt-C)/1e3):0;C=nt,Pt||(N+=Jt*Ct);let Ut=!1;if(t&&u&&f){let[D,se]=t.resolution(v,d);u.width===D&&u.height===se||(u.width=D,u.height=se),f.setTransform(1,0,0,1,0,0),f.globalAlpha=1,f.fillStyle="#000",f.fillRect(0,0,D,se),Je=t.paint({pen:f,width:D,height:se,w:v,h:d,scale:D/v,now:nt,still:Pt,dark:h,box:le=>Hr(o,le)});let me=f.getImageData(0,0,D,se).data;for(let le=0,ne=0;le<r;le++){let L=Math.min(se-1,Math.floor((le+.5)/r*se))*D;for(let X=0;X<P;X++,ne++)w[ne]=me[4*(L+Math.min(D-1,Math.floor((X+.5)/P*D)))]/255}}else(function(D,se,me,le){let{cols:ne,rows:L,scale:X}=me,he=me.width/Math.max(1,me.height),ke=me.cellHeight/Math.max(1,me.height)*X,ve=le+40,Ie=O=>{for(let V=0,z=0;V<L;V++){let J=(V+.5)/L,we=(J-.5)*X;for(let fe=0;fe<ne;fe++,z++){let Le=(fe+.5)/ne;se[z]=O((Le-.5)*he*X,we,Le,J,fe,V)}}};switch(D){case"flow":{let O=.08*le;return void Ie((V,z)=>{let J=cr(1.6*V+O,1.6*z+O),we=cr(1.6*V-O+3.1,1.6*z-O+3.1);return Gt(.28,.86,cr(1.8*V+1.6*J+.6*O,1.8*z+1.6*we-.4*O))})}case"orb":{let V=.25*le,z=.8*Math.cos(V),J=.55,we=.6*Math.sin(V)+.6,fe=Math.hypot(z,J,we);return z/=fe,J/=fe,we/=fe,void Ie((Le,Se)=>{let Ge=Math.hypot(Le,Se);if(Ge>=.36)return .35*Math.exp(-((9*(Ge-.36))**2));let ze=Math.sqrt(.36*.36-Ge*Ge),je=Math.hypot(Le,Se,ze),Me=Le/je,$e=-Se/je,Ve=ze/je,Ke=Math.max(Me*z+$e*J+Ve*we,0),mt=(1-Ve)**2.5,Q=Math.atan2(Me,Ve)+.35*le,tt=Math.asin(un($e,-1,1));return un(.85*Ke+.5*mt+.12*(.5+.25*Math.sin(14*tt)+.25*Math.sin(6*Q)),0,1)})}case"drift":{let O=.045*le;return void Ie((V,z)=>{let J=1.15*V,we=1.15*z,fe=cr(.7*J+O,.7*we-.7*O),Le=cr(.7*J+4.3-.8*O,.7*we+O+1.7);return Gt(.36,.74,cr(J+1.3*fe+.4*O,we+1.3*Le+.25*O))})}case"swell":return void Ie((O,V)=>{let z=Math.sin(((.94*O+.33*V)/.95-le/9)*Da),J=Math.sin(((.6*O-.8*V)/.58-le/13)*Da+.9*z),we=Math.sin(((-.29*O+.96*V)/.36+le/17)*Da);return Gt(.3,.9,.5+.5*(.5*z+.35*J+.15*we))});case"caustics":{let O=.12*ve,V=ne*L,z=gs(2*V);for(let fe=0;fe<2;fe++){let Le=5.4+2.4*fe,Se=fe*V;for(let Ge=0,ze=0;Ge<L;Ge++){let je=((Ge+.5)/L-.5)*X;for(let Me=0;Me<ne;Me++,ze++){let $e=((Me+.5)/ne-.5)*he*X,Ve=(fe===0?$e:.8*$e+.6*je)*Le,Ke=(fe===0?je:-.6*$e+.8*je)*Le,mt=1.3*Math.sin(.45*Ke+O*(1+.3*fe)),Q=1.3*Math.cos(.4*Ve-O*(.8+.4*fe));Ve+=mt,Ke+=Q,z[Se+ze]=Math.sin(Ve+1.4*Math.sin(.7*Ke+O))+.9*Math.sin(1.1*Ke+1.2*Math.sin(.8*Ve-1.3*O))}}}let J=z.subarray(0,V),we=z.subarray(V,2*V);return void Ie((fe,Le,Se,Ge,ze,je)=>{let Me=je*ne+ze,$e=ai(J,Me,ze,je,ne,L),Ve=ai(we,Me,ze,je,ne,L),Ke=.78*(1-Gt(.2,1.5,Math.abs(J[Me])/$e))+.16*Math.exp(-Math.abs(J[Me])/(5*$e)),mt=.62*(1-Gt(.2,1.5,Math.abs(we[Me])/Ve))+.16*Math.exp(-Math.abs(we[Me])/(5*Ve)),Q=Math.max(Ke,mt)+.3*Math.min(Ke,mt);return un(Q*Q*(.85+.15*Math.sin(3*O+1.7*fe-1.1*Le)),0,.78)})}case"contour":{let O=.02*ve,V=gs(ne*L);return Ie((z,J,we,fe,Le,Se)=>{let Ge=1.15*z+O,ze=1.15*J-.6*O,je=.62*qn(Ge,ze)+.27*qn(2.07*Ge+3.1,2.07*ze+3.1)+.11*qn(4.3*Ge-O+7,4.3*ze-O+7)+.08*Math.sin(2*O+.8*z);return V[Se*ne+Le]=13*je,0}),void Ie((z,J,we,fe,Le,Se)=>{let Ge=Se*ne+Le,ze=V[Ge],je=Math.abs(ur(ze+.5)-.5)/ai(V,Ge,Le,Se,ne,L),Me=(Math.floor(ze+.5)%5+5)%5<.5?1:0;return(1-Gt(.35,1.25-.25*Me,je))*Wr(.55,1,Me)})}case"aurora":{let O=.05*ve;return void Ie((V,z,J,we,fe)=>{let Le=0;for(let Se=0;Se<3;Se++){let Ge=Se/2,ze=V*(1.3-.4*Ge)+3.7*Se,je=.3*Ge-.28+.16*Math.sin(1.3*ze+O*(.9+.25*Se)+2*Se)+.045*Math.sin(3.4*ze-1.5*O+Se)-z,Me=je>0?Math.exp(-je/(.14+.26*Ge))*(.45+.55*Math.exp(-je/.03)):Math.exp(-je*je/2e-4),$e=.5+.5*Math.sin(2.1*ze+.9*O+1.7*Se+.7*Math.sin(.8*ze-.6*O)),Ve=Wr(Yt(fe,7.1*Se),qn(.18*fe+9*Se,.7*O+Se),.55);Le=1-(1-Le)*(1-un(Me*(.1+.9*$e*$e)*(.2+.8*Ve)*(.4+.6*Ge)*4.2,0,1))}return Gt(.12,.9,Le)})}case"ripple":return void Ie((V,z)=>{let J=Math.floor(V/.72),we=Math.floor(z/.72),fe=0;for(let Le=-1;Le<=1;Le++)for(let Se=-1;Se<=1;Se++){let Ge=J+Se,ze=we+Le,je=Yt(Ge,ze),Me=Yt(Ge+7.3,ze+7.3),$e=ur(.3*ve/(5+5*je)*4+Me),Ve=Math.hypot(V-(Ge+.2+.6*je)*.72,z-(ze+.2+.6*Me)*.72),Ke=.62*$e;fe+=Math.max(0,Math.cos(34*(Ve-Ke)))*Math.exp(-(((Ve-Ke)/.11)**2))*(1-$e)**1.8*Gt(0,.06,$e)*(.7+.3*je)}return un(1.25*fe,0,1)});case"halo":{let O=Math.min(.46,.4*he),V=Math.min(.34,.36/Math.max(he,.01)*.5+.2),z=Math.min(O,V),J=.07*ve,we=1+.04*Math.sin(3.1*J);return void Ie((fe,Le)=>{let Se=fe/O,Ge=Le/V,ze=Math.hypot(Se,Ge),je=Math.atan2(Ge,Se),Me=.5+.5*qn(3.2*je+J,.5*J)*(.6+.4*qn(7*je-1.2*J,3+.4*J)),$e=(ze-we)*z,Ve=Math.exp(-(($e/.03)**2)),Ke=Math.exp(-Math.max(0,$e)/(.1+.08*Me))*Gt(-.04,.015,$e)*Me*Gt(.36,.12,$e);return un(Ve*(.55+.45*Me)+.85*Ke,0,1)})}case"interference":{let O=.05*ve,V=.12*Math.sin(O)-.3,z=.07*Math.cos(1.3*O),J=.3+.1*Math.cos(.8*O),we=-.06*Math.sin(1.1*O),fe=Da/Math.max(4.6*ke,.004);return void Ie((Le,Se)=>Gt(.7,2,Math.cos(Math.hypot(Le-V,Se-z)*fe)+Math.cos(Math.hypot(Le-J,Se-we)*fe)))}case"mesh":{let O=.07*ve,V=[];for(let z=0;z<4;z++){let J=1.7*z,we=.3+.07*Math.sin(O+J);V.push([.66*Math.sin(O*(.7+.13*J)+J),.34*Math.cos(O*(.9-.07*J)+1.3*J),we*we,.8-.1*z])}return void Ie((z,J)=>{let we=0;for(let[fe,Le,Se,Ge]of V)we+=Math.exp(-((z-fe)**2+(J-Le)**2)/Se)*Ge;return Gt(.06,1.1,we)})}case"cascade":{let O=1/L;return void Ie((V,z,J,we,fe)=>{let Le=0;for(let Se=0;Se<3;Se++)for(let Ge=0;Ge<2;Ge++){let ze=13.1*Se+41.7*Ge;if(Yt(fe,ze)<1-(.5-.15*Se))continue;let je=(.045+.07*Se)*(.75+.5*Yt(fe,ze+2)),Me=.12+.16*Se,$e=ur(ve*je+Yt(fe,ze+5))*(1+2*Me)-Me-we;$e<0||$e>Me||(Le=Math.max(Le,$e<1.2*O?.55+.22*Se:0,(1-$e/Me)**1.7*(.28+.3*Se)))}return un(Le,0,1)})}case"constellation":{let V=.18*ve,z=Math.max(ke/.23,.02),J=new Float64Array(18),we=NaN,fe=NaN;return void Ie((Le,Se)=>{let Ge=Le/.23,ze=Se/.23,je=Math.floor(Ge),Me=Math.floor(ze);if(je!==we||Me!==fe){we=je,fe=Me;for(let Ke=-1;Ke<=1;Ke++)for(let mt=-1;mt<=1;mt++){let Q=je+mt,tt=Me+Ke,kt=Yt(Q,tt),wt=Yt(Q+3.7,tt+3.7),Mt=2*(3*(Ke+1)+mt+1);J[Mt]=Q+.5+.36*Math.sin(V*(.6+kt)+6.28*kt),J[Mt+1]=tt+.5+.36*Math.cos(V*(.5+wt)+6.28*wt)}}let $e=0,Ve=0;for(let Ke=0;Ke<9;Ke++){let mt=Ge-J[2*Ke],Q=ze-J[2*Ke+1],tt=mt*mt+Q*Q,kt=.8+.2*Math.sin(3*V+1.7*Ke);Ve=Math.max(Ve,Math.max(Math.exp(-tt/(z*z*1.6)),.38*Math.exp(-tt/(z*z*7)))*kt);for(let wt=Ke+1;wt<9;wt++){let Mt=J[2*wt]-J[2*Ke],Ft=J[2*wt+1]-J[2*Ke+1],Dt=Math.hypot(Mt,Ft);if(Dt>1.35)continue;let rn=un((mt*Mt+Q*Ft)/(Mt*Mt+Ft*Ft),0,1),an=Math.hypot(mt-Mt*rn,Q-Ft*rn);$e=Math.max($e,(1-Gt(.3*z,.75*z,an))*Gt(1.35,.6,Dt)*.72)}}return un(Math.max($e,Ve),0,1)})}default:se.fill(0,0,ne*L)}})(ot.scene??"none",w,{cols:P,rows:r,width:v,height:d,cellHeight:ee,scale:typeof ot.scale=="number"?Mn(ot.scale,.2,6):1},N),Ut=!0,Je=Oe(ot,nt,Pt)||Ct>0;(D=>{if(B.fill(1),!D)return;let se=(le,ne,L,X,he,ke)=>{if(!(L>0&&X>0))return;let ve=le+L/2,Ie=ne+X/2,O=Math.max(1,he*Math.min(v,d)),V=ke==="ellipse"?.71*L:L/2,z=ke==="ellipse"?.71*X:X/2;for(let J=0,we=0;J<r;J++)for(let fe=0;fe<P;fe++,we++){let Le=Math.abs((fe+.5)*G-ve),Se=Math.abs((J+.5)*ee-Ie),Ge=ke==="ellipse"?(Math.hypot(Le/V,Se/z)-1)*Math.min(V,z):Math.max(Le-V,Se-z);B[we]*=vs(0,O,Ge)}};if(typeof HTMLElement<"u"&&D instanceof HTMLElement){let le=Hr(o,D);return void se(le.x,le.y,le.w,le.h,.3,"ellipse")}if(typeof D!="object")return;if("element"in D){let le=D;if(!le.element?.isConnected)return;let ne=Hr(o,le.element),L=le.padding??0;return void se(ne.x-L,ne.y-L,ne.w+2*L,ne.h+2*L,le.feather??.3,le.shape??"ellipse")}if("rects"in D){let le=D,ne=typeof le.rects=="function"?le.rects():le.rects,L=le.padding??8,X=Math.max(1,le.softness??28),he=Mn(le.strength??.85,0,1),ke=L+X,ve=o.getBoundingClientRect();for(let Ie of ne){let O=Ie.left-ve.left,V=Ie.top-ve.top,z=O+Ie.width,J=V+Ie.height;if(z<-ke||J<-ke||O>v+ke||V>d+ke)continue;let we=Math.max(0,Math.floor((O-ke)/G)),fe=Math.min(P-1,Math.floor((z+ke)/G)),Le=Math.max(0,Math.floor((V-ke)/ee)),Se=Math.min(r-1,Math.floor((J+ke)/ee));for(let Ge=Le;Ge<=Se;Ge++)for(let ze=we;ze<=fe;ze++){let je=(ze+.5)*G,Me=(Ge+.5)*ee,$e=Math.hypot(Math.max(O-je,0,je-z),Math.max(V-Me,0,Me-J)),Ve=Ge*P+ze;B[Ve]=Math.min(B[Ve],1-he*(1-vs(L,ke,$e)))}}return}let me=D;se(me.x*v,me.y*d,me.width*v,me.height*d,me.feather??.3,me.shape??"ellipse")})(ot.clear);let gt=ot.clear&&typeof ot.clear=="object"&&"pointer"in ot.clear?ot.clear.pointer:void 0,At=Mn(typeof gt=="number"?gt:0,0,1),_t=ot.contrast??1,Ye=ot.brightness??0,bt=1/Math.max(.05,ot.gamma??1),vt=!!ot.invert,Ht=_t===1&&Ye===0&&bt===1&&!vt,{order:dt,glyphs:zt,cw:p,ch:$}=Tt,_=zt-1;c.setTransform(1,0,0,1,0,0),c.clearRect(0,0,o.width,o.height);for(let D=0,se=0;D<r;D++){let me=Math.round(D*ee*m);for(let le=0;le<P;le++,se++){let ne=w[se];if(Ht||(ne=Mn((ne-.5)*_t+.5+Ye,0,1),bt!==1&&(ne=ne**bt),vt&&(ne=1-ne)),ne*=B[se],Ut&&(ne=Math.min(1,ne+ce[se]*(B[se]+(1-B[se])*At))),ne<=.008)continue;let L=0,X=0;if(dt==="tone"||dt==="dot")L=Math.round(Math.min(1,ne)*_);else{let he=$c(le,D);if(dt==="text"){if(ne<.6*he)continue;L=1+(le+7*D)%_,X=Math.min(12,Math.ceil(12*ne*1.4))-1}else L=1+Math.min(_-1,Math.floor(he*_)),X=Math.min(12,Math.ceil(12*ne))-1;if(X<0)continue}L<=0||c.drawImage(Tt.canvas,L*p,X*$,p,$,Math.round(le*G*m),me,p,$)}}ae=.8*ae+.2*(performance.now()-pt),o.dataset.painted=""},pe={x:0,y:0,tx:0,ty:0,on:!1,glow:0},rt=[],Oe=(nt,pt,ot)=>{if(ce.fill(0),ot)return rt.length=0,!1;let Pt=n.settings().cursor!==!1&&(nt.hover!=="none"||!!nt.effects?.length);if(pe.glow+=.3*((pe.on&&Pt?1:0)-pe.glow),pe.x+=.45*(pe.tx-pe.x),pe.y+=.45*(pe.ty-pe.y),pe.glow>.02){let Tt=Math.max(40,.16*d),Ct=Math.max(0,Math.floor((pe.x-2*Tt)/G)),Jt=Math.min(P-1,Math.ceil((pe.x+2*Tt)/G)),Ut=Math.max(0,Math.floor((pe.y-2*Tt)/ee)),gt=Math.min(r-1,Math.ceil((pe.y+2*Tt)/ee));for(let At=Ut;At<=gt;At++)for(let _t=Ct;_t<=Jt;_t++){let Ye=((_t+.5)*G-pe.x)**2+((At+.5)*ee-pe.y)**2,bt=Math.exp(-Ye/(Tt*Tt))*pe.glow,vt=At*P+_t;ce[vt]+=bt*(.14+.7*w[vt])}}for(let Tt=rt.length-1;Tt>=0;Tt--){let Ct=rt[Tt],Jt=(pt-Ct.at)/1600;if(Jt>=1){rt.splice(Tt,1);continue}let Ut=(1-(1-Jt)**3)*d*.44,gt=Math.max(1.2*ee,14),At=(1-Jt)**1.5,_t=Math.max(0,Math.floor((Ct.x-Ut-2*gt)/G)),Ye=Math.min(P-1,Math.ceil((Ct.x+Ut+2*gt)/G)),bt=Math.max(0,Math.floor((Ct.y-Ut-2*gt)/ee)),vt=Math.min(r-1,Math.ceil((Ct.y+Ut+2*gt)/ee));for(let Ht=bt;Ht<=vt;Ht++)for(let dt=_t;dt<=Ye;dt++){let zt=Math.hypot((dt+.5)*G-Ct.x,(Ht+.5)*ee-Ct.y)-Ut,p=Math.exp(-((zt/gt)**2))*At,$=Ht*P+dt;ce[$]+=p*(.3+.6*w[$])}}return rt.length>0||Math.abs((pe.on&&Pt?1:0)-pe.glow)>.02},oe=nt=>{let pt=o.getBoundingClientRect();return{x:nt.clientX-pt.left,y:nt.clientY-pt.top}},A=nt=>{let pt=oe(nt);pe.tx=pt.x,pe.ty=pt.y,pe.on||(pe.on=!0,pe.x=pt.x,pe.y=pt.y),et()},te=()=>{pe.on=!1,et()},Be=nt=>{let pt=n.settings();if(nt.button!==0||pt.tap===!1||pt.cursor===!1||be()||typeof Element<"u"&&nt.target instanceof Element&&nt.target.closest("button, a, input, select, summary, textarea, label"))return;let ot=oe(nt);rt.push({x:ot.x,y:ot.y,at:performance.now()}),rt.length>4&&rt.shift(),et()};t||(a.addEventListener("pointermove",A,{passive:!0}),a.addEventListener("pointerleave",te),a.addEventListener("pointercancel",te),a.addEventListener("pointerdown",Be));let xe=()=>W||H||!T||document.hidden,He=nt=>{Te=0,xe()?C=0:(Ne(nt),!be()&&Je&&(qe=setTimeout(()=>{qe=0,xe()||(Te=requestAnimationFrame(He))},Math.max(1e3/(t?20:12),5*ae))))},et=()=>{Te||qe||xe()||(Te=requestAnimationFrame(He))},at=()=>{xe()||(qe&&(clearTimeout(qe),qe=0),Te||(Te=requestAnimationFrame(He)))},ft=()=>{W||(m=Math.min(2,typeof devicePixelRatio=="number"&&devicePixelRatio||1),v=Math.max(1,o.clientWidth||a.clientWidth||1),d=Math.max(1,o.clientHeight||a.clientHeight||1),o.width=Math.round(v*m),o.height=Math.round(d*m),at())};ft();let ge=typeof ResizeObserver=="function"?new ResizeObserver(ft):null;ge?.observe(a);let Kt=typeof IntersectionObserver=="function"?new IntersectionObserver(([nt])=>{T=nt.isIntersecting,C=0,T&&et()},{rootMargin:"64px"}):null;Kt?.observe(a);let Xt=()=>{C=0,at()};document.addEventListener("visibilitychange",Xt);let ct=typeof matchMedia=="function"?matchMedia("(prefers-reduced-motion: reduce)"):null;ct?.addEventListener?.("change",Xt);let Lt=()=>{W||(h=On(a),b(),at())},Qt=typeof matchMedia=="function"?matchMedia("(prefers-color-scheme: dark)"):null;Qt?.addEventListener?.("change",Lt);let ut=typeof MutationObserver=="function"?new MutationObserver(Lt):null;for(let nt of[document.documentElement,document.body])nt&&ut?.observe(nt,{attributes:!0,attributeFilter:["class","data-theme","data-mode","style"]});let qt=()=>{typeof Ce().clear=="object"&&Ce().clear&&"rects"in Ce().clear&&at()};addEventListener("scroll",qt,{passive:!0,capture:!0});let Nt=typeof document.fonts=="object"?document.fonts:null,yt=()=>{Fe=Fe&&{...Fe,key:""},at()};return Nt?.addEventListener?.("loadingdone",yt),{field:null,canvas:o,kick:et,still:be,refresh(){W||(h=On(a),b(),at())},play(){H&&(H=!1,C=0,at())},pause(){H=!0,qe&&(clearTimeout(qe),qe=0),Te&&(cancelAnimationFrame(Te),Te=0)},destroy(){W||(W=!0,qe&&clearTimeout(qe),Te&&cancelAnimationFrame(Te),ge?.disconnect(),Kt?.disconnect(),ut?.disconnect(),document.removeEventListener("visibilitychange",Xt),ct?.removeEventListener?.("change",Xt),Qt?.removeEventListener?.("change",Lt),removeEventListener("scroll",qt,{capture:!0}),Nt?.removeEventListener?.("loadingdone",yt),a.removeEventListener("pointermove",A),a.removeEventListener("pointerleave",te),a.removeEventListener("pointercancel",te),a.removeEventListener("pointerdown",Be),o.remove(),i.restore())}}}function ws(e=!0){let n=new Map;return t=>{let a=t.cursor===!0||t.cursor===void 0?e:t.cursor;return a&&typeof a=="object"?a:cs(a)?(n.has(a)||n.set(a,ss(a)),n.get(a)):null}}var ur,un,Gt,Wr,Da,ri,gs,Mn,vs,$c,oi,Ms,bs,Ia,ii,li,Es,Ts,si=tn(()=>{zr();Ca();ur=e=>e-Math.floor(e),un=(e,n,t)=>e<n?n:e>t?t:e,Gt=(e,n,t)=>{let a=un((t-e)/(n-e),0,1);return a*a*(3-2*a)},Wr=(e,n,t)=>e+(n-e)*t,Da=6.2831853;ri=new Float32Array(0),gs=e=>ri.length>=e?ri:ri=new Float32Array(e);Mn=(e,n,t)=>e<n?n:e>t?t:e,vs=(e,n,t)=>{let a=Mn((t-e)/Math.max(n-e,1e-6),0,1);return a*a*(3-2*a)},$c=(e,n)=>{let t=43758.5453*Math.sin(127.1*e+311.7*n);return t-Math.floor(t)};oi=" abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789",Ms=" .:-=+*#",bs=(e,n=oi)=>({glyphOrder:"scatter",cellAspect:.5,glyphScale:.78,blend:"off",...e.charset??n?{charset:e.charset??n}:{}}),Ia={light:"#3f3d39",dark:"#d2cfc8"};ii={light:"#8f8d86",dark:"#64625d"},li=(e,n)=>e.mark??(e.charset||e.look?.charset?"glyph":n),Es=e=>({font:'"Geist Mono", ui-monospace, "SF Mono", Menlo, monospace',fontWeight:400,cellSize:e.cellSize,cellAspect:.62,glyphScale:.86}),Ts=e=>({cellSize:e.cellSize,cellAspect:1,dotScale:.68})});var ks,Rs=tn(()=>{ks=class{constructor(e,n){this.base=40,this.mass=0,this.calm=0,this.drift=[0,0],this.fade=3,this.age=0,this.peak=0,this.front=0,this.live=!1,this.bins=new Uint32Array(64),this.spare=new Float32Array(0),this.cols=Math.max(3,0|e),this.rows=Math.max(3,0|n);let t=this.cols*this.rows;this.h=new Float32Array(t),this.p=new Float32Array(t),this.speed=new Float32Array(t).fill(1),this.damp=new Float32Array(t).fill(1),this.wall=new Float32Array(t),this.trace=new Float32Array(t)}clear(){this.h.fill(0),this.p.fill(0),this.trace.fill(0),this.live=!1,this.peak=0}drop(e,n,t=1,a=3){let{cols:o,rows:l,h:c,p:i}=this,u=Math.max(1,a),f=Math.ceil(3*u);for(let h=Math.max(1,Math.floor(n-f));h<Math.min(l-1,Math.ceil(n+f));h++)for(let x=Math.max(1,Math.floor(e-f));x<Math.min(o-1,Math.ceil(e+f));x++){let b=x-e,v=h-n,d=(b*b+v*v)/(u*u),m=t*(1-d)*Math.exp(-d),P=h*o+x;c[P]+=m,i[P]+=m}this.age=0,this.live=!0,this.peak=Math.max(this.peak,t),this.front=Math.max(this.front,t)}step(e,n=1){if(!(this.live&&e>0))return this.live;e=Math.min(.05,e),this.age+=e;let{cols:t,rows:a,speed:o,damp:l,wall:c,trace:i}=this,u=Math.max(0,this.base*n),f=0;for(let T=0;T<o.length;T++)o[T]>f&&(f=o[T]);let h=Math.max(1,Math.min(8,Math.ceil(u*e*Math.sqrt(f)/.6))),x=this.calm,b=e/h,v=u*b*(u*b),d=this.mass*b*b,m=this.h,P=this.p;for(let T=0;T<h;T++){for(let W=1;W<a-1;W++)for(let N=1,C=W*t+1;N<t-1;N++,C++){let ae=m[C],Je=m[C-1]+m[C+1]+m[C-t]+m[C+t]-4*ae,be=i[C],Ce=be>.02?Math.max(0,1-Math.abs(ae)/be):0,Ne=x*Ce*Ce*b,pe=1-Math.min(.5,l[C]*b+Ne);P[C]=(ae+(ae-P[C])*pe+v*o[C]*Je-d*ae)*(1-c[C])*(1-Math.min(.5,.5*Ne))}let H=m;m=P,P=H}this.h=m,this.p=P;let r=this.drift[0]*e,G=this.drift[1]*e;(r||G)&&(this.carry(m,r,G),this.carry(P,r,G));for(let T=0;T<t;T++)m[T]=.5*m[t+T],m[(a-1)*t+T]=.5*m[(a-2)*t+T];for(let T=0;T<a;T++)m[T*t]=.5*m[T*t+1],m[T*t+t-1]=.5*m[T*t+t-2];let ee=Math.exp(-e*this.fade),w=0;for(let T=0;T<m.length;T++){let H=Math.abs(m[T]);H>w&&(w=H);let W=i[T]*ee;i[T]=H>=W?H:W<1e-4?0:W}this.peak=w;let B=this.bins.fill(0),ce=.05*w,Fe=0;for(let T=0;T<m.length;T++)m[T]>ce&&(B[Math.min(63,m[T]/w*64|0)]++,Fe++);let qe=0,Te=63;for(;Te>0&&(qe+=B[Te],!(qe>=.08*Fe));Te--);return this.front=Math.max(.15*w,(Te+1)/64*w),!(w<.004)||(this.clear(),!1)}carry(e,n,t){let{cols:a,rows:o}=this;this.spare.length!==e.length&&(this.spare=new Float32Array(e.length));let l=this.spare;for(let c=0,i=0;c<o;c++){let u=Math.min(o-1.001,Math.max(0,c-t)),f=0|u,h=u-f;for(let x=0;x<a;x++,i++){let b=Math.min(a-1.001,Math.max(0,x-n)),v=0|b,d=b-v,m=f*a+v;l[i]=(e[m]*(1-d)+e[m+1]*d)*(1-h)+(e[m+a]*(1-d)+e[m+a+1]*d)*h}}e.set(l)}slope(e,n){let{h:t,cols:a}=this,o=t.length;return n[0]=.5*(t[Math.min(o-1,e+1)]-t[Math.max(0,e-1)]),n[1]=.5*(t[Math.min(o-1,e+a)]-t[Math.max(0,e-a)]),n}}});function As(e){return{id:e.id,name:e.name,description:e.description,cellSize:e.cellSize,speed:e.speed??1,cursor:!0,opacity:e.opacity,mount:n=>(function(t,a){let{host:o}=t,l=a.create(1),c=0,i=0,u=new Float32Array(1),f=null,h=0,x=NaN,b=NaN,v=!1,d=ws(),m=()=>{let T=t.settings(),H=li(T,"glyph"),W=d(T);return{color:"ink",shade:0,background:"transparent",levels:"none",blend:"on",maxPixelRatio:2,hover:"none",...H==="dot"?{mark:"dot",...Ts(T)}:{mark:"glyph",charset:T.charset??a.charset,...Es(T)},clear:ps(T,{padding:0,feather:a.feather??.3,shape:"ellipse"}),...a.tune?.(T),...W?{effects:[W]}:{},...T.look}},P=a.graphite??ii,r=()=>t.settings().texture==="ramp"&&P===Ia?ii:P,G=(T,H)=>{let W=Math.min(a.detail??.3333333333333333,240/Math.max(T,H));return[Math.max(8,Math.round(T*W)),Math.max(8,Math.round(H*W))]},ee=({pen:T,width:H,height:W,now:N,still:C})=>{H===c&&W===i||(c=H,i=W,u=new Float32Array(c*i),f=T.createImageData(c,i),l.resize(c,i),v=!1);let ae=h?Math.min(.05,Math.max(0,N-h)/1e3):1/60;h=N;let Je=t.settings().speed,be=!C&&l.step(ae,Je);l.render(u);let Ce=f.data;for(let Ne=0,pe=0;Ne<u.length;Ne++,pe+=4){let rt=u[Ne]<=0?0:u[Ne]>=1?255:255*u[Ne]|0;Ce[pe]=Ce[pe+1]=Ce[pe+2]=rt,Ce[pe+3]=255}return T.putImageData(f,0,0),v=!be,v&&(h=0),be},w=xs(t)?ys({context:t,look:m,graphite:r,source:{resolution:G,paint:ee}}):hs({host:o,kit:t.kit,layer:"under",look:m,resolution:G,paint:ee,ink:T=>t.ink(T)??(T?r().dark:r().light),reducedMotion:t.reducedMotion,onFail:()=>t.onFail()});if(!w)return null;let B=T=>{let H=o.getBoundingClientRect();return H.width&&H.height?[(T.clientX-H.left)/H.width*c,(T.clientY-H.top)/H.height*i]:null},ce=T=>t.settings().cursor===!1||w.still()||typeof Element<"u"&&T.target instanceof Element&&!!T.target.closest(Yc),Fe=T=>{if(ce(T))return;let H=B(T);if(!H)return;let W=Number.isNaN(x)?0:H[0]-x,N=Number.isNaN(b)?0:H[1]-b;x=H[0],b=H[1],l.move?.(H[0],H[1],W,N),w.kick()},qe=T=>{if(T.button!==0||t.settings().tap===!1||ce(T))return;let H=B(T);H&&(l.press?.(H[0],H[1],t.settings().tap||void 0),w.kick())},Te=()=>{x=b=NaN,l.leave?.(),w.kick()};return o.addEventListener("pointermove",Fe,{passive:!0}),o.addEventListener("pointerdown",qe),o.addEventListener("pointerleave",Te),o.addEventListener("pointercancel",Te),{get field(){return w.field},get canvas(){return w.canvas},refresh:()=>w.refresh(),play:()=>{h=0,w.play()},pause:()=>w.pause(),destroy(){o.removeEventListener("pointermove",Fe),o.removeEventListener("pointerdown",qe),o.removeEventListener("pointerleave",Te),o.removeEventListener("pointercancel",Te),w.destroy()}}})(n,e)}}var ci,Yc,Fs=tn(()=>{si();ni();zr();ci={charset:oi,tune:e=>li(e,"glyph")==="dot"?{}:e.texture==="ramp"?{glyphOrder:"tone",charset:e.charset??Ms,brightness:-.03,gamma:1.8}:bs(e,null)},Yc="button, a, input, select, summary, textarea, label"});var Kc,ui,Ss=tn(()=>{Rs();ds();Fs();si();zr();Kc=class{constructor(e=1){this.seed=e,this.cols=0,this.rows=0,this.t=0,this.u=new Float32Array(0),this.v=new Float32Array(0),this.ox=new Float32Array(0),this.oy=new Float32Array(0),this.heat=new Float32Array(0),this.dens=new Float32Array(0),this.tap=null,this.lattice=new Float32Array(0),this.freq=.05,this.live=!1,this.warm=!1}resize(e,n){this.cols=e,this.rows=n;let t=e*n;this.u=new Float32Array(t),this.v=new Float32Array(t),this.ox=new Float32Array(t),this.oy=new Float32Array(t),this.heat=new Float32Array(t),this.dens=new Float32Array(t),this.tap=null,this.freq=5.2/Math.max(8,n),this.live=this.warm=!1}step(e,n){this.t+=e*n*.16;let t=this.tap;if(t?.live){let{dens:v,heat:d}=this;for(let r=0;r<v.length;r++){let G=sr(.42,.74,v[r]),ee=1-.72*G;t.speed[r]=ee*ee,t.damp[r]=.8+2.4*G,t.wall[r]=0}t.base=.7*this.rows,t.step(e,.3+.7*Math.exp(-t.age/.6));let m=1/Math.max(.03,t.front),P=Math.exp(-t.age/1.1);for(let r=0;r<d.length;r++){let G=t.h[r]*m;if(G>.1){let ee=sr(.1,.8,G)*P;ee>d[r]&&(d[r]=ee)}}this.warm=!0,P<.06&&t.clear()}if(!this.live&&!this.warm)return n>0;let{u:a,v:o,ox:l,oy:c,heat:i}=this,u=Math.exp(1.6*-e),f=Math.exp(.5*-e),h=Math.exp(.62*-e),x=0,b=0;for(let v=0;v<a.length;v++){l[v]=(l[v]+a[v]*e)*f,c[v]=(c[v]+o[v]*e)*f,a[v]*=u,o[v]*=u;let d=i[v]*h;i[v]=d<.004?0:d,d>b&&(b=d);let m=Math.abs(a[v])+Math.abs(o[v])+Math.abs(l[v])+Math.abs(c[v]);m>x&&(x=m)}return x<.02&&(a.fill(0),o.fill(0),l.fill(0),c.fill(0),this.live=!1),this.warm=b>0,n>0||this.live||this.warm||!!this.tap?.live}water(e,n){let t=this.freq,a=this.t,o=17.3*this.seed,l=e*t*.68+a+31.4+o,c=n*t-.3*a+57.9,i=l+2.2*(yn(.8*l+o,.8*c)+.5*yn(1.9*l-.7*a,1.9*c+2.1)-.75),u=c+1.6*(yn(.8*l-.5*a,.8*c+o+5.2)+.5*yn(1.9*l+7.7,1.9*c-.6*a)-.75);return .5*yn(i,u)+.27*yn(2.05*i+3.1,2.2*u-.8*a)+.15*yn(4.3*i-a,4.6*u+o)+.08*yn(8.9*i+o,9.4*u-1.3*a)}render(e){let{cols:n,rows:t,ox:a,oy:o,heat:l}=this,c=2+(n>>1),i=2+(t>>1);this.lattice.length!==c*i&&(this.lattice=new Float32Array(c*i));let u=this.lattice;for(let f=0,h=0;f<i;f++)for(let x=0;x<c;x++,h++)u[h]=this.water(2*x,2*f);for(let f=0,h=0;f<t;f++)for(let x=0;x<n;x++,h++){let b=Math.min(c-1.001,Math.max(0,(x+a[h])/2)),v=Math.min(i-1.001,Math.max(0,(f+o[h])/2)),d=0|b,m=0|v,P=b-d,r=v-m,G=m*c+d,ee=(u[G]*(1-P)+u[G+1]*P)*(1-r)+(u[G+c]*(1-P)+u[G+c+1]*P)*r,w=l[h];this.dens[h]=ee;let B=.015+.21*sr(.42,.78,ee),ce=w>0?sr(.03,.4,w)*sr(.4,.56,ee+.06*w)*(.35+1.3*(ee-.4)):0;e[h]=B+.72*Math.min(1,ce)}}move(e,n,t,a){let o=Math.hypot(t,a);if(!o||!this.cols)return;let l=.1*this.rows;this.impulse(e,n,2.5*t,2.5*a,.7*Math.min(o,6),l),this.glow(e,n,1.6*l,Math.min(.4,.08+.04*o))}press(e,n,t="surface"){this.impulse(e,n,0,0,10,.14*this.rows,14),t!=="ring"?(this.glow(e,n,.06*this.rows,.8),this.tap??(this.tap=new ks(this.cols,this.rows)),this.tap.calm=8,this.tap.drop(e,n,1,Math.max(1.5,.03*this.rows))):this.glow(e,n,.24*this.rows,1)}glow(e,n,t,a){let{cols:o,rows:l,heat:c}=this,i=Math.ceil(1.8*t);for(let u=Math.max(0,Math.floor(n-i));u<Math.min(l,Math.ceil(n+i));u++)for(let f=Math.max(0,Math.floor(e-i));f<Math.min(o,Math.ceil(e+i));f++){let h=f-e,x=u-n,b=(h*h+x*x)/(t*t);if(b>3.2)continue;let v=u*o+f;c[v]=Math.min(1,c[v]+a*Math.exp(-b))}this.warm=!0}impulse(e,n,t,a,o,l,c=0){let{cols:i,rows:u,u:f,v:h}=this,x=Math.ceil(2*l);for(let b=Math.max(0,Math.floor(n-x));b<Math.min(u,Math.ceil(n+x));b++)for(let v=Math.max(0,Math.floor(e-x));v<Math.min(i,Math.ceil(e+x));v++){let d=v-e,m=b-n,P=(d*d+m*m)/(l*l);if(P>4)continue;let r=Math.exp(-P),G=b*i+v,ee=Math.sqrt(d*d+m*m)||1;f[G]+=(t-m/l*o+d/ee*c)*r,h[G]+=(a+d/l*o+m/ee*c)*r}this.live=!0}},ui=As({id:"estuary",name:"Estuary",description:"Smoke-soft currents of letters drift in the dark; the cursor stirs them and lights the ones it passes, which fade back.",cellSize:10,charset:ci.charset,detail:1/4,graphite:Ia,create:e=>new Kc(e),tune:ci.tune,feather:.16})});var Ls=tn(()=>{Ss();ni()});var Qc=_s(()=>{Ls();(function(){let n=null,t=null,a="button, a, input, select, summary, textarea, label";function o(x){!t||!n||t.dispatchEvent(new PointerEvent("pointermove",{bubbles:!1,clientX:x.clientX,clientY:x.clientY,pointerId:x.pointerId,pointerType:x.pointerType}))}function l(x){!t||!n||x.target instanceof Element&&x.target.closest(a)||t.dispatchEvent(new PointerEvent("pointerdown",{bubbles:!1,button:x.button,clientX:x.clientX,clientY:x.clientY,pointerId:x.pointerId,pointerType:x.pointerType}))}function c(){!t||!n||t.dispatchEvent(new PointerEvent("pointerleave",{bubbles:!1}))}function i(){if(t=document.getElementById("page-bg"),!(!t||n))try{let x=document.getElementById("landing-hero-copy")||!1;n=ti(t,{preset:ui,clear:x,palette:{dark:"#8f8d86",light:"#8f8d86"},speed:1,cellSize:10,opacity:1,dither:0,cursor:"lantern",mark:"glyph",texture:"letters",cpuFallback:!0}),window.addEventListener("pointermove",o,{passive:!0}),window.addEventListener("pointerdown",l,{passive:!0}),document.addEventListener("pointerleave",c),window.addEventListener("blur",c),window.TruthMeterBg={pulse(b){try{n?.field?.pulse?.(b?{element:b}:void 0)}catch{}},destroy(){h()}}}catch{n=null}}function u(){if(n)try{n.update({clear:!1})}catch{}}function f(){if(n)try{let x=document.getElementById("landing-hero-copy")||!1;n.update({clear:x})}catch{}}function h(){if(window.removeEventListener("pointermove",o),window.removeEventListener("pointerdown",l),document.removeEventListener("pointerleave",c),window.removeEventListener("blur",c),!!n){try{n.destroy()}catch{}n=null}}document.readyState==="loading"?document.addEventListener("DOMContentLoaded",i,{once:!0}):i(),window.addEventListener("truthmeter:enter-dashboard",u),window.addEventListener("truthmeter:enter-startup",f),window.addEventListener("pagehide",h),window.addEventListener("beforeunload",h)})()});Qc();})();
