import { mediaURL } from './media'

const studies=[
 {page:52,title:'总体布局',tag:'街巷与节点',copy:'以主轴串联街巷，组织功能分区。让文化线索与步行路径彼此连接。'},
 {page:65,title:'共享日常',tag:'活动与时间',copy:'以时段转换用途，释放共享空间。让早集、停车与夜市交替发生。'},
 {page:110,title:'材料细部',tag:'构造与体验',copy:'以地域材料入手，推敲构筑细节。让景墙、廊架与座椅回应日常。'},
]

export default function FullProjectPreview({onOpen}){
 return <section className="full-project-preview" aria-labelledby="full-project-title">
  <header><div><p className="eyebrow">ANHAI / THE COMPLETE STORY</p><h3 id="full-project-title">把沿途的发现，<em>连成完整的街巷。</em></h3></div><p>从总体布局到共享日常，再到材料与构造。沿着设计的脉络，继续阅读《烟火巷陌》。</p></header>
  <div className="full-preview-studies">{studies.map(s=><figure key={s.page}><img src={mediaURL(`media/anhai-page-${String(s.page).padStart(3,'0')}.jpg`)} alt={`烟火巷陌 · ${s.title}方案图`} loading="lazy"/><figcaption><span>{s.tag}</span><h4>{s.title}</h4><p>{s.copy}</p></figcaption></figure>)}</div>
  <div className="full-preview-framework" aria-label="作品规划结构">{[['一条','主轴'],['两个','端点'],['三条','主题路线'],['四个','功能分区']].map(([n,t])=><span key={t}><strong>{n}</strong>{t}</span>)}</div>
  <button className="full-project-open" onClick={onOpen} aria-haspopup="dialog"><span><small>继续深入阅读 · 烟火巷陌</small><strong>展开完整作品</strong><em>规划逻辑 · 主题路线 · 空间图面 · 场景影像</em></span><i aria-hidden="true">＋</i></button>
 </section>
}
