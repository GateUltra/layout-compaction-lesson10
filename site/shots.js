'use strict'
// Opening shots for the two reveals. All positions use elapsed seconds, not frames.
const Shots=(()=>{
 const pi=Math.PI,tau=2*pi
 function lens(c,x,y,r,color,alpha=1,flat=1){
  if(alpha<=0)return
  c.save();c.translate(x,y);c.scale(1,flat);c.globalAlpha*=Math.min(1,alpha)
  const g=c.createRadialGradient(0,0,0,0,0,r)
  for(let [n,k] of [[0,'fc'],[.14,'aa'],[.41,'42'],[1,'00']])g.addColorStop(n,color+k)
  c.fillStyle=g;c.fillRect(-r,-r,r*2,r*2);c.restore()
 }
 function pen(c,pts,color,thick,fill){
  c.beginPath();for(const p of pts)c.lineTo(...p)
  if(fill){c.closePath();c.fillStyle=fill;c.fill()}
  if(thick){c.lineWidth=thick;c.strokeStyle=color;c.stroke()}
 }
 function flash(c,w,h,p,x=w/2,y=h/2){
  if(p<=0||p>=1)return
  const k=Math.sin(pi*p)**2
  lens(c,x,y,w*(.16+.7*p),'#86ffdc',.6*k,.69)
  lens(c,x,y,w*.94,'#ffeda8',k,.036+.17*k)
  lens(c,x,y,h*.76,'#fffbd2',k,.64)
 }
 // Low camera skimming a copper bus. A succession of machined frames
 // passes the camera while the central socket opens onto the extrusion.
 function runway(c,w,h,t){
  const q=bound(t/1.25),z0=7*q+15*q**3,f=Math.min(w*1.12,h*1.08)
  const rx=w*(.5+.115*Math.sin(q*pi)*(1-q)),ry=h*(.397+.103*ease(q))
  c.save()
  c.fillStyle='#031819';c.fillRect(0,0,w,h)
  c.translate(rx,ry);c.rotate(-.165*(1-ease(q*1.13)))
  const proj=(x,y,z)=>[x*f/Math.max(.18,z-z0),y*f/Math.max(.18,z-z0)]
  const l=(a,b,col,sw=1)=>pen(c,[a,b],col,sw)
  const piece=(p,base,edge,weight=.66)=>pen(c,p,edge,weight,base)
  const mint='#78ffce',gold='#ffcb63'
  for(const side of [-1,1]){
   const g=c.createLinearGradient(0,0,0,side*h*.7)
   g.addColorStop(0,side===1?'#3f8868':'#13534c')
   g.addColorStop(.5,side===1?'#10403b':'#041e20');g.addColorStop(1,'#020f14')
   c.fillStyle=g;c.fillRect(-w*1.4,0,w*2.8,side*h*1.5)
  }
  // Parallel bus rails include displaced doglegs, contact holes and travelling pulses.
  for(let j=-21;j<=21;j++){
   const sign=j<0?-1:1,k=Math.abs(j),x=j*.226
   const col=k%4===1?gold:mint,z=11+(k%6)*2
   const path=[proj(x,2.46,z0+.7),proj(x,2.46,z),proj(x+sign*.65,2.46,z+1.34),proj(x+sign*.65,2.46,z0+56)]
   if(z<z0+1)path.splice(0,3,proj(x+sign*.65,2.46,z0+.65))
   pen(c,path,'#000f14',Math.max(2,5*f/560))
   pen(c,path,col+(k%2?'99':'66'),k%3?1.2:2.8)
   let p=2+((k*4.71+(j+26)*1.13+60-31*q)%21)
   const bar=v=>proj(x+sign*.65*bound((v-z)/1.34),2.46,v)
   l(bar(p+z0),bar(p+z0+1.9),col,1.85)
   l(bar(p+z0),bar(p+z0+.33),'#fffdd4',2.43)
   if(k%3===0)l(proj(x,-3,z0+.5),proj(x,-3,z0+45),col+'51',1.5)
  }
  for(let j=0;j<41;j++){
   const z=40-j
   if(z<=z0+.32)break
   l(proj(-5,2.47,z),proj(5,2.47,z),'#99ffcc30',.7)
   for(let s of [-1,1]){
    const x=2.67+.35*Math.cos(j*1.7+s),y=-1.15-3*(.5+.5*Math.sin(j*3.42+s)),d=z+1.06
    const a=(v,z0,x0=x)=>proj(x0*s,v,z0)
    const b=x+.28+.44*(j%4)
    const rim=j%3===0?'#fbd078':'#62c0a6'
    piece([a(y,z),a(y,d),a(2.5,d),a(2.5,z)],'#103d3d',rim+'90')
    piece([a(y,z),a(y,z,b+3),a(2.5,z,b+3),a(2.5,z)],j%2?'#092727':'#051e22',rim+'a0',.94)
    for(const off of [.09,.17,.36,.53,.74,1.12]){
     const top=y+off*.6,bot=2.33-off*.38
     l(a(top,z,x+off),a(bot,z,x+off),off===.36?rim:'#31816b78',off===.36?1.7:.82)
    }
    for(let u=0;u<7;u++){
     const v=.33*u-.45
     l(a(v,z),a(v,d),(u+j)%4?'#90d8b358':'#fff2a7',u===3?1.68:.8)
    }
    l(a(2.13,z),a(2.13,d),gold,2)
   }
  }
  // Repeating chamfered apertures, with brass locking pins on all four sides.
  function oct(r,z){
   const u=r*.81
   return [[-u,-r],[u,-r],[r,-u],[r,u],[u,r],[-u,r],[-r,u],[-r,-u],[-u,-r]].map(p=>proj(...p,z))
  }
  for(let z=34;z>z0+1;z-=5){
   const r=2.36,s=f/(z-z0)
   for(const [a,b,rim] of [[0,.32,'#08201d'],[.06,.13,'#bd813a'],[.073,.05,'#fff2b2'],[-.059,.05,'#98ffd8']])
    pen(c,oct(r+a,z),rim,s*b)
   for(let i=0;i<4;i++){
    c.save();c.rotate(i*pi/2)
    for(let u=-8;u<=8;u++){
     l(proj(u*.222,r-.12,z),proj(u*.222,r+.14,z),u%3===0?'#fff8c6':'#33705a',Math.max(.78,s*.085))
    }
    c.restore()
   }
  }
  lens(c,0,0,f*.49,'#3dffcb',.74)
  lens(c,0,0,f*.72,'#ffcf57',.89,.046)
  // A rising camera clears the last gate. The light trails lengthen during acceleration.
  for(let j=0;j<69;j++){
   const a=j*2.4,r=f*(.084+((j*.617+q*(.34+.48*(j%4))+q*q*.66)%1)*.91)
   const k=.8-.35*q*q
   c.globalAlpha=.14+.58*q
   l([Math.cos(a)*r*k,Math.sin(a)*r*k],[Math.cos(a)*r,Math.sin(a)*r],j%4?'#beffe1':'#ffcb58',j%5?1:2.6)
  }
  c.globalAlpha=1
  const radius=f*.88/(Math.max(.36,22.45-z0))
  c.rotate(.785*(1-ease(q)))
  for(let j=0;j<5;j++){
   let r=radius*(1.95-j*.24)
   c.lineWidth=radius*(j%2?.027:.083);c.strokeStyle=j%2?'#e4ffdb':'#ffc664'
   c.fillStyle=j===4?'#ffe592':'#062828'
   c.fillRect(-r,-r,2*r,2*r);c.strokeRect(-r,-r,2*r,2*r)
  }
  lens(c,0,0,2.68*radius,'#ffdf7b',.79)
  lens(c,0,0,radius,'#fffdf2')
  c.restore()
 }
 // One illuminated pad per possible arrangement of the six movable blocks.
 // Two nested sweeps visually filter the field from 720 down to one.
 function field(c,w,h,t){
  const s=Math.min(w,h),x=w*.5,y=h*.49
  const mass=ease((t-.45)/.75),dive=ease((t-1.49)/.46)
  const horizontal=w>=h,cols=horizontal?36:20,rows=720/cols
  const pitch=Math.min(.94*w/cols,.89*h/rows)*(1.32-.32*ease(t/.58)+dive*3.5)
  c.save()
  c.fillStyle='#041d1d';c.fillRect(0,0,w,h)
  lens(c,x,y,s*.72,'#118f75',.54)
  c.translate(x,y);c.rotate(.09*(1-ease(t/.83)))
  const radius=Math.hypot(cols,rows)*.54*(1-mass)
  for(let j=0;j<720;j++){
   const a=j%cols-cols/2,b=Math.floor(j/cols)-rows/2
   const D=Math.hypot(a,b),hot=Math.max(0,1-Math.abs(D-radius)*.56)
   const gain=ease((radius-D+.37)/1.7)
   const size=pitch*(.76+.075*Math.cos(j*14.1))* (.68+.32*gain+.18*hot)
   const px=a*pitch-size*.5,py=b*pitch-size*.5
   if(px>w*.75||px< -w*.75||py>h*.78||py< -h*.78)continue
   c.globalAlpha=.2+.75*gain
   c.fillStyle=j%7===0?'#257263':'#144a45'
   c.fillRect(px,py,size,size)
   c.strokeStyle='#88ebc5';c.lineWidth=.74
   c.strokeRect(px,py,size,size)
   c.fillStyle=j%17===0?'#fde794':'#69c39d'
   for(let u=0;u<2;u++)for(let v=0;v<3;v++)c.fillRect(px+size*(.1+.28*v),py+size*(.13+.43*u),size*((j+v)%5?.21:.12),size*.29)
   if(hot>0){c.globalAlpha=hot*.97;c.fillStyle='#ffce6c';c.fillRect(px,py,size,size)}
  }
  c.globalAlpha=1
  for(let k=0;k<3;k++){
   c.beginPath();c.arc(0,0,(radius+1+k*.8)*pitch,0,tau)
   c.strokeStyle=['#ffdfa1','#87ffd08c','#afffd352'][k];c.lineWidth=1.2;c.stroke()
  }
  const r=s*(.28-.027*mass+.18*dive)
  lens(c,0,0,r*1.65,'#021314')
  c.beginPath();c.arc(0,0,r,0,tau);c.fillStyle='#051e1efa';c.fill()
  for(let i=0;i<96;i++){
   const a=tau*i/96+t*.42
   const b=(d)=>[Math.sin(a)*r*d,Math.cos(a)*r*d]
   pen(c,[b(1.05),b(i%4===0?1.155:1.098)],i%4===0?'#ffdf90':'#a4ddbf98',i%4===0?1.5:.8)
  }
  for(let i=0;i<4;i++){
   const a=pi*.5*i-t*(.53+mass*1.15)
   c.strokeStyle=i%2?'#ffcc64':'#85f9ce';c.lineWidth=2.5
   c.beginPath();c.arc(0,0,r*.99,a,a+.98);c.stroke()
  }
  c.rotate(-.09*(1-ease(t/.83)))
  const one=t>=1.02
  const show=one?ease((t-1.02)/.2):1-ease((t-.87)/.15)
  c.save();c.scale(show,show)
  c.textAlign='center';c.textBaseline='middle'
  c.fillStyle=one?'#ffdb86':'#fff8e3'
  c.shadowColor=one?'#ffc35288':'#6effc380';c.shadowBlur=20
  c.font='bold '+(r*(one?1.16:.79))+'px dm, sans-serif'
  c.fillText(one?'1':'720',0,-.11*r)
  c.shadowBlur=0;c.fillStyle=one?'#ffdf9c':'#9bedcd'
  c.font='bold '+Math.max(10,r*.16)+'px dm, sans-serif'
  c.fillText(one?T('VALID LAYOUT','种合规排法'):T('POSSIBLE LAYOUTS','种可能的排法'),0,.5*r)
  c.restore()
  c.restore()
 }
 return {field,runway,flash}
})()
