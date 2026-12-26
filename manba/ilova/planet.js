// ---------- OSMON: Somon yo'li, yulduzlar, oy ----------
function sprite(t,s,c,o=1,add){const m=new THREE.Sprite(new THREE.SpriteMaterial({map:t,color:c,transparent:true,opacity:o,depthWrite:false,fog:false,blending:add?THREE.AdditiveBlending:THREE.NormalBlending}));m.scale.set(s,s,1);return m}
function glows(P,size,c=0xffa040,o=.8){const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(P,3));return new THREE.Points(g,new THREE.PointsMaterial({size,map:TX.spark(),color:c,transparent:true,opacity:o,depthWrite:false,blending:THREE.AdditiveBlending}))}
// dir - galaktika markazi qayerda ko'rinishi, roll - tasmaning qiyaligi, haze - ufqdagi yorug'lik
function galaxy(s,R,dir,roll,haze,gain=1){
  const X=dir.clone().normalize(),U=new THREE.Vector3(0,1,0).addScaledVector(X,-X.y).normalize(),q=new THREE.Quaternion().setFromAxisAngle(X,roll);U.applyQuaternion(q);const rot=new THREE.Matrix4().makeBasis(X,U,new THREE.Vector3().crossVectors(X,U));
  const map=pic(SKY.milky);map.generateMipmaps=false;map.minFilter=THREE.LinearFilter;map.userData={big:1};const geo=new THREE.SphereGeometry(R,48,24),G=new THREE.Group();s.add(G);
  if(GFX.soft){const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({map,side:THREE.BackSide,fog:false,color:new THREE.Color(gain,gain,gain)}));m.quaternion.setFromRotationMatrix(rot);m.userData.sky=1;G.add(m);return()=>{}}
  const U2=haze?{cl:{value:pic(EARTH.cloud,0)},tm:{value:0},dy:{value:0},sd:{value:new THREE.Vector3(-.6,.62,-.5).normalize()},md:{value:new THREE.Vector3(0,1,0)}}:{};
  const m=new THREE.Mesh(geo,new THREE.ShaderMaterial({uniforms:{t:{value:map},hz:{value:lin(haze||"#000")},hk:{value:haze?1:0},g:{value:gain},...U2},side:THREE.BackSide,depthWrite:false,vertexShader:`varying vec2 u;varying vec3 d;void main(){u=uv;d=mat3(modelMatrix)*position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`uniform sampler2D t;uniform vec3 hz;uniform float hk,g;varying vec2 u;varying vec3 d;${haze?"uniform sampler2D cl;uniform float tm,dy;uniform vec3 sd,md;":""}void main(){vec3 c=vec3(0.),D=normalize(d);float h=D.y;
    ${haze?`vec2 q=D.xz/(max(h,0.)+.16);float k=texture2D(cl,q*vec2(.052,.075)+vec2(tm*.0006+.13,.42)).r${GFX.lite?"":",k2=texture2D(cl,q*vec2(-.021,.034)+vec2(.61+tm*.0003,.36)).r"};k=smoothstep(.18,.8,${GFX.lite?"k":"max(k,k2*.9)"})*smoothstep(.0,.16,h);
    if(dy>.5){float s=max(dot(D,sd),0.);c=mix(vec3(.62,.74,.86),vec3(.09,.25,.62),pow(clamp(h*2.,0.,1.),.6));c+=vec3(1.,.8,.5)*(pow(s,420.)*7.+pow(s,18.)*.22);c=mix(c,mix(vec3(.55,.6,.68),vec3(1.08,1.05,1.),.45+.55*k)*(.92+.4*pow(s,6.)),k*.9);}
    else{c=texture2D(t,u).rgb*g*1.9;c*=smoothstep(-.03,.3,h)*.92+.08;c+=hz*(exp(-max(h,0.)*4.2)*1.1+.34);float m=max(dot(D,md),0.);c=mix(c,hz*(1.1+3.4*pow(m,9.)+1.5*k),k*.62)+vec3(.2,.27,.46)*(pow(m,14.)*.3+pow(m,90.)*.7);}`:"c=texture2D(t,u).rgb*g*1.9;"}
    c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.23)))*43758.5)-.5)/300.;gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <encodings_fragment>
    }`}));m.quaternion.setFromRotationMatrix(rot);m.renderOrder=20;m.frustumCulled=false;G.add(m);
  // yorqin, miltillovchi yulduzlar
  const r=rng(17),P=[],C=[],A=[],n=(GFX.lite?420:900)*(haze?1.7:1)|0,H=[[1,.86,.7],[.72,.84,1],[1,1,1],[.86,.92,1],[1,.72,.52]];for(let i=0;i<n;i++){const a=r()*TAU,y=r()*2-1,k=Math.sqrt(1-y*y),c=H[r()*5|0],z=Math.pow(r(),7);P.push(Math.cos(a)*k*R*.98,y*R*.98,Math.sin(a)*k*R*.98);C.push(...c);A.push(haze?1.7+z*9:1.5+z*5.5,r()*TAU)}
  const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(P,3));g.setAttribute("c",new THREE.Float32BufferAttribute(C,3));g.setAttribute("a",new THREE.Float32BufferAttribute(A,2));
  const sm=new THREE.ShaderMaterial({uniforms:{tm:{value:0},px:{value:1},hk:{value:haze?1:0}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:`attribute vec3 c;attribute vec2 a;uniform float tm,px,hk;varying vec4 v;void main(){vec3 d=normalize(mat3(modelMatrix)*position);float w=.72+.28*sin(tm*(1.2+fract(a.y*7.)*3.)+a.y*9.);v=vec4(c,w*(hk>0.?smoothstep(.0,.22,d.y):1.));gl_PointSize=a.x*px*1.9;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec4 v;void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);float k=exp(-r*7.)+.35*exp(-abs(q.x)*14.)*exp(-abs(q.y)*3.)+.35*exp(-abs(q.y)*14.)*exp(-abs(q.x)*3.);gl_FragColor=vec4(v.rgb*k*v.a*(1.-smoothstep(.7,1.,r)),1.);}`});
  if(haze)sm.uniforms.big={value:1};const pt=new THREE.Points(g,sm);pt.renderOrder=-19;pt.frustumCulled=false;G.add(pt);
  // uchar yulduz
  const mt=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:TX.spark(),transparent:true,depthWrite:false,fog:false,blending:THREE.AdditiveBlending,opacity:0}));mt.renderOrder=-18;G.add(mt);let nx=4,a0=null,b0=null;
  const tick=(t,cam,ratio=1)=>{sm.uniforms.tm.value=t;if(haze)m.material.uniforms.tm.value=t;sm.uniforms.px.value=ratio;if(!t||!cam)return;if(t>nx){const f=cam.getWorldDirection(new THREE.Vector3()),rt=new THREE.Vector3().crossVectors(f,cam.up).normalize(),k=Math.random();a0=f.clone().multiplyScalar(R*.8).addScaledVector(rt,(k-.5)*R*.7).setY(R*(.34+k*.1));b0=a0.clone().addScaledVector(rt,(k>.5?-1:1)*R*.3);b0.y-=R*.13;mt.userData.s=t;nx=t+7+Math.random()*9}
    if(a0){const k=(t-mt.userData.s)/.9;if(k<1){const h=new THREE.Vector3().lerpVectors(a0,b0,k),d=b0.clone().sub(a0).normalize(),z=h.clone().sub(cam.position).normalize(),y=new THREE.Vector3().crossVectors(z,d).normalize();mt.position.copy(h);mt.scale.set(R*.13,R*.006,1);mt.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(d,y,new THREE.Vector3().crossVectors(d,y)));mt.material.opacity=tick.dy?0:Math.sin(k*Math.PI)}else mt.material.opacity=0}};
  // kunduz: ko'k osmon va bulutlar, yulduzlar yashirinadi
  tick.day=k=>{tick.dy=k;m.material.uniforms.dy.value=k?1:0;pt.visible=mt.visible=!k};tick.moon=p=>m.material.uniforms.md.value.copy(p).normalize();return tick
}
function moonSprite(size){const G=new THREE.Group(),c=document.createElement("canvas");const Z=c.width=c.height=GFX.lite?512:1024,t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;const im=new Image();WAIT.push(new Promise(k=>{im.onload=()=>{const x=c.getContext("2d");x.beginPath();x.arc(Z/2,Z/2,Z/2-3,0,7);x.clip();x.drawImage(im,0,0,Z,Z);t.needsUpdate=true;k()};im.onerror=k}));im.src=SKY.moon;
  if(GFX.soft)G.add(sprite(TX.spark(),size*7,0x5f78ad,.55,1));G.add(sprite(TX.spark(),size*2.5,0xc4d4ff,.75,1),sprite(t,size,GFX.soft?0xffffff:0xfff6e4));G.children.forEach((m,i)=>m.renderOrder=-10+i);return G}

// ---------- XARITA: haqiqiy Yer shari ----------
const GR=20,onG=(lon,lat,h=0)=>{const a=lat*Math.PI/180,b=lon*Math.PI/180,R=GR+h;return new THREE.Vector3(Math.cos(a)*Math.cos(b)*R,Math.sin(a)*R,-Math.cos(a)*Math.sin(b)*R)};
function buildMap(){
  const s=new THREE.Scene(),sun=new THREE.Vector3(1,.4,1),spots=[],tags=[],spin=[],T={day:pic(EARTH.day),night:pic(EARTH.night,0),nrm:pic(EARTH.nrm,0),cloud:pic(EARTH.cloud,0)};
  const vs=`varying vec2 u;varying vec3 n,p;void main(){u=uv;n=normalize(position);p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,un={sun:{value:sun},ct:{value:0}};
  const mat=new THREE.ShaderMaterial({uniforms:{...un,day:{value:T.day},night:{value:T.night},nrm:{value:T.nrm},cloud:{value:T.cloud}},vertexShader:vs,
    fragmentShader:`uniform sampler2D day,night,nrm,cloud;uniform vec3 sun;uniform float ct;varying vec2 u;varying vec3 n,p;
    void main(){vec3 N=normalize(n),E=normalize(vec3(N.z,0.,-N.x)+vec3(1e-5)),U=cross(N,E),S=normalize(sun),V=normalize(cameraPosition-p);
    vec3 q=texture2D(nrm,u).rgb;float w=smoothstep(.35,.7,q.b);vec2 g=(q.rg-.502)*2.;vec3 B=normalize(N+(E*g.x+U*g.y)*1.35*(1.-w));
    float ns=dot(N,S),k=smoothstep(-.1,.22,ns),nv=max(dot(N,V),0.);vec2 cu=vec2(u.x+ct,u.y);vec2 c2=vec2(cu.x*1.+.43+ct*.6,1.-cu.y);float cl=texture2D(cloud,cu).r,cm=texture2D(cloud,c2).r;cl=max(cl,cm*.82);float cs=${GFX.lite?"cl":"max(texture2D(cloud,cu+vec2(dot(S,E),dot(S,U))*vec2(.0022,.0044)).r,texture2D(cloud,c2+vec2(dot(S,E),-dot(S,U))*vec2(.0022,.0044)).r*.82)"};float cd=cl;cl=pow(smoothstep(.06,.74,cl),.95)*.96;
    vec3 c=texture2D(day,u).rgb;float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,.9);c=mix(pow(c,vec3(1.08))*vec3(1.16,1.05,.94)*1.3,c*vec3(.5,.72,.95)+vec3(.002,.011,.03),w);
    vec3 warm=mix(vec3(1.,.42,.16),vec3(1.,.97,.92),smoothstep(-.02,.42,ns));
    vec3 o=c*(pow(max(dot(B,S),0.),.85)*1.55*k*warm*(1.-smoothstep(.1,.9,cs)*.5)+vec3(.012,.016,.03));
    vec3 h=normalize(S+V);float nh=max(dot(N,h),0.);o+=warm*w*k*(1.-cl)*(pow(nh,220.)*1.1+pow(nh,26.)*.16);
    o=mix(o,warm*(.02+1.12*pow(max(ns,0.),.7))*mix(vec3(.72,.78,.88),vec3(1.02),smoothstep(.2,.85,cd)),cl*(.15+.85*smoothstep(-.18,.1,ns)));
    float ln=texture2D(night,u).r;o+=vec3(1.,.63,.28)*(ln*ln*2.4+ln*.35)*(1.-smoothstep(-.14,.1,ns))*(1.-cl*.75);
    float r=pow(1.-nv,3.),kk=smoothstep(-.28,.5,ns);o=mix(o,mix(vec3(.5,.2,.09),vec3(.16,.4,.86),smoothstep(-.12,.3,ns))*1.05,r*.82*kk);o+=vec3(.02,.05,.11)*pow(1.-nv,1.4)*kk;
    gl_FragColor=vec4(o,1.);
    #include <tonemapping_fragment>
    #include <encodings_fragment>
    }`});
  const globe=new THREE.Mesh(new THREE.SphereGeometry(GR,GFX.lite?80:128,GFX.lite?50:80),mat);globe.userData.T=T;s.add(globe);
  const AR=1.075,air=new THREE.Mesh(new THREE.SphereGeometry(GR*AR,72,48),new THREE.ShaderMaterial({uniforms:un,side:THREE.BackSide,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:vs,
    fragmentShader:`uniform vec3 sun;varying vec3 n,p;void main(){vec3 d=normalize(p-cameraPosition);float b=length(cross(cameraPosition,d))/${GR}.;float h=clamp((b-1.)/${(AR-1).toFixed(3)},0.,1.);vec3 t=normalize(cameraPosition+d*dot(-cameraPosition,d));float s=dot(t,normalize(sun));float a=exp(-h*5.2)*(1.-h);
    vec3 c=mix(vec3(.95,.34,.1),vec3(.2,.5,1.),smoothstep(-.06,.34,s));gl_FragColor=vec4(c*a*smoothstep(-.3,.35,s)*1.25,1.);}`}));s.add(air);
  const sky=galaxy(s,420,new THREE.Vector3(-.86,.02,.5),-.75,null,.5);
  // Oy: barcha fanlar sinovi shu yerda
  const MR=3.6;
  const mo=new THREE.Mesh(new THREE.SphereGeometry(MR,GFX.lite?40:72,GFX.lite?28:48),new THREE.MeshLambertMaterial({map:pic(SKY.moonmap),color:new THREE.Color(1.22,1.2,1.15),...(GFX.soft?{}:{normalMap:pic(SKY.moonn,0),normalScale:new THREE.Vector2(1.5,1.5)})}));const slot={s:1,R:GR+5.6,r:0};
  // Oy doim ekranning yuqori o'ng tomonida ko'rinib turadi (kamera bilan birga yuradi)
  // Oy Yer atrofida haqiqiy orbita bo'ylab aylanadi (bir aylanish taxminan 1 daqiqa) va o'z o'qida ham buriladi; Yer orqasidan tez o'tadi, oldida va yonida sekin yuradi
  const c0=onG(38,24),orb={a:Math.atan2(c0.x,c0.z)+1.12,h:Math.atan2(c0.x,c0.z)+1.75,t:null},moonAt=(t,go)=>{if(t!=null){const d=orb.t==null?0:Math.max(0,Math.min(.25,t-orb.t));orb.t=t;if(go)orb.a+=d*.09*go;mo.rotation.y+=d*.13}const y=slot.R*.2*Math.cos(orb.a-orb.h),q=Math.sqrt(slot.R*slot.R-y*y);if(go!==0)mo.position.set(Math.sin(orb.a)*q,y,Math.cos(orb.a)*q);mo.scale.setScalar(slot.s)};mo.rotation.y=orb.a-2.7;moonAt();s.add(mo);
  // shaharchalar: ikki xil maket, har biri bitta shaklni bo'lishadi
  const up=new THREE.Vector3(0,1,0),P=[],mini=[0,1].map(i=>{const b=new B(),r=rng(77+i),br=i?"#6e4028":"#76502e",T=DATA[i].tile;b.lite=b.mini=true;
    b.cyl(0,-2.4,0,27,25.4,2.7,"#6b5136",36,1,null,"r");b.cyl(0,.3,0,24,24,.1,"#7d6446",30,1,null,"m");b.box(0,.35,12,5,.12,26,"#a08c70",null,"p");b.lathe(0,.3,0,[[25.2,0],[24.4,5.6],[24.4,6.3],[23.8,6.3],[23.7,5.4],[22.8,0]],br,48,"m",[24,2],1,.13,TAU-.26);
    for(let k=0;k<20;k++){const e=(k+.5)/20*TAU+Math.PI/2;b.cyl(Math.cos(e)*24.6,.3,Math.sin(e)*24.6,1.8,1.2,7.4,br,8,1,null,"m")}for(const q of[-1,1])b.cyl(q*3.9,.3,24.5,1.6,1.2,9.4,"band",14).dome(q*3.9,9.7,24.5,1.3,T[1],12);b.pishtaq(0,.3,26,6.4,8.6,3,3.6,6.4,T,br,1);
    b.at(0,.3,-9,0,1.05,()=>BLD.madrasa(b,T,br));b.at(-12.5,.3,5,.6,.95,()=>BLD[i?"mausoleum":"madrasa"](b,T,br));b.at(13,.3,4,-.6,1,()=>BLD.mausoleum(b,T,br));b.at(i?-7:7,.3,-18,0,.95,()=>BLD.minaret(b,T,br));b.at(i?14:-14,.3,-9,0,.95,()=>BLD[i?"minaret":"kalta"](b,T,br));
    for(let k=0;k<34;k++){const a=r()*TAU,R=12+r()*10,x=Math.cos(a)*R,z=Math.sin(a)*R;if(Math.abs(x)<4&&z>0||Math.hypot(x,z+9)<11||Math.hypot(x+12.5,z-5)<7||Math.hypot(x-13,z-4)<7)continue;const h=1.8+r()*1.8,c=mix(br,"#d8b98a",r()*.5);b.at(x,.3,z,r()*3,1,()=>{b.box(0,0,0,3+r(),h,3,c,null,"m");b.win(0,.7,1.52,.7,.9)})}return b});
  B.init();const geos=mini.map(b=>b.geo());
  DATA.forEach((d,i)=>{const g=new THREE.Group();g.add(new THREE.Mesh(...geos[i%2]));const k=mark(d.id,2.6);k.position.set(0,4.6,11);g.add(k);spin.push(k);
    const n=onG(...d.ll).normalize();g.position.copy(n).multiplyScalar(GR+.03);g.scale.setScalar(.078);
    // shahar yuqorisi shimolga, darvozasi janubga qarasin
    const Z=up.clone().addScaledVector(n,-n.y).normalize().negate(),X=new THREE.Vector3().crossVectors(n,Z);g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X,n,Z));s.add(g);
    spots.push(n.clone().multiplyScalar(GR+.6));tags.push(n.clone().multiplyScalar(GR+.6).addScaledVector(Z,2.9));const o=n.clone().multiplyScalar(GR+.35);P.push(o.x,o.y,o.z)});
  s.add(glows(P,5,0x9a6424,.55));
  // karvon yo'llari
  const ord=[6,4,2,5,6,0,7,1,3,4].map(i=>spots[i]),arcs=[];for(let i=0;i<ord.length-1;i++){const a=ord[i].clone().normalize(),b=ord[i+1].clone().normalize(),w=a.angleTo(b),p=[];for(let k=0;k<=40;k++){const t=k/40;p.push(a.clone().multiplyScalar(Math.sin((1-t)*w)/Math.sin(w)).addScaledVector(b,Math.sin(t*w)/Math.sin(w)).multiplyScalar(GR+.25+Math.sin(t*Math.PI)*w*1.5))}
    const c=new THREE.CatmullRomCurve3(p);s.add(new THREE.Mesh(new THREE.TubeGeometry(c,60,.026,5),new THREE.MeshBasicMaterial({color:0xb98a3a,transparent:true,opacity:.6})));const m=sprite(TX.spark(),1.1,0xffd080,1,1);s.add(m);arcs.push([m,c,i*.17])}
  return{scene:s,spots,tags,moon:mo,moonR:MR,moonAt,slot,still:0,ready:picsReady(),focus:new THREE.Vector3(),w:GR*2.2,d:GR*2.2,
    tick(t,cam,px){NU.nk.value=0;un.ct.value=t*.00022;if(B.mats)B.mats.w.emissiveIntensity=B.mats.h.emissiveIntensity=1.4;if(cam){const f=cam.position.clone().normalize(),x=new THREE.Vector3().crossVectors(up,f).normalize();sun.copy(f).addScaledVector(x,this.still?-1.9:-1.05).addScaledVector(up,.42).normalize();if(s.userData.sun)s.userData.sun.position.copy(sun).multiplyScalar(80)}
      {let g=1;if(cam){const c=cam.position,m=mo.position,f=(c.x*m.x+c.y*m.y+c.z*m.z)/(c.length()*m.length()),k=Math.max(0,Math.min(1,(-.25-f)/.35));g=1+4*k*k*(3-2*k)}moonAt(t,this.still?0:g)}if(cam){mo.visible=!!this.still||cam.position.distanceTo(mo.position)>13;const l=this.still?1.22:.68,M=mo.material;M.color.setRGB(l,l*.985,l*.95);if(M.normalMap)M.normalScale.setScalar(this.still?1.5:2.4)}sky(t,null,px);
      spin.forEach((k,i)=>k.rotation.y=t*.6+i);arcs.forEach(([m,c,o])=>m.position.copy(c.getPointAt((t*.09+o)%1)))}}
}
