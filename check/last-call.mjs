import test from 'node:test'
import assert from 'node:assert/strict'
import {run,view,begin} from '../src/flow.mjs'
const id='159958',stamp='2026-12-18'
const op=(s,action,role,team,time='21:40',args={})=>run(s,{op:action,id,...args},role,team,stamp+'T'+time)
const pass=(s,team,time)=>op(s,'pass','guest',team,time,{people:2})
function ready(){
 const s=begin()
 s.items[id]={event:id,name:'시연 찻집',status:'approved',quantity:1,walk:5,order:'23:30',end:'23:40',tickets:[]}
 return op(s,'open','shop','counter')
}
test('마지막 한 팀이 대기 중이면 추가 발급을 막고 취소하면 한 팀을 다시 받는다',()=>{
 const s=pass(ready(),'one')
 assert.throws(()=>pass(s,'two'))
 assert.ok(!view(s,'guest','two',stamp+'T21:40').items[id])
 assert.equal(view(s,'guest','one',stamp+'T21:40').history[id].number,1)
 const next=pass(op(s,'cancel','guest','one'),'two')
 assert.equal(next.items[id].tickets[1].number,2)
 const r=view(next,'city','counter',stamp+'T21:40').items[id]
 assert.deepEqual([r.issuedTeams,r.cancelledTeams,r.count],[2,1,0])
 assert.equal(r.tickets,undefined)
})
test('행사 직후 도보로 도착할 수 있으면 주문 마감까지 입장할 수 있다',()=>{
 assert.throws(()=>pass(ready(),'late','23:26'))
 const s=pass(ready(),'one','23:25')
 const token={stamp,ticket:1}
 const seen=op(s,'present','guest','one','23:30',token)
 assert.throws(()=>op(seen,'confirm','shop','counter','23:31',token))
 const done=op(seen,'confirm','shop','counter','23:30',token)
 const report=view(done,'report','counter',stamp+'T23:30').items[id]
 assert.deepEqual([report.issuedTeams,report.cancelledTeams,report.count,report.visitors],[1,0,1,2])
 assert.equal(done.items[id].status,'paused')
 assert.throws(()=>op(done,'confirm','shop','counter','23:30',token))
})
test('행사 종료 전에 받은 입장권도 행사 종료 후 가게 마감 전까지 유효하다',()=>{
 const s=pass(ready(),'one','22:55')
 const token={stamp,ticket:1}
 const seen=op(s,'present','guest','one','23:02',token)
 assert.equal(op(seen,'confirm','shop','counter','23:03',token).items[id].tickets[0].done,stamp+'T23:03')
})
