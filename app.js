import {$,stats} from './ui.js'
$('refresh').onclick=async()=>{
  $('refresh').disabled=true
  $('status').textContent='Reading GitHub…'
  try{
    const response=await fetch('https://api.github.com/users/kolisagar-212-970-4133',{cache:'no-store',signal:AbortSignal.timeout(8000)})
    if(!response.ok)throw Error()
    const u=await response.json()
    stats({'Public repos':u.public_repos,Followers:u.followers,Following:u.following,'Public gists':u.public_gists})
    $('status').textContent='GitHub API · fetched '+new Date().toLocaleString()
  }catch{
    $('status').textContent='GitHub data unavailable. Try again later.'
    stats({})
  }finally{$('refresh').disabled=false}
}
$('refresh').click()
for(const button of document.querySelectorAll('#filters button')){
  button.onclick=()=>{
    for(const b of document.querySelectorAll('#filters button')) b.setAttribute('aria-pressed',String(b===button))
    for(const card of document.querySelectorAll('article')) card.hidden=button.textContent!=='All'&&button.textContent!==card.dataset.group
  }
}
