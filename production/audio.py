import sys,json,asyncio,hashlib
from tempo import mix_prompts
from pathlib import Path
here=Path(__file__).resolve().parent
source=here.parent if here.name=='lc2' else here
sys.path.insert(0,str(source))
import voice
site=(source.parent/'Layout_Compaction_L10' if here.name=='lc2' else source.parent)/'site'
def read(p):return [s.split('|') for s in (here/p).read_text(encoding='utf8').splitlines() if s]
lines=read('mentor.txt')+read('guidance.txt')
def items():
 for v in voice.voices('lc'):
  for s,i,en,zh,*rest in lines:
   key,spec=voice.recipe(v,int(s),[[en,zh]],'lc')
   yield v,i,key,spec
async def record():
 tasks={};pool=asyncio.Semaphore(4)
 for v,i,key,spec in items():tasks[key]=(spec,v+' '+i)
 await asyncio.gather(*(voice.record(pool,key,*args) for key,args in tasks.items()))
if '--online' in sys.argv:asyncio.run(record())
jobs={}
data={'replies':{i:{'s':int(s),'lines':rest} for s,i,*rest in lines},'audio':{}}
for v,i,key,spec in items():
 a=voice.stored(key)
 target=site/'audio'/(key+'.mp3')
 if not a and target.is_file():pass
 else:
  assert a and a['recipe']==spec,(i,v)
  src=voice.cache/target.name
  assert hashlib.sha256(src.read_bytes()).hexdigest()==a['sha']
  jobs[target]=(src,0)
 data['audio'].setdefault(v,{})[i]=key
# Net-specific advice stays on the board. Reuse the geometry sentence of
# the existing recording when a student inspects a net other than the longest.
data['notes']={net:locales for net,*locales in read('traces.txt')}
assert len(data['notes'])==7 and all(len(line)==7 for line in data['notes'].values())
across=list(data['replies']['long']['lines'])
across[0]=across[0].split('. ',1)[1]
across[1]=across[1].split('。',1)[1]
data['replies']['across']={'s':1,'lines':across}
for v,clips in data['audio'].items():
 parent=clips['long']
 clip=clips['across']='cross-'+parent
 src=voice.cache/(parent+'.mp3')
 dest=site/'audio'/(clip+'.mp3')
 m=voice.stored(parent)
 if not m and dest.exists():continue
 assert m and len(m['marks'])==2
 jobs[dest]=(src,max(0,m['marks'][1][0]-.06))
mix_prompts(jobs)
assert all(len(r['lines'])==7 for r in data['replies'].values())
(site/'voices.js').write_text("const workshopVoices="+json.dumps(data,ensure_ascii=False,separators=(',',':'))+";\n",encoding='utf8')
print('ready',len(lines),sum(len(a) for a in data['audio'].values()))
