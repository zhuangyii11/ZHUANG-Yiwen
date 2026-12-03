// The shared graph keeps the drawn paths and the traveller's routes aligned.
export const walkingPoints=[[-3.5,1.45],[-1.4,-1.7],[1.75,-2.45],[3.4,1.4],[1.8,3.55],[-2,2.8],[-4.5,2.8]]
export const walkingEdges=[[0,1],[1,2],[2,3],[3,4],[4,5],[5,0],[6,0]]
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
export function nearestPathPoint(p){
 let best=null
 walkingEdges.forEach(([a,b],edge)=>{const u=walkingPoints[a],v=walkingPoints[b],dx=v[0]-u[0],dz=v[1]-u[1],t=Math.max(0,Math.min(1,((p[0]-u[0])*dx+(p[1]-u[1])*dz)/(dx*dx+dz*dz))),point=[u[0]+dx*t,u[1]+dz*t],d=distance(p,point);if(!best||d<best.distance)best={a,b,edge,point,distance:d}})
 return best
}
export function walkingRoute(from,to){
 const start=nearestPathPoint(from),end=nearestPathPoint(to),points=[...walkingPoints,start.point,end.point],n=points.length,s=n-2,t=n-1
 const edges=[...walkingEdges,[s,start.a],[s,start.b],[t,end.a],[t,end.b]]
 if(start.edge===end.edge)edges.push([s,t])
 const dist=Array(n).fill(Infinity),prev=Array(n).fill(-1),done=new Set();dist[s]=0
 for(let i=0;i<n;i++){let u=-1;for(let j=0;j<n;j++)if(!done.has(j)&&(u===-1||dist[j]<dist[u]))u=j;if(u<0||!Number.isFinite(dist[u]))break;if(u===t)break;done.add(u);for(const[a,b]of edges){const v=a===u?b:b===u?a:-1;if(v<0)continue;const d=dist[u]+distance(points[u],points[v]);if(d<dist[v]){dist[v]=d;prev[v]=u}}}
 const indices=[];for(let u=t;u!==-1;u=prev[u]){indices.unshift(u);if(u===s)break}
 const path=[from,...indices.map(i=>points[i])]
 return path.filter((p,i)=>i===0||distance(p,path[i-1])>.015)
}
