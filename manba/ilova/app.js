// Ilova: yo'naltirish, kamera, dars paneli, test, imtihon, natijalarni saqlash
{
const $=i=>document.getElementById(i),E=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c])),U=s=>E(uz(s));
const calm=matchMedia("(prefers-reduced-motion:reduce)").matches,panel=$("panel");
const shuf=a=>{a=[...a];for(let i=a.length;i>1;){const j=Math.random()*i--|0;[a[i],a[j]]=[a[j],a[i]]}return a};

// ---- natijalar: a[mavzu]={k:topshiriq,b:eng yaxshi test (15 dan),d:eski versiyada bajarilgan}, e[fan]=Saroy imtihoni (20 dan), m=Oy imtihoni (40 dan) ----
const KEY="sakkiz-saltanat-1",NT10=10,NQ=15,PASS=10,EX={ark:{n:20,min:15,ok:16},oy:{n:40,min:40,ok:32}};let st={v:2,a:{},e:{},m:0},save=()=>{};
// eski (5 mavzu, 3 savol) natijalarni yangi tartibga o'tkazadi: hech narsa yo'qolmaydi
const up2=o=>{if(!o||o.v==2)return o;const n={v:2,a:{},e:{},m:0};for(const k in o.a||{}){const j=k.lastIndexOf("-"),d=DATA.find(x=>x.id==k.slice(0,j)),i=d?d.topics.findIndex(t=>t.o==+k.slice(j+1)):-1,q=o.a[k];if(i>=0)n.a[d.id+"-"+(i+1)]={k:+q.k||0,b:(+q.b||0)*2,...(q.k&&q.b>=2?{d:1}:{})}}for(const k in o.e||{})n.e[k]=(+o.e[k]||0)*2;return n};
const merge=o=>{o=up2(o);if(!o)return;for(const k in o.a||{}){const p=st.a[k]||{k:0,b:0},q=o.a[k];st.a[k]={k:Math.max(p.k,+q.k||0),b:Math.max(p.b,+q.b||0),...(p.d||q.d?{d:1}:{})}}for(const k in o.e||{})st.e[k]=Math.max(st.e[k]||0,+o.e[k]||0);st.m=Math.max(st.m,+o.m||0)};
try{merge(JSON.parse(localStorage.getItem(KEY)))}catch(e){}
const got=k=>st.a[k]||{k:0,b:0},done=k=>!!got(k).d||got(k).k&&got(k).b>=PASS,cnt=d=>d.topics.filter((_,i)=>done(d.id+"-"+(i+1))).length,arkWon=d=>st.e[d.id]>=EX.ark.ok,oyWon=()=>st.m>=EX.oy.ok;
const coins=()=>Object.values(st.a).reduce((s,a)=>s+a.k*5+a.b,0)+Object.values(st.e).reduce((s,v)=>s+v*2,0)+st.m*2;
const MAX=80*(5+NQ)+8*EX.ark.n*2+EX.oy.n*2,RANK=[[0,"Shogird"],[100,"Tolib"],[400,"Mudarris"],[900,"Olim"],[1500,"Alloma"]];
const coinT=()=>$("coins").innerHTML=coins()+"<i> tanga</i>";
function put(f){f();try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}save();coinT()}
coinT();
(async()=>{try{if(!window.claude?.use)return;const[db,user]=await Promise.all([claude.use("db"),claude.use("user")]);if(!db||!user)return;const id=await user.id();if(!id)return;const doc=db.doc("data/users/"+id+"/progress");let busy=0,again=0,ready=0;
  save=async()=>{if(!ready)return;if(busy){again=1;return}busy=1;try{await doc.set(JSON.parse(JSON.stringify(st)))}catch(e){}busy=0;if(again){again=0;save()}};
  const s=await doc.get();if(s.metadata?.fromCache)return;const old=coins();if(s.exists)merge(s.data());ready=1;if(coins()!=old){coinT();labels()}if(coins())save()}catch(e){}})();
let sage=null;(async()=>{try{sage=await window.claude?.use?.("sample")||null;if(sage&&V.m=="lesson"&&V.tab==0)lesson()}catch(e){}})();

// ---- sahna ----
// nar: tik turgan telefon (panel pastda); phone: kichik ekran, yonboshlatilgani ham
const nar=()=>innerWidth<=480||innerWidth<=760&&innerHeight>440,phone=()=>Math.min(innerWidth,innerHeight)<500;
let R,cam,ctl,cur=null,map=null,dead=false,LS=[],V={m:""};
let soft=false;try{soft=sessionStorage.getItem("s8-soft")=="1"}catch(e){}
try{if(soft)throw 0;R=new THREE.WebGLRenderer({canvas:$("gl"),antialias:GQ.q>0||GQ.ph,powerPreference:"high-performance"})}catch(e){try{const c=$("gl").cloneNode();$("gl").replaceWith(c);R=new SoftRenderer(c);GFX.soft=GFX.lite=true;$("lite").hidden=false}catch(x){dead=true;console.error(x)}}
function sky(a,b){const c=document.createElement("canvas");c.width=4;c.height=256;const x=c.getContext("2d"),g=x.createLinearGradient(0,0,0,256);g.addColorStop(0,a);g.addColorStop(1,b);x.fillStyle=g;x.fillRect(0,0,4,256);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return t}
function lights(s,kind){
  const lab=kind=="lab",map=kind=="map",q=lab?12:96,h=new THREE.HemisphereLight(lab?0xe6eeff:map?0x9db4e0:0x6f8ad0,lab?0x6b5236:0x4a2c16,lab?.75:map?.8:.62),d=new THREE.DirectionalLight(lab?0xffe6c4:map?0xfff0d6:0xb4c8ff,lab?1.5:map?1.7:1.15);
  d.position.set(-.8*q,1.0*q,.75*q);s.add(h,d,d.target);s.userData.L=[h,d];if(map){s.userData.sun=d}else{d.castShadow=true;const z=lab||GFX.soft?1024:GFX.lite?2048:GFX.hi&&R.capabilities.maxTextureSize>=8192?6144:4096;d.shadow.mapSize.set(z,z);Object.assign(d.shadow.camera,{left:-q,right:q,top:q,bottom:-q,near:1,far:q*4});d.shadow.bias=-.0006;d.shadow.normalBias=lab?.02:.09}
  if(kind=="town"&&GFX.soft)for(const[x,y,z,p]of[[0,9,8,2],[-36,8,12,1.7],[36,8,12,1.7],[0,9,70,1.8],[10,12,-16,1.6]]){const l=new THREE.PointLight(0xff9438,p,46,1.5);l.position.set(x,y,z);s.add(l)}
  s.background=lab?sky("#060d1c","#16315a"):map?lin("#03060f"):lin("#0a1020");s.fog=kind=="town"?new THREE.Fog(lin("#141c30"),150,760):null;R.shadowMap.needsUpdate=true}
if(!dead){GFX.r=R;R.outputEncoding=THREE.sRGBEncoding;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.18;R.shadowMap.enabled=true;if(GFX.low){const k="shadowmap_pars_fragment",a="shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );";THREE.ShaderChunk[k]=THREE.ShaderChunk[k].replace(a,"vec2 sf=shadowCoord.xy*shadowMapSize-.5,si=floor(sf);sf-=si;si=(si+.5)/shadowMapSize;vec2 sx=vec2(1./shadowMapSize.x,0.),sy=vec2(0.,1./shadowMapSize.y);shadow=mix(mix(texture2DCompare(shadowMap,si,shadowCoord.z),texture2DCompare(shadowMap,si+sx,shadowCoord.z),sf.x),mix(texture2DCompare(shadowMap,si+sy,shadowCoord.z),texture2DCompare(shadowMap,si+sx+sy,shadowCoord.z),sf.x),sf.y);")}
  R.shadowMap.type=GFX.low?THREE.BasicShadowMap:THREE.PCFSoftShadowMap;R.shadowMap.autoUpdate=false;
  cam=new THREE.PerspectiveCamera(34,1,.5,1700);ctl=new THREE.OrbitControls(cam,R.domElement);ctl.enableDamping=true;ctl.dampingFactor=.08;ctl.addEventListener("start",()=>{ctl.autoRotate=false;tw=null})}
if(!dead&&!R.soft)$("gl").addEventListener("webglcontextlost",e=>{e.preventDefault();try{const o=JSON.parse(sessionStorage.getItem("s8-lost")||"[]").filter(t=>Date.now()-t<18e4);o.push(Date.now());sessionStorage.setItem("s8-lost",JSON.stringify(o));if(o.length>1&&GQ.q>0)GQ.save("0");else if(o.length>2)sessionStorage.setItem("s8-soft","1")}catch(x){}
  const re=()=>location.reload();if(document.hidden)document.addEventListener("visibilitychange",()=>document.hidden||re());else setTimeout(re,400)});
let loopKick=0,street=0,ratio=1,rMax=1;let gate=0;const R0=()=>phone()?GFX.lite?{map:1.4,town:1.3,lab:1.7}:{map:1.6,town:1.5,lab:1.8}:GFX.lite?{map:.85,town:.75,lab:1}:GFX.low?{map:1,town:.9,lab:1.25}:{map:2,town:2,lab:2};let RT=R0();
let busyQ=0;const lp=new (window.THREE?THREE.Vector3:Object)(),lq=new (window.THREE?THREE.Quaternion:Object)();
let tw=null,free={x:0,y:0,w:1,h:1};
function size(){const W=innerWidth,H=innerHeight,p=panel.hidden?null:panel.getBoundingClientRect(),side=p&&p.width<W*.9;free={x:0,y:56,w:side?W-p.width:W,h:(p&&!side?p.top:H)-56};const hp=$('hint').hidden?null:$('hint').getBoundingClientRect();if(hp){if(hp.width<W*.6){free.x=hp.right;free.w=W-hp.right}else free.h=hp.top-56}
  const r=$("read");r.style.width=Math.min(620,free.w-32)+"px";r.style.left=(free.w-Math.min(620,free.w-32))/2+"px";r.style.bottom=H-free.y-free.h+14+"px";if(!r.hidden)free.h-=r.offsetHeight+20;
  $("bar").style.maxWidth=free.w-32+"px";$("day").hidden=GFX.soft;$("bar").style.bottom=H-free.y-free.h+(side||!p?18:12)+"px";
  if(dead)return;rMax=Math.min(devicePixelRatio,phone()?GFX.hi?2:1.8:GFX.lite?1:GFX.low?1.25:2);if(GFX.hi&&W>=760)rMax=Math.max(1.5,rMax);ratio=window.FIXQ||Math.min(RT[cur?cur.kind:"map"]||1,rMax);R.setPixelRatio(ratio);R.setSize(W,H,false);lp.set(1e9,0,0);cam.aspect=W/H;cam.setViewOffset(W,H,W/2-(free.x+free.w/2),H/2-(free.y+free.h/2),W,H)}
// kamerani bo'sh joyga sig'diradi
function pose(f,w,d,az,el,pad=1.06){const k=2*Math.tan(cam.fov/2*Math.PI/180)/innerHeight,D=Math.max(w/(k*free.w),d/(k*free.h))*pad;return{t:f.clone(),p:new THREE.Vector3(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el)).multiplyScalar(D).add(f),D}}
function go(P,ms,cb){tw=null;if(calm||!ms){cam.position.copy(P.p);ctl.target.copy(P.t);ctl.update();cb&&cb();return}tw={a:cam.position.clone(),b:ctl.target.clone(),P,s:performance.now(),ms,cb}}
function limits(P,kind){if(cur.scene.fog){cur.scene.fog.near=P.D*1.05;cur.scene.fog.far=P.D+620}ctl.enabled=true;ctl.rotateSpeed=1;ctl.enableZoom=true;ctl.minDistance=kind=="map"?GR+8:P.D*(kind=="town"?.22:.4);ctl.maxDistance=P.D*1.35;ctl.maxPolarAngle=kind=="lab"?2.4:kind=="map"?2.7:1.53;ctl.minPolarAngle=kind=="town"?.4:.3;ctl.enablePan=false;ctl.autoRotate=kind!="lab"&&kind!="moon"&&!calm&&!(kind=="town"&&GFX.lite);ctl.autoRotateSpeed=kind=="map"?.45:.3}
function free3(s){s&&s.traverse(o=>{o.isInstancedMesh&&o.dispose();o.geometry&&o.geometry.dispose();if(o.material&&!Array.isArray(o.material)){o.material.map&&o.material.map.dispose();o.material.dispose()}})}
function setScene(w,kind){if(cur&&cur!==map&&cur!==w&&cur.kind!='lab'){free3(cur.scene);cur.free&&cur.free()}const fresh=w.scene!==labScene&&w!==map||!w.scene.userData.lit;cur=w;cur.kind=kind;gate=performance.now()+2500;cam.fov=kind=='town'?42:34;if(fresh){lights(w.scene,kind);w.scene.userData.lit=1}size()}
const fade=(t,fn)=>{const f=$("fade");f.textContent=t;f.classList.add("on");setTimeout(async()=>{try{fn();if(cur&&cur.ready)await cur.ready}finally{requestAnimationFrame(()=>requestAnimationFrame(()=>f.classList.remove("on")))}},calm?30:320)};
// Oyga yaqin turib, orqada Yerni ko'rish
function mapPose2(){if(V.m!="moon")return mapPose();mapPose();const f=map.moon.position.clone(),n=f.clone().normalize(),q=map.moonR*map.slot.s*2.9,P=pose(f,q,q,Math.atan2(n.x,n.z)+.35,.16);return P}
function mapPose(){const o=map.slot,r=map.moonR*(o.s=nar()?.8:1);o.R=GR+r+2;// Oy yon tomonda ekrandan chiqib ketmaydigan masofa
  const hw=Math.tan(cam.fov/2*Math.PI/180)*free.w/innerHeight,P=pose(map.focus,Math.max(map.w,2*(o.R+r)*Math.sqrt(1+hw*hw)+1.6),map.d,0,0,1);P.p=onG(nar()?30:38,24).normalize().multiplyScalar(P.D);if(!map.still)map.moonAt();return P}

const townPose=()=>{const m=nar();return pose(cur.focus,m?124:cur.w,m?80:cur.d,V.d%2?-.2:.2,m?.27:.225)},labPose=()=>pose(new THREE.Vector3(0,.4,0),13,10.5,.32,.3);
// bo'sh joy o'zgarganda (burilish, panel balandligi) kamera qaragan tomonini saqlab, masofani moslaydi
function refit(ms=0){size();if(dead||!cur||street)return;if(V.m=="map"||V.m=="moon"){const P=mapPose2();limits(P,V.m);return go(P,0)}const lab=V.m=="lesson",P=lab?labPose():townPose(),d=cam.position.clone().sub(ctl.target).normalize();limits(P,lab?"lab":"town");if(!lab)cur.P=P;go({t:P.t,D:P.D,p:d.multiplyScalar(P.D).add(P.t)},ms)}
let tall="";function sheet(c){if(tall===c)return;panel.classList.remove("test","big");if(c)panel.classList.add(c);tall=c;if(nar())refit()}
const v3=new (window.THREE?THREE.Vector3:Object)();
function labels(){const L=$("labels");L.innerHTML="";LS=[];if(dead)return;
  const add=(html,cls,pos,h)=>{const b=document.createElement("button");b.innerHTML=html;b.className=cls;b.onclick=()=>{location.hash=h};L.append(b);LS.push({b,pos})};
  if(V.m=="map"){DATA.forEach((d,i)=>add(`${E(d.n)}<small>${E(d.cont)}</small>`,arkWon(d)?"done":"",map.tags[i],d.id));add("Oy<small>Barcha fanlar sinovi</small>",oyWon()?"done":"ex",map.moon.position,"oy");LS[8].oy=1;LS[8].b.classList.add("oyl")}
  if(V.m=="town"){const d=DATA[V.d];cur.list.forEach((o,i)=>add(i<NT10?`<b>${i+1}</b><span>${E(d.topics[i].t)}</span>`:"Saroy: imtihon",i<NT10?"t "+(done(d.id+"-"+(i+1))?"done":""):"ex",o.pos.clone().setY(o.top),d.id+(i<NT10?"-"+(i+1):"-imtihon")));$("labels").querySelectorAll(".t").forEach((b,i)=>b.setAttribute("aria-label",(i+1)+"-mavzu: "+d.topics[i].t))}
}
// Oy Yer ortida qolganmi
const behind=p=>{const c=cam.position,d=p.clone().sub(c),L=d.length();d.divideScalar(L);const t=-c.dot(d);return t>0&&t<L&&c.clone().addScaledVector(d,t).length()<GR*1.02};
function place(){const A=[];if(V.m=="map"){const D=v3.copy(map.moon.position).sub(cam.position).dot(cam.getWorldDirection(new THREE.Vector3()));map.slot.r=map.moonR*map.slot.s*innerHeight/(2*Math.tan(cam.fov/2*Math.PI/180)*Math.max(1,D))}for(const l of LS){v3.copy(l.pos).project(cam);if(!l.w){l.w=l.b.offsetWidth;l.h=l.b.offsetHeight}const w=l.w,h=l.h;let x=(v3.x+1)/2*innerWidth-w/2,y=(1-v3.y)/2*innerHeight-(V.m=="town"?h:l.oy?-map.slot.r-3:h/2);if(l.oy)y=Math.min(y,free.y+free.h-h-6);const vis=(V.m!='map'||(l.oy?map.moon.visible&&!behind(l.pos):l.pos.dot(cam.position)>GR*GR*1.12))&&v3.z<1&&x>free.x-w/2&&x<free.x+free.w-w/2&&y>30&&y<free.y+free.h-h/2;A.push({l,x:Math.max(free.x+6,Math.min(free.x+free.w-w-6,x)),y,w,h,vis})}
  const S=A.filter(a=>a.vis&&!a.l.oy).sort((a,b)=>b.y-a.y);S.forEach((a,i)=>{for(let k=0,n=0;k<i&&n<40;k++){const b=S[k];if(Math.abs((a.x+a.w/2)-(b.x+b.w/2))<(a.w+b.w)/2+4&&a.y+a.h+4>b.y&&a.y<b.y+b.h+4){a.y=b.y-a.h-5;k=-1;n++}}
    // tepada joy qolmasa, yonidagi eng yaqin bo'sh joyga suriladi
    if(a.y<60){const x0=a.x,hit=(x,y)=>S.slice(0,i).some(b=>x<b.x+b.w+4&&x+a.w+4>b.x&&y<b.y+b.h+4&&y+a.h+4>b.y);a.y=60;let q=1e9;for(let dy=0;dy<6;dy++)for(let dx=-9;dx<10;dx++){const x=x0+dx*17,y=60+dy*17,c=Math.abs(dx)+dy*1.5;if(c<q&&x>=free.x+6&&x+a.w<=free.x+free.w-6&&!hit(x,y)){q=c;a.x=x;a.y=y}}}});
  A.forEach(a=>{const y=Math.max(60,a.y);a.l.b.style.transform=`translate(${a.x.toFixed(1)}px,${y.toFixed(1)}px)`;a.l.b.style.visibility=a.vis?"":"hidden"})}

// binoni bosib kirish
let dn=null;if(!dead){const ray=new THREE.Raycaster(),hit=e=>{const m=new THREE.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2);ray.setFromCamera(m,cam);
    if(V.m=="town"){const h=ray.intersectObjects(cur.list.map(o=>o.m))[0];if(h){const i=cur.list.findIndex(o=>o.m==h.object);return DATA[V.d].id+(i<NT10?"-"+(i+1):"-imtihon")}}
    if(V.m=="map"){const p=new THREE.Vector3();if(ray.ray.intersectsSphere(new THREE.Sphere(map.moon.position,map.moonR*map.slot.s*1.15))&&map.moon.visible&&!behind(map.moon.position))return"oy";if(ray.ray.intersectSphere(new THREE.Sphere(new THREE.Vector3(),GR+.4),p)){let k=-1,q=3.2;map.spots.forEach((s,i)=>{const d=s.distanceTo(p);if(d<q){q=d;k=i}});if(k>=0)return DATA[k].id}}};
  const np=new Set();$("gl").addEventListener("pointerdown",e=>{np.add(e.pointerId);dn=np.size>1?null:[e.clientX,e.clientY]});$("gl").addEventListener("pointercancel",e=>{np.delete(e.pointerId);dn=null});$("gl").addEventListener("pointerup",e=>{np.delete(e.pointerId);if(dn&&Math.hypot(e.clientX-dn[0],e.clientY-dn[1])<(e.pointerType=="touch"?13:7)){const h=hit(e);if(h)location.hash=h}dn=null})}

// ---- yo'naltirish ----
function parse(){const h=location.hash.slice(1);if(h=="oy")return{m:"moon"};for(let i=0;i<8;i++){const d=DATA[i];if(h==d.id)return{m:"town",d:i};if(h==d.id+"-imtihon")return{m:"exam",d:i};const t=h.startsWith(d.id+"-")?+h.slice(d.id.length+1):0;if(t>=1&&t<=NT10)return{m:"lesson",d:i,t:t-1}}return{m:"map"}}
function route(first){clearInterval(tm);const N=parse(),O=V,d=DATA[N.d];if($("dlg").open)$("dlg").close();
  const show=()=>{V={...N,tab:0};$("back").hidden=V.m=="map";$("hint").hidden=V.m!="map";$("read").hidden=V.m!="lesson";$("bar").hidden=V.m!="town"||dead;panel.hidden=V.m=="map";panel.className=V.m=="town"?"town":"";
    $("ttl").innerHTML=V.m=="map"?"Xorazmiy vorislari1":V.m=="moon"?"Oy imtihoni":`<span class="kg">${E(d.k)}</span><span class="fn">${E(d.n)}</span>`;tall="";
    if(V.m=="town")town();if(V.m=="lesson")startLesson();if(V.m=="exam"||V.m=="moon")examIntro();
    if(V.m=="map")hero();if(V.m=="map"&&dead){panel.hidden=false;panel.innerHTML=`<div class="in"><h2>3D ochilmadi</h2><p>Brauzeringiz juda eski ko‘rinadi, yangilab ko‘ring. Darslar va testlar “Yo‘lnoma” orqali ishlaydi.</p></div>`}
    size();if(dead)return;
    if(V.m=="map"||V.m=="moon"){if(!map)map=buildMap();map.still=0;setScene(map,"map");const P=mapPose2();map.still=V.m=="moon";limits(P,V.m);go(P,0)}
    else if(V.m=="lesson"){setScene({scene:labScene,tick:t=>labTick&&labTick(t)},"lab");drawLab();const P=labPose();limits(P,"lab");go(P,0)}
    else{if(cur?.kind!="town"||cur.ix!=V.d){const w=buildTown(V.d);w.ix=V.d;setScene(w,"town")}const P=townPose();street=0;walkT();sun();limits(P,"town");cur.P=P;go(calm||first?P:{...P},0);if(!calm&&O.m!="exam"){const c=cam.position.clone();cam.position.copy(P.t).add(new THREE.Vector3(0,26,P.D*.7));go({...P,p:c},2200)}if(V.m=="exam")ctl.autoRotate=!calm&&!GFX.lite}
    labels()};
  const text=N.m=="map"?"Xarita ochilmoqda…":N.m=="moon"?"Oyga uchilmoqda…":N.m=="lesson"?d.topics[N.t].t:d.k;
  if(!dead&&O.m=="map"&&N.m=="town"&&!calm){$("labels").innerHTML="";LS=[];const n=map.spots[N.d].clone().normalize();$('hint').hidden=true;go({t:new THREE.Vector3(),p:n.multiplyScalar(GR+11),arc:1},1300);setTimeout(()=>{tw=null;fade(text,show)},1050)}
  else if((O.m=="town"&&N.m=="exam"||O.m=="exam"&&N.m=="town")&&O.d==N.d)show();else fade(text,show)}
const labScene=dead?null:new THREE.Scene(),labG=dead?null:new THREE.Group();if(!dead)labScene.add(labG);let labTick=null;

// ---- bosh sahifa ----
function hero(){$("subs").innerHTML=DATA.map(d=>`<button data-h="${d.id}" class="${arkWon(d)?"won":""}"><span>${E(d.n)}</span><small><i>${E(d.cont)} · </i>${cnt(d)}/10</small></button>`).join("")+`<button data-h="oy" class="oy ${oyWon()?"won":""}"><span>Oy<i>: barcha fanlar sinovi</i></span><small>${st.m?st.m+"/40":"40 savol"}</small></button>`}
$("subs").onclick=e=>{const b=e.target.closest("[data-h]");if(b)location.hash=b.dataset.h};
// ---- shaharcha paneli ----
function town(){const d=DATA[V.d];panel.innerHTML=`<div class="in"><h2>${E(d.n)}</h2><p class="sub">${E(d.o)}</p><div class="list">${d.topics.map((t,i)=>{const k=d.id+"-"+(i+1),g=got(k);return`<button data-h="${k}" class="${done(k)?"ok":""}"><span><b>${i+1}.</b> ${E(t.t)}</span><small>${done(k)?"Bajarildi":g.k||g.b?"Boshlangan":"Yangi"}</small></button>`}).join("")}<button class="boss" data-h="${d.id}-imtihon"><span>Saroy imtihoni</span><small>${st.e[d.id]!=null?"Eng yaxshi: "+st.e[d.id]+"/20":"20 savol, 15 daqiqa"}</small></button></div><p class="ex1" style="margin:16px 0 0"><b>${E(d.k)}</b>${E(d.h)}</p></div>`}
panel.addEventListener("click",e=>{const b=e.target.closest("[data-h]");if(b)location.hash=b.dataset.h});

// ---- dars ----
const QS={};let L,S;const T=()=>DATA[V.d].topics[V.t],K=()=>DATA[V.d].id+"-"+(V.t+1);
function startLesson(){L=LABS[T().lab](T().x);S={k:0,p:[],done:0};L.ctl.forEach(c=>S[c.id]=c.val);if(L.sent){S.p=[...L.sent[0].keys()];S.demo=1}Q=QS[K()]||null;V.s=0;lesson();readout()}
function readout(){$("read").textContent=uz(L.read(S))}
function drawLab(){if(dead)return;free3(labG);labG.clear();labG.position.set(0,0,0);const g=new THREE.Group();labTick=L.draw(g,S)||null;labG.add(g);R.shadowMap.needsUpdate=true}
function lesson(){const t=T();panel.innerHTML=`<div class="tabs" role="tablist">${["O‘rganish","Tajriba","Test"].map((n,i)=>`<button role="tab" id="tab${i}" aria-selected="${V.tab==i}">${n}</button>`).join("")}</div><div class="in" id="in"></div>`;
  for(let i=0;i<3;i++)$("tab"+i).onclick=()=>{V.tab=i;lesson();$("tab"+i).focus()};const I=$("in");sheet(V.tab==2?"test":"");
  // o'rganish: matn uchta kichik qadamga bo'lingan
  if(V.tab==0){const n=V.s||0,m=t.m[n];I.innerHTML=`<h2>${V.t+1}. ${E(t.t)}</h2><div class="steps" role="group" aria-label="Qadamlar">${[0,1,2].map(i=>`<button data-s="${i}" aria-pressed="${i==n}" aria-label="${i+1}-qadam: ${E(t.m[i][0])}">${i+1}</button>`).join("")}</div><h3>${E(m[0])}</h3>${n==0?`<p class="f">${E(t.f)}</p>`:""}<p>${E(m[1])}</p>${n==1?`<h3>Eslab qoling</h3><ul>${t.b.map(x=>`<li>${E(x)}</li>`).join("")}</ul>`:""}${n==2?t.e.map(x=>`<p class="ex1"><b>Misol</b>${E(x)}</p>`).join(""):""}<div class="stk"><button class="main" id="nx">${n<2?"Keyingi qadam":"Tajribaga o‘tish"}</button></div>${sage&&n==2?`<h3 style="margin-top:24px">Donishmanddan so‘rang</h3><form id="ask"><input id="askq" maxlength="300" placeholder="Shu mavzu bo‘yicha savol" aria-label="Savol"><button class="ghost">So‘rash</button></form><div id="ans" role="status"></div>`:""}`;
    const to=i=>{V.s=i;lesson();$("in").querySelector(`[data-s="${i}"]`).focus()};I.onclick=e=>{const b=e.target.closest("[data-s]");if(b)to(+b.dataset.s)};
    $("nx").onclick=()=>{if(n<2)to(n+1);else{V.tab=1;lesson()}};if(sage&&n==2)$("ask").onsubmit=ask}
  if(V.tab==1)practice(I);if(V.tab==2)quiz(I)}
async function ask(e){e.preventDefault();const q=$("askq").value.trim(),o=$("ans"),b=e.target.querySelector("button");if(!q)return;b.disabled=true;o.textContent="Donishmand o‘ylayapti…";const t=T(),d=DATA[V.d];
  try{const r=await sage([{role:"user",content:`Sen 8-sinf o'quvchisiga yordam beradigan sabrli ustozsan. Fan: ${d.n}. Mavzu: ${t.t}. Qoida: ${t.f}. O'zbek tilida (lotin), sodda, eng ko'pi 110 so'z, markdownsiz va LaTeXsiz javob ber. Tayyor javobdan oldin yechish yo'lini ko'rsat. Savol mavzudan tashqari bo'lsa, muloyimlik bilan mavzuga qaytar.\nO'quvchi savoli: ${q}`}],{onText:({text})=>{o.textContent=text}});o.textContent=r.text}
  catch(x){o.textContent=x?.code=="rate_limited"?"Hozir so‘rovlar ko‘p. Birozdan keyin qayta urinib ko‘ring.":"Javob olinmadi. Qayta urinib ko‘ring."}b.disabled=false}

let pool=[];function deal(){const n=L.sent[S.k].length;do{pool=shuf([...Array(n).keys()])}while(pool.every((v,i)=>v==i))}
function practice(I){const g=got(K());I.innerHTML=`<h2 class="hh">Amalda sinang</h2><div class="task"><b>Topshiriq</b><p>${U(L.task.t)}</p>${L.sent?"":`<button class="main" id="chk">Tekshirish</button>`}<div class="msg" id="msg" role="status">${g.k?"<span class='good'>Avval bajarilgan. Yana mashq qilishingiz mumkin.</span>":""}</div></div><div id="ct"></div><button class="ghost" id="tq">Testga o‘tish</button>`;$("tq").onclick=()=>{V.tab=2;lesson()};
  const C=$("ct");if(L.sent){if(S.demo){S.demo=0;S.p=[];deal();readout();drawLab()}return words(C)}
  C.innerHTML=L.ctl.map(c=>c.opts?`<div class="ctl"><span class="lb">${U(c.label)}</span><div class="seg">${c.opts.map((o,i)=>`<button data-c="${c.id}" data-i="${i}" aria-pressed="${S[c.id]==i}">${U(o)}</button>`).join("")}</div></div>`:`<div class="ctl"><label for="c-${c.id}"><span>${U(c.label)}</span><output id="o-${c.id}">${f1(S[c.id])+c.u}</output></label><input type="range" id="c-${c.id}" min="${c.min}" max="${c.max}" step="${c.step}" value="${S[c.id]}"></div>`).join("");
  let raf=0;const upd=()=>{$("msg").textContent="";readout();if(!raf)raf=requestAnimationFrame(()=>{raf=0;if(V.m=="lesson")drawLab()})};
  L.ctl.forEach(c=>{if(!c.opts)$("c-"+c.id).oninput=e=>{S[c.id]=+e.target.value;$("o-"+c.id).textContent=f1(S[c.id])+c.u;upd()}});
  C.onclick=e=>{const b=e.target.closest("[data-c]");if(!b)return;S[b.dataset.c]=+b.dataset.i;C.querySelectorAll(`[data-c="${b.dataset.c}"]`).forEach(x=>x.setAttribute("aria-pressed",x==b));upd()};
  $("chk").onclick=()=>won(L.task.ok(S))}
function won(ok){const m=$("msg"),n=!got(K()).k;m.className="msg "+(ok?"good":"bad");m.textContent=ok?"Barakalla, topshiriq bajarildi!"+(n?" +5 tanga":""):L.miss?`Hali emas. Noto‘g‘ri joylashgani: ${L.miss(S)} ta.`:"Hali emas. Pastdagi ko‘rsatkichlarni o‘zgartirib, yana tekshiring.";if(ok)put(()=>{st.a[K()]={...got(K()),k:1}})}
function words(C){const w=L.sent[S.k],end=S.p.length==w.length;C.innerHTML=`<div class="ctl"><span class="lb"><span>${S.k+1}-topshiriq</span><output>${S.p.length}/${w.length}</output></span><div class="seg">${pool.filter(i=>!S.p.includes(i)).map(i=>`<button data-w="${i}">${E(w[i][0])}</button>`).join("")}</div>${end?`<button class="main" id="nw" style="margin-top:8px">${S.k<L.sent.length-1?"Keyingisi":"Boshidan"}</button>`:""}</div>`;
  C.onclick=e=>{const b=e.target.closest("[data-w]");if(b){const i=+b.dataset.w,n=S.p.length;if(w[i][0]==w[n][0]){S.p.push(n);$("msg").textContent="";if(S.p.length==w.length){S.done=Math.max(S.done,S.k+1);if(L.task.ok(S))won(true)}words(C);readout();drawLab()}else{$("msg").className="msg bad";$("msg").textContent="Bu so‘zning navbati emas. Boshqasini tanlang."}}
    if(e.target.id=="nw"){S.k=(S.k+1)%L.sent.length;S.p=[];if(!S.k)S.done=0;deal();words(C);readout();drawLab()}}}

// ---- test ----
let Q=null,tm=0;const mk=q=>({q:q[0],r:q[1],o:shuf(q.slice(1,5)),x:q[5]});
const bar=(i,n)=>`<div class="meter" role="presentation"><i style="width:${i/n*100}%"></i></div>`;
function quiz(I){if(!Q)Q=QS[K()]={l:shuf(T().q).map(mk),i:0,s:0,p:null};const N=Q.l.length;
  if(Q.i>=N){const b=got(K()).b,n=Math.max(0,Q.s-b);if(Q.s>b)put(()=>{st.a[K()]={...got(K()),b:Q.s}});const fin=done(K()),p=Q.s/N;delete QS[K()];
    I.innerHTML=`<h2>Test yakunlandi</h2><p class="score">${Q.s}/${N}</p><p>${p==1?"Mukammal natija!":Q.s>=PASS?"Yaxshi natija. Yana bir urinishda hammasini topasiz.":"Qoidani takrorlab, qayta urinib ko‘ring."}${n?` +${n} tanga.`:""}</p><p>${fin?"Mavzu bajarildi.":Q.s>=PASS||got(K()).b>=PASS?"Mavzu bajarilishi uchun tajriba topshirig‘ini ham bajaring.":`Mavzu bajarilishi uchun kamida ${PASS} ta to‘g‘ri javob kerak.`}</p><div class="row">${V.t<NT10-1?`<button class="main" data-h="${DATA[V.d].id}-${V.t+2}">Keyingi mavzu</button>`:`<button class="main" data-h="${DATA[V.d].id}-imtihon">Saroy imtihoni</button>`}<button class="ghost" id="re">Qayta ishlash</button></div>`;$("re").onclick=()=>{Q=null;quiz(I)};return}
  const q=Q.l[Q.i],p=Q.p;I.innerHTML=`<p class="sub two"><span>${Q.i+1}-savol, jami ${N} ta</span><span>To‘g‘ri: ${Q.s}</span></p>${bar(Q.i+(p!=null),N)}<p class="q">${E(q.q)}</p>${q.o.map((o,i)=>`<button class="opt ${p!=null?(o==q.r?"y":i==p?"n":""):""}" data-o="${i}" ${p!=null?"disabled":""}>${E(o)}</button>`).join("")}<div role="status">${p!=null?`<p class="msg ${q.o[p]==q.r?"good":"bad"}">${q.o[p]==q.r?"To‘g‘ri!":"Noto‘g‘ri. To‘g‘ri javob: "+E(q.r)}</p><p>${E(q.x)}</p>`:""}</div>${p!=null?`<div class="stk"><button class="main" id="nq">${Q.i<N-1?"Keyingi savol":"Natijani ko‘rish"}</button></div>`:""}`;
  I.onclick=e=>{const b=e.target.closest("[data-o]");if(b&&Q.p==null){Q.p=+b.dataset.o;if(q.o[Q.p]==q.r)Q.s++;keep();quiz(I);$("nq").focus();$("nq").scrollIntoView({block:"nearest"})}else if(e.target.id=="nq"){Q.i++;Q.p=null;quiz(I);keep();I.scrollTop=0}}}

// ---- imtihonlar: Ark (bitta fan) va Oy (barcha fanlar) ----
let X;
// chala test va imtihon saqlanadi: telefon sahifani yopib yuborsa ham davom ettirish mumkin
const keep=()=>{try{localStorage.setItem("s8-run",JSON.stringify({x:X&&!X.f?X:null,q:QS,t:Date.now()}))}catch(e){}};
try{const r=JSON.parse(localStorage.getItem("s8-run"));if(r&&Date.now()-r.t<864e5){Object.assign(QS,r.q);if(r.x&&r.x.e>Date.now())X=r.x}}catch(e){}
const oy=()=>V.m=="moon",xid=()=>oy()?"oy":DATA[V.d].id,xc=()=>oy()?EX.oy:EX.ark,xb=()=>oy()?st.m||null:st.e[xid()],xback=()=>oy()?"":DATA[V.d].id;
const live=()=>X&&!X.f&&X.id==xid()&&X.e>Date.now();
function draw(){const pick=(d,t,i)=>({...mk(shuf(t.q)[0]),d,t:i});
  if(oy())return shuf(DATA.flatMap((d,k)=>shuf(d.topics.map((t,i)=>[t,i])).slice(0,5).map(([t,i])=>pick(k,t,i))));
  return shuf(DATA[V.d].topics.flatMap((t,i)=>shuf(t.q).slice(0,2).map(q=>({...mk(q),d:V.d,t:i}))))}
function examIntro(){sheet("");const c=xc(),d=DATA[V.d],b=xb();panel.innerHTML=`<div class="in"><h2>${oy()?"Oy imtihoni":"Saroy imtihoni"}</h2><p class="sub">${oy()?"Barcha 8 fandan bitta katta sinov":E(d.n)}</p><p>${oy()?`Sakkiz saltanatning har biridan 5 tadan, jami ${c.n} ta savol. Vaqt ${c.min} daqiqa.`:`Shu saltanatning 10 ta mavzusidan 2 tadan, jami ${c.n} ta savol. Vaqt ${c.min} daqiqa.`} Savollar har safar yangidan tanlanadi, javoblar oxirida tekshiriladi.</p><p>${oy()?`Kamida ${c.ok} ta to‘g‘ri javob bersangiz, Oy oltin belgi oladi.`:`${c.ok} va undan ko‘p to‘g‘ri javob bilan saltanat fath etiladi.`}</p>${b!=null?`<p><b>Eng yaxshi natijangiz: ${b}/${c.n}</b></p>`:""}<div class="row">${live()?`<button class="main" id="ct2">Davom ettirish</button><button class="ghost" id="go">Yangidan boshlash</button>`:`<button class="main" id="go">Boshlash</button>`}<button class="ghost" data-h="${xback()}">${oy()?"Xaritaga qaytish":"Shaharga qaytish"}</button></div></div>`;
  $("go").onclick=()=>{const l=draw();X={id:xid(),l,a:Array(l.length).fill(null),i:0,e:Date.now()+c.min*6e4};keep();tick();exam()};if($("ct2"))$("ct2").onclick=()=>{tick();exam()}}
const clk=()=>{const s=Math.max(0,Math.ceil((X.e-Date.now())/1000));return`${s/60|0}:${String(s%60).padStart(2,"0")}`};
function tick(){clearInterval(tm);tm=setInterval(()=>{const c=$("clk");if(c)c.textContent=clk();if(X.e<=Date.now())examEnd()},250)}
function exam(foc){sheet("big");const q=X.l[X.i],n=X.l.length;panel.innerHTML=`<div class="in"><p class="sub two"><span>${X.i+1}-savol, jami ${n} ta${oy()?" · "+E(DATA[q.d].n):""}</span><b id="clk" aria-label="Qolgan vaqt">${clk()}</b></p><p class="q">${E(q.q)}</p>${q.o.map((o,i)=>`<button class="opt ${X.a[X.i]===i?"sel":""}" data-o="${i}" aria-pressed="${X.a[X.i]===i}">${E(o)}</button>`).join("")}<div class="row stk"><button class="ghost" id="pv" ${X.i?"":"disabled"}>Oldingi</button>${X.i<n-1?`<button class="main" id="nq">Keyingi</button>`:`<button class="main" id="fin">Yakunlash</button>`}</div><p class="sub" style="margin:16px 0 6px">Javob berildi: ${X.a.filter(a=>a!=null).length}/${n}</p><div class="nums">${X.a.map((a,i)=>`<button data-n="${i}" class="${a!=null?"has":""}" ${i==X.i?'aria-current="true"':""} aria-label="${i+1}-savol${a!=null?", javob berilgan":""}">${i+1}</button>`).join("")}</div>${X.i<n-1?`<button class="ghost" id="fin" style="margin-top:14px">Imtihonni yakunlash</button>`:""}</div>`;
  const to=i=>{X.i=i;keep();exam()};panel.querySelectorAll(".opt").forEach(b=>b.onclick=()=>{X.a[X.i]=+b.dataset.o;keep();exam(+b.dataset.o)});panel.querySelectorAll("[data-n]").forEach(b=>b.onclick=()=>to(+b.dataset.n));$("pv").onclick=()=>to(X.i-1);if($("nq"))$("nq").onclick=()=>to(X.i+1);if(foc!=null)panel.querySelector(`[data-o="${foc}"]`).focus({preventScroll:true});
  $("fin").onclick=()=>{const k=X.a.filter(a=>a==null).length;if(k&&!X.sure){X.sure=1;$("fin").textContent=`${k} ta savol javobsiz. Baribir yakunlash`;return}examEnd()}}
function examEnd(){clearInterval(tm);if(X.f)return;X.f=1;keep();const c=xc(),W=[],G={};let s=0;X.l.forEach((q,i)=>{const ok=X.a[i]!=null&&q.o[X.a[i]]==q.r,k=oy()?q.d:q.t;G[k]=G[k]||[0,0];G[k][1]++;ok?(s++,G[k][0]++):W.push([q,X.a[i]])});
  if(xb()==null||s>xb())put(()=>{if(oy())st.m=s;else st.e[xid()]=s});labels();const w=s>=c.ok;
  panel.innerHTML=`<div class="in"><h2>${w?oy()?"Oy zabt etildi!":"Saltanat fath etildi!":"Imtihon yakunlandi"}</h2><p class="score">${s}/${c.n}</p><p>${w?oy()?"Siz barcha sakkiz fanni bilasiz. Oy oltin rangda belgilandi.":E(DATA[V.d].k)+" Yer sharida oltin rangda belgilandi.":`${oy()?"Oyni zabt etish":"Fath"} uchun ${c.ok} ta to‘g‘ri javob kerak. Quyidagi mavzularni takrorlang.`}</p><h3>${oy()?"Fanlar bo‘yicha":"Mavzular bo‘yicha"}</h3><div class="res">${Object.keys(G).map(k=>`<button data-h="${oy()?DATA[k].id:DATA[V.d].id+"-"+(+k+1)}"><span>${oy()?E(DATA[k].n):+k+1+". "+E(DATA[V.d].topics[k].t)}</span><b class="${G[k][0]==G[k][1]?"good":G[k][0]?"":"bad"}">${G[k][0]}/${G[k][1]}</b></button>`).join("")}</div>${W.length?"<h3>Xatolar ustida ishlash</h3>":""}${W.map(([q,a])=>`<div class="ex1"><b>${E(q.q)}</b>${a!=null?`<span class="bad">Siz: ${E(q.o[a])}</span><br>`:`<span class="bad">Javob berilmagan</span><br>`}<span class="good">To‘g‘ri: ${E(q.r)}</span><br>${E(q.x)}<br><button class="ghost" style="background:var(--bg);margin-top:8px" data-h="${DATA[q.d].id}-${q.t+1}">${oy()?E(DATA[q.d].n)+": ":""}${E(DATA[q.d].topics[q.t].t)}</button></div>`).join("")}<div class="row"><button class="main" id="ag">Qayta topshirish</button><button class="ghost" data-h="${xback()}">${oy()?"Xaritaga qaytish":"Shaharga qaytish"}</button></div></div>`;$("ag").onclick=examIntro}

// ---- yo'lnoma ----
function book(){const c=coins(),r=RANK.filter(x=>x[0]<=c).pop(),n=RANK.find(x=>x[0]>c),f=$("find").value.toLowerCase().replace(/['`ʻʼ]/g,"‘").replace(/’/g,"‘");
  $("rank").innerHTML=`Unvoningiz: <b>${r[1]}</b>. ${n?`“${n[1]}” unvonigacha ${n[0]-c} tanga qoldi.`:"Siz eng yuqori unvondasiz."}`;$("mt").style.width=c/MAX*100+"%";
  $("cols").innerHTML=DATA.map(d=>{const l=d.topics.map((t,i)=>[t,i]).filter(([t])=>!f||(t.t+" "+d.n).toLowerCase().replace(/’/g,"‘").includes(f));return l.length?`<section><h3>${E(d.n)}</h3>${l.map(([t,i])=>`<button data-h="${d.id}-${i+1}"><span>${i+1}. ${E(t.t)}</span><span class="good">${done(d.id+"-"+(i+1))?"bajarildi":""}</span></button>`).join("")}</section>`:""}).join("")||"<p>Bunday mavzu topilmadi. Boshqa so‘z bilan qidiring.</p>"}
$("book").onclick=()=>{$("find").value="";book();$("dlg").showModal()};$("find").oninput=book;$("dx").onclick=()=>$("dlg").close();$("dlg").onclick=e=>{const b=e.target.closest("[data-h]");if(b){$("dlg").close();location.hash=b.dataset.h}else if(e.target==$("dlg"))$("dlg").close()};
$("back").onclick=()=>{location.hash=V.m=="town"||V.m=="moon"?"":DATA[V.d].id};

// yaqinlashtirish, butun shahar, kunduz va tun
const dolly=k=>{if(street||!cur.P)return;const d=cam.position.clone().sub(ctl.target),L=Math.max(ctl.minDistance,Math.min(ctl.maxDistance,d.length()*k));ctl.autoRotate=false;go({t:ctl.target.clone(),p:d.setLength(L).add(ctl.target)},350)};
$("zi").onclick=()=>dolly(.72);$("zo").onclick=()=>dolly(1.38);const walkT=()=>$("walk").innerHTML=street?"Tepadan<i> ko‘rish</i>":"Ko‘cha<i>ga tushish</i>";$("all").onclick=()=>{if(!cur.P)return;street=0;walkT();limits(cur.P,"town");go({...cur.P,p:cur.P.p.clone()},900)};
let day=0;try{day=+localStorage.getItem("s8-day")||0}catch(e){}
function sun(){$("day").textContent=day?"Tun":"Kunduz";if(cur&&cur.day){cur.day(day);R.shadowMap.needsUpdate=true;loopKick=1}}
$("day").onclick=()=>{day=day?0:1;try{localStorage.setItem("s8-day",day)}catch(e){}sun()};
// ko'chadan qarash: odam bo'yida turib atrofga va osmonga qarash
$("walk").onclick=()=>{if(V.m!="town"||!cur.P)return;street=!street;walkT();
  if(street){const p=new THREE.Vector3(0,2.3,66),a=cur.moon.x>0?-.05:.05,d=new THREE.Vector3(a,.2,-1).normalize();ctl.autoRotate=false;ctl.enabled=false;go({p,t:p.clone().add(d)},1800,()=>{ctl.enabled=true;ctl.minDistance=ctl.maxDistance=1;ctl.enableZoom=false;ctl.minPolarAngle=1.1;ctl.maxPolarAngle=2.9;ctl.rotateSpeed=-.45})}
  else{limits(cur.P,"town");go({...cur.P,p:cur.P.p.clone()},1800)}};
addEventListener("hashchange",()=>route());
let rz=0,rw=innerWidth;addEventListener("resize",()=>{clearTimeout(rz);rz=setTimeout(()=>{LS.forEach(l=>l.w=0);const w=innerWidth;if(w!=rw||V.m=="map"||V.m=="moon"){rw=w;RT=R0();refit()}else size()},120)});
// grafika darajasini almashtirish: kerakli suratlar yuklanadi va sahna qayta quriladi

function gqShow(){document.querySelectorAll(".gq button").forEach(b=>b.setAttribute("aria-pressed",b.closest("#gh")?b.dataset.q==GQ.q:b.dataset.q===(GQ.auto?"":String(GQ.q))));const none=R&&R.soft||dead;document.querySelectorAll(".gb").forEach(b=>b.hidden=none);$("gn").textContent=none?"":"Hozir: "+["oddiy","o‘rta","kuchli"][GQ.q]+". Qotib qolsa, “Oddiy”ni tanlang."}
async function setQ(q){if(busyQ||q==GQ.q||dead||R.soft)return gqShow();busyQ=1;const f=$("fade");f.textContent="Grafika moslashtirilmoqda…";f.classList.add("on");
  try{const nf=GQ.files(q).filter(x=>!GQ.files(GQ.q).includes(x));if(nf.length)await GQ.load(nf);GQ.guard(q);GQ.q=q;GFX.low=q<2;GFX.lite=!q;GFX.hi=q>1;RT=R0();
    const old=cur,oldMap=map;for(const k in PIC){PIC[k].dispose();delete PIC[k]}WAIT.length=0;for(const k in B.mats||{}){const m=B.mats[k];m.map&&m.map.dispose();m.dispose()}B.mats=null;map=null;if(oldMap)free3(oldMap.scene);labScene.userData.lit=0;labScene.children.filter(o=>o.isLight||o.isObject3D&&o!==labG).forEach(o=>labScene.remove(o));
    if(V.m=="lesson"){cur=null;setScene({scene:labScene,tick:t=>labTick&&labTick(t)},"lab");drawLab()}
    else{if(old&&old!==oldMap){free3(old.scene);old.free&&old.free()}cur=null;if(V.m=="map"||V.m=="moon"){map=buildMap();map.still=0;setScene(map,"map");const P=mapPose2();map.still=V.m=="moon";limits(P,V.m);go(P,0)}else{const w=buildTown(V.d);w.ix=V.d;setScene(w,"town");const P=townPose();street=0;walkT();sun();limits(P,"town");cur.P=P;go(P,0)}labels();if(cur.ready)await cur.ready}
  }catch(e){console.error(e)}busyQ=0;gqShow();gate=performance.now()+2500;f.classList.remove("on")}
document.querySelectorAll(".gq").forEach(g=>g.onclick=e=>{const b=e.target.closest("[data-q]");if(!b)return;const v=b.dataset.q;GQ.auto=v==="";GQ.save(GQ.auto?null:v);$("dlg").close();setQ(GQ.auto?GQ.best:+v);gqShow()});gqShow();
route(1);
if(!dead)(function loop(n){requestAnimationFrame(loop);if(!cur||document.hidden)return;
  // yengil rejim: sekundiga 30 kadr yetadi, bo'sh vaqt sahifaga qoladi; dasturiy chizishda kamera turgan bo'lsa deyarli chizilmaydi
  if(GFX.lite&&n&&!window.FIXQ){const still=!tw&&cam.position.distanceToSquared(lp)<1e-6&&cam.quaternion.angleTo(lq)<2e-4;if(!loopKick&&n-(loop.q||0)<(R.soft&&still&&V.m!="lesson"&&!ctl.autoRotate?1500:28)){if(!tw)ctl.update();return}loopKick=0;loop.q=n;lp.copy(cam.position);lq.copy(cam.quaternion)}const t=(n||0)/1000;if(tw){const u=Math.min(1,(performance.now()-tw.s)/tw.ms),k=u*u*(3-2*u);if(tw.P.arc){const a=tw.a.clone().normalize(),b=tw.P.p.clone().normalize(),q=new THREE.Quaternion().setFromUnitVectors(a,b);cam.position.copy(a).applyQuaternion(new THREE.Quaternion().slerp(q,k)).multiplyScalar(tw.a.length()+(tw.P.p.length()-tw.a.length())*k)}else cam.position.lerpVectors(tw.a,tw.P.p,k);ctl.target.lerpVectors(tw.b,tw.P.t,k);cam.lookAt(ctl.target);if(u==1){const c=tw.cb;tw=null;c&&c()}}else ctl.update();
  if(cur.kind=="lab")NU.nk.value=0;cur.tick(calm?0:t,cam,ratio);if(cur.kind=="town"&&!street&&!tw){const y=cur.H(cam.position.x,cam.position.z)+3;if(cam.position.y<y)cam.position.y=y}if(cur.kind=="lab"&&!calm)R.shadowMap.needsUpdate=true;if(loop.r){loop.r=0;R.setPixelRatio(ratio)}R.render(cur.scene,cam);if(LS.length)place();
  // kadr sekinlashsa avval aniqlikni, yetmasa grafika darajasini tushiradi
  if(!R.soft&&!window.FIXQ&&n&&n>gate&&!busyQ){const dt=Math.min(500,n-(loop.p||n)),lo=GFX.lite?.45:GQ.auto?.55:.8,goal=GFX.lite?46:34;loop.p=n;if(dt>0){loop.s=(loop.s||0)+dt;loop.c=(loop.c||0)+1;if(loop.c>=30||loop.s>1500&&loop.c>=4){const a=loop.s/loop.c;loop.s=loop.c=0;
    if(a>goal){if((ratio<=lo+.01||a>130)&&GQ.q>0&&GQ.auto&&(loop.b=(loop.b||0)+1)>1){loop.b=0;GQ.best=GQ.q-1;try{localStorage.setItem("s8-gfx-max",GQ.best)}catch(e){}setQ(GQ.best)}else{const q=Math.max(lo,ratio*Math.max(.6,Math.sqrt(goal*.8/a)));if(q<ratio-.01){ratio=RT[cur.kind]=q;loop.r=1}}}
    else{loop.b=0;if(a<(GFX.lite?35:18.5)&&ratio<rMax&&(loop.d||0)<3){loop.d=(loop.d||0)+1;ratio=RT[cur.kind]=Math.min(rMax,ratio*1.12);loop.r=1}}}}}else loop.p=n})();
}
