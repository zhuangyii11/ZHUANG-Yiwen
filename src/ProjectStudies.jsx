import { mediaURL } from './media'
const assets={
 "oldtown-overview": {
  "src": "media/oldtown-overview.jpg",
  "title": "旧城与自然之间",
  "description": "保留街巷肌理，将公共活动与绿地、水岸连接为连续的生活空间。",
  "project": "deep-street",
  "provenance": "旧城区展板1",
  "kind": "project"
 },
 "oldtown-strategy": {
  "src": "media/oldtown-strategy.jpg",
  "title": "从肌理到节点",
  "description": "轴线确定、功能分区、节点塑造与视野分析，构成更新的空间推演过程。",
  "project": "deep-street",
  "provenance": "旧城区展板1",
  "kind": "project"
 },
 "oldtown-site-reading": {
  "src": "media/oldtown-site-reading.jpg",
  "title": "从日常问题出发",
  "description": "以建筑、空间、记忆、设施与交通的现场问题，提出相应的更新方向。",
  "project": "deep-street",
  "provenance": "旧城区展板1",
  "kind": "project"
 },
 "oldtown-masterplan": {
  "src": "media/oldtown-masterplan.jpg",
  "title": "串联街巷、绿地与水岸",
  "description": "用连续路径组织旧城街坊、草坪、水岸和分布其间的公共节点。",
  "project": "deep-street",
  "provenance": "旧城区展板2",
  "kind": "project"
 },
 "oldtown-cultural-memory": {
  "src": "media/oldtown-cultural-memory.jpg",
  "title": "地方记忆的时间线",
  "description": "从历史建筑与街景中寻找文化线索，让旧城区更新延续地方生活的记忆。",
  "project": "deep-street",
  "provenance": "旧城区展板2",
  "kind": "project"
 },
 "oldtown-people-culture": {
  "src": "media/oldtown-people-culture.jpg",
  "title": "让生活参与更新",
  "description": "从人群、文化与民俗活动出发，思考生活场景和公共活动的组织。",
  "project": "deep-street",
  "provenance": "旧城区展板2",
  "kind": "project"
 },
 "town-cover": {
  "src": "media/town-cover.jpg",
  "title": "拾阶而坐的公共广场",
  "description": "以环形层级、开放台面与围合边界，为停留、观看和相遇提供空间。",
  "project": "deep-street",
  "provenance": "旧城区展板3",
  "kind": "project"
 },
 "oldtown-pavilion": {
  "src": "media/oldtown-pavilion.jpg",
  "title": "围合中的交流",
  "description": "弧形构筑物为人群提供有层次的围合空间，将观看、停留与交流组织在一起。",
  "project": "deep-street",
  "provenance": "旧城区展板3",
  "kind": "project"
 },
 "oldtown-stepped-garden": {
  "src": "media/oldtown-stepped-garden.jpg",
  "title": "地形成为活动场所",
  "description": "用起伏的台地组织步行与停留，让地形同时成为可以使用的公共设施。",
  "project": "deep-street",
  "provenance": "旧城区展板3",
  "kind": "project"
 },
 "oldtown-waterfront": {
  "src": "media/oldtown-waterfront.jpg",
  "title": "水岸中的日常相遇",
  "description": "曲线栈道、圆形平台与岸边路径形成开放的停留界面。",
  "project": "deep-street",
  "provenance": "旧城区展板3",
  "kind": "project"
 },
 "element-brick-screen": {
  "src": "media/element-brick-screen.jpg",
  "title": "砖墙与植物的交织",
  "description": "入口景墙以交错砖瓦、石材与植物连接街巷记忆和公共生活。",
  "project": "deep-street",
  "provenance": "烟火巷陌图册第104页",
  "kind": "material"
 },
 "element-timber-pergola": {
  "src": "media/element-timber-pergola.jpg",
  "title": "木构廊架与步行节奏",
  "description": "以连续木构、可拉伸廊架和植物，形成有节奏的行走与休憩界面。",
  "project": "reading-room",
  "provenance": "烟火巷陌图册第110页",
  "kind": "material"
 },
 "element-landscape-light": {
  "src": "media/element-landscape-light.jpg",
  "title": "光成为空间的线索",
  "description": "从传统建筑轮廓中提炼景观灯的结构与光影语言。",
  "project": "park",
  "provenance": "烟火巷陌图册第114页",
  "kind": "material"
 },
 "element-tree-seat": {
  "src": "media/element-tree-seat.jpg",
  "title": "围绕一棵树停留",
  "description": "树池与环形座椅结合，让遮荫、观看与短暂停留发生在同一处。",
  "project": "park",
  "provenance": "烟火巷陌图册第116页",
  "kind": "material"
 },
 "element-modular-seat": {
  "src": "media/element-modular-seat.jpg",
  "title": "可组合的休憩界面",
  "description": "以模块拼接组织种植、坐面和空间边界，为水岸日常提供灵活的停留方式。",
  "project": "reading-room",
  "provenance": "烟火巷陌图册第120页",
  "kind": "material"
 },
 "element-shared-seat": {
  "src": "media/element-shared-seat.jpg",
  "title": "把树荫变成共享空间",
  "description": "将种植与公共坐面结合，形成可以相聚的共享休憩单元。",
  "project": "deep-street",
  "provenance": "烟火巷陌图册第122页",
  "kind": "material"
 }
}
function StudyFigure({name,wide=false}){
 const a=assets[name]
 return <figure className={wide?'wide':undefined}><img src={mediaURL(a.src)} alt={a.title} loading="lazy"/><figcaption><h4>{a.title}</h4><p>{a.description}</p>{a.kind==='material'&&<small>{a.provenance} · 细部素材研究</small>}</figcaption></figure>
}
function MaterialResearch({projectId}){
 const groups={
  'deep-street':{title:'把地方记忆，留在可以使用的细部里。',text:'以砖墙、植物与共享坐面，延伸公共空间中关于记忆与相聚的讨论。',items:['element-brick-screen','element-shared-seat']},
  park:{title:'让光影和树荫，成为停留的理由。',text:'以景观照明引导观看，以围树座椅承接停留。从光、遮荫和座位的尺度，继续探索空间带给人的感受。',items:['element-landscape-light','element-tree-seat']},
  'reading-room':{title:'从行走，到愿意停下来的片刻。',text:'连续廊架组织步行的节奏，模块化座椅回应不同的停留方式。让构筑物、植物与坐面共同形成日常的休憩界面。',items:['element-timber-pergola','element-modular-seat']},
 }
 const g=groups[projectId]
 if(!g)return null
 return <section className="material-research"><p className="eyebrow">MATERIAL & SPATIAL STUDIES</p><h3>{g.title}</h3><p className="study-lead">{g.text}</p><div className="editorial-figures paired">{g.items.map(name=><StudyFigure key={name} name={name}/>)}</div><p className="material-source">细部素材取自《烟火巷陌》，作为空间语言的延伸研究。</p></section>
}
export default function ProjectStudies({projectId}){
 if(projectId==='anhai')return null
 if(projectId!=='deep-street')return <div className="project-studies"><MaterialResearch projectId={projectId}/></div>
 return <div className="project-studies oldtown-study"><section><p className="eyebrow">MEMORY & EVERYDAY LIFE</p><h3>先读懂旧城，再回应生活。</h3><p className="study-lead">从建筑老化、空间欠缺、记忆延续、公共设施与街道交通等线索入手，把现场的问题与地方文化放在一起阅读。</p><div className="editorial-figures"><StudyFigure name="oldtown-cultural-memory"/><StudyFigure name="oldtown-site-reading"/><StudyFigure name="oldtown-people-culture"/></div></section><section className="editorial-section"><p className="eyebrow">FROM FABRIC TO PUBLIC SPACE</p><h3>保留街巷，让公共生活重新连接。</h3><p className="study-lead">以轴线组织、功能分区、节点塑造与视野分析推进方案。在延续旧城肌理的同时，让绿地与公共场所进入日常的步行路径。</p><div className="editorial-figures"><StudyFigure name="oldtown-strategy"/><StudyFigure name="oldtown-overview"/><StudyFigure name="oldtown-masterplan"/></div></section><section className="editorial-section"><p className="eyebrow">PLACES TO STAY & MEET</p><h3>让地形和构筑物，承接人与人的相遇。</h3><p className="study-lead">从围合的交流空间、可停留的台地到开放的水岸平台，把观看、穿行与相聚放进具体的场景。</p><div className="editorial-figures paired"><StudyFigure name="oldtown-pavilion"/><StudyFigure name="oldtown-stepped-garden"/><StudyFigure name="oldtown-waterfront" wide/></div></section><MaterialResearch projectId={projectId}/></div>
}
