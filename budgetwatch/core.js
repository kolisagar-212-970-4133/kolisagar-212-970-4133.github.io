// A row represents a time bucket. Weight by requests rather than averaging percentages.
export function evaluate(input,target=99.9){
  if(!Number.isFinite(target)||target<=0||target>=100||Math.abs(target*10000-Math.round(target*10000))>1e-7)
    throw Error('Target must be between 0 and 100 with up to four decimal places.')
  const lines=input.trim().split(/\r?\n/)
  if(lines.shift()?.trim()!=='requests,errors'||!lines.length||lines.length>50000)
    throw Error('Use requests,errors as the header and 1–50,000 data rows.')
  let total=0,failed=0
  const rows=lines.map((line,i)=>{
    if(!/^\d+,\d+$/.test(line.trim())) throw Error('Expected two nonnegative integers on line '+(i+2))
    const [requests,errors]=line.split(',').map(Number)
    total+=requests
    failed+=errors
    if(errors>requests||!Number.isSafeInteger(total)) throw Error('Invalid counts on line '+(i+2))
    return {requests,errors}
  })
  if(!total)throw Error('No traffic to evaluate.')
  const ppm=1000000-Math.round(target*10000)
  const allowance=Number(BigInt(total)*BigInt(ppm)/1000000n)
  return {target,total,failed,allowance,remaining:allowance-failed,passes:failed<=allowance,
    availability:100*(1-failed/total),burn:failed/total*1000000/ppm,rows}
}
