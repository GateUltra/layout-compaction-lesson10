'use strict'
const District=(()=>{
 const levels=[
  ['Street limits','街道限位'],['Two directions','双向竞赛'],['Seven critical nets','七条关键线']
 ], badges=[['Foundation','入门'],['Strategy','进阶'],['Expert','专家']]
 const goals=[
  ['Compress the row to 16. Every gap must be at least 2.','压到 16 格宽，三处间距都要至少 2 格。'],
  ['Compare both pass orders from the original plan. Fit W after each run, then submit the smaller legal area.','从原图分别跑两个顺序，每次都要拉齐 W。记录两份结果，提交合法且面积更小的方案。'],
  ['Swap B–G to repack both rows. Keep A first and H last. One gap per pair. Minimise both area and centre-to-centre wirelength.','交换 B–G，每排自动压紧。A 固定排首，H 固定排尾，间距 1。同步考虑占地和中心之间的线长。']
 ]
 const seed='AGBFCDEH',widths={A:3,B:5,C:2,D:4,E:4,F:2,G:5,H:3},nets=['AE','EC','CG','GB','BD','DF','FH']
 // Only the badge history survives a new visit. Routing uses this round's boards.
 const held=new Map(),passedEver=new Set()
 function init(){
  try{
   const saved=JSON.parse(read('district-v2')||'[]')
   if(Array.isArray(saved))for(const i of saved)if(Number.isInteger(i)&&levels[i])passedEver.add(i)
  }catch{}
 }
 function beginRound(){held.clear();init()}
 function passed(i){return !!held.get(i)?.won}
 function award(z){
  z.won=true;held.set(z.i,z)
  init();passedEver.add(z.i);save('district-v2',JSON.stringify([...passedEver]))
 }
 function create(i,reset=false){
  if(i===-1)return {i,advanced:true,lobby:true}
  if(!reset&&held.has(i))return held.get(i)
  let z=Object.assign({i,advanced:true},i===0?{gap:4}:i===1?district():{layout:seed,selected:'',net:'',history:[],briefing:!reset})
  held.set(i,z);return z
 }
 function pack(layout){
  let cells={},w=[],right=0
  for(let j=0;j<8;j++){
   let a=layout[j],d=widths[a]
   if(j===4)right=0
   cells[a]={x:right,y:j<4?0:4,w:d};right+=d+1
   if(j%4===3)w.push(right-1)
  }
  let D=nets.map(pair=>{
   let [a,b]=[cells[pair[0]],cells[pair[1]]]
   return Math.abs(a.x+a.w/2-b.x-b.w/2)+Math.abs(a.y-b.y)
  })
  let total=D.reduce((x,y)=>x+y),longest=Math.max(...D),area=Math.max(...w)*7
  return {cells,w,D,total,area,longest,worst:nets[D.indexOf(longest)],valid:area<=119&&total<=42&&longest<=7}
 }
 // Verification deliberately rebuilds both rows and counts half-grid units, independent of the preview.
 function verify(order){
  if(!/^A[B-G]{6}H$/.test(order)||new Set(order).size!==8)return false
  let pins={}
  for(let r=0;r<2;r++){
   const row=order.slice(4*r,4*r+4)
   let at=0
   for(let id of row){pins[id]=[2*at+widths[id],8*r];at+=widths[id]+1}
   if(at-1>17)return false
  }
  let cost=0
  for(let [a,b] of nets){let d=pins[a].reduce((t,x,i)=>t+Math.abs(x-pins[b][i]),0);if(d>14)return false;cost+=d}
  return cost<=84
 }
 function gapWidth(z){return 10+3*z.gap}
 function clue(z){
  if(z.lobby)return 'welcome'
  if(z.won)return 'w'+(z.i+1)
  if(!z.i)return z.gap===2?'ready':'h1'
  if(z.i===1)return z.order.length<2?z.order.length?'axis':'second':!details(z).wire?'fit':!z.trials.xy||!z.trials.yx?'compare':'choose'
  return Tutor.diagnose(z)
 }
 function base(z){return z.briefing?'finalGate':z.lobby?(z.victory?'w3':'welcome'):z.won?'w'+(z.i+1):z.i===0?'first':z.i===1&&z.order?clue(z):z.i===1?'second':z.detail?'guide'+Tutor.plan(z.layout).pair:z.last?z.recent||clue(z):z.probe||z.inspect?clue(z):'third'}
 function act(z,key){
  let a=key.replace('cmd:','').replace('verify','check')
  if(!z.i){
   if(a==='step'||a==='compact x')z.gap=Math.max(2,z.gap-1)
   if(a==='check'||a==='release'||a==='step'||a==='compact x')return z.gap===2?['w1',true]:['f1']
  }
  if(z.i===1){
   let k=a.replace('compact ','').replace('fit_wire','wire')
   if(k==='release'){k=z.pending;z.pending=null;if(z.before){z.r=z.before;z.before=null}}
   if(['xy','yx'].includes(k)&&z.trials[k]){apply(z,'restart');apply(z,k[0]);apply(z,k[1]);apply(z,'wire')}
   apply(z,k)
   if(k==='check'){
    if(z.order.length!==2||!details(z).wire||!z.trials.xy||!z.trials.yx||!legal(z.r))return [clue(z)]
    return details(z).area===Math.min(z.trials.xy,z.trials.yx)?['w2',true]:['f2']
   }
   return [clue(z)]
  }
  if(z.i!==2)return
  if(z.briefing)return
  if(a==='undo'){
   if(!z.history.length)return
   const old=z.layout;z.layout=z.history.pop();Tutor.clear(z);z.last=old
   z.recent=pack(z.layout).valid?'ready':'undoPlan';return [z.recent]
  }
  if(a.startsWith('show:')){Tutor.clear(z);z.inspect=true;z.net=a.slice(5);return}
  if(a==='check'){
    if(verify(z.layout))return ['w3',true]
    Tutor.clear(z);z.probe=true;z.net=pack(z.layout).worst;return [clue(z)]
  }
  if(a==='release'){if(!z.from)return;let x=z.from,y=z.to;z.from=z.to=null;a=y&&x!==y?'swap '+x+' '+y:'pick:'+x}
  if(a.startsWith('pick:')){
   let id=a.slice(5)
   if(!'BCDEFG'.includes(id))return ['pin']
   if(!z.selected||z.selected===id){z.selected=z.selected?'':id;return}
   a='swap '+z.selected+' '+id
  }
  if(a.startsWith('swap ')){
   let [,x,y]=a.split(' ')
   if(!x||!y||!'BCDEFG'.includes(x)||!'BCDEFG'.includes(y)||x===y)return ['pin']
   const old=z.layout;z.history.push(old)
   z.layout=[...z.layout].map(m=>m===x?y:m===y?x:m).join('')
   z.selected=''
   return [Tutor.feedback(z,old)]
  }
 }
 function move(z,[x,y],d){
  if(!z.i){z.gap=bound(Math.round(((x-96)/31-10)/3),2,4);return}
  if(z.i===1){Lab.move(z,[x,y],d);return}
  if(!z.from)z.from=d.grip
  let shapes=pack(z.layout).cells
  z.to=Object.keys(shapes).find(id=>{let r=shapes[id],a=70+r.x*34,b=90+(4-r.y)*34;return x>=a-3&&x<=a+r.w*34+3&&y>b-4&&y<b+106})
 }
 const rct=(x,y,w,h,fill,stroke='none',r=6,sw=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`
 const tx=(x,y,s,sz=15,col='#163a31',extra='')=>`<text x="${x}" y="${y}" text-anchor="middle" font-weight="700" font-size="${sz}" fill="${col}" ${extra}>${s}</text>`
 function block(a,x,y,w,h,chosen=false,locked=false){
  let mono=locked?'#344952':chosen?'#f8cb74':'#9fd2be',fg=locked?'#fcf6db':'#113f34'
  let s=rct(x,y+5,w,h,'#092e2c','#0a312c')+rct(x,y,w,h,mono,chosen?'#f6aa36':'#19473e',5,1.6)
  s+=rct(x+4,y+4,w-8,h-8,'none',locked?'#738b87':chosen?'#c58d3d':'#6a9e8e',3)
  for(let j=10;j<w-8;j+=9)s+=rct(x+j,y+h-12,5,4,fg+'66','none',.8)
  s+=tx(x+w/2,y+h*.47,a,25,fg)+tx(x+w/2,y+h*.72,(locked?'◆  ':'')+Math.round(w/(h/3))+' × 3',12,fg)
  return s
 }
 function draw(z){
  if(z.lobby||z.briefing)return ''
  if(z.i===1)return diagram(z,0,0)
  let s=''
  if(z.i===0){
   const w=gapWidth(z),gap=z.gap
   s+=rct(49,59,793,242,'#103e36','#7ea68a',13)
   for(let j=0;j<=22;j++)s+=rct(96+j*31,90,1,178,'#87bc9d60','none',0)+tx(96+j*31,283,j,12,'#b7d7c3')
   for(let j=0;j<6;j++)s+=rct(96,99+j*31,685,1,'#a8deb733','none',0)
   let at=96
   for(let [i,d] of [2,3,3,2].entries()){
    s+=block('ABCD'[i],at,132,d*31,93);at+=d*31
    if(i<3){
     s+=rct(at,177,gap*31,2,'#ffc875')+rct(at+gap*15.5-14,164,28,28,'#fff5d7','none',14)+tx(at+gap*15.5,184,gap,16)
     at+=gap*31
    }
   }
   s+=`<path d="M592 78V268" stroke="#d3edaf" stroke-dasharray="4 4" stroke-width="2"/>`+tx(592,45,T('Target 16','目标 16'),17)
   s+=rct(96,93,w*31,5,'#ffbf5e')+tx(450,338,T('Width  ','当前宽度  ')+w+'    /    '+T('Minimum gap  ','最小间距  ')+gap,20)
   s+=`<g data-grip="edge" transform="translate(${at},177)"><path d="M0 -92V90" stroke="#ffce58" stroke-width="3"/><circle r="38" fill="#ffc2583d"/><circle r="23" fill="#ffc258" stroke="#533a11" stroke-width="1.6"/><path d="M-10 0H10m-12-8-8 8 8 8" fill="none" stroke="#244135" stroke-width="3"/></g>`
   return s
  }
  let d=pack(z.layout),net=z.net||d.worst,[a,b]=net,dist=d.D[nets.indexOf(net)]
  s+=rct(33,55,829,307,'#103b34','#7b9786',14)
  for(let i=0;i<=22;i++)s+=rct(70+34*i,78,1,261,'#82c0a444','none',0)+tx(70+34*i,351,i,11,'#aad2b7')
  for(let i=0;i<=7;i++)s+=rct(70,90+34*i,749,1,'#b2dfd336','none',0)
  for(let [key,k] of Object.entries(d.cells)){
   let x=70+34*k.x,y=90+34*(4-k.y)
   s+=`<g data-grip="${key}">${block(key,x,y,k.w*34,102,[z.selected,z.from,z.to].includes(key),'AH'.includes(key))}</g>`
  }
  const pin=id=>{let q=d.cells[id];return [70+(q.x+q.w/2)*34,90+(4-q.y+1.5)*34]}
  let [x1,y1]=pin(a),[x2,y2]=pin(b),color=dist>7?'#ffb449':'#e8fad7'
  s+=`<g pointer-events="none"><path d="M648 60V339" fill="none" stroke="#ffe68c" stroke-width="2" stroke-dasharray="6 4"/>${tx(648,74,T('17 limit','上限 17'),12,'#fff7d2')}`
  let mid=209
  // The extra lane is an annotation. The label measures |dx| + |dy|, independent of the leader line.
  let path
  if(y1===y2)path=`M${x1} ${y1+14} H${x2}`
  else path=`M${x1} ${y1===141?y1+7:y1-27} V${mid} H${x2} V${y2===141?y2+7:y2-27}`
  for(let [col,width] of [['#062f2f',7],[color,3.4]])s+=`<path d="${path}" stroke="${col}" fill="none" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"/>`
  for(let [x,y] of [[x1,y1],[x2,y2]])s+=`<circle cx="${x}" cy="${y1===y2?y+14:y===141?y+7:y-27}" r="5" stroke="#16352e" stroke-width="2" fill="${color}"/>`
  s+=tx(232,33,T('Row widths  ','两排宽度  ')+d.w[1]+' / '+d.w[0],17)+tx(611,33,net+'    |Δx| + |Δy| = '+Math.abs(x1-x2)/34+' + '+Math.abs(y1-y2)/34+' = '+dist,17)+'</g>'
  return s+Tutor.overlay(z)
 }
 function tools(z){
  if(z.briefing)return ''
  if(z.lobby)return ''
  if(z.won){
   const target=next(z.i)
   const onward=target<0?button('victory',I('check',16)+T('See final results','查看通关报告'),'solid')
    :button('level'+target,levelLabel(target)+I('arr',16),'solid')
   return onward+button('reset',I('undo',15)+T('Play again','再试一次'))
  }
  if(z.i===0)return ctrl('step',T('Push left one notch','向左推一档'))+ctrl('check',T('Submit','验收'),'solid')
  if(z.i===1)return Lab.tools(z)
  return `<div class="netlist">${nets.map((n,i)=>{let d=pack(z.layout),score=d.D[i];return ctrl('show:'+n,n+' '+score,((z.net||d.worst)===n?'selected ':'')+(score>7?'over':''))}).join('')}</div>`+button('undoSwap',I('undo',14)+T('Undo','撤销'),'','data-lab="undo" '+(z.history.length?'':'disabled'))+ctrl('check',T('Sign off','提交验收'),'solid')
 }
 function metrics(z){
  if(z.i===0)return [[T('Row width','整排宽度'),gapWidth(z)+' / 16',z.gap===2],[T('Clearance','最小间距'),z.gap+' ≥ 2',z.gap>=2]]
  if(z.i===1){
   let d=details(z)
   return [['X → Y',z.trials.xy||'—',!!z.trials.xy],['Y → X',z.trials.yx||'—',!!z.trials.yx],[T('Active plan','当前方案'),z.order.toUpperCase()||'—',z.order.length===2&&d.wire&&d.area===Math.min(z.trials.xy,z.trials.yx)]]
  }
  let d=pack(z.layout)
  return [[T('Area','面积'),d.area+' / 119',d.area<=119],[T('Total length','总线长'),d.total+' / 42',d.total<=42],[T('Longest','最长线')+' · '+d.worst,d.longest+' / 7',d.longest<=7]]
 }
 function commandList(z){
  if(!z.i)return ['compact x','verify']
  if(z.i===1)return Lab.cmds
  return ['verify','undo',...Array.from('BCDEFG').flatMap(k=>Array.from('BCDEFG').filter(a=>a!==k).map(a=>'swap '+k+' '+a))]
 }
 function levelLabel(i){return T('Enter district ','进入第 ')+pad(i+1)+T('',' 关')}
 function next(after=-1){
  // A manual jump can leave earlier districts unfinished. Pick those up on wraparound.
  for(let step=1;step<=levels.length;step++){
   const i=(after+step)%levels.length
   if(!passed(i))return i
  }
  return -1
 }
 function title(z){return z.lobby?txt(Lab.hard):txt(levels[z.i])}
 function instruction(z){
  if(z.lobby)return T('Choose a district to begin.','选择一个街区开始。')
  if(z.won)return T('District approved.','本关已通过。')
  if(z.i===0)return T('Drag the gold wall left. Leave 2 units in every gap.','把金色边界往左推，每段留 2 格。')
  if(z.i===1)return Lab.prompt(z)
  if(z.selected)return z.selected+T(' selected. Pick its swap partner.',' 已选中，再点一个模块交换。')
  return T('Drag or tap two cells to swap. Select a net below to inspect it.','拖放或依次点两个模块交换。下方可选线查看长度。')
 }
 function side(z){
  const tabs=levels.map((r,i)=>{
   const done=passed(i),current=z.i===i
   const status=done?T('Passed this round','本轮通过'):passedEver.has(i)?T('Passed before','曾通过'):''
   const badge=status?`<i>${I('check',13)}${status}</i>`:''
   return button('level'+i,`<b>${pad(i+1)}</b><span>${txt(r)}</span><small>${txt(badges[i])}${badge}</small>`,
    'level'+(current?' now':'')+(done?' cleared':''),current?'aria-current="step"':'')
  }).join('')
  const count=levels.filter((_,i)=>passed(i)).length
  const progress=levels.map((_,i)=>'<i class="'+(passed(i)?'cleared':'')+'"></i>').join('')
  const preface=z.briefing?Impact.rules():''
  return `<div class="coursepath"><div class="progressLine" aria-live="polite"><strong>${T('This round','本轮进度')}</strong><b>${count} / ${levels.length}</b></div><div class="districtProgress">${progress}</div>${tabs}</div>`+(preface|| (z.lobby?
   `<div class="goal"><h3>${T('Three design reviews','三轮设计验收')}</h3>${goals.map((r,i)=>'<p><b>'+pad(i+1)+' </b> '+txt(r)+'</p>').join('')}</div>`:
   `<section class="goal"><p>${txt(goals[z.i])}</p><div id="checks" aria-live="polite"></div><div class="actionline">${button('hint',I('hint',16)+T('Ask mentor','请导师提示'),'outline')+button('reset',I('undo',15)+T('Reset','重置'))}</div><details class="console"><summary>${T('Command console','命令台')} · Tab ↹</summary><input id="cmd" autocomplete="off" spellcheck="false" aria-label="Command" placeholder="${z.i===2?'swap B C':'compact x'}"><div class="cmd"></div><div id="response"></div></details></section>`))
 }
 function checks(z){
  if(z.lobby||z.briefing||!by('checks'))return
  const m=metrics(z)
  by('liveChecks').innerHTML=m.map(([k,v,pass])=>'<span class="'+(pass?'good':'')+'">'+k+' <b>'+v+(pass?' ✓':'')+'</b></span>').join('')
  const panel=by('checks').closest('.goal')
  for(let item of panel.querySelectorAll('.console,.actionline'))item.hidden=!!z.won
  by('checks').innerHTML=`<div class="passLabel ${z.won?'approved':''}">${z.won?I('check',15)+T('Accepted','已验收'):m.every(r=>r[2])?T('Ready to submit','已达标，请提交'):T('Checks passed ','达标项 ')+m.filter(r=>r[2]).length+' / '+m.length}</div>`+m.map(([label,value,ok])=>`<div class="checkline ${ok?'green':''}"><i>${ok?'✓':'○'}</i>${label}<b>${value}</b></div>`).join('')
 }
 function lobby(victory=false){
  return `<canvas id="districtScene" aria-hidden="true"></canvas>${Impact.switchMotion()}<div class="entryCopy"><small>${victory?T('ALL THREE APPROVED','三个街区均已通过'):T('DESIGN CHALLENGE   /   01—03','设计挑战   /   01—03')}</small><h3>${victory?T('City approved','全城验收通过'):T('Silicon City','芯片城市')}</h3><p>${victory?T('16 wide · 104 square units · 40 wire units','宽度 16 · 面积 104 · 总线长 40'):T('Three districts. Can you make every square count?','从街道限位到七条关键线，看看你能省下多少空间。')}</p>${button(victory?'return':'level0',(victory?T('Back to class','回课堂'):levelLabel(0))+I('arr',17),'amber')}</div>`
 }
 return {init,beginRound,levels,nets,won:()=>passedEver,create,side,award,metrics,checks,act,draw,move,tools,title,base,clue,instruction,commandList,next,lobby,pack,verify}
})()
