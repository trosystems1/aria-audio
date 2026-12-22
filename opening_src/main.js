import * as T from 'three';import * as SH from './shaders.js';import {buildShip} from './ship.js';
const Q=new URLSearchParams(location.search),W=+(Q.get('w')||1920),H=W*9/16,SUB=+(Q.get('sub')||6),FPS=24,asp=16/9;
const rnd=new T.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});rnd.setSize(W,H,false);rnd.outputColorSpace=T.LinearSRGBColorSpace;rnd.autoClear=false;document.body.append(rnd.domElement);
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k,outE=x=>1-Math.pow(1-clamp(x),4),outX=x=>x>=1?1:1-Math.pow(2,-10*clamp(x)),inC=x=>Math.pow(clamp(x),3);
const V=(...a)=>new T.Vector3(...a);
let seed=7;const R=()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296};
const tl=new T.TextureLoader(),tex=u=>tl.loadAsync(u).then(t=>{t.colorSpace=T.NoColorSpace;t.wrapS=T.RepeatWrapping;t.minFilter=T.LinearFilter;t.generateMipmaps=false;return t});
const E='/nm/three-globe/example/img/';
const [night,day,water]=await Promise.all([tex(E+'earth-night.jpg'),tex(E+'earth-blue-marble.jpg'),tex(E+'earth-water.png')]);
const JP='朝6時、ARIAの米国株速報';
await Promise.all([document.fonts.load('800 80px "Shippori Mincho"',JP),document.fonts.load('600 40px "Josefin Sans"','ABC 06:00')]);
// ---- fullscreen helpers
const qs=new T.Scene(),qc=new T.Camera(),qm=new T.Mesh(new T.PlaneGeometry(2,2));qm.frustumCulled=false;qs.add(qm);
const mk=(fs,u,o={})=>new T.ShaderMaterial({vertexShader:SH.VS,fragmentShader:fs,uniforms:Object.fromEntries(Object.entries(u).map(([k,v])=>[k,{value:v}])),depthTest:false,depthWrite:false,...o});
const pass=(m,t)=>{qm.material=m;rnd.setRenderTarget(t);rnd.render(qs,qc)};
const rt=(w,h,d=false)=>new T.WebGLRenderTarget(Math.max(1,w|0),Math.max(1,h|0),{type:T.HalfFloatType,depthBuffer:d});
const cur=rt(W,H,true),acc=rt(W,H),bl=[2,4,8,16,32].map(k=>[rt(W/k,H/k),rt(W/k,H/k)]),st=[rt(W/4,H/4),rt(W/4,H/4)];
const mE=mk(SH.EARTH,{cp:V(),cr:V(),cu:V(),cf:V(),sun:V(),tf:1,asp,time:0,cityGain:1,dens:1,jit:new T.Vector2(),night,day,water});
const mP=mk(SH.FOOT,{ta:null,tb:null,mixk:0,zoom:1,plain:0,jit:new T.Vector2()});
const mAdd=mk(SH.COPY,{tex:cur.texture,k:1/SUB},{blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,transparent:true});
const mDn=mk(SH.DOWN,{tex:null,px:new T.Vector2(),th:0}),mB=mk(SH.BLUR,{tex:null,dir:new T.Vector2()});
const ui=document.createElement('canvas');ui.width=W;ui.height=H;const g=ui.getContext('2d'),uiT=new T.CanvasTexture(ui);uiT.colorSpace=T.NoColorSpace;uiT.minFilter=T.LinearFilter;uiT.generateMipmaps=false;
const mF=mk(SH.FINAL,{tex:acc.texture,b0:bl[0][0].texture,b1:bl[1][0].texture,b2:bl[2][0].texture,b3:bl[3][0].texture,b4:bl[4][0].texture,st:st[0].texture,ui:uiT,time:0,flash:0,fade:1,ca:0,bars:0,sunVis:0,sunP:new T.Vector2(),asp,bloom:1,expo:1,foot:0,plain:0});
// ---- shot 1 : earth
const ll=(la,lo,r=1)=>{la*=Math.PI/180;lo*=Math.PI/180;return V(Math.cos(la)*Math.cos(lo),Math.sin(la),-Math.cos(la)*Math.sin(lo)).multiplyScalar(r)};
const TK=ll(35.68,139.7),eCam=new T.PerspectiveCamera(36,asp,.001,20);
const sunFor=(cp,f,delta,az)=>{const u=cp.clone().normalize(),fh=f.clone().addScaledVector(u,-f.dot(u)).normalize(),r=V().crossVectors(fh,u),e=-Math.acos(1/cp.length())+delta;return fh.clone().multiplyScalar(Math.cos(az)).addScaledVector(r,Math.sin(az)).multiplyScalar(Math.cos(e)).addScaledVector(u,Math.sin(e)).normalize()};
function setE(cp,tg,roll,fov,sun,time,jit,city){eCam.position.copy(cp);eCam.up.copy(cp).normalize();eCam.fov=fov;eCam.lookAt(tg);eCam.rotateZ(roll);eCam.updateProjectionMatrix();eCam.updateMatrixWorld();
 const u=mE.uniforms,m=eCam.matrixWorld.elements;u.cp.value.copy(cp);u.cr.value.set(m[0],m[1],m[2]);u.cu.value.set(m[4],m[5],m[6]);u.cf.value.set(-m[8],-m[9],-m[10]);u.tf.value=Math.tan(fov*Math.PI/360);u.sun.value.copy(sun);u.time.value=time;u.jit.value.copy(jit);u.cityGain.value=city;u.dens.value=1;
 eCam.projectionMatrix.elements[8]+=jit.x;eCam.projectionMatrix.elements[9]+=jit.y;}
function shot1(t,j){const k=t/1.62,cp=ll(mix(24.5,28,k),mix(114,119,k),mix(1.38,1.29,k)),tg=ll(38,mix(157,150,k),1).lerp(TK,.18*k);
 const f=tg.clone().sub(cp).normalize(),sun=sunFor(cp,f,mix(-.030,.030,ss(-.1,1.35,t)),.16);
 setE(cp,tg,mix(.10,.03,k),mix(38,35,k),sun,t,j,5);pass(mE,cur);return sun}
// ---- shot 2 : approach the ship, fly through the nose window, arrive at ARIA (one take)
const CUT1=1.62,CUT2=5.62,F0=39,ARR=3.95,AF=59;   // ARR: camera reaches ARIA, AF: first frame that shows her
const SP=buildShip(rnd,H),sCam=new T.PerspectiveCamera(40,asp,.05,600);
const zEnd=SP.screenZ+SP.PH/2/Math.tan(20*Math.PI/180);
let live=null;const loadLive=async fr=>{const n=clamp(fr-AF,0,75);live?.dispose();live=await tex('/live/'+String(n).padStart(4,'0')+'.jpg');SP.pic.map=live;SP.wall.uniforms.m.value=live;SP.pic.needsUpdate=true};
const path=new T.CatmullRomCurve3([V(-50,13,38),V(-35,8.6,37),V(-18.5,4.2,29.5),V(-5.6,1.1,17),V(-.6,.1,8),V(0,0,zEnd)],false,'centripetal');
const plainOf=()=>curPlain;let curPlain=0;
function shot2(t,j,i){const u=mP.uniforms;curPlain=ss(ARR-.42,ARR-.02,t);
 if(t>=ARR){u.ta.value=u.tb.value=live;u.jit.value.set(0,0);u.plain.value=1;u.zoom.value=1;pass(mP,cur);return}
 const x=clamp((t-CUT1)/(ARR-CUT1)),s=.30*Math.sin(x*Math.PI/2)+.70*ss(.28,1,x);const p=path.getPointAt(clamp(s));sCam.position.copy(p);
 sCam.up.set(0,1,0);const la=V(mix(1.5,0,ss(0,.75,s)),mix(-1.5,0,ss(.2,.9,s)),mix(-25,SP.screenZ,ss(0,.62,s)));if(s>.9)la.lerp(V(p.x,p.y,SP.screenZ),ss(.9,1,s));sCam.lookAt(la);sCam.rotateZ(.055*(1-ss(.2,.95,s)));
 sCam.fov=40;sCam.updateProjectionMatrix();sCam.updateMatrixWorld();
 // the Earth behind it: same camera orientation, placed in orbit
 const cp=ll(33,136+t*.25,1.045),up=cp.clone().normalize(),east=V(0,1,0).cross(up).normalize(),fw=V().crossVectors(up,east).normalize().multiplyScalar(.35).addScaledVector(east,.94).normalize(),rt2=V().crossVectors(fw,up).normalize();
 const w=v=>rt2.clone().multiplyScalar(v.x).addScaledVector(up,v.y).addScaledVector(fw,-v.z);const e=sCam.matrixWorld.elements,q=mE.uniforms;
 q.cp.value.copy(cp);q.cr.value.copy(w(V(e[0],e[1],e[2])));q.cu.value.copy(w(V(e[4],e[5],e[6])));q.cf.value.copy(w(V(-e[8],-e[9],-e[10])));q.tf.value=Math.tan(sCam.fov*Math.PI/360);q.sun.value.copy(w(SP.L));q.time.value=t;q.jit.value.copy(j);q.cityGain.value=2;q.dens.value=.42;pass(mE,cur);
 sCam.projectionMatrix.elements[8]+=j.x;sCam.projectionMatrix.elements[9]+=j.y;
 SP.ring.rotation.z=t*.16;SP.blink(t);SP.setSun(hal(i+1,2)-.5,hal(i+1,3)-.5);SP.setFill(i+1);SP.glass.material.uniforms.k.value=ss(1.,16,p.z);{const f=ss(1.5,20,p.z);SP.picU.far.value=ss(.3,5,p.z);SP.pic.color.setScalar(mix(1,.42,f))};
 rnd.setRenderTarget(cur);rnd.clearDepth();rnd.shadowMap.needsUpdate=true;rnd.render(SP.scene,sCam)}
function shot4(t,j){const a=t-5.62,cp=ll(20,150+a*.6,1.28);const f0=ll(24,205,1),f=f0.clone().sub(cp).normalize();const sun=sunFor(cp,f,mix(-.012,.024,outE((t-6.0)/1.6)),0);
 const u=cp.clone().normalize(),tg=cp.clone().add(sunFor(cp,f,.075-.01*a,0));setE(cp,tg,0,34,sun,t,j,4);pass(mE,cur);
 return sun}
// ---- UI overlay
function drawUI(t){g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,H);const k=W/1920;g.scale(k,k);
 if(t>.8&&t<CUT1){const p=TK.clone().multiplyScalar(1.003).project(eCam),x=(p.x*.5+.5)*1920,y=(.5-p.y*.5)*1080,a=outE((t-.82)/.3);if(a>0){g.globalAlpha=a;g.strokeStyle='#ffd9a0';g.lineWidth=2;g.beginPath();g.arc(x,y,9,0,7);g.moveTo(x+7,y-7);g.lineTo(x+7+63*a,y-7-63*a);g.lineTo(x+70+300*a,y-70);g.stroke();
   g.save();g.beginPath();g.rect(x+74,y-240,330*a,320);g.clip();g.fillStyle='#fff3df';g.font='600 74px "Josefin Sans"';g.letterSpacing='4px';g.fillText('06:00',x+80,y-88);g.font='600 25px "Josefin Sans"';g.letterSpacing='9px';g.fillStyle='#f0bd74';g.fillText('TOKYO, JAPAN',x+82,y-32);g.restore();g.globalAlpha=1}}
 if(t>=5.62){const a=t-5.86,sw=outE(a/.75);if(a>0){g.font='800 112px "Shippori Mincho"';g.letterSpacing=mix(22,8,outE(a/1.3))+'px';g.textAlign='center';const y=410,gr=g.createLinearGradient(0,y-98,0,y+18);gr.addColorStop(0,'#fffaf0');gr.addColorStop(.55,'#ffe9c4');gr.addColorStop(1,'#eeb566');
   g.save();g.beginPath();g.rect(960-900*sw,y-140,1800*sw,190);g.clip();g.fillStyle=gr;g.globalAlpha=ss(0,.35,a);g.fillText(JP,964,y);
   const lx=mix(-200,2200,ss(6.75,7.7,t));g.globalCompositeOperation='source-atop';const s=g.createLinearGradient(lx-130,0,lx+130,60);s.addColorStop(0,'rgba(255,255,255,0)');s.addColorStop(.5,'rgba(255,255,255,1)');s.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=s;g.fillRect(0,y-140,1920,190);g.restore();
   const l=outE((a-.15)/.8);g.globalAlpha=l;const lg=g.createLinearGradient(960-560*l,0,960+560*l,0);lg.addColorStop(0,'rgba(240,180,95,0)');lg.addColorStop(.5,'rgba(255,214,150,1)');lg.addColorStop(1,'rgba(240,180,95,0)');g.fillStyle=lg;g.fillRect(960-560*l,474,1120*l,2.5);g.globalAlpha=1;g.textAlign='left'}}
 uiT.needsUpdate=true}
const hal=(i,b)=>{let f=1,r=0;while(i){f/=b;r+=f*(i%b);i=Math.floor(i/b)}return r};
const pulse=(t,t0,d)=>t<t0?0:Math.exp(-(t-t0)/d);
window.renderFrame=async fr=>{const t=fr/FPS;if(fr>=F0&&fr<135)await loadLive(fr);rnd.setRenderTarget(acc);rnd.setClearColor(0,0);rnd.clear();let sun=null;const j=new T.Vector2();
 const shot=fr<F0?0:fr<135?1:2;
 for(let i=0;i<SUB;i++){const s=t+(i/SUB)*.5/FPS;j.set((hal(i+1,2)-.5)*2/W,(hal(i+1,3)-.5)*2/H);sun=[shot1,shot2,shot4][shot](s,j,i);pass(mAdd,acc)}
 drawUI(t);let src=acc.texture,w=W,h=H;const dir=(m,a,b,x,y)=>{mB.uniforms.tex.value=a.texture;mB.uniforms.dir.value.set(x,y);pass(mB,b)};
 bl.forEach((p,i)=>{mDn.uniforms.tex.value=src;mDn.uniforms.px.value.set(1/w,1/h);mDn.uniforms.th.value=i?0:[.8,.9,.85][shot];pass(mDn,p[0]);w=p[0].width;h=p[0].height;src=p[0].texture});
 bl.forEach(p=>{dir(0,p[0],p[1],1/p[0].width,0);dir(0,p[1],p[0],0,1/p[0].height)});
 mDn.uniforms.tex.value=bl[0][0].texture;mDn.uniforms.th.value=2.2;mDn.uniforms.px.value.set(2/W,2/H);pass(mDn,st[0]);dir(0,st[0],st[1],4/W*2,0);dir(0,st[1],st[0],4/W*6,0);dir(0,st[0],st[1],4/W*14,0);dir(0,st[1],st[0],4/W*3,0);dir(0,st[0],st[1],0,4/H*1.6);dir(0,st[1],st[0],4/W*2,0);
 const u=mF.uniforms;u.time.value=t;let v=0;if(shot==1)u.sunP.value.set(.5,.5);if(sun){const p=eCam.position.clone().add(sun).project(eCam);u.sunP.value.set(p.x*.5+.5,p.y*.5+.5);const m=eCam.position,b=m.dot(sun),D=b*b-m.lengthSq()+1;v=(D<0||b>0)?clamp((Math.sqrt(m.lengthSq()-b*b)-1)*60):0}u.sunVis.value=v;
 u.flash.value=inC((t-1.40)/.22)*(t<CUT1)*1.1+pulse(t,CUT1,.09)*.6+inC((t-5.40)/.22)*(t<CUT2)*1.4+pulse(t,CUT2,.10)*1.4+pulse(t,6.62,.10)*.2;
 u.fade.value=ss(0,.35,t);u.ca.value=.005+.02*(pulse(t,CUT1,.12)+pulse(t,CUT2,.15));u.bars.value=.0;u.bloom.value=[.9,.6,.55][shot];u.expo.value=[1.15,1.0,1.05][shot];
 u.foot.value=0;const pl=shot==1?plainOf():0;u.plain.value=pl;u.bloom.value*=1-pl;if(pl)u.ca.value*=1-pl;pass(mF,null);return rnd.domElement.toDataURL('image/jpeg',.97)};
window.ready=true;
