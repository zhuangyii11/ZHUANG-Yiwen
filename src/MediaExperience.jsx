import { useEffect, useRef, useState } from 'react'
import { coverFilms, projectCovers, mediaURL } from './media'

export function CoverVisual({projectId,posterOnly=false}) {
 const player=useRef(null),film=coverFilms[projectId]
 useEffect(()=>{
  const video=player.current
  if(!video)return
  const motion=window.matchMedia('(prefers-reduced-motion: reduce)')
  let inView=false
  const update=()=>{if(inView&&!document.hidden&&!motion.matches)video.play().catch(()=>{});else video.pause()}
  const observer=new IntersectionObserver(entries=>{inView=entries[0].isIntersecting;update()},{threshold:.2})
  observer.observe(video);document.addEventListener('visibilitychange',update);motion.addEventListener('change',update)
  return()=>{observer.disconnect();document.removeEventListener('visibilitychange',update);motion.removeEventListener('change',update);video.pause()}
 },[projectId])
 if(film&&!posterOnly)return <video className="cover-video" ref={player} src={mediaURL(film.src)} poster={mediaURL(film.poster)} width="1280" height="720" controls muted loop playsInline preload="metadata" aria-label={`${film.title} · 作品封面动画`}/>
 return <img className="cover-image" src={mediaURL(projectCovers[projectId])} alt="故里逢春 · 邻里公共空间效果图" loading="lazy"/>
}

export function VideoPlayer({film}){
 const player=useRef(null),[error,setError]=useState(false)
 useEffect(()=>{setError(false);const el=player.current;return()=>el?.pause()},[film.src])
 return <div className="video-player"><video data-project-film ref={player} controls playsInline preload="none" width="1280" height="720" poster={mediaURL(film.poster)} aria-label={film.title} onError={()=>setError(true)} onPlay={e=>document.querySelectorAll('video[data-project-film]').forEach(v=>{if(v!==e.currentTarget)v.pause()})}><source src={mediaURL(film.src)} type="video/mp4"/>你的浏览器暂不支持视频播放。</video>{error&&<div className="video-error" role="status">视频暂时无法播放。<a href={mediaURL(film.src)} target="_blank" rel="noreferrer">直接打开视频</a></div>}</div>
}

export function ProjectFilms({items}) {
 return <section className="project-film-section"><p className="eyebrow">STORIES ALONG THE STREET</p><h3>民宿与书院。</h3><p className="section-copy">两段镜头，记录建筑与街巷中的停留方式。</p><div className="inline-film-list">{items.map(f=><figure key={f.id}><VideoPlayer film={f}/><figcaption><h4>{f.title}</h4><p>{f.description}</p></figcaption></figure>)}</div></section>
}

export function ImageSequence({items=[],title}) {
 if(!items.length)return null
 return <section className="image-sequence">{title&&<h3>{title}</h3>}{items.map(item=><figure key={item.src}><img src={mediaURL(item.src)} alt={item.title} loading="lazy"/><figcaption><strong>{item.title}</strong>{item.description&&<p>{item.description}</p>}</figcaption></figure>)}</section>
}
