import {strict as a} from 'node:assert'
import {events} from '../src/events.mjs'
import {begin,run,view,requirements} from '../src/flow.mjs'
import {defaults,entryDefaults,preparationExample,preparation,suggestions,costOf} from '../src/ideas.mjs'

const id='159958',e=events[id],d=entryDefaults(e)
const base=preparationExample(e,d)
const calculate=(patch={},budget=d.budget)=>preparation({...base,...patch},budget)
a.equal(defaults(id).quantity,20)
a.equal(d.quantity,40)
a.equal(d.budget,30000)
a.equal(base.minutes,300)
a.deepEqual(calculate(),{turns:6,perTurn:12,daily:72,available:40,affordable:40,quantity:40,cost:30000})
a.equal(preparationExample(e,{...d,end:'22:00'}).minutes,240)
a.equal(calculate({minutes:240}).quantity,28)
a.equal(calculate({minutes:269}).turns,5)
a.equal(calculate({minutes:270}).turns,6)
a.equal(calculate({tables:12}).quantity,28)
a.equal(calculate({kitchen:10}).quantity,16)
a.equal(calculate({duration:60,reserve:1,regulars:20},40000).quantity,45)
a.equal(calculate({reserve:3}).quantity,34)
a.equal(calculate({regulars:35}).quantity,37)
a.equal(calculate({},29999).quantity,39)
a.equal(calculate({},8550).quantity,1)
a.equal(calculate({},8549).quantity,0)
a.equal(calculate({unit:0},7999).quantity,0)
a.equal(calculate({unit:0},8000).quantity,40)
a.equal(calculate({unit:0,prep:0},0).quantity,40)
a.equal(calculate({duration:1,unit:0}).quantity,200)
for(const patch of [{minutes:0},{duration:301},{tables:0},{kitchen:0},{reserve:16},{regulars:72}]){
 const plan=calculate(patch)
 a.equal(plan.quantity,0)
 a.equal(plan.cost,0)
}
for(const patch of [{minutes:1441},{duration:0},{tables:-1},{reserve:0.5},{regulars:NaN},{kitchen:''},{unit:Infinity},{prep:-1}])a.throws(()=>calculate(patch))
for(const budget of [NaN,-1,1.5,1000001])a.throws(()=>calculate({},budget))

const plans=suggestions(d,e)
a.deepEqual(plans.map(p=>p.menu),['광통교 등불 다과','청계천 물그림자','두 물길 유자차'])
a.deepEqual(plans.map(costOf),[30000,24000,0])
a.ok(plans.every(p=>p.price===6000&&p.regular===p.price))
a.match(plans[0].change,/청사초롱.*유자 양갱.*손님.*불을 켜/)
let state=begin()
const step=(op,role,body={})=>{state=run(state,{id,op,...body},role,'team')}
step('send','shop',plans[0])
const shop=view(state,'city','team').items[id]
a.equal(shop.limit,15000)
a.equal(shop.cost-shop.limit,15000)
step('approve','city',{checks:Object.keys(requirements.approve)})
step('open','shop')
step('pass','guest',{people:2})
const guest=view(state,'guest','team').items[id]
a.equal(guest.waiting,1)
for(const key of ['seats','tables','kitchen','regulars','reserve'])a.ok(!(key in guest))
const shopNow=()=>view(state,'shop','team').items[id]
a.equal(shopNow().count,0)
a.equal(shopNow().arrivals?.length||0,0)
const ticket=guest.ticket.number,stamp=view(state,'guest','team').t.slice(0,10)
a.throws(()=>step('confirm','shop',{ticket,stamp}))
a.throws(()=>step('present','shop',{ticket,stamp}))
a.throws(()=>step('present','guest',{ticket:ticket+1,stamp}))
step('present','guest',{ticket,stamp})
a.deepEqual(shopNow().arrivals,[{number:ticket,people:2}])
a.equal(shopNow().count,0)
a.throws(()=>step('confirm','guest',{ticket,stamp}))
a.throws(()=>step('confirm','shop',{ticket,stamp:'1999-12-31'}))
const saved=state
step('cancel','guest')
a.throws(()=>step('confirm','shop',{ticket,stamp}))
state=saved
step('confirm','shop',{ticket,stamp})
a.throws(()=>step('confirm','shop',{ticket,stamp}))
a.equal(shopNow().arrivals.length,0)
const report=view(state,'city','team').items[id]
a.equal(report.count,1)
a.equal(report.visitors,2)
console.log('PASS preparation, menu costs, review, queue and visit')
