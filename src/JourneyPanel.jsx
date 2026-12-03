import { useEffect, useRef, useState } from 'react'
import { journeyStops } from './journey'
import { CoverVisual, ProjectFilms, ImageSequence } from './MediaExperience'
import { mediaURL } from './media'

function RouteStudy({stop}){
 const [route,setRoute]=useState(0)
 const names=['烟火味','市井味','人情味'],nodes=[['入口','早集','商铺','夜市'],['非遗','广场','社区','休憩'],['老宅','书院','梨园戏','传统活动']]
 return <section className="chapter-interaction"><p className="eyebrow">换一条路线，换一种感受</p><div className="chapter-tabs" aria-label="选择街巷主题">{names.map((n,i)=><button key={n} aria-pressed={i===route} onClick={()=>setRoute(i)}>{n}</button>)}</div><div className={`flavour-route flavour-${route}`} aria-live="polite"><div className="flavour-nodes">{nodes[route].map(n=><span key={n}>{n}</span>)}</div><p>{stop.points[route]}</p></div></section>
}
function TimeStudy({stop,onNight}){
 const [time,setTime]=useState(0),names=['早集','错峰','夜市']
 return <section className="chapter-interaction"><p className="eyebrow">拨动这条街的时间</p><div className="chapter-tabs" aria-label="选择市集时段">{names.map((n,i)=><button key={n} aria-pressed={time===i} onClick={()=>{setTime(i);onNight(i===2)}}>{n}</button>)}</div><div className={`tidal-scene tidal-${time}`} aria-hidden="true"><div className="tidal-buildings">{[0,1,2,3,4].map(i=><div key={i}><span/><em/></div>)}</div><div className="tidal-street">{[0,1,2,3].map(i=><div className={time===1?'parked-bike':'market-stall'} key={i}>{time===1?<><i/><i/><b/></>:<><span/><b/><i/></>}</div>)}</div><span className="tidal-sun"/></div><p className="time-story" aria-live="polite">{stop.points[time]}</p><small>切到夜市，岛上的灯光也会随之点亮。</small></section>
}
export default function JourneyPanel({stopId,onClose,onNext,onNight}){
 const panel=useRef(null),stop=journeyStops.find(s=>s.id===stopId),index=journeyStops.indexOf(stop)
 useEffect(()=>{const last=document.activeElement,old=document.body.style.overflow;document.body.style.overflow='hidden';panel.current?.focus();const key=e=>{if(e.key==='Escape')onClose();if(e.key==='Tab'){const list=panel.current?.querySelectorAll('button:not(:disabled),a[href],video[controls]');if(!list?.length)return;const first=list[0],end=list[list.length-1];if(e.shiftKey&&(document.activeElement===first||document.activeElement===panel.current)){e.preventDefault();end.focus()}else if(!e.shiftKey&&document.activeElement===end){e.preventDefault();first.focus()}}};document.addEventListener('keydown',key);return()=>{document.body.style.overflow=old;document.removeEventListener('keydown',key);if(last?.isConnected)last.focus()}},[onClose])
 if(!stop)return null
 return <div className="chapter-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)onClose()}}><section className="chapter-dialog" ref={panel} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="chapter-title"><header className="chapter-toolbar"><span>烟火巷陌 <i>/</i> {stop.name}</span><div><span>{index+1} / 6</span><button onClick={onClose} aria-label="返回岛上">返回岛上 <span aria-hidden="true">×</span></button></div></header><div className="chapter-body"><div className="chapter-intro"><p className="eyebrow">{stop.kicker}</p><h2 id="chapter-title">{stop.title}</h2><p className="chapter-lead">{stop.intro}</p><p>{stop.description}</p></div>{stop.film&&<div className="chapter-film-cover"><CoverVisual projectId="anhai"/></div>}{stop.id==='routes'?<RouteStudy stop={stop}/>:stop.id==='market'?<TimeStudy stop={stop} onNight={onNight}/>:<div className="chapter-notes">{stop.points.map(point=><p key={point}>{point}</p>)}</div>}{stop.films&&<ProjectFilms items={stop.films}/>}<ImageSequence items={stop.images}/><footer className="chapter-next"><div><span>{index===5?'六站之后，还可以继续逛逛。':'下一站，继续沿着街巷走。'}</span><strong>{journeyStops[(index+1)%6].name}</strong></div><button onClick={()=>onNext(journeyStops[(index+1)%6].id)}>{index===5?'再走一圈':'走去下一站'} <span aria-hidden="true">✳</span></button></footer></div></section></div>
}
