import {readFileSync} from 'node:fs'
import {evaluate} from './core.js'
try{
  const {rows,...summary}=evaluate(readFileSync(0,'utf8'),Number(process.argv[2]??99.9))
  console.log(JSON.stringify(summary,null,2))
  if(!summary.passes) process.exitCode=1
}catch(e){console.error(e.message);process.exitCode=2}
