'use strict'
const Impact=(()=>{
 let frozen=false,last=0,elapsedMs=0,scene,modeClip,finish,seen
 const diorama=document.createElement('canvas')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 // Count only visible playback time, even if the lesson ends in a background tab.
 document.addEventListener('visibilitychange',()=>{last=0})
 const pi=Math.PI,turn=2*pi
 const switchMotion=()=>'<div class="shotControls">'+button('intro','','introBtn')+button('motion','','motionBtn')+'</div>'
 function outro(){
  return `<canvas id="closingScene" aria-hidden="true"></canvas>${switchMotion()}<div class="outText">
   <div class="signalTag">${I('check',16)} ${T('Lesson complete','本课完成')}<i></i> ${done.size}/3 ${T('activities','课堂操作')}</div>
   <h2>${T('You reclaimed <br><em>22</em> squares.','收回 <em>22</em> 平方格')}</h2>
   <div class="mathStrip"><b>120</b> ${I('arr',22)} <b>98 u²</b> <span>−18.3%</span></div>
   <div class="nextLabel">${T('NEXT  /  CITY PLANNING LAB','下一站　/　芯片城市工坊')}</div>
   <p>${T('Three districts. Seven critical nets in the final test. Can you keep every wire within budget?','三个街区，难度逐级提升。最后七条关键线，你能让每一条都达标吗？')}</p>
   ${button('challenge',I('layers',21)+T('Try a harder case','试试更难的')+I('arr',19),'takeLead')}
   <div class="afterLinks">${button('replay',I('undo',17)+T('Replay','重看'))+button('practice',I('pencil',17)+T('Practice','练习'))}</div>
  </div>`
 }
 function briefing(){
  return `<canvas id="summit" aria-hidden="true"></canvas>${switchMotion()}<div class="missionCopy">
   <div class="signalTag"><span class="rank">❯❯❯</span> ${T('FINAL DISTRICT','最终关')}　03 / 03</div>
   <h3>${T('Seven critical nets','七条关键线')}</h3>
   <div class="odds"><span><b>720</b> ${T('layouts','种排法')}</span><i></i><span><b>1</b> ${T('solution','个解')}</span></div>
   <p>${T('Keep both rows within 17 units. Can you fit seven wires into a budget of 42, with none longer than 7?','两排各限 17 格。七条线合计最多 42 格，任何一条都不能超过 7 格。')}</p>
   ${button('launch',T('Take the controls','接管版图')+I('arr',18),'takeLead')}
  </div>`
 }
 function rules(){
  const labels=[[T('Area','占地面积'),'119'],[T('Total length','总线长'),'42'],[T('Longest wire','最长单线'),'7']]
  return `<section class="goal missionRules"><h3>${T('Three limits, one layout','三项限制，缺一不可')}</h3>${labels.map(([k,v],i)=>'<div class="briefRule"><i>'+pad(i+1)+'</i>'+k+'<b>≤ '+v+'</b></div>').join('')}<p>${T('A and H keep their slots. Swap B through G. Each row slides left, leaving one gap between neighbours.','A、H 的槽位固定。在 B 到 G 之间交换，模块自动靠左，相邻模块间留一格。')}</p></section>`
 }
 function syncSwitch(running){
  const bar=scene.parentElement.querySelector('.shotControls')
  const b=bar.querySelector('.motionBtn'),intro=bar.querySelector('.introBtn')
  b.hidden=reduced.matches&&!running
  b.innerHTML=I(frozen?'play':'pause',14)
  b.title=frozen?T('Resume motion','继续动画'):T('Pause motion','暂停动画')
  b.setAttribute('aria-label',b.title)
  const label=running?T('Skip intro','跳过入场'):T('Replay intro','重播入场')
  intro.innerHTML=I(running?'arr':'undo',15)+'<span>'+label+'</span>'
  intro.title=intro.textContent
  intro.setAttribute('aria-label',intro.title)
 }
 function toggleMotion(){
  frozen=!frozen
  last=0;seen='';update(performance.now())
 }
 function toggleIntro(){
  start(scene.dataset.stage==='intro')
 }
 function start(instant=false){
  scene=by('summit')||by('closingScene')||by('districtScene')
  modeClip=scene.id==='summit'?'expert':scene.id==='districtScene'?'city':'end'
  finish=({end:3.74,expert:4.32,city:3.1})[modeClip]
  frozen=false
  elapsedMs=instant?finish*1000:0
  last=0;seen=''
  update(performance.now())
 }
 function reveal(age){
  const panel=scene.parentElement.querySelector('.missionCopy,.outText,.entryCopy')
  const a=modeClip==='end'?2.35:modeClip==='expert'?3.08:1.98
  const kids=Array.from(panel.children)
  for(const [i,child] of kids.entries()){
   const p=bound((age-a-.14*i)/.52),f=1-(1-p)**3
   child.style.opacity=String(ease(p))
   child.style.transform='translate('+((1-f)*(scene.clientWidth<560?0:-32))+'px,'+(1-f)*13+'px)'
   child.style.visibility=p<.02?'hidden':'visible'
  }
  const counter=panel.querySelector('h2 em')
  if(counter){
   const n=String(Math.round(22*ease((age-a-.12)/.59)))
   if(counter.textContent!==n)counter.textContent=n
  }
 }
 function update(now){
  if(document.hidden||!scene?.isConnected||!scene.offsetWidth||(last&&now-last<22))return
  // All entrances play once. Reduced motion only stops the continuous backdrop.
  const next=elapsedMs+(last&&!frozen?now-last:0)
  const age=(reduced.matches?Math.min(next,finish*1000):next)/1000
  const running=age<finish
  const stamp=[scene.clientWidth,scene.clientHeight,frozen,reduced.matches,running].join('-')
  if(seen===stamp&&(frozen||(!running&&(reduced.matches||now-last<32))))return
  if(running||seen!==stamp)reveal(age)
  if(seen!==stamp){
   seen=scene.dataset.view=stamp
   scene.dataset.stage=running?'intro':'idle'
   syncSwitch(running)
  }
  elapsedMs=age*1000
  last=now
  render(scene,age,modeClip==='expert',modeClip==='city')
 }
 // Project the package, buses, and all moving signal fronts in the same world space.
 function render(canvas,t,expert,city){
  const w=canvas.clientWidth,h=canvas.clientHeight,ratio=Math.min(2,Math.max(1,devicePixelRatio))
  const W=Math.round(w*ratio),H=Math.round(h*ratio)
  if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
  const c=canvas.getContext('2d',{alpha:false})
  c.setTransform(ratio,0,0,ratio,0,0)
  const compact=w<560,small=Math.min(w,h)
  c.lineJoin='round';c.lineCap='round'
  // Hard cut on the moving light front. The portal and the die share a centre.
  const cut=expert?1.775:1.218
  if(!city&&t<cut){
   if(expert)Shots.field(c,w,h,t);else Shots.runway(c,w,h,t)
   Shots.flash(c,w,h,(t-cut+.196)/.392)
   return
  }
  const entering=city&&t<.90
  const u=city?t-.90:t-cut, zoom=1-ease(u/(expert?1.68:1.38)), e=ease(u/.78)
  const slide=ease((u-(expert?.89:city?.51:.79))/(expert?1.09:.98))
  const pivot=entering?ease(t/.90):0
  const lock=expert?1.09:.98
  const hit=Math.max(0,u-lock)
  const recoil=.053*Math.sin(18*hit)*Math.exp(-6*hit)
  const idleUnit=compact?Math.min(w*.032,h*.024):Math.min(w*(expert?.0227:.0236),h*(expert?.049:.046))
  const unit=entering?Math.min(w*.029,h*.046)*(1+4.8*pivot**2):lerp(small*(expert?.037:.044),idleUnit,slide)*(1+zoom*(expert?.46:.73)+recoil)
  const cx=w*lerp(.5,compact?.5:expert?.704:.725,slide)
  const cy=entering?h*.53+unit*(1.3+1.7*pivot):h*lerp(expert?.539:.58,compact?expert?.287:.306:expert?.598:.61,slide)+Math.sin(t*1.2)*unit*.11
  const yaw=entering?.79*(1-pivot):(expert?-.24:.575)+Math.sin(t*(expert?.47:.39))*(expert?.088:.135)+zoom*(expert?-.96:.83)
  const pitch=entering?.47+.48*pivot:lerp((expert?.66:.51)+.063*Math.sin(t*.71),expert?.86:.34,zoom)
  const cs=Math.cos(yaw),sn=Math.sin(yaw),up=Math.sqrt(1-pitch*pitch)
  function P(x,y,z=0){
   let u=x*cs-y*sn,d=x*sn+y*cs
   let lens=unit/(1-(d*up+z*pitch)/105)
   return [cx+u*lens,cy+(d*pitch-z*up)*lens]
  }
  function path(points,closed=false){
   c.beginPath();for(const p of points)c.lineTo(p[0],p[1]);if(closed)c.closePath()
  }
  function line(points,stroke,weight=1){
   path(points);c.lineWidth=weight;c.strokeStyle=stroke;c.stroke()
  }
  function fill(points,f,ed,L=1){
   path(points,true);c.fillStyle=f;c.fill()
   if(ed){c.strokeStyle=ed;c.lineWidth=L;c.stroke()}
  }
  function grad(a,b,...colors){
   let g=c.createLinearGradient(...a,...b)
   colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col))
   return g
  }
  function bloom([x,y],r,hue,amt=1,sy=1){
   if(amt<=0||r<=0)return
   c.save();c.translate(x,y);c.scale(1,sy);c.globalAlpha*=Math.min(1,amt)
   const g=c.createRadialGradient(0,0,0,0,0,r)
   g.addColorStop(0,hue+'fa');g.addColorStop(.25,hue+'79');g.addColorStop(.58,hue+'20');g.addColorStop(1,hue+'00')
   c.fillStyle=g;c.fillRect(-r,-r,2*r,2*r);c.restore()
  }
  function dot([x,y],r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,turn);c.fill()}
  function slab(x,y,a,b,z,th,top,side,edge,sw=.9){
   const z1=z-th
   const j=sn>0?x+a:x
   fill([P(j,y,z),P(j,y+b,z),P(j,y+b,z1),P(j,y,z1)],side[1],edge,sw)
   fill([P(x,y+b,z),P(x+a,y+b,z),P(x+a,y+b,z1),P(x,y+b,z1)],side[0],edge,sw)
   tile(x,y,a,b,z,top,edge,sw)
  }
  function tile(x,y,a,b,z,f,edge,l){fill([P(x,y,z),P(x+a,y,z),P(x+a,y+b,z),P(x,y+b,z)],f,edge,l)}
  const metal=grad(P(-9,0),P(9,4),'#9f5528','#ffdf85','#ba7b25','#fff4bd','#ffbf52','#b05d1f')
  const gold=['#966024','#633611'],pine=['#123e38','#0c2625']
  const jade=grad(P(-9,-6),P(7,9),'#2f7262','#194b43','#052924','#153a34')
  const mint='#a1ffe0',hot='#ffc057',ivory='#fff5c6'
  const stroke=(points,col,k=1)=>line(points.map(p=>P(...p)),col,k)
  c.lineJoin='round';c.lineCap='round'
  // Pulse distance follows the projected trace rather than jumping at the corners.
  function spark(pts,phase,col,width=1,power=1){
   const lengths=[];let total=0
   for(let i=1;i<pts.length;i++){const p=pts[i-1],q=pts[i];total+=Math.hypot(q[0]-p[0],q[1]-p[1]);lengths.push(total)}
   const m=(phase%1)*total,trail=Math.min(total*.53,unit*3.6)
   function point(pos){
    let i=lengths.findIndex(k=>k>=pos),s=lengths[i-1]||0
    if(i<0)return pts.at(-1)
    return pts[i].map((v,j)=>v+(pts[i+1][j]-v)*(pos-s)/(lengths[i]-s||1))
   }
   const x=Math.max(0,m-trail),a=point(x),b=point(m)
   const tail=[a,...pts.filter((v,i)=>i>0&&lengths[i-1]>x&&lengths[i-1]<m),b]
   line(tail,grad(a,b,col+'00',col+'bd',ivory),width)
   bloom(b,unit*.55*power,col,.52*power)
   dot(b,Math.max(.8,width*.82),ivory)
  }
  const fade=(opacity,draw)=>{if(opacity<=0)return;c.save();c.globalAlpha*=Math.min(1,opacity);draw();c.restore()}
  function ring(r,z,col,width=1,at=0,len=turn){
   const pts=[],N=Math.max(6,Math.ceil(len*18))
   for(let i=0;i<=N;i++){const a=at+len*i/N;pts.push(P(r*Math.cos(a),r*Math.sin(a),z))}
   line(pts,col,width)
  }
  c.fillStyle=grad([0,0],[w,h],'#061f20','#0b352e','#031516')
  c.fillRect(0,0,w,h)
  bloom([cx,cy-unit*4],unit*18,expert?'#ff9b27':'#40edba',expert?.36:.45,.83)
  bloom([cx,cy+unit],unit*18,'#20c8a7',.22,.39)
  // Engraved optical table and a continuous stream of commands from the edge.
  for(let i=-23;i<=23;i++){
   let k=i*1.6,z=-1.47
   stroke([[k,-42,z],[k,38,z]],'#6acdab14',.6);stroke([[-50,k,z],[51,k,z]],'#6acdab14',.6)
  }
  for(let i=0;i<4;i++){
   const angle=i*pi/2,m=Math.cos(angle),n=Math.sin(angle)
   for(let j=-6;j<=6;j++){
    const step=j*.99,k=12.3+Math.abs(j%3)*1.84
    const xy=(x,y)=>P(m*x-n*y,n*x+m*y,-1.33)
    const ps=[xy(6,step),xy(k,step),xy(k+Math.abs(step*.8),step*1.8),xy(31,step*1.8),xy(38,step*2.95)]
    const tone=(j+i)%3===0?hot:mint
    line(ps,'#041916',3.8);line(ps,tone+'53',1.1);dot(ps[1],1.55,tone+'8a')
    if(j%2)ps.reverse()
    spark(ps,t*(.21+.024*(j+7))+.2137*(j+10)+i*.26,tone,1.5)
   }
  }
  for(let i=0;i<3;i++){
   const p=(t*.245+i/3)%1
   fade((1-p)*.45,()=>ring(9+p*16,-1.2,mint,1.25))
  }
  ring(12.8,-1.13,'#81dcb977')
  for(let j=0;j<4;j++){
   ring(12.6,-1.09,j%2?hot:mint,2.4,t*.53+j*pi/2,.46)
   ring(13.35,-1.11,'#5ec09987',1.2,-t*.22+j*pi/2,1.18)
  }
  for(let i=0;i<96;i++){
   const a=i*turn/96+t*.072,m=Math.cos(a),n=Math.sin(a),r=i%4===0?13.4:13.12
   line([P(m*12.98,n*12.98,-1.04),P(m*r,n*r,-1.04)],i%4?'#93e3c56e':'#ffdc7bbb',.95)
  }
  function plate(){
   const x=expert?10.7:7.45,y=expert?5.6:7.45
   bloom(P(0,0,-1.1),unit*13,'#12ffe0',.31,.51)
   for(let j=0;j<3;j++){
    let z=-.46+j*(.22+.085*e)
    slab(-x,-y,2*x,2*y,z,.205,j===1?metal:jade,j===1?gold:pine,j===1?'#ffc66a':'#36806a',.85)
   }
   let z=.21
   for(let a of [0,1])for(let side of [-1,1]){
    let wide=a?y:x,depth=a?x:y
    for(let j=-wide+.54;j<wide-.48;j+=.51){
     const k=side<0?-depth+.15:depth-.68
     tile(a?k:j,a?j:k,a?.52:.32,a?.32:.52,z,metal,'#ffda76',.4)
    }
   }
   tile(-x+.84,-y+.84,2*x-1.68,2*y-1.68,z,'#072d29','#75ceb0',1.1)
  }
  function packageDie(){
   // Separate the substrate, bond grid and etched die in a single camera move.
   const lift=entering?1.15:1.64+.35*Math.sin(t*1.53)+6.9*(1-ease((u-.12)/.56))-.32*Math.sin(bound((u-.68)/.24)*pi)
   const z=lift+1.03
   for(let j=0;j<4;j++){
    const f=j*pi/2,m=Math.cos(f),n=Math.sin(f)
    const corner=(x,y,h)=>P(m*x-n*y,n*x+m*y,h)
    for(let a=-5;a<=5;a++){
     const row=[corner(a,6.48,.3),corner(a,5.97,.33),corner(.82*a,5.23,z-.55)]
     line(row,a%3?'#ffb95a99':'#bdffda8a',1.32)
     if(!(a%3))spark(row,t*.62+(a+7)*.32,mint,1.56)
    }
   }
   let lid=grad(P(-6,0,z),P(6,1,z),'#205356','#183939','#306457','#102f32')
   slab(-5.95,-5.95,11.9,11.9,z,.63,lid,['#97621b','#5e441f'],'#ffda81',1.55)
   tile(-5.7,-5.7,11.4,11.4,z+.02,'#113932','#eed487',1.2)
   const tone=['#245450','#22685e','#3a7370','#113936','#34635d']
   for(let j=0;j<10;j++)for(let k=0;k<10;k++){
    const x=-5.5+j*1.11,y=-5.5+k*1.11
    if(j>=3&&j<7&&k>=3&&k<7)continue
    tile(x,y,1.01,1.01,z+.045,tone[(j*7+k*13)%5],'#8bc7a777',.6)
    for(let i=0;i<4;i++){
     let l=.2+.2*i
     if((j+k)%2)line([P(x+.12,y+l,z+.05),P(x+.89,y+l,z+.05)],'#89dea888',.65)
     else line([P(x+l,y+.1,z+.05),P(x+l,y+.84,z+.05)],'#badac190',.63)
    }
   }
   for(let i=0;i<4;i++)for(let j=-2;j<=2;j++){
    const u=Math.cos(i*pi/2),v=Math.sin(i*pi/2),q=(x,y)=>P(x*u-y*v,y*u+x*v,z+.15)
    let pts=[q(2,j*.65),q(3.1,j*.65),q(3.1+Math.abs(j*.65),j*1.36),q(5.62,j*1.36)]
    line(pts,'#09251e',3);line(pts,'#ebc480',1.15)
    spark(pts,t*.5+(i+1)*.26+(j+5)*.23,hot,1.75)
   }
   const h=z+1.05+.31*Math.sin(t*1.53)+(entering?0:10.8*(1-ease((u-.49)/.53)))
   slab(-2.58,-2.58,5.16,5.16,h,.67,metal,gold,'#ffeda4',1.4)
   tile(-2.37,-2.37,4.74,4.74,h+.02,'#0a3d36','#935526',1)
   for(let r of [1.97,1.76,1.51])tile(-r,-r,2*r,2*r,h+.06,'#09332b','#e0ae58',.91)
   tile(-1.18,-1.18,2.36,2.36,h+.1,metal,'#ffeb8e',2)
   bloom(P(0,0,h+.15),unit*3.4,'#ffbe38',.63+.22*Math.sin(t*3.1))
   bloom(P(0,0,h+.15),unit*2.8,'#ffde61',.78,.075)
   const ringPhase=(t*.49)%1
   fade(.65*(1-ringPhase),()=>ring(2.5+ringPhase*5,h+ringPhase*3.8,hot,1.7))
   for(let i=0;i<17;i++){
    let a=i*2.4,x=Math.sin(a)*1.34,y=Math.cos(a)*1.34
    const p=(t*.37+i*.213)%1
    fade(Math.sin(p*pi)*.65,()=>line([P(x,y,h+.3+p*6),P(x,y,h+1+p*6+.31*(i%7))],i%3?hot:ivory,.98))
   }
  }
  function puzzle(){
   const d=District.pack(task.layout),pos={},tops=[]
   for(let j=0;j<=18;j++)stroke([[j-9,-3.5,.29],[j-9,3.5,.29]],'#5cd5a768',.8)
   for(let y=-3.5;y<=3.51;y+=1)stroke([[-9,y,.29],[9,y,.29]],'#58bc9380',.77)
   // Use real slot widths and Manhattan endpoints. Each module descends onto the live starting grid.
   for(let [id,k] of Object.entries(d.cells)){
    let x=k.x-9,y=.5-k.y,r=id.charCodeAt(0)-65
    const local=u-.079*r,ready=ease(local/.56)
    const shift=1-ready
    x+=(x<0?-8:8)*shift;y+=(y<0?-6:6)*shift
    let z=.89+8*shift+Math.sin(t*1.3+r*.58)*.085-.15*Math.sin(pi*bound((local-.56)/.14))
    tops.push({x,y,z,id,k,ready})
    pos[id]=[x+k.w/2,y+1.5,z]
   }
   tops.sort((a,b)=>(a.x-b.x)*sn+(a.y-b.y)*cs)
   for(let {x,y,z,id,k,ready} of tops){
    const pin='AH'.includes(id),u=k.w
    const top=pin?metal:grad(P(x,y,z),P(x+u,y+3,z),'#337469','#0c443c','#1c584c')
    fade(ready,()=>{
     slab(x,y,u,3,z,.56,top,pin?gold:pine,pin?'#ffe29c':'#a1ffcf',1.16)
     tile(x+.15,y+.14,u-.3,2.72,z+.03,'#04332b22',pin?'#915b24':'#4f9d7e',.75)
     for(let j=.28;j<u-.36;j+=.27)for(let v of [.22,2.56])tile(x+j,y+v,.13,.21,z+.05,pin?'#84551b':'#80c49b')
    })
   }
   const signal=Math.max(0,u-1.08)
   const cursor=Math.max(0,u-1.79)/2.1,focus=(Math.floor(cursor)+5)%7
   const strength=ease((u-1.79)/.32)*(.59+.41*Math.sin((cursor%1)*pi))
   District.nets.forEach((net,j)=>{
    let [x,y,h]=pos[net[0]],[X,Y,H]=pos[net[1]],l=1.54+.23*j
    const p=[P(x,y,h),P(x,y,l),P(x,(y+Y)/2,l),P(X,(y+Y)/2,l),P(X,Y,l),P(X,Y,H)]
    const col=d.D[j]>7?hot:mint
    const link=ease((u-.95-j*.10)/.38)
    fade(link*3,()=>{
     if(link<1){
      c.save()
      let len=p.slice(1).reduce((sum,b,i)=>sum+Math.hypot(b[0]-p[i][0],b[1]-p[i][1]),0)
      c.setLineDash([len*link,len+1]);line(p,'#fff5bd',2.8);c.restore()
      return
     }
     line(p,'#081d1bd4',4.8);line(p,col,1.8)
     spark(p,signal*.46+j*.17,col,2.3,1.55)
     if(j===focus)fade(strength,()=>{
      c.save();c.shadowColor=col;c.shadowBlur=11;line(p,ivory,3.2);c.restore()
      bloom(p[0],unit*1.82,col,.78);bloom(p.at(-1),unit*1.82,col,.78)
     })
    })
   })
   for(const [a,[x,y,z]] of Object.entries(pos)){
    if(u-.079*(a.charCodeAt(0)-65)<.29)continue
    const p=P(x,y,z+.21)
    if(District.nets[focus].includes(a))fade(strength,()=>{
     dot(p,unit*.81,d.D[focus]>7?hot:mint)
    })
    dot(p,unit*.65,'#0b2d2b')
    c.font='bold '+Math.max(9,unit*.84)+'px mono';c.textAlign='center';c.textBaseline='middle';c.fillStyle=ivory;c.fillText(a,p[0],p[1]+.5)
   }
   fade(strength,()=>{
    const a=cx,b=cy-unit*6.8
    const font=Math.max(compact?10:12,Math.round(unit*.65))
    c.font='bold '+font+'px mono'
    c.textBaseline='middle';c.textAlign='center'
    const txt=District.nets[focus]+'   '+d.D[focus]+' / 7',ww=c.measureText(txt).width+font*2
    c.fillStyle='#092d29e8';c.beginPath();c.roundRect(a-ww/2,b-font,ww,font*2,5);c.fill()
    c.strokeStyle=c.fillStyle=d.D[focus]>7?'#ffcc75':mint;c.lineWidth=1;c.stroke();c.fillText(txt,a,b+.5)
   })
   const a=12*((t*.22)%1)-6
   fade(.45,()=>{line([P(-9.6,a,1.26),P(9.6,a,1.26)],mint,1.27)})
  }
  if(city&&!entering){
   // Match the luminous top of the die to the three streets of the model.
   const rise=ease(u/1.13)
   CityLens.frame(diorama,t,1-rise,{dark:true,pitch:.82-.30*rise+.037*Math.sin(t*.6),yaw:.31+.52*(1-rise)+.105*Math.sin(t*.56),size:.96,cx:448,cy:236})
   const target=compact?Math.min(w*1.13,h*.99):Math.min(w*.715,h*1.67)
   const a=target*(1+.96*(1-ease(u/1.31))),b=a*400/896
   const mid=lerp(.5,compact?.5:.702,slide)*w,level=h*lerp(.46,compact?.238:.52,slide)
   c.drawImage(diorama,mid-a/2,level-b/2,a,b)
  }else{
   plate()
   if(expert)puzzle();else packageDie()
  }
  // A short outward wave marks the moment that the lid or the last pin seats.
  if(!entering&&hit>0&&hit<.87){
   const v=hit/.87,r=2+30*(1-(1-v)**2),z=expert?.82:city?.9:3.5
   fade((1-v)**2,()=>{
    ring(r,z,ivory,2.4);ring(r+.67,z,hot,1.13)
    for(let j=0;j<78;j++){
     const a=j*2.399,b=r*(.57+(j*13%23)/44)
     const point=n=>P(n*Math.cos(a),n*Math.sin(a),z+(j%7)*v*1.6)
     line([point(b),point(b+.53+(j%4)*.4)],j%3?hot:mint,j%5?1:2)
    }
   })
   const center=P(0,0,z)
   bloom(center,unit*23,'#ffdc75',.73*(1-v)**3,.102)
   bloom(center,unit*10,'#fff1ce',.65*(1-v)**3)
  }
  // Foreground sparks and a travelling wave run after the initial assembly, even while the lesson is paused.
  for(let i=0;i<47;i++){
   const f=(i*.618+t*(.085+.017*(i%5)))%1
   const x=cx+Math.sin(i*43.21+f*.4)*unit*(7+i%10),y=cy+(6-f*19)*unit
   fade(Math.sin(pi*f)*.74,()=>{line([[x,y],[x,y+2+.83*(i%5)]],i%3?hot:mint,.97);dot([x,y],1.22,ivory)})
  }
  if(city)Shots.flash(c,w,h,(t-.67)/.46)
  else Shots.flash(c,w,h,(t-cut+.196)/.392)
  const veil=compact?grad([0,h*.33],[0,h*.78],'#06211f00','#06211ff2','#06211f'):grad([0,0],[w*.548,0],'#06211ff5','#06211ff1','#06211fc7','#06211f00')
  fade(slide,()=>{c.fillStyle=veil;c.fillRect(0,0,w,h)})
 }
 return {briefing,rules,outro,update,toggleMotion,start,switchMotion,toggleIntro}
})()
