import assert from 'node:assert/strict'
import {begin,run,view,queueStats,crowdLabel} from './flow.mjs'
const A='159958', B='159958-1', T='2026-12-18T21:40', D=T.slice(0,10), Y='2026-12-17', N='2026-12-19T00:00'
const base=(name,quantity)=>({event:A,status:'approved',name,concept:'찻집',base:'유자차',menu:'유자 보름달',change:'얇게 썬 유자를 둥글게 띄워요',price:6000,regular:6000,proof:'메뉴판과 실제 제공 사진',budget:0,unit:0,prep:0,quantity,benefit:'한 팀에 한 잔',street:'모퉁이길 1',walk:5,order:'22:30',end:'23:00',tickets:[]})
const act=(s,id,op,role,team,body={},t=T)=>run(s,{...body,id,op},role,team,t)
const open=(s,id)=>act(s,id,'open','shop','counter')
function ready(q=10){const s=begin();s.items[A]=base('달빛다실',q);s.items[B]=base('둘째 다실',q);return open(open(s,A),B)}
const pass=(s,id,team,people=1,t=T)=>act(s,id,'pass','guest',team,{people},t)
const cancel=(s,id,team)=>act(s,id,'cancel','guest',team)
const confirm=(s,id,code,t=T)=>act(s,id,'confirm','shop','counter',{code},t)
const mine=(s,team,id=A,t=T)=>view(s,'guest',team,t).history[id]
const snapshot=s=>JSON.parse(JSON.stringify(s))
function stats(s,id,n,label,t=T){assert.deepEqual(queueStats(s.items[id],t),{waiting:n,crowd:label});const item=view(s,'shop','counter',t).items[id];assert.deepEqual([item.waiting,item.crowd],[n,label])}
function noRoster(o){if(!o||typeof o!=='object')return;for(const [k,v] of Object.entries(o)){assert.ok(!['tickets','seats','code','team'].includes(k),k);noRoster(v)}}
assert.deepEqual([0,1,4,5,23].map(crowdLabel),['여유','보통','보통','혼잡','혼잡'])
let s=ready();stats(s,A,0,'여유');assert.equal(view(s,'guest','a',T).items[A].match,true)
s=pass(s,A,'a',6);stats(s,A,1,'보통');assert.match(mine(s,'a').code,/^[0-9]{4}$/);assert.deepEqual([mine(s,'a').number,mine(s,'a').ahead,mine(s,'a').people],[1,0,6]);assert.throws(()=>pass(s,A,'a'))
s=pass(s,B,'a',2);stats(s,B,1,'보통');assert.equal(mine(s,'a',B).number,1)
for(const tag of ['b','c','d'])s=pass(s,A,tag);stats(s,A,4,'보통');s=pass(s,A,'e');stats(s,A,5,'혼잡');assert.equal(mine(s,'e').ahead,4)
const sixth=pass(s,A,'f');stats(sixth,A,6,'혼잡');assert.equal(mine(sixth,'f').number,6)
assert.equal(view(s,'guest','a',T).items[A].ticket.code,mine(s,'a').code);assert.equal(view(s,'guest','outsider',T).items[A].ticket,undefined);assert.deepEqual(view(s,'guest','outsider',T).history,{});noRoster(view(s,'guest','outsider',T));assert.notEqual(mine(s,'a').code,mine(s,'b').code)
for(const role of ['shop','city','host','report'])noRoster(view(s,role,'counter',T));assert.throws(()=>act(s,A,'cancel','guest','outsider',{code:mine(s,'a').code,team:'a'}));assert.throws(()=>act(s,A,'cancel','shop','a'));assert.throws(()=>act(s,A,'confirm','guest','a',{code:mine(s,'a').code}));assert.throws(()=>act(s,A,'open','guest','a'))
const paused=act(s,A,'pause','shop','counter');stats(paused,A,5,'혼잡');assert.equal(view(paused,'guest','a',T).items[A],undefined);assert.equal(mine(paused,'a').ahead,0);assert.throws(()=>confirm(paused,A,mine(paused,'a').code));assert.throws(()=>pass(paused,A,'x'));const pc=cancel(paused,A,'a');assert.equal(mine(pc,'a').cancelled,T);assert.equal(mine(pc,'b').ahead,0);s=open(paused,A)
assert.throws(()=>pass(s,A,'late',1,'2026-12-18T22:28'));assert.throws(()=>confirm(s,A,mine(s,'a').code,'2026-12-18T22:31'));assert.throws(()=>confirm(s,A,'0000'))
const code=mine(s,'a').code;s=confirm(s,A,code);stats(s,A,4,'보통');assert.equal(mine(s,'b').ahead,0);assert.equal(mine(s,'a').done,T);assert.throws(()=>confirm(s,A,code));assert.throws(()=>cancel(s,A,'a'));assert.throws(()=>pass(s,A,'a'))
for(const tag of ['b','c','d','e']){const old=mine(s,tag);s=cancel(s,A,tag);assert.equal(mine(s,tag).number,old.number);assert.equal(mine(s,tag).done,null);assert.throws(()=>confirm(s,A,old.code));assert.throws(()=>cancel(s,A,tag));assert.throws(()=>pass(s,A,tag))}
stats(s,A,0,'여유');stats(s,B,1,'보통');const r=view(s,'report','host',T).items[A];assert.deepEqual([r.count,r.today,r.visitors],[1,1,6]);assert.equal(mine(pass(s,A,'f'),'f').number,6);assert.deepEqual(mine(snapshot(s),'e'),mine(s,'e'))
stats(s,B,0,'여유',N);assert.equal(mine(s,'a',B,N),undefined);const next=view(s,'report','host',N).items[A];assert.deepEqual([next.count,next.today,next.visitors],[1,0,6])
// 신규 초과 접수와 구판에서 이미 초과 발급한 표의 입장 차단을 모두 검증한다.
let shelf=ready(1);shelf=pass(shelf,A,'first',2);assert.throws(()=>pass(shelf,A,'second',3))
shelf.items[A].quantity=2;shelf=pass(shelf,A,'second',3);shelf.items[A].quantity=1
shelf=confirm(shelf,A,mine(shelf,'first').code);assert.equal(shelf.items[A].status,'paused');assert.throws(()=>open(shelf,A));assert.throws(()=>confirm(shelf,A,mine(shelf,'second').code));assert.equal(view(shelf,'city','host',T).items[A].visitors,2);stats(cancel(shelf,A,'second'),A,0,'여유')
let old=ready();const oldTicket=(team,day,code,extra={})=>({team,day,code,issued:day+'T21:40',people:1,...extra});old.items[A].seats=0;old.items[A].tickets=[oldTicket('previous',Y,'8001',{done:Y+'T21:41'}),oldTicket('stale',Y,'8002')];const daily=pass(old,A,'previous');assert.equal(mine(daily,'previous').number,1);assert.equal(mine(daily,'previous').ahead,0);assert.throws(()=>cancel(old,A,'stale'))
old.items[A].tickets.push(oldTicket('old1',D,'8003',{done:T}),oldTicket('old2',D,'8004',{cancelled:T}),oldTicket('old3',D,'8005'));const saved=JSON.stringify(old);stats(old,A,1,'보통');assert.equal(mine(old,'old3').number,3);assert.equal(mine(old,'old3').ahead,0);for(const role of ['shop','city','host','report','guest'])noRoster(view(old,role,'outsider',T));assert.equal(JSON.stringify(old),saved);assert.throws(()=>pass(old,A,'old1'));assert.throws(()=>pass(old,A,'old2'));old=pass(snapshot(old),A,'new');assert.equal(mine(old,'new').number,4);assert.equal(mine(old,'new').ahead,1);old=cancel(old,A,'old3');assert.equal(mine(snapshot(old),'new').ahead,0);assert.equal(mine(snapshot(old),'new').number,4);assert.equal(view(old,'city','staff',T).items[A].count,2)
console.log('queue-test: ok')
