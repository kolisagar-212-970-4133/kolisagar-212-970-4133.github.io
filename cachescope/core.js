// Map preserves insertion order. LRU promotes hits, FIFO leaves them in place.
export function replay(input,capacity=4){
  if(!Number.isInteger(capacity)||capacity<1||capacity>512) throw Error('Use 1–512 slots.')
  const keys=input.trim().split(/[\s,]+/).filter(Boolean)
  if(!keys.length||keys.length>50000) throw Error('Enter 1–50,000 keys.')
  const unique=new Set(keys).size
  const policies=['FIFO','LRU'].map(name=>{
    const cache=new Map(), trace=[]
    let hits=0,evictions=0
    for(const key of keys){
      const hit=cache.has(key)
      if(hit){
        hits++
        if(name==='LRU') cache.delete(key)
      }else if(cache.size===capacity){
        cache.delete(cache.keys().next().value)
        evictions++
      }
      cache.set(key,true)
      if(trace.length<80) trace.push(hit)
    }
    return {name,hits,misses:keys.length-hits,evictions,hitRate:hits/keys.length,trace}
  })
  return {requests:keys.length,unique,capacity,policies}
}
