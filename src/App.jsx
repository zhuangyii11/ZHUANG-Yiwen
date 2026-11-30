import { useEffect, useRef, useState } from 'react'
import '@google/model-viewer'
import { capabilities, highlights, notes, profile, projects, thinkingSteps } from './data'
import ValleyScene from './ValleyScene'
import './App.css'

const valleyModel = `${import.meta.env.BASE_URL}ting.glb`
const filters = ['全部', '場域更新', '社區設計', '空間體驗']
const categoryLabels = { PLACE: '場域更新', COMMUNITY: '社區設計', SPACE: '空間體驗' }
const valleyStops = [
  { label: '視覺輸出', className: 'visual', href: '#three-d', x: 23, y: 65 },
  { label: '項目實踐', className: 'practice', href: '#work', x: 59, y: 56 },
  { label: '賽事回顧', className: 'awards', href: '#awards', x: 81, y: 72 },
]

function ArrowIcon() { return <span className="arrow-icon" aria-hidden="true">↗</span> }

function App() {
  const [activeFilter, setActiveFilter] = useState('全部')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [activeStep, setActiveStep] = useState(0)
  const [selectedProject, setSelectedProject] = useState(null)
  const [modelStatus, setModelStatus] = useState('loading')
  const [modelProgress, setModelProgress] = useState(0)
  const modelViewerRef = useRef(null)
  const visibleProjects = activeFilter === '全部' ? projects : projects.filter((project) => categoryLabels[project.category] === activeFilter)

  useEffect(() => {
    const viewer = modelViewerRef.current
    if (!viewer) return undefined

    const handleProgress = (event) => {
      setModelProgress(event.detail.totalProgress)
    }
    const handleLoad = () => {
      setModelProgress(1)
      setModelStatus('ready')
    }
    const handleError = (event) => {
      console.error('Unable to load the 3D portfolio model.', event.detail)
      setModelStatus('error')
    }

    viewer.addEventListener('progress', handleProgress)
    viewer.addEventListener('load', handleLoad)
    viewer.addEventListener('error', handleError)
    return () => {
      viewer.removeEventListener('progress', handleProgress)
      viewer.removeEventListener('load', handleLoad)
      viewer.removeEventListener('error', handleError)
    }
  }, [])

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target) }
    }), { threshold: 0.12 })
    document.querySelectorAll('.reveal').forEach((element) => observer.observe(element))
    return () => observer.disconnect()
  }, [activeFilter])

  useEffect(() => {
    const closeOnEscape = (event) => { if (event.key === 'Escape') { setSelectedProject(null); setMobileOpen(false) } }
    document.addEventListener('keydown', closeOnEscape)
    document.body.style.overflow = mobileOpen || selectedProject ? 'hidden' : ''
    return () => { document.removeEventListener('keydown', closeOnEscape); document.body.style.overflow = '' }
  }, [mobileOpen, selectedProject])

  return (
    <div className="page-shell">
      <header className={`site-header ${mobileOpen ? 'menu-open' : ''}`}>
        <div className="site-header__inner">
          <a className="wordmark" href="#top" aria-label="回到首頁">ZHUANG<span>.</span></a>
          <nav className="nav-links" aria-label="主要導覽"><a href="#about">关于</a><a href="#method">想法</a><a href="#work">实践</a><a href="#awards">赛事</a></nav>
          <a className="header-contact" href={`mailto:${profile.email}`}>聯絡我 <ArrowIcon /></a>
          <button className="menu-btn" type="button" aria-expanded={mobileOpen} aria-label="開啟選單" onClick={() => setMobileOpen((current) => !current)}><span /><span /></button>
        </div>
      </header>

      <div className={`mobile-nav ${mobileOpen ? 'show' : ''}`} aria-hidden={!mobileOpen}>
        <div className="mobile-nav__overlay" onClick={() => setMobileOpen(false)} />
        <div className="mobile-nav__panel"><button className="mobile-nav__close" type="button" onClick={() => setMobileOpen(false)}>關閉 ×</button><div className="mobile-nav__links">{['about', 'method', 'work', 'awards'].map((id, index) => <a href={`#${id}`} key={id} onClick={() => setMobileOpen(false)}>{['关于', '想法', '实践', '赛事'][index]}</a>)}<a href={`mailto:${profile.email}`} onClick={() => setMobileOpen(false)}>聯絡我 ↗</a></div></div>
      </div>

      <main className="site-shell">
        <section className="hero valley-hero" id="top">
          <ValleyScene />
          <div className="valley-grain" aria-hidden="true" />
          <div className="valley-heading">
            <p className="eyebrow"><span className="status-dot" /> 一座持續生長的個人山谷</p>
            <h1>{profile.name}<span>{profile.englishName} · SPATIAL DESIGNER</span></h1>
            <p className="valley-lede">沿著一條溪流，走進我做過的項目、到過的地方，<br />也看看一名空間設計師如何慢慢長出自己的風景。</p>
            <a className="valley-about-link" href="#about">認識山谷的主人 <ArrowIcon /></a>
          </div>
          <div className="valley-coordinate">24°26′N 118°04′E <span>·</span> 廈門・持續更新中</div>
          <div className="valley-map-label"><span>沿著山徑，慢慢探索</span><i>MAP / 01—03</i></div>
          {valleyStops.map(({ label, className, href, x, y }, index) => (
            <a className={`valley-stop valley-stop--${className}`} href={href} key={label} style={{ left: `${x}%`, top: `${y}%` }} aria-label={`前往${label}`}>
              <span className="valley-stop__pin">{String(index + 1).padStart(2, '0')}</span>
              <span className="valley-stop__card"><small>沿徑前往</small><strong>{label}</strong></span>
            </a>
          ))}
          <div className="valley-scroll">沿著山徑向下 <span>↓</span></div>
        </section>

        <section className="intro-grid reveal" id="about"><div className="section-label"><span>ABOUT</span><span>VALLEY KEEPER</span></div><div><p className="display-copy">從人的感受出發，讓空間回應地方、日常與時間。</p><p className="body-copy">我是一名環境設計背景的空間與景觀設計師，關注城市更新、文化場域與公共生活。透過研究、敘事與清晰的視覺表達，將一個地方的故事轉化成可被使用、記憶與重新想像的體驗。</p></div><div className="profile-meta"><div><span>所在地</span><strong>{profile.location}</strong></div><div><span>學歷</span><strong>{profile.education}</strong></div><div><span>專長</span><strong>空間設計 / 景觀設計</strong></div></div></section>

        <section className="three-d-section reveal" id="three-d">
          <div className="section-top"><div className="section-label"><span>01</span><span>FIELD NOTES / 3D</span></div><p className="section-caption">停下來轉一轉，看看另一個尚未走到的地方。</p></div>
          <div className="three-d-frame">
            <model-viewer
              ref={modelViewerRef}
              src={valleyModel}
              alt="空間設計 3D 模型"
              camera-controls
              auto-rotate
              rotation-per-second="10deg"
              camera-orbit="0deg 70deg 38%"
              field-of-view="30deg"
              min-field-of-view="20deg"
              max-field-of-view="70deg"
              interaction-prompt="none"
              shadow-intensity="0.8"
              exposure="1"
              environment-image="neutral"
              loading="eager"
            />
            {modelStatus === 'loading' && (
              <div className="model-loading" role="status" aria-live="polite">
                <span>正在載入空間模型</span>
                <span className="model-loading__track"><span style={{ width: `${Math.max(modelProgress * 100, 8)}%` }} /></span>
                <small>{Math.round(modelProgress * 100)}%</small>
              </div>
            )}
            {modelStatus === 'error' && (
              <div className="model-loading model-loading--error" role="alert">
                <span>模型暫時無法載入，請檢查網路後重試。</span>
                <button type="button" onClick={() => {
                  setModelStatus('loading')
                  setModelProgress(0)
                  modelViewerRef.current.src = `${valleyModel}?retry=${Date.now()}`
                }}>重新載入</button>
              </div>
            )}
          </div>
        </section>

        <section className="work-section reveal" id="work"><div className="section-top"><div className="section-label"><span>02</span><span>PLACES / PROJECTS</span></div><p className="section-caption">每個節點是一段真實的設計練習，點開看看它的前因後果。</p></div><div className="filter-bar" role="tablist" aria-label="作品分類">{filters.map((filter) => <button className={activeFilter === filter ? 'filter-button active' : 'filter-button'} key={filter} onClick={() => setActiveFilter(filter)} role="tab" aria-selected={activeFilter === filter}>{filter}</button>)}</div><div className="project-grid" aria-live="polite">{visibleProjects.map((project, index) => <article className={`project-card project-card--${index % 2 ? 'light' : 'dark'}`} key={project.id}><div className="project-meta"><span>{categoryLabels[project.category]}</span><span>{project.year} · {String(index + 1).padStart(2, '0')}</span></div><h3>{project.title}</h3><p>{project.description}</p><div className="project-tags">{project.tags.map((tag) => <span key={tag}>{tag}</span>)}</div><button type="button" className="project-link" onClick={() => setSelectedProject(project)}>探索項目 <ArrowIcon /></button></article>)}</div></section>

        <section className="method-section reveal" id="method"><div className="section-label"><span>04</span><span>METHOD</span></div><div className="method-intro"><h2>先理解，再設計。</h2><p>設計不是把形式加到場地上，而是讓已有的生活脈絡變得更清楚。</p></div><div className="method-list">{thinkingSteps.map((step, index) => <button className={`method-step ${activeStep === index ? 'active' : ''}`} key={step.number} onClick={() => setActiveStep(index)}><span>{step.number}</span><strong>{step.title}</strong><p>{step.detail}</p><ArrowIcon /></button>)}</div></section>

        <section className="skills-section reveal"><div className="section-label"><span>05</span><span>CAPABILITIES</span></div><div className="skills-layout"><h2>把研究轉化為<br /><em>具體的空間語言。</em></h2><div className="skills-list">{capabilities.map((item, index) => <div key={item}><span>0{index + 1}</span><strong>{item}</strong></div>)}</div></div><div className="software-line"><span>熟練軟體</span><strong>{highlights[1].value}</strong></div></section>

        <section className="awards-section reveal" id="awards"><div className="section-top"><div className="section-label"><span>06</span><span>RECOGNITION</span></div><p className="section-caption">每一次參與，都是對設計思考的校準。</p></div><div className="awards-list">{notes.map((note, index) => <div className="award-item" key={note.title}><span>0{index + 1}</span><time>{note.date}</time><strong>{note.title}</strong><em>{note.type}</em></div>)}</div></section>

        <section className="cta-section reveal" id="contact"><div className="cta-mark">ZHUANG</div><div><p className="eyebrow">ZHUANG</p><h2>期待與你，<br /><em>一起把想法落地。</em></h2><a className="pill-btn pill-btn--dark" href={`mailto:${profile.email}`}>聯絡我 <ArrowIcon /></a></div></section>

        {selectedProject && <div className="project-modal" role="dialog" aria-modal="true" aria-label={selectedProject.title} onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedProject(null) }}><div className="project-modal__panel"><div className="project-modal__top"><span>PROJECT / {selectedProject.year}</span><button type="button" onClick={() => setSelectedProject(null)} aria-label="關閉項目詳情">關閉 ×</button></div><div className="project-modal__content"><p className="eyebrow">{categoryLabels[selectedProject.category]}</p><h2>{selectedProject.title}</h2><p className="project-modal__description">{selectedProject.detail?.overview || selectedProject.description}</p><div className="project-modal__facts"><div><span>設計範圍</span><strong>{selectedProject.detail?.scope || '場地研究 / 空間策略 / 視覺表達'}</strong></div><div><span>核心方法</span><strong>{selectedProject.detail?.method || '由觀察出發，整理地方記憶與使用行為。'}</strong></div><div><span>關鍵詞</span><strong>{selectedProject.tags.join(' / ')}</strong></div></div><div className="project-modal__note">{selectedProject.detail?.note || '完整圖面與過程資料將持續整理更新。'}</div></div></div></div>}

        <footer className="site-footer"><div><span className="footer-name">{profile.name}</span><p>{profile.role}</p></div><div className="footer-contact"><a href={`mailto:${profile.email}`}>{profile.email}</a><a href={`tel:${profile.phone}`}>{profile.phone}</a><span>{profile.wechat}</span></div><small>© 2026 Zhuang Yiwen</small></footer>
      </main>
    </div>
  )
}

export default App
