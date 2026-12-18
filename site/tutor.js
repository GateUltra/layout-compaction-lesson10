'use strict'
// Rank one legal swap at a time. Row order is bottom then top, just as in pack().
const Tutor=(()=>{
 const pairs=[]
 for(const a of 'BCDEFG')for(const b of 'BCDEFG')if(a<b)pairs.push(a+b)
 const exchange=(s,[a,b])=>[...s].map(k=>k===a?b:k===b?a:k).join('')
 const faults=d=>d.D.filter(l=>l>7).length
 const over=d=>d.D.reduce((t,l)=>t+Math.max(0,l-7),0)
 const depth=new Map(),advice=new Map()
 function index(){
  if(depth.size)return
  // Reverse breadth-first search from the accepted states. No answer or move list is embedded.
  const queue=[]
  function visit(s,rest){
   if(!rest){
    if(District.verify(s+'H')){depth.set(s+'H',0);queue.push(s+'H')}
    return
   }
   for(let k of rest)visit(s+k,rest.replace(k,''))
  }
  visit('A','BCDEFG')
  for(let s of queue)for(let pair of pairs){
   const next=exchange(s,pair)
   if(!depth.has(next)){depth.set(next,depth.get(s)+1);queue.push(next)}
  }
 }
 function plan(layout){
  index()
  if(advice.has(layout))return advice.get(layout)
  const before=District.pack(layout)
  let best=null
  for(let pair of pairs){
   const s=exchange(layout,pair)
   if(depth.get(s)!==depth.get(layout)-1)continue
   const d=District.pack(s)
   const penalty=(d.area-119)*2.4+over(d)*2+d.longest+d.total*.32+faults(d)*3
   if(!best||penalty<best.penalty){
    const delta=d.D.map((x,j)=>before.D[j]-x)
    const gain=Math.max(...delta),cost=Math.min(...delta)
    const j=delta.indexOf(gain>0?gain:cost)
    best={s,pair,d,penalty,j,net:District.nets[j]}
   }
  }
  advice.set(layout,best)
  return best
 }
 const name=(z,d)=>z.net||d.worst
 function diagnose(z){
  const d=District.pack(z.layout)
  if(d.valid)return 'ready'
  if(!z.inspect&&d.area>119)return d.w[0]>d.w[1]?'lowerWide':'upperWide'
  const net=name(z,d),len=d.D[District.nets.indexOf(net)]
  if(len<=7)return z.inspect?'safeNet':'budget'
  if(d.total<=42&&!z.inspect)return 'trap'
  if(faults(d)===1&&!z.inspect)return 'oneOver'
  return d.cells[net[0]].y===d.cells[net[1]].y?'horizontal':z.inspect?'across':'long'
 }
 function feedback(z,old){
  const a=District.pack(old),b=District.pack(z.layout)
  z.detail=false;z.inspect=false;z.probe=false;z.net=b.worst
  z.last=old
  let id
  if(b.valid)id='ready'
  else if(b.total<=42&&b.longest>7)id='trap'
  else if(a.area>119&&b.area===119)id='balanced'
  else if(b.area>a.area||b.longest>a.longest||b.total>a.total){
   if(plan(old)?.s===z.layout&&b.longest>=a.longest&&b.total>=a.total)id='strategic'
   else if(b.area>a.area)id='reopened'
  }
  if(!id){
   if(b.longest<a.longest)id='closer'
   else if(faults(b)<faults(a))id='fewer'
   else if(b.longest>a.longest)id='longer'
   else if(b.total<a.total)id='trimmed'
   else if(b.total>a.total)id='costlier'
   else id='sideEffect'
  }
  if(id===z.recent&&!['ready','trap'].includes(id))id=diagnose(z)
  z.recent=id
  return id
 }
 function clear(z){
  z.probe=z.detail=z.inspect=false;z.last='';z.net='';z.selected=''
 }
 function ask(z,detail){
  const d=District.pack(z.layout)
  z.selected='';z.last='';z.probe=true
  if(detail&&z.detail){clear(z);return}
  z.detail=!!detail&&!d.valid
  if(z.detail){
   z.inspect=false
   const g=plan(z.layout)
   z.net=g.net
   return 'guide'+g.pair
  }
  if(!z.inspect)z.net=d.worst
  return diagnose(z)
 }
 function message(z){
  const d=District.pack(z.layout)
  if(d.valid)return T('Every limit is met. Submit to verify.','三项都达标了，提交验收吧。')
  if(z.detail){
   const g=plan(z.layout),p=g.d
   let note
   const saved=d.D[g.j]-p.D[g.j],span=(d.area-p.area)/7
   if(span>0)note=T('The wider row shrinks by '+span+'.','较宽的一排缩短 '+span+' 格。')
   else if(saved>0){
    const dy=Math.abs(d.cells[g.net[0]].y-d.cells[g.net[1]].y),ny=Math.abs(p.cells[g.net[0]].y-p.cells[g.net[1]].y)
    const why=ny<dy?T('Same row','换到同一排'):ny>dy?T('Less horizontal travel','缩短横向距离'):T('Centres move closer','让中心靠近')
    note=why+T('. ','，')+g.net+' '+d.D[g.j]+' → '+p.D[g.j]+T(' units.',' 格。')
   }
   else if(faults(p)<faults(d))note=T('Fewer wires cross the limit.','超限的线会变少。')
   else if(p.total<d.total)note=T('Shorter total. Check each wire too.','总长会下降，别忘了单线限制。')
   else note=T('A temporary trade-off opens the next move.','暂时让出一点空间，为下一步铺路。')
   const preview=[[T('Area','面积'),d.area,p.area],[T('Total','总线长'),d.total,p.total],[T('Max','最长线'),d.longest,p.longest]]
   return `<div class="adviceLine"><strong>${T('Try','试换')} ${g.pair[0]} ⇄ ${g.pair[1]}</strong><span>${note}</span></div><div class="prediction">${T('Preview','预测')} ${preview.map(([k,a,b])=>'<span>'+k+' '+a+' → <b class="'+(b<a?'better':b>a?'worse':'')+'">'+b+'</b></span>').join('')}</div>`
  }
  if(z.selected)return z.selected+T(' selected. Choose a second block.',' 已选中，再选一块进行交换。')
  const net=name(z,d),len=d.D[District.nets.indexOf(net)]
  if(z.probe||z.inspect){
   if(!z.inspect&&d.longest<=7&&d.area<=119)return T('All seven fit separately. Cut the total by ','七条线分别合规了，总线长还要减少 ')+(d.total-42)+T(' units.',' 格。')
   if(!z.inspect&&d.area>119){
    const upper=d.w[1]>17,u=upper?1:0
    return T(upper?'Top row':'Bottom row',upper?'上排':'下排')+' '+d.w[u]+' − 17 = '+(d.w[u]-17)+T('. Trade that much excess width with the other row.',' 格。跨排交换时，两块的宽度差要正好等于这个数。')
   }
   let dy=Math.abs(d.cells[net[0]].y-d.cells[net[1]].y)
   const tip=z.inspect&&len>7?'<div class="wireAdvice">'+workshopVoices.notes[net][cc>1?cc:+zh]+'</div>':''
   return `<strong>${net}</strong>　${T('Across','横向')} ${len-dy} + ${T('vertical','纵向')} ${dy} = ${len}　${len>7?T('Over by ','超出 ')+(len-7)+T('',' 格'):T('Within limit','合规 ✓')}${tip}`
  }
  if(z.last){
   const a=District.pack(z.last)
   return [[T('Area','面积'),a.area,d.area],[T('Total','总线长'),a.total,d.total],[T('Max','最长线'),a.longest,d.longest]].map(([k,x,y])=>'<span>'+k+' '+x+' → <b class="'+(y<x?'better':y>x?'worse':'')+'">'+y+'</b></span>').join('　')
  }
  return T('Swap two blocks by tapping or dragging. Select a wire to measure it.','拖放或点两块交换，点下方线名查看距离。')
 }
 function display(z){
  const on=!!(z?.advanced&&z.i===2&&!z.briefing&&!z.won)
  const el=by('compass')
  el.hidden=!on
  if(!on)return
  const info=message(z)
  const open=!!z.detail
  el.classList.toggle('revealed',open)
  const body=`<div class="reading" aria-live="polite">${info}</div>`+(District.pack(z.layout).valid?'':button('detail',I(open?'close':'hint',17)+T(open?'Hide hint':'Detailed hint',open?'收起提示':'详细提示'),'coachMore','aria-pressed="'+open+'"'))
  if(body!==el._content){el.innerHTML=body;el._content=body}
 }
 function overlay(z){
  if(!z.detail||z.won)return ''
  const d=District.pack(z.layout),g=plan(z.layout)
  return '<g class="targetPair" pointer-events="none">'+[...g.pair].map(id=>{
   let k=d.cells[id],x=70+k.x*34,y=90+(4-k.y)*34
   return `<rect x="${x-5}" y="${y-5}" width="${k.w*34+10}" height="114" rx="9" fill="none" stroke="#ffcd66" stroke-width="3.5" stroke-dasharray="13 6"/><g transform="translate(${x+14},${y+12})"><circle r="13" fill="#ffcf6c" stroke="#4d421d" stroke-width="1.5"/><path d="M-7 -3H7l-4-4M7 3H-7l4 4" stroke="#173e33" fill="none" stroke-width="2.5" stroke-linecap="round"/></g>`
  }).join('')+'</g>'
 }
 return {plan,feedback,diagnose,ask,clear,display,overlay}
})()
