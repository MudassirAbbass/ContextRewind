'use strict'
const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s))
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const pct=n=>(100*n).toFixed(1)+'%'
function table(cols,rows){return '<div class="scroll"><table><thead><tr>'+cols.map(c=>'<th>'+esc(c)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(c=>'<td>'+esc(c)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'}
function stats(pairs){return '<div class="stats">'+pairs.map(([k,v])=>'<div><small>'+esc(k)+'</small><strong>'+esc(v)+'</strong></div>').join('')+'</div>'}
function bar(label,v,note){return '<div class="bar"><span>'+esc(label)+'</span><meter min="0" max="1" value="'+Math.max(0,Math.min(1,Number(v)||0))+'"></meter><b>'+esc(note)+'</b></div>'}
function download(name,data,mime='text/plain'){
 const a=document.createElement('a'),u=URL.createObjectURL(new Blob([data],{type:mime}))
 a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),2000)
}
const err=e=>{$('#error').textContent=e?.message||String(e);$('#error').scrollIntoView({block:'nearest'})}
async function api(data,path='run',method='POST'){
 const r=await fetch('/api/'+path,{method,headers:{'Content-Type':'application/json','X-Session':$('meta[name=session]').content},body:JSON.stringify(data)})
 const body=await r.json()
 if(!r.ok)throw Error(body.error||'Request failed')
 return body
}
let result
function show(body){
 result=body;$('#error').textContent='';$('#export').hidden=false
 $('#output').innerHTML='';render(body)
 $('#output').classList.remove('reveal');void $('#output').offsetWidth;$('#output').classList.add('reveal')
}
async function submit(data){
 if(document.body.classList.contains('busy'))return
 $('#error').textContent='';document.body.classList.add('busy')
 try{show(await api(data))}catch(e){err(e)}finally{document.body.classList.remove('busy')}
}
function readFile(id,target){
 $(id).onchange=async e=>{try{const f=e.target.files[0];if(!f)return;if(f.size>4000000)throw Error('Choose a smaller file');$(target).value=await f.text();$(target).dispatchEvent(new Event('input'))}catch(error){err(error)}}
}
$('#export').onclick=()=>download(document.title.split(' ')[0]+'.json',JSON.stringify(result,null,2),'application/json')
$('#close').onclick=()=>$('#drawer').close()
async function historyList(){
 const items=await api(undefined,'history','GET')
 $('#jobs').innerHTML=items.map(row=>'<article><small>'+esc(new Date(row.stamp).toLocaleString())+'</small><p>'+esc(row.title)+'</p><div class="line"><button data-open="'+row.id+'">View</button><button class="quiet" data-del="'+row.id+'">Delete</button></div></article>').join('')||'<p>No saved work yet.</p>'
 all('[data-open]').forEach(b=>b.onclick=async()=>{show(await api(undefined,'history/'+b.dataset.open,'GET'));$('#drawer').close()})
 all('[data-del]').forEach(b=>b.onclick=async()=>{if(confirm('Delete this local result?')){await api(undefined,'history/'+b.dataset.del,'DELETE');await historyList()}})
}
$('#history').onclick=async()=>{await historyList();$('#drawer').showModal()}
window.addEventListener('unhandledrejection',e=>err(e.reason))
window.addEventListener('error',e=>err(e.message))
const sample={"project":"Example / Terrain","goal":"Restore offline map tiles","tasks":"Reproduce a missing tile in airplane mode\nAdd a cache eviction test\nReview the patch","decisions":"Keep the last successful tile on disk\nUse a 24-hour refresh window","branch":"fix/tile-cache","status":" M src/tiles.js\n?? test/cache.js\n92bc7a Add disk fallback"}
const keys=['project','goal','tasks','decisions','branch','status']
function fill(d){for(const k of keys)$('#'+k).value=Array.isArray(d[k])?d[k].join('\n'):d[k]||''}
$('#import').onchange=async e=>{const d=JSON.parse(await e.target.files[0].text());for(const k of keys)if(d[k]!=null)$('#'+k).value=[d[k]].flat().join('\n')}
$('#save').onclick=()=>submit(Object.fromEntries(keys.map(k=>[k,$('#'+k).value])))
$('#new').onclick=()=>fill({})
function render(d){
 $('#output').innerHTML='<span class="tag">'+esc(d.project)+' / '+esc(d.branch)+'</span><h2>'+esc(d.goal)+'</h2><small>'+esc(new Date(d.date).toLocaleString())+'</small><blockquote>'+esc(d.next)+'</blockquote><h3>Open tasks</h3>'+d.tasks.map((t,i)=>'<label><input class="task" type="checkbox" value="'+i+'"> '+esc(t)+'</label>').join('')+'<h3>Decisions</h3>'+d.decisions.map(t=>'<p>↳ '+esc(t)+'</p>').join('')+'<h3>Working tree · '+d.files.length+' changes</h3><pre>'+esc(d.status.join('\n')||'No status recorded')+'</pre><div class="line"><button id="resume">Resume unfinished work</button><button class="quiet" id="md">Handoff .md</button></div>'
 $('#resume').onclick=()=>{fill({...d,tasks:d.tasks.filter((t,i)=>!all('.task')[i].checked)});$('#goal').focus()}
 $('#md').onclick=()=>download('checkpoint.md',d.summary)
}
fill(sample);submit({...sample,save:false})
