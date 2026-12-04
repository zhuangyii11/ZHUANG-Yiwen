import { useState } from 'react'
import { branchStudies } from './branchStudies'
import { mediaURL } from './media'

export default function ResearchTrails({onProject}){
 const [topic,setTopic]=useState(0),[stage,setStage]=useState(0),[detail,setDetail]=useState(0)
 const study=branchStudies[topic],part=study.stages[stage],choice=part.choices?.[detail],picture=choice?.image||part.image,source=choice?.source||part.source
 return <section className="research-trails" id="trail-research" aria-labelledby="research-title" style={{'--trail-accent':study.color}}>
  <header className="trail-section-heading"><div><p className="eyebrow">LETTERS FROM THE SIDE TRAILS</p><h2 id="research-title">沿着支线，<em>读懂设计的来处。</em></h2></div><p>从亲子公园到旧城日常，沿着研究、策略与场景，走进两段不同的空间探索。</p></header>
  <nav className="research-topic-switch" aria-label="选择支线研究">{branchStudies.map((s,i)=><button key={s.id} aria-pressed={topic===i} onClick={()=>{setTopic(i);setStage(0);setDetail(0)}}><img src={mediaURL(s.cover)} alt="" loading="lazy"/><span><small>{s.label}</small><strong>{s.title}</strong><em>{s.intro}</em></span><i aria-hidden="true">{topic===i?'✓':'＋'}</i></button>)}</nav>
  <div className="research-chapter"><nav className="research-stages" aria-label={`${study.title}的阅读线索`}>{study.stages.map((s,i)=><button key={s.name} aria-pressed={stage===i} onClick={()=>{setStage(i);setDetail(0)}}><i aria-hidden="true"/>{s.name}</button>)}</nav><div className="research-intro"><h3>{part.title}</h3><p>{part.intro}</p></div>{part.choices&&<div className="research-choices" aria-label="切换观察内容">{part.choices.map((c,i)=><button key={c.name} aria-pressed={detail===i} onClick={()=>setDetail(i)}>{c.name}</button>)}</div>}<div className="research-view" key={`${study.id}-${stage}-${detail}`}><figure>{picture&&<img src={mediaURL(picture)} alt={`${study.title} · ${choice?.title||part.title}`} loading="lazy"/>}<figcaption>{source}</figcaption></figure><aside><div aria-live="polite" aria-atomic="true"><p className="eyebrow">{study.title} / {part.name}</p><h4>{choice?.title||'从图面，读到生活。'}</h4>{choice?.body?<p>{choice.body}</p>:<div className="research-points">{part.points?.map(p=><p key={p}>{p}</p>)}</div>}</div><span className="trail-reading-note">切换上方线索，继续阅读这一段探索。</span></aside></div></div>
  <footer><p>带着新的线索，继续沿岛漫游。</p><div>{study.id==='town'?<button onClick={()=>onProject('deep-street')}>打开邻里聚落</button>:<button onClick={()=>{setStage(2);setDetail(0)}}>走进亲子场景</button>}<a href="#island">回到岛上</a></div></footer>
 </section>
}
