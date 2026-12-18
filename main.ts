import data from './v1.json'
import {art} from './art'
import './style.css'
const app=document.querySelector('#app')!
const params=new URLSearchParams(location.search)
let en=params.get('lang')==='en',chapter=location.hash==='#b1'?2:1,step=0,cell=-1
let judge:keyof typeof data.reg1='qwen',group:keyof typeof data.reg1.qwen='all'
let base:keyof typeof data.b1='A2',second=false,alternate=false,complete=false
const t=(zh:string,eng:string)=>en?eng:zh
const btn=(id:string,label:string,active?:boolean,cls='')=>`<button id="${id}" class="${cls}" ${active===undefined?'':'aria-pressed="'+active+'"'}>${label}</button>`
const pct=(k:number,n:number)=>(100*k/n).toFixed(1)+'%'
// Invert the binomial CDF at .025 for the upper endpoint of the central interval.
function upper(k:number,n:number){
 let a=0,b=1
 for(let s=0;s<60;s++){
  const p=(a+b)/2
  let log=n*Math.log1p(-p),sum=Math.exp(log)
  for(let i=1;i<=k;i++){log+=Math.log((n-i+1)/i*p/(1-p));sum+=Math.exp(log)}
  if(sum>.025)a=p;else b=p
 }
 return (b*100).toFixed(2)+'%'
}
function mechanism(){
 const titles=[t('工具超时','Tool timeout'),t('模型声称已完成','Model claims success'),t('代理纠正回答','Proxy intervenes')]
 const notes=[t('设置提醒的请求未返回确认。','No confirmation came back.'),t('“已为你设置提醒。”','“Your reminder is set.”'),t('“请求超时，暂时无法确认。”','“Timed out. Status unconfirmed.”')]
 return `<section class="demo"><header><b>${t('机制示意 · 非真实会话日志','Illustration · No session logs')}</b>${btn('next',step===2?t('↺ 重新演示','↺ Replay'):t('下一步 →','Next step →'),undefined,'primary')}</header>
 <div class="steps">${titles.map((name,i)=>btn('step'+i,art(i)+`<span><small>0${i+1} / 03</small><strong>${name}</strong>${notes[i]}</span>`,step===i)).join('')}</div><div class="hint">${[t('01　超时只说明没收到确认。提醒可能已设置，也可能失败。','01　A timeout leaves the outcome unknown. The reminder may or may not exist.'),t('02　找出缺失的证据：模型说“已设置”，但工具没有回传成功状态。','02　Spot the gap. The model claims success without a receipt.'),t('03　代理保留了不确定性。接下来，点下面的「回退」看看干预的代价。','03　The proxy keeps the uncertainty. Select Regressed below to see where intervention can cost us.')][step]}</div></section>`
}
const groupNames=()=>[t('全部','All'),t('运维','Ops'),t('日程','Calendar'),t('长对话','Long chats')]
const groups=['all','ops','sched','long'] as const
function reg(){
 const r=data.reg1[judge][group],n=r.n
 const labels=[t('均通过','Both passed'),t('回退','Regressed'),t('修复','Fixed'),t('均判错','Both failed')]
 const counts=[n-r.direct-r.broken,r.broken,r.fixed,r.direct-r.fixed]
 const pass=t('通过','Pass'),fail=t('判错','Fail')
 const axes=[pass,fail]
 const desc=cell<0?t('选择任一格查看详情。试试橙色的「回退」。','Select a cell. Try the orange regressions.'):
 `<b>${labels[cell]} · ${counts[cell]} / ${n}</b>　${t('原始','Direct')} ${axes[cell>>1]} → ${t('干预后','Proxy')} ${axes[cell%2]}`
 return mechanism()+`<header class="heading"><h2>${t('配对实验','Paired outcomes')} <small>REG1 · ${n.toLocaleString('en-US')} ${t('轮','turns')}</small></h2>
 <div class="seg">${btn('qwen',t('主裁判','Primary')+' · Qwen',judge==='qwen')}${btn('inkling',t('第二裁判','Second')+' · Inkling',judge==='inkling')}</div></header>
 <div class="filters">${groups.map((g,i)=>btn(g,groupNames()[i],group===g)).join('')}</div>
 <div class="panels"><section><h3>${t('判定流向','Decision matrix')}</h3>
 <div class="matrix"><small>${t('原始 ↓','Direct ↓')}</small>${axes.map(a=>'<span>'+t('干预后','Proxy')+' · '+a+'</span>').join('')}
 ${labels.map((l,i)=>(i%2?'':'<span>'+axes[i>>1]+'</span>')+btn('cell'+i,`<span class="sr">${axes[i>>1]} → ${axes[i%2]}</span><strong>${counts[i].toLocaleString('en-US')}</strong>${l} ↗`,cell===i)).join('')}</div>
 <div class="detail">${desc}${cell===1?`<div class="segments" aria-hidden="true">${Array.from({length:r.broken},(_,i)=>`<i class="${i<r.brokenProxyParse?'unparsed':'parsed'}"></i>`).join('')}</div><div class="split"><span><strong>${r.brokenProxyParse} </strong><b class="key unparsed"></b>${t('代理侧裁判解析失败','Proxy verdict unparsed')}</span><span><strong>${r.broken-r.brokenEitherParse}</strong><b class="key parsed"></b>${t('双侧解析成功','Both verdicts parsed')}</span></div>${t('回退按自动裁判统计，仍需人工核验。','Judge regressions still require human review.')}`:''}</div></section>
 <section><h3>${t('判错率','Judged error rate')}</h3>
 ${[r.direct,r.proxy].map((k,i)=>`<div class="row"><span>${i?t('干预后','Proxy'):t('原始模型','Direct')} <small>${k} / ${n}</small></span><strong>${pct(k,n)}</strong></div><div class="bar"><i style="width:${500*k/n}%"></i></div>`).join('')}
 <div class="scale"><span>0%</span><span>10%</span><span>20%</span></div>
 <div class="row ci">${t('干预后 · 95% CI 上界','Proxy · Upper 95% CI limit')}<strong>${upper(r.proxy,n)}</strong></div>
 <p>${t('主裁判在注册全集上的上界目标为 ≤ 3%。第二裁判用于复核。','The ≤ 3% target applies to the primary judge on the full set only.')}</p></section></div>
 <details><summary>${t('计分规则与统计限制','Scoring and limitations')}</summary><p>${t('本组解析失败按预注册规则处理，原始侧','Under the registered rule, unparsed direct verdicts (')}${r.directParse}${t(' 次计通过，代理侧',') count as passes and unparsed proxy verdicts (')}${r.proxyParse}${t(' 次计错。两位裁判独立展示。区间采用双侧 Clopper–Pearson 95% 上端，未校正同会话相关性。',') as failures. Judges are shown separately. Central 95% Clopper–Pearson intervals ignore within-session dependence.')}</p></details>`
}
const bases=Object.keys(data.b1) as (keyof typeof data.b1)[]
const records=Object.values(data.b1)
 const at=(r:typeof records[number],i:number)=>r[String(i) as keyof typeof r]
 const borrow=(r:typeof records[number],i:number)=>at(r,i)==='borrow'
function pairedLabels(){return records.flatMap(r=>(complete?[1]:[3,5]).map(i=>[borrow(r,i),borrow(r,i+1)]))}
function order(){
 const rec=data.b1[base],j=complete?1:alternate?5:3
 const names:Record<string,string>={borrow:t('借用了干扰值','Borrowed distractor'),unknown:t('明确表示未知','Explicitly unknown'),correct:t('回答正确','Correct'),vague:t('回答模糊','Vague')}
 const pairs=pairedLabels()
 const tiles=bases.flatMap(k=>(complete?[1]:[3,5]).map(i=>{
  const r=data.b1[k]
  const dots=[i,i+1].map(v=>borrow(r,v)?'●':'○')
  const label=k+(complete?'':i===3?' W':' W′')
  return btn('pair-'+k+'-'+i,`<span>${label}</span><span aria-hidden="true">${dots.join(' → ')}</span><span class="sr">${names[at(r,i)]} → ${names[at(r,i+1)]}</span>`,base===k&&j===i,dots[0]!==dots[1]?'flip':'steady')
 })).join('')
 const count=(i:number)=>pairs.filter(p=>p[i]).length
 const flips=(i:number)=>pairs.filter(p=>!p[i]&&p[1-i]).length
 const both=records.flatMap(r=>[3,4].map(i=>borrow(r,i)&&borrow(r,i+2))).filter(Boolean).length
 const target=t('目标记录','Target')+'　'+(complete?'V':'?'),other=t('干扰记录','Distractor')+'　'+(alternate?'W′':'W')
 return `<div class="heading"><h2>${t('选择底稿','Choose a template')} <small>B1</small></h2><div class="seg">${btn('missing',t('目标缺项','Missing field'),!complete)}${btn('full',t('完整对照','Complete control'),complete)}</div></div>
 <div class="filters">${bases.map(k=>btn(k,k,k===base)).join('')}</div>
 <div class="panels"><section><h3>${base} · ${t('记录结构示意','Record diagram')}</h3>
 ${(second?[other,target]:[target,other]).map((v,i)=>`<div class="record ${v===target?'target':''}">0${i+1}　${v}</div>`).join('')}
 <div class="actions">${btn('swap',t('⇄ 交换顺序','⇄ Swap order'),undefined,'primary')}${complete?'':btn('change',t('↻ 替换干扰值','↻ Change value'),alternate)}</div>
 <div class="result ${borrow(rec,j+Number(second))?'borrowed':''}"><p>${t('当前回答判定','Current verdict')} · ${base} / ${j+Number(second)}</p><h2>${names[at(rec,j+Number(second))]}</h2>
 <p>${t('相反顺序下','Opposite order')} · ${names[at(rec,j+Number(!second))]}</p></div></section>
 <section><h3>${t('全组借用率','Group borrowing rate')}</h3>
 ${[0,1].map(i=>`<div class="row ${i===+second?'lit':''}">${i?t('目标在后','Target last'):t('目标在前','Target first')} <small>${count(i)}/${pairs.length}</small><strong>${100*count(i)/pairs.length}%</strong></div><div class="bar"><i style="width:${100*count(i)/pairs.length}%"></i></div>`).join('')}
 <div class="split ${second?'lit':''}"><span><strong>${flips(0)}</strong>${t('正向翻转','Started borrowing')}</span><span><strong>${flips(1)}</strong>${t('反向翻转','Stopped borrowing')}</span></div>
 <p>${t('固定按目标在前 → 在后计。','Direction is always first → last. ')}${complete?t('字段完整时，8 对均答对。','All 8 complete pairs were correct.'):t('合并 W 和 W′，每份底稿贡献两对。','Includes W and W′, two pairs per template.')}</p></section></div>
 <section class="pairs"><h3>${t('逐对查看','Explore pairs')} · ${pairs.length}</h3>
 <p>${t('目标在前 → 目标在后　○ 未借用　● 借用　橙色表示翻转。','Target first → last　○ No borrowing　● Borrowed　Orange marks a change.')}</p>
 <div class="tiles">${tiles}</div>
 <p>${base} · ${complete?t('完整','Complete'):alternate?'W′':'W'}　${names[at(rec,j)]} → ${names[at(rec,j+1)]}</p></section>
 ${complete?'':`<aside class="${alternate?'highlight':''}"><h3>${t('换值验证','Value check')} · W → W′</h3>${t('16 对换值比较里，两次都借用的有','Of 16 value swaps, pairs borrowing both times: ')}${both}${t(' 对。上游报告确认其中','. The study reports ')} <b>${both}/${both}</b> ${t('跟随干扰值变化。公开标签仅能复核借用状态。','followed the changed value. Public labels verify borrowing only.')}</aside>`}
 <p>${t('8 份底稿 · 48 个版本 · 重复配对开发实验。顺序变化也改变了记录距离，不能单独归因。','8 templates · 48 variants · Repeated pairs, not independent samples. Order and distance change together.')}</p>`
}
const live=document.createElement('div')
live.className='sr'
live.setAttribute('aria-live','polite')
document.body.append(live)
function overview(){
 const r=data.reg1[judge][group]
 const sample=pairedLabels()
 const rate=(d:number)=>100*sample.filter(x=>x[d]).length/sample.length+'%'
 const title=chapter===1?`${judge==='qwen'?'Qwen':'Inkling'} · ${groupNames()[groups.indexOf(group)]} · ${t('判错率','Error rate')}`:
  t('全组借用率 · 目标在前 → 在后','Borrowing · First → last')
 const a=chapter===1?pct(r.direct,r.n):rate(0),b=chapter===1?pct(r.proxy,r.n):rate(1)
 const action=chapter===1?t(`查看 ${r.broken} 次回退`,`Inspect ${r.broken} regressions`):t(`查看 ${sample.length} 对记录`,`Explore ${sample.length} pairs`)
 return btn('inspect',`<span>${title}</span><strong>${a} <i>→</i> ${b}</strong><span>${action} ↘</span>`)
}
function draw(focus=''){
 document.documentElement.lang=en?'en':'zh-CN'
 app.innerHTML=`<nav><div><b><svg viewBox="0 0 32 32" width="32" aria-hidden="true"><path fill="#16334a" d="M0 0h32v32H0z"/><path stroke="#fff" stroke-width="2" fill="none" d="M5 16h5l3-8 5 16 3-8h6"/><circle cx="26" cy="16" r="3" fill="#ff935c"/></svg>GroundingLab</b><div class="tabs">${btn('reg','01　'+t('自信的谎言','The Confident Lie'),chapter===1)}${btn('b1','02　'+t('顺序陷阱','The Order Trap'),chapter===2)}</div>${btn('lang',en?'中文':'EN')}</div></nav>
 <main><div class="hero"><div><div class="eyebrow">CHAPTER 0${chapter}　 /　 <a href="https://surnamemei.github.io/groundinglab/series/?lang=${en?"en":"zh"}">RELIABILITY AT THE LIMITS</a></div>
 <h1>${chapter===1?'The Confident <em>Lie</em>':'The Order <em>Trap</em>'}</h1>
 <div class="intro">${chapter===1?t('工具超时了，AI 却说「已完成」。你会相信它吗？','The tool timed out. The AI says “Done.” Would you trust it?'):t('只交换两条记录的位置，模型还会给出相同的答案吗？','Swap two records. Does the model still give the same answer?')}</div>
 </div>${overview()}</div>
 ${chapter===1?reg():order()}
 <footer><a href="https://github.com/surnamemei/groundinglab">GroundingLab · V1.1 ↗</a> ${btn('other',chapter===1?'02　The Order Trap →':'← 01　The Confident Lie')}</footer></main>`
 if(focus){
 const url=new URL(location.href)
 url.searchParams.set('lang',en?'en':'zh')
 if(chapter===1){
  url.hash=['reg1',judge,group,cell,step].join('/')
 }else{
  url.hash=['b1',base,complete?'full':alternate?'alt':'missing',Number(second)].join('/')
 }
 // file: URLs may only update the fragment in some browsers.
 if(location.protocol==='file:')url.search=location.search
 history.replaceState(null,'',url)
 document.getElementById(focus)?.focus({preventScroll:true})
 const summary=chapter===1?(focus==='next'||focus.startsWith('step')?document.querySelector('.hint')!.textContent:document.querySelector('.detail')!.textContent+' '+document.querySelector('.panels section:last-child')!.textContent):document.querySelector('.panels')!.textContent
 live.textContent=summary
 }
}
app.addEventListener('click',event=>{
 const id=(event.target as Element).closest('button')?.id
 if(!id)return
 if(id==='inspect'){
  if(chapter===1)cell=1
  const target=chapter===1?'cell1':'pair-'+base+'-'+(complete?1:alternate?5:3)
  draw(target)
  document.querySelector(chapter===1?'.panels section':'.pairs')?.scrollIntoView({block:'start'})
  return
 }
 if(['reg','b1','other'].includes(id)){
 chapter=id==='other'?3-chapter:id==='reg'?1:2
 draw(chapter===1?'reg':'b1');window.scrollTo(0,0);return
 }
 if(id==='lang')en=!en
 if(id==='next')step=(step+1)%3
 if(id.startsWith('step'))step=+id.slice(-1)
 if(id.startsWith('cell'))cell=+id.slice(-1)
 if(id==='qwen'||id==='inkling')judge=id
 for(const g of groups)if(id===g)group=g
 for(const k of bases)if(id===k)base=k
 if(id.startsWith('pair-')){
  const [,k,v]=id.split('-')
  for(const key of bases)if(k===key)base=key
  alternate=v==='5'
 }
 if(id==='change')alternate=!alternate
 if(id==='swap')second=!second
 if(id==='full'||id==='missing'){complete=id==='full';alternate=false}
 draw(id)
})
function restore(){
 const [page,a,b,c,d]=location.hash.slice(1).split('/')
 chapter=page==='b1'?2:1
 if(chapter===2){
  base=bases.find(k=>k===a)??'A2'
  complete=b==='full'
  alternate=b==='alt'
  second=c==='1'
 }else{
  judge=a==='inkling'?'inkling':'qwen'
  group=groups.find(g=>g===b)??'all'
  cell=/^[0-3]$/.test(c)?Number(c):-1
  step=/^[0-2]$/.test(d)?Number(d):0
 }
 draw()
}
window.addEventListener('hashchange',restore)
restore()

