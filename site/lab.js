'use strict'
const city=[[0,2,4,3],[8,2,4,3],[16,1,4,5]]
const ward=[[0,0,4,3],[9,1,3,2],[16,0,4,3],[5,6,3,3],[11,5,4,4],[17,6,3,3]]
const box=r=>[0,1].map(a=>Math.max(...r.map(x=>x[a]+x[a+2])))
function pass(r,a){
 let b=1-a,out=r.map(c=>c.slice()),order=r.map((c,i)=>i).sort((i,j)=>r[i][a]-r[j][a])
 order.forEach((i,k)=>{
  // Include projected endpoints. Even a corner contact fails the final gap check.
  let x=out[i],prev=order.slice(0,k).map(j=>out[j]).filter(y=>x[b]<=y[b]+y[b+2]&&y[b]<=x[b]+x[b+2])
  x[a]=Math.max(0,...prev.map(y=>y[a]+y[a+2]+1))
 })
 return out
}
function legal(r){
 return r.every((x,i)=>r.slice(0,i).every(y=>[0,1].some(a=>x[a]+x[a+2]+1<=y[a]+1e-6||y[a]+y[a+2]+1<=x[a]+1e-6)))
}
function tween(r,u,f){return r.map((x,i)=>x.map((v,j)=>lerp(v,u[i][j],f)))}
const X=pass(city,0),Y=pass(X,1)
function sample(x,y,w,tilt=0,bump=0){
 let r=tween(tween(city,X,x),Y,y)
 r[1][0]-=bump
 return {x,y,w,tilt,r,start:4*(1-x),tip:16-4*x+2*w,bump}
}
function details(z){
 let [width,h]=box(z.r),floor=Math.min(...z.r.map(c=>c[1])),top=z.advanced?h:7
 let W=Math.max(width,z.tip),H=Math.max(h,top)-floor,area=W*H
 return {floor,top,width,h,W,H,area,saving:100*(1-area/(z.advanced?180:120)),good:legal(z.r),wire:Math.abs(z.tip-width)<.01&&z.start===0}
}
const F=x=>String(+x.toFixed(1))
function diagram(z,n,p){
 let {r,tip,start,tilt:t,advanced:a}=z,{floor,top,width,h,W,H,area,saving,good,wire}=details(z)
 let active=!!z.mode,b=a?264:276,sy=a?22:24,ox=a?114:112,scale=a?24:25
 function P(x,y,l=0){return [lerp(ox+x*scale,370+(x-10)*22.5+(y-5)*15.3,t),lerp(b-y*sy,181+(x-10)*5.95-(y-5)*14.9,t)-l]}
 const poly=(v,f,s='none',w=1,k='')=>`<polygon points="${v.join(' ')}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linejoin="round" ${k}/>`
 const plate=(x,y,w,h,l,f,s,d,k)=>poly([P(x,y,l),P(x+w,y,l),P(x+w,y+h,l),P(x,y+h,l)],f,s,d,k)
 const line=(pts,c,w=1,other='')=>`<polyline points="${pts.join(' ')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${other}/>`
 const text=([x,y],s,size=14,fill='#163e36',extra='')=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" font-weight="700" fill="${fill}" ${extra}>${s}</text>`
 const circ=([x,y],rad,f,stroke,w=1,k='')=>`<circle cx="${x}" cy="${y}" r="${rad}" fill="${f}" stroke="${stroke}" stroke-width="${w}" ${k}/>`
 const pill=([x,y],s,col='#154f40',bg='#fffdf2',ww=48,fs=14)=>`<rect x="${x-ww/2}" y="${y-12}" width="${ww}" height="24" rx="7" fill="${bg}" stroke="${col}" stroke-width="1.1"/>`+text([x,y+5],s,fs,col)
 const shade=(x,y,w,h,l,u,v)=>poly([P(x,y),P(x+w,y),P(x+w,y,l),P(x,y,l)],u,'#153c35',.9)+poly([P(x+w,y),P(x+w,y+h),P(x+w,y+h,l),P(x+w,y,l)],v,'#163a34',.9)
 const ax=active&&!a&&z.i===0,ay=active&&!a&&z.i===1,aw=active&&!a&&z.i===2,hot=z.bump>.001,amber='#ffbe4f',pine='#103f36'
 let o=`<defs><linearGradient id="base" x2=".4" y2="1"><stop stop-color="#1a6755"/><stop offset="1" stop-color="#0b4038"/></linearGradient><linearGradient id="steel" x2=".3" y2="1"><stop stop-color="#bbdce3"/><stop offset="1" stop-color="#769fac"/></linearGradient><linearGradient id="gold" x2="0" y2="1"><stop stop-color="#fff0ab"/><stop offset="1" stop-color="#edab46"/></linearGradient><filter id="shadow" x="-25%" y="-30%" width="155%" height="180%"><feGaussianBlur stdDeviation="7"/></filter></defs>`
 let ht=12*t+4
 const left=a?-.85:-1.12,right=a?20.85:21.12,low=a?-.75:-.86,high=a?9.8:8.55,ww=right-left,hh=high-low
 o+=plate(left,low,ww,hh,-ht-9,'#103b353b','none',1,'filter="url(#shadow)"')
 o+=shade(left,low,ww,hh,-ht,'#0c3030','#082a27')
 for(let i=0;i<22;i++){
  let x=left+.48+(ww-1)*i/21
  o+=plate(x,low-.5,.41,.68,-ht*.59,'#c9913c','#885a25',.7)+plate(x,low-.53,.4,.46,-ht*.59+2.3,'#ffda83')
  o+=plate(x,high-.1,.41,.7,-ht*.45,'#efbd60','#93601d',.6)
 }
 for(let i=0;i<10;i++){let y=low+.33+i*(hh-.7)/10;o+=plate(right-.1,y,.62,.39,-ht/2,'#f2bb50','#8f652e',.6)+plate(left-.58,y,.7,.39,-ht/2,'#ffdc8c','#a8792f',.6)}
 o+=plate(left,low,ww,hh,0,'url(#base)','#0f3f34',2)+plate(left+.21,low+.2,ww-.42,hh-.4,0,'none','#79ab86',1.1)
 for(let i=0;i<=20;i++)o+=line([P(i,0),P(i,a?9:8)],'#78ac9280',i%5===0?1.25:.78)
 for(let i=0;i<=(a?9:8);i++)o+=line([P(0,i),P(20,i)],'#78ac9275',1)
 for(let i=0;i<21;i++)for(let j=0;j<(a?10:9);j+=2)o+=circ(P(i,j),1.16,'#bbd59b99','none')
 for(let i=0;i<4;i++)o+=circ(P(i%2?right-.48:left+.48,i<2?low+.47:high-.47),4.4,'#0b302c','#edc777',1.7)
 if(!a){
  let wr=(x,y)=>P(x,y,1)
  for(let i=0;i<3;i++){
   let y=.24+i*.28
   o+=line([wr(15,6.55+y),wr(17-i*.4,6.55+y),wr(17-i*.4,4+y),wr(19.7,4+y)],'#97c8a855',1.6)
  }
  if(n===5||ay)o+=plate(0,0,W,1,1,'#ffc24e35','#e8c980',1,'stroke-dasharray="4 5"')
 }
 o+=plate(0,floor,W,H,1,'#d3ffcb0d','#ffecac',1.8,'stroke-dasharray="6 5"')
 const roof=i=>3+t*[42,29,53,26,30,21][i]
 const forward=r.map((c,i)=>i).sort((i,j)=>r[j][1]-r[i][1])
 for(let i of forward){
  let [x,y,w,h]=r[i],l=roof(i),gold=i%3===1
  if(t>.03)o+=shade(x,y,w,h,l,gold?'#b37a33':'#416878',gold?'#855126':'#2e4e57')
  if(t>.15){
   for(let j=0;j<Math.floor(w*3);j++){
    let a=x+.13+j*.33
    o+=line([P(a,y,3),P(a,y,l-3)],gold?'#e9b553':'#81acb7',2.2)
   }
   for(let j=0;j<h*2;j++)o+=line([P(x+w,y+.21+j*.5,3),P(x+w,y+.21+j*.5,l-3)],gold?'#dda95b':'#577d8b',2.6)
  }
  o+=plate(x,y,w,h,l,gold?'url(#gold)':'url(#steel)',pine,1.5)+plate(x+.14,y+.14,w-.28,h-.28,l,'none',gold?'#bc8b39':'#58808c',1)
  for(let j=0;j<Math.floor(w*2)-1;j++){
   o+=plate(x+.36+.49*j,y+.31,.24,.15,l,gold?'#be853e':'#466d78')
   o+=plate(x+.36+.49*j,y+h-.46,.24,.15,l,gold?'#be853e':'#466d78')
  }
  for(let j=0;j<h-1;j++)o+=plate(x+.3,y+.63+j,.23,.64,l,'#fdfadc95')+plate(x+w-.53,y+.63+j,.23,.64,l,'#fdfadc95')
  let [cx,cy]=P(x+w/2,y+h/2,l)
  o+=circ([cx,cy],14,'#fffdf4',pine,1.7)+text([cx,cy+5.5],String.fromCharCode(65+i),16)
 }
 let L=t*23+4
 if(!a){
  for(let j of [0,2]){
   let c=r[j],x=c[0]+c[2]/2,y=c[1]+c[3],end=j?Math.min(x,tip):Math.max(start,x)
   let route=[P(x,y,roof(j)),P(x,(y+top)/2,L),P(end,(y+top)/2,L),P(end,top,L)]
   o+=line(route,'#10382c',6)+line(route,'#f4c86a',3)+circ(route[0],3.6,'#ffe18a','#845e29')
  }
 }
 let wirePts=[P(start,top,L),P(tip,top,L)]
 o+=line(wirePts,'#664822',8)+line(wirePts,'#ffba40',5.8)+line(wirePts,'#ffe7a1',2)
 for(let pt of wirePts)o+=circ(pt,5.4,'#fff4c4','#f1a534',2.5)
 let pulse=active?.51:(p*1.9)%1
 o+=circ(P(lerp(start,tip,pulse),top,L),5,'#fffdf1','#ffe09c',1.8)
 let [wx,wy]=P((start+tip)/2,top,L);o+=pill([wx,wy-21],a?'W':'W  '+F(tip-start),'#7b4814','#fff1bd',a?29:62)
 if(!a&&t<.4){
  for(let i=0;i<2;i++){
   let lo=r[i][0]+4,hi=r[i+1][0],y0=Math.max(r[i][1],r[i+1][1])+1.25
   o+=line([P(lo,y0),P(hi,y0)],'#fff4c7',1.6)
   o+=pill(P((lo+hi)/2,y0),F(hi-lo),hot&&i===0?'#724209':'#143e30',hot&&i===0?'#ffc056':'#fcffe8',hi-lo<1.2?23:37)
  }
 }
 function grip([x,y],vertical,kind){
  return `<g data-grip="${kind}"><circle cx="${x}" cy="${y}" r="36" fill="transparent"/><circle cx="${x}" cy="${y}" r="25" fill="#ffc25845" stroke="#d69a3c"/><circle cx="${x}" cy="${y}" r="18" fill="#ffc258" stroke="#704918" stroke-width="1.5"/><path d="M-10 0H10M-4 -6L-10 0 -4 6M4 -6L10 0 4 6" transform="translate(${x} ${y}) rotate(${vertical?90:0})" fill="none" stroke="#173e31" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></g>`
 }
 if(t<.4){
  let xx=ox+width*scale,yy=b-top*sy
  if(!a){
   let fy=b-floor*sy
   o+=line([[ox-44,yy],[ox-44,fy]],'#47755d',1.5)+line([[ox-50,yy],[ox-37,yy]],pine,1.6)+line([[ox-50,fy],[ox-37,fy]],pine,1.6)
   o+=pill([ox-44,(yy+fy)/2],F(H),pine,'#fcffef',35)
   o+=line([[ox,316],[xx,316]],'#466656',1.5)+line([[ox,311],[ox,321]],pine,1.6)+line([[xx,311],[xx,321]],pine,1.6)+pill([(xx+ox)/2,316],F(width))
   if(ax||!active&&n===2)o+=line([[xx,yy-7],[xx,b]],amber,3)+grip([xx,(yy+b)/2],false,'x')
   if(ay||!active&&n===4)o+=line([[ox-6,fy],[xx,fy]],amber,3)+grip([ox+width*scale/2,fy],true,'y')
  }
  if(aw||(!active&&n===6)||a&&z.order.length===2){
   o+=line([[xx,yy-12],[xx,yy+55]],'#f8df9e',2,'stroke-dasharray="4 5"')+grip(P(tip,top,L),false,'w')
  }
  if(a&&z.order.length<2){
   if(!z.order.includes('x'))o+=grip([xx,160],false,'x')
   if(!z.order.includes('y'))o+=grip([ox+width*12,yy],true,'y')
  }
 }
 let label=a?T('Block plan','街区规划'):T('Bounding box','包围盒面积')
 o+=`<g transform="translate(707 39)"><rect x="0" y="0" width="168" height="270" rx="15" fill="#fffef7" stroke="#b4cabb"/>`
 o+=text([84,29],label,15,'#487465')+text([84,76],F(area),41,pine,'font-family="display"')+text([84,99],F(W)+' × '+F(H)+'  u²',15,'#46665a','font-family="mono"')
 o+=`<rect x="18" y="118" width="132" height="8" rx="4" fill="#e0ebe2"/><rect x="18" y="118" width="${132*bound(1-saving/100)}" height="8" rx="4" fill="#258163"/>`
 o+=text([84,151],T('Saved ','节省 ')+F(saving)+'%',17,'#167356')+line([[16,169],[152,169]],'#c8d8cf')
 if(a){
  o+=text([84,196],T('Pass order','压缩顺序'),14)+text([84,222],z.order.toUpperCase().split('').join(' → ')||'—',19)+text([84,249],wire?T('Wire aligned','导线已对齐'):T('Refit wire','导线待调整'),14)
 }else {
  o+=text([84,195],T('Min. gap  ≥ 1','最小间距 ≥ 1'),15)
  o+=pill([84,222],good?T('Legal','合法'):T('Limit reached','达到限位'),good?pine:'#86490b',good?'#daf0df':'#ffe5ad',123)
  o+=text([84,255],T('Width','宽度')+'  20 → '+F(width),14)
 }
 o+='</g>'
 if(!a&&t<.4){
  const legend=hot?T('Stop · keep one unit clear','限位 · 必须留出一格'):n===5?T('W stays at y = 7','导线 W 固定在 y = 7'):n>=8?T('Width improved · height increased','宽度改善 · 高度增加'):T('A   —   B   —   C     /     grid units','A   —   B   —   C     /     网格单位')
  o+=text([374,353],legend,14,'#44705e')
  if(!active&&n===5){
   const f=ease((p-1.5)*.9),prev=plate(0,1,14,6,0,'none','#f8e4a7',2,'stroke-dasharray="4 3"')
   o+=prev+plate(0,1-f,14,f,0,'#ffc05e66','#ffdb72',1.1)
   o+=pill([553,193],p<2?'14 × 6 = 84':'14 × 7 = 98',pine,'#fff4c4',125,16)
   o+=line([[463,253],[553,253],[553,211]],'#ffdf93',1.7)+circ([463,253],4,amber,pine)
  }
  if(!active&&n===6&&p<3){
   o+=line([P(tip,top),P(width,top)],'#ffd992',2,'stroke-dasharray="4 5"')+pill([441,64],'+ 2',pine,'#ffe7a6',43)
  }
 }
 if(!active&&n===3){
  let count=Math.min(3,Math.floor(p)+1)
  for(let j=0;j<count;j++){
   let [sx,sy]=P(j*5,0),d=bound(p-j)
   let cy=sy+20-18*(1-t)
   o+=line([[sx,sy],[sx,cy]],'#ad791c',1.8)+pill([sx,cy],['0','4 + 1','5 + 5'][j],pine,'#fff5d6',j?65:32)
   if(j<2)o+=line([[sx+24,cy],[sx+24+(5*scale-55)*ease(d),cy]],'#d79529',2.6)
  }
 }
 if(!active&&n===8&&p>2)o+=pill([571,62],T('Legal  ✓     Improved  ✓','合法  ✓    已改善  ✓'),pine,'#e2f5ce',205)
 if(a)o+=text([355,330],'X → Y    '+(z.trials.xy||'—')+' u²        /        Y → X    '+(z.trials.yx||'—')+' u²',17)
 if(t>.6){
  let [x,y]=P(1,3,roof(0))
  o+=line([[x,y],[x-41,y-29],[33,y-29]],'#295f50',1.5)+circ([x,y],4,'#ffe5a0',pine,1.4)+text([85,y-39],T('Cell A','模块 A'),16)
 }
 return o
}
function make(i){
 return [sample(0,0,0),sample(1,0,0),sample(1,1,0),sample(1,1,1,0,1)][i]
}
function district(trials={}){return {advanced:true,r:ward,tilt:0,order:'',start:0,tip:20,trials}}
function apply(z,k){
 if(k==='restart'){Object.assign(z,district(z.trials));return}
 if(k==='wire'&&z.order.length===2)z.tip=box(z.r)[0]
 if(['x','y'].includes(k)&&!z.order.includes(k)){z.r=pass(z.r,Number(k==='y'));z.order+=k}
 if(z.order.length===2&&details(z).wire&&legal(z.r))z.trials[z.order]=details(z).area
}
const Lab={
 tag:['Layout Compaction / Lesson 10','版图压缩 / 第 10 课'],title:['A city on silicon','可压缩的芯片城市'],hard:['City planning lab','芯片城市工坊'],finish:['Twenty-two squares reclaimed','收回二十二平方格'],recap:['20 × 6 → 14 × 7. Both checks pass. What if we change the order?','20 × 6 → 14 × 7，两项检查通过。换个顺序会怎样？'],
 names:[['Robert Noyce','罗伯特·诺伊斯'],['Geoffrey Dummer','杰弗里·达默']],roles:[['City planner','城市规划'],['Design rules','规则把关']],bio:[['Track the footprint with me. Each building must keep its size while we move its edges.','和我一起跟踪包围盒。无论怎样移动，每座楼的尺寸都应保持不变。'],['I check the clearance between cells and the wire that must follow them.','我负责检查模块之间的空隙，以及需要跟着模块调整的导线。']],
 chapters:[['Measure the city','丈量芯片城市'],['The horizontal pass','水平压缩'],['The vertical surprise','纵向压缩的意外'],['Refit and check','导线与间距下限'],['Approve the plan','验收新布局']],
 jobs:[['Push the east wall','推右边界'],['Align the bases','对齐底边'],['Stretch the wire','拉伸导线']],
 practice:[['Close both streets','压紧两条街'],['Set the baseline','调整基线'],['Restore the span','恢复跨度'],['Repair the spacing','修复间距']],
 thumb(i){return `<g stroke="#163e35" stroke-width="1.4" stroke-linejoin="round"><path d="M5 24l22-12 28 10v5L32 38 5 29z" fill="#327258"/><path d="M5 24l22-12 28 10-23 11z" fill="#fcf7dd"/>${[0,1,2].map(j=>`<path transform="translate(${11+j*12} ${16+j*3})" d="M0 0l6-3 7 3v6L7 9 0 6z" fill="${j===1?'#ffbd51':'#a0c9d1'}"/><path transform="translate(${11+j*12} ${16+j*3})" d="M0 0l7 3 6-3M7 3v6" fill="none"/>`).join('')}<path d="${['M17 11l9-5 16 6','M47 9H30m5-4-5 4 5 4','M29 2v12m-4-5 4 5 4-5','M13 10h17V6h14','M36 9l5 5 9-10'][i]}" stroke="#b47318" stroke-width="2.5" fill="none"/></g>`},
 scene(n,p){
  let e=ease((p-.4)/3.9),j=ease((p-2)/2.4)
  let i=gates.indexOf(n)
  if(i>=0&&by('pause').checked&&!attempted.has(i))return make(i)
  return [()=>sample(0,0,0,.94+.06*Math.cos(p*1.25)),()=>sample(0,0,0,1-ease(p/1.25)),()=>sample(j,0,0),()=>sample(1,0,0,.72*Math.sin(p*Math.PI/5)**2),()=>sample(1,j,0),()=>sample(1,1,0),()=>sample(1,1,ease((p-3)/1.4)),()=>sample(1,1,1,0,ease((p-1.9)*2)*ease((4.65-p)*2)),()=>sample(1,1,1,.75*Math.sin(p*Math.PI/5)**2),()=>sample(1,1,1,e)][n]()
 },
 pose(n,p){return n===7&&p>1.85&&p<4.55?2:n===9||[3,8].includes(n)&&p>3?3:[2,4,6].includes(n)&&p>2?1:0},
 draw:diagram,create:(mode,i)=>mode==='challenge'?district():make(i),
 speaker:z=>z.advanced?+(z.order.length===2&&!details(z).wire):+((drag&&z.blocked)||z.i>=2),
 prompt(z){
 if(z.advanced)return z.order.length<2?T('Drag a gold handle inward to run a pass. Try both orders from the same initial plan.','向内拖金色把手执行一轮压缩。从同一起点分别尝试两种顺序。'):!details(z).wire?T('Move the end of W to the rightmost cell edge to measure this plan.','把 W 的端点拖回最右侧模块的右边界，量出当前方案。'):Object.keys(z.trials).length<2?T('Saved. Return to the original plan and reverse the order.','已记录。请复原街区，再按相反顺序压缩。'):T('Load the smaller plan, then submit it for a final spacing and wire check.','选取面积较小的方案，提交检查间距和导线。')
 return [T('Slide the right wall left until both gaps are 1. Release to check.','向左推右边界，直到两段间距都是 1，松手检查。'),T('Pull the gold handle down to align the lower edges at zero.','把金色把手向下拉，将三个模块的底边都对齐到零。'),T('Drag the end of W right until it meets the far edge of C.','把 W 的右端向右拉到 C 的右边界。'),T('B touches A. Nudge B to restore the smallest legal gap, then check.','B 碰到了 A。平移 B 恢复最小合法间距，再检查。')][z.i]
 },
 allow:z=>z.i!==3,
 move(z,[x,y],d){
 if(z.advanced){
  z.pending=d.grip
  if(d.grip==='w')z.tip=bound(Math.round((x-114)/24),1,20)
  if(['x','y'].includes(d.grip)){
   let sign=d.grip==='x'?d.at[0]-x:y-d.at[1];z.pending=sign>16?d.grip:null
   z.r=tween(d.start.r,pass(d.start.r,+(d.grip==='y')),ease(sign/60))
   z.before=d.start.r
  }
  return
 }
 if(z.i===0){z.blocked=x<449;Object.assign(z,sample(bound(Math.round((612-x)/25)/6),0,0))}
 if(z.i===1)Object.assign(z,sample(1,bound((y-d.at[1])/24+d.start.y),0))
 if(z.i===2)Object.assign(z,sample(1,1,bound(Math.round((x-412)/25)/2)))
 },
 act(z,k){
 if(z.advanced){
  k=k.replace('cmd:','').replace('compact ','').replace('fit_wire','wire').replace('verify','check')
  if(k==='release'){k=z.pending;z.pending=null;if(z.before){z.r=z.before;z.before=null}}
  if(['xy','yx'].includes(k)&&z.trials[k]){apply(z,'restart');apply(z,k[0]);apply(z,k[1]);apply(z,'wire')}
  apply(z,k)
  if(k==='check'){
   if(!legal(z.r)||!details(z).wire||Object.keys(z.trials).length<2||z.order.length<2)return ['',false,this.hint(z),1]
   return details(z).area===Math.min(...Object.values(z.trials))?['win',true]:['',false,T('Compare the two recorded areas. Choose the smaller one.','比较记录的两个面积，选择更小的方案。'),0]
  }
  return
 }
 if(k==='step'){
  if(z.i===0)Object.assign(z,sample(bound(z.x+1/6),0,0))
  if(z.i===1)Object.assign(z,sample(1,bound(z.y+.5),0))
  if(z.i===2)Object.assign(z,sample(1,1,bound(z.w+.5)))
  if(z.i===3)Object.assign(z,make(2),sample(1,1,1,0,Math.max(0,z.bump-1)))
 }
 const ok=[z.x>.99,z.y>.96,z.w>.99,legal(z.r)][z.i]
 if(ok){if(z.i===1)Object.assign(z,sample(1,1,0));return [['x','y','wire','pass'][z.i],true]}
 if(k!=='step')return [['short','down','end','stop'][z.i],false]
 },
 tools(z){
 if(z.won)return ctrl('next',z.advanced?T('Back to class','返回课堂'):z.i===3?T('Open challenge','进阶挑战'):T('Next drill','下一题'),'solid')
 if(!z.advanced)return ctrl('reset',I('undo',15)+T('Reset','复位'))+ctrl('step',[T('← One step','← 左推一步'),T('↓ One step','↓ 下推一步'),T('Extend +1','延伸一格'),T('Move B right','向右移 B')][z.i])+ctrl('check',T('Check','检查'),'solid')
 return ctrl('restart',I('undo',15)+T('Original plan','复原街区'))+['x','y'].filter(k=>!z.order.includes(k)).map(k=>ctrl(k,T('Push ','压缩 ')+k.toUpperCase())).join('')+(z.order.length===2?ctrl('wire',T('Fit wire','对齐导线')):'')+Object.keys(z.trials).map(k=>ctrl(k,k.toUpperCase()+' · '+z.trials[k],z.order===k?'selected':'')).join('')+ctrl('check',T('Submit','提交'),'solid')
 },
 hint(z){return z.advanced?T('Run X then Y and fit W. Restore the original plan, run Y then X and fit W again. Watch which cells share a column with D.','先做 X、Y，拉齐 W。复原街区，换成 Y、X，再拉齐 W。注意 D 会与谁占用同一列。'):this.prompt(z)},
 brief:()=>T('Six cells. Save both results with W fitted to the top of the cell box. Submit the smaller legal plan.','六个模块，导线贴着模块包围盒的顶边。记录两种顺序的结果，提交面积更小的合法方案。'),
 checks:z=>[['X → Y',z.trials.xy||'—'],['Y → X',z.trials.yx||'—'],[T('Cell spacing','模块间距'),legal(z.r)?'✓':'!'],[T('Wire span','导线跨度'),details(z).wire?'✓':'—']],
 cmds:['compact x','compact y','fit_wire','restart','verify'],
 summary:z=>(z.order.toUpperCase()||'—')+' · '+F(details(z).area)+' u²'
}
