import { useEffect, useRef, useState } from 'react'
import { films, mediaURL } from './media'
export function VideoPlayer({film}){
 const player=useRef(null),[error,setError]=useState(false)
 useEffect(()=>{setError(false);const el=player.current;return()=>el?.pause()},[film.src])
 return <div className="video-player"><video key={film.src} ref={player} controls playsInline preload="none" poster={mediaURL(film.poster)} aria-label={film.title} onError={()=>setError(true)} onPlay={e=>document.querySelectorAll('video').forEach(v=>{if(v!==e.currentTarget)v.pause()})}><source src={mediaURL(film.src)} type="video/mp4"/>你的浏览器暂不支持视频播放。</video>{error&&<div className="video-error" role="status">视频暂时无法播放。<a href={mediaURL(film.src)} target="_blank" rel="noreferrer">直接打开视频</a></div>}</div>
}
export function ScreeningRoom({items=films,compact=false}){
 const [active,setActive]=useState(items[0].id),film=items.find(f=>f.id===active)||items[0]
 return <div className={`screening-room ${compact?'compact':''}`}><div className="screening-main"><VideoPlayer film={film}/><div className="film-caption" aria-live="polite"><div><span>{film.kind} · {film.duration}</span><h3>{film.title}</h3></div><p>{film.description}</p></div></div><div className="film-playlist" aria-label="选择播放影片">{items.map(f=><button key={f.id} className={film.id===f.id?'selected':''} aria-pressed={film.id===f.id} onClick={()=>setActive(f.id)}><span className="film-thumb"><img src={mediaURL(f.poster)} alt="" loading="lazy"/><small>{f.duration}</small></span><span><small>{f.kind}</small><strong>{f.title}</strong><em>{film.id===f.id?'当前选择':'选择影片'}</em></span></button>)}</div></div>
}
export function PlateGallery({items=[],title='图面档案'}){
 const [index,setIndex]=useState(0),[error,setError]=useState(false),item=items[index]||items[0]
 useEffect(()=>{setIndex(0);setError(false)},[items])
 if(!item)return null
 const go=i=>{setIndex((i+items.length)%items.length);setError(false)}
 return <section className="plate-gallery"><div className="plate-heading"><h3>{title}</h3><span>{index+1} / {items.length}</span></div><a className="plate-full" href={mediaURL(item.full||item.src)} target="_blank" rel="noreferrer" title="打开高清图面">{error?<span role="status">图面暂时无法载入，点击重新打开。</span>:<img key={item.src} src={mediaURL(item.src)} alt={item.title} loading="lazy" onError={()=>setError(true)}/>}<span>查看高清图面</span></a><div className="plate-caption"><p aria-live="polite">{item.title}{item.page?` · 原图册第 ${item.page} 页`:''}</p><div><button onClick={()=>go(index-1)} disabled={items.length<2}>上一张</button><button onClick={()=>go(index+1)} disabled={items.length<2}>下一张</button></div></div><div className="plate-thumbnails" aria-label="选择图面">{items.map((p,i)=><button key={p.src} className={index===i?'selected':''} aria-pressed={index===i} aria-label={p.title} onClick={()=>go(i)}><img src={mediaURL(p.src)} alt="" loading="lazy"/><span>{p.title}</span></button>)}</div></section>
}
export function DocumentReader({document}){
 const [open,setOpen]=useState(false)
 return <section className="document-reader"><div className="document-cover"><span className="eyebrow">COMPLETE PROJECT BOOK</span><h3>{document.title}</h3><p>{document.pages} 页完整方案 · 前期分析、设计分析、方案分析、专题设计</p><div><button onClick={()=>setOpen(v=>!v)} aria-expanded={open}>{open?'收起图册':'在此阅读图册'}</button><a href={mediaURL(document.src)} target="_blank" rel="noreferrer">打开完整 PDF</a></div><small>网页浏览版 · 原方案全部页面</small></div>{open&&<div className="document-embed"><iframe title={document.title} src={`${mediaURL(document.src)}#view=FitH`} loading="lazy"/><p>手机浏览时，可使用“打开完整 PDF”在浏览器中缩放阅读。</p></div>}</section>
}
