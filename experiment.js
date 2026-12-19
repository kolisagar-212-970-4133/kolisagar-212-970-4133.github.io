import {$,stats} from './ui.js'
import {evaluate} from './budgetwatch/core.js'
import {replay} from './cachescope/core.js'
const cache=document.title==='CacheScope'
const samples=cache?['A B C D A E A B A C A D A E A B A C A D A E','A B A C B','A B C D E F A B C D E F']:
 ['requests,errors\n10000,4\n2000,11\n9000,3\n5000,6\n4000,4','requests,errors\n1000,1\n8000,30\n1000,0','requests,errors\n1,1\n999,0']
function card(title,description){
  const el=document.createElement('article')
  el.innerHTML='<h2></h2><p></p><div class="cells"></div>'
  el.firstChild.textContent=title
  el.children[1].textContent=description
  $('results').append(el)
  return el.lastChild
}
function cell(group,good,label){
  const item=document.createElement('span')
  item.className=good?'ok':'bad'
  item.title=label
  item.textContent=good?'✓':'×'
  group.append(item)
}
function draw(){
  $('results').replaceChildren()
  $('status').textContent=''
  $('save').disabled=true
  stats({})
  try{
    const input=$('data').value,n=Number($('value').value)
    const r=cache?replay(input,n):evaluate(input,n)
    if(cache){
      stats({Requests:r.requests,'Unique keys':r.unique,Slots:n})
      for(const x of r.policies){
        const group=card(x.name+'  /  '+(100*x.hitRate).toFixed(1)+'% hits',x.hits+' hits · '+x.misses+' misses · '+x.evictions+' evictions')
        x.trace.forEach((v,i)=>cell(group,v,'Request '+(i+1)+(v?' hit':' miss')))
      }
      const diff=r.policies[1].hits-r.policies[0].hits
      $('status').textContent=diff?(diff>0?'LRU':'FIFO')+' avoids '+Math.abs(diff)+' more misses.':'Both policies have the same hit count.'
    }else{
      stats({Requests:r.total,Errors:r.failed,Allowed:r.allowance,Remaining:r.remaining})
      const group=card((r.passes?'Within target':'Target missed')+'  /  '+r.availability.toFixed(5)+'%',r.burn.toFixed(2)+'× allowed error rate across '+r.rows.length+' intervals')
      r.rows.slice(0,80).forEach(({requests,errors},i)=>{
        if(!requests)return
        cell(group,BigInt(errors)*1000000n<=BigInt(requests)*BigInt(1000000-Math.round(n*10000)), 'Interval '+(i+1)+' · '+errors+' errors / '+requests)
      })
      $('status').textContent=r.passes?r.remaining+' more errors allowed at this volume.':(-r.remaining)+' errors over budget.'
    }
    $('save').report=JSON.stringify(r,null,2)
    $('save').disabled=false
  }catch(e){$('status').textContent=e.message}
}
function reset(){
  const idx=$('sample').selectedIndex
  $('data').value=samples[idx]
  $('value').value=cache?(idx===1?2:4):99.9
  draw()
}
$('sample').onchange=$('reset').onclick=reset
$('data').oninput=$('value').oninput=draw
$('file').onchange=async e=>{
  const f=e.target.files[0]
  if(!f)return
  if(f.size>2000000){$('status').textContent='File exceeds 2 MB. Previous results retained.';return}
  $('data').value=await f.text()
  draw()
}
reset()
