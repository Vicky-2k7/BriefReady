import {review} from './engine.ts'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const cases=fs.readFileSync('cases.txt','utf8').trim().split('\n').slice(1)
const expected=['Website','Landing page','Contact form','Shop','','App','','','','Search','','','','','','','pages>','Search>','>','>','pages','Search Filters','','Website']
const checks=['pages','deadline','destination','method','modern','simple','ASAP','budget','Excluded','Excluded','Blog','Login','deadline','pages','owner:copy','Ads','pages','Excluded','ASAP','owner','pages','Filters','handoff','budget']
let count=0
assert.equal(cases.length,24)
cases.forEach((line,i)=>{
 line.split('|')[0].split(' → ').forEach((text,j)=>{
  if(text==='[delete clause]')text=''
  const a=review(text),tasks=a.filter(f=>f.kind==='Task').map(f=>f.key)
  assert.equal(tasks.join(' '),expected[i].split('>')[j],text)
  count+=tasks.length
  for(const f of a)if(f.start>=0)assert.equal(text.slice(f.start,f.start+f.quote.length),f.quote)
  if(j||!line.includes('→'))assert(a.some(f=>[f.kind,f.key,f.label].includes(checks[i])),text)
  if([12,13,14,15].includes(i))assert(a.some(f=>f.kind==='Unclear'&&f.priority===0))
  if(i===22)assert(a.some(f=>f.key==='deadline'&&f.kind==='Missing'))
 })
})
console.log(cases.length,'cases passed;',count,'expected positive task occurrences matched across 28 states')
for(const msg of ['Do we need a blog?','Login or chat','No search and no ads','We already have a website','Maybe search','Existing website','Do not include ads','Search instead of chat','No payments. Add payments.','Thinking of a blog','Can we add chat?','A blog if needed'])assert(!review(msg).some(a=>a.kind==='Task'),msg)
console.log('12 additional ambiguity and exclusion checks passed')
assert.deepEqual(review('Build a three-page site with a contact form.').filter(a=>a.kind==='Task').map(a=>a.label),['three-page website','Contact form'])
