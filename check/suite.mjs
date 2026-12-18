import * as cases from './line-rules.mjs'
for (const [name, test] of Object.entries(cases)) {
  await test()
  console.log(name, 'passed')
}
