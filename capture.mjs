import {execFileSync} from 'node:child_process'
import {basename} from 'node:path'
import {writeFileSync} from 'node:fs'
const git=(...args)=>execFileSync('git',['--no-pager','-c','core.fsmonitor=false',...args],{encoding:'utf8'}).trimEnd()
const project=basename(git('rev-parse','--show-toplevel'))
const branch=git('branch','--show-current')||git('rev-parse','--short','HEAD')
const status=git('status','--short')+'\n'+git('log','-8','--oneline')
writeFileSync('checkpoint.json',JSON.stringify({project,branch,status},null,2),{flag:'wx'})
console.log('Import checkpoint.json in Git context.')
