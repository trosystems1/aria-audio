import * as T from 'three';import * as SH from './shaders.js';import {buildStation} from './station.js';
const Q=new URLSearchParams(location.search),W=+(Q.get('w')||1920),H=W*9/16,SUB=+(Q.get('sub')||6),FPS=24,asp=16/9;
const rnd=new T.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});rnd.setSize(W,H,false);rnd.outputColorSpace=T.LinearSRGBColorSpace;rnd.autoClear=false;document.body.append(rnd.domElement);
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k,outE=x=>1-Math.pow(1-clamp(x),4),outX=x=>x>=1?1:1-Math.pow(2,-10*clamp(x)),inC=x=>Math.pow(clamp(x),3);
const V=(...a)=>new T.Vector3(...a);
let seed=7;const R=()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296};
const tl=new T.TextureLoader(),tex=u=>tl.loadAsync(u).then(t=>{t.colorSpace=T.NoColorSpace;t.wrapS=T.RepeatWrapping;t.minFilter=T.LinearFilter;t.generateMipmaps=false;return t});
const E='/nm/three-globe/example/img/';
const [night,day,water]=await Promise.all([tex(E+'earth-night.jpg'),tex(E+'earth-blue-marble.jpg'),tex(E+'earth-water.png')]);
// ---- fullscreen helpers
const qs=new T.Scene(),qc=new T.Camera(),qm=new T.Mesh(new T.PlaneGeometry(2,2));qm.frustumCulled=false;qs.add(qm);
const mk=(fs,u,o={})=>new T.ShaderMaterial({vertexShader:SH.VS,fragmentShader:fs,uniforms:Object.fromEntries(Object.entries(u).map(([k,v])=>[k,{value:v}])),depthTest:false,depthWrite:false,...o});
const pass=(m,t)=>{qm.material=m;rnd.setRenderTarget(t);rnd.render(qs,qc)};
const rt=(w,h,d=false)=>new T.WebGLRenderTarget(Math.max(1,w|0),Math.max(1,h|0),{type:T.HalfFloatType,depthBuffer:d});
const cur=rt(W,H,true),acc=rt(W,H),bl=[2,4,8,16,32].map(k=>[rt(W/k,H/k),rt(W/k,H/k)]),st=[rt(W/4,H/4),rt(W/4,H/4)];
const mE=mk(SH.EARTH,{cp:V(),cr:V(),cu:V(),cf:V(),sun:V(),tf:1,asp,time:0,cityGain:1,dens:1,cyc:V(0,0,1),mwn:V(0,0,1),jit:new T.Vector2(),night,day,water});
const mP=mk(SH.FOOT,{ta:null,tb:null,mixk:0,zoom:1,plain:0,jit:new T.Vector2()});
const mAdd=mk(SH.COPY,{tex:cur.texture,k:1/SUB},{blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,transparent:true});
const mDn=mk(SH.DOWN,{tex:null,px:new T.Vector2(),th:0}),mB=mk(SH.BLUR,{tex:null,dir:new T.Vector2()});
const mF=mk(SH.FINAL,{tex:acc.texture,b0:bl[0][0].texture,b1:bl[1][0].texture,b2:bl[2][0].texture,b3:bl[3][0].texture,b4:bl[4][0].texture,st:st[0].texture,time:0,flash:0,fade:1,ca:0,bars:0,sunVis:0,sunP:new T.Vector2(),asp,bloom:1,expo:1,foot:0,plain:0});
// ---- shot 1 : earth
const ll=(la,lo,r=1)=>{la*=Math.PI/180;lo*=Math.PI/180;return V(Math.cos(la)*Math.cos(lo),Math.sin(la),-Math.cos(la)*Math.sin(lo)).multiplyScalar(r)};
const TK=ll(35.68,139.7),eCam=new T.PerspectiveCamera(36,asp,.001,20);
const sunFor=(cp,f,delta,az)=>{const u=cp.clone().normalize(),fh=f.clone().addScaledVector(u,-f.dot(u)).normalize(),r=V().crossVectors(fh,u),e=-Math.acos(1/cp.length())+delta;return fh.clone().multiplyScalar(Math.cos(az)).addScaledVector(r,Math.sin(az)).multiplyScalar(Math.cos(e)).addScaledVector(u,Math.sin(e)).normalize()};
function setE(cp,tg,roll,fov,sun,time,jit,city){eCam.position.copy(cp);eCam.up.copy(cp).normalize();eCam.fov=fov;eCam.lookAt(tg);eCam.rotateZ(roll);eCam.updateProjectionMatrix();eCam.updateMatrixWorld();
 const u=mE.uniforms,m=eCam.matrixWorld.elements;u.cp.value.copy(cp);u.cr.value.set(m[0],m[1],m[2]);u.cu.value.set(m[4],m[5],m[6]);u.cf.value.set(-m[8],-m[9],-m[10]);u.tf.value=Math.tan(fov*Math.PI/360);u.sun.value.copy(sun);u.time.value=time;u.jit.value.copy(jit);u.cityGain.value=city;u.dens.value=1;
 eCam.projectionMatrix.elements[8]+=jit.x;eCam.projectionMatrix.elements[9]+=jit.y;}
function shot1(t,j){const k=t/2.62,cp=ll(mix(24.5,28,k),mix(114,119,k),mix(1.42,1.27,k)),tg=ll(38,mix(157,150,k),1).lerp(TK,.18*k);
 const f=tg.clone().sub(cp).normalize(),sun=sunFor(cp,f,mix(-.030,.030,ss(-.25,2.3,t)),.16);
 setE(cp,tg,mix(.10,.03,k),mix(38,35,k),sun,t,j,5);pass(mE,cur);return sun}
// ---- shot 2 : approach the ship, fly through the nose window, arrive at ARIA (one take)
const CUT1=2.62,CUT2=5.62,F0=63,AF=116;   // dawn | fly in through a bridge pane | ARIA. At CUT2 the pane fills the frame
const SP=buildStation(rnd,H),sCam=new T.PerspectiveCamera(40,asp,.3,3000);
let live=null,cyc=null;const mip=x=>{x.generateMipmaps=true;x.minFilter=T.LinearMipmapLinearFilter;x.anisotropy=8;return x};SP.U.bg.value=mip(await tex('/live/bg.jpg'));
const loadLive=async fr=>{const n=String(clamp(fr-AF,0,75)).padStart(4,'0');live?.dispose();SP.U.am.value?.dispose();SP.U.m.value=live=mip(await tex('/live/'+n+'.jpg'));SP.U.am.value=mip(await tex('/live/a'+n+'.png'))};
const path=new T.CatmullRomCurve3([V(128,36,238),V(74,18,132),V(36,7,70),V(14.5,1.9,38),V(3.4,.05,24.5),V(.5,SP.CY+.03,18.3),V(0,SP.CY,SP.FZ)],false,'centripetal');path.arcLengthDivisions=2000;
function shot3(t){const u=mP.uniforms;u.ta.value=u.tb.value=live;u.jit.value.set(0,0);u.plain.value=1;u.zoom.value=1+.055*Math.pow((t-CUT2)/(8-CUT2),1.0);pass(mP,cur)}
let curPlain=0;function shot2(t,j,i){
 const x=clamp((t-CUT1)/(CUT2-CUT1)),lam=4.6,xe=mix(x,x*x*(3-2*x),.62),s=1-(Math.exp(-lam*xe)-Math.exp(-lam))/(1-Math.exp(-lam));const p=path.getPointAt(clamp(s));sCam.position.copy(p);
 const D=p.z-SP.FZ,far=ss(16,190,D),nr=1-ss(3,34,D);sCam.up.set(0,1,0);sCam.lookAt(V(mix(-2.5,-16,far),mix(-1.2,-24,far),0).lerp(V(0,SP.CY,SP.AZ),nr));sCam.rotateZ(.07*ss(12,250,D));
 sCam.near=D<6?.05:.5;sCam.far=D<6?300:900;curPlain=1-ss(0,2.6,D);SP.U.full.value=1-ss(0,.10,D);SP.U.gain.value=mix(1,.72,ss(1,12,D));SP.glass.uniforms.k.value=ss(1.9,9,D)*.75+.25;
 sCam.fov=40;sCam.updateProjectionMatrix();sCam.updateMatrixWorld();
 // the Earth behind it: same camera orientation, placed in orbit
 const cp=ll(33,136+t*.25,1.055),up=cp.clone().normalize(),east=V(0,1,0).cross(up).normalize(),fw=V().crossVectors(up,east).normalize().multiplyScalar(.35).addScaledVector(east,.94).normalize(),rt2=V().crossVectors(fw,up).normalize();
 const w=v=>rt2.clone().multiplyScalar(v.x).addScaledVector(up,v.y).addScaledVector(fw,-v.z);const e=sCam.matrixWorld.elements,q=mE.uniforms;
 q.cp.value.copy(cp);q.cr.value.copy(w(V(e[0],e[1],e[2])));q.cu.value.copy(w(V(e[4],e[5],e[6])));q.cf.value.copy(w(V(-e[8],-e[9],-e[10])));q.tf.value=Math.tan(sCam.fov*Math.PI/360);q.sun.value.copy(w(SP.L));q.time.value=t;q.jit.value.copy(j);q.cityGain.value=2;q.dens.value=.42;pass(mE,cur);
 sCam.projectionMatrix.elements[8]+=j.x;sCam.projectionMatrix.elements[9]+=j.y;
 SP.blink(t);SP.setSun(hal(i+1,2)-.5,hal(i+1,3)-.5);SP.setFill(i+1);if(!cyc){cyc=w(V(-.30,-.25,-1).applyQuaternion(sCam.quaternion)).normalize();const bb=cp.dot(cyc),dd=bb*bb-cp.lengthSq()+1;cyc=cp.clone().addScaledVector(cyc,-bb-Math.sqrt(Math.max(dd,0))).normalize()}q.cyc.value.copy(cyc);
 rnd.setRenderTarget(cur);rnd.clearDepth();rnd.shadowMap.needsUpdate=true;rnd.render(SP.scene,sCam)}
const hal=(i,b)=>{let f=1,r=0;while(i){f/=b;r+=f*(i%b);i=Math.floor(i/b)}return r};
const pulse=(t,t0,d)=>t<t0?0:Math.exp(-(t-t0)/d);
// Milky Way: a great circle through two screen points of each shot's opening frame
const mwSet={};const milky=(shot)=>{if(!mwSet[shot]){const u=mE.uniforms,d=(x,y)=>u.cf.value.clone().addScaledVector(u.cr.value,x*asp*u.tf.value).addScaledVector(u.cu.value,y*u.tf.value).normalize();const[a,b]=shot?[d(-.95,.30),d(.35,1.)]:[d(-.9,1.),d(.9,.12)];mwSet[shot]=a.cross(b).normalize()}mE.uniforms.mwn.value.copy(mwSet[shot])};
window.renderFrame=async fr=>{const t=fr/FPS;if(!mwSet[1]){await loadLive(F0);const z=new T.Vector2();shot1(0,z);milky(0);shot2(CUT1,z,0);milky(1)}if(fr>=F0)await loadLive(fr);rnd.setRenderTarget(acc);rnd.setClearColor(0,0);rnd.clear();let sun=null;const j=new T.Vector2();
 const shot=fr<F0?0:t<CUT2?1:2;if(shot<2)milky(shot);
 for(let i=0;i<SUB;i++){const s=t+(i/SUB)*.5/FPS;j.set((hal(i+1,2)-.5)*2/W,(hal(i+1,3)-.5)*2/H);sun=[shot1,shot2,shot3][shot](s,j,i);pass(mAdd,acc)}
 let src=acc.texture,w=W,h=H;const dir=(m,a,b,x,y)=>{mB.uniforms.tex.value=a.texture;mB.uniforms.dir.value.set(x,y);pass(mB,b)};
 bl.forEach((p,i)=>{mDn.uniforms.tex.value=src;mDn.uniforms.px.value.set(1/w,1/h);mDn.uniforms.th.value=i?0:[.8,.9,.85][shot];pass(mDn,p[0]);w=p[0].width;h=p[0].height;src=p[0].texture});
 bl.forEach(p=>{dir(0,p[0],p[1],1/p[0].width,0);dir(0,p[1],p[0],0,1/p[0].height)});
 mDn.uniforms.tex.value=bl[0][0].texture;mDn.uniforms.th.value=2.2;mDn.uniforms.px.value.set(2/W,2/H);pass(mDn,st[0]);dir(0,st[0],st[1],4/W*2,0);dir(0,st[1],st[0],4/W*6,0);dir(0,st[0],st[1],4/W*14,0);dir(0,st[1],st[0],4/W*3,0);dir(0,st[0],st[1],0,4/H*1.6);dir(0,st[1],st[0],4/W*2,0);
 const u=mF.uniforms;u.time.value=t;let v=0;if(sun){const p=eCam.position.clone().add(sun).project(eCam);u.sunP.value.set(p.x*.5+.5,p.y*.5+.5);const m=eCam.position,b=m.dot(sun),D=b*b-m.lengthSq()+1;v=(D<0||b>0)?clamp((Math.sqrt(m.lengthSq()-b*b)-1)*60):0}u.sunVis.value=v;
 u.flash.value=inC((t-2.42)/.2)*(t<CUT1)*.7+pulse(t,CUT1,.05)*.25;
 u.fade.value=ss(0,.35,t);u.ca.value=.005+.02*pulse(t,CUT1,.12);u.bars.value=.0;u.bloom.value=[.9,.6,.55][shot];u.expo.value=[1.15,1.0,1.05][shot];
 u.foot.value=0;const pl=shot==2?1:shot==1?curPlain:0;u.plain.value=pl;if(shot){sun=null;u.sunP.value.set(.3,.45)}u.bloom.value*=1-pl;if(pl)u.ca.value*=1-pl;pass(mF,null);return rnd.domElement.toDataURL('image/jpeg',.97)};
window.ready=true;
