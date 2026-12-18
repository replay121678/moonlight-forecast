export function appoint(root,role,page){
 const meta={shop:['상인','매장 운영'],city:['시 담당자','참여 심사'],guest:['소비자','축제 즐기기'],report:['운영 기록','방문 현황']}[role]
 const pick=s=>root.querySelector(s)
 const current=({welcome:'입장 완료',start:'행사 선택',entry:'가게 정보',options:'메뉴 선택',edit:'신청서 작성',ai:'AI 기획서',source:'제휴 기준',tools:'시연 설정',report:'방문 현황',forecast:'지원 예산',see:'메뉴 상세',ticket:'내 입장권',list:role==='shop'?'신청 내역':role==='city'?'참여 심사':'가게 찾기',detail:role==='city'?(pick('.shop-checks')?'제휴 심사':'심사 결과'):pick('.review-receipt')?'심사 대기':pick('.digital-pass')?'입장 관리':'접수 준비'})[page]||meta[1]
 const stamp=document.getElementById('stage-name')
 const accent=stamp.dataset.role!==role
 if(stamp.textContent!==meta[0]+current){
   stamp.dataset.role=role
   const b=document.createElement('b'),s=document.createElement('span');b.textContent=meta[0];s.textContent=current
   stamp.replaceChildren(b,s)
   if(!matchMedia('(prefers-reduced-motion:reduce)').matches){
    stamp.animate([{opacity:.25,transform:'translateX(-8px)'},{opacity:1,transform:'translateX(0)'}],{duration:290,easing:'ease-out'})
    if(accent&&root.firstElementChild)root.firstElementChild.animate([{opacity:.6,transform:'translateY(-6px)'},{opacity:1,transform:'none'}],{duration:340,easing:'ease-out'})
   }
 }
 const hero=pick('.shop-start .artFrame')
 if(hero){
  const glow=document.createElement('div');glow.className='river-glints';glow.setAttribute('aria-hidden','true')
  const dots=[[42.7,6.7,1.9],[92.4,21.5,.85],[81,33,.44],[96,16.5,.77],[54,45.3,.9],[48,48,.8],[58.5,81.4,.86],[58.5,71,.58],[59.6,64,.45],[27,48,.55],[69,26,.5]]
  dots.forEach(([x,y,m],i)=>{const g=document.createElement('span');g.style.cssText='left:'+x+'%;top:'+y+'%;width:'+m*7+'%;animation-delay:-'+i*.32+'s';glow.append(g)})
  for(let i=0;i<18;i++){const s=document.createElement('i');s.style.cssText='left:'+(3+i*47%87)+'%;top:'+(12+i*31%69)+'%;animation-delay:-'+i*1.22+'s;animation-duration:'+(6+i%4)+'s';glow.append(s)}
  hero.append(glow)
 }
 const chart=pick('.seoul-bars')
 if(chart){
  const summary=document.createElement('output');summary.className='sample-result';summary.hidden=true;chart.after(summary)
  chart.querySelectorAll('[data-hour]').forEach((el,i)=>{
   const value=el.querySelector('b').textContent,hour=el.dataset.hour
   el.style.setProperty('--enter-delay',i*75+'ms')
   el.tabIndex=0;el.setAttribute('aria-label',hour+'시 추정 인구 '+value+'명')
   const select=()=>{chart.querySelectorAll('[data-lit]').forEach(x=>delete x.dataset.lit);el.dataset.lit='';summary.hidden=false;summary.textContent=hour+'시 추정 인구  '+value+'명'}
   el.onclick=select;el.onfocus=select;el.onmouseenter=select
   el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();select()}}
  })
 }
}