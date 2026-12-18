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
const intro='<section id="background-film" aria-label="축제와 골목 이야기"><video playsinline preload="metadata" poster="begin.jpg" id="prologue" src="background.mp4"></video><button type="button" id="watch-story">배경 영상 보기　25초</button><button id="begin-app" type="button">바로 체험하기</button></section>'
const web=read('local.html').replace('<body>','<body>'+intro)
fs.mkdirSync('docs',{recursive:true})
fs.writeFileSync('docs/index.html',web)
for(const file of ['begin.jpg','background.mp4'])fs.copyFileSync('intro/'+file,'docs/'+file)
fs.copyFileSync('src/Pretendard-LICENSE.txt','docs/Pretendard-LICENSE.txt')

fs.writeFileSync('docs/.nojekyll','')