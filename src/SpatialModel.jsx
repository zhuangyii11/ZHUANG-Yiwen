import { useEffect, useRef, useState } from 'react'
import '@google/model-viewer'
export default function SpatialModel(){
 const viewer=useRef(null),[status,setStatus]=useState('loading'),[progress,setProgress]=useState(0),[retry,setRetry]=useState(0)
 useEffect(()=>{const el=viewer.current;if(!el)return;const load=()=>setStatus('ready'),error=()=>setStatus('error'),update=e=>setProgress(e.detail.totalProgress);el.addEventListener('load',load);el.addEventListener('error',error);el.addEventListener('progress',update);const timer=setTimeout(()=>setStatus(s=>s==='loading'?'slow':s),25000);return()=>{clearTimeout(timer);el.removeEventListener('load',load);el.removeEventListener('error',error);el.removeEventListener('progress',update)}},[retry])
 const local=window.location.hostname==='localhost'||window.location.hostname==='127.0.0.1'
 const src=`${local?'https://zhuangyii11.github.io/ZHUANG-Yiwen/':import.meta.env.BASE_URL}ting.glb${retry?'?v='+retry:''}`
 return <div className="model-viewer-wrap"><model-viewer ref={viewer} src={src} alt="个人作品集空间设计三维模型" camera-controls touch-action="pan-y" interaction-prompt="none" camera-orbit="0deg 65deg 110%" shadow-intensity="1" environment-image="neutral" loading="eager"/>{status!=='ready'&&<div className="model-message" role="status">{status==='error'?'模型暂时无法载入。':status==='slow'?'模型仍在载入，较慢的网络需要更多时间。':`正在载入模型 · ${Math.round(progress*100)}%`}{(status==='error'||status==='slow')&&<button onClick={()=>{setStatus('loading');setProgress(0);setRetry(Date.now())}}>重新载入</button>}</div>}</div>
}
