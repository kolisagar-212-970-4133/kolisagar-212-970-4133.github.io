// Zipkin v2 timestamps and durations are integer microseconds.
export function analyze(rows) {
  if (!Array.isArray(rows) || !rows.length || rows.length > 5000)
    throw Error('Expected 1–5,000 Zipkin v2 spans.')
  const spans = new Map()
  for (const s of rows) {
    if (!s || typeof s.id !== 'string' || !s.id || spans.has(s.id) ||
        typeof s.traceId !== 'string' || !s.traceId || s.traceId !== rows[0].traceId ||
        !Number.isSafeInteger(s.timestamp) || s.timestamp < 0 ||
        !Number.isSafeInteger(s.duration) || s.duration < 0 ||
        !Number.isSafeInteger(s.timestamp + s.duration))
      throw Error('Use one trace with unique IDs and integer timestamps and durations.')
    spans.set(s.id, {name:String(s.name || s.id), id:s.id, parent:s.parentId,
      service:String(s.localEndpoint?.serviceName || 'unknown'), start:s.timestamp,
      end:s.timestamp+s.duration, duration:s.duration, children:[]})
  }
  const list = [...spans.values()].sort((a,b)=>a.start-b.start || b.duration-a.duration)
  for (const s of list) {
    if (!s.parent) continue
    if (!spans.has(s.parent)) throw Error('Missing parent span. Export the full trace.')
    spans.get(s.parent).children.push(s)
  }
  for (const s of list) {
    // Merge clipped intervals so parallel children never charge twice.
    let cursor=s.start
    s.self=s.duration
    for (const child of s.children) {
      const end=Math.min(s.end,child.end)
      s.self-=Math.max(0,end-Math.max(cursor,child.start))
      cursor=Math.max(cursor,end)
    }
    let p=s
    const path=[]
    while (p && p.depth===undefined) {
      path.push(p)
      if (path.length>list.length) throw Error('Parent cycle detected.')
      p=spans.get(p.parent)
    }
    let depth=p ? p.depth+1 : 0
    while(path.length) path.pop().depth=depth++
    delete s.children
  }
  return {list,start:list[0].start,elapsed:Math.max(...list.map(s=>s.end))-list[0].start}
}
