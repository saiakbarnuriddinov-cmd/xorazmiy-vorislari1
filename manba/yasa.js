// Ochiq saytni yasaydi.  Ishlatish:  node yasa.js [https://manzil/] [ilova papkasi]
// Manzil berilsa: canonical, sitemap.xml, robots.txt va ulashish rasmlari to'liq havola bilan chiqadi.
// GOOGLE_KOD muhit o'zgaruvchisi: Google Search Console bergan tasdiqlash kodi.
const fs=require("fs"),path=require("path"),M=__dirname,OUT=path.join(M,"..","docs");
const BASE=(process.argv[2]||"").replace(/\/*$/,"/").replace(/^\/$/,""),APP=process.argv[3]||path.join(M,"ilova"),GK=process.env.GOOGLE_KOD||"";
const DATA=new Function(fs.readFileSync(APP+"/data.js","utf8")+";return DATA")();
const E=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const slug=s=>s.toLowerCase().replace(/[‘’']/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
const fan=(d,i)=>d.id=="matematika"?(i<5?"algebra":"geometriya"):d.id=="tarix"?"O‘zbekiston tarixi":d.n.toLowerCase();
const cut=(s,n)=>{if(s.length<=n)return s;const c=s.slice(0,n),k=Math.max(c.lastIndexOf(". "),c.lastIndexOf("? "));return k>n*.5?c.slice(0,k+1):c.slice(0,c.lastIndexOf(" ")).replace(/[,;:—–\s]+$/,"")+"…"};
const W=(f,s)=>{f=path.join(OUT,f);fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,s)};
// variantlar tartibi: savol matniga qarab aralashadi, har yasashda bir xil chiqadi
const ara=(q)=>{let h=2166136261;for(const c of q[0]+q[1])h=Math.imul(h^c.codePointAt(0),16777619)>>>0;const a=q.slice(1,5);for(let i=3;i>0;i--){h=Math.imul(h^h>>>13,1540483477)>>>0;const j=(h>>>8)%(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const NOM="Xorazmiy vorislari1",urls=[],bugun=new Date().toISOString().slice(0,10);
const FONT=`<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=El+Messiri:wght@600;700&family=Mulish:wght@400;600;700;800&display=swap" rel="stylesheet">`;
// umumiy bosh qism: sarlavha, tavsif, ulashish rasmi
const meta=(up,url,title,desc,img,ld)=>`<title>${E(title)}</title>
<meta name="description" content="${E(desc)}">
${BASE?`<link rel="canonical" href="${BASE+url}">\n<meta property="og:url" content="${BASE+url}">\n<meta property="og:image" content="${BASE+img}">\n`:""}<meta property="og:type" content="${url?"article":"website"}"><meta property="og:site_name" content="${NOM}"><meta property="og:locale" content="uz_UZ">
<meta property="og:title" content="${E(title)}"><meta property="og:description" content="${E(desc)}"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${up}favicon.ico" sizes="48x48"><link rel="icon" href="${up}belgi.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="${up}belgi-192.png"><link rel="manifest" href="${up}manifest.webmanifest"><meta name="theme-color" content="#0d1a30">
${ld?`<script type="application/ld+json">${JSON.stringify(ld).replace(/</g,"\\u003c")}</script>`:""}`;
const crumbLD=(L)=>({"@type":"BreadcrumbList",itemListElement:L.map(([n,u],i)=>({"@type":"ListItem",position:i+1,name:n,...(BASE&&u!=null?{item:BASE+u}:{})}))});
const page=(url,o)=>{const up=o.up??"../".repeat(url.split("/").length-1);if(!o.no)urls.push(url);
  W(url.endsWith(".html")?url:url+"index.html",`<!DOCTYPE html>
<html lang="uz"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
${meta(up,url,o.title,o.desc,o.img,o.ld)}
${o.no?'<meta name="robots" content="noindex">':""}${FONT}
<link rel="stylesheet" href="${up}sahifa.css"></head><body>
<header class="top"><div class="w"><a class="logo" href="${up||"./"}">${NOM}</a><nav aria-label="Asosiy"><a href="${up}darslar/">Barcha darslar</a></nav></div></header>
${o.body(up)}
<footer><div class="w"><nav aria-label="Fanlar">${DATA.map(d=>`<a href="${up}${d.id}/">${E(d.n)}</a>`).join("")}<a href="${up}#oy">Oy imtihoni</a></nav>
<p>${NOM} — 8-sinf fanlari uchun bepul 3D mashq sayti. Bu rasmiy darslik emas, maktab darsiga qo‘shimcha. Natijalar faqat sizning qurilmangizda saqlanadi, ro‘yxatdan o‘tish kerak emas.</p></div></footer>
</body></html>
`)};

// ---- mavzu sahifalari ----
const say=[0,0,0,0],topicURL=(d,t)=>`${d.id}/${slug(t.t)}/`;
DATA.forEach(d=>d.topics.forEach((t,i)=>{const F=fan(d,i),u=topicURL(d,t),im=`rasm/${d.id}-${i+1}.jpg`,p=d.topics[i-1],n=d.topics[i+1];
  const title=[`${t.t}: 8-sinf ${F}, misollar va 3D tajriba`,`${t.t}: 8-sinf ${F}, 3D dars`,`${t.t}: 8-sinf ${F}`].find(x=>x.length<=62)||`${t.t}: 8-sinf`,desc=[`${t.t} mavzusi, 8-sinf ${F}${t.f?`: ${t.f}`:""}. ${t.m.map(m=>m[0].replace(/[?.:]$/,"")).join(", ")}. Misollar, yechimli savollar va 3D tajriba.`,`${t.t} mavzusi, 8-sinf ${F}. ${t.m.map(m=>m[0].replace(/[?.:]$/,"")).join(", ")}. Misollar, yechimli savollar va 3D tajriba.`,`${t.t} mavzusi, 8-sinf ${F}. Dars matni, misollar, yechimli savollar va 3D tajriba.`].find(x=>x.length<=165);
  const Q=[0,4,8,12].map(k=>t.q[k]).filter(Boolean);
  page(u,{title,desc,img:im,ld:{"@context":"https://schema.org","@graph":[{"@type":"LearningResource",name:t.t,description:desc,inLanguage:"uz",educationalLevel:"8-sinf",learningResourceType:"dars",teaches:t.t,about:d.n,isAccessibleForFree:true,...(BASE?{url:BASE+u,image:BASE+im}:{})},crumbLD([[NOM,""],[d.n,d.id+"/"],[t.t,u]])]},
  body:up=>`<div class="hero"><div class="w"><div class="tx"><nav class="crumb" aria-label="Yo‘l"><a href="${up}darslar/">Darslar</a><span>›</span><a href="${up}${d.id}/">${E(d.n)}</a></nav><h1>${E(t.t)}</h1><p class="lead">8-sinf ${E(F)}, ${i+1}-mavzu. Dars matni, misollar, yechimli savollar va 3D tajriba.</p><div class="acts"><a class="btn" href="${up}#${d.id}-${i+1}">3D darsni ochish</a></div></div><img class="pic" src="${up}${im}" width="960" height="504" alt="${E(t.t)}: 3D model" fetchpriority="high"></div></div>
<div class="w two"><main>${t.f?`<p class="f">${E(t.f)}</p>`:""}
${t.m.map(m=>`<h2>${E(m[0])}</h2><p>${E(m[1])}</p>`).join("\n")}
<h2>Eslab qoling</h2><ul>${t.b.map(x=>`<li>${E(x)}</li>`).join("")}</ul>
<h2>Misollar</h2>${t.e.map(x=>`<p class="mis">${E(x)}</p>`).join("")}
<h2>Savollar va yechimlar</h2><p class="dim">Avval o‘zingiz ishlang, keyin javobni oching. 15 savolli to‘liq test 3D darsda.</p>
${Q.map(q=>{const a=ara(q),k=a.indexOf(q[1]);say[k]++;return`<div class="sv"><p>${E(q[0])}</p><ol>${a.map(x=>`<li>${E(x)}</li>`).join("")}</ol><details><summary>Javob va yechim</summary><p><b>${"ABCD"[k]}. ${E(q[1])}</b>${q[5]?`<br>${E(q[5])}`:""}</p></details></div>`}).join("\n")}
<nav class="pn" aria-label="Qo‘shni mavzular">${p?`<a href="${up}${topicURL(d,p)}" rel="prev"><small>Oldingi mavzu</small>${E(p.t)}</a>`:""}${n?`<a href="${up}${topicURL(d,n)}" rel="next"><small>Keyingi mavzu</small>${E(n.t)}</a>`:`<a href="${up}${d.id}/"><small>Fan sahifasi</small>${E(d.n)}</a>`}</nav></main>
<aside><h2>${E(d.n)}</h2><ol>${d.topics.map((x,j)=>`<li><a href="${up}${topicURL(d,x)}"${j==i?' aria-current="page"':""}>${j+1}. ${E(x.t)}</a></li>`).join("")}</ol></aside></div>`})}));

// ---- fan sahifalari ----
DATA.forEach(d=>{const u=d.id+"/",im=`rasm/${d.id}.jpg`,nm=d.topics.map(t=>t.t),desc=cut(`8-sinf ${d.n.toLowerCase()} fanidan 10 ta bepul dars: ${nm.join(", ")}.`,158);
  page(u,{title:`8-sinf ${d.n.toLowerCase()}: 10 ta mavzu, 3D darslar va testlar`,desc,img:im,ld:{"@context":"https://schema.org","@graph":[{"@type":"CollectionPage",name:`8-sinf ${d.n.toLowerCase()}`,description:desc,inLanguage:"uz",...(BASE?{url:BASE+u,image:BASE+im}:{})},crumbLD([[NOM,""],[d.n,u]])]},
  body:up=>`<div class="city"><img src="${up}rasm/${d.id}-katta.jpg" width="1920" height="1008" alt="${E(d.k)}: ${E(d.n.toLowerCase())} fanining 3D shahri" fetchpriority="high"><div class="tx"><div class="w"><nav class="crumb" aria-label="Yo‘l"><a href="${up}darslar/">Darslar</a><span>›</span>${E(d.n)}</nav><h1>8-sinf ${E(d.n.toLowerCase())} darslari</h1><p class="lead">${E(d.o)}. ${E(d.k)}da 10 ta mavzu bor, har birida dars matni, 3D tajriba va 15 savolli test.</p><div class="acts"><a class="btn" href="${up}#${d.id}">3D shaharni ochish</a><a class="btn b2" href="${up}#${d.id}-imtihon">Saroy imtihoni: 20 savol</a></div></div></div></div>
<main class="w"><h2>${E(d.k)}</h2><p style="max-width:70ch">${E(d.h)}</p><h2>Mavzular</h2><ol class="grid">${d.topics.map((t,i)=>`<li><a href="${up}${topicURL(d,t)}"><img src="${up}rasm/${d.id}-${i+1}.jpg" width="960" height="504" loading="lazy" alt="${E(t.t)}: 3D model"><h3>${i+1}. ${E(t.t)}</h3><p>${E(cut(t.b[0],110))}</p></a></li>`).join("")}</ol></main>`})});

// ---- barcha darslar ----
page("darslar/",{title:"8-sinf darslari: 8 ta fan, 80 ta mavzu, 3D va test",desc:"8-sinf uchun bepul darslar: matematika, fizika, kimyo, biologiya, tarix, geografiya, ona tili, ingliz tili. Har birida misollar, savollar va 3D tajriba.",img:"rasm/xarita.jpg",ld:{"@context":"https://schema.org",...crumbLD([[NOM,""],["Barcha darslar","darslar/"]])},
 body:up=>`<div class="city"><img src="${up}rasm/xarita-katta.jpg" width="1920" height="1008" alt="Yer shari va uning atrofida aylanayotgan Oy" fetchpriority="high"><div class="tx"><div class="w"><h1>8-sinf darslari</h1><p class="lead">8 ta fan, 80 ta mavzu. Har birida qisqa dars matni, misollar, yechimli savollar va 3D tajriba bor.</p><div class="acts"><a class="btn" href="${up}">3D xaritani ochish</a></div></div></div></div>
<main class="w">${DATA.map(d=>`<section class="fan"><a href="${up}${d.id}/"><img src="${up}rasm/${d.id}.jpg" width="1200" height="630" loading="lazy" alt="${E(d.k)}"></a><div><h2><a href="${up}${d.id}/">${E(d.n)}</a></h2><p class="dim">${E(d.o)}</p><ol>${d.topics.map((t,i)=>`<li><a href="${up}${topicURL(d,t)}">${i+1}. ${E(t.t)}</a></li>`).join("")}</ol></div></section>`).join("\n")}</main>`});
page("404.html",{no:1,up:BASE||"/",title:"Sahifa topilmadi — "+NOM,desc:"Bunday sahifa yo‘q. 8-sinf darslari ro‘yxatiga yoki 3D xaritaga qayting.",img:"rasm/xarita.jpg",body:up=>`<main class="w" style="padding-block:70px 110px"><h1>Bunday sahifa yo‘q</h1><p class="lead">Havola eskirgan yoki xato yozilgan bo‘lishi mumkin.</p><div class="acts"><a class="btn" href="${up}">3D xaritaga qaytish</a><a class="btn b2" href="${up}darslar/">Barcha darslar</a></div></main>`});

// ---- 3D ilova: bosh sahifa ----
let h=fs.readFileSync(APP+"/index.html","utf8");const must=(a,b)=>{if(h.split(a).length!=2)throw Error("topilmadi: "+a);h=h.replace(a,()=>b)};
h=h.replace(/<meta name="claude:search"[^>]*>\n?/,"").replace(/<claude-share><\/claude-share>/,"").replace(/claude-share\{[^}]*\}/g,"");
const T0="Xorazmiy vorislari1: 8-sinf fanlari uchun 3D darslar va testlar",D0="Yer sharida sakkiz qadimiy shahar, har biri 8-sinfning bitta fani. 80 ta mavzu: dars, 3D tajriba, 15 savolli test va imtihonlar. Bepul, o‘zbek tilida.";
must(/<title>.*?<\/title>/.exec(h)[0],meta("","",T0,D0,"rasm/xarita.jpg",{"@context":"https://schema.org","@type":"WebSite",name:NOM,description:D0,inLanguage:"uz",...(BASE?{url:BASE}:{})})+(GK?`\n<meta name="google-site-verification" content="${E(GK)}">`:""));
must("uchun Oyga uching.</p>",'uchun Oyga uching. <a id="matn" href="darslar/">Matnli darslar</a></p>');
must("</style></head>","#matn{color:var(--gold);font-weight:700;text-underline-offset:3px;pointer-events:auto;white-space:nowrap}noscript{position:fixed;inset:0;z-index:99;overflow:auto;background:#0d1a30;padding:24px}noscript a{color:#d2a652}</style></head>");
must("</body>",`<noscript><h2>8-sinf darslari</h2><p>3D xarita uchun brauzerda JavaScript yoqilgan bo‘lishi kerak. Darslar matni ochiq:</p><ul>${DATA.map(d=>`<li><a href="${d.id}/">${E(d.n)}</a>: ${d.topics.map(t=>`<a href="${topicURL(d,t)}">${E(t.t)}</a>`).join(", ")}</li>`).join("")}</ul></noscript></body>`);
W("index.html",h);urls.unshift("");
for(const f of fs.readdirSync(APP))if(f.endsWith(".js"))fs.copyFileSync(APP+"/"+f,OUT+"/"+f);
fs.mkdirSync(OUT+"/rasm",{recursive:true});for(const f of fs.readdirSync(M+"/rasm"))fs.copyFileSync(M+"/rasm/"+f,OUT+"/rasm/"+f);
for(const f of["sahifa.css","belgi.svg","belgi-192.png","belgi-512.png","favicon.ico"])fs.copyFileSync(M+"/"+f,OUT+"/"+f);
W("manifest.webmanifest",JSON.stringify({name:NOM,short_name:"Xorazmiy",lang:"uz",start_url:"./",scope:"./",display:"standalone",background_color:"#0d1a30",theme_color:"#0d1a30",icons:[192,512].map(s=>({src:`belgi-${s}.png`,sizes:`${s}x${s}`,type:"image/png"}))},null,1));W(".nojekyll","");
// Google Search Console egalik fayli: o'chirilsa, tasdiq bekor bo'ladi
for(const f of["google40abb51bdc2118ac.html"])W(f,"google-site-verification: "+f);
if(BASE){W("sitemap.xml",`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u=>`<url><loc>${BASE+u}</loc><lastmod>${bugun}</lastmod></url>`).join("\n")}\n</urlset>\n`);W("robots.txt",`User-agent: *\nAllow: /\nSitemap: ${BASE}sitemap.xml\n`)}else W("robots.txt","User-agent: *\nAllow: /\n");
console.log(urls.length+" sahifa yasaldi","to‘g‘ri javoblar o‘rni A–D:",say.join("/"),BASE||"(manzilsiz)");
