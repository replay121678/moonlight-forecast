import assert from 'node:assert/strict'
import {begin,view,run,requirements} from '../src/flow.mjs'
import {entryDefaults,suggestions} from '../src/ideas.mjs'
import {events} from '../src/events.mjs'
for (const id of Object.keys(events)){
 const e=events[id],plan=suggestions(entryDefaults(e),e)[0]
 const sent=run(begin(),{...plan,op:'send',id},'shop','user')
 const ok=run(sent,{op:'approve',id,checks:Object.keys(requirements.approve)},'city','user')
 const active=run(ok,{op:'open',id,festivalDemo:true},'shop','user')
 const g=view(active,'guest','user')
 assert.equal(Object.keys(g.items).length,3)
 assert.equal(Object.values(g.items).filter(x=>x.nearby).length,2)
 assert.equal(Object.values(view(active,'shop','user').items).reduce((n,x)=>n+x.count,0),0)
 const again=run(run(active,{op:'pause',id},'shop','user'),{op:'open',id,festivalDemo:true},'shop','user')
 assert.deepEqual(Object.keys(again.items),Object.keys(active.items))
 assert.equal(Object.values(view({...again,mode:'late'},'city','user').items).length,1)
 assert.equal(Object.keys(ok.items).length,1)
}
console.log('PASS two events, 2 auto neighbors each, no duplication, no false visits or out-of-demo stores')