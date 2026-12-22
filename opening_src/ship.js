// Procedural spacecraft: every surface, texture and light is generated here. Units: metres. The nose looks towards +Z.
import * as T from 'three';
export function buildShip(rnd,H){
let sd=11;const R=()=>{sd=(sd*1664525+1013904223)%4294967296;return sd/4294967296},rr=(a,b)=>a+(b-a)*R(),pick=a=>a[Math.floor(R()*a.length)];
const S=new T.Scene(),ship=new T.Group();S.add(ship);
const cv=(w,h=w)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]};
const tx=(c,srgb)=>{const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;return t};
// --- hull plating: recursive panels -> colour / roughness / height
const plating=(base,vary,minP)=>{const N=2048,[c,g]=cv(N),[r,q]=cv(N),[b,h]=cv(N);g.fillStyle=`rgb(${base})`;g.fillRect(0,0,N,N);q.fillStyle='#999';q.fillRect(0,0,N,N);h.fillStyle='#999';h.fillRect(0,0,N,N);
 const cut=(x,y,w,H2,d)=>{if((w>minP&&H2>minP&&R()<.96-d*.085)||w>620||H2>620){if(w*rr(.7,1.4)>H2){const k=Math.round(w*pick([.25,.33,.5,.5,.67,.75])/16)*16;cut(x,y,k,H2,d+1);cut(x+k,y,w-k,H2,d+1)}else{const k=Math.round(H2*pick([.25,.33,.5,.5,.67,.75])/16)*16;cut(x,y,w,k,d+1);cut(x,y+k,w,H2-k,d+1)}return}
  if(w<6||H2<6)return;const t=rr(-vary,vary)+(R()<.07?-vary*2.6:0);g.fillStyle=`rgb(${base.map(v=>Math.max(0,v+t)|0)})`;g.fillRect(x,y,w,H2);const ro=rr(95,175)|0;q.fillStyle=`rgb(${ro},${ro},${ro})`;q.fillRect(x,y,w,H2);
  const e=rr(135,170)|0;h.fillStyle=`rgb(${e},${e},${e})`;h.fillRect(x,y,w,H2);h.strokeStyle='#1a1a1a';h.lineWidth=5;h.strokeRect(x,y,w,H2);g.strokeStyle='rgba(18,20,26,.8)';g.lineWidth=3;g.strokeRect(x,y,w,H2);
  if(R()<.42&&w>70&&H2>70){const n=8+R()*9|0;h.fillStyle='#444';g.fillStyle='rgba(20,22,28,.55)';for(let i=0;i<n;i++)for(const s of[0,1]){const u=x+12+(w-24)*i/(n-1),v=s?y+H2-12:y+12;h.beginPath();h.arc(u,v,3,0,7);h.fill();g.beginPath();g.arc(u,v,2.2,0,7);g.fill()}}
  if(R()<.13&&w>90&&H2>60){const iw=w*.6,ih=H2*.5,n=6;for(let i=0;i<n;i++){h.fillStyle=i%2?'#eee':'#222';h.fillRect(x+w*.2,y+H2*.25+ih*i/n,iw,ih/n);g.fillStyle=i%2?'rgba(120,126,136,.5)':'rgba(14,16,20,.85)';g.fillRect(x+w*.2,y+H2*.25+ih*i/n,iw,ih/n)}}
  if(R()<.06){g.fillStyle='rgba(196,120,38,.85)';g.fillRect(x+10,y+10,Math.min(w-20,90),10)}
  if(R()<.35){const gr=g.createLinearGradient(x,y,x,y+H2);gr.addColorStop(0,'rgba(30,26,22,.30)');gr.addColorStop(1,'rgba(30,26,22,0)');g.fillStyle=gr;g.fillRect(x,y,w,H2)}};
 cut(0,0,N,N,0);for(let i=0;i<1500;i++){const a=R()*.10;g.fillStyle=`rgba(20,20,24,${a})`;g.fillRect(R()*N,R()*N,rr(1,3),rr(6,70))}
 return{map:tx(c,true),roughnessMap:tx(r),bumpMap:tx(b)}};
const mat=(p,col,met,ro,bs=3.4)=>new T.MeshStandardMaterial({...p,color:col,metalness:met,roughness:ro,bumpScale:bs});
const pw=plating([176,181,188],24,64),pd=plating([92,97,106],14,84);
const white=mat(pw,0xffffff,.12,1.0),dark=mat(pd,0xffffff,.55,.95),gun=mat(pd,0xaab0ba,.5,.75),gold=new T.MeshStandardMaterial({color:0xc58a3a,metalness:1,roughness:.38}),black=new T.MeshStandardMaterial({color:0x0a0b0d,metalness:.4,roughness:.6});
const glow=(r,g,b)=>new T.MeshBasicMaterial({color:new T.Color(r,g,b)});
// world-scale box UVs, so plating has the same size on every part
const uvw=(ge,k=1/12)=>{ge=ge.index?ge.toNonIndexed():ge;ge.computeVertexNormals();const p=ge.attributes.position,n=ge.attributes.normal,u=new Float32Array(p.count*2),o=[R(),R()];for(let i=0;i<p.count;i+=3){const f=new T.Vector3(n.getX(i)+n.getX(i+1)+n.getX(i+2),n.getY(i)+n.getY(i+1)+n.getY(i+2),n.getZ(i)+n.getZ(i+1)+n.getZ(i+2)),ax=Math.abs(f.x),ay=Math.abs(f.y),az=Math.abs(f.z);
 for(let j=i;j<i+3;j++){const x=p.getX(j),y=p.getY(j),z=p.getZ(j),[a,b]=ax>=ay&&ax>=az?[z,y]:ay>=az?[x,z]:[x,y];u[j*2]=a*k+o[0];u[j*2+1]=b*k+o[1]}}ge.setAttribute('uv',new T.BufferAttribute(u,2));return ge};
const add=(ge,m,x=0,y=0,z=0,par=ship,uv=true)=>{const o=new T.Mesh(uv?uvw(ge):ge,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;par.add(o);return o};
const oct=(w,h,c)=>[[w,h-c],[w-c,h],[-w+c,h],[-w,h-c],[-w,-h+c],[-w+c,-h],[w-c,-h],[w,-h+c]];
const loft=st=>{const v=[],q=(a,b,c,d)=>v.push(...a,...b,...c,...a,...c,...d);const rs=st.map(([z,w,h,c,y=0])=>oct(w,h,c).map(([a,b])=>[a,b+y,z]));for(let i=0;i<rs.length-1;i++)for(let j=0;j<8;j++){const k=(j+1)%8;q(rs[i][j],rs[i+1][j],rs[i+1][k],rs[i][k])}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));return g};
const box=(w,h,d)=>new T.BoxGeometry(w,h,d);
// --- greebles, instanced
const gb={w:[],d:[]};const greeb=(k,x,y,z,a,b,c)=>gb[k].push([x,y,z,a,b,c]);
// --- hull (nose z=0, engines z=-62)
const NW=5.6,NH=3.4;
add(loft([[0,NW,NH,1.15],[-1.2,6.3,4.0,1.4],[-8.5,6.9,4.4,1.7],[-9.4,6.4,4.0,1.6]]),white);
add(loft([[-9.4,5.4,3.4,1.4],[-12.4,5.4,3.4,1.4]]),dark);
add(loft([[-12.4,5.6,3.7,1.5],[-13,6.2,4.2,1.7],[-24,6.2,4.2,1.7],[-25.4,4.4,3.2,1.3]]),white);
add(loft([[-25.4,3.1,2.5,1.0],[-47,3.1,2.5,1.0]]),dark);
add(loft([[-47,4.2,3.2,1.3],[-48.5,6.2,4.6,1.9],[-59,6.2,4.6,1.9],[-61,5.2,3.8,1.6]]),white);
add(loft([[-61,4.6,3.3,1.4],[-62.5,4.6,3.3,1.4]]),gun);
// collars
for(const[z,w,h]of[[-9.9,5.9,3.8],[-12,5.9,3.8],[-26.2,3.7,3.0],[-46.4,3.7,3.0]])add(loft([[z+.35,w,h,1.4],[z-.35,w,h,1.4]]),gun);
// nose window: octagonal frame, sill lights, mullions
const WW=4.75,WH=2.68,shape=new T.Shape(oct(NW,NH,1.15).map(p=>new T.Vector2(...p)));shape.holes.push(new T.Path(oct(WW,WH,.85).reverse().map(p=>new T.Vector2(...p))));
add(new T.ExtrudeGeometry(shape,{depth:.35,bevelEnabled:true,bevelThickness:.16,bevelSize:.12,bevelOffset:-.12,bevelSegments:2}),dark,0,0,-.1);
const lip=new T.Shape(oct(WW+.16,WH+.16,.9).map(p=>new T.Vector2(...p)));lip.holes.push(new T.Path(oct(WW-.02,WH-.02,.84).reverse().map(p=>new T.Vector2(...p))));add(new T.ExtrudeGeometry(lip,{depth:.12,bevelEnabled:false}),gold,0,0,.40);
for(const a of oct(NW-.42,NH-.36,.9)){const o=add(new T.CylinderGeometry(.1,.1,.1,10),gun,a[0],a[1],.46);o.rotation.x=Math.PI/2}
// interior: tunnel to the picture plane
const RD=7.2,PW=2*WW*.985,PH=PW*9/16;const wall=new T.ShaderMaterial({side:T.BackSide,uniforms:{m:{value:null},far:{value:1}},vertexShader:`varying vec3 p;varying vec3 n;void main(){p=position;n=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 // polished walls: the room at the far end carries on as a fading, blurred reflection
 fragmentShader:`varying vec3 p;varying vec3 n;uniform sampler2D m;uniform float far;void main(){vec2 S=vec2(${PW.toFixed(3)},${PH.toFixed(3)});float d=p.z+${(RD/2).toFixed(2)};vec2 u=p.xy/S+.5;bool sd=abs(n.x)>.5;vec3 c=vec3(0);float w=0.;float bl=.004+.022*d;
 for(int i=-3;i<=3;i++)for(int j=-1;j<=1;j++){vec2 q=u;float dd=(d+float(j)*.12*d)*.62;if(sd)q.x=n.x>0.?1.-dd/S.x:dd/S.x;else q.y=n.y>0.?1.-dd/S.y:dd/S.y;q+=sd?vec2(0.,float(i)*bl):vec2(float(i)*bl,0.);float k=exp(-float(i*i)*.18);c+=pow(texture2D(m,clamp(q,.002,.998)).rgb,vec3(2.2))*k;w+=k;}
 c/=w;float g=(sd?.62:(n.y<0.?.40:.55))*exp(-d*.42);c*=g;float seam=smoothstep(.05,.02,abs(mod(d,1.8)-1.5));c*=1.-.6*seam;c+=vec3(1.,.62,.28)*smoothstep(.05,.015,abs(d-5.2))*.5*(n.y<-.5?0.:1.);gl_FragColor=vec4(c,1.);}`});
add(box(PW+.02,PH+.02,RD),wall,0,0,-RD/2,ship,false).castShadow=false;
const pic=new T.MeshBasicMaterial({color:0xffffff});const picU={far:{value:1}};pic.onBeforeCompile=s=>{s.uniforms.far=picU.far;s.fragmentShader='uniform float far;\n'+s.fragmentShader;s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','vec4 tq=texture2D(map,vMapUv);vec2 fe=smoothstep(vec2(0.),vec2(.16,.10),min(vMapUv,1.-vMapUv));diffuseColor.rgb*=pow(tq.rgb,vec3(2.2));diffuseColor.rgb*=mix(1.,.72+.28*fe.x*fe.y,far);')};
const screen=add(new T.PlaneGeometry(PW,PH),pic,0,0,-RD+.03,ship,false);screen.castShadow=false;
const glass=new T.Mesh(new T.ShapeGeometry(new T.Shape(oct(WW,WH,.85).map(p=>new T.Vector2(...p)))),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{k:{value:1}},vertexShader:`varying vec3 w;varying vec2 p;void main(){p=position.xy;vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}`,
 fragmentShader:`varying vec3 w;varying vec2 p;uniform float k;void main(){vec3 v=normalize(w-cameraPosition);vec3 r=vec3(v.xy,-v.z);r=normalize(r+vec3(p*.02,0.));float f=.05+.95*pow(1.-abs(v.z),4.);float lim=exp(-abs(r.y+.26)*26.);vec3 c=vec3(.25,.5,1.)*lim*1.6+vec3(.03,.05,.09)*smoothstep(.0,-.8,r.y);float sm=smoothstep(.35,.0,abs(p.x*.8+p.y-1.6))*.035+smoothstep(.12,.0,abs(p.x*.8+p.y-.7))*.025;gl_FragColor=vec4((c*f*2.2+vec3(.6,.75,1.)*sm)*k,1.);}`}));glass.position.z=.30;ship.add(glass);
for(const x of[-WW/3.05,WW/3.05])add(box(.13,WH*2,.16),black,x,0,.24);
// nose dressing
for(const s of[-1,1]){for(let i=0;i<7;i++)add(box(.5,.09,.07),glow(4,2.5,1.2),s*(5.98),-1.5+i*.5,-.32).rotation.y=s*.5;
 add(box(1.2,1.5,5),dark,s*7.15,-.2,-5.2);add(box(.5,.8,3.4),gun,s*7.9,-.2,-5.2);for(let i=0;i<4;i++){const n=add(new T.CylinderGeometry(.16,.27,.45,14,1,true),gun,s*8.2,-.2,-3.9-i*.75);n.rotation.z=s*Math.PI/2}
 add(box(3.2,.22,.5),glow(2.6,2.9,3.4),s*2.6,4.05,-1.75);}
for(let i=0;i<330;i++){const s=pick([-1,1]),z=rr(-24,-1.8);if(z<-9&&z>-13)continue;if(R()<.55)greeb(R()<.6?'w':'d',rr(-4.3,4.3),s*(z>-9?4.05+(-z)*.045:4.2),z,rr(.12,1.2),rr(.05,.30),rr(.12,1.5));else greeb(R()<.6?'w':'d',s*(z>-9?6.35+(-z)*.07:6.2),rr(-2.3,2.3),z,rr(.05,.28),rr(.12,.9),rr(.12,1.6))}
for(let i=0;i<120;i++){const s=pick([-1,1]),z=rr(-58,-49);R()<.5?greeb('w',rr(-4,4),s*4.6,z,rr(.3,1.8),rr(.1,.6),rr(.3,2)):greeb('d',s*6.2,rr(-2.5,2.5),z,rr(.1,.5),rr(.3,1.4),rr(.3,2.2))}
for(let i=0;i<230;i++){const s=pick([-1,1]),z=rr(-46,-26.5);R()<.5?greeb('d',rr(-2,2),s*2.5,z,rr(.2,1),rr(.1,.55),rr(.3,2)):greeb('d',s*3.1,rr(-1.5,1.5),z,rr(.1,.6),rr(.2,.9),rr(.3,2.4))}
// pipes on the spine, spherical tanks
for(let i=0;i<6;i++){const a=i/6*Math.PI*2+.3;const o=add(new T.CylinderGeometry(.13,.13,20.5,10),pick([gun,gold,white]),Math.cos(a)*3.35,Math.sin(a)*2.75,-36.2);o.rotation.x=Math.PI/2}
for(const s of[-1,1])for(let i=0;i<3;i++){add(new T.SphereGeometry(1.75,40,28),i%2?gold:white,s*4.6,-1.4,-41.5+i*-0-i*3.9+5.2).material;const t=add(new T.TorusGeometry(1.8,.1,8,48),gun,s*4.6,-1.4,-36.3-i*3.9);t.rotation.x=Math.PI/2}
// --- habitat ring (spins)
const ring=new T.Group();ring.position.z=-30.5;ship.add(ring);const RR=17.5,prof=oct(1.9,2.7,.8);
{const pts=[...prof,prof[0]].map(([a,b])=>new T.Vector2(RR+a,b));const SEG=96;const lg=new T.LatheGeometry(pts,SEG);lg.rotateX(Math.PI/2);const ge=lg.toNonIndexed();ge.computeVertexNormals();const p=ge.attributes.position,u=new Float32Array(p.count*2),n=ge.attributes.normal;
 for(let i=0;i<p.count;i+=3){let a0=Math.atan2(p.getY(i),p.getX(i));for(let j=i;j<i+3;j++){let a=Math.atan2(p.getY(j),p.getX(j));if(a-a0>3)a-=Math.PI*2;if(a0-a>3)a+=Math.PI*2;const r=Math.hypot(p.getX(j),p.getY(j));u[j*2]=a*18/Math.PI/2*.42;u[j*2+1]=(Math.abs(n.getZ(j))>.6?r:p.getZ(j))/15}}
 ge.setAttribute('uv',new T.BufferAttribute(u,2));add(ge,white,0,0,0,ring,false);
 const wn=[];for(let i=0;i<240;i++){const a=i/240*Math.PI*2;if(i%20<3)continue;if(R()<.30)continue;wn.push([a,R()<.8?1:.35])}
 const wg=new T.InstancedMesh(box(.30,.20,.1),new T.MeshBasicMaterial({color:0xffffff}),wn.length*2),M=new T.Matrix4(),QQ=new T.Quaternion(),E=new T.Euler();wn.forEach(([a,k],i)=>{for(const f of[0,1]){QQ.setFromEuler(E.set(0,0,a+Math.PI/2));M.compose(new T.Vector3(Math.cos(a)*(RR+(f?.45:-.5)),Math.sin(a)*(RR+(f?.45:-.5)),2.68),QQ,new T.Vector3(1,1,1));wg.setMatrixAt(i*2+f,M);wg.setColorAt(i*2+f,new T.Color(3.4*k,2.1*k,1.0*k))}});ring.add(wg);
 for(let i=0;i<12;i++){const a=(i*15+.5)/180*Math.PI*2,o=add(box(4.7,1.5,6.1),i%3?dark:gun,Math.cos(a)*RR,Math.sin(a)*RR,0,ring);o.rotation.z=a}
 for(let i=0;i<4;i++){const a=i*Math.PI/2+.4,o=add(box(13.5,1.5,1.7),white,Math.cos(a)*9.6,Math.sin(a)*9.6,0,ring);o.rotation.z=a;for(const s of[-1,1]){const t=add(new T.CylinderGeometry(.14,.14,13.4,8),gun,Math.cos(a)*9.6-Math.sin(a)*s*1.15,Math.sin(a)*9.6+Math.cos(a)*s*1.15,0,ring);t.rotation.z=a+Math.PI/2}}
 const hub=add(new T.CylinderGeometry(4.6,4.6,3.6,48),dark,0,0,0,ring);hub.rotation.x=Math.PI/2;for(const s of[-1,1]){const t=add(new T.TorusGeometry(4.6,.28,10,64),gold,0,0,s*1.9,ring,false)}
 for(let i=0;i<170;i++){const a=R()*Math.PI*2,o=[Math.cos(a),Math.sin(a)],f=R()<.6;const m=new T.Mesh(uvw(box(rr(.3,1.4),rr(.3,1.6),rr(.1,.5))),R()<.6?white:dark);const r=f?RR+rr(-1,1):RR+1.95;m.position.set(o[0]*r,o[1]*r,f?2.72:rr(-1.7,1.7));if(!f)m.rotation.y=0;m.rotation.z=a;m.castShadow=m.receiveShadow=true;if(f&&Math.abs(Math.abs(r-RR)-.5)<.45)continue;ring.add(m)}}
// --- solar wings on trusses
const [sc,sg]=cv(1024,512);sg.fillStyle='#0a1230';sg.fillRect(0,0,1024,512);for(let i=0;i<32;i++)for(let j=0;j<16;j++){const v=rr(-6,8)|0;sg.fillStyle=`rgb(${22+v},${32+v},${66+v*2})`;sg.fillRect(i*32+1.5,j*32+1.5,29,29);sg.fillStyle='rgba(150,165,190,.30)';sg.fillRect(i*32+11,j*32,1,32);sg.fillRect(i*32+21,j*32,1,32)}sg.fillStyle='#b98a4a';for(let i=0;i<=4;i++)sg.fillRect(i*256-3,0,6,512);
const cell=new T.MeshStandardMaterial({map:tx(sc,true),color:0xffffff,metalness:.25,roughness:.32,emissive:0x0a1838,emissiveIntensity:.25,side:T.DoubleSide});const back=new T.MeshStandardMaterial({color:0x9a7440,metalness:.5,roughness:.6});
for(const s of[-1,1]){const w=new T.Group();w.position.set(s*6,0,-53.5);w.rotation.z=s*.10;ship.add(w);
 for(const[a,b]of[[.6,.6],[.6,-.6],[-.6,.6],[-.6,-.6]]){const o=add(new T.CylinderGeometry(.1,.1,44,8),gun,s*22,a,b,w);o.rotation.z=Math.PI/2}
 for(let i=0;i<36;i++)for(const f of[0,1]){const o=add(new T.CylinderGeometry(.05,.05,1.72,6),gun,s*(1+i*1.2),f?0:(i%2?.6:-.6),f?(i%2?.6:-.6):0,w,false);f?o.rotation.z=(i%2?1:-1)*.78:o.rotation.x=.78*(i%2?1:-1)}
 for(let i=0;i<4;i++)for(const v of[-1,1]){const P=new T.Group();P.position.set(s*(9+i*9.6),v*7.4,0);P.rotation.y=-.30;w.add(P);const m=add(new T.PlaneGeometry(8.8,12.6),cell,0,0,.05,P,false);const b=add(new T.PlaneGeometry(8.8,12.6),back,0,0,-.02,P,false);b.rotation.y=Math.PI;for(const x of[-4.4,0,4.4])add(box(.14,12.8,.16),gun,x,0,0,P);for(const y of[-6.3,6.3])add(box(8.9,.14,.16),gun,0,y,0,P)}
 const n=add(new T.SphereGeometry(.24,12,10),glow(1,1,1),s*44.4,0,0,w,false);n.name='nav'+s;}
// --- radiators
for(const s of[-1,1])for(let i=0;i<2;i++){const o=add(box(.18,9,7.5),white,s*(1.4),s*0+(i?-1:1)*7.6,-53,ship);o.rotation.z=(i?-1:1)*-s*.42;o.position.x=s*3.6;for(let j=0;j<8;j++){const f=add(box(.28,8.8,.1),gun,0,0,-3.4+j*.97,o)}}
// --- engines
for(const x of[-2.6,2.6])for(const y of[-1.5,1.5]){const e=add(new T.CylinderGeometry(.9,1.75,3.4,40,1,true),gun,x,y,-64.1);e.rotation.x=Math.PI/2;e.material=gun.clone();e.material.side=T.DoubleSide;const f=add(new T.CircleGeometry(1.5,32),glow(3,8,18),x,y,-65,ship,false);f.rotation.y=Math.PI}
// --- antennas, dish
const mast=(x,y,z,h)=>{add(new T.CylinderGeometry(.03,.09,h,8),gun,x,y+h/2,z);add(new T.SphereGeometry(.09,8,6),glow(12,1.2,.8),x,y+h,z,ship,false).name='nav0'};mast(-3.5,4.1,-6.5,5.2);mast(-2.6,4.1,-7.1,3.4);mast(4.0,4.1,-16,6);mast(3.2,4.1,-17.5,3.5);
const dish=new T.Group();dish.position.set(1.8,4.2,-19);dish.rotation.set(-.55,.6,0);ship.add(dish);{const pts=[];for(let i=0;i<=14;i++){const r=i/14*2.5;pts.push(new T.Vector2(r,r*r*.13))}const g2=new T.LatheGeometry(pts,56);const m=new T.MeshStandardMaterial({color:0xd6d8da,roughness:.55,metalness:.2,side:T.DoubleSide});add(g2,m,0,2.2,0,dish,false);add(new T.CylinderGeometry(.18,.3,2.2,12),gun,0,1.1,0,dish);add(new T.CylinderGeometry(.05,.05,1.7,8),gun,0,3.1,0,dish);add(new T.SphereGeometry(.17,12,8),gold,0,3.95,0,dish)}
for(const k of['w','d']){const a=gb[k],m=new T.InstancedMesh(uvw(box(1,1,1),1/7),k=='w'?white:dark,a.length),M=new T.Matrix4();a.forEach((q,i)=>{M.makeScale(q[3],q[4],q[5]);M.setPosition(q[0],q[1],q[2]);m.setMatrixAt(i,M)});m.castShadow=m.receiveShadow=true;ship.add(m)}
// --- light: hard sun + earthshine sampled as an area light over the motion-blur subframes (soft ambient occlusion)
const L=new T.Vector3(-.80,.30,.40).normalize();
const mkL=(c,i,sz)=>{const l=new T.DirectionalLight(c,i);l.castShadow=true;l.shadow.mapSize.set(sz,sz);Object.assign(l.shadow.camera,{left:-52,right:52,top:36,bottom:-36,near:1,far:260});l.shadow.bias=-.0006;l.shadow.normalBias=.06;S.add(l,l.target);l.target.position.set(0,0,-28);return l};
const sun=mkL(0xffeedb,4.7,4096),fill=mkL(0x7fa8e8,1.35,1024);fill.shadow.radius=4;
const setSun=(j1,j2)=>{sun.position.copy(L).add(new T.Vector3(j1*.012,j2*.012,0)).multiplyScalar(110).add(sun.target.position)};
const setFill=k=>{const u=(k*.618034)%1,v=(k*.754877)%1,a=u*Math.PI*2,r=Math.sqrt(v)*.95;fill.position.set(Math.cos(a)*r,-Math.sqrt(1-r*r)+.55*(k%3==0),Math.sin(a)*r+.25).normalize().multiplyScalar(110).add(fill.target.position)};
{const[c,g]=cv(1024,512);const q=g.createLinearGradient(0,0,0,512);[[0,'#010204'],[.50,'#04070e'],[.565,'#5d86c8'],[.60,'#24406e'],[.75,'#0e1a30'],[1,'#0a1222']].forEach(s=>q.addColorStop(...s));g.fillStyle=q;g.fillRect(0,0,1024,512);const t=new T.CanvasTexture(c);t.mapping=T.EquirectangularReflectionMapping;t.colorSpace=T.SRGBColorSpace;S.environment=new T.PMREMGenerator(rnd).fromEquirectangular(t).texture;S.environmentIntensity=.55}
const warm=new T.PointLight(0xffb468,60,14,2);warm.position.set(0,0,2.4);S.add(warm);
rnd.shadowMap.enabled=true;rnd.shadowMap.type=T.PCFSoftShadowMap;rnd.shadowMap.autoUpdate=false;
const navs=[];ship.traverse(o=>{if(o.name.startsWith?.('nav'))navs.push(o)});
return{wall,picU,scene:S,ship,ring,pic,glass,L,setSun,setFill,PH,screenZ:-RD+.03,blink(t){navs.forEach(o=>{const f=o.name==='nav0'?(Math.sin(t*7)>.2?1:.08):(((t*1.4)%1)<.16?1:.05);const c=o.name==='nav1'?[1,22,5]:o.name==='nav-1'?[26,1.5,1]:[16,1.4,1];o.material.color.setRGB(...c.map(v=>v*f))})}}}
