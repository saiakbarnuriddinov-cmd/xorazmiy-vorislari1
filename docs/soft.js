// Zaxira 3D: WebGL bo'lmasa, sahnani protsessorda chizadi (z-bufer, tekstura, yorug'lik).
// THREE.WebGLRenderer'ning shu sayt ishlatadigan qismini takrorlaydi.
class SoftRenderer{
  constructor(canvas){this.domElement=canvas;this.x=canvas.getContext("2d");if(!this.x)throw Error("2d");this.shadowMap={};this.soft=true;this.q=.55;this.lit=new WeakMap();this.tex=new WeakMap();this.tint=new Map();this.c=document.createElement("canvas");this.cx=this.c.getContext("2d");this.V=new Float32Array(0);this.avg=0}
  setPixelRatio(){}
  setSize(w,h){this.W=w;this.H=h;this.domElement.width=w;this.domElement.height=h;this.alloc()}
  alloc(){const w=this.w=Math.max(16,this.W*this.q|0),h=this.h=Math.max(16,this.H*this.q|0);this.c.width=w;this.c.height=h;this.im=this.cx.createImageData(w,h);this.px=new Uint32Array(this.im.data.buffer);this.z=new Float32Array(w*h)}
  // tekstura -> kichraytirilgan nusxalar
  levels(t){let L=this.tex.get(t);if(L)return L;const I=t.image;if(!I||!I.width)return null;L=[];const M=t.userData&&t.userData.big?2048:256;let w=Math.min(M,I.width),h=Math.min(M,I.height);while(w>=1&&h>=1&&L.length<8){const c=document.createElement("canvas");c.width=w;c.height=h;const x=c.getContext("2d");x.imageSmoothingQuality="high";x.drawImage(I,0,0,w,h);L.push({w,h,d:x.getImageData(0,0,w,h).data});w>>=1;h>>=1}this.tex.set(t,L);return L}
  static tone(r,g,b,o){const e=1.18/.6;r*=e;g*=e;b*=e;const f=v=>(v*(v+.0245786)-.000090537)/(v*(.983729*v+.432951)+.238081),R=f(.59719*r+.35458*g+.04823*b),G=f(.076*r+.90834*g+.01566*b),B=f(.0284*r+.13383*g+.83777*b),s=v=>v<=0?0:Math.pow(v>1?1:v,.4545);
    o[0]=s(1.60475*R-.53108*G-.07367*B);o[1]=s(-.10208*R+1.10813*G-.00605*B);o[2]=s(-.00327*R-.07276*G+1.07602*B)}
  // har uchga yorug'lik (bir marta hisoblanadi, jism qimirlasa yangilanadi)
  light(m,g,mats,groups){const E=m.matrixWorld.elements;let k=this.lit.get(m);const key=E[0]+","+E[2]+","+E[5]+","+(E[12]|0)+","+(E[14]|0);if(k&&k.key==key&&k.g==g&&k.s==this.lk)return k.F;
    const P=g.attributes.position.array,N=g.attributes.normal&&g.attributes.normal.array,C=g.attributes.color&&g.attributes.color.array,n=P.length/3,F=k&&k.F.length==P.length?k.F:new Float32Array(P.length),o=[0,0,0],L=this.L,ix=g.index&&g.index.array;
    for(const gr of groups){const a=mats[gr.materialIndex||0],mc=a.color,bas=a.isMeshBasicMaterial,vc=a.vertexColors&&C,em=a.emissive,ei=a.emissiveIntensity||0,s=ix?0:gr.start,e=ix?n:Math.min(n,gr.start+gr.count);
      for(let i=s;i<e;i++){const j=i*3;let r=mc.r,G=mc.g,b=mc.b;if(vc){r*=C[j];G*=C[j+1];b*=C[j+2]}
        if(!bas&&N){let x=E[0]*N[j]+E[4]*N[j+1]+E[8]*N[j+2],y=E[1]*N[j]+E[5]*N[j+1]+E[9]*N[j+2],z=E[2]*N[j]+E[6]*N[j+1]+E[10]*N[j+2];const l=Math.hypot(x,y,z)||1;x/=l;y/=l;z/=l;const t=y*.5+.5,h=L.h;let lr=h[3]+(h[0]-h[3])*t,lg=h[4]+(h[1]-h[4])*t,lb=h[5]+(h[2]-h[5])*t;
          for(const d of L.d){const q=x*d[0]+y*d[1]+z*d[2];if(q>0){lr+=q*d[3];lg+=q*d[4];lb+=q*d[5]}}
          if(L.p.length){const X=E[0]*P[j]+E[4]*P[j+1]+E[8]*P[j+2]+E[12],Y=E[1]*P[j]+E[5]*P[j+1]+E[9]*P[j+2]+E[13],Z=E[2]*P[j]+E[6]*P[j+1]+E[10]*P[j+2]+E[14];for(const p of L.p){const u=p[0]-X,v=p[1]-Y,w=p[2]-Z,D=Math.sqrt(u*u+v*v+w*w);if(D<p[6]){const q=(x*u+y*v+z*w)/D;if(q>0){const A=q*Math.pow(1-D/p[6],p[7]);lr+=A*p[3];lg+=A*p[4];lb+=A*p[5]}}}}
          r*=lr;G*=lg;b*=lb}
        if(em&&ei){r+=em.r*ei*(a.emissiveMap?.8:1);G+=em.g*ei*(a.emissiveMap?.8:1);b+=em.b*ei*(a.emissiveMap?.8:1)}
        SoftRenderer.tone(r,G,b,o);F[j]=o[0]*255;F[j+1]=o[1]*255;F[j+2]=o[2]*255}}
    this.lit.set(m,{key,g,F,s:this.lk});return F}
  mesh(m,pass){const g=m.geometry,mats=Array.isArray(m.material)?m.material:[m.material],P=g.attributes.position.array,n=P.length/3,ix=g.index&&g.index.array,groups=g.groups.length&&Array.isArray(m.material)?g.groups:[{start:0,count:ix?ix.length:n,materialIndex:0}];
    const tr=mats[0].transparent&&mats[0].opacity<1;if(tr!=(pass==1))return;const F=this.light(m,g,mats,groups),U=g.attributes.uv&&g.attributes.uv.array;
    if(this.V.length<n*3)this.V=new Float32Array(n*3);const V=this.V,E=new THREE.Matrix4().multiplyMatrices(this.vp,m.matrixWorld).elements,w=this.w,h=this.h,z=this.z,px=this.px,D=this.im.data;
    for(let i=0,j=0;i<n;i++,j+=3){const x=P[j],y=P[j+1],q=P[j+2],W=E[3]*x+E[7]*y+E[11]*q+E[15];if(W<.4){V[j+2]=0;continue}const k=1/W;V[j]=((E[0]*x+E[4]*y+E[8]*q+E[12])*k+1)*.5*w;V[j+1]=(1-(E[1]*x+E[5]*y+E[9]*q+E[13])*k)*.5*h;V[j+2]=k}
    const fg=this.fog;
    for(const gr of groups){const a=mats[gr.materialIndex||0],LV=U&&a.map?this.levels(a.map):null,ru=a.map?a.map.repeat.x:1,rv=a.map?a.map.repeat.y:1,al=tr?a.opacity:1,at=a.alphaTest>0,cull=a.side==0,end=gr.start+gr.count,usefog=fg&&a.fog!==false;
      for(let t=gr.start;t<end;t+=3){const a0=ix?ix[t]:t,b0=ix?ix[t+1]:t+1,c0=ix?ix[t+2]:t+2,A=a0*3,B=b0*3,C=c0*3,wa=V[A+2],wb=V[B+2],wc=V[C+2];if(!wa||!wb||!wc)continue;
        const ax=V[A],ay=V[A+1],bx=V[B],by=V[B+1],cx=V[C],cy=V[C+1];let S=(bx-ax)*(cy-ay)-(cx-ax)*(by-ay);if(S==0||cull&&S>0)continue;
        let y0=Math.ceil(Math.min(ay,by,cy)-.5),y1=Math.floor(Math.max(ay,by,cy)-.5),X0=Math.ceil(Math.min(ax,bx,cx)-.5),X1=Math.floor(Math.max(ax,bx,cx)-.5);if(y0<0)y0=0;if(y1>=h)y1=h-1;if(X0<0)X0=0;if(X1>=w)X1=w-1;if(y0>y1||X0>X1)continue;
        const I=1/S,dA=(by-cy)*I,eA=(cx-bx)*I,dB=(cy-ay)*I,eB=(ax-cx)*I; // l1=A og'irligi, l2=B
        let T=null,ua,va,ub,vb,uc,vc;if(LV){ua=U[a0*2]*ru;va=U[a0*2+1]*rv;ub=U[b0*2]*ru;vb=U[b0*2+1]*rv;uc=U[c0*2]*ru;vc=U[c0*2+1]*rv;const ta=Math.abs((ub-ua)*(vc-va)-(uc-ua)*(vb-va))*LV[0].w*LV[0].h/Math.abs(S);T=LV[Math.max(0,Math.min(LV.length-1,Math.round(.5*Math.log2(ta+1e-9)-.25)))];ua*=wa;va*=wa;ub*=wb;vb*=wb;uc*=wc;vc*=wc}
        const ra=F[A],ga=F[A+1],ba=F[A+2],rb=F[B],gb=F[B+1],bb=F[B+2],rc=F[C],gc=F[C+1],bc=F[C+2];let f=0,fr=0,ff=0,fb=0;if(usefog){f=Math.max(0,Math.min(1,(1/wa-fg.near)/(fg.far-fg.near)));f=f*f*(3-2*f);fr=fg.c[0]*f;ff=fg.c[1]*f;fb=fg.c[2]*f;f=1-f}else f=1;
        for(let y=y0;y<=y1;y++){const Y=y+.5;let l=dA*(X0+.5-cx)+eA*(Y-cy),k=dB*(X0+.5-cx)+eB*(Y-cy),s=0,e=X1-X0;
          // satr oralig'i
          if(dA>0){if(l<0)s=Math.ceil(-l/dA)}else if(dA<0){const q=Math.floor(-l/dA);if(l<0)continue;if(q<e)e=q}else if(l<0)continue;
          if(dB>0){if(k<0){const q=Math.ceil(-k/dB);if(q>s)s=q}}else if(dB<0){if(k<0)continue;const q=Math.floor(-k/dB);if(q<e)e=q}else if(k<0)continue;
          const c=1-l-k,dc=-dA-dB;if(dc>0){if(c<0){const q=Math.ceil(-c/dc);if(q>s)s=q}}else if(dc<0){if(c<0)continue;const q=Math.floor(-c/dc);if(q<e)e=q}
          l+=dA*s;k+=dB*s;let o=y*w+X0+s;
          for(let x=s;x<=e;x++,o++,l+=dA,k+=dB){const j=1-l-k,iw=l*wa+k*wb+j*wc;if(iw<=z[o])continue;
            let r=l*ra+k*rb+j*rc,G=l*ga+k*gb+j*gc,b=l*ba+k*bb+j*bc;
            if(T){const u=(l*ua+k*ub+j*uc)/iw,v=(l*va+k*vb+j*vc)/iw,i=((((1-(v-Math.floor(v)))*T.h|0)%T.h)*T.w+((u-Math.floor(u))*T.w|0)%T.w)*4,d=T.d;if(at&&d[i+3]<110)continue;r=r*d[i]/255;G=G*d[i+1]/255;b=b*d[i+2]/255}
            r=r*f+fr;G=G*f+ff;b=b*f+fb;
            if(al<1){const i=o*4,q=D[i+3]/255;D[i]=D[i]*(1-al)+r*al;D[i+1]=D[i+1]*(1-al)+G*al;D[i+2]=D[i+2]*(1-al)+b*al;D[i+3]=255*(q+(1-q)*al)}
            else{z[o]=iw;px[o]=0xff000000|(b>255?255:b)<<16|(G>255?255:G)<<8|(r>255?255:r)}}}}}}
  // Yer shari: har piksel uchun nur va shar kesishuvi
  earth(m,cam){const T=m.material.uniforms;if(!this.E){if(!["day","night","nrm","cloud"].every(k=>T[k].value.image&&T[k].value.image.width))return;const w=2048,h=1024,g=k=>{const c=document.createElement("canvas");c.width=w;c.height=h;const x=c.getContext("2d");x.drawImage(T[k].value.image,0,0,w,h);return x.getImageData(0,0,w,h).data},d=g("day"),n=g("night"),t=g("nrm"),a=g("cloud");
        for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4,W=t[i+2]/255,s=W>.5?1:1+Math.max(-.5,Math.min(.6,(128-t[i])*.012+(t[i+1]-128)*.008)),q=Math.pow(Math.max(0,a[i]/255-.05),1.25)*.85;const G=.3*d[i]+.59*d[i+1]+.11*d[i+2],S=[1.08,1,.9],O=[26,52,84];for(let k=0;k<3;k++){const v=(G+(d[i+k]-G)*.8)*S[k]*s*(1-W)+W*(O[k]*.75+d[i+k]*.3);d[i+k]=v*(1-q)+235*q;const l=n[i+k];n[i+k]=Math.min(255,(l*l/160+l*.4)*(1-q)*[1,.75,.45][k])}d[i+3]=t[i+2]*(1-q)}this.E={w,h,d,n}}
    const E=this.E,w=this.w,h=this.h,R=m.geometry.parameters.radius,c=cam.position,p=new THREE.Vector3(),un=(x,y)=>new THREE.Vector3(x,y,.5).unproject(cam).sub(c),d0=un(-1,1),dx=un(1,1).sub(d0).divideScalar(w),dy=un(-1,-1).sub(d0).divideScalar(h),fw=cam.getWorldDirection(new THREE.Vector3()),s=T.sun.value.clone().normalize(),dist=c.length(),px=this.px,z=this.z;
    p.set(0,0,0).project(cam);const X=(p.x+1)/2*w,Y=(1-p.y)/2*h,rr=R/Math.sqrt(dist*dist-R*R)*cam.projectionMatrix.elements[5]*h/2+2;this.g=[X/w*this.W,Y/h*this.H,rr/h*this.H];
    const y0=Math.max(0,Y-rr|0),y1=Math.min(h-1,Y+rr|0),x0=Math.max(0,X-rr|0),x1=Math.min(w-1,X+rr|0),cc=c.lengthSq()-R*R,D=E.d,N=E.n;
    for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const vx=d0.x+dx.x*(x+.5)+dy.x*(y+.5),vy=d0.y+dx.y*(x+.5)+dy.y*(y+.5),vz=d0.z+dx.z*(x+.5)+dy.z*(y+.5),a=vx*vx+vy*vy+vz*vz,b=vx*c.x+vy*c.y+vz*c.z,q=b*b-a*cc;if(q<0)continue;const t=(-b-Math.sqrt(q))/a,hx=(c.x+vx*t)/R,hy=(c.y+vy*t)/R,hz=(c.z+vz*t)/R;
      const i=((((.5-Math.asin(Math.max(-1,Math.min(1,hy)))/Math.PI)*E.h|0)%E.h)*E.w+((Math.atan2(-hz,hx)/6.283185+.5)*E.w|0)%E.w)*4,nl=hx*s.x+hy*s.y+hz*s.z,k=Math.max(0,Math.min(1,(nl+.12)/.47)),L=.2+1.12*Math.sqrt(Math.max(0,nl))*k,nv=-(hx*vx+hy*vy+hz*vz)/Math.sqrt(a),rim=(1-nv)*(1-nv)*(1-nv)*(.3+k*.7),ni=(1-k)*.95;
      let sp=0;if(D[i+3]>128){const rl=2*nl*nv+(s.x*vx+s.y*vy+s.z*vz)/Math.sqrt(a)*1;if(rl>.8)sp=Math.pow(Math.min(1,rl),40)*k*75}
      const r=D[i]*L+N[i]*ni+rim*50+sp,g=D[i+1]*L+N[i+1]*ni*.8+rim*95+sp*.92,B=D[i+2]*L+N[i+2]*ni*.5+rim*150+sp*.7,o=y*w+x;
      px[o]=0xff000000|(B>255?255:B)<<16|(g>255?255:g)<<8|(r>255?255:r);z[o]=1/((vx*fw.x+vy*fw.y+vz*fw.z)*t)}}
  tinted(img,col){const k=col.getHex();if(k==0xffffff)return img;let M=this.tint.get(img);if(!M)this.tint.set(img,M=new Map());if(!M.has(k)){const c=document.createElement("canvas");c.width=img.width;c.height=img.height;const x=c.getContext("2d");x.drawImage(img,0,0);x.globalCompositeOperation="source-in";x.fillStyle="#"+k.toString(16).padStart(6,"0");x.fillRect(0,0,c.width,c.height);M.set(k,c)}return M.get(k)}
  render(s,cam){const t0=performance.now(),x=this.x,W=this.W,H=this.H;s.updateMatrixWorld();cam.updateMatrixWorld();this.vp=new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
    const L={h:[0,0,0,0,0,0],d:[],p:[]},op=[],tr=[],sp=[],pt=[],ln=[];let globe=null,sky=null;
    s.traverseVisible(o=>{if(o.isHemisphereLight){const a=o.color,b=o.groundColor,i=o.intensity;L.h=[a.r*i,a.g*i,a.b*i,b.r*i,b.g*i,b.b*i]}else if(o.isDirectionalLight){const v=o.position.clone().normalize(),i=o.intensity*.92;L.d.push([v.x,v.y,v.z,o.color.r*i,o.color.g*i,o.color.b*i])}else if(o.isPointLight){const i=o.intensity;L.p.push([o.position.x,o.position.y,o.position.z,o.color.r*i,o.color.g*i,o.color.b*i,o.distance,o.decay])}
      else if(o.isSprite)sp.push(o);else if(o.isPoints)pt.push(o);else if(o.isLineSegments)ln.push(o);else if(o.isMesh){if(o.userData.sky)sky=o;else if(o.material.isShaderMaterial){if(o.material.side==0)globe=o}else(o.material.transparent&&o.material.opacity<1?tr:op).push(o)}});
    this.L=L;this.lk=globe?"m":s.uuid+L.p.length; // xaritada quyosh kamera bilan yuradi: qayta hisoblanmaydi
    const F=s.fog;this.fog=null;if(F){const c=F.color.clone().convertLinearToSRGB();this.fog={near:F.near,far:F.far,c:[F.color.r*255,F.color.g*255,F.color.b*255]}}
    // fon
    if(s.background&&s.background.isTexture)x.drawImage(s.background.image,0,0,W,H);else{x.fillStyle="#03060f";x.fillRect(0,0,W,H)}
    const v=new THREE.Vector3(),pr=p=>{v.copy(p).applyMatrix4(cam.matrixWorldInverse);const d=-v.z;v.applyMatrix4(cam.projectionMatrix);return d>.5?[(v.x+1)/2*W,(1-v.y)/2*H,d]:null},f5=cam.projectionMatrix.elements[5]*H/2,wp=new THREE.Vector3();
    for(const o of pt)if(!o.material.sizeAttenuation){const P=o.geometry.attributes.position.array,C=o.geometry.attributes.color.array;x.fillStyle="#fff";for(let i=0;i<P.length;i+=3){const p=pr(wp.set(P[i],P[i+1],P[i+2]));if(p&&p[0]>0&&p[0]<W&&p[1]>0&&p[1]<H){x.globalAlpha=Math.min(1,C[i]*.8);const q=C[i]>1?2:1.3;x.fillRect(p[0],p[1],q,q)}}}
    const spr=o=>{const p=pr(o.getWorldPosition(wp));if(!p)return;const m=o.material,g=o.getWorldScale(new THREE.Vector3()),w=g.x*f5/p[2],h=g.y*f5/p[2];if(m.depthTest&&p[2]<250){const i=(p[1]/H*this.h|0)*this.w+(p[0]/W*this.w|0);if(this.z[i]>1/p[2]*1.01)return}x.globalAlpha=m.opacity;x.globalCompositeOperation=m.blending==2?"lighter":"source-over";x.drawImage(this.tinted(m.map.image,m.color),p[0]-w/2,p[1]-h/2,w,h);x.globalCompositeOperation="source-over"};
    sp.sort((a,b)=>a.renderOrder-b.renderOrder);const far=o=>o.getWorldPosition(wp).distanceTo(cam.position)>250;this.z.fill(0);if(sky){this.px.fill(0xff140a05);this.mesh(sky,0);this.cx.putImageData(this.im,0,0);x.imageSmoothingEnabled=true;x.drawImage(this.c,0,0,W,H);this.z.fill(0)}sp.filter(far).forEach(spr);x.globalAlpha=1;
    if(globe){this.px.fill(0);this.earth(globe,cam);if(this.g){const[X,Y,r]=this.g,g=x.createRadialGradient(X,Y,r*.96,X,Y,r*1.13);g.addColorStop(0,"rgba(50,110,190,.75)");g.addColorStop(.35,"rgba(30,75,150,.3)");g.addColorStop(1,"rgba(10,30,80,0)");x.fillStyle=g;x.fillRect(X-r*1.2,Y-r*1.2,r*2.4,r*2.4)}}else this.px.fill(0);
    for(const o of op)this.mesh(o,0);for(const o of tr)this.mesh(o,1);this.cx.putImageData(this.im,0,0);x.imageSmoothingEnabled=true;x.imageSmoothingQuality="high";x.drawImage(this.c,0,0,W,H);
    for(const o of ln){const P=o.geometry.attributes.position.array;x.strokeStyle="#d8b468";x.lineWidth=1;x.globalAlpha=.8;const a=o.getWorldPosition(new THREE.Vector3());x.beginPath();for(let i=0;i<P.length;i+=6){const p=new THREE.Vector3(P[i],P[i+1],P[i+2]).applyMatrix4(o.matrixWorld),q=new THREE.Vector3(P[i+3],P[i+4],P[i+5]).applyMatrix4(o.matrixWorld);if((p.distanceTo(cam.position)+q.distanceTo(cam.position))/2>a.distanceTo(cam.position))continue;const j=pr(p),k=pr(q);if(j&&k&&this.z[(j[1]/H*this.h|0)*this.w+(j[0]/W*this.w|0)]<1/j[2]*1.03){x.moveTo(j[0],j[1]);x.lineTo(k[0],k[1])}}x.stroke()}
    for(const o of pt)if(o.material.sizeAttenuation){const P=o.geometry.attributes.position.array,im=this.tinted(o.material.map.image,o.material.color);x.globalCompositeOperation="lighter";x.globalAlpha=o.material.opacity;for(let i=0;i<P.length;i+=3){const p=pr(wp.set(P[i],P[i+1],P[i+2]));if(!p||p[0]<0||p[0]>=W||p[1]<0||p[1]>=H)continue;if(this.z[(p[1]/H*this.h|0)*this.w+(p[0]/W*this.w|0)]>1/p[2]*1.01)continue;const q=o.material.size*H/2/p[2];x.drawImage(im,p[0]-q/2,p[1]-q/2,q,q)}x.globalCompositeOperation="source-over"}
    sp.filter(o=>!far(o)).forEach(spr);x.globalAlpha=1;
    // tezlikka qarab aniqlikni moslash
    const dt=performance.now()-t0;this.ms=dt;this.avg=this.avg?this.avg*.85+dt*.15:dt;this.n=(this.n||0)+1;if(this.n>12){const q=this.avg>75&&this.q>.34?this.q*.85:this.avg<26&&this.q<.98?Math.min(1,this.q*1.12):0;if(q){this.q=q;this.alloc();this.avg=0}this.n=0}}
}
