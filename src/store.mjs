import {begin,run,view,guard} from './flow.mjs'
const uid=()=>crypto.randomUUID().replaceAll('-','')
const mem=new Map()
let temp=false
function get(key){try{return localStorage.getItem(key)}catch{temp=true;return mem.get(key)}}
function set(key,value){
 if(temp){mem.set(key,value);return}
 try{localStorage.setItem(key,value)}catch(e){if(e.name==='QuotaExceededError')throw Error('저장 공간이 부족합니다.');temp=true;mem.set(key,value)}
}
export const online=__API__
const dataKey='moon-live-demo-0528',userKey=dataKey+'-visitor'
const share=new URLSearchParams(location.hash.slice(1))
export const only=online&&share.has('role')?share.get('role'):''
const team=get(userKey)||uid()
set(userKey,team)
let room,rev=-1
async function post(body){
 const res=await fetch('/api',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body),cache:'no-store'})
 const d=await res.json()
 if(!res.ok)throw Error(d.error||'권한과 연결 상태를 확인하세요.')
 return d
}
export function link(role){
 return location.origin+location.pathname+'#'+new URLSearchParams({id:room.id,role,token:room[role]})
}
export const locationMode=()=>online?'서버에 24시간 저장':temp?'현재 창에만 저장':'이 브라우저에 저장'
export async function init(fresh=false){
 if(online){
  if(only){room={id:share.get('id'),owner:share.get('token')};return}
  const key=dataKey+'-server'
  room=!fresh&&JSON.parse(get(key)||'null')
  if(!room){room=await post({create:true});set(key,JSON.stringify(room))}
 }else if(fresh||!get(dataKey))set(dataKey,JSON.stringify({state:begin(),rev:0}))
 rev=-1
}
export async function sync(role,action){
 const go=async()=>{
  if(online){
   const out=await post({id:room.id,token:room.owner,team,role,rev,action})
   rev=out.rev;return out
  }
  const obj=JSON.parse(get(dataKey))
  if(action){
   guard(obj.rev===rev,'먼저 다른 화면에서 바뀐 내용을 확인하세요.')
   obj.state=run(obj.state,action,role,team);obj.rev++;set(dataKey,JSON.stringify(obj))
  }
  rev=obj.rev
  return {rev,...view(obj.state,role==='host'?'city':role,team)}
 }
 if(!online&&navigator.locks)return navigator.locks.request(dataKey,go)
 return go()
}