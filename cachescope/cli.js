import {readFileSync} from 'node:fs'
import {replay} from './core.js'
try{
  console.log(JSON.stringify(replay(readFileSync(0,'utf8'),Number(process.argv[2]??4)),null,2))
}catch(e){console.error(e.message);process.exitCode=2}
