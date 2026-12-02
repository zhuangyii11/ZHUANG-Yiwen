export const mediaURL = path => `${import.meta.env.BASE_URL}${path}`
export const films = [
 {id:'flower',title:'四时悸动 花朝如约',kind:'景观动画',duration:'03:15',src:'media/film-flower.mp4',poster:'media/film-flower-poster.jpg',description:'跟随镜头穿过场地、建筑与水岸，在光影和季节的变化中感受空间。'},
 {id:'clip-1',title:'入口景观与庭院',kind:'烟火巷陌',duration:'00:05',src:'media/clip-1.mp4',poster:'media/clip-1-poster.jpg',description:'沿入口靠近，观看燕尾脊、红砖景墙与街巷空间的衔接。'},
 {id:'clip-2',title:'寻味三里 · 民宿',kind:'烟火巷陌',duration:'00:08',src:'media/clip-2.mp4',poster:'media/clip-2-poster.jpg',description:'从建筑立面走向庭院入口，观察传统砖瓦与当代休憩空间的关系。'},
 {id:'clip-3',title:'廊下光影',kind:'烟火巷陌',duration:'00:05',src:'media/clip-3.mp4',poster:'media/clip-3-poster.jpg',description:'在木构廊道中感受光线、材料与步行视角的变化。'},
 {id:'clip-4',title:'沿街店铺与砖景墙',kind:'烟火巷陌',duration:'00:06',src:'media/clip-4.mp4',poster:'media/clip-4-poster.jpg',description:'从广生堂店铺转向街边景墙，观看文化元素如何进入日常街景。'},
 {id:'clip-5',title:'石井书院',kind:'烟火巷陌',duration:'00:06',src:'media/clip-5.mp4',poster:'media/clip-5-poster.jpg',description:'以靠近书院的镜头，呈现屋顶轮廓、入口尺度与街道立面的细节。'},
]
export const projectCovers={anhai:'media/anhai-cover.jpg','deep-street':'media/deep-street-cover.jpg'}
const plate=(page,title)=>({type:'image',src:`media/anhai-page-${String(page).padStart(3,'0')}.jpg`,title,page})
export const projectMedia={
 anhai:[
  ...films.slice(1).map(f=>({...f,type:'video'})),
  ...[[24,'基地现状'],[25,'人群结构与活动'],[26,'人群需求'],[32,'设计目标'],[39,'地域元素提取'],[41,'设计构思'],[43,'三条主题路线'],[44,'功能分区规划'],[45,'改造策略'],[52,'总平面图'],[55,'功能分区'],[63,'入口景观'],[65,'潮汐集市情景'],[68,'商业街的时间变化'],[73,'社区片区平面'],[75,'幸福里社区活动室'],[76,'社区公共空间'],[78,'节庆情景'],[80,'街巷节庆效果'],[85,'非遗体验片区平面'],[87,'邻里公共空间'],[88,'菜市与晚间活动'],[92,'沿街市集'],[95,'民宿与书院片区平面'],[97,'民宿肌理改造'],[98,'寻味三里民宿'],[100,'民宿庭院'],[102,'石井书院'],[104,'景浠 · 入口景墙'],[110,'流云廊'],[112,'导向牌'],[114,'禅镜 · 景观灯'],[116,'景观座椅'],[118,'春之丘'],[120,'仟万间'],[122,'记忆·共享'],[124,'历史文化墙']].map(([p,t])=>plate(p,t)),
  {type:'pdf',src:'media/anhai-portfolio.pdf',title:'烟火巷陌 · 完整方案图册',pages:125},
 ],
 'deep-street':[
  {type:'image',src:'media/portfolio-image-3.jpg',full:'media/board-1-full.jpg',title:'故里逢春 · 场地问题与更新策略'},
  {type:'image',src:'media/portfolio-image-4.jpg',full:'media/board-2-full.jpg',title:'故里逢春 · 总体规划与空间分析'},
  {type:'image',src:'media/portfolio-image-5.jpg',full:'media/board-3-full.jpg',title:'故里逢春 · 主要节点效果'},
 ],
}
export const objectStudies=[
 {src:'media/portfolio-image-1.jpg',title:'可变构筑物 · 夜景',description:'以构件的排列与展开，探索形态、光影和空间的变化。'},
 {src:'media/portfolio-image-2.jpg',title:'框景与路径 · 日景',description:'以方框、圆形与木质构件，组织观看和穿行的关系。'},
]
