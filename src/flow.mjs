import {artMenu} from './dish.mjs'
import {events} from './events.mjs'
export const requirements={
 approve:{match:'재료나 상차림의 변화가 축제 주제와 어울립니다.',sample:'준비비와 수량, 제공 방법이 구체적입니다.',terms:'평소 가격을 유지하고 혜택과 증빙을 약속했습니다.'}
}
export const dayLimit=15000
export const subsidy=cost=>Math.min(dayLimit,Math.floor(cost/2))
export const money=n=>Number(n).toLocaleString('ko-KR')+'원'
function audit(op,b,t){
 const required=Object.keys(requirements[op])
 guard(Array.isArray(b.checks)&&b.checks.length===required.length&&required.every(k=>b.checks.includes(k)),'항목을 모두 대조한 뒤 확인해 주세요.')
 return {at:t,checks:required}
}
function plan(b) {
 const base=word(b.base,36),change=word(b.change,100),price=num(b.price,1000000),regular=num(b.regular,1000000)
 const norm=v=>v.normalize('NFKC').replace(/[^가-힣a-z0-9]/gi,'').toLowerCase()
 guard(norm(base)&&norm(b.menu)&&norm(base)!==norm(b.menu)&&norm(change).length>=10&&!/(이름만|명칭만|변경없|그대로)/.test(norm(change)),'평소 메뉴와 다른 재료나 조리, 상차림을 구체적으로 적어 주세요.')
 guard(price<=regular,'이 시범 사업은 평소 메뉴보다 가격을 올릴 수 없습니다.')
 const value=n=>{guard(Number.isInteger(n)&&n>=0&&n<=1000000,'예산은 0원부터 100만 원까지 적어 주세요.');return n}
 const budget=value(b.budget),unit=value(b.unit),prep=value(b.prep),quantity=num(b.quantity,200),cost=prep+unit*quantity
 guard(cost<=budget,'예산을 초과했습니다. 준비비나 수량을 조정해 주세요.')
 const proof=word(b.proof,78),concept=word(b.concept,100)
 guard(proof.length>=8,'가격과 실제 제공 내역을 어떻게 남길지 적어 주세요.')
 return {base,change,price,regular,proof,budget,concept,unit,prep,quantity,cost,limit:subsidy(cost)}
}
export const fixed='2026-12-18T21:40'
export const begin=()=>({items:{},mode:'demo'})
export const kst=()=>new Date(Date.now()+32400000).toISOString().slice(0,16)
export const asOf=s=>s.mode==='live'?kst():s.mode==='late'?'2026-12-18T22:40':fixed
const minutes=t=>Number(t.slice(0,2))*60+Number(t.slice(-2))
const hm=n=>String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')
export function guard(b,why='이 단계에서는 처리할 수 없습니다.'){if(!b)throw Error(why)}
function word(v,n){
 guard(typeof v==='string'&&v.trim().length>0&&v.trim().length<=n&&!/[<>\x00-\x1f]/.test(v),'입력 내용과 길이를 확인해 주세요.')
 return v.trim()
}
const time=v=>{guard(typeof v==='string'&&/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(v),'시각을 확인해 주세요.');return v}
const num=(n,limit)=>{guard(Number.isInteger(n)&&n>=1&&n<=limit,'인원과 도보 시간을 확인해 주세요.');return n}
const activeTicket=x=>!x.done&&!x.cancelled
const admittedTicket=x=>Boolean(x.done&&!x.cancelled)
const validTeam=key=>typeof key==='string'&&key.trim().length>0
const dayAdmissions=(a,day)=>(a.tickets||[]).filter(x=>x.day===day&&admittedTicket(x)).length
export function crowdLabel(n){
 guard(Number.isSafeInteger(n)&&n>=0,'대기 팀 수를 확인해 주세요.')
 return n===0?'여유':n<=4?'보통':'혼잡'
}
export function queueStats(a,t){
 const day=t.slice(0,10),waiting=(a?.tickets||[]).filter(x=>x.day===day&&activeTicket(x)).length
 return {waiting,crowd:crowdLabel(waiting)}
}
function dayRows(tickets,day){
 let last=0
 return tickets.filter(x=>x.day===day).map(ticket=>{
  const n=ticket.number
  last=Number.isSafeInteger(n)&&n>last?n:last+1
  return {ticket,number:last}
 })
}
function withinService(a,e,t){
 const day=t.slice(0,10),now=t.slice(11)
 if(!a||a.status!=='open'||a.day!==day||day<e.start||day>e.end||now<e.open||dayAdmissions(a,day)>=a.quantity)return false
 return minutes(now)+a.walk<=minutes(a.order)&&minutes(now)+a.walk<minutes(a.end)
}
export function availability(a,e,t){
 if(!withinService(a,e,t))return false
 const day=t.slice(0,10)
 return dayAdmissions(a,day)+queueStats(a,t).waiting<a.quantity
}
function info(a,e,t){
 return {arrive:hm(minutes(t.slice(11))+a.walk),until:hm(minutes(a.order)-a.walk),match:availability(a,e,t)}
}
function slot(s,id){
 guard(typeof id==='string'&&/^[0-9]{6}(?:-[1-9])?$/.test(id)&&Object.hasOwn(events,id.slice(0,6)),'야간 행사를 다시 골라 주세요.')
 return [events[id.slice(0,6)],s.items[id]]
}

const NEIGHBOR = '159958-9';
const FIXTURE = 'demo-neighbor-v1';

const hiddenNeighbor = (s, id) =>
  s.mode!=='demo' && s.items[id]?.demoFixture==='nearby-v2' || s.mode !== 'demo' && id === NEIGHBOR &&
  s.items[id]?.demoFixture === FIXTURE;

export function seedNeighbor(s) {
  if (s.mode !== 'demo') return s;
  const t = asOf(s);
  const main = s.items['159958'];

  if (t !== '2026-12-18T21:40' ||
      main?.status !== 'open' || main.day !== t.slice(0, 10) ||
      Object.hasOwn(s.items, NEIGHBOR)) return s;

  const step = (prev, op, role, fields) =>
    run(prev, { op, id: NEIGHBOR, ...fields }, role, 'demo-neighbor', t);

  let next = step(s, 'send', 'shop', {
    name: '이웃부엌 시연점', street: '삼일교 북쪽 골목 2층',
    base: '기본 보리밥', menu: '달무리 보리전',
    change: '버섯을 볶아 보리 반죽에 섞고 둥근 달처럼 굽는다',
    concept: '야간 한입 메뉴', benefit: '주문한 팀에 미니 전 한 장',
    price: 7000, regular: 7000, proof: '가상 원가 비교표이며 실제 증빙이 아님',
    budget: 12000, unit: 1000, prep: 3000, quantity: 6,
    walk: 7, order: '22:10', end: '22:30',
  });
  next = step(next, 'approve', 'city', {
    checks: Object.keys(requirements.approve),
  });
  next = step(next, 'open', 'shop', {});
  next.items[NEIGHBOR].demoFixture = FIXTURE;
  return next;
}

export function run(prev,b,role,team,t=asOf(prev)){
 const s=structuredClone(prev),{op,id}=b
 if(op==='neighbor'){
  guard(role==='host');const next=seedNeighbor(s);guard(next!==s,'먼저 주 가게의 접수를 열어 주세요.');return next
 }
 guard(!hiddenNeighbor(s,id))
 if(op==='clock'){
  guard(role==='host'&&['demo','late','live'].includes(b.mode));s.mode=b.mode;return s
 }
 const [e,a]=slot(s,id),day=t.slice(0,10),now=t.slice(11)
 guard(day<=e.end,'이미 끝난 행사입니다.')
 if(op==='send'){
  guard(role==='shop'&&(!a||a.status==='returned'))
  const order=time(b.order),end=time(b.end),walk=num(b.walk,30)
  guard(order>=e.open&&minutes(order)>=minutes(e.open)+walk&&order<=end&&end>e.open,'행사 시작 후 걸어서 갈 수 있도록 주문과 영업 마감을 확인하세요.')
  const name=word(b.name,24)
  guard(!Object.entries(s.items).some(([k,v])=>k!==id&&v.event===e.id&&v.name===name),'이 행사는 같은 가게 이름으로 이미 신청했습니다.')
  const menu=word(b.menu,36);s.items[id]={...plan(b),event:e.id,name,menu,dish:artMenu(b),street:word(b.street,48),benefit:word(b.benefit,52),walk,order,end,status:'pending',sent:t,tickets:[]}
 }else if(op==='approve'||op==='return'){
  guard(role==='city'&&a?.status==='pending')
  a.status=op==='approve'?'approved':'returned'
  if(op==='return')a.reason=word(b.reason,90)
  a.reviewed=t
  if(op==='approve')a.approval=audit(op,b,t)
 }else if(op==='suspend'){
  guard(role==='city'&&['approved','paused','open'].includes(a?.status))
  a.reason=word(b.reason,90);a.stopped=t;a.status='suspended';delete a.seats
 }else if(op==='open'||op==='pause'){
  guard(role==='shop'&&['approved','open','paused'].includes(a?.status))
  a.status=op==='open'?'open':'paused';a.day=day
  delete a.seats
  guard(op!=='open'||dayAdmissions(a,day)<a.quantity,'오늘 준비한 수량을 모두 제공했습니다.')
  if(op==='open')guard(withinService(a,e,t),'지금은 행사 시간 밖이거나 주문 마감까지 걸어갈 시간이 부족합니다.')
 }else if(op==='pass'){
  guard(role==='guest'&&withinService(a,e,t),'지금은 입장 안내가 끝났습니다.')
  guard(availability(a,e,t),'준비한 수량만큼 접수했습니다. 취소가 생기면 다시 안내합니다.')
  const people=num(b.people,30)
  guard(validTeam(team),'본인 일행을 확인할 수 없습니다.')
  guard(!a.tickets.some(x=>x.day===day&&x.team===team),'오늘 이 가게에서 이미 번호를 받았습니다.')
  guard(a.tickets.length<150,'시연 접수 한도에 도달했습니다.')
  let code
  do{code=String(1000+crypto.getRandomValues(new Uint32Array(1))[0]%9000)}while(a.tickets.some(x=>x.code===code))
  const rows=dayRows(a.tickets,day),number=(rows.length?rows[rows.length-1].number:0)+1
  guard(Number.isSafeInteger(number),'오늘 대기 순번을 발급할 수 없습니다.')
  a.tickets.push({team,day,code,people,issued:t,number})
 }else if(op==='present'){
  guard(role==='guest'&&validTeam(team)&&a?.status==='open'&&a.day===day&&b.stamp===day&&day>=e.start&&now>=e.open&&now<=a.order&&now<a.end,'현재 입장권을 제시할 수 없습니다.')
  const row=dayRows(a.tickets,day).find(x=>x.number===b.ticket)
  guard(row&&row.ticket.team===team&&activeTicket(row.ticket),'현재 일행의 대기표를 다시 열어 주세요.')
  row.ticket.presented=t
 }else if(op==='cancel'){
  guard(role==='guest'&&validTeam(team)&&a,'본인 일행의 번호만 취소할 수 있습니다.')
  const z=a.tickets.find(x=>x.day===day&&x.team===team&&activeTicket(x))
  guard(z,'취소할 대기 번호가 없습니다.');z.cancelled=t
 }else if(op==='confirm'){
  guard(role==='shop'&&a?.status==='open'&&day===a.day&&day>=e.start&&now>=e.open&&now<=a.order&&now<a.end,'가게가 마감했거나 안내를 쉬고 있습니다.')
  let z
  if(b.ticket!==undefined){
   guard(b.stamp===day&&Number.isSafeInteger(b.ticket),'오늘 발급한 입장권을 확인하세요.')
   z=dayRows(a.tickets,day).find(row=>row.number===b.ticket)?.ticket
   guard(z?.presented&&z.presented.slice(0,10)===day,'손님이 입장권을 먼저 보여 주세요.')
  }else z=a.tickets.find(x=>x.code===b.code&&x.day===day)
  guard(z&&activeTicket(z),'번호가 다르거나 취소 또는 입장 처리된 일행입니다.')
  guard(dayAdmissions(a,day)<a.quantity,'오늘 준비한 수량을 모두 제공했습니다.')
  z.done=t
  if(dayAdmissions(a,day)>=a.quantity)a.status='paused'
 }else throw Error('알 수 없는 요청입니다.')
 if(op==='open'&&b.festivalDemo===true)return populateNearby(s,id,t)
 return s
}
export function view(s,role,team,t=asOf(s)){
 const items={},history={}
 for(const [id,a] of Object.entries(s.items)){
  if(hiddenNeighbor(s,id))continue
  const z={...info(a,events[a.event],t),...queueStats(a,t)},{tickets,seats:legacySeats,...data}=a
  if(role==='guest'){
   const line=dayRows(tickets,t.slice(0,10)),own=validTeam(team)?line.filter(r=>r.ticket.team===team):[]
   const row=own.find(r=>activeTicket(r.ticket))||own[own.length-1],ticket=row?.ticket
   if(ticket)history[id]={name:a.name,menu:a.menu,dish:artMenu(a),number:row.number,ahead:activeTicket(ticket)?line.filter(r=>r.number<row.number&&activeTicket(r.ticket)).length:0,code:ticket.code,done:ticket.done||null,cancelled:ticket.cancelled||null,people:ticket.people,event:a.event}
   // 마지막 표를 받은 일행은 자기 메뉴와 대기표를 계속 볼 수 있다.
   if(!z.match&&!(ticket&&activeTicket(ticket)&&withinService(a,events[a.event],t)))continue
   const {name,menu,street,walk,order,end,event,benefit,price,change}=data
   items[id]={name,menu,...(a.demoFixture==='nearby-v2'?{nearby:true}:{}),dish:artMenu(data),street,walk,order,end,event,benefit,price,change,...z,ticket:history[id]}
  }else{
   const used=tickets.filter(admittedTicket)
   if(role==='city'||role==='report'){
    data.issuedTeams=tickets.length
    data.cancelledTeams=tickets.filter(x=>x.cancelled).length
   }
   if(role==='shop')data.arrivals=dayRows(tickets,t.slice(0,10)).filter(r=>activeTicket(r.ticket)&&r.ticket.presented).map(r=>({number:r.number,people:r.ticket.people}))
   items[id]={...data,...z,count:used.length,today:used.filter(x=>x.day===t.slice(0,10)).length,visitors:used.reduce((n,x)=>n+x.people,0)}
  }
 }
 return {items,history,t,mode:s.mode}
}
// Only the fixed demo can create sample neighbors. No visits are generated.
const nearbyMenus=[
 ['다온국수','맑은 잔치국수','등불 둥지국수','nest',8500,'가느다란 국수를 둥지처럼 말고 오색 채소를 등불처럼 얹어요.'],
 ['노을제과','버터 소금빵','보름달 소금빵','bun',4500,'소금빵을 둥글게 빚어 유자 크림으로 보름달을 그려요.'],
 ['여울커피','아이스 커피','노을빛 오렌지 커피','coffee',5800,'오렌지 과육과 커피를 두 층으로 쌓아 저녁 하늘을 담아요.'],
 ['청계면옥','들기름국수','반달 비빔국수','half',9000,'국수를 반달 모양으로 담고 노란 달걀 지단을 올려요.'],
 ['해담상회','팥 양갱','두 빛깔 양갱','sweet',5200,'흑임자와 유자 양갱을 두 빛깔로 나란히 담아 물에 비친 등불을 표현해요.']
]
function populateNearby(s,origin,t){
 const event=origin.slice(0,6)
 if(s.mode!=='demo'||t!==fixed||s.items[origin]?.demoFixture||Object.values(s.items).some(x=>x.event===event&&x.demoFixture))return s
 const occupied=new Set(Object.values(s.items).map(x=>x.name))
 const pool=nearbyMenus.filter(([name,,,dish])=>!occupied.has(name)&&s.items[origin].dish!==dish)
 let result=s
 for(let i=0;i<2&&pool.length;i++){
  const id=event+'-'+(9-i)
  if(result.items[id])continue
  const [name,base,menu,dish,price,change]=pool.splice(crypto.getRandomValues(new Uint32Array(1))[0]%pool.length,1)[0]
  const shop={op:'send',id,name,base,menu,dish,change,concept:'야간 축제 시연 매장',street:events[event].spot+' 옆 골목 '+(i+1)+'층',
   benefit:'주문한 팀에 따뜻한 차 한 잔',price,regular:price,proof:'축제 한정 메뉴의 재료 영수증과 사진을 대조합니다.',
   budget:30000,prep:7000,unit:500,quantity:40,walk:7+i,order:'22:20',end:'22:55'}
  result=run(result,shop,'shop','auto-sample',t)
  result=run(result,{op:'approve',id,checks:Object.keys(requirements.approve)},'city','auto-sample',t)
  result=run(result,{op:'open',id},'shop','auto-sample',t)
  result.items[id].demoFixture='nearby-v2'
 }
 return result
}