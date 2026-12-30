import fs from 'node:fs'
import assert from 'node:assert/strict'

const scripts = ['icons', 'course', 'exams', 'app'].map(name =>
  fs.readFileSync('docs/' + name + '.js', 'utf8')).join('\n')
const clicks = [], instances = {}, store = {}
const world = {
  document: {
    addEventListener: (kind, handler) => clicks.push(handler),
    querySelector(key) {
      if (['#working', '#slider', '#run'].includes(key)) return null
      return instances[key] ??= {
        innerHTML: '', close() { this.open=false }, showModal() { this.open=true },
        addEventListener() {}, querySelector() { return null }
      }
    },
    querySelectorAll: () => []
  },
  window: {addEventListener() {}, scrollTo() {}},
  localStorage: {getItem: k => store[k], setItem(k,v) {store[k]=v}},
  location: {value:'', get hash(){return this.value}, set hash(v){this.value='#'+v}},
  navigator: {}, setInterval() {}, clearInterval() {}
}
const test = `
const tap = async cmd => clicks[0]({target:{closest:()=>({dataset:{do:cmd}})}})
for (const c of [0,1]) {
  newExam(c)
  render()
  const e = S.exams[c]
  assert.equal(e.items.length, 12)
  const opt = e.items[0]
  await tap("examPick:" + opt.opts.indexOf(questions[opt.key].a))
  await tap("examJump:12")
  e.answers[12] = 'Written work'
  await tap("confirmSubmit")
  assert(modal.open && modal.innerHTML.includes('Submit paper'))
  assert(modal.innerHTML.includes('1 / 5 answered'))
  await tap("submit")
  assert(main.innerHTML.includes('results'))
  assert(validate(S).exams[c].finished)
  assert.equal(points(e).total, 1)
  e.marks[12] = 3
  assert.equal(points(e).total, 4)
  console.log('Passed mock', c+1)
}
`
const AsyncFunction = Object.getPrototypeOf(async()=>{}).constructor
await new AsyncFunction(...Object.keys(world),'clicks','assert',scripts+'\n'+test)(...Object.values(world),clicks,assert)
