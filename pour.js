function pourScene(t,move){
 const focus=move(4.1,.75)-move(9.65,.8)+move(30,.75), close=move(10,.55)-move(16.9,.75), shift=move(17,.7)-move(22,.7);
 function oval(x,y,w,h,color){c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fillStyle=color;c.fill()}
 function glass(name,amount,color,angle,x,y,scale){
 group(x,y,angle,scale,()=>{
 oval(0,317,189,24,'#32214023');
 box(0,0,350,630,48,'#ffffff66',44);
 box(0,0,338,617,43,'#ffffff99');
 let level=274-amount*8.6;
 c.save();c.beginPath();c.roundRect(-157,-275,314,555,32);c.clip();
 let cola=c.createLinearGradient(-157,0,157,0);['#942e09','#4d1609','#260d08','#441309','#a53709'].forEach((v,i)=>cola.addColorStop(i/4,v));
 c.fillStyle=cola;c.fillRect(-157,level,314,300-level);
 oval(0,level,158,20,'#cf6628');oval(0,level+5,155,14,'#772405');
 for(let n=0;n<64;n++){let h=274-level,p=(t*(.12+n%5*.04)+n*.617)%1;oval(Math.sin(n*17)*141,271-h*p,2+n%4,2+n%4,'#ffbd6960')}
 c.restore();
 for(let i=1;i<=12;i++)box(-123,274-i*43,i%2?26:48,5,2,i*5>amount?'#44344888':'#ffffffb0');
 box(132,-13,13,514,7,'#fff6');oval(0,-282,168,26,'#fff8');oval(0,-282,154,19,'#6f5c7025');
 box(0,76,222,94,47,color,15);text(name,0,73,61,'white');
 if(t>=7.5)text(`${Math.round(amount)} cl`,0,188,61,'white');
 });}
 const match=move(22,.9),travel=move(.1,.8),bob=9*Math.sin(t*2.1)*(1-match);
 if(t<4.1||t>=10.2&&t<17.4||t>=22.5)glass('coke',t<4.1?50:35+15*move(13.35,.82),'#ce3727',-.13*(1-travel+focus)-.065*(1-move(4)),1112+223*close-580*focus,527+bob+770*focus+95*(1-travel),1+.1*close);
 if(t<4.1||t>=17.4)glass('pepsi',t<4.1?50:60-10*move(20.6,.9),'#2449ac',.11*(1-move(4))+.1*focus,1558+470*focus-223*shift,527-bob+790*focus+170*(1-move(.32,.8)),1+.1*shift);
 if(focus>0)glass('bigi',60,'#bc5225',-.34*(1-focus),1335,515-940*(1-focus),1.07);
 const white=(t>=10.2&&t<17.4)||(t>=22.5&&t<27.2);
 const title=t<4.5?'nigeria':t<10.2?'earlier offer':t<17.4?'sept 2019':t<22.5?'2020':t<29.15?'same price, same size':t<30.5?'₦200 / litre':'earlier offer';
 text(title,1335,105,57,white?'white':ink);
 const price=t>=32.1?'≈ ₦167 / litre':t>=21.5&&t<22.5?'−10 cl':t>=14.8&&t<17.4?'+15 cl':'₦100';
 group(1335-188*close+188*shift,872+6*Math.sin(t*3),-.05*(1-match),.8+.2*move(.1),()=>{box(0,0,price.length>7?490:310,142,71,'white',34);text(price,0,-3,price.length>7?65:87,red)});
 if(t>22.5&&t<30){let p=move(22.5,.55)*(1-move(29.55));box(1335,371,500*p+1,7,3,'white')}
}
