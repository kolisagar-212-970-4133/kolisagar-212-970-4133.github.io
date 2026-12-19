import test from 'node:test'
import assert from 'node:assert/strict'
import {replay} from './cachescope/core.js'
import {evaluate} from './budgetwatch/core.js'
test('LRU promotes on hit',()=>assert.deepEqual(replay('a b a c a',2).policies.map(p=>p.hits),[1,2]))
test('FIFO can beat LRU',()=>assert.deepEqual(replay('a b a c b',2).policies.map(p=>p.hits),[2,1]))
test('cache rejects invalid sizes and empty input',()=>{
  for(const n of [0,1.1,513])assert.throws(()=>replay('a',n))
  assert.throws(()=>replay(' '))
})
test('long traces retain full counters',()=>assert.equal(replay('a '.repeat(101)).policies[0].hits,100))
const run=s=>evaluate('requests,errors\n'+s)
test('weight by traffic and include exact threshold',()=>assert.equal(run('1,1\n999,0').remaining,0))
test('fractional allowance rounds down',()=>assert.equal(run('999,1').passes,false))
test('reject impossible or missing data',()=>{
  for(const s of ['2,3','1,-1','0,0','1,2,3',''])assert.throws(()=>run(s))
})
test('four decimal target',()=>assert.equal(evaluate('requests,errors\n1000000,1',99.9999).passes,true))
