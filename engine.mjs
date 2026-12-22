import {check,value,csv,rng,localModel} from './util.mjs'
export const meta={"name":"ContextRewind","port":4312,"persist":true,"assets":[]}
const lines=s=>[...new Set(String(s||'').split('\n').map(s=>s.trim()).filter(Boolean))]
export function run(d){
 const project=String(d.project||'').trim(),goal=String(d.goal||'').trim()
 check(project&&goal,'Enter a workspace and a goal')
 const tasks=lines(d.tasks),decisions=lines(d.decisions),status=lines(d.status)
 const files=status.filter(s=>/^(?:[MADRCU?!]{1,2})\s/.test(s)),commits=status.filter(s=>/^[a-f0-9]{6,40}\s/.test(s))
 const next=tasks[0]||(files.length?'Review '+files[0].replace(/^\S+\s+/,''):'Check the goal and plan the next task')
 const branch=String(d.branch||'No branch recorded')
 const summary=['# '+project,goal,'Branch · '+branch,'## Next action',next,'## Tasks',...tasks.map(x=>'- [ ] '+x),'## Decisions',...decisions.map(x=>'- '+x),'## Git',...status].join('\n\n')
 return {title:project+' / '+goal,project,goal,tasks,decisions,status,branch,files,commits,next,summary,date:new Date().toISOString()}
}
