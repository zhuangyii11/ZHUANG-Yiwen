import { useEffect, useRef } from 'react'
import * as THREE from 'three'

const terrainWidth = 34
const terrainDepth = 38
const terrainSegmentsX = 60
const terrainSegmentsZ = 68

function terrainHeight(x, z) {
  const riverX = 1.8 * Math.sin((z + 16) * 0.14) + 0.65 * Math.sin(z * 0.31)
  const hills =
    1.1 +
    0.6 * Math.sin(x * 0.34 + z * 0.2) +
    0.45 * Math.cos(x * 0.49 - z * 0.23) +
    0.22 * Math.sin((x + z) * 0.82)
  const peaks =
    4.4 * Math.exp(-(((x + 7) ** 2) / 22 + ((z + 5) ** 2) / 34)) +
    4.7 * Math.exp(-(((x - 8) ** 2) / 27 + ((z - 4) ** 2) / 30)) +
    4.1 * Math.exp(-(((x + 4) ** 2) / 24 + ((z - 12) ** 2) / 28))
  const valley = 2.05 * Math.exp(-((x - riverX) ** 2) / 5.2)
  return Math.max(0.08, hills + peaks - valley)
}

function createTerrain() {
  const geometry = new THREE.BufferGeometry()
  const positions = []
  const colors = []
  const indices = []
  const low = new THREE.Color('#496b50')
  const meadow = new THREE.Color('#648253')
  const high = new THREE.Color('#819469')
  const peak = new THREE.Color('#a9a984')

  for (let row = 0; row <= terrainSegmentsZ; row += 1) {
    const z = (row / terrainSegmentsZ - 0.5) * terrainDepth
    for (let column = 0; column <= terrainSegmentsX; column += 1) {
      const x = (column / terrainSegmentsX - 0.5) * terrainWidth
      const y = terrainHeight(x, z)
      positions.push(x, y, z)

      const color = y > 3.6 ? high.clone().lerp(peak, Math.min((y - 3.6) / 2.2, 1))
        : y > 2.1 ? meadow.clone().lerp(high, (y - 2.1) / 1.5)
          : low.clone().lerp(meadow, Math.max((y - 0.08) / 2.02, 0))
      colors.push(color.r, color.g, color.b)
    }
  }

  for (let row = 0; row < terrainSegmentsZ; row += 1) {
    for (let column = 0; column < terrainSegmentsX; column += 1) {
      const a = row * (terrainSegmentsX + 1) + column
      const b = a + terrainSegmentsX + 1
      if ((row + column) % 2 === 0) indices.push(a, b, a + 1, b, b + 1, a + 1)
      else indices.push(a, b, b + 1, a, b + 1, a + 1)
    }
  }

  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}

function createRiver() {
  const positions = []
  const colors = []
  const indices = []
  const segments = 180
  const riverColor = new THREE.Color('#91bdb1')
  const riverShallow = new THREE.Color('#b6d2b7')

  for (let index = 0; index <= segments; index += 1) {
    const t = index / segments
    const z = (t - 0.5) * (terrainDepth - 1)
    const centerX = 1.8 * Math.sin((z + 16) * 0.14) + 0.65 * Math.sin(z * 0.31)
    const width = 0.48 + 0.13 * Math.sin(t * Math.PI * 8)
    for (const side of [-1, 1]) {
      const x = centerX + side * width
      positions.push(x, terrainHeight(x, z) + 0.045, z)
      const color = side < 0 ? riverColor : riverShallow
      colors.push(color.r, color.g, color.b)
    }
    if (index < segments) {
      const a = index * 2
      const b = a + 1
      const c = a + 2
      const d = a + 3
      indices.push(a, c, b, b, c, d)
    }
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}

function createPines() {
  const treeGeometry = new THREE.ConeGeometry(0.23, 1, 4)
  const treeMaterial = new THREE.MeshStandardMaterial({ color: '#42614a', flatShading: true, roughness: 1 })
  const trees = new THREE.InstancedMesh(treeGeometry, treeMaterial, 320)
  const dummy = new THREE.Object3D()
  const color = new THREE.Color()
  let count = 0

  for (let row = 0; row < 16; row += 1) {
    for (let column = 0; column < 20; column += 1) {
      const x = -15 + column * 1.55 + Math.sin(row * 2.3 + column) * 0.48
      const z = -17 + row * 2.05 + Math.cos(column * 1.7 + row) * 0.52
      const riverX = 1.8 * Math.sin((z + 16) * 0.14) + 0.65 * Math.sin(z * 0.31)
      if (Math.abs(x - riverX) < 2.2 || Math.sin(column * 3.1 + row * 1.7) < -0.62) continue

      const scale = 0.65 + ((row * 17 + column * 13) % 9) * 0.055
      dummy.position.set(x, terrainHeight(x, z) + 0.48 * scale, z)
      dummy.scale.set(scale, scale * (1.1 + (column % 3) * 0.15), scale)
      dummy.rotation.y = (row * 7 + column * 11) * 0.17
      dummy.updateMatrix()
      trees.setMatrixAt(count, dummy.matrix)
      color.setHSL(0.31 + (column % 4) * 0.008, 0.22 + (row % 3) * 0.025, 0.27 + (row % 4) * 0.018)
      trees.setColorAt(count, color)
      count += 1
    }
  }

  trees.count = count
  trees.instanceMatrix.needsUpdate = true
  if (trees.instanceColor) trees.instanceColor.needsUpdate = true
  return trees
}

function disposeScene(scene) {
  const geometries = new Set()
  const materials = new Set()
  scene.traverse((object) => {
    if (object.geometry) geometries.add(object.geometry)
    if (Array.isArray(object.material)) object.material.forEach((material) => materials.add(material))
    else if (object.material) materials.add(object.material)
  })
  geometries.forEach((geometry) => geometry.dispose())
  materials.forEach((material) => material.dispose())
}

function ValleyScene() {
  const containerRef = useRef(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return undefined

    let renderer
    let frameId
    let resizeObserver
    let scene
    let trackPointer = () => {}
    let resetPointer = () => {}

    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' })
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75))
      renderer.outputColorSpace = THREE.SRGBColorSpace
      renderer.toneMapping = THREE.ACESFilmicToneMapping
      renderer.toneMappingExposure = 1.15
      renderer.shadowMap.enabled = true
      renderer.shadowMap.type = THREE.PCFSoftShadowMap
      container.appendChild(renderer.domElement)

      scene = new THREE.Scene()
      scene.background = new THREE.Color('#dce8df')
      scene.fog = new THREE.Fog('#dce8df', 25, 48)

      const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100)
      camera.position.set(17, 15, 22)
      camera.lookAt(0, 1.6, 0)

      scene.add(new THREE.HemisphereLight('#edf2df', '#52654e', 1.55))
      const sun = new THREE.DirectionalLight('#fff0d6', 2.4)
      sun.position.set(-11, 19, 9)
      sun.castShadow = true
      sun.shadow.mapSize.set(1024, 1024)
      sun.shadow.camera.left = -22
      sun.shadow.camera.right = 22
      sun.shadow.camera.top = 22
      sun.shadow.camera.bottom = -22
      scene.add(sun)

      const terrainGroup = new THREE.Group()
      const terrain = new THREE.Mesh(
        createTerrain(),
        new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1 }),
      )
      terrain.receiveShadow = true
      terrain.castShadow = true
      terrainGroup.add(terrain)

      const river = new THREE.Mesh(
        createRiver(),
        new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.38, metalness: 0.04, side: THREE.DoubleSide, transparent: true, opacity: 0.94 }),
      )
      terrainGroup.add(river)
      const pines = createPines()
      pines.castShadow = true
      pines.receiveShadow = true
      terrainGroup.add(pines)
      scene.add(terrainGroup)

      let pointerX = 0
      let pointerY = 0
      trackPointer = (event) => {
        const bounds = container.getBoundingClientRect()
        pointerX = ((event.clientX - bounds.left) / bounds.width - 0.5) * 2
        pointerY = ((event.clientY - bounds.top) / bounds.height - 0.5) * 2
      }
      resetPointer = () => { pointerX = 0; pointerY = 0 }
      container.addEventListener('pointermove', trackPointer)
      container.addEventListener('pointerleave', resetPointer)

      const resize = () => {
        const { width, height } = container.getBoundingClientRect()
        if (!width || !height) return
        renderer.setSize(width, height, false)
        camera.aspect = width / height
        camera.position.x = width < 600 ? 22 : 17
        camera.position.y = width < 600 ? 18 : 15
        camera.position.z = width < 600 ? 26 : 22
        camera.updateProjectionMatrix()
      }

      resizeObserver = new ResizeObserver(resize)
      resizeObserver.observe(container)
      resize()

      const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)')
      const render = (time) => {
        if (!motionPreference.matches) {
          terrainGroup.rotation.y = Math.sin(time * 0.00012) * 0.035 + pointerX * 0.035
          terrainGroup.rotation.x = pointerY * -0.018
          river.material.opacity = 0.94 + Math.sin(time * 0.0012) * 0.025
        }
        renderer.render(scene, camera)
        frameId = window.requestAnimationFrame(render)
      }
      frameId = window.requestAnimationFrame(render)
    } catch (error) {
      console.error('Unable to render the 3D valley scene.', error)
      container.classList.add('valley-scene--failed')
    }

    return () => {
      window.cancelAnimationFrame(frameId)
      resizeObserver?.disconnect()
      container.removeEventListener('pointermove', trackPointer)
      container.removeEventListener('pointerleave', resetPointer)
      if (scene) disposeScene(scene)
      if (renderer) {
        renderer.dispose()
        renderer.domElement.remove()
      }
    }
  }, [])

  return (
    <div className="valley-scene" ref={containerRef} role="img" aria-label="可動態呈現的低多邊形 3D 山谷與蜿蜒溪流">
      <span className="valley-scene__error">3D 山谷目前無法載入，請確認瀏覽器支援 WebGL。</span>
    </div>
  )
}

export default ValleyScene
