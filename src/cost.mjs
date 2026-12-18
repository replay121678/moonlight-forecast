import {subsidy,guard,dayLimit} from './flow.mjs'
export const lanternBudget=2050000000
export function estimate(shops,days,teams,setup=8000,unit=550){
 for(const [x,min,max] of [[shops,1,200],[days,1,52],[teams,1,200],[setup,0,1000000],[unit,0,1000000]])guard(Number.isInteger(x)&&x>=min&&x<=max,'점포 1~200곳, 기간 1~52일, 하루 1~200팀을 입력하세요.')
 const support=shops*(subsidy(setup+unit*teams)+(days-1)*subsidy(unit*teams))
 const cap=shops*days*dayLimit
 const pct=x=>(100*x/lanternBudget).toFixed(3)+'%'
 return {support,cap,share:pct(support),max:pct(cap)}
}