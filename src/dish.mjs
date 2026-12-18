export const foodImages=Object.freeze({
 room:'청사초롱 양갱',pear:'물그림자 배차',twin:'두 잔의 유자차',
 bun:'보름달 소금빵',glass:'푸른 접시 소금빵',splitbun:'두 가지 소금빵',nest:'둥지국수',half:'반달국수',pairbowl:'두 맛 국수',coffee:'오렌지 커피',rice:'한식 한 상',sweet:'두 가지 양갱'
})
export const tiles=Object.keys(foodImages).slice(3)
export function artMenu(p) {
 if(Object.hasOwn(foodImages,p.dish))return p.dish
 const name=String(p.menu||'').trim(), base=String(p.base||'')
 if(name==='광통교 등불 다과')return 'room'
 if(name==='청계천 물그림자')return 'pear'
 if(name==='두 물길 유자차')return 'twin'
 if(/국수|국시|냉면|온면|밀면|쫄면|비빔면|메밀면|들기름면|칼제비/.test(name+base))return /반달|두결/.test(name)?'half':/두맛|한입/.test(name)?'pairbowl':'nest'
 if(/빵|베이글|제과|유리창의 윤슬/.test(name+base))return /한 상|유리창/.test(name)?'glass':/두 가지|반쪽/.test(name)?'splitbun':'bun'
 if(/라떼|커피|아메리카노|음료|차$|주스|유자/.test(name+' '+base))return /한 상/.test(name)?'pear':/두 가지/.test(name)?'twin':'coffee'
 if(/쿠키|과자|케이크|떡|양갱|다과/.test(name+base))return /한 상/.test(name)?'room':/두 가지/.test(name)?'twin':'sweet'
 return /두 가지/.test(name)?'sweet':/한 상/.test(name)?'rice':/밥|정식|찌개|한식/.test(name+base)?'rice':'room'
}