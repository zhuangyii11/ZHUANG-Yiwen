export const mediaURL = path => `${import.meta.env.BASE_URL}${path}`
export const films = [
 {id:'flower',title:'四时悸动 花朝如约',kind:'景观动画',duration:'03:15',src:'media/film-flower.mp4',poster:'media/film-flower-poster.jpg',description:'跟随镜头穿过场地、建筑与水岸，在光影和季节的变化中感受空间。'},
 {id:'clip-1',title:'入口景观与庭院',kind:'烟火巷陌',duration:'00:05',src:'media/clip-1.mp4',poster:'media/clip-1-poster.jpg',description:'沿入口靠近，观看燕尾脊、红砖景墙与街巷空间的衔接。'},
 {id:'clip-2',title:'寻味三里 · 民宿',kind:'烟火巷陌',duration:'00:08',src:'media/clip-2.mp4',poster:'media/clip-2-poster.jpg',description:'从建筑立面走向庭院入口，观察传统砖瓦与当代休憩空间的关系。'},
 {id:'clip-3',title:'廊下光影',kind:'烟火巷陌',duration:'00:05',src:'media/clip-3.mp4',poster:'media/clip-3-poster.jpg',description:'在木构廊道中感受光线、材料与步行视角的变化。'},
 {id:'clip-4',title:'沿街店铺与砖景墙',kind:'烟火巷陌',duration:'00:06',src:'media/clip-4.mp4',poster:'media/clip-4-poster.jpg',description:'从广生堂店铺转向街边景墙，观看文化元素如何进入日常街景。'},
 {id:'clip-5',title:'石井书院',kind:'烟火巷陌',duration:'00:06',src:'media/clip-5.mp4',poster:'media/clip-5-poster.jpg',description:'以靠近书院的镜头，呈现屋顶轮廓、入口尺度与街道立面的细节。'},
]
export const coverFilms={anhai:films[1],'deep-street':films[4],park:films[3],'reading-room':films[0]}
export const projectCovers={'deep-street':'media/town-cover.jpg'}
const plate=(page,title)=>({type:'image',src:`media/anhai-page-${String(page).padStart(3,'0')}.jpg`,title,page})
export const projectMedia={
 anhai:[
  ...films.filter(f=>['clip-2','clip-5'].includes(f.id)).map(f=>({...f,type:'video'})),
  ...[[52,'总平面图'],[73,'社区公共生活片区'],[85,'非遗体验片区'],[95,'民宿与书院片区'],[98,'寻味三里民宿'],[100,'民宿庭院'],[102,'石井书院'],[112,'街巷导向设计'],[124,'历史文化墙']].map(([p,t])=>plate(p,t)),
 ],

}
export const objectStudies=[
 {src:'media/portfolio-image-1.jpg',title:'可变构筑物 · 夜景',description:'构件通过排列展开，形成不同的空间形态。可变结构回应使用，呈现光影的变化。'},
 {src:'media/portfolio-image-2.jpg',title:'框景与路径 · 日景',description:'方框圆形组织框景，木质构件串联路径。构筑细节引导观看，连接行走与停留。'},
]
