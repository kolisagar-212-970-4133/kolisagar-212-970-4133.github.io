export const $=id=>document.getElementById(id)
export function stats(values){
  $('stats').replaceChildren()
  for(const [label,value] of Object.entries(values)){
    const node=document.createElement('div')
    const num=document.createElement('strong')
    num.textContent=value
    node.append(num,label)
    $('stats').append(node)
  }
}
$('save')?.addEventListener('click',()=>{
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([$('save').report],{type:'application/json'}))
  a.download=document.title+'.json'
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),1000)
})
