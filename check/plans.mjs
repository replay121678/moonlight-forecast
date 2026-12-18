import {strict as a} from 'node:assert'
import {events} from '../src/events.mjs'
import {begin,run,requirements,view,subsidy} from '../src/flow.mjs'
import {suggestions,defaults,parseIdeas,promptFor,costOf} from '../src/ideas.mjs'
for(const e of Object.values(events)){
 const d=defaults(e.id),plans=suggestions(d,e)
 a.equal(plans.length,3);a.ok(plans.every(p=>costOf(p)<=d.budget&&p.price===d.regular))
 const low=suggestions({...d,budget:0},e);a.equal(costOf(low[0]),0)
 const prompt=promptFor(d,e)
 a.ok(!prompt.includes(d.name)&&!prompt.includes(d.street)&&prompt.includes(e.title))
 const incoming=parseIdeas('요청한 결과\n'+JSON.stringify([{...plans[0],price:20000,name:'변조',status:'approved',id:'111111'}])+'\n입니다.',d)
 a.equal(incoming[0].price,d.regular);a.equal(incoming[0].name,d.name)
 a.throws(()=>parseIdeas(JSON.stringify([{...plans[0],menu:'<abc>'}]),d))
 a.throws(()=>parseIdeas(JSON.stringify([{...plans[0],prep:-1}]),d))
 for(const plan of [...plans,...incoming]){
  const x=run(begin(),{...plan,op:'send',id:e.id},'shop','a')
  const v=view(x,'city','a').items[e.id];a.equal(v.limit,Math.min(15000,Math.floor(costOf(plan)*.5)));a.equal(v.status,'pending')
 }
}
a.equal(subsidy(19000),9500);a.equal(subsidy(60000),15000)
const id='159958',d=defaults(id),plans=suggestions(d,events[id])
let s=begin()
const step=(op,role,args={})=>{s=run(s,{op,id,...args},role,'a')}
step('send','shop',{...plans[0],quantity:1})
step('approve','city',{checks:Object.keys(requirements.approve)})
step('open','shop',{seats:6})
step('pass','guest',{people:2})
step('confirm','shop',{code:view(s,'guest','a').history[id].code})
a.equal(view(s,'guest','a').items[id],undefined)
a.throws(()=>step('open','shop',{seats:1}))
console.log('PASS 2 festivals, 6 drafts, cost cap, low budget, prompt minimisation, external JSON and last serving')