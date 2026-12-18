import {randomBytes} from 'node:crypto';
import {begin,run,view,requirements} from '../src/flow.mjs';
export const id='159958', at='2026-12-18T21:40', next='2026-12-19T20:40';
export const sample={name:'달빛다실',menu:'유자 보름달',benefit:'한 팀에 유자차 한 잔',street:'모퉁이길 1',walk:5,order:'22:30',end:'23:00',base:'일반 유자차',change:'얇게 썬 유자 한 장을 달처럼 띄운다',price:6000,regular:6000,proof:'메뉴판과 제공 사진을 영업 후 제출합니다.',cost:20000,budget:30000,quantity:20,prep:10000,unit:500,concept:'원목 탁자의 찻집'};
export const yes={checks:Object.keys(requirements.approve)}, who=()=>randomBytes(16).toString('hex'), first=who();
export function ok(b){if(!b)throw new Error('검사 불일치')}
export function deny(f){let rejected=false;try{f()}catch{rejected=true}ok(rejected)}
export const act=(s,role,op,data={},team=first,t=at)=>run(s,{id,op,...data},role,team,t);
export const see=(s,role='guest',team=first,t=at)=>view(s,role,team,t);
export const opened=(form=sample)=>act(act(act(begin(),'shop','send',form),'city','approve',yes),'shop','open');
export const decoded=async r=>({status:r.status,body:r.status===200?await r.json():null});
export function codes(x,d=[]){if(x&&typeof x==='object')for(const [k,v] of Object.entries(x)){if(k==='code'&&v!=null)d.push(v);else codes(v,d)}return d}
export async function transport(post,{restart=async()=>{},expire}={}){
 const expect=async(p,n)=>{const r=await p;ok(r.status===n);return r.body};
 const create=()=>expect(post({create:true}),200);const a=await create(),b=await create();
 ok(a.id!==b.id&&['id','owner','city','shop','guest'].every(k=>Object.hasOwn(a,k)));
 const A=who(),B=who(),C=who();let rev=0;
 const x=(role,op,data={},team=A,override={})=>post({id:a.id,role,"token": a[role === 'host' ? 'owner' : role],team,rev,...(op?{action:{id,op,...data}}:{}),...override});
 const read=(r,k)=>expect(x(r,null,{},k),200);
 const change=async(r,op,d={},k=A)=>{const v=await expect(x(r,op,d,k),200);rev++;ok(v.rev===rev);return v};
 await change('shop','send',sample);await restart();
 const pending=await read('city');ok(pending.rev===rev&&pending.items[id].status==='pending');ok(!Object.keys((await read('guest')).items).length);
 await expect(x('city','approve',yes,A,{token:a.shop}),403);await expect(x('shop',null,{},A,{token:b.shop}),403);
 await expect(x('shop','open'),422);await change('city','approve',yes);await change('host','clock',{mode:'demo'});await change('shop','open');
 const item=(v)=>v.items[id],ticket=(v)=>item(v).ticket;
 const initial=item(await read('guest'));ok(initial.waiting===0&&initial.crowd==='여유'&&!Object.hasOwn(initial,'seats'));
 await change('guest','pass',{people:6});await expect(x('guest','pass',{people:1}),422);
 const t=ticket(await read('guest'));ok(t&&t.code!=null&&t.number===1&&t.ahead===0&&t.people===6);
 await change('guest','pass',{people:1},B);const bt=ticket(await read('guest',B));ok(bt.number===2&&bt.ahead===1&&bt.code!==t.code);
 const anon=await read('guest',C);ok(!anon.items[id].ticket&&!anon.history?.[id]&&!codes(anon).includes(t.code)&&!codes(anon).includes(bt.code));
 await change('guest','cancel',{},B);await restart();const av=await read('guest'),bv=await read('guest',B);
 ok(ticket(av).code===t.code&&av.items[id].waiting===1&&Boolean(bv.history?.[id]?.cancelled));
 const pair=await Promise.all([x('shop','confirm',{code:t.code}),x('shop','confirm',{code:t.code})]);
 ok(pair.filter(p=>p.status===200).length===1&&pair.filter(p=>p.status===409).length===1);rev++;ok(pair.find(p=>p.status===200).body.rev===rev);
 await restart();const cv=await read('city'),v=item(cv);ok(cv.rev===rev&&v.count===1&&v.today===1&&v.visitors===6&&v.waiting===0&&v.crowd==='여유');
 ok(Boolean((await read('guest')).history?.[id]?.done));await change('city','suspend',{reason:'현장 운영 중단 확인'});ok(!Object.keys((await read('guest')).items).length);
 if(expire){await expire(a.id,rev);await expect(x('city',null),403);await expect(post({id:b.id,role:'city',token:b.city,team:C,rev:0}),200)}
}
