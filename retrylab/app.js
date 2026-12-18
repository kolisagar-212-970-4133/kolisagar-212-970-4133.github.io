import {simulate} from './core.js'
import {$,stats} from '../ui.js'
const policies=['none','fixed','jitter'], names=['No retry','Fixed 1s','Exp. jitter']
const colors=['#c6c6ed','#ff9859','#51efff']
for(const [id,label,min,max,val] of [['rate','Arrivals / s',1,200,70],['capacity','Capacity / s',1,200,100],
  ['outage','Outage (s)',0,30,6],['retries','Retry limit',0,8,4]]){
  const box=document.createElement('label')
  box.innerHTML=label+'<output></output><input id="'+id+'" type="range" min="'+min+'" max="'+max+'" value="'+val+'">'
  $('controls').append(box)
}
const inputs=[...$('controls').querySelectorAll('input')]
$('legend').innerHTML=names.map((n,i)=>'<b style="color:'+colors[i]+'">━ '+n+'</b>').join('　')
function render(){
  const config={}
  inputs.forEach(el=>el.previousSibling.value=config[el.id]=+el.value)
  const runs=policies.map(policy=>simulate({...config,policy}))
  $('save').report=JSON.stringify({config,policies,runs},null,2)
  const peak=Math.max(...runs.flatMap(r=>r.slots.map(s=>s.attempts)))
  const end=Math.max(...runs.map(r=>r.slots.length))-1
  const x=t=>t*900/end
  stats({'Requests':config.rate*60,'Peak attempts / s':peak,'Last second':end})
  $('time').max=end
  $('chart').innerHTML='<svg viewBox="0 0 900 240" role="img" aria-label="Attempts over time"><rect fill="#ff843622" x="'+x(10)+'" width="'+x(config.outage)+'" height="240"/>'+
    runs.map((r,i)=>'<polyline fill="none" stroke-width="4" stroke="'+colors[i]+'" points="'+r.slots.map(s=>x(s.second)+','+(232-220*s.attempts/peak)).join(' ')+'"/>').join('')+
    '<path id="cursor" stroke="white" stroke-dasharray="5 5" d="M0 0V240"/></svg>'
  $('time').oninput=()=>{
    const t=+$('time').value
    $('cursor').setAttribute('transform','translate('+x(t)+' 0)')
    $('probe').value=t+'s　'+runs.map((r,i)=>names[i]+' '+(r.slots[t]?.attempts??0)).join('  /  ')
  }
  $('time').oninput()
  $('runs').innerHTML=runs.map((r,i)=>'<article><b style="color:'+colors[i]+'">'+names[i]+'</b><strong>'+r.lost+' lost</strong>'+
    r.success+' served<br>'+(r.attempts/(60*config.rate)).toFixed(2)+'× traffic<br>P95 delay '+(r.p95===null?'—':r.p95+'s')+'</article>').join('')
}
$('controls').oninput=render
$('reset').onclick=()=>{inputs.forEach(el=>el.value=el.defaultValue);render()}
render()
