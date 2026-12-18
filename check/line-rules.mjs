import {begin,run,crowdLabel,queueStats,subsidy} from '../src/flow.mjs';
import {events} from '../src/events.mjs';
import {suggestions,defaults,costOf,parseIdeas,promptFor} from '../src/ideas.mjs';
import {estimate} from '../src/cost.mjs';
import {id,at,next,sample,yes,first,who,ok,deny,act,see,opened,codes} from './line-data.mjs';
export function workflow(){
 let s=begin();const no=(r,op,d={},t=at)=>deny(()=>act(s,r,op,d,first,t));
 no('guest','send',sample);no('shop','send',{...sample,order:'17:50'});s=act(s,'shop','send',sample);
 no('shop','send',sample);no('shop','open');no('shop','approve',yes);ok(!see(s).items[id]);
 s=act(s,'city','return',{reason:'제공 방법을 보완해 주세요'});no('city','approve',yes);
 s=act(s,'shop','send',sample);s=act(s,'city','approve',yes);ok(!see(s).items[id]);s=act(s,'shop','open');
 s=act(s,'guest','pass',{people:2});const t=see(s).items[id].ticket;ok(t.code!=null);no('shop','confirm',{code:'invalid-test-value'});
 s=act(s,'shop','pause');ok(!see(s).items[id]&&see(s).history?.[id]?.number===t.number);no('shop','confirm',{code:t.code});
 s=act(s,'shop','open');for(const stamp of ['2026-12-18T22:26',next,'2027-02-01T21:40'])ok(!see(s,'guest',who(),stamp).items[id]);
 no('shop','confirm',{code:t.code},'2026-12-18T22:40');s=act(s,'shop','confirm',{code:t.code});no('shop','confirm',{code:t.code});no('guest','pass',{people:1});
 const v=see(s,'city').items[id];ok(v.count===1&&v.today===1&&v.visitors===2&&v.waiting===0);ok(!see(s,'guest',who()).items[id]?.ticket);
}
export function quality(){
 for(const bad of [{proof:''},{price:6800},{menu:sample.base},{change:'그대로'},{change:'이름만 살짝 바꿔도 되는가'},{prep:30001},{unit:-1},{quantity:0},{proof:'사진'}])deny(()=>act(begin(),'shop','send',{...sample,...bad}));
 let s=act(begin(),'shop','send',sample);deny(()=>act(s,'city','approve'));deny(()=>act(s,'city','approve',{checks:['match','match','match']}));
 s=act(s,'city','approve',yes);deny(()=>act(s,'shop','inspect'));s=act(s,'shop','open',{},first,next);s=act(s,'shop','open');
 ok(see(s,'city').items[id].cost===20000);s=act(s,'city','suspend',{reason:'운영 사실 확인 필요'});ok(!see(s).items[id]);deny(()=>act(s,'shop','open'));deny(()=>act(s,'city','approve',yes));
}
export function queue(){
 for(const [n,c] of [[0,'여유'],[1,'보통'],[4,'보통'],[5,'혼잡'],[6,'혼잡']])ok(crowdLabel(n)===c);
 let s=opened();const teams=Array.from({length:8},who);const own=(i)=>see(s,'guest',teams[i]);const ticket=i=>own(i).items[id]?.ticket;
 const state=(n,c)=>{const q=queueStats(s.items[id],at);ok(q.waiting===n&&q.crowd===c);for(const role of ['guest','shop','city']){const v=see(s,role,teams[7]).items[id];ok(v&&v.waiting===n&&v.crowd===c&&!Object.hasOwn(v,'seats'))}};
 state(0,'여유');deny(()=>act(s,'guest','pass',{people:0},teams[0]));
 for(let i=0;i<6;i++){s=act(s,'guest','pass',{people:i===0?6:1},teams[i]);const t=ticket(i);ok(t&&t.number===i+1&&t.ahead===i&&t.people===(i===0?6:1));state(i+1,i<4?'보통':'혼잡')}
 const issued=teams.slice(0,6).map((_,i)=>ticket(i).code);ok(issued.every(k=>k!=null)&&new Set(issued).size===6);
 for(let i=0;i<6;i++){const v=own(i);ok(!codes(v).some(c=>issued.includes(c)&&c!==issued[i]));ok(!teams.some((k,j)=>j!==i&&JSON.stringify(v).includes(k)))}
 const stranger=own(7);ok(!stranger.items[id].ticket&&!stranger.history?.[id]&&!codes(stranger).some(c=>issued.includes(c)));
 deny(()=>act(s,'guest','pass',{people:1},teams[0]));deny(()=>act(s,'guest','cancel',{},teams[7]));deny(()=>act(s,'shop','cancel',{},teams[0]));
 s=act(s,'guest','cancel',{},teams[5]);state(5,'혼잡');ok(Boolean(own(5).history?.[id]?.cancelled));deny(()=>act(s,'guest','pass',{people:1},teams[5]));deny(()=>act(s,'shop','confirm',{code:issued[5]}));
 s=act(s,'shop','confirm',{code:issued[0]});state(4,'보통');ok(ticket(4).ahead===3&&Boolean(own(0).history?.[id]?.done));
 s=act(s,'guest','cancel',{},teams[1]);state(3,'보통');ok(ticket(4).number===5&&ticket(4).ahead===2);
 s=act(s,'guest','pass',{people:1},teams[6]);ok(ticket(6).number===7&&ticket(6).ahead===3);
 for(const i of [2,3,4,6])s=act(s,'guest','cancel',{},teams[i]);state(0,'여유');
 const today=see(s,'city').items[id];ok(today.count===1&&today.today===1&&today.visitors===6);
 s=act(s,'guest','pass',{people:1},teams[7]);ok(ticket(7).number===8&&ticket(7).ahead===0);ok(queueStats(s.items[id],next).waiting===0&&!see(s,'guest',teams[7],next).history?.[id]);
 s=act(s,'shop','open',{},first,next);const nv=see(s,'city',first,next).items[id];ok(nv.waiting===0&&nv.today===0&&nv.count===1);s=act(s,'guest','pass',{people:1},teams[0],next);const nt=see(s,'guest',teams[0],next).items[id].ticket;ok(nt.number===1&&nt.ahead===0);
}
export function plans(){
 for(const e of Object.values(events)){const d=defaults(e.id),ps=suggestions(d,e);ok(ps.length===3&&ps.every(p=>costOf(p)<=d.budget&&p.price===d.regular));ok(costOf(suggestions({...d,budget:0},e)[0])===0);
 const prompt=promptFor(d,e);ok(prompt.includes(e.title)&&!prompt.includes(d.name)&&!prompt.includes(d.street));
 const ideas=parseIdeas('요청한 결과\n'+JSON.stringify([{...ps[0],price:20000,name:'변조',status:'approved',id:'111111'}])+'\n입니다.',d);ok(ideas[0].price===d.regular&&ideas[0].name===d.name);
 for(const bad of [{menu:'<abc>'},{prep:-1}])deny(()=>parseIdeas(JSON.stringify([{...ps[0],...bad}]),d));
 for(const p of [...ps,...ideas]){const s=run(begin(),{...p,id:e.id,op:'send'},'shop',first,at),v=see(s,'city').items[e.id];ok(v.status==='pending'&&v.limit===Math.min(15000,Math.floor(costOf(p)*0.5)))} }
 ok(subsidy(19000)===9500&&subsidy(60000)===15000);const d={...defaults(id),quantity:1};let s=opened({...suggestions(d,events[id])[0],quantity:1});s=act(s,'guest','pass',{people:2});s=act(s,'shop','confirm',{code:see(s).items[id].ticket.code});ok(!see(s,'guest',who()).items[id]);deny(()=>act(s,'shop','open'));
}
export function aftershow(){
 for(const [days,support,cap,share,max] of [[1,380000,600000,'0.019%','0.029%'],[10,2360000,6000000,'0.115%','0.293%']]){const v=estimate(40,days,20);ok(v.support===support&&v.cap===cap&&v.share===share&&v.max===max)}
 for(const args of [[40,0,20],[-2,10,20]]){let blocked=false;try{const v=estimate(...args);blocked=v==null||!Number.isFinite(v.support)}catch{blocked=true}ok(blocked)}
 for(const e of Object.values(events))for(const budget of [0,30000]){const d={...defaults(e.id),base:'잔치국수',quantity:100,budget},ps=suggestions(d,e);ok(ps.length===3&&ps.every((p,i)=>costOf(p)===(budget?i*15000:0)));for(const p of ps)run(begin(),{...p,id:e.id,op:'send'},'shop',first,at)}
 deny(()=>act(begin(),'host','neighbor'));let s=opened(suggestions(defaults(id),events[id])[0]);deny(()=>act(s,'shop','neighbor'));s=act(s,'host','neighbor');const n=id+'-9';ok(see(s).items[n].waiting===0);deny(()=>act(s,'host','neighbor'));s=act(s,'shop','pause');ok(Object.keys(see(s).items).length===1&&see(s).items[n]);s=act(s,'host','clock',{mode:'live'});ok(!see(s,'city').items[n]);deny(()=>act(s,'shop','open',{id:n}));
}
