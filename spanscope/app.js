import {analyze} from './core.js'
import {$,stats} from '../ui.js'
const sample=[['checkout',0,480],['authorize',12,112,0],['cart',23,60,0],
  ['inventory',132,240,0],['query',145,196,3],['tax',162,72,0],['receipt',390,65,0]]
let data
const ms=n=>+(n/1000).toFixed(3)
function render(){
  const rows=data.list.filter(s=>(s.name+' '+s.service).toLowerCase().includes($('filter').value.toLowerCase()))
  if($('order').selectedIndex) rows.sort((a,b)=>b.self-a.self)
  $('chart').textContent=rows.length?'':'No matches'
  const hot=data.list.reduce((a,b)=>a.self>=b.self?a:b)
  for(const s of rows){
    const row=document.createElement('div')
    row.className='line'
    row.innerHTML='<div><b></b><br><small></small></div><div class="track"><div class="bar"></div></div><div></div>'
    row.querySelector('b').textContent=s.name
    row.querySelector('small').textContent=s.service+' / L'+s.depth
    row.lastChild.textContent=ms(s.duration)+' / '+ms(s.self)
    const bar=row.querySelector('.bar')
    if(s===hot) bar.classList.add('hot')
    bar.style.width=100*s.duration/(data.elapsed||1)+'%'
    bar.style.marginLeft=100*(s.start-data.start)/(data.elapsed||1)+'%'
    row.title=s.id+' · +'+ms(s.start-data.start)+' ms'
    $('chart').append(row)
  }
}
function load(rows,name){
  data=analyze(rows)
  $('status').textContent=name
  $('filter').value=''
  $('save').report=JSON.stringify(data,null,2)
  stats({Spans:data.list.length,'Elapsed (ms)':ms(data.elapsed),Services:new Set(data.list.map(s=>s.service)).size,
    'Max self (ms)':ms(Math.max(...data.list.map(s=>s.self)))})
  render()
}
$('demo').onclick=()=>load(sample.map(([name,t,d,p],i)=>({traceId:'demo',id:String(i),name,
  timestamp:t*1000,duration:d*1000,parentId:p?.toString(),localEndpoint:{serviceName:['api','auth','store','stock','sql','billing','mail'][i]}})),'Demo · checkout')
$('file').onchange=async e=>{
  const file=e.target.files[0]
  if(!file)return
  try{
    if(file.size>10000000) throw Error('File exceeds 10 MB.')
    load(JSON.parse(await file.text()),file.name)
  }catch(err){$('status').textContent='Import failed. Previous trace retained. '+err.message}
}
$('order').onchange=$('filter').oninput=render
$('demo').click()
