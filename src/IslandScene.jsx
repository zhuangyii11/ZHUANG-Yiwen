import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { walkingPoints, walkingEdges, walkingRoute, nearestPathPoint } from './walkway'

export const destinations = [
 {id:'arrival',name:'初见安海',subtitle:'地方与设计缘起',point:[-3.8,2.4,.4],color:'#b46146'},
 {id:'routes',name:'三味街巷',subtitle:'烟火 · 市井 · 人情',point:[-.7,2.7,-.8],color:'#9d704e'},
 {id:'market',name:'潮汐市集',subtitle:'一条街的三个时段',point:[1.2,2.8,-3.5],color:'#a67f47'},
 {id:'community',name:'邻里日常',subtitle:'让公共生活重新发生',point:[3.8,2,.2],color:'#6b815c'},
 {id:'academy',name:'民宿书院',subtitle:'停留与文化相遇',point:[.2,2.2,3.5],color:'#527e78'},
 {id:'craft',name:'细部工坊',subtitle:'材料与公共设施',point:[-3.2,2,2.7],color:'#8c6b73'},
]
const DAY = '#dbe7df', NIGHT = '#273f48'

function islandHeight(x, z) {
  return 0.8 + 0.23 * Math.sin(x * .6) * Math.cos(z * .7)
    + 1.5 * Math.exp(-((x + 1.9) ** 2 / 5 + (z + 3) ** 2 / 5))
    + .8 * Math.exp(-((x - 3) ** 2 / 5 + (z + 2.5) ** 2 / 4))
}
function groundGeometry() {
  const pts = [], cols = [], idx = [], rings = 19, segments = 90
  const dark = new THREE.Color('#839767'), light = new THREE.Color('#bbc5a0')
  for (let r = 0; r <= rings; r++) {
    for (let i = 0; i <= segments; i++) {
      const a = i / segments * Math.PI * 2
      const edge = 1 + .08 * Math.sin(3 * a) + .045 * Math.cos(7 * a)
      const radius = r / rings
      const x = Math.cos(a) * 6.5 * radius * edge, z = Math.sin(a) * 5.8 * radius * edge
      const falloff = Math.pow(Math.max(0, (radius - .75) / .25), 2)
      const y = islandHeight(x, z) * (1 - .65 * falloff)
      pts.push(x, y, z)
      const c = dark.clone().lerp(light, Math.min(.85, y / 4 + .12 * Math.sin(a * 12)))
      cols.push(c.r, c.g, c.b)
      if (r < rings && i < segments) {
        const j = r * (segments + 1) + i, k = j + segments + 1
        idx.push(j, j + 1, k, k, j + 1, k + 1)
      }
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3))
  g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3))
  g.setIndex(idx); g.computeVertexNormals(); return g
}
function buildWorld(scene) {
  const world = new THREE.Group(); scene.add(world)
  const mat = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: .85, flatShading: true, ...extra })
  const materials = { stone: mat('#e6ddc9'), wood: mat('#9b7860'), roof: mat('#a66c57'), pale: mat('#e4d5b7'), leaves: mat('#6a835c'), pink: mat('#c9a4a6'), dark: mat('#465c4b'), water: mat('#8bb9ac', {roughness:.22, metalness:.12}) }
  const box = (parent, size, pos, material, rotation = 0) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(...size), material); m.position.set(...pos); m.rotation.y = rotation; m.castShadow = true; m.receiveShadow = true; parent.add(m); return m
  }
  const cylinder = (parent, r1, r2, h, pos, material, n = 12) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, n), material); m.position.set(...pos); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m
  }
  const terrain = new THREE.Mesh(groundGeometry(), new THREE.MeshStandardMaterial({vertexColors:true, flatShading:true, roughness:1, side:THREE.DoubleSide})); terrain.receiveShadow = true; terrain.castShadow = true; world.add(terrain)
  // Warm sand and a submerged rocky base make the island read as a miniature landscape.
  const sand = cylinder(world, 6.5, 5.8, .44, [0, .15, 0], mat('#d9cfb0'), 90); sand.scale.z = .89
  const base = cylinder(world, 5.8, 5.4, 1.25, [0,-.48,0], mat('#7b8a73'), 13); base.scale.z = .9
  const sea = new THREE.Mesh(new THREE.CircleGeometry(160, 100), materials.water); sea.rotation.x = -Math.PI / 2; sea.position.y = -.08; sea.receiveShadow = true; world.add(sea)
  const rippleMat = new THREE.MeshBasicMaterial({color:'#d5e8dc', transparent:true, opacity:.22, side:THREE.DoubleSide})
  const ripples = []
  for (let i=0; i<5; i++) { const ring=new THREE.Mesh(new THREE.RingGeometry(7+i*.7, 7.035+i*.7, 100), rippleMat.clone()); ring.rotation.x=-Math.PI/2; ring.scale.y=.89; ring.position.y=-.065+i*.001; world.add(ring); ripples.push(ring) }
  const pathMat = mat('#d8ceb4')
  function path(a,b,width=.27){
    const positions=[],indices=[]
    const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz),nx=-dz/length*width,nz=dx/length*width
    for(let i=0;i<=24;i++){const t=i/24,x=a[0]+dx*t,z=a[1]+dz*t;positions.push(x+nx,islandHeight(x+nx,z+nz)+.055,z+nz,x-nx,islandHeight(x-nx,z-nz)+.055,z-nz);if(i<24){const n=i*2;indices.push(n,n+2,n+1,n+1,n+2,n+3)}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setIndex(indices);g.computeVertexNormals();const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:'#e5d7b9',roughness:1,side:THREE.DoubleSide}));m.receiveShadow=true;world.add(m)
  }
  walkingEdges.forEach(([a,b])=>path(walkingPoints[a],walkingPoints[b]))
  const stationRings=[]
  destinations.forEach((d,i)=>{const[x,z]=walkingPoints[i];const r=new THREE.Mesh(new THREE.RingGeometry(.28,.36,32),new THREE.MeshBasicMaterial({color:d.color,transparent:true,opacity:.75,side:THREE.DoubleSide}));r.rotation.x=-Math.PI/2;r.position.set(x,islandHeight(x,z)+.07,z);world.add(r);stationRings.push(r)})
  // Old street: tiled-roof houses and a small archway.
  function house(x,z,w=1.15,d=.95,h=.8) {
    const g=new THREE.Group(); g.position.set(x,islandHeight(x,z),z); world.add(g)
    box(g,[w,h,d],[0,h/2,0],materials.stone)
    const roof = new THREE.Mesh(new THREE.CylinderGeometry(.02,w*.75,.44,4),materials.roof); roof.rotation.y=Math.PI/4; roof.scale.z=d/w; roof.position.y=h+.2; roof.castShadow=true; g.add(roof)
    box(g,[.23,.48,.025],[0,.24,d/2+.02],materials.wood)
    for(const side of [-1,1]) box(g,[.2,.22,.035],[side*w*.3,h*.58,d/2+.025],materials.dark)
    return g
  }
  house(-3.8,.1); house(-4.1,-1.25,.85,.85,.65); house(-2.6,-.8,.75,.7,.65)
  // Community: a rounded common table surrounded by warm, modest buildings.
  house(-.4,-3.85,1,.8,.75); house(2.5,-3.65,.8,.8,.64)
  for(let i=0;i<3;i++){const x=.3+i*.75,z=-3.25,y=islandHeight(x,z);box(world,[.55,.4,.42],[x,y+.2,z],materials.wood);for(const k of[-1,1])cylinder(world,.025,.025,1,[x+k*.25,y+.5,z],materials.wood,6);for(let j=0;j<4;j++)box(world,[.16,.07,.6],[x-.24+j*.16,y+1,z],j%2?materials.pale:materials.roof)}
  const commonY=islandHeight(.2,-2.7)
  cylinder(world,.52,.52,.09,[.2,commonY+.2,-2.7],materials.wood)
  for(let i=0;i<4;i++) {const a=i*Math.PI/2;cylinder(world,.12,.12,.25,[.2+Math.cos(a)*.7,commonY+.12,-2.7+Math.sin(a)*.7],materials.pale)}
  // Garden: repeating sculptural arches, flower beds and a curved bench.
  const gardenY=islandHeight(3.7,.2)
  for(let i=0;i<3;i++) {
    const arch=new THREE.Group(); arch.position.set(4.1+i*.4,gardenY,.3-i*.6); world.add(arch)
    box(arch,[.1,1.18,.1],[-.55,.59,0],materials.pale);box(arch,[.1,1.18,.1],[.55,.59,0],materials.pale)
    const arc=new THREE.Mesh(new THREE.TorusGeometry(.55,.05,6,24,Math.PI),materials.pale);arc.position.y=1.18;arch.add(arc)
  }
  for(let i=0;i<26;i++) {const a=i*2.4;const x=3.6+Math.cos(a)*(.6+i*.018),z=1.3+Math.sin(a)*.55;const y=islandHeight(x,z);const flower=new THREE.Mesh(new THREE.IcosahedronGeometry(.1,0),i%3===0?materials.pale:materials.pink);flower.position.set(x,y+.14,z);world.add(flower)}
  // Waterfront pavilion: a pond, timber deck, columns and a pitched roof.
  const pavilion=new THREE.Group(); pavilion.position.set(.1,islandHeight(.1,3.3),3.4);world.add(pavilion)
  box(pavilion,[2.25,.12,1.6],[0,.06,0],materials.wood)
  for(const x of [-.9,.9])for(const z of [-.6,.6]) cylinder(pavilion,.045,.045,1.1,[x,.6,z],materials.wood,8)
  const roof=new THREE.Mesh(new THREE.CylinderGeometry(.08,1.7,.55,4),materials.roof);roof.rotation.y=Math.PI/4;roof.scale.z=.78;roof.position.y=1.38;roof.castShadow=true;pavilion.add(roof)
  box(pavilion,[1.4,.06,.25],[0,.45,.1],materials.pale)
  const pool=new THREE.Mesh(new THREE.CircleGeometry(1,48),mat('#80aaa0',{roughness:.2}));pool.rotation.x=-Math.PI/2;pool.scale.set(1.6,.65,1);pool.position.set(.2,.83,4.35);world.add(pool)
  // A boardwalk and moored paper-like sailing boat.
  for(let i=0;i<17;i++) box(world,[.9,.08,.16],[-2.2,.26,4.6+i*.17],materials.wood)
  for(let i=0;i<4;i++)for(const x of [-2.6,-1.8]) cylinder(world,.035,.035,.65,[x,.17,4.7+i*.75],materials.wood,6)
  const boat=new THREE.Group();boat.position.set(-3.5,.1,6.8);world.add(boat)
  const hull=new THREE.Mesh(new THREE.SphereGeometry(.5,4,3,0,Math.PI*2,0,Math.PI/2),materials.pale);hull.rotation.z=Math.PI;hull.scale.set(.55,.35,1.5);boat.add(hull)
  cylinder(boat,.018,.018,1.4,[0,.7,0],materials.wood,6)
  const sailGeo=new THREE.BufferGeometry();sailGeo.setAttribute('position',new THREE.Float32BufferAttribute([.03,.3,0,.03,1.35,0,.03,.32,.6],3));sailGeo.computeVertexNormals();boat.add(new THREE.Mesh(sailGeo,mat('#f5edd9',{side:THREE.DoubleSide})))
  // A materials workshop completes the graduation-design circuit.
  const wx=-3.2,wz=2.75,wy=islandHeight(wx,wz)
  for(let row=0;row<4;row++)for(let col=0;col<4;col++)if((row+col)%3!==1)box(world,[.2,.13,.14],[wx-.3+col*.21,wy+.1+row*.15,wz-.3],materials.roof)
  for(const x of[-3.7,-2.8])cylinder(world,.035,.035,1,[x,islandHeight(x,3)+.5,3],materials.wood,6)
  for(let i=0;i<6;i++)box(world,[.08,.08,.9],[-3.7+i*.18,wy+1,3],materials.wood)
  box(world,[.9,.12,.35],[-3.2,wy+.3,3.35],materials.pale)
  // A small landing connects the visitor to the first chapter.
  for(let i=0;i<7;i++)box(world,[.8,.08,.16],[-4.7,islandHeight(-4.5,2.8)-.1,2.8+i*.17],materials.wood)
  // A dock sign, tied pennants and a small life ring make arrival feel inhabited.
  const sign=new THREE.Group();sign.position.set(-4.95,islandHeight(-4.95,2.55),2.55);world.add(sign)
  cylinder(sign,.035,.045,1.05,[0,.5,0],materials.wood,8)
  box(sign,[.68,.23,.09],[.2,.9,0],materials.pale,-.12)
  box(sign,[.5,.18,.09],[.13,.65,0],materials.roof,.1)
  const lifeRing=new THREE.Mesh(new THREE.TorusGeometry(.16,.045,6,20),materials.pale);lifeRing.position.set(-4.98,islandHeight(-4.5,2.8)+.1,3.5);world.add(lifeRing)
  // Night market: a sagging string of small lanterns above the three stalls.
  const lanternMat=mat('#d28a58',{emissive:'#ffbc6b',emissiveIntensity:.15}),lanterns=[]
  const cable=[]
  for(let i=0;i<=20;i++){const x=-.25+i*.125,z=-3.2;cable.push(new THREE.Vector3(x,islandHeight(x,z)+1.58-.2*Math.sin(i/20*Math.PI),z))}
  const wire=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cable),30,.012,4,false),materials.dark);world.add(wire)
  for(const x of[-.25,2.25])cylinder(world,.027,.035,1.65,[x,islandHeight(x,-3.2)+.825,-3.2],materials.wood,6)
  for(let i=0;i<6;i++){const x=-.08+i*.43,z=-3.2,y=islandHeight(x,z)+1.33-.16*Math.sin(i/5*Math.PI),g=new THREE.Group();g.position.set(x,y,z);world.add(g);cylinder(g,.09,.09,.16,[0,0,0],lanternMat,10);cylinder(g,.04,.04,.035,[0,-.1,0],materials.roof,8);lanterns.push(g)}
  // Quiet neighbours seated at the garden edge, with a book and a shared bench.
  const bench=new THREE.Group();bench.position.set(4.05,islandHeight(4.05,1.95),1.95);bench.rotation.y=-.3;world.add(bench)
  box(bench,[1.1,.1,.38],[0,.28,0],materials.wood);box(bench,[1.1,.25,.07],[0,.53,-.18],materials.wood)
  for(const x of[-.38,.38])box(bench,[.07,.3,.3],[x,.15,0],materials.dark)
  for(const [x,color] of[[-.28,'#b8775e'],[.28,'#6b8b82']]){cylinder(bench,.09,.12,.27,[x,.47,0],mat(color),8);const head=new THREE.Mesh(new THREE.SphereGeometry(.105,10,8),mat('#e2c5a2'));head.position.set(x,.73,0);bench.add(head);box(bench,[.14,.04,.15],[x,.36,.17],materials.pale);for(const dx of[-.04,.04])box(bench,[.04,.2,.04],[x+dx,.18,.22],materials.dark)}
  // Two sea birds glide slowly around the harbour. Motion can be reduced in OS settings.
  const birds=[]
  for(let i=0;i<2;i++){const bird=new THREE.Group(),wings=[];cylinder(bird,.035,.055,.2,[0,0,0],materials.pale,6).rotation.x=Math.PI/2;for(const side of[-1,1]){const wing=new THREE.Group();const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([0,0,0,side*.4,.04,.06,side*.2,0,-.13],3));g.computeVertexNormals();wing.add(new THREE.Mesh(g,mat('#f7f2de',{side:THREE.DoubleSide})));bird.add(wing);wings.push(wing)}bird.position.set(-4+i*2,4.7+i*.5,5);world.add(bird);birds.push({bird,wings})}
  // A few warm guide stones appear only along an active journey.
  const guides=[]
  for(let i=0;i<18;i++){const g=new THREE.Mesh(new THREE.SphereGeometry(.055,6,4),new THREE.MeshBasicMaterial({color:'#fff5d2',transparent:true,opacity:.7}));g.visible=false;world.add(g);guides.push(g)}
  // Lighthouse and its warm beacon.
  const lx=-.7,lz=-.8,ly=islandHeight(lx,lz)
  cylinder(world,.22,.37,1.9,[lx,ly+.95,lz],materials.stone,10)
  cylinder(world,.37,.37,.12,[lx,ly+1.86,lz],materials.roof)
  const glowMat=mat('#f7d18b',{emissive:'#ffd890',emissiveIntensity:.4})
  cylinder(world,.2,.2,.38,[lx,ly+2.1,lz],glowMat,8)
  cylinder(world,0,.4,.35,[lx,ly+2.46,lz],materials.roof,8)
  const beacon=new THREE.PointLight('#ffd28c',0,9,2);beacon.position.set(lx,ly+2.2,lz);world.add(beacon)
  // Seeded placement keeps the scene stable across visits.
  let seed=27; const random=()=>{seed=(seed*16807)%2147483647;return(seed-1)/2147483646}
  for(let i=0;i<100;i++) {
    const x=(random()-.5)*12,z=(random()-.5)*10
    if(nearestPathPoint([x,z]).distance<.72||(x*x/34+z*z/25)>.85||destinations.some(d=>Math.hypot(x-d.point[0],z-d.point[2])<1.5)||Math.hypot(x+.7,z+.8)<1|| (z>2&&x<2&&x>-3.2))continue
    const y=islandHeight(x,z),s=.55+random()*.65
    cylinder(world,.04,.065,s*.65,[x,y+s*.28,z],materials.wood,5)
    const tree=new THREE.Mesh(new THREE.ConeGeometry(.4*s,1.3*s,6),i%5===0?materials.dark:materials.leaves);tree.position.set(x,y+s*.95,z);tree.castShadow=true;world.add(tree)
    const lower=tree.clone();lower.scale.set(1.2,.8,1.2);lower.position.y-=s*.25;world.add(lower)
  }
  for(let i=0;i<22;i++){const a=i*2.3;const x=Math.cos(a)*6.2,z=Math.sin(a)*5.3;const rock=new THREE.Mesh(new THREE.DodecahedronGeometry(.2+random()*.25,0),i%2?materials.pale:materials.stone);rock.position.set(x,.23,z);rock.scale.y=.65;rock.rotation.set(random(),random(),random());world.add(rock)}
  const clouds=[]
  for(const [x,y,z] of [[-5,7,-6],[4,6,-4],[7,5,3]]){const c=new THREE.Group();c.position.set(x,y,z);for(let j=0;j<3;j++){const p=new THREE.Mesh(new THREE.SphereGeometry(.65,10,6),mat('#f3f1df',{transparent:true,opacity:.85}));p.scale.set(1.2,.45,.7);p.position.x=j*.6;c.add(p)}world.add(c);clouds.push(c)}
  const traveller=new THREE.Group();world.add(traveller)
  const coat=mat('#bd654a'),skin=mat('#e4c5a2'),trousers=mat('#465a4d'),hat=mat('#f4e6c8'),pack=mat('#6f8060')
  const sphere=(r,pos,material)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(r,12,8),material);m.position.set(...pos);m.castShadow=true;traveller.add(m);return m}
  const body=new THREE.Mesh(new THREE.CapsuleGeometry(.13,.27,4,8),coat);body.position.y=.64;body.castShadow=true;traveller.add(body)
  sphere(.145,[0,.98,0],skin);cylinder(traveller,.16,.16,.08,[0,1.11,0],hat,12);box(traveller,[.3,.025,.22],[0,1.08,.09],hat)
  box(traveller,[.2,.25,.13],[0,.65,-.16],pack)
  const limbs=[]
  for(const side of[-1,1]){const leg=new THREE.Group();leg.position.set(side*.075,.44,0);traveller.add(leg);cylinder(leg,.045,.05,.32,[0,-.16,0],trousers,8);box(leg,[.1,.06,.16],[0,-.33,.025],materials.dark);limbs.push(leg);const arm=new THREE.Group();arm.position.set(side*.16,.78,0);traveller.add(arm);cylinder(arm,.038,.04,.26,[0,-.13,0],coat,8);limbs.push(arm)}
  const shadow=new THREE.Mesh(new THREE.CircleGeometry(.23,24),new THREE.MeshBasicMaterial({color:'#485c42',transparent:true,opacity:.18,side:THREE.DoubleSide}));shadow.rotation.x=-Math.PI/2;shadow.position.y=.012;traveller.add(shadow)
  traveller.scale.setScalar(1.18)
  return {world, sea, ripples, boat, clouds, beacon, glowMat, traveller, limbs, stationRings, terrain, lanternMat, lanterns, birds, guides}

}

export default function IslandScene({onSelect,activeId,night,command,labelsRef,onStatus,journey,onArrive,onWalking,onInspect,moveInput,avatarLabelRef,onManual,visited=[],paused=false,introducing=false,openingRun=0,onOpeningEnd}){
 const containerRef=useRef(null),api=useRef(null),state=useRef({})
 state.current={onSelect,activeId,night,onStatus,journey,onArrive,onWalking,onInspect,moveInput,onManual,visited,paused,introducing,onOpeningEnd}
 useEffect(()=>{if(api.current&&command){if(command.type==='reset')api.current.reset();else if(command.type==='locate')api.current.locate();else if(command.type==='home')api.current.home();else api.current.zoom(command.type==='in'?.82:1.22)}},[command])
 useEffect(()=>{if(api.current){if(introducing)api.current.playOpening();else api.current.stopOpening()}},[introducing,openingRun])
 useEffect(()=>{if(api.current&&journey)api.current.walkTo(journey.id)},[journey])
 useEffect(()=>{
  const host=containerRef.current
  let renderer,scene,controls,frame=0,observer,visible=true,disposed=false
  const motion=window.matchMedia('(prefers-reduced-motion: reduce)'),keys=new Set()
  try{
   renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'});renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.65));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.2;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap
   renderer.domElement.setAttribute('aria-hidden','true');host.appendChild(renderer.domElement)
   scene=new THREE.Scene();scene.fog=new THREE.Fog(DAY,36,90)
   const camera=new THREE.PerspectiveCamera(34,1,.1,200)
   controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.enablePan=false;controls.enableZoom=false;controls.minPolarAngle=.4;controls.maxPolarAngle=1.3;controls.target.set(0,1,0);controls.rotateSpeed=.5;renderer.domElement.style.touchAction='pan-y'
   const reset=()=>{const mobile=host.clientWidth<760;camera.position.set(mobile?16:14,mobile?18:16,mobile?22:19);controls.target.set(0,1,0);controls.update()};reset()
   const ambient=new THREE.HemisphereLight('#fff7e1','#5a776e',2.1);scene.add(ambient)
   const sun=new THREE.DirectionalLight('#fff2d6',3.5);sun.position.set(-8,18,12);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-12,right:12,top:12,bottom:-12});sun.shadow.bias=-.0005;scene.add(sun)
   const world=buildWorld(scene),person=world.traveller
   const spawn=walkingPoints[6];person.position.set(spawn[0],islandHeight(...spawn)+.08,spawn[1])
   let route=[],goal=null,lastNear=null,wasMoving=false,phase=0,previous=0,cinematicStart=null
   const clearGuides=()=>world.guides.forEach(g=>{g.visible=false})
   const showGuides=points=>{clearGuides();let total=0;const spans=points.slice(1).map((p,i)=>{const d=Math.hypot(p[0]-points[i][0],p[1]-points[i][1]);total+=d;return d});if(total<.2)return;world.guides.forEach((g,i)=>{let d=total*(i+.5)/world.guides.length;for(let j=0;j<spans.length;j++){if(d<=spans[j]){const t=d/spans[j],a=points[j],b=points[j+1],x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;g.position.set(x,islandHeight(x,z)+.1,z);g.visible=true;break}d-=spans[j]}})}
   const notify=m=>{if(wasMoving!==m){wasMoving=m;state.current.onWalking?.(m)}}
   const walkTo=id=>{const i=destinations.findIndex(d=>d.id===id);if(i<0)return;keys.clear();goal=id;route=walkingRoute([person.position.x,person.position.z],walkingPoints[i]);showGuides(route);notify(true);if(route.length<2){state.current.onArrive?.(id);route=[];notify(false)}}
   const playOpening=()=>{if(motion.matches){state.current.onOpeningEnd?.();return}cinematicStart=performance.now();controls.enabled=false}
   const stopOpening=()=>{if(cinematicStart!==null){cinematicStart=null;controls.enabled=true;reset()}}
   api.current={reset,walkTo,playOpening,stopOpening,locate:()=>{const next=new THREE.Vector3(person.position.x*.25,1,person.position.z*.25),delta=next.clone().sub(controls.target);camera.position.add(delta);controls.target.copy(next)},home:()=>{clearGuides();route=[];goal=null;lastNear=null;keys.clear();person.position.set(spawn[0],islandHeight(...spawn)+.08,spawn[1]);notify(false);state.current.onArrive?.(null);reset()},zoom:factor=>{const offset=camera.position.clone().sub(controls.target).multiplyScalar(factor);offset.setLength(THREE.MathUtils.clamp(offset.length(),15,44));camera.position.copy(controls.target).add(offset)}}
   const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2(),picking=[]
   destinations.forEach((d,i)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(.85,8,6),new THREE.MeshBasicMaterial({visible:false}));m.position.set(d.point[0],islandHeight(d.point[0],d.point[2])+.7,d.point[2]);m.userData.id=d.id;scene.add(m);picking.push(m)})
   let start=null
   const down=e=>{start=[e.clientX,e.clientY];host.focus({preventScroll:true})}
   const up=e=>{if(!start||Math.hypot(e.clientX-start[0],e.clientY-start[1])>7)return;const b=host.getBoundingClientRect();pointer.set((e.clientX-b.left)/b.width*2-1,-(e.clientY-b.top)/b.height*2+1);raycaster.setFromCamera(pointer,camera);const hit=raycaster.intersectObjects(picking)[0];if(hit){state.current.onSelect?.(hit.object.userData.id);return}const land=raycaster.intersectObject(world.terrain)[0];if(land){state.current.onManual?.();clearGuides();route=walkingRoute([person.position.x,person.position.z],[land.point.x,land.point.z]);goal=null;notify(true)}}
   const keydown=e=>{if(e.metaKey||e.ctrlKey||e.altKey)return;const k=e.key.toLowerCase();if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(k)){e.preventDefault();if(route.length||goal)state.current.onManual?.();keys.add(k);clearGuides();route=[];goal=null}else if(k==='e'&&lastNear){e.preventDefault();state.current.onInspect?.(lastNear)}}
   const keyup=e=>keys.delete(e.key.toLowerCase()),blur=()=>keys.clear()
   renderer.domElement.addEventListener('pointerdown',down);renderer.domElement.addEventListener('pointerup',up);host.addEventListener('keydown',keydown);host.addEventListener('keyup',keyup);host.addEventListener('blur',blur)
   const resize=()=>{const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()};observer=new ResizeObserver(resize);observer.observe(host);resize()
   const projected=new THREE.Vector3(),dayColor=new THREE.Color(DAY),nightColor=new THREE.Color(NIGHT),forward=new THREE.Vector3(),right=new THREE.Vector3()
   let blend=0
   const render=time=>{
    if(disposed)return
    const dt=Math.min(.045,(time-previous)/1000||.016);previous=time
    if(visible&&!document.hidden){
     if(cinematicStart!==null){const t=Math.min(1,(time-cinematicStart)/5800),ease=t*t*(3-2*t),mobile=host.clientWidth<760,x=mobile?16:14,z=mobile?22:19,r=Math.hypot(x,z)*(1.24-.24*ease),angle=Math.atan2(x,z)+.42*(1-ease);camera.position.set(Math.sin(angle)*r,(mobile?18:16)+5*(1-ease),Math.cos(angle)*r);controls.target.set(0,.7+.3*ease,0);if(t>=1){cinematicStart=null;controls.enabled=true;reset();state.current.onOpeningEnd?.()}}
     controls.update();blend=THREE.MathUtils.lerp(blend,state.current.night?1:0,.045);scene.fog.color.copy(dayColor).lerp(nightColor,blend);world.sea.material.color.set('#8bb9ac').lerp(new THREE.Color('#355f6d'),blend);ambient.intensity=2.1-blend*1.15;sun.intensity=3.5-blend*2.95;world.beacon.intensity=blend*12;world.glowMat.emissiveIntensity=.4+blend*2;world.lanternMat.emissiveIntensity=.15+blend*2.5
     let dx=0,dz=0,moving=false
     const pad=state.current.moveInput||{},kx=(keys.has('d')||keys.has('arrowright')?1:0)-(keys.has('a')||keys.has('arrowleft')?1:0)+(pad.x||0),ky=(keys.has('w')||keys.has('arrowup')?1:0)-(keys.has('s')||keys.has('arrowdown')?1:0)+(pad.y||0)
     if(!state.current.paused&&(kx||ky)){if(route.length||goal)state.current.onManual?.();clearGuides();route=[];goal=null;camera.getWorldDirection(forward);forward.y=0;forward.normalize();right.set(-forward.z,0,forward.x);dx=forward.x*ky+right.x*kx;dz=forward.z*ky+right.z*kx;const n=Math.hypot(dx,dz);dx/=n;dz/=n;const target=[person.position.x+dx*dt*2.4,person.position.z+dz*dt*2.4],near=nearestPathPoint(target);if(near.distance>.62){const a=(target[0]-near.point[0])/near.distance,b=(target[1]-near.point[1])/near.distance;target[0]=near.point[0]+a*.62;target[1]=near.point[1]+b*.62}moving=Math.hypot(target[0]-person.position.x,target[1]-person.position.z)>.001;person.position.x=target[0];person.position.z=target[1]}
     else if(!state.current.paused&&route.length){const target=route[0],x=target[0]-person.position.x,z=target[1]-person.position.z,d=Math.hypot(x,z);if(d<.045){person.position.x=target[0];person.position.z=target[1];route.shift()}else{const step=Math.min(d,dt*(motion.matches?3.2:2.4));dx=x/d;dz=z/d;person.position.x+=dx*step;person.position.z+=dz*step;moving=true}if(!route.length&&goal){clearGuides();const id=goal;goal=null;lastNear=id;state.current.onArrive?.(id)}}
     notify(moving||route.length>0);if(moving){phase+=dt*10;person.rotation.y=Math.atan2(dx,dz)}world.limbs.forEach((limb,i)=>{limb.rotation.x=moving&&!motion.matches?Math.sin(phase+(i<2?0:Math.PI))*((i%2)?-.35:.45):0})
     person.position.y=islandHeight(person.position.x,person.position.z)+.08+(moving&&!motion.matches?Math.abs(Math.sin(phase))*.025:0)
     let nearId=null;destinations.forEach((d,i)=>{if(Math.hypot(person.position.x-walkingPoints[i][0],person.position.z-walkingPoints[i][1])<.68)nearId=d.id;const ring=world.stationRings[i];ring.scale.setScalar(d.id===nearId?1.12:1);ring.material.opacity=d.id===state.current.activeId?.95:.65;ring.material.color.set(state.current.visited.includes(d.id)?'#6d8761':d.color)})
     if(nearId!==lastNear&&!goal){lastNear=nearId;state.current.onArrive?.(nearId)}
     if(!motion.matches){world.birds.forEach(({bird,wings},i)=>{const a=time*.00012+i*2.2;bird.position.set(Math.cos(a)*8,4.7+i*.45+Math.sin(a*2)*.15,Math.sin(a)*6.8);bird.rotation.y=-a;wings.forEach((wing,j)=>{wing.rotation.z=Math.sin(time*.002+i)*.18*(j?1:-1)})});world.lanterns.forEach((lamp,i)=>{lamp.rotation.z=Math.sin(time*.001+i)*.035});world.guides.forEach((g,i)=>{g.material.opacity=.45+.3*Math.sin(time*.004-i*.5)});world.boat.position.y=.12+Math.sin(time*.0011)*.06;world.boat.rotation.z=Math.sin(time*.0009)*.04;world.clouds.forEach((c,i)=>{c.position.x+=Math.sin(time*.00012+i)*.0008});world.ripples.forEach((r,i)=>{const t=(time*.00006+i*.2)%1;r.scale.setScalar(1+t*.08);r.material.opacity=.18*(1-t)})}
     destinations.forEach(d=>{const label=labelsRef.current[d.id];if(!label)return;projected.set(d.point[0],islandHeight(d.point[0],d.point[2])+d.point[1]*.57,d.point[2]).project(camera);label.style.transform=`translate3d(${(projected.x*.5+.5)*host.clientWidth}px,${(-projected.y*.5+.5)*host.clientHeight}px,0) translate(-50%,-100%)`;label.style.visibility=projected.z>1?'hidden':'visible'})
     const tag=avatarLabelRef?.current;if(tag){projected.copy(person.position).add(new THREE.Vector3(0,1.5,0)).project(camera);tag.style.transform=`translate3d(${(projected.x*.5+.5)*host.clientWidth}px,${(-projected.y*.5+.5)*host.clientHeight}px,0) translate(-50%,-100%)`}
     host.dataset.travellerX=person.position.x.toFixed(2);host.dataset.travellerZ=person.position.z.toFixed(2);host.dataset.moving=String(moving);renderer.render(scene,camera)
    }
    frame=requestAnimationFrame(render)
   }
   frame=requestAnimationFrame(render);state.current.onStatus?.('ready');if(state.current.introducing)playOpening();if(state.current.journey)walkTo(state.current.journey.id)
   const visibility=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting});visibility.observe(host)
   const contextLost=e=>{e.preventDefault();state.current.onStatus?.('error')};renderer.domElement.addEventListener('webglcontextlost',contextLost)
   api.current.cleanup=()=>{visibility.disconnect();renderer.domElement.removeEventListener('pointerdown',down);renderer.domElement.removeEventListener('pointerup',up);renderer.domElement.removeEventListener('webglcontextlost',contextLost);host.removeEventListener('keydown',keydown);host.removeEventListener('keyup',keyup);host.removeEventListener('blur',blur)}
  }catch(e){console.error('Island unavailable',e);state.current.onStatus?.('error')}
  return()=>{disposed=true;cancelAnimationFrame(frame);observer?.disconnect();api.current?.cleanup?.();api.current=null;controls?.dispose();if(scene){const geo=new Set(),mat=new Set();scene.traverse(o=>{if(o.geometry)geo.add(o.geometry);if(o.material)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>mat.add(m))});geo.forEach(g=>g.dispose());mat.forEach(m=>m.dispose())}renderer?.dispose();renderer?.domElement.remove()}
 },[labelsRef,avatarLabelRef])
 return <div className="island-canvas" ref={containerRef} tabIndex={0} role="application" aria-label="小岛漫游：点击小径移动，方向键或WASD行走，靠近站点后按E阅读"/>
}
