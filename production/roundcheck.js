// Run with node after building the local lesson. Storage is isolated from the browser.
'use strict'
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path')
const site=path.resolve(__dirname,'../site')
const source=['lab','district','tutor'].map(n=>fs.readFileSync(path.join(site,n+'.js'),'utf8')).join('\n')
const load=Function('read','save',source+`
 const T=(en,zh)=>zh,txt=pair=>pair[1],pad=n=>String(n).padStart(2,'0')
 const Impact={switchMotion:()=>''},I=()=>'',button=(a,t)=>'<button data-action="'+a+'">'+t+'</button>'
 return District
`)
function solve(d,i){
 const z=d.create(i)
 assert(!z.won)
 if(i===2)z.briefing=false
 const moves=[
  ['step','step'],
  ['x','y','wire','restart','y','x','wire','xy','check'],
  ['swap G C','swap F D','swap G E','swap F G','check']
 ][i]
 let result
 for(const move of moves)result=d.act(z,move)
 assert.deepEqual(result,['w'+(i+1),true])
 d.award(z)
 return d.tools(z)
}
const orders=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]]
for(let mask=0;mask<8;mask++){
 const history=[0,1,2].filter(i=>mask&(1<<i))
 for(const order of orders){
  let saved=JSON.stringify(history)
  const boot=()=>load(()=>saved,(key,value)=>{assert.equal(key,'district-v2');saved=value})
  const d=boot()
  d.beginRound()
  const page=d.side(d.create(-1))
  assert.match(page,/0 \/ 3/)
  assert.equal((page.match(/曾通过/g)||[]).length,history.length)
  assert.match(d.lobby(),/data-action="level0"/)
  const first=d.create(0)
  d.act(first,'step')
  d.create(1)
  assert.equal(d.create(0).gap,3)
  d.create(0,true)
  assert.equal(d.create(0).gap,4)
  order.forEach((i,k)=>{
   const controls=solve(d,i)
   assert(d.side(d.create(i)).includes((k+1)+' / 3'))
   if(k===2)assert.match(controls,/data-action="victory"/)
   else{
    const pending=[(i+1)%3,(i+2)%3].find(n=>!order.slice(0,k+1).includes(n))
    assert(controls.includes('data-action="level'+pending+'"'))
    assert(!controls.includes('victory'))
   }
  })
  assert.match(d.side(d.create(-1)),/3 \/ 3/)
  for(const app of [d,boot()]){
   app.beginRound()
   assert.equal(app.won().size,3)
   assert.equal(app.next(),0)
   assert.equal(app.create(0).gap,4)
   assert.deepEqual(app.create(1).trials,{})
   assert.equal(app.create(2).layout,'AGBFCDEH')
   assert.match(solve(app,0),/data-action="level1"/)
   assert.match(solve(app,1),/data-action="level2"/)
   assert.match(solve(app,2),/data-action="victory"/)
  }
 }
}
console.log('OK: 8 saved histories × 6 orders, switching, resetting, re-entering and reloading')
