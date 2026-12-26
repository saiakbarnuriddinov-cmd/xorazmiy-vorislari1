// Grafika darajasi: 0 oddiy, 1 o'rta, 2 kuchli. Fayllar ham darajaga qarab yuklanadi.
window.GQ=(()=>{let s=null,q=0,n="",ok=0;const ph=Math.min(screen.width,screen.height)<500&&matchMedia("(pointer:coarse)").matches;try{s=localStorage.getItem("s8-gfx")}catch(e){}
  try{const c=document.createElement("canvas");c.width=c.height=8;const g=c.getContext("webgl2")||c.getContext("webgl");if(g){ok=1;const x=g.getExtension("WEBGL_debug_renderer_info");n=String(g.getParameter(x?x.UNMASKED_RENDERER_WEBGL:g.RENDERER));const l=g.getExtension("WEBGL_lose_context");l&&l.loseContext()}}catch(e){}
  const k=navigator.hardwareConcurrency||4,m=navigator.deviceMemory||8;
  if(ok&&!/SwiftShader|llvmpipe|Basic Render/i.test(n)){if(/RTX|GTX 1[0-9]{3}|Radeon (RX|Pro)|Apple M\d|Arc\W+[AB]\d/i.test(n)&&k>=6&&m>=8)q=2;
    else if(k>=6&&m>=4&&/NVIDIA|GeForce|Quadro|Radeon|Iris|UHD Graphics 7|Arc|Apple|Adreno \(TM\) (6[5-9]|[78])\d|Mali-G(7[7-9]|[67]1\d)|Immortalis|Xclipse/i.test(n))q=1}
  try{const b=localStorage.getItem("s8-gfx-max");if(/^[012]$/.test(b||""))q=Math.min(q,+b)}catch(e){}
  if(ph)q=0; // telefonda yengil daraja yuqori aniqlikda chiziladi: tiniq, tez va xotirani to'ldirmaydi
  // oldingi ochilishda og'ir darajada brauzer yopilib qolgan bo'lsa, yengilidan boshlanadi
  try{if(+localStorage.getItem("s8-boot")>0){s="0";localStorage.setItem("s8-gfx","0")}}catch(e){}
  const set=/^[012]$/.test(s||""),a={q:set?+s:q,auto:!set,best:q,gpu:n,ph};
  const off=()=>{try{localStorage.removeItem("s8-boot")}catch(e){}};let bt=0;a.guard=v=>{clearTimeout(bt);off();if(v>0){try{localStorage.setItem("s8-boot",v)}catch(e){}bt=setTimeout(off,20000)}};a.guard(a.q);addEventListener("pagehide",off);document.addEventListener("visibilitychange",()=>document.hidden&&off());
  a.files=v=>v?["earth.js","sky.js",v>1&&!ph?"tex-h.js":"tex.js"]:["earth-s.js","sky-s.js","tex-s.js"];
  a.load=(L,go)=>Promise.all(L.map(f=>new Promise((y,z)=>{const e=document.createElement("script");e.src=f;e.async=false;e.onload=()=>{go&&go(1/L.length);y()};e.onerror=z;document.head.append(e)})));
  a.save=v=>{try{v===null?localStorage.removeItem("s8-gfx"):localStorage.setItem("s8-gfx",v)}catch(e){}};
  return a})();
GQ.load(["three.min.js","OrbitControls.js",...GQ.files(GQ.q),"uz.js","data.js","world.js","planet.js","town.js","labs.js","labs2.js","soft.js","app.js"],(()=>{let k=0;return d=>{k+=d;const f=document.getElementById("fade");if(k<.99)f.textContent="Saltanatlar yuklanmoqda… "+Math.round(k*100)+"%"}})()).catch(()=>{document.getElementById("fade").textContent="Fayllar yuklanmadi. Internetni tekshirib, sahifani yangilang."});
