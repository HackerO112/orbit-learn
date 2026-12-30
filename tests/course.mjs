import fs from 'node:fs'
import assert from 'node:assert/strict'
const root=process.cwd()+'/docs/'
const {evaluate}=await import(root+'python/runner.js')
const get=name=>fs.readFileSync(root+name,'utf8')
const js=get('course.js')+'\n'+get('exams.js')+'\n'+get('app.js').match(/^const starter=.*$/m)[0]
const data=new Function(js+'\nreturn {lessons,byCourse,questions,written,challenges,starter}')()
for(const [c,items] of data.byCourse.entries()){
 console.log('course',c,items.length,'lessons')
 for(const l of items){
 assert(l.rule&&l.en&&l.hi&&l.ex&&l.steps.length===3&&l.qs.length===2)
 for(const q of l.qs){
 assert(q.q&&q.a&&q.why&&q.choices.length===new Set(q.choices).size)
 }
 if(c===2){const r=await evaluate({code:l.ex});assert(!r.error&&r.out,l.title+' '+r.error)}
 }
}
for(const w of data.written){
 assert.equal(w.length,12)
 w.forEach(([q,a],i)=>assert.equal(a.split('|').length,i<7?4:7,q))
}
let tests=0
for(const [i,t] of data.challenges.entries()){
 let res=await evaluate({code:data.starter(i,true),fn:t[2],tests:t[5]})
 assert(!res.error&&res.results.length===t[5].length&&res.results.every(r=>r.ok))
 tests+=res.results.length
 let bad=await evaluate({code:data.starter(i,false),fn:t[2],tests:t[5]})
 assert(bad.results.some(r=>!r.ok))
}
console.log('Checked all questions:',Object.keys(data.questions).length,'written questions:',data.written.flat().length,'coding tests:',tests)
let error=await evaluate({code:'print(1/0)'})
assert(error.error.includes('ZeroDivisionError'))
let input=await evaluate({code:'a=int(input())\nb=int(input())\nprint(a+b)',input:'4\n5'})
assert.equal(input.out,'9')
let assets=new Function(get('sw.js').split('const paths=')[0].replace('self.registration.scope',"'/'")+';return assets')()
assert(assets.every(p=>fs.existsSync(root+p)))
console.log('Checked input, errors and offline file references')
