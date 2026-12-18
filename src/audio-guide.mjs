// Local guided demo. Speech is bundled and plays on a single reusable channel.
const voices=__STUDIO_AUDIO__
const lines=__STUDIO_LINES__
const q=s=>document.querySelector(s)
function startTour(){
 const host=q('#main'), rail=q('#app-rail')
 const tour=document.createElement('div')
 tour.id='tour'
 tour.innerHTML='<button id="tour-sound" type="button" aria-label="음성 켜기"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h4l5-5v16l-5-5H3z"/><path class="sound-waves" d="M16 8q4 4 0 8m3-11q7 7 0 14"/><path class="sound-slash" d="M16 9l6 6m0-6-6 6"/></svg><b>음성 켜기</b></button><button id="tour-caption" type="button" aria-live="polite" title="다시 듣고 위치 확인하기"></button>'
 rail.insertBefore(tour,q('#role-switch'))
 const button=q('#tour-sound'),caption=q('#tour-caption'),audio=new Audio()
 audio.preload='auto'
 const intro=q('#background-film')
 let muted=false,blocked=false,enabled=!intro,target=null,cue=0,token=0,stamp='',scheduled=false
 function state(){
  const silent=muted||blocked
  button.setAttribute('aria-pressed',String(!silent))
  button.setAttribute('aria-label',silent?'음성 켜기':'음성 끄기')
  button.title=button.getAttribute('aria-label')
  tour.classList.toggle('quiet',silent)
 }
 const stop=()=>{token++;audio.pause()}
 function speak(n){
  stop()
  if(!enabled||muted||!voices[n] )return
  const generation=token
  tour.dataset.voice='loading'
  audio.src=voices[n]
  audio.play().then(()=>{if(generation===token){blocked=false;state();tour.dataset.voice='playing'}}).catch(err=>{
   if(generation!==token||err.name==='AbortError')return
   blocked=true;state();tour.dataset.voice='blocked'
  })
 }
 audio.onended=()=>{tour.dataset.voice='complete'}
 function hint(n,el){
  const id=document.body.dataset.page+':'+document.body.dataset.role+':'+n
  const different=target!==el
  if(different){target?.removeAttribute('data-tour-focus');target=el;if(target)target.setAttribute('data-tour-focus','')}
  if(stamp!==id){
   stamp=id;cue=n;tour.dataset.cue=String(n)
   caption.textContent=lines[n]||''
   if(enabled)speak(n)
  }
 }
 function guide(){
  const page=document.body.dataset.page,role=document.body.dataset.role
  if(!page)return
  const get=s=>[...host.querySelectorAll(s)].find(x=>!x.disabled&&x.getClientRects().length&&!x.closest('[hidden]'))
  const act=k=>get('[data-do="'+k+'"]')
  const k=(n,x)=>{if(!x)return false;hint(n,x);return true}
  if(page==='start')return hint(31,act('new'))
  if(page==='entry')return hint(32,act('draft'))
  if(page==='options')return hint(33,get('.artchoice input:checked~.plate-detail button[data-do^="choose:"]')||get('[data-do^="choose:"]'))
  if(page==='edit')return hint(34,act('send'))
  if(page==='ai')return hint(48,act('copy'))
  if(page==='detail'){
    if(k(35,act('city')))return
    const boxes=[...host.querySelectorAll('.shop-checks input[type=checkbox]')],index=boxes.findIndex(c=>!c.checked)
    if(index>=0)return hint(36+index,boxes[index].closest('label'))
    if(k(39,act('approve'))||k(40,act('owner'))||k(41,act('open'))||k(46,get('[data-do^="confirm:"]'))||k(42,act('guest')))return
    return hint(56,act('edit')||act('list'))
  }
  if(page==='welcome')return hint(49,null)
  if(page==='list'){
   if(role==='guest'&&k(43,get('button[data-do^="see:"]')))return
   if(role==='city'&&k(51,get('.shop-record button[data-do]')))return
   if(role==='shop'&&k(50,get('.shop-record button[data-do]')))return
   if(k(31,act('new')))return
   return hint(role==='guest'?43:51,act('refresh')||act('role:shop'))
  }
  if(page==='see'&&k(44,act('pass')))return
  if(page==='ticket'&&k(45,act('present')))return
  if(page==='report')return hint(52,act('start'))
  if(page==='forecast')return hint(54,get('input[name=stores]'))
  if(page==='source')return hint(53,get('.seoul-source-guide a')||act('start'))
  if(page==='tools')return hint(55,act('mode:demo'))
  hint(57,get('[data-do^="ticket:"]')||act('list'))
 }
 function schedule(){if(!scheduled){scheduled=true;queueMicrotask(()=>{scheduled=false;guide()})}}
 state()
 const watch=new MutationObserver(schedule)
 watch.observe(host,{subtree:true,childList:true,attributes:true,attributeFilter:['disabled']})
 host.addEventListener('change',schedule)
 host.addEventListener('click',e=>{
   if(e.target.closest('[data-do=copy]')){hint(59,q('#prompt'));return}
   if(e.target.closest('[data-do=import]'))schedule()
 },true)
 document.addEventListener('click',e=>{
  if(blocked&&!muted&&enabled&&!tour.contains(e.target)){blocked=false;state();speak(cue)}
 },true)
 button.onclick=()=>{if(!muted&&!blocked){muted=true;stop()}else{muted=false;blocked=false;speak(cue)}state()}
 caption.onclick=()=>{muted=false;blocked=false;state();speak(cue)
  const el=target?.matches('label')?target.querySelector('input'):target
  if(el){el.focus({preventScroll:true});el.scrollIntoView({behavior:'smooth',block:'nearest',inline:'nearest'})}
 }
 window.addEventListener('pagehide',stop)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else if(enabled&&!muted)speak(cue)})
 guide()
 if(intro){
  const film=q('#prologue'),launch=q('#watch-story'),skip=q('#begin-app')
  const enter=()=>{if(enabled)return;enabled=true;film.pause();intro.hidden=true;window.dispatchEvent(new Event('dalbit-start'));rail.inert=false;host.inert=false;guide();speak(cue);caption.focus({preventScroll:true})}
  rail.inert=true;host.inert=true
  const jump=q('#skip-film')
  jump.onclick=enter
  window.addEventListener('dalbit-cover',()=>{
   enabled=false;stop();film.pause();if(film.readyState)film.currentTime=0
   intro.classList.remove('movie-on');jump.hidden=true;intro.hidden=false;rail.inert=true;host.inert=true
   skip.focus({preventScroll:true})
  })
  window.addEventListener('dalbit-resume',()=>{if(!enabled)enter()})
  film.onended=enter
  film.onplay=()=>{jump.hidden=false;intro.classList.add('movie-on');film.controls=true}
  film.onerror=()=>{launch.textContent='바로 체험하기';launch.onclick=enter}
  launch.onclick=()=>{
   audio.src='data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQIAAACAgA==';audio.volume=0;audio.play().then(()=>{if(!enabled){audio.pause();audio.currentTime=0}audio.volume=1}).catch(()=>{audio.volume=1})
   film.play().catch(()=>{if(!enabled){jump.hidden=false;film.controls=true;intro.classList.add('movie-on')}})
  }
  skip.onclick=enter
 }
}
startTour()