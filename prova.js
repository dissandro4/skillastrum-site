/* A prova (29/dez/2026, pedido do dono: "exposto na vitrine, comemorar, com muita animação, motion, 3D").
   Bancada em 3D: duas pistas, os mesmos pedidos. Cada luz é UM caso real (site2-dados.js, campo `prova`, gerado dos registros da medição);
   cada volta no anel é uma tentativa que não ficou boa. Nenhum número escrito à mão aqui.
   Para fora da tela, com a aba escondida, no botão e com "reduzir movimento" (mostra o fim, parado). Sem biblioteca de fora. */
(function(){
const P=(window.SKILLASTRUM_SITE2||{}).prova,cv=document.getElementById("pv-cv"),sec=document.getElementById("prova");
if(!P||!P.casos||!P.casos.length||!cv){if(sec)sec.hidden=true;return;}
const id=x=>document.getElementById(x),g=cv.getContext("2d"),palco=id("pv-palco"),N=P.casos.length;
const LADOS=[{k:"sem",z:.95,c:[229,154,135]},{k:"com",z:-.95,c:[244,205,128]}];
const ENTRA=1.15,VOLTA=1.05,SAI=.85,PASSO=.72,R=.82,X0=-4.1,PORTA=1.35;
const FIM=Math.max(...P.casos.map((c,i)=>Math.max(c.sem,c.com)*VOLTA+i*PASSO))-VOLTA+ENTRA+SAI;
const E={t:0,ult:0,raf:0,vis:false,pausa:false,yaw:-.5,puxa:0,arr:null,w:0,h:0,esc:1,ox:0,oy:0};
const POEIRA=Array.from({length:70},(_,i)=>{const f=n=>{const s=Math.sin(i*n+1.3)*9871.17;return s-Math.floor(s);};return[f(12.9)*14-7,f(78.2)*4.4,f(37.7)*9-6];});
const CEU=[[2.1,.62],[2.4,1.12],[2.16,1.66],[2.62,2.06],[3,1.62],[2.8,1.1],[2.92,.6],[3.32,.84],[3.4,1.36],[3.72,1.84],[3.92,1.26],[3.78,.7]];
function lugar(i){const p=CEU[i%CEU.length];return[p[0]+Math.floor(i/12)*.2,p[1]];}   // onde a luz vira estrela
function ponto(n,i,t){   // posição da luz do caso i, que precisou de n tentativas
  const s=t-i*PASSO;if(s<0)return null;
  if(s<ENTRA){const u=s/ENTRA;return{x:X0*(1-u),y:0,dz:0,v:0};}
  const volta=s-ENTRA,tot=(n-1)*VOLTA;
  if(volta<tot){const q=volta/VOLTA,a=(q%1)*Math.PI*2;return{x:Math.sin(a)*R,y:R-Math.cos(a)*R,dz:0,v:Math.floor(q)+1};}
  const u=Math.min(1,(volta-tot)/SAI),e=1-Math.pow(1-u,3),[lx,ly]=lugar(i);
  return u>=1?{x:lx,y:ly,dz:0,v:n-1,fim:true,ha:volta-tot-SAI}:{x:lx*e,y:ly*Math.max(0,(e-.42)/.58),dz:0,v:n-1};
}
function proj(x,y,z){const a=E.yaw+E.puxa,ca=Math.cos(a),sa=Math.sin(a),px=x-.5,x1=px*ca-z*sa,z1=px*sa+z*ca,ph=.3,cy=y-.75,y2=cy*Math.cos(ph)+z1*Math.sin(ph),z2=z1*Math.cos(ph)-cy*Math.sin(ph)+8.2;
  const k=E.esc/z2;return[E.ox+x1*k,E.oy-y2*k,k,z2];}
function linha(pts,cor,larg){g.strokeStyle=cor;g.lineWidth=larg;g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke();}
const cor=(c,a)=>`rgba(${c[0]},${c[1]},${c[2]},${a.toFixed(3)})`;
function brilho(x,y,r,c,a){const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,`rgba(255,250,238,${a})`);q.addColorStop(.18,cor(c,a*.9));q.addColorStop(1,cor(c,0));g.fillStyle=q;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();}
function estrela(x,y,r,c,a){brilho(x,y,r*.95,c,.42*a);g.fillStyle=`rgba(255,248,230,${a})`;g.beginPath();for(let i=0;i<8;i++){const u=i*Math.PI/4,q=i%2?r*.17:r;g.lineTo(x+Math.cos(u)*q,y+Math.sin(u)*q);}g.closePath();g.fill();}
function pista(l,esp,calor){   // trilho com dois lados e dormentes; esp = -1 desenha o reflexo no chão
  const al=esp<0?.14:1,W=.17,reta=[],anel=[];for(let i=0;i<=40;i++)reta.push([X0+(PORTA+.35-X0)*i/40,0]);
  for(let i=0;i<=48;i++){const a=i/48*Math.PI*2;anel.push([Math.sin(a)*R,R-Math.cos(a)*R]);}
  for(const [forma,quente] of [[reta,0],[anel,calor]]){
    // a faixa entre os trilhos: cada gomo recebe luz conforme a inclinação (vidro iluminado do alto, à esquerda)
    for(let i=1;i<forma.length;i++){const[ax,ay]=forma[i-1],[bx,by]=forma[i],q=[proj(ax,ay*esp,l.z-W),proj(bx,by*esp,l.z-W),proj(bx,by*esp,l.z+W),proj(ax,ay*esp,l.z+W)],a=Math.atan2(by-ay,bx-ax),luz=Math.pow(Math.max(0,Math.cos(a-2.5)),2);
      g.fillStyle=cor(l.c,(.1+luz*.42+quente*.16)*al);g.beginPath();q.forEach((p,j)=>j?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.fill();}
    if(quente>.05&&esp>0)linha(forma.map(([x,y])=>proj(x,y,l.z)),cor(l.c,quente*.13),16);
    for(const d of [-W,W])linha(forma.map(([x,y])=>proj(x,y*esp,l.z+d)),cor(l.c,(.42+quente*.5)*al),1.1+quente*1.6);
    for(let i=0;i<forma.length;i+=2){const[x,y]=forma[i];linha([proj(x,y*esp,l.z-W),proj(x,y*esp,l.z+W)],cor(l.c,(.2+quente*.3)*al),1);}}
  const porta=[];for(let i=0;i<=30;i++){const a=i/30*Math.PI*2;porta.push(proj(PORTA,(.5-Math.cos(a)*.5)*esp,l.z+Math.sin(a)*.5));}
  linha(porta,`rgba(134,209,165,${.8*al})`,1.8);
}
function conta(k){let pri=0,ten=0,fez=0;P.casos.forEach((c,i)=>{const n=c[k],s=E.t-i*PASSO-ENTRA;if(s<0)return;ten+=Math.min(n,1+Math.floor(s/VOLTA));if(s>=(n-1)*VOLTA+SAI){fez++;if(n===1)pri++;}});return{pri,ten,fez};}
let antes="";
function placar(){const r=LADOS.map(l=>conta(l.k)),j=JSON.stringify(r);if(j===antes)return;antes=j;
  LADOS.forEach((l,i)=>{id("pv-n-"+l.k).textContent=r[i].pri;id("pv-t-"+l.k).textContent=X(r[i].ten+(r[i].ten===1?" tentativa":" tentativas"),r[i].ten+(r[i].ten===1?" attempt":" attempts"));});
  sec.classList.toggle("pv-fim",E.t>=FIM);}
function desenhar(){const{w,h}=E;if(!w)return;g.clearRect(0,0,w,h);
  // número gigante ao fundo: acertos de primeira com a skill
  const peq=w<700,c=conta("com"),alt=peq?w*.38:Math.min(h*.56,w*.34);g.textAlign="center";g.textBaseline="middle";g.font=`400 ${alt}px "Instrument Serif",Georgia,serif`;g.fillStyle="rgba(244,205,128,.075)";g.fillText(c.pri+"/"+N,peq?w*.5:w*.7,peq?h*.47:h*.34);
  for(const[x,y,z]of POEIRA){const p=proj(x,y,z);if(p[3]<1)continue;g.fillStyle=`rgba(238,243,244,${Math.min(.5,2.4/p[3]).toFixed(3)})`;g.fillRect(p[0],p[1],1.4,1.4);}
  for(let i=-6;i<=6;i++){linha([proj(i*.9,0,-3),proj(i*.9,0,3)],"rgba(96,196,204,.07)",1);}
  for(let i=-3;i<=3;i++){linha([proj(-5.4,0,i),proj(5.4,0,i)],"rgba(96,196,204,.09)",1);}
  const ordem=LADOS.map(l=>({l,d:proj(0,0,l.z)[3]})).sort((a,b)=>b.d-a.d);
  for(const{l}of ordem){let refez=0;P.casos.forEach((q,i)=>{const s=E.t-i*PASSO-ENTRA;refez+=Math.max(0,Math.min(q[l.k]-1,s/VOLTA));});
    const calor=Math.min(1,refez/12);pista(l,-1,calor);pista(l,1,calor);
    const luzes=P.casos.map((q,i)=>ponto(q[l.k],i,E.t));
    // terminou: as estrelas da pista com skill viram constelação
    if(l.k==="com"){const f=Math.max(0,Math.min(1,(E.t-FIM)/1.6));for(let i=1;i<N;i++){const u=Math.max(0,Math.min(1,f*(N-1)-i+1));if(!u)continue;const a=lugar(i-1),b=lugar(i),p=proj(a[0],a[1],l.z),q=proj(a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,l.z);linha([p,q],"rgba(244,205,128,.5)",1);}}
    g.globalCompositeOperation="lighter";
    luzes.forEach((p,i)=>{if(!p)return;const n=P.casos[i][l.k];
      if(!p.fim)for(let r=1;r<9;r++){const o=ponto(n,i,E.t-r*.028);if(o){const q=proj(o.x,o.y,l.z);g.fillStyle=cor(l.c,.3*(1-r/9));g.beginPath();g.arc(q[0],q[1],Math.max(.6,q[2]*.06*(1-r/10)),0,Math.PI*2);g.fill();}}
      const q=proj(p.x,p.y,l.z),pulo=p.fim?1+Math.max(0,1-p.ha*1.6)*1.5:1.25,prim=n===1;
      if(!p.fim){brilho(q[0],q[1],q[2]*.2,l.c,.95);const s=proj(p.x,-p.y,l.z);brilho(s[0],s[1],s[2]*.16,l.c,.12);return;}
      if(prim)estrela(q[0],q[1],q[2]*.15*pulo,l.c,l.k==="com"?1:.8);
      else{g.strokeStyle=cor(l.c,.75);g.lineWidth=1.4;g.beginPath();g.arc(q[0],q[1],q[2]*.05*pulo,0,Math.PI*2);g.stroke();}});
    g.globalCompositeOperation="source-over";}
  // a festa: raios de luz saem da porta quando a prova termina
  const f=(E.t-FIM)/1.8;if(f>0&&f<1){g.globalCompositeOperation="lighter";for(let i=0;i<46;i++){const a=i*2.39996,r=(1-Math.pow(1-f,3))*(1.2+(i%7)*.34),q=proj(3.1+Math.cos(a)*r,.95+Math.sin(a)*r*.8,-.95+Math.sin(i*1.7)*r*.7);brilho(q[0],q[1],q[2]*(.035+(i%3)*.02),i%3?[244,205,128]:[134,209,165],(1-f)*.9);}g.globalCompositeOperation="source-over";}
  placar();}
function medir(){const d=Math.min(2,devicePixelRatio||1);E.w=palco.clientWidth;E.h=palco.clientHeight;cv.width=Math.round(E.w*d);cv.height=Math.round(E.h*d);g.setTransform(d,0,0,d,0,0);
  E.esc=E.w<700?E.w*1.3:Math.min(E.w*.82,E.h*1.42);E.ox=E.w*.5;E.oy=E.h*(E.w<700?.55:.54);if(!E.t||REDUZ)E.yaw=E.w<700?-.86:-.5;const bar=document.querySelector(".bar");palco.style.setProperty("--pv-topo",(bar&&getComputedStyle(bar).position!=="static"?Math.round(bar.offsetHeight):0)+"px");desenhar();}
function parada(){return E.t>=FIM+2;}
function quadro(ms){E.raf=0;const dt=Math.min(.05,E.ult?(ms-E.ult)/1000:0);E.ult=ms;E.t+=dt;if(!E.arr){E.puxa*=Math.pow(.2,dt);}E.yaw=(E.w<700?-.86:-.5)+Math.sin(E.t*.28)*(E.w<700?.1:.16);desenhar();if(roda())E.raf=requestAnimationFrame(quadro);else E.ult=0;}
function roda(){return E.vis&&!E.pausa&&!REDUZ&&!document.hidden&&!parada();}
function decide(){if(roda()&&!E.raf){E.ult=0;E.raf=requestAnimationFrame(quadro);}else if(!roda()&&E.raf){cancelAnimationFrame(E.raf);E.raf=0;E.ult=0;}}
// Dois filamentos em escala: mesmo passo por token, mesma velocidade. O curto acende a estrela enquanto o outro ainda queima. Roda uma vez (menos de 5 s) e para.
const fio=(function(){
  const v=id("pf-cv"),c=v.getContext("2d"),cena=id("pf-cena"),T=P.tokens,R=T.com/T.sem,DUR=3.6,F={t:REDUZ?9:0,ult:0,raf:0,vis:false,w:0,h:0};
  function mede(){const d=Math.min(2,devicePixelRatio||1);F.w=cena.clientWidth;F.h=cena.clientHeight;v.width=F.w*d;v.height=F.h*d;c.setTransform(d,0,0,d,0,0);id("pf-c").style.width=R*100+"%";desenha();}
  function rolo(y,parte,q,cor,forca){   // hélice vista de lado; `parte` do comprimento total, `q` quanto já acendeu
    const m=F.w<700,voltas=m?17:34,r=m?25:38,passo=(F.w-r)/voltas,n=voltas*parte,K=26,pt=a=>[r*.5+a*passo+Math.sin(a*6.2832)*r*.62,y-Math.cos(a*6.2832)*r];
    const traco=(de,ate,frente,larg,alfa)=>{c.beginPath();let solto=true;for(let i=Math.floor(de*K);i<=Math.ceil(ate*K);i++){const a=Math.min(ate,Math.max(de,i/K)),f=Math.sin(a*6.2832)>=0;if(f!==frente){solto=true;continue;}const[x,z]=pt(a);solto?c.moveTo(x,z):c.lineTo(x,z);solto=false;}c.lineWidth=larg;c.strokeStyle=`rgba(${cor},${alfa})`;c.stroke();};
    c.lineCap=c.lineJoin="round";const l=n*q;
    traco(l,n,false,1,.13);traco(l,n,true,1.2,.24);
    if(l>0){traco(0,l,false,m?1.3:1.7,.6*forca);traco(0,l,true,m?9:13,.07*forca);traco(0,l,true,m?4.5:6,.14*forca);traco(0,l,true,m?1.9:2.6,forca);}
    return pt(l);
  }
  function brilho(x,y,r,cor,a){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(${cor},${a})`);g.addColorStop(1,`rgba(${cor},0)`);c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);}
  function desenha(){
    if(!F.w)return;c.clearRect(0,0,F.w,F.h);const m=F.w<700,u=Math.min(1,F.t/DUR),qc=Math.min(1,u/R),fim=Math.max(0,Math.min(1,(F.t-DUR*R)/.7)),frio=Math.max(0,Math.min(1,(F.t-DUR)/.8)),yc=F.h*(m?.5:.29),ys=F.h*(m?.83:.76);
    const s=rolo(ys,1,u,[229,154,135],1-.42*frio);if(u>0&&u<1)brilho(s[0],s[1],46,[255,214,196],.75);
    const o=rolo(yc,R,qc,[244,205,128],1);if(qc>0&&qc<1)brilho(o[0],o[1],50,[255,236,190],.85);
    if(fim>0){const e=1-Math.pow(1-fim,3),x=o[0],y=o[1],g=(m?24:40)*(e+Math.sin(fim*3.1416)*.55);brilho(x,y,Math.min(g*2.6,y),[255,226,160],.5*e);c.fillStyle="#fff8e6";c.beginPath();for(let k=0;k<8;k++){const a=k*Math.PI/4,z=k%2?g*.13:g;c[k?"lineTo":"moveTo"](x+Math.sin(a)*z,y-Math.cos(a)*z);}c.fill();}
    const z=id("pf-num");z.style.opacity=.12+.88*fim;z.style.textShadow=`0 0 ${Math.round(46*fim)}px rgba(244,205,128,${.45*fim})`;numeros();
  }
  function numeros(){const u=Math.min(1,F.t/DUR),f=n=>Math.round(n).toLocaleString(EN()?"en-GB":"pt-BR");id("pf-nc").textContent=f(Math.min(T.com,T.sem*u));id("pf-ns").textContent=f(T.sem*u);}
  function passo(ms){F.raf=0;F.t+=Math.min(.05,F.ult?(ms-F.ult)/1000:0);F.ult=ms;desenha();vai();}
  function vai(){if(F.vis&&!document.hidden&&!REDUZ&&F.t<DUR+.9){if(!F.raf)F.raf=requestAnimationFrame(passo);}else{if(F.raf)cancelAnimationFrame(F.raf);F.raf=0;F.ult=0;}}
  naTela(cena,x=>{F.vis=x;vai();},"-15% 0px");document.addEventListener("visibilitychange",vai);new ResizeObserver(mede).observe(cena);
  return{numeros,F,desenha,DUR};
})();
const bp=id("pv-pausa"),br=id("pv-rever");
function rotulos(){bp.textContent=E.pausa?X("▶ Continuar","▶ Play"):X("❚❚ Pausar","❚❚ Pause");br.textContent=X("↻ Ver a prova de novo","↻ Replay the test");antes="";
  const por=Math.round((1-P.tokens.com/P.tokens.sem)*100),mil=n=>n.toLocaleString(EN()?"en-GB":"pt-BR"),d=P.data.split("-").reverse().join("/");
  const s=k=>P.casos.reduce((a,c)=>a+c[k],0),p=k=>P.casos.filter(c=>c[k]===1).length;
  const cai=o=>Math.round((1-o.com/o.sem)*100),T=P.tokens,en=P.menosEnergia;
  id("pf-t").textContent=X("Menos tokens.","Fewer tokens.");id("pf-e").textContent=en?X("Menos energia.","Less energy."):X("Mais acerto.","Better answers.");
  id("pf-num").textContent=`−${por}%`;id("pf-base").textContent=X(`${P.skills.length} skills · ${N} pedidos · tokens até ficar bom`,`${P.skills.length} skills · ${N} requests · tokens until it was good`)+(en?X(" · energia estimada pelos tokens"," · energy estimated from tokens"):"");
  id("pf-cv").setAttribute("aria-label",X(`Dois filamentos em escala. Sem skill: ${mil(T.sem)} tokens. Com a skill: ${mil(T.com)} tokens, ${por}% menos.`,`Two filaments drawn to scale. Without a skill: ${mil(T.sem)} tokens. With the skill: ${mil(T.com)} tokens, ${por}% fewer.`));fio.numeros();
  id("pv-conta").textContent=X(`Tokens são o que a IA lê e escreve, e é o que gasta o seu limite de uso: ${mil(T.com)} contra ${mil(T.sem)}. Com a skill, a IA leu ${cai(T.lidos)}% menos e escreveu ${cai(T.escritos)}% menos.${en?" A energia é uma conclusão dessa conta, na mesma IA, não medida com aparelho.":""}`,`Tokens are what the AI reads and writes, and they use up your limit: ${mil(T.com)} against ${mil(T.sem)}. With the skill, the AI read ${cai(T.lidos)}% less and wrote ${cai(T.escritos)}% less.${en?" Energy is inferred from this, on the same AI; it was not measured with a meter.":""}`);
  id("pv-como").textContent=X(`${N} casos por lado: ${P.skills.length} skills na versão nova, ${P.ias.join(" e ")}, medidos em ${d}. O juiz foi o ${P.juiz.join(" e o ")}, numa conversa separada, sem saber qual lado usou a skill. O resultado vale para estas skills e estes pedidos: ${P.skills.map(x=>x.pt).join(", ")}. Em outros, pode ser diferente.`,`${N} cases per side: ${P.skills.length} skills in their new version, ${P.ias.join(" and ")}, measured on ${d}. The judge was ${P.juiz.join(" and ")}, in a separate chat, without knowing which side used the skill. The result holds for these skills and requests: ${P.skills.map(x=>x.en).join(", ")}. Others may differ.`);
  cv.setAttribute("aria-label",X(`Bancada em 3D. Sem skill: ${p("sem")} de ${N} certos na primeira, ${s("sem")} tentativas. Com a skill: ${p("com")} de ${N} certos na primeira, ${s("com")} tentativas.`,`3D test bench. Without a skill: ${p("sem")} of ${N} right first time, ${s("sem")} attempts. With the skill: ${p("com")} of ${N} right first time, ${s("com")} attempts.`));
  document.querySelectorAll("#prova .pv-de").forEach(e=>e.textContent=X(`de ${N} certos na primeira`,`of ${N} right first time`));placar();}
bp.onclick=()=>{E.pausa=!E.pausa;rotulos();decide();};
br.onclick=()=>{E.t=0;E.pausa=false;rotulos();desenhar();decide();};
cv.addEventListener("pointerdown",e=>{E.arr={x:e.clientX,p:E.puxa};cv.setPointerCapture(e.pointerId);});
cv.addEventListener("pointermove",e=>{if(E.arr){E.puxa=Math.max(-.9,Math.min(.9,E.arr.p+(e.clientX-E.arr.x)*.005));if(!E.raf)desenhar();}});
for(const n of["pointerup","pointercancel"])cv.addEventListener(n,()=>{E.arr=null;});
if(REDUZ){E.t=FIM+2;bp.hidden=br.hidden=true;}
naTela(palco,v=>{E.vis=v;decide();},"-15% 0px");document.addEventListener("visibilitychange",decide);
new ResizeObserver(medir).observe(palco);aoIdioma.push(rotulos);rotulos();medir();
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(desenhar);
window.__prova={E,FIM,conta,desenhar,fio};
})();
