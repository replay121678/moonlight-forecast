import fs from 'node:fs'
import path from 'node:path'
import {createRequire} from 'node:module'
const require=process.env.NIGHT_DEPS?createRequire(path.resolve(process.env.NIGHT_DEPS,'package.json')):createRequire(import.meta.url)
const bundle=require('esbuild')
const read=file=>fs.readFileSync(file,'utf8')
const pics={}
const lines=JSON.parse(read('voice/lines.json'))
const mp3=Object.fromEntries(Object.keys(lines).map(n=>[n,'data:audio/mpeg;base64,'+fs.readFileSync('voice/'+n+'.mp3').toString('base64')]))
const tour=read('src/audio-guide.mjs').replace('__STUDIO_AUDIO__',()=>JSON.stringify(mp3)).replace('__STUDIO_LINES__',()=>JSON.stringify(lines))

{
 const source=read('src/app.mjs')+'\n'+read('src/interact.mjs')+'\n;(()=>{\n'+tour+'\n})()'
 const js=bundle.buildSync({stdin:{contents:source,resolveDir:path.resolve('src')},write:false,bundle:true,platform:'browser',define:{__API__:'false'},format:'iife',target:'safari16'}).outputFiles[0].text
 const page=read('src/page.html').replace('__STYLE__',()=>read('src/style.css')+'\n'+read('src/brand.css').replace('__FONT__',fs.readFileSync('src/PretendardVariable.woff2').toString('base64'))).replace('__SCRIPT__',()=>js.replace('__FOOD_GRID__',()=>fs.readFileSync('src/dishes.webp').toString('base64')).replace('__ASSETS__',()=>JSON.stringify(pics)))
 fs.writeFileSync('local.html',page)
}
const intro="<section id=\"background-film\" aria-label=\"달빛예보 체험\"><video playsinline preload=\"metadata\" poster=\"begin.jpg\" id=\"prologue\" src=\"background.mp4\"></video><div class=\"opening-info\"><div class=\"opening-poster\" role=\"img\" aria-label=\"청계천 축제의 등불이 한복 차림의 두 사람을 따라 골목 찻집의 다과로 이어집니다.\"></div><div class=\"opening-copy\"><p class=\"opening-event\">서울 야간경제 활성화 해커톤</p><h1>달빛예보</h1><h2>축제가 끝나면,<br>골목의 밤이 시작됩니다.</h2><p class=\"opening-roles\">가게의 한정 메뉴를 등록하고<br>손님이 되어 입장해 보세요.</p><p class=\"listen-note\"><svg aria-hidden=\"true\" viewBox=\"0 0 24 24\"><path d=\"M3 9h4l5-5v16l-5-5H3z\" fill=\"currentColor\" stroke=\"none\"/><path d=\"M16 8q4 4 0 8M19 5q7 7 0 14\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.1\" stroke-linecap=\"round\"/></svg>꼭 소리를 들어주세요</p><div class=\"opening-controls\"><button id=\"begin-app\" type=\"button\">바로 체험하기</button><button type=\"button\" id=\"watch-story\">영상 먼저 보기 <small>25초</small></button></div></div></div><button type=\"button\" id=\"skip-film\" hidden>체험으로 건너뛰기</button></section>"
const web=read('local.html').replace('<body>','<body>'+intro)
fs.mkdirSync('docs',{recursive:true})
fs.writeFileSync('docs/index.html',web)
for(const file of ['begin.jpg','background.mp4','lantern.webp'])fs.copyFileSync('intro/'+file,'docs/'+file)
fs.copyFileSync('src/Pretendard-LICENSE.txt','docs/Pretendard-LICENSE.txt')

fs.writeFileSync('docs/.nojekyll','')