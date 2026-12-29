/* O "depois" do login (29/dez/2026, pedido do dono: "o antes bem ruim e o depois surpreendente").
   Cena da Pousada Farol desenhada do zero em canvas: o facho do farol gira e, quando passa, acende o formulário (--luz).
   Só anda com a cena visível, sem pausa e sem "reduzir movimento". Sem biblioteca nem imagem de fora. */
(function(){
const f=(i,n)=>{const s=Math.sin(i*n+1.7)*9871.17;return s-Math.floor(s);};
const ESTR=Array.from({length:90},(_,i)=>[f(i,12.9),f(i,78.2),.4+f(i,37.7)*1.1,f(i,5.3)*6.28]);
const ONDA=Array.from({length:150},(_,i)=>[f(i,9.1),Math.pow(f(i,41.3),1.5),f(i,17.9)*6.28,.5+f(i,63.7)]);
window.cenaFarol=function(caixa,cv,anda,reduz){
  const g=cv.getContext("2d");let W=0,H=0,S=1,t=1.1,ant=0;
  function medir(){const w=cv.clientWidth,h=cv.clientHeight,d=Math.min(2,window.devicePixelRatio||1);if(w===W&&h===H)return;W=w;H=h;cv.width=Math.round(w*d);cv.height=Math.round(h*d);g.setTransform(d,0,0,d,0,0);}
  const lin=(x0,y0,x1,y1,...p)=>{const q=g.createLinearGradient(x0,y0,x1,y1);p.forEach(([k,c])=>q.addColorStop(k,c));return q;};
  const rad=(x,y,r,...p)=>{const q=g.createRadialGradient(x,y,0,x,y,r);p.forEach(([k,c])=>q.addColorStop(k,c));return q;};
  const forma=(cor,...p)=>{g.fillStyle=cor;g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill();};
  function desenhar(){
    medir();if(!W||!H)return;
    const alto=H>W*1.15;S=alto?H/760:H/560;                                   // em pé: a cena sobe e o formulário fica embaixo
    const hz=H*(alto?.43:.66),lx=W*(alto?.5:.235),ly=H*(alto?.135:.215),ch=hz+16*S;    // horizonte, lâmpada, chão da pedra
    g.fillStyle=lin(0,0,0,hz,[0,"#071522"],[.45,"#10324a"],[.78,"#2f5a6b"],[.93,"#b5764f"],[1,"#f3a663"]);g.fillRect(0,0,W,hz+1);
    for(const [x,y,r,q] of ESTR){g.globalAlpha=(.35+.4*Math.sin(q+t*1.3))*(1-y);g.fillStyle="#fff3dc";g.beginPath();g.arc(x*W,y*hz*.72,r,0,6.283);g.fill();}g.globalAlpha=1;
    g.fillStyle=rad(W*.62,hz,W*.5,[0,"rgba(255,190,120,.5)"],[1,"rgba(255,170,100,0)"]);g.fillRect(0,0,W,hz);
    // serras ao longe
    [["#3b5764",20,.011,0],["#24404f",11,.019,2]].forEach(([c,a,k,o])=>{g.fillStyle=c;g.beginPath();g.moveTo(0,hz);for(let x=0;x<=W;x+=6)g.lineTo(x,hz-S*a*(.55+.45*Math.sin(x*k/S+o)+.2*Math.sin(x*k*2.7/S)));g.lineTo(W,hz);g.fill();});
    // mar
    g.fillStyle=lin(0,hz,0,H,[0,"#c5804f"],[.07,"#4d6568"],[.3,"#16384c"],[1,"#061420"]);g.fillRect(0,hz,W,H-hz);
    const c=Math.cos(t),s=Math.sin(t),R=Math.max(W,H)*1.25;
    const facho=(c,s)=>{const ex=lx+c*R,ey=ly+s*R*.1+R*.03,w=R*(.085+.05*s),a=(s>0?.62:.34)*Math.min(1,.25+Math.abs(c));
      g.globalCompositeOperation="lighter";[[1,.45],[.45,.75]].forEach(([l,k])=>{const q=lin(lx,ly,ex,ey,[0,`rgba(255,236,190,${a*k})`],[.35,`rgba(255,214,150,${a*k*.42})`],[1,"rgba(255,200,130,0)"]);
        forma(q,[lx,ly-3*S],[ex,ey-w*l],[ex,ey+w*l],[lx,ly+3*S]);});g.globalCompositeOperation="source-over";};
    if(s<0)facho(c,s);else facho(-c,-s);
    // brilhos no mar: a esteira do pôr do sol e o reflexo do facho que passa
    const px=lx+(s>0?c:-c)*W*.62;
    for(const [x,y,q,v] of ONDA){const yy=hz+5+y*(H-hz),X=x*W,p=.5+.5*Math.sin(q+t*2.1*v),sol=Math.exp(-Math.pow((X-W*.62)/(W*(.07+.2*y)),2)),luz=Math.exp(-Math.pow((X-px)/(W*.17),2));
      g.fillStyle=`rgba(255,${200+Math.round(30*luz)},${140+Math.round(60*luz)},${p*(.06+.5*sol*(1-y)+.42*luz)})`;const L=(5+26*y)*S*v;g.fillRect(X-L/2,yy,L,Math.max(1,(1+2*y)*S));}
    // pedra
    const b=(x,y)=>[lx+x*S,ch+y*S];
    forma(lin(0,ch-20*S,0,ch+120*S,[0,"#213d49"],[.35,"#0e2230"],[1,"#07131d"]),b(-280,420),b(-215,44),b(-160,22),b(-118,0),b(-66,-8),b(-30,-20),b(40,-20),b(66,-4),b(98,8),b(122,34),b(168,58),b(214,150),b(300,420));
    forma("rgba(243,166,99,.28)",b(40,-20),b(66,-4),b(98,8),b(122,34),b(168,58),b(114,40),b(88,16),b(58,4));
    // a pousada, com as janelas acesas (em pé, o formulário ocupa esse lugar)
    if(!alto){forma("#f1e6d6",b(-128,-44),b(-46,-44),b(-46,-6),b(-128,-2));forma("#c9b9a4",b(-46,-44),b(-34,-40),b(-34,-12),b(-46,-6));
    forma("#c5622b",b(-138,-42),b(-116,-70),b(-54,-70),b(-34,-42));forma("#16303f",b(-72,-84),b(-62,-84),b(-62,-66),b(-72,-66));
    [-118,-94].forEach(x=>{const [jx,jy]=b(x+7,-26);g.fillStyle=rad(jx,jy,30*S,[0,"rgba(255,196,110,.55)"],[1,"rgba(255,180,90,0)"]);g.fillRect(jx-30*S,jy-30*S,60*S,60*S);forma("#ffd38a",b(x,-35),b(x+14,-35),b(x+14,-17),b(x,-17));});forma("#7a3d1c",b(-68,-34),b(-55,-34),b(-55,-7),b(-68,-6));}
    // a torre: branca com faixas na cor da marca
    const topo=ly+20*S,pe=ch-17*S,lar=y=>(13+13*(y-topo)/(pe-topo))*S,sombra=lin(lx-26*S,0,lx+26*S,0,[0,"#b9b4ab"],[.35,"#fffaf0"],[.7,"#eadfce"],[1,"#7f8583"]),faixa=lin(lx-26*S,0,lx+26*S,0,[0,"#a84c1c"],[.35,"#f28a45"],[.7,"#d96f2e"],[1,"#7a3414"]);
    for(let i=0;i<5;i++){const y0=topo+(pe-topo)*i/5,y1=topo+(pe-topo)*(i+1)/5;forma(i%2?faixa:sombra,[lx-lar(y0),y0],[lx+lar(y0),y0],[lx+lar(y1),y1],[lx-lar(y1),y1]);}
    [.26,.52].forEach(k=>{const y=topo+(pe-topo)*k;forma("#ffcf86",[lx-3*S,y],[lx+3*S,y],[lx+3*S,y+10*S],[lx-3*S,y+10*S]);});
    forma("#14303f",[lx-20*S,topo-4*S],[lx+20*S,topo-4*S],[lx+16*S,topo+3*S],[lx-16*S,topo+3*S]);
    g.fillStyle="rgba(255,228,170,.9)";g.fillRect(lx-9*S,ly-12*S,18*S,28*S);g.fillStyle="#14303f";[-10,-1,8].forEach(x=>g.fillRect(lx+x*S,ly-12*S,2*S,28*S));
    forma("#c5622b",[lx-15*S,ly-12*S],[lx,ly-30*S],[lx+15*S,ly-12*S]);g.fillStyle="#14303f";g.fillRect(lx-1*S,ly-40*S,2*S,11*S);
    if(s>=0)facho(c,s);else facho(-c,-s);
    const fr=Math.pow(Math.abs(s),14),r=(46+150*fr)*S;g.globalCompositeOperation="lighter";g.fillStyle=rad(lx,ly,r,[0,`rgba(255,244,214,${.85})`],[.18,"rgba(255,214,140,.45)"],[1,"rgba(255,190,110,0)"]);g.fillRect(lx-r,ly-r,2*r,2*r);g.globalCompositeOperation="source-over";
    caixa.style.setProperty("--luz",(Math.pow(alto?Math.max(Math.abs(s),.2):Math.abs(c),alto?6:10)).toFixed(3));
  }
  function passo(a){if(!cv.isConnected)return;if(anda()){t+=Math.min(.05,(a-ant)/1000)*.62;desenhar();}ant=a;requestAnimationFrame(passo);}
  desenhar();if(reduz){new ResizeObserver(desenhar).observe(cv);return;}new ResizeObserver(()=>{desenhar();}).observe(cv);requestAnimationFrame(a=>{ant=a;passo(a);});
};
})();
