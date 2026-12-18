import {strict as a} from 'node:assert'
import {begin,run,view,requirements} from '../src/flow.mjs'
export const sample={name:'달빛다실',menu:'유자 보름달',benefit:'한 팀에 유자차 한 잔',street:'모퉁이길 1',walk:5,order:'22:30',end:'23:00',base:'일반 유자차',change:'얇게 썬 유자 한 장을 달처럼 띄운다',price:6000,regular:6000,proof:'메뉴판과 제공 사진을 영업 후 제출합니다.',cost:20000,budget:30000,quantity:20,prep:10000,unit:500,concept:'원목 탁자의 찻집'}
const id='159958', team='a'.repeat(32),t='2026-12-18T21:40'
let s=begin()
function step(op,role,body={},time=t){s=run(s,{id,op,...body},role,team,time)}
for(const x of [{proof:''},{price:6800},{menu:sample.base},{change:'그대로'},{change:'이름만 살짝 바꿔도 되는가'},{prep:30001},{unit:-1},{quantity:0},{proof:'사진'}])a.throws(()=>step('send','shop',{...sample,...x}))
step('send','shop',sample)
a.throws(()=>step('approve','city'))
a.throws(()=>step('approve','city',{checks:['match','match','match']}))
step('approve','city',{checks:Object.keys(requirements.approve)})
a.throws(()=>step('inspect','city',{checks:[]}))
step('open','shop',{seats:4},'2026-12-19T20:40')
step('open','shop',{seats:4})
a.equal(view(s,'city',team,t).items[id].cost,20000)
step('suspend','city',{reason:'실제 제공 메뉴가 사진과 다릅니다.'})
a.equal(view(s,'guest',team,t).items[id],undefined)
a.throws(()=>step('open','shop',{seats:4}))
a.throws(()=>step('approve','city',{checks:Object.keys(requirements.approve)}))
console.log('PASS qualification')