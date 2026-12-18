import test from 'node:test'
import assert from 'node:assert/strict'
import {simulate} from './retrylab/core.js'
import {analyze} from './spanscope/core.js'
const span=(id,timestamp,duration,parentId)=>({id,timestamp,duration,parentId,traceId:'a'})
const root=span('r',10,100)
test('clip overlapping children and keep uncovered time',()=>{
  const a=analyze([span('b',30,50,'r'),root,span('c',0,40,'r'),span('d',90,40,'r')])
  assert.equal(a.list.find(s=>s.id==='r').self,10)
  assert.equal(a.elapsed,130)
})
test('reject invalid traces',()=>{
  for(const rows of [[],[root,root],[span('a',1,1,'a')],[span('a',1,1,'x')],[span('x',0,-1)]])
    assert.throws(()=>analyze(rows))
})
test('no outage, no amplification',()=>assert.equal(simulate({outage:0}).attempts,4200))
test('six seconds offline without retry',()=>assert.equal(simulate({policy:'none'}).lost,420))
test('all requests terminate within budget',()=>{
  for(const policy of ['none','fixed','jitter']){
    const a=simulate({policy})
    assert.equal(a.success+a.lost,4200)
    assert.ok(a.attempts<=4200*5)
    assert.deepEqual(a,simulate({policy}))
  }
})
