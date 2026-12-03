import { useEffect, useRef, useState } from 'react'

const scenes=[
 {title:'海风抵岸',copy:'一座小岛，藏着街巷里的日常。'},
 {title:'沿街拾光',copy:'循着小径，走近屋檐、树荫与灯火。'},
 {title:'由此登岛',copy:'从码头出发，让每一次停留成为发现。'},
]

export default function IslandOpening({onFinish}){
 const [stage,setStage]=useState(0),finish=useRef(onFinish);finish.current=onFinish
 useEffect(()=>{
  const timers=[setTimeout(()=>setStage(1),1900),setTimeout(()=>setStage(2),3800),setTimeout(()=>finish.current(),6400)]
  const key=e=>{if(e.key==='Escape'){e.preventDefault();finish.current()}}
  document.addEventListener('keydown',key)
  return()=>{timers.forEach(clearTimeout);document.removeEventListener('keydown',key)}
 },[])
 return <div className="island-opening" aria-label="小岛开场介绍">
  <div className="opening-top"><span>DESIGN ISLAND / PROLOGUE</span><button onClick={onFinish}>跳过介绍 <span aria-hidden="true">×</span></button></div>
  <div className="opening-caption" aria-live="polite" aria-atomic="true"><div key={stage}><span className="eyebrow">一段小岛漫游，即将开始</span><h2>{scenes[stage].title}</h2><p>{scenes[stage].copy}</p></div></div>
  <div className="opening-timeline" aria-hidden="true"><span>抵岸</span><i><b/></i><span>登岛</span></div>
 </div>
}
