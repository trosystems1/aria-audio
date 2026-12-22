// Procedural station, modelled after the one the channel already uses: every surface, texture and light is generated here.
// Units: metres, Y up. The panoramic window with ARIA's cabin looks towards +Z.
import * as T from 'three';
export function buildStation(rnd,H){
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

// smooth-in-u, faceted-in-v surface from a function (u,v)->[x,y,z]; keep(u,v) drops cells
const D=Math.PI/180,pol=(r,a,y)=>[r*Math.sin(a),y,r*Math.cos(a)];
const grid=(fn,us,vs,o={})=>{const P=[],N=[],U=[],k=o.k??1/12,ou=R(),ov=R();const V3=a=>new T.Vector3(...a);let av=0;
 for(let j=0;j<vs.length-1;j++){const v0=vs[j],v1=vs[j+1];const st=[];let au=0,pr=null;
  for(let i=0;i<us.length;i++){const a=V3(fn(us[i],v0)),b=V3(fn(us[i],v1)),e=(us[us.length-1]-us[0])*1e-3,am=V3(fn(us[i]-e,v0)),ap=V3(fn(us[i]+e,v0));const mid=a.clone().add(b).multiplyScalar(.5);if(pr)au+=mid.distanceTo(pr);pr=mid;let n=ap.sub(am).cross(b.clone().sub(a)).normalize();if(o.flip)n.negate();st.push([a,b,n,au,a.distanceTo(b)])}
  for(let i=0;i<st.length-1;i++){if(o.keep&&!o.keep((us[i]+us[i+1])/2,(v0+v1)/2))continue;const A=st[i],B=st[i+1];const q=[[A,0],[B,0],[B,1],[A,0],[B,1],[A,1]];if(o.flip)q.reverse();for(const[s,t]of q){P.push(...s[t].toArray());N.push(...s[2].toArray());U.push(s[3]*k+ou,(av+(t?s[4]:0))*k+ov)}}
  av+=st[0][4]}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));return g};
const lin=(a,b,n)=>[...Array(n+1)].map((_,i)=>a+(b-a)*i/n);
const G=(fn,us,vs,m,o={},par=ship)=>{const x=new T.Mesh(grid(fn,us,vs,o),m);x.castShadow=x.receiveShadow=true;par.add(x);return x};
const lathe=(pts,m,par=ship,y=0,keep)=>{const f=(a,v)=>{const p=pts[Math.round(v)];return pol(p[0],a,p[1]+y)};return G(f,lin(0,Math.PI*2,72),pts.map((_,i)=>i),m,{keep},par)};
const at=(o,r,a,y,par=ship)=>{o.position.set(...pol(r,a,y));o.rotation.y=a;par.add(o);return o};
// --- core
const RW=16,WA=5.3,WHH=1.38,WC=1.45,LA=43*D;     // facade radius, window half arc length / half height / chamfer, lobe half angle
lathe([[3,-4.6],[9.5,-3.6],[13.2,-2.3],[13.4,-1.0],[13.4,1.0],[13.2,2.2],[9.5,3.6],[3,4.5]],dark,ship,0,a=>Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))>27*D);   // open towards the cabin
// --- three curved lobes with panoramic windows
const prof=[[5.2,-4.35],[10.6,-3.75],[14.5,-2.75],[RW,-1.95],[RW,1.95],[14.7,2.75],[11,3.75],[5.6,4.3]];
const taper=a=>{const e=Math.max(0,(Math.abs(a)-(LA-5*D))/(5*D));return e};
const lobeP=(a,v)=>{const i=Math.min(prof.length-2,Math.floor(v)),f=v-i,r=prof[i][0]*(1-f)+prof[i+1][0]*f,y=prof[i][1]*(1-f)+prof[i+1][1]*f,e=taper(a);return pol(r*(1-.10*e),a,y*(1-.14*e))};
const hole=x=>{x=Math.abs(x);return x>WA?0:x<WA-WC?WHH:WHH-(x-(WA-WC))*.80};       // opening half height at arc x
const octW=d=>{const w=WA+d,h=WHH+d,c=WC+d*.35,k=.80;return[[w-c,h],[-w+c,h],[-w,h-c*k],[-w,-h+c*k],[-w+c,-h],[w-c,-h],[w,-h+c*k],[w,h-c*k]]};
const loop=(cs,m,par)=>{ // sweep a cross-section [offset,radius] around the window outline
 const seg=8,fn=(u,v)=>{const j=Math.round(v)%cs.length,o=octW(cs[j][0]);let t=((u%8)+8)%8;const i=Math.floor(t),f=t-i,a=o[i],b=o[(i+1)%8];const x=a[0]+(b[0]-a[0])*f,y=a[1]+(b[1]-a[1])*f;return pol(cs[j][1],x/RW,y)};
 const ge=[];for(let i=0;i<8;i++){const us=lin(i+1e-5,i+1-1e-5,i%4==0||i%4==4?28:3);G(fn,us,cs.map((_,j)=>j).concat(cs.length),m,{},par)}};
const white2=white.clone();white2.color.set(0xf2f4f8);
const lobes=[0,120,240].map((deg,li)=>{const g=new T.Group();g.rotation.y=deg*D;ship.add(g);
 const us=lin(-LA,LA,60);G(lobeP,us,[0,1,2,3],white,{},g);G(lobeP,us,[4,5,6,7],white,{},g);
 // facade with the opening
 const ux=[...new Set([...lin(-LA*RW,-WA,14),...lin(-WA,-WA+WC,8),...lin(-WA+WC,WA-WC,30),...lin(WA-WC,WA,8),...lin(WA,LA*RW,14)])].map(x=>x/RW);
 G((a,v)=>{const h=hole(a*RW),e=taper(a),y=v?1.95:h;return pol(RW*(1-.10*e),a,y*(1-.14*e))},ux,[0,1],white2,{},g);G((a,v)=>{const h=hole(a*RW),e=taper(a),y=v?-h:-1.95;return pol(RW*(1-.10*e),a,y*(1-.14*e))},ux,[0,1],white2,{},g);
 for(const s of[-1,1]){ // end walls
  const v=[],c=pol(9,s*LA,0);for(let i=0;i<prof.length-1;i++){const a=lobeP(s*LA,i),b=lobeP(s*LA,i+1-1e-6);v.push(...(s>0?[c,b,a]:[c,a,b]).flat())}const ge=new T.BufferGeometry();ge.setAttribute('position',new T.Float32BufferAttribute(v,3));add(ge,dark,0,0,0,g)}
 // equatorial service belt with amber lights
 for(const s of[-1,1]){const b0=(WA+.75)/RW,b1=LA-3*D;const uu=lin(s*b0,s*b1,14).sort((a,b)=>a-b);G((a,v)=>pol([RW+.01,RW+.10,RW+.10,RW+.01][v]*(1-.10*taper(a)),a,[-.42,-.36,.36,.42][v]),uu,[0,1,2,3],black,{},g);
  for(let i=0;i<9;i++){const a=s*(b0+(b1-b0)*(i+.5)/9);const o=add(box(rr(.35,.85),rr(.10,.3),.12),pick([dark,gun,gun]),0,0,0,g);at(o,RW*(1-.10*taper(a))+.12,a,pick([-.17,.17]),g);if(R()<.72)at(new T.Mesh(box(rr(.25,.7),.055,.05),glow(9,4.1,.8)),RW*(1-.10*taper(a))+.17,a,rr(-.2,.2),g)}}
 // window frame: broad white bevel, dark gasket
 loop([[.50,RW-.05],[.42,RW+.24],[.18,RW+.30],[.10,RW+.20],[.10,RW-.05]],white2,g);loop([[.14,RW-.05],[.12,RW+.17],[-.06,RW+.13],[-.09,RW-.18]],black,g);
 for(const x of[-2.75,2.35]){const ms=lin(-1,1,6);G((v,u)=>{const a=(x+[-.075,-.075,.075,.075][u])/RW;return pol([RW-.12,RW+.10,RW+.10,RW-.12][u],a,v*WHH)},ms,[0,1,2,3],black,{flip:true},g)}
 // recessed hatches, raised plates, handrails
 for(let i=0;i<64;i++){const up=R()<.62,v=up?rr(4.15,6.6):rr(.7,2.85),a=rr(-LA+6*D,LA-6*D),e=.01;const p=new T.Vector3(...lobeP(a,v)),q2=new T.Vector3(...lobeP(a,v+.02)),t=new T.Vector3(Math.cos(a),0,-Math.sin(a)),w=q2.sub(p).normalize(),n=t.clone().cross(w).negate();if(n.y*(up?1:-1)<0)n.negate();if(Math.abs(v-Math.round(v))<.16)continue;
  const kind=R(),mt=kind<.36?black:kind<.5?dark:white;const o=new T.Mesh(uvw(box(kind<.36?rr(.45,1.0):rr(.5,1.9),kind<.36?rr(.3,.75):rr(.3,1.1),kind<.36?.03:rr(.05,.12))),mt);o.castShadow=o.receiveShadow=true;const M=new T.Matrix4().makeBasis(t,w,t.clone().cross(w));o.quaternion.setFromRotationMatrix(M);if(kind<.36)o.rotateZ(pick([0,0,.25,-.25]));o.position.copy(p).addScaledVector(n,.01);g.add(o);
  if(R()<.16){const l=new T.Mesh(box(.34,.06,.05),glow(8,3.6,.7));l.quaternion.copy(o.quaternion);l.position.copy(p).addScaledVector(n,.07).addScaledVector(w,-.5);g.add(l)}}
 for(const[r,y,a0,a1]of[[10.6,4.15,-26,-4],[10.6,4.15,3,24],[13.2,3.42,-20,16]]){const us=lin(a0*D,a1*D,10);G((a,v)=>pol(r+.05*Math.cos(v*Math.PI/2),a,y+.05*Math.sin(v*Math.PI/2)),us,[0,1,2,3,4],gun,{},g);for(const a of us){const o=new T.Mesh(box(.05,.5,.05),gun);at(o,r,a,y-.2,g)}}
 return g});
// --- three hexagonal docking pods between them
const PL=[60,180,300].map((deg,pi)=>{const g=new T.Group();g.rotation.y=deg*D;ship.add(g);
 add(loft([[22.6,2.35,1.95,1.05],[22.0,2.95,2.45,1.3],[17.0,3.25,2.7,1.4],[16.6,3.0,2.5,1.3]]),white,0,0,0,g);add(loft([[16.7,2.85,2.35,1.2],[15.9,2.85,2.35,1.2]]),black,0,0,0,g);add(loft([[16.0,3.2,2.7,1.4],[15.6,3.5,3.0,1.5],[11.5,3.9,3.6,1.7],[9,3.3,4.1,1.5]]),white,0,0,0,g);
 // octagonal nose: dark face, amber chevrons, inner collar, port
 const f=(w,h,c,w2,h2,c2,dp)=>{const s=new T.Shape(oct(w,h,c).map(p=>new T.Vector2(...p)));if(w2)s.holes.push(new T.Path(oct(w2,h2,c2).reverse().map(p=>new T.Vector2(...p))));return new T.ExtrudeGeometry(s,{depth:dp,bevelEnabled:true,bevelThickness:.07,bevelSize:.07,bevelOffset:-.07,bevelSegments:2})};
 add(f(2.35,1.95,1.05,1.25,1.1,.55,.12),black,0,0,22.45,g);add(f(1.5,1.32,.68,1.08,.94,.48,.40),white,0,0,22.5,g);add(f(1.08,.94,.48,.86,.74,.38,.18),gun,0,0,22.5,g);
 add(f(.9,.78,.4,0,0,0,.02),new T.MeshStandardMaterial({color:0x0c1a2c,metalness:.9,roughness:.12}),0,0,22.5,g);
 for(let i=0;i<8;i++){const a=(i+.5)/8*Math.PI*2+Math.PI/8,x=Math.cos(a)*1.92,y=Math.sin(a)*1.62;if(i%2==0)for(const d of[-.17,.03,.23]){const o=add(box(.13,.13,.08),glow(10,4.4,.8),x-Math.sin(a)*d,y+Math.cos(a)*d,22.68,g);o.rotation.z=a}else{const o=add(box(.34,.75,.14),gun,x,y,22.64,g);o.rotation.z=a}}
 // side belts
 for(const s of[-1,1]){add(box(.12,.8,4.6),black,s*3.18,0,19.4,g);for(let i=0;i<7;i++){add(box(.14,rr(.2,.6),rr(.3,.55)),pick([dark,gun]),s*3.24,rr(-.1,.1),17.6+i*.6,g);if(R()<.7)add(box(.05,.06,rr(.2,.5)),glow(9,4,.8),s*3.34,rr(-.25,.25),17.6+i*.6,g)}}
 // dorsal fairings and step up to the hub
 add(loft([[20.6,1.2,.35,.3,2.6],[19.8,1.6,.7,.4,2.6],[16.2,1.9,.95,.5,2.7],[12.4,2.3,1.35,.6,3.2],[8.4,2.0,1.1,.5,4.2]]),white,0,0,0,g);
 for(const s of[-1,1]){add(box(.5,.32,3.0),dark,s*1.05,3.45,18.2,g);add(box(.24,.2,4.6),gun,s*1.6,4.25,13.4,g).rotation.x=-.12}
 add(box(1.2,.16,1.6),black,0,3.36,18.6,g);add(box(1.1,.2,1.2),dark,0,3.72,15.4,g);
 add(loft([[20,1.0,.3,.2,-2.6],[16.5,1.7,.7,.4,-2.8],[11,1.9,.9,.5,-3.6]]),dark,0,0,0,g);
 for(let i=0;i<34;i++){const s=pick([-1,1]);R()<.6?add(box(rr(.2,1.1),rr(.05,.14),rr(.2,1.2)),pick([white,white,dark,black]),rr(-1.7,1.7),s*2.68,rr(17.2,21.6),g):add(box(.1,rr(.2,.6),rr(.3,1.1)),pick([white,dark,black]),s*3.18,pick([-1,1])*rr(.65,1.1),rr(17.3,21.4),g)}
 return g});
// --- decks and spires
lathe([[5.6,4.0],[7.2,4.35],[7.2,4.75],[6.3,5.0]],dark);lathe([[6.1,4.9],[7.5,5.15],[7.7,5.45],[7.1,5.95],[4.6,6.75],[3.6,6.85]],white);lathe([[3.4,6.6],[3.4,7.1],[2.7,7.4],[2.3,8.2],[1.9,8.4]],dark);
for(let i=0;i<30;i++){const a=i/30*Math.PI*2;if(i%3)at(add(box(.75,.16,.12),i%2?black:gun),7.25,a,4.55);if(R()<.4)at(new T.Mesh(box(.34,.06,.05),glow(9,4,.8)),7.28,a,4.62)}
for(let i=0;i<12;i++){const a=(i+.5)/12*Math.PI*2,o=add(box(rr(.7,1.3),.1,rr(.5,1.2)),pick([black,dark,white]));at(o,5.8,a,6.42);o.rotateX(.31)}
const spire=(sg,h,y0,w0,w1)=>{const g=new T.Group();g.position.y=y0;g.scale.y=sg;ship.add(g);if(sg<0)g.scale.x=-1;
 const c=add(new T.CylinderGeometry(w1*.42,w0*.50,h*.98,14),black,0,h*.49,0,g);
 for(let i=0;i<4;i++){const G2=new T.Group();G2.rotation.y=i*Math.PI/2+.42;g.add(G2);const s=new T.Shape([[-w0*.52,0],[-w0*.60,h*.05],[-w0*.60,h*.20],[-w1*.62,h*.80],[-w1*.40,h],[w1*.40,h],[w1*.62,h*.80],[w0*.60,h*.20],[w0*.60,h*.05],[w0*.52,0]].map(p=>new T.Vector2(...p)));
  const o=add(new T.ExtrudeGeometry(s,{depth:.34,bevelEnabled:true,bevelThickness:.12,bevelSize:.12,bevelOffset:-.12,bevelSegments:2}),white,0,0,w0*.62,G2);o.rotation.x=-Math.atan((w0-w1)*.62/h);
  for(let j=0;j<5;j++){const y=h*(.14+.15*j),r=w0*.62+.40-(w0-w1)*.62*y/h;add(box(rr(.3,.8),rr(.3,.9),.12),pick([white,dark,black]),rr(-.4,.4)*w1*.6,y,r+.10,G2)}
  // machinery and amber slots in the gaps between the shells
  const G3=new T.Group();G3.rotation.y=i*Math.PI/2+.42+Math.PI/4;g.add(G3);for(const x of[-.22,.22]){const p=add(new T.CylinderGeometry(.07,.07,h*.95,8),gun,x,h*.48,w0*.62,G3);p.rotation.x=-Math.atan((w0-w1)*.6/h)}
  for(let j=0;j<11;j++){const y=h*(.07+.085*j),r=w0*.60-(w0-w1)*.6*y/h;add(box(rr(.35,.7),.13,.26),pick([dark,gun]),0,y,r,G3);if(R()<.6)add(box(.12,.24,.06),glow(10,4.4,.8),rr(-.1,.1),y+.32,r+.10,G3)}}
 for(const[x,z,l,r]of[[0,0,h*.42,.10],[.45,.2,h*.30,.05],[-.4,.3,h*.26,.05],[.1,-.45,h*.34,.05]])add(new T.CylinderGeometry(r*.25,r,l,8),gun,x*w1,h+l/2-.1,z*w1,g);
 for(let i=0;i<8;i++){const a=i/8*Math.PI*2+.2,o=add(new T.CylinderGeometry(.09,.09,1.7,8),gun,Math.cos(a)*w0*.72,-.55,Math.sin(a)*w0*.72,g)}
 return g};
lathe([[2.6,7.9],[3.5,8.25],[3.4,8.5],[1.5,8.6]],gun);spire(1,10.5,9.0,3.3,1.7);
lathe([[3.4,-5.6],[4.4,-5.0],[4.6,-4.4],[4.2,-4.1]],white);lathe([[2.4,-6.4],[3.1,-6.1],[3.1,-5.4]],dark);spire(-1,8.4,-6.8,2.9,1.5);
// --- antenna clusters, needles
const needle=(r,a,y,h,up=1)=>{const o=add(new T.CylinderGeometry(up>0?.012:.05,up>0?.055:.012,h,8),gun);at(o,r,a,y+up*h/2);if(up>0&&h>2.6){const l=new T.Mesh(new T.SphereGeometry(.07,8,6),glow(12,1.2,.8));l.name='nav0';at(l,r,a,y+h)}};
for(const d of[60,180,300]){const a=d*D;needle(14.6,a+.05,4.2,4.4);needle(14.2,a+.075,4.2,2.5);needle(14.9,a+.03,4.2,1.7);at(add(box(.7,.6,.7),dark),14.6,a+.05,4.1);needle(12.6,a-.05,-4.3,3.6,-1);needle(12.2,a-.02,-4.3,2.2,-1);needle(12.9,a-.08,-4.3,1.7,-1)}
for(const d of[28,148,268,-30]){const a=d*D;needle(7.0,a,5.6,3.6);needle(7.1,a+.06,5.6,2.2);needle(6.9,a-.05,5.6,1.5);needle(10.5,a,-3.8,2.4,-1);needle(10.3,a+.03,-3.8,1.5,-1)}
// --- solar wings behind
const [sc,sg]=cv(1024,512);sg.fillStyle='#0a1230';sg.fillRect(0,0,1024,512);for(let i=0;i<32;i++)for(let j=0;j<16;j++){const v=rr(-6,8)|0;sg.fillStyle=`rgb(${22+v},${32+v},${66+v*2})`;sg.fillRect(i*32+1.5,j*32+1.5,29,29);sg.fillStyle='rgba(150,165,190,.30)';sg.fillRect(i*32+11,j*32,1,32);sg.fillRect(i*32+21,j*32,1,32)}sg.fillStyle='#b98a4a';for(let i=0;i<=4;i++)sg.fillRect(i*256-3,0,6,512);
const cell=new T.MeshStandardMaterial({map:tx(sc,true),color:0xffffff,metalness:.25,roughness:.32,emissive:0x0a1838,emissiveIntensity:.25,side:T.DoubleSide});const back=new T.MeshStandardMaterial({color:0x9a7440,metalness:.5,roughness:.6});

for(const[deg,n]of[[105,3],[255,3]]){const w=new T.Group();w.rotation.y=deg*D-Math.PI/2;ship.add(w);const o=add(new T.CylinderGeometry(.16,.16,18,10),gun,22,.4,0,w);o.rotation.z=Math.PI/2;
 for(let i=0;i<n;i++)for(const s of[-1,1]){const P=new T.Group();P.position.set(19.5+i*4.6,.4,s*3.6);P.rotation.set(-Math.PI/2+.12,0,0);w.add(P);add(new T.PlaneGeometry(4.2,6.2),cell,0,0,.04,P,false);const b=add(new T.PlaneGeometry(4.2,6.2),back,0,0,-.03,P,false);b.rotation.y=Math.PI;for(const x of[-2.1,0,2.1])add(box(.09,6.3,.1),gun,x,0,0,P)}}
// --- ARIA's cabin behind window 0. The clean plate is the far wall, sized so that from the final camera it lines up with her picture
const CY=-.33,AZ=12.3,FZ=AZ+1.25/2/Math.tan(20*D),BZ=9.6,BS=(FZ-BZ)/(FZ-AZ),BW=1.25*16/9*BS,BH=1.25*BS;
const cab=new T.Group();ship.add(cab);const U={bg:{value:null},m:{value:null},am:{value:null},full:{value:0},gain:{value:1}};
const vs=`varying vec2 vUv;varying vec3 w;void main(){vUv=uv;vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}`;
const cm=(fs,o={})=>new T.ShaderMaterial({uniforms:U,vertexShader:vs,fragmentShader:'varying vec2 vUv;varying vec3 w;uniform sampler2D bg,m,am;uniform float full,gain;\n'+fs,...o});
const plate=`vec3 pl(vec2 u){float p=u.x-1.045;vec3 k=vec3(1.);if(u.x>1.){float q=(u.x-1.)/.045;if(q<1.)k=vec3(.030,.034,.050)*(1.+1.4*exp(-pow((q-.16)*9.,2.)))/vec3(1.);u.x=p<0.?.30:p<.335?p:.335-abs(mod(p,.67)-.335);if(u.x<.0)u.x=0.;vec3 t=pow(texture2D(bg,vec2(u.x,clamp(u.y,.004,.996))).rgb,vec3(2.2));return q<1.?k:t;}u=vec2(abs(u.x),clamp(u.y,.004,.996));return pow(texture2D(bg,u).rgb,vec3(2.2));}`;
{const o=new T.Mesh(new T.PlaneGeometry(14,BH),cm(plate+`void main(){vec2 u=vec2((vUv.x-.5)*${(14/BW).toFixed(4)}+.5,vUv.y);float e=max(0.,abs(u.x-.5)-.85);gl_FragColor=vec4(pl(u)*exp(-e*.8)*gain,1.);}`));o.position.set(0,CY,BZ);cab.add(o);
 // ceiling with ring lights, polished floor, side walls
 const yC=CY+BH/2,yF=CY-BH/2,aS=26*D;
 const arc=(y,m)=>{const g=grid((a,v)=>pol(v,a,y),lin(-aS,aS,24),[8,11,13,15.7]);const o=new T.Mesh(g,m);m.side=T.DoubleSide;cab.add(o)};
 arc(yC,cm(`void main(){vec2 p=w.xz-vec2(0.,13.2);float r=length(p/vec2(1.7,1.));vec3 c=vec3(.020,.026,.042);c+=vec3(1.9,1.25,.62)*(smoothstep(.055,.0,abs(r-1.55))+smoothstep(.04,.0,abs(r-.95))*.8)+vec3(.30,.18,.08)*(exp(-abs(r-1.55)*3.)+.6*exp(-abs(r-.95)*4.));float s=smoothstep(.025,.0,abs(fract(w.x*.5)-.5))*.05;gl_FragColor=vec4((c+s*vec3(1.,.6,.3))*gain,1.);}`));
 arc(yF,cm(plate+`void main(){float d=w.z-${BZ.toFixed(2)};vec2 u=vec2(w.x/${BW.toFixed(4)}+.5,.02+d*.24);vec3 c=vec3(.030,.026,.026)+pl(u)*.35*exp(-d*.25);float g=smoothstep(.03,.0,abs(length((w.xz-vec2(0.,12.6))/vec2(1.6,1.))-1.9));gl_FragColor=vec4((c+g*vec3(1.1,.62,.24))*gain,1.);}`));
 for(const s of[-1,1]){const g=grid((r,v)=>pol(r,s*aS,v?yC:yF),lin(8,15.7,8),[0,1]);const m=cm(`void main(){float h=(w.y-(${yF.toFixed(3)}))/${BH.toFixed(3)};vec3 c=vec3(.030,.040,.066)*(.5+h);c+=vec3(1.5,.85,.36)*smoothstep(.012,.0,abs(h-.86))+vec3(.25,.14,.06)*exp(-abs(h-.86)*9.);float q=abs(fract(w.z*.8+abs(fract(h*2.)-.5))-.5);c+=vec3(.55,.33,.12)*smoothstep(.03,.0,q)*.35;gl_FragColor=vec4(c*gain,1.);}`,{side:T.DoubleSide});cab.add(new T.Mesh(g,m))}
 // desk, consoles
 const[hc,hg]=cv(256,160);hg.fillStyle='#03121c';hg.fillRect(0,0,256,160);hg.strokeStyle='#3fb6d8';hg.lineWidth=2;hg.beginPath();hg.arc(70,80,46,0,7);hg.stroke();hg.beginPath();hg.arc(70,80,30,.4,4.6);hg.stroke();for(let i=0;i<9;i++){hg.fillStyle=i%3?'#1d6f8c':'#7fe0f5';hg.fillRect(140,22+i*14,rr(20,96),4)}hg.beginPath();hg.moveTo(140,150);for(let i=0;i<12;i++)hg.lineTo(140+i*9,150-rr(0,22));hg.stroke();const hud=new T.MeshBasicMaterial({map:tx(hc,true),color:0x9fb4c0});
 const dk=CY-.625,bas=(r,g,b)=>new T.MeshBasicMaterial({color:new T.Color(r,g,b)});const bx=(w,h,d,m,x,y,z)=>{const o=new T.Mesh(box(w,h,d),m);o.position.set(x,y,z);cab.add(o);return o};
 bx(3.4,.07,.85,bas(.34,.36,.40),0,dk-.02,AZ+.52);bx(3.1,.035,.6,bas(.02,.028,.045),0,dk+.02,AZ+.50);bx(3.2,yF<dk?dk-yF-.1:.5,.06,bas(.045,.055,.08),0,(dk+yF)/2,AZ+.8);bx(3.2,.03,.05,bas(1.6,.95,.4),0,dk-.10,AZ+.86);bx(3.2,.03,.05,bas(1.3,.72,.3),0,yF+.08,AZ+.86);
 for(const s of[-1,1]){const o=bx(1.7,.06,.6,bas(.22,.24,.28),s*3.7,-1.15,13.3);o.rotation.y=-s*.5;const p=bx(1.5,.9,.4,bas(.05,.06,.085),s*3.7,-1.62,13.3);p.rotation.y=-s*.5;for(const d of[-.4,.4]){const q=bx(.55,.34,.02,hud,s*3.7+d,-.9,13.2+s*d*.5);q.rotation.y=-s*.5;q.rotation.x=-.2}}
}
// ARIA: cut out along her matte, life size, seated behind the desk; `full` hands over to the finished picture once it fills the frame
const aria=new T.Mesh(new T.PlaneGeometry(1.25*16/9,1.25),cm(`void main(){float a=texture2D(am,vUv).r;a=mix(a,1.,full);if(a<.004)discard;gl_FragColor=vec4(pow(texture2D(m,vUv).rgb,vec3(2.2))*mix(gain,1.,full),a);}`,{transparent:true,depthWrite:false}));aria.position.set(0,CY,AZ);aria.renderOrder=1;cab.add(aria);
// --- glass on all three windows; the other two cabins are only dim light
const gm=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{k:{value:1},sd:{value:new T.Vector3()}},vertexShader:`varying vec3 w,n;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*q;}`,
 fragmentShader:`varying vec3 w,n;uniform float k;uniform vec3 sd;void main(){vec3 v=normalize(w-cameraPosition),N=normalize(n);if(dot(N,v)>0.)N=-N;vec3 r=reflect(v,N);float f=.05+.95*pow(1.-abs(dot(v,N)),4.);float y=r.y+.20;vec3 c=mix(vec3(.10,.22,.45),vec3(.004,.006,.012),smoothstep(-.02,.03,y));c=mix(c,vec3(.30,.38,.50)*(.7+.3*sin(r.x*31.+r.y*60.)*sin(r.z*23.)),smoothstep(-.04,-.35,y));c+=vec3(.35,.65,1.2)*exp(-abs(y)*30.)*1.5;c+=vec3(1.,.93,.82)*(pow(max(dot(r,sd),0.),900.)*60.+pow(max(dot(r,sd),0.),40.)*.7);gl_FragColor=vec4(c*(f*1.5+.05)*k,1.);}`});
lobes.forEach((g,i)=>{const x=lin(-WA,WA,40).map(v=>v/RW);const o=new T.Mesh(grid((a,v)=>pol(RW-.06,a,(v*2-1)*hole(a*RW)),x,[0,1],{}),gm);o.renderOrder=3;g.add(o);
 if(i){const b=new T.Mesh(grid((a,v)=>pol(RW-1.6,a,(v*2-1)*2),lin(-WA/RW*1.15,WA/RW*1.15,20),[0,1],{}),new T.ShaderMaterial({side:T.DoubleSide,vertexShader:vs,fragmentShader:`varying vec2 vUv;varying vec3 w;void main(){float h=w.y;vec3 c=vec3(.03,.035,.05)+vec3(.55,.32,.13)*exp(-abs(h-1.1)*3.)+vec3(.2,.11,.04)*step(.86,fract(w.x*1.3))*step(.3,fract(w.z*.7+h));gl_FragColor=vec4(c,1.);}`}));g.add(b)}});
// --- light: hard sun + earthshine sampled as an area light over the motion-blur subframes (soft ambient occlusion)
const L=new T.Vector3(-.60,.46,.66).normalize();
const mkL=(c,i,sz)=>{const l=new T.DirectionalLight(c,i);l.castShadow=true;l.shadow.mapSize.set(sz,sz);Object.assign(l.shadow.camera,{left:-36,right:36,top:27,bottom:-27,near:1,far:220});l.shadow.bias=-.0004;l.shadow.normalBias=.045;S.add(l,l.target);l.target.position.set(0,0,0);return l};
const sun=mkL(0xfff1e2,6.6,4096),fill=mkL(0x8fb4ee,2.1,1024);fill.shadow.radius=4;
const setSun=(j1,j2)=>{sun.position.copy(L).add(new T.Vector3(j1*.012,j2*.012,0)).multiplyScalar(110).add(sun.target.position)};
const setFill=k=>{const u=(k*.618034)%1,v=(k*.754877)%1,a=u*Math.PI*2,r=Math.sqrt(v)*.95;fill.position.set(Math.cos(a)*r,-Math.sqrt(1-r*r)+.55*(k%3==0),Math.sin(a)*r+.25).normalize().multiplyScalar(110).add(fill.target.position)};
{const[c,g]=cv(1024,512);const q=g.createLinearGradient(0,0,0,512);[[0,'#010204'],[.50,'#04070e'],[.565,'#5d86c8'],[.60,'#24406e'],[.75,'#0e1a30'],[1,'#0a1222']].forEach(s=>q.addColorStop(...s));g.fillStyle=q;g.fillRect(0,0,1024,512);const t=new T.CanvasTexture(c);t.mapping=T.EquirectangularReflectionMapping;t.colorSpace=T.SRGBColorSpace;S.environment=new T.PMREMGenerator(rnd).fromEquirectangular(t).texture;S.environmentIntensity=.55}
gm.uniforms.sd.value.copy(L);
rnd.shadowMap.enabled=true;rnd.shadowMap.type=T.PCFSoftShadowMap;rnd.shadowMap.autoUpdate=false;
const navs=[];ship.traverse(o=>{if(o.name.startsWith?.('nav'))navs.push(o)});
return{scene:S,ship,L,U,glass:gm,CY,FZ,AZ,RW,setSun,setFill,blink(t){navs.forEach((o,i)=>o.material.color.setRGB(...[16,1.4,1].map(v=>v*(((t*1.1+i*.13)%1)<.4?1:.06))))}}}
