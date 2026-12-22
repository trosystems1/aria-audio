export const VS=`varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const NOISE=`
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
 mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*n3(p);p=p*2.07+vec3(7.1,3.3,1.7);a*=.5;}return s;}`;
export const EARTH=`
varying vec2 vUv;uniform vec3 cp,cr,cu,cf,sun,cyc,mwn;uniform float tf,asp,time,cityGain,dens;uniform vec2 jit;uniform sampler2D night,day,water;
${NOISE}
const float RA=1.024,HR=.0036,HM=.0014;const vec3 BR=vec3(12.,29.,70.);const float BM=9.;
vec2 sph(vec3 o,vec3 d,float r){float b=dot(o,d),c=dot(o,o)-r*r,h=b*b-c;if(h<0.)return vec2(1e9,-1e9);h=sqrt(h);return vec2(-b-h,-b+h);}
vec2 odl(vec3 p,vec3 d){vec2 g=sph(p,d,1.);if(g.x>0.&&g.x<1e8)return vec2(1e3);float L=sph(p,d,RA).y,ds=L/6.;vec2 o=vec2(0);
 for(int i=0;i<6;i++){float h=max(length(p+d*(float(i)+.5)*ds)-1.,0.);o+=vec2(exp(-h/HR),exp(-h/HM))*ds;}return o;}
vec3 stars(vec3 d){vec3 c=vec3(0);for(int k=0;k<2;k++){float s=k==0?170.:330.;vec3 q=d*s,i=floor(q);float r=h31(i+float(k)*31.);
 if(r>.985){vec3 f=fract(q)-.5;float m=pow(h31(i+9.),6.)*5.+.12;c+=mix(vec3(.7,.82,1.),vec3(1.,.85,.68),h31(i+3.))*m*smoothstep(.22,.0,length(f));}}
 float b=fbm(d*3.+2.);c+=vec3(.05,.07,.13)*pow(b,4.);
 {vec3 mw=mwn;float g=dot(d,mw)+.05*(fbm(d*4.)-.5),band=exp(-g*g*42.);float du=fbm(d*7.+3.),du2=fbm(d*19.+8.);float dk=smoothstep(.44,.66,du*.65+du2*.35+.16*exp(-g*g*420.));
  vec3 hz=mix(vec3(.36,.45,.70),vec3(.95,.70,.46),exp(-g*g*150.));c+=hz*band*(.016+.13*du2*du2)*(1.-.92*dk);float r=h31(floor(d*620.));float q2=h31(floor(d*620.)+5.);c+=mix(vec3(1.,.82,.62),vec3(.75,.86,1.),q2)*step(.86,r)*band*(1.-.8*dk)*(.10+1.5*pow(q2,9.))*smoothstep(.6,.1,length(fract(d*620.)-.5));}
 return c;}
vec3 rot(vec3 p,vec3 k,float a){return p*cos(a)+cross(k,p)*sin(a)+k*dot(k,p)*(1.-cos(a));}
float cloudD(vec3 p0){float rr=length(p0-cyc),in1=exp(-rr*rr/.0075);vec3 p=rot(p0,cyc,-in1*1.9-1.6*exp(-rr*rr/.0011));vec3 w=vec3(fbm(p*5.),fbm(p*5.+4.),fbm(p*5.+9.));
 float d=fbm(p*vec3(15.,21.,15.)+w*3.)*.50+fbm(p*52.+w*6.)*.31+fbm(p*250.+w*9.)*.19;vec3 e=normalize(cross(cyc,vec3(.0,1.,.1))),f=cross(cyc,e);float th=atan(dot(p0,f),dot(p0,e));
 float arm=.5+.5*cos(th*3.+log(rr+.006)*7.5+w.x*2.);d+=in1*(.03+.13*arm)+.13*exp(-rr*rr/.0009);d-=.34*exp(-rr*rr/.000011);return d;}
void main(){vec2 q=(vUv*2.-1.+jit)*vec2(asp,1.)*tf;vec3 d=normalize(cf+q.x*cr+q.y*cu);
 vec2 g=sph(cp,d,1.),a=sph(cp,d,RA);bool hit=g.x>0.&&g.x<1e8;vec3 col=vec3(0);
 vec3 T=vec3(1),L=vec3(0);
 if(a.y>0.){float t0=max(a.x,0.),t1=hit?g.x:a.y,ds=(t1-t0)/20.;vec2 od=vec2(0);float mu=dot(d,sun);
  float pr=.0597*(1.+mu*mu),G=.8,pm=.1194*(1.-G*G)*(1.+mu*mu)/((2.+G*G)*pow(1.+G*G-2.*G*mu,1.5));vec3 sr=vec3(0),sm=vec3(0);
  float jj=h21(gl_FragCoord.xy+time*91.);
  for(int i=0;i<20;i++){vec3 p=cp+d*(t0+(float(i)+jj)*ds);float h=max(length(p)-1.,0.);vec2 r=vec2(exp(-h/HR),exp(-h/HM))*ds*dens;od+=r;vec2 l=odl(p,sun)*dens+od;
   vec3 A=exp(-(BR*l.x+BM*1.1*l.y));sr+=A*r.x;sm+=A*r.y;}
  L=(sr*BR*pr+sm*BM*pm)*26.;T=exp(-(BR*od.x+BM*1.1*od.y));}
 if(hit){vec3 p=cp+d*g.x,n=p;vec2 uv=vec2(atan(-p.z,p.x)/6.2831853+.5,asin(clamp(p.y,-1.,1.))/3.14159265+.5);
  vec3 nt=textureLod(night,uv,0.).rgb;vec3 dy=textureLod(day,uv,0.).rgb;dy*=dy;float wt=textureLod(water,uv,0.).r;
  float lum=max(nt.r-nt.b*.55-.10,0.);
  // sub-texel city detail: the texture is a density map, procedural points give the sparkle
  float s1=n3(p*1500.),s2=n3(p*3600.),web=1.-abs(2.*n3(p*620.)-1.);
  float city=pow(lum,1.35)*(.25+2.2*pow(s1,3.)+4.5*pow(s2,6.))+pow(lum,1.1)*pow(web,9.)*.55;
  float mus=dot(n,sun);float dayl=smoothstep(-.05,.25,mus);
  vec3 w=vec3(fbm(p*5.),fbm(p*5.+4.),fbm(p*5.+9.));float cl=smoothstep(.50,.78,fbm(p*vec3(11.,17.,11.)+w*2.6+vec3(0,time*.01,0)));
  vec3 surf=dy*vec3(.010,.018,.036)+vec3(.0012,.0026,.0062);
  surf+=dy*max(mus,0.)*vec3(1.4,1.,.7);
  vec3 hv=normalize(sun-d);surf+=wt*pow(max(dot(n,hv),0.),90.)*vec3(1.6,.8,.35)*smoothstep(-.12,.1,mus);
  surf+=city*vec3(1.,.60,.25)*cityGain*(1.-.75*cl)*(1.-dayl);
  vec3 cc=vec3(.010,.017,.032)+vec3(1.,.52,.28)*smoothstep(-.10,.12,mus)*.35+city*vec3(1.,.6,.3)*.25;
  if(dens<.9){ // low orbit: finer cloud layers with self-shadowing
   float d0=cloudD(p),d1=cloudD(normalize(p+(sun-n*mus)*.0028));
   cl=smoothstep(.475,.64,d0);float lit=clamp(.62+(d0-d1)*6.,.10,1.35)*smoothstep(-.10,.35,mus);vec3 sc=mix(vec3(1.,.55,.30),vec3(1.,.95,.88),smoothstep(-.02,.35,mus));
   surf=(vec3(.006,.022,.055)+dy*vec3(.55,.6,.6))*smoothstep(-.08,.4,mus)*1.5+city*vec3(1.,.6,.25)*cityGain*(1.-dayl)+wt*pow(max(dot(n,hv),0.),40.)*sc*.8;
   surf*=1.-.55*smoothstep(.47,.62,d1)*(1.-cl);cc=sc*lit*1.55+vec3(.01,.02,.04);}
  surf=mix(surf,cc,cl*(dens<.9?.95:.8));col=surf;
 }else{col=stars(d)*.9;float c=dot(d,sun);col+=vec3(1.,.86,.66)*smoothstep(.99990,.99996,c)*260.+vec3(1.,.72,.42)*exp(-(1.-c)*2600.)*2.2;}
 gl_FragColor=vec4(col*T+L,1.);}`;
export const FOOT=`varying vec2 vUv;uniform sampler2D ta,tb;uniform float mixk,zoom,plain;uniform vec2 jit;void main(){vec2 u=(vUv-.5)/zoom+.5+jit*.15;vec3 c=mix(pow(texture2D(ta,u).rgb,vec3(2.2)),pow(texture2D(tb,u).rgb,vec3(2.2)),mixk);
 float l=dot(c,vec3(.2,.7,.1));c=mix(mix(vec3(l),c,1.06)*mix(vec3(.90,.98,1.10),vec3(1.05,1.,.93),smoothstep(0.,.45,l)),c,plain);gl_FragColor=vec4(max(c,0.),1.);}`;
export const COPY=`varying vec2 vUv;uniform sampler2D tex;uniform float k;void main(){gl_FragColor=vec4(min(texture2D(tex,vUv).rgb,vec3(120.))*k,1.);}`;
export const DOWN=`varying vec2 vUv;uniform sampler2D tex;uniform vec2 px;uniform float th;void main(){vec3 c=vec3(0);float w=0.;for(int x=-1;x<=2;x++)for(int y=-1;y<=2;y++){vec2 o=vec2(float(x)-.5,float(y)-.5);float k=(abs(o.x)<1.?3.:1.)*(abs(o.y)<1.?3.:1.);vec3 s=texture2D(tex,vUv+o*px).rgb;s=min(s,vec3(40.));float l=max(s.r,max(s.g,s.b));s*=max(l-th,0.)/max(l,1e-4);c+=s*k;w+=k;}gl_FragColor=vec4(c/w,1.);}`;
export const BLUR=`varying vec2 vUv;uniform sampler2D tex;uniform vec2 dir;void main(){vec3 c=vec3(0);float w=0.;for(int i=-8;i<=8;i++){float k=exp(-float(i*i)/22.);c+=texture2D(tex,vUv+dir*float(i)).rgb*k;w+=k;}gl_FragColor=vec4(c/w,1.);}`;
export const FINAL=`varying vec2 vUv;uniform sampler2D tex,b0,b1,b2,b3,b4,st;uniform float time,flash,fade,ca,bars,sunVis,bloom,expo,foot,plain;uniform vec2 sunP;uniform float asp;
${NOISE}
vec3 aces(vec3 x){const mat3 A=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777),B=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);x=A*x;x=(x*(x+.0245786)-.000090537)/(x*(.983729*x+.432951)+.238081);return clamp(B*x,0.,1.);}
vec3 smp(vec2 u){vec2 c=(u-.5);float k=dot(c,c)*ca;return vec3(texture2D(tex,u+c*k).r,texture2D(tex,u).g,texture2D(tex,u-c*k).b);}
float gh(vec2 u,float s,float r){vec2 c=.5+(sunP-.5)*s;float d=length((u-c)*vec2(asp,1.));return smoothstep(r,r*.82,d)*(.35+.65*smoothstep(r*.3,r,d));}
void main(){vec3 c=smp(vUv);
 vec3 b=texture2D(b0,vUv).rgb*.30+texture2D(b1,vUv).rgb*.26+texture2D(b2,vUv).rgb*.22+texture2D(b3,vUv).rgb*.20+texture2D(b4,vUv).rgb*.18;
 c+=b*bloom+texture2D(st,vUv).rgb*vec3(.55,.75,1.25)*.42*bloom;
 c+=sunVis*(gh(vUv,-.35,.035)*vec3(.05,.09,.05)+gh(vUv,-.8,.10)*vec3(.018,.030,.055)+gh(vUv,.45,.02)*vec3(.12,.06,.02)+gh(vUv,-1.25,.055)*vec3(.05,.028,.012));
 c+=flash*vec3(1.,.80,.52)*(.35*flash+5.*exp(-3.2*length((vUv-(sunP))*vec2(asp,1.)))+1.6*exp(-26.*abs(vUv.y-(sunP.y))));
 vec2 q=vUv-.5;vec3 raw=pow(min(c,1.),vec3(1./2.2));c*=1.-dot(q,q)*.75;c=aces(c*expo);
 c=pow(c,vec3(1./2.2));c=mix(c,c*c*(3.-2.*c),.22);c=mix(c,raw,plain);
 c+=(h21(gl_FragCoord.xy+fract(time*7.13)*517.)-.5)*.022*(1.-plain);
 c*=smoothstep(bars-.0006,bars+.0006,vUv.y)*smoothstep(bars-.0006,bars+.0006,1.-vUv.y);
 gl_FragColor=vec4(c*fade,1.);}`;
