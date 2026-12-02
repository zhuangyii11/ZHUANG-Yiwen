import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'

export const destinations = [
  { id: 'anhai', name: '记忆街巷', subtitle: '安海古街更新', point: [-3.8, 2.4, 0.4], color: '#b46146' },
  { id: 'deep-street', name: '邻里聚落', subtitle: '赤坎旧城更新', point: [0.2, 2.6, -3.4], color: '#637356' },
  { id: 'park', name: '感知花园', subtitle: '景观与人群研究', point: [3.8, 1.8, 0.2], color: '#886b8d' },
  { id: 'reading-room', name: '水岸庭院', subtitle: '城市休憩空间', point: [0.2, 1.7, 4.2], color: '#467c7a' },
  { id: 'screening', name: '影像放映厅', subtitle: '六段空间影像', point: [-4.5, 1.8, 3.4], color: '#7c685b' },
]
const DAY = '#dbe7df', NIGHT = '#273f48'

function islandHeight(x, z) {
  return 0.8 + 0.23 * Math.sin(x * .6) * Math.cos(z * .7)
    + 2.7 * Math.exp(-((x + 1.9) ** 2 / 5 + (z + 3) ** 2 / 5))
    + 1.3 * Math.exp(-((x - 3) ** 2 / 5 + (z + 2.5) ** 2 / 4))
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
  const materials = { stone: mat('#e6ddc9'), wood: mat('#9b7860'), roof: mat('#725f56'), pale: mat('#e4d5b7'), leaves: mat('#6a835c'), pink: mat('#c9a4a6'), dark: mat('#465c4b'), water: mat('#8bb9ac', {roughness:.22, metalness:.12}) }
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
  function path(points, width=.22) {
    const curve = new THREE.CatmullRomCurve3(points.map(([x,z])=>new THREE.Vector3(x,islandHeight(x,z)+.07,z)))
    const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve,60,width,5,false),pathMat); mesh.scale.y=.99; world.add(mesh)
  }
  path([[-4.2,1],[-3,2.2],[-1.3,2.4],[0,3.5],[1.2,3.6],[3,2.5],[4.3,.5],[3.8,-1.7],[1.5,-3.7],[-.3,-4],[-3,-2.7],[-4.2,1]], .18)
  path([[-3,2.2],[-1.6,1.2],[.3,.6],[2.8,1.2]],.14)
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
  house(.1,-3.75,1,.8,.75); house(1.35,-3.15,.8,.8,.64)
  const commonY=islandHeight(.2,-2.7)
  cylinder(world,.52,.52,.09,[.2,commonY+.2,-2.7],materials.wood)
  for(let i=0;i<4;i++) {const a=i*Math.PI/2;cylinder(world,.12,.12,.25,[.2+Math.cos(a)*.7,commonY+.12,-2.7+Math.sin(a)*.7],materials.pale)}
  // Garden: repeating sculptural arches, flower beds and a curved bench.
  const gardenY=islandHeight(3.7,.2)
  for(let i=0;i<3;i++) {
    const arch=new THREE.Group(); arch.position.set(3.5+i*.4,gardenY,.3-i*.6); world.add(arch)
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
  // A small outdoor cinema connects the island to the real portfolio films.
  const cinemaY=islandHeight(-4.5,3.4)
  box(world,[1.45,.1,1.1],[-4.5,cinemaY+.03,3.4],materials.wood)
  box(world,[1.3,.86,.09],[-4.5,cinemaY+.8,3.1],materials.roof)
  box(world,[1.1,.65,.025],[-4.5,cinemaY+.8,3.16],mat('#e1d8bf',{emissive:'#c8ab7a',emissiveIntensity:.15}))
  for(const x of [-4.9,-4.1])box(world,[.35,.2,.3],[x,cinemaY+.18,3.8],materials.pale)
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
    if((x*x/34+z*z/25)>.85||destinations.some(d=>Math.hypot(x-d.point[0],z-d.point[2])<1.5)||Math.hypot(x+.7,z+.8)<1|| (z>2&&x<2&&x>-3.2))continue
    const y=islandHeight(x,z),s=.55+random()*.65
    cylinder(world,.04,.065,s*.65,[x,y+s*.28,z],materials.wood,5)
    const tree=new THREE.Mesh(new THREE.ConeGeometry(.4*s,1.3*s,6),i%5===0?materials.dark:materials.leaves);tree.position.set(x,y+s*.95,z);tree.castShadow=true;world.add(tree)
    const lower=tree.clone();lower.scale.set(1.2,.8,1.2);lower.position.y-=s*.25;world.add(lower)
  }
  for(let i=0;i<22;i++){const a=i*2.3;const x=Math.cos(a)*6.2,z=Math.sin(a)*5.3;const rock=new THREE.Mesh(new THREE.DodecahedronGeometry(.2+random()*.25,0),i%2?materials.pale:materials.stone);rock.position.set(x,.23,z);rock.scale.y=.65;rock.rotation.set(random(),random(),random());world.add(rock)}
  const clouds=[]
  for(const [x,y,z] of [[-5,7,-6],[4,6,-4],[7,5,3]]){const c=new THREE.Group();c.position.set(x,y,z);for(let j=0;j<3;j++){const p=new THREE.Mesh(new THREE.SphereGeometry(.65,10,6),mat('#f3f1df',{transparent:true,opacity:.85}));p.scale.set(1.2,.45,.7);p.position.x=j*.6;c.add(p)}world.add(c);clouds.push(c)}
  return {world, sea, ripples, boat, clouds, beacon, glowMat}
}

export default function IslandScene({ onSelect, activeId, night, command, labelsRef, onStatus }) {
  const containerRef = useRef(null)
  const state = useRef({onSelect,activeId,night,onStatus})
  const api=useRef(null)
  useEffect(()=>{state.current={onSelect,activeId,night,onStatus}},[onSelect,activeId,night,onStatus])
  useEffect(()=>{if(api.current&&command){if(command.type==='reset')api.current.reset();else api.current.zoom(command.type==='in'?.82:1.22)}},[command])
  useEffect(()=>{
    const host=containerRef.current
    let renderer, scene, controls, frame=0, observer, visible=true, disposed=false
    const motion=window.matchMedia('(prefers-reduced-motion: reduce)')
    try {
      renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'})
      renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.65));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.25
      renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap
      renderer.domElement.setAttribute('aria-hidden','true');host.appendChild(renderer.domElement)
      scene=new THREE.Scene();scene.fog=new THREE.Fog(DAY,36,90)
      const camera=new THREE.PerspectiveCamera(34,1,.1,200)
      controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.enablePan=false;controls.enableZoom=false;controls.minPolarAngle=.4;controls.maxPolarAngle=1.32;controls.target.set(0,1,0);controls.rotateSpeed=.55;renderer.domElement.style.touchAction='pan-y'
      const home=()=>{const mobile=host.clientWidth<760;camera.position.set(mobile?19:16,mobile?18:16,mobile?26:22);controls.target.set(0,1,0);controls.update()}
      home();api.current={reset:home,zoom:(factor)=>{const offset=camera.position.clone().sub(controls.target);offset.multiplyScalar(factor);offset.setLength(THREE.MathUtils.clamp(offset.length(),15,48));camera.position.copy(controls.target).add(offset);controls.update()}}
      const ambient=new THREE.HemisphereLight('#fff7e1','#5a776e',2.1);scene.add(ambient)
      const sun=new THREE.DirectionalLight('#fff2d6',3.5);sun.position.set(-8,18,12);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-12,right:12,top:12,bottom:-12});sun.shadow.bias=-.0005;scene.add(sun)
      const world=buildWorld(scene)
      const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2(),picking=[]
      destinations.forEach(d=>{const pick=new THREE.Mesh(new THREE.SphereGeometry(.9,8,6),new THREE.MeshBasicMaterial({visible:false}));pick.position.set(d.point[0],islandHeight(d.point[0],d.point[2])+.7,d.point[2]);pick.userData.id=d.id;scene.add(pick);picking.push(pick)})
      let start=null
      const down=e=>{start=[e.clientX,e.clientY]}
      const up=e=>{if(!start||Math.hypot(e.clientX-start[0],e.clientY-start[1])>7)return;const b=host.getBoundingClientRect();pointer.set((e.clientX-b.left)/b.width*2-1,-(e.clientY-b.top)/b.height*2+1);raycaster.setFromCamera(pointer,camera);const hit=raycaster.intersectObjects(picking)[0];if(hit)state.current.onSelect(hit.object.userData.id)}
      renderer.domElement.addEventListener('pointerdown',down);renderer.domElement.addEventListener('pointerup',up)
      const resize=()=>{const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}
      observer=new ResizeObserver(resize);observer.observe(host);resize()
      const projected=new THREE.Vector3(),dayColor=new THREE.Color(DAY),nightColor=new THREE.Color(NIGHT)
      let blend=0
      const render=time=>{
        if(disposed)return
        if(visible&&!document.hidden){
          controls.update();blend=THREE.MathUtils.lerp(blend,state.current.night?1:0,.045)
          scene.fog.color.copy(dayColor).lerp(nightColor,blend);world.sea.material.color.set('#8bb9ac').lerp(new THREE.Color('#355f6d'),blend)
          ambient.intensity=2.1-blend*1.15;sun.intensity=3.5-blend*2.95;world.beacon.intensity=blend*12;world.glowMat.emissiveIntensity=.4+blend*2
          if(!motion.matches){world.boat.position.y=.12+Math.sin(time*.0011)*.06;world.boat.rotation.z=Math.sin(time*.0009)*.04;world.clouds.forEach((c,i)=>{c.position.x+=Math.sin(time*.00012+i)*.0008});world.ripples.forEach((r,i)=>{const t=(time*.00006+i*.2)%1;r.scale.setScalar(1+t*.08);r.material.opacity=.18*(1-t)})}
          destinations.forEach(d=>{const label=labelsRef.current[d.id];if(!label)return;projected.set(d.point[0],islandHeight(d.point[0],d.point[2])+d.point[1]*.57,d.point[2]).project(camera);const x=(projected.x*.5+.5)*host.clientWidth,y=(-projected.y*.5+.5)*host.clientHeight;label.style.transform=`translate3d(${x}px,${y}px,0) translate(-50%,-100%)`;label.style.visibility=projected.z>1?'hidden':'visible'})
          renderer.render(scene,camera)
        }
        frame=requestAnimationFrame(render)
      }
      frame=requestAnimationFrame(render);state.current.onStatus('ready')
      const visibility=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting});visibility.observe(host)
      const contextLost=e=>{e.preventDefault();state.current.onStatus('error')};renderer.domElement.addEventListener('webglcontextlost',contextLost)
      api.current.cleanup=()=>{visibility.disconnect();renderer.domElement.removeEventListener('pointerdown',down);renderer.domElement.removeEventListener('pointerup',up);renderer.domElement.removeEventListener('webglcontextlost',contextLost)}
    } catch(e){console.error('Island unavailable',e);state.current.onStatus('error')}
    return()=>{disposed=true;cancelAnimationFrame(frame);observer?.disconnect();api.current?.cleanup?.();api.current=null;controls?.dispose();if(scene){const geo=new Set(),mat=new Set();scene.traverse(o=>{if(o.geometry)geo.add(o.geometry);if(o.material)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>mat.add(m))});geo.forEach(g=>g.dispose());mat.forEach(m=>m.dispose())}renderer?.dispose();renderer?.domElement.remove()}
  },[labelsRef])
  return <div className="island-canvas" ref={containerRef} />
}
