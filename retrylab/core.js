// One time slot = one second. Attempts beyond capacity are rejected immediately.
export function simulate({rate=70, capacity=100, outage=6, retries=4, seed=42, policy='jitter'}={}) {
  if (![rate,capacity,outage,retries,seed].every(Number.isSafeInteger) ||
      rate<1 || rate>500 || capacity<1 || capacity>500 || outage<0 || outage>30 ||
      retries<0 || retries>8 || !['fixed','jitter','none'].includes(policy))
    throw Error('Invalid simulation parameters')
  const random=()=> (seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296
  const queue=[], slots=[], delays=[]
  let attempts=0, lost=0
  for(let t=0;t<60 || t<queue.length;t++) {
    const jobs=queue[t] || []
    if(t<60) for(let i=0;i<rate;i++) jobs.push({birth:t,retry:0})
    const limit=t>=10 && t<10+outage ? 0 : capacity
    attempts+=jobs.length
    slots.push({second:t,attempts:jobs.length,accepted:Math.min(jobs.length,limit),limit})
    jobs.forEach(({birth,retry},i)=>{
      if(i<limit) delays.push(t-birth)
      else if(policy==='none' || retry===retries) lost++
      else {
        const wait=policy==='fixed' ? 1 : 1+Math.floor(random()*2**(retry+1))
        ;(queue[t+wait]??=[]).push({birth,retry:retry+1})
      }
    })
  }
  delays.sort((a,b)=>a-b)
  return {slots,attempts,lost,success:delays.length,p95:delays[Math.ceil(.95*delays.length)-1]??null}
}
