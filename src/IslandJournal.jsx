import { useEffect, useRef } from 'react'
import { journeyStops, islandMoments } from './journey'
import ReadingReturn from './ReadingReturn'

export default function IslandJournal({visited,onClose,onReturn,onGo}){
 const panel=useRef(null),close=useRef(onClose);close.current=onClose
 const complete=journeyStops.every(s=>visited.includes(s.id)),next=journeyStops.find(s=>!visited.includes(s.id))
 useEffect(()=>{
  const last=document.activeElement,overflow=document.body.style.overflow
  document.body.style.overflow='hidden';panel.current?.focus()
  const key=e=>{if(e.key==='Escape')close.current();if(e.key==='Tab'){const links=panel.current?.querySelectorAll('button,a[href]');if(!links?.length)return;const first=links[0],end=links[links.length-1];if(e.shiftKey&&(document.activeElement===first||document.activeElement===panel.current)){e.preventDefault();end.focus()}else if(!e.shiftKey&&document.activeElement===end){e.preventDefault();first.focus()}}}
  document.addEventListener('keydown',key)
  return()=>{document.body.style.overflow=overflow;document.removeEventListener('keydown',key);if(last?.isConnected)last.focus({preventScroll:true})}
 },[])
 return <div className="journal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)onClose()}}><section className={`island-journal ${complete?'journal-complete':''}`} role="dialog" aria-modal="true" aria-labelledby="journal-title" ref={panel} tabIndex={-1}>
  <header><span>ANHAI / ISLAND POST</span><button onClick={onClose} aria-label="收起漫游手记">收起手记 <span aria-hidden="true">×</span></button></header>
  <div className="journal-heading"><div><p className="eyebrow">{complete?'一张来自岛上的明信片':'码头寄来的漫游邀请'}</p><h2 id="journal-title">{complete?'把一条街的日常，带回去。':'沿着小径，收集六段日常。'}</h2><p>{complete?'从海风到红砖，六枚印记连成街巷的故事。每一次抵达与停留，都留下关于空间的线索。':'每走近一站，便在手记中留下一枚印记。循着岛上的日常，读进《烟火巷陌》的设计。'}</p></div><div className="journal-postmark" aria-label={`已收集${visited.length}枚，共6枚`}><strong>{visited.length} / 6</strong><span>烟火巷陌<br/>漫游留念</span></div></div>
  <div className="journal-stamps">{journeyStops.map(s=>{const found=visited.includes(s.id),moment=islandMoments[s.id];return <button key={s.id} className={found?'found':''} onClick={()=>onGo(s.id)} aria-label={`${found?'重访':'前往'}${s.name}，${moment.keepsake}`}><span className="memory-stamp" aria-hidden="true">{found?moment.mark:'·'}</span><span><small>{s.name}</small><strong>{found?moment.keepsake:'等待下一次抵达'}</strong><p>{found?moment.note:'沿着岛上的路，走近这一站。'}</p></span><i>{found?'已收集':'去发现'}</i></button>})}</div>
  <footer><p>{complete?'岛上故事告一段落，支线还有更多空间探索。':`还有 ${6-visited.length} 枚印记，留在接下来的路上。`}</p>{complete?<a href="#side-trails" onClick={onClose}>继续逛支线作品</a>:<button onClick={()=>onGo(next.id)}>走去{next.name}</button>}</footer>
 <ReadingReturn onReturn={onReturn}/></section></div>
}
