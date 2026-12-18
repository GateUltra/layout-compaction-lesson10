'use strict';
// Orthographic, time-addressable miniature. Map coordinates are shared with the live pass simulator.
const CityLens=(()=>{
 const PI=Math.PI
 const mix=(x,y,t)=>x+(y-x)*t,clamp=x=>Math.max(0,Math.min(1,x)),S=x=>clamp(x)**2*(3-2*clamp(x))
 function frame(canvas,t,amount,opt={}){
  if(!canvas)return
  let c=canvas.getContext('2d'),hi=opt.dark,sz=opt.size||1,angle=opt.yaw??(.245+.065*Math.sin(t*.22)-.07*amount),ca=Math.cos(angle),sa=Math.sin(angle),el=opt.pitch??(.545+.08*amount+.026*Math.sin(t*.4)),cz=Math.sqrt(1-el*el)
  const k=sz*(hi?26:28.8),oy=opt.cy??mix(215,176,amount),ox=opt.cx??448
  if(canvas.width!==1792){canvas.width=1792;canvas.height=800}
  c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,896,400);c.lineCap='round';c.lineJoin='round'
  const P=(x,y,z=0)=>[ox+k*((x-10)*ca+(y-3.45)*sa),oy+k*(((x-10)*sa-(y-3.45)*ca)*el-z*cz)]
  function gradient(x,y,X,Y,...cols){let g=c.createLinearGradient(x,y,X,Y);cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v));return g}
  function poly(pts,f,e,w=.72){c.beginPath();for(const [x,y] of pts)c.lineTo(x,y);c.closePath();if(f){c.fillStyle=f;c.fill()}if(e){c.strokeStyle=e;c.lineWidth=w;c.stroke()}}
  function line(pts,color,w=1){c.beginPath();for(let v of pts)c.lineTo(...v);c.strokeStyle=color;c.lineWidth=w;c.stroke()}
  function dot(pt,rx,ry,color,edge,w=1){
   c.beginPath();c.ellipse(...pt,rx,ry,0,0,2*PI);c.fillStyle=color;c.fill();if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke()}
  }
  const quad=(x,y,w,d,z=0)=>[P(x,y,z),P(x+w,y,z),P(x+w,y+d,z),P(x,y+d,z)]
  const flat=(x,y,w,d,z,f,e,sw)=>poly(quad(x,y,w,d,z),f,e,sw)
  const wall=(x,y,w,h,z,r,f,e,l)=>poly([P(x,y,z),P(x+w*(1-r),y+w*r,z),P(x+w*(1-r),y+w*r,z+h),P(x,y,z+h)],f,e,l)
  function box(x,y,w,d,z,h,pal,outline,width=.73){
   wall(x,y,w,h,z,0,pal[1],outline,width);wall(x+w,y,d,h,z,1,pal[2],outline,width)
   flat(x,y,w,d,z+h,pal[0],outline,width)
  }
  function label(x,y,text,color='#113d35',font='bold 12px mono',align='center'){
   c.fillStyle=color;c.textAlign=align;c.font=font;c.fillText(text,x,y)
  }
  const fade=(p,fn)=>{if(p<=0)return;c.save();c.globalAlpha*=clamp(p);fn();c.restore()}
  const dark='#103c35',white='#fff7df',cream=['#fff8df','#e1d3ac','#bca987'],wood=['#f3c27c','#b3753e','#81522f'],cool=['#e8f5ed','#a6c5be','#6d9390'],gold=['#ffe5a1','#d7973a','#ae6528']
  let street=1-S((amount-.06)/.69),metal=S((amount-.16)/.8)
  // The chip carrier grows from the sidewalk; its bond pads and copper fan-out occupy the former road reserve.
  const edge=mix(2.4,3.1,amount)
  function floatingBase(){
   let pts=quad(-edge,-2.4,20+edge*2,11.8,-.76)
   c.save();c.shadowColor=hi?'#010d12aa':'#16443856';c.shadowBlur=hi?44:27;c.shadowOffsetY=hi?31:17;poly(pts,hi?'#09262a':'#486b54');c.restore()
   box(-edge,-2.4,20+edge*2,11.8,-.82,.82,['#26685a','#25463e','#102f2c'],'#15352e',1.2)
   for(let j=0;j<3;j++)line([P(-edge,-2.4,-.16-j*.23),P(20+edge,-2.4,-.16-j*.23),P(20+edge,9.4,-.16-j*.23)],['#759576','#102d2c','#b39b64'][j],1)
   fade(street,()=>{
    flat(-edge,-2.4,20+edge*2,11.8,0,'#9cb988','#3b674d',1)
    flat(-edge+.15,-2.25,20+edge*2-.3,11.5,.01,'#c4d5a6')
   })
  }
  function road(){
   const asphalt='#496068',chalk='#fffbdb'
   for(let j of [-.72,7.32]){
    flat(-edge,j-.97,20+edge*2,1.94,.018,asphalt,'#f4ecd0',1.4)
    for(let i=-2;i<22;i+=.94)if(Math.abs(i-5.8)>1.2&&Math.abs(i-13.8)>1.2)flat(i,j-.026,.48,.055,.03,chalk)
   }
   for(let x of [6,14]){
    flat(x-1.08,-2.4,2.16,11.8,.022,asphalt)
    for(let b of [-1,1])line([P(x+b*1.02,.3,.02),P(x+b*1.02,6.31,.02)],'#fcf3c6',.94)
    for(let y=.9;y<6;y+=.77)flat(x-.029,y,.058,.42,.03,'#ffdc73')
    for(let y of [.44,5.68])for(let i=0;i<8;i++)flat(x-.94+i*.245,y,.134,.51,.04,chalk)
    for(let y of [-.72,7.32])for(let i=0;i<7;i++)for(let j of [-1.72,1.25])flat(x+j,y-.78+i*.24,.48,.13,.04,chalk)
   }
   for(let [x,w] of [[-1.2,5.9],[7.36,5.28],[15.32,6.14]]){
    box(x,.45,w,5.65,.03,.115,['#e6ddbe','#a8987c','#8c907c'],'#77836f',.5)
    for(let i=x+.26;i<x+w-.1;i+=.58)line([P(i,.47,.15),P(i,6.06,.15)],'#bcb6a243',.7)
    for(let y=1;y<6;y+=.54)line([P(x,y,.15),P(x+w,y,.15)],'#bcb6a24d',.7)
   }
  }
  function car(x,y,i,vert=0){
   let col=[['#ffe4a0','#eea431','#ad672c'],['#f9fbeb','#d9e3da','#b3c5bf'],['#a8c6d2','#486f7e','#254b56'],['#a4ceb4','#427c67','#215644']][i%4]
   let w=vert?.46:1.03,h=vert?1.03:.46
   flat(x+.04,y-.06,w+.06,h+.09,.055,'#19342e8c')
   box(x,y,w,h,.095,.185,col,'#264338',.66)
   box(x+w*.21,y+h*.12,w*.58,h*.77,.28,.154,[col[0],'#244955','#274452'],'#24403d',.5)
   for(let b of [.19,.8])dot(P(x+w*b,y,.13),2.5,2.6,'#192f2e','#839387',.55)
   wall(x+.028,y,.08,.048,.185,0,'#fff3ab')
  }
  function tree(x,y,j,scale=1){
   let h=(.62+.095*(j%3))*scale,r=(.34+.044*(j%4))*scale
   dot(P(x+.14,y+.14,.166),k*r*1.25,k*r*.61,'#16423542')
   line([P(x,y,.15),P(x,y,h+.16)],'#5e5030',2.9*scale)
   let [cx,cy]=P(x,y,h+.22)
   let g=c.createRadialGradient(cx-r*k*.31,cy-r*k*.49,1,cx,cy,r*k)
   let palette=j%4===0?['#e9d679','#c4a53e','#6b712d']:j%3===1?['#bddd83','#73a767','#286148']:['#d8e89e','#88b862','#2b7354']
   palette.forEach((v,i)=>g.addColorStop(i*.5,v))
   dot([cx,cy],k*r,k*r*1.15,g,'#345e407a',.72)
   dot([cx-r*k*.38,cy-r*k*.37],k*r*.31,k*r*.41,'#f7ffe252')
  }
  function lamp(x,y){
   let a=P(x,y,.16),b=P(x,y,1.21),d=P(x+.23,y,1.35)
   line([a,b,d],dark,1.55);dot(a,2.1,1.4,dark);dot(d,3.4,2.1,'#fff3ab',dark,.9)
  }
  function tower(i,f){
   let [x,y,w,d]=city[i],n=[7,5,10][i],height=.565,top=.22+height*n*f,shade=['#1c6871','#875824','#23556b'][i],roof=i===1?cream:cool
   const glass=i===0?['#478d89','#235c62','#143f47']:i===1?['#ffd896','#b88340','#754920']:['#84aec1','#32657a','#254755']
   const ledge=i===1?['#fff5ca','#ebbd70','#ab7b40']:['#edf5e1','#c0d7c9','#7a9aa0']
   box(x,y,w,d,.16,.13,ledge,dark)
   for(let j=0;j<n;j++){
    let z=.26+j*height*f,hw=height*f
    let ix=i===2?j>6?.47:j>3?.24:.085:i===1&&j>2?.36:.1,wx=w-2*ix,dy=d-2*ix
    box(x+ix,y+ix,wx,dy,z,hw,glass,shade,.6)
    for(let r of [0,1]){
     let span=r?dy:wx,cnt=Math.floor(span/.405),dw=span/cnt
     for(let a=0;a<cnt;a++){
      let bright=(a*3+j*7+5*i+7*r)%13<3,face=r?(bright?'#f9c777':'#5a868f'):(bright?'#ffdf98':['#8cbab5','#95bdc1','#73a1ac','#5b909a'][(a+j*2)%4])
      let xx=r?x+w-ix:x+ix+a*dw+.042,yy=r?y+ix+a*dw+.042:y+ix
      wall(xx,yy,dw-.083,hw*.62,z+.18*hw,r,face)
      wall(xx,yy,dw-.083,hw*.12,z+.18*hw,r,r?'#d6eeeb4f':'#ffffff7a')
     }
    }
    box(x+ix-.056,y+ix-.056,wx+.112,dy+.112,z+hw*.88,hw*.12,ledge,shade,.47)
    if(i===0||i===2)for(let j=0;j<4;j++)wall(x+ix+wx*j/4,y+ix,.066,hw,z,0,'#e9f4dc')
    if(j===n-1){
     flat(x+ix+.15,y+ix+.15,wx-.3,dy-.3,z+hw+.01,i===1?'#c6a979':'#9db5ad','#658882',.7)
     top=z+hw
    }
   }
   let W=i===2?.77:.55
   box(x+W,y+W+.22,1.2,.93,top,.31*f,roof,shade)
   for(let a=0;a<2;a++){let pt=P(x+W+.32+a*.58,y+W+.72,top+.317*f);dot(pt,6,4,'#526e72','#fff9d9');dot(pt,2,1.4,'#e4e8cf')}
   for(let j=0;j<4;j++)flat(x+2.14,y+W+.31+j*.26,1,.19,top+.014,i===1?'#9c7137':'#496d79','#f9eed1',.52)
   if(i===1){
    box(x+1.32,y+1.2,1.37,1.21,top,.86*f,cream,shade)
    let [ax,ay]=P(x+2,y+1.2,top+.41*f)
    dot([ax,ay],7,7*f,white,shade,1.2);line([[ax-2,ay-2*f],[ax,ay],[ax+3,ay-f]],shade,1.1)
    poly([P(x+1.23,y+1.1,top+.86*f),P(x+2.79,y+1.1,top+.86*f),P(x+2,y+1.8,top+1.66*f)],'#487c68',dark)
    poly([P(x+2.79,y+1.1,top+.86*f),P(x+2.79,y+2.5,top+.86*f),P(x+2,y+1.8,top+1.66*f)],'#19493e',dark)
    for(let j=0;j<10;j++)flat(x+.22+j*.355,y-.34,.36,.52,.29+.55*f,j%2?'#fbefc1':'#d18b30',shade,.4)
    top+=1.68*f
   }else {
    line([P(x+1.21,y+d-.94,top),P(x+1.21,y+d-.94,top+1.13*f)],dark,1.67)
    dot(P(x+1.21,y+d-.94,top+1.13*f),2.8,2.8,'#ecc154',dark)
    box(x+.3,y-.22,1.64,.46,.3+.47*f,.086*f,roof,shade)
   }
   return top
  }
  function silicon(){
   const copper=gradient(70,190,804,238,'#f6bc4d','#fff3ad','#b76729','#ffe698','#ac742c','#ffd98a')
   flat(-edge,-2.4,20+edge*2,11.8,.01,'#10493e','#052e29',2)
   flat(-edge+.18,-2.22,20+2*edge-.36,11.44,.015,'none','#7dbea1',1)
   const rim=['#f7cd77','#b26f28','#895528']
   for(let j=0;j<43;j++){
    let x=-2.38+j*.58
    for(let i of [-1,1]){
     let y=i<0?-2.04:8.64
     box(x,y,.34,.57,.02,.055,rim,'#825425',.41)
     const q=i<0?-.73:7.83
     line([P(x+.16,y+.27,.03),P(x+.16,y-i*.18,.03),P(x*.86+1.55,q,.03)],j%3?'#a4c2a283':'#eacc7ab0',.86)
    }
   }
   for(let j=0;j<16;j++)for(let b of [0,1]){
    let x=b?22.19:-2.86,y=-1.47+j*.627
    box(x,y,.54,.35,.012,.061,rim,dark,.45)
    line([P(x+.25,y+.18,.026),P(b?21.48:-1.49,y+.18,.026),P(b?21.1:-1.15,y*.81+.85,.026)],'#c1dfafaa',.68)
   }
   const irid=gradient(...P(0,3),...P(21,4),'#33516b','#638e94','#2a6c71','#836458','#586084','#346977','#549b85')
   box(-1.32,-.96,22.64,8.94,.05,.31,[copper,'#704119','#b17838'],'#123930')
   box(-1.15,-.81,22.3,8.64,.36,.105,[irid,'#1d4554','#1b343d'],'#172f36')
   flat(-1.04,-.68,22.08,8.36,.5,'none','#fbf0b5',1)
   for(let row=0;row<10;row++)for(let j=0;j<25;j++){
    let x=-.85+j*.87,y=-.5+row*.796,r=(j*5+row*13)%9
    let shade=['#456473','#28435b','#5e807d','#444960','#5d5457','#356872','#68667c','#283c53','#7f7761'][r]
    flat(x,y,.795,.725,.51,shade,r%2?'#92bbad':'#b2aba1',.54)
    for(let q=0;q<4;q++)flat(x+.067+q*.183,y+.074,.09,.56,.512,r%3?'#aeebdc51':'#f4dfa38f')
   }
   for(let j=0;j<6;j++){
    let x=4.4+j*.51
    for(let i=0;i<2;i++){
     let a=x+i*8
     line([P(a,.13,.52),P(a,2.58+j*.31,.52),P(a+.52,3.1+j*.31,.52),P(a+.52,6.58,.52)],j%2?'#f7bf66':'#b7ecdc',1)
     dot(P(a,.16,.52),1.72,1.3,white)
    }
   }
  }
  function dieCell(i){
   let [x,y,w,d]=(opt.final?Y:city)[i],au=i===1
   box(x,y,w,d,.52,.19,au?['#b68036','#754218','#5c4325']:['#30636c','#163446','#122d39'],dark,1)
   flat(x+.05,y+.05,w-.1,d-.1,.716,'none',au?'#ffe385':'#c0ebef',1.3)
   for(let j=0;j<4;j++)for(let h=0;h<(i===2?5:3);h++){
    let a=x+.16+j*.94,b=y+.16+h*.94
    flat(a,b,.8,.8,.73,au?'#875630':'#173842',au?'#ffd577':'#89bcce',.55)
    for(let q=0;q<6;q++)flat(a+.092+q*.109,b+.11,.052,.58,.745,au?'#ffe298':'#86b6c3')
   }
   for(let j=0;j<13;j++)flat(x+.16+j*.29,y-.055,.13,.17,.72,'#f7e79b')
   dot(P(x+w/2,y+d/2,.82),13,13,'#102e35','#ffe0a6',1.4)
   let [lx,ly]=P(x+w/2,y+d/2,.82);label(lx,ly+5,'ABC'[i],white,'bold 15px mono')
  }
  floatingBase()
  fade(street,()=>{
   road()
   for(let j=0;j<8;j++){let vx=((t*(j%2?-1.64:1.72)+j*6.7+480)%23)-2
    car(vx,(j%2?7.46:6.74),j)}
   for(let j=0;j<3;j++){
    let [x,y,w,d]=city[j]
    poly([P(x,y,.16),P(x+w,y,.16),P(x+w+1.31,y+1.4,.16),P(x+w+1.31,y+d+1.4,.16),P(x+1.31,y+d+1.4,.16),P(x,y+d,.16)],'#17413442')
   }
   for(let j=0;j<21;j++)tree(-1.98+j*1.18,8.79,j,.94)
   for(let j=0;j<10;j++)tree([-1,.9,2.5,4.45,7.55,10.54,12.3,15.55,20.55,21.5][j],5.89,j,.85)
   for(let j=0;j<4;j++)car([5.26,6.2,13.28,14.14][j],1.59+((t*(j%2?-1.25:1.34)+j*3.1+130)%4.2),j,1)
  })
  fade(S(amount/.62),silicon)
  const endpoints=opt.final?[0,14]:[4,16],posts=endpoints.map(x=>P(x,7,.8+1.55*street))
  fade(street,()=>{for(let j of [4,10,16]){line([P(j,7),P(j,7,2.6*street)],dark,3.5);line([P(j-.22,7,2.4*street),P(j+.22,7,2.4*street)],'#c48734',4)}})
  const pulse=clamp((t-2)*.36)
  fade(hi?1:.65+.35*pulse,()=>{
   line(posts,'#4b3f1d',5.3);line(posts,'#ffb738',3.9);line(posts,'#fff1a3',1.6)
   for(let j of [...endpoints,mix(...endpoints,(t*.31)%1)])dot(P(j,7,.8+1.55*street),4.1,4.1,'#fff4a3','#c28324',1.7)
  })
  let roof=[]
  for(let i=0;i<3;i++){
   let f=1-S((amount-i*.065)/.7)
   if(f>.04)fade(Math.min(1,f*3),()=>{roof[i]=tower(i,f)})
   fade(S((amount-i*.065-.31)/.42),()=>dieCell(i))
  }
  fade(street,()=>{
   for(let j=0;j<13;j++){
    let x=[-.85,.36,2.78,4.52,7.61,8.55,11.31,12.32,15.6,20.61,21.18,-1.6,3.65][j]
    tree(x,j===12?1.31:.74,j,.8+j%2*.27)
   }
   for(let x of [1.74,4.6,7.48,10.5,12.53,15.47,20.52])lamp(x,.52)
   for(let i=0;i<7;i++)car(((t*(i%2?-1.61:1.61)+i*6.48+460)%23)-2,i%2?-.53:-1.42,i)
   for(let x of [-1.9,2,4.1,8,9.42,12.5,16.3,21,18.9])tree(x,-2.1,Math.floor(2*x+7),.76)
  })
  fade(metal,()=>{
   let beam=(t*.22)%1*36-7
   c.save();poly(quad(-1.1,-.79,22.2,8.6,.87),'#ffffff00');c.clip()
   flat(beam,-2,2,12,.85,gradient(...P(beam,0),...P(beam+2,0),'#faffee00','#effffe38','#ffffef00'))
   c.restore()
   const width=opt.final?14:20,low=opt.final?0:1
   line([P(0,low,.94),P(0,7,.94),P(width,7,.94),P(width,low,.94),P(0,low,.94)],'#ffedb9cd',1.4)
   if(opt.final){
    flat(14.15,0,5.85,7,.94,'#224b42ac','#c1ecd2',1.25)
    for(let i=0;i<12;i++){
     let x=14.16+i*.49
     line([P(x,.05,.95),P(x,6.95,.95)],'#9bc79169',1)
    }
    let [x,y]=P(17.1,3.5,1)
    c.fillStyle='#0e3b35';c.beginPath();c.roundRect(x-65,y-27,130,54,10);c.fill()
    label(x,y-4,'14 × 7 = 98',white,'bold 15px mono')
    label(x,y+17,'−18.3%','#ffd169','bold 16px mono')
   }
  })
  if(!hi){
   fade(S((t-3)/2)*(1-S((amount-.05)*4)),()=>{
    roof.forEach((h,i)=>{
     let [x,y,w,d]=city[i],[px,py]=P(x+w/2,y+d/2,h+.06)
     line([[px,py-2],[px,py-23]],dark,1.2);dot([px,py-29],12,12,white,dark,1.4);label(px,py-24,'ABC'[i],dark,'bold 14px mono')
    })
   })
   if(t>11&&t<19)fade(S((t-11)/1.4)*S((19-t)/1.4),()=>{
    for(let x of [4,12]){
     const a=P(x,1.33,.24),b=P(x+4,1.33,.24),m=P(x+2,1.33,.24)
     line([a,b],white,5);line([a,b],dark,1.5);dot(m,13,13,'#ffcf6a',dark,1.5);label(m[0],m[1]+5,'4',dark,'bold 15px mono')
    }
   })
   fade(metal*(opt.final?1:S((ox-384)/64)),()=>{label(29,35,'Si   /   01','#236956','bold 13px mono','left');label(29,56,T('ACTIVE DIE','芯片裸片'),dark,'700 15px dm','left')})
  }
 }
 return {frame}
})()
