import {estimate} from './cost.mjs'
let reading=false,deferred=''
const uxRoleNames={shop:'사장님',city:'시 담당자',guest:'관람객',report:'운영 기록'};
const uxEl=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e};
function uxMenu(open,focus=false){const b=document.getElementById('role-switch');if(!b)return;open=!!open&&matchMedia('(max-width:760px)').matches&&!b.hidden;document.body.classList.toggle('role-menu-open',open);b.setAttribute('aria-expanded',String(open));if(focus)b.focus({preventScroll:true})}
document.addEventListener('click',e=>{const t=e.target.closest?.('button,a');if(t?.id==='role-switch'){uxMenu(!document.body.classList.contains('role-menu-open'));return}if(document.body.classList.contains('role-menu-open')&&(t?.closest('#roles')||!e.target.closest?.('#app-rail')))uxMenu(false,!!t?.closest('#roles'))},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('role-menu-open')){e.preventDefault();e.stopImmediatePropagation();uxMenu(false,true)}},true);
document.addEventListener('focusin',e=>{if(document.body.classList.contains('role-menu-open')&&!e.target.closest?.('#app-rail'))uxMenu(false)});const uxMQ=matchMedia('(max-width:760px)');if(uxMQ.addEventListener)uxMQ.addEventListener('change',()=>uxMenu(false));else uxMQ.addListener(()=>uxMenu(false));
function uxKey(e){return JSON.stringify([e.tagName,e.id,e.getAttribute('name'),e.getAttribute('data-do'),e.type||''])}
function uxRemember(main,stamp){if(main.dataset.uxStamp!==stamp)return null;const ds=[...main.querySelectorAll('details')].map(e=>[e.querySelector('summary')?.textContent,e.open]),e=document.activeElement,mark={ds};if(!main.contains(e)||!e.matches('input,textarea,select,button,summary'))return mark;const key=uxKey(e),list=[...main.querySelectorAll('input,textarea,select,button,summary')].filter(x=>uxKey(x)===key);Object.assign(mark,{key,index:list.indexOf(e),value:e.value});if(typeof e.selectionStart==='number')Object.assign(mark,{a:e.selectionStart,b:e.selectionEnd});return mark}
function uxRestore(main,mark){if(!mark)return;const ds=[...main.querySelectorAll('details')];mark.ds.forEach(([label,open],i)=>{if(ds[i]?.querySelector('summary')?.textContent===label)ds[i].open=open});if(!mark.key)return;const target=[...main.querySelectorAll('input,textarea,select,button,summary')].filter(e=>uxKey(e)===mark.key)[mark.index];if(!target||target.disabled||!target.getClientRects().length)return;target.focus({preventScroll:true});if(typeof mark.a==='number'&&target.value===mark.value&&typeof target.setSelectionRange==='function')try{target.setSelectionRange(mark.a,mark.b)}catch{}}
function uxDress(main,r,pg,snap,stamp,mark){main.dataset.uxStamp=stamp;const sw=document.getElementById('role-switch');sw.hidden=document.querySelectorAll('#roles button').length<2;sw.textContent=uxRoleNames[r]||'역할 선택';sw.setAttribute('aria-label',(uxRoleNames[r]||'현재 역할')+', 역할 바꾸기');for(const b of document.querySelectorAll('#tabs button')){if(b.classList.contains('on'))b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')}



 for(const el of main.querySelectorAll('.bar')){if(!el.hasAttribute('role'))el.setAttribute('role','group');el.setAttribute('aria-label','시간별 지역 추정 인구. 막대의 바닥은 0명입니다.')}
 uxRestore(main,mark)}
function amounts(n=40,d=1,t=40){
 const a=estimate(n,d,t)
 return `<div class="pair"><div class="card"><small>예상 지원액</small><div class="big">${money(a.support)}</div><b>사업예산의 ${a.share}</b></div><div class="card"><small>최대 지원액</small><div class="big">${money(a.cap)}</div><b>사업예산의 ${a.max}</b></div></div>`
}
function forecast(){
 return screen('서울빛초롱축제　 /　 정책 제안','축제 예산으로 몇 곳을 도울 수 있을까요?',`<div class="stack">
 <div class="card"><div class="row"><h2>축제 사업예산 20억 5천만 원</h2><a href="https://ms.smc.seoul.kr/attach/record/SEOUL/appendix/a11/A0070899.pdf?time=20260413174900#page=19" target="_blank" rel="noopener">서울관광재단 업무보고</a></div><p>2026년 2월 보고액입니다. 실제 점포 지원 항목은 시와 재단의 검토가 필요합니다.</p>
 <hr><div class="trio">${line('stores','가게 수',40,200,1)}${line('days','운영일 수',1,52,1)}${line('teams','하루 팀 수',40,200,1)}</div>
 ${controls(btn('period:1','첫날'),alt('period:3','3일'),alt('period:10','10일 누적'))}</div>
 <div id="amounts">${amounts()}</div><div class="card"><h3>처음 한 번만 준비비를 계산합니다.</h3><p>점포당 준비비 8,000원과 한 팀당 추가비 550원을 가정합니다. 증빙을 확인한 비용의 절반을 가게당 하루 최대 15,000원까지 지원하는 제안입니다.</p><small>같은 영수증 항목을 중복 인정하지 않습니다. 인건비와 시스템 운영비는 이 계산에서 제외했습니다. 실제 지급은 없습니다.</small></div></div>`)
}
function adjust(){
 const get=k=>$('[name='+k+']').valueAsNumber
 try{$('#amounts').innerHTML=amounts(get('stores'),get('days'),get('teams'))}catch(e){$('#amounts').textContent=e.message}
}
function guestVenue(e,a){return !!a&&a.event===e.id&&a.match!==false&&(a.status==null||a.status==='open')}
function ticketTitle(z){return z?.cancelled?'대기 취소':z?.done?'방문 확인 완료':'내 대기표'}
function audience(e){
 const matches=Object.entries(snapshot.items||{}).filter(([,a])=>guestVenue(e,a)).sort(([ak,a],[bk,b])=>Number(!!a.nearby)-Number(!!b.nearby)||Number(bk===id)-Number(ak===id)||a.walk-b.walk)
 const history=Object.entries(snapshot.history||{}).filter(([,z])=>z.event===e.id)
 const neighbor=false
 const opener=(key,label)=>`<button type="button" class="gd-link" popovertarget="gd-${key}">${label}</button>`
 const sheet=(key,label,content)=>`<div class="gd-sheet" id="gd-${key}" popover aria-label="${label}">
  <header><h2>${label}</h2><button type="button" popovertarget="gd-${key}" popovertargetaction="hide">닫기</button></header>
  ${content}</div>`
 const past=history.map(([k,z])=>btn('ticket:'+h(k),`<span>${h(z.name)}</span> <b>${ticketTitle(z)}</b>`,'gd-record')).join('')
 const venue=([k,r])=>`<article class="gd-venue">
  <figure class="gd-photo artFrame">${artFor(r)}</figure>
  <div class="gd-shop"><strong>${r.nearby?'<small>예시 </small>':''}${h(r.name)}</strong>${guestQueue(r)}</div>
  <div class="gd-price"><h2>${h(r.menu)}</h2><b>${money(r.price)}</b></div>
  <div class="gd-time"><b>도보 ${h(r.walk)}분</b>${r.arrive?`<span>${h(r.arrive)} 도착 예상</span>`:''}<span>${h(r.order)} 주문 마감</span></div>
  ${btn('see:'+h(k),'메뉴 보기')}
 </article>`
 return `<section class="gd gd-list" data-guest-view aria-label="축제 메뉴">
  <header class="gd-top">
   <h1>오늘의 축제 메뉴</h1>
   <div class="gd-events" role="group" aria-label="행사 선택">${Object.values(events).map(q=>
    `<button type="button" data-do="event:${h(q.id)}" class="${q.id===e.id?'active':''}" aria-pressed="${q.id===e.id}">${title(q)}</button>`).join('')}</div>
   <div class="gd-party"><span>방문 인원</span><div class="stepper" role="group" aria-label="방문 인원">
    ${btn('minus','−','circle',person<=1)}<strong class="number" aria-live="polite">${h(person)}명</strong>${btn('plus','+','circle',person>=30)}
   </div></div>
  </header>
  <div class="gd-venues${matches.length>1?' gd-pair':''}" role="region" aria-label="대기 접수 중인 가게">
   ${matches.length?matches.slice(0,2).map(venue).join(''):`<div class="gd-empty">
    <h2>지금 대기를 받는 가게가 없어요.</h2><p>다른 축제를 고르거나 잠시 뒤 다시 확인해 주세요.</p>${alt('refresh','다시 확인')}
   </div>`}
  </div>
  <footer class="gd-bottom">
   ${matches.length?`<strong>접수 중 ${matches.length}곳${matches.length>1?' <span>시연 매장 포함</span>':''}</strong>`:''}
   ${matches.length>2?opener('all',`가게 ${matches.length-2}곳 더 보기`):''}
   ${opener('guide','대기 기준')}
   ${neighbor?back('neighbor','시연용 이웃 가게 추가'):''}
   ${history.length?`<div class="gd-history" role="group" aria-label="내 대기 내역">${history.length===1?past:opener('past',`내 대기 내역 ${history.length}건`)}</div>`:''}
  </footer>
  ${sheet('guide','대기 기준',`<p>${h(queueGuide)}</p><p>대기 팀 수로 남은 좌석이나 대기 시간을 알 수는 없어요.</p>`)}
  ${history.length>1?sheet('past','내 대기 내역',past):''}
  ${matches.length>2?sheet('all','다른 가게',matches.slice(2).map(([k,r])=>`<article class="gd-row">
   <div class="gd-photo artFrame">${artFor(r)}</div>
   <div><b>${h(r.name)}</b> 도보 ${h(r.walk)}분<h3>${h(r.menu)}　${money(r.price)}</h3>
   ${guestQueue(r)} <span>${r.arrive?h(r.arrive)+' 도착 예상 ':''}${h(r.order)} 주문 마감</span></div>
   ${btn('see:'+h(k),'메뉴 보기')}</article>`).join('')):''}
 </section>`
}
function guestQueue(a,live=false){
 return queueBadge(a,live).replace(' · ','<span class="guest-level"> </span>')
}
function see(e,a){
 if(!guestVenue(e,a))return audience(e)
 const mine=snapshot.history?.[id]||a.ticket
 const action=mine?btn('ticket:'+h(id),ticketTitle(mine)+' 보기'):btn('pass',h(person)+'명 대기 접수')
 return `<section class="gd gd-detail guest-detail" data-guest-view>
  <figure class="gd-destination">
   <div class="gd-photo artFrame">${artFor(a)}</div>
   <figcaption>
    <div class="gd-place"><strong>${title(e)}에서 도보 ${h(a.walk)}분</strong><span>${h(a.street)}</span></div>
    <dl class="gd-hours">
     ${a.arrive?`<div><dt>도착 예상</dt><dd>${h(a.arrive)}</dd></div>`:''}
     <div><dt>주문 마감</dt><dd>${h(a.order)}</dd></div>
    </dl>
   </figcaption>
  </figure>
  <div class="gd-order">
   <div class="gd-shop"><strong>${h(a.name)}</strong>${guestQueue(a,true)}</div>
   <div class="gd-dish"><h1>${h(a.menu)}</h1><b>${money(a.price)}</b></div>
   <p class="gd-description">${h(a.change)}</p>
   <dl class="gd-benefit"><dt>축제 혜택</dt><dd>${h(a.benefit)}</dd></dl>
   <div class="gd-book">
    ${mine?'':`<div class="gd-party"><span>방문 인원</span><div class="stepper" role="group" aria-label="방문 인원">
     ${btn('minus','−','circle',person<=1)}<strong class="number" aria-live="polite">${h(person)}명</strong>${btn('plus','+','circle',person>=30)}
    </div></div>`}
    ${controls(action,alt('list','다른 가게'))}
    <small>한 팀에 번호 하나를 드려요. 좌석 예약이나 결제는 할 수 없어요.</small>
   </div>
  </div>
 </section>`
}
// 접수가 멈추면 가게 정보가 빠지므로 이 화면에서 본 대기표의 메뉴명만 기억한다.
const ticketMenus=new Map()
function ticket(e){
 const item=snapshot.items?.[id],z=snapshot.history?.[id]||item?.ticket
 if(!z||typeof z!=='object')return audience(e)
 const state=z.cancelled?'cancelled':z.done?'done':'active',active=state==='active'
 const date=snapshot.t?.slice(0,10),key=[date,id,z.number].join('/')
 const selected=item?.menu||z.menu||ticketMenus.get(key)
 if(item?.menu)ticketMenus.set(key,item.menu)
 const picture=selected||z.dish?artFor({menu:selected,event:e.id,dish:item?.dish||z.dish}):art(z.done?'lit':'pass','청계천에 비친 등불')
 const number=Number.isSafeInteger(z.number)&&z.number>0?z.number+'번':'미확인'
 const ahead=Number.isSafeInteger(z.ahead)&&z.ahead>=0?z.ahead+'팀':'미확인'
 const party=Number.isSafeInteger(z.people)&&z.people>0?z.people+'명':'미확인'
 const visitDate=/^\d{4}-\d{2}-\d{2}$/.test(date)?`<time datetime="${date}">${date.replaceAll('-','.')}</time>`:''
 const time=/^\d{4}-\d{2}-\d{2}T(\d{2}):(\d{2})/.exec(z.cancelled||z.done)
 const verification=active?'입장권 발급 완료':(time?time[1]+'시 '+time[2]+'분 ':'')+(z.cancelled?'취소 완료':'입장 확인')
 const message=active?'가게에 도착하면 입장권을 보여 주세요.':z.cancelled?'오늘은 이 가게에 다시 접수할 수 없어요.':'방문을 확인했어요.'
 return `<section class="gd gd-ticket guest-pass stub" data-guest-view data-pass-state="${state}">
  <figure class="gd-destination">
   <div class="gd-photo artFrame">${picture}</div>
   <figcaption>
    <div class="gd-place"><strong>${h(z.name)}</strong>${selected?`<span class="ticket-menu">${h(selected)}</span>`:''}</div>
    <div class="gd-date"><span>${title(e)}</span><span>${h(e.spot)} ${visitDate}</span></div>
   </figcaption>
  </figure>
  <div class="gd-stub">
   <header><h1>${ticketTitle(z)}</h1><div class="pass-ready" role="status"><i aria-hidden="true">${z.cancelled?'−':'✓'}</i>${verification}</div></header>
   <dl class="queue-ticket">
    <div><dt>내 대기 순번</dt><dd data-ticket-number>${h(number)}</dd></div>
    ${active?`<div><dt>내 앞 대기</dt><dd data-ticket-ahead>${h(ahead)}</dd></div>`:''}
    <div><dt>방문 인원</dt><dd>${h(party)}</dd></div>
   </dl>
   <p>${message}</p>
   ${active?btn('present','입장권 보여주기'):''}
   <div class="gd-return">${alt('list','가게 목록')}${active?btn('cancel','내 대기 취소','secondary'):''}</div>
   <small>${active?'취소하면 오늘은 이 가게에 다시 접수할 수 없어요.<br>':''}시연용 입장권으로는 예약이나 결제를 할 수 없어요.</small>
  </div>
 </section>`
}
function report(){
 const a=Object.values(snapshot.items).filter(x=>!x.demoFixture||x.count||x.issuedTeams),sum=k=>a.reduce((s,r)=>s+(Number(r[k])||0),0)
 return `<section class="ledger-view"><header><p>시범 운영 기록</p><h1>가게에서 확인한 방문</h1></header>
 <div class="ledger-body"><div><div class="ledger-count"><strong>${sum('count')}<small>팀</small></strong><strong>${sum('visitors')}<small>명</small></strong></div><p>입장권 발급 ${sum('issuedTeams')}팀　취소 ${sum('cancelledTeams')}팀<br>방문은 가게에서 입장을 확인한 일행만 셉니다.</p></div>${chart(ev())}</div>
 <div class="ledger-table"><table><thead><tr><th>참여 가게</th><th>축제</th><th>예상 지원 상한</th><th>확인한 방문</th></tr></thead><tbody>
 ${a.map(r=>`<tr><th>${h(r.name)}</th><td>${h(title(events[r.event]))}</td><td>${r.status==='suspended'?'검토 중단':money(r.limit)}</td><td>${r.count}팀 ${r.visitors}명</td></tr>`).join('')||'<tr><td colspan="4">아직 신청한 가게가 없습니다.</td></tr>'}</tbody></table></div>
 <div class="row"><small>가상 점포의 시연 기록입니다. 지원 금액은 증빙 확인 전 추정치입니다.</small>${alt('start','첫 화면')}</div></section>`
}
function seoulSourceRef(label,url){
 const name=h(label),address=h(url)
 return window.parent===window?`<a href="${address}" target="_blank" rel="noopener noreferrer">${name}</a>`:`<span>${name}</span><code class="seoul-source-url" dir="ltr">${address}</code>`
}
function seoulSourceGuide(){
 const {event,people}=seoulRefs
 return `<div class="card seoul-source-guide"><h2>야간 행사와 인구</h2><p>서울 열린데이터광장 · 한국 시각(KST) · 사전 수집 자료</p>${window.parent!==window?'<p class="muted">미리보기에서는 원문 주소만 표시합니다. 주소를 선택해 복사할 수 있습니다.</p>':''}
 <h3>${seoulSourceRef(event.name+' ('+event.id+')',event.url)}</h3><p>${h(event.period)}에 수집한 문화행사 19,774건 가운데 아래 두 행사의 기간(DATE)과 운영 시간(PRO_TIME)을 확인했습니다. 시작 시각보다 늦고 21시 이후(21시 포함)에 끝나는 행사입니다. 장소와 기간은 행사 자료이고, 인구는 연결한 지역 전체의 추정치입니다.</p>
 <ul class="seoul-mapping">${Object.values(events).map(e=>`<li><strong>${seoulSourceRef(e.title,e.site)}</strong><p>${h(e.place)} → 인구 기준 지역: ${h(e.area)}<br>${h(seoulDates(e))} · ${h(e.open)}~${h(e.close)} 운영</p></li>`).join('')}</ul><p>${seoulSourceRef('펀서울 축제 안내','https://festival.seoul.go.kr/festival/main/festivalView.do?festacode=983')}</p><hr>
 <h3>${seoulSourceRef(people.name+' ('+people.id+')',people.url)}</h3><p>${h(people.period)}, 매일 19·20·21·22·23시를 기준으로 한 통신 기반의 공식 지역 인구 추정 범위를 사용했습니다. 지역 2곳 × 7일 × 5시각 = 70개입니다. 기준 시각(PPLTN_TIME)과 파일을 수집한 시각은 다를 수 있습니다.</p>
 <p>날짜와 지역·시각별로 (최소 인구 + 최대 인구) ÷ 2의 정수 부분을 구했습니다. 같은 지역·시각의 7개 값을 정렬해 가운데 값(네 번째)을 표시합니다. 지역별 그래프의 눈금이 다르므로 지역 간 규모는 숫자로 비교하세요. 12월 18일의 별도 비교 자료는 이 계산에 넣지 않았습니다.</p>
 <p>행사 마감과 지역 규모는 가게가 준비량을 정할 때 참고하는 자료입니다. 현재 매장 대기, 실방문, 매출이나 행사의 인과 효과를 뜻하지 않습니다. 매장 대기팀 수는 앱의 접수 기록에서 따로 집계합니다. 모의 승인·운영 기록과 정책 가정은 공공데이터 두 종에 포함하지 않습니다.</p></div>`
}
function sources(){
 return screen('달빛예보　 /　 펀서울 연계 제안','어떤 자료를 썼나요?',`<div class="grid">${seoulSourceGuide()}
 <div class="card"><h2>시범 제휴 기준</h2><p>가격을 올리지 않고, 실제 재료나 담음새를 바꿉니다. 담당자는 제공 수량과 증빙 계획까지 검토합니다.</p><hr><p>운영 후 기존 가격표, 실제 제공 사진, 재료비 영수증을 대조한 뒤에만 준비비 일부를 지원하는 제안입니다. 약속과 다르면 노출과 지원을 보류합니다.</p><hr><p>자체 메뉴는 가게가 계속 활용하고, 시에는 합의한 사진과 설명만 기간을 정해 홍보용으로 제공합니다. 공식 로고는 별도 동의를 받습니다.</p><small>축제와 메뉴 이미지는 생성형 AI로 만든 예시입니다. 가상의 점포로 시연하며 공식 제휴, 예약, 송금 기능은 없습니다.</small></div></div>${controls(alt('start','돌아가기'))}`)
}
function tools(){
 return screen('달빛예보','시연 설정',`<div class="card"><p>${locationMode()}　 /　 ${snapshot.t.replace('T',' ')}</p>${only?'역할 전용 화면입니다.':controls(btn('mode:demo','12월 18일 21시 40분'),alt('mode:late','22시 40분'),alt('mode:live','현재 서울 시각'))}
 ${online&&!only?'<hr><h2>역할별 주소</h2><small>이 주소를 받은 사람은 해당 역할로 작업할 수 있습니다. 신뢰하는 시연자에게만 공유하세요.</small>'+controls(...['shop','city','guest'].map(k=>`<a href="${link(k)}" target="_blank" rel="noopener noreferrer">${names[k]} 창 열기</a>`+alt('share:'+k,'주소 복사')))+'<textarea id="share" readonly hidden></textarea>':''}
 ${only?'':'<hr>'+alt('restart','새 시연 시작')}${controls(back('start'))}</div>`)
}
function tabs(){
 const icons={shop:'M3 10h18L19 4H5z M5 10v10h14V10 M10 20v-6h4v6',city:'M3 9l9-6 9 6z M6 12v6m6-6v6m6-6v6M3 21h18',guest:'M16 8a4 4 0 1 1-8 0a4 4 0 1 1 8 0 M4 21a8 7 0 0 1 16 0',report:'M4 3v18h17 M9 16v-4m5 4V4m5 12V8'}
 for(const el of document.querySelectorAll('#roles button')){
  const k=el.dataset.do.split(':')[1]
  el.insertAdjacentHTML('afterbegin',`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[k]}"/></svg>`)
  if(k===role)el.setAttribute('aria-current','page')
 }
 const nav=role==='shop'?[['start','홈'],['new','참여 신청'],['list','신청 내역']]:role==='city'?[['list','참여 심사'],['forecast','지원 예산'],['report','운영 기록']]:role==='guest'?[['list','지금 문 연 가게']]:[['report','방문 현황'],['forecast','지원 예산']]
 const selected=['entry','edit','options','ai'].includes(page)?'new':['detail','see','ticket'].includes(page)?'list':page
 $('#tabs').innerHTML=nav.map(([k,t])=>btn(k,t,selected===k?'on':'')).join('')+btn('source','제휴 기준',page==='source'?'on':'')+btn('tools','시연 설정','')+'<span class="tail">'+locationMode()+'</span>'
}
function draw(){
 const e=ev(),a=snapshot.items[id]
 $('#roles').innerHTML=Object.entries(names).filter(([k])=>!only||only===k).map(([k,n])=>btn('role:'+k,n,role===k?'on':'')).join('')
 tabs();$('#clock').textContent=(snapshot.mode==='live'?'서울 ':'시연 ')+snapshot.t.slice(11)
 $('#status').textContent=locationMode()+'　 /　 가상 점포와 시연용 혜택입니다.'
 const show={welcome:()=>welcome(e,a),forecast,tools,source:sources,start,entry:()=>enter(e,draft),options:()=>options(e),ai:()=>external(e),edit:()=>editor(e,draft),report,see:()=>see(e,a),ticket:()=>ticket(e),list:()=>role==='guest'?audience(e):list(role==='city'),detail:()=>a?detail(e,a,role==='city'):list(role==='city')}
 document.body.dataset.role=role;document.body.dataset.page=page
 const uxStamp=JSON.stringify([role,page,id]),uxPrev=uxRemember(main,uxStamp);main.innerHTML=(show[page]||start)()
 if(page==='entry')updatePreparation()
 mountArt(main);uxDress(main,role,page,snapshot,uxStamp,uxPrev);appoint(main,role,page)
}
const current=()=>role==='report'?'report':role==='shop'?'start':'list'
const alloc=e=>{for(let n=0;n<10;n++){let key=e+(n?'-'+n:'');if(!snapshot.items[key])return key}throw Error('이 행사에 신청할 수 있는 시연 가게가 가득 찼습니다.')}
function pick(e){id=alloc(e);draft=entryDefaults(ev(),id!==e);prepInputs=undefined;plans=[];photo='';page='entry'}
function prepNumber(x){
 const s=x.value.normalize('NFKC').trim().replace(x.name==='budget'?/\s*원$/:/\s*팀(?:분)?$/,'').trim()
 if(!/^(?:\d+|\d{1,3}(?:,\d{3})+)$/.test(s))return NaN
 return Number(s.replaceAll(',',''))
}
function checkLimits(f,focus=false){
 const msg=$('#prep-alert')
 if(!msg)return true
 const bad=[]
 for(const [key,min,max,example,title] of [['budget',0,1000000,30000,'준비 예산'],['quantity',1,200,40,'준비량']]){
   const x=f.elements.namedItem(key),v=prepNumber(x),ok=Number.isSafeInteger(v)&&v>=min&&v<=max
   x.setAttribute('aria-invalid',String(!ok))
   if(!ok)bad.push({x,title,n:Number.isFinite(v)?Math.max(min,Math.min(max,v)):example,unit:key==='budget'?'원':'팀분'})
   else if(focus)x.value=String(v)
 }
 msg.replaceChildren()
 msg.hidden=bad.length===0
 for(const {x,title,n,unit} of bad){
  const row=document.createElement('div'),b=document.createElement('button')
  row.textContent=title+(x.name==='budget'?'을 0원에서 100만 원 사이로 입력해 주세요.':'을 1팀에서 200팀 사이로 입력해 주세요.')
  b.type='button';b.textContent=n.toLocaleString('ko-KR')+unit+' 적용'
  b.onclick=()=>{x.value=String(n);checkLimits(f);updatePreparation();x.focus()}
  row.append(b);msg.append(row)
 }
 if(focus&&bad.length){bad[0].x.focus();msg.scrollIntoView({block:'center'})}
 return !bad.length
}
const values=f=>Object.fromEntries(Array.from(f.elements).filter(x=>x.name).map(x=>[x.name,x.type==='number'?x.valueAsNumber:['budget','quantity'].includes(x.name)?prepNumber(x):x.value]))
function collect(){
 const f=$('form');if(!checkLimits(f,true))throw Error('예산과 준비량을 확인해 주세요.');if(!f.reportValidity()){f.querySelector(':invalid')?.focus();throw Error('가게 정보를 확인해 주세요.')}
 draft={...draft,...values(f)}
 guard(draft.concept.trim()||draft.tone,'사진이나 가게 설명 중 하나를 넣어 주세요.')
 if(!draft.concept.trim())draft.concept=draft.tone+' 분위기의 가게'
}
async function copy(el){
 el.hidden=false;el.focus();el.select()
 try{await navigator.clipboard.writeText(el.value)}catch{if(!document.execCommand('copy'))return say('선택한 내용을 직접 복사해 주세요.')}
 say('복사했습니다.')
}

// 경로 기록에는 화면 번호만 남깁니다. 신청, 대기, 입장 원장은 뒤로 가도 되돌리지 않습니다.
const visitStack = new Map()
const visitSession=crypto.randomUUID()
let visitSeq=0,visitIndex=0,inRestore=false,requestedIndex=null
const goPrev=document.querySelector('#previous-scene')
const cloneNav=x=>x==null?x:structuredClone(x)
function saveScreen() {
 const frame=visitStack.get(visitIndex)
 if(!frame||frame.cover||inRestore)return
 Object.assign(frame,{role,page,id,person,draft:cloneNav(draft),prep:cloneNav(prepInputs),plans:cloneNav(plans),remote,photo})
 frame.fields=Array.from(main.querySelectorAll('input,textarea,select')).map((el,i)=>({
  i,key:el.name||el.id,type:el.type,value:el.type==='file'?null:el.value,checked:el.checked
 })).filter(e=>e.value!==null)
}
function previousBadge(){
 const on=!!visitStack.get(visitIndex)?.previous
 goPrev.hidden=!on
 goPrev.disabled=false
 document.querySelector('#app-rail').classList.toggle('with-previous',on)
}
function saveRoute(first=false){
 if(inRestore)return
 const old=visitStack.get(visitIndex)
 if(old&&!old.cover&&!first&&old.role===role&&old.id===id&&old.page===page){saveScreen();return}
 if(first)visitStack.clear()
 const previous=first?0:visitIndex
 const frame={previous,cover:false}
 visitStack.set(++visitSeq,frame);visitIndex=visitSeq
 try{history[first?'replaceState':'pushState']({dalbit:visitSession,position:visitIndex},'')}catch{frame.inMemory=true}
 saveScreen();previousBadge()
}
function prepareRoute(){
 if(document.querySelector('#background-film')){
   visitIndex=++visitSeq;visitStack.set(visitIndex,{cover:true,previous:0})
   try{history.replaceState({dalbit:visitSession,position:visitIndex},'')}catch{visitStack.get(visitIndex).inMemory=true}
   previousBadge()
 }else saveRoute(true)
}
function enterRoute(){if(visitStack.get(visitIndex)?.cover&&!inRestore)saveRoute()}
async function restoreRoute(idx){
 const s=visitStack.get(idx)
 if(!s)return
 if(busy||inRestore){requestedIndex=idx;setTimeout(drainRoute,45);return}
 inRestore=true;busy=true;visitIndex=idx
 clearTimeout(timer);$('#toast').hidden=true
 try{
   if(s.cover){window.dispatchEvent(new Event('dalbit-cover'));previousBadge();return}
   role=s.role;page=s.page;id=s.id;person=s.person;draft=cloneNav(s.draft);prepInputs=cloneNav(s.prep)
   plans=cloneNav(s.plans);photo=s.photo;remote=s.remote
   snapshot=await sync(apiRole())
   draw()
   const fields=main.querySelectorAll('input,textarea,select')
   for(const f of s.fields||[]){
     const node=fields[f.i]
     if(!node||node.type!==f.type||(node.name||node.id)!==f.key)continue
     if(node.type==='radio'||node.type==='checkbox')node.checked=!!f.checked
     else node.value=f.value
   }
   if(page==='entry'){checkLimits($('form'));updatePreparation()}
   const approve=document.querySelector('[data-do=approve]')
   if(approve)approve.disabled=!!main.querySelector('.shop-checks input:not(:checked)')
   if(page==='edit'&&snapshot.items[id]&&snapshot.items[id].status!=='returned'){
     const send=main.querySelector('[data-do=send]')
     if(send){send.textContent='신청 내역 보기';send.removeAttribute('data-do');send.type='button';send.onclick=()=>perform('item:'+id)}
   }
   window.dispatchEvent(new Event('dalbit-resume'))
   main.dispatchEvent(new Event('change'))
   previousBadge()
   window.scrollTo(0,0)
 }catch{say('화면을 다시 열지 못했습니다. 상단의 역할을 선택해 주세요.')}
 finally{busy=false;inRestore=false;drainRoute()}
}
function drainRoute(){if(!busy&&!inRestore&&requestedIndex!==null){const next=requestedIndex;requestedIndex=null;void restoreRoute(next)}}
window.addEventListener('popstate',e=>{if(e.state?.dalbit===visitSession&&visitStack.has(e.state.position))void restoreRoute(e.state.position)})
window.addEventListener('dalbit-start',enterRoute)
for(const event of ['input','change']) main.addEventListener(event,saveScreen)
goPrev.onclick=()=>{
 const current=visitStack.get(visitIndex)
 if(!current?.previous||busy||inRestore)return
 saveScreen()
 if(current.inMemory){void restoreRoute(current.previous);return}
 goPrev.disabled=true
 history.back()
 setTimeout(()=>{goPrev.disabled=false},400)
}

async function perform(cmd){
 if(busy){if(reading)deferred=cmd;return}
 saveScreen()
 busy=true
 try{
 const [k,v]=cmd.split(':'),change=async(op,b={},who=apiRole())=>{snapshot=await sync(who,{...b,id,op})}
 let refresh=false
 
 if(k==='period'){$('[name=days]').value=v;adjust();return}
 if(k==='role'){role=v;page=v==='report'?'report':'list';refresh=true}
 else if(k==='start'){if(role==='report'&&!only)role='shop';page=current();refresh=true}
 else if(k==='refresh'){refresh=true}
 else if(k==='new')pick(ev().id)
 else if(k==='event'){if(!Object.prototype.hasOwnProperty.call(events,v))return;if(role==='guest'||(role==='shop'&&page==='start'))id=v;else pick(v)}
 else if(k==='clear'){prepInputs=undefined;draft={...entryDefaults(ev()),name:'',concept:'',base:'',street:'',regular:''}}
 else if(k==='entry'&&page==='edit'){
  const {order,end,prep,unit}=values($('form'))
  const changed=end&&end!==draft.end
  if(end)draft.end=end
  if(order)draft.order=order
  const example=preparationExample(ev(),draft)
  prepInputs??=example
  if(changed)prepInputs.minutes=example.minutes
  if(Number.isInteger(prep)&&prep>=0)prepInputs.prep=prep
  if(Number.isInteger(unit)&&unit>=0)prepInputs.unit=unit
  page='entry'
 }
 else if(k==='applyQuantity'){
  const quantity=updatePreparation()
  if(!quantity)return
  const field=$('[name=quantity]')
  field.value=quantity;checkLimits(field.form)
  $('.prep-panel').open=false
  field.focus()
  say('축제 메뉴 준비량에 '+quantity+'팀분을 적용했어요.')
  return
 }
 else if(role==='shop'&&['choose','write','manual','draft','publicAI','import','send'].includes(k)&&snapshot.items[id]&&snapshot.items[id].status!=='returned'){
  page='detail';refresh=true;say('이미 제출한 신청입니다. 신청 내역을 확인해 주세요.')
 }
 else if(k==='publicAI'){collect();delete draft.dish;plans=suggestions(draft,ev());page='ai'}
 else if(k==='draft'||k==='write'){collect();delete draft.dish;plans=suggestions(draft,ev());remote=false;page='options';if(k==='write'){draft={...draft,menu:'',benefit:'',change:'',price:draft.regular,prep:0,unit:0};page='edit'}}
 else if(k==='manual'){draft={...draft,menu:'',benefit:'',change:$('#answer')?.value?.slice(0,100)||'',price:draft.regular,prep:0,unit:0};page='edit'}
 else if(k==='copy')return await copy($('#prompt'))
 else if(k==='share'){$('#share').value=link(v);return await copy($('#share'))}
 else if(k==='import'){try{plans=parseIdeas($('#answer').value,draft)}catch{throw Error('답변에 요청한 JSON 형식이 없어요. 직접 쓰기를 선택해 다듬을 수도 있어요.')}remote=true;page='options'}
 else if(k==='choose'){const choice=plans[Number(v)];draft={...choice,dish:artMenu(choice)};page='edit'}
 else if(k==='send'){
  const f=$('form');if(!f.reportValidity())return
  draft={...draft,...values(f)};await change('send',draft);page='detail';say('심사 대기 목록에 저장했습니다.')
 }
 else if(k==='item'){id=v;page='detail';refresh=true}
 else if(k==='edit'){draft={...snapshot.items[id]};prepInputs=undefined;plans=[];page='edit'}
 else if(k==='city'||k==='owner'||k==='guest'||k==='report'){role=k==='city'?'city':k==='guest'?'guest':k==='owner'?'shop':'report';refresh=true;page=k==='guest'?'list':k==='report'?'report':'detail'}
 else if(k==='approve'){await change(k,{checks:Array.from(document.querySelectorAll('input:checked'),x=>x.value)});say('제휴를 승인했습니다.')}
 else if(k==='return'||k==='suspend')await change(k,{reason:$('[name=reason]').value})
 else if(k==='open'){await change(k,{festivalDemo:!only&&snapshot.mode==='demo'});say('대기 접수를 시작했습니다.')}
 else if(k==='pause'){await change(k);say('새 대기 접수를 중지했습니다.')}
 else if(k==='present'){
  const mine=snapshot.history?.[id]||snapshot.items?.[id]?.ticket
  guard(role==='guest'&&page==='ticket'&&mine&&!mine.cancelled&&!mine.done,'현재 대기 중인 입장권을 열어 주세요.')
  await change('present',{ticket:mine.number,stamp:snapshot.t.slice(0,10)})
  if(!only){role='shop';page='detail';refresh=true}
  say('가게에 입장권을 제시했습니다.')
 }
 else if(k==='confirm'){
  guard(role==='shop'&&page==='detail','점주 화면에서 확인해 주세요.')
  const number=Number(v),stamp=snapshot.t.slice(0,10)
  guard(snapshot.items?.[id]?.arrivals?.some(row=>row.number===number),'입장권을 먼저 제시해 주세요.')
  await change('confirm',{ticket:number,stamp});if(!only&&snapshot.mode==='demo'){role='guest';page='welcome';refresh=true;clearTimeout(timer);$('#toast').hidden=true}else say('한 팀의 입장을 확인했습니다.')
 }
 else if(k==='minus'||k==='plus')person+=k==='minus'?-1:1
 else if(k==='see'||k==='ticket'){id=v;page=k;refresh=true}
 else if(k==='pass'){await change(k,{people:person});page='ticket'}
  else if(k==='cancel'){
   const mine=snapshot.history?.[id]||snapshot.items?.[id]?.ticket
   guard(apiRole()==='guest'&&page==='ticket'&&!!mine&&typeof mine==='object'&&!mine.cancelled&&!mine.done,'내 활성 대기표만 취소할 수 있습니다.')
   await change(k);page='ticket';say('내 대기를 취소했습니다.')
  }
 else if(k==='neighbor'){await change('neighbor',{},'host');refresh=true;page='list';say('시연용 이웃 가게를 추가했습니다.')}
 else if(k==='mode'){await change('clock',{mode:v},'host');refresh=true;page=current()}
 else if(k==='again'){await init(true);ticketMenus.clear();role='shop';page='start';person=2;id='159958';refresh=true}
 else if(k==='restart'){if(!confirm('새 시연 공간을 여시겠어요? 현재 화면의 기록은 더 이상 표시되지 않습니다.'))return;await init(true);ticketMenus.clear();role='shop';page='start';person=2;id='159958';refresh=true}
 else page=k
 if(refresh)snapshot=await sync(apiRole())
 draw();saveRoute(['again','restart'].includes(k));if(k==='event'&&role==='shop'&&page==='start')main.querySelector('[data-home-switch]')?.focus({preventScroll:true});if(!['minus','plus'].includes(k))window.scrollTo(0,0)
 }catch(e){say(e.message);if(e.message.includes('다른 화면')){snapshot=await sync(apiRole());draw()}}
 finally{busy=false}
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-do]');if(b&&!b.disabled)perform(b.dataset.do)})
document.addEventListener('submit',e=>{e.preventDefault();perform(e.target.dataset.kind)})
document.addEventListener('keydown',e=>{
 if(e.key==='Enter'&&!e.isComposing&&e.target.matches?.('input:not([type=file]):not([type=checkbox]):not([data-prep])')&&['draft','send'].includes(e.target.form?.dataset.kind)){e.preventDefault();perform(e.target.form.dataset.kind);return}if(e.key==='Enter'&&e.target.matches?.('[data-prep]')){e.preventDefault();perform('applyQuantity')}
})
document.addEventListener('input',e=>{
 if(page==='entry'&&e.target.matches('[name=budget],[name=quantity]'))checkLimits($('form'));if(page==='entry'&&e.target.matches('[data-prep],[name=budget]'))updatePreparation()
 if(e.target.type==='checkbox')$('[data-do=approve]').disabled=document.querySelectorAll('input:checked').length!==Object.keys(requirements.approve).length
 if($('#amounts'))adjust()
 if($('#estimate'))$('#estimate').innerHTML=budget({...draft,...values($('form'))})
})
document.addEventListener('change',async ev=>{
 if(ev.target.id==='dish-select'){
  draft.dish=ev.target.value
  $('#dish-shot').innerHTML=artFor(draft)
  mountArt(main)
  return
 }
 if(ev.target.id!=='photo')return
 const f=ev.target.files[0];if(!f)return
 try{
 guard(f.size<12000000&&/^image\/(png|jpeg|webp)$/.test(f.type),'12MB 미만의 JPG, PNG, WebP를 고르세요.')
 const image=await createImageBitmap(f,{resizeWidth:32,resizeHeight:32})
 const c=document.createElement('canvas');c.width=c.height=1
 const ctx=c.getContext('2d');ctx.drawImage(image,0,0,1,1);image.close()
 const [r,g,b]=ctx.getImageData(0,0,1,1).data
 draft.tone=r>b+12?'따뜻한 호박빛':b>r+12?'시원한 푸른빛':g>r+10?'싱그러운 초록빛':(r+g+b)/3>146?'밝은 크림빛':'차분한 먹빛'
 $('#tone').textContent=draft.tone+' 색감을 읽었어요.'
 }catch{say('사진을 읽지 못했습니다. 다른 사진이나 설명을 써 주세요.')}
})
window.addEventListener('keydown',e=>{if(e.key==='Escape'){if(parent!==window)parent.postMessage('moon:demo-close','*');else perform('start')}})
async function poll(){
 if(busy||!snapshot||!['list','detail','see','ticket','report'].includes(page))return
 const editing=()=>document.activeElement?.matches('input,textarea,select,[contenteditable=true]')
 if(editing()&&page!=='detail')return
 const polledId=id
 const old=page,was=role
 busy=true;reading=true
 try{
 const result=await sync(apiRole())
 if(was===role&&old===page&&polledId===id&&(snapshot.rev!==result.rev||snapshot.t!==result.t)){
   if(editing()){
    if(page==='detail'){
     const a=result.items?.[id], q=queueFacts(a), mark=$('[data-queue-live]'), mode=$('[data-queue-mode]'), visits=$('[data-visits-live]')
     if(mark){if(mark.textContent!==q.text)mark.textContent=q.text;mark.dataset.level=q.level}
     if(mode)mode.textContent=queueMode(a)
     if(visits)visits.textContent=confirmedTeams(a)
     const confirmButton=$('[data-do="confirm"]')
     if(confirmButton&&a?.status!=='open'&&!confirmButton.disabled){confirmButton.disabled=true;confirmButton.dataset.queueHold='1'}
     if(confirmButton?.dataset.queueHold==='1'&&a?.status==='open'){confirmButton.disabled=false;delete confirmButton.dataset.queueHold}
    }
    return
   }
   const pendingCode=$('[name=ticket]')?.value, cmd=document.activeElement?.closest('[data-do]')?.dataset.do
   snapshot=result;draw()
   if(pendingCode&&$('[name=ticket]'))$('[name=ticket]').value=pendingCode
   if(cmd&&document.activeElement===document.body)Array.from(document.querySelectorAll('[data-do]')).find(el=>!el.disabled&&el.dataset.do===cmd)?.focus({preventScroll:true})
  }
 }catch{$('#status').textContent='동기화가 끊겼습니다. 연결을 확인하세요.'}
 finally{busy=false;reading=false;if(deferred){const task=deferred;deferred='';if(Array.from(document.querySelectorAll('[data-do]')).some(x=>x.dataset.do===task&&!x.disabled))void perform(task)}}
}
async function boot(){
 try{
 await init();snapshot=await sync(apiRole());page=current();draw();prepareRoute()
 setInterval(poll,online?3200:1000);window.addEventListener('storage',poll)
 }catch(e){main.innerHTML=screen('연결 확인','시연 공간을 열지 못했습니다.',h(e.message)+(!only?controls(alt('restart','새 시연 시작')):''))}
}
boot()

import {appoint} from './evening.mjs'


document.addEventListener('click',e=>{
 const menu=document.getElementById('more-nav')
 if(!e.target.closest('#more-nav summary'))menu.open=false
 for(const node of main.querySelectorAll('.plate-detail details[open]'))if(!node.contains(e.target))node.open=false
})
document.addEventListener('keydown',e=>{if(e.key==='Escape')for(const node of document.querySelectorAll('details[open]'))node.open=false})
function welcome(e,a){
 const visit=snapshot.history?.[id]||a?.ticket
 if(!visit?.done)return audience(e)
 return `<section class="welcome-dinner"><div class="dinner-photo">${artFor(a||visit)}</div>
 <div class="dinner-message"><svg viewBox="0 0 72 72" aria-hidden="true"><circle cx="36" cy="36" r="35"/><path d="M20 37l11 11 22-24"/></svg>
 <p>${h(visit.name)}에서 입장을 확인했어요.</p>
 <h1 tabindex="-1">맛있게 드세요!</h1><strong>${h(visit.menu)}　/　${h(visit.people)}명</strong>
 <div>${back('report','운영 기록 보기')}${back('again','처음부터 다시 체험')}</div></div></section>`
}