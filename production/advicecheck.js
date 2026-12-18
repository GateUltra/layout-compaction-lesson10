const fs=require('fs'),root='../site/'
const read=n=>fs.readFileSync(require('path').join(__dirname,root+n+'.js'),'utf8')
const {District:D,Tutor:G,voices}=Function(['district','tutor','voices'].map(read).join('\n')+'\nreturn {District,Tutor,voices:workshopVoices}')()
function rows(l,r){
 if(!r)return [l+'H']
 return [...r].flatMap(k=>rows(l+k,r.replace(k,'')))
}
const accepted=rows('A','BCDEFG').filter(D.verify)
let histogram={},types=new Set(),reports=0,actions=0
for(const layout of rows('A','BCDEFG')){
 for(let net of D.nets){
  const z={layout,i:2,history:[]},d=D.pack(layout),idx=D.nets.indexOf(net)
  D.act(z,'show:'+net)
  const check=G.diagnose(z)
  if(!voices.replies[check]||voices.notes[net]?.length!==7||!voices.notes[net].every(Boolean))throw Error('wrong wire '+net)
  const explain=G.ask(z,false)
  if(!voices.replies[explain]||d.D[idx]>7&&explain!==(d.cells[net[0]].y===d.cells[net[1]].y?'horizontal':'across'))throw Error('bad geometry advice '+net)
 }
 let s=layout,k=0,trace=[s]
 while(!D.verify(s)){
  let g=G.plan(s)
  if(!g||!voices.replies['guide'+g.pair])throw Error('No clip '+s)
  let z={layout:s,i:2,history:[]}
  if(G.ask(z,true)!=='guide'+g.pair||z.layout!==s)throw Error('hint changed state')
  let command='swap '+g.pair[0]+' '+g.pair[1]
  const [id]=D.act(z,command)
  if(z.layout!==g.s||JSON.stringify(D.pack(z.layout))!==JSON.stringify(g.d))throw Error('inaccurate preview '+s)
  if(!voices.replies[id])throw Error('Missing verdict '+id)
  trace.push(g.pair,g.s)
  types.add(g.pair)
  s=g.s;k++;reports++
  if(k>5)throw Error('cycle '+s)
 }
 if(layout==='AGBFCDEH'||layout==='ABDFECGH')console.log('probe',trace)
 histogram[k]=(histogram[k]||0)+1
 if(G.plan(s))throw Error('hint after acceptance')
 for(let a of 'BCDEFG')for(let b of 'BCDEFG')if(a<b){
  const z={layout,i:2,history:[]}
  const [id]=D.act(z,'swap '+a+' '+b)
  if(!voices.replies[id])throw Error('no report '+id)
  const v=G.diagnose(z)
  if(!voices.replies[v])throw Error('bad diagnosis '+v)
  actions++
 }
}
console.log({solutions:accepted.length,histogram,pairs:types.size,reports,actions})
